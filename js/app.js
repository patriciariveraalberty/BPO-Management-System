let state=Storage.load();
let activeView="overview";
let currentConversation=null;
let selectedRating=0;
const selectedFiles=new Map();
const SAMPLE_DOCUMENT_ASSETS={
  pdf:"assets/sample-documents/sample-project-document.pdf",
  xlsx:"assets/sample-documents/sample-workbook.xlsx",
  docx:"assets/sample-documents/sample-word-document.docx"
};
if(typeof state.signedIn!=="boolean") state.signedIn=true;
if(state.accounts.client.demoUsername==null) state.accounts.client.demoUsername="jordan";
if(state.accounts.bpo.demoUsername==null) state.accounts.bpo.demoUsername="sophie";
if(state.accounts.client.demoPassword==null) state.accounts.client.demoPassword="demo123";
if(state.accounts.bpo.demoPassword==null) state.accounts.bpo.demoPassword="demo123";
if(!Array.isArray(state.uploadedDocuments)) state.uploadedDocuments=[];
if(!Array.isArray(state.payments)) state.payments=[];
if(!Array.isArray(state.shipments)) state.shipments=[];
if(!Array.isArray(state.registeredAccounts)) state.registeredAccounts=[];

const $=(selector,root=document)=>root.querySelector(selector);
const $$=(selector,root=document)=>[...root.querySelectorAll(selector)];

function escapeHtml(value){
  return String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
function signOut(){
  state.signedIn=false;
  save();
  openDemoLogin();
}
function initials(name){return name.split(/\s+/).map(part=>part[0]).slice(0,2).join("").toUpperCase();}
function save(){
  const saved=Storage.save(state);
  if(!saved)setTimeout(()=>toast("Changes could not be saved in this browser."),0);
  return saved;
}
function toast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2800);}
function account(){
  const active=state.registeredAccounts.find(user=>user.id===state.activeAccountId);
  return active&&active.roleKey===state.role?active:state.accounts[state.role]||state.accounts.client;
}
function currentClientId(){return account().id;}
function currentBpoId(){return account().id;}
function hasProjectAccess(project){
  if(!project)return false;
  return state.role==="client"
    ?project.clientId===currentClientId()
    :project.status==="Pending"||project.bpoId===currentBpoId();
}
function visibleProjects(){
  if(state.role==="client") return state.projects.filter(p=>p.clientId===currentClientId());
  return state.projects.filter(p=>p.bpoId===currentBpoId()||p.status==="Pending");
}
function projectById(id){return state.projects.find(p=>p.id===id);}
function statusClass(status){return String(status).toLowerCase().replace(/\s+/g,"-");}
function readFileAsDataUrl(file){
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(reader.result);
    reader.onerror=()=>reject(reader.error||new Error("The selected file could not be read."));
    reader.readAsDataURL(file);
  });
}
function fileExtension(name){return String(name).split(".").pop().toLowerCase();}

function openModal(title,subtitle,content){
  $("#modal-title").textContent=title;
  $("#modal-subtitle").textContent=subtitle||"";
  $("#modal-content").innerHTML=content;
  $("#overlay").classList.add("open");
}
function closeModal(){
  if(!state.signedIn)return;
  $("#overlay").classList.remove("open");
}

function openView(viewName){
  if(!state.signedIn){openDemoLogin();return;}
  if(state.role==="client"&&viewName==="requests") viewName="overview";
  if(state.role==="bpo"&&viewName==="discover") viewName="overview";
  activeView=viewName;
  Navigation.open(viewName);
  renderAll();
  window.history.replaceState(null,"",`#${viewName}`);
}

function setRole(role){
  state.role=role;
  state.activeAccountId=state.accounts[role].id;
  state.signedIn=true;
  save();
  updateRoleUI();
  openView("overview");
  toast(`${role==="client"?"Client":"BPO Organization"} demonstration workspace active.`);
}

function updateRoleUI(){
  const user=account();
  document.body.dataset.role=state.role;
  $("#role-dot").textContent=user.role==="Client"?"C":"B";
  $("#role-label").textContent=user.role==="Client"?"Client workspace":"BPO workspace";
  $("#sidebar-avatar").textContent=initials(user.name);
  $("#sidebar-name").textContent=user.name;
  $("#sidebar-company").textContent=user.company;
  $("#discover-nav").hidden=state.role==="bpo";
  $("#requests-nav").hidden=state.role==="client";
  $("#project-count").textContent=visibleProjects().length;
  $("#request-count").textContent=state.projects.filter(p=>p.status==="Pending").length;
}

function renderAll(){
  renderOverview();
  renderProjects();
  renderDiscover();
  renderRequests();
  renderDocuments();
  renderMessages();
  renderPayments();
  renderQuality();
  renderProfile();
  renderSupport();
  updateRoleUI();
}

function renderOverview(){
  const projects=visibleProjects();
  if(state.role==="bpo") return renderBpoOverview(projects);
  return renderClientOverview(projects);
}

function renderClientOverview(projects){
  const pending=projects.filter(p=>p.status==="Pending");
  const active=projects.filter(p=>!["Pending","Declined","Completed"].includes(p.status));
  const actionNeeded=projects.filter(p=>p.quality==="Revision requested"||["In review","Awaiting payment","Payment failed"].includes(p.status));
  const deadlines=[...projects].filter(p=>p.status!=="Completed").sort((a,b)=>a.dueDate.localeCompare(b.dueDate)).slice(0,3);
  $("#view-overview").innerHTML=`
    <div class="page-head">
      <div><div class="eyebrow">Client command center · ${account().company}</div><h1>Project portfolio</h1><p class="subtitle">Track client commitments, decisions, and delivery obligations.</p></div>
      <button class="button-primary" type="button" data-action="new-request">New project request</button>
    </div>
    <div class="stats">
      <div class="stat-card"><div class="stat-label">Active engagements</div><div class="stat-value">${String(active.length).padStart(2,"0")}</div><div class="stat-foot">${pending.length} awaiting BPO decision</div></div>
      <div class="stat-card"><div class="stat-label">Needs my action</div><div class="stat-value">${String(actionNeeded.length).padStart(2,"0")}</div><div class="stat-foot">Review, revision, or payment</div></div>
      <div class="stat-card"><div class="stat-label">Upcoming deadlines</div><div class="stat-value">${String(deadlines.length).padStart(2,"0")}</div><div class="stat-foot">${deadlines[0]?.dueDate||"No deadline"} nearest due date</div></div>
      <div class="stat-card"><div class="stat-label">Completed delivery</div><div class="stat-value">${String(projects.filter(p=>p.status==="Completed").length).padStart(2,"0")}</div><div class="stat-foot">Finalized project records</div></div>
    </div>
    <div class="dashboard-grid">
      <section class="panel">
        <div class="panel-heading"><div><h2>Delivery map</h2><p>Projects grouped by current lifecycle state</p></div><button class="text-link" type="button" data-view="projects">Open portfolio</button></div>
        ${renderLifecycleMap(projects)}
      </section>
      <section class="panel">
        <div class="panel-heading"><div><h2>Actions required</h2><p>Items needing client attention</p></div></div>
        ${actionNeeded.length?actionNeeded.map(p=>`<button class="project-open project-row" type="button" data-project-id="${p.id}" style="width:100%;border:0;background:white;text-align:left"><span class="project-main"><span class="project-icon">${p.quality==="Revision requested"?"QC":"$"}</span><span class="project-copy"><strong>${escapeHtml(p.name)}</strong><span>${escapeHtml(p.quality==="Revision requested"?"Quality revision":p.status==="In review"?"Final product ready":"Payment due")}</span></span></span><span class="project-side"><span class="pill review">Action</span></span></button>`).join(""):`<div class="empty-state">No client actions are pending.</div>`}
      </section>
    </div>`;
}

