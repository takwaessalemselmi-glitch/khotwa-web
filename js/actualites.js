const CATS={etranger:{t:"Études à l'étranger",d:"Bourses internationales et chances d'étudier hors de Tunisie."},ingenieur:{t:"Licence vers ingénieur",d:"Concours dédiés aux étudiants de licence majeurs qui visent une école d'ingénieurs."},securite:{t:"Concours sécurité",d:"Police (Chorta), Garde nationale, Douane et autres concours publics."}};
(async()=>{
  try{
    await Auth.sync();const me=Auth.me;
    const [news,f0]=await Promise.all([api("/news"),me?api("/favorites?userId="+me.id):[]]);
    let favs=f0,cat=location.hash.slice(1) in CATS?location.hash.slice(1):"etranger";
    $("#mine-w").classList.toggle("hidden",!me);$("#mine").checked=!!me;
    const render=()=>{
      const q=$("#q").value.toLowerCase(),open=$("#open").checked,mine=me&&$("#mine").checked;
      document.querySelectorAll(".tab").forEach(b=>b.setAttribute("aria-selected",b.dataset.cat===cat));
      $("#desc").textContent=CATS[cat].d;
      const list=news.filter(n=>n.cat===cat&&(!open||daysLeft(n.deadline)>=0)&&(!mine||n.levels.includes(me.level))&&(n.title+n.org+n.summary).toLowerCase().includes(q)).sort((a,b)=>a.deadline.localeCompare(b.deadline));
      $("#list").innerHTML=list.map(n=>{
        const d=daysLeft(n.deadline),f=favs.some(x=>x.newsId===n.id);
        return `<article class="card"><span class="tag">${CATS[cat].t}</span><h3>${n.title}</h3><p class="muted">${n.org}</p><p>${n.summary}</p><p class="muted"><strong>À préparer :</strong> ${n.docs.join(", ")}</p><p class="j ${d<0?"closed":d<=7?"urgent":""}">${d<0?"Clôturé":"Date limite : "+n.deadline+" (J-"+d+")"}</p><p class="muted">Vérifié le ${n.verified} · <a href="${n.src}">Source officielle</a></p>${d>=0?`<button class="btn sec fav" data-id="${n.id}">${f?"Retirer de mon calendrier":"Ajouter à mon calendrier"}</button>`:""}</article>`;
      }).join("")||`<p class="card">Aucune offre pour ces filtres. ${me?"Décoche « Pour mon niveau » ou ":""}modifie ta recherche.</p>`;
    };
    document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{cat=b.dataset.cat;location.hash=cat;render()});
    $("#q").oninput=render;$("#open").onchange=render;$("#mine").onchange=render;
    $("#list").onclick=async e=>{
      const b=e.target.closest(".fav");if(!b)return;
      if(!me){$("#msg").innerHTML=`Inscris-toi pour sauvegarder tes échéances. <a href="inscription.html">Créer mon espace</a>`;return}
      try{
        const id=+b.dataset.id,f=favs.find(x=>x.newsId===id);
        if(f){await api("/favorites/"+f.id,"DELETE");favs=favs.filter(x=>x!==f)}else favs.push(await api("/favorites","POST",{userId:me.id,newsId:id}));
        $("#msg").textContent="Calendrier mis à jour.";render();
      }catch(x){fail(x)}
    };
    render();
  }catch(e){fail(e)}
})();
