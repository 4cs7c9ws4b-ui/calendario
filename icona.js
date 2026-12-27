/* L'icona dell'app: scura o arancione, si sceglie da Personalizza ("icona" nel documento "casa"). Una copia della scelta sta nel telefono.
   Il telefono prende l'icona quando metti l'app sulla schermata Home: chi la cambia dopo deve togliere l'app e rimetterla.
   Seguono la scelta anche il simbolo dell'apertura (classe "ico-ara" su html, vedi casa.css) e quello dell'accesso. */
(function(){
  var KEY="turni-icona",ora="notte";
  function metti(id){ora=id==="ara"?"ara":"notte";document.documentElement.classList.toggle("ico-ara",ora==="ara");
    [["link[rel='apple-touch-icon']","href"],["link[rel='icon']","href"],["link[rel='manifest']","href"],[".logo img","src"]].forEach(function(x){var e=document.querySelector(x[0]),v=e&&e.getAttribute(x[1]);if(!v)return;
      var n=v.replace(/(icona|manifest)(-ara)?(?=[-.])/,"$1"+(ora==="ara"?"-ara":""));if(n!==v)e.setAttribute(x[1],n)})}
  var k="";try{k=localStorage.getItem(KEY)||""}catch(e){}metti(k);
  document.addEventListener("DOMContentLoaded",function(){metti(ora)});
  window.Icona={L:[["notte","Scura","icona-192.png"],["ara","Arancione","icona-ara-192.png"]],ora:function(){return ora},
    /* la chiama casa.js quando arrivano le tue preferenze */
    segui:function(id){id=id==="ara"?"ara":"notte";if(id===ora)return;metti(id);try{if(id==="ara")localStorage.setItem(KEY,id);else localStorage.removeItem(KEY)}catch(e){}}}
})();
