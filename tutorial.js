/* Tutorial a schede: si apre la prima volta che entri, e si riapre dal profilo ("Come funziona").
   Scorri a destra/sinistra, tocca il lato destro per andare avanti, "Salta" per chiudere. */
(function(){
  var IC={
    cal:'<rect x="3" y="5" width="18" height="16" rx="4"/><path d="M8 3v4M16 3v4M3 10h18"/>',
    miei:'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
    add:'<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
    insieme:'<circle cx="9" cy="9" r="3.5"/><circle cx="17" cy="10" r="2.6"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M15.5 15.2c3 0 5.5 1.7 5.5 4.8"/>',
    free:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    imp:'<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.3"/><circle cx="4.5" cy="12" r="1.3"/><circle cx="4.5" cy="18" r="1.3"/>',
    user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
    link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    swipe:'<path d="M8 12h12M16 8l4 4-4 4"/><path d="M4 7v10"/>',
    theme:'<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" stroke="none"/>'
  };
  var DOCK=[["miei","Turni"],["cal","Calendario"],["add","Aggiungi"],["insieme","Insieme"],["free","Liberi"]];
  function sv(k){return '<svg viewBox="0 0 24 24">'+IC[k]+'</svg>'}
  function dock(on,solo){return '<div class="tu-dock">'+DOCK.filter(function(d){return !solo||(d[0]!=="insieme"&&d[0]!=="free")}).map(function(d){return '<span class="'+(d[0]===on?"on":"")+'">'+sv(d[0])+'<small>'+d[1]+'</small></span>'}).join("")+'</div>'}
  function seg(on){return '<div class="tu-seg"><span class="'+(on==="t"?"on":"")+'">Turni</span><span class="'+(on==="i"?"on":"")+'">Impegni</span></div>'}

  function slides(){
    var me=window.__fbMe||{},pt=window.__fbPartner,solo=!pt,nm=(me.nome||"").split(" ")[0];
    var L=[
      {ic:"cal",t:"Ciao"+(nm?" "+nm:"")+"!",d:"Qui tieni i tuoi turni di lavoro e i tuoi impegni, sempre a portata di mano. Ti mostro come funziona in pochi passi.",x:""},
      {ic:"add",t:"Aggiungi i turni",d:"Tocca Aggiungi nella barra in basso. Scegli uno o più giorni, scrivi l’orario e, se c’è, la pausa. Puoi segnare anche i giorni liberi.",x:dock("add",solo)},
      {ic:"miei",t:"I tuoi turni",d:"In Turni trovi il turno di domani, la settimana e il riepilogo del mese con ore, domeniche e festivi. Calendario ti porta al mese intero: tocca un giorno per vederlo.",x:dock("miei",solo)},
      {ic:"imp",t:"Impegni",d:"Tocca Impegni in alto, o scorri la pagina verso sinistra, per cene, visite e appuntamenti. Ogni impegno ha una categoria con il suo colore.",x:seg("i")}
    ];
    if(pt){
      L.push({ic:"insieme",t:"Tu e "+(pt.nome||"il partner"),d:"In Insieme vedete i turni di tutti e due, uno sotto l’altro, giorno per giorno. Ognuno modifica solo i propri.",x:dock("insieme",false)});
      L.push({ic:"free",t:"Liberi insieme",d:"Liberi vi mostra le ore in cui nessuno dei due lavora. Negli Impegni puoi creare un impegno “Di coppia” che vedete entrambi.",x:dock("free",false)});
    }else if(me.modo==="coppia"){
      L.push({ic:"link",t:"Collega il partner",d:"Tocca la tua foto in alto e apri “Collega il tuo partner”. Crea un codice e mandaglielo: quando lo scrive, vedrete i turni insieme.",x:""});
    }else{
      L.push({ic:"link",t:"Anche in coppia",d:"Se vuoi vedere i turni insieme a qualcuno, tocca la tua foto in alto, apri Account e passa a “In coppia”.",x:""});
    }
    L.push({ic:"user",t:"Profilo e tema",d:"Tocca la tua foto in alto per cambiarla, aprire Account o rivedere questo tutorial. Il pulsante in alto a destra cambia tema: chiaro, scuro o automatico.",x:"",last:true});
    return L;
  }

  var REDUCED=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  function apri(){
    if(document.getElementById("tu"))return;
    var S=slides(),i=0,el=document.createElement("div");el.id="tu";el.setAttribute("role","dialog");el.setAttribute("aria-label","Come funziona");
    el.innerHTML='<div class="tu-bk"></div><div class="tu-card"><div class="tu-bars">'+S.map(function(){return '<i><b></b></i>'}).join("")+'</div>'
      +'<button type="button" class="tu-skip">Salta</button><div class="tu-body" aria-live="polite"></div>'
      +'<div class="tu-foot"><button type="button" class="tu-prev" aria-label="Indietro">‹</button><button type="button" class="tu-next">Avanti</button></div></div>';
    document.body.appendChild(el);document.documentElement.classList.add("tu-open");
    var body=el.querySelector(".tu-body"),bars=el.querySelectorAll(".tu-bars b"),next=el.querySelector(".tu-next"),prev=el.querySelector(".tu-prev");
    function show(n,dir){
      i=Math.max(0,Math.min(S.length-1,n));var s=S[i];
      body.innerHTML='<div class="tu-sl" style="--dx:'+(dir||0)*36+'px"><div class="tu-ic">'+sv(s.ic)+'</div><h2>'+s.t+'</h2><p>'+s.d+'</p>'+(s.x?'<div class="tu-x">'+s.x+'</div>':'')+'</div>';
      [].forEach.call(bars,function(b,k){b.style.width=k<=i?"100%":"0"});
      next.textContent=s.last?"Inizia":"Avanti";prev.style.visibility=i?"visible":"hidden";
    }
    function chiudi(){
      try{localStorage.setItem("turni-tutorial-"+(window.__fbUid||"x"),"1")}catch(e){}
      el.classList.add("out");document.documentElement.classList.remove("tu-open");setTimeout(function(){el.remove()},REDUCED?0:380);
    }
    next.addEventListener("click",function(){if(S[i].last)chiudi();else show(i+1,1)});
    prev.addEventListener("click",function(){show(i-1,-1)});
    el.querySelector(".tu-skip").addEventListener("click",chiudi);
    el.querySelector(".tu-bk").addEventListener("click",chiudi);
    body.addEventListener("click",function(e){var r=body.getBoundingClientRect();if(e.clientX>r.left+r.width*.6){if(S[i].last)chiudi();else show(i+1,1)}else if(e.clientX<r.left+r.width*.25&&i)show(i-1,-1)});
    var x0=null,y0=0;
    body.addEventListener("touchstart",function(e){x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
    body.addEventListener("touchend",function(e){if(x0==null)return;var dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=null;
      if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)){e.preventDefault();if(dx<0){if(S[i].last)chiudi();else show(i+1,1)}else show(i-1,-1)}});
    document.addEventListener("keydown",function k(e){if(!document.getElementById("tu")){document.removeEventListener("keydown",k);return}
      if(e.key==="ArrowRight")next.click();else if(e.key==="ArrowLeft")prev.click();else if(e.key==="Escape")chiudi()});
    show(0,0);setTimeout(function(){next.focus()},50);
  }
  window.apriTutorial=apri;

  /* la prima volta che questo utente entra, appena l'app sa chi è */
  var tries=0;(function wait(){
    if(window.__fbUid){var seen=null;try{seen=localStorage.getItem("turni-tutorial-"+window.__fbUid)}catch(e){}if(!seen)setTimeout(apri,900);return}
    if(++tries<80)setTimeout(wait,150);
  })();
})();
