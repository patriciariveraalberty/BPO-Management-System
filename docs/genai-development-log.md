# GenAI Development Log Template

This file records representative Copilot-assisted development only after the team reviews and verifies the prompts and changes. It must not contain invented test results.

| Prompt and purpose | Copilot-generated change | Human review/correction | Actual verification |
|---|---|---|---|
| “Create a static HTML/CSS/JavaScript BPO workspace foundation with a Handoff-inspired sidebar, dashboard, responsive layout, and no framework.” | Copilot created `index.html`, `css/styles.css`, shared navigation markup, and the initial view structure. | Reviewed script/style paths, removed framework assumptions, and kept assets local. | JavaScript syntax checked and the page/assets were served successfully through the local Node HTTP server. |
| “Implement connected two-role project discovery and request workflows using localStorage, including search, validation, acceptance, decline, and project status updates.” | Copilot created `js/data.js`, `js/storage.js`, `js/navigation.js`, and SPA render/action logic. | Reviewed role visibility and project filtering; replaced invalid request/document filter methods found during browser testing. | Browser automation confirmed BPO role switching, pending-request display, and acceptance reducing pending count to zero. |
| “Add quality, payment, shipment, document, message, profile, and rating workflows with clear simulation labels and validation.” | Copilot added modal workflows, local messages, browser file metadata, quality states, Card/Cash simulation, shipment states, and ratings. | Reviewed that no real credential/payment claims or fields were added and preserved unresolved interview policies as limitations. | HTTP and desktop/mobile browser checks passed; full manual workflow testing remains in the test/limitation notes. |

Do not mark a prompt or verification complete until the team member has actually reviewed and tested the relevant behavior.
