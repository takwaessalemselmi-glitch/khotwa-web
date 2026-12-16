async function hashPw(pw){
  const str=String(pw||"");
  if(typeof crypto!=="undefined"&&crypto.subtle&&typeof TextEncoder!=="undefined"){
    const buf=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(str));
    return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,"0")).join("");
  }
  // Pure-JS SHA-256 fallback for non-secure origins
  const K=[1116352408,1899447441,3049323471,3921009573,961987163,1508970993,2453635748,2870763221,3624381080,310598401,607225278,1426881987,1925078388,2162078206,2614888103,3248222580,3835390401,4022224774,264347078,604807628,770255983,1249150122,1555081692,1996064986,2554220882,2821834349,2952996808,3210313671,3336571891,3584528711,113926993,338241895,666307205,773529912,1294757372,1396182291,1695183700,1986661051,2177026350,2456956037,2730485921,2820302411,3259730800,3345764771,3516065817,3600352804,4094571909,275423344,430227734,506948616,659060556,883997877,958139571,1322822218,1537002063,1747873779,1955562222,2024104815,2227730452,2361852424,2428436474,2756734187,3204031479,3329325298];
  const H=[1779033703,3144134277,1013904242,2773480762,1359893119,2600822924,528734635,1541459225];
  const bytes=unescape(encodeURIComponent(str)),l=bytes.length*8,w=[];
  for(let i=0;i<bytes.length;i++)w[i>>2]|=(bytes.charCodeAt(i)&0xff)<<((3-(i&3))*8);
  w[bytes.length>>2]|=0x80<<((3-(bytes.length&3))*8);
  w[((bytes.length+8)>>6<<4)+15]=l;
  const rotr=(x,n)=>(x>>>n)|(x<<(32-n));
  for(let i=0;i<w.length;i+=16){
    const W=w.slice(i,i+16);
    for(let j=16;j<64;j++)W[j]=(((rotr(W[j-2],17)^rotr(W[j-2],19)^(W[j-2]>>>10))+(W[j-7]|0)+(rotr(W[j-15],7)^rotr(W[j-15],18)^(W[j-15]>>>3))+(W[j-16]|0))|0);
    let [a,b,c,d,e,f,g,h]=H;
    for(let j=0;j<64;j++){
      const t1=(h+(rotr(e,6)^rotr(e,11)^rotr(e,25))+((e&f)^(~e&g))+K[j]+(W[j]|0))|0;
      const t2=((rotr(a,2)^rotr(a,13)^rotr(a,22))+((a&b)^(a&c)^(b&c)))|0;
      h=g;g=f;f=e;e=(d+t1)|0;d=c;c=b;b=a;a=(t1+t2)|0;
    }
    H[0]=(H[0]+a)|0;H[1]=(H[1]+b)|0;H[2]=(H[2]+c)|0;H[3]=(H[3]+d)|0;
    H[4]=(H[4]+e)|0;H[5]=(H[5]+f)|0;H[6]=(H[6]+g)|0;H[7]=(H[7]+h)|0;
  }
  return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("");
}

const Auth={
  get me(){try{return JSON.parse(localStorage.getItem("khotwa_user"))}catch{return null}},
  set(u){u?localStorage.setItem("khotwa_user",JSON.stringify(u)):localStorage.removeItem("khotwa_user")},
  async sync(){
    const m=this.me;
    if(!m||!m.id){this.set(null);return null;}
    try{this.set(await api("/users/"+encodeURIComponent(m.id)))}
    catch(e){if(String(e.message||e).includes("404"))this.set(null);else throw e;}
    return this.me;
  },
  async signup(d){
    const login=String(d.pseudo||"").trim().toLowerCase();
    if((await api("/users?login="+encodeURIComponent(login))).length)throw new Error(tr("اسم المستخدم هذا مأخوذ. اختار آخر.","Ce nom d'utilisateur est déjà pris."));
    const r=()=>Math.random().toString(36).slice(2,6).toUpperCase();
    const pw=await hashPw(d.pw);
    const u=await api("/users","POST",{fg:null,riasec:null,mbti:null,test:null,read:[],choices:[],profile:null,...d,pw,login,code:"KH-"+r()+"-"+r(),created:new Date().toISOString().slice(0,10)});
    this.set(u);return u.code;
  },
  async login(pseudo,pw){
    const login=String(pseudo||"").trim().toLowerCase();
    if(!login||!pw)throw new Error(tr("اكتب اسم المستخدم وكلمة السر.","Entrez votre nom d'utilisateur et votre mot de passe."));
    const hashed=await hashPw(pw);
    let l=await api("/users?login="+encodeURIComponent(login)+"&pw="+encodeURIComponent(hashed));
    if(!l.length){
      // Backward-compatibility for legacy plaintext demo users
      const legacy=await api("/users?login="+encodeURIComponent(login)+"&pw="+encodeURIComponent(pw));
      if(legacy.length){
        l=[await api("/users/"+encodeURIComponent(legacy[0].id),"PATCH",{pw:hashed})];
      }
    }
    if(!l.length)throw new Error(tr("اسم المستخدم ولا كلمة السر غالطين.","Nom d'utilisateur ou mot de passe incorrect."));
    this.set(l[0]);
    return l[0];
  },
  async resetPassword(pseudo,code,newPw){
    const login=String(pseudo||"").trim().toLowerCase();
    const normCode=String(code||"").trim().toUpperCase();
    if(!login||!normCode)throw new Error(tr("اكتب اسم المستخدم وكود الاسترجاع.","Entrez votre nom d'utilisateur et votre code de récupération."));
    const list=await api("/users?login="+encodeURIComponent(login));
    const u=list[0];
    if(!u||String(u.code||"").trim().toUpperCase()!==normCode)throw new Error(tr("اسم المستخدم ولا كود الاسترجاع غالطين.","Nom d'utilisateur ou code de récupération incorrect."));
    const hashed=await hashPw(newPw);
    const updated=await api("/users/"+encodeURIComponent(u.id),"PATCH",{pw:hashed});
    this.set(updated);
    return updated;
  },
  async changePassword(oldPw,newPw){
    const m=this.me;
    if(!m||!m.id)throw new Error(tr("لازم تسجّل دخولك الأول.","Vous devez d'abord vous connecter."));
    const fresh=await api("/users/"+encodeURIComponent(m.id));
    const oldHash=await hashPw(oldPw);
    if(fresh.pw!==oldHash&&fresh.pw!==oldPw)throw new Error(tr("كلمة السر الحالية غالطة.","Mot de passe actuel incorrect."));
    const updated=await api("/users/"+encodeURIComponent(m.id),"PATCH",{pw:await hashPw(newPw)});
    this.set(updated);
    return updated;
  },
  async update(p){
    const m=this.me;
    if(!m||!m.id)throw new Error(tr("لازم تسجّل دخولك الأول.","Vous devez d'abord vous connecter."));
    const u=await api("/users/"+encodeURIComponent(m.id),"PATCH",p);
    this.set(u);return u;
  },
  logout(){this.set(null)},
  async remove(){
    const m=this.me;
    if(!m||!m.id){this.set(null);return;}
    const id=m.id;
    for(const c of["progress","favorites"]){
      for(const x of await api("/"+c+"?userId="+encodeURIComponent(id)))await api("/"+c+"/"+encodeURIComponent(x.id),"DELETE");
    }
    await api("/users/"+encodeURIComponent(id),"DELETE");
    this.set(null);
  }
};
