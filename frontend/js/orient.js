const MAXC={bac:10,prepa:5};
const ST={
  sure:[tr("مضمون","Assuré"),"green"],
  prob:[tr("ممكن برشا","Très probable"),"blue"],
  unsure:[tr("مش مضمون","Incertain"),"amber"],
  hard:[tr("صعيب","Difficile"),"red"],
  na:[tr("شعبتك ما تقبلهاش","Filière non éligible"),"grey"],
  miss:[tr("ناقصة معطيات","Données manquantes"),"grey"]
};
const ORD={sure:0,prob:1,unsure:2,hard:3,na:4,miss:5};
const bacLine=s=>s.T==null?"":(isFr()
  ?`Score <bdi>${s.T}</bdi>${s.bonus?" (+7%)":""} · Seuil <bdi>${s.score}</bdi> · Écart <bdi>${s.diff>0?"+":""}${s.diff}</bdi>`
  :`سكورك <bdi>${s.T}</bdi>${s.bonus?" (+7%)":""} · آخر موجه <bdi>${s.score}</bdi> · الفارق <bdi>${s.diff>0?"+":""}${s.diff}</bdi>`);
const prepaLine=s=>s.rank==null?"":(isFr()
  ?`Rang <bdi>#${s.rank}</bdi> · Dernier admis <bdi>#${s.last}</bdi>${s.est?" (est.)":""} · <bdi>${s.places}</bdi> places`
  :`ترتيبك <bdi>#${s.rank}</bdi> · آخر مقبول <bdi>#${s.last}</bdi>${s.est?" (تقديري)":""} · <bdi>${s.places}</bdi> مقعد`);
const PREP=isFr()?I18N_FR.prep:{MP:"رياضيات-فيزياء (MP)",PC:"فيزياء-كيمياء (PC)",PT:"فيزياء-تكنولوجيا (PT)",BG:"البيولوجيا والجيولوجيا (BG)"};
const r2=x=>Math.round(x*100)/100;
const fgOf=(sec,g)=>r2(Object.entries(sec.fg).reduce((a,[k,c])=>a+(+g[k]||0)*c,0));
const stChip=s=>`<span class="chip ${ST[s.k][1]}">${ST[s.k][0]}</span>`;
/* Bac : T = FG + matières de la formation, +7 % si la formation est dans ta zone (التنفيل الجغرافي) */
function bacStatus(f,u,secs,regs){
  const p=u&&u.profile;if(!p||!p.grades||!p.section)return{k:"miss"};
  const sd=f.by[p.section];if(!sd)return{k:"na"};
  const sec=secs.find(s=>s.id===p.section);if(!sec)return{k:"na"};
  const g=p.grades;
  if([...Object.keys(sec.fg),...Object.keys(sd.ex)].some(k=>g[k]==null||g[k]===""))return{k:"miss"};
  let T=fgOf(sec,g)+Object.entries(sd.ex).reduce((a,[k,c])=>a+g[k]*c,0);
  const gr=id=>(regs.find(r=>r.id===id)||{}).group;
  const bonus=!!(f.geo&&p.region&&gr(p.region)&&gr(p.region)===gr(f.gov));
  if(bonus)T*=1.07;
  const d=T-sd.score;
  return{k:d>=8?"sure":d>=2?"prob":d>=-4?"unsure":"hard",T:r2(T),score:sd.score,diff:r2(d),bonus};
}
/* Prépa : ton rang comparé au rang du dernier admis */
function prepaStatus(sp,u){
  const p=u&&u.profile;if(!p||!p.rank||!p.prepa)return{k:"miss"};
  const d=sp.by[p.prepa];if(!d||!d.last)return{k:"na"};
  const q=p.rank/d.last;
  return{k:q<=0.8?"sure":q<=1?"prob":q<=1.15?"unsure":"hard",rank:p.rank,last:d.last,first:d.first,places:d.places,est:!!d.est};
}
const fTitle=f=>{const tf=trFormation(f);return `${tf.inst} — ${tf.nom}`};
const sTitle=s=>{const ts=trPrepaSpec(s);return ts.school+(ts.specialty?" — "+ts.specialty:"")};
const bacNums=s=>s.T==null?"":(isFr()
  ?`<span>Ton score : <b>${s.T}</b>${s.bonus?" (avec +7%)":""}</span><span>Dernier admis 2025 : <b>${s.score}</b></span><span>Écart : <b>${s.diff>0?"+":""}${s.diff}</b></span>`
  :`<span>سكورك : <b>${s.T}</b>${s.bonus?" (مع زيادة 7%)":""}</span><span>آخر موجه 2025 : <b>${s.score}</b></span><span>الفارق : <b>${s.diff>0?"+":""}${s.diff}</b></span>`);
const prepaNums=s=>s.rank==null?"":(isFr()
  ?`<span>Ton rang : <b>#${s.rank}</b></span><span>Dernier admis : <b>#${s.last}${s.est?" (est.)":""}</b></span><span>Places : <b>${s.places}</b></span>`
  :`<span>ترتيبك : <b>#${s.rank}</b></span><span>آخر مقبول : <b>#${s.last}${s.est?" (تقديري)":""}</b></span><span>المقاعد : <b>${s.places}</b></span>`);
