/* scelta del tema: automatico (dal telefono), chiaro, scuro */
(function(){
  var KEY="turni-tema",mq=window.matchMedia?matchMedia("(prefers-color-scheme: dark)"):null;
  function get(){var p=null;try{p=localStorage.getItem(KEY)}catch(e){}return p==="light"||p==="dark"?p:"auto"}
  function set(p){window.__tema=p;try{if(p==="auto")localStorage.removeItem(KEY);else localStorage.setItem(KEY,p)}catch(e){}apply()}
  function apply(){var p=window.__tema||get(),t=p==="auto"?(mq&&mq.matches?"dark":"light"):p;document.documentElement.setAttribute("data-theme",t);sync()}
  window.__tema=window.__tema||get();
  if(mq){if(mq.addEventListener)mq.addEventListener("change",apply);else if(mq.addListener)mq.addListener(apply)}
  var IC={auto:'<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" stroke="none"/>',
    light:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/>',
    dark:'<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>'};
  var NM={auto:"Automatico",light:"Chiaro",dark:"Scuro"};
  var wrap=document.querySelector(".wrap");if(!wrap){apply();return}
  var btn=document.createElement("button");btn.type="button";btn.className="thm";btn.setAttribute("aria-haspopup","menu");btn.setAttribute("aria-expanded","false");
  var menu=document.createElement("div");menu.className="thmenu";menu.setAttribute("role","menu");menu.hidden=true;
  menu.innerHTML='<p>Aspetto</p>'+["auto","light","dark"].map(function(k){return '<button type="button" role="menuitemradio" data-tema="'+k+'" aria-checked="false"><svg viewBox="0 0 24 24">'+IC[k]+'</svg><span>'+NM[k]+(k==="auto"?' <small style="color:var(--mut);font-weight:500">(come il telefono)</small>':'')+'</span><span class="ck">✓</span></button>'}).join("");
  wrap.appendChild(btn);wrap.appendChild(menu);
  /* sul computer il tasto sta in fondo al menu a sinistra; con la finestra stretta torna in alto a destra */
  var mqD=window.matchMedia?matchMedia("(min-width:1000px)"):null;
  function posto(){var f=mqD&&mqD.matches&&document.querySelector("#side .sdft"),h=f||wrap,sm=menu.querySelector("small");
    if(btn.parentNode!==h){menu.hidden=true;btn.setAttribute("aria-expanded","false");h.appendChild(btn);h.appendChild(menu)}
    if(sm)sm.textContent=f?"(come il computer)":"(come il telefono)"}
  window.__temaPosto=posto;posto();
  if(mqD){if(mqD.addEventListener)mqD.addEventListener("change",posto);else if(mqD.addListener)mqD.addListener(posto)}
  function sync(){if(!btn)return;var p=window.__tema||"auto";btn.innerHTML='<svg viewBox="0 0 24 24">'+IC[p]+'</svg>';btn.setAttribute("aria-label","Aspetto: "+NM[p]);
    menu.querySelectorAll("[data-tema]").forEach(function(b){b.setAttribute("aria-checked",String(b.dataset.tema===p))})}
  var RED=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  function open(){menu.hidden=false;btn.setAttribute("aria-expanded","true");if(menu.animate&&!RED)menu.animate([{opacity:0,transform:"scale(.85) translateY("+(btn.parentNode===wrap?-6:6)+"px)"},{opacity:1,transform:"none"}],{duration:380,easing:"cubic-bezier(.3,1.25,.5,1)"})}
  function close(){if(menu.hidden)return;btn.setAttribute("aria-expanded","false");if(menu.animate&&!RED){menu.animate([{opacity:1,transform:"none"},{opacity:0,transform:"scale(.9)"}],{duration:160,easing:"ease-in"}).onfinish=function(){menu.hidden=true}}else menu.hidden=true}
  btn.addEventListener("click",function(e){e.stopPropagation();menu.hidden?open():close()});
  menu.addEventListener("click",function(e){var b=e.target.closest("[data-tema]");if(!b)return;e.stopPropagation();set(b.dataset.tema);setTimeout(close,180)});
  document.addEventListener("click",function(e){if(!menu.hidden&&!menu.contains(e.target)&&e.target!==btn)close()});
  document.addEventListener("keydown",function(e){if(e.key==="Escape")close()});
  apply();
})();
