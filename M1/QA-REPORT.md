# ClinicBook Milestone 1 — QA Report

Member 3 QA record for the ClinicBook prototype on branch `Itr1`. This report records commands and browser checks run on this machine on 30 November 2026. It does not edit `M1/SRS.md` or `M1/prototype/src/App.jsx`.

## Test objective and scope

Confirm that the Milestone 1 prototype can be installed, that the automated logic tests and production build succeed on this machine, and that the manual checklist (demo role selection, booking, validation, clinician conflict, rescheduling, cancellation, role permissions, notifications, LocalStorage persistence, and the MediDesk label) matches what the running prototype actually does.

In scope: the React + Vite frontend in `M1/prototype`, fictional demo accounts, and LocalStorage key `clinicbook-demo-v1`.

Out of scope, and not treated as failures when the prototype labels them as simulations: university SSO, real email or SMS, a live MediDesk connection, and production healthcare storage.

## Environment

| Item | Recorded value |
|---|---|
| Date and time | 30 November 2026, about 19:28–19:36 Eastern European Standard Time |
| Operating system | macOS 26.0 (Build 25A354) |
| Machine time zone | Africa/Cairo (UTC+2) |
| Clinic time shown in the app | Europe/Berlin; dashboard date `2026-11-30` |
| Node.js | v22.23.3 |
| npm | 10.9.9 |
| Browser | Cursor embedded Chromium; Chrome/150.0.7871.250; Electron/43.8.4 |
| Prototype URL | http://127.0.0.1:5173/ (`npm run dev -- --host 127.0.0.1 --port 5173`, Vite v6.4.6) |
| Git base | `Itr1` at `a73c1dc` (`Finalize prototype validation and automated tests`) |
| QA branch | `qa/submission-check` |

`npm install` in `M1/prototype` completed with 67 packages added, 68 packages audited, and 0 vulnerabilities reported. No install error was shown.

Demo identities used: Alex Morgan (patient), Jordan Lee (patient), Jana Novak (receptionist), Dr. Samir Haddad (clinician), Eva Lindgren (clinician), Nursing Team (clinician). No real patient or personal data was entered.

## Commands and outcomes

Commands were run from `M1/prototype`. An earlier run in the same session and the captured evidence run both passed.

| Command | Result |
|---|---|
| `npm run test:logic` | 13 tests, 13 passed, 0 failed, 0 skipped. Exit code 0. |
| `npm run build` | Production build completed. Vite reported 35 modules transformed and no warnings. Exit code 0. |

Evidence: `M1/evidence/npm-test-logic.txt`, `M1/evidence/npm-build.txt`.

The logic tests cover a future weekday, a date beyond 30 days, an empty date, a valid clinic time, a time before opening, a time that ends after closing, an invalid time format, same-clinician overlap, a slot immediately after an existing appointment, a different clinician, reschedule exclusion, cancellation at exactly 24 hours, and cancellation inside 24 hours. They do not cover a weekend date, a past calendar date, or a time earlier on the current day. Those were checked in the browser.

The prototype lead's baseline of 13 passing logic tests and a successful build matches these runs. These counts are from this machine, not copied from that earlier log.

## Manual tests

Statuses are Pass, Fail, Blocked, or Not Run. Evidence files are in `M1/evidence/`.

