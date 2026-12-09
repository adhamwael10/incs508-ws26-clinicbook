import { clinicConfig } from '../data/clinicConfig.js';
import { clinicAppointmentTime } from '../utils/clinicTime.js';

export function getPatientConsent(store, account) {
  if (account?.role !== 'patient') return null;
  return { booking: false, reminders: false, ...store.consents[account.id] };
}

export function recordAudit(store, actor, actionType, recordId, now, eventId = crypto.randomUUID()) {
  const id = `${eventId}:${actionType}:${recordId}`;
  if (store.audit.some(entry => entry.id === id)) return store;
  const entry = {
    id, timestamp: now.toISOString(), userId: actor.id, role: actor.role, actionType, recordId
  };
  return { ...store, audit: [...store.audit, entry] };
}

export function setPatientConsent(store, account, kind, granted, now = new Date()) {
  const consent = getPatientConsent(store, account);
  if (!consent || !['booking', 'reminders'].includes(kind) || typeof granted !== 'boolean') {
    throw new Error('Invalid patient consent change.');
  }
  if (kind === 'booking' && !granted) throw new Error('Booking data consent requires an explicit grant.');
  if (consent[kind] === granted) return store;
  const next = { ...store, consents: { ...store.consents, [account.id]: { ...consent, [kind]: granted } } };
  return recordAudit(next, account, `${kind}_consent_${granted ? 'granted' : 'withdrawn'}`, account.id, now);
}

export function submitDataRequest(store, account, kind, now = new Date()) {
  if (account?.role !== 'patient' || !['export', 'delete-or-anonymize'].includes(kind)) {
    throw new Error('Invalid patient data request.');
  }
  const request = {
    id: crypto.randomUUID(), patientId: account.id, kind, status: 'submitted', timestamp: now.toISOString()
  };
  return { ...store, requests: [request, ...store.requests] };
}

function recordViews(store, records, account, action, now, viewId) {
  return records.reduce((next, record) => recordAudit(next, account, action, record.id, now, viewId), store);
}

export function openNotifications(store, account, viewId, now = new Date()) {
  if (account?.role !== 'patient') throw new Error('Notifications are available to patients only.');
  const confirmedIds = new Set(store.notifications
    .filter(item => item.userId === account.id && item.kind === 'confirmation')
    .map(item => item.appointmentId));
  const records = store.appointments.filter(item => item.patientId === account.id && confirmedIds.has(item.id));
  return recordViews(store, records, account, 'booking_confirmation_viewed', now, viewId);
}

export function openPrivacy(store, account, viewId, now = new Date()) {
  const consent = getPatientConsent(store, account);
  if (!consent) throw new Error('Privacy controls are available to patients only.');
  const records = store.appointments.filter(appointment => appointment.patientId === account.id);
  return {
    store: recordViews(store, records, account, 'booking_activity_viewed', now, viewId),
    data: {
      consent,
      history: records.map(({ id, createdAt }) => ({ id, createdAt }))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      requests: store.requests.filter(request => request.patientId === account.id)
    }
  };
}

export function openSchedule(store, account, viewId, now = new Date()) {
  if (!['receptionist', 'clinician'].includes(account?.role)) {
    throw new Error('Schedule access is reserved for clinic staff.');
  }
  const records = store.appointments
    .filter(appointment => account.role === 'receptionist' || appointment.clinicianId === account.id)
    .sort((a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`));
  return {
    store: recordViews(store, records, account, 'schedule_record_viewed', now, viewId),
    data: records.map(({ id, typeName, patientName, clinicianName, date, startTime, durationMinutes, status }) =>
      ({ id, typeName, patientName, clinicianName, date, startTime, durationMinutes, status }))
  };
}

export function cleanupExpiredRecords(store, now = new Date(), retention = clinicConfig.demoRetention) {
  const day = 24 * 60 * 60 * 1000;
  const bookingCutoff = now.getTime() - retention.bookingDays * day;
  const auditCutoff = now.getTime() - retention.auditDays * day;
  const expired = store.appointments.filter(appointment => {
    const end = clinicAppointmentTime(appointment) + appointment.durationMinutes * 60_000;
    return end <= bookingCutoff;
  });
  const expiredIds = new Set(expired.map(appointment => appointment.id));
  const appointments = store.appointments.filter(appointment => !expiredIds.has(appointment.id));
  const remainingIds = new Set(appointments.map(appointment => appointment.id));
  const audit = store.audit.filter(entry => Date.parse(entry.timestamp) > auditCutoff);
  const notifications = store.notifications.filter(notification =>
    notification.appointmentId
      ? remainingIds.has(notification.appointmentId)
      : Date.parse(notification.createdAt) > bookingCutoff
  );
  const cleaned = { ...store, appointments, audit, notifications };
  const retentionWorker = { id: 'retention-worker', role: 'system' };
  return expired.reduce((next, appointment) =>
    recordAudit(next, retentionWorker, 'appointment_purged', appointment.id, now), cleaned);
}
