/* =====================================================================
   ENQUÊTE AU MUSÉE — jeu d'évasion pour réviser les nombres décimaux

   7 suspects, 7 salles (une par feuille d'exercices du chapitre 6).
   Salles 1 à 6 : deux épreuves tirées de l'exerciseur decimaux-6e, puis
   un indice qui permet d'innocenter un suspect EN UTILISANT la notion de
   la salle (lire un rang, une fraction décimale, comparer…).
   Salle 7 : une épreuve-problème, l'arrestation, puis le cadenas final :
   le badge du coupable (vu à l'accueil) arrondi au centième.

   Les nombres sont tirés au hasard à chaque partie. Avec un « code de
   partie », le hasard est fixé : tous les groupes ont la même enquête.
   Réutilise moteur.js (saisie, vérifications) et
   exerciseurs/decimaux-6e/activites.js (ACTIVITES, PARCOURS, droite()…).
   ===================================================================== */
(() => {
  const CLE = "maths-leclerc:activites/6e/musee-decimaux";
  const EXO = "../../../exerciseurs/decimaux-6e/";
  const VERSION = 1;

  /* ---------- Les suspects ---------- */
  const SUSPECTS = [
    { id: "A", prenom: "Ana", nom: "Ana Ferreira", role: "restauratrice", fem: true, replique: "Enfin ! J'ai un tableau à finir de restaurer, moi.", fond: "#f6e3dc", habit: "#b4533c", peau: "#e9bb9b", cheveux: "long", teinte: "#4a2b1d" },
    { id: "B", prenom: "Bastien", nom: "Bastien Morel", role: "gardien de nuit", replique: "Je vous l'avais dit : je fais ma ronde, moi, je ne vole pas !", fond: "#dde6f3", habit: "#27466e", peau: "#f1c9a8", cheveux: "casquette", teinte: "#1d2c44" },
    { id: "C", prenom: "Chloé", nom: "Chloé Martin", role: "guide du musée", fem: true, replique: "Merci ! Quelle histoire je vais raconter à mes visiteurs…", fond: "#e6f1e4", habit: "#3f7f4a", peau: "#f3cfb3", cheveux: "chignon", teinte: "#b06a2c", lunettes: true },
    { id: "D", prenom: "Driss", nom: "Driss Benali", role: "électricien", replique: "Ouf ! Je retourne réparer les plombs du deuxième étage.", fond: "#fbecd3", habit: "#d08a1e", peau: "#c98f63", cheveux: "court", teinte: "#1b1410" },
    { id: "E", prenom: "Élise", nom: "Élise Chen", role: "conservatrice", fem: true, replique: "Évidemment ! Je protège ce diamant depuis dix ans.", fond: "#ece3f4", habit: "#6b4b9a", peau: "#f0d2b6", cheveux: "carre", teinte: "#151515", lunettes: true },
    { id: "F", prenom: "Félix", nom: "Félix Durand", role: "livreur", replique: "Parfait, il me reste trois colis à livrer, moi !", fond: "#dff1f1", habit: "#0f7b7b", peau: "#8d5a3b", cheveux: "boucles", teinte: "#1a0f0a" },
    { id: "G", prenom: "Gabin", nom: "Gabin Roux", role: "photographe", replique: "Clic ! Je garde une photo de ce grand moment.", fond: "#f3e7d9", habit: "#5c5048", peau: "#f4d3bd", cheveux: "chauve", teinte: "#8a6a50", lunettes: true }
  ];
  const suspect = id => SUSPECTS.find(s => s.id === id);

  const portrait = (s, revele, taille) => SCENES.portrait(s, { revele, taille });

  /* ---------- La commissaire parle ---------- */
  const VIRGULE = "Commissaire Virgule";
  let boite = null;                     // boîte de dialogue de l'écran affiché
  const parle = (qui, texte) => boite?.dire(qui, texte);
  const REACTIONS = {
    juste: ["Bien vu, détective.", "Parfait. On avance.", "Exactement ce que je pensais.", "Excellent. Le voleur n'a qu'à bien se tenir.", "Du beau travail."],
    faux: ["Hmm… regarde encore.", "Pas si vite. Vérifie ta réponse.", "Presque. Lis le coup de pouce, sur la fiche."],
    correction: "Ce n'est pas grave. Lis bien la correction : on recommence avec une autre.",
    coupDePouce: "Un coup de pouce ? Regarde la fiche."
  };

  /* ---------- Hasard fixé par un code de partie ---------- */
  const hasardNormal = Math.random;
  function fixerHasard(code) {
    if (!code) { Math.random = hasardNormal; return; }
    let h = 1779033703 ^ code.length;
    for (const c of code) { h = Math.imul(h ^ c.charCodeAt(0), 3432918353); h = (h << 13) | (h >>> 19); }
    let a = h >>> 0;
    Math.random = () => { // mulberry32
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- Petits outils ---------- */
  const html = (tag, attrs, contenu) => { const e = el(tag, attrs); e.innerHTML = contenu; return e; };
  const competence = id => (PARCOURS.etapes.find(e => e.activites.includes(id)) || {}).competence || "";
  const activite = id => ACTIVITES.find(a => a.id === id);
  const mm = m => d(m); // millièmes → « 3,25 »

  /* ---------- Les indices : chacun innocente un suspect avec la notion de la salle ----------
     gen(restants, innocent, etat) → { texte, donnees: {id: html}, figure?: données, explication(id), juste } (JSON) */

  // Salle 1 — rangs : les badges ont les mêmes chiffres, à des rangs différents
  function indiceBadges(restants, innocent, etat) {
    const badge = id => etat.badges[id];
    const rangs = melanger([1, 0, -1, -2, -3]);
    const conditions = [];
    for (const r of rangs) {
      conditions.push({ r, c: chiffreDe(badge(innocent), r) });
      const ok = restants.filter(id => conditions.every(k => chiffreDe(badge(id), k.r) === k.c));
      if (ok.length === 1 && conditions.length >= 2) break;
    }
    conditions.sort((a, b) => b.r - a.r);
    const liste = conditions.map(k => `le chiffre des <strong>${RANGS[k.r]}</strong> est <strong>${k.c}</strong>`);
    return {
      type: "badges", conditions,
      texte: `La pointeuse de la cafétéria a enregistré un badge à <strong>22 h 14</strong>, l'heure exacte du vol. Sur ce badge, ${liste.join(" ; ")}.<br>La personne qui a ce badge prenait un café : <strong>elle est innocente</strong>. Clique sur elle.`,
      donnees: Object.fromEntries(restants.map(id => [id, `Badge n° <strong>${dFixe(badge(id), 3)}</strong>`]))
    };
  }

  // Salle 2 — fractions décimales : un carton d'archives écrit de plusieurs façons
  function indiceArchives(restants, innocent) {
    for (;;) {
      const a = alea(2, 9), b = alea(0, 9), c = alea(1, 9), bc = 10 * b + c;
      const T = a * 1000 + b * 100 + c * 10;
      const justes = [
        frac(ecrireNombre(T / 10), 100),
        `${a} + ${frac(bc, 100)}`,
        frac(ecrireNombre(T), "1 000"),
        ...(b ? [`${a} + ${frac(b, 10)} + ${frac(c, 100)}`] : [])
      ];
      const pieges = [
        [frac(ecrireNombre(T / 10), "1 000"), T / 10],
        [frac(ecrireNombre(T / 10), 10), T * 10],
        [`${a} + ${frac(bc, "1 000")}`, a * 1000 + bc],
        [`${a} + ${frac(bc, 10)}`, a * 1000 + bc * 100],
        ...(b ? [[`${a} + ${frac(c, 10)} + ${frac(b, 100)}`, a * 1000 + c * 100 + b * 10]] : []),
        [frac(a * 10 + c, 100), (a * 10 + c) * 10],
        [frac(a * 100 + bc, 10), (a * 100 + bc) * 100]
      ].filter(([, v]) => v !== T);
      const vus = new Set(), choisis = [];
      for (const p of melanger(pieges)) if (!vus.has(p[1])) { vus.add(p[1]); choisis.push(p); }
      const autres = restants.filter(id => id !== innocent);
      if (choisis.length < autres.length) continue;
      const donnees = {}, valeurs = {};
      donnees[innocent] = `Carton n° <strong>${choisir(justes)}</strong>`; valeurs[innocent] = T;
      autres.forEach((id, k) => { donnees[id] = `Carton n° <strong>${choisis[k][0]}</strong>`; valeurs[id] = choisis[k][1]; });
      return {
        type: "archives", T, valeurs,
        texte: `L'archiviste note dans son registre le carton consulté par chaque suspect, avec des fractions décimales. Au moment du vol, l'un d'eux consultait le carton n° <strong>${mm(T)}</strong> sous ses yeux : <strong>il est innocent</strong>. Clique sur lui.`,
        donnees
      };
    }
  }

  // Salle 3 — fraction, pourcentage, virgule : la plus petite proportion de poussière
  const FRACTIONS = { 20: [1, 5], 25: [1, 4], 30: [3, 10], 40: [2, 5], 45: [9, 20], 50: [1, 2], 60: [3, 5], 70: [7, 10], 75: [3, 4], 80: [4, 5] };
  function ecrireProportion(v, forme) {
    if (forme === "fraction") return frac(...FRACTIONS[v]);
    if (forme === "pourcent") return `${v} %`;
    return mm(v * 10);
  }
  function indicePoussiere(restants, innocent) {
    const n = restants.length;
    for (;;) {
      const fv = Number(choisir(Object.keys(FRACTIONS)));
      const vals = new Set([fv]);
      while (vals.size < n) vals.add(fv + alea(-12, 12));
      const liste = [...vals];
      if (liste.some(v => v <= 5 || v >= 95)) continue;
      const min = Math.min(...liste);
      // le minimum ne doit pas être évident : on le donne sous une écriture différente de son voisin
      const formes = {};
      formes[fv] = "fraction";
      const dizaine = liste.find(v => v !== fv && v % 10 === 0);
      if (dizaine != null) formes[dizaine] = "virgule"; // piège : 0,4 contre 0,38
      liste.forEach(v => { formes[v] ||= choisir(["pourcent", "virgule"]); });
      const types = new Set(Object.values(formes));
      if (types.size < 3) continue;
      const autres = melanger(restants.filter(id => id !== innocent));
      const valeurs = { [innocent]: min };
      liste.filter(v => v !== min).forEach((v, k) => { valeurs[autres[k]] = v; });
      return {
        type: "poussiere", valeurs, formes,
        texte: `La police scientifique a mesuré quelle part de la semelle de chaque suspect est couverte de poussière de verre, venue de la vitrine brisée. Celui qui en a le <strong>moins</strong> n'est jamais entré dans la salle du diamant : <strong>il est innocent</strong>. Clique sur lui.`,
        donnees: Object.fromEntries(restants.map(id => [id, `Poussière : <strong>${ecrireProportion(valeurs[id], formes[valeurs[id]])}</strong> de la semelle`]))
      };
    }
  }

  // Salle 4 — demi-droite graduée : la caméra du couloir
  function indiceCamera(restants, innocent) {
    const pas = choisir([100, 50, 20]);
    const debut = alea(8, 30) * 1000;
    let ks;
    do ks = melanger([1, 2, 3, 4, 6, 7, 8, 9]).slice(0, restants.length); while (ks.some((k, i) => ks.some((j, l) => l !== i && Math.abs(k - j) < 2)));
    const positions = {};
    restants.forEach((id, i) => { positions[id] = ks[i]; });
    const v = debut + positions[innocent] * pas;
    return {
      type: "camera", debut, pas, positions,
      texte: `À <strong>22 h 14</strong>, la caméra du couloir a filmé un suspect à <strong>${mm(v)} m</strong> de l'entrée, bien loin de la salle du diamant : <strong>il est innocent</strong>. Sur l'image, chaque suspect est repéré par l'initiale de son prénom. Clique sur le bon suspect.`,
      donnees: Object.fromEntries(restants.map(id => [id, `Repère <strong>${id}</strong> sur la caméra`]))
    };
  }

  // Salle 5 — comparer : plus grand que la statue
  function indiceStatue(restants, innocent) {
    const L = (alea(16, 17) * 10 + alea(1, 9)) * 10;            // 1,61 à 1,79 m, en millièmes
    const grand = (Math.floor(L / 100) + 1) * 100;              // 1,8 : moins de chiffres, mais plus grand
    const autres = restants.filter(id => id !== innocent);
    const petits = melanger([L - alea(1, 9), Math.floor(L / 100) * 100, L - 10 * alea(1, Math.min(5, L % 100 / 10)) - alea(1, 9)]).slice(0, autres.length);
    const valeurs = { [innocent]: grand };
    autres.forEach((id, k) => { valeurs[id] = petits[k]; });
    return {
      type: "statue", L, valeurs,
      texte: `Un témoin l'affirme : le voleur était <strong>plus petit</strong> que la statue du gladiateur, qui mesure <strong>${mm(L)} m</strong>. Un seul suspect est plus grand que la statue : <strong>il est innocent</strong>. Clique sur lui.`,
      donnees: Object.fromEntries(restants.map(id => [id, `Taille : <strong>${mm(valeurs[id])} m</strong>`]))
    };
  }

  // Salle 6 — arrondir : la balance du quai de livraison
  function indiceBalance(restants, innocent) {
    const R = alea(21, 69) * 100;                                // affichage, au dixième : 2,1 à 6,9 kg
    const valeurs = {};
    const autres = restants.filter(id => id !== innocent);
    valeurs[innocent] = R - 100 + 10 * alea(5, 9) + (Math.random() < 0.5 ? alea(1, 9) : 0); // ex. 3,46 → 3,5
    autres.forEach(id => { valeurs[id] = R + 10 * alea(5, 9) + (Math.random() < 0.5 ? alea(1, 9) : 0); }); // ex. 3,57 → 3,6 (piège : on coupe à 3,5)
    return {
      type: "balance", R, valeurs,
      texte: `À <strong>22 h 14</strong>, la caméra du quai de livraison a filmé un suspect en train de peser son colis. La balance <strong>arrondit au dixième</strong> de kilogramme : elle affichait <strong>${dFixe(R, 1)} kg</strong>. Chaque suspect a déclaré la masse exacte de son colis. Celui dont le colis s'affiche ${dFixe(R, 1)} kg était sur le quai : <strong>il est innocent</strong>. Clique sur lui.`,
      donnees: Object.fromEntries(restants.map(id => [id, `Colis : <strong>${mm(valeurs[id])} kg</strong>`]))
    };
  }

  /* Pourquoi un suspect cliqué n'est pas le bon (et pourquoi le bon l'est) */
  const de = p => (/^[AEIOUÉÈ]/.test(p) ? "d'" : "de ") + p;
  function explication(ind, id, etat) {
    const p = suspect(id).prenom;
    switch (ind.type) {
      case "badges": {
        const b = etat.badges[id];
        const k = ind.conditions.find(k => chiffreDe(b, k.r) !== k.c);
        return k ? `Le badge ${de(p)} est ${dFixe(b, 3)} : son chiffre des ${RANGS[k.r]} est ${chiffreDe(b, k.r)}, pas ${k.c}.`
          : `Le badge ${de(p)} est ${dFixe(b, 3)} : ${ind.conditions.map(k => `${k.c} est bien le chiffre des ${RANGS[k.r]}`).join(", et ")}.`;
      }
      case "archives": return ind.valeurs[id] === ind.T ? `Le carton ${de(p)} vaut bien ${mm(ind.T)}.` : `Le carton ${de(p)} vaut ${mm(ind.valeurs[id])}, pas ${mm(ind.T)}. Regarde le dénominateur : il donne le rang du dernier chiffre.`;
      case "poussiere": {
        const ecrire = x => ind.formes[ind.valeurs[x]] === "virgule" ? mm(ind.valeurs[x] * 10) : `${ecrireProportion(ind.valeurs[x], ind.formes[ind.valeurs[x]])} = ${mm(ind.valeurs[x] * 10)}`;
        const tous = Object.values(ind.valeurs).sort((u, v) => u - v); // seuls les suspects de cet indice
        const min = tous[0];
        return ind.valeurs[id] === min
          ? `${p} : ${ecrire(id)}. C'est la plus petite proportion : ${tous.map(v => mm(v * 10)).join(" &lt; ")}.`
          : `${p} : ${ecrire(id)}. Quelqu'un en a moins : écris toutes les proportions avec une virgule, puis compare-les rang par rang.`;
      }
      case "camera": return `${p} est au point d'abscisse ${mm(ind.debut + ind.positions[id] * ind.pas)} m. Une graduation vaut ${mm(ind.pas)}.`;
      case "statue": return ind.valeurs[id] > ind.L ? `${p} mesure ${mm(ind.valeurs[id])} m, et ${mm(ind.valeurs[id])} &gt; ${mm(ind.L)} : ${p} est plus grand${suspect(id).fem ? "e" : ""} que la statue.` : `${p} mesure ${mm(ind.valeurs[id])} m, et ${mm(ind.valeurs[id])} &lt; ${mm(ind.L)} : compare d'abord les dixièmes, puis les centièmes.`;
      case "balance": {
        const v = ind.valeurs[id], r = Math.floor((v + 50) / 100) * 100;
        return `Le colis ${de(p)} pèse ${mm(v)} kg : arrondi au dixième, c'est ${dFixe(r, 1)} kg (regarde le chiffre des centièmes).`;
      }
    }
    return "";
  }

  /* ---------- Les salles ---------- */
  const SALLES = [
    { nom: "L'accueil", court: "Accueil", feuille: 1, pool: ["tableau-numeration", "chiffre-ou-nombre", "ecrire-en-chiffres", "decompositions", "bon-zero"], indice: indiceBadges,
      intro: "Bienvenue au musée, détective. Le gardien a gardé la pointeuse de la nuit : il te la montre si tu sais lire un nombre décimal.",
      voixIndice: "La pointeuse a parlé ! Lis l'indice, puis montre-moi qui prenait un café à 22 h 14." },
    { nom: "Les archives", court: "Archives", feuille: 2, pool: ["virgule-fraction", "fraction-decimale-ou-pas", "egalites-fractions"], indice: indiceArchives,
      intro: "Les archives. L'archiviste note tout… mais avec des fractions décimales. Montre-lui que tu parles sa langue.",
      voixIndice: "Voilà son registre. Un seul carton vaut le bon nombre : qui le consultait ?" },
    { nom: "Le laboratoire", court: "Labo", feuille: 3, pool: ["nombre-mixte", "pourcentages"], indice: indicePoussiere,
      intro: "Le labo de la police scientifique. Les résultats sont écrits de toutes les façons : fractions, pourcentages, virgules… Ne te laisse pas piéger.",
      voixIndice: "Les résultats sont arrivés. Qui a le moins de poussière de verre sous ses semelles ?" },
    { nom: "La salle des caméras", court: "Caméras", feuille: 4, pool: ["lire-abscisse", "placer-point", "zoom"], indice: indiceCamera,
      intro: "La salle des caméras. Les images du couloir sont repérées sur une demi-droite graduée, en mètres depuis l'entrée. Lis bien chaque graduation.",
      voixIndice: "J'ai l'image de la caméra. Trouve d'abord combien vaut une graduation." },
    { nom: "La galerie des statues", court: "Galerie", feuille: 5, pool: ["comparer", "ranger", "encadrer", "intercaler", "combien-de-nombres"], indice: indiceStatue,
      intro: "La galerie des statues. Un témoin a vu le voleur près du gladiateur. Pour l'interroger, il faut savoir comparer.",
      voixIndice: "Le témoin est formel. Compare chaque taille à celle de la statue, chiffre par chiffre." },
    { nom: "Le quai de livraison", court: "Quai", feuille: 6, pool: ["arrondir", "arrondi-demi-droite", "arrondi-vie-courante"], indice: indiceBalance,
      intro: "Le quai de livraison. La balance n'affiche que des masses arrondies. Attention : arrondir, ce n'est pas couper !",
      voixIndice: "La balance arrondit au dixième. Quel colis s'affiche à la bonne masse ?" },
    { nom: "La salle du diamant", court: "Diamant", feuille: 7, pool: ["ecritures-differentes", "qui-a-raison", "enigme"], final: true,
      intro: "La salle du diamant. La vitrine est vide, et il ne reste qu'un suspect. Une dernière épreuve avant les aveux…" }
  ];
  const EPREUVES_PAR_SALLE = 2;
  // Ce que l'indice de chaque salle fait travailler (pour le bilan) et l'activité où s'entraîner
  const NOTIONS_INDICES = [
    ["Lire le rang d'un chiffre (les badges)", "tableau-numeration"],
    ["Fraction décimale et écriture à virgule (les cartons)", "virgule-fraction"],
    ["Comparer fraction, pourcentage et virgule (la poussière)", "ecritures-differentes"],
    ["Lire une abscisse (la caméra)", "lire-abscisse"],
    ["Comparer deux nombres décimaux (la statue)", "comparer"],
    ["Arrondir au dixième (la balance)", "arrondir"]
  ];

  /* ---------- État de la partie (enregistré sur l'appareil) ---------- */
  let etat = null;
  const compteurs = { erreurs: null, indices: null };
  const enregistrer = () => {
    try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch (e) { /* stockage indisponible */ }
    if (etat && compteurs.erreurs?.isConnected) {
      compteurs.erreurs.textContent = String(etat.erreurs + etat.erreursEnquete);
      compteurs.indices.textContent = String(etat.indices);
    }
  };
  function charger() {
    try { const e = JSON.parse(localStorage.getItem(CLE)); return e && e.version === VERSION ? e : null; } catch (e) { return null; }
  }

  function nouvellePartie({ code, minuteur, grand }) {
    fixerHasard(code);
    // Badges : les mêmes 5 chiffres, rangés différemment (2 chiffres avant la virgule, 3 après)
    const chiffres = melanger([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 5);
    if (!chiffres.includes(0) && Math.random() < 0.6) chiffres[alea(1, 4)] = 0;
    const vus = new Set(), badges = {};
    for (const s of SUSPECTS) {
      let b;
      do { const p = melanger(chiffres); b = p[0] === 0 ? null : Number(p.join("")); } while (b == null || vus.has(b));
      vus.add(b); badges[s.id] = b;
    }
    const coupable = choisir(SUSPECTS.filter(s => badges[s.id] % 10 !== 0)).id; // le code final arrondit vraiment
    etat = {
      version: VERSION, code: code || "", minuteur, grand: !!grand, debut: Date.now(), fin: null,
      badges, coupable, ordre: melanger(SUSPECTS.map(s => s.id).filter(id => id !== coupable)),
      salle: 0, phase: "epreuve", faites: 0, elimines: [], indice: null,
      notions: [], erreurs: 0, indices: 0, erreursEnquete: 0, arrete: false
    };
    enregistrer();
  }

  /* ---------- Mise en page ---------- */
  const app = document.getElementById("jeu");
  let chronoTimer = null;

  function afficher() {
    document.body.classList.toggle("grand-ecran", !!etat?.grand);
    app.replaceChildren();
    clearInterval(chronoTimer);
    if (!etat) return accueil();
    if (etat.phase === "fini") return bilan();
    partie();
  }

  function accueil() {
    const sauvegarde = charger();
    const code = el("input", { class: "case large", id: "code", autocomplete: "off", inputmode: "numeric", maxlength: "12", "aria-label": "Code de partie" });
    const minuteur = el("select", { id: "minuteur", "aria-label": "Minuteur" },
      el("option", { value: "0" }, "Sans minuteur (chrono seulement)"),
      el("option", { value: "30" }, "30 minutes"),
      el("option", { value: "45" }, "45 minutes"));
    const grand = el("input", { type: "checkbox", id: "grand" });
    boite = null;
    app.append(
      el("section", { class: "scene ecran-titre" }, SCENES.facade()),
      el("section", { class: "papier dossier" },
        el("p", { class: "tampon-haut" }, "Affaire n° 22-14 · Confidentiel"),
        html("h2", {}, "L'Étoile des sables a disparu"),
        html("p", {}, "Cette nuit, à <strong>22 h 14</strong>, l'Étoile des sables, le plus gros diamant du musée, a disparu de sa vitrine. Les portes étaient fermées : le voleur est forcément l'une des <strong>sept personnes</strong> encore dans le musée."),
        html("p", {}, "La commissaire Virgule te confie l'enquête. Traverse les salles une à une : dans chacune, réussis les épreuves pour obtenir un <strong>indice</strong>, puis sers-toi de tes maths pour <strong>innocenter un suspect</strong>. Le dernier restant sera le coupable… mais il faudra encore retrouver le diamant."),
        el("h3", { class: "titre-suspects" }, "Les sept suspects"),
        el("div", { class: "galerie-suspects" }, ...SUSPECTS.map(s => {
          const f = el("figure", { class: "mini-suspect" });
          f.innerHTML = portrait(s, false, 76) + `<figcaption>${s.prenom}<small>${s.role}</small></figcaption>`;
          return f;
        })),
        sauvegarde && sauvegarde.phase !== "fini" ? el("div", { class: "reprendre" },
          html("p", {}, `Une enquête est en cours sur cet appareil (salle ${sauvegarde.salle + 1} sur 7).`),
          el("button", { class: "btn principal", type: "button", onclick: () => { etat = sauvegarde; afficher(); } }, "Reprendre l'enquête →")) : null,
        el("details", { class: "options" },
          el("summary", {}, "Options pour jouer en classe"),
          el("div", { class: "option-ligne" }, el("label", { for: "code" }, "Code de partie"), code,
            html("small", {}, "Facultatif. Tous les groupes qui tapent <strong>le même code</strong> ont la même enquête, avec les mêmes nombres.")),
          el("div", { class: "option-ligne" }, el("label", { for: "minuteur" }, "Minuteur"), minuteur),
          el("div", { class: "option-ligne" }, el("label", { for: "grand" }, grand, " Grand affichage (pour projeter au tableau)"))),
        el("div", { class: "actions" },
          el("button", { class: "btn principal gros", type: "button", onclick: () => {
            if (sauvegarde && sauvegarde.phase !== "fini" && !confirm("Commencer une nouvelle enquête ? L'enquête en cours sera effacée.")) return;
            nouvellePartie({ code: code.value.trim(), minuteur: Number(minuteur.value), grand: grand.checked });
            afficher();
            window.scrollTo(0, 0);
          } }, sauvegarde && sauvegarde.phase !== "fini" ? "Nouvelle enquête" : "Commencer l'enquête →")))
    );
  }

  /* Le plan du musée : 7 salles, celle en cours en bleu */
  function plan() {
    const W = 700, H = 118, l = 90, g = 7;
    const s = svg("svg", { viewBox: `0 0 ${W} ${H}`, class: "plan", role: "img", "aria-label": `Plan du musée : salle ${etat.salle + 1} sur 7` });
    s.append(svg("rect", { x: 1, y: 1, width: W - 2, height: H - 2, rx: 10, class: "plan-mur" }));
    SALLES.forEach((salle, i) => {
      const x = 14 + i * (l + g), y = 18;
      const statut = i < etat.salle || etat.phase === "fini" ? "faite" : i === etat.salle ? "en-cours" : "fermee";
      const groupe = svg("g", { class: "plan-salle " + statut });
      groupe.append(svg("rect", { x, y, width: l, height: 64, rx: 6 }));
      groupe.append(svg("text", { x: x + l / 2, y: y + 26, class: "plan-num" }, String(i + 1)));
      groupe.append(svg("text", { x: x + l / 2, y: y + 48, class: "plan-nom" }, salle.court));
      groupe.append(svg("text", { x: x + l / 2, y: y + 84 + 8, class: "plan-etat" }, statut === "faite" ? "✓" : statut === "fermee" ? "🔒" : "●"));
      if (i < SALLES.length - 1) s.append(svg("rect", { x: x + l, y: y + 26, width: g, height: 12, class: "plan-porte " + (i < etat.salle ? "ouverte" : "") }));
      s.append(groupe);
    });
    return s;
  }

  function tableauSuspects(cliquable, surClic) {
    const restants = SUSPECTS.filter(s => !etat.elimines.some(e => e.id === s.id));
    const grille = el("div", { class: "suspects" });
    for (const s of SUSPECTS) {
      const elimine = etat.elimines.find(e => e.id === s.id);
      const donnee = !elimine && etat.indice?.donnees?.[s.id];
      const actif = cliquable && !elimine;
      const carte = el(actif ? "button" : "div", { class: "suspect" + (elimine ? " innocente" : "") + (actif ? " cliquable" : "") + (etat.arrete && s.id === etat.coupable ? " coupable" : ""),
        ...(actif ? { type: "button", onclick: () => surClic(s.id, carte) } : {}), "data-id": s.id });
      carte.innerHTML = portrait(s, !!elimine || (etat.arrete && s.id === etat.coupable), 60) +
        `<span class="suspect-texte"><strong>${s.nom}</strong><small>${s.role}</small>${donnee ? `<span class="donnee">${donnee}</span>` : ""}</span>` +
        (elimine ? `<span class="tampon">Innocent${s.fem ? "e" : ""}</span>` : "") +
        (etat.arrete && s.id === etat.coupable ? `<span class="tampon rouge">Coupable</span>` : "");
      grille.append(carte);
    }
    return el("section", { class: "tableau-enquete" },
      el("h2", {}, `Les suspects`, el("small", {}, ` · ${restants.length} encore suspect${restants.length > 1 ? "s" : ""}`)), grille);
  }

  /* ---------- Barre d'état : chrono, erreurs, indices ---------- */
  function barre() {
    const chrono = el("strong", { class: "chrono" });
    const maj = () => {
      const ecoule = Math.floor(((etat.fin || Date.now()) - etat.debut) / 1000);
      if (etat.minuteur) {
        const reste = etat.minuteur * 60 - ecoule;
        chrono.textContent = reste > 0 ? `${Math.floor(reste / 60)}:${String(reste % 60).padStart(2, "0")}` : "Temps écoulé";
        chrono.classList.toggle("urgent", reste <= 120);
      } else chrono.textContent = `${Math.floor(ecoule / 60)}:${String(ecoule % 60).padStart(2, "0")}`;
    };
    maj();
    chronoTimer = setInterval(maj, 1000);
    return el("div", { class: "barre-jeu" },
      el("span", { class: "pastille" }, etat.minuteur ? "⏳ Reste " : "⏱ ", chrono),
      el("span", { class: "pastille" }, "Erreurs : ", compteurs.erreurs = el("strong", {}, String(etat.erreurs + etat.erreursEnquete))),
      el("span", { class: "pastille" }, "Coups de pouce : ", compteurs.indices = el("strong", {}, String(etat.indices))),
      etat.code ? el("span", { class: "pastille" }, "Partie ", el("strong", {}, etat.code)) : null,
      el("button", { class: "btn discret petit", type: "button", onclick: () => {
        if (confirm("Abandonner cette enquête et revenir à l'accueil ?")) { localStorage.removeItem(CLE); etat = null; fixerHasard(""); afficher(); }
      } }, "Abandonner"));
  }

  /* ---------- Une salle ---------- */
  function partie() {
    const salle = SALLES[etat.salle];
    const decor = el("div", { class: "scene-cadre" });
    boite = SCENES.dialogue();
    const scene = el("section", { class: "scene" }, decor,
      el("p", { class: "scene-titre" }, el("span", {}, `Salle ${etat.salle + 1}`), ` · ${salle.nom}`),
      boite.el);
    const montrer = (opts = {}) => decor.replaceChildren(SCENES.salle(etat.salle, opts));
    const onglet = el("p", { class: "onglet" });
    const zone = el("div", { class: "zone-salle" });
    app.append(barre(), plan(), scene,
      el("section", { class: "papier fiche-salle" }, onglet,
        el("a", { class: "lien-revoir", href: EXO + "#" + salle.pool[0], target: "_blank", rel: "noopener" }, `Revoir : feuille ${salle.feuille} ↗`),
        zone));
    const suspectsZone = el("div");
    app.append(suspectsZone);
    const majSuspects = (cliquable, surClic) => suspectsZone.replaceChildren(tableauSuspects(cliquable, surClic));
    const ecran = { salle, scene, montrer, onglet, zone, majSuspects };

    const nb = salle.final ? 1 : EPREUVES_PAR_SALLE;
    if (etat.phase === "epreuve") {
      montrer(salle.final ? { perso: suspect(etat.coupable) } : {});
      parle(VIRGULE, etat.faites === 0 ? salle.intro : "Encore une épreuve, et l'indice est à toi.");
      majSuspects(false);
      const deja = etat.notions.filter(n => n.salle === etat.salle).map(n => n.act);
      const restantes = salle.pool.filter(id => !deja.includes(id));
      const id = choisir(restantes.length ? restantes : salle.pool);
      onglet.textContent = `Épreuve ${etat.faites + 1} sur ${nb}`;
      poserEpreuve(zone, id, ok => {
        etat.notions.push({ salle: etat.salle, act: id, ok });
        etat.faites++;
        if (etat.faites >= nb) { etat.phase = salle.final ? "arrestation" : "indice"; etat.indice = null; }
        enregistrer();
        afficher();
        app.querySelector(etat.phase === "epreuve" ? ".fiche-salle" : ".scene")?.scrollIntoView({ behavior: DEFILEMENT, block: "start" });
      });
    } else if (etat.phase === "indice") phaseIndice(ecran);
    else if (etat.phase === "arrestation") phaseArrestation(ecran);
    else if (etat.phase === "cadenas") phaseCadenas(ecran);
  }

  function phaseIndice({ salle, scene, montrer, onglet, zone, majSuspects }) {
    const restants = SUSPECTS.map(s => s.id).filter(id => !etat.elimines.some(e => e.id === id));
    const innocent = etat.ordre[etat.salle];
    if (!etat.indice) { etat.indice = salle.indice(restants, innocent, etat); enregistrer(); }
    const ind = etat.indice;
    montrer();
    onglet.textContent = "🔎 Indice débloqué";
    parle(VIRGULE, salle.voixIndice);
    const retour = el("div", { class: "retour-eleve", "aria-live": "polite" });
    const message = (classe, titre, texte) => retour.replaceChildren(html("div", { class: "message " + classe }, `<strong class="titre">${titre}</strong> ${texte}`));
    zone.append(el("div", { class: "indice" }, html("p", { class: "consigne rapport" }, ind.texte)));
    if (ind.type === "camera") {
      const dr = droite({ debut: ind.debut, pas: ind.pas, etiquettes: [0, 10], principales: 5 });
      for (const [id, k] of Object.entries(ind.positions)) dr.marquer(k, "pt", id);
      zone.append(el("div", { class: "figure" }, dr.svg));
    }
    zone.append(html("p", { class: "aide-clic" }, "↓ Clique sur la carte du suspect innocent."), retour);
    let fini = false, premierClic = true;
    majSuspects(true, (id, carte) => {
      if (fini) return;
      if (id === innocent) {
        fini = true;
        etat.elimines.push({ id, salle: etat.salle });
        const [nom, lien] = NOTIONS_INDICES[etat.salle];
        etat.notions.push({ salle: etat.salle, act: lien, nom, ok: premierClic });
        const s = suspect(id);
        carte.classList.add("innocente");
        message("juste", `${s.prenom} est innocent${s.fem ? "e" : ""} !`, explication(ind, id, etat));
        const allerPlusLoin = () => {
          etat.salle++; etat.faites = 0; etat.phase = "epreuve"; etat.indice = null; enregistrer(); afficher();
          app.querySelector(".scene")?.scrollIntoView({ behavior: DEFILEMENT, block: "start" });
        };
        const texteSuite = etat.salle + 1 < SALLES.length - 1 ? `Salle suivante : ${SALLES[etat.salle + 1].nom} →` : "Entrer dans la salle du diamant →";
        retour.append(el("div", { class: "actions" }, el("button", { class: "btn principal", type: "button", onclick: allerPlusLoin }, texteSuite)));
        enregistrer();
        majSuspects(false);
        montrer({ perso: s, revele: true, tampon: s.fem ? "innocente" : "innocent" });
        parle(s.nom, s.replique);
        const suivant = el("button", { class: "btn principal dialogue-bouton", type: "button", onclick: allerPlusLoin }, texteSuite);
        boite.bouton(suivant);
        scene.scrollIntoView({ behavior: DEFILEMENT, block: "start" });
        suivant.focus({ preventScroll: true });
      } else {
        etat.erreursEnquete++;
        premierClic = false;
        enregistrer();
        carte.classList.add("secoue");
        setTimeout(() => carte.classList.remove("secoue"), 500);
        message("faux", "Ce n'est pas le bon suspect.", explication(ind, id, etat));
        parle(VIRGULE, `${suspect(id).prenom} ? Non, ça ne colle pas. Relis bien l'indice.`);
        retour.scrollIntoView({ behavior: DEFILEMENT, block: "nearest" });
      }
    });
  }

  function phaseArrestation({ montrer, onglet, zone, majSuspects }) {
    montrer({ perso: suspect(etat.coupable) });
    onglet.textContent = "🚨 L'arrestation";
    parle(VIRGULE, "Six innocents… Il n'en reste qu'un. Montre-moi le coupable.");
    const retour = el("div", { class: "retour-eleve", "aria-live": "polite" });
    zone.append(el("div", { class: "indice" },
      html("p", { class: "consigne rapport" }, "Six suspects ont été innocentés. Désigne le coupable à la commissaire Virgule : clique sur sa fiche.")), retour);
    majSuspects(true, id => {
      if (id !== etat.coupable) return;
      etat.arrete = true; etat.phase = "cadenas"; enregistrer();
      afficher();
    });
  }

  function phaseCadenas({ montrer, onglet, zone, majSuspects }) {
    majSuspects(false);
    const c = suspect(etat.coupable), b = etat.badges[etat.coupable];
    montrer({ perso: c, revele: true, tampon: "coupable" });
    onglet.textContent = "🔐 Le casier";
    parle(c.nom, "D'accord, d'accord… Le diamant est dans mon casier. Mais le code, vous ne le trouverez jamais !");
    const code = Math.floor((b + 5) / 10) * 10;
    const q = {
      consigne: "",
      ligne: "Code : [d]",
      solutions: [code / 1000],
      verifier(v) {
        const x = enMilliemes(v[0]);
        if (isNaN(x)) return { etat: "incomplet", message: "Écris un nombre." };
        if (x === code) return { etat: "juste" };
        if (x === Math.floor(b / 10) * 10) return { etat: "faux", message: "Tu as seulement coupé le nombre : regarde le chiffre des millièmes." };
        if (x === Math.floor((b + 50) / 100) * 100) return { etat: "faux", message: "Ça, c'est l'arrondi au dixième. On veut l'arrondi au centième : 2 chiffres après la virgule." };
        return { etat: "faux" };
      },
      indice: `Garde 2 chiffres après la virgule, puis regarde le chiffre des millièmes de ${mm(b)} : s'il vaut 5 ou plus, on arrondit au-dessus.`,
      correction: `${dFixe(Math.floor(b / 10) * 10, 2)} &lt; ${mm(b)} &lt; ${dFixe(Math.floor(b / 10) * 10 + 10, 2)}. Le chiffre des millièmes est ${b % 10} : l'arrondi au centième est ${dFixe(code, 2)}.`
    };
    zone.append(el("div", { class: "indice cadenas" },
      html("p", { class: "consigne rapport" }, `${c.prenom} avoue : le diamant est caché dans son casier, fermé par un cadenas à code. Dans sa poche, on trouve un papier : <em>« Code : mon numéro de badge, arrondi au centième. »</em><br>Le badge ${de(c.prenom)} porte le numéro <strong>${dFixe(b, 3)}</strong>.`)));
    poserEpreuve(zone, null, ok => {
      etat.notions.push({ salle: 6, act: "cadenas", ok });
      etat.phase = "fini"; etat.fin = Date.now(); enregistrer();
      fixerHasard("");
      afficher(); window.scrollTo(0, 0);
    }, q, "Ouvrir le casier", "Clic ! Le cadenas s'ouvre… et voilà l'Étoile des sables !");
  }

  /* ---------- Une épreuve : rendu et correction, sur le modèle de moteur.js ----------
     Un essai, puis un deuxième avec l'indice ; ensuite la correction et une nouvelle épreuve du même type. */
  function poserEpreuve(zone, actId, quandReussi, qFixe = null, texteValider = "Valider", voixJuste = null) {
    const cadre = el("div", { class: "epreuve" });
    zone.append(cadre);
    let premierEssaiRate = false;
    lancer();

    function lancer() {
      const q = qFixe || activite(actId).generer({ tentees: 0, reussies: 0, serie: 0 });
      let essais = 0, finie = false, choisi = null, indiceVu = false;
      if (window.MUSEE) window.MUSEE.q = q; // pour les tests
      cadre.replaceChildren();
      if (actId) cadre.append(el("p", { class: "etiquette" }, activite(actId).titre));
      if (q.consigne) cadre.append(html("p", { class: "consigne" }, q.consigne));
      if (q.figure) cadre.append(el("div", { class: "figure" }, ...[].concat(q.figure)));
      const ligne = el("div", { class: "ligne" + (q.classeLigne ? " " + q.classeLigne : "") });
      const saisie = construireLigne(ligne, q.ligne || "", q.listes);
      if (q.ligne) cadre.append(ligne);
      if (q.apresLigne) cadre.append(el("div", { class: "apres-ligne" }, ...[].concat(q.apresLigne)));
      const actions = el("div", { class: "actions" });
      const retour = el("div", { class: "retour-eleve", "aria-live": "polite" });
      cadre.append(actions, retour);
      cadre.onkeydown = e => {
        if (e.key !== "Enter" || e.target.tagName === "BUTTON") return;
        e.preventDefault();
        if (!finie) valider();
      };
      const message = (classe, titre, ...textes) => retour.replaceChildren(html("div", { class: "message " + classe },
        (titre ? `<strong class="titre">${titre}</strong> ` : "") + textes.filter(Boolean).join(" ")));

      let boutonsChoix = [];
      function boutons() {
        const liste = [];
        if (q.choix) {
          const long = q.choix.some(c => typeof c === "string" && c.replace(/<[^>]+>/g, "").length > 5);
          q.choix.forEach((c, i) => {
            const texte = typeof c === "string";
            const b = el("button", { class: "btn " + (texte ? "btn-choix" + (long ? " long" : "") : "btn-figure"), type: "button",
              "aria-label": texte ? c.replace(/<[^>]+>/g, "") : "Figure " + (i + 1), onclick: () => {
                choisi = texte ? c : i;
                if (saisie.choix && texte) { saisie.choix.innerHTML = c; saisie.choix.dataset.valeur = c; }
                valider();
              } }, texte ? "" : c.cloneNode(true));
            if (texte) b.innerHTML = c;
            liste.push(b);
          });
          boutonsChoix = liste.slice();
        } else liste.push(el("button", { class: "btn principal", type: "button", onclick: valider }, texteValider));
        if (!indiceVu && essais === 0) liste.push(el("button", { class: "btn", type: "button", onclick: () => {
          indiceVu = true; etat.indices++; enregistrer();
          message("correction", "Coup de pouce :", q.indice);
          parle(VIRGULE, REACTIONS.coupDePouce);
          boutons();
        } }, "💡 Demander à Virgule"));
        liste.push(el("button", { class: "btn discret", type: "button", onclick: () => { if (!finie) { etat.erreurs++; premierEssaiRate = true; enregistrer(); correction(); } } }, "Je ne sais pas"));
        actions.replaceChildren(...liste);
      }

      function valider() {
        const r = q.verifier(saisie.lire(), choisi);
        if (r.etat === "incomplet") { message("incomplet", "", r.message); return; }
        essais++;
        if (r.etat === "juste") {
          finie = true;
          for (const c of saisie.cases) c.disabled = true;
          q.bloquer?.();
          message("juste", choisir(BRAVO), r.message);
          parle(VIRGULE, voixJuste || choisir(REACTIONS.juste));
          const suite = el("button", { class: "btn principal", type: "button", onclick: () => quandReussi(!premierEssaiRate && essais === 1 && !indiceVu) }, "Continuer →");
          actions.replaceChildren(suite);
          suite.focus({ preventScroll: true });
          return;
        }
        etat.erreurs++; enregistrer();
        if (essais === 1) {
          if (q.solutions) saisie.marquer(q.solutions);
          message("faux", "Pas tout à fait…", r.message, q.indice);
          parle(VIRGULE, choisir(REACTIONS.faux));
          boutons();
          (saisie.cases.find(c => c.value === "") || saisie.cases[0])?.focus({ preventScroll: true });
        } else {
          premierEssaiRate = true;
          correction();
        }
      }

      function correction() {
        finie = true;
        message("correction", "Correction :", q.correction);
        parle(VIRGULE, REACTIONS.correction);
        q.surCorrection?.();
        montrerSolution(q, saisie, boutonsChoix, actions);
        for (const c of saisie.cases) c.disabled = true;
        q.bloquer?.();
        premierEssaiRate = true;
        const encore = el("button", { class: "btn principal", type: "button", onclick: lancer },
          qFixe ? "Réessayer" : "Une autre épreuve du même type →");
        actions.replaceChildren(encore);
        retour.append(html("p", { class: "petite-note" }, qFixe ? "Relis la correction, puis réessaie." : "Pour ouvrir la porte, il faut réussir une épreuve de ce type : en voici une nouvelle."));
      }

      boutons();
      saisie.cases[0]?.focus({ preventScroll: true });
    }
  }

  /* ---------- Le bilan ---------- */
  function bilan() {
    const c = suspect(etat.coupable);
    const duree = Math.round((etat.fin - etat.debut) / 1000);
    const erreurs = etat.erreurs + etat.erreursEnquete;
    const etoiles = erreurs <= 3 && etat.indices <= 2 ? 3 : erreurs <= 8 ? 2 : 1;
    const parSalle = SALLES.map((s, i) => ({ s, i, notions: etat.notions.filter(n => n.salle === i) }));
    const date = new Date(etat.fin).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
    const liste = el("ul", { class: "bilan" });
    for (const { s, i, notions } of parSalle) for (const n of notions) {
      const nom = n.nom || (n.act === "cadenas" ? "Arrondir au centième (le casier)" : competence(n.act) || activite(n.act).titre);
      liste.append(el("li", { class: n.ok ? "ok" : "ko" },
        el("span", { class: "marque", "aria-hidden": "true" }, n.ok ? "✓" : "✗"),
        el("span", { class: "comp" }, nom, el("small", {}, `Salle ${i + 1} · ${s.nom} · feuille ${s.feuille}`)),
        n.ok ? el("span", { class: "ok-texte" }, "Réussi du premier coup")
          : el("a", { class: "btn petit", href: EXO + "#" + (n.act === "cadenas" ? "arrondir" : n.act), target: "_blank", rel: "noopener" }, "S'entraîner")));
    }
    const aRevoir = etat.notions.filter(n => !n.ok).length;
    boite = SCENES.dialogue();
    app.append(el("section", { class: "scene pas-imprime" },
      el("div", { class: "scene-cadre" }, SCENES.salle(6, { perso: c, revele: true, tampon: "coupable", diamant: true })),
      el("p", { class: "scene-titre" }, el("span", {}, "Affaire classée")), boite.el));
    parle(VIRGULE, `Affaire classée ! L'Étoile des sables retrouve sa vitrine, et ${c.prenom} passera la nuit au commissariat. Beau travail, détective.`);
    app.append(el("section", { class: "papier dossier bilan-final" },
      el("p", { class: "tampon-haut" }, "Affaire n° 22-14 · Résolue"),
      html("h2", {}, "Affaire résolue : le diamant est retrouvé !"),
      el("div", { class: "coupable-final" }, html("div", {}, portrait(c, true, 96)),
        html("p", {}, `<strong>${c.nom}</strong>, ${c.role}, avait volé l'Étoile des sables et l'avait cachée dans son casier. La commissaire Virgule te félicite !`)),
      el("p", { class: "etoiles", "aria-label": `${etoiles} étoile${etoiles > 1 ? "s" : ""} sur 3` }, "★".repeat(etoiles) + "☆".repeat(3 - etoiles)),
      el("div", { class: "score" },
        el("span", { class: "pastille" }, "Durée : ", el("strong", {}, `${Math.floor(duree / 60)} min ${String(duree % 60).padStart(2, "0")} s`)),
        el("span", { class: "pastille" }, "Erreurs : ", el("strong", {}, String(erreurs))),
        el("span", { class: "pastille" }, "Coups de pouce : ", el("strong", {}, String(etat.indices))),
        etat.code ? el("span", { class: "pastille" }, "Partie ", el("strong", {}, etat.code)) : null),
      el("p", { class: "date-bilan" }, `Enquête terminée le ${date}`),
      html("h3", {}, "Ton bilan, notion par notion"),
      html("p", {}, aRevoir ? `Les notions en rouge sont à revoir : clique sur « S'entraîner » pour retrouver l'activité de l'exerciseur.` : "Tout réussi du premier coup : bravo, tu maîtrises les nombres décimaux !"),
      liste,
      el("div", { class: "actions pas-imprime" },
        el("button", { class: "btn", type: "button", onclick: () => window.print() }, "Imprimer mon bilan"),
        el("button", { class: "btn principal", type: "button", onclick: () => { localStorage.removeItem(CLE); etat = null; afficher(); window.scrollTo(0, 0); } }, "Nouvelle enquête"),
        el("a", { class: "btn", href: "../../../niveau.html?n=6e#ch6" }, "Retour au chapitre"))));
  }

  /* ---------- Démarrage ---------- */
  const sauve = charger();
  etat = sauve && sauve.phase === "fini" ? sauve : null; // une partie en cours se reprend depuis l'accueil
  afficher();
  piedDePage();

  // Pour les tests : window.MUSEE.etat()
  window.MUSEE = { etat: () => etat, SALLES, SUSPECTS, explication, rendre: afficher, nouvellePartie };
})();
