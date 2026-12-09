# Build handoff prompt (copy everything below the line into the next coding agent)

---

You are building the **Nalanda School Management System** for Nalanda English Medium Higher Secondary
School, Bhilai (CBSE, Nursery–12), for N.A.I.R. Solutions. The build must be finished by
**31 December 2026**; the school tests it January–March and goes live on **1 April 2027**. Today the
plan is final; your job is to build it, not to re-plan it.

## 1. Read first (in this order)

1. `/Users/pravinrnair/Desktop/CLAUDE/school/nalanda-school-demo/docs/school-management/01-roadmap.md`: every feature, who uses it, the day-by-day build plan (section 5), risks.
2. `/Users/pravinrnair/Desktop/CLAUDE/school/nalanda-school-demo/docs/school-management/02-technical-design.md`: stack, architecture, **reuse map (section 2.1)**, data model, permissions, key flows, security, tests.
3. The Vcare platform repository (below): its `atlas-app/prisma/schema.prisma`, `atlas-app/src/lib`, `atlas-app/src/server`, `atlas-app/src/app/(app)`, and `maalik-os-mobile/src`. Learn its conventions before writing anything.

The PDF in that folder is generated from the two Markdown files: `node docs/school-management/build-pdf.mjs`
(run from `nalanda-school-demo`). If you change the plan, update the Markdown and rebuild the PDF.

## 2. The decision you are executing

Build the school system **on the existing Vcare ERP platform**, not from scratch.

- Platform repo: `https://github.com/vcaresolutionservice-bhilai/vcare-aws-november.git`
  - `atlas-app`: Next.js 15, React 19, TypeScript, Prisma 6, PostgreSQL, Zod, next-intl, Leaflet, ZXing. About 223k lines, about 280 Prisma models, store-scoped data (`storeId`).
  - `maalik-os-mobile`: Expo / React Native Android app (offline queue, push, background location tracking in `src/lib/tracking.ts`, call-log native module in `modules/call-log`, camera scanner, Hindi).
  - Deployed by `.github/workflows` to one AWS EC2 server in Mumbai.
- The school gets **its own copy**: a new private repository made from the Vcare repo (working name
  `nalanda-school-erp`), with the Vcare repo kept as git remote `upstream`, its own AWS account,
  server and database. The school's data must never be on Vcare's server or database.
- The public website and website editor (`/Users/pravinrnair/Desktop/CLAUDE/school/nalanda-school-demo`,
  Next.js on Vercel, branch `feat/website-editor`) stay as they are. Only their enquiry form is
  connected to the new system.

**Reused as is (set up only):** users, roles, permissions, menus, audit log, document numbering,
financial years, approvals; staff HR, geo-tagged staff attendance (zones, punches, selfies, shifts,
late/early, auto-absent, overtime), leave, payroll (PF, ESIC, PT, TDS), salary advances and staff loans,
reimbursements; accounts (chart of accounts, journals, periods, bank reconciliation, P&L, balance sheet,
GST); purchase to payment (PO, GRN, bills, supplier payments, returns); stock and asset register;
renewals (`PolicyRenewal`); personal reminders, notifications, push, email and WhatsApp Cloud API
channels; receipts with amount in words; the Android staff app.

