import React, { useRef, useState } from 'react';
import PrivacyDashboard from './PrivacyDashboard.jsx';
import { clinicConfig, demoAccounts, clinicians } from './data/clinicConfig.js';
import { transactStore } from './services/storageService.js';
import { signInAs } from './services/authService.js';
import { BookingValidationError, confirmBooking, getAvailableTimes } from './services/bookingService.js';
import { validateAppointmentDate } from './services/appointmentRules.js';
import { processReminders } from './services/reminderService.js';
import { cleanupExpiredRecords, getPatientConsent, openNotifications, openPrivacy, openSchedule,
  setPatientConsent, submitDataRequest } from './services/privacyService.js';
import { getMockMediDeskStatus } from './services/mediDeskMock.js';
import { getClinicTodayString } from './utils/clinicTime.js';

const initialBooking = { typeId: 'general', clinicianId: 'doctor-1', date: '', time: '', consentGranted: false };
const titles = { dashboard: 'Dashboard', book: 'Book an appointment', schedule: 'Schedule',
  privacy: 'Privacy & consent', notifications: 'Notifications' };

export default function App() {
  const [account, setAccount] = useState(null);
  const [store, setStore] = useState(null);
  const [page, setPage] = useState('dashboard');
  const [viewData, setViewData] = useState(null);
  const [notice, setNotice] = useState('');
  const [booking, setBooking] = useState(initialBooking);
  const [busy, setBusy] = useState(false);
  const running = useRef(false);
  const viewId = useRef(null);

  async function perform(actor, nextPage, { change = current => current, message = '', newView = true } = {}) {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    setNotice('');
    try {
      const nextViewId = newView ? crypto.randomUUID() : viewId.current;
      const { store: next, data } = await transactStore(current => {
        const now = new Date();
        const cleaned = cleanupExpiredRecords(current, now);
        let changed;
        try {
          changed = change(cleaned, now);
        } catch (error) {
          if (!(error instanceof BookingValidationError)) throw error;
          return { store: cleaned, data: error };
        }
        const updated = processReminders(changed, actor, now);
        if (nextPage === 'schedule') return openSchedule(updated, actor, nextViewId, now);
        if (nextPage === 'privacy') return openPrivacy(updated, actor, nextViewId, now);
        if (nextPage === 'notifications') return { store: openNotifications(updated, actor, nextViewId, now) };
        return { store: updated };
      });
      setStore(next);
      if (data instanceof BookingValidationError) {
        setNotice(data.message);
        return false;
      }
      setViewData(data);
      setAccount(actor);
      setPage(nextPage);
      setNotice(message);
      viewId.current = nextViewId;
      return true;
    } catch (error) {
      setNotice(error.message || 'The demo could not save your changes.');
      return false;
    } finally {
      running.current = false;
      setBusy(false);
    }
  }

  function logout() {
    if (running.current) return;
    setAccount(null);
    setStore(null);
    setPage('dashboard');
    setViewData(null);
    setBooking(initialBooking);
    setNotice('');
  }

  if (!account) {
    return <main className="login-page">
      <section className="login-card">
        <div className="brand-mark">+</div>
        <p className="eyebrow">UNIVERSITY HEALTH CENTER</p>
        <h1>Welcome to ClinicBook</h1>
        <p className="muted">Book a health center appointment or view your clinic schedule.</p>
        <h3>Choose a demonstration account</h3>
        {notice && <p className="form-feedback" role="status">{notice}</p>}
        <div className="account-list">
          {demoAccounts.map(person => <button className="account-option" key={person.id} disabled={busy}
            onClick={() => perform(signInAs(person.id), 'dashboard')}>
            <span className="avatar">{person.initials}</span>
            <span className="account-details"><strong>{person.name}</strong><small>{person.subtitle}</small></span>
            <span className="arrow">→</span>
          </button>)}
        </div>
        <p className="disclaimer">Demonstration login only. Select a fictional account to continue.</p>
      </section>
    </main>;
  }

  const patient = account.role === 'patient';
  const consent = getPatientConsent(store, account);
  const notifications = store.notifications.filter(item => item.userId === account.id);
  const availableTimes = patient && page === 'book' ? getAvailableTimes(store, booking) : [];
  const today = getClinicTodayString();
  const horizon = new Date(`${today}T12:00:00Z`);
  horizon.setUTCDate(horizon.getUTCDate() + clinicConfig.bookingHorizonDays);

  function go(nextPage) {
    if (nextPage !== page) perform(account, nextPage);
  }

  function nav(destination, label) {
    return <button className={page === destination ? 'nav active' : 'nav'} disabled={busy}
      aria-current={page === destination ? 'page' : undefined} onClick={() => go(destination)}>{label}</button>;
  }

  async function book(event) {
    event.preventDefault();
    const success = await perform(account, 'notifications', {
      change: (current, now) => confirmBooking(current, account, booking, now),
      message: 'Your appointment has been booked successfully.'
    });
    if (success) setBooking({ ...booking, date: '', time: '', consentGranted: false });
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark small">+</span><strong>ClinicBook</strong></div>
      <p className="side-label">WORKSPACE</p>
      {nav('dashboard', 'Dashboard')}
      {patient ? <>
        {nav('book', 'Book appointment')}
        {nav('privacy', 'Privacy & consent')}
        {nav('notifications', <>Notifications <span className="nav-count">{notifications.length}</span></>)}
      </> : nav('schedule', 'Schedule')}
      <div className="sidebar-bottom">
        <div className="profile"><span className="avatar">{account.initials}</span>
          <span><strong>{account.name}</strong><small>{account.subtitle}</small></span>
        </div>
        <button className="nav logout" disabled={busy} onClick={logout}>Sign out</button>
      </div>
    </aside>
    <main className="main-area">
      <header className="topbar">
        <div><span className="eyebrow">UNIVERSITY HEALTH CENTER</span><h2>{titles[page]}</h2></div>
        <div className="top-user"><span className="avatar">{account.initials}</span><span>{account.name}</span></div>
      </header>
      <p className="form-feedback" role="status">{notice}</p>

      {page === 'dashboard' && <>
        <section className="welcome-panel">
          <div><h1>Hello, {account.name}</h1><p>{patient
            ? 'Book an appointment and review your privacy choices.'
            : 'View your University Health Center schedule.'}</p></div>
          <button className="primary-button" disabled={busy} onClick={() => go(patient ? 'book' : 'schedule')}>
            {patient ? 'Book appointment' : 'Open schedule'}
          </button>
        </section>
        <section className="integration-note"><span className="status-dot"></span>
          <div><strong>MediDesk schedule adapter · Simulation</strong><p>{getMockMediDeskStatus().message}</p></div>
        </section>
      </>}

      {page === 'book' && patient && <form className="panel booking-panel" onSubmit={book}>
        <div className="section-heading"><div><h3>Find an appointment</h3><p>Select a service, clinician and available time.</p></div></div>
        <fieldset disabled={busy}>
          <legend className="visually-hidden">Booking details</legend>
          <div className="form-grid">
            <label>Appointment type<select value={booking.typeId} onChange={event => {
              const typeId = event.target.value;
              setBooking({ ...booking, typeId, clinicianId: clinicians.find(item => item.type === typeId).id, time: '' });
            }}>{clinicConfig.appointmentTypes.map(type => <option key={type.id} value={type.id}>
              {type.name} ({type.durationMinutes} min)
            </option>)}</select></label>
            <label>Clinician<select value={booking.clinicianId} onChange={event =>
              setBooking({ ...booking, clinicianId: event.target.value, time: '' })
            }>{clinicians.filter(item => item.type === booking.typeId).map(item =>
              <option key={item.id} value={item.id}>{item.name} · {item.title}</option>
            )}</select></label>
            <label>Preferred date<input type="date" min={today} max={horizon.toISOString().slice(0, 10)}
              value={booking.date} onChange={event => {
                const date = event.target.value;
                setBooking({ ...booking, date, time: '' });
                setNotice(date ? validateAppointmentDate(date) ?? '' : '');
              }}/></label>
            <label>Available time<select value={availableTimes.includes(booking.time) ? booking.time : ''} onChange={event => setBooking({ ...booking, time: event.target.value })}>
              <option value="">Choose a time</option>
              {availableTimes.map(time => <option key={time} value={time}>{time}</option>)}
            </select></label>
          </div>
          {booking.date && !availableTimes.length && <p className="muted">No slots available for this selection.</p>}
          <div className="booking-info"><strong>Clinic hours</strong><span>Monday–Friday, {clinicConfig.openingHours.start}–{clinicConfig.openingHours.end} (Berlin time)</span>
            <small>Appointment durations and booking rules are demonstration values.</small></div>
          {!consent.booking && <label className="consent-option">
            <input type="checkbox" checked={booking.consentGranted} onChange={event =>
              setBooking({ ...booking, consentGranted: event.target.checked })}/>
            I consent to the processing of my booking data to arrange my appointments.
          </label>}
          <button className="primary-button" disabled={!availableTimes.includes(booking.time)}>Confirm booking</button>
        </fieldset>
      </form>}

      {page === 'privacy' && patient && <PrivacyDashboard data={viewData} busy={busy}
        onReminderConsent={granted => perform(account, 'privacy', {
          change: (current, now) => setPatientConsent(current, account, 'reminders', granted, now),
          message: granted ? 'Reminder consent granted.' : 'Reminder consent withdrawn.',
          newView: false
        })}
        onRequest={kind => perform(account, 'privacy', {
          change: (current, now) => submitDataRequest(current, account, kind, now),
          message: kind === 'export' ? 'Export request submitted.' : 'Deletion or anonymization request submitted for review.',
          newView: false
        })}/>}

      {page === 'schedule' && !patient && <section className="panel">
        <div className="section-heading"><div><h3>{account.role === 'receptionist' ? 'Clinic schedule' : 'My clinician schedule'}</h3>
          <p>Appointment times are shown in Berlin clinic time.</p></div></div>
        <ScheduleTable records={viewData}/>
      </section>}

      {page === 'notifications' && patient && <section className="panel">
        <div className="section-heading"><div><h3>Recent notifications</h3>
          <p>Reminders appear here when due and consent is active. Delivery is simulated in this browser.</p></div>
          <button className="text-button" disabled={busy} onClick={() => perform(account, 'notifications', {
            message: 'Reminder check complete.', newView: false
          })}>
            Check for due reminders
          </button>
        </div>
        {notifications.length === 0 ? <p className="empty">No notifications yet.</p> : notifications.map(item =>
          <article className="notification" key={item.id}>
            <div><strong>{item.title}</strong><p>{item.message}</p>
              <small>{item.scheduledAt && <>Scheduled for {formatTimestamp(item.scheduledAt)} · </>}
                {item.scheduledAt ? 'Simulated delivery ' : ''}{formatTimestamp(item.createdAt)}</small>
            </div>
          </article>
        )}
      </section>}
      <footer>ClinicBook prototype · Fictional demonstration data</footer>
    </main>
  </div>;
}

function formatTimestamp(value) {
  return new Date(value).toLocaleString(undefined, { timeZone: clinicConfig.timeZone, timeZoneName: 'short' });
}

function ScheduleTable({ records }) {
  if (!records.length) return <p className="empty">No appointments to display.</p>;
  return <div className="table-wrap"><table>
    <thead><tr><th>Appointment</th><th>Patient</th><th>Clinician</th><th>Date & time</th><th>Status</th></tr></thead>
    <tbody>{records.map(record => <tr key={record.id}>
      <td>{record.typeName}</td><td>{record.patientName}</td><td>{record.clinicianName}</td>
      <td>{record.date}<small>{record.startTime} · {record.durationMinutes} min</small></td>
      <td><span className={`status ${record.status}`}>{record.status}</span></td>
    </tr>)}</tbody>
  </table></div>;
}
