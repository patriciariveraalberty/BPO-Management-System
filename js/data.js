const DEMO_ACCOUNTS = {
  client: {
    id:"client-1", demoUsername:"jordan", demoPassword:"demo123", name:"Jordan Davis", company:"Acme Studio", email:"jordan@example.com",
    role:"Client", initials:"JD"
  },
  bpo: {
    id:"bpo-1", demoUsername:"sophie", demoPassword:"demo123", name:"Sophie Chen", company:"Harbor BPO", email:"sophie@harbor.example",
    role:"BPO Organization", initials:"SC"
  }
};

const SAMPLE_ORGANIZATIONS = [
  {id:"bpo-1",name:"Harbor BPO",initials:"HB",category:"Bookkeeping",rating:4.9,reviews:128,location:"Manila",specialists:28,price:"From $18/hour",deal:"10% first-project discount",description:"Detail-focused bookkeeping and document-processing support."},
  {id:"bpo-2",name:"Northstar Operations",initials:"NO",category:"Customer support",rating:4.8,reviews:96,location:"Cebu City",specialists:42,price:"From $22/hour",deal:"First 20 hours at a sample rate",description:"Flexible customer support and operations teams."},
  {id:"bpo-3",name:"Paperless Co.",initials:"PC",category:"Document processing",rating:4.9,reviews:74,location:"Kuala Lumpur",specialists:19,price:"From $20/hour",deal:"Free document intake consultation",description:"Secure, accurate back-office document processing."},
  {id:"bpo-4",name:"Sunward Fulfillment",initials:"SF",category:"Data entry",rating:4.7,reviews:52,location:"Davao",specialists:35,price:"From $16/hour",deal:"Volume data-entry package",description:"Friendly teams for recurring data-entry work."}
];

const INITIAL_DATA = {
  version:1,
  role:"client",
  signedIn:true,
  accounts:DEMO_ACCOUNTS,
  organizations:SAMPLE_ORGANIZATIONS,
  projects:[
    {id:"PRJ-001",name:"Q3 expense report",clientId:"client-1",client:"Acme Studio",bpoId:"bpo-1",bpo:"Harbor BPO",category:"Document processing",description:"Prepare and review a Q3 expense report from submitted receipts.",dueDate:"2026-12-20",restrictions:"Keep travel and accommodation totals separate.",status:"Revision requested",progress:72,quality:"Revision requested",paymentStatus:"Unpaid",paymentMethod:"",shipmentStatus:"Not started",tracking:"",rating:null,feedback:"",modified:false,
      documents:[{name:"Q3-expenses.xlsx",type:"XLSX",size:"2.4 MB",owner:"Client"}],
      finalDocuments:[{name:"Q3-expense-draft.pdf",type:"PDF",size:"1.1 MB",owner:"Harbor BPO"}],
      history:["Project request created","Harbor BPO accepted the request","Draft uploaded","Revision requested","Progress updated to 72%"]},
    {id:"PRJ-002",name:"Monthly bookkeeping",clientId:"client-1",client:"Acme Studio",bpoId:"bpo-1",bpo:"Harbor BPO",category:"Bookkeeping",description:"Reconcile the monthly operating accounts.",dueDate:"2026-12-23",restrictions:"Flag transactions that require client approval.",status:"In review",progress:100,quality:"Pending review",paymentStatus:"Unpaid",paymentMethod:"",shipmentStatus:"Not started",tracking:"",rating:null,feedback:"",modified:false,
      documents:[{name:"October-ledger.xlsx",type:"XLSX",size:"3.1 MB",owner:"Client"}],
      finalDocuments:[{name:"Monthly-bookkeeping-draft.pdf",type:"PDF",size:"860 KB",owner:"Harbor BPO"}],
      history:["Project request created","Harbor BPO accepted the request","Final product submitted","Quality check pending"]},
    {id:"PRJ-003",name:"Invoice processing",clientId:"client-1",client:"Acme Studio",bpoId:"bpo-1",bpo:"Harbor BPO",category:"Document processing",description:"Validate and classify October invoices.",dueDate:"2026-12-18",restrictions:"No accounting adjustments without written approval.",status:"Completed",progress:100,quality:"Approved",paymentStatus:"Paid",paymentMethod:"Card",shipmentStatus:"Delivered",tracking:"SIM-HB-2048",rating:5,feedback:"Accurate, organized, and easy to review.",modified:false,
      documents:[{name:"Invoice-brief.docx",type:"DOCX",size:"620 KB",owner:"Client"}],
      finalDocuments:[{name:"Processed-invoices.xlsx",type:"XLSX",size:"1.8 MB",owner:"Harbor BPO"}],
      history:["Project request created","Harbor BPO accepted the request","Quality check approved","Payment recorded","Shipment delivered","Rating submitted"]},
    {id:"REQ-001",name:"Customer support — November",clientId:"client-1",client:"Acme Studio",bpoId:"",bpo:"",category:"Customer support",description:"Provide weekday first-line customer support.",dueDate:"2026-12-28",restrictions:"Escalate billing issues to the Acme team.",status:"Pending",progress:0,quality:"Not started",paymentStatus:"Unpaid",paymentMethod:"",shipmentStatus:"Not applicable",tracking:"",rating:null,feedback:"",modified:false,
      documents:[{name:"Support-guide.pdf",type:"PDF",size:"740 KB",owner:"Client"}],finalDocuments:[],history:["Project request submitted"]}
  ],
  messages:{
    "PRJ-001":[
      {sender:"Sophie Chen",text:"The first draft is uploaded. The travel-expense section has been highlighted for review.",mine:false,time:"10:32 AM"},
      {sender:"Jordan Davis",text:"Please verify the second week of September and add a note.",mine:true,time:"10:41 AM"},
      {sender:"Sophie Chen",text:"I will review the receipts and update the draft.",mine:false,time:"10:44 AM"}
    ],
    "PRJ-002":[
      {sender:"Sophie Chen",text:"The monthly draft is ready for quality review.",mine:false,time:"9:18 AM"}
    ],
    "REQ-001":[
      {sender:"Jordan Davis",text:"This request is waiting for a BPO organization to accept it.",mine:true,time:"Yesterday"}
    ],
    "PRJ-003":[
      {sender:"Sophie Chen",text:"Invoice processing is complete and delivered.",mine:false,time:"Yesterday"}
    ]
  },
  payments:[
    {id:"PAY-001",projectId:"PRJ-003",project:"Invoice processing",amount:"640.00",method:"Card",status:"Paid",date:"2026-10-18"},
    {id:"PAY-002",projectId:"PRJ-001",project:"Q3 expense report",amount:"840.00",method:"",status:"Unpaid",date:""}
  ],
  shipments:[
    {id:"SHIP-001",projectId:"PRJ-003",project:"Invoice processing",status:"Delivered",tracking:"SIM-HB-2048",carrier:"Handoff Sample Carrier",note:"Delivered to Acme Studio sample address"}
  ],
  uploadedDocuments:[]
};
