# Software Requirements Specification for ClinicBook

**Version:** 2.0 (Itr2)  
**Prepared by:** ClinicBook Project Team  
**Organization:** University Health Center (UHC)  
**Date:** 09/12/2026

## Revision History

| Name                    | Date       | Reason For Changes                                                                    | Version |
| ----------------------- | ---------- | ------------------------------------------------------------------------------------- | ------- |
| ClinicBook Project Team | 30/11/2026 | Initial SRS document                                                                  | 1.0     |
| ClinicBook Project Team | 09/12/2026 | Milestone 2: removed F3, added F6, fixed inconsistencies, tagged changed requirements | 2.0     |

# 1. Introduction

### 1.1 Purpose

ClinicBook is an online appointment booking system for the University Health Center (UHC) of a mid-size university in Berlin. Today, patients can only book by phone during a short morning window or by walking in. ClinicBook lets university students and employees book medical appointments themselves, and gives them control over how their booking data is used.

### 1.2 Document Conventions

The following abbreviations are used:

- **FR:** Functional Requirement – describes what the system does.
- **NFR:** Non-Functional Requirement – describes how well the system should work.
- **C:** Constraint – a rule or limitation the system must follow.
- **TBD:** To Be Determined.

Requirement IDs use the format R01, R02, ... R24. IDs are never reused or renumbered.

Changes since Itr1 are shown in front of the requirement ID with one of these tags: [new], [modified], [deleted]. Requirements without a tag are unchanged from Itr1.

### 1.3 Intended Audience and Reading Suggestions

This document is written for the project team, UHC management (Dr. Miriam Kessler, head of the UHC and project client), healthcare professionals, reception staff, the university data protection officer, university IT staff, and student representatives.

### 1.4 Product Scope

ClinicBook aims to make booking easier for students and university employees, and to take pressure off the reception team's phone line.

The system will allow users to:

- View available appointments.
- Book appointments online.
- Receive appointment reminders.
- View appointment schedules.
- Manage their privacy consent and request export or deletion of their booking data.

Medical records, prescriptions, billing, and video consultations are outside the project scope. Changing and canceling appointments online was part of Itr1 but is no longer in scope (feature F3 was removed in Itr2). Patients contact reception for these actions.

### 1.5 References

- Requirements Engineering – ClinicBook Case Study, German International University, Winter 2026.

# 2. Overall Description

### 2.1 Product Perspective

ClinicBook is a new online system that will improve the current appointment booking process at the UHC.

At the moment, appointments can only be made by phone during a short morning window or by walking in. The phone line is overloaded when the window opens, many callers give up, reception staff spend much of their day on the phone, and a noticeable share of booked appointments are not attended.

ClinicBook offers an online alternative and is expected to work with MediDesk, the existing practice management system where clinicians keep medical records and manage their calendars.

The project supports four business goals: reduce reception phone time (BG1), reduce missed appointments (BG2), let patients find and book appointments without calling (BG3), and protect patient confidentiality at least as well as today (BG4).

### 2.2 Product Functions

The main functions of ClinicBook are:

- Login using university accounts.
- View available appointment slots.
- Book appointments.
- Receive appointment reminders.
- Allow reception staff to view schedules.
- Allow healthcare professionals to view their schedules.
- Manage privacy consent, audit logging, data requests, and data retention.

### 2.3 User Classes and Characteristics

The main users are:

- **Students and Employees:** Book appointments and manage their privacy consent.
- **Healthcare Professionals:** General physicians, the nurse, and the psychologist, who view their appointment schedules.
- **Reception Team:** Views appointment schedules; does not manage patient bookings in ClinicBook.
- **UHC Management:** Dr. Kessler oversees the system as client and budget owner.
- **University Data Protection Officer:** Mr. Tobias Brandt, who reviews consent, audit, and data handling.
- **University IT Staff:** Mr. Felix Wagner's team supports login and system integration.

### 2.4 Operating Environment

ClinicBook will be an online system that works on computers, smartphones, and tablets with an internet connection.

It will connect to the university login system and to MediDesk.

