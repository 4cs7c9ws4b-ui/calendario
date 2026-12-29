/* La guida dell'app, in pochi passi: una scena che si muove, un titolo, una frase e un consiglio per usarla meglio.
   E' una sola per tutti: chi e' nuovo la vede intera, chi c'era gia' vede solo le scene uscite dopo la sua ultima volta. Si riapre dal profilo, «Come funziona».
   Va avanti da sola; si scorre di lato, e tenendo premuto si ferma. Sul telefono la scena sta in un telefono, sul computer in una finestra col menu a sinistra.
   Tutto quello che si muove in una scena e' un'animazione del browser: cosi' la pausa le ferma tutte insieme, puntini compresi.
   OGNI NOVITA' PASSA DA QUI: non si aggiunge una scena in piu', si aggiorna quella che ne parla (testo e disegno) e si alza la sua v;
   porta allo stesso numero VER in tutorial.js. Le scene restano sei al massimo.
   Una novita' puo' avere un disegno suo (n.s): lo vede solo chi c'era gia', la guida intera tiene la scena di sempre. */
window.Storie=(function(){
  const M=window.Moto,RED=M.RED,svg=(d,c)=>`<svg viewBox="0 0 24 24"${c?` class="${c}"`:""} aria-hidden="true">${d}</svg>`,OK='<path pathLength="1" d="M5 12.800l4.600 4.600L19 7.300"/>',
    PESO='<path d="M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12"/>',LAVORO='<rect x="3" y="7.500" width="18" height="12.500" rx="3.500"/><path d="M9 7.500V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.500M3 13h18"/>',SOLE='<circle cx="12" cy="12" r="4"/><path d="M12 3v1.500M12 19.500V21M3 12h1.500M19.500 12H21M5.600 5.600l1.100 1.100M17.300 17.300l1.100 1.100M5.600 18.400l1.100-1.100M17.300 6.700l1.100-1.100"/>',DENTE='<path d="M12 6.200c-1.600-1.200-3.300-1.700-4.800-1.100C5 6 4.500 8.600 5.300 11c.6 1.700.9 3 1.100 4.800.2 1.900.6 3.700 1.700 3.700 1.500 0 1.300-4.800 3.900-4.800s2.400 4.800 3.900 4.800c1.100 0 1.500-1.800 1.700-3.700.2-1.800.5-3.100 1.100-4.800.8-2.400.3-5-1.900-5.900-1.500-.6-3.200-.1-4.800 1.100z"/>',
    CUORE='<path d="M12 20.500s-8-4.900-8-11A4.500 4.500 0 0 1 12 6.700a4.500 4.500 0 0 1 8 2.800c0 6.100-8 11-8 11z"/>',LINK='<circle cx="12" cy="8.500" r="4"/><path d="M4.500 20a7.500 7.500 0 0 1 15 0"/>',CARR='<path d="M3 4.500h2.200l2.300 10.500h9.700l2-7.500H6.200"/><circle cx="9" cy="19" r="1.200"/><circle cx="16" cy="19" r="1.200"/>',FRECCIA='<path d="M5 3l14.500 8.200-6.300 1.500-3.300 5.800z"/>',
    C={M:"var(--cyan)",P:"var(--vio)",L:"var(--mint)",N:"var(--n-notte)",R:"#FF2D55",W:"#0A84FF",V:"#1E9E4A"},E="cubic-bezier(.22,1,.36,1)",PIU="cubic-bezier(.45,.05,.3,1)";
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const pc=()=>innerWidth>=1000;
  let S=null;

  /* gli attrezzi di una scena: b e' il riquadro, tutto parte da t millesimi */
  function banco(b){const $=s=>b.querySelector(s),$$=s=>[...b.querySelectorAll(s)];
    const va=(e,f,t,m,o)=>{if(!e)return null;if(RED.matches){const u=Object.assign({},f[f.length-1]);delete u.offset;delete u.easing;for(const k in u)e.style[k]=u[k];return null}
      return e.animate(f,Object.assign({duration:M.CU[m||"morbida"].d,easing:M.CU[m||"morbida"].e,delay:t,fill:"both"},o))};
    /* come va, ma prima del suo momento non tocca niente: serve quando un pezzo si muove piu' volte */
    const poi=(e,f,t,m,o)=>va(e,f,t,m,Object.assign({fill:"forwards"},o));
    const sale=(e,t,y)=>va(e,[{opacity:0,transform:`translateY(${y||18}px) scale(.96)`},{opacity:1,transform:"none"}],t),
      pop=(e,t,s)=>va(e,[{opacity:0,transform:`scale(${s||.4})`},{opacity:1,transform:"none"}],t,"gioia"),
      ink=(e,t)=>va(e,[{opacity:0,transform:"scale(.72)"},{opacity:1,transform:"none"}],t,"morbida"),
      batte=(e,t)=>poi(e,[{scale:"1"},{scale:".92",offset:.3},{scale:"1"}],t,"gioia"),
      segno=(e,t)=>va(e,[{strokeDasharray:"1 1.2",strokeDashoffset:"1.05",opacity:0},{opacity:1,offset:.1},{strokeDasharray:"1 1.2",strokeDashoffset:"0",opacity:1}],t,"scatto",{duration:380,easing:"ease-out"}),
      /* un testo lascia il posto a un altro */
      muta=(a,z,t)=>{va(z,[{opacity:0,transform:"translateY(14px)"},{opacity:1,transform:"none"}],t+90);poi(a,[{opacity:1,transform:"none"},{opacity:0,transform:"translateY(-14px)"}],t,"scatto")};
    const pos=e=>{const B=b.getBoundingClientRect(),r=e.getBoundingClientRect(),k=B.width/b.offsetWidth||1;return [(r.left+r.width/2-B.left)/k,(r.top+r.height/2-B.top)/k]};
    /* da una voce all'altra del menu: Oggi e Calendario */
    const voce=(da,a,t)=>{const V=$$(".vo");poi(V[da],[{opacity:1},{opacity:.45}],t,"scatto");poi(V[a],[{opacity:.45},{opacity:1}],t,"scatto");const c=$(".vc");if(c)poi(c,[{transform:`translateY(${V[da].offsetTop}px)`},{transform:`translateY(${V[a].offsetTop}px)`}],t)};
    /* il dito, o la freccia del mouse: [quando, dove, premuto] */
    const dito=L=>{const f=$(".fi");if(RED.matches)return;const t0=L[0][0],D=L[L.length-1][0]+260-t0,T=(p,s)=>`translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px) scale(${s})`,P=L.map(x=>[x[0],Array.isArray(x[1])?x[1]:pos(x[1]),x[2]]);
      const K=[{offset:0,opacity:0,transform:T([P[0][1][0]+30,P[0][1][1]+50],1.1)}];P.forEach((x,i)=>K.push({offset:Math.min(.97,(x[0]-t0+(i?0:180))/D),opacity:1,transform:T(x[1],x[2]?.8:1.05),easing:PIU}));
      const z=P[P.length-1];K.push({offset:1,opacity:0,transform:T([z[1][0]+14,z[1][1]+26],1.1)});f.animate(K,{duration:D,delay:t0,fill:"both"})};
    /* un tocco: arriva, preme, lascia */
    const tocco=(t,e)=>[[t-420,e],[t,e,1],[t+170,e]];
    return {b,$,$$,va,poi,sale,pop,ink,batte,segno,muta,dito,tocco,pos,voce}}

  /* ================================ i pezzi dell'app ================================ */
  /* la schermata: sul telefono i due nomi in alto, sul computer il menu a sinistra.
     on: la pagina accesa. Sul computer Settimana, Mese e Insieme hanno la loro voce nel menu, sul telefono stanno dentro Calendario */
  const app=(h,on)=>{on=on||"Oggi";const D=pc(),V=(L,k)=>L.map(n=>`<b class="vo${n===k?" on":""}">${n}</b>`).join("");
    return D?`<div class="sd"><i class="vc"></i>${V(["Oggi","Settimana","Mese","Insieme","Riepilogo"],on==="Calendario"?"Settimana":on)}<u>Aggiungi</u></div><div class="mn">${h}</div>`:`<div class="hd">${V(["Oggi","Calendario"],on==="Oggi"?on:"Calendario")}</div><div class="mn">${h}</div>`};
  const ore=(a,z)=>`<u>${a}</u><u>${z}</u>`,TAZ='<svg viewBox="0 0 24 24" class="tz" aria-hidden="true"><path d="M5 9h11v5a4.500 4.500 0 0 1-4.500 4.500h-2A4.500 4.500 0 0 1 5 14zM16 10.500h1.200a2.300 2.300 0 0 1 0 4.600H16M8.500 3.500v2M12.500 3.500v2"/></svg>';
  const T={M:[C.M,ore(7,15)],P:[C.P,ore(14,22)],N:[C.N,ore(22,6)],L:[C.L,TAZ]};
  const pl=t=>`<span class="pl" style="--c:${T[t][0]}">${T[t][1]}</span>`;
  const turno=(n,a,z,l)=>`<div class="tu"><p><span>${n}</span><small>${l}</small></p><div class="or"><span>${a}<sup>00</sup></span><span>${z}<sup>00</sup></span></div></div>`;
  /* una voce del programma: rt il turno, rl il lavoro, ri il resto */
  const riga=(k,t,n,o,i,c)=>`<div class="rg ${k}" style="--c:${c}"><time>${o}</time><div><i>${svg(i)}</i><p><span>${t}</span><small>${n}</small></p></div></div>`;
  const griglia=n=>`<div class="g7 gg">${"LMMGVSD".split("").map(g=>`<em>${g}</em>`).join("")}</div><div class="gr">${Array.from({length:n},(_,i)=>`<span>${i+4}</span>`).join("")}</div>`;
  const metti=(x,i,t)=>{const s=x.$$(".gr>span")[i];s.insertAdjacentHTML("beforeend",`<i style="--c:${T[t][0]}">${T[t][1]}</i>`);return s.lastElementChild};
  const apreGriglia=(x,t)=>x.$$(".gr>span").forEach((e,i)=>x.va(e,[{opacity:0,transform:"scale(.7)"},{opacity:1,transform:"none"}],t+i%7*22+(i/7|0)*50));

  /* ================================ le scene ================================ */
  const V={
    /* turni, lavoro e impegni in fila; tocchi un giorno della settimana e tutta la pagina passa a quel giorno */
    oggi:{ms:9000,h:()=>{const L=conC();return app(`<div class="bx wk"><i class="cu"></i>${["P","L","M","M","L","N","N"].map((t,i)=>`<div><em>${"LMMGVSD"[i]}</em><b>${i+4}</b>${pl(t)}${L?`<s>${{P:"4h",L:"10h",M:"3h",N:"9h"}[t]}</s>`:""}</div>`).join("")}</div>
        <div class="bx gio"><div>${L?riga("rl","Anna Moretti","Sopralluogo","9:00",LAVORO,C.W):riga("ri","Spesa","Pane, latte, frutta","9:00",CARR,"#30B0C7")}${riga("ri","Dentista","Portare la lastra","11:30",DENTE,"#5AC8FA")}${riga("rt","Turno di pomeriggio","Cavana","14:00",SOLE,C.P)}</div>
        <div>${riga("rt","Turno di mattina","Viale","7:00",SOLE,"#FF9F0A")}${L?riga("rl","Luca Ferri","Consulenza","16:00",LAVORO,C.W):riga("ri","Caffè con Sara","In centro","16:00",CUORE,"#FF375F")}${riga("ri","Palestra","Schiena e bicipiti","18:30",PESO,"#34C759")}</div></div>`)},
      via(x){const G=x.$$(".wk>div"),t=3400,L=x.$$(".gio>div"),R=x.$$(".rg");x.sale(x.$(".wk"),100);x.sale(x.$(".gio"),220);
        G.forEach((g,i)=>{x.va(g.querySelector(".pl"),[{clipPath:"inset(100% 0 0 0 round 11px)"},{clipPath:"inset(0% 0 0 0 round 11px)"}],480+i*60);if(g.querySelector("s"))x.sale(g.querySelector("s"),700+i*60,8)});
        R.slice(0,3).forEach((r,i)=>x.sale(r,520+i*110,16));
        x.poi(x.$(".cu"),[{transform:"none"},{transform:`translateX(${G[3].offsetLeft-G[0].offsetLeft}px)`}],t);x.batte(G[3],t-20);
        x.poi(L[0],[{opacity:1,transform:"none"},{opacity:0,transform:"translateX(-26px)"}],t+100,"scatto");L[1].style.opacity=RED.matches?1:"";R.slice(3).forEach((r,i)=>x.va(r,[{opacity:0,transform:"translateX(30px)"},{opacity:1,transform:"none"}],t+220+i*70));
        x.dito(x.tocco(t,G[3]).concat([[t+900,G[3]]]))}},
    /* scegli chi ha la precedenza; poi un impegno di quelli: gli orari liberi, uno occupato da una cosa tua, e la cosa tua che si sposta */
    lavoro:{ms:10500,h:()=>app(`<div class="bx pre"><small>Chi ha la precedenza</small><div>${[["Lavoro",C.W],["Figli","#FF9F0A"],["Salute","#30B0C7"]].map(([n,c])=>`<span style="--c:${c}"><i></i>${n}<u></u></span>`).join("")}</div></div><div class="bx ol"><small>Riunione a scuola, domani</small><div>${["9:00","11:00","12:00","15:00","16:00","18:00"].map((o,i)=>`<b${i===5?' class="im"':""}>${o}${i===5?"<em>Palestra</em>":""}<u></u></b>`).join("")}</div></div>
        <div class="bx sp"><i>${svg(PESO)}</i><p><span>Palestra</span><small>Passa alle <b>19:00</b></small></p><em>${svg(OK)}</em></div><div class="ag"><span>Scegli un’ora</span><span>Aggiungi, domani alle 18</span></div><div class="cpz"><i>${svg(OK)}</i>Riunione, domani alle 18</div>`),
      via(x){const H=x.$$(".ol b"),p=H[5],A=x.$$(".ag span"),s=x.$(".sp"),Z=x.$$(".pre span");x.sale(x.$(".pre"),100);Z.forEach((e,i)=>x.pop(e,260+i*80,.7));x.va(Z[1].lastChild,[{opacity:0,transform:"scale(1.12)"},{opacity:1,transform:"none"}],1500,"scatto");x.batte(Z[1],1480);x.sale(x.$(".ol"),1900);H.forEach((e,i)=>x.pop(e,2050+i*60,.7));x.sale(x.$(".ag"),2000);
        x.va(p.lastChild,[{opacity:0},{opacity:1}],3700,"scatto");x.batte(p,3680);x.sale(s,3950,24);x.muta(A[0],A[1],3800);x.pop(s.querySelector("em"),4400,.1);x.segno(s.querySelector("em path"),4550);
        x.batte(x.$(".ag"),6500);x.va(x.$(".cpz"),[{opacity:0,filter:"blur(10px)",transform:"translateY(-26px) scale(.7)"},{opacity:1,filter:"blur(0px)",transform:"none"}],6750);x.segno(x.$(".cpz path"),7000);
        x.dito([].concat(x.tocco(1500,Z[1]),x.tocco(3700,p),x.tocco(6500,x.$(".ag")),[[7200,x.$(".ag")]]))}},
    /* il turno in due parti, la pillola divisa nel mese, e la legenda che segue: nuovo turno, nuovo colore */
    spezza:{ms:10000,h:()=>app(`<div class="sg du"><i></i><b>Unico</b><b>Spezzato</b></div><div class="bx oz"><div><span>Dalle</span><b>9:00</b><span>alle</span><b><span>17:00</span><span>13:00</span></b></div><div><span>Dalle</span><b>17:00</b><span>alle</span><b>21:00</b></div></div>${griglia(14)}<div class="lg"><span style="--c:${C.M}"><i></i>Mattina</span><span style="--c:var(--n-or)"><i></i>Spezzato</span><span style="--c:${C.L}"><i></i>Libero</span></div>`,"Mese"),
      via(x){const S=x.$$(".sg b"),O=x.$$(".oz>div"),n=O[0].querySelectorAll("b span"),L=x.$$(".lg span"),c2="#AF52DE",G=x.$$(".gr>span"),t=1500;x.sale(x.$(".sg"),80);x.sale(x.$(".oz"),180);apreGriglia(x,260);[0,1,2].forEach(i=>x.pop(metti(x,i,"M"),600+i*60,.7));[5,6,12,13].forEach((i,k)=>x.pop(metti(x,i,"L"),800+k*60,.7));
        x.poi(x.$(".sg i"),[{transform:"none"},{transform:"translateX(100%)"}],t);x.batte(S[1],t-20);x.muta(n[0],n[1],t+140);x.va(O[1],[{opacity:0,transform:"translateY(-16px)"},{opacity:1,transform:"none"}],t+200);
        const sp=[3,4,8].map(i=>{G[i].insertAdjacentHTML("beforeend",`<i class="sz"><u>${ore(9,13).replace(/<\/?u>/g," ")}</u><u>${ore(17,21).replace(/<\/?u>/g," ")}</u></i>`);return G[i].lastElementChild});sp.forEach((e,i)=>x.pop(e,3500+i*420,.6));x.sale(x.$(".lg"),420);
        /* la voce nuova si fa largo fra le altre */
        x.va(L[1],[{opacity:0,transform:"scale(.5)"},{opacity:1,transform:"none"}],3620,"gioia");
        /* cambi colore: pillole e legenda insieme */
        const q=6400;x.batte(sp[0],q-20);sp.forEach((e,i)=>[...e.children].forEach(u=>x.poi(u,[{backgroundColor:"color-mix(in srgb,#FF9F0A 30%,var(--bg))"},{backgroundColor:`color-mix(in srgb,${c2} 30%,var(--bg))`}],q+i*70,"morbida",{duration:520})));x.poi(L[1].firstChild,[{backgroundColor:"#FF9F0A"},{backgroundColor:c2}],q+120,"morbida",{duration:520});x.batte(L[1],q+140);
        x.dito([].concat(x.tocco(t,S[1]),[[3080,G[3]],[3480,G[3],1],[3640,G[3]],[3900,G[4],1],[4320,G[8],1],[4460,G[8]]],x.tocco(q,G[3]),[[q+700,G[3]]]))}},
    /* gli orari liberi, il cliente che ne chiede uno, e tu che accetti */
    clienti:{ms:9500,h:()=>app(`<div class="bx ol lv"><small>I tuoi orari liberi, domani</small><div>${["9:00","10:00","11:00","15:00","16:00","17:00"].map((o,i)=>`<b>${o}${i===4?`<s>${"16:00"}<em>Marco</em></s>`:""}</b>`).join("")}</div></div>
        <div class="bx rc"><div class="cli"><i>${svg(LINK)}</i><p><span>Marco Bianchi</span><small>Consulenza, 1 ora</small></p><small>Domani<br>16 – 17</small></div><div class="tb"><b>Accetta</b><span>Altra ora</span><span>No</span></div></div><div class="cpz"><i>${svg(OK)}</i>Marco, domani alle 16</div>`),
      via(x){const H=x.$$(".ol b"),p=H[4],s=p.querySelector("s"),a=x.$(".tb b"),r=x.$(".rc");x.sale(x.$(".ol"),100);H.forEach((e,i)=>x.pop(e,320+i*75,.7));
        x.va(r,[{opacity:0,transform:"translateY(70px) scale(.94)"},{opacity:1,transform:"none"}],2300);x.poi(p,[{boxShadow:"inset 0 0 0 0 #0A84FF"},{boxShadow:"inset 0 0 0 2.5px #0A84FF"}],2360,"scatto");x.batte(p,2340);
        x.batte(a,4700);x.va(s,[{opacity:0,transform:"scale(.8)"},{opacity:1,transform:"none"}],4900,"gioia");x.poi(r,[{opacity:1},{opacity:.4}],5100,"morbida");
        x.va(x.$(".cpz"),[{opacity:0,filter:"blur(10px)",transform:"translateY(-26px) scale(.7)"},{opacity:1,filter:"blur(0px)",transform:"none"}],5000);x.segno(x.$(".cpz path"),5250);
        x.dito([].concat(x.tocco(4700,a),[[5500,a]]))}},
    /* un turno, un tocco, cinque giorni; e le altre settimane le riempie l'app */
    colora:{ms:10500,h:()=>app(`<div class="pn">${[["Mattina","M"],["Pomeriggio","P"],["Libero","L"]].map(([n,t])=>`<span style="--c:${T[t][0]}">${n}<u></u></span>`).join("")}</div><div class="sg"><i></i><b>Un giorno</b><b>Lun – Ven</b><b>Settimana</b></div>${griglia(21)}<div class="do"><span>Vuoi che continui così?</span><b>Sì, continua</b></div><div class="cpz"><i>${svg(OK)}</i>15 giorni salvati</div>`,"Mese"),
      via(x){const G=x.$$(".gr>span"),P=x.$$(".pn>span"),B=x.$$(".sg b"),d=x.$(".do"),s=d.lastChild;P.forEach((e,i)=>x.pop(e,80+i*70,.7));x.sale(x.$(".sg"),260);apreGriglia(x,260);
        x.va(P[0].lastChild,[{opacity:0,transform:"scale(1.12)"},{opacity:1,transform:"none"}],1500,"scatto");x.batte(P[0],1480);
        x.poi(x.$(".sg i"),[{transform:"none"},{transform:"translateX(100%)"}],2600);
        for(let i=0;i<5;i++)x.ink(metti(x,i,"M"),3700+i*80);x.sale(d,4500,30);x.batte(s,5700);
        for(let r=1;r<3;r++)for(let i=0;i<5;i++)x.pop(metti(x,r*7+i,"M"),5900+(r-1)*300+i*55);
        x.va(x.$(".cpz"),[{opacity:0,filter:"blur(10px)",transform:"translateY(-26px) scale(.7)"},{opacity:1,filter:"blur(0px)",transform:"none"}],7300);x.segno(x.$(".cpz path"),7550);
        x.dito([].concat(x.tocco(1500,P[0]),x.tocco(2600,B[1]),x.tocco(3700,G[0]),x.tocco(5700,s),[[6200,s]]))}},
    /* i riquadri si scambiano, poi il colore, poi l'icona */
    tua:{ms:10500,h:()=>{const L=window.Tinta.L,n=nuovo(),I=["notte","ara","viola","blu","ver"];
        return app(`<div class="rq">${[["Ore","142"],["Notti","4"],["Liberi","9"],["Impegni","6"]].map(([k,v])=>`<div class="bx"><i></i><small>${k}</small><b>${v}</b></div>`).join("")}</div>
          <div class="bx pz"><small>Colore principale</small><div class="cl">${L.map(c=>`<i data-c="${c[0]}" style="--c:${c[2]}"></i>`).join("")}</div><small>Icona dell’app</small><div class="ic">${I.map(k=>`<i data-c="${k}"><img src="${window.Icona.file(k)}?v=102" alt=""></i>`).join("")}</div></div>`)},
      via(x){const Q=x.$$(".rq>div"),id=nuovo(),c=window.Tinta.L.find(l=>l[0]===id)[2],un=(s,k)=>x.$(`${s} [data-c="${k}"]`),da=un(".cl",window.Tinta.ora()),al=un(".cl",id),i0=un(".ic",window.Icona.ora())||un(".ic","notte"),i1=un(".ic",i0.dataset.c===id?"ara":id);
        Q.forEach((e,i)=>x.sale(e,100+i*70));x.sale(x.$(".pz"),420);
        const d=Q[1].offsetLeft-Q[0].offsetLeft,t=1500,su="0 18px 30px -12px rgba(0,0,0,.45)",giu="0 0 0 rgba(0,0,0,0)";Q[0].style.zIndex=3;
        x.poi(Q[0],[{transform:"none",boxShadow:giu,easing:E},{transform:"translateY(-6px) scale(1.07)",boxShadow:su,offset:.22,easing:PIU},{transform:`translate(${d}px,-6px) scale(1.07)`,boxShadow:su,offset:.76,easing:E},{transform:`translateX(${d}px)`,boxShadow:giu}],t,"morbida",{duration:1500,easing:"linear"});
        x.poi(Q[1],[{transform:"none"},{transform:`translateX(${-d}px)`}],t+640);
        const p=x.pos(Q[0]),anello=(a,z,q)=>{const o=(e,v,q)=>x.va(e,v?[{boxShadow:"0 0 0 2.5px var(--card),0 0 0 2.5px var(--an)"},{boxShadow:"0 0 0 2.5px var(--card),0 0 0 5px var(--an)"}]:[{boxShadow:"0 0 0 2.5px var(--card),0 0 0 5px var(--an)"},{boxShadow:"0 0 0 2.5px var(--card),0 0 0 2.5px var(--an)"}],q,"scatto");o(a,0,q);o(z,1,q);x.batte(z,q-20)};
        anello(da,al,4300);anello(i0,i1,6100);
        Q.forEach((e,i)=>x.poi(e.firstChild,[{backgroundColor:"var(--red)"},{backgroundColor:c}],4360+i*70,"morbida"));x.$$(".vo.on,.sd u").forEach(e=>{if(e.tagName==="U")x.poi(e,[{backgroundColor:"var(--red)"},{backgroundColor:c}],4360)});
        x.dito([[t-420,p],[t,p,1],[t+330,p,1],[t+1140,[p[0]+d,p[1]],1],[t+1320,[p[0]+d,p[1]]]].concat(x.tocco(4300,al),x.tocco(6100,i1),[[6800,i1]]))}},
    /* i due calendari, e il giorno libero che avete in comune */
    insieme:{ms:8500,h:()=>app(`<div class="bx cc"><div class="cp"><span></span><div class="g7">${"LMMGVSD".split("").map(g=>`<em>${g}</em>`).join("")}</div></div>${[["Tu","MMPLNNL"],[esc(S.pt||"Partner"),"MMMMMLL"]].map(([n,L])=>`<div class="cp"><span>${n}</span><div class="g7">${L.split("").map(pl).join("")}</div></div>`).join("")}</div>
        <div class="cu2">${svg(CUORE)}<span>Domenica siete liberi tutti e due</span></div>`,"Insieme"),
      via(x){const R=x.$$(".cp .pl");x.sale(x.$(".cc"),80);R.forEach((e,i)=>x.va(e,[{opacity:0,transform:`translateX(${i<7?-26:26}px)`},{opacity:1,transform:"none"}],400+(i<7?i:13-i)*70));
        [R[6],R[13]].forEach((e,i)=>x.poi(e,[{transform:"none",boxShadow:"inset 0 0 0 0 #FF2D55"},{transform:`translateY(${i?-4:4}px) scale(1.18)`,boxShadow:"inset 0 0 0 2.5px #FF2D55",offset:.4},{transform:"none",boxShadow:"inset 0 0 0 2.5px #FF2D55"}],2100,"morbida",{duration:700,easing:"ease-in-out"}));
        x.pop(x.$(".cu2 svg"),2550,.1);x.sale(x.$(".cu2 span"),2750,10);if(!RED.matches)x.$(".cu2 svg").animate([{scale:"1"},{scale:"1.16",offset:.2},{scale:"1",offset:.45},{scale:"1"}],{duration:1300,delay:3200,iterations:3})}}
  };
  /* con i clienti (casa.pro) le scene parlano anche di lavoro e orari liberi */
  const conC=()=>{const K=window.Casa&&window.Casa.k;return !!K&&K.pref().pro===true};
  /* il colore che si sceglie nella scena: diverso da quello che hai gia' */
  const nuovo=()=>window.Tinta.ora()==="blu"?"viola":"blu";

  const pt=()=>((window.__fbPartner||{}).nome||"").split(" ")[0],nm=()=>((window.__fbMe||{}).nome||"").split(" ")[0];
  /* i passi: s la scena, v la versione in cui e' cambiata, t il titolo, p cosa fa, c il consiglio,
     n le parole al posto di quelle per chi aveva gia' visto la guida e vede solo la novita'. Da vuol dire: solo le scene piu' nuove di quella versione */
  function passi(da){const D=pc(),n=nm(),p=pt(),insieme=!!p&&!document.documentElement.classList.contains("solo");
    return [
      {s:"oggi",v:101,n:{t:"Turni e impegni, insieme",p:"Ora stanno in un solo calendario, con due pagine: «Oggi» e «Calendario».",c:"Quello che avevi segnato è già tutto qui, uguale a prima."},
        t:(n?"Ciao "+n+", la":"La")+"\u00a0tua\u00a0giornata è\u00a0qui",p:"In «Oggi» trovi turni"+(conC()?", lavoro e":" e")+" impegni in fila, un’ora dopo l’altra.",
        c:D?"Clicca un giorno della settimana: tutta la pagina passa a quel giorno.":"Tocca un giorno in alto: tutta la pagina passa a quel giorno."},
      {s:"colora",v:102,n:{s:"spezza",t:"Anche i turni spezzati",p:"Nel foglio del turno scegli «Spezzato»: due orari, e la pausa non si conta.",
          c:"La legenda sotto al mese ora si aggiorna da sola quando cambi un turno o il suo colore."},
        t:"I turni si colorano",p:D?"Clicca «Aggiungi», poi «Turni»: scegli quale e segna i giorni in cui lo fai.":"Tocca il +, poi «Turni»: scegli quale e tocca i giorni in cui lo fai.",
        c:"Lavori in due parti? Nel foglio del turno scegli «Spezzato», e la pausa non si conta."},
      {s:"lavoro",v:102,t:"Decidi tu chi ha la precedenza",p:"Per le categorie che scegli l’app propone gli orari liberi, e sposta il resto.",
        c:(D?"Clicca":"Tocca")+" la tua foto, poi «Chi ha la precedenza»."},
      {s:"clienti",v:102,t:"Hai dei clienti?",p:"Manda i tuoi orari liberi in un messaggio, o un link da cui li scelgono da soli. Tu confermi.",
        c:conC()?"È tutto in «Calendario», nella scheda «Clienti».":window.Casa.k.pref().pro===undefined?"Fra poco ti chiedo se ti serve.":"Si accende dal profilo, con «Clienti e prenotazioni»."},
      {s:"tua",v:100,n:{t:"Icone di vetro, tutte nuove",p:"Più luminose e trasparenti, in nove colori: scegli quella che ti piace.",
          c:(D?"Clicca":"Tocca")+" la tua foto, poi «Personalizza». Sulla schermata Home cambia quando togli l’app e la rimetti."},t:"Falla come piace a te",p:"Scegli i riquadri da vedere, il colore e l’icona dell’app.",
        c:D?"Clicca la tua foto, poi «Personalizza»: è tutto lì.":"Tocca la tua foto, poi «Personalizza»: è tutto lì."}
    ].concat(insieme?[{s:"insieme",v:99,t:"Quando siete liberi insieme",p:"In «Insieme» vedi i tuoi turni e quelli di "+p+", uno sopra l’altro.",c:"L’app trova da sola il prossimo giorno libero per tutti e due."}]
      :!da&&!p?[{s:"insieme",v:99,t:"In due è più comodo",p:"Collega il tuo partner e vedete i turni l’uno dell’altro.",c:(D?"Clicca":"Tocca")+" la tua foto, poi «"+((window.__fbMe||{}).modo==="coppia"?"Collega il tuo partner":"Account")+"». Puoi farlo quando vuoi."}]:[]).filter(x=>x.v>(da||0)).map(x=>da>=99&&x.n?Object.assign({},x,x.n):x)}

  function apri(L,fine){if(S)chiudi();const o=document.createElement("div");o.id="sto";o.setAttribute("role","dialog");o.setAttribute("aria-modal","true");o.setAttribute("aria-label","Come funziona l’app");
    o.innerHTML=`<div class="top"><button type="button" class="sk">Salta</button></div><div class="st"></div><div class="tx" aria-live="polite"></div><div class="bar" aria-hidden="true">${L.map(()=>"<i><u></u></i>").join("")}</div><div class="pie"><button type="button" class="via">Continua</button>${fine.no?`<button type="button" class="no" style="visibility:hidden">${fine.no}</button>`:""}</div>`;
    document.body.append(o);S={o,L,i:-1,fine,pt:pt()};const no=o.querySelector(".no");
    Ios.A(o,[{opacity:0},{opacity:1}],{duration:320,easing:"ease-out"});
    o.querySelector(".sk").onclick=()=>esci(false);if(no)no.onclick=()=>esci(false);o.querySelector(".via").onclick=()=>{M.vibra(6);if(S.i<L.length-1)vai(S.i+1);else esci(true)};
    /* si scorre di lato come le pagine; tenere premuto ferma */
    let x0=0,y0=0,giu=false;
    o.addEventListener("pointerdown",e=>{if(e.target.closest("button"))return;giu=true;x0=e.clientX;y0=e.clientY;ferma(true)});
    const su=e=>{if(!giu)return;giu=false;ferma(false);const dx=e.clientX-x0,dy=e.clientY-y0;if(e.type!=="pointercancel"&&Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy))vai(S.i+(dx<0?1:-1))};
    o.addEventListener("pointerup",su);o.addEventListener("pointercancel",su);
    S.tasti=e=>{if(e.key==="Escape")esci(false);else if(e.key==="ArrowRight")vai(S.i+1);else if(e.key==="ArrowLeft")vai(S.i-1);else return;e.preventDefault()};document.addEventListener("keydown",S.tasti);
    vai(0);o.tabIndex=-1;o.focus({preventScroll:true})}
  function ferma(si){if(!S||S.stop===si)return;S.stop=si;S.o.getAnimations({subtree:true}).forEach(a=>{if(si){if(a.playState==="running")a.pause()}else if(a.playState==="paused")a.play()})}
  function vai(n){if(!S)return;const {o,L}=S,ult=L.length-1;n=Math.max(0,Math.min(ult,n));S.stop=false;const A=Ios.A,P=Ios.PIANO,era=S.i,v=n<era?-1:1;if(n===era&&era>=0&&!S.giro)return;S.giro=false;S.i=n;
    const d=L[n],c=V[d.s],st=o.querySelector(".st"),tx=o.querySelector(".tx"),punti=[...o.querySelectorAll(".bar i")],w=o.offsetWidth,no=o.querySelector(".no");
    punti.forEach((p,i)=>{p.firstChild.getAnimations().forEach(a=>{a.onfinish=null;a.cancel()});p.classList.toggle("on",i===n)});
    /* la pagina vecchia esce da un lato, la nuova entra dall'altro */
    const esce=e=>{e.getAnimations({subtree:true}).forEach(a=>a.pause());M.poi(A(e,[{transform:"none",opacity:1},{transform:`translateX(${-v*w}px)`,opacity:1}],P,{fill:"forwards"}),()=>e.remove())},gira=n!==era&&era>=0;
    [...st.children].forEach(e=>gira?esce(e):e.remove());
    const q=document.createElement("div");q.className="qq";const b=document.createElement("div"),D=pc();b.className="q"+(D?" pc":"");b.setAttribute("aria-hidden","true");
    b.innerHTML=(D?"":'<span class="ora">9:41</span><i class="iso"></i><i class="bat"></i>')+c.h()+`<b class="fi">${D?svg(FRECCIA):""}</b>`;q.append(b);st.append(q);
    if(gira)A(q,[{transform:`translateX(${v*w}px)`},{transform:"none"}],P);else if(era<0)A(q,[{opacity:0,transform:"translateY(60px) scale(.94)"},{opacity:1,transform:"none"}],P,{delay:120});
    if(n!==era){tx.innerHTML='<div><h2></h2><p></p><p class="cs"></p></div>';const t=tx.firstChild;["t","p","c"].forEach((k,i)=>{t.children[i].textContent=d[k]});A(t,[{opacity:0,transform:`translateX(${gira?v*70:0}px)`},{opacity:1,transform:"none"}],P,{delay:gira?60:220});
      o.querySelector(".via").textContent=n===ult?S.fine.si:"Continua";if(no)no.style.visibility=n===ult?"":"hidden";o.querySelector(".sk").style.visibility=n===ult?"hidden":""}
    /* tutta la scena deve stare nello spazio che c'e'; sul telefono il disegno piu' alto arriva a 391, e la misura e' la stessa per tutte */
    b.style.scale=(D?Math.min(1.2,(st.clientHeight-30)/b.offsetHeight):Math.min(1,(st.clientHeight*.84-16)/391)).toFixed(3);
    const vc=b.querySelector(".vc");if(vc)vc.style.transform=`translateY(${b.querySelector(".sd .on").offsetTop}px)`;
    c.via(banco(b));
    const u=punti[n].firstChild;if(RED.matches){u.style.transform="none";return}
    const a=u.animate([{transform:"translateX(-100%)"},{transform:"none"}],{duration:c.ms,easing:"linear",fill:"forwards"});
    a.onfinish=()=>{if(!S||S.o!==o||S.i!==n)return;if(n<ult)vai(n+1);else{S.giro=true;vai(n)}}}
  function chiudi(){const s=S;S=null;if(!s)return;document.removeEventListener("keydown",s.tasti);s.o.style.pointerEvents="none";M.poi(Ios.A(s.o,[{opacity:1,transform:"none",filter:"blur(0px)"},{opacity:0,transform:"scale(1.06)",filter:"blur(10px)"}],{duration:280,easing:"ease-in",fill:"forwards"}),()=>s.o.remove())}
  function esci(si){const f=S&&S.fine;if(!f)return;M.vibra(6);chiudi();if(f.via)f.via();if(si&&f.poi)f.poi()}
  /* da: l'ultima versione vista (0 = tutte le scene). fine: si e no i due tasti dell'ultima scena, via quando si chiude, poi se tocchi il primo */
  return {vai,ferma,guida:(da,fine)=>{const L=passi(da);if(L.length)apri(L,fine);else if(fine.via)fine.via()}};
})();
