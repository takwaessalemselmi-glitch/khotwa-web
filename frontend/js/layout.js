const $=s=>document.querySelector(s);
const IC={
 home:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
 compass:'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
 folder:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
 news:'<path d="M5 4h12a2 2 0 0 1 2 2v13a1 1 0 0 1-1 1H6a3 3 0 0 1-3-3V6a2 2 0 0 1 2-2z"/><path d="M8 9h8M8 13h8M8 17h5"/>',
 bulb:'<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.3 1 2.1h5c0-.8.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
 bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 0 0 4 0"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
 x:'<path d="M6 6l12 12M18 6 6 18"/>',
 arrow:'<path d="M19 12H5m6-6-6 6 6 6"/>',
 chevL:'<path d="m15 6-6 6 6 6"/>',chevR:'<path d="m9 6 6 6-6 6"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8"/><path d="M12 3a13 13 0 0 1 0 18M12 3a13 13 0 0 0 0 18"/>'};
const ic=(n,c="ic")=>`<svg class="${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
function confirmBox({icon="🚪",title,text,yes,no,danger=true}){
  const noTxt=no||tr("إلغاء","Annuler");
  return new Promise(res=>{
    const m=document.createElement("div");m.className="modal";
    m.innerHTML=`<div class="modal-box" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="m-ic">${icon}</div><h3>${esc(title)}</h3><p class="muted">${esc(text)}</p><div class="m-btns"><button class="btn ${danger?"red":""}" data-v="1">${esc(yes)}</button><button class="btn sec" data-v="0">${esc(noTxt)}</button></div></div>`;
    const key=e=>{if(e.key==="Escape")close(false)};
    const close=v=>{document.removeEventListener("keydown",key);m.remove();res(v)};
    m.onclick=e=>{if(e.target===m)return close(false);const b=e.target.closest("[data-v]");if(b)close(b.dataset.v==="1")};
    document.addEventListener("keydown",key);document.body.append(m);m.querySelector('[data-v="0"]').focus();
  });
}
(()=>{
  if(isFr()){
    Object.assign(LV,I18N_FR.levels);
    for(const [k,v] of Object.entries(I18N_FR.cats))CATN[k]=v.t;
  }
  const h0=location.pathname.split("/").pop()||"index.html";
  if(isFr()&&I18N_FR.pageTitles[h0]){
    document.title=I18N_FR.pageTitles[h0].doc;
  }
  if(document.body.classList.contains("auth")){
    const lb=$("#lang-btn");
    if(lb){
      lb.textContent=isFr()?"عربي":"FR";
      lb.onclick=()=>setLang(isFr()?"ar":"fr");
    }
    return;
  }
  const here=h0==="domaine.html"?"niveau.html":h0,main=$("main"),b=document.body;
  const pageMeta=(isFr()&&I18N_FR.pageTitles[h0])||{title:b.dataset.title||"",sub:b.dataset.sub||""};
  const L=[
    ["index.html",tr("الرئيسية","Accueil"),"home"],
    ["niveau.html",tr("المستوى","Niveau"),"compass"],
    ["papiers.html",tr("الأوراق","Papiers"),"folder","nb-docs"],
    ["actualites.html",tr("الأخبار","Actualités"),"news","nb-news"],
    ["astuces.html",tr("النصائح","Conseils"),"bulb","nb-tips"],
    ["dashboard.html",tr("حسابي","Mon Espace"),"user"]
  ];
  const nav=L.map(([f,t,i,id])=>`<a href="${f}"${f===here?' class="active" aria-current="page"':""}><span class="nl">${ic(i)}<span>${t}</span></span>${id?`<span class="nb hidden" id="${id}"></span>`:""}</a>`).join("");
  const userHtml=u=>u
    ?`<div class="sb-user" id="sb-user"><div class="su-row"><span class="avatar">🎓</span><div><p class="su-name">${esc(u.prenom)} ${esc(u.nom)}</p><p class="su-sub">${LV[u.level]||""} • ${tr("تونس","Tunisie")}</p></div></div></div>`
    :`<div class="sb-user" id="sb-user"><p class="su-name">${tr("ما عندكش حساب؟","Pas encore de compte ?")}</p><p class="su-sub">${tr("اعمل حساب باش تحفظ تقدّمك ونتائجك.","Créez un compte pour sauvegarder votre progression.")}</p><a class="btn full" href="inscription.html">${tr("سجّل توا","S'inscrire")}</a></div>`;
  const shell=document.createElement("div");shell.className="app";
  shell.innerHTML=`<div class="backdrop hidden" id="bd"></div>
  <aside class="sidebar" id="sb"><div class="sb-top"><div class="sb-brand-row"><a class="brand" href="index.html" aria-label="${tr("خطوة، الصفحة الرئيسية","Khotwa, Accueil")}"><img class="brand-logo" src="assets/logo.jpg" alt="Khotwa خطوة"><small>${tr("منصة الطالب التونسي","Plateforme de l'étudiant tunisien")}</small></a><button class="iconbtn sb-close" id="sbc" aria-label="${tr("سكّر القائمة","Fermer le menu")}">${ic("x")}</button></div><nav class="navl" aria-label="${tr("القائمة الرئيسية","Menu principal")}">${nav}</nav></div>${userHtml(Auth.me)}</aside>
  <div class="workspace"><header class="topbar"><div class="tb-l"><button class="iconbtn burger" id="burger" aria-label="${tr("حلّ القائمة","Ouvrir le menu")}" aria-expanded="false">${ic("menu")}</button><div><h2>${esc(pageMeta.title)}</h2><p class="sub tb-sub">${esc(pageMeta.sub)}</p></div></div>
  <div class="tb-r"><form class="gsearch" id="gs" role="search">${ic("search")}<input type="search" id="gq" placeholder="${tr("لوّج على عرض ولا منحة…","Rechercher un concours ou une bourse…")}" aria-label="${tr("لوّج على عرض ولا منحة","Rechercher un concours ou une bourse")}"></form>
  <button type="button" class="lang-btn" id="lang-btn" aria-label="${tr("تبديل اللغة للفرنسية","Passer en arabe")}">${ic("globe")}<span>${isFr()?"عربي":"FR"}</span></button>
  <div class="bellw${Auth.me?"":" hidden"}" id="bellw"><button class="iconbtn" id="bell" aria-label="${tr("الإشعارات","Notifications")}" aria-expanded="false">${ic("bell")}<span class="bdot hidden" id="bdot"></span></button>
  <div class="notif hidden" id="nd"><div class="nh"><span>${tr("الإشعارات والتنبيهات","Notifications & Alertes")}</span><button type="button" id="mr">${tr("علّم الكل كمقروء","Tout marquer lu")}</button></div><div id="nl"><p class="muted">${tr("نحضّر في التنبيهات…","Chargement des alertes…")}</p></div></div></div></div></header></div>`;
  b.prepend(shell);
  const ws=shell.querySelector(".workspace");ws.append(main);
  const f=document.createElement("footer");f.textContent=tr("خطوة، مشروع ويب 2026/2027. المعلومات المعروضة أمثلة، لازم تتأكد منها في المواقع الرسمية.","Khotwa, projet web 2026/2027. Vérifiez toujours les dates et conditions sur les portails officiels.");ws.append(f);
  const sb=$("#sb"),bk=$("#bd"),burger=$("#burger");
  const side=o=>{sb.classList.toggle("open",o);bk.classList.toggle("hidden",!o);burger.setAttribute("aria-expanded",String(o))};
  burger.onclick=()=>side(true);$("#sbc").onclick=()=>side(false);bk.onclick=()=>side(false);
  $("#lang-btn").onclick=()=>setLang(isFr()?"ar":"fr");
  $("#gs").onsubmit=e=>{e.preventDefault();location.href="actualites.html?q="+encodeURIComponent($("#gq").value.trim())};
  const nd=$("#nd"),bell=$("#bell");
  bell.onclick=e=>{e.stopPropagation();const open=nd.classList.toggle("hidden");bell.setAttribute("aria-expanded",String(!open))};
  document.addEventListener("click",e=>{if(!nd.contains(e.target)&&e.target!==bell){nd.classList.add("hidden");bell.setAttribute("aria-expanded","false")}});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"){nd.classList.add("hidden");bell.setAttribute("aria-expanded","false");side(false)}});
  let cachedNews=null,cachedCk=null,cachedTips=null;
  const refresh=async()=>{
    try{
      let me=Auth.me;
      if(me){try{me=await Auth.sync()}catch{}}
      const sbUser=$("#sb-user");
      if(sbUser)sbUser.outerHTML=userHtml(me);
      $("#bellw").classList.toggle("hidden",!me);
      if(!cachedNews||!cachedCk||!cachedTips){
        [cachedNews,cachedCk,cachedTips]=await Promise.all([api("/news"),api("/checklists"),api("/tips")]);
      }
      const news=cachedNews,ck=cachedCk,tips=cachedTips;
      const open=news.filter(n=>daysLeft(n.deadline)>=0).sort((a,c)=>a.deadline.localeCompare(c.deadline));
      if(open.some(n=>daysLeft(n.deadline)<=7)){const x=$("#nb-news");x.textContent=tr("عاجل","Urgent");x.className="nb red"}
      if(!me){$("#nb-docs").classList.add("hidden");$("#nb-tips").classList.add("hidden");return;}
      const items=open.slice(0,4),key=items.map(n=>n.id).join(",");
      $("#nl").innerHTML=items.map(raw=>{
        const n=trNews(raw),d=daysLeft(n.deadline);
        return `<div class="ni${d<=7?" red":""}"><i></i><div><b>${esc(n.title)}</b><span>${tr("آخر أجل : ","Échéance : ")}${bd(n.deadline)} (${left(d)})</span></div></div>`;
      }).join("")||`<p class="muted">${tr("ما فماش آجال قريبة.","Aucune échéance proche.")}</p>`;
      if(items.length&&localStorage.getItem("khotwa_seen")!==key)$("#bdot").classList.remove("hidden");
      $("#mr").onclick=()=>{localStorage.setItem("khotwa_seen",key);$("#bdot").classList.add("hidden")};
      const pr=await api("/progress?userId="+encodeURIComponent(me.id));
      const ckMap=new Map(ck.map(c=>[c.id,c.steps.length]));
      const tot=ck.reduce((a,c)=>a+c.steps.length,0);
      const dn=pr.reduce((a,p)=>a+new Set((p.done||[]).filter(i=>Number.isInteger(i)&&i>=0&&i<(ckMap.get(p.checklistId)||0))).size,0);
      const tipIds=new Set(tips.map(t=>t.id));
      const readCnt=((me.read)||[]).filter(id=>tipIds.has(id)).length;
      const set=(id,t)=>{const x=$(id);if(x){x.textContent=t;x.classList.remove("hidden")}};
      set("#nb-docs",dn+"/"+tot);set("#nb-tips",readCnt+"/"+tips.length);
    }catch(e){
      console.warn("layout:",e);
      const nl=$("#nl");
      if(nl)nl.innerHTML=`<p class="muted">${tr("ما نجمناش نحمّلو التنبيهات.","Impossible de charger les alertes.")}</p>`;
    }
  };
  window.refreshLayoutBadges=refresh;
  refresh();
})();