async function renderChoices(box,me,onSaved){
  const lvl=me.level,max=MAXC[lvl],p=me.profile,bac=lvl==="bac";
  if(!p||!max){box.innerHTML="";return}
  const [items,secs,regs]=await Promise.all([api(bac?"/formations":"/prepaSpecs"),bac?api("/sections"):[],bac?api("/regions"):[]]);
  const ch=[...new Set((me.choices||[]).filter(id=>items.some(x=>x.id===id)))].slice(0,max);
  const st=x=>bac?bacStatus(x,me,secs,regs):prepaStatus(x,me),title=x=>bac?fTitle(x):sTitle(x),nums=s=>bac?bacLine(s):prepaLine(s);
  const ok=x=>bac?x.by[p.section]:x.by[p.prepa];
  const avail=items.filter(x=>!ch.includes(x.id)&&ok(x)).sort((a,b)=>title(a).localeCompare(title(b)));
  const cnt={};ch.forEach(id=>{const k=st(items.find(x=>x.id===id)).k;cnt[k]=(cnt[k]||0)+1});
  box.innerHTML=`<div class="ct"><h3 class="t" style="margin:0">${tr("رغباتي","Mes choix")} (${ch.length} / ${max})</h3><span class="chip">${bac?tr("الباك","Bac"):tr("التحضيرية","Prépa")}</span></div>
  <p class="muted">${tr("رتّب رغباتك من الأحب للأضمن : الرغبة الأولى هي اللي تحبها أكثر، وختّم برغبات حظها أكبر. الحظوظ هنا تقديرية.","Classez vos vœux du préféré au plus sûr : mettez votre coup de cœur en 1er et terminez par des choix sûrs (estimations indicatives).")}</p>
  ${ch.length?`<div class="sumrow">${Object.entries(cnt).sort((a,b)=>ORD[a[0]]-ORD[b[0]]).map(([k,n])=>`<span class="chip ${ST[k][1]}">${ST[k][0]} : ${n}</span>`).join("")}</div>`:""}
  <div id="chl">${ch.map((id,i)=>{const x=items.find(y=>y.id===id),s=st(x);return `<div class="chi"><span class="num">${i+1}</span><div class="chb"><strong>${esc(title(x))}</strong><span>${nums(s)}</span></div>${stChip(s)}<div class="chbtns"><button type="button" data-a="up" data-i="${i}" aria-label="${tr("فوق","Monter")}"${i?"":" disabled"}>↑</button><button type="button" data-a="dn" data-i="${i}" aria-label="${tr("تحت","Descendre")}"${i<ch.length-1?"":" disabled"}>↓</button><button type="button" data-a="rm" data-i="${i}" aria-label="${tr("شيل","Retirer")}">✕</button></div></div>`}).join("")||`<p class="muted">${tr("مازال ما زدت حتى رغبة. شوف الاختصاصات في صفحة المستوى وزيدهم من هناك، ولا اختارهم من القايمة هاذي.","Aucun choix ajouté. Explorez les domaines dans la page Niveau ou ajoutez une filière ci-dessous.")}</p>`}</div>
  ${ch.length<max?`<div class="addrow"><select id="chadd" aria-label="${tr("زيد رغبة","Ajouter un choix")}"><option value="">${tr("زيد رغبة…","Ajouter un choix…")}</option>${avail.map(x=>`<option value="${esc(x.id)}">${esc(title(x))}</option>`).join("")}</select><button type="button" class="btn" id="chbtn">${tr("زيد","Ajouter")}</button></div>`:`<p class="muted" style="margin-top:12px">${tr(`رغباتك كاملة (${max}). شيل وحدة باش تزيد أخرى.`,`Liste complète (${max}/${max}). Retirez un choix pour en ajouter un autre.`)}</p>`}
  <p id="ch-err" class="err" style="margin-top:8px"></p>`;
  let busy=false;
  const save=async list=>{
    if(busy)return;
    busy=true;
    const err=$("#ch-err");if(err)err.textContent="";
    try{await Auth.update({choices:list});await renderChoices(box,Auth.me,onSaved);if(onSaved)onSaved(Auth.me);}
    catch(e){if(err)err.textContent=tr("ما نجمناش نحفظو التغيير. عاود حاول.","Impossible d'enregistrer. Réessayez.");console.error(e);}
    finally{busy=false}
  };
  box.onclick=e=>{
    const b=e.target.closest("[data-a]");
    if(b){
      const i=+b.dataset.i,l=[...ch];
      if(b.dataset.a==="rm"){l.splice(i,1);return save(l);}
      const j=b.dataset.a==="up"?i-1:i+1;
      if(j<0||j>=l.length)return;
      [l[i],l[j]]=[l[j],l[i]];
      return save(l);
    }
    if(e.target.id==="chbtn"){const v=$("#chadd").value;if(v&&!ch.includes(v))save([...ch,v]);}
  };
}
