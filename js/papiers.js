(async()=>{
  const box=$("#view");
  try{
    await Auth.sync();const me=Auth.me;
    const lists=await api("/checklists");
    const progs=me?await api("/progress?userId="+me.id):[];
    const done=id=>(progs.find(x=>x.checklistId===id)||{done:[]}).done;
    const rtl=c=>(c.lang==="ar"||true)?' dir="rtl" lang="ar"':"";
    const bar=c=>{const n=done(c.id).length,t=c.steps.length;return `<p class="muted">${n}/${t} ${c.unit||"أوراق"}</p><span class="bar"><i style="width:${t?Math.round(100*n/t):0}%"></i></span>`};
    const master=()=>{
      const p=pct(lists,progs);
      box.innerHTML=(me?`<p><strong>التقدم متاعك: ${p} %</strong></p><span class="bar"><i style="width:${p}%"></i></span>`:`<p class="muted">أعمل كونت باش تقيد الأوراق اللي كملتهم وتلقى التقدم متاعك مسجل وين ما تمشي. <a href="inscription.html">نعمل كونت توا</a></p>`)+
        `<div class="grid">${lists.map(c=>`<a class="card ar"${rtl(c)} href="#${c.id}"><span class="res-icon" aria-hidden="true">${c.icon}</span><h3>${c.title}</h3><p class="muted">${c.subtitle}</p>${bar(c)}</a>`).join("")}</div>`;
    };
    const detail=c=>{
      const d=done(c.id);
      box.innerHTML=`<p><a class="btn sec" href="#">← ارجع للدوسيات</a></p><article class="card ar"${rtl(c)}><h2>${c.heading}</h2><p>${c.intro}</p>${bar(c)}<div class="panel"><h3>الوثائق اللي لازم تحضرها:</h3>${c.steps.map((s,i)=>`<label class="chk${d.includes(i)?" done":""}"><input type="checkbox" data-c="${c.id}" data-i="${i}"${d.includes(i)?" checked":""}${me?"":" disabled"}> <span>${s}</span></label>`).join("")}</div>`+
        ((c.infos||[]).length?`<div class="grid">${c.infos.map(x=>`<div class="info"><h4>${x.label}</h4><p>${x.text}</p></div>`).join("")}</div>`:"")+
        `<p class="muted">المصدر: <a href="${c.src}" target="_blank" rel="noopener">${c.srcLabel||"موقع رسمي"}</a>${c.verified?" · تم التثبت نهار "+c.verified:""}</p></article>`+
        (me?"":`<p class="muted">أعمل كونت باش تنجم تكوشي الأوراق اللي كملتهم. <a href="inscription.html">نعمل كونت توا</a></p>`);
    };
    const route=()=>{const c=lists.find(x=>x.id===+location.hash.slice(1));c?detail(c):master();window.scrollTo(0,0)};
    box.onchange=async e=>{
      const t=e.target;if(!t.dataset.c)return;
      const cid=+t.dataset.c,i=+t.dataset.i;
      try{
        let p=progs.find(x=>x.checklistId===cid);
        const cur=p?p.done:[],nd=t.checked?[...cur,i]:cur.filter(x=>x!==i);
        if(p){await api("/progress/"+p.id,"PATCH",{done:nd});p.done=nd}
        else progs.push(await api("/progress","POST",{userId:me.id,checklistId:cid,done:nd}));
        detail(lists.find(x=>x.id===cid));
      }catch(x){fail(x);route()}
    };
    window.onhashchange=route;route();
  }catch(e){fail(e)}
})();