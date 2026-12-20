(async()=>{
  if(isFr()){
    $("#tips-h").textContent="Conseils & Expériences d'Étudiants";
    $("#tips-sub").textContent="Guides pratiques adaptés à ton parcours, bien-être et sources utiles";
    $("#tp-mine").textContent="Adaptés à mon niveau";
    $("#tp-all").textContent="Tous";
    $("#tp-bac").textContent="Bac";
    $("#tp-prepa").textContent="Prépa";
    $("#tp-lic").textContent="Licence";
    $("#tp-well").textContent="Bien-être & Budget";
  }
  $("#pane").innerHTML=`<p class="muted">${tr("نحمّلو في النصائح…","Chargement des conseils…")}</p>`;
  try{
    await Auth.sync();
    const me=Auth.me;
    const allTips=(await api("/tips")).map(trTip);
    if(!allTips.length){
      $("#list").innerHTML="";
      $("#pane").innerHTML=`<p class="muted">${tr("ما فماش نصائح متاحة توّا.","Aucun conseil disponible pour le moment.")}</p>`;
      $("#progress").textContent="0 / 0";
      return;
    }
    $("#tp-mine").classList.toggle("hidden",!me);
    let filter=me?"mine":"all";
    const read=()=>new Set((Auth.me&&Auth.me.read)||[]);
    const filtered=()=>{
      if(filter==="all")return allTips;
      if(filter==="mine"&&me)return allTips.filter(t=>!t.levels||t.levels.includes(me.level));
      if(filter==="well")return allTips.filter(t=>["Budget","Survie","Bons Plans","الراحة","Bien-être"].includes(t.cat)||(t.levels&&t.levels.length===3));
      return allTips.filter(t=>t.levels&&t.levels.includes(filter));
    };
    const cur=()=>{
      const list=filtered();
      return list.find(x=>x.id===+location.hash.slice(1))||list[0]||allTips[0];
    };
    const lead=t=>(t.body||[]).find(l=>!l.startsWith("## "))||"";
    const renderList=()=>{
      const list=filtered(),c=cur();
      document.querySelectorAll("#tip-pills .pill-b").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.f===filter)));
      $("#list").innerHTML=list.map(t=>`<a href="#${t.id}" class="item${t.id===c.id?" sel":""}"><div class="it-row"><span class="tile">${ic(TIP_ICON[t.id]||"bulb")}</span><div class="it-b"><div class="ct" style="margin:0"><span class="chip">${esc(t.cat)}</span>${t.youtubeId?`<span class="chip blue">${tr("فيديو","Vidéo")}</span>`:""}${read().has(t.id)?`<span class="chip green">${ic("check","ic-xs")} ${tr("مقروء","Lu")}</span>`:`<span class="chip grey">${tr("غير مقروء","Non lu")}</span>`}</div><h3>${esc(t.title)}</h3><p class="clamp">${esc(lead(t))}</p></div></div></a>`).join("")
        ||`<div class="card"><p class="muted">${tr("ما فماش مقالات في هذا الصنف.","Aucun article dans cette catégorie.")}</p></div>`;
      $("#progress").innerHTML=`${ic("check")} <span>${tr("المقروءة : ","Lus : ")}<strong>${read().size} ${tr("من","sur")} ${allTips.length}</strong></span>`;
    };
    const renderPane=()=>{
      const t=cur(),r=read().has(t.id);
      const videoHtml=t.youtubeId
        ?`<div class="video-wrap"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(t.youtubeId)}" title="${esc(t.title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>`
        :"";
      $("#pane").innerHTML=`<div class="ph"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><span class="chip">${esc(t.cat)}</span>${t.youtubeId?`<span class="chip blue">${tr("فيديو + مقال","Vidéo + Article")}</span>`:""}<span class="dl-t">${ic("clock")} ${tr("قراءة : ","Lecture : ")}${readMin(t)}</span></div><span class="tile">${ic(TIP_ICON[t.id]||"bulb")}</span></div><h2>${esc(t.title)}</h2>${videoHtml}<div class="reader" style="margin-top:20px">${(t.body||[]).map(l=>l.startsWith("## ")?`<h4>${esc(l.slice(3))}</h4>`:`<p>${esc(l)}</p>`).join("")}</div>`+
        `<div class="pf"><p class="muted">${tr("كمّلت قراية المقال؟ علّمو كمقروء.","Article terminé ? Marque-le comme lu.")}</p><button type="button" class="btn${r?" ok":""}" id="tg">${r?`${ic("check")} ${tr("النصيحة مقرية","Conseil lu")}`:tr("علّمها كمقروءة","Marquer comme lu")}</button></div><p class="muted" id="tgm" style="margin-top:10px"></p>`;
      $("#tg").onclick=async()=>{
        if(!Auth.me){$("#tgm").innerHTML=`${tr("سجّل باش تحتفظ بقائمة النصائح اللي قريتها. ","Connecte-toi pour sauvegarder tes lectures. ")}<a class="link" href="inscription.html">${tr("اعمل حسابك","Créer un compte")}</a>`;return}
        const btn=$("#tg");btn.disabled=true;
        try{
          const s=read();r?s.delete(t.id):s.add(t.id);
          await Auth.update({read:[...s]});
          draw();
          if(window.refreshLayoutBadges)window.refreshLayoutBadges();
        }catch(x){btn.disabled=false;fail(x)}
      };
    };
    const draw=()=>{renderList();renderPane()};
    document.querySelectorAll("#tip-pills .pill-b").forEach(b=>b.onclick=()=>{filter=b.dataset.f;draw();});
    window.onhashchange=()=>{draw();if(innerWidth<1024)$("#pane").scrollIntoView({behavior:"smooth",block:"start"})};
    draw();
  }catch(e){fail(e)}
})();
