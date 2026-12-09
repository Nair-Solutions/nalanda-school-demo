# Nalanda School Management System: Product Roadmap

Prepared by N.A.I.R. Solutions for the Trustees of Nalanda English Medium Higher Secondary School, Bhilai.
Draft for discussion, 10 December 2026.

> **About this draft.** We do not yet have the school's figures, so this plan assumes a typical CBSE
> English-medium school in Chhattisgarh: Nursery to Class 12, about 1,200–1,800 students, 80–120 staff,
> 2–4 sections per class and its own buses. Every number marked _(assumption)_ is to be confirmed with
> the school. Section 9 lists the questions we need answered.

---

## 1. Why one system

Today a school like Nalanda runs on separate pieces: a register in the office, fee receipts in a
billing tool or Excel, attendance on paper, notices on WhatsApp groups, and a website that only the
agency can change. The result is the same everywhere:

- Parents phone the office for things they could check themselves (fees due, attendance, homework, results).
- Fee dues are found late, and reminders are sent by hand.
- Teachers re-enter the same marks in several places, and report cards take days to prepare.
- Trustees cannot see collection, enrolment or results at a glance.
- CBSE, UDISE+ and the website's mandatory disclosure page are filled in by hand every year.

**Goal:** one secure system where every student, parent, teacher and rupee is recorded once and used
everywhere: in the office, on a parent's phone, in the trustees' dashboard and on the public website.

## 2. Who uses it

| Role                      | What they need most                                                                 |
| ------------------------- | ----------------------------------------------------------------------------------- |
| Trustees / Management     | Live dashboard: fee collection, dues, enrolment, attendance, results, expenses      |
| Principal                 | Academic overview, staff attendance, approvals, circulars, discipline               |
| Office / Admin staff      | Admissions, student records, certificates (TC, bonafide), enquiries                 |
| Accountant                | Fee structures, collection, concessions, receipts, defaulters, daily cash book      |
| Teachers / Class teachers | Attendance in 1 minute, homework, marks entry, report-card remarks, parent messages |
| Parents                   | Fees and online payment, attendance, homework, results, notices, bus location       |
| Students (Class 6+)       | Timetable, homework, study material, results                                        |
| Transport manager         | Routes, stops, vehicles, drivers, bus fees, live tracking                           |
| Librarian / Store         | Book issue and return, inventory                                                    |
| Website editor            | The website editor panel (already built and live)                                   |

## 3. Guiding principles

1. **Phone first.** Parents and teachers live on phones; the office lives on desktops. Both are first-class.
2. **English and Hindi**, like the website, in every screen parents see.
3. **Enter once.** An enquiry becomes an applicant, then a student; the same record drives fees, attendance, results, TC and UDISE+.
4. **Money is exact and auditable.** Every receipt is numbered, no edits without a reason, a full audit trail.
5. **Children's data is protected** to the standard of India's DPDP Act 2023 (verifiable parental consent, minimal data, India-hosted).
6. **Ship in useful slices.** Each phase goes live and is used before the next starts.

## 4. Phased roadmap

Durations assume a team of 1 product/project manager, 2 full-stack developers, 1 part-time designer and 1 QA _(assumption)_.

### Phase 0: Website editor. **Done (live now)**

- Staff sign in at `/admin` (Admin and Editor roles) and edit every page in English and Hindi.
- Upload PDFs and pictures parents can view and download; add new pages and sections.
- Draft, preview and publish, with every published version kept for one-click restore.

### Phase 1: Foundation + Fees + Parent app (MVP). About 10–12 weeks

| Module                    | Key features                                                                                                                                                            |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Setup & users             | Academic years, classes, sections, subjects, houses; staff accounts; roles and permissions; audit log; bulk import from Excel                                           |
| Admissions                | Website enquiry form flows straight in; enquiry → follow-up → application → test/interview → admission offer → enrolment; RTE 25% quota tracking; documents upload      |
| Student information (SIS) | Admission register (SR no.), profile, parents/guardians, siblings, documents, medical notes, APAAR/PEN IDs, promotion, TC, bonafide and character certificates          |
| Fees                      | Fee heads and structures per class, instalments (monthly/quarterly), concessions (sibling, staff, RTE), late fees, receipts, refunds, daily collection, defaulters list |
| Online payments           | UPI, cards and netbanking through a payment gateway (e.g. Razorpay); automatic receipts; reconciliation with the bank settlement report                                 |
| Attendance                | Teacher marks a class in under a minute on the phone; absent alerts to parents; monthly register; staff attendance                                                      |
| Communication             | Notices and circulars to whole school, class or individual; WhatsApp (Business API) and SMS (DLT-registered); delivery reports                                          |
| Parent & teacher app      | Installable web app (PWA) in English and Hindi: child profile, fees and pay now, attendance, notices; teacher: attendance and messages                                  |
| Trustee dashboard v1      | Collection today/this month vs. expected, dues by class, enrolment by class, attendance %                                                                               |

**Outcome:** fees collected online with automatic receipts, parents informed without phone calls, office records in one place.

### Phase 2: Academics, exams and staff. About 10–12 weeks