function renderBpoOverview(projects){
  const requests=projects.filter(p=>p.status==="Pending");
  const active=projects.filter(p=>["In progress","Awaiting client information","Revision requested","Awaiting shipment","Shipment in progress"].includes(p.status));
  const quality=projects.filter(p=>p.status==="In review"||p.quality==="Pending review");
  const deadlines=[...projects].filter(p=>p.status!=="Completed").sort((a,b)=>a.dueDate.localeCompare(b.dueDate)).slice(0,5);
  $("#view-overview").innerHTML=`
    <div class="page-head">
      <div><div class="eyebrow">BPO operations center · ${account().company}</div><h1>Work operations</h1><p class="subtitle">Manage inbound work, production capacity, quality, and delivery.</p></div>
      <button class="button-primary" type="button" data-action="open-requests">Review incoming requests</button>
    </div>
    <div class="stats">
      <div class="stat-card"><div class="stat-label">Awaiting decision</div><div class="stat-value">${String(requests.length).padStart(2,"0")}</div><div class="stat-foot">Incoming project requests</div></div>
      <div class="stat-card"><div class="stat-label">Active production</div><div class="stat-value">${String(active.length).padStart(2,"0")}</div><div class="stat-foot">${quality.length} in quality review</div></div>
      <div class="stat-card"><div class="stat-label">Deadline watch</div><div class="stat-value">${String(deadlines.filter(p=>{const days=(new Date(`${p.dueDate}T00:00:00`)-new Date())/86400000;return days>=0&&days<=30;}).length).padStart(2,"0")}</div><div class="stat-foot">Next 30-day demonstration window</div></div>
      <div class="stat-card"><div class="stat-label">Organization rating</div><div class="stat-value">${projects.find(p=>p.rating)?.rating||"—"} / 5</div><div class="stat-foot">Visible client feedback</div></div>
    </div>
    <div class="dashboard-grid">
      <section class="panel">
        <div class="panel-heading"><div><h2>Operations queue</h2><p>Prioritized by decision, quality, and deadline</p></div><button class="text-link" type="button" data-view="requests">Open request queue</button></div>
        ${renderBpoQueue(requests,quality,active)}
      </section>
      <section class="panel">
        <div class="panel-heading"><div><h2>Deadline register</h2><p>Current project commitments</p></div></div>
        ${deadlines.length?deadlines.map(p=>`<button class="project-open project-row" type="button" data-project-id="${p.id}" style="width:100%;border:0;background:white;text-align:left"><span class="project-main"><span class="project-icon">#</span><span class="project-copy"><strong>${escapeHtml(p.name)}</strong><span>${escapeHtml(p.client)} · ${p.progress}% complete</span></span></span><span class="project-side"><span class="pill ${statusClass(p.status)}">${escapeHtml(p.status)}</span><span class="stat-foot">${escapeHtml(p.dueDate)}</span></span></button>`).join(""):`<div class="empty-state">No deadlines in the current operations view.</div>`}
      </section>
    </div>`;
}

function renderLifecycleMap(projects){
  const groups=[
    ["Submitted",projects.filter(p=>p.status==="Pending")],
    ["In production",projects.filter(p=>["In progress","Awaiting client information","Revision requested"].includes(p.status))],
    ["Quality",projects.filter(p=>p.status==="In review")],
    ["Payment & shipment",projects.filter(p=>["Awaiting payment","Payment failed","Awaiting shipment","Shipment in progress"].includes(p.status))],
    ["Completed",projects.filter(p=>p.status==="Completed"||p.status==="Declined")]
  ];
  return `<div class="lifecycle-columns">${groups.map(([label,list])=>`<div class="lifecycle-column"><strong>${label} <span>${list.length}</span></strong>${list.slice(0,3).map(p=>`<button type="button" class="lifecycle-project project-open" data-project-id="${p.id}"><b>${escapeHtml(p.name)}</b><small>${escapeHtml(p.id)} · ${p.progress}%</small></button>`).join("")||`<span class="lifecycle-empty">No projects</span>`}</div>`).join("")}</div>`;
}
function renderBpoQueue(requests,quality,active){
  const rows=[...requests.map(p=>({...p,queue:"Decision"})),...quality.map(p=>({...p,queue:"Quality"})),...active.filter(p=>!quality.some(q=>q.id===p.id)).map(p=>({...p,queue:"Production"}))]
  .filter((p,index,list)=>list.findIndex(x=>x.id===p.id)===index).slice(0,6);
  return rows.length?rows.map(p=>`<button class="project-open project-row" type="button" data-project-id="${p.id}" style="width:100%;border:0;background:white;text-align:left"><span class="project-main"><span class="project-icon">${p.queue==="Decision"?"RQ":p.queue==="Quality"?"QC":"OP"}</span><span class="project-copy"><strong>${escapeHtml(p.name)}</strong><span>${escapeHtml(p.client)} · ${p.queue==="Decision"?escapeHtml(p.category):p.progress+"% complete"}</span></span></span><span class="project-side"><span class="pill ${p.queue==="Decision"?"pending":"review"}">${p.queue}</span><span class="stat-foot">${escapeHtml(p.dueDate)}</span></span></button>`).join(""):`<div class="empty-state">The operations queue is clear.</div>`;
}

function lifecycleStages(p){
  const stages=["Request submitted","BPO decision","In progress","Final product","Quality review","Payment & shipment","Completed"];
  let reached=0;
  if(p.status==="Pending") reached=0;
  else if(p.status==="Declined") reached=1;
  else if(p.status==="In progress"||p.status==="Awaiting client information"||p.status==="Revision requested") reached=2;
  else if(p.status==="In review") reached=4;
  else if(["Awaiting payment","Payment failed","Awaiting shipment","Shipment in progress"].includes(p.status)) reached=5;
  else if(p.status==="Completed") reached=6;
  else reached=3;
  return stages.map((stage,i)=>({stage,done:p.status==="Declined"?i<=reached:i<reached||i===reached&&p.status==="Completed",active:i===reached&&p.status!=="Completed"}));
}

function renderProjectRows(projects){
  if(!projects.length) return `<div class="empty-state">No projects are visible in this demonstration role.</div>`;
  return `<div class="project-list">${projects.map(p=>`
    <button class="project-row project-open" type="button" data-project-id="${p.id}" style="width:100%;border-left:0;border-right:0;border-bottom:0;background:white;text-align:left">
      <span class="project-main"><span class="project-icon">◆</span><span class="project-copy"><strong>${escapeHtml(p.name)}</strong><span>${escapeHtml(p.category)} · ${escapeHtml(p.status)}</span></span></span>
      <span class="project-side"><span class="pill ${statusClass(p.status)}">${escapeHtml(p.status)}</span><span class="stat-foot">${escapeHtml(p.dueDate)}</span></span>
    </button>`).join("")}</div>`;
}

function renderProjects(){
  $("#view-projects").innerHTML=`
    <div class="page-head"><div><div class="eyebrow">Your workspace</div><h1>Projects</h1><p class="subtitle">Every request, milestone, and delivery in one place.</p></div>
      ${state.role==="client"?`<button class="button-primary" type="button" data-action="new-request">+ New request</button>`:`<button class="button-primary" type="button" data-view="requests">Review requests</button>`}
    </div>
    <div class="toolbar">
      <input class="filter-input" id="project-filter" type="search" placeholder="Search projects">
      <select class="filter-select" id="project-status"><option value="all">All statuses</option><option>Pending</option><option>In progress</option><option>Awaiting client information</option><option>Revision requested</option><option>In review</option><option>Awaiting payment</option><option>Payment failed</option><option>Awaiting shipment</option><option>Shipment in progress</option><option>Completed</option><option>Declined</option></select>
    </div>
    <section class="panel" id="project-results"></section>`;
  filterProjects();
}
function filterProjects(){
  if(!$("#project-results"))return;
  const query=($("#project-filter")?.value||"").toLowerCase();
  const status=$("#project-status")?.value||"all";
  const projects=visibleProjects().filter(p=>
    (status==="all"||p.status===status)&&
    `${p.name} ${p.category} ${p.bpo} ${p.client}`.toLowerCase().includes(query));
  $("#project-results").innerHTML=projects.length?renderProjectRows(projects):`<div class="empty-state">No projects match this search.</div>`;
}

function renderDiscover(){
  $("#view-discover").innerHTML=`
    <div class="page-head"><div><div class="eyebrow">Find your people</div><h1>Discover BPO organizations</h1><p class="subtitle">Compare sample services, ratings, and current deals.</p></div></div>
    <div class="toolbar">
      <input class="filter-input" id="organization-filter" type="search" placeholder="Search organizations or services">
      <select class="filter-select" id="category-filter"><option value="all">All categories</option><option>Bookkeeping</option><option>Customer support</option><option>Document processing</option><option>Data entry</option></select>
      <select class="filter-select" id="rating-filter"><option value="0">All ratings</option><option value="4.8">4.8 and higher</option><option value="4.9">4.9 and higher</option></select>
    </div>
    <div class="view-results" id="organization-results"></div>`;
  filterOrganizations();
}
function filterOrganizations(){
  if(!$("#organization-results"))return;
  const query=($("#organization-filter")?.value||"").toLowerCase();
  const category=$("#category-filter")?.value||"all";
  const rating=Number($("#rating-filter")?.value||0);
  const organizations=state.organizations.filter(o=>
    (category==="all"||o.category===category)&&o.rating>=rating&&
    `${o.name} ${o.category} ${o.description}`.toLowerCase().includes(query));
  $("#organization-results").innerHTML=organizations.length?organizations.map(o=>`
    <article class="directory-card">
      <div class="directory-logo">${o.initials}</div>
      <div class="directory-copy"><strong>${escapeHtml(o.name)}</strong><p>${escapeHtml(o.description)}</p><div class="tag-row"><span class="tag">${escapeHtml(o.category)}</span><span class="tag">${escapeHtml(o.location)}</span><span class="tag">${o.specialists} specialists</span></div></div>
      <div class="directory-meta"><strong>★ ${o.rating}</strong><br>${o.reviews} reviews<br>${escapeHtml(o.price)}<br><button class="text-link organization-open" type="button" data-org-id="${o.id}">View profile</button></div>
    </article>`).join(""):`<div class="empty-state">No organizations match these filters.</div>`;
}

function renderRequests(){
  if(state.role==="client"){
    $("#view-requests").innerHTML=`<div class="empty-state">Project requests are managed only in the BPO Organization workspace.</div>`;
    return;
  }
  const requests=state.projects.filter(p=>p.status==="Pending");
  $("#view-requests").innerHTML=`
    <div class="page-head"><div><div class="eyebrow">Incoming work</div><h1>Project requests</h1><p class="subtitle">Review client requests and update their status.</p></div></div>
    <div class="toolbar"><input class="filter-input" id="request-filter" type="search" placeholder="Search requests"><select class="filter-select" id="request-category"><option value="all">All categories</option><option>Bookkeeping</option><option>Customer support</option><option>Document processing</option><option>Data entry</option></select></div>
    <div class="view-results" id="request-results"></div>`;
  filterRequests();
}
function filterRequests(){
  if(!$("#request-results"))return;
  const query=($("#request-filter")?.value||"").toLowerCase();
  const category=$("#request-category")?.value||"all";
  const requests=state.projects.filter(p=>p.status==="Pending"&&(category==="all"||p.category===category)&&`${p.name} ${p.description} ${p.client}`.toLowerCase().includes(query));
  $("#request-results").innerHTML=requests.length?requests.map(p=>`
    <article class="directory-card">
      <div class="directory-logo">${initials(p.client)}</div>
      <div class="directory-copy"><strong>${escapeHtml(p.name)}</strong><p>${escapeHtml(p.description)}</p><div class="tag-row"><span class="tag">${escapeHtml(p.category)}</span><span class="tag">Due ${escapeHtml(p.dueDate)}</span><span class="tag">${escapeHtml(p.restrictions)}</span>${(p.documents||[]).map(d=>`<span class="tag">Attachment: ${escapeHtml(d.name)} · ${escapeHtml(d.type||"FILE")}</span>`).join("")}</div></div>
      <div class="directory-meta"><span class="pill pending">Pending</span><br><button class="text-link" type="button" data-action="review-request" data-project-id="${p.id}">Review request</button></div>
    </article>`).join(""):`<div class="empty-state">No pending requests match these filters.</div>`;
}

function renderDocuments(){
  const projects=visibleProjects();
  $("#view-documents").innerHTML=`
    <div class="page-head"><div><div class="eyebrow">Project library</div><h1>Documents</h1><p class="subtitle">Sample records and browser-selected files for authorized projects.</p></div>
      <label class="button-primary" for="document-file">+ Upload document</label>
      <input id="document-file" type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.csv" hidden>
    </div>
    <div class="toolbar"><input class="filter-input" id="document-filter" type="search" placeholder="Search documents"><select class="filter-select" id="document-project"><option value="all">All visible projects (select a project to upload)</option>${projects.map(p=>`<option value="${p.id}">${escapeHtml(p.name)}</option>`).join("")}</select></div>
    <section class="panel" id="document-results"></section>`;
  filterDocuments();
}
function filterDocuments(){
  if(!$("#document-results"))return;
  const query=($("#document-filter")?.value||"").toLowerCase();
  const projectId=$("#document-project")?.value||"all";
  const rows=[];
  visibleProjects().filter(p=>projectId==="all"||p.id===projectId).forEach(p=>{
    (p.documents||[]).forEach(d=>rows.push({...d,projectId:p.id,project:p.name,source:"Project document"}));
    (p.finalDocuments||[]).forEach(d=>rows.push({...d,projectId:p.id,project:p.name,source:"Final product"}));
  });
  (state.uploadedDocuments||[]).forEach(d=>{if(projectId==="all"||d.projectId===projectId&&visibleProjects().some(p=>p.id===d.projectId)) rows.push(d);});
  const filtered=rows.filter(d=>`${d.name} ${d.project} ${d.source}`.toLowerCase().includes(query));
  $("#document-results").innerHTML=filtered.length?`<div class="table-wrap"><table class="data-table"><thead><tr><th>Document</th><th>Project</th><th>Source</th><th>Type</th><th>Action</th></tr></thead><tbody>${filtered.map(d=>`<tr><td><strong>${escapeHtml(d.name)}</strong></td><td>${escapeHtml(d.project)}</td><td>${escapeHtml(d.source||"Browser selection")}</td><td>${escapeHtml(d.type||"FILE")}</td><td><button class="text-link document-download" type="button" data-document-name="${escapeHtml(d.name)}" data-project-id="${d.projectId}">Download</button></td></tr>`).join("")}</tbody></table></div>`:`<div class="empty-state">No documents match this view.</div>`;
}

function renderMessages(){
  const projects=visibleProjects();
  if(!currentConversation||!projects.some(p=>p.id===currentConversation)) currentConversation=projects[0]?.id||null;
  $("#view-messages").innerHTML=`
    <div class="page-head"><div><div class="eyebrow">Always in the loop</div><h1>Messages</h1><p class="subtitle">Local demonstration messages for an assigned project.</p></div></div>
    <div class="messages-layout">
      <div class="conversation-list">${projects.map(p=>`<button class="conversation-row ${p.id===currentConversation?"selected":""}" type="button" data-conversation="${p.id}"><div class="avatar">${initials(p.bpo||p.client)}</div><span><strong>${escapeHtml(p.name)}</strong><small style="display:block;color:#9aa39d;font-size:9px;margin-top:3px">${escapeHtml(p.bpo||p.client||"No organization")}</small></span></button>`).join("")||`<div class="empty-state">No projects</div>`}</div>
      <div class="chat" id="chat-panel"></div>
    </div>`;
  renderChat();
}
function renderChat(){
  const p=projectById(currentConversation);
  if(!hasProjectAccess(p)){currentConversation=null;$("#chat-panel").innerHTML=`<div class="empty-state" style="margin:20px">Select a project with an available conversation.</div>`;return;}
  $("#chat-panel").innerHTML=`
    <div class="chat-header"><div class="avatar">${initials(p.bpo||p.client)}</div>${escapeHtml(p.name)}</div>
    <div class="chat-body">${(state.messages[p.id]||[]).map(m=>`<div class="chat-message ${m.sender===account().name?"mine":""}">${escapeHtml(m.text)}<time>${escapeHtml(m.sender)} · ${escapeHtml(m.time||"Local message")}</time></div>`).join("")}</div>
    <form class="chat-compose" id="chat-form"><input id="chat-input" maxlength="500" required placeholder="Write a project message"><button type="submit" aria-label="Send message">➤</button></form>`;
}

function renderPayments(){
  const projects=visibleProjects();
  const visibleIds=new Set(projects.map(p=>p.id));
  const payments=(state.payments||[]).filter(p=>visibleIds.has(p.projectId));
  $("#view-payments").innerHTML=`
    <div class="page-head"><div><div class="eyebrow">Simulated payments</div><h1>Payments</h1><p class="subtitle">Card and Cash are demonstration methods only. No money is transferred.</p></div></div>
    <section class="payment-card">
      <div class="panel-heading"><div><h2>Payment history</h2><p>Records stored only in this browser</p></div></div>
      ${payments.length?`<div class="table-wrap"><table class="data-table"><thead><tr><th>Project</th><th>Amount</th><th>Method</th><th>Status</th><th>Date</th><th>Action</th></tr></thead><tbody>${payments.map(payment=>{
        const project=projects.find(item=>item.id===payment.projectId);
        const paymentReady=project?.quality==="Approved"&&["Awaiting payment","Payment failed"].includes(project.status);
        const canViewPayment=state.role==="client"&&project?.quality==="Approved"&&(paymentReady||payment.status==="Paid");
        return `<tr><td>${escapeHtml(payment.project)}</td><td>$${escapeHtml(payment.amount)}</td><td>${escapeHtml(payment.method||"Not selected")}</td><td><span class="pill ${payment.status==="Paid"?"approved":"pending"}">${escapeHtml(payment.status)}</span></td><td>${escapeHtml(payment.date||"—")}</td><td>${canViewPayment?`<button class="text-link payment-open" type="button" data-project-id="${payment.projectId}">${payment.status==="Paid"?"View":"Process"}</button>`:state.role==="client"?"Available after quality approval":"Client payment action"}</td></tr>`;
      }).join("")}</tbody></table></div>`:`<div class="empty-state">No payment records are visible for this role.</div>`}
    </section>`;
}

function renderQuality(){
  const projects=visibleProjects().filter(p=>state.role==="client"
    ?p.status==="In review"
    :p.status==="In review"||p.quality==="Revision requested"||p.quality==="Pending review");
  $("#view-quality").innerHTML=`
    <div class="page-head"><div><div class="eyebrow">Quality review</div><h1>Quality review</h1><p class="subtitle">Demonstration workflow with pending, approved, and revision states.</p></div></div>
    <div class="view-results">${projects.length?projects.map(p=>`
      <article class="directory-card"><div class="directory-logo">QC</div><div class="directory-copy"><strong>${escapeHtml(p.name)}</strong><p>${escapeHtml(p.bpo||"No assigned organization")} · ${escapeHtml(p.category)}</p><div class="tag-row"><span class="tag">Progress ${p.progress}%</span><span class="tag">Quality: ${escapeHtml(p.quality)}</span></div></div><div class="directory-meta"><span class="pill ${statusClass(p.quality)}">${escapeHtml(p.quality)}</span><br><button class="text-link quality-open" type="button" data-project-id="${p.id}">Open review</button></div></article>`).join(""):`<div class="empty-state">No projects require review.</div>`}</div>`;
}

function renderProfile(){
  const user=account();
  $("#view-profile").innerHTML=`
    <div class="page-head"><div><div class="eyebrow">Your account</div><h1>My profile</h1><p class="subtitle">Public demonstration profile and account preferences.</p></div><button class="button-primary" type="button" data-action="edit-profile">Edit profile</button></div>
    <section class="payment-card">
      <div class="panel-heading"><div style="display:flex;align-items:center;gap:10px"><div class="avatar" style="width:48px;height:48px;font-size:14px">${initials(user.name)}</div><div><h2>${escapeHtml(user.name)}</h2><p>${escapeHtml(user.company)}</p></div></div></div>
      <div class="detail-grid">
        <div class="detail-item"><span>Email</span><strong>${escapeHtml(user.email)}</strong></div>
        <div class="detail-item"><span>Account type</span><strong>${escapeHtml(user.role)}</strong></div>
        <div class="detail-item"><span>Public profile</span><strong>Organization name and role</strong></div>
        <div class="detail-item"><span>Project privacy</span><strong>Role and project based in this browser</strong></div>
      </div>
      <div class="modal-actions" style="justify-content:flex-start;margin-top:16px"><button class="button-secondary" type="button" data-action="change-password">Change password</button></div>
    </section>`;
}

function renderSupport(){
  $("#view-support").innerHTML=`
    <div class="page-head"><div><div class="eyebrow">Demonstration support</div><h1>Help &amp; support</h1><p class="subtitle">Troubleshooting for this browser-based prototype.</p></div></div>
    <div class="dashboard-grid"><section class="panel"><h2>Common issues</h2><div class="timeline">
      <div class="timeline-item"><span class="timeline-dot"></span><span><strong>Cannot see a project:</strong> switch to the role associated with that project.</span></div>
      <div class="timeline-item"><span class="timeline-dot"></span><span><strong>Data disappeared:</strong> browser storage may be cleared or this URL may be on another browser.</span></div>
      <div class="timeline-item"><span class="timeline-dot"></span><span><strong>Payment or shipment failed:</strong> use the demonstration controls to try another simulated result.</span></div>
    </div></section><section class="panel"><h2>Support limitation</h2><p class="subtitle">This prototype does not connect to a live technical-support service. No support request or personal information is transmitted.</p><button class="button-secondary" type="button" data-action="reset-demo" style="margin-top:12px">Reset demonstration data</button></section></div>`;
}

function openProject(id){
  const p=projectById(id);
  if(!hasProjectAccess(p)){
    toast("This project is not available in the active demonstration role.");
    return;
  }
  const documents=[...(p.documents||[]),...(p.finalDocuments||[]),...(state.uploadedDocuments||[]).filter(d=>d.projectId===id)];
  const stages=lifecycleStages(p);
  openModal(p.name,`${p.id} · ${p.category}`,`
    <div class="project-lifecycle" aria-label="Project lifecycle">
      ${stages.map(s=>`<div class="lifecycle-step ${s.done?"done":""} ${s.active?"active":""}"><span></span><small>${escapeHtml(s.stage)}</small></div>`).join("")}
    </div>
    <div class="detail-grid">
      <div class="detail-item"><span>Client</span><strong>${escapeHtml(p.client)}</strong></div>
      <div class="detail-item"><span>BPO Organization</span><strong>${escapeHtml(p.bpo||"Not assigned")}</strong></div>
      <div class="detail-item"><span>Status</span><strong>${escapeHtml(p.status)}</strong></div>
      <div class="detail-item"><span>Due date</span><strong>${escapeHtml(p.dueDate)}</strong></div>
      <div class="detail-item"><span>Quality</span><strong>${escapeHtml(p.quality)}</strong></div>
      <div class="detail-item"><span>Payment</span><strong>${escapeHtml(p.paymentStatus)}${p.paymentMethod?` · ${escapeHtml(p.paymentMethod)}`:""}</strong></div>
      <div class="detail-item"><span>Shipment</span><strong>${escapeHtml(p.shipmentStatus)}</strong></div>
      <div class="detail-item"><span>Tracking</span><strong>${escapeHtml(p.tracking||"Not assigned")}</strong></div>
    </div>
    <div class="field" style="margin-top:14px"><label>Project progress — ${p.progress}%</label><div class="progress-track"><div class="progress-fill" style="width:${p.progress}%"></div></div></div>
    <div class="field"><label>Description</label><div class="detail-item" style="font-size:11px">${escapeHtml(p.description)}</div></div>
    <div class="field"><label>Restrictions</label><div class="detail-item" style="font-size:11px">${escapeHtml(p.restrictions||"None provided")}</div></div>
    <div class="field"><label>Documents</label>${documents.length?`<div class="tag-row">${documents.map(d=>`<span class="tag">${escapeHtml(d.name)} · ${escapeHtml(d.type||fileExtension(d.name).toUpperCase())}</span>`).join("")}</div>`:`<div class="empty-state">No project documents.</div>`}</div>
    <div class="field"><label>Project history</label><div class="timeline">${(p.history||[]).slice(-5).map(item=>`<div class="timeline-item"><span class="timeline-dot"></span><span>${escapeHtml(item)}</span></div>`).join("")}</div></div>
    ${p.status==="Pending"&&state.role==="bpo"?`
      <div class="modal-actions"><button class="button-danger" type="button" data-action="decline-project" data-project-id="${p.id}">Decline</button><button class="button-primary" type="button" data-action="accept-project" data-project-id="${p.id}">Accept request</button></div>`:
      p.status==="Pending"?`<div class="empty-state">Awaiting a BPO Organization decision.</div>`:
      `<div class="modal-actions">
        ${state.role==="bpo"&&["In progress","Revision requested","Awaiting client information"].includes(p.status)?`<button class="button-secondary" type="button" data-action="update-progress" data-project-id="${p.id}">Update progress</button>${p.progress>=100?`<button class="button-secondary" type="button" data-action="upload-final" data-project-id="${p.id}">Upload final product</button>`:""}`:""}
        <button class="button-secondary" type="button" data-action="open-conversation" data-project-id="${p.id}">Messages</button>
        ${state.role==="client"&&!["Completed","Declined"].includes(p.status)?`<button class="button-secondary" type="button" data-action="request-modification" data-project-id="${p.id}">Request modification</button>`:""}
        ${state.role==="client"&&p.status==="In review"&&p.finalDocuments?.length?`<button class="button-primary" type="button" data-action="open-quality" data-project-id="${p.id}">Review final product</button>`:""}
        ${state.role==="client"&&p.quality==="Approved"&&["Awaiting payment","Payment failed"].includes(p.status)||state.role==="client"&&p.paymentStatus==="Paid"?`<button class="button-secondary" type="button" data-action="open-payment" data-project-id="${p.id}">Payment</button>`:""}
        ${state.role==="bpo"&&p.paymentStatus==="Paid"&&["Awaiting shipment","Shipment in progress"].includes(p.status)||state.role==="bpo"&&p.shipmentStatus!=="Not started"&&p.shipmentStatus!=="Not applicable"?`<button class="button-secondary" type="button" data-action="open-shipment" data-project-id="${p.id}">Shipment</button>`:""}
        ${state.role==="client"&&p.status==="Completed"&&p.rating==null?`<button class="button-primary" type="button" data-action="rate-project" data-project-id="${p.id}">Submit rating</button>`:""}
        ${state.role==="bpo"&&p.rating!=null?`<div class="detail-item">Client rating: ${p.rating}/5 · ${escapeHtml(p.feedback||"No written feedback")}</div>`:""}
      </div>`}
  `);
}

function openNewRequest(){
  openModal("Submit a project request","Create a request for BPO organizations to review",`
    <form id="request-form" novalidate>
      <div class="form-grid">
        <div class="field"><label for="request-name">Project name *</label><input id="request-name" name="name" maxlength="80" required></div>
        <div class="field"><label for="new-request-category">Category *</label><select id="new-request-category" name="category" required><option value="">Select category</option><option>Bookkeeping</option><option>Customer support</option><option>Document processing</option><option>Data entry</option></select></div>
        <div class="field full"><label for="request-description">Description *</label><textarea id="request-description" name="description" required></textarea></div>
        <div class="field"><label for="request-due">Due date *</label><input id="request-due" name="dueDate" type="date" required></div>
        <div class="field full"><label for="request-restrictions">Restrictions or special instructions</label><textarea id="request-restrictions" name="restrictions"></textarea></div>
        <div class="field full"><label for="request-attachment">Optional document attachment</label><input id="request-attachment" name="attachment" type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.csv"><p class="subtitle">Browser demonstration only: files up to 1 MB are kept in this browser, not uploaded remotely. Do not attach sensitive information.</p></div>
      </div>
      <div class="modal-actions"><button class="button-secondary" type="button" data-action="close-modal">Cancel</button><button class="button-primary" type="submit">Submit request</button></div>
    </form>`);
}

function openOrganization(id){
  const o=state.organizations.find(org=>org.id===id);
  if(!o)return;
  openModal(o.name,`${o.category} · ${o.location}`,`
    <div class="detail-grid">
      <div class="detail-item"><span>Rating</span><strong>★ ${o.rating} (${o.reviews} reviews)</strong></div>
      <div class="detail-item"><span>Team size</span><strong>${o.specialists} specialists</strong></div>
      <div class="detail-item"><span>Pricing</span><strong>${escapeHtml(o.price)}</strong></div>
      <div class="detail-item"><span>Current deal</span><strong>${escapeHtml(o.deal)}</strong></div>
    </div>
    <div class="detail-item" style="margin-top:12px">${escapeHtml(o.description)}</div>
    <div class="modal-actions"><button class="button-secondary" type="button" data-action="close-modal">Close</button><button class="button-primary" type="button" data-action="request-from-org" data-org-id="${o.id}">Start a request</button></div>`);
}

function openReviewRequest(id){
  openProject(id);
}
function openUpdateProgress(id){
  const p=projectById(id);
  if(state.role!=="bpo"||!hasProjectAccess(p)||!["In progress","Revision requested","Awaiting client information"].includes(p.status)){toast("Progress updates are unavailable for this project.");return;}
  openModal("Update project progress",p.name,`
    <form id="progress-form" data-project-id="${p.id}" novalidate>
      <div class="field"><label for="progress-value">Progress percentage *</label><input id="progress-value" type="number" min="0" max="100" value="${p.progress}" required></div>
      <div class="field"><label for="progress-status">Lifecycle status *</label><select id="progress-status"><option>In progress</option><option>Awaiting client information</option></select></div>
      <div class="field"><label for="progress-note">Activity note *</label><input id="progress-note" maxlength="120" required placeholder="Example: Draft submitted for review"></div>
      <div class="modal-actions"><button class="button-secondary" type="button" data-action="close-modal">Cancel</button><button class="button-primary" type="submit">Update progress</button></div>
    </form>`);
}
function openFinalUpload(id){
  const p=projectById(id);
  if(state.role!=="bpo"||!hasProjectAccess(p)||p.progress<100||!["In progress","Revision requested","Awaiting client information"].includes(p.status)){toast("Complete project progress before submitting a final product.");return;}
  openModal("Upload final product",p.name,`
    <form id="final-form" data-project-id="${p.id}" novalidate>
      <div class="field"><label for="final-name">Final product name *</label><input id="final-name" required placeholder="Example: Monthly-bookkeeping-final.pdf"></div>
      <div class="field"><label for="final-file">Select a file from this device</label><input id="final-file" type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.csv"></div>
      <p class="subtitle">A selected file up to 1 MB is stored locally in this browser for this demonstration.</p>
      <div class="modal-actions"><button class="button-secondary" type="button" data-action="close-modal">Cancel</button><button class="button-primary" type="submit">Submit for quality review</button></div>
    </form>`);
}
function openQualityReview(id){
  const p=projectById(id);
  if(!hasProjectAccess(p)){toast("This project is not available in the active demonstration role.");return;}
  if(state.role==="client"&&(p.status!=="In review"||!p.finalDocuments?.length)){toast("There is no final product ready for client review.");return;}
  if(state.role==="bpo"&&!["Revision requested","Pending review"].includes(p.quality)){toast("This project is not available for BPO quality review.");return;}
  openModal("Quality review",p.name,`
    <div class="detail-grid">
      <div class="detail-item"><span>Current state</span><strong>${escapeHtml(p.quality)}</strong></div>
      <div class="detail-item"><span>Progress</span><strong>${p.progress}%</strong></div>
    </div>
    ${p.finalDocuments?.length?`<div class="field" style="margin-top:12px"><label>Submitted final product</label><div class="tag-row">${p.finalDocuments.map(d=>`<span class="tag">${escapeHtml(d.name)}</span>`).join("")}</div></div>`:`<div class="empty-state" style="margin-top:12px">No final product has been submitted.</div>`}
    <p class="subtitle" style="margin-top:12px">These are sample demonstration actions, not source-defined quality criteria.</p>
    ${state.role==="bpo"&&p.quality==="Revision requested"?`<div class="empty-state">Upload a revised final product to return this project to client review.</div>`:
      state.role==="bpo"?`<div class="empty-state">Awaiting the client quality decision.</div>`:
      `<div class="modal-actions"><button class="button-danger" type="button" data-action="quality-revision" data-project-id="${p.id}">Request revision</button><button class="button-primary" type="button" data-action="quality-approve" data-project-id="${p.id}">Approve quality</button></div>`}`);
}
function openPayment(id){
  const p=projectById(id);
  if(state.role!=="client"||!hasProjectAccess(p)||p.quality!=="Approved"){toast("Payment is available to the project client after quality approval.");return;}
  if(!["Awaiting payment","Payment failed"].includes(p.status)&&p.paymentStatus!=="Paid"){toast("Payment is not available at this workflow stage.");return;}
  openModal("Simulated payment",`${p.name} · no real transaction`,`
    <div class="detail-grid">
      <div class="detail-item"><span>Payment status</span><strong>${escapeHtml(p.paymentStatus)}</strong></div>
      <div class="detail-item"><span>Sample amount</span><strong>$${p.id==="PRJ-003"?"640.00":"840.00"}</strong></div>
    </div>
    ${p.paymentStatus==="Paid"?`
      <div class="detail-item" style="margin-top:12px"><strong>Paid using ${escapeHtml(p.paymentMethod)} on ${(state.payments||[]).find(pay=>pay.projectId===p.id)?.date||"the recorded sample date"}.</strong></div>`:
      `<form id="payment-form" data-project-id="${p.id}" novalidate style="margin-top:14px">
        <div class="field"><label for="payment-method">Payment method *</label><select id="payment-method" required><option value="">Select method</option><option>Card</option><option>Cash</option></select></div>
        <div class="field"><label for="payment-result">Demonstration outcome</label><select id="payment-result"><option value="success">Simulate success</option><option value="failure">Simulate failure</option></select></div>
        <p class="subtitle">Do not enter real card, bank, or personal information.</p>
        <div class="modal-actions"><button class="button-secondary" type="button" data-action="close-modal">Cancel</button><button class="button-primary" type="submit">Process simulated payment</button></div>
      </form>`}`);
}
function openShipment(id){
  const p=projectById(id);
  if(state.role!=="bpo"||!hasProjectAccess(p)||p.paymentStatus!=="Paid"){toast("Shipment is available to the assigned BPO after payment.");return;}
  const shipment=(state.shipments||[]).find(s=>s.projectId===id);
  openModal("Simulated shipment",p.name,`
    <div class="detail-grid">
      <div class="detail-item"><span>Status</span><strong>${escapeHtml(p.shipmentStatus)}</strong></div>
      <div class="detail-item"><span>Tracking reference</span><strong>${escapeHtml(p.tracking||shipment?.tracking||"Not assigned")}</strong></div>
    </div>
    ${p.shipmentStatus!=="Delivered"?`<form id="shipment-form" data-project-id="${p.id}" style="margin-top:14px" novalidate>
      <div class="field"><label for="shipment-carrier">Sample carrier</label><input id="shipment-carrier" value="Handoff Sample Carrier"></div>
      <div class="field"><label for="shipment-status">Shipment status *</label><select id="shipment-status" required>${(["Not started","Not applicable"].includes(p.shipmentStatus)?["Preparing"]:p.shipmentStatus==="Preparing"?["In transit"]:p.shipmentStatus==="In transit"?["Delivered"]:[]).map(status=>`<option>${status}</option>`).join("")}</select></div>
      <p class="subtitle">This is not connected to a real shipping provider.</p>
      <div class="modal-actions"><button class="button-secondary" type="button" data-action="close-modal">Cancel</button><button class="button-primary" type="submit">Update sample shipment</button></div>
    </form>`:`<div class="detail-item" style="margin-top:12px"><strong>${escapeHtml(shipment?.note||"No sample shipment updates.")}</strong></div>`}`);
}
function openRating(id){
  const p=projectById(id);
  if(state.role!=="client"||!hasProjectAccess(p)||p.status!=="Completed"){toast("Only the client may rate a completed project.");return;}
  selectedRating=p.rating||0;
  openModal("Rate the final product",p.name,`
    <p class="subtitle">Client rating demonstration. BPO-to-client ratings are unresolved in the source material.</p>
    <div class="tag-row" id="rating-stars" style="font-size:28px">${[1,2,3,4,5].map(n=>`<button type="button" class="text-button rating-star" data-rating="${n}" style="font-size:28px;color:${n<=selectedRating?"#e4ad57":"#d8dbd7"}">★</button>`).join("")}</div>
    <div class="field"><label for="rating-feedback">Feedback</label><textarea id="rating-feedback">${escapeHtml(p.feedback||"")}</textarea></div>
    <div class="modal-actions"><button class="button-secondary" type="button" data-action="close-modal">Cancel</button><button class="button-primary" type="button" data-action="save-rating" data-project-id="${p.id}">Submit rating</button></div>`);
}

function openProfileEdit(){
  const u=account();
  openModal("Edit profile","Update this demonstration profile",`
    <form id="profile-form" novalidate>
      <div class="form-grid">
        <div class="field"><label for="profile-name">Name *</label><input id="profile-name" value="${escapeHtml(u.name)}" required></div>
        <div class="field"><label for="profile-company">Organization/company *</label><input id="profile-company" value="${escapeHtml(u.company)}" required></div>
        <div class="field full"><label for="profile-email">Email *</label><input id="profile-email" type="email" value="${escapeHtml(u.email)}" required></div>
      </div>
      <div class="modal-actions"><button class="button-secondary" type="button" data-action="close-modal">Cancel</button><button class="button-primary" type="submit">Save profile</button></div>
    </form>`);
}
function openPasswordChange(){
  openModal("Change password","Demonstration only — no real password is stored",`
    <form id="password-form" novalidate>
      <div class="field"><label for="old-password">Current demonstration password *</label><input id="old-password" type="password" autocomplete="off" required></div>
      <div class="field"><label for="new-password">New demonstration password *</label><input id="new-password" type="password" minlength="6" autocomplete="new-password" required></div>
      <div class="field"><label for="confirm-password">Confirm demonstration password *</label><input id="confirm-password" type="password" autocomplete="new-password" required></div>
      <p class="subtitle">Use non-sensitive sample text only. This prototype does not authenticate credentials.</p>
      <div class="modal-actions"><button class="button-secondary" type="button" data-action="close-modal">Cancel</button><button class="button-primary" type="submit">Update demonstration password</button></div>
    </form>`);
}
function openModification(id){
  const p=projectById(id);
  if(state.role!=="client"||!hasProjectAccess(p)||["Completed","Declined"].includes(p.status)){toast("Modification requests are unavailable for this project.");return;}
  openModal("Request a project modification",p.name,`
    <form id="modification-form" data-project-id="${p.id}" novalidate>
      <div class="field"><label for="modification-text">Modification request *</label><textarea id="modification-text" required placeholder="Describe the change or additional information needed"></textarea></div>
      <p class="subtitle">The message and project history update in this browser demonstration only.</p>
      <div class="modal-actions"><button class="button-secondary" type="button" data-action="close-modal">Cancel</button><button class="button-primary" type="submit">Record modification</button></div>
    </form>`);
}
function openDemoLogin(){
  openModal("Demonstration account access","Choose a role; no real password is used",`
    <form id="login-form" novalidate>
      <div class="field"><label for="demo-username">Username *</label><input id="demo-username" value="${escapeHtml(account().demoUsername)}" required></div>
      <div class="field"><label for="demo-password">Sample password *</label><input id="demo-password" type="password" value="${escapeHtml(account().demoPassword)}" required></div>
      <div class="field"><label for="demo-role">Role *</label><select id="demo-role" required><option value="client" ${state.role==="client"?"selected":""}>Client</option><option value="bpo" ${state.role==="bpo"?"selected":""}>BPO Organization</option></select></div>
      <p class="subtitle">Sample credentials are stored only in this browser. Never enter a real password.</p>
      <div class="modal-actions"><button class="button-secondary" type="button" data-action="close-registration">Register instead</button><button class="button-primary" type="submit">Enter demo workspace</button></div>
    </form>`);
}
function openRegistration(){
  openModal("Register for demonstration","Create local sample account data",`
    <form id="registration-form" novalidate>
      <div class="form-grid">
        <div class="field"><label for="reg-name">Name *</label><input id="reg-name" required></div>
        <div class="field"><label for="reg-role">Role *</label><select id="reg-role" required><option value="client">Client</option><option value="bpo">BPO Organization</option></select></div>
        <div class="field"><label for="reg-username">Sample username *</label><input id="reg-username" required></div>
        <div class="field"><label for="reg-company">Company / organization *</label><input id="reg-company" required></div>
        <div class="field"><label for="reg-email">Email *</label><input id="reg-email" type="email" required></div>
        <div class="field full"><label for="reg-password">Sample password *</label><input id="reg-password" type="password" minlength="6" required></div>
      </div>
      <p class="subtitle">Do not use a real password. Sample credentials are kept in this browser only.</p>
      <div class="modal-actions"><button class="button-secondary" type="button" data-action="back-to-login">Back to login</button><button class="button-primary" type="submit">Create sample account</button></div>
    </form>`);
}

function acceptProject(id){
  const p=projectById(id); if(state.role!=="bpo"||!p||p.status!=="Pending")return;
  p.status="In progress";p.bpoId=currentBpoId();p.bpo=account().company;p.progress=Math.max(p.progress,5);p.history.push(`${account().company} accepted the request`);
  save();closeModal();renderAll();toast("Request accepted. The project is now in progress.");
}
function declineProject(id){
  const p=projectById(id);if(state.role!=="bpo"||!p||p.status!=="Pending")return;
  p.status="Declined";p.bpoId=currentBpoId();p.bpo=account().company;p.history.push(`${account().company} declined the request`);
  save();closeModal();renderAll();toast("Request declined and the status was updated.");
}

document.addEventListener("click",event=>{
  const viewTarget=event.target.closest("[data-view]");
  if(viewTarget){openView(viewTarget.dataset.view);return;}
  const projectTarget=event.target.closest("[data-project-id]");
  if(projectTarget?.classList.contains("project-open")){openProject(projectTarget.dataset.projectId);return;}
  const orgTarget=event.target.closest(".organization-open");
  if(orgTarget){openOrganization(orgTarget.dataset.orgId);return;}
  const conversationTarget=event.target.closest("[data-conversation]");
  if(conversationTarget){currentConversation=conversationTarget.dataset.conversation;renderMessages();return;}
  const starTarget=event.target.closest(".rating-star");
  if(starTarget){selectedRating=Number(starTarget.dataset.rating);$$(".rating-star").forEach(s=>s.style.color=Number(s.dataset.rating)<=selectedRating?"#e4ad57":"#d8dbd7");return;}

  const actionTarget=event.target.closest("[data-action]");
  if(!actionTarget)return;
  const action=actionTarget.dataset.action;
  const id=actionTarget.dataset.projectId;
  if(action==="close-modal")closeModal();
  else if(action==="new-request"){if(state.role==="client")openNewRequest();else{toast("Switch to the Client workspace to create a request.");setRole("client");}}
  else if(action==="open-requests")openView("requests");
  else if(action==="review-request")openReviewRequest(id);
  else if(action==="accept-project")acceptProject(id);
  else if(action==="decline-project")declineProject(id);
  else if(action==="update-progress")openUpdateProgress(id);
  else if(action==="upload-final")openFinalUpload(id);
  else if(action==="open-conversation"){closeModal();currentConversation=id;openView("messages");}
  else if(action==="request-modification")openModification(id);
  else if(action==="open-quality")openQualityReview(id);
  else if(action==="open-payment")openPayment(id);
  else if(action==="open-shipment")openShipment(id);
  else if(action==="quality-revision"){
    const p=projectById(id);
    if(state.role!=="client"||!hasProjectAccess(p)||p.status!=="In review"||!p.finalDocuments?.length){toast("A final product must be available for client review.");return;}
    p.quality="Revision requested";p.status="Revision requested";p.progress=Math.min(p.progress,85);p.history.push("Client requested a quality revision");save();closeModal();renderAll();toast("Revision requested. The BPO Organization can update and resubmit the project.");
  }
  else if(action==="quality-approve"){
    const p=projectById(id);
    if(state.role!=="client"||!hasProjectAccess(p)||p.status!=="In review"||!p.finalDocuments?.length){toast("A final product must be available for client review.");return;}
    p.quality="Approved";p.status="Awaiting payment";p.progress=100;p.history.push("Client approved the final product quality check");
    const payment=(state.payments||[]).find(pay=>pay.projectId===p.id);
    if(payment){payment.status="Unpaid";payment.method="";payment.date="";}
    else state.payments.push({id:`PAY-${String(Date.now()).slice(-6)}`,projectId:p.id,project:p.name,amount:"840.00",method:"",status:"Unpaid",date:""});
    save();closeModal();renderAll();toast("Quality approved. Simulated payment is now available.");
  }
  else if(action==="quality-open")openQualityReview(id);
  else if(action==="rate-project")openRating(id);
  else if(action==="save-rating"){
    const p=projectById(id);
    if(state.role!=="client"||!hasProjectAccess(p)||p.status!=="Completed"||selectedRating<1){toast("Select a star rating for a completed project.");return;}
    p.rating=selectedRating;p.feedback=$("#rating-feedback")?.value.trim()||"";p.history.push(`Client submitted a ${selectedRating}-star rating`);save();closeModal();renderAll();toast("Rating and feedback saved locally.");
  }
  else if(action==="edit-profile")openProfileEdit();
  else if(action==="change-password")openPasswordChange();
  else if(action==="reset-demo"){if(confirm("Reset all demonstration data to the original sample state?")){Storage.reset();state=Storage.load();state.registeredAccounts=[];state.activeAccountId=state.accounts.client.id;state.signedIn=true;save();closeModal();renderAll();toast("Demonstration data reset.");}}
  else if(action==="request-from-org"){closeModal();openNewRequest();$("#new-request-category")&&(($("#new-request-category").value=state.organizations.find(o=>o.id===actionTarget.dataset.orgId)?.category||"")); }
  else if(action==="close-registration")openRegistration();
  else if(action==="back-to-login")openDemoLogin();
});

document.addEventListener("submit",async event=>{
  event.preventDefault();
  const form=event.target;

  if(form.id==="chat-form"){
    const input=$("#chat-input");
    const text=input.value.trim();
    if(!text){toast("Enter a message before sending.");return;}
    state.messages[currentConversation]=state.messages[currentConversation]||[];
    state.messages[currentConversation].push({sender:account().name,text,time:"Just now"});
    save();renderChat();toast("Demonstration message sent.");
  }
  if(form.id==="request-form"){
    const name=$("#request-name").value.trim(),category=$("#new-request-category").value,description=$("#request-description").value.trim(),due=$("#request-due").value;
    if(!name||!category||!description||!due){toast("Complete all required project fields.");return;}
    const dueDate=new Date(`${due}T23:59:59`);
    if(dueDate<new Date()){toast("The due date cannot be in the past.");return;}
    if(state.role!=="client"){toast("Only a Client workspace can submit a request.");return;}
    const file=$("#request-attachment").files[0];
    if(file&&file.size>1024*1024){toast("Request attachments must be 1 MB or smaller in this browser demonstration.");return;}
    if(file&&!["pdf","doc","docx","xls","xlsx","txt","csv"].includes(fileExtension(file.name))){toast("Choose a PDF, Word, Excel, TXT, or CSV document.");return;}
    let attachmentDataUrl="";
    try{if(file)attachmentDataUrl=await readFileAsDataUrl(file);}catch(error){console.error("Could not read request attachment",error);toast("The selected request attachment could not be read.");return;}
    const client=account();
    const documents=file?[{name:file.name,type:fileExtension(file.name).toUpperCase(),size:`${Math.max(1,Math.round(file.size/1024))} KB`,owner:client.name,source:"Client request attachment",dataUrl:attachmentDataUrl}]:[];
    const newProject={id:`REQ-${String(Date.now()).slice(-6)}`,name,clientId:client.id,client:client.company,bpoId:"",bpo:"",category,description,dueDate:due,restrictions:$("#request-restrictions").value.trim()||"None provided",status:"Pending",progress:0,quality:"Not started",paymentStatus:"Unpaid",paymentMethod:"",shipmentStatus:"Not applicable",tracking:"",rating:null,feedback:"",modified:false,documents,finalDocuments:[],history:["Project request submitted"]};
    state.projects.unshift(newProject);state.messages[newProject.id]=[{sender:client.name,text:"Project request submitted and waiting for a BPO organization.",time:"Just now"}];
    save();closeModal();openView("projects");toast("Project request submitted.");
  }
  if(form.id==="progress-form"){
    const value=Number($("#progress-value").value),note=$("#progress-note").value.trim();
    if(!Number.isInteger(value)||value<0||value>100||!note){toast("Enter a percentage from 0 to 100 and an activity note.");return;}
    const p=projectById(form.dataset.projectId);
    if(state.role!=="bpo"||!hasProjectAccess(p)||!["In progress","Revision requested","Awaiting client information"].includes(p.status)){toast("This project cannot be updated in the active role.");return;}
    p.progress=value;
    const lifecycleStatus=$("#progress-status")?.value||"In progress";
    if(!["In progress","Awaiting client information"].includes(lifecycleStatus)){toast("Select a supported project status.");return;}
    p.status=lifecycleStatus;
    p.history.push(note);save();closeModal();renderAll();toast("Project progress updated.");
  }
  if(form.id==="final-form"){
    const name=$("#final-name").value.trim(),file=$("#final-file").files[0];
    if(!name){toast("Enter a final-product name.");return;}
    const p=projectById(form.dataset.projectId);
    if(state.role!=="bpo"||!hasProjectAccess(p)||p.progress<100||!["In progress","Revision requested","Awaiting client information"].includes(p.status)){toast("Complete project progress before submitting a final product.");return;}
    if(file&&file.size>1024*1024){toast("Selected final-product files must be 1 MB or smaller in this browser demonstration.");return;}
    let dataUrl="";
    try{if(file)dataUrl=await readFileAsDataUrl(file);}catch(error){console.error("Could not read final product",error);toast("The selected final product could not be read.");return;}
    p.finalDocuments.push({name:file?.name||name,type:(file?.name.split(".").pop()||"FILE").toUpperCase(),size:file?`${Math.max(1,Math.round(file.size/1024))} KB`:"Sample record",owner:account().company,dataUrl,submittedAt:Date.now()});
    p.quality="Pending review";p.status="In review";p.progress=100;p.history.push("Final product uploaded for quality review");
    save();closeModal();renderAll();toast("Final product submitted for quality review.");
  }
  if(form.id==="payment-form"){
    const method=$("#payment-method").value;
    if(!method){toast("Select Card or Cash.");return;}
    const p=projectById(form.dataset.projectId),result=$("#payment-result")?.value||"success";
    if(state.role!=="client"||!hasProjectAccess(p)||p.quality!=="Approved"||!["Awaiting payment","Payment failed"].includes(p.status)){toast("Payment is not available at this workflow stage.");return;}
    p.paymentMethod=method;
    const record=(state.payments||[]).find(pay=>pay.projectId===p.id);
    const payment={id:record?.id||`PAY-${String(Date.now()).slice(-6)}`,projectId:p.id,project:p.name,amount:p.id==="PRJ-003"?"640.00":"840.00",method,status:result==="failure"?"Failed":"Paid",date:new Date().toISOString().slice(0,10)};
    if(record)Object.assign(record,payment);else state.payments.push(payment);
    if(result==="failure"){p.paymentStatus="Failed";p.status="Payment failed";p.history.push(`Sample ${method} payment failed`);toast("Demonstration payment failed. No real transaction occurred.");}
    else {p.paymentStatus="Paid";p.status="Awaiting shipment";p.history.push(`Sample ${method} payment recorded`);toast("Demonstration payment completed successfully.");}
    save();closeModal();renderAll();
  }
  if(form.id==="shipment-form"){
    const status=$("#shipment-status").value,p=projectById(form.dataset.projectId);
    const allowed=["Not started","Not applicable"].includes(p.shipmentStatus)?["Preparing"]:p.shipmentStatus==="Preparing"?["In transit"]:p.shipmentStatus==="In transit"?["Delivered"]:[];
    if(state.role!=="bpo"||!hasProjectAccess(p)||p.paymentStatus!=="Paid"||!allowed.includes(status)){toast("This shipment update is not available at the current workflow stage.");return;}
    p.shipmentStatus=status;p.tracking=`SIM-HB-${String(Date.now()).slice(-4)}`;p.history.push(`Sample shipment updated: ${status}`);
    p.status=status==="Delivered"?"Completed":"Shipment in progress";
    const record={id:`SHIP-${String(Date.now()).slice(-6)}`,projectId:p.id,project:p.name,status,tracking:p.tracking,carrier:$("#shipment-carrier").value||"Handoff Sample Carrier",note:`${status} · sample shipment record`};
    state.shipments=(state.shipments||[]).filter(s=>s.projectId!==p.id);state.shipments.push(record);
    save();closeModal();renderAll();toast("Sample shipment status updated.");
  }
  if(form.id==="profile-form"){
    const name=$("#profile-name").value.trim(),company=$("#profile-company").value.trim(),email=$("#profile-email").value.trim();
    if(!name||!company||!$("#profile-email").checkValidity()){toast("Enter a name, organization, and valid email.");return;}
    const user=account();
    Object.assign(user,{name,company,email,initials:initials(name)});
    state.projects.forEach(p=>{
      if(state.role==="client"&&p.clientId===user.id)p.client=company;
      if(state.role==="bpo"&&p.bpoId===user.id)p.bpo=company;
    });
    save();closeModal();renderAll();toast("Demonstration profile updated.");
  }
  if(form.id==="password-form"){
    const oldPassword=$("#old-password").value,newPassword=$("#new-password").value,confirmPassword=$("#confirm-password").value;
    if(oldPassword!==account().demoPassword||newPassword.length<6||newPassword!==confirmPassword){toast("Current sample password must match; new password must have 6+ characters and match confirmation.");return;}
    account().demoPassword=newPassword;save();closeModal();toast("Demonstration password updated locally. Do not use a real password.");
  }
  if(form.id==="modification-form"){
    const text=$("#modification-text").value.trim();
    if(!text){toast("Describe the requested modification.");return;}
    const p=projectById(form.dataset.projectId);
    p.status="Awaiting client information";
    p.modified=true;
    p.history.push(`Client modification requested: ${text}`);
    state.messages[p.id]=state.messages[p.id]||[];
    state.messages[p.id].push({sender:account().name,text:`Modification request: ${text}`,time:"Just now"});
    save();closeModal();renderAll();toast("Modification recorded in project history.");
  }
  if(form.id==="login-form"){
    const username=$("#demo-username").value.trim(),password=$("#demo-password").value,role=$("#demo-role").value;
    const target=[state.accounts[role],...state.registeredAccounts.filter(user=>user.roleKey===role)]
      .find(user=>username.toLowerCase()===String(user.demoUsername).toLowerCase()&&password===user.demoPassword);
    if(!username||!password||!target){toast("Username or sample password is incorrect for the selected role.");return;}
    state.signedIn=true;state.role=role;state.activeAccountId=target.id;save();closeModal();updateRoleUI();openView("overview");toast(`${role==="client"?"Client":"BPO Organization"} demonstration workspace active.`);
  }
  if(form.id==="registration-form"){
    const name=$("#reg-name").value.trim(),company=$("#reg-company").value.trim(),email=$("#reg-email").value.trim(),username=$("#reg-username").value.trim(),password=$("#reg-password").value,role=$("#reg-role").value;
    if(!name||!company||!username||!$("#reg-email").checkValidity()||password.length<6){toast("Complete the registration fields with a valid email and a sample password of at least 6 characters.");return;}
    const duplicate=[state.accounts[role],...state.registeredAccounts.filter(user=>user.roleKey===role)]
      .some(user=>String(user.demoUsername).toLowerCase()===username.toLowerCase());
    if(duplicate){toast("That sample username is already registered for this role.");return;}
    const user={id:`${role}-${Date.now()}`,roleKey:role,demoUsername:username,demoPassword:password,name,company,email,role:role==="client"?"Client":"BPO Organization",initials:initials(name)};
    state.registeredAccounts.push(user);state.signedIn=true;state.role=role;state.activeAccountId=user.id;save();closeModal();updateRoleUI();openView("overview");toast("Sample account registered locally with a separate project workspace.");
  }
});

document.addEventListener("change",async event=>{
  if(event.target.id==="document-file"){
    const file=event.target.files[0];if(!file)return;
    if(file.size>1024*1024){toast("Selected documents must be 1 MB or smaller in this browser demonstration.");event.target.value="";return;}
    const project=visibleProjects().find(p=>p.id===$("#document-project").value);
    if(!project){toast("There is no visible project for this document.");return;}
    let dataUrl;
    try{dataUrl=await readFileAsDataUrl(file);}catch(error){console.error("Could not read selected document",error);toast("The selected document could not be read.");return;}
    state.uploadedDocuments.push({name:file.name,type:file.name.split(".").pop().toUpperCase(),size:`${Math.max(1,Math.round(file.size/1024))} KB`,owner:account().name,source:"Browser selection",projectId:project.id,project:project.name,dataUrl});
    project.history.push(`${file.name} selected in the browser by ${account().name}`);
    save();renderAll();toast("Document selected locally. Remote upload is not performed.");
  }
  if(event.target.id==="demo-role"){
    const target=state.accounts[event.target.value];
    $("#demo-username").value=target.demoUsername;
    $("#demo-password").value=target.demoPassword;
  }
});

document.addEventListener("input",event=>{
  if(event.target.id==="project-filter"||event.target.id==="project-status")filterProjects();
  if(event.target.id==="organization-filter"||event.target.id==="category-filter"||event.target.id==="rating-filter")filterOrganizations();
  if(event.target.id==="request-filter"||event.target.id==="request-category")filterRequests();
  if(event.target.id==="document-filter"||event.target.id==="document-project")filterDocuments();
  if(event.target.id==="global-search"){
    const query=event.target.value.trim();
    if(query){openView("projects");$("#project-filter").value=query;filterProjects();}
  }
});

document.addEventListener("change",event=>{
  if(["project-status","request-category","document-project","category-filter","rating-filter"].includes(event.target.id)){
    if(event.target.id==="project-status")filterProjects();
    if(event.target.id==="request-category")filterRequests();
    if(event.target.id==="document-project")filterDocuments();
    if(event.target.id==="category-filter"||event.target.id==="rating-filter")filterOrganizations();
  }
});

document.addEventListener("click",event=>{
  const paymentTarget=event.target.closest(".payment-open");
  if(paymentTarget){openPayment(paymentTarget.dataset.projectId);return;}
  const qualityTarget=event.target.closest(".quality-open");
  if(qualityTarget){openQualityReview(qualityTarget.dataset.projectId);return;}
  const downloadTarget=event.target.closest(".document-download");
  if(downloadTarget){
    const project=projectById(downloadTarget.dataset.projectId);
    if(!hasProjectAccess(project)){toast("This document is not available in the active role.");return;}
    const name=downloadTarget.dataset.documentName;
    const documentRecord=[...(project.documents||[]),...(project.finalDocuments||[]),...(state.uploadedDocuments||[]).filter(d=>d.projectId===project.id)].find(d=>d.name===name);
    const sampleAsset=SAMPLE_DOCUMENT_ASSETS[fileExtension(name)];
    if(!documentRecord?.dataUrl&&!sampleAsset){toast("No downloadable file is available for this sample record.");return;}
    const downloadFile=href=>{
      const link=document.createElement("a");
      link.href=href;link.download=name;
      document.body.appendChild(link);link.click();link.remove();
    };
    if(documentRecord?.dataUrl){
      fetch(documentRecord.dataUrl).then(response=>response.blob()).then(blob=>{
        const url=URL.createObjectURL(blob);
        downloadFile(url);
        setTimeout(()=>URL.revokeObjectURL(url),1000);
        toast("Selected file downloaded from this browser.");
      }).catch(error=>{console.error("Could not download project document",error);toast("The document could not be prepared for download.");});
    }else{
      fetch(sampleAsset,{method:"HEAD"}).then(response=>{
        if(!response.ok)throw new Error(`Sample document request failed with HTTP ${response.status}`);
        downloadFile(sampleAsset);
        toast("Sample document downloaded.");
      }).catch(error=>{console.error("Could not download project document",error);toast("The document could not be prepared for download.");});
    }
    return;
  }
});

$("#role-switcher").addEventListener("click",openDemoLogin);
$("#logout-button").addEventListener("click",signOut);
$("#mobile-menu").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
$("#modal-close").addEventListener("click",closeModal);
$("#overlay").addEventListener("click",event=>{if(event.target===event.currentTarget)closeModal();});
$("#notification-button").addEventListener("click",()=>toast("No live notifications. Demonstration activity is available in Projects."));

window.addEventListener("hashchange",()=>{
  const view=location.hash.slice(1);
  if(view&&$("#view-"+view)){
    if(state.role==="client"&&view==="requests"){openView("overview");return;}
    if(state.role==="bpo"&&view==="discover"){openView("overview");return;}
    openView(view);
  }
});
window.addEventListener("DOMContentLoaded",()=>{
  const hash=location.hash.slice(1);
  if(state.role==="client"&&hash==="requests"){openView("overview");return;}
  if(state.role==="bpo"&&hash==="discover"){openView("overview");return;}
  openView(hash&&$("#view-"+hash)?hash:"overview");
});
