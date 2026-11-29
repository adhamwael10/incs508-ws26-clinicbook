import { demoAccounts } from './clinicConfig.js';
const isoDate = (offset) => { const d=new Date(); d.setDate(d.getDate()+offset); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
export function makeSeedData(){ return {
 appointments:[
  {id:'CB-1001',patientId:'patient-1',patientName:'Alex Morgan',patientEmail:'alex.morgan@university.example',clinicianId:'doctor-1',clinicianName:'Dr. Samir Haddad',typeId:'general',typeName:'General physician',date:isoDate(2),startTime:'10:00',durationMinutes:20,status:'confirmed',createdAt:new Date().toISOString()},
  {id:'CB-1002',patientId:'patient-2',patientName:'Jordan Lee',patientEmail:'jordan.lee@university.example',clinicianId:'psych-1',clinicianName:'Eva Lindgren',typeId:'psychology',typeName:'Psychological counseling',date:isoDate(3),startTime:'11:00',durationMinutes:30,status:'confirmed',createdAt:new Date().toISOString()}
 ],
 notifications:[{id:'N-1001',userId:'patient-1',title:'Appointment confirmed',message:'Your general physician appointment is confirmed.',createdAt:new Date().toISOString(),read:false,kind:'confirmation'}]
}; }
export { demoAccounts };
