import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { signInAs } from '../src/services/authService.js';
import { confirmBooking, getAvailableTimes } from '../src/services/bookingService.js';
import { getPendingReminders, processReminders } from '../src/services/reminderService.js';
import { cleanupExpiredRecords, getPatientConsent, openNotifications, openPrivacy, openSchedule,
  recordAudit, setPatientConsent, submitDataRequest } from '../src/services/privacyService.js';
import { loadStore, saveStore } from '../src/services/storageService.js';

const alex = signInAs('patient-1');
const jordan = signInAs('patient-2');
const doctor = signInAs('doctor-1');
const secondDoctor = signInAs('doctor-2');
const receptionist = signInAs('reception-1');
const now = new Date('2026-12-07T08:00:00Z');
const selection = { typeId: 'general', clinicianId: doctor.id, date: '2026-12-09', time: '10:00' };

function emptyStore() {
  return { appointments: [], notifications: [], consents: {}, requests: [], audit: [] };
}

function book(store = emptyStore(), account = alex, details = {}) {
  return confirmBooking(store, account, { ...selection, consentGranted: true, ...details }, now);
}

test('R01–R03 resolve only known demo identities and require patient access for booking', () => {
  assert.throws(() => signInAs('unknown'), /valid demonstration account/);
  for (const account of [null, receptionist, doctor]) {
    assert.throws(() => confirmBooking(emptyStore(), account, selection, now), /Only patients/);
  }
});

test('R05/R16 require explicit, per-patient booking consent and persist it only on success', () => {
  const initial = emptyStore();
  for (const consentGranted of [undefined, false, 'true']) {
    assert.throws(() => confirmBooking(initial, alex, { ...selection, consentGranted }, now), /consent/);
  }
  assert.deepEqual(initial, emptyStore());
  const first = book(initial);
  assert.equal(getPatientConsent(first, alex).booking, true);
  assert.equal(getPatientConsent(first, jordan).booking, false);
  assert.equal(first.appointments.length, 1);
  assert.equal(first.notifications[0].userId, alex.id);
  assert.throws(() => confirmBooking(first, jordan, { ...selection, time: '11:00' }, now), /consent/);
  assert.equal(confirmBooking(first, alex, { ...selection, time: '11:00' }, now).appointments.length, 2);
});

test('R04/R06/R23/R24 enforce type, compatible clinician, proposed duration and slot availability', () => {
  const initial = book();
  assert.ok(!getAvailableTimes(initial, selection, now).includes('10:00'));
  assert.ok(getAvailableTimes(initial, { ...selection, clinicianId: secondDoctor.id }, now).includes('10:00'));
  assert.deepEqual(getAvailableTimes(initial, { ...selection, typeId: 'nursing' }, now), []);
  assert.throws(() => book(initial, jordan), /unavailable/);
  assert.throws(() => book(initial, jordan, { typeId: 'nursing' }), /matching clinician/);
  assert.throws(() => book(initial, jordan, { date: '2026-12-12' }), /weekdays/);
  assert.throws(() => book(initial, jordan, { time: '11:15' }), /unavailable/);
  assert.throws(() => book(initial, jordan, { date: '2027-02-30' }), /valid date/);
  assert.equal(book(initial, jordan, { clinicianId: secondDoctor.id }).appointments.at(-1).durationMinutes, 20);
  assert.equal(book(initial, jordan, { typeId: 'nursing', clinicianId: 'nurse-1' }).appointments.at(-1).durationMinutes, 15);
  assert.equal(book(initial, jordan, { typeId: 'psychology', clinicianId: 'psych-1' }).appointments.at(-1).durationMinutes, 30);
});

