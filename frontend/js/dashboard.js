(async()=>{
  const root=$("#app");
  root.innerHTML=`<section class="card"><p class="muted">${tr("نحمّلو في بيانات حسابك…","Chargement de votre espace…")}</p></section>`;
  try{
    await Auth.sync();const me=Auth.me;
    if(!me){
      root.innerHTML=`<section class="card center" style="max-width:560px;margin:40px auto;padding:48px"><div class="m-ic" style="background:var(--mint);color:var(--blue)">${ic("lock")}</div><h2 style="margin:12px 0 8px">${tr("حسابك فارغ","Espace réservé")}</h2><p class="sm">${tr("اعمل حسابك بالبريد الإلكتروني باش تحفظ السكور FG، نتائج الاختبارات، رغباتك، تقدّمك في الأوراق والآجال متاعك.","Créez votre compte par e-mail pour enregistrer votre score FG, vos tests, vos vœux, votre avancement dans les papiers et vos échéances.")}</p><p style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:18px"><a class="btn" href="inscription.html">${tr("اعمل حسابك","Créer un compte")}</a><a class="btn sec" href="inscription.html#connexion">${tr("عندي حساب","J'ai déjà un compte")}</a></p></section>`;
      return;
    }
    const L=me.level,study=L!=="licence";
    const [news,favs,lists,progs,tips,riasecTypes,allDomaines]=await Promise.all([
      api("/news"),
      api("/favorites?userId="+encodeURIComponent(me.id)),
      api("/checklists"),
      api("/progress?userId="+encodeURIComponent(me.id)),
      api("/tips"),
      api("/riasecTypes"),
      api("/domaines")
    ]);
    const refs=L==="bac"?await loadRef():null;
    const mbRaw=(!me.riasec&&me.mbti)?await api("/mbtiTypes/"+encodeURIComponent(me.mbti.type)):null;
    const mb=mbRaw?trMbti(mbRaw):null;
    let eligibleMap=null;
    if(L==="bac"&&me.profile&&me.profile.section){
      const allForms=await api("/formations");
      eligibleMap=new Map();
      allForms.forEach(f=>{if(f.by&&f.by[me.profile.section])eligibleMap.set(f.domain,(eligibleMap.get(f.domain)||0)+1);});
    }else if(L==="prepa"&&me.profile&&me.profile.prepa){
      const allSpecs=await api("/prepaSpecs");
      eligibleMap=new Map();
      allSpecs.forEach(sp=>{if(sp.by&&sp.by[me.profile.prepa])(sp.domains||[]).forEach(dc=>eligibleMap.set(dc,(eligibleMap.get(dc)||0)+1));});
    }
    const mine=news.map(trNews).filter(n=>favs.some(f=>f.newsId===n.id)).sort((a,b)=>a.deadline.localeCompare(b.deadline));
    const t=me.test&&me.test.kind===L?me.test:null,p=pct(lists,progs),pr=me.profile;
    const ckMap=new Map(lists.map(c=>[c.id,c.steps.length]));
    const docsTotal=lists.reduce((a,c)=>a+c.steps.length,0);
    const docsDone=progs.reduce((a,x)=>a+new Set((x.done||[]).filter(i=>Number.isInteger(i)&&i>=0&&i<(ckMap.get(x.checklistId)||0))).size,0);
    const tt=L==="bac"?tr("الشعب اللي تلائمني","Domaines adaptés (Bac)"):L==="prepa"?tr("نوع المهندس اللي يلائمني","Profil ingénieur adapté"):"";
    const regObj=L==="bac"&&pr&&pr.region?refs.regs.find(r=>r.id===pr.region):null;
    const secObj=L==="bac"&&pr&&pr.section?refs.secs.find(s=>s.id===pr.section):null;
    const regNom=regObj?trRegionName(regObj.id,regObj.nom):"";
    const secNom=secObj?trSectionName(secObj.id,secObj.nom):"";
    const where=L==="bac"&&regNom?" • "+esc(regNom):L==="prepa"&&pr&&pr.prepa?" • "+esc(pr.prepa):"";
    const tipIds=new Set(tips.map(x=>x.id));
    const readCount=(me.read||[]).filter(id=>tipIds.has(id)).length;
    const tipsPct=tips.length?Math.round(100*readCount/tips.length):0;
    const fgVal=me.fg&&me.fg.fg!=null?me.fg.fg:(pr&&pr.fg!=null?pr.fg:"—");
    const openFavCount=mine.filter(n=>daysLeft(n.deadline)>=0).length;
    const chCount=study?((me.choices||[]).length):0;
    const chMax=MAXC[L]||0;
    const chPct=chMax?Math.min(100,Math.round(100*chCount/chMax)):0;
    const initTab=(location.hash==="#settings"||location.hash==="#profil")?"settings":"progress";

    const ria=me.riasec&&me.riasec.scores?me.riasec:null;
    const interestCode=ria?ria.code:(me.mbti?me.mbti.type:"—");
    const interestLabel=ria
      ?esc(trRiasec(riasecTypes.find(x=>x.id===ria.code[0])||{id:ria.code[0],name:""}).name)
      :(mb?esc(mb.name):tr("مازال ما عملتش الاختبار","Test non effectué"));

    const initials=esc((me.prenom?.[0]||"")+(me.nom?.[0]||"")).toUpperCase()||"KH";

    const scoreTileHtml=L==="bac"
      ?`<div class="prog-card"><div class="pc-top"><span class="chip blue">${ic("target","ic-xs")} ${tr("السكور FG","Score FG")}</span><span class="pc-val">${fgVal}</span></div><p class="muted">${secNom?esc(secNom):tr("كمّل معطياتك من الإعدادات","Complétez votre dossier")}</p><a class="more" href="#settings" data-go="settings">${pr?tr("عدّل أعدادك ←","Modifier mes notes →"):tr("كمّل معطياتك ←","Compléter mon profil →")}</a></div>`
      :L==="prepa"
      ?`<div class="prog-card"><div class="pc-top"><span class="chip blue">${ic("award","ic-xs")} ${tr("الترتيب","Mon Rang")}</span><span class="pc-val">${pr&&pr.rank?"#"+esc(pr.rank):"—"}</span></div><p class="muted">${pr&&pr.prepa?esc(PREP[pr.prepa]||pr.prepa):tr("كمّل ترتيبك من الإعدادات","Renseignez votre rang")}</p><a class="more" href="#settings" data-go="settings">${pr?tr("عدّل ترتيبك ←","Modifier mon rang →"):tr("أدخل ترتيبك ←","Ajouter mon rang →")}</a></div>`
      :`<div class="prog-card"><div class="pc-top"><span class="chip blue">${ic("calendar","ic-xs")} ${tr("آجال محفوظة","Échéances suivies")}</span><span class="pc-val">${openFavCount}</span></div><p class="muted">${tr("عروض مفتوحة في روزنامتك","Opportunités actives suivies")}</p><a class="more" href="actualites.html">${tr("تصفّح المناظرات ←","Voir les concours →")}</a></div>`;

    const thirdTileHtml=study
      ?`<div class="prog-card"><div class="pc-top"><span class="chip ${chCount?"green":"amber"}">${ic("compass","ic-xs")} ${tr("رغباتي","Mes choix")}</span><span class="pc-val" id="pc-ch">${chCount}/${chMax}</span></div><div class="pbar${chCount===chMax?" done":""}"><i id="pc-ch-bar" style="width:${chPct}%"></i></div><p class="muted" style="margin-top:8px">${tr("رغبات مرتّبة للتوجيه","Vœux classés par priorité")}</p></div>`
      :`<div class="prog-card"><div class="pc-top"><span class="chip amber">${ic("bulb","ic-xs")} ${tr("النصائح","Conseils lus")}</span><span class="pc-val">${readCount}/${tips.length}</span></div><div class="pbar${tipsPct===100?" done":""}"><i style="width:${tipsPct}%"></i></div><a class="more" href="astuces.html" style="margin-top:8px;display:inline-block">${tr("كمّل القراءة ←","Lire les guides →")}</a></div>`;

    const fourthTileHtml=`<div class="prog-card"><div class="pc-top"><span class="chip amber">${ic("compass","ic-xs")} RIASEC</span><span class="pc-val">${esc(interestCode)}</span></div><p class="muted">${interestLabel}</p><a class="more" href="index.html#test">${ria?tr("شوف ملفي ←","Voir mon profil →"):tr("اعمل اختبار RIASEC ←","Passer le test RIASEC →")}</a></div>`;

    const interestSectionHtml=ria
      ?riasecResultHtml(ria,riasecTypes,L,allDomaines)
      :(mb?`<p class="big" style="font-size:34px">${esc(me.mbti.type)}</p><p><strong>${esc(mb.name)}</strong> : ${tr("مهن ممكنة، ","Métiers adaptés : ")}${esc(mb.jobs)}.</p><p style="margin-top:10px"><a class="btn sec" href="index.html#test">${tr("حدّث باختبار RIASEC الجديد","Passer le nouveau test RIASEC")}</a></p>`
      :`<p class="muted">${tr("مازال ما عملتش اختبار الميول المهنية RIASEC.","Vous n'avez pas encore passé le test RIASEC.")}</p><a class="btn" style="margin-top:10px" href="index.html#test">${tr("اعمل الاختبار","Passer le test")}</a>`);

    root.innerHTML=`
      <section class="card dash-head">
        <div class="dh-user">
          <span class="avatar dh-av">${initials}</span>
          <div>
            <h2 class="dh-name">${esc(me.prenom)} ${esc(me.nom)}</h2>
            <p class="sub"><bdi>${esc(me.email||("@"+me.pseudo))}</bdi> • ${LV[L]||""}${where}</p>
          </div>
        </div>
        <div class="seg dash-tabs" role="tablist" aria-label="${tr("أقسام حسابي","Sections du tableau de bord")}">
          <button type="button" role="tab" data-tab="progress" aria-selected="${initTab==="progress"}">${ic("target","ic-xs")} ${tr("متابعة التقدّم","Ma progression")}</button>
          <button type="button" role="tab" data-tab="settings" aria-selected="${initTab==="settings"}">${ic("settings","ic-xs")} ${tr("الإعدادات وملفي","Paramètres & Profil")}</button>
        </div>
      </section>

      <div id="view-progress"${initTab==="progress"?"":' class="hidden"'}>
        <section class="prog-grid" aria-label="${tr("ملخص التقدم","Résumé de progression")}">
          <div class="prog-card">
            <div class="pc-top"><span class="chip ${p===100?"green":"blue"}">${ic("folder","ic-xs")} ${tr("الأوراق الإدارية","Papiers prêts")}</span><span class="pc-val">${p}%</span></div>
            <div class="pbar${p===100?" done":""}"><i style="width:${p}%"></i></div>
            <p class="muted" style="margin-top:8px">${tr(`${docsDone} من ${docsTotal} وثيقة جاهزة`,`${docsDone} / ${docsTotal} pièces prêtes`)}</p>
            <a class="more" href="papiers.html">${tr("تتبّع أوراقي ←","Gérer mes papiers →")}</a>
          </div>
          ${scoreTileHtml}
          ${thirdTileHtml}
          ${fourthTileHtml}
        </section>

        <div class="g12" style="margin-top:24px">
          <div class="c7 stack">
            ${study?`<section class="card" id="chs"></section>`:`<section class="card"><h3 class="t">${tr("فرص مسار الإجازة","Opportunités Licence")}</h3><p class="sm">${tr("استكشف المناظرات الوطنية، البرامج الهندسية، والمنح الدولية المفتوحة لمستواك.","Explorez les concours d'ingénieurs, bourses internationales et concours publics adaptés à la Licence.")}</p><p style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px"><a class="btn" href="actualites.html#ingenieur">${tr("من الإجازة للهندسة","Licence → Ingénieur")}</a><a class="btn sec" href="actualites.html#etranger">${tr("القراية في الخارج","Études à l'étranger")}</a><a class="btn sec" href="actualites.html#securite">${tr("مناظرات الأمن","Concours sécurité")}</a></p></section>`}
            <section class="card"><h3 class="t">${tr("نتائجي وتوصياتي","Mes résultats & recommandations")}</h3>
              ${tt?`<div class="rrow"><h4>${ic("target","ic-xs")} ${tt}</h4>${t?topHtml(t.top,L,eligibleMap):`<p class="muted">${tr("مازال ما عملتش الاختبار.","Vous n'avez pas encore passé le test.")}</p><a class="btn" style="margin-top:10px" href="niveau.html">${tr("اعمل الاختبار","Passer le test")}</a>`}</div>`:""}
              <div class="rrow"><h4>${ic("compass","ic-xs")} ${tr("ميولي المهنية RIASEC","Profil d'intérêts RIASEC")}</h4>${interestSectionHtml}</div>
            </section>
          </div>
          <div class="c5 stack">
            <section class="card">
              <div class="ct"><h3 class="t" style="margin:0">${ic("calendar","ic-xs")} ${tr("الروزنامة والآجال","Calendrier & Échéances")}</h3><a class="link" href="actualites.html">${tr("الكل ←","Tout voir →")}</a></div>
              <div class="cal-head"><button type="button" class="iconbtn" id="prev" aria-label="${tr("الشهر اللي فات","Mois précédent")}">${ic(isFr()?"chevL":"chevR")}</button><strong id="mois"></strong><button type="button" class="iconbtn" id="next" aria-label="${tr("الشهر الجاي","Mois suivant")}">${ic(isFr()?"chevR":"chevL")}</button></div>
              <div id="cal" class="cal"></div>
              <h4 style="margin:18px 0 6px;font-size:15px">${tr("الآجال المحفوظة","Échéances enregistrées")}</h4>
              <ul id="favs" class="dl"></ul>
            </section>
          </div>
        </div>
      </div>

      <div id="view-settings"${initTab==="settings"?"":' class="hidden"'}>
        <div class="g12">
          <div class="c7 stack">
            ${study?`<section class="card" id="prof"><h3 class="t" style="margin-bottom:10px">${ic("book","ic-xs")} ${tr("معطياتي الدراسية","Mon dossier scolaire")}</h3><div id="pf"></div><p style="margin-top:16px;display:flex;gap:12px;align-items:center;flex-wrap:wrap"><button type="button" class="btn" id="psave">${tr("سجّل معطياتي","Enregistrer le dossier")}</button><span id="pok" class="ok-msg"></span></p></section>`:""}
            <section class="card"><h3 class="t" style="margin-bottom:10px">${ic("user","ic-xs")} ${tr("معلوماتي الشخصية","Informations personnelles")}</h3>
              <div class="f2">
                <div><label for="i-nom">${tr("اللقب","Nom")}</label><input type="text" id="i-nom" value="${esc(me.nom)}"></div>
                <div><label for="i-prenom">${tr("الإسم","Prénom")}</label><input type="text" id="i-prenom" value="${esc(me.prenom)}"></div>
                <div><label for="i-age">${tr("العمر","Âge")}</label><input type="number" id="i-age" min="14" max="60" value="${esc(me.age)}"></div>
              </div>
              <p style="margin-top:18px;display:flex;gap:12px;align-items:center;flex-wrap:wrap"><button type="button" class="btn" id="save">${tr("سجّل التبديلات","Enregistrer")}</button><span id="ok" class="ok-msg"></span></p>
            </section>
            <section class="card"><h3 class="t" style="margin-bottom:10px">${ic("key","ic-xs")} ${tr("تغيير كلمة السر","Changer le mot de passe")}</h3>
              <label for="cp-old">${tr("كلمة السر الحالية","Mot de passe actuel")}</label><input type="password" id="cp-old" autocomplete="current-password">
              <div class="f2">
                <div><label for="cp-new">${tr("كلمة السر الجديدة (6+ حروف)","Nouveau mot de passe (6+ car.)")}</label><input type="password" id="cp-new" autocomplete="new-password"></div>
                <div><label for="cp-new2">${tr("أكّد كلمة السر الجديدة","Confirmer le mot de passe")}</label><input type="password" id="cp-new2" autocomplete="new-password"></div>
              </div>
              <p style="margin-top:18px;display:flex;gap:12px;align-items:center;flex-wrap:wrap"><button type="button" class="btn sec" id="cp-save">${tr("بدّل كلمة السر","Mettre à jour le mot de passe")}</button><span id="cp-msg" class="ok-msg"></span></p>
            </section>
          </div>
          <div class="c5 stack">
            <section class="card">
              <h3 class="t" style="margin-bottom:10px">${ic("settings","ic-xs")} ${tr("حسابي والجلسة","Compte & Session")}</h3>
              <p class="sm"><strong>${tr("البريد الإلكتروني :","E-mail :")}</strong> <bdi>${esc(me.email||me.pseudo)}</bdi></p>
              <p class="sm"><strong>${tr("المستوى :","Niveau :")}</strong> ${LV[L]||""}</p>
              <p class="sm"><strong>${tr("تاريخ الإنشاء :","Créé le :")}</strong> ${bd(me.created||"—")}</p>
              <p class="sm"><strong>${tr("نصائح مقروءة :","Conseils lus :")}</strong> ${readCount} / ${tips.length}</p>
              <div style="margin-top:18px;display:flex;flex-direction:column;gap:10px">
                <button type="button" class="btn out" id="out">${ic("logout","ic-xs")} ${tr("اخرج من الحساب","Se déconnecter")}</button>
                <button type="button" class="btn lnk" id="del">${ic("trash","ic-xs")} ${tr("امسح حسابي","Supprimer mon compte")}</button>
              </div>
            </section>
          </div>
        </div>
      </div>
    `;

    const switchTab=tab=>{
      $("#view-progress").classList.toggle("hidden",tab!=="progress");
      $("#view-settings").classList.toggle("hidden",tab!=="settings");
      document.querySelectorAll(".dash-tabs button").forEach(b=>b.setAttribute("aria-selected",String(b.dataset.tab===tab)));
      history.replaceState(null,"","#"+tab);
    };
    document.querySelectorAll(".dash-tabs button").forEach(b=>b.onclick=()=>switchTab(b.dataset.tab));
    root.querySelectorAll('[data-go="settings"]').forEach(a=>a.onclick=e=>{e.preventDefault();switchTab("settings");const prof=$("#prof");if(prof)prof.scrollIntoView({behavior:"smooth"});});

    if(study){
      const form=L==="bac"?bacForm($("#pf"),refs,pr||{},true):prepaForm($("#pf"),pr||{});
      $("#psave").onclick=async()=>{
        const pok=$("#pok"),btn=$("#psave");
        pok.textContent="";
        const r=form.read();if(!r.ok){pok.className="err";pok.textContent=r.error;return}
        btn.disabled=true;
        try{
          await Auth.update(L==="bac"?{profile:r.profile,fg:r.fg}:{profile:r.profile});
          location.hash="#progress";location.reload();
        }catch(e){pok.className="err";pok.textContent=tr("ما نجمناش نحفظو المعطيات. عاود حاول.","Impossible d'enregistrer. Réessayez.");console.error(e);btn.disabled=false;}
      };
      const syncChTile=u=>{
        const cnt=(u&&u.choices?u.choices.length:0),pctV=chMax?Math.min(100,Math.round(100*cnt/chMax)):0;
        const pc=$("#pc-ch"),pb=$("#pc-ch-bar");
        if(pc)pc.textContent=`${cnt}/${chMax}`;
        if(pb)pb.style.width=pctV+"%";
      };
      if(pr)renderChoices($("#chs"),me,syncChTile).catch(fail);
      else $("#chs").innerHTML=`<div class="ct"><h3 class="t" style="margin:0">${tr("رغباتي","Mes choix")}</h3><a class="btn sec" href="#settings" data-go="settings">${tr("كمّل معطياتي","Compléter mon dossier")}</a></div><p class="muted">${tr("كمّل معطياتك الدراسية من الإعدادات باش تنجم تختار رغباتك وتشوف حظوظك.","Complétez votre dossier scolaire dans Paramètres pour ajouter des choix et voir vos chances.")}</p>`;
      root.querySelectorAll('#chs [data-go="settings"]').forEach(a=>a.onclick=e=>{e.preventDefault();switchTab("settings");});
    }

    $("#favs").innerHTML=mine.map(n=>{const d=daysLeft(n.deadline);return `<li><strong>${bd(n.deadline)}</strong> ${esc(n.title)} <span class="dl-t ${d<0?"closed":d<=7?"urgent":""}">${d<0?tr("تسكّرت","Clôturé"):left(d)}</span></li>`}).join("")||`<li class="muted">${tr("ما عندك حتى أجل. ","Aucune échéance. ")}<a class="link" href="actualites.html">${tr("شوف الأخبار","Voir les actualités")}</a></li>`;
    const nx=mine.find(f=>daysLeft(f.deadline)>=0);
    let d=nx?new Date(nx.deadline+"T00:00:00"):new Date();d=new Date(d.getFullYear(),d.getMonth(),1);
    const cal=()=>{
      const y=d.getFullYear(),m=d.getMonth(),first=(new Date(y,m,1).getDay()+6)%7,n=new Date(y,m+1,0).getDate(),now=new Date();
      $("#mois").textContent=d.toLocaleDateString(isFr()?"fr-FR":"ar-TN",{month:"long",year:"numeric"});
      const days=isFr()?["L","M","M","J","V","S","D"]:["ن","ث","ر","خ","ج","س","ح"];
      let h=days.map(x=>`<b>${x}</b>`).join("")+"<i></i>".repeat(first);
      for(let i=1;i<=n;i++){
        const iso=`${y}-${String(m+1).padStart(2,"0")}-${String(i).padStart(2,"0")}`;
        const matches=mine.filter(f=>f.deadline===iso);
        const td=now.getFullYear()===y&&now.getMonth()===m&&now.getDate()===i?" today":"";
        h+=matches.length?`<span class="mark${td}" title="${esc(matches.map(f=>f.title).join(" | "))}">${i}</span>`:`<span class="${td.trim()}">${i}</span>`;
      }
      $("#cal").innerHTML=h;
    };
    $("#prev").onclick=()=>{d=new Date(d.getFullYear(),d.getMonth()-1,1);cal()};
    $("#next").onclick=()=>{d=new Date(d.getFullYear(),d.getMonth()+1,1);cal()};
    cal();

    $("#save").onclick=async()=>{
      const ok=$("#ok"),btn=$("#save");
      ok.textContent="";
      const age=+$("#i-age").value,nom=$("#i-nom").value.trim(),prenom=$("#i-prenom").value.trim();
      if(!nom||!prenom||!Number.isInteger(age)||!(age>=14&&age<=60)){ok.className="err";ok.textContent=tr("تأكد من اللقب والإسم والعمر (رقم صحيح من 14 لـ60).","Vérifiez le nom, le prénom et l'âge (14 à 60 ans).");return}
      btn.disabled=true;
      try{await Auth.update({nom,prenom,age});location.reload();}
      catch(e){ok.className="err";ok.textContent=tr("ما نجمناش نحفظو التبديلات. عاود حاول.","Impossible d'enregistrer. Réessayez.");console.error(e);btn.disabled=false;}
    };
    $("#cp-save").onclick=async()=>{
      const msg=$("#cp-msg"),btn=$("#cp-save"),oldPw=$("#cp-old").value,newPw=$("#cp-new").value,newPw2=$("#cp-new2").value;
      msg.textContent="";
      if(!oldPw){msg.className="err";msg.textContent=tr("اكتب كلمة السر الحالية.","Entrez votre mot de passe actuel.");return}
      if(newPw.length<6){msg.className="err";msg.textContent=tr("كلمة السر الجديدة لازم تكون 6 حروف على الأقل.","Le nouveau mot de passe doit contenir au moins 6 caractères.");return}
      if(newPw!==newPw2){msg.className="err";msg.textContent=tr("كلمتين السر مختلفين.","Les mots de passe ne correspondent pas.");return}
      btn.disabled=true;
      try{
        await Auth.changePassword(oldPw,newPw);
        $("#cp-old").value="";$("#cp-new").value="";$("#cp-new2").value="";
        msg.className="ok-msg";msg.textContent=tr("تمّ تغيير كلمة السر بنجاح","Mot de passe modifié avec succès");
      }catch(e){msg.className="err";msg.textContent=e.message||tr("تعذّر تغيير كلمة السر.","Impossible de modifier le mot de passe.");}
      finally{btn.disabled=false;}
    };
    $("#out").onclick=async()=>{if(await confirmBox({icon:"logout",title:tr("تحب تخرج من حسابك؟","Se déconnecter ?"),text:tr("ما تخافش، حسابك ومعلوماتك باقيين محفوظين.","Vos données et votre progression restent sauvegardées."),yes:tr("إي، اخرج","Oui, me déconnecter")})){Auth.logout();location.href="index.html"}};
    $("#del").onclick=async()=>{
      if(await confirmBox({icon:"trash",title:tr("تحب تمسح حسابك؟","Supprimer votre compte ?"),text:tr("باش تتمسح كل معلوماتك نهائيا (النتائج، الرغبات، الأوراق والآجال).","Toutes vos données (résultats, vœux, papiers et échéances) seront définitivement supprimées."),yes:tr("إي، امسح","Oui, supprimer")})){
        try{await Auth.remove();location.href="index.html";}
        catch(e){fail(e);}
      }
    };
  }catch(e){fail(e)}
})();
