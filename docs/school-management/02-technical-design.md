# Nalanda School Management System: Technical Design

Companion to [01-roadmap.md](01-roadmap.md). Draft for discussion, revised 10 December 2026 (finance, purchase, events, renewals, payroll and library added; build by 31 December 2026, go-live 1 April 2027).
Audience: the trustees' technical advisers and the N.A.I.R. Solutions development team.

---

## 1. Summary

One web application (with an installable phone app) on the same stack as the school website, so the
website, the website editor and the school management system share sign-in, design and data.

| Concern          | Choice                                                                                  |
| ---------------- | --------------------------------------------------------------------------------------- |
| App framework    | Next.js (App Router) + React + TypeScript, the stack the website already uses           |
| Hosting          | Vercel (Mumbai region functions), already hosting the website                           |
| Database         | PostgreSQL, managed, Mumbai region (Neon or Supabase via the Vercel Marketplace)        |
| ORM / migrations | Drizzle ORM with versioned SQL migrations                                               |
| Files            | Vercel Blob, private store (already used by the website editor)                         |
| Sign-in          | Staff: email + password, 2-step for admins and finance; parents: mobile number + OTP or email + password; students: own login |
| Background jobs  | Vercel Queues / Workflows for bulk messages, report-card PDFs, payroll runs, reconciliations |
| Scheduled jobs   | Vercel Schedules (fee, vendor and renewal reminders, teacher reminders, daily reports, backups check) |
| Payments         | Razorpay (UPI, cards, netbanking) with signed webhooks                                  |
| Messaging        | WhatsApp Business Cloud API (utility templates) + DLT-registered SMS fallback           |
| Phone app        | Progressive Web App first (installable on Android and iPhone, Web Push notifications); native app later if needed |
| Barcodes         | Code 128 labels generated as SVG/PDF; USB scanners act as a keyboard; phone camera scanning in the browser |
| Printing         | Receipts, vouchers, payslips and labels as print-ready HTML/PDF (A4, A5, 80 mm thermal) |
| PDFs             | Server-side HTML to PDF for receipts, report cards, certificates                        |
| Languages        | English and Hindi via typed dictionaries (same pattern as the website)                  |

## 2. Architecture

```
                ┌─────────────────────────── Vercel (bom1) ───────────────────────────┐
 Parents ──────▶│  Public website  /en /hi      (static, revalidated on publish)      │
 (phone, PWA)   │  Website editor  /admin       (built, live)                          │
                │  School system   /app         (staff, teacher, parent, student UIs)  │
 Staff ────────▶│  API             /api/v1/*    (for the phone app and integrations)   │
                │  Webhooks        /api/webhooks/razorpay, /whatsapp                   │
                │  Jobs            Queues/Workflows: messages, PDFs, reconciliation    │
                └──────┬───────────────────┬───────────────────┬──────────────────────┘
                       │                   │                   │
               ┌───────▼──────┐    ┌───────▼───────┐   ┌───────▼────────────────────┐
               │ PostgreSQL   │    │ Vercel Blob   │   │ Razorpay · WhatsApp · SMS  │
               │ (Mumbai,     │    │ (private:     │   │ GPS provider · Tally export│
               │ daily + PITR │    │ documents,    │   └────────────────────────────┘
               │ backups)     │    │ photos, PDFs) │
               └──────────────┘    └───────────────┘
```

**One codebase, clear modules.** A modular monolith: each module (admissions, fees, attendance…) has
its own folder, tables and server functions, and modules talk through small typed interfaces, not each
other's tables. This keeps one deployment and one database (cheap, simple for a single school) while
allowing a module to be split out later.

```
src/
  app/(site)/[locale]/…        public website (exists)
  app/admin/…                  website editor (exists)
  app/app/…                    school system screens, by role
  app/api/v1/…                 JSON API for the phone app
  modules/
    core/        users, roles, academic years, classes, sections, audit log
    admissions/  enquiries, applications, admissions
    students/    student records, guardians, documents, certificates
    fees/        heads, structures, invoices, payments, receipts, concessions
    attendance/  student attendance (own permission), parent acknowledgements, student leave requests
                 (staff attendance lives in hr/)
    comms/       notices, message templates, deliveries
    academics/   subjects, timetable, homework, study material
    exams/       exams, marks, grading, report cards
    accounts/    chart of accounts, vouchers, ledgers, books, P&L, balance sheet, budgets
    purchase/    vendors, requests, quotations, purchase orders, goods received, vendor bills/payments
    inventory/   stock items, store sales, asset register
    events/      event budgets, income and spend per event
    reminders/   renewals register, teacher and system reminders, push subscriptions
    hr/          staff, leave, salary structures, payroll
    library/     books, copies (barcodes), loans, fines
    transport/   routes, stops, vehicles, tracking (after go-live)
  db/            Drizzle schema + migrations
```

