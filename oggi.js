/* Oggi: la settimana e il turno del giorno scelto, che si scorrono di lato (sul computer anche con le frecce); sotto i riquadri che hai scelto tu (vedi "og" in riquadri.js).
   I riquadri del giorno seguono quello scelto in alto. */
(function(){
  const Casa=window.Casa,K=Casa.k,{M,P,$,$$,esc,cap,ic,da,piu,oggiK,dist,dow,h5,num,plu,lungo,nome,turno,lav,colT,icoT,oreT,oraT,nomeT,impegni,colI,icoI,oraI,fatto,apreI}=K;
  const PRIMA=4,DOPO=16,L7=["L","M","M","G","V","S","D"];
  const box=document.createElement("div");
  let sel="",sett=0,fermo=0,tab=0;
  const hm=s=>Math.round(K.hm(s)*60);
  const lun=()=>P.weekKey(oggiK()),primo=()=>piu(lun(),-PRIMA*7),giorni=(PRIMA+DOPO+1)*7;
  const diff=(a,b)=>Math.round((da(b)-da(a))/864e5),posto=k=>Math.max(0,Math.min(giorni-1,diff(primo(),k)));
  const mese=k=>cap(P.MESI[da(k).getMonth()])+(da(k).getFullYear()!==da(oggiK()).getFullYear()?" "+da(k).getFullYear():"");
  const parole={lib:"Libero",fer:"Ferie",mal:"Malattia"},titolo=t=>!t?"Nessun turno":lav(t)?nomeT(t):parole[t.t];
  const tinta=k=>{const t=turno(k);return t?colT(t):"#8E8E93"};
  const fra=m=>m<60?plu(m,"minuto","minuti"):plu(Math.floor(m/60),"ora","ore")+(m%60?" e "+m%60+" min":"");
  const minuti=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};
  /* da che minuto a che minuto lavori in un giorno: se il turno passa la mezzanotte, il resto e' il giorno dopo */
  function pezzi(k,chi){const o=[],t=turno(k,chi),i=turno(piu(k,-1),chi);
    if(lav(i)&&i.s&&i.e&&hm(i.e)<=hm(i.s)&&hm(i.e)>0)o.push([0,hm(i.e),i,1]);
    if(lav(t)&&t.s&&t.e)P.parti(t.x).forEach(([a,b])=>o.push([hm(a),hm(b)<=hm(a)?1440:hm(b),t,0]));return o}
  const pc=n=>(n/14.4).toFixed(2)+"%";
  const pezzo=(p,c)=>`<i style="left:${pc(p[0])};width:${pc(p[1]-p[0])};--c:${c||colT(p[2])}"></i>`;
  /* ---------- il giorno ---------- */
  /* il prossimo giorno di lavoro, per riempire i giorni liberi con una cosa che serve */
  function torni(k){for(let i=1;i<22;i++){const q=piu(k,i),t=turno(q);if(t&&lav(t))return {k:q,t,n:i}}return null}
  function adesso(k,t){if(dist(k)!==0||!lav(t)||!t.s||!t.e)return "";const n=minuti(),a=hm(t.s),b=hm(t.e)<=a?hm(t.e)+1440:hm(t.e);
    return n<a?["Inizi fra",fra(a-n),0]:n<b?["Finisci fra",fra(b-n),(n-a)/(b-a)]:["Per oggi","hai finito",1]}
  function riga(o){const x=o.x;return `<div class="n-bx o-im${fatto(o)?" ok":""}" style="--c:${colI(o)}"><button type="button" class="o-ap" ${apreI(o)}><i>${ic(icoI(o))}</i><span><b>${esc(x.titolo)}</b>${x.nota?`<small>${esc(x.nota)}</small>`:""}</span><time>${x.start?`${esc(x.start)}${x.end?`<small>${esc(x.end)}</small>`:""}`:"<small>Tutto il giorno</small>"}</time></button>${o.mine?`<button type="button" class="n-ck" role="checkbox" aria-checked="${fatto(o)}" aria-label="Fatto: ${esc(x.titolo)}" data-nf="${esc(o.id)}"${o.od?` data-od="${o.od}"`:""} data-k="${x.data}">${ic("ok")}</button>`:""}</div>`}
  /* una persona, una riga: il nome e la sua giornata, con l'orario scritto dentro */
  const corsia=(n,Z,c,o,k)=>{const sz=Z.length>1&&!Z[0][3]&&!!Z[0][2].sp,v=sz?[Z[0][0],Z[Z.length-1][1]]:Z[0],lg=v&&v[1]-v[0]>=420;if(v&&v[3]&&Z.length===1)o="Smonti alle "+h5(v[2].e);return `<div class="o-co" style="--c:${c}"><b>${n}</b><div class="o-bin">${Z.map(p=>pezzo(p,n==="Tu"?"":c)).join("")}${k?`<s style="left:${pc(minuti())}"></s>`:""}${lg&&Z.length===1?`<em style="left:${pc(v[0])};width:${pc(v[1]-v[0])}">${o}</em>`:`<em class="fu${sz?" sz":""}" style="${!v?"left:0":v[0]>720||sz&&v[0]>1440-v[1]?"right:"+pc(1440-v[0]):"left:"+pc(v[1])}">${o}</em>`}</div></div>`};
  /* 14:30 = 14 grande e 30 piccolo in alto, come i prezzi */
  const cifre=h=>{const [a,b]=h.split(":");return `<b class="o-ci">${+a}</b><sup>${b}</sup>`};
  const orario=t=>!t?"Nessun turno":lav(t)?oraT(t):parole[t.t];
  function giorno(k){const t=turno(k),L=t&&lav(t),st=adesso(k,t),l=L?P.pc(t.x):null,f=P.HOL[k],v=dist(k)>=0?torni(k):null,g=dist(k);
    const sotto=[L&&oreT(t)?num(oreT(t))+" ore":"",L&&Number(t.x.pausa)?`pausa ${Math.round(t.x.pausa*60)} min`:""].filter(Boolean).join(", "),lung=L?0:titolo(t).length;
    return `<small class="o-da">${Math.abs(g)<2?`<b>${["Ieri","Oggi","Domani"][g+1]}</b> ${lungo(k)}`:cap(lungo(k))}${f?`<em>${esc(f)}</em>`:""}</small>
      <div class="o-eroe"><button type="button" class="o-tu" data-nt="${k}"><p class="o-ch"><b>${esc(L?titolo(t):t?"Giorno senza turno":"Ancora da segnare")}</b>${l&&l.n?`<span style="--c:${l.c}"><i></i>${esc(l.n)}</span>`:""}</p>
      ${L&&t.s?`<p class="o-ore" aria-label="${esc(oraT(t))}"><span><small>dalle</small>${cifre(t.s)}</span>${t.e?`<span><small>alle</small>${cifre(t.e)}</span>`:""}</p>`:`<p class="o-ore lib${lung>9?" lun":""}">${esc(L?oraT(t):titolo(t))}</p>`}
      ${sotto&&!st?`<p class="o-so">${sotto}</p>`:t?"":'<p class="o-so">Tocca per aggiungerlo</p>'}</button>
      ${st?`<div class="o-st1"><p><span>${st[0]}</span><b>${st[1]}</b></p><div><i style="width:${(st[2]*100).toFixed(1)}%"></i></div>${sotto?`<small>${cap(sotto)}</small>`:""}</div>`:!L&&v&&t?`<button type="button" class="o-st1 o-tor" data-og="${v.k}"><p><span>Torni al lavoro<br>${v.n===1&&g===0?"domani":cap(lungo(v.k)).toLowerCase()}</span><b>${v.t.s?`${h5(v.t.s)} – ${v.t.e?h5(v.t.e):""}`:oraT(v.t)}</b></p></button>`:""}</div>`}
  /* i pezzi del giorno, per i riquadri */
  const vai1=t=>t&&lav(t)&&t.sp?P.parti(t.x).map(p=>h5(p[0])+"–"+h5(p[1])).join(", "):t&&lav(t)&&t.s?h5(t.s)+" – "+(t.e?h5(t.e):""):orario(t);
  function giornata(k){const g=dist(k)===0;return corsia("Tu",pezzi(k),tinta(k),vai1(turno(k)),g)+(P.solo()?"":corsia(esc(P.fn1(P.hisName())),pezzi(k,1),"var(--pt)",vai1(turno(k,1)),g))+'<div class="o-sc" aria-hidden="true"><span>0</span><span>6</span><span>12</span><span>18</span><span>24</span></div>'}
  function elenco(k){return impegni(k).map(riga).join("")+`<button type="button" class="o-pi" data-npiu="${k}"><i>${ic("piu")}</i>${impegni(k).length?"Aggiungi un impegno":"Aggiungi il primo impegno"}</button>`}
  Casa.og={sel:()=>sel||oggiK(),giornata,elenco,vai:k=>scegli(k,true)};
  const cella=k=>{const t=turno(k);return `<button type="button" class="o-g${dist(k)===0?" og":""}${P.HOL[k]||dow(k)===6?" fe":""}" data-og="${k}" aria-label="${esc(cap(lungo(k))+", "+titolo(t)+(t&&lav(t)?" "+oraT(t):""))}"><small>${L7[dow(k)]}</small><b>${da(k).getDate()}</b><span style="--c:${t?colT(t):"transparent"}">${!t?"":lav(t)?t.s?`<em>${h5(t.s)}</em>${t.e?`<em>${h5(t.e)}</em>`:""}`:num(oreT(t))+"h":ic(icoT(t))}</span>${impegni(k).length?"<i></i>":"<i class='no'></i>"}${impegni(k).slice(0,2).map(o=>`<u style="--c:${colI(o)}">${esc(o.x.titolo)}</u>`).join("")}</button>`};
  const testa=()=>`<div class="o-te"><button type="button" class="o-me" data-om="1"><b></b>${ic("dx")}</button><span></span><button type="button" class="o-og" data-oo="1">Oggi</button><button type="button" class="o-fr" data-os="-1" aria-label="Settimana prima">${ic("sx")}</button><button type="button" class="o-fr" data-os="1" aria-label="Settimana dopo">${ic("dx")}</button></div>`;
  const somma=s=>{let h=0,n=0;for(let i=0;i<7;i++){const k=piu(lun(),s*7+i);h+=oreT(turno(k));n+=impegni(k).length}return num(h)+" ore"+(n?", "+plu(n,"impegno","impegni"):"")};
  /* il titolo, il giorno acceso, la luce dietro */
  function segna(){$(".o-me b",box).textContent=mese(sel);
    $(".o-te>span",box).textContent=somma(sett);$(".o-og",box).classList.toggle("no",sel===oggiK());
    $$(".o-g",box).forEach(b=>{const s=b.dataset.og===sel;if(b.classList.contains("on")!==s){b.classList.toggle("on",s);b.setAttribute("aria-pressed",s)}});box.style.setProperty("--i",dow(sel));box.style.setProperty("--luce",tinta(sel));clearTimeout(rq);if(sel!==visto)rq=setTimeout(()=>{visto=sel;if(Casa.ogGiorno)Casa.ogGiorno()},110)}
  let rq=0,visto="";
  const vai=(e,i,dolce)=>{if(e)e.scrollTo({left:i*e.clientWidth,behavior:dolce&&!M.RED.matches?"smooth":"instant"})};
  function alto(){const e=$(".o-gg",box);if(!e)return;const p=e.children[posto(sel)];if(p)e.style.height=p.firstElementChild.offsetHeight+"px"}
  /* scegli un giorno: la striscia va alla sua settimana, sotto si scorre fino a lui */
  function scegli(k,dolce){clearTimeout(att);const d=Math.abs(diff(sel,k));sel=k;sett=Math.floor(diff(lun(),k)/7);fermo=Date.now()+(dolce?500:120);vai($(".o-st",box),sett+PRIMA,dolce);vai($(".o-gg",box),posto(k),dolce&&d<2);segna();alto();if(dolce&&d>1)entra()}
  function disegna(){if(window.UNO||!P.VISTA||P.attesa)return;if(!sel||posto(sel)!==diff(primo(),sel))sel=oggiK();
    const S=[...Array(PRIMA+DOPO+1)].map((_,s)=>[...Array(7)].map((_,i)=>piu(primo(),s*7+i)));
    const h=testa()+`<div class="o-sc7 o-st">${S.map(w=>`<div><s aria-hidden="true"></s>${w.map(cella).join("")}</div>`).join("")}</div><div class="o-sc7 o-gg">${S.flat().map(k=>`<div data-k="${k}"><section>${giorno(k)}</section></div>`).join("")}</div>`;
    if(h!==box.__h){box.__h=h;box.innerHTML=h}metti();if(Casa.home)Casa.home("arrivo")}
  function metti(){if(!box.clientWidth||!box.firstChild)return;fermo=Date.now()+120;vai($(".o-st",box),sett+PRIMA);vai($(".o-gg",box),posto(sel));segna();alto()}
  let rf=0;const passo=()=>{rf=0;const e=$(".o-gg",box);if(!e||M.RED.matches)return;const w=e.clientWidth,f=e.scrollLeft/w,a=Math.floor(f);
    for(let i=a-1;i<=a+2;i++){const p=e.children[i];if(!p)continue;const x=Math.max(-1,Math.min(1,i-f)),c=p.firstElementChild;c.style.setProperty("--x",x.toFixed(3));c.style.setProperty("--ax",Math.abs(x).toFixed(3))}};
  const entra=()=>{const p=$(".o-gg",box)&&$(".o-gg",box).children[posto(sel)];if(!p||M.RED.matches)return;[...p.firstElementChild.children].forEach((c,i)=>c.animate([{opacity:0,transform:"translateY(18px)"},{opacity:1,transform:"none"}],{duration:480,delay:i*45,easing:"cubic-bezier(.22,1,.36,1)",fill:"backwards"}))};
  /* la pagina si apre: il turno sale e le ore girano, la barra si riempie, i giorni crescono uno dopo l'altro */
  Casa.ogEntra=d=>{const c=$(".o-gg",box),p=c&&c.children[posto(sel)],s=c&&$(".o-st",box).children[sett+PRIMA];if(!p||M.RED.matches)return;
    const su=(e,t,y)=>M.anima(e,[{opacity:0,translate:`0 ${y||14}px`},{opacity:1,translate:"none"}],"morbida",{delay:t}),N=$$(".o-ci",p).map(e=>[e,M.misN(e)]);
    M.anima(c,[{opacity:0,transform:"translateY(26px) scale(.985)"},{opacity:1,transform:"none"}],"morbida",{delay:d});
    $$(".o-da,.o-ch,.o-so,.o-st1>p,.o-st1>small",p).forEach((e,i)=>su(e,d+120+i*40));$$(".o-ore",p).forEach(e=>su(e,d+160,22));
    N.forEach(([e,m],i)=>{if(m)M.gira(e,null,d+240+i*110,m)});
    M.anima($(".o-st1>div>i",p),[{transform:"scaleX(0)"},{transform:"none"}],"pagina",{delay:d+420});
    su($(".o-te",box),d+60);
    $$(".o-g",s).forEach((g,i)=>{const t=d+130+i*42;for(const e of g.children){if(e.tagName!=="SPAN"){su(e,/^[UI]$/.test(e.tagName)?t+220:t,8);continue}
      M.anima(e,[{clipPath:"inset(100% 0 0 0 round 16px)"},{clipPath:"inset(0% 0 0 0 round 16px)"}],"morbida",{delay:t+60});for(const x of e.children)M.anima(x,[{opacity:0,translate:"0 10px"},{opacity:1,translate:"none"}],"gioia",{delay:t+190})}})};
  box.addEventListener("scroll",e=>{if(e.target.classList&&e.target.classList.contains("o-gg")&&!rf)rf=requestAnimationFrame(passo)},{capture:true,passive:true});
  /* il dito: i giorni sotto portano con se' la striscia, la striscia porta con se' il giorno */
  let att=0;box.addEventListener("scroll",e=>{const n=e.target;if(!n.clientWidth||!n.classList||!n.classList.contains("o-sc7")||Date.now()<fermo)return;const i=Math.round(n.scrollLeft/n.clientWidth);
    if(n.classList.contains("o-gg")){const k=piu(primo(),i);if(k===sel)return;sel=k;M.vibra(4);const s=Math.floor(diff(lun(),k)/7);if(s!==sett){sett=s;$(".o-st",box).scrollTo({left:(s+PRIMA)*n.clientWidth,behavior:"smooth"});fermoSt=Date.now()+450}segna();alto()}
    else if(n.classList.contains("o-st")){if(Date.now()<fermoSt||i-PRIMA===sett)return;clearTimeout(att);att=setTimeout(()=>{const j=Math.round(n.scrollLeft/n.clientWidth)-PRIMA;if(j===sett)return;M.vibra(4);sel=piu(sel,(j-sett)*7);if(j===0)sel=oggiK();sett=j;fermo=Date.now()+120;vai($(".o-gg",box),posto(sel));segna();alto();entra()},70)}
    },{capture:true,passive:true});let fermoSt=0;
  box.addEventListener("click",e=>{const b=e.target.closest("[data-og],[data-oo],[data-om],[data-os]");if(!b)return;M.vibra(5);
    if(b.dataset.og)scegli(b.dataset.og,true);
    else if(b.dataset.oo)scegli(oggiK(),true);
    else if(b.dataset.os){const k=piu(sel,b.dataset.os*7);if(diff(primo(),k)===posto(k))scegli(k,true)}
    else{P.giorno(sel);P.renderAll();P.showTab("miei");P.tvSet("month",true)}});
  box.id="oggi";$("#narr").before(box);
  /* quando l'app si ridisegna, si ridisegna anche questa */
  new MutationObserver(()=>{clearTimeout(tab);tab=setTimeout(disegna,30)}).observe($("#narr"),{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:["class","aria-checked"]});
  if(window.ResizeObserver)new ResizeObserver(()=>{if(box.clientWidth!==box.__w){box.__w=box.clientWidth;metti()}}).observe(box);
  setInterval(()=>{if(!document.hidden&&!window.__touching)disegna()},60000);
  disegna()
})();
