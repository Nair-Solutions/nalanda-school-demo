# Nalanda School Management System: Product Roadmap

Prepared by N.A.I.R. Solutions for the Trustees of Nalanda English Medium Higher Secondary School, Bhilai.
Draft for discussion, revised 10 December 2026.

> **About this draft.** We do not yet have the school's figures, so this plan assumes a typical CBSE
> English-medium school in Chhattisgarh: Nursery to Class 12, about 1,200–1,800 students, 80–120 staff,
> 2–4 sections per class and its own buses. Every number marked _(assumption)_ is to be confirmed with
> the school. Section 10 lists the questions we need answered.

> **Latest change: built on an existing platform.** Instead of writing everything from scratch, the
> school system will be built on an existing ERP platform that is already running in production in
> Bhilai, with its Android staff app. Staff HR, geo-tagged staff attendance, payroll, salary advances,
> accounts, purchase, inventory, renewals, reminders, notifications, receipts, vehicle tracking and call
> logs already exist in it. This brings the build down from about 21 to about **12 working days (11–23
> December)**, leaves a week for tests before 31 December, and lets staff modules start in January.
> Section 4 marks every module **Reused**, **Adapted** or **New**.

> **Earlier changes.** Student attendance is now a module of its own with its own access:
> teachers mark it in class on their phones, parents are told at once in the app (and on WhatsApp where
> the school turns it on), parents acknowledge absences and send leave requests in advance. Parents can
> sign in with a mobile OTP or with email and password. The full finance department (accounts, profit and loss, balance
> sheet), purchase and vendor management, event budgets, renewal reminders, full payroll and barcode
> library management are now in scope. The build is planned to finish on **31 December 2026**, with
> January to March 2027 for testing, data migration and training, and go-live on **1 April 2027**, the
> first day of both the new academic session and the new financial year.

---

## 1. Why one system

Today a school like Nalanda runs on separate pieces: a register in the office, fee receipts in a
billing tool or Excel, attendance on paper, purchases in files, accounts with the CA in Tally, notices
on WhatsApp groups, and a website that only the agency can change. The result is the same everywhere:

- Parents phone the office for things they could check themselves (fees due, attendance, homework, results).
- Fee dues are found late, and reminders are sent by hand.
- Nobody can say at a glance what the annual function cost, or which vendor is still unpaid.
- Insurance, licences and vehicle papers lapse because the renewal date lived in someone's diary.
- Teachers re-enter the same marks in several places, and report cards take days to prepare.
- Trustees see profit and loss once a year, when the CA finishes the books.
- CBSE, UDISE+ and the website's mandatory disclosure page are filled in by hand every year.

**Goal:** one secure system where every student, parent, teacher, book and rupee is recorded once and
used everywhere: in the office, in the accounts, on a parent's phone, in the trustees' dashboard and on
the public website.

## 2. Who uses it

| Role                      | What they need most                                                                                 |
| ------------------------- | --------------------------------------------------------------------------------------------------- |
| Trustees / Management     | Live dashboard: fee collection, dues, enrolment, attendance, results, expenses, profit and loss      |
| Principal                 | Academic overview, staff attendance, approvals (purchases, leave, payroll), circulars, discipline    |
| Office / Admin staff      | Admissions, student records, certificates (TC, bonafide), enquiries                                 |
| Accountant / Finance head | Fees, receipts, vendor bills and payments, expenses, bank and cash books, P&L, balance sheet         |
| Purchase manager          | Purchase requests, quotations, purchase orders, goods received, stock, vendor list                  |
| Event coordinator         | Budget and actual spend for each event (annual function, sports day, trips)                         |
| HR / Payroll              | Staff records, leave, monthly payroll, PF/ESI/TDS, payslips                                         |
| Teachers / Class teachers | Student attendance in class on the phone, homework, marks entry, report-card remarks, parent messages, own reminders  |
| Parents                   | Fees and online payment, receipts, absence alerts and acknowledgement, leave requests, homework, results, notices, library books, bus       |
| Students (Class 6+)       | Timetable, homework, study material, results, books issued                                          |
| Librarian                 | Barcode catalogue, issue and return by scanning, fines, overdue list                                |
| Transport manager         | Routes, stops, vehicles, drivers, bus fees, live tracking                                           |
| Website editor            | The website editor panel (already built and live)                                                   |

