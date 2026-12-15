# LiftCare V2 - Store-Based Project Flow Architecture

## 1. Runtime architecture

```text
Netlify static site / browser
  |
  +-- index.html -> pages/dashboard_v2.html
  +-- pages/*.html (supplied V2 screens plus project detail)
  |     +-- original Stitch screen markup and approved visual layouts
  |     +-- screen inline handlers for local tab/modal presentation
  |     +-- ../css/demo.css
  |     +-- ../js/checklist_template.js
  |     +-- ../js/store.js
  |     +-- ../js/demo.js
  |
  +-- Store API -> localStorage liftcare_v3_* (memory fallback if blocked)
  +-- browser geolocation -> attendance location status only
```

This remains a static multi-page application. There is no framework, build, backend, database, or API. Navigation loads physical HTML files. `checklist_template.js` defines the editable A-I project checklist; `store.js` loads/repairs seed data and provides CRUD, IDs, relationships, and audit records; `demo.js` binds the existing screen UI to Store and routes.

## 2. Route map

```text
/ -> index.html -> /pages/dashboard_v2.html
/pages/dashboard_v2.html -> Dashboard and role switcher
/pages/leads_v2.html -> CRM tabs and New Lead
/pages/lead_details_v2.html?id=LD-xxxx -> Lead detail
/pages/quotations_v2.html -> Quotations and New Quotation
/pages/quotation_editor_v2.html?id=QT-xxxx -> Detailed quotation editor
/pages/projects_v2.html -> Installation Projects and Modernization
/pages/project_detail_v2.html?id=PRJ-xxxx -> Overview, Checklist, Daily Reports, Milestones, Payments, Audit
/pages/new_project_v2.html -> compatibility redirect to Projects; manual exceptions use Add project on Projects V2
/pages/amc_v2.html -> AMC Contracts, PM Schedule, PM Visits
/pages/new_amc_contract_v2.html -> Standalone AMC creation then return to AMC
/pages/elevator_detail_lft_0025_v2.html?id=LFT-xxxx -> Store-backed elevator detail (defaults to LFT-0025)
/pages/breakdowns_v2.html -> Breakdown Tickets and Field Service Jobs
/pages/new_breakdown_ticket_v2.html -> Standalone ticket creation then return to Breakdowns
/pages/technician_app_today_v2.html?ticketId=TKT-xxxx -> mobile job list / selected ticket
/pages/technician_app_complete_job_v2.html?ticketId=TKT-xxxx -> complete selected ticket and return to Today
/pages/inventory_v2.html -> Item Master and Stock Transactions
/pages/attendance_v2.html -> Attendance, Employee List, Work Assignments
/pages/reports_v2.html -> MIS visual reports with Store aggregates
/pages/settings_custom_form_builder_v2.html -> existing dynamic custom field configuration
```

The desktop sidebar is repeated in supplied screens. It remains a set of ordinary local links. Role selection hides disallowed sidebar links as a presentation feature only; it is not authorization. Technician pages remain mobile-first and omit the desktop sidebar.

## 3. Shared Store data model

`Store.list(entity, filterFn)`, `get(entity,id)`, `create(entity,obj)`, `update(entity,id,patch)`, `remove(entity,id)`, and `nextId(prefix)` are available globally. `Store.links` and `Store.related` provide common relationship lookups. Each created/updated record is timestamped and tagged with the current demo role. Mutations and status changes append to `auditLog`.

The exact localStorage entity keys are:

```text
liftcare_v3_customers       liftcare_v3_leads
liftcare_v3_quotations      liftcare_v3_orders
liftcare_v3_projects       liftcare_v3_checklistItems
liftcare_v3_dailyReports   liftcare_v3_milestones
liftcare_v3_payments       liftcare_v3_contractors
liftcare_v3_amcContracts   liftcare_v3_pmVisits
liftcare_v3_elevators      liftcare_v3_tickets
liftcare_v3_inventoryItems liftcare_v3_stockTxns
liftcare_v3_employees      liftcare_v3_attendance
liftcare_v3_settings       liftcare_v3_auditLog
```

`liftcare_v3_settings` stores counters and the active demo role. `liftcare_v3_seeded` marks one-time demo seed completion. Existing projects are idempotently repaired with missing checklist/milestone records on load. `Store.reset()` clears the v3 data and re-seeds it.

ID formats: `CUS-0001`, `LD-0001`, `QT-0001` plus `version: v1/v2/...`, `ORD-0001`, `PRJ-0001`, `AMC-0001`, `LFT-0001`, `TKT-0001`, `PAY-0001`; the seeded elevator `LFT-0025` is retained for existing screen links. Checklist/report/milestone child IDs include their parent ID.

## 4. End-to-end commercial and delivery flow

```text
Lead form
  -> match or create Customer by mobile
  -> create Lead with status, owner, follow-up, next action, lift/site fields
  -> custom form values stored on the lead

Lead row
  -> Lead Details ?id=LD-xxxx
  -> Create Quotation
  -> Quotations ?leadId=LD-xxxx#new (customer/site/lift/capacity/stops prefilled)

Quotation save
  -> create QT record with version, status, follow-up remarks, advance, target handover
  -> status values: Draft | Sent | Negotiation | Approved | Rejected
  -> editor preserves technical terms and calculates:
     net = max(0, basic - discount)
     final = round(net * (1 + GST / 100))
  -> only Approved quote rows show Convert to Order

Convert to Order
  -> create ORD with customer/site/lift/capacity/stops/doors/final/advance/target date
  -> create PRJ from that order in the same action
  -> link lead, quotation, order, and project both ways
  -> set Lead status = Converted
  -> create 149 checklist items and 12 milestones for the project
  -> navigate to project_detail_v2.html?id=PRJ-xxxx
```