### 2.5 Design and Implementation Constraints

- Patients must log in with their existing university accounts.
- The system will process health-related data about identifiable people.
- Patient information must be protected.
- The budget is limited and fixed by the university for this financial year.
- The system is expected to work with MediDesk.

### 2.6 User Documentation

The system should include simple instructions for logging in, booking appointments, viewing schedules, and managing privacy consent and data requests.

### 2.7 Assumptions and Dependencies

The following are proposed assumptions for the project and are not yet confirmed by the UHC:

- Proposed opening hours: 09:00–17:00.
- Proposed appointment durations: 15, 20, or 30 minutes, depending on the appointment type.
- Proposed booking horizon: Patients can book up to 30 days in advance.
- Proposed reminder timing: Reminders are sent 24 hours before the appointment.

Other assumptions:

- Students and employees have valid university accounts.
- MediDesk will remain in use.
- University IT will help with login and system integration.
- The UHC will approve the final appointment types and booking rules.

# 3. External Interface Requirements

### 3.1 User Interfaces

The system will include:

- Login page.
- Available appointments page.
- Appointment booking page (including the consent step).
- Privacy and consent page (consent status, activity history, data requests).
- Reception schedule page.
- Healthcare professional schedule page.
- Booking confirmation and error messages.

### 3.2 Hardware Interfaces

Users access ClinicBook through computers, smartphones, or tablets. No special hardware is needed.

### 3.3 Software Interfaces

ClinicBook will interact with:

- **University Login System:** To verify patient accounts.
- **MediDesk:** To exchange appointment and schedule information.
- **Reminder Service:** To send appointment reminders.

The exact integration methods are still TBD.

### 3.4 Communications Interfaces

ClinicBook uses an internet connection to communicate with users, the university login system, and MediDesk.

Information exchanged between these systems must be protected.

# 4. System Features

### 4.1 F1. User Login

#### 4.1.1 Description and Priority

Users must log in before they can use the booking system. This is a high-priority feature.

#### 4.1.2 Stimulus/Response Sequences

1. The user opens ClinicBook.
2. The system displays the login page.
3. The user enters their university account details.
4. The system checks the login information.
5. If successful, the user can access the system.

#### 4.1.3 Requirements

| ID  | Requirement                                                                      | Type | Source                                      | Prototype / Gap                                                     |
| --- | -------------------------------------------------------------------------------- | ---- | ------------------------------------------- | ------------------------------------------------------------------- |
| R01 | The system shall allow users to log in before accessing booking services.        | FR   | Known Constraints: University account login | Login screen (demo login only).                                     |
| R02 | Patients shall use their existing university accounts to access the real system. | C    | Known Constraints                           | Gap: Prototype uses demo login, not real university authentication. |
| R03 | The system shall protect patient information from unauthorized access.           | NFR  | BG4: Protect patients' confidentiality      | Gap: Security implementation not demonstrated in prototype.         |

### 4.2 F2. Viewing and Booking Appointments

#### 4.2.1 Description and Priority

Patients can view available appointments and pick a suitable time. This is a high-priority feature.

#### 4.2.2 Stimulus/Response Sequences

1. The patient logs in.
2. The patient views available appointments.
3. The patient selects an appointment type.
4. The patient selects an appropriate clinician.
5. The patient selects a suitable time.
6. The system checks availability.
7. The system checks that the patient has consented to the processing of booking data (see F6) and asks for consent if it is missing.
8. The system confirms the booking.

#### 4.2.3 Requirements

| ID             | Requirement                                                                                | Type | Source                                                                   | Prototype / Gap                                     |
| -------------- | ------------------------------------------------------------------------------------------ | ---- | ------------------------------------------------------------------------ | --------------------------------------------------- |
| R04            | The system shall display available appointment slots.                                      | FR   | In Scope: Viewing available appointment slots                            | Available Appointments screen.                      |
| [modified] R05 | The system shall allow patients to book appointments online.                               | FR   | BG3; In Scope: Booking appointments                                      | Booking screen.                                     |
| R06            | Appointment durations shall follow the proposed 15, 20, or 30-minute options.              | C    | Proposed project assumptions; Left Open: Appointment types and durations | Gap: Final appointment durations need UHC approval. |
| [new] R23      | The system shall allow patients to select an appointment type when booking an appointment. | FR   | BG3; In Scope: Booking appointments (split from R05)                     | Booking screen (appointment type selection).        |
| [new] R24      | The system shall allow patients to select a clinician when booking an appointment.         | FR   | BG3; In Scope: Booking appointments (split from R05)                     | Booking screen (clinician selection).               |

