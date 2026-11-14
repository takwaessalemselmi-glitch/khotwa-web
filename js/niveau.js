(async()=>{
  const box=$("#niv");
  try{
    await Auth.sync();const me=Auth.me;
    const lvl=me?me.level:new URLSearchParams(location.search).get("l");
    if(!LV[lvl]){
      const d={bac:"Calcul du FG et test de 20 questions.",prepa:"Test de 10 questions : quel type d'ingénieur ?",licence:"Concours, masters et études à l'étranger."};
      box.innerHTML=`<h1>Tu es en quel niveau ?</h1><p class="muted">Choisis ton niveau pour continuer. Avec un compte, Khotwa s'en souvient pour toi.</p><div class="grid">${Object.entries(LV).map(([k,v])=>`<a class="card" href="niveau.html?l=${k}"><h3>${v}</h3><p class="muted">${d[k]}</p></a>`).join("")}</div>`;
      return;
    }
    box.innerHTML=`<h1>${me?"Bonjour "+esc(me.prenom)+", ton":"Ton"} parcours ${LV[lvl]}</h1>`+(me?"":`<p class="muted">Niveau choisi : ${LV[lvl]}. <a href="niveau.html">Changer</a></p>`)+`<div id="part"></div>`;
    const part=$("#part"),sec=()=>{const s=document.createElement("section");s.className="card";part.append(s);return s};
    if(lvl==="licence"){
      sec().innerHTML=`<h2>Concours et opportunités</h2><p>Voici les offres pour les étudiants de licence.</p><p><a class="btn" href="actualites.html#ingenieur">Licence vers ingénieur</a> <a class="btn" href="actualites.html#etranger">Études à l'étranger</a> <a class="btn" href="actualites.html#securite">Concours sécurité</a></p>`;
      return;
    }
    if(lvl==="bac"){
      const fb=sec();
      const form=()=>{fb.innerHTML=`<h2>Calculer mon score FG</h2><div id="fgb"></div>`;fgForm($("#fgb"),async r=>{
        if(Auth.me)await Auth.update({fg:r});else $("#fg-out").insertAdjacentHTML("beforeend",`<p class="muted">Inscris-toi pour garder ce résultat. <a href="inscription.html">Créer mon espace</a></p>`);
      })};
      const f=me&&me.fg;
      if(f){fb.innerHTML=`<h2>Mon score FG</h2><p class="big">${f.fg}</p><p class="muted">Section : ${esc(f.section)}.</p><button class="btn sec" id="rf">Recalculer</button>`;$("#rf").onclick=form}else form();
    }
    const tb=sec(),q=await api("/quizzes/"+lvl);
    const res=t=>{
      tb.innerHTML=`<h2>${q.title}</h2><p class="muted">Test du ${t.date}</p>${topHtml(t.top)}<button class="btn sec" id="rt">Refaire le test</button>`+(Auth.me?"":`<p class="muted">Inscris-toi pour garder ce résultat. <a href="inscription.html">Créer mon espace</a></p>`);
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
    const s=me&&me.test;s&&s.kind===lvl?res(s):run();
  }catch(e){fail(e)}
})();
