/* Il tutorial come le schermate di benvenuto di Apple: un telefono che fa vedere l'app, un titolo, i puntini e «Continua».
   Va avanti da solo; si scorre di lato, e tenendo premuto si ferma. Alla fine si passa alla guida che c'e' gia', quella dove si prova davvero.
   Tutto quello che si muove in una scena e' un'animazione del browser: cosi' la pausa le ferma tutte insieme, barra compresa.
   OGNI NOVITA' VUOLE LA SUA SCENA: le righe di «Novità» stanno in NOV, e in guida() va la scena per chi entra la prima volta. I passi da provare stanno in tutorial.js. */
window.Storie=(function(){
  const M=window.Moto,RED=M.RED,svg=(d,c)=>`<svg viewBox="0 0 24 24"${c?` class="${c}"`:""} aria-hidden="true">${d}</svg>`,OK='<path pathLength="1" d="M5 12.800l4.600 4.600L19 7.300"/>',
    C={M:"var(--cyan)",P:"var(--vio)",L:"var(--mint)",N:"var(--n-notte)",R:"#FF2D55"},E="cubic-bezier(.22,1,.36,1)";
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  let S=null;

  /* gli attrezzi di una scena: b e' il riquadro, tutto parte da t millesimi */
  function banco(b){const $=s=>b.querySelector(s),$$=s=>[...b.querySelectorAll(s)];
    const va=(e,f,t,m,o)=>{if(!e)return null;if(RED.matches){const u=Object.assign({},f[f.length-1]);delete u.offset;delete u.easing;for(const k in u)e.style[k]=u[k];return null}
      return e.animate(f,Object.assign({duration:M.CU[m||"morbida"].d,easing:M.CU[m||"morbida"].e,delay:t,fill:"both"},o))};
    const sale=(e,t,y)=>va(e,[{opacity:0,transform:`translateY(${y||18}px) scale(.96)`},{opacity:1,transform:"none"}],t),
      pop=(e,t,s)=>va(e,[{opacity:0,transform:`scale(${s||.4})`},{opacity:1,transform:"none"}],t,"gioia"),
      ink=(e,t)=>va(e,[{opacity:0,transform:"scale(.72)"},{opacity:1,transform:"none"}],t,"morbida"),
      segno=(e,t)=>va(e,[{strokeDasharray:"1 1.2",strokeDashoffset:"1.05",opacity:0},{opacity:1,offset:.1},{strokeDasharray:"1 1.2",strokeDashoffset:"0",opacity:1}],t,"scatto",{duration:380,easing:"ease-out"});
    const pos=e=>{const B=b.getBoundingClientRect(),r=e.getBoundingClientRect(),k=B.width/b.offsetWidth||1;return [(r.left+r.width/2-B.left)/k,(r.top+r.height/2-B.top)/k]};
    /* il dito: [quando, dove, premuto] */
    const dito=L=>{const f=$(".fi");if(RED.matches)return;const t0=L[0][0],D=L[L.length-1][0]+260-t0,T=(p,s)=>`translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px) scale(${s})`,P=L.map(x=>[x[0],Array.isArray(x[1])?x[1]:pos(x[1]),x[2]]);
      const K=[{offset:0,opacity:0,transform:T([P[0][1][0]+30,P[0][1][1]+50],1.1)}];P.forEach((x,i)=>K.push({offset:Math.min(.97,(x[0]-t0+(i?0:180))/D),opacity:1,transform:T(x[1],x[2]?.8:1.05),easing:"cubic-bezier(.45,.05,.3,1)"}));
      const z=P[P.length-1];K.push({offset:1,opacity:0,transform:T([z[1][0]+14,z[1][1]+26],1.1)});f.animate(K,{duration:D,delay:t0,fill:"both"})};
    return {b,$,$$,va,sale,pop,ink,segno,dito,pos}}

  const SET=[["D","14",C.P],["L","L",C.L],["M","7",C.M],["M","7",C.M],["G","L",C.L],["V","22",C.N],["S","22",C.N]];
  const griglia=n=>`<div class="gr">${Array.from({length:n},(_,i)=>`<span>${i+4}</span>`).join("")}</div>`;
  const metti=(x,i,c,l)=>{const s=x.$$(".gr>span")[i];s.insertAdjacentHTML("beforeend",`<i style="--c:${c}">${l}</i>`);return s.lastElementChild};
  const V={
    /* la schermata si compone, il dito spunta un impegno e il resoconto se ne accorge */
    arrivo:{k:C.P,ms:6400,h:()=>`<div class="he"><div><small>Turno di pomeriggio</small><strong class="t1">14:00 – 22:00</strong></div><span class="an"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15.500"/><circle cx="18" cy="18" r="15.500" transform="rotate(-90 18 18)"/></svg><b>0/1</b>${svg(OK,"ck")}</span></div>
      <div class="bx g7">${SET.map(([g,o,c])=>`<div><em>${g}</em><span class="pl" style="--c:${c}">${o}</span></div>`).join("")}</div>
      <div class="sw"><em>${svg(OK)}</em><div class="bx ri" style="--c:${C.L}"><i>${svg('<path pathLength="1" d="M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12"/>')}</i><p><span>Palestra</span><small>Schiena e bicipiti</small></p><div class="cb"><u></u>${svg(OK)}</div></div></div>`,
      via(x){x.sale(x.$(".he"),80);x.sale(x.$(".g7"),200);x.sale(x.$(".sw"),330);
        x.$$(".pl").forEach((e,i)=>x.va(e,[{clipPath:"inset(100% 0 0 0 round 12px)"},{clipPath:"inset(0% 0 0 0 round 12px)"}],480+i*70));x.segno(x.$(".ri>i path"),700);
        const t=3150,b=x.$(".cb"),R=x.$(".ri"),z=x.pos(R),W=R.offsetWidth;x.dito([[1500,[z[0]+60,z[1]]],[1900,[z[0]+60,z[1]],1],[2600,[z[0]-W*.42,z[1]],1],[2800,[z[0]-W*.42,z[1]]],[3100,[z[0]-W*.42,z[1]]]]);
        if(!RED.matches)R.animate([{transform:"none",easing:"cubic-bezier(.45,.05,.3,1)"},{transform:`translateX(${-W*.62}px)`,offset:.6},{transform:`translateX(${-W*.62}px)`,offset:.72,easing:E},{transform:"none"}],{duration:1250,delay:1900});
        x.va(x.$(".sw em"),[{opacity:0,transform:"scale(.3)",width:"52px",easing:"ease-out"},{opacity:1,transform:"none",width:"52px",offset:.35},{opacity:1,transform:"none",width:W*.6+"px",offset:.6},{opacity:1,transform:"none",width:W*.6+"px",offset:.74},{opacity:0,transform:"scale(.6)",width:"52px"}],1950,"morbida",{duration:1150,easing:"linear"});x.pop(b.firstChild,t,.01);x.segno(b.querySelector("path"),t+120);
        x.va(b,[{transform:"none"},{transform:"scale(.8)",offset:.2},{transform:"none"}],t-40,"gioia");
        const l=x.$(".ri p span");l.style.setProperty("--b",1);if(!RED.matches)l.animate([{transform:"scaleX(0)"},{transform:"scaleX(1)"}],{pseudoElement:"::after",duration:360,delay:t+160,easing:E,fill:"both"});
        x.va(x.$(".an circle+circle"),[{strokeDashoffset:97.4},{strokeDashoffset:0}],t+350,"morbida");x.va(x.$(".an b"),[{opacity:1,transform:"none"},{opacity:0,transform:"scale(.6)"}],t+650,"scatto");x.segno(x.$(".an .ck path"),t+800);}},
    /* il dito passa sui giorni e il colore li riempie */
    colora:{k:C.M,ms:7600,h:()=>`<div class="pn">${[["Mattina",C.M],["Pomeriggio",C.P],["Libero",C.L]].map(([n,c])=>`<span style="--c:${c}">${n}<u></u></span>`).join("")}</div>${griglia(28)}<div class="cpz"><i>${svg(OK)}</i>10 giorni salvati</div>`,
      via(x){const G=x.$$(".gr>span"),P=x.$$(".pn>span"),K=x.$(".cpz");x.va(K,[{opacity:0,filter:"blur(10px)",transform:"translateY(-26px) scale(.7)"},{opacity:1,filter:"blur(0px)",transform:"none"}],5750);x.segno(x.$(".cpz path"),6000);P.forEach((e,i)=>x.pop(e,80+i*70,.7));G.forEach((e,i)=>x.va(e,[{opacity:0,transform:"scale(.7)"},{opacity:1,transform:"none"}],220+i%7*24+(i/7|0)*60));
        const an=(i,a,z)=>{const u=P[i].lastChild;x.va(u,[{opacity:0,transform:"scale(1.12)"},{opacity:1,transform:"none"}],a,"scatto");if(z&&!RED.matches)u.animate([{opacity:1},{opacity:0}],{duration:140,delay:z,fill:"forwards"})};
        const riga=(t,da,n,c,l)=>{for(let i=0;i<n;i++)x.ink(metti(x,da+i,c,l),t+i*105)};
        an(0,1250,2900);riga(1900,0,5,C.M,"M");an(1,2950,4350);riga(3550,9,3,C.P,"P");an(2,4400);riga(4950,5,2,C.L,"L");
        x.dito([[1000,P[0]],[1230,P[0],1],[1400,P[0]],[1850,G[0],1],[2370,G[4],1],[2500,G[4]],[2930,P[1],1],[3080,P[1]],[3520,G[9],1],[3800,G[11],1],[3940,G[11]],[4380,P[2],1],[4520,P[2]],[4920,G[5],1],[5080,G[6],1],[5300,G[6]]])}},
    /* una settimana basta: le altre arrivano a onda */
    ripete:{k:C.L,ms:6000,h:()=>`${griglia(28)}<div class="do"><span>Vuoi che continui così?</span><b>Sì, continua</b></div>`,
      via(x){const W=[["M",C.M],["M",C.M],["P",C.P],["P",C.P],["N",C.N],["L",C.L],["L",C.L]],G=x.$$(".gr>span"),d=x.$(".do"),s=d.lastChild;
        G.forEach((e,i)=>x.va(e,[{opacity:0,transform:"scale(.7)"},{opacity:1,transform:"none"}],100+i%7*22+(i/7|0)*50));
        W.forEach(([l,c],i)=>x.ink(metti(x,i,c,l),700+i*80));x.sale(d,1600,30);x.dito([[2150,s],[2700,s,1],[2900,s],[3300,s]]);x.va(s,[{transform:"none"},{transform:"scale(.9)",offset:.25},{transform:"none"}],2680,"gioia");
        for(let r=1;r<4;r++)W.forEach(([l,c],i)=>x.pop(metti(x,r*7+i,c,l),2950+(r-1)*330+i*55))}},
    /* un turno preso e lasciato su un altro giorno */
    sposta:{k:C.N,ms:5800,h:()=>`${griglia(21)}<div class="av"><span>Turno spostato</span><u>Annulla</u></div>`,
      via(x){const G=x.$$(".gr>span"),T=[[0,"M",C.M],[1,"M",C.M],[5,"L",C.L],[6,"L",C.L],[8,"N",C.N],[9,"N",C.N],[14,"P",C.P],[15,"P",C.P],[16,"P",C.P]];
        G.forEach((e,i)=>x.va(e,[{opacity:0,transform:"scale(.7)"},{opacity:1,transform:"none"}],80+i%7*22+(i/7|0)*50));T.forEach(([i,l,c],j)=>x.pop(metti(x,i,c,l),380+j*50));
        const v=metti(x,3,C.P,"P"),a=x.pos(G[3]),z=x.pos(G[11]),D=[z[0]-a[0],z[1]-a[1]],t=1700,m=(k,y,s,r)=>`translate(${D[0]*k}px,${D[1]*k+y}px) scale(${s}) rotate(${r||0}deg)`;G[3].style.zIndex=5;
        x.va(v,[{opacity:0,transform:"scale(.4)"},{opacity:1,transform:"none"}],600,"gioia");
        if(RED.matches)v.style.transform=m(1,0,1);else v.animate([{transform:m(0,0,1),boxShadow:"0 0 0 rgba(0,0,0,0)",easing:E},{transform:m(0,-6,1.25),boxShadow:"0 14px 22px -8px rgba(0,0,0,.5)",offset:.2,easing:"cubic-bezier(.5,0,.3,1)"},{transform:m(.55,-10,1.25,5),boxShadow:"0 14px 22px -8px rgba(0,0,0,.5)",offset:.5,easing:"cubic-bezier(.4,0,.3,1)"},{transform:m(1,-6,1.25),boxShadow:"0 14px 22px -8px rgba(0,0,0,.5)",offset:.76,easing:"cubic-bezier(.3,1.6,.5,1)"},{transform:m(1,0,1),boxShadow:"0 0 0 rgba(0,0,0,0)"}],{duration:1900,delay:t,fill:"forwards"});
        x.va(G[11],[{transform:"none"},{transform:"scale(1.1)",offset:.4},{transform:"none"}],t+1600,"gioia");
        x.dito([[t-600,G[3]],[t-60,G[3],1],[t+380,G[3],1],[t+1440,G[11],1],[t+1620,G[11]],[t+2050,G[11]]]);x.sale(x.$(".av"),t+1850,22)}},
    /* i due calendari, e il giorno libero che avete in comune */
    insieme:{k:C.R,ms:5600,h:()=>`<div class="cp"><span></span><div class="g7">${"LMMGVSD".split("").map(g=>`<em>${g}</em>`).join("")}</div></div>${[["Tu",["7","7","14","L","22","22","L"]],[esc(S.pt),["9","9","9","9","9","L","L"]]].map(([n,L])=>`<div class="cp"><span>${n}</span><div class="g7">${L.map(o=>`<span class="pl" style="--c:${o==="L"?C.L:+o>19?C.N:+o>12?C.P:C.M}">${o}</span>`).join("")}</div></div>`).join("")}
      <div class="cu">${svg('<path d="M12 20.500s-8-4.900-8-11A4.500 4.500 0 0 1 12 6.700a4.500 4.500 0 0 1 8 2.800c0 6.100-8 11-8 11z"/>')}<span>Domenica siete liberi tutti e due</span></div>`,
      via(x){const R=x.$$(".cp .pl");x.$$(".cp").forEach((e,i)=>x.sale(e,80+i*90));R.forEach((e,i)=>x.va(e,[{opacity:0,transform:`translateX(${i<7?-26:26}px)`},{opacity:1,transform:"none"}],400+(i<7?i:13-i)*70));
        [R[6],R[13]].forEach((e,i)=>{if(!RED.matches)e.animate([{transform:"none",boxShadow:"inset 0 0 0 0 #FF2D55"},{transform:`translateY(${i?-4:4}px) scale(1.18)`,boxShadow:"inset 0 0 0 2.5px #FF2D55",offset:.4},{transform:"none",boxShadow:"inset 0 0 0 2.5px #FF2D55"}],{duration:700,delay:1900,easing:"ease-in-out",fill:"forwards"})});
        x.pop(x.$(".cu svg"),2350,.1);x.sale(x.$(".cu span"),2550,10);if(!RED.matches)x.$(".cu svg").animate([{scale:"1"},{scale:"1.16",offset:.2},{scale:"1",offset:.45},{scale:"1"}],{duration:1300,delay:3000,iterations:2})}}
  };
  const pt=()=>((window.__fbPartner||{}).nome||"").split(" ")[0],nm=()=>((window.__fbMe||{}).nome||"").split(" ")[0];
  const guida=()=>[
    {s:"arrivo",t:"Ciao"+(nm()?" "+nm():"")+", la tua giornata è qui",p:"Il turno di oggi, la settimana e gli impegni. Ne hai finito uno? Scorrilo di lato."},
    {s:"colora",t:"I turni si colorano",p:"Scegli un turno e passa il dito sui giorni in cui lo fai."},
    {s:"ripete",t:"Se si ripetono, continua l’app",p:"Colori una settimana, alle altre ci pensa lei."},
    {s:"sposta",t:"Cambio turno? Trascinalo",p:"Tienilo premuto e portalo su un altro giorno."}
  ].concat(pt()?[{s:"insieme",t:"Quando siete liberi insieme",p:"I tuoi turni e quelli di "+pt()+", uno sopra l’altro."}]:[]);
  /* le novita' dalla v94: [icona, titolo, cosa cambia, dove, versione]. Chi ha gia' visto la v94 trova solo le righe con una versione piu' nuova. Dove: 1 solo sul computer, 2 solo sul telefono, niente dappertutto */
  const NOV=[['<rect x="4" y="4" width="16" height="16" rx="5"/><path d="M4 10h16M9 14h6"/>',"La nuova pagina Oggi","Il turno in grande, la settimana da scorrere e sotto quello che ti serve."],
    ['<rect x="4" y="4" width="7" height="9" rx="2.500"/><rect x="13" y="4" width="7" height="5" rx="2.500"/><rect x="4" y="15" width="7" height="5" rx="2.500"/><rect x="13" y="11" width="7" height="9" rx="2.500"/>',"La componi tu","Con «Personalizza» scegli i riquadri e li sposti."],
    ['<circle cx="12" cy="12" r="8.500"/><path d="M12 3.500v17M12 8h7.500M12 13h8.400M12 17.500h6.500"/>',"Il colore che vuoi","Arancione, o un altro: lo scegli nel profilo."],
    ['<rect x="3" y="7.500" width="18" height="12" rx="3.500"/><path d="M9 7.500V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.500M8.500 13.500l2.300 2.300 4.700-4.800"/>',"Turni più veloci","Colori una settimana con un tocco e tieni solo i turni che fai."],
    ['<rect x="4" y="5.500" width="16" height="15" rx="5"/><path d="M8.500 3.500v3.500M15.500 3.500v3.500M8 12h1.500M12.500 12H16M8 16h3.500"/>',"L’icona la scegli tu","Scura o in otto colori, nel profilo in «Personalizza». Poi togli l’app dalla schermata Home e rimettila.",0,98],
    ['<rect x="2.500" y="7" width="19" height="10" rx="5"/><path d="M7 12h2.500M11.500 12h2M15.500 12h1.500"/>',"Vetro anche in alto","Quando scorri, Oggi, Turni e Impegni si raccolgono in una pillola trasparente.",2,96]];
  function novita(o){o=o||{};const R=NOV.filter(r=>(r[4]||94)>o.da&&(!r[3]||(r[3]===1?o.pc:!o.pc)));if(!R.length){if(o.via)o.via();return}
    const A=Ios.A,n=document.createElement("div");n.id="nov";n.setAttribute("role","dialog");n.setAttribute("aria-label","Novità");
    n.innerHTML=`<h2>Novità del Calendario</h2><ul>${R.map(([d,t,p])=>`<li>${svg(d)}<div><b>${t}</b><span>${p}</span></div></li>`).join("")}</ul><div class="pie"><button type="button" class="via">Continua</button>${o.da<94?'<button type="button" class="no">Provale subito</button>':""}</div>`;document.body.append(n);
    A(n,[{transform:"translateY(100%)",borderRadius:"44px 44px 0 0"},{transform:"none",borderRadius:"0px"}],Ios.PIANO);
    A(n.firstChild,[{opacity:0,transform:"translateY(90px) scale(1.06)"},{opacity:1,transform:"none"}],Ios.PIANO,{delay:260});
    [...n.querySelectorAll("li")].forEach((l,i)=>{const t=560+i*130;A(l,[{opacity:0,transform:"translateY(26px)"},{opacity:1,transform:"none"}],Ios.PIANO,{delay:t});[...l.querySelectorAll("path,circle,rect")].forEach((p,j)=>{p.setAttribute("pathLength","1");A(p,[{strokeDasharray:"1 1.2",strokeDashoffset:1.05},{strokeDasharray:"1 1.2",strokeDashoffset:0}],{duration:620,delay:t+120+j*160,easing:"ease-in-out"})})});
    A(n.lastChild,[{opacity:0},{opacity:1}],{duration:400,delay:1150,easing:"ease-out"});
    const via=f=>{M.vibra(6);n.style.pointerEvents="none";M.poi(A(n,[{transform:"none"},{transform:"translateY(100%)"}],Ios.PIANO,{fill:"forwards"}),()=>n.remove());if(f)f()};
    n.querySelector(".via").onclick=()=>via(o.via);const p=n.querySelector(".no");if(p)p.onclick=()=>via(o.prova);
    const k=e=>{if(!n.isConnected)document.removeEventListener("keydown",k);else if(e.key==="Escape"){document.removeEventListener("keydown",k);via(o.via)}};document.addEventListener("keydown",k);n.querySelector(".via").focus({preventScroll:true})}

  function apri(L,fine){if(S)chiudi();const o=document.createElement("div");o.id="sto";o.setAttribute("role","dialog");o.setAttribute("aria-label",fine.nome);
    o.innerHTML=`<div class="top"><button type="button" class="sk">Salta</button></div><div class="st"></div><div class="tx" aria-live="polite"></div><div class="bar" aria-hidden="true">${L.map(()=>"<i><u></u></i>").join("")}</div><div class="pie"><button type="button" class="via">Continua</button><button type="button" class="no" style="visibility:hidden">${fine.no}</button></div>`;
    document.body.append(o);S={o,L,i:-1,fine,pt:pt()};
    Ios.A(o,[{opacity:0},{opacity:1}],{duration:320,easing:"ease-out"});
    o.querySelector(".sk").onclick=()=>esci(false);o.querySelector(".no").onclick=()=>esci(false);o.querySelector(".via").onclick=()=>{M.vibra(6);if(S.i<L.length-1)vai(S.i+1);else esci(true)};
    /* si scorre di lato come le pagine; tenere premuto ferma */
    let x0=0,y0=0,giu=false;
    o.addEventListener("pointerdown",e=>{if(e.target.closest("button"))return;giu=true;x0=e.clientX;y0=e.clientY;ferma(true)});
    const su=e=>{if(!giu)return;giu=false;ferma(false);const dx=e.clientX-x0,dy=e.clientY-y0;if(e.type!=="pointercancel"&&Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy))vai(S.i+(dx<0?1:-1))};
    o.addEventListener("pointerup",su);o.addEventListener("pointercancel",su);
    S.tasti=e=>{if(e.key==="Escape")esci(false);else if(e.key==="ArrowRight")vai(S.i+1);else if(e.key==="ArrowLeft")vai(S.i-1);else return;e.preventDefault()};document.addEventListener("keydown",S.tasti);
    vai(0)}
  function ferma(si){if(!S||S.stop===si)return;S.stop=si;S.o.getAnimations({subtree:true}).forEach(a=>{if(si){if(a.playState==="running")a.pause()}else if(a.playState==="paused")a.play()})}
  function vai(n){if(!S)return;const {o,L}=S,ult=L.length-1;n=Math.max(0,Math.min(ult,n));S.stop=false;const A=Ios.A,P=Ios.PIANO,era=S.i,v=n<era?-1:1;if(n===era&&era>=0&&!S.giro)return;S.giro=false;S.i=n;
    const d=L[n],c=V[d.s],st=o.querySelector(".st"),tx=o.querySelector(".tx"),punti=[...o.querySelectorAll(".bar i")],w=o.offsetWidth;
    punti.forEach((p,i)=>{p.firstChild.getAnimations().forEach(a=>{a.onfinish=null;a.cancel()});p.classList.toggle("on",i===n)});
    /* la pagina vecchia esce da un lato, la nuova entra dall'altro */
    const esce=e=>{e.getAnimations({subtree:true}).forEach(a=>a.pause());M.poi(A(e,[{transform:"none",opacity:1},{transform:`translateX(${-v*w}px)`,opacity:1}],P,{fill:"forwards"}),()=>e.remove())},gira=n!==era&&era>=0;
    [...st.children].forEach(e=>gira?esce(e):e.remove());
    const q=document.createElement("div");q.className="qq";const b=document.createElement("div");b.className="q";b.setAttribute("aria-hidden","true");b.innerHTML='<span class="ora">9:41</span><i class="iso"></i><i class="bat"></i>'+c.h()+'<b class="fi"></b>';q.append(b);st.append(q);
    if(gira)A(q,[{transform:`translateX(${v*w}px)`},{transform:"none"}],P);else if(era<0)A(q,[{opacity:0,transform:"translateY(60px) scale(.94)"},{opacity:1,transform:"none"}],P,{delay:120});
    if(n!==era){tx.innerHTML="<div><h2></h2><p></p></div>";const t=tx.firstChild;t.firstChild.textContent=d.t;t.lastChild.textContent=d.p;A(t,[{opacity:0,transform:`translateX(${gira?v*70:0}px)`},{opacity:1,transform:"none"}],P,{delay:gira?60:220});
      o.querySelector(".via").textContent=n===ult?S.fine.si:"Continua";o.querySelector(".no").style.visibility=n===ult?"":"hidden";o.querySelector(".sk").style.visibility=n===ult?"hidden":""}
    b.style.scale=Math.min(1,(st.clientHeight*.84-16)/Math.max(...[...b.children].map(e=>e.offsetTop+e.offsetHeight))).toFixed(3);
    c.via(banco(b));
    const u=punti[n].firstChild;if(RED.matches){u.style.transform="none";return}
    const a=u.animate([{transform:"translateX(-100%)"},{transform:"none"}],{duration:c.ms,easing:"linear",fill:"forwards"});
    a.onfinish=()=>{if(!S||S.o!==o||S.i!==n)return;if(n<ult)vai(n+1);else{S.giro=true;vai(n)}}}
  function chiudi(){const s=S;S=null;if(!s)return;document.removeEventListener("keydown",s.tasti);s.o.style.pointerEvents="none";M.poi(Ios.A(s.o,[{opacity:1,transform:"none",filter:"blur(0px)"},{opacity:0,transform:"scale(1.06)",filter:"blur(10px)"}],{duration:280,easing:"ease-in",fill:"forwards"}),()=>s.o.remove())}
  function esci(si){const f=S&&S.fine;if(!f)return;M.vibra(6);chiudi();if(si&&f.poi)f.poi();else if(f.via)f.via()}
  return {V,chiudi,vai,ferma,novita,guida:o=>apri(guida(),Object.assign({nome:"Come funziona",si:"Prova tu",no:"Entra nell’app"},o))};
})();
