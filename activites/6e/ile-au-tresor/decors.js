/* Décors de l'île : illustrations dans images/, une par lieu, du matin (la plage) à la nuit (le trésor).
   Le code dessine par-dessus ce qui bouge et ce qui doit être exact : les ailes du moulin et le cercle
   décrit par leur bout, la médiatrice entre les deux phares.
   DECORS.scene(k) : k = 0 (arrivée), 1 à 7 (les lieux), 8 (le trésor). DECORS.perroquet() : Pi et ses humeurs. */
"use strict";
const DECORS = (() => {
  const W = 960, H = 380, DOSSIER = "images/";
  const LIEUX = ["arrivee", "plage", "campement", "moulin", "epave", "phares", "temple", "grotte", "tresor"];
  const HUMEURS = ["calme", "joie", "doute"];

  const lueur = (x, y, r) => `<circle class="lueur" cx="${x}" cy="${y}" r="${r}" fill="url(#lueur-ile)"/>`;
  const faisceau = (x, sens) => `<path class="faisceau" d="M${x},81 l${sens * 301.4},-62 v136 Z" fill="#ffe9a8" opacity=".42"/>`;
  const PAR_DESSUS = {
    2: lueur(465, 226, 62),
    3: `<circle cx="484" cy="157" r="147" fill="none" stroke="#b3372a" stroke-width="2.5" stroke-dasharray="9 8" opacity=".85"/>
        <g transform="translate(484,157)"><g class="ailes"><image href="${DOSSIER}ailes.webp" x="-149" y="-149" width="298" height="298"/></g></g>`,
    5: faisceau(178.6, 1) + faisceau(781.4, -1) +
      `<g stroke="#fff3cf" fill="none" stroke-width="2.5" stroke-linecap="round"><path d="M480,372 V22" stroke-width="3" stroke-dasharray="4 11"/>
        <path d="M178.6,340 H781.4 M480,328 h12 v12" opacity=".85"/><path d="M325,332 l-4,16 M333,332 l-4,16 M631,332 l-4,16 M639,332 l-4,16"/></g>
        <circle cx="178.6" cy="340" r="4.5" fill="#fff3cf"/><circle cx="781.4" cy="340" r="4.5" fill="#fff3cf"/>`,
    7: lueur(352, 270, 70) + lueur(450, 215, 95),
    8: lueur(497, 176, 190)
  };

  const vues = new Set();
  const precharger = nom => { if (!vues.has(nom)) { vues.add(nom); new Image().src = `${DOSSIER}${nom}.webp`; } };

  function scene(k, etiquette) {
    const s = svg("svg", { viewBox: `0 0 ${W} ${H}`, class: "decor", role: "img", "aria-label": etiquette || "Décor", preserveAspectRatio: "xMidYMid slice" });
    s.innerHTML = `<defs><radialGradient id="lueur-ile"><stop offset="0" stop-color="#ffdf8a" stop-opacity=".6"/><stop offset="1" stop-color="#ffc85a" stop-opacity="0"/></radialGradient></defs>
      <image href="${DOSSIER}${LIEUX[k]}.webp" width="${W}" height="${H}"/>${PAR_DESSUS[k] || ""}`;
    HUMEURS.forEach(h => precharger("pi-" + h));
    if (LIEUX[k + 1]) precharger(LIEUX[k + 1]);
    if (k === 2) precharger("ailes");
    return s;
  }

  /* Pi, le perroquet : noeud.humeur("calme" | "joie" | "doute") */
  function perroquet() {
    const image = el("img", { class: "pi", src: `${DOSSIER}pi-calme.webp`, alt: "Pi, le perroquet", width: "240", height: "240" });
    return Object.assign(image, { humeur: h => { image.src = `${DOSSIER}pi-${h}.webp`; } });
  }
  return { scene, perroquet };
})();
