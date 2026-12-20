/* Fa parlare l'app del calendario con Firebase.
   L'app chiede "miei" (i tuoi dati) e "suoi" (quelli del partner). */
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

  var pronto = FB.richiedi().then(function(u){
    return FB.profilo(u).then(function(p){
      return FB.partner(u.uid, p).then(function(pt){
        window.__fbUid = u.uid; window.__fbMe = p; window.__fbPartner = pt;
        window.__fbAdmin = FB.isAdmin(u.uid);
        FB.pulisciInvito(u.uid, p);
        var solo = !pt, prima = document.documentElement.classList.contains("solo");
        soloCache(solo);
        if(solo !== prima){ location.reload(); return new Promise(function(){}); }
        return {uid: u.uid, partner: pt ? pt.uid : null};
      });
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
            if(n === "suoi") return ctx.partner ? FB.datiRef(ctx.partner) : vuota();
            return vuota();
          }
        };
        return null;
      });
    }
  };
})();
