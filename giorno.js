/* Il calendario con le dita e con il mouse. Nel mese si prende un turno o un impegno e lo si porta su un altro giorno; di lato si cambia mese;
   tenendo premuto si scorre sui giorni. Qui stanno anche il foglio di un giorno solo e, sul computer, il pannello per aggiungere.
   Quello che sposti si salva subito, e per qualche secondo si puo' annullare. */
(function(){
  const Casa=window.Casa,K=Casa.k,{M,P,$,$$,lim,esc,ic,q,da,oggiK,dist,h5,turno,lav,colT,icoT,colI,icoI,oraI,notaDi,noteOps,casella,titoloG,trova,cresci,crea,accorda,AZ,CAL}=K;
  const pc=()=>P.dk(),H=document.documentElement;

  /* ================================ un avviso, con Annulla ================================
     sul telefono scende dall'alto, sotto al selettore quando e' fermo li': in basso coprirebbe i giorni; sul computer sale dal basso */
  let av=null,avT=0,avU=null;
  function avVia(){clearTimeout(avT);const e=av;av=avU=null;
    if(e)M.poi(M.anima(e,[{opacity:1,transform:"none"},{opacity:0,transform:`translateY(${pc()?16:-16}px) scale(.96)`}],"scatto",{duration:160,easing:"ease-in",fill:"forwards"}),()=>e.remove())}
  function avAnnulla(){const f=avU;avVia();M.vibra(8);if(f)f()}
  K.avviso=(t,annulla)=>{avVia();const e=av=crea(`<div class="n-ve n-avv" role="status"><span>${esc(t)}</span>${annulla?'<button type="button">Annulla</button>':""}</div>`),fra=ms=>{clearTimeout(avT);avT=setTimeout(avVia,ms)};
    document.body.append(e);avU=annulla||null;if(!pc()){const s=$$(".page>.iswrow").find(x=>x.getClientRects().length),b=s&&s.getBoundingClientRect();if(b&&b.top<62)e.style.top=b.bottom+8+"px"}
    M.anima(e,[{opacity:0,transform:`translateY(${pc()?34:-34}px) scale(.9)`},{opacity:1,transform:"none"}],"gioia");
    if(annulla)$("button",e).addEventListener("click",avAnnulla);
    /* finche' ci sei sopra col mouse resta */
    e.addEventListener("pointerenter",()=>clearTimeout(avT));e.addEventListener("pointerleave",()=>{if(av===e)fra(2500)});fra(annulla?6000:2600)};

  /* ================================ spostare e togliere ================================ */
  const doc=k=>P.VISTA.miei[k]||null;
  /* un giorno toccato a mano non fa piu' parte della ripetizione che l'aveva scritto */
  const mio=d=>{const n=Object.assign({},d);delete n.rot;delete n.rip;return n};
  const COSA={lav:["Turno","o"],lib:["Libero","o"],fer:["Ferie","e"],mal:["Malattia","a"]},tipo=d=>!d.libero?"lav":d.tipo==="ferie"?"fer":d.tipo==="malattia"?"mal":"lib";
  const frase=(d,v)=>{const [n,f]=COSA[tipo(d)];return n+" "+v+f};
  /* "a domani", "a venerdi'", "all'8 gennaio" */
  const aG=k=>{const n=dist(k),d=da(k),g=d.getDate();return n===0?"a oggi":n===1?"a domani":n>1&&n<7?"a "+P.GIORNI[d.getDay()]:(g===8||g===11?"all’"+g:"al "+(g===1?"1°":g))+" "+P.MESI[d.getMonth()]};
  /* ops: cosa si salva; prima: cosa salvare per tornare com'era (si calcola quando serve, le note nel frattempo possono cambiare) */
  function fai(ops,no,t,prima){P.dbSave(ops,no);K.avviso(t,()=>P.dbSave(prima(),"L’annullamento non è stato salvato"))}

  /* da un giorno all'altro la nota va insieme al turno. Se il giorno e' occupato i due si scambiano */
  function spostaT(a,b){const A=doc(a),B=doc(b);if(!A||a===b)return;const na=notaDi(a),nb=notaDi(b),N=!na&&!nb?null:B?{[a]:nb,[b]:na}:na?{[a]:"",[b]:nb?nb+"\n"+na:na}:null;
    P.giorno(b);fai([["miei",b,mio(A)],["miei",a,B?mio(B):null]].concat(N?noteOps(N):[]),"Lo spostamento non è stato salvato",
      !B?frase(A,"spostat")+" "+aG(b):A.libero||B.libero?"Giorni scambiati":"Turni scambiati",()=>[["miei",a,A],["miei",b,B]].concat(N?noteOps({[a]:na,[b]:nb}):[]))}
  Casa.togliTurno=k=>{const d=doc(k);if(d)fai([["miei",k,null]],"Il turno del "+P.shortDay(k)+" non è stato tolto",frase(d,"tolt"),()=>[["miei",k,d]])};
  /* di un impegno che si ripete si sposta solo la volta che hai preso: diventa un impegno suo, e da quelle che si ripetono manca */
  function spostaI(id,od,k){const x=P.impMe[id];if(!x||k===(od||x.data))return;const n=Object.assign({},x,{data:k}),sett=!!od&&P.impSett(x),fatto=Array.isArray(x.fatti)&&x.fatti.includes(od||x.data);
    let ops,prima=[[id,x]];
    if(sett){const t=x.ng&&x.ng[od],nid="imp_"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);["rip","fino","salta","ng"].forEach(c=>delete n[c]);if(typeof t==="string"){if(t)n.nota=t;else delete n.nota}
      ops=[[nid,n],[id,P.impSenza(x,od)]];prima=[[nid,null],[id,x]]}
    else ops=[[id,n]];
    if(fatto&&k<=oggiK())n.fatti=[k];else delete n.fatti;
    P.impGiorno(k);if(window.UNO)P.giorno(k);fai(P.impScrivi(ops),"Lo spostamento non è stato salvato",(sett?"Spostato solo questo ":"Spostato ")+aG(k),()=>P.impScrivi(prima))}
  function togliI(id,od){const x=P.impMe[id];if(!x)return;const sett=!!od&&P.impSett(x);
    fai(P.impScrivi([[id,sett?P.impSenza(x,od):null]]),"L’impegno non è stato tolto",sett?"Tolto solo quello del "+P.shortDay(od):"Impegno tolto",()=>P.impScrivi([[id,x]]))}

  /* ================================ in mano ================================ */
  /* la copia di vetro che segue il dito: arriva con una molla, si piega con la velocita', e quando la lasci entra nel giorno */
  class Mano{
    constructor(g,o){const e=this.el=crea(`<div class="n-ve n-gh" aria-hidden="true">${q(o.i,o.col)}<div><b>${esc(o.n)}</b>${o.s?`<small>${esc(o.s)}</small>`:""}</div></div>`),r=o.el.getBoundingClientRect();document.body.append(e);
      this.g=g;this.o=o;this.w=e.offsetWidth;this.h=e.offsetHeight;this.su=g.t?-62:0;
      this.X=new M.Molla(this.x0=r.left+r.width/2,[520,38]);this.Y=new M.Molla(this.y0=r.top+r.height/2,[520,38]);this.S=new M.Molla(.42,[420,24],.002);this.R=new M.Molla(0,[260,20],.02);
      this.S.to(1);this.scrivi();M.anima(e,[{opacity:0},{opacity:1}],"scatto",{duration:110});M.vivo(this)}
    forma(x,y,r,s){const v=Math.min(.09,Math.abs(this.X.v)*.00004);return `translate3d(${(x-this.w/2).toFixed(1)}px,${(y-this.h/2).toFixed(1)}px,0) rotate(${r.toFixed(2)}deg) scale(${(s+v).toFixed(4)},${(s-v).toFixed(4)})`}
    scrivi(){this.el.style.transform=this.forma(this.X.x,this.Y.x,this.R.x,this.S.x)}
    tick(dt){if(this.via)return false;const mia=K.dito()===this.g;if(mia){this.X.to(this.g.cx);this.Y.to(this.g.cy+this.su);this.R.to(lim(this.X.v*.009,-9,9))}
      const a=M.passi(dt,this.X,this.Y,this.S,this.R);this.scrivi();return a||mia}
    atterra(x,y,s){if(this.via)return;const e=this.el,a=e.style.transform;this.via=true;this.X.v=0;
      M.poi(M.anima(e,[{transform:a,opacity:1},{opacity:1,offset:.45},{transform:this.forma(x,y,0,s),opacity:0}],"scatto",{duration:270,easing:"cubic-bezier(.3,.9,.3,1)",fill:"forwards"}),()=>e.remove())}
    /* torna da dove l'hai preso; se nel frattempo il mese e' cambiato sfuma dov'e' */
    torna(){const e=this.o.el,r=e.isConnected&&e.getClientRects().length?e.getBoundingClientRect():null;if(r)this.atterra(r.left+r.width/2,r.top+r.height/2,.5);else this.atterra(this.X.x,this.Y.x+20,.6)}
  }
  /* con in mano qualcosa che c'e' gia', la barra in basso diventa il posto dove toglierlo */
  const zona=()=>$("#nzon")||(()=>{const z=crea(`<div id="nzon" class="n-ve n-zon" aria-hidden="true">${ic("cestino")}<span>Togli dal calendario</span></div>`);document.body.append(z);z.offsetWidth;return z})();
  function zonaVa(si){const z=zona(),b=$(P.tab==="impegni"?"#idock":"#dock"),r=!pc()&&b&&b.getClientRects().length?b.getBoundingClientRect():null;
    if(si)z.style.cssText=r?`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`:"";else z.classList.remove("hot");document.body.classList.toggle("n-tra",si)}

  const griglia=c=>$(CAL[c].g),giorni=c=>$$(":scope>.n-d",griglia(c)),dentro=(e,x,y,m)=>{const r=e.getBoundingClientRect();return x>=r.left-m&&x<=r.right+m&&y>=r.top-m&&y<=r.bottom+m};
  /* cosa si prende da una casella del mese, o dalla scheda sotto: el e' il pezzo toccato, su(k) lo porta su un giorno, via() lo toglie */
  function presa(c,el,k){
    if(c==="im"||el.dataset.id||el.dataset.ni){const id=el.dataset.id||el.dataset.ni,od=el.dataset.od,o=trova(id,od);return o&&{c,k,el,i:icoI(o),col:colI(o),n:o.x.titolo,s:oraI(o.x),su:z=>spostaI(id,od,z),via:()=>togliI(id,od)}}
    const t=turno(k);return t&&doc(k)?{c,k,el,i:icoT(t),col:colT(t),n:K.nomeB(t),s:lav(t)&&t.s?t.sp?K.oraT(t):h5(t.s)+"–"+h5(t.e):"",su:z=>spostaT(k,z),via:()=>Casa.togliTurno(k)}:null}
  /* g e' il gesto in corso, o quello che hai preso */
  function prendi(g,o){g.on=true;g.o=o;g.mano=new Mano(g,o);g.t0=performance.now();g.h=g.z=g.v=null;o.el.classList.add("n-preso");H.classList.add("n-pre");griglia(o.c).closest(".n-cal").classList.add("tra");if(o.via)zonaVa(true);M.vibra(12);
    g.tick=()=>{if(K.dito()!==g||!g.mano)return false;const x=g.cx,y=g.cy+(g.t?-18:0),z=!!o.via&&dentro(zona(),g.cx,g.cy,6),G=griglia(o.c),ora=performance.now();
      /* vicino ai bordi la pagina scorre: solo se ci sei arrivato trascinando, non se il pezzo stava gia' li' */
      const al=pc()?70:100,ba=innerHeight-(pc()?46:112);if(g.cy>al&&g.cy<ba)g.lib=true;
      const v=z||!(g.lib||Math.abs(g.cy-g.y)>40)?0:g.cy<al?-lim((al-g.cy)/6,0,11):g.cy>ba?lim((g.cy-ba)/4,0,9):0;if(v)window.scrollBy(0,v*lim((ora-g.t0-200)/400,0,1));
      /* sulle frecce, e sul telefono anche ai lati, si passa al mese accanto */
      const s=document.elementFromPoint(g.cx,g.cy),fr=!z&&s&&s.closest&&s.closest("[data-per][data-n]"),m=z?0:fr?+fr.dataset.n:!pc()&&g.cx<15?-1:!pc()&&g.cx>innerWidth-15?1:0;
      if(m!==g.v){g.v=m;g.tv=ora}else if(m&&ora-g.tv>520){g.tv=ora+380;Casa.meseVa(o.c,m);M.vibra(8)}
      if(g.h&&!g.h.isConnected)g.h=null;
      const h=z||m||G.parentNode.classList.contains("va")?null:giorni(o.c).find(e=>dentro(e,x,y,4))||null;
      if(z!==!!g.z){g.z=z;zona().classList.toggle("hot",z);M.vibra(8)}
      if(h!==g.h){if(g.h)g.h.classList.remove("su");g.h=h;if(h){h.style.setProperty("--gc",o.col);h.classList.add("su");M.vibra(5)}}
      g.mano.S.to(z?.62:h?.94:1);M.vivo(g.mano);return true};
    M.vivo(g)}
  function posa(g,via){const o=g.o,h=g.h&&g.h.isConnected?g.h:null,k=h&&h.dataset.k,ma=g.mano;g.mano=null;
    H.classList.remove("n-pre");griglia(o.c).closest(".n-cal").classList.remove("tra");o.el.classList.remove("n-preso");if(h)h.classList.remove("su");
    if(g.z&&!via){const r=zona().getBoundingClientRect();ma.atterra(r.left+r.width/2,r.top+r.height/2,.2);zonaVa(false);M.vibra([8,30,8]);o.via();return}
    if(o.via)zonaVa(false);
    if(!k||via||k===o.k){ma.torna();return}
    const r=h.getBoundingClientRect();ma.atterra(r.left+r.width/2,r.top+Math.min(r.height/2,58),.72);M.anima(h,[{scale:"1.05"},{scale:"1"}],"gioia");M.vibra(10);setTimeout(()=>o.su(k),70)}

  /* ================================ le dita sul mese ================================ */
  /* scorrendo sui giorni cambia subito il giorno scelto; il resto della pagina si rilegge quando lasci */
  function scorri(c,si){document.body.classList.toggle("scrubbing",si);if(si){window.__scrub=true;return}
    if(c==="im")Casa.giorno("im");else if(P.scrub)P.scrubFine();setTimeout(()=>{window.__scrub=false},350)}
  const passa=(c,k)=>{if(c==="im"){P.impGiorno(k);Casa.scelto("im")}else P.scrubVa(k)};
  Casa.gesti.push((e,t)=>{const v=t.closest(".n-gv");if(!v||t.closest(".mv"))return null;
    const c=v.closest("[data-cal]").dataset.cal,d=t.closest(".n-d"),k0=d&&d.dataset.k,el=c!=="ins"&&t.closest("[data-pr]"),o=el&&P.puoi()?presa(c,el,k0):null;
    /* col mouse basta spostarlo */
    if(e.pointerType==="mouse")return o?{muovi(dx,dy){if(!this.on&&Math.hypot(dx,dy)>6)prendi(this,o)},fine(via){if(this.on)posa(this,via)}}:null;
    let p=null,k=k0,tm=0,menu=null;
    return {ms:o?300:220,
      /* tenendo premuto: se sotto c'e' un turno o un impegno lo prendi, se no scorri sui giorni */
      tieni(){if(!d)return;if(o)prendi(this,o);else{this.on=this.sc=true;scorri(c,true);passa(c,k);M.vibra(10)}this.fermati(o?280:340)},
      /* restando fermo su un tuo turno si apre il menu con Rimuovi */
      fermati(ms){clearTimeout(tm);if(c==="im")return;const x=this.cx,y=this.cy;tm=setTimeout(()=>{if(K.dito()!==this||menu||Math.hypot(this.cx-x,this.cy-y)>9)return;const a=giorni(c).find(b=>b.dataset.k===k);
        if(!a||!P.menu().apri(k,a.getBoundingClientRect()))return;menu=[this.cx,this.cy];if(this.mano)posa(this,true)},ms)},
      muovi(dx,dy){
        if(menu){if(Math.hypot(this.cx-menu[0],this.cy-menu[1])<14)return;P.menu().chiudi();menu=null;if(o)prendi(this,o)}
        if(this.mano)return;
        if(this.sc){const a=giorni(c).find(b=>dentro(b,this.cx,this.cy,3));if(a&&a.dataset.k!==k){k=a.dataset.k;passa(c,k);M.vibra(4);this.fermati(560)}return}
        /* di lato si cambia mese; in su e in giu' la pagina scorre come sempre */
        if(!this.on){const x=Math.abs(dx),y=Math.abs(dy);if(this.fermo)return;if(y>10&&y>x){this.fermo=true;return}if(x<9||x<y*1.2)return;this.on=true;p=K.pagine(c);p.dito=true;this.b=p.x.x-dx}
        if(p)p.segui(this.b+dx)},
      fine(via){clearTimeout(tm);if(this.sc)scorri(c,false);else if(this.mano)posa(this,via);
        else if(p){p.dito=false;const x=p.x.x,v=via?0:this.vx,l=x+v*.12;p.vai(via?0:l<-p.w*.32?1:l>p.w*.32?-1:0,v)}}}});
  /* sotto al calendario: si tiene premuta la scheda e si porta su un giorno */
  Casa.gesti.push((e,t)=>{const b=t.closest(".n-sot .n-ti,.s-mese .u-r>button[data-nt],.s-mese .u-r.mio>button");if(!b||e.pointerType==="mouse"||t.closest(".mv")||!P.puoi())return null;const c=b.closest("#imday")?"im":"tu",o=presa(c,b,CAL[c].k());
    return o&&{ms:300,tieni(){o.el=$(".n-q",b)||b;prendi(this,o)},muovi(dx,dy){if(!this.on&&Math.hypot(dx,dy)>9)this.fermo=true},fine(via){if(this.on)posa(this,via)}}});
  $$(".n-gv,.n-sot").forEach(K.blocca);
  /* il menu del telefono, tenendo premuto, non deve aprirsi sopra a quello che hai in mano */
  document.addEventListener("contextmenu",e=>{if(K.dito()&&e.target.closest&&e.target.closest(".n-gv,.n-sot")){e.preventDefault();e.stopImmediatePropagation()}});

  /* ================================ che turno e' ================================
     gli stessi tasti nel foglio del telefono e nel pannello del computer. f: v il tasto scelto, s e e gli orari, p la pausa, l il luogo */
  const NOLAV=/^(libero|ferie|malattia|togli)$/,lavora=f=>!!f.v&&!NOLAV.test(f.v);
  const nuovaF=()=>({v:"",s:"09:00",e:"17:00",p:"0",l:P.myPl().length===1?P.myPl()[0].id:""});
  function formaDi(k){const d=doc(k),f=nuovaF();if(!d)return f;if(d.libero){f.v={fer:"ferie",mal:"malattia",lib:"libero"}[tipo(d)];return f}
    if(!P.TIME.test(d.start||"")||!P.TIME.test(d.end||""))return f;const t=P.tDi(d),z=P.solito(d);
    return Object.assign(f,{v:t&&(z||t.s===d.start&&t.e===d.end)?t.id:"alt",ecc:z?d.ecc:null,s:d.start,e:d.end,p:String(Number(d.pausa)||0),sp:P.stacco(d),l:P.PL[d.luogo]?d.luogo:""})}
  /* un tuo turno porta con se' orario, pausa e luogo; con un altro orario si parte da quelli che c'erano */
  function scegli(f,v){const t=P.FAV.find(x=>x.id===v);f.v=v;f.ecc=null;if(t){f.s=t.s;f.e=t.e;f.p=t.p;f.sp=t.sp||null;f.l=P.fDove(t)||f.l}}
  const docDi=f=>f.v==="libero"?{libero:true}:NOLAV.test(f.v)?{libero:true,tipo:f.v}:Object.assign({start:f.s,end:f.e,pausa:Number(f.p)||0},f.sp&&P.stacco({start:f.s,end:f.e,sp:f.sp})?{sp:f.sp}:null,P.PL[f.l]?{luogo:f.l}:null,f.ecc?{ecc:f.ecc}:null);
  const uguali=(a,b)=>!!a&&!!b&&["start","end","luogo","tipo"].every(x=>(a[x]||"")===(b[x]||""))&&!a.libero===!b.libero&&(Number(a.pausa)||0)===(Number(b.pausa)||0)&&String(a.sp||"")===String(b.sp||"")&&!a.ecc===!b.ecc;
  const ALTRI=[["alt","Altro","orario","piu",""],["libero","Libero","","tazza","var(--mint)"],["ferie","Ferie","","ferie","var(--fer)"],["malattia","Malattia","","mal","var(--mal)"]];
  const tasto=([v,n,s,i,c])=>`<button type="button" class="n-tl${c?"":" pl"}" data-tl="${esc(v)}" aria-pressed="false" style="--c:${c||"var(--n-or)"}">${ic(i)}<b>${esc(n)}</b>${s?`<small>${s}</small>`:""}</button>`;
  const tasti=togli=>P.FAV.map(f=>[f.id,f.nome,f.sp?h5(f.s)+"–"+h5(f.sp[0])+", "+h5(f.sp[1])+"–"+h5(f.e):h5(f.s)+"–"+h5(f.e),icoT({t:"lav",s:f.s,e:f.e}),P.fCol(f)]).concat(ALTRI,togli?[["togli","Togli","","gomma","#8E8E93"]]:[]).map(tasto).join("");
  const rotelle=f=>`<div class="wtime"><div class="wtc"><small>Inizio</small>${P.wheelHtml("S",f.s)}</div><div class="wtc"><small>Fine</small>${P.wheelHtml("E",f.e)}</div></div>`;
  const PAUSE=[["0","Nessuna"],["0.5","30 min"],["1","1 ora"]];
  const pausa=(v,t)=>`<button type="button" class="n-ch" data-pa="${v}">${t}</button>`;
  const cheTurno=pan=>`<div class="n-tls">${tasti(pan)}</div><div class="n-ap" data-ap="ora"><div><div class="n-or"></div><span class="n-lb">Pausa</span><div class="n-chs n-pau">${PAUSE.map(x=>pausa(...x)).join("")}</div></div></div>
      <div class="n-ap" data-ap="luo"><div><span class="n-lb">Dove lavori</span><div class="n-chs">${P.myPl().map(l=>`<button type="button" class="n-ch" data-lu="${esc(l.id)}" style="--c:${l.col}"><i></i>${esc(l.nome)}</button>`).join("")}${pan?`<button type="button" class="n-ch nu" data-na="luoghi">${ic("piu")}Nuovo</button>`:""}</div></div></div>`;
  /* gli orari si aprono solo con Altro orario, i luoghi solo se lavori */
  const aperti=f=>({ora:f.v==="alt",luo:lavora(f)&&P.myPl().length>0}),pannello=(box,n)=>$(`[data-ap="${n}"]`,box);
  /* accende i tasti giusti senza rifarli */
  function vesti(box,f,ruote){const A=(a,v)=>$$(`[data-${a}]`,box).forEach(b=>b.setAttribute("aria-pressed",String(b.dataset[a]===v))),O=aperti(f);
    /* una pausa diversa dalle solite si aggiunge in fondo */
    const z=$(".n-pau",box);$$("[data-pa]",z).slice(PAUSE.length).forEach(b=>b.remove());if(!PAUSE.some(x=>x[0]===f.p))z.append(crea(pausa(f.p,P.fmtH(Number(f.p)))));
    A("tl",f.v);A("pa",f.p);A("lu",f.l);for(const n in O){const e=pannello(box,n);e.classList.toggle("ap",O[n]);e.firstElementChild.inert=!O[n]}
    const o=$(".n-or",box);if(ruote||!o.firstChild){o.innerHTML=rotelle(f);P.fWheels(o)}}
  /* lo stesso, ma se un pannello si apre o si chiude (o cambia altro, che fa poi) quello che sta intorno ci arriva scivolando */
  function rivesti(box,f,ruote,altro,poi){const O=aperti(f),v=()=>{vesti(box,f,ruote);if(poi)poi()};
    if(altro||Object.keys(O).some(n=>pannello(box,n).classList.contains("ap")!==O[n]))M.piega($$(".n-ap",box),v);else v()}
  /* un tocco su uno di questi tasti; dice cosa e' cambiato */
  function tocca(f,b){const D=b.dataset;
    if(D.tl!==undefined){scegli(f,D.tl);M.batte($("svg",b),.6);return "tl"}
    if(D.pa!==undefined){f.p=D.pa;return "pa"}
    if(D.lu!==undefined){f.l=f.l===D.lu?"":D.lu;return "lu"}
    return ""}
  /* le rotelle: un tocco su un numero ce lo porta, mentre scorrono si leggono */
  function giraR(e){const w=e.target.closest(".wi");if(w)w.parentNode.scrollTo({top:[...w.parentNode.children].indexOf(w)*36,behavior:M.RED.matches?"auto":"smooth"});return !!w}
  const leggeR=(f,e)=>{const r=P.wheelRead(e.target);if(r)f[r.id==="S"?"s":"e"]=r.v;return !!r};
  const spuntano=(L,d)=>L.forEach((e,i)=>M.anima(e,[{opacity:0,scale:".6"},{opacity:1,scale:"1"}],"gioia",{delay:d+Math.min(i,11)*24}));

  /* ================================ il foglio di un giorno ================================ */
  Casa.turnoApri=k=>{if(pc()&&mese()==="tu"){apri("tu",k);return}P.appenaPuoi(()=>foglio(k))};
  function foglio(k){const d=doc(k),f=formaDi(k),n0=notaDi(k);
    const sh=P.sheetOpen("n-fo n-gf",`${titoloG(k)}${conOra(d)?`<section class="n-st n-oe"><button type="button" data-v="ora">${q(icoT(turno(k)),colT(turno(k)))}<span><b>${K.oraT(turno(k))}</b><small>Cambia entrata e uscita</small></span>${ic("nota")}</button></section>`:""}<section class="n-st">${cheTurno(false)}</section><section class="n-st"><span class="n-lb">Nota</span><textarea class="n-nt" rows="1" maxlength="300" aria-label="Nota del giorno" placeholder="Scrivi una nota">${esc(n0)}</textarea></section>
      <p class="umsg" role="status"></p><button type="button" class="n-cta" data-v="ok">Salva</button><div class="n-lks">${d?'<button type="button" class="via" data-v="via">Rimuovi</button>':""}<button type="button" data-v="piu">Colora più giorni</button></div>`,"Il "+P.shortDay(k),e=>{
        if(giraR(e))return;const b=e.target.closest("button");if(!b)return;const v=b.dataset.v;
        if(!v){const x=tocca(f,b),oe=$(".n-oe",sh);if(x){P.buzz();$(".umsg",sh).textContent="";/* hai scelto altro: quell'orario non c'entra piu' */
            const via=!!oe&&!uguali(docDi(f),d);rivesti(sh,f,x==="tl",!!oe&&oe.hidden!==via,()=>{if(!oe)return;if(via&&!oe.hidden)M.esci(oe);oe.hidden=via})}return}
        if(v==="ora"){const t=$("textarea",sh).value.trim();if(t!==n0)P.dbSave(noteOps({[k]:t}),"La nota non è stata salvata");P.buzz();Casa.oraApri(k);return}
        if(v==="piu"){P.sheetClose();P.giorno(k);P.showTab("aggiungi");return}
        if(v==="via"){P.buzz();P.sheetClose();Casa.togliTurno(k);return}
        const t=$("textarea",sh).value.trim(),ops=[];
        if(lavora(f)&&f.s===f.e){$(".umsg",sh).textContent="Inizio e fine sono uguali: controlla gli orari.";return}
        if(f.v&&!uguali(docDi(f),d))ops.push(["miei",k,docDi(f)]);if(t!==n0)ops.push(...noteOps({[k]:t}));
        if(!ops.length&&!f.v&&!d){$(".umsg",sh).textContent="Scegli prima un turno.";return}
        P.buzz();P.sheetClose();P.dbSave(ops,"Il turno del "+P.shortDay(k)+" non è stato salvato")});
    vesti(sh,f,true);sh.addEventListener("scroll",e=>leggeR(f,e),true);sh.addEventListener("input",e=>{if(e.target.matches(".n-nt"))cresci(e.target)});requestAnimationFrame(()=>cresci($("textarea",sh)));spuntano($$(".n-tl",sh),90)}

  /* ================================ l'orario di un giorno solo ================================
     a che ora sei entrato e a che ora sei uscito quel giorno. Il turno resta il suo (nome, colore, pausa, luogo) e l'elenco dei turni non cambia:
     nel giorno si scrivono gli orari veri e, in ecc, quelli del turno, per poterli rimettere */
  const conOra=d=>!!d&&!d.libero&&P.TIME.test(d.start||"")&&P.TIME.test(d.end||""),dur=m=>m<60?m+" min":Math.floor(m/60)+(m%60?" h "+m%60:m===60?" ora":" ore");
  const orari=x=>P.parti(x).map(p=>h5(p[0])+" – "+h5(p[1])).join(", ");
  Casa.oraApri=k=>P.appenaPuoi(()=>{const d=doc(k);if(!conOra(d)){foglio(k);return}
    const t=turno(k),fv=P.tDi(d),z=P.solito(d)||(fv?{start:d.start,end:d.end,sp:P.stacco(d),pausa:Number(d.pausa)||0}:null),f={s:d.start,e:d.end,sp:P.stacco(d)},sp=!!f.sp,nm=K.nomeB(t),q0=P.mins;
    /* di uno spezzato la pausa e' quella in mezzo; degli altri resta quella che c'era */
    const nuovo=()=>{const n=Object.assign({},mio(d),{start:f.s,end:f.e});delete n.ore;delete n.ecc;if(sp){n.sp=f.sp.slice();n.pausa=Math.round(((q0(f.sp[1])-q0(f.sp[0])+1440)%1440)/60*1e4)/1e4}
      if(z&&!(z.start===f.s&&z.end===f.e&&String(z.sp||"")===String(f.sp||"")))n.ecc=Object.assign({s:z.start,e:z.end},z.sp?{sp:z.sp,p:z.pausa}:z.pausa?{p:z.pausa}:null);return n};
    const male=()=>f.s===f.e?"Entrata e uscita sono uguali: controlla gli orari.":sp&&!P.stacco({start:f.s,end:f.e,sp:f.sp})?"Controlla gli orari: la seconda parte comincia dopo la prima.":"";
    const ore=()=>{const n=Math.round(P.hours(nuovo())*60),v=z?n-Math.round(P.hours(z)*60):0,lu=n>960;return male()?`<span>${male()}</span>`:`<b>${dur(n)}</b><span${lu?' class="no"':""}>${lu?"Sono tante: controlla gli orari":!z?"di lavoro":v?dur(Math.abs(v))+(v>0?" in più del solito":" in meno del solito"):"come al solito"}</span>`};
    const cam=(n,a)=>`<label><input type="time" step="60" data-o="${a}" value="${a==="s"?f.s:a==="e"?f.e:f.sp[a]}" aria-label="${n}"></label>`,parte=(n,a,b)=>`<div class="fsr"><b>${n}</b>${cam(n+", entrata",a)}<i>–</i>${cam(n+", uscita",b)}</div>`;
    const sh=P.sheetOpen("n-fo n-gf n-ora",`${titoloG(k)}<section class="n-st"><div class="n-ot">${q(icoT(t),colT(t))}<span><b>${esc(nm)}</b>${z?`<small>Di solito ${orari(z)}</small>`:""}</span></div>
      ${sp?`<div class="n-os">${parte("Prima parte","s",0)}${parte("Seconda parte",1,"e")}</div>`:`<div class="wtime"><div class="wtc"><small>Entrata</small>${P.wheelHtml("IS",f.s)}</div><div class="wtc"><small>Uscita</small>${P.wheelHtml("IE",f.e)}</div></div>
      <div class="n-oq" role="group" aria-label="Sposta l’uscita">${[[-30,"− 30 min"],[15,"+ 15 min"],[30,"+ 30 min"],[60,"+ 1 ora"]].map(([n,x])=>`<button type="button" class="n-ch" data-piu="${n}" aria-label="Uscita ${n<0?"mezz’ora prima":n===60?"un’ora dopo":n+" minuti dopo"}">${x}</button>`).join("")}</div>`}
      <p class="n-oo" aria-live="polite">${ore()}</p></section>
      <p class="n-on">Cambia solo questo giorno${z?", non i tuoi turni":""}.</p><button type="button" class="n-cta" data-v="ok">Salva</button><div class="n-lks">${P.solito(d)?`<button type="button" data-v="rim">Rimetti ${orari(z)}</button>`:""}<button type="button" data-v="tur">Cambia turno</button></div>`,"Entrata e uscita, il "+P.shortDay(k),e=>{
        if(giraR(e))return;const b=e.target.closest("button");if(!b)return;const v=b.dataset.v;
        if(b.dataset.piu){P.buzz();f.e=P.hhmm((q0(f.e)+ +b.dataset.piu+1440)%1440);gira("IE",f.e);agg();return}
        if(v==="tur"){P.buzz();P.sheetClose(true);Casa.turnoApri(k);return}
        if(v==="rim"){f.s=z.start;f.e=z.end;f.sp=z.sp}else if(male()){M.anima($(".n-oo",sh),[0,-7,7,-5,5,0].map(x=>({transform:`translateX(${x}px)`})),"scatto",{duration:320,easing:"ease-out"});return}
        const n=nuovo();P.buzz();P.sheetClose();if(uguali(n,d))return;
        fai([["miei",k,n]],"L’orario del "+P.shortDay(k)+" non è stato salvato",v==="rim"?"Rimesso l’orario del turno":"Orario cambiato solo per quel giorno",()=>[["miei",k,d]])});
    const agg=()=>{const x=$(".n-oo",sh);x.innerHTML=ore();x.classList.toggle("no",!!male())};
    /* un tasto porta la rotella sull'ora nuova; finche' gira non si legge */
    let fermo=0;const gira=(w,v)=>{const p=v.split(":");fermo=performance.now()+(M.RED.matches?80:700);["h","m"].forEach((c,i)=>{const L=$(`[data-w="${w}"] [data-c="${c}"]`,sh),n=[...L.children].findIndex(x=>x.dataset.v===p[i]);L.scrollTo({top:n*36,behavior:M.RED.matches?"auto":"smooth"})})};
    if(!sp)P.fWheels(sh);
    sh.addEventListener("scroll",e=>{const r=P.wheelRead(e.target);if(!r||performance.now()<fermo)return;f[r.id==="IS"?"s":"e"]=r.v;agg()},true);
    sh.addEventListener("pointerdown",e=>{if(e.target.closest(".wheel"))fermo=0},true);
    sh.addEventListener("change",e=>{const a=e.target.dataset.o,v=e.target.value;if(a===undefined||!P.TIME.test(v))return;if(a==="s"||a==="e")f[a]=v;else f.sp=Object.assign(f.sp.slice(),{[a]:v});agg()});
    M.RED.matches||$$(":scope>*:not(.ugrab)",sh).forEach((e,i)=>M.sale(e,i,14))});

  /* ================================ computer: il pannello per aggiungere ================================
     Il mese gli fa posto e il menu si stringe alle sole icone. Un turno si trascina su un giorno, oppure si tocca e poi si toccano i giorni.
     k: il giorno scelto; arm: il tasto che hai in mano; f: orari e luogo */
  const mese=()=>P.tab==="miei"&&P.TV==="month"?"tu":P.tab==="impegni"&&P.impView==="mese"?"im":"";
  const PN={el:null,c:"",k:"",arm:"",f:null,p:new M.Molla(0,"morbida",.0015),
    scrivi(){H.style.setProperty("--pn",this.p.x.toFixed(4));Casa.anelli(true)},
    tick(dt){const a=M.passi(dt,this.p);this.scrivi();if(!a){H.classList.remove("n-pm");if(!this.p.x&&!this.el)H.classList.remove("n-pan")}return a}};
  const su=()=>!!PN.el;Casa.pannelloSu=su;
  function larga(v){H.classList.add("n-pm");if(v)H.classList.add("n-pan");PN.p.to(v?1:0);M.vivo(PN);$$(".n-tra").forEach(b=>{b.classList.toggle("si",v);b.setAttribute("aria-pressed",String(v))});P.sideSoon()}
  const passo=(n,t,h)=>({k:"p"+n,h:`<section class="n-st" data-i="${n}"><header><i class="n-nu"><span>${n}</span>${ic("ok")}</i><b>${t}</b><em class="n-gi"></em></header>${h}</section>`});
  const GUIDA={tu:["Trascina il turno su un giorno, oppure toccalo e poi tocca i giorni.","Ora tocca i giorni, uno dopo l’altro.","Tocca un turno qui sopra per cambiarlo, o trascinalo su un altro giorno."],
    im:["Trascina l’impegno su un giorno, oppure toccalo e poi tocca il giorno.","Ora tocca il giorno.","Tocca un impegno qui sopra per metterlo in questo giorno."]};
  function pezzi(){const {c,k}=PN;
    if(c==="tu")return (window.Unico&&k?[{k:"ud"+k,h:Unico.pannello(k)}]:[]).concat([passo(1,"Che turno è?",cheTurno(true)),passo(2,"In quali giorni?",'<p class="n-hin"></p><button type="button" class="n-lk" data-na="colora">Colora più giorni o falli ripetere</button>'),
      passo(3,"Vuoi una nota?",casella("t|","Nota del turno","Facoltativa"))]);
    const L=[passo(1,"Che impegno è?",`<div class="n-tls">${P.cats().map(x=>tasto([x.id,x.nome,"",P.catIc(x),x.col])).join("")}<button type="button" class="n-tl pl" data-na="categorie" style="--c:var(--n-or)">${ic("piu")}<b>Nuova</b></button></div>`),passo(2,"In quale giorno?",'<p class="n-hin"></p>')];
    return k?L.concat({k:"dy"+k,h:titoloG(k)},K.carteG("im",k).map(x=>Object.assign({},x,{k:x.k+k}))):L}
  /* rilegge il pannello: cambia solo quello che serve */
  function rifai(fermo,ruote){const s=PN.el&&$(".n-pns",PN.el);if(!s)return;accorda(s,pezzi(),fermo);const {c,k,arm,f}=PN,d=k?c==="tu"?doc(k):P.impOn(k).length>0:null;
    if(c==="tu"){(fermo?vesti:rivesti)(s,arm?Object.assign({},f,{v:arm}):f,ruote||fermo);const n=$('[data-i="3"]',s),t=$("textarea",n);n.classList.toggle("dopo",!d);t.disabled=!d;
      /* la casella e' una sola: cambia di quale giorno e' la nota */
      if(t.dataset.nn!=="t|"+k||t!==document.activeElement){t.dataset.nn="t|"+k;const v=k?notaDi(k):"";if(t.value!==v)t.value=v;t.__v=v}cresci(t)}
    else $$("[data-tl]",s).forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.tl===arm)));
    const ok=[!!(arm||(c==="tu"&&f.v)),!!d,c==="tu"&&!!d&&!!notaDi(k)];$$(".n-nu",s).forEach((e,i)=>{if(e.classList.contains("ok")!==ok[i]){e.classList.toggle("ok",ok[i]);if(!fermo)M.batte(e,.7)}});
    const p=$('[data-i="2"] .n-hin',s),y=GUIDA[c][arm?1:k?2:0];if(p.textContent!==y){if(fermo||!p.textContent)p.textContent=y;else M.sciogli(p,()=>{p.textContent=y},200)}
    const g=$('[data-i="2"] .n-gi',s),t=k?(dist(k)===0?"Oggi":dist(k)===1?"Domani":K.cap(P.GB[da(k).getDay()])+" "+da(k).getDate()):"";if(g.textContent!==t){if(fermo||!g.textContent)g.textContent=t;else M.scambia(g,()=>{g.textContent=t},0,6);if(t&&!fermo)M.spunta(g,0,.7)}
    if(c==="tu"&&window.UNO){const h=$("header h2",PN.el),y=k?K.cap(K.lungo(k)):"Aggiungi turno";if(h.textContent!==y)h.textContent=y}
    const b=$(".n-cta",PN.el),x=d?"Fatto":arm?"Ora scegli il giorno":c==="tu"?"Scegli un turno":"Scegli un impegno";if(b.textContent!==x)M.sciogli(b,()=>{b.textContent=x},190);b.classList.toggle("no",!d);
    H.classList.toggle("n-sel",!!k);griglia(c).classList.toggle("arma",!!arm);if(arm){const a=$(`[data-tl="${CSS.escape(arm)}"]`,s);if(a)griglia(c).style.setProperty("--gc",a.style.getPropertyValue("--c"))}}
  function monta(c){PN.c=c;PN.f=nuovaF();PN.k=PN.arm="";const w=crea(`<div class="n-pnc"><aside class="n-pn" aria-label="Aggiungi"><header><h2>${c==="tu"?"Aggiungi turno":"Aggiungi impegno"}</h2><button type="button" class="n-rb1" data-na="pannello" aria-label="Chiudi" title="Chiudi">${ic("x")}</button></header><div class="n-pns"></div><button type="button" class="n-cta" data-na="pnfatto"></button></aside></div>`);
    $(c==="tu"?'[data-page="miei"]':'#imppage [data-view="mese"]').append(w);PN.el=w;w.addEventListener("scroll",ruota,true)}
  function apri(c,k){if(!P.puoi()||!mese())return;const nuovo=!su();if(!nuovo&&PN.c!==c)smonta();if(!su())monta(c);
    if(k){PN.k=k;PN.arm="";if(c==="tu")PN.f=formaDi(k)}
    rifai(nuovo,!!k);if(nuovo){larga(true);$$(".n-st,.n-cta",PN.el).forEach((e,i)=>M.anima(e,[{opacity:0,transform:"translateX(46px)"},{opacity:1,transform:"none"}],"morbida",{delay:50+i*55}))}}
  function smonta(){salvaOra();if(PN.el)PN.el.remove();PN.el=null;H.classList.remove("n-sel");$$(".n-gr.arma").forEach(g=>g.classList.remove("arma"))}
  function chiudi(){if(!su())return;const e=PN.el;if(e.contains(document.activeElement))document.activeElement.blur();
    M.poi(M.anima(e.firstElementChild,[{opacity:1,transform:"none"},{opacity:0,transform:"translateX(60px)"}],"scatto",{duration:170,easing:"ease-in",fill:"forwards"}),()=>e.remove());salvaOra();PN.el=null;H.classList.remove("n-sel");griglia(PN.c).classList.remove("arma");larga(false)}
  /* dopo un cambio di schermata: fra i due mesi il pannello resta aperto, con le cose dell'altro calendario; altrove si chiude */
  Casa.pannelloVista=()=>{if(!su())return;const c=pc()?mese():"";if(c===PN.c)return;smonta();if(c)apri(c);else larga(false)};
  Casa.pannelloAgg=c=>{if(su()&&PN.c===c){if(c==="tu"&&PN.k&&!PN.arm&&!oraT)PN.f=formaDi(PN.k);rifai()}};

  /* ---------- mettere un turno su un giorno ---------- */
  function applica(k,f,t){const d=doc(k);if(f.v==="togli"){Casa.togliTurno(k);return}const n=docDi(f);if(uguali(n,d)&&!d.rot&&!d.rip)return;
    P.giorno(k);fai([["miei",k,n]],"Il turno del "+P.shortDay(k)+" non è stato salvato",t||(d&&tipo(d)===tipo(n)?"Turno cambiato":frase(n,"aggiunt")),()=>[["miei",k,d]])}
  /* gli orari cambiano mentre giri le rotelle: si salvano quando ti fermi */
  let oraT=0,oraF=null;
  function salvaOra(){if(!oraT)return;clearTimeout(oraT);oraT=0;const f=oraF;oraF=null;if(f)f()}
  function ruota(e){if(!leggeR(PN.f,e)||!PN.k||PN.arm)return;const k=PN.k,f=PN.f;clearTimeout(oraT);oraF=()=>{if(f.s!==f.e)applica(k,f,"Orario cambiato")};oraT=setTimeout(salvaOra,650)}
  function impNuovo(k,v){PN.arm="";PN.k=k;P.impGiorno(k);Casa.scelto("im");rifai();P.impOpen(null,true,{data:k,cat:v})}
  /* un tasto del pannello: se hai scelto un giorno va li', se no resta in mano e aspetta i giorni */
  function tastoP(b){const v=b.dataset.tl;
    if(PN.arm===v){PN.arm="";if(PN.c==="tu")PN.f=PN.k?formaDi(PN.k):nuovaF();rifai(false,true);return}
    if(PN.c==="im"){if(PN.k&&!PN.arm)impNuovo(PN.k,v);else{PN.arm=v;rifai()}return}
    tocca(PN.f,b);if(PN.k&&!PN.arm){applica(PN.k,PN.f);if(v==="togli")PN.f=nuovaF()}else{PN.arm=v;PN.k=""}rifai(false,true)}
  document.addEventListener("click",e=>{const t=e.target;if(!t.closest||!su()||!PN.el.contains(t))return;if(giraR(e))return;const b=t.closest("[data-tl],[data-pa],[data-lu]");if(!b)return;P.buzz();
    if(b.dataset.tl!==undefined){tastoP(b);return}
    const x=tocca(PN.f,b);vesti(PN.el,PN.arm?Object.assign({},PN.f,{v:PN.arm}):PN.f);if(PN.k&&!PN.arm)applica(PN.k,PN.f,x==="lu"?"Luogo cambiato":"Pausa cambiata")});
  /* un tasto si trascina sul giorno: col mouse subito, col dito tenendo premuto */
  Casa.gesti.push((e,t)=>{const b=su()&&t.closest(".n-pn [data-tl]");if(!b)return null;const c=PN.c,v=b.dataset.tl,f=Object.assign({},PN.f);let n,s="",o;
    if(c==="tu"){scegli(f,v);const x=P.FAV.find(z=>z.id===v);n=x?x.nome:v==="alt"?"Turno":ALTRI.concat([["togli","Togli"]]).find(z=>z[0]===v)[1];s=lavora(f)?h5(f.s)+"–"+h5(f.e):""}else n=P.catOf(v,true).nome;
    o={c,k:"",el:$("svg",b),i:c==="im"?P.catIc(P.catOf(v,true)):v==="alt"?"clk":v==="togli"?"gomma":lavora(f)?icoT({t:"lav",s:f.s,e:f.e}):{libero:"tazza",ferie:"ferie",malattia:"mal"}[v],col:v==="alt"?colT({t:"lav",x:docDi(f),s:f.s,e:f.e}):b.style.getPropertyValue("--c"),n,s,
      su(k){if(c==="im"){impNuovo(k,v);return}applica(k,f);PN.arm="";PN.k=v==="togli"?"":k;PN.f=v==="togli"?nuovaF():f;rifai(false,true);if(v!=="togli"){const a=$('.n-pn [data-i="3"] textarea');if(a)a.focus({preventScroll:true})}}};
    return {ms:e.pointerType==="mouse"?1e6:200,tieni(){prendi(this,o)},muovi(dx,dy){if(this.on)return;if(Math.hypot(dx,dy)>6){if(this.t)this.fermo=true;else prendi(this,o)}},fine(via){if(this.on)posa(this,via)}}});

  /* ---------- un clic su un giorno del mese ---------- */
  document.addEventListener("click",e=>{const d=e.target.closest&&e.target.closest(".n-d.gr");if(!d||d.closest(".mv")||!pc())return;const c=d.closest("[data-cal]").dataset.cal,k=d.dataset.k,ev=e.target.closest(".n-ev.i");
    if(su()&&PN.arm){if(c==="im")impNuovo(k,PN.arm);else{applica(k,Object.assign({},PN.f,{v:PN.arm}));PN.k=PN.arm==="togli"?"":k;rifai()}return}
    if(ev){apri(c,k);P.impOpen(ev.dataset.id,!!P.impMe[ev.dataset.id],null,ev.dataset.od);return}
    if(su()&&PN.k===k){PN.k="";PN.f=nuovaF();rifai(false,true);return}
    apri(c,k)});
  Object.assign(AZ,{pannello:()=>su()?chiudi():apri(mese()),pnfatto:b=>{if(b.classList.contains("no"))M.anima(b,[0,-7,7,-5,5,0].map(x=>({transform:`translateX(${x}px)`})),"scatto",{duration:320,easing:"ease-out"});else chiudi()},
    colora:()=>{if(PN.k)P.giorno(PN.k);P.showTab("aggiungi")},luoghi:()=>P.lgOpen(),categorie:()=>P.catsOpen()});
  /* tastiera: Esc posa o chiude, Invio apre il giorno, le frecce passano da un giorno all'altro, Cmd+Z annulla */
  addEventListener("keydown",e=>{const t=e.target,scrive=t.matches&&t.matches("input,textarea");
    if((e.metaKey||e.ctrlKey)&&!e.shiftKey&&e.key==="z"&&avU&&!scrive){e.preventDefault();avAnnulla();return}
    if(e.key==="Escape"&&su()&&!$("#ish,#ush,#co,#lpm")){e.stopPropagation();if(PN.arm){PN.arm="";PN.f=nuovaF();rifai(false,true)}else chiudi();return}
    if(!t.matches||!t.matches(".n-d.gr")||e.metaKey||e.ctrlKey||e.altKey)return;
    if(e.key==="Enter"||e.key===" "){e.preventDefault();e.stopPropagation();t.click();return}
    const n={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key];if(!n)return;e.preventDefault();e.stopPropagation();const L=$$(":scope>.n-d",t.parentNode),x=L[L.indexOf(t)+n];if(x)x.focus()},true);

  /* ---------- il menu stretto: il nome della voce compare accanto ---------- */
  let tip=null;
  function nomeV(b){const t=b&&(b.querySelector("span")||{}).textContent;if(tip&&(!t||tip.__b!==b)){const e=tip;tip=null;M.poi(M.anima(e,[{opacity:1},{opacity:0}],"scatto",{duration:90,easing:"ease-out",fill:"forwards"}),()=>e.remove())}
    if(!t||tip)return;const r=b.getBoundingClientRect();tip=crea(`<div class="n-tip" aria-hidden="true">${esc(t)}</div>`);tip.__b=b;tip.style.left=r.right+18+"px";tip.style.top=r.top+r.height/2+"px";document.body.append(tip);M.anima(tip,[{opacity:0,transform:"translateX(-10px) scale(.9)"},{opacity:1,transform:"none"}],"scatto")}
  document.addEventListener("pointerover",e=>{if(e.pointerType!=="mouse")return;const b=su()&&e.target.closest?e.target.closest(".side .sdi,.side [data-sw],.side .sdadd"):null;if(b||tip)nomeV(b)});
  document.addEventListener("pointerdown",()=>{if(tip)nomeV(null)},true);
})();
