import { clinicConfig } from '../data/clinicConfig.js';
import { isClinicWeekday, getClinicTodayString, getClinicNowMinutes } from '../utils/clinicTime.js';

export function validateAppointmentDate(date) {
  if (!date) return 'Please select a date.';
  if (!isClinicWeekday(date)) return 'Appointments are available on weekdays only.';
  if (date < getClinicTodayString()) return 'Please select a future date.';

  const maximumDate = new Date(`${getClinicTodayString()}T12:00:00Z`);
  maximumDate.setUTCDate(maximumDate.getUTCDate() + clinicConfig.bookingHorizonDays);
  const maxDate = maximumDate.toISOString().slice(0, 10);

  if (date > maxDate) {
    return `Appointments can only be booked up to ${clinicConfig.bookingHorizonDays} days ahead.`;
  }

  return null;
}

export function validateAppointmentTime(time, durationMinutes, date = null, now = new Date()) {
  if (!time) return 'Please select a time.';

  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time);
  if (!match || !Number.isFinite(durationMinutes) || durationMinutes <= 0) {
    return 'Please select a valid time.';
  }

  const selectedMinutes = Number(match[1]) * 60 + Number(match[2]);
  const [startHour, startMinute] = clinicConfig.openingHours.start.split(':').map(Number);
  const [endHour, endMinute] = clinicConfig.openingHours.end.split(':').map(Number);

  if (
    selectedMinutes < startHour * 60 + startMinute ||
    selectedMinutes + durationMinutes > endHour * 60 + endMinute
  ) {
    return 'The selected time is outside clinic opening hours.';
  }

  if (date && date === getClinicTodayString(now) && selectedMinutes <= getClinicNowMinutes(now)) {
    return 'Please select a time later than the current clinic time.';
  }

  return null;
}

export function hasAppointmentConflict(
  appointments,
  clinicianId,
  date,
  time,
  durationMinutes,
  excludedId = null
) {
  const toMinutes = value => {
    const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value || '');
    return match ? Number(match[1]) * 60 + Number(match[2]) : NaN;
  };

  const start = toMinutes(time);
  if (!Number.isFinite(start) || !Number.isFinite(durationMinutes) || durationMinutes <= 0) {
    return true;
  }

  const end = start + durationMinutes;

  return appointments.some(appointment => {
    if (
      appointment.id === excludedId ||
      appointment.clinicianId !== clinicianId ||
      appointment.date !== date ||
      appointment.status !== 'confirmed'
    ) return false;

    const existingStart = toMinutes(appointment.startTime);
    const existingEnd = existingStart + appointment.durationMinutes;

    return start < existingEnd && end > existingStart;
  });
}

export function isWithinCancellationCutoff(appointment, now = new Date()) {
  const [year, month, day] = appointment.date.split('-').map(Number);
  const [hour, minute] = appointment.startTime.split(':').map(Number);

  const targetAsUtc = Date.UTC(year, month - 1, day, hour, minute);
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: clinicConfig.timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  });

  let appointmentUtc = targetAsUtc;

  for (let i = 0; i < 2; i++) {
    const parts = Object.fromEntries(
      formatter.formatToParts(new Date(appointmentUtc)).map(p => [p.type, p.value])
    );

    const representedAsUtc = Date.UTC(
      Number(parts.year),
      Number(parts.month) - 1,
      Number(parts.day),
      Number(parts.hour),
      Number(parts.minute)
    );

    appointmentUtc = targetAsUtc - (representedAsUtc - appointmentUtc);
  }

  const hoursUntilAppointment = (appointmentUtc - now.getTime()) / (1000 * 60 * 60);
  return hoursUntilAppointment >= clinicConfig.cancellationCutoffHours;
}
