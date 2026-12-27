/* =====================================================================
   LE FOOD TRUCK — jeu bilan du chapitre 8 (opérations sur les décimaux)

   Une journée de festival en huit moments, un par feuille d'exercices.
   Les achats et les ventes calculés par l'élève s'écrivent au livre de
   caisse ; chaque épreuve réussie du premier coup rapporte un pourboire.
   La dernière question (le bénéfice) porte sur le vrai livre de la partie.
   Épreuves : epreuves.js, et quatre activités de l'exerciseur operations-6e.
   ===================================================================== */
(() => {
  const CLE = "maths-leclerc:activites/6e/food-truck";
  const EXO = "../../../exerciseurs/operations-6e/";
  const VERSION = 1, FOND = 150, POURBOIRE = 2;
  const DEFILEMENT = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  const html = (tag, attrs, contenu) => { const e = el(tag, attrs); e.innerHTML = contenu; return e; };
  const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? "s" : ""}`;
  const activite = id => EPREUVES_CAMION.find(a => a.id === id) || ACTIVITES.find(a => a.id === id);
  const lienExo = id => EXO + "#" + (EPREUVES_CAMION.find(a => a.id === id)?.lien || id);

  const DERNIER = MOMENTS.length - 1;
  const listeEpreuves = i => etat.courte ? [MOMENTS[i].epreuves[i === DERNIER ? 1 : 0]] : MOMENTS[i].epreuves;
  const REPLIQUES = {
    juste: ["Impeccable !", "Voilà, ça tombe juste.", "Heureusement que tu es là !", "Parfait, on continue."],
    faux: ["Hum, vérifie encore.", "Moi aussi, je me trompe souvent là-dessus.", "Compare avec un ordre de grandeur."],
    correction: "Pas grave ! Lis bien la correction, puis on recommence avec d'autres nombres."
  };

  /* ---------- État de la partie ---------- */
  let etat = null, chrono = null, bulle = null, livreNoeud = null;
  const compteurs = {};
  function enregistrer() {
    try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch (e) { /* stockage indisponible */ }
    if (compteurs.erreurs?.isConnected) { compteurs.erreurs.textContent = etat.erreurs; compteurs.pouces.textContent = etat.pouces; }
  }
  function charger() {
    try { const e = JSON.parse(localStorage.getItem(CLE)); return e && e.version === VERSION ? e : null; } catch (e) { return null; }
  }
  function nouvellePartie({ code = "", courte = false, grand = false } = {}) {
    hasard(code && "carte|" + code);
    etat = { version: VERSION, code, courte, grand, debut: Date.now(), fin: null, carte: PRIX_CARTE(), moment: 0, faites: 0, livre: [], notions: [], erreurs: 0, pouces: 0, fini: false };
    hasard("");
    enregistrer();
  }
  function inscrire(lignes, pourboire) {
    etat.livre.push(...lignes);
    if (!pourboire) return;
    let l = etat.livre.find(x => x.pourboire);
    if (!l) etat.livre.push(l = { nom: "Pourboires", montant: 0, pourboire: true });
    l.montant = rr(l.montant + pourboire);
  }
  const caisse = () => rr(FOND + etat.livre.reduce((s, l) => s + l.montant, 0));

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
    app.append(el("section", { class: "affiche" }, FESTIVAL.scene(0, "Le camion de Kenza au milieu du festival"),
      el("div", { class: "carte-jeu accueil-camion" },
        html("h2", {}, "Une journée de festival, une caisse à tenir"),
        html("p", {}, "Kenza cuisine des crêpes formidables, mais ses virgules se promènent. Toi, tu tiens les comptes du matin au soir : <strong>acheter, peser, partager, encaisser</strong>."),
        html("p", {}, "Chaque épreuve réussie du premier coup rapporte 2 € de pourboire. Ce soir, tu calculeras le bénéfice de ta journée."),
        html("p", { class: "materiel" }, "Il te faut un brouillon, ou le carnet à imprimer, pour poser tes opérations. Range ta calculatrice !"),
        enCours ? el("div", { class: "reprendre" }, html("p", {}, `Une partie est en cours sur cet appareil : <strong>${MOMENTS[sauvegarde.moment].nom.toLowerCase()}</strong> (moment ${sauvegarde.moment + 1} sur 8).`),
          el("button", { class: "btn principal", type: "button", onclick: () => { etat = sauvegarde; afficher(); versHaut(); } }, "Reprendre la partie")) : null,
        el("div", { class: "actions" },
          el("button", { class: "btn gros " + (enCours ? "" : "principal"), type: "button", onclick: () => {
            if (enCours && !confirm("Commencer une nouvelle partie ? La partie en cours sera effacée.")) return;
            nouvellePartie({ code: code.value.trim().toUpperCase(), courte: !!courte.value, grand: grand.checked });
            afficher(); versHaut();
          } }, enCours ? "Nouvelle partie" : "Ouvrir le camion"),
          el("a", { class: "btn", href: "carnet.html", target: "_blank", rel: "noopener" }, "Imprimer le carnet")),
        el("details", { class: "options" }, el("summary", {}, "Options pour jouer en classe"),
          el("div", { class: "option" }, el("label", { for: "code" }, "Code de partie"), code, html("small", {}, "Facultatif. Avec le même code, tous les groupes ont la même carte et les mêmes épreuves.")),
          el("div", { class: "option" }, el("label", { for: "duree" }, "Durée"), courte),
          el("div", { class: "option" }, el("label", { for: "grand" }, grand, " Grand affichage, pour projeter au tableau"))))));
  }

  function barre() {
    const temps = el("strong", {});
    const maj = () => { const t = Math.floor((Date.now() - etat.debut) / 1000); temps.textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`; };
    maj(); chrono = setInterval(maj, 1000);
    return el("div", { class: "barre-camion" },
      el("span", {}, "Temps ", temps), el("span", {}, "Erreurs ", compteurs.erreurs = el("strong", {}, String(etat.erreurs))),
      el("span", {}, "Coups de pouce ", compteurs.pouces = el("strong", {}, String(etat.pouces))),
      etat.code ? el("span", {}, "Code ", el("strong", {}, etat.code)) : null,
      el("button", { class: "quitter", type: "button", onclick: () => { if (confirm("Fermer le camion ? Ta partie reste enregistrée sur cet appareil.")) { etat = null; afficher(); versHaut(); } } }, "Quitter"));
  }
  const programme = () => el("ol", { class: "programme", "aria-label": `Moment ${etat.moment + 1} sur 8` }, ...MOMENTS.map((m, i) =>
    el("li", { class: i < etat.moment ? "fait" : i === etat.moment ? "ici" : "" }, el("span", { class: "heure" }, m.heure), el("span", { class: "nom-moment" }, m.nom))));
  function livre() {
    const total = caisse();
    return el("aside", { class: "livre", "aria-label": "Livre de caisse" }, el("h3", {}, "Livre de caisse"),
      el("p", {}, el("span", {}, "Fond de caisse"), el("span", {}, euros(FOND))),
      ...etat.livre.map(l => el("p", {}, el("span", {}, l.nom), el("span", {}, (l.montant < 0 ? "− " : "+ ") + euros(Math.abs(l.montant))))),
      el("p", { class: "total" }, el("span", {}, "En caisse"), el("span", {}, euros(total))));
  }
  function majLivre() { const n = livre(); n.classList.add("change"); livreNoeud.replaceWith(n); livreNoeud = n; }
  function parole() {
    const texte = el("p", { "aria-live": "polite" });
    return { noeud: el("div", { class: "kenza-dit" }, FESTIVAL.kenza(), el("div", {}, el("strong", {}, "Kenza"), texte)), dire: t => { texte.textContent = t; } };
  }

  function partie() {
    const m = MOMENTS[etat.moment], liste = listeEpreuves(etat.moment);
    hasard(etat.code ? `${etat.code}|${etat.moment}|${etat.faites}` : "");
    const id = choisir(liste[etat.faites]), a = activite(id);
    bulle = parole();
    bulle.dire(etat.faites ? "Encore une, et on passe à la suite !" : m.intro);
    const zone = el("div"), fiche = el("section", { class: "carte-jeu fiche" },
      el("p", { class: "etape-fiche" }, liste.length > 1 ? `Épreuve ${etat.faites + 1} sur ${liste.length}` : "Épreuve", el("span", {}, a.titre)), zone);
    livreNoeud = livre();
    app.append(barre(), programme(), el("div", { class: "plan-travail" },
      el("section", { class: "affiche" }, el("div", { class: "scene" }, FESTIVAL.scene(etat.moment + 1, m.nom), el("h2", {}, m.nom)), bulle.noeud, fiche), livreNoeud));
    const reussi = (ok, effet = []) => {
      etat.notions.push({ moment: etat.moment, act: id, ok });
      inscrire(effet, ok ? POURBOIRE : 0);
      const changement = ++etat.faites >= liste.length;
      if (changement) { if (etat.moment === DERNIER) { etat.fini = true; etat.fin = Date.now(); } else { etat.moment++; etat.faites = 0; } }
      enregistrer();
      const fini = etat.fini;
      majLivre();
      const apres = () => { afficher(); if (changement) versHaut(); else app.querySelector(".kenza-dit").scrollIntoView({ behavior: DEFILEMENT, block: "start" }); };
      return { apres, texte: fini ? "Fermer le camion" : changement ? `${MOMENTS[etat.moment].heure} : ${MOMENTS[etat.moment].nom.toLowerCase()}` : "Épreuve suivante" };
    };
    if (a.serie) serieTickets(zone, reussi); else poserEpreuve(zone, a, reussi);
  }

  /* ---------- Une épreuve ----------
     Un essai, puis un deuxième avec l'aide ; ensuite la correction et une nouvelle épreuve du même type. */
  function poserEpreuve(zone, a, quandReussi) {
    let sansFaute = true;
    lancer();
    function lancer() {
      const q = a.generer(etat);
      if (window.CAMION) window.CAMION.q = q; // pour les tests
      let essais = 0, finie = false, choisi = null, aide = false, boutonsChoix = [];
      zone.replaceChildren(html("p", { class: "consigne" }, q.consigne || ""));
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
          const s = quandReussi(sansFaute, q.effet);
          message("juste", choisir(BRAVO), r.message, sansFaute ? "Tu gagnes 2 € de pourboire." : "");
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

  /* ---------- Le coup de feu : six tickets à contrôler d'un coup d'œil ---------- */
  function serieTickets(zone, quandReussi) {
    const tickets = ticketsCoupDeFeu(etat.carte);
    let i = 0, ratees = 0;
    const points = tickets.map(() => el("li", {}));
    const poste = el("div", { class: "poste" });
    zone.append(html("p", { class: "consigne" }, "Kenza a rempli six tickets. Certains sont <strong>dix fois trop grands ou dix fois trop petits</strong>. Contrôle-les avec un ordre de grandeur, sans poser l'opération."),
      el("ol", { class: "file-tickets", "aria-label": "Tickets contrôlés" }, ...points), poste);
    if (window.CAMION) window.CAMION.tickets = tickets; // pour les tests
    suivant();
    function suivant() {
      const t = tickets[i];
      let faute = false;
      points.forEach((p, k) => p.classList.toggle("ici", k === i));
      const retour = el("div", { class: "retour-eleve", "aria-live": "polite" }), actions = el("div", { class: "actions" });
      const dire = (classe, titre, texte) => retour.replaceChildren(html("div", { class: "message " + classe }, `<strong class="titre">${titre}</strong> ${texte}`));
      const manque = () => { if (!faute) { faute = true; ratees++; } etat.erreurs++; enregistrer(); };
      const conclure = (titre, texte) => {
        points[i].className = faute ? "ko" : "ok";
        dire(faute ? "correction" : "juste", titre, texte);
        i++;
        if (i < tickets.length) { const b = el("button", { class: "btn principal", type: "button", onclick: suivant }, "Ticket suivant"); actions.replaceChildren(b); b.focus({ preventScroll: true }); return; }
        const ok = ratees <= 1;
        const s = quandReussi(ok, [{ nom: "Service de midi", montant: sommeEuros(tickets.map(x => x.recette)) }]);
        bulle.dire(ok ? "Quel œil ! Tous les clients sont servis." : "Ouf, le service est fini. Pense à l'ordre de grandeur : il est plus rapide que tout.");
        const b = el("button", { class: "btn principal", type: "button", onclick: s.apres }, s.texte);
        retour.append(html("p", {}, `Tickets contrôlés sans erreur : <strong>${tickets.length - ratees} sur ${tickets.length}</strong>.${ok ? " Tu gagnes 2 € de pourboire." : ""}`));
        actions.replaceChildren(b); b.focus({ preventScroll: true });
      };
      const juger = ditFaux => {
        if (ditFaux !== t.estFaux) {
          manque();
          if (!t.estFaux) return conclure("Ce ticket était juste.", `Ordre de grandeur : ${t.estimation}. Le montant de ${euros(t.v)} convient.`);
          dire("faux", "Ce ticket est faux.", `Ordre de grandeur : ${t.estimation}.`);
        } else if (!t.estFaux) return conclure("Oui, il est juste.", `Ordre de grandeur : ${t.estimation}. Le montant de ${euros(t.v)} convient.`);
        else dire("juste", "Bien vu, il est faux !", `Ordre de grandeur : ${t.estimation}.`);
        actions.replaceChildren(html("p", { class: "question-ticket" }, "Quel est le bon montant ?"), ...t.options.map(x => el("button", { class: "btn btn-choix long", type: "button", onclick: e => {
          if (egal(x, t.v)) return conclure("C'est le bon montant.", `${euros(t.v)} est proche de l'ordre de grandeur : ${t.estimation}.`);
          manque(); e.currentTarget.disabled = true;
          dire("faux", "Pas celui-là.", `Cherche le montant le plus proche de l'ordre de grandeur : ${t.estimation}.`);
        } }, euros(x))));
      };
      poste.replaceChildren(ticket(`Ticket ${i + 1}`, [[t.texte, ""]], euros(t.affiche)), actions, retour);
      actions.append(el("button", { class: "btn btn-choix long", type: "button", onclick: () => juger(false) }, "Il est juste"), el("button", { class: "btn btn-choix long", type: "button", onclick: () => juger(true) }, "Il est faux"));
    }
  }

  /* ---------- Le bilan ---------- */
  function bilan() {
    hasard("");
    const duree = Math.round((etat.fin - etat.debut) / 1000), aRevoir = etat.notions.filter(n => !n.ok).length;
    const etoiles = etat.erreurs <= 3 && etat.pouces <= 2 ? 3 : etat.erreurs <= 9 ? 2 : 1, benefice = rr(caisse() - FOND);
    bulle = parole();
    bulle.dire("Quelle journée ! Je garde la poêle, tu gardes la caisse. On recommence quand tu veux.");
    app.append(el("section", { class: "affiche" }, el("div", { class: "scene pas-imprime" }, FESTIVAL.scene(9, "Feu d'artifice au-dessus du camion"), el("h2", {}, "La fête est finie")), bulle.noeud,
      el("section", { class: "carte-jeu bilan-camion" },
        html("h2", {}, `Bénéfice de la journée : ${euros(benefice)}`),
        el("p", { class: "etoiles", "aria-label": `${pluriel(etoiles, "étoile")} sur 3` }, "★".repeat(etoiles) + "☆".repeat(3 - etoiles)),
        html("p", {}, `En ${Math.floor(duree / 60)} min ${String(duree % 60).padStart(2, "0")} s, avec ${etat.erreurs ? pluriel(etat.erreurs, "erreur") : "aucune erreur"} et ${etat.pouces ? `${etat.pouces} coup${etat.pouces > 1 ? "s" : ""} de pouce` : "aucun coup de pouce"}${etat.code ? `, partie <span class="code-partie"></span>` : ""}. Le ${new Date(etat.fin).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}.`),
        el("div", { class: "bilan-colonnes" }, el("div", {},
          html("h3", {}, "Ton bilan, moment par moment"),
          html("p", {}, aRevoir ? "Pour les notions à revoir, le bouton ouvre la bonne activité de l'exerciseur." : "Tout est réussi du premier coup : tu maîtrises les opérations sur les décimaux !"),
          el("ul", { class: "bilan-liste" }, ...etat.notions.map(n => el("li", { class: n.ok ? "ok" : "ko" },
            el("span", { class: "marque", "aria-hidden": "true" }, n.ok ? "✓" : "✗"),
            el("span", { class: "comp" }, activite(n.act).titre, el("small", {}, `${MOMENTS[n.moment].nom}, feuille ${n.moment + 1}`)),
            n.ok ? el("span", { class: "ok-texte" }, "Réussi") : el("a", { class: "btn petit", href: lienExo(n.act), target: "_blank", rel: "noopener" }, "S'entraîner"))))), livre()),
        el("div", { class: "actions pas-imprime" },
          el("button", { class: "btn principal", type: "button", onclick: () => { try { localStorage.removeItem(CLE); } catch (e) { /* rien */ } etat = null; afficher(); versHaut(); } }, "Nouvelle partie"),
          el("button", { class: "btn", type: "button", onclick: () => window.print() }, "Imprimer mon bilan"),
          el("a", { class: "btn", href: "../../../niveau.html?n=6e#ch8" }, "Retour au chapitre")))));
    const c = app.querySelector(".code-partie"); if (c) c.textContent = etat.code;
  }

  /* ---------- Démarrage ---------- */
  window.CAMION = { etat: () => etat, MOMENTS, activite, rendre: afficher, nouvellePartie, caisse }; // pour les tests
  const sauve = charger();
  etat = sauve?.fini ? sauve : null;
  afficher();
  piedDePage();
})();
