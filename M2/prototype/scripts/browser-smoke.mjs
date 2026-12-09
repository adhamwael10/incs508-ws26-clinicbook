import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, readFile, realpath, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { preview } from 'vite';

const KEY = 'clinicbook-demo-v1';
const chrome = process.env.CLINICBOOK_CHROME;
if (!chrome) throw new Error('Set CLINICBOOK_CHROME to the Chrome or Chromium executable.');
const externalUrl = process.env.CLINICBOOK_SMOKE_URL;
const server = externalUrl ? null : await preview({
  configLoader: 'native',
  preview: { host: '127.0.0.1', port: 0, open: false }
});
const url = externalUrl ?? `http://127.0.0.1:${server.httpServer.address().port}/`;
const tempRoot = await realpath(tmpdir());
const profile = await mkdtemp(join(tempRoot, 'clinicbook-smoke-'));
const browser = spawn(chrome, [
  '--headless=new', '--disable-gpu', '--no-first-run', '--remote-debugging-port=0',
  `--user-data-dir=${profile}`, 'about:blank'
], { windowsHide: true, stdio: 'ignore' });
let launchError;
browser.on('error', error => { launchError = error; });
let socket;

async function eventually(label, check) {
  for (let attempt = 0; attempt < 80; attempt++) {
    if (launchError) throw launchError;
    if (browser.exitCode !== null) throw new Error(`Chrome exited while checking ${label}`);
    const result = await check();
    if (result) return result;
    await delay(100);
  }
  throw new Error(`Timed out checking ${label}`);
}

