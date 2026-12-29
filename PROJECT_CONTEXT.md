# PROJECT_CONTEXT.md — LiftCare V2 Demo

> **Central AI documentation.** Every AI coding tool working on this project MUST read this file first, then inspect the relevant source files, before changing anything. Update this file (with a dated Change History entry) whenever an important feature, workflow, page, entity schema, or architecture changes. Last full audit: 2026-12-15.

---

## 1. Project Overview and Objectives

LiftCare V2 Demo is a **clickable, front-end-only demonstration** of an elevator/lift company ERP ("VTS LiftCare") covering the full business lifecycle: lead capture → quotation → order → installation project execution → handover → AMC/preventive maintenance → breakdown service, plus inventory, attendance/HRM, reports, and settings.

- It is a **demo, not production software**: no backend, no database, no API, no real security. All data lives in browser `localStorage` with seed data.
- It was built from supplied "Stitch" screen designs (`pages/*_v2.html` preserve the approved visual layouts) and progressively wired to a shared client-side data store.
- Original ERP blueprint and checklist references live in `docs/` (two PDFs, never parsed by code — reference material only).

**Current demo version marker:** `Auth.showDemoNotice()` displays a fixed "V1 - demo version" badge on every page (`js/auth.js:111`).

## 2. Technology Stack

| Layer | Technology | Notes |
|---|---|---|
| Runtime | Static HTML/CSS/JS multi-page app (MPA) | No framework, no build step, no bundler |
| Styling | Tailwind CSS via CDN (`https://cdn.tailwindcss.com?plugins=forms` / `...container-queries`) | Requires network; pages define custom `gutter`/`surface`/`status` tokens in an inline `tailwind.config` |
| Design system | Google Fonts **Inter** + **Material Symbols Outlined** (CDN) | Icons degrade to ligature text offline |
| Data | `localStorage`, key prefix `liftcare_v3_` | Separate legacy key `liftcare_v2_leads` still written by `js/demo.js:96-108` |
| Session | `localStorage` key `liftcare_v3_session` | Client-side only |
| Hosting | Netlify static (`netlify.toml`, publish = `.`, no build command) | Security headers set in `netlify.toml` |
| Testing | No automated test suite. `node --check` syntax checks + manual browser walkthroughs (see `TESTING_REPORT.md`, `MANUAL_TEST_SCRIPT.md`) | |

There are **no npm dependencies, no package.json, and no backend routes**. Verified by repo inspection 2026-12-15.

## 3. Folder Structure (verified)

```text
LiftCare-V2-Demo/
├── index.html                      # Entry: redirects to login or role home
├── login.html                      # Demo login + quick-credential buttons
├── netlify.toml                    # Static publish + security headers
├── PROJECT_CONTEXT.md              # This file
├── README.md                       # Deploy/run notes (⚠ corrupt trailing bytes, see §14)
├── PROJECT_FLOW_ARCHITECTURE.md    # Store/route architecture (pre-auth, partially stale)
├── SCREEN_INVENTORY.md             # Screen → source mapping (stale vs auth additions)
├── NAVIGATION_MAP.md               # Menu/tab map (stale vs HRM submenu)
├── MANUAL_TEST_SCRIPT.md           # Manual acceptance walkthrough
├── TESTING_REPORT.md               # 2026-12-09 test evidence
├── assets/
│   ├── logo.jpg
│   ├── technician-today-390.png    # Mobile screenshot reference
│   └── technician-complete-390.png
├── css/
│   └── demo.css                    # Login styles, design tokens, utility fallbacks (292 lines)
├── docs/                           # Reference PDFs only (not used by code)
│   ├── Complete_Elevator_Installation_Activity_Checklist.pdf
│   └── Lift_and_Parking_ERP_Blueprint.pdf
├── js/
│   ├── permissions.js              # PERMISSION_MAP (loaded first, no IIFE guard)
│   ├── auth.js                     # Session, requireModule, role home, profile chip
│   ├── store.js                    # v3 Store: 29 entities, seed, CRUD, audit
│   ├── checklist_template.js       # A–I checklist template (149 items, count-validated)
│   ├── demo.js                     # Main UI binder for all business modules (2071 lines)
│   ├── attendance_rules.js         # Pure attendance status/summary helpers
│   └── attendance_app.js           # HRM admin + self-service attendance app
└── pages/                          # 21 HTML pages (see §6)
```

**Script load order on every page:** `permissions.js` → `auth.js` → (inline `Auth.requireModule('<module>')`) → Tailwind CDN → `store.js` (`defer`) → feature scripts (`defer`) → `demo.js` (`defer`).

## 4. Application Architecture

```text
Browser (file:// or Netlify static host)
├── index.html → Auth.currentUser() ? role home : login.html
├── login.html → Auth.login() → session in localStorage → role home
├── pages/*.html
│     ├── inline Auth.requireModule(module) → redirects to login / access_denied.html
│     ├── original Stitch markup (approved layouts)
│     ├── js/store.js   → Store global (CRUD + audit + seed + role-scoped listForUser)
│     ├── js/demo.js    → binds screens to Store, page initializers run by URL match
│     └── js/attendance_app.js (+ attendance_rules.js) → HRM module (separate from demo.js)
└── localStorage: liftcare_v3_* entities + liftcare_v3_session (+ legacy liftcare_v2_leads)
```

- **Navigation is physical HTML files.** No router, no SPA. `demo.js` initializers detect the current page via `location.pathname` / element IDs.
- `Store.listForUser(entity)` applies **role-based row filtering** (e.g., Sales Executive sees only leads `assignedTo` them; Technician sees only their tickets; HR/admin see all). This is client-side data shaping, not security.
- Every `Store.create/update/remove` appends a record to the `auditLog` entity with before/after snapshots and actor.
- If `localStorage` is blocked, Store transparently falls back to in-memory state for the page lifetime only.

## 5. Data Model (`js/store.js` — verified entity keys)

29 entities, each stored as a JSON array under `liftcare_v3_<name>`:

