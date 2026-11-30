import React, { useMemo, useState } from 'react';
import { clinicConfig, demoAccounts, clinicians } from './data/clinicConfig.js';
import { loadStore, saveStore, resetStore } from './services/storageService.js';
import { signInAs } from './services/authService.js';
import { createNotification } from './services/reminderService.js';
import { getMockMediDeskStatus } from './services/mediDeskMock.js';
import { getClinicTodayString, getClinicNowMinutes, isClinicWeekday } from './utils/clinicTime.js';
import {
  validateAppointmentDate,
  validateAppointmentTime,
  hasAppointmentConflict,
  isWithinCancellationCutoff
} from './services/appointmentRules.js';

function App() {
  const [account, setAccount] = useState(null);
  const [store, setStore] = useState(() => loadStore());
  const [page, setPage] = useState('dashboard');
  const [notice, setNotice] = useState('');
  const [typeId, setTypeId] = useState('general');
  const [clinicianId, setClinicianId] = useState('doctor-1');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('09:00');
  const [rescheduleId, setRescheduleId] = useState(null);

  const updateStore = (next) => {
    setStore(next);
    saveStore(next);
  };

  const notify = (message) => {
    setNotice(message);
    setTimeout(() => setNotice(''), 3500);
  };

  const login = (person) => {
    setAccount(signInAs(person));
    setPage('dashboard');
  };

  const logout = () => {
    setAccount(null);
    setPage('dashboard');
  };

  const appointmentType = clinicConfig.appointmentTypes.find(t => t.id === typeId);
  const selectedClinician = clinicians.find(c => c.id === clinicianId && c.type === typeId);
  const today = getClinicTodayString();
  const currentClinicMinutes = getClinicNowMinutes();

  const handleDateChange = (value) => {
    setDate(value);
    setTime('');
    if (value) {
      const dateError = validateAppointmentDate(value);
      if (dateError) notify(dateError);
    }
  };

  const availableTimes = useMemo(() => {
    if (!date || !isClinicWeekday(date)) return [];
    const duration = appointmentType?.durationMinutes || 20;
    const result = [];
    const [startHour, startMinute] = clinicConfig.openingHours.start.split(':').map(Number);
    const [endHour, endMinute] = clinicConfig.openingHours.end.split(':').map(Number);
    const start = startHour * 60 + startMinute;
    const end = endHour * 60 + endMinute;

    for (let minute = start; minute + duration <= end; minute += 30) {
      if (date === today && minute <= currentClinicMinutes) continue;
      const hour = String(Math.floor(minute / 60)).padStart(2, '0');
      const min = String(minute % 60).padStart(2, '0');
      const slot = `${hour}:${min}`;
      const conflict = store.appointments.some(a =>
        a.clinicianId === clinicianId &&
        a.date === date &&
        a.status === 'confirmed' &&
        slot < addMinutes(a.startTime, a.durationMinutes) &&
        addMinutes(slot, duration) > a.startTime
      );
      if (!conflict) result.push(slot);
    }
    return result;
  }, [date, clinicianId, appointmentType, store.appointments, today, currentClinicMinutes]);

  function addMinutes(value, amount) {
    const [h, m] = value.split(':').map(Number);
    const total = h * 60 + m + amount;
    return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
  }

  const bookAppointment = () => {
    if (!account || account.role !== 'patient' || !appointmentType || !selectedClinician) {
      return notify('Please complete all booking details.');
    }

    const dateError = validateAppointmentDate(date);
    if (dateError) return notify(dateError);

    const timeError = validateAppointmentTime(time, appointmentType.durationMinutes, date);
    if (timeError) return notify(timeError);

    const conflict = hasAppointmentConflict(
      store.appointments,
      clinicianId,
      date,
      time,
      appointmentType.durationMinutes
    );
    if (conflict) return notify('This time is no longer available. Please select another slot.');

    const appointment = {
      id: `CB-${Date.now()}`,
      patientId: account.id,
      patientName: account.name,
      patientEmail: account.email,
      clinicianId,
      clinicianName: selectedClinician.name,
      typeId,
      typeName: appointmentType.name,
      date,
      startTime: time,
      durationMinutes: appointmentType.durationMinutes,
      status: 'confirmed',
      createdAt: new Date().toISOString()
    };

    const next = {
      ...store,
      appointments: [...store.appointments, appointment],
      notifications: [
        createNotification(account.id, 'Appointment confirmed', `Your appointment with ${selectedClinician.name} on ${date} at ${time} is confirmed.`, 'confirmation'),
        ...store.notifications
      ]
    };
    updateStore(next);
    notify('Your appointment has been booked successfully.');
    setPage('appointments');
  };

  const cancelAppointment = (id) => {
    if (account?.role !== 'patient') {
      return notify('Only patients can cancel appointments.');
    }

    const appointment = store.appointments.find(
      a => a.id === id && a.patientId === account.id
    );

    if (!appointment || appointment.status !== 'confirmed') {
      return notify('This appointment cannot be cancelled.');
    }

    if (!isWithinCancellationCutoff(appointment)) {
      return notify('Appointments can only be cancelled at least 24 hours in advance.');
    }

    const next = {
      ...store,
      appointments: store.appointments.map(a =>
        a.id === id ? { ...a, status: 'cancelled' } : a
      ),
      notifications: [
        createNotification(
          appointment.patientId,
          'Appointment cancelled',
          `Your appointment on ${appointment.date} at ${appointment.startTime} was cancelled.`,
          'update'
        ),
        ...store.notifications
      ]
    };

    updateStore(next);
    notify('Appointment cancelled.');
  };

  const startReschedule = (appointment) => {
    if (
      account?.role !== 'patient' ||
      appointment.patientId !== account.id
    ) {
      return notify('You are not allowed to reschedule this appointment.');
    }

    if (appointment.status !== 'confirmed') {
      return notify('This appointment cannot be rescheduled.');
    }

    if (!isWithinCancellationCutoff(appointment)) {
      return notify('Appointments can only be rescheduled at least 24 hours in advance.');
    }

    setRescheduleId(appointment.id);
    setDate(appointment.date);
    setTime(appointment.startTime);
    setPage('reschedule');
  };

  const saveReschedule = () => {
    if (account?.role !== 'patient') {
      return notify('Only patients can reschedule appointments.');
    }

    const appointment = store.appointments.find(a =>
      a.id === rescheduleId && a.patientId === account.id
    );

    if (!appointment || appointment.status !== 'confirmed') {
      return notify('This appointment cannot be rescheduled.');
    }

    if (!isWithinCancellationCutoff(appointment)) {
      return notify('Appointments can only be rescheduled at least 24 hours in advance.');
    }

    const dateError = validateAppointmentDate(date);
    if (dateError) return notify(dateError);

    const timeError = validateAppointmentTime(time, appointment.durationMinutes, date);
    if (timeError) return notify(timeError);

    const conflict = hasAppointmentConflict(
      store.appointments,
      appointment.clinicianId,
      date,
      time,
      appointment.durationMinutes,
      appointment.id
    );

    if (conflict) {
      return notify('This time is already booked. Choose another time.');
    }

    const next = {
      ...store,
      appointments: store.appointments.map(a =>
        a.id === appointment.id ? { ...a, date, startTime: time } : a
      ),
      notifications: [
        createNotification(
          account.id,
          'Appointment rescheduled',
          `Your appointment with ${appointment.clinicianName} has been moved to ${date} at ${time}.`,
          'update'
        ),
        ...store.notifications
      ]
    };

    updateStore(next);
    setRescheduleId(null);
    notify('Appointment rescheduled successfully.');
    setPage('appointments');
  };

  const simulateReminder = (appointment) => {
    const next = {
      ...store,
      notifications: [
        createNotification(appointment.patientId, 'Appointment reminder (simulation)', `Reminder: You have an upcoming appointment on ${appointment.date} at ${appointment.startTime}.`, 'reminder'),
        ...store.notifications
      ]
    };
    updateStore(next);
    notify('Demo reminder created.');
  };

  const myAppointments = store.appointments.filter(a =>
    account?.role === 'patient' ? a.patientId === account.id :
    account?.role === 'clinician' ? a.clinicianId === account.id : true
  );

  const visibleAppointments = myAppointments.filter(a => a.status === 'confirmed').sort((a,b) =>
    `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`)
  );

  const notifications = store.notifications.filter(n => n.userId === account?.id);

  const mediDesk = getMockMediDeskStatus();

  if (!account) {
    return (
      <main className="login-page">
        <section className="login-card">
          <div className="brand-mark">+</div>
          <p className="eyebrow">UNIVERSITY HEALTH CENTER</p>
          <h1>Welcome to ClinicBook</h1>
          <p className="muted">Book and manage your health center appointments.</p>
          <h3>Choose a demonstration account</h3>
          <div className="account-list">
            {demoAccounts.map(person => (
              <button className="account-option" key={person.id} onClick={() => login(person)}>
                <span className="avatar">{person.initials}</span>
                <span className="account-details">
                  <strong>{person.name}</strong>
                  <small>{person.subtitle}</small>
                </span>
                <span className="arrow">→</span>
              </button>
            ))}
          </div>
          <p className="disclaimer">Demonstration login only. This is not university single sign-on.</p>
        </section>
      </main>
    );
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark small">+</span><strong>ClinicBook</strong></div>
        <p className="side-label">WORKSPACE</p>
        <button className={page === 'dashboard' ? 'nav active' : 'nav'} onClick={() => setPage('dashboard')}>⌂ Dashboard</button>
        {account.role === 'patient' && <button className={page === 'book' ? 'nav active' : 'nav'} onClick={() => setPage('book')}>＋ Book appointment</button>}
        <button className={page === 'appointments' ? 'nav active' : 'nav'} onClick={() => setPage('appointments')}>▣ Appointments</button>
        <button className={page === 'notifications' ? 'nav active' : 'nav'} onClick={() => setPage('notifications')}>♧ Notifications <span className="nav-count">{notifications.length}</span></button>
        <div className="sidebar-bottom">
          <div className="profile"><span className="avatar">{account.initials}</span><span><strong>{account.name}</strong><small>{account.subtitle}</small></span></div>
          <button className="nav logout" onClick={logout}>↪ Sign out</button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div><span className="eyebrow">UNIVERSITY HEALTH CENTER</span><h2>{page === 'book' ? 'Book an appointment' : page === 'appointments' ? 'Appointments' : page === 'notifications' ? 'Notifications' : page === 'reschedule' ? 'Reschedule appointment' : 'Dashboard'}</h2></div>
          <div className="top-user"><span className="avatar">{account.initials}</span><span>{account.name}</span></div>
        </header>

        {notice && <div className="toast">{notice}</div>}

        {page === 'dashboard' && <>
          <section className="welcome-panel">
            <div><p className="eyebrow light">YOUR HEALTH, MADE SIMPLE</p><h1>Hello, {account.name}</h1><p>Manage your university health center appointments in one place.</p></div>
            {account.role === 'patient' && <button className="primary-button" onClick={() => setPage('book')}>＋ Book appointment</button>}
          </section>
          <div className="stat-grid">
            <article className="stat-card"><span>Confirmed appointments</span><strong>{visibleAppointments.length}</strong><small>Current schedule</small></article>
            <article className="stat-card"><span>Notifications</span><strong>{notifications.length}</strong><small>Updates and reminders</small></article>
            <article className="stat-card"><span>Today's date</span><strong className="date-stat">{today}</strong><small>Berlin clinic time</small></article>
          </div>
          <section className="panel">
            <div className="section-heading"><div><h3>Upcoming appointments</h3><p>Your next scheduled visits</p></div>{account.role === 'patient' && <button className="text-button" onClick={() => setPage('appointments')}>View all →</button>}</div>
            {visibleAppointments.length === 0 ? <p className="empty">No confirmed appointments found.</p> : <AppointmentTable appointments={visibleAppointments.slice(0,5)} onCancel={cancelAppointment} onReminder={simulateReminder} onReschedule={startReschedule} role={account.role}/>}
          </section>
          <section className="integration-note"><span className="status-dot"></span><div><strong>MediDesk schedule adapter — SIMULATION</strong><p>{mediDesk.message}</p></div></section>
        </>}

        {page === 'book' && account.role === 'patient' && <section className="panel booking-panel">
          <div className="section-heading"><div><h3>Find an appointment</h3><p>Select a service, clinician and available time.</p></div></div>
          <div className="form-grid">
            <label>Appointment type<select value={typeId} onChange={e => { const nextTypeId = e.target.value; setTypeId(nextTypeId); const nextClinician = clinicians.find(c => c.type === nextTypeId); setClinicianId(nextClinician?.id ?? ''); setTime(''); }}>{clinicConfig.appointmentTypes.map(t => <option key={t.id} value={t.id}>{t.name} ({t.durationMinutes} min)</option>)}</select></label>
            <label>Clinician<select value={clinicianId} onChange={e => { setClinicianId(e.target.value); setTime(''); }}>{clinicians.filter(c => c.type === typeId).map(c => <option key={c.id} value={c.id}>{c.name} — {c.title}</option>)}</select></label>
            <label>Preferred date<input type="date" min={today} max={futureDate(clinicConfig.bookingHorizonDays)} value={date} onChange={e => handleDateChange(e.target.value)}/></label>
            <label>Available time<select value={time} onChange={e => setTime(e.target.value)}><option value="">Choose a time</option>{availableTimes.map(t => <option key={t} value={t}>{t}</option>)}</select></label>
          </div>
          <div className="booking-info"><strong>Clinic hours</strong><span>Monday–Friday, {clinicConfig.openingHours.start}–{clinicConfig.openingHours.end}</span><small>Appointment durations and booking rules are proposed values pending team confirmation.</small></div>
          <button className="primary-button" disabled={!date || !time || !availableTimes.includes(time)} onClick={bookAppointment}>Confirm booking</button>
        </section>}

        {page === 'reschedule' && account.role === 'patient' && <section className="panel booking-panel">
          <div className="section-heading">
            <div><h3>Reschedule appointment</h3><p>Choose a new date and available time.</p></div>
          </div>
          <div className="form-grid">
            <label>New date
              <input type="date" min={today} max={futureDate(clinicConfig.bookingHorizonDays)} value={date} onChange={e => handleDateChange(e.target.value)} />
            </label>
            <label>New time
              <select value={time} onChange={e => setTime(e.target.value)}>
                <option value="">Choose a time</option>
                {(() => {
                  const appointment = store.appointments.find(a => a.id === rescheduleId);
                  if (!appointment || !date || !isClinicWeekday(date)) return null;
                  const slots = [];
                  const [sh, sm] = clinicConfig.openingHours.start.split(':').map(Number);
                  const [eh, em] = clinicConfig.openingHours.end.split(':').map(Number);
                  for (let minute = sh * 60 + sm; minute + appointment.durationMinutes <= eh * 60 + em; minute += 30) {
                    if (date === today && minute <= currentClinicMinutes) continue;
                    const slot = `${String(Math.floor(minute / 60)).padStart(2,'0')}:${String(minute % 60).padStart(2,'0')}`;
                    const conflict = store.appointments.some(a =>
                      a.id !== appointment.id && a.clinicianId === appointment.clinicianId &&
                      a.date === date && a.status === 'confirmed' &&
                      slot < addMinutes(a.startTime,a.durationMinutes) &&
                      addMinutes(slot,appointment.durationMinutes) > a.startTime
                    );
                    if (!conflict) slots.push(slot);
                  }
                  return slots.map(slot => <option key={slot} value={slot}>{slot}</option>);
                })()}
              </select>
            </label>
          </div>
          <div className="booking-info">
            <strong>Appointment duration</strong>
            <span>{store.appointments.find(a => a.id === rescheduleId)?.durationMinutes} minutes</span>
          </div>
          <div className="actions">
            <button className="primary-button" onClick={saveReschedule}>Save new appointment time</button>
            <button onClick={() => { setRescheduleId(null); setPage('appointments'); }}>Go back</button>
          </div>
        </section>}
        {page === 'appointments' && <section className="panel"><div className="section-heading"><div><h3>{account.role === 'receptionist' ? 'Clinic schedule' : account.role === 'clinician' ? 'My clinician schedule' : 'My appointments'}</h3><p>Confirmed appointments and their current status.</p></div>{account.role === 'patient' && <button className="primary-button" onClick={() => setPage('book')}>＋ Book appointment</button>}</div><AppointmentTable appointments={myAppointments} onCancel={cancelAppointment} onReminder={simulateReminder} onReschedule={startReschedule} role={account.role}/></section>}

        {page === 'notifications' && <section className="panel"><div className="section-heading"><div><h3>Recent notifications</h3><p>Appointment confirmations, updates and simulated reminders.</p></div></div>{notifications.length === 0 ? <p className="empty">No notifications yet.</p> : notifications.map(n => <article className="notification" key={n.id}><span className="notification-icon">♧</span><div><strong>{n.title}</strong><p>{n.message}</p><small>{new Date(n.createdAt).toLocaleString()}</small></div></article>)}</section>}

        <footer>ClinicBook prototype · Fictional demonstration data · Not for real medical use</footer>
      </main>
    </div>
  );
}

function futureDate(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}

function AppointmentTable({ appointments, onCancel, onReminder, onReschedule, role }) {
  if (!appointments.length) return <p className="empty">No appointments to display.</p>;
  return <div className="table-wrap"><table><thead><tr><th>Appointment</th><th>{role === 'patient' ? 'Clinician' : 'Patient'}</th><th>Date & time</th><th>Status</th><th>Actions</th></tr></thead><tbody>
    {appointments.map(a => <tr key={a.id}><td><strong>{a.typeName}</strong><small>{a.id}</small></td><td>{role === 'patient' ? a.clinicianName : a.patientName}</td><td>{a.date}<small>{a.startTime} · {a.durationMinutes} min</small></td><td><span className={`status ${a.status}`}>{a.status}</span></td><td>{a.status === 'confirmed' && <div className="actions"><button onClick={() => onReminder(a)}>Reminder</button>{role === 'patient' && <button onClick={() => onReschedule(a)}>Reschedule</button>}{role === 'patient' && <button className="cancel" onClick={() => onCancel(a.id)}>Cancel</button>}</div>}</td></tr>)}
  </tbody></table></div>;
}

export default App;