### 4.3 F3. Changing and Canceling Appointments (removed in Itr2)

This feature was removed in Itr2. Its original text and requirements stay below for traceability. Nothing else in this document depends on it.

#### 4.3.1 Description and Priority

Patients can change or cancel their existing appointments without calling reception. This is a high-priority feature.

#### 4.3.2 Stimulus/Response Sequences

1. The patient logs in.
2. The patient selects an existing appointment.
3. The patient chooses to change or cancel it.
4. The system updates the appointment.
5. The system displays a confirmation message.

#### 4.3.3 Requirements

| ID            | Requirement                                                          | Type | Source                                                               | Prototype / Gap                                      |
| ------------- | -------------------------------------------------------------------- | ---- | -------------------------------------------------------------------- | ---------------------------------------------------- |
| [deleted] R07 | The system shall allow patients to view their existing appointments. | FR   | Derived from In Scope: Booking, changing, and canceling appointments | My Appointments screen (removed from prototype).     |
| [deleted] R08 | The system shall allow patients to reschedule appointments.          | FR   | In Scope: Changing appointments                                      | Reschedule functionality (removed from prototype).   |
| [deleted] R09 | The system shall allow patients to cancel existing appointments.     | FR   | In Scope: Canceling appointments                                     | Cancellation functionality (removed from prototype). |

### 4.4 F4. Appointment Reminders

#### 4.4.1 Description and Priority

The system sends reminders before appointments to help reduce missed appointments (BG2). Reminders go only to patients who have consented to receive them. This is a high-priority feature.

#### 4.4.2 Stimulus/Response Sequences

1. A patient books an appointment.
2. The system saves the appointment.
3. The system checks whether the patient has consented to reminders.
4. If so, the system prepares a reminder.
5. The patient receives the reminder before the appointment.

#### 4.4.3 Requirements

| ID             | Requirement                                                                                                           | Type | Source                                       | Prototype / Gap                                                                     |
| -------------- | --------------------------------------------------------------------------------------------------------------------- | ---- | -------------------------------------------- | ----------------------------------------------------------------------------------- |
| [modified] R10 | The system shall send reminders about upcoming appointments to patients who have consented to receive them (see R22). | FR   | In Scope: Sending appointment reminders; BG4 | Reminder feature is simulated in the prototype; consent check not yet in prototype. |
| [modified] R11 | The system shall schedule reminders 24 hours before appointments, based on the proposed assumption.                   | FR   | BG2; Proposed project assumption             | Reminder simulation; real automatic delivery is not implemented.                    |
| R12            | Reminder messages shall not expose confidential medical information.                                                  | NFR  | BG4: Protect patients' confidentiality       | Gap: Privacy of reminder content needs verification.                                |

### 4.5 F5. Reception and Healthcare Professional Schedules

#### 4.5.1 Description and Priority

Reception staff and healthcare professionals can view appointment schedules. This is a high-priority feature.

#### 4.5.2 Stimulus/Response Sequences

1. A staff member accesses ClinicBook.
2. The staff member opens the schedule page.
3. The system displays the relevant appointments.
4. The staff member reviews the schedule.

#### 4.5.3 Requirements

