/* barre in basso stile iOS 26 (Turni e Impegni), rifatte sui fotogrammi del video dell'Orologio:
   - la barra e' vetro: lascia vedere la pagina che scorre dietro e la piega ai bordi (il vetro e' .dlens, sotto);
   - a riposo la voce scelta sta in una capsula piu' scura, piena, alta quasi quanto la barra;
   - al tocco la barra si gonfia appena e si schiarisce, poi torna giu' con un piccolo rimbalzo;
   - la capsula si solleva in una lente di vetro chiaro, piu' larga, che ingrandisce quello che ha sotto
     e lo colora di arancione; ai bordi l'immagine si stira e si scompone in un filo d'iride;
     la lente scivola sulla voce nuova, resta su un attimo e si riappoggia tornando capsula scura. */
(function(){
  var RED=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* misure dal video: voci ingrandite del 17%, lente larga 1,32 volte la voce e alta quanto la barra,
     barra che si gonfia del 3%; corsa circa 150 ms, sosta 45 ms, appoggio circa 170 ms */
  var MAG=.17,GX=.32,GY=.085,BUL=.032,ET=10,EX=14,INS=2;
  function n2(v){return v.toFixed(2)}
  function T(x,y,sx,sy){return "translate("+n2(x)+"px,"+n2(y)+"px) scale("+sx.toFixed(4)+","+sy.toFixed(4)+")"}
  function lim(v,a,b){return Math.max(a,Math.min(b,v))}
  /* il vetro sotto si riallinea alla pagina quando la barra torna alla sua misura */
  function resync(){try{window.dispatchEvent(new Event("scroll"))}catch(e){}}
  function setup(bar){
    if(!bar||bar.__tb)return;bar.__tb=1;bar.classList.add("tbar");
    [].forEach.call(bar.querySelectorAll(":scope>.tcap,:scope>.tlens,:scope>.tglow"),function(n){n.remove()});
    var glow=document.createElement("span");glow.className="tglow";glow.setAttribute("aria-hidden","true");
    var cap=document.createElement("span");cap.className="tcap";cap.setAttribute("aria-hidden","true");
    bar.insertBefore(cap,bar.firstChild);bar.insertBefore(glow,bar.firstChild);
    /* la lente ha sempre la misura di quando e' sollevata: si muove, si allarga e si stringe solo con transform e opacity, che il telefono porta avanti da solo.
       .tlo e' il fondo con le ombre, .tlk taglia tondo, .tlq sono i quattro bordi (il filo d'iride e' in v20.css, disegnato una volta sola), .tlr il riflesso sul bordo.
       Ogni pezzo ha gia' un livello suo (will-change, in v20.css): se no Safari glielo fa al momento, e per i primi fotogrammi i pezzi non vanno insieme */
    var L=document.createElement("span");L.className="tlens";L.setAttribute("aria-hidden","true");
    L.innerHTML='<i class="tlo"></i><span class="tlk"><span class="tlw tlc"><span class="tlw tlh"><span class="tlz"></span></span></span><span class="tlw tlq">'
      +'<span class="tlw tlb-t"><span class="tlw tlh"><span class="tlz"></span></span></span>'
      +'<span class="tlw tlb-b"><span class="tlw tlh"><span class="tlz"></span></span></span>'
      +'<span class="tlw tlb-l"><span class="tlz"></span></span>'
      +'<span class="tlw tlb-r"><span class="tlz"></span></span></span></span><i class="tlr"></i>';
    bar.appendChild(L);
    var Z=[].slice.call(L.querySelectorAll(".tlz")),FO=L.querySelector(".tlo"),BD=L.querySelector(".tlq"),RIM=L.querySelector(".tlr");
    /* x e w: dove sta la voce sotto alla lente e quanto e' larga; l: quanto e' sollevata (0, 1); b: quanto e' gonfia la barra. Con t davanti dove vanno, con v la velocita' */
    var S={x:0,w:0,tx:0,tw:0,v:0,vw:0,l:0,tl:0,b:1,tb:1,vb:0,drag:false,press:false,fino:0,hold:0},ok=false,raf=0,tp=0,F=null,t0=0,vive=[],pt=0;
    var BT=[],BW=[],G=[],key="",W=0,Hh=58,LW=1,LH=1,CW=1,dl=null;
    /* icona e scritta stanno in un involucro che non prende i tocchi: si possono nascondere sotto la lente
       senza togliere il tocco al tasto */
    function wrap(b){var w=b.querySelector(":scope>.tbi");if(w)return w;w=document.createElement("span");w.className="tbi";
      while(b.firstChild)w.appendChild(b.firstChild);b.appendChild(w);return w}
    function cur(){return bar.querySelector(':scope>button[aria-current="true"]')}
    function geo(b){var i=BT.indexOf(b);if(i<0){measure();i=BT.indexOf(b)}return i<0?{l:b.offsetLeft,w:b.offsetWidth}:G[i]}
    function isAction(b){return !!(b&&b.dataset&&b.dataset.iv==="add")}
    /* misure lette qui (al tocco, al cambio voce), mai a ogni fotogramma; dentro la lente c'e' una copia delle voci */
    function measure(){
      BT=[].filter.call(bar.querySelectorAll(":scope>button"),function(b){return b.offsetWidth>0});BW=BT.map(wrap);
      W=bar.clientWidth;var H=bar.clientHeight;Hh=Math.max(20,H-2*INS);dl=document.querySelector(".dlens");
      var N=BT.map(function(b){return {l:b.offsetLeft,t:b.offsetTop,w:b.offsetWidth,h:b.offsetHeight}});
      var k=W+"x"+H+"|"+BT.map(function(b,i){var g=N[i];return g.l+","+g.t+","+g.w+","+g.h+":"+b.textContent}).join(";");
      if(k===key)return;key=k;G=N;
      /* mezza larghezza di quello che si legge in ogni voce */
      G.forEach(function(g,i){var a=1e9,z=0;[].forEach.call(BW[i].children,function(c){var l=c.offsetLeft===undefined?g.w/2-12:c.offsetLeft,w=c.offsetWidth||24;a=Math.min(a,l);z=Math.max(z,l+w)});g.m=lim((z-a)/2,12,g.w/2)});
      var w=Math.max.apply(null,G.map(function(g){return g.w}));CW=w;LW=w*(1+GX);LH=Hh*(1+GY);L.style.width=n2(LW)+"px";L.style.height=n2(LH)+"px";cap.style.width=n2(w)+"px";cap.style.height=n2(Hh)+"px";
      var html=BT.map(function(b,i){var g=G[i];return '<span class="tli" style="left:'+g.l+'px;top:'+g.t+'px;width:'+g.w+'px;height:'+g.h+'px">'+BW[i].innerHTML+'</span>'}).join("");
      Z.forEach(function(z){z.style.width=W+"px";z.style.height=H+"px";z.innerHTML=html});
    }
    /* com'e' fatto un istante: per ogni pezzo, lo stile che ha. Serve uguale al dito, un fotogramma alla volta, e alle corse, tutte insieme */
    function quadro(s){
      var l=s.l,e=l<=0?0:l>=1?1:l*l*(3-2*l),su=e>.004,sp=Math.min(1,Math.abs(s.v)/1600),cx=s.x+s.w/2,cy=INS+Hh/2;
      var lw=s.w*(1+GX*e)+14*sp*e,lh=Hh*(1+GY*e),lx=lim(cx-lw/2,-3,Math.max(-3,W+3-lw)),ly=cy-lh/2+1.5*e,sx=lw/LW,sy=lh/LH;
      var m=1+MAG*e,k=1+1.7*e,kx=1+.9*e,ox=cx-lx,tx=ox-m*cx,ty=lh/2-m*cy;
      /* dentro alla lente: al centro tutto ingrandito intorno al suo centro; ai bordi quello che sta appena dentro viene stirato fino al bordo, come nel vetro curvo */
      var D=function(x,y,a,b){return {transform:T(x/sx,y/sy,a/sx,b/sy)}},pt=cy+(ET-lh/2)/m,pb=cy+(lh/2-ET)/m,ql=cx+(EX-ox)/m,qr=cx+(lw-EX-ox)/m,f=e.toFixed(3);
      return [{transform:T(lx,ly,lw/CW,lh/Hh),opacity:(1-e).toFixed(3)},{transform:T(lx,ly,sx,sy),opacity:su?"1":"0"},{opacity:f},{opacity:f},{opacity:f},
        D(tx,ty,m,m),D(tx,ET-m*k*pt,m,m*k),D(tx,lh-ET-m*k*pb,m,m*k),D(EX-m*kx*ql,ty,m*kx,m),D(lw-EX-m*kx*qr,ty,m*kx,m),
        /* la barra si gonfia e si schiarisce mentre la tocchi */
        {opacity:lim(Math.max((s.b-1)/BUL,.7*e),0,1).toFixed(3)},{scale:s.b.toFixed(4)},{scale:s.b.toFixed(4)}]
        /* sotto la lente le voci vere non si vedono: si vede solo la loro immagine ingrandita */
        .concat(G.map(function(g){var c=g.l+g.w/2,o=su?lim((Math.min(lx+lw-4,c+g.m)-Math.max(lx+4,c-g.m))/(2*g.m),0,1):0;return {opacity:(1-o*o*(3-2*o)).toFixed(3)}}))}
    function pezzi(){return [cap,L,FO,RIM,BD].concat(Z,[glow,bar,dl],BW)}
    function scrivi(s){var E=pezzi(),Q=quadro(s);E.forEach(function(e,i){if(e)for(var k in Q[i])e.style[k]=Q[i][k]})}
    /* ferma e pulita: resta solo la capsula scura */
    function posa(){L.style.opacity="0";bar.style.scale="";if(dl)dl.style.scale="";BW.forEach(function(b){b.style.opacity=""})}
    function basta(){vive.forEach(function(a){a.onfinish=null;a.cancel()});vive=[];F=null}
    function snap(){var c=cur();if(!c||!bar.offsetWidth)return;measure();var g=geo(c);basta();if(raf){cancelAnimationFrame(raf);raf=0}
      S={x:g.l,w:g.w,tx:g.l,tw:g.w,v:0,vw:0,l:0,tl:0,b:1,tb:1,vb:0,drag:false,press:false,fino:0,hold:0};ok=true;scrivi(S);posa()}
    function avanza(s,dt){
      var n=Math.max(1,Math.ceil(dt/.004)),hh=dt/n,k=s.drag?900:1000,z=2*Math.sqrt(k)*(s.drag?1:.95);
      /* un tocco velocissimo fa comunque gonfiare la barra e sollevare la lente, come su iPhone: il dito conta ancora per un attimo */
      if(s.fino>0&&(s.fino-=dt)<=0){s.press=false;s.tb=1}
      var upb=s.tb>1,kb=upb?1500:330,zb=2*Math.sqrt(kb)*(upb?.8:.55);
      for(var i=0;i<n;i++){
        s.v+=(-k*(s.x-s.tx)-z*s.v)*hh;s.x+=s.v*hh;
        s.vw+=(-k*(s.w-s.tw)-z*s.vw)*hh;s.w+=s.vw*hh;
        s.vb+=(-kb*(s.b-s.tb)-zb*s.vb)*hh;s.b+=s.vb*hh;
      }
      /* arrivata sulla voce, la lente resta su un attimo e poi si riappoggia */
      if(s.tl===1&&!s.drag&&!s.press){if(Math.abs(s.x-s.tx)<3&&Math.abs(s.v)<200){s.hold+=dt;if(s.hold>.045)s.tl=0}else s.hold=0}
      var tau=s.tl>s.l?.03:.075;s.l+=(s.tl-s.l)*(1-Math.exp(-dt/tau));
      if(s.drag||s.fino>0||s.tl===1&&!s.press||Math.abs(s.x-s.tx)>.1||Math.abs(s.w-s.tw)>.1||Math.abs(s.v)>.5||Math.abs(s.l-s.tl)>.003||Math.abs(s.b-s.tb)>.0003||Math.abs(s.vb)>.004)return true;
      s.x=s.tx;s.w=s.tw;s.v=s.vw=s.vb=0;s.l=s.tl;s.b=s.tb;return false}
    /* una corsa intera, calcolata subito e affidata al telefono: va avanti fluida anche mentre la pagina cambia schermata.
       Parte da S, com'e' adesso: chi la chiama prima fa ora(), poi dice che cosa cambia */
    function corsa(){
      if(raf){cancelAnimationFrame(raf);raf=0}var s=Object.assign({},S),P=[Object.assign({},s)],E=pezzi(),va=true,i;
      while(va&&P.length<150){va=avanza(s,1/60);P.push(Object.assign({},s))}
      var Q=P.map(quadro),n=Q.length-1,o={duration:n*1000/60,fill:"backwards"},prima=vive;vive=[];F=P;t0=performance.now();
      E.forEach(function(e,j){if(!e)return;var K=[],c=Q.map(function(q){return Object.values(q[j]).join()});
        for(i=0;i<=n;i++)if(!i||i===n||c[i]!==c[i-1]||c[i]!==c[i+1])K.push(Object.assign({offset:i/n},Q[i][j]));
        for(var k in Q[n][j])e.style[k]=Q[n][j][k];if(K.length===2&&c[0]===c[n])return;var a=e.animate(K,o);a.startTime=t0;vive.push(a)});
      prima.forEach(function(a){a.onfinish=null;a.cancel()});
      var fine=function(){F=null;vive=[];S=s;if(!s.l&&!s.press){posa();resync()}};if(vive.length)vive[0].onfinish=fine;else fine()}
    /* a che punto e' la corsa adesso */
    function ora(){if(!F)return;var q=(performance.now()-t0)*.06,i=Math.min(F.length-1,Math.floor(q));S=Object.assign({},F[i]);if(i<F.length-1)avanza(S,(q-i)/60)}
    /* solo mentre la trascini la lente si disegna un fotogramma alla volta: segue il dito */
    function dito(now){var dt=Math.min(.034,tp?(now-tp)/1000:.016);tp=now;avanza(S,dt);scrivi(S);raf=S.drag?requestAnimationFrame(dito):0}
    function goTo(b){if(!b)return;if(!ok||RED||!bar.offsetWidth){snap();return}measure();var g=geo(b);ora();
      if(Math.abs(g.l-S.tx)<.5&&Math.abs(g.w-S.tw)<.5)return;
      S.tx=g.l;S.tw=g.w;if(Math.abs(g.l-S.x)>2){S.tl=1;S.hold=0}corsa()}
    new MutationObserver(function(){if(!S.drag&&pid===null)goTo(cur())}).observe(bar,{attributes:true,subtree:true,attributeFilter:["aria-current"]});
    /* tocco e trascinamento: tieni il dito sulla barra e scorri, la lente segue il dito */
    var pid=null,px=0,moved=false,eat=false;
    function nearest(x){var best=null,bd=1e9;for(var i=0;i<BT.length;i++){var c=G[i].l+G[i].w/2,dd=Math.abs(c-x);if(dd<bd){bd=dd;best=BT[i]}}return best}
    function localX(cx){var r=bar.getBoundingClientRect();return (cx-r.left)/(S.b||1)}
    function follow(x){var w=S.tw||S.w||60;S.tx=lim(x-w/2,INS,Math.max(INS,W-INS-w))}
    function back(){var c=cur();if(c){var g=geo(c);S.tx=g.l;S.tw=g.w}}
    bar.addEventListener("pointerdown",function(e){
      if(e.button>0||pid!==null)return;var t=e.target.closest&&e.target.closest("button");if(!t||t.parentNode!==bar)return;
      pid=e.pointerId;px=e.clientX;moved=eat=false;pt=performance.now();if(!ok)snap();if(RED)return;
      measure();ora();S.press=true;S.fino=0;S.tb=1+BUL;S.hold=0;
      if(!isAction(t)){var g=geo(t);S.tx=g.l;S.tw=g.w;S.tl=1}
      corsa()});
    bar.addEventListener("pointermove",function(e){if(e.pointerId!==pid||RED)return;
      if(!moved&&Math.abs(e.clientX-px)>8){moved=true;ora();S.drag=true;S.tl=1;scrivi(S);basta();try{bar.setPointerCapture(pid)}catch(_){}}
      if(moved){var x=localX(e.clientX),nb=nearest(x);if(nb)S.tw=geo(nb).w;follow(x);if(!raf){tp=0;raf=requestAnimationFrame(dito)}}});
    function up(e,cancel){if(e.pointerId!==pid)return;pid=null;var was=moved,nb=null;moved=false;if(RED)return;ora();
      if(was){S.drag=false;nb=nearest(localX(e.clientX));if(nb&&!cancel&&!isAction(nb)){var g=geo(nb);S.tx=g.l;S.tw=g.w}else{nb=null;back()}}
      else if(cancel)back();
      var wait=was||cancel?0:Math.max(0,110-(performance.now()-pt));
      if(wait>8)S.fino=wait/1000;else{S.press=false;S.tb=1}
      corsa();
      /* prima parte la lente, poi la pagina cambia: cosi' il lavoro del cambio non la ferma */
      if(nb){eat=true;setTimeout(function(){eat=false},350);if(nb.getAttribute("aria-current")!=="true")setTimeout(function(){nb.__tbProg=1;nb.click();nb.__tbProg=0},34)}
      /* se la voce toccata non diventa quella scelta (per esempio Aggiungi negli Impegni), la lente torna al suo posto */
      setTimeout(function(){if(pid===null&&!S.drag)goTo(cur())},wait+190)}
    bar.addEventListener("pointerup",function(e){up(e,false)});
    bar.addEventListener("pointercancel",function(e){up(e,true)});
    bar.addEventListener("click",function(e){if(eat){var b=e.target.closest("button");if(b&&!b.__tbProg){e.stopImmediatePropagation();e.preventDefault()}}},true);
    window.addEventListener("resize",function(){ok=false;key="";requestAnimationFrame(snap)});
    new MutationObserver(function(){requestAnimationFrame(function(){if(bar.offsetWidth&&!raf&&!F&&pid===null)snap()})}).observe(document.body,{attributes:true,attributeFilter:["class"]});
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){key="";if(!raf&&!F)snap()});
    requestAnimationFrame(snap);setTimeout(function(){if(!raf&&!F)snap()},400);
  }
  function scan(){setup(document.getElementById("dock"));setup(document.getElementById("idock"))}
  scan();new MutationObserver(scan).observe(document.body,{childList:true});
})();
