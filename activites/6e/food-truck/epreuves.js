/* =====================================================================
   LE FOOD TRUCK — les épreuves propres au jeu
   EPREUVES_CAMION : [{ id, titre, lien, generer(etat) }]
     lien : l'activité de l'exerciseur operations-6e où s'entraîner ;
     generer renvoie une question du même format que l'exerciseur, avec en plus
     effet : les lignes à écrire au livre de caisse quand c'est réussi
             [{ nom, montant }] (montant négatif pour une dépense).
   Tous les montants sont calculés au centime (rr évite les erreurs d'arrondi de la machine).
   ===================================================================== */
const PRIX_CARTE = () => ({ galette: tirer(6.2, 7.8, 1), crepe: tirer(3.1, 4.4, 1), gaufre: tirer(4.6, 5.8, 1), jus: tirer(2.6, 3.0, 1), limonade: tirer(1.7, 2.4, 1) });
const PLATS = {
  galette: ["galette", "galettes"], crepe: ["crêpe", "crêpes"], gaufre: ["gaufre", "gaufres"], jus: ["jus de pomme", "jus de pomme"], limonade: ["limonade", "limonades"]
};
const quantite = (n, plat) => `${n} ${PLATS[plat][n > 1 ? 1 : 0]}`;
const sommeEuros = t => rr(t.reduce((a, x) => a + x, 0));

/* Un problème dont les erreurs de virgule sont reconnues.
   etapes : [{ q, r, unite, c, og }] ; og : l'ordre de grandeur, en toutes lettres (« 2 × 4 = 8 ») */
function tache(enonce, etapes, { indice, figure, effet, pieges = [] } = {}) {
  const base = probleme(enonce, etapes, { indice, figure });
  return {
    ...base, effet,
    verifier(v) {
      const r = base.verifier(v);
      if (r.etat !== "faux") return r;
      const notes = [];
      etapes.forEach((e, k) => {
        const x = lireNombre(v[k]);
        if (egal(x, e.r)) return;
        const piege = pieges.find(p => p.k === k && egal(rr(p.v), x));
        const f = [10, 100, 1000].find(p => egal(rr(e.r * p), x)) ? "grand" : [10, 100, 1000].some(p => egal(rr(e.r / p), x)) ? "petit" : null;
        const debut = etapes.length > 1 ? `Question ${k + 1} : ` : "";
        if (piege) notes.push(debut + piege.m);
        else if (f) notes.push(`${debut}les chiffres sont bons, mais ${nb(x)} est beaucoup trop ${f}. ${e.og ? `Ordre de grandeur : ${e.og}. ` : ""}Revois la place de la virgule.`);
      });
      return { etat: "faux", message: notes.length ? notes.map(cap1).join(" ") : r.message };
    }
  };
}
const cap1 = t => t[0].toUpperCase() + t.slice(1);
const figureHtml = (classe, contenu) => { const d = el("div", { class: classe }); d.innerHTML = contenu; return d; };

/* La carte du camion, sur une ardoise */
const ardoise = c => figureHtml("ardoise", `<strong>La carte</strong><dl>${Object.keys(PLATS).map(p => `<div><dt>${cap1(PLATS[p][0])}</dt><dd>${euros(c[p])}</dd></div>`).join("")}</dl>`);
const ticket = (titre, lignes, total) => figureHtml("ticket", `<strong>${titre}</strong>${lignes.map(([a, b]) => `<span><span>${a}</span><span>${b}</span></span>`).join("")}${total ? `<span class="total"><span>Total</span><span>${total}</span></span>` : ""}`);
const TACHE = `<span class="tache" role="img" aria-label="illisible"></span>`;

