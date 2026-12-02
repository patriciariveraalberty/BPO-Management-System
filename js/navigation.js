const Navigation = {
  titles:{
    overview:"Overview",projects:"Projects",discover:"Discover",requests:"Requests",
    documents:"Documents",messages:"Messages",payments:"Payments",quality:"Quality",
    profile:"My profile",support:"Help & support"
  },
  open(viewName){
    document.querySelectorAll(".view").forEach(view=>view.classList.remove("active"));
    const view=document.getElementById(`view-${viewName}`);
    if(!view) return;
    view.classList.add("active");
    document.querySelectorAll(".nav-item").forEach(item=>{
      item.classList.toggle("active",item.dataset.view===viewName);
    });
    document.getElementById("breadcrumb-current").textContent=this.titles[viewName]||viewName;
    document.getElementById("sidebar").classList.remove("open");
    window.scrollTo({top:0,behavior:"smooth"});
  }
};
