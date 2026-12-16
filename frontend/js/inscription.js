(()=>{
  if(isFr()){
    $("#auth-sub").textContent="Votre compagnon d'orientation et de vie universitaire";
    $("#tab-ins").textContent="Inscription";
    $("#tab-cnx").textContent="Connexion";
    $("#auth-note").textContent="Sans e-mail ni réseau social : un nom d'utilisateur et un mot de passe suffisent.";
    $("#l-nom").textContent="Nom";
    $("#l-prenom").textContent="Prénom";
    $("#l-age").textContent="Âge";
    $("#l-lvl").textContent="Votre niveau";
    $("#s-lvl").options[0].text="Bac (nouveau bachelier)";
    $("#s-lvl").options[1].text="Prépa (Cycle préparatoire)";
    $("#s-lvl").options[2].text="Licence";
    $("#l-pseudo").textContent="Nom d'utilisateur (caractères latins)";
    $("#l-pw").textContent="Mot de passe (min. 6 caractères)";
    $("#l-pw2").textContent="Confirmer le mot de passe";
    $("#s-btn").textContent="Créer mon compte";
    $("#done-h").textContent="Votre compte est prêt 🎉";
    $("#done-p").textContent="Notez bien ce code de récupération. Il vous servira en cas d'oubli du mot de passe et ne s'affichera plus.";
    $("#done-btn").textContent="J'ai noté le code";
    $("#lc-pseudo").textContent="Nom d'utilisateur";
    $("#lc-pw").textContent="Mot de passe";
    $("#c-btn").textContent="Se connecter";
    $("#forgot-btn").textContent="Mot de passe oublié ? Récupérer mon compte";
    $("#r-info").textContent="Entrez votre nom d'utilisateur et votre code de récupération (KH-XXXX-XXXX) pour définir un nouveau mot de passe.";
    $("#lr-pseudo").textContent="Nom d'utilisateur";
    $("#lr-code").textContent="Code de récupération";
    $("#lr-pw").textContent="Nouveau mot de passe (min. 6 caractères)";
    $("#lr-pw2").textContent="Confirmer le nouveau mot de passe";
    $("#r-btn").textContent="Réinitialiser et me connecter";
    $("#back-cnx").textContent="← Retour à la connexion";
    $("#guest-lnk").textContent="Continuer sans compte →";
  }
  const existing=Auth.me;
  if(existing&&existing.pseudo){
    const note=document.createElement("p");
    note.className="muted center";
    note.style.marginTop="10px";
    note.innerHTML=`${tr("أنت ديجا داخل بحساب ","Vous êtes déjà connecté en tant que ")}@${esc(existing.pseudo)}. <a class="link" href="dashboard.html">${tr("ارجع لحسابك","Aller à mon espace")}</a>`;
    $(".auth-card .seg").before(note);
  }
  const show=w=>{
    $("#f-inscription").classList.toggle("hidden",w!=="inscription");
    $("#f-connexion").classList.toggle("hidden",w!=="connexion");
    $("#f-reset").classList.toggle("hidden",w!=="reset");
    $("#done").classList.add("hidden");
    $("#s-err").textContent="";
    $("#c-err").textContent="";
    $("#r-err").textContent="";
    document.querySelectorAll(".seg button").forEach(b=>b.setAttribute("aria-selected",String(b.dataset.w===w||(w==="reset"&&b.dataset.w==="connexion"))));
  };
  document.querySelectorAll(".seg button").forEach(b=>b.onclick=()=>show(b.dataset.w));
  $("#forgot-btn").onclick=()=>show("reset");
  $("#back-cnx").onclick=()=>show("connexion");
  show(location.hash==="#connexion"?"connexion":location.hash==="#reset"?"reset":"inscription");
  let refs=null,form=null,drawSeq=0;
  const lv=()=>$("#s-lvl").value;
  async function drawLv(){
    const seq=++drawSeq;
    const box=$("#lv-box");box.innerHTML="";form=null;
    if(lv()==="bac"){
      box.innerHTML=`<div class="ibox"><h4 style="font-size:15px;margin-bottom:4px">${tr("معطياتك الدراسية","Dossier scolaire")}</h4><p class="muted" style="margin-bottom:6px">${tr("الولاية ضرورية للزيادة 7% في بعض الشعب. وبالأعداد نحسبو السكور FG.","Le gouvernorat sert au bonus géographique +7% et les notes au calcul du score FG.")}</p><div id="lv-in"><p class="muted">${tr("نحمّلو في الشعب والولايات…","Chargement des sections et gouvernorats…")}</p></div></div>`;
      try{
        refs=refs||await loadRef();
        if(seq!==drawSeq||lv()!=="bac")return;
        form=bacForm($("#lv-in"),refs,{},true);
      }catch(e){
        if(seq!==drawSeq)return;
        const msgText=e instanceof TypeError||/fetch|network|load failed/i.test(e.message||"")
          ?tr("الـAPI ما يجاوبش. شغّل npm start في terminal.","L'API ne répond pas. Lancez npm start.")
          :tr("صارت غلطة في تحميل الشعب (","Erreur lors du chargement (")+esc(e.message)+").";
        box.innerHTML=`<p class="alert">${msgText}</p>`;
      }
    }else if(lv()==="prepa"){
      box.innerHTML=`<div class="ibox"><h4 style="font-size:15px;margin-bottom:4px">${tr("معطياتك التحضيرية","Dossier Prépa")}</h4><div id="lv-in"></div></div>`;
      form=prepaForm($("#lv-in"));
    }
  }
  $("#s-lvl").onchange=()=>drawLv();
  drawLv();
  const msg=x=>(x instanceof TypeError||/fetch|network|load failed/i.test(x.message||""))?tr("الـAPI ما يجاوبش. شغّل npm start.","L'API ne répond pas. Lancez npm start."):x.message;
  $("#f-inscription").onsubmit=async e=>{
    e.preventDefault();
    const err=$("#s-err"),btn=$("#f-inscription button[type=submit]"),v=id=>$("#"+id).value.trim(),pseudo=v("s-pseudo"),pw=$("#s-pw").value,age=+v("s-age");
    err.textContent="";
    if(!v("s-nom")||!v("s-prenom"))return err.textContent=tr("اكتب اللقب والإسم.","Entrez votre nom et prénom.");
    if(!Number.isInteger(age)||!(age>=14&&age<=60))return err.textContent=tr("اكتب عمر صحيح (من 14 لـ60 سنة).","Entrez un âge valide (14 à 60 ans).");
    let extra={};
    if(form){const r=form.read();if(!r.ok)return err.textContent=r.error;extra={profile:r.profile};if(r.fg)extra.fg=r.fg}
    if(!/^[A-Za-z0-9_]{3,20}$/.test(pseudo))return err.textContent=tr("اسم المستخدم لازم يكون من 3 لـ20 حرف لاتيني، رقم ولا _.","Le nom d'utilisateur doit contenir 3 à 20 caractères (lettres, chiffres ou _).");
    if(pw.length<6)return err.textContent=tr("كلمة السر لازم تكون 6 حروف على الأقل.","Le mot de passe doit contenir au moins 6 caractères.");
    if(pw!==$("#s-pw2").value)return err.textContent=tr("كلمتين السر مختلفين.","Les deux mots de passe ne correspondent pas.");
    btn.disabled=true;
    try{
      $("#code").textContent=await Auth.signup({nom:v("s-nom"),prenom:v("s-prenom"),age,level:lv(),pseudo,pw,...extra});
      $("#f-inscription").classList.add("hidden");$("#done").classList.remove("hidden");
    }catch(x){err.textContent=msg(x)}
    finally{btn.disabled=false}
  };
  $("#f-connexion").onsubmit=async e=>{
    e.preventDefault();
    const err=$("#c-err"),btn=$("#f-connexion button[type=submit]"),pseudo=$("#c-pseudo").value.trim(),pw=$("#c-pw").value;
    err.textContent="";
    if(!pseudo||!pw)return err.textContent=tr("اكتب اسم المستخدم وكلمة السر.","Entrez votre nom d'utilisateur et votre mot de passe.");
    btn.disabled=true;
    try{await Auth.login(pseudo,pw);location.href="dashboard.html"}
    catch(x){err.textContent=msg(x)}
    finally{btn.disabled=false}
  };
  $("#f-reset").onsubmit=async e=>{
    e.preventDefault();
    const err=$("#r-err"),btn=$("#f-reset button[type=submit]"),pseudo=$("#r-pseudo").value.trim(),code=$("#r-code").value.trim(),pw=$("#r-pw").value;
    err.textContent="";
    if(!pseudo||!code)return err.textContent=tr("اكتب اسم المستخدم وكود الاسترجاع.","Entrez votre nom d'utilisateur et votre code de récupération.");
    if(pw.length<6)return err.textContent=tr("كلمة السر الجديدة لازم تكون 6 حروف على الأقل.","Le nouveau mot de passe doit contenir au moins 6 caractères.");
    if(pw!==$("#r-pw2").value)return err.textContent=tr("كلمتين السر مختلفين.","Les deux mots de passe ne correspondent pas.");
    btn.disabled=true;
    try{await Auth.resetPassword(pseudo,code,pw);location.href="dashboard.html"}
    catch(x){err.textContent=msg(x)}
    finally{btn.disabled=false}
  };
})();
