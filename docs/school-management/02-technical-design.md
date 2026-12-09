# Nalanda School Management System: Technical Design

Companion to [01-roadmap.md](01-roadmap.md). Draft for discussion, revised 10 December 2026 (built on the existing Vcare platform; finance, purchase, events, renewals, payroll, library, transport and student attendance; build by 31 December 2026, go-live 1 April 2027).
Audience: the trustees' technical advisers and the N.A.I.R. Solutions development team.

---

## 1. Summary

The school system is built on an **existing production ERP platform** (the Vcare platform:
`atlas-app` web app and `maalik-os-mobile` Android app), not from scratch. It already runs a Bhilai
business day to day and covers most of the school's back office. The public website and website editor
stay as they are on Vercel. The school system is **its own copy** of the platform: a separate private
repository made from the Vcare repository (working name `nalanda-school-erp`), deployed on its own
server and database in AWS Mumbai. The school's data never sits on another business's server, and
platform fixes from the Vcare repository can still be merged in.

| Concern          | Choice                                                                                  |
| ---------------- | --------------------------------------------------------------------------------------- |
| Web app          | The platform's Next.js 15 + React 19 + TypeScript app, with school modules added         |
| Code             | A separate private repository made from the Vcare repository, with the Vcare repository kept as `upstream` |
| Hosting          | The platform's AWS set-up, repeated for the school in its own AWS account in Mumbai (ap-south-1): one server, GitHub Actions deploy with health check and rollback |
| Database         | PostgreSQL, with Prisma schema and versioned migrations (the platform's)                 |
| Tenancy          | The platform's store-scoped data; in the school's own deployment the school is the store, and a second campus would be a second store |
| Files            | The platform's private file storage (S3), served only to people allowed to see them      |
| Sign-in          | Staff: the platform's sign-in, roles, menus and per-user app access; parents: the platform's OTP portal login, extended with email + password; students: own login |
| Background jobs  | The platform's job and notification pipeline (bulk messages, PDFs, payroll runs)          |
| Scheduled jobs   | Fee, vendor and renewal reminders, personal reminders, daily reports                       |
| Payments         | Razorpay (UPI, cards, netbanking) with signed webhooks (new)                             |
| Messaging        | The platform's channels: WhatsApp Business Cloud API, email (Resend/Brevo), push; DLT SMS fallback (new) |
| Staff app        | The platform's Expo / React Native Android app: offline queue, push, background location, call-log sync, camera scanner, Hindi |
| Parent app       | Installable web app (PWA) with Web Push, on the platform's portal (new screens)          |
| Barcodes         | Code 128 labels as SVG/PDF; USB scanners act as a keyboard; the platform's camera scanner (ZXing) |
| Printing / PDFs  | The platform's documents: receipts with amount in words, vouchers, payslips; new templates for report cards, certificates and labels |
| Languages        | English and Hindi (the platform already has Hindi in the web and Android apps)           |

## 2. Architecture

```
 Parents --> Vercel (Mumbai)                       AWS ap-south-1 (Mumbai)
 (phone)     ┌──────────────────────────┐          ┌──────────────────────────────────────┐
             │ Public website  /en /hi  │ enquiry  │ School system (platform web app)     │
             │ Website editor  /admin   │──────--> │  office, accounts, HR, purchase,     │
             └──────────────────────────┘          │  library, transport, dashboards      │
                                                   │  parent portal (PWA)  /portal        │
 Staff, teachers, drivers -> Android staff app --> │  API for the staff app               │
 (location, calls, scans)                          │  webhooks: Razorpay, WhatsApp        │
                                                   │  jobs: messages, PDFs, payroll       │
                                                   └──────┬───────────────┬───────────────┘
                                                          │               │
                                                 ┌────────▼─────┐ ┌───────▼──────────────────┐
                                                 │ PostgreSQL   │ │ S3 files · WhatsApp ·    │
                                                 │ (backups)    │ │ email · SMS · Razorpay   │
                                                 └──────────────┘ └──────────────────────────┘
```

**One platform, school modules added.** The platform is a modular monolith: one deployment, one
database. School modules are added as new folders, tables and screens beside the existing ones, using
the platform's permission map, audit log, numbering and notifications. Platform modules a school does
not need (sales leads, service complaints, manufacturing, online shop) stay in the code and are hidden
through the platform's per-store menus and app access, not deleted, so platform updates still apply.

### 2.1 Reuse map

| School need                          | Platform module and tables (examples)                                                       | Status  |
| ------------------------------------ | ------------------------------------------------------------------------------------------- | ------- |
| Users, roles, permissions, menus     | `User`, `Role`, `Permission`, `Membership`, `RoleMenuConfig`, `RoleAppAccess`               | Reused  |
| Audit, numbering, financial years    | `AuditEvent`, `ActivityLog`, `DocumentSequence`, `FinancialYear`, `AccountingPeriod`         | Reused  |
| Approvals                            | `ApprovalChain`, `ApprovalRule`, `ApprovalRequest`                                           | Reused  |
| Accounts, P&L, balance sheet, bank   | `Account`, `JournalEntry`, `JournalLine`, `BankAccount`, `BankTransaction`, reports `profit-loss`, `balance-sheet`, `gst` | Reused  |
| Purchase to payment                  | `PurchaseOrder`, `GoodsReceiptNote`, `PurchaseBill`, `SupplierPayment`, `PurchaseReturn`      | Reused  |
| Stock and assets                     | `Warehouse`, `Product`, `StockMovement`, `StockUnit`, `Asset`, `AssetRequest`                 | Reused  |
| Renewals                             | `PolicyRenewal`, `PolicyRenewalPayment` (reminder offsets, escalation)                        | Reused  |
| Reminders and notifications          | `PersonalReminder`, `Notification`, `NotificationDelivery`, `PushToken`, `MessagingChannel`   | Reused  |
| Staff HR                             | `EmployeeProfile`, `Department`, `JobOpening`, `Candidate`, `DisciplinaryAction`, `Resignation` | Reused  |
| Staff attendance, geo-tagged         | `AttendanceZone`, `AttendancePunch`, `AttendancePhoto`, `AttendanceDay`, `EmployeeShift`, `AttendanceDevice` | Reused  |
| Leave                                | `LeaveType`, `LeaveAllocation`, `LeaveRequest`, `CompOffEntry`, `Holiday`                     | Reused  |
| Payroll and advances                 | `SalaryContract`, `SalaryComponent`, `PayrollRun`, `Payslip`, `StaffLoan`, `ReimbursementClaim`, `IncomeTaxDeclaration` (PF, ESIC, PT, TDS) | Reused  |
| Fee invoices and receipts            | `Invoice`, `Receipt`, `ReceiptAllocation`, `CreditNote`, `Refund`; payer = guardian `Party`   | Adapted |
| Parent login                         | `PartyLoginSession`, `PartyRefreshToken`, `OtpCode`, portal pages                             | Adapted |
| Bus tracking, driver call logs       | Staff app background tracking, `AttendanceSession`/`AttendanceEvent`, `CallLog`, `CallSyncDevice` | Adapted |
| Library scanning                     | ZXing web scanner, staff app `Scanner`                                                        | Adapted |
| Event costs                          | `Project` as the event; journal lines and purchases tagged to it                              | Adapted |
| Classes, students, admissions, fees, student attendance, exams, homework, timetable, library loans, routes | new tables below (`student`, `enrolment`, `fee_structure`, `attendance_mark`, `loan`, `route`…) | New     |

The data model in section 3 describes the school concepts. Where a concept already exists in the
platform (accounts, vouchers, vendors, payroll, renewals, reminders), the platform's table is used and
the section-3 name is only the plain-English label for it.

## 3. Data model (core)

New school tables follow the platform's conventions: `id`, `storeId` (the school; ready for more campuses), `created_at`, `updated_at`,
`created_by`. Money is stored as integer **paise**, never floating point.

```
school ─┬─ academic_year ─┬─ class ── section ── section_subject ── staff (teacher)
        │                 └─ fee_structure ── fee_structure_item ── fee_head
        ├─ student ─┬─ student_guardian ── guardian (parent; login by mobile)
        │           ├─ enrolment (student × academic_year × section, roll no., status)
        │           ├─ student_document (Blob file, type, verified_by)
        │           └─ certificate (TC, bonafide; serial no., QR code)
        ├─ enquiry ── application ── admission_decision
        ├─ invoice (student, period, due date) ── invoice_line (fee head, amount, concession)
        │     └─ payment (mode, gateway ref, status) ── receipt (serial no., PDF)
        ├─ attendance_session (section, date, period?, marked_by, submitted_at)
        │     └─ attendance_mark (student, status: present|absent|late|leave, corrected_by, reason)
        │           └─ absence_ack (guardian, seen_at, reason)
        ├─ student_leave_request (student, from, to, reason, document, requested_by, status, decided_by)
        ├─ section_setting (whatsapp_absence_alerts on/off, period_wise on/off)
        ├─ exam ── exam_subject ── mark (student, subject, marks, grade) ── report_card
        ├─ homework, timetable_slot, study_material
        ├─ notice ── message (channel, recipient, template) ── delivery_status
        ├─ staff ── leave_request; salary_structure ── payroll_run ── payslip ── payslip_line
        ├─ account (chart of accounts, tree) ── voucher (type, serial no., date, narration)
        │     └─ voucher_line (account, debit_paise, credit_paise, cost_centre, event_id)
        ├─ financial_year, budget ── budget_line (account, amount)
        ├─ vendor ── purchase_request ── quotation ── purchase_order ── goods_receipt
        │     └─ vendor_bill (due date, TDS) ── vendor_payment
        ├─ stock_item ── stock_movement; asset (tag, location, warranty_until, amc_until)
        ├─ event ── event_budget_line; vouchers and purchases tagged with event_id
        ├─ renewal (item, authority, expires_on, owner) ── reminder (who, when, channel, repeat, done)
        ├─ push_subscription (user, device endpoint)
        ├─ book ── book_copy (accession no., barcode, rack, status) ── loan (student|staff, issued, due, returned, fine)
        ├─ route ── stop ── student_transport; vehicle ── driver
        └─ audit_log (who, what, before, after, when, ip)
```

Key rules held in the database, not only in code:

- Receipt, voucher, certificate and accession numbers come from per-year sequences: no gaps, no duplicates.
- Every voucher balances: the database rejects a voucher whose debits and credits differ. Fee receipts,
  vendor bills and payments, store sales, library fines and payroll create their vouchers automatically.
- A closed financial year or month cannot be changed; corrections are new vouchers in the open period.
- A book copy can be on only one open loan at a time.
- A payment is never deleted or edited; a reversal is a new, linked record with a reason.
- An enrolment is unique per student per academic year.
- Foreign keys and `CHECK` constraints on statuses and amounts.

## 4. Roles and permissions

Permissions are granted to roles; a user can have more than one role (a teacher can also be a parent).
Purchase manager, librarian, event coordinator and HR are roles of their own with the matching module rights.
Data is scoped: a class teacher sees their sections, a parent sees only their own children.

| Capability                   | Trustee | Principal | Office | Accounts  |      Teacher      |    Parent    |
| ---------------------------- | :-----: | :-------: | :----: | :-------: | :---------------: | :----------: |
| Dashboards                   |    ✔    |     ✔     |   –    |   fees    |    own classes    | own children |
| Admissions & student records |  view   |     ✔     |   ✔    |   view    | view own classes  | own children |
| Fee structures & concessions | approve |  approve  |   –    |     ✔     |         –         |      –       |
| Collect fees / receipts      |  view   |   view    |   –    |     ✔     |         –         |  pay online  |
| Student attendance           |  view   |  ✔ correct |  view  |     –     | mark own classes; class teacher corrects, approves leave | view own child, acknowledge, request leave |
| Marks & report cards         |  view   |  publish  |   –    |     –     | enter own subject |     view     |
| Notices & messages           |    –    |     ✔     |   ✔    | fees only |    own classes    |   receive    |
| Payroll                      |  view   |  approve  |   –    |     ✔     |    own payslip    |      –       |
| Accounts, P&L, balance sheet |  view   |   view    |   –    |     ✔     |         –         |      –       |
| Purchases & vendors          | approve above limit | approve |   request    |     ✔ pay     |      request      |      –       |
| Event budgets                |  view   |  approve  |   –    |     ✔     | coordinator only  |      –       |
| Renewals register            |  view   |     ✔     |   ✔    |     ✔     |         –         |      –       |
| Library                      |    –    |   view    |   –    |   fines   |    borrow, view   |  own children's books |
| Own reminders                |    ✔    |     ✔     |   ✔    |     ✔     |         ✔         |      ✔       |
| Users & settings             |    –    |     ✔     |   –    |     –     |         –         |      –       |
| Website editor               |    –    |     ✔     | editor |     –     |         –         |      –       |

Enforced in one place: every server function declares the permission it needs and the scope query
that limits rows. PostgreSQL row-level security is a second line of defence for parent and teacher reads.

## 5. Key flows

**Online fee payment**

1. A Schedule creates the month's invoices from fee structures and concessions.
2. A reminder goes to the parent (WhatsApp, with SMS fallback) with a pay link.
3. The parent pays in the app; Razorpay sends a signed webhook.
4. The webhook handler is idempotent: it checks the signature and the amount, records the payment
   once, issues the receipt number and PDF, and notifies the parent.
5. A daily job matches Razorpay settlements to payments and lists exceptions for the accountant.

**Attendance**

Student attendance is its own module with its own permission (`attendance.mark`, `attendance.correct`,
`attendance.view`), separate from academics and from staff attendance.

1. The teacher opens the class in the Android staff app at 9 am: everyone is present by default, students on approved leave are
   already shown "On leave", tap the absentees, save.
2. Works on a weak connection: saved on the phone and sent when back online (the staff app's offline queue).
3. On save, an event per absent student goes on a queue. The worker sends a Web Push notification to
   every guardian's parent app at once and, if the section has WhatsApp absence alerts turned on, a
   WhatsApp utility template (SMS if WhatsApp fails). Sending is idempotent: correcting a mark does not
   send the alert twice, and a correction from absent to present sends a "sorry, marked present" update.
4. The parent acknowledges in the app (and can add a reason); unacknowledged absences at a set time go
   to the class teacher and office as a call list. The principal sees classes not yet marked.

**Student leave requests**

1. The parent applies in the app for a date or range, with reason and optional document.
2. The class teacher gets a notification and approves or declines; the parent is told.
3. Approved days are pre-filled as "leave" in the attendance list, so no absence alert goes out.

**Report cards**

1. The exam coordinator sets terms, subjects, maximum marks and the grading scheme.
2. Subject teachers enter marks (validation against maximums); class teachers add remarks.
3. The principal locks and publishes; PDFs are generated in a background job and appear in the parent app.

**Printed fee receipt**

1. The counter collects cash, cheque or UPI, or the parent pays online.
2. The receipt gets the next number in the year's sequence and a voucher is posted (Dr cash/bank, Cr fee income).
3. The receipt prints (A4, A5 or thermal) with school details, every fee head, concessions, amount in
   words, mode and cashier; the same PDF goes to the parent on WhatsApp and in the app.
4. Reprints are marked "Duplicate"; a cancelled receipt stays in the sequence with its reason.

**Purchase to payment**

1. A department raises a purchase request; the purchase manager adds quotations from vendors.
2. The principal (or a trustee above a set amount) approves; a numbered purchase order goes to the vendor.
3. Goods received are checked against the order and added to stock or the asset register.
4. The vendor bill is entered with its due date and TDS; a voucher is posted to the vendor's ledger.
5. Before the due date the accountant is reminded; payment posts a voucher and closes the bill.
6. Every item keeps its trail: who asked, who approved, vendor, rate, received by, paid on, event or department.

**Month end and reports**
Trial balance, income and expenditure (P&L), balance sheet and budget vs actual are computed from the
voucher lines at any time, for any date range; month and year close lock the period.

**Payroll**

1. Staff attendance and approved leave give each person's paid days.
2. The payroll run applies the salary structure, loss of pay, PF, ESI, professional tax, TDS and deductions.
3. The principal approves; payslips appear in the app, the bank file is generated and the salary voucher posts.

**Renewals and reminders**
A daily Schedule finds renewals and vendor bills coming due and reminders set by staff, and sends them
by push to the staff app (staff), Web Push to the parent app (parents), WhatsApp or email. Teachers
create reminders in the staff app (the platform's personal reminders: date, time, note, repeat); the
phone shows the notification even when the app is closed.

**Bus tracking and driver call logs**

1. A driver starts duty in the staff app; the start is a geo-tagged punch, as for any staff member.
2. During duty the app's background task keeps a point every 2 minutes while moving and every 10 while
   still, holds points on the phone in dead zones, flags mocked locations, and sends them in batches.
3. The server matches the bus to its route; parents of children on that route see the bus on a map, and
   a notification goes out when it is within a set distance of their stop.
4. On school-owned phones the app also syncs the call log (number, direction, duration, time) for the
   office; nothing is tracked outside duty hours.

**Staff attendance (geo-tagged)**
The platform's punches: a punch from the staff app is accepted inside the school's attendance zone
(centre and radius), with a selfie; biometric devices can post to the same records. Shifts, late and
early, automatic absent and overtime feed the payroll run.

**Library issue and return**

1. Each book copy gets an accession number and a printed Code 128 barcode label.
2. The librarian scans the student's ID card, then the book: a loan is created with the due date.
3. Scanning the book again returns it; a late return adds a fine to the student's fee account.
4. A daily job sends overdue reminders to parents.

**Admission (linked to the website)**
The website enquiry form (already built) writes an `enquiry`. The office follows up, converts it to an
application, records the test or interview, and on admission creates the student, guardians, enrolment
and the first invoice. No re-typing.

## 6. Integrations

| System                      | Use                               | Notes                                                               |
| --------------------------- | --------------------------------- | ------------------------------------------------------------------- |
| Razorpay (or similar)       | UPI/cards/netbanking, settlements | Webhook signature check; settlement reconciliation; refunds via API |
| WhatsApp Business Cloud API | Notices, fee reminders, alerts    | Pre-approved utility templates; opt-in recorded at admission        |
| SMS gateway                 | Fallback, absence alerts and OTP  | TRAI DLT registration of sender ID and templates required           |
| Driver phones (staff app)   | Bus location, call logs           | School-owned Android phones; the staff app is installed as an APK (call-log access is not allowed for Play Store apps that are not diallers) |
| Tally                       | Accounts export                   | New, only if the CA keeps using Tally; Excel export first          |
| Bank                        | Salary and vendor payments        | Bank's bulk-payment file format; bank statement import for reconciliation |
| Expo push / Web Push        | Reminders and alerts              | Expo push for the staff app (platform); Web Push (VAPID) for the parent PWA (new) |
| Barcode scanner / printer   | Library, store                    | USB scanners need no driver; labels printed on sheets or a label printer |
| UDISE+ / CBSE               | Government and board data         | Export in the required formats; APAAR/PEN IDs stored per student    |
| Website (this repo)         | Enquiries, notices, disclosures   | The website posts enquiries to the platform's API; disclosure page fed from live figures |

## 7. Security and privacy

- **DPDP Act 2023:** students are children, so we record verifiable parental consent at admission, keep
  only the data we need, let parents see and correct their child's data, and follow retention rules.
- **Hosting in India:** the platform's server, database and files in AWS Mumbai; daily backups to S3, restore tested every term.
- **Parent sign-in:** mobile OTP (rate-limited, 5-minute expiry) or email + password (hashed with a
  slow hash, reset by OTP or email link); the mobile or email must match a guardian on the child's record.
- **Access:** role and scope checks on every request; 2-step sign-in for admins and accountants;
  sessions expire; accounts are disabled the moment staff leave.
- **Location and call logs:** only on school-owned phones, only during duty, with Android's own
  "using your location" notice showing; staff consent in writing; drivers' data kept for a set period.
- **Audit log:** every change to money, marks, attendance and records keeps who, when, before and after.
- **Files:** private storage; documents are served only to people allowed to see them.
- **Application security:** input validation at every boundary (Zod), parameterised queries (ORM),
  CSP and security headers (already set on the website), rate limits on sign-in and OTP, dependency updates.
- **Payments:** we never see or store card data; the gateway handles it.
- **Finance:** 2-step sign-in for finance roles; approvals above set amounts; maker-checker on vendor
  payments and payroll (the person who enters is not the person who approves).

## 8. Non-functional targets

| Area          | Target                                                                       |
| ------------- | ---------------------------------------------------------------------------- |
| Availability  | 99.9% during school hours                                                    |
| Speed         | Common screens under 1 second on a 4G phone; attendance save under 2 seconds |
| Scale         | 5,000 students and 15,000 parents without changes                            |
| Peak load     | Results day and fee due dates: queue-backed messaging, cached dashboards     |
| Backups       | Daily, 30-day retention, point-in-time recovery; restore tested every term   |
| Accessibility | WCAG 2.2 AA (the website already meets this)                                 |
| Languages     | English and Hindi on every parent screen                                     |

## 9. Engineering practice

- **Environments:** development, a staging server (the platform's `aws-test` set-up) and production,
  each with its own database and storage.
- **Working with the platform:** school modules live in their own folders and migrations; changes to
  shared platform code are kept small and reviewed so platform fixes can still be merged in.
- **Quality gates in CI:** lint, type check, unit tests, end-to-end tests (Playwright) and accessibility
  checks on every pull request; nothing merges with failures.
- **Tests that matter most:** fee calculations, concessions, receipt numbering, payment webhooks,
  vouchers always balancing, P&L and balance sheet against a worked example from the CA, payroll
  deductions, permissions (a parent can never read another child), report-card grading, library loans,
  absence alerts sent exactly once and never for a child on approved leave.
- **Tests on reused code:** the platform has very few automated tests today, so before the school uses
  them we add tests for the reused money paths (receipts, journal postings, P&L and balance sheet,
  payroll deductions, supplier payments) as well as for the new school modules.
- **Migrations:** the platform's Prisma migrations, forward only, reviewed in pull requests; seed data for demos.
- **Monitoring:** error tracking, uptime checks, alerts on failed payments or failed message batches.
- **Documentation:** ADRs for decisions, a user guide per role in English and Hindi.

## 10. Data migration

1. Collect current data: student register, parent contacts, fee structures and outstanding balances, staff list
   and salary structures, chart of accounts and 31 March opening balances, vendor list and dues, asset list, book list.
2. Map columns to the data model; clean phone numbers, dates and names.
3. Dry-run import into a staging copy; produce a mismatch report per class.
4. The school reviews and signs off; final import over a weekend; balances checked against the accountant's books.

## 11. Running costs (estimates to confirm)

| Item                      | Approx. monthly cost                           |
| ------------------------- | ---------------------------------------------- |
| AWS server + database (Mumbai) | about US$40–100 depending on size, plus S3 backups |
| File storage (S3)         | a few US$ for documents, photos and selfies    |
| Website (Vercel, existing) | unchanged                                      |
| WhatsApp utility messages | per message, roughly ₹0.12–0.15 (Meta pricing) |
| SMS (DLT)                 | roughly ₹0.15–0.25 per SMS                     |
| Payment gateway           | about 2% on cards; UPI often lower; confirm    |
| Driver phones             | one-time, one basic Android phone per bus (no GPS subscription needed) |
| Barcode labels and scanner | one-time: scanner about ₹1,500–3,000 each; labels a few rupees per sheet |

All figures are indicative and change with provider pricing; we will confirm them in the proposal.

## 12. What already exists and how it fits

**The Vcare platform** (`atlas-app` web app, about 223,000 lines and about 280 tables; `maalik-os-mobile`
Android app, about 14,000 lines) supplies the back office, the staff app and the hosting set-up, as in
the reuse map in section 2.1.

**The website and website editor in this repository** are Phase 0 and stay on Vercel:

- `src/app/admin`: the editor (sign-in, roles, page-wise English/Hindi editing, uploads, custom pages,
  draft/preview/publish, version history). See [../website-editor.md](../website-editor.md).
- `src/lib/cms.ts`: content stored in a private Vercel Blob store; this stays as it is.
- `src/app/api/enquiry`: website enquiries, which are also posted to the platform's admissions module.

## 13. Decisions to take with the school

1. Payment gateway and whether parents or the school pay gateway charges.
2. WhatsApp number to register for the school (must be a number not already on personal WhatsApp).
3. Report-card format (CBSE pattern, school's own, or NEP holistic progress card).
4. Who is the school's system coordinator and data owner.
5. Go-live on 1 April 2027 and the pilot classes in February.
6. Chart of accounts and opening balances, agreed with the school's CA.
7. Purchase approval limits and who approves vendor payments.
8. Library loan rules (books per student, loan days, fine per day).
9. School-owned phones for drivers, and staff consent for location and call logs during duty.
10. Written confirmation of the licence to use the Vcare platform for the school (N.A.I.R. Solutions to settle before the build starts).