## 3. Guiding principles

1. **Phone first.** Parents and teachers live on phones; the office and accounts live on desktops. Both are first-class.
2. **English and Hindi**, like the website, in every screen parents see.
3. **Enter once.** An enquiry becomes an applicant, then a student; the same record drives fees, attendance, results, library, TC and UDISE+. A fee receipt, a vendor payment or a payslip posts itself into the accounts.
4. **Money is exact and auditable.** Double-entry accounts, every receipt and voucher numbered, no edits without a reason, a full audit trail.
5. **Children's data is protected** to the standard of India's DPDP Act 2023 (verifiable parental consent, minimal data, India-hosted).
6. **Reuse before building.** What a proven platform already does well is reused, not rewritten.
7. **Built fast, tested properly.** Everything is built by 31 December 2026; nothing goes live until the school has tested it with its own data.

## 4. What will be built (all by 31 December 2026)

**Reused** = already in the platform, set up for the school. **Adapted** = in the platform, changed for
a school. **New** = written for the school.

| Area                                                    | Status   | Share of the work today |
| ------------------------------------------------------- | -------- | ----------------------- |
| Staff HR, staff attendance with geo-tagging, leave, payroll, advances | Reused   | set-up only             |
| Accounts, P&L, balance sheet, bank, GST                  | Reused   | set-up only             |
| Purchase, vendors, stock, assets                         | Reused   | set-up only             |
| Renewals, reminders, notifications, WhatsApp, approvals  | Reused   | set-up only             |
| Roles, permissions, audit log, numbering, financial years, Hindi | Reused   | set-up only             |
| Android staff app (offline, push, location, call logs, scanner) | Reused   | new school screens      |
| Fee invoices and receipts, parent login, bus tracking, library scanning, event costs | Adapted  | about a third new       |
| Classes, students, admissions, fee structures, student attendance and parent alerts, exams, homework, timetable, library loans, parent screens | New      | all new                 |

### 4.0 Website editor. **Done (live now)**

- Staff sign in at `/admin` (Admin and Editor roles) and edit every page in English and Hindi.
- Upload PDFs and pictures parents can view and download; add new pages and sections.
- Draft, preview and publish, with every published version kept for one-click restore.

### 4.1 Foundation, sign-in and students (Adapted: users, roles and login reused; school records new)

| Module                    | Key features                                                                                                                                                       |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Setup & users             | Academic years, financial years, classes, sections, subjects, houses; staff accounts; roles and permissions; audit log; bulk import from Excel                      |
| Separate logins           | Parents: mobile number + OTP, or email + password (their choice), one login for all their children with a sibling switcher. Staff: email + password, 2-step for admins and finance. Students: own login |
| Admissions                | Website enquiry form flows straight in; enquiry → follow-up → application → test/interview → offer → enrolment; RTE 25% quota; documents upload                    |
| Student information (SIS) | Admission register (SR no.), profile, parents/guardians, siblings, documents, medical notes, APAAR/PEN IDs, promotion, TC, bonafide and character certificates     |

### 4.2 Student attendance (New, separate module and access)

Attendance has its own screens and its own permission. Only the teachers assigned to a class can mark
it; the class teacher, principal and an attendance coordinator can correct it, with a reason that is kept.

