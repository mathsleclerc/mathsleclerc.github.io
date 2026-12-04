/* Cours interactif — Fractions quotient (6e) : figures et activités */
(function () {
  const { S, T } = Diapo;
  const $ = s => document.querySelector(s);
  const C = { bleu: "#1f5fa8", vert: "#2e8b57", orange: "#d9822b", violet: "#6b5bb5", rouge: "#c4302b", jaune: "#d9a400", gris: "#8796aa", texte: "#1c2430", fonce: "#174a84", clair: "#e8f0fa", doux: "#5a6778" };
  const PAL = ["#d6e6f7", "#fbe3c8", "#dcefe2", "#e6e1f7", "#fde8e7", "#fff1c2"];
  const PALF = [C.bleu, C.orange, C.vert, C.violet, C.rouge, C.jaune];
  const alea = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const choisir = t => t[Math.floor(Math.random() * t.length)];
  const melanger = t => { t = t.slice(); for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };
  const arr = x => Math.round(x * 1e9) / 1e9;
  const fr = x => { const s = String(arr(x)); const [e, d] = s.split("."); return e.replace(/\B(?=(\d{3})+(?!\d))/g, " ") + (d ? "," + d : ""); };
  const pgcd = (a, b) => b ? pgcd(b, a % b) : Math.abs(a);
  /* a/b est-il décimal ? (après simplification, le dénominateur n'a que 2 et 5) */
  const estDec = (a, b) => { let d = b / pgcd(a, b); while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1; };
  /* lecture d'une saisie : « 7/3 », « 2,5 », « 4 » → {p, q} (q = 1 pour un nombre) ou null */
  function lire(s) {
    s = String(s).trim().replace(/[\s ]/g, "").replace(":", "/").replace("÷", "/");
    let m = s.match(/^(\d+)\/(\d+)$/);
    if (m) return +m[2] === 0 ? null : { p: +m[1], q: +m[2], frac: true };
    m = s.match(/^(\d+)(?:[,.](\d+))?$/);
    if (m) { const d = m[2] || ""; return { p: parseInt(m[1] + d, 10), q: 10 ** d.length, frac: false, dec: d.length }; }
    return null;
  }
  const vaut = (r, a, b) => r && r.p * b === a * r.q;
  const val = r => r.p / r.q;
  const fH = (a, b) => `<span class="frac"><span>${a}</span><span>${b}</span></span>`;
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
  /* compteur −/+ : id-, id, id+ */
  function reglage(id, v, min, max, f) {
    const el = i => document.getElementById(i), aff = el(id);
    const set = x => { v = Math.max(min(), Math.min(max(), x)); aff.textContent = v; f(); };
    el(id + "-").onclick = () => set(v - 1); el(id + "+").onclick = () => set(v + 1);
    return { get: () => v, set };
  }

  /* ---------- fraction écrite dans un SVG ---------- */
  function fracS(g, x, y, a, b, o = {}) {
    const t = o.taille || 22, coul = o.fill || C.texte;
    const w = Math.max(String(a).length, String(b).length) * t * 0.58 + 8;
    T(g, x, y - t * 0.62, String(a), { class: "lab gras", fill: coul, style: `font-size:${t}px` });
    S("line", { x1: x - w / 2, x2: x + w / 2, y1: y, y2: y, stroke: coul, "stroke-width": 2 }, g);
    T(g, x, y + t * 0.66, String(b), { class: "lab gras", fill: coul, style: `font-size:${t}px` });
    return w;
  }
  /* texte composé de morceaux : chaînes ou [a, b] (fractions), centré en x */
  function ligneS(g, x, y, morceaux, o = {}) {
    const t = o.taille || 22, coul = o.fill || C.texte;
    const larg = m => Array.isArray(m) ? Math.max(String(m[0]).length, String(m[1]).length) * t * 0.58 + 14 : m.length * t * 0.45;
    let tot = morceaux.reduce((s, m) => s + larg(m), 0), cx = x - tot / 2;
    for (const m of morceaux) {
      const w = larg(m);
      if (Array.isArray(m)) fracS(g, cx + w / 2, y, m[0], m[1], { taille: t, fill: m[2] || coul });
      else T(g, cx + w / 2, y, m, { class: "lab gras", fill: coul, style: `font-size:${t}px` });
      cx += w;
    }
  }
  const vider = svg => { svg.innerHTML = ""; return svg; };
  function accolade(g, x1, x2, y, haut = true, coul = C.texte) {
    const s = haut ? 1 : -1, m = (x1 + x2) / 2;
    S("path", { d: `M${x1},${y + 9 * s} Q${x1},${y} ${x1 + 9},${y} L${m - 8},${y} Q${m},${y} ${m},${y - 7 * s} Q${m},${y} ${m + 8},${y} L${x2 - 9},${y} Q${x2},${y} ${x2},${y + 9 * s}`, fill: "none", stroke: coul, "stroke-width": 2 }, g);
  }
  /* demi-droite graduée : unités 0..n de longueur u, subdivisions sub */
  function droite(g, x0, y, u, n, sub, o = {}) {
    S("line", { x1: x0 - 10, x2: x0 + u * n + 30, y1: y, y2: y, stroke: C.texte, "stroke-width": 2.5 }, g);
    S("path", { d: `M${x0 + u * n + 30},${y} l-10,-6 v12 z`, fill: C.texte }, g);
    for (let i = 0; i <= n; i++) {
      S("line", { x1: x0 + i * u, x2: x0 + i * u, y1: y - 11, y2: y + 11, stroke: C.texte, "stroke-width": 2.5 }, g);
      if (o.labels !== false) T(g, x0 + i * u, y + 28, String(i), { class: "lab gras", style: "font-size:20px" });
      if (sub > 1 && i < n) for (let j = 1; j < sub; j++) S("line", { x1: x0 + (i + j / sub) * u, x2: x0 + (i + j / sub) * u, y1: y - 6, y2: y + 6, stroke: C.texte, "stroke-width": 1.5 }, g);
    }
  }
  function croixS(g, x, y, nom, coul = C.rouge) {
    S("path", { d: `M${x - 7},${y - 7} L${x + 7},${y + 7} M${x - 7},${y + 7} L${x + 7},${y - 7}`, stroke: coul, "stroke-width": 3 }, g);
    if (nom) T(g, x, y - 24, nom, { class: "lab gras", fill: coul, style: "font-size:22px;font-style:italic" });
  }
  /* barres-unités : nb parts coloriées sur des unités partagées en b ; couleurs par paquets de taille « paquet » */
  function barres(g, x, y, w, h, b, nb, o = {}) {
    const unites = Math.max(o.unites || 1, Math.ceil(nb / b)), gap = o.gap || 10;
    for (let u = 0; u < unites; u++) {
      const yy = y + u * (h + gap);
      for (let j = 0; j < b; j++) {
        const k = u * b + j, plein = k < nb;
        const grp = o.paquet ? Math.floor(k / o.paquet) : (u < Math.floor(nb / b) ? 0 : 1);
        S("rect", { x: x + j * w / b, y: yy, width: w / b, height: h, fill: plein ? (o.couls ? o.couls[grp % o.couls.length] : PAL[grp % 2]) : "#fff", stroke: C.gris, "stroke-width": 1.2 }, g);
      }
      S("rect", { x, y: yy, width: w, height: h, fill: "none", stroke: C.texte, "stroke-width": 2.2 }, g);
      if (o.etiq) T(g, x - 22, yy + h / 2, o.etiq(u), { class: "lab gras", style: "font-size:16px" });
    }
    return unites;
  }

  /* ---------- division posée (potence) ---------- */
  function division(a, b, maxDec) {
    const q0 = Math.floor(a / b); let r = a % b;
    const lignes = [{ t: String(a), c: 0 }];
    if (q0 > 0) lignes.push({ t: "−" + q0 * b, c: 0, sous: true });
    const reste = [r], chiffres = [];
    let k = 0;
    while (r !== 0 && k < maxDec) {
      k++; const n = r * 10, d = Math.floor(n / b);
      lignes.push({ t: String(n), c: k, reste: true });
      lignes.push({ t: "−" + d * b, c: k, sous: true });
      chiffres.push(d); r = n - d * b; reste.push(r);
    }
    lignes.push({ t: String(r), c: k, fin: true });
    const finie = r === 0;
    return { lignes, quotient: String(q0) + (chiffres.length ? "," + chiffres.join("") : "") + (finie ? "" : "…"), finie, reste };
  }
  function potence(g, x, y, a, b, maxDec, o = {}) {
    const d = division(a, b, maxDec), cw = o.cw || 17, lh = o.lh || 31, t = o.t || 26;
    const larg = String(a).length;
    const xR = c => x + (larg + c) * cw; // bord droit de la colonne c
    d.lignes.forEach((l, i) => {
      if (l.t === "−0") return;
      const yy = y + i * lh;
      let coul = C.texte;
      if (l.fin) coul = d.finie ? C.vert : C.rouge;
      else if (l.reste && !d.finie) coul = C.rouge;
      T(g, xR(l.c), yy, l.t, { class: "lab", "text-anchor": "end", fill: coul, style: `font-size:${t}px;font-variant-numeric:tabular-nums;${coul !== C.texte ? "font-weight:700" : ""}` });
      if (l.sous) S("line", { x1: xR(l.c) - String(l.t).length * cw, x2: xR(l.c) + 2, y1: yy + lh / 2, y2: yy + lh / 2, stroke: C.texte, "stroke-width": 1.6 }, g);
    });
    const xd = xR(Math.max(...d.lignes.map(l => l.c))) + 26, h = d.lignes.length * lh;
    S("line", { x1: xd, x2: xd, y1: y - lh / 2, y2: y - lh / 2 + h, stroke: C.texte, "stroke-width": 2.5 }, g);
    S("line", { x1: xd, x2: xd + 150, y1: y + lh / 2, y2: y + lh / 2, stroke: C.texte, "stroke-width": 2.5 }, g);
    T(g, xd + 14, y, String(b), { class: "lab", "text-anchor": "start", style: `font-size:${t}px` });
    T(g, xd + 14, y + lh, d.quotient, { class: "lab gras", "text-anchor": "start", fill: C.bleu, style: `font-size:${t}px` });
    const yb = y + (d.lignes.length - 1) * lh;
    if (o.note !== false) T(g, xd + 14, yb, d.finie ? "reste 0 : la division s’arrête" : "le même reste revient : elle ne s’arrête jamais", { class: "lab gras", "text-anchor": "start", fill: d.finie ? C.vert : C.rouge, style: "font-size:16px" });
    return d;
  }

  /* ================= Titre : 3 pizzas pour 4 amis ================= */
  (function () {
    const g = $("#fig-titre"), coul = ["#ffd65c", "#7fc4ff", "#9be3b4", "#f7a8a4"];
    const centres = [[130, 120], [350, 120], [240, 310]];
    centres.forEach(([cx, cy]) => {
      const R = 95;
      for (let q = 0; q < 4; q++) {
        const a0 = -Math.PI / 2 + q * Math.PI / 2, a1 = a0 + Math.PI / 2;
        S("path", { d: `M${cx},${cy} L${cx + R * Math.cos(a0)},${cy + R * Math.sin(a0)} A${R},${R} 0 0 1 ${cx + R * Math.cos(a1)},${cy + R * Math.sin(a1)} Z`, fill: coul[q], stroke: "#12335c", "stroke-width": 3, opacity: .92 }, g);
      }
    });
    ["Lina", "Tom", "Sam", "Noé"].forEach((n, i) => {
      S("rect", { x: 30 + i * 112, y: 420, width: 18, height: 18, rx: 4, fill: coul[i] }, g);
      T(g, 56 + i * 112, 429, n, { class: "lab gras", "text-anchor": "start", fill: "#fff", style: "font-size:18px" });
    });
  })();

  /* ================= I. Définition : partager a unités en b ================= */
  (function () {
    const svg = $("#fig-def");
    let A, B;
    function dessin() {
      const a = A.get(), b = B.get(); vider(svg);
      const u = Math.min(150, 540 / a), x0 = 50, y = 250, L = a * u;
      droite(svg, x0, y, u, a, 1);
      for (let j = 0; j < b; j++) S("rect", { x: x0 + j * L / b, y: y - 80, width: L / b, height: 44, fill: j === 0 ? "#fbe3c8" : PAL[0], stroke: C.texte, "stroke-width": 1.8 }, svg);
      S("line", { x1: x0 + L / b, x2: x0 + L / b, y1: y - 36, y2: y, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "5 4" }, svg);
      croixS(svg, x0 + L / b, y, "", C.orange);
      accolade(svg, x0, x0 + L / b, y - 92, true, C.orange);
      fracS(svg, x0 + L / (2 * b), y - 128, a, b, { taille: 20, fill: C.orange });
      T(svg, x0 + L / 2, 30, `On partage ${a} unité${a > 1 ? "s" : ""} en ${b} parts égales.`, { class: "lab gras", style: "font-size:21px" });
      const v = a / b, dec = estDec(a, b);
      const m = [[a, b], " = " + a + " ÷ " + b + (dec ? " = " + fr(v) : " ≈ " + fr(Math.round(v * 100) / 100))];
      ligneS(svg, 320, 350, m, { taille: 26, fill: C.bleu });
      if (!dec) T(svg, 320, 388, "(valeur arrondie au centième : la division ne s’arrête pas)", { class: "lab petit" });
    }
    A = reglage("def-a", 3, () => 1, () => 8, () => B && dessin());
    B = reglage("def-b", 4, () => 2, () => 10, dessin);
    dessin();
  })();

  /* ================= Écriture décimale : deux divisions posées ================= */
  (function () {
    const svg = $("#fig-decim");
    Diapo.surEtape("s-decim", k => {
      vider(svg);
      if (k >= 1) { T(svg, 20, 30, "a. 7 ÷ 4", { class: "lab gras", "text-anchor": "start", fill: C.orange }); potence(svg, 40, 75, 7, 4, 4, { cw: 16, lh: 27, t: 23 }); }
      if (k >= 3) { T(svg, 20, 300, "b. 2 ÷ 3", { class: "lab gras", "text-anchor": "start", fill: C.orange }); potence(svg, 40, 340, 2, 3, 3, { cw: 16, lh: 25, t: 23 }); }
    });
  })();

  /* ================= À toi : décimal ou pas ? ================= */
  (function () {
    const q = $("#dj-q"), ret = $("#dj-ret"), inp = $("#dj-in"), svg = $("#fig-dj"), sc = compteur($("#dj-score"));
    let a, b, dec, phase, premier;
    function nouveau() {
      if (Math.random() < 0.5) { b = choisir([2, 4, 5, 8, 20, 25]); do a = alea(1, 3 * b); while (a % b === 0); }
      else { b = choisir([3, 6, 7, 9, 11, 12]); do a = alea(1, 3 * b); while (estDec(a, b)); }
      dec = estDec(a, b); phase = 1; premier = true;
      q.innerHTML = fH(a, b) + " = " + a + " ÷ " + b;
      document.querySelectorAll("#dj-choix .btn").forEach(x => { x.className = "btn"; x.disabled = false; });
      $("#dj-saisie").style.visibility = "hidden"; inp.value = ""; retour(ret, "Pose la division dans ta tête ou sur ton cahier."); vider(svg);
    }
    function montrer() { vider(svg); potence(svg, 40, 60, a, b, dec ? 4 : 4, { cw: 18, lh: 34, t: 26 }); }
    document.querySelectorAll("#dj-choix .btn").forEach(btn => btn.onclick = () => {
      if (phase !== 1) return;
      const dit = btn.dataset.v === "1";
      if (dit === dec) {
        btn.classList.add("bon"); document.querySelectorAll("#dj-choix .btn").forEach(x => x.disabled = true);
        phase = 2; $("#dj-saisie").style.visibility = "visible";
        $("#dj-lib").innerHTML = dec ? fH(a, b) + " =" : "Valeur arrondie au centième :";
        retour(ret, dec ? "Oui, elle s’arrête. Donne maintenant l’écriture décimale exacte." : "Oui, elle ne s’arrête jamais. Donne une valeur arrondie au centième.");
        inp.focus();
      } else {
        premier = false; btn.classList.add("mauvais"); montrer();
        retour(ret, dec ? `Regarde la division posée : on tombe sur un <b>reste nul</b>, donc elle s’arrête : ${a} ÷ ${b} = ${fr(a / b)}.` : `Regarde la division posée : le <b>même reste revient</b> encore et encore, les chiffres du quotient se répètent : elle ne s’arrête jamais.`, "ko");
      }
    });
    function verifier() {
      if (phase !== 2) return;
      const r = lire(inp.value); if (!r || r.frac) { retour(ret, "Écris un nombre décimal, par exemple 0,75.", "ko"); return; }
      const x = val(r), v = a / b, arrondi = Math.round(v * 100) / 100, tronque = Math.floor(v * 100) / 100;
      let h = null;
      if (dec && Math.abs(x - v) < 1e-9) { sc.juste(premier); retour(ret, `Bravo ! ${a} ÷ ${b} = ${fr(v)} : ${fH(a, b)} est un nombre décimal.`, "ok"); montrer(); phase = 3; return; }
      if (!dec && Math.abs(x - arrondi) < 1e-9 && r.dec === 2) { sc.juste(premier); retour(ret, `Bravo ! ${a} ÷ ${b} = ${division(a, b, 4).quotient} ≈ ${fr(arrondi)} au centième.`, "ok"); montrer(); phase = 3; return; }
      premier = false;
      if (Math.abs(x - b / a) < 0.006) h = `Tu as calculé ${b} ÷ ${a}. ${fH(a, b)} = ${a} ÷ ${b} : le <b>numérateur</b> divisé par le <b>dénominateur</b>.`;
      else if (inp.value.replace(/\s/g, "").replace(".", ",") === a + "," + b) h = `${fH(a, b)} ne s’écrit pas « ${a},${b} » : la barre de fraction veut dire « divisé par ». Calcule ${a} ÷ ${b}.`;
      else if (!dec && Math.abs(x - tronque) < 1e-9 && tronque !== arrondi) h = `Tu as coupé après le chiffre des centièmes. Pour arrondir, regarde le chiffre des millièmes : ${Math.floor(v * 1000) % 10} ≥ 5, donc on arrondit au-dessus.`;
      else if (!dec && Math.abs(x - v) < 0.06) h = `On demande l’arrondi <b>au centième</b> : exactement 2 chiffres après la virgule.`;
      else if (dec && Math.abs(x - v) < 0.06) h = `La division s’arrête : donne la valeur <b>exacte</b>, sans arrondir.`;
      else h = `Ce n’est pas ça. Pose la division de ${a} par ${b} (regarde la figure).`;
      montrer(); retour(ret, h + revoir("s-decim", "Revoir la méthode"), "ko");
    }
    $("#dj-ok").onclick = verifier; surEntree(inp, verifier); $("#dj-autre").onclick = nouveau;
    nouveau();
  })();

  /* ================= II. Le quotient : b fois a/b = a ================= */
  (function () {
    const svg = $("#fig-quot");
    let A, B;
    function dessin() {
      const a = A.get(), b = B.get(); vider(svg);
      const u = Math.min(150, 540 / a), x0 = 50, y = 330, l = a / b * u;
      droite(svg, x0, y, u, a, 1);
      for (let i = 0; i < b; i++) {
        const x = x0 + i * l, yy = y - 40 - (i % 2) * 0;
        S("path", { d: `M${x + 2},${yy} L${x + l - 2},${yy}`, stroke: PALF[i % 2 ? 1 : 0], "stroke-width": 6, "stroke-linecap": "round" }, svg);
        S("path", { d: `M${x + l - 2},${yy} l-9,-6 v12 z`, fill: PALF[i % 2 ? 1 : 0] }, svg);
        if (l >= 46 || i === 0) fracS(svg, x + l / 2, yy - 34, a, b, { taille: 17, fill: PALF[i % 2 ? 1 : 0] });
      }
      accolade(svg, x0, x0 + a * u, y - 110, true, C.texte);
      T(svg, x0 + a * u / 2, y - 132, `${b} fois`, { class: "lab gras" });
      croixS(svg, x0 + a * u, y, "", C.vert);
      ligneS(svg, 320, 50, [b + " × ", [a, b], " = " + a], { taille: 28, fill: C.bleu });
      T(svg, 320, 100, `Mis bout à bout, ${b} morceaux de longueur ${a}/${b} arrivent pile à ${a}.`, { class: "lab", style: "font-size:18px" });
    }
    A = reglage("qu-a", 7, () => 1, () => 9, () => B && dessin());
    B = reglage("qu-b", 5, () => 2, () => 9, dessin);
    dessin();
  })();

  /* ---------- schéma « n × ? = m » : m unités partagées en n parts ---------- */
  function schemaTrou(svg, n, m, montrerRep, W = 470, x0 = 30, y = 200) {
    const grand = m > 12;
    const u = grand ? (W - 2 * x0 - 20) / m : Math.min(130, (W - 2 * x0 - 20) / Math.max(m, 1)), L = m * u;
    if (grand) { accolade(svg, x0, x0 + L, y - 16, false); T(svg, x0 + L / 2, y + 8, String(m), { class: "lab gras", style: "font-size:20px" }); }
    else droite(svg, x0, y, u, m, 1);
    for (let j = 0; j < n; j++) {
      S("rect", { x: x0 + j * L / n, y: y - 70, width: L / n, height: 40, fill: PAL[j % 2], stroke: C.texte, "stroke-width": 1.6 }, svg);
      if (L / n >= 26) {
        if (montrerRep && L / n >= 44) fracS(svg, x0 + (j + .5) * L / n, y - 50, m, n, { taille: 14, fill: C.bleu });
        else T(svg, x0 + (j + .5) * L / n, y - 50, "?", { class: "lab gras", fill: C.rouge, style: "font-size:20px" });
      }
    }
    accolade(svg, x0, x0 + L, y - 84, true);
    T(svg, x0 + L / 2, y - 106, `${n} parts égales`, { class: "lab gras", style: "font-size:17px" });
  }
  (function () {
    const svg = $("#fig-trou"); schemaTrou(svg, 4, 3, false);
    ligneS(svg, 235, 250, ["4 × ? = 3   donc   ? = 3 ÷ 4 = ", [3, 4]], { taille: 20, fill: C.bleu });
  })();

  /* ================= À toi : égalités à trou ================= */
  (function () {
    const q = $("#tj-q"), ret = $("#tj-ret"), inp = $("#tj-in"), svg = $("#fig-tj"), sc = compteur($("#tj-score"));
    let n, m, av, premier, fini, zero;
    function nouveau() {
      zero = Math.random() < 0.12; av = Math.random() < 0.5;
      if (zero) { n = 0; m = alea(1, 9); }
      else { n = alea(2, 9); m = Math.random() < 0.3 ? n * alea(2, 9) : alea(1, 3 * n); if (m === n) m++; }
      q.innerHTML = av ? `${n} × … = ${m}` : `… × ${n} = ${m}`;
      inp.value = ""; premier = true; fini = false; retour(ret, "Quel nombre, multiplié par " + n + ", donne " + m + " ?"); vider(svg);
    }
    function bilan() {
      vider(svg); if (zero) return;
      schemaTrou(svg, n, m, true, 560, 30, 330);
      ligneS(svg, 280, 420, [`${n} × ? = ${m}   donc   ? = ${m} ÷ ${n} = `, [m, n]], { taille: 22, fill: C.bleu });
      const v = m / n;
      if (Number.isInteger(v)) T(svg, 280, 470, `= ${v} (un nombre entier)`, { class: "lab gras", fill: C.vert });
      else if (estDec(m, n)) T(svg, 280, 470, `= ${fr(v)} (un nombre décimal)`, { class: "lab gras", fill: C.vert });
      else T(svg, 280, 470, `Pas décimal : on garde la fraction ${m}/${n}.`, { class: "lab gras", fill: C.violet });
    }
    function verifier() {
      if (fini) return;
      if (zero) { premier = false; retour(ret, `Regarde le facteur 0 : 0 × n’importe quel nombre donne 0, jamais ${m}.` + revoir("s-trou", "Revoir l’attention"), "ko"); return; }
      const r = lire(inp.value); if (!r) { retour(ret, "Écris un nombre (4 ou 2,5) ou une fraction avec « / » (7/3).", "ko"); return; }
      if (vaut(r, m, n)) {
        fini = true; sc.juste(premier); bilan();
        let h = `Bravo ! ${n} × ${fH(m, n)} = ${m}.`;
        if (r.frac && r.q !== 1 && Number.isInteger(m / n)) h += ` Tu pouvais l’écrire plus simplement : ${m / n}.`;
        retour(ret, h, "ok"); return;
      }
      premier = false; bilan();
      const x = val(r); let h;
      if (vaut(r, n, m)) h = `Tu as inversé : ${fH(n, m)} × ${n} ne fait pas ${m}. On cherche ${m} ÷ ${n} : le <b>résultat</b> en haut, le <b>multiplicateur</b> en bas.`;
      else if (!r.frac && !estDec(m, n) && Math.abs(x - m / n) < 0.01) h = `${fr(x)} est une valeur approchée : ${n} × ${fr(x)} = ${fr(n * x)}, pas ${m}. La valeur exacte est la fraction ${fH(m, n)}.`;
      else if (Math.abs(x - (m - n)) < 1e-9) h = `Tu as soustrait : ${m} − ${n}. Mais c’est une multiplication : ${n} × ${fr(x)} = ${fr(n * x)}.`;
      else if (Math.abs(x - m * n) < 1e-9) h = `Tu as multiplié ${m} par ${n}. On cherche le nombre qui, <b>multiplié par ${n}</b>, donne ${m} : c’est ${m} ÷ ${n}.`;
      else h = `Vérifie : ${n} × ${r.frac ? r.p + "/" + r.q : fr(x)} ≠ ${m}. Le nombre manquant est le quotient de ${m} par ${n}.`;
      retour(ret, h + revoir("s-trou", "Revoir la méthode"), "ko");
    }
    $("#tj-imp").onclick = () => {
      if (fini) return;
      if (zero) { fini = true; sc.juste(premier); retour(ret, `Exact : 0 × … = 0 toujours, donc 0 × … = ${m} est impossible. C’est pourquoi un dénominateur n’est jamais 0.`, "ok"); }
      else { premier = false; retour(ret, `C’est possible ! Le quotient ${fH(m, n)} existe toujours quand on multiplie par un nombre non nul.`, "ko"); bilan(); }
    };
    $("#tj-ok").onclick = verifier; surEntree(inp, verifier); $("#tj-autre").onclick = nouveau;
    nouveau();
  })();

  /* ---------- figure du nombre mixte ---------- */
  function figMixte(svg, a, b, x0 = 90, y0 = 70, w = 400, hmax = 300) {
    const nU = Math.ceil(a / b), h = Math.min(40, (hmax - (nU - 1) * 8) / nU), q = Math.floor(a / b), r = a % b;
    barres(svg, x0, y0, w, h, b, a, { gap: 8, couls: [PAL[0], PAL[1]], paquet: null, etiq: u => u < q ? "1" : "" });
    if (q > 0) { S("line", { x1: x0 + w + 14, x2: x0 + w + 14, y1: y0, y2: y0 + q * (h + 8) - 8, stroke: C.bleu, "stroke-width": 3 }, svg); T(svg, x0 + w + 24, y0 + (q * (h + 8) - 8) / 2, `${q} unité${q > 1 ? "s" : ""}`, { class: "lab gras", "text-anchor": "start", fill: C.bleu, style: "font-size:17px" }); }
    if (r > 0) fracS(svg, x0 + w + 40, y0 + q * (h + 8) + h / 2, r, b, { taille: 17, fill: C.orange });
    return { q, r, bas: y0 + nU * (h + 8) };
  }
  (function () {
    const svg = $("#fig-mixte");
    let A, B;
    function dessin() {
      const a = A.get(), b = B.get(); vider(svg);
      const { q, r, bas } = figMixte(svg, a, b, 70, 30, 380, 280);
      const y = Math.max(bas + 40, 330);
      T(svg, 290, y, `${a} = ${q} × ${b} + ${r}`, { class: "lab gras", style: "font-size:24px" });
      ligneS(svg, 290, y + 56, r ? [[a, b], ` = ${q} + `, [r, b]] : [[a, b], ` = ${q}`], { taille: 24, fill: C.bleu });
    }
    A = reglage("mx-a", 17, () => B ? B.get() + 1 : 2, () => B ? 7 * B.get() : 40, () => B && dessin());
    B = reglage("mx-b", 5, () => 2, () => 10, () => { if (A.get() > 7 * B.get()) A.set(7 * B.get()); else if (A.get() <= B.get()) A.set(B.get() + 1); else dessin(); });
    dessin();
  })();

  /* ================= Encadrer : demi-droite graduée de l'exemple ================= */
  (function () {
    const svg = $("#fig-encadre");
    Diapo.surEtape("s-encadre", k => {
      vider(svg); const x0 = 40, u = 210, y = 66;
      droite(svg, x0, y, u, 5, 5);
      croixS(svg, x0 + 13 / 5 * u, y, "A");
      if (k >= 7) croixS(svg, x0 + 8 / 5 * u, y, "B", C.bleu);
    });
  })();

  /* ================= À toi : nombre mixte et encadrement ================= */
  (function () {
    const q = $("#mj-q"), ret = $("#mj-ret"), svg = $("#fig-mj"), sc = compteur($("#mj-score"));
    let a, b, premier, fini;
    const champ = id => `<input id="${id}" class="court" inputmode="numeric" autocomplete="off">`;
    function nouveau() {
      b = alea(3, 9); do a = alea(b + 1, 6 * b); while (a % b === 0);
      q.innerHTML = `Écris ${fH(a, b)} sous forme d’un nombre mixte, puis encadre-la par deux entiers consécutifs.`;
      $("#mj-l1").innerHTML = `${fH(a, b)} = ${champ("mj-q1")} + ${fH(champ("mj-r"), b)}`;
      $("#mj-l2").innerHTML = `${champ("mj-e1")} &lt; ${fH(a, b)} &lt; ${champ("mj-e2")}`;
      ["mj-q1", "mj-r", "mj-e1", "mj-e2"].forEach(id => surEntree($("#" + id), verifier));
      premier = true; fini = false; retour(ret, `Commence par la division euclidienne de ${a} par ${b}.`); vider(svg);
    }
    const n = id => { const v = $("#" + id).value.trim(); return /^\d+$/.test(v) ? +v : NaN; };
    function verifier() {
      if (fini) return;
      const Q = n("mj-q1"), R = n("mj-r"), E1 = n("mj-e1"), E2 = n("mj-e2"), qq = Math.floor(a / b), rr = a % b;
      if ([Q, R, E1, E2].some(isNaN)) { retour(ret, "Remplis les quatre cases avec des nombres entiers.", "ko"); return; }
      vider(svg); figMixte(svg, a, b, 80, 40, 360, 330);
      T(svg, 280, 460, `${a} = ${qq} × ${b} + ${rr}`, { class: "lab gras", style: "font-size:24px" });
      let h = null;
      if (Q === rr && R === qq) h = `Tu as inversé : le <b>quotient</b> (${qq}) est la partie entière, le <b>reste</b> (${rr}) va au numérateur.`;
      else if (R >= b) h = `Le numérateur ${R} n’est pas plus petit que ${b} : ${fH(R, b)} ≥ 1, il reste encore des unités entières à sortir.`;
      else if (Q * b + R !== a) h = `Vérifie : ${Q} × ${b} + ${R} = ${Q * b + R}, pas ${a}. Pose la division euclidienne de ${a} par ${b}.`;
      else if (E1 !== qq) h = `La décomposition est juste. Pour l’encadrement, l’entier de gauche est la partie entière : ${qq}.`;
      else if (E2 !== qq + 1) h = `Deux entiers <b>consécutifs</b> se suivent : après ${qq} vient ${qq + 1}.`;
      if (h) { premier = false; retour(ret, h + revoir("s-mixte", "Revoir la méthode"), "ko"); return; }
      fini = true; sc.juste(premier);
      retour(ret, `Bravo ! ${a} = ${qq} × ${b} + ${rr}, donc ${fH(a, b)} = ${qq} + ${fH(rr, b)} et ${qq} &lt; ${fH(a, b)} &lt; ${qq + 1}.`, "ok");
    }
    $("#mj-ok").onclick = verifier; $("#mj-autre").onclick = nouveau;
    nouveau();
  })();

  /* ================= À toi : demi-droite graduée ================= */
  (function () {
    const q = $("#dr-q"), ret = $("#dr-ret"), svg = $("#fig-dr"), zs = $("#dr-saisie"), sc = compteur($("#dr-score"));
    const x0 = 50, u = 210, y = 100, N = 5;
    let a, b, mode, premier, fini, pose;
    const pos = v => x0 + v * u;
    function fond() {
      vider(svg); droite(svg, x0, y, u, N, b);
      S("rect", { x: 0, y: 0, width: 1180, height: 200, fill: "transparent", style: mode === "placer" ? "cursor:crosshair" : "" }, svg);
    }
    function nouveau() {
      b = choisir([2, 3, 4, 5, 6]); do a = alea(1, N * b - 1); while (a % b === 0);
      mode = Math.random() < 0.5 ? "placer" : "lire"; premier = true; fini = false; pose = null;
      fond();
      if (mode === "placer") {
        q.innerHTML = `Clique sur la demi-droite pour placer le point B d’abscisse ${fH(a, b)}.`;
        zs.innerHTML = ""; retour(ret, `Chaque unité est partagée en ${b} : un petit intervalle vaut ${fH(1, b)}.`);
      } else {
        croixS(svg, pos(a / b), y, "A");
        q.innerHTML = `Lis l’abscisse du point A sous forme d’un nombre mixte.`;
        zs.innerHTML = `A( <input id="dr-q1" class="court" inputmode="numeric" autocomplete="off"> + ${fH('<input id="dr-r" class="court" inputmode="numeric" autocomplete="off">', b)} ) <button class="btn pri" id="dr-ok">Vérifier</button>`;
        $("#dr-ok").onclick = lireOk; surEntree($("#dr-q1"), lireOk); surEntree($("#dr-r"), lireOk);
        retour(ret, `Compte d’abord les unités entières, puis les petits intervalles de ${fH(1, b)}.`);
      }
    }
    function lireOk() {
      if (fini) return;
      const Q = +$("#dr-q1").value, R = +$("#dr-r").value, qq = Math.floor(a / b), rr = a % b;
      if ($("#dr-q1").value.trim() === "" || $("#dr-r").value.trim() === "") { retour(ret, "Remplis les deux cases.", "ko"); return; }
      if (Q === qq && R === rr) { fini = true; sc.juste(premier); retour(ret, `Bravo ! A(${qq} + ${fH(rr, b)}), c’est-à-dire A(${fH(a, b)}).`, "ok"); return; }
      premier = false; let h;
      if (Q === qq && R === rr + 1) h = `Tu as compté les <b>traits</b> au lieu des <b>intervalles</b> : après ${qq}, on avance de ${rr} intervalle${rr > 1 ? "s" : ""}.`;
      else if (Q !== qq) h = `A est entre ${qq} et ${qq + 1} : la partie entière est ${qq}.`;
      else h = `Après ${qq}, compte les petits intervalles jusqu’à A : chacun vaut ${fH(1, b)}.`;
      retour(ret, h + revoir("s-encadre", "Revoir l’exemple"), "ko");
    }
    svg.addEventListener("click", e => {
      if (mode !== "placer" || fini) return;
      const p = Diapo.point(svg, e), k = Math.round((p.x - x0) / (u / b));
      if (k < 0 || k > N * b) return;
      fond(); croixS(svg, pos(k / b), y, "B", C.bleu);
      if (k === a) { fini = true; sc.juste(premier); croixS(svg, pos(a / b), y, "B", C.vert); retour(ret, `Bravo ! ${fH(a, b)} = ${Math.floor(a / b)} + ${fH(a % b, b)} : ${Math.floor(a / b)} unité${Math.floor(a / b) > 1 ? "s" : ""}, puis ${a % b} intervalle${a % b > 1 ? "s" : ""} de ${fH(1, b)}.`, "ok"); return; }
      premier = false; let h;
      if (Math.abs(k - a) === 1) h = `Presque : tu es à ${fH(k, b)}. Compte les <b>intervalles</b> (pas les traits) à partir de 0.`;
      else if (k === a * b && a <= N) h = `Tu as placé le point à ${a}, comme si chaque intervalle valait 1. Ici un petit intervalle vaut ${fH(1, b)}.`;
      else h = `Ton point est à ${fH(k, b)}. Décompose : ${fH(a, b)} = ${Math.floor(a / b)} + ${fH(a % b, b)}.`;
      retour(ret, h + revoir("s-encadre", "Revoir l’exemple"), "ko");
    });
    $("#dr-autre").onclick = nouveau;
    nouveau();
  })();

  /* ---------- barre d'une fraction p/d (jusqu'à 2 unités) ---------- */
  function barreFrac(svg, x, y, w, h, p, d, coul, etiq, minU = 2) {
    const unites = Math.max(1, Math.ceil(p / d));
    const wu = w / Math.max(unites, minU);
    for (let uu = 0; uu < unites; uu++) {
      for (let j = 0; j < d; j++) {
        const k = uu * d + j;
        S("rect", { x: x + uu * wu + j * wu / d, y, width: wu / d, height: h, fill: k < p ? coul : "#fff", stroke: C.gris, "stroke-width": 1 }, svg);
      }
      S("rect", { x: x + uu * wu, y, width: wu, height: h, fill: "none", stroke: C.texte, "stroke-width": 2.2 }, svg);
    }
    if (etiq !== false) fracS(svg, x - 34, y + h / 2, p, d, { taille: 20 });
    return wu;
  }
  const signe = (a, b, c, d) => a * d < c * b ? "<" : a * d > c * b ? ">" : "=";

  /* ================= Comparer : même dénominateur / même numérateur ================= */
  (function () {
    const svg = $("#fig-c1"), ctrl = $("#c1-ctrl");
    let mode = "den", v = { den: [7, 4, 9], num: [3, 5, 8] };
    function controles() {
      const L = mode === "den" ? ["p", "q", "d"] : ["n", "d", "e"];
      ctrl.innerHTML = L.map((l, i) => `<span class="compteurs">${l} = <button class="btn" data-i="${i}" data-s="-1">−</button><b>${v[mode][i]}</b><button class="btn" data-i="${i}" data-s="1">+</button></span>`).join("");
      ctrl.querySelectorAll("button").forEach(bt => bt.onclick = () => {
        const i = +bt.dataset.i, t = v[mode];
        t[i] += +bt.dataset.s;
        if (mode === "den") { t[2] = Math.max(2, Math.min(12, t[2])); t[0] = Math.max(1, Math.min(2 * t[2], t[0])); t[1] = Math.max(1, Math.min(2 * t[2], t[1])); }
        else { t[1] = Math.max(1, Math.min(12, t[1])); t[2] = Math.max(1, Math.min(12, t[2])); t[0] = Math.max(1, Math.min(Math.min(t[1], t[2]) * 2, t[0])); }
        controles(); dessin();
      });
    }
    function dessin() {
      vider(svg); const t = v[mode];
      const [a, b, c, d] = mode === "den" ? [t[0], t[2], t[1], t[2]] : [t[0], t[1], t[0], t[2]];
      barreFrac(svg, 80, 70, 460, 56, a, b, PAL[0]);
      barreFrac(svg, 80, 200, 460, 56, c, d, PAL[1]);
      const s = signe(a, b, c, d);
      ligneS(svg, 290, 330, [[a, b], `  ${s}  `, [c, d]], { taille: 30, fill: C.bleu });
      T(svg, 290, 30, mode === "den" ? "Mêmes parts : on compare le nombre de parts." : "Même nombre de parts : plus il y a de parts dans l’unité, plus elles sont petites.", { class: "lab", style: "font-size:16px" });
    }
    $("#c1-den").onclick = () => { mode = "den"; $("#c1-den").classList.add("sel"); $("#c1-num").classList.remove("sel"); controles(); dessin(); };
    $("#c1-num").onclick = () => { mode = "num"; $("#c1-num").classList.add("sel"); $("#c1-den").classList.remove("sel"); controles(); dessin(); };
    controles(); dessin();
  })();

  /* ================= Comparer à 1 et à 1/2 : demi-droite ================= */
  (function () {
    const svg = $("#fig-c2"), x0 = 60, u = 520, y = 90;
    droite(svg, x0, y, u, 2, 2, { labels: false });
    T(svg, x0, y + 30, "0", { class: "lab gras" }); fracS(svg, x0 + u / 2, y + 36, 1, 2, { taille: 16 }); T(svg, x0 + u, y + 30, "1", { class: "lab gras" }); T(svg, x0 + 2 * u, y + 30, "2", { class: "lab gras" });
    [[7, 8, C.orange, -1], [10, 9, C.orange, -1], [5, 12, C.violet, 1], [6, 11, C.violet, 1]].forEach(([a, b, c, s]) => {
      const x = x0 + a / b * u;
      S("path", { d: `M${x - 6},${y - 6} L${x + 6},${y + 6} M${x - 6},${y + 6} L${x + 6},${y - 6}`, stroke: c, "stroke-width": 3 }, svg);
      fracS(svg, x, y - 46, a, b, { taille: 16, fill: c });
    });
  })();

  /* ================= Dénominateurs multiples : 3/4 = 9/12 ================= */
  (function () {
    const svg = $("#fig-c3");
    Diapo.surEtape("s-comp3", k => {
      vider(svg);
      T(svg, 260, 40, "Même unité, partagée en 4 puis en 12", { class: "lab gras", style: "font-size:18px" });
      barreFrac(svg, 90, 90, 400, 56, 3, 4, PAL[0], true, 1);
      if (k >= 2) {
        for (let j = 1; j < 12; j++) if (j % 3) S("line", { x1: 90 + j * 400 / 12, x2: 90 + j * 400 / 12, y1: 90, y2: 146, stroke: C.bleu, "stroke-width": 1.2, "stroke-dasharray": "4 3" }, svg);
        ligneS(svg, 290, 200, [[3, 4], " = ", [9, 12]], { taille: 24, fill: C.bleu });
      }
      barreFrac(svg, 90, 260, 400, 56, 7, 12, PAL[1], true, 1);
      if (k >= 2) ligneS(svg, 270, 400, [[9, 12], "  >  ", [7, 12], "   donc   ", [3, 4], "  >  ", [7, 12]], { taille: 24, fill: C.vert });
    });
  })();

  /* ================= Ranger des nombres ================= */
  (function () {
    const N = [
      { h: fH(99, 100), v: .99, d: `${fH(99, 100)} &lt; 1 (numérateur plus petit que le dénominateur)` },
      { h: "1", v: 1, d: "1" },
      { h: fH(7, 6), v: 7 / 6, d: `${fH(7, 6)} = 1 + ${fH(1, 6)}` },
      { h: "1 + " + fH(1, 3), v: 4 / 3, d: `1 + ${fH(1, 3)}` },
      { h: fH(5, 3), v: 5 / 3, d: `${fH(5, 3)} = 1 + ${fH(2, 3)}` }
    ];
    const zc = $("#rg-cartes"), zr = $("#rg-rang"), ret = $("#rg-ret");
    let pris;
    function init() {
      pris = []; zr.innerHTML = ""; retour(ret, "Quel est le plus petit de ces nombres ?");
      zc.innerHTML = melanger(N.map((x, i) => i)).map(i => `<button class="btn" data-i="${i}">${N[i].h}</button>`).join("");
      zc.querySelectorAll(".btn").forEach(b => b.onclick = () => clic(b));
    }
    function clic(b) {
      const i = +b.dataset.i; if (pris.includes(i)) return;
      const reste = N.map((x, k) => k).filter(k => !pris.includes(k)), mini = Math.min(...reste);
      zc.querySelectorAll(".btn").forEach(x => x.classList.remove("non"));
      if (i !== mini) {
        b.classList.add("non");
        retour(ret, `Pas encore : il reste un nombre plus petit que ${N[i].h}. Compare : ${N[i].d}, alors que ${N[mini].d}.` + (i > 1 && mini > 1 ? ` Et ${fH(1, 6)} &lt; ${fH(1, 3)} &lt; ${fH(2, 3)} (même numérateur, ou même dénominateur).` : ""), "ko");
        return;
      }
      pris.push(i); b.classList.add("pris"); b.disabled = true;
      zr.innerHTML = pris.map(k => N[k].h).join(" &nbsp;&lt;&nbsp; ");
      if (pris.length === N.length) retour(ret, "Bravo ! Tout est rangé dans l’ordre croissant.", "ok");
      else retour(ret, `Oui : ${N[i].d}. Lequel vient ensuite ?`, "ok");
    }
    $("#rg-raz").onclick = init;
    init();
  })();

  /* ================= À toi : comparer ================= */
  (function () {
    const q = $("#cj-q"), ret = $("#cj-ret"), svg = $("#fig-cj"), sc = compteur($("#cj-score"));
    let a, b, c, d, type, premier, fini;
    function nouveau() {
      type = choisir(["den", "num", "un", "demi", "mult", "mult"]);
      if (type === "den") { b = c = 0; d = b = alea(3, 12); a = alea(1, 2 * b); do c = alea(1, 2 * b); while (c === a); }
      else if (type === "num") { a = c = alea(1, 9); b = alea(2, 12); do d = alea(2, 12); while (d === b); }
      else if (type === "un") { b = alea(3, 11); a = alea(1, b - 1); d = alea(3, 11); c = alea(d + 1, 2 * d - 1); if (d === b) d++; if (c <= d) c = d + 1; }
      else if (type === "demi") { b = alea(5, 13); a = alea(1, Math.ceil(b / 2) - 1); do d = alea(5, 13); while (d === b); c = alea(Math.floor(d / 2) + 1, d - 1); }
      else { b = choisir([2, 3, 4, 5]); const k = choisir([2, 3, 4]); d = b * k; a = alea(1, b - 1); c = Math.random() < 0.2 ? a * k : alea(1, d - 1); }
      if (Math.random() < 0.5) [a, b, c, d] = [c, d, a, b];
      q.innerHTML = `${fH(a, b)} &nbsp;…&nbsp; ${fH(c, d)}`;
      document.querySelectorAll("#cj-choix .btn").forEach(x => { x.className = "btn"; x.disabled = false; });
      premier = true; fini = false; retour(ret, "Quelle méthode utiliser ? Regarde les dénominateurs et les numérateurs."); vider(svg);
    }
    function expli(s) {
      if (b === d) return `Même dénominateur : on compare les numérateurs, ${a} ${s === "<" ? "&lt;" : "&gt;"} ${c}.`;
      if (a === c) return `Même numérateur : la plus grande a le plus <b>petit</b> dénominateur (parts plus grosses).`;
      if (b % d === 0 || d % b === 0) {
        const D = Math.max(b, d), A = a * D / b, Cc = c * D / d;
        const [p, P] = b < d ? [a, b] : [c, d];
        return `Même dénominateur d’abord : ${fH(p, P)} = ${fH(p * D / P, D)}. Puis on compare les numérateurs : ${fH(A, D)} ${s === "<" ? "&lt;" : s === ">" ? "&gt;" : "="} ${fH(Cc, D)}.`;
      }
      if ((a - b) * (c - d) < 0) return `L’une est inférieure à 1 (numérateur &lt; dénominateur), l’autre supérieure à 1.`;
      return `On compare à ${fH(1, 2)} : on double chaque numérateur et on compare au dénominateur (${2 * a} et ${b} ; ${2 * c} et ${d}).`;
    }
    function figure() {
      vider(svg);
      barreFrac(svg, 90, 90, 420, 60, a, b, PAL[0]);
      barreFrac(svg, 90, 230, 420, 60, c, d, PAL[1]);
      ligneS(svg, 280, 400, [[a, b], `  ${signe(a, b, c, d)}  `, [c, d]], { taille: 32, fill: C.bleu });
    }
    document.querySelectorAll("#cj-choix .btn").forEach(btn => btn.onclick = () => {
      if (fini) return;
      const s = signe(a, b, c, d), dit = btn.dataset.v;
      if (dit === s) {
        fini = true; sc.juste(premier); btn.classList.add("bon"); document.querySelectorAll("#cj-choix .btn").forEach(x => x.disabled = true);
        figure(); retour(ret, "Bravo ! " + expli(s), "ok"); return;
      }
      premier = false; btn.classList.add("mauvais"); btn.disabled = true; let h;
      if (a === c && b !== d) h = `Même numérateur : plus le dénominateur est grand, plus les parts sont <b>petites</b>. ${fH(1, d)} et ${fH(1, b)} : laquelle est la plus grande part ?`;
      else if (b !== d && Math.sign(a - c) === (dit === ">" ? 1 : dit === "<" ? -1 : 0) && b !== d) h = `Tu as comparé les numérateurs, mais les dénominateurs ne sont pas égaux ! ` + expli(s);
      else if (dit === "=") h = `Les deux fractions ne sont pas égales. ` + expli(s);
      else h = expli(s);
      figure(); retour(ret, h + revoir(b === d || a === c ? "s-comp1" : (b % d === 0 || d % b === 0) ? "s-comp3" : "s-comp2", "Revoir la propriété"), "ko");
    });
    $("#cj-autre").onclick = nouveau;
    nouveau();
  })();

  /* ---------- figure n × a/b ---------- */
  function figMult(svg, n, a, b, x0, y0, w, hmax) {
    const tot = n * a, nU = Math.max(1, Math.ceil(tot / b));
    const h = Math.min(44, (hmax - (nU - 1) * 8) / nU);
    const couls = ["#d6e6f7", "#fbe3c8", "#dcefe2", "#e6e1f7", "#fde8e7", "#fff1c2", "#d6e6f7", "#fbe3c8", "#dcefe2"];
    barres(svg, x0, y0, w, h, b, tot, { gap: 8, couls, paquet: a, unites: nU });
    return y0 + nU * (h + 8);
  }
  (function () {
    const svg = $("#fig-mult");
    let Nn, A, B;
    function dessin() {
      const n = Nn.get(), a = A.get(), b = B.get(); vider(svg);
      T(svg, 280, 26, `${n} paquets de ${a} part${a > 1 ? "s" : ""} de ${b === 1 ? "1" : "1/" + b}`, { class: "lab gras", style: "font-size:18px" });
      const bas = figMult(svg, n, a, b, 70, 50, 420, 270);
      const p = n * a, v = p / b;
      ligneS(svg, 280, Math.max(bas + 50, 370), [n + " × ", [a, b], " = ", [n + " × " + a, b], " = ", [p, b]].concat(Number.isInteger(v) ? [" = " + v] : []), { taille: 24, fill: C.bleu });
    }
    Nn = reglage("mu-n", 3, () => 1, () => 6, () => B && dessin());
    A = reglage("mu-a", 2, () => 1, () => (B ? B.get() : 9), () => B && dessin());
    B = reglage("mu-b", 7, () => 2, () => 10, () => { if (A.get() > B.get()) A.set(B.get()); else dessin(); });
    dessin();
  })();

  /* ================= À toi : multiplier ================= */
  (function () {
    const q = $("#mt-q"), ret = $("#mt-ret"), inp = $("#mt-in"), svg = $("#fig-mt"), sc = compteur($("#mt-score"));
    let n, a, b, premier, fini;
    function nouveau() {
      n = alea(2, 6); b = alea(3, 10); a = alea(1, b - 1);
      q.innerHTML = Math.random() < 0.5 ? `${n} × ${fH(a, b)}` : `${fH(a, b)} × ${n}`;
      inp.value = ""; premier = true; fini = false; retour(ret, "Multiplie le numérateur, garde le dénominateur."); vider(svg);
    }
    function figure() { vider(svg); const bas = figMult(svg, n, a, b, 70, 40, 420, 380); ligneS(svg, 280, Math.min(bas + 50, 520), [n + " × ", [a, b], " = ", [n * a, b]], { taille: 26, fill: C.bleu }); }
    function verifier() {
      if (fini) return;
      const r = lire(inp.value); if (!r) { retour(ret, "Écris une fraction avec « / » (par exemple 8/9) ou un nombre.", "ko"); return; }
      const p = n * a;
      if (vaut(r, p, b)) { fini = true; sc.juste(premier); figure(); retour(ret, `Bravo ! ${n} × ${fH(a, b)} = ${fH(n + " × " + a, b)} = ${fH(p, b)}` + (Number.isInteger(p / b) ? ` = ${p / b}` : "") + ".", "ok"); return; }
      premier = false; figure(); let h;
      if (r.frac && r.p === p && r.q === n * b || vaut(r, a, b)) h = `Tu as aussi multiplié le <b>dénominateur</b> : ${fH(n * a, n * b)} = ${fH(a, b)}, on n’a rien multiplié du tout ! On garde le dénominateur ${b}.`;
      else if (r.frac && r.p === a && r.q === n * b) h = `Tu as multiplié le dénominateur. C’est le <b>numérateur</b> qu’on multiplie : on a ${n} paquets de ${a} parts.`;
      else if (r.frac && r.p === n + a && r.q === b) h = `Tu as ajouté ${n} au numérateur. ${n} × ${fH(a, b)}, c’est ${fH(a, b)} + … (${n} fois) : on multiplie le numérateur par ${n}.`;
      else if (!r.frac && Math.abs(val(r) - p / b) < 0.01) h = `${fr(val(r))} n’est qu’une valeur approchée. Donne le résultat exact sous forme de fraction : ${fH("…", b)}.`;
      else h = `Compte les parts sur la figure : ${n} paquets de ${a} parts de ${fH(1, b)}.`;
      retour(ret, h + revoir("s-mult", "Revoir la règle"), "ko");
    }
    $("#mt-ok").onclick = verifier; surEntree(inp, verifier); $("#mt-autre").onclick = nouveau;
    nouveau();
  })();

  Diapo.demarrer();
})();