| Group | Entities |
|---|---|
| CRM | `customers`, `leads`, `quotations`, `orders` |
| Delivery | `projects`, `checklistItems`, `dailyReports`, `milestones`, `payments`, `contractors`, `modernizations` |
| Service | `amcContracts`, `pmVisits`, `elevators`, `tickets` |
| Inventory | `inventoryItems`, `stockTxns` |
| HRM | `employees`, `attendance`, `leaveTypes`, `leaveBalances`, `leaveRequests`, `regularizations`, `holidays`, `attendancePolicy`, `workAssignments`, `notifications` |
| Platform | `users`, `settings` (counters + activeRole), `auditLog` |

**Key relationships (foreign-key-like fields, verified in seed + code):**
- `lead.customerId → customers`; `lead.assignedTo → users`
- `quotation.leadId/customerId`; `quotation.orderId/projectId` set on conversion
- `order.quotationId/projectId/contractorId/assignedEmployeeIds`
- `project.leadId/quotationId/orderId/customerId/elevatorId/amcContractId/contractorId`
- `checklistItem.projectId + sectionId (A–I)`; `milestone.projectId + sectionId`
- `dailyReport.projectId`; `payment.projectId/customerId` (customer & contractor payments share the entity; `type === 'Contractor'` = expense)
- `amcContract.customerId/projectId/elevatorId`; `pmVisit.amcContractId/elevatorId`
- `ticket.elevatorId/customerId/technicianId`; `elevator.customerId/projectId`
- `stockTxn.itemId`; `employee.userId → users`; `attendance/leaveRequest/leaveBalance/regularization/workAssignment.employeeId → employees`
- `notification.userId → users`

**ID formats:** `CUS/LD/QT/ORD/PRJ/AMC/LFT/TKT/PAY/CHK/DR/MIL/CON/PM/ITM/TXN/EMP/ATT/LEV/REG/ASN/NTF/MOD-0001` via `Store.nextId(prefix)` counters in `settings`. Special seeded elevator `LFT-0025` retained for legacy screen links. Child IDs embed parent ID (e.g., `CHK-PRJ-0001-A-01`).

**Store API (global `Store`):** `list`, `listForUser`, `get`, `create`, `update`, `remove`, `nextId`, `seed`, `reset`, `resetDemoData`, `setRole`, `audit`, `getRole`, `isMemoryMode`, `related`, `link`, `links.{leadQuotation,quotationOrder,orderProject,projectElevator,forCustomer,forProject,forElevator}`.

- `Store.reset()` — wipes and re-seeds the full demo dataset (also re-seeds users/credentials).
- `Store.resetDemoData()` — Super Admin dashboard button: clears all business data + audit, **preserves login credentials**.

**Project artifacts on project creation:** every new project automatically gets 149 checklist items (sections A11, B11, C15, D15, E12, F25, G18, H24, I18 — count-asserted in `checklist_template.js:120`) and 12 milestones mapped to sections. Existing projects are repaired idempotently on load.

## 6. Pages and Modules (all verified with `Auth.requireModule` guards)