| Feature                  | How it works                                                                                                                                         |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Marking in class         | The teacher opens their class on the phone in the classroom; the list shows every student as present; tap the absentees (or mark late), save. Under a minute for 40 students |
| Works on weak network    | Saved on the phone first and sent as soon as there is signal; the teacher sees "sent" against each class                                              |
| Day-wise or period-wise  | Once a day (morning) by default; period-wise marking can be turned on for senior classes                                                             |
| Instant parent alert     | The moment attendance is saved, the parent of each absent child gets a notification in the parent app                                                 |
| WhatsApp (per class)     | The school decides class by class whether absence alerts also go on WhatsApp; SMS fallback if WhatsApp is not delivered                              |
| Parent acknowledgement   | The parent taps "Seen" and can add a reason (ill, family function, travel…); the class teacher sees who has and has not acknowledged                   |
| Follow-up                | If an absence is not acknowledged by a set time (say 1 pm), the class teacher and office get a list to call                                          |
| Leave requests in advance | Parents apply for leave for a date or range with a reason and an optional document (medical note); the class teacher approves or declines in the app |
| Approved leave           | On those days the child already shows as "On leave" in the teacher's list, so no absence alert is sent                                               |
| Late arrival / early leave | Gate or office marks late arrival; early leave needs the parent's OTP                                                                              |
| Reports                  | Daily class-wise summary, classes not yet marked, monthly register (printable), each student's attendance %, children below 75% flagged               |
| Parent view              | Calendar of the child's present, absent, leave and late days, and attendance % for the month and year                                                |

### 4.3 Fees, receipts and online payment (Adapted from invoices and receipts)

| Module           | Key features                                                                                                                                                           |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fees             | Fee heads and structures per class, instalments (monthly/quarterly), concessions (sibling, staff, RTE), late fees, refunds, daily collection, defaulters list           |
| Printed receipts | Full receipt with school name, logo, address, receipt no., date, student, class, every fee head and concession, amount in words, mode, cashier; A4/A5 and thermal print |
| Online payments  | UPI, cards and netbanking through a payment gateway (e.g. Razorpay); automatic receipts on WhatsApp and in the app; reconciliation with the bank settlement report      |

### 4.4 Finance and accounts department (Reused)

| Module                   | Key features                                                                                                                                                               |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Accounts (double entry)  | Chart of accounts for a school trust, financial year April–March, journal, payment, receipt and contra vouchers; every fee, purchase and salary posts itself              |
| Books                    | Cash book, bank book (one per bank account), ledgers, day book, bank reconciliation                                                                                         |
| Reports                  | Trial balance, **income and expenditure / profit and loss**, **balance sheet**, receipts and payments account, month-wise and head-wise expenses, budget vs actual          |
| Vendor payables          | Vendor bills, due dates, part payments, TDS deduction, ageing (0–30, 31–60, 60+ days), payment pending list, reminder before each due date                                 |
| Expenses                 | Expense vouchers with bill photo, approval by principal or trustee above a limit, petty cash                                                                                |
| Budgets                  | Yearly budget by head (salaries, maintenance, events, transport…), actual vs budget each month (new)                                                                              |
| Export                   | All reports to Excel and PDF; Tally export for the CA if needed (new)                                                                                                                       |

### 4.5 Purchase, stock and assets (Reused)

| Module              | Key features                                                                                                                                       |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Purchase            | Purchase request by any department → quotations from vendors → approval → purchase order → goods received → vendor bill → payment                 |
| Tracking            | Every item bought, by whom, from which vendor, at what rate, for which department or event; full history per item and per purchase manager        |
| Stock & store       | Stationery, uniforms, books for sale; stock in and out; low-stock alert; store sales to students with receipts                                     |
| Asset register      | Furniture, computers, lab equipment, vehicles; tag number, location, value, depreciation, warranty and AMC dates                                   |

### 4.6 Events and annual functions (Adapted: costs tagged to each event)

| Module          | Key features                                                                                                                         |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Event budgets   | Create an event (annual function, sports day, science fair, trip); set a budget by head (stage, sound, costumes, food, prizes, transport) |
| Event spending  | Every purchase and expense tagged to the event; any money collected from students or sponsors recorded against it                     |
| Event report    | Budget vs actual, income vs cost, net cost per event, compared with last year                                                         |

### 4.7 Renewals and reminders (Reused)

| Module             | Key features                                                                                                                                                         |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Renewals register  | CBSE affiliation, fire NOC, building and vehicle insurance, vehicle fitness, permit and PUC, software and domain, AMCs, rent and lease agreements, staff police checks |
| Reminders          | WhatsApp, email and app reminders 30, 15, 7 and 1 days before; escalate to the principal if not marked done                                                          |
| Teacher reminders  | Teachers set their own reminders in the staff app (date, time, note, repeat daily/weekly) and get a notification on Android; school-set reminders for attendance and marks deadlines |

