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
  /* il vetro sotto si riallinea alla pagina quando la barra torna alla sua misura */
  function resync(){try{window.dispatchEvent(new Event("scroll"))}catch(e){}}
  function setup(bar){
    if(!bar||bar.__tb)return;bar.__tb=1;bar.classList.add("tbar");
    [].forEach.call(bar.querySelectorAll(":scope>.tcap,:scope>.tlens,:scope>.tglow"),function(n){n.remove()});
    var glow=document.createElement("span");glow.className="tglow";glow.setAttribute("aria-hidden","true");
    var cap=document.createElement("span");cap.className="tcap";cap.setAttribute("aria-hidden","true");
    bar.insertBefore(cap,bar.firstChild);bar.insertBefore(glow,bar.firstChild);
    var L=document.createElement("span");L.className="tlens";L.setAttribute("aria-hidden","true");
    L.innerHTML='<span class="tlw tlc"><span class="tlw tlh"><span class="tlz"></span></span></span>'
      +'<span class="tlw tlb tlb-t"><span class="tlw tlh"><span class="tlz"></span></span></span>'
      +'<span class="tlw tlb tlb-b"><span class="tlw tlh"><span class="tlz"></span></span></span>'
      +'<span class="tlw tlb tlb-l"><span class="tlz"></span></span>'
      +'<span class="tlw tlb tlb-r"><span class="tlz"></span></span>'
      +'<i class="tlr"></i>';
    bar.appendChild(L);
    var Z=[].slice.call(L.querySelectorAll(".tlz")),BD=[].slice.call(L.querySelectorAll(".tlb")),RIM=L.querySelector(".tlr");
    var S={x:0,w:0,tx:0,tw:0,v:0,vw:0,l:0,tl:0,b:1,tb:1,vb:0,raf:0,t:0,init:false,drag:false,press:false,hold:0,y:INS,h:58,W:0,vis:false,sc:false,dl:null};
    var BT=[],BW=[],G=[],key="";
    /* icona e scritta stanno in un involucro che non prende i tocchi: si possono nascondere sotto la lente
       senza togliere il tocco al tasto */
    function wrap(b){var w=b.querySelector(":scope>.tbi");if(w)return w;w=document.createElement("span");w.className="tbi";
      while(b.firstChild)w.appendChild(b.firstChild);b.appendChild(w);return w}
    function cur(){return bar.querySelector(':scope>button[aria-current="true"]')}
    function idx(b){return BT.indexOf(b)}
    function geo(b){var i=idx(b);if(i<0){measure();i=idx(b)}return i<0?{x:b.offsetLeft,w:b.offsetWidth}:{x:G[i].l,w:G[i].w}}
    function isAction(b){return !!(b&&b.dataset&&b.dataset.iv==="add")}
    /* misure lette qui (al tocco, al cambio voce), mai a ogni fotogramma; dentro la lente c'e' una copia delle voci */
    function measure(){
      BT=[].filter.call(bar.querySelectorAll(":scope>button"),function(b){return b.offsetWidth>0});BW=BT.map(wrap);
      S.W=bar.clientWidth;var H=bar.clientHeight;S.y=INS;S.h=Math.max(20,H-2*INS);S.dl=document.querySelector(".dlens");
      G=BT.map(function(b){return {l:b.offsetLeft,t:b.offsetTop,w:b.offsetWidth,h:b.offsetHeight}});
      var k=S.W+"x"+H+"|"+BT.map(function(b,i){var g=G[i];return g.l+","+g.t+","+g.w+","+g.h+":"+b.textContent}).join(";");
      if(k===key)return;key=k;
      var html=BT.map(function(b,i){var g=G[i];return '<span class="tli" style="left:'+g.l+'px;top:'+g.t+'px;width:'+g.w+'px;height:'+g.h+'px">'+BW[i].innerHTML+'</span>'}).join("");
      Z.forEach(function(z){z.style.width=S.W+"px";z.style.height=H+"px";z.innerHTML=html});
    }
    /* sotto la lente le voci vere non si vedono: si vede solo la loro immagine ingrandita */
    function holes(lx,ly,lw,lh){
      var r=Math.min(lw,lh)/2;
      for(var i=0;i<BT.length;i++){
        var b=BW[i],g=G[i],x0=lx-g.l,y0=ly-g.t,x1=x0+lw,y1=y0+lh,p="";
        if(lw>0&&x1>0&&x0<g.w)p='path(evenodd,"M-60 -60H'+(g.w+60)+'V'+(g.h+60)+'H-60Z M'+n2(x0+r)+' '+n2(y0)+'H'+n2(x1-r)+'A'+n2(r)+' '+n2(r)+' 0 0 1 '+n2(x1-r)+' '+n2(y1)+'H'+n2(x0+r)+'A'+n2(r)+' '+n2(r)+' 0 0 1 '+n2(x0+r)+' '+n2(y0)+'Z")';
        if(b.__cp!==p){b.__cp=p;b.style.clipPath=p;b.style.webkitClipPath=p}
      }
    }
    function draw(){
      var l=S.l,e=l<=0?0:l>=1?1:l*l*(3-2*l),W=S.W||bar.clientWidth;
      var sp=Math.min(1,Math.abs(S.v)/1600),w=S.w,h=S.h,cx=S.x+w/2,cy=S.y+h/2;
      var lw=w*(1+GX*e)+14*sp*e,lh=h*(1+GY*e),lx=Math.max(-3,Math.min(W+3-lw,cx-lw/2)),ly=cy-lh/2+1.5*e;
      /* la capsula scura segue la stessa forma mentre sparisce */
      cap.style.width=n2(lw)+"px";cap.style.height=n2(lh)+"px";cap.style.transform="translate("+n2(lx)+"px,"+n2(ly)+"px)";
      cap.style.opacity=(1-e).toFixed(3);
      if(e>.004){
        if(!S.vis){S.vis=true;L.style.visibility="visible"}
        var m=1+MAG*e,k=1+1.7*e,kx=1+.9*e,ox=cx-lx,tx=ox-m*cx,ty=lh/2-m*cy;
        L.style.width=n2(lw)+"px";L.style.height=n2(lh)+"px";L.style.transform="translate("+n2(lx)+"px,"+n2(ly)+"px)";L.style.setProperty("--e",e.toFixed(3));
        /* centro: tutto ingrandito intorno al centro della lente */
        Z[0].style.transform=T(tx,ty,m,m);
        /* bordi: quello che sta appena dentro il bordo viene stirato fino al bordo, come nel vetro curvo */
        var pt=ET,Pt=cy+(pt-lh/2)/m;Z[1].style.transform=T(tx,pt-m*k*Pt,m,m*k);
        var pb=lh-ET,Pb=cy+(pb-lh/2)/m;Z[2].style.transform=T(tx,pb-m*k*Pb,m,m*k);
        var ql=EX,Ql=cx+(ql-ox)/m;Z[3].style.transform=T(ql-m*kx*Ql,ty,m*kx,m);
        var qr=lw-EX,Qr=cx+(qr-ox)/m;Z[4].style.transform=T(qr-m*kx*Qr,ty,m*kx,m);
        /* filo d'iride: caldo in alto e a sinistra, freddo in basso e a destra */
        var a=n2(1.7*e),c=n2(.9*e);
        BD[0].style.filter="blur(.3px) drop-shadow(0 -"+a+"px 0 rgba(255,64,96,.8)) drop-shadow(0 "+c+"px 0 rgba(255,214,10,.45))";
        BD[1].style.filter="blur(.3px) drop-shadow(0 "+a+"px 0 rgba(64,140,255,.8)) drop-shadow(0 -"+c+"px 0 rgba(190,90,255,.45))";
        BD[2].style.filter="blur(.5px) drop-shadow(-"+a+"px 0 0 rgba(255,64,96,.75)) drop-shadow("+c+"px 0 0 rgba(60,210,255,.5))";
        BD[3].style.filter="blur(.5px) drop-shadow("+a+"px 0 0 rgba(64,140,255,.75)) drop-shadow(-"+c+"px 0 0 rgba(120,255,150,.45))";
        RIM.style.opacity=e.toFixed(3);
        holes(lx,ly,lw,lh);
      } else if(S.vis){S.vis=false;L.style.visibility="hidden";holes(0,0,0,0)}
      /* la barra si gonfia e si schiarisce mentre la tocchi */
      var bs=S.b,d=S.dl;
      if(Math.abs(bs-1)<.0003&&Math.abs(S.vb)<.004){if(S.sc){S.sc=false;bar.style.scale="";if(d)d.style.scale="";resync()}}
      else{S.sc=true;var v=bs.toFixed(4);bar.style.scale=v;if(d)d.style.scale=v}
      glow.style.opacity=Math.max(0,Math.min(1,Math.max((bs-1)/BUL,.7*e))).toFixed(3);
      bar.classList.toggle("tlift",e>.02);
    }
    function snap(){var c=cur();if(!c||!bar.offsetWidth)return;measure();var g=geo(c);
      S.x=S.tx=g.x;S.w=S.tw=g.w;S.v=S.vw=S.vb=0;S.l=S.tl=0;S.b=S.tb=1;S.init=true;draw()}
    function run(){if(S.raf)return;S.t=0;S.raf=requestAnimationFrame(step)}
    function step(now){
      var dt=Math.min(.034,S.t?(now-S.t)/1000:.016);S.t=now;
      var n=Math.max(1,Math.ceil(dt/.004)),hh=dt/n,k=S.drag?900:1000,z=2*Math.sqrt(k)*(S.drag?1:.95);
      var upb=S.tb>1,kb=upb?1500:330,zb=2*Math.sqrt(kb)*(upb?.8:.55);
      for(var i=0;i<n;i++){
        S.v+=(-k*(S.x-S.tx)-z*S.v)*hh;S.x+=S.v*hh;
        S.vw+=(-k*(S.w-S.tw)-z*S.vw)*hh;S.w+=S.vw*hh;
        S.vb+=(-kb*(S.b-S.tb)-zb*S.vb)*hh;S.b+=S.vb*hh;
      }
      /* arrivata sulla voce, la lente resta su un attimo e poi si riappoggia */
      if(S.tl===1&&!S.drag&&!S.press){if(Math.abs(S.x-S.tx)<3&&Math.abs(S.v)<200){S.hold+=dt;if(S.hold>.045)S.tl=0}else S.hold=0}
      var tau=S.tl>S.l?.03:.075;S.l+=(S.tl-S.l)*(1-Math.exp(-dt/tau));
      draw();
      if(S.drag||S.press||S.tl!==0||Math.abs(S.x-S.tx)>.1||Math.abs(S.w-S.tw)>.1||Math.abs(S.v)>.5||Math.abs(S.l-S.tl)>.003||Math.abs(S.b-S.tb)>.0003||Math.abs(S.vb)>.004)S.raf=requestAnimationFrame(step);
      else{S.x=S.tx;S.w=S.tw;S.v=S.vw=S.vb=0;S.l=S.tl;S.b=S.tb;S.raf=0;draw()}
    }
    function goTo(b){if(!b)return;if(!S.init||RED||!bar.offsetWidth){snap();return}measure();var g=geo(b);
      if(Math.abs(g.x-S.tx)<.5&&Math.abs(g.w-S.tw)<.5)return;
      S.tx=g.x;S.tw=g.w;if(Math.abs(g.x-S.x)>2){S.tl=1;S.hold=0}run()}
    new MutationObserver(function(){if(!S.drag&&!S.press)goTo(cur())}).observe(bar,{attributes:true,subtree:true,attributeFilter:["aria-current"]});
    /* tocco e trascinamento: tieni il dito sulla barra e scorri, la lente segue il dito */
    var pid=null,px=0,moved=false,eat=false;
    function nearest(x){var best=null,bd=1e9;for(var i=0;i<BT.length;i++){var c=G[i].l+G[i].w/2,dd=Math.abs(c-x);if(dd<bd){bd=dd;best=BT[i]}}return best}
    function localX(cx){var r=bar.getBoundingClientRect();return (cx-r.left)/(S.b||1)}
    function follow(x){var w=S.tw||S.w||60;S.tx=Math.max(INS,Math.min(S.W-INS-w,x-w/2))}
    function back(){var c=cur();if(c){var g=geo(c);S.tx=g.x;S.tw=g.w}}
    bar.addEventListener("pointerdown",function(e){
      if(e.button>0||pid!==null)return;var t=e.target.closest&&e.target.closest("button");if(!t||t.parentNode!==bar)return;
      pid=e.pointerId;px=e.clientX;moved=false;S.pt=performance.now();if(!S.init)snap();if(RED)return;
      measure();S.press=true;S.tb=1+BUL;S.hold=0;
      if(!isAction(t)){var g=geo(t);S.tx=g.x;S.tw=g.w;S.tl=1}
      run()});
    bar.addEventListener("pointermove",function(e){if(e.pointerId!==pid||RED)return;
      if(!moved&&Math.abs(e.clientX-px)>8){moved=true;S.drag=true;S.tl=1;try{bar.setPointerCapture(pid)}catch(_){}}
      if(moved){var x=localX(e.clientX),nb=nearest(x);if(nb)S.tw=geo(nb).w;follow(x);run()}});
    function up(e,cancel){if(e.pointerId!==pid)return;pid=null;var was=moved;moved=false;if(RED){S.press=false;S.tb=1;return}
      if(was){S.drag=false;var nb=nearest(localX(e.clientX));
        if(nb&&!cancel&&!isAction(nb)){eat=true;setTimeout(function(){eat=false},350);var g=geo(nb);S.tx=g.x;S.tw=g.w;
          if(nb.getAttribute("aria-current")!=="true"){nb.__tbProg=1;nb.click();nb.__tbProg=0}}
        else back()}
      else if(cancel)back();
      /* anche un tocco velocissimo fa gonfiare la barra e sollevare la lente, come su iPhone */
      var wait=was||cancel?0:Math.max(0,110-(performance.now()-(S.pt||0)));
      setTimeout(function(){if(pid!==null)return;S.press=false;S.tb=1;run();
        /* se la voce toccata non diventa quella scelta (per esempio Aggiungi negli Impegni), la lente torna al suo posto */
        setTimeout(function(){if(pid===null&&!S.drag){var c=cur();if(c){var g=geo(c);if(Math.abs(g.x-S.tx)>.5){S.tx=g.x;S.tw=g.w;S.tl=1;S.hold=0}}run()}},150)},wait);
      run()}
    bar.addEventListener("pointerup",function(e){up(e,false)});
    bar.addEventListener("pointercancel",function(e){up(e,true)});
    bar.addEventListener("click",function(e){if(eat){var b=e.target.closest("button");if(b&&!b.__tbProg){e.stopImmediatePropagation();e.preventDefault()}}},true);
    window.addEventListener("resize",function(){S.init=false;key="";requestAnimationFrame(snap)});
    new MutationObserver(function(){requestAnimationFrame(function(){if(bar.offsetWidth&&!S.raf)snap()})}).observe(document.body,{attributes:true,attributeFilter:["class"]});
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){key="";if(!S.raf)snap()});
    requestAnimationFrame(snap);setTimeout(snap,400);
  }
  function scan(){setup(document.getElementById("dock"));setup(document.getElementById("idock"))}
  scan();new MutationObserver(scan).observe(document.body,{childList:true});
})();
