(async()=>{
  const box=$("#dom");
  box.innerHTML=`<section class="card"><p class="muted">${tr("نحمّلو في تفاصيل الاختصاص…","Chargement des détails…")}</p></section>`;
  try{
    await Auth.sync();const me=Auth.me,q=new URLSearchParams(location.search);
    const dRaw=q.get("d"),ql=q.get("l");
    const lvl=(me&&me.level!=="licence")?me.level:(ql==="prepa"?"prepa":"bac"),bac=lvl==="bac";
    const isAll=!dRaw||dRaw==="all";
    const allDomaines=await api("/domaines?level="+encodeURIComponent(lvl));
    const infoRaw=isAll
      ?{id:lvl+"-all",level:lvl,code:"all",nom:tr("كل الاختصاصات والشعب","Toutes les filières & spécialités"),desc:tr("تصفّح كل الاختصاصات المتوفّرة، لوّج بالكلمة ولا فلتر حسب ولايتك وحظوظ القبول.","Explorez toutes les formations disponibles, filtrez par mot-clé, gouvernorat ou chance d'admission."),metiers:tr("جميع المسارات","Tous les parcours")}
      :allDomaines.find(x=>x.code===dRaw);
    if(!infoRaw){box.innerHTML=`<div class="card"><p class="muted">${tr("الاختصاص هذا ما لقيناهش. ","Domaine introuvable. ")}<a class="link" href="${me?"niveau.html":"niveau.html?l="+lvl}">${tr("رجوع","Retour")}</a></p></div>`;return}
    const info=isAll?infoRaw:trDomain(infoRaw);
    const [all,secs,regs]=await Promise.all([
      api(bac?(isAll?"/formations":"/formations?domain="+encodeURIComponent(dRaw)):"/prepaSpecs"),
      bac?api("/sections"):[],
      bac?api("/regions"):[]
    ]);
    const items=bac?all:(isAll?all:all.filter(x=>x.domains.includes(dRaw))),max=MAXC[lvl];
    const secNom=id=>{const s=secs.find(x=>x.id===id);return s?trSectionName(s.id,s.nom):trSectionName(id,id);};
    const regNom=id=>{const r=regs.find(x=>x.id===id);return r?trRegionName(r.id,r.nom):id;};
    let fq="",fDom="all",fGov="all",fStat="all";
    const draw=()=>{
      const u=Auth.me,prof=u&&u.level===lvl&&u.profile,ch=(u&&u.choices)||[];
      let rows=items.map(x=>({x,s:prof?(bac?bacStatus(x,u,secs,regs):prepaStatus(x,u)):null}));
      if(prof)rows.sort((a,b)=>ORD[a.s.k]-ORD[b.s.k]||((b.s.diff!=null?b.s.diff:b.s.last-b.s.rank)-(a.s.diff!=null?a.s.diff:a.s.last-a.s.rank)));
      else rows.sort((a,b)=>(bac?fTitle(a.x):sTitle(a.x)).localeCompare(bac?fTitle(b.x):sTitle(b.x)));
      const cnt={};rows.forEach(r=>{if(r.s&&r.s.k!=="na")cnt[r.s.k]=(cnt[r.s.k]||0)+1});

      const needle=fq.trim().toLowerCase();
      const filtered=rows.filter(({x,s})=>{
        if(prof&&s&&s.k==="na"&&fStat!=="na")return false;
        if(isAll&&fDom!=="all"){
          if(bac?x.domain!==fDom:!(x.domains||[]).includes(fDom))return false;
        }
        if(bac&&fGov!=="all"&&x.gov!==fGov)return false;
        if(prof&&fStat!=="all"&&(!s||s.k!==fStat))return false;
        if(needle){
          const tx=bac?trFormation(x):trPrepaSpec(x);
          const hay=bac?[x.inst,x.nom,tx.nom,regNom(x.gov)].join(" "):[x.school,x.specialty,tx.specialty,x.loc,tx.loc].join(" ");
          if(!hay.toLowerCase().includes(needle))return false;
        }
        return true;
      });

      const cards=filtered.map(({x,s})=>{
        const id=x.id,i=ch.indexOf(id);
        const btn=!u?`<a class="link" href="inscription.html">${tr("سجّل باش تعرف حظوظك","Connecte-toi pour voir tes chances")}</a>`:(!prof||s.k==="na"||s.k==="miss")?"":i>=0?`<span class="chip green">✓ ${tr(`في رغباتك (#${i+1})`,`Dans tes choix (#${i+1})`)}</span>`:ch.length>=max?`<span class="muted">${tr("رغباتك كاملة","Liste complète")} (${max}/${max})</span>`:`<button type="button" class="btn sec addc" data-id="${esc(id)}">${tr("زيدها لرغباتي","Ajouter à mes choix")}</button>`;
        if(bac){
          const p=prof?u.profile:null,tx=trFormation(x);
          return `<article class="card fc"><div class="ct"><span class="chip">${esc(tx.inst)}</span>${s?stChip(s):""}</div><h3 class="t">${esc(tx.nom)}</h3><p class="muted">${esc(regNom(x.gov))}</p>`+
            (s&&s.T!=null?`<div class="nums">${bacNums(s)}</div>`:"")+
            (s&&s.k==="na"?`<p class="muted">${tr(`الشعبة هاذي ما تقبلش باك ${esc(secNom(p.section))}.`,`Cette formation n'accepte pas le Bac ${esc(secNom(p.section))}.`)}</p>`:"")+
            (s&&s.k==="miss"?`<p class="muted">${tr("ناقصة أعداد في ملفك. كمّلها من ","Notes manquantes dans ton dossier. Complète-les dans ")}<a class="link" href="dashboard.html#settings">${tr("حسابي","Mon Espace")}</a>.</p>`:"")+
            (u&&u.level===lvl&&!prof?`<p class="muted">${tr("كمّل معطياتك الدراسية من ","Complète ton dossier scolaire dans ")}<a class="link" href="dashboard.html#settings">${tr("حسابي","Mon Espace")}</a>${tr(" باش تشوف حظوظك."," pour estimer tes chances.")}</p>`:"")+
            (!prof?`<p class="muted">${tr("آخر موجه 2025 حسب الشعبة :","Dernier admis 2025 par section :")}</p><div class="sc-list">${Object.entries(x.by).map(([sid,v])=>`<span class="chip">${esc(secNom(sid))} : ${v.score}</span>`).join("")}</div>`:"")+
            `<div class="cf"><span class="muted">${x.geo?tr("فيها زيادة 7% كان الشعبة في ولايتك","Bonus +7% si même zone géographique"):tr("ما فيهاش زيادة 7%","Sans bonus géographique +7%")} · ${tr("المعادلة : ","Formule : ")}${prof&&x.by[p.section]?esc(x.by[p.section].t):"FG + ..."}</span>${btn}</div></article>`;
        }
        const ts=trPrepaSpec(x);
        return `<article class="card fc"><div class="ct"><span class="chip">${esc(ts.school)}</span>${s?stChip(s):""}</div><h3 class="t">${esc(sTitle(x))}</h3><p class="muted">${esc(ts.loc)}</p>`+
          (s&&s.rank!=null?`<div class="nums">${prepaNums(s)}</div>`:"")+
          (s&&s.k==="na"?`<p class="muted">${tr(`ما فماش مقاعد لشعبة ${esc(PREP[u.profile.prepa]||u.profile.prepa)} في الاختصاص هذا.`,`Aucune place pour la filière ${esc(PREP[u.profile.prepa]||u.profile.prepa)} dans cette spécialité.`)}</p>`:"")+
          (u&&u.level===lvl&&!prof?`<p class="muted">${tr("كمّل ترتيبك من ","Renseigne ton rang dans ")}<a class="link" href="dashboard.html#settings">${tr("حسابي","Mon Espace")}</a>${tr(" باش تشوف حظوظك."," pour estimer tes chances.")}</p>`:"")+
          (!prof?`<div class="sc-list">${Object.entries(x.by).map(([k,v])=>`<span class="chip">${esc(k)} : ${tr("آخر مقبول","dernier admis")} #${v.last}${v.est?tr(" (تقديري)"," (est.)"):""} · ${v.places} ${tr("مقعد","places")}</span>`).join("")}</div>`:"")+
          `<div class="cf"><span class="muted">${esc(Object.keys(x.by).join(" / "))}</span>${btn}</div></article>`;
      }).join("");

      const govOpts=bac?[...new Set(items.map(x=>x.gov))].map(g=>`<option value="${esc(g)}">${esc(regNom(g))}</option>`).join(""):"";
      const domOpts=isAll?allDomaines.map(dm=>{const td=trDomain(dm);return `<option value="${esc(dm.code)}">${esc(td.nom)}</option>`;}).join(""):"";
      const statOpts=prof?["sure","prob","unsure","hard","na"].map(k=>`<option value="${k}">${ST[k][0]}</option>`).join(""):"";

      const backHref=me?"niveau.html":"niveau.html?l="+lvl;
      const altHref=isAll?null:`domaine.html?l=${lvl}`;
      const eligibleTotal=prof?rows.filter(r=>!r.s||r.s.k!=="na").length:rows.length;
      const existingQ=$("#dom-q"),hadFocus=existingQ&&document.activeElement===existingQ,selPos=hadFocus?existingQ.selectionStart:null;

      box.innerHTML=`<p style="display:flex;gap:10px;flex-wrap:wrap;justify-content:space-between;align-items:center"><a class="btn sec" href="${backHref}">${tr("→ رجوع للنتائج","← Retour aux résultats")}</a>${altHref?`<a class="link" href="${altHref}">${tr("تصفّح كل الشعب والاختصاصات","Voir toutes les filières")}</a>`:""}</p>
        <section class="card"><div class="ct"><span class="chip">${LV[lvl]}</span><span class="muted">${filtered.length} / ${eligibleTotal}</span></div><h2>${esc(info.nom)}</h2><p class="sm" style="margin-top:8px">${esc(info.desc)}</p>${isAll?"":`<p class="muted"><strong>${tr("المهن : ","Métiers : ")}</strong>${esc(info.metiers)}</p>`}${prof&&rows.length?`<div class="sumrow">${Object.entries(cnt).sort((a,b)=>ORD[a[0]]-ORD[b[0]]).map(([k,n])=>`<span class="chip ${ST[k][1]}">${ST[k][0]} : ${n}</span>`).join("")}</div>`:""}
        <div class="dom-filters">
          <input type="search" id="dom-q" value="${esc(fq)}" placeholder="${tr("لوّج بالاسم ولا المؤسسة…","Rechercher par filière ou établissement…")}" aria-label="${tr("بحث","Rechercher")}">
          ${isAll?`<select id="dom-d" aria-label="${tr("المجال","Domaine")}"><option value="all">${tr("كل المجالات","Tous les domaines")}</option>${domOpts}</select>`:""}
          ${bac?`<select id="dom-g" aria-label="${tr("الولاية","Gouvernorat")}"><option value="all">${tr("كل الولايات","Tous les gouvernorats")}</option>${govOpts}</select>`:""}
          ${prof?`<select id="dom-s" aria-label="${tr("الحظوظ","Statut")}"><option value="all">${tr("كل الحظوظ","Tous les statuts")}</option>${statOpts}</select>`:""}
        </div></section>
        ${filtered.length?`<div class="g2">${cards}</div>`:`<div class="card"><p class="muted">${tr("ما فماش اختصاصات تطابق البحث والفلاتر هاذم.","Aucune filière ne correspond à ces filtres.")}</p></div>`}
        <div class="note"><strong>${tr("كيفاش نحسبو حظوظك؟","Comment estimons-nous vos chances ?")}</strong> ${bac
          ?tr("نحسبو السكور T متاعك (FG + مواد الشعبة) ونقارنوه بسكور آخر موجه في 2025 : مضمون (+8 نقاط وأكثر)، ممكن برشا (من +2 لـ+8)، مش مضمون (من -4 لـ+2)، صعيب (أقل من -4). الزيادة 7% (التنفيل الجغرافي) تتحسب كان الشعبة موجودة في ولايتك.","Nous calculons votre score T (FG + matières spécifiques) et le comparons au dernier admis 2025 : Assuré (+8 pts et plus), Très probable (+2 à +8), Incertain (-4 à +2), Difficile (< -4). Le bonus +7% s'applique dans la même zone.")
          :tr("نقارنو ترتيبك بترتيب آخر مقبول : مضمون (أقل من 80% منو)، ممكن برشا (لين 100%)، مش مضمون (لين 115%)، صعيب (أكثر).","Nous comparons votre rang au dernier admis : Assuré (≤ 80%), Très probable (≤ 100%), Incertain (≤ 115%), Difficile (> 115%).")} ${tr("الأرقام تتبدّل كل عام حسب العرض والطلب، يعني النتيجة تقديرية موش وعد.","Les seuils varient chaque année : ces résultats sont indicatifs.")}</div>`;

      if($("#dom-d"))$("#dom-d").value=fDom;
      if($("#dom-g"))$("#dom-g").value=fGov;
      if($("#dom-s"))$("#dom-s").value=fStat;
      $("#dom-q").oninput=e=>{fq=e.target.value;draw();};
      if($("#dom-d"))$("#dom-d").onchange=e=>{fDom=e.target.value;draw();};
      if($("#dom-g"))$("#dom-g").onchange=e=>{fGov=e.target.value;draw();};
      if($("#dom-s"))$("#dom-s").onchange=e=>{fStat=e.target.value;draw();};
      if(hadFocus){const nq=$("#dom-q");nq.focus();if(selPos!=null)nq.setSelectionRange(selPos,selPos);}
    };
    box.onclick=async e=>{
      const b=e.target.closest(".addc");if(!b||b.disabled)return;
      const u=Auth.me,id=b.dataset.id,ch=(u&&u.choices)||[];
      if(!u||ch.includes(id)||ch.length>=max)return;
      b.disabled=true;
      try{await Auth.update({choices:[...ch,id]});draw();}
      catch(err){b.disabled=false;fail(err);}
    };
    draw();
  }catch(e){fail(e)}
})();
