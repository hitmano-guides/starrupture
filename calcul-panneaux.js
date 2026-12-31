// Combien de panneaux solaires : 10 MW par panneau v.1, un de plus pour la marge. Rien n'est envoyé.
(function () {
  var d = document, zone = d.getElementById("calcul"), res = d.getElementById("calc-res"); if (!zone || !res) return;
  var champs = [].slice.call(zone.querySelectorAll("input[data-mw]"));
  function lire(c) { var n = Math.floor(Number(c.value)); return n > 0 ? Math.min(n, 999) : 0; }
  function calculer() {
    var mw = champs.reduce(function (t, c) { return t + lire(c) * Number(c.dataset.mw); }, 0), n = Math.ceil(mw / 10), t = mw ? n + 1 : 0;
    res.querySelector("b").textContent = t + (t > 1 ? " panneaux" : " panneau");
    res.querySelector("span").textContent = mw ? mw + "\u00a0MW à fournir\u00a0: " + n + " Solar Generator v.1, plus 1 de marge." : "Aucune machine : aucun panneau.";
  }
  champs.forEach(function (c) { c.addEventListener("input", calculer); }); calculer();
})();
