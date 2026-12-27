/* =====================================================================
   ENQUÊTE AU MUSÉE — décors, personnages et dialogues (style « polar de nuit »)

   SCENES.facade()                       écran titre (façade sous la pluie)
   SCENES.salle(i, options)              décor de la salle i (0 à 6), avec la commissaire
       options.perso   : suspect affiché à droite (objet de SUSPECTS) ou null (silhouette « ? »)
       options.revele  : le suspect est dans la lumière, en couleur
       options.tampon  : "innocent", "innocente" ou "coupable"
   SCENES.portrait(s, {revele, taille})  portrait d'un suspect (ombre ou couleur)
   SCENES.dialogue()                     boîte de dialogue ; .dire(nom, texte) écrit lettre par lettre

   Les lieux et les personnages sont des images (dossier images/). Tout ce qui doit être exact ou bouger
   (textes, horloge, balance, diamant, lampe torche, pluie, tampons) est dessiné par le code, par-dessus.
   ===================================================================== */
const SCENES = (() => {
  const OR = "#e0b25c";
  const TITRE = "'Playfair Display', Didot, Georgia, serif";
  let compteur = 0;
  const lent = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Les personnages ---------- */
  const IMG = "images/";
  const LIEUX = ["accueil", "archives", "labo", "cameras", "galerie", "quai", "diamant"];
  // La commissaire Virgule, de trois quarts, bras tendu : sa lampe torche est en LAMPE
  const LAMPE = [331, 233];
  const commissaire = () => `<g class="respire"><image href="${IMG}virgule.webp" x="1" y="78" width="337" height="477"/></g>`;

  // Un suspect : l = largeur, h = hauteur, axe = milieu de la tête (en pixels de l'image d'origine)
  const TAILLES = { A: [333, 801, 168], B: [366, 841, 189], C: [313, 814, 167], D: [380, 841, 198], E: [291, 790, 143], F: [355, 820, 179], G: [336, 813, 163] };
  // Dessiné le haut de la tête en (0, 0) ; en ombre (contour doré) ou en couleur
  function corps(s, revele) {
    const [l, h, axe] = TAILLES[s.id];
    return `<image href="${IMG}${revele ? "suspect" : "ombre"}-${s.id.toLowerCase()}.webp" x="${-axe}" y="0" width="${l}" height="${h}"/>`;
  }

  function portrait(s, { revele = false, taille = 72 } = {}) {
    const id = "pf" + (++compteur);
    const fond = revele
      ? `<radialGradient id="${id}" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#fff6de"/><stop offset="1" stop-color="${s.fond}"/></radialGradient>`
      : `<radialGradient id="${id}" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#2a3f66"/><stop offset="1" stop-color="#0c1424"/></radialGradient>`;
    return `<svg class="portrait ${revele ? "revele" : "ombre"}" viewBox="-165 -22 330 330" width="${taille}" height="${taille}" aria-hidden="true">
      <defs>${fond}</defs><rect x="-165" y="-22" width="330" height="330" fill="url(#${id})"/>
      ${corps(s, revele)}
      ${revele ? "" : `<text x="0" y="172" text-anchor="middle" font-family="${TITRE}" font-size="110" fill="${OR}" opacity=".9">?</text>`}
    </svg>`;
  }

  /* ---------- Effets : grain, vignette, lampe torche ---------- */
  const defsCommuns = p => `
    <filter id="${p}-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
    <radialGradient id="${p}-vignette" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".75"/></radialGradient>`;
  const finitions = p => `<rect width="960" height="540" fill="url(#${p}-vignette)" pointer-events="none"/>
    <rect class="grain" width="960" height="540" filter="url(#${p}-grain)" pointer-events="none"/>`;

  function lampeTorche(p, lampe, spot, r, nuit) {
    return {
      defs: `<radialGradient id="${p}-trou"><stop offset="0" stop-color="#000"/><stop offset=".55" stop-color="#000" stop-opacity=".85"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
        <radialGradient id="${p}-chaud"><stop offset="0" stop-color="#ffdf9e" stop-opacity=".5"/><stop offset=".7" stop-color="#ffb347" stop-opacity=".08"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>
        <linearGradient id="${p}-cone" gradientUnits="userSpaceOnUse" x1="${lampe[0]}" y1="${lampe[1]}" x2="${spot[0]}" y2="${spot[1]}"><stop offset="0" stop-color="#fff2c4" stop-opacity=".35"/><stop offset="1" stop-color="#ffcf7a" stop-opacity=".06"/></linearGradient>
        <mask id="${p}-masque"><rect width="960" height="540" fill="#fff"/><polygon class="cone" fill="#000" fill-opacity=".55"/><circle class="spot" r="${r}" fill="url(#${p}-trou)"/></mask>`,
      calques: `<rect width="960" height="540" fill="#030712" fill-opacity="${nuit}" mask="url(#${p}-masque)" pointer-events="none"/>
        <polygon class="cone" fill="url(#${p}-cone)" pointer-events="none" style="mix-blend-mode:screen"/>
        <circle class="spot" r="${r}" fill="url(#${p}-chaud)" pointer-events="none" style="mix-blend-mode:screen"/>
        <g class="poussiere" pointer-events="none">${Array.from({ length: 14 }, (_, k) => `<circle cx="${(k * 53) % 150 - 75}" cy="${(k * 37) % 150 - 75}" r="${1 + (k % 3) * .6}" fill="#fff6dc" opacity=".7" style="animation-delay:-${k * .4}s"/>`).join("")}</g>`,
      activer(svgEl) {
        const cones = svgEl.querySelectorAll(".cone"), spots = svgEl.querySelectorAll(".spot"), pouss = svgEl.querySelector(".poussiere");
        const placer = (sx, sy) => {
          const [lx, ly] = lampe, dx = sx - lx, dy = sy - ly, n = Math.hypot(dx, dy) || 1, ux = -dy / n, uy = dx / n, k = r * .62;
          const pts = `${lx + ux * 6},${ly + uy * 6} ${lx - ux * 6},${ly - uy * 6} ${sx - ux * k},${sy - uy * k} ${sx + ux * k},${sy + uy * k}`;
          cones.forEach(c => c.setAttribute("points", pts));
          spots.forEach(c => { c.setAttribute("cx", sx); c.setAttribute("cy", sy); });
          pouss.setAttribute("transform", `translate(${sx} ${sy})`);
        };
        placer(...spot);
        let attente = false;
        svgEl.addEventListener("pointermove", e => {
          if (attente) return;
          attente = true;
          requestAnimationFrame(() => {
            attente = false;
            const ctm = svgEl.getScreenCTM();
            if (!ctm) return;
            const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
            placer(Math.max(lampe[0] + 40, pt.x), pt.y);
          });
        });
      }
    };
  }

  /* ---------- Ce qui est dessiné par-dessus l'image de chaque salle ---------- */
  const aiguille = (deg, r, e) => `<path d="M513 108 L${(513 + r * Math.sin(deg * Math.PI / 180)).toFixed(1)} ${(108 - r * Math.cos(deg * Math.PI / 180)).toFixed(1)}" stroke="#1d2840" stroke-width="${e}" stroke-linecap="round"/>`;
  const DETAILS = [
    () => aiguille((10 + 14 / 60) * 30, 11, 3) + aiguille(14 * 6, 17, 2) + `<circle cx="513" cy="108" r="2.4" fill="#1d2840"/>`, // la pointeuse, arrêtée à 22 h 14
    () => "", () => "", () => "", () => "",
    () => `<text x="538.5" y="236.5" text-anchor="middle" font-family="Courier New, monospace" font-weight="bold" font-size="15" fill="#7fe0c4">-,- kg</text>`,
    () => ""
  ];

  /* ---------- Une salle ---------- */
  function salle(i, { perso = null, revele = false, tampon = null, diamant = false } = {}) {
    const p = "sc" + (++compteur);
    const L = lampeTorche(p, LAMPE, [560, 235], 175, revele ? .34 : .44);
    const xp = 800, k = .53, yp = perso ? 546 - TAILLES[perso.id][1] * k : 0;
    if (i + 1 < LIEUX.length) new Image().src = `${IMG}${LIEUX[i + 1]}.webp`; // la salle suivante se charge en avance
    const suspectSvg = perso
      ? `${revele ? `<path d="M${xp - 40} 0 L${xp + 40} 0 L${xp + 170} 540 L${xp - 170} 540 Z" fill="url(#${p}-projo)" class="eclaire"/>` : ""}
         <g transform="translate(${xp} ${yp}) scale(${k})"><g class="${revele ? "eclaire" : ""}"><g class="respire">${corps(perso, revele)}</g></g></g>
         ${revele ? "" : `<text x="${xp}" y="${yp + 92}" text-anchor="middle" font-family="${TITRE}" font-size="58" fill="${OR}">?</text>`}`
      : `<g transform="translate(${xp} 100) scale(1.5)"><g class="respire"><path d="M-15 98 C-15 116 -24 121 -42 127 C-60 133 -66 148 -68 176 L-73 300 H73 L68 176 C66 148 60 133 42 127 C24 121 15 116 15 98 Z M-29 72 a29 34 0 1 1 58 0 a29 34 0 1 1 -58 0 Z" fill="#05080f" stroke="#c9a45c" stroke-opacity=".75" stroke-width="2"/><path d="M-13 90 H13 V112 H-13 Z" fill="#05080f"/></g></g>
         <text x="${xp}" y="228" text-anchor="middle" font-family="${TITRE}" font-size="58" fill="${OR}" opacity=".85">?</text>`;
    const motTampon = { innocent: "INNOCENT", innocente: "INNOCENTE", coupable: "COUPABLE" }[tampon];
    const couleurTampon = tampon === "coupable" ? "#e0483e" : "#3fae6a";
    const cadre = document.createElement("div");
    cadre.className = "scene-decor";
    cadre.innerHTML = `<svg viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>${defsCommuns(p)}${L.defs}
        <radialGradient id="${p}-projo" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#fff1c8" stop-opacity=".5"/><stop offset="1" stop-color="#fff1c8" stop-opacity="0"/></radialGradient></defs>
      <rect width="960" height="540" fill="#101b33"/><image href="${IMG}${LIEUX[i]}.webp" width="960" height="540"/>${DETAILS[i]()}
      ${revele ? "" : suspectSvg}
      ${L.calques}
      ${commissaire()}
      ${revele ? suspectSvg : ""}
      ${diamant ? `<g class="eclaire" transform="translate(0 -22)"><circle cx="490" cy="266" r="46" fill="#bfe6ff" opacity=".18"/>
        <path d="M466 256 L478 242 H502 L514 256 L490 284 Z" fill="#d8f2ff" stroke="#fff" stroke-width="2"/>
        <path d="M466 256 H514 M478 242 L484 256 L490 284 M502 242 L496 256 L490 284" stroke="#7fb8e0" stroke-width="1.4" fill="none"/>
        <path class="clignote" d="M524 236 v14 M517 243 h14" stroke="#fff" stroke-width="2.5"/></g>` : ""}
      ${motTampon ? `<g transform="translate(${xp - 10} 330)"><g class="tampon-scene"><rect x="-${motTampon.length * 13 + 14}" y="-30" width="${motTampon.length * 26 + 28}" height="60" rx="6" fill="#05080f" fill-opacity=".35" stroke="${couleurTampon}" stroke-width="6"/>
        <text x="0" y="11" text-anchor="middle" font-family="${TITRE}" font-weight="700" font-size="30" letter-spacing="4" fill="${couleurTampon}">${motTampon}</text></g></g>` : ""}
      ${finitions(p)}
    </svg>`;
    L.activer(cadre.firstElementChild);
    return cadre;
  }

  /* ---------- L'écran titre ---------- */
  function facade() {
    const p = "sc" + (++compteur);
    const cadre = document.createElement("div");
    cadre.className = "scene-decor";
    cadre.innerHTML = `<svg viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Le musée, la nuit, sous la pluie, entouré d'un ruban de police">
      <defs>${defsCommuns(p)}
        <radialGradient id="${p}-titre" cx=".5" cy=".6" r=".42"><stop offset="0" stop-color="#05080f" stop-opacity=".72"/><stop offset="1" stop-color="#05080f" stop-opacity="0"/></radialGradient>
        <radialGradient id="${p}-b"><stop offset="0" stop-color="#4f8bff" stop-opacity=".7"/><stop offset="1" stop-color="#4f8bff" stop-opacity="0"/></radialGradient>
        <radialGradient id="${p}-r"><stop offset="0" stop-color="#ff4646" stop-opacity=".6"/><stop offset="1" stop-color="#ff4646" stop-opacity="0"/></radialGradient>
      </defs>
      <rect width="960" height="540" fill="#0a1428"/><image href="${IMG}facade.webp" width="960" height="540"/><rect width="960" height="540" fill="url(#${p}-titre)"/>
      <text x="480" y="106" text-anchor="middle" font-family="${TITRE}" font-size="24" letter-spacing="9" font-weight="700" fill="#141724">MUSÉE</text>
      <circle cx="90" cy="420" r="160" fill="url(#${p}-b)" class="gyro-b"/><circle cx="880" cy="430" r="160" fill="url(#${p}-r)" class="gyro-r"/>
      <g transform="rotate(-6 480 470)"><rect x="-40" y="452" width="1040" height="34" fill="#f2c230"/>
        <text font-family="Impact, 'Arial Narrow', sans-serif" font-weight="bold" font-size="20" fill="#111" letter-spacing="2">${Array.from({ length: 5 }, (_, k) => `<tspan x="${-20 + k * 280}" y="476">POLICE · NE PAS FRANCHIR ·</tspan>`).join("")}</text></g>
      <g class="pluie" stroke="#9fb6dd" stroke-width="1.1" opacity=".45">${Array.from({ length: 60 }, (_, k) => `<line x1="${(k * 137) % 980}" y1="${(k * 71) % 540}" x2="${(k * 137) % 980 - 7}" y2="${(k * 71) % 540 + 22}" style="animation-delay:-${(k * .07).toFixed(2)}s"/>`).join("")}</g>
      <text x="480" y="300" text-anchor="middle" font-family="${TITRE}" font-size="76" letter-spacing="10" fill="#f3d9a2" stroke="#05080f" stroke-width="10" paint-order="stroke">ENQUÊTE</text>
      <text x="480" y="352" text-anchor="middle" font-family="${TITRE}" font-size="38" letter-spacing="14" fill="#f3d9a2" stroke="#05080f" stroke-width="8" paint-order="stroke">AU MUSÉE</text>
      <text x="480" y="390" text-anchor="middle" font-family="${TITRE}" font-style="italic" font-size="21" fill="#cfd8ea" stroke="#05080f" stroke-width="5" paint-order="stroke">L'affaire de l'Étoile des sables</text>
      ${finitions(p)}
    </svg>`;
    return cadre;
  }

  /* ---------- La boîte de dialogue ---------- */
  function dialogue() {
    const boite = document.createElement("div");
    boite.className = "dialogue";
    boite.innerHTML = `<p class="dialogue-nom"></p><p class="dialogue-texte"><span class="lu" aria-live="polite"></span><span class="tape" aria-hidden="true"></span></p><span class="dialogue-suite" aria-hidden="true">▼</span>`;
    const nom = boite.querySelector(".dialogue-nom"), lu = boite.querySelector(".lu"), tape = boite.querySelector(".tape");
    let minuteur = null, texteFinal = "";
    const finir = () => { clearTimeout(minuteur); minuteur = null; tape.innerHTML = texteFinal; boite.classList.remove("ecrit"); };
    boite.addEventListener("click", () => { if (minuteur) finir(); });
    return {
      el: boite,
      bouton(b) { boite.append(b); },
      dire(qui, texte) {
        clearTimeout(minuteur);
        boite.querySelector(".dialogue-bouton")?.remove();
        nom.textContent = qui;
        texteFinal = texte;
        lu.innerHTML = texte;
        const brut = texte.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
        if (lent()) { tape.innerHTML = texte; return; }
        boite.classList.add("ecrit");
        let i = 0;
        const pas = () => {
          i += 1;
          tape.textContent = brut.slice(0, i);
          if (i >= brut.length) return finir();
          minuteur = setTimeout(pas, /[.!?…:]/.test(brut[i - 1]) ? 120 : 22);
        };
        pas();
      }
    };
  }

  return { salle, facade, portrait, dialogue };
})();