| ID | Steps | Expected | Actual | Status | Evidence |
|---|---|---|---|---|---|
| QA-01 | Open the app. Read the login notice. Select Alex Morgan (patient), Jana Novak (receptionist), Dr. Samir Haddad, Eva Lindgren, and Nursing Team. | Each demo role opens its view. Login is clearly simulated, not SSO. | The login screen lists the six fictional accounts and says "Demonstration login only. This is not university single sign-on." Alex Morgan opened a patient dashboard with Book appointment. Jana Novak opened a receptionist workspace with no Book appointment control and a Clinic schedule. Each clinician opened "My clinician schedule" with no Book appointment control. There is no separate invalid-login control; every listed account can be selected. | Pass | `QA-01-demo-role-login.png`, `QA-01-patient-dashboard.png`, `QA-08-receptionist-schedule.png`, `QA-09-clinician-samir.png`, `QA-09-clinician-eva.png`, `QA-09-clinician-nursing.png` |
| QA-02 | As Alex Morgan, book General physician with Dr. Samir Haddad on Friday 2026-12-04 at 11:00. The clinician was selected explicitly after the type was set to general. | A confirmed appointment appears in the patient list and a confirmation is shown. | The app showed "Your appointment has been booked successfully." The list then contained General physician, Dr. Samir Haddad, 2026-12-04, 11:00, 20 min, status confirmed, id `CB-1796059878481`. A confirmation notification was stored. | Pass | `QA-02-patient-booking-confirmed.png`, `QA-10-notifications.png` |
| QA-03 | As Alex Morgan, set a past Friday (2026-11-27), Saturday 2026-12-05, Thursday 2026-12-31, and today 2026-11-30 at 09:00. Inspect the time list for times outside 09:00–17:00. | Invalid input is rejected with an understandable validation message. | Past date 2026-11-27 was accepted into the date field and Confirm booking then showed "Please select a future date." Saturday 2026-12-05 left Available time empty and disabled Confirm booking, with no message. The date input `min` was 2026-11-30 and `max` was 2026-12-30; 2026-12-31 was still accepted into the field, times were offered, and Confirm booking showed "Appointments can only be booked up to 30 days ahead." The time list only offered 09:00 through 16:30. No UI control offered 08:30 or a slot that ends after 17:00; those rejections are in logic tests 5 and 6. At 19:31 local time, booking Dr. Samir Haddad for 2026-11-30 at 09:00 succeeded and was stored as confirmed (`CB-1796059895920`). | Fail | `QA-03-past-date-message.png`, `QA-03-weekend-no-message.png`, `QA-03-beyond-horizon-message.png`, `QA-03-past-time-today-accepted.png` |
| QA-04 | On 2026-12-02, compare Dr. Samir Haddad's slots with the seeded 10:00 appointment. Switch the type to nursing without re-selecting the clinician, then explicitly select Nursing Team and book 10:00. | Overlapping confirmed appointments for the same clinician are prevented. A valid non-overlapping option, including another clinician, can be accepted. | With Dr. Samir Haddad actually selected, 10:00 was absent while `CB-1001` was confirmed, and 10:00 returned after that appointment was cancelled. After the type was changed to nursing, the dropdown displayed Nursing Team but 10:00 stayed hidden. Confirm booking saved a Nursing appointment with Dr. Samir Haddad at 09:00 (`CB-1796059835901`), not with Nursing Team. After Nursing Team was explicitly selected, 10:00 was offered and the saved appointment was Nursing Team at 10:00 (`CB-1796059858174`). | Fail | `QA-04-type-change-slots.png`, `QA-04-booked-clinician-mismatch.png`, `QA-04-nursing-10-00-selected.png` |
| QA-05 | As Alex Morgan, reschedule `CB-1796059878481` from 2026-12-04 11:00 to 2026-12-07 14:00. Then open booking for Dr. Samir Haddad on 2026-12-04. | The date and time update, the old slot is released, and an in-app update is recorded. | The appointment row changed to 2026-12-07 14:00 and stayed confirmed. Notification: "Appointment rescheduled" / "Your appointment with Dr. Samir Haddad has been moved to 2026-12-07 at 14:00." On 2026-12-04, 11:00 was offered again for Dr. Samir Haddad. The reschedule screen's top heading said "Dashboard" while the form said "Reschedule appointment". | Pass | `QA-05-reschedule-form.png`, `QA-05-reschedule-saved.png`, `QA-10-notifications.png` |
| QA-06 | As Alex Morgan, cancel confirmed `CB-1001` (2026-12-02 10:00, more than 24 hours away). Then cancel `CB-1796059895920` (2026-11-30 09:00) at 19:32 local time. | Status changes for an eligible cancellation, an in-app update is recorded, and the cutoff is enforced. | `CB-1001` changed to cancelled, its Reschedule and Cancel controls disappeared, and the notification said "Your appointment on 2026-12-02 at 10:00 was cancelled." The 2026-11-30 09:00 appointment stayed confirmed and the app showed "Appointments can only be cancelled at least 24 hours in advance." That manual cutoff used a same-day time that had already passed. A future appointment inside the next 24 hours was not booked separately. Logic tests 12 and 13 cover the 24-hour boundary with a fixed clock. | Pass | `QA-06-cancellation-confirmed.png`, `QA-06-cancellation-cutoff.png`, `QA-10-notifications.png` |
| QA-07 | Compare appointment actions for Alex Morgan, Jordan Lee, the receptionist, and the clinicians. | Patient reschedule and cancel controls appear only for eligible appointments owned by that patient. | Alex Morgan saw Reminder, Reschedule, and Cancel on his confirmed rows only. The cancelled row had no actions. Jordan Lee saw only his own appointment, CB-1002 with Eva Lindgren on 2026-12-03 at 11:00, with Reminder, Reschedule, and Cancel. Jordan's notification count was 0. Receptionist and clinician rows offered Reminder only. | Pass | `QA-07-patient-permissions-jordan.png`, `QA-11-persistence-after-reload.png`, `QA-08-receptionist-schedule.png`, `QA-09-clinician-samir.png` |
| QA-08 | Sign in as Jana Novak and open Appointments. | The receptionist can view the clinic schedule. Patient cancel and reschedule controls are not offered. | The page title was "Clinic schedule". It listed Alex Morgan and Jordan Lee appointments, including the cancelled row. Confirmed rows had Reminder only. Book appointment was not in the navigation. | Pass | `QA-08-receptionist-schedule.png` |
| QA-09 | Sign in as each clinician and open Appointments. | The schedule is limited to that clinician's assigned appointments. | Dr. Samir Haddad saw only appointments stored with clinician id `doctor-1`: cancelled CB-1001, the mis-saved nursing appointment `CB-1796059835901`, `CB-1796059878481`, and `CB-1796059895920`. He did not see Jordan Lee's appointment or the Nursing Team 10:00 appointment. Eva Lindgren saw only CB-1002, Jordan Lee, 2026-12-03 11:00. Nursing Team saw only `CB-1796059858174`. None had Reschedule or Cancel. The dashboard greeted Dr. Samir Haddad as "Hello, Dr." | Pass | `QA-09-clinician-samir.png`, `QA-09-clinician-greeting.png`, `QA-09-clinician-eva.png`, `QA-09-clinician-nursing.png` |
| QA-10 | As Alex Morgan, use Reminder on a confirmed appointment and open Notifications. | An in-app entry is recorded. It is not presented as email or SMS delivery. | Notifications increased from 7 to 8. The new entry was titled "Appointment reminder (simulation)". The page subtitle says "Appointment confirmations, updates and simulated reminders." No email or SMS delivery was claimed. The reminder text named Dr. Samir Haddad because it was created from the mis-saved nursing appointment. | Pass | `QA-10-notifications.png` |
| QA-11 | After creating and updating appointments, reload http://127.0.0.1:5173/ and sign in again as Alex Morgan. | Demo data persists in LocalStorage. This is demo-only persistence, not secure production storage. | Reload returned to the role-selection screen; the signed-in session is not stored. LocalStorage key `clinicbook-demo-v1` still held 6 appointments, including the cancellation, the reschedule to 2026-12-07 14:00, and the new bookings. Signing in as Alex Morgan showed the same rows and 8 notifications. | Pass | `QA-11-persistence-after-reload.png` |
| QA-12 | Read the MediDesk note on the patient dashboard and on a clinician dashboard. | The integration is labelled as a mock or simulation. No live connection is claimed. | The dashboard says "MediDesk schedule adapter — SIMULATION" and "No live MediDesk connection is configured. Availability and schedule exchange are simulated for demonstration." The same sentence was present on the receptionist and clinician dashboards. | Pass | `QA-01-patient-dashboard.png`, `QA-09-clinician-greeting.png` |