| ID  | Requirement                                                                                  | Type | Source                                                                                     | Prototype / Gap                                 |
| --- | -------------------------------------------------------------------------------------------- | ---- | ------------------------------------------------------------------------------------------ | ----------------------------------------------- |
| R13 | The system shall allow reception staff to view appointment schedules.                        | FR   | In Scope: Reception and clinician views of the schedule                                    | Reception Schedule screen.                      |
| R14 | The system shall allow healthcare professionals to view their appointment schedules.         | FR   | In Scope: Reception and clinician views of the schedule                                    | Clinician Schedule screen.                      |
| R15 | The system shall restrict schedule information according to the user's role and permissions. | NFR  | BG4; Known Constraints: Health-related data; Left Open: Which data each user group may see | Gap: Full role-based access needs verification. |

### 4.6 F6. Privacy Controls, Consent, and Audit Logging

#### 4.6.1 Description and Priority

The UHC handles health-related data about identifiable people, and the client wants patient confidentiality protected at least as well as today (BG4). The data protection officer, Mr. Brandt, is a named stakeholder. F6 gives patients clear control over their data and gives the UHC a record of who accessed it. It covers consent, audit logging, patient visibility of their own data, export and deletion requests, and retention limits. This is a high-priority feature.

#### 4.6.2 Stimulus/Response Sequences

1. The patient books an appointment. If consent to process booking data has not been given yet, the system asks for it.
2. The patient opens the privacy and consent page to review or change consent, see their booking activity, or submit a data request.
3. The system records consent choices and data-access events in the audit log.
4. The system applies the retention rules and handles the patient's export or deletion/anonymization requests.

#### 4.6.3 Requirements

| ID        | Requirement                                                                                                                                                                 | Type | Source                                                        | Prototype / Gap                                               |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- | ------------------------------------------------------------- | ------------------------------------------------------------- |
| [new] R16 | The system shall obtain explicit patient consent to process booking data before confirming the patient's first booking.                                                     | FR   | BG4; Known Constraints: Health-related data; Stakeholder: DPO | Gap: Consent step on the booking screen not yet in prototype. |
| [new] R17 | The system shall record an audit log entry containing timestamp, user ID, role, and action type whenever an appointment or schedule record is created, viewed, or modified. | FR   | BG4; Stakeholder: DPO                                         | Gap: Audit logging not implemented in prototype.              |
| [new] R18 | The system shall allow authenticated patients to view their current consent status and their booking activity history.                                                      | FR   | BG4; Stakeholder: DPO                                         | Gap: Privacy and activity view not yet in prototype.          |
| [new] R19 | The system shall allow authenticated patients to submit a request to export their personal booking data.                                                                    | FR   | BG4; Stakeholder: DPO                                         | Gap: Data request form not yet in prototype.                  |
| [new] R20 | The system shall allow authenticated patients to submit a request to delete or anonymize their personal booking data.                                                       | FR   | BG4; Stakeholder: DPO                                         | Gap: Data request form not yet in prototype.                  |
| [new] R21 | The system shall purge or anonymize booking records and audit log entries once their retention period has expired (retention periods: TBD-16).                              | FR   | BG4; Known Constraints: Health-related data                   | Gap: Retention policy and automated cleanup TBD.              |
| [new] R22 | The system shall allow authenticated patients to grant or withdraw consent to receive automated appointment reminders at any time.                                          | FR   | BG2; BG4; Stakeholder: DPO                                    | Gap: Reminder consent toggle not yet in prototype.            |

# 5. Other Nonfunctional Requirements

### 5.1 Performance Requirements

Performance requirements cover displaying available appointments, processing bookings, and updating schedules.

The exact response-time targets and the expected number of simultaneous users are TBD.

### 5.2 Safety Requirements

No additional safety requirements have been identified at this stage. Appointment availability and booking behavior are covered by Section 4.

### 5.3 Security Requirements

Patient confidentiality and access control are central to ClinicBook.

The main security requirements are R03, R12, and R15 in Section 4. Consent, audit logging, and data protection rights are covered by feature F6 (R16–R22).

### 5.4 Software Quality Attributes

The main quality attributes are:

- **Usability:** Users should be able to complete the main booking tasks without help.
- **Reliability:** Booking operations should work correctly.
- **Security:** Patient information must remain protected.
- **Maintainability:** The system should allow future updates.
- **Interoperability:** The system should work with MediDesk and university services.

These are general quality goals, not additional numbered requirements.

