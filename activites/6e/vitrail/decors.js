/* =====================================================================
   LE VITRAIL BRISÉ — la rosace et l'atelier
   La rosace a 8 secteurs (un par étape), chacun en deux groupes de trois verres :
   le groupe 0 au bord, le groupe 1 au centre. verres["i.k"] = numéro de couleur.
   ===================================================================== */
const VERRES = [ // [nom, teinte, claire, profonde]
  ["Bleu cobalt", "#2457c5", "#5d8ff0", "#173a8c"], ["Rubis", "#c4263f", "#ec5a63", "#871530"], ["Ambre", "#eda01f", "#ffd05c", "#b96c0c"],
  ["Émeraude", "#178a5c", "#4fc48b", "#0d5c40"], ["Violet", "#7440b3", "#a67be0", "#4b2680"], ["Turquoise", "#1493a5", "#59cdd4", "#0c6272"], ["Rose", "#d9508f", "#f79abf", "#99305f"]
];
const ROSACE = (() => {
  const P = (r, a) => [r * Math.cos((a - 90) * Math.PI / 180), r * Math.sin((a - 90) * Math.PI / 180)].map(x => +x.toFixed(2));
  const A = i => P(35, i * 45), B = i => P(63, i * 45 + 22.5), C = i => P(97, i * 45);
  const poly = pts => "M" + pts.map(p => p.join(",")).join("L") + "Z";
  const pieces = (i, k) => k === 0
    ? [[poly([C(i), B(i), C(i + 1)]), 0], [`M${C(i)}A97,97 0 0 1 ${C(i + 1)}Z`, 2], [poly([B(i), B(i + 1), C(i + 1)]), 1]]
    : [[poly([[0, 0], A(i), A(i + 1)]), 1], [poly([A(i), A(i + 1), B(i)]), 0], [poly([A(i + 1), B(i), B(i + 1)]), 2]];
  /* contenu SVG d'une rosace de rayon 104, centrée en (0, 0) */
  function dessin(verres = {}, { cible = null, contour = false } = {}) {
    let s = contour ? `<circle r="103" fill="#fff" stroke="#222" stroke-width="1.2"/>` : `<circle r="104" fill="#0d1226"/>`, haut = "";
    for (let i = 0; i < 8; i++) for (let k = 0; k < 2; k++) {
      const c = verres[i + "." + k], vise = cible === i + "." + k;
      for (const [d, t] of pieces(i, k)) {
        if (contour) s += `<path d="${d}" fill="#fff" stroke="#222" stroke-width="1"/>`;
        else if (c != null) s += `<path d="${d}" fill="${VERRES[c][1 + t]}" stroke="#10142a" stroke-width="2.4" stroke-linejoin="round"/>`;
        else (vise ? haut += `<path class="vise" d="${d}" fill="#39466f" stroke="#ffd778" stroke-width="1.8" stroke-linejoin="round"/>` : s += `<path d="${d}" fill="#1b2342" stroke="#3a4670" stroke-width="1" stroke-linejoin="round"/>`);
      }
    }
    return s + haut + (contour ? `<circle r="97" fill="none" stroke="#222" stroke-width="1.2"/>` : `<circle r="100.5" fill="none" stroke="#8d93a8" stroke-width="7"/>`);
  }
  function svgSeul(verres, options = {}) {
    const s = svg("svg", { viewBox: "-106 -106 212 212", class: "rosace", role: "img", "aria-label": `La rosace : ${Object.keys(verres).length} groupes de verres posés sur 16` });
    s.innerHTML = dessin(verres, options);
    return s;
  }
  return { dessin, svg: svgSeul };
})();

