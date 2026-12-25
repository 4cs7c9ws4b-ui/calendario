/* Guida interattiva: illumina un punto dell'app e ti fa toccare le cose davvero.
   - Chi entra per la prima volta: tutorial completo, passo passo (anche come collegare il partner).
   - Chi usava gia' l'app: tour delle novita', con finale a coriandoli. Ognuno vede solo quelle uscite dopo l'ultima volta.
   OGNI NOVITA' VUOLE IL SUO PASSO: aggiungilo in novita() con v = la versione in cui esce, porta VER allo stesso numero,
   e aggiungilo anche in guida(), che e' per chi entra per la prima volta.
   Si riapre dal profilo: "Come funziona" (apriTutorial) e "Novità" (apriNovita).
   La schermata per colorare i turni ha la sua spiegazione, che si riapre anche dal "?" in alto (apriColora):
   i suoi passi stanno in colora(), con le scenette animate di scena(). Si prova tutto davvero ma non si salva niente.
   Nella pagina Account, con #guida, ti accompagna a collegare il partner.
   VERSIONE BREVE (guidaB, novitaB, coloraB, accountB): per ora la vede solo l'amministratore, vedi breve().
   Quando va bene per tutti: breve() diventa sempre vera e i percorsi lunghi si tolgono. Regola: un passo per ogni cosa da sapere, due frasi al massimo. */
