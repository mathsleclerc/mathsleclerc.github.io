/* Cours interactif — Statistiques (6e) : comptage, tableaux, diagrammes et activités */
(function () {
  const { S, T } = Diapo;
  const $ = s => document.querySelector(s);
  const C = { bleu: "#1f5fa8", vert: "#2e8b57", orange: "#d9822b", violet: "#6b5bb5", rouge: "#c4302b", jaune: "#d9a400", gris: "#8796aa", texte: "#1c2430", doux: "#5a6778" };
  const PAL = ["#8fb6e6", "#8fd1aa", "#f2b77a", "#b9acdf", "#f2d06b"];
  const alea = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const choisir = t => t[Math.floor(Math.random() * t.length)];
  const melanger = t => { t = t.slice(); for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };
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
  const entier = s => { s = String(s).trim().replace(/[\s °]/g, ""); return /^\d+$/.test(s) ? +s : NaN; };
  const batons = n => { let s = ""; for (let i = 0; i < n; i++) s += (i && i % 5 === 0 ? " " : "") + "|"; return s; };
  /* répartition aléatoire de n en k effectifs ≥ 1 */
  function repartir(n, k, min = 1) { const r = Array(k).fill(min); for (let i = min * k; i < n; i++) r[alea(0, k - 1)]++; return r; }

  /* ---------- diagramme circulaire ---------- */
  function camembert(g, cx, cy, R, parts, o = {}) {
    let a = -Math.PI / 2;
    parts.forEach((p, i) => {
      const da = p.ang * Math.PI / 180, a1 = a + da;
      if (p.ang >= 360) S("circle", { cx, cy, r: R, fill: p.c || PAL[i % 5], stroke: "#fff", "stroke-width": 2 }, g);
      else if (p.ang > 0) S("path", { d: `M${cx},${cy} L${cx + R * Math.cos(a)},${cy + R * Math.sin(a)} A${R},${R} 0 ${da > Math.PI ? 1 : 0} 1 ${cx + R * Math.cos(a1)},${cy + R * Math.sin(a1)} Z`, fill: p.c || PAL[i % 5], stroke: "#fff", "stroke-width": 2 }, g);
      if (p.lab && p.ang > 0) T(g, cx + R * .62 * Math.cos(a + da / 2), cy + R * .62 * Math.sin(a + da / 2), p.lab, { class: "lab gras", style: `font-size:${o.fs || 14}px` });
      a = a1;
    });
    S("circle", { cx, cy, r: R, fill: "none", stroke: C.texte, "stroke-width": 2 }, g);
  }
  function legende(g, x, y, parts, fs = 16) {
    parts.forEach((p, i) => { S("rect", { x, y: y + i * (fs + 12) - fs / 2, width: fs, height: fs, fill: p.c || PAL[i % 5], stroke: C.texte, "stroke-width": 1 }, g); T(g, x + fs + 8, y + i * (fs + 12), p.nom, { class: "lab", style: `font-size:${fs}px`, "text-anchor": "start" }); });
  }

  /* ---------- diagramme en barres manipulable ---------- */
  function barres(svg, o) {
    /* o : {x0, y0 (axe), H (hauteur), max, pas (graduation), cats, w, vals, fixe, titre} */
    const st = { vals: o.vals.slice(), drag: -1 };
    const u = o.H / o.max, X = i => o.x0 + 30 + i * o.w + o.w * .2;
    function dessin(sol) {
      vider(svg);
      for (let v = 0; v <= o.max; v++) {
        const y = o.y0 - v * u;
        S("line", { x1: o.x0, x2: o.x0 + o.cats.length * o.w + 30, y1: y, y2: y, stroke: v % o.pas ? "#e3e9f1" : "#c3cfdd", "stroke-width": 1 }, svg);
        if (v % o.pas === 0) T(svg, o.x0 - 12, y, String(v), { class: "lab", style: "font-size:14px", "text-anchor": "end" });
      }
      S("line", { x1: o.x0, x2: o.x0, y1: o.y0, y2: o.y0 - o.H - 14, stroke: C.texte, "stroke-width": 2 }, svg);
      S("line", { x1: o.x0, x2: o.x0 + o.cats.length * o.w + 30, y1: o.y0, y2: o.y0, stroke: C.texte, "stroke-width": 2 }, svg);
      T(svg, o.x0 + 4, o.y0 - o.H - 24, o.titre || "effectif", { class: "lab", style: "font-size:14px", "text-anchor": "start", fill: C.doux });
      o.cats.forEach((c, i) => {
        const v = st.vals[i], bw = o.w * .6;
        if (v > 0) S("rect", { x: X(i), y: o.y0 - v * u, width: bw, height: v * u, fill: o.couls ? o.couls[i] : PAL[i % 5], stroke: C.texte, "stroke-width": 1.5 }, svg);
        if (!o.fixe) S("rect", { x: X(i) - 4, y: o.y0 - v * u - 5, width: bw + 8, height: 10, rx: 4, fill: C.bleu, opacity: .75 }, svg);
        T(svg, X(i) + bw / 2, o.y0 + 18, c, { class: "lab", style: `font-size:${o.fsCat || 15}px` });
        if (sol || o.fixe) T(svg, X(i) + bw / 2, o.y0 - v * u - 16, String(v), { class: "lab gras", fill: C.bleu, style: "font-size:15px" });
      });
    }
    function regle(e) {
      const p = Diapo.point(svg, e);
      if (st.drag < 0) { st.drag = o.cats.findIndex((c, i) => p.x >= X(i) - o.w * .2 && p.x <= X(i) + o.w * .8); if (st.drag < 0) return; }
      st.vals[st.drag] = Math.max(0, Math.min(o.max, Math.round((o.y0 - p.y) / u)));
      dessin(); if (o.change) o.change(st.vals);
    }
    if (!o.fixe) {
      svg.style.touchAction = "none"; svg.style.cursor = "ns-resize";
      svg.addEventListener("pointerdown", e => { st.drag = -1; try { svg.setPointerCapture(e.pointerId); } catch (_) {} st.actif = true; regle(e); });
      svg.addEventListener("pointermove", e => { if (st.actif && st.drag >= 0) regle(e); });
      ["pointerup", "pointercancel"].forEach(ev => svg.addEventListener(ev, () => { st.actif = false; st.drag = -1; }));
    }
    dessin();
    return { st, dessin, fixer(v, sol) { st.vals = v.slice(); dessin(sol); } };
  }

  /* ================= Titre ================= */
  (function () {
    const g = $("#fig-titre"), cx = 210, cy = 200, R = 170;
    S("circle", { cx, cy, r: R, fill: "#ffffff18", stroke: "#fff", "stroke-width": 3 }, g);
    const a0 = -Math.PI / 2, a1 = a0 + 9 * Math.PI / 180;
    S("path", { d: `M${cx},${cy} L${cx + R * Math.cos(a0)},${cy + R * Math.sin(a0)} A${R},${R} 0 0 1 ${cx + R * Math.cos(a1)},${cy + R * Math.sin(a1)} Z`, fill: "#ffd65c" }, g);
    for (let i = 0; i < 24; i++) { const a = a0 + i * 15 * Math.PI / 180; S("line", { x1: cx, y1: cy, x2: cx + R * Math.cos(a), y2: cy + R * Math.sin(a), stroke: "#ffffff40", "stroke-width": 1 }, g); }
    T(g, cx + 70, cy - 120, "9° ?", { class: "lab gras", fill: "#ffd65c", style: "font-size:32px" });
    T(g, cx, cy + R + 32, "24 élèves = tout le disque", { class: "lab gras", fill: "#fff", style: "font-size:20px" });
  })();

  /* ================= I. Exemple : comptage ================= */
  (function () {
    const D = "F, D, B, F, N, F, D, B, F, D, N, F, B, D, F, N, F, B, D, F, N, B, D, F".split(", ");
    const zone = $("#def-donnees"), cpt = { F: 0, B: 0, N: 0, D: 0 };
    let timer = null;
    const maj = () => Object.keys(cpt).forEach(k => $("#bt-" + k).textContent = batons(cpt[k]));
    function lire(sp) { if (sp.classList.contains("lu")) return; sp.classList.add("lu"); cpt[sp.textContent]++; maj(); }
    function raz() { clearInterval(timer); Object.keys(cpt).forEach(k => cpt[k] = 0); zone.querySelectorAll("span").forEach(s => s.classList.remove("lu")); maj(); }
    D.forEach(d => { const sp = document.createElement("span"); sp.textContent = d; sp.onclick = () => lire(sp); zone.appendChild(sp); });
    $("#def-tout").onclick = () => { clearInterval(timer); const L = [...zone.querySelectorAll("span:not(.lu)")]; let i = 0; timer = setInterval(() => { if (i >= L.length) return clearInterval(timer); lire(L[i++]); }, 110); };
    $("#def-raz").onclick = raz;
    Diapo.surEtape("s-def", k => { if (k >= 4) { clearInterval(timer); zone.querySelectorAll("span").forEach(lire); } });
    maj();
  })();

  /* ================= À toi : organiser des données ================= */
  (function () {
    const q = $("#cp-q"), zone = $("#cp-donnees"), tab = $("#cp-table"), ret = $("#cp-ret"), sc = compteur($("#cp-score"));
    const THEMES = [
      { q: "couleur préférée", vals: ["R", "B", "V", "J"], noms: ["Rouge", "Bleu", "Vert", "Jaune"], leg: "R : rouge, B : bleu, V : vert, J : jaune" },
      { q: "nombre de frères et sœurs", vals: ["0", "1", "2", "3"], noms: ["0", "1", "2", "3"], leg: "" },
      { q: "fruit préféré", vals: ["P", "B", "F", "O"], noms: ["Pomme", "Banane", "Fraise", "Orange"], leg: "P : pomme, B : banane, F : fraise, O : orange" },
      { q: "note au quiz (sur 5)", vals: ["1", "2", "3", "4", "5"], noms: ["1", "2", "3", "4", "5"], leg: "" }
    ];
    let th, data, eff, premier, fini, cpt;
    function nouveau() {
      th = choisir(THEMES); const n = alea(18, 28);
      eff = repartir(n, th.vals.length); data = melanger(th.vals.flatMap((v, i) => Array(eff[i]).fill(v)));
      cpt = th.vals.map(() => 0); premier = true; fini = false;
      q.innerHTML = `On a demandé à <b>${n} élèves</b> leur ${th.q}${th.leg ? ` (${th.leg})` : ""}. Compte les données (clique sur chacune pour la barrer), puis complète les effectifs.`;
      zone.innerHTML = "";
      data.forEach(d => { const sp = document.createElement("span"); sp.textContent = d; sp.onclick = () => { if (sp.classList.contains("lu")) return; sp.classList.add("lu"); cpt[th.vals.indexOf(d)]++; majB(); }; zone.appendChild(sp); });
      tab.innerHTML = `<tr><td class="ent">${th.q.charAt(0).toUpperCase() + th.q.slice(1)}</td>${th.noms.map(x => `<td>${x}</td>`).join("")}<td>Total</td></tr>
        <tr><td class="ent">Comptage</td>${th.vals.map((_, i) => `<td class="batons" id="cpb-${i}"></td>`).join("")}<td></td></tr>
        <tr><td class="ent">Effectif</td>${th.vals.map((_, i) => `<td><input id="cpi-${i}" inputmode="numeric" autocomplete="off"></td>`).join("")}<td><input id="cpi-t" inputmode="numeric" autocomplete="off"></td></tr>`;
      tab.querySelectorAll("input").forEach(x => surEntree(x, verifier));
      majB(); retour(ret, "Barre chaque donnée lue, sans en oublier, puis vérifie que la somme des effectifs est égale à l’effectif total.");
    }
    function majB() { th.vals.forEach((_, i) => $("#cpb-" + i).textContent = batons(cpt[i])); }
    function verifier() {
      if (fini) return;
      const v = th.vals.map((_, i) => entier($("#cpi-" + i).value)), t = entier($("#cpi-t").value), n = data.length;
      if (v.some(isNaN) || isNaN(t)) { retour(ret, "Complète toutes les cases avec des nombres entiers.", "ko"); return; }
      const faux = v.map((x, i) => x !== eff[i]);
      v.forEach((x, i) => { const inp = $("#cpi-" + i); inp.classList.toggle("bon", !faux[i]); inp.classList.toggle("faux", faux[i]); });
      $("#cpi-t").classList.toggle("bon", t === n); $("#cpi-t").classList.toggle("faux", t !== n);
      if (!faux.some(Boolean) && t === n) { fini = true; sc.juste(premier); retour(ret, `Bravo ! ${eff.join(" + ")} = ${n} : la somme des effectifs est bien égale à l’effectif total.`, "ok"); return; }
      premier = false; let h;
      const somme = v.reduce((a, b) => a + b, 0);
      if (!faux.some(Boolean)) h = `Les effectifs sont justes. L’effectif total, c’est le nombre d’élèves interrogés : ${eff.join(" + ")} = ?`;
      else if (somme !== t) h = `Vérifie : la somme de tes effectifs fait ${somme}, mais tu as écrit ${t} pour le total. Il y a ${n} données : une valeur a été mal comptée.`;
      else { const i = faux.indexOf(true); h = `Recompte la valeur « ${th.noms[i]} » : ${v[i] > eff[i] ? "tu en as compté trop" : "il en manque"}. Barre chaque donnée au fur et à mesure pour ne pas la compter deux fois.`; }
      retour(ret, h + revoir("s-def", "Revoir l’exemple"), "ko");
    }
    $("#cp-ok").onclick = verifier; $("#cp-autre").onclick = nouveau;
    nouveau();
  })();

  /* ================= II. Lecture dans le tableau ================= */
  (function () {
    const tab = $("#dbl-ex"), lect = $("#dbl-lecture");
    const lig = ["demi-pensionnaires", "externes", "total"], col = ["filles", "garçons", "total"];
    const V = [[8, 9, 17], [5, 4, 9], [13, 13, 26]];
    tab.querySelectorAll("td.clic").forEach(td => td.addEventListener("click", () => {
      const tr = td.parentNode, r = [...tab.rows].indexOf(tr) - 1, c = [...tr.cells].indexOf(td) - 1;
      tab.querySelectorAll(".hl").forEach(x => x.classList.remove("hl"));
      td.classList.add("hl"); tr.cells[0].classList.add("hl"); tab.rows[0].cells[c + 1].classList.add("hl");
      const v = V[r][c];
      let t;
      if (r < 2 && c < 2) t = `${v} ${col[c]} sont ${lig[r]}.`;
      else if (c === 2 && r < 2) t = `${v} élèves sont ${lig[r]} en tout (filles et garçons).`;
      else if (r === 2 && c < 2) t = `Il y a ${v} ${col[c]} en tout.`;
      else t = `Effectif total : ${v} élèves dans la classe.`;
      lect.innerHTML = `<b>Lecture :</b> ${t}`;
    }));
  })();

  /* ================= À toi : tableau à double entrée ================= */
  (function () {
    const q = $("#dj-q"), tab = $("#dj-table"), ret = $("#dj-ret"), sc = compteur($("#dj-score"));
    const THEMES = [
      { titre: "Club de sport", lig: ["Football", "Tennis"], col: ["Filles", "Garçons"], txt: "Voici la répartition des inscrits d’un club de sport." },
      { titre: "Élèves", lig: ["Avec lunettes", "Sans lunettes"], col: ["Filles", "Garçons"], txt: "On a recensé les élèves d’une classe qui portent des lunettes." },
      { titre: "Sortie", lig: ["Musée", "Cinéma"], col: ["Classe A", "Classe B"], txt: "Chaque élève de deux classes a choisi une sortie." },
      { titre: "Goûter", lig: ["Chocolat", "Fruit"], col: ["Mercredi", "Samedi"], txt: "Un centre de loisirs a compté les goûters servis." }
    ];
    let th, M, cache, premier, fini;
    function resoluble(h) {
      const k = new Set(); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) if (!h.has(r * 3 + c)) k.add(r * 3 + c);
      let chg = true;
      while (chg) { chg = false;
        for (let r = 0; r < 3; r++) { const m = [0, 1, 2].filter(c => !k.has(r * 3 + c)); if (m.length === 1) { k.add(r * 3 + m[0]); chg = true; } }
        for (let c = 0; c < 3; c++) { const m = [0, 1, 2].filter(r => !k.has(r * 3 + c)); if (m.length === 1) { k.add(m[0] * 3 + c); chg = true; } } }
      return k.size === 9;
    }
    function nouveau() {
      th = choisir(THEMES);
      const a = alea(3, 15), b = alea(3, 15), c = alea(3, 15), d = alea(3, 15);
      M = [[a, b, a + b], [c, d, c + d], [a + c, b + d, a + b + c + d]];
      do { cache = new Set(melanger([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, choisir([3, 4, 4]))); } while (!resoluble(cache));
      premier = true; fini = false;
      q.innerHTML = th.txt + " Complète les cases vides.";
      let h = `<tr><th>${th.titre}</th>${th.col.map(x => `<th>${x}</th>`).join("")}<th>Total</th></tr>`;
      for (let r = 0; r < 3; r++) h += `<tr><td class="ent">${r < 2 ? th.lig[r] : "Total"}</td>` + [0, 1, 2].map(c => cache.has(r * 3 + c) ? `<td class="vise"><input id="djc-${r}${c}" inputmode="numeric" autocomplete="off"></td>` : `<td>${M[r][c]}</td>`).join("") + "</tr>";
      tab.innerHTML = h; tab.querySelectorAll("input").forEach(x => surEntree(x, verifier));
      retour(ret, "Sur chaque ligne et chaque colonne : case + case = total. Pour retrouver une case, on enlève au total la case connue.");
    }
    function verifier() {
      if (fini) return;
      const U = {}; let vide = false;
      cache.forEach(k => { const r = Math.floor(k / 3), c = k % 3, v = entier($(`#djc-${r}${c}`).value); if (isNaN(v)) vide = true; U[k] = v; });
      if (vide) { retour(ret, "Complète toutes les cases vides.", "ko"); return; }
      let erreurs = [];
      cache.forEach(k => { const r = Math.floor(k / 3), c = k % 3, inp = $(`#djc-${r}${c}`), ok = U[k] === M[r][c]; inp.classList.toggle("bon", ok); inp.classList.toggle("faux", !ok); if (!ok) erreurs.push([r, c, U[k]]); });
      if (!erreurs.length) { fini = true; sc.juste(premier); retour(ret, `Bravo ! Par exemple : ${M[0][0]} + ${M[0][1]} = ${M[0][2]} et ${M[0][2]} + ${M[1][2]} = ${M[2][2]}.`, "ok"); return; }
      premier = false;
      const [r, c, v] = erreurs[0], nomL = r < 2 ? `la ligne « ${th.lig[r]} »` : "la ligne « Total »", nomC = c < 2 ? `la colonne « ${th.col[c]} »` : "la colonne « Total »";
      let h;
      if (c < 2 && (v === M[r][2] + M[r][1 - c] || (r < 2 && v === M[2][c] + M[1 - r][c]))) h = `Tu as additionné au lieu de soustraire : pour retrouver une case, on enlève au total la case connue.`;
      else if (r === 2 && c === 2 && (v === M[2][0] + M[2][1] + M[0][2] + M[1][2])) h = "Tu as compté les élèves deux fois : l’effectif total est la somme de la dernière ligne, ou bien de la dernière colonne, pas des deux.";
      else h = c < 2 ? `Regarde ${nomL} : ${r < 2 ? `${th.col[0]} + ${th.col[1]} = Total` : "les deux cases du dessus s’additionnent"}. Tu peux aussi utiliser ${nomC}.` : `Le total de ${nomL} est la somme des cases de cette ligne.`;
      retour(ret, h + revoir("s-double", "Revoir l’exemple"), "ko");
    }
    $("#dj-ok").onclick = verifier; $("#dj-autre").onclick = nouveau;
    nouveau();
  })();

  /* ================= II. Texte → tableau : surligner une colonne ================= */
  (function () {
    const tab = $("#tx-table"), spans = document.querySelectorAll("#tx-texte [data-g]");
    tab.querySelectorAll("td:not(.ent)").forEach(td => td.addEventListener("click", () => {
      const g = [...td.parentNode.cells].indexOf(td) - 1;
      spans.forEach(s => s.style.background = +s.dataset.g === g ? "#ffe08a" : "");
      tab.querySelectorAll("td").forEach(x => x.classList.remove("hl"));
      [...tab.rows].forEach(tr => tr.cells[g + 1].classList.add("hl"));
    }));
  })();

  /* ================= III. Exemple : diagrammes ================= */
  (function () {
    const cats = ["Football", "Basket", "Natation", "Danse"], eff = [9, 5, 4, 6], br = $("#br-ret");
    const B = barres($("#fig-barres"), { x0: 50, y0: 260, H: 220, max: 10, pas: 2, cats, w: 112, vals: [0, 0, 0, 0], change: () => br.textContent = "" });
    $("#br-verif").onclick = () => {
      const f = cats.filter((c, i) => B.st.vals[i] !== eff[i]);
      br.textContent = f.length ? `À revoir : ${f.join(", ")} (lis l’effectif dans le tableau).` : "Bravo, ton diagramme est juste !";
      br.style.color = f.length ? C.rouge : C.vert;
    };
    const cam = $("#fig-cam");
    let nb0 = 0; // nombre de barres corrigées : une par clic (étapes 2 à 5)
    Diapo.surEtape("s-diag", k => {
      const n = Math.max(0, Math.min(4, k - 1));
      if (k < 1) B.fixer([0, 0, 0, 0]);
      else if (n || nb0) { B.fixer(eff.map((v, i) => i < n ? v : i < nb0 ? 0 : B.st.vals[i]), n === 4); br.textContent = ""; }
      nb0 = n;
      vider(cam);
      const parts = [{ ang: 135, nom: "Football", lab: "135°" }, { ang: 75, nom: "Basket", lab: "75°" }, { ang: 60, nom: "Natation", lab: "60°" }, { ang: 90, nom: "Danse", lab: "90°" }];
      if (k >= 7) { camembert(cam, 100, 100, 92, parts); legende(cam, 230, 40, parts); }
    });
  })();

  /* ================= À toi : diagramme en barres ================= */
  (function () {
    const q = $("#bj-q"), tab = $("#bj-table"), ret = $("#bj-ret"), sc = compteur($("#bj-score"));
    const THEMES = [
      { q: "Moyen de transport pour venir au collège", cats: ["À pied", "Vélo", "Bus", "Voiture"] },
      { q: "Animal préféré", cats: ["Chat", "Chien", "Lapin", "Poisson", "Cheval"] },
      { q: "Saison préférée", cats: ["Hiver", "Printemps", "Été", "Automne"] },
      { q: "Nombre de livres lus cet été", cats: ["0", "1", "2", "3", "4"] }
    ];
    let th, eff, B, premier, fini;
    function nouveau() {
      th = choisir(THEMES); eff = th.cats.map(() => alea(1, 12)); premier = true; fini = false;
      q.innerHTML = `On a demandé : « ${th.q} ». Construis le diagramme en barres des effectifs.`;
      tab.innerHTML = `<tr><td class="ent">Réponse</td>${th.cats.map(c => `<td>${c}</td>`).join("")}</tr><tr><td class="ent">Effectif</td>${eff.map(e => `<td>${e}</td>`).join("")}</tr>`;
      const old = $("#fig-bj"), fresh = old.cloneNode(false); old.parentNode.replaceChild(fresh, old);
      B = barres(fresh, { x0: 70, y0: 490, H: 420, max: 14, pas: 2, cats: th.cats, w: Math.min(130, 590 / th.cats.length), vals: th.cats.map(() => 0), fsCat: 16, change: () => {} });
      retour(ret, "La hauteur de chaque barre est égale à l’effectif : lis bien la graduation (un trait = 1).");
    }
    function verifier() {
      if (fini) return;
      const v = B.st.vals, faux = th.cats.map((c, i) => v[i] !== eff[i]);
      if (!faux.some(Boolean)) { fini = true; sc.juste(premier); B.fixer(v, true); retour(ret, "Bravo ! Chaque barre a pour hauteur l’effectif de la réponse.", "ok"); return; }
      premier = false; let h;
      const idx = faux.map((f, i) => f ? i : -1).filter(i => i >= 0);
      if (idx.length === 2 && v[idx[0]] === eff[idx[1]] && v[idx[1]] === eff[idx[0]]) h = `Les barres « ${th.cats[idx[0]]} » et « ${th.cats[idx[1]]} » sont inversées.`;
      else if (idx.some(i => v[i] === 0)) h = `Il manque une barre : « ${th.cats[idx.find(i => v[i] === 0)]} ».`;
      else if (idx.every(i => v[i] * 2 === eff[i] || v[i] === eff[i] * 2)) h = "Regarde la graduation : chaque petit trait vaut 1, les nombres sont écrits de 2 en 2.";
      else h = `À revoir : ${idx.map(i => `« ${th.cats[i]} »`).join(", ")}. Lis l’effectif dans le tableau et la hauteur sur l’axe.`;
      retour(ret, h + revoir("s-diag", "Revoir l’exemple"), "ko");
    }
    $("#bj-ok").onclick = verifier; $("#bj-autre").onclick = nouveau;
    nouveau();
  })();

  /* ================= À toi : diagramme circulaire ================= */
  (function () {
    const q = $("#aj-q"), tab = $("#aj-table"), ret = $("#aj-ret"), svg = $("#fig-aj"), sc = compteur($("#aj-score"));
    const THEMES = [
      { q: "destination préférée pour le voyage de fin d’année", cats: ["Mer", "Montagne", "Campagne", "Ville"] },
      { q: "petit-déjeuner du matin", cats: ["Céréales", "Tartines", "Rien"] },
      { q: "instrument préféré", cats: ["Guitare", "Piano", "Batterie", "Violon"] }
    ];
    let th, N, eff, u, premier, fini;
    function dessin(sol) {
      vider(svg);
      if (sol) { const parts = eff.map((e, i) => ({ ang: e * u, nom: `${th.cats[i]} (${e})`, lab: e * u + "°" })); camembert(svg, 235, 230, 190, parts, { fs: 17 }); legende(svg, 60, 460, parts, 17); }
      else {
        S("circle", { cx: 235, cy: 230, r: 190, fill: "#fff", stroke: C.texte, "stroke-width": 2 }, svg);
        for (let i = 0; i < N && N <= 40; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / N; S("line", { x1: 235, y1: 230, x2: 235 + 190 * Math.cos(a), y2: 230 + 190 * Math.sin(a), stroke: "#d6dfeb", "stroke-width": 1 }, svg); }
        T(svg, 235, 470, `le disque entier (360°) = ${N} élèves`, { class: "lab gras", style: "font-size:19px" });
        if (N <= 40) T(svg, 235, 500, `(un secteur fin = 1 élève)`, { class: "lab", fill: C.doux, style: "font-size:16px" });
      }
    }
    function nouveau() {
      th = choisir(THEMES); N = choisir([12, 18, 20, 24, 30, 36, 40]); u = 360 / N;
      eff = repartir(N, th.cats.length); premier = true; fini = false;
      q.innerHTML = `On a demandé à ${N} élèves leur ${th.q}. Calcule l’angle de chaque secteur du diagramme circulaire.`;
      tab.innerHTML = `<tr><td class="ent">Réponse</td>${th.cats.map(c => `<td>${c}</td>`).join("")}<td>Total</td></tr>
        <tr><td class="ent">Effectif</td>${eff.map(e => `<td>${e}</td>`).join("")}<td>${N}</td></tr>
        <tr><td class="ent">Angle (°)</td>${eff.map((_, i) => `<td><input id="aji-${i}" inputmode="numeric" autocomplete="off"></td>`).join("")}<td>360</td></tr>`;
      tab.querySelectorAll("input").forEach(x => surEntree(x, verifier));
      dessin(false); retour(ret, `${N} élèves → 360°. Combien de degrés pour 1 élève ?`);
    }
    function verifier() {
      if (fini) return;
      const v = eff.map((_, i) => entier($("#aji-" + i).value));
      if (v.some(isNaN)) { retour(ret, "Complète tous les angles (des nombres entiers de degrés).", "ko"); return; }
      const faux = v.map((x, i) => x !== eff[i] * u);
      v.forEach((x, i) => { $("#aji-" + i).classList.toggle("bon", !faux[i]); $("#aji-" + i).classList.toggle("faux", faux[i]); });
      if (!faux.some(Boolean)) { fini = true; sc.juste(premier); dessin(true); retour(ret, `Bravo ! 1 élève → 360 ÷ ${N} = ${u}°, puis on multiplie chaque effectif par ${u}. Vérification : ${v.join(" + ")} = 360.`, "ok"); return; }
      premier = false; let h;
      const s = v.reduce((a, b) => a + b, 0);
      if (v.every((x, i) => x === eff[i])) h = `L’angle n’est pas l’effectif (c’était l’erreur de Noa) : 1 élève → 360 ÷ ${N} = ${u}°.`;
      else { const k = v[0] / eff[0]; if (v.every((x, i) => x === eff[i] * k)) h = `Tes angles sont bien proportionnels aux effectifs, mais 1 élève ne correspond pas à ${k}° : 360 ÷ ${N} = ${u}°.`;
        else if (s !== 360) h = `La somme de tes angles fait ${s}° : elle doit faire 360°, le disque entier. Vérifie les cases en rouge : effectif × ${u}°.`;
        else h = `Vérifie les cases en rouge : angle = effectif × ${u}°.`; }
      retour(ret, h + revoir("s-diag", "Revoir l’exemple"), "ko");
    }
    $("#aj-ok").onclick = verifier; $("#aj-autre").onclick = nouveau;
    nouveau();
  })();

  /* ================= IV. Enquête : remettre dans l'ordre ================= */
  (function () {
    const ET = [
      ["Choisir la question « Quel est ton jour préféré ? » et interroger les élèves du collège", "choisir la question et la population"],
      ["Préparer un questionnaire où l’on coche un des 7 jours", "préparer le questionnaire"],
      ["Recueillir les réponses des élèves", "recueillir les données"],
      ["Organiser les réponses dans un tableau d’effectifs", "organiser les données dans un tableau"],
      ["Représenter les résultats par un diagramme en barres", "représenter les données par un diagramme"],
      ["Conclure par une phrase : « Le jour préféré des élèves est le samedi. »", "conclure par une phrase"]
    ];
    const zone = $("#eq-etapes"), ret = $("#eq-ret");
    let n;
    function raz() {
      n = 0; zone.innerHTML = "";
      melanger(ET.map((e, i) => i)).forEach(i => {
        const b = document.createElement("button"); b.textContent = ET[i][0];
        b.onclick = () => {
          if (b.classList.contains("place")) return;
          if (i === n) { b.classList.remove("non"); b.classList.add("place"); b.textContent = `${n + 1}. ${ET[i][0]}`; zone.appendChild(b); n++;
            retour(ret, n === 6 ? "Bravo ! Ce sont les 6 étapes d’une enquête statistique, dans l’ordre." : `Étape ${n} : ${ET[i][1]}. Et ensuite ?`, n === 6 ? "ok" : "");
            if (n === 6) zone.querySelectorAll("button").forEach(x => x.disabled = true);
            [...zone.querySelectorAll("button:not(.place)")].forEach(x => zone.appendChild(x)); }
          else { b.classList.add("non"); setTimeout(() => b.classList.remove("non"), 900); retour(ret, `Pas encore : avant de ${ET[i][1]}, il faut d’abord ${ET[n][1]}.`, "ko"); }
        };
        zone.appendChild(b);
      });
      retour(ret, "Clique sur la première étape.");
    }
    $("#eq-raz").onclick = raz;
    raz();
  })();

  Diapo.demarrer();
})();
