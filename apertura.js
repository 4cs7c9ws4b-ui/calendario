/* L'apertura: il calendario dell'icona apre gli occhi, sorride e fa l'occhiolino mentre l'app si prepara (lo fa il CSS, su #nape), poi vola al posto della tua foto e da li' si apre l'app.
   Succede una volta per avvio, solo se l'app ha gia' i tuoi dati; toccando si salta, e si spegne da Personalizza. */
(function(){
  const Casa=window.Casa,K=Casa.k,{M,P,$,$$,lim}=K,DISEGNO=1230,VOLO=210,APRE=620;
  const dolce=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;
  const foto=()=>$$(".hav").find(x=>x.getClientRects().length&&!x.closest(".mv,.dlens"));

  /* insieme alla pagina entrano anche testata, selettore e barra (sul computer il menu) */
  function entra(p,d){K.cascata(p,d);
    const su=(L,k0,j,t)=>L.forEach((e,i)=>e&&M.anima(e,[Object.assign({opacity:0},k0),{opacity:1,transform:"none",translate:"none"}],t||"morbida",{delay:d+j+i*34}));
    if(P.dk()){su([$(".side")],{transform:"translateX(-24px)"},0);su($$(".side>*,.side .sdn:not([hidden])>.sdi"),{translate:"-14px 0"},40);su($$(".phd>*"),{translate:"0 -10px"},60);return}
    const s=$(":scope>.iswrow",p),t=$(".thm"),B=[$$("#dock,#idock").find(x=>x.getClientRects().length),$(".dlens")];
    M.lettere($(":scope>.hday .hg",p),d+60,380);su([$(":scope>.hday .hdt",p)],{translate:"0 6px"},30);su([s],{translate:"0 -10px"},60);su([t],{scale:".6"},110,"gioia");
    B.forEach(e=>e&&M.anima(e,[{opacity:0,translate:"0 70px",scale:".92"},{opacity:1,translate:"none",scale:"1"}],"gioia",{delay:d+180}));
    if(B[0])$$(":scope>button",B[0]).forEach((e,i)=>M.anima(e,[{opacity:0,translate:"0 16px"},{opacity:1,translate:"none"}],"gioia",{delay:d+270+i*46}))}

  Casa.parte=p=>{const e=$("#nape");
    if(!e||document.hidden||M.RED.matches||getComputedStyle(e).visibility==="hidden"){if(e)e.remove();entra(p,40);return}
    try{sessionStorage.setItem("turni-apre","1")}catch(x){}
    const m=$(".n-simb",e),c=$(".n-cop",e),a0=e.getAnimations?e.getAnimations({subtree:true})[0]:null;
    const o={t:a0&&+a0.currentTime||0,v:0,x:new M.Molla(0,[150,22],.2),y:new M.Molla(0,[205,26],.2),s:new M.Molla(1,[170,23],.003),
      vola(){if(o.via)return;const f=o.f=foto(),r=f&&f.getBoundingClientRect(),q=m.getBoundingClientRect(),W=innerWidth,H=innerHeight;o.via=true;o.W=W;o.H=H;
        /* senza foto (l'indirizzo apriva un'altra pagina) il cerchio si apre dal centro */
        o.ax=r?r.left+r.width/2:W/2;o.ay=r?r.top+r.height/2:H/2;o.G=Math.hypot(Math.max(o.ax,W-o.ax),Math.max(o.ay,H-o.ay))+4;
        o.cx=q.left+q.width/2;o.cy=q.top+q.height/2;o.x.to(o.ax-o.cx);o.y.to(o.ay-o.cy);o.s.to(r?r.width/q.width:.4);if(f)f.style.visibility="hidden";
        M.anima($("p",c),[{opacity:1,transform:"none"},{opacity:0,transform:"translateY(10px)"}],"scatto",{duration:150,easing:"ease-out",fill:"forwards"});
        M.anima($(":scope>i",m),[{opacity:0},{opacity:1}],"scatto",{duration:200,delay:90,fill:"both"})},
      tick(dt){dt=Math.min(dt,.05);o.t+=dt*1000;if(!o.via&&o.t>=DISEGNO)o.vola();if(!o.via)return true;
        o.v+=dt*1000;M.passi(dt,o.x,o.y,o.s);m.style.transform=`translate3d(${o.x.x.toFixed(2)}px,${o.y.x.toFixed(2)}px,0) scale(${o.s.x.toFixed(4)})`;
        if(o.v<VOLO)return true;
        if(!o.ap){o.ap=true;e.style.pointerEvents="none";entra(p,0)}
        /* il cerchio nasce sotto al simbolo, anche se sta ancora arrivando */
        const r=o.G*dolce(lim((o.v-VOLO)/APRE,0,1)),R=r.toFixed(1),D=(2*r).toFixed(1),X=o.cx+o.x.x,Y=o.cy+o.y.x;
        c.style.clipPath=`path(evenodd,"M0 0H${o.W}V${o.H}H0ZM${(X-r).toFixed(1)} ${Y.toFixed(1)}a${R} ${R} 0 1 0 ${D} 0a${R} ${R} 0 1 0 -${D} 0Z")`;
        if(o.v>VOLO+230&&!o.fuori){o.fuori=true;if(o.f){o.f.style.visibility="";M.anima(o.f,[{opacity:0,transform:"scale(.7)"},{opacity:1,transform:"none"}],"gioia")}
          M.anima(m,[{opacity:1},{opacity:0}],"scatto",{duration:190,easing:"ease-out",fill:"forwards"})}
        if(o.v<VOLO+APRE)return true;
        e.remove();return false}};
    e.style.animation="none";e.addEventListener("pointerdown",()=>o.vola());M.vivo(o)};
})();
