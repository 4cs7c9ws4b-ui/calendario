/* Il colore principale dell'app. Di base e' l'arancione; si cambia da Personalizza e resta scritto nelle preferenze ("tinta" nel documento "casa").
   Una copia sta nel telefono, cosi' all'apertura il colore e' gia' quello giusto. Da un colore solo si ricavano tutti gli altri:
   quello dei testi (scuro sul bianco, chiaro sul nero), la sfumatura dei riquadri grandi e le luci. */
(function(){
  var KEY="turni-tinta",L=[["ara","Arancione","#FF8D28","#FF9230"],["cor","Corallo","#FF5A4E","#FF6459"],["rosa","Rosa","#FF2D6F","#FF4B82"],["viola","Viola","#A34FE0","#B568F0"],
    ["ind","Indaco","#5B57E8","#7B78FF"],["blu","Blu","#0A7CFF","#2A90FF"],["ver","Verde","#1FA64A","#30C65F"],["gra","Grafite","#5F6570","#8A919E"]];
  var rgb=function(h){return [1,3,5].map(function(i){return parseInt(h.substr(i,2),16)})},hex=function(c){return "#"+c.map(function(v){return ("0"+Math.round(v).toString(16)).slice(-2)}).join("")};
  var mix=function(a,b,p){return a.map(function(v,i){return v+(b[i]-v)*p})},BI=[255,255,255],NE=[0,0,0];
  function lum(c){var l=c.map(function(v){v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*l[0]+.7152*l[1]+.0722*l[2]}
  function con(a,b){var x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
  /* va verso il nero o verso il bianco finche' si legge abbastanza bene */
  function fino(c,verso,su,k){for(var p=0;p<.9;p+=.02){var m=mix(c,verso,p);if(con(m,su)>=k)return m}return mix(c,verso,.9)}
  function voci(h,scuro){var c=rgb(h),r=function(x){return x.map(Math.round).join()},c1=mix(c,BI,.3),c3=mix(c,NE,.14);
    return "--red:"+h+";--acr:"+r(c)+";--ac0:"+hex(mix(c,BI,.52))+";--ac1:"+hex(c1)+";--ac1r:"+r(c1)+";--ac3:"+hex(c3)+";--ac3r:"+r(c3)
      +";--er1:"+hex(fino(c,NE,BI,scuro?3.6:3.3))+";--er2:"+hex(fino(mix(c,NE,.12),NE,BI,scuro?5.8:5))
      +";--n-ors:"+hex(scuro?mix(c,[28,28,30],.74):mix(c,BI,.82))+";--n-ort:"+hex(scuro?fino(c,BI,[44,44,46],6.4):fino(c,NE,BI,5.4))+";--ort:"+hex(scuro?fino(c,BI,[28,28,30],6.4):fino(c,NE,BI,5.4))}
  var ora="ara";
  function metti(id){var v=L.filter(function(x){return x[0]===id})[0]||L[0],s=document.getElementById("tinta");ora=v[0];
    if(!s){s=document.createElement("style");s.id="tinta";document.head.appendChild(s)}
    /* l'arancione e' gia' scritto nei fogli di stile */
    s.textContent=ora==="ara"?"":"html:root{"+voci(v[2])+"}html:root[data-theme=\"dark\"]{"+voci(v[3],1)+"}"}
  function tieni(id){try{if(id==="ara")localStorage.removeItem(KEY);else localStorage.setItem(KEY,id)}catch(e){}}
  var k="ara";try{k=localStorage.getItem(KEY)||"ara"}catch(e){}metti(k);
  window.Tinta={L:L,voci:voci,ora:function(){return ora},
    /* la chiama casa.js quando arrivano le tue preferenze */
    segui:function(id){if(!L.some(function(x){return x[0]===id}))id="ara";if(id!==ora){metti(id);tieni(id)}}}
})();
