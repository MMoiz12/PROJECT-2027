/* ---------- Data (acts as the JSON data store) ---------- */
const proTabs = {
  "Courses": ["Introduction to Oral Anatomy", "Periodontics Basics", "Paediatric Dentistry", "Dental Radiography"],
  "Help documents": ["Sterilisation checklist", "Patient consent form guide", "Clinic hygiene protocol"],
  "Faculty resources": ["Lecture slide packs", "Exam question banks", "Teaching case library"],
  "Student resources": ["Study notes by topic", "Practical lab guides", "Exam revision planner"],
  "Case studies": ["Managing severe gum disease", "Root canal in a molar: step by step", "Orthodontic care for teenagers"]
};
const patient = [
  ["Tooth decay (cavities)", "Decay happens when plaque acid wears down enamel. Brush twice a day with fluoride toothpaste, cut down sugary snacks and visit your dentist every six months."],
  ["Gum disease", "Red, swollen or bleeding gums are early warning signs. Floss daily and get a professional clean. Untreated gum disease can loosen teeth."],
  ["Bad breath", "Most bad breath comes from bacteria on the tongue and between teeth. Brush your tongue, floss, drink water and see a dentist if it persists."],
  ["Tooth sensitivity", "Pain with hot or cold food can mean worn enamel or exposed roots. Use a sensitivity toothpaste and ask your dentist to check for cavities."],
  ["Care for children", "Start cleaning teeth as soon as the first one appears. Use a rice-grain smear of fluoride toothpaste under age 3."]
];
const research = [
  ["Document","Fluoride and enamel strength: a review","📄"], ["Video","How dental implants bond with bone","🎬"],
  ["Document","Link between gum disease and heart health","📄"], ["Video","Laser treatment for cavities","🎬"],
  ["Document","Sugar-free gum and plaque reduction","📄"], ["Video","3D-printed crowns explained","🎬"]
];
const products = [
  ["Fluoride Toothpaste","Toothpaste","🧴"], ["Whitening Toothpaste","Toothpaste","🧴"],
  ["Soft Bristle Brush","Brushes","🪥"], ["Interdental Brush Set","Brushes","🪥"],
  ["Kids Strawberry Gel","Kids","🍓"], ["Kids Character Brush","Kids","🧸"],
  ["Electric Toothbrush","Electric","🔋"], ["Water Flosser","Electric","💧"]
];
const gallery = ["🦷","🪥","😁","🏥","🧑‍⚕️","🧴","🔬","🍎"];
const colors = ["#d6f1ea","#ffe7a8","#cfe3ff","#ffd9d9"];

/* ---------- Page switching (SPA with fade) ---------- */
const pages = document.querySelectorAll(".page"), links = document.querySelectorAll(".menu .nav-link");
function go(id){
  if(!document.getElementById(id)) id = "home";
  pages.forEach(p=>{p.classList.remove("fade","show")});
  const t = document.getElementById(id);
  t.classList.add("show");
  requestAnimationFrame(()=>requestAnimationFrame(()=>t.classList.add("fade")));
  links.forEach(l=>l.classList.toggle("active", l.dataset.go===id));
  history.replaceState(null,"","#"+id); window.scrollTo(0,0);
  const m = bootstrap.Collapse.getInstance(document.getElementById("menu")); if(m) m.hide();
}
document.addEventListener("click", e=>{
  const el = e.target.closest("[data-go]"); if(!el) return;
  e.preventDefault(); go(el.dataset.go);
});

/* ---------- Visitor counter ---------- */
let visits = 0;
try{ visits = (+localStorage.getItem("bd_visits")||0)+1; localStorage.setItem("bd_visits",visits); }catch(e){ visits = 1; }
document.getElementById("visitCount").textContent = String(visits).padStart(4,"0");

/* ---------- Professional education tabs ---------- */
const tabs = document.getElementById("proTabs"), tc = document.getElementById("proContent");
Object.entries(proTabs).forEach(([name,items],i)=>{
  tabs.insertAdjacentHTML("beforeend",`<li class="nav-item"><button class="nav-link ${i?"":"active"}" data-bs-toggle="pill" data-bs-target="#pt${i}">${name}</button></li>`);
  tc.insertAdjacentHTML("beforeend",`<div class="tab-pane fade ${i?"":"show active"}" id="pt${i}"><div class="row g-3">${items.map(x=>`<div class="col-md-4"><div class="card-x"><h3 class="h5">${x}</h3><p class="mb-0">Open the full guide in your student portal.</p></div></div>`).join("")}</div></div>`);
});

