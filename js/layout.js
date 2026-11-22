(() => {
  // Force toutes les pages à s'aligner de droite à gauche (RTL) uniformément
  document.documentElement.setAttribute('dir', 'rtl');
  document.documentElement.setAttribute('lang', 'ar');

  const here = location.pathname.split("/").pop() || "index.html";
  const me = Auth.me;
  
  const links = [
    ["index.html", "الرئيسية"],
    ["niveau.html", "المستوى"],
    ["papiers.html", "الأوراق"],
    ["actualites.html", "أخبار"],
    ["astuces.html", "نصائح"],
    ["dashboard.html", "الفضاء متاعي"]
  ];

  const h = document.createElement("header");
  h.innerHTML = `
    <a class="logo" href="index.html">WA<span>KHOT</span></a>
    <nav aria-label="Navigation principale">
      ${links.map(([f, t]) => `<a href="${f}"${f === here ? ' class="active" aria-current="page"' : ""}>${t}</a>`).join("")}
    </nav>
    ${me ? `<a class="btn" href="dashboard.html">الفضاء متاعي: ${esc(me.prenom)}</a>` : `<a class="btn" href="inscription.html">قيد معانا</a>`}
  `;
  document.body.prepend(h);

  const f = document.createElement("footer");
  f.textContent = "خطوة، مشروع واب 2026/2027. المعطيات هاذي أمثلة، ماذا بيك تزيد تثبت منها في المواقع الرسمية.";
  document.body.append(f);
})();