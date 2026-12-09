# AI Use Log — ClinicBook Prototype

This file records permitted AI assistance for prototype planning, implementation, debugging, and testing. Each team member must document their own actual AI usage. Do not invent verification results.

| Date | Tool | Team member | Purpose | Output produced | Verification / modification |
|---|---|---|---|---|---|
| 2026-11-29 | ChatGPT | Prototype lead — adham wael ahmed | Prototype planning and React + Vite implementation | Application structure, demo configuration, role-based demonstration login, patient booking, appointment management, staff schedule views, notification simulation, and MediDesk mock integration boundary | Code reviewed and modified by the team. |
| 2026-11-29 | ChatGPT | Prototype lead — adham wael ahmed | Feature implementation and debugging | Appointment rescheduling, patient-only cancellation and rescheduling permissions, centralized appointment validation rules, and UI improvements | Rescheduling, booking, cancellation, notifications, and persistence were checked in the browser. |
| 2026-11-29 | ChatGPT | Prototype lead — adham wael ahmed | Automated testing and validation | Automated tests for appointment dates, booking horizon, clinic hours, overlapping appointments, rescheduling conflicts, and cancellation cutoff | `npm run test:logic`: 13 tests passed. `npm run build`: successful. |

## Academic integrity boundary

AI assistance was used for prototype planning, implementation, debugging, and testing only.

AI must not write, draft, rewrite, or paraphrase any part of `M1/SRS.md`, including feature descriptions and requirements. The team must independently author and review the SRS.

## Additional entries

Every member who uses AI for permitted prototype development must add a dated entry documenting the actual tool, purpose, output, verification, and modifications.

| 2026-11-30 | ChatGPT | Prototype lead — adham wael ahmed | Prototype/SRS consistency review, bug fixes, and verification | Reset clinician selection when appointment type changes; reject past same-day times; show weekend validation feedback; reduce reminder content; correct reschedule heading and dashboard greeting | Verified locally: `npm run test:logic` passed all 15 tests; `npm run build` succeeded; browser checks passed for booking/type-and-clinician consistency, date/time validation, rescheduling, cancellation, reminders, and patient/clinician access restrictions. No SRS text was generated or edited. |


## Milestone 2

| Date | Tool | Team member | Purpose | Output produced | Verification / modification |
| --- | --- | --- | --- | --- | --- |
| 2026-12-09 | OpenAI Codex | Adham Wael Ahmed | Implement and verify the Milestone 2 prototype against the student-authored SRS | Updated the React/Vite prototype with F3 removal, per-patient consent and privacy controls, consent-aware simulated reminders, read and creation audit events, data-request persistence, retention cleanup, automated tests, and instructor documentation | Baseline logic suite passed 15 tests and the baseline production build passed with Vite's native config loader. The final suite passed 22 tests, both focused fixed-clock demonstrations passed, and the production build and preview HTTP asset checks succeeded. A headless Chrome check at 390 px verified consent-gated booking, patient privacy and request isolation, audit deduplication, responsive layout, and staff schedules. Git diff confirmed the SRS files, M1, and root README were untouched. |


## Milestone 2 final quality assurance

| Date | Tool | Team member | Purpose | Output produced | Verification / modification |
| --- | --- | --- | --- | --- | --- |
| 2026-12-09 | OpenAI Codex | Adham Wael Ahmed | Independently audit Milestone 2 against the SRS and verify the submission tree | Fixed stale slot recovery after a rejected booking, audited linked confirmation reads and booking purges, and supplied the missing favicon. Added browser QA source under scripts and updated the prototype README and ignore rules. | Clean npm ci completed. All 23 logic tests and the production build passed. Headless Chrome passed at 1440 px and 390 px on both production preview and the React Strict Mode development build, with no console or runtime errors. All 21 active IDs were checked against the prototype README and the protected paths were checked against HEAD. |

## Milestone 2 ChatGPT assistance

| Date | Tool | Team member | Purpose | Output produced | Verification / modification |
| --- | --- | --- | --- | --- | --- |
| 2026-12-08–09 | ChatGPT | Adham Wael Ahmed | Repository preparation, prototype planning and QA guidance | Created Itr2 from Itr1, copied the original SRS unchanged for independent student editing, prepared Codex implementation and audit prompts, and guided local tests and Git staging | Verified branch ancestry and unchanged Itr1; student terminal output showed 23 passing logic tests and a successful production build. |
| 2026-12-09 | ChatGPT | Adham Wael Ahmed | Final repository review and documentation cleanup | Inspected committed prototype services and documentation, checked submission paths, removed an obsolete reference in the prototype README, and recorded this assistance | GitHub comparison confirmed the original M1 and root README were unchanged and no generated dependencies or build output were committed. No fresh execution of the remote application was performed by ChatGPT. |