/* Le tiroir-caisse : l'élève rend la monnaie en cliquant sur les billets et les pièces */
function tiroirCaisse() {
  const VALEURS = [20, 10, 5, 2, 1, 0.5, 0.2, 0.1];
  let rendu = [], actif = true;
  const plateau = el("div", { class: "plateau", "aria-live": "polite" });
  const nom = v => v < 1 ? `${Math.round(v * 100)} c` : `${v} €`;
  const jeton = (v, faire, aide) => el("button", { type: "button", class: (v >= 5 ? "billet b" : "piece p") + String(v).replace(".", "-"), "aria-label": `${aide} ${v < 1 ? Math.round(v * 100) + " centimes" : v + " euros"}`, onclick: () => { if (actif) faire(); } }, nom(v));
  const dessiner = () => plateau.replaceChildren(...(rendu.length ? rendu.map((v, i) => jeton(v, () => { rendu.splice(i, 1); dessiner(); }, "Reprendre")) : [el("span", {}, "Clique sur les billets et les pièces à rendre.")]));
  dessiner();
  return {
    noeud: el("div", { class: "tiroir" }, el("div", { class: "reserve" }, ...VALEURS.map(v => jeton(v, () => { if (rendu.length < 24) { rendu.push(v); rendu.sort((a, b) => b - a); dessiner(); } }, "Rendre"))), plateau),
    somme: () => sommeEuros(rendu), vide: () => !rendu.length,
    remplir(x) { rendu = []; let c = Math.round(x * 100); for (const v of VALEURS) while (c >= Math.round(v * 100)) { rendu.push(v); c -= Math.round(v * 100); } dessiner(); },
    bloquer() { actif = false; }
  };
}

/* ---------- Les tickets du coup de feu ---------- 
   Un ticket faux est 10 fois trop grand ou 10 fois trop petit : l'ordre de grandeur suffit pour le voir. */
function ticketsCoupDeFeu(carte, nombre = 6) {
  const faux = melanger([...Array(nombre)].map((_, i) => i < nombre / 2));
  const plats = melanger(Object.keys(PLATS));
  return faux.map((estFaux, i) => {
    let texte, v, estimation, recette = null;
    const genre = ["fois", "fois", "poids", "somme", "partage", "fois"][i % 6];
    if (genre === "fois") {
      const p = plats[i % plats.length], n = alea(4, 9);
      v = rr(n * carte[p]); texte = `${quantite(n, p)} à ${euros(carte[p])}`; estimation = `${n} × ${Math.round(carte[p])} = ${n * Math.round(carte[p])}`;
    } else if (genre === "poids") {
      const m = rr(alea(2, 5) + choisir([-0.2, -0.1, 0.1, 0.2])), p = rr(alea(3, 8) + choisir([-0.2, -0.1, 0.1, 0.2]));
      v = rr(m * p); texte = `${nb(m)} kg de beignets à ${euros(p)} le kg`; estimation = `${Math.round(m)} × ${Math.round(p)} = ${Math.round(m) * Math.round(p)}`;
    } else if (genre === "somme") {
      const a = rr(alea(21, 39) + choisir([-0.2, -0.1, 0.1, 0.2])), b = rr(alea(5, 9) + choisir([-0.15, 0.05, 0.15]));
      v = rr(a + b); texte = `Un plateau à ${euros(a)} et une boîte à ${euros(b)}`; estimation = `${Math.round(a)} + ${Math.round(b)} = ${Math.round(a) + Math.round(b)}`;
    } else {
      const n = alea(4, 8), q = rr(alea(5, 9) + choisir([-0.2, -0.1, 0.1, 0.2]));
      v = q; recette = rr(n * q); texte = `${euros(n * q)} à partager entre ${n} amis : la part de chacun`; estimation = `${n * Math.round(q)} ÷ ${n} = ${Math.round(q)}`;
    }
    // une division par 10 n'est possible que si elle tombe juste au centime
    const petit = Number.isInteger(rr(v * 10));
    const f = petit && Math.random() < 0.5 ? 0.1 : 10;
    const affiche = estFaux ? rr(v * f) : v;
    const options = estFaux ? melanger([v, ...[0.1, 10, 100].filter(k => k !== f).slice(0, 2).map(k => Math.round(v * k * 100) / 100)]) : null;
    return { texte, v, recette: recette ?? v, affiche, estFaux, estimation, options };
  });
}

