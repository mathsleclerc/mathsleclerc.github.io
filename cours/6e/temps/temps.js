/* Cours interactif — Repérage dans le temps (6e) : horloges, frises et activités */
(function () {
  const { S, T } = Diapo;
  const $ = s => document.querySelector(s);
  const C = { bleu: "#1f5fa8", vert: "#2e8b57", orange: "#d9822b", violet: "#6b5bb5", rouge: "#c4302b", jaune: "#d9a400", gris: "#8796aa", texte: "#1c2430", doux: "#5a6778" };
  const alea = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const choisir = t => t[Math.floor(Math.random() * t.length)];
  const arr = x => Math.round(x * 1e9) / 1e9;
  const fr = x => { const s = String(arr(x)); const [e, d] = s.split("."); return e.replace(/\B(?=(\d{3})+(?!\d))/g, " ") + (d ? "," + d : ""); };
  const fH = (a, b) => `<span class="frac"><span>${a}</span><span>${b}</span></span>`;
  const pad = m => String(m).padStart(2, "0");
  const hor = t => { t = ((t % 1440) + 1440) % 1440; return `${Math.floor(t / 60)} h ${pad(t % 60)}`; };
  const dur = t => { const h = Math.floor(t / 60), m = t % 60; return h ? `${h} h` + (m ? ` ${m} min` : "") : `${m} min`; };
  const moment = h => h < 12 ? "le matin" : h < 18 ? "l’après-midi" : "le soir";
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
  /* entier saisi ; case vide → 0 si vide permis, sinon NaN */
  const entier = (s, vide0) => { s = String(s).trim().replace(/[\s ]/g, ""); if (s === "" && vide0) return 0; return /^\d+$/.test(s) ? +s : NaN; };
  const decimal = s => { s = String(s).trim().replace(/[\s ]/g, "").replace(",", "."); return /^\d+(\.\d+)?$/.test(s) ? parseFloat(s) : NaN; };
  const proche = (x, y) => Math.abs(x - y) < 1e-9;

  /* ---------- horloge à aiguilles ---------- */
  function horloge(g, cx, cy, R, h, m, o = {}) {
    const G = S("g", {}, g);
    S("circle", { cx, cy, r: R, fill: o.fond || "#fff", stroke: C.texte, "stroke-width": R * 0.045 }, G);
    for (let i = 0; i < 60; i++) {
      const a = i * 6 * Math.PI / 180, l = i % 5 ? R * 0.05 : R * 0.11;
      S("line", { x1: cx + (R * 0.93) * Math.sin(a), y1: cy - (R * 0.93) * Math.cos(a), x2: cx + (R * 0.93 - l) * Math.sin(a), y2: cy - (R * 0.93 - l) * Math.cos(a), stroke: C.texte, "stroke-width": i % 5 ? 1.2 : R * 0.025 }, G);
    }
    for (let i = 1; i <= 12; i++) {
      const a = i * 30 * Math.PI / 180;
      T(G, cx + R * 0.68 * Math.sin(a), cy - R * 0.68 * Math.cos(a), String(i), { class: "lab gras", style: `font-size:${R * 0.17}px` });
    }
    if (o.minutes) for (let i = 0; i < 12; i++) {
      const a = i * 30 * Math.PI / 180;
      T(G, cx + R * 1.13 * Math.sin(a), cy - R * 1.13 * Math.cos(a), String(i * 5), { class: "lab", fill: C.bleu, style: `font-size:${R * 0.1}px` });
    }
    const ah = (((h % 12) + m / 60) * 30) * Math.PI / 180, am = m * 6 * Math.PI / 180;
    S("line", { x1: cx, y1: cy, x2: cx + R * 0.48 * Math.sin(ah), y2: cy - R * 0.48 * Math.cos(ah), stroke: o.ch || C.texte, "stroke-width": R * 0.065, "stroke-linecap": "round" }, G);
    S("line", { x1: cx, y1: cy, x2: cx + R * 0.8 * Math.sin(am), y2: cy - R * 0.8 * Math.cos(am), stroke: o.cm || C.bleu, "stroke-width": R * 0.035, "stroke-linecap": "round" }, G);
    S("circle", { cx, cy, r: R * 0.05, fill: C.texte }, G);
    return G;
  }
  function afficheur(g, cx, cy, w, txt) {
    S("rect", { x: cx - w / 2, y: cy - w * 0.22, width: w, height: w * 0.44, rx: 14, fill: "#1c2430", stroke: "#56657a", "stroke-width": 4 }, g);
    T(g, cx, cy + 2, txt, { class: "lab gras", fill: "#7df29a", style: `font-size:${w * 0.25}px;font-family:'Fira Mono',monospace;letter-spacing:2px` });
  }
  function soleil(g, x, y, r, nuit) {
    if (nuit) { S("path", { d: `M${x + r * 0.3},${y - r} A${r},${r} 0 1 0 ${x + r * 0.3},${y + r} A${r * 0.75},${r * 0.75} 0 1 1 ${x + r * 0.3},${y - r} Z`, fill: "#f2c230", stroke: "#a07d10", "stroke-width": 2 }, g); return; }
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; S("line", { x1: x + r * 1.25 * Math.cos(a), y1: y + r * 1.25 * Math.sin(a), x2: x + r * 1.65 * Math.cos(a), y2: y + r * 1.65 * Math.sin(a), stroke: "#e0a400", "stroke-width": 3, "stroke-linecap": "round" }, g); }
    S("circle", { cx: x, cy: y, r, fill: "#f2c230", stroke: "#e0a400", "stroke-width": 2 }, g);
  }

  /* ---------- une heure : disque de 60 min + règle des dixièmes ---------- */
  function uneHeure(svg, W, H, frac, legende) {
    vider(svg);
    const R = W * 0.33, cx = W / 2, cy = R + 22;
    S("circle", { cx, cy, r: R, fill: "#fff", stroke: C.texte, "stroke-width": 3 }, svg);
    if (frac > 0) {
      const a = frac * 2 * Math.PI, x = cx + R * Math.sin(a), y = cy - R * Math.cos(a);
      if (frac >= 1) S("circle", { cx, cy, r: R, fill: C.orange, opacity: .45 }, svg);
      else S("path", { d: `M${cx},${cy} L${cx},${cy - R} A${R},${R} 0 ${frac > .5 ? 1 : 0} 1 ${x},${y} Z`, fill: C.orange, opacity: .45 }, svg);
    }
    for (let i = 0; i < 60; i++) {
      const a = i * 6 * Math.PI / 180, l = i % 5 ? R * 0.05 : R * 0.1;
      S("line", { x1: cx + R * Math.sin(a), y1: cy - R * Math.cos(a), x2: cx + (R - l) * Math.sin(a), y2: cy - (R - l) * Math.cos(a), stroke: C.texte, "stroke-width": i % 5 ? 1 : 2.5 }, svg);
    }
    [0, 15, 30, 45].forEach(mn => { const a = mn * 6 * Math.PI / 180; T(svg, cx + R * 0.8 * Math.sin(a), cy - R * 0.8 * Math.cos(a), mn + " min", { class: "lab", fill: C.doux, style: "font-size:14px" }); });
    T(svg, cx, cy + 4, frac > 0 ? `${arr(frac * 60)} min` : "1 h = 60 min", { class: "lab gras", fill: frac > 0 ? "#9a4f0a" : C.texte, style: `font-size:${R * 0.2}px` });
    /* règle */
    const x0 = W * 0.12, x1 = W * 0.94, ry = cy + R + (H - cy - R) * 0.5, X = f => x0 + f * (x1 - x0);
    T(svg, x0 - 14, ry - 26, "min", { class: "lab", fill: C.bleu, style: "font-size:12px", "text-anchor": "end" });
    T(svg, x0 - 14, ry + 28, "h", { class: "lab", fill: C.texte, style: "font-size:12px", "text-anchor": "end" });
    S("rect", { x: x0, y: ry - 9, width: x1 - x0, height: 18, fill: "#eef2f7", stroke: C.texte, "stroke-width": 1.5 }, svg);
    if (frac > 0) S("rect", { x: x0, y: ry - 9, width: X(Math.min(frac, 1)) - x0, height: 18, fill: C.orange, opacity: .6 }, svg);
    for (let i = 0; i <= 10; i++) {
      S("line", { x1: X(i / 10), x2: X(i / 10), y1: ry - 13, y2: ry + 13, stroke: C.texte, "stroke-width": i % 5 ? 1.5 : 2.5 }, svg);
      T(svg, X(i / 10), ry - 26, String(i * 6), { class: "lab", fill: C.bleu, style: "font-size:13px" });
      if (i % 5 === 0) T(svg, X(i / 10), ry + 28, ["0", "0,5", "1"][i / 5], { class: "lab gras", style: "font-size:14px" });
      else T(svg, X(i / 10), ry + 28, "0," + i, { class: "lab", fill: C.doux, style: "font-size:12px" });
    }
    if (frac > 0 && frac < 1) {
      S("path", { d: `M${X(frac)},${ry - 12} l-7,-11 l14,0 z`, fill: C.orange }, svg);
    }
    if (legende) T(svg, W / 2, H - 14, legende, { class: "lab gras", style: "font-size:17px" });
  }

  /* ---------- frise chronologique avec sauts ---------- */
  function frise(svg, W, y, a, b, pts, sauts, k = 99, o = {}) {
    const X = t => 50 + (t - a) / (b - a) * (W - 110);
    S("line", { x1: 30, x2: W - 30, y1: y, y2: y, stroke: C.texte, "stroke-width": 3 }, svg);
    S("path", { d: `M${W - 30},${y} l-12,-7 l0,14 z`, fill: C.texte }, svg);
    for (let t = Math.ceil(a / 60) * 60; t <= b; t += 60) S("line", { x1: X(t), x2: X(t), y1: y - 6, y2: y + 6, stroke: C.gris, "stroke-width": 2 }, svg);
    sauts.filter(s => (s.k || 0) <= k).forEach(s => {
      const x1 = X(s.t1), x2 = X(s.t2), h = Math.min(o.haut || 46, 12 + (x2 - x1) * 0.25);
      S("path", { d: `M${x1},${y - 4} Q${(x1 + x2) / 2},${y - 2 * h} ${x2 - 2},${y - 6}`, fill: "none", stroke: s.c || C.orange, "stroke-width": 3 }, svg);
      S("path", { d: `M${x2},${y - 4} l-11,-5 l3,9 z`, fill: s.c || C.orange }, svg);
      T(svg, (x1 + x2) / 2, y - h - 14, s.lab, { class: "lab gras", fill: s.c === C.vert ? "#1f6b42" : "#9a4f0a", style: `font-size:${o.fs || 17}px` });
    });
    pts.filter(p => (p.k || 0) <= k).forEach(p => {
      const lab = p.lab2 && k >= p.k2 ? p.lab2 : p.lab;
      S("circle", { cx: X(p.t), cy: y, r: 6, fill: p.c || C.bleu }, svg);
      T(svg, X(p.t), y + 24, lab, { class: "lab gras", fill: p.c || C.bleu, style: `font-size:${o.fs || 17}px` });
    });
  }

  /* ================= Titre : la séance de cinéma ================= */
  (function () {
    const g = $("#fig-titre");
    horloge(g, 220, 200, 165, 20, 45, { cm: "#d9822b" });
    soleil(g, 395, 50, 22, true);
    T(g, 220, 415, "1,5 h = 1 h 50 min ?", { class: "lab gras", fill: "#ffd65c", style: "font-size:30px" });
  })();

  /* ================= I. Horloge manipulable ================= */
  (function () {
    const svg = $("#fig-horl"); let t = 8 * 60 + 30, drag = false;
    const cx = 230, cy = 178, R = 160;
    function dessin() {
      vider(svg);
      const h = Math.floor(t / 60), m = t % 60;
      horloge(svg, cx, cy, R, h, m, { minutes: false });
      soleil(svg, 40, 40, 18, h < 7 || h >= 19);
      T(svg, cx, 378, `${hor(t)} ${moment(h)}`, { class: "lab gras", fill: C.bleu, style: "font-size:28px" });
      const autre = (t + 720) % 1440;
      T(svg, cx, 408, `mêmes aiguilles qu’à ${hor(autre)}`, { class: "lab", fill: C.doux, style: "font-size:17px" });
    }
    document.querySelectorAll("#s-horaire [data-d]").forEach(b => b.onclick = () => { t = (t + +b.dataset.d + 1440) % 1440; dessin(); });
    function vers(e) {
      const p = Diapo.point(svg, e);
      let ang = Math.atan2(p.x - cx, -(p.y - cy)) * 180 / Math.PI; if (ang < 0) ang += 360;
      const mm = Math.round(ang / 6) % 60;
      let d = mm - t % 60; if (d > 30) d -= 60; if (d < -30) d += 60;
      if (d) { t = (t + d + 1440) % 1440; dessin(); }
    }
    svg.style.cursor = "grab"; svg.style.touchAction = "none";
    svg.addEventListener("pointerdown", e => { const p = Diapo.point(svg, e); if (Math.hypot(p.x - cx, p.y - cy) > R + 10) return; drag = true; try { svg.setPointerCapture(e.pointerId); } catch (_) {} vers(e); });
    svg.addEventListener("pointermove", e => { if (drag) vers(e); });
    ["pointerup", "pointercancel"].forEach(ev => svg.addEventListener(ev, () => drag = false));
    dessin();
  })();

  /* ================= I. Exemples : lire l'heure ================= */
  (function () {
    const g = $("#fig-hex");
    horloge(g, 147, 150, 118, 3, 45); soleil(g, 252, 40, 16, false);
    horloge(g, 442, 150, 118, 9, 10); soleil(g, 547, 40, 16, true);
    horloge(g, 737, 150, 118, 11, 30); soleil(g, 842, 40, 16, false);
    afficheur(g, 1032, 150, 230, "17:05");
  })();

  /* ================= À toi : lire l'heure ================= */
  (function () {
    const svg = $("#fig-lj"), q = $("#lj-q"), ret = $("#lj-ret"), ih = $("#lj-h"), im = $("#lj-m"), sc = compteur($("#lj-score"));
    let h, m, premier, fini, prec = -1;
    function nouveau() {
      do { h = alea(6, 23); m = choisir([5, 10, 15, 20, 25, 35, 40, 45, 50, 55, 30, 0]); } while (h * 60 + m === prec);
      prec = h * 60 + m;
      vider(svg); horloge(svg, 280, 290, 220, h, m, {}); soleil(svg, 60, 50, 24, h >= 19);
      q.innerHTML = `Cette horloge indique un horaire <b>${moment(h)}</b>. Quel est cet horaire ?`;
      ih.value = im.value = ""; premier = true; fini = false;
      retour(ret, "La petite aiguille donne les heures, la grande les minutes (chaque chiffre vaut 5 min).");
    }
    function verifier() {
      if (fini) return;
      const a = entier(ih.value), b = entier(im.value, true);
      if (isNaN(a) || isNaN(b)) { retour(ret, "Écris un nombre entier d’heures et de minutes.", "ko"); return; }
      if (a === h && b === m) { fini = true; sc.juste(premier); retour(ret, `Bravo ! Il est ${hor(h * 60 + m)} ${moment(h)}.`, "ok"); return; }
      premier = false; let txt;
      const h12 = h % 12 || 12;
      if (a === h12 && b === m && h >= 12) txt = `L’heure est bien lue sur le cadran, mais c’est ${moment(h)} : on ajoute 12 h. ${h12} h + 12 h = ${h} h.`;
      else if (b === m / 5 && m >= 10) txt = `La grande aiguille est sur le ${m / 5} : elle indique ${m / 5} × 5 = ${m} min, pas ${m / 5} min.`;
      else if (b === m && (a === h + 1 || (a === (h + 1) % 12 && h >= 12) || a === h12 + 1)) txt = `La petite aiguille n’a pas encore atteint le ${(h12 % 12) + 1} : il n’est pas encore ${(h12 % 12) + 1} h. Elle est entre le ${h12} et le ${(h12 % 12) + 1}.`;
      else if ((a === m / 5 || a === m / 5 + 12) && b === h12 * 5) txt = "Tu as inversé les aiguilles : la <b>petite</b> aiguille indique les heures, la <b>grande</b> les minutes.";
      else if (b === m && a !== h) txt = "Les minutes sont justes. Pour les heures, regarde la petite aiguille, et pense à ajouter 12 h l’après-midi et le soir.";
      else if (a === h) txt = "L’heure est juste. Pour les minutes, compte de 5 en 5 sur chaque chiffre que la grande aiguille a dépassé.";
      else txt = "Ce n’est pas ça. Commence par la petite aiguille (les heures), puis compte les minutes de 5 en 5 avec la grande.";
      retour(ret, txt + revoir("s-hex", "Revoir les exemples"), "ko");
    }
    $("#lj-ok").onclick = verifier; surEntree(ih, verifier); surEntree(im, verifier); $("#lj-autre").onclick = nouveau;
    nouveau();
  })();

  /* ================= À toi : convertir ================= */
  (function () {
    const svg = $("#fig-cv"), q = $("#cv-q"), zone = $("#cv-saisie"), ret = $("#cv-ret"), sc = compteur($("#cv-score"));
    let pb, premier, fini, ins = [];
    function rappel() {
      vider(svg);
      [["1 min", "60 s"], ["1 h", "60 min"], ["1 jour", "24 h"]].forEach(([a, b], i) => {
        const y = 90 + i * 150;
        S("rect", { x: 60, y: y - 50, width: 440, height: 100, rx: 18, fill: "#fff", stroke: [C.bleu, C.orange, C.violet][i], "stroke-width": 3 }, svg);
        T(svg, 280, y + 2, `${a} = ${b}`, { class: "lab gras", style: "font-size:38px" });
      });
      T(svg, 280, 520, "Une heure compte 60 min, pas 100 !", { class: "lab gras", fill: C.rouge, style: "font-size:22px" });
    }
    /* schéma en paquets : total = q paquets de base + r */
    function paquets(total, base, grand, petit) {
      vider(svg);
      const qn = Math.floor(total / base), r = total % base, W = 420, x0 = 70;
      T(svg, 280, 34, `${total} ${petit} = ${qn} × ${base} + ${r}`, { class: "lab gras", style: "font-size:24px" });
      const rangs = [];
      if (qn <= 8) for (let i = 0; i < qn; i++) rangs.push({ w: W, lab: `1 ${grand} = ${base} ${petit}` });
      else { for (let i = 0; i < 3; i++) rangs.push({ w: W, lab: `1 ${grand} = ${base} ${petit}` }); rangs.push({ dots: true, lab: `… ${qn} paquets de ${base} ${petit} en tout` }); }
      if (r) rangs.push({ w: W * r / base, lab: `${r} ${petit}`, reste: true });
      const hb = Math.min(44, 400 / rangs.length - 10);
      rangs.forEach((x, i) => {
        const y = 70 + i * (hb + 10);
        if (x.dots) { T(svg, 280, y + hb / 2, x.lab, { class: "lab gras", fill: C.doux, style: "font-size:18px" }); return; }
        S("rect", { x: x0, y, width: x.w, height: hb, rx: 6, fill: x.reste ? "#f6d7b5" : "#cfe0f5", stroke: x.reste ? C.orange : C.bleu, "stroke-width": 2 }, svg);
        T(svg, x.reste && x.w < 140 ? x0 + x.w + 60 : x0 + x.w / 2, y + hb / 2, x.lab, { class: "lab gras", fill: x.reste ? "#9a4f0a" : C.bleu, style: `font-size:${Math.min(18, hb * 0.5)}px` });
      });
      const unite = grand === "jour" ? "jours" : grand;
      T(svg, 280, 530, `${qn} ${qn > 1 && grand === "jour" ? unite : grand} ${r} ${petit}`, { class: "lab gras", fill: C.vert, style: "font-size:26px" });
    }
    function genere() {
      const t = choisir(["hm2m", "m2hm", "j2h", "h2jh", "ms2s", "s2ms"]);
      if (t === "hm2m") { const h = alea(1, 9), m = alea(5, 55), v = h * 60 + m; return { q: `${h} h ${m} min = ? min`, champs: [["", "min"]], rep: [v], fig: [v, 60, "h", "min"], exp: `${h} h ${m} min = ${h} × 60 + ${m} = ${v} min`, diag: ([a]) => a === h * 100 + m ? `Tu as compté 100 min dans une heure. Or 1 h = 60 min : ${h} × 60 + ${m}.` : a === h * 60 ? `Tu as converti les heures, mais oublié d’ajouter les ${m} min.` : a === h + m ? "Il faut d’abord convertir les heures en minutes : on multiplie par 60." : null }; }
      if (t === "ms2s") { const m = alea(2, 15), s = alea(5, 55), v = m * 60 + s; return { q: `${m} min ${s} s = ? s`, champs: [["", "s"]], rep: [v], fig: [v, 60, "min", "s"], exp: `${m} min ${s} s = ${m} × 60 + ${s} = ${v} s`, diag: ([a]) => a === m * 100 + s ? `Une minute compte 60 s, pas 100 : ${m} × 60 + ${s}.` : a === m * 60 ? `N’oublie pas d’ajouter les ${s} s.` : null }; }
      if (t === "j2h") { const j = alea(2, 6), h = choisir([0, alea(1, 23)]), v = j * 24 + h; return { q: h ? `${j} jours ${h} h = ? h` : `${j} jours = ? h`, champs: [["", "h"]], rep: [v], fig: [v, 24, "jour", "h"], exp: `${j} × 24${h ? " + " + h : ""} = ${v} h`, diag: ([a]) => a === j * 60 + h || a === j * 100 + h ? "Un jour compte 24 h : on multiplie par 24." : a === j * 12 + h ? "Un jour compte 24 h, pas 12 (12 h, c’est une demi-journée)." : h && a === j * 24 ? `N’oublie pas d’ajouter les ${h} h.` : null }; }
      const base = t === "h2jh" ? 24 : 60, [G, P] = t === "h2jh" ? ["jours", "h"] : t === "m2hm" ? ["h", "min"] : ["min", "s"];
      let n; do { n = base === 24 ? alea(26, 190) : alea(70, 590); } while (n % base === 0);
      const qn = Math.floor(n / base), r = n % base;
      return { q: `${n} ${P} = ? ${G} ? ${P}`, champs: [["", G], ["", P]], rep: [qn, r], fig: [n, base, base === 24 ? "jour" : G, P], exp: `${n} = ${qn} × ${base} + ${r}, donc ${n} ${P} = ${qn} ${G} ${r} ${P}`,
        diag: ([a, b]) => {
          if (base === 60 && a === Math.floor(n / 100) && b === n % 100) return `Tu as découpé ${n} en centaines : c’est comme si 1 ${G} valait 100 ${P}. Or 1 ${G} = 60 ${P} : on divise par 60.`;
          if (base === 24 && a === Math.floor(n / 60) && b === n % 60) return "Pour passer des heures aux jours, on divise par 24, pas par 60.";
          if (a === r && b === qn) return `Tu as inversé : le quotient (${qn}) donne les ${G}, le reste (${r}) les ${P}.`;
          if (a * base + b === n) return `C’est égal, mais le reste doit être inférieur à ${base} : ${b} ${P} contient encore 1 ${G === "jours" ? "jour" : G}.`;
          if (a === qn) return `Le quotient est juste. Le reste vaut ${n} − ${qn} × ${base} = ${n} − ${qn * base}.`;
          return `Cherche combien de fois ${base} « rentre » dans ${n} : ${qn} × ${base} = ${qn * base} et ${qn + 1} × ${base} = ${(qn + 1) * base}.`;
        } };
    }
    function nouveau() {
      pb = genere(); premier = true; fini = false;
      q.textContent = pb.q.replace(/\? /g, "… ").replace(/\?/g, "…");
      zone.innerHTML = pb.champs.map(([, u], i) => `<input class="large" id="cv-${i}" inputmode="numeric" autocomplete="off"> ${u}`).join(" ") + ` <button class="btn pri" id="cv-ok">Vérifier</button>`;
      ins = pb.champs.map((_, i) => $("#cv-" + i));
      ins.forEach(x => surEntree(x, verifier)); $("#cv-ok").onclick = verifier;
      rappel(); retour(ret, "Grande unité → petite : × 60 (ou × 24). Petite → grande : division euclidienne.");
    }
    function verifier() {
      if (fini) return;
      const v = ins.map((x, i) => entier(x.value, i > 0));
      if (v.some(isNaN)) { retour(ret, "Écris des nombres entiers.", "ko"); return; }
      if (v.every((x, i) => x === pb.rep[i])) { fini = true; sc.juste(premier); retour(ret, "Bravo ! " + pb.exp + ".", "ok"); paquets(...pb.fig); return; }
      premier = false;
      retour(ret, (pb.diag(v) || "Ce n’est pas ça. Rappelle-toi : 1 h = 60 min, 1 min = 60 s, 1 jour = 24 h.") + revoir("s-conv", "Revoir la méthode"), "ko");
    }
    $("#cv-autre").onclick = nouveau;
    nouveau();
  })();

  /* ================= III. Écriture décimale : figure ================= */
  (function () {
    const svg = $("#fig-decim"), zone = $("#dc-btns");
    const choix = [[.1, "0,1 h"], [.25, "0,25 h"], [.4, "0,4 h"], [.5, "0,5 h"], [.75, "0,75 h"]];
    function montre(f) { uneHeure(svg, 400, 470, f, `${fr(f)} h = ${fr(f)} × 60 min = ${arr(f * 60)} min`); }
    choix.forEach(([f, l]) => { const b = document.createElement("button"); b.className = "btn"; b.textContent = l; b.onclick = () => montre(f); zone.appendChild(b); });
    montre(.5);
  })();

  /* ================= À toi : écriture décimale ================= */
  (function () {
    const svg = $("#fig-dj"), q = $("#dj-q"), zone = $("#dj-saisie"), ret = $("#dj-ret"), sc = compteur($("#dj-score"));
    let pb, premier, fini, ins = [];
    function genere() {
      if (Math.random() < .5) {
        const H = alea(0, 5), d = choisir([.1, .2, .3, .4, .5, .6, .7, .8, .9, .25, .75, .5, .5]), x = arr(H + d), mn = Math.round(d * 60);
        return { sens: "d2hm", q: `${fr(x)} h = … h … min`, champs: [["", "h"], ["", "min"]], rep: [H, mn], f: d,
          exp: `${fr(x)} h = ${H} h + ${fr(d)} × 60 min = ${H} h ${mn} min`,
          diag: ([a, b]) => b === Math.round(d * 100) || b === Math.round(d * 10) ? `Les minutes ne sont pas les chiffres après la virgule : ${fr(d)} h = ${fr(d)} × 60 min = ${mn} min. C’est le piège de Malo !` : b === mn && a !== H ? `Les minutes sont justes. Les heures entières, c’est la partie entière : ${H}.` : a === H ? `Les heures sont justes. Pour les minutes, multiplie la partie décimale par 60 : ${fr(d)} × 60.` : null };
      }
      const H = alea(0, 4), mn = choisir([6, 12, 18, 24, 30, 36, 42, 48, 54, 15, 45, 45, 30]), x = arr(H + mn / 60);
      const fracTxt = { 15: fH(1, 4), 30: fH(1, 2), 45: fH(3, 4) }[mn] || fH(mn / 6, 10);
      return { sens: "hm2d", q: `${H ? H + " h " : ""}${mn} min = … h`, champs: [["", "h"]], rep: [x], f: mn / 60,
        exp: `${mn} min = ${fracTxt} h = ${fr(mn / 60)} h, donc ${H ? H + " h " : ""}${mn} min = ${fr(x)} h`,
        diag: ([a]) => proche(a, H + mn / 100) ? `${mn} min, ce n’est pas ${fr(mn / 100)} h : une heure compte 60 min, pas 100. ${mn} min = ${fH(mn, 60)} h = ${fracTxt} h = ${fr(mn / 60)} h.` : proche(a, mn / 60) && H ? `${fr(mn / 60)} h, ce sont seulement les minutes : ajoute les ${H} h.` : null };
    }
    function nouveau() {
      pb = genere(); premier = true; fini = false;
      q.textContent = pb.q;
      zone.innerHTML = pb.champs.map(([, u], i) => `<input id="dj-${i}" inputmode="decimal" autocomplete="off"> ${u}`).join(" ") + ` <button class="btn pri" id="dj-ok">Vérifier</button>`;
      ins = pb.champs.map((_, i) => $("#dj-" + i));
      ins.forEach(x => surEntree(x, verifier)); $("#dj-ok").onclick = verifier;
      uneHeure(svg, 560, 560, 0, "Sur la règle : 0,1 h = 6 min");
      retour(ret, pb.sens === "d2hm" ? "Les heures entières, puis la partie décimale × 60 pour les minutes." : "Écris les minutes en fraction d’heure.");
    }
    function verifier() {
      if (fini) return;
      const v = pb.sens === "d2hm" ? ins.map((x, i) => entier(x.value, i > 0)) : [decimal(ins[0].value)];
      if (v.some(isNaN)) { retour(ret, pb.sens === "d2hm" ? "Écris des nombres entiers d’heures et de minutes." : "Écris un nombre décimal (avec une virgule).", "ko"); return; }
      if (v.every((x, i) => proche(x, pb.rep[i]))) { fini = true; sc.juste(premier); retour(ret, "Bravo ! " + pb.exp + ".", "ok"); uneHeure(svg, 560, 560, pb.f, `${fr(pb.f)} h = ${arr(pb.f * 60)} min`); return; }
      premier = false;
      retour(ret, (pb.diag(v) || "Ce n’est pas ça. Rappelle-toi : 0,1 h = 6 min ; 0,25 h = 15 min ; 0,5 h = 30 min ; 0,75 h = 45 min.") + revoir("s-decim", "Revoir la méthode"), "ko");
    }
    $("#dj-autre").onclick = nouveau;
    nouveau();
  })();

  /* ================= IV. Frises ================= */
  Diapo.surEtape("s-frise", k => {
    const f1 = vider($("#fig-frise1")), f2 = vider($("#fig-frise2"));
    frise(f1, 1100, 84, 8 * 60 + 30, 11 * 60 + 35,
      [{ t: 525, lab: "8 h 45" }, { t: 540, lab: "9 h", k: 2 }, { t: 600, lab: "10 h", k: 3 }, { t: 660, lab: "11 h", k: 3 }, { t: 680, lab: "11 h 20" }],
      [{ t1: 525, t2: 540, lab: "+15 min", k: 2 }, { t1: 540, t2: 600, lab: "+1 h", k: 3 }, { t1: 600, t2: 660, lab: "+1 h", k: 3 }, { t1: 660, t2: 680, lab: "+20 min", k: 4 }], k);
    if (k >= 5) frise(f2, 1100, 84, 17 * 60 + 30, 19 * 60 + 45,
      [{ t: 1060, lab: "17 h 40" }, { t: 1080, lab: "18 h", k: 6 }, { t: 1170, lab: "?", k: 7, lab2: "19 h 30", k2: 8, c: C.vert }],
      [{ t1: 1060, t2: 1080, lab: "+20 min", k: 6 }, { t1: 1080, t2: 1170, lab: "+1 h 30 min (il reste 1 h 50 − 20 min)", k: 7 }], k);
  });

  /* ================= À toi : calculer ================= */
  (function () {
    const svg = $("#fig-cj"), q = $("#cj-q"), zone = $("#cj-saisie"), ret = $("#cj-ret"), sc = compteur($("#cj-score"));
    let pb, premier, fini, ins = [];
    /* sauts de t1 à t2 en passant par les heures rondes */
    function sautsDe(t1, t2) {
      const s = [], r = Math.ceil(t1 / 60) * 60;
      if (r >= t2) return [{ t1, t2, lab: "+" + dur(t2 - t1) }];
      if (r > t1) s.push({ t1, t2: r, lab: "+" + dur(r - t1) });
      const h2 = Math.floor(t2 / 60) * 60;
      if (h2 > r) s.push({ t1: r, t2: h2, lab: "+" + dur(h2 - r), c: C.vert });
      if (t2 > h2) s.push({ t1: Math.max(h2, r), t2, lab: "+" + dur(t2 - Math.max(h2, r)) });
      return s;
    }
    function dessine(sol) {
      vider(svg);
      const p = pb.fr, a = p.a - 20, b = p.b + 20;
      const pts = [{ t: p.a, lab: p.labA }, { t: p.b, lab: sol ? p.labB : p.labB0, c: C.vert }];
      if (sol) p.sauts.forEach(s => { if (s.t2 !== p.b && s.t2 !== p.a) pts.push({ t: s.t2, lab: p.duree ? dur(s.t2 - p.a) : hor(s.t2), c: C.doux }); });
      frise(svg, 1180, 112, a, b, pts, sol ? p.sauts : [], 99, { haut: 60, fs: 18 });
    }
    function genere() {
      const t = choisir(["duree", "duree", "fin", "fin", "somme"]);
      if (t === "duree") {
        let h1, m1, h2, m2;
        do { h1 = alea(6, 16); m1 = alea(2, 11) * 5; h2 = h1 + alea(1, 4); m2 = alea(0, 9) * 5; } while (m2 >= m1);
        const A = h1 * 60 + m1, B = h2 * 60 + m2, D = B - A;
        return { q: `Un trajet commence à <b>${hor(A)}</b> et se termine à <b>${hor(B)}</b>. Combien de temps dure-t-il ?`, unites: ["h", "min"], rep: D, horaire: false,
          exp: `De ${hor(A)} à ${hor(B)} : ${sautsDe(A, B).map(s => s.lab.slice(1)).join(" + ")} = ${dur(D)}`,
          fr: { a: A, b: B, labA: hor(A), labB: hor(B), labB0: hor(B), sauts: sautsDe(A, B) },
          diag: (x, y) => x === h2 - h1 && y === m1 - m2 ? `Tu as calculé ${m1} − ${m2} : on ne soustrait pas les minutes « à l’envers ». On transforme 1 h en 60 min (${h2} h ${pad(m2)} = ${h2 - 1} h ${m2 + 60}), ou on passe par l’heure ronde.`
            : x === h2 - h1 - 1 && y === m2 + 100 - m1 ? "Tu as emprunté 100 min : une heure ne compte que 60 min. Avec la calculatrice en écriture décimale, on obtient ce piège !"
            : x === h2 - h1 && y === D % 60 ? `Une heure de trop : de ${hor(A)} à ${h1 + 1} h, il n’y a que ${60 - m1} min, pas une heure.`
            : null };
      }
      if (t === "fin") {
        const h1 = alea(7, 19), m1 = alea(2, 11) * 5, enMin = Math.random() < .6;
        let d; do { d = alea(14, 34) * 5; } while (d % 60 === 0 || (m1 + d % 60) < 60);
        const A = h1 * 60 + m1, B = A + d, dh = Math.floor(d / 60), dm = d % 60;
        const film = choisir(["Un film", "Un match", "Une randonnée", "Un concert"]);
        return { q: `${film} commence à <b>${hor(A)}</b> et dure <b>${enMin ? d + " min" : dur(d)}</b>. À quelle heure se termine-t-il ?`, unites: ["h", "min"], rep: B, horaire: true,
          exp: `${enMin ? d + " min = " + dur(d) + ". " : ""}${hor(A)} ${sautsDe(A, B).map(s => s.lab.replace("+", "+ ")).join(" ")} → ${hor(B)}`,
          fr: { a: A, b: B, labA: hor(A), labB: hor(B), labB0: "?", sauts: sautsDe(A, B) },
          diag: (x, y) => enMin && x * 60 + y === A + Math.floor(d / 100) * 60 + d % 100 ? `${d} min, ce n’est pas ${Math.floor(d / 100)} h ${d % 100} min : ${d} = ${dh} × 60 + ${dm}, donc ${d} min = ${dur(d)}.`
            : x === h1 + dh && y === m1 + dm - 60 ? "Tu as enlevé 60 min sans ajouter l’heure correspondante : 60 min = 1 h de plus."
            : x === h1 + dh && y === m1 + dm - 40 ? "Une heure compte 60 min, pas 100 : on retire 60 min et on ajoute 1 h."
            : null };
      }
      let a1, b1, a2, b2;
      do { a1 = alea(1, 4); b1 = alea(2, 11) * 5; a2 = alea(1, 3); b2 = alea(2, 11) * 5; } while (b1 + b2 < 60 || b1 + b2 === 60);
      const D1 = a1 * 60 + b1, D = D1 + a2 * 60 + b2;
      return { q: `Léa révise <b>${dur(D1)}</b> samedi et <b>${dur(a2 * 60 + b2)}</b> dimanche. Combien de temps a-t-elle révisé en tout ?`, unites: ["h", "min"], rep: D, horaire: false,
        exp: `${a1 + a2} h ${b1 + b2} min = ${a1 + a2} h + ${b1 + b2 - 60} min + 60 min = ${dur(D)}`,
        fr: { a: 0, b: D, labA: "0", labB: dur(D), labB0: "?", duree: true, sauts: [{ t1: 0, t2: D1, lab: "+" + dur(D1) }, { t1: D1, t2: D, lab: "+" + dur(D - D1), c: C.vert }] },
        diag: (x, y) => x === a1 + a2 + 1 && y === b1 + b2 - 100 ? "Une heure compte 60 min, pas 100 : on retire 60 min et on ajoute 1 h."
          : x === a1 + a2 && y === b1 + b2 - 60 ? "Tu as enlevé 60 min sans ajouter l’heure correspondante : 60 min = 1 h."
          : null };
    }
    function nouveau() {
      pb = genere(); premier = true; fini = false;
      q.innerHTML = pb.q;
      zone.innerHTML = `${pb.horaire ? "Il se termine à" : "Durée :"} <input id="cj-0" inputmode="numeric" autocomplete="off"> h <input id="cj-1" inputmode="numeric" autocomplete="off"> min <button class="btn pri" id="cj-ok">Vérifier</button>`;
      ins = [$("#cj-0"), $("#cj-1")]; ins.forEach(x => surEntree(x, verifier)); $("#cj-ok").onclick = verifier;
      dessine(false);
      retour(ret, "Fais une frise (heure ronde, puis d’heure en heure) ou pose le calcul en séparant heures et minutes.");
    }
    function verifier() {
      if (fini) return;
      const x = entier(ins[0].value, true), y = entier(ins[1].value, true);
      if (isNaN(x) || isNaN(y) || (ins[0].value.trim() === "" && ins[1].value.trim() === "")) { retour(ret, "Écris un nombre entier d’heures et de minutes.", "ko"); return; }
      const rh = Math.floor(pb.rep / 60), rm = pb.rep % 60;
      if (x === rh && y === rm) { fini = true; sc.juste(premier); retour(ret, "Bravo ! " + pb.exp + ".", "ok"); dessine(true); return; }
      premier = false;
      let h = pb.diag(x, y);
      if (!h && x * 60 + y === pb.rep && y >= 60) h = `C’est la bonne quantité, mais ${y} min ≥ 60 min : convertis-les (60 min = 1 h).`;
      retour(ret, (h || "Ce n’est pas ça. Trace une frise : un saut jusqu’à l’heure ronde, puis d’heure en heure, puis les minutes restantes.") + revoir(pb.horaire || pb.fr.duree ? "s-pose" : "s-frise", "Revoir la méthode"), "ko");
    }
    $("#cj-autre").onclick = nouveau;
    nouveau();
  })();

  Diapo.demarrer();
})();
