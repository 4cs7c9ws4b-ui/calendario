/* Le scenette del tutorial che raccontano l'interfaccia nuova: le tre schermate, e un turno trascinato da un giorno all'altro.
   Si muovono con le stesse molle dell'app (moto.js) e ricominciano da capo finche' la scheda resta aperta.
   Ognuna ha h, che scrive l'HTML, e via, che la fa partire. Con "Riduci movimento" si vedono ferme. */
window.Scenette=(function(){
  const M=window.Moto,svg=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const IC={peso:'<path d="M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12"/>',libro:'<path d="M12 6c-2-1.5-5-2-8-1.5V18c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V4.5C17 4 14 4.5 12 6zM12 6v13.5"/>',
    croce:'<path d="M12 5v14M5 12h14"/>',cuore:'<path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.3 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',ok:'<path d="M5 12.5l4.3 4.3L19 7"/>',
    freccia:'<path d="M5 3l14.5 8.2-6.3 1.5-3.3 5.8z"/>'};
  const M_="var(--cyan)",P_="var(--vio)",L_="var(--mint)",N_="var(--n-notte)";
  const cor=(e,da,a,m,o)=>{e.style.transform=a;return M.anima(e,[{transform:da},{transform:a}],m,o)};

  /* una fila di momenti [quando, cosa] che si ripete ogni ms millesimi */
  function ciclo(b,L,ms){(function giro(){if(!b.isConnected)return;
    L.forEach(([q,f])=>setTimeout(()=>{if(b.isConnected)f()},q));setTimeout(giro,ms)})()}

  /* il dito (al computer la freccia del mouse): dove si trova, e i suoi gesti */
  function mano(b,pc){const d=b.querySelector(".co-fin");let q=[0,0];if(pc){d.classList.add("pc");d.innerHTML=svg(IC.freccia)}
    const t=(p,s)=>`translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px) scale(${s})`,E="cubic-bezier(.4,.05,.25,1)";
    return {
      /* compare in un punto, partendo da poco piu' in la' */
      viene(p,ms){const da=[p[0]+34,p[1]+46];q=p;d.style.opacity=1;cor(d,t(da,1),t(p,1),"scatto",{duration:ms||420,easing:E});M.anima(d,[{opacity:0},{opacity:1}],"scatto",{duration:200,easing:"ease-out"})},
      va(p,ms,s){const a=q;q=p;return cor(d,t(a,s||1),t(p,s||1),"scatto",{duration:ms,easing:E})},
      preme(si){cor(d,t(q,si?1:.78),t(q,si?.78:1),"scatto")},
      tocca(){d.style.transform=t(q,1);M.anima(d,[{transform:t(q,1)},{transform:t(q,.74),offset:.35},{transform:t(q,1)}],"scatto",{duration:320,easing:"ease-out"})},
      esce(){d.style.opacity=0;M.anima(d,[{opacity:1},{opacity:0}],"scatto",{duration:220,easing:"ease-out",fill:"none"})}}}
  /* il centro di un elemento, nelle misure della scenetta */
  const centro=(b,e)=>{const r=e.getBoundingClientRect(),B=b.getBoundingClientRect(),k=B.width/b.offsetWidth||1;return [(r.left+r.width/2-B.left)/k,(r.top+r.height/2-B.top)/k]};

  /* ================================ In arrivo, Turni, Impegni ================================ */
  const GI=[["D",27,M_,"7"],["L",28,L_],["M",29,P_,"14"],["M",30,P_,"22"],["G",31,L_],["V",1,L_],["S",2,M_,"7"]],
    CA=[["Dentista","Togliere il dente",IC.croce,P_],["Studio","Capitoli 4 e 5",IC.libro,"#8E8E93"],["Palestra","Schiena e bicipiti",IC.peso,L_],["Cena","Prenotare per due",IC.cuore,"#FF2D55"]];
  const nuova={
    h:()=>`<div class="s-sw"><i></i><b class="on">In arrivo</b><b>Turni</b><b>Impegni</b></div><div class="s-vp"><div class="s-fi">
      <section><div class="s-he"><small>Il tuo resoconto</small><h5>Lavori fino alle 15</h5></div>
        <div class="s-g7">${GI.map(([g,n,c,o],i)=>`<span${i?"":' class="og"'}><em>${g}</em><b>${n}</b><i style="--c:${c}">${o||""}</i></span>`).join("")}</div>
        <div class="s-ri"><i style="--c:${L_}">${svg(IC.peso)}</i><p><b>Palestra</b><small>Portare l’asciugamano</small></p><u>${svg(IC.ok)}</u></div></section>
      <section class="s-mo"><div class="or"><small>Domani</small><h5>Sei libero</h5></div><div><small>Notti</small><b>4</b></div>
        <div><small>Ore</small><b>142</b></div><div class="s-ba">${[78,82,58,100,44].map(h=>`<i style="height:${h}%"></i>`).join("")}</div>
        <div class="s-co"><i style="--c:var(--me);left:6%;width:46%"></i><i style="--c:var(--pt);left:34%;width:50%"></i></div></section>
      <section class="s-ca">${CA.map(([t,n,i,c])=>`<div style="--c:${c}"><i>${svg(i)}</i><b>${t}</b><small>${n}</small></div>`).join("")}</section>
      </div></div>`,
    via(b,pc){
      const Q=s=>M.tutti(s,b),sw=Q(".s-sw b"),pi=Q(".s-sw i")[0],fi=Q(".s-fi")[0],vp=Q(".s-vp")[0],S=Q("section"),ok=Q(".s-ri u")[0],D=mano(b,pc);let n=0;
      const entra=[
        d=>{const [h,g,r]=S[0].children;M.anima(h,[{opacity:0,transform:"translateY(14px) scale(.95)"},{opacity:1,transform:"none"}],"morbida",{delay:d});M.lettere(h.lastElementChild,d+120,420);
          [...g.children].forEach((x,i)=>{M.anima(x,[{opacity:0,transform:"translateY(12px)"},{opacity:1,transform:"none"}],"morbida",{delay:d+140+i*38});
            M.anima(x.lastElementChild,[{clipPath:"inset(100% 0 0 0 round 7px)"},{clipPath:"inset(0% 0 0 0 round 7px)"}],"morbida",{delay:d+230+i*38})});
          M.anima(r,[{opacity:0,transform:"translateY(14px)"},{opacity:1,transform:"none"}],"morbida",{delay:d+420});
          ok.classList.remove("on");setTimeout(()=>{ok.classList.add("on");M.batte(ok,.6)},M.RED.matches?0:d+1050)},
        d=>{[...S[1].children].forEach((x,i)=>M.anima(x,[{opacity:0,transform:"scale(.82)"},{opacity:1,transform:"none"}],"gioia",{delay:d+i*48}));
          Q(".s-mo b").forEach((x,i)=>M.gira(x,null,d+140+i*70));
          M.tutti(".s-ba i",b).forEach((x,i)=>M.anima(x,[{clipPath:"inset(100% 0 0 0 round 5px)"},{clipPath:"inset(0% 0 0 0 round 5px)"}],"morbida",{delay:d+220+i*46}));
          M.allunga(Q(".s-co i"),d+300,110)},
        d=>[...S[2].children].forEach((x,i)=>{M.anima(x,[{opacity:0,transform:"translateY(16px) scale(.9)"},{opacity:1,transform:"none"}],"gioia",{delay:d+i*60});M.lettere(x.lastElementChild,d+220+i*90,300)})];
      const va=i=>{const a=n;n=i;sw.forEach((x,j)=>x.classList.toggle("on",j===i));cor(pi,`translateX(${a*100}%)`,`translateX(${i*100}%)`,"morbida");
        cor(fi,`translateX(${-a*100/3}%)`,`translateX(${-i*100/3}%)`,"pagina");entra[i](130)};
      const punto=(x,y)=>[vp.offsetLeft+vp.offsetWidth*x,vp.offsetTop+vp.offsetHeight*y];
      /* da una schermata all'altra: col dito si scorre di lato, col mouse si tocca il nome in alto */
      const cambia=i=>{if(pc||i<n){D.viene(centro(b,sw[i]));setTimeout(()=>{D.tocca();setTimeout(()=>va(i),130)},460);setTimeout(()=>D.esce(),1150);return}
        D.viene(punto(.82,.62));setTimeout(()=>D.preme(true),400);setTimeout(()=>{D.va(punto(.2,.6),420,.78);va(i)},560);setTimeout(()=>D.esce(),1000)};
      entra[0](180);ciclo(b,[[1700,()=>cambia(1)],[4500,()=>cambia(2)],[7300,()=>cambia(0)]],9000)}};

  /* ================================ un turno trascinato, e Annulla ================================ */
  const ME=[[14,P_,"14–22"],[15,M_,"7–15"],[16,L_],[17,L_],[18,N_,"22–6"],[19,P_,"14–22"],[20,L_],[21,P_,"14–22"],[22,N_,"22–6"],[23,L_],[24,M_,"7–15",1],[25],[26,P_,"14–22"],[27,M_,"7–15"],
    [28,L_],[29,P_,"14–22",1],[30,N_,"22–6"],[31,L_]];
  const trascina={
    h:()=>`<div class="s-me">${ME.map(([n,c,o,r])=>`<span><u>${n}</u>${c?`<i style="--c:${c}">${o||""}</i>`:""}${r?"<em></em><em></em>":""}</span>`).join("")}</div>
      <div class="s-av"><b>Turno spostato</b><u>Annulla</u></div>`,
    via(b,pc){const Q=s=>M.tutti(s,b),G=Q(".s-me")[0],da=G.children[1],al=G.children[11],p=da.querySelector("i"),av=Q(".s-av")[0],an=av.lastElementChild,D=mano(b,pc);let v;
      const mis=e=>{const r=e.getBoundingClientRect(),B=b.getBoundingClientRect(),k=B.width/b.offsetWidth||1;return [(r.left-B.left)/k,(r.top-B.top)/k,r.width/k,r.height/k]};
      const tr=(x,y,s)=>`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${s})`;let A,Z;
      const alza=()=>{A=mis(p);const c=mis(al);Z=[c[0]+(c[2]-A[2])/2,A[1]-mis(da)[1]+c[1]];v=p.cloneNode(true);v.className="s-vo";v.style.width=A[2]+"px";v.style.height=A[3]+"px";b.append(v);
        cor(v,tr(A[0],A[1],1),tr(A[0],A[1]-5,1.22),"gioia");p.style.opacity=.22;M.anima(p,[{opacity:1},{opacity:.22}],"scatto")};
      const posa=(a,z,e,m)=>{const x=cor(v,a,tr(z[0],z[1],1),m);return x};
      ciclo(b,[[500,()=>D.viene(centro(b,p))],[980,()=>D.preme(true)],[1280,alza],
        [1520,()=>{const c=centro(b,al);D.va([c[0],c[1]+6],620,.78);cor(v,tr(A[0],A[1]-5,1.22),tr(Z[0],Z[1]-5,1.22),"pagina")}],[1900,()=>al.classList.add("si")],
        [2350,()=>{D.preme(false);posa(tr(Z[0],Z[1]-5,1.22),Z,al,"gioia");al.classList.remove("si");M.batte(al,.94);p.style.opacity=0;av.classList.add("on");M.anima(av,[{opacity:0,transform:"translateY(26px) scale(.9)"},{opacity:1,transform:"none"}],"morbida",{delay:120})}],
        [3500,()=>D.va(centro(b,an),520)],[4120,()=>{D.tocca();M.batte(an,.88)}],
        [4300,()=>{av.classList.remove("on");M.anima(av,[{opacity:1,transform:"none"},{opacity:0,transform:"translateY(18px)"}],"scatto",{fill:"none"});D.esce();
          posa(tr(Z[0],Z[1],1),A,da,"pagina")}],
        [5050,()=>{p.style.opacity=1;if(v)v.remove();v=null;M.batte(da,.95)}]],6100)}};

  return {nuova,trascina};
})();
