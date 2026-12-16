(async()=>{
  if(isFr()){
    $("#news-h").textContent="Actualités & Opportunités 📰";
    $("#q").placeholder="Rechercher une offre ou un concours";
    $("#q").setAttribute("aria-label","Rechercher une offre ou un concours");
    $("#open-lbl").textContent="Offres ouvertes uniquement";
    $("#mine-lbl").textContent="Adaptées à mon niveau";
    const pNames={all:"Toutes",etranger:"Études à l'étranger",ingenieur:"Licence → Ingénieur",securite:"Concours de sécurité",urgent:"Urgent 🚨"};
    document.querySelectorAll(".pill-b").forEach(b=>{if(pNames[b.dataset.cat])b.textContent=pNames[b.dataset.cat];});
  }
  const CATS=isFr()
    ?{etranger:{t:"Études à l'étranger",c:"green",d:"Bourses internationales et opportunités de mobilité."},ingenieur:{t:"Licence → Ingénieur",c:"",d:"Concours spécifiques et passerelles vers les écoles d'ingénieurs."},securite:{t:"Concours de sécurité",c:"amber",d:"Police, Garde Nationale, Douane et concours publics."}}
    :{etranger:{t:"القراية في الخارج",c:"green",d:"منح دولية وفرص للقراية خارج تونس."},ingenieur:{t:"من الإجازة للهندسة",c:"",d:"مناظرات خاصة بطلبة الإجازة الكبار (18 سنة وأكثر) اللي يحبو يدخلو لمدرسة مهندسين."},securite:{t:"مناظرات الأمن",c:"amber",d:"الشرطة (Chorta)، الحرس الوطني، الديوانة ومناظرات عمومية أخرى."}};
  $("#list").innerHTML=`<div class="card c12" style="grid-column:1/-1"><p class="muted">${tr("نحمّلو في الأخبار والفرص…","Chargement des actualités…")}</p></div>`;
  try{
    await Auth.sync();const me=Auth.me;
    const [newsRaw,f0]=await Promise.all([api("/news"),me?api("/favorites?userId="+encodeURIComponent(me.id)):[]]);
    const news=newsRaw.map(trNews);
    const h=location.hash.slice(1);let favs=f0,cat=(h in CATS||h==="urgent")?h:"all";
    const qInit=new URLSearchParams(location.search).get("q")||"";
    $("#q").value=qInit;
    if($("#gq"))$("#gq").value=qInit;
    $("#mine-w").classList.toggle("hidden",!me);$("#mine").checked=!!me;
    const render=()=>{
      const q=$("#q").value.trim().toLowerCase(),open=$("#open").checked,mine=me&&$("#mine").checked;
      document.querySelectorAll(".pill-b").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.cat===cat)));
      $("#desc").textContent=cat in CATS?CATS[cat].d:cat==="urgent"
        ?tr("العروض اللي آخر أجل متاعها في الأسبوع الجاي.","Offres dont l'échéance est dans les 7 prochains jours.")
        :tr("كل الفرص والآجال في بلاصة وحدة : منح، مناظرات وفرص.","Toutes les bourses, concours et opportunités au même endroit.");
      let list=news.filter(n=>{
        const hay=[n.title,n.org,n.summary,...(n.docs||[])].filter(Boolean).join(" ").toLowerCase();
        return (cat in CATS?n.cat===cat:true)&&(!open||daysLeft(n.deadline)>=0)&&(!mine||(n.levels||[]).includes(me.level))&&(!q||hay.includes(q));
      });
      if(cat==="urgent")list=list.filter(n=>{const d=daysLeft(n.deadline);return d>=0&&d<=7});
      list.sort((a,b)=>a.deadline.localeCompare(b.deadline));
      $("#list").innerHTML=list.map(n=>{
        const d=daysLeft(n.deadline),f=favs.some(x=>x.newsId===n.id),u=d>=0&&d<=7,k=CATS[n.cat]||{t:n.cat||tr("أخبار","Actualités"),c:""};
        const srcHtml=isValidSrc(n.src)
          ?`<a class="link" href="${esc(n.src)}" target="_blank" rel="noopener noreferrer">${tr("المصدر الرسمي","Source officielle")}</a>`
          :`<span class="muted">${tr("المصدر الرسمي قريبا","Source à venir")}</span>`;
        const verHtml=n.verified?`${tr("تم التثبّت منو بتاريخ ","Vérifié le ")}${bd(n.verified)} · `:"";
        return `<article class="card${u?" urgent":""}" style="display:flex;flex-direction:column;justify-content:space-between"><div><div class="ct"><span class="chip ${k.c}">${u?tr("عاجل · ","Urgent · "):""}${k.t}</span><span class="dl-t ${d<0?"closed":u?"urgent":""}">${ic("clock")} ${d<0?tr("تسكّرت","Clôturé"):tr("آخر أجل : ","Échéance : ")+bd(n.deadline)+" ("+left(d)+")"}</span></div><h3 class="t">${esc(n.title)}</h3><p class="muted">${esc(n.org)}</p><p class="sm" style="margin-top:8px">${esc(n.summary)}</p><p class="sm"><strong>${tr("اللي لازم تحضّرو : ","Pièces à préparer : ")}</strong>${(n.docs||[]).map(esc).join("، ")}</p></div><div class="cf"><span class="muted">${verHtml}${srcHtml}</span>${d>=0?`<button type="button" class="btn sec fav" data-id="${n.id}">${f?tr("شيلو من الروزنامة","Retirer du calendrier"):tr("حطّو في الروزنامة","Ajouter au calendrier")}</button>`:""}</div></article>`;
      }).join("")||`<div class="card c12" style="grid-column:1/-1"><p class="muted">${tr("ما فماش عروض بالفلاتر هاذم. ","Aucune offre avec ces filtres. ")}${me?tr("شيل العلامة من «على قد مستواي» ولا ","Décochez « Adaptées à mon niveau » ou "):""}${tr("بدّل البحث.","modifiez la recherche.")}</p></div>`;
    };
    document.querySelectorAll(".pill-b").forEach(b=>b.onclick=()=>{cat=b.dataset.cat;history.replaceState(null,"","#"+cat);render()});
    $("#q").oninput=render;$("#open").onchange=render;$("#mine").onchange=render;
    $("#list").onclick=async e=>{
      const b=e.target.closest(".fav");if(!b||b.disabled)return;
      if(!me){
        $("#msg").innerHTML=`${tr("سجّل باش تحفظ الآجال متاعك. ","Connectez-vous pour enregistrer vos échéances. ")}<a class="link" href="inscription.html">${tr("اعمل حسابك","Créer un compte")}</a>`;
        $("#msg").scrollIntoView({behavior:"smooth",block:"nearest"});
        return;
      }
      b.disabled=true;
      try{
        const id=+b.dataset.id,f=favs.find(x=>x.newsId===id);
        if(f){await api("/favorites/"+encodeURIComponent(f.id),"DELETE");favs=favs.filter(x=>x!==f)}
        else favs.push(await api("/favorites","POST",{userId:me.id,newsId:id}));
        $("#msg").textContent=tr("الروزنامة تبدّلت.","Calendrier mis à jour.");
        render();
      }catch(x){b.disabled=false;fail(x)}
    };
    render();
  }catch(e){fail(e)}
})();