Manual summary: Pass 10, Fail 2, Blocked 0, Not Run 0. The two failures are QA-03 and QA-04.

## Defects

All defects below are Open. None were fixed or retested in this session.

### BUG-01 — Changing appointment type keeps the previous clinician

- Environment: Cursor embedded Chromium, 30 November 2026, about 19:30 EET. Node/npm are not involved in this UI path.
- Precondition: Alex Morgan is signed in. The booking clinician state starts as Dr. Samir Haddad.
- Steps: Open Book appointment. Choose 2026-12-02. Change Appointment type from General physician to Nursing appointment. Do not open the clinician dropdown. Confirm booking at 09:00.
- Expected: The booking uses the clinician shown in the dropdown, Nursing Team, and the time list reflects Nursing Team's availability.
- Actual: The dropdown displayed "Nursing Team — Nurse", but 10:00 stayed hidden because Dr. Samir Haddad was still occupied then. The saved appointment was a Nursing appointment with Dr. Samir Haddad (`CB-1796059835901`). Explicitly selecting Nursing Team afterward offered 10:00 and saved Nursing Team correctly. The same stale-clinician behavior occurred in reverse when switching from nursing back to general: the dropdown showed Dr. Samir Haddad while the time list still matched Nursing Team until the clinician was selected again.
- Severity: High. A patient can confirm an appointment with a clinician they did not select, and the conflict check can hide or show the wrong slots.
- Evidence: `QA-04-type-change-slots.png`, `QA-04-booked-clinician-mismatch.png`, `QA-04-nursing-10-00-selected.png`.
- Status: Open.

