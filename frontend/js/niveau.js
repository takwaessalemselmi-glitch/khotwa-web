(async()=>{
  const box=$("#niv");
  box.innerHTML=`<section class="card"><p class="muted">${tr("نحمّلو في الدليل…","Chargement du guide…")}</p></section>`;
  try{
    await Auth.sync();const me=Auth.me;
    const lvl=me?me.level:(new URLSearchParams(location.search).get("l")||"");
    if(!LV[lvl]){
      const d={
        bac:["🎓",tr("حساب الـFG واختبار من 20 سؤال باش تعرف الشعب اللي تلائمك.","Calcul du score FG et test de 20 questions pour trouver tes filières.")],
        prepa:["📖",tr("اختبار من 10 أسئلة: شنوة نوع المهندس اللي يلائمك؟","Test de 10 questions : quel profil d'ingénieur te correspond ?")],
        licence:["💼",tr("مناظرات، ماسترات وقراية في الخارج.","Concours d'ingénieurs, masters et bourses à l'étranger.")]
      };
      box.innerHTML=`<div class="sec-h"><h3>${tr("في أي مستوى إنت؟","Quel est ton niveau ?")}</h3><span class="sub">${tr("اختار مستواك باش تكمّل. وكي تعمل حساب، خطوة تحفظ مستواك.","Choisis ton parcours pour continuer. Avec un compte, ton niveau est sauvegardé.")}</span></div><div class="g3">${Object.entries(LV).map(([k,v])=>`<a class="card lvl" href="niveau.html?l=${k}"><div><span class="tile2">${d[k][0]}</span><h4>${v}</h4><p class="muted">${d[k][1]}</p></div><span class="more">${tr("استكشف الدليل ←","Explorer le guide →")}</span></a>`).join("")}</div>`;
      return;
    }
    const exploreHref=lvl==="licence"?"actualites.html":`domaine.html?l=${lvl}`;
    box.innerHTML=`<div class="page-h"><div><h2>${me?tr("مرحبا "+esc(me.prenom)+"، ","Bienvenue "+esc(me.prenom)+" — "):""}${tr("مسار ","Parcours ")}${LV[lvl]}</h2><p class="sub">${me?"":tr('المستوى المختار : '+LV[lvl]+'. <a class="link" href="niveau.html">بدّل</a>','Niveau sélectionné : '+LV[lvl]+'. <a class="link" href="niveau.html">Changer</a>')}</p></div>${lvl!=="licence"?`<a class="btn sec" href="${exploreHref}">${tr("تصفّح كل الشعب والاختصاصات ←","Explorer toutes les filières →")}</a>`:""}</div><div class="g12" id="part"></div>`;
    const part=$("#part"),sec=c=>{const s=document.createElement("section");s.className="card "+c;part.append(s);return s};
    const guestNote=`<p class="muted" style="margin-top:12px">${tr("سجّل باش النتيجة تتحفظ وتشوف حظوظك في كل شعبة. ","Connecte-toi pour sauvegarder ton résultat et voir tes chances. ")}<a class="link" href="inscription.html">${tr("اعمل حسابك","Créer un compte")}</a></p>`;
    if(lvl==="licence"){
      sec("c12").innerHTML=`<h2>${tr("مناظرات وفرص","Concours & Opportunités")}</h2><p class="sm" style="margin-top:6px">${tr("هاذي العروض لطلبة الإجازة.","Voici les pistes ouvertes aux étudiants en Licence.")}</p><p style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px"><a class="btn" href="actualites.html#ingenieur">${tr("من الإجازة للهندسة","Licence → Ingénieur")}</a><a class="btn sec" href="actualites.html#etranger">${tr("القراية في الخارج","Études à l'étranger")}</a><a class="btn sec" href="actualites.html#securite">${tr("مناظرات الأمن","Concours de sécurité")}</a></p>`;
      return;
    }
    const sb=sec("c5"),p=me&&me.profile;
    let eligibleMap=null;
    if(lvl==="bac"){
      if(p){
        const [{secs,regs},allForms]=await Promise.all([loadRef(),api("/formations")]);
        eligibleMap=new Map();
        allForms.forEach(f=>{if(f.by&&f.by[p.section])eligibleMap.set(f.domain,(eligibleMap.get(f.domain)||0)+1);});
        const fgShow=me.fg&&me.fg.fg!=null?me.fg.fg:(p.fg!=null?p.fg:"—");
        const secObj=secs.find(s=>s.id===p.section),regObj=regs.find(r=>r.id===p.region);
        sb.innerHTML=`<h2>${tr("معطياتي الدراسية","Mon dossier scolaire")}</h2><p class="big" style="margin:10px 0">${fgShow}</p><p class="muted">${tr("السكور FG","Score FG")}</p><p class="sm" style="margin-top:10px">${tr("الشعبة : ","Section : ")}<strong>${esc(secObj?trSectionName(secObj.id,secObj.nom):"")}</strong><br>${tr("الولاية : ","Gouvernorat : ")}<strong>${esc(regObj?trRegionName(regObj.id,regObj.nom):"")}</strong></p><p style="margin-top:14px"><a class="btn sec" href="dashboard.html#settings">${tr("عدّل أعدادي","Modifier mes notes")}</a></p>`;
      }else if(me){
        sb.innerHTML=`<h2>${tr("كمّل معطياتك","Complète ton profil")}</h2><p class="sm" style="margin-top:6px">${tr("باش نحسبو السكور ونعرّفوك بحظوظك، لازم تدخل الولاية، الشعبة والأعداد.","Pour calculer ton score FG et tes chances, renseigne ton gouvernorat, ta section et tes notes.")}</p><p style="margin-top:14px"><a class="btn" href="dashboard.html#settings">${tr("كمّل معطياتي","Compléter mon dossier")}</a></p>`;
      }else{
        sb.innerHTML=`<h2 style="margin-bottom:6px">${tr("احسب السكور FG متاعك","Calcule ton score FG")}</h2><div id="fgb"></div>`;
        bacForm($("#fgb"),await loadRef(),{},false);$("#fgb").insertAdjacentHTML("beforeend",guestNote);
      }
    }else{
      if(p){
        const allSpecs=await api("/prepaSpecs");
        eligibleMap=new Map();
        allSpecs.forEach(sp=>{if(sp.by&&sp.by[p.prepa])(sp.domains||[]).forEach(dc=>eligibleMap.set(dc,(eligibleMap.get(dc)||0)+1));});
        sb.innerHTML=`<h2>${tr("معطياتي الدراسية","Mon dossier scolaire")}</h2><p class="big" style="margin:10px 0">#${esc(p.rank)}</p><p class="muted">${tr("ترتيبي في المناظرة","Mon rang au concours")}</p><p class="sm" style="margin-top:10px">${tr("الشعبة : ","Filière : ")}<strong>${esc(PREP[p.prepa]||p.prepa)}</strong></p><p style="margin-top:14px"><a class="btn sec" href="dashboard.html#settings">${tr("عدّل ترتيبي","Modifier mon rang")}</a></p>`;
      }
      else if(me)sb.innerHTML=`<h2>${tr("كمّل معطياتك","Complète ton profil")}</h2><p class="sm" style="margin-top:6px">${tr("أدخل شعبتك (MP / PC / PT) وترتيبك باش نعرّفوك بحظوظك.","Renseigne ta filière (MP / PC / PT) et ton rang pour estimer tes chances.")}</p><p style="margin-top:14px"><a class="btn" href="dashboard.html#settings">${tr("كمّل معطياتي","Compléter mon dossier")}</a></p>`;
      else sb.innerHTML=`<h2>${tr("مسار التحضيرية","Parcours Prépa")}</h2><p class="sm" style="margin-top:6px">${tr("اعمل الاختبار باش تعرف نوع المهندس اللي يلائمك. وكي تسجّل بشعبتك (MP / PC / PT) وترتيبك، نعرّفوك بحظوظك في ENIT وSUP'COM وENSI وEPT.","Passe le test pour identifier ton profil d'ingénieur, puis inscris-toi avec ta filière et ton rang pour estimer tes chances (ENIT, SUP'COM, ENSI, EPT, ENIS, ENIG).")}</p><p style="margin-top:14px"><a class="btn" href="inscription.html">${tr("اعمل حسابك","Créer un compte")}</a></p>`;
    }
    const tb=sec("c7"),q=trQuiz(await api("/quizzes/"+encodeURIComponent(lvl)));
    const res=t=>{
      tb.innerHTML=`<h2>${esc(q.title)}</h2><p class="muted" style="margin:4px 0 18px">${tr("اختبار بتاريخ ","Test du ")}${bd(t.date)} · ${tr("اضغط على اختصاص باش تشوف التفاصيل وحظوظك.","Clique sur un domaine pour voir les détails et tes chances.")}</p>${topHtml(t.top,lvl,eligibleMap)}<p style="margin-top:18px;display:flex;gap:10px;flex-wrap:wrap"><button type="button" class="btn sec" id="rt">${tr("عاود الاختبار","Refaire le test")}</button><a class="btn sec" href="${exploreHref}">${tr("تصفّح كل الشعب","Voir toutes les filières")}</a></p>`+(me?"":guestNote);
      $("#rt").onclick=run;
    };
    const run=()=>{
      tb.innerHTML=`<h2 style="margin-bottom:16px">${esc(q.title)}</h2><div id="tq"></div>`;
      runQuiz($("#tq"),q.questions,async ans=>{
        const t={kind:lvl,top:rank(ans,q.domains,q.questions),date:new Date().toISOString().slice(0,10)};
        try{
          if(Auth.me)await Auth.update({test:t});
          res(t);
        }catch(e){fail(e)}
      });
    };
    const s=me&&me.test;s&&s.kind===lvl?res(s):run();
  }catch(e){fail(e)}
})();
