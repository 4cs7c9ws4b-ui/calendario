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

  /* ---------- le molle affidate al telefono ----------
     Safari fa muovere da solo, fluido anche mentre la pagina lavora, soltanto posizione, misura e opacita', e soltanto con curve semplici, che non passano oltre l'arrivo.
     Con linear(...) o con una curva che rimbalza il movimento resta a carico della pagina, e si ferma ogni volta che c'e' altro da fare (webkit.org/blog/18684).
     Per questo ogni molla e' qui in due forme: e, la curva semplice che le somiglia di piu' (anche per il CSS: --morbida, --t-morbida, ...), e p, la molla vera divisa in pezzi,
     ognuno con la sua curva semplice: corri() ne fa dei fotogrammi, rimbalzo compreso. */
  const uno=v=>+Math.max(0,Math.min(1,v)).toFixed(3);
  function curva(k,c,e){const P=[[0,0]],E=[];let x=0,v=0,t=0,x0=0,v0=0,t0=0;
    for(;;){const era=v;v+=((1-x)*k-v*c)/240;x+=v/240;t+=1/240;const fine=t>=1.5||Math.abs(1-x)<.002&&Math.abs(v)<.03;
      /* un pezzo finisce dove la molla si gira, o dopo 70 millesimi */
      if(!fine&&t-t0<.07&&era*v>=0)continue;if(fine)x=1;const h=(t-t0)/3,d=x-x0;
      E.push(Math.abs(d)<1e-4?"linear":`cubic-bezier(.333,${uno(v0*h/d)},.667,${uno(1-(fine?0:v)*h/d)})`);P.push([t,x]);if(fine)break;x0=x;v0=v;t0=t}
    return {d:Math.round(t*1000),e,p:P.map(([s,x],i)=>[s/t,x,E[i]||"linear"])}}
  const SOMIGLIA={scatto:"cubic-bezier(.3,1,0,1)",morbida:"cubic-bezier(.4,.86,.12,1)",gioia:"cubic-bezier(.2,1,0,1)",pagina:"cubic-bezier(.3,.43,.11,1)",dito:"cubic-bezier(.3,.41,.11,1)",giro:"cubic-bezier(.3,.43,.11,1)"},CU={};
  for(const n in MO){CU[n]=curva(MO[n][0],MO[n][1],SOMIGLIA[n]);const s=document.documentElement.style;s.setProperty("--"+n,CU[n].e);s.setProperty("--t-"+n,CU[n].d+"ms")}

  /* da "translateY(18px) scale(.8)" a "none": una funzione che da' il valore a qualunque punto della molla. Se le due scritte non si corrispondono risponde null */
  const PEZZO=/([a-z_][\w-]*)|(-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)/gi,numeri=s=>{const N=[];s.replace(PEZZO,(m,i,n)=>{if(n)N.push(+n)});return N},forma=s=>s.replace(PEZZO,(m,i)=>i||"#");
  const zero=(f,s)=>s.replace(PEZZO,(m,i)=>i||(/^scale/.test(f)?"1":"0")),fermo=(q,s)=>q==="transform"?s.replace(/(\w+)\(([^)]*)\)/g,(m,f,a)=>f+"("+zero(f,a)+")"):zero(q,s);
  function misto(q,a,b){a=String(a);b=String(b);if(a==="none")a=fermo(q,b);if(b==="none")b=fermo(q,a);if(/var|calc|matrix/.test(a+b)||forma(a)!==forma(b))return null;
    const A=numeri(a),B=numeri(b);return p=>{let i=0;return a.replace(PEZZO,(m,t)=>{if(t)return t;const v=A[i]+(B[i++]-A[i-1])*p;return +v.toFixed(4)})}}
  /* due fotogrammi e una molla diventano una fila. Opacita' e il resto stanno solo nel primo e nell'ultimo, con la curva semplice: il secondo fotogramma ripete la partenza e da li' comincia la molla */
  function fila(f,C){const a=f[0],b=f[1],T={};for(const q of ["transform","translate","scale","rotate"])if(q in a&&q in b){const m=misto(q,a[q],b[q]);if(!m)return null;T[q]=m}
    const N=Object.keys(T);if(!N.length)return null;const r=[Object.assign({},a,{offset:0,easing:C.e})];
    C.p.forEach(([o,x,e],i)=>{const u=i===C.p.length-1,z=u?Object.assign({},b):{};for(const q of N)if(!u)z[q]=T[q](x);z.offset=u?1:Math.max(.002,o);if(!u)z.easing=e;r.push(z)});return r}
  /* la usano tutti: e l'elemento, f i fotogrammi, C la molla */
  function corri(e,f,C,o){o=Object.assign({duration:C.d,fill:"backwards"},o);const q=o.easing||f.length!==2?null:fila(f,C);if(!q){o.easing=o.easing||C.e;
      if(f.length===2&&!f[0].easing){f=[Object.assign({},f[0],{easing:o.easing}),f[1]];delete o.easing}}return e.animate(q||f,o)}
  /* un colpo verso s e il ritorno con la molla C */
  function colpo(e,s,C,o){const F=[{scale:"1",easing:"cubic-bezier(.3,0,.5,1)"}];C.p.forEach(([o,x,c],i)=>F.push({offset:.12+.88*o,scale:i===C.p.length-1?"1":(s+(1-s)*x).toFixed(4),easing:c}));return e.animate(F,Object.assign({duration:C.d/.88},o))}

  /* ---------- una molla che si puo' interrompere: il tocco ----------
     Tiene piu' numeri insieme (x) e li scrive su piu' elementi (E). va(tappe) parte da dove si trova in quel momento, con la velocita' che ha, e calcola subito tutta la corsa: cosi' la porta avanti il telefono.
     Una tappa e' [arrivi, [rigidita', freno], millesimi]: senza millesimi dura finche' si ferma */
  class Volo{
    constructor(x,scrivi,poco){this.x=x.slice();this.v=x.map(()=>0);this.scrivi=scrivi;this.poco=poco||x.map(()=>.001);this.A=new Map();this.P=null;this.t0=0}
    /* dove si trova adesso, e a che velocita' va */
    ora(){const P=this.P;if(!P)return;const n=P.length-1,s=(performance.now()-this.t0)*.06,i=Math.min(n,Math.floor(s)),a=P[i],b=P[Math.min(n,i+1)],f=Math.min(1,s-i);this.x=a.map((v,j)=>v+(b[j]-v)*f);this.v=a.map((v,j)=>(b[j]-v)*60);if(s>=n)this.P=null}
    /* lo stile che resta quando il movimento e' finito: a riposo, nessuno */
    resta(e,x){const q=this.scrivi(x);for(const k in q)e.style[k]=q[k]==="none"?"":q[k]}
    /* fermo li', senza movimento */
    metti(x,E){for(const e of E){const a=this.A.get(e);if(a){a.onfinish=null;a.cancel();this.A.delete(e)}this.resta(e,x)}this.P=null;this.x=x.slice();this.v=x.map(()=>0)}
    va(E,tappe){this.ora();const x=this.x.slice(),v=this.v,P=[x.slice()];
      for(const [T,[k,c],ms] of tappe)for(let s=0,n=ms?Math.max(1,Math.round(ms*.06)):84;s<n;s++){for(let i=0;i<4;i++)for(let j=0;j<x.length;j++){v[j]+=((T[j]-x[j])*k-v[j]*c)/240;x[j]+=v[j]/240}
          if(!ms&&(s===n-1||x.every((a,j)=>Math.abs(T[j]-a)<this.poco[j]&&Math.abs(v[j])<this.poco[j]*20))){P.push(T.slice());break}P.push(x.slice())}
      const F=P.map(p=>Object.assign(this.scrivi(p),{easing:"linear"})),o={duration:(P.length-1)*1000/60,fill:"backwards"};this.P=P;this.t0=performance.now();
      /* l'ora di partenza e' adesso, non il primo fotogramma libero: se la pagina e' occupata, quando si libera il movimento e' gia' dove deve essere */
      return E.map(e=>{const era=this.A.get(e),a=e.animate(F,o);a.startTime=this.t0;this.resta(e,P[P.length-1]);if(era){era.onfinish=null;era.cancel()}this.A.set(e,a);a.onfinish=()=>this.A.delete(e);return a})}
  }

  /* la capsula di un selettore scivola sulla voce b partendo da dove si trova, anche se era gia' in viaggio. La larghezza (quando le voci non sono uguali) la fa il CSS */
  const CAPSULE=new WeakMap();
  function capsula(p,b,subito){const x=b.offsetLeft;let V=CAPSULE.get(p);if(!V)CAPSULE.set(p,V=new Volo([x],([x])=>({transform:`translateX(${x.toFixed(2)}px)`}),[.1]));
    V.ora();if(!V.P){V.x=[new DOMMatrixReadOnly(getComputedStyle(p).transform).m41];V.v=[0]}
    if(subito||RED.matches||!p.offsetWidth){p.style.transition="none";p.style.width=b.offsetWidth+"px";V.metti([x],[p]);p.offsetWidth;p.style.transition=""}
    else{p.style.width=b.offsetWidth+"px";if(V.P||Math.abs(V.x[0]-x)>.3)V.va([p],[[[x],[250,23]]]);else V.metti([x],[p])}}

  /* l'entrata finisce sull'opacita' vera dell'elemento: una voce spenta resta spenta, senza lampi */
  function anima(e,f,m,o){if(!e||!e.animate||RED.matches)return null;o=o||{};
    const u=f[f.length-1];if(u.opacity===1&&!o.fill)delete u.opacity;return corri(e,f,CU[m||"morbida"],o)}
  const poi=(a,f)=>{if(a)a.onfinish=f;else f()};
  const sale=(e,i,y)=>anima(e,[{opacity:0,transform:`translateY(${y===undefined?18:y}px)`},{opacity:1,transform:"none"}],"morbida",{delay:Math.min(i||0,8)*42});
  const spunta=(e,i,s)=>anima(e,[{opacity:0,transform:`scale(${s||.6})`},{opacity:1,transform:"none"}],"gioia",{delay:Math.min(i||0,8)*42});
  function batte(e,s){return !e||!e.animate||RED.matches?null:colpo(e,s||.9,CU.gioia)}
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

  /* ---------- quello che si apre e si chiude ----------
     L sono i pannelli (una griglia che passa da 0fr a 1fr, col contenuto dentro), cambia() mette e toglie le classi. La misura cambia una volta sola, subito; poi la pagina non si rifa' piu', si muovono solo i pezzi:
     quello che sta intorno scivola dal posto di prima a quello nuovo, lo sfondo della scheda corre dietro ai suoi bordi (un telo) e il contenuto esce da sotto alla riga che lo apre.
     Toccando di nuovo a meta' strada, tutto riparte da dove si vede */
  const PIEGHE=new Map(),VUOTO=/^(transparent|rgba\(.*, 0\))$/;
  function piega(L,cambia){L=[...L].filter(p=>p.getClientRects().length);if(RED.matches||!L.length){cambia();return}
    const r=e=>e.getBoundingClientRect(),S=new Set();let radice,foglio;
    for(const p of L)for(let n=p.parentElement;n&&n!==document.body&&n.tagName!=="MAIN";n=n.parentElement){S.add(n);radice=n;if(foglio=getComputedStyle(n).position==="fixed")break}
    if(!radice){cambia();return}
    const pezzi=f=>{const M=new Map([[radice,f(radice)]]);for(const n of S)for(const e of n.children)if(!M.has(e)&&e.getClientRects().length)M.set(e,f(e));return M};
    /* A: dove si vede ogni pezzo adesso, anche a meta' di un'altra corsa */
    const era=PIEGHE.get(radice),A=pezzi(e=>{const t=era&&era.teli.get(e),q=r(t?t.parentElement:e),z=t?r(t):q,y=Math.max(q.top,z.top);return {y,h:Math.max(0,Math.min(q.bottom,z.bottom)-y)}});
    if(era)era.fine();
    const N=new Map([...S,...L].map(e=>[e,r(e).height])),via=[],an=[],teli=new Map(),alte=new Map(),
      veste=(e,o)=>{const s=e.style,v={};for(const k in o){v[k]=s[k];s[k]=o[k]}via.unshift(()=>Object.assign(s,v))},
      metti=(css,dove)=>{const i=document.createElement("i");i.className="mv";i.style.cssText="pointer-events:none;"+css;dove(i);via.unshift(()=>i.remove());return i},
      va=(e,a,b)=>an.push(corri(e,[{translate:`0 ${a.toFixed(2)}px`},{translate:`0 ${b.toFixed(2)}px`}],CU.morbida,{fill:"both"}));
    cambia();
    /* B: dove arrivano. T: dove sono nella pagina mentre si muovono, di solito lo stesso posto. Un foglio che si stringe pero' resta grande com'era finche' i pezzi non sono scesi, se no quello che esce si vedrebbe fuori dal bordo */
    const B=pezzi(r),a0=A.get(radice),b0=B.get(radice);let T=B;
    if(foglio&&a0.h-b0.height>.5){const c=getComputedStyle(radice);
      if(c.boxShadow!=="none"){const o=metti(`position:fixed;z-index:${c.zIndex};left:${b0.left}px;top:${b0.top}px;width:${b0.width}px;height:${b0.height}px;border-radius:${c.borderTopLeftRadius};background-color:${c.backgroundColor};box-shadow:${c.boxShadow}`,i=>radice.before(i));va(o,a0.y-b0.top,0);veste(radice,{boxShadow:"none"})}
      veste(radice,{height:a0.h+"px",maxHeight:"none",boxSizing:"border-box"});T=pezzi(r)}
    function sfondo(e,a,b,k){const c=getComputedStyle(e);if(Math.abs(a.h-b.height)<.5||e.scrollTop>0||c.backgroundImage==="none"&&VUOTO.test(c.backgroundColor))return;
      const h=Math.max(N.get(e)||0,a.h,b.height),t=document.createElement("i");t.style.cssText=`position:absolute;inset:0;border-radius:inherit;background-color:${c.backgroundColor};background-image:${c.backgroundImage}`;
      const o={background:"none",isolation:"isolate"};if(c.position==="static")o.position="relative";if(e!==radice&&b.height<h&&c.overflowY!=="visible")o.overflow="visible";veste(e,o);
      metti(`position:absolute;z-index:-1;left:0;right:0;top:0;height:${h}px;overflow:hidden;border-radius:inherit`,i=>{i.append(t);e.append(i)});teli.set(e,t);
      if(e===radice&&Math.abs(b.top-k.top)>.5)va(t,a.y-k.top,b.top-k.top);else va(t,a.h-h,b.height-h)}
    /* s0 e s1: di quanto lo sposta gia' chi lo contiene, in partenza e all'arrivo */
    (function scendi(e,s0,s1){const a=A.get(e),b=B.get(e),k=T.get(e),dentro=S.has(e);if(!b||!k)return;
      /* una copia che sfuma segue il bordo del foglio */
      if(e.classList.contains("mv")){if(T!==B&&e.parentNode===radice)va(e,0,b0.top-T.get(radice).top);return}
      if(!a){anima(e,[{opacity:0},{opacity:1}],"scatto",{duration:240,delay:90,easing:"ease-out"});return}
      let d0=a.y-k.top,d1=b.top-k.top;if(e===radice&&T!==B)d0=d1=0;
      else if(Math.abs(d0-s0)<.5&&Math.abs(d1-s1)<.5||!dentro&&(a.y+a.h<-60||a.y>innerHeight+60)&&(b.bottom<-60||b.top>innerHeight+60)){d0=s0;d1=s1}else va(e,d0-s0,d1-s1);
      /* anche una scheda li' accanto puo' diventare piu' alta, se stanno in fila */
      sfondo(e,a,b,k);if(dentro)for(const c of [...e.children])scendi(c,d0,d1)})(radice,0,0);
    for(const p of L){const a=A.get(p),b=B.get(p),d=p.firstElementChild;if(!a||!b||!d||Math.abs(a.h-b.height)<.5)continue;
      const h=Math.max(N.get(p),b.height,era&&era.alte.get(p)||0),o={overflow:"hidden"};alte.set(p,h);
      /* si chiude: resta della sua misura, senza occupare posto, finche' il contenuto non e' rientrato */
      if(b.height<h)Object.assign(o,{height:h+"px",marginBottom:parseFloat(getComputedStyle(p).marginBottom)-h+b.height+"px",gridTemplateRows:"1fr",visibility:"visible"});
      veste(p,o);teli.set(p,d);va(d,Math.min(a.h,h)-h,b.height-h)}
    const io={teli,alte,tick:()=>PIEGHE.get(radice)===io,fine(){if(PIEGHE.get(radice)!==io)return;PIEGHE.delete(radice);vivi.delete(io);for(const a of an){a.onfinish=null;a.cancel()}via.forEach(f=>f())}};
    if(!an.length){via.forEach(f=>f());return}
    PIEGHE.set(radice,io);an[an.length-1].onfinish=()=>io.fine();
    /* chi aspetta che sia tutto fermo (la copia sotto al vetro) lo sa da qui; un ciclo di fotogrammi non serve */
    vivi.add(io)}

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

  return {RED,MO,CU,curva,corri,colpo,Volo,capsula,Molla,vivi,vivo,passi,anima,poi,sale,spunta,batte,vibra,tutti,visto,copiaF,esci,scambia,muta,scioglie,sciogli,rimpiazza,posti,sposta,piega,testo,ferma,lettere,misN,gira,conta,cresce,allunga};
})();
