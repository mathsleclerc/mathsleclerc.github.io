/* Cours interactif — Probabilités (6e) : figures, simulations et activités */
(function () {
  const { S, T } = Diapo;
  const $ = s => document.querySelector(s);
  const C = { bleu: "#1f5fa8", vert: "#2e8b57", orange: "#d9822b", violet: "#6b5bb5", rouge: "#c4302b", jaune: "#d9a400", gris: "#8796aa", texte: "#1c2430", doux: "#5a6778" };
  const COUL = { rouge: "#e0574f", bleu: "#4f8fd6", vert: "#4fb37a", jaune: "#f2c230", noir: "#3a3f48", blanc: "#ffffff" };
  const alea = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const choisir = t => t[Math.floor(Math.random() * t.length)];
  const melanger = t => { t = t.slice(); for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };
  const arr = x => Math.round(x * 1e9) / 1e9;
  const fr = x => { const s = String(arr(x)); const [e, d] = s.split("."); return e.replace(/\B(?=(\d{3})+(?!\d))/g, " ") + (d ? "," + d : ""); };
  const pgcd = (a, b) => b ? pgcd(b, a % b) : Math.abs(a);
  const fH = (a, b) => `<span class="frac"><span>${a}</span><span>${b}</span></span>`;
  const simple = (a, b) => { const g = pgcd(a, b) || 1; return [a / g, b / g]; };
  /* saisie → nombre : « 3/10 », « 0,3 », « 30 % » ; null si illisible */
  function lire(s) {
    s = String(s).trim().replace(/[\s ]/g, "");
    let m = s.match(/^(\d+)\/(\d+)$/);
    if (m) return +m[2] ? { v: +m[1] / +m[2], p: +m[1], q: +m[2], type: "frac" } : null;
    m = s.match(/^(\d+(?:[,.]\d+)?)%$/);
    if (m) return { v: parseFloat(m[1].replace(",", ".")) / 100, type: "pct" };
    m = s.match(/^\d+(?:[,.]\d+)?$/);
    if (m) return { v: parseFloat(s.replace(",", ".")), type: "dec", dec: (s.split(/[,.]/)[1] || "").length };
    return null;
  }
  const proche = (x, y, e = 1e-9) => Math.abs(x - y) < e;
  const retour = (el, h, k) => { el.innerHTML = h || ""; el.classList.remove("ok", "ko"); if (k) el.classList.add(k); };
  const revoir = (id, txt) => `<br><button class="btn" data-revoir="${id}">↺ ${txt}</button>`;
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-revoir]"); if (!b) return;
    const i = [...document.querySelectorAll(".slide")].findIndex(s => s.id === b.dataset.revoir);
    const a = document.querySelectorAll("#sommaire a")[i]; if (a) a.click();
  });
  function compteur(el) {
    let ok = 0, tot = 0;
    const maj = () => el.textContent = tot ? `Réussis du premier coup : ${ok} / ${tot}` : "";
    return { juste(premier) { tot++; if (premier) ok++; maj(); } };
  }
  function surEntree(inp, f) { inp.addEventListener("keydown", e => { if (e.key === "Enter") f(); e.stopPropagation(); }); }
  const vider = svg => { svg.innerHTML = ""; return svg; };
  /* écriture d'une probabilité : fraction simplifiée + décimal si possible */
  function ecrireP(f, n) {
    const [a, b] = simple(f, n); let h = fH(f, n);
    if (a !== f) h += " = " + fH(a, b);
    let d = b; while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5;
    if (d === 1 && f !== 0 && f !== n) h += " = " + fr(f / n);
    return h;
  }

  /* ---------- dessins : dé, bille, roue ---------- */
  const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
  function de(g, x, y, s, n, o = {}) {
    S("rect", { x: x - s / 2, y: y - s / 2, width: s, height: s, rx: s * 0.18, fill: o.fond || "#fff", stroke: o.bord || C.texte, "stroke-width": o.ep || 3 }, g);
    (PIPS[n] || []).forEach(([i, j]) => S("circle", { cx: x + i * s * 0.27, cy: y + j * s * 0.27, r: s * 0.085, fill: o.pip || C.texte }, g));
  }
  function bille(g, x, y, r, coul, o = {}) {
    S("circle", { cx: x, cy: y, r, fill: COUL[coul] || coul, stroke: o.bord || C.texte, "stroke-width": o.ep || 2 }, g);
    S("circle", { cx: x - r * 0.35, cy: y - r * 0.35, r: r * 0.22, fill: "#fff", opacity: coul === "blanc" ? 0 : .45 }, g);
  }
  function sac(g, cx, cy, w, billes, o = {}) {
    const h = w * 0.95;
    S("path", { d: `M${cx - w * 0.32},${cy - h * 0.42} Q${cx - w * 0.55},${cy + h * 0.1} ${cx - w * 0.42},${cy + h * 0.42} L${cx + w * 0.42},${cy + h * 0.42} Q${cx + w * 0.55},${cy + h * 0.1} ${cx + w * 0.32},${cy - h * 0.42} Z`, fill: "#f3e3c3", stroke: "#8a6a3a", "stroke-width": 3 }, g);
    S("path", { d: `M${cx - w * 0.36},${cy - h * 0.42} L${cx + w * 0.36},${cy - h * 0.42}`, stroke: "#8a6a3a", "stroke-width": 6, "stroke-linecap": "round" }, g);
    const n = billes.length, par = Math.ceil(Math.sqrt(n * 1.6)), r = Math.min(w / (par * 2.6), 26);
    billes.forEach((c, i) => {
      const row = Math.floor(i / par), col = i % par, nrow = Math.ceil(n / par), ncol = row === nrow - 1 ? n - row * par : par;
      bille(g, cx + (col - (ncol - 1) / 2) * r * 2.3, cy + h * 0.25 - (nrow - 1 - row) * r * 2.2, r, c, { ep: o.surb && o.surb(i) ? 4 : 2, bord: o.surb && o.surb(i) ? C.jaune : C.texte });
    });
  }
  function roue(g, cx, cy, R, secteurs, o = {}) {
    let a = -Math.PI / 2; const tot = secteurs.reduce((s, x) => s + (x.p || 1), 0);
    secteurs.forEach((x, i) => {
      const da = 2 * Math.PI * (x.p || 1) / tot, a1 = a + da, big = da > Math.PI ? 1 : 0;
      S("path", { d: `M${cx},${cy} L${cx + R * Math.cos(a)},${cy + R * Math.sin(a)} A${R},${R} 0 ${big} 1 ${cx + R * Math.cos(a1)},${cy + R * Math.sin(a1)} Z`, fill: COUL[x.c] || x.c, stroke: "#fff", "stroke-width": 2, opacity: o.surb && !o.surb(i) ? .35 : 1 }, g);
      if (x.lab) T(g, cx + R * 0.66 * Math.cos(a + da / 2), cy + R * 0.66 * Math.sin(a + da / 2), x.lab, { class: "lab gras", fill: "#fff", style: `font-size:${Math.max(12, R / 6)}px` });
      a = a1;
    });
    S("circle", { cx, cy, r: R, fill: "none", stroke: C.texte, "stroke-width": 2.5 }, g);
  }
  function fleche(g, cx, cy, R, ang) {
    const x = cx + R * Math.cos(ang), y = cy + R * Math.sin(ang);
    S("line", { x1: cx, y1: cy, x2: x, y2: y, stroke: C.texte, "stroke-width": 5, "stroke-linecap": "round" }, g);
    S("circle", { cx, cy, r: 10, fill: C.texte }, g);
    S("path", { d: `M${x},${y} l${-14 * Math.cos(ang) + 8 * Math.sin(ang)},${-14 * Math.sin(ang) - 8 * Math.cos(ang)} l${-16 * Math.sin(ang)},${16 * Math.cos(ang)} z`, fill: C.texte }, g);
  }
  function piece(g, x, y, r, txt, o = {}) {
    S("circle", { cx: x, cy: y, r, fill: o.fond || "#f2c230", stroke: o.bord || "#a07d10", "stroke-width": 4 }, g);
    S("circle", { cx: x, cy: y, r: r * 0.8, fill: "none", stroke: o.bord || "#a07d10", "stroke-width": 2, "stroke-dasharray": "4 4" }, g);
    T(g, x, y, txt, { class: "lab gras", fill: o.texte || "#6b520a", style: `font-size:${r * 0.8}px` });
  }
  /* échelle de probabilité */
  function echelle(g, x0, x1, y, o = {}) {
    const W = x1 - x0;
    const grad = S("linearGradient", { id: o.id || "gEch", x1: 0, x2: 1, y1: 0, y2: 0 }, S("defs", {}, g));
    S("stop", { offset: 0, "stop-color": "#f6c9c6" }, grad); S("stop", { offset: .5, "stop-color": "#fff1c2" }, grad); S("stop", { offset: 1, "stop-color": "#cfead9" }, grad);
    S("rect", { x: x0, y: y - 10, width: W, height: 20, rx: 10, fill: `url(#${o.id || "gEch"})`, stroke: C.texte, "stroke-width": 2 }, g);
    [[0, "0"], [.5, "1/2"], [1, "1"]].forEach(([p, t]) => {
      S("line", { x1: x0 + p * W, x2: x0 + p * W, y1: y - 16, y2: y + 16, stroke: C.texte, "stroke-width": 2.5 }, g);
      if (t === "1/2") { T(g, x0 + p * W, y + 30, "1", { class: "lab gras", style: "font-size:15px" }); S("line", { x1: x0 + p * W - 7, x2: x0 + p * W + 7, y1: y + 40, y2: y + 40, stroke: C.texte, "stroke-width": 1.5 }, g); T(g, x0 + p * W, y + 50, "2", { class: "lab gras", style: "font-size:15px" }); }
      else T(g, x0 + p * W, y + 32, t, { class: "lab gras", style: "font-size:18px" });
    });
    if (o.mots !== false) ["impossible", "peu probable", "une chance sur deux", "très probable", "certain"].forEach((m, i) => T(g, x0 + i / 4 * W, y + (i % 2 ? 72 : 72), m, { class: "lab petit", style: `font-size:${o.petit || 14}px` }));
    return p => x0 + p * W;
  }

  /* ================= Titre : deux pièces ================= */
  (function () {
    const g = $("#fig-titre");
    piece(g, 140, 150, 95, "P"); piece(g, 330, 250, 95, "F");
    T(g, 230, 395, "PP ? FF ? PF ? FP ?", { class: "lab gras", fill: "#ffd65c", style: "font-size:30px" });
  })();

  /* ================= I. Expérience : dé et sac ================= */
  (function () {
    const svg = $("#fig-exp"), billes = ["rouge", "rouge", "rouge", "bleu", "bleu"];
    let face = 3, tire = -1;
    function dessin(msg) {
      vider(svg);
      de(svg, 120, 120, 120, face);
      T(svg, 120, 210, "Dé à six faces", { class: "lab petit" });
      sac(svg, 340, 130, 200, billes, { surb: i => i === tire });
      T(svg, 340, 240, "3 rouges, 2 bleues", { class: "lab petit" });
      if (msg) T(svg, 235, 330, msg, { class: "lab gras", fill: C.bleu, style: "font-size:24px" });
      T(svg, 235, 400, "On connaît les issues possibles…", { class: "lab", style: "font-size:18px" });
      T(svg, 235, 430, "mais on ne peut pas prévoir le résultat.", { class: "lab", style: "font-size:18px" });
    }
    $("#exp-de").onclick = () => {
      let k = 0; const t = setInterval(() => { face = alea(1, 6); dessin(); if (++k > 7) { clearInterval(t); dessin("Issue obtenue : " + face); } }, 70);
    };
    $("#exp-sac").onclick = () => { tire = alea(0, 4); dessin("Issue obtenue : " + (billes[tire] === "rouge" ? "rouge" : "bleue")); };
    dessin();
  })();

  /* ================= À toi : issues d'un évènement (dé) ================= */
  (function () {
    const EV = [
      { t: "Obtenir un nombre pair", f: n => n % 2 === 0 },
      { t: "Obtenir un nombre impair", f: n => n % 2 === 1 },
      { t: "Obtenir plus de 4", f: n => n > 4, piege: 4, pq: "« plus de 4 » veut dire strictement plus que 4 : le 4 n’en fait pas partie." },
      { t: "Obtenir au moins 4", f: n => n >= 4, piege: 4, pq: "« au moins 4 » veut dire 4 ou plus : le 4 en fait partie." },
      { t: "Obtenir moins de 3", f: n => n < 3, piege: 3, pq: "« moins de 3 » veut dire strictement moins que 3 : le 3 n’en fait pas partie." },
      { t: "Obtenir au plus 2", f: n => n <= 2, piege: 2, pq: "« au plus 2 » veut dire 2 ou moins : le 2 en fait partie." },
      { t: "Obtenir un multiple de 3", f: n => n % 3 === 0 },
      { t: "Obtenir un diviseur de 6", f: n => 6 % n === 0 },
      { t: "Obtenir un nombre différent de 5", f: n => n !== 5 },
      { t: "Obtenir 7", f: () => false },
      { t: "Obtenir un nombre plus petit que 10", f: () => true },
      { t: "Obtenir 0", f: () => false }
    ];
    const zone = $("#ej-faces"), ret = $("#ej-ret"), sc = compteur($("#ej-score"));
    let ev, premier, fini, dernier = -1;
    function nouveau() {
      let i; do i = alea(0, EV.length - 1); while (i === dernier); dernier = i; ev = EV[i];
      $("#ej-q").innerHTML = `On lance un dé à six faces. Évènement : <b>« ${ev.t} »</b>`;
      zone.innerHTML = "";
      for (let n = 1; n <= 6; n++) {
        const b = document.createElement("button"); b.className = "face"; b.dataset.n = n;
        b.innerHTML = `<svg viewBox="0 0 76 76"></svg>`; de(b.firstChild, 38, 38, 60, n, { ep: 0, bord: "none", fond: "none" });
        b.onclick = () => { if (!fini) b.classList.toggle("sel"); };
        zone.appendChild(b);
      }
      premier = true; fini = false; retour(ret, "Sélectionne les faces, puis clique sur « Vérifier ».");
    }
    function verifier(aucune) {
      if (fini) return;
      const faces = [...zone.children], bons = faces.filter(b => ev.f(+b.dataset.n)).map(b => +b.dataset.n);
      const sel = aucune ? [] : faces.filter(b => b.classList.contains("sel")).map(b => +b.dataset.n);
      const oublis = bons.filter(n => !sel.includes(n)), faux = sel.filter(n => !bons.includes(n));
      faces.forEach(b => { const n = +b.dataset.n; b.classList.remove("bon", "oubli", "faux"); if (sel.includes(n)) b.classList.add(bons.includes(n) ? "bon" : "faux"); });
      if (!oublis.length && !faux.length) {
        fini = true; sc.juste(premier);
        let h = bons.length === 0 ? "Bravo ! Aucune issue ne le réalise : c’est un évènement <b>impossible</b>." : bons.length === 6 ? "Bravo ! Toutes les issues le réalisent : c’est un évènement <b>certain</b>." : `Bravo ! Issues : ${bons.join(" ; ")}.`;
        retour(ret, h, "ok"); return;
      }
      premier = false;
      const pi = ev.piege && (oublis.includes(ev.piege) || faux.includes(ev.piege)) ? " " + ev.pq : "";
      let h = "";
      if (faux.length) h += `${faux.join(" ; ")} ne réalise${faux.length > 1 ? "nt" : ""} pas l’évènement.`;
      if (oublis.length) { h += (h ? " " : "") + `Il manque ${oublis.length} issue${oublis.length > 1 ? "s" : ""}.`; zone.querySelectorAll(".face").forEach(b => { if (oublis.includes(+b.dataset.n) && !b.classList.contains("sel")) b.classList.add("oubli"); }); }
      if (aucune && bons.length) h = `L’évènement n’est pas impossible : certaines faces le réalisent (en pointillés).`;
      retour(ret, h + pi + revoir("s-evt", "Revoir les évènements"), "ko");
    }
    $("#ej-ok").onclick = () => verifier(false); $("#ej-aucune").onclick = () => verifier(true); $("#ej-autre").onclick = nouveau;
    nouveau();
  })();

  /* ================= II. Échelle des probabilités ================= */
  (function () {
    const svg = $("#fig-echelle"), P = [["A", 0], ["B", .5], ["C", 1], ["D", .06], ["E", .94]];
    Diapo.surEtape("s-proba", k => {
      vider(svg);
      const x = echelle(svg, 30, 570, 70, { petit: 12 });
      P.forEach(([n, p], i) => { if (k >= i + 2) { S("path", { d: `M${x(p) - 6},${64} L${x(p) + 6},${76} M${x(p) - 6},${76} L${x(p) + 6},${64}`, stroke: C.rouge, "stroke-width": 3 }, svg); T(svg, x(p), 38, n, { class: "lab gras", fill: C.rouge, style: "font-size:20px" }); } });
    });
  })();

  /* ================= À toi : échelle ================= */
  (function () {
    const EV = [
      ["Obtenir 8 avec un dé à six faces.", 0, 0, "Le dé n’a pas de face 8 : aucune issue ne réalise l’évènement."],
      ["Obtenir « face » en lançant une pièce.", 2, .5, "2 issues équiprobables (pile, face) : une chance sur deux."],
      ["Obtenir un nombre pair avec un dé à six faces.", 2, .5, "3 faces sur 6 : une chance sur deux."],
      ["Obtenir 6 avec un dé à six faces.", 1, 1 / 6, "Une seule face sur 6 : c’est peu probable."],
      ["Ne pas obtenir 6 avec un dé à six faces.", 3, 5 / 6, "5 faces sur 6 : c’est très probable."],
      ["Obtenir un nombre entre 1 et 6 avec un dé à six faces.", 4, 1, "Toutes les faces portent un nombre entre 1 et 6 : c’est certain."],
      ["Tirer une bille rouge dans un sac de 99 billes rouges et 1 bleue.", 3, .99, "99 chances sur 100 : très probable (mais pas certain)."],
      ["Tirer la bille bleue dans un sac de 99 billes rouges et 1 bleue.", 1, .01, "1 chance sur 100 : peu probable (mais pas impossible)."],
      ["Tirer une boule noire dans une urne qui ne contient que des boules blanches.", 0, 0, "Il n’y a pas de boule noire : c’est impossible."],
      ["Gagner le gros lot au loto.", 1, .03, "Une chance sur plusieurs millions : très peu probable, mais pas impossible."],
      ["Obtenir rouge sur une roue partagée en deux moitiés, une rouge et une bleue.", 2, .5, "Deux secteurs égaux : une chance sur deux."],
      ["Obtenir un nombre plus petit que 10 avec un dé à six faces.", 4, 1, "Toutes les faces sont plus petites que 10 : c’est certain."]
    ];
    const svg = $("#fig-ec"), ret = $("#ec-ret"), sc = compteur($("#ec-score"));
    let ev, premier, fini, dernier = -1;
    function fond(p) { vider(svg); const x = echelle(svg, 60, 1120, 60, { id: "gEc", petit: 16 }); if (p != null) { S("path", { d: `M${x(p) - 8},52 L${x(p) + 8},68 M${x(p) - 8},68 L${x(p) + 8},52`, stroke: C.rouge, "stroke-width": 4 }, svg); } }
    function nouveau() {
      let i; do i = alea(0, EV.length - 1); while (i === dernier); dernier = i; ev = EV[i];
      $("#ec-q").innerHTML = "Évènement : <b>" + ev[0] + "</b>";
      document.querySelectorAll("#ec-choix .btn").forEach(b => { b.className = "btn"; b.disabled = false; });
      premier = true; fini = false; fond(null); retour(ret, "Choisis la place de cet évènement sur l’échelle.");
    }
    document.querySelectorAll("#ec-choix .btn").forEach(b => b.onclick = () => {
      if (fini) return;
      const v = +b.dataset.v;
      if (v === ev[1]) { fini = true; sc.juste(premier); b.classList.add("bon"); document.querySelectorAll("#ec-choix .btn").forEach(x => x.disabled = true); fond(ev[2]); retour(ret, "Bravo ! " + ev[3], "ok"); return; }
      premier = false; b.classList.add("mauvais"); b.disabled = true;
      let h;
      if (v === 0 && ev[1] === 1) h = "Peu probable ne veut pas dire impossible : l’évènement peut arriver, même si c’est rare.";
      else if (v === 4 && ev[1] === 3) h = "Très probable ne veut pas dire certain : il reste une petite chance que ça n’arrive pas.";
      else if (v === 1 && ev[1] === 0) h = "Est-ce que cet évènement peut arriver, même une seule fois ? Si non, il est impossible.";
      else if (v === 3 && ev[1] === 4) h = "Est-ce qu’il existe une issue qui ne le réalise pas ? Si non, il est certain.";
      else h = "Compte les issues qui réalisent l’évènement et compare au nombre total d’issues.";
      retour(ret, h + revoir("s-proba", "Revoir l’échelle"), "ko");
    });
    $("#ec-autre").onclick = nouveau;
    nouveau();
  })();

  /* ================= III. Roue de l'exemple ================= */
  roue($("#fig-roue"), 95, 95, 88, ["rouge", "bleu", "rouge", "vert", "rouge", "bleu", "rouge", "bleu"].map(c => ({ c, lab: c[0].toUpperCase() })));

  /* ================= Attention : roue non équiprobable ================= */
  (function () {
    const svg = $("#fig-eq"), ctr = $("#eq-ctr");
    let nR = 0, nB = 0, ang = -Math.PI / 2 + 0.3;
    function dessin() {
      vider(svg);
      roue(svg, 280, 250, 210, [{ c: "rouge", p: 3, lab: "rouge" }, { c: "bleu", p: 1, lab: "bleu" }]);
      fleche(svg, 280, 250, 170, ang);
      const n = nR + nB;
      ctr.innerHTML = n ? `${n} tour${n > 1 ? "s" : ""} : rouge ${nR} fois, bleu ${nB} fois. Fréquence du rouge : ${fH(nR, n)} ≈ ${fr(Math.round(nR / n * 100) / 100)}` : "Pas encore de tour.";
    }
    document.querySelectorAll("#s-equi [data-n]").forEach(b => b.onclick = () => {
      const k = +b.dataset.n;
      for (let i = 0; i < k; i++) { const u = Math.random(); if (u < .75) nR++; else nB++; ang = -Math.PI / 2 + u * 2 * Math.PI; }
      dessin();
    });
    $("#eq-raz").onclick = () => { nR = nB = 0; dessin(); };
    dessin();
  })();

  /* ================= À toi : calculer une probabilité ================= */
  (function () {
    const q = $("#cp-q"), ret = $("#cp-ret"), inp = $("#cp-in"), svg = $("#fig-cp"), sc = compteur($("#cp-score"));
    const NOMS = { rouge: ["rouge", "rouges"], bleu: ["bleue", "bleues"], vert: ["verte", "vertes"], jaune: ["jaune", "jaunes"], noir: ["noire", "noires"], blanc: ["blanche", "blanches"] };
    let pb, premier, fini;
    function genere() {
      const t = choisir(["sac", "sac", "de", "roue", "mot"]);
      if (t === "sac") {
        const cs = melanger(["rouge", "bleu", "vert", "jaune", "noir", "blanc"]).slice(0, alea(2, 3)), nb = cs.map(() => alea(1, 7));
        const k = alea(0, cs.length - 1), tot = nb.reduce((a, b) => a + b, 0);
        const billes = []; cs.forEach((c, i) => { for (let j = 0; j < nb[i]; j++) billes.push(c); });
        return { t, f: nb[k], n: tot, txt: `Un sac contient ${cs.map((c, i) => `${nb[i]} bille${nb[i] > 1 ? "s" : ""} ${NOMS[c][nb[i] > 1 ? 1 : 0]}`).join(", ").replace(/, ([^,]*)$/, " et $1")}. On tire une bille au hasard. Quelle est la probabilité d’obtenir une bille <b>${NOMS[cs[k]][0]}</b> ?`, dessin: (g, fin) => sac(g, 280, 250, 380, billes, { surb: fin ? i => billes[i] === cs[k] : null }), compte: `${nb[k]} bille${nb[k] > 1 ? "s" : ""} ${NOMS[cs[k]][nb[k] > 1 ? 1 : 0]} sur ${tot} billes` };
      }
      if (t === "de") {
        const E = [["un nombre pair", n => n % 2 === 0], ["un multiple de 3", n => n % 3 === 0], ["plus de 4", n => n > 4], ["au moins 3", n => n >= 3], ["un 6", n => n === 6], ["moins de 3", n => n < 3], ["un nombre impair", n => n % 2 === 1], ["un diviseur de 6", n => 6 % n === 0]];
        const [nom, f] = choisir(E), fav = [1, 2, 3, 4, 5, 6].filter(f);
        return { t, f: fav.length, n: 6, txt: `On lance un dé équilibré à six faces. Quelle est la probabilité d’obtenir <b>${nom}</b> ?`, dessin: (g, fin) => { for (let n = 1; n <= 6; n++) de(g, 100 + ((n - 1) % 3) * 180, 150 + Math.floor((n - 1) / 3) * 180, 120, n, { fond: fin && f(n) ? "#cfead9" : "#fff", bord: fin && f(n) ? C.vert : C.texte }); }, compte: `${fav.length} face${fav.length > 1 ? "s" : ""} (${fav.join(" ; ")}) sur 6` };
      }
      if (t === "roue") {
        const N = choisir([4, 5, 6, 8, 10]), cs = melanger(["rouge", "bleu", "vert", "jaune"]).slice(0, 3);
        const sect = Array.from({ length: N }, (_, i) => i < 2 ? cs[i] : choisir(cs));
        const c = choisir(cs), f = sect.filter(x => x === c).length;
        const ordre = melanger(sect);
        return { t, f, n: N, txt: `Une roue est partagée en ${N} secteurs égaux (voir la figure). On la fait tourner. Quelle est la probabilité d’obtenir le <b>${c}</b> ?`, dessin: (g, fin) => roue(g, 280, 260, 220, ordre.map(x => ({ c: x })), { surb: fin ? i => ordre[i] === c : null }), avantFig: true, compte: `${f} secteur${f > 1 ? "s" : ""} ${c}${f > 1 ? "s" : ""} sur ${N}` };
      }
      const M = choisir(["MATHEMATIQUES", "PROBABILITE", "COLLEGE", "HASARD", "FRACTION"]), lettres = M.split("");
      const voy = choisir([true, false]), L = choisir(lettres.filter((x, i) => lettres.indexOf(x) === i));
      const f = voy ? lettres.filter(x => "AEIOUY".includes(x)).length : lettres.filter(x => x === L).length;
      return { t: "mot", f, n: lettres.length, txt: `On écrit chaque lettre du mot <b>${M}</b> sur une carte, puis on tire une carte au hasard. Quelle est la probabilité d’obtenir <b>${voy ? "une voyelle" : "la lettre " + L}</b> ?`, dessin: (g, fin) => lettres.forEach((x, i) => { const ok = fin && (voy ? "AEIOUY".includes(x) : x === L); const col = i % 7, row = Math.floor(i / 7); S("rect", { x: 30 + col * 72, y: 160 + row * 100, width: 60, height: 80, rx: 8, fill: ok ? "#cfead9" : "#fff", stroke: ok ? C.vert : C.texte, "stroke-width": 2.5 }, g); T(g, 60 + col * 72, 200 + row * 100, x, { class: "lab gras", style: "font-size:30px" }); }), avantFig: true, compte: `${f} carte${f > 1 ? "s" : ""} sur ${lettres.length}` };
    }
    function nouveau() {
      pb = genere(); q.innerHTML = pb.txt; inp.value = ""; premier = true; fini = false;
      vider(svg); if (pb.t === "roue" || pb.t === "mot") pb.dessin(svg, false);
      retour(ret, "Compte le nombre total d’issues, puis celles qui réalisent l’évènement.");
    }
    function verifier() {
      if (fini) return;
      const r = lire(inp.value); if (!r) { retour(ret, "Écris une fraction (3/10), un décimal (0,3) ou un pourcentage (30 %).", "ko"); return; }
      const p = pb.f / pb.n;
      vider(svg); pb.dessin(svg, true);
      T(svg, 280, 520, pb.compte, { class: "lab gras", fill: C.vert, style: "font-size:20px" });
      if (proche(r.v, p)) { fini = true; sc.juste(premier); retour(ret, `Bravo ! ${pb.compte} : la probabilité est ${ecrireP(pb.f, pb.n)}.`, "ok"); return; }
      if (r.type === "dec" && r.dec >= 2 && proche(r.v, p, 0.006)) { fini = true; sc.juste(premier); retour(ret, `C’est une bonne valeur approchée. La valeur exacte est ${ecrireP(pb.f, pb.n)}.`, "ok"); return; }
      premier = false; let h;
      if (r.type === "dec" && proche(r.v, pb.f) && pb.f > 1) h = `${pb.f}, c’est le nombre d’issues favorables. La probabilité, c’est ce nombre <b>divisé</b> par le nombre total d’issues (${pb.n}).`;
      else if (pb.n - pb.f > 0 && proche(r.v, pb.f / (pb.n - pb.f))) h = `Tu as divisé par le nombre d’issues qui <b>ne</b> réalisent <b>pas</b> l’évènement (${pb.n - pb.f}). On divise par le nombre <b>total</b> d’issues : ${pb.n}.`;
      else if (proche(r.v, pb.n / pb.f)) h = `Ta fraction est à l’envers : une probabilité est toujours entre 0 et 1. C’est ${fH("favorables", "total")}.`;
      else if (r.v > 1) h = `Une probabilité est toujours comprise entre 0 et 1. Écris ${fH("nombre d’issues favorables", "nombre total d’issues")}.`;
      else if (r.type === "pct" && proche(r.v * 100, p)) h = `Attention aux pourcentages : ${fr(p)} = ${fr(p * 100)} %.`;
      else h = `Recompte : ${pb.t === "sac" ? "combien de billes en tout ? combien de la bonne couleur ?" : pb.t === "de" ? "quelles faces réalisent l’évènement ?" : pb.t === "roue" ? "combien de secteurs en tout ? combien de cette couleur ?" : "combien de cartes en tout ? lesquelles conviennent ?"} (regarde la figure)`;
      retour(ret, h + revoir("s-calc", "Revoir la méthode"), "ko");
    }
    $("#cp-ok").onclick = verifier; surEntree(inp, verifier); $("#cp-autre").onclick = nouveau;
    nouveau();
  })();

  /* ================= IV. Arbre des deux pièces ================= */
  (function () {
    const svg = $("#fig-arbre");
    Diapo.surEtape("s-deux", k => {
      vider(svg);
      const r = [30, 95], n1 = [[150, 45], [150, 145]], f = [["P", "P"], ["F", "F"]];
      const feuilles = [[300, 20, "P", "PP"], [300, 70, "F", "PF"], [300, 120, "P", "FP"], [300, 170, "F", "FF"]];
      n1.forEach(([x, y], i) => { S("line", { x1: r[0], y1: r[1], x2: x - 16, y2: y, stroke: C.texte, "stroke-width": 2 }, svg); T(svg, x, y, i ? "F" : "P", { class: "lab gras", style: "font-size:22px" }); });
      feuilles.forEach(([x, y, t, iss], i) => {
        const [px, py] = n1[i < 2 ? 0 : 1];
        S("line", { x1: px + 16, y1: py, x2: x - 16, y2: y, stroke: C.texte, "stroke-width": 2 }, svg);
        T(svg, x, y, t, { class: "lab gras", style: "font-size:22px" });
        const hl = k >= 6 && (iss === "PF" || iss === "FP");
        T(svg, 400, y, iss, { class: "lab gras", fill: hl ? C.vert : C.bleu, style: `font-size:22px${hl ? ";text-decoration:underline" : ""}` });
      });
      T(svg, 150, 8, "1re pièce", { class: "lab petit", style: "font-size:13px" }); T(svg, 300, -4, "", {});
    });
  })();

  /* ================= À toi : tableau à double entrée ================= */
  (function () {
    const ret = $("#dj-ret"), inp = $("#dj-in"), zt = $("#dj-tab"), sc = compteur($("#dj-score"));
    const EXP = [
      () => { const L = ["P", "F"], Cc = [1, 2, 3, 4, 5, 6]; const E = choisir([["pile et un nombre pair", (l, c) => l === "P" && c % 2 === 0], ["face et un nombre plus grand que 4", (l, c) => l === "F" && c > 4], ["un 6", (l, c) => c === 6], ["pile", (l) => l === "P"], ["face et un 1", (l, c) => l === "F" && c === 1]]);
        return { txt: `On lance une pièce, puis un dé à six faces. Évènement : <b>« obtenir ${E[0]} »</b>.`, L, Cc, cell: (l, c) => l + c, f: E[1], noms: ["pièce", "dé"] }; },
      () => { const L = [1, 2, 3, 4], Cc = [1, 2, 3, 4]; const E = choisir([["une somme égale à 5", (l, c) => l + c === 5], ["une somme paire", (l, c) => (l + c) % 2 === 0], ["une somme supérieure à 6", (l, c) => l + c > 6], ["une somme égale à 4", (l, c) => l + c === 4]]);
        return { txt: `On lance deux dés à quatre faces (numérotées de 1 à 4) et on additionne les deux nombres. Évènement : <b>« obtenir ${E[0]} »</b>.`, L, Cc, cell: (l, c) => String(l + c), f: E[1], noms: ["1er dé", "2e dé"] }; },
      () => { const L = ["R", "V", "B"], Cc = ["P", "F"]; const E = choisir([["rouge et pile", (l, c) => l === "R" && c === "P"], ["face", (l, c) => c === "F"], ["vert ou bleu, puis pile", (l, c) => l !== "R" && c === "P"]]);
        return { txt: `On fait tourner une roue à trois secteurs égaux (Rouge, Vert, Bleu), puis on lance une pièce. Évènement : <b>« obtenir ${E[0]} »</b>.`, L, Cc, cell: (l, c) => l + c, f: E[1], noms: ["roue", "pièce"] }; }
    ];
    let ex, premier, fini;
    function nouveau() {
      ex = choisir(EXP)();
      $("#dj-q").innerHTML = ex.txt;
      let h = `<table class="dbl jeu"><tr><th>${ex.noms[0]} \\ ${ex.noms[1]}</th>${ex.Cc.map(c => `<th>${c}</th>`).join("")}</tr>`;
      ex.L.forEach((l, i) => { h += `<tr><th>${l}</th>${ex.Cc.map((c, j) => `<td class="c" data-i="${i}" data-j="${j}">${ex.cell(l, c)}</td>`).join("")}</tr>`; });
      zt.innerHTML = h + "</table>";
      zt.querySelectorAll("td.c").forEach(td => td.onclick = () => { if (!fini) td.classList.toggle("sel"); });
      inp.value = ""; premier = true; fini = false; retour(ret, "Chaque case est une issue. Colorie celles qui réalisent l’évènement.");
    }
    function verifier() {
      if (fini) return;
      const tds = [...zt.querySelectorAll("td.c")], n = tds.length;
      const bon = td => ex.f(ex.L[+td.dataset.i], ex.Cc[+td.dataset.j]);
      const fav = tds.filter(bon).length;
      const oublis = tds.filter(td => bon(td) && !td.classList.contains("sel")), faux = tds.filter(td => !bon(td) && td.classList.contains("sel"));
      tds.forEach(td => { td.classList.remove("bon", "faux", "oubli"); if (td.classList.contains("sel")) td.classList.add(bon(td) ? "bon" : "faux"); });
      if (oublis.length || faux.length) {
        premier = false; oublis.forEach(td => td.classList.add("oubli"));
        retour(ret, (faux.length ? `${faux.length} case${faux.length > 1 ? "s" : ""} en rouge ne réalise${faux.length > 1 ? "nt" : ""} pas l’évènement. ` : "") + (oublis.length ? `Il manque ${oublis.length} case${oublis.length > 1 ? "s" : ""} (en pointillés verts).` : "") + " Corrige, puis vérifie à nouveau.", "ko");
        return;
      }
      const r = lire(inp.value);
      if (!r) { retour(ret, `Les cases sont justes : ${fav} issue${fav > 1 ? "s" : ""} favorable${fav > 1 ? "s" : ""}. Écris maintenant la probabilité.`, "ok"); inp.focus(); return; }
      if (proche(r.v, fav / n)) { fini = true; sc.juste(premier); retour(ret, `Bravo ! Il y a ${ex.L.length} × ${ex.Cc.length} = ${n} issues équiprobables, dont ${fav} favorable${fav > 1 ? "s" : ""} : la probabilité est ${ecrireP(fav, n)}.`, "ok"); return; }
      premier = false; let h;
      if (proche(r.v, fav / (ex.L.length + ex.Cc.length))) h = `Le nombre total d’issues n’est pas ${ex.L.length} + ${ex.Cc.length} : c’est le nombre de cases du tableau, ${ex.L.length} × ${ex.Cc.length} = ${n}.`;
      else if (proche(r.v, fav / (n - fav))) h = `Tu as divisé par les cases non coloriées. On divise par le nombre <b>total</b> de cases : ${n}.`;
      else h = `Compte : ${fav} case${fav > 1 ? "s" : ""} coloriée${fav > 1 ? "s" : ""} sur ${n} cases en tout.`;
      retour(ret, h + revoir("s-deux", "Revoir la méthode"), "ko");
    }
    $("#dj-ok").onclick = verifier; surEntree(inp, verifier); $("#dj-autre").onclick = nouveau;
    nouveau();
  })();

  /* ================= V. Fréquence : simulation de lancers ================= */
  (function () {
    const svg = $("#fig-freq"), ctr = $("#fr-ctr");
    let serie = [], piles = 0;
    const X0 = 60, X1 = 530, Y0 = 340, Y1 = 30;
    function dessin() {
      vider(svg);
      S("line", { x1: X0, x2: X1, y1: Y0, y2: Y0, stroke: C.texte, "stroke-width": 2 }, svg);
      S("line", { x1: X0, x2: X0, y1: Y0, y2: Y1, stroke: C.texte, "stroke-width": 2 }, svg);
      [0, .5, 1].forEach(v => { const y = Y0 - v * (Y0 - Y1); T(svg, X0 - 14, y, fr(v), { class: "lab", "text-anchor": "end", style: "font-size:15px" }); });
      S("line", { x1: X0, x2: X1, y1: Y0 - .5 * (Y0 - Y1), y2: Y0 - .5 * (Y0 - Y1), stroke: C.vert, "stroke-width": 2, "stroke-dasharray": "7 5" }, svg);
      T(svg, X1, Y0 - .5 * (Y0 - Y1) - 14, "probabilité 0,5", { class: "lab gras", "text-anchor": "end", fill: C.vert, style: "font-size:14px" });
      T(svg, (X0 + X1) / 2, Y0 + 30, "nombre de lancers", { class: "lab petit" });
      T(svg, X0 + 4, Y1 - 12, "fréquence de pile", { class: "lab petit", "text-anchor": "start" });
      const n = serie.length;
      if (n) {
        T(svg, X1, Y0 + 14, String(n), { class: "lab", "text-anchor": "end", style: "font-size:14px" });
        const pas = Math.max(1, Math.floor(n / 600)); let d = "";
        for (let i = 0; i < n; i += pas) { const x = X0 + (i + 1) / n * (X1 - X0), y = Y0 - serie[i] * (Y0 - Y1); d += (d ? "L" : "M") + x.toFixed(1) + "," + y.toFixed(1); }
        d += "L" + X1 + "," + (Y0 - serie[n - 1] * (Y0 - Y1)).toFixed(1);
        S("path", { d, fill: "none", stroke: C.bleu, "stroke-width": 2.5 }, svg);
      }
      ctr.innerHTML = n ? `${fr(n)} lancer${n > 1 ? "s" : ""}, ${fr(piles)} pile${piles > 1 ? "s" : ""} : fréquence ${fH(fr(piles), fr(n))} ≈ ${fr(Math.round(piles / n * 1000) / 1000)}` : "Lance la pièce !";
    }
    document.querySelectorAll("#s-freq [data-n]").forEach(b => b.onclick = () => {
      const k = +b.dataset.n;
      for (let i = 0; i < k && serie.length < 20000; i++) { if (Math.random() < .5) piles++; serie.push(piles / (serie.length + 1)); }
      dessin();
    });
    $("#fr-raz").onclick = () => { serie = []; piles = 0; dessin(); };
    dessin();
  })();

  /* ================= À toi : fréquence ou probabilité ? ================= */
  (function () {
    const q = $("#fq-q"), ret = $("#fq-ret"), inp = $("#fq-in"), sc = compteur($("#fq-score"));
    let pb, premier, fini;
    function genere() {
      const t = choisir(["freqDe", "freqPiece", "probaPiece", "probaDe", "freqSac"]);
      if (t === "freqDe") { const n = choisir([20, 25, 50, 100]), k = alea(Math.round(n / 10), Math.round(n / 4)); return { lib: "Fréquence du 6 :", v: k / n, autre: 1 / 6, txt: `On lance un dé équilibré ${n} fois. Le 6 sort ${k} fois. Quelle est la <b>fréquence</b> d’apparition du 6 ?`, exp: `fréquence = ${fH(k, n)} = ${fr(k / n)}`, nomAutre: "la probabilité (1/6)", piege: { v: n / k, h: "Ta fraction est à l’envers : nombre de fois où le 6 sort, divisé par le nombre de lancers." } }; }
      if (t === "freqPiece") { const n = choisir([40, 50, 200, 500]), k = Math.round(n / 2) + alea(-Math.round(n / 12), Math.round(n / 12)); return { lib: "Fréquence de pile :", v: k / n, autre: .5, txt: `Sur ${n} lancers d’une pièce équilibrée, on obtient ${k} fois pile. Quelle est la <b>fréquence</b> de pile ?`, exp: `fréquence = ${fH(k, n)} = ${fr(k / n)}`, nomAutre: "la probabilité (0,5)" }; }
      if (t === "probaPiece") { const n = choisir([40, 50, 200, 500]), k = Math.round(n / 2) + alea(2, Math.round(n / 12) + 2); return { lib: "Probabilité de pile :", v: .5, autre: k / n, txt: `Sur ${n} lancers d’une pièce équilibrée, on obtient ${k} fois pile. Quelle est la <b>probabilité</b> d’obtenir pile ?`, exp: "probabilité = 1/2 = 0,5 (2 issues équiprobables), quels que soient les lancers", nomAutre: `la fréquence (${fr(k / n)})` }; }
      if (t === "probaDe") { const n = 60, k = alea(6, 15); return { lib: "Probabilité du 3 :", v: 1 / 6, autre: k / n, txt: `Zoé lance un dé équilibré ${n} fois et obtient ${k} fois le 3. Quelle est la <b>probabilité</b> d’obtenir 3 ?`, exp: "probabilité = 1/6 : une face sur six, elle ne dépend pas des lancers de Zoé", nomAutre: `la fréquence (${fH(k, n)})` }; }
      const n = choisir([20, 40, 50]), k = alea(3, n / 2); return { lib: "Fréquence :", v: k / n, autre: null, txt: `On tire ${n} fois une bille dans un sac (en la remettant à chaque fois). On obtient ${k} fois une bille rouge. Quelle est la <b>fréquence</b> d’apparition du rouge ?`, exp: `fréquence = ${fH(k, n)} = ${fr(k / n)}`, nomAutre: "", piege: { v: n / k, h: "Ta fraction est à l’envers." } };
    }
    function nouveau() { pb = genere(); q.innerHTML = pb.txt; $("#fq-lib").textContent = pb.lib; inp.value = ""; premier = true; fini = false; retour(ret, "Fréquence : on regarde les essais. Probabilité : on regarde les issues."); }
    function verifier() {
      if (fini) return;
      const r = lire(inp.value); if (!r) { retour(ret, "Écris un décimal, une fraction ou un pourcentage.", "ko"); return; }
      if (proche(r.v, pb.v) || (r.type === "dec" && r.dec >= 2 && proche(r.v, pb.v, .006))) { fini = true; sc.juste(premier); retour(ret, "Bravo ! " + pb.exp + ".", "ok"); return; }
      premier = false; let h;
      if (pb.autre != null && (proche(r.v, pb.autre) || proche(r.v, pb.autre, .006))) h = `Tu as donné ${pb.nomAutre}. ` + (pb.lib.startsWith("Fréq") ? "La fréquence se calcule avec les résultats des essais." : "La probabilité ne dépend pas des essais : on compte les issues.");
      else if (pb.piege && proche(r.v, pb.piege.v, .01)) h = pb.piege.h;
      else h = "Ce n’est pas ça. " + (pb.lib.startsWith("Fréq") ? "Fréquence = nombre de fois où l’évènement est réalisé ÷ nombre total d’essais." : "Probabilité = issues favorables ÷ nombre total d’issues.");
      retour(ret, h + revoir("s-freq", "Revoir la définition"), "ko");
    }
    $("#fq-ok").onclick = verifier; surEntree(inp, verifier); $("#fq-autre").onclick = nouveau;
    nouveau();
  })();

  Diapo.demarrer();
})();
