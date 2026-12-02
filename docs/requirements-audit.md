# Functional Requirements Audit

This audit records behavior observed in the static browser prototype. Features are local simulations, not production services. The available UML screenshots do not define every business rule, so sample workflow choices are labeled and must not be treated as authoritative policy.

## Roles and access

| Requirement | Implementation | Evidence / limitation |
|---|---|---|
| Client and BPO Organization have distinct workspaces | Separate dashboards, navigation, and available actions | Verified in browser |
| Clients see only their own project records | Project lists and project detail actions are filtered by active client ID | Registered a second Client with zero projects; returned to the sample Client and verified its own project list |
| BPO sees incoming client requests | Pending requests are available in the BPO request queue | Verified a submitted request appeared in Requests |
| BPO can accept or decline requests | Acceptance assigns the project to the active BPO; decline records the BPO decision | Accept and decline paths browser-tested |
| Authentication and role separation are secure | Not provided | Demo username/password values are stored locally. JavaScript/localStorage checks are not authorization controls |

## Connected project workflow

The browser-tested path is: Client submits a request → BPO accepts → assigned BPO updates progress → BPO submits a final product → Client requests a revision → BPO updates and resubmits a revised product → Client approves → Client simulates Card/Cash payment → BPO updates shipment through Preparing, In transit, and Delivered → project becomes Completed → Client rates and leaves feedback.

Payment and shipment are demonstration simulations only. A sample amount is used; there is no contract, invoicing, provider integration, or transfer of money. Shipment status is entered manually; there is no carrier integration. Quality approval and revision criteria are not source-defined. Exact payment-failure/dispute behavior, ownership/approval rules, and rating policies remain unresolved.

## Requirement checklist

| Requirement | Current behavior | Status / limits |
|---|---|---|
| Registration and login | Separate local sample accounts; role-specific username/password check; registration creates a separate project workspace | Simulated; not secure |
| Logout | Sets local signed-in state false and requires login modal before navigation resumes | Simulated |
| Change password | Verifies current sample password and updates local sample credential | Simulated; never use real credentials |
| Profile editing | Validates required fields/email, updates account and project display names | Implemented locally |
| Search users/organizations | Searches sample BPO directory by organization, category, and description | Implemented |
| Search projects | Searches visible project data; global search opens and filters Projects | Implemented |
| Category and rating filters | Filters organization directory and incoming requests | Implemented |
| Current deals | Displayed on organization profile | Implemented sample data |
| Request submission | Validates required fields and rejects past due dates; associates request with active Client | Implemented locally |
| Accept/decline request | BPO decision is recorded; accepted/declined project remains visible to its Client and deciding BPO | Implemented locally |
| Project details and updates | Details include status, quality, payment, shipment, tracking, progress, documents, and history | Implemented locally |
| Progress tracking | Assigned BPO updates percentage and activity history | Implemented locally |
| Contact/messages | Project-specific message history is shared between the two role views in this browser | Simulated; no live messaging |
| Document selection and download | A selected file up to 1 MB is saved as a local data URL against an explicitly selected visible project; sample files download as text representations | Browser-only; no remote storage; localStorage capacity limits apply |
| Final product upload | Assigned BPO selects a file or records sample metadata after reaching 100% progress | Browser-only; selected file limited to 1 MB |
| Quality review and revisions | Client can approve/request revision only when a final product is in review; BPO must upload a revised product before resubmission | Demonstration policy, not UML-defined criteria |
| Card/Cash payment | Client can simulate success or failure after quality approval; local payment record and project status update | Simulation only; no real charge |
| Shipment | Assigned BPO advances paid project through Preparing → In transit → Delivered; tracking is generated locally | Simulation only; no carrier service |
| Rating and feedback | Client can rate a completed project once; BPO can view submitted feedback | Implemented locally |
| Help and support | Troubleshooting and reset controls; no live support request | Implemented as prototype information |
| GitHub Pages compatibility | Static HTML/CSS/Vanilla JS and browser localStorage | No server-side persistence or access control |

## Remaining source and production questions

- UML Diagram 1 remains missing; available screenshots do not supply a formal use-case diagram or explicit include/extend relationships.
- Confirm actual payment amount, payment-failure retry/refund/dispute rules, and whether payment precedes shipment.
- Confirm the quality criteria, number of revision rounds, and final approval owner.
- Confirm whether shipment applies to all project types, and who updates delivery confirmation.
- Confirm rating direction, timing, eligibility, and whether ratings are editable.
- Define secure account, team, document-approval, and project-authorization services before production use.
