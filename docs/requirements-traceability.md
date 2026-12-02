# Requirements Traceability Map

Statuses: **Implemented**, **Simulated**, **Deferred**, **Outside scope**.

| Source | Role | Feature | Status | Test evidence |
|---|---|---|---|---|
| UML: Registration | Both | Registration demonstration | Implemented | Registration form validation and local role assignment |
| UML: Login, Logout | Both | Demo login/logout access | Simulated | Role-switch form and sign-out access |
| UML: Profile, Edit Profile | Both | Profile view/edit form | Implemented | Required fields and visible profile update |
| UML: Change Password | Both | Password-change demonstration | Simulated | Validation and no credential persistence |
| UML: Search Users | Both | Organization discovery | Implemented | Search, category, and rating controls |
| UML: Search Projects | Both | Project search | Implemented | Project name/category/status search |
| UML: Filter by Category | Both | Category filters | Implemented | Organization and request category filters |
| UML: Filter by Rating | Client | Rating range filter | Implemented | 4.8/4.9 organization filters |
| UML: Current Deals | Client | Organization deal display | Implemented | Organization profile deals |
| UML: Upload Request | Client | Request form | Implemented | Required fields and due-date validation |
| UML: Accept Request | BPO | Request acceptance | Implemented | Status changes to In progress |
| UML: Decline Request | BPO | Request decline | Implemented | Status changes to Declined |
| UML: View Project Details | Both | Project detail modal | Implemented | Project, due date, restrictions, documents |
| UML: Update Project | BPO | Progress update | Implemented | Percentage and activity note |
| UML: Track Progress | Both | Progress track and project state | Implemented | Visible progress percentage |
| UML: Download Files | Both | Browser-generated sample download | Implemented | Generates a demonstration text download |
| UML: Upload Final Product | BPO | Final-product form | Implemented | File metadata and quality submission |
| UML: Quality Check | Both | Quality states and controls | Implemented | Approve/revise/resubmit behavior |
| UML: Payment | Both | Payment history and processing | Simulated | Card/Cash selection and success/failure |
| UML: Shipment | Both | Shipment status/tracking | Simulated | Preparing/In transit/Delivered states |
| UML: Rating | Client | Star rating and feedback | Implemented | Completed project rating update |
| UML: Contact User | Both | Project conversation | Simulated | Local message list and send form |
| UML: Card | Both | Card payment option | Simulated | Preliminary option documented as not confirmed |
| UML: Cash | Both | Cash payment option | Simulated | Preliminary option documented as not confirmed |
| UML: Logout | Both | Return to demo login | Implemented | Sign-out opens demonstration access |
| FR-01 | Both | Login/profile editing | Implemented/Simulated | Role access and profile form |
| FR-02 | Client/BPO | Project request/search | Implemented | Request submission and BPO request view |
| FR-03 | Both | Project document upload/list | Implemented/Simulated | Browser file selection and sample records |
| FR-04 | Client | Progress/details/modifications | Implemented | Project detail and progress/message views |
| FR-05 | BPO | Final-product upload | Implemented | Final-product form |
| FR-06 | Both | Payment/shipment | Simulated | Labeled payment and shipment dialogs |
| FR-07 | Client | Final-product rating | Implemented | Star rating and feedback |
| NFR-01 | Both | Persistent browser workspace | Simulated | localStorage persistence |
| NFR-02 | Client | Visible-project filtering | Implemented | Client sees only client-1 projects |
| NFR-03 | Both | Help/support view | Implemented | Troubleshooting and reset controls |
| DR-01 | Both | Project document grouping | Implemented/Simulated | Document/project associations |
| DR-02 | Both | Account isolation | Simulated | Role/project filtering |
| DR-03 | BPO | Searchable requests | Implemented | Pending request search/filter |
| DR-04 | Both | Payment records | Simulated | Payment history data |
| SR-01/02/04 | Both | Role/account/privacy presentation | Simulated | Demo role controls and project filtering |
| SR-03 | BPO/client | Access-approval policy | Deferred | Not secure server-side; policy documented |
| IR-01 | Both | PDF/Microsoft file selection | Implemented/Simulated | Browser file input and metadata |
| BR-01 | Both | Internet requirement notice | Implemented | README and demonstration banner |
| BR-02/03/04 | Both | Privacy/registration/access policies | Simulated | README and interface limitation notices |
| UML Diagram 1 | — | Additional scope | Deferred | Diagram missing from supplied folder |

## UML source limitation
No formal include or extend stereotypes were found in the available screenshots. No UML relationship has been added to the implementation based solely on typical system behavior.