### 4.8 HR, staff attendance and payroll (Reused)

| Module   | Key features                                                                                                                                                       |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Staff HR | Staff records, documents, qualifications, departments and reporting lines, onboarding and exit, recruitment, discipline, helpdesk |
| Staff attendance | Login and logout time from the phone app; **geo-tagged**: a punch counts only inside the school's location radius; selfie at punch-in; shifts, late and early report, automatic absent, overtime; biometric devices can feed in too |
| Leave    | Leave types and balances, requests and approvals, comp-off, school and government holidays                                         |
| Advances | Salary advances and staff loans with monthly recovery from salary; reimbursement claims                                           |
| Payroll  | Salary structure per staff (basic, DA, HRA, allowances), loss of pay from attendance, PF, ESI, professional tax, TDS, advances and loan deductions, arrears, bonus |
| Output   | Payslips (PDF, in the app), salary register, bank transfer file, PF/ESI challan figures, Form 16 data; salaries post into the accounts automatically                |

### 4.9 Library with barcodes (Adapted scanning; loans new)

| Module          | Key features                                                                                                                                                  |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Catalogue       | Books by title, author, ISBN, subject, class level, rack; each physical copy gets its own accession number                                                     |
| Barcode labels  | A printed barcode label for every copy (sheet labels on a normal printer, or a label printer); student and staff ID cards carry a barcode too                  |
| Issue & return  | Scan the student's ID card, scan the book: issued. Scan the book again: returned. Works with a USB scanner or a phone camera                                    |
| Rules & fines   | Loan period and limit per class; overdue list; fines added to the student's fee account; lost or damaged books                                                 |
| Parents         | Parents and students see the books issued and due dates in the app; overdue reminders on WhatsApp                                                              |

### 4.10 Daily school life (New, on the reused messaging and app)

| Module                  | Key features                                                                                                                         |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Communication           | Notices and circulars to whole school, class or individual; WhatsApp (Business API) and SMS (DLT-registered); delivery reports       |
| Timetable               | Class and teacher timetables, substitution for absent teachers                                                                       |
| Homework & diary        | Daily homework with attachments; parents acknowledge; class diary                                                                    |
| Exams & report cards    | Exam terms, marks entry, CBSE grading, co-scholastic areas, NEP 2020 holistic progress card, PDF report cards, results to parents      |
| Study material          | Notes, worksheets and videos per class and subject                                                                                   |
| Staff app               | The platform's Android app for teachers, office staff and drivers: attendance, reminders, approvals, scanning; works offline (Reused) |
| Parent app              | Installable app (PWA) for Android and iPhone in English and Hindi, with push notifications (New)                                     |
| Trustee dashboard       | Collection vs expected, dues by class, enrolment, attendance %, expenses by head, P&L to date, vendor dues, upcoming renewals          |

### 4.11 Transport: bus tracking and driver call logs (Adapted)

| Feature              | How it works                                                                                                                         |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Driver app           | Drivers and attendants use the same Android staff app; their duty is a shift with geo-tagged start and end                            |
| Movement tracking    | During the shift the phone records the bus position every 2 minutes while moving (every 10 when stopped); works through dead zones and flags faked locations |
| Route history        | The office sees each bus on a map, its route for the day, stops and time at each stop                                                |
| Parents              | Parents see their child's bus on a map during pickup and drop; alert when the bus is near their stop                                  |
| Call logs            | Calls made and received on the school's driver and staff phones are logged in the system (school-owned Android phones only)           |
| Routes and fees      | Routes, stops, vehicles, drivers, students per stop, transport fee per stop                                                            |

### What parents are told on WhatsApp

| Trigger                                  | Message to the parent                                         |
| ---------------------------------------- | ------------------------------------------------------------- |
| Fee due in 3 days / overdue              | Amount, due date and a pay link                               |
| Payment received                         | Receipt number and the PDF receipt                            |
| Child marked absent                      | Absence alert as soon as the teacher saves (if WhatsApp is on for the class) |
| Leave request approved or declined       | The decision from the class teacher                           |
| Notice or circular                       | Holidays, PTM, events                                         |
| Homework posted / results published      | A short summary with a link to the app                        |
| Library book due or overdue              | Book title and due date                                       |
| Admission enquiry                        | Acknowledgement, test or interview date, offer                |
| Early leave                              | An OTP to the parent before the child is released             |

