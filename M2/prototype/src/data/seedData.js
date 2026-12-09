import { getClinicTodayString, isClinicWeekday } from '../utils/clinicTime.js';

function nextClinicDate(now, weekdaysAhead) {
  const date = new Date(`${getClinicTodayString(now)}T12:00:00Z`);
  for (let scheduledDays = 0; scheduledDays < weekdaysAhead;) {
    date.setUTCDate(date.getUTCDate() + 1);
    if (isClinicWeekday(date.toISOString().slice(0, 10))) scheduledDays++;
  }
  return date.toISOString().slice(0, 10);
}

export function makeSeedData(now = new Date()) {
  const createdAt = now.toISOString();
  return {
    appointments: [
      {
        id: 'CB-1001', patientId: 'patient-1', patientName: 'Alex Morgan',
        clinicianId: 'doctor-1', clinicianName: 'Dr. Samir Haddad', typeId: 'general',
        typeName: 'General physician', date: nextClinicDate(now, 2), startTime: '10:00',
        durationMinutes: 20, status: 'confirmed', createdAt
      },
      {
        id: 'CB-1002', patientId: 'patient-2', patientName: 'Jordan Lee',
        clinicianId: 'psych-1', clinicianName: 'Eva Lindgren', typeId: 'psychology',
        typeName: 'Psychological counseling', date: nextClinicDate(now, 3), startTime: '11:00',
        durationMinutes: 30, status: 'confirmed', createdAt
      }
    ],
    notifications: [{
      id: 'N-1001', userId: 'patient-1', appointmentId: 'CB-1001', title: 'Appointment confirmed',
      message: 'Your fictional appointment is confirmed.', createdAt, kind: 'confirmation'
    }],
    consents: {},
    audit: [],
    requests: []
  };
}