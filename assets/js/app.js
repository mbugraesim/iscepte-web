// assets/js/app.js
// Sayfaya göre çalışır: index / ilanlar / ilan-ver / profil

document.addEventListener("DOMContentLoaded", () => {
  if (typeof seedIfEmpty === "function") seedIfEmpty();
  if (typeof setActiveNav === "function") setActiveNav();
  if (typeof initMobileMenu === "function") initMobileMenu();

  const page = document.body.dataset.page;

  if(page === "home") initHome();
  if(page === "list") initList();
  if(page === "create") initCreate();
  if(page === "profile") initProfile();
});

/* ============ HOME ============ */
function initHome(){
  const s = stats();
  const jobsEl = document.querySelector("[data-stat=jobs]");
  const appsEl = document.querySelector("[data-stat=apps]");
  const topEl  = document.querySelector("[data-stat=topcat]");
  if(jobsEl) jobsEl.textContent = s.jobsCount;
  if(appsEl) appsEl.textContent = s.appsCount;
  if(topEl) topEl.textContent = s.topCategory;

  renderFeaturedJobs("#featuredJobs", 6);
}

function renderFeaturedJobs(containerSel, limit=6){
  const wrap = document.querySelector(containerSel);
  if(!wrap) return;
  const jobs = getJobs().slice(0, limit);

  wrap.innerHTML = jobs.map(j => jobCardHTML(j, { showApply:true, showDelete:false })).join("");

  // Apply
  wrap.querySelectorAll("[data-apply]").forEach(btn=>{
    btn.addEventListener("click", ()=>{
      const jobId = btn.getAttribute("data-apply");
      applyFlow(jobId);
    });
  });
}