(function(){
  "use strict";
  var VER=89,RECENTI=69,RELEASE=Date.UTC(2026,11,22,18,45);
  var RED=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
  var ACC=/account\.html$/.test(location.pathname);
  var TOUCH=!!(window.matchMedia&&matchMedia("(pointer: coarse)").matches)||("ontouchstart" in window);
  function uid(){return window.__fbUid||"x"}
  function lsGet(k){try{return localStorage.getItem(k)}catch(e){return null}}
  function lsSet(k,v){try{localStorage.setItem(k,v)}catch(e){}}
  function kOld(){return "turni-tutorial-"+uid()}
  function kNew(){return "turni-novita-"+uid()}
  /* fino a che versione hai gia' visto le novita' (0 = mai; prima della 83 si segnava solo la v69) */
  function visto(){return parseInt(lsGet(kNew()),10)||(lsGet("turni-guida-v69-"+uid())?69:0)}
  function seen(){lsSet(kOld(),"1");lsSet(kNew(),String(VER))}
  function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}

  var IC={
    spark:'<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>',
    cal:'<rect x="3" y="5" width="18" height="16" rx="4"/><path d="M8 3v4M16 3v4M3 10h18"/>',
    party:'<path d="M4 20l5.5-13.5L17.5 14.5z"/><path d="M13 4.5c.6 1.2.4 2.6-.5 3.5M16.5 7.5c1.3-.4 2.7 0 3.5 1M15 3.5l.5-1M20.5 5l1-.5M19 11.5l1.5.5"/>',
    link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    ok:'<path d="M5 12.5l4.2 4.2L19 7"/>'
  };
  function sv(k){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+(IC[k]||IC.spark)+'</svg>'}

  /* ---------- elementi veri (non le copie dentro il vetro della barra) ---------- */
  function real(el){return !!(el&&el.isConnected&&!el.closest('.gl,[inert],[aria-hidden="true"]')&&el.getClientRects().length)}
  function q(sel){if(typeof sel==="function")return sel();var l=document.querySelectorAll(sel);for(var i=0;i<l.length;i++)if(real(l[i]))return l[i];return null}
  /* sul computer (da 1000px in su) al posto della barra in basso c'e' il menu a sinistra */
  function LAT(){return !!q("#side")}
  function DK(k){return '#dock [data-dock="'+k+'"],#side [data-d="'+k+'"]'}
  function IK(k){return '#idock [data-iv="'+k+'"],#side [data-i="'+k+'"]'}
  function dove(tel,pc){return function(){return LAT()?pc:tel}}
  function tap(sel){var e=q(sel);if(e)e.click();return !!e}
  function page(){var p=document.querySelectorAll("[data-page]");for(var i=0;i<p.length;i++)if(!p[i].hidden&&real(p[i]))return p[i].dataset.page;return ""}
  function tv(){var p=document.querySelector('[data-page="miei"]');return p?p.dataset.tv:""}
  function solo(){return document.documentElement.classList.contains("solo")}
  function hasPt(){return !!window.__fbPartner&&!solo()}
  function repOn(){var r=document.getElementById("rep");return !!(r&&r.classList.contains("on"))}
  function wTitle(){var h=q("#wcalbox .wnav h3");return h?h.textContent:""}
  function buzz(p){if(navigator.vibrate)try{navigator.vibrate(p||8)}catch(e){}}
  function fixedEl(el){for(var n=el;n&&n!==document.body;n=n.parentElement){var p=getComputedStyle(n).position;if(p==="fixed"||p==="sticky")return true}return false}

  /* chiude fogli e resoconto, e torna a Turni > Settimana */
  function closeAll(){
    if(repOn())tap("#rep .repbk");
    ["ushbk","ishbk","lpbk"].forEach(function(id){var b=document.getElementById(id);if(b&&b.isConnected)b.click()});
    var m=document.querySelector(".thmenu");if(m&&!m.hidden)document.body.click();
  }
  function toWeek(){
    closeAll();
    var p=page();
    if(p==="impegni"){tap('#imppage [data-sw="miei"],#side [data-sw="miei"]');setTimeout(function(){if(tv()!=="week")tap(DK("miei"))},1000);return 1500}
    if(p!=="miei"||tv()!=="week"){tap(DK("miei"));return 650}
    try{window.scrollTo({top:0,behavior:RED?"auto":"smooth"})}catch(e){window.scrollTo(0,0)}
    return 350;
  }

  /* ---------- motore ---------- */
  var T=null,co,hole,cv,bl={},tip,tapr,swp,raf=0;
  function build(){
    co=document.createElement("div");co.id="co";
    co.innerHTML='<div class="co-hole"></div><div class="co-b" data-b="t"></div><div class="co-b" data-b="l"></div><div class="co-b" data-b="r"></div><div class="co-b" data-b="d"></div><div class="co-b co-cv"></div>'
      +'<div class="co-tapr" aria-hidden="true"><i></i><i></i></div><div class="co-sw" aria-hidden="true"><i></i></div>'
      +'<div class="co-tip" role="dialog" aria-live="polite" aria-label="Guida"></div>';
    document.body.appendChild(co);
    hole=co.querySelector(".co-hole");cv=co.querySelector(".co-cv");tip=co.querySelector(".co-tip");tapr=co.querySelector(".co-tapr");swp=co.querySelector(".co-sw");
    [].forEach.call(co.querySelectorAll(".co-b[data-b]"),function(b){bl[b.dataset.b]=b});
    [].forEach.call(co.querySelectorAll(".co-b"),function(b){b.addEventListener("click",nudge);b.addEventListener("pointerdown",function(e){e.preventDefault()})});
    tip.addEventListener("click",function(e){var b=e.target.closest("button");if(!b||!T)return;
      if(b.classList.contains("co-skip")){skip();return}
      var k=Number(b.dataset.k),s=T.s,o=s&&s.btns&&s.btns[k];
      if(!o){if(b.dataset.next)next();return}
      if(o.fn)o.fn();if(o.skip){skip();return}if(o.next)next()});
    requestAnimationFrame(function(){co.classList.add("on")});
  }
  function nudge(){if(!T||!tip)return;buzz(14);if(tip.animate&&!RED)tip.animate([{transform:"translateX(0)"},{transform:"translateX(-7px)"},{transform:"translateX(6px)"},{transform:"translateX(-3px)"},{transform:"translateX(0)"}],{duration:340,easing:"ease-out"})}
  function count(){var k=0;for(var i=0;i<=T.i&&i<T.cnt.length;i++)if(T.cnt[i])k++;return [Math.max(1,k),T.tot]}
  function val(v){return typeof v==="function"?v():v}

  function run(steps,opt){
    if(T)end();
    T={steps:steps,i:-1,tok:0,opt:opt||{}};
    T.cnt=steps.map(function(s){return !s.card&&!s.nc&&(!s.when||!!s.cc||!!s.when())});T.tot=T.cnt.filter(Boolean).length;build();
    window.addEventListener("click",onTap,true);window.addEventListener("pointerup",onTap,true);
    document.addEventListener("keydown",onKey);
    loop();go(0);
  }
  function go(n){
    if(!T)return;var tok=++T.tok;T.i=n;T.el=null;T.s=null;T.done=false;clearTimeout(T.lt);clearInterval(T.pi);
    var s=T.steps[n];if(!s){finish();return}
    if(s.when&&!s.when()){go(n+1);return}
    tipOut();co.classList.remove("tap","free","swipe","ok","card");
    var w=0;try{w=s.before?s.before()||0:0}catch(e){w=0}
    setTimeout(function(){if(!T||tok!==T.tok)return;if(s.card){showCard(s);return}find(s,tok,0)},w);
  }
  function next(){if(T)go(T.i+1)}
  function find(s,tok,tries){
    var el=q(s.sel);
    if(!el){if(tries<(s.tries||14)){setTimeout(function(){if(T&&tok===T.tok)find(s,tok,tries+1)},120);return}go(T.i+1);return}
    var r=el.getBoundingClientRect(),vh=innerHeight,fx=fixedEl(el),top=76,bot=vh-(fx?8:112);
    var inView=(fx&&r.top>=0&&r.bottom<=vh)||(r.top>=top&&r.bottom<=bot)||(r.height>bot-top&&r.top>=0&&r.top<=top+60);
    /* le cose da provare non devono restare sotto la spiegazione: sui telefoni bassi vanno in cima, e sotto c'e' posto */
    var su=s.free&&!s.swipe&&(inView?Math.max(r.top,vh-r.bottom):(vh-r.height)/2)<240&&vh-r.height>330;if(su)inView=false;
    if(!inView){try{el.scrollIntoView({block:su||r.height>bot-top?"start":"center",behavior:RED?"auto":"smooth"})}catch(e){el.scrollIntoView()}}
    setTimeout(function(){if(T&&tok===T.tok)show(s,el)},inView?0:(RED?80:560));
  }
  function muovi(){co.classList.add("mv");clearTimeout(T.mt);T.mt=setTimeout(function(){if(co)co.classList.remove("mv")},480)}
  /* poi: dopo il tocco la luce passa su quello che e' cambiato, e la spiegazione si toglie di mezzo */
  function mostra(s){var e=s.poi&&q(s.poi);if(!e)return;T.s=cp(s,{sel:s.poi,pad:4,r:26});T.el=e;co.classList.remove("free");muovi();tipOut()}
  function show(s,el){
    T.s=s;T.el=el;T.last=null;
    co.classList.toggle("tap",!!s.tap);co.classList.toggle("free",!!s.free);co.classList.toggle("swipe",!!s.swipe);
    muovi();
    var c=count(),pr='<span class="co-pr"><i style="width:'+Math.round(c[0]/Math.max(1,c[1])*100)+'%"></i></span>';
    var btn="";
    if(s.btns)btn='<div class="co-btns">'+s.btns.map(function(o,k){return '<button type="button" data-k="'+k+'"'+(o.main?' class="main"':'')+'>'+esc(o.t)+'</button>'}).join("")+'</div>';
    else if(!s.tap&&!s.done)btn='<div class="co-btns"><button type="button" class="main" data-next="1">'+esc(s.nt||"Avanti")+'</button></div>';
    else if(s.done)btn='<div class="co-btns co-late"><button type="button" data-next="1">Avanti</button></div>';
    var hint=s.tap?'<p class="co-hint"><span class="co-dot"></span>'+esc(s.hint||"Tocca il punto illuminato")+'</p>':(s.swipe?'<p class="co-hint"><span class="co-dot"></span>'+esc(val(s.hint)||"Trascina dentro il riquadro")+'</p>':'');
    tip.innerHTML='<div class="co-top"><span class="co-n">'+c[0]+' di '+c[1]+'</span>'+pr+'<button type="button" class="co-skip">Salta</button></div>'
      +'<h3>'+esc(val(s.title))+'</h3><p>'+esc(val(s.text))+'</p>'+hint+btn+'<span class="co-arr"></span>';
    tip.dataset.p="n";T.tipPos=null;
    if(s.done){var tok=T.tok,t0=wTitle(),base=s.base?s.base():t0;T.base=base;
      T.pi=setInterval(function(){if(!T||tok!==T.tok){return}if(s.done(T.base)){clearInterval(T.pi);ok();mostra(s);setTimeout(function(){if(T&&tok===T.tok)next()},s.after||520)}},140);
      T.lt=setTimeout(function(){var l=tip.querySelector(".co-late");if(l)l.classList.add("on")},s.late==null?3500:s.late)}
    requestAnimationFrame(function(){requestAnimationFrame(function(){if(T&&T.s===s)tip.classList.add("in");var m=tip.querySelector(".co-btns .main")||tip.querySelector(".co-btns button");if(m&&!s.tap)try{m.focus({preventScroll:true})}catch(e){}})});
  }
  function ok(){if(!co)return;co.classList.add("ok");buzz(10)}
  function tipOut(){if(tip){tip.classList.remove("in");tip.dataset.p="n"}}
  function onTap(e){
    if(!T||!T.s||!T.el||T.done||!T.s.tap)return;
    var s=T.s,t=e.target;if(!t||!t.closest)return;
    if(e.type==="pointerup"&&!s.up)return;
    var hit=T.el.contains(t)?(s.tapSel?t.closest(s.tapSel):T.el):null;
    /* only: dentro il punto illuminato vale solo quello che si chiede di toccare */
    if(!hit||!T.el.contains(hit)){if(s.only&&T.el.contains(t)){e.preventDefault();e.stopPropagation();nudge()}return}
    T.done=true;ok();
    var tok=T.tok,t0=Date.now();
    (function wt(){if(!T||tok!==T.tok)return;
      if(!s.wait||s.wait()||Date.now()-t0>(s.maxWait||3200)){setTimeout(function(){if(T&&tok===T.tok)next()},s.after==null?380:s.after);return}
      setTimeout(wt,90)})();
  }
  function onKey(e){if(!T)return;if(e.key==="Escape"){e.preventDefault();skip()}}

  function setBox(el,x,y,w,h){var s=el.style;s.left=x+"px";s.top=y+"px";s.width=Math.max(0,w)+"px";s.height=Math.max(0,h)+"px"}
  function loop(){cancelAnimationFrame(raf);raf=requestAnimationFrame(function f(){if(!T)return;raf=requestAnimationFrame(f);frame()})}
  function frame(){
    var vw=innerWidth,vh=innerHeight;
    if(!T.s||T.s.card||!T.el)return;
    if(!real(T.el)){var n=q(T.s.sel);if(n)T.el=n;else return}
    var r=T.el.getBoundingClientRect(),s=T.s,p=s.pad==null?8:s.pad;
    var key=[r.left,r.top,r.width,r.height,vw,vh,tip.offsetHeight].map(Math.round).join(",");
    if(key===T.last)return;T.last=key;
    var x=Math.max(4,r.left-p),y=Math.max(4,r.top-p),x2=Math.min(vw-4,r.right+p),y2=Math.min(vh-4,r.bottom+p);
    if(y2<y+10)y2=y+10;
    var br=parseFloat(getComputedStyle(T.el).borderTopLeftRadius)||0;
    hole.style.borderRadius=Math.min((y2-y)/2,(x2-x)/2,(s.r!=null?s.r:br+p))+"px";
    setBox(hole,x,y,x2-x,y2-y);
    /* le zone fuori dal punto illuminato non si toccano */
    var a=Math.max(0,r.left),b=Math.max(0,r.top),c=Math.min(vw,r.right),d=Math.min(vh,r.bottom);
    setBox(bl.t,0,0,vw,b);setBox(bl.d,0,d,vw,vh-d);setBox(bl.l,0,b,a,d-b);setBox(bl.r,c,b,vw-c,d-b);setBox(cv,a,b,c-a,d-b);
    var cx=(Math.max(r.left,0)+Math.min(r.right,vw))/2,cy=(Math.max(r.top,0)+Math.min(r.bottom,vh))/2;
    /* at: il cerchio che pulsa va su quel punto, non al centro */
    var pt=s.at&&(typeof s.at==="function"?s.at(T.el):T.el.querySelector(s.at)),pr=pt&&pt.getBoundingClientRect();
    tapr.style.left=(pr?pr.left+pr.width/2:cx)+"px";tapr.style.top=(pr?pr.top+pr.height/2:cy)+"px";swp.style.left=cx+"px";swp.style.top=cy+"px";
    placeTip({x:x,y:y,w:x2-x,h:y2-y},cx);
  }
  function placeTip(R,cx){
    var vw=innerWidth,vh=innerHeight,tw=tip.offsetWidth,th=tip.offsetHeight,m=12,g=14,pos=T.s.place;
    var below=vh-(R.y+R.h)-m,above=R.y-m;
    if(pos!=="b"&&pos!=="t"&&pos!=="in")pos=below>=th+g?"b":above>=th+g?"t":"in";
    /* le cose del menu a sinistra si spiegano di fianco, non sopra */
    if(T.el&&T.el.closest("#side")){tip.style.left=Math.min(vw-tw-m,R.x+R.w+g)+"px";tip.style.top=Math.max(m+6,Math.min(vh-th-m,R.y+R.h/2-th/2))+"px";
      var as=tip.querySelector(".co-arr");if(as)as.style.top=Math.max(20,Math.min(th-36,R.y+R.h/2-parseFloat(tip.style.top)-7))+"px";tip.dataset.p="r";return}
    var top=pos==="b"?R.y+R.h+g:pos==="t"?R.y-g-th:vh-th-(T.s.inb||110);
    top=Math.max(m+6,Math.min(vh-th-m,top));
    var left=Math.max(m,Math.min(vw-tw-m,cx-tw/2));
    tip.style.left=left+"px";tip.style.top=top+"px";
    var ar=tip.querySelector(".co-arr");if(ar)ar.style.left=Math.max(20,Math.min(tw-36,cx-left-8))+"px";
    tip.dataset.p=pos==="in"?"n":pos;
  }

  function showCard(s){
    T.s=s;T.el=null;co.classList.add("card");
    setBox(hole,innerWidth/2,innerHeight/2,0,0);hole.style.borderRadius="50%";
    setBox(bl.t,0,0,innerWidth,innerHeight);
    ["l","r","d"].forEach(function(k){setBox(bl[k],0,0,0,0)});setBox(cv,0,0,0,0);
    tip.classList.remove("in");
    var old=co.querySelector(".co-card");if(old)old.remove();
    var c=document.createElement("div");c.className="co-card"+(s.final?" fin":"")+(s.sc?" sc":"");c.setAttribute("role","dialog");c.setAttribute("aria-label",val(s.title));
    c.innerHTML=(s.k?'<span class="co-k">'+esc(s.k)+'</span>':'')+(s.sc?'<div class="co-sc" aria-hidden="true">'+SCENE[s.sc].h()+'<b class="co-fin"></b></div>':'<div class="co-ic">'+sv(s.ic)+'</div>')+'<h2>'+esc(val(s.title))+'</h2><p>'+esc(val(s.text))+'</p>'
      +'<div class="co-btns">'+(s.btns||[{t:"Avanti",main:1,next:1}]).map(function(o,k){return '<button type="button" data-k="'+k+'"'+(o.main?' class="main"':'')+'>'+esc(o.t)+'</button>'}).join("")+'</div>';
    co.appendChild(c);if(s.sc)scena(c.querySelector(".co-sc"),SCENE[s.sc]);
    c.addEventListener("click",function(e){var b=e.target.closest("button");if(!b||!T)return;var o=(s.btns||[{next:1}])[Number(b.dataset.k)];if(!o)return;
      if(o.fn)o.fn();if(o.skip){skip();return}if(o.next){c.classList.add("out");setTimeout(function(){c.remove();next()},RED?0:260)}});
    if(s.final){seen();setTimeout(function(){boom();confetti()},RED?0:160);buzz([12,40,20,40,30])}
    setTimeout(function(){var m=c.querySelector(".main");if(m)try{m.focus({preventScroll:true})}catch(e){}},60);
  }
  function finish(){var o=T&&T.opt;if(!o||!o.parte)seen();end();if(o&&o.onEnd)o.onEnd()}
  function skip(){var o=T&&T.opt;if(!o||!o.parte)seen();end();if(o&&o.onSkip)o.onSkip()}
  function end(){
    if(!T)return;prova("fine");T.tok++;clearTimeout(T.lt);clearInterval(T.pi);T=null;cancelAnimationFrame(raf);
    window.removeEventListener("click",onTap,true);window.removeEventListener("pointerup",onTap,true);document.removeEventListener("keydown",onKey);
    var c=co;co=null;if(!c)return;c.classList.add("out");c.classList.remove("on");setTimeout(function(){c.remove()},RED?0:420);
  }

  /* ---------- scenette: un calendario in piccolo e un dito che fa vedere il gesto ----------
     Ogni pezzo ha i suoi momenti (da 0 a 1) dentro lo stesso giro, che ricomincia da capo. Con le animazioni ridotte si vede solo la fine */
  var FC={M:"var(--cyan)",P:"var(--vio)",S:"var(--vio)",L:"var(--mint)"};
  function griglia(righe){var h='<div class="g">';["L","M","M","G","V","S","D"].forEach(function(x){h+='<em>'+x+'</em>'});
    righe.join("").split("").forEach(function(c,i){h+='<i'+(FC[c]?' style="--fc:'+FC[c]+'"':'')+'><u>'+(i+4)+'</u>'+(FC[c]?'<b>'+c+'</b>':'')+'</i>'});return h+'</div>'}
  function penne(L){return '<div class="p">'+L.map(function(x){return '<span style="--fc:'+FC[x.charAt(0)]+'">'+x+'<s></s></span>'}).join("")+'</div>'}
  var SCENE={
    /* scegli un turno, passa il dito sui giorni, cambia turno */
    colora:{ms:7600,h:function(){return penne(["Mattina","Pomeriggio"])+griglia(["MMMMM..",".P.P..."])},
      f:[[.03,"P0",0],[.09,"P0",1],[.13,"P0",0],[.2,"C0",0],[.22,"C0",1],[.4,"C4",1],[.43,"C4",0],[.52,"P1",0],[.56,"P1",1],[.59,"P1",0],[.66,"C8",0],[.68,"C8",1],[.71,"C8",0],[.77,"C10",0],[.79,"C10",1],[.82,"C10",0]],
      on:function(a){[[0,.09,.56],[1,.56,.96]].forEach(function(x){a("P"+x[0],x[1],x[2])});[0,1,2,3,4].forEach(function(i){a("C"+i,.22+i*.043,.96)});a("C8",.68,.96);a("C10",.79,.96)}},
    /* una settimana colorata, la domanda, e le altre si riempiono da sole */
    ripete:{ms:7600,h:function(){return griglia(["MMMMM..","MMMMM..","MMMMM.."])+'<div class="q"><span>Vuoi che continui così?</span><strong>Sì, continua</strong></div>'},
      f:[[.04,"C0",0],[.06,"C0",1],[.24,"C4",1],[.27,"C4",0],[.44,"S",0],[.48,"S",1],[.52,"S",0]],
      on:function(a){[0,1,2,3,4].forEach(function(i){a("C"+i,.06+i*.043,.96);a("C"+(7+i),.52+i*.018,.96);a("C"+(14+i),.62+i*.018,.96)});a("Q",.31,.96)}},
    /* scegli un turno, poi il suo colore: lo prendono il tasto e i giorni */
    tinte:{ms:6800,h:function(){function n(x){return '<b class="n">'+x+'</b>'}
        return penne(["Mattina","Pomeriggio","Sera"]).replace("p","p tre").replace("Sera<s></s>","Sera<s></s>"+n("Sera"))
          +'<div class="o"><u></u>'+["blu","rosa","petrolio","viola","limone"].map(function(k){return '<i style="--fc:var(--t-'+k+')"></i>'}).join("")+'</div>'
          +griglia(["MMPPSS.","SPP.MMS"]).replace(/<u>\d+<\/u><b>(.)<\/b>/g,function(a,x){return '<b class="si">'+x+'</b>'+(x==="S"?n(x):"")})},
      f:[[.05,"P2",0],[.1,"P2",1],[.14,"P2",0],[.31,"T3",0],[.36,"T3",1],[.4,"T3",0]],
      on:function(a){a("P2",.1,.95);a("R3",.36,.95);[0,1,2,3,4].forEach(function(i){a("D"+i,.38+(i?.03+i*.025:0),.95)})}},
    /* la scheda sotto il calendario: Cambia e Ferma */
    ferma:{ms:7600,h:function(){return '<div class="t"><b>Si ripete ogni settimana</b></div>'+griglia(["MMMMM.."])+'<div class="k"><strong>Cambia</strong><strong>Ferma</strong></div>'},pieno:1,
      f:[[.06,"K0",0],[.12,"K0",1],[.16,"K0",0],[.5,"K1",0],[.56,"K1",1],[.6,"K1",0]],
      on:function(a){[0,1,2,3,4].forEach(function(i){a("C"+i,0,.6+i*.02)})}}
  };
  function scena(box,sc){
    var N={},g=box.querySelectorAll(".g i"),fin=box.querySelector(".co-fin"),ms=sc.ms;
    [].forEach.call(g,function(e,i){N["C"+i]=e});[].forEach.call(box.querySelectorAll(".p span"),function(e,i){N["P"+i]=e});
    [].forEach.call(box.querySelectorAll(".k strong"),function(e,i){N["K"+i]=e});[].forEach.call(box.querySelectorAll(".n"),function(e,i){N["D"+i]=e});
    /* i colori: T il cerchio, R il bordo che ci scivola sopra */
    [].forEach.call(box.querySelectorAll(".o i"),function(e,i){N["T"+i]=e;N["R"+i]=box.querySelector(".o u")});N.Q=box.querySelector(".q");N.S=box.querySelector(".q strong");
    if(RED||!box.animate){box.classList.add("fermo");return}
    function giro(e,K){if(e)e.animate(K,{duration:ms,iterations:Infinity,easing:"linear"})}
    var E="cubic-bezier(.22,1,.36,1)";
    sc.on(function(k,a,b){var e=N[k];if(!e)return;var t=k.charAt(0);
      function vai(el,no,si){var K=[Object.assign({offset:0},a?no:si)];if(a){K.push(Object.assign({offset:a,easing:E},no));K.push(Object.assign({offset:Math.min(b,a+.055)},si))}
        K.push(Object.assign({offset:b,easing:E},si));K.push(Object.assign({offset:Math.min(.995,b+.035)},no));K.push(Object.assign({offset:1},no));giro(el,K)}
      if(t==="C"){e.classList.add("an");vai(e.querySelector("b"),{opacity:0,transform:"scale(.5)"},{opacity:1,transform:"scale(1)"});vai(e.querySelector("u"),{opacity:1},{opacity:0})}
      else if(t==="P")vai(e.querySelector("s"),{opacity:0},{opacity:1});
      else if(t==="D")vai(e,{opacity:0},{opacity:1});
      else if(t==="R"){var bo=function(q){return "inset 0 0 0 2.5px "+getComputedStyle(N[q]).backgroundColor};vai(e,{transform:"translateX(0)",boxShadow:bo("T0")},{transform:"translateX("+(N["T"+k.charAt(1)].offsetLeft-N.T0.offsetLeft)+"px)",boxShadow:bo("T"+k.charAt(1))})}
      else if(t==="Q")vai(e,{opacity:0,transform:"translateY(14px)"},{opacity:1,transform:"translateY(0)"})});
    /* il dito: dove passa e quando preme */
    function pos(k){var e=N[k],x=e.offsetWidth/2,y=e.offsetHeight/2;for(var n=e;n&&n!==box;n=n.offsetParent){x+=n.offsetLeft;y+=n.offsetTop}return [x,y]}
    var K=[],z=null;sc.f.forEach(function(f,i){var p=pos(f[1]),tr="translate("+p[0].toFixed(1)+"px,"+p[1].toFixed(1)+"px) scale("+(f[2]?.8:1)+")";
      if(!i)K.push({offset:0,opacity:0,transform:tr});K.push({offset:f[0],opacity:1,transform:tr,easing:"cubic-bezier(.45,.05,.3,1)"});z=[f[0],tr]});
    K.push({offset:Math.min(.99,z[0]+.06),opacity:0,transform:z[1]});K.push({offset:1,opacity:0,transform:z[1]});giro(fin,K);
    [].forEach.call(box.querySelectorAll("strong"),function(e){var k=e===N.S?"S":e===N.K0?"K0":"K1",t=sc.f.filter(function(f){return f[1]===k&&f[2]})[0];
      if(t)giro(e,[{offset:0,transform:"scale(1)"},{offset:t[0]-.03,transform:"scale(1)"},{offset:t[0],transform:"scale(.93)"},{offset:t[0]+.05,transform:"scale(1)"},{offset:1,transform:"scale(1)"}])});
  }

  /* ---------- finale: esplosione e coriandoli ---------- */
  function boom(){if(RED)return;var b=document.createElement("div");b.className="co-boom";b.innerHTML="<i></i><i></i>";document.body.appendChild(b);setTimeout(function(){b.remove()},1300)}
  function confetti(){
    if(RED)return;
    var c=document.createElement("canvas");c.className="co-conf";c.setAttribute("aria-hidden","true");
    var dpr=Math.min(2,window.devicePixelRatio||1),W=innerWidth,H=innerHeight;c.width=W*dpr;c.height=H*dpr;document.body.appendChild(c);
    var x=c.getContext("2d");if(!x){c.remove();return}x.scale(dpr,dpr);
    var COL=["#FF8D28","#FFB340","#FFD60A","#34C759","#30B0C7","#5AC8FA","#AF52DE","#FF2D55"],P=[];
    function burst(ox,oy,n,ang,spread,sp){for(var i=0;i<n;i++){var a=ang+(Math.random()-.5)*spread,v=sp*(.35+Math.random()*.85);
      P.push({x:ox,y:oy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,w:5+Math.random()*6,h:8+Math.random()*9,r:Math.random()*6.28,vr:(Math.random()-.5)*.3,c:COL[(Math.random()*COL.length)|0],k:Math.random()<.22,t:0,life:130+Math.random()*90,wb:Math.random()*6.28})}}
    burst(W/2,H*.44,150,0,6.283,15);
    setTimeout(function(){burst(-10,H*.86,80,-1.0,.6,22);burst(W+10,H*.86,80,-2.14,.6,22)},280);
    setTimeout(function(){burst(W*.5,-20,70,1.57,1.2,6)},620);
    var last=performance.now(),t0=last;
    requestAnimationFrame(function f(now){var k=Math.min(2.5,(now-last)/16.67);last=now;x.clearRect(0,0,W,H);var alive=0;
      for(var i=0;i<P.length;i++){var p=P[i];if(p.t>p.life)continue;p.t+=k;alive++;
        p.vy+=.3*k;p.vx*=Math.pow(.986,k);p.vy*=Math.pow(.986,k);p.wb+=.11*k;p.x+=(p.vx+Math.sin(p.wb)*.7)*k;p.y+=p.vy*k;p.r+=p.vr*k;
        x.globalAlpha=Math.max(0,Math.min(1,(p.life-p.t)/28));x.fillStyle=p.c;x.save();x.translate(p.x,p.y);x.rotate(p.r);
        if(p.k){x.beginPath();x.arc(0,0,p.w*.45,0,6.283);x.fill()}else{x.scale(1,Math.cos(p.t*.16+p.wb));x.fillRect(-p.w/2,-p.h/2,p.w,p.h)}
        x.restore()}
      if(alive&&now-t0<7000)requestAnimationFrame(f);else c.remove()});
  }

  /* ---------- i percorsi ---------- */
  function nm(){var n=((window.__fbMe||{}).nome||"").split(" ")[0];return n}
  function ptn(){return ((window.__fbPartner||{}).nome||"il partner").split(" ")[0]}
  function lgOk(){return !!q("#lgbar,#side .sdlg .sdi")}
  var S={
    mese:{sel:DK("cal"),tap:1,title:"Tocca Mese",text:"Apri la schermata con tutto il mese.",wait:function(){return tv()==="month"&&page()==="miei"},after:520},
    sett:{sel:DK("miei"),before:chiudi,tap:1,title:"Tocca Settimana",text:"Torniamo alla tua settimana.",wait:function(){return tv()==="week"&&page()==="miei"},after:480},
    add:{sel:DK("add"),tap:1,title:dove("Tocca Aggiungi","Tocca Nuovo turno"),text:dove("Sta sempre al centro della barra.","Sta sempre in fondo al menu."),wait:function(){return !!q("#wcalbox")},after:520},
    repApri:{sel:"#stats .statmore",tap:1,title:"Giorno per giorno",text:"Tocca «Giorno per giorno».",wait:repOn,after:560},
    repChiudi:{sel:"#rep .repbk",tap:1,title:"Torna indietro",text:"Tocca «Indietro» per chiudere il resoconto.",wait:function(){return !repOn()},after:380},
    imp:{sel:'[data-page="miei"] [data-sw="impegni"],#side [data-sw="impegni"]',tap:1,title:"Tocca Impegni",text:"In alto passi dai turni agli impegni.",wait:function(){return page()==="impegni"&&!!q("#iweek")},after:950},
    turni:{sel:'#imppage [data-sw="miei"],#side [data-sw="miei"]',tap:1,title:"Torna ai Turni",text:"Tocca Turni in alto.",wait:function(){return page()==="miei"},after:950}
  };
  function repEnd(){var r=q("#rep .repf");if(r)r.scrollLeft=9999;return 260}
  function sheetOn(){return !!q("#ish.on")}
  function sheetOff(){var b=document.getElementById("ishbk");if(b)b.click();return 480}
  function chiudi(){return sheetOn()?sheetOff():0}
  S.notte={sel:'#rep .rf[data-repf="not"]',before:repEnd,tap:1,pad:4,title:"Tocca Notturne",text:"La pillola scivola sulla tua scelta e la lista mostra solo quei giorni.",wait:function(){return !!q("#rep .rs.not")},after:700};
  S.riquadri={sel:"#rep .repsum",title:"I riquadri seguono la scelta",text:"Con Domeniche, Festivi e Notturne qui in alto compaiono i loro totali. Con gli altri filtri tornano ore, liberi, ferie e malattia."};
  S.oraNotte={sel:"#rep .repnot",pad:6,title:"Da che ora partono",text:"Le ore notturne contano dalle 22 alle 6. Se il tuo contratto dice altro, tocca «Cambia»."};
  /* la prova sulla schermata vera: quello che colori non si salva e alla fine sparisce */
  function prova(x){return window.__cProva?window.__cProva(x)||0:0}
  function fv(){return document.querySelectorAll("#wcalbox .wgrid:not(.wghost) .wd.fv").length}
  function pc(){return !TOUCH}
  /* "Colora i tuoi turni": prima come si colora, poi come si ripetono, poi il resto */
  function colora(){
    return [
      {card:1,sc:"colora",before:function(){prova("inizio");return 60},title:"Colora i tuoi turni",text:"Pensa ai pennarelli: scegli un turno in alto, poi colori i giorni in cui lo fai."},
      {sel:"#cpens .pns",tap:1,tapSel:"[data-pn]",at:function(e){return e.querySelector("[data-pn]:not(.on)")||e.querySelector("[data-pn]")},only:1,pad:6,r:26,title:"Prima scegli un turno",text:"Tocca quello che ti serve: il bordo ti dice qual è scelto. È solo una prova, non salvo niente.",hint:"Tocca un turno",after:620},
      {v:87,sel:"#cpens .clu",before:function(){prova("resta");return 0},pad:6,r:24,title:"E dove lavori",text:function(){return q("#cpens [data-lu]")?"Tocca il luogo: vale per il turno scelto, e il pallino colorato te lo ricorda. La prossima volta lo trovi già pronto.":"Se lavori in più posti, aggiungili qui: poi scegli il luogo mentre colori."}},
      {sel:"#wcalbox",tap:1,tapSel:"[data-wd],[data-wcol]",pad:6,inb:14,title:"Poi tocca un giorno",text:"Prende il colore del turno e la sua lettera, per esempio M di Mattina. Se lo tocchi ancora, torna com’era.",hint:"Tocca un giorno",wait:function(){return fv()>0},after:760},
      {sel:"#wcalbox",free:1,swipe:1,pad:6,inb:14,title:"Tanti giorni in un colpo",text:function(){return pc()?"Tieni premuto il mouse e trascinalo su una riga: si colorano tutti insieme.":"Passa il dito su una riga, senza alzarlo: i giorni si colorano tutti insieme."},hint:function(){return pc()?"Trascina il mouse su più giorni":"Passa il dito su più giorni"},base:fv,done:function(b){return !document.querySelector(".wgrid.dip")&&Math.abs(fv()-b)>1},late:4500,after:800},
      {sel:"#cundo",when:function(){return !!q("#cundo")},cc:1,tap:1,pad:6,r:18,title:"Hai sbagliato? Annulla",text:"Torna indietro di un passo alla volta. Provalo adesso.",after:700},
      {sel:"#anext",when:function(){return !!q("#anext")&&!q(".cq")},cc:1,pad:6,title:"Quando hai finito, salvi",text:"Un tocco solo e salvi tutti i giorni colorati, anche di mesi diversi. Finché non lo tocchi non cambia niente."},
      {card:1,sc:"ripete",before:function(){prova("inizio");return 60},title:"Se i turni si ripetono",text:"Colora solo la prima volta. L’app capisce come si ripetono e ti chiede se deve continuare lei.",btns:[{t:"Fammi vedere",main:1,next:1}]},
      {sel:"#wcalbox .wgrid:not(.wghost)",before:function(){return prova("sett")},pad:8,r:24,inb:14,title:"Una settimana basta",text:"Ho colorato dal lunedì al venerdì con lo stesso turno. Le lettere chiare sono i giorni che l’app aggiungerebbe da sola."},
      {sel:".cq",pad:6,title:"L’app ti fa una domanda",text:"«Sì, continua» riempie anche le settimane dopo, finché non la fermi. «No, solo questi» salva soltanto i giorni che hai colorato tu."},
      {sel:"#wcalbox .wgrid:not(.wghost)",before:function(){return prova("giro")},pad:8,r:24,inb:14,title:"Va bene anche per la rotazione",text:"Per esempio due mattine, due pomeriggi e due liberi. Colora un giro e l’inizio del prossimo: appena ricomincia, l’app te lo chiede."},
      {sel:"#cpens .pps",before:function(){prova("inizio");return 0},pad:6,r:28,title:"Libero, ferie e malattia",text:"Si colorano allo stesso modo. «Togli» invece cancella quello che avevi salvato in un giorno."},
      {sel:"#cpens [data-pnew]",pad:6,title:"Un orario diverso dal solito?",text:"Con «Altro orario» scegli inizio, fine, pausa e luogo. Se gli dai anche un nome, resta qui fra i tuoi turni."},
      {v:89,card:1,sc:"tinte",title:"Un colore per ogni turno",text:"Hai tanti turni? Dai a ognuno il suo colore: lo riconosci al volo, sui tasti e in tutto il calendario.",btns:[{t:"Fammi vedere",main:1,next:1}]},
      {v:89,sel:"#addpage [data-fved]",tap:1,pad:6,r:18,title:"Tocca Modifica",text:function(){return NUOVO?"Mattina e Pomeriggio sono due esempi: qui metti i tuoi turni veri, con orario, luogo e colore.":"Qui cambi nome, colore, orario, pausa e luogo dei tuoi turni."},wait:sheetOn,after:620},
      {v:89,sel:'#ish [data-fogn="1"]',when:function(){return !!prova("doppi")},free:1,pad:6,title:"Vuoi fare prima?",text:"Tocca «Un colore a ognuno»: ogni turno prende il suo, tutti diversi. Poi cambi quelli che non ti piacciono.",done:function(){return !q('#ish [data-fogn="1"]')},late:500,poi:"#ish .iclist",after:1300},
      {v:89,sel:function(){var l=q("#ish .iclist");return l&&innerHeight-l.offsetHeight>330?l:q("#ish .fvr")},tap:1,tapSel:".fvr",at:function(e){return e.querySelector(".fvr")||e},pad:4,r:26,title:"Tocca un turno",text:"Si apre la sua scheda: il colore si sceglie lì.",hint:"Tocca un turno",wait:function(){return !!q("#fcol")},after:760},
      {v:89,sel:"#fcol",tap:1,tapSel:"[data-fc]",at:function(e){return [].filter.call(e.querySelectorAll("[data-fc]:not(.on)"),function(b){return !b.textContent})[4]||e.querySelector("[data-fc]:not(.on)")},only:1,pad:6,title:"Scegli il colore",text:function(){return tinte()?"La lettera dentro un cerchio dice chi usa già quel colore. Tocca quello che vuoi.":"Toccane uno e guarda il cerchio accanto al nome: cambia subito."},hint:"Tocca un colore",after:1000},
      {v:89,sel:"#ish [data-fok]",free:1,pad:6,title:"Ti piace? Salvalo",text:"Lo ritrovi sul tasto, nei giorni che colori, in Settimana e in Mese. Se invece vai avanti, non cambia niente.",done:function(){return !q("#ish [data-fok]")},late:500,poi:"#ish .iclist",after:1300},
      {card:1,sc:"ferma",before:chiudi,title:"Cambiare idea è facile",text:"Quando i turni si ripetono, sotto il calendario trovi questa scheda. «Cambia» per correggerli, «Ferma» per smettere. Ferie e giorni messi da te restano."}
    ]}
  var NUOVO=false;
  function tinte(){return document.documentElement.classList.contains("tinte")}
  S.ripImp={sel:"#ifrip",tap:1,tapSel:'[data-rpi="1"]',at:'[data-rpi="1"]',pad:6,title:"Un impegno fisso?",text:"Palestra ogni martedì? Scegli «Ogni settimana» e lo scrivi una volta sola.",hint:"Tocca «Ogni settimana»",wait:function(){return !!q("#ifrip.on")},after:700};
  S.ripImpPoi={sel:"#ifrip",pad:6,title:"Una volta o tutte",text:"Se poi ne tocchi uno che si ripete, decidi se cambiare solo quello o anche i prossimi."};
  S.impAdd={sel:IK("add"),tap:1,pad:6,title:dove("Tocca Aggiungi","Tocca Nuovo impegno"),text:"Vediamo come si aggiunge un impegno.",wait:sheetOn,after:620};
  S.cosa={sel:"#ish .icbox",tap:1,tapSel:"[data-cat]",pad:6,title:"La categoria scrive per te",text:"Toccane una e guarda il campo «Cosa» qui sopra: si compila da solo.",hint:"Tocca una categoria",after:700};
  function cosaPiena(){var e=q("#ift");return !!(e&&e.value)}
  S.cosaTua={sel:function(){var e=q("#ift");return e&&e.closest(".ifl")},pad:6,r:20,title:function(){return cosaPiena()?"Ecco, già scritto":"Con «Altro» scrivi tu"},text:function(){return cosaPiena()?"Se vuoi essere più preciso, tocca il campo e scrivi: il tuo testo resta.":"«Altro» non dice cosa fai, quindi il campo resta vuoto. Con le altre categorie si scrive da solo."}};
  S.minuti={sel:"#ish .iwt",free:1,pad:6,title:"L’orario al minuto",text:"Per gli impegni scegli i minuti precisi, per esempio 9:37. Scorri le rotelle per provare"+(TOUCH?": la schermata resta ferma. Per chiuderla, tirala giù dalla barretta in alto.":"."),nt:"Avanti"};
  S.salva={sel:"#ish [data-isave]",pad:6,title:"Salvi e si vede subito",text:"Appena tocchi il tasto, l’impegno è già nel calendario. Vale anche per i turni. Se manca la rete lo tengo io, e lo invio appena torna."};
  S.chiVede={sel:"#ish .ifcon",when:hasPt,free:1,pad:6,r:20,title:"Chi lo vede",text:function(){return "Decidi tu, impegno per impegno: «Solo io» e "+ptn()+" non può leggerlo, «Condiviso» se vuoi che lo veda, «Di coppia» se lo fate insieme."},nt:"Avanti"};
  S.vaiCoppia={sel:IK("coppia"),when:hasPt,before:sheetOff,tap:1,pad:6,title:"Tocca Di coppia",text:"Qui trovate gli impegni in comune.",wait:function(){return !!q("#ipart")},after:520};
  S.delPartner={sel:"#ipart",when:hasPt,pad:4,title:function(){return "Gli impegni di "+ptn()},text:"Qui compaiono gli impegni che ha scelto di condividere con te."};
  S.menu={sel:"#side",when:LAT,pad:0,title:"Il menu ora è a sinistra",text:"In alto scegli Turni o Impegni, sotto trovi le pagine. Più giù ci sono i tuoi luoghi di lavoro con le ore, o le categorie degli impegni."};
  S.periodo={sel:"#phd .pnv",when:LAT,pad:6,r:24,title:"Cambia settimana o mese",text:"Con le frecce vai avanti e indietro. Quando ti sposti compare «Oggi», che ti riporta qui."};
  function cp(o,x){var r={},k;for(k in o)r[k]=o[k];for(k in x)r[k]=x[k];return r}
  function V(v,s){return cp(s,{v:v})}

  /* chi usava gia' l'app: solo le cose nuove.
     Ogni passo ha la versione in cui e' uscito: si vedono quelli dopo l'ultima volta. Un passo che serve solo ad arrivare
     in una schermata porta la versione piu' recente fra i passi di quella schermata.
     Dal profilo ("Novita' dell'app") si rivedono quelle uscite dopo RECENTI. */
  function novita(da){
    var gia=da>=69,P=[
      {card:1,k:"Novità",ic:"spark",title:da>=88?"C’è una novità!":"Ci sono un po’ di novità!",text:da>=88?"Ora ogni turno può avere il suo colore. Te lo faccio vedere: tocca tu dove si illumina.":"Te le faccio vedere una per una: tocca tu dove si illumina. Ci vuole un minuto.",
        btns:[{t:"Fammi vedere",main:1,next:1},{t:"Non ora",skip:1}],before:toWeek},
      V(76,S.menu),V(76,S.periodo),
      V(69,S.mese),
      V(69,{sel:"#stats",pad:4,title:"Il riepilogo è in alto",text:"Lo vedi subito, sopra il calendario. E ora ci sono anche le ore notturne."}),
      V(69,cp(S.repApri,{title:"Apri il resoconto"})),
      V(69,S.notte),V(69,S.riquadri),V(69,S.oraNotte),V(69,S.repChiudi),
      V(89,cp(S.add,{text:da>=87?"I colori dei turni si scelgono da qui.":da>=86?"I tasti ora sono tutti uguali e in fila, e ogni turno può avere il suo colore.":da>=85?"Ora il luogo di lavoro si sceglie subito, mentre colori i turni. E ogni turno può avere il suo colore.":"Inserire i turni è cambiato: ora è tutto in una schermata, più semplice."})),
    ].concat(colora().map(function(s){return s.v?s:V(85,s)}),[
      V(88,cp(S.sett,{when:function(){return page()!=="miei"||tv()!=="week"},nc:1})),
      V(88,cp(S.imp,{text:"Ci sono novità anche qui."})),
      V(88,S.impAdd),V(79,S.cosa),V(79,S.cosaTua),
      /* sul computer la schermata non si e' mai mossa */
      V(gia&&!TOUCH?69:88,gia?cp(S.minuti,{title:"La schermata non scappa più",text:"Mentre scorri le rotelle ora resta ferma: prova. Per chiuderla, tirala giù dalla barretta in alto."}):S.minuti),
      V(84,S.ripImp),V(84,S.ripImpPoi),
      V(82,gia?cp(S.chiVede,{title:"«Solo io» è davvero privato",text:function(){return "Ora "+ptn()+" non può più leggere i tuoi impegni «Solo io», nemmeno fuori dall’app. Se vuoi che ne veda uno, scegli «Condiviso» o «Di coppia»."}}):S.chiVede),
      V(88,S.salva),
      V(69,S.vaiCoppia),V(69,S.delPartner),
      {card:1,final:1,ic:"party",before:function(){closeAll();return 420},title:"Spero vi piaccia!",text:function(){return (da>=88?"I colori li cambi quando vuoi, da «Modifica». Buon lavoro":"Queste erano tutte le novità. Buon lavoro")+(nm()?", "+nm():"")+"!"},btns:[{t:"Grazie!",main:1,next:1}]}
    ]).filter(function(s){return !s.v||s.v>da});
    /* niente da mostrare qui (per esempio una novita' solo per il computer): si segna come vista */
    NUOVO=false;
    if(!P.some(function(s){return !s.card&&(!s.when||s.when())})){seen();return}
    run(P,{onEnd:toWeek,onSkip:function(){}});
  }

  function guida(){
    var pt=hasPt(),vai=false;NUOVO=true;
    run([
      {card:1,ic:"cal",title:"Ciao"+(nm()?" "+nm():"")+"!",text:"Ti faccio vedere come funziona l’app. Tocca tu dove si illumina: in pochi minuti sai fare tutto.",
        btns:[{t:"Iniziamo",main:1,next:1},{t:"Salta",skip:1}],before:toWeek},
      {sel:"#dock,#side",pad:LAT()?0:6,title:dove("La barra in basso","Il menu a sinistra"),text:pt?dove("Settimana, Mese, Aggiungi al centro, poi Insieme e Liberi per la coppia.","In alto scegli Turni o Impegni, sotto trovi le pagine: Settimana e Mese, poi Insieme e Liberi per la coppia."):dove("Settimana, Aggiungi e Mese: da qui ti muovi in tutta l’app.","In alto scegli Turni o Impegni, sotto trovi le pagine: da qui ti muovi in tutta l’app.")},
      cp(S.add,{title:"Aggiungi un turno",text:dove("Cominciamo dalla cosa più importante. Tocca Aggiungi.","Cominciamo dalla cosa più importante. Tocca il tasto arancione.")}),
    ].concat(colora(),[
      cp(S.sett,{nc:1,when:function(){return page()!=="miei"||tv()!=="week"},title:"Tocca Settimana",text:"Andiamo a vedere la tua settimana."}),
      {sel:"#next",title:"Il prossimo turno",text:dove("In alto vedi subito se domani lavori e a che ora. Se lo tocchi, ti porta a quel giorno.","Qui vedi subito se domani lavori e a che ora. Se lo tocchi, ti porta a quel giorno.")},
      {sel:"#lgbar,#side .sdlg",when:lgOk,pad:6,title:"I tuoi luoghi di lavoro",text:function(){return LAT()?(q("#side [data-lg]")?"Accanto a ogni sede vedi le sue ore. Toccane una per spegnerla: i suoi turni non contano nel totale.":"Aggiungi qui la tua sede, o più di una: poi la scegli quando inserisci un turno."):q("#lgbar .lgno")?"Aggiungi qui la tua sede, o più di una: poi la scegli quando inserisci un turno.":"Con il + aggiungi e modifichi le tue sedi. Toccane una per spegnerla: i suoi turni non contano nelle ore."}},
      {sel:"#week",place:"in",pad:4,title:"La tua settimana",text:"Qui vedi i turni giorno per giorno, con le ore della settimana. "+(TOUCH?"Scorri di lato per vedere le altre.":"Con le frecce in alto passi alle altre.")},
      S.mese,
      {sel:"#stats",pad:4,title:"Il riepilogo del mese",text:"Sempre in alto: ore totali, ore notturne, domeniche e festivi lavorati."},
      {sel:"#grid",tap:1,tapSel:"[data-date]",pad:6,title:"Tocca un giorno",text:function(){return (tinte()?"Il trattino ha il colore del turno, ed è verde se sei libero. ":"Il trattino dice che giorno è: arancione per la mattina, blu per il pomeriggio, verde se sei libero. ")+(TOUCH?"Scorri di lato per cambiare mese.":"Con le frecce cambi mese.")},hint:"Tocca un giorno"},
      {sel:"#tday",title:"Il giorno scelto",text:"Qui trovi il turno di quel giorno: orario e ore."},
      cp(S.repApri,{title:"Il resoconto",text:"Tocca «Giorno per giorno»: trovi tutto il mese con le ore a fianco."}),
      S.notte,S.riquadri,S.oraNotte,S.repChiudi,
      cp(S.imp,{title:"Gli impegni",text:"Oltre ai turni puoi segnare cene, visite e appuntamenti. Tocca Impegni."}),
      {sel:"#iweek,#imese",place:"in",pad:4,title:"I tuoi impegni",text:"Tocca un giorno per aggiungere un impegno proprio lì. Ogni impegno ha una categoria con il suo colore."},
      S.impAdd,S.cosa,S.cosaTua,S.minuti,S.ripImp,S.ripImpPoi,S.chiVede,S.salva,
      cp(S.vaiCoppia,{}),S.delPartner,
      cp(S.turni,{before:chiudi}),
      {when:hasPt,sel:DK("insieme"),tap:1,title:"Tocca Insieme",text:"I turni di tutti e due.",wait:function(){return page()==="insieme"},after:560},
      {when:hasPt,sel:"#weekBoth",place:"in",pad:4,title:function(){return "Tu e "+ptn()},text:"I vostri turni uno sotto l’altro, giorno per giorno. Ognuno modifica solo i propri."},
      {when:hasPt,sel:DK("free"),tap:1,title:"Tocca Liberi",text:"Le ore libere di tutti e due.",wait:function(){return page()==="liberi"},after:560},
      {when:hasPt,sel:"#fbody",place:"in",pad:4,title:"Liberi insieme",text:"Le ore in cui nessuno dei due lavora: perfette per organizzarvi."},
      cp(S.sett,{nc:1,when:function(){return page()!=="miei"||tv()!=="week"}}),
      {sel:".thm",title:"Chiaro o scuro",text:dove("Da qui cambi l’aspetto: chiaro, scuro o automatico come il telefono.","Da qui cambi l’aspetto: chiaro, scuro o automatico come il computer.")},
      {sel:".hav",tap:1,pad:6,title:"Il tuo profilo",text:"Tocca la tua foto.",wait:function(){return !!q("#ush.on")},after:520},
      {sel:"#ush .upr",pad:8,title:"La tua foto",text:"Toccala per cambiarla: la prendi dalla galleria o la scatti adesso."},
      {sel:"#ush [data-notte]",pad:6,title:"Le tue ore notturne",text:"Anche da qui scegli da che ora partono, in base al contratto."},
      pt?{sel:'#ush .ulr[href="account.html"]',pad:6,title:"Account e coppia",text:function(){return "Qui gestisci il tuo account e il collegamento con "+ptn()+"."}}
        :{sel:'#ush .ulr[href="account.html"]',pad:6,title:"Vuoi aggiungere il partner?",text:"Fai così: tocca qui, passa a «In coppia», crea un codice e mandalo al partner. Quando lo scrive, vedete i turni insieme.",
          btns:[{t:"Portami lì",fn:function(){seen();location.href="account.html#guida"}},{t:"Dopo",main:1,next:1}]},
      {sel:'#ush [data-tu="guida"]',pad:6,title:"Rivedi la guida",text:"Se ti serve, riapri questa guida da qui. In «Novità» trovi le cose nuove dell’app."},
      {card:1,final:1,ic:"party",before:function(){closeAll();return 380},title:"Tutto pronto!",text:"Ora sai usare l’app. Vuoi colorare i tuoi primi turni?",btns:[{t:"Coloro i miei turni",main:1,fn:function(){vai=true},next:1},{t:"Dopo",next:1}]}
    ]),{onEnd:function(){if(vai)tap(DK("add"));else toWeek()},onSkip:function(){}});
  }

  /* dal "?" in alto: solo la schermata per colorare i turni */
  function soloColora(){NUOVO=false;run(colora().concat([
    {card:1,ic:"ok",before:function(){prova("fine");return 0},title:"Ora tocca a te",text:"Colora i tuoi turni. Se ti serve, questa spiegazione è sempre qui, nel «?» in alto.",btns:[{t:"Ho capito",main:1,next:1}]}]),{parte:1})}

  /* pagina Account: collega il partner, passo passo */
  function guidaAccount(){
    try{history.replaceState(null,"",location.pathname)}catch(e){}
    function sel(s){var b=q(s);return !!b}
    run([
      {sel:'#modo [data-m="coppia"]',when:function(){var b=q('#modo [data-m="coppia"]');return !!b&&b.getAttribute("aria-selected")!=="true"},tap:1,pad:6,
        title:"Passa a «In coppia»",text:"Tocca qui: così puoi collegare il tuo partner.",wait:function(){return sel('[data-a="crea"],[data-a="condividi"],.av.pt')},maxWait:8000,after:450},
      {sel:'[data-a="crea"]',tap:1,pad:6,title:"Crea il codice",text:"Tocca qui: crei un codice da mandare al tuo partner.",wait:function(){return sel("#code")},maxWait:8000,after:450},
      {sel:"#code",pad:6,title:"Questo è il tuo codice",text:"Il partner lo scrive nel suo account. Se non è ancora registrato, gli serve anche per iscriversi."},
      {sel:'[data-a="condividi"]',pad:6,title:"Mandalo al partner",text:"Tocca «Manda il codice» per mandarlo con WhatsApp o un messaggio. Quando lo scrive, vedete i turni insieme."},
      {sel:"#cod",when:function(){return !q(".av.pt")},pad:8,title:"Hai ricevuto tu un codice?",text:"Se è il partner che ti ha mandato il suo codice, scrivilo qui e tocca «Collegami»."},
      {card:1,ic:"link",title:function(){return q(".av.pt")?"Siete collegati!":"Fatto!"},
        text:"Quando siete collegati, nel calendario trovi anche Insieme e Liberi.",btns:[{t:"Apri il calendario",main:1,fn:function(){end();location.href="app.html"}},{t:"Resto qui",next:1}]}
    ],{});
  }

  /* ---------- versione breve ---------- */
  function breve(){if(window.__fbAdmin)return true;var F=window.FB,u=ACC&&F&&F.auth&&F.auth.currentUser;return !!(u&&F.isAdmin(u.uid))}
  function apriMese(){closeAll();if(page()!=="miei")return toWeek();if(tv()==="month")return 350;tap(DK("cal"));return 650}
  function apriImpegno(){if(sheetOn())return 0;tap(IK("add"));return 620}
  var B={
    turno:{sel:"#cpens .pns",before:function(){prova("inizio");return 60},tap:1,tapSel:"[data-pn]",at:function(e){return e.querySelector("[data-pn]:not(.on)")||e.querySelector("[data-pn]")},only:1,pad:6,r:26,
      title:"Scegli un turno",text:"È solo una prova: non salvo niente.",hint:"Tocca un turno",after:620},
    giorni:{sel:"#wcalbox",before:function(){prova("resta");return 60},free:1,swipe:1,pad:6,inb:14,title:"Colora i giorni in cui lo fai",
      text:function(){return pc()?"Toccali uno per uno, o trascina il mouse per prenderne tanti insieme.":"Toccali uno per uno, o passa il dito per prenderne tanti insieme."},
      hint:function(){return pc()?"Trascina il mouse su più giorni":"Passa il dito su più giorni"},base:fv,done:function(b){return !document.querySelector(".wgrid.dip")&&fv()!==b},late:4500,after:1100},
    salva:{sel:"#anext",when:function(){return !!q("#anext")&&!q(".cq")},cc:1,pad:6,title:"Poi salvi",text:"Finché non tocchi qui non cambia niente. Se sbagli, «Annulla» torna indietro di un passo."},
    ripete:{sel:".cq",before:function(){return prova("sett")},pad:6,title:"Si ripete? Ci pensa l’app",text:"Colora una settimana, o un giro della tua rotazione: l’app riconosce lo schema e può continuarlo da sola."},
    altri:{sel:"#cpens .pps",before:function(){prova("inizio");return 0},pad:6,r:28,title:"Libero, ferie e malattia",text:"Si colorano allo stesso modo. Con «Togli» svuoti un giorno già salvato."},
    tuoi:{sel:"#addpage [data-fved]",pad:6,r:18,title:"Metti i tuoi turni",text:"Con «Modifica» scegli nome, orario, luogo e colore di ogni turno."},
    insieme:{when:hasPt,sel:DK("insieme"),tap:1,title:"Tocca Insieme",text:function(){return "Per vedere i tuoi turni e quelli di "+ptn()+"."},wait:function(){return page()==="insieme"},after:560},
    impegno:{sel:"#ish .icbox",before:apriImpegno,free:1,pad:6,title:"Scegli che cos’è",
      text:function(){return "Tocca una categoria e il nome si scrive da solo. Sotto metti giorno e ora"+(hasPt()?", e scegli se "+ptn()+" può vederlo.":".")},nt:"Avanti"}
  };
  function coloraB(){run([B.turno,B.giorni,B.salva,B.ripete,B.altri,cp(B.tuoi,{nt:"Ho capito"})],{parte:1})}

  function guidaB(){
    var vai=false;
    run([
      {card:1,ic:"cal",title:"Ciao"+(nm()?" "+nm():"")+"!",text:"Vediamo l’essenziale in un paio di minuti. Quando un punto si illumina, toccalo.",
        btns:[{t:"Iniziamo",main:1,next:1},{t:"Salta",skip:1}],before:toWeek},
      cp(S.add,{title:"Aggiungi i tuoi turni",text:dove("Si parte da qui: tocca Aggiungi.","Si parte da qui: tocca il tasto arancione.")}),
      B.turno,B.giorni,B.ripete,B.tuoi,
      {sel:"#week",before:function(){prova("fine");return toWeek()},place:"in",pad:4,title:"La tua settimana",text:"Turni e ore, giorno per giorno. "+(TOUCH?"Scorri di lato per cambiare settimana.":"Con le frecce in alto cambi settimana.")},
      cp(S.mese,{text:"Per vedere tutto il mese."}),
      {sel:"#stats",pad:4,title:"Quanto hai lavorato",text:"Le ore del mese, sempre in alto. «Giorno per giorno» apre il resoconto completo."},
      B.insieme,
      {when:hasPt,sel:"#weekBoth",place:"in",pad:4,title:"I vostri turni",text:"Uno sotto l’altro, giorno per giorno. In «Liberi» trovi le ore in cui non lavora nessuno dei due."},
      cp(S.imp,{before:toWeek,title:"Tocca Impegni",text:"Per cene, visite e appuntamenti."}),
      B.impegno,
      cp({sel:".hav",before:function(){closeAll();return 480},pad:6,title:"Il resto è nel profilo",text:"Dalla tua foto apri le ore notturne, l’account e, quando vuoi, di nuovo questa guida."},
        hasPt()?{}:{title:"Vuoi collegare il partner?",text:"Vedrete i turni l’uno dell’altro. Puoi farlo quando vuoi: tocca la foto, poi «Account».",
          btns:[{t:"Collega ora",fn:function(){seen();location.href="account.html#guida"}},{t:"Avanti",main:1,next:1}]}),
      {card:1,final:1,ic:"party",before:function(){closeAll();return 380},title:"Tutto pronto!",text:"Per i dettagli sui turni c’è il «?» in alto, nella pagina Aggiungi.",
        btns:[{t:"Coloro i miei turni",main:1,fn:function(){vai=true},next:1},{t:"Dopo",next:1}]}
    ],{onEnd:function(){var w=toWeek();if(vai)setTimeout(function(){tap(DK("add"))},w+60)},onSkip:function(){}});
  }

  /* una novita' = un passo. v e' la versione in cui e' uscita, come in novita() */
  function novitaB(da){
    var solo88=da>=88,P=[
      {card:1,k:"Novità",ic:"spark",title:solo88?"C’è una novità!":"Ecco le novità",text:solo88?"Ora ogni turno può avere il suo colore.":"Solo le cose che ti servono, una alla volta.",
        btns:[{t:"Fammi vedere",main:1,next:1},{t:"Non ora",skip:1}],before:toWeek},
      V(76,cp(S.menu,{title:"Il menu è a sinistra",text:"Turni e Impegni in alto, le pagine sotto. Le frecce accanto al titolo cambiano settimana o mese."})),
      V(69,{sel:"#stats",before:apriMese,pad:4,title:"Il riepilogo è in alto",text:"Ora conta anche le ore notturne. Per il dettaglio tocca «Giorno per giorno»."}),
      V(89,cp(S.add,{before:toWeek,text:da>=85?"Da qui scegli i colori dei turni.":"Inserire i turni ora è molto più veloce."})),
      V(85,cp(B.giorni,{before:function(){prova("inizio");return 60}})),
      V(85,B.ripete),
      V(86,{sel:"#cpens .clu",before:function(){prova("inizio");return 60},pad:6,r:24,title:"Scegli dove lavori",text:"Tocca il luogo mentre colori: l’app lo ricorda per la prossima volta."}),
      V(89,cp(B.tuoi,{before:function(){prova("inizio");return 60},title:"Un colore per ogni turno",text:"Tocca «Modifica», poi il turno, e scegli il colore. Lo ritrovi in tutto il calendario."})),
      V(88,cp(S.imp,{before:toWeek,text:"Ci sono novità anche qui."})),
      V(79,cp(S.cosa,{before:apriImpegno,title:"La categoria scrive per te",text:"Toccane una: il campo «Cosa» si compila da solo.",after:1100})),
      V(88,cp(S.minuti,{before:apriImpegno,title:"L’orario al minuto",text:"Scorri le rotelle: "+(TOUCH?"la schermata resta ferma. Per chiuderla, tirala giù dalla barretta in alto.":"puoi scegliere anche 9:37.")})),
      V(84,{sel:"#ifrip",before:apriImpegno,free:1,pad:6,title:"Un impegno fisso?",text:"Con «Ogni settimana» lo scrivi una volta sola.",nt:"Avanti"}),
      V(82,cp(S.chiVede,{before:apriImpegno,title:"Decidi tu chi lo vede",text:function(){return "«Solo io» è davvero privato: "+ptn()+" non può leggerlo. Gli altri li vedete tutti e due."}})),
      {card:1,final:1,ic:"party",before:function(){closeAll();return 420},title:"Tutto qui!",text:"Le rivedi quando vuoi dal profilo, in «Novità dell’app».",btns:[{t:"Ho capito",main:1,next:1}]}
    ].filter(function(s){return !s.v||s.v>da});
    if(!P.some(function(s){return !s.card&&(!s.when||s.when())})){seen();return}
    run(P,{onEnd:toWeek,onSkip:function(){}});
  }

  function accountB(){
    try{history.replaceState(null,"",location.pathname)}catch(e){}
    function c(s){return function(){return !!q(s)}}
    run([
      {sel:'#modo [data-m="coppia"]',when:function(){var b=q('#modo [data-m="coppia"]');return !!b&&b.getAttribute("aria-selected")!=="true"},tap:1,pad:6,
        title:"Tocca «In coppia»",text:"Così puoi collegare il partner.",wait:c('[data-a="crea"],[data-a="condividi"],.av.pt'),maxWait:8000,after:450},
      {sel:'[data-a="crea"]',when:c('[data-a="crea"]'),cc:1,tap:1,pad:6,title:"Crea il codice",text:"Se invece ne hai già ricevuto uno, tocca Salta e scrivilo in «Ho un codice».",wait:c("#code"),maxWait:8000,after:450},
      {sel:'[data-a="condividi"]',when:c('[data-a="condividi"]'),cc:1,pad:6,title:"Mandalo al partner",text:"Appena lo scrive nel suo account, siete collegati. Gli serve anche per iscriversi.",nt:"Ho capito"}
    ],{});
  }

  window.apriTutorial=function(){setTimeout(breve()?guidaB:guida,60)};
  window.apriColora=function(){if(!T)(breve()?coloraB:soloColora)()};
  window.apriNovita=function(){setTimeout(function(){(breve()?novitaB:novita)(RECENTI)},60)};

  /* parte da sola: la prima volta guida completa, a chi c'era gia' le novita' */
  if(ACC){
    if(/^#guida/.test(location.hash)){var t1=Date.now();(function w(){if(q("#modo")||q("#box .btn")){setTimeout(function(){(breve()?accountB:guidaAccount)()},500);return}if(Date.now()-t1<15000)setTimeout(w,200)})()}
    return;
  }
  function decide(){
    if(!window.__fbUid||visto()>=VER||T||document.getElementById("co"))return;
    var me=window.__fbMe||{},cr=me.creato,ms=cr?(cr.toMillis?cr.toMillis():cr.seconds?cr.seconds*1000:0):0;
    if(lsGet(kOld())||visto()||(ms&&ms<RELEASE))(breve()?novitaB:novita)(visto());else(breve()?guidaB:guida)();
  }
  var t0=Date.now();(function wait(){
    if(window.__fbUid&&window.__appPronto&&q("#dock,#side")){setTimeout(decide,900);return}
    if(Date.now()-t0<20000)setTimeout(wait,200);else decide();
  })();
})();
