/* vetro liquido rosso: goccia che scivola tra le scelte con effetto lente, lente sulla settimana, tasto Indietro */
(function(){
  var RED=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  var add=document.getElementById("addpage");

  /* ---------- goccia di vetro nei gruppi di scelta (giorni, pause, luoghi) ---------- */
  var GROUPS=".wgrid:not(.mese),.wchips,.wprow,.wmode";
  var ST=new WeakMap();
  function items(g){return [].filter.call(g.children,function(c){return !c.classList.contains("lgl")})}
  function draw(g,S){
    var el=S.el;if(g.classList.contains("wmode")){var mx=g.clientWidth-4;if(S.L<4){S.L=4;if(S.vL<0)S.vL=0}if(S.R>mx){S.R=mx;if(S.vR>0)S.vR=0}if(S.R-S.L<20)S.R=S.L+20}var w=Math.max(0,S.R-S.L),base=S.tR-S.tL||1,st=Math.max(0,w/base-1),sp=Math.abs(S.vL)+Math.abs(S.vR);
    el.style.transform="translateX("+S.L.toFixed(2)+"px)";el.style.width=w.toFixed(2)+"px";
    el.style.top=S.top+"px";el.style.height=S.h+"px";
    var sy=1-Math.min(.14,st*.32+sp*.00018);el.style.scale="1 "+sy.toFixed(3);
    el.style.borderRadius=(S.rad+Math.min(10,st*24))+"px";
    /* lente: cio' che sta sotto il vetro si ingrandisce un poco */
    S.items.forEach(function(c){
      var a=c.offsetLeft,b=a+c.offsetWidth,ov=Math.max(0,Math.min(b,S.R)-Math.max(a,S.L))/(c.offsetWidth||1);
      var v=ov>.01?"scale("+(1+.04*ov).toFixed(3)+")":"";
      if(c.__lz!==v){c.__lz=v;c.style.transform=v}
    });
  }
  function glide(g,snap){
    var on=g.querySelector(":scope > .on");var S=ST.get(g);
    if(!on){if(S&&S.el){S.el.style.opacity="0"}return}
    if(!S||!S.el||S.el.parentNode!==g){
      var el=document.createElement("span");el.className="lgl";el.setAttribute("aria-hidden","true");g.insertBefore(el,g.firstChild);
      S={el:el,L:0,R:0,vL:0,vR:0,tL:0,tR:0,raf:0,t:0};ST.set(g,S);snap=true;
    }
    S.items=items(g);S.el.style.opacity="1";
    var wm=g.classList.contains("wmode"),px=wm?0:on.offsetWidth*.02+3,py=wm?0:on.offsetHeight*.02+3;S.tL=on.offsetLeft-px;S.tR=on.offsetLeft+on.offsetWidth+px;S.top=on.offsetTop-py;S.h=on.offsetHeight+2*py;
    S.rad=(parseFloat(getComputedStyle(on).borderTopLeftRadius)||14)+3;
    if(snap||RED){if(S.raf)cancelAnimationFrame(S.raf);S.raf=0;S.L=S.tL;S.R=S.tR;S.vL=S.vR=0;draw(g,S);return}
    if(S.raf)return;S.t=0;
    (function step(now){
      var dt=Math.min(.032,S.t?(now-S.t)/1000:.016);S.t=now;
      var right=S.tR>=S.R,kL=right?140:520,zL=right?.8:.42,kR=right?520:140,zR=right?.42:.8,n=Math.max(1,Math.ceil(dt/.004)),h=dt/n;
      for(var i=0;i<n;i++){
        S.vL+=(-kL*(S.L-S.tL)-2*Math.sqrt(kL)*zL*S.vL)*h;S.L+=S.vL*h;
        S.vR+=(-kR*(S.R-S.tR)-2*Math.sqrt(kR)*zR*S.vR)*h;S.R+=S.vR*h;
      }
      draw(g,S);
      if(Math.abs(S.L-S.tL)>.08||Math.abs(S.R-S.tR)>.08||Math.abs(S.vL)>.4||Math.abs(S.vR)>.4)S.raf=requestAnimationFrame(step);
      else{S.L=S.tL;S.R=S.tR;S.vL=S.vR=0;S.raf=0;draw(g,S)}
    })(performance.now());
  }
  function glideAll(snap){if(!add)return;add.querySelectorAll(GROUPS).forEach(function(g){glide(g,snap)})}
  window.__lglSnap=function(){glideAll(true)};
  if(add){
    /* nuovo passaggio o nuova settimana: la goccia compare gia' al suo posto */
    new MutationObserver(function(list){var fresh=list.some(function(m){return [].some.call(m.addedNodes,function(n){return n.nodeType===1&&!n.classList.contains("lgl")&&(n.matches(GROUPS)||n.querySelector(GROUPS))})});if(fresh)requestAnimationFrame(function(){glideAll(true)});requestAnimationFrame(function(){backBtn();wheels()})}).observe(add.querySelector("#abody"),{childList:true,subtree:true});
    /* tocco su una scelta: la goccia scivola */
    document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("#addpage")&&e.target.closest(GROUPS))requestAnimationFrame(function(){glideAll(false)})});
    window.addEventListener("resize",function(){glideAll(true)});
  }

  /* ---------- tasto Indietro tra i passaggi ---------- */
  function backBtn(){
    if(!add)return;var f=add.querySelector("#afoot"),nx=f&&f.querySelector("#anext");if(!f)return;
    var step=add.querySelectorAll(".adots i.done").length,ok=!add.classList.contains("okmode")&&nx&&!/Torna/.test(nx.textContent),has=f.querySelector("[data-aback]");
    if(ok&&step>0){if(!has){var b=document.createElement("button");b.type="button";b.className="btn ghost";b.setAttribute("data-aback","");b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>Indietro';f.insertBefore(b,nx)}f.classList.add("hasback")}
    else{if(has)has.remove();f.classList.remove("hasback")}
  }
  if(add){new MutationObserver(function(){backBtn()}).observe(add.querySelector("#afoot"),{childList:true});backBtn()}

  /* ---------- ruote dell'orario: il numero sotto la lente si ingrandisce ---------- */
  function wheels(){if(!add)return;add.querySelectorAll(".wheel").forEach(function(w){w.classList.add("lens")})}

  /* ---------- settimana: lente sotto la barra di vetro, e la barra si stringe mentre si allunga ---------- */
  function lensRows(bar){
    var box=bar.parentNode;if(!box)return;
    var t=bar.__T||0,h=parseFloat(bar.style.height)||bar.offsetHeight,m=/translateY\(([-\d.]+)px\)/.exec(bar.style.transform||"");if(m)t=parseFloat(m[1]);
    /* posizioni delle righe lette una volta sola, non a ogni fotogramma */
    var C=box.__rc;
    if(!C||C.n!==box.children.length||!C.rows.length||!C.rows[0].isConnected||C.rows[0].parentNode!==box||!C.rows[0].offsetHeight){
      var rr=[].filter.call(box.children,function(c){return c!==bar&&(c.classList.contains("wrow")||c.classList.contains("tl"))});
      C=box.__rc={n:box.children.length,rows:rr,pos:rr.map(function(r){return [r.offsetTop,r.offsetHeight]})};
    }
    /* a riposo la barra e' alta come la sua riga: i giorni di festa hanno righe piu' alte */
    var rows=C.rows,mid=t+h/2,q=C.pos.filter(function(p){return mid>=p[0]&&mid<=p[0]+p[1]})[0]||C.pos[0],rh=q?q[1]:h||1,st=Math.max(0,h/rh-1);
    box.style.setProperty("--sq",(1-Math.min(.05,st*.06)).toFixed(3));
    rows.forEach(function(r,i){
      var a=C.pos[i][0],b=a+C.pos[i][1],ov=Math.max(0,Math.min(b,t+h)-Math.max(a,t))/(C.pos[i][1]||1);
      var tg=r.querySelector(".chip")||r,v=ov>.01?"scale("+(1+(tg===r?0:.035)*ov).toFixed(4)+")":"";
      if(tg.__lz!==v){tg.__lz=v;tg.style.transform=v}
    });
  }
  var mo=new MutationObserver(function(list){list.forEach(function(m){if(m.target.classList&&m.target.classList.contains("selbar"))lensRows(m.target)})});
  function watchBars(){document.querySelectorAll(".selbar").forEach(function(b){if(!b.__w){b.__w=1;mo.observe(b,{attributes:true,attributeFilter:["style"]});lensRows(b)}})}
  new MutationObserver(watchBars).observe(document.querySelector("main")||document.body,{childList:true,subtree:true});
  watchBars();

  /* ---------- vetro stile iOS (menu Rimuovi e barra in basso) ----------
     sotto c'e' una copia nitida della pagina che scorre con lei; ai bordi la copia e' riflessa e schiacciata,
     come fa il vetro curvo quando piega la luce. Niente filtri SVG: un pezzo unico, fluido anche su iPhone. */
  var MAIN=document.querySelector("main");
  function pageCopy(){
    var c=MAIN.cloneNode(true),o=MAIN.children,k=c.children;
    for(var i=o.length-1;i>=0;i--){if(o[i].classList.contains("dock")||getComputedStyle(o[i]).display==="none")k[i].remove()}
    c.querySelectorAll(".dock,#lpm,#lpbk").forEach(function(n){n.remove()});
    c.querySelectorAll("input,select,textarea,button,a").forEach(function(n){n.setAttribute("tabindex","-1");n.removeAttribute("name")});
    c.setAttribute("aria-hidden","true");c.setAttribute("inert","");return c}
  var SIDES=[["gl-c",""],["gl-t","t"],["gl-b","b"],["gl-l","l"],["gl-r","r"]];
  /* live: il centro del vetro e' la pagina vera vista attraverso (si muove con lei, in tempo reale);
     le copie servono solo ai bordi, dove la luce si piega: mentre la pagina cambia spariscono un attimo
     e tornano appena la pagina e' ferma, gia' aggiornate */
  function Glass(w,live){
    if(live)w.classList.add("live");
    var boxes=SIDES.map(function(s){var b=document.createElement("div");b.className="gl "+s[0];w.appendChild(b);return b}),C=[],first=live?1:0;
    /* sul computer c'e' il menu a sinistra e la barra non si vede: niente copie della pagina */
    function off(){return live&&!w.getClientRects().length}
    function build(){
      if(off())return;
      var base=pageCopy(),q=MAIN.getBoundingClientRect(),css="position:absolute;margin:0;pointer-events:none;animation:none;transition:none;width:"+q.width+"px;height:"+q.height+"px",gen=(w.__gen=(w.__gen||0)+1);
      /* prima il pezzo centrale, poi i bordi uno per volta nei momenti liberi: nessun fotogramma lungo */
      function put(i){var c=i>first?base.cloneNode(true):base;c.style.cssText=css;boxes[i].replaceChildren(c);C[i]=c}
      function fresh(){if(w.__gen===gen)w.classList.remove("stale")}
      if(!C.length){C=[];for(var j=first;j<boxes.length;j++)put(j);sync();fresh();return}
      put(first);sync();var i=first+1,ric2=window.requestIdleCallback||function(f){return setTimeout(f,16)};
      (function nxt(){if(w.__gen!==gen)return;if(i>=boxes.length){fresh();return}ric2(function(){if(w.__gen!==gen)return;put(i++);sync();nxt()},{timeout:live?120:500})})();
    }
    function sync(){
      if(!C.length||!w.isConnected)return;
      var q=MAIN.getBoundingClientRect(),k=w.getBoundingClientRect(),cx=k.left+k.width/2-q.left,cy=k.top+k.height/2-q.top;
      C.forEach(function(c,i){
        c.style.left=(q.left-k.left)+"px";c.style.top=(q.top-k.top)+"px";
        var s=SIDES[i][1],o,t;
        if(s==="t"){o=cx+"px "+(k.top-q.top)+"px";t="scale(1.02,-.5)"}
        else if(s==="b"){o=cx+"px "+(k.bottom-q.top)+"px";t="scale(1.02,-.5)"}
        else if(s==="l"){o=(k.left-q.left)+"px "+cy+"px";t="scale(-.5,1.02)"}
        else if(s==="r"){o=(k.right-q.left)+"px "+cy+"px";t="scale(-.5,1.02)"}
        else{o=cx+"px "+cy+"px";t="scale(1.03)"}
        c.style.transformOrigin=o;c.style.transform=t;
      });
    }
    /* la copia si rifa' solo a pagina ferma: mai durante uno swipe o un'animazione */
    var rb=0,ric=window.requestIdleCallback||function(f){return setTimeout(f,1)};
    function busy(){if(window.__touching)return true;try{return document.getAnimations().some(function(a){return a.playState==="running"&&!(a.effect&&a.effect.target&&a.effect.target.closest&&a.effect.target.closest(".dock,.gl"))&&!(a.effect&&a.effect.getTiming&&a.effect.getTiming().iterations===Infinity)})}catch(e){return false}}
    function later(){if(off())return;if(live){w.__gen=(w.__gen||0)+1;w.classList.add("stale")}
      clearTimeout(rb);rb=setTimeout(function tryB(){if(!w.isConnected)return;if(busy()){rb=setTimeout(tryB,live?110:250);return}ric(function(){if(w.isConnected)build()},{timeout:live?250:800})},live?130:450)}
    var mo=new MutationObserver(function(list){
      if(!w.isConnected){mo.disconnect();return}
      for(var j=0;j<list.length;j++){var t=list[j].target;if(t.nodeType!==1)t=t.parentNode;if(t&&t.closest&&t.closest(".dock,.gl"))continue;later();return}
    });
    /* il vetro live si accorge di ogni cambio (anche di schermata, come Settimana e Mese); quello del menu solo dei grandi cambi */
    mo.observe(MAIN,live?{childList:true,subtree:true,attributes:true,characterData:true}:{childList:true,subtree:true,attributes:true,characterData:true,attributeFilter:["class","hidden"]});
    function onScroll(){if(!w.isConnected){window.removeEventListener("scroll",onScroll);return}sync()}
    window.addEventListener("scroll",onScroll,{passive:true});
    window.addEventListener("resize",function(){sync();later()});
    build();
    return {sync:sync,build:build};
  }
  if(MAIN){
    /* menu Rimuovi */
    new MutationObserver(function(l){l.forEach(function(x){[].forEach.call(x.addedNodes,function(n){
      if(n.id!=="lpm"||n.__lens)return;n.__lens=1;
      var w=document.createElement("div");w.className="lpl glass";w.setAttribute("aria-hidden","true");n.insertBefore(w,n.firstChild);n.classList.add("haslens");
      requestAnimationFrame(function(){if(n.isConnected)Glass(w)});
    })})}).observe(document.body,{childList:true});
    /* barra in basso */
    var dock=document.querySelector(".dock");
    if(dock){
      var dw=document.createElement("div");dw.className="dlens glass";dw.setAttribute("aria-hidden","true");document.body.appendChild(dw);dock.classList.add("haslens");
      dw.style.height=dock.offsetHeight+"px";Glass(dw,true);
    }
  }
})();
/* conferma "Fatto" stile Face ID: il cerchio si disegna, fa un piccolo pop, poi la spunta e la scritta */
window.__okDone=function(host,done){
  var RED=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches,sr=host.querySelector(".sr"),lbl=sr?sr.textContent:"Turno salvato",ended=false,raf=0;
  host.insertAdjacentHTML("afterbegin",'<div class="fid" aria-hidden="true"><div class="fid-w"><i class="fid-p" style="opacity:0"></i><i class="fid-p fid-p2" style="opacity:0"></i><div class="fid-b"><svg viewBox="0 0 120 120"><defs><linearGradient id="fidG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFC08A" stop-opacity=".95"/><stop offset=".5" stop-color="#FF8D28" stop-opacity=".45"/><stop offset="1" stop-color="#FFA048" stop-opacity=".85"/></linearGradient></defs><circle class="fid-r" style="opacity:0" cx="60" cy="60" r="50" pathLength="100"/><circle class="fid-rh" style="opacity:0" cx="60" cy="60" r="48" pathLength="100"/><circle class="fid-rl" style="opacity:0" cx="60" cy="60" r="52" pathLength="100"/><path class="fid-c" style="opacity:0" d="M39 62l15 15 28-31" pathLength="100"/></svg></div></div><p class="fid-t">Fatto</p><p class="fid-s"></p></div>');
  var f=host.firstChild,b=f.querySelector(".fid-b"),r=f.querySelector(".fid-r"),c=f.querySelector(".fid-c"),RH=[].slice.call(f.querySelectorAll(".fid-rh,.fid-rl")),tl=f.querySelector(".fid-t"),sb=f.querySelector(".fid-s"),P=f.querySelectorAll(".fid-p");sb.textContent=lbl;
  function end(){if(ended)return;ended=true;var t0=performance.now();cancelAnimationFrame(raf);
    (function out(now){var u=Math.min(1,(now-t0)/280),e=u*u*(3-2*u);f.style.opacity=(1-e).toFixed(3);f.style.transform="scale("+(1-.06*e).toFixed(4)+")";if(u<1)requestAnimationFrame(out);else done()})(t0)}
  host.addEventListener("click",end);
  if(RED){RH.forEach(function(x){x.style.opacity=1;x.style.strokeDashoffset=0});r.style.opacity=1;c.style.opacity=1;r.style.strokeDashoffset=0;c.style.strokeDashoffset=0;setTimeout(end,1300);return}
  /* molla smorzata (massa 1): x(t) da 0 a 1 */
  function spring(k,z,x){if(x<=0)return 0;var w=Math.sqrt(k),d=z*w;if(z<1){var wd=w*Math.sqrt(1-z*z);return 1-Math.exp(-d*x)*(Math.cos(wd*x)+d/wd*Math.sin(wd*x))}return 1-Math.exp(-w*x)*(1+w*x)}
  function ease(u){u=u<0?0:u>1?1:u;return 1-Math.pow(1-u,4)}
  function seg(t,a,d){return ease((t-a)/d)}
  var t0=0,buzz=false;
  (function frame(now){
    if(ended)return;if(!t0)t0=now;var t=(now-t0)/1000;
    var sc=spring(170,.52,t),pop=t>.78?Math.exp(-7*(t-.78))*Math.sin(16*(t-.78))*.07:0,breath=t>1.3?.012*Math.sin((t-1.3)*4.2):0;
    b.style.opacity=Math.min(1,t/.18).toFixed(3);
    b.style.transform="scale("+(.55+.45*sc+pop+breath).toFixed(4)+")";
    var rd=seg(t,.12,.72),cd=seg(t,.74,.42);
    r.style.opacity=rd>.004?1:0;c.style.opacity=cd>.004?1:0;
    r.style.strokeDashoffset=(100*(1-rd)).toFixed(2);RH.forEach(function(x){x.style.opacity=r.style.opacity;x.style.strokeDashoffset=r.style.strokeDashoffset});
    c.style.strokeDashoffset=(100*(1-cd)).toFixed(2);
    c.style.transform="scale("+(1+(t>.95?Math.exp(-8*(t-.95))*Math.sin(14*(t-.95))*.08:0)).toFixed(4)+")";
    P.forEach(function(p,i){var st=.78+i*.16,u=(t-st)/.9;if(u<0||u>1){p.style.opacity=0;return}p.style.opacity=((1-u)*.55).toFixed(3);p.style.transform="scale("+(1+.55*ease(u)).toFixed(4)+")"});
    var tt=spring(140,.7,t-.95),ts=spring(140,.75,t-1.05);
    tl.style.opacity=Math.min(1,Math.max(0,(t-.95)/.3)).toFixed(3);tl.style.transform="translateY("+(14*(1-tt)).toFixed(2)+"px)";
    sb.style.opacity=Math.min(1,Math.max(0,(t-1.05)/.3)).toFixed(3);sb.style.transform="translateY("+(12*(1-ts)).toFixed(2)+"px)";
    if(!buzz&&t>.8){buzz=true;if(navigator.vibrate)try{navigator.vibrate([12,60,18])}catch(e){}}
    if(t>1.7){end();return}
    raf=requestAnimationFrame(frame);
  })(performance.now());
  setTimeout(end,2300);
};
