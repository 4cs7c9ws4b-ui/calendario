/* Il mese dei Turni, degli Impegni e di Insieme. Ogni giorno e' un quadratino: dentro c'e' il turno (l'ora d'inizio o un'icona)
   oppure gli impegni; sul computer il quadrato e' grande e ci stanno anche gli orari e le note.
   Il bordo arancione scivola sul giorno scelto, i mesi vicini si vedono arrivare mentre scorri, e sotto c'e' il giorno per intero.
   Il foglio di un giorno, il pannello del computer e le dita sul calendario stanno in giorno.js. */
(function(){
  const Casa=window.Casa,K=Casa.k,{M,P,$,$$,lim,esc,cap,ic,q,iso,da,piu,oggiK,h5,num,turno,lav,colT,icoT,oraT,nomeT,colI,oraI,icoI,fatto,notaDi,dice,accorda,crea}=K;
  const pc=()=>P.dk();
  /* i tre calendari: la griglia, il titolo, il giorno sotto, il mese che si vede e il giorno scelto */
  const CAL={
    tu:{g:"#grid",t:"#calTitle",s:"#tday",a:"date",ym:()=>P.cur,k:()=>P.selected},
    ins:{g:"#grid2",t:"#calTitle2",a:"date",ym:()=>P.cur,k:()=>P.selected},
    im:{g:"#grim",t:"#calTitle3",s:"#imday",a:"iday",ym:()=>P.impMon,k:()=>P.impSel}};
  const id=o=>o.y*12+o.m;
  /* il calendario unico: nel mese dei turni ci sono anche gli impegni e, a scelta, le ore libere (unico.js) */
  const U=()=>window.Unico;

  /* ================================ cosa c'e' in un quadratino ================================ */
  const numero=k=>`<b class="n-dn${P.HOL[k]||da(k).getDay()===0?" fe":""}${k===oggiK()?" og":""}">${da(k).getDate()}</b>`;
  /* data-pr: si puo' prendere e spostare su un altro giorno */
  const pill=t=>!t?"":`<span class="n-pl${lav(t)?"":" ic"}${t.sp?" sp":""}${t.spento?" spento":""}" style="--c:${colT(t)}"${t.vuoto?"":' data-pr="t"'}>${!lav(t)?ic(icoT(t)):t.sp?`<b>${h5(t.s)}</b><b>${h5(t.sp[1])}</b>`:t.s?h5(t.s):num(P.hours(t.x))}</span>`;
  /* prima i tuoi e quelli di coppia, poi quelli che ti fa vedere il partner */
  const delGiorno=k=>{const L=P.impOn(k),mio=o=>o.mine||o.x.coppia;return L.filter(mio).concat(L.filter(o=>!mio(o)))};
  const chiI=o=>`data-id="${esc(o.id)}"${o.od?` data-od="${o.od}"`:""}${o.mine?' data-pr="i"':""}`;
  function icone(k){const L=delGiorno(k),n=L.length;if(!n)return "";
    return `<span class="n-ics${n>1?" du":""}">${L.slice(0,n>2?1:2).map(o=>`<i class="${fatto(o)?"ok ":""}${o.mine||o.x.coppia?"":"pt"}" style="--c:${colI(o)}" ${chiI(o)}>${ic(icoI(o))}</i>`).join("")}${n>2?`<small>+${n-1}</small>`:""}</span>`}
  const DENTRO={
    tu:k=>(U()?U().vista==="lb"?U().libera(k):pill(turno(k))+U().punti(k):pill(turno(k)))+(notaDi(k)?'<u class="n-no"></u>':""),
    im:icone,
    ins:k=>P.freeBoth(k)?"":`<span class="n-due">${lav(turno(k))?'<i class="me"></i>':""}${lav(turno(k,1))?'<i class="pt"></i>':""}</span>`};

  /* sul computer: il turno o l'impegno per intero, con la nota */
  K.nomeB=t=>lav(t)?cap(nomeT(t).replace(/^Turno di /,"")):{lib:"Libero",fer:"Ferie",mal:"Malattia"}[t.t];
  function evT(k){const t=turno(k),n=notaDi(k);if(!t)return n?`<div class="n-ev t" style="--c:var(--n-mut)"><p>${esc(n)}</p></div>`:"";const l=lav(t)&&P.pc(t.x),nn=t.sp&&/^turno spezzato$/i.test(K.nomeB(t))?"Spezzato":K.nomeB(t);
    return `<div class="n-ev t${t.spento?" spento":""}" style="--c:${colT(t)}"${t.vuoto?"":' data-pr="t"'}><b>${ic(icoT(t))}<span${/^pomeriggio/i.test(nn)?' data-c="Pom."':""}>${esc(nn)}</span></b>${lav(t)?`<time${t.sp?' class="sp"':""}>${t.sp?P.parti(t.x).map(p=>`<span>${h5(p[0])}–${h5(p[1])}</span>`).join(""):t.s?h5(t.s)+"–"+h5(t.e):num(P.hours(t.x))+" h"}${l?`<i style="--c:${l.c}"></i><em>${esc(l.n)}</em>`:""}</time>`:""}${n?`<p>${esc(n)}</p>`:""}</div>`}
  const evI=o=>`<div class="n-ev i${fatto(o)?" ok":""}${o.mine||o.x.coppia?"":" pt"}" style="--c:${colI(o)}" ${chiI(o)}><b><span>${esc(o.x.titolo)}</span></b><p>${ic(icoI(o))}<time>${o.x.start?K.hh(o.x.start):o.x.nota?"":"Tutto il giorno"}</time> ${esc(o.x.nota||"")}</p></div>`;
  const oreD=(c,k)=>{const t=turno(k);if(!lav(t))return "";return c==="tu"?t.spento?"":num(P.hours(t.x))+" h":t.s?`<i style="--c:${colT(t)}"></i>${h5(t.s)}–${h5(t.e)}`:""};
  const voce=(c,k)=>c==="tu"?dice(k,turno(k),U()?P.impOn(k):[])+(U()?U().dice(k):""):c==="im"?dice(k,null,P.impOn(k)):cap(P.longDate(da(k)))+(P.freeBoth(k)?", liberi insieme":[[turno(k),"tu lavori "],[turno(k,1),P.fn1(P.hisName())+" lavora "]].map(([t,s])=>lav(t)?", "+s+oraT(t):"").join(""));
  function cella(c,k){const a=`data-k="${k}" data-${CAL[c].a}="${k}" aria-label="${esc(voce(c,k))}"`,f=P.HOL[k];
    if(!pc()||c==="ins")return `<button type="button" class="n-d${c==="ins"&&P.freeBoth(k)?" fb":""}" ${a}>${numero(k)}${DENTRO[c](k)}</button>`;
    if(c==="tu"&&U())return U().casella(k,a,numero(k),evT(k),delGiorno(k));
    const L=c==="im"?delGiorno(k):[];
    return `<div class="n-d gr" role="button" tabindex="0" ${a}><div class="n-ci">${numero(k)}${f&&!(c==="im"&&lav(turno(k)))?`<small>${esc(f)}</small>`:""}<span class="n-oh">${oreD(c,k)}</span></div><div class="n-evs n${c==="im"?Math.min(3,L.length):1}">${c==="tu"?evT(k):L.map(evI).join("")}</div><i class="n-pi">${ic("piu")}</i></div>`}
  /* i giorni di un mese, uno per voce; davanti i posti vuoti della prima settimana */
  function celle(c,y,m){const L=Array((new Date(y,m,1).getDay()+6)%7).fill("<span></span>");for(let i=1,n=new Date(y,m+1,0).getDate();i<=n;i++)L.push(cella(c,iso(new Date(y,m,i))));return L}

  /* ================================ il bordo del giorno scelto ================================ */
  class Anello{
    constructor(){this.el=crea('<i class="n-an" aria-hidden="true"></i>');this.X=new M.Molla(0);this.Y=new M.Molla(0);this.S=new M.Molla(1,"gioia",.002)}
    va(g,b,subito){const s=this.el.style;if(!b||!b.offsetWidth){s.opacity="0";return}
      s.width=b.offsetWidth+"px";s.height=b.offsetHeight+"px";const x=b.offsetLeft,y=b.offsetTop;
      if(subito||s.opacity!=="1"||M.RED.matches){this.X.set(x);this.Y.set(y)}else{this.X.to(x);this.Y.to(y)}
      s.opacity="1";M.vivo(this)}
    tick(dt){const a=M.passi(dt,this.X,this.Y,this.S),v=Math.min(.12,Math.hypot(this.X.v,this.Y.v)*.00012);
      this.el.style.transform=`translate3d(${this.X.x.toFixed(1)}px,${this.Y.x.toFixed(1)}px,0) scale(${(this.S.x-v).toFixed(3)})`;return a&&this.el.isConnected}
  }
  function anello(c,subito){const g=$(CAL[c].g);if(!g||!g.__an||!g.offsetWidth)return;const m=id(CAL[c].ym()),s=subito||g.__am!==m;g.__am=m;g.__an.va(g,$(".n-d.sel",g),s)}
  /* il giorno scelto e' cambiato: il bordo ci scivola. Con subito ci si mette senza muoversi */
  Casa.scelto=(c,subito)=>{const g=$(CAL[c].g);if(!g)return;const k=CAL[c].k();for(const e of g.children)if(e.dataset.k)e.classList.toggle("sel",e.dataset.k===k);anello(c,subito)};
  Casa.anelli=subito=>{for(const c in CAL)anello(c,subito)};
  addEventListener("resize",()=>Casa.anelli(true));

  /* ================================ disegnare il mese ================================ */
  /* sotto al calendario, cosa vogliono dire i colori: i tuoi turni accesi, e il resto solo se c'e' in quel mese.
     Ogni voce ha il suo nome (k): se cambi colore sfuma, se aggiungi un turno spunta, se lo togli gli altri si richiudono */
  function legenda(c,y,m){const e=$(CAL[c].g).closest("[data-cal]").querySelector(".n-lg");if(!e)return;const V=new Map(),n=new Date(y,m+1,0).getDate(),v=(k,h,t,id)=>V.has(k)||V.set(k,{h:h+t,id}),
      p=(col,i,cl)=>`<i class="${cl||""}" style="--c:${col}">${i||""}</i>`,G=[...Array(n)].map((_,i)=>iso(new Date(y,m,i+1))),pt=esc(P.fn1(P.hisName()));
    if(c==="tu"&&U()&&U().vista==="lb")v("lb",p("var(--lb)"),"Ore libere");
    else if(c==="tu"){const T=G.map(k=>turno(k)).filter(Boolean),W=T.filter(lav),mio=x=>x&&!/^es-/.test(x.id),R=[];
      /* prima i turni del tuo elenco, quelli accesi; poi quelli che ci sono nel mese ma non piu' nell'elenco */
      if(P.VISTA.miei.preferiti)P.FAV.filter(x=>!x.no&&mio(x)).forEach(x=>R.push([x.s,"f"+x.id,P.fCol(x),x.nome,x.id]));
      W.forEach(t=>{const x=P.tDi(t.x),n=mio(x)?x.nome:t.s&&K.hm(t.s)>=12?"Pomeriggio":"Mattina";if(mio(x)?!R.some(r=>r[1]==="f"+x.id):!R.some(r=>r[3]===n&&r[2]===colT(t)))R.push([t.s||"",mio(x)?"f"+x.id:"x"+n+colT(t),colT(t),n,mio(x)?x.id:""])});
      R.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0).forEach(([,k,c,n,id])=>v(k,p(c),esc(n),id));
      [["lib","Libero"],["fer","Ferie"],["mal","Malattia"]].forEach(([k,t])=>{const x=T.find(z=>z.t===k);if(x)v(k,p(colT(x),ic(icoT(x)),"ic"),t)});if(U())U().legM(G).forEach(([n,t])=>v(n,`<i class="u-p ${n}"></i>`,t))}
    else if(c==="im"){const L=G.flatMap(k=>P.impOn(k));if(!P.solo()){if(L.some(o=>o.x.coppia))v("c",p("#FF2D55",ic("cuore"),"ic pi"),"Di coppia");if(L.some(o=>!o.mine&&!o.x.coppia))v("p",p("var(--n-mut)","","vu"),"Di "+pt)}}
    else{v("m",p("var(--me)","","li"),esc(P.fn1(P.myName())||"Tu"));v("p",p("var(--pt)","","li"),pt);v("l",p("var(--mint)"),"Liberi insieme")}
    if(c!=="im"&&G.some(k=>P.HOL[k]))v("f","<b>"+da(G.find(k=>P.HOL[k])).getDate()+"</b>","Festivo");
    voci(e,V,y*12+m)}
  const FERMO=matchMedia("(prefers-reduced-motion: reduce)");
  function voci(e,V,quale){const h=JSON.stringify([...V]);if(e.__h===h)return;const vivo=e.__q===quale&&M.visto(e)&&!FERMO.matches,O={},D={};e.__h=h;e.__q=quale;e.hidden=!V.size;
    for(const x of [...e.children]){O[x.dataset.v]=x;if(vivo)D[x.dataset.v]=x.getBoundingClientRect()}
    const N=[...V].map(([k,{h,id}])=>{const n=crea(id?`<button type="button" data-leg="${esc(id)}">${h}</button>`:`<span>${h}</span>`),b=O[k];n.dataset.v=k;if(id)n.setAttribute("aria-label",n.textContent+", cambia nome, orario o colore");if(b&&vivo)tinge($("i",b),$("i",n));return n});
    e.replaceChildren(...N);if(!vivo)return;
    for(const x of N){const d=D[x.dataset.v];if(!d){M.anima(x,[{opacity:0,scale:".5"},{opacity:1,scale:"1"}],"gioia");continue}const r=x.getBoundingClientRect(),a=d.left-r.left,b=d.top-r.top;if(Math.abs(a)+Math.abs(b)>1)M.anima(x,[{translate:`${a}px ${b}px`},{translate:"none"}],"morbida")}}
  document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-leg]");if(!b||b.closest(".mv,.vt"))return;P.buzz();P.appenaPuoi(()=>P.fApri(b.dataset.leg))});
  /* da un colore all'altro senza scatti: v era cosi', n e' cosi' adesso */
  function tinge(v,n){if(!v||!n||FERMO.matches)return;const a=getComputedStyle(v),p={backgroundColor:a.backgroundColor,color:a.color};
    requestAnimationFrame(()=>{if(!n.isConnected)return;const b=getComputedStyle(n);if(b.backgroundColor===p.backgroundColor)return;const o={duration:460,easing:"cubic-bezier(.22,1,.36,1)"};n.animate([p,{backgroundColor:b.backgroundColor,color:b.color}],o);n.animate([{scale:"1"},{scale:"1.12",offset:.35},{scale:"1"}],o)})}
  /* un turno tolto: la sua pillola si gonfia appena, si stringe e sparisce */
  function ritira(p,n){if(FERMO.matches)return;const c=p.closest(".n-d").getBoundingClientRect(),r=p.getBoundingClientRect(),g=p.cloneNode(true);g.removeAttribute("data-pr");g.setAttribute("aria-hidden","true");g.classList.add("via");
    g.style.left=r.left-c.left+"px";g.style.top=r.top-c.top+"px";g.style.width=r.width+"px";g.style.height=r.height+"px";
    requestAnimationFrame(()=>{if(!n.isConnected)return;n.append(g);M.poi(g.animate([{opacity:1,scale:"1"},{opacity:1,scale:"1.08",offset:.25},{opacity:0,scale:".3"}],{duration:300,easing:"ease-in",fill:"forwards"}),()=>g.remove())})}
  /* disegna il mese che si sta guardando. Se e' lo stesso di prima cambiano solo i giorni diversi, e quello che arriva spunta con un rimbalzo */
  let verso=0;
  Casa.mese=c=>{const C=CAL[c],g=$(C.g);if(!g||!P.VISTA)return;const {y,m}=C.ym(),L=celle(c,y,m),o=g.__L,stesso=!!o&&g.__m===y*12+m&&o.length===L.length&&g.__pc===pc(),B=g.closest("[data-cal]"),h=$(C.t),t=cap(P.MESI[m])+" "+y;
    if(!g.__an)g.__an=new Anello();
    if(stesso){const vivo=M.visto(g);let j=0;L.forEach((x,i)=>{if(x===o[i])return;const v=g.children[i],n=crea(x),f=e=>e.innerHTML,a=vivo&&new Set($$(".n-pl,.n-ics i,.n-ev",v).map(f));
        /* stesso turno, colore nuovo: sfuma. Turno tolto: la pillola si ritira */
        if(vivo){const q=".n-pl:not(.via),.n-ev.t:not(.via)",pv=$(q,v),pn=$(q,n);if(pv&&pn&&f(pv)===f(pn))tinge(pv,pn);else if(pv&&!pn)ritira(pv,n)}
        v.replaceWith(n);
        if(vivo)$$(".n-pl,.n-ics i,.n-ev",n).forEach(e=>{if(!a.has(f(e)))M.anima(e,[{opacity:0,scale:".4"},{opacity:1,scale:"1"}],"gioia",{delay:Math.min(j++,14)*22})})})}
    else{g.innerHTML=L.join("");g.__m=y*12+m;g.__pc=pc();g.style.setProperty("--r",Math.ceil(L.length/7));g.append(g.__an.el)}
    g.__L=L;g.classList.toggle("gr",pc()&&c!=="ins");
    /* il titolo nuovo entra dalla parte da cui arriva il mese */
    if(M.testo(h)!==t){if(verso&&M.visto(h))M.scambia(h,()=>{h.textContent=t},20*verso,0,0);else h.textContent=t}
    const og=$(".n-ogg",B);if(og){const v=y===P.today.getFullYear()&&m===P.today.getMonth();if(og.hidden!==v){if(v)M.esci(og);og.hidden=v;if(!v&&M.visto(og))M.spunta(og,0,.6)}}
    legenda(c,y,m);Casa.scelto(c,!stesso)};

  /* i quattro numeri del mese: [filtro del riepilogo, nome, valore]. Per i turni le ore, per gli impegni quanti sono e di chi */
  Casa.totali=(c,y,m)=>{if(c==="tu"){const S=P.repData(y,m).S;return [["tutti","Ore totali",P.fmtH(S.h)],["not","Notturne",P.fmtH(S.not)],["dom","Domeniche",String(S.dom)],["fest","Festivi",String(S.fest)]]}
    const p=iso(new Date(y,m,1)).slice(0,8),L=P.impAll().filter(o=>o.x.data.startsWith(p)),T=L.filter(o=>o.mine||o.x.coppia),cp=T.filter(o=>o.x.coppia).length,
      h=P.fmtH(T.reduce((a,{x})=>a+(x.start&&x.end?(P.mins(x.end)-P.mins(x.start)+1440)%1440/60:0),0));
    return P.solo()?[["","Impegni",String(T.length)],["","Da fare",String(T.filter(o=>!K.chiuso(o)&&(o.x.data>=oggiK())).length)],["",P.dk()?"Ore occupate":"Occupate",h],["",P.dk()?"Giorni occupati":"Giorni",String(new Set(T.map(o=>o.x.data)).size)]]
      :[["","Tuoi",String(T.length-cp)],["","Di coppia",String(cp)],["","Di "+P.fn1(P.hisName()),String(L.length-T.length)],["",P.dk()?"Ore occupate":"Occupate",h]]};
  /* sul computer stanno nel titolo, con il giorno per giorno e il pannello per aggiungere */
  Casa.titoloMese=(e,s)=>{const c=s.m,{y,m}=CAL[c].ym(),T=Casa.totali(c,y,m),h="mese-"+c+(P.solo()?"s":"");
    if(e.__h!==h){const f=()=>{e.innerHTML=`<div class="n-tts">${T.map(([f,n,v])=>`<${f?`button type="button" data-na="gg" data-f="${f}"`:"div"} class="n-tt${f?" t-"+f:""}"><span>${esc(n)}</span><b>${v}</b></${f?"button":"div"}>`).join("")}</div>${c==="tu"?`<button type="button" class="n-pers n-gpg" data-na="gg" data-f="tutti" title="Giorno per giorno">${ic("sett")}<span>Giorno per giorno</span></button>`:""}<button type="button" class="n-pers n-tra" data-na="pannello" title="${c==="tu"?"Trascina un turno su un giorno":"Trascina un impegno su un giorno"}">${ic("mano")}<span>Trascina</span></button>`};
      const v=e.__h&&e.firstElementChild&&M.visto(e);const g=()=>{f();if(Casa.pannelloSu())$(".n-tra",e).classList.add("si")};e.__h=h;if(v)M.sciogli(e.firstElementChild,g,200);else g();return}
    $$(".n-tt b",e).forEach((b,i)=>M.conta(b,T[i][2]))};

  /* ================================ da un mese all'altro ================================
     I mesi vicini sono gia' pronti ai lati: la griglia segue il dito, e quando lasci una molla la porta al suo posto con la stessa velocita'.
     Il mese nuovo diventa subito quello vero, cosi' titolo e numeri cambiano insieme; quello vecchio scivola via in copia */
  const PG={};
  class Pagine{
    constructor(c){const g=$(CAL[c].g),v=g.parentNode;this.c=c;this.g=g;this.v=v;this.w=v.clientWidth;this.x=new M.Molla(0,"pagina",.3);this.h=new M.Molla(g.offsetHeight,"morbida",.3);this.f={};v.classList.add("va")}
    /* le copie dei mesi accanto */
    lato(n,mesi){if(this.f[n]&&!mesi)return this.f[n];const {y,m}=CAL[this.c].ym(),d=new Date(y,m+(mesi||n),1),e=this.f[n]||document.createElement("div");
      e.className="n-gr mv"+(this.g.classList.contains("gr")?" gr":"");e.setAttribute("aria-hidden","true");e.inert=true;const L=celle(this.c,d.getFullYear(),d.getMonth());e.innerHTML=L.join("");e.style.setProperty("--r",Math.ceil(L.length/7));if(!e.isConnected)this.v.append(e);this.f[n]=e;return e}
    scrivi(){const x=this.x.x,t=n=>`translate3d(${(x+n*this.w).toFixed(1)}px,0,0)`;this.g.style.transform=t(0);for(const n in this.f)if(this.f[n])this.f[n].style.transform=t(+n);this.v.style.height=this.h.x.toFixed(1)+"px"}
    /* mentre trascini l'altezza va verso quella del mese che arriva */
    segui(x){this.x.set(lim(x,-this.w*1.04,this.w*1.04));const p=Math.min(1,Math.abs(this.x.x)/this.w),e=this.lato(x<0?1:-1);this.h.set(this.g.offsetHeight+(e.offsetHeight-this.g.offsetHeight)*p);this.scrivi()}
    /* n: di quanti mesi cambiare, anche zero */
    vai(n,vel,fn){const s=Math.sign(n),x0=this.x.x;
      if(n){this.lato(s,n);const v=this.f[-s]||document.createElement("div");v.className="n-gr mv"+(this.g.classList.contains("gr")?" gr":"");v.setAttribute("aria-hidden","true");v.inert=true;v.innerHTML=this.g.innerHTML;v.style.setProperty("--r",this.g.style.getPropertyValue("--r"));if(!v.isConnected)this.v.append(v);this.f[-s]=v;
        const h0=this.h.x;verso=s;if(fn)fn();else cambia(this.c,n);verso=0;this.f[s].remove();this.f[s]=null;this.x.set(lim(x0+s*this.w,-this.w*1.2,this.w*1.2));this.h.set(h0);M.vibra(6)}
      this.x.v=vel||0;this.x.to(0);this.h.to(this.g.offsetHeight);this.scrivi();M.vivo(this)}
    tick(dt){if(this.dito)return false;const a=M.passi(dt,this.x,this.h);this.scrivi();if(!a)this.chiudi();return a}
    chiudi(){for(const n in this.f)if(this.f[n])this.f[n].remove();this.f={};this.g.style.transform="";this.v.style.height="";this.v.classList.remove("va");if(PG[this.c]===this)delete PG[this.c]}
  }
  const pagine=c=>PG[c]&&PG[c].g.isConnected?PG[c]:(PG[c]=new Pagine(c));
  /* il mese nuovo: resta scelto oggi, se c'e', oppure il primo giorno */
  function cambia(c,n){const {y,m}=CAL[c].ym(),d=new Date(y,m+n,1),o=P.today,k=d.getFullYear()===o.getFullYear()&&d.getMonth()===o.getMonth()?oggiK():iso(d);
    if(c==="im"){P.impGiorno(k);P.renderViste()}else P.meseGiorno(k)}
  /* il mese cambia per un altro motivo (la settimana che passa a quello dopo, il tasto Oggi): fa ridisegna tutto, la griglia scivola */
  Casa.meseCambia=(n,fa)=>{const c=P.tab==="insieme"?"ins":"tu";if(M.visto($(CAL[c].g)))pagine(c).vai(n,0,fa);else fa()};
  Casa.meseVa=(c,n)=>{const g=$(CAL[c].g);if(!n||!g)return;if(!M.visto(g)){cambia(c,n);return}pagine(c).vai(n,0)};
  Casa.meseOggi=c=>{const {y,m}=CAL[c].ym(),n=(P.today.getFullYear()-y)*12+P.today.getMonth()-m;if(n)Casa.meseVa(c,n)};
  /* ================================ il giorno scelto, sotto al calendario ================================ */
  K.carteG=(c,k)=>{const F=[];
    if(c==="tu")F.push(K.cartaT(k,true,true));
    else{const t=turno(k),L=delGiorno(k);
      if(t&&!(t.t==="lib"&&t.vuoto))F.push({k:"w",h:`<button type="button" class="n-lt" data-nt="${k}" style="--c:${colT(t)}">${ic(icoT(t))}<span>${lav(t)?esc(nomeT(t))+", "+oraT(t):esc(nomeT(t))}</span></button>`});
      L.forEach(o=>F.push(K.cartaI(o,true)));
      F.push({k:"piu",h:`<button type="button" class="n-bx n-vu" data-npiu="${k}">${L.length?"Aggiungi un altro impegno":"Nessun impegno"}${ic("piu")}</button>`})}
    return F};
  /* un altro giorno entra dal lato verso cui ti sei mosso; se il giorno e' lo stesso cambia solo quello che serve */
  Casa.giorno=c=>{const el=CAL[c].s&&$(CAL[c].s);if(!el||!P.VISTA)return;if(pc()){Casa.pannelloAgg(c);return}
    const k=CAL[c].k(),F=[{k:"dy",h:K.titoloG(k)}].concat(K.carteG(c,k)),v=el.__k&&el.__k!==k&&M.visto(el)?k>el.__k?1:-1:0;el.__k=k;
    if(v)M.esci(el,18*v);accorda(el,F,!!v||!M.visto(el)||!el.firstChild);
    if(v)[...el.children].filter(e=>!e.classList.contains("mv")).forEach((e,i)=>M.anima(e,[{opacity:0,transform:`translateX(${18*v}px)`},{opacity:1,transform:"none"}],"morbida",{delay:i*36}));
    $$("textarea.n-nt",el).forEach(K.cresci)};

  Object.assign(K,{CAL,delGiorno,pagine});
})();