### BUG-02 — A time earlier today can be booked

- Environment: same browser, 30 November 2026, 19:31 EET. Clinic date displayed as 2026-11-30.
- Precondition: Alex Morgan is signed in. Dr. Samir Haddad is explicitly selected. No appointment exists for him on 2026-11-30.
- Steps: Set Preferred date to 2026-11-30, choose 09:00, and confirm.
- Expected: A time that has already passed is rejected with a validation message.
- Actual: The appointment was confirmed (`CB-1796059895920`, General physician, Dr. Samir Haddad, 2026-11-30 09:00). The time list offered the full 09:00–16:30 range on the current day.
- Severity: Medium. It allows a confirmed booking in the past. It does not block later valid bookings.
- Evidence: `QA-03-past-time-today-accepted.png`.
- Status: Open.

### BUG-03 — A weekend date disables booking without an explanation

- Environment: same browser, 30 November 2026.
- Precondition: Alex Morgan is on Book appointment.
- Steps: Set Preferred date to Saturday 2026-12-05.
- Expected: The invalid date is rejected with an understandable message, such as the weekday rule already implemented in the logic layer.
- Actual: Available time contained only "Choose a time". Confirm booking was disabled. No toast or field message appeared. The browser validity message on the date input was empty because the Saturday is inside the input `min`/`max` range.
- Severity: Low. The booking cannot be submitted, but the user is not told why.
- Evidence: `QA-03-weekend-no-message.png`.
- Status: Open.

### BUG-04 — Reschedule page heading says Dashboard

- Environment: same browser, 30 November 2026.
- Steps: As Alex Morgan, choose Reschedule on a confirmed appointment.
- Expected: The page heading identifies rescheduling.
- Actual: The top heading is "Dashboard". The form heading is "Reschedule appointment". Sidebar does not mark a reschedule destination.
- Severity: Low. Cosmetic. Saving a new time still worked.
- Evidence: `QA-05-reschedule-form.png`.
- Status: Open.

### BUG-05 — Dashboard greeting uses only the first word of the name

