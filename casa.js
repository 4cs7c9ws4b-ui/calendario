/* Le schermate nuove: In arrivo, le Home di Turni e Impegni, il cambio di pagina e l'entrata a cascata.
   I dati restano quelli di sempre: si leggono dal ponte P, che app.html riempie quando parte, e si salvano con dbSave.
   Il movimento arriva da moto.js. I riquadri delle Home stanno in riquadri.js, il giorno e il mese in mese.js, il riepilogo in riepilogo.js:
   ognuno aggiunge le sue funzioni a Casa e prende da Casa.k gli attrezzi comuni. */
window.Casa=(function(){
  const M=window.Moto,P={},Casa={};
  const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
  const lim=(x,a,b)=>Math.max(a,Math.min(b,x)),esc=s=>P.esc(s),cap=s=>P.cap(s);

  /* ================================ icone ================================ */
  const IC={
    casa:'<path d="M3.500 11L12 4l8.500 7"/><path d="M5.500 9.800V20h13V9.800"/>',
    mese:'<rect x="3" y="5" width="18" height="16" rx="4"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    arr:'<path d="M12 3.500v10.500M7.800 10l4.200 4.200L16.200 10"/><path d="M4 15.500v2a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-2"/>',
    piu:'<path d="M12 5v14M5 12h14"/>',meno:'<path d="M6 12h12"/>',ok:'<path d="M5.500 12.500l4.300 4.300L18.500 8"/>',
    sx:'<path d="M15 5l-7 7 7 7"/>',dx:'<path d="M9 5l7 7-7 7"/>',
    pers:'<path d="M4 7h8.500M19.500 7h.5M4 17h.5M11.500 17H20"/><circle cx="16" cy="7" r="2.800"/><circle cx="8" cy="17" r="2.800"/>',
    ins:'<circle cx="9" cy="9" r="3.500"/><circle cx="17" cy="10" r="2.600"/><path d="M3 20c0-3.500 2.700-6 6-6s6 2.500 6 6M15.500 15.200c3 0 5.500 1.700 5.500 4.800"/>',
    riep:'<path d="M5 20v-8M12 20V4M19 20v-5"/>',
    sett:'<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.500" cy="6" r="1.300" class="f"/><circle cx="4.500" cy="12" r="1.300" class="f"/><circle cx="4.500" cy="18" r="1.300" class="f"/>',
    lavoro:'<rect x="3" y="7.500" width="18" height="12" rx="3.500"/><path d="M9 7.500V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.500"/>',
    alba:'<path d="M3.500 18.500h17M7 18.500a5 5 0 0 1 10 0M12 5v4M4.800 11.300l1.700 1.500M19.200 11.300l-1.700 1.500"/>',
    sole:'<circle cx="12" cy="12" r="4"/><path d="M12 2.500v2M12 19.500v2M4.600 4.600l1.400 1.400M18 18l1.400 1.400M2.500 12h2M19.500 12h2M4.600 19.400L6 18M18 6l1.400-1.400"/>',
    notte:'<path d="M19.500 14.200A8 8 0 0 1 9.800 4.500a8 8 0 1 0 9.700 9.700z"/>',
    tazza:'<path d="M5 9h12v5.500a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5zM17 10.500h1.500a2.500 2.500 0 0 1 0 5H17M9 3v2.500M13 3v2.500"/>',
    ferie:'<path d="M3.500 12a8.500 8.500 0 0 1 17 0zM12 12v6a2 2 0 0 0 4 0M12 3.500v-1"/>',
    mal:'<path d="M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0z"/>',
    gomma:'<path d="M9 19h11M5.500 13.500l7-7a2 2 0 0 1 2.800 0l3.200 3.200a2 2 0 0 1 0 2.800L12 19H9l-3.500-3.500a1.400 1.400 0 0 1 0-2z"/>',
    clk:'<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>',
    stella:'<path d="M12 4l2.400 5 5.600.7-4.100 3.800 1.100 5.500-5-2.800-5 2.800 1.100-5.500L4 9.700 9.600 9z"/>',
    pin:'<path d="M12 21s-6.500-5.600-6.500-10.600a6.500 6.500 0 0 1 13 0C18.500 15.400 12 21 12 21z"/><circle cx="12" cy="10.300" r="2.300"/>',
    altro:'<circle cx="6" cy="12" r="1.500" class="f"/><circle cx="12" cy="12" r="1.500" class="f"/><circle cx="18" cy="12" r="1.500" class="f"/>',
    cuore:'<path d="M12 19.500S4.500 15 4.500 9.600A3.900 3.900 0 0 1 12 8.200a3.900 3.900 0 0 1 7.500 1.400C19.500 15 12 19.500 12 19.500z"/>',
    dente:'<path d="M12 6.500C10.500 5 8.800 4.500 7.500 4.800 5 5.300 4.300 8 5 10.800c.5 2 1.200 3 1.500 5 .3 2 .6 4.200 1.800 4.200 1.700 0 1.300-5 3.700-5s2 5 3.700 5c1.200 0 1.500-2.200 1.800-4.200.3-2 1-3 1.500-5 .7-2.800 0-5.500-2.500-6-1.300-.3-3 .2-4.500 1.700z"/>',
    torta:'<path d="M4 20h16v-7H4zM8 13V9.500M12 13V9.500M16 13V9.500M4 16.500h16"/>',
    nota:'<path d="M5 19.500l1-4.200L16.300 5a1.900 1.900 0 0 1 2.700 2.700L8.700 18z"/>',
    auto:'<path d="M4 16.500v-4l2-5.500h12l2 5.500v4zM4 12.500h16M6.500 16.500v2M17.500 16.500v2"/>',
    piatto:'<path d="M7 3.500v6a2.500 2.500 0 0 0 5 0v-6M9.500 12v8.500M17 3.500c-1.700 1-2.500 3-2.500 5.500s1 4 2.500 4zm0 9.500v7.500"/>',
    libro:'<path d="M12 6.500C10 5 7 4.500 4 5v13.500c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V5c-3-.5-6 0-8 1.500zM12 6.500V20"/>',
    blocchi:'<rect x="4" y="4" width="16" height="6.500" rx="2.500"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="2.500"/><rect x="13.500" y="13.500" width="6.500" height="6.500" rx="2.500"/>',
    cestino:'<path d="M5 7h14M10 7V4.800h4V7M7 7l.8 12.200h8.400L17 7"/>',
    mano:'<path d="M8 13V5.800a1.600 1.600 0 0 1 3.200 0V11M11.200 11V4.300a1.600 1.600 0 0 1 3.200 0V11M14.400 11V5.800a1.600 1.600 0 0 1 3.200 0v8.700a6 6 0 0 1-6 6c-2.300 0-3.700-.9-4.900-2.700L4 13.700a1.600 1.600 0 0 1 2.600-1.900L8 13.500"/>',
    x:'<path d="M6 6l12 12M18 6L6 18"/>',
    su:'<path d="M4 9h16M4 15h16"/>'};
  const ic=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]||(P.ICO&&P.ICO[k])||IC.altro}</svg>`;
  /* il quadratino colorato con l'icona; p: piccolo */
  const q=(k,c,p)=>`<i class="n-q${p?" p":""}" style="--c:${c}">${ic(k)}</i>`;

  /* ================================ date e orari ================================ */
  const iso=d=>P.iso(d),da=k=>P.fromIso(k),piu=(k,n)=>iso(P.addDays(da(k),n)),oggiK=()=>iso(P.today);
  const dist=k=>Math.round((da(k)-P.today)/864e5),dow=k=>(da(k).getDay()+6)%7;
  const hm=t=>{const p=t.split(":");return +p[0]+p[1]/60},adesso=()=>{const d=new Date();return d.getHours()+d.getMinutes()/60};
  const h5=t=>t.replace(/^0/,"").replace(":00",""),hh=t=>t.replace(/^0/,"");
  const num=n=>String(Math.round(n*10)/10).replace(".",",");
  const plu=(n,a,b)=>n+" "+(n===1?a:b),lungo=k=>P.longDate(da(k)),corto=k=>P.GB[da(k).getDay()]+" "+da(k).getDate();
  const nome=k=>{const n=dist(k),d=da(k);return n===0?"oggi":n===1?"domani":n>1&&n<7?P.GIORNI[d.getDay()]:corto(k)+" "+P.MESI[d.getMonth()].slice(0,3)};
  const NUM=["nessuno","un","due","tre","quattro","cinque","sei","sette","otto","nove","dieci"],nImp=n=>n===1?"un impegno":(NUM[n]||n)+" impegni";
  /* "il 2, 8 e 22" oppure "dal 16 al 18" */
  function dateIn(L){if(!L.length)return "";const n=L.map(k=>da(k).getDate()),z=n[n.length-1],v=x=>x===1||x===8||x===11,il=x=>(v(x)?"l’":"il ")+x;
    if(n.length>2&&n.every((x,i)=>!i||x===n[i-1]+1))return (v(n[0])?"dall’":"dal ")+n[0]+(v(z)?" all’":" al ")+z;
    return n.length===2?il(n[0])+" e "+il(z):il(n[0])+(n.length>1?", "+n.slice(1,-1).join(", ")+" e "+z:"")}

  /* ================================ turni ================================ */
  /* cosa c'e' in un giorno: un turno (lav), libero (lib), ferie (fer), malattia (mal); null se quella settimana e' ancora tutta vuota.
     spento: il suo luogo e' spento nei pulsanti in alto, quindi si vede sbiadito e le ore non contano */
  function turno(k,altro){const x=(altro?P.other:P.me)[k],o=P.offK((altro?P.offOther:P.offMe)[k]);
    if(x)return {t:"lav",x,s:P.TIME.test(x.start||"")?x.start:"",e:P.TIME.test(x.end||"")?x.end:"",sp:P.stacco(x),spento:!altro&&P.hid(x)};
    if(o)return {t:{libero:"lib",ferie:"fer",malattia:"mal"}[o]};
    return (altro?P.wo:P.wm)[P.weekKey(k)]?{t:"lib",vuoto:true}:null}
  const lav=t=>!!t&&t.t==="lav",oltre=t=>!!(t.s&&t.e)&&hm(t.e)<=hm(t.s),notturno=t=>lav(t)&&!!t.s&&(hm(t.s)>=20||(oltre(t)&&hm(t.e)>0));
  const colT=t=>!t?"var(--n-pl)":lav(t)?P.tCol(t.x):{lib:"var(--mint)",fer:"var(--fer)",mal:"var(--mal)"}[t.t];
  const icoT=t=>lav(t)?(notturno(t)?"notte":t.s&&hm(t.s)>=12?"sole":"alba"):{lib:"tazza",fer:"ferie",mal:"mal"}[t.t];
  const oreT=t=>lav(t)&&!t.spento?P.hours(t.x):0,oraT=t=>t.sp?P.parti(t.x).map(p=>hh(p[0])+" – "+hh(p[1])).join(", "):t.s?hh(t.s)+(t.e?" – "+hh(t.e):""):P.fmtH(P.hours(t.x));
  /* il nome che gli hai dato tu; se e' solo mattina, pomeriggio o notte si dice per intero */
  function nomeT(t){if(!lav(t))return {lib:"Sei libero",fer:"Sei in ferie",mal:"Sei in malattia"}[t.t];
    const f=P.tDi(t.x),n=f&&f.nome||(notturno(t)?"Notte":t.s&&hm(t.s)>=12?"Pomeriggio":"Mattina"),b=/^(mattina|pomeriggio|sera|notte)( \d)?$/i.exec(n);if(/^spezzato$/i.test(n)||t.sp&&!f)return "Turno spezzato";
    return b?"Turno di "+b[1].toLowerCase():/^es-/.test(f&&f.id||"")?"Turno":n}

  /* ================================ impegni ================================ */
  /* quelli che riguardano te: i tuoi e quelli di coppia */
  const impegni=k=>P.impOn(k).filter(o=>o.mine||o.x.coppia);
  const colI=o=>o.x.coppia?"#FF2D55":P.catOf(o.x.cat,o.mine).col,oraI=x=>x.start?hh(x.start)+(x.end?" – "+hh(x.end):""):"Tutto il giorno";
  /* l'icona segue quello che hai scritto, se si capisce; se no quella della categoria */
  function icoI(o){const t=(o.x.titolo||"").toLowerCase();
    return /dentist/.test(t)?"dente":/complean|torta/.test(t)?"torta":/pizza|\bcena\b|pranzo|ristorante/.test(t)?"piatto":/tagliando|gomm|officina|meccanic|\bauto\b/.test(t)?"auto":/esame|studi|inglese|lezion|scuola|universit/.test(t)?"libro":/cinema|concerto|teatro/.test(t)?"stella":o.x.coppia?"cuore":P.catIc(P.catOf(o.x.cat,o.mine))}
  const fatto=o=>o.mine&&Array.isArray(o.x.fatti)&&o.x.fatti.includes(o.x.data);
  /* quelli del partner non li spunti tu: valgono fatti quando e' passata l'ora */
  const chiuso=o=>o.mine?fatto(o):o.x.data<oggiK()||(o.x.data===oggiK()&&!!o.x.start&&hm(o.x.end||o.x.start)<=adesso());
  const prossimi=()=>P.impAll().filter(o=>(o.mine||o.x.coppia)&&o.x.data>=oggiK()&&!chiuso(o));

  function fattoVa(o,si){const b=P.impMe[o.id];if(!b)return;const f=new Set(Array.isArray(b.fatti)?b.fatti:[]),n=Object.assign({},b);
    if(si)f.add(o.x.data);else f.delete(o.x.data);const L=[...f].sort().slice(-60);
    if(L.length)n.fatti=L;else delete n.fatti;P.dbSave(P.impScrivi([[o.id,n]]),"L’impegno non è stato aggiornato")}

  /* ================================ note ================================ */
  /* le note dei giorni stanno in un documento solo tuo ("note" fra i privati): il partner non le legge.
     Finche' le regole di Firebase non permettono i privati restano con gli altri dati, e poi si spostano da sole */
  const noteTutte=()=>{const a=P.VISTA.miei.note,b=P.VISTA.privati.note;return Object.assign({},a&&a.g,b&&b.g)};
  const notaDi=k=>{const a=P.VISTA.privati.note,b=P.VISTA.miei.note,t=(a&&a.g&&a.g[k])||(b&&b.g&&b.g[k]);return typeof t==="string"?t:""};
  /* le operazioni per scrivere una o piu' note: {giorno: testo}, senza testo si toglie */
  function noteOps(N){const g=noteTutte(),pr=P.privOk(),o=[];
    for(const k in N){const t=String(N[k]||"").trim().slice(0,300);if(t)g[k]=t;else delete g[k]}
    const K=Object.keys(g).sort();while(K.length>1500)delete g[K.shift()];
    o.push([pr?"privati":"miei","note",K.length?{g}:null]);if(pr&&P.VISTA.miei.note)o.push(["miei","note",null]);return o}
  function notaImp(id,od,t){const b=P.impMe[id];if(!b)return;const n=Object.assign({},b);t=t.trim().slice(0,300);
    if(od&&P.impSett(b)){const g=Object.assign({},b.ng);if(t===(b.nota||""))delete g[od];else g[od]=t;
      const K=Object.keys(g).sort();while(K.length>60)delete g[K.shift()];if(K.length)n.ng=g;else delete n.ng}
    else if(t)n.nota=t;else delete n.nota;
    P.dbSave(P.impScrivi([[id,n]]),"La nota non è stata salvata")}
  /* una casella di testo che si allunga con quello che scrivi */
  function cresci(t){if(!t.getClientRects().length)return;t.style.height="0";t.style.height=Math.max(43,t.scrollHeight)+"px"}
  /* si salva da sola: quando esci dalla casella, o se ti fermi un momento */
  let scrT=0;
  function notaSalva(t){clearTimeout(scrT);const v=t.value,[c,k,od]=t.dataset.nn.split("|");if(t.__v===v)return;t.__v=v;
    if(c==="t"){if(notaDi(k)!==v.trim())P.dbSave(noteOps({[k]:v}),"La nota non è stata salvata")}
    else if(c==="i"){const b=P.impMe[k];if(b&&((b.ng&&b.ng[od])||b.nota||"")!==v.trim())notaImp(k,od,v)}
    else if(Casa.notaAltra)Casa.notaAltra(c,v)}
  document.addEventListener("focusin",e=>{if(e.target.dataset&&e.target.dataset.nn)e.target.__v=e.target.value});
  document.addEventListener("input",e=>{const t=e.target;if(!t.dataset||!t.dataset.nn)return;if(t.classList.contains("n-nt"))cresci(t);clearTimeout(scrT);scrT=setTimeout(()=>notaSalva(t),1200)});
  document.addEventListener("focusout",e=>{const t=e.target;if(!t.dataset||!t.dataset.nn)return;notaSalva(t);setTimeout(rileggi,60)});

  /* ================================ le tue preferenze ================================ */
  /* documento "casa": i riquadri delle due Home (tu, im e gli stessi per il computer), cosa mostra In arrivo, le categorie spente */
  const ARR={gg:7,ord:["res","set","turno","imp","eli"],off:["eli"],note:1};
  let prD=null,prV=null;
  function pref(){const d=P.VISTA&&P.VISTA.miei&&P.VISTA.miei.casa||null;if(prV&&prD===d)return prV;prD=d;
    if(d){Tinta.segui(d.tinta);Icona.segui(d.icona)}
    const x=d||{},a=x.arr||{},B=ARR.ord,L=l=>(Array.isArray(l)?l:[]).filter((b,i,z)=>B.includes(b)&&z.indexOf(b)===i),ord=L(a.ord);
    return prV={pro:x.pro,prec:x.prec,cl:x.cl&&typeof x.cl==="object"?x.cl:null,un:x.un,pcun:x.pcun,og:x.og,pcog:x.pcog,tinta:typeof x.tinta==="string"?x.tinta:"ara",icona:Icona.buona(x.icona),tu:x.tu,im:x.im,pctu:x.pctu,pcim:x.pcim,apre:/^(miei|impegni)$/.test(x.apre)?x.apre:"arrivo",intro:x.intro!==0,
      spente:Array.isArray(x.spente)?x.spente.filter(v=>typeof v==="string"):[],
      arr:{gg:[2,3,7].includes(a.gg)?a.gg:ARR.gg,ord:ord.concat(B.filter(b=>!ord.includes(b))),off:Array.isArray(a.off)?L(a.off):ARR.off,note:a.note===0?0:1}}}
  function prefVa(n){if(P.attesa)return;P.appenaPuoi(()=>P.dbSave([["miei","casa",Object.assign({v:1},P.VISTA.miei.casa,n)]],"Le tue preferenze non sono state salvate"))}
  /* le categorie spente, sempre lo stesso oggetto finche' non cambiano (app.html ci fa i confronti) */
  let spS="",spV=null;
  function spente(){if(!P.VISTA)return null;const L=pref().spente,s=L.join();if(s!==spS){spS=s;spV=L.length?Object.fromEntries(L.map(x=>[x,1])):null}return spV}
  function spenteVa(id){const L=pref().spente;P.buzz();prefVa({spente:L.includes(id)?L.filter(x=>x!==id):L.concat(id)})}

  /* ================================ aggiornare senza ridisegnare ================================ */
  /* mette in pagina un elenco di pezzi {k: chi e', h: com'e' fatto, n: la nota, ok: spuntato, figli: altri pezzi dentro}.
     Cambia solo quello che e' diverso: il nuovo sale, il vecchio sfuma, gli altri scivolano al loro posto. Dove stai scrivendo non tocca niente */
  const crea=h=>{const t=document.createElement("template");t.innerHTML=h.trim();return t.content.firstElementChild};
  function vesti(e,p){e.__k=p.k;
    if(p.ok!==undefined&&e.classList.contains("ok")!==p.ok){e.classList.toggle("ok",p.ok);const b=$(".n-ck",e);if(b)b.setAttribute("aria-checked",String(p.ok))}
    if(p.n!==undefined){const t=$("textarea",e);if(t&&t!==document.activeElement&&t.value!==p.n){t.value=p.n;cresci(t)}}}
  const scrive=e=>{const a=document.activeElement;return !!a&&/^(TEXTAREA|INPUT)$/.test(a.tagName)&&e.contains(a)};
  function accorda(box,L,fermo){const vivo=!fermo&&M.visto(box),V=new Map();
    for(const e of [...box.children])if(e.__k!==undefined&&!e.classList.contains("mv"))V.set(e.__k,e);
    const T=vivo?M.posti(V.values(),e=>e.__k):null,prox=n=>{while(n&&(n.nodeType!==1||n.classList.contains("mv")))n=n.nextSibling;return n};let dopo=null,j=0;
    for(const p of L){let e=V.get(p.k),nuovo=!e;V.delete(p.k);
      if(!e||(e.__h!==p.h&&!scrive(e)&&!(p.agg&&vivo&&p.agg(e)))){const n=crea(p.h);
        if(e){if(vivo)M.rimpiazza(e,n);else e.replaceWith(n)}
        e=n;nuovo=true}
      if(!scrive(e))e.__h=p.h;
      const z=prox(dopo?dopo.nextSibling:box.firstChild);if(z!==e)box.insertBefore(e,z);
      vesti(e,p);if(p.figli)accorda(e,p.figli,fermo||nuovo);
      if(nuovo&&vivo&&T&&!T.has(p.k))M.sale(e,j++,16);dopo=e}
    V.forEach(e=>{if(vivo)M.esci(e);e.remove()});
    if(T)M.sposta([...box.children].filter(e=>T.has(e.__k)&&!e.classList.contains("mv")),T,e=>e.__k)}

  /* la prima volta: "Carico i tuoi dati…" si dissolve mentre la schermata vera entra */
  function arrivati(box,f){const e=box.firstElementChild,c=e&&M.visto(e)?M.copiaF(e):null;box.replaceChildren();f();if(c){box.append(c);M.scioglie(c,300)}}

  /* ================================ la cascata ================================
     Prima salgono i riquadri vuoti, uno dopo l'altro; poi si riempiono: i titoli si scrivono lettera per lettera, i numeri girano, le barre crescono.
     Dentro si usano translate e scale da soli, cosi' non litigano con chi usa gia' transform (la lente della settimana, le pillole del mese) */
  const GUSCI=".card,.n-hero,.n-bx,.n-rie,.n-gse,.n-w>.n-in,.ihero",RIGHE=".n-dy,.n-ind,.lgbar,.n-mdw,.n-seg,.n-nav,.n-fil,.n-gca,.iact";
  const NUMERI=".n-big,.n-num,.tile .num,.total>.wt,.istats b";
  const inVista=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.top<innerHeight&&r.bottom>0};
  const anelloVivo=(r,d,po)=>{po(r,2,.6);const c=$$("circle",r)[1];M.anima(c,[{strokeDashoffset:"97.4"},{strokeDashoffset:getComputedStyle(c).strokeDashoffset}],"pagina",{delay:d+200})};
  function dentro(e,d){
    const su=(x,j,y)=>M.anima(x,[{opacity:0,translate:`0 ${y===undefined?9:y}px`},{opacity:1,translate:"none"}],"morbida",{delay:d+j*36});
    const po=(x,j,s)=>M.anima(x,[{opacity:0,scale:String(s||.5)},{opacity:1,scale:"1"}],"gioia",{delay:d+j*36});
    const K=(s,j,f,m)=>$$(s,e).filter(x=>!x.closest(".mv")).slice(0,26).forEach((x,i)=>(f||su)(x,(j||0)+Math.min(i,m||9)));
    if(e.matches(".n-hero")){const t=e.firstElementChild,h=$("h2",t),r=$(".n-ring",e);[...t.children].forEach((x,i)=>{if(x!==h)su(x,i*1.5)});M.lettere(h,d+30);
      if(r)anelloVivo(r,d,po);return}
    if(e.matches(".n-in")&&e.parentNode.classList.contains("or")){const h=$("h2",e);[...e.children].forEach((x,i)=>{if(x!==h)su(x,i*1.5)});M.lettere(h,d+30);return}
    if(e.matches(".n-bx,.n-in,.n-rie,.n-gse")){
      K(".n-cap,.n-wh,h3,.n-ghd",0);K(".n-ti>.n-q,.n-r>.n-q",0,po);K(".n-ti>span,.n-r>span",1);K(".n-tag,.n-ck,.n-el",2,po);K(".n-nt",3);
      K(".n-g7",1,po);K(".n-so",3);K(".n-big",1);K(".n-fg",2);K(".n-rq",1);K(".n-mm",1);K(".n-voce,.n-gior",1);K(".n-wr",1);K(".n-ln",1);K(".n-lu>div",2);K(".n-dt>span",2);
      /* i riquadri di Oggi */
      K(".o-im,.o-pi",1);K(".o-ap>i,.o-pi>i",2,po);K(".o-im .n-ck",3,po);K(".o-pr",1);M.allunga($$(".o-co .o-bin>i",e),d+160);K(".o-co em,.o-sc span",5);K(".o-co s",8,po);K(".o-rs>div:first-child>*",1);K(".o-dm>*",0);
      const r=$(".n-ring",e);if(r)anelloVivo(r,d,po);
      $$(".o-pr>i",e).slice(0,8).forEach((x,i)=>M.anima(x,[{scale:"1 0"},{scale:"1 1"}],"morbida",{delay:d+110+i*40}));
      if(e.closest("#nog"))$$(".n-mm>span:not(.vuo)",e).forEach((x,i)=>M.anima(x,[{opacity:0,scale:".6"},{opacity:1,scale:"1"}],"gioia",{delay:d+60+(i%7+(i/7|0))*26}));
      $$(".n-br",e).forEach(b=>{K(".n-br span",1);M.cresce(b,d+90)});M.allunga($$(".n-lu i",e),d+150);M.allunga($$(".n-ln i",e),d+130);return}
    /* le schermate di sempre */
    K(".head-row,.sthd,.fhead,.when,.big,.nft",0);K(".wrow,.iwr,.irow,.line,.axis,.fday",1);K(".tile",1,po);
    const G=$$(".n-d",e);G.forEach((x,i)=>{const z=d+i%7*13+(i/7|0)*30;M.anima(x,[{opacity:0,scale:".9"},{opacity:1,scale:"1"}],"morbida",{delay:z});
      $$(".n-pl,.n-ics i,.n-due i,.n-ev",x).forEach(y=>M.anima(y,[{opacity:0,scale:".4"},{opacity:1,scale:"1"}],"gioia",{delay:z+90}))});
    if(G.length)po($(".n-an",e),9,.8);const t=$(".n-mh h2",e);if(t)M.lettere(t,d+20,360)}
  let OCCHIO=null;
  function dopo(p){if(!window.IntersectionObserver)return;if(OCCHIO)OCCHIO.disconnect();
    OCCHIO=new IntersectionObserver(L=>L.forEach(x=>{if(!x.isIntersecting)return;OCCHIO.unobserve(x.target);const e=x.target.firstElementChild;if(M.RED.matches||document.body.classList.contains("n-mod"))return;
      const N=$$(NUMERI,e).filter(n=>!n.closest(".mv")).map(n=>[n,M.misN(n)]).filter(n=>n[1]&&/[1-9]/.test(n[1].t));
      M.anima(e,[{opacity:0,transform:"translateY(26px) scale(.985)"},{opacity:1,transform:"none"}],"morbida");dentro(e,90);N.forEach(([n,m])=>M.gira(n,null,200,m))}));
    $$("#nog .n-w,#nun .n-w",p).forEach(w=>{if(!inVista(w))OCCHIO.observe(w)})}
  function cascata(p,d0){if(!p||M.RED.matches||document.hidden)return;d0=d0||0;
    /* dall'alto in basso e da sinistra a destra, come si vedono: nel codice l'ordine puo' essere un altro */
    const dove=e=>{const r=e.getBoundingClientRect();return Math.round(r.top/16)*1e4+r.left};
    M.ferma(p);const T=$$(GUSCI+","+RIGHE,p).filter(e=>!e.closest(".mv")&&e!==p.__fermo&&inVista(e)).map(e=>[dove(e),e]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);if(!T.length)return;
    const N=$$(NUMERI,p).filter(e=>!e.closest(".mv")&&inVista(e)).map(e=>[e,M.misN(e)]).filter(x=>x[1]&&/[1-9]/.test(x[1].t)),Q=new Map(),og=p.dataset.page==="arrivo";let i=0;
    /* in Oggi parte il turno del giorno, poi i riquadri; quelli piu' in basso si riempiono quando ci arrivi */
    if(og){if(Casa.ogEntra)Casa.ogEntra(d0);i=3;dopo(p)}
    for(const e of T){const d=d0+Math.min(i,9)*44;
      if(e.matches(".lgbar")){$$(".lgc",e).slice(0,8).forEach((x,j)=>M.anima(x,[{opacity:0,translate:"18px 0"},{opacity:1,translate:"none"}],"morbida",{delay:d+20+j*40}));i++;continue}
      const g=e.matches(GUSCI);M.anima(e,[{opacity:0,transform:g?"translateY(26px) scale(.985)":"translateY(14px)"},{opacity:1,transform:"none"}],"morbida",{delay:d});Q.set(e,d);if(!e.matches(".n-dy"))i++}
    for(const e of T)if(e.matches(GUSCI))dentro(e,Q.get(e)+120);
    N.forEach(([e,m])=>{const g=e.closest(GUSCI)||e.closest(RIGHE);M.gira(e,null,(Q.get(g)||d0)+300,m)})}

  /* ================================ da una schermata all'altra ================================
     Prima di cambiare si fa una foto della pagina: resta dov'era e sfuma, mentre quella nuova entra a cascata.
     La foto tiene classi e id, se no cambierebbe aspetto; sta in fondo a main, cosi' chi cerca un elemento trova sempre quello vero */
  const pagina=()=>$("main>.page:not([hidden]):not(.mv)");
  /* il secondo selettore, dove due schermate sono due facce della stessa (Giorni e Ore libere): resta fermo anche lui */
  const SECONDO=":scope>.n-ins>.n-seg";
  let vecchia=null;
  function foto(){if(Casa.fineModifica)Casa.fineModifica();if(Casa.scorre||M.RED.matches||document.hidden)return null;const p=pagina();if(!p||!p.getClientRects().length)return null;
    if(vecchia){vecchia.remove();vecchia=null}
    const r=p.getBoundingClientRect(),c=p.cloneNode(true),A=$$("*",p),B=$$("*",c),h=$(".hday",p),s=$(".iswrow",p),sw=s&&$(".isw",s),pl=s&&$(".iswp",s),g=$(SECONDO,p),y=e=>e&&e.getClientRects().length?e.getBoundingClientRect().top:null;
    A.forEach((x,i)=>{if(x.tagName==="TEXTAREA")B[i].value=x.value;else if(x.classList.contains("lgrow")&&x.scrollLeft)B[i].__x=x.scrollLeft});
    /* chi si stava ancora muovendo resta com'e' in questo istante */
    const V=new Set(p.getAnimations?p.getAnimations({subtree:true}).map(a=>a.effect&&a.effect.target):[]);
    if(V.size)A.forEach((x,i)=>{if(!V.has(x))return;const q=getComputedStyle(x),z=B[i].style;z.opacity=q.opacity;z.transform=q.transform;if(q.translate)z.translate=q.translate;if(q.scale)z.scale=q.scale});
    const o={c,r,hy:y(h),sy:y(s),g:g&&y(g)!==null?[y(g),$(".iswp",g).style.cssText]:null,pl:pl&&y(s)!==null?[(pl.getBoundingClientRect().left-sw.getBoundingClientRect().left)/(sw.getBoundingClientRect().width/sw.offsetWidth||1)-sw.clientLeft,pl.offsetWidth]:null};
    $$(":scope>.hday,:scope>.iswrow",c).forEach(e=>{e.style.visibility="hidden"});return o}
  function entra(f){const p=pagina();if(!p)return;
    $$("textarea.n-nt",p).forEach(cresci);if(Casa.vista)Casa.vista(p);if(Casa.pannelloVista)Casa.pannelloVista();if(Casa.anelli)Casa.anelli(true);
    if(!f){if(!Casa.partita){Casa.partita=true;Casa.parte?Casa.parte(p):cascata(p,80)}return}
    const c=vecchia=f.c,r=f.r;c.classList.add("mv");c.inert=true;c.setAttribute("aria-hidden","true");
    c.style.cssText=`position:fixed;margin:0;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;transform-origin:50% ${(innerHeight/2-r.top).toFixed(0)}px`;
    $("main").append(c);$$(".lgrow",c).forEach(x=>{if(x.__x)x.scrollLeft=x.__x});window.scrollTo({top:0,behavior:"instant"});
    M.poi(M.anima(c,[{opacity:1,transform:"none"},{opacity:0,transform:"scale(.984)"}],"scatto",{duration:170,easing:"cubic-bezier(.3,0,.5,1)",fill:"forwards"}),()=>{c.remove();if(vecchia===c)vecchia=null});
    /* la testata e il selettore non ripartono da capo: scivolano da dov'erano */
    [[".hday",f.hy],[".iswrow",f.sy]].forEach(([s,y0])=>{const e=$(":scope>"+s,p);if(!e||y0===null||!e.getClientRects().length)return;const dy=lim(y0-e.getBoundingClientRect().top,-96,96);
      if(Math.abs(dy)>1)M.anima(e,[{transform:`translateY(${dy}px)`},{transform:"none"}],"morbida")});
    if(f.pl)pillola(p,f.pl);
    const g=f.g&&$(SECONDO,p),d=g&&f.g[0]-g.getBoundingClientRect().top;p.__fermo=g;
    if(g){$(SECONDO,c).style.visibility="hidden";if(Math.abs(d)>1&&Math.abs(d)<200)M.anima(g,[{transform:`translateY(${d}px)`},{transform:"none"}],"morbida");
      const i=$(".iswp",g);i.style.cssText=f.g[1]+";transition:none";i.offsetWidth;i.style.transition="";P.cpPlace(g,false)}
    cascata(p,60);p.__fermo=null}
  /* la pillola del selettore parte da dov'era e scivola sulla voce nuova */
  function pillola(p,da0){const r=$(":scope>.iswrow",p),i=r&&$(".iswp",r);if(!i||!r.getClientRects().length)return;
    r.__va=1;i.style.transition="none";i.style.transform=`translateX(${da0[0].toFixed(1)}px)`;i.style.width=da0[1]+"px";i.offsetWidth;i.style.transition="";
    P.swPlace(r,false);clearTimeout(r.__vt);r.__vt=setTimeout(()=>{r.__va=0},620)}

  /* scorrendo, il selettore si ferma in alto e diventa di vetro (lo stile e' in casa.css, su body.n-su) */
  let suT=0;
  function suVa(){suT=0;const p=pagina(),s=p&&$(":scope>.iswrow",p),r=s&&s.getClientRects().length?s.getBoundingClientRect():null;
    document.body.classList.toggle("n-su",!!r&&scrollY>8&&r.top<=(parseFloat(getComputedStyle(s).top)||8)+1)}
  addEventListener("scroll",()=>{if(!suT)suT=requestAnimationFrame(suVa)},{passive:true});

  /* ================================ in arrivo ================================ */
  const nb=s=>s.replace(/alle (\d)/g,"alle\u00a0$1");
  /* la frase in alto: oggi, e sotto domani */
  function resoconto(){const k=oggiK(),t=turno(k),ieri=turno(piu(k,-1)),I=impegni(k),R=I.filter(o=>!chiuso(o)),n=R.length,h=adesso(),tuoi=I.filter(o=>o.mine);let a;
    if(lav(ieri)&&oltre(ieri)&&h<hm(ieri.e))a=`Lavori fino alle ${h5(ieri.e)}`+(n?", poi hai "+nImp(n):"");
    else if(lav(t)&&t.s&&t.e){const s=hm(t.s),e=oltre(t)?24+hm(t.e):hm(t.e),fine=h>=e,poi=!fine&&n&&R.every(o=>!!o.x.start&&hm(o.x.start)>=e);
      a=(fine?"Turno finito":h<s?`Lavori dalle ${h5(t.s)} alle ${h5(t.e)}`:`Lavori fino alle ${h5(t.e)}`)
        +(n?fine?(n===1?", ti resta ":", ti restano ")+nImp(n):(poi?", poi hai ":" e hai ")+nImp(n):I.length?fine?" e hai fatto tutto":", gli impegni sono fatti":"")}
    else if(t)a=(lav(t)?"Oggi lavori":{lib:"Oggi sei libero",fer:"Oggi sei in ferie",mal:"Oggi sei in malattia"}[t.t])+(n?" e hai "+nImp(n):I.length?" e hai fatto tutto":"");
    else a=n?"Oggi hai "+nImp(n):I.length?"Oggi hai fatto tutto":"Oggi niente in programma";
    const d=piu(k,1),u=turno(d),m=impegni(d).filter(o=>!chiuso(o)).length,b=lav(u)?u.s?"lavori alle "+h5(u.s):"lavori":u?{lib:"sei libero",fer:"sei in ferie",mal:"sei in malattia"}[u.t]:"";
    return {a:nb(a),c:nb("Domani "+(b?b+(m?" e hai "+nImp(m):""):m?"hai "+nImp(m):"niente in programma")),n:tuoi.filter(o=>!fatto(o)).length,tot:tuoi.length}}
  const giro=(f,t)=>(97.4*(1-f/t)).toFixed(1);
  const anello=(f,t)=>`<div class="n-ring" role="img" aria-label="${f} di ${t} fatti"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15.500"/><circle cx="18" cy="18" r="15.500" style="stroke-dashoffset:${giro(f,t)};opacity:${f?1:0}"/></svg><b>${f}/${t}</b></div>`;
  function heroP(){if(P.attesa)return {k:"res",h:`<section class="n-hero" aria-live="polite"><div><p>${esc(P.hiWord())}</p><h2>${P.NOK?"I dati non sono disponibili":"Carico i tuoi dati…"}</h2><p>${P.NOK?"Riapri la pagina tra poco":"Un attimo solo"}</p></div></section>`};
    const r=resoconto();return {k:"res",r,agg:e=>aggHero(e,r),h:`<section class="n-hero" aria-live="polite"><div><p>Il tuo resoconto</p><h2>${r.a}</h2><p>${r.c}</p></div>${r.tot?anello(r.tot-r.n,r.tot):""}</section>`}}
  /* un impegno fatto: cambiano solo la frase e l'anello */
  function aggHero(e,r){const a=$("h2",e),b=$$("p",e).filter(x=>!x.closest(".mv"))[1],g=$(".n-ring",e);if(!a||!b||!!g!==!!r.tot)return false;
    M.ferma(e);const h0=e.offsetHeight;
    if(a.textContent!==r.a)M.scambia(a,()=>{a.textContent=r.a},0,10);if(b.textContent!==r.c)M.scambia(b,()=>{b.textContent=r.c},0,6);
    if(e.offsetHeight!==h0)M.anima(e,[{height:h0+"px"},{height:e.offsetHeight+"px"}]);
    if(g){const c=$$("circle",g)[1],f=r.tot-r.n,n=$("b",g);c.style.opacity=f?1:0;c.style.strokeDashoffset=giro(f,r.tot);g.setAttribute("aria-label",`${f} di ${r.tot} fatti`);
      if(n.textContent!==f+"/"+r.tot){M.scambia(n,()=>{n.textContent=f+"/"+r.tot},0,9);M.batte(g,.9)}}
    return true}

  /* i prossimi sette giorni in una riga: sotto a ogni giorno da che ora a che ora lavori, e un puntino per impegno */
  const pill=t=>!t?'<span class="n-p7 no"></span>':lav(t)?`<span class="n-p7${t.sp?" sp":""}${t.spento?" spento":""}" style="--c:${colT(t)}">${ic(icoT(t))}${t.sp?P.parti(t.x).map(p=>`<b>${h5(p[0])}–${h5(p[1])}</b>`).join(""):t.s?`<b>${h5(t.s)}</b><b>${t.e?h5(t.e):""}</b>`:`<b>${num(P.hours(t.x))}</b><b>h</b>`}</span>`:`<span class="n-p7 ic" style="--c:${colT(t)}">${ic(icoT(t))}</span>`;
  const dice=(k,t,I)=>cap(lungo(k))+(P.HOL[k]?", "+P.HOL[k]:"")+(t?", "+(lav(t)?nomeT(t)+" "+oraT(t):{lib:"libero",fer:"ferie",mal:"malattia"}[t.t]):"")+(I.length?", "+I.map(o=>o.x.titolo).join(", "):"");
  /* le settimane una accanto all'altra: scorri di lato, o usa le frecce. Il titolo segue quella che si vede. L: [{t: titolo, r: riga accanto, h: i giorni}] */
  const NAS=9,nasPos={};
  const tratto=(a,b)=>`${da(a).getDate()}${da(a).getMonth()===da(b).getMonth()?"":" "+P.MESI[da(a).getMonth()].slice(0,3)} – ${da(b).getDate()} ${P.MESI[da(b).getMonth()].slice(0,3)}`;
  const frecce=()=>`<span class="n-fre"><button type="button" data-nas="-1" aria-label="Settimana prima" disabled>${ic("dx")}</button><button type="button" data-nas="1" aria-label="Settimana dopo">${ic("dx")}</button></span>`;
  const nastro=(id,L)=>`<div class="n-nas" data-id="${id}">${L.map(p=>`<div data-t="${p.t}" data-r="${p.r}">${p.h}</div>`).join("")}</div>`;
  const nasPag=id=>nasPos[id]||0;
  function nasTitolo(n){const b=n.closest(".n-set,.n-in"),i=Math.round(n.scrollLeft/(n.clientWidth||1)),p=n.children[i];if(!b||!p||n.__i===i)return;n.__i=nasPos[n.dataset.id]=i;$("[data-nt0]",b).textContent=p.dataset.t;$("[data-nr0]",b).textContent=p.dataset.r;
    const f=$$("[data-nas]",b);f[0].disabled=i<1;f[1].disabled=i>n.children.length-2}
  /* dopo un ridisegno si resta sulla settimana che si stava guardando */
  const nastri=el=>$$(".n-nas",el).forEach(n=>{if(!n.clientWidth)return;n.scrollLeft=(nasPos[n.dataset.id]||0)*n.clientWidth;nasTitolo(n)});
  document.addEventListener("scroll",e=>{const n=e.target;if(n.classList&&n.classList.contains("n-nas")&&!n.closest(".mv")&&n.clientWidth)nasTitolo(n)},{capture:true,passive:true});
  document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-nas]");if(!b)return;const n=$(".n-nas",b.closest(".n-set,.n-in"));M.vibra(4);n.scrollTo({left:(Math.round(n.scrollLeft/n.clientWidth)+Number(b.dataset.nas))*n.clientWidth,behavior:M.RED.matches?"instant":"smooth"})});
  function setteP(){const S=[...Array(P.dk()?1:NAS)].map((_,i)=>sette(i));
    if(P.dk())return {k:"set",h:`<section class="n-bx n-set"><div class="n-cap"><b>${S[0].t}</b><span>${S[0].r}</span></div>${S[0].h}</section>`};
    return {k:"set",h:`<section class="n-bx n-set"><div class="n-cap due"><div><b data-nt0>${S[0].t}</b><span data-nr0>${S[0].r}</span></div>${frecce()}</div>${nastro("arr",S)}</section>`}}
  function sette(s){const G=[0,1,2,3,4,5,6].map(i=>piu(oggiK(),s*7+i));let h=0,n=0;
    const c=G.map((k,i)=>{const t=turno(k),I=impegni(k);h+=oreT(t);n+=I.length;
      return `<button type="button" class="n-g7${i||s?"":" og"}${P.HOL[k]||da(k).getDay()===0?" fe":""}" data-ng="${k}" aria-label="${esc(dice(k,t,I))}"><small>${"LMMGVSD"[dow(k)]}</small><b>${da(k).getDate()}</b>${pill(t)}<span class="n-pt">${I.slice(0,3).map(o=>`<i style="background:${colI(o)}"></i>`).join("")}${I.length>3?"<u>+</u>":""}</span></button>`}).join("");
    return {t:s?tratto(G[0],G[6]):"I prossimi 7 giorni",r:(h||!n?num(h)+" ore":"")+(h&&n?", ":"")+(n?plu(n,"impegno","impegni"):""),h:`<div class="n-sette">${c}</div>`}}

  /* un giorno: il turno e gli impegni, con la nota sempre in vista */
  const casella=(nn,t,ph)=>`<textarea class="n-nt" rows="1" maxlength="300" data-nn="${nn}" aria-label="${esc(t)}" placeholder="${ph}"></textarea>`;
  const tag=x=>{const l=P.pc(x);return l?`<span class="n-tag" style="--c:${l.c}">${esc(l.n)}</span>`:""};
  const titoloG=k=>{const n=dist(k),d=da(k),f=P.HOL[k];return `<h2 class="n-dy" data-gio="${k}"><span>${n===0?"Oggi":n===1?"Domani":n===-1?"Ieri":cap(P.GIORNI[d.getDay()])}</span> <small>${n>-2&&n<2?P.GIORNI[d.getDay()]+" ":""}${d.getDate()} ${P.MESI[d.getMonth()]}</small>${f?`<em>${esc(f)}</em>`:""}</h2>`};
  /* sotto al giorno scelto: quante ore, quanta pausa, quante di notte */
  function oreG(t){const p=Number(t.x.pausa)||0,v=(n,x)=>`<span><small>${n}</small><b>${x}</b></span>`;
    return `<div class="n-dti">${v("Ore",num(P.hours(t.x))+" h")}${v("Pausa",p?p<1?Math.round(p*60)+" min":num(p)+" h":"no")}${v("Notturne",num(P.nightH(t.x))+" h")}</div>`}
  function cartaT(k,nota,ore){const t=turno(k);
    if(!t)return {k:"t",h:`<button type="button" class="n-bx n-vu" data-nt="${k}">Nessun turno${ic("piu")}</button>`};
    return {k:"t",n:nota?notaDi(k):undefined,h:`<article class="n-bx${t.spento?" spento":""}" style="--c:${colT(t)}"><header><button type="button" class="n-ti" data-nt="${k}">${q(icoT(t),colT(t))}<span><b>${esc(nomeT(t))}</b><time>${lav(t)?oraT(t)+", "+num(P.hours(t.x))+" ore":P.HOL[k]&&t.t==="lib"?esc(P.HOL[k]):"Nessun turno"}</time></span></button>${lav(t)?tag(t.x):""}</header>${ore&&lav(t)?oreG(t):""}${nota?casella("t|"+k,"Nota del turno","Scrivi una nota"):""}</article>`}}
  const viso=()=>`<i class="n-el" title="${esc(P.hisName())}">${P.avHtml(P.fotoOther,P.hisName())}</i>`;
  const apreI=o=>`data-ni="${esc(o.id)}" data-mia="${o.mine?1:0}"${o.od?` data-od="${o.od}"`:""}`;
  function cartaI(o,nota){const x=o.x,c=colI(o),mia=o.mine;
    return {k:"i"+o.id+(o.od||""),ok:mia?fatto(o):undefined,n:nota&&mia?x.nota||"":undefined,
      h:`<article class="n-bx" style="--c:${c}"><header><button type="button" class="n-ti" ${apreI(o)}>${q(icoI(o),c)}<span><b><u>${esc(x.titolo)}</u></b><time>${oraI(x)}${!mia?", da "+esc(P.fn1(P.hisName())):""}</time></span></button>${!P.solo()&&(x.coppia||x.condiviso)?viso():""}${mia?`<button type="button" class="n-ck" role="checkbox" aria-checked="false" aria-label="Fatto: ${esc(x.titolo)}" data-nf="${esc(o.id)}"${o.od?` data-od="${o.od}"`:""} data-k="${x.data}">${ic("ok")}</button>`:""}</header>${nota&&mia?casella("i|"+o.id+"|"+(o.od||""),"Nota di "+x.titolo,"Scrivi cosa devi fare"):x.nota?`<p class="n-nt">${esc(x.nota)}</p>`:""}</article>`}}
  /* il partner: quando lavora e gli impegni che ti fa vedere */
  function dicePt(k){const t=turno(k,1),I=P.impOn(k).filter(o=>!o.mine&&!o.x.coppia),n=esc(P.fn1(P.hisName()));
    return [lav(t)?n+" lavora":t&&t.t==="fer"?n+" è in ferie":t&&t.t==="mal"?n+" è in malattia":t?n+" è a casa":n,
      [lav(t)?oraT(t):t&&!I.length?"Tutto il giorno":""].concat(I.map(o=>esc(o.x.titolo)+(o.x.start?" alle "+h5(o.x.start):""))).filter(Boolean).join(", ")||"Nessun turno"]}
  const cartaP=k=>{const [a,b]=dicePt(k);return {k:"p",h:`<article class="n-bx" style="--c:#FF2D55"><header><div class="n-ti">${q("ins","#FF2D55")}<span><b>${a}</b><time>${b}</time></span></div></header></article>`}};
  /* i giorni piu' avanti: una carta sola per giorno, una riga per cosa */
  function cartaG(k,I,L){const t=turno(k),n=notaDi(k);let h="";
    for(const b of L){if(b==="turno"&&t&&(lav(t)||!I.length||t.t!=="lib"||!t.vuoto))h+=`<button type="button" class="n-r${t.spento?" spento":""}" data-nt="${k}">${q(icoT(t),colT(t),1)}<span><b>${esc(nomeT(t))}</b>${lav(t)?`<time>${oraT(t)}</time>`:""}</span>${lav(t)?tag(t.x):""}</button>${n?`<p class="n-nt">${esc(n)}</p>`:""}`;
      if(b==="imp")h+=I.map(o=>`<button type="button" class="n-r${fatto(o)?" ok":""}" ${apreI(o)}>${q(icoI(o),colI(o),1)}<span><b><u>${esc(o.x.titolo)}</u></b><time>${oraI(o.x)}</time></span>${!P.solo()&&(o.x.coppia||o.x.condiviso)?viso():""}</button>${o.x.nota?`<p class="n-nt">${esc(o.x.nota)}</p>`:""}`).join("");
      if(b==="eli"&&!P.solo()){const [a,c]=dicePt(k);h+=`<div class="n-r">${q("ins","#FF2D55",1)}<span><b>${a}</b><time>${c}</time></span></div>`}}
    return {k:"g",h:h?`<article class="n-bx n-gg">${h}</article>`:`<button type="button" class="n-bx n-vu" data-npiu="${k}">Niente in programma${ic("piu")}</button>`}}
  function giornoP(k,L,A){const I=impegni(k),F=[{k:"dy",h:titoloG(k)}],vicino=dist(k)<2;
    if(vicino)for(const b of L){if(b==="turno")F.push(cartaT(k,A.note));if(b==="imp"){I.forEach(o=>F.push(cartaI(o,A.note)));if(!I.length)F.push({k:"no",h:`<button type="button" class="n-bx n-vu" data-npiu="${k}">Nessun impegno${ic("piu")}</button>`})}if(b==="eli"&&!P.solo())F.push(cartaP(k))}
    else F.push(cartaG(k,I,L));
    return {k:"g"+k,h:'<section class="n-gio"></section>',figli:F}}
  function arrivo(){const box=$("#narr");if(!box||!P.VISTA)return;const primo=!box.firstChild,A=pref().arr,L=A.ord.filter(b=>!A.off.includes(b)),F=[];
    if(P.attesa){accorda(box,[heroP()],primo);box.__att=true;return}
    let gg=false;for(const b of L){if(b==="res")F.push(heroP());else if(b==="set")F.push(setteP());
      else if(!gg&&(b!=="eli"||!P.solo())){gg=true;const G=[...Array(A.gg)].map((_,i)=>piu(oggiK(),i));
        F.push({k:"g1",h:'<div class="n-gio2"></div>',figli:G.slice(0,2).map(k=>giornoP(k,L,A))});
        if(A.gg>2)F.push({k:"g2",h:'<div class="n-gio5"></div>',figli:G.slice(2).map(k=>giornoP(k,L,A))})}}
    F.push({k:"mod",h:`<button type="button" class="n-mdw" data-na="pers">${ic("pers")}Personalizza</button>`});
    /* i dati sono appena arrivati: la schermata entra adesso, come se si aprisse ora */
    if(box.__att){box.__att=false;arrivati(box,()=>accorda(box,F,true));if(M.visto(box)){$$("textarea.n-nt",box).forEach(cresci);cascata(box.parentNode,0)}return}
    accorda(box,F,primo);nastri(box)}
  /* dal giorno toccato nella striscia si scende fino a lui */
  function vaiG(k){const e=$(`#narr .n-dy[data-gio="${k}"]`);if(!e){turnoApri(k);return}
    const sw=$("#arrpage>.iswrow"),y=e.getBoundingClientRect().top+scrollY-(sw&&sw.offsetHeight?sw.offsetHeight+22:96);
    window.scrollTo({top:Math.max(0,y),behavior:M.RED.matches?"auto":"smooth"});
    const g=e.parentNode;setTimeout(()=>$$(":scope>.n-bx",g).slice(0,4).forEach((x,i)=>M.anima(x,[{scale:"1"},{scale:"1.025",offset:.35},{scale:"1"}],"gioia",{delay:i*50})),260)}
  const turnoApri=k=>Casa.turnoApri?Casa.turnoApri(k):0;

  /* le schermate si rileggono dopo aver scritto una nota */
  function rileggi(){const p=pagina();if(!p||!P.VISTA)return;const t=p.dataset.page;if(t==="arrivo")arrivo();else if((t==="miei"||t==="impegni")&&Casa.home)Casa.home(t)}
  /* passano le ore: la frase in alto segue l'orologio */
  setInterval(()=>{if(!document.hidden&&P.VISTA&&P.tab==="arrivo"&&!window.__touching)arrivo()},60000);

  /* ================================ i tocchi ================================ */
  const trova=(id,od)=>{const b=P.impMe[id];return b?{id,mine:true,od:od||undefined,x:od?Object.assign({},b,{data:od}):b}:null};
  document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-nt],[data-no],[data-ni],[data-nf],[data-ng],[data-npiu],[data-na]");if(!b||b.closest(".mv"))return;const D=b.dataset;
    if(D.nf){const o=trova(D.nf,D.od);if(!o)return;const si=!fatto(o),c=b.closest(".n-bx,.u-r");c.classList.toggle("ok",si);b.setAttribute("aria-checked",String(si));M.batte(b,.8);M.vibra(si?[8,40,14]:6);fattoVa(o,si);return}
    if(D.ni){P.impOpen(D.ni,D.mia!=="0",null,D.od);return}
    if(D.no){M.vibra(6);Casa.oraApri(D.no);return}
    if(D.nt){turnoApri(D.nt);return}
    if(D.ng){M.vibra(4);if(b.closest("#narr"))vaiG(D.ng);else turnoApri(D.ng);return}
    if(D.npiu){P.impNuovo({data:D.npiu});return}
    const f=AZ[D.na];if(f)f(b)});
  Casa.gusti=()=>gusti();
  const AZ={pers:()=>AZ.modo(),gusti:()=>{P.usersClose();setTimeout(gusti,180)}};

  /* il + di In arrivo chiede cosa aggiungere */
  function aggiungi(){P.appenaPuoi(()=>{P.sheetOpen("n-fo n-sce",`<p class="ut">Cosa aggiungi?</p><button type="button" class="n-sc" data-v="t">${q("lavoro","var(--n-or)")}<span><b>Turni</b><small>Colori i giorni sul mese, anche tanti insieme</small></span>${ic("dx")}</button><button type="button" class="n-sc" data-v="i">${q("mese","var(--n-or)")}<span><b>Un impegno</b><small>Con l’orario e cosa devi fare</small></span>${ic("dx")}</button>`,"Cosa aggiungi",e=>{const b=e.target.closest("[data-v]");if(!b)return;P.buzz();P.sheetClose();
      if(b.dataset.v==="t")P.showTab("aggiungi");else P.impNuovo({data:oggiK()})})})}

  /* ================================ personalizza ================================ */
  const leva=(on,a,n)=>`<button type="button" class="lsw${on?" on":""}" role="switch" aria-checked="${!!on}" aria-label="${n}" ${a}><i></i></button>`;
  const scelta=(k,L,on,n)=>`<div class="isw two${L.length===3?" tre":""}" role="tablist" aria-label="${n}"><i class="iswp" aria-hidden="true"></i>${L.map(([v,t])=>`<button type="button" data-ps="${k}" data-v="${v}" aria-selected="${String(v)===String(on)}">${t}</button>`).join("")}</div>`;
  /* dal profilo: tutto quello che si puo' mettere come vuoi tu */
  function gusti(){P.appenaPuoi(()=>{const p=pref(),
    v=(k,i,c,t,s)=>`<button type="button" class="n-sc" data-v="${k}">${q(i,c)}<span><b>${t}</b><small>${s}</small></span>${ic("dx")}</button>`;
    const sh=P.sheetOpen("n-fo n-sce",`<p class="ut">Come vuoi tu</p>${v("arrivo","pers","var(--n-or)","Oggi","I riquadri: aggiungi, togli, sposta")}${window.UNO?"":v("miei","lavoro","var(--n-or)","Home dei turni","I riquadri: aggiungi, togli, sposta")+v("impegni","mese","var(--n-or)","Home degli impegni","I riquadri: aggiungi, togli, sposta")}
      <div class="ifl"><span>Colore principale</span><div class="n-tin" role="radiogroup" aria-label="Colore principale">${Tinta.L.map(c=>`<button type="button" role="radio" data-tin="${c[0]}" aria-checked="${c[0]===p.tinta}" aria-label="${c[1]}" title="${c[1]}" style="--c:${c[2]}">${ic("ok")}</button>`).join("")}</div></div>
      <div class="ifl"><span>Icona dell’app</span><div class="n-ico" role="radiogroup" aria-label="Icona dell’app">${Icona.L.map(c=>`<button type="button" role="radio" data-ico="${c[0]}" aria-checked="${c[0]===p.icona}"><span><img src="${Icona.file(c[0])}?v=106" alt="" width="64" height="64"></span>${c[1]}</button>`).join("")}</div><p class="n-icn">Sulla schermata Home cambia quando togli l’app e la rimetti dal sito. Turni e impegni restano salvati.</p></div>
      <div class="ifl"><span>L’app si apre su</span>${scelta("apre",window.UNO?[["arrivo","Oggi"],["miei","Calendario"]]:[["arrivo","Oggi"],["miei","Turni"],["impegni","Impegni"]],window.UNO&&p.apre==="impegni"?"miei":p.apre,"L’app si apre su")}</div>
      <div class="n-ord n-uno"><div class="n-o"><span>Animazione quando apri l’app</span>${leva(p.intro,'data-pl="intro"',"Animazione quando apri l’app")}</div></div>`,"Personalizza",e=>{
        const n=e.target.closest("[data-tin]");if(n){$$("[data-tin]",n.parentNode).forEach(x=>x.setAttribute("aria-checked",String(x===n)));P.buzz();Tinta.segui(n.dataset.tin);M.batte(n,.8);prefVa({tinta:n.dataset.tin});return}
        const i=e.target.closest("[data-ico]");if(i){$$("[data-ico]",i.parentNode).forEach(x=>x.setAttribute("aria-checked",String(x===i)));P.buzz();Icona.segui(i.dataset.ico);M.batte($("span",i),.9);prefVa({icona:i.dataset.ico});return}
        const s=e.target.closest("[data-ps]"),l=e.target.closest("[data-pl]"),b=e.target.closest(".n-sc");
        if(s){$$("[data-ps]",s.parentNode).forEach(x=>x.setAttribute("aria-selected",String(x===s)));P.cpPlace(sh,false);P.buzz();prefVa({apre:s.dataset.v});return}
        if(l){const on=!l.classList.contains("on");l.classList.toggle("on",on);l.setAttribute("aria-checked",String(on));P.buzz();prefVa({intro:on?1:0});return}
        if(!b)return;const t=b.dataset.v;P.buzz();P.sheetClose();if(P.tab!==t)P.showTab(t);if(t==="arrivo"){}
        else if(t==="miei"){if(P.TV!=="home")P.tvSet("home",true)}else if(P.impView!=="casa")P.ivGo("casa");setTimeout(()=>{if(P.tab===t&&!Casa.inModifica())AZ.modo()},420)});
    requestAnimationFrame(()=>P.cpPlace(sh,true))})}
  /* un elenco che si riordina trascinando la maniglia: chi fa posto ci scivola */
  function ordina(box,fatto1){let S=null;
    const righe=()=>$$(".n-o",box).filter(e=>!e.classList.contains("mv"));
    box.addEventListener("pointerdown",e=>{const m=e.target.closest(".n-man");if(!m||S)return;const r=m.closest(".n-o"),L=righe();S={r,L,i:L.indexOf(r),j:L.indexOf(r),y0:e.clientY,h:r.offsetHeight,id:e.pointerId};
      try{m.setPointerCapture(e.pointerId)}catch(_){}r.classList.add("su");M.vibra(8);e.preventDefault()});
    box.addEventListener("pointermove",e=>{if(!S||e.pointerId!==S.id)return;const dy=lim(e.clientY-S.y0,-S.i*S.h-10,(S.L.length-1-S.i)*S.h+10),j=lim(S.i+Math.round(dy/S.h),0,S.L.length-1);
      S.r.style.transform=`translateY(${dy}px) scale(1.02)`;if(j===S.j)return;S.j=j;M.vibra(4);
      S.L.forEach((x,i)=>{if(x!==S.r)x.style.transform=i>S.i&&i<=j?`translateY(${-S.h}px)`:i<S.i&&i>=j?`translateY(${S.h}px)`:""})});
    const fine=e=>{if(!S||e.pointerId!==S.id)return;const {r,L,i,j}=S;S=null;const y=r.getBoundingClientRect().top;
      L.forEach(x=>{x.style.transition="none";x.style.transform=""});r.classList.remove("su");if(i!==j)box.insertBefore(r,j>i?L[j].nextSibling:L[j]);
      const dy=y-r.getBoundingClientRect().top;box.offsetWidth;L.forEach(x=>{x.style.transition=""});M.anima(r,[{transform:`translateY(${dy}px)`},{transform:"none"}]);
      if(i!==j)fatto1(righe().map(x=>x.dataset.b))};
    box.addEventListener("pointerup",fine);box.addEventListener("pointercancel",fine)}
  /* su iPhone il foglio si tira giu' col dito: dalla maniglia no */
  document.addEventListener("touchstart",e=>{if(e.target.closest&&e.target.closest(".n-man"))e.stopPropagation()},{capture:true,passive:true});

  /* ================================ quello che serve ad app.html ================================ */
  /* salvando un impegno dal suo foglio, quello che il foglio non sa resta: le volte fatte e le note delle singole volte */
  function tieni(o,x,F){if(!x)return;const f=Array.isArray(x.fatti)?x.fatti:[],tutti=!F.od||F.tutti;let L=f;
    if(!F.od)L=f.includes(x.data)?[o.data]:[];else if(!F.tutti)L=f.includes(F.od)?[o.data]:[];else L=f.filter(k=>k>=o.data);
    if(L.length)o.fatti=L;
    if(F.od&&tutti&&x.ng){const g=Object.assign({},x.ng);delete g[F.od];for(const k in g)if(k<o.data)delete g[k];if(Object.keys(g).length)o.ng=g}}
  Object.assign(Casa,{
    /* gli attrezzi per gli altri file */
    k:{tratto,frecce,nastro,nasPag,nastri,M,P,$,$$,lim,esc,cap,IC,ic,q,iso,da,piu,oggiK,dist,dow,hm,adesso,h5,hh,num,plu,lungo,corto,nome,NUM,nImp,dateIn,turno,lav,oltre,notturno,colT,icoT,oreT,oraT,nomeT,impegni,colI,oraI,icoI,fatto,fattoVa,chiuso,prossimi,
      noteTutte,notaDi,turnoApri,noteOps,casella,tag,viso,apreI,cresci,pref,prefVa,spenteVa,accorda,arrivati,crea,cascata,dentro,inVista,pagina,cartaT,cartaI,titoloG,dice,AZ,leva,scelta,ordina,resoconto,anello,trova,GUSCI},
    avvia(p){Object.defineProperties(P,Object.getOwnPropertyDescriptors(p))},
    prima:()=>P.VISTA?pref().apre:"arrivo",
    foto,entra,arrivo,aggiungi,spente,tieni,
    /* nella barra del titolo, sul computer: Personalizza, che in modifica diventa Fatto */
    titolo(e,s){if(s.m){Casa.titoloMese(e,s);return}
      const si=!!Casa.inModifica&&Casa.inModifica(),h=s.p&&!P.attesa?`<button type="button" class="n-pers${si?" si":""}" data-na="modo">${ic(si?"ok":"pers")}<span>${si?"Fatto":"Personalizza"}</span></button>`:"";
      if(e.__h===h)return;const v=e.__h&&h&&M.visto(e);e.__h=h;if(v)M.sciogli(e.firstElementChild,()=>{e.innerHTML=h},200);else e.innerHTML=h}
  });
  return Casa})();
