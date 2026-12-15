# LiftCare V2 Store Integration Test Report

Date: 2026-12-09
Environment: Chrome integrated browser, local `file://` pages, 1440px desktop and 390px mobile where applicable.

## Automated syntax and Store checks

| Check | Result | Evidence |
|---|---|---|
| `node --check js/store.js` | Pass | No syntax errors |
| `node --check js/checklist_template.js` | Pass | Section counts A-I verified |
| Checklist template item counts | Pass | A11, B11, C15, D15, E12, F25, G18, H24, I18 (149 total) |
| Store entity seed | Pass | All requested entities seeded; LFT-0025 present |
| Static routes load | Pass | All 19 HTML pages load with the Store script available |
| Browser page errors | Pass | No uncaught JavaScript page errors across the 19 route smoke test |
| ID counter generation | Pass | New project generated next PRJ ID |
| Project artifact creation | Pass | 149 checklist rows and 12 milestones per project |
| Audit creation | Pass | Create/update/status mutations append audit records |
| Seeded-project repair | Pass | Existing seeded project missing artifacts repaired idempotently |

## Browser workflow checks

| Flow | Result | Browser evidence |
|---|---|---|
| Dashboard Store aggregates | Pass | Leads, quotes, projects, AMC, breakdowns, PM, orders, delayed projects, renewals, collections/outstanding showed Store-derived values |
| Role switch | Pass | Admin -> Employee -> Technician; role persisted and dashboard panel changed |
| Role sidebar filtering | Pass | Technician sidebar hid CRM, Quotations, Projects, Reports, Settings on dashboard and on another route |
| Demo-only role notice | Pass | Visible on employee role view |
| Lead create and customer association | Pass | Unique mobile created customer + LD-0004; custom values persisted |
| Lead detail ID route | Pass | Opened `lead_details_v2.html?id=LD-0004` and displayed stored lead values |
| Follow-up status edit | Pass | Lead status updated in Store and audit recorded |
| Lead -> New Quotation prefill | Pass | Customer/site/lift fields populated from lead via `leadId` query |
| Quotation version/status save | Pass | QT-0005 and QT-0006 persisted, including approved status, version, advance, target date |
| Quotation revision save | Pass | Editor created QT-0007 v3 while retaining earlier versions and saving technical terms |
| Detailed Editor from New Quotation | Pass | Lead context was carried into editor; saving created the first quotation version |
| Approved-only Convert to Order | Pass | Button absent for non-approved quote and present for Approved quote |
| Convert to Order | Pass | Created linked ORD and PRJ; lead changed to Converted; 149 checklist rows/12 milestones generated |
| Project list/manual exception | Pass | Store-backed columns rendered; Add project saved a project with site and detail route |
| Project detail tabs | Pass | Overview, Checklist, Daily Reports, Milestones, Payments, Audit rendered |
| Checklist update | Pass | Initials saved and Store audit entry created |
| Milestone delayed rule | Pass | Past planned date on unfinished milestone changed status to Delayed |
| Daily Report save | Pass | Project report persisted with location/activity/progress fields |
| Payment save/totals | Pass | Received customer payment persisted; collections/outstanding summary updated |
| Handover gate and result | Pass | Marked H/I items complete, gate enabled; handover set status, created LFT-0026 and AMC draft AMC-0003 |
| AMC save and PM schedule | Pass | Quarterly AMC saved to Store and four PM visits generated |
| Project-context AMC prefill | Pass | New AMC modal filled customer and generated elevator ID from project context |
| Elevator Detail | Pass | `?id=LFT-0025` showed related elevator fields; link retained actual ID |
| Breakdown creation | Pass | Ticket saved with passenger trapped, technician, elevator/customer association |
| Technician mobile completion | Pass | `?ticketId=TKT-0002` loaded job; completion stored status, timestamps, cause, remarks, checklist and parts; returned to Today |
| Inventory Stock Out | Pass | Door Sensor decreased by 2 and transaction TXN-0001 stored |
| Inventory Item Master and transactions | Pass | Store balances and transaction list updated together |
| Attendance Check In/Out | Pass | Timestamp persisted and browser reported Location captured; no coordinate transmitted |
| CRM Customers/Sites/Elevators tabs | Pass | Tabs render Store records; elevator link opens detail |
| Reports aggregates | Pass | Revenue, expense, collections/outstanding and zone summary values updated from Store |
| Browser storage fallback | Pass | Node test blocked localStorage and verified memory create/reset/reseed plus metadata |
| Legacy New Project route | Pass | Existing filename redirects to Projects |
| Static route refresh behavior | Pass | Direct project detail ID route loaded as physical HTML page |

## Test method notes

The full lead-to-order flow and module forms were exercised through browser controls. To avoid manually entering 42 commissioning/handover checks during the bounded browser run, the H/I gate condition was prepared through Store updates, then the actual visible handover button was activated and its linked records verified. The manual completion procedure is in `MANUAL_TEST_SCRIPT.md`.

The browser environment reported HTTP 403 responses for some externally hosted source images. Tailwind CDN still loaded; external image/font availability depends on the network. These errors did not block local Store workflows or page routing.
