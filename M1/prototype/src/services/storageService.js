import { makeSeedData } from '../data/seedData.js';
const KEY='clinicbook-demo-v1';
export function loadStore(){ try { const raw=localStorage.getItem(KEY); if(raw) return JSON.parse(raw); } catch(e){ console.warn('Could not read demo storage',e); } return makeSeedData(); }
export function saveStore(store){ try { localStorage.setItem(KEY,JSON.stringify(store)); } catch(e){ console.warn('Could not save demo storage',e); } }
export function resetStore(){ localStorage.removeItem(KEY); return makeSeedData(); }
