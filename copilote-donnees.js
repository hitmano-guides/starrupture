(function () {
  var PANNES = [
    { id: "rupture", dit: "…va prendre la Rupture", urgent: true, sure: true,
      symptome: "L'alerte a sonné, ou le minuteur dit qu'elle approche.",
      gestes: ["<b>Rentre</b> à l'abri tout de suite : l'alerte dure environ 2 minutes avant la vague.",
               "<b>Reste</b> à couvert pendant la vague, la chaleur et la brûlure (environ 1 minute).",
               "<b>Prépare</b> ta sortie au refroidissement, puis <b>ressors</b> : sol nu, c'est le moment des grottes."],
      source: "Durées et conseils du Minuteur de Rupture (mesures de la communauté, Update 3, réglage Normal) · selon des joueurs",
      guide: "La Rupture expliquée : les 4 phases, l'abri, l'après", lien: "guide-03.html", outil: ["minuteur.html", "Ouvrir le minuteur"] },
    { id: "surchauffe", dit: "…surchauffe", sure: false,
      symptome: "La base chauffe trop (le guide « Le Base Core » est écrit pour ça).",
      gestes: ["<b>Repère</b> ce qui fait monter la chaleur.", "<b>Allège</b> la charge avant d'ajouter quoi que ce soit.", "<b>Relance</b> par paliers, pas tout d'un coup."],
      guide: "Le Base Core : chaleur, refroidissement, plusieurs bases", lien: "guide-06.html" },
    { id: "rails", dit: "…bloque sur les rails", sure: false,
      symptome: "Les livraisons s'arrêtent quelque part sur le réseau.",
      gestes: ["<b>Cherche</b> le carrefour où ça coince.", "<b>Sépare</b> les voies trop chargées.", "<b>Teste</b> avec un seul envoi à la fois."],
      guide: "Les rails sans prise de tête", lien: "guide-07.html" },
    { id: "progresser", dit: "…ne sait plus quoi débloquer", sure: false,
      symptome: "Tu ne sais pas quelle corporation monter ensuite.",
      gestes: ["<b>Regarde</b> ce qui te manque pour ta prochaine machine.", "<b>Choisis</b> une corporation et tiens-t'y un moment.", "<b>Garde</b> une réserve avant de tout dépenser."],
      guide: "Les corporations : qui monter, quand, et pourquoi", lien: "guide-08.html" },
    { id: "pause", dit: "…a changé depuis ma pause", sure: true,
      symptome: "Tu reviens après quelques semaines et rien n'est plus pareil.",
      gestes: ["<b>Lis</b> la page « Quoi de neuf » : les mises à jour en clair.", "<b>Vérifie</b> la version écrite en haut de chaque guide (Update 3).", "<b>Méfie-toi</b> des guides plus anciens trouvés ailleurs."],
      source: "Règles du site : chaque guide dit pour quelle version il est écrit",
      guide: "Quoi de neuf depuis janvier ?", lien: "guide-02.html", outil: ["quoi-de-neuf.html", "Ouvrir Quoi de neuf"] },
    { id: "autre", dit: "…autre chose", sure: true, phrase: true }
  ];

  var TROUS = {
    je: [["debut", "tout au début"], ["base", "avec ma base posée"], ["usine", "en train d'automatiser"], ["retour", "de retour après une pause"], ["coop", "en coop avec des amis"]],
    veux: [["survivre", "survivre à la Rupture"], ["construire", "faire grandir ma base"], ["progresser", "savoir quoi débloquer"], ["changements", "savoir ce qui a changé"], ["regler", "régler ma partie"]]
  };
  var REPONSES = {
    minuteur: ["Outil", "Le Minuteur de Rupture", "Cale-le en 10 secondes sur ta partie : il te prévient avant la vague.", "minuteur.html"],
    compagnon: ["Outil", "Le compagnon de partie", "Le minuteur et l'étape du moment, dans une petite fenêtre au-dessus du jeu.", "compagnon.html"],
    debuter: ["Guide", "Bien démarrer sur Arcadia-7", "Boire et manger, l'arme et l'outil de minage, le Base Core, l'habitat, l'abri pendant la Rupture.", "guide-01.html"],
    rupture: ["Guide", "La Rupture expliquée : les 4 phases, l'abri, l'après", "Les phases, les grottes et le quartz après la vague, la fréquence réglable.", "guide-03.html"],
    core: ["Guide", "Le Base Core : chaleur, refroidissement, plusieurs bases", "La capacité de surchauffe, les amplificateurs, l'amélioration du cœur.", "guide-06.html"],
    rails: ["Guide", "Les rails sans prise de tête", "Le principe « à la demande », les rails 1, 2 et 3, les carrefours, les priorités des drones.", "guide-07.html"],
    corpo: ["Guide", "Les corporations : qui monter, quand, et pourquoi", "Les corporations, les Data Points, les War Bonds, le terminal.", "guide-08.html"],
    neuf: ["Guide", "Quoi de neuf depuis janvier ?", "Les Updates 1, 2 et 3 en clair, et ce que les anciens guides disent de faux.", "guide-02.html"],
    reglages: ["Guide", "Partie personnalisée : les 21 réglages, lesquels choisir", "Chaque réglage de la partie personnalisée, expliqué.", "guide-05.html"],
    coop: ["Guide", "Jouer à plusieurs : coop, hôte, serveur dédié", "Héberger, rejoindre, partager le travail.", "guide-17.html"]
  };
  var TABLE = [
    ["debut", "survivre", ["debuter", "rupture", "minuteur"]],
    ["debut", "construire", ["debuter", "core", "compagnon"]],
    ["debut", "progresser", ["debuter", "corpo", "rupture"]],
    ["debut", "changements", ["neuf", "debuter", "rupture"]],
    ["debut", "regler", ["reglages", "debuter", "minuteur"]],
    ["base", "survivre", ["rupture", "core", "compagnon"]],
    ["base", "construire", ["core", "rails", "corpo"]],
    ["usine", "construire", ["rails", "core", "corpo"]],
    ["usine", "survivre", ["core", "rupture", "compagnon"]],
    ["*", "progresser", ["corpo", "rails", "core"]],
    ["retour", "regler", ["reglages", "neuf", "minuteur"]],
    ["retour", "*", ["neuf", "minuteur", "corpo"]],
    ["coop", "survivre", ["minuteur", "rupture", "coop"]],
    ["coop", "*", ["coop", "minuteur", "rails"]],
    ["*", "changements", ["neuf", "reglages", "rupture"]],
    ["*", "regler", ["reglages", "rupture", "minuteur"]],
    ["*", "survivre", ["rupture", "compagnon", "core"]],
    ["*", "construire", ["core", "rails", "compagnon"]]
  ];
  function reponses(je, veux) {
    for (var i = 0; i < TABLE.length; i++) {
      var l = TABLE[i];
      if ((l[0] === "*" || l[0] === je) && (l[1] === "*" || l[1] === veux)) return l[2].map(function (k) { return REPONSES[k]; });
    }
    return [REPONSES.minuteur, REPONSES.compagnon, REPONSES.debuter];
  }
  function panne(id) { for (var i = 0; i < PANNES.length; i++) if (PANNES[i].id === id) return PANNES[i]; return null; }
  function sansBalises(t) { var d = document.createElement("div"); d.innerHTML = t; return d.textContent; }

  window.COPILOTE = { PANNES: PANNES, TROUS: TROUS, REPONSES: REPONSES, reponses: reponses, panne: panne, sansBalises: sansBalises };
})();
