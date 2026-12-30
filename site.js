// Recherche et familles, sommaire des guides, barre du minuteur. Tout se passe dans la page : rien n'est envoyé.
(function () {
  var d = document, tous = function (s, z) { return [].slice.call((z || d).querySelectorAll(s)); };
  var nu = function (t) { return t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[’'\s]+/g, " ").trim(); };

  tous("[data-filtre]").forEach(function (zone) {
    var champ = d.getElementById(zone.dataset.filtre), items = tous("[data-q]", zone), groupes = tous("[data-groupe]", zone), rien = zone.querySelector(".rien");
    var boutons = tous("[data-famille]"), famille = "", cache = zone.dataset.vide === "cache";
    function trier() {
      var mots = nu(champ.value).split(" ").filter(Boolean), vus = 0;
      items.forEach(function (x) {
        var g = x.closest("[data-groupe]"), ok = mots.every(function (m) { return x.dataset.q.indexOf(m) >= 0; }) && (!famille || !g || g.dataset.groupe === famille) && !(cache && !mots.length);
        x.hidden = !ok; if (ok) vus++;
      });
      groupes.forEach(function (g) { g.hidden = g.hasAttribute("data-q") ? g.hidden : !g.querySelector("[data-q]:not([hidden])"); });
      tous(".cinq-m", zone).forEach(function (c) { c.classList.toggle("filtre", mots.length > 0); });
      if (rien) rien.hidden = vus > 0 || (cache && !mots.length);
    }
    function choisir(f) { famille = f; boutons.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.famille === f ? "true" : "false"); }); trier(); }
    boutons.forEach(function (b) { b.addEventListener("click", function () { choisir(b.dataset.famille); }); });
    champ.addEventListener("input", trier);
    function adresse() {
      var h = decodeURIComponent(location.hash.slice(1)); if (!h) return;
      if (boutons.some(function (b) { return b.dataset.famille === h; })) { champ.value = ""; return choisir(h); } // une famille s'ouvre entière, même après une recherche
      var but = d.getElementById(h); // un lien vers une carte cachée par la recherche la montre
      if (but && zone.contains(but) && (but.hidden || but.closest("[hidden]"))) { champ.value = ""; choisir(""); but.scrollIntoView(); }
    }
    window.addEventListener("hashchange", adresse); trier(); adresse();
  });

  // le sommaire suit la lecture ; une colonne plus haute que l'écran défile toute seule
  var liens = tous(".som a");
  if (liens.length) {
    var parties = liens.map(function (a) { return d.getElementById(a.getAttribute("href").slice(1)); }), ici = -1, prevu = false;
    var suivre = function () {
      prevu = false; var n = 0, bas = window.innerHeight + window.scrollY >= d.documentElement.scrollHeight - 4;
      parties.forEach(function (p, i) { if (p && p.getBoundingClientRect().top < window.innerHeight * 0.35) n = i; });
      if (bas) n = Math.max(n, parties.length - 1);
      if (n === ici) return; ici = n;
      liens.forEach(function (a, i) { a.classList.toggle("ici", i === n); if (i === n) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
      var l = liens[n], z = l && l.closest(".fond"); if (z && z.scrollHeight > z.clientHeight + 1) z.scrollTop += l.getBoundingClientRect().top - z.getBoundingClientRect().top - z.clientHeight / 2;
    };
    var demander = function () { if (!prevu) { prevu = true; requestAnimationFrame(suivre); } };
    window.addEventListener("scroll", demander, { passive: true }); suivre();
    window.addEventListener("resize", demander); window.addEventListener("load", demander);
  }

  tous("[data-ouvre]").forEach(function (b, i, l) {
    b.addEventListener("click", function () {
      var ouvrir = b.getAttribute("aria-expanded") !== "true";
      l.forEach(function (x) { var o = x === b && ouvrir; x.setAttribute("aria-expanded", o ? "true" : "false"); d.getElementById(x.dataset.ouvre).hidden = !o; });
      if (ouvrir) { var c = d.getElementById(b.dataset.ouvre).querySelector("input,button"); if (c) c.focus(); }
    });
  });

  // accueil : la barre se remplit jusqu'à l'alerte ; minuteur : la phase en cours est entourée
  var trait = d.querySelector(".barre4 b"), cases = tous(".case[data-phase]");
  if (window.Minuteur && (trait || cases.length)) {
    var maj = function () {
      var s = window.Minuteur.etatActuel();
      if (trait && s) trait.style.left = (s.avantVague !== null ? 100 : Math.max(0, Math.min(100, 100 * (1 - s.avantAlerte / s.total)))).toFixed(1) + "%";
      cases.forEach(function (c) { c.classList.toggle("la", !!s && s.phase[0] === c.dataset.phase); });
    };
    maj(); setInterval(maj, 1000);
  }
})();
