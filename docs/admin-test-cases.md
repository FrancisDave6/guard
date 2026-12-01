# SDVRS Admin Test Cases

These cases cover the administrator workflows implemented in SDVRS. Use a seeded admin account and representative students, guards, violations, and violation reports. Jest cases cover browser-side JavaScript behavior; Laravel feature cases cover routing, validation, authorization, database changes, and mail. Use a browser test when behavior depends on the rendered page or navigation between requests.

Record each case as Pass, Fail, or Blocked. For failures, include the test account, case or report ID, request URL, and error output. Do not use production data or send real meeting notices during automated tests.

| ID | Area | Test case | Expected result | Test level |
|---|---|---|---|---|
| ADM-001 | Authentication | Open `/login` while signed out. | Sign-in form and required fields render. | Laravel / browser |
| ADM-002 | Authentication | Submit valid administrator credentials. | Session is established with the admin role and user is redirected to the admin dashboard. | Laravel feature |
| ADM-003 | Authentication | Submit an incorrect password for a known account. | Login is rejected with a generic credential error; no admin session is created. | Laravel feature |
| ADM-004 | Authentication | Submit credentials for an unknown email. | Login is rejected with the same generic credential error as an incorrect password. | Laravel feature |
| ADM-005 | Authentication | Submit the login form with email or password missing. | Validation errors are returned and no authenticated session is created. | Laravel feature |
| ADM-006 | Authentication | Submit malformed or oversized email/password values. | Input is rejected with validation errors and no server error. | Laravel feature |
| ADM-007 | Authentication | Exceed the login attempt limit with failed requests. | Further login requests are throttled. | Laravel feature |
| ADM-008 | Authentication | Sign out and then request an admin page. | Session is invalidated and the protected request is denied. | Laravel feature |
| ADM-009 | Authorization | Request the admin dashboard without a role session. | Request is denied. | Laravel feature |
| ADM-010 | Authorization | Request an admin page with a guard role session. | Request is denied. | Laravel feature |
| ADM-011 | Dashboard | Open the admin dashboard when there are no reports. | Dashboard renders its empty states and zero counts without an error. | Laravel feature |
| ADM-012 | Dashboard | Open the dashboard with reports in several statuses. | Summary counts reflect the seeded report statuses. | Laravel feature |
| ADM-013 | Dashboard | Seed reports from multiple months and inspect the monthly chart. | Month labels and counts correspond to the reports for each month. | Laravel feature |
| ADM-014 | Dashboard | Select a different month using the monthly chart button. | Selected state, month label, report count, and link update to the chosen month. | Jest |
| ADM-015 | Dashboard | Use left/right, Home, and End keys on monthly chart buttons. | Focus and selected month move to the expected button. | Jest |
| ADM-016 | Dashboard | Open dashboard with meetings scheduled today and in the past. | Today’s meetings and overdue meetings appear in their respective sections. | Laravel feature |
| ADM-017 | Dashboard | Open dashboard with failed and successful notification records. | Notification totals and failed delivery links reflect stored delivery statuses. | Laravel feature |
| ADM-018 | Navigation | Open each administrator sidebar destination. | Dashboard, violation cases, incident intake, students, categories, reports, audit, and settings routes respond successfully for an admin. | Laravel feature |
| ADM-019 | Navigation | Open a route outside the allowed office page list. | The route is not found or denied. | Laravel feature |
| ADM-020 | Navigation | Toggle the mobile sidebar open and closed. | Sidebar visibility and `aria-expanded` state stay in sync. | Jest |
| ADM-021 | Navigation | Follow a sidebar link while the mobile sidebar is open. | Sidebar closes and the toggle reports collapsed. | Jest |
| ADM-022 | Navigation | Open the insights menu and then the account menu. | Only the most recently opened header menu remains open. | Jest |
| ADM-023 | Navigation | Press Escape while a header menu is open. | Menu closes and keyboard focus returns to its summary control. | Jest |
| ADM-024 | Cases list | Open the cases list when no reports exist. | Empty-state message is shown without an error. | Laravel feature |
| ADM-025 | Cases list | Open the cases list with more than one page of reports. | Results are paginated and each row links to its matching case detail. | Laravel feature |
| ADM-026 | Cases list | Search by student name. | Matching reports are shown and unrelated reports are excluded. | Laravel feature |
| ADM-027 | Cases list | Search by student SR-Code. | Matching reports are shown. | Laravel feature |
| ADM-028 | Cases list | Search by guard name or violation name. | Reports matching either field are shown. | Laravel feature |
| ADM-029 | Cases list | Search for a value with no matching report. | Empty-state message is shown. | Laravel feature |
| ADM-030 | Cases list | Filter by report status. | Only reports with the selected status are shown. | Laravel feature |
| ADM-031 | Cases list | Filter by classification. | Only reports with the selected classification are shown. | Laravel feature |
| ADM-032 | Cases list | Combine pending, status, classification, month, or due filters. | Results satisfy all supplied filters and valid filters remain on the page links. | Laravel feature |
| ADM-033 | Cases list | Submit invalid month, status, classification, search type, or page values. | Invalid query values are rejected with validation errors. | Laravel feature |
| ADM-034 | Case details | Open an existing case. | Student, guard, incident, violation, status, and available action form correspond to the requested report. | Laravel feature |
| ADM-035 | Case details | Open a nonexistent numeric case ID. | A not-found response is returned. | Laravel feature |
| ADM-036 | Case details | Open a nonnumeric case ID. | Route returns not found. | Laravel feature |
| ADM-037 | Case details | Open a case containing markup in user-supplied text. | Text is HTML-escaped and does not execute as markup. | Laravel feature / browser |
| ADM-038 | Case actions | Mark an open case under review with notes. | Status, investigation notes, reviewer, and audit action are saved. | Laravel feature |
| ADM-039 | Case actions | Return an open case for clarification with notes. | Returned status, notes, and audit action are saved. | Laravel feature |
| ADM-040 | Case actions | Confirm an open case. | Case is confirmed, exactly one student record is created, and an audit action is saved. | Laravel feature |
| ADM-041 | Case actions | Dismiss an open case with a reason. | Case is dismissed with the decision reason and audit action; no student record is created. | Laravel feature |
| ADM-042 | Case actions | Try to update an already confirmed or dismissed case. | Closed case is rejected and no additional record or action is created. | Laravel feature |
| ADM-043 | Case actions | Send an unknown action or extra fields attempting to change report ownership/classification. | Invalid actions are rejected and protected report fields remain unchanged. | Laravel feature |
| ADM-044 | Case actions | Submit a second mutation while the case lock is held. | Request is rejected as a conflict and no duplicate action is applied. | Laravel feature |
| ADM-045 | Meeting notice | Select a non-notice review action. | Meeting date field is disabled and not required. | Jest |
| ADM-046 | Meeting notice | Select the notice action. | Meeting date field is enabled and required. | Jest |
| ADM-047 | Meeting notice | Schedule a notice without a date, with an invalid date, or with a past date. | Validation error is shown; no email is sent and the case is not scheduled. | Laravel feature |
| ADM-048 | Meeting notice | Schedule a valid future meeting with mail faked. | Student SR-Code email and reporting guard email are sent with a PDF notice, and delivery records are saved. | Laravel feature |
| ADM-049 | Meeting notice | Retry a partially failed notice or repeat an already processed schedule. | Only failed recipients are retried; unchanged fully processed notices are not resent. | Laravel feature |
| ADM-050 | Shared UI and security | Dismiss a flash notification, verify private-response security headers, and submit a mutation without CSRF. | Notification is removed; private responses have expected headers; missing CSRF token is rejected. | Jest + Laravel feature |

## Current automated coverage

The Laravel feature suite currently reports 50 passing tests and covers authentication, authorization, dashboards, report intake, case filtering and actions, meeting notices, and security. Jest now has 50 passing browser-interaction tests split into five module suites under `tests/js/admin/`: dashboard, navigation, incident intake, case actions, and notifications. These UI checks exercise `resources/js/app.js` with DOM fixtures; they do not replace the Laravel feature cases or map one-to-one to every ADM ID. Run `php artisan test --compact` for Laravel route and database behavior, and `npm.cmd test -- --runInBand` for the 50 Jest checks. Students, categories, analytics, audit, and settings are server-rendered pages, so their route/data behavior is checked by Laravel feature tests. Visual layout checks still require the browser suite.
