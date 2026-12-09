import { clinicConfig } from '../data/clinicConfig.js';
import { clinicAppointmentTime } from '../utils/clinicTime.js';
import { getPatientConsent } from './privacyService.js';

export function createNotification(userId, appointmentId, title, message, kind, now) {
  return {
    id: `${kind}:${appointmentId}`, userId, appointmentId,
    title, message, kind, createdAt: now.toISOString()
  };
}

export function getPendingReminders(store, account, now = new Date()) {
  if (!getPatientConsent(store, account)?.reminders) return [];
  const processed = new Set(store.notifications.map(notification => notification.id));
  return store.appointments
    .filter(appointment => appointment.patientId === account.id && appointment.status === 'confirmed' &&
      !processed.has(`reminder:${appointment.id}`))
    .map(appointment => {
      const startsAt = clinicAppointmentTime(appointment);
      return { appointmentId: appointment.id, startsAt, scheduledAt: startsAt - clinicConfig.reminderLeadHours * 3_600_000 };
    })
    .filter(reminder => reminder.startsAt > now.getTime());
}

export function processReminders(store, account, now = new Date()) {
  const due = getPendingReminders(store, account, now)
    .filter(reminder => reminder.scheduledAt <= now.getTime())
    .map(({ appointmentId, scheduledAt }) => ({
      ...createNotification(account.id, appointmentId, 'Appointment reminder · simulation',
      'You have an upcoming appointment at the University Health Center.',
      'reminder', now),
      scheduledAt: new Date(scheduledAt).toISOString()
    }));

  return due.length ? { ...store, notifications: [...due, ...store.notifications] } : store;
}
