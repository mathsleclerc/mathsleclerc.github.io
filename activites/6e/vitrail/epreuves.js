/* =====================================================================
   LE VITRAIL BRISÉ — les épreuves propres au jeu
   EPREUVES_VITRAIL : [{ id, titre, lien, generer() }]
     lien : l'activité de l'exerciseur triangles-6e où s'entraîner ;
     generer renvoie une question au format de l'exerciseur. En plus :
       essai(saisie) : la pièce taillée avec la réponse fausse de l'élève,
                       posée sur son emplacement (elle est trop grande ou trop petite).
     serie : au lieu de generer, une liste de cartes à juger l'une après l'autre
             [{ noeud, choix, juste, correction, puis: { question, choix, juste } }].
   ===================================================================== */

/* La pièce de l'élève sur l'emplacement : même base, angles (g, d) demandés et (ge, de) obtenus */
function essaiPiece(g, d, ge, de = d) {
  if (!(ge > 0) || !(de > 0)) return null;
  const texte = t => el("p", { class: "essai-texte" }, t);
  if (ge + de >= 180) return texte("Essai : avec cet angle, les côtés de la pièce ne se rejoindraient jamais. Impossible à tailler !");
  const E = triangleAngles(g, d, 200), T = triangleAngles(ge, de, 200), h = Math.max(90, -E[2].y, Math.min(330, -T[2].y));
  const xs = [0, 200, E[2].x, Math.max(-120, Math.min(320, T[2].x))], x0 = Math.min(...xs) - 30, x1 = Math.max(...xs) + 30, l = x1 - x0;
  const s = svg("svg", { viewBox: `${x0} ${-h - 34} ${l} ${h + 52}`, width: Math.min(360, l), class: "essai", role: "img", "aria-label": "Ta pièce posée sur son emplacement" });
  const P = t => t.map(p => `${p.x},${p.y}`).join(" ");
  s.append(svg("polygon", { points: P(E), class: "essai-trou" }), svg("polygon", { points: P(T), class: "essai-verre" }), svg("polygon", { points: P(E), class: "essai-bord" }));
  return el("div", { class: "essai-bloc" }, s, texte(ge > g ? "Voici ta pièce de verre sur son emplacement en pointillé : elle dépasse, l'angle est trop grand." : "Voici ta pièce de verre sur son emplacement en pointillé : il reste un trou, l'angle est trop petit."));
}

