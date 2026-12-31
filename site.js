// Recherche et familles, sommaire des guides, barre du minuteur. Tout se passe dans la page : rien n'est envoyé.
(function () {
  var d = document, tous = function (s, z) { return [].slice.call((z || d).querySelectorAll(s)); };
  var nu = function (t) { return t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[’'\s]+/g, " ").trim(); };

  // la carte des plans : même page, à la place de la liste ; avant la recherche, pour que la liste soit visible quand un lien mène à une fiche
  var carte = d.getElementById("carte");
  if (carte) {
    var liste = d.getElementById("liste-plans"), vues = d.querySelector("[data-vues]"), tris = d.querySelector(".barre [data-famille]").parentNode, cherche = d.getElementById("q-plans"), lieux = tous("[data-lieu]", carte), accueil = carte.querySelector(".pan-0"), aucun = carte.querySelector(".rien-c");
    var presse = function (cle, v) { tous("[data-" + cle + "]").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-" + cle) === v ? "true" : "false"); }); };
    var vue = function (v) { carte.hidden = v !== "carte"; liste.hidden = tris.hidden = v === "carte"; presse("vue", v); habille(); };
    var theme = function (v) { tous("[data-carte]", carte).forEach(function (x) { x.hidden = x.dataset.carte !== v; }); presse("theme", v); habille(); };
    // « Tous les lieux » : ce qui parle des plans s'efface, le titre change
    var habille = function () { var l = !carte.hidden && !carte.querySelector(".tous-lieux").hidden; tous("[data-hors-lieux]").forEach(function (x) { x.classList.toggle("cache-l", l); }); d.querySelector("[data-pour-lieux]").hidden = !l; cherche.placeholder = l ? "Un lieu" : "Un plan ou un lieu"; };
    var montre = function (id) { lieux.forEach(function (l) { l.classList.toggle("choisi", l.dataset.lieu === id); }); tous(".pan-l", carte).forEach(function (p) { p.hidden = p.id !== id; }); accueil.hidden = !!id; };
    var clic = function (id) { montre(id); accueil.parentNode.scrollIntoView({ block: "nearest" }); }; // fenêtre étroite : le panneau est sous la carte
    var allume = function () { var mots = nu(cherche.value).split(" ").filter(Boolean), n = 0, seul; lieux.forEach(function (l) { var ok = mots.every(function (m) { return l.dataset.q.indexOf(m) >= 0; }); l.classList.toggle("eteint", !ok); if (ok) { n++; seul = l.dataset.lieu; } }); var tl = carte.querySelector(".tous-lieux"); tous(".lx, .noms-p li", tl).forEach(function (x) { x.hidden = !mots.every(function (m) { return nu(x.textContent).indexOf(m) >= 0; }); }); tous("a.lieu", tl).forEach(function (x) { x.classList.toggle("eteint", d.getElementById(x.getAttribute("href").slice(1)).hidden); }); tous(".lieux", tl).forEach(function (x) { x.hidden = x.previousElementSibling.hidden = !x.querySelector(".lx:not([hidden])"); });
      aucun.hidden = n > 0; montre(mots.length && n === 1 ? seul : ""); if (!n) accueil.hidden = true; };
    var ancre = function () { var h = location.hash; if (h === "#carte" || h === "#carte-ressources") { vue("carte"); theme(h === "#carte" ? "plans" : "ressources"); carte.scrollIntoView(); } else if (h === "#lieux" || h.indexOf("#l-") === 0) { vue("carte"); theme("lieux"); presse("vue", "lieux"); (d.getElementById(h.slice(1)) || carte).scrollIntoView(); } else if (h.length > 1 && liste.querySelector('[id="' + h.slice(1).replace(/[^a-z0-9-]/g, "") + '"]')) vue("liste"); };
    vues.hidden = false; cherche.addEventListener("input", allume);
    tous("[data-vue]").forEach(function (b) { b.addEventListener("click", function () { if (b.dataset.vue === "lieux") { vue("carte"); theme("lieux"); presse("vue", "lieux"); } else { if (b.dataset.vue === "carte") theme("plans"); vue(b.dataset.vue); } }); });
    tous("[data-theme]").forEach(function (b) { b.addEventListener("click", function () { theme(b.dataset.theme); presse("vue", "carte"); }); });
    lieux.forEach(function (l) { l.addEventListener("click", function () { clic(l.dataset.lieu); }); l.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); clic(l.dataset.lieu); } }); });
    tous(".pan-l a, .pls a", carte).forEach(function (a) { a.addEventListener("click", function () { vue("liste"); if (a.hash === location.hash) setTimeout(function () { d.getElementById(a.hash.slice(1)).scrollIntoView(); }, 0); }); });
    window.addEventListener("hashchange", ancre); ancre();
  }

  tous("[data-filtre]").forEach(function (zone) {
    var champ = d.getElementById(zone.dataset.filtre), items = tous("[data-q]", zone), groupes = tous("[data-groupe]", zone), rien = zone.querySelector(".rien");
    var boutons = tous("[data-famille]"), famille = "", cache = zone.dataset.vide === "cache";
    function trier() {
      var mots = nu(champ.value).split(" ").filter(Boolean), vus = 0;
      items.forEach(function (x) {
        var g = x.closest("[data-groupe]"), ok = mots.every(function (m) { return x.dataset.q.indexOf(m) >= 0; }) && (!famille || (x.dataset.besoin ? x.dataset.besoin.split(" ").indexOf(famille) >= 0 : !g || g.dataset.groupe === famille)) && !(cache && !mots.length);
        x.hidden = !ok; if (ok) vus++;
      });
      tous("[data-sous]", zone).forEach(function (g) { g.hidden = !g.querySelector("[data-q]:not([hidden])"); });
      groupes.forEach(function (g) { g.hidden = g.hasAttribute("data-q") ? g.hidden : !g.querySelector("[data-q]:not([hidden])"); });
      tous(".cinq-m", zone).forEach(function (c) { c.classList.toggle("filtre", mots.length > 0); });
      tous("[data-repos]", zone).forEach(function (x) { x.hidden = mots.length > 0 || !!famille; }); // rangé pendant une recherche : le résultat vient tout de suite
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

  // touches : AZERTY ou QWERTY, le choix reste sur cet ordinateur
  var claviers = tous("[data-clavier]");
  if (claviers.length) {
    var pose = function (v) { claviers.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.clavier === v ? "true" : "false"); }); tous("kbd[data-az]").forEach(function (k) { k.textContent = k.dataset[v]; }); };
    var garde = null; try { garde = localStorage.getItem("sr-clavier"); } catch (e) {}
    claviers[0].parentNode.hidden = false; pose(garde === "qw" ? "qw" : "az");
    claviers.forEach(function (b) { b.addEventListener("click", function () { pose(b.dataset.clavier); try { localStorage.setItem("sr-clavier", b.dataset.clavier); } catch (e) {} }); });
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

  // les plans trouvés : gardés sur cet ordinateur, jamais envoyés
  var coches = tous("[data-plan]"), compte = d.querySelector("[data-compte-plans]"), CLE = "starrupture-plans";
  if (coches.length && compte) {
    var gardes = []; try { gardes = JSON.parse(localStorage.getItem(CLE)) || []; } catch (e) { gardes = []; }
    if (!Array.isArray(gardes)) gardes = [];
    var dire = function () { var n = coches.filter(function (c) { return c.checked; }).length; compte.hidden = false; compte.textContent = "Mes plans trouvés : " + n + " sur " + coches.length + compte.dataset.detail; coches.forEach(function (c) { c.closest(".fx").classList.toggle("trouve-p", c.checked); tous('[data-pl="' + c.dataset.plan + '"]').forEach(function (x) { x.classList.toggle("vu", c.checked); }); }); };
    coches.forEach(function (c) { c.checked = gardes.indexOf(c.dataset.plan) >= 0; c.addEventListener("change", function () { try { localStorage.setItem(CLE, JSON.stringify(coches.filter(function (x) { return x.checked; }).map(function (x) { return x.dataset.plan; }))); } catch (e) { /* navigation privée : la coche reste jusqu'à la fermeture */ } dire(); }); });
    dire();
  }
})();
