/* La guida dell'app: decide che cosa far vedere e quando, e tiene i passi che illuminano un punto vero dell'app.
   - Chi entra per la prima volta: il giro di benvenuto (storie.js), poi se vuole prova a colorare i turni sulla schermata vera (provaColora).
   - Chi usava gia' l'app: le novita' uscite dopo la sua ultima volta, spiegate passo passo (guida.js), una volta sola.
   OGNI NOVITA' diventa un capitolo di guida.js, con v uguale a VER qui sotto.
   Dal profilo, "Come funziona" apre l'indice con tutti i capitoli (apriTutorial).
   I passi qui sotto fanno toccare le cose davvero, senza salvare niente: la schermata per colorare i turni ha la sua spiegazione,
   che si riapre dal "?" in alto (apriColora) e sta in colora(). Nella pagina Account, con #guida, si collega il partner.
   VERSIONE BREVE di colora() e della pagina Account (coloraB, accountB): per ora la vede solo l'amministratore, vedi breve(). */
(function(){
  "use strict";
  var VER=104,RELEASE=Date.UTC(2026,11,29,11,19);
  var M=window.Moto,RED=M.RED.matches;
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
  function tap(sel){var e=q(sel);if(e)e.click();return !!e}
  function wTitle(){var h=q("#wcalbox .wnav h3");return h?h.textContent:""}
  function buzz(p){if(navigator.vibrate)try{navigator.vibrate(p||8)}catch(e){}}
  function fixedEl(el){for(var n=el;n&&n!==document.body;n=n.parentElement){var p=getComputedStyle(n).position;if(p==="fixed"||p==="sticky")return true}return false}

  /* chiude fogli, menu e modifica dei riquadri; dice quanto ci mettono ad andarsene */
  function closeAll(){
    var w=prova("fine"),C=window.Casa,m=document.querySelector(".thmenu");if(window.Ios)window.Ios.chiudi();
    if(C&&C.inModifica&&C.inModifica()){C.fineModifica();w=420}
    ["ushbk","ishbk","lpbk"].forEach(function(id){var b=document.getElementById(id);if(b&&b.isConnected){b.click();w=440}});
    if(m&&!m.hidden)document.body.click();
    return w;
  }
  /* porta a una schermata con l'animazione dell'app, dall'inizio della pagina; dice quanto aspettare prima di illuminarla */
  function vai(t,v){return function(){
    var P=window.Casa.k.P,w=closeAll(),I=t==="impegni",qui=!v||(I?P.impView:P.TV)===v;
    if(P.tab===t&&qui){if(window.scrollY<40)return w;try{window.scrollTo({top:0,behavior:RED?"auto":"smooth"})}catch(e){window.scrollTo(0,0)}return Math.max(w,RED?60:480)}
    if(P.tab===t)(I?P.ivGo:P.tvSet)(v,true);else{if(!qui)(I?P.ivMette:P.tvSet)(v,false);P.showTab(t)}
    return RED?120:Math.max(w,760)}}

  /* ---------- motore ---------- */
  var T=null,co,hole,cv,bl={},tip,corpo,fondo,tapr,swp,raf=0;
  function build(){
    co=document.createElement("div");co.id="co";
    co.innerHTML='<div class="co-hole"></div><div class="co-b" data-b="t"></div><div class="co-b" data-b="l"></div><div class="co-b" data-b="r"></div><div class="co-b" data-b="d"></div><div class="co-b co-cv"></div>'
      +'<div class="co-tapr" aria-hidden="true"><i></i><i></i></div><div class="co-sw" aria-hidden="true"><i></i></div>'
      +'<div class="co-tip" role="dialog" aria-live="polite" aria-label="Guida"><i class="co-bg"></i><span class="co-arr"></span>'
      +'<div class="co-top"><span class="co-n"><b></b><span></span></span><span class="co-pr"><i></i></span><button type="button" class="co-skip">Salta</button></div><div class="co-in"></div></div>';
    document.body.appendChild(co);
    hole=co.querySelector(".co-hole");cv=co.querySelector(".co-cv");tip=co.querySelector(".co-tip");corpo=tip.querySelector(".co-in");fondo=tip.querySelector(".co-bg");tapr=co.querySelector(".co-tapr");swp=co.querySelector(".co-sw");
    [].forEach.call(co.querySelectorAll(".co-b[data-b]"),function(b){bl[b.dataset.b]=b});
    [].forEach.call(co.querySelectorAll(".co-b"),function(b){b.addEventListener("click",nudge);b.addEventListener("pointerdown",function(e){e.preventDefault()})});
    tip.addEventListener("click",function(e){var b=e.target.closest("button");if(!b||!T)return;
      if(b.classList.contains("co-skip")){skip();return}
      var k=Number(b.dataset.k),s=T.s,o=s&&s.btns&&s.btns[k];
      if(!o){if(b.dataset.next&&T&&T.vista===T.tok)next();return}
      if(o.fn)o.fn();if(o.skip){skip();return}if(o.next)next()});
    luce.box=null;requestAnimationFrame(function(){if(co)co.classList.add("on")});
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
  /* un passo: prima prepara la schermata (before dice quanto aspettare), poi illumina il punto.
     Se il punto e' gia' davanti agli occhi, luce e fumetto ci scivolano; altrimenti escono e tornano quando la schermata e' pronta */
  function go(n){
    if(!T)return;var tok=++T.tok;T.i=n;T.done=false;clearTimeout(T.lt);clearInterval(T.pi);
    var s=T.steps[n];if(!s){finish();return}
    if(s.when&&!s.when()){go(n+1);return}
    var w=0;try{w=s.before?s.before()||0:0}catch(e){w=0}
    co.classList.remove("tap","free","swipe","ok");
    if(w>120||s.card||!vicino(s)){tipOut();T.s=T.el=null}
    setTimeout(function(){if(!T||tok!==T.tok)return;if(s.card){showCard(s);return}find(s,tok,0)},w);
  }
  function next(){if(T)go(T.i+1)}
  function vicino(s){var e=q(s.sel);return !!e&&inVista(s,e)}
  /* il punto da illuminare: di solito l'elemento, ma un passo puo' chiedere una zona sua (area) */
  function rett(s,el){return s.area?s.area():el.getBoundingClientRect()}
  function stretto(s,r){var vh=innerHeight;return s.free&&!s.swipe&&vh-r.height>330}
  function inVista(s,el){
    if(s.area)return true;
    var r=el.getBoundingClientRect(),vh=innerHeight,fx=fixedEl(el),top=76,bot=vh-(fx?8:112);
    if(!((fx&&r.top>=0&&r.bottom<=vh)||(r.top>=top&&r.bottom<=bot)||(r.height>bot-top&&r.top>=0&&r.top<=top+60)))return false;
    /* le cose da provare non devono restare sotto la spiegazione: sui telefoni bassi vanno in cima, e sotto c'e' posto */
    return !(stretto(s,r)&&Math.max(r.top,vh-r.bottom)<240);
  }
  function find(s,tok,tries){
    var el=q(s.sel);
    if(!el){if(tries<(s.tries||14)){setTimeout(function(){if(T&&tok===T.tok)find(s,tok,tries+1)},120);return}go(T.i+1);return}
    if(inVista(s,el)){show(s,el);return}
    var r=el.getBoundingClientRect(),su=(stretto(s,r)&&(innerHeight-r.height)/2<240)||r.height>innerHeight-188;
    try{el.scrollIntoView({block:su?"start":"center",behavior:RED?"auto":"smooth"})}catch(e){el.scrollIntoView()}
    setTimeout(function(){if(T&&tok===T.tok)show(s,el)},RED?80:560);
  }

  /* ---------- la luce ----------
     Resta attaccata al punto da guardare anche se la pagina scorre. Quando il punto cambia ci arriva con la molla dell'app, partendo da dove si trovava;
     dopo una scheda si apre dal centro del punto */
  var luce={box:null,D:null,m:null};
  function meta(){var s=T.s,vw=innerWidth,vh=innerHeight;if(s.card)return [vw/2,vh/2,0,0,0];
    var r=rett(s,T.el),p=s.pad==null?8:s.pad,x=Math.max(4,r.left-p),y=Math.max(4,r.top-p),w=Math.max(0,Math.min(vw-4,r.right+p)-x),h=Math.max(10,Math.min(vh-4,r.bottom+p)-y);
    return [x,y,w,h,Math.min(h/2,w/2,s.r!=null?s.r:T.raggio+p)]}
  function parti(){var B=meta(),da=luce.box||[B[0]+B[2]/2,B[1]+B[3]/2,0,0,0];
    luce.D=B.map(function(x,i){return da[i]-x});luce.m=new M.Molla(1,"morbida",.002).to(0)}
  /* poi: dopo il tocco la luce passa su quello che e' cambiato, e la spiegazione si toglie di mezzo */
  function mostra(s){var e=s.poi&&q(s.poi);if(!e)return;T.s=cp(s,{sel:s.poi,pad:4,r:26,area:null});T.el=e;co.classList.remove("free","swipe");tipOut();parti()}

  function show(s,el){
    var era=T.s&&tip.classList.contains("in")?tip.getBoundingClientRect():null;
    /* un secondo tocco su Avanti, mentre arriva il passo dopo, non lo salta */
    T.vista=T.tok;T.s=s;T.el=el;T.last=T.tk=null;T.raggio=parseFloat(getComputedStyle(el).borderTopLeftRadius)||0;
    co.classList.remove("scheda");co.classList.toggle("tap",!!s.tap);co.classList.toggle("free",!!s.free);co.classList.toggle("swipe",!!s.swipe);
    swp.style.setProperty("--sw",(s.lungo||56)+"px");parti();
    var c=count(),n=tip.querySelector(".co-n"),btn="";n.lastChild.textContent=" di "+c[1];
    tip.querySelector(".co-pr i").style.transform="scaleX("+c[0]/Math.max(1,c[1])+")";
    if(s.btns)btn='<div class="co-btns">'+s.btns.map(function(o,k){return '<button type="button" data-k="'+k+'"'+(o.main?' class="main"':'')+'>'+esc(o.t)+'</button>'}).join("")+'</div>';
    else if(!s.tap&&!s.done)btn='<div class="co-btns"><button type="button" class="main" data-next="1">'+esc(s.nt||"Avanti")+'</button></div>';
    else if(s.done)btn='<div class="co-btns co-late"><button type="button" data-next="1">Avanti</button></div>';
    var hint=s.tap?s.hint||"Tocca il punto illuminato":s.swipe?val(s.hint)||"Trascina dentro il riquadro":"";
    function scrivi(){corpo.innerHTML='<h3>'+esc(val(s.title))+'</h3><p>'+esc(val(s.text))+'</p>'+(hint?'<p class="co-hint"><span class="co-dot"></span>'+esc(hint)+'</p>':'')+btn}
    if(era)M.sciogli(corpo,scrivi,150);else scrivi();
    tip.classList.add("in");M.conta(n.firstChild,String(c[0]));frame(0);
    /* il fumetto scivola dal posto di prima a quello nuovo, e intanto cambia misura */
    if(era){var r=tip.getBoundingClientRect();M.anima(tip,[{transform:"translate("+(era.left-r.left)+"px,"+(era.top-r.top)+"px)"},{transform:"none"}]);
      M.anima(fondo,[{transform:"scale("+era.width/r.width+","+era.height/r.height+")"},{transform:"none"}])}
    else M.anima(tip,[{opacity:0,transform:"translateY(12px) scale(.96)"},{opacity:1,transform:"none"}],"gioia",{delay:90});
    [].forEach.call(corpo.children,function(e,i){if(i)M.sale(e,i+(era?0:2),9)});M.lettere(corpo.firstChild,era?40:150,300);
    if(s.done){var tok=T.tok,t0=wTitle(),base=s.base?s.base():t0;T.base=base;
      T.pi=setInterval(function(){if(!T||tok!==T.tok){return}if(s.done(T.base)){clearInterval(T.pi);ok();mostra(s);setTimeout(function(){if(T&&tok===T.tok)next()},s.after||520)}},100);
      T.lt=setTimeout(function(){var l=corpo.querySelector(".co-late");if(l)l.classList.add("on")},s.late==null?3500:s.late)}
    var m=corpo.querySelector(".co-btns .main")||corpo.querySelector(".co-btns button");if(m&&!s.tap&&!s.done)try{m.focus({preventScroll:true})}catch(e){}
  }
  function ok(){if(!co)return;co.classList.add("ok");buzz(10)}
  function tipOut(){if(tip){M.tutti(".mv",tip).forEach(function(x){x.remove()});tip.classList.remove("in")}}
  function onTap(e){
    if(!T||!T.s||!T.el||T.done||!T.s.tap)return;
    var s=T.s,t=e.target;if(!t||!t.closest)return;
    if(e.type==="pointerup"&&!s.up)return;
    var hit=T.el.contains(t)?(s.tapSel?t.closest(s.tapSel):T.el):null;
    /* only: dentro il punto illuminato vale solo quello che si chiede di toccare */
    if(!hit||!T.el.contains(hit)){if(s.only&&T.el.contains(t)){e.preventDefault();e.stopPropagation();nudge()}return}
    T.done=true;ok();
    var tok=T.tok,t0=Date.now();
    aspetta(s.after==null?380:s.after);
    function aspetta(ms){if(!T||tok!==T.tok)return;
      if(!s.wait||s.wait()||Date.now()-t0>(s.maxWait||3200)){setTimeout(function(){if(T&&tok===T.tok)next()},ms);return}
      setTimeout(function(){aspetta(ms)},90)}
  }
  function onKey(e){if(!T)return;if(e.key==="Escape"){e.preventDefault();e.stopPropagation();skip()}}

  function setBox(el,x,y,w,h){var s=el.style;s.left=x+"px";s.top=y+"px";s.width=Math.max(0,w)+"px";s.height=Math.max(0,h)+"px"}
  function loop(){var t0=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(function f(t){if(!T)return;raf=requestAnimationFrame(f);frame(t0?Math.min(.034,(t-t0)/1000):1/60);t0=t})}
  function frame(dt){
    var vw=innerWidth,vh=innerHeight,s=T.s;if(!s)return;
    if(!s.card&&!real(T.el)){var n=q(s.sel);if(!n)return;T.el=n;T.raggio=parseFloat(getComputedStyle(n).borderTopLeftRadius)||0}
    var k=0,B=meta();if(luce.m){if(dt&&!M.passi(dt,luce.m))luce.m=null;else k=luce.m.x}
    var key=B.map(Math.round).join()+"/"+vw+","+vh;if(!k&&key===T.last&&tip.offsetHeight===T.th)return;T.last=k?"":key;
    var X=B.map(function(x,i){return x+luce.D[i]*k});luce.box=X;
    hole.style.borderRadius=Math.max(0,Math.min(X[4],X[2]/2,X[3]/2))+"px";setBox(hole,X[0],X[1],X[2],X[3]);
    if(s.card)return;
    /* le zone fuori dal punto illuminato non si toccano */
    var r=rett(s,T.el),a=Math.max(0,r.left),b=Math.max(0,r.top),c=Math.min(vw,r.right),d=Math.min(vh,r.bottom);
    setBox(bl.t,0,0,vw,b);setBox(bl.d,0,d,vw,vh-d);setBox(bl.l,0,b,a,d-b);setBox(bl.r,c,b,vw-c,d-b);setBox(cv,a,b,c-a,d-b);
    var cx=(a+c)/2,cy=(b+d)/2,h=tip.offsetHeight,tk=key+"/"+h;
    /* at: il cerchio che pulsa va su quel punto, non al centro */
    var pt=s.at&&(typeof s.at==="function"?s.at(T.el):T.el.querySelector(s.at)),pr=pt&&pt.getBoundingClientRect();
    tapr.style.left=(pr?pr.left+pr.width/2:cx)+"px";tapr.style.top=(pr?pr.top+pr.height/2:cy)+"px";swp.style.left=cx+"px";
    if(tk!==T.tk){T.tk=tk;T.th=h;placeTip({x:B[0],y:B[1],w:B[2],h:B[3]},cx);
      /* il dito che scorre passa dove il fumetto non copre */
      var y=parseFloat(tip.style.top);swp.style.top=(y>b&&y<d?(b+y)/2:cy)+"px"}
  }
  function placeTip(R,cx){
    var vw=innerWidth,vh=innerHeight,tw=tip.offsetWidth,th=tip.offsetHeight,m=12,g=14,pos=T.s.place;
    var below=vh-(R.y+R.h)-m,above=R.y-m;
    if(pos!=="b"&&pos!=="t"&&pos!=="in")pos=below>=th+g?"b":above>=th+g?"t":"in";
    /* le cose del menu a sinistra si spiegano di fianco, non sopra */
    if(T.el&&T.el.closest("#side")){tip.style.left=Math.min(vw-tw-m,R.x+R.w+g)+"px";tip.style.top=Math.max(m+6,Math.min(vh-th-m,R.y+R.h/2-th/2))+"px";
      var as=tip.querySelector(".co-arr");as.style.left="";as.style.top=Math.max(20,Math.min(th-36,R.y+R.h/2-parseFloat(tip.style.top)-7))+"px";tip.dataset.p="r";return}
    var top=pos==="b"?R.y+R.h+g:pos==="t"?R.y-g-th:vh-th-(T.s.inb||110);
    top=Math.max(m+6,Math.min(vh-th-m,top));
    var left=Math.max(m,Math.min(vw-tw-m,cx-tw/2));
    tip.style.left=left+"px";tip.style.top=top+"px";
    var ar=tip.querySelector(".co-arr");ar.style.top="";ar.style.left=Math.max(20,Math.min(tw-36,cx-left-8))+"px";
    tip.dataset.p=pos==="in"?"n":pos;
  }

  function showCard(s){
    T.s=s;T.el=null;T.last=null;co.classList.add("scheda");parti();
    setBox(bl.t,0,0,innerWidth,innerHeight);
    ["l","r","d"].forEach(function(k){setBox(bl[k],0,0,0,0)});setBox(cv,0,0,0,0);
    var old=co.querySelector(".co-card"),sc=s.sc&&SCENE[s.sc],qui="translate(-50%,-50%)";if(old)old.remove();
    var c=document.createElement("div");c.className="co-card"+(s.final?" fin":"")+(sc?" sc":"");c.setAttribute("role","dialog");c.setAttribute("aria-label",val(s.title));
    c.innerHTML=(s.k?'<span class="co-k">'+esc(s.k)+'</span>':'')+(sc?'<div class="co-sc" aria-hidden="true">'+sc.h()+'<b class="co-fin"></b></div>':'<div class="co-ic">'+sv(s.ic)+'</div>')+'<h2>'+esc(val(s.title))+'</h2><p>'+esc(val(s.text))+'</p>'
      +'<div class="co-btns">'+(s.btns||[{t:"Avanti",main:1,next:1}]).map(function(o,k){return '<button type="button" data-k="'+k+'"'+(o.main?' class="main"':'')+'>'+esc(o.t)+'</button>'}).join("")+'</div>';
    co.appendChild(c);
    M.anima(c,[{opacity:0,transform:qui+" translateY(44px) scale(.93)"},{opacity:1,transform:qui}],s.final?"gioia":"morbida",{delay:s.final?0:60});
    [].forEach.call(c.children,function(e,i){if(!e.matches(".co-ic"))M.sale(e,i+2,12)});
    if(!s.final)M.lettere(c.querySelector("h2"),260,420);
    if(sc){scena(c.querySelector(".co-sc"),sc)}
    c.addEventListener("click",function(e){var b=e.target.closest("button");if(!b||!T||c.classList.contains("out"))return;var o=(s.btns||[{next:1}])[Number(b.dataset.k)];if(!o)return;
      if(o.fn)o.fn();if(o.skip){skip();return}
      if(o.next){c.classList.add("out");M.poi(M.anima(c,[{opacity:1,transform:qui},{opacity:0,transform:qui+" translateY(-10px) scale(.96)"}],"scatto",{duration:190,easing:"ease-in",fill:"forwards"}),function(){c.remove();luce.box=null;next()})}});
    if(s.final){seen();buzz(12)}
    setTimeout(function(){var m=c.querySelector(".main");if(m)try{m.focus({preventScroll:true})}catch(e){}},60);
  }
  function finish(){var o=T&&T.opt;end();if(o&&o.onEnd)o.onEnd()}
  function skip(){var o=T&&T.opt;end();if(o&&o.onSkip)o.onSkip()}
  function end(){
    if(!T)return;prova("fine");T.tok++;clearTimeout(T.lt);clearInterval(T.pi);T=null;cancelAnimationFrame(raf);luce.m=null;
    window.removeEventListener("click",onTap,true);window.removeEventListener("pointerup",onTap,true);document.removeEventListener("keydown",onKey);
    var c=co,k=c&&c.querySelector(".co-card");co=null;if(!c)return;
    if(k)M.anima(k,[{opacity:1,transform:"translate(-50%,-50%)"},{opacity:0,transform:"translate(-50%,-50%) scale(.95)"}],"scatto",{duration:180,easing:"ease-in",fill:"forwards"});
    tipOut();c.classList.add("out");c.classList.remove("on");setTimeout(function(){c.remove()},RED?0:420);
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

  /* ---------- i passi ---------- */
  function sheetOn(){return !!q("#ish.on")}
  function chiudi(){var b=document.getElementById("ishbk");if(!sheetOn()||!b)return 0;b.click();return 480}
  function cp(o,x){var r={},k;for(k in o)r[k]=o[k];for(k in x)r[k]=x[k];return r}

  /* sul telefono si aggiunge dal + in basso a destra, sul computer dal menu a sinistra */
  var ADD='#piu,#side [data-d="add"]';

  /* la prova sulla schermata vera: quello che colori non si salva e alla fine sparisce */
  function prova(x){return window.__cProva?window.__cProva(x)||0:0}
  function fv(){return document.querySelectorAll("#wcalbox .wgrid:not(.wghost) .wd.fv").length}
  function pc(){return !TOUCH}
  /* "Colora i tuoi turni": prima come si colora, poi come si ripetono, poi il resto */
  function colora(){
    return [
      {card:1,sc:"colora",before:function(){prova("inizio");return 60},title:"Colora i tuoi turni",text:"È come usare i pennarelli: scegli un turno in alto e colori i giorni in cui lo fai."},
      {sel:"#cpens .pns",tap:1,tapSel:"[data-pn]",at:function(e){return e.querySelector("[data-pn]:not(.on)")||e.querySelector("[data-pn]")},only:1,pad:6,r:26,title:"Prima scegli un turno",text:"Tocca quello che ti serve: il bordo indica il turno scelto. È solo una prova, non salvo niente.",hint:"Tocca un turno",after:620},
      {v:87,sel:"#cpens .clu",before:function(){prova("resta");return 0},pad:6,r:24,title:"Poi il luogo di lavoro",text:function(){return q("#cpens [data-lu]")?"Tocca il luogo: vale per il turno scelto, e il pallino colorato te lo ricorda. La prossima volta sarà già pronto.":"Se lavori in più posti, aggiungili qui. Poi scegli il luogo mentre colori."}},
      {sel:"#wcalbox",tap:1,tapSel:"[data-wd],[data-wcol]",pad:6,inb:14,title:"Poi tocca un giorno",text:"Il giorno prende il colore del turno, con l’ora di inizio e di fine. Se lo tocchi di nuovo, torna com’era.",hint:"Tocca un giorno",wait:function(){return fv()>0},after:760},
      {sel:"#wcalbox",free:1,swipe:1,pad:6,inb:14,title:"Tanti giorni insieme",text:function(){return pc()?"Tieni premuto il mouse e trascinalo su una riga: si colorano tutti insieme.":"Passa il dito su una riga, senza alzarlo: i giorni si colorano tutti insieme."},hint:function(){return pc()?"Trascina il mouse su più giorni":"Passa il dito su più giorni"},base:fv,done:function(b){return !document.querySelector(".wgrid.dip")&&Math.abs(fv()-b)>1},late:4500,after:800},
      cp(B.tutta,{v:94,before:null}),
      {sel:"#cundo",when:function(){return !!q("#cundo")},cc:1,tap:1,pad:6,r:18,title:"Hai sbagliato? Annulla",text:"Torna indietro di un passo alla volta. Provalo adesso.",after:700},
      {sel:"#anext",when:function(){return !!q("#anext")&&!q(".cq")},cc:1,pad:6,title:"Quando hai finito, salvi",text:"Con un tocco salvi tutti i giorni colorati, anche di mesi diversi. Finché non lo tocchi, non cambia niente."},
      {card:1,sc:"ripete",before:function(){prova("inizio");return 60},title:"Se i turni si ripetono",text:"Li colori solo la prima volta. L’app capisce come si ripetono e ti chiede se deve continuare lei.",btns:[{t:"Fammi vedere",main:1,next:1}]},
      {sel:"#wcalbox .wgrid:not(.wghost)",before:function(){return prova("sett")},pad:8,r:24,inb:14,title:"Una settimana basta",text:"Qui ho colorato dal lunedì al venerdì con lo stesso turno. I giorni con l’orario più chiaro sono quelli che l’app aggiungerebbe da sola."},
      {sel:".cq",pad:6,title:"L’app ti fa una domanda",text:"Con «Sì, continua» riempie anche le settimane successive, finché non la fermi. Con «No, solo questi» salva soltanto i giorni che hai colorato tu."},
      {sel:"#wcalbox .wgrid:not(.wghost)",before:function(){return prova("giro")},pad:8,r:24,inb:14,title:"Anche per i turni a rotazione",text:"Per esempio due mattine, due pomeriggi e due giorni liberi. Colora un giro intero e l’inizio del successivo: l’app riconosce lo schema e te lo chiede."},
      {sel:"#cpens .pps",before:function(){prova("inizio");return 0},pad:6,r:28,title:"Libero, ferie e malattia",text:"Si colorano allo stesso modo. «Togli» invece cancella quello che avevi salvato in un giorno."},
      {sel:"#cpens [data-pnew]",pad:6,title:"Un orario diverso dal solito?",text:"Con «Altro orario» scegli inizio, fine, pausa e luogo. Se lavori in due parti scegli «Spezzato». Se gli dai un nome, resta qui fra i tuoi turni."},
      {v:89,card:1,sc:"tinte",title:"Un colore per ogni turno",text:"Hai tanti turni? Dai a ognuno il suo colore: lo riconosci al volo, sui tasti e in tutto il calendario.",btns:[{t:"Fammi vedere",main:1,next:1}]},
      {v:89,sel:"#addpage [data-fved]",tap:1,pad:6,r:18,title:"Tocca Modifica",text:function(){return NUOVO?"Mattina e Pomeriggio sono due esempi: qui metti i tuoi turni veri, con orario, luogo e colore.":"Qui cambi nome, colore, orario, pausa e luogo dei tuoi turni."},wait:sheetOn,after:620},
      B.leve,
      {v:89,sel:'#ish [data-fogn="1"]',when:function(){return !!prova("doppi")},free:1,pad:6,title:"Vuoi fare prima?",text:"Tocca «Un colore a ognuno»: ogni turno prende il suo, tutti diversi. Poi cambi quelli che non ti piacciono.",done:function(){return !q('#ish [data-fogn="1"]')},late:500,poi:"#ish .iclist",after:1300},
      {v:89,sel:function(){var l=q("#ish .iclist");return l&&innerHeight-l.offsetHeight>330?l:q("#ish .fvr")},tap:1,tapSel:".fvr",at:function(e){return e.querySelector(".fvr")||e},pad:4,r:26,title:"Tocca un turno",text:"Si apre la sua scheda: il colore si sceglie lì.",hint:"Tocca un turno",wait:function(){return !!q("#fcol")},after:760},
      {v:89,sel:"#fcol",tap:1,tapSel:"[data-fc]",at:function(e){return [].filter.call(e.querySelectorAll("[data-fc]:not(.on)"),function(b){return !b.textContent})[4]||e.querySelector("[data-fc]:not(.on)")},only:1,pad:6,title:"Scegli il colore",text:function(){return tinte()?"La lettera dentro un cerchio dice chi usa già quel colore. Tocca quello che vuoi.":"Toccane uno e guarda il cerchio accanto al nome: cambia subito."},hint:"Tocca un colore",after:1000},
      {v:89,sel:"#ish [data-fok]",free:1,pad:6,title:"Ti piace? Salvalo",text:"Lo ritrovi sul tasto, nei giorni che colori e in tutto il calendario. Se invece vai avanti, non cambia niente.",done:function(){return !q("#ish [data-fok]")},late:500,poi:"#ish .iclist",after:1300},
      {card:1,sc:"ferma",before:chiudi,title:"Cambiare idea è facile",text:"Quando i turni si ripetono, sotto al calendario trovi questa scheda. Con «Cambia» li correggi, con «Ferma» smettono di ripetersi. Le ferie e i giorni segnati da te restano."}
    ]}
  var NUOVO=false;
  function tinte(){return document.documentElement.classList.contains("tinte")}

  /* le stesse cose in breve: servono dopo le scene e nel "?" dell'amministratore */
  var B={
    turno:{sel:"#cpens .pns",before:function(){prova("inizio");return 60},tap:1,tapSel:"[data-pn]",at:function(e){return e.querySelector("[data-pn]:not(.on)")||e.querySelector("[data-pn]")},only:1,pad:6,r:26,
      title:"Scegli un turno",text:"È solo una prova: non salvo niente.",hint:"Tocca un turno",after:620},
    giorni:{sel:"#wcalbox",before:function(){prova("resta");return 60},free:1,swipe:1,pad:6,inb:14,title:"Colora i giorni in cui lo fai",
      text:function(){return pc()?"Toccali uno per uno, o trascina il mouse per prenderne tanti insieme.":"Toccali uno per uno, o passa il dito per prenderne tanti insieme."},
      hint:function(){return pc()?"Trascina il mouse su più giorni":"Passa il dito su più giorni"},base:fv,done:function(b){return !document.querySelector(".wgrid.dip")&&fv()!==b},late:4500,after:1100},
    salva:{sel:"#anext",when:function(){return !!q("#anext")&&!q(".cq")},cc:1,pad:6,title:"Poi salvi",text:"Finché non tocchi qui non cambia niente. Se sbagli, «Annulla» torna indietro di un passo."},
    ripete:{sel:".cq",before:function(){return prova("sett")},pad:6,title:"Si ripete? Ci pensa l’app",text:"Colora una settimana, o un giro della tua rotazione: l’app riconosce lo schema e può continuarlo da sola."},
    altri:{sel:"#cpens .pps",before:function(){prova("inizio");return 0},pad:6,r:28,title:"Libero, ferie e malattia",text:"Si colorano allo stesso modo. Con «Togli» svuoti un giorno già salvato."},
    tutta:{sel:"#cquanto",before:function(){prova("inizio");return 60},free:1,pad:6,r:22,title:"Una settimana con un tocco",text:"Scegli «Settimana», o «Lun – Ven», poi tocca un giorno: li colora tutti insieme. In ogni casella leggi da che ora a che ora lavori."},
    leve:{sel:function(){return q("#ish .fvr:has([data-fvis])")||q("#ish [data-fvis]")},pad:4,r:24,title:"Un turno non lo fai più?",text:"Spegni la sua levetta: sparisce dai tasti, ma resta nei giorni già segnati. Quando ti serve, lo riaccendi."},
    tuoi:{sel:"#addpage [data-fved]",before:function(){prova("inizio");return 60},pad:6,r:18,title:"Metti i tuoi turni",text:"Con «Modifica» scegli nome, orario, luogo e colore di ogni turno, e spegni quelli che non fai."}
  };

  /* ---------- i percorsi ---------- */
  /* da: l'ultima versione vista, 0 per chi entra adesso: il benvenuto, la domanda di unico.js (come usi il calendario) e la prova coi colori */
  function guida(da){
    closeAll();var via=function(){seen();window.__guidaOk=1};
    if(da){window.Guida.apri({da:da,ver:VER,via:via});return}
    window.Storie.benvenuto({si:"Prova a colorare i turni",no:"Entra nell’app",via:via,poi:function(){var U=window.Unico;if(U&&U.domanda&&window.Casa.k.pref().pro===undefined)U.domanda(false,provaColora);else provaColora()}});
  }
  /* dopo le scene: la schermata vera dei turni, in cinque passi */
  function provaColora(){
    NUOVO=true;var w=vai("miei","home")();
    setTimeout(function(){if(window.UNO)window.Casa.k.P.showTab("aggiungi");else tap(ADD);run([B.turno,B.giorni,B.salva,B.ripete,cp(B.tuoi,{nt:"Ho capito"})])},w+60);
  }

  /* dal "?" in alto: solo la schermata per colorare i turni */
  function soloColora(){NUOVO=false;run(colora().concat([
    {card:1,ic:"ok",before:function(){prova("fine");return 0},title:"Ora tocca a te",text:"Colora i tuoi turni. Se ti serve, questa spiegazione è sempre qui, nel «?» in alto.",btns:[{t:"Ho capito",main:1,next:1}]}]))}
  function coloraB(){run([B.turno,B.giorni,B.salva,B.ripete,B.altri,cp(B.tuoi,{nt:"Ho capito"})])}
  function breve(){if(window.__fbAdmin)return true;var F=window.FB,u=ACC&&F&&F.auth&&F.auth.currentUser;return !!(u&&F.isAdmin(u.uid))}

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
        text:"Quando siete collegati, nel calendario trovi anche Insieme: i vostri turni e le ore libere di tutti e due.",btns:[{t:"Apri il calendario",main:1,fn:function(){end();location.href="app.html"}},{t:"Resto qui",next:1}]}
    ]);
  }

  function accountB(){
    try{history.replaceState(null,"",location.pathname)}catch(e){}
    function c(s){return function(){return !!q(s)}}
    run([
      {sel:'#modo [data-m="coppia"]',when:function(){var b=q('#modo [data-m="coppia"]');return !!b&&b.getAttribute("aria-selected")!=="true"},tap:1,pad:6,
        title:"Tocca «In coppia»",text:"Così puoi collegare il partner.",wait:c('[data-a="crea"],[data-a="condividi"],.av.pt'),maxWait:8000,after:450},
      {sel:'[data-a="crea"]',when:c('[data-a="crea"]'),cc:1,tap:1,pad:6,title:"Crea il codice",text:"Se invece ne hai già ricevuto uno, tocca Salta e scrivilo in «Ho un codice».",wait:c("#code"),maxWait:8000,after:450},
      {sel:'[data-a="condividi"]',when:c('[data-a="condividi"]'),cc:1,pad:6,title:"Mandalo al partner",text:"Appena lo scrive nel suo account, siete collegati. Gli serve anche per iscriversi.",nt:"Ho capito"}
    ]);
  }

  window.apriTutorial=function(){setTimeout(function(){closeAll();window.Guida.apri({ver:VER})},60)};
  window.apriColora=function(){if(!T)(breve()?coloraB:soloColora)()};

  /* parte da sola, finita l'animazione d'apertura: la prima volta tutta la guida, a chi c'era gia' le scene nuove */
  if(ACC){
    if(/^#guida/.test(location.hash)){var t1=Date.now();(function w(){if(q("#modo")||q("#box .btn")){setTimeout(function(){(breve()?accountB:guidaAccount)()},500);return}if(Date.now()-t1<15000)setTimeout(w,200)})()}
    return;
  }
  function decide(){
    if(!window.__fbUid||visto()>=VER||T||document.querySelector("#co,#sto,#gui")){window.__guidaOk=1;return}
    var me=window.__fbMe||{},cr=me.creato,ms=cr?(cr.toMillis?cr.toMillis():cr.seconds?cr.seconds*1000:0):0;
    if(lsGet(kOld())||visto()||(ms&&ms<RELEASE))guida(visto()||1);else guida(0);
  }
  var t0=Date.now();(function wait(){
    if(window.__fbUid&&window.__appPronto&&q("#dock,#side")&&!document.getElementById("nape")){setTimeout(decide,900);return}
    if(Date.now()-t0<20000)setTimeout(wait,200);else decide();
  })();
})();