**Adapted:** fee invoices and receipts (from `Invoice`/`Receipt`, payer = guardian `Party`); parent
login (from the customer portal's OTP login, plus email + password); bus tracking and driver call logs
(drivers are staff on duty shifts; parents get a bus map and "near your stop" alert); library scanning
(platform scanners); event costs (`Project` as the event, journal lines and purchases tagged to it).

**New:** classes, sections, subjects, students, guardians, enrolment, admissions (fed by the website
enquiry form), fee structures and concessions, Razorpay online payment, **student attendance as a
separate module and permission** (teacher marks in class in the staff app; instant push to the parent
app; WhatsApp only for sections where the school turns it on; parent acknowledges with a reason; parents
send leave requests in advance which the class teacher approves; approved leave is pre-filled and
never triggers an alert), library catalogue with per-copy barcode labels and scan issue/return with
fines, routes and stops, timetable, homework, exams and CBSE/NEP report cards, parent PWA screens
(English and Hindi), trustee dashboard, budgets, Tally export only if the CA asks.

## 3. Gates: stop and ask the user before passing these

1. **Licence.** Do not copy the Vcare code into a new repository until the user confirms in chat that
   N.A.I.R. Solutions has the right to reuse it for the school. Cloning it locally to read is fine.
2. **Never touch Vcare's live systems.** Do not run the Deploy workflow, any `*:prod` npm script,
   `provision:*`, `recover:*`, or anything with `.env.production`. The workflow hard-codes Vcare's
   bucket and EC2 instance ID: replace them with the school's own values before any deploy, and only
   deploy when the user asks.
3. **No pushing, new GitHub repos, AWS resources, Meta/WhatsApp or Razorpay accounts** without the
   user's OK in chat. Use local PostgreSQL and test-mode keys while building.
4. **Unknown school facts** (fee amounts, chart of accounts, salary structures, report-card format,
   loan rules): use clearly marked demo data and list what you assumed. Do not invent real figures.

## 4. Set-up (day 1)

1. Clone the platform into `/Users/pravinrnair/Desktop/CLAUDE/school/nalanda-school-erp`, add the Vcare
   repo as `upstream`, work on a branch (for example `school/foundation`).
2. Local PostgreSQL, copy `atlas-app/.env.example` to `.env` with local values only, `npm ci`,
   `npm run db:migrate`, `npm run db:seed`, `npm run dev`. Get the Android app running against it (Expo).
3. Read how the platform does things and copy that: `requireContext()` with the route permission map,
   store scoping, `DocumentSequence` numbering, `AuditEvent`, `server/notify.ts`, `lib/messaging`,
   `PersonalReminder`, approval rules, money in integer paise, comments that explain "why" with dates.
4. Create the school as a store, a school menu set and school roles (Trustee, Principal, Office,
   Accountant, Purchase manager, HR, Teacher, Class teacher, Librarian, Transport, Driver, Event
   coordinator, Parent, Student). Hide platform modules a school does not use (leads, service
   complaints, manufacturing, shop) **through menus and app access, never by deleting them**, so
   `upstream` fixes still merge.

## 5. Build order and dates (from roadmap section 5)

| Days | Build |
|---|---|
| 11–12 Dec | Platform set-up for the school (above); chart of accounts for a school trust; payroll rules; renewal types (CBSE affiliation, fire NOC, insurance, vehicle fitness/permit/PUC, AMCs, leases); Hindi labels |
| 14–17 Dec | School core: classes, sections, subjects, students, guardians, enrolment, admissions from the website enquiry; fee heads, structures, instalments, concessions, late fees; fee invoices and full printed receipts (A4/A5/thermal, every head, amount in words, cashier, "Duplicate" on reprint) posting to accounts; parent login (OTP or email + password, one login for all siblings); Razorpay test mode with signed, idempotent webhooks |
| 18–21 Dec | Student attendance module (section 2 above, technical design section 5); library (catalogue, accession numbers, Code 128 labels, scan ID card then book, returns, fines to fee account, overdue WhatsApp); event cost tagging and event report; routes, stops, students per stop, parent bus map and near-stop alert from the existing tracking |
| 22–23 Dec | Timetable, homework, exams and report cards (PDF), parent PWA screens (fees, pay, receipts, attendance calendar, acknowledge, leave request, homework, results, notices, library, bus), trustee dashboard |
| 24–31 Dec | Tests, fixes, a staging copy with demo data |

Connect the website: `nalanda-school-demo/src/app/api/enquiry` also posts the enquiry to the new
system's admissions API (keep the website working if the system is down).

## 6. Tests (required, not optional)

The platform has almost no automated tests (one Vitest file). Before 31 December add Vitest tests for:
fee calculation and concessions; receipt numbering with no gaps or duplicates; every fee receipt,
vendor bill, supplier payment and payroll run posting a balanced journal; P&L and balance sheet
against a small worked example; payroll deductions (PF, ESIC, PT, TDS, loss of pay, advance recovery);
Razorpay webhook idempotency; a parent can never read another child's data; absence alerts sent exactly
once and never for a child on approved leave; a book copy only on one open loan. Run lint, type check
and tests before each commit.

## 7. How to work

- Smallest change that fully works; reuse the platform before writing anything new; no new dependency
  for a few lines; follow the platform's structure and naming.
- New school code in its own folders and Prisma migrations; keep edits to shared platform files small.
- English and Hindi on every parent screen; phone-first for teachers and parents.
- Children's data: consent at admission, parents see only their own children, India hosting.
- Location and call logs only on school-owned phones during duty.
- Commit in small steps with clear messages on your branch; push only when the user says so.
- Keep a short progress log at `nalanda-school-erp/docs/school-progress.md` (what is done, what is
  assumed, what is blocked), and update the roadmap's build table if dates move.

## 8. Done on 31 December means

Every module in roadmap section 4 works on a local or staging copy with demo data; the Android staff
app marks attendance, punches with geo-tagging, tracks a bus and sets reminders; the parent app shows
fees, receipts, attendance, leave and the bus; the tests in section 6 pass; and a list of everything
the school must supply (fee structures, chart of accounts and 31 March balances, staff salaries, vendor
list, book list, WhatsApp number, Razorpay account, driver phones) is ready for January.

Start by confirming the licence gate with the user, then do the day-1 set-up.
