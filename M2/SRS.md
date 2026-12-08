# Software Requirements Specification for ClinicBook

**Version:** 1.0  
**Prepared by:** ClinicBook Project Team  
**Organization:** University Health Center (UHC)  
**Date:** 30/11/2026  

## Revision History

| Name | Date | Reason For Changes | Version |
|---|---|---|---|
| ClinicBook Project Team | 30/11/2026 | Initial SRS document | 1.0 |

# 1. Introduction

### 1.1 Purpose

ClinicBook is an online appointment booking system for the University Health Center (UHC). It allows university students and employees to book, change, and cancel medical appointments without calling or visiting reception.

### 1.2 Document Conventions

The following abbreviations are used:

- **FR:** Functional Requirement – describes what the system does.
- **NFR:** Non-Functional Requirement – describes how well the system should work.
- **C:** Constraint – a rule or limitation the system must follow.
- **TBD:** To Be Determined.

Requirement IDs use R01-R015

### 1.3 Intended Audience and Reading Suggestions
This document is intended for the project team, UHC management, healthcare professionals, reception staff, university IT staff, and other stakeholders.

### 1.4 Product Scope

ClinicBook aims to make appointment booking easier for students and university employees.

The system will allow users to:
- View available appointments.
- Book appointments online.
- Change or cancel appointments.
- Receive appointment reminders.
- View appointment schedules.

Medical records, prescriptions, billing, and video consultations are outside the project scope.

### 1.5 References

- Requirements Engineering – ClinicBook Case Study, German International University, Winter 2026.

# 2. Overall Description

### 2.1 Product Perspective

ClinicBook is a new online system that will improve the current appointment booking process at the UHC.

Currently, patients must book appointments by phone or by visiting the center. This creates busy phone lines and increases the workload of reception staff.

ClinicBook will provide an online alternative and is expected to work with MediDesk, the existing system used to manage medical records and healthcare professionals' calendars.

### 2.2 Product Functions

The main functions of ClinicBook are:

- Login using university accounts.
- View available appointment slots.
- Book appointments.
- Change or cancel appointments.
- Receive appointment reminders.
- Allow reception staff to view schedules.
- Allow healthcare professionals to view their schedules.

### 2.3 User Classes and Characteristics

The main users are:

- **Students and Employees:** Book and manage appointments.
- **Healthcare Professionals:** General physicians, the nurse, and the psychologist who view their appointment schedules.
- **Reception Team:** viewing appointment schedules, not managing patient bookings.
- **UHC Management:** Oversee the system.
- **University IT Staff:** Support login and system integration.

### 2.4 Operating Environment

ClinicBook will be an online system accessible through computers, smartphones, and tablets with an internet connection.

It will also connect with the university login system and MediDesk.

### 2.5 Design and Implementation Constraints

- Patients must use their existing university accounts to log in.
- The system will handle private health-related information.
- Patient information must be protected.
- The project has a limited university budget.
- The system is expected to work with MediDesk.

### 2.6 User Documentation

The system should provide instructions explaining how to log in, book appointments, change or cancel bookings, and view schedules.

### 2.7 Assumptions and Dependencies

The following are proposed assumptions for the project and are not yet confirmed by the UHC:

- Proposed opening hours: 09:00–17:00.
- Proposed appointment durations: 15, 20, or 30 minutes, depending on the appointment type.
- Proposed booking horizon: Patients can book up to 30 days in advance.
- Proposed cancellation cutoff: Appointments must be canceled at least 24 hours in advance.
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
- Appointment booking page.
- Appointment management page.
- Reception schedule page.
- Healthcare professional schedule page.
- Booking confirmation and error messages.

### 3.2 Hardware Interfaces

Users will access ClinicBook through computers, smartphones, or tablets. No special hardware is required.

### 3.3 Software Interfaces

ClinicBook will interact with:

- **University Login System:** To verify patient accounts.
- **MediDesk:** To exchange appointment and schedule information.
- **Reminder Service:** To send appointment reminders.

The exact integration methods are still TBD.

### 3.4 Communications Interfaces

ClinicBook will use an internet connection to communicate with users, the university login system, and MediDesk.

Information exchanged between these systems must be protected.

# 4. System Features

