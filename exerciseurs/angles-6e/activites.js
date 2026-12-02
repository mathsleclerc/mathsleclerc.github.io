/* =====================================================================
   EXERCISEUR « ANGLES » — 6e, chapitre 5

   Activités rangées comme les feuilles d'exercices : vocabulaire et
   notations, mesurer, tracer, calculer, bissectrice, diagramme circulaire.
   Le rapporteur (geometrie.js) se déplace et se tourne dans toutes les
   activités où il apparaît. Les angles dans un triangle sont au chapitre 9.

   PARCOURS (en bas du fichier) : le test « Je me teste » en 12 questions.
   ===================================================================== */

const F1 = "Feuille 1 — Vocabulaire et notations";
const F2 = "Feuille 2 — Mesurer un angle";
const F3 = "Feuille 3 — Tracer un angle";
const F4 = "Feuille 4 — Calculer la mesure d'un angle";
const F5 = "Feuille 5 — La bissectrice";
const F7 = "Feuille 7 — Le diagramme circulaire";

/* Notation : le chapeau couvre les trois lettres, ang("x", "O", "y") → xOy avec un chapeau (comme \widehat{xOy}) */
const ang = (a, s, b) => `<span class="nom-angle"><span class="angle">${a}${s}${b}</span></span>`;
const deg = x => `${x}°`;
const nbr = x => ecrireNombre(x); // nombre écrit à la française

/* Direction (dans le repère de l'écran) d'un angle en degrés compté dans le sens inverse des aiguilles d'une montre */
const dir = phi => ({ x: Math.cos(phi * DEG), y: -Math.sin(phi * DEG) });
const pt = (O, phi, r) => V.plus(O, V.fois(dir(phi), r));
const normaliser = a => ((a % 360) + 540) % 360 - 180; // entre −180 et 180
const mod360 = a => ((a % 360) + 360) % 360;
const nature = m => m === 0 ? "nul" : m < 90 ? "aigu" : m === 90 ? "droit" : m < 180 ? "obtus" : "plat";

/* Un angle dessiné : sommet O, côtés dans les directions alpha et alpha + theta */
function dessinerAngle(s, O, alpha, theta, { l1 = 190, l2 = 190, noms = ["x", "O", "y"], arc = true, classeCotes = "geo-objet" } = {}) {
  const A = pt(O, alpha, l1), B = pt(O, alpha + theta, l2);
  dessinerTrait(s, O, A, "segment", classeCotes);
  dessinerTrait(s, O, B, "segment", classeCotes);
  if (arc && theta > 0 && theta < 180) arcAngle(s, O, alpha, alpha + theta, 34);
  dessinerPoint(s, O, noms[1], { vers: V.fois(dir(alpha + theta / 2), -1) });
  dessinerTexte(s, pt(O, alpha - 6, l1 - 6), noms[0], "geo-nom-angle");
  dessinerTexte(s, pt(O, alpha + theta + 6, l2 - 6), noms[2], "geo-nom-angle");
  return { A, B };
}
/* Arc d'angle entre les directions phi1 et phi2 (phi2 > phi1), avec un texte facultatif */
function arcAngle(s, O, phi1, phi2, r, texte = "", classe = "geo-arc") {
  const P1 = pt(O, phi1, r), P2 = pt(O, phi2, r);
  s.append(svg("path", { d: `M${P1.x},${P1.y} A${r},${r} 0 ${phi2 - phi1 > 180 ? 1 : 0} 0 ${P2.x},${P2.y}`, class: classe }));
  if (texte) dessinerTexte(s, pt(O, (phi1 + phi2) / 2, r + 20), texte, "geo-mesure");
}

/* ---------- Rapporteur posé sur un angle ----------
   Le rapporteur (geometrie.js) : graduation bleue (extérieure) avec le 0 à droite, rouge (intérieure) avec le 0 à gauche.
   Pour mesurer l'angle de côtés alpha et alpha + theta, deux bonnes positions :
   – zéro bleu sur le premier côté : rotation −alpha ;
   – zéro rouge sur le second côté : rotation 180 − (alpha + theta). */
const rotationsBonnes = (alpha, theta) => [mod360(-alpha), mod360(180 - alpha - theta)];
function poserRapporteur(s, O, alpha, theta, depart = null) {
  const rap = creerRapporteur();
  const bonnes = rotationsBonnes(alpha, theta);
  if (depart) rap.placer(depart.x, depart.y, depart.rot); else rap.placer(O.x, O.y, bonnes[0]);
  s.append(rap);
  const mobile = rapporteurMobile(s, rap, [{ x: O.x, y: O.y, rot: bonnes }]);
  return { rap, mobile, bonnes };
}
const AIDE_RAPPORTEUR = "Fais glisser le rapporteur ; tourne-le avec la poignée orange ↻.";

/* Une demi-droite que l'on fait tourner autour de O en tirant sa poignée (angle entier) */
function demiDroiteMobile(s, O, phi0, longueur, nom) {
  const g = svg("g", { class: "rayon-mobile" });
  const trait = svg("line", { class: "rayon-trait" });
  const poignee = svg("circle", { r: 11, class: "rayon-poignee" });
  const etiquette = svg("text", { class: "geo-nom-angle" }, nom);
  g.append(trait, poignee, etiquette);
  s.append(g);
  const res = { phi: phi0, actif: true, touche: false };
  const placer = phi => {
    res.phi = Math.round(phi);
    const B = pt(O, res.phi, longueur), E = pt(O, res.phi + 5, longueur + 10);
    trait.setAttribute("x1", O.x); trait.setAttribute("y1", O.y);
    trait.setAttribute("x2", B.x); trait.setAttribute("y2", B.y);
    poignee.setAttribute("cx", B.x); poignee.setAttribute("cy", B.y);
    etiquette.setAttribute("x", E.x); etiquette.setAttribute("y", E.y + 5);
  };
  placer(phi0);
  let tire = false;
  poignee.addEventListener("pointerdown", e => { if (!res.actif) return; e.preventDefault(); e.stopPropagation(); tire = true; s.setPointerCapture?.(e.pointerId); });
  s.addEventListener("pointermove", e => {
    if (!tire) return;
    const p = coordSVG(s, e);
    res.touche = true;
    placer(Math.atan2(O.y - p.y, p.x - O.x) / DEG);
  });
  s.addEventListener("pointerup", () => { tire = false; });
  res.tourner = d => { if (res.actif) { res.touche = true; placer(res.phi + d); } };
  res.premierPlan = () => s.append(g);
  return res;
}
const boutonsRotation = (rayon, nom) => el("div", { class: "rotation" },
  el("span", {}, `Faire tourner ${nom} :`),
  ...[[-5, "↻ 5°"], [-1, "↻ 1°"], [1, "↺ 1°"], [5, "↺ 5°"]].map(([d, t]) => el("button", { type: "button", class: "btn", onclick: () => rayon.tourner(d) }, t)));

