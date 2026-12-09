(function () {
  var C = window.COPILOTE; if (!C) return;
  var $ = function (id) { return document.getElementById(id); };
  var zone = $("remede"), boutons = $("pannes"); if (!zone || !boutons) return;
  var choix = { je: "debut", veux: "survivre" }, panneChoisie = null;

  function esc(t) { var d = document.createElement("div"); d.textContent = t; return d.innerHTML; }
  function adresse(h) { history.replaceState(null, "", location.pathname + h); }

  function montrerPanne(p, garder) {
    panneChoisie = p.id;
    [].forEach.call(boutons.children, function (b) { b.setAttribute("aria-pressed", b.dataset.id === p.id ? "true" : "false"); });
    if (p.phrase) { montrerPhrase(true); $("phrase").classList.add("en-avant"); $("phrase").querySelector("button").focus(); return; }
    $("phrase").classList.remove("en-avant");
    var h = '<div class="remede-txt">';
    h += '<p class="remede-sur">' + (p.urgent ? "Urgent · " : "") + "Ma base " + esc(p.dit) + (p.sure ? "" : ' <span class="verif">◇ à vérifier en jeu</span>') + "</p>";
    h += '<p class="remede-symptome">' + esc(p.symptome) + "</p>";
    h += '<p class="remede-titre">3 gestes maintenant' + (p.sure ? "" : ' <span class="verif">◇ à vérifier en jeu</span>') + "</p>";
    h += '<ol class="gestes">' + p.gestes.map(function (g) { return "<li>" + g + "</li>"; }).join("") + "</ol>";
    if (p.source) h += '<p class="remede-source">Source : ' + esc(p.source) + "</p>";
    h += '<p class="remede-actions">';
    if (p.outil) h += '<a class="bt bt-plein" href="' + p.outil[0] + '">' + esc(p.outil[1]) + "</a>";
    h += '<a class="bt bt-vide" href="compagnon.html#recette=' + p.id + '">Suivre ces gestes dans le compagnon</a></p>';
    h += '<p class="remede-guide">Pour comprendre → <b>' + esc(p.guide) + '</b> <span class="prevu">guide prévu</span></p>';
    h += "</div>";
    h += '<figure class="img-vraie remede-img"><img src="images/voyant-remede.png" alt="" width="1122" height="1402" decoding="async"></figure>';
    zone.className = "remede on" + (p.urgent ? " urgent" : "");
    zone.innerHTML = h;
    if (garder !== false) adresse("#panne=" + p.id);
  }

  function montrerPhrase(garder) {
    panneChoisie = null;
    var r = C.reponses(choix.je, choix.veux), h = '<div class="remede-txt"><p class="remede-sur">Je suis ' + esc(libelle("je")) + " et je veux " + esc(libelle("veux")) + '</p><ul class="trois">';
    r.forEach(function (x) {
      h += '<li><span class="quoi">' + x[0] + "</span><div><b>" + esc(x[1]) + "</b>" + (x[3] ? "" : ' <span class="prevu">prévu</span>') + "<p>" + esc(x[2]) + "</p></div>" +
        (x[3] ? '<a class="bt bt-plein" href="' + x[3] + '">Ouvrir</a>' : '<a class="bt bt-vide" href="guides.html">Voir les guides prévus</a>') + "</li>";
    });
    h += "</ul></div>";
    zone.className = "remede on phrase-rep"; zone.innerHTML = h;
    if (garder !== false) adresse("#je=" + choix.je + "&veux=" + choix.veux);
  }
  function libelle(k) { var o = C.TROUS[k].filter(function (x) { return x[0] === choix[k]; })[0]; return o ? o[1] : ""; }

  C.PANNES.forEach(function (p) {
    var b = document.createElement("button"); b.type = "button"; b.className = "panne" + (p.urgent ? " urgente" : ""); b.dataset.id = p.id;
    b.setAttribute("aria-pressed", "false"); b.innerHTML = '<span class="panne-ma">Ma base</span> ' + esc(p.dit);
    b.addEventListener("click", function () { montrerPanne(p); });
    boutons.appendChild(b);
  });

  function fermerTout() { document.querySelectorAll(".trou .choix").forEach(function (u) { u.hidden = true; u.previousSibling.setAttribute("aria-expanded", "false"); }); }
  document.querySelectorAll(".trou").forEach(function (t) {
    var k = t.dataset.cle, b = document.createElement("button"), ul = document.createElement("ul"), actif = 0;
    b.type = "button"; b.setAttribute("aria-haspopup", "listbox"); b.setAttribute("aria-expanded", "false");
    ul.className = "choix"; ul.setAttribute("role", "listbox"); ul.hidden = true;
    t.appendChild(b); t.appendChild(ul);
    function dessiner() {
      b.textContent = libelle(k); ul.innerHTML = "";
      C.TROUS[k].forEach(function (o, i) {
        var li = document.createElement("li"); li.setAttribute("role", "option"); li.textContent = o[1];
        li.setAttribute("aria-selected", o[0] === choix[k] ? "true" : "false"); if (i === actif) li.classList.add("actif");
        li.addEventListener("click", function () { prendre(i); });
        ul.appendChild(li);
      });
    }
    function ouvrir() { fermerTout(); actif = Math.max(0, C.TROUS[k].findIndex(function (o) { return o[0] === choix[k]; })); dessiner(); ul.hidden = false; b.setAttribute("aria-expanded", "true"); }
    function prendre(i) { choix[k] = C.TROUS[k][i][0]; ul.hidden = true; b.setAttribute("aria-expanded", "false"); dessiner(); montrerPhrase(); [].forEach.call(boutons.children, function (x) { x.setAttribute("aria-pressed", "false"); }); b.focus(); }
    b.addEventListener("click", function () { ul.hidden ? ouvrir() : fermerTout(); });
    b.addEventListener("keydown", function (e) {
      if (ul.hidden) { if (e.key === "ArrowDown") { e.preventDefault(); ouvrir(); } return; }
      var n = C.TROUS[k].length;
      if (e.key === "ArrowDown") { e.preventDefault(); actif = (actif + 1) % n; dessiner(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); actif = (actif + n - 1) % n; dessiner(); }
      else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); prendre(actif); }
      else if (e.key === "Escape") { fermerTout(); }
    });
    t.redessiner = dessiner;
  });
  document.addEventListener("click", function (e) { if (!e.target.closest(".trou")) fermerTout(); });

  function lireAdresse() {
    var h = new URLSearchParams(location.hash.slice(1));
    ["je", "veux"].forEach(function (k) { var v = h.get(k); if (v && C.TROUS[k].some(function (o) { return o[0] === v; })) choix[k] = v; });
    document.querySelectorAll(".trou").forEach(function (t) { t.redessiner(); });
    var p = h.get("panne") && C.panne(h.get("panne"));
    if (p && !p.phrase) montrerPanne(p, false);
    else { [].forEach.call(boutons.children, function (x) { x.setAttribute("aria-pressed", "false"); }); montrerPhrase(false); }
  }
  lireAdresse();
  window.addEventListener("hashchange", function () { if (location.hash !== "#copilote") lireAdresse(); });
})();
