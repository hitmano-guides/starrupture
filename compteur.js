(function () {
  var ADRESSE = "https://VOTRE-CODE.goatcounter.com/count";
  var SITE = "guide.starrupture.xperium.be";
  if (location.hostname !== SITE || /VOTRE-CODE/.test(ADRESSE)) return;

  var s = document.createElement("script");
  s.async = true;
  s.src = "https://gc.zgo.at/count.js";
  s.setAttribute("data-goatcounter", ADRESSE);
  document.head.appendChild(s);

  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest('a[href*=".pdf"]') : null;
    if (!a || !window.goatcounter || !window.goatcounter.count) return;
    var fichier = a.getAttribute("href").split("#")[0].split("?")[0].split("/").pop();
    var facon = a.hasAttribute("download") ? "téléchargé" : "lu en ligne";
    window.goatcounter.count({ path: "pdf/" + fichier + " (" + facon + ")", title: fichier, event: true });
  }, true);
})();
