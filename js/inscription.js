const show=w=>{
  $("#f-inscription").classList.toggle("hidden",w!=="inscription");
  $("#f-connexion").classList.toggle("hidden",w!=="connexion");
  $("#done").classList.add("hidden");
  document.querySelectorAll(".tab").forEach(b=>b.setAttribute("aria-selected",b.dataset.w===w));
};
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>show(b.dataset.w));
show(location.hash==="#connexion"?"connexion":"inscription");
let fg=null;
const lv=()=>$("#s-lvl").value,upd=()=>$("#fg-wrap").classList.toggle("hidden",lv()!=="bac");
$("#s-lvl").onchange=upd;upd();
fgForm($("#fg-box"),r=>fg=r).catch(fail);
const msg=x=>x instanceof TypeError?"L'API ne répond pas. Lance npm run api.":x.message;
$("#f-inscription").onsubmit=async e=>{
  e.preventDefault();
  const err=$("#s-err"),v=id=>$("#"+id).value.trim(),pseudo=v("s-pseudo"),pw=$("#s-pw").value,age=+v("s-age");
  err.textContent="";
  if(!v("s-nom")||!v("s-prenom"))return err.textContent="Entre ton nom et ton prénom.";
  if(!(age>=14&&age<=60))return err.textContent="Entre un âge valide (14 à 60 ans).";
  if(!/^[A-Za-z0-9_]{3,20}$/.test(pseudo))return err.textContent="Le pseudo doit contenir 3 à 20 lettres, chiffres ou _.";
  if(pw.length<6)return err.textContent="Le mot de passe doit contenir au moins 6 caractères.";
  if(pw!==$("#s-pw2").value)return err.textContent="Les deux mots de passe sont différents.";
  try{
    $("#code").textContent=await Auth.signup({nom:v("s-nom"),prenom:v("s-prenom"),age,level:lv(),pseudo,pw,fg:lv()==="bac"?fg:null});
    $("#f-inscription").classList.add("hidden");$("#done").classList.remove("hidden");
  }catch(x){err.textContent=msg(x)}
};
$("#f-connexion").onsubmit=async e=>{
  e.preventDefault();
  try{await Auth.login($("#c-pseudo").value.trim(),$("#c-pw").value);location.href="dashboard.html"}
  catch(x){$("#c-err").textContent=msg(x)}
};
