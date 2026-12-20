/* Collegamento a Firebase: account, profilo, coppia. Usato da tutte le pagine. */
(function(){
  var ok = window.firebase && window.FIREBASE_CONFIG && FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.apiKey !== "INCOLLA_QUI";
  var FB = window.FB = { pronto: !!ok };
  if(!ok){ return; }

  firebase.initializeApp(FIREBASE_CONFIG);
  var auth = firebase.auth(), fs = firebase.firestore();
  try{ fs.enablePersistence({synchronizeTabs:true}).catch(function(){}); }catch(e){}
  try{ auth.languageCode = "it"; }catch(e){}
  var TS = function(){ return firebase.firestore.FieldValue.serverTimestamp(); };

  FB.auth = auth; FB.fs = fs;
  FB.userRef = function(uid){ return fs.collection("users").doc(uid); };
  FB.datiRef = function(uid){ return FB.userRef(uid).collection("dati"); };
  FB.isAdmin = function(uid){ return !!uid && uid === window.ADMIN_UID; };

  /* aspetta di sapere chi è entrato; null se nessuno */
  FB.utente = function(){
    return new Promise(function(res){ var off = auth.onAuthStateChanged(function(u){ off(); res(u); }); });
  };
  /* come sopra, ma se non sei entrato ti porta alla pagina di accesso */
  FB.richiedi = function(){
    return FB.utente().then(function(u){ if(!u){ location.replace("index.html"); return new Promise(function(){}); } return u; });
  };

  FB.registra = function(nome, email, pw, modo){
    return auth.createUserWithEmailAndPassword(email, pw).then(function(c){
      var u = c.user;
      return u.updateProfile({displayName: nome}).catch(function(){}).then(function(){
        return FB.userRef(u.uid).set({nome: nome, email: u.email, modo: modo, partner: null, invito: null, creato: TS()});
      }).then(function(){ return u; });
    });
  };
  FB.entra = function(email, pw){ return auth.signInWithEmailAndPassword(email, pw); };
  FB.esci = function(){ try{ localStorage.removeItem("turni-solo"); }catch(e){} return auth.signOut(); };
  FB.recupera = function(email){ return auth.sendPasswordResetEmail(email); };

  /* legge il profilo; se manca (registrazione interrotta) lo crea */
  FB.profilo = function(u){
    var r = FB.userRef(u.uid);
    return r.get().then(function(s){
      if(s.exists) return s.data();
      var p = {nome: u.displayName || (u.email||"").split("@")[0] || "Io", email: u.email || "", modo: "singolo", partner: null, invito: null, creato: TS()};
      return r.set(p).then(function(){ return p; });
    });
  };
  FB.salvaNome = function(uid, nome){ return FB.userRef(uid).update({nome: nome}); };
  FB.salvaModo = function(uid, modo){ return FB.userRef(uid).update({modo: modo}); };

  /* il partner è confermato solo se ognuno ha scelto l'altro */
  FB.partner = function(uid, p){
    if(!p || !p.partner) return Promise.resolve(null);
    return FB.userRef(p.partner).get().then(function(s){
      if(s.exists && s.data().partner === uid){ var d = s.data(); d.uid = s.id; return d; }
      return null;
    }).catch(function(){ return null; });
  };

  /* se il tuo invito è stato usato, lo toglie */
  FB.pulisciInvito = function(uid, p){
    if(!p || !p.invito || !p.partner) return Promise.resolve();
    var c = p.invito;
    return fs.collection("inviti").doc(c).delete().catch(function(){}).then(function(){ return FB.userRef(uid).update({invito: null}); }).catch(function(){});
  };

  var ALF = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  function nuovoCodice(){
    var a = new Uint32Array(6), s = ""; (window.crypto||window.msCrypto).getRandomValues(a);
    for(var i=0;i<6;i++) s += ALF[a[i] % ALF.length];
    return s;
  }
  FB.normCodice = function(c){ return String(c||"").toUpperCase().replace(/[^A-Z0-9]/g,""); };

  FB.creaInvito = function(uid, p){
    var c = nuovoCodice(), b = fs.batch();
    if(p.invito) b.delete(fs.collection("inviti").doc(p.invito));
    b.set(fs.collection("inviti").doc(c), {da: uid, nome: p.nome || "", usatoDa: null, creato: TS()});
    b.update(FB.userRef(uid), {invito: c});
    return b.commit().then(function(){ return c; });
  };
  FB.annullaInvito = function(uid, p){
    if(!p.invito) return Promise.resolve();
    var b = fs.batch(); b.delete(fs.collection("inviti").doc(p.invito)); b.update(FB.userRef(uid), {invito: null});
    return b.commit();
  };

  /* usa il codice ricevuto dal partner */
  FB.usaInvito = function(uid, codice){
    var c = FB.normCodice(codice);
    if(c.length !== 6) return Promise.reject(new Error("Il codice ha 6 caratteri."));
    var ir = fs.collection("inviti").doc(c);
    return ir.get().then(function(s){
      if(!s.exists) throw new Error("Codice non trovato. Controlla di averlo scritto bene.");
      var d = s.data();
      if(d.da === uid) throw new Error("Questo è il tuo codice: mandalo al tuo partner.");
      if(d.usatoDa) throw new Error("Questo codice è già stato usato. Chiedine uno nuovo.");
      var b = fs.batch();
      b.update(ir, {usatoDa: uid});
      b.update(FB.userRef(d.da), {partner: uid});
      b.update(FB.userRef(uid), {partner: d.da, modo: "coppia"});
      return b.commit().then(function(){ return d; }, function(){ throw new Error("Non riesco a collegarvi. Forse il tuo partner è già in coppia con qualcun altro."); });
    });
  };

  FB.scollega = function(uid, p){
    var other = p && p.partner;
    var primo = other ? FB.userRef(other).update({partner: null}).catch(function(){}) : Promise.resolve();
    return primo.then(function(){ return FB.userRef(uid).update({partner: null}); });
  };

  FB.errore = function(e){
    var c = (e && e.code) || "";
    var M = {
      "auth/invalid-email": "L'email non sembra giusta.",
      "auth/email-already-in-use": "Con questa email c'è già un account. Prova ad accedere.",
      "auth/weak-password": "La password deve avere almeno 6 caratteri.",
      "auth/missing-password": "Scrivi la password.",
      "auth/invalid-credential": "Email o password sbagliate.",
      "auth/wrong-password": "Email o password sbagliate.",
      "auth/user-not-found": "Non c'è un account con questa email.",
      "auth/too-many-requests": "Troppi tentativi. Aspetta qualche minuto e riprova.",
      "auth/network-request-failed": "Sembra che non ci sia connessione.",
      "permission-denied": "Non hai il permesso per farlo."
    };
    return M[c] || (e && e.message && !/^Firebase/.test(e.message) ? e.message : "Qualcosa non è andato. Riprova tra poco.");
  };
})();
