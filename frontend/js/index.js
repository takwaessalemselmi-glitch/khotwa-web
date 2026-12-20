(async()=>{
  document.querySelectorAll(".tile2[data-ic]").forEach(el=>{el.innerHTML=ic(el.dataset.ic)});
  $("#riasec-chip").innerHTML=`${ic("compass")} <span>${tr("اختبار الميول المهنية RIASEC","Test d'intérêts RIASEC")}</span>`;
  if(isFr()){
    $("#hero-h").textContent="Trouve ta voie sans stress.";
    $("#hero-p").textContent="Passe le test d'orientation, organise tes démarches administratives étape par étape et profite des conseils d'étudiants.";
    $("#cta span").textContent="Commencer le test d'orientation";
    $("#lvl-h").textContent="Quel est ton niveau d'études ?";
    $("#lvl-sub").textContent="Choisis ton étape pour accéder à un guide personnalisé";
    const cards={
      bac:["Bac","Calcule ton score FG et passe le test de 20 questions pour trouver les filières adaptées."],
      prepa:["Prépa","Test de 10 questions pour identifier ton profil ingénieur et gérer les concours."],
      licence:["Licence","Concours sur dossier, masters, études à l'étranger et concours publics."]
    };
    document.querySelectorAll("#levels .lvl").forEach(a=>{
      const [h,p]=cards[a.dataset.l]||[];
      if(h){a.querySelector("h4").textContent=h;a.querySelector("p").textContent=p;a.querySelector(".more").textContent="Explorer le guide →";}
    });
    $("#riasec-h").textContent="Test de Holland (RIASEC) : découvre ton profil et tes filières";
  }
  const box=$("#qs");
  box.innerHTML=`<p class="muted">${tr("نحمّلو في الاختبار…","Chargement du test…")}</p>`;
  try{
    const me=await Auth.sync();
    $("#greet").textContent=me?tr("مرحبا، "+me.prenom,"Bienvenue, "+me.prenom):tr("مرحبا بيك","Bienvenue");
    $("#levels-sec").classList.toggle("hidden",!!me);
    $("#extra").classList.toggle("hidden",!me);
    if(me){$("#cta span").textContent=tr("كمّل مسارك","Continuer mon parcours");}
    const [qzRaw,riasecTypes,allDomaines]=await Promise.all([api("/quizzes/riasec"),api("/riasecTypes"),api("/domaines")]);
    const qz=trQuiz(qzRaw);
    if(me){
      const [newsRaw,tipsRaw]=await Promise.all([api("/news"),api("/tips")]);
      const open=newsRaw.map(trNews).filter(n=>daysLeft(n.deadline)>=0&&(n.levels||[]).includes(me.level)).sort((a,b)=>a.deadline.localeCompare(b.deadline));
      const n=open[0];
      $("#urgent").innerHTML=n?(()=>{const d=daysLeft(n.deadline),u=d<=7;return `<div class="card${u?" urgent":""}" style="height:100%;display:flex;flex-direction:column;justify-content:space-between"><div><div class="ct"><span class="chip ${u?"red":"amber"}">${u?tr("عاجل","Urgent"):tr("أقرب أجل","Prochaine échéance")} · ${CATN[n.cat]||""}</span><span class="dl-t">${ic("clock")} ${left(d)}</span></div><h3 class="t">${esc(n.title)}</h3><p class="sm">${esc(n.summary)}</p><p class="muted">${tr("آخر أجل : ","Échéance : ")}${bd(n.deadline)}</p></div><div class="cf"><a class="link" href="actualites.html#${encodeURIComponent(n.cat)}">${tr("تفاصيل الخبر ←","Détails →")}</a><a class="link" href="papiers.html">${tr("حضّر أوراقك","Préparer mes papiers")}</a></div></div>`})()
        :`<div class="card"><p class="muted">${tr("ما فماش آجال قريبة لمستواك.","Aucune échéance proche pour ton niveau.")}</p></div>`;
      const levelTips=tipsRaw.filter(t=>!t.levels||t.levels.includes(me.level));
      const pool=levelTips.length?levelTips:tipsRaw;
      if(pool.length){
        const wk=Math.floor((Date.now()-new Date(new Date().getFullYear(),0,1))/6048e5),tp=trTip(pool[wk%pool.length]);
        const first=(tp.body||[]).find(l=>!l.startsWith("## "))||"",lead=first.length>140?first.slice(0,140)+"…":first;
        $("#tipc").innerHTML=`<div class="card" style="height:100%;display:flex;flex-direction:column;justify-content:space-between"><div><div class="ct"><span class="chip amber">${ic("bulb")} ${tr("نصيحة الأسبوع","Conseil de la semaine")}</span><span class="tile">${ic(TIP_ICON[tp.id]||"bulb")}</span></div><h3 class="t">${esc(tp.title)}</h3><p class="sm">${esc(lead)}</p></div><div class="cf"><a class="btn sec" href="astuces.html#${tp.id}">${tr("اقرا المقال كامل","Lire l'article")} ${ic("arrow")}</a><span class="muted">${tr("قراءة : ","Lecture : ")}${readMin(tp)}</span></div></div>`;
      }else{
        $("#tipc").innerHTML=`<div class="card"><p class="muted">${tr("ما فماش نصائح متاحة توّا.","Aucun conseil disponible pour le moment.")}</p></div>`;
      }
    }
    const show=r=>{
      const uLvl=Auth.me?Auth.me.level:"bac";
      box.innerHTML=riasecResultHtml(r,riasecTypes,uLvl,allDomaines)+
        (Auth.me?"":`<p class="muted" style="margin-top:12px">${tr("سجّل باش النتيجة تتحفظ. ","Connecte-toi pour sauvegarder ton résultat. ")}<a class="link" href="inscription.html">${tr("اعمل حسابك","Créer un compte")}</a></p>`)+
        `<p style="margin-top:14px"><button type="button" class="btn sec" id="redo">${tr("عاود الاختبار","Refaire le test")}</button></p><p class="muted" style="margin-top:10px">${tr("نموذج RIASEC يساعدك تفهم ميولك العلمية والعملية حسب مقياس هولاند المعتمد في التوجيه الجامعي.","Le modèle RIASEC (Holland) identifie vos intérêts dominants pour vous orienter vers les filières adaptées.")}</p>`;
      $("#redo").onclick=start;
    };
    const start=()=>runLikertQuiz(box,qz.questions,async ans=>{
      const r=scoreRiasec(ans);
      try{
        if(Auth.me)await Auth.update({riasec:r});
        show(r);
      }catch(e){fail(e)}
    });
    if(Auth.me&&Auth.me.riasec&&Auth.me.riasec.scores)show(Auth.me.riasec);
    else start();
  }catch(e){fail(e)}
})();
