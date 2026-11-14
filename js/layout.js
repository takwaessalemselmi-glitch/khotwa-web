const $=s=>document.querySelector(s);
(()=>{
  const here=location.pathname.split("/").pop()||"index.html",me=Auth.me;
  const L=[["index.html","Accueil"],["niveau.html","Niveau"],["papiers.html","Papiers"],["actualites.html","Actualités"],["astuces.html","Astuces"],["dashboard.html","Dashboard"]];
  const h=document.createElement("header");
  h.innerHTML=`<a class="logo" href="index.html">KHOT<span>WA</span></a><nav aria-label="Navigation principale">${L.map(([f,t])=>`<a href="${f}"${f===here?' class="active" aria-current="page"':""}>${t}</a>`).join("")}</nav>${me?`<a class="btn" href="dashboard.html">Mon espace : ${esc(me.prenom)}</a>`:`<a class="btn" href="inscription.html">S'inscrire</a>`}`;
  document.body.prepend(h);
  const f=document.createElement("footer");
  f.textContent="Khotwa, projet web 2026/2027. Les données affichées sont des exemples à vérifier sur les sites officiels.";
  document.body.append(f);
})();
