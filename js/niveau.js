(async()=>{
  const box=$("#niv");
  try{
    await Auth.sync();
    const me=Auth.me;
    const lvl=me?me.level:new URLSearchParams(location.search).get("l");
    
    // Si aucun niveau n'est choisi
    if(!LV[lvl]){
      const d={bac:"نحسبولك FG ونعملولك تاست 20 سؤال.",prepa:"تاست 10 أسئلة: شنوة نوع المهندس اللي يواتيك؟",licence:"عروض، ماستار وقراية لبرة."};
      box.innerHTML=`<h1>شنوة مستواك؟</h1><p class="muted">اختار مستواك باش نكملو. كي تبدا مقيد، خطوة يخبيلك معطياتك.</p><div class="grid">${Object.entries(LV).map(([k,v])=>`<a class="card" href="niveau.html?l=${k}"><h3>${v}</h3><p class="muted">${d[k]}</p></a>`).join("")}</div>`;
      return;
    }
    
    // En-tête de la page
    box.innerHTML=`<h1>${me?"عسلامة "+esc(me.prenom)+"، مسارك":"مسارك"} ${LV[lvl]}</h1>`+(me?"":`<p class="muted">المستوى اللي اخترتو: ${LV[lvl]}. <a href="niveau.html">بدل المستوى</a></p>`)+`<div id="part"></div>`;
    
    const part=$("#part");
    const sec=()=>{const s=document.createElement("section");s.className="card";part.append(s);return s};
    
    // Section Licence
    if(lvl==="licence"){
      sec().innerHTML=`<h2>عروض ومناظرات</h2><p>هذي العروض الخاصة بجماعة الإجازة.</p><p><a class="btn" href="actualites.html#ingenieur">من الإجازة للهندسة</a> <a class="btn" href="actualites.html#etranger">قراية لبرة</a> <a class="btn" href="actualites.html#securite">مناظرات الأمن</a></p>`;
      return;
    }
    
    // Section Bac (Formulaire FG)
    if(lvl==="bac"){
      const fb=sec();
      const form=()=>{fb.innerHTML=`<h2>نحسب سكور الـ FG</h2><div id="fgb"></div>`;if(typeof fgForm!=="undefined")fgForm($("#fgb"),async r=>{
        if(Auth.me)await Auth.update({fg:r});else $("#fg-out").insertAdjacentHTML("beforeend",`<p class="muted">قيد معانا باش تسجل نتيجتك. <a href="inscription.html">نعمل كونت</a></p>`);
      })};
      const f=me&&me.fg;
      if(f){fb.innerHTML=`<h2>سكور الـ FG متاعي</h2><p class="big">${f.fg}</p><p class="muted">الشعبة : ${esc(f.section)}.</p><button class="btn sec" id="rf">عاود احسب</button>`;$("#rf").onclick=form}else form();
    }
    
    // Section Test (Prépa & Bac)
    const tb=sec();
    const q=await api("/quizzes/"+lvl);
    
    const res=t=>{
      // Création du HTML pour afficher les barres de pourcentage du résultat
      const htmlResult = "<ol style='padding-right:20px;'>" + t.top.map(x=>`<li style="margin-bottom:15px; font-size:1.1em;"><strong>${x.n}</strong> (${x.s} %)<br><span class="bar"><i style="width:${x.s}%"></i></span></li>`).join("") + "</ol>";
      
      tb.innerHTML=`<h2>${q.title}</h2><p class="muted">تاست نهار ${t.date}</p>` + htmlResult + `<button class="btn sec" style="margin-top:20px;" id="rt">عاود التاست</button>`+(Auth.me?"":`<p class="muted" style="margin-top:10px;">قيد معانا باش تسجل نتيجتك. <a href="inscription.html">نعمل كونت</a></p>`);
      $("#rt").onclick=run;
    };
    
    const run=()=>{
      tb.innerHTML=`<h2>${q.title}</h2><div id="tq"></div>`;
      runQuiz($("#tq"),q.questions,async ans=>{
        const t={kind:lvl,top:rank(ans,q.domains),date:new Date().toISOString().slice(0,10)};
        if(Auth.me)await Auth.update({test:t});
        res(t);
      });
    };
    
    // Afficher directement le résultat s'il existe déjà dans la base
    const s=me&&me.test;
    s&&s.kind===lvl?res(s):run();
    
  }catch(e){fail(e)}
})();