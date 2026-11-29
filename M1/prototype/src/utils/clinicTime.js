export const getClinicTodayString=()=>{const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());const v=Object.fromEntries(parts.map(p=>[p.type,p.value]));return `${v.year}-${v.month}-${v.day}`;};
export const isClinicWeekday=(date)=>{const d=new Date(`${date}T12:00:00Z`).getUTCDay();return d>=1&&d<=5;};
