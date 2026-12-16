function parseWeightedTags(spec){
  return String(spec||"").split("+").filter(Boolean).map(tok=>{
    const [code,w]=tok.split(":");
    return [code,w?Number(w):1];
  });
}

function runQuiz(box,qs,done){
  const ans=[];let i=0;
  (function show(){
    if(i>=qs.length)return done(ans);
    const q=qs[i];
    box.innerHTML=`<div class="q-head"><span class="chip">${tr(`سؤال ${i+1} من ${qs.length}`,`Question ${i+1} sur ${qs.length}`)}</span></div><div class="pbar"><i style="width:${100*i/qs.length}%"></i></div><h3 class="q-t">${esc(q[0])}</h3>`+
      q.slice(1).map((o,k)=>`<button type="button" class="qopt" data-k="${k}"><span>${esc(o.split("|")[0])}</span>${ic(isFr()?"chevR":"chevL")}</button>`).join("")+
      (i?`<p><button type="button" class="link" id="back">${tr("السؤال اللي قبل","Question précédente")}</button></p>`:"");
    box.querySelectorAll(".qopt").forEach(b=>b.onclick=()=>{ans[i]=q[+b.dataset.k+1].split("|")[1];i++;show()});
    const bk=box.querySelector("#back");if(bk)bk.onclick=()=>{i--;show()};
  })();
}

function runLikertQuiz(box,qs,done){
  const scale=[
    [1,tr("لا أوافق إطلاقا","Pas du tout d'accord")],
    [2,tr("لا أوافق","Plutôt pas d'accord")],
    [3,tr("محايد","Neutre")],
    [4,tr("أوافق","Plutôt d'accord")],
    [5,tr("أوافق تماما","Tout à fait d'accord")]
  ];
  const ans=[];let i=0;
  (function show(){
    if(i>=qs.length)return done(ans);
    const [text,dim]=qs[i][0].split("|");
    box.innerHTML=`<div class="q-head"><span class="chip">${tr(`عبارة ${i+1} من ${qs.length}`,`Affirmation ${i+1} sur ${qs.length}`)}</span></div><div class="pbar"><i style="width:${100*i/qs.length}%"></i></div><h3 class="q-t">${esc(text)}</h3>`+
      `<div class="likert">${scale.map(([v,lbl])=>`<button type="button" class="lk-btn${ans[i]&&ans[i].v===v?" sel":""}" data-v="${v}"><b>${v}</b><span>${esc(lbl)}</span></button>`).join("")}</div>`+
      (i?`<p style="margin-top:12px"><button type="button" class="link" id="back">${tr("العبارة اللي قبل","Affirmation précédente")}</button></p>`:"");
    box.querySelectorAll(".lk-btn").forEach(b=>b.onclick=()=>{ans[i]={dim,v:+b.dataset.v};i++;show()});
    const bk=box.querySelector("#back");if(bk)bk.onclick=()=>{i--;show()};
  })();
}

function scoreRiasec(ans){
  const dims=["R","I","A","S","E","C"];
  const sum=Object.fromEntries(dims.map(d=>[d,0]));
  const cnt=Object.fromEntries(dims.map(d=>[d,0]));
  ans.forEach(({dim,v})=>{if(dim in sum){sum[dim]+=v;cnt[dim]+=1;}});
  const scores={};
  dims.forEach(d=>{
    const c=cnt[d];
    scores[d]=c?Math.round(100*(sum[d]-c)/(4*c)):0;
  });
  const sorted=[...dims].sort((a,b)=>scores[b]-scores[a]);
  const code=sorted.slice(0,3).join("");
  return {code,scores,sorted,date:new Date().toISOString().slice(0,10)};
}

function rank(ans,dom,qs,n=3){
  const earned={},maxPos={};
  Object.keys(dom||{}).forEach(c=>{earned[c]=0;maxPos[c]=0;});
  ans.forEach(a=>parseWeightedTags(a).forEach(([c,w])=>{earned[c]=(earned[c]||0)+w;}));
  if(Array.isArray(qs)&&qs.length){
    qs.forEach(q=>{
      const qMax={};
      q.slice(1).forEach(o=>{
        parseWeightedTags(o.split("|")[1]).forEach(([c,w])=>{
          if(w>(qMax[c]||0))qMax[c]=w;
        });
      });
      Object.entries(qMax).forEach(([c,w])=>{maxPos[c]=(maxPos[c]||0)+w;});
    });
  }
  return Object.keys(earned)
    .map(c=>{
      const denom=maxPos[c]||ans.length||1;
      const s=Math.min(100,Math.round(100*earned[c]/denom));
      return {c,n:dom[c],s};
    })
    .sort((a,b)=>b.s-a.s)
    .slice(0,n);
}