/* ---------- Le tri des verres ---------- */
const BACS = ["Isocèle", "Équilatéral", "Rectangle", "Rectangle isocèle", "Quelconque"];
const carteTexte = (noms, t) => { const d = el("div", { class: "etiquette-verre" }); d.innerHTML = `<strong>Pièce ${noms.join("")}</strong><p>${t}</p>`; return d; };
function carteTri(type) {
  const noms = tirerLettres(3), [A, B, C] = noms, k = alea(4, 9), T = triangleNature(type);
  const deuxAngles = (x, y) => `${ang(B, A, C)} = ${x}° et ${ang(A, B, C)} = ${y}°`;
  const formes = {
    isocele: [
      () => ["fig"],
      () => { const b = k + choisir([-2, 2]); return [`${A}${B} = ${k} cm, ${A}${C} = ${k * 10} mm et ${B}${C} = ${b} cm`, `${k * 10} mm = ${k} cm, donc ${A}${B} = ${A}${C} : deux côtés sont égaux.`]; },
      () => { const b = choisir([35, 40, 50, 55, 65, 70, 75]); return [deuxAngles(b, b), `Ce triangle a deux angles égaux (le troisième mesure ${180 - 2 * b}°), donc il est isocèle.`]; }],
    equilateral: [
      () => ["fig"],
      () => [`${A}${B} = ${k} cm, ${B}${C} = ${k * 10} mm et ${A}${C} = ${k} cm`, `${k * 10} mm = ${k} cm : les trois côtés sont égaux.`],
      () => [deuxAngles(60, 60), `Le troisième angle mesure 180° − 60° − 60° = 60° : les trois angles sont égaux, donc il est équilatéral.`]],
    rectangle: [
      () => ["fig"],
      () => { const b = choisir([20, 25, 30, 35, 40]); return [deuxAngles(b, 90 - b), `Le troisième angle mesure 180° − ${b}° − ${90 - b}° = 90° : il y a un angle droit.`]; }],
    "rect-isocele": [
      () => ["fig"],
      () => [deuxAngles(45, 45), `Deux angles sont égaux et le troisième mesure 180° − 45° − 45° = 90° : il est isocèle et rectangle.`],
      () => [deuxAngles(90, 45), `Le troisième angle mesure 180° − 90° − 45° = 45° : il y a un angle droit et deux angles égaux.`]],
    quelconque: [
      () => [`${A}${B} = ${k} cm, ${B}${C} = ${k + 1} cm et ${A}${C} = ${k + 2} cm. Aucun de ses angles n'est droit.`, `Les trois côtés sont différents et il n'y a pas d'angle droit.`],
      () => { const [x, y] = choisir([[50, 60], [40, 65], [55, 75], [35, 80]]); return [deuxAngles(x, y), `Le troisième angle mesure 180° − ${x}° − ${y}° = ${180 - x - y}° : trois angles différents, et aucun angle droit.`]; }]
  };
  const [t, raison] = choisir(formes[type])();
  const noeud = t === "fig" ? figTriangle(T.a0, T.a1, noms, { egaux: T.egaux || [], droit: T.droit ?? null }, { l: 300, h: 200 }).svg : carteTexte(noms, t);
  const lu = { isocele: "Le codage montre deux côtés égaux.", equilateral: "Le codage montre trois côtés égaux.", rectangle: "Le codage montre un angle droit.", "rect-isocele": "Le codage montre un angle droit et deux côtés égaux." };
  return { noeud, choix: BACS, juste: BACS[["isocele", "equilateral", "rectangle", "rect-isocele", "quelconque"].indexOf(type)], correction: raison || lu[type] };
}

/* ---------- Les commandes impossibles ---------- */
const SOMME_OK = "La somme des trois angles est bien 180°.";
function commandes() {
  const F_DROIT = "Un triangle n'a jamais d'angle droit.", F_LIBRE = "On peut choisir les trois angles comme on veut.", F_EGAUX = "Les trois angles d'un triangle sont toujours égaux.";
  const faire = (texte, possible, raison, faux, correction) => ({ noeud: (d => { d.innerHTML = `<strong>Commande</strong><p>${texte}</p>`; return d; })(el("div", { class: "etiquette-verre commande" })),
    choix: ["On la taille", "Impossible"], juste: possible ? "On la taille" : "Impossible", correction, puis: { question: possible ? "Pourquoi est-elle possible ?" : "Pourquoi est-elle impossible ?", choix: melanger([raison, ...faux]), juste: raison } });
  const N = () => tirerLettres(3);
  return melanger([
    () => { const [x, y, z] = troisAngles(); return faire(`Un triangle dont les angles mesurent ${x}°, ${y}° et ${z}°.`, true, SOMME_OK, [F_LIBRE, F_EGAUX], `${x}° + ${y}° + ${z}° = 180°.`); },
    () => { let x, y, z; do { x = alea(6, 18) * 5; y = alea(6, 18) * 5; z = 180 - x - y + choisir([-20, -10, 10, 20]); } while (z < 25 || z > 110); const S = x + y + z; return faire(`Un triangle dont les angles mesurent ${x}°, ${y}° et ${z}°.`, false, `La somme des angles ferait ${S}°, et pas 180°.`, [F_DROIT, F_EGAUX], `${x}° + ${y}° + ${z}° = ${S}°.`); },
    () => { const [A, B, C] = N(), x = choisir([95, 100, 110]); return faire(`Un triangle ${A}${B}${C} rectangle en ${A}, avec ${ang(A, B, C)} = ${x}°.`, false, `Deux angles feraient déjà ${90 + x}° à eux seuls.`, [F_DROIT, F_EGAUX], `90° + ${x}° = ${90 + x}° : c'est déjà plus que 180°.`); },
    () => { const [A, B, C] = N(), poss = Math.random() < 0.5, b = poss ? choisir([25, 35, 40, 50, 65, 70]) : choisir([95, 100, 105]);
      return faire(`Un triangle ${A}${B}${C} isocèle en ${A}, avec ${ang(A, B, C)} = ${b}°.`, poss, poss ? `Les angles à la base mesurent ${b}° chacun, et il reste ${180 - 2 * b}° pour le troisième.` : `Les deux angles à la base feraient déjà ${2 * b}° à eux seuls.`, [F_EGAUX, poss ? F_LIBRE : F_DROIT], poss ? `180° − ${b}° − ${b}° = ${180 - 2 * b}°.` : `Les angles à la base sont égaux : ${b}° + ${b}° = ${2 * b}°, c'est plus que 180°.`); },
    () => { const [A, B, C] = N(), x = choisir([50, 70, 80]); return faire(`Un triangle équilatéral ${A}${B}${C}, avec ${ang(A, B, C)} = ${x}°.`, false, "Dans un triangle équilatéral, chaque angle mesure 60°.", [F_DROIT, F_LIBRE], `Les trois angles sont égaux et leur somme est 180° : chacun mesure 180° ÷ 3 = 60°, et pas ${x}°.`); },
    () => { const [A, B, C] = N(), b = choisir([20, 25, 35, 40]); return faire(`Un triangle ${A}${B}${C} rectangle en ${A}, avec ${ang(A, B, C)} = ${b}° et ${ang(A, C, B)} = ${90 - b}°.`, true, SOMME_OK, [F_LIBRE, F_EGAUX], `90° + ${b}° + ${90 - b}° = 180°.`); }
  ]).map(f => f());
}