### After go-live (not in the 31 December build)

- Visitor and gate management.
- UDISE+ and CBSE exports, mandatory disclosure page fed from live data.
- Trustee analytics v2 (year-on-year trends, fee-default risk).
- Parent app on the Play Store (parents use the installable web app until then), online classes, AI helpers, multi-campus.

## 5. Timeline

```
                 Dec 2026        Jan 2027     Feb 2027      Mar 2027      Apr 2027
Build            ██ (11–23 Dec)
Tests + buffer     █ (24–31 Dec)
Staff modules live               ██████████████████████████████████████▶ (from January payroll)
Data + testing                   ███████████
Pilot                                         ███████████
Training + parallel run                                     ███████████
Go-live                                                                   ▲ 1 April
```

### Build: 11–31 December 2026 (on the existing platform)

| Days                       | What is built                                                                                                                                      |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| **11–12 Dec** (2 days)     | Set up the platform for the school: school account, menus for a school, roles, chart of accounts for a school trust, payroll rules, renewal types, Hindi labels; hide what a school does not need |
| **14–17 Dec** (4 days)     | New school core: classes, sections, subjects, students, guardians, admissions from the website, fee structures and concessions; fee invoices and printed receipts on the platform's receipts; parent login (OTP or email + password) |
| **18–21 Dec** (3 days)     | Student attendance in the staff app with instant parent alerts, acknowledgement and leave requests; library catalogue, barcode labels and scan issue/return; event cost tagging; bus routes and parent bus map |
| **22–23 Dec** (2 days)     | Timetable, homework, exams and report cards; parent screens; trustee dashboard                                                                     |
| **24–31 Dec**              | Automated tests on fees, receipts, accounts postings, payroll and attendance alerts; fixes; staging copy with demo data for the school           |

On 31 December every module is working on a staging copy with demo data and automated tests, ready for the school to try.

Because staff HR, staff attendance and payroll are already proven in daily use, the school can start
using them in **January 2027** (staff punching in by phone, January salaries run in the system), well
before the student side goes live.

### Test and go-live: January–March 2027

| When                     | What happens                                                                                                                         |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| **January**              | Staff HR, geo-tagged staff attendance and payroll go live; discovery visits; import real students, parents, staff, fee balances, vendors, book list; the school tests each module and we fix issues |
| **January–February**     | Label and barcode every library book; print new ID cards with barcodes; WhatsApp number and templates approved; SMS DLT registration |
| **February**             | Pilot: two classes, the accounts office, the library and one purchase cycle, using real data                                          |
| **March**                | Role-wise training; accounts run in parallel with the current books for March; CA checks the trial balance and balance sheet           |
| **1 April 2027**         | Go-live for the 2027–28 session and financial year: opening balances from the audited 31 March figures, first fee instalment online   |

Testing gets three months on purpose. Wrong fees, receipts or accounts hurt the school more than a late feature.

## 6. How we roll out

1. **Discovery (January):** sit with the office, accountant, purchase manager, librarian and two teachers; collect registers, fee structures, chart of accounts, vendor list, salary sheet and report-card formats.
2. **Data migration:** import students, parents, staff, salary structures, fee balances, vendors with dues, assets and books; the school checks and signs off.
3. **Pilot:** a few classes, the accounts office and the library for 3–4 weeks.
4. **Training:** short role-wise sessions (office, accounts, purchase, library, teachers) plus a parent guide in Hindi and English.
5. **Go-live and support:** WhatsApp/phone support during school hours; monthly review with the principal and trustees.

## 7. How we measure success