/* Ajuste le cadre d'une figure pour qu'elle contienne tous ces points (avec une marge) */
function cadrer(s, points, marge = 20) {
  const xs = points.map(p => p.x), ys = points.map(p => p.y);
  const x0 = Math.min(...xs) - marge, y0 = Math.min(...ys) - marge;
  const l = Math.max(...xs) + marge - x0, h = Math.max(...ys) + marge - y0;
  s.setAttribute("viewBox", `${x0} ${y0} ${l} ${h}`);
  s.setAttribute("width", Math.round(l)); s.setAttribute("height", Math.round(h));
}

/* Une figure « angle » de taille standard */
const figure = (l = 560, h = 380) => figureGeo(l, h, "Figure");

/* ---------- Diagramme circulaire ---------- */
const COULEURS = ["#3f7fd0", "#e8821e", "#2e8b57", "#b83280", "#d4a017"];
function diagramme(parts, { r = 100, lettres = false, taille = 250 } = {}) {
  const s = svg("svg", { viewBox: `0 0 ${taille} ${taille}`, width: taille, height: taille, class: "diagramme", role: "img", "aria-label": "Diagramme circulaire" });
  const C = { x: taille / 2, y: taille / 2 };
  let debut = 90; // on part de midi, dans le sens des aiguilles d'une montre
  parts.forEach((p, i) => {
    const fin = debut - p.angle;
    const P1 = pt(C, debut, r), P2 = pt(C, fin, r);
    s.append(svg("path", { d: `M${C.x},${C.y} L${P1.x},${P1.y} A${r},${r} 0 ${p.angle > 180 ? 1 : 0} 1 ${P2.x},${P2.y} Z`, fill: COULEURS[i % 5], class: "secteur" }));
    if (lettres) {
      const M = pt(C, (debut + fin) / 2, r * 0.62);
      s.append(svg("text", { x: M.x, y: M.y + 5, class: "secteur-texte" }, p.nom));
    }
    debut = fin;
  });
  return s;
}
/* La légende d'un diagramme : un carré de couleur par catégorie */
const legendeDiagramme = parts => el("ul", { class: "diag-legende" },
  ...parts.map((p, i) => el("li", {}, el("span", { class: "carre", style: `background:${COULEURS[i % 5]}` }), p.nom)));

/* ---------- Horloge ---------- */
function horloge(h, m) {
  const s = svg("svg", { viewBox: "0 0 260 260", width: 230, height: 230, class: "horloge", role: "img", "aria-label": `Horloge : ${h} h ${m || ""}` });
  const C = { x: 130, y: 130 };
  s.append(svg("circle", { cx: 130, cy: 130, r: 118, class: "h-cadran" }));
  for (let k = 0; k < 60; k++) {
    const phi = 90 - 6 * k, gros = k % 5 === 0;
    const a = pt(C, phi, 112), b = pt(C, phi, gros ? 98 : 106);
    s.append(svg("line", { x1: a.x, y1: a.y, x2: b.x, y2: b.y, class: gros ? "h-grad gros" : "h-grad" }));
    if (gros) { const t = pt(C, phi, 84); s.append(svg("text", { x: t.x, y: t.y + 6, class: "h-num" }, String(k / 5 || 12))); }
  }
  const aiguille = (phi, l, classe) => { const b = pt(C, phi, l); s.append(svg("line", { x1: 130, y1: 130, x2: b.x, y2: b.y, class: classe })); };
  aiguille(90 - (30 * (h % 12) + m / 2), 58, "h-heures");
  aiguille(90 - 6 * m, 88, "h-minutes");
  s.append(svg("circle", { cx: 130, cy: 130, r: 5, class: "h-centre" }));
  return s;
}

