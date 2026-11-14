const LBL={MG:"Moyenne générale",M:"Mathématiques",SP:"Sciences physiques",SVT:"SVT",F:"Français",Ang:"Anglais",TE:"Technologie",Eco:"Économie",Ge:"Gestion",Ar:"Arabe",Ph:"Philosophie",HG:"Histoire-géo",Inf:"Informatique"};
async function fgForm(box,done){
  const fm=await api("/fgFormulas");
  box.innerHTML=`<label for="fg-sec">Ma section</label><select id="fg-sec">${fm.map(f=>`<option value="${f.id}">${f.nom}</option>`).join("")}</select><div id="fg-in"></div><label class="chk"><input type="checkbox" id="fg-b"> Mon lycée donne droit au bonus régional de 7 %</label><p id="fg-err" class="err"></p><button type="button" class="btn" id="fg-go">Calculer mon FG</button><div id="fg-out" aria-live="polite"></div>`;
  const cur=()=>fm.find(f=>f.id===$("#fg-sec").value);
  const draw=()=>{$("#fg-in").innerHTML=Object.entries(cur().w).map(([k,c])=>`<label for="g-${k}">${LBL[k]} (coef. ${c})</label><input type="number" id="g-${k}" min="0" max="20" step="0.01">`).join("")};
  $("#fg-sec").onchange=draw;draw();
  $("#fg-go").onclick=()=>{
    let s=0;
    for(const [k,c] of Object.entries(cur().w)){
      const v=parseFloat($("#g-"+k).value);
      if(!(v>=0&&v<=20))return $("#fg-err").textContent="Entre une note entre 0 et 20 pour chaque matière.";
      s+=v*c;
    }
    $("#fg-err").textContent="";
    const fg=Math.round(s*($("#fg-b").checked?1.07:1)*100)/100;
    $("#fg-out").innerHTML=`<p class="big">${fg}</p><p class="muted">Résultat indicatif, à vérifier avec le Guide d'Orientation.</p>`;
    done({fg,section:cur().nom});
  };
}
