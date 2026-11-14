(async()=>{
  const root=$("#app");
  try{
    await Auth.sync();const me=Auth.me;
    if(!me){
      root.innerHTML=`<section class="card center"><h1>Ton espace est vide</h1><p>Crée ton espace pour sauvegarder ton score FG, tes résultats de tests, ta progression dans les papiers et tes échéances, et pour gérer tes informations. Pas d'email ni de réseau social : un pseudo et un mot de passe suffisent.</p><a class="btn" href="inscription.html">Créer mon espace</a> <a class="btn sec" href="inscription.html#connexion">J'ai déjà un compte</a></section>`;
      return;
    }
    const [news,favs,lists,progs,tips]=await Promise.all([api("/news"),api("/favorites?userId="+me.id),api("/checklists"),api("/progress?userId="+me.id),api("/tips")]);
    const mb=me.mbti?await api("/mbtiTypes/"+me.mbti.type):null;
    const mine=news.filter(n=>favs.some(f=>f.newsId===n.id)).sort((a,b)=>a.deadline.localeCompare(b.deadline));
    const t=me.test&&me.test.kind===me.level?me.test:null,p=pct(lists,progs);
    const soon=news.filter(n=>daysLeft(n.deadline)>=0&&n.levels.includes(me.level)).sort((a,b)=>a.deadline.localeCompare(b.deadline)).slice(0,2);
    const wk=Math.floor((Date.now()-new Date(new Date().getFullYear(),0,1))/6048e5),tip=tips[wk%tips.length];
    const first=tip.body.find(l=>!l.startsWith("## "))||"",lead=first.length>110?first.slice(0,110)+"…":first;
    const tc=tip.lang==="ar"?"ar":"",tr=tip.lang==="ar"?' dir="rtl" lang="ar"':"";
    const tt={bac:"Mes filières",prepa:"Mon type d'ingénieur"}[me.level];
    root.innerHTML=`<h1>Bonjour ${esc(me.prenom)}</h1><p class="muted">Niveau : ${LV[me.level]}</p><div class="grid">`+
      (me.level==="bac"?`<section class="card"><h2>Mon score FG</h2>${me.fg?`<p class="big">${me.fg.fg}</p><p class="muted">${esc(me.fg.section)}</p>`:`<p>Pas encore calculé.</p><a class="btn" href="niveau.html">Calculer mon FG</a>`}</section>`:"")+
      `<section class="card"><h2>${tt||"Mon parcours"}</h2>${tt?(t?topHtml(t.top):`<p>Passe le test pour découvrir ton résultat.</p><a class="btn" href="niveau.html">Passer le test</a>`):`<p>Parcours les concours adaptés à ton niveau.</p><a class="btn" href="actualites.html">Voir les actualités</a>`}</section>`+
      `<section class="card"><h2>Mon profil MBTI</h2>${mb?`<p class="big">${me.mbti.type}</p><p><strong>${mb.name}</strong> : métiers possibles, ${mb.jobs}.</p>`:`<p>Pas encore passé.</p><a class="btn" href="index.html#test">Passer le test</a>`}</section>`+
      `<section class="card"><h2>Papiers nécessaires</h2><p class="big">${p} %</p><span class="bar"><i style="width:${p}%"></i></span><p><a href="papiers.html">Continuer mes démarches</a></p></section></div>`+
      `<div class="grid"><section class="card"><h2>Dernières actualités</h2>${soon.map(n=>{const d=daysLeft(n.deadline),u=d<=7;return `<p class="newsrow"><span class="dot${u?"":" calm"}" aria-hidden="true"></span><span><span class="tag${u?" urgent":""}">${u?"Urgent":"Info"} · ${CATN[n.cat]}</span><br><strong>${n.title}</strong><br><span class="muted">Date limite : ${n.deadline} (J-${d})</span></span></p>`}).join("")||"<p>Aucune échéance proche pour ton niveau.</p>"}<p><a href="actualites.html">Voir toutes les actualités</a></p></section><section class="card"><h2>Astuce de la semaine</h2><h3 class="${tc}"${tr}>${tip.emoji} ${tip.title}</h3><p class="muted ${tc}"${tr}>${lead}</p><a class="btn" href="astuces.html#${tip.id}">Lire l'astuce</a></section></div>`+
      `<section class="card"><h2>Mon calendrier</h2><div class="cal-head"><button class="btn sec" id="prev" aria-label="Mois précédent">‹</button><strong id="mois"></strong><button class="btn sec" id="next" aria-label="Mois suivant">›</button></div><div id="cal" class="cal"></div><h3>Mes échéances</h3><ul id="favs"></ul></section>`+
      `<section class="card"><h2>Mes informations</h2><label for="i-nom">Nom</label><input type="text" id="i-nom" value="${esc(me.nom)}"><label for="i-prenom">Prénom</label><input type="text" id="i-prenom" value="${esc(me.prenom)}"><label for="i-age">Âge</label><input type="number" id="i-age" value="${esc(me.age)}"><label for="i-lvl">Niveau</label><select id="i-lvl">${Object.entries(LV).map(([k,v])=>`<option value="${k}">${v}</option>`).join("")}</select><p><button class="btn" id="save">Enregistrer</button> <span id="ok" class="muted"></span></p><p><button class="btn sec" id="out">Se déconnecter</button> <button class="btn sec" id="del">Supprimer mon compte</button></p></section>`;
    $("#i-lvl").value=me.level;
    $("#favs").innerHTML=mine.map(n=>{const d=daysLeft(n.deadline);return `<li><strong>${n.deadline}</strong> ${n.title} <span class="j ${d<0?"closed":d<=7?"urgent":""}">${d<0?"Clôturé":"J-"+d}</span></li>`}).join("")||`<li>Aucune échéance. <a href="actualites.html">Parcourir les actualités</a></li>`;
    const nx=mine.find(f=>daysLeft(f.deadline)>=0);
    let d=nx?new Date(nx.deadline+"T00:00:00"):new Date();d=new Date(d.getFullYear(),d.getMonth(),1);
    const cal=()=>{
      const y=d.getFullYear(),m=d.getMonth(),first=(new Date(y,m,1).getDay()+6)%7,n=new Date(y,m+1,0).getDate();
      $("#mois").textContent=d.toLocaleDateString("fr-FR",{month:"long",year:"numeric"});
      let h=["L","M","M","J","V","S","D"].map(x=>`<b>${x}</b>`).join("")+"<i></i>".repeat(first);
      for(let i=1;i<=n;i++){
        const iso=`${y}-${String(m+1).padStart(2,"0")}-${String(i).padStart(2,"0")}`,e=mine.find(f=>f.deadline===iso);
        h+=e?`<span class="mark" title="${e.title}">${i}</span>`:`<span>${i}</span>`;
      }
      $("#cal").innerHTML=h;
    };
    $("#prev").onclick=()=>{d=new Date(d.getFullYear(),d.getMonth()-1,1);cal()};
    $("#next").onclick=()=>{d=new Date(d.getFullYear(),d.getMonth()+1,1);cal()};
    cal();
    $("#save").onclick=async()=>{
      const age=+$("#i-age").value,nom=$("#i-nom").value.trim(),prenom=$("#i-prenom").value.trim();
      if(!nom||!prenom||!(age>=14&&age<=60)){$("#ok").textContent="Vérifie ton nom, ton prénom et ton âge.";return}
      await Auth.update({nom,prenom,age,level:$("#i-lvl").value});location.reload();
    };
    $("#out").onclick=()=>{Auth.logout();location.href="index.html"};
    $("#del").onclick=async()=>{if(confirm("Supprimer ton compte et toutes tes données ?")){await Auth.remove();location.href="index.html"}};
  }catch(e){fail(e)}
})();