### 4.1 F1.User Login

#### 4.1.1 Description and Priority

Users must log in before accessing the booking system. This is a high-priority feature.

#### 4.1.2 Stimulus/Response Sequences

1. The user opens ClinicBook.
2. The system displays the login page.
3. The user enters their university account details.
4. The system checks the login information.
5. If successful, the user can access the system.

#### 4.1.3 Requirements

| ID | Requirement | Type | Source | Prototype / Gap |
|---|---|---|---|---|
| R01 | The system shall allow users to log in before accessing booking services. | FR | Known Constraints: University account login | Login screen (demo login only). |
| R02 | Patients shall use their existing university accounts to access the real system. | C | Known Constraints | Gap: Prototype uses demo login, not real university authentication. |
| R03 | The system shall protect patient information from unauthorized access. | NFR | BG4: Protect patients' confidentiality | Gap: Security implementation not demonstrated in prototype. |

### 4.2 F2.Viewing and Booking Appointments

#### 4.2.1 Description and Priority

Patients can view available appointments and choose a suitable time. This is a high-priority feature.

#### 4.2.2 Stimulus/Response Sequences

1. The patient logs in.
2. The patient views available appointments.
3. The patient selects appointment type.
4. The patient selects appropriate clinician.
5. The patient selects a suitable time.
6. The system checks availability.
7. The system confirms the booking.

#### 4.2.3 Requirements

| ID | Requirement | Type | Source | Prototype / Gap |
|---|---|---|---|---|
| R04 | The system shall display available appointment slots. | FR | In Scope: Viewing available appointment slots | Available Appointments screen. |
| R05 | The system shall allow patients to book appointments and select appointment type and clinician online. | FR | BG3; In Scope: Booking appointments | Booking screen. |
| R06 | Appointment durations shall follow the proposed 15, 20, or 30-minute options. | C | Proposed project assumptions | Gap: Final appointment durations need UHC approval. |

### 4.3 F3.Changing and Canceling Appointments

#### 4.3.1 Description and Priority

Patients can change or cancel their existing appointments without calling reception. This is a high-priority feature.

#### 4.3.2 Stimulus/Response Sequences

1. The patient logs in.
2. The patient selects an existing appointment.
3. The patient chooses to change or cancel it.
4. The system updates the appointment.
5. The system displays a confirmation message.

#### 4.3.3 Requirements

| ID | Requirement | Type | Source | Prototype / Gap |
|---|---|---|---|---|
| R07 | The system shall allow patients to view their existing appointments. | FR | Derived from In Scope: Booking, changing, and canceling appointments | My Appointments screen |
| R08 | The system shall allow patients to reschedule appointments. | FR | In Scope: Changing appointments | Reschedule functionality |
| R09 | The system shall allow patients to cancel existing appointments. | FR | In Scope: Canceling appointments | Cancellation functionality |

### 4.4 F4.Appointment Reminders

#### 4.4.1 Description and Priority

The system will send reminders before appointments to help reduce missed appointments. This is a high-priority feature.

#### 4.4.2 Stimulus/Response Sequences

1. A patient books an appointment.
2. The system saves the appointment.
3. The system prepares a reminder.
4. The patient receives the reminder before the appointment.

#### 4.4.3 Requirements

| ID | Requirement | Type | Source | Prototype / Gap |
|---|---|---|---|---|
| R10 | The system shall send reminders about upcoming appointments. | FR | In Scope: Sending appointment reminders | Reminder feature is simulated in the prototype. |
| R11 | The system shall schedule reminders 24 hours before appointments, based on the proposed assumption. | NFR | BG2; Proposed project assumption | Reminder simulation; real automatic delivery is not implemented. |
| R12 | Reminder messages shall not expose confidential medical information. | NFR | BG4: Protect patients' confidentiality | Gap: Privacy of reminder content needs verification. |

### 4.5 F5.Reception and Healthcare Professional Schedules

#### 4.5.1 Description and Priority

Reception staff and healthcare professionals will be able to view appointment schedules. This is a high-priority feature.

#### 4.5.2 Stimulus/Response Sequences

1. A staff member accesses ClinicBook.
2. The staff member opens the schedule page.
3. The system displays the relevant appointments.
4. The staff member reviews the schedule.

