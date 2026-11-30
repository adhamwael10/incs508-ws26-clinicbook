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
