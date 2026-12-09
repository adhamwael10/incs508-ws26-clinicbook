import { clinicConfig, clinicians } from '../data/clinicConfig.js';
import { hasAppointmentConflict, validateAppointmentDate, validateAppointmentTime } from './appointmentRules.js';
import { getPatientConsent, recordAudit, setPatientConsent } from './privacyService.js';
import { createNotification } from './reminderService.js';

export class BookingValidationError extends Error {}

export function getAvailableTimes(store, { date, typeId, clinicianId }, now = new Date()) {
  const type = clinicConfig.appointmentTypes.find(item => item.id === typeId);
  const clinician = clinicians.find(item => item.id === clinicianId && item.type === typeId);
  if (!type || !clinician || validateAppointmentDate(date, now)) return [];
  const toMinutes = value => {
    const [hour, minute] = value.split(':').map(Number);
    return hour * 60 + minute;
  };
  const start = toMinutes(clinicConfig.openingHours.start);
  const end = toMinutes(clinicConfig.openingHours.end);
  const slots = [];
  for (let minute = start; minute + type.durationMinutes <= end; minute += 30) {
    const time = [Math.floor(minute / 60), minute % 60].map(part => String(part).padStart(2, '0')).join(':');
    if (!validateAppointmentTime(time, type.durationMinutes, date, now) &&
        !hasAppointmentConflict(store.appointments, clinicianId, date, time, type.durationMinutes)) {
      slots.push(time);
    }
  }
  return slots;
}

export function confirmBooking(store, account, { date, time, typeId, clinicianId, consentGranted }, now = new Date()) {
  const consent = getPatientConsent(store, account);
  if (!consent) throw new BookingValidationError('Only patients can book appointments.');
  if (!consent.booking && consentGranted !== true) {
    throw new BookingValidationError('Please consent to booking data processing before confirming.');
  }

  const type = clinicConfig.appointmentTypes.find(item => item.id === typeId);
  const clinician = clinicians.find(item => item.id === clinicianId && item.type === typeId);
  if (!type || !clinician) throw new BookingValidationError('Select an appointment type and a matching clinician.');
  const validation = validateAppointmentDate(date, now) ?? validateAppointmentTime(time, type.durationMinutes, date, now);
  if (validation) throw new BookingValidationError(validation);
  if (!getAvailableTimes(store, { date, typeId, clinicianId }, now).includes(time)) {
    throw new BookingValidationError('This time is unavailable. Please select another slot.');
  }

  const appointment = {
    id: `CB-${crypto.randomUUID()}`, patientId: account.id, patientName: account.name,
    clinicianId, clinicianName: clinician.name, typeId, typeName: type.name,
    date, startTime: time, durationMinutes: type.durationMinutes, status: 'confirmed', createdAt: now.toISOString()
  };
  const confirmation = createNotification(account.id, appointment.id, 'Appointment confirmed',
    `Your appointment with ${clinician.name} on ${date} at ${time} (Berlin clinic time) is confirmed.`,
    'confirmation', now);
  const next = setPatientConsent(store, account, 'booking', true, now);
  return recordAudit({
    ...next,
    appointments: [...next.appointments, appointment],
    notifications: [confirmation, ...next.notifications]
  }, account, 'appointment_created', appointment.id, now);
}
