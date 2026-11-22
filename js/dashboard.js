(async()=>{
  const root=$("#app");
  const esc = s => s ? s.toString().replace(/</g, "&lt;").replace(/>/g, "&gt;") : "";
  const lvMap = { bac: "باكالوريا", prepa: "مرحلة تحضيرية (Prépa)", licence: "إجازة" };
  const catMap = { etranger: "في الخارج", ingenieur: "هندسة", securite: "أمن ودفاع" };

  try{
    await Auth.sync();
    const me=Auth.me;
    if(!me){
      root.innerHTML=`<section class="card center"><h1>الفضاء متاعك فارغ</h1><p>أعمل كونت باش تسجل سكور الـ FG متاعك، نتائج التاست، تقدمك في الأوراق، والآجال، وتتصرّف في معلوماتك. ما نستحقوش إيميل ولا فيسبوك: بسودو ومودباس يزيّو.</p><a class="btn" href="inscription.html">نعمل كونت</a> <a class="btn sec" href="inscription.html#connexion">عندي كونت من قبل</a></section>`;
      return;
    }
    const [news,favs,lists,progs,tips]=await Promise.all([
      api("/news"),
      api("/favorites?userId="+me.id),
      api("/checklists"),
      api("/progress?userId="+me.id),
      api("/tips")
    ]);
    const mb=me.mbti?await api("/mbtiTypes/"+me.mbti.type):null;
    const mine=news.filter(n=>favs.some(f=>f.newsId===n.id)).sort((a,b)=>a.deadline.localeCompare(b.deadline));
    const t=me.test&&me.test.kind===me.level?me.test:null;
    const p=pct(lists,progs);
    const soon=news.filter(n=>daysLeft(n.deadline)>=0&&n.levels.includes(me.level)).sort((a,b)=>a.deadline.localeCompare(b.deadline)).slice(0,2);
    const wk=Math.floor((Date.now()-new Date(new Date().getFullYear(),0,1))/6048e5);
    const tip=tips[wk%tips.length];
    const first=tip.body.find(l=>!l.startsWith("## "))||"";
    const lead=first.length>110?first.slice(0,110)+"…":first;
    const tc=tip.lang==="ar"?"ar":"";
    const tr=tip.lang==="ar"?' dir="rtl" lang="ar"':"";
    const tt={bac:"الشعب متاعي",prepa:"نوع المهندس اللي يواتيني"}[me.level];

    root.innerHTML=`<h1>عسلامة ${esc(me.prenom)}</h1><p class="muted">المستوى : ${lvMap[me.level] || me.level}</p><div class="grid">`+
      (me.level==="bac"?`<section class="card"><h2>سكور الـ FG متاعي</h2>${me.fg?`<p class="big">${me.fg.fg}</p><p class="muted">${esc(me.fg.section)}</p>`:`<p>مازال ما تحسبش.</p><a class="btn" href="niveau.html">نحسب الـ FG متاعي</a>`}</section>`:"")+
      `<section class="card"><h2>${tt||"المسار متاعي"}</h2>${tt?(t?topHtml(t.top):`<p>عدّي التاست باش تكتشف نتيجتك.</p><a class="btn" href="niveau.html">عدي التاست</a>`):`<p>شوف الكونكورات اللي تواتي مستواك.</p><a class="btn" href="actualites.html">شوف الأخبار</a>`}</section>`+
      `<section class="card"><h2>بروفيل الـ MBTI متاعي</h2>${mb?`<p class="big">${me.mbti.type}</p><p><strong>${mb.name}</strong> : الخدم الممكنة، ${mb.jobs}.</p>`:`<p>مازال ما عديتوش.</p><a class="btn" href="index.html#test">عدي التاست</a>`}</section>`+
      `<section class="card"><h2>الأوراق اللازمة</h2><p class="big">${p} %</p><span class="bar"><i style="width:${p}%"></i></span><p><a href="papiers.html">كمل أوراقك</a></p></section></div>`+
      `<div class="grid"><section class="card"><h2>آخر الأخبار</h2>${soon.map(n=>{const d=daysLeft(n.deadline),u=d<=7;return `<p class="newsrow"><span class="dot${u?"":" calm"}" aria-hidden="true"></span><span><span class="tag${u?" urgent":""}">${u?"مزروب":"معلومة"} · ${catMap[n.cat] || n.cat}</span><br><strong>${n.title}</strong><br><span class="muted">آخر أجل : ${n.deadline} (يوم-${d})</span></span></p>`}).join("")||"<p>مفماش آجال قريبة لمستواك.</p>"}<p><a href="actualites.html">شوف الأخبار الكل</a></p></section><section class="card"><h2>نصيحة الجمعة</h2><h3 class="${tc}"${tr}>${tip.emoji} ${tip.title}</h3><p class="muted ${tc}"${tr}>${lead}</p><a class="btn" href="astuces.html#${tip.id}">اقرأ النصيحة</a></section></div>`+
      `<section class="card"><h2>الكالندريي متاعي</h2><div class="cal-head"><button class="btn sec" id="prev" aria-label="الشهر اللي فات">‹</button><strong id="mois"></strong><button class="btn sec" id="next" aria-label="الشهر الجاي">›</button></div><div id="cal" class="cal"></div><h3>الآجال متاعي</h3><ul id="favs"></ul></section>`+
      `<section class="card"><h2>معلوماتي</h2><label for="i-nom">اللقب</label><input type="text" id="i-nom" value="${esc(me.nom)}"><label for="i-prenom">الاسم</label><input type="text" id="i-prenom" value="${esc(me.prenom)}"><label for="i-age">العمر</label><input type="number" id="i-age" value="${esc(me.age)}"><label for="i-lvl">المستوى</label><select id="i-lvl">${Object.entries(lvMap).map(([k,v])=>`<option value="${k}">${v}</option>`).join("")}</select><p><button class="btn" id="save">سجّل</button> <span id="ok" class="muted"></span></p><p><button class="btn sec" id="out">أخرج من الكونت</button> <button class="btn sec" id="del">فسّخ الكونت</button></p></section>`;

    $("#i-lvl").value=me.level;
    $("#favs").innerHTML=mine.map(n=>{const d=daysLeft(n.deadline);return `<li><strong>${n.deadline}</strong> ${n.title} <span class="j ${d<0?"closed":d<=7?"urgent":""}">${d<0?"تسكر":"يوم-"+d}</span></li>`}).join("")||`<li>مفماش آجال. <a href="actualites.html">شوف الأخبار</a></li>`;

    const nx=mine.find(f=>daysLeft(f.deadline)>=0);
    let d=nx?new Date(nx.deadline+"T00:00:00"):new Date();
    d=new Date(d.getFullYear(),d.getMonth(),1);

    const cal=()=>{
      const y=d.getFullYear(),m=d.getMonth(),first=(new Date(y,m,1).getDay()+6)%7,n=new Date(y,m+1,0).getDate();
      $("#mois").textContent=d.toLocaleDateString("ar-TN",{month:"long",year:"numeric"});
      let h=["إ","ث","إ","خ","ج","س","أ"].map(x=>`<b>${x}</b>`).join("")+"<i></i>".repeat(first);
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
      if(!nom||!prenom||!(age>=14&&age<=60)){$("#ok").textContent="ثبت في اسمك، لقبك وعمرك.";return}
      await Auth.update({nom,prenom,age,level:$("#i-lvl").value});location.reload();
    };
    $("#out").onclick=()=>{Auth.logout();location.href="index.html"};
    $("#del").onclick=async()=>{if(confirm("متأكد تحب تفسخ الكونت ومعطياتك الكل؟")){await Auth.remove();location.href="index.html"}};
  }catch(e){fail(e)}
})();