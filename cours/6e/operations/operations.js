/* Cours interactif — Opérations sur les nombres décimaux (6e) : figures et activités */
(function () {
  const { S, T } = Diapo;
  const $ = s => document.querySelector(s);
  const C = { bleu: "#1f5fa8", vert: "#2e8b57", orange: "#d9822b", violet: "#6b5bb5", rouge: "#c4302b", jaune: "#d9a400", gris: "#8796aa", texte: "#1c2430", fonce: "#174a84", clair: "#e8f0fa", doux: "#5a6778" };
  const alea = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const choisir = t => t[Math.floor(Math.random() * t.length)];
  const melanger = t => { t = t.slice(); for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };
  const arr = x => Math.round(x * 1e6) / 1e6;
  /* écriture française : 1022.4 → "1 022,4" */
  const fr = x => { const s = String(arr(x)); const [e, d] = s.split("."); return e.replace(/\B(?=(\d{3})+(?!\d))/g, " ") + (d ? "," + d : ""); };
  /* lecture d'une saisie → nombre (ou NaN) */
  const lire = s => { s = String(s).trim().replace(/[\s ]/g, "").replace(/(€|cm|cl|cL|km|kg|m|g|l|L)$/, "").replace(",", "."); return /^(\d+\.?\d*|\.\d+)$/.test(s) ? parseFloat(s) : NaN; };
  const egal = (a, b) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b));
  /* a = b × 10^k ? → k, sinon null */
  const puiss = (a, b) => { if (!(a > 0 && b > 0)) return null; const r = Math.log10(a / b), k = Math.round(r); return Math.abs(r - k) < 1e-9 ? k : null; };
  const nbDec = s => (String(s).replace(".", ",").split(",")[1] || "").length;
  const chiffres = s => String(s).replace(/[,.\s]/g, "").replace(/^0+/, "");
  const og = x => { if (x <= 0) return 0; const u = 10 ** Math.floor(Math.log10(x)); return arr(Math.round(x / u) * u); };
  const RANG = { 2: "centaines", 1: "dizaines", 0: "unités", "-1": "dixièmes", "-2": "centièmes", "-3": "millièmes" };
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
  /* Entrée dans une saisie = valider ; les flèches ne changent pas de diapo */
  function surEntree(inp, f) { inp.addEventListener("keydown", e => { if (e.key === "Enter") f(); e.stopPropagation(); }); }

  /* ---------- écriture d'un nombre posé en colonnes : dernier caractère à xR ---------- */
  function ecrire(g, s, xR, y, cw, attrs = {}) {
    let x = xR; const st = attrs.style || "font-size:34px";
    const els = [];
    for (let i = s.length - 1; i >= 0; i--) {
      const ch = s[i];
      if (ch === ",") { els.push(T(g, x + cw / 2, y + 5, ",", { ...attrs, style: st + ";font-weight:700" })); continue; }
      if (ch !== " ") els.push(T(g, x, y, ch, { ...attrs, style: st }));
      x -= cw;
    }
    return els;
  }
  const trait = (g, x1, x2, y, attrs = {}) => S("line", { x1, y1: y, x2, y2: y, stroke: C.texte, "stroke-width": 2.5, ...attrs }, g);

  /* ---------- schémas en barres ---------- */
  function accolade(g, x1, x2, y, txt, coul = C.texte, bas) {
    const m = (x1 + x2) / 2, s = bas ? -1 : 1;
    S("path", { d: `M${x1},${y + 9 * s} Q${x1},${y} ${x1 + 9},${y} L${m - 8},${y} Q${m},${y} ${m},${y - 7 * s} Q${m},${y} ${m + 8},${y} L${x2 - 9},${y} Q${x2},${y} ${x2},${y + 9 * s}`, fill: "none", stroke: coul, "stroke-width": 2 }, g);
    etiquette(g, m, y - 17 * s, txt, coul);
  }
  function etiquette(g, x, y, txt, coul = C.texte, taille = 16) {
    const inc = txt === "?";
    return T(g, x, y, txt, { class: "lab gras", fill: inc ? C.rouge : coul, style: `font-size:${inc ? taille + 6 : taille}px` });
  }
  function barre(g, x, y, w, h, txt, fond, attrs = {}) {
    S("rect", { x, y, width: w, height: h, fill: fond, stroke: C.texte, "stroke-width": 2, ...attrs }, g);
    if (txt != null) etiquette(g, x + w / 2, y + h / 2, txt);
  }
  /* L : {tout, p1, p2, f} */
  function schemaPT(g, x, y, w, L) {
    const f = L.f || 0.58;
    accolade(g, x, x + w, y + 34, L.tout);
    barre(g, x, y + 46, w * f, 40, L.p1, "#d6e6f7");
    barre(g, x + w * f, y + 46, w * (1 - f), 40, L.p2, "#fbe3c8");
  }
  /* L : {grand, petit, ecart} */
  function schemaCMP(g, x, y, w, L) {
    const f = 0.6;
    barre(g, x, y + 10, w, 38, L.grand, "#d6e6f7");
    barre(g, x, y + 62, w * f, 38, L.petit, "#d6e6f7");
    barre(g, x + w * f, y + 62, w * (1 - f), 38, L.ecart, "#fff", { "stroke-dasharray": "6 5", stroke: C.orange });
  }
  /* L : {tout, part, n, toutes} */
  function schemaEG(g, x, y, w, L) {
    const n = L.n || 4, pw = w / n;
    accolade(g, x, x + w, y + 34, L.tout);
    for (let i = 0; i < n; i++) barre(g, x + i * pw, y + 46, pw, 40, (i === 0 || L.toutes) ? L.part : null, "#e3dcf5");
  }
  function schemaGenerique(svg, t) {
    svg.innerHTML = "";
    if (t === "pt") schemaPT(svg, 20, 0, 320, { tout: "tout", p1: "partie", p2: "partie" });
    if (t === "cmp") schemaCMP(svg, 20, 0, 320, { grand: "grande quantité", petit: "petite", ecart: "écart" });
    if (t === "eg") schemaEG(svg, 20, 0, 320, { tout: "tout", part: "part", n: 4 });
  }

  /* ================= titre ================= */
  (function () {
    const svg = $("#fig-titre");
    T(svg, 260, 140, "4,8 × 21,3", { fill: "#fff", style: "font-size:76px;font-weight:700" });
    T(svg, 260, 250, "= 1 022,4", { fill: "#ffd65c", style: "font-size:76px;font-weight:700" });
    T(svg, 260, 350, "?", { fill: "rgba(255,255,255,.85)", style: "font-size:90px;font-weight:700" });
  })();

  /* ================= vocabulaire : traduire une phrase ================= */
  (function () {
    const q = $("#voc-q"), inp = $("#voc-in"), ret = $("#voc-ret"), sc = compteur($("#voc-score"));
    let cur, essais;
    const NOMS = { s: "la somme", d: "la différence", p: "le produit", q: "le quotient" };
    function nouveau() {
      const t = choisir(["s", "d", "p", "q"]);
      let a, b;
      if (t === "q") { b = alea(2, 9); a = b * alea(3, 12); }
      else if (t === "p") { a = alea(3, 12); b = alea(2, 9); }
      else { a = alea(12, 60); b = alea(3, a - 4); }
      const val = { s: a + b, d: a - b, p: a * b, q: a / b };
      cur = { t, a, b, val };
      q.innerHTML = `${NOMS[t][0].toUpperCase() + NOMS[t].slice(1)} de ${a} ${t === "p" || t === "q" ? "par" : "et"} ${b}`;
      inp.value = ""; essais = 0; retour(ret, "Écris le calcul dans ta tête, puis tape le résultat.");
    }
    function verifier() {
      const v = lire(inp.value); if (isNaN(v)) { retour(ret, "Tape un nombre.", "ko"); return; }
      const { t, a, b, val } = cur;
      const signe = { s: "+", d: "−", p: "×", q: "÷" };
      if (egal(v, val[t])) { sc.juste(essais === 0); retour(ret, `Bravo ! ${NOMS[t][0].toUpperCase() + NOMS[t].slice(1)} de ${a} ${t === "p" || t === "q" ? "par" : "et"} ${b}, c’est ${a} ${signe[t]} ${b} = ${fr(val[t])}.`, "ok"); return; }
      essais++;
      const autre = ["s", "d", "p", "q"].find(o => o !== t && egal(v, val[o]));
      let h;
      if (autre) h = `Tu as calculé ${NOMS[autre]} (${a} ${signe[autre]} ${b}). Ici on demande ${NOMS[t]} : c’est le résultat d’une ${{ s: "addition", d: "soustraction", p: "multiplication", q: "division" }[t]}.`;
      else if (t === "q" && egal(v, b / a)) h = `Tu as inversé les nombres. « Le quotient de ${a} par ${b} » : ${a} est le dividende, on calcule ${a} ÷ ${b}.`;
      else h = `Ce n’est pas ça. ${NOMS[t][0].toUpperCase() + NOMS[t].slice(1)} : quelle opération ? Refais le calcul.`;
      if (essais >= 2) h += `<br>La réponse : ${a} ${signe[t]} ${b} = <b>${fr(val[t])}</b>.`;
      retour(ret, h + revoir("s-vocab", "Revoir le vocabulaire"), "ko");
    }
    $("#voc-ok").onclick = verifier; $("#voc-new").onclick = nouveau; surEntree(inp, verifier);
    nouveau();
  })();

  /* ================= addition posée (méthode) ================= */
  (function () {
    const svg = $("#fig-add"), cw = 48, xU = 300;
    T(svg, 310, 34, "35,8 + 6,47", { class: "lab gras", style: "font-size:26px" });
    const h = S("g", { "data-step": 1 }, svg);
    [["D", xU - cw], ["U", xU], ["d", xU + cw], ["c", xU + 2 * cw]].forEach(([l, x]) => T(h, x, 78, l, { class: "lab gras", fill: C.violet, style: "font-size:20px" }));
    T(h, 310, 520, "D dizaines · U unités · d dixièmes · c centièmes", { class: "lab petit", style: "font-size:16px" });
    S("line", { x1: xU + cw / 2, y1: 95, x2: xU + cw / 2, y2: 315, stroke: C.bleu, "stroke-width": 2, "stroke-dasharray": "6 6" }, svg);
    T(svg, xU + cw / 2 + 120, 112, "virgules alignées", { class: "lab gras", fill: C.bleu, style: "font-size:17px" });
    ecrire(svg, "35,8", xU + cw, 160, cw);
    const z = S("g", { "data-step": 2 }, svg); ecrire(z, "0", xU + 2 * cw, 160, cw, { fill: C.orange });
    ecrire(svg, "6,47", xU + 2 * cw, 220, cw);
    const c = S("g", { "data-step": 3 }, svg);
    T(c, xU - 2 * cw - 10, 220, "+", { style: "font-size:34px" });
    trait(c, xU - 2 * cw - 30, xU + 2 * cw + 24, 252);
    T(c, xU, 124, "1", { fill: C.rouge, style: "font-size:18px;font-weight:700" });
    T(c, xU - cw, 124, "1", { fill: C.rouge, style: "font-size:18px;font-weight:700" });
    ecrire(c, "42,27", xU + 2 * cw, 290, cw, { fill: C.vert });
    const f = S("g", { "data-step": 4 }, svg);
    T(f, 160, 380, "À ne pas faire :", { class: "lab gras", fill: C.rouge, style: "font-size:19px" });
    ecrire(f, "35,8", 390, 380, 34, { style: "font-size:26px" });
    ecrire(f, "6,47", 390, 420, 34, { style: "font-size:26px" });
    S("path", { d: "M300,360 L410,440 M410,360 L300,440", stroke: C.rouge, "stroke-width": 4 }, f);
    T(f, 310, 470, "Les derniers chiffres alignés : 8 dixièmes sous 7 centièmes !", { class: "lab", fill: C.rouge, style: "font-size:17px" });
  })();

  /* ================= exemples posés ================= */
  (function () {
    const cw = 40;
    let svg = $("#ex-add1"), xU = 170;
    T(svg, xU, 22, "1", { fill: C.rouge, style: "font-size:16px;font-weight:700", "data-step": 1 });
    T(svg, xU - cw, 22, "1", { fill: C.rouge, style: "font-size:16px;font-weight:700", "data-step": 1 });
    ecrire(svg, "35,8", xU + cw, 60, cw, { style: "font-size:30px" });
    ecrire(svg, "0", xU + 2 * cw, 60, cw, { style: "font-size:30px", fill: C.orange });
    ecrire(svg, "6,47", xU + 2 * cw, 115, cw, { style: "font-size:30px" });
    T(svg, xU - 2 * cw - 10, 115, "+", { style: "font-size:30px" });
    trait(svg, xU - 2 * cw - 30, xU + 2 * cw + 24, 145);
    const r1 = S("g", { "data-step": 1 }, svg); ecrire(r1, "42,27", xU + 2 * cw, 185, cw, { style: "font-size:30px", fill: C.vert });
    svg = $("#ex-add2");
    ecrire(svg, "12,", xU, 60, cw, { style: "font-size:30px" });
    ecrire(svg, "00", xU + 2 * cw, 60, cw, { style: "font-size:30px", fill: C.orange });
    ecrire(svg, "4,35", xU + 2 * cw, 115, cw, { style: "font-size:30px" });
    T(svg, xU - 2 * cw - 10, 115, "−", { style: "font-size:30px" });
    trait(svg, xU - 2 * cw - 30, xU + 2 * cw + 24, 145);
    const r2 = S("g", { "data-step": 2 }, svg); ecrire(r2, "7,65", xU + 2 * cw, 185, cw, { style: "font-size:30px", fill: C.vert });
    T(svg, 170, 228, "12 = 12,00", { class: "lab petit", fill: C.orange, style: "font-size:16px" });
  })();

  /* ================= À toi : poser une addition / soustraction ================= */
  (function () {
    const svg = $("#fig-al"), q = $("#al-q"), ret = $("#al-ret"), inp = $("#al-in"), sc = compteur($("#al-score"));
    const cw = 50, xU = 330, yA = 200, yB = 270;
    let A, B, op, o, pose, essais, fini;
    const dec2 = () => String(alea(0, 9) * 10 + alea(1, 9)).padStart(2, "0");
    function nouveau() {
      const t = choisir(["add", "add", "sub0", "sub"]);
      if (t === "add") { A = alea(10, 99) + "," + alea(1, 9); B = alea(1, 9) + "," + dec2(); if (Math.random() < .5) [A, B] = [B, A]; op = "+"; }
      else if (t === "sub0") { A = String(alea(10, 30)); B = alea(1, 9) + "," + dec2(); op = "−"; }
      else { A = alea(20, 60) + "," + alea(1, 9); B = alea(2, 15) + "," + dec2(); op = "−"; }
      const dA = nbDec(A), dB = nbDec(B);
      o = dA === dB ? dB + 1 : dA; // départ : B aligné à droite sous A (l'erreur tentante)
      pose = false; essais = 0; fini = false;
      q.textContent = `${A} ${op} ${B}`;
      inp.value = ""; $("#al-saisie").style.visibility = "hidden";
      $("#al-consigne").style.visibility = "visible";
      retour(ret, "Place le deuxième nombre sous le premier, comme sur ton cahier.");
      dessiner();
    }
    const val = s => parseFloat(s.replace(",", "."));
    const juste = () => arr(op === "+" ? val(A) + val(B) : val(A) - val(B));
    function dessiner(resultat) {
      svg.innerHTML = "";
      for (let p = -3; p <= 3; p++) S("rect", { x: xU + p * cw - cw / 2, y: 140, width: cw, height: 190, fill: p % 2 ? "#f3f6fa" : "#fff" }, svg);
      S("line", { x1: xU + cw / 2, y1: 130, x2: xU + cw / 2, y2: 420, stroke: C.bleu, "stroke-width": 2, "stroke-dasharray": "6 6" }, svg);
      T(svg, xU + cw / 2, 115, "ligne des virgules", { class: "lab gras", fill: C.bleu, style: "font-size:16px" });
      const dA = nbDec(A), dB = nbDec(B), dm = Math.max(dA, dB);
      ecrire(svg, A.includes(",") || !pose ? A : A + ",", xU + (A.includes(",") ? dA : 0) * cw, yA, cw, { style: "font-size:38px" });
      ecrire(svg, B, xU + (o - 0) * cw - (0) , yB, cw, { style: "font-size:38px", fill: pose ? C.texte : C.violet });
      T(svg, xU - 4 * cw, yB, op, { style: "font-size:38px" });
      if (pose) {
        const zA = dm - dA, zB = dm - dB;
        if (zA) ecrire(svg, "0".repeat(zA), xU + dm * cw, yA, cw, { style: "font-size:38px", fill: C.orange });
        if (zB) ecrire(svg, "0".repeat(zB), xU + dm * cw, yB, cw, { style: "font-size:38px", fill: C.orange });
        trait(svg, xU - 4 * cw - 20, xU + 3 * cw + 20, 310);
        if (zA || zB) T(svg, xU, 470, "Les zéros orange : même nombre de chiffres après la virgule.", { class: "lab", fill: C.orange, style: "font-size:17px" });
        if (resultat != null) {
          const s = fr(resultat).replace(/\s/g, ""), d = nbDec(s);
          ecrire(svg, s, xU + d * cw, 360, cw, { style: "font-size:38px", fill: C.vert });
        }
      }
    }
    function bouger(d) { if (pose) return; const dB = nbDec(B); o = Math.max(dB - 3, Math.min(dB + 3, o + d)); dessiner(); }
    $("#al-g").onclick = () => bouger(-1); $("#al-d").onclick = () => bouger(1);
    $("#al-pose").onclick = () => {
      if (pose) return;
      const dA = nbDec(A), dB = nbDec(B);
      if (o === dB) {
        pose = true; dessiner();
        $("#al-saisie").style.visibility = "visible"; $("#al-consigne").style.visibility = "hidden";
        retour(ret, "Bien posé : les virgules sont l’une sous l’autre. J’ai complété avec des zéros. Calcule maintenant (sur ton cahier si besoin).", "ok");
        inp.focus();
      } else if (o === dA) {
        retour(ret, "Tu as aligné les derniers chiffres, comme pour des nombres entiers. Avec des décimaux, ce sont les <b>virgules</b> qu’on aligne : unités sous unités, dixièmes sous dixièmes." + revoir("s-add", "Revoir la méthode"), "ko");
      } else {
        const ch = B.split(",")[0].slice(-1);
        retour(ret, `Regarde le chiffre des unités de ${B} : c’est ${ch}. Il doit être juste sous le chiffre des unités de ${A}, à gauche de la ligne bleue.`, "ko");
      }
    };
    function verifier() {
      if (!pose || fini) return;
      const v = lire(inp.value); if (isNaN(v)) { retour(ret, "Tape un nombre.", "ko"); return; }
      const R = juste();
      if (egal(v, R)) { fini = true; sc.juste(essais === 0); dessiner(R); retour(ret, `Bravo : ${A} ${op} ${B} = ${fr(R)}.`, "ok"); return; }
      essais++;
      const dA = A.replace(",", ""), dB = B.replace(",", "");
      const droite = op === "+" ? +dA + +dB : +dA - +dB;
      let h;
      const kv = puiss(v, R);
      if (kv) h = `Tes chiffres sont justes, mais la virgule est mal placée : ton résultat est ${fr(10 ** Math.abs(kv))} fois trop ${kv > 0 ? "grand" : "petit"}. La virgule du résultat se place sous les autres.`;
      else if (droite > 0 && chiffres(inp.value) === String(droite)) h = "Tes chiffres sont ceux d’une opération posée « à droite ». Les virgules doivent être alignées, et on complète avec des zéros.";
      else if (op === "−" && !A.includes(",") && egal(v, Math.floor(val(A)) - Math.floor(val(B)) + (val(B) - Math.floor(val(B))))) h = `Tu as recopié les chiffres après la virgule de ${B}. Mais ${A} = ${A},00 : il faut aussi soustraire ces ${nbDec(B) === 2 ? "centièmes" : "dixièmes"}.`;
      else if (egal(v, op === "+" ? Math.abs(val(A) - val(B)) : val(A) + val(B))) h = `Tu as fait une ${op === "+" ? "soustraction" : "addition"} : relis le signe.`;
      else {
        const k = [2, 1, 0, -1, -2, -3].find(k => egal(Math.abs(v - R), 10 ** k));
        h = k != null ? `Presque ! Il y a une erreur d’une unité au rang des <b>${RANG[k]}</b> : vérifie les retenues.` : "Ce n’est pas ça. Reprends la colonne de droite, puis avance vers la gauche sans oublier les retenues.";
      }
      if (essais >= 2) { h += `<br>La réponse : <b>${fr(R)}</b>.`; fini = true; dessiner(R); }
      retour(ret, h, "ko");
    }
    $("#al-ok").onclick = verifier; surEntree(inp, verifier);
    $("#al-new").onclick = nouveau;
    nouveau();
  })();

  /* ================= × 0,1 dans le tableau de numération ================= */
  (function () {
    const svg = $("#fig-x01");
    const NOMS = ["milliers", "centaines", "dizaines", "unités", "dixièmes", "centièmes", "millièmes"];
    const X = p => 60 + (3 - p) * 80 + 40;
    NOMS.forEach((n, i) => {
      S("rect", { x: 60 + i * 80, y: 40, width: 80, height: 40, fill: i < 4 ? C.clair : "#efecfa", stroke: C.gris, "stroke-width": 1.5 }, svg);
      S("rect", { x: 60 + i * 80, y: 80, width: 80, height: 130, fill: "#fff", stroke: C.gris, "stroke-width": 1.5 }, svg);
      T(svg, 100 + i * 80, 60, n, { class: "lab", style: "font-size:14px;font-weight:700" });
    });
    T(svg, 380, 160, ",", { fill: C.rouge, style: "font-size:60px;font-weight:700" });
    const gD = S("g", {}, svg), gZ = S("g", {}, svg);
    const l1 = T(svg, 320, 290, "", { class: "lab gras", style: "font-size:32px" });
    const l2 = T(svg, 320, 350, "", { class: "lab", fill: C.doux, style: "font-size:19px" });
    const l3 = T(svg, 320, 385, "", { class: "lab", fill: C.doux, style: "font-size:19px" });
    T(svg, 320, 440, "La virgule ne bouge pas : ce sont les chiffres qui changent de rang.", { class: "lab petit", style: "font-size:16px" });
    const POOL = [[45, 0], [32, -1], [527, 0], [8, 0], [36, -1], [125, -2], [904, -1], [7, 0], [64, 0]];
    let m, e, els = [];
    const fmt = (m, e) => { if (e >= 0) return fr(m * 10 ** e); const s = String(m).padStart(-e + 1, "0"); return fr(parseFloat(s.slice(0, s.length + e) + "." + s.slice(s.length + e))); };
    function placer(anim) {
      const ds = String(m).split("");
      if (!anim) {
        gD.innerHTML = ""; els = ds.map(d => { const t = T(gD, 0, 145, d, { class: "lab gras", fill: C.bleu, style: "font-size:46px" }); t.style.transition = "transform .7s ease"; return t; });
      }
      els.forEach((t, i) => { const p = e + ds.length - 1 - i; t.style.transform = `translate(${X(p)}px,0)`; });
      gZ.innerHTML = "";
      const top = e + ds.length - 1;
      setTimeout(() => { for (let p = Math.min(e, 0); p <= Math.max(top, 0); p++) if (p < e || p > top) { const z = T(gZ, X(p), 145, "0", { class: "lab gras", fill: C.gris, style: "font-size:46px" }); z.classList.add("enter"); } }, anim ? 650 : 0);
    }
    function nouveau() { let c; do c = choisir(POOL); while (c[0] === m && c[1] === e); [m, e] = c; placer(false); l1.textContent = fmt(m, e); l2.textContent = "Choisis une multiplication."; l3.textContent = ""; }
    document.querySelectorAll("#x01-btns [data-k]").forEach(b => b.onclick = () => {
      const k = +b.dataset.k, top = e + String(m).length - 1;
      if (top + k > 3 || e + k < -3) { l2.textContent = "Le tableau est trop petit pour ce calcul : essaie une autre multiplication."; l3.textContent = ""; return; }
      const avant = fmt(m, e); e += k; placer(true);
      l1.textContent = `${avant} × ${b.textContent.replace("× ", "")} = ${fmt(m, e)}`;
      const n = Math.abs(k);
      l2.textContent = k > 0 ? "Chaque chiffre avance d’un rang vers la gauche : il vaut 10 fois plus." : `Chaque chiffre recule de ${n} rang${n > 1 ? "s" : ""} vers la droite : c’est diviser par ${fr(10 ** n)}.`;
      l3.textContent = k < 0 ? "Le résultat est plus petit que le nombre de départ." : "";
    });
    $("#x01-new").onclick = nouveau;
    m = 45; e = 0; placer(false); l1.textContent = "45"; l2.textContent = "Clique sur « × 0,1 » pour voir 45 × 0,1.";
  })();

  /* ================= 0,4 × 0,3 avec des aires ================= */
  (function () {
    const svg = $("#fig-carre"), x0 = 90, y0 = 50, c = 44;
    const ia = $("#car-a"), ib = $("#car-b");
    function dessiner() {
      const a = +ia.value, b = +ib.value;
      svg.innerHTML = "";
      S("rect", { x: x0, y: y0, width: 10 * c, height: 10 * c, fill: "#fff" }, svg);
      for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) S("rect", { x: x0 + i * c, y: y0 + j * c, width: c, height: c, fill: (i + j) % 2 ? "#f6c48f" : "#f0b06c" }, svg);
      for (let i = 0; i <= 10; i++) {
        S("line", { x1: x0 + i * c, y1: y0, x2: x0 + i * c, y2: y0 + 10 * c, stroke: "#b8c6d8", "stroke-width": 1 }, svg);
        S("line", { x1: x0, y1: y0 + i * c, x2: x0 + 10 * c, y2: y0 + i * c, stroke: "#b8c6d8", "stroke-width": 1 }, svg);
      }
      S("rect", { x: x0, y: y0, width: 10 * c, height: 10 * c, fill: "none", stroke: C.fonce, "stroke-width": 3 }, svg);
      S("rect", { x: x0, y: y0, width: a * c, height: b * c, fill: "none", stroke: C.orange, "stroke-width": 4 }, svg);
      T(svg, x0 + a * c / 2, y0 - 20, fr(a / 10), { class: "lab gras", fill: C.orange, style: "font-size:22px" });
      T(svg, x0 - 30, y0 + b * c / 2, fr(b / 10), { class: "lab gras", fill: C.orange, style: "font-size:22px" });
      T(svg, x0 + 5 * c, y0 + 10 * c + 20, "1", { class: "lab gras", fill: C.fonce });
      T(svg, x0 + 10 * c + 18, y0 + 5 * c, "1", { class: "lab gras", fill: C.fonce });
      T(svg, 310, 545, `${fr(a / 10)} × ${fr(b / 10)} = ${a * b} centième${a * b > 1 ? "s" : ""} = ${fr(a * b / 100)}`, { class: "lab gras", style: "font-size:24px" });
    }
    ia.oninput = ib.oninput = dessiner;
    dessiner();
  })();

  /* ================= 3,7 × 2,9 posée ================= */
  (function () {
    const svg = $("#fig-mult"), cw = 50, xR = 420, st = { style: "font-size:38px" };
    const g0 = S("g", { "data-step": 2 }, svg);
    ecrire(g0, "3,7", xR, 100, cw, st);
    ecrire(g0, "2,9", xR, 160, cw, st);
    T(g0, xR - 4 * cw, 160, "×", st);
    trait(g0, xR - 4 * cw - 20, xR + 24, 192);
    T(g0, xR + 110, 130, "à droite !", { class: "lab gras", fill: C.rouge, style: "font-size:18px" });
    const g1 = S("g", { "data-step": 3 }, svg);
    ecrire(g1, "333", xR, 230, cw, st); T(g1, xR + 110, 230, "37 × 9", { class: "lab petit", style: "font-size:18px" });
    const g2 = S("g", { "data-step": 4 }, svg);
    ecrire(g2, "740", xR, 290, cw, st); T(g2, xR + 110, 290, "37 × 20", { class: "lab petit", style: "font-size:18px" });
    T(g2, xR - 4 * cw, 290, "+", st);
    trait(g2, xR - 4 * cw - 20, xR + 24, 322);
    ecrire(S("g", { "data-step": 4, "data-until": 5 }, svg), "1073", xR, 362, cw, { style: "font-size:38px", fill: C.vert });
    const g3 = S("g", { "data-step": 5 }, svg);
    ecrire(g3, "10,73", xR, 362, cw, { style: "font-size:38px", fill: C.vert });
    S("rect", { x: xR - 22, y: 76, width: 44, height: 48, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 3 }, g3);
    S("rect", { x: xR - 22, y: 136, width: 44, height: 48, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 3 }, g3);
    S("rect", { x: xR - cw - 22, y: 338, width: cw + 44, height: 48, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 3 }, g3);
    T(g3, 310, 430, "1 chiffre + 1 chiffre = 2 chiffres après la virgule", { class: "lab gras", fill: C.orange, style: "font-size:20px" });
    const g4 = S("g", { "data-step": 6 }, svg);
    T(g4, 310, 490, "10,73 est proche de 12 : c’est cohérent.", { class: "lab gras", fill: C.vert, style: "font-size:22px" });
  })();

  /* ================= À toi : où va la virgule ? ================= */
  (function () {
    const aide = $("#mu-aide"), q = $("#mu-q"), inp = $("#mu-in"), ret = $("#mu-ret"), sc = compteur($("#mu-score"));
    let cur, essais;
    const ecr = (p, i) => (p / 10 ** i).toFixed(i).replace(".", ",");
    function nouveau() {
      let p, r, i, j;
      do { p = alea(11, 99); r = choisir([alea(2, 9), alea(11, 99)]); i = alea(0, 2); j = alea(0, 2); } while (p % 10 === 0 || r % 10 === 0 || i + j === 0);
      const P = p * r, n = i + j;
      cur = { a: ecr(p, i), b: ecr(r, j), P, n, i, j, R: arr(P / 10 ** n) };
      aide.innerHTML = `On sait que <b>${p} × ${r} = ${fr(P)}</b>.`;
      q.textContent = `${cur.a} × ${cur.b} = ?`;
      inp.value = ""; essais = 0; retour(ret, "Sans poser : les chiffres sont ceux de " + fr(P) + ". Où mets-tu la virgule ?");
    }
    function verifier() {
      const v = lire(inp.value); if (isNaN(v)) { retour(ret, "Tape un nombre.", "ko"); return; }
      const { a, b, P, n, i, j, R } = cur;
      const oa = og(lire(a)), ob = og(lire(b)), ordre = `Ordre de grandeur : ${fr(oa)} × ${fr(ob)} = ${fr(arr(oa * ob))}.`;
      const brut = (P / 10 ** n).toFixed(n).replace(".", ","), zeros = brut !== fr(R).replace(/\s/g, "") ? ` (${brut} = ${fr(R)} : on supprime les zéros inutiles)` : "";
      if (egal(v, R)) { sc.juste(essais === 0); retour(ret, `Bravo ! ${i} + ${j} = ${n} chiffre${n > 1 ? "s" : ""} après la virgule : ${a} × ${b} = <b>${fr(R)}</b>${zeros}. ${ordre}`, "ok"); return; }
      essais++;
      const k = puiss(v, R), d = nbDec(inp.value.replace(/\s/g, ""));
      let h;
      if (k == null) h = `Les chiffres ne changent pas : ce sont ceux de ${fr(P)}. Seule la place de la virgule change.`;
      else if (d === Math.max(i, j) && i && j) h = `Tu as placé la virgule comme dans une addition. En multiplication, on <b>additionne</b> les chiffres après la virgule des deux facteurs : ${i} + ${j} = ${n}.`;
      else {
        h = `Ton résultat est ${fr(10 ** Math.abs(k))} fois trop ${k > 0 ? "grand" : "petit"}. Compte les chiffres après la virgule : ${i} dans ${a}, ${j} dans ${b}, donc ${n} dans le résultat.`;
        if (String(P).length <= n) h += " Il faut ajouter des zéros devant.";
      }
      h += "<br>" + ordre;
      if (essais >= 2) h += `<br>La réponse : <b>${fr(R)}</b>.`;
      retour(ret, h + revoir("s-multex", "Revoir les exemples"), "ko");
    }
    $("#mu-ok").onclick = verifier; $("#mu-new").onclick = nouveau; surEntree(inp, verifier);
    nouveau();
  })();

  /* ================= division : deux sens ================= */
  (function () {
    const svg = $("#fig-div");
    T(svg, 310, 40, "Valeur d’une part", { class: "lab gras", fill: C.bleu, style: "font-size:22px" });
    T(svg, 310, 72, "12 € partagés équitablement entre 4 amis", { class: "lab", style: "font-size:17px" });
    schemaEG(svg, 90, 90, 440, { tout: "12 €", part: "?", n: 4, toutes: true });
    T(svg, 310, 215, "12 ÷ 4 = 3 : chacun reçoit 3 €.", { class: "lab gras", fill: C.vert, style: "font-size:20px" });
    T(svg, 310, 310, "Nombre de parts", { class: "lab gras", fill: C.violet, style: "font-size:22px" });
    T(svg, 310, 342, "Une corde de 12 m coupée en morceaux de 3 m", { class: "lab", style: "font-size:17px" });
    schemaEG(svg, 90, 360, 440, { tout: "12 m", part: "3 m", n: 4, toutes: true });
    accolade(svg, 90, 200, 458, "3 m", C.texte, true);
    T(svg, 400, 500, "combien de morceaux ?", { class: "lab gras", fill: C.rouge, style: "font-size:18px" });
    T(svg, 310, 548, "12 ÷ 3 = 4 : il y a 4 morceaux.", { class: "lab gras", fill: C.vert, style: "font-size:20px" });
  })();

  /* ================= division posée, pas à pas ================= */
  function poserDivision(aStr, b, maxDec) {
    const [I, D = ""] = aStr.split(",");
    const flux = (I + D).split("").map(Number), nI = I.length, nOrig = flux.length;
    let k = 1; while (k < nI && parseInt(I.slice(0, k), 10) < b) k++;
    let P = parseInt(I.slice(0, k), 10), idx = k - 1;
    const ev = [];
    for (;;) {
      const q = Math.floor(P / b), r = P % b;
      ev.push({ P, q, r, idx, virgule: idx === nI, ajout: idx >= nOrig });
      const decs = idx - nI + 1;
      if (idx >= nOrig - 1 && (r === 0 || decs >= maxDec)) break;
      idx++; if (idx >= flux.length) flux.push(0);
      P = r * 10 + flux[idx];
    }
    return { I, D, flux, nI, nOrig, ev, b, aStr };
  }
  function quotientTexte(dv, n) {
    let s = "";
    dv.ev.slice(0, n).forEach(e => { if (e.virgule) s += ","; s += e.q; });
    return s;
  }
  function dessinerPotence(svg, dv, s, opt = {}) {
    svg.innerHTML = "";
    const cw = opt.cw || 46, x0 = opt.x0 || 80, y0 = opt.y0 || 90, rh = opt.rh || 58, fs = `font-size:${opt.fs || 36}px`;
    const nCol = dv.flux.length, xBar = x0 + nCol * cw - cw / 2 + 18;
    const n = dv.ev.length;
    // colonnes visibles du dividende : chiffres d'origine + zéros ajoutés déjà abaissés
    const vu = s >= n ? nCol : (s === 0 ? dv.nOrig : Math.max(dv.nOrig, dv.ev[Math.min(s, n - 1)].idx + 1));
    for (let i = 0; i < vu; i++) T(svg, x0 + i * cw, y0, String(dv.flux[i]), { style: fs, fill: i >= dv.nOrig ? C.orange : C.texte });
    if (vu > dv.nI) T(svg, x0 + (dv.nI - 1) * cw + cw / 2, y0 + 5, ",", { style: fs + ";font-weight:700", fill: dv.D ? C.texte : C.orange });
    // potence
    S("line", { x1: xBar, y1: y0 - 30, x2: xBar, y2: y0 + 30 + Math.max(2, n) * rh, stroke: C.texte, "stroke-width": 3 }, svg);
    S("line", { x1: xBar, y1: y0 + 28, x2: xBar + 190, y2: y0 + 28, stroke: C.texte, "stroke-width": 3 }, svg);
    T(svg, xBar + 30, y0, String(dv.b), { style: fs, "text-anchor": "start" });
    // quotient
    const qs = quotientTexte(dv, s);
    let qx = xBar + 30;
    for (const ch of qs) {
      if (ch === ",") { T(svg, qx - cw * 0.3, y0 + rh + 5, ",", { style: fs + ";font-weight:700", fill: C.vert }); continue; }
      T(svg, qx, y0 + rh, ch, { style: fs, fill: C.vert, "text-anchor": "start" }); qx += cw;
    }
    // la virgule s'écrit dès qu'on abaisse le chiffre des dixièmes
    const vIdx = dv.ev.findIndex(e => e.virgule);
    if (vIdx >= 0 && s === vIdx) T(svg, qx - cw * 0.3, y0 + rh + 5, ",", { style: fs + ";font-weight:700", fill: C.vert });
    if (opt.suite && s >= n && dv.ev[n - 1].r) T(svg, qx + 10, y0 + rh, "...", { style: fs, fill: C.vert, "text-anchor": "start" });
    // lignes : reste + chiffre abaissé
    for (let e = 0; e < Math.min(s, n); e++) {
      const y = y0 + (e + 1) * rh, ev = dv.ev[e];
      if (e + 1 < n) {
        const nx = dv.ev[e + 1];
        T(svg, x0 + (nx.idx - 1) * cw, y, String(ev.r), { style: fs });
        T(svg, x0 + nx.idx * cw, y, String(dv.flux[nx.idx]), { style: fs, fill: nx.ajout ? C.orange : C.texte });
      } else T(svg, x0 + ev.idx * cw, y, String(ev.r), { style: fs, fill: ev.r ? C.rouge : C.texte });
    }
  }
  function phraseEtape(dv, s) {
    const n = dv.ev.length;
    if (s === 0) return null;
    const e = dv.ev[s - 1];
    let h = `En ${e.P}, combien de fois ${dv.b} ? <b>${e.q}</b> fois (${e.q} × ${dv.b} = ${e.q * dv.b}), il reste <b>${e.r}</b>.`;
    if (s < n) {
      const nx = dv.ev[s];
      if (nx.ajout) h += ` Le reste n’est pas nul : j’ajoute un 0 au dividende et je l’abaisse.`;
      else h += ` J’abaisse le ${dv.flux[nx.idx]}.`;
      if (nx.virgule) h += ` C’est le chiffre des dixièmes : <b>j’écris la virgule au quotient</b>.`;
      if (e.q === 0 && s > 1) h += ` (J’ai écrit 0 au quotient : un chiffre à chaque chiffre abaissé.)`;
    }
    return h;
  }
  (function () {
    const svg = $("#fig-pot"), ret = $("#pot-ret");
    const INFOS = {
      "40,8|4": { og: "Ordre de grandeur : 40 ÷ 4 = 10.", fin: "Le reste est nul : la division s’arrête. 40,8 ÷ 4 = 10,2. Vérification : 10,2 × 4 = 40,8." },
      "3|4": { og: "3 < 4, donc le quotient commence par 0,", fin: "Le reste est nul : 3 ÷ 4 = 0,75." },
      "10|3": { og: "Ordre de grandeur : 9 ÷ 3 = 3.", fin: "Le reste 1 revient toujours : la division ne s’arrête jamais. 10 ÷ 3 ≈ 3,33 au centième." }
    };
    let cle = "40,8|4", dv, s;
    function charger(k) {
      cle = k; const [a, b] = k.split("|"); dv = poserDivision(a, +b, k === "10|3" ? 2 : 3); s = 0; maj();
      document.querySelectorAll("#pot-btns .btn").forEach(x => x.classList.toggle("sel", x.dataset.d === k));
    }
    function maj() {
      dessinerPotence(svg, dv, s, { suite: cle === "10|3", cw: 56, fs: 44, rh: 68, x0: 90, y0: 110 });
      const n = dv.ev.length;
      if (s === 0) retour(ret, INFOS[cle].og + " Clique sur « Étape suivante ».");
      else retour(ret, phraseEtape(dv, s) + (s >= n ? "<br><b>" + INFOS[cle].fin + "</b>" : ""), s >= n ? "ok" : "");
    }
    document.querySelectorAll("#pot-btns .btn").forEach(x => x.onclick = () => charger(x.dataset.d));
    $("#pot-suiv").onclick = () => { if (s < dv.ev.length) { s++; maj(); } };
    $("#pot-tout").onclick = () => { s = dv.ev.length; maj(); };
    $("#pot-zero").onclick = () => { s = 0; maj(); };
    charger(cle);
  })();

  /* ================= À toi : divise ================= */
  (function () {
    const svg = $("#fig-dv"), q = $("#dv-q"), inp = $("#dv-in"), ret = $("#dv-ret"), sc = compteur($("#dv-score"));
    let cur, essais, fini;
    function nouveau() {
      let b, m, a;
      do {
        b = alea(2, 9); m = alea(101, 2999);
        const avecZero = String(m).slice(0, -1).includes("0") || String(m).endsWith("0");
        if (!avecZero && Math.random() < 0.65) continue;
        if (m % 10 === 0 && m % 100 === 0) continue;
        a = m * b; // a en centièmes
        break;
      } while (true);
      const aNb = arr(a / 100), R = arr(m / 100);
      cur = { a: fr(aNb).replace(/\s/g, ""), aNb, b, R };
      q.textContent = `${fr(aNb)} ÷ ${b} = ?`;
      inp.value = ""; essais = 0; fini = false; svg.innerHTML = "";
      T(svg, 310, 280, "Pose la division sur ton cahier.", { class: "lab petit", style: "font-size:20px" });
      retour(ret, `Commence par un ordre de grandeur du quotient.`);
    }
    function montrer() {
      const dv = poserDivision(cur.a, cur.b, 4);
      dessinerPotence(svg, dv, dv.ev.length, { cw: 40, x0: 50, y0: 70, rh: 52, fs: 32 });
    }
    function verifier() {
      if (fini) return;
      const v = lire(inp.value); if (isNaN(v)) { retour(ret, "Tape un nombre.", "ko"); return; }
      const { aNb, b, R } = cur;
      if (egal(v, R)) { fini = true; sc.juste(essais === 0); montrer(); retour(ret, `Bravo : ${fr(aNb)} ÷ ${b} = <b>${fr(R)}</b>. Vérification : ${fr(R)} × ${b} = ${fr(aNb)}.`, "ok"); return; }
      essais++;
      const cR = chiffres(fr(R)), cV = chiffres(inp.value);
      const sansZero = [...cR].some((ch, i) => ch === "0" && (cR.slice(0, i) + cR.slice(i + 1)).replace(/^0+/, "") === cV);
      const k = puiss(v, R);
      let h;
      if (sansZero) h = "Il manque un <b>0 au quotient</b>. À chaque chiffre abaissé, j’écris un chiffre au quotient, même si c’est 0.";
      else if (k != null && k !== 0) h = `La virgule est mal placée : ton quotient est ${fr(10 ** Math.abs(k))} fois trop ${k > 0 ? "grand" : "petit"}. J’écris la virgule au quotient au moment où j’abaisse le chiffre des dixièmes. Ordre de grandeur : ${fr(og(aNb))} ÷ ${b} ≈ ${fr(arr(og(aNb) / b))}.`;
      else if (egal(v, arr(b / aNb))) h = `Tu as calculé ${b} ÷ ${fr(aNb)}. Le dividende est ${fr(aNb)} : c’est lui qu’on partage.`;
      else h = `Vérifie avec une multiplication : ${fr(v)} × ${b} = ${fr(arr(v * b))}, et pas ${fr(aNb)}.`;
      if (essais >= 2) { fini = true; montrer(); h += `<br>La réponse : <b>${fr(R)}</b> (la division posée est à droite).`; }
      retour(ret, h + revoir("s-divex", "Revoir la division pas à pas"), "ko");
    }
    $("#dv-ok").onclick = verifier; $("#dv-new").onclick = nouveau; surEntree(inp, verifier);
    nouveau();
  })();

  /* ================= À toi : le bon résultat sans poser ================= */
  (function () {
    const q = $("#og-q"), box = $("#og-choix"), ret = $("#og-ret"), sc = compteur($("#og-score"));
    let essais;
    function nouveau() {
      let ma, mb, ia, ib;
      do { ma = alea(12, 99); mb = alea(12, 99); ia = alea(0, 1); ib = alea(1, 2); } while (ma % 10 === 0 || mb % 10 === 0);
      if (Math.random() < .5) ma = alea(101, 999);
      if (ma % 10 === 0) ma++;
      const a = arr(ma / 10 ** ia), b = arr(mb / 10 ** ib), R = arr(ma * mb / 10 ** (ia + ib));
      const ks = melanger([1, -1, 2, -2]).slice(0, 3);
      const props = melanger([0, ...ks]);
      q.textContent = `${fr(a)} × ${fr(b)} = ?`;
      box.innerHTML = ""; essais = 0;
      const oa = og(a), ob = og(b), O = arr(oa * ob);
      retour(ret, "Arrondis chaque facteur à une valeur simple, puis calcule de tête.");
      props.forEach(k => {
        const bt = document.createElement("button"); bt.className = "btn"; bt.textContent = fr(arr(R * 10 ** k));
        bt.onclick = () => {
          if (k === 0) {
            sc.juste(essais === 0); bt.classList.add("bon"); box.querySelectorAll(".btn").forEach(x => x.disabled = true);
            retour(ret, `Bravo ! Ordre de grandeur : ${fr(a)} ≈ ${fr(oa)} et ${fr(b)} ≈ ${fr(ob)}, donc le produit est proche de ${fr(oa)} × ${fr(ob)} = <b>${fr(O)}</b>. Seul ${fr(R)} en est proche.`, "ok");
          } else {
            essais++; bt.classList.add("mauvais"); bt.disabled = true;
            retour(ret, `${fr(arr(R * 10 ** k))} est environ ${fr(10 ** Math.abs(k))} fois trop ${k > 0 ? "grand" : "petit"}. Ordre de grandeur : ${fr(oa)} × ${fr(ob)} = <b>${fr(O)}</b>. Cherche le résultat le plus proche de ${fr(O)}.` + revoir("s-controle", "Revoir la méthode"), "ko");
          }
        };
        box.appendChild(bt);
      });
    }
    $("#og-new").onclick = nouveau;
    nouveau();
  })();

  /* ================= schémas de la méthode ================= */
  ["pt", "cmp", "eg"].forEach((t, i) => schemaGenerique($("#sch-" + (i + 1)), t));

  /* ================= jus d'orange ================= */
  (function () {
    const svg = $("#fig-jus");
    const dessin = k => {
    svg.innerHTML = "";
    schemaEG(svg, 40, 60, 520, { tout: k >= 2 ? "1,5 L = 150 cL" : "1,5 L", part: "?", n: 8 });
    T(svg, 300, 200, "8 verres : 8 parts égales", { class: "lab", fill: C.violet, style: "font-size:19px" });
    T(svg, 300, 250, "On cherche une part : division.", { class: "lab gras", fill: C.vert, style: "font-size:20px" });
    };
    Diapo.surEtape("s-probex", dessin); dessin(0);
  })();

  /* ================= À toi : quel schéma, quelle opération ? ================= */
  (function () {
    const PB = [
      { txt: "Un livre coûte 12,5 € et un stylo 3,75 €. Combien paie-t-on pour les deux ?", t: "pt", op: "+", calc: "12,5 + 3,75", rep: 16.25, u: "€", L: { tout: "?", p1: "12,5 €", p2: "3,75 €" }, inc: "le tout", phrase: "On paie 16,25 € pour les deux." },
      { txt: "Une corde mesure 5 m. On en coupe 1,35 m. Quelle longueur de corde reste-t-il ?", t: "pt", op: "−", calc: "5 − 1,35", rep: 3.65, u: "m", L: { tout: "5 m", p1: "1,35 m", p2: "?" }, inc: "une partie", phrase: "Il reste 3,65 m de corde." },
      { txt: "Léa a 15,5 €. Elle a 3,5 € de plus que Tom. Combien Tom a-t-il ?", t: "cmp", op: "−", calc: "15,5 − 3,5", rep: 12, u: "€", L: { grand: "Léa : 15,5 €", petit: "Tom : ?", ecart: "3,5 €" }, inc: "la petite quantité", phrase: "Tom a 12 €.", piege: "Attention au piège : « de plus » ne veut pas dire addition ! Léa a plus que Tom : 15,5 € est la grande quantité, et on cherche la petite." },
      { txt: "Tom mesure 1,48 m. Sa sœur mesure 0,15 m de plus que lui. Combien mesure sa sœur ?", t: "cmp", op: "+", calc: "1,48 + 0,15", rep: 1.63, u: "m", L: { grand: "sa sœur : ?", petit: "Tom : 1,48 m", ecart: "0,15 m" }, inc: "la grande quantité", phrase: "Sa sœur mesure 1,63 m." },
      { txt: "Un cahier coûte 2,4 €. Combien coûtent 6 cahiers ?", t: "eg", op: "×", calc: "2,4 × 6", rep: 14.4, u: "€", L: { tout: "?", part: "2,4 €", n: 6, toutes: true }, inc: "le tout", phrase: "6 cahiers coûtent 14,4 €." },
      { txt: "Quatre amis se partagent équitablement 25 €. Combien chacun reçoit-il ?", t: "eg", op: "÷", calc: "25 ÷ 4", rep: 6.25, u: "€", L: { tout: "25 €", part: "?", n: 4 }, inc: "une part", phrase: "Chacun reçoit 6,25 €." },
      { txt: "Un paquet de 6 yaourts pèse 750 g. Combien pèse un yaourt ?", t: "eg", op: "÷", calc: "750 ÷ 6", rep: 125, u: "g", L: { tout: "750 g", part: "?", n: 6 }, inc: "une part", phrase: "Un yaourt pèse 125 g." },
      { txt: "Marc a couru 3,2 km et Sami 4,75 km. Combien de kilomètres Sami a-t-il couru de plus que Marc ?", t: "cmp", op: "−", calc: "4,75 − 3,2", rep: 1.55, u: "km", L: { grand: "Sami : 4,75 km", petit: "Marc : 3,2 km", ecart: "?" }, inc: "l’écart", phrase: "Sami a couru 1,55 km de plus que Marc.", piege: "On cherche l’écart entre les deux distances : c’est une soustraction, même si la question dit « de plus »." },
      { txt: "Une bouteille contient 1,5 L d’eau. On en boit 0,65 L. Combien en reste-t-il ?", t: "pt", op: "−", calc: "1,5 − 0,65", rep: 0.85, u: "L", L: { tout: "1,5 L", p1: "0,65 L", p2: "?" }, inc: "une partie", phrase: "Il reste 0,85 L d’eau." }
    ];
    const NOM = { pt: "une partie et le tout", cmp: "une comparaison", eg: "des parts égales" };
    const POURQUOI = { pt: "deux parties forment un tout", cmp: "on compare deux quantités", eg: "le tout est formé de parts égales" };
    const q = $("#ba-q"), ret = $("#ba-ret"), inp = $("#ba-in"), sc = compteur($("#ba-score"));
    const cartes = [...document.querySelectorAll("#ba-sch .carte")];
    let ordre = [], pi = -1, p, etape, essais, eCalc, fini;
    function nouveau() {
      if (!ordre.length) ordre = melanger(PB.map((_, i) => i)).filter(i => i !== pi);
      pi = ordre.shift(); p = PB[pi]; etape = 1; essais = 0; eCalc = 0; fini = false;
      q.textContent = p.txt;
      cartes.forEach(c => { c.classList.remove("bon", "mauvais"); schemaGenerique(c.querySelector("svg"), c.dataset.t); });
      document.querySelectorAll("#ba-op .btn").forEach(b => { b.classList.remove("bon", "mauvais"); b.disabled = false; });
      ["#ba-l2", "#ba-op", "#ba-saisie"].forEach(s => $(s).style.visibility = "hidden");
      inp.value = "";
      retour(ret, "Lis l’énoncé, repère la question, puis choisis le schéma qui représente la situation.");
    }
    cartes.forEach(c => c.onclick = () => {
      if (etape !== 1) return;
      if (c.dataset.t === p.t) {
        c.classList.add("bon"); cartes.forEach(x => x !== c && x.classList.remove("mauvais"));
        const svg = c.querySelector("svg"); svg.innerHTML = "";
        ({ pt: schemaPT, cmp: schemaCMP, eg: schemaEG })[p.t](svg, 20, 0, 320, p.L);
        etape = 2; ["#ba-l2", "#ba-op"].forEach(s => $(s).style.visibility = "visible");
        retour(ret, `Oui : ${POURQUOI[p.t]}. Sur le schéma, on cherche ${p.inc} (le « ? »). Quelle opération ?`, "ok");
      } else {
        essais++; c.classList.add("mauvais");
        retour(ret, `Ce n’est pas « ${NOM[c.dataset.t]} ». Ici, ${POURQUOI[p.t]}.`, "ko");
      }
    });
    document.querySelectorAll("#ba-op .btn").forEach(b => b.onclick = () => {
      if (etape !== 2) return;
      if (b.dataset.o === p.op) {
        b.classList.add("bon"); document.querySelectorAll("#ba-op .btn").forEach(x => x.disabled = true);
        etape = 3; $("#ba-saisie").style.visibility = "visible"; $("#ba-calc").textContent = p.calc; $("#ba-u").textContent = p.u;
        retour(ret, "Bonne opération. Calcule, puis contrôle avec un ordre de grandeur.", "ok"); inp.focus();
      } else {
        essais++; b.classList.add("mauvais"); b.disabled = true;
        const regle = { pt: "Je cherche le tout : addition. Je cherche une partie : soustraction.", cmp: "Je cherche l’écart ou la petite quantité : soustraction. Je cherche la grande quantité : addition.", eg: "Je cherche le tout : multiplication. Je cherche une part ou le nombre de parts : division." }[p.t];
        const piege = p.piege && b.dataset.o === "+" ? p.piege + "<br>" : "";
        retour(ret, piege + `On cherche ${p.inc}. ${regle}` + revoir("s-prob", "Revoir les schémas"), "ko");
      }
    });
    function verifier() {
      if (etape !== 3 || fini) return;
      const v = lire(inp.value); if (isNaN(v)) { retour(ret, "Tape un nombre.", "ko"); return; }
      if (egal(v, p.rep)) { fini = true; sc.juste(essais === 0); retour(ret, `Bravo ! ${p.calc} = ${fr(p.rep)}.<br>Je réponds par une phrase : <b>${p.phrase}</b>`, "ok"); return; }
      essais++; eCalc++;
      const k = puiss(v, p.rep);
      let h = k ? `Ton résultat est ${fr(10 ** Math.abs(k))} fois trop ${k > 0 ? "grand" : "petit"} : vérifie la place de la virgule.` : `Refais le calcul ${p.calc}, posé sur ton cahier.`;
      if (eCalc >= 2) { fini = true; h += `<br>La réponse : ${p.calc} = <b>${fr(p.rep)}</b>. ${p.phrase}`; }
      retour(ret, h, "ko");
    }
    $("#ba-ok").onclick = verifier; surEntree(inp, verifier);
    $("#ba-new").onclick = nouveau;
    nouveau();
  })();

  /* ================= valeur manquante : figure de la règle ================= */
  (function () {
    const svg = $("#fig-manq");
    T(svg, 270, 16, "15 − … = 8,4", { class: "lab gras", style: "font-size:20px" });
    schemaPT(svg, 50, 36, 440, { tout: "15", p1: "8,4", p2: "?", f: 0.56 });
    T(svg, 270, 145, "On cherche une partie : 15 − 8,4 = 6,6", { "data-step": 4, class: "lab", fill: C.vert, style: "font-size:17px" });
    T(svg, 270, 180, "6 × … = 13,8", { class: "lab gras", style: "font-size:20px" });
    schemaEG(svg, 50, 200, 440, { tout: "13,8", part: "?", n: 6, toutes: true });
    T(svg, 270, 310, "On cherche une part : 13,8 ÷ 6 = 2,3", { "data-step": 5, class: "lab", fill: C.vert, style: "font-size:17px" });
  })();

  /* ================= À toi : le nombre manquant ================= */
  (function () {
    const svg = $("#fig-mq"), q = $("#mq-q"), inp = $("#mq-in"), ret = $("#mq-ret"), sc = compteur($("#mq-score"));
    let cur, essais, fini;
    const d1 = () => arr(alea(11, 199) / 10), d2 = () => arr(alea(101, 999) / 100);
    function nouveau() {
      const f = choisir(["a+x", "x+a", "x-a", "a-x", "axx", "a/x", "x/a"]);
      let a, c, x, txt, calc, schema, eval_;
      if (f === "a+x" || f === "x+a") { a = d1(); x = d2(); c = arr(a + x); txt = f === "a+x" ? `${fr(a)} + … = ${fr(c)}` : `… + ${fr(a)} = ${fr(c)}`; calc = `${fr(c)} − ${fr(a)}`; schema = ["pt", { tout: fr(c), p1: fr(a), p2: "?" }]; eval_ = v => arr(a + v); }
      if (f === "x-a") { a = d1(); c = d2(); x = arr(a + c); txt = `… − ${fr(a)} = ${fr(c)}`; calc = `${fr(c)} + ${fr(a)}`; schema = ["pt", { tout: "?", p1: fr(c), p2: fr(a) }]; eval_ = v => arr(v - a); }
      if (f === "a-x") { c = d1(); x = d2(); a = arr(c + x); txt = `${fr(a)} − … = ${fr(c)}`; calc = `${fr(a)} − ${fr(c)}`; schema = ["pt", { tout: fr(a), p1: fr(c), p2: "?" }]; eval_ = v => arr(a - v); }
      if (f === "axx") { a = alea(2, 9); x = d1(); c = arr(a * x); txt = `${a} × … = ${fr(c)}`; calc = `${fr(c)} ÷ ${a}`; schema = ["eg", { tout: fr(c), part: "?", n: a, toutes: a <= 6 }]; eval_ = v => arr(a * v); }
      if (f === "a/x") { c = alea(2, 9); x = d1(); a = arr(c * x); txt = `${fr(a)} ÷ … = ${c}`; calc = `${fr(a)} ÷ ${c}`; schema = ["eg", { tout: fr(a), part: "?", n: c, toutes: c <= 6 }]; eval_ = v => arr(a / v); }
      if (f === "x/a") { a = alea(2, 9); c = d1(); x = arr(a * c); txt = `… ÷ ${a} = ${fr(c)}`; calc = `${fr(c)} × ${a}`; schema = ["eg", { tout: "?", part: fr(c), n: a, toutes: a <= 6 }]; eval_ = v => arr(v / a); }
      cur = { f, a, c, x, txt, calc, schema, eval_ };
      q.textContent = txt; inp.value = ""; essais = 0; fini = false; svg.innerHTML = "";
      T(svg, 300, 200, "Dessine le schéma sur ton cahier, ou clique sur « Montrer le schéma ».", { class: "lab petit", style: "font-size:17px" });
      retour(ret, "Quelle opération permet de trouver le nombre manquant ?");
    }
    function schema() {
      svg.innerHTML = "";
      const [t, L] = cur.schema;
      T(svg, 300, 40, cur.txt, { class: "lab gras", style: "font-size:26px" });
      const g = S("g", { transform: "translate(0,60) scale(1.5)" }, svg);
      ({ pt: schemaPT, eg: schemaEG })[t](g, 20, 0, 360, L);
      T(svg, 300, 260, t === "pt" ? "Une partie et le tout" : "Des parts égales", { class: "lab gras", fill: C.violet, style: "font-size:20px" });
    }
    $("#mq-sch").onclick = schema;
    function verifier() {
      if (fini) return;
      const v = lire(inp.value); if (isNaN(v)) { retour(ret, "Tape un nombre.", "ko"); return; }
      const { x, calc, txt, eval_, c } = cur;
      if (v === 0) { retour(ret, "0 ne convient pas : vérifie en remplaçant les pointillés par 0.", "ko"); return; }
      const rempl = txt.replace("…", fr(v));
      if (egal(v, x)) { fini = true; sc.juste(essais === 0); schema(); retour(ret, `Bravo : ${calc} = ${fr(x)}.<br>Je vérifie en remplaçant : ${rempl} ✓`, "ok"); return; }
      essais++;
      const r = eval_(v);
      let h = r < 0 ? `Je vérifie en remplaçant : ${rempl.split("=")[0]}… impossible, on ne peut pas enlever plus que ce qu’on a !` : `Je vérifie en remplaçant : ${rempl.split("=")[0]}= ${fr(r)}, et pas ${fr(c)}.`;
      h += " Regarde le schéma : le « ? » est-il le tout, une partie ou une part ?";
      schema();
      if (essais >= 2) { fini = true; h += `<br>La réponse : ${calc} = <b>${fr(x)}</b>.`; }
      retour(ret, h + revoir("s-manq", "Revoir la règle"), "ko");
    }
    $("#mq-ok").onclick = verifier; surEntree(inp, verifier);
    $("#mq-new").onclick = nouveau;
    nouveau();
  })();

  Diapo.demarrer();
})();
