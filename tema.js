/* Chiaro, automatico o scuro: la pillola di vetro in alto (sul computer, in fondo al menu a sinistra).
   Sole a sinistra, eclissi in mezzo (automatico: come il telefono), luna a destra. Si tocca o si trascina.
   Il vetro e' lo stesso di «Oggi Calendario» (#suv, in vetro.css). Mentre si muove, la scelta si solleva in una lente piu' alta della pillola,
   che piega quello che ha sotto; quando arriva torna giu', alta quanto la pillola. Il sole diventa eclissi e poi luna, a seconda di dov'e' la lente.
   Il disegno e' una funzione sola, disegna(): la usa anche la guida (guida.js, con film()), cosi' le due pillole restano uguali. */
window.Tema=(function(){
  "use strict";
  var KEY="turni-tema",VOCI=["light","auto","dark"],NM=["Chiaro","Automatico","Scuro"],H=document.documentElement,M=window.Moto;
  var mq=window.matchMedia?matchMedia("(prefers-color-scheme: dark)"):null;
  function get(){var p=null;try{p=localStorage.getItem(KEY)}catch(e){}return p==="light"||p==="dark"?p:"auto"}
  function vero(p){return p==="auto"?(mq&&mq.matches?"dark":"light"):p}
  window.__tema=window.__tema||get();

  /* ================================ il disegno ================================ */
  var PAD=20,min=Math.min,max=Math.max,abs=Math.abs;
  function lim(v,a,b){return v<a?a:v>b?b:v}
  function mix(a,b,k){return a+(b-a)*k}
  /* da 0 a 1, dolce, mentre v va da a fino a b */
  function sale(v,a,b){v=lim((v-a)/(b-a),0,1);return v*v*(3-2*v)}
  /* quanto e' larga la scelta da ferma; il centro, con x da 0 (chiaro) a 2 (scuro) */
  function largo(W,A){return max(A,min(A*1.15,W*.46))}
  function centro(x,W,A){var k=largo(W,A);return k/2+(W-k)*x/2}

  /* e alla meno v, gia' calcolata: si usa per ogni punto */
  var EXP=new Float32Array(1281);for(var z=0;z<1280;z++)EXP[z]=Math.exp(-z/200);
  /* un punto si colora a strati, uno sopra l'altro */
  var cr,cg,cb,ca,F={};
  function su(r,g,b,a){if(a<=.002)return;var k=1-a;cr=r*a+cr*k;cg=g*a+cg*k;cb=b*a+cb*k;ca=a+ca*k}
  /* il vetro della pillola in un punto: la tinta, le due punte un filo piu' scure, il bordo chiaro piu' forte sopra e sotto,
     e la luce del sole, dell'eclissi o della luna che ci passa dentro */
  function vetro(x,y,q,bo){
    var R=F.R,b=y-R,px=x<R?x-R:x>F.W-R?x-F.W+R:0,l=Math.sqrt(px*px+b*b)||1e-6,d=l-R,c=.5-d*q;if(c<=0)return false;if(c>1)c=1;
    su(F.fr,F.fg,F.fb,F.fa*c);
    if(d>-7){var nx=px/l,v=1+d/7;if(v>1)v=1;su(F.n,F.n,F.n,F.pa*nx*nx*v*v*c);orlo(d,b/l,c*bo)}
    return true}
  /* il bordo chiaro della pillola, a d dal contorno: k e' quanto se ne mette */
  function orlo(d,ny,k){var e=1-abs(d+.45)/.6,f=1-abs(d+.7)/.9;su(F.br,F.bg,F.bb,((e>0?F.b1*e:0)+(f>0?F.b2*ny*ny*f:0))*k)}
  function alone(x,y){var a=x-F.cx,b=y-F.R,v=(a*a+b*b)*F.ls;if(v<1000)su(F.lr,F.lg,F.lb,F.la*EXP[v|0])}

  function pixel(D,w,h,q){
    var a=F.a,b=F.b,rr=F.rr,L=F.L,T=F.T,cx=F.cx,R=F.R,W=F.W,i=0,fine=2*R+PAD,fascia=10,forza=15*L,
      omb=L*mix(.16,.5,T),filo=L*mix(.1,.3,T),fa=F.sa*(1-L),giu=max(0,1-L*6),ch=L*mix(.2,.045,T),sp=L*mix(.07,.08,T),ri=L*mix(.75,.16,T),
      /* il bordo della lente: da ferma appena accennato, sollevata prende luce di sbieco */
      b1=mix(mix(.28,.45,L),mix(.05,.2,L),T),b2=mix(mix(.3,.55,L),mix(.2,.5,L),T);
    for(var j=0;j<h;j++){var y=(j+.5)/q-PAD,dy=y-R,sy=dy<0?-1:1,ay=dy*sy,qy=ay-b+rr,ey=abs(dy-3)-b+rr,sf=lim((fine-y)/6,0,1);
      for(var k=0;k<w;k++,i+=4){
        var x=(k+.5)/q-PAD,dx=x-cx,sx=dx<0?-1:1,qx=dx*sx-a+rr,nx=0,ny=0,d,e,or=0,og=0,ob=0,oa=0;
        /* la distanza dal bordo della lente (dentro e' negativa) e da che parte sta il bordo */
        if(qx>0&&qy>0){e=Math.sqrt(qx*qx+qy*qy);d=e-rr;nx=sx*qx/e;ny=sy*qy/e}else if(qx>qy){d=qx-rr;nx=sx}else{d=qy-rr;ny=sy}
        if(d>14&&(x<-1||y<-1||x>W+1||y>2*R+1))continue;
        var c=lim(.5-d*q,0,1);cr=cg=cb=ca=0;
        if(c<1){
          if(vetro(x,y,q,1))alone(x,y);
          if(L>.01&&d<14){/* l'ombra della lente, e un filo scuro che la stacca dal fondo chiaro */
            e=((qx>0&&ey>0?Math.sqrt(qx*qx+ey*ey):max(qx,ey))-rr+3)/7;e=e<0?0:e>2.5?2.5:e;
            su(0,0,0,omb*EXP[e*e*200|0]*sf);if(d<1.2)su(0,0,0,filo*(1-abs(d-.4)/.8))}
          or=cr;og=cg;ob=cb;oa=ca;cr=cg=cb=ca=0}
        if(c>0){
          /* al centro si vede dritto; verso il bordo l'immagine torna indietro, come in una goccia */
          var t=d>-fascia?min(1,1+d/fascia):0,s=t?forza*(1-Math.sqrt(1-t*t*.985)):0,ux=x-nx*s,uy=y-ny*s;
          vetro(ux,uy,q*(1-.55*t*L),1-giu);
          su(F.sr,F.sg,F.sb,fa);su(255,255,255,ch*(1-.55*(dy+b)/(2*b)));alone(ux,uy);
          if(t)su(F.n,F.n,F.n,sp*t*t*t*t);
          /* il riflesso in cima, e il bordo */
          if(ri&&dy<0){var gx=dx/(a*.42),gy=(dy+b*.8)/(b*.13),gg=gx*gx+gy*gy;if(gg<5)su(255,255,255,ri*EXP[gg*200|0])}
          /* da ferma e' alta quanto la pillola: li' il bordo e' uno solo, quello della pillola, e ci passa sopra intero. Se no la tinta della scelta lo spezza */
          var px=x<R?x-R:x>W-R?x-W+R:0,l=Math.sqrt(px*px+dy*dy)||1e-6,o=l-R,uno=giu*lim((o+3)/2,0,1);
          if(uno)orlo(o,dy/l,giu*lim(.5-o*q,0,1));
          if(d>-1.4)su(F.br,F.bg,F.bb,(1-uno)*(b1+b2*abs(nx*.5+ny*.86))*max(0,1-abs(d+.55)/.75));
          if(c<1){cr=mix(or,cr,c);cg=mix(og,cg,c);cb=mix(ob,cb,c);ca=mix(oa,ca,c)}
        }else{cr=or;cg=og;cb=ob;ca=oa}
        if(ca>0){D[i]=cr/ca;D[i+1]=cg/ca;D[i+2]=cb/ca;D[i+3]=ca*255}
      }}
  }

  /* ---------- sole, eclissi e luna: un disegno solo, che cambia con s da 0 a 2 ---------- */
  function cerchio(g,x,y,r){g.beginPath();g.arc(x,y,max(0,r),0,6.2832);g.fill()}
  function astro(g,x,y,u,s,T,o){
    o=o===undefined?1:o;if(o<=.01)return;s=lim(s,0,2);
    var r=7.4*u,cr_=sale(s,.05,.45),R=mix(4.5*u,r,cr_),k=sale(s,.3,.9),z=sale(s,1.12,1.85),ecl=sale(s,.62,.93)*(1-sale(s,1.08,1.42));
    /* la luna passa davanti al sole: arriva dal basso a sinistra ed esce in alto a destra */
    var ox=s<1?-1.6*r*(1-k):.56*r*z,oy=s<1?1.3*r*(1-k):-.44*r*z,or=s<1?r*1.02:mix(1.02,.9,z)*r;
    g.save();g.globalAlpha=o;g.translate(x,y);
    if(ecl>0){/* la corona */
      var c=g.createRadialGradient(0,0,r*.82,0,0,r*2.15);c.addColorStop(0,"rgba(255,196,96,"+.95*ecl+")");c.addColorStop(.16,"rgba(255,178,72,"+.72*ecl+")");c.addColorStop(.42,"rgba(255,152,44,"+.26*ecl+")");c.addColorStop(1,"rgba(255,140,30,0)");
      g.fillStyle=c;cerchio(g,0,0,r*2.15)}
    var sole=s<1.05,h=g.createLinearGradient(0,-r,0,r);
    if(sole){h.addColorStop(0,T>.5?"#FFE3A6":"#FFB52E");h.addColorStop(1,T>.5?"#FFC35A":"#F28A00")}else{h.addColorStop(0,"#FFFFFF");h.addColorStop(1,"#DDE3FF")}
    g.fillStyle=g.strokeStyle=h;
    if(cr_<1){/* i raggi rientrano mentre il disco cresce */
      g.lineCap="round";g.lineWidth=1.9*u*(1-cr_*.5);g.beginPath();for(var i=0;i<8;i++){var n=i*Math.PI/4,q=mix(7.2*u,R-u,cr_),w=mix(9.3*u,R+.4*u,cr_);g.moveTo(Math.cos(n)*q,Math.sin(n)*q);g.lineTo(Math.cos(n)*w,Math.sin(n)*w)}g.stroke()}
    g.save();if(k>0||!sole){/* resta il pezzo che la luna non copre */g.beginPath();g.rect(-3*r,-3*r,6*r,6*r);g.arc(ox,oy,or,0,6.2832);g.clip("evenodd")}cerchio(g,0,0,R);g.restore();
    if(ecl>0){g.fillStyle="rgba(12,10,12,"+ecl+")";cerchio(g,ox,oy,or*.99);
      g.strokeStyle="rgba(255,232,186,"+ecl+")";g.lineWidth=1.05*u;g.beginPath();g.arc(ox,oy,r*1.02,0,6.2832);g.stroke();
      /* l'ultimo raggio, in alto a destra */
      var a=g.createRadialGradient(r*.74,-r*.74,0,r*.74,-r*.74,r*.62);a.addColorStop(0,"rgba(255,250,236,"+ecl+")");a.addColorStop(.3,"rgba(255,226,160,"+.7*ecl+")");a.addColorStop(1,"rgba(255,190,90,0)");g.fillStyle=a;cerchio(g,r*.74,-r*.74,r*.62)}
    g.restore()}

  /* cv: il canvas. o: x la posizione (0, 1, 2), l quanto e' sollevata la lente (0, 1), t quanto e' scuro il vetro (0, 1), W e A le misure, q i punti per pixel, f il carattere */
  function disegna(cv,o){
    var q=o.q||min(3,window.devicePixelRatio||1),W=o.W,A=o.A,L=max(0,o.l),T=lim(o.t,0,1),x=o.x,w=Math.round((W+2*PAD)*q),h=Math.round((A+2*PAD)*q);
    if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
    var g=cv.getContext("2d"),K=largo(W,A),u=A/40,s=lim(x,0,2),v=min(1,abs(o.v||0)/9);if(!g)return;
    F.W=W;F.R=A/2;F.T=T;F.L=L;F.cx=centro(x,W,A);
    /* da ferma e' alta quanto la pillola; sollevata cresce, e quando corre si allunga un filo */
    F.a=mix(K/2,K*.57,L)*(1+.09*v*L);F.b=mix(A/2,A*.81,L)*(1-.05*v*L);F.rr=mix(A/2,min(F.a,F.b)*.94,min(1,L));F.rr=min(F.rr,F.a,F.b);
    F.fr=mix(252,38,T);F.fg=mix(252,38,T);F.fb=mix(254,42,T);F.fa=mix(.66,.62,T);
    F.sr=mix(60,0,T);F.sg=mix(60,0,T);F.sb=mix(67,0,T);F.sa=mix(.12,.5,T);F.n=255*T;F.pa=mix(.1,.13,T);F.b1=mix(.75,.2,T);F.b2=mix(.85,.36,T);
    /* il colore della luce: ambra, oro, argento */
    var e=max(0,1-abs(s-1)*1.7),lun=sale(s,1.3,1.9);
    F.lr=mix(255,176,lun);F.lg=mix(mix(176,164,e),196,lun);F.lb=mix(mix(64,60,e),255,lun);F.la=mix(mix(.24,.2,T),.17,lun)+.13*e;F.ls=100/Math.pow(mix(15,17,L)*u,2);
    var oro=.75*e;F.br=255;F.bg=mix(255,214,oro);F.bb=mix(255,140,oro);
    var I=g.createImageData(w,h);pixel(I.data,w,h,q);g.setTransform(1,0,0,1,0,0);g.putImageData(I,0,0);g.setTransform(q,0,0,q,PAD*q,PAD*q);

    /* il nome sta nella parte libera, e la lente ci passa sopra; in mezzo, ai lati restano un sole e una luna piccoli */
    var col=T>.5?"255,255,255":"0,0,0",f=o.f||"system-ui,sans-serif",px=min(14,13*u),lib=W-K,ci=false;g.textAlign="center";g.textBaseline="alphabetic";
    if(g.letterSpacing!==undefined)g.letterSpacing="-0.2px";
    for(var n=0;n<2&&!ci;n++){if(n)px*=.92;g.font="600 "+px+"px "+f;ci=A>=36&&g.measureText(NM[0]).width+11<=lib}
    g.save();g.beginPath();g.rect(-PAD,-PAD,W+2*PAD,A+2*PAD);tondo(g,F.cx-F.a,F.R-F.b,2*F.a,2*F.b,F.rr);g.clip("evenodd");
    var n0=1-sale(s,.08,.5),n2=sale(s,1.5,1.92),m=1-sale(abs(s-1),.18,.62);
    if(ci){g.fillStyle="rgba("+col+","+.8*n0+")";if(n0>0)g.fillText(NM[0],K+lib/2-2*u,F.R+px*.35);g.fillStyle="rgba("+col+","+.86*n2+")";if(n2>0)g.fillText(NM[2],lib/2+2*u,F.R+px*.35);
      piccoli(g,[[0,lib/4+1.5*u,m],[2,W-lib/4-1.5*u,m]],F.R,u,col)}
    else if(lib>=34)/* pillola piccola: solo i segni. Il sole e la luna non cambiano mai posto, la lente ci passa sopra */
      piccoli(g,[[0,lib/4+u,sale(s,.25,.75)],[1,K+lib/4,n0],[1,lib*.75,n2],[2,W-lib/4-u,1-sale(s,1.25,1.75)]],F.R,u*1.12,col);
    else{var p=min(9*u,lib/4.6);/* poco spazio: le altre due scelte restano in un angolo */
      piccoli(g,[[1,K+lib/2-p-u,n0],[2,K+lib/2+p-u,n0],[0,lib/2-p+u,n2],[1,lib/2+p+u,n2],[0,lib/4+u,m],[2,W-lib/4-u,m]],F.R,min(u,lib/42),col)}
    g.restore();
    astro(g,F.cx,F.R,u*(1+.16*L),s,T);
    g.setTransform(1,0,0,1,0,0)}
  function tondo(g,x,y,w,h,r){g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
  /* le scelte che non sono accese: solo il segno, in grigio */
  function piccoli(g,L,y,u,col){L.forEach(function(v){if(v[2]<=.01)return;g.save();g.translate(v[1],y);g.scale(u*.62,u*.62);g.fillStyle=g.strokeStyle="rgba("+col+","+.5*v[2]+")";g.lineCap="round";
    if(v[0]===0){cerchio(g,0,0,4.7);g.lineWidth=2.2;g.beginPath();for(var i=0;i<8;i++){var n=i*Math.PI/4;g.moveTo(Math.cos(n)*7.6,Math.sin(n)*7.6);g.lineTo(Math.cos(n)*9.6,Math.sin(n)*9.6)}g.stroke()}
    else if(v[0]===1){g.lineWidth=2.6;g.beginPath();g.arc(0,0,6.8,0,6.2832);g.stroke()}
    else{g.beginPath();g.rect(-20,-20,40,40);g.arc(4.6,-3.7,7.2,0,6.2832);g.clip("evenodd");cerchio(g,0,0,8)}
    g.restore()})}

  /* per la guida: la pillola che si muove da sola nel canvas c. K dice quando parte la lente e dove va (0, 1, 2), buio quando il vetro diventa scuro (1) o chiaro (0), in millesimi;
     ogni(b) si chiama a ogni cambio. Il tempo e' quello di un'animazione vera: tenendo premuto si ferma insieme al resto della scena */
  function film(c,o){
    var P=c.parentNode,K=o.K,B=o.buio||[[0,0]],W=P.clientWidth,A=P.clientHeight,f=getComputedStyle(P).fontFamily,era=-1,fatto="",DUR=560;
    function punto(t){var x=K[0][1],l=0,b=B[0][1],s=b,i,p;
      for(i=1;i<K.length;i++){p=(t-K[i][0])/DUR;if(p<-.3)break;l=sale(p,-.3,0)*(1-sale(p,.62,1.05));if(p>0)x=mix(x,K[i][1],sale(p,0,1))}
      for(i=1;i<B.length&&t>=B[i][0];i++){s=mix(b,B[i][1],sale(t,B[i][0],B[i][0]+240));b=B[i][1]}
      /* se non e' cambiato niente non si ridisegna */
      var n=[x,l,s].join();if(n!==fatto){fatto=n;disegna(c,{x:x,l:l,t:s,W:W,A:A,q:l?2:3,f:f})}
      if(b!==era){era=b;if(o.ogni)o.ogni(b)}}
    if(!W)return;if(RED()||!c.animate){punto(o.ms);return}
    var q=c.animate([{opacity:1},{opacity:1}],{duration:o.ms,iterations:o.giri?Infinity:1,fill:"forwards"});
    (function giro(){if(!c.isConnected)return;if(!c.closest("[inert]"))punto((q.currentTime||0)%(o.giri?o.ms:Infinity));if(q.playState!=="finished")requestAnimationFrame(giro)})()}

  /* ================================ la pillola ================================ */
  var wrap=document.querySelector(".wrap"),btn=null,cv,B=[],X,L,S,giu=null,alto=false,toccato=0,font="";
  /* la molla della lente: con calma, cosi' l'eclissi si vede passare */
  var CORSA=[195,22.6];
  function RED(){return !!(M&&M.RED.matches)}
  function quale(){return VOCI.indexOf(window.__tema||"auto")}
  function mostra(q){if(!btn||!btn.clientWidth)return;font=font||getComputedStyle(btn).fontFamily;disegna(cv,{x:X.x,v:X.v,l:L.x,t:S.x,W:btn.clientWidth,A:btn.clientHeight,q:q,f:font})}
  /* da ferma si disegna una volta sola, alla massima nitidezza; in movimento bastano due punti per pixel, e su un telefono lento anche meno */
  var nit=min(2,window.devicePixelRatio||1);
  var moto={tick:function(dt){
    L.to(giu||alto||tv||abs(X.t-X.x)>.07?1:0);var a=M.passi(dt,X,L,S);
    var t=performance.now();mostra(a||giu?nit:0);if((a||giu)&&performance.now()-t>9)nit=max(1.2,nit-.2);return a||!!giu}};
  function via(){if(RED()){X.set(X.t);L.set(0);S.set(S.t);mostra();return}M.vivo(moto)}
  function sync(){if(!btn)return;var i=quale();if(!giu)X.tipo(CORSA).to(i);S.to(vero(VOCI[i])==="dark"?1:0);
    B.forEach(function(b,k){b.setAttribute("aria-checked",String(k===i));b.tabIndex=k===i?0:-1});via()}

  /* si fa notare: la guida la chiama con «Provalo adesso» */
  function saluta(){if(RED()||!btn)return;alto=true;via();setTimeout(function(){alto=false;via()},720)}

  /* la pagina cambia: un velo del colore nuovo sale, sotto si cambia, e il velo se ne va. La pillola resta sopra.
     Cambiare i colori di tutto ferma la pagina per un attimo: si fa quando la lente e' arrivata ed e' ancora sollevata, cosi' in quel momento non si muove niente. Solo dopo si riappoggia */
  var velo=null,tv=0;
  function metti(){var b=document.body,s=b&&b.style;if(s)s.transition="none";H.setAttribute("data-theme",vero(window.__tema||get()));if(s)requestAnimationFrame(function(){requestAnimationFrame(function(){s.transition=""})})}
  function apply(){clearTimeout(tv);tv=0;metti();sync()}
  function cambia(){
    clearTimeout(tv);tv=0;var t=vero(window.__tema);
    if(H.getAttribute("data-theme")===t&&!velo||RED()||!btn||!btn.animate){apply();return}
    tv=setTimeout(function(){metti();requestAnimationFrame(function(){requestAnimationFrame(function(){tv=0;via();if(velo!==v)return;
      var a=v.animate([{opacity:.92,easing:"cubic-bezier(.3,0,.3,1)"},{opacity:0}],{duration:300,fill:"forwards"});a.onfinish=function(){if(velo===v)velo=null;v.remove();if(!velo)btn.classList.remove("va")}})})},300);
    sync();if(!velo){velo=document.createElement("div");velo.className="velo";velo.setAttribute("aria-hidden","true");document.body.appendChild(velo);btn.classList.add("va")}
    var v=velo,da=getComputedStyle(v).opacity;v.style.background=t==="dark"?"#000":"#F2F2F7";v.getAnimations().forEach(function(a){a.onfinish=null;a.cancel()});
    v.animate([{opacity:da,easing:"cubic-bezier(.4,0,.6,1)"},{opacity:.92}],{duration:270,fill:"forwards"})}
  function scegli(i){var p=VOCI[i],era=window.__tema;window.__tema=p;try{if(p==="auto")localStorage.removeItem(KEY);else localStorage.setItem(KEY,p)}catch(e){}
    if(p!==era&&M)M.vibra(8);cambia()}

  if(!wrap||!M){metti();return {film:film,saluta:function(){}}}
  X=new M.Molla(quale(),CORSA,.002);L=new M.Molla(0,[300,19],.004);S=new M.Molla(vero(window.__tema)==="dark"?1:0,[360,38],.004);
  btn=document.createElement("div");btn.className="thm";btn.setAttribute("role","radiogroup");btn.setAttribute("aria-label","Aspetto");
  cv=document.createElement("canvas");cv.className="thc";cv.setAttribute("aria-hidden","true");btn.appendChild(cv);
  VOCI.forEach(function(k,i){var b=document.createElement("button");b.type="button";b.setAttribute("role","radio");b.dataset.tema=k;btn.appendChild(b);B.push(b)});
  wrap.appendChild(btn);

  /* sul computer sta in fondo al menu a sinistra; con la finestra stretta torna in alto a destra */
  var mqD=window.matchMedia?matchMedia("(min-width:1000px)"):null;
  function posto(){var f=mqD&&mqD.matches&&document.querySelector("#side .sdft"),h=f||wrap;if(btn.parentNode!==h)h.appendChild(btn);
    B.forEach(function(b,i){var t=i===1?"Automatico, come il "+(f?"computer":"telefono"):NM[i];b.setAttribute("aria-label",t);b.title=t})}
  window.__temaPosto=posto;posto();
  if(mqD){if(mqD.addEventListener)mqD.addEventListener("change",posto);else if(mqD.addListener)mqD.addListener(posto)}
  if(mq){if(mq.addEventListener)mq.addEventListener("change",apply);else if(mq.addListener)mq.addListener(apply)}
  if(window.ResizeObserver)new ResizeObserver(function(){if(!M.vivi||!M.vivi.has(moto))mostra()}).observe(btn);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){mostra()});

  /* ---------- il dito ----------
     Un tocco porta la lente li'. Toccando la scelta accesa si passa a quella accanto: dai lati al centro, dal centro a quella che cambia davvero la pagina */
  function passo(){return (btn.clientWidth-largo(btn.clientWidth,btn.clientHeight))/2}
  function vicino(x){var r=btn.getBoundingClientRect(),k=(x-r.left)*btn.clientWidth/(r.width||1);return lim(Math.round((k-centro(0,btn.clientWidth,btn.clientHeight))/passo()),0,2)}
  btn.addEventListener("pointerdown",function(e){if(e.button||giu||!e.isPrimary)return;/* di lato qui non si cambia pagina */e.stopPropagation();
    giu={id:e.pointerId,x:e.clientX,da:X.x,i:quale(),mosso:false,cx:e.clientX,tm:e.timeStamp,v:0};try{btn.setPointerCapture(e.pointerId)}catch(_){}if(!RED())M.vivo(moto)});
  btn.addEventListener("pointermove",function(e){if(!giu||e.pointerId!==giu.id)return;var d=e.clientX-giu.x,dt=max(1,e.timeStamp-giu.tm)/1000;
    giu.v+=((e.clientX-giu.cx)/dt-giu.v)*min(1,dt*22);giu.cx=e.clientX;giu.tm=e.timeStamp;if(!giu.mosso&&abs(d)<4)return;giu.mosso=true;
    /* oltre le due punte la lente fa resistenza: cede al massimo 5px, cosi' non arriva mai sulla foto */
    var p=passo(),v=giu.da+d/p,o=function(e){return 5*(1-Math.exp(-e*p/40))/p};v=v<0?-o(-v):v>2?2+o(v-2):v;X.tipo("dito").to(v);
    /* il vetro anticipa i colori di dove sei: la luna si vede solo su un vetro scuro */
    var i=lim(Math.round(v),0,2);if(i!==giu.i){giu.i=i;M.vibra(5);S.to(vero(VOCI[i])==="dark"?1:0)}if(RED())mostra()});
  function lascia(e,annulla){if(!giu||e.pointerId!==giu.id)return;var g=giu,ora=quale(),i=ora;giu=null;toccato=Date.now();
    if(!annulla)if(g.mosso)i=lim(Math.round(X.t+(e.timeStamp-g.tm>90?0:g.v)/passo()*.08),0,2);
      else{i=vicino(e.clientX);if(i===ora)i=ora!==1?1:vero("auto")==="dark"?0:2}
    if(i===ora)sync();else scegli(i)}
  btn.addEventListener("pointerup",function(e){lascia(e)});btn.addEventListener("pointercancel",function(e){lascia(e,true)});
  /* il clic conta solo quando arriva dalla tastiera o da VoiceOver: il dito e' gia' passato di qua */
  btn.addEventListener("click",function(e){e.stopPropagation();var b=e.target.closest("[data-tema]");if(b&&Date.now()-toccato>600)scegli(B.indexOf(b))});
  btn.addEventListener("keydown",function(e){var d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(!d)return;e.preventDefault();e.stopPropagation();var i=lim(quale()+d,0,2);if(i!==quale())scegli(i);B[i].focus()});
  metti();sync();
  return {film:film,saluta:saluta}
})();
