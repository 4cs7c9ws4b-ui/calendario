/* Fa parlare l'app del calendario con Firebase.
   L'app chiede "miei" (i tuoi dati), "suoi" (quelli del partner)
   e "privati" (gli impegni «Solo io», che le regole fanno leggere solo a te). */
(function(){
  function vuota(){
    return {
      doc: function(){ var no = function(){ return Promise.reject(new Error("sola lettura")); }; return {set: no, delete: no, update: no}; },
      onSnapshot: function(cb){ setTimeout(function(){ cb({docs: [], metadata: {fromCache: false}}); }, 0); return function(){}; }
    };
  }
  function soloCache(v){ try{ localStorage.setItem("turni-solo", v ? "1" : "0"); }catch(e){} }

  if(!window.FB || !FB.pronto){
    window.__fbMe = {nome: "Io"}; window.__fbPartner = null;
    return; /* l'app mostrerà che i dati non sono disponibili */
  }

  /* profilo e partner dalla copia sul telefono: l'app si collega senza aspettare la rete.
     Vale solo se e' uguale all'ultima situazione confermata da Firebase; poi si ricontrolla in sottofondo. */
  var CHI = "turni-chi";
  function chiave(uid, p, pt){ return [uid, p.modo || "", p.partner || "", pt ? pt.uid : ""].join("|"); }
  function ricorda(k){ try{ localStorage.setItem(CHI, k); }catch(e){} }
  function ricordata(){ try{ return localStorage.getItem(CHI) || ""; }catch(e){ return ""; } }
  function daTelefono(u){
    var c = {source: "cache"};
    if(!ricordata()) return Promise.reject(new Error("prima volta"));
    return FB.userRef(u.uid).get(c).then(function(s){
      if(!s.exists) throw new Error("manca");
      var p = s.data();
      return (p.partner ? FB.userRef(p.partner).get(c) : Promise.resolve(null)).then(function(s2){
        var pt = null;
        if(s2 && s2.exists && s2.data().partner === u.uid){ pt = s2.data(); pt.uid = s2.id; }
        if(chiave(u.uid, p, pt) !== ricordata()) throw new Error("cambiato");
        return {p: p, pt: pt, copia: true};
      });
    });
  }
  function daRete(u){
    return FB.profilo(u).then(function(p){ return FB.partner(u.uid, p).then(function(pt){ return {p: p, pt: pt}; }); });
  }
  function ricontrolla(u, a){
    var R = {source: "server"};
    FB.userRef(u.uid).get(R).then(function(s){
      if(!s.exists){ if(!FB.isAdmin(u.uid)) FB.esci().then(function(){ location.replace("index.html#noinvito"); }); return; }
      var p = s.data();
      return (p.partner ? FB.userRef(p.partner).get(R).then(function(s2){
        if(!s2.exists || s2.data().partner !== u.uid) return null;
        var d = s2.data(); d.uid = s2.id; return d;
      }, function(e){ if(e && e.code === "permission-denied") return null; throw e; }) : Promise.resolve(null)).then(function(pt){
        FB.pulisciInvito(u.uid, p);
        var k = chiave(u.uid, p, pt);
        if(k !== chiave(u.uid, a.p, a.pt)){ ricorda(k); location.reload(); return; }
        if(p.nome !== a.p.nome || (pt && pt.nome !== a.pt.nome)){ window.__fbMe = p; window.__fbPartner = pt; window.dispatchEvent(new Event("fb-profilo")); }
      });
    }).catch(function(){ /* senza rete resta la copia del telefono */ });
  }

  var pronto = FB.richiedi().then(function(u){
    return daTelefono(u).catch(function(){ return daRete(u); }).then(function(a){
      var p = a.p, pt = a.pt;
      window.__fbUid = u.uid; window.__fbMe = p; window.__fbPartner = pt;
      window.__fbAdmin = FB.isAdmin(u.uid);
      if(a.copia) ricontrolla(u, a); else { FB.pulisciInvito(u.uid, p); ricorda(chiave(u.uid, p, pt)); }
      var solo = !pt, prima = document.documentElement.classList.contains("solo");
      soloCache(solo);
      if(solo !== prima){ location.reload(); return new Promise(function(){}); }
      return {uid: u.uid, partner: pt ? pt.uid : null};
    });
  }).catch(function(e){
    /* account senza invito: esce e torna alla pagina di accesso */
    if(e && e.code === "no-invito"){ FB.esci().then(function(){ location.replace("index.html#noinvito"); }); return new Promise(function(){}); }
    throw e;
  });

  window.claude = {
    use: function(cosa){
      return pronto.then(function(ctx){
        if(cosa === "user") return {isOwner: function(){ return Promise.resolve(true); }, can: function(){ return Promise.resolve(true); }};
        if(cosa === "db") return {
          collection: function(n){
            if(n === "miei") return FB.datiRef(ctx.uid);
            if(n === "privati") return FB.userRef(ctx.uid).collection("privati");
            if(n === "suoi") return ctx.partner ? FB.datiRef(ctx.partner) : vuota();
            return vuota();
          }
        };
        return null;
      });
    }
  };
})();
