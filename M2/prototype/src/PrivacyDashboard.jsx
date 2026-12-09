import React from 'react';

const requestLabels = {
  export: 'Export personal booking data',
  'delete-or-anonymize': 'Delete or anonymize personal booking data'
};

export default function PrivacyDashboard({ data, busy, onReminderConsent, onRequest }) {
  const { consent, history, requests } = data;
  return <>
    <section className="panel">
      <div className="section-heading"><div><h3>Consent</h3><p>Review your booking and reminder preferences.</p></div></div>
      <p>Booking data processing <strong>{consent.booking ? 'Granted' : 'Not granted'}</strong></p>
      <label className="consent-option">
        <input type="checkbox" checked={consent.reminders} disabled={busy}
          onChange={event => onReminderConsent(event.target.checked)} />
        Allow simulated appointment reminders
      </label>
      <p className="muted">Reminder consent is optional and you can withdraw it at any time.</p>
    </section>
    <section className="panel">
      <div className="section-heading"><div><h3>Booking activity</h3><p>When your booking records were created.</p></div></div>
      {history.length ? <ul className="privacy-list">{history.map(item =>
        <li key={item.id}>Booking recorded on <time dateTime={item.createdAt}>{formatTimestamp(item.createdAt)}</time></li>
      )}</ul> : <p className="empty">No booking activity to display.</p>}
    </section>
    <section className="panel">
      <div className="section-heading"><div><h3>Personal data requests</h3><p>Requests are saved in this demo for review.</p></div></div>
      <div className="request-actions">
        {Object.entries(requestLabels).map(([kind, label]) =>
          <button className="primary-button" key={kind} disabled={busy} onClick={() => onRequest(kind)}>{label}</button>
        )}
      </div>
      {requests.length ? <ul className="privacy-list">{requests.map(request =>
        <li key={request.id}>{requestLabels[request.kind]} · Submitted on {formatTimestamp(request.timestamp)}</li>
      )}</ul> : <p className="empty">No data requests submitted.</p>}
    </section>
  </>;
}

function formatTimestamp(value) {
  return new Date(value).toLocaleString(undefined, { timeZone: 'Europe/Berlin', timeZoneName: 'short' });
}
