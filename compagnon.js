(function () {
  var C = window.COPILOTE, M = window.Minuteur; if (!C || !M) return;
  var CLE = "starrupture-compagnon";
  var boite = document.getElementById("compagnon"); if (!boite) return;
  var $ = function (id) { return boite.querySelector("#" + id) || document.getElementById(id); };
  function lire() { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { return {}; } }
  var E = lire();
  function garder() { try { localStorage.setItem(CLE, JSON.stringify(E)); } catch (e) {} }

  var RECETTES = C.PANNES.filter(function (p) { return !p.phrase; });
  function recette() { return C.panne(E.recette) || RECETTES[0]; }
  var h = location.hash.match(/recette=([a-z]+)/);
  if (h && C.panne(h[1]) && !C.panne(h[1]).phrase) { E.recette = h[1]; E.etape = 0; garder(); }
  var sel = $("cp-choix");
  RECETTES.forEach(function (p) { var o = document.createElement("option"); o.value = p.id; o.textContent = "Ma base " + p.dit + (p.sure ? "" : " (selon des joueurs)"); sel.appendChild(o); });
  sel.addEventListener("change", function () { E.recette = sel.value; E.etape = 0; garder(); dessinerRecette(); });

  function dessinerRecette() {
    var r = recette(), n = r.gestes.length;
    E.etape = Math.max(0, Math.min(n - 1, E.etape || 0));
    sel.value = r.id;
    $("cp-quoi").textContent = "Ma base " + r.dit;
    $("cp-ex").hidden = !!r.sure;
    $("cp-num").textContent = "Étape " + (E.etape + 1) + " / " + n;
    $("cp-action").innerHTML = r.gestes[E.etape];
    var pts = ""; for (var i = 0; i < n; i++) pts += '<li class="' + (i < E.etape ? "fait" : i === E.etape ? "ici" : "") + '"></li>';
    $("cp-points").innerHTML = pts;
    $("cp-avant").disabled = E.etape === 0;
    $("cp-suivant").textContent = E.etape === n - 1 ? "C'est fait ✓" : "Suivant →";
  }
  function avancer(d) {
    var n = recette().gestes.length;
    if (d > 0 && E.etape === n - 1) { $("cp-action").innerHTML = "Les 3 gestes sont faits. Pour comprendre : <b>" + recette().guide + "</b> · <a href='" + recette().lien + "' target='_blank' rel='noopener'>Lire le guide</a>"; $("cp-num").textContent = "Terminé"; return; }
    E.etape = Math.max(0, Math.min(n - 1, (E.etape || 0) + d)); garder(); dessinerRecette();
  }
  $("cp-suivant").addEventListener("click", function () { avancer(1); });
  $("cp-avant").addEventListener("click", function () { avancer(-1); });
  function touches(doc) {
    doc.addEventListener("keydown", function (e) {
      var t = e.target && e.target.tagName;
      if (/^(INPUT|SELECT|TEXTAREA)$/.test(t)) return;
      if (e.key === "ArrowRight" || (e.code === "Space" && t !== "BUTTON" && t !== "A")) { e.preventDefault(); avancer(1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); avancer(-1); }
    });
  }
  touches(document);

  var dernierePhase = null, annonce2min = null;
  function parler(txt) {
    if (!E.voix || !window.speechSynthesis) return;
    var u = new SpeechSynthesisUtterance(txt); u.lang = "fr-FR";
    var v = speechSynthesis.getVoices().filter(function (x) { return /^fr/i.test(x.lang); })[0]; if (v) u.voice = v;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }
  function majMinuteur() {
    var s = M.etatActuel(), ch = $("cp-chiffre"), ph = $("cp-phase"), co = $("cp-conseil");
    if (!s) {
      ch.textContent = "--:--"; ch.classList.add("vide"); ph.hidden = true; co.textContent = "Pas réglé · à régler selon ta partie";
      $("cp-caler").hidden = false; boite.classList.remove("danger"); dernierePhase = null; return;
    }
    $("cp-caler").hidden = true;
    ch.classList.remove("vide"); ch.textContent = M.mmss(s.avantAlerte); ph.hidden = false;
    ph.textContent = s.phase[0] + (M.enPause() ? " · en pause" : ""); ph.className = "cp-phase " + s.phase[3]; co.textContent = s.phase[2];
    boite.classList.toggle("danger", s.phase[3] === "danger");
    if (dernierePhase !== null && dernierePhase !== s.i) parler(s.phase[0] + ". " + s.phase[2]);
    var cycleNo = Math.floor(s.total ? (Date.now() / 1000 - s.ecoule) / s.total : 0);
    if (!M.enPause() && s.avantAlerte <= 120 && s.avantAlerte > 100 && annonce2min !== cycleNo) { annonce2min = cycleNo; parler("Attention : alerte de Rupture dans deux minutes."); }
    dernierePhase = s.i;
    if (window.pipFenetre) window.pipFenetre.document.title = M.mmss(s.avantAlerte) + " · " + s.phase[0];
  }
  $("cp-vague").addEventListener("click", function () { M.vagueMaintenant(); majMinuteur(); });

  function dessinerVoix() { var b = $("cp-voix"); b.setAttribute("aria-pressed", E.voix ? "true" : "false"); b.textContent = "Voix : " + (E.voix ? "active" : "coupée"); }
  $("cp-voix").addEventListener("click", function () {
    E.voix = !E.voix; garder(); dessinerVoix();
    if (E.voix) { if (window.speechSynthesis) parler("Voix active. Je t'annoncerai la Rupture."); else $("cp-etat").textContent = "Ce navigateur ne sait pas parler : la voix ne marchera pas ici."; }
  });

  var peutPip = "documentPictureInPicture" in window;
  var bEp = $("cp-epingler");
  if (!peutPip) {
    bEp.textContent = "Ouvrir dans une petite fenêtre";
    $("cp-etat").innerHTML = "Ce navigateur ne sait pas garder une fenêtre <b>toujours au-dessus</b> du jeu (il faut Chrome ou Edge récents). Le bouton ouvre une petite fenêtre à part, à placer à côté du jeu ou sur un 2<sup>e</sup> écran.";
  }
  bEp.addEventListener("click", async function () {
    if (!peutPip) {
      var w = window.open(location.pathname + "#compact", "compagnon-starrupture", "popup,width=420,height=640");
      if (!w) $("cp-etat").textContent = "La petite fenêtre a été bloquée par le navigateur : le compagnon reste dans cette page.";
      return;
    }
    if (window.pipFenetre) { window.pipFenetre.close(); return; }
    try {
      var f = await documentPictureInPicture.requestWindow({ width: 380, height: 520 });
      window.pipFenetre = f;
      [].forEach.call(document.querySelectorAll('link[rel="stylesheet"]'), function (l) { var c = f.document.createElement("link"); c.rel = "stylesheet"; c.href = l.href; f.document.head.appendChild(c); });
      f.document.body.className = "style-a dans-pip";
      f.document.body.appendChild(boite);
      touches(f.document);
      bEp.textContent = "Remettre dans la page";
      f.addEventListener("pagehide", function () { $("cp-place").appendChild(boite); window.pipFenetre = null; bEp.textContent = "Épingler par-dessus le jeu"; });
    } catch (e) { $("cp-etat").textContent = "La fenêtre flottante a été refusée (" + e.message + ") : le compagnon reste dans cette page."; }
  });

  if (/compact/.test(location.hash)) document.body.classList.add("compact");

  window.addEventListener("storage", function (e) { if (e.key === CLE) { E = lire(); dessinerRecette(); dessinerVoix(); } });

  dessinerRecette(); dessinerVoix(); majMinuteur(); setInterval(majMinuteur, 500);
})();
