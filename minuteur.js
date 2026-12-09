(function () {
  "use strict";

  var PHASES = [
    ["Alerte", 118, "Rentre à l'abri, vite !", "danger"],
    ["Éruption", 2, "La vague arrive dans quelques secondes.", "danger"],
    ["Vague de feu", 10, "Reste dans ton abri.", "danger"],
    ["Chaleur extrême", 20, "Reste à couvert.", "danger"],
    ["Brûlure", 30, "Le sol brûle encore : attends.", "attention"],
    ["Refroidissement", 30, "La chaleur retombe : prépare ta sortie.", "attention"],
    ["Planète brûlée", 600, "Tu peux sortir : sol nu, c'est le moment des grottes et de l'Ignitium.", "calme"],
    ["Repousse", 135, "La nature revient.", "calme"],
    ["Calme", 2400, "Sans danger : explore et construis.", "calme"]
  ];
  var CYCLE_NORMAL = PHASES.reduce(function (s, p) { return s + p[1]; }, 0); // 3345 s = 55 min 45 s
  var DEBUT_VAGUE = PHASES[0][1] + PHASES[1][1];                              // la vague frappe à 2:00
  var CLE = "starrupture-minuteur";
  var BASE_TITRE = document.title;

  function lire() {
    try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { return {}; }
  }
  function ecrire(r) { try { localStorage.setItem(CLE, JSON.stringify(r)); } catch (e) {} }
  var R = lire();
  if (!R.freq) R.freq = "normal";
  if (!R.prevenir) R.prevenir = 2;
  if (R.son === undefined) R.son = true;

  function cycle() {
    if (R.mesure) return R.mesure;
    return R.freq === "normal" ? CYCLE_NORMAL : 0;
  }
  function phases() {
    var c = cycle(), diff = c - CYCLE_NORMAL;
    return PHASES.map(function (p, i) {
      var d = p[1];
      if (i === PHASES.length - 1) d = Math.max(60, d + diff);
      return [p[0], d, p[2], p[3]];
    });
  }
  function maintenant() { return R.pause || Date.now(); }
  function cale() { return !!(R.debut && cycle()); }

  function etat() {
    var c = cycle(), ph = phases(), total = ph.reduce(function (s, p) { return s + p[1]; }, 0);
    var e = ((maintenant() - R.debut) / 1000) % total;
    if (e < 0) e += total;
    var t = 0;
    for (var i = 0; i < ph.length; i++) {
      if (e < t + ph[i][1]) break;
      t += ph[i][1];
    }
    if (i >= ph.length) i = ph.length - 1;
    var avantAlerte = total - e;
    var avantVague = e < DEBUT_VAGUE ? DEBUT_VAGUE - e : null;
    return { i: i, phase: ph[i], ecoule: e, total: total, avantAlerte: avantAlerte, avantVague: avantVague, dansPhase: e - t, c: c };
  }
  function mmss(s) {
    s = Math.max(0, Math.ceil(s));
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
    var mm = (h ? String(m).padStart(2, "0") : String(m).padStart(2, "0")), ss = String(x).padStart(2, "0");
    return (h ? h + ":" : "") + mm + ":" + ss;
  }
  var $ = function (s) { return document.querySelector(s); };

  var bandeau = $("#bandeau-minuteur");
  function majBandeau() {
    if (!bandeau) return;
    R = lire(); if (!R.freq) R.freq = "normal";
    var txt = bandeau.querySelector(".alerte-txt"), chrono = bandeau.querySelector(".alerte-chrono");
    var btn = bandeau.querySelector(".bt-minuteur");
    if (!cale()) {
      bandeau.classList.remove("regle", "derniere-minute");
      chrono.textContent = "--:--";
      txt.innerHTML = "<b>Pas réglé</b> · à régler selon ta partie";
      if (btn) btn.textContent = "Régler mon minuteur";
      return;
    }
    var s = etat();
    bandeau.classList.add("regle");
    if (btn) btn.textContent = "Voir mon minuteur";
    if (s.avantVague !== null) {
      chrono.textContent = mmss(s.avantVague);
      txt.innerHTML = "<b>" + s.phase[0] + "</b> — avant la vague de feu. " + s.phase[2];
    } else {
      chrono.textContent = mmss(s.avantAlerte);
      txt.innerHTML = "avant la prochaine alerte · maintenant : <b>" + s.phase[0] + "</b>" + (R.pause ? " (en pause)" : "");
    }
    bandeau.classList.toggle("derniere-minute", !R.pause && s.avantAlerte <= 60);
  }

  var page = $("#minuteur");
  var dejaPrevenu = null;

  function bip() {
    if (!R.son) return;
    try {
      var A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      var ctx = new A(), o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.value = 880; g.gain.value = 0.08;
      o.connect(g); g.connect(ctx.destination); o.start();
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6);
      o.stop(ctx.currentTime + 0.65);
    } catch (e) {}
  }
  function prevenirSiBesoin(s) {
    var seuil = R.prevenir * 60;
    var cle = Math.floor((maintenant() - R.debut) / 1000 / s.total); // numéro du cycle
    if (!R.pause && s.avantAlerte <= seuil && dejaPrevenu !== cle) {
      dejaPrevenu = cle;
      bip();
      if (R.notif && window.Notification && Notification.permission === "granted") {
        try { new Notification("Minuteur de Rupture", { body: "Plus que " + R.prevenir + " min avant l'alerte." }); } catch (e) {}
      }
    }
    if (!R.pause && s.avantAlerte <= seuil) document.title = "⚠ " + mmss(s.avantAlerte) + " avant la Rupture";
    else if (!R.pause && s.avantVague !== null) document.title = "⚠ ALERTE · vague dans " + mmss(s.avantVague);
    else document.title = BASE_TITRE;
  }

  function dessinerFrise() {
    var f = $("#frise-phases"); if (!f) return;
    var ph = phases();
    f.innerHTML = ph.map(function (p) {
      return '<li class="seg ' + p[3] + (p[1] < 90 ? " etroit" : "") + '" title="' + p[0] + '" style="flex-grow:' + p[1] + '"><span>' + p[0] + "</span></li>";
    }).join("") + '<li class="curseur" aria-hidden="true"></li>';
  }

  function majPage() {
    if (!page) return;
    var grand = $("#m-chiffre"), quoi = $("#m-quoi"), phase = $("#m-phase"), conseil = $("#m-conseil");
    page.classList.toggle("regle", cale());
    $("#m-pause").textContent = R.pause ? "Reprendre" : "Pause";
    $("#m-pause").disabled = !cale();
    if (!cale()) {
      grand.textContent = "--:--";
      quoi.textContent = R.freq === "normal" || R.mesure ? "pas encore calé sur ta partie" : "durée à mesurer pour ce réglage";
      phase.textContent = "Pas réglé";
      phase.className = "m-phase";
      conseil.textContent = R.freq !== "normal" && !R.mesure
        ? "Pour « " + (R.freq === "rare" ? "Rare" : "Souvent") + " », on n'a pas encore de durées : utilise « Mesurer mon cycle »."
        : "Choisis une des trois façons ci-dessous : 10 secondes suffisent.";
      $(".curseur") && ($(".curseur").style.left = "0%");
      page.classList.remove("derniere-minute");
      document.title = BASE_TITRE;
      return;
    }
    var s = etat();
    if (s.avantVague !== null) { grand.textContent = mmss(s.avantVague); quoi.textContent = "avant la vague de feu"; }
    else { grand.textContent = mmss(s.avantAlerte); quoi.textContent = "avant la prochaine alerte"; }
    phase.textContent = s.phase[0] + (R.pause ? " · en pause" : "");
    phase.className = "m-phase " + s.phase[3];
    conseil.textContent = s.phase[2];
    var c = $(".curseur"); if (c) c.style.left = (100 * s.ecoule / s.total).toFixed(2) + "%";
    page.classList.toggle("derniere-minute", !R.pause && s.avantAlerte <= 60);
    prevenirSiBesoin(s);
  }

  function regler(debut) {
    R.debut = debut; R.pause = null; dejaPrevenu = null; ecrire(R); dessinerFrise(); tout();
  }
  function message(t) { var m = $("#m-message"); if (m) { m.textContent = t; } }

  function brancherPage() {
    if (!page) return;
    dessinerFrise();
    $("#m-vague").addEventListener("click", function () {
      if (!cycle()) { message("Choisis d'abord la fréquence Normal, ou mesure ton cycle."); return; }
      regler(Date.now() - DEBUT_VAGUE * 1000); message("Calé : la vague de feu vient de frapper.");
    });
    var liste = $("#m-phases-boutons");
    var debutPhase = 0;
    liste.innerHTML = phases().map(function (p, i) {
      var d = debutPhase; debutPhase += p[1];
      return '<li><span class="p-nom">' + p[0] + '</span><button type="button" class="bt-petit" data-debut="' + d + '">Ça vient de commencer</button></li>';
    }).join("");
    liste.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-debut]"); if (!b) return;
      if (!cycle()) { message("Choisis d'abord la fréquence Normal, ou mesure ton cycle."); return; }
      var d = +b.getAttribute("data-debut");
      var ph = phases(), t = 0, n = b.parentNode.querySelector(".p-nom").textContent;
      for (var i = 0; i < ph.length; i++) { if (ph[i][0] === n) { d = t; break; } t += ph[i][1]; }
      regler(Date.now() - d * 1000); message("Calé sur le début de la phase « " + n + " ».");
    });
    $("#m-reste-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var v = $("#m-reste").value.trim(), m = v.match(/^(\d{1,2})[:h ]?(\d{2})$/);
      if (!cycle()) { message("Choisis d'abord la fréquence Normal, ou mesure ton cycle."); return; }
      if (!m) { message("Écris le temps comme ceci : 38:42"); return; }
      var reste = (+m[1]) * 60 + (+m[2]);
      if (reste <= 0 || reste > cycle()) { message("Ce temps est plus long qu'un cycle entier."); return; }
      regler(Date.now() - (cycle() - reste) * 1000); message("Calé : " + mmss(reste) + " avant la prochaine alerte.");
    });
    $("#m-mesurer").addEventListener("click", function () {
      var now = Date.now();
      if (!R.premier) {
        R.premier = now; ecrire(R);
        message("1er clic noté. Reclique au moment exact où la PROCHAINE vague de feu frappe.");
      } else {
        var L = Math.round((now - R.premier) / 1000);
        R.premier = null;
        if (L < 300 || L > 3 * 3600) { ecrire(R); message("Mesure refusée (" + mmss(L) + ") : il faut cliquer à deux vagues de suite."); return; }
        R.mesure = L; ecrire(R);
        regler(now - DEBUT_VAGUE * 1000);
        message("Ton cycle dure " + mmss(L) + ". Le minuteur l'a gardé.");
      }
      tout();
    });
    $("#m-pause").addEventListener("click", function () {
      if (!cale()) return;
      if (R.pause) { R.debut += Date.now() - R.pause; R.pause = null; message("Reparti."); }
      else { R.pause = Date.now(); message("En pause : appuie sur Reprendre quand tu relances le jeu."); }
      ecrire(R); tout();
    });
    $("#m-effacer").addEventListener("click", function () {
      R = { freq: "normal", prevenir: 2, son: true }; ecrire(R); dessinerFrise(); message("Minuteur effacé."); tout();
    });
    document.querySelectorAll('input[name="m-freq"]').forEach(function (r) {
      r.checked = r.value === R.freq;
      r.addEventListener("change", function () {
        R.freq = r.value; R.mesure = null; R.premier = null; ecrire(R); dessinerFrise(); tout();
        message(r.value === "normal" ? "Réglage Normal : durées de la communauté." : "Pas encore de durées pour ce réglage : mesure ton cycle.");
      });
    });
    document.querySelectorAll('input[name="m-prev"]').forEach(function (r) {
      r.checked = +r.value === R.prevenir;
      r.addEventListener("change", function () { R.prevenir = +r.value; dejaPrevenu = null; ecrire(R); });
    });
    var son = $("#m-son"); son.checked = R.son;
    son.addEventListener("change", function () { R.son = son.checked; ecrire(R); if (R.son) bip(); });
    $("#m-notif").addEventListener("click", function () {
      if (!window.Notification) { message("Ce navigateur ne sait pas faire de notifications."); return; }
      Notification.requestPermission().then(function (p) {
        R.notif = p === "granted"; ecrire(R);
        message(R.notif ? "Notification Windows activée." : "Notification refusée : le son et l'onglet préviennent quand même.");
      });
    });
    $("#m-lien").addEventListener("click", function () {
      if (!cale() || R.pause) { message("Cale (et relance) d'abord ton minuteur."); return; }
      var s = etat(), prochaine = Math.round(Date.now() + s.avantAlerte * 1000);
      var lien = location.href.split("#")[0] + "#alerte=" + prochaine + "&cycle=" + s.total;
      var fin = function () { message("Lien copié : envoie-le à ton équipe."); };
      if (navigator.clipboard) navigator.clipboard.writeText(lien).then(fin, function () { message(lien); });
      else message(lien);
    });
    var h = null;
    function lienEquipe() {
      h = location.hash.match(/alerte=(\d+)&cycle=(\d+)/);
      $("#m-equipe").hidden = !h;
    }
    lienEquipe();
    window.addEventListener("hashchange", lienEquipe);
    {
      var box = $("#m-equipe");
      $("#m-equipe-oui").addEventListener("click", function () {
        if (!h) return;
        var prochaine = +h[1], c = +h[2];
        if (c !== CYCLE_NORMAL) R.mesure = c; else R.mesure = null;
        R.freq = c === CYCLE_NORMAL ? "normal" : R.freq;
        var debut = prochaine - c * 1000;
        while (debut > Date.now()) debut -= c * 1000;
        box.hidden = true; history.replaceState(null, "", location.pathname);
        regler(debut); message("Minuteur de l'équipe repris.");
      });
    }
  }

  function tout() { majPage(); majBandeau(); }
  brancherPage();
  tout();
  setInterval(tout, 500);
  window.addEventListener("storage", function (e) { if (e.key === CLE) { R = lire(); dessinerFrise(); tout(); } });
  window.Minuteur = {
    PHASES: PHASES, CYCLE_NORMAL: CYCLE_NORMAL, mmss: mmss,
    etatActuel: function () { R = lire(); if (!R.freq) R.freq = "normal"; return cale() ? etat() : null; },
    enPause: function () { return !!R.pause; },
    vagueMaintenant: function () { R = lire(); if (!R.freq) R.freq = "normal"; regler(Date.now() - DEBUT_VAGUE * 1000); }
  };
})();
