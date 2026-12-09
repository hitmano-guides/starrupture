(function () {
  var reduit = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var B = document.body, q = function (s) { return document.querySelector(s); };

  var blocs = document.querySelectorAll("main .bloc, body > .bloc");
  for (var i = 1; i < blocs.length; i++) {
    if (blocs[i].previousElementSibling && blocs[i].previousElementSibling.classList.contains("fissure")) continue;
    var f = document.createElement("div"); f.className = "fissure"; f.setAttribute("aria-hidden", "true");
    blocs[i].parentNode.insertBefore(f, blocs[i]);
  }
  var tete = q(".tete");
  if (tete) {
    var majTete = function () { var y = window.scrollY; if (y > 80) B.classList.add("defile"); else if (y < 4) B.classList.remove("defile"); };
    majTete(); window.addEventListener("scroll", majTete, { passive: true });
  }
  if (reduit) return;

  if ("IntersectionObserver" in window) {
    var aVoir = document.querySelectorAll(".bloc, .carte, .etapes > li, .etapes-longues > li, .piege, .frise > li");
    var vu = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("vu"); vu.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -40px 0px" });
    aVoir.forEach(function (b) { b.classList.add("monte"); vu.observe(b); });
  }

  document.addEventListener("pointermove", function (e) {
    var el = e.target.closest ? e.target.closest(".carte,.etapes > li") : null; if (!el) return;
    var r = el.getBoundingClientRect();
    el.style.setProperty("--mx", (e.clientX - r.left) + "px"); el.style.setProperty("--my", (e.clientY - r.top) + "px");
  }, { passive: true });

  if (!q(".hero")) return;
  var cv = document.createElement("canvas"); cv.id = "braises-accueil"; cv.setAttribute("aria-hidden", "true"); B.appendChild(cv);
  B.classList.add("avec-braises");
  var cx = cv.getContext("2d"), P = [], tourne = false, W = 0, H = 0;
  function taille() { var d = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); }
  function neuve(debut) {
    var braise = Math.random() < 0.6;
    return { b: braise, x: Math.random() * W, y: debut ? Math.random() * H : (braise ? H + 10 : -10), r: braise ? 1 + Math.random() * 2 : 1.5 + Math.random() * 2,
      v: braise ? 0.35 + Math.random() * 0.6 : 0.15 + Math.random() * 0.3, d: (Math.random() - .5) * .4, ph: Math.random() * 6.28, a: .35 + Math.random() * .5 };
  }
  function boucle() {
    if (!tourne) return;
    cx.clearRect(0, 0, W, H);
    for (var i = 0; i < P.length; i++) {
      var p = P[i]; p.ph += .02; p.x += p.d + Math.sin(p.ph) * .35; p.y += p.b ? -p.v : p.v;
      if (p.y < -20 || p.y > H + 20) P[i] = p = neuve(false);
      cx.fillStyle = p.b ? "rgba(255," + (150 + (p.r * 30 | 0)) + ",60," + (p.a * (.6 + .4 * Math.sin(p.ph * 2))) + ")" : "rgba(150,140,132," + (p.a * .45) + ")";
      cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.283); cx.fill();
    }
    requestAnimationFrame(boucle);
  }
  function lance() {
    if (tourne) return;
    taille(); P = []; var nb = Math.round(Math.min(25, W / 56)); for (var i = 0; i < nb; i++) P.push(neuve(true));
    tourne = true; requestAnimationFrame(boucle);
  }
  window.addEventListener("resize", function () { if (tourne) taille(); });
  document.addEventListener("visibilitychange", function () { if (document.hidden) tourne = false; else lance(); }); // s'arrête quand l'onglet est caché
  lance();
})();
