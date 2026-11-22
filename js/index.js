// Protection : On vérifie que le formulaire existe avant d'ajouter une action
if($("#go")) {
  $("#go").onsubmit=e=>{e.preventDefault();const l=$("#lvl").value;location.href="niveau.html"+(l?"?l="+l:"")};
}

(async()=>{
  try{
    const me=await Auth.sync();
    // Affichage personnalisé
    if(me && $("#hello")) $("#hello").textContent="عسلامة "+me.prenom;

    // Récupération des statistiques
    const [ck,nw,tp]=await Promise.all([api("/checklists"),api("/news"),api("/tips")]);
    if($("#st1")) $("#st1").textContent=ck.length;
    if($("#st2")) $("#st2").textContent=nw.length;
    if($("#st3")) $("#st3").textContent=tp.length;

    // Lancement du test MBTI
    const qz=await api("/quizzes/mbti");
    const box=$("#qs");
    if(!box) return; // Si la div du quiz n'existe pas sur cette page, on s'arrête proprement

    const show=async t=>{
      const d=await api("/mbtiTypes/"+t);
      box.innerHTML=`<p class="big">${t}</p><h3>${d.name}</h3><p>الخدم اللي تواتيك : ${d.jobs}.</p>`+
        (Auth.me?"":`<p class="muted">اعمل كونت باش تسجل نتيجتك.<br><a href="inscription.html" class="btn">سجل هنا</a></p>`)+
        `<br><button class="btn sec" id="redo" style="margin-top:10px;">عاود التاست</button>`;
      $("#redo").onclick=start;
    };

    const start=()=>runQuiz(box,qz.questions,async ans=>{
      const c={};ans.forEach(a=>c[a]=(c[a]||0)+1);
      const t=["E|I","S|N","T|F","J|P"].map(p=>{const[a,b]=p.split("|");return (c[b]||0)>(c[a]||0)?b:a}).join("");
      if(Auth.me)await Auth.update({mbti:{type:t,date:new Date().toISOString().slice(0,10)}});
      show(t);
    });

    Auth.me&&Auth.me.mbti?show(Auth.me.mbti.type):start();
  }catch(e){fail(e)}
})();