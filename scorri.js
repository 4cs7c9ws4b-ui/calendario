/* Sul telefono si passa fra In arrivo, Turni e Impegni anche scorrendo di lato: la schermata accanto arriva sotto al dito, la testata e il selettore restano fermi
   e la pillola va insieme al dito. Quando lasci, una molla la porta al suo posto con la velocita' che aveva: da quel momento e' gia' la schermata vera.
   Vale per In arrivo e per le due Home; negli altri schermi il dito di lato cambia mese o settimana, come sempre. */
(function(){
  const Casa=window.Casa,K=Casa.k,{M,P,$,$$,lim}=K;
  const V=window.UNO?["arrivo","miei"]:["arrivo","miei","impegni"],Z=V.length-1,GAP=18;
  const quale=()=>P.dk()||Casa.inModifica()?-1:P.tab==="arrivo"?0:P.tab==="miei"&&P.TV==="home"?1:P.tab==="impegni"&&P.impView==="casa"?2:-1;
  const pag=i=>$(`main>.page[data-page="${V[i]}"]`);
  let S=null;

  class Corsa{
    constructor(i,resto){const p=pag(i),r=p.getBoundingClientRect(),s=$(":scope>.iswrow",p);this.da=this.i=i;this.r=r;this.w=r.width+GAP;this.b=resto;this.el={[i]:p};this.x=new M.Molla(resto,"pagina",.4);
      /* se la testata e' gia' scorsa via, la schermata nuova comincia sotto al selettore fermo in alto: non salta niente */
      s.style.position="relative";s.style.top="0";const y0=s.getBoundingClientRect().top+scrollY;s.style.position=s.style.top="";
      this.sy=scrollY;this.sy1=Math.min(this.sy,Math.max(0,y0-(parseFloat(getComputedStyle(s).top)||8)));
      p.classList.add("n-corre");this.pillola()}
    /* le misure delle voci del selettore, per portare la pillola a meta' strada fra due */
    pillola(){const s=$(":scope>.iswrow",this.el[this.i]);this.pi=$(".iswp",s);P.swPlace(s,true);this.pi.style.transition="none";this.B=$$("[data-sw]",s).map(b=>[b.offsetLeft,b.offsetWidth])}
    /* la schermata accanto, gia' aggiornata e sulla sua Home, ferma di fianco */
    vicino(j){for(const k in this.el)if(+k!==this.i&&+k!==j){this.riponi(+k)}
      if(j<0||j>Z||this.el[j])return;if(j===1&&P.TV!=="home")P.tvSet("home");if(j===2&&P.impView!=="casa")P.ivMette("casa");
      const p=this.el[j]=pag(j);P.dipingi(V[j]);this.fissa(p,this.r.top+this.sy-this.sy1);$$("textarea.n-nt",p).forEach(K.cresci);if(Casa.vista)Casa.vista(p)}
    fissa(p,y){p.classList.remove("n-corre");p.classList.add("mv","n-lato");p.style.cssText=`left:${this.r.left}px;top:${y}px;width:${this.r.width}px`;p.inert=true;p.hidden=false}
    libera(p){p.classList.remove("mv","n-lato","n-corre");p.style.cssText="";p.inert=false}
    riponi(k){const p=this.el[k];delete this.el[k];this.libera(p);p.hidden=true}
    segui(dx){let x=this.b+dx;const j=this.da+(x<0?1:-1);if(j<0||j>Z)x*=.3;this.vicino(j);this.x.set(x);this.scrivi()}
    scrivi(){const x=this.x.x,f=lim(this.da-x/this.w,0,Z),a=Math.floor(f),b=Math.min(Z,a+1),t=f-a,mix=i=>this.B[a][i]+(this.B[b][i]-this.B[a][i])*t;
      for(const k in this.el){const o=x+(k-this.da)*this.w;if(+k===this.i)this.el[k].style.setProperty("--x",o.toFixed(2)+"px");else this.el[k].style.transform=`translate3d(${o.toFixed(2)}px,0,0)`}
      this.pi.style.transform=`translateX(${mix(0).toFixed(2)}px)`;this.pi.style.width=mix(1).toFixed(2)+"px"}
    lascia(via,v){const l=this.x.x+v*.12,j=via?this.da:lim(this.da+(l<-this.w*.34?1:l>this.w*.34?-1:0),0,Z);
      if(j!==this.da&&this.el[j]){this.cambia(j);M.vibra(5)}
      this.x.v=v;this.x.to((this.da-this.i)*this.w);if(M.RED.matches)this.x.set(this.x.t);M.vivo(this)}
    /* la schermata accanto diventa quella vera, l'altra continua a scivolare via */
    cambia(j){const p=this.el[this.i],n=this.el[j];this.libera(n);n.classList.add("n-corre");
      Casa.scorre=true;try{P.showTab(V[j])}finally{Casa.scorre=false}
      this.i=j;this.fissa(p,this.r.top);window.scrollTo({top:this.sy1,behavior:"instant"});this.pillola();this.scrivi()}
    tick(dt){if(this.via)return false;const a=M.passi(dt,this.x);this.scrivi();if(!a)this.ferma();return a}
    /* quanto manca al suo posto, se la riprendi mentre si muove */
    resto(){return this.x.x-(this.da-this.i)*this.w}
    ferma(){this.via=true;for(const k in this.el)if(+k!==this.i)this.riponi(+k);const p=this.el[this.i];this.libera(p);P.swPlace($(":scope>.iswrow",p),true);if(S===this)S=null}
  }

  /* un elenco che scorre di lato da solo (luoghi, categorie) tiene il dito per se' */
  const daSe=t=>{for(let e=t;e&&!e.classList.contains("page");e=e.parentElement)if(e.scrollWidth>e.clientWidth+1&&/auto|scroll/.test(getComputedStyle(e).overflowX))return true;return false};
  /* sta davanti agli altri gesti e li lascia lavorare: tiene premuto un riquadro chi lo personalizza, scorre di lato chi cambia schermata */
  const io=(e,t)=>{const i=e.pointerType==="mouse"?-1:quale();if(i<0||e.clientX<20||e.clientX>innerWidth-20||!t.closest("main>.page:not(.mv)")||t.closest(".iswrow")||t===document.activeElement&&t.matches("textarea,input")||daSe(t))return null;
    let s=null;for(const f of Casa.gesti){if(f===io)continue;const r=f(e,t);if(r===false)return false;if(r){s=r;break}}
    const g=Object.assign({},s),muovi=g.muovi,fine=g.fine;
    g.muovi=function(dx,dy,ev){
      if(this.sw){this.sw.segui(dx-this.d0);return}
      const x=Math.abs(dx),y=Math.abs(dy);
      if(!this.on&&!this.alto){if(y>10&&y>x)this.alto=true;else if(x>10&&x>y*1.25){this.on=true;clearTimeout(this.w);const r=S?S.resto():0;if(S)S.ferma();const q=quale();if(q<0)return;S=this.sw=new Corsa(q,r);this.d0=dx>0?10:-10;this.sw.segui(dx-this.d0);return}}
      if(muovi)muovi.call(this,dx,dy,ev);else if(this.alto)this.fermo=true};
    g.fine=function(via){if(this.sw)this.sw.lascia(via,this.vx);else if(fine)fine.call(this,via)};
    return g};
  Casa.gesti.unshift(io);
})();
