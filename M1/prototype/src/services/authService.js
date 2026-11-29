export function signInAs(account){ if(!account?.id || !['patient','receptionist','clinician'].includes(account.role)) throw new Error('Select a valid demonstration account.'); return {...account}; }
