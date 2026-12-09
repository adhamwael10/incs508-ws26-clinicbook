# ClinicBook Milestone 2 prototype

React and Vite demonstration for INCS508 Requirements Engineering. The [Milestone 2 SRS](../SRS.md) defines the requirements. All demo identities and records are fictional.

## Run locally

Use Node.js 22 or later and npm. From the repository root:

```sh
cd M2/prototype
npm ci
npm run dev
```

Open the loopback URL Vite prints. For the production bundle, run `npm run build` followed by `npm run preview`. The preview also works in environments where the development dependency optimizer is restricted. Use localhost or HTTPS for browser cryptography. Demo data is stored separately for each browser origin.

## Demo accounts

Select an account on the sign-in screen. No password is required.

| Role | Accounts |
| --- | --- |
| Patient | Alex Morgan (student), Jordan Lee (university employee) |
| Receptionist | Jana Novak |
| Clinician | Dr. Samir Haddad, Dr. Lina Weber, Nursing Team, Eva Lindgren |

## Instructor walkthrough

1. Sign in as Alex and select **Book appointment**. Choose General physician, select one of the two clinicians, then select an available weekday and time in Berlin clinic time. Try **Confirm booking** with the consent checkbox clear. Check it and confirm. Reopen the same selection and verify the booked slot is gone.
2. Open **Privacy & consent**. Verify booking consent is granted and the new booking appears as a dated activity event. Grant reminder consent. Submit both data requests and verify each appears as **Submitted**. The corresponding booking remains in the staff schedule.
3. Sign out, then sign in as Jordan. Check that Alex’s requests, notifications and booking activity are absent. Return as Alex after a reload to verify that consent and requests persisted.
4. Open **Schedule** as Jana and verify both patients’ records are visible. Sign in as the selected clinician to see that clinician’s schedule. Switch to the other general physician and verify the new booking is absent there.
5. With Alex’s reminder consent enabled, book an available slot within the next 24 hours and open **Notifications**. A simulated reminder appears with its scheduled and simulated delivery times. **Check for due reminders** can be run repeatedly and produces at most one reminder per booking. The fixed-clock browser check below demonstrates withdrawal before the reminder becomes due, then re-enabling reminders.
6. For an audit demonstration with fictional data, open browser DevTools and inspect the `audit` array in local storage key `clinicbook-demo-v1`. Open a staff schedule and look for one `schedule_record_viewed` entry per displayed row. Open patient privacy, then change reminder consent and verify the same view adds no duplicate booking-activity reads. Raw audit data has no application screen.

To start over, use a fresh browser profile or clear ClinicBook’s local storage for the origin. This resets demo bookings, requests and consent.

## Automated tests and deterministic demonstrations

```sh
npm test
npm run build
node --test --test-name-pattern="schedule exactly 24" tests/milestone2.test.mjs
node --test --test-name-pattern="retention demonstration" tests/milestone2.test.mjs
```

The reminder test creates a booking for 9 December 2026 at 10:00 Berlin time and verifies delivery at 10:00 Berlin time the previous day. It also checks an instant immediately before the due time, consent withdrawal, repeat processing and the appointment start boundary.

The retention test uses a clock fixed at 7 December 2026 at 08:00 UTC and a one-day demonstration policy. It purges an expired booking, its linked notification and an expired audit entry, while retaining the future booking and its recent audit entry. The app runs cleanup on sign-in and subsequent actions. Change `demoRetention` in `src/data/clinicConfig.js` to configure the demo values.

Run the desktop and mobile browser check with Chrome or Chromium installed. After building, set `CLINICBOOK_CHROME` to the browser executable and run `node scripts/browser-smoke.mjs`. The check serves the production bundle locally, uses a disposable profile and a fixed clock, and checks the consent gate, a stale booking slot, reminders, privacy requests, audit deduplication, staff schedules, and browser console errors.

## Requirement traceability

| ID | Prototype demonstration or gap |
| --- | --- |
| R01 | Demo sign-in gates the application and booking requires a patient role. |
| R02 | The account picker simulates login. University SSO is outside the prototype. |
| R03 | Normal application views limit booking activity, requests and notifications to the signed-in patient. Browser storage provides demo persistence and remains accessible to browser users. |
| R04 | Booking shows open slots for the chosen clinician, date and duration. |
| R05 | Booking validates consent, date, time and latest availability before saving and confirming. |
| R06 | The available types use proposed 15-, 20- and 30-minute durations. Final durations require UHC approval. |
| R10 | Reminder processing checks the patient’s current opt-in and skips bookings for other patients. |
| R11 | The simulated schedule is calculated 24 elapsed hours before the Berlin appointment. Processing is driven by in-app actions. |
| R12 | Simulated reminder text contains no name, appointment type, clinician or medical details. |
| R13 | Reception can view the clinic schedule. |
| R14 | Clinicians can view their own schedules. |
| R15 | Schedule access is staff-only and clinician records are scoped by clinician ID. Fine-grained production permissions are TBD. |
| R16 | The first new booking requires an explicit processing consent grant, saved per patient with the booking. |
| R17 | The service audits booking creation, patient activity and linked confirmation reads, staff schedule reads, and consent changes. It records a system actor for booking purges. Entries include timestamp, user ID, role and action type. View events are deduplicated per record and screen visit. Appointment editing is outside Milestone 2. |
| R18 | **Privacy & consent** shows the signed-in patient’s consent and dated booking activity. |
| R19 | The export action persists a submitted request and displays confirmation. |
| R20 | The deletion/anonymization action persists a submitted request and displays confirmation. |
| R21 | Configurable booking and audit retention purge expired records when the demo is exercised. |
| R22 | Patients can grant or withdraw reminder consent at any time in **Privacy & consent**. |
| R23 | Patients select an appointment type before choosing a time. |
| R24 | Patients select a matching clinician. General physician appointments offer two choices. |

### Removed in Milestone 2

R07–R09 and F3 are removed. The patient appointment list, rescheduling and cancellation controls are gone. Patients contact reception for appointment changes and cancellations. The privacy dashboard displays booking creation dates without appointment times, clinicians or appointment actions.

## Prototype assumptions and limitations

- Authentication, access control, audit logs and persistence are browser demonstrations. Local storage is editable and audit entries have no tamper protection. Use fictional records only. Live university SSO, MediDesk and reminder delivery require real integrations.
- The app uses Berlin clinic time, provisional weekday hours of 09:00–17:00 and a 30-day booking horizon. Reminders are checked during patient interactions. Within the 24-hour window, a consent grant or a later check can trigger a due reminder. Previously displayed reminders stay in the patient’s notification history until their booking expires.
- Retention defaults to 90 days from appointment end and 180 days from each audit event. These are demonstration durations under TBD-16. Booking and audit records expire independently. The app purges on interaction and has no background job.
- Data requests are submissions only. They persist for demonstration without fulfilling an export or approving a deletion. Request handling and retention of consent and request history remain undefined.
- Writes use browser Web Locks where supported. In browsers without Web Locks, use one active tab. Availability refreshes on navigation and is checked again at confirmation. A page already open in another tab can display an older snapshot.
- The copied Milestone 1 planning files describe the baseline. Use this README and the Milestone 2 SRS for the current demo.
