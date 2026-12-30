/* «Come funziona»: un indice di argomenti, e ogni argomento e' un capitolo spiegato passo passo (il lettore e' in storie.js).
   Si apre dal profilo con tutti gli argomenti; dopo un aggiornamento si apre da solo con le novita', una volta sola (tutorial.js).
   OGNI NOVITA' PASSA DA QUI: si aggiunge un capitolo, o si aggiorna quello che ne parla, e si porta la sua v al numero di VER in tutorial.js.
   I capitoli con v uguale a VER stanno in cima, fra le novita'.
   Un passo: s la scena, t il titolo, p la spiegazione (due o tre frasi, mai sigle), d dove si trova (i tasti da toccare in fila) oppure c un consiglio.
   Le parole dei tasti sono quelle vere dell'app: se cambia un tasto, cambia anche qui. */
window.Guida=(function(){
  const S=window.Storie,M=window.Moto,V=S.V,{app,ore,T,C,riga,griglia,metti,apreGriglia,svg,esc,pc,RED,OK,PESO,LAVORO,SOLE,DENTE,CUORE,LINK}=S.pezzi;
  const BLU="#0A84FF",VER="#34C759",ARA="#FF9F0A",QUI=()=>pc()?"Settimana":"Calendario";
  const ICO={x:'<path d="M6 6l12 12M18 6L6 18"/>',dx:'<path d="M9 5l7 7-7 7"/>',piu:'<path d="M12 5v14M5 12h14"/>',casa:'<path d="M4 11.500L12 4.500l8 7M6.500 10v9h11v-9"/>',link:'<path d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1"/><path d="M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"/>',
    chat:'<path d="M12 4.500c-4.700 0-8.500 3.200-8.500 7.200 0 2.300 1.300 4.300 3.200 5.600L6 20.500l3.700-1.700c.7.100 1.500.200 2.300.200 4.700 0 8.500-3.200 8.500-7.300S16.700 4.500 12 4.500z"/>',tav:'<circle cx="12" cy="12" r="8.500"/><circle cx="8.500" cy="10" r="1"/><circle cx="12" cy="7.800" r="1"/><circle cx="15.500" cy="10" r="1"/>'};

  /* ================================ i pezzi in piu' ================================ */
  /* un foglio dell'app aperto sopra la pagina */
  const fo=(t,h,on)=>app(`<div class="fo"><s></s><b class="ft">${t}</b>${h}</div>`,on);
  const seg=(L,k)=>`<div class="sg" style="grid-template-columns:repeat(${L.length},1fr);--n:${L.length};--k:${k}"><i></i>${L.map(x=>`<b>${x}</b>`).join("")}</div>`;
  /* la pillola del segmento passa da una voce all'altra */
  const segVa=(x,da,a,t)=>{const i=x.$(".sg i"),B=x.$$(".sg b");x.poi(i,[{transform:`translateX(${da*100}%)`},{transform:`translateX(${a*100}%)`}],t);x.batte(B[a],t-20)};
  const lev=c=>`<i class="lv${c?" "+c:""}"><u></u></i>`;
  const leva=(x,e,si,t)=>{const d=[{backgroundColor:"rgba(120,120,128,.3)"},{backgroundColor:VER}],p=[{transform:"translateX(0)"},{transform:"translateX(16px)"}];x.poi(e,si?d:d.slice().reverse(),t,"scatto");x.poi(e.firstChild,si?p:p.slice().reverse(),t,"scatto")};
  const cps=t=>`<div class="cpz"><i>${svg(OK)}</i>${t}</div>`;
  const cpsVa=(x,t)=>{x.va(x.$(".cpz"),[{opacity:0,filter:"blur(10px)",transform:"translateY(-26px) scale(.7)"},{opacity:1,filter:"blur(0px)",transform:"none"}],t);x.segno(x.$(".cpz path"),t+250)};
  const scelto=(x,e,t)=>{x.va(e.querySelector("u"),[{opacity:0},{opacity:1}],t,"scatto");x.batte(e,t-20)};
  const spez=(a,b,c,d,col)=>`<i class="sz" style="--n-or:${col}"><u>${a} – ${b}</u><u>${c} – ${d}</u></i>`;
  const finto=(()=>{const N=21,o=(x,y)=>{for(const [a,b] of [[0,0],[14,0],[0,14]]){const i=x-a,j=y-b;if(i>=-1&&i<8&&j>=-1&&j<8){const d=Math.max(Math.abs(i-3),Math.abs(j-3));return d===4||d===2?0:1}}return null};let d="";for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=o(x,y);if(k===null?(x*7+y*13+x*y*3)%5<2:k)d+=`M${x} ${y}h1v1h-1z`}return `<svg class="qr" viewBox="-1.500 -1.500 24 24"><path d="${d}"/></svg>`})();
  const legge=L=>`<div class="lg">${L.map(([n,c])=>`<span style="--c:${c}"><i></i>${n}</span>`).join("")}</div>`;

  /* ================================ chiaro, automatico o scuro ================================ */
  /* la pillola e' quella vera, disegnata da tema.js; la schermata della scena cambia colore insieme a lei (.asp, in guida.css) */
  const PIL='<span class="tpl"><canvas></canvas></span>',FOTO='<svg class="tpf" viewBox="0 0 28 28"><circle cx="14" cy="14" r="14" fill="#6F9BBB"/><path d="M4.800 24.500a9.300 7.600 0 0 1 18.400 0A14 14 0 0 1 4.800 24.500z" fill="#F4EDE3"/><circle cx="14" cy="11.600" r="4.900" fill="#E9B995"/><path d="M8.900 11.400a5.100 5.100 0 0 1 10.200 0z" fill="#2E2622"/></svg>',LUCE='<circle cx="12" cy="12" r="8.500"/><path d="M12 3.500a8.500 8.500 0 0 1 0 17z" fill="currentColor"/>';
  const asp=()=>{const h=app(`<div class="bx gio3"><small>Oggi</small>${riga("rt","Turno di mattina","Fino alle 15:00","7:00",SOLE,ARA)}${riga("ri","Palestra","Schiena e bicipiti","18:00",PESO,VER)}${riga("ri","Cena con Sara","In centro","20:30",CUORE,"#FF375F")}</div><div class="rq du3"><div class="bx"><i style="background:${ARA}"></i><small>Turno</small><b>8 h</b></div><div class="bx"><i style="background:${BLU}"></i><small>Impegni</small><b>2</b></div></div>`);
    return pc()?h.replace("<u>Aggiungi</u>",`<span class="tpr"><u>Aggiungi</u>${PIL}</span>`):h.replace('</div><div class="mn">',PIL+FOTO+'</div><div class="mn">')};
  /* K e buio come in Tema.film; torna i tre posti della pillola, per il dito */
  const aspVa=(x,ms,K,buio,ogni)=>{const c=x.$(".tpl"),p=x.pos(c),l=c.offsetWidth*.3;x.b.classList.add("asp");window.Tema.film(c.firstChild,{ms,K,buio,ogni:b=>{x.b.classList.toggle("buio",!!b);if(ogni)ogni(b)}});
    x.sale(x.$(".gio3"),120);x.$$(".gio3 .rg").forEach((r,i)=>x.sale(r,300+i*90));x.$$(".rq>div").forEach((e,i)=>x.sale(e,560+i*90));return [[p[0]-l,p[1]],p,[p[0]+l,p[1]]]};
  /* un tocco dalla parte della luna e tutto diventa scuro, uno sul sole e torna chiaro */
  V.as1={ms:7600,h:asp,via(x){const [a,,z]=aspVa(x,7600,[[0,0],[1900,2],[5100,0]],[[0,0],[2080,1],[5280,0]]);x.dito([].concat(x.tocco(1900,z),[[3000,z]],x.tocco(5100,a),[[5900,a]]))}};
  /* la lente si trascina al centro; poi viene sera, il telefono diventa scuro e l'app lo segue da sola */
  V.as2={ms:7800,h:asp,via(x){const o=x.$(".ora"),[a,m]=aspVa(x,7800,[[0,0],[1600,1]],[[0,0],[4300,1]],b=>{if(o)o.textContent=b?"21:41":"9:41"});x.dito([[1100,a],[1500,a,1],[2280,m,1],[2480,m]])}};

  /* ================================ il vetro di barre e pulsanti ================================ */
  /* lo stesso vetro di comandi.css, in piccolo. .vz e' un comando: la prima s e' il suo vetro, .lx la luce sotto al dito */
  const VETRO='<rect x="2.500" y="8" width="12" height="8" rx="4"/><circle cx="19" cy="12" r="3"/>',LX='<s></s><s class="lx"><i></i></s>',vz=(t,c)=>`<b class="vz${c?" "+c:""}">${LX}<span>${t}</span></b>`;
  const vetri=()=>app(`<div class="vz vzb">${LX}<u></u><span>Totali</span><span>Per giorno</span></div><div class="bx vzm"><div>${vz(svg('<path d="M15 5l-7 7 7 7"/>'))}<em>Dicembre</em>${vz(svg(ICO.dx))}</div>${griglia(14)}</div><div class="vzr">${vz("Annulla")}${vz("Salva","ok")}</div>`,"Mese");
  const vzVa=(x,t)=>{x.sale(x.$(".vzb"),t);x.sale(x.$(".vzm"),t+110);x.sale(x.$(".vzr"),t+220);apreGriglia(x,t+200)};
  /* da: dove nasce la luce, contando dal centro del comando; a: dove arriva */
  const luceVa=(x,e,t,ms,da,a)=>x.va(e.querySelector(".lx i"),[{opacity:0,transform:`translateX(${da}px) scale(.4)`},{opacity:1,transform:`translateX(${da+(a-da)*.2}px)`,offset:.2},{opacity:1,transform:`translateX(${a}px)`,offset:.8},{opacity:0,transform:`translateX(${a}px)`}],t,"scatto",{duration:ms,easing:"ease-in-out"});
  /* uno alla volta i comandi diventano di vetro; il calendario in mezzo resta pieno */
  V.ve1={ms:6200,h:vetri,via(x){vzVa(x,100);x.$$(".vz").forEach((e,i)=>{const t=1350+i*360,w=e.offsetWidth/2;x.va(e.querySelector("s"),[{opacity:0},{opacity:1}],t);x.poi(e,[{scale:"1"},{scale:String(1+Math.min(.14,8/w)),offset:.35},{scale:"1"}],t,"gioia");luceVa(x,e,t-60,820,-w,w)})}};
  /* il dito tiene premuto «Salva»: si allarga, si illumina, lo segue e torna al suo posto; poi un tocco sulla barra */
  V.ve2={ms:6600,h:vetri,via(x){vzVa(x,60);const k=x.$(".vz.ok"),b=x.$(".vzb"),u=x.$(".vzb>u"),p=x.pos(k),q=x.pos(b),w=b.offsetWidth/4,z=[p[0]+28,p[1]+5],r=[q[0]+w,q[1]];
      x.poi(k,[{scale:"1"},{scale:"1.05"}],1400,"gioia");x.poi(k,[{scale:"1.05",translate:"0 0"},{scale:"1.07 1.03",translate:"4px 2px"}],1950);x.poi(k,[{scale:"1.07 1.03",translate:"4px 2px"},{scale:"1",translate:"0 0"}],3000,"gioia");luceVa(x,k,1400,1750,0,24);
      luceVa(x,b,4350,1000,w,w);x.poi(u,[{transform:"translateX(0)"},{transform:"translateX(100%)"}],4400);
      x.dito([[960,p],[1400,p,1],[1950,p,1],[2400,z,1],[2950,z,1],[3100,z],[3950,r],[4350,r,1],[4560,r],[5000,r]])}};

  /* ================================ l'orario di un giorno ================================ */
  const MAT='<path d="M5 19l1-4.500L16 4.500l3.500 3.500-10 10z"/><path d="M13.500 7l3.500 3.500"/>',due=n=>String(n).padStart(2,"0"),R0=27;
  /* una rotella: le ore e i minuti sono due strisce lunghe, sotto la lente c'e' il numero */
  const ruota=(h,m)=>{const st=(L,v)=>`<u style="transform:translateY(${-L.indexOf(v)*R0+R0}px)">${L.map(n=>`<b>${due(n)}</b>`).join("")}</u>`;return `<div class="wo"><s></s>${st([...Array(24).keys()],h)}<em>:</em>${st([58,59].concat([...Array(34).keys()]),m)}</div>`},
    giraR=(x,w,k,a,z,t)=>{const u=w.querySelectorAll("u")[k],y=n=>`translateY(${-[...u.children].findIndex(b=>b.textContent===due(n))*R0+R0}px)`;x.poi(u,[{transform:y(a)},{transform:y(z)}],t,"morbida",{duration:700})};
  const matita=`<em class="ma">${svg(MAT)}</em>`,oggiR=(b,o,n)=>`<div class="bx gio3"><small>Oggi</small>${riga("rt","Turno di mattina",n,o,SOLE,ARA).replace("</div></div>",matita+"</div></div>")}${b}</div>`;
  /* la matita sul turno apre entrata e uscita */
  V.or1={ms:7000,h:()=>app(`${oggiR(riga("ri","Palestra","Schiena e bicipiti","18:30",PESO,VER),"7:00","Turno, fino alle 15")}<div class="bx cz orz"><p><b>Entrata</b><b>Uscita</b></p><div>${ruota(7,0)}${ruota(15,0)}</div></div>`),
    via(x){const m=x.$(".ma"),t=2600;x.sale(x.$(".gio3"),120);x.$$(".gio3 .rg").forEach((r,i)=>x.sale(r,340+i*110));x.poi(m,[{scale:"1"},{scale:"1.35",offset:.4},{scale:"1"}],1500,"morbida",{duration:700});x.batte(m,t);
      x.va(x.$(".orz"),[{opacity:0,transform:"translateY(90px) scale(.92)"},{opacity:1,transform:"none"}],t+180);x.$$(".wo").forEach((e,i)=>x.va(e,[{opacity:0,transform:"translateY(16px)"},{opacity:1,transform:"none"}],t+340+i*90));
      x.dito(x.tocco(t,m).concat([[t+700,m]]))}};
  /* due tasti spostano l'uscita, la rotella gira, e sotto le ore si rifanno */
  V.or2={ms:9400,h:()=>fo("Mattina, di solito 7 – 15",`<div class="bx orc"><div class="wd2"><div><small>Entrata</small>${ruota(7,0)}</div><div><small>Uscita</small>${ruota(15,0)}</div></div><div class="oq">${["− 30 min","+ 15 min","+ 30 min","+ 1 ora"].map(n=>`<b>${n}</b>`).join("")}</div><div class="oh">${[["8 ore","come al solito"],["9 ore","1 ora in più del solito"],["9 h 30","1 h 30 in più del solito"]].map(([a,b])=>`<span><b>${a}</b> ${b}</span>`).join("")}</div></div><div class="ag ars">Salva</div>`),
    via(x){const Q=x.$$(".oq b"),H=x.$$(".oh span"),w=x.$$(".wo")[1],a=2300,b=4300;x.sale(x.$(".orc"),120);x.sale(x.$(".ag"),300);Q.forEach((e,i)=>x.pop(e,440+i*60,.7));
      x.batte(Q[3],a);giraR(x,w,0,15,16,a+80);x.muta(H[0],H[1],a+300);x.batte(Q[2],b);giraR(x,w,1,0,30,b+80);x.va(H[2],[{opacity:0,transform:"translateY(14px)"},{opacity:1,transform:"none"}],b+390);x.poi(H[1],[{opacity:1,transform:"none"},{opacity:0,transform:"translateY(-14px)"}],b+300,"scatto");
      if(RED.matches){H[0].style.opacity=H[1].style.opacity=0}
      x.batte(x.$(".ag"),6500);x.dito([].concat(x.tocco(a,Q[3]),x.tocco(b,Q[2]),x.tocco(6500,x.$(".ag")),[[7200,x.$(".ag")]]))}};
  /* nel mese cambia un giorno solo: il colore resta, e il turno nell'elenco e' quello di prima */
  V.or3={ms:7800,h:()=>app(`<div class="pn orp">${[["Mattina","7 – 15",C.M],["Pomeriggio","14 – 22",C.P]].map(([n,o,c])=>`<span style="--c:${c}">${n}<small>${o}</small></span>`).join("")}</div>${griglia(14)}<div class="orb">${oggiR("","7:00<small>16:30</small>","Di solito 7 – 15")}</div>`,"Mese"),
    via(x){const P=x.$$(".pn>span"),t=2600,z=x.$$(".gr>span");P.forEach((e,i)=>x.pop(e,100+i*80,.7));apreGriglia(x,200);[0,1,2,7,8].forEach((i,k)=>x.pop(metti(x,i,"M"),520+k*60,.7));[3,4,9,10,11].forEach((i,k)=>x.pop(metti(x,i,"P"),580+k*60,.7));[5,6,12,13].forEach((i,k)=>x.pop(metti(x,i,"L"),640+k*60,.7));
      const e=z[1].lastElementChild,u=e.lastElementChild,n=document.createElement("u");n.textContent="16:30";n.className="nu";u.after(n);x.batte(z[1],t);x.muta(u,n,t+60);x.sale(x.$(".orb"),t+300,26);
      x.poi(P[0],[{scale:"1"},{scale:"1.06",offset:.4},{scale:"1"}],4700,"morbida",{duration:800});[0,2,7,8].forEach((i,k)=>x.batte(z[i].lastElementChild,4900+k*90))}};

  /* ================================ turni spezzati ================================ */
  /* il foglio del turno: da continuato a spezzato, la giornata si apre in due e in mezzo resta la pausa */
  V.sp1={ms:7600,h:()=>fo("Spezzato",`${seg(["Continuato","Spezzato"],0)}<div class="bx ba"><div class="bb"><u>3 ore libere</u><i><b>4 ore</b></i><i><b>4 ore</b></i></div><p><span>9</span><b>8 ore di turno</b><span>20</span></p></div><div class="bx oz tre"><div><em><span>Orario</span><span>Prima parte</span></em><b>9:00</b><s>–</s><b><span>17:00</span><span>13:00</span></b></div><div><em>Seconda parte</em><b>16:00</b><s>–</s><b>20:00</b></div></div>`,"Mese"),
    via(x){const t=2100,B=x.$$(".bb>i"),R=x.$$(".oz>div"),e=R[0].querySelectorAll("em span"),n=R[0].querySelectorAll("b span"),w=x.$(".bb").offsetWidth*.1365,z=x.$$(".ba p span");x.sale(x.$(".sg"),120);x.sale(x.$(".ba"),220);x.sale(x.$(".oz"),320);
      segVa(x,0,1,t);const d=t+240;x.va(B[0],[{transform:`translateX(${w}px)`,borderRadius:"13px 0 0 13px"},{transform:"none",borderRadius:"13px"}],d);x.va(B[1],[{transform:`translateX(${-w}px)`,borderRadius:"0 13px 13px 0"},{transform:"none",borderRadius:"13px"}],d);
      B.forEach(b=>x.va(b.firstChild,[{opacity:0},{opacity:1}],d+260));x.va(x.$(".bb u"),[{opacity:0,transform:"scaleX(.1)"},{opacity:1,transform:"none"}],d+60);
      x.muta(e[0],e[1],d);x.muta(n[0],n[1],d);x.va(R[1],[{opacity:0,transform:"translateY(-20px)"},{opacity:1,transform:"none"}],d+140);z.forEach(e=>x.va(e,[{opacity:0},{opacity:1}],d+260));
      x.poi(x.$(".bb u"),[{scale:"1"},{scale:"1.05",offset:.4},{scale:"1"}],4700,"morbida",{duration:700});
      x.dito(x.tocco(t,x.$$(".sg b")[1]).concat([[t+700,x.$$(".sg b")[1]]]))}};
  /* sul mese: scegli lo spezzato, tocchi i giorni, e ogni casella si divide in due */
  V.sp2={ms:8200,h:()=>app(`<div class="pn">${[["Mattina",C.M],["Spezzato",ARA],["Libero",C.L]].map(([n,c])=>`<span style="--c:${c}">${n}<u></u></span>`).join("")}</div>${griglia(21)}`,"Mese"),
    via(x){const P=x.$$(".pn>span"),G=x.$$(".gr>span"),dove=[1,3,8,10];P.forEach((e,i)=>x.pop(e,100+i*70,.7));apreGriglia(x,240);[0,2,4,7,9].forEach((i,k)=>x.pop(metti(x,i,"M"),620+k*55,.7));[5,6,12,13].forEach((i,k)=>x.pop(metti(x,i,"L"),700+k*55,.7));
      scelto(x,P[1],1900);dove.forEach((i,k)=>{G[i].insertAdjacentHTML("beforeend",spez(9,13,16,20,ARA));const e=G[i].lastElementChild,q=3000+k*620,[a,b]=e.children;x.va(e,[{opacity:0,transform:"scale(.7)"},{opacity:1,transform:"none"}],q);x.va(a,[{transform:"translateY(40%)"},{transform:"none"}],q+120);x.va(b,[{transform:"translateY(-40%)"},{transform:"none"}],q+120)});
      x.dito([].concat(x.tocco(1900,P[1]),...dove.map((i,k)=>[[2960+k*620,G[i],1],[3120+k*620,G[i]]]),[[5700,G[10]]]))}};
  /* il giorno: due parti di turno, e nella pausa ci sta la palestra */
  V.sp3={ms:7600,h:()=>app(`<div class="rq du3"><div class="bx"><i style="background:${ARA}"></i><small>Turno</small><b>8 h</b></div><div class="bx"><i style="background:${VER}"></i><small>Pausa</small><b>3 h</b></div></div><div class="bx gio3">${riga("rt","Turno spezzato","Prima parte, 4 ore","9:00",SOLE,ARA)}<div class="pau"><time>13:00</time><div><span>Pausa, sei libero</span></div>${riga("ri","Palestra","Fino alle 15:00","14:00",PESO,VER)}</div>${riga("rt","Turno spezzato","Seconda parte, 4 ore","16:00",SOLE,ARA)}</div>`),
    via(x){const q=x.$$(".rq .bx"),R=x.$$(".gio3>*"),p=x.$(".pau>div"),a=x.$(".pau .rg"),t=3400;q.forEach((e,i)=>x.sale(e,100+i*80));x.sale(x.$(".gio3"),260);x.sale(R[0],480);x.sale(R[2],640);
      x.va(x.$(".pau>time"),[{opacity:0},{opacity:1}],1100);x.va(p,[{opacity:0,transform:"scaleY(.3)"},{opacity:1,transform:"none"}],1100);x.poi(p,[{scale:"1"},{scale:"1.03",offset:.4},{scale:"1"}],1900,"morbida",{duration:700});
      x.batte(p,t-20);x.va(a,[{opacity:0,transform:"translateY(26px) scale(.94)"},{opacity:1,transform:"none"}],t+160,"gioia");
      x.dito(x.tocco(t,p).concat([[t+600,p]]))}};

  /* ================================ chi ha la precedenza ================================ */
  V.pr1={ms:8200,h:()=>fo("Chi ha la precedenza?",`<div class="bx es"><span style="--c:${BLU}"><i>${svg(LAVORO)}</i><b>Lavoro</b><small>17 – 18</small></span><span class="gi" style="--c:${VER}"><i>${svg(PESO)}</i><b>Palestra</b><small><s>17</s> 18 – 19</small></span></div><div class="bx li">${[["Turni",ARA,SOLE],["Lavoro",BLU,LAVORO],["Salute","#30B0C7",DENTE],["Palestra",VER,PESO]].map(([n,c,i],k)=>`<div style="--c:${c}"><i>${svg(i)}</i><span>${n}</span>${k?lev():"<small>Sempre</small>"}</div>`).join("")}</div>`),
    via(x){const E=x.$$(".es>span"),L=x.$$(".lv"),R=x.$$(".li>div"),o=E[1].querySelector("small");x.sale(x.$(".es"),120);x.sale(x.$(".li"),220);R.forEach((r,i)=>x.sale(r,360+i*60,10));x.sale(E[0],420,10);
      leva(x,L[0],1,1900);x.va(E[1],[{transform:"translate(-22px,-14px)",opacity:.35},{transform:"none",opacity:1}],2150);x.va(o.firstChild,[{opacity:0},{opacity:1}],2300);x.poi(E[0],[{boxShadow:`0 0 0 0 ${BLU}`},{boxShadow:`0 0 0 2.5px ${BLU}`}],2100);
      leva(x,L[1],1,4300);x.dito([].concat(x.tocco(1900,L[0]),x.tocco(4300,L[1]),[[5000,L[1]]]))}};
  /* un impegno di una categoria accesa: quanto dura, e gli orari liberi cambiano con lui */
  V.pr2={ms:8800,h:()=>fo("Dentista",`<div class="bx ca"><span>Durata</span>${seg(["30 min","1 ora","2 ore"],0)}</div><div class="bx ol lib"><small>Orari liberi, domani</small><div>${["9:00","10:00","11:00","15:30","17:00","18:30"].map(o=>`<b>${o}<u></u></b>`).join("")}</div></div><div class="ag"><span>Scegli un’ora</span><span>Aggiungi, domani alle 11</span></div>${cps("Dentista, domani alle 11")}`),
    via(x){const H=x.$$(".ol b"),A=x.$$(".ag span");x.sale(x.$(".ca"),120);x.sale(x.$(".ol"),240);x.sale(x.$(".ag"),340);H.forEach((e,i)=>x.pop(e,420+i*60,.7));
      segVa(x,0,1,2100);[3,5].forEach((i,k)=>x.poi(H[i],[{opacity:1,transform:"none"},{opacity:.22,transform:"scale(.9)"}],2320+k*80,"scatto"));
      scelto(x,H[2],3900);x.muta(A[0],A[1],4000);x.batte(x.$(".ag"),5700);cpsVa(x,5900);
      x.dito([].concat(x.tocco(2100,x.$$(".sg b")[1]),x.tocco(3900,H[2]),x.tocco(5700,x.$(".ag")),[[6400,x.$(".ag")]]))}};
  /* l'ora e' occupata: l'altro impegno passa a un'altra ora, oppure con la levetta resta */
  V.pr3={ms:10000,h:()=>fo("Dentista",`<div class="bx ol lib"><small>Orari liberi, domani</small><div>${["9:00","11:00","12:00","15:00","16:00","18:00"].map((o,i)=>`<b${i===5?' class="im"':""}>${o}${i===5?"<em>Palestra</em>":""}<u></u></b>`).join("")}</div></div><div class="bx sp mo"><i>${svg(PESO)}</i><p><span>Palestra</span><small><span>Passa alle <b>19:00</b></span><span>Resta alle <b>18:00</b></span></small></p>${lev("si")}</div><div class="ag"><span>Scegli un’ora</span><span>Aggiungi, domani alle 18</span></div>`),
    via(x){const H=x.$$(".ol b"),A=x.$$(".ag span"),s=x.$(".sp"),m=s.querySelectorAll("small>span"),l=x.$(".lv");x.sale(x.$(".ol"),120);x.sale(x.$(".ag"),260);H.forEach((e,i)=>x.pop(e,320+i*60,.7));
      scelto(x,H[5],2100);x.muta(A[0],A[1],2200);x.sale(s,2350,24);
      leva(x,l,0,4900);x.muta(m[0],m[1],4950);if(!RED.matches){leva(x,l,1,7000);x.poi(m[1],[{opacity:1,transform:"none"},{opacity:0,transform:"translateY(14px)"}],7050,"scatto");x.poi(m[0],[{opacity:0,transform:"translateY(-14px)"},{opacity:1,transform:"none"}],7140)}else{l.style.backgroundColor=VER;l.firstChild.style.transform="translateX(16px)";m[0].style.opacity=1;m[0].style.transform="none";m[1].style.opacity=0}
      x.dito([].concat(x.tocco(2100,H[5]),x.tocco(4900,l),x.tocco(7000,l),[[7700,l]]))}};

  /* ================================ clienti e prenotazioni ================================ */
  /* la domanda «Come usi il calendario?», e la scheda che compare */
  V.cl1={ms:7600,h:()=>app(`<b class="dq">Come usi il calendario?</b><div class="d2"><div class="bx"><div class="mi"><span style="--c:${ARA}">Turno<u>9 – 13</u></span><span style="--c:${VER}">Palestra<u>18:30</u></span></div><b>Turni e impegni</b></div><div class="bx"><div class="mi"><span style="--c:${BLU}">Anna<u>15 – 16</u></span><p><u>16:30</u><u>17:30</u></p></div><b>Anche appuntamenti con i clienti</b><s></s></div></div><div class="bx cc2"><p><b>Clienti</b></p><div><span><i style="--c:${BLU}">${svg(ICO.link)}</i>La tua pagina</span><span><i style="--c:${VER}">${svg(ICO.chat)}</i>Invia orari</span></div></div>`,"Calendario"),
    via(x){const B=x.$$(".d2>.bx"),t=2200;x.sale(x.$(".dq"),120,14);B.forEach((e,i)=>x.sale(e,240+i*90));x.va(B[1].lastElementChild,[{opacity:0,transform:"scale(1.05)"},{opacity:1,transform:"none"}],t,"scatto");x.batte(B[1],t-20);x.poi(B[0],[{opacity:1},{opacity:.5}],t+80);
      x.va(x.$(".cc2"),[{opacity:0,transform:"translateY(46px) scale(.94)"},{opacity:1,transform:"none"}],t+800);x.$$(".cc2 span").forEach((e,i)=>x.pop(e,t+1050+i*110,.8));x.dito(x.tocco(t,B[1]).concat([[t+700,B[1]]]))}};
  /* gli orari liberi dei prossimi giorni: ne tocchi uno e ci metti un appuntamento */
  V.cl2={ms:9000,h:()=>app(`<div class="bx lbr"><p><b>Orari liberi</b></p>${seg(["30 min","1 ora","2 ore"],1)}${[["Oggi",["15 – 16"]],["Domani",["11:30 – 14","16 – 19"]],["Giovedì",["9 – 13"]],["Venerdì",["13 – 15","18 – 19"]]].map(([g,L])=>`<div><span>${g}</span>${L.map(o=>`<b>${o}</b>`).join("")}</div>`).join("")}</div>${cps("Anna Moretti, domani alle 16")}`,"Calendario"),
    via(x){const R=x.$$(".lbr>div:not(.sg)"),B=x.$$(".lbr>div:not(.sg) b"),t=5000;x.sale(x.$(".lbr"),120);R.forEach((r,i)=>x.sale(r,300+i*80,10));B.forEach((b,i)=>x.pop(b,480+i*70,.7));
      segVa(x,1,2,2400);[0,5].forEach((i,k)=>x.poi(B[i],[{opacity:1,transform:"none"},{opacity:.2,transform:"scale(.9)"}],2620+k*80,"scatto"));
      const s=B[2];s.insertAdjacentHTML("beforeend","<s>16 Anna</s>");x.batte(s,t-20);x.va(s.lastChild,[{opacity:0,transform:"scale(.7)"},{opacity:1,transform:"none"}],t+500,"gioia");cpsVa(x,t+650);
      x.dito([].concat(x.tocco(2400,x.$$(".sg b")[2]),x.tocco(t,s),[[t+700,s]]))}};
  /* la pagina: che cosa si prenota, crei il link, compaiono il codice QR e il tasto per mandarlo */
  V.cl3={ms:9000,h:()=>fo("La tua pagina",`<div class="bx lk"><div class="la"><i style="--c:${BLU}">${svg(ICO.link)}</i><b>Fatti prenotare da un link</b><span class="ag">Crea il mio link</span></div><div class="lb">${finto}<div><b>La tua pagina è accesa</b><span class="ag"><span>Copia il link</span><span>Copiato</span></span></div></div></div><div class="bx sv"><small>Cosa si può prenotare</small><div><span>Consulenza</span><b>1 ora</b></div><div><span>Videochiamata</span><b>30 min</b></div></div>`,"Calendario"),
    via(x){const a=x.$(".la"),z=x.$(".lb"),q=x.$(".qr"),A=a.querySelector(".ag"),c=z.querySelector(".ag"),n=c.children,R=x.$$(".sv>div");x.sale(x.$(".lk"),120);x.sale(x.$(".sv"),260);R.forEach((r,i)=>x.sale(r,500+i*110,10));R.forEach((r,i)=>x.batte(r.lastChild,1500+i*300));
      x.batte(A,3300);x.poi(a,[{opacity:1,transform:"none"},{opacity:0,transform:"scale(.94)"}],3500,"scatto");x.va(z,[{opacity:0},{opacity:1}],3700);x.va(q,[{opacity:0,transform:"scale(.4) rotate(-8deg)"},{opacity:1,transform:"none"}],3700,"gioia");x.sale(z.lastChild,3850,14);
      x.batte(c,6100);x.muta(n[0],n[1],6150);x.dito([].concat(x.tocco(3300,A),x.tocco(6100,c),[[6800,c]]))}};
  /* il telefono del cliente */
  V.cl4={ms:9500,h:()=>`<div class="cl4"><div class="te"><i>${esc((S.nm()||"T")[0].toUpperCase())}</i><b>Prenota con ${esc(S.nm()||"me")}</b></div><div class="bx gg4">${[["mer",30],["gio",31],["ven",1],["sab",2],["dom",3]].map(([g,n])=>`<span><small>${g}</small><b>${n}</b><u></u></span>`).join("")}</div><div class="bx ol lib"><div>${["9:00","11:00","15:00","16:00","17:00","18:00"].map(o=>`<b>${o}<u></u></b>`).join("")}</div></div><div class="bx cm"><p><span>Nome e cognome</span><span>Marco Bianchi</span></p><p><span>Telefono</span><span>333 123 4567</span></p></div><div class="ag"><span>Scegli un orario</span><span>Chiedi gio 31 alle 16:00</span></div><div class="esi"><i>${svg(OK)}</i><b>Richiesta inviata</b><small>Giovedì 31, dalle 16:00 alle 17:00</small></div></div>`,
    via(x){const G=x.$$(".gg4 span"),H=x.$$(".ol b"),P=x.$$(".cm p"),A=x.$$(".ag span"),e=x.$(".esi");x.sale(x.$(".te"),120);[".gg4",".ol",".cm",".ag"].forEach((s,i)=>x.sale(x.$(s),220+i*80));H.forEach((b,i)=>x.pop(b,520+i*50,.7));
      scelto(x,G[1],1900);scelto(x,H[3],3000);x.muta(A[0],A[1],3100);P.forEach((p,i)=>x.muta(p.children[0],p.children[1],4200+i*600));x.batte(x.$(".ag"),6300);
      x.va(e,[{opacity:0},{opacity:1}],6550,"scatto");x.pop(e.children[0],6650,.3);x.segno(e.querySelector("path"),6850);x.sale(e.children[1],6780,12);x.sale(e.children[2],6860,12);
      x.dito([].concat(x.tocco(1900,G[1]),x.tocco(3000,H[3]),[[4000,P[0]]],x.tocco(6300,x.$(".ag"))))}};
  /* la richiesta in Oggi: accetti, e l'appuntamento entra nella giornata */
  V.cl5={ms:9000,h:()=>app(`<div class="bx rc"><div class="cli"><i>${svg(LINK)}</i><p><span>Marco Bianchi</span><small>Consulenza, 1 ora</small></p><small>Giovedì<br>16 – 17</small></div><div class="tb"><b>Accetta</b><span>Altra ora</span><span>No</span></div><div class="tb si"><em>${svg(OK)}Nel calendario</em><b>${svg(ICO.chat)}Avvisa</b></div></div><div class="bx gio3"><small>Giovedì</small>${riga("rt","Turno di mattina","Fino alle 15:00","7:00",SOLE,ARA)}${riga("rl","Marco Bianchi","Consulenza","16:00",LAVORO,BLU)}${riga("ri","Palestra","Schiena e bicipiti","18:30",PESO,VER)}</div>`),
    via(x){const r=x.$(".rc"),T=x.$$(".tb"),a=T[0].firstChild,R=x.$$(".gio3>.rg"),t=4100,h=R[1].offsetHeight+5;x.sale(x.$(".gio3"),120);x.sale(R[0],340);x.va(r,[{opacity:0,transform:"translateY(-60px) scale(.94)"},{opacity:1,transform:"none"}],1100,"gioia");x.va(R[2],[{opacity:0,transform:`translateY(${18-h}px)`},{opacity:1,transform:`translateY(${-h}px)`}],440);
      x.poi(T[0].children[1],[{scale:"1"},{scale:"1.06",offset:.4},{scale:"1"}],2500,"morbida",{duration:600});x.batte(a,t);x.poi(T[0],[{opacity:1,transform:"none"},{opacity:0,transform:"translateY(-10px)"}],t+160,"scatto");x.va(T[1],[{opacity:0,transform:"translateY(12px)"},{opacity:1,transform:"none"}],t+260);x.segno(T[1].querySelector("path"),t+420);
      x.poi(R[2],[{transform:`translateY(${-h}px)`},{transform:"none"}],t+420);x.va(R[1],[{opacity:0,transform:"translateY(-40px) scale(.92)"},{opacity:1,transform:"none"}],t+520,"gioia");
      x.dito(x.tocco(t,a).concat([[t+800,a]]))}};
  /* gli orari in un messaggio */
  V.cl6={ms:8600,h:()=>fo("Invia orari",`<div class="bx gg6">${[["Domani",["11:00","12:00","16:00"]],["Venerdì",["13:00","18:00"]]].map(([g,L])=>`<div><span>${g}</span>${L.map(o=>`<b>${o}<u></u></b>`).join("")}</div>`).join("")}</div><div class="ms"><p><span>Ciao! Questi sono i miei orari liberi:</span><span>• Domani alle 12:00</span><span>• Venerdì alle 18:00</span><span>Quale preferisci?</span></p></div><div class="ag wa">${svg(ICO.chat)}Apri WhatsApp</div>`,"Calendario"),
    via(x){const B=x.$$(".gg6 b"),m=x.$$(".ms span"),P=x.$(".ms p"),h=m[1].offsetHeight,su=(n,t)=>x.poi(P,[{clipPath:`inset(0 0 ${h*n}px 0 round 18px)`},{clipPath:`inset(0 0 ${h*(n-1)}px 0 round 18px)`}],t);x.sale(x.$(".gg6"),120);x.sale(x.$(".ms"),260);x.sale(x.$(".wa"),360);B.forEach((b,i)=>x.pop(b,420+i*60,.7));
      if(!RED.matches)P.style.clipPath=`inset(0 0 ${h*2}px 0 round 18px)`;su(2,2100);su(1,3500);x.va(m[1],[{opacity:0,transform:"translateX(-12px)"},{opacity:1,transform:"none"}],2160);x.va(m[2],[{opacity:0,transform:"translateX(-12px)"},{opacity:1,transform:"none"}],3560);
      /* l'ultima riga sta sotto alle altre finche' non arrivano */
      if(!RED.matches)m[3].style.transform=`translateY(${-2*h}px)`;x.poi(m[3],[{transform:`translateY(${-2*h}px)`},{transform:`translateY(${-h}px)`}],2100);x.poi(m[3],[{transform:`translateY(${-h}px)`},{transform:"none"}],3500);
      scelto(x,B[1],2100);scelto(x,B[4],3500);x.batte(x.$(".wa"),5600);x.dito([].concat(x.tocco(2100,B[1]),x.tocco(3500,B[4]),x.tocco(5600,x.$(".wa")),[[6300,x.$(".wa")]]))}};

  /* ================================ la legenda ================================ */
  /* un turno nuovo si fa largo nella legenda, e quando lo togli se ne va */
  V.le1={ms:9000,h:()=>app(`${griglia(21)}${legge([["Mattina",C.M],["Notte","#5E5CE6"],["Libero",C.L]])}`,"Mese"),
    via(x){const G=x.$$(".gr>span"),L=x.$$(".lg span"),g=x.$(".lg"),w=(L[1].offsetWidth+14)/2,q=2300,z=5900;apreGriglia(x,140);[0,1,2,7,8,14,15,16].forEach((i,k)=>x.pop(metti(x,i,"M"),500+k*50,.7));[5,6,12,13,19,20].forEach((i,k)=>x.pop(metti(x,i,"L"),600+k*50,.7));
      x.va(g,[{opacity:0},{opacity:1}],700);const N=[3,4,10].map(i=>{const e=metti(x,i,"N");e.style.setProperty("--c","#5E5CE6");return e});N.forEach((e,i)=>x.va(e,[{opacity:0,transform:"scale(.6)"},{opacity:1,transform:"none"}],q+i*420,"gioia"));
      if(!RED.matches){L[0].style.transform=`translateX(${w}px)`;L[2].style.transform=`translateX(${-w}px)`}
      const apre=(si,t)=>{const v=[["none",`translateX(${w}px)`],["none",`translateX(${-w}px)`]];[L[0],L[2]].forEach((e,i)=>x.poi(e,(si?[v[i][1],v[i][0]]:v[i]).map(k=>({transform:k})),t))};
      apre(1,q+120);x.va(L[1],[{opacity:0,transform:"scale(.4)"},{opacity:1,transform:"none"}],q+260,"gioia");
      if(!RED.matches){N.forEach((e,i)=>x.poi(e,[{opacity:1,transform:"none"},{opacity:0,transform:"scale(.6)"}],z+i*420,"scatto"));x.poi(L[1],[{opacity:1,transform:"none"},{opacity:0,transform:"scale(.4)"}],z+1000,"scatto");apre(0,z+1080)}
      x.dito([[q-420,G[3]],[q,G[3],1],[q+160,G[3]],[q+420,G[4],1],[q+840,G[10],1],[q+980,G[10]],[z-300,G[3]],[z,G[3],1],[z+420,G[4],1],[z+840,G[10],1],[z+1000,G[10]]])}};
  /* tocchi il nome, scegli il colore, salvi: cambia dappertutto */
  V.le2={ms:8800,h:()=>app(`${griglia(14)}${legge([["Mattina",ARA],["Pomeriggio","#0A84FF"],["Libero",C.L]])}<div class="bx cts"><p><i>M</i><b>Mattina</b></p><div>${["#E8C400",ARA,"#EB4B98","#AF52DE","#3A3A9E","#0A84FF","#00877A"].map(c=>`<i style="--c:${c}"></i>`).join("")}<u></u></div><span class="ag">Salva turno</span></div>`,"Mese"),
    via(x){const L=x.$$(".lg span"),s=x.$(".cts"),D=x.$$(".cts div i"),a=x.$(".cts div u"),nu="#AF52DE",tin=(c)=>`color-mix(in srgb,${c} 28%,var(--bg))`,Q=[0,1,3,7,8,10].map(i=>{const e=metti(x,i,"M");e.style.setProperty("--c",ARA);return e}),d=k=>`translateX(${D[k].offsetLeft-D[0].offsetLeft}px)`,t=6000;
      apreGriglia(x,140);Q.forEach((e,i)=>x.pop(e,480+i*50,.7));[2,4,9,11].forEach((i,k)=>{const e=metti(x,i,"P");e.style.setProperty("--c","#0A84FF");x.pop(e,560+k*50,.7)});[5,6,12,13].forEach((i,k)=>x.pop(metti(x,i,"L"),620+k*50,.7));L.forEach((e,i)=>x.sale(e,760+i*70,8));
      x.batte(L[0],2000);x.va(s,[{opacity:0,transform:"translateY(80px) scale(.95)"},{opacity:1,transform:"none"}],2200);x.va(a,[{transform:d(1)},{transform:d(3)}],4000,"scatto");x.batte(D[3],3980);x.poi(s.querySelector("p i"),[{backgroundColor:ARA},{backgroundColor:nu}],4060);
      x.batte(x.$(".cts .ag"),t-300);Q.forEach((e,i)=>x.poi(e,[{backgroundColor:tin(ARA)},{backgroundColor:tin(nu)}],t+i*70,"morbida",{duration:480}));x.poi(L[0].firstChild,[{backgroundColor:ARA},{backgroundColor:nu}],t+100,"morbida",{duration:480});x.poi(L[0],[{scale:"1"},{scale:"1.12",offset:.4},{scale:"1"}],t+100,"morbida",{duration:600});
      x.dito([].concat(x.tocco(2000,L[0]),x.tocco(4000,D[3]),x.tocco(t-300,x.$(".cts .ag")),[[t+400,x.$(".cts .ag")]]))}};

  /* ================================ le basi ================================ */
  /* il +, una categoria, e l'impegno entra nella giornata */
  V.piu={ms:8200,h:()=>app(`<div class="bx gio3">${riga("rt","Turno di mattina","Fino alle 15:00","7:00",SOLE,ARA)}${riga("ri","Palestra","Schiena e bicipiti","18:00",PESO,VER)}${riga("ri","Cena con Sara","In centro","20:30",CUORE,"#FF375F")}</div><div class="bx cz"><small>Cosa aggiungi?</small><div>${[["Palestra",VER,PESO],["Famiglia","#AF52DE",ICO.casa],["Coppia","#FF375F",CUORE],["Salute","#30B0C7",DENTE]].map(([n,c,i])=>`<span><i style="--c:${c}">${svg(i)}</i>${n}</span>`).join("")}</div></div><b class="pp">${svg(ICO.piu)}</b>${cps("Palestra, oggi alle 18")}`),
    via(x){const R=x.$$(".gio3>.rg"),h=R[1].offsetHeight+5,p=pc()?x.$(".sd u"):x.$(".pp"),z=x.$(".cz"),K=x.$$(".cz span"),t=2000,u=4000;x.sale(x.$(".gio3"),120);x.sale(R[0],340);x.va(R[2],[{opacity:0,transform:`translateY(${18-h}px)`},{opacity:1,transform:`translateY(${-h}px)`}],440);x.pop(x.$(".pp"),500);
      x.poi(x.$(".pp"),[{opacity:1},{opacity:0}],t+120,"scatto");x.poi(x.$(".pp"),[{opacity:0},{opacity:1}],u+420,"scatto");x.batte(p,t);x.va(z,[{opacity:0,transform:"translateY(90px) scale(.9)"},{opacity:1,transform:"none"}],t+160);K.forEach((e,i)=>x.pop(e,t+320+i*70,.5));x.batte(K[0],u);x.poi(z,[{opacity:1,transform:"none"},{opacity:0,transform:"translateY(60px) scale(.94)"}],u+300,"scatto");
      x.poi(R[2],[{transform:`translateY(${-h}px)`},{transform:"none"}],u+500);x.va(R[1],[{opacity:0,transform:"scale(.8)"},{opacity:1,transform:"none"}],u+600,"gioia");cpsVa(x,u+900);
      x.dito([].concat(x.tocco(t,p),x.tocco(u,K[0]),[[u+500,K[0]]]))}};

  /* ================================ gli argomenti ================================ */
  const P=()=>window.Casa.k.P,U=()=>window.Unico,dopo=(f,n)=>setTimeout(f,n||420),tocca=q=>{const e=[...document.querySelectorAll(q)].find(e=>e.getClientRects().length&&!e.closest(".gl,.mv,.vt,[inert]"));if(e)e.click()};
  const colorare=()=>P().showTab("aggiungi"),mese=()=>{if(P().TV!=="month")P().tvSet("month",false);P().showTab("miei")};
  /* v: la versione in cui e' uscito o cambiato; m il disegno piccolo della carta; via: «Provalo adesso» porta li' */
  /* l'ultimo giorno in cui hai lavorato, oppure il prossimo */
  const conTurno=()=>{const K=window.Casa.k;for(const n of [0,-1,-2,-3,-4,-5,-6,-7,...Array.from({length:30},(_,i)=>i+1)]){const k=K.piu(K.oggiK(),n),t=K.turno(k);if(K.lav(t)&&t.s&&t.e)return k}return ""};
  function temi(){const D=pc(),k=D?"Clicca":"Tocca",piu=D?"Aggiungi":"+",foto="La tua foto",p=S.pt(),in2=!!p&&!document.documentElement.classList.contains("solo"),pro=S.conC();return [
    {id:"comandi",v:107,ic:VETRO,c:"#0A84FF",t:"Vetro su barre e pulsanti",s:"Solo su quello che si tocca",m:"<u><i></i></u><b></b>",via(){mese()},passi:[
      {s:"ve1",t:"È di vetro quello che tocchi",p:"Barre e pulsanti hanno tutti lo stesso vetro, come sull’iPhone. Giorni, turni e impegni restano pieni, così si leggono meglio."},
      {s:"ve2",t:"Si accende sotto al dito",p:`Tieni premuto un pulsante${D?" con il mouse":""}: il vetro si allarga, si illumina e ${D?"segue il puntatore":"segue il dito"}. Quando lo lasci, torna al suo posto.`,c:"Anche i movimenti sono più fluidi: barre, schermate e riquadri scivolano al loro posto."}]},
    {id:"aspetto",v:106,ic:LUCE,c:"#FF9500",t:"Chiaro o scuro",s:D?"Con la pillola, o in automatico":"Con la pillola, accanto alla foto",m:PIL,via(){P().showTab("arrivo");dopo(()=>{scrollTo({top:0,behavior:RED.matches?"auto":"smooth"});dopo(()=>window.Tema.saluta(),480)},300)},passi:[
      {s:"as1",t:"Il sole o la luna",p:`${D?"In fondo al menu":"In alto, accanto alla tua foto,"} c’è la pillola dell’aspetto: a sinistra l’app è chiara, a destra è scura. ${k} il lato che vuoi, oppure trascina la lente.`,c:D?"":"Mentre scorri, la pagina passa sotto al vetro, in alto e in basso. La foto e la pillola ti aspettano in cima."},
      {s:"as2",t:"In mezzo fa da sola",p:`Al centro c’è l’eclissi, che vuol dire automatico: quando il ${D?"computer":"telefono"} diventa scuro, diventa scura anche l’app.`,c:/iPhone/.test(navigator.userAgent)?"L’iPhone può cambiare da solo la sera: accendi «Automatico» nelle Impostazioni, dove scegli chiaro o scuro.":""}]},
    {id:"orario",v:104,ic:MAT,c:"#5E5CE6",t:"L’orario di un giorno",s:"Se entri o esci a un’altra ora",m:"<u></u><i></i><b></b>",via(){const k=conTurno();if(k)window.Casa.oraApri(k);else colorare()},passi:[
      {s:"or1",t:"Correggi un giorno solo",p:`Hai finito più tardi, o hai iniziato prima? Apri quel giorno e ${k.toLowerCase()} la matita sul turno.`,d:["Oggi","Il giorno","La matita"]},
      {s:"or2",t:"Metti l’orario vero",p:"Gira le rotelle, o sposta l’uscita con i tasti. Sotto leggi quante ore hai fatto, e quante in più o in meno del solito.",c:"Se il turno è spezzato, trovi gli orari di tutte e due le parti."},
      {s:"or3",t:"I tuoi turni non cambiano",p:"L’orario nuovo vale solo per quel giorno. Nell’elenco dei turni, e negli altri giorni, resta quello di sempre.",c:`Hai cambiato idea? ${k} di nuovo la matita, poi «Rimetti».`}]},
    {id:"spezzati",v:103,ic:SOLE,c:ARA,t:"Turni spezzati",s:"Due orari nello stesso giorno",m:"<i></i><u></u><i></i>",via(){colorare();dopo(()=>tocca("#addpage [data-fved]"),1000)},passi:[
      {s:"sp1",t:"Un turno in due parti",p:"Lavori mattina e sera, con una lunga pausa in mezzo? Apri il tuo turno, scegli «Spezzato» e scrivi i due orari.",d:[piu,"Turni","Modifica"]},
      {s:"sp2",t:"Si colora come gli altri",p:`Scegli il turno e ${k.toLowerCase()} i giorni in cui lo fai. Nel mese la casella si divide in due: sopra la prima parte, sotto la seconda.`,d:[piu,"Turni"]},
      {s:"sp3",t:"La pausa resta libera",p:"Le ore di lavoro contano solo le due parti. Nella pausa puoi segnare altri impegni, e non si accavallano al turno."}]},
    {id:"precedenza",v:103,ic:'<path d="M12 4l2.400 5 5.600.700-4.100 3.800 1.100 5.500-5-2.800-5 2.800 1.100-5.500L4 9.700 9.600 9z"/>',c:"#FF375F",t:"Chi ha la precedenza",s:"Se due impegni si accavallano",m:"<i></i><i></i>",via(){U().prec()},passi:[
      {s:"pr1",t:"Che cosa conta di più?",p:"Accendi le categorie più importanti per te. Se due impegni cadono alla stessa ora, quelle accese restano al loro posto. I turni hanno sempre la precedenza.",d:[foto,"Chi ha la precedenza"]},
      {s:"pr2",t:"Vedi subito le ore libere",p:"Quando aggiungi un impegno di una categoria accesa, l’app ti mostra gli orari liberi di quel giorno, in base a quanto dura.",d:[piu,"La categoria"]},
      {s:"pr3",t:"L’altro impegno si sposta",p:"Puoi scegliere anche un’ora già occupata: l’app propone un nuovo orario per l’altro impegno. Con la levetta decidi se spostarlo.",c:"Gli impegni di coppia e quelli che si ripetono restano sempre dove sono."}]},
    {id:"clienti",v:103,ic:LINK,c:BLU,t:"Clienti e prenotazioni",s:"Ore libere, link e richieste",m:`${finto}<b>${svg(OK)}</b>`,prova:pro?"":"Accendi questa parte",via(){if(S.conC())window.Clienti.apri();else U().domanda(true)},passi:[
      {s:"cl1",t:"Lavori su appuntamento?",p:"Accendi questa parte: l’app ti mostra le ore libere e raccoglie le prenotazioni. I tuoi turni e i tuoi impegni restano uguali.",d:[foto,"Clienti e prenotazioni"]},
      {s:"cl2",t:"Le tue ore libere",p:`L’app toglie turni e impegni, e ti mostra il tempo che resta. ${k} un orario verde per metterci un appuntamento.`,c:"Con «Cambia orari» decidi in quali giorni lavori, e da che ora a che ora."},
      {s:"cl3",t:"Crea il tuo link",p:"Scrivi che cosa si può prenotare e quanto dura. Poi mandi il link in un messaggio, o fai inquadrare il codice QR.",d:[QUI(),"Clienti","La tua pagina"]},
      {s:"cl4",t:"Il cliente sceglie da solo",p:"Apre il link, sceglie un orario libero e lascia nome e telefono. Non deve registrarsi, e non vede né i turni né gli impegni."},
      {s:"cl5",t:"L’ultima parola è tua",p:"La richiesta arriva in «Oggi». Con «Accetta» l’appuntamento entra nel calendario, con «Altra ora» proponi un altro orario.",c:"Le richieste si vedono quando apri l’app. Metti il tuo WhatsApp nella pagina: il cliente potrà anche avvisarti."},
      {s:"cl6",t:"Oppure scrivi tu",p:"Scegli qualche ora libera, e l’app prepara il messaggio da mandare su WhatsApp. Funziona anche senza il link.",d:[QUI(),"Clienti","Invia orari"]}]},
    {id:"legenda",v:103,ic:ICO.tav,c:"#AF52DE",t:"La legenda del mese",s:"I nomi e i colori dei turni",m:"<i></i><u></u><i></i><u></u><i></i><u></u>",via(){mese();dopo(()=>{const l=[...document.querySelectorAll(".n-lg")].find(e=>e.getClientRects().length);if(l)l.scrollIntoView({block:"center",behavior:RED.matches?"auto":"smooth"})},900)},passi:[
      {s:"le1",t:"Sempre aggiornata",p:"Sotto al mese trovi i turni che hai segnato, con il loro colore. Se ne aggiungi uno compare, se lo togli sparisce."},
      {s:"le2",t:"Il colore si cambia da lì",p:`${k} un nome nella legenda, scegli un altro colore e salva: cambia in tutto il calendario.`,d:["Mese","Il nome, sotto al calendario"]}]},
    {id:"oggi",v:101,ic:'<rect x="4" y="5.500" width="16" height="14.500" rx="3.500"/><path d="M4 10.500h16M8.500 3.500v4M15.500 3.500v4"/>',c:"var(--red)",t:"La tua giornata",s:"Turni e impegni insieme",via:null,passi:[
      {s:"oggi",t:"Tutto in una pagina",p:`In «Oggi» trovi turni${pro?", lavoro e":" e"} impegni, in ordine di orario. ${k} un giorno in alto, e la pagina passa a quel giorno.`},
      {s:"piu",t:"Aggiungi quello che vuoi",p:`${k} ${D?"«Aggiungi»":"il +"} e scegli la categoria: palestra, famiglia, salute. Poi scrivi che cosa fai e a che ora.`}]},
    {id:"colora",v:94,ic:'<path d="M5 19l1-4.500L16 4.500l3.500 3.500-10 10z"/><path d="M13.500 7l3.500 3.500"/>',c:"#0A84FF",t:"Colorare i turni",s:"Tanti giorni in pochi tocchi",via(){colorare();dopo(()=>window.apriColora&&window.apriColora(),1000)},passi:[
      {s:"colora",t:"I turni si colorano",p:`Scegli un turno e ${k.toLowerCase()} i giorni in cui lo fai. Con «Lun – Ven» o «Settimana» ne colori tanti insieme.`,c:"Se i turni si ripetono, l’app se ne accorge e ti chiede se deve continuare lei."}]},
    {id:"insieme",v:99,ic:CUORE,c:"#FF2D55",t:in2?"Tu e "+p:"In due",s:in2?"I giorni liberi in comune":"Collega il tuo partner",via(){if(in2)P().showTab("insieme");else location.href="account.html"+((window.__fbMe||{}).modo==="coppia"?"#guida":"")},prova:in2?"":"Collega il partner",passi:[
      in2?{s:"insieme",t:"Quando siete liberi insieme",p:"In «Insieme» vedi i tuoi turni e quelli di "+p+", uno sopra l’altro.",c:"L’app trova da sola il prossimo giorno libero per tutti e due."}
        :{s:"insieme",t:"In due è più comodo",p:"Collega il tuo partner, e ognuno vede i turni dell’altro. L’app trova da sola i giorni liberi in comune.",d:[foto,(window.__fbMe||{}).modo==="coppia"?"Collega il tuo partner":"Account"]}]},
    {id:"tua",v:100,ic:'<path d="M4 7h8.500M19.500 7h.5M4 17h.5M11.500 17H20"/><circle cx="16" cy="7" r="2.800"/><circle cx="8" cy="17" r="2.800"/>',c:"#8E8E93",t:"Falla come piace a te",s:"Riquadri, colore e icona",via(){window.Casa.gusti()},passi:[
      {s:"tua",t:"Falla come piace a te",p:"Scegli i riquadri da vedere, il colore principale e l’icona dell’app.",d:[foto,"Personalizza"],c:"Sulla schermata Home l’icona cambia quando togli l’app e la rimetti."}]}
  ].filter(t=>U()||!/orario|spezzati|precedenza|clienti|legenda/.test(t.id))}

  /* ================================ l'indice ================================ */
  /* quali capitoli hai gia' letto: solo su questo telefono */
  const KL=()=>"turni-guida-letti-"+(window.__fbUid||"x"),letti=()=>{try{return JSON.parse(localStorage.getItem(KL())||"[]")}catch(e){return []}},segna=t=>{try{const L=letti(),k=t.id+t.v;if(!L.includes(k))localStorage.setItem(KL(),JSON.stringify(L.concat(k)))}catch(e){}};
  const NUM=["","Una cosa nuova, spiegata","Due cose nuove, spiegate","Tre cose nuove, spiegate","Quattro cose nuove, spiegate","Cinque cose nuove, spiegate","Sei cose nuove, spiegate"];
  let G=null;
  /* o.da: l'ultima versione vista, e si vedono solo le novita'; senza, tutti gli argomenti. o.via quando si chiude */
  function apri(o){o=o||{};if(G)return;const VERS=o.ver||107,L=temi(),nov=o.da!=null,N=nov?L.filter(t=>t.v>o.da):L.filter(t=>t.v===VERS),B=nov?[]:L.filter(t=>t.v!==VERS);if(!N.length&&!B.length||nov&&!N.length){if(o.via)o.via();return}
    const e=document.createElement("div");e.id="gui";e.setAttribute("role","dialog");e.setAttribute("aria-modal","true");e.setAttribute("aria-label",nov?"Novità":"Come funziona");if(nov)e.className="nov";
    const stato=t=>letti().includes(t.id+t.v)?`<em class="ok">${svg(OK)}Visto</em>`:`<em>${t.passi.length>1?t.passi.length+" passi":"1 passo"}</em>`;
    const carta=t=>`<button type="button" class="g-c" data-t="${t.id}" style="--c:${t.c}">${t.m?`<span class="g-m ${t.id}" aria-hidden="true">${t.m}</span>`:`<span class="g-m ico" aria-hidden="true"><i>${svg(t.ic)}</i></span>`}<b>${esc(t.t)}</b><small>${esc(t.s)}</small><span class="g-s">${stato(t)}</span></button>`;
    const fila=t=>`<button type="button" class="g-r" data-t="${t.id}" style="--c:${t.c}"><i>${svg(t.ic)}</i><span><b>${esc(t.t)}</b><small>${esc(t.s)}</small></span><span class="g-s">${stato(t)}</span>${svg(ICO.dx,"dx")}</button>`;
    e.innerHTML=`<div class="g-top"><button type="button" class="g-x" aria-label="Chiudi">${svg(ICO.x)}</button></div><div class="g-sc"><div class="g-in"><h1>${nov?"Novità":"Come funziona"}</h1><p>${nov?(NUM[N.length]||"Le cose nuove, spiegate")+" passo passo.":"Ogni argomento è spiegato passo passo."}</p>
      ${N.length?`${nov?"":"<h2>Novità</h2>"}<div class="g-ca">${N.map(carta).join("")}</div>`:""}${B.length?`<h2>Le basi</h2><div class="g-li">${B.map(fila).join("")}</div>`:""}</div></div>${nov?'<div class="g-pie"><button type="button" class="n1"></button><button type="button" class="n2"></button></div>':""}`;
    document.body.append(e);/* il disegno della carta parte dal tema che c'e' adesso */const pl=e.querySelector(".g-m .tpl"),n=document.documentElement.dataset.theme==="dark"?1:0;if(pl)window.Tema.film(pl.firstChild,{ms:7200,giri:1,K:[[0,2*n],[1300,1],[3300,2-2*n],[5700,2*n]],buio:[[0,n],[3420,1-n],[5820,n]],ogni:b=>pl.parentNode.classList.toggle("buio",!!b)});const era=document.activeElement,q=s=>e.querySelector(s),pross=()=>N.find(t=>!letti().includes(t.id+t.v));G={e,o};
    const tasti=()=>{if(!nov)return;const p=pross();q(".n1").textContent=p?p===N[0]?"Inizia":"Continua":"Ho capito";q(".n2").textContent="Più tardi";q(".n2").style.visibility=p?"":"hidden"};tasti();
    const A=window.Ios.A,su=[...e.querySelectorAll("h1,.g-in>p,h2,.g-c,.g-r,.g-pie")];A(e,[{opacity:0},{opacity:1}],{duration:260,easing:"ease-out"});if(!RED.matches)su.forEach((x,i)=>M.sale(x,i,16));
    const fuori=()=>{const g=G;if(!g)return;G=null;document.removeEventListener("keydown",key,true);e.style.pointerEvents="none";M.poi(A(e,[{opacity:1,transform:"none"},{opacity:0,transform:"scale(1.03)"}],{duration:240,easing:"ease-in",fill:"forwards"}),()=>e.remove());if(era&&era.isConnected&&era!==document.body)try{era.focus({preventScroll:true})}catch(_){}if(o.via)o.via()};
    const leggi=t=>{M.vibra(6);S.apri(t.passi,{cap:t.t,si:"Fatto",no:t.via?t.prova||"Provalo adesso":"",via:x=>{if(x===true||x==="prova")segna(t);e.inert=false;const b=q(`[data-t="${t.id}"]`);b.querySelector(".g-s").innerHTML=stato(t);tasti();
        if(x==="prova"){fuori();dopo(t.via,320);return}if(x===true&&!RED.matches)M.anima(b.querySelector(".g-s"),[{opacity:0,transform:"scale(.4)"},{opacity:1,transform:"none"}],"gioia",{delay:320});
        const n=x===true&&nov?q(".n1"):b;try{n.focus({preventScroll:true})}catch(_){}}});e.inert=true};
    const key=ev=>{if(document.querySelector("#sto:not([inert])"))return;if(ev.key==="Escape"){ev.preventDefault();ev.stopPropagation();fuori();return}if(ev.key!=="Tab")return;const F=[...e.querySelectorAll("button")].filter(x=>x.style.visibility!=="hidden"),i=F.indexOf(document.activeElement),n=ev.shiftKey?i<=0?F.length-1:i-1:i===F.length-1?0:i+1;F[n].focus();ev.preventDefault()};document.addEventListener("keydown",key,true);
    e.addEventListener("click",ev=>{const b=ev.target.closest("button");if(!b)return;if(b.dataset.t){leggi(L.find(t=>t.id===b.dataset.t));return}if(b.matches(".n1")){const p=pross();if(p){leggi(p);return}}M.vibra(6);fuori()});
    e.tabIndex=-1;e.focus({preventScroll:true})}
  return {apri,temi};
})();