/* ============ LIST ============ */
function initList(){
  const jobsWrap = document.querySelector("#jobsWrap");
  const qEl = document.querySelector("#q");
  const catEl = document.querySelector("#cat");
  const cityEl = document.querySelector("#city");
  const sortEl = document.querySelector("#sort");
  const clearBtn = document.querySelector("#clearFilters");

  const cities = Array.from(new Set(getJobs().map(j=>j.city))).sort((a,b)=>a.localeCompare(b,"tr"));
  if(cityEl){
    cityEl.innerHTML = `<option value="">Şehir (Tümü)</option>` + cities.map(c=>`<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");
  }

  function render(){
    let jobs = getJobs();

    const q = (qEl?.value || "").trim().toLowerCase();
    const cat = catEl?.value || "";
    const city = cityEl?.value || "";
    const sort = sortEl?.value || "new";

    if(q){
      jobs = jobs.filter(j =>
        (j.title||"").toLowerCase().includes(q) ||
        (j.desc||"").toLowerCase().includes(q) ||
        (j.district||"").toLowerCase().includes(q)
      );
    }
    if(cat) jobs = jobs.filter(j => j.category === cat);
    if(city) jobs = jobs.filter(j => j.city === city);

    if(sort === "new") jobs.sort((a,b)=> (b.createdAt||0) - (a.createdAt||0));
    if(sort === "priceDesc") jobs.sort((a,b)=> (Number(b.price||0)) - (Number(a.price||0)));
    if(sort === "priceAsc") jobs.sort((a,b)=> (Number(a.price||0)) - (Number(b.price||0)));

    if(!jobsWrap) return;
    if(!jobs.length){
      jobsWrap.innerHTML = `<div class="card pad"><b>Sonuç bulunamadı.</b><div class="p" style="margin-top:6px">Filtreleri değiştirip tekrar dene.</div></div>`;
      return;
    }

    jobsWrap.innerHTML = jobs.map(j => jobCardHTML(j, { showApply:true, showDelete:true })).join("");

    // Apply
    jobsWrap.querySelectorAll("[data-apply]").forEach(btn=>{
      btn.addEventListener("click", ()=> applyFlow(btn.getAttribute("data-apply")) );
    });

    // Delete (demo: ilan sahibi gibi düşün)
    jobsWrap.querySelectorAll("[data-del]").forEach(btn=>{
      btn.addEventListener("click", ()=>{
        const id = btn.getAttribute("data-del");
        if(confirm("Bu ilanı silmek istiyor musun?")){
          removeJob(id);
          toast("Silindi", "İlan ve ilişkili başvurular kaldırıldı.");
          render();
        }
      });
    });
  }

  qEl?.addEventListener("input", render);
  catEl?.addEventListener("change", render);
  cityEl?.addEventListener("change", render);
  sortEl?.addEventListener("change", render);
  clearBtn?.addEventListener("click", ()=>{
    if(qEl) qEl.value="";
    if(catEl) catEl.value="";
    if(cityEl) cityEl.value="";
    if(sortEl) sortEl.value="new";
    render();
  });

  render();
}

/* ============ CREATE ============ */
function initCreate(){
  const form = document.querySelector("#createForm");
  const err = document.querySelector("#formErr");
  const ok = document.querySelector("#formOk");

  function setMsg(kind, text){
    if(err) err.textContent = kind==="err" ? text : "";
    if(ok) ok.textContent  = kind==="ok" ? text : "";
  }

  form?.addEventListener("submit", (e)=>{
    e.preventDefault();
    setMsg("err", "");
    setMsg("ok", "");

    const fd = new FormData(form);
    const title = String(fd.get("title")||"").trim();
    const category = String(fd.get("category")||"").trim();
    const city = String(fd.get("city")||"").trim();
    const district = String(fd.get("district")||"").trim();
    const price = Number(fd.get("price")||0);
    const type = String(fd.get("type")||"").trim();
    const desc = String(fd.get("desc")||"").trim();

    // Basit doğrulama
    if(title.length < 5) return setMsg("err","Başlık en az 5 karakter olmalı.");
    if(!category) return setMsg("err","Kategori seçmelisin.");
    if(city.length < 2) return setMsg("err","Şehir alanı zorunlu.");
    if(district.length < 2) return setMsg("err","İlçe alanı zorunlu.");
    if(!Number.isFinite(price) || price <= 0) return setMsg("err","Ücret 0’dan büyük olmalı.");
    if(!type) return setMsg("err","Çalışma türü seçmelisin.");
    if(desc.length < 20) return setMsg("err","Açıklama en az 20 karakter olmalı.");

    const job = {
      id: uid("job"),
      title, category, city, district,
      price,
      type,
      desc,
      createdAt: Date.now(),
    };

    addJob(job);
    setMsg("ok","İlan yayınlandı! İlanlar sayfasına yönlendiriliyorsun…");
    toast("Başarılı", "İlan LocalStorage'a kaydedildi.");

    setTimeout(()=>{ location.href = "ilanlar.html"; }, 900);
  });
}

/* ============ PROFILE ============ */
function initProfile(){
  const p = getProfile();
  const form = document.querySelector("#profileForm");
  const err = document.querySelector("#pErr");
  const ok  = document.querySelector("#pOk");
  const appsWrap = document.querySelector("#appsWrap");
  const clearAppsBtn = document.querySelector("#clearApps");

  function setMsg(kind, text){
    if(err) err.textContent = kind==="err" ? text : "";
    if(ok) ok.textContent  = kind==="ok" ? text : "";
  }

  // fill
  if(form && p){
    form.fullName.value = p.fullName || "";
    form.phone.value = p.phone || "";
    form.city.value = p.city || "";
    form.bio.value = p.bio || "";
  }

  form?.addEventListener("submit", (e)=>{
    e.preventDefault();
    setMsg("err","");
    setMsg("ok","");

    const fullName = form.fullName.value.trim();
    const phone = form.phone.value.trim();
    const city = form.city.value.trim();
    const bio = form.bio.value.trim();

    if(fullName.length < 3) return setMsg("err","Ad Soyad en az 3 karakter olmalı.");
    if(phone && phone.replaceAll(" ","").length < 10) return setMsg("err","Telefon giriyorsan en az 10 hane olmalı.");
    if(bio.length < 10) return setMsg("err","Bio en az 10 karakter olmalı.");

    saveProfile({ ...getProfile(), fullName, phone, city, bio, updatedAt: Date.now() });
    setMsg("ok","Profil kaydedildi.");
    toast("Kaydedildi", "Profil LocalStorage'a yazıldı.");
  });

  function renderApps(){
    const apps = getApps();
    const jobs = getJobs();
    if(!appsWrap) return;

    if(!apps.length){
      appsWrap.innerHTML = `<div class="card pad"><b>Henüz başvurun yok.</b><div class="p" style="margin-top:6px">İlanlar sayfasından başvuru yap.</div></div>`;
      return;
    }

    appsWrap.innerHTML = apps.map(a=>{
      const job = jobs.find(j=>j.id === a.jobId);
      const title = job?.title || "Silinmiş İlan";
      const loc = job ? `${job.city} / ${job.district}` : "—";
      return `
        <div class="card job">
          <div class="job-top">
            <div>
              <h3>${escapeHtml(title)}</h3>
              <div class="meta">
                <span>${escapeHtml(loc)}</span><span class="dot">•</span>
                <span>${escapeHtml(a.fullName)}</span><span class="dot">•</span>
                <span>${timeAgo(a.createdAt)}</span>
              </div>
            </div>
            <span class="badge">Başvuru</span>
          </div>
          <div class="desc"><b>Not:</b> ${escapeHtml(a.note || "—")}</div>
          <div class="job-actions">
            <div class="mini">Telefon: <b>${escapeHtml(a.phone || "—")}</b></div>
            <button class="btn small danger" data-app-del="${escapeHtml(a.id)}">Başvuruyu Sil</button>
          </div>
        </div>
      `;
    }).join("");

    appsWrap.querySelectorAll("[data-app-del]").forEach(btn=>{
      btn.addEventListener("click", ()=>{
        const id = btn.getAttribute("data-app-del");
        if(confirm("Bu başvuruyu silmek istiyor musun?")){
          const apps = getApps().filter(x => x.id !== id);
          localStorage.setItem("iscepe_apps_v1", JSON.stringify(apps));
          toast("Silindi", "Başvuru kaldırıldı.");
          renderApps();
        }
      });
    });
  }

  clearAppsBtn?.addEventListener("click", ()=>{
    if(confirm("Tüm başvurular silinsin mi?")){
      localStorage.setItem("iscepe_apps_v1", JSON.stringify([]));
      toast("Temizlendi", "Tüm başvurular kaldırıldı.");
      renderApps();
    }
  });

  renderApps();
}

/* ============ Shared UI ============ */
function jobCardHTML(j, opts){
  const showApply = !!opts?.showApply;
  const showDelete = !!opts?.showDelete;

  return `
    <div class="card job">
      <div class="job-top">
        <div>
          <h3>${escapeHtml(j.title)}</h3>
          <div class="meta">
            <span>${escapeHtml(j.category)}</span><span class="dot">•</span>
            <span>${escapeHtml(j.city)} / ${escapeHtml(j.district)}</span><span class="dot">•</span>
            <span>${escapeHtml(j.type)}</span><span class="dot">•</span>
            <span>${timeAgo(j.createdAt)}</span>
          </div>
        </div>
        <span class="badge">${fmtTL(j.price)}</span>
      </div>

      <div class="desc">${escapeHtml(j.desc)}</div>

      <div class="job-actions">
        <div>
          <div class="price">${fmtTL(j.price)}</div>
          <div class="mini">Kategori: <b>${escapeHtml(j.category)}</b></div>
        </div>
        <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:flex-end;">
          ${showDelete ? `<button class="btn small danger" data-del="${escapeHtml(j.id)}">İlanı Sil</button>` : ``}
          ${showApply ? `<button class="btn small primary" data-apply="${escapeHtml(j.id)}">Başvur</button>` : ``}
        </div>
      </div>
    </div>
  `;
}

function applyFlow(jobId){
  const jobs = getJobs();
  const job = jobs.find(j=>j.id === jobId);
  if(!job){
    toast("Hata", "İlan bulunamadı.");
    return;
  }

  const prof = getProfile() || {};
  const fullName = prompt("Ad Soyad:", prof.fullName || "")?.trim();
  if(!fullName || fullName.length < 3){
    toast("İptal", "Başvuru yapılmadı.");
    return;
  }
  const phone = prompt("Telefon (opsiyonel):", prof.phone || "")?.trim() || "";
  const note = prompt("Kısa not (opsiyonel):", "Müsaitim, detay konuşabiliriz.")?.trim() || "";

  addApp({
    id: uid("app"),
    jobId,
    fullName,
    phone,
    note,
    createdAt: Date.now(),
  });

  toast("Başvuru Alındı", `"${job.title}" ilanına başvurun kaydedildi.`);
}