| Measure                                        | Target after one term |
| ---------------------------------------------- | --------------------- |
| Fees paid online                               | > 60% of collections  |
| Fee dues older than 30 days                    | down 30%              |
| Daily attendance marked in the app by 10 am    | > 95% of classes      |
| Absences acknowledged by parents the same day  | > 80%                 |
| Parents active on the app monthly              | > 70%                 |
| Time to produce term report cards              | under 1 day           |
| Monthly P&L and balance sheet ready            | by the 5th of the next month |
| Vendor bills paid after due date               | under 5%              |
| Renewals missed                                | zero                  |
| Library books issued by scan (not register)    | 100%                  |
| Phone calls to the office about fees/results   | down 50%              |

## 8. Risks and how we handle them

| Risk                                    | Mitigation                                                                                                          |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| The build window is tight               | Most of the back office is reused from a platform already in production; AI-assisted development; scope frozen on 11 December; new requests go after go-live; three months of testing before anything is used for real |
| Accounts must be correct to the rupee   | Double entry enforced by the database; automated tests on every posting; CA reviews the chart of accounts and signs off the March parallel run |
| Staff unfamiliar with software          | Simple screens, Hindi labels, training and a named support person                                                   |
| Dirty or incomplete existing data       | Import tool with checks; school signs off each class, vendor list and opening balance before go-live                |
| Barcoding every library book takes time | Labels printed in batches by rack; library staff or student volunteers label in January–February                    |
| Parents without smartphones             | SMS for key alerts; office can record cash payments with printed receipts                                           |
| Payment disputes                        | Gateway webhooks plus daily automatic reconciliation and an exceptions list                                         |
| Rights to the platform                  | Licence to use the platform for the school confirmed in writing before the build starts                            |
| Reused code has few automated tests     | We add tests for every money path (fees, receipts, postings, payroll) before the school uses them                   |
| Call logs and location on phones        | Only on school-owned phones, only during duty; staff told in writing; Android shows when location is in use         |
| Children's data privacy (DPDP Act 2023) | Consent at admission, India hosting, role-based access, audit log, backups                                          |

## 9. Hardware and set-up the school needs

| Item                                   | Use                                          |
| -------------------------------------- | -------------------------------------------- |
| Printer at the fee counter             | Receipts (A4/A5 laser, or a thermal printer)  |
| USB barcode scanner (1–2)              | Library issue and return (phone camera also works) |
| Barcode label sheets or a label printer | One label per book copy                       |
| ID cards with barcode                  | Students and staff                            |
| A new mobile number                    | The school's WhatsApp Business number          |
| Android phones for drivers (school-owned) | Bus tracking and call logs                  |

## 10. Questions for the Trustees

**The school**

1. How many students and in which classes (Nursery–12?), and how many sections per class?
2. Board: CBSE (affiliation number)? Streams offered in Classes 11–12?
3. How many teaching and non-teaching staff?
4. Is there a hostel, transport fleet (how many buses, do drivers have school phones?), canteen, library (how many books)?

**How things work today**

5. What software or registers are used today for admissions, fees, attendance, results, purchases and the library?
6. How are fees collected (cash, cheque, bank, UPI)? Monthly or quarterly? Which concessions exist?
7. Who keeps the accounts today: in-house in Tally, or the CA? Can we have last year's chart of accounts and balance sheet?
8. How many bank accounts does the trust or school use?
9. How are salaries paid today, and are PF and ESI deducted?
10. Who approves purchases, and up to what amount?
11. What do report cards and fee receipts look like today? Can we have samples?
12. How do you send notices to parents today (WhatsApp groups, SMS, diary)?

**Priorities and decisions**

13. Which three problems hurt the most today?
14. Who will own the system at the school (a coordinator we train first)?
15. Is 1 April 2027 the right go-live date?
16. Which classes should get absence alerts on WhatsApp? Daily or period-wise attendance?
17. Budget approach: a one-time build, or a yearly subscription per student?
18. Should the system be ready for more than one campus?

## 11. Commercial options (to discuss)

| Option       | What it means                                                          |
| ------------ | ---------------------------------------------------------------------- |
| Subscription | Per-student yearly fee covering software, hosting, updates and support |
| Build + AMC  | One-time development fee plus a yearly maintenance contract            |

Running costs (hosting, database, WhatsApp/SMS, payment gateway charges) are listed in the technical
document. Gateway charges on parent payments can be absorbed by the school or passed on, as the school decides.