const EPREUVES_CAMION = [
  /* ================= 1. Le marché ================= */
  {
    id: "courses", lien: "poser-addition", titre: "Les courses du matin",
    generer() {
      const achats = [["Farine", tirer(11, 18, 2)], ["Œufs", tirer(6, 11, 1)], ["Beurre", alea(13, 21)]];
      const total = sommeEuros(achats.map(a => a[1])), budget = 60;
      return tache(`Tu pars au marché avec <strong>${budget} €</strong>. Voici tes achats.`, [
        { q: "Combien coûtent tes achats en tout ?", r: total, unite: "€", c: `${achats.map(a => nb(a[1])).join(" + ")} = ${nb(total)} €`, og: achats.map(a => Math.round(a[1])).join(" + ") + " = " + achats.reduce((s, a) => s + Math.round(a[1]), 0) },
        { q: "Combien te reste-t-il ?", r: rr(budget - total), unite: "€", c: `${budget} − ${nb(total)} = ${nb(budget - total)} €` }
      ], { figure: ticket("Marché", achats.map(([n, p]) => [n, euros(p)])), indice: "Aligne les virgules : les unités sous les unités, les dixièmes sous les dixièmes. Complète avec des zéros.", effet: [{ nom: "Marché", montant: -total }] });
    }
  },
  /* ================= 2. La balance ================= */
  {
    id: "pesee", lien: "poser-multiplication", titre: "La pesée des fruits",
    generer() {
      const dec = () => choisir([0.1, 0.2, 0.3, 0.4, 0.6, 0.7, 0.8, 0.9]);
      const [fruit, prixMin] = choisir([["pommes", 1], ["fraises", 5], ["bananes", 1], ["abricots", 3]]);
      const m = rr(alea(2, 5) + dec()), p = rr(prixMin + alea(0, 2) + 1 + dec()), v = rr(m * p);
      const M = Math.round(m), P = Math.round(p), og = M * P, options = melanger([og, og * 10, rr(og / 10)]);
      const f = figureHtml("balance", `<svg viewBox="0 0 260 150" width="260" height="150" role="img" aria-label="Balance : ${nb(m)} kilogrammes"><path d="M62,52 q-4,-26 20,-28 q14,-18 34,-4 q18,-16 36,-2 q22,-2 24,18 q12,6 8,16 z" fill="${{ pommes: "#d8432f", fraises: "#d8324a", bananes: "#f2c230", abricots: "#f0943a" }[fruit]}"/><path d="M40,52 H220 L204,68 H56 Z" fill="#c9d3da"/><path d="M118,68 h24 v12 h-24 z" fill="#8b99a3"/><rect x="50" y="80" width="160" height="58" rx="10" fill="#34435a"/><rect x="72" y="92" width="116" height="34" rx="4" fill="#d6f2d8"/><text x="130" y="117">${nb(m)} kg</text></svg>`);
      return {
        consigne: `Les ${fruit} coûtent <strong>${euros(p)} le kilogramme</strong>. Lis la balance.`,
        figure: f, classeLigne: "etapes", listes: [options.map(x => nb(x) + " €")],
        ligne: `<div class="etape-pb"><p>1. Avant de calculer, choisis le bon ordre de grandeur du prix.</p>[s]</div><div class="etape-pb"><p>2. Calcule le prix exact.</p><p class="rep">[d] €</p></div>`,
        verifier(x) {
          if (x[0] == null || isNaN(lireNombre(x[1]))) return { etat: "incomplet", message: "Réponds aux deux questions." };
          if (options[x[0]] !== og) return { etat: "faux", message: `Question 1 : arrondis chaque nombre à l'unité, puis multiplie.` };
          const r = verifierNombre(x[1], v), y = lireNombre(x[1]);
          if (r.etat === "faux") r.message = [10, 100, 0.1, 0.01].some(k => egal(rr(v * k), y)) ? `Question 2 : les chiffres sont bons, mais compare avec ton ordre de grandeur, ${og} €. Où va la virgule ?` : "Question 2 : revois ta multiplication.";
          return r;
        },
        indice: `Pose la multiplication sans t'occuper des virgules, puis compte les chiffres après la virgule dans les deux facteurs.`,
        correction: `1. ${M} × ${P} = ${og}, donc environ ${og} €.<br>2. ${nb(m)} × ${nb(p)} = ${nb(v)} : le prix est ${euros(v)}.`,
        effet: [{ nom: cap1(fruit), montant: -v }]
      };
    }
  },
  /* ================= 3. La préparation ================= */
  {
    id: "portions", lien: "division-posee", titre: "La pâte à crêpes",
    generer() {
      const n = alea(3, 8), dq = choisir([1, 2, 2]);
      let q; do { q = tirer(1.05, 2.9, dq); } while (nbDec(q) !== dq);
      const total = rr(n * q), division = divisionDecimale(fixe(total, dq), n);
      const recipients = choisir(["saladiers", "bidons", "seaux"]);
      return {
        consigne: `Tu as préparé <strong>${nb(total)} L</strong> de pâte. Tu la partages équitablement dans <strong>${n} ${recipients}</strong>. Quelle quantité de pâte verses-tu dans chacun ?`,
        figure: division.noeud,
        ligne: `Dans chacun : [d] L`,
        verifier(x) {
          const r = verifierNombre(x[0], q), y = lireNombre(x[0]);
          if (r.etat === "faux" && [10, 100, 0.1, 0.01].some(k => egal(rr(q * k), y))) r.message = `Vérifie avec une multiplication : ${n} × ${nb(y)} = ${nb(n * y)}, et pas ${nb(total)}. Où va la virgule ?`;
          return r;
        },
        indice: `Pose la division de ${nb(total)} par ${n}. Quand tu abaisses le chiffre des dixièmes, écris la virgule au quotient.`,
        correction: `${nb(total)} ÷ ${n} = ${nb(q)}. On vérifie : ${n} × ${nb(q)} = ${nb(total)}. Il y a ${nb(q)} L de pâte dans chacun.`,
        surCorrection() { division.terminer(); }, bloquer() { division.bloquer(); }
      };
    }
  },
  {
    id: "lot-sirop", lien: "division-posee", titre: "Le lot de sirops",
    generer() {
      const n = choisir([3, 6, 7, 9]);
      let P; do { P = alea(10, 25); } while (P % (n === 7 ? 7 : 3) === 0);
      const r = Math.round(P / n * 100) / 100, tronque = Math.floor(P / n * 100) / 100;
      return tache(`Un lot de <strong>${n} bouteilles</strong> de sirop identiques coûte <strong>${P} €</strong>.`, [
        { q: "Quel est le prix d'une bouteille, arrondi au centime ?", r, unite: "€", c: `${P} ÷ ${n} = ${(Math.floor(P / n * 1e4) / 1e4).toFixed(4).replace(".", ",")}… ≈ ${euros(r)}`, og: `le prix est proche de ${nb(Math.round(P / n))} €` },
        { q: `Multiplie ce prix arrondi par ${n}. Combien trouves-tu ?`, r: rr(r * n), unite: "€", c: `${n} × ${nb(r)} = ${nb(r * n)} €. Ce n'est pas exactement ${P} €, car ${nb(r)} € est une valeur arrondie : la division ne s'arrête jamais.` }
      ], { indice: "Continue la division jusqu'au chiffre des millièmes : c'est lui qui dit comment arrondir au centième.", effet: [{ nom: "Sirops", montant: -P }],
        pieges: r !== tronque ? [{ k: 0, v: tronque, m: "tu as coupé le nombre au lieu de l'arrondir. Regarde le chiffre des millièmes." }] : [] });
    }
  },
  /* ================= 4. Le coup de feu (déroulé dans jeu.js) ================= */
  { id: "tickets", lien: "ordre-grandeur", titre: "Vrais ou faux tickets ?", serie: true },
  {
    id: "bon-ticket", lien: "bon-resultat", titre: "Quatre calculatrices, un seul bon total",
    generer() {
      let a, b, v;
      do { a = tirer(2.1, 9.8, 1); b = tirer(3.2, 8.8, 1); v = rr(a * b); } while (nbDec(a) !== 1 || nbDec(b) !== 1 || nbDec(v) !== 2 || [a, b].some(x => Math.round(x * 10) % 10 === 5));
      const der = Math.round(a * 10) % 10 * (Math.round(b * 10) % 10) % 10, autre = rr(v + (der <= 6 ? 0.03 : -0.03));
      const options = melanger([v, rr(v * 10), rr(v / 10), autre]);
      const A = Math.round(a), B = Math.round(b);
      return {
        consigne: `Un client achète <strong>${nb(a)} kg</strong> de beignets à <strong>${euros(b)} le kg</strong>. Quatre calculatrices, quatre résultats ! Trouve le bon sans poser l'opération.`,
        choix: options.map(x => nb(x) + " €"),
        verifier: (_, c) => ({ etat: c === nb(v) + " €" ? "juste" : "faux", message: c === nb(autre) + " €" ? `L'ordre de grandeur convient, mais regarde le dernier chiffre : ${Math.round(a * 10) % 10} × ${Math.round(b * 10) % 10} se termine par ${der}.` : c === nb(v) + " €" ? "" : `Ordre de grandeur : ${A} × ${B} = ${A * B}.` }),
        indice: "Fais un ordre de grandeur, puis regarde le dernier chiffre.",
        correction: `${A} × ${B} = ${A * B}, et ${Math.round(a * 10) % 10} × ${Math.round(b * 10) % 10} se termine par ${der} : ${nb(a)} × ${nb(b)} = ${nb(v)}.`,
        effet: [{ nom: "Beignets", montant: v }]
      };
    }
  },
  /* ================= 5. Les commandes ================= */
  {
    id: "schema-commande", lien: "quel-schema", titre: "Le bon schéma, la bonne opération",
    generer() {
      const type = choisir(["tout", "partie", "fois", "partage"]);
      const n = alea(3, 8), q = tirer(1.15, 3.9, 2);
      const P = choisir({
        tout: [() => { const a = tirer(12, 30, 1), b = tirer(3, 9, 2); return { t: `Le réservoir d'eau du camion contient ${nb(a)} L. Tu ajoutes ${nb(b)} L. Quelle quantité d'eau contient-il maintenant ?`, a, b, u: "L" }; },
          () => { const a = tirer(18, 40, 1), b = tirer(6, 15, 2); return { t: `La table 3 doit ${euros(a)} et la table 5 doit ${euros(b)}. Combien vas-tu encaisser en tout ?`, a, b, u: "€" }; }],
        partie: [() => { const a = tirer(9, 15, 1), b = tirer(2, 6, 2); return { t: `Ce matin, tu avais ${nb(a)} kg de farine. Il en reste ${nb(b)} kg. Quelle masse de farine as-tu utilisée ?`, a, b, u: "kg" }; },
          () => { const a = choisir([20, 50]), b = tirer(7, 18, 2); return { t: `Un client doit ${euros(b)}. Il paie avec un billet de ${a} €. Combien lui rends-tu ?`, a, b, u: "€" }; }],
        fois: [() => { const a = tirer(0.12, 0.38, 2); return { t: `Une galette demande ${nb(a)} L de pâte. Quelle quantité de pâte faut-il pour ${n} galettes ?`, a, b: n, u: "L" }; },
          () => ({ t: `Un pot de confiture coûte ${euros(q)}. Combien coûtent ${n} pots ?`, a: q, b: n, u: "€" })],
        partage: [() => ({ t: `${n} parts de tarte identiques coûtent ${euros(n * q)}. Quel est le prix d'une part ?`, a: rr(n * q), b: n, u: "€" }),
          () => { const v = tirer(0.35, 1.5, 2); return { t: `Tu verses ${nb(n * v)} L de jus équitablement dans ${n} pichets. Quelle quantité de jus contient chaque pichet ?`, a: rr(n * v), b: n, u: "L" }; }]
      }[type])();
      const types = melanger([type, ...melanger(["tout", "partie", "fois", "partage"].filter(t => t !== type)).slice(0, 2)]);
      const op = OP_DU_TYPE[type], r = calculer(P.a, op, P.b), ops = ["+", "-", "×", "÷"];
      return {
        consigne: P.t, classeLigne: "etapes",
        ligne: `<div class="etape-pb"><p>1. Quel schéma représente le problème ?</p>[s]</div><div class="etape-pb"><p>2. Quelle opération ?</p>[s]</div><div class="etape-pb"><p>3. Calcule.</p><p class="rep">[d] ${P.u}</p></div>`,
        listes: [types.map(t => schemaDuType(t, P.a, P.b)), ["+", "−", "×", "÷"]],
        verifier(v) {
          if (v[0] == null || v[1] == null || isNaN(lireNombre(v[2]))) return { etat: "incomplet", message: "Réponds aux trois questions." };
          if (types[v[0]] !== type) return { etat: "faux", message: "Ce n'est pas le bon schéma. Cherches-tu le tout, une partie, ou une part égale ?" };
          if (ops[v[1]] !== op) return { etat: "faux", message: "Le schéma est juste, mais pas l'opération." };
          const z = verifierNombre(v[2], r);
          if (z.etat === "faux") z.message = "Le schéma et l'opération sont justes : revois le calcul.";
          return z;
        },
        indice: "On cherche le tout ? On additionne, ou on multiplie si les parts sont égales. On cherche une partie ? On soustrait, ou on divise si les parts sont égales.",
        correction: `${nb(P.a)} ${SYMB[op]} ${nb(P.b)} = ${nb(r)} ${P.u}.`
      };
    }
  },
  {
    id: "voisin", lien: "de-plus-de-moins", titre: "Les prix du camion d'à côté",
    generer() {
      const [x, y] = choisir([["la pizza", "le burger"], ["le wrap", "la salade"], ["le burger", "le wrap"]]), de = { "la pizza": "que la pizza", "le burger": "que le burger", "le wrap": "que le wrap", "la salade": "que la salade" };
      const a = tirer(8, 12, 2), e = tirer(0.8, 2.9, 1), cas = alea(0, 3), plus = cas === 0 || cas === 3, r = rr(plus ? a + e : a - e);
      const texte = [`${cap1(y)} coûte ${euros(e)} de plus ${de[x]}.`, `C'est ${euros(e)} de plus ${de[y]}.`, `${cap1(y)} coûte ${euros(e)} de moins ${de[x]}.`, `C'est ${euros(e)} de moins ${de[y]}.`][cas];
      return {
        consigne: `Au camion d'à côté, ${x} coûte ${euros(a)}. ${texte}<br>Combien coûte ${y} ?`,
        ligne: `[d] €`,
        verifier(v) {
          const z = verifierNombre(v[0], r);
          if (z.etat === "faux" && egal(lireNombre(v[0]), rr(plus ? a - e : a + e))) z.message = `Attention au piège ! Lequel des deux est le plus cher ?`;
          return z;
        },
        indice: `Dessine deux barres, une par plat. La plus longue dépasse de ${euros(e)}. Laquelle est la plus longue ?`,
        correction: `Le plat le plus cher est ${plus ? y : x}. ${cap1(y)} coûte ${nb(a)} ${plus ? "+" : "−"} ${nb(e)} = ${nb(r)}, soit ${euros(r)}.`
      };
    }
  },
  /* ================= 6. La caisse ================= */
  {
    id: "commande", lien: "rendu-monnaie", titre: "Encaisser et rendre la monnaie",
    generer(etat) {
      const c = etat.carte, [p1, p2] = melanger(["galette", "crepe", "gaufre", "jus", "limonade"]).slice(0, 2), n1 = alea(2, 4), n2 = alea(2, 3);
      const s1 = rr(n1 * c[p1]), s2 = rr(n2 * c[p2]), total = rr(s1 + s2), billet = total < 19.5 ? 20 : 50, monnaie = rr(billet - total), tiroir = tiroirCaisse();
      return {
        consigne: `Un client commande <strong>${quantite(n1, p1)} et ${quantite(n2, p2)}</strong>. Il te tend un billet de <strong>${billet} €</strong>.`,
        figure: ardoise(c), classeLigne: "etapes",
        ligne: `<div class="etape-pb"><p>1. Combien doit-il payer ?</p><p class="rep">[d] €</p></div><div class="etape-pb"><p>2. Rends-lui la monnaie.</p></div>`,
        apresLigne: tiroir.noeud,
        verifier(v) {
          const a = verifierNombre(v[0], total);
          if (a.etat === "incomplet" || tiroir.vide()) return { etat: "incomplet", message: "Écris le total, puis rends la monnaie avec les billets et les pièces." };
          const x = lireNombre(v[0]), d = rr(tiroir.somme() - monnaie);
          if (a.etat === "faux") return { etat: "faux", message: egal(x, rr(c[p1] + c[p2])) ? "Question 1 : tu as oublié les quantités." : "Question 1 : revois le total. Calcule d'abord le prix de chaque sorte de plats." };
          if (d) return { etat: "faux", message: `Le total est juste, mais tu rends ${d > 0 ? "trop" : "trop peu"} : tu as sorti ${euros(tiroir.somme())}.` };
          return { etat: "juste" };
        },
        indice: `Calcule le prix des ${PLATS[p1][1]}, puis des ${PLATS[p2][1]}. La monnaie, c'est ce qui manque au total pour aller jusqu'à ${billet} €.`,
        correction: `1. ${n1} × ${nb(c[p1])} = ${nb(s1)} et ${n2} × ${nb(c[p2])} = ${nb(s2)}. Total : ${nb(s1)} + ${nb(s2)} = ${nb(total)} €.<br>2. ${billet} − ${nb(total)} = ${nb(monnaie)} : tu rends ${euros(monnaie)}.`,
        surCorrection() { tiroir.remplir(monnaie); }, bloquer() { tiroir.bloquer(); },
        effet: [{ nom: "Commande au comptoir", montant: total }]
      };
    }
  },
  {
    id: "grande-tablee", lien: "probleme-etapes", titre: "La grande tablée",
    generer(etat) {
      const n = alea(4, 8), g = etat.carte.galette, k = tirer(1.2, 2.8, 1), A = rr(n * k), G = rr(n * g), T = rr(G + A);
      return tache(`Un groupe de <strong>${n} amis</strong> commande ${n} galettes à ${euros(g)} l'une et un grand plateau de desserts à ${euros(A)}. Ils partagent l'addition équitablement.`, [
        { q: "Combien coûtent les galettes ?", r: G, unite: "€", c: `${n} × ${nb(g)} = ${nb(G)} €`, og: `${n} × ${Math.round(g)} = ${n * Math.round(g)}` },
        { q: "Quel est le montant de l'addition ?", r: T, unite: "€", c: `${nb(G)} + ${nb(A)} = ${nb(T)} €` },
        { q: "Combien paie chacun ?", r: rr(T / n), unite: "€", c: `${nb(T)} ÷ ${n} = ${nb(T / n)} €`, og: `environ ${Math.round(T)} ÷ ${n}, soit entre ${Math.floor(T / n)} et ${Math.floor(T / n) + 1}` }
      ], { indice: "Le plateau est compté une seule fois. Chacun paie une part égale de l'addition.", effet: [{ nom: "Grande tablée", montant: T }] });
    }
  },
  /* ================= 7. Le ticket taché ================= */
  {
    id: "ticket-tache", lien: "operation-trou", titre: "Le ticket taché",
    generer() {
      const n = alea(3, 8), p = tirer(2.15, 4.9, 2), S = rr(n * p), b = tirer(3.2, 7.8, 1), T = rr(S + b);
      return tache(`De la confiture a coulé sur un ticket. Retrouve les deux prix effacés.`, [
        { q: "Quel est le prix de la bouteille de jus ?", r: b, unite: "€", c: `${nb(T)} − ${nb(S)} = ${nb(b)} €` },
        { q: "Quel est le prix d'une part de gâteau ?", r: p, unite: "€", c: `${nb(S)} ÷ ${n} = ${nb(p)} €`, og: `entre ${Math.floor(p)} et ${Math.floor(p) + 1}, car ${n} × ${Math.floor(p)} = ${n * Math.floor(p)} et ${n} × ${Math.floor(p) + 1} = ${n * (Math.floor(p) + 1)}` }
      ], { figure: ticket("Commande n° 27", [[`${n} parts de gâteau à ${TACHE}`, euros(S)], ["1 bouteille de jus", TACHE]], euros(T)),
        indice: `Écris une égalité à trou pour chaque prix : ${nb(S)} + … = ${nb(T)} et ${n} × … = ${nb(S)}.`, effet: [{ nom: "Commande n° 27", montant: T }] });
    }
  },
  {
    id: "fond-de-caisse", lien: "retrouver-prix", titre: "Combien y avait-il au départ ?",
    generer() {
      const x = tirer(25, 60, 1), a = tirer(12, 40, 2), b = tirer(4, 11, 1), c = rr(x + a - b);
      return {
        consigne: `Kenza a oublié de noter le contenu de la boîte à pourboires. Depuis l'ouverture, on y a ajouté <strong>${euros(a)}</strong>, puis on en a retiré <strong>${euros(b)}</strong>. Il y a maintenant <strong>${euros(c)}</strong>. Combien y avait-il au départ ?`,
        ligne: `[d] €`,
        verifier(v) {
          const r = verifierNombre(v[0], x), y = lireNombre(v[0]);
          if (r.etat === "faux" && egal(y, rr(c + a - b))) r.message = "Tu as refait l'histoire dans le même sens. Il faut la remonter à l'envers.";
          return r;
        },
        indice: `Remonte à l'envers. Avant de retirer ${euros(b)}, combien y avait-il ? Et avant d'ajouter ${euros(a)} ?`,
        correction: `Avant de retirer ${euros(b)} : ${nb(c)} + ${nb(b)} = ${nb(c + b)}. Avant d'ajouter ${euros(a)} : ${nb(c + b)} − ${nb(a)} = ${nb(x)}. Il y avait ${euros(x)}.`
      };
    }
  },
  /* ================= 8. Le grand soir ================= */
  {
    id: "carte-envolee", lien: "deux-achats", titre: "La carte s'est envolée !",
    generer() {
      const k = alea(3, 5), x = tirer(6.1, 9.8, 1), y = tirer(1.6, 3.4, 2), P1 = rr(x + k * y), P2 = rr(x + y);
      return tache(`Le vent a emporté la carte du soir, et tu ne connais plus les prix ! Deux commandes déjà payées vont t'aider.`, [
        { q: "Quel est le prix d'un soda ?", r: y, unite: "€", c: `La différence vient de ${k - 1} sodas : ${nb(P1)} − ${nb(P2)} = ${nb(P1 - P2)}, puis ${nb(P1 - P2)} ÷ ${k - 1} = ${nb(y)} €` },
        { q: "Quel est le prix d'une galette du chef ?", r: x, unite: "€", c: `${nb(P2)} − ${nb(y)} = ${nb(x)} €` }
      ], { figure: figureHtml("deux-tickets", ticket("Commande A", [["1 galette du chef", ""], [`${k} sodas`, ""]], euros(P1)).outerHTML + ticket("Commande B", [["1 galette du chef", ""], ["1 soda", ""]], euros(P2)).outerHTML),
        indice: "Compare les deux commandes : qu'est-ce qui change de l'une à l'autre ?", effet: [{ nom: "Service du soir", montant: rr(P1 + P2) }],
        pieges: [{ k: 0, v: P1 - P2, m: `c'est la différence entre les deux commandes. Elle correspond à ${k - 1} sodas.` }] });
    }
  },
  {
    id: "bilan-caisse", lien: "probleme-etapes", titre: "Le bénéfice de la journée",
    generer(etat) {
      const dep = etat.livre.filter(l => l.montant < 0), rec = etat.livre.filter(l => l.montant > 0);
      const D = rr(-sommeEuros(dep.map(l => l.montant))), R = sommeEuros(rec.map(l => l.montant));
      return tache(`La fête est finie. Tes recettes de la journée s'élèvent à <strong>${euros(R)}</strong>. Voici tes dépenses. Le bénéfice, c'est la différence entre les recettes et les dépenses.`, [
        { q: "Quel est le total des dépenses ?", r: D, unite: "€", c: `${dep.map(l => nb(-l.montant)).join(" + ")} = ${nb(D)} €`, og: `environ ${dep.map(l => Math.round(-l.montant)).join(" + ")} = ${dep.reduce((s, l) => s + Math.round(-l.montant), 0)}` },
        { q: "Quel est ton bénéfice ?", r: rr(R - D), unite: "€", c: `${nb(R)} − ${nb(D)} = ${nb(R - D)} €` }
      ], { figure: ticket("Dépenses", dep.map(l => [l.nom, euros(-l.montant)])), indice: "Additionne toutes les dépenses en alignant les virgules, puis fais une soustraction." });
    }
  }
];

