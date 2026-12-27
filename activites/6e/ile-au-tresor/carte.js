/* =====================================================================
   L'ÎLE AU TRÉSOR — la carte (utilisée par le jeu et par la feuille de route)

   Sur la carte, 1 cm représente 1 km : CM (42) pixels du dessin = 1 cm.
   CARTE.creer()        → tire une île au hasard : lieux, sept indices, trésor
   CARTE.dessiner(c)    → le dessin SVG (640 × 420, soit 15,2 cm × 10 cm)
   CARTE.phrase(i)      → l'indice en toutes lettres
   CARTE.convient(c, ind, X, marge) → le point X vérifie-t-il l'indice ?

   Construction de l'énigme : les indices 1 à 4 réduisent la zone, l'indice 5
   donne une médiatrice, l'indice 6 un cercle ; ils se coupent en deux points
   qui vérifient tous les deux les indices 1 à 4. L'indice 7 départage.
   ===================================================================== */
const CARTE = (() => {
  const L = 640, H = 420;
  const NOMS = {
    P: "le palmier P", C: "le campement C", M: "le moulin M", E: "l'épave E",
    A: "le phare A", B: "le phare B", T: "le temple T", G: "la grotte G"
  };
  const DU = {
    P: "du palmier P", C: "du campement C", M: "du moulin M", E: "de l'épave E",
    A: "du phare A", B: "du phare B", T: "du temple T", G: "de la grotte G"
  };
  // Les lieux au bord de l'eau (l'épave, le palmier) ont une position de base ; les autres sont tirés au hasard sur l'île
  const BORD = { E: [566, 236], P: [92, 250] };
  // Contour de l'île
  const COTE = [[38, 232], [60, 150], [118, 108], [170, 52], [262, 34], [345, 46], [420, 36], [505, 62], [566, 118], [600, 196], [592, 278], [540, 338], [470, 384], [380, 372], [300, 390], [206, 382], [128, 352], [62, 312]];

  const miroir = (p, m) => ({ x: m.x ? L - p.x : p.x, y: m.y ? H - p.y : p.y });
  const cote = m => COTE.map(([x, y]) => miroir({ x, y }, m));

  function chemin(points) { // courbe fermée régulière (Catmull-Rom)
    const n = points.length, f = v => v.toFixed(1);
    let d = `M${f(points[0].x)},${f(points[0].y)}`;
    for (let i = 0; i < n; i++) {
      const [a, b, c, e] = [-1, 0, 1, 2].map(k => points[(i + k + n) % n]);
      d += ` C${f(b.x + (c.x - a.x) / 6)},${f(b.y + (c.y - a.y) / 6)} ${f(c.x - (e.x - b.x) / 6)},${f(c.y - (e.y - b.y) / 6)} ${f(c.x)},${f(c.y)}`;
    }
    return d + " Z";
  }
  function dansPolygone(p, pts) {
    let dedans = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a.y > p.y) !== (b.y > p.y) && p.x < (b.x - a.x) * (p.y - a.y) / (b.y - a.y) + a.x) dedans = !dedans;
    }
    return dedans;
  }
  const surIle = (c, p) => dansPolygone(p, cote(c.miroir));
  const loinDuBord = (c, p, marge) => [0, 45, 90, 135, 180, 225, 270, 315].every(a => surIle(c, V.plus(p, V.fois(V.angle(a * DEG), marge))));

  const km = (P, Q) => Math.hypot(P.x - Q.x, P.y - Q.y) / CM;

  /* Écart (en km) entre un point et l'indice : positif quand l'indice est vérifié, d'autant plus qu'on est loin de la limite.
     Pour un cercle ou une médiatrice : l'opposé de la distance à la ligne. */
  function ecart(c, ind, X) {
    const l = c.lieux;
    if (ind.type === "disque") return ind.r - km(X, l[ind.centre]);
    if (ind.type === "exterieur") return km(X, l[ind.centre]) - ind.r;
    if (ind.type === "cercle") return -Math.abs(km(X, l[ind.centre]) - ind.r);
    // distance à la médiatrice de [pres loin] : positive du côté de « pres »
    const p = l[ind.pres], q = l[ind.loin], u = V.unitaire(V.moins(p, q)), m = V.milieu(p, q);
    const s = ((X.x - m.x) * u.x + (X.y - m.y) * u.y) / CM;
    return ind.type === "mediatrice" ? -Math.abs(s) : s;
  }
  const estLigne = ind => ind.type === "cercle" || ind.type === "mediatrice";
  const convient = (c, ind, X, marge = 0) => estLigne(ind) ? ecart(c, ind, X) > -0.25 : ecart(c, ind, X) > marge;

  const demi = x => Math.round(x * 2) / 2;

  function essai() {
    const m = { x: Math.random() < 0.5, y: Math.random() < 0.5 };
    const lieux = {}, c = { miroir: m, lieux };
    let deux = [];
    // place un lieu au hasard, là où il ne gêne pas les autres et où « condition » est vérifiée
    const placer = (n, condition = () => true) => {
      for (let k = 0; k < 40; k++) {
        const bord = BORD[n] && miroir({ x: BORD[n][0], y: BORD[n][1] }, m);
        const p = bord ? { x: bord.x + alea(-14, 14), y: bord.y + alea(-30, 30) } : { x: alea(70, 570), y: alea(75, 365) };
        if (p.y < 48 || Object.values(lieux).some(q => Math.abs(p.x - q.x) <= 52 && Math.abs(p.y - q.y) <= 62)) continue;
        if (deux.some(Z => km(p, Z) < 0.75) || !loinDuBord(c, p, n === "E" ? 4 : 18) || !condition(p)) continue;
        lieux[n] = p;
        return true;
      }
      return false;
    };
    if (!placer("E") || !placer("P") || !placer("A") || !placer("B", p => km(p, lieux.A) >= 3.5 && km(p, lieux.A) <= 7) || !placer("T")) return null;
    // les deux points : cercle de centre T ∩ médiatrice de [AB]
    const d = alea(4, 9) / 2, { T, A, B } = lieux;
    const I = V.milieu(A, B), u = V.normal(V.unitaire(V.moins(B, A)));
    const t0 = (T.x - I.x) * u.x + (T.y - I.y) * u.y, pied = V.plus(I, V.fois(u, t0)), h = km(T, pied);
    if (h > d - 0.8) return null; // le cercle doit couper nettement la médiatrice
    const k = Math.sqrt(d * d - h * h) * CM;
    deux = melanger([V.plus(pied, V.fois(u, k)), V.moins(pied, V.fois(u, k))]);
    if (km(...deux) < 2.2) return null;
    if (deux.some(X => !loinDuBord(c, X, 16) || Object.values(lieux).some(l => km(l, X) < 0.75))) return null;
    const [X, Y] = deux;
    const loin = n => Math.max(...deux.map(Z => km(lieux[n], Z))), pres = n => Math.min(...deux.map(Z => km(lieux[n], Z)));
    const disque = n => ({ type: "disque", centre: n, r: Math.ceil((loin(n) + 0.3) * 2) / 2 });
    const exterieur = n => ({ type: "exterieur", centre: n, r: Math.floor((pres(n) - 0.3) * 2) / 2 });
    const i3 = { type: "cote", pres: "M", loin: "E" };
    if (!placer("C", p => Math.max(...deux.map(Z => km(p, Z))) < 5.5)) return null;
    if (!placer("M", p => deux.every(Z => ecart({ lieux: { M: p, E: lieux.E } }, i3, Z) > 0.4))) return null;
    if (!placer("G", p => { const e = km(p, X) - km(p, Y); return e < -1.1; })) return null;
    const i7 = { type: "disque", centre: "G", r: demi((km(lieux.G, X) + km(lieux.G, Y)) / 2) };
    if (ecart(c, i7, X) < 0.45 || ecart(c, i7, Y) > -0.45) return null;
    c.indices = [disque("C"), exterieur("P"), i3, choisir([disque("M"), exterieur("E"), exterieur("G")]),
      { type: "mediatrice", pres: "A", loin: "B" }, { type: "cercle", centre: "T", r: d }, i7];
    if (c.indices.some(i => i.r != null && (i.r < 1.5 || i.r > 7))) return null;
    c.tresor = X; c.leurre = Y;
    // chaque indice de zone doit vraiment réduire la zone (au moins 10 % de ce qui reste)
    let reste = grille(c);
    for (const ind of c.indices.slice(0, 4)) {
      const r = reste.filter(p => ecart(c, ind, p) > 0);
      if (r.length > 0.9 * reste.length) return null;
      reste = r;
    }
    return c;
  }
  function grille(c, pas = 14) {
    const pts = [];
    for (let x = 7; x < L; x += pas) for (let y = 7; y < H; y += pas) if (surIle(c, { x, y })) pts.push({ x, y });
    return pts;
  }
  function creer() {
    for (let i = 0; i < 200000; i++) { const c = essai(); if (c) return c; }
    throw new Error("carte introuvable");
  }

  /* ---------- Les phrases ---------- */
  const kms = r => ecrireNombre(r) + "\u00a0km";
  function phrase(ind) {
    if (ind.type === "disque") return `à moins de <strong>${kms(ind.r)}</strong> ${DU[ind.centre]}`;
    if (ind.type === "exterieur") return `à plus de <strong>${kms(ind.r)}</strong> ${DU[ind.centre]}`;
    if (ind.type === "cercle") return `à exactement <strong>${kms(ind.r)}</strong> ${DU[ind.centre]}`;
    if (ind.type === "mediatrice") return `à égale distance ${DU[ind.pres]} et ${DU[ind.loin]}`;
    return `plus près ${DU[ind.pres]} que ${DU[ind.loin]}`;
  }
  function figureNom(ind) {
    const cm = ind.r != null ? ecrireNombre(ind.r) + "\u00a0cm" : "";
    if (ind.type === "disque") return `le disque de centre ${ind.centre} et de rayon ${cm}`;
    if (ind.type === "exterieur") return `l'extérieur du disque de centre ${ind.centre} et de rayon ${cm}`;
    if (ind.type === "cercle") return `le cercle de centre ${ind.centre} et de rayon ${cm}`;
    if (ind.type === "mediatrice") return `la médiatrice de [${ind.pres}${ind.loin}]`;
    return `la zone du côté de ${ind.pres} par rapport à la médiatrice de [${ind.pres}${ind.loin}]`;
  }

  /* ---------- Le dessin ---------- */
  const NS = (t, a, ...e) => svg(t, a, ...e);
  const groupe = (html, x, y, k = 1) => { const g = NS("g", { transform: `translate(${x},${y}) scale(${k})` }); g.innerHTML = html; return g; };
  const ENCRE = `stroke="#4b3621" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;
  // Chaque dessin est posé juste au-dessus du point exact (0, 0)
  const DESSINS = {
    P: `<path d="M0,-6 q-5,-14 3,-28" fill="none" stroke="#7a5230" stroke-width="4" stroke-linecap="round"/><path d="M3,-34 q-14,-8 -20,4 q10,-5 20,-4 q-8,4 -9,12 q8,-4 9,-12 q12,0 16,9 q0,-14 -16,-9 q4,-9 14,-9 q-8,-6 -14,9 z" fill="#4f8a4c" ${ENCRE} stroke-width="1"/>`,
    C: `<path d="M-17,-7 L0,-32 L17,-7 Z" fill="#d9793b" ${ENCRE}/><path d="M-5,-7 L0,-23 L5,-7 Z" fill="#5a3218"/><path d="M0,-32 v-7 l8,3 l-8,3" fill="#b3372a" ${ENCRE} stroke-width="1"/>`,
    M: `<path d="M-9,-7 L-6,-29 H6 L9,-7 Z" fill="#f1e2c0" ${ENCRE}/><path d="M-8,-29 L0,-37 L8,-29 Z" fill="#9c4a2f" ${ENCRE}/><g stroke="#4b3621" stroke-width="2.4" stroke-linecap="round"><path d="M-15,-44 L15,-16 M15,-44 L-15,-16"/></g><rect x="-3" y="-15" width="6" height="8" fill="#5a3218"/>`,
    E: `<path d="M-20,-20 Q0,-12 19,-24 L12,-7 H-13 Z" fill="#8a5a34" ${ENCRE}/><path d="M-3,-17 L4,-42" ${ENCRE} stroke-width="2.6"/><path d="M3,-40 L17,-30 L0,-27 Z" fill="#efe4cb" ${ENCRE} stroke-width="1.2"/>`,
    A: `<path d="M-7,-7 L-4,-31 H4 L7,-7 Z" fill="#fbf4e2" ${ENCRE}/><path d="M-6.2,-14 H6.2 L5.4,-20 H-5.4 Z" fill="#b3372a"/><rect x="-5" y="-38" width="10" height="7" fill="#f5c84b" ${ENCRE} stroke-width="1.2"/><path d="M-6,-38 L0,-44 L6,-38 Z" fill="#b3372a" ${ENCRE} stroke-width="1.2"/><path d="M8,-36 l11,-4 M8,-33 l11,2 M-8,-36 l-11,-4 M-8,-33 l-11,2" stroke="#d79a1e" stroke-width="1.8" stroke-linecap="round"/>`,
    T: `<path d="M-18,-26 L0,-38 L18,-26 Z" fill="#ead7a8" ${ENCRE}/><path d="M-13,-26 V-11 M-4.5,-26 V-11 M4.5,-26 V-11 M13,-26 V-11" stroke="#4b3621" stroke-width="4"/><path d="M-13,-26 V-11 M-4.5,-26 V-11 M4.5,-26 V-11 M13,-26 V-11" stroke="#ead7a8" stroke-width="2"/><rect x="-18" y="-11" width="36" height="4" fill="#ead7a8" ${ENCRE} stroke-width="1.2"/>`,
    G: `<path d="M-21,-7 Q-19,-26 -7,-30 Q3,-38 12,-27 Q21,-22 21,-7 Z" fill="#9a958a" ${ENCRE}/><path d="M-8,-7 Q-8,-21 1,-21 Q9,-20 9,-7 Z" fill="#2b2320"/>`
  };
  DESSINS.B = DESSINS.A;

  function dessiner(c, { etiquette = "Carte de l'île" } = {}) {
    const s = NS("svg", { viewBox: `0 0 ${L} ${H}`, class: "geo carte-ile", role: "img", "aria-label": etiquette });
    const contour = cote(c.miroir), d = chemin(contour);
    const id = "ile" + Math.floor(performance.now() * 1000) % 1e9; // sans toucher au hasard de la partie
    s.append(NS("defs", {}, NS("clipPath", { id: id + "c" }, NS("path", { d })), NS("clipPath", { id: id + "f" }, NS("rect", { x: 0, y: 0, width: L, height: H }))));
    s.append(NS("rect", { x: 0, y: 0, width: L, height: H, class: "ile-mer" }));
    for (const [w, o] of [[34, .16], [20, .22], [8, .35]]) s.append(NS("path", { d, fill: "none", stroke: "#fff", "stroke-width": w, "stroke-opacity": o, "stroke-linejoin": "round" }));
    s.append(NS("path", { d, class: "ile-terre" }));
    // reliefs et végétation, discrets, loin des lieux
    const deco = NS("g", { class: "ile-deco" }), pris = Object.values(c.lieux);
    [[140, 200], [262, 128], [392, 92], [396, 262], [522, 178], [300, 330], [150, 300], [520, 290], [382, 160], [250, 250], [560, 170], [110, 170]].map(([x, y]) => miroir({ x, y }, c.miroir)).forEach((p, i) => {
      if (pris.some(q => Math.abs(q.x - p.x) < 44 && q.y - p.y < 52 && p.y - q.y < 34) || !loinDuBord(c, p, 18)) return;
      deco.append(groupe(i % 3 === 0 ? `<path d="M-16,8 L-5,-10 L2,1 L8,-6 L17,8"/>` : i % 3 === 1 ? `<path d="M-9,6 q-7,-3 -3,-8 q0,-7 8,-6 q7,-3 9,3 q7,1 4,7 q-2,5 -8,3 q-5,3 -10,1 M0,6 v5"/>` : `<path d="M-10,5 q2,-8 4,0 M-2,5 q2,-10 4,0 M6,5 q2,-7 4,0"/>`, p.x, p.y));
    });
    s.append(deco);
    const zones = NS("g", { class: "ile-zones" }), traces = NS("g", { class: "ile-traces", "clip-path": `url(#${id}f)` });
    s.append(zones);
    for (const [n, p] of Object.entries(c.lieux)) s.append(groupe(DESSINS[n], p.x, p.y, 0.86));
    s.append(traces);
    for (const [n, p] of Object.entries(c.lieux))
      s.append(NS("circle", { cx: p.x, cy: p.y, r: 3.6, class: "ile-point" }), NS("text", { x: p.x + 11, y: p.y + 12, class: "ile-nom" }, n));
    // échelle et rose des vents dans la mer, dans les coins
    s.append(NS("path", { d: `M14,${H - 12} v-6 M14,${H - 15} h${CM} M${14 + CM},${H - 12} v-6`, class: "ile-echelle" }), NS("text", { x: 14 + CM / 2, y: H - 22, class: "ile-echelle-nom" }, "1 km"));
    return Object.assign(s, { zones, traces, idClip: id + "c", cadre: `url(#${id}f)` });
  }

  /* Assombrit tout ce qui ne vérifie pas les indices de zone ; trace les lignes (médiatrice, cercle) */
  function montrerIndices(s, c, indices) {
    s.zones.replaceChildren(); s.traces.replaceChildren();
    const voile = NS("mask", { id: s.idClip + "m", maskUnits: "userSpaceOnUse", x: 0, y: 0, width: L, height: H });
    let zone = false;
    for (const ind of indices) {
      const centre = c.lieux[ind.centre];
      if (ind.type === "disque") {
        voile.append(NS("path", { d: `M0,0 H${L} V${H} H0 Z M${centre.x - ind.r * CM},${centre.y} a${ind.r * CM},${ind.r * CM} 0 1 0 ${2 * ind.r * CM},0 a${ind.r * CM},${ind.r * CM} 0 1 0 ${-2 * ind.r * CM},0 Z`, "fill-rule": "evenodd", fill: "#fff" })); zone = true;
      } else if (ind.type === "exterieur") { voile.append(NS("circle", { cx: centre.x, cy: centre.y, r: ind.r * CM, fill: "#fff" })); zone = true; }
      if (ind.r != null) s.traces.append(NS("circle", { cx: centre.x, cy: centre.y, r: ind.r * CM, class: ind.type === "cercle" ? "ile-ligne" : "ile-limite" }));
      else {
        const p = c.lieux[ind.pres], q = c.lieux[ind.loin], m = V.milieu(p, q), u = V.unitaire(V.moins(q, p)), n = V.normal(u), k = 900;
        const a = V.plus(m, V.fois(n, k)), b = V.moins(m, V.fois(n, k));
        if (ind.type === "cote") {
          const e = V.plus(b, V.fois(u, k)), f = V.plus(a, V.fois(u, k));
          voile.append(NS("polygon", { points: [a, b, e, f].map(z => `${z.x},${z.y}`).join(" "), fill: "#fff" })); zone = true;
        }
        s.traces.append(NS("line", { x1: a.x, y1: a.y, x2: b.x, y2: b.y, class: ind.type === "cote" ? "ile-limite" : "ile-ligne" }));
      }
    }
    if (zone) s.zones.append(voile, NS("rect", { x: 0, y: 0, width: L, height: H, class: "ile-voile", mask: `url(#${s.idClip}m)`, "clip-path": `url(#${s.idClip})` }));
  }

  return { L, H, NOMS, DU, creer, essai, dessiner, montrerIndices, phrase, figureNom, convient, ecart, estLigne, surIle, km, grille };
})();

/* ---------- Hasard fixé par un code (le même code donne la même île et les mêmes épreuves) ---------- */
const HASARD = (() => {
  const normal = Math.random;
  return function fixer(graine) {
    if (!graine) { Math.random = normal; return; }
    let h = 1779033703 ^ graine.length;
    for (const ch of graine) { h = Math.imul(h ^ ch.charCodeAt(0), 3432918353); h = (h << 13) | (h >>> 19); }
    let a = h >>> 0;
    Math.random = () => { // mulberry32
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
})();
/* L'île d'une partie : fixée par le code s'il y en a un */
function ileDuCode(code) {
  HASARD(code ? "ile|" + code : "");
  const c = CARTE.creer();
  HASARD("");
  return c;
}
