/* Cours interactif — Aires et volumes (6e) : quadrillages, cubes et activités */
(function () {
  const { S, T } = Diapo;
  const $ = s => document.querySelector(s);
  const C = { bleu: "#1f5fa8", vert: "#2e8b57", orange: "#d9822b", violet: "#6b5bb5", rouge: "#c4302b", jaune: "#d9a400", gris: "#8796aa", texte: "#1c2430", doux: "#5a6778" };
  const alea = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const choisir = t => t[Math.floor(Math.random() * t.length)];
  const melanger = t => { t = t.slice(); for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };
  const arr = x => Math.round(x * 1e9) / 1e9;
  const fr = x => { const s = String(arr(x)); const [e, d] = s.split("."); return e.replace(/\B(?=(\d{3})+(?!\d))/g, " ") + (d ? "," + d : ""); };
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
  const nombre = s => { s = String(s).trim().replace(/[\s ]/g, "").replace(",", "."); return /^\d+(\.\d+)?$/.test(s) ? parseFloat(s) : NaN; };
  const proche = (x, y) => Math.abs(x - y) < 1e-9 * Math.max(1, Math.abs(y));
  function reglage(id, v, min, max, f) {
    const out = document.getElementById(id), maj = () => { out.textContent = v; f(v); };
    document.getElementById(id + "-").onclick = () => { if (v > min) { v--; maj(); } };
    document.getElementById(id + "+").onclick = () => { if (v < max) { v++; maj(); } };
    maj();
  }
  const BLEU_F = "#cfe0f5", ORANGE_F = "#f6d7b5", VERT_F = "#cdebd9";

  /* ---------- quadrillage ---------- */
  function quadr(g, x0, y0, nx, ny, s, o = {}) {
    for (let i = 0; i <= nx; i++) S("line", { x1: x0 + i * s, x2: x0 + i * s, y1: y0, y2: y0 + ny * s, stroke: o.c || "#c9d3df", "stroke-width": 1 }, g);
    for (let j = 0; j <= ny; j++) S("line", { x1: x0, x2: x0 + nx * s, y1: y0 + j * s, y2: y0 + j * s, stroke: o.c || "#c9d3df", "stroke-width": 1 }, g);
  }
  /* cellules d'un ensemble ; contour = arêtes non partagées */
  const cle = (x, y) => x + "," + y;
  function cellules(g, cells, X, Y, s, o = {}) {
    cells.forEach(([x, y]) => S("rect", { x: X(x), y: Y(y + 1), width: s, height: s, fill: o.fill || BLEU_F }, g));
  }
  function aretes(cells) {
    const E = new Set(cells.map(([x, y]) => cle(x, y))), L = [];
    cells.forEach(([x, y]) => {
      if (!E.has(cle(x, y - 1))) L.push([x, y, x + 1, y]);
      if (!E.has(cle(x, y + 1))) L.push([x, y + 1, x + 1, y + 1]);
      if (!E.has(cle(x - 1, y))) L.push([x, y, x, y + 1]);
      if (!E.has(cle(x + 1, y))) L.push([x + 1, y, x + 1, y + 1]);
    });
    return L;
  }
  function contour(g, cells, X, Y, o = {}) {
    aretes(cells).forEach(([a, b, c, d]) => S("line", { x1: X(a), y1: Y(b), x2: X(c), y2: Y(d), stroke: o.c || C.bleu, "stroke-width": o.ep || 3, "stroke-linecap": "round" }, g));
  }
  const dansPoly = (px, py, P) => { let ins = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) ins = !ins; } return ins; };
  const cellsPoly = (P, nx, ny) => { const r = []; for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) if (dansPoly(x + .5, y + .5, P)) r.push([x, y]); return r; };

  /* ---------- cubes en perspective cavalière ---------- */
  function cube(g, X, Y, u, o = {}) {
    const k = .45 * u, h = .32 * u;
    S("path", { d: `M${X},${Y - u} L${X + k},${Y - u - h} L${X + u + k},${Y - u - h} L${X + u},${Y - u} Z`, fill: o.top || "#e6eef9", stroke: C.bleu, "stroke-width": 1.6, "stroke-linejoin": "round" }, g);
    S("path", { d: `M${X + u},${Y} L${X + u + k},${Y - h} L${X + u + k},${Y - u - h} L${X + u},${Y - u} Z`, fill: o.side || "#9dbde3", stroke: C.bleu, "stroke-width": 1.6, "stroke-linejoin": "round" }, g);
    S("rect", { x: X, y: Y - u, width: u, height: u, fill: o.face || "#c4d8f0", stroke: C.bleu, "stroke-width": 1.6 }, g);
  }
  /* liste [x,y,z] (x à droite, y en haut, z en profondeur) */
  function assemblage(g, L, ox, oy, u, coul) {
    L.slice().sort((a, b) => b[2] - a[2] || a[0] - b[0] || a[1] - b[1]).forEach(c => cube(g, ox + (c[0] + .45 * c[2]) * u, oy - (c[1] + .32 * c[2]) * u - (c[3] || 0), u, coul ? coul(c) : {}));
  }
  /* vue : cellules [col, ligne] sur un quadrillage w × h */
  function vue(g, x0, y0, w, h, s, cells, o = {}) {
    quadr(g, x0, y0, w, h, s);
    cells.forEach(([c, r]) => S("rect", { x: x0 + c * s, y: y0 + (h - 1 - r) * s, width: s, height: s, fill: o.fill || BLEU_F, stroke: o.bord || C.bleu, "stroke-width": 2.5 }, g));
  }

  /* ================= Titre : 1 m² ================= */
  (function () {
    const g = $("#fig-titre"), x0 = 50, y0 = 30, s = 36;
    S("rect", { x: x0, y: y0, width: 10 * s, height: 10 * s, fill: "#ffffff22", stroke: "#fff", "stroke-width": 3 }, g);
    quadr(g, x0, y0, 10, 10, s, { c: "#ffffff55" });
    S("rect", { x: x0, y: y0, width: s, height: s, fill: "#ffd65c" }, g);
    for (let i = 1; i < 10; i++) { S("line", { x1: x0 + i * s / 10, x2: x0 + i * s / 10, y1: y0, y2: y0 + s, stroke: "#a07d10", "stroke-width": .5 }, g); S("line", { y1: y0 + i * s / 10, y2: y0 + i * s / 10, x1: x0, x2: x0 + s, stroke: "#a07d10", "stroke-width": .5 }, g); }
    T(g, x0 + 5 * s, y0 + 10 * s + 26, "1 m", { class: "lab gras", fill: "#fff", style: "font-size:24px" });
    T(g, x0 + 5 * s, y0 + 10 * s + 62, "1 m² = 100 cm² ?", { class: "lab gras", fill: "#ffd65c", style: "font-size:30px" });
  })();

  /* ================= I. Figures A, B, C ================= */
  (function () {
    const svg = $("#fig-abc"), s = 26, x0 = 14, y0 = 10, ny = 6;
    const X = x => x0 + x * s, Y = y => y0 + (ny - y) * s;
    const P = { A: [[1, 1], [5, 1], [5, 4], [1, 4]], B: [[7, 1], [13, 1], [13, 3], [7, 3]], C: [[15, 1], [21, 1], [21, 2], [18, 2], [18, 5], [15, 5]] };
    const lab = { A: [3, 5], B: [10, 5], C: [16.5, 5.5] }, per = { A: 14, B: 16, C: 20 };
    let num = false, cont = false;
    function dessin() {
      vider(svg); quadr(svg, x0, y0, 22, ny, s);
      Object.keys(P).forEach(n => {
        const cells = cellsPoly(P[n], 22, ny);
        cellules(svg, cells, X, Y, s);
        S("polygon", { points: P[n].map(([x, y]) => X(x) + "," + Y(y)).join(" "), fill: "none", stroke: cont ? C.orange : C.bleu, "stroke-width": cont ? 4 : 2.5 }, svg);
        if (num) cells.slice().sort((a, b) => b[1] - a[1] || a[0] - b[0]).forEach(([x, y], i) => T(svg, X(x) + s / 2, Y(y) - s / 2, String(i + 1), { class: "lab", style: "font-size:12px", fill: C.bleu }));
        T(svg, X(lab[n][0]), Y(lab[n][1]) + (n === "C" ? 0 : 0), n, { class: "lab gras", style: "font-size:17px;font-style:italic" });
        if (cont) T(svg, X(P[n][0][0]) + (n === "C" ? 3 : 2) * s, Y(0) - 13, `périmètre : ${per[n]}`, { class: "lab gras", fill: C.orange, style: "font-size:13px" });
      });
    }
    $("#abc-compter").onclick = () => { num = !num; dessin(); };
    $("#abc-contour").onclick = () => { cont = !cont; dessin(); };
    dessin();
  })();

  /* ================= I. Découper et recoller ================= */
  (function () {
    const svg = $("#fig-rc"), s = 50, x0 = 50, y0 = 40, ny = 6;
    const X = x => x0 + x * s, Y = y => y0 + (ny - y) * s;
    const pts = a => a.map(([x, y]) => X(x) + "," + Y(y)).join(" ");
    quadr(svg, x0, y0, 10, ny, s);
    S("polygon", { points: pts([[2, 1], [6, 1], [8, 5], [2, 5]]), fill: BLEU_F, stroke: C.bleu, "stroke-width": 3 }, svg);
    const tri = S("g", { class: "anim" }, svg);
    S("polygon", { points: pts([[0, 1], [2, 1], [2, 5]]), fill: ORANGE_F, stroke: C.orange, "stroke-width": 3 }, tri);
    S("line", { x1: X(2), y1: Y(1), x2: X(2), y2: Y(5), stroke: C.rouge, "stroke-width": 2.5, "stroke-dasharray": "8 6" }, svg);
    const info = S("g", {}, svg);
    function texte(fait) {
      vider(info);
      T(info, 300, 400, fait ? "Rectangle de 6 carreaux sur 4 : 6 × 4 = 24 carreaux" : "Parallélogramme : combien de carreaux ?", { class: "lab gras", style: "font-size:21px", fill: fait ? C.vert : C.texte });
      if (fait) T(info, 300, 440, "Même aire que le parallélogramme : on n’a rien ajouté ni enlevé.", { class: "lab", style: "font-size:17px" });
    }
    texte(false);
    $("#rc-go").onclick = () => { tri.style.transform = `translate(${6 * s}px,0px)`; texte(true); retour($("#rc-ret"), "Oui ! Le triangle découpé à gauche se recolle à droite : on obtient un rectangle de 6 sur 4. Les deux figures ont la même aire, 24 carreaux. Leurs périmètres, eux, sont différents.", "ok"); };
    $("#rc-retour").onclick = () => { tri.style.transform = ""; texte(false); retour($("#rc-ret"), "Découpe le triangle orange et fais-le glisser de l’autre côté."); };
  })();

  /* ================= À toi : aire et périmètre ================= */
  (function () {
    const svg = $("#fig-aj"), q = $("#aj-q"), ret = $("#aj-ret"), ia = $("#aj-a"), ip = $("#aj-p"), sc = compteur($("#aj-score"));
    const N = 8, s = 56, x0 = 56, y0 = 56, X = x => x0 + x * s, Y = y => y0 + (N - y) * s;
    let cells, A, P, premier, fini;
    function sansTrou(E) {
      const vu = new Set(), pile = [[-1, -1]];
      while (pile.length) { const [x, y] = pile.pop(), k = cle(x, y); if (vu.has(k) || E.has(k) || x < -1 || y < -1 || x > N || y > N) continue; vu.add(k); pile.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
      return (N + 2) * (N + 2) - vu.size === E.size;
    }
    function genere() {
      for (;;) {
        const n = alea(6, 14), E = new Set([cle(3, 3)]), L = [[3, 3]];
        while (L.length < n) { const [x, y] = choisir(L), [dx, dy] = choisir([[1, 0], [-1, 0], [0, 1], [0, -1]]), nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= N || ny >= N || E.has(cle(nx, ny))) continue; E.add(cle(nx, ny)); L.push([nx, ny]); }
        if (sansTrou(E)) return L;
      }
    }
    function dessin(sol) {
      vider(svg); quadr(svg, x0, y0, N, N, s);
      cellules(svg, cells, X, Y, s);
      contour(svg, cells, X, Y, { c: sol ? C.orange : C.bleu, ep: sol ? 5 : 3 });
      if (sol) cells.slice().sort((a, b) => b[1] - a[1] || a[0] - b[0]).forEach(([x, y], i) => T(svg, X(x) + s / 2, Y(y) - s / 2, String(i + 1), { class: "lab gras", fill: C.bleu, style: "font-size:18px" }));
    }
    function nouveau() {
      cells = genere(); A = cells.length; P = aretes(cells).length; premier = true; fini = false;
      ia.value = ip.value = ""; dessin(false);
      q.innerHTML = "L’unité d’aire est le carreau, l’unité de longueur est le côté d’un carreau. Donne l’<b>aire</b> et le <b>périmètre</b> de la figure.";
      retour(ret, "Aire : je compte les carreaux à l’intérieur. Périmètre : je compte les côtés de carreau sur le contour.");
    }
    function verifier() {
      if (fini) return;
      const a = nombre(ia.value), p = nombre(ip.value);
      if (isNaN(a) || isNaN(p)) { retour(ret, "Remplis les deux cases avec des nombres entiers.", "ko"); return; }
      if (a === A && p === P) { fini = true; sc.juste(premier); dessin(true); retour(ret, `Bravo ! Aire : ${A} carreaux ; périmètre : ${P} côtés de carreau.`, "ok"); return; }
      premier = false; let h;
      if (a === P && p === A) h = "Tu as inversé : l’aire compte les carreaux (l’intérieur), le périmètre compte les côtés sur le contour (le tour).";
      else if (a === A) h = `L’aire est juste. Pour le périmètre, fais le tour de la figure en comptant chaque côté de carreau, sans en oublier dans les « creux ».`;
      else if (p === P) h = "Le périmètre est juste. Pour l’aire, compte les carreaux un par un (tu peux les numéroter).";
      else h = "Aire : je compte les carreaux. Périmètre : je fais le tour en comptant les côtés de carreau.";
      retour(ret, h + revoir("s-aire", "Revoir les exemples"), "ko");
    }
    $("#aj-ok").onclick = verifier; surEntree(ia, verifier); surEntree(ip, verifier); $("#aj-autre").onclick = nouveau;
    nouveau();
  })();

  /* ================= II. 1 dm² = 100 cm² ================= */
  (function () {
    const svg = $("#fig-dm"), s = 38, x0 = 25, y0 = 12; let n = 0;
    function dessin() {
      vider(svg);
      S("rect", { x: x0, y: y0, width: 10 * s, height: 10 * s, fill: "#fff" }, svg);
      for (let r = 0; r < n; r++) S("rect", { x: x0, y: y0 + r * s, width: 10 * s, height: s, fill: r % 2 ? "#b9d1ef" : BLEU_F }, svg);
      S("rect", { x: x0, y: y0, width: s, height: s, fill: C.orange, opacity: .7 }, svg);
      quadr(svg, x0, y0, 10, 10, s, { c: "#7fa3cf" });
      S("rect", { x: x0, y: y0, width: 10 * s, height: 10 * s, fill: "none", stroke: C.bleu, "stroke-width": 3.5 }, svg);
      T(svg, x0 + 5 * s, y0 + 10 * s + 18, "1 dm = 10 cm", { class: "lab gras", style: "font-size:17px" });
      T(svg, x0 + s * 2.6, y0 + s / 2, "← 1 cm²", { class: "lab gras", fill: "#9a4f0a", style: "font-size:15px" });
      T(svg, x0 + 5 * s, y0 + 10 * s + 46, n ? `${n} rangée${n > 1 ? "s" : ""} de 10 : ${n * 10} cm²${n === 10 ? " = 1 dm²" : ""}` : "Combien de carrés de 1 cm dans 1 dm² ?", { class: "lab gras", fill: n === 10 ? C.vert : C.bleu, style: "font-size:19px" });
    }
    $("#dm-ligne").onclick = () => { if (n < 10) n++; dessin(); };
    $("#dm-tout").onclick = () => { n = 10; dessin(); };
    $("#dm-vide").onclick = () => { n = 0; dessin(); };
    dessin();
  })();

  /* ---------- échelle des unités d'aire ---------- */
  const U = ["m²", "dm²", "cm²", "mm²"];
  function echelle(svg, W, i, j) {
    vider(svg);
    const n = U.length, pas = (W - 160) / (n - 1), X = k => 80 + k * pas, y = 80;
    for (let k = 0; k < n - 1; k++) {
      const actif = i != null && Math.min(i, j) <= k && k < Math.max(i, j);
      S("path", { d: `M${X(k) + 50},${y - 30} Q${X(k) + pas / 2},${y - 70} ${X(k + 1) - 50},${y - 30}`, fill: "none", stroke: actif && j > i ? C.orange : C.gris, "stroke-width": actif && j > i ? 3.5 : 2 }, svg);
      S("path", { d: `M${X(k + 1) - 50},${y - 30} l-10,-9 l-2,12 z`, fill: actif && j > i ? C.orange : C.gris }, svg);
      T(svg, X(k) + pas / 2, y - 62, "× 100", { class: "lab gras", fill: actif && j > i ? "#9a4f0a" : C.doux, style: "font-size:17px" });
      S("path", { d: `M${X(k + 1) - 50},${y + 30} Q${X(k) + pas / 2},${y + 70} ${X(k) + 50},${y + 30}`, fill: "none", stroke: actif && j < i ? C.violet : C.gris, "stroke-width": actif && j < i ? 3.5 : 2 }, svg);
      S("path", { d: `M${X(k) + 50},${y + 30} l10,9 l2,-12 z`, fill: actif && j < i ? C.violet : C.gris }, svg);
      T(svg, X(k) + pas / 2, y + 62, "÷ 100", { class: "lab gras", fill: actif && j < i ? C.violet : C.doux, style: "font-size:17px" });
    }
    U.forEach((u, k) => {
      const on = k === i || k === j;
      S("rect", { x: X(k) - 48, y: y - 26, width: 96, height: 52, rx: 10, fill: on ? (k === i ? "#fff1c2" : VERT_F) : "#fff", stroke: on ? C.texte : C.gris, "stroke-width": on ? 3 : 2 }, svg);
      T(svg, X(k), y, u, { class: "lab gras", style: "font-size:24px" });
    });
  }
  echelle($("#fig-echelle"), 1180, null, null);

  /* ================= À toi : convertir une aire ================= */
  (function () {
    const svg = $("#fig-cv"), q = $("#cv-q"), ret = $("#cv-ret"), inp = $("#cv-in"), sc = compteur($("#cv-score"));
    let pb, premier, fini;
    function genere() {
      let i, j; do { i = alea(0, 3); j = alea(0, 3); } while (i === j || Math.abs(i - j) > 2);
      const d = j - i, f = Math.pow(100, d);
      let v;
      if (d > 0) v = choisir([alea(2, 99), alea(11, 99) / 10, alea(101, 999) / 100, alea(2, 9)]);
      else v = d === -2 ? choisir([alea(2, 99) * 100, alea(101, 9999), alea(11, 999) * 10]) : choisir([alea(2, 999), alea(101, 9999), alea(11, 99) * 10, alea(5, 99) / 10]);
      return { i, j, d, v, rep: arr(v * f) };
    }
    function nouveau() {
      pb = genere(); premier = true; fini = false; inp.value = "";
      q.textContent = `${fr(pb.v)} ${U[pb.i]} = … ${U[pb.j]}`;
      $("#cv-g").textContent = `${fr(pb.v)} ${U[pb.i]}`; $("#cv-u").textContent = U[pb.j];
      vider(svg); echelleV(pb.i, pb.j);
      retour(ret, "L’unité d’arrivée est-elle plus petite (× 100) ou plus grande (÷ 100) ? Combien de « marches » ?");
    }
    function echelleV(i, j) {
      U.forEach((u, k) => {
        const y = 80 + k * 130, on = k === i || k === j;
        S("rect", { x: 200, y: y - 32, width: 160, height: 64, rx: 12, fill: on ? (k === i ? "#fff1c2" : VERT_F) : "#fff", stroke: on ? C.texte : C.gris, "stroke-width": on ? 3 : 2 }, svg);
        T(svg, 280, y, u, { class: "lab gras", style: "font-size:28px" });
        if (k < 3) {
          T(svg, 440, y + 65, "× 100 ↓", { class: "lab gras", fill: "#9a4f0a", style: "font-size:20px" });
          T(svg, 120, y + 65, "÷ 100 ↑", { class: "lab gras", fill: C.violet, style: "font-size:20px" });
        }
      });
      T(svg, 280, 548, "du plus grand au plus petit", { class: "lab", fill: C.doux, style: "font-size:15px" });
    }
    function verifier() {
      if (fini) return;
      const r = nombre(inp.value);
      if (isNaN(r)) { retour(ret, "Écris un nombre (avec une virgule si besoin).", "ko"); return; }
      const { i, j, d, v, rep } = pb, k = Math.abs(d), op = d > 0 ? "× 100" : "÷ 100";
      const exp = `${U[i]} → ${U[j]} : ${k === 1 ? op : op + " " + op}, donc ${fr(v)} ${U[i]} = ${fr(rep)} ${U[j]}`;
      if (proche(r, rep)) { fini = true; sc.juste(premier); retour(ret, "Bravo ! " + exp + ".", "ok"); return; }
      premier = false; let h;
      if (k === 2 && proche(r, arr(v * Math.pow(100, Math.sign(d))))) h = `Il y a deux « marches » entre ${U[i]} et ${U[j]} : ${op} puis encore ${op}, soit ${d > 0 ? "× 10 000" : "÷ 10 000"}.`;
      else if (proche(r, arr(v * Math.pow(10, d)))) h = "Tu as utilisé 10 comme pour les longueurs. Pour les aires, d’une unité à la suivante, c’est 100 (10 rangées de 10).";
      else if (proche(r, arr(v / Math.pow(100, d)))) h = `Tu t’es trompé de sens : ${U[j]} est une unité plus ${d > 0 ? "petite" : "grande"}, donc la mesure devient plus ${d > 0 ? "grande" : "petite"}.`;
      else if (k === 2 && proche(r, arr(v * Math.pow(10, Math.sign(d) * 3)))) h = `Deux marches : ${op} ${op} = ${d > 0 ? "× 10 000" : "÷ 10 000"}, pas ${d > 0 ? "× 1 000" : "÷ 1 000"}.`;
      else h = `Regarde l’échelle : ${k === 1 ? "une marche" : "deux marches"}, et ${d > 0 ? "vers une unité plus petite (× 100)" : "vers une unité plus grande (÷ 100)"}. Attention au placement de la virgule.`;
      retour(ret, h + revoir("s-conv", "Revoir la méthode"), "ko");
    }
    $("#cv-ok").onclick = verifier; surEntree(inp, verifier); $("#cv-autre").onclick = nouveau;
    nouveau();
  })();

  /* ================= III. Rectangle manipulable ================= */
  (function () {
    const svg = $("#fig-rect"); let L = 5, l = 3;
    function dessin() {
      vider(svg);
      const s = Math.min(400 / L, 290 / l, 60), w = L * s, h = l * s, x0 = (470 - w) / 2 + 10, y0 = 30 + (290 - h) / 2;
      for (let r = 0; r < l; r++) S("rect", { x: x0, y: y0 + r * s, width: w, height: s, fill: r % 2 ? "#b9d1ef" : BLEU_F }, svg);
      quadr(svg, x0, y0, L, l, s, { c: "#7fa3cf" });
      S("rect", { x: x0, y: y0, width: w, height: h, fill: "none", stroke: C.bleu, "stroke-width": 3.5 }, svg);
      T(svg, x0 + w / 2, y0 + h + 20, `${L} cm`, { class: "lab gras", style: "font-size:18px" });
      T(svg, x0 - 26, y0 + h / 2, `${l} cm`, { class: "lab gras", style: "font-size:18px" });
      const carre = L === l;
      T(svg, 235, 375, carre ? `Carré : 𝒜 = ${L} × ${L} = ${L * L} cm²` : `${l} rangée${l > 1 ? "s" : ""} de ${L} carreaux : 𝒜 = ${L} × ${l} = ${L * l} cm²`, { class: "lab gras", fill: C.bleu, style: "font-size:20px" });
      T(svg, 235, 408, "Un carreau = 1 cm²", { class: "lab", fill: C.doux, style: "font-size:16px" });
    }
    reglage("rL", L, 1, 10, v => { L = v; dessin(); });
    reglage("rl", l, 1, 8, v => { l = v; dessin(); });
  })();

  /* ================= III. Figure composée ================= */
  (function () {
    const svg = $("#fig-cp"), s = 52, x0 = 50, y0 = 60, X = x => x0 + x * s, Y = y => y0 + (6 - y) * s;
    const pts = a => a.map(([x, y]) => X(x) + "," + Y(y)).join(" ");
    const forme = [[0, 0], [8, 0], [8, 3], [3, 3], [3, 6], [0, 6]];
    let mode = 0, kk = 0;
    const textes = {
      1: "Découpage 1 : bas 8 × 3 = 24 cm² ; haut 3 × 3 = 9 cm².<br><b>24 + 9 = 33 cm²</b>",
      2: "Découpage 2 : gauche 3 × 6 = 18 cm² ; droite (8 − 3) × 3 = 5 × 3 = 15 cm².<br><b>18 + 15 = 33 cm²</b>",
      3: "Par différence : grand rectangle 8 × 6 = 48 cm², moins le coin vide 5 × 3 = 15 cm².<br><b>48 − 15 = 33 cm²</b>"
    };
    function piece(a, coul, lab, pos) { S("polygon", { points: pts(a), fill: coul, stroke: "none" }, svg); if (lab) T(svg, X(pos[0]), Y(pos[1]), lab, { class: "lab gras", style: "font-size:19px" }); }
    function dessin() {
      vider(svg);
      const m = mode || (kk >= 1 ? 1 : 0), aff = mode || kk >= 2;
      if (m === 0) piece(forme, BLEU_F);
      if (m === 1) { piece([[0, 0], [8, 0], [8, 3], [0, 3]], ORANGE_F, aff && "24 cm²", [4, 1.5]); piece([[0, 3], [3, 3], [3, 6], [0, 6]], VERT_F, aff && "9 cm²", [1.5, 4.5]); }
      if (m === 2) { piece([[0, 0], [3, 0], [3, 6], [0, 6]], VERT_F, "18 cm²", [1.5, 3]); piece([[3, 0], [8, 0], [8, 3], [3, 3]], ORANGE_F, "15 cm²", [5.5, 1.5]); }
      if (m === 3) {
        S("polygon", { points: pts([[0, 0], [8, 0], [8, 6], [0, 6]]), fill: ORANGE_F, opacity: .55 }, svg);
        S("polygon", { points: pts([[3, 3], [8, 3], [8, 6], [3, 6]]), fill: "#fff", stroke: C.rouge, "stroke-width": 2.5, "stroke-dasharray": "7 5" }, svg);
        T(svg, X(5.5), Y(4.5), "− 15 cm²", { class: "lab gras", fill: C.rouge, style: "font-size:19px" });
        T(svg, X(4), Y(1.5), "48 cm²", { class: "lab gras", style: "font-size:19px" });
        T(svg, X(5.5), Y(6) - 14, "5 cm", { class: "lab", fill: C.rouge, style: "font-size:16px" });
      }
      S("polygon", { points: pts(forme), fill: "none", stroke: C.bleu, "stroke-width": 3.5 }, svg);
      if (m === 1) S("line", { x1: X(0), y1: Y(3), x2: X(3), y2: Y(3), stroke: C.rouge, "stroke-width": 3, "stroke-dasharray": "8 6" }, svg);
      if (m === 2) S("line", { x1: X(3), y1: Y(0), x2: X(3), y2: Y(3), stroke: C.rouge, "stroke-width": 3, "stroke-dasharray": "8 6" }, svg);
      T(svg, X(4), Y(0) + 22, "8 cm", { class: "lab gras", style: "font-size:18px" });
      T(svg, X(0) - 30, Y(3), "6 cm", { class: "lab gras", style: "font-size:18px" });
      T(svg, X(1.5), Y(6) - 18, "3 cm", { class: "lab gras", style: "font-size:18px" });
      T(svg, X(8) + 30, Y(1.5), "3 cm", { class: "lab gras", style: "font-size:18px" });
      if (mode) retour($("#cp-calc"), textes[mode], "ok");
    }
    document.querySelectorAll("#s-compose [data-dec]").forEach(b => b.onclick = () => { mode = +b.dataset.dec; dessin(); });
    Diapo.surEtape("s-compose", k => { kk = k; if (k < 5) { mode = 0; retour($("#cp-calc"), "Choisis un découpage."); } dessin(); });
    dessin();
  })();

  /* ================= À toi : calculer une aire ================= */
  (function () {
    const svg = $("#fig-rj"), q = $("#rj-q"), ret = $("#rj-ret"), inp = $("#rj-in"), sc = compteur($("#rj-score"));
    let pb, premier, fini;
    function rect(L, l, labL, labl, o = {}) {
      vider(svg);
      const s = Math.min(420 / L, 380 / l), w = L * s, h = l * s, x0 = (560 - w) / 2, y0 = (520 - h) / 2;
      S("rect", { x: x0, y: y0, width: w, height: h, fill: BLEU_F, stroke: C.bleu, "stroke-width": 3.5 }, svg);
      T(svg, x0 + w / 2, y0 + h + 24, labL, { class: "lab gras", style: "font-size:20px" });
      T(svg, x0 - 12, y0 + h / 2, labl, { class: "lab gras", style: "font-size:20px", "text-anchor": "end" });
      if (o.carre) { [[x0 + w / 2, y0], [x0 + w / 2, y0 + h], [x0, y0 + h / 2], [x0 + w, y0 + h / 2]].forEach(([x, y], i) => S("line", { x1: x - (i < 2 ? 0 : 7), x2: x + (i < 2 ? 0 : 7), y1: y - (i < 2 ? 7 : 0), y2: y + (i < 2 ? 7 : 0), stroke: C.texte, "stroke-width": 2.5 }, svg)); }
    }
    function forme(W, H, nw, nh) {
      vider(svg);
      const s = Math.min(440 / W, 420 / H), x0 = (560 - W * s) / 2 + 10, y0 = (520 - H * s) / 2, X = x => x0 + x * s, Y = y => y0 + (H - y) * s;
      S("polygon", { points: [[0, 0], [W, 0], [W, H - nh], [W - nw, H - nh], [W - nw, H], [0, H]].map(([x, y]) => X(x) + "," + Y(y)).join(" "), fill: BLEU_F, stroke: C.bleu, "stroke-width": 3.5 }, svg);
      T(svg, X(W / 2), Y(0) + 24, `${W} cm`, { class: "lab gras", style: "font-size:20px" });
      T(svg, X(0) - 34, Y(H / 2), `${H} cm`, { class: "lab gras", style: "font-size:20px" });
      T(svg, X((W - nw) / 2), Y(H) - 18, `${W - nw} cm`, { class: "lab gras", style: "font-size:20px" });
      T(svg, X(W) + 34, Y((H - nh) / 2), `${H - nh} cm`, { class: "lab gras", style: "font-size:20px" });
    }
    function genere() {
      const t = choisir(["rect", "rect", "carre", "dec", "mixte", "compose", "compose"]);
      if (t === "rect") { let L, l; do { L = alea(3, 12); l = alea(2, 9); } while (L <= l); const u = choisir(["cm", "m", "mm"]); return { q: `Calcule l’aire d’un rectangle de longueur <b>${L} ${u}</b> et de largeur <b>${l} ${u}</b>.`, u: u + "²", rep: L * l, fig: () => rect(L, l, `${L} ${u}`, `${l} ${u}`), exp: `𝒜 = L × ℓ = ${L} × ${l} = ${L * l} ${u}²`, diag: r => r === 2 * (L + l) ? `${r} ${u}, c’est le <b>périmètre</b> (le tour). L’aire, c’est L × ℓ.` : r === L + l ? "On ne fait pas L + ℓ : l’aire du rectangle, c’est L × ℓ." : null }; }
      if (t === "carre") { const c = alea(2, 12), u = choisir(["cm", "m", "dm"]); return { q: `Calcule l’aire d’un carré de côté <b>${c} ${u}</b>.`, u: u + "²", rep: c * c, fig: () => rect(1, 1, `${c} ${u}`, `${c} ${u}`, { carre: true }), exp: `𝒜 = c × c = ${c} × ${c} = ${c * c} ${u}²`, diag: r => r === 4 * c ? `${4 * c} ${u}, c’est le <b>périmètre</b> du carré (4 côtés). L’aire, c’est c × c.` : r === 2 * c ? `c × 2 n’est pas c × c : l’aire vaut ${c} × ${c}.` : null }; }
      if (t === "dec") { const L = alea(31, 79) / 10, l = alea(11, 29) / 10, u = choisir(["dm", "cm", "m"]), A = arr(L * l); return { q: `Calcule l’aire d’un rectangle de <b>${fr(L)} ${u}</b> sur <b>${fr(l)} ${u}</b>.`, u: u + "²", rep: A, fig: () => rect(L, l, `${fr(L)} ${u}`, `${fr(l)} ${u}`), exp: `𝒜 = ${fr(L)} × ${fr(l)} = ${fr(A)} ${u}²`, diag: r => proche(r, arr(2 * (L + l))) ? "C’est le périmètre. L’aire, c’est L × ℓ." : proche(r, A * 10) || proche(r, A * 100) || proche(r, A / 10) ? "Les chiffres sont bons, mais la virgule est mal placée : il y a 2 chiffres après la virgule dans le produit (1 + 1)." : null }; }
      if (t === "mixte") { const L = alea(2, 5), l = alea(2, 9) * 10 + choisir([0, 5]); return { q: `Calcule, en cm², l’aire d’un rectangle de longueur <b>${L} m</b> et de largeur <b>${l} cm</b>.`, u: "cm²", rep: L * 100 * l, fig: () => rect(L * 100, l, `${L} m`, `${l} cm`), exp: `Même unité d’abord : ${L} m = ${L * 100} cm. 𝒜 = ${L * 100} × ${l} = ${fr(L * 100 * l)} cm²`, diag: r => r === L * l ? `Les longueurs doivent être dans la même unité : ${L} m = ${L * 100} cm.` : r === L * 10 * l ? `1 m = 100 cm, pas 10 cm : ${L} m = ${L * 100} cm.` : null }; }
      let W, H, nw, nh; W = alea(6, 10); H = alea(5, 8); nw = alea(2, W - 2); nh = alea(2, H - 2);
      const A = W * H - nw * nh;
      return { q: "Calcule l’aire de cette figure (tous ses angles sont droits).", u: "cm²", rep: A, fig: () => forme(W, H, nw, nh),
        exp: `Par exemple : bas ${W} × ${H - nh} = ${W * (H - nh)} cm² et haut ${W - nw} × ${nh} = ${(W - nw) * nh} cm² ; ${W * (H - nh)} + ${(W - nw) * nh} = ${A} cm² (ou ${W} × ${H} − ${nw} × ${nh} = ${A})`,
        diag: r => r === W * H ? `${W} × ${H}, c’est le grand rectangle entier : il faut enlever le coin vide (${W} − ${W - nw} = ${nw} cm sur ${H} − ${H - nh} = ${nh} cm).` : r === W * (H - nh) + (W - nw) * H ? "Tu as compté deux fois une partie : découpe la figure en deux rectangles qui ne se chevauchent pas." : r === W * (H - nh) || r === (W - nw) * nh || r === (W - nw) * H ? "Tu n’as calculé qu’un morceau : n’oublie pas d’ajouter l’autre rectangle." : null };
    }
    function nouveau() { pb = genere(); premier = true; fini = false; inp.value = ""; q.innerHTML = pb.q; $("#rj-u").textContent = pb.u; pb.fig(); retour(ret, "Rectangle : L × ℓ. Carré : c × c. Figure composée : je la découpe en rectangles."); }
    function verifier() {
      if (fini) return;
      const r = nombre(inp.value);
      if (isNaN(r)) { retour(ret, "Écris un nombre.", "ko"); return; }
      if (proche(r, pb.rep)) { fini = true; sc.juste(premier); retour(ret, "Bravo ! " + pb.exp + ".", "ok"); return; }
      premier = false;
      retour(ret, (pb.diag(r) || "Ce n’est pas ça. Vérifie la formule et ton calcul.") + revoir("s-formules", "Revoir les formules"), "ko");
    }
    $("#rj-ok").onclick = verifier; surEntree(inp, verifier); $("#rj-autre").onclick = nouveau;
    nouveau();
  })();

  /* ---------- vues d'un assemblage donné par hauteurs h[x][z] ---------- */
  function vuesDe(h) {
    const NX = h.length, NZ = h[0].length, V = {}, maxH = Math.max(...h.flat(), 1);
    V.face = { w: NX, hh: maxH, c: [] }; V.dessus = { w: NX, hh: NZ, c: [] }; V.gauche = { w: NZ, hh: maxH, c: [] }; V.droite = { w: NZ, hh: maxH, c: [] }; V.arriere = { w: NX, hh: maxH, c: [] };
    for (let x = 0; x < NX; x++) { const m = Math.max(...h[x]); for (let y = 0; y < m; y++) { V.face.c.push([x, y]); V.arriere.c.push([NX - 1 - x, y]); } }
    for (let x = 0; x < NX; x++) for (let z = 0; z < NZ; z++) if (h[x][z]) V.dessus.c.push([x, z]);
    for (let z = 0; z < NZ; z++) { let m = 0; for (let x = 0; x < NX; x++) m = Math.max(m, h[x][z]); for (let y = 0; y < m; y++) { V.gauche.c.push([NZ - 1 - z, y]); V.droite.c.push([z, y]); } }
    V.dessusInv = { w: NX, hh: NZ, c: V.dessus.c.map(([x, z]) => [x, NZ - 1 - z]) };
    V.avant = { w: NX, hh: maxH, c: [] }; for (let x = 0; x < NX; x++) for (let y = 0; y < h[x][0]; y++) V.avant.c.push([x, y]);
    return V;
  }
  const sig = v => v.c.map(c => c.join(":")).sort().join("|");
  const versListe = h => { const L = []; h.forEach((col, x) => col.forEach((n, z) => { for (let y = 0; y < n; y++) L.push([x, y, z]); })); return L; };

  /* ================= IV. Exemple de la fiche ================= */
  (function () {
    const svg = $("#fig-vues");
    const base = [[0, 0, 1], [1, 0, 1], [0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0]];
    let rot = 0, kk = 0;
    function tourne(L, r) { let M = L.map(c => c.slice()); for (let i = 0; i < r; i++) { const NX = Math.max(...M.map(c => c[0])) + 1; M = M.map(([x, y, z]) => [z, y, NX - 1 - x]); } return M; }
    function dessin() {
      vider(svg);
      const g = S("g", {}, svg);
      assemblage(g, tourne(base, rot), 60, 230, 62);
      if (rot === 0) { T(svg, 150, 268, "face", { class: "lab", fill: C.doux, style: "font-size:16px" }); S("path", { d: "M150,282 l0,14 M143,289 l7,-9 l7,9", stroke: C.doux, "stroke-width": 2, fill: "none" }, svg); }
      else T(svg, 160, 275, `assemblage tourné de ${rot * 90}°`, { class: "lab", fill: C.doux, style: "font-size:15px" });
      const s = 44, VU = [["vue de face", 4, 3, [[0, 0], [1, 0], [2, 0], [0, 1]], 2], ["vue de dessus", 4, 3, [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1]], 3], ["vue de gauche", 3, 3, [[0, 0], [1, 0], [1, 1]], 4]];
      VU.forEach(([nom, w, hh, cells, k], i) => {
        const x0 = 420 + i * 260;
        vue(svg, x0, 50, w, hh, s, kk >= k ? cells : [], { fill: "#cdebd9", bord: C.vert });
        T(svg, x0 + w * s / 2, 50 + hh * s + 26, nom, { class: "lab", style: "font-size:18px" });
      });
    }
    Diapo.surEtape("s-vues", k => { kk = k; if (k < 5) rot = 0; dessin(); });
    $("#vu-tourne").onclick = () => { rot = (rot + 1) % 4; dessin(); };
    dessin();
  })();

  /* ================= À toi : quelle vue ? ================= */
  (function () {
    const svg = $("#fig-vj"), q = $("#vj-q"), zone = $("#vj-choix"), ret = $("#vj-ret"), sc = compteur($("#vj-score"));
    let premier, fini;
    const NOMS = { face: "de face", dessus: "de dessus", gauche: "de gauche", droite: "de droite" };
    const DIAG = {
      arriere: "C’est la vue de <b>derrière</b> : elle est inversée de gauche à droite par rapport à la vue de face.",
      avant: "Tu n’as regardé que la rangée de devant : dans la vue de face, on voit aussi les cubes de derrière qui dépassent.",
      dessusInv: "La vue est retournée : vue de dessus, la rangée de devant est en bas du quadrillage.",
      gauche: "C’est la vue de <b>gauche</b> : regardé de la droite, l’avant de l’assemblage se trouve à gauche.",
      droite: "C’est la vue de <b>droite</b> : regardé de la gauche, l’avant de l’assemblage se trouve à droite.",
      face: "C’est la vue de face, pas celle demandée.",
      dessus: "C’est la vue de dessus, pas celle demandée.",
      autre: "Compare colonne par colonne : chaque carré de la vue correspond à au moins un cube vu dans cette direction."
    };
    function genere() {
      for (;;) {
        const NX = 3, NZ = 2, h = [];
        for (let x = 0; x < NX; x++) h.push([alea(0, 3), alea(0, 3)]);
        const n = h.flat().reduce((a, b) => a + b, 0);
        if (n < 4 || n > 9) continue;
        if (h.every(c => c[0] + c[1] === 0) || h[0][0] + h[0][1] === 0 || h[NX - 1][0] + h[NX - 1][1] === 0) continue;
        if (h.every(c => !c[0]) || h.every(c => !c[1])) continue;
        let ok = true;
        for (let x = 0; x < NX; x++) if (h[x][1] && !(h[x][1] > h[x][0] || h[x][1] > (x + 1 < NX ? h[x + 1][0] : 0))) ok = false;
        if (ok) return h;
      }
    }
    function mini(v) {
      const s = Math.min(36, 150 / Math.max(v.w, v.hh)), b = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      b.setAttribute("viewBox", `0 0 ${v.w * s + 8} ${v.hh * s + 8}`); b.setAttribute("width", v.w * s + 8); b.setAttribute("height", v.hh * s + 8);
      vue(b, 4, 4, v.w, v.hh, s, v.c);
      return b;
    }
    function nouveau() {
      premier = true; fini = false;
      const h = genere(), V = vuesDe(h), dir = choisir(["face", "dessus", "gauche", "droite"]);
      vider(svg);
      assemblage(svg, versListe(h), 70, 330, 78);
      T(svg, 187, 365, "face", { class: "lab", fill: C.doux, style: "font-size:16px" });
      S("path", { d: "M187,380 l0,16 M179,388 l8,-10 l8,10", stroke: C.doux, "stroke-width": 2, fill: "none" }, svg);
      q.innerHTML = `Quelle est la <b>vue ${NOMS[dir]}</b> de cet assemblage ?`;
      const leurres = { face: ["arriere", "avant", "dessus", "gauche"], dessus: ["dessusInv", "face", "avant"], gauche: ["droite", "face", "dessus"], droite: ["gauche", "face", "dessus"] }[dir];
      const bon = sig(V[dir]), vus = new Set([bon]), opts = [{ v: V[dir], bon: true }];
      leurres.forEach(n => { if (opts.length < 3 && V[n].c.length && !vus.has(sig(V[n]))) { vus.add(sig(V[n])); opts.push({ v: V[n], n }); } });
      let essais = 0;
      while (opts.length < 3 && essais++ < 50) {
        const c = V[dir].c.map(x => x.slice());
        if (Math.random() < .5 && c.length > 1) c.splice(alea(0, c.length - 1), 1); else c.push([alea(0, V[dir].w - 1), alea(0, V[dir].hh - 1)]);
        const v = { w: V[dir].w, hh: V[dir].hh, c }; if (!vus.has(sig(v))) { vus.add(sig(v)); opts.push({ v, n: "autre" }); }
      }
      zone.innerHTML = "";
      melanger(opts).forEach(o => {
        const b = document.createElement("button"); b.appendChild(mini(o.v));
        b.onclick = () => {
          if (fini) return;
          if (o.bon) { fini = true; sc.juste(premier); b.classList.add("bon"); zone.querySelectorAll("button").forEach(x => x.disabled = true); retour(ret, `Bravo ! C’est la vue ${NOMS[dir]}.`, "ok"); return; }
          premier = false; b.classList.add("mauvais"); b.disabled = true;
          retour(ret, (DIAG[o.n] || DIAG.autre) + revoir("s-vues", "Revoir l’exemple"), "ko");
        };
        zone.appendChild(b);
      });
      retour(ret, dir === "dessus" ? "Imagine que tu regardes l’assemblage d’en haut, la face avant vers toi." : dir === "face" ? "Imagine que tu es devant l’assemblage, à l’endroit de la flèche." : `Imagine que tu te places à ${dir} de l’assemblage et que tu le regardes.`);
    }
    $("#vj-autre").onclick = nouveau;
    nouveau();
  })();

  /* ---------- pavé de cubes ---------- */
  function pave(svg, L, H, P, ox, oy, u, o = {}) {
    const cubes = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) for (let z = 0; z < P; z++) cubes.push([x, y, z, o.ecart ? y * o.ecart : 0]);
    assemblage(svg, cubes, ox, oy, u, o.coul);
  }

  /* ================= V. Pavé de la fiche ================= */
  Diapo.surEtape("s-volume", k => {
    const svg = vider($("#fig-pave"));
    const orange = { top: "#fbe3c8", side: "#e9a868", face: "#f3c697" };
    pave(svg, 4, 2, 3, 50, 330, 66, { ecart: k === 3 ? 40 : 0, coul: c => (k >= 2 && c[1] === 0) ? orange : {} });
    if (k === 3) T(svg, 400, 360, "2 couches", { class: "lab gras", fill: C.orange, style: "font-size:18px" });
    if (k >= 4) T(svg, 240, 372, "4 × 3 × 2 = 24 cubes", { class: "lab gras", fill: C.vert, style: "font-size:20px" });
  });

  /* ================= À toi : volume d'un pavé ================= */
  (function () {
    const svg = $("#fig-vo"), q = $("#vo-q"), ret = $("#vo-ret"), inp = $("#vo-in"), sc = compteur($("#vo-score"));
    let L, H, P, premier, fini, couches = false;
    function dessin() {
      vider(svg);
      const u = Math.min(380 / (L + .45 * P), 380 / (H + .32 * P + (couches ? (H - 1) * .6 : 0)), 80);
      const cols = ["#f3c697", "#c4d8f0", "#cdebd9"], tops = ["#fbe3c8", "#e6eef9", "#e8f6ee"], sides = ["#e9a868", "#9dbde3", "#8fcfaa"];
      const lw = (L + .45 * P) * u, lh = (H + .32 * P + (couches ? (H - 1) * .6 : 0)) * u;
      pave(svg, L, H, P, (560 - lw) / 2, (500 + lh) / 2, u, { ecart: couches ? u * .6 : 0, coul: couches ? c => ({ face: cols[c[1] % 3], top: tops[c[1] % 3], side: sides[c[1] % 3] }) : null });
      if (couches) T(svg, 280, 540, `${H} couche${H > 1 ? "s" : ""} de ${L} × ${P} = ${L * P} cubes`, { class: "lab gras", fill: C.bleu, style: "font-size:20px" });
    }
    function nouveau() {
      do { L = alea(2, 5); H = alea(1, 3); P = alea(1, 3); } while (L * H * P < 6 || P === 1 && H === 1);
      premier = true; fini = false; couches = false; inp.value = ""; dessin();
      q.innerHTML = "Ce pavé est formé de cubes d’arête 1 cm. Quel est son volume ?";
      retour(ret, "Combien de cubes dans une couche ? Combien de couches ?");
    }
    function verifier() {
      if (fini) return;
      const r = nombre(inp.value), V = L * H * P;
      if (isNaN(r)) { retour(ret, "Écris un nombre entier.", "ko"); return; }
      if (r === V) { fini = true; sc.juste(premier); couches = true; dessin(); retour(ret, `Bravo ! Une couche : ${L} × ${P} = ${L * P} cubes ; ${H} couche${H > 1 ? "s" : ""} : ${L * P} × ${H} = ${V} cubes, donc ${V} cm³.`, "ok"); return; }
      premier = false; let h;
      const vis = V - (L - 1) * (H - 1) * (P - 1);
      if (r === L * H && P > 1) h = `Tu n’as compté que la face avant. Il y a ${P} rangées de cubes vers l’arrière.`;
      else if (r === L * P && H > 1) h = `Tu as compté une seule couche. Il y en a ${H}.`;
      else if (r === vis && vis !== V) h = "Tu as compté seulement les cubes que l’on voit. N’oublie pas les cubes cachés, derrière ou en dessous !";
      else if (r === L * H + L * P + H * P) h = "Tu as compté les faces visibles, pas les cubes.";
      else if (r === L + H + P) h = "On n’additionne pas les dimensions : on compte les cubes d’une couche (une multiplication), puis on multiplie par le nombre de couches.";
      else h = "Compte les cubes d’une couche (longueur × profondeur), puis multiplie par le nombre de couches.";
      retour(ret, h + revoir("s-volume", "Revoir l’exemple"), "ko");
    }
    $("#vo-ok").onclick = verifier; surEntree(inp, verifier); $("#vo-autre").onclick = nouveau;
    $("#vo-couches").onclick = () => { couches = !couches; if (!fini) premier = false; dessin(); };
    nouveau();
  })();

  Diapo.demarrer();
})();
