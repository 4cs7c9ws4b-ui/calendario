/* Il calendario unico: turni e impegni nella stessa giornata, nella stessa settimana e nello stesso mese, con gli orari liberi in primo piano.
   E' acceso con window.UNO (vedi l'inizio di app.html); spento, l'app resta con Turni e Impegni separati.
   Prende il posto di Oggi e delle due Home; il Mese e' quello di sempre (mese.js), con dentro anche gli impegni. Insieme, Riepilogo e tutti i fogli restano quelli dell'app.
   Non ha dati suoi: turni e impegni sono gli stessi, un impegno e' di lavoro se la sua categoria e' «Lavoro».
   Di nuovo si salva solo casa.lib (fra che ore, e in che giorni, cercare gli orari liberi) e, se cambi la Home, casa.un e casa.pcun. */
window.Unico=window.UNO&&(function(){
  const Casa=window.Casa,K=Casa.k,{P,esc,cap,ic,q,da,piu,oggiK,dist,dow,num,plu,lungo,turno,lav,impegni,icoI,nomeT,apreI,fatto}=K;
  const L7=["L","M","M","G","V","S","D"],RED=matchMedia("(prefers-reduced-motion: reduce)");
  const qs=(s,r)=>(r||document).querySelector(s),qa=(s,r)=>[...(r||document).querySelectorAll(s)];
  const min=t=>{const p=t.split(":");return p[0]*60+ +p[1]},hhmm=m=>String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0");
  const ora=m=>Math.floor(m/60)+":"+String(m%60).padStart(2,"0"),corta=m=>m%60?ora(m):String(m/60);
  const dura=n=>n<60?n+" min":Math.floor(n/60)+(n<120&&!(n%60)?" ora":n%60?" h "+n%60:" ore");
  const adesso=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()},mese3=k=>P.MESI[da(k).getMonth()].slice(0,3);
  const BLU="#0A84FF",ROSA="#FF375F",GRI="#8E8E93";
  /* la categoria del lavoro: quella che si chiama cosi', anche se l'hai fatta tu */
  const diLavoro=o=>!o.x.coppia&&(o.x.cat==="lavoro"||/^lavoro$/i.test(P.catOf(o.x.cat,o.mine).nome.trim()));
  /* con i clienti (casa.pro) ci sono gli orari liberi, il lavoro e le prenotazioni; senza, resta un calendario di turni e impegni */
  const PRO=()=>K.pref().pro===true;
  const catLavoro=()=>(P.cats().find(c=>c.id==="lavoro"||/^lavoro$/i.test(c.nome.trim()))||{}).id;

  /* le categorie che hanno la precedenza (casa.prec). I turni ce l'hanno sempre; finche' non scegli, con i clienti ce l'ha il lavoro */
  const prec=()=>{const p=K.pref().prec;return Array.isArray(p)?p:PRO()?["lavoro"]:[]},eCat=c=>c==="lavoro"?catLavoro()||c:c;
  const prima=c=>prec().some(p=>eCat(p)===eCat(c)),primaO=o=>!o.x.coppia&&prima(diLavoro(o)?"lavoro":o.x.cat);
  const precN=()=>{const L=prec().map(c=>P.catOf(eCat(c)).nome);return !L.length?"Solo i turni":L.length>1?L.length+" categorie":L[0]};
  const haPrec=o=>diLavoro(o)?"Il lavoro ha la precedenza":P.catOf(o.x.cat,o.mine).nome+" ha la precedenza";

  /* ---------- le icone nuove: due toni, piene. k = il gruppo, d = il tono chiaro, t = solo linea ---------- */
  const CUO="M9.500 19.800S2.300 15.500 2.300 10.200A4 4 0 0 1 9.500 7.800a4 4 0 0 1 7.200 2.400c0 5.300-7.200 9.600-7.200 9.600z",
  PERS='<g class="d"><circle cx="16.800" cy="8.800" r="3"/><path d="M14 13.200c4.600-1 8 1.400 8 5.200a1.300 1.300 0 0 1-1.300 1.300H17c0-2.700-1-4.900-3-6.500z"/></g><circle cx="8.800" cy="7.900" r="3.900"/><path d="M1.800 18.400c0-3.200 3-5.500 7-5.500s7 2.300 7 5.500a1.400 1.400 0 0 1-1.400 1.400H3.200a1.400 1.400 0 0 1-1.400-1.400z"/>',
  LIB='<path d="M11 6.700C9 5.300 6.700 4.700 4.100 4.800A1.200 1.200 0 0 0 3 6v11.600a1.200 1.200 0 0 0 1.200 1.200c2.500-.1 4.800.4 6.800 1.700z"/><path class="d" d="M13 6.700c2-1.400 4.300-2 6.900-1.900A1.200 1.200 0 0 1 21 6v11.600a1.200 1.200 0 0 1-1.200 1.200c-2.500-.1-4.800.4-6.800 1.700z"/>',
  PIA='<path d="M5 3.600v5a3.500 3.500 0 0 0 2.400 3.300v8a1.250 1.250 0 0 0 2.500 0v-8a3.500 3.500 0 0 0 2.400-3.300v-5a.8.8 0 0 0-1.600 0V8.200H9.450V3.600a.8.8 0 0 0-1.600 0v4.600H6.600V3.600a.8.8 0 0 0-1.600 0z"/><path class="d" d="M18.300 3c-2.500.9-3.800 4-3.800 7.500 0 1.700.8 2.600 2.100 2.600h.2v6.800a1.250 1.250 0 0 0 2.500 0V3.700a.8.8 0 0 0-1-.7z"/>',
  LAV='<path class="d" d="M8.300 7.300V6A2.700 2.700 0 0 1 11 3.300h2A2.700 2.700 0 0 1 15.700 6v1.300h-2V6a.7.7 0 0 0-.7-.7h-2a.7.7 0 0 0-.7.7v1.300z"/><path d="M5.800 6.800h12.400A2.800 2.800 0 0 1 21 9.600v1.900c-2.700 1.500-5.700 2.200-9 2.200s-6.300-.7-9-2.200V9.600a2.800 2.800 0 0 1 2.800-2.800z"/><path class="d" d="M3 13.500c2.800 1.300 5.800 2 9 2s6.200-.7 9-2v3.700a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z"/>',
  SCI='<path d="M10.600 3.800c.9 5.200 2.700 7 7.900 7.900-5.200.9-7 2.700-7.900 7.900-.9-5.200-2.700-7-7.900-7.900 5.200-.9 7-2.700 7.900-7.900z"/><path class="d" d="M18.300 3c.4 2.300 1.100 3 3.200 3.300-2.100.4-2.800 1-3.200 3.300-.4-2.300-1.100-2.900-3.200-3.300 2.100-.3 2.800-1 3.200-3.300zM18.300 15.300c.3 1.900.9 2.500 2.800 2.800-1.900.3-2.500.9-2.800 2.800-.3-1.900-.9-2.500-2.800-2.800 1.900-.3 2.500-.9 2.800-2.800z"/>',
  NUO={
    lavoro:LAV,palestra:'<g transform="rotate(-35 12 12)"><rect class="d" x="9" y="10.600" width="6" height="2.800"/><rect x="5.200" y="5.800" width="4.300" height="12.400" rx="1.700"/><rect x="14.500" y="5.800" width="4.300" height="12.400" rx="1.700"/><rect class="d" x="2" y="8.500" width="2.500" height="7" rx="1.200"/><rect class="d" x="19.500" y="8.500" width="2.500" height="7" rx="1.200"/></g>',
    famiglia:'<path class="d" d="M5.300 13.300L12 7.800l6.700 5.500v4.900a2.800 2.800 0 0 1-2.800 2.800H8.100a2.800 2.800 0 0 1-2.800-2.800z"/><path d="M10.700 3.700a2 2 0 0 1 2.600 0l7.500 6.400a1.350 1.350 0 0 1-1.750 2.050L12 6.200l-7.050 5.950A1.350 1.350 0 0 1 3.200 10.100z"/><path d="M12 19s-3.300-1.900-3.300-4.300a1.800 1.800 0 0 1 3.300-1 1.800 1.800 0 0 1 3.300 1C15.300 17.100 12 19 12 19z"/>',
    coppia:'<path class="d" d="M17.300 12.800s-4.500-2.700-4.500-5.900a2.500 2.500 0 0 1 4.500-1.500 2.500 2.500 0 0 1 4.500 1.500c0 3.200-4.500 5.900-4.500 5.900z"/><path d="'+CUO+'"/>',
    amici:PERS,salute:'<path class="d" d="M12 20.800S2.700 15.300 2.700 9.100A5 5 0 0 1 12 6.300a5 5 0 0 1 9.300 2.800c0 6.200-9.300 11.700-9.300 11.700z"/><path class="t" d="M5.300 12.200h3l1.800-3.400 3 6.200 1.700-2.800h3.900"/>',
    altro:SCI,studio:LIB,viaggio:'<path class="d" d="M21.300 2.700L3.300 9.600a1 1 0 0 0 0 1.850l6.200 2.450z"/><path d="M21.300 2.700L9.900 14.300l2.700 6.400a1 1 0 0 0 1.850-.05z"/>',
    spesa:'<path class="d" d="M5.500 8h13a1.600 1.600 0 0 1 1.600 1.500l.7 8.700a2.600 2.600 0 0 1-2.600 2.800H5.800a2.600 2.600 0 0 1-2.600-2.800l.7-8.700A1.600 1.600 0 0 1 5.500 8z"/><path class="t" d="M8.500 11V6.800a3.500 3.500 0 0 1 7 0V11M9.200 15.200a3.200 3.200 0 0 0 5.600 0"/>',
    festa:'<path d="M8.500 8.200l7.300 7.300L4.900 20.700A1.200 1.200 0 0 1 3.300 19.100z"/><g class="d"><circle cx="18" cy="5" r="1.700"/><circle cx="20.300" cy="12" r="1.300"/><circle cx="9.500" cy="4" r="1.300"/></g><path class="t" d="M12.300 8c1.300-1.200.3-2.700 1.800-4.300M16 11.700c1.200-1.300 2.700-.3 4.300-1.800"/>',
    cibo:PIA,piatto:PIA,musica:'<path class="d" d="M8.600 6a1.800 1.800 0 0 1 1.450-1.750l8-1.600A1.700 1.700 0 0 1 20.100 4.300V16h-2.400V8.700L11 10.050V18H8.600z"/><circle cx="7.600" cy="17.800" r="3.400"/><circle cx="16.700" cy="15.900" r="3.400"/>',
    dente:'<path d="M11.500 6.800C10 5.300 8.300 4.700 6.900 5 4.200 5.600 3.500 8.400 4.200 11.300c.5 2.100 1.300 3.100 1.600 5.200.3 2.100.6 4.300 1.900 4.300 1.800 0 1.300-5.100 3.800-5.100s2 5.100 3.800 5.100c1.300 0 1.600-2.200 1.900-4.300.3-2.100 1.100-3.100 1.600-5.200.7-2.900 0-5.700-2.700-6.300-1.400-.3-3.100.3-4.600 1.800z"/><path class="d" d="M20 2c.3 1.800.9 2.300 2.600 2.600-1.700.3-2.300.9-2.600 2.600-.3-1.700-.9-2.300-2.600-2.600C19.100 4.300 19.700 3.800 20 2z"/>',
    torta:'<path d="M12 2c1.500 1.400 2 2.200 2 3a2 2 0 0 1-4 0c0-.8.5-1.600 2-3z"/><rect class="d" x="11" y="7.200" width="2" height="4"/><path d="M6.500 10.500h11a3 3 0 0 1 3 3v1.300c-1.400 1.300-2.800 1.300-4.250 0-1.400 1.300-2.800 1.300-4.250 0-1.400 1.300-2.800 1.300-4.250 0-1.400 1.300-2.800 1.300-4.500 0v-1.300a3 3 0 0 1 3-3z"/><path class="d" d="M3.500 17c1.600.9 3 .7 4.250-.3 1.400 1.100 2.800 1.100 4.250 0 1.400 1.100 2.800 1.100 4.250 0 1.300 1 2.700 1.200 4.250.3v1.500a2.500 2.500 0 0 1-2.500 2.500H6a2.500 2.500 0 0 1-2.500-2.500z"/>',
    auto:'<path class="d" d="M5.400 10.600l1.350-3.950A2.700 2.700 0 0 1 9.300 4.800h5.400a2.700 2.700 0 0 1 2.550 1.850l1.350 3.950zM4.500 17.500h3.200v1.700a1.600 1.600 0 0 1-3.200 0zM16.300 17.500h3.200v1.700a1.600 1.600 0 0 1-3.200 0z"/><path fill-rule="evenodd" d="M5.700 10.600h12.600A3 3 0 0 1 21.300 13.600v3a1.300 1.300 0 0 1-1.300 1.300H4a1.300 1.300 0 0 1-1.300-1.300v-3a3 3 0 0 1 3-3zM7 13a1.250 1.250 0 1 0 0 2.500A1.250 1.250 0 0 0 7 13zm10 0a1.250 1.250 0 1 0 0 2.500A1.250 1.250 0 0 0 17 13z"/>',
    libro:LIB,stella:'<path d="M12 2.900l2.700 5.500 6 .9-4.350 4.250 1 6L12 16.700l-5.350 2.850 1-6L3.300 9.300l6-.9z"/>',cuore:'<path transform="translate(2.500 -1)" d="'+CUO+'"/>',
    ins:PERS,mese:'<path class="d" d="M3 11.200h18V17a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z"/><path d="M7 2.700a1.200 1.200 0 0 1 1.200 1.200V5h7.600V3.900a1.200 1.200 0 0 1 2.400 0v1.150A3.700 3.700 0 0 1 21 8.700v1H3v-1a3.700 3.700 0 0 1 2.800-3.650V3.900A1.200 1.200 0 0 1 7 2.700z"/><rect x="6.700" y="13.400" width="4.300" height="4.300" rx="1.300"/>',
    sett:'<rect class="d" x="3.300" y="10.500" width="4.400" height="9.500" rx="1.700"/><rect x="9.800" y="4" width="4.400" height="16" rx="1.700"/><rect class="d" x="16.300" y="7.500" width="4.400" height="12.500" rx="1.700"/>',
    riep:'<rect class="d" x="3.300" y="10.500" width="4.400" height="9.500" rx="1.700"/><rect x="9.800" y="4" width="4.400" height="16" rx="1.700"/><rect class="d" x="16.300" y="7.500" width="4.400" height="12.500" rx="1.700"/>',
    lista:'<rect x="8.700" y="4" width="12.300" height="4" rx="1.700"/><rect class="d" x="8.700" y="10" width="12.300" height="4" rx="1.700"/><rect x="8.700" y="16" width="8.300" height="4" rx="1.700"/><circle cx="4.900" cy="6" r="1.900"/><circle class="d" cx="4.900" cy="12" r="1.900"/><circle cx="4.900" cy="18" r="1.900"/>',
    blocchi:'<rect x="3.500" y="3.500" width="7.500" height="9.500" rx="2.500"/><rect class="d" x="13" y="3.500" width="7.500" height="6" rx="2.500"/><rect class="d" x="3.500" y="15" width="7.500" height="5.500" rx="2.300"/><rect x="13" y="11.500" width="7.500" height="9" rx="2.500"/>',
    casa:'<path class="d" d="M5 13.200L12 7.500l7 5.700v5.300a2.500 2.500 0 0 1-2.500 2.500h-9A2.500 2.500 0 0 1 5 18.500z"/><path d="M10.700 3.700a2 2 0 0 1 2.600 0l7.500 6.400a1.350 1.350 0 0 1-1.750 2.050L12 6.200l-7.050 5.950A1.350 1.350 0 0 1 3.200 10.100z"/><path d="M10 21v-3.500a2 2 0 0 1 4 0V21z"/>',
    clk:'<circle class="d" cx="12" cy="12" r="9.300"/><path class="t" d="M12 6.800V12l3.400 2.100"/>',nota:'<path class="d" d="M14.700 6.600l3.700 3.700-9.700 9.700a2 2 0 0 1-1 .550l-3.500.700a.9.9 0 0 1-1.050-1.050l.7-3.500a2 2 0 0 1 .550-1z"/><path d="M16 5.300l1.100-1.100a2.100 2.100 0 0 1 3 0l.7.700a2.100 2.100 0 0 1 0 3L19.700 9z"/>',
    pin:'<path fill-rule="evenodd" d="M12 21.700s-7.300-5.900-7.300-11.300a7.300 7.300 0 0 1 14.600 0c0 5.400-7.300 11.300-7.300 11.300zM12 7.600a2.900 2.900 0 1 0 0 5.800 2.900 2.900 0 0 0 0-5.800z"/>',
    video:'<rect x="2.300" y="5.800" width="13" height="12.400" rx="3.600"/><path class="d" d="M16.700 10.600l3.200-2.500a1.100 1.100 0 0 1 1.800.850v6.100a1.100 1.100 0 0 1-1.800.850l-3.200-2.500z"/>',
    chat:'<path class="d" d="M10.500 9.200h8a3.200 3.200 0 0 1 3.200 3.200v3a3.200 3.200 0 0 1-2.200 3v2.300a.6.6 0 0 1-1 .420l-2.700-2.500h-3.600a3 3 0 0 1-2.900-2.200c3.600 0 5-1.600 5-4.200z"/><path d="M5.500 3.300h7a3.300 3.300 0 0 1 3.300 3.300v3.800a3.300 3.300 0 0 1-3.300 3.300H9l-3.200 3a.7.7 0 0 1-1.200-.5v-2.600a3.300 3.300 0 0 1-2.400-3.200V6.600a3.300 3.300 0 0 1 3.300-3.300z"/>',
    sole:'<circle cx="12" cy="12" r="4.700"/><g class="d"><path class="t" d="M12 2.500v1.800M12 19.700v1.800M5.300 5.300l1.200 1.200M17.500 17.500l1.200 1.200M2.500 12h1.800M19.700 12h1.800M5.300 18.700l1.200-1.200M17.500 6.500l1.200-1.200"/></g>',
    alba:'<path d="M6.300 17.500a5.700 5.700 0 0 1 11.400 0z"/><g class="d"><path class="t" d="M3 20.800h18M12 5v3M4.300 10.700l1.900 1.500M19.700 10.700l-1.900 1.500"/></g>',
    notte:'<path d="M20 14.600A8.500 8.500 0 0 1 9.400 4a8.500 8.500 0 1 0 10.600 10.600z"/><path class="d" d="M17.300 3c.4 2.300 1.100 3 3.400 3.400-2.300.4-3 1.100-3.400 3.400-.4-2.300-1.100-3-3.400-3.400 2.300-.4 3-1.100 3.400-3.400z"/>',
    ferie:'<path d="M2.800 12.300a9.200 9.200 0 0 1 18.400 0c-2-1.300-4.100-1.300-6.100 0-2-1.300-4.200-1.300-6.200 0-2-1.300-4.100-1.300-6.100 0z"/><g class="d"><path class="t" d="M12 12.500v6a2 2 0 0 0 4 0"/></g>',
    tazza:'<g class="d"><path class="t" d="M9 3v2.300M13 3v2.300M17 10.500h1.300a2.500 2.500 0 0 1 0 5H17"/></g><path d="M4.300 8.500h13.200v6a5.500 5.500 0 0 1-5.500 5.500H9.800a5.500 5.500 0 0 1-5.500-5.500z"/>'};
  for(const n in NUO){const g=`<g class="k">${NUO[n]}</g>`;K.IC[n]=g;if(P.ICO[n])P.ICO[n]=g}
  const ha=(o,r)=>r.test((o.x.titolo+" "+(o.x.nota||"")).toLowerCase());
  /* il lavoro prende l'icona da quello che fai, il resto dalla categoria */
  const icona=x=>x.tu?K.icoT(turno(x.tu)):x.lv?ha(x.o,/video|call|zoom|meet/)?"video":ha(x.o,/sopral|cantier|trasfert/)?"pin":ha(x.o,/riunion/)?"ins":ha(x.o,/consul|colloqu/)?"chat":"lavoro":ha(x.o,/spesa|regalo/)?"spesa":icoI(x.o);
  const tinta=x=>x.tu?K.colT(turno(x.tu)):x.lv?BLU:K.colI(x.o),tile=(x,p)=>q(icona(x),tinta(x),p);
  const testa=(i,c,n,r)=>`<div class="n-wh">${q(i,c,1)}<span>${n}</span>${r?`<small>${r}</small>`:""}</div>`;

  /* ---------- le voci di un giorno: {s, e} in minuti dentro quel giorno, v e w l'inizio e la fine vera (di notte passano la mezzanotte), tu (turno) oppure o (impegno), c il colore ---------- */
  function turni(k){const o=[],f=(g,ieri)=>{const t=turno(g);if(!lav(t)||!t.s||!t.e||t.spento)return;const l=P.pc(t.x),Z=P.parti(t.x),s0=min(t.s),r=ieri?1440:0;
      /* un turno spezzato sono due pezzi: in mezzo sei libero davvero */
      Z.forEach(([x,y],i)=>{let a=min(x),b=min(y);if(a<s0)a+=1440;while(b<=a)b+=1440;a-=r;b-=r;if(b<=0||a>=1440)return;
        o.push({tu:g,s:Math.max(0,a),e:Math.min(1440,b),v:a,w:b,pz:Z.length>1?i+1:0,c:GRI,cl:nomeT(t),lu:l&&l.n||""})})};f(piu(k,-1),1);f(k);return o}
  const T5=t=>P.TIME.test(t||"");
  const pezzi=(o,k)=>{const s=min(o.x.start),z=T5(o.x.end)?min(o.x.end):Math.min(1440,s+60),n=z<s;return o.x.data===k?{s,e:n?1440:Math.max(z,s+1),v:s,w:n?z+1440:Math.max(z,s+1)}:n&&z?{s:0,e:z,v:s-1440,w:z}:null};
  const oraV=m=>ora((m+1440)%1440),cortaV=m=>corta((m+1440)%1440),dalle=x=>cortaV(x.v)+" – "+cortaV(x.w);
  const voce=(o,k)=>{const p=pezzi(o,k),lv=diLavoro(o);return p&&Object.assign(p,{o,lv,pr:primaO(o),c:lv?BLU:ROSA,cl:o.x.titolo})};
  const imp=k=>impegni(piu(k,-1)).concat(impegni(k)).filter(o=>T5(o.x.start)).map(o=>voce(o,k)).filter(Boolean);
  const interi=k=>impegni(k).filter(o=>!T5(o.x.start)).map(o=>{const lv=diLavoro(o);return {o,s:-1,e:-1,lv,c:lv?BLU:ROSA,cl:o.x.titolo}});
  const inordine=L=>L.sort((a,b)=>a.s-b.s||a.e-b.e),tutto=k=>inordine(turni(k).concat(imp(k)));
  const via={},vd=t=>!via[t]&&(t!=="lb"||PRO()),tipo=x=>x.tu?"tu":x.lv?"cl":"im",mostra=k=>tutto(k).filter(x=>vd(tipo(x))),mostraI=k=>interi(k).filter(x=>vd(tipo(x)));
  const conta=k=>{const L=impegni(k),a=L.filter(diLavoro).length,b=L.length-a;return [a&&a+" di lavoro",b&&(PRO()||a?plu(b,"personale","personali"):plu(b,"impegno","impegni"))].filter(Boolean).join(", ")};
  /* il partner ti mostra anche i suoi: si vedono nella giornata, ma non occupano la tua */
  const suoi=k=>P.impOn(k).filter(o=>!o.mine&&!o.x.coppia),lui=()=>P.fn1(P.hisName());
  const nomeC=o=>{const n=P.catOf(o.x.cat,o.mine).nome;return n.toLowerCase()===o.x.titolo.trim().toLowerCase()?"":n};
  const sotto=x=>{const o=x.o;const z=x.tu&&P.solito(turno(x.tu).x);return x.tu?[x.pz?["Prima","Seconda"][x.pz-1]+" parte":z?"Di solito "+corta(min(z.start))+" – "+corta(min(z.end)):"Turno",x.lu].filter(Boolean).join(", "):[o.x.coppia&&"Con "+lui(),o.x.nota||!o.x.coppia&&nomeC(o)].filter(Boolean).join(", ")};
  const apre=x=>x.tu?`data-nt="${x.tu}"`:apreI(x.o),OFF={fer:"Ferie",mal:"Malattia",lib:"Libero"};

  /* ---------- gli orari liberi ---------- */
  function orario(){const x=P.VISTA&&P.VISTA.miei.casa&&P.VISTA.miei.casa.lib||{},n=v=>Number.isInteger(v)&&v>=0&&v<1440,a=n(x.da)?x.da:540,b=n(x.a)?x.a:1140;
    return {da:a<b?a:540,a:a<b?b:1140,gg:Array.isArray(x.gg)?x.gg.filter(g=>g>=0&&g<7):[0,1,2,3,4,5,6]}}
  /* occupano anche gli impegni delle categorie spente */
  let OCC={},O=orario();
  function occupa(){OCC={};P.impAll(true).forEach(o=>{if((o.mine||o.x.coppia)&&T5(o.x.start))[o.x.data,piu(o.x.data,1)].forEach(k=>{const p=pezzi(o,k);if(p)(OCC[k]=OCC[k]||[]).push(p)})})}
  const pronto=()=>{O=orario();occupa();const s=!PRO();if(window.__sempl!==s){window.__sempl=s;document.documentElement.classList.toggle("sempl",s);if(s)vista="tu"}};
  const fuori=k=>dist(k)<0||!O.gg.includes(dow(k));
  function liberi(k){const g=dist(k);if(fuori(k))return [];const a=g?O.da:Math.max(O.da,Math.ceil((adesso()+1)/15)*15),b=O.a,o=[],t=turno(k);let p=a;
    /* in ferie o in malattia non si cercano posti per lavorare; un turno scritto solo in ore non si sa quando e' */
    if(t&&(t.t==="fer"||t.t==="mal"))return [];
    inordine((OCC[k]||[]).concat(turni(k))).forEach(x=>{if(x.s>p&&p<b)o.push([p,Math.min(x.s,b)]);p=Math.max(p,x.e)});if(p<b)o.push([p,b]);return o.filter(x=>x[1]-x[0]>=30)}
  const oreL=k=>liberi(k).reduce((n,x)=>n+x[1]-x[0],0),breve=n=>n<60?n+"m":Math.floor(n/60)+"h"+(n%60?String(n%60).padStart(2,"0"):"");
  const assente=k=>{const t=turno(k);return t&&(t.t==="fer"||t.t==="mal")?OFF[t.t]:""};
  const eLib=k=>{const t=turno(k);return !!t&&t.t==="lib"};
  const pill=k=>{const n=oreL(k);return fuori(k)||assente(k)?'<em class="s-oh no"></em>':`<em class="s-oh${n?"":" zero"}">${n?breve(n):"pieno"}</em>`};

  /* ---------- pezzi ---------- */
  let sel=oggiK(),lun=P.weekKey(oggiK()),dur=60,quanti=4,oggi0=oggiK(),vista="tu";
  let DA=480,FIN=1200,chiesto=0;
  const sette=()=>[...Array(7)].map((_,i)=>piu(lun,i)),pc=m=>Math.max(0,Math.min(100,(m-DA)/(FIN-DA)*100)).toFixed(2)+"%",lar=(a,b)=>((Math.min(b,FIN)-Math.max(a,DA))/(FIN-DA)*100).toFixed(2)+"%";
  /* le barre vanno dalle 8 alle 20; se in settimana c'e' qualcosa prima o dopo si allungano, di quattro ore in quattro ore */
  function scala(){const L=sette().flatMap(tutto),a=Math.min(480,O.da,...L.map(x=>x.s)),b=Math.max(1200,O.a,...L.map(x=>x.e));DA=Math.floor(a/240)*240;FIN=Math.ceil(b/240)*240}
  const asse=()=>[...Array((FIN-DA)/240+1)].map((_,i)=>DA/60+i*4).map(n=>`<span>${n}</span>`).join("");
  /* nel turno c'e' scritto da che ora a che ora, se ci sta */
  const tuC=x=>x.tu&&!PRO()?"--c:"+K.colT(turno(x.tu)):"";
  const corsia=(L,lb,k)=>`<div class="s-bin" style="--q:${(24000/(FIN-DA)).toFixed(3)}%">${lb.map(([a,b])=>`<i class="lb" style="left:${pc(a)};width:${lar(a,b)}"></i>`).join("")}${L.filter(x=>x.e>DA&&x.s<FIN).map(x=>`<i class="${tipo(x)}" style="left:${pc(x.s)};width:${lar(x.s,x.e)};${tuC(x)}">${x.tu&&(x.e-x.s)/(FIN-DA)>.24?`<u>${corta(x.s)}–${corta(x.e)}</u>`:""}</i>`).join("")}${!L.length&&(assente(k)||!lb.length&&eLib(k))?`<u class="as">${assente(k)||"Libero"}</u>`:""}</div>`;
  const freccia=(a,n,t)=>`<button type="button" class="n-rb1" data-${a}="${n}" aria-label="${n<0?t+" prima":t+" dopo"}">${ic(n<0?"sx":"dx")}</button>`;
  const corto=k=>dist(k)===0?"Oggi":dist(k)===1?"Domani":cap(P.GB[da(k).getDay()])+" "+da(k).getDate();
  const dice=k=>esc([cap(lungo(k)),turni(k).filter(x=>x.tu===k).map(x=>x.cl).join(", ")||assente(k),conta(k),PRO()&&oreL(k)?dura(oreL(k))+" liberi":""].filter(Boolean).join(", "));
  /* la settimana in alto: il turno con il suo colore, e in verde quanto resta libero */
  const pillT=k=>{const t=turno(k);return `<span class="s-pl${t?t.sp?" sp":"":" no"}"${t?` style="--c:${K.colT(t)}"`:""}>${!t?"":lav(t)?t.sp?`<b>${corta(min(t.s))}</b><b>${corta(min(t.sp[1]))}</b>`:t.s?corta(min(t.s)):num(P.hours(t.x))+"h":ic(K.icoT(t))}</span>`};
  const cella=(k,T)=>`<button type="button" class="s-g${k===sel?" on":""}${dist(k)===0?" og":""}" data-sg="${k}" aria-pressed="${k===sel}" aria-label="${dice(k)}"><small>${L7[dow(k)]}</small><b>${da(k).getDate()}</b>${T?pillT(k):""}${PRO()?pill(k):punti(k)}</button>`;
  const striscia=()=>{const S=sette(),T=S.some(turno),n=PRO()?S.reduce((a,k)=>a+oreL(k),0):0,h=S.reduce((a,k)=>a+K.oreT(turno(k)),0),ni=S.reduce((a,k)=>a+impegni(k).length,0),so=PRO()?n?dura(Math.round(n/30)*30)+(n===60?" libera":" libere"):"settimana piena":[h&&num(h)+" ore",ni&&plu(ni,"impegno","impegni")].filter(Boolean).join(", ");
    return `<header class="s-te"><button type="button" class="s-me" data-me>${cap(P.MESI[da(sel).getMonth()])}${ic("dx")}</button><span>${so}</span>${sel===oggiK()?"":'<button type="button" class="n-ogg" data-so>Oggi</button>'}${freccia("ss",-1,"Settimana")}${freccia("ss",1,"Settimana")}</header><div class="s-set"><s aria-hidden="true" style="--i:${dow(sel)}"></s>${S.map(k=>cella(k,T)).join("")}</div>`};
  const tessera=(k,[a,b],g)=>`<button type="button" data-lb="${k}" data-s="${a}" aria-label="Aggiungi un impegno ${corto(k).toLowerCase()} alle ${ora(a)}, libero fino alle ${ora(b)}"><span>${g?`<small>${g}</small>`:""}<b>${ora(a)}</b><small>fino alle ${corta(b)}</small></span><i>${ic("piu")}</i></button>`;
  function postiC(k){if(dist(k)<0)return testa("clk","var(--lb)","Giorno passato");const L=liberi(k),g=dist(k),as=assente(k);let p=null;
    if(!L.length)for(let i=1;i<40&&!p;i++){const z=piu(k,i),x=liberi(z)[0];if(x)p=[z,x]}
    return testa("clk","var(--lb)",L.length?"Orari liberi":as?"Sei in "+as.toLowerCase():!O.gg.includes(dow(k))?"Fuori dai tuoi orari":g?"Giornata piena":"Per oggi non ci sono altri orari",L.length?dura(oreL(k)):"")+(L.length?`<div class="s-te2">${L.map(x=>tessera(k,x)).join("")}</div>`:p?`<div class="s-te2 uno">${tessera(p[0],p[1],"Il primo: "+corto(p[0]).toLowerCase())}</div>`:"")}
  const postiG=k=>!PRO()||dist(k)<0?"":`<section class="s-card">${postiC(k)}</section>`;
  /* la giornata in fila */
  function riga(x,k){const g=dist(k),n=adesso(),in1=x.s<0,pa=g===0&&!in1&&x.e<=n,or=g===0&&!in1&&x.s<=n&&x.e>n,o=x.o,f=o&&fatto(o),mio=o&&o.mine;
    const so=!in1&&!x.pr&&!x.tu&&tutto(k).find(w=>w.pr&&w.s<x.e&&w.e>x.s);
    return `<li class="u-r ${tipo(x)}${pa?" pa":""}${or?" ora":""}${f?" ok":""}${mio?" mio":""}" style="--c:${tinta(x)}"><button type="button" class="u-ap" ${apre(x)}><time>${in1?"<small>tutto il<br>giorno</small>":x.v<0?`<small>finisce</small><b>${ora(x.w)}</b>`:`<b>${ora(x.s)}</b><small>${oraV(x.w)}</small>`}</time><span class="bl">${tile(x,!x.lv)}<span>${or?'<small class="ad">Adesso</small>':""}<b>${esc(x.cl)}</b><small>${esc(sotto(x))}</small>${so?`<small class="att">${haPrec(so.o)}</small>`:""}</span></span></button>${mio?`<button type="button" class="n-ck" role="checkbox" aria-checked="${!!f}" aria-label="Fatto: ${esc(x.cl)}" data-nf="${esc(o.id)}"${o.od?` data-od="${o.od}"`:""} data-k="${o.x.data}">${ic("ok")}</button>`:x.tu?`<button type="button" class="u-mat" data-no="${x.tu}" aria-label="Cambia entrata e uscita: ${esc(x.cl)}" title="Cambia entrata e uscita">${ic("nota")}</button>`:""}</li>`}
  const fissa=(k,c,i,t,n,s,a)=>`<li class="u-r ${a||"tu"}" style="--c:${c}"><button type="button" class="u-ap" ${k}><time>${t}</time><span class="bl">${q(i,c,1)}<span><b>${n}</b>${s?`<small>${s}</small>`:""}</span></span></button></li>`,GG="<small>tutto il<br>giorno</small>";
  function giornataC(k){const g=dist(k),n=adesso(),t=turno(k),R=[],nota=K.notaDi(k);
    if(assente(k))R.push(fissa(`data-nt="${k}"`,K.colT(t),K.icoT(t),GG,assente(k),P.HOL[k]?esc(P.HOL[k]):""));
    /* un turno scritto solo in ore, o in un luogo spento, sta in cima */
    if(lav(t)&&(t.spento||!t.s||!t.e))R.push(fissa(`data-nt="${k}"`,K.colT(t),K.icoT(t),`<small>${esc(K.oraT(t))}</small>`,esc(nomeT(t)),t.spento?"Turno, luogo spento":"Turno"));
    interi(k).forEach(x=>R.push(riga(x,k)));let fatta=g!==0;
    tutto(k).forEach(x=>{if(!fatta&&x.e>n){fatta=true;if(x.s>n)R.push(`<li class="s-now" aria-label="Adesso sono le ${ora(n)}"><time>${ora(n)}</time><i></i></li>`)}R.push(riga(x,k))});
    suoi(k).forEach(o=>R.push(fissa(apreI(o),"var(--pt)",icoI(o),T5(o.x.start)?`<b>${ora(min(o.x.start))}</b>${T5(o.x.end)?`<small>${ora(min(o.x.end))}</small>`:""}`:GG,esc(o.x.titolo),"Impegno di "+esc(lui()),"su")));
    return `${testa("lista","var(--n-or)","Programma",conta(k))}${R.length?`<ol class="s-gi">${R.join("")}</ol>`:`<div class="u-nie">${q("tazza","var(--lb)")}<span><b>Niente in programma</b><small>${PRO()?"Aggiungi un lavoro o qualcosa per te":"Aggiungi un turno o un impegno"}</small></span></div>`}${nota?`<button type="button" class="s-nota" data-nt="${k}">${ic("nota")}<span>${esc(nota)}</span></button>`:""}<button type="button" class="s-pi" data-sn="${k}"><i>${ic("piu")}</i>Aggiungi</button>`}
  /* il segmento grigio di iOS con la pastiglia che scivola */
  const seg=(a,L,on,n)=>`<div class="s-du" role="group" aria-label="${n}" style="--n:${L.length};--k:${L.findIndex(x=>x[0]===on)}"><i class="th"></i>${L.map(([v,t])=>`<button type="button" data-${a}="${v}" aria-pressed="${v===on}">${t}</button>`).join("")}</div>`;
  const DUR=[30,60,90,120],segD=(d,n)=>seg("dur",DUR.map(v=>[v,dura(v)]),d,n);
  const scivola=(x,p)=>{const t=x&&qs(".th",x);if(!t||p==null||p<0)return;const k=+getComputedStyle(x).getPropertyValue("--k");if(p!==k)K.M.anima(t,[{transform:`translateX(${p*100}%)`},{transform:`translateX(${k*100}%)`}],"scatto",{duration:280})};
  /* quanto pesa ogni cosa nei giorni che vedi: toccandola si accende o si spegne */
  const legenda=S=>{const D=S.map(perTipo),t=n=>D.reduce((a,d)=>a+d[n],0),V=[["tu","Turni"],["cl","Lavoro"],["im",PRO()?"Personali":"Impegni"],["lb","Libere"]].map(x=>x.concat(t(x[0]))).filter(x=>PRO()||x[0]!=="lb"&&(x[0]!=="cl"||x[2])),m=V.reduce((a,x)=>a+(vd(x[0])?x[2]:0),0)||1,o=v=>v<60&&v?v+"<small>min</small>":Math.round(v/60)+"<small>h</small>";
    return `<div class="u-pes" aria-hidden="true">${V.map(([k,,v])=>`<i class="${k}" style="width:${vd(k)?(v/m*100).toFixed(1):0}%"></i>`).join("")}</div><div class="u-lg" role="group" aria-label="Cosa vedi">${V.map(([k,n,v])=>`<button type="button" data-via="${k}" aria-pressed="${vd(k)}" class="${k}"><b>${o(v)}</b><span><i></i>${n}</span></button>`).join("")}</div>`};

  /* ---------- le pagine ---------- */
  /* tutti gli orari liberi dei prossimi giorni, per la durata che serve */
  function postiT(){const R=[];let s7=0;for(let i=0;i<7;i++)s7+=oreL(piu(oggiK(),i));for(let i=0;i<45&&R.length<quanti;i++){const k=piu(oggiK(),i),L=liberi(k).filter(x=>x[1]-x[0]>=dur);if(L.length)R.push([k,L])}
    return `<section class="s-card s-ot">${testa("clk","var(--lb)","Orari liberi",s7?dura(s7)+" in 7 giorni":"")}${segD(dur,"Quanto tempo ti serve")}<div class="s-ogg">${R.map(([k,L])=>`<div><b>${corto(k)}</b><p>${L.map(([a,b])=>`<button type="button" data-lb="${k}" data-s="${a}" data-d="${dur}">${corta(a)} – ${corta(b)}</button>`).join("")}</p></div>`).join("")||"<p>Nessun orario così lungo nei prossimi giorni.</p>"}</div><div class="s-altri">${quanti<14&&R.length===quanti?'<button type="button" data-altri>Altri giorni</button>':""}<button type="button" data-orari>Cambia orari</button></div></section>`}
  function intervallo(a){const b=piu(a,6);return da(a).getDate()+(mese3(a)===mese3(b)?"":" "+mese3(a))+" – "+da(b).getDate()+" "+mese3(b)}
  /* sul computer la settimana e' una griglia con le ore, sul telefono una riga per giorno */
  function griglia(S){const T=S.flatMap(mostra),a=Math.min(8,Math.floor(O.da/60),...T.map(x=>Math.floor(x.s/60))),b=Math.max(20,Math.ceil(O.a/60),...T.map(x=>Math.ceil(x.e/60))),h=b-a>16?34:48,y=m=>(m/60-a)*h;
    const blocco=(x,k)=>`<button type="button" class="${tipo(x)}${dist(k)<0||dist(k)===0&&x.e<=adesso()?" pa":""}" ${apre(x)} style="top:${y(x.s)}px;height:${Math.max(20,y(x.e)-y(x.s)-3)}px;${tuC(x)}"><b>${esc(x.tu?x.lu||x.cl:x.cl)}</b>${x.e-x.s<60?"":`<small>${x.tu?dalle(x):cortaV(x.v)}</small>`}</button>`;
    return `<div class="s-gr" style="--h:${h}px;--n:${b-a}"><div class="s-gt"><span></span>${S.map(k=>`<button type="button" data-sd="${k}" class="${dist(k)===0?"og":""}" aria-label="${dice(k)}"><small>${P.GB[da(k).getDay()]}</small><b>${da(k).getDate()}</b></button>`).join("")}</div>${S.some(k=>mostraI(k).length||assente(k))?`<div class="s-ga"><span>tutto<br>il dì</span>${S.map(k=>`<div>${assente(k)?`<button type="button" class="as" data-nt="${k}">${assente(k)}</button>`:""}${mostraI(k).map(x=>`<button type="button" class="${tipo(x)}" ${apre(x)}>${esc(x.cl)}</button>`).join("")}</div>`).join("")}</div>`:""}<div class="s-gc"><div class="s-gh">${[...Array(b-a+1)].map((_,i)=>`<span style="top:${i*h}px">${a+i}</span>`).join("")}</div>${S.map(k=>`<div class="s-gd" data-gk="${k}">${vd("lb")?liberi(k).map(([p,z])=>`<button type="button" class="s-lb" data-lb="${k}" data-s="${p}" style="top:${y(p)}px;height:${y(z)-y(p)-3}px" aria-label="Libero dalle ${ora(p)} alle ${ora(z)}"><b>${z-p<60?"Libero":corta(p)+" – "+corta(z)}</b>${z-p<60?"":`<small>${dura(z-p)} ${z-p===60?"libera":"libere"}</small>`}</button>`).join(""):""}${mostra(k).map(x=>blocco(x,k)).join("")}${dist(k)===0?`<s style="top:${y(adesso())}px"></s>`:""}</div>`).join("")}</div></div>`}
  const PAG={oggi:()=>striscia(),
    casa(){const S=sette(),qui=lun===P.weekKey(oggiK()),t=q("sett","var(--n-or)",1);
      return `${PRO()?postiT()+(window.Clienti?Clienti.scheda():""):""}<section class="s-card s-we"><div class="n-wh s-hd">${t}<span>${qui?"Questa settimana":intervallo(lun)}</span>${qui?"":'<button type="button" class="n-ogg" data-sq>Oggi</button>'}${freccia("sw",-1,"Settimana")}${freccia("sw",1,"Settimana")}</div>${legenda(S)}${P.dk()?griglia(S):`<div class="s-rig">${S.map(k=>`<button type="button" data-sd="${k}" class="${dist(k)===0?"og":""}" aria-label="${dice(k)}"><span class="d"><small>${P.GB[da(k).getDay()]}</small><b>${da(k).getDate()}</b></span><span>${corsia(mostra(k),vd("lb")?liberi(k):[],k)}${mostraI(k).length?`<small class="s-in1 ${tipo(mostraI(k)[0])}"><i></i>${esc(mostraI(k).map(x=>x.cl).join(", "))}</small>`:""}</span>${vd("lb")?pill(k):PRO()?"<em></em>":`<em class="s-oh no">${lav(turno(k))&&!turno(k).spento?num(P.hours(turno(k).x))+" h":""}</em>`}</button>`).join("")}<div class="s-sc" aria-hidden="true">${asse()}</div></div>`}</section>`},
    /* sotto al mese, sul telefono, il giorno scelto; sul computer c'e' il pannello */
    mese(){const k=P.selected;return P.dk()?"":`${K.titoloG(k)}${postiG(k)}<section class="s-card">${giornataC(k)}</section>`},
    /* in Insieme: quello che fate in due e quello che ti mostra il partner */
    ins(){if(P.solo())return "";const V={},L=P.impAll().filter(o=>(o.x.coppia||!o.mine)&&o.x.data>=oggiK()&&!K.chiuso(o)&&!V[o.id]&&(V[o.id]=1)).slice(0,5);
      return `<section class="s-card">${testa("cuore",ROSA,"Impegni di coppia")}${L.length?`<div class="u-cop">${L.map(o=>`<button type="button" ${apreI(o)}>${q(icoI(o),o.x.coppia?ROSA:"var(--pt)",1)}<span><b>${esc(o.x.titolo)}</b><small>${corto(o.x.data)}${T5(o.x.start)?" alle "+corta(min(o.x.start)):""}${o.x.coppia?"":", di "+esc(lui())}</small></span>${ic("dx")}</button>`).join("")}</div>`:`<p class="u-cn">Una cena, un cinema, una gita: quello che aggiungi qui lo vedete tutti e due.</p>`}<button type="button" class="s-pi" data-cop><i>${ic("piu")}</i>Nuovo impegno di coppia</button></section>`}};

  /* ---------- il mese: e' quello dell'app (mese.js), qui c'e' solo cosa ci mette in piu' ---------- */
  const tipi=k=>{const L=impegni(k);return {cl:L.some(diLavoro),im:L.some(o=>!diLavoro(o))}};
  const punti=k=>{const t=tipi(k);return `<span class="u-pt">${t.cl?'<i class="cl"></i>':""}${t.im?'<i class="im"></i>':""}</span>`};
  const libera=k=>{const n=oreL(k),f=fuori(k)||assente(k);return `<span class="n-pl u-ol${f?" no":n?"":" zero"}">${f?"":n?breve(n):"pieno"}</span><span class="u-pt"></span>`};
  const legM=G=>{const T=G.map(tipi);return [["cl","Lavoro"],["im",PRO()?"Personale":"Impegno"]].filter(([n])=>T.some(t=>t[n])).concat(PRO()&&P.dk()&&G.some(oreL)?[["lb","Ore libere"]]:[])};
  const diceM=k=>PRO()&&oreL(k)?", "+dura(oreL(k))+" liberi":"";
  /* sul computer la casella e' grande: il turno, gli impegni con l'ora, e quanto resta libero */
  function casella(k,a,nu,ev,L){const n=oreL(k),f=P.HOL[k],t=turno(k),fu=fuori(k)||assente(k),I=L.slice(0,L.length>4?3:4),chi=o=>`data-id="${esc(o.id)}"${o.od?` data-od="${o.od}"`:""}${o.mine?' data-pr="i"':""}`,l=t&&lav(t)&&P.pc(t.x);
    const T=!L.length?ev:!t||t.vuoto?"":`<div class="n-ev t u-1${t.sp?" sp":""}${t.spento?" spento":""}" style="--c:${K.colT(t)}" data-pr="t">${ic(K.icoT(t))}<b>${lav(t)?t.s&&t.e?P.parti(t.x).map(([a,b])=>corta(min(a))+"–"+corta(min(b))).join(" "):num(P.hours(t.x))+" h":OFF[t.t]}</b>${l?`<span>${esc(l.n)}</span>`:""}</div>`;
    const c=vista==="lb"?fu?"":liberi(k).map(([x,y])=>`<div class="n-ev u-1 lb"><b>${corta(x)}–${corta(y)}</b><span>${breve(y-x)}</span></div>`).join("")||'<small class="u-alt">Pieno</small>'
      :T+I.map(o=>`<div class="n-ev i u-1 ${o.mine||o.x.coppia?diLavoro(o)?"cl":"im":"pt"}${fatto(o)?" ok":""}" ${chi(o)}>${T5(o.x.start)?`<b>${corta(min(o.x.start))}</b>`:""}<span>${esc(o.x.titolo)}</span></div>`).join("")+(L.length>I.length?`<small class="u-alt">+${L.length-I.length}</small>`:"");
    return `<div class="n-d gr u-d" role="button" tabindex="0" ${a}><div class="n-ci">${nu}${f?`<small>${esc(f)}</small>`:""}<span class="n-oh">${PRO()&&!fu&&n&&vista==="tu"?`<em>${breve(n)}</em>`:""}</span></div><div class="n-evs n1">${c}</div><i class="n-pi">${ic("piu")}</i></div>`}
  /* in cima al pannello del computer: il giorno scelto */
  const pannello=k=>`<div class="s-pag u-pan">${postiG(k)}<section class="s-card">${giornataC(k)}</section></div>`;

  /* ---------- la Home: i riquadri (il motore e' quello di riquadri.js, qui c'e' solo cosa mostrano) ---------- */
  const unione=L=>{let n=0,f=-1;inordine(L.slice()).forEach(x=>{const a=Math.max(x.s,f);if(x.e>a){n+=x.e-a;f=x.e}});return n};
  const perTipo=k=>{const T=tutto(k),d=t=>unione(T.filter(x=>tipo(x)===t));return {tu:d("tu"),cl:d("cl"),im:d("im"),lb:oreL(k),lav:unione(T.filter(x=>tipo(x)!=="im")),n:t=>T.filter(x=>tipo(x)===t).length}};
  const durC=m=>m<60?m+" min":Math.floor(m/60)+" h"+(m%60?" "+m%60:"");
  const cifra=m=>{const h=Math.floor(m/60),r=m%60;return h||!r?`${h}<small>h${r?" "+r:""}</small>`:`${r}<small>min</small>`};
  const giornoN=k=>Math.abs(dist(k))<2?["Ieri","Oggi","Domani"][dist(k)+1]:cap(P.GIORNI[da(k).getDay()]);
  const titolo=k=>`<h3 class="u-t"><b>${giornoN(k)}</b> ${Math.abs(dist(k))<2?lungo(k):da(k).getDate()+" "+P.MESI[da(k).getMonth()]}${P.HOL[k]?`<em>${esc(P.HOL[k])}</em>`:""}</h3>`;
  /* le 24 ore in tondo, mezzogiorno in alto; il lavoro sta sopra a tutto */
  function quadrante(k){const T=tutto(k),ord={tu:0,im:1,cl:2},A=(PRO()?liberi(k):[]).map(([s,e])=>({s,e,t:"lb"})).concat(T.slice().sort((a,b)=>ord[tipo(a)]-ord[tipo(b)]).map(x=>({s:x.s,e:x.e,t:tipo(x),c:tuC(x)})));
    const arco=(a,i)=>{const l=(a.e-a.s)/14.4,g=Math.min(.7,l*.15);return `<circle class="${a.t}" cx="60" cy="60" r="51" pathLength="100" style="--i:${i};${a.c||""}" stroke-dasharray="${(l-g).toFixed(2)} 100" transform="rotate(${(a.s/4+90).toFixed(2)} 60 60)"/>`};
    const n=adesso()/4,as=assente(k),t=turno(k);return `<div class="u-qu"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="bi" cx="60" cy="60" r="51"/>${A.map(arco).join("")}${dist(k)===0?`<g transform="rotate(${n.toFixed(1)} 60 60)"><circle class="ad" cx="60" cy="111" r="5.500"/></g>`:""}</svg><div>${as?`<b class="as">${as}</b>`:!PRO()?lav(t)&&!t.spento?`<div class="n-big">${cifra(Math.round(P.hours(t.x)*60))}</div><small>di turno</small>`:T.length?`<div class="n-big">${cifra(perTipo(k).im+perTipo(k).cl)}</div><small>di impegni</small>`:`<b class="as">${t?"Libero":"Niente"}</b>`:fuori(k)?`<div class="n-big">${cifra(perTipo(k).lav||(lav(t)&&!t.spento?Math.round(P.hours(t.x)*60):0))}</div><small>di lavoro</small>`:`<div class="n-big">${oreL(k)?cifra(oreL(k)):"0<small>h</small>"}</div><small>libere</small>`}</div></div>`}
  function riepG(k){const D=perTipo(k),T=turni(k),t=turno(k),F=impegni(k).filter(o=>o.mine),f=F.filter(fatto).length,r=(c,i,n,v,s)=>`<li>${q(i,c,1)}<span>${n}<small>${s}</small></span><b>${v}</b></li>`,R=[];
    /* il giorno dopo una notte si vede fino a che ora hai lavorato */
    T.forEach(x=>{const z=turno(x.tu);if(x.pz===2&&x.v>=0)return;R.push(r(K.colT(z),K.icoT(z),x.v<0?"Smonto":"Turno",x.v<0?durC(x.e):num(P.hours(z.x))+" h",x.v<0?"Fino alle "+corta(x.w):x.pz?P.parti(z.x).map(([a,b])=>corta(min(a))+"–"+corta(min(b))).join(", "):dalle(x)))});
    if(T.some(x=>x.tu===k));else if(assente(k))R.push(r(K.colT(t),K.icoT(t),assente(k),"","Tutto il giorno"));
    else if(lav(t))R.push(r(K.colT(t),K.icoT(t),"Turno",num(P.hours(t.x))+" h",t.spento?"Luogo spento":"Senza orario"));
    if(D.n("cl"))R.push(r(BLU,"lavoro","Lavoro",durC(D.cl),plu(D.n("cl"),"impegno","impegni")));
    if(D.n("im"))R.push(r(ROSA,"cuore",PRO()?"Personale":"Impegni",durC(D.im),PRO()?plu(D.n("im"),"impegno","impegni"):"Le tue cose"));
    if(!R.length)R.push(`<li class="vu">${q("tazza","var(--lb)",1)}<span>${interi(k).length?plu(interi(k).length,"impegno","impegni"):"Niente in programma"}<small>${interi(k).length?"Senza orario":"La giornata è tua"}</small></span></li>`);
    return `<ul class="u-ri">${R.join("")}</ul>${F.length?`<p class="u-fa"><i><s style="width:${f/F.length*100}%"></s></i><span>${f} di ${F.length} fatti</span></p>`:""}`}
  /* cosa stai facendo adesso, con le cifre grandi dell'app. Se due cose si sovrappongono, il lavoro viene prima */
  const cifre=m=>`${Math.floor(m/60)}<sup>${String(m%60).padStart(2,"0")}</sup>`;
  const diCosa=k=>{const n=adesso(),L=tutto(k),o1=dist(k)===0?L.filter(x=>x.s<=n&&x.e>n):[];return o1.find(x=>x.lv)||o1.find(x=>!x.tu)||o1[0]};
  const riparte=k=>{for(let i=1;i<30;i++){const z=piu(k,i),x=tutto(z).find(x=>x.tu===z||x.lv);if(x)return [z,x.pz?K.oraT(turno(z)):dalle(x)];const t=turno(z);if(lav(t)&&!t.spento)return [z,K.oraT(t)]}return null};
  function eroeH(k){const n=adesso(),oggi=dist(k)===0,L=tutto(k),ora1=diCosa(k),poi=L.filter(x=>oggi?x.s>n:!x.tu||x.tu===k).sort((a,b)=>a.s-b.s||!!b.lv-!!a.lv)[0],x=ora1||poi,t=turno(k);
    const pie=(a,b,p)=>`<div class="u-pie"><p><span>${a}</span><b>${b}</b></p>${p==null?"":`<div><i style="width:${p}%"></i></div>`}</div>`,capo=(a,b)=>`<p class="u-ch"><b>${a}</b><span>${b}</span></p>`;
    if(!x){const l=lav(t)&&!t.spento,z=riparte(k);return capo(l?esc(nomeT(t)):oggi&&L.length?"Per oggi":giornoN(k),l&&P.pc(t.x)?esc(P.pc(t.x).n):"")+`<p class="u-gr1">${assente(k)||(l?esc(K.oraT(t)):oggi&&L.length?"Hai finito":"Libero")}</p>`+(z&&dist(k)>=0?pie("Si riparte "+corto(z[0]).toLowerCase(),z[1]):"")}
    const y=ora1?poi:L.filter(z=>z.s>x.s)[0],d=x.tu?x.pz===2&&!ora1&&oggi?"Sei in pausa":x.lu:x.o.x.coppia?"Con "+lui():x.lv?x.o.x.nota||"Lavoro":nomeC(x.o);
    return capo(ic(icona(x))+esc(x.cl),esc(d))+`<p class="u-ore" aria-label="Dalle ${oraV(x.v)} alle ${oraV(x.w)}"><b>${cifre((x.v+1440)%1440)}</b><i></i><b>${cifre(x.w%1440)}</b></p>`+pie(ora1?"Finisci fra "+dura(x.w-n):oggi?(x.pz===2?"Riprendi fra ":"Inizi fra ")+dura(x.s-n):y?"Dopo":"Nient’altro",y?`${ora1?"Poi ":""}${y.pz===2?ora1?"riprendi":"Riprendi":esc(y.cl)} alle ${corta(y.s)}`:ora1?"Poi hai finito":"",ora1?Math.round((n-x.v)/(x.w-x.v)*100):null)}
  /* la settimana a colonne: quanto lavori, quanto e' tuo, quanto resta libero */
  function colonne(){const S=[...Array(7)].map((_,i)=>piu(P.weekKey(sel),i)),D=S.map(perTipo),pr=PRO(),m=Math.max(480,...D.map(d=>d.lav+d.im+(pr?d.lb:0))),mi=D.reduce((a,d)=>a+d.im,0),lv=D.reduce((a,d)=>a+d.lav,0),lb=D.reduce((a,d)=>a+d.lb,0),h=v=>(v/m*100).toFixed(1)+"%";
    return `<div class="u-du"><div><div class="n-big">${cifra(lv)}</div><small><i class="${pr?"cl":"tu"}"></i>di lavoro</small></div>${pr?`<div><div class="n-big">${cifra(lb)}</div><small><i class="lb"></i>ancora libere</small></div>`:`<div><div class="n-big">${cifra(mi)}</div><small><i class="im"></i>di impegni</small></div>`}</div><div class="u-co">${S.map((k,i)=>{const d=D[i];return `<button type="button" data-sg="${k}" class="${dist(k)===0?"og":""}${k===sel?" on":""}" aria-label="${dice(k)}"><span style="--i:${i}">${[["lb",pr?d.lb:0],["im",d.im],["cl",d.lav-d.tu>0?d.lav-d.tu:0],["tu",d.tu]].filter(x=>x[1]).map(([t,v])=>`<i class="${t}" style="height:${h(v)};${t==="tu"&&!pr?"--c:"+K.colT(turno(k)):""}"></i>`).join("")}</span><small>${L7[i]}</small></button>`}).join("")}</div>`}
  const prossimo=lv=>{const n=adesso();for(let i=0;i<60;i++){const k=piu(oggiK(),i),x=imp(k).filter(x=>x.o.x.data===k&&!!x.lv===lv&&(i||x.s>n)&&!fatto(x.o)).sort((a,b)=>a.s-b.s)[0];if(x)return [k,x]}return null};
  const prossimoT=()=>{const n=adesso();for(let i=0;i<60;i++){const k=piu(oggiK(),i),t=turno(k);if(lav(t)&&!t.spento&&(i||!t.s||min(t.s)>n))return [k,t]}return null};
  const card1=(lv,n,c)=>{const p=prossimo(lv),t=lv&&!p&&prossimoT();if(t)return testa(K.icoT(t[1]),K.colT(t[1]),"Prossimo turno")+`<div class="n-big pic">${corto(t[0])}</div><p class="n-so">${t[1].sp?K.oraT(t[1]):t[1].s?corta(min(t[1].s))+" – "+corta(min(t[1].e)):num(P.hours(t[1].x))+" ore"}</p>`;return testa(p?icona(p[1]):lv?"lavoro":"cuore",p?tinta(p[1]):c,n)+(p?`<div class="n-big pic">${esc(p[1].cl)}</div><p class="n-so">${corto(p[0])} alle ${corta(p[1].s)}</p>`:'<p class="n-so" style="margin-top:auto">Niente in programma</p>')};
  function meseMini(){const p=oggiK().slice(0,7)+"-01",r=new Date(+p.slice(0,4),+p.slice(5,7),0).getDate();return testa("mese","var(--n-or)",cap(P.MESI[+p.slice(5,7)-1]))+`<div class="u-mm">${L7.map(x=>`<small>${x}</small>`).join("")}${"<span></span>".repeat(dow(p))}${[...Array(r)].map((_,i)=>{const k=piu(p,i),t=turno(k);return `<button type="button" data-sg="${k}" class="${dist(k)===0?"og":""}${k===sel?" on":""}${t?"":" no"}"${t?` style="--c:${K.colT(t)}"`:""} aria-label="${dice(k)}"><b>${i+1}</b>${punti(k)}</button>`}).join("")}</div>`}
  const altMese=()=>{const p=oggiK().slice(0,7)+"-01";return 92+Math.ceil((dow(p)+new Date(+p.slice(0,4),+p.slice(5,7),0).getDate())/7)*42};
  const vaiCal=()=>{P.tvSet("home");P.showTab("miei")},vaiMese=()=>{P.giorno(sel);P.renderAll();P.tvSet("month");P.showTab("miei")};
  (function(){const W=Casa.riq.W,U=W.un,m=(h,s)=>`<div class="u-m${s?" pic":""}">${h}</div>`,og=W.og,im=W.im;Object.assign(U,{
    gio:{n:"La giornata",i:"sole",c:"var(--n-or)",z:["m"],mis:1,gg:1,a:()=>214,h:()=>m(titolo(sel)+`<div class="u-gi">${quadrante(sel)}<div>${riepG(sel)}</div></div>`)},
    ora:{n:"Adesso",i:"clk",c:"var(--n-or)",z:["m"],cl:"u-ora",mis:1,gg:1,a:()=>178,h:()=>m(eroeH(sel)),va(){const n=adesso(),x=diCosa(sel)||tutto(sel).find(x=>dist(sel)?true:x.s>n);if(x)x.tu?K.turnoApri(x.tu):P.impOpen(x.o.id,x.o.mine,null,x.o.od);else if(turno(sel))K.turnoApri(sel)}},
    lib:{pro:1,n:"Orari liberi",i:"clk",c:"var(--lb)",z:["m","s"],mis:1,gg:1,a:()=>140,h:z=>m(z==="s"?testa("clk","var(--lb)","Libere")+`<div class="n-big">${oreL(sel)?cifra(oreL(sel)):"0<small>h</small>"}</div><p class="n-so">${liberi(sel)[0]?"Dalle "+corta(liberi(sel)[0][0]):"Giornata piena"}</p>`:postiC(sel),z==="s")},
    fil:{n:"Programma",i:"lista",c:"var(--n-or)",z:["m"],mis:1,gg:1,a:()=>420,h:()=>m(giornataC(sel))},
    due:Object.assign({},og.due,{n:()=>"Tu e "+lui(),i:"ins",due:1,mis:1,h:()=>m(testa("ins","var(--pt)","Tu e "+esc(lui()),dist(sel)===0?"":corto(sel))+`<div class="u-li">${Casa.og.giornata(sel)}</div>`),va:()=>P.showTab("insieme")}),
    set:{n:"La settimana",i:"sett",c:"var(--n-or)",z:["m"],mis:1,gg:1,a:()=>250,h:()=>m(testa("sett","var(--n-or)","La settimana",intervallo(P.weekKey(sel)))+colonne()),va:vaiCal},
    pla:{n:"Prossimo lavoro",i:"lavoro",c:BLU,z:["s"],h:()=>card1(true,"Lavoro",BLU),va(){const p=prossimo(true)||prossimoT();if(p)scegli(p[0],1);else aggiungi(oggiK())}},
    per:{n:"Prossimo personale",i:"cuore",c:ROSA,z:["s"],h:()=>card1(false,"Per te",ROSA),va(){const p=prossimo(false);if(p)scegli(p[0],1);else aggiungi(oggiK())}},
    ore:{n:"Ore della settimana",i:"clk",c:BLU,z:["s"],h(){const S=[...Array(7)].map((_,i)=>piu(P.weekKey(oggiK()),i)),n=adesso(),t=S.reduce((a,k)=>a+perTipo(k).lav,0),f=S.reduce((a,k)=>a+(dist(k)<0?perTipo(k).lav:dist(k)?0:unione(tutto(k).filter(x=>tipo(x)!=="im"&&x.s<n).map(x=>({s:x.s,e:Math.min(x.e,n)})))),0);
      return testa("clk",BLU,"Ore fatte")+`<div class="n-big">${Math.floor(f/60)}<small>h${f%60?" "+f%60:""} di ${Math.round(t/60)}</small></div><div class="u-pr"><i style="width:${t?Math.round(f/t*100):0}%"></i></div>`},va:vaiCal},
    mes:{n:"Il mese",i:"mese",c:"var(--n-or)",z:["m"],mis:1,gg:1,a:altMese,h:()=>m(meseMini()),va:vaiMese},
    pgg:Object.assign(Object.create(Object.getPrototypeOf(og.gio)),{n:og.gio.n,i:"sett",c:og.gio.c,z:["m","l"],mis:1,a:og.gio.a,h:z=>m(og.gio.h(z)),va:vaiCal}),
    dmn:{n:"Domani",i:"arr",c:"var(--n-or)",z:["m"],gg:1,a:()=>58,h:()=>{const k=piu(sel,1),t=turno(k),L=impegni(k).length;return `<div class="o-dm" style="--c:${t?K.colT(t):"var(--n-mut)"}"><i></i><span>${dist(k)===1?"Domani":corto(k)}</span><b>${!t?L?plu(L,"impegno","impegni"):"Niente":lav(t)?K.oraT(t):OFF[t.t]}</b>${ic("dx")}</div>`},va:()=>scegli(piu(sel,1))},
    orm:og.ore,rip:og.lib,cat:Object.assign({},im.cat,{i:"blocchi"}),fat:im.fat,con:im.con,cop:im.cop,ngg:og.ngg,app:im.app,not:og.not,fest:og.fest,dome:og.dome,fer:og.fer,mal:og.mal,luo:og.luo,res:Object.assign({},og.res,{mis:1,h:()=>m(og.res.h())})});
    for(const k in U)if(!U[k])delete U[k];
    /* i riquadri di prima parlano con il giorno scelto qui */
    Object.assign(Casa.og,{sel:()=>sel,vai:k=>scegli(k)});
    const h0=Casa.home;Casa.home=t=>{if(t==="arrivo"&&!P.attesa&&P.VISTA)pronto();h0(t)};
  })();
  /* la Home entra una volta sola: la striscia sale, gli anelli e le colonne si riempiono */
  Casa.ogEntra=d=>{const M=K.M,n=qs("#nun");if(RED.matches||!M.visto(BOX.oggi))return;qa(".s-str .s-g").forEach((e,i)=>M.anima(e,[{opacity:0,transform:"translateY(14px)"},{opacity:1,transform:"none"}],"morbida",{delay:d+i*40}));
    n.style.setProperty("--d",d+260+"ms");n.classList.add("fresco");setTimeout(()=>n.classList.remove("fresco"),d+2200)};

  /* ---------- montaggio ---------- */
  const BOX={};for(const [id,pg] of [["oggi","arrivo"],["casa","miei"],["mese","miei"],["ins","insieme"]]){const b=BOX[id]=document.createElement("div");b.className="s-pag s-"+id;b.id="su-"+id;if(id==="oggi")b.innerHTML=`<section class="s-str"></section><div id="nun" class="n-home"></div><button type="button" class="n-mdw" data-na="modo">${ic("pers")}Personalizza</button>`;if(id==="ins")qs("#dayBoth").after(b);else qs(`.page[data-page="${pg}"]`).append(b)}
  /* sopra al mese: dove lavori e le categorie in una riga sola, da accendere e spegnere; dentro, cosa mostra */
  const CAL=qs('.n-cal[data-cal="tu"]'),chip=K.crea('<div class="u-chip"></div>'),cosa=K.crea('<div class="u-cosa"></div>');qs("#lgbar").before(chip);chip.append(qs("#lgbar"),qs("#ncat"));qs(".n-gl",CAL).before(cosa);K.blocca(BOX.mese);
  const segV=()=>{cosa.innerHTML=seg("vista",[["tu","Turni e impegni"],["lb","Ore libere"]],vista,"Cosa mostra il mese")};segV();
  const scrivi1=(b,h)=>{if(b.__h!==h){b.__h=h;b.innerHTML=h;return true}};
  function pagina(t){const L={arrivo:["oggi"],miei:["casa","mese"],insieme:["ins"]}[t];if(!L)return;
    const g=oggiK();if(g!==oggi0){if(sel===oggi0)scegli0(g);oggi0=g}
    if(P.attesa){if(t==="arrivo"){scrivi1(qs(".s-str",BOX.oggi),'<div class="u-sk"></div>');Casa.home("arrivo")}else if(t==="miei")scrivi1(BOX.casa,`<section class="s-card"><p class="u-cn">${P.NOK?"I dati non sono disponibili. Riapri la pagina tra poco.":"Sto leggendo turni e impegni…"}</p></section>`),scrivi1(BOX.mese,"");return}
    if(!chiesto&&K.pref().pro===undefined){chiesto=1;let n=0;/* prima la guida, o le novita' (tutorial.js dice quando ha finito), poi la domanda */const f=()=>{if(K.pref().pro!==undefined||qs("#udm"))return;if(qs("#sto,#gui,#ish,#intro,#co,#nape")||!window.__guidaOk&&++n<50)setTimeout(f,400);else domanda()};f()}
    pronto();scala();if(window.Clienti)Clienti.segui();if(t==="arrivo"){scrivi1(qs(".s-str",BOX.oggi),striscia());Casa.home("arrivo");return}
    if(t==="miei"&&Casa.categorie)Casa.categorie();for(const id of L)scrivi1(BOX[id],PAG[id]())}
  const disegna=()=>pagina(P.tab),rifai=()=>P.renderAll();
  const muovi=(sl,dir)=>{if(RED.matches)return;qa(sl).forEach((e,i)=>e.offsetParent&&e.animate([{opacity:0,transform:dir?`translateX(${dir*26}px)`:"translateY(14px)"},{opacity:1,transform:"none"}],{duration:420,delay:i*45,easing:"cubic-bezier(.22,1,.36,1)",fill:"backwards"}))};
  function scegli0(k){sel=k;lun=P.weekKey(k)}
  /* il giorno cambia: la capsula bianca scivola, i riquadri del giorno si riscrivono. su: si torna in cima, dove si vede */
  function scegli(k,su){const p=dow(sel),w=lun;scegli0(k);disegna();const s=qs(".s-set>s",BOX.oggi);if(s&&w===lun&&p!==dow(k))K.M.anima(s,[{transform:`translateX(${p*100}%)`},{transform:`translateX(${dow(k)*100}%)`}],"scatto",{duration:320});
    if(su&&scrollY>60)scrollTo({top:0,behavior:RED.matches?"auto":"smooth"})}
  function sett(n){if(P.tab==="arrivo"){scegli(piu(sel,7*n));muovi(".s-str .s-set",n)}else{lun=piu(lun,7*n);disegna();muovi(".s-rig,.s-gc",n)}}
  /* il giorno scelto nel mese: le schede sotto entrano dal lato da cui arrivi */
  let kM="";function giorno(){if(P.attesa||P.dk())return;const k=P.selected,d=kM&&k!==kM?k>kM?1:-1:0;pronto();if(scrivi1(BOX.mese,PAG.mese())&&d&&K.M.visto(BOX.mese))muovi("#su-mese>*",d);kM=k}
  const giorno0=Casa.giorno;Casa.giorno=c=>{if(c==="tu"&&!P.dk())giorno();else giorno0(c)};
  const mese=()=>{pronto();segV()};

  /* ---------- fogli ---------- */
  const nuovo=(k,s,d,cat)=>P.impNuovo({data:k,start:s!=null?hhmm(s):undefined,end:s!=null?hhmm(Math.min(1439,s+(d||60))):undefined,cat});
  const primi=(d,n)=>{const R=[];for(let i=0;i<30&&R.length<n;i++){const k=piu(oggiK(),i),x=liberi(k).find(x=>x[1]-x[0]>=d);if(x)R.push([k,x[0]])}return R};
  const entra=sl=>qa(sl).forEach((e,i)=>K.M.sale(e,i,16));
  /* il lavoro sta in cima ed e' un'altra cosa: ha il suo foglio e la precedenza. Il resto sono categorie, da toccare e via */
  /* se il posto libero e' piu' corto di un'ora, l'impegno ci sta dentro */
  const quanto=(k,s,d)=>{const x=!d&&s!=null&&liberi(k).find(x=>s>=x[0]&&s<x[1]);return x&&x[1]-s<60?30:d};
  function aggiungi(k,s,d0){P.appenaPuoi(()=>{pronto();d0=quanto(k,s,d0);const pro=PRO(),lvP=pro&&prima("lavoro"),pr=s!=null||!pro?[]:primi(60,3);
    const cat=c=>`<button type="button" data-v="c" data-c="${esc(c.id)}">${q(P.catIc(c)==="altro"&&c.id!=="altro"?"stella":P.catIc(c),c.col)}${prima(c.id)?`<em class="u-pri">${ic("stella")}</em>`:""}<span>${esc(c.nome)}</span></button>`;
    P.sheetOpen("n-fo u-agg",`<p class="ut">${s!=null?corto(k)+" alle "+ora(s):"Cosa aggiungi?"}</p>${pro?`<div class="u-lav"><button type="button" data-v="l"><i>${ic("lavoro")}</i><span><b>Lavoro</b><small>Cliente, riunione, sopralluogo</small></span>${lvP?"<em>Precedenza</em>":""}</button>${pr.length?`<p>I primi posti liberi</p><div>${pr.map(([g,a])=>`<button type="button" data-v="p" data-k="${g}" data-s="${a}"><small>${corto(g)}</small><b>${ora(a)}</b></button>`).join("")}</div>`:""}</div>`
        :`<div class="u-lav tur"><button type="button" data-v="t"><i>${ic("sole")}</i><span><b>Turni</b><small>Li colori sul mese, anche tanti insieme</small></span>${ic("dx")}</button></div>`}
      ${pro&&window.Clienti?`<button type="button" class="n-sc" data-v="i">${q("chat","#34C759")}<span><b>Invia orari a un cliente</b><small>Sceglie lui, tu confermi</small></span>${ic("dx")}</button>`:""}
      <div class="u-gru"><p class="u-cap">${pro?"Per te":"Un impegno"}</p><div class="u-gr">${P.cats().filter(c=>c.id!==catLavoro()).slice(0,11).map(cat).join("")}<button type="button" data-v="n"><i class="n-q nuo">${ic("piu")}</i><span>Nuova</span></button></div></div>
      ${pro?`<button type="button" class="n-sc" data-v="t">${q("sole","var(--n-or)")}<span><b>Turni</b><small>Colori i giorni sul mese, anche tanti insieme</small></span>${ic("dx")}</button>`:""}`,"Cosa aggiungi",e=>{const b=e.target.closest("[data-v]");if(!b)return;P.buzz();const D=b.dataset;P.sheetClose(true);
        if(D.v==="t")P.showTab("aggiungi");else if(D.v==="n")P.catsOpen();else if(D.v==="i")Clienti.invia();else if(D.v==="c")prima(D.c)?lavoro(k,s,d0,D.c):nuovo(k,s,d0,D.c);else if(D.v==="p")lavoro(D.k,+D.s);else lavoro(k,s,d0)});entra("#ish .u-lav,#ish .u-gr>button,#ish>.n-sc")})}

  /* ---------- chi ha la precedenza ---------- */
  /* se due cose cadono alla stessa ora, chi e' acceso resta dov'e' e l'altra cede il posto */
  function precedenze(){P.appenaPuoi(()=>{let L=prec().map(eCat).filter(c=>P.cats().some(x=>x.id===c));const C=P.cats(),nom=c=>(C.find(x=>x.id===c)||{}).nome;
    const es=()=>{const a=L[0]&&C.find(x=>x.id===L[0]),z=C.find(x=>!L.includes(x.id)&&x.id!=="coppia"&&x.id!=="altro"),A=a||{nome:"Turno",col:"var(--n-or)",sole:1};if(!z)return '<p class="u-cn">Hanno tutte la precedenza: se due si accavallano restano dove sono, e te lo dico.</p>';
      return `<div class="u-es"><span class="su" style="--c:${A.col}">${q(A.sole?"sole":P.catIc(A),A.col,1)}<b>${esc(A.nome)}</b><small>17 – 18</small></span><span class="gi" style="--c:${z.col}">${q(P.catIc(z)==="altro"?"stella":P.catIc(z),z.col,1)}<b>${esc(z.nome)}</b><small><s>17</s> 18 – 19</small></span></div>`};
    const riga=c=>{const on=L.includes(c.id);return `<div class="u-f" data-r="${esc(c.id)}">${q(P.catIc(c)==="altro"&&c.id!=="altro"?"stella":P.catIc(c),c.col,1)}<span>${esc(c.nome)}</span><button type="button" class="lsw${on?" on":""}" role="switch" aria-checked="${on}" aria-label="${esc(c.nome)} ha la precedenza" data-c="${esc(c.id)}"><i></i></button></div>`};
    const sh=P.sheetOpen("n-fo u-prc",`<p class="ut">Chi ha la precedenza?</p><p class="u-in">Se due cose cadono alla stessa ora, quelle accese restano. Le altre ti propongo di spostarle.</p><div class="u-gru esm">${es()}</div>
      <div class="u-gru"><div class="u-f">${q("sole","var(--n-or)",1)}<span>Turni</span><b>Sempre</b></div>${C.map(riga).join("")}</div><button type="button" class="n-cta" data-ok>Fatto</button>`,"Chi ha la precedenza",e=>{const b=e.target.closest("button");if(!b)return;
      if("ok" in b.dataset){P.buzz();P.sheetClose();return}if(!b.dataset.c)return;const c=b.dataset.c,on=!L.includes(c);P.buzz();L=on?L.concat(c):L.filter(x=>x!==c);b.classList.toggle("on",on);b.setAttribute("aria-checked",String(on));
      const x=qs(".esm",sh);x.innerHTML=es();if(!RED.matches)K.M.anima(x.firstElementChild,[{opacity:0,transform:"translateY(8px)"},{opacity:1,transform:"none"}],"morbida");K.prefVa({prec:L.map(z=>z===catLavoro()?"lavoro":z)});rifai()});entra("#ish>*:not(.ugrab)")})}

  /* ---------- un nuovo lavoro ---------- */
  /* cedono il posto solo i tuoi: non quelli di coppia, non quelli che si ripetono, non quelli a cavallo della mezzanotte */
  const daSpostare=x=>!!x.o&&!x.pr&&x.o.mine&&!x.o.x.coppia&&!P.impSett(x.o.x)&&x.v>=0&&x.w<=1440;
  /* il primo buco libero per un impegno personale, dopo l'ora di prima se si puo', senza uscire dalla giornata (8-22) */
  function altroPosto(k,o,p,nu){const d=p.e-p.s,L=inordine(turni(k).concat(imp(k).filter(x=>x.o.id!==o.id),nu)),G=[];let f=Math.max(480,dist(k)?0:Math.ceil((adesso()+1)/15)*15);
    L.concat({s:1320,e:1320}).forEach(x=>{if(x.s-f>=d)G.push([f,x.s-d]);f=Math.max(f,x.e)});const q1=G.filter(g=>g[1]>=p.s).map(g=>Math.max(g[0],p.s))[0];return q1!=null?q1:G.length?G[G.length-1][1]:null}
  const scontri=(k,s,e,no)=>tutto(k).filter(x=>x.s<e&&x.e>s&&(!x.o||x.o.id!==no));
  /* un foglio solo, senza passaggi: con chi, quando e quanto dura, e tutti gli orari liberi di quel giorno */
  function lavoro(k,s,d0,cat){P.appenaPuoi(()=>{pronto();cat=cat||catLavoro()||"lavoro";const lv=cat===catLavoro(),CT=P.catOf(cat),cc=lv?BLU:CT.col,pri=prima(cat),stessa=o=>lv?diLavoro(o):o.x.cat===cat&&!o.x.coppia;let g=dist(k)<0?oggiK():k,d=DUR.includes(d0)?d0:60,a=s==null?null:s,mano=false,sposta=true;const viste={},REC=P.impAll().filter(o=>o.mine&&stessa(o)).sort((x,y)=>y.x.data<x.x.data?-1:1).filter(o=>!viste[o.x.titolo]&&(viste[o.x.titolo]=1)).slice(0,6);
    /* i posti: quelli liberi, e in rosa quelli dove adesso c'e' una cosa tua (il lavoro puo' prenderli) */
    const posti=()=>{const R=[];liberi(g).forEach(([x,y])=>{for(let t=x;t+d<=y&&R.length<9;t+=Math.max(60,d))R.push([t])});imp(g).filter(x=>pri&&!x.pr&&x.o.x.data===g&&(dist(g)||x.s>adesso())&&!scontri(g,x.s,x.s+d).some(y=>y.tu||y.pr)).forEach(x=>R.push([x.s,x]));return R.sort((x,y)=>x[0]-y[0])};
    const sh=P.sheetOpen("n-fo u-nl"+(lv?"":" alt"),`<p class="ut">${lv?"Nuovo lavoro":esc(CT.nome)}</p>
      <div class="u-gru"><label class="u-f">${q(lv?"lavoro":P.catIc(CT)==="altro"?"stella":P.catIc(CT),cc,1)}<input id="nl-t" type="text" maxlength="60" autocomplete="off" enterkeyhint="done" placeholder="${lv?"Con chi, o che cosa":esc(CT.nome)}" aria-label="${lv?"Con chi, o che cosa":"Che cosa"}"></label>${REC.length?`<div class="u-sc u-re" role="group" aria-label="${lv?"Clienti recenti":"Gli ultimi"}">${REC.map(o=>`<button type="button" data-r="${esc(o.x.titolo)}">${esc(o.x.titolo)}</button>`).join("")}</div>`:""}
        <label class="u-f">${q("pin","#8E8E93",1)}<input id="nl-n" type="text" maxlength="200" autocomplete="off" enterkeyhint="done" placeholder="Dove, o una nota" aria-label="Dove, o una nota"></label></div>
      <div class="u-gru"><div class="u-f">${q("mese","var(--n-or)",1)}<span>Giorno</span><b class="u-qg"></b></div><div class="u-sc u-gg" role="group" aria-label="Giorno"></div>
        <div class="u-f">${q("clk","#5E5CE6",1)}<span>Durata</span><div class="u-qd"></div></div></div>
      <div class="u-gru"><div class="u-f">${q("alba","var(--lb)",1)}<span>Orari liberi</span><b class="u-ql"></b></div><div class="u-po" role="group" aria-label="A che ora"></div><div class="u-sco" aria-live="polite"></div></div>
      <p class="umsg" role="status"></p><button type="button" class="n-cta" data-salva></button>`,lv?"Nuovo lavoro":CT.nome,clic);if(!lv){sh.style.setProperty("--clb",`color-mix(in srgb,${cc},#000 28%)`);sh.style.setProperty("--clf",`color-mix(in srgb,${cc} 14%,var(--card))`);sh.style.setProperty("--clt",`color-mix(in srgb,${cc},var(--n-mk) 46%)`)}
    const $s=x=>qs(x,sh);
    function gg(){const x=$s(".u-gg"),l=x.scrollLeft;x.innerHTML=[...Array(21)].map((_,i)=>piu(oggiK(),i)).concat(dist(g)>20?[g]:[]).map(z=>`<button type="button" data-g="${z}" aria-pressed="${z===g}" aria-label="${dice(z)}"><small>${dist(z)?P.GB[da(z).getDay()]:"oggi"}</small><b>${da(z).getDate()}</b><i style="--p:${Math.min(1,oreL(z)/480)}"></i></button>`).join("");x.scrollLeft=l;$s(".u-qg").textContent=dist(g)<2?corto(g):corto(g)+" "+P.MESI[da(g).getMonth()]}
    function ore(dol){const L=posti();if(a==null&&!mano)a=(L.find(x=>!x[1])||L[0]||[null])[0];const su=L.some(x=>x[0]===a),n=L.filter(x=>!x[1]).length;$s(".u-ql").textContent=n?plu(n,"posto","posti"):assente(g)?"Sei in "+assente(g).toLowerCase():"Nessuno";
      $s(".u-po").innerHTML=L.map(([t,x])=>`<button type="button" data-t="${t}" aria-pressed="${t===a}" class="${x?"im":""}"><b>${ora(t)}</b>${x?`<small>${esc(x.cl)}</small>`:""}</button>`).join("")+`<label class="${a!=null&&!su?"on":""}"><span>${a!=null&&!su?ora(a):"Altra ora"}</span><input type="time" step="300" value="${a!=null?hhmm(a):""}" aria-label="Altra ora"></label>`;if(dol)entra("#ish .u-po>*");
      $s("[data-salva]").textContent=a==null?"Scegli un’ora":"Aggiungi, "+(dist(g)<2?corto(g).toLowerCase():corto(g).toLowerCase())+" alle "+ora(a);avviso()}
    function avviso(){const b=$s(".u-sco");if(a==null){b.innerHTML="";return}const C=scontri(g,a,a+d),w=C.filter(x=>x.pr||x.tu),p=C.filter(x=>!x.pr&&!x.tu),nu={s:a,e:a+d};
      b.innerHTML=p.map(x=>{const t=pri&&daSpostare(x)?altroPosto(g,x.o,x,nu):null;return `<div class="u-av">${tile(x,1)}<span><b>${esc(x.cl)}</b><small>${t!=null?(sposta?(lv?"Il lavoro":esc(CT.nome))+" ha la precedenza: passa alle "+ora(t):"Resta alle "+ora(x.s)+", tutti e due insieme"):"Resta dov’è: "+(!pri?"si accavallano":x.o.x.coppia?"è di coppia":P.impSett(x.o.x)?"si ripete":"non c’è un altro posto")}</small></span>${t!=null?`<button type="button" class="lsw${sposta?" on":""}" role="switch" aria-checked="${sposta}" aria-label="Sposta ${esc(x.cl)}" data-sp><i></i></button>`:""}</div>`}).join("")+w.map(x=>`<div class="u-av no">${tile(x,1)}<span><b>${x.tu?"Sei di turno":"C’è già "+esc(x.cl)}</b><small>${oraV(x.v)} – ${oraV(x.w)}</small></span></div>`).join("")}
    function dur1(p0){const x=$s(".u-qd");x.innerHTML=segD(d,"Quanto dura");scivola(x.firstElementChild,p0)}
    function errore(t,e){$s(".umsg").textContent=t;e.focus({preventScroll:false});if(!RED.matches)e.closest(".u-f,label").animate([0,-6,6,-6,6,0].map(v=>({transform:`translateX(${v}px)`})),{duration:300})}
    function clic(e){const b=e.target.closest("button");if(!b)return;const D=b.dataset;
      if(D.r){$s("#nl-t").value=D.r;$s(".umsg").textContent="";K.M.batte(b,.92);P.buzz();return}
      if(D.g){g=D.g;a=null;mano=false;P.buzz();gg();ore(1);return}
      if(D.dur){const p=DUR.indexOf(d);d=+D.dur;if(!mano)a=null;P.buzz();dur1(p);ore(1);return}
      if(D.t){a=+D.t;mano=true;P.buzz();ore();K.M.batte(qs(`[data-t="${a}"]`,sh),.92);if($s(".u-sco").firstChild)sh.scrollTo({top:sh.scrollHeight,behavior:RED.matches?"auto":"smooth"});return}
      if("sp" in D){sposta=!sposta;P.buzz();avviso();return}
      if("salva" in D){const t=$s("#nl-t").value.trim()||(lv?"":CT.nome);if(!t)return errore("Scrivi con chi, o che cosa.",$s("#nl-t"));if(a==null)return errore("Scegli a che ora.",$s(".u-po input"));
        const o={titolo:t,data:g,cat,coppia:false,start:hhmm(a),end:hhmm(Math.min(1439,a+d))},n=$s("#nl-n").value.trim();if(n)o.nota=n;
        const M=sposta&&pri?scontri(g,a,a+d).filter(daSpostare).map(x=>[x.o,altroPosto(g,x.o,x,{s:a,e:a+d}),x]).filter(x=>x[1]!=null).slice(0,1):[];
        P.sheetClose();salva([["imp_"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),o]],M,`${t}, ${corto(g).toLowerCase()} alle ${ora(a)}`)}}
    sh.addEventListener("change",e=>{if(e.target.type==="time"&&T5(e.target.value)){a=min(e.target.value);mano=true;ore()}});
    sh.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.type==="text"){e.preventDefault();e.target.blur()}});
    gg();dur1();ore();const gi=qs(`[data-g="${g}"]`,sh);if(gi)$s(".u-gg").scrollLeft=gi.offsetLeft-70;entra("#ish>*:not(.ugrab)");
    setTimeout(()=>{if(!("ontouchstart" in window)&&sh.isConnected)$s("#nl-t").focus()},420)})}
  /* salva solo gli impegni passati qui (N) e l'ora di quelli che cedono il posto (M), e lo dice. Annulla rimette tutto com'era */
  function salva(N,M,t,ann){const pr=N.map(([id])=>[id,null]);M.forEach(([o,v,x])=>{const b=P.impMe[o.id];if(!b)return;const n=Object.assign({},b,{start:hhmm(v)},T5(b.end)?{end:hhmm(Math.min(1439,v+x.e-x.s))}:{});pr.push([o.id,b]);N.push([o.id,n])});if(!N.length)return;
    P.dbSave(P.impScrivi(N),"L’impegno non è stato salvato");const k=N[0][1]&&N[0][1].data;if(k){if(P.tab==="arrivo")scegli0(k);else if(P.tab==="miei"){P.giorno(k);lun=P.weekKey(k)}}rifai();
    K.avviso(t+(M.length&&pr.length>1?`. ${M[0][0].x.titolo} passa alle ${ora(M[0][1])}`:""),()=>{P.dbSave(P.impScrivi(pr),"L’impegno non è stato aggiornato");if(ann)ann();rifai()})}
  /* salvato dal foglio completo: se una cosa personale finisce sopra al lavoro si propone un altro posto */
  function salvato(ops){const x=ops&&ops[0]&&ops[0][1],id=ops&&ops[0]&&ops[0][0];if(!x||!T5(x.start)||x.coppia||x.rip)return;if(P.tab==="arrivo")scegli0(x.data);setTimeout(()=>{if(qs("#ish"))return;pronto();const k=x.data,b=P.impMe[id];if(!b)return;const o={id,x:b,mine:true},p=pezzi(o,k);if(!p)return;const lv=primaO(o),C=scontri(k,p.s,p.e,id),
      w=lv?C.find(daSpostare):C.find(y=>y.pr||y.tu);if(!w||p.w>1440)return;const m=lv?w.o:o,mp=lv?w:p,t=altroPosto(k,m,mp,[]);if(t==null)return;const pers=voce(m,k),tt=lv?"C’è già "+w.cl:w.tu||w.lv?"A quell’ora lavori":"C’è già "+w.cl;
      P.sheetOpen("n-fo u-pre",`<p class="ut">${tt}</p><p class="u-in">${lv?esc(x.titolo):w.tu?"Turno":esc(w.cl)}, ${lv?oraV(p.v)+" – "+oraV(p.w):oraV(w.v)+" – "+oraV(w.w)}. ${w.tu&&!lv?"I turni hanno la precedenza":haPrec(lv?o:w.o)}.</p><div class="u-gru"><div class="u-av">${tile(pers,1)}<span><b>${esc(m.x.titolo)}</b><small><s>${ora(mp.s)}</s> ${ora(t)}</small></span></div></div><button type="button" class="n-cta" data-si>Sposta alle ${ora(t)}</button><button type="button" class="n-cta no" data-no>Lascia così</button>`,tt,e=>{const b=e.target.closest("[data-si],[data-no]");if(!b)return;P.buzz();P.sheetClose();if("si" in b.dataset)salva([],[[m,t,mp]],m.x.titolo+", ora alle "+ora(t))})},460)}
  /* nel foglio completo: a quell'ora c'e' gia' un lavoro? */
  function scontro(F){const L=imp(F.data).filter(x=>(x.pr||x.lv)&&x.o.id!==F.id);if(!L.length)return null;const s=T5(F.start)?min(F.start):-1,e=T5(F.end)?min(F.end):s+60,x=s>=0&&L.find(y=>y.s<(e<=s?1440:e)&&y.e>s);
    return x?{bad:true,t:`A quell’ora c’è già ${x.cl}, ${dalle(x)}`}:L.every(y=>y.lv)?{t:`Quel giorno hai ${plu(L.length,"impegno","impegni")} di lavoro`}:null}
  function orari(){P.appenaPuoi(()=>{const o=orario();let gg=o.gg.slice();
    const sh=P.sheetOpen("n-fo u-or",`<p class="ut">Quando cerchi orari liberi?</p><p class="u-in">Turni e impegni sono già esclusi. Fuori da qui puoi comunque segnare quello che vuoi.</p><div class="u-gru"><label class="u-f">${q("alba","var(--n-or)",1)}<span>Dalle</span><input id="su-da" type="time" step="900" value="${hhmm(o.da)}"></label><label class="u-f">${q("notte","#5E5CE6",1)}<span>Alle</span><input id="su-a" type="time" step="900" value="${hhmm(o.a)}"></label></div><div class="u-gru"><div class="u-f">${q("mese","var(--lb)",1)}<span>In che giorni</span></div><div class="s-7" role="group" aria-label="In che giorni">${L7.map((n,i)=>`<button type="button" data-g="${i}" aria-pressed="${gg.includes(i)}" aria-label="${P.GIORNI[(i+1)%7]}">${n}</button>`).join("")}</div></div><p class="umsg" role="status"></p><button type="button" class="n-cta" data-ok>Salva</button>`,"Orari liberi",e=>{const b=e.target.closest("button");if(!b)return;
      if(b.dataset.g){const g=+b.dataset.g;gg=gg.includes(g)?gg.filter(x=>x!==g):gg.concat(g).sort();b.setAttribute("aria-pressed",gg.includes(g));P.buzz();return}if(!("ok" in b.dataset))return;
      const a=qs("#su-da",sh).value,z=qs("#su-a",sh).value;if(!T5(a)||!T5(z)||min(z)<=min(a)){qs(".umsg",sh).textContent="L’ora di fine deve venire dopo quella di inizio.";return}
      if(!gg.length){qs(".umsg",sh).textContent="Scegli almeno un giorno.";return}
      K.prefVa({lib:{da:min(a),a:min(z),gg}});P.sheetClose()})})}

  /* ---------- tocchi ---------- */
  const qui=()=>P.tab==="miei"&&P.TV==="month"?P.selected:P.tab==="arrivo"?sel:oggiK();
  document.addEventListener("click",e=>{const t=e.target;if(!t.closest)return;
    /* sul computer, da Oggi, Settimana apre il calendario */
    if(t.closest('.side [data-d="miei"]')&&P.tab==="arrivo"){e.stopImmediatePropagation();vaiCal();return}
    if(t.closest('#piu,#dock [data-dock="add"],.sdadd')&&P.tab!=="aggiungi"){e.preventDefault();e.stopImmediatePropagation();const k=qui();aggiungi(dist(k)<0?oggiK():k)}},true);
  document.addEventListener("click",e=>{const t=e.target;if(!t.closest)return;const v=t.closest(".u-cosa [data-vista]");
    if(v){if(v.dataset.vista===vista)return;const p=vista==="tu"?0:1;vista=v.dataset.vista;P.buzz();segV();scivola(cosa.firstElementChild,p);Casa.mese("tu");const x=qs(`[data-vista="${vista}"]`,cosa);x.focus({preventScroll:true});return}
    if(!t.closest(".s-pag")||t.closest(".mv"))return;const b=t.closest("button");
    if(!b){const g=t.closest(".s-gd");if(g){const k=g.dataset.gk,h=parseFloat(qs(".s-gr",BOX.casa).style.getPropertyValue("--h")),h0=+qs(".s-gh span",BOX.casa).textContent*60;aggiungi(k,Math.max(0,Math.min(1410,Math.floor((e.clientY-g.getBoundingClientRect().top)/h*2)*30+h0)))}return}
    const D=b.dataset,fuoco=s=>{const x=qa(s).find(y=>y.offsetParent);if(x)x.focus({preventScroll:true})};
    if(D.lb)aggiungi(D.lb,+D.s,D.d?+D.d:0);
    else if(D.via){via[D.via]=!via[D.via];P.buzz();disegna();fuoco(`[data-via="${D.via}"]`)}
    else if(D.dur){const p0=DUR.indexOf(dur);dur=+D.dur;P.buzz();disegna();scivola(qs(".s-ot .s-du"),p0);fuoco(`[data-dur="${D.dur}"]`)}
    else if("altri" in D){quanti+=5;disegna()}
    else if("orari" in D)orari();
    else if("cop" in D)P.impNuovo({coppia:true});
    else if(D.sn)aggiungi(D.sn);
    else if(D.sg){P.buzz();scegli(D.sg,!b.closest(".s-str"))}
    else if(D.sd){scegli0(D.sd);P.showTab("arrivo");scrollTo(0,0)}
    else if("me" in D)vaiMese();
    else if("so" in D)scegli(oggiK());
    else if("sq" in D){const n=lun<P.weekKey(oggiK())?1:-1;lun=P.weekKey(oggiK());disegna();muovi(".s-rig,.s-gc",n)}
    else if(D.ss||D.sw)sett(+(D.ss||D.sw))});
  /* con il dito di lato sulla striscia cambia la settimana. Altrove si passa da Oggi a Calendario, e sul mese cambia il mese, come sempre */
  Casa.gesti.unshift((e,t)=>{const a=e.pointerType!=="mouse"&&t.closest(".s-str,.s-rig");if(!a||a.closest(".mv"))return null;
    return {muovi(dx,dy){if(!this.on&&Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)*1.25)this.on=true;this.dx=dx},fine(v){if(!v&&this.on&&Math.abs(this.dx)>48)sett(this.dx<0?1:-1)}}});
  /* le liste che scorrono di lato nei fogli e in cima al mese non cambiano pagina */
  Casa.gesti.unshift((e,t)=>t.closest(".u-chip,.u-sc")?false:null);
  setInterval(()=>{if(!document.hidden&&!window.__touching&&!Casa.inModifica()&&!qs("#ish"))disegna()},30000);
  /* il colore si cambia anche da qui, mentre sistemi i riquadri */
  /* dal profilo: con o senza clienti, e chi ha la precedenza */
  document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-pro],[data-prec]");if(!b)return;const f="pro" in b.dataset?()=>domanda(true):precedenze,bk=document.getElementById("ushbk");if(bk&&b.closest("#ush")){bk.click();setTimeout(f,320)}else f()});
  document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-utin]");if(!b)return;qa("[data-utin]").forEach(x=>x.setAttribute("aria-checked",String(x===b)));P.buzz();Tinta.segui(b.dataset.utin);K.M.batte(b,.8);K.prefVa({tinta:b.dataset.utin})});
  /* il menu del computer con le icone nuove */
  const menu=()=>[["[data-sw=arrivo]","blocchi"],["[data-d=miei]","lista"],["[data-d=cal]","mese"],["[data-d=insieme]","ins"],["[data-d=riep]","riep"]].forEach(([s,i])=>{const e=qs(".side "+s+" svg");if(e&&!e.__u){e.__u=1;e.innerHTML=K.IC[i]}});menu();new MutationObserver(menu).observe(qs("#side"),{childList:true});
  /* ---------- la domanda ---------- */
  /* prima volta (o dal profilo): il calendario serve anche per i clienti? Cambia solo cosa si vede, i dati restano quelli */
  function domanda(ancora,poi){if(qs("#udm"))return;let v=ancora?PRO():null;const D=document.createElement("div");D.id="udm";D.setAttribute("role","dialog");D.setAttribute("aria-modal","true");D.setAttribute("aria-labelledby","udm-t");
    const riga=(c,i,a,b,e)=>`<span class="r ${e||""}" style="--c:${c}">${q(i,c,1)}<b>${a}</b><small>${b}</small></span>`,CO=[["0","Turni e impegni","Il calendario semplice: quando lavori e le tue cose.",riga("var(--n-or)","sole","Turno","9 – 13","t")+riga("#34C759","palestra","Palestra","18:30")],
      ["1","Anche appuntamenti con i clienti","In più: orari liberi, clienti e prenotazioni.",riga(BLU,"lavoro","Anna Moretti","15 – 16","l")+'<span class="f"><u>16:30</u><u>17:30</u><u>18:30</u></span>']];
    D.innerHTML=`<div class="in"><h1 id="udm-t">Come usi il calendario?</h1><p>Puoi cambiare quando vuoi, dal tuo profilo.</p><div class="sc" role="radiogroup" aria-labelledby="udm-t">${CO.map(([k,t,s,h])=>`<button type="button" role="radio" data-m="${k}" aria-checked="${v===(k==="1")}"><span class="ma" aria-hidden="true">${h}</span><b>${t}</b><small>${s}</small><i>${ic("ok")}</i></button>`).join("")}</div><button type="button" class="n-cta" data-via ${v==null?"disabled":""}>${ancora?"Salva":"Continua"}</button></div>`;
    document.body.append(D);const B=qa("[data-m]",D),via=qs("[data-via]",D);if(!RED.matches)qa("h1,.in>p,[data-m],[data-via]",D).forEach((e,i)=>K.M.anima(e,[{opacity:0,transform:"translateY(26px) scale(.98)"},{opacity:1,transform:"none"}],"morbida",{delay:120+i*70}));
    D.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.m){v=b.dataset.m==="1";P.buzz();B.forEach(x=>x.setAttribute("aria-checked",String(x===b)));via.disabled=false;K.M.batte(qs("i",b),.6);return}
      if(v==null)return;P.buzz(16);K.prefVa({pro:v});if(!P.attesa){pronto();P.tvSet("home");P.showTab("arrivo");rifai();if(Casa.riq.ridisegna)Casa.riq.ridisegna()}
      const f=()=>D.remove();if(RED.matches)f();else{D.classList.add("via");setTimeout(f,420)}if(ancora)K.avviso(v?"Clienti e prenotazioni accesi":"Calendario semplice");if(poi)setTimeout(poi,460)});
    D.addEventListener("keydown",e=>{if(e.key==="Escape"&&ancora)D.remove();if(e.key==="Tab"){const F=qa("button:not(:disabled)",D),i=F.indexOf(document.activeElement),n=e.shiftKey?i-1:i+1;if(n<0||n>=F.length){e.preventDefault();F[n<0?F.length-1:0].focus()}}});B[v?1:0].focus({preventScroll:true})}
  return {pro:PRO,catLavoro,orario,orari,precN,prec:precedenze,domanda,min,hhmm,ora,corta,corto,dura,liberi,primi:(d,n)=>{pronto();return primi(d,n)},testa,seg,scivola,entra,salva,scontri,rifai,oggi:()=>sel,vai:k=>{scegli0(k);P.showTab("arrivo");scrollTo(0,0)},pagina,salvato,scontro,mese,punti,libera,legM,dice:diceM,casella,pannello,aggiungi,get vista(){return vista}}})();
/* le pagine disegnate mentre questo file arrivava si completano adesso */
if(window.Unico){const P=Casa.k.P;["arrivo","miei","insieme"].forEach(t=>{if(P.VISTA&&(t!=="insieme"||!P.solo()))P.dipingi(t)})}