const EPREUVES_VITRAIL = [
  /* ================= 1. Le croquis ================= */
  {
    id: "plan-maitre", lien: "lire-codage", titre: "Lire le plan du maître",
    generer() {
      const type = choisir(["isocele", "rectangle", "rect-isocele"]), T = triangleNature(type), noms = tirerLettres(3);
      const f = figTriangle(T.a0, T.a1, noms, { egaux: T.egaux || [], droit: T.droit ?? null }, { l: 360, h: 250 });
      const sp = T.special, [i, j] = [0, 1, 2].filter(k => k !== sp), S = noms[sp], I = noms[i], J = noms[j], nom = noms.join("");
      const iso = type !== "rectangle", rect = type !== "isocele";
      const phrases = melanger([
        [`${S}${I} = ${S}${J}`, iso], [`${ang(I, S, J)} = 90°`, rect],
        [`Le côté opposé au sommet ${S} est ${seg(I, J)}.`, true],
        [`${nom} est équilatéral.`, false], [`${I}${S} = ${I}${J}`, false]
      ]);
      const sel = selection(phrases.map(p => p[0])), vraies = phrases.filter(p => p[1]).map(p => p[0]);
      return {
        consigne: `Voici le plan codé de la pièce ${nom}. Sélectionne <strong>toutes les phrases</strong> que le plan permet d'affirmer.`,
        figure: f.svg, apresLigne: sel.noeud, classePlus: "liste-phrases",
        verifier() {
          if (!sel.choisies.size) return { etat: "incomplet", message: "Clique sur les phrases justes." };
          const trop = phrases.some((p, k) => sel.choisies.has(k) && !p[1]), manque = phrases.some((p, k) => !sel.choisies.has(k) && p[1]);
          if (!trop && !manque) return { etat: "juste" };
          return { etat: "faux", message: trop ? "Une phrase choisie n'est pas indiquée par le codage." : "Ce que tu as choisi est juste, mais il manque quelque chose." };
        },
        indice: "Les mêmes petits traits : des longueurs égales. Le petit carré : un angle droit. Le côté opposé à un sommet ne touche pas ce sommet.",
        correction: `Il fallait choisir : ${vraies.map(v => v.replace(/\.$/, "")).join(" ; ")}.`,
        surCorrection() { phrases.forEach((p, k) => { if (sel.choisies.has(k) !== p[1]) sel.boutons[k].click(); }); }, bloquer: sel.bloquer
      };
    }
  },
  /* ================= 2. La découpe au compas ================= */
  {
    id: "plomb", lien: "longueur-perimetre", titre: "La baguette de plomb",
    generer() {
      const [A, B, C] = tirerLettres(3), cas = choisir(["libre", "base", "cotes"]);
      let a, b, c; do { a = alea(35, 80) / 10; b = alea(35, 80) / 10; c = alea(35, 80) / 10; if (cas !== "libre") b = a; } while (a + b <= c + 1 || a + c <= b + 1 || b + c <= a + 1 || Math.abs(a - c) < 0.5);
      const p = Math.round((a + b + c) * 10) / 10, debut = `Une baguette de plomb de <strong>${cm(p)}</strong> fait exactement le tour de la pièce ${A}${B}${C}`;
      const q = cas === "libre" ? { t: `, avec ${A}${B} = ${cm(a)} et ${A}${C} = ${cm(b)}. Calcule ${B}${C}.`, l: `${B}${C}`, r: c, i: "Le tour de la pièce, c'est son périmètre : la somme des trois côtés.", c: `${B}${C} = ${nb(p)} − ${nb(a)} − ${nb(b)} = ${cm(c)}.` }
        : cas === "base" ? { t: `. Cette pièce est isocèle en ${A}, avec ${A}${B} = ${cm(a)}. Calcule ${B}${C}.`, l: `${B}${C}`, r: c, i: `Isocèle en ${A} : ${A}${B} = ${A}${C}.`, c: `${A}${C} = ${A}${B} = ${cm(a)}, donc ${B}${C} = ${nb(p)} − ${nb(a)} − ${nb(a)} = ${cm(c)}.` }
        : { t: `. Cette pièce est isocèle en ${A}, avec ${B}${C} = ${cm(c)}. Calcule ${A}${B}.`, l: `${A}${B}`, r: a, i: `Enlève la base : ce qui reste se partage entre les deux côtés égaux.`, c: `${nb(p)} − ${nb(c)} = ${nb(2 * a)}, puis ${A}${B} = ${nb(2 * a)} ÷ 2 = ${cm(a)}.` };
      return {
        consigne: debut + q.t, ligne: `${q.l} = [d] cm`,
        verifier(v) {
          const r = verifierNombre(v[0], q.r), x = lireNombre(v[0]);
          if (r.etat === "faux" && cas === "cotes" && Math.abs(x - 2 * a) < 1e-9) r.message = "C'est la longueur des deux côtés égaux ensemble.";
          if (r.etat === "faux" && cas === "base" && Math.abs(x - (p - a)) < 1e-6) r.message = "Il y a deux côtés de cette longueur.";
          return r;
        },
        indice: q.i, correction: q.c
      };
    }
  },
  /* ================= 4 et 5. Les deux séries ================= */
  { id: "tri", lien: "nature-codage", titre: "Le tri des verres", serie: () => melanger(["isocele", "equilateral", "rectangle", "rect-isocele", "quelconque", choisir(["isocele", "rectangle"])]).map(carteTri),
    consigne: "Range chaque pièce dans le bon bac. Choisis toujours <strong>le nom le plus précis</strong>." },
  { id: "commandes", lien: "existe", titre: "Les commandes impossibles", serie: commandes,
    consigne: "Certains clients demandent des pièces qui n'existent pas ! Juge chaque commande, puis choisis la bonne justification." },
  {
    id: "angle-piece", lien: "angle-figure", titre: "L'angle de coupe",
    generer() {
      const noms = tirerLettres(3), [A, B, C] = noms, nom = noms.join(""), cas = choisir(["quelconque", "rectangle", "sommet", "base"]);
      let f, enonce, vise, r, corr, indice, essai;
      const o = { l: 380, h: 250 };
      if (cas === "quelconque") { const [x, y, z] = troisAngles(); f = figTriangle(x, y, noms, { angles: [[0, x + "°"], [1, y + "°"], [2, "?"]] }, o); enonce = `Le triangle ${nom} est tel que ${ang(B, A, C)} = ${x}° et ${ang(A, B, C)} = ${y}°.`; vise = ang(A, C, B); r = z; corr = `180° − ${x}° − ${y}° = ${z}°`; indice = "La somme des trois angles d'un triangle est 180°."; essai = e => essaiPiece(z, x, e); }
      else if (cas === "rectangle") { const b = alea(22, 68); f = figTriangle(90, b, noms, { droit: 0, angles: [[1, b + "°"], [2, "?"]] }, o); enonce = `Le triangle ${nom} est rectangle en ${A}, avec ${ang(A, B, C)} = ${b}°.`; vise = ang(A, C, B); r = 90 - b; corr = `180° − 90° − ${b}° = ${90 - b}°`; indice = "L'angle droit mesure 90°. La somme des trois angles est 180°."; essai = e => essaiPiece(r, b, e); }
      else if (cas === "sommet") { const s = alea(15, 60) * 2; r = (180 - s) / 2; f = figTriangle(r, r, noms, { egaux: [[2, 0, 1], [2, 1, 1]], angles: [[2, s + "°"], [0, "?"]] }, o); enonce = `Le triangle ${nom} est isocèle en ${C}, avec ${ang(A, C, B)} = ${s}°.`; vise = ang(B, A, C); corr = `(180° − ${s}°) ÷ 2 = ${r}°`; indice = "Les deux angles à la base sont égaux : ils se partagent ce qui reste de 180°."; essai = e => essaiPiece(r, r, e, e); }
      else { const b = alea(30, 78); r = 180 - 2 * b; f = figTriangle(b, b, noms, { egaux: [[2, 0, 1], [2, 1, 1]], angles: [[0, b + "°"], [2, "?"]] }, o); enonce = `Le triangle ${nom} est isocèle en ${C}, avec ${ang(B, A, C)} = ${b}°.`; vise = ang(A, C, B); corr = `180° − ${b}° − ${b}° = ${r}°`; indice = `Les deux angles à la base sont égaux : l'angle en ${B} mesure aussi ${b}°.`; essai = e => essaiPiece(r, b, e); }
      return {
        consigne: `${enonce} Sous quel angle faut-il couper le verre en ${cas === "sommet" ? A : C} ?`, figure: f.svg, ligne: `${vise} = [d] °`,
        verifier(v) {
          const z = verifierNombre(v[0], r), x = lireNombre(v[0]);
          if (z.etat === "faux" && cas === "sommet" && x === 2 * r) z.message = "C'est la somme des deux angles à la base. Partage-la en deux.";
          return z;
        },
        indice, correction: `${vise} = ${corr}.`, essai: v => essai(lireNombre(v[0]))
      };
    }
  },
  /* ================= 6. L'assemblage ================= */
  {
    id: "bord-droit", lien: "points-alignes", titre: "Un bord bien droit",
    generer() {
      const [A, B, C, D] = tirerLettres(4), aligne = Math.random() < 0.5, ecart = aligne ? 0 : choisir([-6, -4, 4, 6]);
      const rect = Math.random() < 0.5;
      let g, acd, e;
      do { g = rect ? alea(105, 120) : alea(60, 110); acd = 180 - g + ecart; e = rect ? 90 - acd : (180 - acd) / 2; } while (!Number.isInteger(e) || e < 15);
      const a = alea(26, 180 - g - 26), b = 180 - g - a;
      // figure à main levée : B, C, D toujours dessinés sur une même ligne
      const P = triangleAngles(b, g, 150), pB = P[0], pC = P[1], pA = P[2], pD = rect ? { x: pA.x, y: 0 } : { x: pC.x + dist(pC, pA), y: 0 };
      const xs = [pB.x, pA.x, pD.x], minX = Math.min(...xs), k = Math.min(340 / (Math.max(...xs) - minX), 190 / -pA.y), Q = p => ({ x: 40 + (p.x - minX) * k, y: 235 + p.y * k });
      const [qA, qB, qC, qD] = [pA, pB, pC, pD].map(Q), s = figureGeo(430, 270, "Deux pièces côte à côte, figure à main levée");
      const poly = (pts, c) => svg("polygon", { points: pts.map(p => `${p.x},${p.y}`).join(" "), class: "verre " + c });
      s.append(poly([qA, qB, qC], "v1"), poly([qA, qC, qD], "v2"));
      for (const [p, q] of [[qA, qB], [qB, qC], [qA, qC], [qC, qD], [qA, qD]]) dessinerTrait(s, p, q, "segment", "geo-trait");
      if (rect) codageAngleDroit(s, qD, V.moins(qA, qD), V.moins(qC, qD), 12); else { codageLongueur(s, qC, qA, 1); codageLongueur(s, qC, qD, 1); }
      for (const [p, n, v] of [[qA, A, { x: 0, y: -1 }], [qB, B, { x: -1, y: .6 }], [qC, C, { x: 0, y: 1 }], [qD, D, { x: 1, y: .6 }]]) dessinerTexte(s, V.plus(p, V.fois(V.unitaire(v), 17)), n);
      return {
        consigne: `Deux pièces sont posées côte à côte. Dans ${A}${B}${C}, ${ang(B, A, C)} = ${a}° et ${ang(A, B, C)} = ${b}°. ${rect ? `${A}${C}${D} est rectangle en ${D}, avec ${ang(C, A, D)} = ${e}°.` : `${A}${C}${D} est isocèle en ${C}, avec ${ang(C, A, D)} = ${e}°.`}<br>Cette figure est faite à main levée : on ne peut pas se fier au dessin. Le bord ${B}${C}${D} est-il vraiment droit ?`,
        figure: s, classeLigne: "etapes", listes: [["Oui, il est droit", "Non, il y a un défaut"]],
        ligne: `<div class="etape-pb"><p class="rep">1. ${ang(A, C, B)} = [d] °</p></div><div class="etape-pb"><p class="rep">2. ${ang(A, C, D)} = [d] °</p></div><div class="etape-pb"><p>3. Les points ${B}, ${C} et ${D} sont-ils alignés ?</p>[s]</div>`,
        verifier(v) {
          const r1 = verifierNombre(v[0], g), r2 = verifierNombre(v[1], acd);
          if (r1.etat === "incomplet" || r2.etat === "incomplet" || v[2] == null) return { etat: "incomplet", message: "Réponds aux trois questions." };
          if (r1.etat === "faux") return { etat: "faux", message: `Question 1 : dans ${A}${B}${C}, la somme des angles est 180°.` };
          if (r2.etat === "faux") return { etat: "faux", message: rect ? `Question 2 : ${A}${C}${D} a un angle droit en ${D}.` : `Question 2 : ${A}${C}${D} est isocèle en ${C}, donc ses angles en ${A} et en ${D} sont égaux.` };
          return (v[2] === 0) === aligne ? { etat: "juste" } : { etat: "faux", message: `Question 3 : ajoute les deux angles en ${C} et compare à 180°.` };
        },
        indice: `Calcule les deux angles de sommet ${C}. Les points sont alignés si leur somme fait un angle plat, 180°.`,
        correction: `1. ${ang(A, C, B)} = 180° − ${a}° − ${b}° = ${g}°.<br>2. ${ang(A, C, D)} = ${rect ? `180° − 90° − ${e}°` : `180° − ${e}° − ${e}°`} = ${acd}°.<br>3. ${g}° + ${acd}° = ${g + acd}°${aligne ? " : c'est un angle plat, le bord est droit." : ", et pas 180° : les points ne sont pas alignés."}`
      };
    }
  },
  /* ================= 8. L'inauguration ================= */
  {
    id: "derniere-piece", lien: "angle-figure", titre: "Les deux dernières pièces",
    generer() {
      const [A, B, C, D] = tirerLettres(4), g = alea(26, 38) * 2, s0 = 180 - 2 * g, acd = 180 - g, cad = g / 2;
      const P = triangleAngles(g, g, 100), k = Math.min(380 / (100 + dist(P[1], P[2])), 180 / -P[2].y), Q = p => ({ x: 34 + p.x * k, y: 225 + p.y * k });
      const [qB, qC, qA] = P.map(Q), qD = Q({ x: 100 + dist(P[1], P[2]), y: 0 }), s = figureGeo(450, 262, "Deux triangles isocèles côte à côte");
      const poly = (pts, c) => svg("polygon", { points: pts.map(p => `${p.x},${p.y}`).join(" "), class: "verre " + c });
      s.append(poly([qA, qB, qC], "v1"), poly([qA, qC, qD], "v2"));
      for (const [p, q] of [[qA, qB], [qB, qC], [qA, qC], [qC, qD], [qA, qD]]) dessinerTrait(s, p, q, "segment", "geo-trait");
      for (const [p, q] of [[qA, qB], [qA, qC], [qC, qD]]) codageLongueur(s, p, q, 1);
      for (const [p, n, v] of [[qA, A, { x: 0, y: -1 }], [qB, B, { x: -1, y: .6 }], [qC, C, { x: 0, y: 1 }], [qD, D, { x: 1, y: .6 }]]) dessinerTexte(s, V.plus(p, V.fois(V.unitaire(v), 17)), n);
      dessinerTexte(s, { x: (qB.x + qC.x) / 2, y: qA.y + 46 }, `${s0}°`, "geo-mesure");
      const etapes = [[ang(A, C, B), g], [ang(A, C, D), acd], [ang(C, A, D), cad]];
      return {
        consigne: `Les points ${B}, ${C} et ${D} sont alignés. ${A}${B}${C} est isocèle en ${A} et ${A}${C}${D} est isocèle en ${C}. On sait que ${ang(B, A, C)} = ${s0}°. Calcule les angles dans l'ordre.`,
        figure: s, classeLigne: "etapes",
        ligne: etapes.map(([n], i) => `<div class="etape-pb"><p class="rep">${i + 1}. ${n} = [d] °</p></div>`).join(""),
        verifier(v) {
          const r = etapes.map(([, x], i) => verifierNombre(v[i], x));
          if (r.some(x => x.etat === "incomplet")) return { etat: "incomplet", message: "Calcule les trois angles." };
          const i = r.findIndex(x => x.etat === "faux");
          return i < 0 ? { etat: "juste" } : { etat: "faux", message: ["Question 1 : les angles à la base de " + A + B + C + " sont égaux.", `Question 2 : ${B}, ${C} et ${D} sont alignés, donc les deux angles en ${C} font 180° ensemble.`, `Question 3 : dans ${A}${C}${D}, les angles en ${A} et en ${D} sont égaux.`][i] };
        },
        indice: "Avance d'un angle à l'autre : somme des angles d'un triangle, angles à la base égaux, puis angle plat.",
        correction: `1. ${etapes[0][0]} = (180° − ${s0}°) ÷ 2 = ${g}°.<br>2. ${etapes[1][0]} = 180° − ${g}° = ${acd}°.<br>3. ${etapes[2][0]} = (180° − ${acd}°) ÷ 2 = ${cad}°.`,
        essai(v) { const x = v.map(lireNombre); return x[0] === g && x[1] === acd ? essaiPiece(cad, cad, x[2], x[2]) : null; }
      };
    }
  },
  {
    id: "cle-de-voute", lien: "isocele-sommet", titre: "La clé de la rosace",
    generer() {
      const n = choisir([5, 9, 10, 12, 15]), t = 360 / n, r = (180 - t) / 2, O = { x: 170, y: 165 }, R = 135, s = figureGeo(340, 330, `Rosace partagée en ${n} triangles identiques`);
      const S = [...Array(n)].map((_, i) => pt(O, 90 + t / 2 - i * t, R));
      S.forEach((p, i) => { const q = S[(i + 1) % n]; s.append(svg("polygon", { points: `${O.x},${O.y} ${p.x},${p.y} ${q.x},${q.y}`, class: "verre " + (i ? (i % 2 ? "v2" : "v3") : "v1") })); });
      s.append(svg("circle", { cx: O.x, cy: O.y, r: R, class: "geo-cercle", fill: "none" }));
      dessinerTexte(s, pt(S[0], 100, 14), "A"); dessinerTexte(s, pt(S[1], 80, 14), "B"); dessinerTexte(s, { x: O.x, y: O.y + 15 }, "O");
      return {
        consigne: `Anselme dessine déjà une autre rosace : un cercle de centre O, partagé en <strong>${n} triangles identiques</strong> qui font un tour complet autour de O. Étudie la pièce OAB.`,
        figure: s, classeLigne: "etapes", listes: [["équilatéral", "isocèle en O, car OA et OB sont des rayons", "rectangle en O, car O est le centre"]],
        ligne: `<div class="etape-pb"><p class="rep">1. ${ang("A", "O", "B")} = [d] °</p></div><div class="etape-pb"><p>2. Le triangle OAB est…</p>[s]</div><div class="etape-pb"><p class="rep">3. ${ang("O", "A", "B")} = [d] °</p></div>`,
        verifier(v) {
          const a = verifierNombre(v[0], t), b = verifierNombre(v[2], r);
          if (a.etat === "incomplet" || b.etat === "incomplet" || v[1] == null) return { etat: "incomplet", message: "Réponds aux trois questions." };
          if (a.etat === "faux") return { etat: "faux", message: `Question 1 : un tour complet mesure 360°. Il est partagé en ${n} angles égaux.` };
          if (v[1] !== 1) return { etat: "faux", message: "Question 2 : A et B sont sur le cercle de centre O. Que sais-tu de OA et de OB ?" };
          return b.etat === "faux" ? { etat: "faux", message: `Question 3 : les deux angles à la base se partagent ce qui reste, 180° − ${nb(t)}°.` } : { etat: "juste" };
        },
        indice: "Un tour complet mesure 360°. Ensuite, regarde les côtés [OA] et [OB] : que représentent-ils pour le cercle ?",
        correction: `1. ${ang("A", "O", "B")} = 360° ÷ ${n} = ${nb(t)}°.<br>2. OA = OB (deux rayons), donc OAB est isocèle en O.<br>3. ${ang("O", "A", "B")} = (180° − ${nb(t)}°) ÷ 2 = ${nb(r)}°.`,
        essai(v) { return lireNombre(v[0]) === t ? essaiPiece(r, r, lireNombre(v[2]), lireNombre(v[2])) : null; }
      };
    }
  }
];

