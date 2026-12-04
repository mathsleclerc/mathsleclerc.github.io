/* Cours interactif — Triangles (6e) : figures, activités et constructions guidées */
(function () {
  const { S, T, nb } = Diapo;
  const K = window.Constr;
  const { C, U, DEG, dist, add, sub, mul, unit, milieu, ang, polar, f, normPi, croix, nomPt, pt, seg, cercle, droite, arcD, arcAngle, angleDroitEntre, tiret,
    interCercles, interDroites, centreCirc, mesure, posSvg, retour, revoir, atelier } = K;
  const $ = s => document.querySelector(s);
  const alea = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const choisir = t => t[Math.floor(Math.random() * t.length)];
  const melanger = t => { t = t.slice(); for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };
  const LETTRES = "ABCDEFGHIJKLMNPRSTUVXYZ".split("");
  const trois = () => melanger(LETTRES).slice(0, 3);
  const angH = s => `<span class="ang">${s}</span>`;
  function compteur(el) { let ok = 0, tot = 0; return { juste(p) { tot++; if (p) ok++; el.textContent = `Réussis du premier coup : ${ok} / ${tot}`; } }; }
  function surEntree(inp, fn) { inp.addEventListener("keydown", e => { if (e.key === "Enter") fn(); e.stopPropagation(); }); }

  /* secteur d'angle (le plus petit) en X, entre les directions th1 et th2 */
  function secteur(g, X, th1, th2, r, coul, opac = .3) {
    let d = normPi(th2 - th1), a0 = th1; if (d < 0) { a0 = th2; d = -d; }
    const p = polar(X, r, a0), q = polar(X, r, a0 + d);
    S("path", { d: `M${f(X[0])},${f(X[1])} L${f(p[0])},${f(p[1])} A${r},${r} 0 0 1 ${f(q[0])},${f(q[1])} Z`, fill: coul, opacity: opac }, g);
    S("path", { d: arcD(X, r, a0, a0 + d), fill: "none", stroke: coul, "stroke-width": 2.5 }, g);
  }
  /* étiquette d'angle sur la bissectrice */
  function etiqAngle(g, X, p, q, txt, coul = C.texte, r = 52, taille = 17) {
    const a = ang(X, p), b = ang(X, q), m = a + normPi(b - a) / 2, P = polar(X, r, m);
    return T(g, P[0], P[1], txt, { class: "lab gras", fill: coul, style: `font-size:${taille}px` });
  }
  function codeAngle(g, X, p, q, n = 1, coul = C.texte, r = 26) { for (let k = 0; k < n; k++) arcAngle(g, X, p, q, r + k * 6, { stroke: coul }); }
  /* nom d'un sommet, placé à l'extérieur du triangle */
  function nomExt(g, X, G, txt, attrs = {}) { const u = unit(sub(X, G)); return T(g, X[0] + u[0] * 26, X[1] + u[1] * 26, txt, { class: "lab gras", style: "font-style:italic;font-size:22px", ...attrs }); }
  const centre3 = (a, b, c) => [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3];
  function triangle(g, P, noms, attrs = {}) {
    const [a, b, c] = P, G = centre3(a, b, c);
    S("path", { d: `M${f(a[0])},${f(a[1])} L${f(b[0])},${f(b[1])} L${f(c[0])},${f(c[1])} Z`, fill: "none", stroke: C.texte, "stroke-width": 2.5, "stroke-linejoin": "round", ...attrs }, g);
    if (noms) P.forEach((X, i) => nomExt(g, X, G, noms[i]));
  }
  /* triangle de forme exacte à partir de ses angles : base [gauche, droite], sommet en haut ; ajusté dans une boîte */
  function formeAngles(aG, aD, boite) {
    const G0 = [0, 0], D0 = [1, 0];
    const H0 = interDroites(G0, [Math.cos(aG * DEG), -Math.sin(aG * DEG)], D0, [-Math.cos(aD * DEG), -Math.sin(aD * DEG)]);
    const xs = [0, 1, H0[0]], ys = [0, H0[1]];
    const w = Math.max(...xs) - Math.min(...xs), h = -Math.min(...ys);
    const k = Math.min(boite.w / w, boite.h / h), x0 = boite.x + (boite.w - w * k) / 2 - Math.min(...xs) * k, y0 = boite.y + boite.h - (boite.h - h * k) / 2;
    const t = p => [x0 + p[0] * k, y0 + p[1] * k];
    return [t(G0), t(D0), t(H0)];
  }

  /* ================= titre ================= */
  (function () {
    const svg = $("#fig-titre");
    const A = [80, 360], B = [420, 360], Cc = [150, 110];
    S("path", { d: `M${A} L${B} L${Cc} Z`, fill: "none", stroke: "rgba(255,255,255,.7)", "stroke-width": 3, "stroke-dasharray": "10 8" }, svg);
    T(svg, A[0] + 48, A[1] - 28, "90°", { fill: "#ffd65c", style: "font-size:30px;font-weight:700" });
    T(svg, B[0] - 70, B[1] - 22, "60°", { fill: "#ffd65c", style: "font-size:30px;font-weight:700" });
    T(svg, Cc[0] + 12, Cc[1] + 70, "50°", { fill: "#ffd65c", style: "font-size:30px;font-weight:700" });
    T(svg, 330, 170, "?", { fill: "#fff", style: "font-size:110px;font-weight:700" });
  })();

  /* ================= vocabulaire ================= */
  (function () {
    const svg = $("#fig-vocab"), A = [100, 470], B = [520, 470], Cc = [240, 150], G = centre3(A, B, Cc);
    function dessin(k) {
      svg.innerHTML = "";
      if (k >= 2) {
        secteur(svg, A, ang(A, B), ang(A, Cc), 40, C.orange, .25); secteur(svg, B, ang(B, A), ang(B, Cc), 40, C.orange, .25); secteur(svg, Cc, ang(Cc, A), ang(Cc, B), 40, C.orange, .25);
        etiqAngle(svg, A, B, Cc, "Â", C.orange, 66, 20);
      }
      const st = k >= 1 ? `stroke:${C.bleu}` : "";
      seg(svg, A, B, { style: st }); seg(svg, B, Cc, { style: k >= 3 ? `stroke:${C.violet};stroke-width:6` : st }); seg(svg, Cc, A, { style: st });
      [[A, "A"], [B, "B"], [Cc, "C"]].forEach(([X, n]) => { croix(svg, X, k >= 1 ? C.rouge : C.texte); nomExt(svg, X, G, n, k >= 1 ? { fill: C.rouge } : {}); });
      if (k >= 3) { const m = milieu(B, Cc); T(svg, m[0] + 70, m[1] - 20, "côté opposé", { class: "lab gras", fill: C.violet }); T(svg, m[0] + 70, m[1] + 4, "au sommet A", { class: "lab gras", fill: C.violet }); }
    }
    Diapo.surEtape("s-vocab", dessin); dessin(0);
  })();

  /* ================= À toi : côté opposé, sommet opposé ================= */
  (function () {
    const svg = $("#fig-voc"), q = $("#voc-q"), ret = $("#voc-ret"), sc = compteur($("#voc-score"));
    const FORMES = [[[110, 470], [520, 450], [260, 120]], [[150, 150], [520, 260], [200, 480]], [[90, 300], [500, 120], [430, 490]]];
    let P, N, Q, essais, fini;
    function nouveau() {
      P = choisir(FORMES); N = trois(); essais = 0; fini = false;
      const i = alea(0, 2);
      Q = Math.random() < .5 ? { t: "cote", s: i } : { t: "sommet", s: i };
      const j = (i + 1) % 3, k = (i + 2) % 3;
      q.innerHTML = Q.t === "cote" ? `Clique sur le <b>côté opposé</b> au sommet <b>${N[i]}</b>.` : `Clique sur le <b>sommet opposé</b> au côté <b>[${N[j]}${N[k]}]</b>.`;
      retour(ret, ""); dessin();
    }
    function dessin(surl) {
      svg.innerHTML = "";
      const G = centre3(...P);
      for (let i = 0; i < 3; i++) {
        const a = P[(i + 1) % 3], b = P[(i + 2) % 3]; // côté opposé au sommet i
        const coul = surl && surl.cote === i ? surl.coul : C.texte;
        seg(svg, a, b, { style: `stroke:${coul};stroke-width:${surl && surl.cote === i ? 6 : 2.5}` });
        const z = seg(svg, a, b, { style: "stroke:transparent;stroke-width:26;cursor:pointer" }); z.dataset.cote = i;
      }
      P.forEach((X, i) => {
        const coul = surl && surl.som === i ? surl.coul : C.texte;
        croix(svg, X, coul, surl && surl.som === i ? 9 : 6); nomExt(svg, X, G, N[i], { fill: coul });
        const z = S("circle", { cx: X[0], cy: X[1], r: 24, fill: "transparent", style: "cursor:pointer" }, svg); z.dataset.som = i;
      });
    }
    svg.addEventListener("click", e => {
      if (fini) return;
      const el = e.target.closest("[data-cote],[data-som]"); if (!el) return;
      const i = Q.s, j = (i + 1) % 3, k = (i + 2) % 3;
      const nomC = c => `[${N[(c + 1) % 3]}${N[(c + 2) % 3]}]`;
      if (Q.t === "cote") {
        if (el.dataset.som != null) { retour(ret, "Tu as cliqué sur un sommet. On demande un <b>côté</b> : un segment.", "ko"); essais++; return; }
        const c = +el.dataset.cote;
        if (c === i) { fini = true; sc.juste(essais === 0); dessin({ cote: c, coul: C.vert }); retour(ret, `Bravo : ${nomC(c)} est le côté opposé au sommet ${N[i]}. Il ne passe pas par ${N[i]}.`, "ok"); return; }
        essais++; dessin({ cote: c, coul: C.rouge });
        retour(ret, `${nomC(c)} passe par le sommet ${N[i]} : c’est un côté qui part de ${N[i]}. Le côté opposé est celui qui ne touche pas ${N[i]}.` + revoir("s-vocab", "Revoir le vocabulaire"), "ko");
      } else {
        if (el.dataset.cote != null) { retour(ret, "Tu as cliqué sur un côté. On demande un <b>sommet</b> : un point.", "ko"); essais++; return; }
        const s = +el.dataset.som;
        if (s === i) { fini = true; sc.juste(essais === 0); dessin({ som: s, coul: C.vert }); retour(ret, `Bravo : ${N[i]} est le sommet opposé au côté [${N[j]}${N[k]}]. Il n’est pas sur ce côté.`, "ok"); return; }
        essais++; dessin({ som: s, coul: C.rouge });
        retour(ret, `${N[s]} est une extrémité du côté [${N[j]}${N[k]}]. Le sommet opposé est le seul qui n’est pas sur ce côté.` + revoir("s-vocab", "Revoir le vocabulaire"), "ko");
      }
    });
    $("#voc-new").onclick = nouveau;
    nouveau();
  })();

  /* ================= codage ================= */
  (function () {
    let s = $("#code-1"); seg(s, [20, 40], [140, 40]); seg(s, [20, 80], [140, 80]); tiret(s, [20, 40], [140, 40], 2); tiret(s, [20, 80], [140, 80], 2);
    s = $("#code-2"); seg(s, [50, 85], [150, 85]); seg(s, [50, 85], [50, 10]); angleDroitEntre(s, [50, 85], [150, 85], [50, 10], 18);
    s = $("#code-3"); const O1 = [15, 85], O2 = [90, 85];
    [O1, O2].forEach(O => { seg(s, O, add(O, [60, 0])); const q = polar(O, 70, -40 * DEG); seg(s, O, q); codeAngle(s, O, add(O, [60, 0]), q, 2, C.texte, 24); });
  })();
  (function () {
    const svg = $("#fig-cod"), ret = $("#cod-ret");
    const M = [200, 150], N = [200, 430], P = [480, 430];
    const cotes = { MN: [M, N], NP: [N, P], MP: [M, P] }, som = { M, N, P };
    let tr, dr;
    function raz() { tr = { MN: 0, NP: 0, MP: 0 }; dr = { M: false, N: false, P: false }; dessin(); retour(ret, ""); }
    function dessin() {
      svg.innerHTML = "";
      S("path", { d: `M${M[0]},${M[1]} Q${M[0] - 6},${(M[1] + N[1]) / 2} ${N[0]},${N[1]} Q${(N[0] + P[0]) / 2},${N[1] + 5} ${P[0]},${P[1]} Q${(M[0] + P[0]) / 2 + 6},${(M[1] + P[1]) / 2 - 4} ${M[0]},${M[1]}`, fill: "none", stroke: C.texte, "stroke-width": 2.5 }, svg);
      T(svg, 150, 290, "3 cm", { class: "lab gras", fill: C.bleu });
      T(svg, 340, 465, "3 cm", { class: "lab gras", fill: C.bleu });
      for (const k in tr) if (tr[k]) tiret(svg, ...cotes[k], tr[k], C.rouge);
      const voisins = { M: [N, P], N: [M, P], P: [M, N] };
      for (const k in dr) if (dr[k]) angleDroitEntre(svg, som[k], ...voisins[k], 20, { stroke: C.rouge, "stroke-width": 2.5 });
      const G = centre3(M, N, P);
      for (const k in som) nomExt(svg, som[k], G, k);
    }
    const dSeg = (q, a, b) => { const u = unit(sub(b, a)), v = sub(q, a), t = Math.max(0, Math.min(dist(a, b), v[0] * u[0] + v[1] * u[1])); return dist(q, add(a, mul(u, t))); };
    svg.addEventListener("pointerdown", e => {
      const q = posSvg(svg, e);
      for (const k in som) if (dist(q, som[k]) < 45) { dr[k] = !dr[k]; dessin(); return; }
      let best = null, bd = 30;
      for (const k in cotes) { const d = dSeg(q, ...cotes[k]); if (d < bd) { bd = d; best = k; } }
      if (best) { tr[best] = (tr[best] + 1) % 3; dessin(); }
    });
    $("#cod-ok").onclick = () => {
      const pb = [];
      if (!dr.N) pb.push("Le triangle est rectangle en <b>N</b> : il faut le petit carré au sommet N, entre [NM] et [NP].");
      if (dr.M || dr.P) pb.push("Seul l’angle en N est droit : enlève l’angle droit en " + (dr.M ? "M" : "P") + ".");
      if (!tr.MN || !tr.NP) pb.push("MN = NP : ces deux côtés ont la même longueur, ils doivent porter un codage.");
      else if (tr.MN !== tr.NP) pb.push("MN = NP : il faut <b>le même</b> codage (le même nombre de traits) sur [MN] et [NP].");
      if (tr.MP && tr.MP === tr.MN) pb.push("[MP] n’a pas la même longueur que [MN] : il ne doit pas avoir le même codage.");
      else if (tr.MP) pb.push("On ne connaît pas la longueur MP : pas de codage sur [MP].");
      retour(ret, pb.length ? pb.join("<br>") : "Bravo ! Angle droit en N, et le même codage sur [MN] et [NP] : on lit sur la figure que MNP est rectangle en N et que MN = NP.", pb.length ? "ko" : "ok");
    };
    $("#cod-raz").onclick = raz;
    $("#cod-sol").onclick = () => { tr = { MN: 1, NP: 1, MP: 0 }; dr = { M: false, N: true, P: false }; dessin(); retour(ret, "Voici le codage : un trait sur [MN] et sur [NP] (même longueur), un petit carré en N (angle droit).", "ok"); };
    raz();
  })();

  /* ================= constructions guidées ================= */
  const lab = (g, X, txt, coul = C.texte, taille = 17) => T(g, X[0], X[1], txt, { class: "lab gras", fill: coul, style: `font-size:${taille}px;paint-order:stroke;stroke:#fff;stroke-width:5px` });
  const rayDir = (st, n) => { const r = st.ctx.rays[n]; return [Math.cos(r.th), Math.sin(r.th)]; };

  /* cas 1 : les trois côtés */
  (function () {
    const A = [180, 440], B = [480, 440], Cc = interCercles(A, 4 * U, B, 5 * U)[0];
    atelier({
      id: "c1", pts: { A, B }, lab: { A: [-18, 16], B: [18, 16], C: [0, -24] }, depart: [[600, 530], [650, 530]],
      decor: g => { seg(g, A, B); lab(g, [330, 466], "6 cm"); },
      intro: "[AB] est déjà tracé. Pique la pointe du compas en A.",
      etapes: [
        { t: "arc", c: "A", r: 4, pourquoi: "car AC = 4 cm", couvre: () => [Cc], txt: "Pointe en <b>A</b>, écartement <b>4 cm</b> : trace un arc au-dessus de [AB].", ok: "Tous les points de cet arc sont à 4 cm de A.", encore: "Centre et écartement bons : ton arc doit passer au-dessus de [AB], là où sera C. Continue de tourner." },
        { t: "arc", c: "B", r: 5, pourquoi: "car BC = 5 cm", couvre: () => [Cc], txt: "Pointe en <b>B</b>, écartement <b>5 cm</b> : un arc qui coupe le premier.", ok: "Les deux arcs se coupent.", encore: "Centre et écartement bons : ton arc doit couper le premier. Continue de tourner." },
        { t: "point", nom: "C", ou: () => Cc, txt: "Place <b>C</b> à l’intersection des deux arcs.", ok: "C est à 4 cm de A et à 5 cm de B." },
        { t: "ligne", a: "A", b: "C", seg: true, coul: C.texte, txt: "Trace <b>[AC]</b> : clique sur A, puis sur C." },
        { t: "ligne", a: "B", b: "C", seg: true, coul: C.texte, txt: "Trace <b>[BC]</b> : clique sur B, puis sur C." }
      ],
      fin: g => { lab(g, add(milieu(A, Cc), [-34, 0]), "4 cm", C.bleu); lab(g, add(milieu(B, Cc), [36, 0]), "5 cm", C.bleu); },
      bravo: "Bravo ! Le triangle ABC est construit. Sur ta feuille, laisse les arcs : ils montrent comment tu as placé C."
    });
  })();

  /* cas 2 : deux côtés et l'angle compris */
  (function () {
    const D = [160, 440], E = [410, 440];
    atelier({
      id: "c2", compas: false, pts: { D, E }, lab: { D: [-18, 16], E: [18, 16], F: [-6, -24] },
      decor: g => { seg(g, D, E); lab(g, [285, 466], "5 cm"); },
      intro: "[DE] est tracé et le rapporteur est posé : centre sur D, 0 sur [DE). Fais tourner la demi-droite violette.",
      etapes: [
        { t: "angle", o: "D", vers: "E", a: 50, sens: 1, nom: "dD", revoir: "s-cas2", txt: "Fais tourner la demi-droite violette pour tracer en D un angle de <b>50°</b>, puis relâche." },
        { t: "report", o: "D", ray: "dD", r: 3.5, nom: "F", cote: -1, txt: "Place <b>F</b> sur la demi-droite, à <b>3,5 cm</b> de D (clique dessus)." },
        { t: "ligne", a: "D", b: "F", seg: true, coul: C.texte, txt: "Repasse <b>[DF]</b> : clique sur D, puis sur F." },
        { t: "ligne", a: "E", b: "F", seg: true, coul: C.texte, txt: "Trace <b>[EF]</b> : clique sur E, puis sur F." }
      ],
      fin: (g, st) => { lab(g, add(milieu(D, st.pts.F), [-38, 0]), "3,5 cm", C.bleu); },
      bravo: "Bravo ! Le triangle DEF est construit : DE = 5 cm, DF = 3,5 cm et l’angle compris mesure 50°."
    });
  })();

  /* cas 3 : un côté et ses deux angles */
  (function () {
    const R = [170, 440], Ss = [420, 440];
    atelier({
      id: "c3", compas: false, pts: { R, S: Ss }, lab: { R: [-18, 16], S: [18, 16], T: [0, -26] },
      decor: g => { seg(g, R, Ss); lab(g, [295, 466], "5 cm"); },
      intro: "Le rapporteur est posé en R, 0 sur [RS). Fais tourner la demi-droite violette.",
      etapes: [
        { t: "angle", o: "R", vers: "S", a: 40, sens: 1, nom: "dR", revoir: "s-cas3", txt: "En <b>R</b>, trace un angle de <b>40°</b> (le 0 est sur [RS))." },
        { t: "angle", o: "S", vers: "R", a: 65, sens: -1, nom: "dS", revoir: "s-cas3", txt: "En <b>S</b>, trace un angle de <b>65°</b> : le 0 posé sur [SR) est celui de la graduation rouge." },
        { t: "point", nom: "T", ou: st => interDroites(R, rayDir(st, "dR"), Ss, rayDir(st, "dS")), txt: "Place <b>T</b> à l’intersection des deux demi-droites.", ok: "T est sur les deux demi-droites." },
        { t: "ligne", a: "R", b: "T", seg: true, coul: C.texte, txt: "Repasse <b>[RT]</b>." },
        { t: "ligne", a: "S", b: "T", seg: true, coul: C.texte, txt: "Repasse <b>[ST]</b>." }
      ],
      bravo: "Bravo ! Le triangle RST est construit. Vérifie : <span class=\"ang\">RTS</span> = 180° − 40° − 65° = 75°."
    });
  })();

  /* triangle isocèle : il manque un angle */
  (function () {
    const B = [175, 440], Cc = [425, 440];
    atelier({
      id: "mq", compas: false, pts: { B, C: Cc }, lab: { B: [-18, 16], C: [18, 16], A: [0, -26] },
      decor: g => { seg(g, B, Cc); lab(g, [300, 466], "5 cm"); },
      intro: "Les angles à la base mesurent 50° (calculés à gauche). Le rapporteur est posé en B.",
      etapes: [
        { t: "angle", o: "B", vers: "C", a: 50, sens: 1, nom: "dB", txt: "En <b>B</b>, trace un angle de <b>50°</b>." },
        { t: "angle", o: "C", vers: "B", a: 50, sens: -1, nom: "dC", txt: "En <b>C</b>, trace un angle de <b>50°</b> (graduation rouge)." },
        { t: "point", nom: "A", ou: st => interDroites(B, rayDir(st, "dB"), Cc, rayDir(st, "dC")), txt: "Place <b>A</b> à l’intersection.", ok: "A est placé." },
        { t: "ligne", a: "B", b: "A", seg: true, coul: C.texte, txt: "Repasse <b>[AB]</b>." },
        { t: "ligne", a: "C", b: "A", seg: true, coul: C.texte, txt: "Repasse <b>[AC]</b>." }
      ],
      fin: (g, st) => { tiret(g, B, st.pts.A, 1, C.rouge); tiret(g, Cc, st.pts.A, 1, C.rouge); lab(g, add(st.pts.A, [0, 50]), "80°", C.orange); },
      bravo: "Bravo ! Vérifie au rapporteur : <span class=\"ang\">BAC</span> = 80°, et AB = AC : le triangle est bien isocèle en A."
    });
  })();

  /* triangle équilatéral */
  (function () {
    const E = [200, 440], F = [400, 440], G = interCercles(E, 4 * U, F, 4 * U)[0];
    atelier({
      id: "eq", pts: { E, F }, lab: { E: [-18, 16], F: [18, 16], G: [0, -24] }, depart: [[580, 530], [630, 530]],
      decor: g => { seg(g, E, F); lab(g, [300, 466], "4 cm"); },
      intro: "[EF] est tracé (4 cm). Pique la pointe en E.",
      etapes: [
        { t: "arc", c: "E", r: 4, pourquoi: "car EG = EF = 4 cm", couvre: () => [G], txt: "Pointe en <b>E</b>, écartement <b>4 cm</b> : un arc au-dessus de [EF]." },
        { t: "arc", c: "F", r: 4, pourquoi: "car FG = 4 cm aussi", couvre: () => [G], txt: "Pointe en <b>F</b>, même écartement : un arc qui coupe le premier." },
        { t: "point", nom: "G", ou: () => G, txt: "Place <b>G</b> à l’intersection des arcs." },
        { t: "ligne", a: "E", b: "G", seg: true, coul: C.texte, txt: "Trace <b>[EG]</b>." },
        { t: "ligne", a: "F", b: "G", seg: true, coul: C.texte, txt: "Trace <b>[FG]</b>." }
      ],
      fin: g => { tiret(g, E, F, 1, C.rouge); tiret(g, E, G, 1, C.rouge); tiret(g, F, G, 1, C.rouge); },
      bravo: "Bravo ! EFG est équilatéral : je le code avec le même trait sur les trois côtés."
    });
  })();

  /* cercle circonscrit à RST */
  (function () {
    const R = [180, 330], Ss = [400, 330], Tt = [250, 190];
    const inter = (P, Q, r) => interCercles(P, r, Q, r);
    const rf = (P, Q, n) => r => r <= dist(P, Q) / 2 + 0.6 ? `Écartement trop petit (${K.cmTxt(r)} cm) : il doit être plus grand que la moitié de ${n}, sinon les arcs ne se coupent pas.` : null;
    atelier({
      id: "ci", pts: { R, S: Ss, T: Tt }, lab: { R: [-18, 16], S: [18, 16], T: [-4, -24], O: [16, 20] }, depart: [[600, 540], [650, 540]],
      decor: g => { seg(g, R, Ss); seg(g, Ss, Tt); seg(g, Tt, R); },
      intro: "Commence par la médiatrice de [RS] : pointe en R.",
      etapes: [
        { t: "arc", c: "R", rSol: 3, rf: rf(R, Ss, "RS"), couvre: r => inter(R, Ss, r), txt: "Pointe en <b>R</b>, écartement &gt; moitié de RS : un arc de chaque côté de [RS].", encore: "Il faut un arc au-dessus et un arc au-dessous de [RS] : continue de tourner." },
        { t: "arc", c: "S", rDe: 0, pourquoi: "les points d’intersection doivent être à égale distance de R et de S", couvre: (r, st) => inter(R, Ss, st.ctx.r0), txt: "Même écartement, pointe en <b>S</b> : coupe ces deux arcs.", encore: "Continue : coupe les deux arcs, au-dessus et au-dessous.", apres: st => { const [p, q] = inter(R, Ss, st.ctx.r0); st.pts._1 = p; st.pts._2 = q; } },
        { t: "ligne", a: "_1", b: "_2", txt: "Trace la médiatrice de [RS] (clique sur les deux croix)." },
        { t: "arc", c: "R", rSol: 2.5, rf: rf(R, Tt, "RT"), couvre: r => inter(R, Tt, r), txt: "Pointe en <b>R</b> : un arc de chaque côté de [RT].", encore: "Il faut un arc de chaque côté de [RT] : continue de tourner." },
        { t: "arc", c: "T", rDe: 3, pourquoi: "même écartement qu’en R", couvre: (r, st) => inter(R, Tt, st.ctx.r3), txt: "Même écartement, pointe en <b>T</b> : coupe les deux arcs.", apres: st => { const [p, q] = inter(R, Tt, st.ctx.r3); st.pts._3 = p; st.pts._4 = q; } },
        { t: "ligne", a: "_3", b: "_4", coul: C.bleu, txt: "Trace la médiatrice de [RT]." },
        { t: "point", nom: "O", ou: () => centreCirc(R, Ss, Tt), txt: "Place <b>O</b> à l’intersection des médiatrices.", ok: "O est à égale distance de R, S et T." },
        { t: "arc", c: "O", pt: "R", plein: true, txt: "Pointe en <b>O</b>, mine sur <b>R</b> : trace le cercle." }
      ],
      bravo: "Bravo ! Le cercle passe aussi par S et T : c’est le cercle circonscrit à RST."
    });
  })();

  /* ================= À toi : quelle méthode ? ================= */
  (function () {
    const q = $("#qc-q"), ret = $("#qc-ret"), svg = $("#fig-qc"), sc = compteur($("#qc-score"));
    const btns = [...document.querySelectorAll("#qc-choix .btn")];
    let cas, N, essais, fini, data;
    const nbc = x => nb(x);
    function nouveau() {
      cas = alea(1, 3); N = trois(); essais = 0; fini = false;
      const [X, Y, Z] = N;
      if (cas === 1) { let a, b, c; do { a = alea(30, 70) / 10; b = alea(30, 70) / 10; c = alea(30, 70) / 10; } while (a >= b + c - .5 || b >= a + c - .5 || c >= a + b - .5); data = { a, b, c }; q.innerHTML = `Construis le triangle ${X}${Y}${Z} tel que ${X}${Y} = ${nbc(a)} cm, ${Y}${Z} = ${nbc(b)} cm et ${X}${Z} = ${nbc(c)} cm.`; }
      if (cas === 2) { const a = alea(40, 70) / 10, b = alea(30, 60) / 10, al = alea(4, 13) * 10; data = { a, b, al }; q.innerHTML = `Construis le triangle ${X}${Y}${Z} tel que ${X}${Y} = ${nbc(a)} cm, ${X}${Z} = ${nbc(b)} cm et ${angH(Y + X + Z)} = ${al}°.`; }
      if (cas === 3) { const a = alea(40, 70) / 10; let al, be; do { al = alea(3, 10) * 10; be = alea(3, 10) * 10 + 5; } while (al + be > 150); data = { a, al, be }; q.innerHTML = `Construis le triangle ${X}${Y}${Z} tel que ${X}${Y} = ${nbc(a)} cm, ${angH(Z + X + Y)} = ${al}° et ${angH(X + Y + Z)} = ${be}°.`; }
      btns.forEach(b => { b.classList.remove("bon", "mauvais"); b.disabled = false; });
      retour(ret, "Compte ce que l’énoncé donne : des longueurs ? des angles ?"); svg.innerHTML = "";
    }
    function croquis() {
      svg.innerHTML = "";
      const [X, Y, Z] = N, bx = { x: 120, y: 40, w: 360, h: 200 };
      let P;
      if (cas === 3) P = formeAngles(data.al, data.be, bx);
      else if (cas === 2) { const Xp = [0, 0], Yp = [data.a, 0], Zp = [data.b * Math.cos(data.al * DEG), -data.b * Math.sin(data.al * DEG)]; P = ajuster([Xp, Yp, Zp], bx); }
      else { const Xp = [0, 0], Yp = [data.a, 0], Zp = interCercles([0, 0], data.c, [data.a, 0], data.b)[1]; P = ajuster([Xp, Yp, Zp], bx); }
      triangle(svg, P, [X, Y, Z]);
      const [p, r, s] = P;
      T(svg, 300, 280, "Figure à main levée", { class: "lab petit" });
      lab(svg, add(milieu(p, r), [0, 20]), nb(data.a) + " cm", C.bleu);
      if (cas === 1) { lab(svg, add(milieu(r, s), [30, 0]), nb(data.b) + " cm", C.bleu); lab(svg, add(milieu(p, s), [-30, 0]), nb(data.c) + " cm", C.bleu); }
      if (cas === 2) { lab(svg, add(milieu(p, s), [-30, 0]), nb(data.b) + " cm", C.bleu); arcAngle(svg, p, r, s, 30, { stroke: C.orange }); etiqAngle(svg, p, r, s, data.al + "°", C.orange, 52, 15); }
      if (cas === 3) { arcAngle(svg, p, r, s, 30, { stroke: C.orange }); etiqAngle(svg, p, r, s, data.al + "°", C.orange, 52, 15); arcAngle(svg, r, p, s, 30, { stroke: C.orange }); etiqAngle(svg, r, p, s, data.be + "°", C.orange, 52, 15); }
    }
    function ajuster(P, b) {
      const xs = P.map(p => p[0]), ys = P.map(p => p[1]);
      const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys) || 1, k = Math.min(b.w / w, b.h / h);
      return P.map(p => [b.x + (b.w - w * k) / 2 + (p[0] - Math.min(...xs)) * k, b.y + b.h - (b.h - h * k) / 2 + (p[1] - Math.max(...ys)) * k]);
    }
    const PREM = () => { const [X, Y, Z] = N; return { 1: `Je trace [${X}${Y}] de ${nb(data.a)} cm, puis deux arcs de cercle de centres ${X} et ${Y}.`, 2: `Je trace [${X}${Y}] de ${nb(data.a)} cm, puis l’angle de ${data.al}° en ${X} au rapporteur, et je place ${Z} à ${nb(data.b)} cm de ${X}.`, 3: `Je trace [${X}${Y}] de ${nb(data.a)} cm, puis les angles de ${data.al}° en ${X} et de ${data.be}° en ${Y} : ${Z} est à l’intersection.` }[cas]; };
    btns.forEach(b => b.onclick = () => {
      if (fini) return;
      const c = +b.dataset.c;
      if (c === cas) { fini = true; sc.juste(essais === 0); b.classList.add("bon"); btns.forEach(x => x.disabled = true); croquis(); retour(ret, "Oui ! " + PREM(), "ok"); return; }
      essais++; b.classList.add("mauvais"); b.disabled = true;
      const nL = cas === 1 ? 3 : cas === 2 ? 2 : 1, nA = 3 - nL;
      retour(ret, `L’énoncé donne ${nL} longueur${nL > 1 ? "s" : ""} et ${nA ? nA + " angle" + (nA > 1 ? "s" : "") : "aucun angle"}. ` + (c === 1 ? "Avec un angle, il faut le rapporteur." : cas === 1 ? "Pas d’angle dans l’énoncé : on construit au compas." : c === 2 ? "Une seule longueur et deux angles : c’est l’autre méthode au rapporteur." : "Deux longueurs et l’angle compris entre elles : c’est l’autre méthode au rapporteur."), "ko");
    });
    $("#qc-new").onclick = nouveau;
    nouveau();
  })();

  /* ================= définitions ================= */
  (function () {
    let s = $("#def-1"); let A = [90, 160], B = [290, 160], Cc = [90, 30];
    triangle(s, [A, B, Cc], ["A", "B", "C"]); angleDroitEntre(s, A, B, Cc, 16);
    s = $("#def-2"); B = [80, 165]; Cc = [260, 165]; A = [170, 36];
    triangle(s, [A, B, Cc], ["A", "B", "C"]); tiret(s, A, B, 1, C.rouge); tiret(s, A, Cc, 1, C.rouge); T(s, 170, 178, "base", { class: "lab petit" });
    s = $("#def-3"); const E = [95, 165], F = [245, 165], G = [170, 165 - 150 * Math.sqrt(3) / 2];
    triangle(s, [E, F, G], ["E", "F", "G"]); tiret(s, E, F, 1, C.rouge); tiret(s, F, G, 1, C.rouge); tiret(s, G, E, 1, C.rouge);
  })();

  /* ================= À toi : la nature du triangle ================= */
  (function () {
    const svg = $("#fig-na"), ret = $("#na-ret"), sc = compteur($("#na-score"));
    const btns = [...document.querySelectorAll("#na-choix .btn")];
    const MOD = [
      { rep: ["rect"], forme: [[150, 430], [480, 430], [150, 170]], code: (g, P) => angleDroitEntre(g, P[0], P[1], P[2], 18), expl: "Le petit carré code un angle droit : le triangle est rectangle." },
      { rep: ["iso"], forme: [[130, 430], [470, 430], [300, 120]], code: (g, P) => { tiret(g, P[0], P[2], 1, C.rouge); tiret(g, P[1], P[2], 1, C.rouge); }, expl: "Deux côtés portent le même codage : ils ont la même longueur, le triangle est isocèle." },
      { rep: ["iso", "equi"], forme: [[140, 440], [460, 440], [300, 440 - 160 * Math.sqrt(3)]], code: (g, P) => { tiret(g, P[0], P[1], 1, C.rouge); tiret(g, P[1], P[2], 1, C.rouge); tiret(g, P[2], P[0], 1, C.rouge); }, expl: "Trois côtés de même longueur : équilatéral, donc aussi isocèle (en chacun de ses sommets)." },
      { rep: ["rect", "iso"], forme: [[160, 440], [430, 440], [160, 170]], code: (g, P) => { angleDroitEntre(g, P[0], P[1], P[2], 18); tiret(g, P[0], P[1], 2, C.rouge); tiret(g, P[0], P[2], 2, C.rouge); }, expl: "Un angle droit et deux côtés de même longueur : le triangle est rectangle <b>et</b> isocèle." },
      { rep: ["quel"], forme: [[110, 430], [500, 430], [220, 170]], code: (g, P, N) => { lab(g, add(milieu(P[0], P[1]), [0, 24]), "6 cm", C.bleu); lab(g, add(milieu(P[0], P[2]), [-36, 0]), "4 cm", C.bleu); lab(g, add(milieu(P[1], P[2]), [36, 0]), "5 cm", C.bleu); }, expl: "Trois longueurs différentes et pas d’angle droit : aucun des trois." },
      { rep: ["iso"], forme: [[150, 430], [470, 430], [250, 140]], code: (g, P, N) => { lab(g, add(milieu(P[0], P[2]), [-40, 0]), "4 cm", C.bleu); lab(g, add(milieu(P[1], P[2]), [40, 0]), "4 cm", C.bleu); lab(g, add(milieu(P[0], P[1]), [0, 24]), "5 cm", C.bleu); }, expl: "Deux côtés mesurent 4 cm : le triangle est isocèle, même si le dessin est à main levée." },
      { rep: ["iso"], forme: [[130, 430], [470, 430], [330, 150]], code: (g, P) => { codeAngle(g, P[0], P[1], P[2], 2, C.rouge, 34); codeAngle(g, P[1], P[0], P[2], 2, C.rouge, 34); }, expl: "Deux angles égaux (même codage) : d’après la réciproque, le triangle est isocèle." },
      { rep: ["iso", "equi"], forme: [[130, 440], [470, 440], [290, 160]], code: (g, P) => { [0, 1, 2].forEach(i => etiqAngle(g, P[i], P[(i + 1) % 3], P[(i + 2) % 3], "60°", C.orange, 50, 16)); }, expl: "Trois angles égaux (60°) : le triangle est équilatéral, donc aussi isocèle." },
      { rep: ["rect"], forme: [[120, 430], [480, 430], [230, 180]], code: (g, P) => { etiqAngle(g, P[0], P[1], P[2], "35°", C.orange, 56, 16); etiqAngle(g, P[1], P[0], P[2], "55°", C.orange, 60, 16); }, expl: "Le troisième angle mesure 180° − 35° − 55° = 90° : le triangle est rectangle." },
      { rep: ["quel"], forme: [[140, 430], [460, 430], [310, 150]], code: (g, P) => { lab(g, add(milieu(P[0], P[2]), [-44, 0]), "5 cm", C.bleu); lab(g, add(milieu(P[1], P[2]), [44, 0]), "5,2 cm", C.bleu); lab(g, add(milieu(P[0], P[1]), [0, 24]), "4 cm", C.bleu); }, expl: "5 cm et 5,2 cm, ce n’est pas la même longueur : le triangle n’est pas isocèle, même s’il en a l’air." }
    ];
    let m, N, sel, essais, fini, ordre = [];
    function nouveau() {
      if (!ordre.length) ordre = melanger(MOD.map((_, i) => i));
      m = MOD[ordre.shift()]; N = trois(); sel = new Set(); essais = 0; fini = false;
      btns.forEach(b => { b.classList.remove("sel", "bon", "mauvais"); b.disabled = false; });
      svg.innerHTML = ""; triangle(svg, m.forme, N); m.code(svg, m.forme, N);
      retour(ret, "");
    }
    btns.forEach(b => b.onclick = () => {
      if (fini) return;
      const n = b.dataset.n;
      if (sel.has(n)) sel.delete(n); else { sel.add(n); if (n === "quel") ["rect", "iso", "equi"].forEach(x => sel.delete(x)); else sel.delete("quel"); }
      btns.forEach(x => x.classList.toggle("sel", sel.has(x.dataset.n)));
    });
    $("#na-ok").onclick = () => {
      if (fini) return;
      if (!sel.size) { retour(ret, "Coche au moins une case.", "ko"); return; }
      const rep = new Set(m.rep), ok = rep.size === sel.size && [...rep].every(x => sel.has(x));
      if (ok) { fini = true; sc.juste(essais === 0); btns.forEach(x => { x.disabled = true; if (sel.has(x.dataset.n)) x.classList.add("bon"); }); retour(ret, "Bravo ! " + m.expl, "ok"); return; }
      essais++;
      let h;
      if (rep.has("equi") && sel.has("equi") && !sel.has("iso")) h = "Presque : un triangle équilatéral est aussi isocèle (en chacun de ses sommets). Coche les deux.";
      else if (rep.has("rect") && rep.has("iso") && sel.size === 1) h = "Il y a plus d’une réponse : regarde à la fois les angles et les côtés.";
      else if (m.rep[0] === "quel") h = m.expl;
      else if (sel.has("equi") && !rep.has("equi")) h = "Équilatéral : il faut <b>trois</b> côtés de même longueur (ou trois angles égaux).";
      else if (rep.has("rect") && !sel.has("rect") && m.expl.includes("180")) h = "Calcule le troisième angle avec la somme des angles d’un triangle.";
      else h = "Ce n’est pas ça. Lis le codage : petit carré = angle droit, mêmes traits = mêmes longueurs, mêmes arcs = angles égaux.";
      if (essais >= 2) { fini = true; btns.forEach(x => { x.disabled = true; x.classList.toggle("bon", rep.has(x.dataset.n)); x.classList.remove("sel"); }); h += "<br><b>Réponse :</b> " + m.expl; }
      retour(ret, h + revoir("s-def", "Revoir les définitions"), "ko");
    };
    $("#na-new").onclick = nouveau;
    nouveau();
  })();

  /* ================= propriétés des angles (figure) ================= */
  (function () {
    const s = $("#fig-propang");
    const B = [40, 220], Cc = [260, 220], A = [150, 40];
    triangle(s, [A, B, Cc], ["A", "B", "C"]); tiret(s, A, B, 1, C.rouge); tiret(s, A, Cc, 1, C.rouge);
    codeAngle(s, B, Cc, A, 1, C.orange, 30); codeAngle(s, Cc, B, A, 1, C.orange, 30);
    const E = [380, 220], F = [600, 220], G = [490, 220 - 220 * Math.sqrt(3) / 2];
    const g = S("g", { "data-step": 1 }, s);
    triangle(g, [E, F, G], ["E", "F", "G"]); [[E, F, G], [F, G, E], [G, E, F]].forEach(([X, p, q]) => codeAngle(g, X, p, q, 2, C.orange, 28));
    tiret(g, E, F, 1, C.rouge); tiret(g, F, G, 1, C.rouge); tiret(g, G, E, 1, C.rouge);
  })();

  /* ================= somme des angles ================= */
  (function () {
    const svg = $("#fig-somme"), lec = $("#som-lec");
    let P = { A: [90, 440], B: [540, 440], C: [230, 130] }, actif = null, k = 0;
    const COUL = { A: C.orange, B: C.bleu, C: C.vert };
    function arrondis(v) { // arrondis à l'unité dont la somme reste 180
      const e = v.map(Math.floor), r = 180 - e.reduce((a, b) => a + b, 0);
      v.map((x, i) => [x - Math.floor(x), i]).sort((a, b) => b[0] - a[0]).slice(0, r).forEach(([, i]) => e[i]++);
      return e;
    }
    function dessin() {
      svg.innerHTML = "";
      const { A, B } = P, Cc = P.C;
      const a = mesure(A, B, Cc), b = mesure(B, A, Cc), c = mesure(Cc, A, B);
      secteur(svg, A, ang(A, B), ang(A, Cc), 42, COUL.A); secteur(svg, B, ang(B, A), ang(B, Cc), 42, COUL.B); secteur(svg, Cc, ang(Cc, A), ang(Cc, B), 42, COUL.C);
      if (k >= 1) {
        const u = unit(sub(B, A));
        droite(svg, Cc, add(Cc, u), { style: `stroke:${C.gris};stroke-width:2;stroke-dasharray:7 6` });
        secteur(svg, Cc, ang(Cc, sub(Cc, u)), ang(Cc, A), 62, COUL.A, .35);
        secteur(svg, Cc, ang(Cc, B), ang(Cc, add(Cc, u)), 62, COUL.B, .35);
        lab(svg, add(Cc, [0, -26]), "angle plat : 180°", C.texte, 16);
      }
      triangle(svg, [A, B, Cc]);
      const G = centre3(A, B, Cc);
      for (const [n, X] of Object.entries(P)) {
        const g = S("g", { style: "cursor:grab", "data-n": n }, svg);
        S("circle", { cx: f(X[0]), cy: f(X[1]), r: 20, fill: "transparent" }, g);
        S("circle", { cx: f(X[0]), cy: f(X[1]), r: 7, fill: C.rouge, stroke: "#fff", "stroke-width": 2 }, g);
        nomExt(svg, X, G, n, { fill: COUL[n] });
      }
      const [ra, rb, rc] = arrondis([a, b, c]);
      lec.innerHTML = `<span style="color:${C.orange}">Â ≈ ${ra}°</span> + <span style="color:${C.bleu}">B̂ ≈ ${rb}°</span> + <span style="color:${C.vert}">Ĉ ≈ ${rc}°</span> = <b>180°</b>`;
    }
    svg.addEventListener("pointerdown", e => { const g = e.target.closest("[data-n]"); if (!g) return; actif = g.dataset.n; svg.setPointerCapture(e.pointerId); });
    svg.addEventListener("pointermove", e => {
      if (!actif) return; const q = posSvg(svg, e), old = P[actif];
      P[actif] = [Math.min(600, Math.max(20, q[0])), Math.min(510, Math.max(20, q[1]))];
      const { A, B } = P, Cc = P.C, aire = Math.abs((B[0] - A[0]) * (Cc[1] - A[1]) - (Cc[0] - A[0]) * (B[1] - A[1])) / 2;
      if (aire < 3000 || Math.min(dist(A, B), dist(B, Cc), dist(A, Cc)) < 80) P[actif] = old;
      dessin();
    });
    const fin = () => { actif = null; }; svg.addEventListener("pointerup", fin); svg.addEventListener("pointercancel", fin);
    Diapo.surEtape("s-somme", e => { k = e; dessin(); });
    dessin();
  })();

  /* ================= À toi : calcule l'angle ================= */
  (function () {
    const svg = $("#fig-ca"), q = $("#ca-q"), inc = $("#ca-inc"), inp = $("#ca-in"), ret = $("#ca-ret"), sc = compteur($("#ca-score"));
    let cur, essais, fini;
    function nouveau() {
      const t = choisir(["deux", "deux", "rect", "isoS", "isoB"]);
      const [X, Y, Z] = trois();
      let A = {}, txt, R, connu, h, haut; // A : mesures des angles en X, Y, Z
      if (t === "deux") { let a, b; do { a = alea(25, 95); b = alea(25, 95); } while (a + b > 150); A = { X: a, Y: b, Z: 180 - a - b }; txt = `Dans le triangle ${X}${Y}${Z}, ${angH(Z + X + Y)} = ${a}° et ${angH(X + Y + Z)} = ${b}°. Calcule ${angH(X + Z + Y)}.`; R = 180 - a - b; haut = "Z"; }
      if (t === "rect") { const a = alea(20, 70); A = { X: a, Y: 90, Z: 90 - a }; txt = `Le triangle ${X}${Y}${Z} est rectangle en ${Y} et ${angH(Y + X + Z)} = ${a}°. Calcule ${angH(Y + Z + X)}.`; R = 90 - a; haut = "Z"; }
      if (t === "isoS") { const a = alea(10, 70) * 2; A = { X: a, Y: (180 - a) / 2, Z: (180 - a) / 2 }; txt = `Le triangle ${X}${Y}${Z} est isocèle en ${X} et ${angH(Y + X + Z)} = ${a}°. Calcule ${angH(X + Y + Z)}.`; R = (180 - a) / 2; haut = "X"; }
      if (t === "isoB") { const b = alea(30, 80); A = { X: 180 - 2 * b, Y: b, Z: b }; txt = `Le triangle ${X}${Y}${Z} est isocèle en ${X} et ${angH(X + Y + Z)} = ${b}°. Calcule ${angH(Y + X + Z)}.`; R = 180 - 2 * b; haut = "X"; }
      const demande = { deux: "Z", rect: "Z", isoS: "Y", isoB: "X" }[t];
      cur = { t, N: { X, Y, Z }, A, R, demande, haut };
      q.innerHTML = txt;
      const n = cur.N, d = demande;
      inc.innerHTML = angH(d === "Z" ? n.X + n.Z + n.Y : d === "Y" ? n.X + n.Y + n.Z : n.Y + n.X + n.Z);
      inp.value = ""; essais = 0; fini = false; retour(ret, "Repère ce que tu sais, puis dis quelle propriété tu utilises."); dessin(false);
    }
    function dessin(tout) {
      svg.innerHTML = "";
      const { t, N, A, demande, haut } = cur;
      const base = ["X", "Y", "Z"].filter(v => v !== haut);
      const [Pg, Pd, Ph] = formeAngles(A[base[0]], A[base[1]], { x: 90, y: 60, w: 420, h: 340 });
      const P = { [base[0]]: Pg, [base[1]]: Pd, [haut]: Ph };
      triangle(svg, [P.X, P.Y, P.Z], [N.X, N.Y, N.Z]);
      const autres = v => ["X", "Y", "Z"].filter(w => w !== v).map(w => P[w]);
      for (const v of ["X", "Y", "Z"]) {
        const [p, q2] = autres(v);
        if (A[v] === 90 && t === "rect") { angleDroitEntre(svg, P[v], p, q2, 18); continue; }
        const connu = v !== demande && !((t === "isoS" || t === "isoB") && v === "Z");
        if (v === demande) { arcAngle(svg, P[v], p, q2, 30, { stroke: C.rouge }); etiqAngle(svg, P[v], p, q2, tout ? A[v] + "°" : "?", tout ? C.vert : C.rouge, 56, 18); }
        else if (connu) { arcAngle(svg, P[v], p, q2, 30, { stroke: C.orange }); etiqAngle(svg, P[v], p, q2, A[v] + "°", C.orange, 56, 17); }
      }
      if (t === "isoS" || t === "isoB") { tiret(svg, P.X, P.Y, 1, C.rouge); tiret(svg, P.X, P.Z, 1, C.rouge); }
      T(svg, 300, 480, "Figure à main levée", { class: "lab petit" });
    }
    function verifier() {
      if (fini) return;
      const v = parseFloat(inp.value.replace(",", ".")); if (isNaN(v)) { retour(ret, "Tape une mesure en degrés.", "ko"); return; }
      const { t, A, R, N } = cur;
      const phr = {
        deux: `La somme des angles d’un triangle est 180°, donc ${180} − ${A.X} − ${A.Y} = ${R}°.`,
        rect: `Le triangle est rectangle en ${N.Y} : cet angle mesure 90°. Donc 180 − 90 − ${A.X} = ${R}°.`,
        isoS: `Les angles à la base sont égaux, donc chacun mesure (180 − ${A.X}) ÷ 2 = ${R}°.`,
        isoB: `Les deux angles à la base mesurent ${A.Y}°, donc 180 − ${A.Y} − ${A.Y} = ${R}°.`
      }[t];
      if (v === R) { fini = true; sc.juste(essais === 0); dessin(true); retour(ret, "Bravo ! " + phr, "ok"); return; }
      essais++;
      let h;
      if (t === "deux" && (v === 180 - A.X || v === 180 - A.Y)) h = "Tu n’as enlevé qu’un seul angle : il faut enlever les <b>deux</b> angles connus de 180°.";
      else if (t === "deux" && v === A.X + A.Y) h = "Tu as additionné les deux angles. La somme des <b>trois</b> angles fait 180° : il faut soustraire de 180°.";
      else if (t === "rect" && v === 180 - A.X) h = `Tu as oublié l’angle droit : ${angH(N.X + N.Y + N.Z)} = 90°. Les deux angles aigus font 90° à eux deux.`;
      else if (t === "isoS" && v === 180 - A.X) h = `180 − ${A.X} = ${180 - A.X}°, c’est la somme des <b>deux</b> angles à la base : il faut encore diviser par 2.`;
      else if (t === "isoS" && v === A.X) h = `Ce sont les deux angles à la <b>base</b> qui sont égaux, pas l’angle au sommet principal ${N.X}.`;
      else if (t === "isoB" && v === 180 - A.Y) h = `Il y a <b>deux</b> angles à la base de ${A.Y}° : il faut les enlever tous les deux.`;
      else if (t === "isoB" && v === (180 - A.Y) / 2) h = `Ici on connaît un angle à la base, et on cherche l’angle au sommet principal ${N.X}.`;
      else if (v >= 180 || v <= 0) h = "Un angle d’un triangle mesure entre 0° et 180°.";
      else h = "Vérifie : avec ta réponse, la somme des trois angles ne fait pas 180°.";
      if (essais >= 2) { fini = true; dessin(true); h += "<br>" + phr; }
      retour(ret, h + revoir("s-calc", "Revoir la méthode"), "ko");
    }
    $("#ca-ok").onclick = verifier; surEntree(inp, verifier);
    $("#ca-new").onclick = nouveau;
    nouveau();
  })();

  /* ================= cercle circonscrit (manipulation) ================= */
  (function () {
    const svg = $("#fig-circ");
    let P = { A: [140, 400], B: [480, 420], C: [290, 150] }, actif = null, k = 0;
    function dessin() {
      svg.innerHTML = "";
      const { A, B } = P, Cc = P.C, O = centreCirc(A, B, Cc);
      if (O && k >= 1) cercle(svg, O, dist(O, A), { stroke: C.vert, "stroke-width": 3 });
      [[A, B, C.violet], [B, Cc, C.bleu], [Cc, A, C.orange]].forEach(([p, q, coul]) => {
        const m = milieu(p, q), u = unit(sub(q, p)), n = [-u[1], u[0]];
        droite(svg, m, add(m, n), { style: `stroke:${coul};stroke-width:2.2` });
        tiret(svg, p, m, 1, coul); tiret(svg, m, q, 1, coul); K.angleDroit(svg, m, u, 10);
      });
      triangle(svg, [A, B, Cc]);
      if (O) { pt(svg, O, "O", [16, 18], C.vert); [A, B, Cc].forEach(X => seg(svg, O, X, { style: `stroke:${C.vert};stroke-width:1.5;stroke-dasharray:5 4` })); }
      const G = centre3(A, B, Cc);
      for (const [n, X] of Object.entries(P)) {
        const g = S("g", { style: "cursor:grab", "data-n": n }, svg);
        S("circle", { cx: f(X[0]), cy: f(X[1]), r: 20, fill: "transparent" }, g);
        S("circle", { cx: f(X[0]), cy: f(X[1]), r: 7, fill: C.rouge, stroke: "#fff", "stroke-width": 2 }, g);
        nomExt(svg, X, G, n);
      }
      $("#circ-lec").textContent = O ? `OA = ${K.cmTxt(dist(O, A))} cm · OB = ${K.cmTxt(dist(O, B))} cm · OC = ${K.cmTxt(dist(O, Cc))} cm` : "";
    }
    svg.addEventListener("pointerdown", e => { const g = e.target.closest("[data-n]"); if (!g) return; actif = g.dataset.n; svg.setPointerCapture(e.pointerId); });
    svg.addEventListener("pointermove", e => {
      if (!actif) return; const q = posSvg(svg, e), old = P[actif];
      P[actif] = [Math.min(600, Math.max(20, q[0])), Math.min(510, Math.max(20, q[1]))];
      const { A, B } = P, Cc = P.C, aire = Math.abs((B[0] - A[0]) * (Cc[1] - A[1]) - (Cc[0] - A[0]) * (B[1] - A[1])) / 2;
      if (aire < 4000) P[actif] = old;
      dessin();
    });
    const fin = () => { actif = null; }; svg.addEventListener("pointerup", fin); svg.addEventListener("pointercancel", fin);
    Diapo.surEtape("s-circ", e => { k = e; dessin(); });
    dessin();
  })();

  Diapo.demarrer();
})();
