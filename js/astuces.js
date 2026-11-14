(async()=>{
  const box=$("#view");
  try{
    await Auth.sync();
    const tips=await api("/tips");
    const read=()=>new Set((Auth.me&&Auth.me.read)||[]);
    const ar=t=>t.lang==="ar",rtl=t=>ar(t)?' dir="rtl" lang="ar"':"";
    const badge=t=>read().has(t.id)?`<span class="badge read">✓ مقري</span>`:`<span class="badge">○ مازال</span>`;
    const master=()=>{
      box.innerHTML=`<p class="muted">Des conseils pratiques, en tounsi et en français, pour bien vivre ta vie étudiante.</p><div class="grid">${tips.map(t=>`<a class="card" href="#${t.id}"><div class="banner">${t.emoji}<span class="tag">${t.cat}</span>${badge(t)}</div><h3 class="${ar(t)?"ar":""}"${rtl(t)}>${t.title}</h3><span class="j">Lire →</span></a>`).join("")}</div>`;
    };
    const detail=t=>{
      const r=read().has(t.id);
      box.innerHTML=`<p><a class="btn sec" href="#">← Retour</a></p><article class="card article${ar(t)?" ar":""}"${rtl(t)}><p class="center" style="font-size:56px;margin:0">${t.emoji}</p><h1>${t.title}</h1>${t.body.map(l=>l.startsWith("## ")?`<h3>${l.slice(3)}</h3>`:`<p>${l}</p>`).join("")}<p class="center"><button class="btn${r?"":" sec"}" id="tg">${r?"Astuce lue / مقري":"Marquer comme lu / علّم كمقروء"}</button></p><p class="center muted" id="tgm"></p></article>`;
      $("#tg").onclick=async()=>{
        if(!Auth.me){$("#tgm").innerHTML=`Inscris-toi pour garder la liste de tes astuces lues. <a href="inscription.html">Créer mon espace</a>`;return}
        try{const s=read();r?s.delete(t.id):s.add(t.id);await Auth.update({read:[...s]});detail(t)}catch(x){fail(x)}
      };
    };
    const route=()=>{const t=tips.find(x=>x.id===+location.hash.slice(1));t?detail(t):master();window.scrollTo(0,0)};
    window.onhashchange=route;route();
  }catch(e){fail(e)}
})();
