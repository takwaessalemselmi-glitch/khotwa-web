function runQuiz(box,qs,done){
  const ans=[];let i=0;
  (function show(){
    if(i>=qs.length)return done(ans);
    const q=qs[i];
    box.innerHTML=`<p class="muted">Question ${i+1} sur ${qs.length}</p><span class="bar"><i style="width:${100*i/qs.length}%"></i></span><h3>${q[0]}</h3>`+
      q.slice(1).map((o,k)=>`<button type="button" class="opt-btn" data-k="${k}">${o.split("|")[0]}</button>`).join("")+
      (i?`<p><button type="button" class="link" id="back">Question précédente</button></p>`:"");
    box.querySelectorAll(".opt-btn").forEach(b=>b.onclick=()=>{ans[i]=q[+b.dataset.k+1].split("|")[1];i++;show()});
    const bk=box.querySelector("#back");if(bk)bk.onclick=()=>{i--;show()};
  })();
}
function rank(ans,dom,n=3){
  const t={};ans.forEach(a=>a.split("+").forEach(c=>t[c]=(t[c]||0)+1));
  return Object.entries(t).sort((a,b)=>b[1]-a[1]).slice(0,n).map(([c,v])=>({n:dom[c],s:Math.min(100,Math.round(100*v/ans.length))}));
}
const topHtml=top=>"<ol>"+top.map(x=>`<li>${x.n} (${x.s} %)<span class="bar"><i style="width:${x.s}%"></i></span></li>`).join("")+"</ol>";