| Page | Module guard | Functionality (verified) |
|---|---|---|
| `pages/dashboard_v2.html` | `dashboard` | Admin KPI cards from Store (leads, quotes, projects, AMC, breakdowns, PM due), Admin/Employee dashboard mode toggle (`btn-mode-admin`/`btn-mode-emp`), `emp-role-select` role panel, Super Admin "reset demo data" button |
| `pages/leads_v2.html` | `leads` | Leads table with View/Follow-up/Edit/Delete, New Lead modal (`new-lead-form-v2`: customer match-or-create by mobile, owner select = Sales Executive users, custom fields via `data-cf-label`), status/source/date filters, CRM tabs: Customers / Sites / Elevators (Store-rendered) |
| `pages/lead_details_v2.html?id=LD-xxxx` | `leads` | Lead fields, inline status select, follow-up history, custom-field detail card, Create Quotation → prefilled |
| `pages/quotations_v2.html` | `quotations` | Quotes table (search/status/lift filters), New Quotation modal (read-only quote number and validity, prefill via `?leadId=`/`#new`), **in-page print-preview dialog**, **WhatsApp share** (`wa.me` link), Convert-to-Project dialog (Approved only; contractor category/basis/fixed-or-% payment terms against net quotation value, `"Scaffolding"` migrated from `"Scrap Holding"`) |
| `pages/quotation_editor_v2.html?id=QT-xxxx` | `quotations` | Full lift quotation editor: Specification, Design and Doors, Features, Pricing and Terms, Preview; lift presets with capacity/floor derivation; Indian amount in words; sent quote edits append snapshots to `revisions[]` on the same quote record |
| `pages/quotation_print_v2.html?id=QT-xxxx` | `quotations` | Store-rendered, three-page A4 quotation with Vertistepz/VTS letterhead, three-line letter, compact four-column specification/design tables, selected features/options, price schedule, side-by-side payment/bank and civil/electrical scope, commercial terms and signatures; table-group header/footer and browser Print / Save as PDF |
| `pages/projects_v2.html` | `projects` | Installation list (progress %, derived status) + Modernization tab. Tabs filtered by derived status. "Add project" modal can prefill from an approved quotation. Modernization create form (`MOD-xxxx`) |
| `pages/project_detail_v2.html?id=PRJ-xxxx` | `projects` | Tabs: Overview (installation progress card with status, dates and completed/remaining legend; compact four-column details grid for customer, site, manager, all assigned contractors with category and payment terms, assigned engineer, lift specification, handover date and payment totals; linked lead/quote/order/elevator/AMC), Checklist (A–I accordion; per-item done/dates/initials/status/photo name/remark), Daily Reports (upsert per project+date), internal checklist-derived milestone status tracking (no Milestones tab), Payments (grouped customer billing, contractor budget with settled count and `contractorSummary()`-backed paid/due/over-budget totals, and margin/health cards based on project net value minus contractor amounts; modal with payee terms strip, two-way %/amount sync for percent-based contractors, `Pay full balance` for fixed contractors, overpayment warning, and Pending/Paid or Pending/Received status; 8-column Payment History with category & `% of contract`, search/mode/contractor/category filters and Reset; refreshes after entry and cross-tab changes), Audit Log. Contractor dialog assigns/edits/removes fixed or %-of-project-value terms (`Unloading`, `Scaffolding`, `Installation`, `Other`) with Paid-payment remove blocking. **Complete Handover** gated on sections H and I at 100% → creates Elevator + AMC Draft, sets project Handed over |
| `pages/new_project_v2.html` | `projects` | **Legacy compatibility route only** — immediately redirects to `projects_v2.html` (`demo.js:1288`) |
| `pages/amc_v2.html` | `amc` | AMC Contracts / PM Schedule / PM Visits tabs, KPIs (Active AMC, Renewals Due, PM Compliance %), New AMC modal (prefill via `?projectId=`/`?customerId=`, `#new` hash) |
| `pages/new_amc_contract_v2.html` | `amc` | Standalone AMC form → saves → returns to `amc_v2.html` |
| `pages/elevator_detail_lft_0025_v2.html?id=LFT-xxxx` | `amc` | Elevator overview + AMC / PM Visits / Breakdowns / Parts tables scoped by elevator ID (defaults `LFT-0025`) |
| `pages/breakdowns_v2.html` | `breakdowns` | Breakdown Tickets table (double-click row → Technician Today) + Field Service Jobs tab, KPIs (Open, Emergency/Trapped, Resolved Today), New Ticket modal (validates elevator exists) |
| `pages/new_breakdown_ticket_v2.html` | `breakdowns` | Standalone ticket form (elevator dropdown from Store) → returns to `breakdowns_v2.html` |
| `pages/technician_app_today_v2.html?ticketId=` | `technician_app` | Mobile-first "Today's Jobs"; job cards → Complete Job. No desktop sidebar |
| `pages/technician_app_complete_job_v2.html?ticketId=` | `technician_app` | Sets `startedAt`/In Progress on open; complete form captures root cause, remarks, checklist checkboxes, parts (`name:qty` CSV) → ticket Completed → back to Today |
| `pages/inventory_v2.html` | `inventory` | Item Master KPIs (items, units, low stock <5, warehouses) + Stock Transactions tab; Stock Entry modal: category auto-fill, Stock In/Out updates item quantity and writes `stockTxns` |
| `pages/attendance_v2.html` | `attendance_admin` | HRM admin app (`attendance_app.js`): tabs Today / Approvals (leave + regularization with balance check, remark) / Monthly Muster (color-coded grid, CSV export, print) / Leave Balances / Employee List / Work Assignments / Holidays & Policy. Mark Attendance dialog. Employee drawer with month calendar + balances |
| `pages/my_home_v2.html` | `attendance_self` | Self-service home: date, assigned site, **GPS Check In/Out** (lat/lng + locationStatus stored), hours, late mark, pending requests, next holiday |
| `pages/my_attendance_v2.html` | `attendance_self` | Month calendar + summary KPIs + day list; click a day → Regularization request dialog |
| `pages/my_leaves_v2.html` | `attendance_self` | Leave balance cards, Apply Leave dialog (type, dates, half-day, balance validation, overlap check, no past dates), request list with cancel + detail dialog |
| `pages/my_holidays_v2.html` | `attendance_self` | Weekly-off days (from policy) + upcoming holidays |
| `pages/reports_v2.html` | `reports` | MIS summary tiles + Store financial panel (Revenue / Expenses / Collections-Outstanding) + zone service table (per-zone AMC count, PM compliance %, open breakdowns) |
| `pages/settings_custom_form_builder_v2.html` | `settings` | Custom field builder for Leads (legacy v2 key) plus an Admin-editable quotation template stored in Store settings |
| `pages/access_denied.html` | — | Shown when role lacks module view permission; "Back to my home" + Logout |

## 7. Complete User Workflows (verified end-to-end)

1. **Login:** `index.html`/`login.html` → credentials validated against `users` entity (plaintext) → session stored → redirect by `Auth.homeForRole()` (Admin/Super Admin → dashboard; Technician → technician app; HR → attendance; Purchase/Store → inventory; others → dashboard `?view=employee&role=...`).
2. **Lead → Customer:** New Lead matches/creates customer by mobile digits; lead saved with owner, custom fields, lat/lng if captured; notifications created for assignee/admins; lead appears in list with overdue-follow-up highlighting.
3. **Lead → Quotation:** lead row → Lead Details → Create Quotation → `quotations_v2.html?leadId=...#new` (modal auto-opens, customer/site/lift/floors/capacity prefilled; customer select disabled when from lead). Saving marks lead Negotiation and sets `lead.quotationId`.
4. **Quotation → Project (Convert):** set quote status Approved → "Convert to Project" → dialog: assign employees (full `users` list, all roles), add contractors from the master list (per-contractor budget with remaining/over-budget indicator). The contractor select includes a `+ New Contractor...` option that opens a nested modal (name, mobile, category, address, dynamic custom-field name/value rows); saving persists the contractor to the `contractors` entity and auto-selects it → creates `ORD` + `PRJ` linked both ways, lead becomes Converted, checklist + milestones auto-generated → navigates to Project Detail. Repeat conversion redirects to the existing project (guarded by `quote.projectId`).
5. **Project execution:** checklist items update → section % → milestone auto-status (Done / In progress / Delayed when planned date passed) → daily reports (one per project+date, newest first) → payments (customer received updates project advance; contractor payments = expenses).
6. **Handover:** enabled only when checklist sections H **and** I are 100% → project Handed over with actual end date → new Elevator (Active) → AMC Draft linked → elevator links from project.
7. **AMC / PM:** AMC save generates PM visits for 12 months at the chosen frequency step (Monthly 1, Bi-Monthly 2, Quarterly 3), technician defaulted "Rohan Patil", status Scheduled. Non-draft contracts link back onto the elevator.
8. **Breakdown → Technician:** ticket requires existing elevator → appears in Breakdowns + Field Service Jobs → double-click/click → Technician Today `?ticketId=` → Complete Job (auto start timestamp) → submit status/timestamps/root cause/remarks/checklist/parts → ticket Completed → back to Today. Parts used surface on Elevator Detail "Parts".
9. **Inventory:** stock entry adjusts item quantity (Stock In +, Stock Out −, floored at 0) and writes a transaction row; KPIs recalc; low-stock badge below 5 units.
10. **Attendance self-service:** Check In (GPS) → Check Out → hours/OT computed from policy (grace, half-day < 4h, OT > 8h); leave apply with balance check → manager/admin approval (Approvals tab) → approved leave writes Leave status attendance rows and debits balance; regularization request → approval rewrites the day's attendance.
11. **Admin attendance:** mark attendance for any employee/date, edit times inline (Admin/Super Admin/HR only), adjust balances, add employees (prompt-based), assign sites, add holidays, edit policy (shift, grace, weekly offs), export muster CSV.
12. **Dashboard/Reports:** all KPI tiles and report summaries computed live from Store on page load.

