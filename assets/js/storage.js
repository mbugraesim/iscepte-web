// assets/js/storage.js
const LS_KEYS = {
  JOBS: "iscepe_jobs_v1",
  APPS: "iscepe_apps_v1",
  PROFILE: "iscepe_profile_v1",
};

function uid(prefix="id"){
  return `${prefix}_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function readJSON(key, fallback){
  try{
    const raw = localStorage.getItem(key);
    if(!raw) return fallback;
    return JSON.parse(raw);
  }catch(e){
    return fallback;
  }
}

function writeJSON(key, value){
  localStorage.setItem(key, JSON.stringify(value));
}

function seedIfEmpty(){
  const jobs = readJSON(LS_KEYS.JOBS, null);
  if(Array.isArray(jobs) && jobs.length) return;

  const now = Date.now();
  const demo = [
    {
      id: uid("job"),
      title: "Ev Temizliği (1 Gün)",
      category: "Temizlik",
      city: "İstanbul",
      district: "Kadıköy",
      price: 1800,
      type: "Günlük",
      desc: "1+1 ev, genel temizlik. Malzemeler evde mevcut. Sabah 10:00 - 17:00 arası.",
      createdAt: now - 1000 * 60 * 60 * 20,
    },
    {
      id: uid("job"),
      title: "Nakliye Yardımcısı",
      category: "Taşıma",
      city: "Ankara",
      district: "Çankaya",
      price: 2200,
      type: "Günlük",
      desc: "2+1 ev taşıma, asansörlü. 2 kişi daha var. Öğle yemeği bizden.",
      createdAt: now - 1000 * 60 * 60 * 38,
    },
    {
      id: uid("job"),
      title: "Bahçe Budama & Çim Biçme",
      category: "Bahçe",
      city: "İzmir",
      district: "Bornova",
      price: 1500,
      type: "İş Başı",
      desc: "Küçük bahçe, çim biçme ve ağaç budama. Ekipman mevcut.",
      createdAt: now - 1000 * 60 * 60 * 70,
    },
  ];
  writeJSON(LS_KEYS.JOBS, demo);
  writeJSON(LS_KEYS.APPS, []);
  writeJSON(LS_KEYS.PROFILE, {
    fullName: "Misafir Kullanıcı",
    phone: "",
    city: "",
    bio: "Profilini düzenleyip başvurularını takip edebilirsin.",
    createdAt: now,
  });
}

function getJobs(){
  seedIfEmpty();
  return readJSON(LS_KEYS.JOBS, []);
}
function addJob(job){
  const jobs = getJobs();
  jobs.unshift(job);
  writeJSON(LS_KEYS.JOBS, jobs);
  return job;
}
function removeJob(jobId){
  const jobs = getJobs().filter(j => j.id !== jobId);
  writeJSON(LS_KEYS.JOBS, jobs);

  // ilişkili başvuruları da sil
  const apps = getApps().filter(a => a.jobId !== jobId);
  writeJSON(LS_KEYS.APPS, apps);
}
function getApps(){
  seedIfEmpty();
  return readJSON(LS_KEYS.APPS, []);
}
function addApp(app){
  const apps = getApps();
  apps.unshift(app);
  writeJSON(LS_KEYS.APPS, apps);
  return app;
}
function getProfile(){
  seedIfEmpty();
  return readJSON(LS_KEYS.PROFILE, null);
}
function saveProfile(profile){
  writeJSON(LS_KEYS.PROFILE, profile);
  return profile;
}

function stats(){
  const jobs = getJobs();
  const apps = getApps();
  const byCat = {};
  for(const j of jobs){
    byCat[j.category] = (byCat[j.category] || 0) + 1;
  }
  return {
    jobsCount: jobs.length,
    appsCount: apps.length,
    topCategory: Object.entries(byCat).sort((a,b)=>b[1]-a[1])[0]?.[0] || "—",
  };
}