/* ---------- Le chantier ----------
   epreuves : une liste par épreuve, où l'on tire au hasard. En version courte, seule la première est jouée (la dernière, à l'inauguration). */
const ETAPES = [
  { nom: "Le croquis", epreuves: [["plan-maitre"], ["coder-figure"]], intro: "Bienvenue à l'atelier ! Je suis Anselme, maître verrier. La tempête a brisé la rosace du château, et tu vas m'aider à la refaire. D'abord, apprends à lire mes plans." },
  { nom: "La découpe au compas", epreuves: [["construire-trois-longueurs"], ["plomb"]], intro: "Le client nous donne les trois longueurs ? Alors on sort le compas." },
  { nom: "La découpe au rapporteur", epreuves: [["construire-angles"], ["main-levee-juste"]], intro: "Ici, on connaît des angles. Pose bien le centre du rapporteur sur le sommet." },
  { nom: "Le tri des verres", epreuves: [["tri"], ["isocele-vocabulaire"]], intro: "Les pièces se sont mélangées ! Remets chacune dans son bac." },
  { nom: "Les commandes impossibles", epreuves: [["commandes"], ["angle-piece"]], intro: "Je coupe le verre une seule fois. Avant de tailler, vérifie toujours que la pièce peut exister." },
  { nom: "L'assemblage", epreuves: [["bord-droit"], ["calculer-avant"]], intro: "On assemble. Mes yeux me trompent parfois : c'est le calcul qui décide." },
  { nom: "Le cercle de la rosace", epreuves: [["cercle-circonscrit"], ["justifier-centre", "trouver-centre"]], intro: "Il nous faut un cercle qui passe par trois points. Où planter la pointe du compas ? Pense aux médiatrices." },
  { nom: "L'inauguration", epreuves: [["derniere-piece"], ["cle-de-voute"]], intro: "Tout le château attend dans la cour. Il ne manque plus que les dernières pièces !" }
];
const hasardOrdinaire = Math.random;
function hasard(graine) { // hasard fixé par le code de partie
  if (!graine) { Math.random = hasardOrdinaire; return; }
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
}
