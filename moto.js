/* Il movimento dell'app: poche molle, uguali dappertutto.
   Le schermate non si muovono da sole: chiedono a queste funzioni. Si animano solo opacita', posizione e ritaglio,
   mai misure che costringono a rifare la pagina. Con "Riduci movimento" acceso sul telefono tutto arriva subito al suo posto. */
window.Moto=(function(){
  const RED=window.matchMedia?matchMedia("(prefers-reduced-motion: reduce)"):{matches:false};
  /* [rigidita', freno] */
  const MO={scatto:[533,30],morbida:[190,23],gioia:[230,14],pagina:[185,25],dito:[640,44],giro:[112,20]};

  class Molla{
    constructor(x,m,e){this.x=this.t=x;this.v=0;this.e=e||.05;this.tipo(m||"morbida")}
    tipo(m){const q=typeof m==="string"?MO[m]:m;this.k=q[0];this.c=q[1];return this}
    to(t){this.t=t;if(RED.matches){this.x=t;this.v=0}return this}
    set(x){this.x=this.t=x;this.v=0;return this}
    step(h){this.v+=((this.t-this.x)*this.k-this.v*this.c)*h;this.x+=this.v*h}
    get fermo(){if(Math.abs(this.t-this.x)<this.e&&Math.abs(this.v)<this.e*12){this.x=this.t;this.v=0;return true}return false}
  }

  /* un solo ciclo per tutto lo schermo: ogni cosa che si muove ha tick(dt) e dice se deve continuare */
  const vivi=new Set();let raf=0,tp=0;
  function vivo(o){vivi.add(o);if(!raf){tp=0;raf=requestAnimationFrame(giro)}}
  function giro(t){const dt=tp?Math.min(.034,Math.max(.001,(t-tp)/1000)):1/60;tp=t;
    for(const o of [...vivi])if(!o.tick(dt))vivi.delete(o);
    raf=vivi.size?requestAnimationFrame(giro):0}
  function passi(dt,...S){const n=Math.ceil(dt/.0055),h=dt/n;for(let i=0;i<n;i++)for(const s of S)s.step(h);let a=false;for(const s of S)if(!s.fermo)a=true;return a}

  /* le stesse molle come curve per il CSS (--morbida, --t-morbida, ...) e per le animazioni brevi */
  const OKL=!!(window.CSS&&CSS.supports&&CSS.supports("transition-timing-function","linear(0,1)")),CU={};
  for(const n in MO){const [k,c]=MO[n],P=[0];let x=0,v=0,t=0;
    while(t<1.5){for(let i=0;i<4;i++){v+=((1-x)*k-v*c)/240;x+=v/240}t+=1/60;P.push(x);if(Math.abs(1-x)<.002&&Math.abs(v)<.03)break}
    P[P.length-1]=1;
    CU[n]={d:Math.round(t*1000),e:OKL?"linear("+P.map(p=>+p.toFixed(4)).join(",")+")":"cubic-bezier(.22,1,.36,1)"};
    const s=document.documentElement.style;s.setProperty("--"+n,CU[n].e);s.setProperty("--t-"+n,CU[n].d+"ms")}

  /* l'entrata finisce sull'opacita' vera dell'elemento: una voce spenta resta spenta, senza lampi */
  function anima(e,f,m,o){if(!e||!e.animate||RED.matches)return null;m=m||"morbida";o=o||{};
    const u=f[f.length-1];if(u.opacity===1&&!o.fill)delete u.opacity;
    return e.animate(f,Object.assign({duration:CU[m].d,easing:CU[m].e,fill:"backwards"},o))}
  const poi=(a,f)=>{if(a)a.onfinish=f;else f()};
  const sale=(e,i,y)=>anima(e,[{opacity:0,transform:`translateY(${y===undefined?18:y}px)`},{opacity:1,transform:"none"}],"morbida",{delay:Math.min(i||0,8)*42});
  const spunta=(e,i,s)=>anima(e,[{opacity:0,transform:`scale(${s||.6})`},{opacity:1,transform:"none"}],"gioia",{delay:Math.min(i||0,8)*42});
  function batte(e,s){if(!e||!e.animate||RED.matches)return null;
    return e.animate([{transform:getComputedStyle(e).transform,easing:"cubic-bezier(.3,0,.5,1)"},{transform:`scale(${s||.9})`,offset:.12,easing:CU.gioia.e},{transform:"none"}],{duration:CU.gioia.d/.88})}
  const vibra=n=>{if(navigator.vibrate&&(!navigator.userActivation||navigator.userActivation.hasBeenActive))try{navigator.vibrate(n||6)}catch(_){}};

  /* ---------- mai un cambio secco: chi se ne va sfuma mentre arriva il nuovo ----------
     copiaF lascia sul posto una copia ferma, esci la fa uscire, scambia fa entrare il nuovo, sciogli dissolve il vecchio sopra al nuovo, rimpiazza fa lo stesso quando cambia tutto l'elemento */
  const tutti=(s,r)=>[...(r||document).querySelectorAll(s)];
  const visto=e=>!!e&&!RED.matches&&e.isConnected&&e.getClientRects().length>0;
  function pulita(c){tutti(".mv",c).forEach(x=>x.remove());c.removeAttribute("id");tutti("[id]",c).forEach(x=>x.removeAttribute("id"));
    c.classList.remove("mv-sc");tutti(".mv-sc",c).forEach(x=>x.classList.remove("mv-sc"));c.classList.add("mv");c.setAttribute("aria-hidden","true");c.inert=true;return c}
  function copiaF(e){const r=e.getBoundingClientRect(),s=getComputedStyle(e),V=tutti("input,textarea",e).filter(x=>!x.closest(".mv")),c=pulita(e.cloneNode(true));
    tutti("input,textarea",c).forEach((x,i)=>{if(V[i])x.value=V[i].value});
    Object.assign(c.style,{position:"absolute",margin:0,left:0,top:0,right:"auto",bottom:"auto",width:r.width+"px",height:r.height+"px",pointerEvents:"none"});
    c.o0=+s.opacity;e.after(c);const q=c.getBoundingClientRect();c.style.left=(r.left-q.left)+"px";c.style.top=(r.top-q.top)+"px";c.scrollTop=e.scrollTop;c.scrollLeft=e.scrollLeft;return c}
  function esci(e,x,y){if(!visto(e))return;const c=copiaF(e);
    poi(anima(c,[{opacity:c.o0,transform:"none"},{opacity:0,transform:`translate(${-(x||0)}px,${-(y||0)}px)`}],"scatto",{duration:130,easing:"ease-out",fill:"forwards"}),()=>c.remove())}
  function scambia(e,f,x,y,d){esci(e,x,y);f();if(visto(e))anima(e,[{opacity:0,transform:`translate(${x||0}px,${y||0}px)`},{opacity:1,transform:"none"}],"morbida",{delay:d===undefined?45:d})}
  function muta(e,f,s){esci(e);f();if(visto(e))anima(e,[{opacity:0,transform:`scale(${s||.5})`},{opacity:1,transform:"none"}],"gioia")}
  const scioglie=(c,ms)=>{const o=c.o0===undefined?1:c.o0;if(o<.04){c.remove();return}
    poi(anima(c,[{opacity:o},{opacity:0}],"scatto",{duration:ms||240,easing:"cubic-bezier(.4,0,.3,1)",fill:"forwards"}),()=>c.remove())};
  /* n prende il posto di e: il vecchio si dissolve sopra, e se stava ancora entrando il nuovo continua la stessa entrata da dove era */
  function rimpiazza(e,n){const c=visto(e)?copiaF(e):null,A=c?e.getAnimations().filter(a=>a.constructor===Animation&&a.currentTime!==null):[];e.replaceWith(n);
    for(const a of A)n.animate(a.effect.getKeyframes(),a.effect.getTiming()).currentTime=a.currentTime;if(c)scioglie(c)}
  function sciogli(e,f,ms,fondo){if(!visto(e)){f();return null}const c=copiaF(e);if(fondo)c.style.background=fondo;f();scioglie(c,ms);return c}
  /* chi deve fare posto ci scivola, invece di saltarci: si leggono i posti prima e dopo */
  const posti=(L,chi)=>new Map([...L].map(x=>{const r=x.getBoundingClientRect();return [chi(x),[r.left+scrollX,r.top+scrollY]]}));
  const sposta=(L,P,chi)=>{for(const x of L){const o=P.get(chi(x));if(!o)continue;const r=x.getBoundingClientRect(),a=o[0]-r.left-scrollX,b=o[1]-r.top-scrollY;
    if(Math.abs(a)>.5||Math.abs(b)>.5)anima(x,[{transform:`translate(${a}px,${b}px)`},{transform:"none"}])}};

  /* ---------- lettera per lettera ----------
     il testo vero resta sempre al suo posto, intero (lo leggono anche le voci del telefono): sopra passa una copia che alla fine coincide con lui */
  const testo=e=>{const n=[...e.childNodes].find(x=>x.nodeType===3&&x.data.trim());return n?n.data:""};
  function ferma(e){if(!e)return;const L=e.classList&&e.classList.contains("mv-sc")?[e]:[];
    for(const x of [...L,...tutti(".mv-sc",e)]){x.classList.remove("mv-sc");for(const y of [...x.children])if(y.classList.contains("mv-so"))y.remove()}}
  const sovra=e=>{const o=document.createElement("span");o.className="mv-so mv";o.setAttribute("aria-hidden","true");e.append(o);e.classList.add("mv-sc");return o};
  /* dove sta ogni carattere del testo, in pixel dell'elemento */
  function misC(e,quanti){const n=[...e.childNodes].find(x=>x.nodeType===3&&x.data.trim());if(!n)return null;
    const r=document.createRange(),b=e.getBoundingClientRect(),k=b.width/e.offsetWidth||1,C=[],s=n.data,m=quanti===undefined?s.length:quanti;
    for(let i=0;i<m;i++){if(!s[i].trim())continue;r.setStart(n,i);r.setEnd(n,i+1);const q=r.getBoundingClientRect();
      C.push({c:s[i],x:(q.left-b.left)/k-e.clientLeft,y:(q.top-b.top)/k-e.clientTop,w:q.width/k,h:q.height/k})}
    return {C,b,k,s,n}}
  function lettere(e,d,tot){if(!visto(e))return;ferma(e);const M=misC(e);if(!M||!M.C.length)return;
    const o=sovra(e),n=M.C.length,p=Math.min(28,(tot||560)/n),f=document.createDocumentFragment();let u;
    M.C.forEach(q=>{const s=document.createElement("span");s.textContent=q.c;s.style.cssText=`left:${q.x.toFixed(2)}px;top:${q.y.toFixed(2)}px;line-height:${q.h.toFixed(2)}px`;f.append(s)});
    o.append(f);[...o.children].forEach((s,i)=>u=anima(s,[{opacity:0,transform:"translateY(.44em)"},{opacity:1,transform:"none"}],"morbida",{delay:(d||0)+i*p}));
    if(u)u.onfinish=()=>{if(o.isConnected)ferma(e)}}

  /* ---------- contachilometri ---------- */
  const CIFRE="0\n1\n2\n3\n4\n5\n6\n7\n8\n9";
  /* misura un numero: le cifre, il resto della scritta e quello che la segue */
  function misN(e){const n=e&&e.firstChild;if(!n||n.nodeType!==3||!e.isConnected||!e.getClientRects().length)return null;
    const m=n.data.match(/^\d+(?:,\d+)?/);if(!m)return null;
    const M=misC(e,m[0].length),r=document.createRange(),v=m[0].indexOf(","),I=v<0?m[0].length:v;
    M.C.forEach((q,i)=>q.p=i===v?"v":i<I||v<0?I-1-i:v-i);
    M.t=m[0];M.co=n.data.slice(m[0].length);
    if(M.co.trim()){r.setStart(n,m[0].length);r.setEnd(n,n.data.length);const q=r.getBoundingClientRect();M.cx=(q.left-M.b.left)/M.k;M.cy=(q.top-M.b.top)/M.k;M.ch=q.height/M.k}
    M.f=[...e.children].filter(x=>!x.classList.contains("mv")).map(x=>(x.getBoundingClientRect().left-M.b.left)/M.k);return M}
  /* da M0 (il numero di prima, oppure niente: allora parte da zero) a quello che c'e' scritto adesso */
  function gira(e,M0,d,M1){if(!visto(e))return;d=d||0;if(!M1){ferma(e);M1=misN(e)}if(!M1)return;
    const o=sovra(e),D=M0?(M0.b.left-M1.b.left)/M1.k:0,V=M0?Object.fromEntries(M0.C.map(q=>[q.p,q])):{},N=Object.fromEntries(M1.C.map(q=>[q.p,q]));let u,i=0;
    const met=(q,cl)=>{const s=document.createElement("span"),L=q.h*1.12;s.className=cl;
      s.style.cssText=`left:${q.x.toFixed(2)}px;top:${(q.y-(L-q.h)/2).toFixed(2)}px;height:${L.toFixed(2)}px;line-height:${L.toFixed(2)}px;`+(cl==="mv-cif"?`width:${q.w.toFixed(2)}px`:"");o.append(s);return [s,L]};
    const rul=(q,a,b,j)=>{const [s,L]=met(q,"mv-cif"),t=document.createElement("i");t.textContent=CIFRE;t.style.transform=`translateY(${-b*L}px)`;s.append(t);
      const z=anima(t,[{transform:`translateY(${-a*L}px)`},{transform:`translateY(${-b*L}px)`}],"giro",{delay:d+j*46});u=z||u;return s};
    const va=(s,dx)=>{if(Math.abs(dx)>.4)anima(s,[{transform:`translateX(${dx}px)`},{transform:"none"}])};
    for(const q of M1.C){const a=V[q.p],dx=a?a.x+D-q.x:0;let s;
      if(q.p==="v"){s=met(q,"mv-fis")[0];s.textContent=","}else s=rul(q,a?+a.c:0,+q.c,i);
      if(M0&&!a)anima(s,[{opacity:0},{opacity:1}],"scatto");else va(s,dx);i++}
    if(M0)for(const q of M0.C)if(!N[q.p]){const w=Object.assign({},q,{x:q.x+D,y:M1.C[0].y});let s;
      if(q.p==="v"){s=met(w,"mv-fis")[0];s.textContent=","}else s=rul(w,+q.c,0,0);
      s.style.opacity=0;anima(s,[{opacity:1},{opacity:0}],"scatto",{duration:130,easing:"ease-out"})}
    if(M1.co.trim()){const s=met({x:M1.cx,y:M1.cy,h:M1.ch},"mv-fis")[0];s.textContent=M1.co.trim();va(s,M0&&M0.co.trim()?M0.cx+D-M1.cx:0);
      if(M0&&M0.co!==M1.co)anima(s,[{opacity:0},{opacity:1}],"scatto")}
    if(M0)[...e.children].filter(x=>!x.classList.contains("mv")).forEach((x,j)=>{if(M0.f[j]!==undefined)va(x,M0.f[j]+D-M1.f[j])});
    if(u)u.onfinish=()=>{if(o.isConnected)ferma(e)};else ferma(e)}
  /* scrive un numero nuovo: le cifre girano dal vecchio al nuovo */
  function conta(e,t){if(!e)return;const M=e.textContent?misN(e):null;ferma(e);if(testo(e)===t)return;
    const n=[...e.childNodes].find(x=>x.nodeType===3);if(n)n.data=t;else e.prepend(t);if(M&&!RED.matches)gira(e,M)}

  /* ---------- grafici: le barre crescono dalla base, le strisce si allungano ---------- */
  const TONDO="round 8px";
  const cresce=(b,d)=>[...b.children].forEach((x,i)=>{
    anima(x.querySelector("i"),[{clipPath:`inset(100% 0 0 0 ${TONDO})`},{clipPath:`inset(0% 0 0 0 ${TONDO})`}],"morbida",{delay:(d||0)+i*70});
    anima(x.querySelector("b"),[{opacity:0,transform:"translateY(10px) scale(.6)"},{opacity:1,transform:"none"}],"gioia",{delay:(d||0)+i*70+230})});
  const allunga=(L,d,p)=>L.forEach((e,i)=>anima(e,[{clipPath:`inset(0 100% 0 0 ${TONDO})`},{clipPath:`inset(0 0% 0 0 ${TONDO})`}],"morbida",{delay:(d||0)+i*(p===undefined?80:p)}));

  return {RED,MO,CU,Molla,vivi,vivo,passi,anima,poi,sale,spunta,batte,vibra,tutti,visto,copiaF,esci,scambia,muta,scioglie,sciogli,rimpiazza,posti,sposta,testo,ferma,lettere,misN,gira,conta,cresce,allunga};
})();
