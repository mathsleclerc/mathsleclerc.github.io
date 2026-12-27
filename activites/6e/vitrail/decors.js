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

/* L'atelier et maître Anselme sont une image (atelier.webp, 1280 × 570). La rosace, elle, est toujours
   dessinée par le code, dans la fenêtre vide de l'image : centre (639,5 ; 229), rayon 187. */
const ATELIER = (() => {
  const IMAGE = `<image href="atelier.webp" width="1280" height="570"`, FENETRE = { x: 639.5, y: 229, k: 1.817 };
  /* k : étape 0 à 7 ; 8 : accueil ; 9 : la fin. Plus il y a de verres posés, plus la fenêtre éclaire l'atelier. */
  function scene(k, verres, cible, etiquette) {
    const s = svg("svg", { viewBox: "0 0 1280 570", class: "decor", role: "img", "aria-label": etiquette || "L'atelier du verrier" });
    const poses = Object.values(verres), { x, y } = FENETRE;
    const taches = poses.map((v, i) => `<ellipse cx="${560 + (i * 97) % 170}" cy="${492 + (i * 23) % 56}" rx="46" ry="13" fill="${VERRES[v][2]}" opacity=".6"/>`).join("");
    s.innerHTML = `<defs><radialGradient id="halo-vitrail"><stop offset=".55" stop-color="#ffe9b0" stop-opacity=".5"/><stop offset="1" stop-color="#ffe9b0" stop-opacity="0"/></radialGradient></defs>
      ${IMAGE}/><g class="taches">${taches}</g>
      ${poses.length ? `<g class="halo"><circle cx="${x}" cy="${y}" r="330" fill="url(#halo-vitrail)" opacity="${(poses.length / 16 * .9).toFixed(2)}"/></g>` : ""}
      <g transform="translate(${x},${y}) scale(${FENETRE.k})">${ROSACE.dessin(verres, { cible })}</g>`;
    return s;
  }
  function portrait() {
    const s = svg("svg", { viewBox: "935 135 150 150", class: "portrait", role: "img", "aria-label": "Maître Anselme" });
    s.innerHTML = `<defs><clipPath id="rond-anselme"><circle cx="1010" cy="210" r="74"/></clipPath></defs>${IMAGE} clip-path="url(#rond-anselme)"/>`;
    return s;
  }
  return { scene, portrait };
})();
