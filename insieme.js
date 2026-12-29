/* Insieme: i turni tuoi e quelli del partner. In cima si sceglie fra Giorni (quando siete liberi tutti e due, il giorno scelto, la settimana e il mese) e Ore libere.
   La settimana, il mese e le ore libere le disegna app.html; qui ci sono il selettore, il riquadro arancione, la scheda del giorno e i totali della settimana. */
(function(){
  const Casa=window.Casa,K=Casa.k,{M,P,$,lim,esc,cap,ic,iso,hm,num,plu,lungo,nome,dist,turno,lav,oltre,oraT,scelta,titoloG,h5,AZ}=K;

  /* ================================ Giorni | Ore libere ================================
     Le schermate sono due, il selettore sta in tutte e due nello stesso punto: cambiando resta fermo e si muove solo la pillola (casa.js, entra) */
  function testa(t){const b=$(`[data-page="${t}"]>.n-ins`);
    if(b&&!b.firstChild)b.innerHTML=`<div class="n-seg">${scelta("ins",[["insieme",ic("sett")+"Giorni"],["liberi",ic("clk")+"Ore libere"]],t,"Cosa vedere insieme")}</div>`;return b}
  document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest('[data-ps="ins"]');if(!b||b.dataset.v===P.tab)return;M.vibra(4);P.showTab(b.dataset.v)});
  const prima=Casa.vista;
  Casa.vista=p=>{if(prima)prima(p);const b=$(":scope>.n-ins",p);if(b&&b.firstChild)P.cpPlace(b,true)};
  addEventListener("resize",()=>{if(P.tab==="insieme"||P.tab==="liberi")P.cpPlace($(`[data-page="${P.tab}"]>.n-ins`),true)});

  /* ================================ il prossimo giorno libero insieme ================================ */
  Casa.insieme=()=>{const b=testa("insieme"),k=K.insieme(),n=k?dist(k):0,e=$(".n-hero",b);if(!b)return;
    const h=k?`<div><p>Il prossimo giorno libero insieme</p><h2>${cap(n<2?nome(k):lungo(k))}</h2><p>${n===0?"Oggi siete liberi tutti e due":n===1?"Manca un giorno":"Mancano "+n+" giorni"}</p></div>${ic("dx")}`
      :"<div><p>Il prossimo giorno libero insieme</p><h2>Ancora nessuno</h2><p>Nei turni che avete scritto finora</p></div>";
    if(b.__h===h)return;b.__h=h;
    const x=K.crea(k?`<button type="button" class="n-hero" data-na="insgg" data-k="${k}">${h}</button>`:`<section class="n-hero">${h}</section>`);
    if(!e)b.append(x);else M.rimpiazza(e,x)};
  AZ.insgg=b=>{M.vibra(6);P.selectDay(b.dataset.k)};

  /* ================================ il giorno scelto ================================ */
  const px=h=>(lim(h,5,24)-5)/.19;
  /* il nome, le ore scritte per intero e la stessa giornata su una riga, dalle 5 a mezzanotte */
  function persona(n,k,altro){const t=turno(k,altro),l=lav(t)?P.pc(t.x):null;let i="";
    if(lav(t)&&t.s&&t.e){i=P.parti(t.x).map(p=>{const a=px(hm(p[0])),b=px(hm(p[1])<=hm(p[0])?24:hm(p[1]));return `<i style="left:${Math.min(a,94).toFixed(1)}%;width:${Math.max(6,b-a).toFixed(1)}%"></i>`}).join("")}
    return `<div class="n-pe${altro?" pt":""}"><p><b>${esc(n)}</b>${l?`<span class="n-tag" style="--c:${l.c}">${esc(l.n)}</span>`:""}<span>${lav(t)?(t.sp?P.parti(t.x).map(p=>h5(p[0])+"–"+h5(p[1])).join(", ")+", ":t.s?oraT(t)+", ":"")+num(P.hours(t.x))+" h":t?{lib:"Libero",fer:"Ferie",mal:"Malattia"}[t.t]:"Non ancora scritto"}</span></p><div class="n-pl5">${i}</div></div>`}
  /* in fondo le ore libere insieme: la riga c'e' sempre, cosi' cambiando giorno quello che sta sotto non si muove */
  function comuni(k){const R=P.fwins(k),h=m=>h5(P.hhmm(Math.min(1439,m)));
    if(P.freeBoth(k))return "Siete liberi tutto il giorno";
    return !R?"":R.length?"Liberi insieme "+R.map(r=>r[1]>=1380?"dalle "+h(r[0]):h(r[0])+" – "+h(r[1])).join(" e "):""}
  Casa.insGiorno=k=>`${titoloG(k)}<div class="n-bx n-in2">${persona(P.fn1(P.myName())||"Tu",k)}${persona(P.fn1(P.hisName()),k,true)}<p class="n-in3">${comuni(k)?`<span class="n-tag" style="--c:var(--mint)">${comuni(k)}</span>`:P.fwins(k)?"Nessuna ora libera insieme":"Mancano i turni di questo giorno"}</p></div>`;

  /* ================================ ore libere: i totali della settimana ================================ */
  Casa.libere=w=>{testa("liberi");let h=0,n=0;
    for(let i=0;i<7;i++){const k=iso(P.addDays(w,i)),R=P.fwins(k);if(!R)continue;h+=R.reduce((a,r)=>a+r[1]-r[0],0)/60;if(!P.me[k]&&!P.other[k])n++}
    M.conta($("#ftot"),num(h));const e=$("#ftot2"),t=n?plu(n,"giorno intero","giorni interi"):"";if(e.textContent!==t)M.sciogli(e,()=>{e.textContent=t},200)};
})();