try {
  const port = await eventually('Chrome DevTools port', async () => {
    const content = await readFile(join(profile, 'DevToolsActivePort'), 'utf8').catch(error => {
      if (!['ENOENT', 'EBUSY'].includes(error.code)) throw error;
      return '';
    });
    return content.split(/\r?\n/)[0];
  });
  const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  socket = new WebSocket(pages.find(page => page.type === 'page').webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  const errors = [];
  const pending = new Map();
  let counter = 0;
  socket.addEventListener('message', event => {
    const message = JSON.parse(event.data);
    if (message.id) {
      pending.get(message.id)?.(message);
      pending.delete(message.id);
    }
    if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails);
    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
      errors.push(message.params.args.map(arg => arg.value ?? arg.description));
    }
    if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') {
      errors.push(message.params.entry.text);
    }
  });
  async function send(method, params) {
    const id = ++counter;
    const response = await new Promise(resolve => {
      pending.set(id, resolve);
      socket.send(JSON.stringify({ id, method, params }));
    });
    if (response.error) throw new Error(JSON.stringify(response.error));
    return response.result;
  }
  async function evaluate(fn, ...args) {
    const result = await send('Runtime.evaluate', {
      expression: `(${fn})(${args.map(arg => JSON.stringify(arg)).join(',')})`,
      returnByValue: true
    });
    if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
    return result.result.value;
  }

  const text = () => evaluate(() => document.body.innerText);
  const wait = label => eventually(label, async () => (await text()).includes(label));
  const readStore = () => evaluate(key => JSON.parse(localStorage.getItem(key)), KEY);
  const click = label => eventually(`button ${label}`, () => evaluate(name => {
    const button = [...document.querySelectorAll('button')].find(item => !item.disabled &&
      (item.querySelector('.account-details strong')?.textContent ?? item.textContent).trim().startsWith(name));
    button?.click();
    return Boolean(button);
  }, label));
  const change = (selector, value) => evaluate((sel, next) => {
    const input = document.querySelector(sel);
    const prototype = input.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(prototype, 'value').set.call(input, next);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }, selector, value);
  const toggle = () => evaluate(() => document.querySelector('input[type=checkbox]').click());
  const widthFits = () => evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  const dateField = 'input[type=date]';
  const typeField = '.form-grid label:nth-child(1) select';
  const clinicianField = '.form-grid label:nth-child(2) select';
  const timeField = '.form-grid label:nth-child(4) select';

  await send('Runtime.enable');
  await send('Log.enable');
  await send('Page.enable');
  const clockScript = `(() => {
    window.clinicbookClock = Date.parse('2026-12-07T08:00:00Z');
    const RealDate = Date;
    window.Date = class extends RealDate {
      constructor(...args) { super(...(args.length ? args : [window.clinicbookClock])); }
      static now() { return window.clinicbookClock; }
    };
  })()`;
  await send('Page.addScriptToEvaluateOnNewDocument', { source: clockScript });
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url });
  await wait('Welcome to ClinicBook');
  assert.equal(await evaluate(() => new Date().toISOString()), '2026-12-07T08:00:00.000Z');
  assert.ok(await widthFits(), 'desktop login fits viewport');
  assert.doesNotMatch(await text(), /Confirm booking|Privacy & consent|Open schedule/);
  await click('Alex Morgan');
  await click('Book appointment');
  await wait('Find an appointment');
  assert.doesNotMatch(await text(), /^(My appointments|Reschedule|Cancel appointment|Open schedule)/im);
  await change(typeField, 'nursing');
  assert.equal(await evaluate(selector => document.querySelector(selector).value, clinicianField), 'nurse-1');
  await change(typeField, 'general');
  await change(clinicianField, 'doctor-2');
  await change(dateField, '2026-12-12');
  await wait('weekdays only');
  await change(dateField, '2026-12-08');
  await eventually('available slots', () => evaluate(sel => document.querySelector(sel).options.length > 1, timeField))
    .catch(async error => { throw new Error(`${error.message}\n${await text()}`, { cause: error }); });
  await change(timeField, '09:00');
  await click('Confirm booking');
  await wait('Please consent');
  await toggle();

  // Simulate another tab taking the chosen slot after this form showed availability.
  await evaluate(key => {
    const state = JSON.parse(localStorage.getItem(key));
    state.appointments.push({
      ...state.appointments[0], id: 'concurrent-fixture', clinicianId: 'doctor-2',
      clinicianName: 'Dr. Lina Weber', patientId: 'patient-2', patientName: 'Jordan Lee',
      date: '2026-12-08', startTime: '09:00'
    });
    localStorage.setItem(key, JSON.stringify(state));
  }, KEY);
  await click('Confirm booking');
  await wait('This time is unavailable');
  assert.equal(await evaluate(sel => [...document.querySelector(sel).options].some(option => option.value === '09:00'), timeField), false);
  await change(timeField, '10:00');
  await click('Confirm booking');
  await wait('Your appointment has been booked successfully.');
  const booking = (await readStore()).appointments.find(item => item.clinicianId === 'doctor-2' && item.patientId === 'patient-1');
  assert.equal(booking.durationMinutes, 20);
  assert.ok((await readStore()).audit.some(event => event.actionType === 'booking_confirmation_viewed' && event.recordId === booking.id));

  await click('Privacy & consent');
  await wait('Booking activity');
  const views = (await readStore()).audit.filter(event => event.actionType === 'booking_activity_viewed').length;
  await toggle();
  await wait('Reminder consent granted');
  await toggle();
  await wait('Reminder consent withdrawn');
  await evaluate(() => { window.clinicbookClock = Date.parse('2026-12-07T09:00:00Z'); });
  await click('Notifications');
  await wait('Recent notifications');
  await click('Check for due reminders');
  await wait('Reminder check complete');
  assert.doesNotMatch(await text(), /Appointment reminder · simulation/);
  await click('Privacy & consent');
  await wait('Booking activity');
  const currentViews = (await readStore()).audit.filter(event => event.actionType === 'booking_activity_viewed').length;
  assert.equal(currentViews, views * 2);
  await toggle();
  await wait('Reminder consent granted');
  await click('Export personal booking data');
  await wait('Export request submitted.');
  await click('Delete or anonymize personal booking data');
  await wait('Deletion or anonymization request submitted for review.');
  assert.equal((await readStore()).audit.filter(event => event.actionType === 'booking_activity_viewed').length, currentViews);
  await click('Notifications');
  await wait('Appointment reminder · simulation');
  await click('Check for due reminders');
  await wait('Reminder check complete');
  const stored = await readStore();
  const reminders = stored.notifications.filter(item => item.kind === 'reminder');
  assert.equal(reminders.length, 1);
  assert.equal(reminders[0].scheduledAt, '2026-12-07T09:00:00.000Z');
  assert.equal(reminders[0].message, 'You have an upcoming appointment at the University Health Center.');
  assert.ok(stored.audit.every(event => Number.isFinite(Date.parse(event.timestamp)) && event.userId && event.role && event.actionType));

  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await send('Page.reload');
  await wait('Welcome to ClinicBook');
  await click('Jordan Lee');
  await click('Privacy & consent');
  await wait('No data requests submitted.');
  assert.match(await text(), /Booking data processing Not granted/);
  assert.equal(await evaluate(() => document.querySelector('input[type=checkbox]').checked), false);
  assert.ok(await widthFits(), 'mobile privacy fits viewport');
  await click('Sign out');
  await click('Alex Morgan');
  await click('Privacy & consent');
  await wait('Submitted on');
  assert.equal(await evaluate(() => document.querySelector('input[type=checkbox]').checked), true);
  assert.equal((await readStore()).requests.length, 2);
  await click('Sign out');
  await click('Dr. Lina Weber');
  await click('Open schedule');
  await wait('My clinician schedule');
  assert.doesNotMatch(await text(), /Privacy & consent|Book appointment|Dr\. Samir Haddad/);
  assert.equal(await evaluate(() => document.querySelectorAll('tbody tr').length), 2);
  assert.ok(await widthFits(), 'mobile schedule table scrolls inside viewport');
  await click('Sign out');
  await click('Jana Novak');
  await click('Open schedule');
  await wait('Clinic schedule');
  assert.equal(await evaluate(() => document.querySelectorAll('tbody tr').length), 4);
  assert.deepEqual(errors, [], 'browser reported console or runtime errors');
  console.log('ClinicBook browser QA passed at 1440 px and 390 px.');
} finally {
  socket?.close();
  browser.kill();
  if (server) await server.close();
  const target = await realpath(profile);
  if (dirname(target) === tempRoot && basename(target).startsWith('clinicbook-smoke-')) {
    await rm(target, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  }
}