#### 4.5.3 Requirements

| ID | Requirement | Type | Source | Prototype / Gap |
|---|---|---|---|---|
| R13 | The system shall allow reception staff to view appointment schedules. | FR | In Scope: Reception schedule views | Reception Schedule screen. |
| R14 | The system shall allow healthcare professionals to view their appointment schedules. | FR | In Scope: Clinician schedule views | Clinician Schedule screen. |
| R15 | The system shall restrict schedule information according to the user's role and permissions. | NFR | BG4; Known Constraints: Health-related data | Gap: Full role-based access needs verification. |

# 5. Other Nonfunctional Requirements

### 5.1 Performance Requirements

Performance requirements cover displaying available appointments, processing bookings, and updating schedules.

The exact response-time targets and expected number of simultaneous users are TBD.

### 5.2 Safety Requirements

No additional safety requirements have been identified at this stage. Appointment availability and booking behavior are covered by Section 4.

### 5.3 Security Requirements

Patient confidentiality and access control are important parts of ClinicBook.

The security requirements are covered by R03, R12, and R15 in Section 4.

### 5.4 Software Quality Attributes

The main quality attributes are:

- **Usability:** Users should be able to complete the main booking tasks.
- **Reliability:** Booking and cancellation operations should work correctly.
- **Security:** Patient information must remain protected.
- **Maintainability:** The system should allow future updates.
- **Interoperability:** The system should work with MediDesk and university services.

These are general quality goals, not additional numbered requirements.

### 5.5 Business Rules

- Only enrolled students and university employees can use UHC services.
- Patients must use university accounts to log in.
- Basic medical care is free.
- Patients can book, change, and cancel appointments.
- Appointment reminders aim to reduce missed appointments.
- Patient confidentiality must be protected.
- Medical records, prescriptions, billing, and video consultations are outside the system scope.

# 6. Other Requirements

The following points summarize the main project constraints and dependencies:

- University account authentication, as described in R02.
- Patient confidentiality, as described in Section 4.
- MediDesk integration, which still needs to be defined.
- The project must stay within the university's available budget.
- Final appointment and cancellation rules require UHC approval.

# Appendix A: Glossary

| Term | Meaning |
|---|---|
| ClinicBook | The online appointment booking system. |
| UHC | University Health Center. |
| MediDesk | The existing system used to manage medical records and calendars. |
| Patient | A university student or employee using UHC services. |
| Healthcare Professional | A general physician, nurse, or psychologist. |
| Reception Team | Staff responsible for reception and appointments. |
| DPO | Data Protection Officer. |
| No-Show | A patient who does not attend a booked appointment. |
| TBD | To Be Determined. |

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
- Select an appointment type
- Select a clinician 
- Change an appointment.
- Cancel an appointment.
- Receive appointment reminders.
- View appointment schedules.

### Main Booking Process

1. Patient logs in.
2. Patient views available appointments.
3. Patient selects a suitable appointment.
4. System checks availability.
5. Patient confirms the booking.
6. System saves the appointment.
7. Patient receives confirmation.
8. System prepares a reminder.

# Appendix C: To Be Determined List

| ID | Item | Description |
|---|---|---|
| TBD-01 | Opening Hours | Final UHC working hours. |
| TBD-02 | Appointment Types | Types of appointments offered. |
| TBD-03 | Appointment Duration | Final duration of each appointment. |
| TBD-04 | Booking Rules | Final booking and advance booking rules. |
| TBD-05 | Cancellation Rules | Final cancellation deadlines. |
| TBD-06 | No-Shows | How missed appointments will be handled. |
| TBD-07 | User Permissions | What information each user can see. |
| TBD-08 | MediDesk Integration | How both systems will exchange information. |
| TBD-09 | Reminder Channels | Email, SMS, or other methods. |
| TBD-10 | Languages | Languages supported by the system. |
| TBD-11 | System Performance | Expected users and busy periods. |
| TBD-12 | Project Deadline | Final delivery date. |
| TBD-13 | Budget | Exact project budget. |
| TBD-14 | Authentication | Real university login integration. |
| TBD-15 | Security | Final security and privacy measures. |

**End of Document**