test('R10–R12/R22 schedule exactly 24 elapsed hours ahead and deliver once with current consent', () => {
  const first = book();
  const due = new Date('2026-12-08T09:00:00Z');
  assert.deepEqual(getPendingReminders(first, alex, now), []);
  assert.equal(processReminders(first, alex, due), first);
  const optedIn = setPatientConsent(first, alex, 'reminders', true, now);
  assert.equal(getPendingReminders(optedIn, alex, now)[0].scheduledAt, due.getTime());
  assert.equal(processReminders(optedIn, alex, new Date(due.getTime() - 1)), optedIn);
  assert.equal(processReminders(optedIn, jordan, due), optedIn);
  const optedOut = setPatientConsent(optedIn, alex, 'reminders', false, now);
  assert.equal(getPatientConsent(optedOut, alex).booking, true);
  assert.deepEqual(getPendingReminders(optedOut, alex, now), []);
  assert.equal(processReminders(optedOut, alex, due), optedOut);
  const delivered = processReminders(optedIn, alex, due);
  const reminder = delivered.notifications[0];
  assert.equal(reminder.kind, 'reminder');
  assert.equal(reminder.scheduledAt, due.toISOString());
  assert.equal(reminder.createdAt, due.toISOString());
  assert.match(reminder.title, /simulation/);
  assert.equal(reminder.message, 'You have an upcoming appointment at the University Health Center.');
  assert.equal(processReminders(delivered, alex, due), delivered);
  assert.equal(processReminders(optedIn, alex, new Date('2026-12-09T09:00:00Z')), optedIn);
});

test('R11 handles a Berlin daylight-saving transition with elapsed hours', () => {
  const confirmed = book(emptyStore(), alex, { date: '2026-12-09' });
  const optedIn = setPatientConsent(confirmed, alex, 'reminders', true, now);
  const summerStart = { ...optedIn, appointments: [{ ...confirmed.appointments[0], date: '2027-03-28' }] };
  const [reminder] = getPendingReminders(summerStart, alex, new Date('2027-03-26T08:00:00Z'));
  assert.equal(new Date(reminder.startsAt).toISOString(), '2027-03-28T08:00:00.000Z');
  assert.equal(new Date(reminder.scheduledAt).toISOString(), '2027-03-27T08:00:00.000Z');
});

test('R13–R15/R17 audit permitted schedule reads with actor, role, action, record and time', () => {
  const initial = book(book(), jordan, { clinicianId: secondDoctor.id });
  assert.throws(() => openSchedule(initial, alex, 'blocked', now), /reserved for clinic staff/);
  assert.throws(() => openSchedule(initial, null, 'blocked', now), /reserved for clinic staff/);
  const [first] = initial.appointments;
  const created = initial.audit.find(event => event.actionType === 'appointment_created');
  assert.deepEqual({ ...created, id: undefined }, {
    id: undefined, recordId: first.id, userId: alex.id, role: 'patient',
    timestamp: now.toISOString(), actionType: 'appointment_created'
  });
  const viewed = openSchedule(initial, doctor, 'view-1', now);
  assert.deepEqual(viewed.data.map(item => item.id), [first.id]);
  assert.equal(viewed.data[0].patientId, undefined);
  assert.equal(viewed.data[0].patientEmail, undefined);
  assert.equal(viewed.data[0].audit, undefined);
  assert.deepEqual(viewed.store.audit.at(-1), {
    id: `view-1:schedule_record_viewed:${first.id}`, recordId: first.id,
    userId: doctor.id, role: 'clinician', timestamp: now.toISOString(), actionType: 'schedule_record_viewed'
  });
  assert.equal(openSchedule(viewed.store, doctor, 'view-1', now).store, viewed.store);
  assert.equal(openSchedule(viewed.store, doctor, 'view-2', now).store.audit.length, viewed.store.audit.length + 1);
  assert.equal(openSchedule(initial, receptionist, 'view-3', now).data.length, 2);
});

test('R18–R20 isolate booking activity and submitted requests from other patients and staff', () => {
  const initial = book(book(), jordan, { time: '11:00' });
  const exported = submitDataRequest(initial, alex, 'export', now);
  const requested = submitDataRequest(exported, alex, 'delete-or-anonymize', now);
  assert.equal(requested.appointments, initial.appointments);
  assert.throws(() => submitDataRequest(requested, receptionist, 'export', now), /Invalid/);
  assert.throws(() => submitDataRequest(requested, alex, 'unknown', now), /Invalid/);
  assert.throws(() => openPrivacy(requested, doctor, 'blocked', now), /patients only/);
  const { data, store } = openPrivacy(requested, alex, 'privacy-1', now);
  assert.deepEqual(data.history, [{ id: initial.appointments[0].id, createdAt: now.toISOString() }]);
  assert.equal(data.audit, undefined);
  assert.deepEqual(data.requests.map(item => [item.kind, item.status]), [
    ['delete-or-anonymize', 'submitted'], ['export', 'submitted']
  ]);
  assert.equal(store.audit.at(-1).actionType, 'booking_activity_viewed');
  assert.equal(openPrivacy(store, alex, 'privacy-1', now).store, store);
  const other = openPrivacy(store, jordan, 'privacy-2', now).data;
  assert.deepEqual(other.requests, []);
  assert.deepEqual(other.history.map(item => item.id), [initial.appointments[1].id]);
});

