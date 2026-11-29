# ClinicBook Prototype — Manual Test Plan

Run only against fictional demonstration data. Record the actual result, date, tester and evidence for each test. Do not mark a test passed unless it was executed.

| ID | Scenario | Expected result |
|---|---|---|
| T01 | Select a valid patient demo account | Patient portal opens |
| T02 | Attempt an invalid login selection, if available | Clear validation feedback appears |
| T03 | Patient views appointments | Only that patient's appointments appear |
| T04 | Book an available slot | Appointment is saved and shown in patient view |
| T05 | Attempt to book an occupied slot | Conflicting booking is rejected |
| T06 | Reschedule an appointment | New slot is reserved and old slot released |
| T07 | Cancel an appointment | Status is updated and slot availability is recalculated |
| T08 | Refresh after a booking | Fictional demo state persists |
| T09 | Login as receptionist | Relevant clinic schedule is displayed |
| T10 | Login as clinician | Appropriate clinician schedule is displayed |
| T11 | Attempt unauthorized role/page access | Restricted view is unavailable or user is redirected |
| T12 | Generate a reminder simulation | In-app notification is displayed; no email/SMS is claimed |
| T13 | Inspect MediDesk adapter behavior | Mock exchange is clearly labelled and no live integration is claimed |
| T14 | Inspect responsive layout on smaller viewport | Core navigation and workflows remain usable |
| T15 | Run `npm run build` | Vite production build completes successfully |

## Execution record

| Test ID | Tester | Date | Actual result | Evidence / issue |
|---|---|---|---|---|
| | | | | |