const ACTIVITES = [

  /* ================= Feuille 1 — Vocabulaire et notations ================= */

  {
    groupe: F1,
    id: "sommet-cotes",
    titre: "Sommet et côtés",
    description: "Reconnaître le sommet et les côtés d'un angle.",
    generer() {
      const [S, P, Q] = tirerLettres(3);
      const s = figure();
      const alpha = alea(-20, 60), theta = alea(35, 140);
      const O = { x: 200 + alea(-20, 20), y: 250 };
      const A = pt(O, alpha, 150), B = pt(O, alpha + theta, 150);
      dessinerTrait(s, O, A, "demi", "geo-objet");
      dessinerTrait(s, O, B, "demi", "geo-objet");
      arcAngle(s, O, alpha, alpha + theta, 34);
      dessinerPoint(s, O, S, { vers: V.fois(dir(alpha + theta / 2), -1) });
      dessinerPoint(s, A, P, { vers: dir(alpha - 90) });
      dessinerPoint(s, B, Q, { vers: dir(alpha + theta + 90) });
      const bonne = `[${S}${P}) et [${S}${Q})`;
      const cotes = melanger([bonne, `[${P}${S}) et [${Q}${S})`, `(${S}${P}) et (${S}${Q})`, `[${S}${P}] et [${S}${Q}]`]);
      const sommets = melanger([S, P, Q]);
      return {
        consigne: `Voici l'angle ${ang(P, S, Q)}.`,
        figure: s,
        classeLigne: "etapes",
        ligne: `<div class="etape-pb"><p>Quel est son sommet ?</p>[s]</div><div class="etape-pb"><p>Quels sont ses côtés ?</p>[s]</div>`,
        listes: [sommets, cotes],
        solutions: [sommets.indexOf(S), cotes.indexOf(bonne)],
        verifier(v) {
          if (v.some(x => x == null)) return { etat: "incomplet", message: "Réponds aux deux questions." };
          const fautes = [];
          if (sommets[v[0]] !== S) fautes.push("le sommet");
          if (cotes[v[1]] !== bonne) fautes.push("les côtés");
          return fautes.length ? { etat: "faux", message: `À revoir : ${fautes.join(" et ")}.` } : { etat: "juste" };
        },
        indice: "Dans le nom de l'angle, la lettre du sommet est au milieu. Les côtés sont deux demi-droites qui partent du sommet.",
        correction: `Le sommet est ${S} : c'est la lettre du milieu dans ${ang(P, S, Q)}. Les côtés sont les demi-droites ${bonne}, qui partent du sommet.`
      };
    }
  },

  {
    groupe: F1,
    id: "nommer-angle",
    titre: "Nommer un angle",
    description: "Trois lettres, le sommet au milieu, et le chapeau sur les trois.",
    generer() {
      const troisPoints = Math.random() < 0.6;
      const [a, S, b] = troisPoints ? tirerLettres(3) : [choisir(["x", "u", "r"]), choisir(tirerLettres(4)), null];
      const c = troisPoints ? b : { x: "y", u: "v", r: "s" }[a];
      const s = figure();
      const alpha = alea(-15, 40), theta = alea(40, 130);
      const O = { x: 210, y: 260 };
      const A = pt(O, alpha, 170), B = pt(O, alpha + theta, 170);
      dessinerTrait(s, O, A, "demi", "geo-objet");
      dessinerTrait(s, O, B, "demi", "geo-objet");
      arcAngle(s, O, alpha, alpha + theta, 34);
      dessinerPoint(s, O, S, { vers: V.fois(dir(alpha + theta / 2), -1) });
      if (troisPoints) {
        dessinerPoint(s, A, a, { vers: dir(alpha - 90) });
        dessinerPoint(s, B, c, { vers: dir(alpha + theta + 90) });
      } else {
        dessinerTexte(s, pt(O, alpha - 7, 175), a, "geo-nom-angle");
        dessinerTexte(s, pt(O, alpha + theta + 7, 175), c, "geo-nom-angle");
      }
      const justes = [ang(a, S, c), ang(c, S, a)];
      const bonne = choisir(justes);
      const options = melanger([bonne, ang(S, a, c), ang(a, c, S), `${a}${S}${c}`]);
      return {
        consigne: "Quelle est la bonne notation de cet angle ?",
        figure: s,
        choix: options,
        solutionChoix: bonne,
        verifier: (v, ch) => ({ etat: justes.includes(ch) ? "juste" : "faux", message: ch === `${a}${S}${c}` ? "N'oublie pas le chapeau : sans lui, ce n'est pas le nom d'un angle." : "" }),
        indice: "La lettre du sommet se place au milieu, et le chapeau couvre les trois lettres.",
        correction: `Le sommet est ${S} : il se place au milieu, et le chapeau couvre les trois lettres. On écrit ${justes[0]} (ou ${justes[1]}).`
      };
    }
  },

  {
    groupe: F1,
    id: "nature-figure",
    titre: "Aigu, droit, obtus ou plat ?",
    description: "Reconnaître la nature d'un angle, avec l'équerre si besoin.",
    generer() {
      const nat = choisir(["aigu", "aigu", "droit", "obtus", "obtus", "plat"]);
      const theta = { aigu: alea(4, 16) * 5, droit: 90, obtus: alea(20, 34) * 5, plat: 180 }[nat];
      const s = figure(640, 420);
      s.classList.add("geo-manipuler");
      const alpha = alea(-35, 35);
      const O = { x: 400, y: 240 };
      dessinerAngle(s, O, alpha, theta, { l1: alea(140, 200), l2: alea(140, 200), arc: theta < 180 });
      if (theta === 180) arcAngle(s, O, alpha, alpha + 179.9, 30);
      const equerre = creerEquerre();
      equerre.placer(24, 404, 0);
      s.append(equerre);
      const mobile = rendreMobile(s, equerre, { points: [O], angles: [mod360(-alpha), mod360(90 - alpha - theta)] });
      return {
        consigne: "Quelle est la nature de cet angle ? Tu peux faire glisser l'équerre (et la tourner avec ↻) pour comparer avec un angle droit.",
        figure: s,
        choix: ["aigu", "droit", "obtus", "plat"],
        solutionChoix: nat,
        verifier: (v, c) => ({ etat: c === nat ? "juste" : "faux" }),
        indice: "Pose le coin de l'équerre sur le sommet, un bord sur un côté : l'autre côté est-il dans l'équerre, sur son bord ou en dehors ?",
        correction: `Cet angle mesure ${theta}° : c'est un angle ${nat}. Aigu : entre 0° et 90° ; droit : 90° ; obtus : entre 90° et 180° ; plat : 180°.`,
        surCorrection() { equerre.placer(O.x, O.y, mod360(-alpha)); },
        bloquer: mobile.bloquer
      };
    }
  },

  {
    groupe: F1,
    id: "nature-mesure",
    titre: "D'après la mesure",
    description: "89° : aigu ; 91° : obtus ; 180° : plat…",
    generer() {
      const m = choisir([0, 90, 180, alea(1, 89), alea(1, 89), alea(85, 89), alea(91, 95), alea(91, 179), alea(91, 179)]);
      const nat = nature(m);
      return {
        consigne: `Un angle mesure ${m}°. Quelle est sa nature ?`,
        choix: ["nul", "aigu", "droit", "obtus", "plat"],
        solutionChoix: nat,
        verifier: (v, c) => ({ etat: c === nat ? "juste" : "faux" }),
        indice: "Nul : 0° ; aigu : entre 0° et 90° ; droit : 90° ; obtus : entre 90° et 180° ; plat : 180°.",
        correction: `${m}° : c'est un angle ${nat}${nat === "aigu" ? " (entre 0° et 90°)" : nat === "obtus" ? " (entre 90° et 180°)" : ""}.`
      };
    }
  },

  {
    groupe: F1,
    id: "estimer",
    titre: "Estimer un angle",
    description: "Trouver la bonne mesure à l'œil, sans rapporteur.",
    generer() {
      const theta = alea(2, 34) * 5;
      const s = figure();
      const alpha = alea(-30, 40);
      dessinerAngle(s, { x: 270, y: 240 }, alpha, theta, { l1: 170, l2: 170 });
      // les autres mesures se terminent par le même chiffre, pour qu'on ne puisse pas deviner
      const candidats = [];
      for (let v = theta % 10 || 10; v <= 175; v += 10) candidats.push(v);
      let options;
      do {
        options = [theta];
        for (const v of melanger(candidats)) if (options.length < 4 && options.every(o => Math.abs(o - v) >= 30)) options.push(v);
      } while (options.length < 4);
      const choix = options.sort((a, b) => a - b).map(deg);
      return {
        consigne: "Sans mesurer, quelle est la mesure de cet angle ?",
        figure: s,
        choix,
        solutionChoix: deg(theta),
        verifier: (v, c) => ({ etat: c === deg(theta) ? "juste" : "faux" }),
        indice: "Compare d'abord avec un angle droit (90°) : l'angle est-il plus petit ou plus grand ? Puis avec la moitié d'un angle droit (45°)…",
        correction: `Cet angle mesure ${theta}° : il est ${theta < 90 ? "aigu, plus petit qu'un angle droit" : theta === 90 ? "droit" : "obtus, plus grand qu'un angle droit"}.`
      };
    }
  },

  /* ================= Feuille 2 — Mesurer un angle ================= */

  {
    groupe: F2,
    id: "lire-rapporteur",
    titre: "Lire un rapporteur",
    description: "Le rapporteur est bien placé : lire la bonne graduation.",
    generer() {
      const theta = alea(2, 34) * 5;
      const s = figure(600, 380);
      s.classList.add("geo-manipuler");
      const alpha = choisir([0, 0, alea(-20, 20)]);
      const O = { x: 300, y: 300 };
      dessinerAngle(s, O, alpha, theta, { l1: 220, l2: 220, arc: false });
      // le zéro bleu sur le premier côté, ou le zéro rouge sur le second
      const surPremier = Math.random() < 0.5;
      const { rap, mobile, bonnes } = poserRapporteur(s, O, alpha, theta);
      rap.placer(O.x, O.y, bonnes[surPremier ? 0 : 1]);
      // le cadre s'adapte au rapporteur (posé sur le second côté, il peut déborder sous le sommet)
      const rot = bonnes[surPremier ? 0 : 1];
      const bord = [pt(O, alpha, 235), pt(O, alpha + theta, 235)];
      for (let d = 0; d <= 180; d += 15) bord.push(pt(O, d - rot, 165));
      bord.push(pt(O, -rot, 165), pt(O, 180 - rot, 165), pt(O, 90 - rot, 215), pt(O, -90 - rot, 20));
      cadrer(s, bord, 18);
      return {
        consigne: "Le rapporteur est bien placé. Quelle est la mesure de l'angle ?",
        figure: s,
        ligne: `${ang("x", "O", "y")} = [n] °`,
        solutions: [theta],
        verifier(v) {
          const r = verifierNombre(v[0], theta);
          if (r.etat === "faux" && lireNombre(v[0]) === 180 - theta) r.message = `Tu as lu la mauvaise graduation ! Cet angle est ${theta < 90 ? "aigu : sa mesure est plus petite" : "obtus : sa mesure est plus grande"} que 90°.`;
          return r;
        },
        indice: "Repère le côté qui passe par un zéro, puis lis sur la graduation qui part de ce zéro. L'angle est-il aigu ou obtus ?",
        correction: `Le zéro de la graduation ${surPremier ? "bleue (extérieure)" : "rouge (intérieure)"} est sur un côté : on lit sur cette graduation, ${theta}°. Vérification : l'angle est ${nature(theta)}.`,
        surCorrection() { mobile.aller(O.x, O.y, bonnes[surPremier ? 0 : 1]); },
        bloquer: mobile.bloquer
      };
    }
  },

  {
    groupe: F2,
    id: "mesurer-rapporteur",
    titre: "Mesurer au rapporteur",
    description: "Placer soi-même le rapporteur, puis lire la mesure.",
    generer() {
      const theta = alea(2, 34) * 5;
      const s = figure(680, 500);
      s.classList.add("geo-manipuler");
      const alpha = alea(-25, 25);
      const O = { x: 440 + alea(-20, 20), y: 300 };
      dessinerAngle(s, O, alpha, theta, { l1: alea(180, 215), l2: alea(180, 215) });
      const { rap, mobile, bonnes } = poserRapporteur(s, O, alpha, theta, { x: 180, y: 470, rot: 0 });
      return {
        consigne: `${AIDE_RAPPORTEUR} Place son centre sur le sommet O et un zéro sur un côté (le contour devient vert), puis lis la mesure.`,
        figure: s,
        ligne: `${ang("x", "O", "y")} = [n] °`,
        solutions: [theta],
        verifier(v) {
          const r = verifierNombre(v[0], theta);
          if (r.etat === "faux" && lireNombre(v[0]) === 180 - theta) r.message = `Tu as lu la mauvaise graduation : l'angle est ${nature(theta)}.`;
          else if (r.etat === "faux" && !mobile.bienPlace()) r.message = "Vérifie d'abord la position du rapporteur : le centre sur le sommet O, le zéro sur un côté. Son contour devient vert quand il est bien placé.";
          return r;
        },
        indice: "1. Le centre du rapporteur sur le sommet. 2. Le zéro d'une graduation sur un côté. 3. On lit sur la graduation qui part de ce zéro.",
        correction: `Le rapporteur est maintenant bien placé : le zéro bleu est sur [Ox), on lit ${theta}° sur la graduation bleue.`,
        surCorrection() { mobile.aller(O.x, O.y, bonnes[0]); },
        bloquer: mobile.bloquer
      };
    }
  },

  /* ================= Feuille 3 — Tracer un angle ================= */

  {
    groupe: F3,
    id: "tracer-angle",
    titre: "Tracer un angle",
    description: "Faire tourner le second côté jusqu'à la mesure demandée.",
    generer() {
      const theta = alea(2, 34) * 5 + choisir([0, 0, 0, 2, 3]);
      const s = figure(600, 380);
      s.classList.add("geo-manipuler");
      const alpha = choisir([0, 0, alea(-15, 15)]);
      const O = { x: 300, y: 300 };
      dessinerTrait(s, O, pt(O, alpha, 230), "segment", "geo-objet");
      dessinerPoint(s, O, "O", { vers: dir(alpha - 90) });
      dessinerTexte(s, pt(O, alpha - 5, 235), "x", "geo-nom-angle");
      const { mobile } = poserRapporteur(s, O, alpha, 0);
      const rayon = demiDroiteMobile(s, O, alpha + 45, 215, "y");
      return {
        consigne: `Le rapporteur est posé sur [Ox) (tu peux le déplacer et le tourner). Fais tourner la demi-droite [Oy) en tirant le point orange, pour que ${ang("x", "O", "y")} = ${theta}°.`,
        figure: s,
        apresLigne: boutonsRotation(rayon, "[Oy)"),
        verifier() {
          if (!rayon.touche) return { etat: "incomplet", message: "Fais tourner la demi-droite [Oy) en tirant le point orange, ou avec les boutons." };
          const mesure = Math.abs(normaliser(rayon.phi - alpha));
          if (Math.abs(mesure - theta) <= 1) return { etat: "juste" };
          if (Math.abs(mesure - (180 - theta)) <= 1) return { etat: "faux", message: `Ton angle mesure ${mesure}° : tu as lu la mauvaise graduation. Prends celle dont le zéro est sur [Ox).` };
          return { etat: "faux", message: `Ton angle mesure ${mesure}°.` };
        },
        indice: `Le zéro bleu est sur [Ox) : lis ${theta} sur la graduation bleue. Un angle de ${theta}° est ${nature(theta)}.`,
        correction: `On lit ${theta} sur la graduation dont le zéro est sur [Ox) (la bleue). La bonne position est tracée en vert.`,
        surCorrection() { mobile.aller(O.x, O.y, mod360(-alpha)); dessinerTrait(s, O, pt(O, alpha + theta, 215), "segment", "geo-axe-correct"); },
        bloquer() { rayon.actif = false; mobile.bloquer(); }
      };
    }
  },

  /* ================= Feuille 4 — Calculer la mesure d'un angle ================= */

  {
    groupe: F4,
    id: "adjacents",
    titre: "Angles adjacents",
    description: "Même sommet, un côté commun : on additionne les mesures.",
    generer() {
      const a = alea(4, 14) * 5 + alea(0, 4), b = alea(4, 14) * 5 + alea(0, 4);
      const s = figure();
      const O = { x: 170, y: 290 }, base = alea(-5, 10);
      for (const [phi, n] of [[base, "x"], [base + a, "y"], [base + a + b, "z"]]) {
        dessinerTrait(s, O, pt(O, phi, 230), "segment", "geo-objet");
        dessinerTexte(s, pt(O, phi + 3, 240), n, "geo-nom-angle");
      }
      dessinerPoint(s, O, "O", { vers: V.fois(dir(base + (a + b) / 2), -1) });
      const total = Math.random() < 0.6;
      arcAngle(s, O, base, base + a, 60, `${a}°`);
      arcAngle(s, O, base + a, base + a + b, 90, total ? `${b}°` : "?");
      arcAngle(s, O, base, base + a + b, 135, total ? "?" : `${a + b}°`, "geo-arc pointille");
      return {
        consigne: total
          ? `Les angles ${ang("x", "O", "y")} et ${ang("y", "O", "z")} sont adjacents. ${ang("x", "O", "y")} = ${a}° et ${ang("y", "O", "z")} = ${b}°. Calcule ${ang("x", "O", "z")}.`
          : `Les angles ${ang("x", "O", "y")} et ${ang("y", "O", "z")} sont adjacents. ${ang("x", "O", "z")} = ${a + b}° et ${ang("x", "O", "y")} = ${a}°. Calcule ${ang("y", "O", "z")}.`,
        figure: s,
        ligne: `${total ? ang("x", "O", "z") : ang("y", "O", "z")} = [n] °`,
        solutions: [total ? a + b : b],
        verifier(v) {
          const r = verifierNombre(v[0], total ? a + b : b);
          if (r.etat === "faux" && !total && lireNombre(v[0]) === 2 * a + b) r.message = `${ang("y", "O", "z")} est une partie de ${ang("x", "O", "z")} : il faut soustraire, pas additionner.`;
          return r;
        },
        indice: `Les deux angles adjacents forment ensemble ${ang("x", "O", "z")} : ${ang("x", "O", "z")} = ${ang("x", "O", "y")} + ${ang("y", "O", "z")}.`,
        correction: total ? `${ang("x", "O", "z")} = ${ang("x", "O", "y")} + ${ang("y", "O", "z")} = ${a}° + ${b}° = ${a + b}°.` : `${ang("y", "O", "z")} = ${ang("x", "O", "z")} − ${ang("x", "O", "y")} = ${a + b}° − ${a}° = ${b}°.`
      };
    }
  },

  {
    groupe: F4,
    id: "angle-plat",
    titre: "Avec un angle plat",
    description: "Un angle plat mesure 180° : on calcule l'angle qui manque.",
    generer() {
      const a = alea(20, 160);
      const s = figure(560, 300);
      const O = { x: 280, y: 230 }, base = alea(-10, 10);
      dessinerTrait(s, pt(O, base + 180, 230), pt(O, base, 230), "segment", "geo-objet");
      dessinerTrait(s, O, pt(O, base + a, 190), "segment", "geo-objet");
      dessinerPoint(s, O, "O", { vers: dir(base - 90) });
      dessinerTexte(s, pt(O, base + 4, 235), "x", "geo-nom-angle");
      dessinerTexte(s, pt(O, base + 176, 235), "z", "geo-nom-angle");
      dessinerTexte(s, pt(O, base + a + 5, 200), "y", "geo-nom-angle");
      arcAngle(s, O, base, base + a, 45, `${a}°`);
      arcAngle(s, O, base + a, base + 180, 60, "?");
      return {
        consigne: `Les demi-droites [Ox) et [Oz) forment un angle plat, et ${ang("x", "O", "y")} = ${a}°. Calcule ${ang("y", "O", "z")}.`,
        figure: s,
        ligne: `${ang("y", "O", "z")} = [n] °`,
        solutions: [180 - a],
        verifier(v) {
          const r = verifierNombre(v[0], 180 - a);
          if (r.etat === "faux" && lireNombre(v[0]) === 360 - a) r.message = "Un angle plat mesure 180°, pas 360°.";
          return r;
        },
        indice: `${ang("x", "O", "z")} est un angle plat : il mesure 180°. Et ${ang("x", "O", "y")} + ${ang("y", "O", "z")} = ${ang("x", "O", "z")}.`,
        correction: `${ang("x", "O", "z")} est plat, donc ${ang("x", "O", "y")} + ${ang("y", "O", "z")} = 180°. Ainsi ${ang("y", "O", "z")} = 180° − ${a}° = ${180 - a}°.`
      };
    }
  },

  {
    groupe: F4,
    id: "secantes",
    titre: "Deux droites sécantes",
    description: "Quatre angles autour du point d'intersection, avec des angles plats.",
    generer() {
      const a = alea(25, 155);
      const s = figure(560, 360);
      const O = { x: 280, y: 180 }, base = alea(-15, 15);
      const [A, B, C, D] = ["A", "B", "C", "D"];
      const pA = pt(O, base, 200), pC = pt(O, base + 180, 200), pB = pt(O, base + a, 150), pD = pt(O, base + a + 180, 150);
      dessinerTrait(s, pC, pA, "droite", "geo-objet");
      dessinerTrait(s, pD, pB, "droite", "geo-objet");
      dessinerPoint(s, O, "O", { vers: dir(base + a / 2 + 180) });
      for (const [P, n, phi] of [[pA, A, base], [pB, B, base + a], [pC, C, base + 180], [pD, D, base + a + 180]]) dessinerPoint(s, P, n, { vers: dir(phi + 90) });
      arcAngle(s, O, base, base + a, 36, `${a}°`);
      arcAngle(s, O, base + a, base + 180, 50, "?", "geo-arc pointille");
      arcAngle(s, O, base + 180, base + a + 180, 36, "?");
      return {
        consigne: `Les droites (${A}${C}) et (${B}${D}) se coupent en O, et ${ang(A, "O", B)} = ${a}°. Calcule les deux angles marqués « ? ».`,
        figure: s,
        classeLigne: "etapes",
        ligne: `<div class="etape-pb"><p class="rep">${ang(B, "O", C)} = [n] °</p></div><div class="etape-pb"><p class="rep">${ang(C, "O", D)} = [n] °</p></div>`,
        solutions: [180 - a, a],
        verifier(v) {
          const x = v.map(lireNombre);
          if (x.some(isNaN)) return { etat: "incomplet", message: "Complète les deux angles." };
          const fautes = [];
          if (x[0] !== 180 - a) fautes.push(`${A}, O et ${C} sont alignés : ${ang(A, "O", B)} et ${ang(B, "O", C)} forment un angle plat`);
          if (x[1] !== a) fautes.push(`${B}, O et ${D} sont alignés : ${ang(B, "O", C)} et ${ang(C, "O", D)} forment aussi un angle plat`);
          return fautes.length ? { etat: "faux", message: "Indice : " + fautes.join(" ; ") + "." } : { etat: "juste" };
        },
        indice: "Sur une droite, les points sont alignés : deux angles adjacents qui « remplissent » la droite forment un angle plat (180°).",
        correction: `${A}, O et ${C} sont alignés, donc ${ang(B, "O", C)} = 180° − ${a}° = ${180 - a}°.<br>${B}, O et ${D} sont alignés, donc ${ang(C, "O", D)} = 180° − ${180 - a}° = ${a}°. ${ang(C, "O", D)} et ${ang(A, "O", B)} ont la même mesure : on dit qu'ils sont opposés par le sommet.`
      };
    }
  },

  {
    groupe: F4,
    id: "horloge",
    titre: "L'angle des aiguilles",
    description: "Quel angle forment les aiguilles d'une horloge ?",
    generer() {
      const h = alea(1, 11), demi = Math.random() < 0.3;
      const m = demi ? 30 : 0;
      const brut = Math.abs((30 * h + m / 2) - 6 * m);
      const angle = Math.min(brut, 360 - brut);
      return {
        consigne: `Il est ${h} h${demi ? " 30" : ""}. Quel est le plus petit angle formé par les deux aiguilles ?`,
        figure: horloge(h, m),
        ligne: "[d] °",
        solutions: [angle],
        verifier: v => verifierNombre(v[0], angle),
        indice: demi
          ? "Entre deux nombres de l'horloge, il y a 30°. Attention : à la demie, la petite aiguille est au milieu entre deux nombres !"
          : "Le tour complet fait 360° et il y a 12 nombres : entre deux nombres qui se suivent, il y a 360° ÷ 12 = 30°.",
        correction: demi
          ? `Entre deux nombres, il y a 360° ÷ 12 = 30°. La grande aiguille est sur le 6 ; la petite est à mi-chemin entre le ${h} et le ${h + 1}. L'angle mesure ${nbr(angle)}°.`
          : `Entre deux nombres, il y a 360° ÷ 12 = 30°. Les aiguilles sont séparées de ${Math.min(h, 12 - h)} intervalles : ${Math.min(h, 12 - h)} × 30° = ${angle}°.`
      };
    }
  },

  /* ================= Feuille 5 — La bissectrice ================= */

  {
    groupe: F5,
    id: "bissectrice-calcul",
    titre: "Calculer avec la bissectrice",
    description: "La bissectrice partage l'angle en deux angles de même mesure.",
    generer() {
      const s = figure();
      const alpha = alea(-10, 25);
      const O = { x: 200, y: 260 };
      const cas = choisir(["moitie", "moitie", "double", "reconnaitre"]);
      if (cas === "reconnaitre") {
        const egal = Math.random() < 0.5;
        const t1 = alea(4, 10) * 5, t2 = egal ? t1 : t1 + choisir([-1, 1]) * alea(1, 3) * 5;
        dessinerAngle(s, O, alpha, t1 + t2, { arc: false });
        dessinerTrait(s, O, pt(O, alpha + t1, 190), "segment", "geo-objet");
        dessinerTexte(s, pt(O, alpha + t1 + 4, 198), "z", "geo-nom-angle");
        arcAngle(s, O, alpha, alpha + t1, 60, `${t1}°`);
        arcAngle(s, O, alpha + t1, alpha + t1 + t2, 85, `${t2}°`);
        return {
          consigne: `La demi-droite [Oz) est-elle la bissectrice de l'angle ${ang("x", "O", "y")} ?`,
          figure: s,
          choix: ["Oui", "Non"],
          solutionChoix: egal ? "Oui" : "Non",
          verifier: (v, c) => ({ etat: (c === "Oui") === egal ? "juste" : "faux" }),
          indice: "La bissectrice partage l'angle en deux angles adjacents de même mesure.",
          correction: egal
            ? `Oui : ${ang("x", "O", "z")} = ${ang("z", "O", "y")} = ${t1}°, donc [Oz) partage l'angle en deux angles de même mesure.`
            : `Non : ${ang("x", "O", "z")} = ${t1}° et ${ang("z", "O", "y")} = ${t2}° n'ont pas la même mesure.`
        };
      }
      const moitie = alea(10, 80);
      const total = moitie * 2;
      dessinerAngle(s, O, alpha, total, { arc: false });
      dessinerTrait(s, O, pt(O, alpha + moitie, 190), "segment", "geo-objet");
      dessinerTexte(s, pt(O, alpha + moitie + 4, 198), "z", "geo-nom-angle");
      arcAngle(s, O, alpha, alpha + moitie, 50, "", "geo-arc code1");
      arcAngle(s, O, alpha + moitie, alpha + total, 50, "", "geo-arc code1");
      if (cas === "moitie") {
        return {
          consigne: `[Oz) est la bissectrice de ${ang("x", "O", "y")}, et ${ang("x", "O", "y")} = ${total}°. Combien mesure ${ang("x", "O", "z")} ?`,
          figure: s,
          ligne: `${ang("x", "O", "z")} = [n] °`,
          solutions: [moitie],
          verifier(v) {
            const r = verifierNombre(v[0], moitie);
            if (r.etat === "faux" && lireNombre(v[0]) === total * 2) r.message = "La bissectrice partage l'angle en deux : on divise par 2, on ne multiplie pas.";
            return r;
          },
          indice: "La bissectrice partage l'angle en deux angles de même mesure.",
          correction: `${ang("x", "O", "z")} = ${total}° ÷ 2 = ${moitie}°.`
        };
      }
      return {
        consigne: `[Oz) est la bissectrice de ${ang("x", "O", "y")}, et ${ang("x", "O", "z")} = ${moitie}°. Combien mesure ${ang("x", "O", "y")} ?`,
        figure: s,
        ligne: `${ang("x", "O", "y")} = [n] °`,
        solutions: [total],
        verifier(v) {
          const r = verifierNombre(v[0], total);
          if (r.etat === "faux" && lireNombre(v[0]) === moitie / 2) r.message = `${ang("x", "O", "z")} n'est que la moitié de ${ang("x", "O", "y")} : il faut multiplier par 2, pas diviser.`;
          return r;
        },
        indice: `${ang("x", "O", "y")} est formé de deux angles de ${moitie}°.`,
        correction: `${ang("x", "O", "y")} = 2 × ${moitie}° = ${total}°.`
      };
    }
  },

  {
    groupe: F5,
    id: "placer-bissectrice",
    titre: "Tracer la bissectrice",
    description: "Avec le rapporteur, faire tourner une demi-droite pour partager l'angle en deux.",
    generer() {
      const total = alea(3, 17) * 10; // la moitié tombe sur une graduation de 5°
      const s = figure(600, 380);
      s.classList.add("geo-manipuler");
      const alpha = choisir([0, 0, alea(-15, 15)]);
      const O = { x: 300, y: 300 };
      dessinerAngle(s, O, alpha, total, { l1: 230, l2: 230, arc: false });
      const { mobile } = poserRapporteur(s, O, alpha, total);
      const rayon = demiDroiteMobile(s, O, alpha + (total > 60 ? 10 : total + 20), 215, "z");
      return {
        consigne: `${ang("x", "O", "y")} = ${total}°. Fais tourner [Oz) (tire le point orange) pour qu'elle soit la bissectrice de ${ang("x", "O", "y")}.`,
        figure: s,
        apresLigne: boutonsRotation(rayon, "[Oz)"),
        verifier() {
          if (!rayon.touche) return { etat: "incomplet", message: "Fais tourner la demi-droite [Oz) en tirant le point orange, ou avec les boutons." };
          const m = normaliser(rayon.phi - alpha);
          if (Math.abs(m - total / 2) <= 1) return { etat: "juste" };
          return { etat: "faux", message: `Pour l'instant, ${ang("x", "O", "z")} = ${m}° et ${ang("z", "O", "y")} = ${total - m}° : ils n'ont pas la même mesure.` };
        },
        indice: `Calcule d'abord la moitié de ${total}°, puis lis-la sur la graduation dont le zéro est sur [Ox).`,
        correction: `${total}° ÷ 2 = ${total / 2}° : la bissectrice [Oz) fait un angle de ${total / 2}° avec [Ox). Elle est tracée en vert.`,
        surCorrection() { mobile.aller(O.x, O.y, mod360(-alpha)); dessinerTrait(s, O, pt(O, alpha + total / 2, 215), "segment", "geo-axe-correct"); },
        bloquer() { rayon.actif = false; mobile.bloquer(); }
      };
    }
  },

  /* ================= Feuille 7 — Le diagramme circulaire ================= */

  {
    groupe: F7,
    id: "lire-diagramme",
    titre: "Lire un diagramme circulaire",
    description: "Relier la mesure d'un secteur à une part du total.",
    generer() {
      const jeux = choisir([
        { titre: "Sport préféré des élèves", noms: ["Foot", "Danse", "Judo", "Natation"] },
        { titre: "Moyen de transport pour venir au collège", noms: ["Bus", "Vélo", "À pied", "Voiture"] },
        { titre: "Fruit préféré", noms: ["Pomme", "Banane", "Fraise", "Kiwi"] }
      ]);
      const decoupes = choisir([[180, 90, 60, 30], [120, 120, 90, 30], [90, 90, 120, 60], [180, 60, 60, 60], [150, 90, 90, 30], [240, 60, 30, 30]]);
      const angles = melanger([...decoupes]);
      const parts = jeux.noms.map((nom, i) => ({ nom, angle: angles[i] }));
      const total = choisir([24, 36, 48, 60, 120]);
      const p = parts[alea(0, 3)];
      const frac = { 180: "la moitié", 90: "le quart", 120: "le tiers", 60: "le sixième", 30: "le douzième", 240: "les deux tiers", 150: "les cinq douzièmes" }[p.angle];
      const cas = choisir(["effectif", "effectif", "partie"]);
      const fig = [el("p", { class: "diag-titre" }, jeux.titre), diagramme(parts), legendeDiagramme(parts)];
      if (cas === "partie" && ["la moitié", "le quart", "le tiers"].includes(frac)) {
        const options = ["la moitié", "le quart", "le tiers", "le sixième"];
        return {
          consigne: `Le secteur « ${p.nom} » a un angle de ${p.angle}°. Quelle part du disque représente-t-il ?`,
          figure: fig,
          choix: options,
          solutionChoix: frac,
          verifier: (v, c) => ({ etat: c === frac ? "juste" : "faux" }),
          indice: "Le disque entier fait 360°. La moitié : 180° ; le tiers : 120° ; le quart : 90°.",
          correction: `360° ÷ ${360 / p.angle} = ${p.angle}° : c'est ${frac} du disque.`
        };
      }
      const eff = total * p.angle / 360;
      return {
        consigne: `On a interrogé ${total} personnes. Le secteur « ${p.nom} » mesure ${p.angle}°. Combien de personnes ont répondu « ${p.nom} » ?`,
        figure: fig,
        ligne: "[n] personnes",
        solutions: [eff],
        verifier(v) {
          const r = verifierNombre(v[0], eff);
          if (r.etat === "faux" && lireNombre(v[0]) === p.angle) r.message = "Tu as donné la mesure de l'angle, pas le nombre de personnes.";
          return r;
        },
        indice: `Le disque entier (360°) représente les ${total} personnes. Quelle part du disque fait ${p.angle}° ?`,
        correction: Number.isInteger(360 / p.angle)
          ? `${p.angle}° = 360° ÷ ${360 / p.angle} : c'est ${frac} du disque. Le secteur représente donc ${frac} des ${total} personnes : ${total} ÷ ${360 / p.angle} = ${nbr(eff)} personnes.`
          : `Le secteur fait ${p.angle / 30} fois 30°, et 30° est le douzième du disque : ${total} ÷ 12 = ${total / 12} personnes pour 30°, donc ${p.angle / 30} × ${total / 12} = ${nbr(eff)} personnes.`
      };
    }
  },

  {
    groupe: F7,
    id: "angle-secteur",
    titre: "Calculer l'angle d'un secteur",
    description: "Proportionnalité : 360° pour le total, … pour une catégorie.",
    generer() {
      const total = choisir([12, 18, 20, 24, 30, 36, 40, 45, 60, 72, 90]);
      const unite = 360 / total;
      const k = alea(1, total - 1);
      const [texte, nom] = choisir([
        [`Dans un collège, on a interrogé ${total} élèves : ${k} viennent à vélo.`, "Vélo"],
        [`Dans un club de ${total} sportifs, ${k} font de la natation.`, "Natation"],
        [`Sur ${total} spectateurs, ${k} ont préféré le film d'animation.`, "Animation"]
      ]);
      return {
        consigne: `${texte} On veut représenter ces résultats par un diagramme circulaire. Quel est l'angle du secteur « ${nom} » ?`,
        classeLigne: "etapes",
        ligne: `<div class="etape-pb"><p>Angle pour 1 personne : 360° ÷ ${total} =</p><p class="rep">[n] °</p></div><div class="etape-pb"><p>Angle du secteur « ${nom} » :</p><p class="rep">[n] °</p></div>`,
        solutions: [unite, k * unite],
        verifier(v) {
          const x = v.map(lireNombre);
          if (x.some(isNaN)) return { etat: "incomplet", message: "Complète les deux cases." };
          if (x[0] !== unite) return { etat: "faux", message: `Le disque entier fait 360° pour ${total} personnes : 1 personne correspond à 360° ÷ ${total}.` };
          return verifierNombre(v[1], k * unite);
        },
        indice: "Le nombre de personnes et l'angle sont proportionnels : 360° correspondent à toutes les personnes.",
        correction: `360° ÷ ${total} = ${unite}° pour 1 personne, donc ${k} × ${unite}° = ${k * unite}° pour le secteur « ${nom} ».`
      };
    }
  },

  {
    groupe: F7,
    id: "quel-diagramme",
    titre: "Quel diagramme ?",
    description: "Choisir le diagramme qui correspond à un tableau.",
    generer() {
      const total = choisir([12, 24, 36]);
      const u = 360 / total;
      let e;
      do { e = [alea(1, total / 2), alea(1, total / 3), alea(1, total / 3)]; } while (e[0] + e[1] + e[2] >= total || new Set(e).size < 3);
      e.push(total - e[0] - e[1] - e[2]);
      const noms = ["A", "B", "C", "D"];
      const bon = e.map((x, i) => ({ nom: noms[i], angle: x * u }));
      const faux1 = e.map((x, i) => ({ nom: noms[i], angle: e[[1, 0, 3, 2][i]] * u }));
      const faux2 = e.map((x, i) => ({ nom: noms[i], angle: e[[2, 3, 0, 1][i]] * u }));
      const options = melanger([bon, faux1, faux2].map((p, i) => ({ p, i })));
      const cadre = el("div");
      cadre.innerHTML = `<table class="tab-effectifs"><tr><th>Réponse</th>${noms.map(n => `<th>${n}</th>`).join("")}<th>Total</th></tr><tr><th>Effectif</th>${e.map(x => `<td>${x}</td>`).join("")}<td>${total}</td></tr></table>`;
      return {
        consigne: "Quel diagramme circulaire représente ce tableau ? Clique dessus.",
        figure: cadre,
        choix: options.map(o => diagramme(o.p, { taille: 150, r: 64, lettres: true })),
        solutionChoix: options.findIndex(o => o.i === 0),
        verifier: (v, c) => ({ etat: options[c].i === 0 ? "juste" : "faux" }),
        indice: `Le plus grand effectif doit avoir le plus grand secteur. Chaque personne correspond à 360° ÷ ${total} = ${u}°.`,
        correction: `Chaque personne correspond à 360° ÷ ${total} = ${u}° : A → ${e[0] * u}°, B → ${e[1] * u}°, C → ${e[2] * u}°, D → ${e[3] * u}°.`
      };
    }
  }

];

