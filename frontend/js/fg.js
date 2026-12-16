const LBL={MG:"المعدل العام",AR:"عربية",PH:"فلسفة",HG:"تاريخ وجغرافيا",F:"فرنسية",Ang:"إنجليزية",M:"رياضيات",SP:"علوم فيزيائية",SVT:"علوم الحياة والأرض",Ec:"اقتصاد",Ge:"تصرف",TE:"تكنولوجيا",ALGO:"خوارزميات",STI:"STI",SB:"علوم بيولوجية",SPS:"الاختصاص الرياضي",EP:"تربية بدنية"};
const subjLbl=k=>isFr()?(I18N_FR.subjects[k]||k):(LBL[k]||k);
const loadRef=async()=>{const[secs,regs]=await Promise.all([api("/sections"),api("/regions")]);return{secs,regs}};
const parseGrade=raw=>{
  const s=String(raw??"").trim().replace(",",".");
  if(!/^\d+(\.\d+)?$/.test(s))return NaN;
  return parseFloat(s);
};
/* Bac : ولاية + شعبة + أعداد -> السكور FG */
function bacForm(box,{secs,regs},init={},withRegion=true){
  box.innerHTML=(withRegion?`<label for="b-reg">${tr("الولاية (ولاية المعهد اللي نجحت منو)","Gouvernorat (lycée d'obtention du Bac)")}</label><select id="b-reg"><option value="">${tr("اختار الولاية","Choisir un gouvernorat")}</option>${regs.map(r=>`<option value="${esc(r.id)}">${esc(trRegionName(r.id,r.nom))}</option>`).join("")}</select>`:"")+
   `<label for="b-sec">${tr("الشعبة","Section")}</label><select id="b-sec">${secs.map(s=>`<option value="${esc(s.id)}">${esc(trSectionName(s.id,s.nom))}</option>`).join("")}</select><div id="b-in" class="f2" style="margin-top:6px"></div><p class="muted">${tr("كل الأعداد من 20. نستعملو المعدل العام (MG) وأعداد المواد باش نحسبو السكور FG ونقارنوه بالشعب.","Toutes les notes sont sur 20. La moyenne générale (MG) et les matières servent à calculer le score FG.")}</p><p style="margin-top:10px"><button type="button" class="btn sec" id="b-calc">${tr("احسب السكور FG","Calculer le score FG")}</button></p><div id="b-out" aria-live="polite"></div>`;
  const cur=()=>secs.find(s=>s.id===$("#b-sec").value)||secs[0];
  const draw=()=>{const sc=cur();$("#b-in").innerHTML=sc.subjects.map(k=>`<div><label for="g-${k}">${esc(subjLbl(k))}${sc.fg[k]?` <span class="muted">(${tr("معامل","coeff.")} ${sc.fg[k]})</span>`:""}</label><input type="number" id="g-${k}" min="0" max="20" step="0.01" value="${init.section===sc.id&&init.grades&&init.grades[k]!=null?esc(init.grades[k]):""}"></div>`).join("")};
  if(withRegion)$("#b-reg").value=init.region||"";
  $("#b-sec").value=(init.section&&secs.some(s=>s.id===init.section))?init.section:secs[0].id;
  $("#b-sec").onchange=draw;draw();
  const read=()=>{
    const bad=m=>({ok:false,error:m}),region=withRegion?$("#b-reg").value:"";
    if(withRegion&&!region)return bad(tr("اختار الولاية متاعك.","Choisissez votre gouvernorat."));
    const sc=cur(),grades={};
    for(const k of sc.subjects){const v=parseGrade($("#g-"+k).value);if(!(v>=0&&v<=20))return bad(tr("أدخل عدد بين 0 و20 في ","Entrez une note entre 0 et 20 pour ")+subjLbl(k)+".");grades[k]=v}
    const fg=fgOf(sc,grades);
    return{ok:true,profile:{region,section:sc.id,grades,fg},fg:{fg,section:sc.nom}};
  };
  $("#b-calc").onclick=()=>{const r=read();$("#b-out").innerHTML=r.ok?`<p class="big" style="margin-top:12px">${r.fg.fg}</p><p class="muted">${tr("السكور FG متاعك. النتيجة تقريبية، تأكد منها في دليل التوجيه الجامعي.","Votre score FG estimé. Vérifiez toujours avec le guide officiel d'orientation.")}</p>`:`<p class="alert">${esc(r.error)}</p>`};
  return{read};
}
/* Prépa : الشعبة (MP / PC / PT) + الترتيب */
function prepaForm(box,init={}){
  box.innerHTML=`<label for="p-fil">${tr("الشعبة التحضيرية","Filière Prépa")}</label><select id="p-fil">${Object.entries(PREP).map(([k,v])=>`<option value="${k}">${esc(v)}</option>`).join("")}</select><label for="p-rank">${tr("الترتيب متاعك في المناظرة الوطنية (Rang)","Votre rang au concours national")}</label><input type="number" id="p-rank" min="1" max="5000" step="1" placeholder="${tr("مثال : 120","Ex : 120")}" value="${init.rank!=null?esc(init.rank):""}">`;
  $("#p-fil").value=(init.prepa&&PREP[init.prepa])?init.prepa:"MP";
  return{read(){
    const raw=$("#p-rank").value.trim(),rank=Number(raw);
    if(!/^\d+$/.test(raw)||!(rank>=1&&rank<=5000))return{ok:false,error:tr("اكتب ترتيبك (رقم صحيح من 1 لـ5000).","Entrez un rang entier valide (entre 1 et 5000).")};
    return{ok:true,profile:{prepa:$("#p-fil").value,rank}};
  }};
}
