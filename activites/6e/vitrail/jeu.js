/* =====================================================================
   LE VITRAIL BRISÉ — jeu bilan du chapitre 9 (triangles)

   Huit étapes, une par feuille d'exercices. Chaque épreuve réussie pose un
   groupe de verres sur la rosace ; l'élève choisit sa couleur. À la fin, il
   imprime son vitrail.
   Épreuves : epreuves.js, et des activités de l'exerciseur triangles-6e.
   ===================================================================== */
(() => {
  const CLE = "maths-leclerc:activites/6e/vitrail";
  const EXO = "../../../exerciseurs/triangles-6e/";
  const VERSION = 1;
  const DEFILEMENT = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  const html = (tag, attrs, contenu) => { const e = el(tag, attrs); e.innerHTML = contenu; return e; };
  const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? "s" : ""}`;
  const activite = id => EPREUVES_VITRAIL.find(a => a.id === id) || ACTIVITES.find(a => a.id === id);
  const lienExo = id => EXO + "#" + (EPREUVES_VITRAIL.find(a => a.id === id)?.lien || id);

  const DERNIER = ETAPES.length - 1;
  const listeEpreuves = i => etat.courte ? [ETAPES[i].epreuves[i === DERNIER ? 1 : 0]] : ETAPES[i].epreuves;
  const REPLIQUES = {
    juste: ["Quelle belle coupe !", "Elle s'ajuste parfaitement.", "Du travail de maître.", "Regarde comme la lumière passe !"],
    faux: ["Reprends tes mesures avant de couper.", "Le verre ne pardonne pas : vérifie encore.", "Relis le plan, sans te presser."],
    correction: "Même les maîtres cassent du verre. Lis la correction, puis on taille une nouvelle pièce."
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
    etat = { version: VERSION, code, courte, grand, debut: Date.now(), fin: null, etape: 0, faites: 0, verres: {}, couleur: 0, notions: [], erreurs: 0, pouces: 0, fini: false };
    enregistrer();
  }
  /* Les verres d'une épreuve : un groupe, ou les deux de l'étape en version courte */
  const groupes = (i, faites) => etat.courte ? [i + ".0", i + ".1"] : [i + "." + faites];
  const poser = (g, c) => { g.forEach((x, k) => { etat.verres[x] = (c + k) % VERRES.length; }); etat.couleur = c; enregistrer(); };

  /* ---------- Affichage général ---------- */
  const app = document.getElementById("jeu");
  const versHaut = () => window.scrollTo(0, 0);
  function afficher() {
    clearInterval(chrono);
    app.replaceChildren();
    document.body.classList.toggle("grand-ecran", !!etat?.grand);
    if (!etat) return accueil();
    if (etat.fini) return bilan();
    partie();
  }

  function accueil() {
    hasard("");
    const sauvegarde = charger(), enCours = sauvegarde && !sauvegarde.fini;
    const code = el("input", { class: "case large", id: "code", autocomplete: "off", maxlength: "12" });
    const courte = el("select", { id: "duree" }, el("option", { value: "" }, "Complète : 16 épreuves"), el("option", { value: "1" }, "Courte : 8 épreuves"));
    const grand = el("input", { type: "checkbox", id: "grand" });
    app.append(el("section", { class: "affiche" }, ATELIER.scene(8, { "0.0": 0, "0.1": 2, "3.0": 1, "5.1": 3 }, null, "La rosace brisée du château, dans l'atelier du verrier"),
      el("div", { class: "carte-jeu accueil-vitrail" },
        html("h2", {}, "La tempête a brisé la grande rosace du château"),
        html("p", {}, "Il ne reste que quelques verres. Maître Anselme cherche un apprenti pour la refaire : il faudra <strong>lire des plans, construire des triangles, calculer des angles</strong> et trouver le centre d'un cercle."),
        html("p", {}, "Chaque épreuve réussie remet des verres en place, et c'est toi qui choisis leur couleur. À la fin, tu pourras imprimer ton vitrail."),
        html("p", { class: "materiel" }, "Prends un brouillon ou le carnet de l'apprenti. Le compas et le rapporteur sont à l'écran."),
        enCours ? el("div", { class: "reprendre" }, html("p", {}, `Une partie est en cours sur cet appareil : <strong>${ETAPES[sauvegarde.etape].nom.toLowerCase()}</strong> (étape ${sauvegarde.etape + 1} sur 8).`),
          el("button", { class: "btn principal", type: "button", onclick: () => { etat = sauvegarde; afficher(); versHaut(); } }, "Reprendre la partie")) : null,
        el("div", { class: "actions" },
          el("button", { class: "btn gros " + (enCours ? "" : "principal"), type: "button", onclick: () => {
            if (enCours && !confirm("Commencer une nouvelle partie ? La partie en cours sera effacée.")) return;
            nouvellePartie({ code: code.value.trim().toUpperCase(), courte: !!courte.value, grand: grand.checked });
            afficher(); versHaut();
          } }, enCours ? "Nouvelle partie" : "Entrer dans l'atelier"),
          el("a", { class: "btn", href: "carnet.html", target: "_blank", rel: "noopener" }, "Imprimer le carnet")),
        el("details", { class: "options" }, el("summary", {}, "Options pour jouer en classe"),
          el("div", { class: "option" }, el("label", { for: "code" }, "Code de partie"), code, html("small", {}, "Facultatif. Avec le même code, tous les groupes ont les mêmes épreuves.")),
          el("div", { class: "option" }, el("label", { for: "duree" }, "Durée"), courte),
          el("div", { class: "option" }, el("label", { for: "grand" }, grand, " Grand affichage, pour projeter au tableau"))))));
  }

  function barre() {
    const temps = el("strong", {});
    const maj = () => { const t = Math.floor((Date.now() - etat.debut) / 1000); temps.textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`; };
    maj(); chrono = setInterval(maj, 1000);
    return el("div", { class: "barre-atelier" },
      el("span", {}, "Temps ", temps), el("span", {}, "Erreurs ", compteurs.erreurs = el("strong", {}, String(etat.erreurs))),
      el("span", {}, "Coups de pouce ", compteurs.pouces = el("strong", {}, String(etat.pouces))),
      etat.code ? el("span", {}, "Code ", el("strong", {}, etat.code)) : null,
      el("button", { class: "quitter", type: "button", onclick: () => { if (confirm("Quitter l'atelier ? Ta partie reste enregistrée sur cet appareil.")) { etat = null; afficher(); versHaut(); } } }, "Quitter"));
  }
  const chemin = () => el("ol", { class: "chemin", "aria-label": `Étape ${etat.etape + 1} sur 8` }, ...ETAPES.map((m, i) =>
    el("li", { class: i < etat.etape ? "fait" : i === etat.etape ? "ici" : "" }, el("span", { class: "num" }, String(i + 1)), el("span", { class: "nom-etape" }, m.nom))));
  function parole() {
    const texte = el("p", { "aria-live": "polite" });
    return { noeud: el("div", { class: "maitre-dit" }, ATELIER.portrait(), el("div", {}, el("strong", {}, "Maître Anselme"), texte)), dire: t => { texte.textContent = t; } };
  }

  function partie() {
    const m = ETAPES[etat.etape], liste = listeEpreuves(etat.etape);
    hasard(etat.code ? `${etat.code}|${etat.etape}|${etat.faites}` : "");
    const id = choisir(liste[etat.faites]), a = activite(id), vises = groupes(etat.etape, etat.faites);
    bulle = parole();
    bulle.dire(etat.faites ? "Encore une pièce, et cette étape est finie !" : m.intro);
    const zone = el("div"), fiche = el("section", { class: "carte-jeu fiche" },
      el("p", { class: "etape-fiche" }, liste.length > 1 ? `Épreuve ${etat.faites + 1} sur ${liste.length}` : "Épreuve", el("span", {}, a.titre)), zone);
    const scene = ATELIER.scene(etat.etape, etat.verres, vises[0], `${m.nom} : ${Object.keys(etat.verres).length} groupes de verres posés sur 16`);
    app.append(barre(), chemin(), el("section", { class: "affiche" }, el("div", { class: "scene" }, scene, el("h2", {}, m.nom)), bulle.noeud, fiche));
    const reussi = ok => {
      etat.notions.push({ etape: etat.etape, act: id, ok });
      poser(vises, (etat.couleur + 1) % VERRES.length);
      const changement = ++etat.faites >= liste.length;
      if (changement) { if (etat.etape === DERNIER) { etat.fini = true; etat.fin = Date.now(); } else { etat.etape++; etat.faites = 0; } }
      enregistrer();
      const apres = () => { afficher(); if (changement) versHaut(); else app.querySelector(".maitre-dit").scrollIntoView({ behavior: DEFILEMENT, block: "start" }); };
      return { apres, noeud: choixCouleur(vises), texte: etat.fini ? "Dévoiler la rosace" : changement ? `Étape ${etat.etape + 1} : ${ETAPES[etat.etape].nom.toLowerCase()}` : "Épreuve suivante" };
    };
    if (a.serie) poserSerie(zone, a, reussi); else poserEpreuve(zone, a, reussi);
  }

  /* Les nouveaux verres sur la rosace, et le choix de leur couleur */
  function choixCouleur(g) {
    const vue = el("div", { class: "vue-rosace" }), pastilles = el("div", { class: "couleurs", role: "group", "aria-label": "Couleur des verres" });
    const maj = () => {
      vue.replaceChildren(ROSACE.svg(etat.verres));
      [...pastilles.children].forEach((b, c) => b.setAttribute("aria-pressed", String(c === etat.verres[g[0]])));
    };
    VERRES.forEach(([nom, teinte], c) => pastilles.append(el("button", { type: "button", class: "couleur", style: `background:${teinte}`, "aria-label": nom, title: nom, onclick: () => { poser(g, c); maj(); } })));
    maj();
    return el("div", { class: "pose-verre" }, vue, el("div", {}, html("p", {}, "<strong>Tes verres sont posés !</strong> Choisis leur couleur."), pastilles));
  }

  /* ---------- Une épreuve ----------
     Un essai, puis un deuxième avec l'aide ; ensuite la correction et une nouvelle épreuve du même type. */
  function poserEpreuve(zone, a, quandReussi) {
    let sansFaute = true;
    lancer();
    function lancer() {
      const q = a.generer();
      if (window.VITRAIL) window.VITRAIL.q = q; // pour les tests
      let essais = 0, finie = false, choisi = null, aide = false, boutonsChoix = [];
      zone.replaceChildren(html("p", { class: "consigne" }, q.consigne || ""));
      if (q.figure) zone.append(el("div", { class: "figure" }, ...[].concat(q.figure)));
      const ligne = el("div", { class: "ligne" + (q.classeLigne ? " " + q.classeLigne : "") });
      const saisie = construireLigne(ligne, q.ligne || "", q.listes);
      if (q.ligne) zone.append(ligne);
      if (q.apresLigne) zone.append(el("div", { class: "apres-ligne " + (q.classePlus || "") }, ...[].concat(q.apresLigne)));
      const actions = el("div", { class: "actions" }), retour = el("div", { class: "retour-eleve", "aria-live": "polite" });
      zone.append(actions, retour);
      // « Montre-moi », dans une construction guidée, compte comme un coup de pouce
      zone.onclick = e => { if (!finie && e.target.textContent === "Montre-moi") { sansFaute = false; etat.pouces++; enregistrer(); } };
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
        if (!aide && essais === 0) liste.push(el("button", { class: "btn", type: "button", onclick: () => { aide = true; sansFaute = false; etat.pouces++; enregistrer(); message("correction", "Coup de pouce :", q.indice); boutons(); } }, "Un coup de pouce"));
        liste.push(el("button", { class: "btn discret", type: "button", onclick: () => { if (!finie) { etat.erreurs++; enregistrer(); correction(); } } }, "Je ne sais pas"));
        actions.replaceChildren(...liste);
      }
      function figer() { finie = true; for (const c of saisie.cases) c.disabled = true; q.bloquer?.(); }
      function valider() {
        if (finie) return;
        const r = q.verifier(saisie.lire(), choisi);
        if (r.etat === "incomplet") return message("incomplet", "", r.message);
        essais++;
        if (r.etat === "juste") {
          figer();
          const s = quandReussi(sansFaute);
          message("juste", choisir(BRAVO), r.message);
          retour.append(s.noeud);
          bulle.dire(choisir(REPLIQUES.juste));
          const suite = el("button", { class: "btn principal", type: "button", onclick: s.apres }, s.texte);
          actions.replaceChildren(suite);
          suite.focus({ preventScroll: true });
          return;
        }
        etat.erreurs++; sansFaute = false; enregistrer();
        if (essais > 1) return correction();
        if (q.solutions) saisie.marquer(q.solutions);
        message("faux", "Pas tout à fait…", r.message, q.indice);
        const essai = q.essai?.(saisie.lire());
        if (essai) retour.append(essai);
        bulle.dire(choisir(REPLIQUES.faux));
        boutons();
      }
      function correction() {
        sansFaute = false;
        message("correction", "Correction :", q.correction);
        bulle.dire(REPLIQUES.correction);
        q.surCorrection?.();
        montrerSolution(q, saisie, boutonsChoix, actions);
        figer();
        actions.replaceChildren(el("button", { class: "btn principal", type: "button", onclick: lancer }, "Recommencer avec d'autres nombres"));
      }
      boutons();
    }
  }

  /* ---------- Une série de cartes à juger (le tri des verres, les commandes) ---------- */
  function poserSerie(zone, a, quandReussi) {
    const cartes = a.serie();
    let i = 0, ratees = 0;
    const points = cartes.map(() => el("li", {})), poste = el("div", { class: "poste" });
    zone.append(html("p", { class: "consigne" }, a.consigne), el("ol", { class: "file-cartes", "aria-label": "Cartes jugées" }, ...points), poste);
    if (window.VITRAIL) window.VITRAIL.cartes = cartes; // pour les tests
    suivante();
    function suivante() {
      const c = cartes[i], retour = el("div", { class: "retour-eleve", "aria-live": "polite" }), actions = el("div", { class: "actions" }), question = el("p", { class: "question-carte" });
      let faute = false;
      points[i].className = "ici";
      const dire = (classe, titre, texte) => retour.replaceChildren(html("div", { class: "message " + classe }, `<strong class="titre">${titre}</strong> ${texte}`));
      const manque = () => { if (!faute) { faute = true; ratees++; } etat.erreurs++; enregistrer(); };
      const demander = (choix, repondre) => actions.replaceChildren(...choix.map(x => { const b = html("button", { class: "btn btn-choix long", type: "button" }, x); b.addEventListener("click", () => repondre(x, b)); return b; }));
      const conclure = titre => {
        points[i].className = faute ? "ko" : "ok";
        question.textContent = "";
        dire(faute ? "correction" : "juste", titre, c.correction);
        i++;
        const derniere = i === cartes.length;
        let s = null;
        if (derniere) {
          s = quandReussi(ratees <= 1);
          retour.append(html("p", {}, `Sans erreur : <strong>${cartes.length - ratees} sur ${cartes.length}</strong>.`), s.noeud);
          bulle.dire(ratees <= 1 ? choisir(REPLIQUES.juste) : "C'est fait. Garde bien les définitions en tête, elles resserviront.");
        }
        const b = el("button", { class: "btn principal", type: "button", onclick: derniere ? s.apres : suivante }, derniere ? s.texte : "Suivante");
        actions.replaceChildren(b); b.focus({ preventScroll: true });
      };
      poste.replaceChildren(el("div", { class: "figure" }, c.noeud), question, actions, retour);
      demander(c.choix, x => {
        if (x !== c.juste) { manque(); return conclure(`C'était « ${c.juste} ».`); }
        if (!c.puis) return conclure("Oui !");
        dire("juste", "Bien jugé !", "");
        question.textContent = c.puis.question;
        demander(c.puis.choix, (y, b) => {
          if (y === c.puis.juste) return conclure("C'est la bonne raison.");
          manque(); b.disabled = true;
          dire("faux", "Pas celle-là.", "Cette phrase est fausse. Pense à la somme des angles d'un triangle : 180°.");
        });
      });
    }
  }

  /* ---------- Le bilan ---------- */
  function bilan() {
    hasard("");
    const duree = Math.round((etat.fin - etat.debut) / 1000), aRevoir = etat.notions.filter(n => !n.ok).length;
    const etoiles = etat.erreurs <= 3 && etat.pouces <= 2 ? 3 : etat.erreurs <= 9 ? 2 : 1;
    const signature = el("input", { class: "case large", id: "signature", maxlength: "30", autocomplete: "off" }), signe = el("p", { class: "signe" });
    signature.addEventListener("input", () => { signe.textContent = signature.value; });
    bulle = parole();
    bulle.dire("Regarde la lumière… Cette rosace est la tienne. Tu n'es plus apprenti !");
    app.append(el("section", { class: "affiche" }, el("div", { class: "scene pas-imprime" }, ATELIER.scene(9, etat.verres, null, "La rosace terminée, dans l'atelier"), el("h2", {}, "La rosace est terminée")), bulle.noeud,
      el("section", { class: "carte-jeu bilan-vitrail" },
        el("div", { class: "oeuvre" }, ROSACE.svg(etat.verres), signe),
        el("div", { class: "resultat" },
          el("p", { class: "etoiles", "aria-label": `${pluriel(etoiles, "étoile")} sur 3` }, "★".repeat(etoiles) + "☆".repeat(3 - etoiles)),
          html("p", {}, `Vitrail réalisé en ${Math.floor(duree / 60)} min ${String(duree % 60).padStart(2, "0")} s, avec ${etat.erreurs ? pluriel(etat.erreurs, "erreur") : "aucune erreur"} et ${etat.pouces ? `${etat.pouces} coup${etat.pouces > 1 ? "s" : ""} de pouce` : "aucun coup de pouce"}${etat.code ? `, partie <span class="code-partie"></span>` : ""}. Le ${new Date(etat.fin).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}.`),
          el("div", { class: "option pas-imprime" }, el("label", { for: "signature" }, "Signe ton vitrail"), signature),
          el("div", { class: "actions pas-imprime" },
            el("button", { class: "btn principal", type: "button", onclick: () => window.print() }, "Imprimer mon vitrail"),
            el("button", { class: "btn", type: "button", onclick: () => { if (!confirm("Commencer une nouvelle partie ? Ce vitrail sera effacé.")) return; try { localStorage.removeItem(CLE); } catch (e) { /* rien */ } etat = null; afficher(); versHaut(); } }, "Nouvelle partie"),
            el("a", { class: "btn", href: "../../../niveau.html?n=6e#ch9" }, "Retour au chapitre"))),
        el("div", { class: "detail-bilan" }, html("h3", {}, "Ton bilan, étape par étape"),
          html("p", {}, aRevoir ? "Pour les notions à revoir, le bouton ouvre la bonne activité de l'exerciseur." : "Tout est réussi du premier coup : tu connais les triangles sur le bout des doigts !"),
          el("ul", { class: "bilan-liste" }, ...etat.notions.map(n => el("li", { class: n.ok ? "ok" : "ko" },
            el("span", { class: "marque", "aria-hidden": "true" }, n.ok ? "✓" : "✗"),
            el("span", { class: "comp" }, activite(n.act).titre, el("small", {}, `${ETAPES[n.etape].nom}, feuille ${n.etape + 1}`)),
            n.ok ? el("span", { class: "ok-texte" }, "Réussi") : el("a", { class: "btn petit", href: lienExo(n.act), target: "_blank", rel: "noopener" }, "S'entraîner"))))))));
    const c = app.querySelector(".code-partie"); if (c) c.textContent = etat.code;
  }

  /* ---------- Démarrage ---------- */
  window.VITRAIL = { etat: () => etat, ETAPES, activite, rendre: afficher, nouvellePartie }; // pour les tests
  const sauve = charger();
  etat = sauve?.fini ? sauve : null;
  afficher();
  piedDePage();
})();
