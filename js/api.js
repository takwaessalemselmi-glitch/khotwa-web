const API="http://localhost:3001";
async function api(path,method="GET",body){
  const r=await fetch(API+path,{method,headers:{"Content-Type":"application/json"},body:body?JSON.stringify(body):undefined});
  if(!r.ok)throw new Error("Erreur "+r.status);
  return r.json();
}
const fail=e=>{
  if(e)console.error(e);
  const net=!e||/fetch|network|load failed/i.test(e.message||"");
  document.querySelector("main").insertAdjacentHTML("afterbegin",net?`<p class="card err">Impossible de joindre l'API. Lance <code>npm run api</code> dans un terminal, puis recharge la page.</p>`:`<p class="card err">Une erreur est survenue dans la page (${esc(e.message)}). Ouvre la console (F12) pour les détails.</p>`);
};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const LV={bac:"Bac",prepa:"Prépa",licence:"Licence"};
const daysLeft=iso=>Math.ceil((new Date(iso+"T23:59:59")-new Date())/864e5);
const pct=(lists,progs)=>{const t=lists.reduce((a,c)=>a+c.steps.length,0),d=progs.reduce((a,p)=>a+p.done.length,0);return t?Math.min(100,Math.round(100*d/t)):0};
const CATN={etranger:"Études à l'étranger",ingenieur:"Licence vers ingénieur",securite:"Concours sécurité"};
