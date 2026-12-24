/* Cours interactif — Les nombres entiers (6e) : tableau de numération, demi-droites, division posée */
(function () {
  const { S, T } = Diapo;
  const $ = s => document.querySelector(s);
  const C = { bleu: "#1f5fa8", vert: "#2e8b57", orange: "#d9822b", violet: "#6b5bb5", rouge: "#c4302b", jaune: "#d9a400", gris: "#8796aa", texte: "#1c2430", doux: "#5a6778" };
  const alea = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const choisir = t => t[Math.floor(Math.random() * t.length)];
  const melanger = t => { t = t.slice(); for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };
  const fr = x => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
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
  const entier = s => { s = String(s).trim().replace(/[\s  ]/g, ""); return /^\d+$/.test(s) ? +s : NaN; };
  /* QCM générique */
  function qcm(zone, opts, ligne, fin) {
    zone.innerHTML = ""; const d = document.createElement("div"); d.className = "choix" + (ligne ? " ligne" : ""); zone.appendChild(d);
    opts.forEach(o => { const b = document.createElement("button"); b.innerHTML = o.t; b.onclick = () => { if (o.bon) { b.classList.add("bon"); d.querySelectorAll("button").forEach(x => x.disabled = true); } else { b.classList.add("mauvais"); b.disabled = true; } fin(o); }; d.appendChild(b); });
  }

  /* ---------- rangs ---------- */
  const RC = ["unités", "dizaines", "centaines", "unités de mille", "dizaines de mille", "centaines de mille", "unités de millions", "dizaines de millions", "centaines de millions", "unités de milliards", "dizaines de milliards", "centaines de milliards"];
  const RN = ["unités", "dizaines", "centaines", "milliers", "dizaines de milliers", "centaines de milliers", "millions", "dizaines de millions", "centaines de millions", "milliards", "dizaines de milliards", "centaines de milliards"];
  const chiffreDe = (n, i) => Math.floor(n / Math.pow(10, i)) % 10;
  const nombreDe = (n, i) => Math.floor(n / Math.pow(10, i));

  /* ---------- tableau de numération ---------- */
  function tableNum(tab, n, hl, lec) {
    const s = String(n), L = s.length;
    let h = `<tr class="cl"><td colspan="3">Classe des milliards</td><td colspan="3" class="sep">Classe des millions</td><td colspan="3" class="sep">Classe des milliers</td><td colspan="3" class="sep">Classe des unités</td></tr><tr class="rg">`;
    for (let j = 11; j >= 0; j--) h += `<td${j % 3 === 2 && j < 11 ? ' class="sep"' : ""}>${"CDU"[2 - j % 3]}</td>`;
    h += `</tr><tr class="ch">`;
    for (let j = 11; j >= 0; j--) {
      const cls = [j % 3 === 2 && j < 11 ? "sep" : ""];
      if (hl && j === hl.i) cls.push(hl.t === "chiffre" ? "chiffre" : "nombre");
      else if (hl && hl.t === "nombre" && j > hl.i && j < L) cls.push("nombre");
      h += `<td data-j="${j}" class="${cls.join(" ")}">${j < L ? s[L - 1 - j] : ""}</td>`;
    }
    tab.innerHTML = h + "</tr>";
    if (lec) tab.querySelectorAll("tr.ch td").forEach(td => td.onclick = () => {
      const j = +td.dataset.j; if (j >= L) return;
      tableNum(tab, n, { i: j, t: "chiffre" }, lec);
      tab.querySelectorAll("tr.ch td").forEach(x => { const k = +x.dataset.j; if (k > j && k < L) x.classList.add("nombre"); });
      lec.innerHTML = `<b>${chiffreDe(n, j)}</b> est le chiffre des <b>${RC[j]}</b> ; le nombre de ${RN[j]} est <b>${fr(nombreDe(n, j))}</b> (en bleu et jaune).`;
    });
  }

  /* ---------- nombres en lettres (orthographe à traits d'union) ---------- */
  const UN = ["zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix", "onze", "douze", "treize", "quatorze", "quinze", "seize"];
  const DIZ = { 2: "vingt", 3: "trente", 4: "quarante", 5: "cinquante", 6: "soixante" };
  function deux(n) {
    if (n < 17) return [UN[n]];
    if (n < 20) return ["dix", UN[n - 10]];
    if (n < 70) { const d = Math.floor(n / 10), u = n % 10; return u === 0 ? [DIZ[d]] : u === 1 ? [DIZ[d], "et", "un"] : [DIZ[d], UN[u]]; }
    if (n < 80) return n === 71 ? ["soixante", "et", "onze"] : ["soixante", ...deux(n - 60)];
    return n === 80 ? ["quatre", "vingts"] : ["quatre", "vingt", ...deux(n - 80)];
  }
  function trois(n, finale) {
    const c = Math.floor(n / 100), r = n % 100, w = [];
    if (c === 1) w.push("cent"); else if (c > 1) w.push(UN[c], r === 0 && finale ? "cents" : "cent");
    if (r) w.push(...deux(r));
    if (!finale && w[w.length - 1] === "vingts") w[w.length - 1] = "vingt";
    return w;
  }
  function lettres(n) {
    if (n === 0) return "zéro";
    const mi = Math.floor(n / 1e9), mo = Math.floor(n / 1e6) % 1000, k = Math.floor(n / 1000) % 1000, r = n % 1000, out = [];
    if (mi) out.push(trois(mi, true).join("-") + " milliard" + (mi > 1 ? "s" : ""));
    if (mo) out.push(trois(mo, true).join("-") + " million" + (mo > 1 ? "s" : ""));
    const bas = [];
    if (k) bas.push(...(k === 1 ? [] : trois(k, false)), "mille");
    if (r) bas.push(...trois(r, true));
    if (bas.length) out.push(bas.join("-"));
    return out.join(" ");
  }

  /* ---------- demi-droite graduée ---------- */
  function axe(svg, o) {
    /* o : {x0, x1, y, n (nb d'intervalles), lab: i => texte|null, fs} */
    const X = i => o.x0 + i * (o.x1 - o.x0) / o.n;
    S("line", { x1: o.x0 - (o.avant || 0), x2: o.x1 + 40, y1: o.y, y2: o.y, stroke: C.texte, "stroke-width": 3 }, svg);
    S("path", { d: `M${o.x1 + 52},${o.y} l-14,-8 l0,16 z`, fill: C.texte }, svg);
    for (let i = 0; i <= o.n; i++) {
      S("line", { x1: X(i), x2: X(i), y1: o.y - 10, y2: o.y + 10, stroke: C.texte, "stroke-width": 2.5 }, svg);
      const l = o.lab(i); if (l != null) T(svg, X(i), o.y + 30, String(l), { class: "lab gras", style: `font-size:${o.fs || 20}px`, fill: o.coul ? o.coul(i) : C.texte });
    }
    return X;
  }
  function point(svg, x, y, nom, coul) {
    S("line", { x1: x - 8, y1: y - 8, x2: x + 8, y2: y + 8, stroke: coul || C.rouge, "stroke-width": 3.5 }, svg);
    S("line", { x1: x - 8, y1: y + 8, x2: x + 8, y2: y - 8, stroke: coul || C.rouge, "stroke-width": 3.5 }, svg);
    T(svg, x, y - 26, nom, { class: "lab gras", fill: coul || C.rouge, style: "font-size:21px" });
  }

  /* ---------- division posée ---------- */
  function etapesDiv(a, b) {
    const d = String(a).split("").map(Number), st = [];
    let i = 0, p = d[0];
    while (p < b && i < d.length - 1) { i++; p = p * 10 + d[i]; }
    for (;;) {
      const q = Math.floor(p / b), prod = q * b, r = p - prod;
      st.push({ fin: i, p, q, prod, r });
      if (i === d.length - 1) break;
      i++; p = r * 10 + d[i];
    }
    return st;
  }
  function poser(svg, a, b, n, o = {}) {
    vider(svg);
    const cw = o.cw || 26, rh = o.rh || 34, x0 = o.x0 || 60, y0 = o.y0 || 50, sa = String(a), L = sa.length, st = etapesDiv(a, b);
    const ecrit = (txt, finCol, row, coul) => { const s = String(txt); for (let k = 0; k < s.length; k++) T(svg, x0 + (finCol - s.length + 1 + k) * cw + cw / 2, y0 + row * rh, s[k], { class: "lab", style: `font-size:${cw * 0.95}px;font-family:'Fira Mono',monospace`, fill: coul || C.texte }); };
    ecrit(sa, L - 1, 0);
    const bx = x0 + L * cw + 14;
    S("line", { x1: bx, x2: bx, y1: y0 - rh * .6, y2: y0 + Math.max(2, 2 * st.length) * rh, stroke: C.texte, "stroke-width": 2.5 }, svg);
    S("line", { x1: bx, x2: bx + Math.max(String(b).length, String(Math.floor(a / b)).length) * cw + 24, y1: y0 + rh * .45, y2: y0 + rh * .45, stroke: C.texte, "stroke-width": 2.5 }, svg);
    T(svg, bx + 12, y0, String(b), { class: "lab", style: `font-size:${cw * 0.95}px;font-family:'Fira Mono',monospace`, "text-anchor": "start" });
    let qt = "";
    st.slice(0, n).forEach((e, s) => {
      qt += e.q;
      const rowP = 2 * s + 1, w = String(e.prod).length;
      ecrit(e.prod, e.fin, rowP, C.bleu);
      T(svg, x0 + (e.fin - w) * cw + cw / 2, y0 + rowP * rh, "−", { class: "lab", fill: C.bleu, style: `font-size:${cw}px` });
      S("line", { x1: x0 + (e.fin - Math.max(w, String(e.p).length) + 1) * cw - 4, x2: x0 + (e.fin + 1) * cw + 2, y1: y0 + rowP * rh + rh * .48, y2: y0 + rowP * rh + rh * .48, stroke: C.texte, "stroke-width": 1.5 }, svg);
      const der = s === st.length - 1;
      if (der) ecrit(e.r, e.fin, rowP + 1, C.vert);
      else { ecrit(String(e.r) === "0" && e.fin > 0 ? "0" : e.r, e.fin, rowP + 1, C.texte); ecrit(sa[e.fin + 1], e.fin + 1, rowP + 1, C.orange); }
    });
    if (n) T(svg, bx + 12, y0 + rh, qt, { class: "lab gras", style: `font-size:${cw * 0.95}px;font-family:'Fira Mono',monospace`, fill: C.rouge, "text-anchor": "start" });
    if (o.legende && n >= st.length) T(svg, (o.W || 400) / 2, y0 + (2 * st.length + 1.2) * rh, o.legende, { class: "lab gras", fill: C.vert, style: "font-size:18px" });
    return st.length;
  }

  /* ================= Titre ================= */
  (function () {
    const g = $("#fig-titre"), ch = "5378074", w = 56, x0 = 30;
    for (let i = 0; i < 7; i++) {
      const x = x0 + i * w + (i >= 1 ? 16 : 0) + (i >= 4 ? 16 : 0);
      S("rect", { x, y: 110, width: w - 6, height: 70, rx: 8, fill: i === 4 ? "#ffd65c" : i < 5 ? "#ffffff30" : "#ffffff12", stroke: "#fff", "stroke-width": 2 }, g);
      T(g, x + (w - 6) / 2, 147, ch[i], { class: "lab gras", fill: i === 4 ? "#1c2430" : "#fff", style: "font-size:40px" });
    }
    T(g, x0 + 4 * w + 32 + 25, 212, "chiffre des centaines", { class: "lab gras", fill: "#ffd65c", style: "font-size:17px" });
    S("path", { d: `M${x0},96 Q${x0},80 ${x0 + 20},80 L${x0 + 5 * w + 12},80 Q${x0 + 5 * w + 32},80 ${x0 + 5 * w + 32},96`, fill: "none", stroke: "#9cc3f5", "stroke-width": 3 }, g);
    T(g, x0 + 2.6 * w + 16, 56, "nombre de centaines ?", { class: "lab gras", fill: "#9cc3f5", style: "font-size:20px" });
  })();

  /* ================= I. Tableau de numération ================= */
  (function () {
    const tab = $("#tn-1"), inp = $("#tn-1-in"), lec = $("#tn-1-lec");
    const maj = () => { const n = entier(inp.value); if (isNaN(n) || n > 999999999999) { lec.textContent = "Écris un nombre entier (12 chiffres au plus)."; return; } tableNum(tab, n, null, lec); lec.textContent = `${fr(n)} : clique sur un chiffre.`; };
    inp.addEventListener("input", maj); inp.addEventListener("keydown", e => e.stopPropagation());
    maj();
    const t2 = $("#tn-2"), l2 = $("#tn-2-lec"), N = 5378074;
    Diapo.surEtape("s-chiffre", k => {
      const hl = [null, { i: 0, t: "chiffre" }, { i: 3, t: "chiffre" }, { i: 6, t: "chiffre" }, { i: 4, t: "nombre" }, { i: 2, t: "nombre" }][Math.min(k, 5)];
      tableNum(t2, N, hl, l2);
      l2.innerHTML = hl ? (hl.t === "chiffre" ? `Le chiffre des ${RC[hl.i]} est <b>${chiffreDe(N, hl.i)}</b>.` : `Le nombre de ${RN[hl.i]} : tout ce qui est à gauche, ${RN[hl.i]} comprises → <b>${fr(nombreDe(N, hl.i))}</b>.`) : "Clique sur un chiffre pour lire son rang.";
      if (k >= 6) { tableNum(t2, N, { i: 2, t: "chiffre" }, l2); t2.querySelectorAll("tr.ch td").forEach(x => { const j = +x.dataset.j; if (j > 2 && j < 7) x.classList.add("nombre"); }); l2.innerHTML = "Chiffre des centaines : <b>0</b> ; nombre de centaines : <b>53 780</b>."; }
    });
  })();

  /* ================= À toi : chiffre ou nombre ================= */
  (function () {
    const tab = $("#tn-3"), q = $("#cj-q"), ret = $("#cj-ret"), inp = $("#cj-in"), sc = compteur($("#cj-score"));
    let n, i, type, premier, fini;
    function nouveau() {
      const L = alea(5, 10); n = alea(1, 9); for (let k = 1; k < L; k++) n = n * 10 + (Math.random() < .2 ? 0 : alea(0, 9));
      i = alea(1, Math.min(L - 2, 8)); type = choisir(["chiffre", "nombre"]); premier = true; fini = false; inp.value = "";
      $("#cj-n").textContent = fr(n);
      q.innerHTML = type === "chiffre" ? `Quel est le <b>chiffre des ${RC[i]}</b> ?` : `Quel est le <b>nombre de ${RN[i]}</b> ?`;
      tableNum(tab, n, null, null); tab.style.visibility = "hidden";
      retour(ret, "Le chiffre : un seul chiffre, à un rang. Le nombre : tout ce qui est à gauche, ce rang compris.");
    }
    function verifier() {
      if (fini) return;
      const r = entier(inp.value); if (isNaN(r)) { retour(ret, "Écris un nombre entier.", "ko"); return; }
      const bon = type === "chiffre" ? chiffreDe(n, i) : nombreDe(n, i);
      if (r === bon) { fini = true; sc.juste(premier); tableNum(tab, n, { i, t: type }, null); tab.style.visibility = ""; retour(ret, `Bravo ! ${type === "chiffre" ? `Le chiffre des ${RC[i]} est ${bon}.` : `Le nombre de ${RN[i]} est ${fr(bon)}.`}`, "ok"); return; }
      premier = false; tab.style.visibility = ""; let h;
      if (type === "nombre" && r === chiffreDe(n, i)) h = `Tu as donné le <b>chiffre</b> des ${RC[i]}. Le <b>nombre</b> de ${RN[i]}, c’est tout ce qui est à gauche, ce rang compris.`;
      else if (type === "chiffre" && r === nombreDe(n, i)) h = `Tu as donné le <b>nombre</b> de ${RN[i]}. Le <b>chiffre</b> des ${RC[i]}, c’est un seul chiffre.`;
      else if ([i - 1, i + 1].some(j => j >= 0 && r === (type === "chiffre" ? chiffreDe(n, j) : nombreDe(n, j)))) h = "Tu t’es décalé d’un rang. Place le nombre dans le tableau de numération, en partant des unités à droite.";
      else h = "Regarde le nombre placé dans le tableau de numération ci-dessous, en partant des unités à droite.";
      retour(ret, h + revoir("s-chiffre", "Revoir les exemples"), "ko");
    }
    $("#cj-ok").onclick = verifier; surEntree(inp, verifier); $("#cj-autre").onclick = nouveau;
    nouveau();
  })();

  /* ================= I. Lettres : convertisseur ================= */
  (function () {
    const inp = $("#lt-in"), out = $("#lt-out");
    const maj = () => { const n = entier(inp.value); out.textContent = isNaN(n) || n > 999999999999 ? "…" : lettres(n); };
    inp.addEventListener("input", maj); inp.addEventListener("keydown", e => e.stopPropagation());
    maj();
  })();

  /* ================= I. Décomposition : figure ================= */
  Diapo.surEtape("s-decomp", k => {
    const svg = vider($("#fig-dec")), d = [3, 2, 4, 8], v = ["3 000", "200", "40", "8"], cv = ["3 × 1 000", "2 × 100", "4 × 10", "8"], col = [C.violet, C.orange, C.vert, C.bleu];
    T(svg, 60, 40, "3 248", { class: "lab gras", style: "font-size:30px", "text-anchor": "start" });
    d.forEach((c, i) => {
      const x = 330 + i * 220;
      S("rect", { x: x - 26, y: 14, width: 52, height: 52, rx: 8, fill: "#fff", stroke: col[i], "stroke-width": 3 }, svg);
      T(svg, x, 41, String(c), { class: "lab gras", fill: col[i], style: "font-size:30px" });
      T(svg, x, 84, RC[3 - i], { class: "lab", fill: C.doux, style: "font-size:14px" });
      if (k >= 1) T(svg, x, 120, v[i], { class: "lab gras", fill: col[i], style: "font-size:24px" });
      if (k >= 2) T(svg, x, 160, cv[i], { class: "lab gras", fill: col[i], style: "font-size:22px" });
      if (i < 3 && k >= 1) T(svg, x + 110, 120, "+", { class: "lab", style: "font-size:24px" });
      if (i < 3 && k >= 2) T(svg, x + 110, 160, "+", { class: "lab", style: "font-size:22px" });
    });
    if (k >= 1) T(svg, 60, 120, "additive :", { class: "lab", style: "font-size:18px", "text-anchor": "start" });
    if (k >= 2) T(svg, 60, 160, "canonique :", { class: "lab", style: "font-size:18px", "text-anchor": "start" });
  });

  /* ================= À toi : écrire et décomposer ================= */
  (function () {
    const q = $("#ej-q"), zone = $("#ej-zone"), ret = $("#ej-ret"), sc = compteur($("#ej-score"));
    let premier, fini;
    const nonNuls = n => String(n).replace(/0/g, "");
    function saisie(lab, bon, exp, diag) {
      zone.innerHTML = `<div class="saisie">${lab} <input id="ej-in" inputmode="numeric" autocomplete="off"> <button class="btn pri" id="ej-ok">Vérifier</button></div>`;
      const inp = $("#ej-in"), v = () => {
        if (fini) return; const r = entier(inp.value);
        if (isNaN(r)) { retour(ret, "Écris un nombre entier.", "ko"); return; }
        if (r === bon) { fini = true; sc.juste(premier); retour(ret, "Bravo ! " + exp, "ok"); return; }
        premier = false; retour(ret, (diag(r) || "Ce n’est pas ça. Utilise le tableau de numération.") + revoir("s-decomp", "Revoir le cours"), "ko");
      };
      $("#ej-ok").onclick = v; surEntree(inp, v); inp.focus();
    }
    function variantes(txt, n) {
      const V = [];
      if (/vingts/.test(txt)) V.push([txt.replace("vingts", "vingt"), "Ici, vingt est multiplié (quatre-vingts) et n’est suivi d’aucun nombre : il prend un s."]);
      else if (/quatre-vingt-/.test(txt)) V.push([txt.replace("quatre-vingt-", "quatre-vingts-"), "Quatre-vingt est suivi d’un autre nombre : pas de s."]);
      if (/cents/.test(txt)) V.push([txt.replace("cents", "cent"), "Cent est multiplié et n’est suivi d’aucun nombre : il prend un s."]);
      else if (/[a-z]-cent-/.test(txt)) V.push([txt.replace(/([a-z])-cent-/, "$1-cents-"), "Cent est suivi d’un autre nombre : pas de s."]);
      if (/mille/.test(txt) && n >= 2000) V.push([txt.replace("mille", "milles"), "Mille est toujours invariable : jamais de s."]);
      if (/millions/.test(txt)) V.push([txt.replace("millions", "million"), "Million est un nom : il prend un s au pluriel."]);
      if (/ million/.test(txt)) V.push([txt.replace(/ million(s?) /, "-million$1-"), "Pas de trait d’union autour de million : c’est un nom."]);
      if (/-/.test(txt)) V.push([txt.replace(/-/g, " "), "Tous les éléments sont reliés par des traits d’union (sauf autour de million et milliard)."]);
      return V.filter(([t]) => t !== txt);
    }
    function nouveau() {
      premier = true; fini = false;
      const t = choisir(["lettres", "lettres", "qcm", "qcm", "canon", "nombre"]);
      if (t === "lettres") {
        const n = choisir([alea(2, 9) * 100000 + alea(1, 9) * 10, alea(1, 9) * 1000000 + alea(1, 99) * 1000, alea(11, 99) * 1000 + alea(1, 9), alea(2, 9) * 10000000 + alea(2, 9) * 1000 + alea(1, 9) * 100]);
        q.innerHTML = `Écris en chiffres : <b>${lettres(n)}</b>`;
        saisie("", n, `${lettres(n)} s’écrit ${fr(n)}.`, r => nonNuls(r) === nonNuls(n) ? "Les chiffres non nuls sont bons, mais il manque (ou il y a trop) de zéros. Place chaque partie dans le tableau de numération : un zéro dans chaque rang vide." : null);
      } else if (t === "qcm") {
        let n, V;
        do { n = choisir([alea(2, 9) * 100 + 80000, alea(2, 9) * 100, 80 * 1000 + alea(2, 9) * 100, alea(2, 9) * 1000000 + alea(2, 9) * 100, alea(2, 9) * 1000 + 80, alea(2, 9) * 100000 + alea(2, 9) * 1000 + alea(21, 79)]); V = variantes(lettres(n), n); } while (V.length < 2);
        const pris = melanger(V).slice(0, 2);
        q.innerHTML = `Comment s’écrit <b>${fr(n)}</b> en lettres ?`;
        qcm(zone, melanger([{ t: lettres(n), bon: true }, ...pris.map(([tx, why]) => ({ t: tx, why }))]), false, o => {
          if (fini) return;
          if (o.bon) { fini = true; sc.juste(premier); retour(ret, "Bravo ! " + lettres(n) + ".", "ok"); }
          else { premier = false; retour(ret, o.why + revoir("s-lettres", "Revoir la règle"), "ko"); }
        });
      } else if (t === "canon") {
        const rangs = melanger([0, 1, 2, 3, 4, 5, 6]).slice(0, alea(3, 4)).sort((a, b) => b - a), co = rangs.map(() => alea(1, 9));
        const n = rangs.reduce((s, r, i) => s + co[i] * Math.pow(10, r), 0);
        q.innerHTML = `Quel nombre est égal à <b>${rangs.map((r, i) => r ? `(${co[i]} × ${fr(Math.pow(10, r))})` : co[i]).join(" + ")}</b> ?`;
        saisie("", n, `${fr(n)} : ${rangs.map((r, i) => `${co[i]} au rang des ${RC[r]}`).join(", ")}, et des zéros ailleurs.`, r => nonNuls(r) === nonNuls(n) ? "Attention aux rangs vides : il faut y écrire des zéros. Place chaque chiffre à son rang dans le tableau." : null);
      } else {
        const n = alea(10000, 999999), p = choisir([2, 3]), base = Math.pow(10, p), qq = Math.floor(n / base), r = n % base;
        q.innerHTML = `Complète : <b>${fr(n)} = … × ${fr(base)} + ${r}</b>`;
        saisie("", qq, `${fr(n)} = ${fr(qq)} × ${fr(base)} + ${r} : le nombre de ${RN[p]} est ${fr(qq)}.`, x => x === chiffreDe(n, p) ? `C’est le chiffre des ${RC[p]}. Ici, on cherche le nombre de ${RN[p]} : tout ce qui est à gauche, ce rang compris.` : null);
      }
      retour(ret, "");
    }
    $("#ej-autre").onclick = nouveau;
    nouveau();
  })();

  /* ================= II. Fleuves ================= */
  (function () {
    const F = [["Rhin", 1233], ["Loire", 1006], ["Rhône", 812], ["Seine", 777], ["Garonne", 647]];
    const zone = $("#fl-cartes"), suite = $("#fl-suite");
    let n = 0, faits = [];
    function raz() {
      n = 0; faits = []; zone.innerHTML = ""; suite.textContent = "";
      melanger(F.map((f, i) => i)).forEach(i => {
        const b = document.createElement("button"); b.textContent = `${F[i][0]} ${fr(F[i][1])}`;
        b.onclick = () => {
          if (b.classList.contains("place")) return;
          if (i === n) { b.classList.add("place"); faits.push(`${F[i][0]} ${fr(F[i][1])}`); n++; suite.innerHTML = faits.join(" &gt; ") + (n < 5 ? " &gt; …" : " ✔"); suite.style.color = ""; }
          else { b.classList.add("non"); setTimeout(() => b.classList.remove("non"), 800); suite.innerHTML = (faits.length ? faits.join(" &gt; ") + " &gt; " : "") + `<span style="color:var(--rouge)">${F[i][0]} n’est pas le plus long des fleuves restants.</span>`; }
        };
        zone.appendChild(b);
      });
    }
    Diapo.surEtape("s-comparer", k => { if (k >= 5 && n < 5) { zone.querySelectorAll("button").forEach(b => b.classList.add("place")); suite.innerHTML = F.map(f => `${f[0]} ${fr(f[1])}`).join(" &gt; "); n = 5; } if (k < 4) raz(); });
    raz();
  })();

  /* ================= II. Encadrer : figure ================= */
  Diapo.surEtape("s-encadrer", k => {
    const svg = vider($("#fig-enc")), base = 6072000;
    const X = axe(svg, { x0: 120, x1: 1060, y: 120, n: 4, avant: 60, fs: 21, lab: i => (i === 2 || (i === 3 && k >= 1) || (i === 1 && k >= 2) || i === 0 || i === 4) ? fr(base - 2 + i) : null, coul: i => i === 2 ? C.texte : i === 1 || i === 3 ? C.vert : C.gris });
    S("circle", { cx: X(2), cy: 120, r: 9, fill: C.rouge }, svg);
    if (k >= 1) { S("path", { d: `M${X(2)},100 Q${(X(2) + X(3)) / 2},50 ${X(3)},100`, fill: "none", stroke: C.vert, "stroke-width": 3 }, svg); T(svg, (X(2) + X(3)) / 2, 50, "+ 1", { class: "lab gras", fill: C.vert, style: "font-size:20px" }); }
    if (k >= 2) { S("path", { d: `M${X(2)},100 Q${(X(1) + X(2)) / 2},50 ${X(1)},100`, fill: "none", stroke: C.vert, "stroke-width": 3 }, svg); T(svg, (X(1) + X(2)) / 2, 50, "− 1", { class: "lab gras", fill: C.vert, style: "font-size:20px" }); }
    T(svg, 590, 200, "Deux entiers qui se suivent sont séparés de 1.", { class: "lab", fill: C.doux, style: "font-size:17px" });
  });

  /* ================= À toi : comparer et encadrer ================= */
  (function () {
    const q = $("#cpj-q"), zone = $("#cpj-zone"), ret = $("#cpj-ret"), sc = compteur($("#cpj-score"));
    let premier, fini;
    const nb = L => { let n = alea(1, 9); for (let k = 1; k < L; k++) n = n * 10 + alea(0, 9); return n; };
    function nouveau() {
      premier = true; fini = false; retour(ret, "");
      const t = choisir(["comp", "comp", "comp", "enc", "enc"]);
      if (t === "comp") {
        let a, b, piege;
        if (Math.random() < .5) { const L = alea(4, 7); a = alea(7, 9) * Math.pow(10, L - 1) + alea(0, Math.pow(10, L - 1) - 1); b = alea(1, 3) * Math.pow(10, L) + alea(0, Math.pow(10, L) - 1); piege = "long"; }
        else { const L = alea(5, 8), s = String(nb(L)).split(""), j = alea(1, L - 1); const t2 = s.slice(); let d1 = +s[j], d2; do { d2 = alea(0, 9); } while (d2 === d1); t2[j] = String(d2); for (let k = j + 1; k < L; k++) t2[k] = String(alea(0, 9)); a = +s.join(""); b = +t2.join(""); piege = j; }
        if (Math.random() < .5) [a, b] = [b, a];
        const sig = a < b ? "<" : a > b ? ">" : "=";
        q.innerHTML = `Compare : <b>${fr(a)}</b> … <b>${fr(b)}</b>`;
        qcm(zone, ["<", "=", ">"].map(s => ({ t: s, bon: s === sig })), true, o => {
          if (fini) return;
          if (o.bon) { fini = true; sc.juste(premier); retour(ret, `Bravo ! ${fr(a)} ${sig === "<" ? "&lt;" : "&gt;"} ${fr(b)}.`, "ok"); return; }
          premier = false;
          const la = String(a).length, lb = String(b).length;
          retour(ret, (la !== lb ? `Compte d’abord les chiffres : ${fr(a)} en a ${la}, ${fr(b)} en a ${lb}. Celui qui en a le plus est le plus grand, même si son premier chiffre est plus petit.` : `Ils ont autant de chiffres : compare de gauche à droite jusqu’au premier chiffre qui diffère (rang des ${RC[la - 1 - piege]}).`) + revoir("s-comparer", "Revoir la méthode"), "ko");
        });
      } else {
        const z = alea(2, 4), n = (alea(11, 999) * 10 + alea(1, 9)) * Math.pow(10, z), sens = choisir(["précède", "suit"]), nn = Math.random() < .3 ? n - 1 : n;
        const bon = sens === "précède" ? nn - 1 : nn + 1;
        q.innerHTML = `Quel est l’entier qui <b>${sens}</b> <b>${fr(nn)}</b> ?`;
        zone.innerHTML = `<div class="saisie"><input id="cpj-in" inputmode="numeric" autocomplete="off"> <button class="btn pri" id="cpj-ok">Vérifier</button></div>`;
        const inp = $("#cpj-in"), v = () => {
          if (fini) return; const r = entier(inp.value); if (isNaN(r)) { retour(ret, "Écris un nombre entier.", "ko"); return; }
          if (r === bon) { fini = true; sc.juste(premier); retour(ret, `Bravo ! ${sens === "précède" ? `${fr(bon)} &lt; ${fr(nn)}` : `${fr(nn)} &lt; ${fr(bon)}`}.`, "ok"); return; }
          premier = false; let h;
          if (r === (sens === "précède" ? nn + 1 : nn - 1)) h = `Celui qui ${sens === "précède" ? "précède vient juste avant : on enlève 1" : "suit vient juste après : on ajoute 1"}.`;
          else if (Math.abs(r - bon) % 1000 === 0 || Math.abs(r - bon) % 100 === 0) h = "Quand on enlève 1 à un nombre qui se termine par des zéros, on « emprunte » : les zéros de la fin deviennent des 9 et le premier chiffre non nul diminue de 1.";
          else h = `L’entier qui ${sens} ${fr(nn)} est à 1 de distance.`;
          retour(ret, h + revoir("s-encadrer", "Revoir la méthode"), "ko");
        };
        $("#cpj-ok").onclick = v; surEntree(inp, v); inp.focus();
      }
    }
    $("#cpj-autre").onclick = nouveau;
    nouveau();
  })();

  /* ================= III. Demi-droite : figure ================= */
  (function () {
    const svg = $("#fig-dd"); let P = null, kk = 0;
    const x0 = 150, u = 140;
    function dessin() {
      vider(svg);
      const X = axe(svg, { x0, x1: x0 + 6 * u, y: 110, n: 6, lab: i => i });
      if (kk >= 1) T(svg, x0, 168, "origine", { class: "lab", fill: C.bleu, style: "font-size:17px" });
      if (kk >= 1) T(svg, x0 + 6 * u + 50, 82, "sens", { class: "lab", fill: C.bleu, style: "font-size:17px" });
      S("path", { d: `M${X(3)},88 L${X(3)},80 L${X(4)},80 L${X(4)},88`, fill: "none", stroke: C.bleu, "stroke-width": 2 }, svg);
      if (kk >= 1) T(svg, (X(3) + X(4)) / 2, 64, "unité", { class: "lab", fill: C.bleu, style: "font-size:17px" });
      point(svg, X(2), 110, "A", C.violet); point(svg, X(5), 110, "B", C.violet);
      if (P != null) { point(svg, X(P), 110, "", C.rouge); T(svg, X(P), 190, `P(${P})`, { class: "lab gras", fill: C.rouge, style: "font-size:20px" }); }
    }
    svg.addEventListener("click", e => { const p = Diapo.point(svg, e), i = Math.round((p.x - x0) / u); if (i >= 0 && i <= 6) { P = i; dessin(); } });
    Diapo.surEtape("s-droite", k => { kk = k; if (k < 2) P = null; dessin(); });
    dessin();
  })();

  /* ================= III. Graduations manquantes ================= */
  Diapo.surEtape("s-grad", k => {
    const svg = vider($("#fig-gr"));
    const X = axe(svg, { x0: 200, x1: 1000, y: 100, n: 4, avant: 120, fs: 24, lab: i => i === 0 ? 40 : i === 4 ? 80 : k >= 8 ? 40 + 10 * i : null, coul: i => i === 0 || i === 4 ? C.texte : C.vert });
    if (k >= 2) { S("path", { d: `M${X(0)},134 L${X(0)},142 L${X(4)},142 L${X(4)},134`, fill: "none", stroke: C.orange, "stroke-width": 2.5 }, svg); T(svg, (X(0) + X(4)) / 2, 160, "écart : 80 − 40 = 40", { class: "lab gras", fill: C.orange, style: "font-size:18px" }); }
    if (k >= 4) for (let i = 0; i < 4; i++) { S("path", { d: `M${X(i)},82 Q${(X(i) + X(i + 1)) / 2},30 ${X(i + 1)},82`, fill: "none", stroke: C.violet, "stroke-width": 2.5 }, svg); T(svg, (X(i) + X(i + 1)) / 2, 36, k >= 6 ? "+10" : String(i + 1), { class: "lab gras", fill: C.violet, style: "font-size:18px" }); }
  });

  /* ================= À toi : lire une abscisse ================= */
  (function () {
    const svg = $("#fig-dj"), q = $("#dj-q"), ret = $("#dj-ret"), inp = $("#dj-in"), sc = compteur($("#dj-score"));
    let pb, premier, fini;
    function dessin(sol) {
      vider(svg);
      const { a, s, n, i1, i2, ip } = pb;
      const X = axe(svg, { x0: 90, x1: 1060, y: 120, n, avant: 40, fs: 20, lab: i => i === i1 || i === i2 ? fr(a + i * s) : sol && i !== ip ? fr(a + i * s) : null, coul: i => i === i1 || i === i2 ? C.texte : C.vert });
      point(svg, X(ip), 120, "M"); if (sol) T(svg, X(ip), 150, fr(a + ip * s), { class: "lab gras", fill: C.rouge, style: "font-size:20px" });
    }
    function nouveau() {
      const s = choisir([2, 5, 10, 20, 25, 50, 100, 200, 500, 1000]), n = alea(10, 14), a = s * choisir([0, alea(1, 30)]);
      let i1, i2, ip; do { i1 = alea(0, 4); i2 = i1 + alea(2, 5); ip = alea(0, n); } while (i2 > n || ip === i1 || ip === i2);
      pb = { s, n, a, i1, i2, ip }; premier = true; fini = false; inp.value = "";
      q.innerHTML = "Lis l’abscisse du point M.";
      dessin(false); retour(ret, "Commence par trouver la valeur d’un intervalle : écart ÷ nombre d’intervalles.");
    }
    function verifier() {
      if (fini) return;
      const r = entier(inp.value); if (isNaN(r)) { retour(ret, "Écris un nombre entier.", "ko"); return; }
      const { a, s, i1, i2, ip } = pb, v1 = a + i1 * s, v2 = a + i2 * s, bon = a + ip * s;
      if (r === bon) { fini = true; sc.juste(premier); dessin(true); retour(ret, `Bravo ! Écart ${fr(v2)} − ${fr(v1)} = ${fr(v2 - v1)}, ${i2 - i1} intervalles : ${fr(v2 - v1)} ÷ ${i2 - i1} = ${fr(s)}. Donc M(${fr(bon)}).`, "ok"); return; }
      premier = false; let h;
      if (r === v1 + (ip - i1)) h = "Chaque graduation ne vaut pas forcément 1 : calcule d’abord la valeur d’un intervalle.";
      else if ((v2 - v1) % (i2 - i1 + 1) === 0 && r === v1 + (ip - i1) * (v2 - v1) / (i2 - i1 + 1)) h = `Tu as compté les traits au lieu des intervalles : entre ${fr(v1)} et ${fr(v2)}, il y a ${i2 - i1} intervalles.`;
      else h = `Un intervalle vaut (${fr(v2)} − ${fr(v1)}) ÷ ${i2 - i1}. Compte ensuite les intervalles jusqu’à M.`;
      retour(ret, h + revoir("s-grad", "Revoir la méthode"), "ko");
    }
    $("#dj-ok").onclick = verifier; surEntree(inp, verifier); $("#dj-autre").onclick = nouveau;
    nouveau();
  })();

  /* ================= À toi : opérations ================= */
  (function () {
    const q = $("#oj-q"), zone = $("#oj-choix"), ret = $("#oj-ret"), sc = compteur($("#oj-score"));
    const OPS = ["une addition", "une soustraction", "une multiplication"];
    const PB = [
      () => { const a = alea(25, 80), b = alea(5, 20); return [`Léo a ${a} billes. Il en donne ${b} à sa sœur. Combien lui en reste-t-il ?`, 1, "On retire des billes : c’est une soustraction."]; },
      () => { const a = alea(5, 9), b = alea(12, 30); return [`Une boîte contient ${b} œufs. Combien y a-t-il d’œufs dans ${a} boîtes ?`, 2, "On ajoute plusieurs fois le même nombre : c’est une multiplication."]; },
      () => { const a = alea(120, 300), b = alea(50, 200); return [`Un livre coûte ${a} € et un jeu ${b} €. Combien coûtent-ils ensemble ?`, 0, "On réunit deux prix pour calculer un total : c’est une addition."]; },
      () => { const a = alea(130, 160), b = alea(140, 175); return [`Tom mesure ${a} cm et sa mère ${b} cm. Quel est l’écart entre leurs tailles ?`, 1, "On calcule un écart : c’est une soustraction."]; },
      () => { const a = alea(3, 8); return [`Un billet de cinéma coûte 9 €. Combien paient ${a} amis pour y aller ensemble ?`, 2, "On ajoute plusieurs fois 9 € : c’est une multiplication."]; },
      () => { const a = alea(200, 500), b = alea(100, 300); return [`Un village a ${a} habitants ; ${b} personnes viennent s’y installer. Combien d’habitants a-t-il maintenant ?`, 0, "On ajoute des habitants : c’est une addition."]; }
    ];
    const VOC = [
      () => { const a = alea(6, 12), b = alea(3, 9); return [`Dans ${a} × ${b} = ${a * b}, comment appelle-t-on ${a * b} ?`, ["le produit", "la somme", "un facteur", "la différence"], 0, { 2: `${a} et ${b} sont les facteurs ; le résultat est le produit.`, 1: "La somme est le résultat d’une addition." }]; },
      () => { const a = alea(20, 60), b = alea(5, 19); return [`Dans ${a} − ${b} = ${a - b}, comment appelle-t-on ${a - b} ?`, ["la différence", "la somme", "le produit", "un terme"], 0, { 3: `${a} et ${b} sont les termes ; le résultat est la différence.`, 1: "La somme est le résultat d’une addition." }]; },
      () => { const a = alea(20, 60), b = alea(5, 19); return [`Dans ${a} + ${b} = ${a + b}, comment appelle-t-on ${a} et ${b} ?`, ["les termes", "les facteurs", "les sommes", "les produits"], 0, { 1: "Les facteurs sont les nombres d’une multiplication." }]; },
      () => { const a = alea(6, 12), b = alea(3, 9); return [`Dans ${a} × ${b} = ${a * b}, comment appelle-t-on ${a} et ${b} ?`, ["les facteurs", "les termes", "les produits", "les quotients"], 0, { 1: "Les termes sont les nombres d’une addition ou d’une soustraction." }]; },
      () => [`Laquelle de ces opérations ne change pas de résultat si on échange les deux nombres ?`, ["12 + 5 et 12 × 5", "12 − 5", "toutes", "aucune"], 0, { 1: "12 − 5 = 7 mais 5 − 12 ne donne pas 7 : on ne peut pas échanger dans une soustraction.", 2: "Ce n’est pas vrai pour la soustraction." }]
    ];
    function nouveau() {
      let premier = true, fini = false; retour(ret, "");
      if (Math.random() < .55) {
        const [txt, bon, exp] = choisir(PB)();
        q.innerHTML = `${txt}<br><b>Quelle opération faut-il faire ?</b>`;
        qcm(zone, OPS.map((o, i) => ({ t: o, bon: i === bon, i })), false, o => { if (fini) return; if (o.bon) { fini = true; sc.juste(premier); retour(ret, "Bravo ! " + exp, "ok"); } else { premier = false; retour(ret, ["L’addition sert à ajouter, réunir, calculer un total.", "La soustraction sert à retirer, calculer un écart.", "La multiplication sert à ajouter plusieurs fois le même nombre."][o.i] + " Est-ce le cas ici ?" + revoir("s-ops", "Revoir la règle"), "ko"); } });
      } else {
        const [txt, opts, bon, why] = choisir(VOC)();
        q.innerHTML = txt;
        qcm(zone, melanger(opts.map((o, i) => ({ t: o, bon: i === bon, i }))), false, o => { if (fini) return; if (o.bon) { fini = true; sc.juste(premier); retour(ret, "Bravo !", "ok"); } else { premier = false; retour(ret, (why[o.i] || "Relis le tableau des définitions.") + revoir("s-ops", "Revoir les définitions"), "ko"); } });
      }
    }
    $("#oj-autre").onclick = nouveau;
    nouveau();
  })();

  /* ================= V. Division posée de la fiche ================= */
  Diapo.surEtape("s-division", k => { poser($("#fig-div"), 12589, 20, Math.max(0, Math.min(3, k - 2)), { x0: 60, y0: 40, cw: 28, rh: 34, W: 400, legende: k >= 6 ? "quotient 629, reste 9" : "" }); });

  /* ================= À toi : division euclidienne ================= */
  (function () {
    const svg = $("#fig-vj"), q = $("#vj-q"), ret = $("#vj-ret"), iq = $("#vj-q-in"), ir = $("#vj-r-in"), sc = compteur($("#vj-score"));
    let a, b, premier, fini;
    function nouveau() {
      b = choisir([alea(3, 9), alea(11, 25)]);
      do { a = alea(100, 9999); } while (a % b === 0 && Math.random() < .7);
      premier = true; fini = false; iq.value = ir.value = "";
      q.textContent = `${fr(a)} ÷ ${b}`;
      poser(svg, a, b, 0, { x0: 60, y0: 60, cw: 30, rh: 40, W: 520 });
      retour(ret, "Pose la division sur ton cahier, puis donne le quotient et le reste.");
    }
    function verifier() {
      if (fini) return;
      const x = entier(iq.value), y = entier(ir.value);
      if (isNaN(x) || isNaN(y)) { retour(ret, "Écris le quotient et le reste (des nombres entiers).", "ko"); return; }
      const Q = Math.floor(a / b), R = a % b;
      if (x === Q && y === R) { fini = true; sc.juste(premier); poser(svg, a, b, 9, { x0: 60, y0: 60, cw: 30, rh: 40, W: 520 }); retour(ret, `Bravo ! ${fr(a)} = ${b} × ${fr(Q)} + ${R}, avec ${R} &lt; ${b}.`, "ok"); return; }
      premier = false; let h;
      if (b * x + y === a && y >= b) h = `L’égalité ${fr(a)} = ${b} × ${fr(x)} + ${y} est juste, mais le reste ${y} n’est pas inférieur à ${b} : le quotient est trop petit.`;
      else if (x === R && y === Q) h = "Tu as inversé le quotient et le reste.";
      else if (x === Q) h = `Le quotient est juste. Le reste vaut ${fr(a)} − ${b} × ${fr(Q)}.`;
      else if (b * x > a) h = `${b} × ${fr(x)} = ${fr(b * x)}, c’est plus que ${fr(a)} : le quotient est trop grand.`;
      else h = `Vérifie avec l’égalité : ${fr(a)} = ${b} × quotient + reste, avec reste &lt; ${b}.`;
      retour(ret, h + revoir("s-division", "Revoir la méthode"), "ko");
    }
    $("#vj-ok").onclick = verifier; surEntree(iq, verifier); surEntree(ir, verifier); $("#vj-autre").onclick = nouveau;
    nouveau();
  })();

  Diapo.demarrer();
})();
