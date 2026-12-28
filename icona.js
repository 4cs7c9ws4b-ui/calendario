/* L'icona dell'app: scura o in uno dei colori dell'app, si sceglie da Personalizza ("icona" nel documento "casa"). Una copia della scelta sta nel telefono.
   Il telefono prende l'icona quando metti l'app sulla schermata Home: chi la cambia dopo deve togliere l'app e rimetterla.
   Seguono la scelta anche il simbolo dell'apertura (classe "ico-<colore>" su html, vedi casa.css) e quello dell'accesso.
   Ogni colore ha i suoi file: icona-<colore>-180, 192 e 512, manifest-<colore> e vetro-<colore>; la scura non ha il colore nel nome. */
(function(){
  var KEY="turni-icona",ora="notte",L=[["notte","Scura"],["ara","Arancione"],["cor","Corallo"],["rosa","Rosa"],["viola","Viola"],["ind","Indaco"],["blu","Blu"],["ver","Verde"],["gra","Grafite"]];
  function buona(id){return L.some(function(x){return x[0]===id})?id:"notte"}
  function nome(tipo,id){return tipo+(id==="notte"?"":"-"+id)}
  function metti(id){var C=document.documentElement.classList;C.remove("ico-"+ora);ora=buona(id);if(ora!=="notte")C.add("ico-"+ora);
    [["link[rel='apple-touch-icon']","href"],["link[rel='icon']","href"],["link[rel='manifest']","href"],[".logo img","src"]].forEach(function(x){var e=document.querySelector(x[0]),v=e&&e.getAttribute(x[1]);if(!v)return;
      var n=v.replace(/(icona|manifest)(-[a-z]+)?(?=[-.])/,function(_,t){return nome(t,ora)});if(n!==v)e.setAttribute(x[1],n)})}
  var k="";try{k=localStorage.getItem(KEY)||""}catch(e){}metti(k);
  document.addEventListener("DOMContentLoaded",function(){metti(ora)});
  window.Icona={L:L,buona:buona,ora:function(){return ora},file:function(id){return nome("icona",id)+"-192.png"},vetro:function(){return nome("vetro",ora)+".webp"},
    /* la chiama casa.js quando arrivano le tue preferenze */
    segui:function(id){id=buona(id);if(id===ora)return;metti(id);try{if(id==="notte")localStorage.removeItem(KEY);else localStorage.setItem(KEY,id)}catch(e){}}}
})();