### 5.5 Business Rules

- Only enrolled students and university employees can use UHC services.
- Patients must use university accounts to log in.
- Basic medical care is free.
- Patients can book appointments online. Changes and cancellations are handled through reception.
- Appointment reminders aim to reduce missed appointments and are sent only with the patient's consent.
- Patient confidentiality must be protected.
- Medical records, prescriptions, billing, and video consultations are outside the system scope.

# 6. Other Requirements

The main project constraints and dependencies are:

- University account authentication, as described in R02.
- Patient confidentiality and data protection, as described in Section 4 (R03, R12, R15, and F6).
- MediDesk integration, which still needs to be defined.
- The project must stay within the budget fixed by the university.
- Final appointment and booking rules require UHC approval.

# Appendix A: Glossary

| Term                    | Meaning                                                                    |
| ----------------------- | -------------------------------------------------------------------------- |
| ClinicBook              | The online appointment booking system.                                     |
| UHC                     | University Health Center.                                                  |
| MediDesk                | The existing system used to manage medical records and calendars.          |
| Patient                 | A university student or employee using UHC services.                       |
| Healthcare Professional | A general physician, nurse, or psychologist.                               |
| Reception Team          | Staff responsible for reception and appointments.                          |
| DPO                     | Data Protection Officer.                                                   |
| Consent                 | A patient's explicit permission to process booking data or send reminders. |
| Audit Log               | A record of who viewed or changed appointment data, and when.              |
| No-Show                 | A patient who does not attend a booked appointment.                        |
| TBD                     | To Be Determined.                                                          |

# Appendix B: Analysis Models

### Main Actors

- Patient
- Receptionist
- Healthcare Professional
- University Login System
- MediDesk

### Main Use Cases

- Log in.
- View available appointments.
- Book an appointment.
- Select an appointment type.
- Select a clinician.
- Receive appointment reminders.
- View appointment schedules.
- Give or withdraw consent.
- View consent status and booking activity.
- Request export of personal booking data.
- Request deletion or anonymization of personal booking data.

### Main Booking Process

1. Patient logs in.
2. Patient views available appointments.
3. Patient selects a suitable appointment.
4. System checks availability.
5. System checks consent and asks for it if missing.
6. Patient confirms the booking.
7. System saves the appointment and records an audit log entry.
8. Patient receives confirmation.
9. System prepares a reminder if the patient has consented to reminders.

# Appendix C: To Be Determined List

| ID     | Item                 | Description                                                                                                           |
| ------ | -------------------- | --------------------------------------------------------------------------------------------------------------------- |
| TBD-01 | Opening Hours        | Final UHC working hours.                                                                                              |
| TBD-02 | Appointment Types    | Types of appointments offered.                                                                                        |
| TBD-03 | Appointment Duration | Final duration of each appointment.                                                                                   |
| TBD-04 | Booking Rules        | Final booking and advance booking rules.                                                                              |
| TBD-05 | Cancellation Rules   | Removed in Itr2 together with F3 (ID kept, not reused).                                                               |
| TBD-06 | No-Shows             | How missed appointments will be handled.                                                                              |
| TBD-07 | User Permissions     | What information each user can see.                                                                                   |
| TBD-08 | MediDesk Integration | How both systems will exchange information.                                                                           |
| TBD-09 | Reminder Channels    | Email, SMS, or other methods.                                                                                         |
| TBD-10 | Languages            | Languages supported by the system.                                                                                    |
| TBD-11 | System Performance   | Expected users and busy periods.                                                                                      |
| TBD-12 | Project Deadline     | Final delivery date.                                                                                                  |
| TBD-13 | Budget               | Exact project budget.                                                                                                 |
| TBD-14 | Authentication       | Real university login integration.                                                                                    |
| TBD-15 | Security             | Final security and privacy measures.                                                                                  |
| TBD-16 | Retention Periods    | How long booking records and audit log entries are kept (R21).                                                        |
| TBD-17 | Data Requests        | How export and deletion/anonymization requests are handled and how fast, including the effect on MediDesk (R19, R20). |

**End of Document**