Duplicate conversion is prevented by the quotation's `orderId`; pressing its conversion action again returns to the linked project.

## 5. Projects and installation control

Projects V2 is the installation list and Modernization view. Installation rows show project ID, customer, site, manager, progress, derived status, and target date. A row opens Project Detail by ID. The old New Project page remains as a compatibility route that redirects to Projects; the Projects Add project modal is for manual exceptions only.

Project Detail tabs:

- **Overview:** company/customer/site, address, manager, lift specs, target date, progress, planned/actual dates, and linked lead/quote/order/elevator/AMC.
- **Checklist:** editable JSON template has section counts A 11, B 11, C 15, D 15, E 12, F 25, G 18, H 24, I 18. Each item stores done, planned/actual dates, initials, status, photo name, and remark. Section progress is derived. Bulk completion is intentionally absent.
- **Daily Reports:** one project/site/date record is upserted for a working day. Fields include contractor, supervisor, location, team, planned and completed work, progress, pending/delay, materials, photo references, remarks, and next-day plan. Newest reports appear first.
- **Milestones:** 12 named milestones are mapped to checklist sections. Status is Pending/In progress/Done; a passed planned date becomes Delayed until completed.
- **Payments:** customer milestones and contractor payments share the payment entity. Summary shows contract total, received, outstanding, overdue count.
- **Audit Log:** project and child-record mutations show role, time, action, and record ID.

Complete Handover stays disabled until every checklist item in H and I is done. Handover changes project status to Handed over, records actual end date, creates an active Elevator, and creates an AMC draft linked to the project/customer/elevator.

## 6. Maintenance and service flows

```text
AMC form -> Store AMC contract -> generate PM visit records by selected frequency
Project/customer context -> New AMC prefilled from ?projectId= or ?customerId=
Elevator link -> Elevator Detail ?id=LFT-xxxx
Elevator Detail -> related AMC contracts, PM visits, breakdown tickets, parts, project

Breakdown form -> Store ticket linked to elevator and its customer
Field Service Jobs -> Technician Today ?ticketId=TKT-xxxx
Technician Today card -> Complete Job ?ticketId=TKT-xxxx
Complete Job -> save status, start/completion time, root cause, remarks, checklist, parts
             -> return to Technician Today
```

AMC Contracts, PM Schedule, PM Visits and Services keep their approved screen layouts; their data tables/forms are Store-backed. Standalone AMC/Ticket pages keep their existing routes and return to the parent module after save.

## 7. Inventory and attendance

- Inventory Item Master reads `inventoryItems`. Stock Entry auto-fills category from the selected item, then writes a `stockTxns` record and updates item balance for Stock In/Stock Out.
- Attendance Check In/Out stores date/time and status in `attendance`. It requests browser geolocation only after the user acts and displays Location captured, Permission denied, Location unavailable, or Location not requested. No coordinates are transmitted; only the location status is retained locally.
- Employee List and Work Assignments are rendered from `employees` and active tickets.

## 8. Dashboard, reports, and roles

Dashboard counts derive from Store: leads and follow-ups, quotations by status, confirmed orders, active/delayed projects, collections/outstanding, active/renewal AMC, due PM visits, and open/emergency tickets. Existing chart components remain on screen. Reports keep their MIS visual structure while showing Store-based revenue, expenses, collections/outstanding, and zone service summaries.

The role setting supports Admin, Sales, Accounts, Project Manager, Site Supervisor, Service Manager, Technician, and HR. Role selection is stored in settings; page navigation hides modules not assigned to that presentation role. This is demo-only UI filtering, not real access control.

## 9. Persistence and limitations

| Data | Persistence | Links / behavior |
|---|---|---|
| Customers, leads, quotes, orders, projects | localStorage | Shared IDs and foreign-key-like fields connect the sales-to-delivery flow |
| Checklist, reports, milestones, payments, audit | localStorage | Stored by `projectId`; every mutation is auditable |
| Contractors, AMC, PM visits, elevators, tickets | localStorage | Cross-linked by project/customer/elevator/contract IDs |
| Inventory items and stock transactions | localStorage | Stock transaction changes item quantity |
| Employees and attendance | localStorage | Attendance stores timestamps and GPS status, not transmitted coordinates |
| Settings | localStorage | Counters and active demo role |
| Role restrictions | Browser UI only | Not security; direct routes/data remain accessible |
| Storage blocked | In-memory fallback | Works only for the current page lifetime; refresh clears fallback state |

Different Netlify preview/production origins have separate localStorage. Clear browser site data or call `Store.reset()` in the browser console to reset the demo. Tailwind CDN, Google Fonts, Material Symbols, and source image URLs remain external resources; restricted network access can affect assets but not local HTML routing. No server/API/database is provided.
