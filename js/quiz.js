// La fonction qui gère l'affichage du test
window.runQuiz = function(box, qs, done) {
  const ans = [];
  let i = 0;
  
  (function show() {
    if (i >= qs.length) return done(ans); // Fin du test
    const q = qs[i];
    
    let html = `
      <p class="muted">سؤال ${i + 1} من ${qs.length}</p>
      <span class="bar"><i style="width:${100 * (i) / qs.length}%"></i></span>
      <h3 style="margin: 20px 0; font-size: 1.4em;">${q[0]}</h3>
      <div class="grid">
    `;
    
    // Génération des choix
    q.slice(1).forEach((o, k) => {
      html += `<button type="button" class="btn sec opt-btn" style="padding:15px; font-size:1.1em;" data-k="${k}">${o.split("|")[0]}</button>`;
    });
    
    html += `</div>`;
    
    // Bouton de retour
    if (i > 0) {
      html += `<p><button type="button" class="btn" id="back" style="margin-top:20px; background:transparent; color:var(--c-text); border:1px solid #ccc;">السؤال اللي قبلو</button></p>`;
    }
    
    box.innerHTML = html;
    
    // Actions des clics
    box.querySelectorAll(".opt-btn").forEach(b => {
      b.onclick = () => {
        ans[i] = q[+b.dataset.k + 1].split("|")[1];
        i++;
        show();
      };
    });
    
    const bk = box.querySelector("#back");
    if (bk) {
      bk.onclick = () => {
        i--;
        show();
      };
    }
  })();
};

// La fonction qui calcule le résultat final (c'est elle qui manquait !)
window.rank = function(ans, dom, n = 3) {
  const t = {};
  ans.forEach(a => a.split("+").forEach(c => t[c] = (t[c] || 0) + 1));
  return Object.entries(t)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([c, v]) => ({ n: dom[c], s: Math.min(100, Math.round(100 * v / ans.length)) }));
};