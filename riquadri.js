/* Le Home di Turni e Impegni: riquadri che scegli tu, si spostano trascinandoli e si ingrandiscono dall'angolo.
   Ogni riquadro e' una voce di W: n nome, i icona, c colore, z le grandezze (s una colonna, m due, l due e piu' alto), a l'altezza sul telefono,
   h quello che c'e' scritto, va dove porta toccandolo. Quelli messi e il loro ordine stanno nelle tue preferenze (documento "casa"). */
(function(){
  const Casa=window.Casa,K=Casa.k,{M,P,$,$$,lim,esc,cap,ic,q,da,piu,oggiK,dist,dow,hm,h5,hh,num,plu,lungo,corto,nome,NUM,dateIn,turno,lav,colT,icoT,oreT,oraT,impegni,colI,oraI,icoI,fatto,prossimi,apreI,conti,AZ}=K;
  const pc=()=>P.dk(),GAP=()=>pc()?16:12;

  /* ================================ pezzi che tornano in piu' riquadri ================================ */
  const testa=(i,c,n,r)=>`<div class="n-wh">${q(i,c,1)}<span>${n}</span>${r?`<small>${r}</small>`:""}</div>`;
  const ROS="#EC4590";
  const mese=()=>conti(P.today.getFullYear(),P.today.getMonth()),meseN=()=>"a "+P.MESI[P.today.getMonth()];
  const settG=(s=0)=>{const l=piu(P.weekKey(oggiK()),s*7);return [0,1,2,3,4,5,6].map(i=>piu(l,i))};
  const nb=s=>s.replace(/alle (\d)/g,"alle\u00a0$1"),quando=k=>dist(k)<2?nome(k):corto(k);
  /* la settimana in una riga: il giorno e sotto da che ora a che ora, oppure gli impegni */
  const striscia=(f,s)=>`<div class="n-stri">${settG(s).map(k=>`<div class="n-g7${dist(k)===0?" og":""}${P.HOL[k]||da(k).getDay()===0?" fe":""}"><small>${"LMMGVSD"[dow(k)]}</small><b>${da(k).getDate()}</b>${f(k)}</div>`).join("")}</div>`;
  const pillT=k=>{const t=turno(k);return !t?'<span class="n-p7 no"></span>':lav(t)?`<span class="n-p7${t.sp?" sp":""}${t.spento?" spento":""}" style="--c:${colT(t)}">${ic(icoT(t))}${t.sp?P.parti(t.x).map(p=>`<b>${h5(p[0])}–${h5(p[1])}</b>`).join(""):t.s?`<b>${h5(t.s)}</b><b>${t.e?h5(t.e):""}</b>`:`<b>${num(P.hours(t.x))}</b><b>h</b>`}</span>`:`<span class="n-p7 ic" style="--c:${colT(t)}">${ic(icoT(t))}</span>`};
  const pillI=k=>{const L=impegni(k);return L.length?`<span class="n-p7 im" style="--c:${colI(L[0])}">${ic(icoI(L[0]))}<b>${L.length>1?"+"+(L.length-1):L[0].x.start?h5(L[0].x.start):""}</b></span>`:'<span class="n-p7 no"></span>'};
  const rigaS=k=>{const t=turno(k),l=t&&lav(t)?P.pc(t.x):null,f=P.HOL[k];return `<button type="button" class="n-wr${dist(k)===0?" og":""}" data-na="algiorno" data-k="${k}" style="--c:${t?colT(t):"var(--n-pl)"}"><span>${P.GB[da(k).getDay()]}<b>${da(k).getDate()}</b></span><i></i>${t?lav(t)?`<span>${oraT(t)}${f?`<small>${esc(f)}</small>`:""}</span>`:`<span class="l">${{lib:"Libero",fer:"Ferie",mal:"Malattia"}[t.t]}${f?`<small>${esc(f)}</small>`:""}</span>`:"<span></span>"}${l?`<span class="n-tag" style="--c:${l.c}">${esc(l.n)}</span>`:"<span></span>"}</button>`};
  /* sul telefono le settimane sono nove e si scorrono di lato; f disegna un giorno, r dice quanto c'e' in una settimana */
  const settimane=(id,f,r,g)=>{const v="var(--n-or)";if(pc())return testa("sett",v,"Settimana",r(0))+(g?g(0):striscia(f));
    const L=[...Array(9)].map((_,s)=>{const G=settG(s);return {t:s?s>1?K.tratto(G[0],G[6]):"Prossima":"Settimana",r:r(s),h:g?g(s):striscia(f,s)}});
    return `<div class="n-wh">${q("sett",v,1)}<span data-nt0>${L[0].t}</span><small data-nr0>${L[0].r}</small>${K.frecce()}</div>${K.nastro(id,L)}`};
  const oreS=s=>settG(s).reduce((a,k)=>a+oreT(turno(k)),0);
  const conta=(k,i,c,n,uno,tanti,v)=>({n,i,c,z:["s"],h(){const L=mese()[k];return testa(i,c,n)+`<div class="n-big">${L.length}<small>${L.length===1?uno:tanti}</small></div><p class="n-so">${dateIn(L)||v}</p>`},va:()=>Casa.riepApri(k)});
  const mini=c=>{const y=P.today.getFullYear(),m=P.today.getMonth(),n=new Date(y,m+1,0).getDate();let h='<div class="n-mm">'+"LMMGVSD".split("").map(x=>`<small>${x}</small>`).join("")+'<span class="vuo"></span>'.repeat((new Date(y,m,1).getDay()+6)%7);
    for(let i=1;i<=n;i++){const k=P.iso(new Date(y,m,i)),t=c==="tu"?turno(k):null,x=c==="im"?impegni(k)[0]:null,col=t?colT(t):x?colI(x):"";h+=`<span${dist(k)===0?' class="og"':""}${col?` style="--c:${col}"`:""}>${i}</span>`}return h+"</div>"};
  const altM=()=>{const y=P.today.getFullYear(),m=P.today.getMonth();return 86+Math.ceil(((new Date(y,m,1).getDay()+6)%7+new Date(y,m+1,0).getDate())/7)*39};
  /* una giornata tua e del partner sulla stessa linea, dalle 5 a mezzanotte */
  const px=h=>(lim(h,5,24)-5)/.19;
  const corsia=K.corsia=(n,t,c)=>{let i="<em>Nessun turno</em>";
    if(lav(t)&&t.s&&t.e){const a=hm(t.s),b=hm(t.e)<=a?24:hm(t.e),l=lim(px(a),0,74);i=`<i style="--c:${c};left:${l.toFixed(1)}%;width:${Math.max(26,px(b)-l).toFixed(1)}%">${h5(t.s)}–${h5(t.e)}</i>`}
    else if(lav(t))i=`<em>${num(P.hours(t.x))} ore</em>`;else if(t)i=`<em>${{lib:"Libero",fer:"Ferie",mal:"Malattia"}[t.t]}</em>`;
    return `<div class="n-ln"><span>${esc(n)}</span><div>${i}</div></div>`};
  /* il prossimo giorno in cui siete liberi tutti e due */
  const insieme=K.insieme=da0=>{for(let i=0;i<120;i++){const k=piu(da0||oggiK(),i);if(P.freeBoth(k))return k}return null};
  const riquadro=o=>`<button type="button" class="n-rq" ${apreI(o)}>${q(icoI(o),colI(o),1)}<b>${esc(o.x.titolo)}</b><time>${cap(quando(o.x.data))}${o.x.start?" "+hh(o.x.start):""}</time>${o.x.nota?`<p>${esc(o.x.nota)}</p>`:""}</button>`;
  const lui=()=>P.fn1(P.hisName()),apriI=o=>{if(o)P.impOpen(o.id,o.mine,null,o.od)};
  /* un impegno che si ripete conta una volta sola, con la prossima data; il primo di tutti sta gia' nel riquadro grande, se c'e' */
  const diversi=()=>{const V=new Set();return prossimi().filter(o=>!V.has(o.id)&&V.add(o.id))},coda=()=>diversi().slice(scelti("im").some(x=>x[0]==="pros")?1:0);
  const lontano=()=>{const L=diversi().filter(o=>!P.impSett(o.x));return L.find(o=>/complean/i.test(o.x.titolo||""))||L.find(o=>dist(o.x.data)>2)||L[0]};
  const vaiSett=k=>{P.giorno(k||oggiK());P.renderAll();P.tvSet("week",true)};

  /* ================================ i riquadri ================================ */
  const W={tu:{
    dom:{n:"Domani",i:"arr",c:"var(--n-or)",z:["m"],or:1,a:()=>118,h(){const d=piu(oggiK(),1),t=turno(d),o=turno(oggiK());return `<p>${cap(lungo(d))}</p><h2>Domani ${lav(t)?t.s?nb("lavori alle "+h5(t.s)):"lavori":t?{lib:"sei libero",fer:"sei in ferie",mal:"sei in malattia"}[t.t]:"nessun turno"}</h2><p><span>${lav(t)?(t.e?"Fino alle "+h5(t.e)+", ":"")+num(P.hours(t.x))+" ore":P.HOL[d]?esc(P.HOL[d]):t?"Giorno di riposo":"Tocca per vedere la settimana"}</span><span>Oggi: ${o?lav(o)?oraT(o):{lib:"libero",fer:"ferie",mal:"malattia"}[o.t]:"niente"}</span></p>`},va:()=>vaiSett(piu(oggiK(),1))},
    sett:{n:"Settimana",i:"sett",c:"var(--n-or)",z:["m","l"],a:z=>z==="l"?444:164,h:z=>settimane("tu",pillT,s=>num(oreS(s))+" h",z==="l"&&(s=>`<div class="n-wr7">${settG(s).map(rigaS).join("")}</div>`)),va(b){const s=pc()?0:K.nasPag("tu");vaiSett(s?settG(s)[0]:0)}},
    ore:{n:"Ore del mese",i:"clk",c:"var(--n-or)",z:["s","m"],a:z=>z==="m"?176:126,h(z){const R=mese();return z==="m"?testa("clk","var(--n-or)","Ore del mese",num(R.ore)+" h")+K.barre(R):testa("clk","var(--n-or)","Ore del mese")+`<div class="n-big">${num(R.ore)}<small>h</small></div><p class="n-so">${plu(R.tur.length,"turno","turni")}</p>`},va:()=>Casa.riepApri("tutti")},
    not:conta("not","notte","var(--n-notte)","Notturni","turno","turni","nessuna notte"),
    fest:conta("fest","stella",ROS,"Festivi","turno","turni","nessun festivo"),
    dome:conta("dom","sole","var(--n-or)","Domeniche","turno","turni","nessuna domenica"),
    fer:conta("fer","ferie","var(--fer)","Ferie","giorno","giorni","nessun giorno"),
    mal:conta("mal","mal","var(--mal)","Malattia","giorno","giorni","nessun giorno"),
    lib:{n:"Giorni liberi",i:"tazza",c:"var(--mint)",z:["s"],h(){let d=null;for(let i=0;i<60&&!d;i++){const k=piu(oggiK(),i),t=turno(k);if(t&&!lav(t))d=k}return testa("tazza","var(--mint)","Liberi")+`<div class="n-big">${d?cap(quando(d)):"–"}</div><p class="n-so">${mese().lib.length} ${meseN()}</p>`},va:()=>Casa.riepApri("lib")},
    luo:{n:"Luoghi",i:"pin",c:"var(--n-or)",z:["s"],h(){const R=mese(),L=P.myPl().filter(l=>!P.hid({luogo:l.id})).sort((a,b)=>(R.luo[b.id]||{h:0}).h-(R.luo[a.id]||{h:0}).h).slice(0,2);return testa("pin","var(--n-or)","Luoghi")+(L.length?`<div class="n-lu">${K.strisce(R,L,x=>num(x.h)+" h")}</div>`:'<p class="n-so" style="margin-top:auto">Nessun luogo</p>')},va:()=>Casa.riepApri()},
    pt:{n:()=>"Con "+lui(),i:"ins",c:"#FF2D55",z:["m"],due:1,a:()=>152,h(){const d=insieme(),k=oggiK(),a=turno(k),b=turno(k,1);return testa("ins","#FF2D55","Con "+esc(lui()),d?"Liberi insieme "+quando(d):"")+`<div class="n-lns">${corsia("Tu",a,colT(a))}${corsia(lui(),b,"var(--pt)")}</div>`},va:()=>P.showTab("insieme")},
    mes:{n:"Mese",i:"mese",c:"var(--n-or)",z:["l"],a:altM,h:()=>testa("mese","var(--n-or)",cap(P.MESI[P.today.getMonth()]),mese().ore?num(mese().ore)+" h":"")+mini("tu"),va(){P.giorno(oggiK());P.renderAll();P.tvSet("month",true)}}},
  im:{
    pros:{n:"Prossimo impegno",i:"arr",c:"var(--n-or)",z:["m"],or:1,a:()=>136,h(){const o=prossimi()[0];if(!o)return "<p>Niente in programma</p><h2>Sei libero</h2><p><span>Tocca per aggiungere un impegno</span></p>";const x=o.x,t=turno(x.data);
      return `<p>${cap(dist(x.data)<2?nome(x.data):lungo(x.data))}${x.start?" alle "+h5(x.start):""}</p><h2>${esc(x.titolo)}</h2><p><span class="due">${esc(x.nota||oraI(x))}</span>${pc()&&t?`<span>Turno: ${lav(t)?oraT(t):{lib:"libero",fer:"ferie",mal:"malattia"}[t.t]}</span>`:""}</p>`},va(){const o=prossimi()[0];if(o)apriI(o);else P.impNuovo({data:oggiK()})}},
    riq:{n:"Prossimi impegni",i:"nota",c:"var(--n-or)",z:["m","l"],a(z){const n=Math.min(coda().length,z==="l"?6:4),t=Math.max(1,Math.ceil(n/2)),r=mod?Math.max(1,t-1):t;return n<1?96:69+r*160+(r-1)*8},
      h(z){const T=coda(),L=T.slice(0,pc()?z==="l"?4:2:z==="l"?6:4);return testa("nota","var(--n-or)","Prossimi impegni",T.length?String(T.length):"")+(L.length?`<div class="n-rqs">${L.map(riquadro).join("")}</div>`:'<p class="n-so" style="margin-top:10px">Nient’altro in programma</p>')},va:()=>P.ivGo("agenda")},
    sett:{n:"Settimana",i:"sett",c:"var(--n-or)",z:["m"],a:()=>164,h:()=>settimane("im",pillI,s=>plu(settG(s).reduce((a,k)=>a+impegni(k).length,0),"impegno","impegni")),va:()=>P.ivGo("agenda")},
    con:{n:"Conto alla rovescia",i:"torta",c:"#AF52DE",z:["s"],h(){const o=lontano();if(!o)return testa("clk","#AF52DE","Mancano")+'<p class="n-so" style="margin-top:auto">Niente in programma</p>';const n=dist(o.x.data);return testa(icoI(o),colI(o),n===1?"Manca":"Mancano")+`<div class="n-big tre">${n}<small>${n===1?"giorno":"giorni"}</small></div><p class="n-so due">${esc(o.x.titolo)}</p>`},va:()=>apriI(lontano())},
    app:{n:"Appunto",i:"nota",c:"var(--n-or)",z:["s","m"],a:()=>126,h:()=>testa("nota","var(--n-or)","Appunto")+`<textarea class="n-fg" data-nn="app" maxlength="300" aria-label="Appunto" placeholder="Scrivi qui"></textarea>`,va(b){const t=$("textarea",b.el);if(t)t.focus()}},
    cat:{n:"Categorie",i:"riep",c:"var(--n-or)",z:["m"],a:()=>176,h(){const p=oggiK().slice(0,8),N={};let n=0;P.impAll().forEach(o=>{if((o.mine||o.x.coppia)&&o.x.data.slice(0,8)===p){n++;const c=o.x.coppia?{col:"#FF2D55",nome:"Coppia",ic:"cuore"}:P.catOf(o.x.cat,o.mine),k=c.col+c.nome;(N[k]=N[k]||{c,n:0}).n++}});
      const L=Object.values(N).sort((a,b)=>b.n-a.n).slice(0,6),m=Math.max(1,...L.map(x=>x.n));return testa("riep","var(--n-or)","Categorie",plu(n,"impegno","impegni"))+(L.length?`<div class="n-br">${L.map(x=>`<div title="${esc(x.c.nome)}"><b>${x.n}</b><i style="height:${x.n/m*100}%;background:${x.c.col}"></i><span class="i" style="color:${x.c.col}" role="img" aria-label="${esc(x.c.nome)}">${ic(x.c.ic==="cuore"?"cuore":P.catIc(x.c))}</span></div>`).join("")}</div>`:`<p class="n-so" style="margin-top:auto">Nessun impegno ${meseN()}</p>`)},va:()=>P.catsOpen()},
    fat:{n:"Fatti oggi",i:"ok",c:"var(--mint)",z:["s"],h(){const L=impegni(oggiK()).filter(o=>o.mine),n=L.filter(fatto).length,r=L.length-n;return testa("ok","var(--mint)","Fatti oggi")+`<div class="n-big">${n}<small>di ${L.length}</small></div><p class="n-so">${L.length?r?"Ne "+(r===1?"manca uno":"mancano "+(NUM[r]||r)):"Tutto fatto":"Nessun impegno oggi"}</p>`},va:()=>P.showTab("arrivo")},
    cop:{n:"Di coppia",i:"cuore",c:"#FF2D55",z:["s"],due:1,h(){const o=prossimi().find(o=>o.x.coppia);return testa("cuore","#FF2D55","Di coppia")+(o?`<div class="n-big pic">${esc(o.x.titolo)}</div><p class="n-so">${cap(nome(o.x.data))}${o.x.start?" alle "+h5(o.x.start):""}</p>`:'<p class="n-so" style="margin-top:auto">Niente in programma</p>')},va:()=>P.ivGo("coppia")},
    mes:{n:"Mese",i:"mese",c:"var(--n-or)",z:["l"],a:altM,h:()=>testa("mese","var(--n-or)",cap(P.MESI[P.today.getMonth()]))+mini("im"),va(){P.impGiorno(oggiK());P.ivGo("mese")}}}};
  /* Oggi: i riquadri del giorno scelto in alto (gg), piu' quelli delle due Home che hanno senso anche qui */
  const G=()=>Casa.og.sel(),T3={lib:"Libero",fer:"Ferie",mal:"Malattia"},{pros,riq,con,app,cat,fat,cop}=W.im,{ore,not,fest,dome,fer,mal,lib,luo,pt}=W.tu;
  const prossG=z=>[...Array(pc()?7:z==="l"?7:3)].map((_,i)=>piu(oggiK(),i+1));
  const giornoR=k=>{const t=turno(k),u=P.solo()?null:turno(k,1),n=K.notaDi(k);return `<div class="o-pr" style="--c:${t?colT(t):"var(--n-pl)"}"><span class="d">${P.GB[da(k).getDay()]}<b>${da(k).getDate()}</b></span><i></i><div>
    <button type="button" class="t" data-na="ogvai" data-k="${k}"><b>${t?lav(t)?oraT(t):T3[t.t]:"Nessun turno"}</b><span>${t&&lav(t)?esc(K.nomeT(t)):P.HOL[k]?esc(P.HOL[k]):""}</span>${u?`<small>${esc(lui())} ${lav(u)&&u.s?h5(u.s)+"–"+(u.e?h5(u.e):""):lav(u)?num(P.hours(u.x))+" h":T3[u.t].toLowerCase()}</small>`:""}</button>
    ${impegni(k).map(o=>`<button type="button" class="p" style="--c:${colI(o)}" ${apreI(o)}><i></i><b>${esc(o.x.titolo)}</b><time>${o.x.start?esc(o.x.start):""}</time></button>`).join("")}${n?`<p>${esc(n)}</p>`:""}</div></div>`};
  AZ.ogvai=b=>Casa.og.vai(b.dataset.k);
  /* nei mesi di Oggi ogni giorno si tocca: la pagina passa a quel giorno */
  const giorniV=h=>{const m=oggiK().slice(0,8);return h.replace(/<span((?: class="og")?(?: style="[^"]*")?)>(\d+)<\/span>/g,(x,a,g)=>`<span${a} data-vk="${m+g.padStart(2,"0")}">${g}</span>`)};
  W.og={
    due:{n:()=>P.solo()?"La tua giornata":"Tu e "+lui(),i:"ins",c:"var(--pt)",z:["m"],gg:1,a:()=>P.solo()?90:131,h:()=>(pc()?testa("ins","var(--n-or)",P.solo()?"La tua giornata":"Tu e "+esc(lui()),cap(corto(G()))):"")+`<div class="o-li">${Casa.og.giornata(G())}</div>`,va:()=>P.showTab(P.solo()?"miei":"insieme")},
    imp:{n:"Impegni del giorno",i:"mese",c:"var(--n-or)",get z(){return pc()?["m","l"]:["m"]},gg:1,a:()=>100+impegni(G()).length*62,h(){const I=impegni(G());return `<div class="o-el"><h3>Impegni${I.length?`<span>${I.filter(fatto).length} di ${I.length}</span>`:""}</h3>${Casa.og.elenco(G())}</div>`},va:()=>P.showTab("impegni")},
    dmn:{n:"Domani",i:"arr",c:"var(--n-or)",get z(){return pc()?["s","m"]:["m"]},gg:1,a:()=>58,h(){const k=piu(G(),1),t=turno(k),g=dist(k)===1?"Domani":cap(corto(k)),o=!t?"Nessun turno":lav(t)?oraT(t):T3[t.t];
      return pc()?testa("arr","var(--n-or)",g)+`<div class="n-big">${t&&lav(t)&&t.s?h5(t.s)+(t.e?" – "+h5(t.e):""):o}</div><p class="n-so">${t&&lav(t)?esc(K.nomeT(t)):"Giorno senza turno"}</p>`
        :`<div class="o-dm" style="--c:${t?colT(t):"var(--n-mut)"}"><i></i><span>${g}</span><b>${o}</b>${ic("dx")}</div>`},va:()=>Casa.og.vai(piu(G(),1))},
    ngg:{n:"Nota del giorno",i:"nota",c:"var(--n-or)",z:["m"],gg:1,a:()=>118,h:()=>testa("nota","var(--n-or)","Nota del giorno",dist(G())===0?"":cap(corto(G())))+`<textarea class="n-fg" data-nn="t|${G()}" maxlength="300" aria-label="Nota del giorno" placeholder="Scrivi una nota per questo giorno">${esc(K.notaDi(G()))}</textarea>`,va(b){const t=$("textarea",b.el);if(t)t.focus()}},
    /* i giorni che vengono, uno sotto l'altro: il turno, gli impegni, la nota */
    gio:{n:"I prossimi giorni",i:"sett",c:"var(--n-or)",get z(){return pc()?["l","m"]:["m","l"]},a:z=>58+prossG(z).reduce((h,k)=>h+45+impegni(k).length*24+(K.notaDi(k)?20:0),0),
      h:z=>testa("sett","var(--n-or)","I prossimi giorni",pc()?"":"")+`<div class="o-pg">${prossG(z).map(giornoR).join("")}</div>`,va:()=>P.ivGo("agenda")},
    res:{n:"Il tuo resoconto",i:"riep",c:"var(--n-or)",z:["m"],a:()=>118,h(){const r=K.resoconto();return `<div class="o-rs"><div><p>Il tuo resoconto</p><h2>${r.a}</h2><p>${r.c}</p></div>${r.tot?K.anello(r.tot-r.n,r.tot):""}</div>`},va:()=>Casa.riepApri()},
    ore,lib,con,pros,riq,pt:Object.assign({},pt,{n:"Oggi in coppia"}),not,fest,dome,fer,mal,luo,app,cat,fat,cop,
    mes:Object.assign({},W.tu.mes,{n:"Mese dei turni",h:()=>giorniV(W.tu.mes.h())}),mim:Object.assign({},W.im.mes,{n:"Mese degli impegni",h:()=>giorniV(W.im.mes.h())})};
  /* il calendario unico ha una Home sola: il suo catalogo lo scrive unico.js */
  if(window.UNO)Casa.riq={W,testa,ridisegna:()=>GR.un&&GR.un.disponi()};
  W.un={};
  /* la prima volta: poche cose, quelle che servono tutti i giorni */
  const BASE={un:["gio-m","ora-m","lib-m","fil-m","due-m","set-m","pla-s","ore-s"],pcun:["gio-m","ora-m","fil-m","lib-m","due-m","set-m","pla-s","ore-s"],og:["due-m","imp-m","dmn-m","ore-s","con-s"],tu:["sett-l","ore-s","not-s"],im:["sett-m","riq-l"],pcog:["gio-l","imp-m","due-m","ore-m","con-s","lib-s","mes-l","res-m","ngg-m"],pctu:["dom-m","sett-m","mes-l","ore-m","not-s","fest-s","pt-m","luo-s","lib-s"],pcim:["pros-m","sett-m","riq-l","con-s","app-s","cat-m"]};
  const SOLO={tu:["sett-l","ore-s","not-s","mes-l"],pctu:["dom-m","sett-m","mes-l","ore-m","not-s","fest-s","luo-s","lib-s"]};
  const posto=c=>(pc()?"pc":"")+c,ci=(c,id)=>W[c][id]&&!(W[c][id].due&&P.solo())&&!(W[c][id].pro&&!(window.Unico&&Unico.pro())),nomeW=d=>typeof d.n==="function"?d.n():d.n;
  /* quelli scelti: [[id, grandezza]] */
  /* chi si era gia' scelto i riquadri di Oggi li ritrova: quelli che nella Home nuova non ci sono si mettono in fondo. Qui si legge e basta, si salva solo se la cambi */
  const DAOG={due:"due",pt:"due",dmn:"dmn",ore:"orm",lib:"rip",con:"con",gio:"pgg",mes:"mes",mim:"mes",res:"res",ngg:"ngg",not:"not",fest:"fest",dome:"dome",fer:"fer",mal:"mal",luo:"luo",app:"app",cat:"cat",fat:"fat",cop:"cop",riq:"pgg",pros:"per"};
  const diPrima=(p,B)=>{const o=K.pref()[p==="pcun"?"pcog":"og"];return !Array.isArray(o)?B:B.concat(o.map(s=>String(s).split("-")).filter(([id])=>DAOG[id]&&!B.some(b=>b.split("-")[0]===DAOG[id])).map(([id,z])=>DAOG[id]+"-"+z))};
  function scelti(c,base){const p=posto(c),B0=P.solo()&&SOLO[p]||BASE[p],B=c==="un"&&!base?diPrima(p,B0):B0,x=base?null:K.pref()[p],V=new Set();
    return (Array.isArray(x)?x:B).map(s=>String(s).split("-")).filter(([id])=>ci(c,id)&&!V.has(id)&&V.add(id))}

  /* ================================ un riquadro in movimento ================================ */
  let mod=null;
  class Riq{
    constructor(g,id,z){this.g=g;this.id=id;const d=this.d=W[g.c][id];this.z=d.z.includes(z)?z:d.z[0];const e=this.el=document.createElement("div"),n=esc(nomeW(d));
      e.className="n-w"+(d.or?" or":"")+(d.cl?" "+d.cl:"");e.dataset.w=id;e.tabIndex=0;e.setAttribute("role","group");e.setAttribute("aria-label",n);
      e.innerHTML=`<div class="n-in"></div><button type="button" class="n-tgl" data-na="wvia" tabindex="-1" aria-label="Togli ${n}"><i>${ic("meno")}</i></button>${d.z.length>1?'<button type="button" class="n-ang" data-na="wmis" tabindex="-1" aria-label="Cambia grandezza"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M34.500 9.500A25 25 0 0 1 9.500 34.500"/></svg></button>':""}`;
      e.style.setProperty("--rt",-(id.charCodeAt(0)*7+id.length*31)%260+"ms");
      this.X=new M.Molla(0);this.Y=new M.Molla(0);this.W=new M.Molla(100,[300,30],.3);this.H=new M.Molla(100,[300,30],.3);this.s=new M.Molla(1,"scatto",.0008);this.r=new M.Molla(0,[260,20],.02);this.riempi();g.el.append(e)}
    /* se cambiano i dati o la grandezza, quello di prima si scioglie su quello nuovo e i numeri corrono */
    riempi(){const i=$(".n-in",this.el),h=this.d.h(this.z);if(h!==this.txt){const n0=$(".n-big",i),vivo=this.txt!==undefined&&M.visto(i),m0=vivo&&n0?M.misN(n0):null;let c=null;
        if(vivo){c=i.cloneNode(true);c.o0=+getComputedStyle(i).opacity;c.classList.add("mv");c.inert=true;c.setAttribute("aria-hidden","true");$$("textarea",i).forEach((t,j)=>{$$("textarea",c)[j].value=t.value})}
        this.txt=h;i.innerHTML=h;if(c){i.after(c);M.scioglie(c,260);const n=$(".n-big",i);if(m0&&n&&n.textContent!==n0.textContent)M.gira(n,m0)}K.nastri(i)}
      const t=$('textarea[data-nn="app"]',i);if(t&&t!==document.activeElement&&t.value!==appunto())t.value=appunto()}
    va(p,subito){for(const [s,v] of [[this.X,p.x],[this.Y,p.y],[this.W,p.w],[this.H,p.h]])subito?s.set(v):s.to(v);
      this.el.style.setProperty("--tr",((p.w>240?.16:.34)*Math.pow(150/Math.max(126,p.h),.6)).toFixed(3)+"deg");if(subito)this.tick(.001);else M.vivo(this)}
    tick(dt){const a=M.passi(dt,this.X,this.Y,this.W,this.H,this.s,this.r),w=Math.round(this.W.x*2)/2,h=Math.round(this.H.x*2)/2,e=this.el.style;if(w!==this.w0){e.width=w+"px";this.w0=w}if(h!==this.h0){e.height=h+"px";this.h0=h}
      if(this.su)this.r.to(lim(this.X.v*.006,-6,6));
      const T=(x,y)=>`translate3d(${(this.X.x+x).toFixed(2)}px,${(this.Y.x+y).toFixed(2)}px,0) rotate(${this.r.x.toFixed(2)}deg) scale(${this.s.x.toFixed(4)})`;e.transform=T(0,0);
      if(this.gh){const r=this.g.el.getBoundingClientRect(),g=this.gh.style;g.width=w+"px";g.height=h+"px";g.transform=T(r.left,r.top);if(!a&&!this.su)this.scendi()}
      return a||!!this.su}
    /* mentre lo trascini passa sopra a tutto, vassoio compreso */
    alza(){if(this.gh)return;const c=this.gh=this.el.cloneNode(true);$$(".mv",c).forEach(x=>x.remove());$$("textarea",this.el).forEach((t,j)=>{$$("textarea",c)[j].value=t.value});c.classList.add("copia");c.setAttribute("aria-hidden","true");c.inert=true;document.body.append(c);c.offsetWidth;c.classList.add("su");
      const v=$(".n-velo",c);if(v)M.poi(M.anima(v,[{opacity:1},{opacity:0}],"morbida",{delay:70,fill:"both"}),()=>v.remove());this.el.style.opacity=0;M.vivo(this)}
    /* torna al suo posto; se il mouse e' ancora li' si rialza piano */
    scendi(){if(!this.gh)return;this.gh.remove();this.gh=null;const i=this.el.firstChild;i.classList.add("piano");this.el.style.opacity="";requestAnimationFrame(()=>requestAnimationFrame(()=>i.classList.remove("piano")))}
    svanisci(){this.su=false;this.el.style.pointerEvents="none";this.s.to(.05);M.vivo(this);M.anima(this.gh||this.el,[{opacity:1},{opacity:0}],"scatto",{duration:180,fill:"forwards"});setTimeout(()=>{M.vivi.delete(this);this.scendi();this.el.remove()},M.RED.matches?0:220)}
  }
  const appunto=()=>{const a=P.VISTA.privati.appunto||P.VISTA.miei.appunto;return a&&typeof a.t==="string"?a.t:""};
  Casa.notaAltra=(c,v)=>{if(c!=="app")return;v=v.trim().slice(0,300);if(v===appunto())return;const pr=P.privOk(),o=[[pr?"privati":"miei","appunto",v?{t:v}:null]];if(pr&&P.VISTA.miei.appunto)o.push(["miei","appunto",null]);P.dbSave(o,"L’appunto non è stato salvato")};

  /* ================================ la griglia ================================ */
  class Griglia{
    constructor(c,el){this.c=c;this.el=el;this.bl=[];K.blocca(el);this.prendi(true)}
    /* mette i riquadri scelti nelle preferenze: quelli che ci sono gia' si spostano, gli altri nascono */
    prendi(subito){const S=scelti(this.c),V=new Map(this.bl.map(b=>[b.id,b]));this.pc=pc();this.chi=S.map(x=>x.join("-")).join();
      this.bl=S.map(([id,z])=>{const b=V.get(id);V.delete(id);if(!b)return new Riq(this,id,z);if(b.z!==z&&b.d.z.includes(z)){b.z=z;b.riempi()}return b});
      V.forEach(b=>{if(subito||!M.visto(this.el)){M.vivi.delete(b);b.el.remove()}else b.svanisci()});this.disponi(subito)}
    get N(){return this.pc?4:2}
    largo(){return this.el.clientWidth||$("main>.page:not([hidden])").clientWidth}
    alt(b){if(this.c==="un"){const d=b.d;if(d.mis&&b.el){const w=(b.z==="s"?this.U:2*this.U+GAP())+"px",k=w+b.z+b.txt;if(b.mk!==k){const m=$(".n-in:not(.mv)>.u-m",b.el);
        /* appena nato il riquadro e' largo zero, e WebKit (l'iPhone) tiene da parte l'altezza delle righe di allora: sotto al programma restava un buco. Quando la larghezza cambia, il contenuto si impagina da capo */
        if(b.wt!==w){b.wt=w;b.el.style.setProperty("--wt",w);if(m&&!m.contains(document.activeElement)){m.style.display="none";m.offsetHeight;m.style.display=""}}
        if(m&&m.offsetHeight){b.mh=m.offsetHeight;b.mk=k}}if(b.mh)return b.mh}return d.a?d.a(b.z):this.pc&&b.z!=="s"?b.z==="l"?316:150:126}return this.pc?b.z==="l"?2*this.RH+16:this.RH:b.d.a?b.d.a(b.z):126}
    /* sul computer le righe si allargano per riempire lo schermo */
    righe(){if(!this.pc)return;if(this.c==="og"||this.c==="un"){this.RH=178;return}const d=K.dito();if(d&&d.b)return;this.RH=152;const n=Math.max(1,Math.round((this.impagina(this.bl).H+16)/168));this.RH=lim(Math.floor((innerHeight-(mod?268:112)-(n-1)*16)/n),mod?126:152,236)}
    /* ogni riquadro va nel primo posto libero piu' in alto; i buchi si riempiono con quelli piccoli */
    impagina(L){const N=this.N,G=GAP(),U=(this.largo()-G*(N-1))/N,y=Array(N).fill(0),bu=[],R={};this.U=U;
      for(const b of L){const w=b.z==="s"?1:2,h=this.alt(b);let c=0,Y=0;
        if(w===1){const j=bu.findIndex(k=>h<=k.h+.5);if(j>=0){const k=bu[j];c=k.c;Y=k.y;k.y+=h+G;k.h-=h+G;if(k.h<60)bu.splice(j,1)}else{y.forEach((v,i)=>{if(v<y[c]-.5)c=i});Y=y[c];y[c]+=h+G}}
        else{let m=1e9;for(let i=0;i<N-1;i++){const v=Math.max(y[i],y[i+1]);if(v<m-.5){m=v;c=i}}Y=m;for(const j of [c,c+1])if(y[j]<Y-.5)bu.push({c:j,y:y[j],h:Y-y[j]-G});y[c]=y[c+1]=Y+h+G}
        R[b.id]={x:c*(U+G),y:Y,w:w===1?U:2*U+G,h}}
      R.H=Math.max(0,...y)-G;return R}
    disponi(subito,salta){this.righe();const R=this.impagina(this.bl);for(const b of this.bl)if(b!==salta)b.va(R[b.id],subito);this.el.style.height=Math.max(0,R.H)+"px";this.w0=this.largo();return R}
    trova(id){return this.bl.find(b=>b.id===id)}
    salva(){this.chi=this.bl.map(b=>b.id+"-"+b.z).join();clearTimeout(this.t);this.t=setTimeout(()=>this.scrivi(),900)}
    scrivi(){if(!this.t)return;clearTimeout(this.t);this.t=0;K.prefVa({[posto(this.c)]:this.chi?this.chi.split(","):[]})}
    rileggi(){const f=document.activeElement;for(const b of this.bl){const d=b.el.contains(f)&&f!==b.el;if(d&&f.matches("textarea"))continue;const n=d&&f.dataset.nf;b.riempi();if(n&&!f.isConnected){const c=$(`.n-in:not(.mv) [data-nf="${n}"]`,b.el);if(c)c.focus({preventScroll:true})}}}
  }
  /* le tre Home: Oggi, Turni, Impegni */
  const DOVE={un:"#nun",og:"#nog",tu:"#ntu",im:"#nim"},diT=t=>t==="impegni"?"im":t==="arrivo"?window.UNO?"un":"og":"tu";
  const GR={},gri=()=>GR[diT(P.tab)];
  /* hai scelto un altro giorno: cambiano solo i riquadri del giorno */
  Casa.ogGiorno=()=>{const g=GR.un||GR.og;if(!g)return;const f=document.activeElement;if(f&&f.dataset&&f.dataset.nn&&g.el.contains(f))f.blur();g.bl.forEach(b=>{if(b.d.gg)b.riempi()});g.disponi(!M.visto(g.el))};
  /* la chiama app.html ogni volta che cambia qualcosa; la pagina puo' anche non vedersi */
  Casa.home=t=>{const c=diT(t),el=$(DOVE[c]);if(!el||!P.VISTA||c==="og"&&P.attesa)return;K.contiVia();if(c==="im")categorie();el.parentNode.classList.toggle("n-att",P.attesa);
    if(P.attesa){if(!el.firstChild)el.innerHTML=`<section class="n-hero"><div><p>${esc(P.hiWord())}</p><h2>${P.NOK?"I dati non sono disponibili":"Carico i tuoi dati…"}</h2><p>${P.NOK?"Riapri la pagina tra poco":"Un attimo solo"}</p></div></section>`;return}
    let g=GR[c];const nuovo=!g;
    if(nuovo){K.arrivati(el,()=>{g=GR[c]=new Griglia(c,el)});if(LARGA)LARGA.observe(el);if(M.visto(el)&&Casa.partita)K.cascata(c==="un"?el.closest(".page"):el.parentNode,0);return}
    if(mod===c||g.t){g.rileggi();return}
    if(g.pc!==pc()||scelti(c).map(x=>x.join("-")).join()!==g.chi)g.prendi(g.pc!==pc());
    g.rileggi();g.disponi(!M.visto(el))};
  Casa.vista=p=>{if(p.dataset.page==="riepilogo")Casa.riepVista();const t=p.dataset.page,g=GR[diT(t)];if((t==="miei"||t==="impegni"||t==="arrivo")&&g)g.disponi(true)};
  addEventListener("resize",()=>{for(const c in GR){const g=GR[c];if(!g.el.getClientRects().length)continue;if(g.pc!==pc())g.prendi(true);else if(pc()||Math.abs(g.largo()-g.w0)>1)g.disponi(true)}});

  /* sul computer la Home cambia larghezza anche a finestra ferma, quando si apre o si chiude il pannello */
  const LARGA=window.ResizeObserver&&new ResizeObserver(()=>{for(const c in GR){const g=GR[c];if(g.pc&&pc()&&g.el.getClientRects().length&&Math.abs(g.largo()-g.w0)>1)g.disponi(true)}});

  /* ================================ le categorie in alto, negli Impegni ================================
     un tocco le accende o le spegne; tenendo premuto, o in modifica, si cambiano; + Nuova ne crea una */
  function categorie(){const el=$("#ncat");if(!el)return;const s=Casa.spente()||{},L=P.cats(),cw=P.puoi(),k=L.map(c=>c.id+c.nome+c.col).join("|")+cw;
    if(el.__k!==k){el.__k=k;el.innerHTML=`<div class="lgrow">${L.map(c=>`<button type="button" class="lgc on" data-ncat="${esc(c.id)}" style="--pc:${c.col}"><i></i>${esc(c.nome)}</button>`).join("")}${cw?'<button type="button" class="lgc nuo" data-ncats="1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>Nuova</button>':""}</div>`}
    $$("[data-ncat]",el).forEach(b=>{const on=!s[b.dataset.ncat];b.classList.toggle("on",on);b.setAttribute("aria-pressed",String(on))})}
  Casa.categorie=categorie;
  document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-ncat],[data-ncats]");if(!t||t.closest(".mv"))return;
    if(t.dataset.ncats||mod){P.catsOpen(t.dataset.ncat);return}
    const id=t.dataset.ncat,on=t.getAttribute("aria-pressed")!=="true";t.classList.toggle("on",on);t.setAttribute("aria-pressed",String(on));K.spenteVa(id)});

  /* ================================ personalizza ================================
     in alto una barra di vetro, in basso il vassoio con i riquadri che non hai messo */
  const barra=()=>{let b=$("#nbar");if(!b){b=K.crea('<div id="nbar" class="n-bar n-ve"><div><b></b><small>Trascina, ingrandisci o togli</small></div><button type="button" class="n-ok1" data-na="fine">Fatto</button></div>');document.body.append(b)}return b};
  const vaso=()=>{let v=$("#nvas");if(!v){v=K.crea(`<div id="nvas" class="n-vas n-ve"><div class="n-vh"><h3></h3><button type="button" data-na="wbase">Ripristina</button></div><div class="n-vs"></div>${window.UNO?`<div class="u-tin" role="radiogroup" aria-label="Colore principale"><span>Colore</span>${Tinta.L.map(c=>`<button type="button" role="radio" data-utin="${c[0]}" aria-checked="${c[0]===Tinta.ora()}" aria-label="${c[1]}" style="--c:${c[2]}"><i>${ic("ok")}</i></button>`).join("")}</div>`:""}<div class="n-via">${ic("cestino")}<span>Togli da qui</span></div></div>`);document.body.append(v);K.blocca(v)}return v};
  function vassoio(entra){const g=gri(),v=vaso(),t=$(".n-vs",v),R={};$$(".n-pz",t).forEach(e=>{R[e.dataset.w]=e.getBoundingClientRect().left});const L=Object.keys(W[g.c]).filter(k=>ci(g.c,k)&&!g.trova(k)),x=t.scrollLeft;
    v.classList.toggle("vuo",!L.length);$("h3",v).textContent=L.length?"Tocca o trascina per aggiungere":"Li hai messi tutti";
    t.innerHTML=L.map(k=>`<button type="button" class="n-pz" data-na="wmetti" data-w="${k}">${q(W[g.c][k].i,W[g.c][k].c)}<span>${{pros:"Prossimo",riq:"Riquadri",con:"Conto",lib:"Liberi",ore:"Ore",fat:"Fatti",imp:"Impegni",ngg:"Nota",gio:"Giorni",res:"Resoconto",mim:"Mese impegni",mes:"Mese",pla:"Lavoro",per:"Per te",pgg:"Giorni",due:"In coppia",orm:"Ore del mese",rip:"Riposi",dmn:"Domani",set:"Settimana",fil:"Programma",pt:"In coppia"}[k]||esc(nomeW(W[g.c][k]))}</span></button>`).join("");t.scrollLeft=x;
    $$(".n-pz",t).forEach((e,i)=>{const p=R[e.dataset.w];if(entra)M.anima(e,[{opacity:0,transform:"translateY(40px) scale(.6)"},{opacity:1,transform:"none"}],"gioia",{delay:90+Math.min(i,7)*34});
      else if(p===undefined)M.spunta(e,0,.3);else{const d=p-e.getBoundingClientRect().left;if(Math.abs(d)>1)M.anima(e,[{transform:`translateX(${d}px)`},{transform:"none"}])}})}
  function modo(v){const g=gri();if(!!mod===v||(v&&(!g||!(P.tab==="miei"?P.TV==="home":P.tab==="arrivo"?true:P.tab==="impegni"&&P.impView==="casa"))))return;
    if(v&&!P.puoi()){P.appenaPuoi(()=>modo(true));return}
    mod=v?g.c:null;const H=document.body.classList;H.add("n-mot");H.toggle("n-mod",v);clearTimeout(modo.t);modo.t=setTimeout(()=>H.remove("n-mot"),600);
    const b=barra(),t=vaso();$("b",b).textContent={un:"La tua Home",og:"La tua pagina Oggi",tu:"Home dei turni",im:"Home degli impegni"}[g.c];b.inert=!v;t.inert=!v;
    /* in Oggi la settimana e il turno si fanno da parte: i riquadri salgono sotto alla barra */
    if(v&&/^(og|un)$/.test(g.c)&&!pc())document.body.style.setProperty("--su",Math.max(58,g.el.getBoundingClientRect().top+scrollY-$(".n-bar").offsetHeight-34)+"px");
    const pg=g.el.closest(".page");$$(":scope>.hday,:scope>.iswrow",pg).forEach(e=>{e.inert=v&&!pc()});if(g.c==="og")$("#oggi").inert=v;if(g.c==="un")$(".s-str",pg).inert=v;
    if(v){vassoio(true);if(!pc()&&scrollY>4&&!K.dito())window.scrollTo({top:0,behavior:M.RED.matches?"auto":"smooth"})}
    g.disponi();g.bl.forEach(x=>{if(!x.su){x.s.v+=v?-1.3:1;M.vivo(x)}$$(".n-tgl,.n-ang",x.el).forEach(y=>{y.tabIndex=v?0:-1})});
    if(!v){if(document.activeElement&&document.activeElement.blur&&g.el.contains(document.activeElement))document.activeElement.blur();g.scrivi()}
    P.sideSoon()}
  Casa.inModifica=()=>!!mod;Casa.fineModifica=()=>{if(mod)modo(false)};
  addEventListener("pagehide",()=>{for(const c in GR)GR[c].scrivi()});
  /* un'icona del vassoio diventa un riquadro: parte piccola, da dov'e' il dito */
  function nasce(g,id,x,y){const b=new Riq(g,id,W[g.c][id].z[0]),p=g.impagina([...g.bl,b])[id],r=g.el.getBoundingClientRect();b.W.set(p.w);b.H.set(p.h);b.X.set(x-r.left-p.w/2);b.Y.set(y-r.top-p.h/2);b.s.set(50/Math.max(p.h,100));
    const v=K.crea(`<i class="n-q n-velo" style="--c:${b.d.c}">${ic(b.d.i)}</i>`);b.el.append(v);M.poi(M.anima(v,[{opacity:1},{opacity:0}],"morbida",{delay:50,fill:"both"}),()=>v.remove());b.tick(.001);return b}
  /* quello appena messo o ingrandito resta sopra al vassoio */
  function mostra(g,p){const y=g.el.getBoundingClientRect().top+p.y+p.h+182-innerHeight;if(y>1)window.scrollBy({top:y,behavior:M.RED.matches?"auto":"smooth"})}
  function togli(b){const g=b.g;g.bl=g.bl.filter(x=>x!==b);b.svanisci();g.disponi();vassoio();g.salva()}
  function misura(b,z){if(b.z===z)return;b.z=z;b.riempi();M.vibra(6)}
  Object.assign(AZ,{
    modo:()=>modo(!mod),fine:()=>modo(false),
    wvia:e=>{const g=gri(),b=g&&g.trova(e.closest(".n-w").dataset.w);if(b){M.vibra(8);togli(b)}},
    wmis:e=>{const g=gri(),b=g&&g.trova(e.closest(".n-w").dataset.w);if(b){const Z=b.d.z;misura(b,Z[(Z.indexOf(b.z)+1)%Z.length]);mostra(g,g.disponi()[b.id]);g.salva()}},
    wmetti:e=>{const g=gri(),r=$(".n-q",e).getBoundingClientRect(),b=nasce(g,e.dataset.w,r.left+r.width/2,r.top+r.height/2);g.bl.push(b);const p=g.disponi();b.s.to(1);vassoio();M.vibra(8);mostra(g,p[b.id]);g.salva()},
    /* di nuovo i riquadri del primo giorno */
    wbase:()=>{const g=gri(),S=scelti(g.c,true),V=new Map(g.bl.map(b=>[b.id,b]));M.vibra(8);g.bl=S.map(([id,z])=>{let b=V.get(id);V.delete(id);if(b){misura(b,z);return b}const r=g.el.getBoundingClientRect();b=nasce(g,id,r.left+r.width/2,innerHeight-90);b.s.to(1);return b});V.forEach(b=>b.svanisci());g.disponi();vassoio();g.salva()}});

  /* ================================ in mano ================================ */
  /* gli altri fanno posto mentre lo sposti; sopra al vassoio si toglie */
  function solleva(g,b,nuovo){const w=b.g,v=vaso();g.on=true;g.b=b;g.gr=w;b.su=true;b.s.to(1.045);b.alza();b.X.tipo("dito");b.Y.tipo("dito");const r=w.el.getBoundingClientRect();
    g.ox=nuovo?b.W.x/2:lim(g.cx-r.left-b.X.x,20,b.W.x-20);g.oy=nuovo?b.H.x/2:lim(g.cy-r.top-b.Y.x,14,b.H.x-14);g.fu=!!nuovo;v.classList.toggle("del",!nuovo);document.documentElement.classList.add("n-pre");M.vibra(12);
    g.tick=()=>{if(K.dito()!==g)return false;const r=w.el.getBoundingClientRect(),k=v.getBoundingClientRect(),su=g.cy>k.top-6&&g.cx>k.left&&g.cx<k.right,alto=pc()?70:110,s=su?0:g.cy<alto?-lim((alto-g.cy)/6,0,11):g.cy>k.top-46?lim((g.cy-k.top+46)/5,0,9):0;if(s&&!g.fu)window.scrollBy(0,s);
      b.X.to(g.cx-r.left-g.ox);b.Y.to(g.cy-r.top-g.oy);M.vivo(b);
      if(su!==g.hot){g.hot=su;b.s.to(su?.34:1.045);v.classList.toggle("hot",su&&!nuovo);if(su&&w.bl.includes(b)){w.bl=w.bl.filter(x=>x!==b);w.disponi()}M.vibra(6)}
      if(!su){g.fu=false;const cx=g.cx-r.left-g.ox+b.W.t/2,cy=g.cy-r.top-g.oy+b.H.t/2,al=w.bl.filter(x=>x!==b),i0=w.bl.indexOf(b);let best=-1,bd=1e9,d0=1e9;
        for(let j=0;j<=al.length;j++){const L=al.slice();L.splice(j,0,b);const p=w.impagina(L)[b.id],x=Math.hypot(p.x+p.w/2-cx,p.y+p.h/2-cy);if(j===i0)d0=x;if(x<bd-.5){bd=x;best=j}}
        if(best!==i0&&(i0<0||bd<d0-14)){al.splice(best,0,b);w.bl=al;const R=w.disponi(false,b);b.W.to(R[b.id].w);b.H.to(R[b.id].h);M.vibra(4)}}
      return true};
    M.vivo(g)}
  function posa(g){const b=g.b,w=g.gr;b.su=false;if(b.gh)b.gh.classList.add("giu");vaso().classList.remove("del","hot");document.documentElement.classList.remove("n-pre");b.X.tipo([250,24]);b.Y.tipo([250,24]);b.r.to(0);b.s.to(1);
    if(!w.bl.includes(b)){if(g.nuovo){b.svanisci();w.disponi();vassoio()}else togli(b);return}
    w.disponi();if(g.nuovo)vassoio();w.salva();M.vibra(8)}
  const cerca=t=>{const e=t.closest(".n-w");if(!e||e.classList.contains("copia"))return null;const g=GR[e.closest("#nun")?"un":e.closest("#nim")?"im":e.closest("#nog")?"og":"tu"];return g&&g.trova(e.dataset.w)};
  Casa.gesti.push(
    /* un pezzo del vassoio */
    (e,t)=>{const z=t.closest(".n-pz");if(!z||!mod)return null;return {muovi(dx,dy){if(this.on)return;if(this.t?dy<-8&&-dy>Math.abs(dx)*.6:Math.hypot(dx,dy)>6){const b=nasce(gri(),z.dataset.w,this.cx,this.cy);this.nuovo=true;z.style.opacity=0;solleva(this,b,true)}},fine(){if(this.on)posa(this)}}},
    /* l'angolo: si ingrandisce sotto il dito */
    (e,t)=>{const a=t.closest(".n-ang");if(!a||!mod)return null;const b=cerca(t);if(!b)return false;const g=b.g,w0=b.W.x,h0=b.H.x;b.W.tipo([700,46]);b.H.tipo([700,46]);b.el.classList.add("su");
      return {muovi(dx,dy){if(!this.on&&Math.hypot(dx,dy)<4)return;this.on=true;const U=g.U,G=GAP(),w=lim(w0+dx,U*.85,U*2+G+14),mis={};let bz=b.z,bd=1e9;for(const z of b.d.z){const h=g.alt({z,d:b.d}),x=Math.hypot(w-(z==="s"?U:2*U+G),(h0+dy-h)*.8);mis[z]=h;if(x<bd){bd=x;bz=z}}
          const hs=Object.values(mis);if(bz!==b.z){misura(b,bz);const R=g.disponi(false,b);b.X.to(R[b.id].x);b.Y.to(R[b.id].y)}
          b.W.to(w);b.H.to(lim(h0+dy,Math.min(...hs)*.88,Math.max(...hs)+14));M.vivo(b)},
        fine(){b.el.classList.remove("su");b.W.tipo([300,24]);b.H.tipo([300,24]);const R=g.disponi();if(this.on)mostra(g,R[b.id]);g.salva()}}},
    /* un riquadro: si tiene premuto per personalizzare, poi si trascina. Quando la modifica e' aperta col mouse basta spostarlo */
    (e,t)=>{if(!t.closest(".n-w")||t.closest(".n-tgl")||(!mod&&t.closest("textarea")))return null;const b=cerca(t);if(!b||!P.puoi())return null;if(!mod){b.s.to(.968);M.vivo(b)}
      return {ms:mod?(e.pointerType==="mouse"?1e6:130):420,tieni(){if(!mod)modo(true);solleva(this,b)},
        muovi(dx,dy){if(this.on||Math.hypot(dx,dy)<8)return;if(mod&&!this.t){solleva(this,b);return}clearTimeout(this.w);this.fermo=true;b.s.to(1);M.vivo(b)},
        fine(){b.s.to(1);M.vivo(b);if(this.on)posa(this)}}});

  /* ================================ un tocco ================================ */
  document.addEventListener("click",e=>{const w=e.target.closest&&e.target.closest(".n-w");if(!w||mod||w.closest(".mv")||e.target.closest("button,textarea"))return;
    const g=e.target.closest("[data-vk]");if(g){M.vibra(5);M.batte(g,.86);Casa.og.vai(g.dataset.vk);if($("#oggi").getBoundingClientRect().top<0)window.scrollTo({top:0,behavior:M.RED.matches?"auto":"smooth"});return}
    const b=cerca(w);if(b&&b.d.va){M.vibra(4);b.d.va(b)}});
  document.addEventListener("keydown",e=>{const t=e.target;if(e.key==="Escape"&&mod){modo(false);return}
    if(!t.matches||!t.matches(".n-w"))return;const b=cerca(t);if(!b)return;
    if((e.key==="Enter"||e.key===" ")&&!mod){e.preventDefault();if(b.d.va)b.d.va(b);return}
    const f={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[e.key],g=b.g;if(f&&mod){e.preventDefault();e.stopPropagation();const i=g.bl.indexOf(b),j=i+f;if(j>=0&&j<g.bl.length){g.bl.splice(j,0,g.bl.splice(i,1)[0]);g.disponi();g.salva()}}});
})();
