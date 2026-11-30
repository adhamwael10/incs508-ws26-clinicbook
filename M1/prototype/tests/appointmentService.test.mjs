import test from 'node:test';
import assert from 'node:assert/strict';

import {
  validateAppointmentDate,
  validateAppointmentTime,
  hasAppointmentConflict,
  isWithinCancellationCutoff
} from '../src/services/appointmentRules.js';

import {
  getClinicTodayString,
  isClinicWeekday
} from '../src/utils/clinicTime.js';

function dateAfterDays(days) {
  const date = new Date(`${getClinicTodayString()}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function findWeekday(startOffset, endOffset) {
  for (let offset = startOffset; offset <= endOffset; offset++) {
    const date = dateAfterDays(offset);
    if (isClinicWeekday(date)) return date;
  }
  throw new Error('No weekday found in the requested range.');
}

test('accepts a valid future weekday within the booking window', () => {
  assert.equal(validateAppointmentDate(findWeekday(1, 30)), null);
});

test('rejects a date beyond the 30-day booking window', () => {
  const date = findWeekday(31, 37);
  assert.match(validateAppointmentDate(date), /30 days ahead/);
});

test('rejects an empty appointment date', () => {
  assert.notEqual(validateAppointmentDate(''), null);
});

test('accepts a valid appointment time within clinic hours', () => {
  assert.equal(validateAppointmentTime('10:00', 20), null);
});

test('rejects an appointment time that has already passed today in Berlin clinic time', () => {
  const now = new Date('2026-11-30T12:00:00.000Z');
  const today = getClinicTodayString(now);
  assert.notEqual(validateAppointmentTime('09:00', 20, today, now), null);
});

test('accepts a future appointment time later today in Berlin clinic time', () => {
  const now = new Date('2026-11-30T08:00:00.000Z');
  const today = getClinicTodayString(now);
  assert.equal(validateAppointmentTime('10:00', 20, today, now), null);
});

test('rejects an appointment before opening hours', () => {
  assert.notEqual(validateAppointmentTime('08:30', 20), null);
});

test('rejects an appointment that finishes after closing', () => {
  assert.notEqual(validateAppointmentTime('16:50', 20), null);
});

test('rejects an invalid time format', () => {
  assert.notEqual(validateAppointmentTime('25:90', 20), null);
});

const appointments = [
  {
    id: 'CB-1001',
    clinicianId: 'doctor-1',
    date: '2026-12-01',
    startTime: '10:00',
    durationMinutes: 20,
    status: 'confirmed'
  }
];

test('detects an overlapping appointment for the same clinician', () => {
  assert.equal(
    hasAppointmentConflict(appointments, 'doctor-1', '2026-12-01', '10:10', 20),
    true
  );
});

test('allows an appointment immediately after an existing appointment', () => {
  assert.equal(
    hasAppointmentConflict(appointments, 'doctor-1', '2026-12-01', '10:20', 20),
    false
  );
});

test('does not report a conflict for another clinician', () => {
  assert.equal(
    hasAppointmentConflict(appointments, 'nurse-1', '2026-12-01', '10:10', 20),
    false
  );
});

test('ignores the appointment being rescheduled', () => {
  assert.equal(
    hasAppointmentConflict(appointments, 'doctor-1', '2026-12-01', '10:00', 20, 'CB-1001'),
    false
  );
});

const cutoffAppointment = {
  date: '2027-01-15',
  startTime: '12:00'
};

test('allows cancellation exactly 24 hours before the appointment', () => {
  const now = new Date('2027-01-14T11:00:00Z');
  assert.equal(isWithinCancellationCutoff(cutoffAppointment, now), true);
});

test('rejects cancellation less than 24 hours before the appointment', () => {
  const now = new Date('2027-01-14T12:00:00Z');
  assert.equal(isWithinCancellationCutoff(cutoffAppointment, now), false);
});
