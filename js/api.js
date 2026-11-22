// 1. Raccourcis indispensables pour le DOM (Sinon le site plante)
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

// 2. Configuration API
const API="http://localhost:3001";
async function api(path,method="GET",body){
  const r=await fetch(API+path,{method,headers:{"Content-Type":"application/json"},body:body?JSON.stringify(body):undefined});
  if(!r.ok)throw new Error("Erreur "+r.status);
  return r.json();
}

const fail=e=>{
  if(e)console.error(e);
  const net=!e||/fetch|network|load failed/i.test(e.message||"");
  const main = $("main") || document.body;
  if(main) main.insertAdjacentHTML("afterbegin",net?`<p class="card err">Impossible de joindre l'API. Lance <code>npm run api</code> dans un terminal.</p>`:`<p class="card err">Une erreur est survenue (${esc(e.message)}).</p>`);
};

// 3. Utilitaires globaux
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const LV={bac:"Bac",prepa:"Prépa",licence:"Licence"};
const daysLeft=iso=>Math.ceil((new Date(iso+"T23:59:59")-new Date())/864e5);
const pct=(lists,progs)=>{if(!lists||!progs)return 0; const t=lists.reduce((a,c)=>a+(c.steps?c.steps.length:0),0),d=progs.reduce((a,p)=>a+(p.done?p.done.length:0),0);return t?Math.min(100,Math.round(100*d/t)):0};
const topHtml = (top) => top ? top.map(t => `<p>${esc(t.n)} : <strong>${t.s}</strong></p>`).join("") : "";

// 4. Moteur du Quiz MBTI (MANQUANT AUPARAVANT)
const runQuiz = (container, questions, onComplete) => {
  let current = 0;
  const answers = [];
  const render = () => {
    if (current >= questions.length) return onComplete(answers);
    const q = questions[current];
    let html = `<h3>سؤال ${current + 1} / ${questions.length}</h3><p class="big" style="margin-bottom:20px;">${q[0]}</p><div class="grid">`;
    for (let i = 1; i < q.length; i++) {
      const [text, value] = q[i].split("|");
      html += `<button class="btn sec" style="padding:15px; font-size:1.1em;" data-val="${value}">${text}</button>`;
    }
    html += `</div>`;
    container.innerHTML = html;
    container.querySelectorAll("button").forEach(btn => {
      btn.onclick = () => {
        answers.push(btn.getAttribute("data-val"));
        current++;
        render();
      };
    });
  };
  render();
};