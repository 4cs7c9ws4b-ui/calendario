/* Lo strato in stile iOS 27, sopra all'app di sempre. Dati, colori e impostazioni restano quelli:
   1) il vetro che si accende e si tende sotto al dito  2) il + separato, che si apre in un menu
   3) la barra che si fa piccola quando scorri  4) scorri un impegno di lato: Fatto, Modifica
   5) fogli staccati dai bordi, con la X  6) la conferma in una capsula di vetro, in alto.
   Il vetro vive solo nei comandi: i contenuti restano pieni, come nelle app di Apple. */
window.Ios=(function(){
  "use strict";
  const M=window.Moto,Casa=window.Casa,{tutti}=M,RED=M.RED,H=document.documentElement;
  const el=(h,p)=>{const d=document.createElement("div");d.innerHTML=h;return (p||document.body).appendChild(d.firstElementChild)};
  const vero=e=>!!e&&!e.closest(".mv,.gl,[inert]")&&e.getClientRects().length>0,q=(s,r)=>tutti(s,r).find(vero);
  const ic=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`,OK='<path d="M5 12.800l4.600 4.600L19 7.300"/>',X='<path d="M6.500 6.500l11 11M17.500 6.500l-11 11"/>';

  /* nella barra le icone sono piene, come nell'Orologio e nelle altre app di Apple */
  const PIENE={casa:'<path d="M10.700 3.600a2 2 0 0 1 2.600 0l7.300 6.200a1.100 1.100 0 0 1-.7 1.900h-.4v6.800a2 2 0 0 1-2 2h-3v-5a1 1 0 0 0-1-1h-3a1 1 0 0 0-1 1v5h-3a2 2 0 0 1-2-2v-6.800h-.4a1.100 1.100 0 0 1-.7-1.900z"/>',
    mese:'<path fill-rule="evenodd" d="M6.500 4.500h11A3.500 3.500 0 0 1 21 8v9.500a3.500 3.500 0 0 1-3.500 3.500h-11A3.500 3.500 0 0 1 3 17.500V8a3.500 3.500 0 0 1 3.500-3.500zM4.900 10v7.400a1.800 1.800 0 0 0 1.800 1.800h10.600a1.800 1.800 0 0 0 1.800-1.800V10z"/><rect x="6.800" y="2.800" width="2" height="3.500" rx="1"/><rect x="15.200" y="2.800" width="2" height="3.500" rx="1"/><circle cx="8" cy="12.900" r="1.200"/><circle cx="12" cy="12.900" r="1.200"/><circle cx="16" cy="12.900" r="1.200"/><circle cx="8" cy="16.500" r="1.200"/><circle cx="12" cy="16.500" r="1.200"/>',
    due:'<circle cx="8.700" cy="8" r="3.700"/><path d="M8.700 13c4 0 6.700 2.300 6.700 5.200 0 1.100-.7 1.800-1.800 1.800H3.800C2.700 20 2 19.300 2 18.200 2 15.300 4.700 13 8.700 13z"/><circle cx="16.700" cy="8.800" r="2.900"/><path d="M16.900 13.200c3.100 0 5.100 1.900 5.100 4.300 0 1-.6 1.600-1.600 1.600h-3.500c.4-2.200-.5-4.200-2.200-5.500.7-.3 1.400-.4 2.200-.4z"/>',
    barre:'<rect x="3.500" y="12" width="4.400" height="8.500" rx="1.500"/><rect x="9.800" y="3.500" width="4.400" height="17" rx="1.500"/><rect x="16.100" y="8" width="4.400" height="12.500" rx="1.500"/>',
    cuore:'<path d="M12 20.500s-8.500-4.900-8.500-11.300A4.700 4.700 0 0 1 12 6.400a4.700 4.700 0 0 1 8.500 2.800c0 6.400-8.500 11.300-8.500 11.300z"/>'};
  tutti("#dock>button,#idock>button").forEach(b=>{const t=b.textContent.trim(),k=/Home/.test(t)?"casa":/Mese/.test(t)?"mese":/Insieme/.test(t)?"due":/Riepilogo/.test(t)?"barre":/coppia/.test(t)?"cuore":"",v=b.querySelector("svg");if(k&&v){v.innerHTML=PIENE[k];v.classList.add("pn27")}});dispatchEvent(new Event("resize"));

  /* due molle in piu', piu' composte: vetro arriva con un filo di rimbalzo, piano senza */
  const VETRO=M.curva(250,23,"cubic-bezier(.41,1,.04,1)"),PIANO=M.curva(210,28,"cubic-bezier(.3,.53,.1,1)");H.style.setProperty("--ve-e",VETRO.e);H.style.setProperty("--ve-t",VETRO.d+"ms");
  const A=(e,f,m,o)=>!e||RED.matches?null:m.p?M.corri(e,f,m,o):M.corri(e,f,VETRO,Object.assign({},m,o));

  /* ---------- 1. il tocco ---------- */
  const strato=el('<div id="vv" aria-hidden="true"></div>');
  /* i comandi sono di vetro (comandi.css): si accendono sotto al dito e crescono di pochi punti, uguali per quello piccolo e per quello largo */
  const COMANDI="#piu,#mini,.vx,.hav,.n-rb1,.lgc,.wnb,#chelp,.n-cta,.ibig,.n-ogg,.n-mdw,.n-ind,.n-pers,.n-ch,.n-ok1,.n-tgl,.ichip,.icpill,.itoday,.iedok,.g-x,.sdadd,.u-lav,.btn,.idel,.fvsh .wchip,.fvsh .wpb,.n-det button,.n-pil,.n-avv button,.cab button,.s-7 button,.u-re button,.c-b button,.c-w,.c-sg button,.u-chip .lgno,#gui .n1,#sto .sk,#sto .ind,#sto .via",BARRE=".n-seg .isw,#cquanto,.ish .isw.two,.fsg,.s-du",TESSERE=".pn,.pp,.n-g7,.n-r,.n-sc",RIGHE=".n-ti,.n-gse,.n-rq";
  const cresce=e=>1+Math.min(.09,8/Math.max(e.offsetWidth,e.offsetHeight,1));
  let g=null;
  /* la misura e la posizione del vetro premuto: una molla per elemento, che riparte sempre da dove si trova. x: largo, alto, di lato, in su */
  const VOLI=new WeakMap(),volo=e=>{let v=VOLI.get(e);if(!v)VOLI.set(e,v=new M.Volo([1,1,0,0],([a,b,x,y])=>a===1&&b===1&&!x&&!y?{scale:"none",translate:"none"}:{scale:a.toFixed(4)+" "+b.toFixed(4),translate:x.toFixed(2)+"px "+y.toFixed(2)+"px"},[.0006,.0006,.05,.05]));v.ora();return v};
  /* la luce ha la forma del vetro, che a volte e' piu' piccolo di quanto si tocca: le frecce dentro alle schede, i meno di Personalizza. Si misura il vetro fermo, anche se si sta ancora muovendo */
  const luce=(e,x,y,s)=>{const v=e.matches(".n-tgl")?e.firstElementChild:e,m=e.matches(".n-rb1")&&parseFloat(getComputedStyle(e,"::before").top)||0,[a,b,u,w]=volo(e).x,E=e.getBoundingClientRect(),R=v.getBoundingClientRect(),cx=E.left+E.width/2,cy=E.top+E.height/2,r={left:cx-u+(R.left-cx)/a,top:cy-w+(R.top-cy)/b,width:R.width/a,height:R.height/b},l=el(`<div class="lu" style="left:${r.left+m}px;top:${r.top+m}px;width:${r.width-m*2}px;height:${r.height-m*2}px;border-radius:${getComputedStyle(v).borderRadius}"><i style="left:${x-r.left-m}px;top:${y-r.top-m}px"></i></div>`,strato);
    A(l.firstChild,[{opacity:0,transform:"scale(.3)"},{opacity:s||1,transform:"none"}],{duration:260,easing:"ease-out",fill:"both"});return l};
  /* premere e' svelto, tornare ha un filo di rimbalzo, seguire il dito e' morbido */
  const GIU=[533,38],SU=[300,24],SEGUI=[420,36],RIPOSO=[1,1,0,0];
  function lascia(){if(!g)return;const o=g;g=null;o.a.forEach(a=>a&&a.cancel());
    /* un tocco velocissimo arriva lo stesso quasi in fondo, poi torna: tutto in una corsa sola */
    if(o.V){const manca=110-(performance.now()-o.t);o.V.va(o.E,manca>16?[[o.k,GIU,manca],[RIPOSO,SU]]:[[RIPOSO,SU]])}
    o.l.forEach(l=>M.poi(A(l,[{opacity:1},{opacity:0}],{duration:o.tipo==="r"?380:320,easing:"ease-out",fill:"forwards"}),()=>l.remove()))}
  addEventListener("pointerdown",e=>{lascia();if(RED.matches||e.button||!e.target.closest)return;
    let tipo="v",t=e.target.closest(COMANDI);if(!t){tipo="t";t=e.target.closest(TESSERE)}if(!t){tipo="r";t=e.target.closest(RIGHE)}
    const barra=e.target.closest("#dock,#idock"),seg=e.target.closest(BARRE);if(seg&&vero(seg)){g={e:seg,tipo:"b",l:[luce(seg,e.clientX,e.clientY,.7)],a:[]};return}if(!vero(t)&&!barra||t&&t.disabled)return;const x=e.clientX,y=e.clientY;
    /* la barra ha gia' la sua lente: qui la luce passa al vetro vicino */
    if(!t){const p=q("#piu");g={e:barra,tipo:"b",l:p?[luce(p,x,y,.8)]:[],a:[]};return}
    if(tipo==="v"){/* la luce cresce e si sposta insieme al suo vetro */const k=cresce(t),l=luce(t,x,y),K=[k,k,0,0];g={e:t,tipo,x,y,k:K,l:[l],a:[],E:[t,l],V:volo(t),t:performance.now()};g.V.va(g.E,[[K,GIU]]);const d=t.id==="piu"&&q("#dock,#idock");if(d&&+getComputedStyle(d).opacity>.5)g.l.push(luce(d,x,y,.8))}
    else if(tipo==="t"){const K=[.96,.96,0,0];g={e:t,tipo,k:K,l:[],a:[],E:[t],V:volo(t),t:performance.now()};g.V.va(g.E,[[K,GIU]])}
    else{const c=t.closest(".n-bx,.n-gse,.n-w>.n-in")||t,r=c.getBoundingClientRect();const w=setTimeout(()=>{if(g&&g.e===t)g.l.push(el(`<div class="ri" style="left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:${getComputedStyle(c).borderRadius}"></div>`,strato))},70);g={e:t,tipo,l:[],a:[{cancel(){clearTimeout(w)}}]}}
  },{capture:true,passive:true});
  /* il vetro segue il dito e si tende verso di lui: i primi due punti non contano, se no trema */
  addEventListener("pointermove",e=>{if(!g||g.tipo!=="v")return;const X=e.clientX-g.x,Y=e.clientY-g.y;if(!g.mosso&&Math.abs(X)+Math.abs(Y)<3)return;g.mosso=true;const f=v=>v/(1+Math.abs(v)/14)*.62,dx=f(X),dy=f(Y),k=g.k[0],t=(k-1)*.156;
    g.V.va(g.E,[[[k+(Math.abs(dx)-Math.abs(dy)*.5)*t,k+(Math.abs(dy)-Math.abs(dx)*.5)*t,dx,dy],SEGUI]])},{passive:true});
  ["pointerup","pointercancel"].forEach(n=>addEventListener(n,lascia,{capture:true,passive:true}));addEventListener("scroll",()=>{if(g&&g.tipo!=="v")lascia()},{passive:true});

  /* ---------- 2. il + ---------- */
  const piu=el(`<button type="button" id="piu" aria-label="Aggiungi">${ic('<path d="M12 4.500v15M4.500 12h15"/>')}</button>`),mini=el('<button type="button" id="mini" tabindex="-1" aria-label="Mostra la barra"></button>'),add=document.getElementById("addpage");
  const colora=()=>!add.hidden,dock=()=>q("#idock")||document.getElementById("dock");
  const stato=()=>{piu.classList.toggle("ics",colora());piu.setAttribute("aria-label",colora()?"Chiudi":"Aggiungi")};
  new MutationObserver(stato).observe(add,{attributes:true,attributeFilter:["hidden"]});
  /* da un pezzo di vetro a una schermata intera: un tondo cresce dal punto che hai toccato finche' copre tutto, angoli compresi. Cambia solo la scala, cosi' va avanti fluido anche mentre sotto si prepara la schermata nuova */
  function apriDa(r,vai){if(RED.matches){vai();return}
    const z=el('<div class="zo" aria-hidden="true"></div>'),W=innerWidth,K=innerHeight,m=300,p=(x,y,w,h)=>({transform:`translate(${(x-w/2).toFixed(1)}px,${(y-h/2).toFixed(1)}px) scale(${(w/m).toFixed(4)},${(h/m).toFixed(4)})`});
    A(z,[p(r.left+r.width/2,r.top+r.height/2,r.width,r.height),p(W/2,K/2,W*1.64,K*1.64)],PIANO,{fill:"both"});A(z,[{opacity:.4},{opacity:1}],{duration:80,easing:"linear"});
    setTimeout(()=>{vai();M.poi(A(z,[{opacity:1},{opacity:0}],{duration:300,delay:90,easing:"ease-out",fill:"both"}),()=>z.remove())},290)}
  const dalDock=()=>{const i=q("#idock");(i?i.querySelector('[data-iv="add"]'):document.querySelector('#dock [data-dock="add"]')).click()};
  piu.addEventListener("click",()=>{M.vibra(8);if(colora()){document.querySelector('#dock [data-dock="miei"]').click();return}
    if(!document.querySelector('[data-page="miei"]').hidden&&!q("#idock"))apriDa(piu.getBoundingClientRect(),dalDock);else dalDock()});

  /* il menu esce dal +, resta dov'e' il dito, e richiudendosi torna +. Le due scelte sono quelle di sempre */
  const chiedi=Casa.aggiungi;let bo=null;
  function menu(){if(bo)return;const v=el('<div id="bov"></div>'),b=el(`<div id="bo" tabindex="-1" role="menu" aria-label="Cosa aggiungi?"><div>
      <button type="button" role="menuitem" data-v="t"><i style="--c:var(--red)">${ic('<rect x="3" y="7.500" width="18" height="12" rx="3.500"/><path d="M9 7.500V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.500"/>')}</i><span><b>Turni</b><small>Colori i giorni sul mese</small></span></button>
      <button type="button" role="menuitem" data-v="i"><i style="--c:var(--vio)">${ic('<rect x="3" y="5" width="18" height="16" rx="4"/><path d="M3 10h18M8 3v4M16 3v4"/>')}</i><span><b>Un impegno</b><small>Orario e cosa devi fare</small></span></button></div></div>`),w=b.offsetWidth,h=b.offsetHeight;
    bo={v,b};piu.classList.add("ap");v.addEventListener("click",()=>chiudi());
    /* cresce dal centro del +, che intanto si allarga e sfuma (ios.css) */
    b.style.transformOrigin=`${w-31}px ${h-31}px`;A(b,[{transform:"scale(.3)"},{transform:"none"}],VETRO);A(b,[{opacity:0},{opacity:1}],{duration:110,easing:"ease-out"});
    tutti("button",b).forEach((x,i)=>A(x,[{opacity:0,filter:"blur(10px)",transform:"translate(26px,14px) scale(.8)"},{opacity:1,filter:"blur(0px)",transform:"none"}],VETRO,{delay:60+(1-i)*35}));
    b.addEventListener("click",e=>{const t=e.target.closest("[data-v]");if(!t)return;M.vibra(8);const r=b.getBoundingClientRect(),vai=()=>{chiedi();const s=document.getElementById("ish"),o=s&&s.querySelector(`[data-v="${t.dataset.v}"]`);if(s){s.style.display="none";document.getElementById("ishbk").style.display="none";if(o)o.click()}};
      if(t.dataset.v==="t"){tutti("button",b).forEach(x=>A(x,[{opacity:1},{opacity:0,filter:"blur(8px)"}],{duration:160,fill:"forwards"}));apriDa(r,vai);setTimeout(()=>chiudi(true),200)}else{chiudi();vai()}});
    b.focus({preventScroll:true})}
  function chiudi(subito){if(!bo)return;const {v,b}=bo;bo=null;v.remove();piu.classList.remove("ap");if(subito||RED.matches){b.remove();return}
    b.style.pointerEvents="none";tutti("button",b).forEach(x=>A(x,[{opacity:1,filter:"blur(0px)"},{opacity:0,filter:"blur(8px)"}],{duration:130,fill:"forwards"}));
    A(b,[{opacity:1},{opacity:0}],{duration:130,delay:60,easing:"ease-in",fill:"both"});M.poi(A(b,[{transform:"none"},{transform:"scale(.3)"}],{duration:240,easing:"cubic-bezier(.3,0,.1,1)",fill:"forwards"}),()=>b.remove())}
  Casa.aggiungi=()=>innerWidth<1000?menu():chiedi();
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&bo){e.stopPropagation();chiudi();piu.focus()}},true);

  /* ---------- 3. la barra che si fa piccola ---------- */
  let y0=scrollY,somma=0,piccola=false;
  function fai(si){/* durante la guida la barra resta intera: ci sono punti da toccare */if(document.getElementById("co"))si=false;if(si===piccola)return;piccola=si;const d=dock();if(si){const a=d.querySelector('button[aria-current="true"]:not([data-dock="add"],[data-iv="add"])')||d.querySelector("button");const s=mini.querySelector(":scope>svg"),n=a.querySelector("svg").cloneNode(true);/* si cambia solo il disegno: sotto c'e' il vetro */s?s.replaceWith(n):mini.append(n)}
    H.classList.toggle("vv-mini",si);mini.tabIndex=si?0:-1}
  addEventListener("scroll",()=>{const y=scrollY,d=y-y0;y0=y;if(Math.abs(d)>400)return;somma=d*somma<0?d:somma+d;if(y<60||somma<-26)fai(false);else if(somma>34&&y>110&&innerHeight+y<H.scrollHeight-30)fai(true)},{passive:true});
  mini.addEventListener("click",()=>{M.vibra(6);somma=0;fai(false)});
  tutti("main>.page").forEach(p=>new MutationObserver(()=>{if(!p.hidden){somma=0;fai(false)}}).observe(p,{attributes:true,attributeFilter:["hidden"]}));

  /* ---------- 4. scorri un impegno ---------- */
  let ap=null;
  function posa(s,x,mo){s.x=x;s.c.style.transform=x?`translateX(${x}px)`:"";const p=Math.min(1,-x/136),lungo=-x>210;s.w.style.setProperty("--p",Math.max(0,p));
    if(lungo!==s.l){s.l=lungo;s.w.classList.toggle("lungo",lungo);if(mo)M.vibra(10)}s.w.style.setProperty("--w",Math.max(136,-x-8)+"px");s.c.classList.toggle("vv-sp",x<-1)}
  function torna(s,a,poi){const da=s.x;posa(s,a);const o=A(s.c,[{transform:`translateX(${da}px)`},{transform:`translateX(${a}px)`}],VETRO,{fill:"none"});s.w.classList.add("va");M.poi(o,()=>{s.w.classList.remove("va");if(poi)poi()});if(!a){if(ap===s)ap=null;s.w.style.setProperty("--p",0);setTimeout(()=>{if(ap!==s&&!s.x)s.w.remove()},420)}else ap=s}
  function fatto(s){const b=s.c.querySelector(".n-ck");torna(s,0);setTimeout(()=>{/* il gesto ha zittito il prossimo clic: qui il clic e' voluto */document.dispatchEvent(new PointerEvent("pointerdown",{isPrimary:false}));b.click()},170)}
  Casa.gesti.unshift((e,t)=>{const c=t.closest("#nog .o-el>.n-bx,#nun .s-gi>.u-r.mio");if(t.closest(".vv-sw"))return false;if(ap&&(!c||ap.c!==c))torna(ap,0);
    if(!c||!vero(c)||!c.querySelector(".n-ck")||t.closest(".n-nt:focus"))return null;
    let s=ap&&ap.c===c?ap:null;const x0=s?s.x:0;let no=false;
    const o={muovi(dx,dy){if(no)return;if(!o.on){if(Math.abs(dy)>9&&Math.abs(dy)>Math.abs(dx)){no=true;return}if(Math.abs(dx)<8)return;if(dx>0&&!x0){no=true;return}o.on=true;lascia();
          if(!s){const f=c.classList.contains("ok"),w=el(`<div class="vv-sw" style="top:${c.offsetTop}px;height:${c.offsetHeight}px;--d:${Math.min(60,c.offsetHeight-8)}px"><button type="button" data-a="m" aria-label="Modifica">${ic('<path d="M4 20l1-4.500L16.500 4a2.100 2.100 0 0 1 3 0l.5.5a2.100 2.100 0 0 1 0 3L8.500 19z"/>')}</button><button type="button" data-a="f" aria-label="Fatto">${ic(f?X:OK)}</button></div>`,c.parentNode);s={c,w,x:0,l:false};
            w.addEventListener("click",z=>{const b=z.target.closest("button");if(!b)return;M.vibra(8);if(b.dataset.a==="f")fatto(s);else{torna(s,0);c.querySelector(".o-ap,.u-ap").click()}})}}
        const v=x0+dx;posa(s,v>0?v*.2:v<-270?-270+(v+270)*.3:v,true)},
      fine(via){if(!o.on||!s)return;const v=o.vx||0;if(!via&&s.l)fatto(s);else torna(s,!via&&(s.x<-68&&v<250||v<-450)?-136:0)}};return o});

  /* ---------- 5. i fogli hanno la X ---------- */
  new MutationObserver(()=>{if(piccola&&document.getElementById("co"))fai(false);["ish","ush"].forEach(id=>{const s=document.getElementById(id);if(!s||s.__x)return;s.__x=1;if(s.classList.contains("iform"))return;
    const m=()=>{if(s.querySelector(":scope>.vx"))return;const b=el(`<button type="button" class="vx" aria-label="Chiudi">${ic(X)}</button>`,s);b.addEventListener("click",e=>{e.stopPropagation();M.vibra(6);const k=document.getElementById(id+"bk");if(k)k.click()})};m();new MutationObserver(m).observe(s,{childList:true})})}).observe(document.body,{childList:true});

  /* ---------- 6. la conferma ---------- */
  let cp=null;
  function capsula(t,d){if(cp)cp.remove();const c=cp=el(`<div id="cap" role="status"><i>${ic(OK.replace("<path","<path pathLength='1'"))}</i><span></span></div>`);c.lastChild.textContent=t;
    A(c,[{transform:"translate(-50%,-40px) scale(.6)"},{transform:"translate(-50%,0px) scale(1)"}],VETRO);A(c,[{opacity:0},{opacity:1}],{duration:160,easing:"ease-out"});
    A(c.lastChild,[{opacity:0,transform:"translateX(-10px)"},{opacity:1,transform:"none"}],VETRO,{delay:110});A(c.querySelector("path"),[{strokeDasharray:"1 1.2",strokeDashoffset:1.05},{strokeDasharray:"1 1.2",strokeDashoffset:0}],{duration:360,delay:260,easing:"ease-out"});M.vibra(12);
    setTimeout(()=>{const f=()=>{c.remove();if(cp===c)cp=null};M.poi(A(c,[{opacity:1,transform:"translate(-50%,0px) scale(1)"},{opacity:0,transform:"translate(-50%,-30px) scale(.8)"}],{duration:280,easing:"ease-in",fill:"forwards"}),f)},d||2300)}
  window.__okDone=(h,done)=>{const s=h.querySelector(".sr");capsula(s?s.textContent:"Salvato");setTimeout(done,240)};

  /* i giorni prendono colore con calma, uno dopo l'altro; appena salvati si fanno riconoscere nella settimana e nel mese */
  const colorati=new WeakMap();let n=0,tn=0;
  new MutationObserver(L=>{const S=new Set();L.forEach(m=>{const b=m.target;if(b.classList&&b.classList.contains("wd")&&!b.closest(".wghost"))S.add(b)});
    S.forEach(b=>{const c=b.classList.contains("fv")?b.style.getPropertyValue("--fc"):"",era=colorati.get(b)||"";if(c===era)return;colorati.set(b,c);if(!c||!vero(b))return;clearTimeout(tn);tn=setTimeout(()=>{n=0},70);
      A(b,[{scale:".86"},{scale:"1"}],VETRO,{delay:n++*24})})}).observe(add,{subtree:true,attributes:true,attributeFilter:["class","style"]});
  add.addEventListener("click",e=>{if(!e.target.closest("#anext,#aonly")||RED.matches)return;const K=new Set(tutti("#wcalbox .wd.fv",add).map(b=>b.dataset.wd)),t0=Date.now();
    (function cerca(){if(Date.now()-t0>30000||!K.size)return;setTimeout(cerca,240);if(colora())return;const L=[...K].map(k=>[k,q(`[data-ng="${k}"] .n-p7,#grid [data-k="${k}"]`)]).filter(x=>x[1]);L.forEach(x=>K.delete(x[0]));
      setTimeout(()=>L.forEach(([,g],i)=>setTimeout(()=>A(g,[{scale:"1"},{scale:"1.1",offset:.3,easing:VETRO.e},{scale:"1"}],{duration:620,fill:"none"}),i*60)),420)})()},true);

  /* tutto fatto: l'anello del resoconto si chiude e diventa una spunta */
  let tA=0,prima=true;const anello=()=>{const g=q("#narr .n-ring");if(!g)return;const m=/^(\d+) di (\d+)/.exec(g.getAttribute("aria-label")||""),pieno=!!m&&m[1]===m[2];if(pieno===g.classList.contains("pieno"))return;g.classList.toggle("pieno",pieno);tutti(".vv-ok",g).forEach(x=>x.remove());if(!pieno)return;
    g.insertAdjacentHTML("beforeend",'<svg class="vv-ok" viewBox="0 0 24 24"><path pathLength="1" d="M4.500 12.800l4.900 4.900L19.500 7"/></svg>');if(!prima)A(g.lastElementChild.firstChild,[{strokeDasharray:"1 1.2",strokeDashoffset:1.05},{strokeDasharray:"1 1.2",strokeDashoffset:0}],{duration:420,delay:260,easing:"ease-out"})};
  new MutationObserver(()=>{clearTimeout(tA);tA=setTimeout(()=>{anello();prima=false},60)}).observe(document.getElementById("narr"),{subtree:true,attributes:true,attributeFilter:["aria-label"],childList:true});

  /* mette via tutto quello che e' rimasto aperto: lo usa la guida */
  return {A,PIANO,chiudi(){chiudi();if(ap)torna(ap,0)}};
})();
