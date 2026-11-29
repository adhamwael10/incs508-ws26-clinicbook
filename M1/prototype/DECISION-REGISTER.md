# ClinicBook Team Decision Register

Coordination aid only; this is not SRS content. Discuss and approve every assumption as a team before finalizing prototype behavior and independently authored requirements.

| Decision | Current prototype value | Status / action |
|---|---|---|
| Clinic opening hours | Monday–Friday, 09:00–17:00 | Proposed by team; confirm collectively |
| General physician duration | 20 minutes | Provisional demo default; discuss |
| Nursing duration | 15 minutes | Provisional demo default; discuss |
| Psychology duration | 30 minutes | Provisional demo default; discuss |
| Booking horizon | 30 days | Provisional demo default; discuss |
| Cancellation cutoff | 24 hours | Provisional demo default; discuss |
| Rescheduling | Subject to configured booking rules | Confirm exact rule |
| Reminder timing | 24 hours; manually simulated | Confirm timing and channel |
| Reminder channel | In-app simulation | Client channel unspecified; confirm sufficiency |
| Language | English | Provisional demo choice |
| MediDesk | Mock schedule adapter; no live connection | Integration method is undecided in the case |
| No-show handling | No dedicated workflow currently | Decide whether included in selected scope |
| Data visibility | Patients see own bookings; receptionist sees clinic schedule; clinicians see own schedules | Validate against stakeholder needs |

## Change process

1. Discuss each item using the case and stakeholder needs.
2. Record the agreed value, decision date and decision makers.
3. Update `src/data/clinicConfig.js` or relevant prototype logic.
4. Ensure the independently authored SRS reflects the team's decisions.
5. Re-run affected tests and update traceability evidence.
