(()=>{
  if(isFr()){
    $("#auth-sub").textContent="Votre compagnon d'orientation et de vie universitaire";
    $("#tab-ins").textContent="Inscription";
    $("#tab-cnx").textContent="Connexion";
    $("#st-1").textContent="Compte";
    $("#st-2").textContent="Niveau";
    $("#st-3").textContent="Vérification";
    $("#l-nom").textContent="Nom";
    $("#l-prenom").textContent="Prénom";
    $("#l-age").textContent="Âge";
    $("#l-email").textContent="Adresse e-mail";
    $("#l-pw").textContent="Mot de passe (min. 6 caractères)";
    $("#l-pw2").textContent="Confirmer le mot de passe";
    $("#s1-next").textContent="Continuer";
    $("#l-lvl").textContent="Votre niveau d'études";
    $("#s-lvl").options[0].text="Bac (nouveau bachelier)";
    $("#s-lvl").options[1].text="Prépa (Cycle préparatoire)";
    $("#s-lvl").options[2].text="Licence";
    $("#s2-back").textContent="Retour";
    $("#s2-next").textContent="Envoyer le code";
    $("#l-otp").textContent="Code de vérification (6 chiffres)";
    $("#s3-back").textContent="Retour";
    $("#s3-verify").textContent="Vérifier et créer mon compte";
    $("#s3-resend").textContent="Renvoyer le code";
    $("#lc-email").textContent="Adresse e-mail";
    $("#lc-pw").textContent="Mot de passe";
    $("#c-btn").textContent="Se connecter";
    $("#forgot-btn").textContent="Mot de passe oublié ?";
    $("#r-info").textContent="Entrez votre adresse e-mail pour recevoir un code de réinitialisation.";
    $("#lr-email").textContent="Adresse e-mail";
    $("#r-send").textContent="Envoyer";
    $("#lr-otp").textContent="Code reçu (6 chiffres)";
    $("#r-resend").textContent="Renvoyer le code";
    $("#lr-pw").textContent="Nouveau mot de passe (min. 6 caractères)";
    $("#lr-pw2").textContent="Confirmer le nouveau mot de passe";
    $("#r-btn").textContent="Réinitialiser et me connecter";
    $("#back-cnx").textContent="← Retour à la connexion";
    $("#guest-lnk").textContent="Continuer sans compte →";
  }

  const existing=Auth.me;
  if(existing&&(existing.email||existing.pseudo)){
    const note=document.createElement("p");
    note.className="muted center";
    note.style.marginTop="10px";
    note.innerHTML=`${tr("أنت ديجا داخل بحساب ","Vous êtes déjà connecté en tant que ")}<bdi>${esc(existing.email||existing.pseudo)}</bdi>. <a class="link" href="dashboard.html">${tr("ارجع لحسابك","Aller à mon espace")}</a>`;
    $(".auth-card .seg").before(note);
  }

  let step=1,signupData=null,refs=null,form=null,drawSeq=0;
  const setStep=n=>{
    step=n;
    $("#f-step1").classList.toggle("hidden",n!==1);
    $("#f-step2").classList.toggle("hidden",n!==2);
    $("#f-step3").classList.toggle("hidden",n!==3);
    document.querySelectorAll("#stepper .stp").forEach(el=>{
      const s=+el.dataset.s;
      el.classList.toggle("active",s===n);
      el.classList.toggle("done",s<n);
    });
  };

  const show=w=>{
    $("#ins-wrap").classList.toggle("hidden",w!=="inscription");
    $("#f-connexion").classList.toggle("hidden",w!=="connexion");
    $("#f-reset").classList.toggle("hidden",w!=="reset");
    ["#s1-err","#s2-err","#s3-err","#c-err","#r-err"].forEach(id=>{const el=$(id);if(el)el.textContent=""});
    document.querySelectorAll(".seg button").forEach(b=>b.setAttribute("aria-selected",String(b.dataset.w===w||(w==="reset"&&b.dataset.w==="connexion"))));
  };
  document.querySelectorAll(".seg button").forEach(b=>b.onclick=()=>show(b.dataset.w));
  $("#forgot-btn").onclick=()=>show("reset");
  $("#back-cnx").onclick=()=>show("connexion");
  show(location.hash==="#connexion"?"connexion":location.hash==="#reset"?"reset":"inscription");
  setStep(1);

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

  function updateResendUI(btn,leftEl,res){
    leftEl.textContent=tr(`باقي ${res.resendsLeft} محاولات إعادة إرسال`,`${res.resendsLeft} renvoi(s) restant(s)`);
    btn.disabled=res.resendsLeft<=0;
  }

  // Step 1 -> Step 2
  $("#f-step1").onsubmit=e=>{
    e.preventDefault();
    const err=$("#s1-err"),v=id=>$("#"+id).value.trim(),email=v("s-email").toLowerCase(),pw=$("#s-pw").value,age=+v("s-age");
    err.textContent="";
    if(!v("s-nom")||!v("s-prenom"))return err.textContent=tr("اكتب اللقب والإسم.","Entrez votre nom et prénom.");
    if(!Number.isInteger(age)||!(age>=14&&age<=60))return err.textContent=tr("اكتب عمر صحيح (من 14 لـ60 سنة).","Entrez un âge valide (14 à 60 ans).");
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))return err.textContent=tr("اكتب بريد إلكتروني صحيح.","Entrez une adresse e-mail valide.");
    if(pw.length<6)return err.textContent=tr("كلمة السر لازم تكون 6 حروف على الأقل.","Le mot de passe doit contenir au moins 6 caractères.");
    if(pw!==$("#s-pw2").value)return err.textContent=tr("كلمتين السر مختلفين.","Les deux mots de passe ne correspondent pas.");
    signupData={nom:v("s-nom"),prenom:v("s-prenom"),age,email,pw};
    setStep(2);
  };

  $("#s2-back").onclick=()=>setStep(1);
  $("#s3-back").onclick=()=>setStep(2);

  // Step 2 -> Send OTP -> Step 3
  $("#f-step2").onsubmit=async e=>{
    e.preventDefault();
    const err=$("#s2-err"),btn=$("#s2-next");
    err.textContent="";
    let extra={};
    if(form){const r=form.read();if(!r.ok)return err.textContent=r.error;extra={profile:r.profile};if(r.fg)extra.fg=r.fg}
    signupData={...signupData,level:lv(),...extra};
    btn.disabled=true;
    try{
      const res=await Auth.sendOtp(signupData.email,"signup",false);
      $("#s3-info").innerHTML=`${tr("بعثنا كود من 6 أرقام إلى ","Nous avons envoyé un code à 6 chiffres à ")}<bdi><strong>${esc(signupData.email)}</strong></bdi>`;
      updateResendUI($("#s3-resend"),$("#s3-left"),res);
      $("#s-otp").value="";
      setStep(3);
    }catch(x){err.textContent=msg(x);}
    finally{btn.disabled=false;}
  };

  // Step 3 resend (max 3)
  $("#s3-resend").onclick=async()=>{
    const err=$("#s3-err"),btn=$("#s3-resend");
    err.textContent="";btn.disabled=true;
    try{
      const res=await Auth.sendOtp(signupData.email,"signup",true);
      updateResendUI(btn,$("#s3-left"),res);
    }catch(x){err.textContent=msg(x);if(!String(x.message).includes("3"))btn.disabled=false;}
  };

  // Step 3 verify & create account
  $("#f-step3").onsubmit=async e=>{
    e.preventDefault();
    const err=$("#s3-err"),btn=$("#s3-verify"),code=$("#s-otp").value.trim();
    err.textContent="";
    if(!/^\d{6}$/.test(code))return err.textContent=tr("اكتب الكود المتكون من 6 أرقام.","Entrez le code à 6 chiffres.");
    btn.disabled=true;
    try{
      await Auth.verifyOtp(signupData.email,code,"signup");
      await Auth.signup(signupData);
      sessionStorage.setItem("khotwa_show_splash","1");
      location.href="dashboard.html";
    }catch(x){err.textContent=msg(x);btn.disabled=false;}
  };

  // Connexion (Email + Password only, NO OTP)
  $("#f-connexion").onsubmit=async e=>{
    e.preventDefault();
    const err=$("#c-err"),btn=$("#c-btn"),email=$("#c-email").value.trim(),pw=$("#c-pw").value;
    err.textContent="";
    if(!email||!pw)return err.textContent=tr("اكتب البريد الإلكتروني وكلمة السر.","Entrez votre e-mail et votre mot de passe.");
    btn.disabled=true;
    try{await Auth.login(email,pw);sessionStorage.setItem("khotwa_show_splash","1");location.href="dashboard.html";}
    catch(x){err.textContent=msg(x);btn.disabled=false;}
  };

  // Forgot password OTP flow
  let resetEmail="";
  $("#r-send").onclick=async()=>{
    const err=$("#r-err"),btn=$("#r-send"),email=$("#r-email").value.trim().toLowerCase();
    err.textContent="";
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))return err.textContent=tr("اكتب بريد إلكتروني صحيح.","Entrez une adresse e-mail valide.");
    btn.disabled=true;
    try{
      const res=await Auth.sendOtp(email,"reset",false);
      resetEmail=email;
      $("#r-step2").classList.remove("hidden");
      updateResendUI($("#r-resend"),$("#r-left"),res);
    }catch(x){err.textContent=msg(x);}
    finally{btn.disabled=false;}
  };

  $("#r-resend").onclick=async()=>{
    const err=$("#r-err"),btn=$("#r-resend");
    err.textContent="";btn.disabled=true;
    try{
      const res=await Auth.sendOtp(resetEmail||$("#r-email").value.trim(),"reset",true);
      updateResendUI(btn,$("#r-left"),res);
    }catch(x){err.textContent=msg(x);if(!String(x.message).includes("3"))btn.disabled=false;}
  };

  $("#f-reset").onsubmit=async e=>{
    e.preventDefault();
    const err=$("#r-err"),btn=$("#r-btn"),code=$("#r-otp").value.trim(),pw=$("#r-pw").value;
    err.textContent="";
    if(!/^\d{6}$/.test(code))return err.textContent=tr("اكتب كود التثبّت (6 أرقام).","Entrez le code à 6 chiffres.");
    if(pw.length<6)return err.textContent=tr("كلمة السر الجديدة لازم تكون 6 حروف على الأقل.","Le nouveau mot de passe doit contenir au moins 6 caractères.");
    if(pw!==$("#r-pw2").value)return err.textContent=tr("كلمتين السر مختلفين.","Les deux mots de passe ne correspondent pas.");
    btn.disabled=true;
    try{await Auth.resetPasswordWithOtp(resetEmail||$("#r-email").value.trim(),code,pw);sessionStorage.setItem("khotwa_show_splash","1");location.href="dashboard.html";}
    catch(x){err.textContent=msg(x);btn.disabled=false;}
  };
})();
