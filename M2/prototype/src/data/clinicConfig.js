export const clinicConfig = {
  clinicName: 'University Health Center',
  timeZone: 'Europe/Berlin',
  openingHours: { weekdays: [1,2,3,4,5], start: '09:00', end: '17:00', source: 'Team proposal – pending confirmation' },
  appointmentTypes: [
    { id:'general', name:'General physician', durationMinutes:20, description:'General medical consultation', proposed:true },
    { id:'nursing', name:'Nursing appointment', durationMinutes:15, description:'Basic nursing care and health checks', proposed:true },
    { id:'psychology', name:'Psychological counseling', durationMinutes:30, description:'Short-term counseling', proposed:true }
  ],
  bookingHorizonDays:30,
  demoRetention: { bookingDays: 90, auditDays: 180 },
  reminderLeadHours:24,
  language:'English'
};
export const demoAccounts = [
  {id:'patient-1',name:'Alex Morgan',email:'alex.morgan@university.example',role:'patient',subtitle:'Student',initials:'AM'},
  {id:'patient-2',name:'Jordan Lee',email:'jordan.lee@university.example',role:'patient',subtitle:'University employee',initials:'JL'},
  {id:'reception-1',name:'Jana Novak',email:'jana.novak@clinicbook.demo',role:'receptionist',subtitle:'Lead receptionist',initials:'JN'},
  {id:'doctor-1',name:'Dr. Samir Haddad',email:'samir.haddad@clinicbook.demo',role:'clinician',clinicianType:'general',subtitle:'General physician',initials:'SH'},
  {id:'doctor-2',name:'Dr. Lina Weber',email:'lina.weber@clinicbook.demo',role:'clinician',clinicianType:'general',subtitle:'General physician',initials:'LW'},
  {id:'psych-1',name:'Eva Lindgren',email:'eva.lindgren@clinicbook.demo',role:'clinician',clinicianType:'psychology',subtitle:'Psychologist',initials:'EL'},
  {id:'nurse-1',name:'Nursing Team',email:'nursing@clinicbook.demo',role:'clinician',clinicianType:'nursing',subtitle:'Nurse',initials:'NT'}
];
export const clinicians = [
  {id:'doctor-1',name:'Dr. Samir Haddad',type:'general',title:'General physician'},
  {id:'doctor-2',name:'Dr. Lina Weber',type:'general',title:'General physician'},
  {id:'nurse-1',name:'Nursing Team',type:'nursing',title:'Nurse'},
  {id:'doctor-2',name:'Dr. Lina Weber',email:'lina.weber@clinicbook.demo',role:'clinician',clinicianType:'general',subtitle:'General physician',initials:'LW'},
  {id:'psych-1',name:'Eva Lindgren',type:'psychology',title:'Psychologist'}
];