/* ---------- « Je me teste » : un petit contrôle sur tout le chapitre ---------- */
const PARCOURS = {
  id: "je-me-teste",
  titre: "Je me teste",
  description: "12 questions sur tout le chapitre, un seul essai, puis un bilan de ce qui est à revoir.",
  etapes: [
    { competence: "Le sommet et les côtés d'un angle", activites: ["sommet-cotes"] },
    { competence: "Nommer un angle", activites: ["nommer-angle"] },
    { competence: "Reconnaître la nature d'un angle", activites: ["nature-figure", "nature-mesure"] },
    { competence: "Estimer un angle", activites: ["estimer"] },
    { competence: "Lire un rapporteur", activites: ["lire-rapporteur"] },
    { competence: "Mesurer un angle au rapporteur", activites: ["mesurer-rapporteur"] },
    { competence: "Tracer un angle", activites: ["tracer-angle"] },
    { competence: "Angles adjacents", activites: ["adjacents"] },
    { competence: "Calculer avec un angle plat", activites: ["angle-plat", "secantes"] },
    { competence: "La bissectrice", activites: ["bissectrice-calcul", "placer-bissectrice"] },
    { competence: "Lire un diagramme circulaire", activites: ["lire-diagramme", "quel-diagramme"] },
    { competence: "Calculer l'angle d'un secteur", activites: ["angle-secteur"] }
  ]
};
