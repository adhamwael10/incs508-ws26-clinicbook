# ClinicBook Prototype

React + Vite demonstration prototype for INCS508 Requirements Engineering Milestone 1.

## Scope

- Simulated university-account login for patient, receptionist and clinician demo roles.
- Patient dashboard, available slots, booking, rescheduling and cancellation.
- Prevention of overlapping confirmed appointments for the same clinician.
- In-app confirmations and update notifications; reminders are manually simulated.
- Receptionist clinic schedule and clinician-specific schedule views.
- Clearly labelled MediDesk mock adapter; no live integration.
- LocalStorage persistence for fictional demonstration data.

The prototype does not implement medical records, prescriptions, billing or video consultations.

## Limitations

This is a frontend prototype, not a production healthcare system. Login is a role selector, LocalStorage is not secure storage, notifications are simulated, and MediDesk is not connected. Provisional values in `src/data/clinicConfig.js` must be approved by the team and aligned with the independently authored SRS.

## Run

Requires Node.js and npm.

```bash
npm install
npm run test:logic
npm run dev
```

Run a production build with `npm run build`.

## Demo accounts

Select an account on the login screen; no password is required. All identities are fictional:

- Alex Morgan — patient (student)
- Jordan Lee — patient (university employee)
- Jana Novak — receptionist
- Dr. Samir Haddad — clinician (physician)
- Eva Lindgren — clinician (psychologist)
- Nursing Team — clinician (nurse)

## Reset demo data

Remove the `clinicbook-demo-v1` LocalStorage key in browser developer tools and refresh.