## 8. UI/UX Design Standards (observed conventions — follow these)

- **Colors (CSS custom props in `css/demo.css`):** brand red `--vts-red:#c9151d`, dark red `#a81017`, charcoal `#252525`, ink `#171717`, muted `#626262`, canvas `#f7f7f5`, border `#e5e2df`, green `#3f6b55`. Tailwind tokens: `bg-canvas`, `bg-surface`, `bg-surface-subtle`, `text-on-surface`, `text-on-surface-muted`, `text-primary`, `bg-primary`, `text-on-primary`, `bg-primary-soft`, `bg-status-*-bg/text-status-*-text` (success/warning/danger/info), `border-border`.
- **Spacing/typography tokens:** `p-gutter-{xl,lg,md,sm}` (24/16/12/8px), `px/py/gap/mt/space-y-gutter-*`, `font-body`, `font-title`, `font-caption`, `text-body-md`, `text-title-lg`, `text-caption-sm`. Fallback CSS for these exists in `demo.css` for pages without the extended Tailwind config.
- **Components:** `status-chip` pills, `att-*` attendance classes, `self-card` cards, `<dialog>` modals, side drawer for employee detail, collapsible `HRM` sidebar submenu (`liftcare_hrm_menu_open` persisted), collapsible sidebar toggle, notification bell with unread badge, page-transition loader.
- **Layout:** desktop pages share a 240px sidebar (`aside[aria-label="Primary sidebar"]`) + topbar (search, notifications, auth profile chip). Technician pages are mobile-first without the sidebar. Responsive via Tailwind grid breakpoints; login is fully responsive down to 480px.
- **Accessibility patterns in use:** `aria-label`/`aria-expanded`/`aria-current`, `aria-live` regions, `role="alert"`, `auth-pending` class hides the page until auth validation completes (prevents flash).
- **Conventions:** global `window.saveXxxV2` functions are called by inline `onclick` handlers in the supplied markup; `demo.js` also binds programmatic listeners. Never rename the V2 element IDs (`new-lead-form-v2`, `quotes-tbody`, `brk-tbody`, `inv-tbody`, `proj-tbody`, `amc-tbody`, `att-tbody`, etc.) without checking `demo.js`.

## 9. "Database" Collections and Relationships

There is **no database**. The equivalent is the entity table in §5. Counts/IDs live in `settings.counters`; the active demo role lives in `settings.activeRole`; `liftcare_v3_seeded=true` gates one-time seeding. Data survives per browser origin; different Netlify preview/production origins have isolated storage.

## 10. Authentication and Authorization

- **Login:** `Auth.login(username, password)` matches plaintext fields on `users` records; session `{userId, name, role, loginAt}` in `localStorage['liftcare_v3_session']`. No hashing, no expiry, no server.
- **Seeded demo credentials** (defined in `store.js` `ensureDemoCredentials`, all passwords are demo-only and intentionally visible — they are also rendered as quick-fill buttons on `login.html`):

| Username | Password | Role |
|---|---|---|
| superadmin | superadmin123 | Super Admin |
| admin | admin123 | Admin |
| sales | sales123 | Sales Executive |
| accounts | accounts123 | Accounts |
| purchase | purchase123 | Purchase Manager |
| store | store123 | Store Manager |
| project | project123 | Project Manager |
| supervisor | supervisor123 | Site Supervisor |
| service | service123 | Service Manager |
| technician | technician123 | Technician |
| hr | hr123 | HR |

- **Module authorization:** every page calls `Auth.requireModule('<module>')` inline; failure redirects to `login.html` (no session) or `access_denied.html?module=` (no permission). Module → page mapping is in `demo.js:1734-1739` (`applyRoleVisibility`).
- **Permission map** (`js/permissions.js`): 11 roles × modules with actions `view/create/edit/approve/delete`. Notable splits: `attendance_admin` (Admin/Super Admin full; Project Manager, Service Manager view+approve; HR full) vs `attendance_self` (all roles). Super Admin ≡ Admin permissions. Sales Executive has `delete` on leads; only Admin/Super Admin have `delete`.
- **Action-level UI gating:** `applyRoleVisibility()` hides buttons whose text matches approve/create/save/add/edit patterns when the role lacks the action, and `[data-action]` attributes are checked explicitly.
- **Row-level scoping** in `Store.listForUser`: Sales Executive → own leads/quotations; Technician → own tickets; Site Supervisor → own projects; managers (Admin/PM/Service Manager) → all; non-HR roles → own HRM records.
- **This is presentation-layer only.** All data is readable in localStorage; there is no server enforcement.

## 11. Completed Functionality (verified in code)

Everything in §6 and §7 is implemented and wired to the Store, including: auth + module guards on all 21 pages; lead CRUD + follow-ups + notifications; quotation create/edit/status/PDF/WhatsApp; convert-to-order with contractor + employee assignment dialog; project detail with checklist/milestones/reports/payments/audit; H&I-gated handover creating elevator + AMC draft; AMC save with PM visit generation; elevator detail relations; breakdown ticket create + technician completion; inventory stock in/out; full HRM admin + self-service attendance with GPS punch, leave workflow, regularizations, muster CSV export; dashboard/report aggregates; role visibility filtering; custom form builder feeding the New Lead form; Super Admin demo-data reset; sidebar collapse, HRM submenu, notifications, page-transition loader.