| Module                  | Key features                                                                                                                                                    |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Timetable               | Class and teacher timetables, substitution for absent teachers                                                                                                  |
| Homework & diary        | Daily homework with attachments; parents acknowledge; class diary                                                                                               |
| Exams & report cards    | Exam terms, marks entry by subject teacher, grading per CBSE scheme, co-scholastic areas, NEP 2020 holistic progress card, PDF report cards, results to parents |
| Study material          | Notes, worksheets and videos per class and subject                                                                                                              |
| Staff HR & payroll      | Staff records, leave requests and approvals, payroll with PF/ESI/TDS, payslips, salary register                                                                 |
| Certificates & ID cards | Bulk printing of ID cards, admit cards, certificates with QR verification                                                                                       |

**Outcome:** report cards in hours instead of days, homework and results on parents' phones, payroll from attendance.

### Phase 3: Operations and insight. About 8–10 weeks

| Module                    | Key features                                                                                       |
| ------------------------- | -------------------------------------------------------------------------------------------------- |
| Transport                 | Routes, stops, vehicles, drivers, transport fees, GPS bus tracking for parents, pickup/drop alerts |
| Library                   | Catalogue, barcode issue/return, fines                                                             |
| Inventory & assets        | Uniform/book store sales, stock, purchase orders, asset register                                   |
| Expenses & accounts       | Expense vouchers, approvals, export to Tally                                                       |
| Visitor & gate management | Visitor log, student early-leave with parent OTP                                                   |
| Compliance exports        | UDISE+ data, CBSE registration/LOC lists, website Mandatory Public Disclosure fed from live data   |
| Trustee analytics v2      | Trends year on year, fee-default risk, results by subject and teacher, staff attendance            |

### Phase 4: Growth (optional)

- Native Android/iOS apps (if the PWA is not enough), online classes/LMS, online admission test.
- AI helpers: draft report-card remarks, auto timetable, Hindi/English translation of notices, parent chatbot on the website.
- Multi-campus support if the trust runs or opens more schools.

## 5. Timeline at a glance

```
Month:        1    2    3    4    5    6    7    8    9
Phase 0  ████ (done)
Phase 1       ███████████████
Phase 2                      ███████████████
Phase 3                                     ████████████
Go-live:            pilot▲   P1 live▲        P2 live▲    P3 live▲
```

A sensible calendar is to have **Phase 1 live before the 2027–28 admissions and first fee instalment
(March–April 2027)**, and Phase 2 before the first term exams.

## 6. How we roll out

1. **Discovery (2 weeks):** visit the school, sit with the office, accountant and two teachers; collect current registers, fee structures and report-card formats.
2. **Data migration:** import students, parents, staff and fee balances from Excel or the current software; the school checks and signs off.
3. **Pilot:** one or two classes and the accounts office for 2–3 weeks.
4. **Training:** short role-wise sessions (office, accounts, teachers) plus a parent guide in Hindi and English.
5. **Go-live and support:** WhatsApp/phone support during school hours; monthly review with the principal and trustees.

## 7. How we measure success

| Measure                                      | Target after one term |
| -------------------------------------------- | --------------------- |
| Fees paid online                             | > 60% of collections  |
| Fee dues older than 30 days                  | down 30%              |
| Daily attendance marked in the app by 10 am  | > 95% of classes      |
| Parents active on the app monthly            | > 70%                 |
| Time to produce term report cards            | under 1 day           |
| Phone calls to the office about fees/results | down 50%              |

## 8. Risks and how we handle them

| Risk                                    | Mitigation                                                                  |
| --------------------------------------- | --------------------------------------------------------------------------- |
| Staff unfamiliar with software          | Simple phone screens, Hindi labels, training and a named support person     |
| Dirty or incomplete existing data       | Import tool with checks; school signs off each class before go-live         |
| Parents without smartphones             | SMS for key alerts; office can record cash payments with printed receipts   |
| Payment disputes                        | Gateway webhooks plus daily automatic reconciliation and an exceptions list |
| Children's data privacy (DPDP Act 2023) | Consent at admission, India hosting, role-based access, audit log, backups  |
| Scope creep                             | Phased plan; each new request goes into the next phase's backlog            |

## 9. Questions for the Trustees

**The school**

1. How many students and in which classes (Nursery–12?), and how many sections per class?
2. Board: CBSE (affiliation number)? Streams offered in Classes 11–12?
3. How many teaching and non-teaching staff?
4. Is there a hostel, transport fleet (how many buses), canteen, library?

**How things work today** 5. What software or registers are used today for admissions, fees, attendance and results? 6. How are fees collected (cash, cheque, bank, UPI)? Monthly or quarterly? Which concessions exist? 7. What do report cards look like today? Can we have a sample? 8. How do you send notices to parents today (WhatsApp groups, SMS, diary)?

**Priorities and decisions** 9. Which three problems hurt the most today? 10. Who will own the system at the school (a coordinator we train first)? 11. Is there a target date (new session, admissions, first fee instalment)? 12. Budget approach: a one-time build, or a yearly subscription per student? 13. Should the system be ready for more than one campus?

## 10. Commercial options (to discuss)

| Option       | What it means                                                          |
| ------------ | ---------------------------------------------------------------------- |
| Subscription | Per-student yearly fee covering software, hosting, updates and support |
| Build + AMC  | One-time development fee per phase plus a yearly maintenance contract  |
| Phased       | Start with Phase 1 only; decide on later phases after one term of use  |

Running costs (hosting, database, WhatsApp/SMS, payment gateway charges) are listed in the technical
document. Gateway charges on parent payments can be absorbed by the school or passed on, as the school decides.
