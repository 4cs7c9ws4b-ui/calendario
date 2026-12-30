/* I conti del mese e la schermata Riepilogo: Totali (lavoro, notturni, festivi, assenze, settimane, luoghi) e Giorno per giorno.
   I numeri sono quelli di repData in app.html, la stessa funzione che riempie i riquadri sopra al mese: qui si leggono solo in un altro modo. */
(function(){
  const Casa=window.Casa,K=Casa.k,{M,P,$,$$,lim,esc,cap,ic,q,da,oggiK,dow,hh,h5,num,plu,corto,dateIn,turno,notturno,colT,AZ,scelta,inVista,cascata}=K;

  /* ================================ i conti del mese ================================ */
  let C={};
  K.contiVia=()=>{C={}};
  const conti=K.conti=(y,m)=>{const k=y+"-"+m;if(C[k])return C[k];
    const R=P.repData(y,m),S=R.S,V=R.L.filter(r=>r.t==="lav"&&!r.off),di=t=>R.L.filter(r=>r.t===t).map(r=>r.k),ore=L=>L.reduce((a,r)=>a+r.h,0),gg=L=>L.map(r=>r.k),N=V.filter(r=>notturno(turno(r.k))),
      c={y,m,L:R.L,ore:S.h,noh:S.not,nog:S.notn,nth:ore(N),doh:S.domh,feh:S.festh,tur:gg(V),not:gg(N),dom:gg(V.filter(r=>r.dom&&!r.hol)),fest:gg(V.filter(r=>r.hol)),fer:di("fer"),mal:di("mal"),lib:di("lib"),sett:{},luo:{}};
    R.L.forEach(r=>{const w=P.weekKey(r.k);c.sett[w]=(c.sett[w]||0)+(r.t==="lav"&&!r.off?r.h:0)});
    V.forEach(r=>{const l=r.a.luogo;if(l){const x=c.luo[l]=c.luo[l]||{n:0,h:0};x.n++;x.h+=r.h}});
    return C[k]=c};
  /* le ore di ogni settimana del mese, in barre; quella di oggi e' piena */
  K.barre=R=>{const W=Object.entries(R.sett).sort(),m=Math.max(1,...W.map(x=>x[1])),k=P.weekKey(oggiK()),u=new Date(R.y,R.m+1,0).getDate();
    return `<div class="n-br">${W.map(([w,h])=>{const d=da(w),f=P.addDays(d,6),a=d.getMonth()===R.m?d.getDate():1,b=f.getMonth()===R.m?f.getDate():u;return `<div${w===k?' class="og"':""}><b>${num(h)}</b><i style="height:${(h/m*100).toFixed(1)}%"></i><span>${a===b?a:a+"–"+b}</span></div>`}).join("")}</div>`};
  /* le strisce dei luoghi: quanto hai lavorato in ognuno */
  K.strisce=(R,L,testo)=>{const m=Math.max(1,...L.map(l=>(R.luo[l.id]||{h:0}).h));
    return L.map(l=>{const x=R.luo[l.id]||{n:0,h:0};return `<div style="--c:${l.col};--p:${(x.h/m*100).toFixed(0)}"><span>${esc(l.nome)}</span><span>${testo(x)}</span><i></i></div>`}).join("")};
  /* dal riepilogo al calendario, sul giorno toccato */
  K.alGiorno=k=>{P.giorno(k);P.renderAll();if(P.tab==="miei")P.tvSet("month",true);else{P.tvSet("month",false);P.showTab("miei")}};

  /* ================================ la schermata ================================ */
  const RI={v:"tot",f:"tutti"},FIL=[["tutti","Tutti"],["lav","Lavoro"],["lib","Liberi"],["fer","Ferie"],["mal","Malattia"],["dom","Domeniche"],["fest","Festivi"],["not","Notturne"]];
  const passa={tutti:()=>true,lav:r=>r.t==="lav",lib:r=>r.t==="lib",fer:r=>r.t==="fer",mal:r=>r.t==="mal",dom:r=>r.t==="lav"&&r.dom&&!r.hol,fest:r=>r.t==="lav"&&!!r.hol,not:r=>r.t==="lav"&&r.n>0};
  const mese=()=>conti(P.cur.y,P.cur.m),dalle=()=>`dalle ${h5(P.NOT.da)} alle ${h5(P.NOT.a)}`;

  /* ---------- totali ---------- */
  /* una riga: il numero grande a destra; toccandola si aprono i suoi giorni, oppure si va all'elenco gia' filtrato */
  const voce=(k,g,c,t,s,n,u,L,h,f)=>`<button type="button" class="n-voce" ${f?`data-na="gg" data-f="${f}"`:'data-na="dett" aria-expanded="false"'}${f||L.length?"":" disabled"}>${q(g,c)}<span><b>${t}</b><small>${s}</small></span><strong><span class="n-num" data-n="${k}">${num(n)}</span><small>${u}</small>${h?`<em>${num(h)} ore</em>`:""}</strong>${ic("dx").replace("<svg",'<svg class="n-fr"')}</button>${f?"":`<div class="n-det"><div>${L.map(d=>`<button type="button" data-na="algiorno" data-k="${d}" tabindex="-1">${corto(d)}</button>`).join("")}</div></div>`}`;
  function totali(){const R=mese(),g=n=>n===1?"giorno":"giorni",t=n=>n===1?"turno":"turni",L=P.myPl().filter(l=>R.luo[l.id]),nd=dateIn;
    return `<section class="n-rie"><h3>Lavoro</h3>${voce("tur","lavoro","var(--n-or)","Turni lavorati","in tutto il mese",R.tur.length,t(R.tur.length),R.tur)}${voce("ore","clk","var(--n-or)","Ore lavorate","pause escluse",R.ore,"ore",0,0,"tutti")}${voce("noh","notte","var(--n-notte)","Ore notturne",dalle()+(R.nog?", in "+plu(R.nog,"turno","turni"):""),R.noh,"ore",0,0,"not")}</section>
      <section class="n-rie"><h3>Di questi turni</h3>${voce("not","notte","var(--n-notte)","Turni di notte",nd(R.not)||"nessuno",R.not.length,t(R.not.length),R.not,R.nth)}${voce("fest","stella","#EC4590","Festivi",nd(R.fest)||"nessuno",R.fest.length,t(R.fest.length),R.fest,R.feh)}${voce("dom","sole","#FF9500","Domeniche",nd(R.dom)||"nessuna",R.dom.length,t(R.dom.length),R.dom,R.doh)}</section>
      <section class="n-rie"><h3>Assenze e riposi</h3>${voce("fer","ferie","var(--fer)","Ferie",nd(R.fer)||"nessun giorno",R.fer.length,g(R.fer.length),R.fer)}${voce("mal","mal","var(--mal)","Malattia",nd(R.mal)||"nessun giorno",R.mal.length,g(R.mal.length),R.mal)}${voce("lib","tazza","var(--mint)","Giorni liberi","riposi del mese",R.lib.length,g(R.lib.length),R.lib)}</section>
      <section class="n-rie n-rb"><h3>Ore per settimana</h3>${K.barre(R)}</section>
      ${L.length?`<section class="n-rie"><h3>Dove hai lavorato</h3><div class="n-lu">${K.strisce(R,L,x=>`${plu(x.n,"turno","turni")}, ${num(x.h)} ore`)}</div></section>`:""}`}

  /* ---------- giorno per giorno ---------- */
  function riga(r){const lav=r.t==="lav",a=r.a,not=RI.f==="not",so=[],l=lav?P.pc(a):null,p=lav?Number(a.pausa)||0:0;
    if(lav){so.push(not?"su "+num(r.h)+" ore di turno":p?p<1?"pausa "+Math.round(p*60)+" min":"pausa "+num(p)+(p===1?" ora":" ore"):"senza pausa");if(l)so.push(esc(l.n))}
    if(r.hol)so.push(esc(r.hol));if(r.off)so.push("luogo spento, non conta");
    return `<button type="button" class="n-gior ${r.t}${r.off?" spento":""}${r.k===oggiK()?" og":""}" data-na="algiorno" data-k="${r.k}" style="--c:${lav?colT(turno(r.k)):{lib:"var(--mint)",fer:"var(--fer)",mal:"var(--mal)"}[r.t]||"var(--sep)"}"><span class="n-gd${r.hol||r.dom?" fe":""}"><small>${P.GB[r.d.getDay()]}</small><b>${r.d.getDate()}</b></span><i class="n-ba"></i><span class="n-gt"><b>${lav?P.TIME.test(a.start||"")?hh(a.start)+" – "+hh(a.end||""):num(r.h)+" ore":{lib:"Libero",fer:"Ferie",mal:"Malattia"}[r.t]||"Nessun turno"}</b>${so.length?`<small>${cap(so.join(", "))}</small>`:""}</span><span class="n-go"><b>${lav?num(not?r.n:r.h)+" h":"–"}</b>${lav&&!not&&r.n?`<small>${num(r.n)} di notte</small>`:""}</span></button>`}
  /* il numero grande in cima segue il filtro scelto */
  function capo(){const R=mese(),g=n=>n===1?"giorno":"giorni",v=(L,s)=>L.length?dateIn(L):s,f=RI.f,
      [n,u,s]={tutti:[R.ore,"ore",`in ${plu(R.tur.length,"turno","turni")}, di cui ${num(R.noh)} di notte`],lav:[R.tur.length,R.tur.length===1?"turno":"turni",num(R.ore)+" ore, pause escluse"],lib:[R.lib.length,g(R.lib.length)+(R.lib.length===1?" libero":" liberi"),"riposi del mese"],
        fer:[R.fer.length,g(R.fer.length)+" di ferie",v(R.fer,"nessun giorno")],mal:[R.mal.length,g(R.mal.length)+" di malattia",v(R.mal,"nessun giorno")],
        dom:[R.doh,"ore",`in ${plu(R.dom.length,"domenica","domeniche")}${R.dom.length?", "+dateIn(R.dom):""}`],fest:[R.feh,"ore",`in ${plu(R.fest.length,"festivo","festivi")}${R.fest.length?", "+dateIn(R.fest):""}`],not:[R.noh,"ore di notte",`in ${plu(R.nog,"turno","turni")}, ${dalle()}`]}[f];
    return `<div class="n-gca"><div><div class="n-tot"><span class="n-num">${num(n)}</span><small>${u}</small></div><p>${s}</p></div>${f==="not"&&P.puoi()?'<button type="button" class="n-pil" data-notte="1">Cambia orario</button>':""}</div>`}
  /* tutti i giorni si leggono a settimane, ognuna con le sue ore; i filtri fanno una lista sola */
  function lista(){const L=mese().L.filter(passa[RI.f]);if(!L.length)return '<div class="n-bx n-vuo">Nessun giorno da mostrare</div>';
    if(RI.f!=="tutti"&&RI.f!=="lav")return `<div class="n-gse una" style="--r:${Math.ceil(L.length/2)}">${L.map(riga).join("")}</div>${RI.f==="not"?'<p class="n-pie">Se fai una pausa, si toglie prima dalle ore di giorno.</p>':""}`;
    const W={};L.forEach(r=>{const w=P.weekKey(r.k);(W[w]=W[w]||[]).push(r)});
    return `<div class="n-gsw">${Object.values(W).map(w=>{const a=w[0].d.getDate(),b=w[w.length-1].d.getDate(),V=w.filter(r=>r.t==="lav"&&!r.off);
      return `<section class="n-gse"><header class="n-ghd"><b>${a===b?"":a+" – "}${b} ${P.MESI[w[0].d.getMonth()]}</b><span>${V.length?plu(V.length,"turno","turni")+", ":""}<b>${num(V.reduce((x,r)=>x+r.h,0))} h</b></span></header>${w.map(riga).join("")}</section>`}).join("")}</div>`}

  /* ---------- la pagina ---------- */
  const corpo=()=>RI.v==="gg"?`<div class="n-rgg">${capo()}${lista()}</div>`:`<div class="n-rg3">${totali()}</div>`;
  const titolo=()=>cap(P.MESI[P.cur.m])+" "+P.cur.y,box=()=>$("#nriep"),dentroR=()=>$(".n-rco",box());
  const filtri=()=>`<div class="n-fil" role="group" aria-label="Quali giorni mostrare"><div><i></i>${FIL.map(([f,n])=>`<button type="button" data-na="filtro" data-f="${f}" aria-pressed="${RI.f===f}">${n}</button>`).join("")}</div></div>`;
  function costruisci(){const b=box();
    b.innerHTML=`<div class="n-nav"><b>${titolo()}</b><button type="button" class="n-ogg" data-na="riepoggi" hidden>Oggi</button><span><button type="button" class="n-rb1" data-na="riepm" data-n="-1" aria-label="Mese prima">${ic("sx")}</button><button type="button" class="n-rb1" data-na="riepm" data-n="1" aria-label="Mese dopo">${ic("dx")}</button></span></div>
      <div class="n-rse"><div class="n-seg">${scelta("rv",[["tot",ic("riep")+"Totali"],["gg",ic("sett")+"Giorno per giorno"]],RI.v,"Come vedere il mese")}</div></div><div class="n-rco"></div>`;
    b.__m=P.cur.y*12+P.cur.m;b.__v="";scrivi(true)}
  /* mette in pagina il contenuto giusto; subito: senza passaggi */
  function scrivi(subito){const b=box(),c=dentroR(),h=corpo(),n=P.today.getFullYear()*12+P.today.getMonth(),r=$(".n-rse",b);
    let f=$(".n-fil:not(.mv)",r);
    if(RI.v==="gg"&&!f){r.append(K.crea(filtri()));posFil(true)}else if(RI.v!=="gg"&&f){if(!subito)M.esci(f,0,6);f.remove()}
    $(".n-ogg",b).hidden=P.cur.y*12+P.cur.m===n;
    if(b.__h!==h){b.__h=h;c.innerHTML=h}}
  Casa.riepMese=()=>({y:P.cur.y,m:P.cur.m});
  Casa.riepilogo=()=>{const b=box();if(!b||!P.VISTA)return;K.contiVia();if(!b.firstChild){costruisci();return}
    const m=P.cur.y*12+P.cur.m,h=corpo(),t=$(".n-nav>b",b);
    if(b.__m!==m){t.textContent=titolo();b.__m=m}
    if(b.__h===h)return;
    /* i numeri cambiano sotto gli occhi: quelli di prima corrono ai nuovi */
    const vivo=M.visto(b),c=dentroR(),U={};if(vivo)$$(".n-num",c).forEach((e,i)=>{U[e.dataset.n||i]=M.misN(e)});
    if(vivo)M.sciogli(c,()=>scrivi(true),240);else scrivi(true);
    if(vivo)$$(".n-num",c).forEach((e,i)=>{const x=U[e.dataset.n||i];if(x&&!x.b)return;if(x&&x.t!==(e.textContent.match(/^[\d,]+/)||[""])[0])M.gira(e,x)})};
  /* la pillola dei filtri scivola e si allarga quanto serve, senza deformarsi */
  function posFil(subito){const f=$(".n-fil:not(.mv)",box());if(!f||!f.getClientRects().length)return;const w=f.firstElementChild,i=$("i",w),b=$('[aria-pressed="true"]',w);if(!b)return;
    if(subito)i.style.transition="none";i.style.clipPath=`inset(0 ${Math.max(0,w.clientWidth-b.offsetLeft-b.offsetWidth)}px 0 ${b.offsetLeft}px round 99px)`;if(subito){i.offsetWidth;i.style.transition=""}
    const x=lim(b.offsetLeft-(f.clientWidth-b.offsetWidth)/2,0,Math.max(0,f.scrollWidth-f.clientWidth));if(subito||M.RED.matches)f.scrollLeft=x;else f.scrollTo({left:x,behavior:"smooth"})}
  Casa.riepVista=()=>{const b=box();if(!b||!b.firstChild)return;P.cpPlace(b,true);posFil(true)};
  addEventListener("resize",()=>{if(P.VISTA&&P.tab==="riepilogo")Casa.riepVista()});

  /* cambia quello che si vede: quello di prima sfuma, i riquadri nuovi entrano a cascata e i numeri girano */
  function cambia(x){const c=dentroR(),n0=RI.v==="gg"?$(".n-gca .n-num",c):null,m0=n0?M.misN(n0):null;M.esci(c,x||0);scrivi();
    const n=$(".n-gca .n-num",c),uguale=n&&m0&&m0.t===n.textContent;
    entraR(c,x||0,n&&m0?n:null);if(n&&m0&&!uguale)M.gira(n,m0)}
  function entraR(c,x,salta){if(M.RED.matches)return;const L=$$(".n-gca,.n-gse,.n-rie,.n-vuo",c).filter(inVista),N=$$(".n-num",c).filter(e=>e!==salta&&inVista(e)).map(e=>[e,M.misN(e)]);
    L.forEach((e,i)=>{const d=40+Math.min(i,8)*44;M.anima(e,[{opacity:0,transform:x?`translateX(${x}px)`:"translateY(22px) scale(.985)"},{opacity:1,transform:"none"}],"morbida",{delay:d});if(!e.matches(".n-gca"))K.dentro(e,d+110)});
    N.forEach(([e,m])=>{if(m&&/[1-9]/.test(m.t))M.gira(e,null,260,m)})}
  Casa.riepVa=n=>{if(!n)return;const d=new Date(P.cur.y,P.cur.m+n,1);P.mese(d.getFullYear(),d.getMonth());P.sideSoon();const b=box(),t=$(".n-nav>b",b),x=n>0?26:-26;K.contiVia();
    M.scambia(t,()=>{t.textContent=titolo()},x*.8,0);b.__m=P.cur.y*12+P.cur.m;cambia(x)};
  function filtra(f){if(RI.f===f)return;RI.f=f;$$(".n-fil:not(.mv) button",box()).forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.f===f)));posFil();M.vibra(4);cambia()}
  function vista(v){if(RI.v===v)return;RI.v=v;$$('[data-ps="rv"]',box()).forEach(b=>b.setAttribute("aria-selected",String(b.dataset.v===v)));P.cpPlace(box(),false);
    const c=dentroR();M.esci(c);scrivi();const f=$(".n-fil:not(.mv)",box());if(f){posFil(true);M.anima(f,[{opacity:0,transform:"translateY(-8px)"},{opacity:1,transform:"none"}])}
    window.scrollTo({top:0,behavior:M.RED.matches?"auto":"smooth"});entraR(c,0)}
  /* dagli altri schermi: apre il giorno per giorno gia' sul filtro giusto; senza filtro apre i totali */
  Casa.riepApri=f=>{RI.v=f?"gg":"tot";if(f)RI.f=f;const b=box();if(b.firstChild){b.replaceChildren();b.__h=""}P.showTab("riepilogo")};

  Object.assign(AZ,{
    /* dal Riepilogo cambia vista, dalle altre schermate ci porta */
    gg:b=>{if(P.tab!=="riepilogo"){Casa.riepApri(b.dataset.f);return}RI.f=b.dataset.f;vista("gg")},
    dett:b=>{const d=b.nextElementSibling,v=!d.classList.contains("ap");M.piega([d],()=>d.classList.toggle("ap",v));b.setAttribute("aria-expanded",String(v));$$("button",d).forEach((x,i)=>{x.tabIndex=v?0:-1;if(v)M.anima(x,[{opacity:0,scale:".6"},{opacity:1,scale:"1"}],"gioia",{delay:40+Math.min(i,12)*22})});M.vibra(4)},
    algiorno:b=>K.alGiorno(b.dataset.k),
    filtro:b=>filtra(b.dataset.f),
    riepm:b=>{M.vibra(4);Casa.riepVa(+b.dataset.n)},
    riepoggi:()=>Casa.riepVa(P.today.getFullYear()*12+P.today.getMonth()-P.cur.y*12-P.cur.m)});
  document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest('#nriep [data-ps="rv"]');if(b){M.vibra(4);vista(b.dataset.v)}});
  /* frecce della tastiera e dito: il mese scorre di lato */
  let T=null;
  document.addEventListener("touchstart",e=>{const c=e.target.closest&&e.target.closest(".n-rco");T=c&&e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null},{passive:true});
  document.addEventListener("touchend",e=>{if(!T)return;const t=e.changedTouches[0],dx=t.clientX-T.x,dy=t.clientY-T.y;T=null;if(Math.abs(dx)>64&&Math.abs(dx)>Math.abs(dy)*2)Casa.riepVa(dx<0?1:-1)},{passive:true});
})();