The quotation module additionally stores the full workbook-based lift specification, design, feature lists, optional features, price calculation, Indian amount-in-words, commercial terms and sent-quote snapshots; the print route renders branded A4 pages from Store data and project handover carries quote specifications/design to the elevator.

## 12. Partially Implemented Functionality

- **Quotation revisions:** edits to a Sent quotation keep the same quote ID and append a full snapshot to `revisions[]`; revisions are not separate quotation records and do not have independent approval states.
- **Geolocation:** coordinates (`lat`/`lng`) ARE stored on self-service attendance punches (`attendance_app.js` `punch()`), while the older `demo.js` attendance flow stores only a location status. The "no coordinates are transmitted" statement in older docs refers to network transmission (true — nothing is sent anywhere), but coordinates are retained locally on self-service punches.
- **Modernization module:** create + list exist (`MOD-xxxx`), but there is no detail page, no link to projects, and no edit/delete.
- **Legacy attendance screen code in `demo.js` (`renderAttendance`, `initializeAttendance`, `#att-tbody`):** the current `attendance_v2.html` no longer contains those elements, so this code path is dormant; the live page is driven by `attendance_app.js`.
- **Custom form builder storage:** still uses the separate legacy `liftcare_v2_*` localStorage key, not the v3 Store; lead detail card also reads a legacy `liftcare_v2_latest_lead` key (`demo.js:110-120`).
- **Employee management:** add-employee and add-assignment use browser `prompt()` dialogs — functional but primitive; no edit/delete UI.
- **Dashboard "employee view":** role panel + links work, but `?view=employee&role=` URL parameter is produced by `homeForRole` yet is not explicitly parsed by dashboard code (mode is driven by buttons/`Store.getRole()`).

## 13. Pending Development Tasks (not started — do not claim as done)

- Real backend/API, database, and server-side authentication/authorization.
- Separate quotation records and independent approval states for each revision are not implemented; Sent quote changes are snapshots on the original record.
- Project-side: Gantt/schedule view, contractor payment approvals workflow UI.
- Modernization module detail/edit pages and linkage to projects/elevators.
- Notification generation for modules beyond leads (approvals, ticket assignment).
- Employee CRUD forms (proper dialogs instead of `prompt()`), employee→user linking UI.
- Inventory: item create/delete UI, min-stock alerts, warehouse transfer.
- Automated tests (none exist; only `node --check` and manual scripts).
- Local/offline asset story (Tailwind/fonts/icons are CDN-only).

## 14. Existing Bugs, Discrepancies and Technical Limitations (verified)

1. **README.md is corrupted at the tail** — lines 55–57 contain NUL/garbage bytes (`# v s t ...`). Editable only via encoding-preserving shell commands; should be repaired deliberately.
2. **Security is zero-server:** plaintext passwords in localStorage and in login quick-fill buttons; anyone can edit localStorage to change role/data. By design for a demo, but never present this as secure.
3. **Duplicate person records:** "Rohan Patil" exists as both Site Supervisor (`USR-SUP-01`/`EMP-0006`) and Technician (`USR-TEC-01`/`EMP-0003`), and `saveAmcToStore` hardcodes technician name "Rohan Patil" for all generated PM visits.
4. **`saveManualProject` sets `projectManager` to the literal string `'Current User'`** when the active role is Project Manager (`demo.js:1219`) — not a real user reference.
5. **`dashboardMetrics` counts `expenses` from contractor payments with status `Paid` OR `Received`** — a "Received" contractor payment is semantically odd but is counted.
6. **`renderAudit` matches loosely** (`entry.after?.projectId`) so unrelated audit rows can appear on a project's audit tab.
7. **Technician Complete Job captures every checkbox on the page** into the ticket checklist (index-based), so unrelated checkboxes would be included.
8. **Page-transition loader adds a 500ms delay to every internal link click** (`initializePageTransitionLoader`) — intentional but affects perceived performance; it bypasses modifier keys and downloads.
9. **Manual `confirm()`/`prompt()`/`alert()` dialogs** used for destructive actions and several admin inputs (lead delete, balance adjust, employee add).
10. **Stale documentation:** `NAVIGATION_MAP.md`, `SCREEN_INVENTORY.md`, and parts of `PROJECT_FLOW_ARCHITECTURE.md` predate the auth system, HRM module, technician user model, and convert-to-project dialog; `TESTING_REPORT.md` (2026-12-09) describes flows that have since changed (e.g., quotation editor versioning, handover-created AMC id). This file supersedes them where they conflict.
11. **Legacy `liftcare_v2_leads` writes** in `demo.js dynamicLeadCapture` still occur on lead form submit (in addition to the Store save).
12. **CDN dependency:** Tailwind, fonts, Material Symbols, and original Google-hosted screen images fail without network; layout degrades (utility fallbacks only partially compensate).
13. **`new Date().toISOString().slice(0,10)`** is used for "today" in several places (UTC date), while `attendance_app.js` uses local date — near-midnight discrepancies possible between modules.
14. **Checklist `done` checkbox and `status` select can disagree** if edited oddly (checking done forces status Done; unchecking while status Done forces In progress — one-way synchronization only).

## 15. Deployment Configuration

- **Netlify:** `netlify.toml` → `publish = "."`, no build command, headers on all routes: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`. No SPA redirect — each page is a real file; unknown routes 404.
- **Git:** repo `https://github.com/prashantburde014/vst.git`, branch `main`, latest commit `b1b7582 "deploy project"`.
- **Local:** open `index.html` via double-click (`file://` works; `auth.js appPath()` rewrites absolute paths for file protocol) or serve statically. No build/install required. Reset data via `Store.reset()` in console.

## 16. Security Considerations

