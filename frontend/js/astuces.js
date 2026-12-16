(async()=>{
  if(isFr()){
    $("#tips-h").textContent="Conseils & Astuces de la Vie Étudiante 💡";
    $("#tips-sub").textContent="Des guides pratiques pour réussir ton parcours et gérer ton budget";
  }
  $("#pane").innerHTML=`<p class="muted">${tr("نحمّلو في النصائح…","Chargement des conseils…")}</p>`;
  try{
    await Auth.sync();
    const tips=(await api("/tips")).map(trTip);
    if(!tips.length){
      $("#list").innerHTML="";
      $("#pane").innerHTML=`<p class="muted">${tr("ما فماش نصائح متاحة توّا.","Aucun conseil disponible pour le moment.")}</p>`;
      $("#progress").textContent="0 / 0";
      return;
    }
    const read=()=>new Set((Auth.me&&Auth.me.read)||[]);
    const cur=()=>tips.find(x=>x.id===+location.hash.slice(1))||tips[0];
    const lead=t=>(t.body||[]).find(l=>!l.startsWith("## "))||"";
    const renderList=()=>{
      const c=cur();
      $("#list").innerHTML=tips.map(t=>`<a href="#${t.id}" class="item${t.id===c.id?" sel":""}"><div class="it-row"><span class="tile">${esc(t.emoji)}</span><div class="it-b"><div class="ct" style="margin:0"><span class="chip">${esc(t.cat)}</span>${read().has(t.id)?`<span class="chip green">✓ ${tr("مقروء","Lu")}</span>`:`<span class="chip grey">${tr("غير مقروء","Non lu")}</span>`}</div><h3>${esc(t.title)}</h3><p class="clamp">${esc(lead(t))}</p></div></div></a>`).join("");
      $("#progress").innerHTML=`✅ ${tr("المقروءة : ","Lus : ")}<strong>${read().size} ${tr("من","sur")} ${tips.length}</strong>`;
    };
    const renderPane=()=>{
      const t=cur(),r=read().has(t.id);
      $("#pane").innerHTML=`<div class="ph"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><span class="chip">${esc(t.cat)}</span><span class="dl-t">${ic("clock")} ${tr("قراءة : ","Lecture : ")}${readMin(t)}</span></div><span style="font-size:34px">${esc(t.emoji)}</span></div><h2>${esc(t.title)}</h2><div class="reader" style="margin-top:20px">${(t.body||[]).map(l=>l.startsWith("## ")?`<h4>${esc(l.slice(3))}</h4>`:`<p>${esc(l)}</p>`).join("")}</div><div class="pf"><p class="muted">${tr("كمّلت قراية المقال؟ علّمو كمقروء.","Article terminé ? Marque-le comme lu.")}</p><button type="button" class="btn${r?" ok":""}" id="tg">${r?tr("✓ النصيحة مقرية","✓ Conseil lu"):tr("علّمها كمقروءة","Marquer comme lu")}</button></div><p class="muted" id="tgm" style="margin-top:10px"></p>`;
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
    window.onhashchange=()=>{draw();if(innerWidth<1024)$("#pane").scrollIntoView({behavior:"smooth",block:"start"})};
    draw();
  }catch(e){fail(e)}
})();
