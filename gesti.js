/* Dita e mouse: un motore solo per tutto quello che si tiene premuto, si trascina o si sposta di lato.
   Ogni schermata aggiunge a Casa.gesti una funzione che guarda dove hai toccato e risponde con quello che succede:
     muovi(dx,dy)  mentre ti sposti
     tieni()       se resti fermo per ms millisecondi (facoltativo)
     fine(via)     quando lasci; via e' vero se il telefono si e' ripreso il gesto, per esempio per scorrere la pagina
   Il primo che risponde vince; se risponde false non succede niente. on diventa vero quando il gesto e' partito davvero:
   da li' la pagina sotto non scorre piu', e il tocco che arriva alla fine non conta come un clic. */
(function(){
  const Casa=window.Casa,G=Casa.gesti=[];let D=null,muto=false;
  Casa.k.dito=()=>D;
  /* chi inizia un gesto da un altro (tieni premuto un riquadro e si apre la modifica) dice qui di non contare il clic */
  Casa.k.zitto=()=>{muto=true};

  document.addEventListener("pointerdown",e=>{muto=false;if(e.button||D||!e.target.closest||!e.isPrimary)return;
    let g=null;for(const f of G){const r=f(e,e.target);if(r===false)return;if(r){g=r;break}}
    if(!g)return;
    D=Object.assign(g,{p:e.pointerId,x:e.clientX,y:e.clientY,cx:e.clientX,cy:e.clientY,t:e.pointerType!=="mouse",vx:0,vy:0,tm:e.timeStamp});
    if(g.tieni)D.w=setTimeout(()=>{if(D===g&&!g.on&&!g.fermo)g.tieni()},g.ms)});
  /* la velocita' e' quella degli ultimi istanti: serve per capire se hai lanciato */
  document.addEventListener("pointermove",e=>{if(!D||e.pointerId!==D.p)return;const dt=Math.max(1,e.timeStamp-D.tm)/1000,k=Math.min(1,dt*22);
    D.vx+=((e.clientX-D.cx)/dt-D.vx)*k;D.vy+=((e.clientY-D.cy)/dt-D.vy)*k;D.tm=e.timeStamp;D.cx=e.clientX;D.cy=e.clientY;D.muovi(e.clientX-D.x,e.clientY-D.y,e)});
  function lascia(e,via){if(!D||e.pointerId!==D.p)return;const g=D;clearTimeout(g.w);if(e.timeStamp-g.tm>90)g.vx=g.vy=0;D=null;g.fine(via);if(g.on)muto=true}
  document.addEventListener("pointerup",e=>lascia(e,false));
  document.addEventListener("pointercancel",e=>lascia(e,true));
  window.addEventListener("click",e=>{if(!muto)return;muto=false;e.preventDefault();e.stopPropagation()},true);
  /* un gesto partito ferma lo scorrimento: solo dentro le zone che lo chiedono, cosi' il resto della pagina scorre leggero come prima */
  Casa.k.blocca=el=>el.addEventListener("touchmove",e=>{if(D&&D.on&&e.cancelable)e.preventDefault()},{passive:false});
  /* tenendo premuto non deve aprirsi il menu del telefono */
  document.addEventListener("contextmenu",e=>{if(e.target.closest&&e.target.closest(".n-w,.n-pz,.n-gh")&&!e.target.closest("textarea"))e.preventDefault()});
  document.addEventListener("dragstart",e=>{if(e.target.closest&&e.target.closest(".n-w,.n-pz"))e.preventDefault()});
})();
