# LiftCare V2 Navigation Map

## Desktop menu

- Dashboard -> `pages/dashboard_v2.html`
- CRM & Customers -> `pages/leads_v2.html`
- Quotations -> `pages/quotations_v2.html`
- Projects -> `pages/projects_v2.html`
- Project Detail -> `pages/project_detail_v2.html?id=PRJ-xxxx`
- AMC & Maintenance -> `pages/amc_v2.html`
- Service & Breakdowns -> `pages/breakdowns_v2.html`
- Inventory -> `pages/inventory_v2.html`
- Employees & Attendance -> `pages/attendance_v2.html`
- Reports -> `pages/reports_v2.html`
- Settings -> `pages/settings_custom_form_builder_v2.html`

## Desktop tabs

- Leads: Leads, Customers, Sites, Elevators
- Projects: Installation Projects, Modernization
- AMC: AMC Contracts, PM Schedule, PM Visits
- Breakdowns: Breakdown Tickets, Field Service Jobs
- Inventory: Item Master, Stock Transactions
- Attendance: Employee List, Attendance, Work Assignments
- Lead Details: Overview, Quotations, Follow-ups
- Elevator Detail: Overview, AMC, PM Visits, Breakdowns, Parts

## Primary workflows

1. Dashboard -> CRM & Customers -> Leads -> New Lead -> Customer + Lead records.
2. Lead row -> Lead Details `?id=LD-xxxx` -> Create Quotation -> prefilled New Quotation.
3. Approved Quote -> Convert to Order -> Order + Project + Checklist + Milestones.
4. Project row -> Project Detail `?id=PRJ-xxxx` -> checklist, daily reports, milestones, payments, audit.
5. Handover after H/I completion -> Elevator + AMC draft -> PM visits after AMC activation/save.
6. Breakdown Ticket -> Technician Today `?ticketId=TKT-xxxx` -> Complete Job -> same ticket updated -> Today.
7. Inventory Stock Entry -> item balance + stock transaction; Check In/Out -> attendance record + GPS status.
8. LFT-xxxx links route to Elevator Detail `?id=LFT-xxxx`.
9. Settings custom fields remain available in the Leads New Lead form.

## Navigation implementation

The supplied HTML is preserved as separate local files. Original Stitch links were rewritten to local filenames. `js/store.js` is loaded before `js/demo.js` on every page and owns shared v3 data; `js/checklist_template.js` supplies project checklist data. No server or database is used.

For the complete screen-by-screen data flow, persistence matrix, and hosting boundaries, see [PROJECT_FLOW_ARCHITECTURE.md](PROJECT_FLOW_ARCHITECTURE.md).