const topHtml=(top,l,eligibleMap)=>top.map((x,i)=>{
  const frD=isFr()&&x.c&&I18N_FR.domaines[l+"-"+x.c]?I18N_FR.domaines[l+"-"+x.c].nom:x.n;
  let eligBadge="";
  if(eligibleMap&&x.c){
    const cnt=eligibleMap.get(x.c)||0;
    eligBadge=cnt>0
      ?`<span class="chip green" style="font-size:11px">✓ ${tr(`متاح لشعبتك (${cnt})`,`Compatible (${cnt})`)}</span>`
      :`<span class="chip grey" style="font-size:11px">${tr("تثبّت من شروط الشعبة","Vérifier l'éligibilité")}</span>`;
  }
  const inner=`<div class="rk-h"><span>${esc(frD)} ${eligBadge}</span><b>${x.s}%</b></div><div class="pbar"><i style="width:${x.s}%"></i></div>`;
  return x.c?`<a class="rk lnk${i?"":" first"}" href="domaine.html?d=${x.c}&l=${l}">${inner}<span class="more">${tr("شوف التفاصيل وحظوظك ←","Voir les détails et tes chances →")}</span></a>`:`<div class="rk${i?"":" first"}">${inner}</div>`;
}).join("");

function riasecResultHtml(r,types,userLevel,allDomaines=[]){
  const dims=["R","I","A","S","E","C"];
  const sorted=[...dims].sort((a,b)=>(r.scores[b]||0)-(r.scores[a]||0));
  const topCode=r.code||sorted.slice(0,3).join("");
  const primaryRaw=types.find(t=>t.id===topCode[0])||types[0];
  const primary=trRiasec(primaryRaw);
  const lvl=userLevel==="prepa"?"prepa":"bac";
  const domKey=lvl==="prepa"?"domainsPrepa":"domainsBac";
  const domCodes=primaryRaw&&primaryRaw[domKey]?primaryRaw[domKey]:[];
  const bars=sorted.map((d,idx)=>{
    const t=trRiasec(types.find(x=>x.id===d)||{id:d,name:d});
    const val=r.scores[d]||0;
    return `<div class="rk${idx===0?" first":""}"><div class="rk-h"><span><strong>${d}</strong> — ${esc(t.name)}</span><b>${val}%</b></div><div class="pbar"><i style="width:${val}%"></i></div></div>`;
  }).join("");
  const domChips=domCodes.map(c=>{
    const rawD=allDomaines.find(x=>x.id===lvl+"-"+c);
    const dObj=I18N_FR.domaines[lvl+"-"+c];
    const lbl=isFr()?(dObj?dObj.nom:c):(rawD?rawD.nom:c);
    return `<a class="chip blue" style="text-decoration:none" href="domaine.html?d=${c}&l=${lvl}">${esc(lbl)} ${tr("←","→")}</a>`;
  }).join("");
  return `<div class="riasec-head"><span class="big">${esc(topCode)}</span><div><h3 class="t" style="margin:0">${esc(primary.name)}</h3><p class="muted">${tr("كود هولاند (RIASEC) الخاص بيك","Votre code Holland (RIASEC)")}</p></div></div>`+
    `<div class="res-resp"><p>${esc(primary.summary)}</p><p style="margin-top:6px"><strong>${tr("مهن مقترحة : ","Métiers adaptés : ")}</strong>${esc(primary.jobs)}.</p></div>`+
    `<div class="riasec-bars">${bars}</div>`+
    (domChips?`<div style="margin-top:14px"><p class="muted" style="margin-bottom:8px">${tr("مجالات قريبة لميولك في المنصة :","Domaines recommandés sur Khotwa :")}</p><div class="sc-list">${domChips}</div></div>`:"");
}
