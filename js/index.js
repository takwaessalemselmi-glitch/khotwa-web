$("#go").onsubmit=e=>{e.preventDefault();const l=$("#lvl").value;location.href="niveau.html"+(l?"?l="+l:"")};
(async()=>{
  try{
    const me=await Auth.sync();
    if(me)$("#hello").textContent="Bonjour "+me.prenom;
    const [ck,nw,tp]=await Promise.all([api("/checklists"),api("/news"),api("/tips")]);
    $("#st1").textContent=ck.length;$("#st2").textContent=nw.length;$("#st3").textContent=tp.length;
    const qz=await api("/quizzes/mbti"),box=$("#qs");
    const show=async t=>{
      const d=await api("/mbtiTypes/"+t);
      box.innerHTML=`<p class="big">${t}</p><h3>${d.name}</h3><p>Les profils comme le tien s'épanouissent souvent dans ces métiers : ${d.jobs}.</p>`+
        (Auth.me?"":`<p class="muted">Inscris-toi pour garder ce résultat. <a href="inscription.html">Créer mon espace</a></p>`)+
        `<button class="btn sec" id="redo">Refaire le test</button><p class="muted">Ce test donne une tendance de personnalité, pas un verdict.</p>`;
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
