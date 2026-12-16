const API=(location.port==="3001"&&location.protocol.startsWith("http"))?location.origin:"http://localhost:3001";
async function api(path,method="GET",body){
  const opts={method};
  if(body!==undefined){
    opts.headers={"Content-Type":"application/json"};
    opts.body=JSON.stringify(body);
  }
  const r=await fetch(API+path,opts);
  if(!r.ok)throw new Error((window.LANG==="fr"?"Erreur ":"غلطة ")+r.status);
  const txt=await r.text();
  return txt?JSON.parse(txt):null;
}
const fail=e=>{
  if(e)console.error(e);
  const fr=window.LANG==="fr";
  const net=!e||/fetch|network|load failed/i.test(e.message||"");
  const msgHtml=net
    ?(fr?`<p class="card err api-fail">Impossible de joindre l'API. Lancez <code>npm start</code> dans le terminal puis rechargez la page.</p>`:`<p class="card err api-fail">ما نجمناش نوصلو للـAPI. شغّل <code>npm start</code> في terminal، وبعد عاود حمّل الصفحة.</p>`)
    :(fr?`<p class="card err api-fail">Une erreur est survenue (${esc(e.message||"inconnue")}). Ouvrez la console (F12) pour plus de détails.</p>`:`<p class="card err api-fail">صارت غلطة في الصفحة (${esc(e.message||"خطأ غير معروف")}). حلّ الـconsole (F12) باش تشوف التفاصيل.</p>`);
  const host=document.querySelector(".auth-card")||document.querySelector("main")||document.body;
  const old=host.querySelector(".api-fail");
  if(old)old.remove();
  host.insertAdjacentHTML("afterbegin",msgHtml);
};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const LV={bac:"الباك",prepa:"التحضيرية",licence:"الإجازة"};
const daysLeft=iso=>{
  if(!iso)return -1;
  const target=new Date(iso+"T00:00:00");
  if(Number.isNaN(target.getTime()))return -1;
  const now=new Date(),today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  return Math.round((target-today)/864e5);
};
const pct=(lists,progs)=>{
  const map=new Map(lists.map(c=>[c.id,c.steps.length]));
  const t=lists.reduce((a,c)=>a+c.steps.length,0);
  const d=progs.reduce((a,p)=>{
    const max=map.get(p.checklistId)||0;
    const valid=new Set((p.done||[]).filter(i=>Number.isInteger(i)&&i>=0&&i<max));
    return a+valid.size;
  },0);
  return t?Math.min(100,Math.round(100*d/t)):0;
};
const CATN={etranger:"القراية في الخارج",ingenieur:"من الإجازة للهندسة",securite:"مناظرات الأمن"};
const bd=s=>`<bdi>${esc(s)}</bdi>`;
const left=d=>{
  if(window.LANG==="fr")return d<0?"Clôturé":d===0?"Aujourd'hui":d===1?"Demain":`Dans ${d} jours`;
  return d<0?"تسكّرت":d===0?"اليوم":d===1?"غدوة":"باقي "+(d===2?"يومين":d+" "+(d<=10?"أيام":"يوم"));
};
const readMin=t=>{
  const m=Math.max(1,Math.round(((t&&t.body)||[]).join(" ").split(/\s+/).filter(Boolean).length/180));
  if(window.LANG==="fr")return m+" min";
  return m===1?"دقيقة وحدة":m===2?"دقيقتين":m+" دقايق";
};
const isValidSrc=u=>typeof u==="string"&&/^https?:\/\//i.test(u)&&!u.includes("lien-officiel-a-ajouter");