- Environment: same browser, 30 November 2026.
- Steps: Sign in as Dr. Samir Haddad and as Nursing Team. Read the dashboard greeting.
- Expected: The greeting uses the person's name.
- Actual: Dr. Samir Haddad is greeted "Hello, Dr." Nursing Team is greeted "Hello, Nursing". Alex Morgan, Jordan Lee, Jana Novak, and Eva Lindgren greet with the first name, which reads normally.
- Severity: Low. Cosmetic. The account name in the header is still the full name.
- Evidence: `QA-09-clinician-greeting.png`.
- Status: Open.

## Known limitations and simulations

These match the prototype scope and are not counted as defects.

- Sign-in is a demo role selector. The screen states that it is not university single sign-on. No password is requested.
- Appointment and notification data persist only in browser LocalStorage (`clinicbook-demo-v1`). The signed-in session is lost on refresh. This is not secure production storage.
- Reminders and updates are in-app records. The reminder title includes "(simulation)". No email or SMS is sent.
- MediDesk is a labelled simulation. The UI says no live connection is configured.
- Clinic hours (Monday–Friday 09:00–17:00), durations, the 30-day horizon, and the 24-hour cancellation cutoff are shown as proposed values pending team confirmation.
- The running UI has no medical-record, prescription, billing, or video-consultation screens. The prototype README states those are outside this prototype.

## SRS comparison

`M1/SRS.md` is not in `Itr1` at `a73c1dc`, and it is not elsewhere in this clone. The SRS-to-prototype comparison was not run. No SRS statement was checked, and `M1/SRS.md` was not edited.

Unresolved for the SRS owner and prototype lead:

- Add or point to the finished `M1/SRS.md` so role names, appointment states, and workflows can be compared with the prototype.
- Confirm whether the SRS allows a past time on the current day. The prototype currently accepts one (BUG-02).
- Confirm whether a weekend should show the weekday message in the UI. The logic layer has that message, and the booking screen does not show it (BUG-03).
- The booking screen says hours, durations, and booking rules are pending team confirmation. Those values should match the SRS once the team agrees them.
- BUG-01 can store a nursing appointment against the general physician. That behavior should not be described as intentional in the SRS.

## Not tested

- `M1/SRS.md` against the prototype, because the file is absent.
- A future appointment that is still inside the next 24 hours, as a separate manual cancellation case. The same-day past appointment and the automated 24-hour tests were run.
- Changing the operating-system clock.
- `npm run preview` after the production build. `npm run build` itself succeeded.
- Responsive layout on a small viewport.
- Real SSO, real email, real SMS, and a live MediDesk connection. The prototype does not provide those, and the UI says so.

## Final QA summary

Tested on this machine: install, 13/13 logic tests, production build, and all 12 manual checklist items.

Passed: QA-01, QA-02, QA-05, QA-06, QA-07, QA-08, QA-09, QA-10, QA-11, QA-12.

Failed: QA-03 and QA-04.

Blocked: none.

Not run: SRS comparison, plus the items in "Not tested".

Open defects: BUG-01 (high), BUG-02 (medium), BUG-03 (low), BUG-04 (low), BUG-05 (low).

The prototype can demonstrate role selection, a correctly selected booking, overlap prevention when the clinician selection matches the stored clinician, rescheduling, cancellation with a 24-hour message, staff schedules, simulated reminders, LocalStorage demo data, and a simulated MediDesk label. It should not be described as using SSO, real notifications, live MediDesk, or secure storage.

## Handoff record

| Handoff item | Record |
|---|---|
| Branch | `qa/submission-check`, based on `Itr1` |
| QA report | `M1/QA-REPORT.md` |
| Evidence | `M1/evidence/` |
| Logic tests | Total 13. Passed 13. Failed 0. Not run 0. |
| Production build | Pass |
| Manual tests | Pass 10. Fail 2. Blocked 0. Not run 0. |
| Open defects | BUG-01, BUG-02, BUG-03, BUG-04, BUG-05 |
| Date | 30 November 2026 |

Execution note: the commands and browser checks above were executed on this computer, and this report was drafted from those outputs and screenshots. Results were not invented and were not copied from the prototype lead's log. The team member who owns this submission should add their own AI-use entry. No SRS text was drafted or edited.