const ATELIER = (() => {
  const W = 960, H = 380;
  const BOIS = "#a9713f", BOISF = "#7d4f2a", PIERRE = "#b9bfcd";
  const pierres = () => { let s = ""; for (let y = 0; y < 7; y++) for (let x = -1; x < 11; x++) s += `<rect x="${x * 96 + (y % 2) * 48 + 2}" y="${y * 44 + 2}" width="92" height="40" rx="3" fill="${(x * 7 + y * 5) % 4 ? "#aeb5c5" : "#a3abbd"}"/>`; return s; };
  const feuille = (x, y, a, dedans) => `<g transform="translate(${x},${y}) rotate(${a})"><rect width="96" height="66" fill="#fffdf4"/>${dedans}</g>`;
  const verre = (x, y, pts, c) => `<polygon transform="translate(${x},${y})" points="${pts}" fill="${c}" stroke="#2b3148" stroke-width="3" stroke-linejoin="round"/>`;
  const compas = (x, y, k = 1) => `<g transform="translate(${x},${y}) scale(${k})" stroke-linecap="round"><path d="M0,-92 L-26,0 M0,-92 L26,0" stroke="#d6a23a" stroke-width="8"/><circle cy="-94" r="10" fill="#8a6416"/><path d="M-26,0 l-3,10 M26,0 l3,10" stroke="#39415c" stroke-width="4"/></g>`;
  const rapporteur = (x, y) => { let s = `<path d="M${x - 66},${y} a66,66 0 0 1 132,0 z" fill="#dcecf7" stroke="#55708c" stroke-width="3"/>`; for (let i = 1; i < 12; i++) { const a = i * Math.PI / 12; s += `<path d="M${x + 64 * Math.cos(a)},${y - 64 * Math.sin(a)} L${x + 52 * Math.cos(a)},${y - 52 * Math.sin(a)}" stroke="#55708c" stroke-width="2.5"/>`; } return s + `<circle cx="${x}" cy="${y - 4}" r="4" fill="#55708c"/>`; };
  const bac = (x, c, pts) => `${verre(x + 14, 268, pts, c)}${verre(x + 48, 262, pts, c)}<path d="M${x},286 h112 v34 h-112 z" fill="${BOISF}"/><path d="M${x},297 h112" stroke="#5f3a1c" stroke-width="2"/>`;
  const TR = "0,22 18,-18 36,22", TR2 = "0,22 0,-20 34,22";
  const bougie = x => `<rect x="${x}" y="276" width="14" height="44" fill="#fff6dc"/><ellipse class="flamme" cx="${x + 7}" cy="266" rx="6" ry="11" fill="#ffc63d"/>`;
  const OBJETS = [
    () => feuille(70, 250, -5, `<path d="M20,52 L48,14 L76,52 Z" fill="none" stroke="#2457c5" stroke-width="3"/><path d="M30,30 l8,6 M58,36 l8,-6" stroke="#2457c5" stroke-width="2.5"/>`) + feuille(196, 256, 4, `<path d="M22,14 V52 H74 Z" fill="none" stroke="#c4263f" stroke-width="3"/><path d="M22,42 h10 v10" fill="none" stroke="#c4263f" stroke-width="2.5"/>`),
    () => compas(150, 306) + verre(228, 294, "0,24 40,-26 74,24", "#5d8ff0"),
    () => rapporteur(150, 318) + verre(238, 294, "0,24 14,-28 78,24", "#4fc48b"),
    () => bac(40, "#ec5a63", TR) + bac(176, "#ffd05c", TR2),
    () => feuille(80, 252, -4, [18, 30, 42].map(y => `<path d="M14,${y} h${y === 42 ? 40 : 66}" stroke="#7b8194" stroke-width="4"/>`).join("") + `<circle cx="78" cy="50" r="9" fill="#c4263f"/>`) + `<g transform="translate(238,300)"><path d="M-22,-8 h44 v-26 h-44 z" fill="#c4263f"/><rect x="-6" y="-66" width="12" height="34" fill="${BOISF}"/><rect x="-28" y="-8" width="56" height="9" fill="#871530"/></g>`,
    () => verre(76, 294, "0,24 38,-30 76,24", "#a67be0") + verre(116, 294, "0,-30 76,-30 38,24", "#59cdd4") + `<path d="M210,312 h92" stroke="#6f7688" stroke-width="7" stroke-linecap="round"/><path d="M226,300 h78" stroke="#8d93a8" stroke-width="7" stroke-linecap="round"/>`,
    () => `<ellipse cx="170" cy="312" rx="112" ry="12" fill="#fffdf4"/><ellipse cx="170" cy="312" rx="84" ry="8" fill="none" stroke="#2457c5" stroke-width="3"/>` + compas(204, 306, 1.15),
    () => bougie(80) + bougie(120) + bougie(262) + `<path d="M160,318 h72 l-8,-34 h-56 z" fill="#5d8ff0"/>${[[172, 268, "#ec5a63"], [196, 256, "#ffd05c"], [220, 268, "#f79abf"]].map(([x, y, c]) => `<path d="M196,290 L${x},${y}" stroke="#178a5c" stroke-width="4"/><circle cx="${x}" cy="${y}" r="12" fill="${c}"/>`).join("")}`
  ];
  const anselme = (x, y, k) => `<g transform="translate(${x},${y}) scale(${k})"><path d="M-34,0 V-62 Q-34,-92 0,-92 Q34,-92 34,-62 V0 Z" fill="#2f5b7a"/><path d="M-22,0 V-66 H22 V0 Z" fill="${BOIS}"/><path d="M-22,-66 L-14,-90 M22,-66 L14,-90" stroke="${BOIS}" stroke-width="6"/><rect x="-8" y="-104" width="16" height="16" fill="#e8b995"/><circle cy="-120" r="22" fill="#e8b995"/><path d="M-22,-118 Q-22,-84 0,-82 Q22,-84 22,-118 Q12,-106 0,-107 Q-12,-106 -22,-118 Z" fill="#e6e6ea"/><path d="M-24,-126 Q-24,-146 0,-146 Q24,-146 24,-126 Z" fill="#7a2f3b"/><circle cx="-8" cy="-119" r="2.6" fill="#2b2430"/><circle cx="8" cy="-119" r="2.6" fill="#2b2430"/><path d="M-6,-101 q6,5 12,0" fill="none" stroke="#8b5a4a" stroke-width="2.4" stroke-linecap="round"/></g>`;
  /* k : étape 0 à 7 ; 8 : accueil ; 9 : la fin. Les verres posés colorent la lumière au sol. */
  function scene(k, verres, cible, etiquette) {
    const s = svg("svg", { viewBox: `0 0 ${W} ${H}`, class: "decor", role: "img", "aria-label": etiquette || "L'atelier du verrier" });
    const n = Object.keys(verres).length, fin = k === 9;
    const taches = Object.entries(verres).map(([c, v], i) => `<ellipse cx="${400 + (i * 67) % 170}" cy="${344 + (i * 13) % 26}" rx="34" ry="8" fill="${VERRES[v][2]}" opacity=".55"/>`).join("");
    s.innerHTML = `<rect width="${W}" height="${H}" fill="#969fb3"/>${pierres()}<rect y="318" width="${W}" height="62" fill="#6b7389"/>
      ${n ? `<path class="rayons" d="M372,150 L300,380 H660 L588,150 Z" fill="#fff3c4" opacity="${(0.06 + n * 0.018).toFixed(2)}"/>` : ""}${taches}
      <circle cx="480" cy="164" r="152" fill="${PIERRE}"/><circle cx="480" cy="164" r="143" fill="#7f879c"/><g transform="translate(480,164) scale(1.32)">${ROSACE.dessin(verres, { cible })}</g>
      <rect x="20" y="320" width="306" height="14" rx="3" fill="${BOIS}"/><path d="M46,334 v46 M300,334 v46" stroke="${BOISF}" stroke-width="14"/>
      ${OBJETS[k === 8 ? 0 : fin ? 7 : k]()}
      ${anselme(fin ? 760 : 780, 372, 1.35)}${fin ? `<g transform="translate(876,372)"><path d="M-28,0 V-56 Q-28,-82 0,-82 Q28,-82 28,-56 V0 Z" fill="#eda01f"/><circle cy="-104" r="20" fill="#a86a45"/><path d="M-21,-102 Q-23,-128 0,-128 Q23,-128 21,-102 Q6,-116 -21,-102 Z" fill="#241712"/></g>` : `<path d="M868,372 l28,-190 M924,372 l-28,-190 M874,330 h46 M880,288 h34 M886,246 h22" stroke="${BOISF}" stroke-width="8" stroke-linecap="round"/>`}`;
    return s;
  }
  function portrait() {
    const s = svg("svg", { viewBox: "0 0 120 120", class: "portrait", role: "img", "aria-label": "Maître Anselme" });
    s.innerHTML = `<defs><clipPath id="rond-anselme"><circle cx="60" cy="60" r="58"/></clipPath></defs><circle cx="60" cy="60" r="58" fill="#cfe0ee"/><g clip-path="url(#rond-anselme)">${anselme(60, 176, 1)}</g>`;
    return s;
  }
  return { scene, portrait };
})();
