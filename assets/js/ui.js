// assets/js/ui.js

function $(sel, root=document){ return root.querySelector(sel); }
function $all(sel, root=document){ return Array.from(root.querySelectorAll(sel)); }

function setActiveNav(){
  const path = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  $all("[data-nav]").forEach(a=>{
    const href = (a.getAttribute("href") || "").toLowerCase();
    a.classList.toggle("active", href === path);
  });
}

function initMobileMenu(){
  const btn = $("#burger");
  const mobile = $("#mobileNav");
  if(!btn || !mobile) return;
  btn.addEventListener("click", ()=>{
    const open = mobile.dataset.open === "1";
    mobile.dataset.open = open ? "0" : "1";
    mobile.style.display = open ? "none" : "block";
  });
  // sayfa değişince kapanık kalsın
  mobile.style.display = "none";
  mobile.dataset.open = "0";
}

let toastTimer = null;
function toast(title, msg){
  let t = $("#toast");
  if(!t){
    t = document.createElement("div");
    t.id = "toast";
    t.className = "toast";
    t.innerHTML = `<div><b></b><span></span></div>`;
    document.body.appendChild(t);
  }
  $("b", t).textContent = title;
  $("span", t).textContent = msg || "";
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=> t.classList.remove("show"), 2600);
}

function fmtTL(n){
  const num = Number(n || 0);
  return num.toLocaleString("tr-TR") + " TL";
}

function timeAgo(ts){
  const diff = Date.now() - Number(ts || Date.now());
  const mins = Math.floor(diff / 60000);
  if(mins < 1) return "Az önce";
  if(mins < 60) return `${mins} dk önce`;
  const hrs = Math.floor(mins / 60);
  if(hrs < 24) return `${hrs} saat önce`;
  const days = Math.floor(hrs / 24);
  return `${days} gün önce`;
}

function escapeHtml(str){
  return String(str ?? "")
    .replaceAll("&","&amp;")
    .replaceAll("<","&lt;")
    .replaceAll(">","&gt;")
    .replaceAll('"',"&quot;")
    .replaceAll("'","&#039;");
}