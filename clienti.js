/* Le prenotazioni dei clienti: la tua pagina con il link, gli orari da mandare in un messaggio, le richieste da accettare. C'e' solo con casa.pro.
   Il cliente apre prenota.html e vede solo il tuo nome, cosa si puo' prenotare e gli orari ancora liberi (gli stessi di «Orari liberi»): mai che cosa hai in programma.
   Su Firebase: prenota/{codice} e' la pagina, la scrivi tu; prenota/{codice}/richieste/{id} sono le richieste (vedi firestore.rules).
   Finche' le regole nuove non sono pubblicate la pagina non si accende, e il resto funziona lo stesso. Le tue scelte stanno in casa.cl */
window.Clienti=window.Unico&&(function(){
  const U=window.Unico,K=window.Casa.k,{P,esc,cap,ic,q,da,piu,oggiK,dist,plu,lungo}=K,{hhmm,ora,corta,corto,dura}=U;
  const qs=(s,r)=>(r||document).querySelector(s),qa=(s,r)=>[...(r||document).querySelectorAll(s)],RED=matchMedia("(prefers-reduced-motion: reduce)"),BLU="#0A84FF",VER="#34C759";
  const adesso=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()},COD=/^[a-z0-9]{12}$/,DATA=/^\d{4}-\d\d-\d\d$/,TESTO=(v,n)=>typeof v==="string"?v.trim().slice(0,n):"";
  const quando=(k,a)=>`${corto(k)} alle ${ora(a)}`,quandoB=(k,a)=>`${corto(k).toLowerCase()} alle ${ora(a)}`,sigla=n=>n.trim().split(/\s+/).slice(0,2).map(x=>x[0]).join("").toUpperCase(),primoN=n=>n.trim().split(/\s+/)[0];
  const mioN=()=>P.fn1((window.__fbMe||{}).nome||"")||"me";
  const icoS=n=>/video|call|zoom|meet/i.test(n)?"video":/sopral|cantier|domicil|visita/i.test(n)?"pin":/consul|colloqu/i.test(n)?"chat":/riunion/i.test(n)?"ins":"lavoro";

  /* ---------- le tue scelte ---------- */
  const DUR=[15,30,45,60,90,120,180],SERV0=[{id:"app",n:"Appuntamento",d:60},{id:"vid",n:"Videochiamata",d:30}],PAU=[[0,"No"],[15,"15 min"],[30,"30 min"]],PRE=[[120,"2 ore"],[1440,"1 giorno"],[2880,"2 giorni"]];
  const S=()=>{const x=K.pref().cl||{},L=(Array.isArray(x.serv)?x.serv:[]).filter(s=>s&&/^[a-z0-9]{1,12}$/.test(s.id)&&TESTO(s.n,40)&&DUR.includes(s.d)).slice(0,8).map(s=>({id:s.id,n:TESTO(s.n,40),d:s.d}));
    return {cod:COD.test(x.cod||"")?x.cod:"",on:x.on===true,serv:L.length?L:SERV0,pausa:PAU.some(p=>p[0]===x.pausa)?x.pausa:15,prima:PRE.some(p=>p[0]===x.prima)?x.prima:120,tel:TESTO(x.tel,24),nome:TESTO(x.nome,40)}};
  const tieni=c=>K.prefVa({cl:{cod:c.cod,on:c.on,serv:c.serv,pausa:c.pausa,prima:c.prima,tel:c.tel,nome:c.nome}});
  const link=()=>new URL("prenota.html?c="+S().cod,location.href).href,linkB=()=>link().replace(/^https?:\/\//,"");

  /* ---------- gli orari che vede il cliente: i tuoi liberi, con la pausa fra un cliente e l'altro e senza quelli gia' chiesti ---------- */
  let RIC=[];
  const aperta=r=>r.k>=oggiK()&&(r.st==="attesa"||r.st==="altra");
  function posti(k,d,no,c){c=c||S();const R=[],m=c.pausa;U.liberi(k).forEach(([x,y])=>{for(let t=Math.ceil(x/30)*30;t+d<=y;t+=30)
      if(!U.scontri(k,t-m,t+d+m).some(z=>z.lv)&&!RIC.some(r=>r.id!==no&&aperta(r)&&r.k===k&&r.a<t+d+m&&r.a+r.d>t-m))R.push(t)});return R}
  /* quando li proponi tu non serve il preavviso: basta che l'ora non sia passata */
  const giorni=(d,n,no)=>{const R=[];for(let i=0;i<40&&R.length<n;i++){const k=piu(oggiK(),i),L=posti(k,d,no);if(L.length)R.push([k,L])}return R};

  /* ---------- Firebase ---------- */
  /* REG: true se le regole permettono la pagina, false se non ci sono ancora, null se non si sa */
  let REG=null,via=null,ultP="",inviaT=0,codA="",prima1=true;
  const db=()=>window.FB&&FB.fs&&FB.fs.collection?FB.fs.collection("prenota"):null,pag=c=>{const d=db();return d&&c?d.doc(c):null},ric=id=>pag(codA||S().cod).collection("richieste").doc(id);
  const negato=e=>e&&e.code==="permission-denied";
  function foglia(c,on){const gg={};if(on)for(let i=0;i<30;i++){const k=piu(oggiK(),i),o={};let n=0;c.serv.forEach(s=>{const L=posti(k,s.d,null,c);if(L.length){o[s.id]=L;n+=L.length}});if(n)gg[k]=o}
    return {da:window.__fbUid,nome:c.nome||mioN().slice(0,40),on,serv:on?c.serv:[],gg,prima:c.prima,tel:c.tel}}
  /* quelli di oggi scadono da soli: se cambiano solo quelli gia' passati non si riscrive niente */
  const firma=f=>{const n=adesso()+f.prima,o=oggiK();return JSON.stringify(Object.assign({},f,{gg:Object.keys(f.gg).sort().map(k=>[k,f.serv.map(s=>(f.gg[k][s.id]||[]).filter(t=>k!==o||t>=n))])}))};
  let ultF=null;
  const uguale=f=>ultF&&firma(f)===firma(ultF);
  function scriviP(c,on){const r=pag(c.cod),f=foglia(c,on);if(!r||!window.__fbUid)return Promise.reject(new Error("offline"));ultF=f;
    return r.set(Object.assign({agg:firebase.firestore.FieldValue.serverTimestamp()},f)).then(()=>{REG=true},e=>{ultF=null;if(negato(e))REG=false;throw e})}
  /* mentre l'app e' aperta la pagina segue il calendario, con calma */
  function pubblica(){const c=S();if(!c.on||!c.cod||!db()||REG===false||prima1||codA!==c.cod)return;const f=foglia(c,true);if(uguale(f))return;clearTimeout(inviaT);inviaT=setTimeout(()=>{const c=S();if(c.on&&c.cod&&U.pro()&&!uguale(foglia(c,true)))scriviP(c,true).catch(()=>{})},ultF?1500:300)}
  function ascolta(){const c=S();if(via&&codA===c.cod||!c.cod||!db())return;if(via)via();codA=c.cod;prima1=true;
    via=pag(c.cod).collection("richieste").onSnapshot(s=>{const era=new Map(RIC.map(r=>[r.id,r]));RIC=s.docs.map(d=>{const x=d.data(),o=era.get(d.id)||{};return Object.assign(o,{id:d.id,nome:TESTO(x.nome,60)||"Cliente",tel:TESTO(x.tel,24),nota:TESTO(x.nota,160),serv:TESTO(x.serv,12),n:TESTO(x.n,40)||"Appuntamento",d:Number.isInteger(x.d)?Math.max(15,Math.min(480,x.d)):60,k:DATA.test(x.k)?x.k:"2000-01-01",a:Number.isInteger(x.a)?Math.max(0,Math.min(1439,x.a)):0,st:x.st,ris:x.ris||"",t:x.creato&&x.creato.toMillis?x.creato.toMillis():Date.now()})}).sort((a,b)=>a.t-b.t);
      /* una risposta a un orario che hai proposto si sistema da sola */
      RIC.forEach(r=>{if(r.st==="altra"&&r.ris&&!r.fatta){r.fatta=1;rispostaC(r)}});
      if(!prima1)RIC.forEach(r=>{if(r.st==="attesa"&&!era.has(r.id))avvisaIn("Nuova richiesta",`${r.nome}, ${quandoB(r.k,r.a)}`,r)});
      /* quelle vecchie si buttano: non servono piu' e dentro c'e' un numero di telefono */
      if(prima1){if(s.metadata.fromCache)return;prima1=false;const v=piu(oggiK(),-7);RIC.filter(r=>r.k<v).forEach(r=>ric(r.id).delete().catch(()=>{}))}
      tutto()},e=>{via=null;codA="";prima1=true;if(negato(e))REG=false})}
  function basta(){if(via)via();via=null;codA="";prima1=true;RIC=[]}
  const rispondi=(r,n)=>{if(r.ris&&n.st!=="ok"&&n.st!=="no"){r.ris="";n=Object.assign({ris:firebase.firestore.FieldValue.delete()},n)}for(const k of ["st","k","a"])if(k in n)r[k]=n[k];return ric(r.id).update(n).catch(()=>K.avviso("La risposta non è partita. Riprova tra poco"))};

  /* ---------- le richieste ---------- */
  const visibili=()=>RIC.filter(r=>aperta(r)&&!r.fatta||r.dire);
  const viso=r=>`<i class="c-vi" aria-hidden="true">${esc(sigla(r.nome))}</i>`;
  const numero=t=>{let n=t.replace(/\D/g,"");if(/^00/.test(n))n=n.slice(2);else if(!/^\+/.test(t.trim())&&/^3\d{8,9}$/.test(n))n="39"+n;return n.length>=9&&n.length<=15?n:""};
  const wa=(r,t,p)=>{const n=numero(r.tel);return n?`<a class="c-w" href="https://wa.me/${n}?text=${encodeURIComponent(t)}" target="_blank" rel="noopener">${ic("chat")}${p}</a>`:""};
  const cartaR=r=>{const g=cap(dist(r.k)<2?corto(r.k):lungo(r.k)),C=r.st==="attesa"?U.scontri(r.k,r.a,r.a+r.d)[0]:null;let sotto;
    if(r.dire)sotto=`<p class="c-at"><b class="ok">${ic("ok")}Nel calendario</b></p><div class="c-b due">${wa(r,`Ciao ${primoN(r.nome)}, confermato: ${quandoB(r.k,r.a)}. A presto!`,"Avvisa su WhatsApp")}<button type="button" data-c="fatto">Fatto</button></div>`;
    else if(r.st==="altra")sotto=`<p class="c-at">Hai proposto quest’ora. Aspetti la risposta.</p><div class="c-b due">${wa(r,`Ciao ${primoN(r.nome)}, a quell’ora non riesco. Ti va bene ${quandoB(r.k,r.a)}?`,"Scrivi su WhatsApp")}<button type="button" data-c="no">Ritira</button></div>`;
    else sotto=`${C?`<p class="c-at no">A quell’ora hai già ${esc(C.tu?"il turno":C.cl)}.</p>`:""}<div class="c-b"><button type="button" class="si" data-c="si">Accetta</button><button type="button" data-c="altra">Altra ora</button><button type="button" data-c="no">No</button></div>`;
    return `<li class="c-r" data-rid="${esc(r.id)}">${viso(r)}<div class="c-n"><b>${esc(r.nome)}</b><small>${esc(r.n)}, ${dura(r.d)}</small></div><p class="c-qu"><b>${g}</b><span>${ora(r.a)} – ${ora(Math.min(1440,r.a+r.d))}</span></p>${r.nota?`<p class="c-nt">${esc(r.nota)}</p>`:""}${sotto}</li>`};
  const richieste=()=>{const L=visibili();return L.length?`<section class="s-card c-ric">${U.testa("ins",BLU,L.length>1?"Richieste dei clienti":"Richiesta di un cliente",L.length>1?String(L.length):"")}<ul>${L.map(cartaR).join("")}</ul></section>`:""};
  /* in Oggi le richieste stanno fra la settimana e la Home, e solo quando ce n'e' una */
  const BOX=document.createElement("div");BOX.id="su-ric";function carta(){const s=qs("#su-oggi>.s-str");if(!s)return;if(BOX.previousElementSibling!==s)s.after(BOX);const h=U.pro()?richieste():"";if(BOX.__h!==h){BOX.__h=h;BOX.innerHTML=h}BOX.hidden=!h}

  /* l'impegno prende il nome dalla richiesta: accettata due volte, da due telefoni, resta uno */
  function accetta(r){const id="imp_c"+r.id.toLowerCase().replace(/[^a-z0-9]/g,"").slice(0,20);r.dire=1;rispondi(r,{st:"ok"});
    U.salva([[id,{titolo:r.nome,data:r.k,cat:U.catLavoro()||"lavoro",coppia:false,start:hhmm(r.a),end:hhmm(Math.min(1439,r.a+r.d)),nota:[r.n,r.tel].filter(Boolean).join(", ")}]],[],`${r.nome}, ${quandoB(r.k,r.a)}`,()=>{r.dire=0;r.fatta=0;rispondi(r,{st:"attesa"});tutto()});tutto()}
  function rifiuta(r){const e=qs(`[data-rid="${CSS.escape(r.id)}"]`),era=r.st,f=()=>{rispondi(r,{st:"no"});tutto();K.avviso(era==="altra"?"Proposta ritirata":"Richiesta rifiutata",()=>{rispondi(r,{st:era});tutto()})};
    if(!e||RED.matches)f();else K.M.poi(K.M.anima(e,[{opacity:1,transform:"none"},{opacity:0,transform:"translateX(-40px)"}],"scatto",{duration:180,fill:"forwards"}),f)}
  function altra(r){P.appenaPuoi(()=>{const G=giorni(r.d,14,r.id);let g=G.length?G[0][0]:null,a=null;
    const sh=P.sheetOpen("n-fo u-nl c-al",`<p class="ut">Proponi un’altra ora</p><p class="u-in">${esc(r.nome)}, ${esc(r.n.toLowerCase())}, ${dura(r.d)}.<br>Ha chiesto ${quandoB(r.k,r.a)}.</p><div class="u-gru"><p class="u-cap">Giorno</p><div class="u-sc u-gg" role="group" aria-label="Giorno"></div></div><div class="u-gru"><p class="u-cap">Orari liberi</p><div class="u-po" role="group" aria-label="A che ora"></div></div><button type="button" class="n-cta" data-ok disabled>Scegli un’ora</button>`,"Proponi un’altra ora",e=>{const b=e.target.closest("button");if(!b)return;
      if(b.dataset.g){g=b.dataset.g;a=null;P.buzz();fai(1);return}if(b.dataset.t){a=+b.dataset.t;P.buzz();fai();return}
      if("ok" in b.dataset&&a!=null){P.sheetClose();rispondi(r,{st:"altra",k:g,a});tutto();K.avviso("Proposta inviata")}});
    function fai(n){const L=(G.find(x=>x[0]===g)||[0,[]])[1],x=qs(".u-gg",sh),l=x.scrollLeft;x.innerHTML=G.map(([k,L])=>`<button type="button" data-g="${k}" aria-pressed="${k===g}" aria-label="${esc(cap(lungo(k)))}"><small>${dist(k)?P.GB[da(k).getDay()]:"oggi"}</small><b>${da(k).getDate()}</b><i style="--p:${Math.min(1,L.length/12)}"></i></button>`).join("");x.scrollLeft=l;
      qs(".u-po",sh).innerHTML=L.map(t=>`<button type="button" data-t="${t}" aria-pressed="${t===a}"><b>${ora(t)}</b></button>`).join("")||'<p class="u-cn">Nessun orario libero.</p>';if(n)U.entra("#ish .u-po>*");const c=qs("[data-ok]",sh);c.disabled=a==null;c.textContent=a==null?"Scegli un’ora":`Proponi ${quandoB(g,a)}`}
    fai();U.entra("#ish>*:not(.ugrab)")})}
  function rispostaC(r){const si=r.ris==="si";if(si)accetta(r);else rispondi(r,{st:"no"});avvisaIn(primoN(r.nome)+(si?" ha detto sì":" non può"),si?quando(r.k,r.a):"Può scegliere un’altra ora dalla tua pagina",r)}
  /* arriva una richiesta: una notifica che scende dall'alto, da toccare */
  let no=null,noT=0,noV=null;function avvisaIn(t,s,r){if(no)no.remove();clearTimeout(noT);const e=no=K.crea(`<button type="button" class="c-no">${q("ins",BLU)}<span><b>${esc(t)}</b><small>${esc(s)}</small></span></button>`),va=()=>{if(no===e)no=null;K.M.poi(K.M.anima(e,[{opacity:1,transform:"none"},{opacity:0,transform:"translateY(-24px) scale(.96)"}],"scatto",{duration:180,fill:"forwards"}),()=>e.remove())};
    document.body.append(e);K.M.anima(e,[{opacity:0,transform:"translateY(-60px) scale(.92)"},{opacity:1,transform:"none"}],"gioia");P.buzz(16);e.addEventListener("click",()=>{va();P.sheetClose(true);U.vai(r.st==="ok"?r.k:oggiK())});noT=setTimeout(va,6000);noV=va}

  /* ---------- la tua pagina ---------- */
  /* il codice QR del link: versione 5, correzione M, maschera 0 (basta e avanza per 84 lettere) */
  function qr(t){const N=37,b=[...new TextEncoder().encode(t)];if(b.length>84)return "";let bit="0100"+b.length.toString(2).padStart(8,"0")+b.map(x=>x.toString(2).padStart(8,"0")).join("");bit+="0".repeat(Math.min(4,688-bit.length));bit+="0".repeat((8-bit.length%8)%8);const D=bit.match(/.{8}/g).map(x=>parseInt(x,2));for(let i=0;D.length<86;i++)D.push(i%2?17:236);
    const E=[],L=[];for(let i=0,x=1;i<255;i++){E[i]=E[i+255]=x;L[x]=i;x<<=1;if(x&256)x^=285}const per=(a,b)=>a&&b?E[L[a]+L[b]]:0;let G=[1];for(let i=0;i<24;i++){const n=[...G,0];for(let j=0;j<G.length;j++)n[j+1]^=per(G[j],E[i]);G=n}
    const ec=B=>{const r=[...B,...Array(24).fill(0)];for(let i=0;i<B.length;i++){const c=r[i];if(c)for(let j=0;j<25;j++)r[i+j]^=per(G[j],c)}return r.slice(B.length)},A=[D.slice(0,43),D.slice(43)],C=A.map(ec),F=[];for(let i=0;i<43;i++)A.forEach(x=>F.push(x[i]));for(let i=0;i<24;i++)C.forEach(x=>F.push(x[i]));
    const m=[...Array(N)].map(()=>Array(N).fill(null)),oc=(y,x)=>{for(let i=-1;i<8;i++)for(let j=-1;j<8;j++)if(m[y+i]&&m[y+i][x+j]!==undefined){const d=Math.max(Math.abs(i-3),Math.abs(j-3));m[y+i][x+j]=d!==2&&d<4?1:0}};oc(0,0);oc(0,N-7);oc(N-7,0);for(let i=0;i<5;i++)for(let j=0;j<5;j++)m[28+i][28+j]=Math.max(Math.abs(i-2),Math.abs(j-2))!==1?1:0;
    for(let i=8;i<N-8;i++)m[6][i]=m[i][6]=i%2?0:1;const f="101010000010010";for(let i=0;i<15;i++){const v=+f[i];if(i<6)m[8][i]=v;else if(i<8)m[8][i+1]=v;else if(i===8)m[7][8]=v;else m[14-i][8]=v;if(i<7)m[N-1-i][8]=v;else m[8][N-15+i]=v}m[N-8][8]=1;
    const S=F.map(x=>x.toString(2).padStart(8,"0")).join("");let p=0,su=true;for(let x=N-1;x>0;x-=2){if(x===6)x=5;for(let n=0;n<N;n++){const y=su?N-1-n:n;for(const c of [x,x-1])if(m[y][c]===null){m[y][c]=(+(S[p++]||0))^((y+c)%2===0?1:0)}}su=!su}
    let d="";m.forEach((r,y)=>{for(let x=0;x<N;x++)if(r[x]){let w=1;while(r[x+w])w++;d+=`M${x} ${y}h${w}v1h-${w}z`;x+=w}});return `<svg viewBox="-2 -2 41 41" role="img" aria-label="Codice QR della tua pagina"><path d="${d}"/></svg>`}
  const copia=(t,b,p)=>{const ok=()=>{if(b){const o=p||b.textContent;b.textContent="Copiato";setTimeout(()=>{if(b.isConnected)b.textContent=o},1600)}};try{navigator.clipboard.writeText(t).then(ok,()=>K.avviso("Non riesco a copiare. Tieni premuto sul link"))}catch(_){K.avviso("Non riesco a copiare. Tieni premuto sul link")}};
  const nuovoC=()=>{const A="abcdefghijkmnpqrstuvwxyz23456789",r=crypto.getRandomValues(new Uint8Array(12));return [...r].map(x=>A[x%32]).join("")};
  function comeCliente(){P.sheetOpen("n-fo c-come",`<iframe id="c-fr" src="${esc(link())}" title="La pagina che vede il cliente"></iframe>`,"La pagina che vede il cliente",()=>{})}
  function apri(){P.appenaPuoi(()=>{let c=S(),occ=false,err="";
    const alto=()=>c.on&&c.cod?`<div class="c-qr">${qr(link())}</div><div><b>La tua pagina è accesa</b><p>Chi ha il link sceglie un orario libero e tu confermi. Vede solo gli orari, mai i tuoi impegni.</p></div><p class="c-url">${esc(linkB())}</p><div class="c-du"><button type="button" class="n-cta" data-v="manda">${navigator.share&&!P.dk()?"Condividi":"Copia il link"}</button><button type="button" class="n-cta no" data-v="come">Vedi come cliente</button></div>`
      :`<div class="c-pr">${q("link",BLU)}<b>Fatti prenotare da un link</b><p>Lo mandi ai clienti o lo metti dove vuoi. Scelgono un orario libero, senza registrarsi, e tu confermi.</p><button type="button" class="n-cta" data-v="accendi" ${occ?"disabled":""}>${occ?"Un attimo…":c.cod?"Riaccendi la pagina":"Crea il mio link"}</button>${err?`<p class="c-er" role="status">${err}</p>`:""}</div>`;
    const serv=()=>c.serv.map(s=>`<div class="u-f c-se" data-s="${s.id}">${q(icoS(s.n),BLU,1)}<input type="text" maxlength="40" value="${esc(s.n)}" aria-label="Nome" enterkeyhint="done" autocomplete="off"><label><span>${dura(s.d)}</span><select aria-label="Quanto dura ${esc(s.n)}">${DUR.map(d=>`<option value="${d}"${d===s.d?" selected":""}>${dura(d)}</option>`).join("")}</select></label>${c.serv.length>1?`<button type="button" class="c-x" data-togli="${s.id}" aria-label="Togli ${esc(s.n)}">${ic("x")}</button>`:""}</div>`).join("")+(c.serv.length<8?`<button type="button" class="u-f c-agg" data-v="serv">${q("piu",BLU,1)}<span>Aggiungi</span></button>`:"");
    const sh=P.sheetOpen("n-fo c-pre",`<p class="ut">La tua pagina</p><div class="u-gru c-lk"></div>
      <div class="u-gru c-sv"><p class="u-cap">Cosa si può prenotare</p><div></div></div>
      <div class="u-gru c-im"><button type="button" class="u-f c-or" data-v="orari"><span>I tuoi orari</span><b></b>${ic("dx")}</button><div class="u-f"><span>Preavviso</span><div>${U.seg("pre",PRE,c.prima,"Preavviso")}</div></div><div class="u-f"><span>Pausa</span><div>${U.seg("pau",PAU,c.pausa,"Pausa fra un cliente e l’altro")}</div></div>
        <label class="u-f"><span>Nome sulla pagina</span><input type="text" maxlength="40" autocomplete="off" enterkeyhint="done" data-nome placeholder="${esc(mioN())}" value="${esc(c.nome)}" aria-label="Nome sulla pagina"></label>
        <label class="u-f"><span>Il tuo WhatsApp</span><input type="tel" maxlength="24" autocomplete="tel" placeholder="Facoltativo" value="${esc(c.tel)}" aria-label="Il tuo WhatsApp, facoltativo"></label></div>
      <p class="u-in">Con il numero, chi prenota può anche avvisarti con un messaggio.</p><button type="button" class="n-cta no c-sp" data-v="spegni">Spegni la pagina</button>`,"La tua pagina per le prenotazioni",e=>{const b=e.target.closest("button");if(!b)return;const D=b.dataset;P.buzz();
      if(D.v==="come")comeCliente();else if(D.v==="orari")U.orari();else if(D.v==="manda"){if(navigator.share&&!P.dk())navigator.share({title:"Prenota un appuntamento",url:link()}).catch(()=>{});else copia(link(),b,"Copia il link")}
      else if(D.v==="accendi")accendi();else if(D.v==="spegni"){spegni();c=S();c.on=false;su()}
      else if(D.v==="serv"){const n="s"+Date.now().toString(36);cambia({serv:c.serv.concat({id:n,n:"Nuovo",d:60})});lista();const i=qs(`[data-s="${n}"] input`,sh);if(i){i.focus();i.select()}}
      else if(D.togli){cambia({serv:c.serv.filter(s=>s.id!==D.togli)});lista()}
      else for(const [n,k,L] of [["pre","prima",PRE],["pau","pausa",PAU]])if(D[n]!=null){const p=L.findIndex(x=>x[0]===c[k]),x=b.closest(".s-du"),w=x.parentNode;cambia({[k]:+D[n]});w.innerHTML=U.seg(n,L,c[k],x.getAttribute("aria-label"));U.scivola(w.firstElementChild,p)}});
    const cambia=n=>{Object.assign(c,n);tieni(c)},lista=()=>{qs(".c-sv>div",sh).innerHTML=serv()},
      su=()=>{const x=qs(".c-lk",sh);x.innerHTML=alto();x.classList.toggle("spe",!(c.on&&c.cod));qs(".c-sp",sh).hidden=!c.on;const o=U.orario();qs(".c-or b",sh).textContent=`${corta(o.da)} – ${corta(o.a)}`};
    async function accendi(){if(occ)return;occ=true;err="";su();const cod=c.cod||nuovoC();try{if(!navigator.onLine)throw new Error("offline");await Promise.race([scriviP(Object.assign({},c,{cod}),true),new Promise((_,n)=>setTimeout(()=>n(new Error("offline")),9000))]);c.cod=cod;c.on=true;tieni(c);P.buzz(16)}
      catch(e){ultF=null;err=REG===false?(window.__fbAdmin?"Manca un passaggio, solo la prima volta: in Firebase incolla le regole nuove (Firestore Database, Regole, Pubblica) e poi riprova.":"La pagina non è ancora disponibile. Riprova più avanti."):"Non riesco a collegarmi. Controlla la connessione e riprova.";REG=null}
      occ=false;if(sh.isConnected){su();if(c.on&&!RED.matches)U.entra("#ish .c-lk>*")}}
    sh.addEventListener("change",e=>{const r=e.target.closest(".c-se");if(r){const s=c.serv.map(x=>x.id!==r.dataset.s?x:e.target.tagName==="SELECT"?Object.assign({},x,{d:+e.target.value}):Object.assign({},x,{n:TESTO(e.target.value,40)||x.n}));cambia({serv:s});lista()}else if("nome" in e.target.dataset)cambia({nome:TESTO(e.target.value,40)});else if(e.target.type==="tel")cambia({tel:TESTO(e.target.value,24)})});
    sh.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.tagName==="INPUT"){e.preventDefault();e.target.blur()}});
    lista();su();U.entra("#ish>*:not(.ugrab)")})}
  function spegni(){const c=S();clearTimeout(inviaT);c.on=false;tieni(c);basta();if(c.cod)scriviP(c,false).catch(()=>{});ultF=null;K.avviso("Pagina spenta")}

  /* ---------- gli orari in un messaggio: funziona anche senza la pagina ---------- */
  function invia(){P.appenaPuoi(()=>{const c=S();let s=c.serv[0],G=giorni(s.d,6),V=new Set();const primo=()=>{V=new Set(G.slice(0,3).map(([k,L])=>k+"|"+L[Math.min(1,L.length-1)]))};primo();
    const testo=()=>{const L=[...V].sort((a,b)=>{const [x,m]=a.split("|"),[y,n]=b.split("|");return x<y?-1:x>y?1:m-n}).map(v=>{const [k,a]=v.split("|");return "• "+(dist(k)<2?corto(k)+", ":"")+(dist(k)<2?lungo(k):cap(lungo(k)))+" alle "+ora(+a)});return `Ciao! Questi sono i miei orari liberi (${s.n.toLowerCase()}, ${dura(s.d)}):\n${L.join("\n")}\nQuale preferisci?${c.on&&c.cod?` Oppure scegli da qui: ${link()}`:""}`};
    const sh=P.sheetOpen("n-fo c-inv",`<p class="ut">Invia orari</p>${c.serv.length>1?'<div class="c-sg u-sc" role="group" aria-label="Per che cosa"></div>':""}<div class="u-gru c-gg"></div><div class="c-ms"><p></p></div><a class="n-cta c-wa" target="_blank" rel="noopener">${ic("chat")}Apri WhatsApp</a><button type="button" class="n-cta no" data-v="copia">Copia il messaggio</button>`,"Invia orari",e=>{if(e.target.closest(".c-wa")){if(!V.size)e.preventDefault();else setTimeout(()=>P.sheetClose(),300);return}const b=e.target.closest("button");if(!b)return;const D=b.dataset;P.buzz();
      if(D.sv){s=c.serv.find(x=>x.id===D.sv);G=giorni(s.d,6);primo();fai();return}
      if(D.o){V.has(D.o)?V.delete(D.o):V.add(D.o);b.setAttribute("aria-pressed",String(V.has(D.o)));K.M.batte(b,.92);msg();return}
      if(D.v==="copia")copia(testo(),b,"Copia il messaggio")});
    const msg=()=>{qs(".c-ms p",sh).textContent=V.size?testo():"Tocca almeno un orario.";const w=qs(".c-wa",sh);w.classList.toggle("off",!V.size);if(V.size)w.href="https://wa.me/?text="+encodeURIComponent(testo());else w.removeAttribute("href");qs("[data-v=copia]",sh).disabled=!V.size};
    function fai(){const g=qs(".c-sg",sh);if(g)g.innerHTML=c.serv.map(x=>`<button type="button" data-sv="${x.id}" aria-pressed="${x.id===s.id}">${esc(x.n)}<small>${dura(x.d)}</small></button>`).join("");
      qs(".c-gg",sh).innerHTML=G.map(([k,L])=>`<div><b>${corto(k)}</b><p class="u-sc">${L.map(t=>`<button type="button" data-o="${k}|${t}" aria-pressed="${V.has(k+"|"+t)}">${ora(t)}</button>`).join("")}</p></div>`).join("")||'<p class="u-cn">Nessun orario libero nei prossimi giorni.</p>';msg()}
    fai();U.entra("#ish>*:not(.ugrab)")})}

  /* ---------- in Calendario ---------- */
  K.IC.link='<g class="k"><path d="M10.200 7.300l2.900-2.900a4.700 4.700 0 0 1 6.600 6.600l-2.900 2.900a4.700 4.700 0 0 1-5.500.8l1.700-1.700a2.500 2.500 0 0 0 2.200-.7l2.900-2.900a2.450 2.450 0 1 0-3.450-3.450l-1.900 1.900a6.500 6.500 0 0 0-2.550.350z"/><path class="d" d="M13.800 16.700l-2.900 2.900a4.700 4.700 0 0 1-6.600-6.600l2.900-2.900a4.700 4.700 0 0 1 5.500-.8L11 11a2.500 2.500 0 0 0-2.200.7l-2.900 2.900a2.450 2.450 0 1 0 3.450 3.450l1.900-1.900a6.500 6.500 0 0 0 2.550-.350z"/></g>';
  const scheda=()=>{const n=visibili().filter(r=>r.st==="attesa").length,c=S();return `<section class="s-card c-sc">${U.testa("ins",BLU,"Clienti",n?plu(n,"richiesta","richieste"):"")}<div class="c-2"><button type="button" data-cl="apri">${q("link",BLU,1)}<span><b>La tua pagina</b><small>${c.on&&c.cod?"Accesa":"Da un link"}</small></span></button><button type="button" data-cl="invia">${q("chat",VER,1)}<span><b>Invia orari</b><small>Su WhatsApp</small></span></button></div></section>`};
  const tutto=()=>{U.rifai();carta();pubblica()};
  document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-cl],[data-c]");if(!b||b.closest(".mv,.vt"))return;if(b.dataset.cl){P.buzz();b.dataset.cl==="apri"?apri():invia();return}const x=b.closest("[data-rid]"),r=x&&RIC.find(r=>r.id===x.dataset.rid);if(!r)return;P.buzz();if(no&&noV)noV();const c=b.dataset.c;if(c==="si")accetta(r);else if(c==="altra")altra(r);else if(c==="fatto"){r.dire=0;tutto()}else rifiuta(r)});
  /* chi disegna le pagine e' unico.js: a ogni ridisegno qui si aggiorna la carta delle richieste e, se e' accesa, la pagina dei clienti */
  let spenta=false;function segui(){if(P.attesa)return;carta();const c=S();if(!c.on||!c.cod){if(via)basta();return}
    /* sei passato al calendario semplice: la pagina si spegne, e se torni si riaccende */
    if(!U.pro()){if(!spenta&&db()&&REG!==false){spenta=true;basta();scriviP(c,false).catch(()=>{});ultF=null}return}
    spenta=false;ascolta();pubblica()}
  return {segui,apri,invia,scheda,accesa:()=>{const c=S();return c.on&&!!c.cod},qr}})();
if(window.Clienti)Clienti.segui();
