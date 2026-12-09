import { demoAccounts } from '../data/clinicConfig.js';

export function signInAs(id) {
  const account = demoAccounts.find(person => person.id === id);
  if (!account) throw new Error('Select a valid demonstration account.');
  return { ...account };
}