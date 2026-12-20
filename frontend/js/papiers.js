(async()=>{
  if(isFr()){
    $("#docs-h").textContent="Papiers & Démarches Administratives";
    $("#docs-sub").textContent="Prépare tes dossiers étape par étape et coche chaque pièce prête";
  }
  $("#pane").innerHTML=`<p class="muted">${tr("نحمّلو في قائمة الأوراق…","Chargement des démarches…")}</p>`;
  try{
    await Auth.sync();const me=Auth.me;
    const lists=(await api("/checklists")).map(trChecklist);
    if(!lists.length){
      $("#list").innerHTML="";
      $("#pane").innerHTML=`<p class="muted">${tr("ما فماش ملفات إدارية متاحة توّا.","Aucun dossier disponible.")}</p>`;
      $("#overall").textContent="";
      return;
    }
    const progs=me?await api("/progress?userId="+encodeURIComponent(me.id)):[];
    const ckMap=new Map(lists.map(c=>[c.id,c.steps.length]));
    const done=id=>{
      const max=ckMap.get(id)||0;
      const arr=(progs.find(x=>x.checklistId===id)||{done:[]}).done||[];
      return [...new Set(arr.filter(i=>Number.isInteger(i)&&i>=0&&i<max))];
    };
    const cur=()=>lists.find(x=>x.id===+location.hash.slice(1))||lists[0];
    const tot=lists.reduce((a,c)=>a+c.steps.length,0),dn=()=>lists.reduce((a,c)=>a+done(c.id).length,0);
    const renderList=()=>{
      const active=cur();
      $("#list").innerHTML=lists.map(c=>{
        const n=done(c.id).length,t=c.steps.length,p=t?Math.round(100*n/t):0,ok=t>0&&n===t;
        return `<a href="#${c.id}" class="item${c.id===active.id?" sel":""}"><div class="it-row"><span class="tile${ok?" ok":""}">${ic(DOC_ICON[c.id]||"file")}</span><div class="it-b"><h3>${esc(c.title)}</h3><p class="clamp">${esc(c.subtitle)}</p></div></div><div class="pr"><span>${ok?tr("الملف جاهز بالكامل","Dossier complet"):tr("تقدّم تحضير الوثائق","Avancement du dossier")}</span><b>${n} / ${t} ${esc(c.unit||tr("وثائق","pièces"))}</b></div><div class="pbar${ok?" done":""}"><i style="width:${p}%"></i></div></a>`;
      }).join("");
      $("#overall").innerHTML=me?`${ic("check")} <span>${tr("الإنجاز العام : ","Progression globale : ")}<strong>${dn()} / ${tot}</strong></span>`:`<a class="link" href="inscription.html">${tr("سجّل باش تتبّع تقدّمك","Connecte-toi pour suivre ta progression")}</a>`;
    };
    const renderPane=()=>{
      const c=cur(),d=done(c.id);
      const cleanHeading=String(c.heading||c.title).replace(/[\u{1F300}-\u{1FAFF}]/gu,"").trim();
      const srcHtml=isValidSrc(c.src)
        ?`<a class="srcbtn" href="${esc(c.src)}" target="_blank" rel="noopener noreferrer">${esc(c.srcLabel||tr("المصدر الرسمي","Source officielle"))}</a>`
        :`<span class="srcbtn disabled" title="${tr("الرابط الرسمي يتزاد قريبا","Lien officiel bientôt disponible")}">${esc(c.srcLabel||tr("المصدر الرسمي","Source officielle"))} (${tr("الرابط قريبا","bientôt")})</span>`;
      $("#pane").innerHTML=`<div class="ph"><span class="chip green">${ic(DOC_ICON[c.id]||"file","ic-xs")} ${tr("ملف إداري","Dossier administratif")}</span><div class="pane-acts"><span class="chip">${tr("الجاهزية : ","Prêt : ")}${d.length} ${tr("من","sur")} ${c.steps.length}</span><button type="button" class="btn sec btn-sm no-print" id="print-doc">${ic("printer","ic-xs")} ${tr("طباعة القائمة","Imprimer")}</button>${me&&d.length?`<button type="button" class="btn lnk no-print" id="reset-doc">${ic("refresh","ic-xs")} ${tr("إعادة ضبط","Réinitialiser")}</button>`:""}</div></div><h2>${esc(cleanHeading)}</h2><p class="sm">${esc(c.intro)}</p><h4 class="cl">${tr("الوثائق اللي لازمك تحضّرها (علّم اللي حضّرتها) :","Pièces à préparer (coche au fur et à mesure) :")}</h4>`+
        c.steps.map((s,i)=>`<label class="docrow${d.includes(i)?" checked":""}${me?"":" disabled"}"><input type="checkbox" class="cbx" data-c="${c.id}" data-i="${i}"${d.includes(i)?" checked":""}${me?"":" disabled"}><span>${esc(s)}</span></label>`).join("")+
        (me?"":`<div class="note no-print">${tr("سجّل باش تعلّم على وثائقك وتتحفظ. ","Connecte-toi pour cocher et sauvegarder tes pièces. ")}<a class="link" href="inscription.html">${tr("اعمل حسابك","Créer un compte")}</a></div>`)+
        ((c.infos||[]).length?`<div class="g2" style="margin-top:20px">${c.infos.map(x=>`<div class="ibox"><h4>${esc(x.label)}</h4><p>${esc(x.text)}</p></div>`).join("")}</div>`:"")+
        `<div class="cf" style="margin-top:24px"><span class="muted">${tr("المصدر الرسمي للإجراءات","Source officielle")}${c.verified?tr(" · تم التثبّت منو بتاريخ "," · vérifié le ")+bd(c.verified):""} :</span>${srcHtml}</div>`;
      $("#print-doc").onclick=()=>window.print();
      const rst=$("#reset-doc");
      if(rst)rst.onclick=async()=>{
        if(!await confirmBox({icon:"refresh",title:tr("إعادة ضبط القائمة؟","Réinitialiser ce dossier ?"),text:tr("باش تتنحّى كل العلامات من هذا الملف الإداري.","Toutes les cases cochées pour ce dossier seront décochées."),yes:tr("إي، عاود من الصفر","Réinitialiser")}))return;
        try{
          const p=progs.find(x=>x.checklistId===c.id);
          if(p){await api("/progress/"+encodeURIComponent(p.id),"PATCH",{done:[]});p.done=[];}
          draw();
          if(window.refreshLayoutBadges)window.refreshLayoutBadges();
        }catch(x){fail(x);}
      };
    };
    const draw=()=>{renderList();renderPane()};
    let busy=false;
    $("#pane").onchange=async e=>{
      const t=e.target;if(!t.dataset.c||!me||busy)return;
      busy=true;t.disabled=true;
      const cid=+t.dataset.c,i=+t.dataset.i;
      try{
        let p=progs.find(x=>x.checklistId===cid);
        const c0=done(cid),nd=t.checked?[...new Set([...c0,i])]:c0.filter(x=>x!==i);
        if(p){await api("/progress/"+encodeURIComponent(p.id),"PATCH",{done:nd});p.done=nd}
        else progs.push(await api("/progress","POST",{userId:me.id,checklistId:cid,done:nd}));
        draw();
        if(window.refreshLayoutBadges)window.refreshLayoutBadges();
      }catch(x){fail(x);draw()}
      finally{busy=false}
    };
    window.onhashchange=()=>{draw();if(innerWidth<1024)$("#pane").scrollIntoView({behavior:"smooth",block:"start"})};
    draw();
  }catch(e){fail(e)}
})();
