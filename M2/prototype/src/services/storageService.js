import { makeSeedData } from '../data/seedData.js';

const KEY = 'clinicbook-demo-v1';

export function loadStore(storage = localStorage) {
  let stored;
  try {
    stored = JSON.parse(storage.getItem(KEY));
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
  }

  const data = stored ?? makeSeedData();
  return {
    ...data,
    notifications: data.notifications.filter(item =>
      item.kind === 'confirmation' || (item.kind === 'reminder' && item.scheduledAt)),
    consents: data.consents ?? {},
    audit: data.audit ?? [],
    requests: data.requests ?? []
  };
}

export function saveStore(store, storage = localStorage) {
  storage.setItem(KEY, JSON.stringify(store));
}

export function transactStore(change) {
  const run = () => {
    const { store, data } = change(loadStore());
    saveStore(store);
    return { store, data };
  };
  return navigator.locks ? navigator.locks.request(KEY, run) : Promise.resolve().then(run);
}