test('R17 audits only the signed-in patient’s booking confirmations once per visit', () => {
  const initial = book(book(), jordan, { time: '11:00' });
  assert.throws(() => openNotifications(initial, doctor, 'blocked', now), /patients only/);
  const viewed = openNotifications(initial, alex, 'notification-view', now);
  assert.equal(viewed.audit.length, initial.audit.length + 1);
  const { userId, role, actionType, timestamp, recordId } = viewed.audit.at(-1);
  assert.deepEqual({ userId, role, actionType, timestamp, recordId }, {
    userId: alex.id, role: 'patient', actionType: 'booking_confirmation_viewed',
    timestamp: now.toISOString(), recordId: initial.appointments[0].id
  });
  assert.equal(openNotifications(viewed, alex, 'notification-view', now), viewed);
});

test('R16–R22 persist per-patient consent and requests across reload and initialize legacy data', () => {
  let value = JSON.stringify({ appointments: [], notifications: [{ kind: 'reminder' }] });
  const storage = { getItem: () => value, setItem: (_key, serialized) => { value = serialized; } };
  const legacy = loadStore(storage);
  assert.deepEqual(legacy, emptyStore());
  const consented = setPatientConsent(book(legacy), alex, 'reminders', true, now);
  const requested = submitDataRequest(consented, alex, 'export', now);
  saveStore(requested, storage);
  const reloaded = loadStore(storage);
  assert.deepEqual(reloaded, requested);
  assert.deepEqual(getPatientConsent(reloaded, alex), { booking: true, reminders: true });
  assert.deepEqual(getPatientConsent(reloaded, jordan), { booking: false, reminders: false });
  const withdrawn = setPatientConsent(reloaded, alex, 'reminders', false, now);
  saveStore(withdrawn, storage);
  assert.equal(getPatientConsent(loadStore(storage), alex).reminders, false);
  assert.equal(withdrawn.audit.at(-1).actionType, 'reminders_consent_withdrawn');
});

test('R21 retention demonstration purges expired records and preserves current records', () => {
  const future = book();
  const expired = { ...future.appointments[0], id: 'expired', date: '2026-12-06', startTime: '08:40' };
  const old = new Date('2026-12-06T08:00:00Z');
  const base = {
    ...future, appointments: [expired, ...future.appointments],
    notifications: [...future.notifications, { id: 'legacy', appointmentId: expired.id }]
  };
  const withAudit = recordAudit(base, doctor, 'schedule_record_viewed', expired.id, old);
  const cutoff = new Date('2026-12-07T08:00:00Z');
  const cleaned = cleanupExpiredRecords(withAudit, cutoff, { bookingDays: 1, auditDays: 1 });
  assert.deepEqual(cleaned.appointments, future.appointments);
  assert.deepEqual(cleaned.audit.slice(0, -1), future.audit);
  const { timestamp, userId, role, actionType, recordId } = cleaned.audit.at(-1);
  assert.deepEqual({ timestamp, userId, role, actionType, recordId }, {
    timestamp: cutoff.toISOString(), userId: 'retention-worker', role: 'system',
    actionType: 'appointment_purged', recordId: expired.id
  });
  assert.deepEqual(cleaned.notifications, future.notifications);
  assert.deepEqual(cleanupExpiredRecords(cleaned, cutoff, { bookingDays: 1, auditDays: 1 }), cleaned);
});

test('F3 patient list and appointment change actions are absent from the application entry point', async () => {
  const files = await Promise.all(['App.jsx', 'PrivacyDashboard.jsx'].map(name =>
    readFile(new URL(`../src/${name}`, import.meta.url), 'utf8')));
  assert.doesNotMatch(files.join('\n'), /['">](My appointments|Upcoming appointments)\b|reschedul|cancelAppointment|onCancel/i);
});