- Demo-only credentials (§10); plaintext storage; client-side permission checks; all business logic and data visible/editable in DevTools. Do not add real customer data.
- `netlify.toml` headers prevent framing and MIME sniffing; no CSP is configured.
- No secrets, API keys, or tokens exist in the repo (verified by scan 2026-12-15). Do not introduce any.
- WhatsApp share and external image URLs are the only outbound integrations; geolocation never leaves the browser.
- GPS coordinates stored locally on self-service punches are treated as demo data (§12.2).

## 17. Development Instructions for AI Coding Tools

1. **Read this file first**, then open the actual page + relevant JS before editing. Do not assume behavior from markup alone.
2. **Never invent entities, fields, or APIs.** New data must extend `ENTITY_NAMES`/`PREFIXES` in `store.js` and be seeded idempotently.
3. **Preserve the approved screen layouts.** Pages originate from supplied designs; prefer wiring data into existing markup over restructuring.
4. **Respect load order:** `permissions.js` → `auth.js` → `requireModule` → `store.js` → feature JS. New pages must copy this pattern and add a `PERMISSION_MAP` module entry + `applyRoleVisibility` page mapping.
5. **Keep IDs stable.** `demo.js` binds by element ID and URL substring; renaming breaks bindings silently.
6. **All mutations go through `Store`** so audit entries, timestamps, and role scoping apply. Use `Auth.can()` for permission checks, `Auth.currentUser()` for identity.
7. **Escape all interpolated strings** with the existing `escapeHtml` helpers (XSS discipline even in a demo).
8. **Update this file** for any feature/workflow/entity/page change, and add a dated entry to §18.
9. **Never mark a feature complete without verifying it** (load the page, exercise the flow).
10. Do not commit secrets; do not modify `docs/` PDFs; keep the checklist template's section counts intact (the file self-asserts them).

## 18. Change History and Future Update Rules

**Rules:** append a new dated bullet at the top of this list for every significant change (feature added/changed, page/entity/schema change, architecture change). Include the files touched. Never delete history.

- **2026-12-29 - VTS quotation print full commercial & technical terms.** Updated `QUOTATION_TEMPLATE_DEFAULTS` in `js/store.js` with the full verbatim Payment Terms (plus 18% GST note), Taxes and Duties, Free Maintenance, Delivery and Erection (points 1–2), Notes (1–4), Conditions of Contract: General Requirement, Preparatory Work: Minor Civil Work (1–13), Electrical Work (1–8), and Closing lines while keeping existing bank details and 18% GST on new quotations. Added a one-time `quotationTemplateFullTermsV2` migration in `ensureQuotationSettings()` and `ensureQuotationData()` that upgrades unmodified old short defaults without overwriting custom template edits, custom `quote.terms.payment`/`notes`, or saved quotation amounts. Updated `pages/quotation_print_v2.html` and `initializeQuotationPrint()` / `initializeQuotations()` in `js/demo.js` to render all sections across 4 pages with dynamic `"Page X of N"` footers, `>= 1` page preview readiness, no duplicated short clauses, and signatures at the end. Files: `js/store.js`, `js/demo.js`, `pages/quotation_print_v2.html`, `PROJECT_CONTEXT.md`.

