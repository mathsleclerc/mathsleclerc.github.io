/* =====================================================================
   L'ÎLE AU TRÉSOR — jeu bilan du chapitre 7 (cercles et disques)

   Sept lieux, un par feuille d'exercices. Dans chaque lieu :
   1. une ou deux épreuves (exerciseur cercles-disques-6e, plus deux
      problèmes propres au jeu : le moulin et le tonneau) ;
   2. un indice de distance, que l'élève traduit (cercle, disque,
      médiatrice…) puis trace au compas sur la carte de l'île.
   La zone où creuser rétrécit à chaque indice ; le dernier départage
   les deux points communs au cercle et à la médiatrice.
   La carte et les indices sont fabriqués dans carte.js.
   ===================================================================== */
(() => {
  const CLE = "maths-leclerc:activites/6e/ile-au-tresor";
  const EXO = "../../../exerciseurs/cercles-disques-6e/";
  const VERSION = 1;
  const DEFILEMENT = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  const html = (tag, attrs, contenu) => { const e = el(tag, attrs); e.innerHTML = contenu; return e; };
  const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? "s" : ""}`;

  /* ---------- Deux épreuves propres au jeu ---------- */
  const EPREUVES_ILE = [
    {
      id: "moulin", lien: "perimetre", titre: "L'aile du moulin",
      generer() {
        const r = choisir([2.5, 3, 3.5, 4, 4.5, 5]), n = choisir([5, 10, 20]);
        const P = 2 * Math.PI * r, D = 2 * r;
        return {
          consigne: `Une aile du moulin mesure ${unite(r, "m")}, de l'axe jusqu'au bout. Quand l'aile tourne, son extrémité décrit un cercle. Arrondis les résultats au dixième.`,
          classeLigne: "etapes",
          ligne: `<div class="etape-pb"><p>a. Quelle distance l'extrémité de l'aile parcourt-elle en un tour ?</p><div class="rep">[d] m</div></div><div class="etape-pb"><p>b. Et en ${n} tours ? (utilise la valeur non arrondie)</p><div class="rep">[d] m</div></div>`,
          verifier(x) {
            if (x.some(v => v === "")) return { etat: "incomplet", message: "Réponds aux deux questions." };
            const a = verifierArrondi(x[0], P, 1, [[Math.PI * r, `${unite(r, "m")}, c'est le rayon : il faut le multiplier par 2 pour avoir le diamètre.`]]);
            const b = verifierArrondi(x[1], n * P, 1, [[n * Math.PI * r, "Tu as pris le rayon à la place du diamètre."], [n * arrondi(P, 1), `Pars de ${n} × 2 × ${PI} × ${nb(r)}, sans arrondir avant la fin.`]]);
            if (a.etat === "juste" && b.etat === "juste") return { etat: "juste" };
            return { etat: "faux", message: [["a", a], ["b", b]].filter(([, y]) => y.etat !== "juste").map(([q, y]) => `Question ${q} : ${y.message || "revois le calcul."}`).join(" ") };
          },
          indice: `L'aile est un rayon du cercle : P = 2 × ${PI} × r.`,
          correction: `a. P = 2 × ${PI} × ${nb(r)} m = ${nb(D)} × ${PI} m ≈ ${unite(arrondi(P, 1), "m")}. b. ${n} × ${nb(D)} × ${PI} m ≈ ${unite(arrondi(n * P, 1), "m")}.`
        };
      }
    },
    {
      id: "tonneau", lien: "problemes", titre: "Le tonneau de l'épave",
      generer() {
        const D = choisir([0.5, 0.6, 0.7, 0.8, 0.9]), n = choisir([6, 8, 12, 15]), P = Math.PI * D;
        let L, q;
        do { L = alea(30, 90); q = L / P; } while (q - Math.floor(q) < 0.1 || q - Math.floor(q) > 0.9);
        return {
          consigne: `Un tonneau de diamètre ${unite(D, "m")} roule sur le sable, sans glisser.`,
          classeLigne: "etapes",
          ligne: `<div class="etape-pb"><p>a. Il fait ${n} tours pour atteindre la mer. Quelle distance parcourt-il ? (arrondie au dixième)</p><div class="rep">[d] m</div></div><div class="etape-pb"><p>b. Combien de tours complets ferait-il sur une distance de ${L} m ?</p><div class="rep">[n] tours</div></div>`,
          verifier(x) {
            if (x.some(v => v === "")) return { etat: "incomplet", message: "Réponds aux deux questions." };
            const a = verifierArrondi(x[0], n * P, 1, [[2 * n * P, `${unite(D, "m")}, c'est déjà le diamètre.`], [P, `C'est la distance pour un seul tour : il en fait ${n}.`], [n * arrondi(P, 1), "N'arrondis qu'à la fin du calcul."], [n * arrondi(P, 2), "N'arrondis qu'à la fin du calcul."]]);
            const b = verifierNombre(x[1], Math.floor(q));
            if (b.etat === "faux" && lireNombre(x[1]) === Math.ceil(q)) b.message = "Le dernier tour n'est pas terminé : on veut les tours complets.";
            if (a.etat === "juste" && b.etat === "juste") return { etat: "juste" };
            return { etat: "faux", message: [["a", a], ["b", b]].filter(([, y]) => y.etat !== "juste").map(([k, y]) => `Question ${k} : ${y.message || "revois le calcul."}`).join(" ") };
          },
          indice: `En un tour, le tonneau avance de son périmètre : ${PI} × ${nb(D)} m. Pour la question b, divise la distance par ce périmètre.`,
          correction: `a. ${n} × ${PI} × ${nb(D)} m ≈ ${unite(arrondi(n * P, 1), "m")}. b. ${L} ÷ (${PI} × ${nb(D)}) ≈ ${nb(arrondi(q, 2))} : ${Math.floor(q)} tours complets.`
        };
      }
    }
  ];
  const activite = id => EPREUVES_ILE.find(a => a.id === id) || ACTIVITES.find(a => a.id === id);
  const lienExo = id => EXO + "#" + (activite(id)?.lien || id);

  /* ---------- Les sept lieux ---------- 
     epreuves : deux listes ; l'épreuve 1 est tirée dans la première, l'épreuve 2 dans la seconde. */
  const LIEUX = [
    { nom: "La plage", vers: "la plage", feuille: 1, epreuves: [["vocabulaire", "rayon-diametre"], ["appartenance"]],
      intro: "Terre ! Je m'appelle Pi. Je pèse environ 3,14 kg, et je connais cette île par cœur. Montre-moi d'abord que tu sais parler des cercles comme un vrai marin." },
    { nom: "Le campement", vers: "le campement", feuille: 2, epreuves: [["completer-programme", "ordre-programme"], ["tracer-cercle", "construire-triangle"]],
      intro: "C'est ici que le capitaine Barbe-Ronde dessinait ses plans. Il ne traçait jamais rien sans son compas." },
    { nom: "Le moulin", vers: "le moulin", feuille: 3, epreuves: [["moulin"], ["perimetre", "trouver-erreur", "a-l-envers"]],
      intro: "Regarde ces ailes tourner… Calcule bien : ici, c'est mon nombre préféré qui commande !" },
    { nom: "L'épave", vers: "l'épave", feuille: 4, epreuves: [["tonneau"], ["figures-composees"]],
      intro: "Le navire du capitaine ! Il ne reste que des tonneaux… et ils roulent bien droit." },
    { nom: "Les deux phares", vers: "les deux phares", feuille: 5, titreCentre: true, epreuves: [["est-ce-la-mediatrice", "proprietes-mediatrice"], ["mediatrice-compas", "cercle-circonscrit"]],
      intro: "Deux phares, et un chemin secret entre les deux. Ni plus près de l'un, ni plus près de l'autre." },
    { nom: "Le temple", vers: "le temple", feuille: 6, epreuves: [["symetrique-compas"], ["bissectrice-calcul", "bissectrice-compas"]],
      intro: "Tout est symétrique dans ce temple, et chaque angle y est partagé en deux. Garde ton compas en main." },
    { nom: "La grotte", vers: "la grotte", feuille: 7, epreuves: [["traduire", "selection-points", "antennes"]],
      intro: "La grotte… Il fait nuit, et nous y sommes presque. Une dernière épreuve avant le dernier indice." }
  ];
  const nbEpreuves = i => LIEUX[i].epreuves.length === 1 || etat.courte ? 1 : 2;

  const REPLIQUES = {
    juste: ["Bien joué, matelot !", "Exactement !", "Le capitaine serait fier de toi.", "Parfait. On avance !"],
    faux: ["Hum… regarde encore.", "Pas tout à fait. Lis mon coup de pouce.", "Presque ! Vérifie ta réponse."],
    correction: "Ce n'est pas grave. Lis bien la correction : on recommence avec une autre."
  };

  /* ---------- État de la partie ---------- */
  let etat = null, chrono = null, bulle = null;
  const compteurs = {};
  function enregistrer() {
    try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch (e) { /* stockage indisponible */ }
    if (compteurs.erreurs?.isConnected) { compteurs.erreurs.textContent = etat.erreurs; compteurs.pouces.textContent = etat.pouces; }
  }
  function charger() {
    try { const e = JSON.parse(localStorage.getItem(CLE)); return e && e.version === VERSION ? e : null; } catch (e) { return null; }
  }
  function nouvellePartie({ code = "", courte = false, grand = false } = {}) {
    etat = { version: VERSION, code, courte, grand, debut: Date.now(), fin: null, ile: ileDuCode(code), lieu: 0, phase: "epreuve", faites: 0, notions: [], erreurs: 0, pouces: 0 };
    enregistrer();
  }
  // Avec un code, chaque étape a son propre hasard : tous les groupes ont les mêmes questions, même après avoir rechargé la page
  const hasardEtape = () => HASARD(etat.code ? `${etat.code}|${etat.lieu}|${etat.phase}|${etat.faites}` : "");

  /* ---------- Affichage général ---------- */
  const app = document.getElementById("jeu");
  function afficher() {
    clearInterval(chrono);
    app.replaceChildren();
    document.body.classList.toggle("grand-ecran", !!etat?.grand);
    document.body.classList.toggle("en-jeu", !!etat && etat.phase !== "fini");
    if (!etat) return accueil();
    if (etat.phase === "fini") return bilan();
    partie();
  }
  const versHaut = () => window.scrollTo(0, 0);
  const normaliser = c => c.trim().toUpperCase();

  function accueil() {
    HASARD("");
    const sauvegarde = charger(), enCours = sauvegarde && sauvegarde.phase !== "fini";
    const code = el("input", { class: "case large", id: "code", autocomplete: "off", maxlength: "12" });
    const courte = el("select", { id: "duree" }, el("option", { value: "" }, "Complète : 13 épreuves"), el("option", { value: "1" }, "Courte : 7 épreuves"));
    const grand = el("input", { type: "checkbox", id: "grand" });
    const nouvelle = () => {
      if (enCours && !confirm("Commencer une nouvelle partie ? La partie en cours sera effacée.")) return;
      nouvellePartie({ code: normaliser(code.value), courte: !!courte.value, grand: grand.checked });
      afficher(); versHaut();
    };
    const imprimer = el("a", { href: "feuille-de-route.html", target: "_blank", rel: "noopener" }, "Imprimer la feuille de route de ce code");
    const majLien = () => { const c = normaliser(code.value); imprimer.href = "feuille-de-route.html?code=" + encodeURIComponent(c); imprimer.hidden = !c; };
    code.addEventListener("input", majLien); majLien();
    app.append(
      el("section", { class: "tableau" }, DECORS.scene(0, "Un voilier arrive devant l'île au trésor")),
      el("section", { class: "parchemin accueil-ile" },
        html("h2", {}, "Le trésor du capitaine Barbe-Ronde"),
        html("p", {}, "Le capitaine a enterré son trésor sur cette île, puis il a caché <strong>sept indices</strong> dans sept lieux. Chaque indice parle de distances : à toi de le traduire en <strong>cercle</strong>, en <strong>disque</strong> ou en <strong>médiatrice</strong>, et de le tracer sur la carte."),
        html("p", {}, "À chaque indice, la zone où creuser rétrécit. Au dernier, il ne reste qu'un point."),
        html("p", { class: "materiel" }, "Prépare ta calculatrice (ou celle du jeu) et de quoi noter. Le compas est à l'écran : le jeu est plus confortable sur ordinateur ou sur tablette."),
        enCours ? el("div", { class: "reprendre" },
          html("p", {}, `Une partie est en cours sur cet appareil : <strong>${LIEUX[sauvegarde.lieu].nom.toLowerCase()}</strong> (lieu ${sauvegarde.lieu + 1} sur 7).`),
          el("button", { class: "btn principal", type: "button", onclick: () => { etat = sauvegarde; afficher(); versHaut(); } }, "Reprendre la partie")) : null,
        el("div", { class: "actions" }, el("button", { class: "btn gros " + (enCours ? "" : "principal"), type: "button", onclick: nouvelle }, enCours ? "Nouvelle partie" : "Débarquer sur l'île")),
        el("details", { class: "options" },
          el("summary", {}, "Options pour jouer en classe"),
          el("div", { class: "option" }, el("label", { for: "code" }, "Code de partie"), code,
            html("small", {}, "Facultatif. Avec le même code, tous les groupes ont la même île et les mêmes épreuves."), imprimer),
          el("div", { class: "option" }, el("label", { for: "duree" }, "Durée"), courte),
          el("div", { class: "option" }, el("label", { for: "grand" }, grand, " Grand affichage, pour projeter au tableau"))))
    );
  }

  /* ---------- Barre d'état, chemin, Pi ---------- */
  function barre() {
    const temps = el("strong", { class: "chrono" });
    const maj = () => { const t = Math.floor((Date.now() - etat.debut) / 1000); temps.textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`; };
    maj(); chrono = setInterval(maj, 1000);
    return el("div", { class: "barre-ile" },
      el("span", {}, "Temps ", temps),
      el("span", {}, "Erreurs ", compteurs.erreurs = el("strong", {}, String(etat.erreurs))),
      el("span", {}, "Coups de pouce ", compteurs.pouces = el("strong", {}, String(etat.pouces))),
      etat.code ? el("span", {}, "Code ", el("strong", {}, etat.code)) : null,
      el("button", { class: "quitter", type: "button", onclick: () => { if (confirm("Quitter l'île ? Ta partie reste enregistrée sur cet appareil.")) { etat = null; afficher(); versHaut(); } } }, "Quitter"));
  }
  function chemin() {
    return el("ol", { class: "chemin", "aria-label": `Lieu ${etat.lieu + 1} sur 7` }, ...LIEUX.map((l, i) =>
      el("li", { class: i < etat.lieu ? "fait" : i === etat.lieu ? "ici" : "" }, el("span", { class: "jalon" }, i < etat.lieu ? "✓" : String(i + 1)), el("span", { class: "nom-lieu" }, l.nom))));
  }
  function pi() {
    const texte = el("p", { "aria-live": "polite" });
    const oiseau = DECORS.perroquet();
    return { noeud: el("div", { class: "pi-dit" }, oiseau, el("div", {}, el("strong", {}, "Pi"), texte)), dire: (t, humeur = "calme") => { texte.innerHTML = t; oiseau.humeur(humeur); } };
  }
  const listeIndices = n => el("ol", { class: "indices-obtenus" }, ...etat.ile.indices.slice(0, n).map(i => html("li", {}, "Le trésor est " + CARTE.phrase(i) + ".")));

  function partie() {
    hasardEtape();
    const lieu = LIEUX[etat.lieu];
    bulle = pi();
    const fiche = el("section", { class: "parchemin fiche" });
    app.append(barre(), chemin(),
      el("section", { class: "tableau" + (lieu.titreCentre ? " titre-centre" : "") }, DECORS.scene(etat.lieu + 1, lieu.nom), el("h2", {}, lieu.nom)),
      bulle.noeud, fiche);
    if (etat.phase === "epreuve") phaseEpreuve(lieu, fiche); else phaseIndice(lieu, fiche);
  }

  function phaseEpreuve(lieu, fiche) {
    const n = nbEpreuves(etat.lieu);
    bulle.dire(etat.faites === 0 ? lieu.intro : "Encore une épreuve, et l'indice est à toi !");
    const id = choisir(etat.courte && n === 1 ? lieu.epreuves.flat() : lieu.epreuves[etat.faites]);
    fiche.append(el("p", { class: "etape-fiche" }, n > 1 ? `Épreuve ${etat.faites + 1} sur ${n}` : "Épreuve", el("span", {}, activite(id).titre)));
    const zone = el("div");
    fiche.append(zone);
    poserEpreuve(zone, id, ok => {
      etat.notions.push({ lieu: etat.lieu, act: id, ok });
      etat.faites++;
      if (etat.faites >= n) etat.phase = "indice";
      enregistrer(); afficher();
      app.querySelector(etat.phase === "indice" ? ".pi-dit" : ".fiche").scrollIntoView({ behavior: DEFILEMENT, block: "start" });
    });
    if (etat.lieu > 0) {
      const s = CARTE.dessiner(etat.ile);
      CARTE.montrerIndices(s, etat.ile, etat.ile.indices.slice(0, etat.lieu));
      fiche.append(el("details", { class: "voir-carte" }, el("summary", {}, "Voir la carte et mes indices"), listeIndices(etat.lieu), s));
    }
  }

  /* ---------- L'indice : traduire, puis tracer ---------- */
  function choixFigures(ind) {
    const cm = ind.r != null ? cmTexte(ind.r) : "";
    const juste = CARTE.figureNom(ind);
    if (ind.r != null) {
      const o = ind.centre, autre = t => CARTE.figureNom({ ...ind, type: t });
      const memeForme = ind.type === "cercle" ? `le cercle de centre ${o} et de diamètre ${cm}` : ind.type === "disque" ? `le disque de centre ${o} et de diamètre ${cm}` : `l'extérieur du disque de centre ${o} et de diamètre ${cm}`;
      return { juste, options: ["disque", "cercle", "exterieur"].map(autre).concat(memeForme),
        aide: { [memeForme]: `${kmTexte(ind.r)}, c'est la distance jusqu'au centre : c'est donc le rayon, pas le diamètre.`,
          [autre("cercle")]: "Le cercle, ce sont les points situés à <em>exactement</em> cette distance du centre.",
          [autre("disque")]: "Le disque, ce sont les points situés à cette distance du centre <em>ou moins</em>.",
          [autre("exterieur")]: "L'extérieur du disque, ce sont les points situés à <em>plus</em> de cette distance du centre." } };
    }
    const { pres: p, loin: q } = ind;
    const med = `la médiatrice de [${p}${q}]`, cp = CARTE.figureNom({ type: "cote", pres: p, loin: q }), cq = CARTE.figureNom({ type: "cote", pres: q, loin: p }).replace(`[${q}${p}]`, `[${p}${q}]`), cercle = `le cercle de diamètre [${p}${q}]`;
    return { juste, options: [med, cp, cq, cercle],
      aide: { [med]: `Les points de la médiatrice de [${p}${q}] sont à <em>égale</em> distance de ${p} et de ${q}.`, [cp]: `De ce côté de la médiatrice, on est plus près de ${p} que de ${q}.`, [cq]: `De ce côté de la médiatrice, on est plus près de ${q} que de ${p}.`,
        [cercle]: `Sur le cercle de diamètre [${p}${q}], seuls deux points sont à égale distance de ${p} et de ${q}.` } };
  }
  const kmTexte = r => ecrireNombre(r) + "\u00a0km", cmTexte = r => ecrireNombre(r) + "\u00a0cm";

  function phaseIndice(lieu, fiche) {
    const k = etat.lieu, ind = etat.ile.indices[k], dernier = k === LIEUX.length - 1;
    let premierCoup = true;
    bulle.dire(dernier ? "Le dernier indice du capitaine ! Après ça, il ne restera plus qu'à creuser." : k === 0 ? "Voilà un morceau de parchemin du capitaine. Lis bien : chaque mot compte." : "Un nouvel indice ! Ajoute-le à ta carte.");
    fiche.append(el("p", { class: "etape-fiche" }, dernier ? "Dernier indice" : `Indice ${k + 1} sur 7`, el("span", {}, "À traduire, puis à tracer")),
      html("p", { class: "message-capitaine" }, `« Mon trésor est ${CARTE.phrase(ind)}. »`));
    const zone = el("div");
    fiche.append(zone);
    const erreur = () => { etat.erreurs++; premierCoup = false; enregistrer(); };

    // 1. Traduire
    const { juste, options, aide } = choixFigures(ind);
    const retour = el("div", { class: "retour-eleve", "aria-live": "polite" });
    const boutons = melanger(options.slice()).map(o => el("button", { class: "btn traduction", type: "button", onclick: e => {
      if (o === juste) { bulle.dire("C'est ça ! Maintenant, trace-le sur la carte.", "joie"); tracer(); return; }
      erreur();
      e.currentTarget.disabled = true;
      retour.replaceChildren(html("div", { class: "message faux" }, `<strong class="titre">Pas cette figure.</strong> ${aide[o]}`));
    } }, cap(o)));
    zone.append(html("p", { class: "consigne" }, "Sur la carte, 1 cm représente 1 km. Quelle figure traduit cet indice ?"), el("div", { class: "traductions" }, ...boutons), retour);

    // 2. Tracer et planter un drapeau
    function tracer() {
      const c = etat.ile, avant = c.indices.slice(0, k), voulus = ind.type === "cercle" ? 2 : 1;
      const s = CARTE.dessiner(c, { etiquette: "Carte de l'île : trace l'indice et plante ton drapeau" });
      s.classList.add("construction", "geo-manipuler");
      CARTE.montrerIndices(s, c, avant);
      const droites = [], calqueDroites = svg("g", { "clip-path": s.cadre }), calqueDrapeaux = svg("g"), calqueReperes = svg("g");
      s.append(calqueDroites, calqueReperes);
      const depart = c.lieux[ind.centre || ind.pres];
      const compas = creerCompas(s, { aimants: Object.values(c.lieux), P: { x: CARTE.L - 70, y: CARTE.H - 40 }, r: 1.5 * CM, a: Math.PI });
      s.querySelector(".compas-traces").setAttribute("clip-path", s.cadre); // les tracés ne débordent pas de la carte
      s.append(calqueDrapeaux);
      compas.premierPlan();
      let drapeaux = [], montre = false, essais = 0, fini = false, mode = "drapeau", debutDroite = null;

      const reperes = () => { // points où la règle peut s'accrocher
        const pts = Object.values(c.lieux).slice(), a = compas.arcs;
        for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++)
          for (const P of intersectionCercles(a[i].c, a[i].r, a[j].c, a[j].r) || []) if (P && arcPassePar(a[i], P) && arcPassePar(a[j], P)) pts.push(P);
        return pts;
      };
      const dessinerReperes = () => {
        calqueReperes.replaceChildren();
        if (mode !== "droite") return;
        for (const P of reperes().slice(8)) calqueReperes.append(svg("circle", { cx: P.x, cy: P.y, r: 6, class: "repere" }));
        if (debutDroite) calqueReperes.append(svg("circle", { cx: debutDroite.x, cy: debutDroite.y, r: 6, class: "repere choisi" }));
      };
      compas.surArc(() => setTimeout(dessinerReperes));
      const dessinerDrapeaux = () => calqueDrapeaux.replaceChildren(...drapeaux.map(p => {
        const g = svg("g", { class: "drapeau", transform: `translate(${p.x},${p.y})` });
        g.innerHTML = `<path d="M0,0 V-30" stroke="#241a10" stroke-width="2.6" stroke-linecap="round"/><path d="M0,-30 L20,-24 L0,-16 Z" fill="#b3372a" stroke="#241a10" stroke-width="1.2" stroke-linejoin="round"/><circle r="3" fill="#241a10"/>`;
        return g;
      }));
      s.addEventListener("pointerdown", e => {
        if (fini || e.target.closest(".compas")) return;
        const p = positionClic(s, e);
        if (mode === "droite") {
          const proche = reperes().map(q => [dist(p, q), q]).sort((a, b) => a[0] - b[0])[0];
          const q = proche && proche[0] < 16 ? proche[1] : p;
          if (!debutDroite) { debutDroite = q; dessinerReperes(); note.textContent = "Clique sur un second point."; return; }
          if (dist(debutDroite, q) < 12) return;
          const l = dessinerTrait(calqueDroites, debutDroite, q, "droite", "geo-trace");
          droites.push({ a: debutDroite, b: q, l });
          choisirMode("drapeau");
          return;
        }
        const i = drapeaux.findIndex(q => dist(p, q) < 12);
        if (i >= 0) drapeaux.splice(i, 1); else { if (drapeaux.length >= voulus) drapeaux.shift(); drapeaux.push(p); }
        dessinerDrapeaux();
      });

      const note = el("p", { class: "aide-outils" });
      const bRegle = el("button", { class: "btn", type: "button", onclick: () => choisirMode(mode === "droite" ? "drapeau" : "droite") }, "Tracer une droite");
      function choisirMode(m) {
        mode = m; debutDroite = null;
        bRegle.classList.toggle("actif", m === "droite"); bRegle.setAttribute("aria-pressed", String(m === "droite"));
        note.textContent = m === "droite" ? "Règle : clique sur deux points. Elle s'accroche aux lieux et aux points où les arcs se coupent." : "Compas : glisse la pointe pour le déplacer, la mine pour l'écartement, ↻ pour tracer. Clique sur la carte pour planter un drapeau.";
        dessinerReperes();
      }
      const outils = el("div", { class: "outils-carte" }, bRegle,
        el("button", { class: "btn", type: "button", onclick: () => { compas.effacerDernier(); dessinerReperes(); } }, "Effacer le dernier arc"),
        el("button", { class: "btn", type: "button", onclick: () => { compas.effacerTout(); droites.splice(0).forEach(d => d.l.remove()); dessinerReperes(); } }, "Tout effacer"));
      choisirMode("drapeau");

      const consigne = dernier ? "Trace ce dernier indice, puis plante ton drapeau là où il faut creuser."
        : voulus === 2 ? "Trace cette figure. Deux points vérifient tous les indices : plante un drapeau sur chacun."
        : ind.type === "mediatrice" ? "Construis cette droite au compas et à la règle, puis plante ton drapeau dessus, à un endroit qui vérifie aussi les indices précédents."
        : k === 0 ? "Trace la limite de la zone au compas, puis plante ton drapeau à un endroit possible."
        : "Trace la limite de la zone, puis plante ton drapeau à un endroit qui vérifie tous les indices.";
      const reponse = el("div", { class: "retour-eleve", "aria-live": "polite" });
      const dire = (classe, titre, texte) => reponse.replaceChildren(html("div", { class: "message " + classe }, `${titre ? `<strong class="titre">${titre}</strong> ` : ""}${texte}`));
      const actions = el("div", { class: "actions" });
      const aideBtn = el("button", { class: "btn", type: "button", onclick: () => { etat.pouces++; premierCoup = false; enregistrer(); montrerFigure(); dire("correction", "Coup de pouce :", `En rouge, la limite de l'indice : ${CARTE.figureNom(ind)}.` + (voulus === 1 ? " Place maintenant ton drapeau." : " Place maintenant tes drapeaux.")); } }, "Montre-moi la figure");
      actions.append(el("button", { class: "btn principal", type: "button", onclick: valider }, dernier ? "Creuser ici" : "Valider"), aideBtn);
      function montrerFigure() { montre = true; CARTE.montrerIndices(s, c, c.indices.slice(0, k + 1)); aideBtn.remove(); }

      zone.replaceChildren(html("p", { class: "consigne" }, `<strong>${cap(juste)}.</strong> ${consigne}`),
        el("div", { class: "figure carte-jeu" }, s), note, outils, actions, reponse,
        k > 0 ? el("details", { class: "voir-carte", open: "" }, el("summary", {}, "Mes indices précédents"), listeIndices(k)) : el("p", { class: "lien-feuille" }, el("a", { href: "feuille-de-route.html", target: "_blank", rel: "noopener" }, "Imprimer cette carte pour la compléter sur papier")));
      zone.scrollIntoView({ behavior: DEFILEMENT, block: "start" });

      function traceFaite() {
        if (montre || ind.type === "cote") return true;
        if (ind.r != null) return compas.arcs.some(a => dist(a.c, c.lieux[ind.centre]) < 6 && Math.abs(a.r - ind.r * CM) < 0.12 * CM);
        const A = c.lieux[ind.pres], B = c.lieux[ind.loin], I = V.milieu(A, B), u = V.unitaire(V.moins(B, A));
        return droites.some(d => { const w = V.unitaire(V.moins(d.b, d.a)), n = V.normal(w); return Math.abs(w.x * u.x + w.y * u.y) < 0.05 && Math.abs((I.x - d.a.x) * n.x + (I.y - d.a.y) * n.y) < 0.12 * CM; });
      }
      function pourquoi(i, p) {
        if (i.r != null) return `Ton drapeau est à environ ${kmTexte(arrondi(CARTE.km(p, c.lieux[i.centre]), 1))} de ${i.centre} : il doit être ${CARTE.phrase(i)}.`;
        const a = kmTexte(arrondi(CARTE.km(p, c.lieux[i.pres]), 1)), b = kmTexte(arrondi(CARTE.km(p, c.lieux[i.loin]), 1));
        return `Ton drapeau est à environ ${a} de ${i.pres} et ${b} de ${i.loin} : il doit être ${CARTE.phrase(i)}.`;
      }
      function rate(texte) {
        essais++; erreur();
        bulle.dire(choisir(["Hum… vérifie encore.", "Aïe, pas ici !", "Relis bien tous les indices."]), "doute");
        if (essais >= 2 && !montre) { montrerFigure(); texte += ` Regarde la carte : en rouge, ${juste}.`; }
        dire("faux", "Pas ici.", texte);
      }
      function valider() {
        if (fini) return;
        if (drapeaux.length < voulus) return dire("incomplet", "", voulus === 2 ? "Plante deux drapeaux : clique sur les deux points de la carte." : "Clique sur la carte pour planter ton drapeau.");
        for (const p of drapeaux) if (!CARTE.surIle(c, p)) return dire("incomplet", "", "Ton drapeau est dans la mer ! Plante-le sur l'île.");
        const connus = c.indices.slice(0, k + 1);
        for (const p of drapeaux) {
          // d'abord l'indice du jour, puis les précédents
          const viole = [ind, ...avant].find(i => !CARTE.convient(c, i, p));
          if (viole) return rate(pourquoi(viole, p) + (viole !== ind ? " C'était un indice précédent." : ""));
        }
        if (k < 5) {
          const limite = connus.find(i => !CARTE.estLigne(i) && CARTE.ecart(c, i, drapeaux[0]) < 0.1);
          if (limite) return dire("incomplet", "", "Ton drapeau est presque sur la limite d'une zone : éloigne-le un peu pour être sûr de toi.");
        }
        if (voulus === 2 && dist(...drapeaux) < 1.5 * CM) return dire("incomplet", "", "Tes deux drapeaux sont au même endroit : cherche l'autre point d'intersection.");
        if (!traceFaite()) return dire("incomplet", "Bien placé !", ind.type === "mediatrice" ? `Prouve-le : construis la médiatrice de [${ind.pres}${ind.loin}] au compas, puis utilise « Tracer une droite ».` : `Prouve-le : trace au compas un arc de centre ${ind.centre} et de rayon ${cmTexte(ind.r)}.`);
        reussir();
      }
      function reussir() {
        fini = true;
        etat.notions.push({ lieu: k, act: "indice", nom: `Indice « ${ind.type === "cote" ? "plus près de" : ind.type === "mediatrice" ? "à égale distance de" : ind.type === "cercle" ? "à exactement" : ind.type === "disque" ? "à moins de" : "à plus de"} » : ${juste}`, lien: k === 6 ? "tresor" : ind.type === "mediatrice" ? "mediatrice-compas" : "traduire", ok: premierCoup });
        montrerFigure();
        compas.effacerTout(); compas.cacher(); droites.forEach(d => d.l.remove()); calqueReperes.replaceChildren();
        outils.remove(); note.remove();
        if (dernier) { etat.phase = "fini"; etat.fin = Date.now(); } else { etat.lieu++; etat.phase = "epreuve"; etat.faites = 0; }
        enregistrer();
        const bilanZone = ind.type === "cercle" ? "Le cercle et la médiatrice se coupent en deux points : il ne reste que deux endroits possibles." : ind.type === "mediatrice" ? "Le trésor est sur cette droite, dans la zone claire." : dernier ? "Des deux points possibles, un seul vérifie le dernier indice." : "La zone sombre est éliminée : le trésor est dans la zone claire.";
        dire("juste", dernier ? "Toc ! Ta pelle a touché du bois." : choisir(BRAVO), bilanZone);
        bulle.dire(dernier ? "Un coffre ! On l'a trouvé !" : choisir(REPLIQUES.juste), "joie");
        const suite = el("button", { class: "btn principal", type: "button", onclick: () => { afficher(); versHaut(); } }, dernier ? "Ouvrir le coffre" : `En route vers ${LIEUX[k + 1].vers}`);
        actions.replaceChildren(suite);
        suite.focus({ preventScroll: true });
      }
      if (window.ILE) window.ILE.trace = { compas, droites, planter: (...p) => { drapeaux = p; dessinerDrapeaux(); }, valider, s, ind, depart }; // pour les tests
    }
  }

  /* ---------- Une épreuve ----------
     Un essai, puis un deuxième avec l'aide ; ensuite la correction et une nouvelle épreuve du même type. */
  function poserEpreuve(zone, id, quandReussi) {
    let sansFaute = true;
    lancer();
    function lancer() {
      const q = activite(id).generer({ tentees: 0, reussies: 0, serie: 0 });
      if (window.ILE) window.ILE.q = q; // pour les tests
      let essais = 0, finie = false, choisi = null, aide = false, boutonsChoix = [];
      zone.replaceChildren();
      zone.append(html("p", { class: "consigne" }, q.consigne || ""));
      if (q.figure) zone.append(el("div", { class: "figure" }, ...[].concat(q.figure)));
      const ligne = el("div", { class: "ligne" + (q.classeLigne ? " " + q.classeLigne : "") });
      const saisie = construireLigne(ligne, q.ligne || "", q.listes);
      if (q.ligne) zone.append(ligne);
      if (q.apresLigne) zone.append(el("div", { class: "apres-ligne" }, ...[].concat(q.apresLigne)));
      const actions = el("div", { class: "actions" }), retour = el("div", { class: "retour-eleve", "aria-live": "polite" });
      zone.append(actions, retour);
      zone.onkeydown = e => { if (e.key === "Enter" && e.target.tagName !== "BUTTON" && !finie) { e.preventDefault(); valider(); } };
      const message = (classe, titre, ...textes) => retour.replaceChildren(html("div", { class: "message " + classe }, (titre ? `<strong class="titre">${titre}</strong> ` : "") + textes.filter(Boolean).join(" ")));

      function boutons() {
        const liste = [];
        if (q.choix) {
          const long = q.choix.some(c => typeof c === "string" && c.replace(/<[^>]+>/g, "").length > 5);
          q.choix.forEach((c, i) => {
            const texte = typeof c === "string";
            const b = el("button", { class: "btn " + (texte ? "btn-choix" + (long ? " long" : "") : "btn-figure"), type: "button", "aria-label": texte ? c.replace(/<[^>]+>/g, "") : "Figure " + (i + 1),
              onclick: () => { choisi = texte ? c : i; if (saisie.choix && texte) { saisie.choix.innerHTML = c; saisie.choix.dataset.valeur = c; } valider(); } }, texte ? "" : c.cloneNode(true));
            if (texte) b.innerHTML = c;
            liste.push(b);
          });
          boutonsChoix = liste.slice();
        } else liste.push(el("button", { class: "btn principal", type: "button", onclick: valider }, "Valider"));
        if (!aide && essais === 0) liste.push(el("button", { class: "btn", type: "button", onclick: () => { aide = true; sansFaute = false; etat.pouces++; enregistrer(); message("correction", "Coup de pouce :", q.indice); boutons(); } }, "Demander à Pi"));
        liste.push(el("button", { class: "btn discret", type: "button", onclick: () => { if (!finie) { etat.erreurs++; enregistrer(); correction(); } } }, "Je ne sais pas"));
        actions.replaceChildren(...liste);
      }
      function valider() {
        const r = q.verifier(saisie.lire(), choisi);
        if (r.etat === "incomplet") return message("incomplet", "", r.message);
        essais++;
        if (r.etat === "juste") {
          finie = true;
          for (const c of saisie.cases) c.disabled = true;
          q.bloquer?.();
          message("juste", choisir(BRAVO), r.message);
          bulle.dire(choisir(REPLIQUES.juste), "joie");
          const ok = sansFaute;
          const suite = el("button", { class: "btn principal", type: "button", onclick: () => quandReussi(ok) }, "Continuer");
          actions.replaceChildren(suite);
          suite.focus({ preventScroll: true });
          return;
        }
        etat.erreurs++; sansFaute = false; enregistrer();
        if (essais > 1) return correction();
        if (q.solutions) saisie.marquer(q.solutions);
        message("faux", "Pas tout à fait…", r.message, q.indice);
        bulle.dire(choisir(REPLIQUES.faux), "doute");
        boutons();
        (saisie.cases.find(c => c.value === "") || saisie.cases[0])?.focus({ preventScroll: true });
      }
      function correction() {
        finie = true; sansFaute = false;
        message("correction", "Correction :", q.correction);
        bulle.dire(REPLIQUES.correction);
        q.surCorrection?.();
        montrerSolution(q, saisie, boutonsChoix, actions);
        for (const c of saisie.cases) c.disabled = true;
        q.bloquer?.();
        actions.replaceChildren(el("button", { class: "btn principal", type: "button", onclick: lancer }, "Une autre épreuve du même type"));
      }
      boutons();
    }
  }

  /* ---------- Le trésor et le bilan ---------- */
  function bilan() {
    HASARD("");
    const duree = Math.round((etat.fin - etat.debut) / 1000), aRevoir = etat.notions.filter(n => !n.ok).length;
    const etoiles = etat.erreurs <= 3 && etat.pouces <= 2 ? 3 : etat.erreurs <= 9 ? 2 : 1;
    const s = CARTE.dessiner(etat.ile, { etiquette: "La carte complète, avec le trésor" }), X = etat.ile.tresor;
    CARTE.montrerIndices(s, etat.ile, etat.ile.indices);
    s.append(svg("path", { d: `M${X.x - 9},${X.y - 9} l18,18 m0,-18 l-18,18`, class: "croix-tresor" }));
    bulle = pi();
    bulle.dire("Le trésor du capitaine ! Tu vois, il suffisait de savoir tourner en rond.", "joie");
    app.append(
      el("section", { class: "tableau pas-imprime" }, DECORS.scene(8, "Le coffre ouvert, rempli de pièces d'or"), el("h2", {}, "Le trésor")),
      bulle.noeud,
      el("section", { class: "parchemin fiche bilan-ile" },
        html("h2", {}, "Tu as trouvé le trésor !"),
        el("p", { class: "etoiles", "aria-label": `${pluriel(etoiles, "étoile")} sur 3` }, "★".repeat(etoiles) + "☆".repeat(3 - etoiles)),
        html("p", { class: "resume" }, `En ${Math.floor(duree / 60)} min ${String(duree % 60).padStart(2, "0")} s, avec ${etat.erreurs ? pluriel(etat.erreurs, "erreur") : "aucune erreur"} et ${etat.pouces ? `${etat.pouces} coup${etat.pouces > 1 ? "s" : ""} de pouce` : "aucun coup de pouce"}${etat.code ? `, partie ${etat.code}` : ""}. Le ${new Date(etat.fin).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}.`),
        el("div", { class: "figure" }, s), listeIndices(7),
        html("h3", {}, "Ton bilan, lieu par lieu"),
        html("p", {}, aRevoir ? "Pour les notions à revoir, le bouton ouvre la bonne activité de l'exerciseur." : "Tout est réussi du premier coup : tu maîtrises les cercles et les disques !"),
        el("ul", { class: "bilan-liste" }, ...etat.notions.map(n => el("li", { class: n.ok ? "ok" : "ko" },
          el("span", { class: "marque", "aria-hidden": "true" }, n.ok ? "✓" : "✗"),
          el("span", { class: "comp" }, n.nom || activite(n.act).titre, el("small", {}, `${LIEUX[n.lieu].nom}, feuille ${LIEUX[n.lieu].feuille}`)),
          n.ok ? el("span", { class: "ok-texte" }, "Du premier coup") : el("a", { class: "btn petit", href: n.lien ? EXO + "#" + n.lien : lienExo(n.act), target: "_blank", rel: "noopener" }, "S'entraîner")))),
        el("div", { class: "actions pas-imprime" },
          el("button", { class: "btn principal", type: "button", onclick: () => { try { localStorage.removeItem(CLE); } catch (e) { /* rien */ } etat = null; afficher(); versHaut(); } }, "Nouvelle partie"),
          el("button", { class: "btn", type: "button", onclick: () => window.print() }, "Imprimer mon bilan"),
          el("a", { class: "btn", href: "../../../niveau.html?n=6e#ch7" }, "Retour au chapitre"))));
  }

  /* ---------- Démarrage ---------- */
  window.ILE = { etat: () => etat, LIEUX, activite, rendre: afficher, nouvellePartie, charger: e => { etat = e; afficher(); } }; // pour les tests
  const sauve = charger();
  etat = sauve && sauve.phase === "fini" ? sauve : null;
  afficher();
  ajouterCalculatrice();
  piedDePage();
})();
