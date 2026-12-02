# Test and Limitation Notes

Only checks listed as executed below are reported as passed. Browser checks ran against the local static preview at `http://localhost:8000/` on 2026-12-02.

## Executed checks

| ID | Scenario | Test performed | Actual result | Status |
|---|---|---|---|---|
| SYNTAX-01 | JavaScript parsing | Ran `node --check` on `js/app.js`, `js/data.js`, `js/storage.js`, and `js/navigation.js` | All four files parsed successfully | Pass |
| BROWSER-01 | Static app startup | Opened local preview in browser | Page title, role navigation, dashboard, and sample project records rendered | Pass |
| ROLE-01 | Role-specific workspace | Switched between Client and BPO using demo login | Client shows Discover and hides Requests; BPO shows Requests and hides Discover; dashboards/actions differ | Pass |
| ACCOUNT-01 | Separate Client project scope | Registered a second Client, checked its empty project view, then logged into the sample Client | New account showed zero projects; sample Client showed its own five test-time projects | Pass |
| REQUEST-01 | Request validation and submission | Submitted an empty request, then a valid request with a future due date | Empty request was rejected with feedback; valid request was stored against the active Client | Pass |
| FLOW-01 | Request decision and progress | BPO reviewed and accepted the submitted request, then set progress to 100% with an activity note | Pending count decreased; assigned project status/progress/history updated in localStorage | Pass |
| FLOW-02 | Final product and quality revision | BPO submitted a sample final record; Client requested revision; BPO updated progress and submitted a revised record; Client approved | Each role saw shared status; final approval changed status to Awaiting payment | Pass |
| QUALITY-01 | Revision gating | Requested revision on a project and opened BPO quality view before uploading a new product | Resubmission button was absent and the UI required a revised final product | Pass |
| PAYMENT-01 | Failed and successful payment | Simulated failed Card payment followed by successful Cash payment | Failure recorded as Failed/Payment failed; retry recorded Paid/Awaiting shipment | Pass |
| SHIPMENT-01 | Shipment progression | BPO advanced a paid project through Preparing, In transit, and Delivered | Each state and tracking reference updated; delivery set project to Completed | Pass |
| RATING-01 | Completion rating | Client submitted a five-star rating and feedback on the delivered project | Rating and feedback were saved to the shared project record | Pass |
| DECLINE-01 | Decline request | BPO declined a pending sample request | Declined status and deciding BPO were recorded; Client could see the resulting status | Pass |
| MESSAGE-01 | Cross-role messages | Client sent a project message; BPO opened the same conversation | The new message appeared in the BPO view as a received message | Pass |
| SEARCH-01 | Global project search | Entered a project name in global search | Projects view opened and filtered to the matching record | Pass |
| FILTER-01 | Organization category/rating filters | Selected rating 4.9+, then Bookkeeping | Two 4.9+ organizations and one matching Bookkeeping organization appeared | Pass |
| DEAL-01 | Current deal | Opened Harbor BPO profile | Sample current deal was visible | Pass |
| PROFILE-01 | Profile edit and password change | Edited the sample profile; changed password; tried old then new credential after logout | Profile updated; old password was rejected; new password authenticated | Pass |
| AUTH-01 | Logout and login | Signed out and attempted login | Workspace remained blocked after invalid login and reopened after valid sample credentials | Pass |
| DOCUMENT-01 | Selected file association/storage | Selected a local text fixture after choosing a project | File metadata and content data URL were saved to the chosen project; decoded stored content matched the fixture | Pass |
| DOCUMENT-02 | Download action | Clicked Download for the selected file | App showed its download confirmation; browser automation did not emit a download event, so the actual saved-file result was not verified | Partial; manual review needed |
| FILTER-02 | Form/list interaction runtime errors | Repeated new-request category selection, blank submission, organization filters, and role navigation while capturing page errors | No page errors occurred after fixing the hidden-view filter handler | Pass |
| RESET-01 | Reset sample data | Used Help & support → Reset demonstration data and accepted confirmation | UI returned to the default Client and four seeded projects; localStorage contains the reset sample state with zero registered accounts | Pass |
| MOBILE-01 | Responsive layout | Set viewport to 390 × 844px and opened Projects/Discover using the mobile menu | `scrollWidth` was 390px, matching viewport width; mobile navigation and rating filters rendered | Pass |
| DOCUMENT-ASSET-01 | Genuine sample downloads | Retrieved PDF/XLSX/DOCX over HTTP into an isolated temporary folder; checked extensions, SHA-256 against source assets, PDF header/xref, and OpenXML packages; opened XLSX in Excel and DOCX in Word | All three returned HTTP 200 with matching bytes; Excel opened the workbook and Word opened the document; PDF header/xref validated and its URL loaded in the browser PDF viewer | Pass |
| DOCUMENT-UI-01 | Sample download controls | Clicked the PDF, XLSX, and DOCX sample Download controls | Each control reported “Sample document downloaded.”; integrated browser automation did not expose a native download event | Partial; verify the browser's saved-file behavior manually |
| REQUEST-ATTACH-01 | Request attachment | Submitted a synthetic TXT attachment with a new Client request; inspected the BPO queue/detail and Client Documents; clicked its Download control | Filename and TXT type appeared for BPO and Client; file was associated with the project and kept as browser-local data; selected-file download confirmation appeared | Pass |
| ROLE-02 | Shared role workflow | Client submitted the attachment request; BPO reviewed and accepted it, then updated progress to 35%; switched back to Client | BPO had a distinct operations dashboard and incoming queue; the same assigned project, status, progress, and attachment appeared in Client views | Pass |
| QUALITY-SEED-01 | Pending quality sample | Reset demonstration data and opened Client → Quality | Monthly bookkeeping appeared with “Pending review” without creating a project | Pass |
| BRAND-01 | Product identity | Reloaded the app and inspected browser title and sidebar accessible name | Both identify BPO Management System; existing workspace layout remains intact | Pass |

## Manual review and remaining limitations

- Verify native browser save behavior and suggested filenames for the UI Download controls; file integrity, HTTP retrieval, and Excel/Word opening were checked, but the integrated browser did not expose a download event.
- Test behavior when the 1 MB per-file cap or browser `localStorage` capacity is exceeded.
- Test GitHub Pages deployment and persistence in the target browsers.
- Test keyboard-only/accessibility behavior.
- Authentication, account data, role filtering, and all project records are local browser demonstrations, not secure identity or authorization controls.
- Payment amounts, quality criteria, revision count, payment failures, shipment ownership, and rating policies need confirmation from the authoritative project sources.
- UML Diagram 1 remains missing; no formal include/extend relationship has been inferred.
