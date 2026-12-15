# LiftCare V2 Manual Acceptance Test

Use a current Chrome or Edge browser. The demo is static and needs no build or backend. For a clean run, open the deployed page, open DevTools Console, run `Store.reset()`, then refresh.

## Lead -> Quote -> Order -> Project -> Handover -> Service

1. Open Dashboard. Confirm Admin KPIs reflect current Store data. Switch to Employee View and select Sales, Technician, Accounts, Project Manager, Site Supervisor, Service Manager, and HR. Confirm the dashboard panel changes, the selected role remains stored after refresh, and the notice says the roles are demo-only.
2. Open CRM & Customers > Leads > New Lead. Enter customer name, a unique mobile number, city, follow-up date, next action, and every required custom field. Save. Confirm a new `LD-xxxx` row and customer are created. Reusing the same mobile should reuse the customer record.
3. Open the new lead. Confirm the URL has `?id=LD-xxxx`, details and custom values match the lead, and status can be changed. Click Create Quotation.
4. Confirm the New Quotation dialog opens with customer/site/lift/capacity/stops prefilled. Enter amount, select Approved, and optionally set advance received and target handover. Save. Confirm the quote is stored with `version: v1` and its quote ID appears in Quotations.
5. From Quotations, change the quote status to Draft or Sent and confirm Convert to Order is absent. Set it to Approved and confirm the button appears. Convert the approved quote.
6. Confirm one `ORD-xxxx` and one `PRJ-xxxx` were created and linked back to lead/quotation. Confirm the lead becomes Converted. Confirm the new project has 149 checklist rows and 12 milestones.
7. In Projects, open the new project row. Confirm the URL contains `?id=PRJ-xxxx`, the overview shows linked records and Store fields, and handover is disabled.
8. In Checklist, expand sections and update individual dates, initials, statuses, photo names, and remarks. Confirm progress updates. Do not mark unrelated checklist items complete. Complete every item in H and I individually and confirm handover becomes enabled only after both sections reach 100%.
9. In Daily Reports, add a report with date, location, planned/actual work, progress, materials, remarks, and next-day plan. Save and confirm it appears newest-first and remains after refresh.
10. In Milestones, set a planned date in the past on an unfinished milestone. Confirm it becomes Delayed. Complete the mapped checklist section and confirm its milestone status updates.
11. In Payments, add a received customer milestone and a pending contractor payment. Confirm totals, collections, outstanding, overdue count, and audit entries update.
12. Click Complete Handover. Confirm project status becomes Handed over, an Elevator record is created, and an AMC draft is created with the new project/elevator/customer links. Confirm the handover button becomes disabled.
13. Open the linked AMC from the project or AMC module. Confirm New AMC can prefill from a project/customer context. Save an AMC contract and confirm PM visits are generated using the chosen frequency.
14. Open the linked Elevator detail. Confirm Overview, AMC, PM Visits, Breakdowns, and Parts show records related to that elevator ID.
15. Create a Breakdown ticket for the elevator. Include Passenger Trapped and Technician Assignment. Save and confirm the ticket and customer/elevator links appear in Store and the Services list.
16. Open Field Service Jobs and choose the ticket. Confirm Technician Today and Complete Job URLs carry `ticketId=TKT-xxxx`. Add root cause, remarks, checklist results, and parts; complete the job. Confirm the same ticket status/timestamps/parts update and the mobile flow returns to Today.
17. Return to Dashboard and Reports. Confirm counts, revenue, expenses, collections/outstanding, renewal/PM counts, open breakdowns, and zone summaries reflect Store records.

## Supporting data checks

- Inventory: select each item, confirm Category auto-fills, perform Stock In and Stock Out, then confirm quantity and transaction list change and persist after refresh.
- Attendance: click Check In and Check Out. Confirm automatic timestamps and explicit location status. Allow GPS, deny GPS, and test unavailable/not-supported behavior where possible. No location should be transmitted.
- Refresh a deep link such as `pages/project_detail_v2.html?id=PRJ-xxxx` and confirm it remains on that route.
- Use Admin to open Settings and add/edit/reorder/disable a Leads custom field; confirm it appears in the New Lead form and is stored on the lead.
- Confirm role filtering is a visual demo only and does not behave as security enforcement.