- **2026-12-29 - Project Activity tab: plain-language audit log and details modal.** Reworked `#panel-audit` in `pages/project_detail_v2.html` and `renderAudit()` in `js/demo.js` to display `When` (`29 Dec 2026, 08:45 am`), `Who`, plain-language `What happened` sentences (payments, contractor assignments/terms, status changes, checklist/milestone/daily-report updates), and a `Details` `(i)` button (with mobile card layout). Added `#audit-detail-dialog` (closable via `×`, `Escape`, or backdrop click) showing full payment details, a `Field` / `Old value` / `New value` diff table for updates with readable labels and resolved contractor/user names, or `"Details not recorded"` when `before`/`after` snapshots are absent. No changes to `js/store.js`. Files: `pages/project_detail_v2.html`, `js/demo.js`, `PROJECT_CONTEXT.md`.
- **2026-12-29 - Project Payments tab redesign: Budget Info Popup, By-date/By-contractor toggle, tabs, mobile cards, and row detail modal.** Replaced the standalone Contractor Breakdown section with a floating ~700px `#contractor-budget-popover` triggered by an `(i)` info button beside `#kpiOverBudgetBadge` (hover + click pin on desktop, tap on mobile, close via `×`/Escape/outside click). Redesigned Payment History with a persisted `By date` / `By contractor` toggle (`aria-pressed`, `#C9151D` active state), `All` / `Received from customer` / `Paid to contractors` tabs with counts (`aria-selected`, 3px `#C9151D` underline), dynamic header title, clickable `Date` sort direction toggle (`↓`/`↑`), sticky-header 56px desktop rows + mobile cards, `+₹`/`-₹` amount coloring, `#payment-detail-dialog` on row click/Enter, empty states, and separate `Paid to contractors` / `Received from customer` totals. Files: `pages/project_detail_v2.html`, `js/demo.js`, `PROJECT_CONTEXT.md`.
- **2026-12-29 - Project Payments tab: Contractor Breakdown and grouped Payment History.** Added a **Contractor Breakdown** table below the three Financial Summary cards in `pages/project_detail_v2.html` (columns: `Contractor`, `Category`, `Budget`, `Paid`, `Due`, `Over Budget`, `Status`, plus an `Overall total` row matching the Contractor Budget card and a status badge showing `No contractor`, `Within budget`, or `Over by ₹X (N contractors)`). Replaced the flat Payment History table with collapsible payee groups (`#payment-groups`) preserving open/closed state across re-renders, all-time header summaries/progress bars, formatted dates (`29 Dec 2026`), per-group filtered subtotals, and separate bottom totals for `Paid to contractors` and `Received from customer`. Files: `pages/project_detail_v2.html`, `js/demo.js`, `PROJECT_CONTEXT.md`.
- **2026-12-25 - Fixed viewport app shell with independent pane scrolling across all 21 sidebar pages.** Locked the outer shell (`body > div:has(> aside[aria-label="Primary sidebar"])`) to `100dvh` with `overflow: hidden` so the left sidebar and top bar remain pinned while overflowing content scrolls inside `<main>` (`overflow-y: auto`) and long sidebars scroll independently (`overflow-y: auto`) without clipping `.sidebar-toggle` or header dropdown menus; added `@media print` reset. Also fixed collapsed-sidebar icon hiding for wrapped active link icons and the HRM nav heading/links. Files: `css/demo.css`, `PROJECT_CONTEXT.md`.
- **2026-12-25 - Add standard left sidebar and Material Symbols icons to Quotation Editor.** Added `<aside aria-label="Primary sidebar">` (with **Quotations** active, collapsible HRM submenu, and sidebar toggle compatibility), Tailwind config tokens, Material Symbols font stylesheet, and matching topbar spacing to `pages/quotation_editor_v2.html` so opening an existing quotation shows the same left-sidebar / right-content shell as the other desktop modules and renders icons instead of raw ligature text. Files: `pages/quotation_editor_v2.html`, `PROJECT_CONTEXT.md`.
- **2026-12-25 - Contractor payment terms (fixed full payment vs % of project value).** Added shared `js/contractor_terms.js` helpers (`DEFAULT_BASIS`, `contractorAmount`, `normalizeAssignment`, `contractorSummary`, `validateTerms`, `readTerms`, `bindTerms`, idempotent `"Scrap Holding"` → `"Scaffolding"` migration) and wired all 3 phases: (1) Project Contractors dialog with fixed/percent terms, preview, duplicate/validation checks, audited Edit, Paid-payment Remove block, and Overview contractor terms summary (with live recalculation against quotation net value); (2) Payments modal payee terms strip, two-way %/amount sync for percent-based contractors, `Pay full balance` button for fixed contractors, non-blocking overpayment warning, `Received`/`Paid` defaults, 8-column Payment History with `Category` and `% of contract` (`Full` when fixed contract settles), `#payment-category-filter` + Reset, aligned `tfoot` total colspan, and `contractorSummary()`-backed Contractor Budget (`#kpiContractorSettled`) and Margin cards; (3) Convert to Project dialog replacing the single budget input with Category, Payment basis, and Amount or `%` against quotation net value before GST, storing assignments in the new normalized shape. Also fixed dialog scrolling/card truncation so names and footers stay visible. Files: `js/contractor_terms.js`, `js/demo.js`, `pages/project_detail_v2.html`, `pages/quotations_v2.html`, `PROJECT_CONTEXT.md`.
- **2026-12-18 - Fix quotation preview stuck on loading.** Moved the quotation quantity initialization before the header project summary uses it, avoiding a temporal-dead-zone exception that prevented the print page from rendering. Files: `js/demo.js`, `PROJECT_CONTEXT.md`.
- **2026-12-18 - Match supplied quotation header structure.** Replaced the centered contact strip and metadata grid with the requested left logo/right company details, quotation title with Ref No/Date/Valid until, and customer/project/subject blocks. Customer mobile and Kind Attn appear only when available; GSTIN is shown only if configured in the template. Updated default company address and phone formatting idempotently. Files: `pages/quotation_print_v2.html`, `js/demo.js`, `js/store.js`, `PROJECT_CONTEXT.md`.
- **2026-12-18 - Quotation PDF letterhead and print readiness.** Reworked the repeating letterhead to use the requested VTS brand/contact strip and four-cell quote metadata, updated the To/Project and subject layout, and disabled Print / Save PDF until all three pages have rendered in the preview. Files: `pages/quotation_print_v2.html`, `js/demo.js`, `PROJECT_CONTEXT.md`.
- **2026-12-18 - Open quotation print preview in the page dialog.** The quotation PDF action now loads the printable A4 document into the existing preview dialog, with print/save and close controls in the dialog header, instead of opening a new tab. Files: `js/demo.js`, `pages/quotations_v2.html`, `pages/quotation_print_v2.html`, `PROJECT_CONTEXT.md`.
- **2026-12-18 - Compact quotation print document.** Rebuilt quotation printing as three compact A4 pages with the requested Vertistepz Parkon/VTS letterhead, To/Subject/three-line letter, paired 8.5pt specification and design tables, three-column selected features, selected-only options, right-aligned GST pricing, side-by-side payment/bank and civil/electrical sections, and signature boxes. Replaced fixed header/footer with table header/footer groups, set zero page margins, suppressed auth decoration on the print route, and defaulted quick-quote GST to 18%. Files: `pages/quotation_print_v2.html`, `js/demo.js`, `js/store.js`, `js/auth.js`, `pages/quotations_v2.html`, `PROJECT_CONTEXT.md`.
- **2026-12-18 - Full lift quotation editor and branded print flow.** Migrated quote records idempotently with VTS reference numbers, 30-day validity, specification/design/features/options/pricing/terms/revision snapshots; seeded editable quotation template defaults from the supplied workbook; rebuilt the quotation editor and added A4 print/PDF rendering; copied quote specs/design into projects and handover elevators. Files: `js/store.js`, `js/demo.js`, `pages/quotations_v2.html`, `pages/quotation_editor_v2.html`, `pages/quotation_print_v2.html`, `pages/settings_custom_form_builder_v2.html`, `PROJECT_CONTEXT.md`.
- **2026-12-17 - Backfill project advances into payment history.** Payment rendering now creates a single Customer/Received history record for any positive `project.advanceReceived` amount not already represented by received customer payment rows. The record is labeled as a project advance and leaves date/mode blank because the original details were not stored, preventing a fabricated date or payment mode. Files: `js/demo.js`, `PROJECT_CONTEXT.md`.
- **2026-12-17 - Reset Payment History filters.** Added a button that clears the history search and resets payment-mode and contractor filters to All, then immediately refreshes the visible rows and paid total. Files: `pages/project_detail_v2.html`, `js/demo.js`, `PROJECT_CONTEXT.md`.
- **2026-12-17 - Payment History fields, filters, and paid total.** History now shows contractor/payee, amount, payment date, payment mode, remarks, and status. Added search plus payment-mode and contractor filters; the footer totals Paid amounts for the currently filtered rows. Payment entry now captures payment date and status. Files: `pages/project_detail_v2.html`, `js/demo.js`, `PROJECT_CONTEXT.md`.
- **2026-12-16 - Remove Contractor Budget & Payment Tally section.** Removed the per-contractor table and its renderer. Contractor budgets, paid amounts, due amounts, over-budget totals, and payment history remain summarized in the Financial Summary cards and payment history. Files: `pages/project_detail_v2.html`, `js/demo.js`, `PROJECT_CONTEXT.md`.
- **2026-12-16 - Record Payment modal matches supplied UI.** Simplified the modal to Payment For, conditional New Name, Amount, Payment Mode and Remarks. Saving a customer receipt records status `Received`; saving a contractor payout records status `Paid`. Contractor due totals now include the unpaid assigned contractor budget, with pending legacy payment rows included for contractors without budgets. Files: `pages/project_detail_v2.html`, `js/demo.js`, `PROJECT_CONTEXT.md`.
- **2026-12-16 - Remove project Milestones tab.** Removed the Milestones navigation item and editable table from Project Detail; retained Store milestone status updates because the project list uses delayed milestones to derive its At risk status. Removed the now-unused milestone table renderer. Files: `pages/project_detail_v2.html`, `js/demo.js`, `PROJECT_CONTEXT.md`.
- **2026-12-16 - Payment modal open behavior.** Replaced class-toggled payment overlay with a native HTML `dialog` opened via `showModal()` and closed via `close()`, so Add Payment no longer depends on Tailwind visibility utilities to open. Added native backdrop styling. 
Files: `pages/project_detail_v2.html`, `js/demo.js`, `PROJECT_CONTEXT.md`.
- **2026-12-16 - Payment UI matched to Stitch reference.** Replaced the inline payment form and scattered summary cards with the supplied grouped Financial Summary cards and record-payment modal. Kept the customer/contractor totals, project-specific Store data, immediate and cross-tab refresh, and requested payment-history columns. Ignored the reference HTML's hard-coded demo numbers and toast-only save behavior. Files: `pages/project_detail_v2.html`, `js/demo.js`, `PROJECT_CONTEXT.md`.
- **2026-12-16 - Live project payment refresh.** Kept payment totals and tables Store-backed; the project detail now refreshes when project, contractor or payment data changes in another tab, in addition to re-rendering immediately after payment entry. Files: `js/demo.js`, `PROJECT_CONTEXT.md`.
- **2026-12-16 - Project detail tab spacing.** Increased horizontal gaps and button padding between Overview, Checklist, Daily Reports, Milestones, Payments, and Activity tabs for clearer separation. Files: `pages/project_detail_v2.html`, `PROJECT_CONTEXT.md`.
- **2026-12-16 - Project payment and contractor budget tracking.** Payments tab now summarizes customer received/due and contractor budget/paid/due, projected margin, overruns and overdue items; lists per-contractor budget variance with red/green cues and keeps payment history with type, milestone, amount, due date, status, contractor and remarks. Contractor payment status choices are Pending/Paid and require an assigned contractor. Files: `pages/project_detail_v2.html`, `js/demo.js`, `PROJECT_CONTEXT.md`.
- **2026-12-16 - Show all assigned project contractors.** Project Overview now reads the persisted contractor assignment array and displays every assigned contractor name, retaining the primary contractor as a fallback for older project records. Files: `js/demo.js`, `PROJECT_CONTEXT.md`.
- **2026-12-16 - Project Overview visual refinement.** Matched the project Overview layout to the supplied reference: progress card with status/date/legend, then a four-column details grid. Added customer fallback, assigned engineer, and calculated balance due while retaining the project's stored values and checklist-derived progress. Files: `pages/project_detail_v2.html`, `js/demo.js`, `PROJECT_CONTEXT.md`.
- **2026-12-16 - Project Detail Overview layout.** `pages/project_detail_v2.html` now places Overall Installation Progress first on the Overview tab and renders project details as a compact definition list instead of individual cards. `js/demo.js` includes assigned engineer names from `assignedEmployeeIds`, with supervisor/project-manager fallback for older projects. Files: `pages/project_detail_v2.html`, `js/demo.js`, `PROJECT_CONTEXT.md`.
- **2026-12-15 — AI audit; created PROJECT_CONTEXT.md.** Full source verification of all 20 pages, 7 JS modules, store schema, auth/permission model, and HRM module. Documented discrepancies vs older docs (quotation editor in-place revision, stale navigation/inventory docs, README corruption, demo.js dormant attendance path, legacy v2 keys). No source code modified.
- 2026-12-09 — Testing report authored (`TESTING_REPORT.md`); store integration walkthrough of 19 routes (pre-auth-era flows).
- 2026-12-12 (approx., per file dates) — Auth system (`auth.js`, `permissions.js`, `login.html`, `access_denied.html`), HRM attendance module (`attendance_app.js`, `attendance_rules.js`, `my_*` pages, rebuilt `attendance_v2.html`), technician user linkage, notifications, Super Admin reset, convert-to-project contractor dialog added. (Inferred from file timestamps + git history; no dated commit log per change.)
- 2026-12-05 (approx.) — v3 Store introduced (`liftcare_v3_*`), pages wired from original Stitch markup; `index.html`, `netlify.toml`, initial docs created.

---

## 19. Final Verification Notes (Phase 4)

- All major modules documented: CRM, Quotations, Orders/Conversion, Projects (execution), Modernization (partial), AMC/PM, Elevators, Breakdowns/Technician app, Inventory, Attendance/HRM (admin + self), Reports, Settings/Custom Forms, Dashboard, Auth/Permissions. ✔
- Folder paths and filenames in this document were verified against the working tree. ✔
- Unresolved questions for the product owner:
  1. Should quotation edits create separate revision records (as older docs claim) or continue updating in place?
  2. Is storing GPS lat/lng on self-service punches desired, or status-only (as the older flow and older docs state)?
  3. Is the legacy `liftcare_v2_leads` write path still needed (custom-form-builder compatibility), or can it be removed?
  4. Should the duplicate "Rohan Patil" supervisor/technician records be disambiguated?
  5. Repair strategy for `README.md` corrupt bytes (convert to UTF-8?).
