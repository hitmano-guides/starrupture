// ---------- « Signaler une erreur » : un petit formulaire par-dessus la page. Service Web3Forms ; la clé est à part, dans cle-formulaire.js, chargé seulement à l'ouverture.
(function () {
  if (typeof document === 'undefined') return;
  var T = {"titre":"Signaler une erreur","intro":"Une faute, une recette qui a changé, une phrase pas claire ? Dis-le-nous ici.","page":"Page","rempli":"Rempli tout seul, pour retrouver l’endroit.","faux":"Qu’est-ce qui est faux ?","obligatoire":"obligatoire","exemple":"Exemple : « La recette de cette pièce a changé depuis la dernière mise à jour. »","version":"Version du jeu","facultatif":"facultatif","exempleVersion":"Exemple : 0.4.1","mail":"Ton adresse mail","prive":"Ton adresse mail sert seulement à te répondre. Sans elle, pas de réponse possible, mais nous lisons ton message : il sert à corriger le site. Tout passe par le service Web3Forms.","plus":"En savoir plus","detail":["<b>Ce que tu envoies :</b> ton message, la page et la partie où tu es. La version du jeu et ton adresse mail, seulement si tu les écris. Rien ne t’oblige à nous écrire.","<b>Pourquoi :</b> corriger le site, et te répondre si tu as laissé ton adresse. Rien d’autre. Aucune décision automatique, aucun profilage.","<b>Base légale :</b> notre intérêt légitime, qui est de lire ton message, de corriger le site et de te répondre.","<b>Par où ça passe :</b> Web3Forms nous envoie ton message par mail, dans notre service de courrier. Il n’est pas gardé sur ce site.","Web3Forms est une entreprise basée en Inde. Ses serveurs sont ceux d’Amazon, hors de l’Union européenne. Elle dit appliquer les « clauses types » européennes, des règles écrites pour protéger les données : <a href=\"https://web3forms.com/privacy\" target=\"_blank\" rel=\"noopener\">web3forms.com/privacy (s’ouvre dans un nouvel onglet)</a>","Web3Forms peut aussi noter ton adresse IP (le numéro de ta connexion internet), ton navigateur, l’heure et la page d’où tu envoies, par exemple pour bloquer les messages indésirables.","<b>Combien de temps :</b> chez Web3Forms, 7 jours. Dans notre boîte mail, au plus 1 an, puis on efface.","<b>Tes droits :</b> tu peux demander à voir, corriger, effacer ou limiter ce que tu as envoyé, ou t’opposer à ce qu’on l’utilise.","Pour cela, écris-nous avec ce même formulaire. Laisse l’adresse mail de ton premier message. Tu n’en avais pas mis ? Dis-nous le jour et la page, pour que nous retrouvions ton message.","Tu peux aussi porter plainte auprès de l’Autorité de protection des données (l’organisme belge chargé de protéger tes données) : <a href=\"https://www.autoriteprotectiondonnees.be/\" target=\"_blank\" rel=\"noopener\">autoriteprotectiondonnees.be (s’ouvre dans un nouvel onglet)</a>","<b>Responsable du traitement :</b> Hitmano (pseudonyme d’une personne physique établie en Belgique).","<b>N’écris pas d’informations privées dans ton message.</b>"],"envoyer":"Envoyer","fermer":"Fermer","vide":"Écris d’abord ce qui est faux, puis appuie sur Envoyer.","mauvaisMail":"Ton adresse mail semble incomplète. Corrige-la, ou laisse la case vide.","cours":"Envoi en cours…","merci":"Merci, c’est parti ! Nous allons vérifier.","merciMail":"Merci, c’est parti ! Nous allons vérifier. Nous avons ton adresse pour te répondre.","deja":"Ce message est déjà parti, merci. Pour signaler autre chose, change ton texte.","coupe":"Pas de connexion internet : ton message n’est pas parti. Ton texte est toujours là. Réessaie quand la connexion revient.","rate":"L’envoi n’a pas marché. Ton texte est toujours là : réessaie dans un moment.","ferme":"Le formulaire n’est pas encore activé : ton message n’est pas parti. Reviens bientôt, merci !","sansjs":"Ce formulaire a besoin de JavaScript, qui est coupé dans ton navigateur. Allume-le, puis recharge la page."}, d = document, ici = (d.currentScript && d.currentScript.src || '').replace(/[^\/]*$/, ''), ENVOI = 'https://api.web3forms.com/submit', GARDE = 'starrupture-signaler', PARTI = 'starrupture-signale';
  var boite, f, etat, bouton, ouvreur, lieu = {}, enCours = false;
  function el(n, c, t) { var x = d.createElement(n); if (c) x.className = c; if (t) x.textContent = t; return x; }
  function lire(k) { try { return sessionStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function ecrire(k, v) { try { if (v) sessionStorage.setItem(k, v); else sessionStorage.removeItem(k); } catch (e) { } }
  function dire(t, sorte) { etat.textContent = t; etat.className = 'sig-etat' + (sorte ? ' ' + sorte : ''); }
  // la page et l'endroit : le chapitre ouvert, puis le dernier titre passé au-dessus du milieu de l'écran, si on est descendu
  function net(t) { return (t || '').replace(/\s+/g, ' ').trim(); }
  function reperer() {
    var ch = d.querySelector('.chapitre.vue'), h = d.querySelector('h1'), t = null, tout = d.querySelectorAll(ch ? '.chapitre.vue h3' : 'section h2,section h3');
    if (scrollY > 200) for (var i = 0; i < tout.length; i++) { var r = tout[i].getBoundingClientRect(); if (r.width && r.top < innerHeight / 2 && !tout[i].closest('.rail,.sig-cadre')) t = tout[i]; }
    var chap = ch ? [ch.getAttribute('data-nom'), ch.getAttribute('data-titre')].filter(function (x, i, l) { return x && l.indexOf(x) === i; }).join(', ') : '';
    lieu = { page: net(d.body.getAttribute('data-nom') || h && h.textContent), endroit: [chap, t && net(t.textContent)].filter(Boolean).join(' · '), adresse: ((location.protocol === 'file:' ? location.pathname.replace(/^.*\//, '') : location.pathname) + location.hash).slice(0, 300) };
  }
  function champ(nom, titre, aide, e) { var l = el('label', 'sig-champ'), s = el('span', '', titre); s.appendChild(el('small', '', ' (' + aide + ')')); e.name = nom; l.appendChild(s); l.appendChild(e); return l; }
  function construire() {
    boite = el('dialog', 'sig'); boite.setAttribute('aria-labelledby', 'sig-titre'); f = el('form', 'sig-form'); f.noValidate = true; f.setAttribute('autocomplete', 'on');
    var h = el('h2', '', T.titre); h.id = 'sig-titre'; f.appendChild(h); f.appendChild(el('p', 'sig-intro', T.intro));
    var li = el('p', 'sig-lieu'); f.appendChild(li);
    var m = el('textarea'); m.rows = 5; m.maxLength = 3000; m.required = true; m.placeholder = T.exemple; f.appendChild(champ('message', T.faux, T.obligatoire, m));
    var deux = el('div', 'sig-deux'), v = el('input'), a = el('input'); v.type = 'text'; v.maxLength = 40; v.placeholder = T.exempleVersion; v.setAttribute('autocomplete', 'off'); a.type = 'email'; a.maxLength = 120; a.setAttribute('autocomplete', 'email');
    deux.appendChild(champ('version', T.version, T.facultatif, v)); deux.appendChild(champ('email', T.mail, T.facultatif, a)); f.appendChild(deux); a.setAttribute('aria-describedby', 'sig-prive');
    // pièges à robots : invisibles, hors du clavier et des lecteurs d'écran
    var piege = el('div', 'sig-piege'), c = el('input'), w = el('input'); piege.setAttribute('aria-hidden', 'true'); c.type = 'checkbox'; c.name = 'botcheck'; w.type = 'text'; w.name = 'site'; [c, w].forEach(function (x) { x.tabIndex = -1; x.setAttribute('autocomplete', 'off'); piege.appendChild(x); }); f.appendChild(piege);
    var pv = el('p', 'sig-prive', T.prive); pv.id = 'sig-prive'; f.appendChild(pv); var plus = el('details', 'sig-plus'); plus.appendChild(el('summary', '', T.plus)); T.detail.forEach(function (x) { var p = el('p'); p.innerHTML = x; plus.appendChild(p); }); f.appendChild(plus);
    etat = el('p', 'sig-etat'); etat.setAttribute('role', 'status'); f.appendChild(etat);
    var b = el('div', 'sig-boutons'), z = el('button', 'sig-fermer', T.fermer); z.type = 'button'; bouton = el('button', 'sig-envoyer', T.envoyer); bouton.type = 'submit'; b.appendChild(z); b.appendChild(bouton); f.appendChild(b);
    boite.appendChild(f); d.body.appendChild(boite);
    z.addEventListener('click', function () { boite.close(); });
    // un clic à côté ferme ; un clic dans la marge du cadre ou sur sa barre de défilement ne ferme pas
    boite.addEventListener('mousedown', function (e) { var r = boite.getBoundingClientRect(); if (e.target === boite && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) boite.close(); });
    boite.addEventListener('close', function () { if (ouvreur) ouvreur.focus({ preventScroll: true }); });
    f.addEventListener('input', function () { ecrire(GARDE, JSON.stringify([m.value, v.value])); if (!enCours) dire(''); });
    f.addEventListener('submit', envoyer);
    try { var g = JSON.parse(lire(GARDE)); m.value = g[0] || ''; v.value = g[1] || ''; } catch (e) { }
  }
  function ouvrir(o) {
    reperer(); if (!boite) construire(); ouvreur = o; if (!enCours) { dire(''); boite.classList.remove('parti'); }
    var li = f.querySelector('.sig-lieu'); li.replaceChildren(el('b', '', T.page + '\u00a0: '), lieu.page + (lieu.endroit ? ' · ' + lieu.endroit : ''), el('small', '', T.rempli));
    boite.showModal(); f.elements.message.focus(); cle(function () { });
  }
  function cle(suite) {
    var k = function () { return String(window.XP_CLE_FORMULAIRE || '').trim(); }; if (k()) return suite(k()); if (location.protocol === 'file:') return suite(null); // sur le PC, pas de clé
    var s = d.createElement('script'); s.src = ici + 'cle-formulaire.js'; s.onload = function () { suite(k()); }; s.onerror = function () { s.remove(); suite(null); }; d.head.appendChild(s);
  }
  function fin(t, sorte) { enCours = false; bouton.disabled = false; dire(t, sorte); }
  function envoyer(e) {
    e.preventDefault(); if (enCours) return; var x = f.elements, texte = x.message.value.trim(), mail = x.email.value.trim();
    if (x.botcheck.checked || x.site.value) return;
    if (!texte) { dire(T.vide, 'non'); x.message.focus(); return; }
    if (mail && !x.email.checkValidity()) { dire(T.mauvaisMail, 'non'); x.email.focus(); return; }
    var trace = [lieu.adresse, texte, x.version.value.trim(), mail].join('\n'); if (lire(PARTI) === trace) { dire(T.deja, 'oui'); return; }
    enCours = true; bouton.disabled = true; dire(T.cours);
    cle(function (k) {
      if (!k || /^METTRE/.test(k)) return fin(k === null && location.protocol !== 'file:' ? (navigator.onLine === false ? T.coupe : T.rate) : T.ferme, 'non');
      var q = new FormData(), stop = window.AbortController ? new AbortController() : null, h = setTimeout(function () { if (stop) stop.abort(); }, 20000);
      q.append('access_key', k); q.append('subject', 'Site StarRupture - Erreur signalée : ' + lieu.page); q.append('from_name', 'Site StarRupture'); q.append('page', lieu.page); q.append('endroit', lieu.endroit); q.append('adresse', lieu.adresse); if (x.version.value.trim()) q.append('version', x.version.value.trim()); if (mail) q.append('email', mail); q.append('message', texte);
      fetch(ENVOI, { method: 'POST', headers: { Accept: 'application/json' }, body: q, signal: stop ? stop.signal : undefined }).then(function (r) { return r.json(); }).then(function (r) {
        if (!r || r.success !== true) throw new Error('refus'); clearTimeout(h); ecrire(PARTI, trace); ecrire(GARDE, ''); x.message.value = ''; fin(mail ? T.merciMail : T.merci, 'oui'); boite.classList.add('parti'); f.querySelector('.sig-fermer').focus();
      }).catch(function () { clearTimeout(h); fin(navigator.onLine === false ? T.coupe : T.rate, 'non'); });
    });
  }
  if (!window.HTMLDialogElement || !window.fetch) return; d.documentElement.classList.add('sig-js');
  d.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('[data-signaler]'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); ouvrir(a); });
})();
