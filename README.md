# BPO Management System

## Purpose
This static browser prototype demonstrates a Business Process Outsourcing management workflow for:

- **Client**
- **BPO Organization**

It is based on the available UML diagrams, Group 13 interview requirements, and the paired Handoff prototype. The product branding is BPO Management System; the prototype decision record explains the retained design continuity.

## Main features
- Distinct Client portfolio and BPO operations dashboards
- Project lifecycle milestones and project-history timeline
- Demonstration registration and login
- Separate Client and BPO account workspaces with role-specific project visibility
- Profile editing and password-change demonstration
- Organization discovery, category filtering, rating filtering, and current-deal display
- Searchable project requests
- Request acceptance and decline
- Project details and progress updates
- Local project messages
- Project-specific document selection (up to 1 MB) and browser downloads
- Optional request attachments, stored as browser-local demonstration data
- Genuine static PDF, XLSX, and DOCX sample downloads in `assets/sample-documents/`
- Final-product submission
- Quality approval and revision states
- Simulated Card and Cash payments
- Simulated shipment status and tracking
- Client product ratings and feedback

## Using the application
1. Open `index.html` through a local static server or through GitHub Pages.
2. Sign in with a sample account. The initial accounts are `jordan` / `demo123` (Client) and `sophie` / `demo123` (BPO Organization). Do not use a real password.
3. Use the role switcher to select the other role.
4. The Client can submit requests, browse organizations, review only that account's projects, messages, documents, payment, quality, and ratings.
5. The BPO Organization can review incoming requests, accept or decline them, update assigned projects, submit final products, and update shipment demonstrations.

## Sample data
The application starts with sample clients, organizations, projects, documents, messages, quality states, payments, and shipments. Changes are saved to `localStorage` in the current browser.

Use **Help & support → Reset demonstration data** to restore the original sample state.

## Simulated functionality
The following are demonstrations only:
- Authentication, registration, and password changes
- Shared state between demonstration roles in the same browser
- Real-time messages
- Remote document storage and uploads
- Payment processing
- Shipping and tracking
- Notifications
- Server-side database operations

No real password, credit-card, bank, shipping, or personal data should be entered. Sample usernames and passwords are stored in this browser's `localStorage` and are not secure authentication credentials.

## Known limitations
- Data is browser-specific and is not shared across devices or users. Role/project filtering is a demonstration behavior, not server-side authorization.
- Request attachments and selected project files up to 1 MB are stored locally in browser storage as data URLs; they are not remotely uploaded. Local storage capacity may limit repeated uploads. The provided PDF, XLSX, and DOCX samples are actual static files.
- Authentication and password changes are not secure and must not be used for real accounts.
- Payment and shipment integrations are not live.
- Payment amounts and the card/cash outcomes are samples. Exact pricing, payment-failure handling, and business rules remain unresolved in the source materials.
- UML Diagram 1 was not found.
- A formal UML use-case diagram and include/extend stereotypes were not available.
- Card and Cash are included as preliminary payment options, but their detailed UML relationships were not confirmed.
- The interview's unresolved dispute, failed-fund, and quality-policy issues are documented rather than invented.

See `docs/requirements-audit.md` for an honest requirement-by-requirement audit.

## Deployment
GitHub Pages deployment URL: https://patriciariveraalberty.github.io/BPO-Management-System/
Repository URL: https://github.com/patriciariveraalberty/BPO-Management-System


The project uses only `index.html`, CSS, JavaScript, and local assets. No backend or framework is required.

## Local preview
From the project root:

```powershell
python3 -m http.server 8000
```

Then open `http://localhost:8000/`.
