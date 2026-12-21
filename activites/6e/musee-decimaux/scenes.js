/* =====================================================================
   ENQUÊTE AU MUSÉE — décors, personnages et dialogues (style « polar de nuit »)

   SCENES.facade()                       écran titre (façade sous la pluie)
   SCENES.salle(i, options)              décor de la salle i (0 à 6), avec la commissaire
       options.perso   : suspect affiché à droite (objet de SUSPECTS) ou null (silhouette « ? »)
       options.revele  : le suspect est dans la lumière, en couleur
       options.tampon  : "innocent", "innocente" ou "coupable"
   SCENES.portrait(s, {revele, taille})  portrait d'un suspect (ombre ou couleur)
   SCENES.dialogue()                     boîte de dialogue ; .dire(nom, texte) écrit lettre par lettre

   Tout est dessiné en SVG : aucune image à charger.
   ===================================================================== */
const SCENES = (() => {
  const OR = "#e0b25c";
  const TITRE = "'Playfair Display', Didot, Georgia, serif";
  let compteur = 0;
  const lent = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Les personnages ---------- */
  // La commissaire Virgule (imperméable, chapeau, mèche en virgule), origine en haut du chapeau
  function commissaire(x, y, k = 1, lampe = true) {
    return `<g transform="translate(${x} ${y}) scale(${k})"><g class="respire">
      <path d="M-50 104 C-76 116 -84 170 -88 336 L88 336 C84 170 76 116 50 104 Z" fill="#0b1220" stroke="${OR}" stroke-width="2"/>
      <path d="M-50 104 L-14 150 L0 112 L14 150 L50 104" fill="#0e1728" stroke="${OR}" stroke-width="1.6"/>
      <path d="M-14 150 L-6 336 M14 150 L10 336" stroke="${OR}" stroke-width="1" opacity=".45"/>
      <rect x="-84" y="212" width="168" height="12" fill="#121c30" stroke="${OR}" stroke-width="1.2"/><rect x="-8" y="210" width="16" height="16" fill="none" stroke="${OR}" stroke-width="1.6"/>
      <circle cx="-24" cy="176" r="3" fill="${OR}" opacity=".7"/><circle cx="-24" cy="250" r="3" fill="${OR}" opacity=".7"/>
      <path d="M-22 100 L-30 84 L30 84 L22 100 Z" fill="#0b1220"/>
      <ellipse cx="2" cy="70" rx="29" ry="33" fill="#0d1526" stroke="${OR}" stroke-width="2"/>
      <path d="M24 52 C34 64 33 86 20 99" fill="none" stroke="${OR}" stroke-width="3" opacity=".9"/>
      <path d="M27 64 c12 1 14 17 3 23 c4-6 1-11-4-11 c-8 0-8-12 1-12z" fill="${OR}"/>
      <path d="M-40 44 C-38 6 40 6 42 44 Z" fill="#0b1220" stroke="${OR}" stroke-width="2"/>
      <path d="M-39 36 H41" stroke="#7a2e1d" stroke-width="6"/>
      <ellipse cx="2" cy="44" rx="66" ry="10" fill="#0b1220" stroke="${OR}" stroke-width="2"/>
      ${lampe ? `<path d="M46 120 C70 132 92 150 110 160 L104 174 C84 166 62 154 40 140 Z" fill="#0b1220" stroke="${OR}" stroke-width="1.6"/>
      <rect x="104" y="150" width="44" height="18" rx="4" fill="#2b3a58" stroke="${OR}" stroke-width="1.6" transform="rotate(-14 104 150)"/>
      <circle cx="148" cy="147" r="7" fill="#fff4c9"/>` : ""}
    </g></g>`;
  }

  // Un suspect, en pied (centre de la tête en (0, 72)) : en ombre ou en couleur
  function corps(s, revele) {
    const ombre = "#05080f";
    const peau = revele ? s.peau : ombre, habit = revele ? s.habit : ombre, ch = revele ? s.teinte : ombre;
    const frange = `<path d="M-30 64 C-30 34 30 34 30 64 C20 50 -20 50 -30 64Z" fill="${ch}"/>`;
    let derriere = "", devant = "";
    switch (s.cheveux) {
      case "long": derriere = `<path d="M-36 66 C-38 26 38 26 36 66 L40 142 H-40 Z" fill="${ch}"/>`; devant = frange; break;
      case "casquette": devant = `<path d="M-32 56 C-30 26 30 26 32 56 Z" fill="${revele ? s.habit : ombre}"/><path d="M26 52 L62 56 L60 63 L24 60Z" fill="${revele ? "#1d2c44" : ombre}"/>${revele ? `<rect x="-7" y="36" width="14" height="9" rx="2" fill="${OR}"/>` : ""}`; break;
      case "chignon": derriere = `<circle cx="0" cy="32" r="15" fill="${ch}"/>`; devant = frange; break;
      case "court": devant = `<path d="M-31 64 C-33 30 33 30 31 64 C26 50 14 46 0 46 C-14 46 -26 50 -31 64Z" fill="${ch}"/>`; break;
      case "carre": derriere = `<path d="M-36 64 C-38 28 38 28 36 64 V106 H-36Z" fill="${ch}"/>`; devant = frange; break;
      case "boucles": devant = [[-24, 50], [-13, 40], [0, 36], [13, 40], [24, 50], [-30, 62], [30, 62]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="12" fill="${ch}"/>`).join(""); break;
      case "chauve": devant = `<path d="M-30 76 c-4-10 -1-18 4-20 v24z M30 76 c4-10 1-18 -4-20 v24z" fill="${ch}"/>`; break;
    }
    const formes = `${derriere}
      <path d="M-62 300 C-62 172 -50 130 -20 122 L20 122 C50 130 62 172 62 300 Z" fill="${habit}"/>
      <rect x="-11" y="96" width="22" height="30" fill="${peau}"/>
      <ellipse cx="-29" cy="76" rx="5" ry="8" fill="${peau}"/><ellipse cx="29" cy="76" rx="5" ry="8" fill="${peau}"/>
      <ellipse cx="0" cy="72" rx="29" ry="33" fill="${peau}"/>
      ${devant}`;
    if (!revele) return `<g stroke="#c9a45c" stroke-opacity=".8" stroke-width="5" stroke-linejoin="round">${formes}</g><g stroke="none">${formes}</g>`;
    const accessoire = s.id === "G" ? `<rect x="-20" y="160" width="40" height="26" rx="4" fill="#2b2b2b"/><circle cx="0" cy="173" r="8" fill="#6d7a8c" stroke="#111" stroke-width="2"/><path d="M-30 124 L-14 160 M30 124 L14 160" stroke="#2b2b2b" stroke-width="3"/>`
      : s.id === "D" ? `<rect x="-62" y="230" width="124" height="14" fill="#5b3a1a"/><rect x="18" y="236" width="12" height="22" fill="#9aa7b8"/>`
      : s.id === "B" ? `<rect x="-30" y="166" width="20" height="13" rx="2" fill="${OR}"/>`
      : s.id === "F" ? `<path d="M-62 200 H62" stroke="#0b5a5a" stroke-width="12"/>`
      : `<path d="M-18 122 L0 152 L18 122" fill="#eef2f7"/>`;
    const lunettes = s.lunettes ? `<g fill="none" stroke="#2b2b2b" stroke-width="2.6"><circle cx="-11" cy="74" r="8.5"/><circle cx="11" cy="74" r="8.5"/><path d="M-2.5 74 h5"/></g>` : "";
    return `${formes}${accessoire}
      <circle cx="-11" cy="74" r="3.4" fill="#2b2b2b"/><circle cx="11" cy="74" r="3.4" fill="#2b2b2b"/>
      <path d="M-19 63 l9 -3 M10 60 l9 3" stroke="${s.teinte}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M-10 89 q10 8 20 0" fill="none" stroke="#7a3e2e" stroke-width="2.6" stroke-linecap="round"/>
      ${lunettes}`;
  }

  function portrait(s, { revele = false, taille = 72 } = {}) {
    const id = "pf" + (++compteur);
    const fond = revele
      ? `<radialGradient id="${id}" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#fff6de"/><stop offset="1" stop-color="${s.fond}"/></radialGradient>`
      : `<radialGradient id="${id}" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#2a3f66"/><stop offset="1" stop-color="#0c1424"/></radialGradient>`;
    return `<svg class="portrait ${revele ? "revele" : "ombre"}" viewBox="-75 16 150 150" width="${taille}" height="${taille}" aria-hidden="true">
      <defs>${fond}</defs><rect x="-75" y="16" width="150" height="150" fill="url(#${id})"/>
      ${corps(s, revele)}
      ${revele ? "" : `<text x="0" y="92" text-anchor="middle" font-family="${TITRE}" font-size="40" fill="${OR}" opacity=".9">?</text>`}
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
        <radialGradient id="${p}-chaud"><stop offset="0" stop-color="#ffdf9e" stop-opacity=".4"/><stop offset=".7" stop-color="#ffb347" stop-opacity=".08"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>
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

  /* ---------- Le décor intérieur commun ---------- */
  function fenetre(p, x = 400) {
    return `<g>
      <rect x="${x}" y="22" width="180" height="120" fill="#24416e"/>
      <path d="M${x} 142 V82 A90 60 0 0 1 ${x + 180} 82 V142 Z" fill="#2d4f86" stroke="#6b86b6" stroke-width="5"/>
      <path d="M${x + 90} 30 V142 M${x} 100 H${x + 180}" stroke="#6b86b6" stroke-width="4"/>
      <circle cx="${x + 145}" cy="62" r="13" fill="#eef3ff"/><circle cx="${x + 145}" cy="62" r="24" fill="#eef3ff" opacity=".15"/>
      <clipPath id="${p}-vitre"><path d="M${x + 3} 140 V82 A87 57 0 0 1 ${x + 177} 82 V140 Z"/></clipPath>
      <g class="pluie" clip-path="url(#${p}-vitre)" stroke="#bcd0f2" stroke-width="1.2" opacity=".55">
        ${Array.from({ length: 20 }, (_, k) => `<line x1="${x + 5 + (k * 17) % 180}" y1="${30 + (k * 29) % 110}" x2="${x - 2 + (k * 17) % 180}" y2="${46 + (k * 29) % 110}" style="animation-delay:-${(k * .13).toFixed(2)}s"/>`).join("")}
      </g>
      <path d="M${x} 142 L${x + 180} 142 L${x + 300} 420 L${x - 110} 420 Z" fill="#aac4f0" opacity=".06"/>
    </g>`;
  }
  const tableau = (x, y, w, h, motif = "paysage") => `<g>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#7a5a26"/><rect x="${x + 7}" y="${y + 7}" width="${w - 14}" height="${h - 14}" fill="#22385c"/>
    ${motif === "paysage" ? `<path d="M${x + 7} ${y + h * .72} L${x + w * .3} ${y + h * .45} L${x + w * .5} ${y + h * .6} L${x + w * .75} ${y + h * .35} L${x + w - 7} ${y + h * .55} V${y + h - 7} H${x + 7}Z" fill="#355583"/>`
      : `<ellipse cx="${x + w / 2}" cy="${y + h * .42}" rx="${w * .18}" ry="${h * .2}" fill="#355583"/><path d="M${x + w * .2} ${y + h - 7} C${x + w * .25} ${y + h * .62} ${x + w * .75} ${y + h * .62} ${x + w * .8} ${y + h - 7}Z" fill="#355583"/>`}
    <rect x="${x + w / 2 - 22}" y="${y + h + 10}" width="44" height="8" fill="#c9b27a" opacity=".55"/></g>`;

  function interieur(p, props, avecFenetre) {
    return `<rect width="960" height="540" fill="url(#${p}-mur)"/>
      <g fill="none" stroke="#3a4f78" stroke-width="2" opacity=".7">${[40, 250, 470, 690].map(x => `<rect x="${x}" y="250" width="190" height="110" rx="3"/>`).join("")}</g>
      <path d="M0 236 H960" stroke="#5a7099" stroke-width="3"/>
      ${avecFenetre ? fenetre(p) : ""}
      <path d="M0 392 H960 V540 H0Z" fill="url(#${p}-sol)"/>
      <g stroke="#40557d" stroke-width="1.5" opacity=".8"><path d="M0 420 H960 M0 456 H960 M0 500 H960 M100 392 L0 470 M280 392 L180 540 M480 392 V540 M680 392 L780 540 M860 392 L960 470"/></g>
      <path d="M0 392 H960" stroke="#6b82ad" stroke-width="3"/>
      ${props}`;
  }
  const defsInterieur = p => `<linearGradient id="${p}-mur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22385f"/><stop offset=".7" stop-color="#1a2b4a"/><stop offset="1" stop-color="#132039"/></linearGradient>
    <linearGradient id="${p}-sol" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c3d60"/><stop offset="1" stop-color="#121b30"/></linearGradient>`;

  /* ---------- Le mobilier de chaque salle ---------- */
  const PROPS = [
    // 0 — L'accueil : comptoir, pointeuse, plan du musée
    () => `${tableau(60, 64, 150, 112)}
      <g><rect x="370" y="74" width="120" height="86" fill="#e8dcc0" stroke="#7a5a26" stroke-width="5"/>
        <g fill="none" stroke="#7a5a26" stroke-width="2">${[0, 1, 2, 3].map(k => `<rect x="${380 + k * 26}" y="96" width="22" height="22"/>`).join("")}${[0, 1, 2].map(k => `<rect x="${393 + k * 26}" y="124" width="22" height="22"/>`).join("")}</g>
        <text x="430" y="90" text-anchor="middle" font-family="${TITRE}" font-size="11" fill="#7a5a26">PLAN DU MUSÉE</text></g>
      <g><rect x="440" y="196" width="180" height="40" fill="#0b1220" stroke="${OR}" stroke-width="2"/><path d="M470 196 V170 M590 196 V170" stroke="${OR}"/>
        <text x="530" y="223" text-anchor="middle" font-family="${TITRE}" font-size="19" letter-spacing="6" fill="${OR}">ACCUEIL</text></g>
      <g><rect x="640" y="140" width="66" height="96" rx="6" fill="#2a3a58" stroke="#6b86b6" stroke-width="2"/>
        <circle cx="673" cy="172" r="20" fill="#e9eefb"/><path d="M673 172 V158 M673 172 L683 178" stroke="#1d2840" stroke-width="3" stroke-linecap="round"/>
        <rect x="655" y="202" width="36" height="8" fill="#0b1220"/><circle cx="696" cy="226" r="3.5" fill="#7fe0c4" class="clignote"/>
        ${[0, 1, 2, 3, 4, 5, 6].map(k => `<rect x="${636 + k * 11}" y="256" width="8" height="14" fill="${["#b4533c", "#27466e", "#3f7f4a", "#d08a1e", "#6b4b9a", "#0f7b7b", "#5c5048"][k]}" opacity=".85"/>`).join("")}</g>
      <g><rect x="352" y="292" width="320" height="14" fill="#5a4030" stroke="${OR}" stroke-width="1.5"/>
        <rect x="364" y="306" width="296" height="86" fill="#3a2a1c" stroke="${OR}" stroke-width="1.5"/>
        <path d="M412 306 V392 M512 306 V392 M612 306 V392" stroke="#5a4030" stroke-width="3"/>
        <path d="M600 292 l8 -30 h22 l8 30z" fill="#2f6b4a"/><rect x="616" y="262" width="4" height="30" fill="${OR}"/></g>`,
    // 1 — Les archives : étagères, cartons, échelle
    () => {
      const couleurs = ["#a8844f", "#8d6b3c", "#b8945c", "#97743f"];
      let cartons = "";
      [96, 166, 236, 306].forEach((y, r) => {
        let x = 352;
        for (let k = 0; x < 690; k++) {
          const w = 34 + ((k * 7 + r * 5) % 4) * 8, h = 40 + ((k + r) % 3) * 6;
          if (x + w > 692) break;
          cartons += `<rect x="${x}" y="${y + 60 - h}" width="${w}" height="${h}" fill="${couleurs[(k + r) % 4]}" stroke="#4a3520" stroke-width="1.5"/><rect x="${x + w / 2 - 9}" y="${y + 60 - h + 10}" width="18" height="10" fill="#efe6d2"/>`;
          x += w + 4;
        }
      });
      return `${tableau(70, 70, 130, 150, "portrait")}
        <g><rect x="342" y="80" width="10" height="312" fill="#3a2a1c"/><rect x="692" y="80" width="10" height="312" fill="#3a2a1c"/>
          ${[156, 226, 296, 366].map(y => `<rect x="342" y="${y}" width="360" height="9" fill="#5a4030"/>`).join("")}${cartons}</g>
        <g stroke="#6b4a2a" stroke-width="7" stroke-linecap="round"><path d="M716 392 L690 100 M756 392 L730 100"/><path d="M711 340 h40 M706 284 h40 M701 228 h40 M696 172 h40 M692 122 h40" stroke-width="5"/></g>
        <g><path d="M250 392 V330 M232 330 h36" stroke="#2a3a58" stroke-width="5"/><path d="M226 300 l18 -26 l18 26z" fill="#2f6b4a"/><ellipse cx="244" cy="304" rx="30" ry="9" fill="#ffe8a8" opacity=".2"/></g>`;
    },
    // 2 — Le laboratoire : paillasse, microscope, fioles, écran d'analyse
    () => `<g><rect x="380" y="70" width="270" height="150" rx="6" fill="#0b1322" stroke="#6b86b6" stroke-width="3"/>
        <text x="396" y="94" font-family="Courier New, monospace" font-size="13" fill="#7fe0c4">ANALYSE · SEMELLE 04</text>
        <path d="M470 110 c-24 0 -30 30 -26 52 c4 22 6 40 18 44 c16 4 22 -12 20 -30 c-2 -14 8 -22 10 -40 c2 -16 -8 -26 -22 -26z" fill="none" stroke="#7fe0c4" stroke-width="2"/>
        ${[0, 1, 2, 3, 4].map(k => `<path d="M${452 + k * 2} ${126 + k * 14} h${24 - k}" stroke="#7fe0c4" stroke-width="1.5" opacity=".7"/>`).join("")}
        <g fill="#7fe0c4">${[0, 1, 2, 3, 4, 5].map(k => `<rect x="${540 + k * 16}" y="${190 - [30, 60, 45, 80, 25, 52][k]}" width="10" height="${[30, 60, 45, 80, 25, 52][k]}" opacity=".75"/>`).join("")}</g>
        <rect class="balayage" x="384" y="104" width="262" height="3" fill="#7fe0c4" opacity=".6"/></g>
      ${tableau(70, 80, 140, 104)}
      <g><rect x="350" y="300" width="400" height="14" fill="#3b4f75" stroke="#6b86b6" stroke-width="1.5"/><rect x="362" y="314" width="376" height="78" fill="#26365a"/>
        <path d="M462 314 V392 M562 314 V392 M662 314 V392" stroke="#1a2740" stroke-width="3"/>
        <g fill="#9aa7b8"><rect x="392" y="286" width="50" height="14" rx="3"/><path d="M408 286 L424 226 L436 230 L424 286Z"/><rect x="412" y="216" width="30" height="16" rx="3" transform="rotate(20 427 224)"/><rect x="438" y="252" width="22" height="6"/></g>
        ${[[520, "#3fd0b0"], [568, "#ff9a4a"], [616, "#b07aff"]].map(([x, c]) => `<path d="M${x - 6} 246 h12 v14 l16 30 h-44 l16 -30z" fill="#bcd6f0" fill-opacity=".18" stroke="#bcd6f0" stroke-width="2"/><path d="M${x - 15} 280 h30 l5 10 h-40z" fill="${c}" opacity=".85"/><circle cx="${x}" cy="284" r="22" fill="${c}" opacity=".12"/>`).join("")}</g>`,
    // 3 — La salle des caméras : mur d'écrans, pupitre, caméra au plafond
    () => `${tableau(60, 70, 150, 112)}
      <g>${[0, 1, 2].map(c => [0, 1].map(l => {
        const x = 370 + c * 104, y = 66 + l * 82;
        return `<rect x="${x}" y="${y}" width="96" height="72" rx="4" fill="#0b1322" stroke="#6b86b6" stroke-width="2.5"/><rect x="${x + 6}" y="${y + 6}" width="84" height="60" fill="#13314a"/>
          <text x="${x + 10}" y="${y + 20}" font-family="Courier New, monospace" font-size="9" fill="#7fe0c4">CAM 0${c + 3 * l + 1}</text>
          ${(c + l) % 2 ? `<path d="M${x + 12} ${y + 54} H${x + 84}" stroke="#7fe0c4" stroke-width="1.5"/>${[0, 1, 2, 3, 4, 5, 6].map(k => `<path d="M${x + 12 + k * 12} ${y + 50} v8" stroke="#7fe0c4"/>`).join("")}`
            : `<path d="M${x + 14} ${y + 60} L${x + 40} ${y + 34} L${x + 56} ${y + 34} L${x + 82} ${y + 60}" fill="none" stroke="#7fe0c4" stroke-width="1.5" opacity=".7"/>`}
          ${c === 1 && l === 0 ? `<circle cx="${x + 82}" cy="${y + 16}" r="4" fill="#ff5252" class="clignote"/>` : ""}`;
      }).join("")).join("")}</g>
      <g><rect x="360" y="300" width="330" height="14" fill="#3b4f75"/><rect x="372" y="314" width="306" height="78" fill="#26365a"/><rect x="460" y="288" width="110" height="12" rx="3" fill="#0b1322" stroke="#6b86b6"/></g>
      <g transform="translate(700 0)"><rect x="22" y="0" width="8" height="40" fill="#33466c"/><rect x="0" y="38" width="60" height="26" rx="5" fill="#2a3a58" stroke="#5a6f96"/><circle cx="50" cy="51" r="8" fill="#05080f" stroke="#6b86b6"/><circle cx="12" cy="51" r="3.5" fill="#ff3b3b" class="clignote"/></g>`,
    // 4 — La galerie des statues : le gladiateur, une toise, des tableaux
    () => `${tableau(60, 64, 140, 170, "portrait")}
      <g><rect x="300" y="250" width="50" height="134" fill="#33466c"/><rect x="292" y="242" width="66" height="12" fill="#465c86"/><rect x="292" y="380" width="66" height="12" fill="#465c86"/>
        <path d="M304 242 C304 214 314 204 325 204 C336 204 346 214 346 242 Z" fill="#6f84ac"/><ellipse cx="325" cy="188" rx="15" ry="19" fill="#7d92ba"/></g>
      <g fill="#8a9ec6"><rect x="452" y="330" width="120" height="62" fill="#465c86"/><rect x="444" y="322" width="136" height="12" fill="#5a7099"/>
        <path d="M488 322 L494 250 L530 250 L536 322 Z"/><path d="M486 256 C486 200 538 200 538 256 L534 262 L490 262Z"/>
        <ellipse cx="512" cy="150" rx="20" ry="23"/><path d="M490 146 C490 116 534 116 534 146 Z" fill="#6f84ac"/><path d="M512 118 V100" stroke="#6f84ac" stroke-width="8"/>
        <circle cx="474" cy="250" r="30" fill="#6f84ac" stroke="#9fb2d6" stroke-width="3"/><path d="M540 230 L590 140" stroke="#9fb2d6" stroke-width="6" stroke-linecap="round"/><path d="M532 238 h18" stroke="#6f84ac" stroke-width="6"/>
        <path d="M494 172 h36 v20 h-36z" fill="#7d92ba"/></g>
      <g><path d="M612 392 V96" stroke="${OR}" stroke-width="3"/>${Array.from({ length: 30 }, (_, k) => `<path d="M612 ${392 - k * 10} h${k % 5 ? 8 : 16}" stroke="${OR}" stroke-width="${k % 5 ? 1.2 : 2}"/>`).join("")}</g>
      ${tableau(690, 60, 120, 96)}`,
    // 5 — Le quai de livraison : rideau métallique, caisses, balance
    () => `<g><rect x="360" y="70" width="330" height="322" fill="#2c3a55" stroke="#5a6f96" stroke-width="4"/>
        ${Array.from({ length: 22 }, (_, k) => `<path d="M362 ${84 + k * 13} H688" stroke="#3d4e70" stroke-width="3"/>`).join("")}
        <rect x="362" y="356" width="326" height="20" fill="#f2c230"/>${Array.from({ length: 11 }, (_, k) => `<path d="M${368 + k * 30} 376 l14 -20 h12 l-14 20z" fill="#111"/>`).join("")}</g>
      <g><path d="M520 0 V40" stroke="#33466c" stroke-width="3"/><path d="M496 40 h48 l14 22 h-76z" fill="#2a3a58"/><ellipse cx="520" cy="66" rx="26" ry="6" fill="#fff1c8" opacity=".5"/></g>
      ${[[150, 330, 70], [210, 330, 60], [176, 272, 58]].map(([x, y, w]) => `<g><rect x="${x}" y="${y}" width="${w}" height="${392 - y > 60 ? 62 : 392 - y}" fill="#7a5a32" stroke="#4a3520" stroke-width="2"/><path d="M${x} ${y} L${x + w} ${y + 58} M${x + w} ${y} L${x} ${y + 58}" stroke="#5a4024" stroke-width="3"/></g>`).join("")}
      <g><rect x="440" y="372" width="150" height="20" rx="3" fill="#9aa7b8" stroke="#5a6f96" stroke-width="2"/><rect x="574" y="290" width="10" height="82" fill="#5a6f96"/>
        <rect x="546" y="254" width="70" height="40" rx="5" fill="#0b1322" stroke="#6b86b6" stroke-width="2"/>
        <text x="581" y="281" text-anchor="middle" font-family="Courier New, monospace" font-weight="bold" font-size="17" fill="#7fe0c4">-,- kg</text>
        <rect x="462" y="328" width="80" height="44" fill="#b08850" stroke="#4a3520" stroke-width="2"/><path d="M462 344 h80" stroke="#d8c28e" stroke-width="5"/></g>`,
    // 6 — La salle du diamant : vitrine brisée sous un projecteur, casier
    () => `<g><path d="M455 0 L525 0 L600 390 L380 390 Z" fill="#fff1c8" opacity=".07"/>
        <rect x="430" y="300" width="120" height="92" fill="#2a3b5e" stroke="#7d93bd" stroke-width="3"/>
        <path d="M440 214 H540 V300 H440Z" fill="#9fd3ff" fill-opacity=".14" stroke="#b5d4f5" stroke-width="2"/>
        <path d="M470 214 L486 250 L462 270 M486 250 L522 240 M486 250 L498 300" stroke="#e3f0ff" stroke-width="1.6" fill="none"/>
        <rect x="474" y="292" width="32" height="8" fill="#7a2e1d"/>
        <path d="M462 404 l10-6 l4 8z M520 408 l12-3 l-3 9z M496 414 l7-8 l5 7z" fill="#e3f0ff" opacity=".8"/></g>
      <g><rect x="360" y="354" width="8" height="38" fill="${OR}"/><rect x="612" y="354" width="8" height="38" fill="${OR}"/><path d="M364 362 Q490 400 616 362" fill="none" stroke="#9b1c25" stroke-width="7"/></g>
      ${tableau(60, 64, 150, 112)}
      <g><rect x="640" y="226" width="74" height="166" rx="3" fill="#33466c" stroke="#6b86b6" stroke-width="2"/>${[244, 256, 268].map(y => `<path d="M652 ${y} h50" stroke="#1d2840" stroke-width="3"/>`).join("")}
        <rect x="700" y="300" width="6" height="22" fill="#1d2840"/><path d="M690 330 a8 8 0 0 1 16 0 v4" fill="none" stroke="${OR}" stroke-width="3"/><rect x="686" y="334" width="24" height="20" rx="3" fill="${OR}"/></g>`
  ];
  const FENETRE = [false, false, false, false, true, false, true];

  /* ---------- Une salle ---------- */
  function salle(i, { perso = null, revele = false, tampon = null, diamant = false } = {}) {
    const p = "sc" + (++compteur);
    const L = lampeTorche(p, [298, 239], [520, 240], 175, revele ? .5 : .64);
    const xp = 800, yp = 150, k = .92;
    const suspectSvg = perso
      ? `${revele ? `<path d="M${xp - 40} 0 L${xp + 40} 0 L${xp + 150} 420 L${xp - 150} 420 Z" fill="url(#${p}-projo)" class="eclaire"/><ellipse cx="${xp}" cy="422" rx="150" ry="20" fill="#fff1c8" opacity=".2" class="eclaire"/>` : ""}
         <g transform="translate(${xp} ${yp}) scale(${k})"><g class="${revele ? "eclaire" : ""}"><g class="respire">${corps(perso, revele)}</g></g></g>
         ${revele ? "" : `<text x="${xp}" y="${yp + 92}" text-anchor="middle" font-family="${TITRE}" font-size="40" fill="${OR}">?</text>`}`
      : `<g transform="translate(${xp} ${yp + 6}) scale(${k})"><g class="respire"><path d="M-62 300 C-62 172 -50 130 -20 122 L20 122 C50 130 62 172 62 300 Z" fill="#05080f" stroke="#3b4a68" stroke-width="2"/><ellipse cx="0" cy="72" rx="29" ry="33" fill="#05080f" stroke="#3b4a68" stroke-width="2"/><rect x="-11" y="96" width="22" height="30" fill="#05080f"/></g></g>
         <text x="${xp}" y="${yp + 84}" text-anchor="middle" font-family="${TITRE}" font-size="40" fill="${OR}" opacity=".85">?</text>`;
    const motTampon = { innocent: "INNOCENT", innocente: "INNOCENTE", coupable: "COUPABLE" }[tampon];
    const couleurTampon = tampon === "coupable" ? "#e0483e" : "#3fae6a";
    const cadre = document.createElement("div");
    cadre.className = "scene-decor";
    cadre.innerHTML = `<svg viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>${defsCommuns(p)}${defsInterieur(p)}${L.defs}
        <radialGradient id="${p}-projo" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#fff1c8" stop-opacity=".5"/><stop offset="1" stop-color="#fff1c8" stop-opacity="0"/></radialGradient></defs>
      ${interieur(p, PROPS[i](), FENETRE[i])}
      ${commissaire(150, 92, 1)}
      ${revele ? "" : suspectSvg}
      ${L.calques}
      ${revele ? suspectSvg : ""}
      ${diamant ? `<g class="eclaire"><circle cx="490" cy="266" r="46" fill="#bfe6ff" opacity=".18"/>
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
        <linearGradient id="${p}-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1428"/><stop offset="1" stop-color="#1c2f52"/></linearGradient>
        <linearGradient id="${p}-pave" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c2a44"/><stop offset="1" stop-color="#070c16"/></linearGradient>
        <radialGradient id="${p}-b"><stop offset="0" stop-color="#4f8bff" stop-opacity=".7"/><stop offset="1" stop-color="#4f8bff" stop-opacity="0"/></radialGradient>
        <radialGradient id="${p}-r"><stop offset="0" stop-color="#ff4646" stop-opacity=".6"/><stop offset="1" stop-color="#ff4646" stop-opacity="0"/></radialGradient>
        <radialGradient id="${p}-lune"><stop offset="0" stop-color="#eef3ff" stop-opacity=".4"/><stop offset="1" stop-color="#eef3ff" stop-opacity="0"/></radialGradient>
      </defs>
      <rect width="960" height="540" fill="url(#${p}-ciel)"/>
      <circle cx="820" cy="80" r="90" fill="url(#${p}-lune)"/><circle cx="820" cy="80" r="26" fill="#eef3ff"/>
      <g fill="#0c1424" stroke="#3b5079" stroke-width="2"><path d="M180 170 L480 70 L780 170 Z"/><rect x="200" y="170" width="560" height="22"/><rect x="200" y="192" width="560" height="200"/></g>
      <text x="480" y="150" text-anchor="middle" font-family="${TITRE}" font-size="26" letter-spacing="10" fill="#8ea3c9">MUSÉE</text>
      <g fill="#132038" stroke="#3b5079" stroke-width="2">${[230, 310, 390, 530, 610, 690].map(x => `<rect x="${x}" y="196" width="34" height="192"/>`).join("")}</g>
      <rect x="440" y="250" width="80" height="140" fill="${OR}" opacity=".85"/><rect x="440" y="250" width="80" height="140" fill="none" stroke="#7a5a26" stroke-width="3"/><path d="M480 250 V390" stroke="#7a5a26" stroke-width="3"/>
      <rect x="170" y="392" width="620" height="12" fill="#1d2b46"/><rect x="150" y="404" width="660" height="12" fill="#18243c"/>
      <path d="M0 416 H960 V540 H0Z" fill="url(#${p}-pave)"/><rect x="440" y="420" width="80" height="110" fill="${OR}" opacity=".12"/>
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

  return { salle, facade, portrait, dialogue, commissaire };
})();
