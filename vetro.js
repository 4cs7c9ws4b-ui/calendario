/* Le pillole di vetro, quella in basso e quella in alto (#suv), come nell'Orologio di iOS: al centro il vetro e' satinato, dietro si vedono i colori ma non le parole; vicino al bordo e' nitido e quello che passa si piega.
   Safari non sa piegare lo sfondo vero, quindi sotto al vetro c'e' una copia della pagina, ferma al suo posto, e si piega quella.
   La copia segue la pagina mentre scorri (in alto, in basso e di lato) e si rifa' quando la pagina cambia.
   Sull'iPhone pero' il filtro che piega e sfuma non parte (WebKit 313914): la copia resterebbe nitida, con le scritte doppie. Li' il vetro e' satinato e basta (.satin), con la sfocatura vera del telefono. */
(function(){
  const MAIN=document.querySelector("main"),NS="http://www.w3.org/2000/svg",SAT=!!window.CSS&&(CSS.supports("-webkit-touch-callout","none")||CSS.supports("font","-apple-system-body"));let N=0;
  /* quanto si sposta ogni punto: niente al centro, sempre di piu' verso il bordo, dove l'immagine torna indietro come in uno specchio curvo */
  const FASCIA=.80,FORZA=.70;
  function mappa(w,h){const q=2,W=Math.round(w*q),H=Math.round(h*q),c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d"),I=g.createImageData(W,H),r=H/2,D=FORZA*r;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const cx=Math.max(r,Math.min(W-r,x+.5)),dx=x+.5-cx,dy=y+.5-r,d=Math.hypot(dx,dy)||1e-6,t=Math.max(0,Math.min(1,(d/r-(1-FASCIA))/FASCIA)),s=1-Math.sqrt(1-t*t*.985),i=(y*W+x)*4;
      I.data[i]=Math.round(127.5-dx/d*s*127.5);I.data[i+1]=Math.round(127.5-dy/d*s*127.5);I.data[i+2]=128;I.data[i+3]=255}
    g.putImageData(I,0,0);const u=c.toDataURL();
    /* dove il vetro resta nitido: un filo lungo il bordo, che sfuma verso l'interno */
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const cx=Math.max(r,Math.min(W-r,x+.5)),b=(r-Math.hypot(x+.5-cx,y+.5-r))/q,i=(y*W+x)*4;I.data[i]=I.data[i+1]=I.data[i+2]=255;I.data[i+3]=Math.round(255*.7*Math.max(0,Math.min(1,1-(b-1)/3)))}
    g.putImageData(I,0,0);return {u,b:c.toDataURL(),s:D/q*2}}
  window.Vetro=function(w,_,largo){const su=w.id==="suv";if(SAT){w.classList.add("live","vetro","satin");return}
    const id="vetro"+ ++N,svg=document.createElementNS(NS,"svg");svg.setAttribute("aria-hidden","true");svg.style.cssText="position:absolute;width:0;height:0;overflow:hidden";
    const lg=document.createElement("div"),dn=document.createElement("div");lg.className="gl vt";dn.className="vt-d";lg.append(dn);if(largo){lg.style.width=largo+"px";lg.style.right="auto"}w.prepend(lg);document.body.append(svg);w.classList.add("live","vetro");
    let L=null,mis="",t=0,corre=0,copia=null,P=[];
    function filtro(){const a=largo||w.offsetWidth,b=w.offsetHeight,k=a+"x"+b;if(!a||!b||k===mis)return;mis=k;const m=mappa(a,b);
      svg.innerHTML=`<filter id="${id}" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feImage href="${m.u}" x="0" y="0" width="${a}" height="${b}" preserveAspectRatio="none" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="${m.s.toFixed(2)}" xChannelSelector="R" yChannelSelector="G" result="p"/><feGaussianBlur in="p" stdDeviation="1.4" result="e"/><feGaussianBlur in="p" stdDeviation="7"/><feComponentTransfer><feFuncA type="linear" slope="6"/></feComponentTransfer><feColorMatrix type="saturate" values="1.7" result="s"/><feImage href="${m.b}" x="0" y="0" width="${a}" height="${b}" preserveAspectRatio="none" result="o"/><feComposite in="e" in2="o" operator="in" result="f"/><feMerge><feMergeNode in="s"/><feMergeNode in="f"/></feMerge></filter>`;
      const im=new Image;im.onload=()=>{lg.style.filter=lg.style.webkitFilter="none";requestAnimationFrame(()=>{lg.style.filter=lg.style.webkitFilter=`url(#${id})`})};im.src=m.u}
    /* la copia: solo la schermata che si vede; degli elenchi che scorrono di lato solo le pagine vicine */
    function rifai(){if(!w.getClientRects().length||largo&&!document.documentElement.classList.contains("vv-mini"))return;const p=[...MAIN.children].filter(e=>e.classList.contains("page")&&!e.hidden&&!e.classList.contains("n-lato"))[0];if(!p)return;filtro();
      const S=[...p.querySelectorAll("*")].filter(e=>e.scrollWidth>e.clientWidth+4&&e.clientWidth>200&&/auto|scroll/.test(getComputedStyle(e).overflowX)),R=[];
      S.forEach((e,i)=>{e.__vt=i});
      const clona=n=>{const c=n.cloneNode(false);if(n.nodeType!==1)return c;
        if(n.__vt!==undefined&&S[n.__vt]===n){const W=n.clientWidth,x=n.scrollLeft,g=document.createElement("div");c.style.overflow="hidden";c.style.position="relative";c.style.height=n.offsetHeight+"px";c.style.display="block";g.style.cssText="position:absolute;inset:0;overflow:visible;padding:0;max-width:none";
          const l0=n.getBoundingClientRect().left;for(const f of n.children){const r=f.getBoundingClientRect(),o=r.left-l0+x;if(o>x+2*W||o+r.width<x-W)continue;const d=clona(f);if(!d.style)continue;d.style.position="absolute";d.style.left=o+"px";d.style.top=r.top-n.getBoundingClientRect().top+"px";d.style.width=r.width+"px";d.style.margin="0";g.append(d)}
          c.append(g);R.push([n,g,x]);return c}
        if(/^(SCRIPT|TEXTAREA)$/.test(n.tagName))return n.tagName==="TEXTAREA"?Object.assign(c,{value:n.value}):document.createTextNode("");
        if(n.classList.contains("mv")||n.hidden)return document.createTextNode("");
        /* i nomi stanno gia' sopra al vetro: qui resta solo il loro posto */
        if(su&&n.classList.contains("iswrow")){c.style.cssText+=`;visibility:hidden;height:${n.offsetHeight}px`;return c}
        for(const f of n.childNodes)c.append(clona(f));return c};
      const c=clona(p);S.forEach(e=>{delete e.__vt});c.inert=true;c.removeAttribute("id");c.querySelectorAll("input,select,textarea,button,a").forEach(b=>{b.tabIndex=-1;b.removeAttribute("name")});
      if(p.id)c.id=p.id;c.style.cssText+=`;position:absolute;margin:0;left:0;top:0;width:${p.offsetWidth}px;height:${p.offsetHeight}px;transform-origin:0 0`;dn.replaceChildren(c);copia=c;L=p;P=R;w.classList.remove("stale");segui()}
    function segui(){if(!copia||!L.isConnected)return;const a=L.getBoundingClientRect(),k=su?{left:w.offsetLeft,top:w.offsetTop}:w.getBoundingClientRect(),s=largo||su?1:k.width/(w.offsetWidth||1)||1;
      copia.style.transform=`translate(${((a.left-k.left)/s).toFixed(2)}px,${((a.top-k.top)/s).toFixed(2)}px)`;for(const [n,g] of P)g.style.transform=`translateX(${-n.scrollLeft}px)`}
    const dopo=(n)=>{clearTimeout(t);t=setTimeout(prova,n)};
    /* si rifa' appena la pagina e' ferma: mai mentre il dito si muove */
    function prova(){if(!w.isConnected)return;if(window.__touching||Date.now()-corre<130){dopo(90);return}rifai()}
    new MutationObserver(M=>{let g=false;for(const m of M){const e=m.target.nodeType===1?m.target:m.target.parentElement;if(m.type==="attributes"&&m.attributeName==="style")continue;if(e){g=true;if(m.attributeName==="hidden"&&e.classList.contains("page"))w.classList.add("stale")}}if(g)dopo(w.classList.contains("stale")?60:140)}).observe(MAIN,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:["class","hidden","aria-checked","aria-selected","aria-pressed"]});
    new MutationObserver(()=>dopo(60)).observe(document.documentElement,{attributes:true,attributeFilter:largo?["data-theme","data-disp","class"]:["data-theme","data-disp"]});
    let rf=0,fin=0;const muovi=()=>{corre=Date.now();if(!rf)rf=requestAnimationFrame(()=>{rf=0;segui()});clearTimeout(fin);if(P.some(([n,,x])=>Math.abs(n.scrollLeft-x)>n.clientWidth*.6))fin=setTimeout(prova,120)};
    window.addEventListener("scroll",muovi,{capture:true,passive:true});window.addEventListener("resize",()=>dopo(120));
    /* dopo un'animazione le cose sono al loro posto: si riallinea */
    for(const n of ["animationend","transitionend"])MAIN.addEventListener(n,()=>{clearTimeout(fin);fin=setTimeout(segui,40)},true);
    if(window.ResizeObserver)new ResizeObserver(()=>{filtro();segui()}).observe(w);
    rifai();[400,1200].forEach(n=>setTimeout(rifai,n));return {sync:segui,build:rifai}};
  /* scorrendo la barra si stringe in un tondo: anche quello e' vetro */
  addEventListener("load",()=>{const m=document.getElementById("mini");if(m&&innerWidth<1000)Vetro(m,true,62);
    /* quella in alto sta dietro a Oggi, Turni e Impegni: si vede quando scorri, larga quanto le tre voci */
    const s=document.createElement("div"),largo=()=>{const i=[...MAIN.querySelectorAll(".page:not(.mv)>.iswrow>.isw")].find(x=>x.offsetWidth);if(i)s.style.width=(i.offsetWidth*.8+18.6).toFixed(1)+"px"};s.id="suv";s.setAttribute("aria-hidden","true");const f=document.createElement("div");f.id="suf";f.setAttribute("aria-hidden","true");document.body.append(f,s);largo();
    addEventListener("resize",largo);if(document.fonts)document.fonts.ready.then(largo);if(innerWidth<1000)Vetro(s)});
})();