## 3. Data model (core)

Every table carries `id` (UUID), `school_id` (ready for more campuses), `created_at`, `updated_at`,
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

1. The teacher opens the class at 9 am: everyone is present by default, students on approved leave are
   already shown "On leave", tap the absentees, save.
2. Works on a weak connection: saved on the phone and sent when back online.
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
by Web Push, WhatsApp or email. Teachers create reminders in the app (date, time, note, repeat);
the phone shows the notification even when the app is closed.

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
| GPS provider                | Bus location                      | Device on each bus or driver phone app; location shown to parents   |
| Tally                       | Accounts export                   | Voucher export for the CA, if the CA keeps using Tally              |
| Bank                        | Salary and vendor payments        | Bank's bulk-payment file format; bank statement import for reconciliation |
| Web Push                    | Phone reminders                   | Standard browser push (VAPID); works on Android and installed iPhone apps |
| Barcode scanner / printer   | Library, store                    | USB scanners need no driver; labels printed on sheets or a label printer |
| UDISE+ / CBSE               | Government and board data         | Export in the required formats; APAAR/PEN IDs stored per student    |
| Website (this repo)         | Enquiries, notices, disclosures   | Shared database; disclosure page fed from live figures              |

## 7. Security and privacy

- **DPDP Act 2023:** students are children, so we record verifiable parental consent at admission, keep
  only the data we need, let parents see and correct their child's data, and follow retention rules.
- **Hosting in India:** database and functions in the Mumbai region; daily backups plus point-in-time recovery.
- **Parent sign-in:** mobile OTP (rate-limited, 5-minute expiry) or email + password (hashed with a
  slow hash, reset by OTP or email link); the mobile or email must match a guardian on the child's record.
- **Access:** role and scope checks on every request; 2-step sign-in for admins and accountants;
  sessions expire; accounts are disabled the moment staff leave.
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

- **Environments:** development, preview (every pull request), production. Separate databases and
  storage per environment (already done for the website editor's storage).
- **Quality gates in CI:** lint, type check, unit tests, end-to-end tests (Playwright) and accessibility
  checks on every pull request; nothing merges with failures.
- **Tests that matter most:** fee calculations, concessions, receipt numbering, payment webhooks,
  vouchers always balancing, P&L and balance sheet against a worked example from the CA, payroll
  deductions, permissions (a parent can never read another child), report-card grading, library loans,
  absence alerts sent exactly once and never for a child on approved leave.
- **Migrations:** forward-only SQL migrations reviewed in pull requests; seed data for demos.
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
| Vercel Pro (hosting)      | about US$20 per developer seat + usage         |
| PostgreSQL (managed)      | about US$20–70 depending on size and backups   |
| File storage (Blob)       | a few US$ for documents and photos             |
| WhatsApp utility messages | per message, roughly ₹0.12–0.15 (Meta pricing) |
| SMS (DLT)                 | roughly ₹0.15–0.25 per SMS                     |
| Payment gateway           | about 2% on cards; UPI often lower; confirm    |
| GPS tracking              | per device per month, if used (after go-live)  |
| Barcode labels and scanner | one-time: scanner about ₹1,500–3,000 each; labels a few rupees per sheet |

All figures are indicative and change with provider pricing; we will confirm them in the proposal.

## 12. What already exists and how it fits

The website and website editor in this repository are Phase 0:

- `src/app/admin`: the editor (sign-in, roles, page-wise English/Hindi editing, uploads, custom pages,
  draft/preview/publish, version history). See [../website-editor.md](../website-editor.md).
- `src/lib/cms.ts`: content stored in a private Vercel Blob store. When the school system's PostgreSQL
  database arrives, editor accounts move into the shared users table and content can move into
  PostgreSQL too, so one sign-in covers the website editor and the school system.
- `src/app/api/enquiry`: website enquiries, which become the admissions module's input.

## 13. Decisions to take with the school

1. Payment gateway and whether parents or the school pay gateway charges.
2. WhatsApp number to register for the school (must be a number not already on personal WhatsApp).
3. Report-card format (CBSE pattern, school's own, or NEP holistic progress card).
4. Who is the school's system coordinator and data owner.
5. Go-live on 1 April 2027 and the pilot classes in February.
6. Chart of accounts and opening balances, agreed with the school's CA.
7. Purchase approval limits and who approves vendor payments.
8. Library loan rules (books per student, loan days, fine per day).