/* ---------- Patient accordion ---------- */
document.getElementById("patAcc").innerHTML = patient.map(([q,a],i)=>`
 <div class="accordion-item"><h3 class="accordion-header"><button class="accordion-button ${i?"collapsed":""}" data-bs-toggle="collapse" data-bs-target="#pa${i}">${q}</button></h3>
 <div id="pa${i}" class="accordion-collapse collapse ${i?"":"show"}" data-bs-parent="#patAcc"><div class="accordion-body">${a}</div></div></div>`).join("");

/* ---------- Generic filter buttons ---------- */
function filters(box, list, onPick){
  box.className="filters mb-3";
  box.innerHTML = list.map((f,i)=>`<button class="btn ${i?"":"on"}">${f}</button>`).join("");
  box.addEventListener("click",e=>{
    const b=e.target.closest("button"); if(!b) return;
    box.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b)); onPick(b.textContent);
  });
}

/* ---------- Research ---------- */
function showRes(f){
  document.getElementById("resList").innerHTML = research.filter(r=>f==="All"||r[0]===f).map(r=>
   `<div class="col-md-4"><div class="card-x"><div class="emoji">${r[2]}</div><span class="badge text-bg-info">${r[0]}</span><h3 class="h5 mt-2">${r[1]}</h3></div></div>`).join("");
}
filters(document.getElementById("resFilter"),["All","Document","Video"],showRes); showRes("All");

/* ---------- Products with ratings ---------- */
let ratings = {}; try{ ratings = JSON.parse(localStorage.getItem("bd_ratings")||"{}"); }catch(e){}
function showProd(f){
  document.getElementById("prodList").innerHTML = products.map((p,i)=>[p,i]).filter(([p])=>f==="All"||p[1]===f).map(([p,i])=>{
    const r = ratings[i]||0;
    return `<div class="col-sm-6 col-lg-3"><div class="card-x text-center"><div class="emoji">${p[2]}</div><h3 class="h6 mt-2">${p[0]}</h3><small>${p[1]}</small>
    <div class="stars" data-i="${i}" aria-label="Rate this product">${[1,2,3,4,5].map(n=>`<button data-n="${n}" class="${n<=r?"on":""}" aria-label="${n} stars">★</button>`).join("")}</div>
    <small>${r?`You rated ${r}/5`:"Not rated yet"}</small></div></div>`;}).join("");
}
let curF = "All";
filters(document.getElementById("prodFilter"),["All","Toothpaste","Brushes","Kids","Electric"],f=>{curF=f;showProd(f);}); showProd("All");
document.getElementById("prodList").addEventListener("click",e=>{
  const b=e.target.closest(".stars button"); if(!b) return;
  ratings[b.parentElement.dataset.i]=+b.dataset.n;
  try{localStorage.setItem("bd_ratings",JSON.stringify(ratings));}catch(x){}
  showProd(curF);
});

/* ---------- Gallery ---------- */
document.getElementById("galList").innerHTML = gallery.map((g,i)=>`<div class="col-6 col-md-3"><div class="gal-tile" style="background:${colors[i%4]}" data-g="${g}">${g}</div></div>`).join("");
document.getElementById("galList").addEventListener("click",e=>{
  const t=e.target.closest(".gal-tile"); if(!t) return;
  document.getElementById("galBig").textContent=t.dataset.g;
  new bootstrap.Modal("#galModal").show();
});

/* ---------- Queries form ---------- */
document.getElementById("qForm").addEventListener("submit",e=>{
  e.preventDefault();
  const f=e.target, ok=f.checkValidity();
  [...f.elements].forEach(el=>el.classList&&el.classList.toggle("is-invalid",el.required&&!el.checkValidity()));
  document.getElementById("qOk").textContent = ok?"Thank you. We will reply by email.":"";
  if(ok) f.reset();
});

/* ---------- Ticker: date, time, location ---------- */
let place = "Location not shared";
if(navigator.geolocation){
  navigator.geolocation.getCurrentPosition(
    p=>place=`Location: ${p.coords.latitude.toFixed(3)}, ${p.coords.longitude.toFixed(3)}`,
    ()=>place="Location blocked. Allow it in your browser to show it here.");
}
function tick(){
  const d=new Date();
  document.getElementById("tickerText").textContent =
   `Welcome to Belleville Dental  |  ${d.toLocaleDateString(undefined,{weekday:"long",year:"numeric",month:"long",day:"numeric"})}  |  ${d.toLocaleTimeString()}  |  ${place}  |  Brush twice a day, floss once a day.`;
}
tick(); setInterval(tick,1000);

go(location.hash.slice(1)||"home");
