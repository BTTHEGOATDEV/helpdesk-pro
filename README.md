# HelpDesk Pro — Customer Support Ticketing System

HelpDesk Pro is a frontend-only customer support workspace for organizing
customer requests, managing ticket ownership, and reviewing support operations.
The app uses fictional Nigerian businesses and sample customer records.

## Features

- Support dashboard with open/new/waiting/resolved counts, recent activity,
  ticket volume, queue attention, and agent workload.
- Ticket inbox with search, status/priority/category/assignee filters, sortable
  columns, pagination, and responsive list presentation.
- Ticket creation, editing, assignment, status/priority changes, and deletion.
- Ticket conversation timeline with simulated public replies and internal notes.
- Filename-and-metadata-only demo attachments. File contents are never uploaded
  or persisted.
- Read-only customer directory and customer support history.
- Operational reports with preset/custom date ranges, status/priority/category
  breakdowns, estimated resolution time, and CSV export.
- Workspace settings for demo personas, notification preferences, category
  names, and restoring sample data.
- Responsive desktop, tablet, and mobile layouts with an accessible mobile
  navigation drawer and visible demo-environment indicators.

## Demo roles

- **Supervisor:** create, edit, assign, and delete tickets; rename categories;
  restore sample data.
- **Support Agent:** create tickets, reply or add internal notes, and change
  ticket status and priority.
- **Read-only Manager:** review tickets, customer records, reports, and settings
  without ticket or category changes.

These are simulated interface behaviors, not secure permissions or real
authentication. The customer directory is read-only for every role.

## Technology

- React and Vite
- JavaScript
- Tailwind CSS
- React Router
- Lucide React
- Recharts
- Browser LocalStorage for demo persistence

## Run locally

From this directory:

```sh
npm install
npm run dev
```

Vite prints the local development URL. To verify the application:

```sh
npm test
npm run build
```

`npm run preview` serves the production build locally.

## Pages

| Route | Purpose |
| --- | --- |
| `/dashboard` | Support overview, queue health, recent tickets, and activity |
| `/tickets` | Searchable and filterable ticket inbox |
| `/tickets/new` | Create a support ticket |
| `/tickets/:ticketId` | Ticket details, conversation, assignment, and status |
| `/tickets/:ticketId/edit` | Supervisor ticket editing |
| `/customers` | Read-only customer directory |
| `/customers/:customerId` | Customer profile and support history |
| `/reports` | Date-filtered support reports and CSV export |
| `/settings` | Demo preferences, categories, and sample-data controls |

Unknown routes show a not-found page.

## Sample data and persistence

The application seeds 30 tickets, 12 customers, 5 support agents, and 6
categories on first use. Ticket references use `HD-2026-0001`-style identifiers.
Saved data uses the versioned key `helpdesk-pro:v1`. A malformed saved record is
reported and left untouched until a supervisor explicitly restores the original
sample dataset.

All records are fictional and stored only in the current browser. LocalStorage
can be cleared by the browser and is not appropriate for real customer records,
passwords, or sensitive information. If storage is unavailable, the app reports
that changes are session-only. Replies and notification preferences are
simulated; no messages are sent. Reports calculate resolution time from the
last-updated timestamp as an approximation. CSV files are generated in-browser.

## Limitations and future improvements

There is no backend, database, external storage, real authentication, email,
payment processing, live collaboration, or third-party integration. Attachments
retain metadata only. Possible future work includes stronger accessibility
review, configurable SLA policies, richer reporting, import/export options, and
integration tests across supported browsers.

## AI-assisted development process

AI assistance was used as an implementation partner under the project owner's
requirements and review:

1. **Planning:** translated the approved product scope into roles, workflows,
   routes, data records, persistence rules, and a staged build plan.
2. **Prompt engineering:** used specific phase prompts and acceptance criteria
   for the foundation, layout, sample data, and application workflows; refined
   implementation requests when requirements changed.
3. **UI/UX design:** applied the approved warm off-white, evergreen/ink, and
   restrained teal direction; designed responsive queue, ticket-detail,
   dashboard, customer, report, and settings views.
4. **Code generation:** created reusable React components, route-level pages,
   LocalStorage operations, fictional sample records, validation, and report
   calculations.
5. **Debugging:** investigated build and runtime findings, fixed ticket
   assignment preservation, corrected chart-cell and table sorting behavior,
   and refined malformed-storage handling.
6. **Testing:** ran the Node test suite and Vite production build, then exercised
   ticket create/update/reply, browser persistence, report/date-range rendering,
   customer views, demo-role behavior, and the mobile navigation in a browser.
7. **Code review:** checked role-dependent controls and routes, references and
   ticket numbering, LocalStorage validation, attachment metadata boundaries,
   CSV quoting, and truthful demo limitations.

AI-generated code and proposed changes were reviewed against the approved
requirements and project standards. Browser-level checks complement, but do not
replace, broader manual accessibility and cross-browser testing.

## Project owner's contribution

The project owner defined the portfolio goals, frontend-only technology and
privacy constraints, HelpDesk Pro scope, demo roles, ticket statuses and
priorities, attachment behavior, reference-number format, read-only customer
directory, and visual direction. The owner approved the staged plan and supplied
the product requirements used to guide implementation. Further product review
and acceptance should be completed before deployment.