/* ---------- La journée ---------- */
/* epreuves : une liste par épreuve, où l'on tire au hasard. En version courte, seule la première est jouée (la dernière, au grand soir). */
const MOMENTS = [
  { heure: "8 h", nom: "Le marché", epreuves: [["courses"], ["calcul-astucieux", "completer"]],
    intro: "Salut ! Moi, c'est Kenza. Je cuisine, tu comptes : les virgules et moi, on n'est pas toujours d'accord. On commence par les courses." },
  { heure: "9 h", nom: "La balance", epreuves: [["pesee"], ["placer-virgule", "produit-connu"]],
    intro: "Il nous faut des fruits bien mûrs. Fais toujours un ordre de grandeur avant de calculer : ça m'aurait évité bien des bêtises." },
  { heure: "10 h", nom: "La préparation", epreuves: [["portions"], ["lot-sirop"]],
    intro: "La pâte est prête ! Il faut la partager en parts bien égales." },
  { heure: "12 h", nom: "Le coup de feu", epreuves: [["tickets"], ["bon-ticket"]],
    intro: "Tout le monde arrive en même temps ! J'ai rempli les tickets un peu vite… Tu peux les contrôler d'un coup d'œil ?" },
  { heure: "14 h", nom: "Les commandes", epreuves: [["schema-commande"], ["voisin"]],
    intro: "Avant de calculer, demande-toi ce que l'on cherche. Un petit schéma en barres, et tout devient clair." },
  { heure: "16 h", nom: "La caisse", epreuves: [["commande"], ["grande-tablee"]],
    intro: "À toi le comptoir ! Encaisse, puis rends la monnaie sans te tromper." },
  { heure: "18 h", nom: "Le ticket taché", epreuves: [["ticket-tache"], ["fond-de-caisse"]],
    intro: "Oups… j'ai renversé la confiture sur les papiers. Tu peux retrouver ce qui est effacé ?" },
  { heure: "21 h", nom: "Le grand soir", epreuves: [["carte-envolee"], ["bilan-caisse"]],
    intro: "Le concert commence, c'est le dernier service. Ensuite, on compte ce qu'on a gagné !" }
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
