/* Cours interactif — Cercles et disques (6e) : figures, compas virtuel, constructions guidées et activités */
(function () {
  const { S, T, nb } = Diapo;
  const $ = s => document.querySelector(s);
  const C = { bleu: "#1f5fa8", vert: "#2e8b57", orange: "#d9822b", violet: "#6b5bb5", rouge: "#c4302b", jaune: "#d9a400", gris: "#8796aa", texte: "#1c2430", fonce: "#174a84", doux: "#5a6778" };
  const U = 50;               // pixels par centimètre dans les constructions
  const TAU = 2 * Math.PI, DEG = Math.PI / 180;

  /* ---------- petits outils ---------- */
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mul = (a, k) => [a[0] * k, a[1] * k];
  const unit = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
  const milieu = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const ang = (c, p) => Math.atan2(p[1] - c[1], p[0] - c[0]);
  const polar = (c, r, a) => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
  const f = x => x.toFixed(1);
  const cmTxt = (px, u = U) => nb(Math.round(px / u * 10) / 10);   // longueur arrondie au mm : "2,5"
  const alea = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const choisir = t => t[Math.floor(Math.random() * t.length)];
  const melanger = t => { for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };
  const fx = (x, d) => x.toFixed(d).replace(".", ",");
  function croix(g, X, coul = C.texte, s = 6) {
    return S("path", { d: `M${f(X[0] - s)},${f(X[1] - s)} L${f(X[0] + s)},${f(X[1] + s)} M${f(X[0] + s)},${f(X[1] - s)} L${f(X[0] - s)},${f(X[1] + s)}`, stroke: coul, "stroke-width": 2.5, "stroke-linecap": "round" }, g);
  }
  function nomPt(g, X, txt, dx = 14, dy = -16, attrs = {}) { return T(g, X[0] + dx, X[1] + dy, txt, { class: "lab gras", style: "font-style:italic;font-size:22px", ...attrs }); }
  function pt(g, X, nom, d = [14, -16], coul) { croix(g, X, coul || C.texte); if (nom) nomPt(g, X, nom, d[0], d[1], coul ? { fill: coul } : {}); }
  function seg(g, a, b, attrs = {}) { return S("line", { x1: f(a[0]), y1: f(a[1]), x2: f(b[0]), y2: f(b[1]), class: "ln", ...attrs }, g); }
  function cercle(g, c, r, attrs = {}) { return S("circle", { cx: f(c[0]), cy: f(c[1]), r: f(r), fill: "none", stroke: C.texte, "stroke-width": 2.5, ...attrs }, g); }
  function droite(g, a, b, attrs = {}) { const u = unit(sub(b, a)); return seg(g, add(a, mul(u, -1500)), add(a, mul(u, 1500)), attrs); }
  function arcD(c, r, a0, a1) {
    if (a1 - a0 >= TAU - 1e-6) return `M${f(c[0] + r)},${f(c[1])} A${f(r)},${f(r)} 0 1 1 ${f(c[0] - r)},${f(c[1])} A${f(r)},${f(r)} 0 1 1 ${f(c[0] + r)},${f(c[1])}`;
    const p = polar(c, r, a0), q = polar(c, r, a1);
    return `M${f(p[0])},${f(p[1])} A${f(r)},${f(r)} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${f(q[0])},${f(q[1])}`;
  }
  function angleDroit(g, X, u, s = 14) { // petit carré en X, entre la direction u et la direction perpendiculaire
    const n = [-u[1], u[0]], p = add(X, mul(u, s)), q = add(X, mul(n, s)), m = add(p, mul(n, s));
    return S("path", { d: `M${f(p[0])},${f(p[1])} L${f(m[0])},${f(m[1])} L${f(q[0])},${f(q[1])}`, fill: "none", stroke: C.texte, "stroke-width": 2 }, g);
  }
  function tiret(g, a, b, n = 1, coul = C.texte) { // codage de longueur au milieu de [ab]
    const m = milieu(a, b), u = unit(sub(b, a)), v = [-u[1], u[0]];
    for (let k = 0; k < n; k++) { const c = add(m, mul(u, (k - (n - 1) / 2) * 6)); seg(g, add(c, mul(v, -8)), add(c, mul(v, 8)), { style: `stroke:${coul};stroke-width:2.2` }); }
  }
  function interCercles(c1, r1, c2, r2) {
    const d = dist(c1, c2);
    if (d < 1e-9 || d > r1 + r2 + 1e-9 || d < Math.abs(r1 - r2) - 1e-9) return [];
    const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
    const u = unit(sub(c2, c1)), m = add(c1, mul(u, a)), n = [u[1], -u[0]];
    return [add(m, mul(n, h)), sub(m, mul(n, h))]; // le premier est « à gauche » de c1→c2 (au-dessus si c1 est à gauche)
  }
  const posSvg = (svg, e) => { const p = Diapo.point(svg, e); return [p.x, p.y]; }; // position en unités du viewBox
  const retour = (el, h, k) => { el.innerHTML = h || ""; el.classList.remove("ok", "ko"); if (k) el.classList.add(k); };
  const sansKbd = i => i.addEventListener("keydown", e => e.stopPropagation());
  function glisserSvg(svg, surPoint, fin) {
    let id = null;
    svg.addEventListener("pointerdown", e => { id = e.pointerId; svg.setPointerCapture(id); surPoint(posSvg(svg, e), true); });
    svg.addEventListener("pointermove", e => { if (e.pointerId === id) surPoint(posSvg(svg, e), false); });
    const stop = e => { if (e.pointerId === id) { id = null; fin && fin(); } };
    svg.addEventListener("pointerup", stop); svg.addEventListener("pointercancel", stop);
  }
  /* revoir une diapo (depuis un message) */
  const diapos = [...document.querySelectorAll(".slide")];
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-revoir]"); if (!b) return;
    const i = diapos.findIndex(s => s.id === b.dataset.revoir);
    if (i >= 0) document.querySelectorAll("#sommaire a")[i].click();
  });
  const revoir = (id, txt) => ` <button class="btn" data-revoir="${id}">${txt} ↩</button>`;

  /* ---------- calculatrice intégrée (expression avec π) ---------- */
  document.querySelectorAll(".calc").forEach(bloc => {
    const inp = bloc.querySelector("input"), out = bloc.querySelector("output");
    if (!inp) return;
    const calculer = () => {
      const v = typeof evaluerExpression === "function" ? evaluerExpression(inp.value) : NaN;
      out.textContent = isNaN(v) ? "calcul incorrect" : "= " + (Math.round(v * 1e6) / 1e6).toLocaleString("fr-FR", { maximumFractionDigits: 6, useGrouping: false });
    };
    inp.addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Enter") calculer(); });
    bloc.querySelectorAll("[data-ins]").forEach(b => b.addEventListener("click", () => { inp.value += " " + b.dataset.ins + " "; inp.focus(); }));
    bloc.querySelector("[data-egal]").addEventListener("click", calculer);
  });

  /* ---------- cases ∈ / ∉ révélées par étape ---------- */
  document.querySelectorAll("button.sym[data-rep]").forEach(b => {
    b.dataset.v = ""; b.textContent = "…";
    b.addEventListener("click", () => { if (b.disabled) return; b.dataset.v = b.dataset.v === "∈" ? "∉" : "∈"; b.textContent = b.dataset.v; });
  });
  function revelerSym(id) {
    Diapo.surEtape(id, k => document.querySelectorAll("#" + id + " button.sym[data-rep]").forEach(b => {
      if (k >= +b.dataset.rev) {
        const ok = b.dataset.v === b.dataset.rep;
        b.disabled = true; b.textContent = b.dataset.rep; b.classList.toggle("juste", ok); b.classList.toggle("revele", !ok);
      } else { b.disabled = false; b.textContent = b.dataset.v || "…"; b.classList.remove("juste", "revele"); }
    }));
  }

  /* =====================================================================
     COMPAS VIRTUEL — même maniement que celui de l'exerciseur :
     la pointe (gris) déplace le compas et s'accroche aux points ;
     la mine (bleu) règle l'écartement (au millimètre, ou exactement sur un point) ;
     la poignée ↻ (orange, à la charnière) fait tourner le compas : la mine trace.
     ===================================================================== */
  function Compas(svg, couche, traces, o) {
    const L = 130, RMAX = 2 * L - 12;
    const g = S("g", { class: "compas" }, couche);
    let P = o.depart[0].slice(), M = o.depart[1].slice();
    const live = S("path", { fill: "none", stroke: C.texte, "stroke-width": 2.2, "stroke-linecap": "round" }, traces);
    const b1 = S("line", { stroke: "#6b7686", "stroke-width": 6, "stroke-linecap": "round" }, g);
    const b2 = S("line", { stroke: "#8a95a5", "stroke-width": 6, "stroke-linecap": "round" }, g);
    const hP = S("g", { style: "cursor:move" }, g);
    S("circle", { r: 22, fill: "transparent" }, hP);
    S("circle", { r: 10, fill: "rgba(107,118,134,.3)", stroke: "#3d4654", "stroke-width": 1.5 }, hP);
    S("circle", { r: 2.5, fill: C.rouge }, hP);
    const hM = S("g", { style: "cursor:ew-resize" }, g);
    S("circle", { r: 22, fill: "transparent" }, hM);
    S("circle", { r: 9, fill: "rgba(31,95,168,.45)", stroke: C.bleu, "stroke-width": 2 }, hM);
    const hT = S("g", { style: "cursor:alias" }, g);
    S("circle", { r: 24, fill: "transparent" }, hT);
    S("circle", { r: 15, fill: C.orange, stroke: "#fff", "stroke-width": 2.5 }, hT);
    T(hT, 0, 1, "↻", { fill: "#fff", style: "font-size:19px;font-weight:700;pointer-events:none" });
    const ec = T(g, 0, 0, "", { class: "lab gras", fill: C.bleu, style: "font-size:15px;pointer-events:none;paint-order:stroke;stroke:#fff;stroke-width:5px;stroke-linejoin:round" });
    const H = () => { const d = dist(P, M), h = Math.sqrt(Math.max(L * L - d * d / 4, 40 * 40)); return [(P[0] + M[0]) / 2, (P[1] + M[1]) / 2 - h]; };
    function draw() {
      const h = H();
      b1.setAttribute("x1", f(P[0])); b1.setAttribute("y1", f(P[1])); b1.setAttribute("x2", f(h[0])); b1.setAttribute("y2", f(h[1]));
      b2.setAttribute("x1", f(M[0])); b2.setAttribute("y1", f(M[1])); b2.setAttribute("x2", f(h[0])); b2.setAttribute("y2", f(h[1]));
      hP.setAttribute("transform", `translate(${f(P[0])},${f(P[1])})`);
      hM.setAttribute("transform", `translate(${f(M[0])},${f(M[1])})`);
      hT.setAttribute("transform", `translate(${f(h[0])},${f(h[1])})`);
      ec.setAttribute("x", f(h[0])); ec.setAttribute("y", f(h[1] - 26)); ec.textContent = cmTxt(dist(P, M)) + " cm";
    }
    const aimant = (q, tol, sauf) => {
      let best = null, bd = tol;
      for (const X of o.pts()) { if (sauf && dist(X, sauf) < 1) continue; const d = dist(q, X); if (d < bd) { bd = d; best = X; } }
      return best;
    };
    /* un simple clic (sans glisser) sur une poignée compte comme un clic sur la figure :
       la mine posée sur une intersection ne doit pas empêcher d'y placer un point */
    function poignee(el, down, move, up) {
      let id = null, q0 = null, bouge = false;
      el.addEventListener("pointerdown", e => { e.stopPropagation(); e.preventDefault(); id = e.pointerId; el.setPointerCapture(id); q0 = posSvg(svg, e); bouge = false; down(q0); });
      el.addEventListener("pointermove", e => { if (e.pointerId !== id) return; e.stopPropagation(); const q = posSvg(svg, e); if (!isFinite(q[0]) || !isFinite(q[1])) return; if (!bouge && dist(q, q0) < 4) return; bouge = true; move(q); });
      const fin = e => { if (e.pointerId !== id) return; id = null; up && up(); if (!bouge && o.clic) o.clic(q0); };
      el.addEventListener("pointerup", fin); el.addEventListener("pointercancel", fin);
    }
    let off = [0, 0];
    poignee(hP, q => { off = sub(q, P); }, q => {
      let np = sub(q, off); const s = aimant(np, 14); if (s) np = s.slice();
      const v = sub(M, P); P = np; M = add(P, v); draw(); o.change();
    });
    poignee(hM, () => {}, q => {
      const s = aimant(q, 14, P);
      if (s && dist(s, P) <= RMAX && dist(s, P) > 5) M = s.slice();
      else {
        let d = Math.round(dist(P, q) / (U / 10)) * (U / 10);
        d = Math.min(RMAX, Math.max(U * 0.3, d));
        M = add(P, mul(unit(sub(q, P)), d));
      }
      draw(); o.change();
    });
    let tr = null;
    poignee(hT, q => { const a = ang(P, M); tr = { r: dist(P, M), a0: a, a1: a, cur: a, ref: ang(P, q) }; }, q => {
      const phi = ang(P, q); let d = phi - tr.ref;
      if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU;
      tr.ref = phi; tr.cur += d;
      tr.a0 = Math.min(tr.a0, tr.cur); tr.a1 = Math.max(tr.a1, tr.cur);
      if (tr.a1 - tr.a0 > TAU) { if (tr.cur >= tr.a1) tr.a0 = tr.a1 - TAU; else tr.a1 = tr.a0 + TAU; }
      M = polar(P, tr.r, tr.cur);
      live.setAttribute("d", arcD(P, tr.r, tr.a0, tr.a1)); draw();
    }, () => {
      live.setAttribute("d", "");
      if (tr && tr.a1 - tr.a0 > 3 * DEG) o.arc({ c: P.slice(), r: tr.r, a0: tr.a0, a1: tr.a1 });
      tr = null;
    });
    draw();
    return { get P() { return P; }, get r() { return dist(P, M); }, place(p, m) { P = p.slice(); M = m.slice(); draw(); } };
  }
  const dansArc = (a, phi, tol = 3 * DEG) => {
    if (a.a1 - a.a0 >= TAU - 0.01) return true;
    const t = ((phi - a.a0) % TAU + TAU) % TAU;
    return t <= a.a1 - a.a0 + tol || t >= TAU - tol;
  };

  /* =====================================================================
     CONSTRUCTION GUIDÉE : une liste d'étapes, chacune vérifiée.
     Types d'étapes :
       pointe {p}            : la pointe du compas est sur le point p
       ecart  {p, r | pt}    : pointe sur p, écartement r (en cm) ou égal à p–pt
       arc    {c, r|pt|rDe|rf, couvre(r, st) | plein} : arc(s) de centre c qui passent par les points voulus
       milieu {a, b, nom}    : placer le milieu (clic sur le segment, la règle graduée mesure)
       point  {nom, ou(st)}  : placer un point à une intersection
       ligne  {a, b, demi, seg} : tracer à la règle (clic sur deux points)
       surDroite {noms}      : placer des points sur la droite cfg.d
     ===================================================================== */
  function atelier(cfg) {
    const id = cfg.id, svg = $("#fig-" + id), liste = $("#" + id + "-etapes"), ret = $("#" + id + "-ret");
    svg.style.touchAction = "none";
    const E = cfg.etapes, N = E.length;
    let st, compas, L;
    const msg = (h, k) => retour(ret, h, k);
    const sansBalises = h => h.replace(/<[^>]+>/g, "");
    function init() {
      svg.innerHTML = "";
      L = { fond: S("g", {}, svg), arcs: S("g", {}, svg), dyn: S("g", {}, svg), vise: S("g", { style: "pointer-events:none" }, svg), sel: S("g", { style: "pointer-events:none" }, svg), pts: S("g", { style: "pointer-events:none" }, svg), comp: S("g", {}, svg) };
      st = { pts: {}, arcs: [], k: 0, sel: null, ctx: {}, n: 0 };
      for (const k in cfg.pts) st.pts[k] = cfg.pts[k].slice();
      cfg.decor && cfg.decor(L.fond, st);
      compas = Compas(svg, L.comp, L.arcs, { depart: cfg.depart, pts: () => Object.values(st.pts), change: surCompas, arc: surArc, clic: q => { const e = E[st.k]; if (e && e.t !== "arc" && e.t !== "pointe" && e.t !== "ecart") clic(q); } });
      liste.innerHTML = "";
      E.forEach(e => { const li = document.createElement("li"); li.innerHTML = e.txt; liste.appendChild(li); });
      maj(); msg(cfg.intro || "");
    }
    function dessinePts() {
      L.pts.innerHTML = "";
      for (const [n, X] of Object.entries(st.pts)) {
        if (n[0] === "_") { croix(L.pts, X, C.violet, 6); continue; }
        croix(L.pts, X);
        const o = (cfg.lab && cfg.lab[n]) || [14, -16];
        nomPt(L.pts, X, n.replace("'", "′"), o[0], o[1]);
      }
    }
    function maj() { [...liste.children].forEach((li, i) => { li.className = i < st.k ? "ok" : i === st.k ? "cur" : ""; }); dessinePts(); }
    function valide(i) {
      while (st.k <= i && st.k < N) { const e = E[st.k]; st.k++; e.apres && e.apres(st, L.dyn); }
      maj();
      if (st.k >= N) { cfg.fin && cfg.fin(L.dyn, st); msg(cfg.bravo, "ok"); return true; }
      return false;
    }
    const nomEn = X => { for (const [n, Y] of Object.entries(st.pts)) if (n[0] !== "_" && dist(X, Y) < 0.6) return n.replace("'", "′"); return null; };
    function okC(e) {
      if (dist(compas.P, st.pts[e.p]) > 0.5) return false;
      if (e.t === "pointe") return true;
      const rv = e.pt ? dist(st.pts[e.p], st.pts[e.pt]) : e.r * U;
      return Math.abs(compas.r - rv) < 0.6;
    }
    function surCompas() {
      let e = E[st.k], fait = null;
      while (e && (e.t === "pointe" || e.t === "ecart") && okC(e)) { fait = e; if (valide(st.k)) return; e = E[st.k]; }
      if (fait) msg("✓ " + (fait.ok || "C’est bien ça.") + (e ? " Étape suivante : " + sansBalises(e.txt) : ""), "ok");
    }
    function diag(e, i, arc) {
      const c = st.pts[e.c];
      if (dist(arc.c, c) > 0.6) {
        const n = nomEn(arc.c);
        return n ? `Ta pointe était sur ${n} : pour cet arc, il faut la piquer sur ${e.c}.` : `Ta pointe n’était sur aucun point : pique-la exactement sur ${e.c} (elle s’y accroche).`;
      }
      const prem = st.arcs.find(a => a.step === i);
      if (prem && Math.abs(arc.r - prem.r) > 0.6) return `Garde le même écartement que pour ton premier arc de centre ${e.c} (${cmTxt(prem.r)} cm).`;
      if (e.r != null && Math.abs(arc.r - e.r * U) > 0.6) return `Ton écartement était de ${cmTxt(arc.r)} cm : il faut ${nb(e.r)} cm${e.pourquoi ? ", " + e.pourquoi : ""}.`;
      if (e.pt && Math.abs(arc.r - dist(c, st.pts[e.pt])) > 0.6) return `Ton arc ne passe pas par ${e.pt.replace("'", "′")} : pose la mine exactement sur ${e.pt.replace("'", "′")} pour prendre l’écartement ${e.c}${e.pt.replace("'", "′")}.`;
      if (e.rDe != null && Math.abs(arc.r - st.ctx["r" + e.rDe]) > 0.6) return `Garde le même écartement qu’à l’étape ${e.rDe + 1} (${cmTxt(st.ctx["r" + e.rDe])} cm)${e.pourquoi ? " : " + e.pourquoi : ""}.`;
      if (e.rf) { const m = e.rf(arc.r, st); if (m) return m; }
      return null;
    }
    function couvert(e, i) {
      const arcs = st.arcs.filter(a => a.step === i); if (!arcs.length) return false;
      const c = st.pts[e.c], r = arcs[0].r;
      const cibles = e.plein ? Array.from({ length: 72 }, (_, k) => k * TAU / 72) : e.couvre(r, st).map(X => ang(c, X));
      return cibles.every(phi => arcs.some(a => dansArc(a, phi)));
    }
    const traitArc = (a, coul = C.texte) => S("path", { d: arcD(a.c, a.r, a.a0, a.a1), fill: "none", stroke: coul, "stroke-width": 2.2, "stroke-linecap": "round" }, L.arcs);
    function gommer(arc, m) {
      const el = S("path", { d: arcD(arc.c, arc.r, arc.a0, arc.a1), fill: "none", stroke: C.rouge, "stroke-width": 2.5, "stroke-dasharray": "6 6" }, L.arcs);
      el.style.transition = "opacity 1.2s ease .9s";
      requestAnimationFrame(() => requestAnimationFrame(() => { el.style.opacity = 0; }));
      setTimeout(() => el.remove(), 2400);
      msg(m + " <i>(Cet arc est gommé.)</i>", "ko");
    }
    function surArc(arc) {
      let i = st.k;
      while (i < N && (E[i].t === "pointe" || E[i].t === "ecart")) i++;
      const e = E[i];
      if (!e) { gommer(arc, "La construction est terminée : plus besoin de tracer."); return; }
      if (e.t !== "arc") { gommer(arc, "Pas d’arc pour l’instant. Suis l’étape en bleu : " + sansBalises(e.txt)); return; }
      const err = diag(e, i, arc);
      if (err) { gommer(arc, err); return; }
      arc.step = i; arc.el = traitArc(arc); st.arcs.push(arc); st.ctx["r" + i] = arc.r;
      if (couvert(e, i)) { if (!valide(i)) msg("✓ " + (e.ok || "Bien !") + (E[st.k] ? " Étape suivante : " + sansBalises(E[st.k].txt) : ""), "ok"); }
      else msg(e.plein ? "Le centre et l’écartement sont bons… continue de tourner pour faire un tour complet." : (e.encore || "Le centre et l’écartement sont bons, mais ton arc est trop court : il doit passer là où les arcs vont se couper. Continue de tourner."));
    }
    function gommerDernier() {
      const a = st.arcs[st.arcs.length - 1];
      if (!a) { msg("Il n’y a pas d’arc à gommer."); return; }
      if (a.step < st.k) { msg("Ce dernier arc fait partie d’une étape déjà validée : pour tout reprendre, clique sur « Recommencer »."); return; }
      st.arcs.pop(); a.el.remove(); msg("Arc gommé.");
    }
    /* règle graduée : position du clic sur [ab], au millimètre */
    function posMilieu(e, q) {
      const a = st.pts[e.a], b = st.pts[e.b], ab = dist(a, b), u = unit(sub(b, a));
      const v = sub(q, a), t0 = v[0] * u[0] + v[1] * u[1], perp = Math.abs(v[0] * u[1] - v[1] * u[0]);
      if (perp > 18 || t0 < -12 || t0 > ab + 12) return null;
      const t = Math.min(ab, Math.max(0, Math.round(t0 / (U / 10)) * (U / 10)));
      return { X: add(a, mul(u, t)), t, ab, u };
    }
    function projD(q) { const [a, b] = cfg.d, u = unit(sub(b, a)), v = sub(q, a), t = v[0] * u[0] + v[1] * u[1], X = add(a, mul(u, t)); return { X, d: dist(X, q) }; }
    function survol(q) {
      L.vise.innerHTML = "";
      const e = E[st.k]; if (!e) return;
      if (e.t === "milieu") {
        const p = posMilieu(e, q); if (!p) return;
        const a = st.pts[e.a], n = [p.u[1], -p.u[0]];
        seg(L.vise, add(p.X, mul(n, -12)), add(p.X, mul(n, 12)), { style: `stroke:${C.bleu};stroke-width:3` });
        const m1 = add(milieu(a, p.X), mul(n, 22)), m2 = add(milieu(p.X, st.pts[e.b]), mul(n, 22));
        T(L.vise, m1[0], m1[1], cmTxt(p.t) + " cm", { class: "lab gras", fill: C.bleu, style: "font-size:16px" });
        T(L.vise, m2[0], m2[1], cmTxt(p.ab - p.t) + " cm", { class: "lab gras", fill: C.bleu, style: "font-size:16px" });
      } else if (e.t === "surDroite") {
        const p = projD(q); if (p.d > 16) return;
        croix(L.vise, p.X, C.bleu);
      }
    }
    function traceLigne(e) {
      const a = st.pts[e.a], b = st.pts[e.b], u = unit(sub(b, a));
      const p1 = e.seg || e.demi ? a : add(a, mul(u, -1500)), p2 = e.seg ? b : add(a, mul(u, 1500));
      S("line", { x1: f(p1[0]), y1: f(p1[1]), x2: f(p2[0]), y2: f(p2[1]), stroke: e.coul || C.violet, "stroke-width": e.seg ? 2.5 : 3, "stroke-linecap": "round" }, L.dyn);
    }
    function clic(q) {
      const e = E[st.k]; if (!e) return;
      if (e.t === "milieu") {
        const p = posMilieu(e, q);
        if (!p) { msg(`Clique sur le segment [${e.a}${e.b}] pour y placer ${e.nom}.`, "ko"); return; }
        if (Math.abs(p.t - p.ab / 2) < 0.5) { st.pts[e.nom] = p.X; L.vise.innerHTML = ""; if (!valide(st.k)) msg(`✓ ${e.a}${e.nom} = ${cmTxt(p.t)} cm et ${e.nom}${e.b} = ${cmTxt(p.ab - p.t)} cm : ${e.nom} est bien le milieu de [${e.a}${e.b}]. Étape suivante : ${sansBalises(E[st.k].txt)}`, "ok"); }
        else msg(`Ici, tu es à ${cmTxt(p.t)} cm de ${e.a} et à ${cmTxt(p.ab - p.t)} cm de ${e.b} : ce n’est pas le milieu. [${e.a}${e.b}] mesure ${cmTxt(p.ab)} cm, donc le milieu est à ${nb(p.ab / 2 / U)} cm de chaque extrémité.`, "ko");
      } else if (e.t === "point") {
        const X = e.ou(st);
        if (dist(q, X) < 18) { st.pts[e.nom] = X; if (!valide(st.k)) msg("✓ " + (e.ok || `Le point ${e.nom} est placé.`) + " Étape suivante : " + sansBalises(E[st.k].txt), "ok"); }
        else msg(e.rate || `Clique exactement à l’intersection des deux arcs pour placer ${e.nom.replace("'", "′")}.`, "ko");
      } else if (e.t === "ligne") {
        let best = null, bd = 18;
        for (const [n, X] of Object.entries(st.pts)) { const d = dist(q, X); if (d < bd) { bd = d; best = n; } }
        if (!best) { msg("Pour poser la règle, clique sur un point (une croix)."); return; }
        if (best !== e.a && best !== e.b) { msg(e.rate || "Ce point ne convient pas pour ce tracé.", "ko"); return; }
        if (!st.sel || st.sel === best) {
          st.sel = best; L.sel.innerHTML = "";
          S("circle", { cx: f(st.pts[best][0]), cy: f(st.pts[best][1]), r: 13, fill: "none", stroke: C.bleu, "stroke-width": 3 }, L.sel);
          msg("La règle passe par ce point : clique sur le deuxième point."); return;
        }
        st.sel = null; L.sel.innerHTML = "";
        traceLigne(e); if (!valide(st.k)) msg("✓ " + (e.ok || "Tracé !") + " Étape suivante : " + sansBalises(E[st.k].txt), "ok");
      } else if (e.t === "surDroite") {
        const p = projD(q);
        if (p.d > 16) { msg("Clique sur la droite (d) pour y placer le point.", "ko"); return; }
        if (e.noms.slice(0, st.n).some(n => dist(st.pts[n], p.X) < 1.5 * U)) { msg("Place ce point plus loin du premier (au moins 1,5 cm).", "ko"); return; }
        if (e.proche && dist(p.X, st.pts[e.proche]) > e.max) { msg(`Place ce point un peu plus près de ${e.proche} : sinon le compas ne pourra pas s’ouvrir assez.`, "ko"); return; }
        st.pts[e.noms[st.n]] = p.X; st.n++;
        if (st.n >= e.noms.length) { if (!valide(st.k)) msg("✓ " + (e.ok || "Points placés.") + " Étape suivante : " + sansBalises(E[st.k].txt), "ok"); }
        else { maj(); msg(`Point ${e.noms[st.n - 1]} placé. Place maintenant le point ${e.noms[st.n]}.`); }
      } else msg("Pour cette étape, on se sert du compas : fais glisser sa pointe, sa mine ou sa poignée ↻.");
    }
    function solution() {
      st.sel = null; L.sel.innerHTML = ""; L.vise.innerHTML = "";
      let garde = 0;
      while (st.k < N && garde++ < 40) {
        const e = E[st.k], i = st.k;
        if (e.t === "pointe" || e.t === "ecart") {
          const c = st.pts[e.p];
          compas.place(c, e.pt ? st.pts[e.pt] : add(c, [e.t === "ecart" ? e.r * U : compas.r, 0]));
        } else if (e.t === "arc") {
          const c = st.pts[e.c], prev = st.arcs.find(a => a.step === i);
          const r = prev ? prev.r : e.r != null ? e.r * U : e.pt ? dist(c, st.pts[e.pt]) : e.rDe != null ? st.ctx["r" + e.rDe] : e.rSol * U;
          const arcs = e.plein ? [{ c, r, a0: 0, a1: TAU }] : e.couvre(r, st).map(X => { const p = ang(c, X); return { c, r, a0: p - 0.35, a1: p + 0.35 }; });
          arcs.forEach(a => { a.step = i; a.el = traitArc(a); st.arcs.push(a); });
          st.ctx["r" + i] = r; compas.place(c, polar(c, r, arcs[arcs.length - 1].a1));
        } else if (e.t === "milieu") st.pts[e.nom] = milieu(st.pts[e.a], st.pts[e.b]);
        else if (e.t === "point") st.pts[e.nom] = e.ou(st);
        else if (e.t === "ligne") traceLigne(e);
        else if (e.t === "surDroite") { e.sol.forEach((X, k) => { if (k >= st.n) st.pts[e.noms[k]] = X.slice(); }); st.n = e.noms.length; }
        valide(i);
      }
      msg(cfg.bravo + " <i>(Clique sur « Recommencer » pour la faire toi-même.)</i>", "ok");
    }
    svg.addEventListener("pointerdown", e => { if (e.target.closest(".compas")) return; clic(posSvg(svg, e)); });
    svg.addEventListener("pointermove", e => { if (e.buttons && e.target.closest(".compas")) return; survol(posSvg(svg, e)); });
    svg.addEventListener("pointerleave", () => { L.vise.innerHTML = ""; });
    $("#" + id + "-gom").addEventListener("click", gommerDernier);
    $("#" + id + "-raz").addEventListener("click", init);
    $("#" + id + "-sol").addEventListener("click", solution);
    init();
  }

  /* ================= TITRE ================= */
  (function () {
    const svg = $("#fig-titre"), A = [250, 230];
    S("ellipse", { cx: 250, cy: 330, rx: 230, ry: 70, fill: "rgba(255,255,255,.07)" }, svg);
    S("rect", { x: 238, y: 170, width: 24, height: 70, rx: 5, fill: "#8a5a3c" }, svg);
    [[250, 130, 62], [205, 160, 45], [295, 160, 45], [250, 175, 48]].forEach(([x, y, r]) => S("circle", { cx: x, cy: y, r, fill: "#3f9a63" }, svg));
    const X = [418, 330];
    S("line", { x1: A[0], y1: A[1] + 10, x2: X[0], y2: X[1], stroke: "#ffd65c", "stroke-width": 3, "stroke-dasharray": "8 7" }, svg);
    T(svg, (A[0] + X[0]) / 2 + 18, (A[1] + X[1]) / 2 - 6, "3 m", { class: "lab gras", fill: "#ffd65c", style: "font-size:24px" });
    croix(svg, X, "#ffd65c", 10);
    [[90, 300], [150, 390], [330, 400], [380, 250]].forEach(([x, y]) => T(svg, x, y, "?", { class: "lab gras", fill: "rgba(255,255,255,.55)", style: "font-size:34px" }));
  })();

  /* ================= À TOI : LES POINTS À 3 CM ================= */
  (function () {
    const svg = $("#fig-points"), O = [310, 290], u = 60;   // ici 1 cm = 60 px
    const fond = S("g", {}, svg);
    S("circle", { cx: O[0], cy: O[1], r: 3 * u, fill: "rgba(217,130,43,.16)", "data-step": 2 }, fond);
    S("circle", { cx: O[0], cy: O[1], r: 3 * u, fill: "none", stroke: C.vert, "stroke-width": 4, class: "draw", pathLength: 1, "data-step": 1, transform: `rotate(-90 ${O[0]} ${O[1]})` }, fond);
    const traces = S("g", {}, svg), vise = S("g", { style: "pointer-events:none" }, svg);
    pt(svg, O, "O", [-16, -16]);
    const lec = T(svg, 20, 28, "", { class: "lab gras", "text-anchor": "start", style: "font-size:24px" });
    let verts = 0;
    const cpt = $("#pts-cpt");
    const d1 = q => Math.round(dist(O, q) / u * 10) / 10;
    const coul = d => d === 3 ? C.vert : d < 3 ? C.orange : C.rouge;
    svg.addEventListener("pointermove", e => {
      const q = posSvg(svg, e), d = d1(q);
      vise.innerHTML = "";
      seg(vise, O, q, { style: `stroke:${coul(d)};stroke-width:2;stroke-dasharray:6 5` });
      S("circle", { cx: f(q[0]), cy: f(q[1]), r: 6, fill: "none", stroke: coul(d), "stroke-width": 2.5 }, vise);
      lec.textContent = "OM = " + nb(d) + " cm"; lec.style.fill = coul(d);
    });
    svg.addEventListener("pointerleave", () => { vise.innerHTML = ""; });
    svg.addEventListener("pointerdown", e => {
      const q = posSvg(svg, e), d = d1(q);
      S("circle", { cx: f(q[0]), cy: f(q[1]), r: 6.5, fill: coul(d), stroke: "#fff", "stroke-width": 1.5 }, traces);
      if (d === 3) verts++;
      cpt.textContent = "Points à 3 cm : " + verts;
    });
    $("#pts-eff").addEventListener("click", () => { traces.innerHTML = ""; verts = 0; cpt.textContent = "Points à 3 cm : 0"; });
  })();

  /* ================= DÉFINITIONS ================= */
  (function () {
    const svg = $("#fig-def"), O1 = [160, 270], O2 = [460, 270], r = 120;
    cercle(svg, O1, r, { stroke: C.bleu, "stroke-width": 4 });
    pt(svg, O1, "O", [-16, -16]); seg(svg, O1, polar(O1, r, -30 * DEG), { style: "stroke-width:2" });
    T(svg, O1[0] + 62, O1[1] - 54, "r", { class: "lab gras", style: "font-style:italic;font-size:22px" });
    T(svg, O1[0], O1[1] + r + 40, "cercle", { class: "lab gras", fill: C.bleu, style: "font-size:24px" });
    T(svg, O1[0], O1[1] + r + 68, "une ligne : le bord", { class: "lab petit" });
    const g = S("g", { "data-step": 1 }, svg);
    S("circle", { cx: O2[0], cy: O2[1], r, fill: "rgba(217,130,43,.35)", stroke: C.orange, "stroke-width": 4 }, g);
    pt(g, O2, "O", [-16, -16]); seg(g, O2, polar(O2, r, -30 * DEG), { style: "stroke-width:2" });
    T(g, O2[0] + 62, O2[1] - 54, "r", { class: "lab gras", style: "font-style:italic;font-size:22px" });
    T(g, O2[0], O2[1] + r + 40, "disque", { class: "lab gras", fill: C.orange, style: "font-size:24px" });
    T(g, O2[0], O2[1] + r + 68, "une surface : le cercle et son intérieur", { class: "lab petit" });
  })();

  /* ================= VOCABULAIRE ================= */
  (function () {
    const svg = $("#fig-vocab"), O = [310, 290], R = 200;
    const P = a => polar(O, R, a * DEG);
    cercle(svg, O, R);
    const g4 = S("g", { "data-step": 4 }, svg);
    S("path", { d: arcD(O, R, -112 * DEG, -68 * DEG), fill: "none", stroke: C.violet, "stroke-width": 9, "stroke-linecap": "round", opacity: .8 }, g4);
    T(g4, P(-90)[0], P(-90)[1] - 26, "arc", { class: "lab gras", fill: C.violet });
    const g1 = S("g", { "data-step": 1 }, svg); seg(g1, O, P(32), { style: `stroke:${C.rouge};stroke-width:5` });
    const g2 = S("g", { "data-step": 2 }, svg); seg(g2, P(150), P(95), { style: `stroke:${C.vert};stroke-width:5` });
    const g3 = S("g", { "data-step": 3 }, svg); seg(g3, P(178), P(-2), { style: `stroke:${C.bleu};stroke-width:5` });
    const g5 = S("g", { "data-step": 5 }, svg);
    T(g5, (O[0] + P(178)[0]) / 2, P(178)[1] - 22, "r", { class: "lab gras", fill: C.bleu, style: "font-style:italic;font-size:24px" });
    T(g5, (O[0] + P(-2)[0]) / 2, P(-2)[1] - 24, "r", { class: "lab gras", fill: C.bleu, style: "font-style:italic;font-size:24px" });
    T(g5, O[0], 545, "diamètre = rayon + rayon = 2 × r", { class: "lab gras", fill: C.bleu });
    const noms = [["A", 32], ["B", 178], ["C", -2], ["D", 150], ["E", 95], ["F", -112], ["G", -68]];
    noms.forEach(([n, a]) => { const X = P(a); croix(svg, X); const Y = polar(O, R + 26, a * DEG); nomPt(svg, Y, n, 0, 0); });
    pt(svg, O, "O", [-6, -20]);
  })();

  /* ================= VOCABULAIRE : EXEMPLE ================= */
  (function () {
    const svg = $("#fig-vocex"), K = [310, 290], R = 190, P = a => polar(K, R, a * DEG);
    cercle(svg, K, R);
    seg(svg, K, P(-10)); seg(svg, P(-115), P(65)); seg(svg, P(195), P(145));
    [["R", -115], ["S", 65], ["T", -10], ["U", 195], ["V", 145]].forEach(([n, a]) => { croix(svg, P(a)); nomPt(svg, polar(K, R + 26, a * DEG), n, 0, 0); });
    pt(svg, K, "K", [-4, -22]);
  })();

  /* ================= À TOI : VOCABULAIRE ================= */
  (function () {
    const svg = $("#fig-vocjeu"), O = [310, 290], R = 200;
    const q$ = $("#vj-q"), ret = $("#vj-ret"), choix = $("#vj-choix"), blocL = $("#vj-long"), rep = $("#vj-rep");
    let q = null, n = 0, juste = 0, rep1 = false;
    const LETTRES = "ABDEFGHLNPST".split("");
    function dessin(q, corr) {
      svg.innerHTML = "";
      cercle(svg, O, R);
      pt(svg, O, "O", [-16, -18]);
      if (q.type === "long") {
        const X = polar(O, R, -25 * DEG), Y = polar(O, R, 155 * DEG);
        if (q.donne === "r") { seg(svg, O, X, { style: `stroke:${C.rouge};stroke-width:4` }); T(svg, (O[0] + X[0]) / 2 + 10, (O[1] + X[1]) / 2 - 22, nb(q.v) + " cm", { class: "lab gras", fill: C.rouge }); }
        else { seg(svg, Y, X, { style: `stroke:${C.bleu};stroke-width:4` }); T(svg, O[0] + 30, O[1] + 34, nb(q.v) + " cm", { class: "lab gras", fill: C.bleu }); }
        return;
      }
      seg(svg, q.X, q.Y, { style: `stroke:${C.violet};stroke-width:5` });
      [[q.X, q.nx], [q.Y, q.ny]].forEach(([Z, nZ]) => {
        if (nZ === "O") return;
        croix(svg, Z);
        const a = ang(O, Z), d = dist(O, Z);
        const L = d > 4 ? polar(O, d + 26, a) : [Z[0] + 18, Z[1] - 18];
        nomPt(svg, L, nZ, 0, 0);
        if (corr) S("circle", { cx: f(Z[0]), cy: f(Z[1]), r: 13, fill: "none", stroke: Math.abs(d - R) < 1 ? C.vert : C.rouge, "stroke-width": 3 }, svg);
      });
      if (corr && q.nx !== "O") S("circle", { cx: O[0], cy: O[1], r: 13, fill: "none", stroke: q.parO ? C.vert : C.rouge, "stroke-width": 3, "stroke-dasharray": q.parO ? "" : "4 4" }, svg);
    }
    function nouvelle() {
      n++; rep1 = false; retour(ret, "");
      if (n % 3 === 0) {
        const v = choisir([2.5, 3, 3.5, 4.5, 5, 6, 7.5]), donne = choisir(["r", "D"]);
        q = { type: "long", donne, v: donne === "r" ? v : 2 * v, att: donne === "r" ? 2 * v : v };
        q$.innerHTML = donne === "r" ? `Ce cercle a un <b>rayon</b> de ${nb(q.v)} cm. Combien mesure son <b>diamètre</b> ?` : `Ce cercle a un <b>diamètre</b> de ${nb(q.v)} cm. Combien mesure son <b>rayon</b> ?`;
        $("#vj-lab").textContent = donne === "r" ? "D" : "r"; rep.value = "";
        choix.style.display = "none"; blocL.style.display = "flex";
        dessin(q); setTimeout(() => rep.focus({ preventScroll: true }), 50); return;
      }
      choix.style.display = ""; blocL.style.display = "none";
      choix.querySelectorAll(".btn").forEach(b => { b.disabled = false; b.classList.remove("bon", "mauvais"); });
      const [nx, ny] = melanger(LETTRES.slice()).slice(0, 2);
      const t = choisir(["rayon", "corde", "diametre", "rayon", "corde", "diametre", "a1", "a2", "a3", "a4"]);
      const a = Math.random() * TAU, P = (r, b) => polar(O, r, b);
      if (t === "rayon") q = { X: O, Y: P(R, a), nx: "O", ny, rep: "rayon" };
      else if (t === "diametre") q = { X: P(R, a), Y: P(R, a + Math.PI), nx, ny, rep: "diametre", parO: true };
      else if (t === "corde") { const d = (alea(50, 140) * (Math.random() < .5 ? 1 : -1)) * DEG; q = { X: P(R, a), Y: P(R, a + d), nx, ny, rep: "corde" }; }
      else if (t === "a1") q = { X: O, Y: P(R * 0.58, a), nx: "O", ny, rep: "aucun", pourquoi: `Le point ${ny} n’est pas sur le cercle : [O${ny}] est plus court qu’un rayon.` };
      else if (t === "a2") q = { X: P(R, a), Y: P(R * 0.62, a + alea(60, 120) * DEG), nx, ny, rep: "aucun", pourquoi: `Le point ${ny} n’est pas sur le cercle : ce n’est pas une corde.` };
      else if (t === "a3") q = { X: P(R * 0.74, a), Y: P(R * 0.74, a + Math.PI), nx, ny, rep: "aucun", parO: true, pourquoi: `Il passe par le centre, mais ${nx} et ${ny} ne sont pas sur le cercle : ce n’est pas un diamètre.` };
      else q = { X: P(R, a), Y: P(R * 1.32, a + alea(40, 80) * DEG), nx, ny, rep: "aucun", pourquoi: `Le point ${ny} est en dehors du cercle : ce n’est pas une corde.` };
      q.nom = q.nx === "O" ? "O" + q.ny : q.nx + q.ny;
      q$.innerHTML = `Le segment <b>[${q.nom}]</b> est-il un rayon, une corde, un diamètre… ou rien de tout ça ?`;
      dessin(q);
    }
    const EXPL = {
      rayon: s => `[${s}] joint le centre O à un point du cercle : c’est un <b>rayon</b>.`,
      corde: s => `Les deux extrémités de [${s}] sont sur le cercle et il ne passe pas par O : c’est une <b>corde</b>.`,
      diametre: s => `Les deux extrémités de [${s}] sont sur le cercle et il passe par le centre O : c’est un <b>diamètre</b>.`
    };
    const PIEGE = {
      "diametre>corde": "Presque ! C’est bien une corde… mais elle passe par le centre : le mot exact est « diamètre ».",
      "corde>diametre": "Regarde le centre O : ce segment ne passe pas par O, ce n’est donc pas un diamètre.",
      "rayon>corde": "Une de ses extrémités est le centre O, pas un point du cercle.",
      "rayon>diametre": "Un diamètre traverse tout le cercle, d’un bord à l’autre. Ici, le segment s’arrête au centre O.",
      "corde>rayon": "Un rayon part du centre O. Ici, aucune extrémité n’est le centre.",
      "diametre>rayon": "Il passe par le centre, mais ne s’arrête pas au centre : il va d’un bord à l’autre.",
      "aucun>rayon": "Vérifie que les deux extrémités sont au bon endroit.", "aucun>corde": "Vérifie que les deux extrémités sont sur le cercle.",
      "aucun>diametre": "Vérifie que les deux extrémités sont sur le cercle.",
      "rayon>aucun": "Regarde mieux : O est le centre et l’autre extrémité est sur le cercle.", "corde>aucun": "Regarde mieux : les deux extrémités sont sur le cercle.",
      "diametre>aucun": "Regarde mieux : les deux extrémités sont sur le cercle, et il passe par O."
    };
    function score(ok) { if (!rep1) { rep1 = true; if (ok) juste++; } $("#vj-score").textContent = `Réussi du premier coup : ${juste} sur ${n}.`; }
    choix.querySelectorAll(".btn").forEach(b => b.addEventListener("click", () => {
      if (!q || q.type === "long") return;
      const c = b.dataset.r, ok = c === q.rep;
      choix.querySelectorAll(".btn").forEach(x => { x.disabled = true; x.classList.toggle("bon", x.dataset.r === q.rep); x.classList.toggle("mauvais", x === b && !ok); });
      const expl = q.rep === "aucun" ? q.pourquoi + " Ce n’est ni un rayon, ni une corde, ni un diamètre." : EXPL[q.rep](q.nom);
      retour(ret, ok ? "✓ " + expl : (PIEGE[q.rep + ">" + c] || "") + " " + expl + revoir("s-vocab", "Revoir le vocabulaire"), ok ? "ok" : "ko");
      score(ok); dessin(q, true);
    }));
    function verifL() {
      const x = parseFloat(rep.value.replace(",", ".").replace(/\s|cm/g, ""));
      if (isNaN(x)) { retour(ret, "Écris un nombre.", "ko"); return; }
      const ok = Math.abs(x - q.att) < 1e-9;
      let m;
      if (ok) m = q.donne === "r" ? `✓ D = 2 × ${nb(q.v)} cm = ${nb(q.att)} cm : le diamètre est le double du rayon.` : `✓ r = ${nb(q.v)} cm ÷ 2 = ${nb(q.att)} cm : le rayon est la moitié du diamètre.`;
      else if (q.donne === "r" && Math.abs(x - q.v / 2) < 1e-9) m = "Tu as divisé par 2 : c’est le contraire ! Le diamètre est le <b>double</b> du rayon : D = 2 × r.";
      else if (q.donne === "D" && Math.abs(x - q.v * 2) < 1e-9) m = "Tu as multiplié par 2 : c’est le contraire ! Le rayon est la <b>moitié</b> du diamètre : r = D ÷ 2.";
      else if (Math.abs(x - q.v) < 1e-9) m = "Le rayon et le diamètre n’ont pas la même longueur : un diamètre, c’est deux rayons mis bout à bout.";
      else m = q.donne === "r" ? "Le diamètre est le double du rayon : D = 2 × r." : "Le rayon est la moitié du diamètre : r = D ÷ 2.";
      retour(ret, m + (ok ? "" : revoir("s-vocab", "Revoir le vocabulaire")), ok ? "ok" : "ko");
      score(ok);
    }
    $("#vj-ok").addEventListener("click", verifL);
    rep.addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Enter") verifL(); });
    $("#vj-new").addEventListener("click", nouvelle);
    nouvelle();
  })();

  /* ================= APPARTENANCE ================= */
  (function () {
    const svg = $("#fig-app"), O = [310, 310], u = 55, r = 3 * u;
    S("circle", { cx: O[0], cy: O[1], r, fill: "rgba(217,130,43,.12)" }, svg);
    cercle(svg, O, r, { stroke: C.bleu, "stroke-width": 3.5 });
    T(svg, O[0] - r * 0.8, O[1] - r * 0.8, "𝒞", { class: "lab gras", fill: C.bleu, style: "font-size:26px" });
    T(svg, O[0] - 70, O[1] + 64, "𝒟", { class: "lab gras", fill: C.orange, style: "font-size:26px" });
    pt(svg, O, "O", [-16, -16]);
    [["A", 3, -40, 1], ["B", 2.5, 160, 2], ["E", 4.1, 62, 3]].forEach(([n, d, a, k]) => {
      const g = S("g", { "data-step": k }, svg), X = polar(O, d * u, a * DEG);
      seg(g, O, X, { style: `stroke:${C.doux};stroke-width:1.5;stroke-dasharray:5 4` });
      pt(g, X, n, [16, -14], C.violet);
    });
    const lien = S("line", { stroke: C.texte, "stroke-width": 2, "stroke-dasharray": "6 5" }, svg);
    const gM = S("g", { style: "cursor:grab" }, svg);
    S("circle", { r: 22, fill: "transparent" }, gM);
    S("circle", { r: 8, fill: C.rouge, stroke: "#fff", "stroke-width": 2 }, gM);
    const nM = T(gM, 16, -18, "M", { class: "lab gras", style: "font-style:italic;font-size:22px" });
    const l1 = T(svg, 20, 30, "", { class: "lab gras", "text-anchor": "start", style: "font-size:24px" });
    const l2 = T(svg, 20, 64, "", { class: "lab gras", "text-anchor": "start", style: "font-size:24px" });
    let M = [440, 190];
    function maj() {
      const d = Math.round(dist(O, M) / u * 10) / 10;
      gM.setAttribute("transform", `translate(${f(M[0])},${f(M[1])})`);
      lien.setAttribute("x1", O[0]); lien.setAttribute("y1", O[1]); lien.setAttribute("x2", f(M[0])); lien.setAttribute("y2", f(M[1]));
      l1.textContent = `OM = ${nb(d)} cm ${d === 3 ? "= r" : d < 3 ? "< r" : "> r"}`;
      l2.textContent = `M ${d === 3 ? "∈" : "∉"} 𝒞     M ${d <= 3 ? "∈" : "∉"} 𝒟`;
      l2.style.fill = d === 3 ? C.vert : d < 3 ? C.orange : C.rouge;
    }
    glisserSvg(svg, q => {
      if (Math.abs(dist(O, q) - r) < 4) q = polar(O, r, ang(O, q)); // s'aimante sur le cercle
      M = [Math.min(600, Math.max(20, q[0])), Math.min(560, Math.max(90, q[1]))]; maj();
    });
    maj();
    revelerSym("s-app");
  })();

  /* ================= À TOI : APPARTENANCE ================= */
  (function () {
    const svg = $("#fig-appjeu"), O = [310, 300], u = 42;
    const bC = $("#aj-c"), bD = $("#aj-d"), ret = $("#aj-ret");
    let q, n = 0, juste = 0, fait = false;
    [bC, bD].forEach(b => b.addEventListener("click", () => { if (fait) return; b.dataset.v = b.dataset.v === "∈" ? "∉" : "∈"; b.textContent = b.dataset.v; }));
    function dessin(montre) {
      svg.innerHTML = "";
      S("circle", { cx: O[0], cy: O[1], r: q.r * u, fill: "rgba(217,130,43,.12)" }, svg);
      cercle(svg, O, q.r * u, { stroke: C.bleu, "stroke-width": 3 });
      pt(svg, O, "O", [-16, -16]);
      const R = polar(O, q.r * u, 200 * DEG); seg(svg, O, R, { style: "stroke-width:1.5" });
      T(svg, (O[0] + R[0]) / 2, (O[1] + R[1]) / 2 + 20, nb(q.r) + " cm", { class: "lab gras", fill: C.bleu, style: "font-size:17px" });
      if (!montre) return;
      const M = polar(O, q.om * u, -35 * DEG);
      seg(svg, O, M, { style: `stroke:${C.rouge};stroke-width:2.5` });
      pt(svg, M, "M", [16, -14], C.rouge);
      T(svg, (O[0] + M[0]) / 2 + 26, (O[1] + M[1]) / 2 + 6, nb(q.om) + " cm", { class: "lab gras", fill: C.rouge, style: "font-size:17px" });
    }
    function nouvelle() {
      n++; fait = false; retour(ret, "");
      const r = choisir([2, 2.5, 3, 3.5, 4, 4.5]), cas = choisir(["eq", "lt", "gt", "eq", "lt", "gt"]), mm = Math.random() < .35;
      const om = cas === "eq" ? r : cas === "lt" ? Math.round((r - choisir([0.3, 0.5, 0.8, 1, 1.5].filter(x => x < r - 0.5))) * 10) / 10 : Math.round((r + choisir([0.2, 0.5, 0.8, 1.2, 1.5])) * 10) / 10;
      q = { r, om, cas, mm };
      $("#aj-q").innerHTML = `𝒞 et 𝒟 sont le cercle et le disque de centre O et de rayon <b>${nb(r)} cm</b>. On sait que <b>OM = ${mm ? nb(Math.round(om * 10)) + " mm" : nb(om) + " cm"}</b>. Complète avec ∈ ou ∉.`;
      [bC, bD].forEach(b => { b.dataset.v = ""; b.textContent = "…"; b.classList.remove("juste", "faux"); });
      dessin(false);
    }
    $("#aj-ok").addEventListener("click", () => {
      if (fait) return;
      const vC = bC.dataset.v, vD = bD.dataset.v;
      if (!vC || !vD) { retour(ret, "Choisis ∈ ou ∉ dans les deux cases (clique dessus).", "ko"); return; }
      const aC = q.cas === "eq" ? "∈" : "∉", aD = q.cas === "gt" ? "∉" : "∈", ok = vC === aC && vD === aD;
      bC.classList.toggle("juste", vC === aC); bC.classList.toggle("faux", vC !== aC);
      bD.classList.toggle("juste", vD === aD); bD.classList.toggle("faux", vD !== aD);
      const unite = q.mm ? `Attention aux unités : ${nb(Math.round(q.om * 10))} mm = ${nb(q.om)} cm. ` : "";
      const expl = q.cas === "eq" ? `OM = r = ${nb(q.r)} cm : M est sur le cercle, donc M ∈ 𝒞 ; et le cercle fait partie du disque, donc M ∈ 𝒟.`
        : q.cas === "lt" ? `OM = ${nb(q.om)} cm < ${nb(q.r)} cm : M est à l’intérieur, donc M ∈ 𝒟 mais M ∉ 𝒞.`
        : `OM = ${nb(q.om)} cm > ${nb(q.r)} cm : M est à l’extérieur, donc M ∉ 𝒞 et M ∉ 𝒟.`;
      let piege = "";
      if (!ok) {
        if (q.cas === "eq" && vD === "∉") piege = "Piège classique : M est sur le cercle, et le cercle est le bord du disque. Donc M appartient aussi au disque ! ";
        else if (q.cas === "lt" && vC === "∈") piege = "M est dans le disque, mais pas sur le bord : pour être sur le cercle, il faudrait OM = r exactement. ";
        else if (q.cas === "gt" && vD === "∈") piege = "OM est plus grand que le rayon : M est en dehors du disque. ";
        else if (q.cas === "eq" && vC === "∉") piege = "OM est exactement égal au rayon : M est sur le cercle. ";
      }
      retour(ret, (ok ? "✓ " : "") + (q.mm ? unite : "") + piege + expl + (ok ? "" : revoir("s-app", "Revoir la méthode")), ok ? "ok" : "ko");
      if (ok) juste++;
      fait = true; dessin(true);
      $("#aj-score").textContent = `Réussi : ${juste} sur ${n}.`;
    });
    $("#aj-new").addEventListener("click", nouvelle);
    nouvelle();
  })();

  /* ================= TRACER UN CERCLE : 3 CAS ================= */
  (function () {
    let svg = $("#fig-trac1"), O = [180, 108];
    cercle(svg, O, 80, { stroke: C.violet, "stroke-width": 3 }); pt(svg, O, "O", [-14, -14]);
    let X = polar(O, 80, -20 * DEG); seg(svg, O, X, { style: "stroke-width:1.8" });
    T(svg, (O[0] + X[0]) / 2 + 4, (O[1] + X[1]) / 2 - 16, "2 cm", { class: "lab gras", style: "font-size:16px" });
    svg = $("#fig-trac2"); O = [170, 108]; const A = [240, 70];
    cercle(svg, O, dist(O, A), { stroke: C.violet, "stroke-width": 3 }); pt(svg, O, "O", [-14, -14]); pt(svg, A, "A", [14, -14]);
    seg(svg, O, A, { style: "stroke-width:1.8;stroke-dasharray:5 4" });
    svg = $("#fig-trac3"); const a = [100, 108], b = [260, 108], I = [180, 108];
    cercle(svg, I, 80, { stroke: C.violet, "stroke-width": 3 }); seg(svg, a, b, { style: "stroke-width:1.8" });
    pt(svg, a, "A", [-18, -12]); pt(svg, b, "B", [18, -12]); pt(svg, I, "I", [0, 22]);
    tiret(svg, a, I, 2); tiret(svg, I, b, 2);
  })();

  /* ================= ATELIER : TROIS CERCLES ================= */
  atelier({
    id: "tracat",
    pts: { O: [130, 230], P: [370, 235], A: [440, 175], E: [180, 455], F: [400, 455] },
    lab: { O: [-16, -16], P: [-16, -16], A: [16, -14], E: [-18, -14], F: [18, -14], I: [0, 24] },
    depart: [[600, 520], [650, 520]],
    decor: g => seg(g, [180, 455], [400, 455], { style: "stroke-width:1.8" }),
    intro: "Commence par piquer la pointe du compas (le rond gris) sur le point O.",
    etapes: [
      { t: "pointe", p: "O", txt: "Pique la pointe du compas sur <b>O</b>.", ok: "La pointe est sur O." },
      { t: "ecart", p: "O", r: 1.5, txt: "Écartement : <b>1,5 cm</b> (fais glisser la mine bleue).", ok: "Écartement : 1,5 cm." },
      { t: "arc", c: "O", r: 1.5, plein: true, txt: "Fais un tour complet avec la poignée ↻ : c’est 𝒞<sub>1</sub>.", ok: "𝒞₁ est tracé : tous ses points sont à 1,5 cm de O." },
      { t: "ecart", p: "P", pt: "A", txt: "Pointe sur <b>P</b>, mine sur <b>A</b> : l’écartement est égal à PA.", ok: "Pointe sur P, mine sur A : l’écartement est PA." },
      { t: "arc", c: "P", pt: "A", plein: true, txt: "Fais un tour complet : c’est 𝒞<sub>2</sub>.", ok: "𝒞₂ passe bien par A." },
      { t: "milieu", a: "E", b: "F", nom: "I", txt: "Place le milieu <b>I</b> de [EF] : clique sur le segment (la règle mesure pour toi)." },
      { t: "ecart", p: "I", pt: "E", txt: "Pointe sur <b>I</b>, mine sur <b>E</b>.", ok: "Pointe sur I, mine sur E." },
      { t: "arc", c: "I", pt: "E", plein: true, txt: "Fais un tour complet : c’est 𝒞<sub>3</sub>.", ok: "𝒞₃ passe par E et par F." }
    ],
    fin: g => {
      T(g, 130, 130, "𝒞₁", { class: "lab gras", fill: C.violet, style: "font-size:22px" });
      T(g, 370, 120, "𝒞₂", { class: "lab gras", fill: C.violet, style: "font-size:22px" });
      T(g, 290, 322, "𝒞₃", { class: "lab gras", fill: C.violet, style: "font-size:22px" });
    },
    bravo: "Bravo ! Les trois cercles sont tracés. [EF] est un diamètre de 𝒞₃ : il passe par son centre I."
  });

  /* ================= CONSTRUIRE UN TRIANGLE (méthode) ================= */
  (function () {
    const svg = $("#fig-tri"), u = 60, A = [130, 380], B = [430, 380];
    const Cc = interCercles(A, 4 * u, B, 3 * u)[0];
    const st = S("g", { "data-until": 5 }, svg);
    const g1 = S("g", { "data-step": 1 }, st); seg(g1, A, B); T(g1, 280, 404, "5 cm", { class: "lab gras", style: "font-size:18px" });
    const g2 = S("g", { "data-step": 2 }, st);
    S("path", { d: arcD(A, 4 * u, ang(A, Cc) - 0.4, ang(A, Cc) + 0.4), fill: "none", stroke: C.bleu, "stroke-width": 3, class: "draw", pathLength: 1 }, g2);
    T(g2, A[0] + 40, A[1] - 150, "4 cm de A", { class: "lab gras", fill: C.bleu, style: "font-size:17px" });
    const g3 = S("g", { "data-step": 3 }, st);
    S("path", { d: arcD(B, 3 * u, ang(B, Cc) - 0.5, ang(B, Cc) + 0.5), fill: "none", stroke: C.orange, "stroke-width": 3, class: "draw", pathLength: 1 }, g3);
    T(g3, B[0] + 20, B[1] - 175, "3 cm de B", { class: "lab gras", fill: C.orange, style: "font-size:17px" });
    const g4 = S("g", { "data-step": 4 }, st);
    seg(g4, A, Cc, { style: "stroke-width:2.5" }); seg(g4, B, Cc, { style: "stroke-width:2.5" }); pt(g4, Cc, "C", [0, -24]);
    T(g4, (A[0] + Cc[0]) / 2 - 30, (A[1] + Cc[1]) / 2, "4 cm", { class: "lab gras", fill: C.bleu, style: "font-size:17px" });
    T(g4, (B[0] + Cc[0]) / 2 + 32, (B[1] + Cc[1]) / 2, "3 cm", { class: "lab gras", fill: C.orange, style: "font-size:17px" });
    pt(svg, A, "A", [-18, 14]); pt(svg, B, "B", [18, 14]);
    const dyn = S("g", { "data-step": 5 }, svg);
    const curseur = $("#tri-r");
    function dessin() {
      const bc = +curseur.value; dyn.innerHTML = "";
      $("#tri-bc").textContent = nb(bc) + " cm";
      seg(dyn, A, B); T(dyn, 280, 404, "5 cm", { class: "lab gras", style: "font-size:18px" });
      S("path", { d: arcD(A, 4 * u, Math.PI, TAU), fill: "none", stroke: C.bleu, "stroke-width": 2.5 }, dyn);
      S("path", { d: arcD(B, bc * u, Math.PI, TAU), fill: "none", stroke: C.orange, "stroke-width": 2.5 }, dyn);
      const I = interCercles(A, 4 * u, B, bc * u);
      let m;
      if (!I.length) m = bc > 9 ? `BC = ${nb(bc)} cm dépasse AB + AC = 5 + 4 = 9 cm : les arcs ne se coupent pas, pas de triangle.`
        : `AB = 5 cm dépasse AC + BC = 4 + ${nb(bc)} = ${nb(4 + bc)} cm : les arcs ne se coupent pas, pas de triangle.`;
      else if (bc === 9 || bc === 1) { m = `Les arcs se touchent en un seul point : A, B et C sont alignés, le triangle est « aplati ».`; pt(dyn, I[0], "C", [0, -22]); }
      else { const X = I[0]; seg(dyn, A, X); seg(dyn, B, X); pt(dyn, X, "C", [0, -22]); m = `Les arcs se coupent : le triangle ABC existe.`; }
      $("#tri-lec").textContent = m;
    }
    curseur.addEventListener("input", dessin); sansKbd(curseur);
    dessin();
  })();

  /* ================= ATELIER : TRIANGLE EFG ================= */
  (function () {
    const E = [170, 450], F = [420, 450], G = interCercles(E, 3.5 * U, F, 3 * U)[0];
    atelier({
      id: "triat",
      pts: { E, F },
      lab: { E: [-18, 14], F: [18, 14], G: [0, -24] },
      depart: [[600, 520], [650, 520]],
      decor: g => { seg(g, E, F); T(g, 295, 476, "5 cm", { class: "lab gras", style: "font-size:17px" }); },
      intro: "[EF] est déjà tracé. Pique la pointe du compas en E.",
      etapes: [
        { t: "arc", c: "E", r: 3.5, pourquoi: "car EG = 3,5 cm", couvre: () => [G], txt: "Pointe en <b>E</b>, écartement <b>3,5 cm</b> : trace un arc au-dessus de [EF].", ok: "Tous les points de cet arc sont à 3,5 cm de E.", encore: "Le centre et l’écartement sont bons : ton arc doit passer au-dessus de [EF], là où sera G. Continue de tourner." },
        { t: "arc", c: "F", r: 3, pourquoi: "car FG = 3 cm", couvre: () => [G], txt: "Pointe en <b>F</b>, écartement <b>3 cm</b> : trace un arc qui coupe le premier.", ok: "Les deux arcs se coupent.", encore: "Le centre et l’écartement sont bons : ton arc doit couper le premier arc. Continue de tourner." },
        { t: "point", nom: "G", ou: () => G, txt: "Place <b>G</b> à l’intersection des deux arcs (clique dessus).", ok: "G est à 3,5 cm de E et à 3 cm de F." },
        { t: "ligne", a: "E", b: "G", seg: true, coul: C.texte, txt: "Trace <b>[EG]</b> à la règle : clique sur E, puis sur G.", rate: "Pour tracer [EG], clique sur E et sur G." },
        { t: "ligne", a: "F", b: "G", seg: true, coul: C.texte, txt: "Trace <b>[FG]</b> : clique sur F, puis sur G.", rate: "Pour tracer [FG], clique sur F et sur G." }
      ],
      fin: g => {
        T(g, (E[0] + G[0]) / 2 - 36, (E[1] + G[1]) / 2, "3,5 cm", { class: "lab gras", fill: C.bleu, style: "font-size:17px" });
        T(g, (F[0] + G[0]) / 2 + 34, (F[1] + G[1]) / 2, "3 cm", { class: "lab gras", fill: C.bleu, style: "font-size:17px" });
      },
      bravo: "Bravo ! Le triangle EFG est construit. Sur ta feuille, n’efface pas les arcs : ils montrent comment tu as construit G."
    });
  })();

  /* ================= DÉROULER LE CERCLE ================= */
  (function () {
    const svg = $("#fig-roue"), u = 60, x0 = 90, sol = 246;
    const DS = [1, 1.5, 2, 2.5, 3, 3.5, 4];
    let D = 2, anim = null;
    const tab = $("#roue-tab"), mesures = {};
    // règle graduée
    const regle = S("g", {}, svg);
    S("rect", { x: x0 - 20, y: sol, width: 16 * u + 40, height: 38, rx: 4, fill: "#fff7dc", stroke: "#d9b44a" }, regle);
    for (let k = 0; k <= 160; k++) {
      const x = x0 + k * u / 10, l = k % 10 === 0 ? 16 : k % 5 === 0 ? 11 : 6;
      S("line", { x1: f(x), y1: sol, x2: f(x), y2: sol + l, stroke: "#7a6420", "stroke-width": k % 10 ? 1 : 1.6 }, regle);
      if (k % 10 === 0) T(regle, x, sol + 28, String(k / 10), { class: "lab", style: "font-size:13px;fill:#7a6420" });
    }
    T(regle, x0 + 16 * u + 4, sol + 28, "cm", { class: "lab", "text-anchor": "start", style: "font-size:13px;fill:#7a6420" });
    const deroule = S("line", { stroke: C.rouge, "stroke-width": 6, "stroke-linecap": "round" }, svg);
    const marque = S("g", {}, svg);
    const roue = S("g", {}, svg);
    function dessinRoue(theta) {
      const R = D * u / 2, cx = x0 + theta * R, cy = sol - R;
      roue.innerHTML = "";
      const g = S("g", { transform: `rotate(${f(theta / DEG)} ${f(cx)} ${f(cy)})` }, roue);
      S("circle", { cx: f(cx), cy: f(cy), r: f(R), fill: "rgba(31,95,168,.08)", stroke: "#9fb3cc", "stroke-width": 2 }, g);
      if (theta < TAU - 1e-6) S("path", { d: arcD([cx, cy], R, -1.5 * Math.PI, Math.PI / 2 - theta), fill: "none", stroke: C.rouge, "stroke-width": 6, "stroke-linecap": "round" }, g);
      seg(g, polar([cx, cy], R, Math.PI / 2), polar([cx, cy], R, -Math.PI / 2), { style: `stroke:${C.bleu};stroke-width:2.5` });
      S("circle", { cx: f(cx), cy: f(cy), r: 4, fill: C.texte }, g);
      S("circle", { cx: f(cx), cy: f(sol), r: 6, fill: C.rouge }, g); // repère de départ : il tourne avec la roue
      T(roue, cx + 16, cy - R / 2, "D", { class: "lab gras", fill: C.bleu, style: "font-style:italic" });
      deroule.setAttribute("x1", x0); deroule.setAttribute("y1", sol); deroule.setAttribute("x2", f(x0 + theta * R)); deroule.setAttribute("y2", sol);
      deroule.style.display = theta > 0 ? "" : "none";
    }
    function boutons() {
      const z = $("#roue-d"); z.innerHTML = "";
      DS.forEach(d => { const b = document.createElement("button"); b.className = "btn" + (d === D ? " sel" : ""); b.textContent = "D = " + nb(d) + " cm"; b.onclick = () => { if (anim) return; D = d; marque.innerHTML = ""; boutons(); dessinRoue(0); }; z.appendChild(b); });
    }
    function tableau() {
      [...tab.querySelectorAll("tr")].slice(1).forEach(r => r.remove());
      Object.keys(mesures).map(Number).sort((a, b) => a - b).forEach(d => {
        const p = mesures[d], tr = document.createElement("tr");
        tr.innerHTML = `<td>${nb(d)} cm</td><td>${fx(p, 1)} cm</td><td><b>${fx(p / d, 2)}</b></td>`; tab.appendChild(tr);
      });
    }
    $("#roue-go").addEventListener("click", () => {
      if (anim) return;
      marque.innerHTML = "";
      const t0 = performance.now(), dur = 2600;
      const pas = t => {
        const k = Math.min(1, (t - t0) / dur), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        dessinRoue(e * TAU);
        if (k < 1) anim = requestAnimationFrame(pas);
        else {
          anim = null;
          const p = Math.round(Math.PI * D * 10) / 10, x1 = x0 + Math.PI * D * u;
          seg(marque, [x0, sol - 4], [x0, sol - 30], { style: `stroke:${C.rouge};stroke-width:2` }); seg(marque, [x1, sol - 4], [x1, sol - 30], { style: `stroke:${C.rouge};stroke-width:2` });
          T(marque, (x0 + x1) / 2, sol - 18, "P ≈ " + fx(p, 1) + " cm", { class: "lab gras", fill: C.rouge, style: "paint-order:stroke;stroke:#fff;stroke-width:6px" });
          mesures[D] = p; tableau();
        }
      };
      anim = requestAnimationFrame(pas);
    });
    $("#roue-raz").addEventListener("click", () => { for (const k in mesures) delete mesures[k]; tableau(); });
    boutons(); dessinRoue(0);
  })();

  /* ================= PÉRIMÈTRE : FIGURE ================= */
  (function () {
    const svg = $("#fig-perim"), O = [95, 95], r = 55;
    cercle(svg, O, r, { stroke: C.vert, "stroke-width": 4 });
    seg(svg, [O[0] - r, O[1]], [O[0] + r, O[1]], { style: `stroke:${C.bleu};stroke-width:3` });
    T(svg, O[0], O[1] - 16, "D", { class: "lab gras", fill: C.bleu, style: "font-style:italic" });
    T(svg, O[0], O[1] + r + 22, "P", { class: "lab gras", fill: C.vert, style: "font-style:italic" });
    const x0 = 190, x1 = x0 + Math.PI * 2 * r;
    seg(svg, [x0, 140], [x1, 140], { style: `stroke:${C.vert};stroke-width:4` });
    for (let k = 0; k <= 3; k++) seg(svg, [x0 + k * 2 * r, 120], [x0 + k * 2 * r, 152], { style: `stroke:${C.bleu};stroke-width:2` });
    [0, 1, 2].forEach(k => T(svg, x0 + (k + .5) * 2 * r, 112, "D", { class: "lab gras", fill: C.bleu, style: "font-style:italic;font-size:17px" }));
    T(svg, (x0 + x1) / 2, 172, "P = un peu plus de 3 diamètres : P = π × D", { class: "lab gras", fill: C.vert, style: "font-size:17px" });
  })();

  /* ================= DEMI-DISQUE ================= */
  (function () {
    const svg = $("#fig-demi"), O = [165, 112], r = 92;
    S("path", { d: `M${O[0] - r},${O[1]} A${r},${r} 0 0 1 ${O[0] + r},${O[1]} Z`, fill: "rgba(46,139,87,.12)", stroke: C.texte, "stroke-width": 2.5 }, svg);
    T(svg, O[0], O[1] + 18, "6 cm", { class: "lab gras", style: "font-size:16px" });
  })();

  /* ================= À TOI : PÉRIMÈTRE ================= */
  (function () {
    const svg = $("#fig-perjeu"), O = [310, 300];
    const ret = $("#pj-ret"), rep = $("#pj-rep");
    const PREC = ["à l’unité", "au dixième", "au centième"];
    let q, n = 0, juste = 0, essais = 0;
    const arr = (x, p) => Math.round(x * 10 ** p) / 10 ** p;
    const egal = (a, b) => Math.abs(a - b) < 1e-9;
    function nouvelle() {
      n++; essais = 0; retour(ret, ""); rep.value = "";
      const type = choisir(["r", "D"]), v = choisir([1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 6, 7, 8, 12, 15]), unite = choisir(["cm", "cm", "m"]), p = choisir([0, 1, 1, 2]);
      const P = type === "r" ? 2 * Math.PI * v : Math.PI * v;
      q = { type, v, unite, p, P, att: arr(P, p) };
      $("#pj-q").innerHTML = `Un disque a pour <b>${type === "r" ? "rayon" : "diamètre"} ${nb(v)} ${unite}</b>. Calcule son périmètre, arrondi <b>${PREC[p]}</b>.`;
      $("#pj-u").textContent = unite;
      svg.innerHTML = "";
      const R = 180;
      S("circle", { cx: O[0], cy: O[1], r: R, fill: "rgba(46,139,87,.08)", stroke: C.vert, "stroke-width": 4 }, svg);
      pt(svg, O, "", []); S("circle", { cx: O[0], cy: O[1], r: 4, fill: C.texte }, svg);
      if (type === "r") { seg(svg, O, polar(O, R, -30 * DEG), { style: `stroke:${C.rouge};stroke-width:4` }); T(svg, O[0] + 92, O[1] - 74, "r = " + nb(v) + " " + unite, { class: "lab gras", fill: C.rouge }); }
      else { seg(svg, [O[0] - R, O[1]], [O[0] + R, O[1]], { style: `stroke:${C.bleu};stroke-width:4` }); T(svg, O[0], O[1] - 22, "D = " + nb(v) + " " + unite, { class: "lab gras", fill: C.bleu }); }
      T(svg, O[0], 40, "Périmètre : la longueur du cercle vert", { class: "lab petit" });
    }
    const decimales = s => { const m = s.split(",")[1]; return m ? m.length : 0; };
    function correction() {
      const u = q.unite, calc = fx(Math.floor(q.P * 1e5) / 1e5, 5);
      return q.type === "r" ? `P = 2 × π × r = 2 × π × ${nb(q.v)} ${u} (calculatrice : ${calc}…) donc <b>P ≈ ${fx(q.att, q.p)} ${u}</b>.`
        : `P = π × D = π × ${nb(q.v)} ${u} (calculatrice : ${calc}…) donc <b>P ≈ ${fx(q.att, q.p)} ${u}</b>.`;
    }
    function verifier() {
      const s = rep.value.trim().replace(/\s|cm|m$/g, "").replace(".", ",");
      const x = parseFloat(s.replace(",", "."));
      if (s === "" || isNaN(x)) { retour(ret, "Écris un nombre (avec une virgule si besoin).", "ko"); return; }
      essais++;
      const tol = 10 ** -q.p / 2 + 1e-9, k = q.type === "r" ? 2 : 1;
      let m = null, ok = egal(x, q.att);
      if (!ok) {
        if (egal(x, Math.floor(q.P * 10 ** q.p) / 10 ** q.p)) { const ch = Math.floor(q.P * 10 ** (q.p + 1)) % 10; m = `Le calcul est bon, mais pas l’arrondi : le chiffre suivant est ${ch}. Comme il est supérieur ou égal à 5, on augmente de 1 le dernier chiffre gardé.`; }
        else if (decimales(s) !== q.p && Math.abs(x - q.P) < 10 ** -decimales(s)) m = `Ta valeur est proche, mais il faut l’arrondir ${PREC[q.p]} : ${q.p === 0 ? "aucun chiffre" : q.p === 1 ? "un seul chiffre" : "deux chiffres"} après la virgule.`;
        else if (q.type === "r" && Math.abs(x - Math.PI * q.v) < tol) m = "Tu as calculé π × r : avec le rayon, la formule est <b>P = 2 × π × r</b> (le diamètre, c’est 2 × r).";
        else if (q.type === "D" && Math.abs(x - 2 * Math.PI * q.v) < tol) m = "Tu as multiplié le diamètre par 2 : la formule 2 × π × r s’utilise avec le <b>rayon</b>. Avec le diamètre : <b>P = π × D</b>.";
        else if (q.type === "D" && Math.abs(x - Math.PI * q.v / 2) < tol) m = "Tu as divisé le diamètre par 2 : avec le diamètre, on calcule directement <b>P = π × D</b>.";
        else if (Math.abs(x - Math.PI * q.v * q.v) < tol || Math.abs(x - Math.PI * (q.v / 2) ** 2) < tol) m = "Tu as calculé π × r × r : ce n’est pas la formule du périmètre. Le périmètre, c’est <b>P = 2 × π × r</b> (ou π × D).";
        else if (egal(x, arr(3.14 * k * q.v, q.p))) m = "Tu as utilisé 3,14 : ce n’est qu’une valeur approchée de π, et ici l’arrondi obtenu n’est pas le bon. Utilise la <b>touche π</b> de la calculatrice.";
        else m = "Ce n’est pas ça. Reprends la méthode : la formule, le remplacement, la touche π, puis l’arrondi.";
      }
      if (ok) { if (essais === 1) juste++; retour(ret, "✓ Exact ! " + correction(), "ok"); }
      else retour(ret, m + (essais >= 2 ? "<br>Correction : " + correction() : " Corrige ta réponse.") + revoir("s-perim", "Revoir la méthode"), "ko");
      $("#pj-score").textContent = `Réussi du premier coup : ${juste} sur ${n}.`;
    }
    $("#pj-ok").addEventListener("click", verifier);
    rep.addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Enter") verifier(); });
    $("#pj-new").addEventListener("click", nouvelle);
    nouvelle();
  })();

  /* ================= MÉDIATRICE : DÉCOUVERTE ================= */
  (function () {
    const svg = $("#fig-med"), A = [170, 300], B = [450, 300], xm = 310;
    const trace = S("g", {}, svg);
    const gd = S("g", { "data-step": 1 }, svg);
    seg(gd, [xm, 10], [xm, 520], { style: `stroke:${C.violet};stroke-width:3`, class: "ln draw", pathLength: 1 });
    T(gd, xm + 24, 30, "(d)", { class: "lab gras", fill: C.violet, style: "font-style:italic" });
    angleDroit(gd, [xm, 300], [1, 0]); tiret(gd, A, [xm, 300], 2); tiret(gd, [xm, 300], B, 2);
    nomPt(gd, [xm, 300], "I", -16, 22);
    seg(svg, A, B); pt(svg, A, "A", [-20, 0]); pt(svg, B, "B", [20, 0]);
    const la = S("line", { stroke: C.bleu, "stroke-width": 2.5, "stroke-dasharray": "7 5" }, svg);
    const lb = S("line", { stroke: C.orange, "stroke-width": 2.5, "stroke-dasharray": "7 5" }, svg);
    const gM = S("g", { style: "cursor:grab" }, svg);
    S("circle", { r: 22, fill: "transparent" }, gM); S("circle", { r: 8, fill: C.texte, stroke: "#fff", "stroke-width": 2 }, gM);
    T(gM, 16, -18, "M", { class: "lab gras", style: "font-style:italic;font-size:22px" });
    const l1 = T(svg, 20, 30, "", { class: "lab gras", "text-anchor": "start", style: "font-size:22px" });
    const l2 = T(svg, 20, 60, "", { class: "lab gras", "text-anchor": "start", style: "font-size:22px" });
    let M = [240, 130], dern = null;
    function maj(laisse) {
      gM.setAttribute("transform", `translate(${f(M[0])},${f(M[1])})`);
      [[la, A], [lb, B]].forEach(([l, X]) => { l.setAttribute("x1", f(X[0])); l.setAttribute("y1", f(X[1])); l.setAttribute("x2", f(M[0])); l.setAttribute("y2", f(M[1])); });
      const ma = Math.round(dist(M, A) / U * 10) / 10, mb = Math.round(dist(M, B) / U * 10) / 10, eg = Math.abs(M[0] - xm) < 0.01;
      l1.textContent = `MA = ${nb(ma)} cm`; l1.style.fill = C.bleu;
      l2.textContent = eg ? `MB = ${nb(mb)} cm : MA = MB !` : `MB = ${nb(mb)} cm`; l2.style.fill = eg ? C.vert : C.orange;
      if (laisse && (!dern || dist(dern, M) > 6)) {
        dern = M.slice();
        S("circle", { cx: f(M[0]), cy: f(M[1]), r: eg ? 5 : 3.5, fill: eg ? C.vert : M[0] < xm ? C.bleu : C.orange, opacity: eg ? 1 : .55 }, trace);
      }
    }
    glisserSvg(svg, q => {
      if (Math.abs(q[0] - xm) < 5) q = [xm, q[1]];
      M = [Math.min(605, Math.max(15, q[0])), Math.min(515, Math.max(80, q[1]))]; maj(true);
    }, () => { dern = null; });
    $("#med-eff").addEventListener("click", () => { trace.innerHTML = ""; });
    maj(false);
  })();

  /* ================= MÉDIATRICE : EXEMPLE ================= */
  (function () {
    const svg = $("#fig-medex"), u = 56, E = [170, 380], F = [170 + 5 * u, 380], I = milieu(E, F);
    const K = [I[0], I[1] - Math.sqrt(3.2 ** 2 - 2.5 ** 2) * u];
    droite(svg, [I[0], 0], [I[0], 10], { style: `stroke:${C.violet};stroke-width:2.5` });
    T(svg, I[0] + 26, 36, "(d)", { class: "lab gras", fill: C.violet, style: "font-style:italic" });
    seg(svg, E, F); angleDroit(svg, I, [1, 0]); tiret(svg, E, I, 2); tiret(svg, I, F, 2);
    seg(svg, K, E, { style: "stroke-width:2" }); seg(svg, K, F, { style: "stroke-width:2", "data-step": 3 });
    T(svg, (K[0] + E[0]) / 2 - 40, (K[1] + E[1]) / 2 - 6, "3,2 cm", { class: "lab gras", fill: C.bleu, style: "font-size:17px" });
    const g3 = S("g", { "data-step": 3 }, svg);
    T(g3, (K[0] + F[0]) / 2 + 40, (K[1] + F[1]) / 2 - 6, "3,2 cm", { class: "lab gras", fill: C.vert, style: "font-size:17px" });
    const g1 = S("g", { "data-step": 1 }, svg);
    T(g1, (E[0] + I[0]) / 2, I[1] + 30, "2,5 cm", { class: "lab gras", fill: C.vert, style: "font-size:17px" });
    T(svg, I[0], I[1] + 74, "EF = 5 cm", { class: "lab gras", style: "font-size:17px" });
    pt(svg, E, "E", [-20, 0]); pt(svg, F, "F", [20, 0]); pt(svg, I, "I", [-16, 24]); pt(svg, K, "K", [-20, -14]);
  })();

  /* ================= ATELIER : MÉDIATRICE AU COMPAS ================= */
  (function () {
    const A = [200, 300], B = [500, 300], demi = dist(A, B) / 2;
    const inter = r => interCercles(A, r, B, r);
    atelier({
      id: "medat",
      pts: { A, B },
      lab: { A: [-20, 14], B: [20, 14] },
      depart: [[610, 530], [660, 530]],
      decor: g => { seg(g, A, B); T(g, 24, 30, "AB = 6 cm", { class: "lab gras", "text-anchor": "start", style: "font-size:17px" }); },
      intro: "Pique la pointe en A, puis choisis un écartement plus grand que la moitié de AB (AB = 6 cm).",
      etapes: [
        { t: "arc", c: "A", rSol: 4, rf: r => r <= demi + 0.6 ? `Écartement trop petit (${cmTxt(r)} cm) : il doit être plus grand que la moitié de AB, c’est-à-dire plus de 3 cm. Sinon, les arcs ne se couperont pas.` : null,
          couvre: r => inter(r), txt: "Compas en <b>A</b>, écartement plus grand que la moitié de AB : un arc de chaque côté de [AB].", ok: "Les arcs de centre A sont tracés.",
          encore: "C’est bon pour le centre et l’écartement. Il faut un arc <b>au-dessus</b> et un arc <b>au-dessous</b> de [AB] : continue (ou trace un deuxième arc avec le même écartement)." },
        { t: "arc", c: "B", rDe: 0, pourquoi: "les deux points d’intersection doivent être à la même distance de A et de B", couvre: (r, st) => inter(st.ctx.r0), txt: "Même écartement, compas en <b>B</b> : deux arcs qui coupent les premiers.", ok: "Les arcs se coupent en deux points.",
          encore: "Continue : il faut couper les deux premiers arcs, au-dessus et au-dessous de [AB].",
          apres: st => { const [p, q] = inter(st.ctx.r0); st.pts._1 = p; st.pts._2 = q; } },
        { t: "ligne", a: "_1", b: "_2", txt: "Trace la droite qui passe par les deux points d’intersection (clique sur l’un, puis sur l’autre).", rate: "La droite doit passer par les deux points d’intersection des arcs (les croix violettes)." }
      ],
      fin: g => {
        const I = milieu(A, B); angleDroit(g, I, [1, 0]); tiret(g, A, I, 2); tiret(g, I, B, 2);
        nomPt(g, I, "I", -16, 24); T(g, I[0] + 28, 40, "(d)", { class: "lab gras", fill: C.violet, style: "font-style:italic" });
      },
      bravo: "Bravo ! Pourquoi ça marche ? Chaque point d’intersection est à la même distance de A et de B (l’écartement du compas) : il est donc sur la médiatrice. Deux points suffisent pour tracer la droite."
    });
  })();

  /* ================= CERCLE CIRCONSCRIT ================= */
  (function () {
    const svg = $("#fig-circ");
    let P = { A: [150, 420], B: [480, 440], C: [300, 160] };
    const dyn = S("g", {}, svg), poignees = S("g", {}, svg);
    let k = 0, actif = null;
    function centre(a, b, c) {
      const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]));
      if (Math.abs(d) < 1e-6) return null;
      const s = p => p[0] * p[0] + p[1] * p[1];
      return [(s(a) * (b[1] - c[1]) + s(b) * (c[1] - a[1]) + s(c) * (a[1] - b[1])) / d, (s(a) * (c[0] - b[0]) + s(b) * (a[0] - c[0]) + s(c) * (b[0] - a[0])) / d];
    }
    function dessin() {
      dyn.innerHTML = ""; poignees.innerHTML = "";
      const { A, B, C: Cc } = P, O = centre(A, B, Cc);
      if (O && k >= 2) { cercle(dyn, O, dist(O, A), { stroke: C.vert, "stroke-width": 3 }); }
      if (k >= 1) [[A, B, C.violet], [B, Cc, C.bleu], [Cc, A, C.orange]].forEach(([p, q, coul], i) => {
        const m = milieu(p, q), u = unit(sub(q, p)), n = [-u[1], u[0]];
        droite(dyn, m, add(m, n), { style: `stroke:${coul};stroke-width:2.2;opacity:${k >= 3 && i === 2 ? .25 : 1}` });
        tiret(dyn, p, m, 1, coul); tiret(dyn, m, q, 1, coul); angleDroit(dyn, m, u, 10);
      });
      seg(dyn, A, B); seg(dyn, B, Cc); seg(dyn, Cc, A);
      if (O && k >= 1) { pt(dyn, O, "O", [16, 18], C.vert); }
      if (O && k >= 2) [A, B, Cc].forEach(X => seg(dyn, O, X, { style: `stroke:${C.vert};stroke-width:1.5;stroke-dasharray:5 4` }));
      for (const [n, X] of Object.entries(P)) {
        const g = S("g", { style: "cursor:grab", "data-n": n }, poignees);
        S("circle", { cx: f(X[0]), cy: f(X[1]), r: 20, fill: "transparent" }, g);
        S("circle", { cx: f(X[0]), cy: f(X[1]), r: 7, fill: C.rouge, stroke: "#fff", "stroke-width": 2 }, g);
        nomPt(g, X, n, X[0] < 300 ? -20 : 20, X[1] < 300 ? -18 : 18);
      }
      $("#circ-lec").textContent = O ? `OA = ${cmTxt(dist(O, A))} cm · OB = ${cmTxt(dist(O, B))} cm · OC = ${cmTxt(dist(O, Cc))} cm` : "Les trois points sont alignés : ce n’est pas un triangle.";
    }
    svg.addEventListener("pointerdown", e => { const g = e.target.closest("[data-n]"); if (!g) return; actif = g.dataset.n; svg.setPointerCapture(e.pointerId); });
    svg.addEventListener("pointermove", e => { if (!actif) return; const q = posSvg(svg, e); P[actif] = [Math.min(600, Math.max(20, q[0])), Math.min(560, Math.max(20, q[1]))]; dessin(); });
    const fin = () => { actif = null; }; svg.addEventListener("pointerup", fin); svg.addEventListener("pointercancel", fin);
    Diapo.surEtape("s-circ", e => { k = e; dessin(); });
    dessin();
  })();

  /* ================= RÉGIONNEMENT : MÉTHODE ================= */
  (function () {
    const svg = $("#fig-reg"), A = [200, 300], B = [440, 300], u = 60, xm = 320;
    const zone = S("g", {}, svg);
    seg(svg, A, B, { style: "stroke-width:1.5;stroke-dasharray:5 5" });
    pt(svg, A, "A", [-20, -14]); pt(svg, B, "B", [20, -14]);
    seg(svg, [40, 540], [40 + u, 540], { style: "stroke-width:3" }); T(svg, 40 + u / 2, 518, "1 km", { class: "lab gras", style: "font-size:16px" });
    const li = [...document.querySelectorAll("#reg-liste li")];
    function montre(z) {
      zone.innerHTML = ""; li.forEach((l, i) => l.classList.toggle("actif", i === z));
      if (z === 0) { cercle(zone, A, 2 * u, { stroke: C.violet, "stroke-width": 4 }); seg(zone, A, polar(A, 2 * u, -60 * DEG), { style: "stroke-width:1.5" }); T(zone, A[0] + 50, A[1] - 74, "2 km", { class: "lab gras", fill: C.violet, style: "font-size:17px" }); }
      if (z === 1) { S("circle", { cx: A[0], cy: A[1], r: 2 * u, fill: "rgba(107,91,181,.25)", stroke: C.violet, "stroke-width": 2 }, zone); }
      if (z === 2) { seg(zone, [xm, 0], [xm, 580], { style: `stroke:${C.violet};stroke-width:4` }); angleDroit(zone, [xm, 300], [1, 0]); tiret(zone, A, [xm, 300], 2); tiret(zone, [xm, 300], B, 2); T(zone, xm + 20, 40, "médiatrice de [AB]", { class: "lab gras", fill: C.violet, "text-anchor": "start", style: "font-size:17px" }); }
      if (z === 3) { S("rect", { x: 0, y: 0, width: xm, height: 580, fill: "rgba(31,95,168,.16)" }, zone); seg(zone, [xm, 0], [xm, 580], { style: `stroke:${C.violet};stroke-width:2;stroke-dasharray:8 6` }); T(zone, xm / 2, 120, "plus près de A", { class: "lab gras", fill: C.bleu }); T(zone, xm + 150, 120, "plus près de B", { class: "lab gras", fill: C.doux }); }
    }
    li.forEach((l, i) => l.addEventListener("click", () => montre(l.classList.contains("actif") ? -1 : i)));
    montre(-1);
  })();

  /* ================= À TOI : LE TRÉSOR ================= */
  (function () {
    const svg = $("#fig-regjeu"), A = [210, 330], B = [420, 250], u = 60;
    const ret = $("#rj-ret"), crit = $("#rj-crit");
    const dA = X => dist(X, A) / u, dB = X => dist(X, B) / u, TOL = 0.15;
    const DEFIS = [
      { txt: "Le trésor est <b>à 2 km de A</b>.", c: [["A", "=", 2]] },
      { txt: "Le trésor est <b>à moins de 3 km de A</b> et <b>plus près de B que de A</b>.", c: [["A", "<", 3], ["proche", "B"]] },
      { txt: "Le trésor est <b>à égale distance de A et de B</b>, et <b>à moins de 3 km de B</b>.", c: [["egal"], ["B", "<", 3]] },
      { txt: "Le trésor est <b>à 3 km de A</b> et <b>à 2 km de B</b>.", c: [["A", "=", 3], ["B", "=", 2]] },
      { txt: "Le trésor est <b>à moins de 3 km de A</b> et <b>à moins de 2 km de B</b>.", c: [["A", "<", 3], ["B", "<", 2]] },
      { txt: "Le trésor est <b>à plus de 3 km de A</b> et <b>plus près de B que de A</b>.", c: [["A", ">", 3], ["proche", "B"]] }
    ];
    let i = -1, place = null, n = 0, juste = 0, fini = false, image = null;
    const libelle = c => c[0] === "egal" ? "à égale distance de A et de B" : c[0] === "proche" ? `plus près de ${c[1]} que de ${c[1] === "A" ? "B" : "A"}` : `à ${c[1] === "=" ? "" : c[1] === "<" ? "moins de " : "plus de "}${nb(c[2])} km de ${c[0]}`;
    function test(c, X, tol = TOL) {
      if (c[0] === "egal") return Math.abs(dA(X) - dB(X)) < tol;
      if (c[0] === "proche") return c[1] === "A" ? dA(X) < dB(X) : dB(X) < dA(X);
      const d = c[0] === "A" ? dA(X) : dB(X);
      return c[1] === "=" ? Math.abs(d - c[2]) < tol : c[1] === "<" ? d < c[2] : d > c[2];
    }
    function explique(c, X) {
      const a = nb(Math.round(dA(X) * 10) / 10), b = nb(Math.round(dB(X) * 10) / 10);
      if (c[0] === "egal" || c[0] === "proche") return `à ${a} km de A et à ${b} km de B`;
      return `à ${c[0] === "A" ? a : b} km de ${c[0]}`;
    }
    function fond() {
      svg.innerHTML = "";
      S("rect", { x: 0, y: 0, width: 620, height: 580, fill: "#f3f7ee" }, svg);
      for (let x = 0; x <= 620; x += 30) seg(svg, [x, 0], [x, 580], { style: "stroke:#e1e9d8;stroke-width:1" });
      for (let y = 0; y <= 580; y += 30) seg(svg, [0, y], [620, y], { style: "stroke:#e1e9d8;stroke-width:1" });
      image = S("g", {}, svg);
      pt(svg, A, "A", [-20, -14]); pt(svg, B, "B", [20, -14]);
      seg(svg, [30, 550], [30 + u, 550], { style: "stroke-width:3" }); T(svg, 30 + u / 2, 530, "1 km", { class: "lab gras", style: "font-size:16px" });
    }
    function zone() {
      const d = DEFIS[i], cv = document.createElement("canvas"); cv.width = 310; cv.height = 290;
      const ctx = cv.getContext("2d"), img = ctx.createImageData(310, 290);
      for (let y = 0; y < 290; y++) for (let x = 0; x < 310; x++) {
        const X = [x * 2 + 1, y * 2 + 1];
        if (d.c.every(c => test(c, X, 0.06))) { const k = (y * 310 + x) * 4; img.data[k] = 46; img.data[k + 1] = 139; img.data[k + 2] = 87; img.data[k + 3] = 150; }
      }
      ctx.putImageData(img, 0, 0);
      image.innerHTML = "";
      S("image", { href: cv.toDataURL(), x: 0, y: 0, width: 620, height: 580, style: "image-rendering:pixelated" }, image);
      d.c.forEach(c => {
        if (c[0] === "A" || c[0] === "B") cercle(image, c[0] === "A" ? A : B, c[2] * u, { stroke: C.violet, "stroke-width": 1.8, "stroke-dasharray": "7 5" });
        else { const m = milieu(A, B), v = unit(sub(B, A)); droite(image, m, add(m, [-v[1], v[0]]), { style: `stroke:${C.violet};stroke-width:1.8;stroke-dasharray:7 5` }); }
      });
    }
    function nouveau() {
      i = (i + 1) % DEFIS.length; place = null; fini = false; n++;
      fond(); retour(ret, "");
      $("#rj-q").innerHTML = DEFIS[i].txt + " Clique sur la carte pour placer le trésor.";
      crit.innerHTML = DEFIS[i].c.map(c => `<li><b>?</b> ${libelle(c)}</li>`).join("");
    }
    svg.addEventListener("pointerdown", e => {
      const X = posSvg(svg, e), d = DEFIS[i];
      if (place) place.remove();
      place = S("g", {}, svg);
      T(place, X[0], X[1], "✕", { class: "lab gras", fill: C.rouge, style: "font-size:30px" });
      const res = d.c.map(c => test(c, X)), ok = res.every(Boolean);
      [...crit.children].forEach((li, k) => { li.className = res[k] ? "oui" : "non"; li.querySelector("b").textContent = res[k] ? "✓" : "✗"; });
      const faux = d.c.filter((c, k) => !res[k]);
      if (ok) retour(ret, "✓ Bravo, le trésor peut être là ! " + (d.c.some(c => c[1] === "=" || c[0] === "egal") ? "Il y a d’autres endroits possibles : clique sur « Montrer la zone »." : "Clique sur « Montrer la zone » pour voir tous les endroits possibles."), "ok");
      else retour(ret, faux.map(c => `Ton point est ${explique(c, X)} : il faut être ${libelle(c)}.`).join("<br>") + (faux.some(c => c[1] === "=") ? "<br><i>Indice : « à … km de » se traduit par un cercle.</i>" : faux.some(c => c[0] === "egal" || c[0] === "proche") ? "<br><i>Indice : pense à la médiatrice de [AB].</i>" : ""), "ko");
      if (!fini) { fini = true; if (ok) juste++; $("#rj-score").textContent = `Trouvé du premier coup : ${juste} sur ${n}.`; }
    });
    $("#rj-voir").addEventListener("click", zone);
    $("#rj-new").addEventListener("click", nouveau);
    nouveau();
  })();

  /* ================= ATELIER : SYMÉTRIQUE AU COMPAS ================= */
  (function () {
    const d0 = [100, 520], d1 = [580, 40], M = [200, 220];
    const u = unit(sub(d1, d0)), t = (M[0] - d0[0]) * u[0] + (M[1] - d0[1]) * u[1], H = add(d0, mul(u, t)), Mp = sub(mul(H, 2), M);
    atelier({
      id: "sym",
      pts: { M },
      d: [d0, d1],
      lab: { M: [-18, -16], "M'": [20, 16], E: [-22, -6], F: [-22, -6] },
      depart: [[600, 530], [650, 530]],
      decor: g => { droite(g, d0, d1, { style: "stroke-width:2.5" }); T(g, 560, 92, "(d)", { class: "lab gras", style: "font-style:italic" }); },
      intro: "Commence par placer deux points E et F sur la droite (d).",
      etapes: [
        { t: "surDroite", noms: ["E", "F"], proche: "M", max: 4.9 * U, sol: [[200, 420], [420, 200]], txt: "Je place deux points <b>E</b> et <b>F</b> sur (<i>d</i>) : clique sur la droite.", ok: "E et F sont sur (d)." },
        { t: "arc", c: "E", pt: "M", couvre: () => [Mp], txt: "Je trace un arc de centre <b>E</b> passant par <b>M</b> (pointe en E, mine sur M).", ok: "Cet arc passe par M.", encore: "C’est le bon cercle : prolonge ton arc de l’autre côté de (d), là où sera M′." },
        { t: "arc", c: "F", pt: "M", couvre: () => [Mp], txt: "Je trace un arc de centre <b>F</b> passant par <b>M</b>.", ok: "Les deux arcs se coupent de l’autre côté de (d).", encore: "C’est le bon cercle : prolonge ton arc de l’autre côté de (d), pour qu’il coupe le premier." },
        { t: "point", nom: "M'", ou: () => Mp, txt: "Les deux arcs se coupent en <b>M′</b> : place-le.", rate: "M′ est l’autre point d’intersection des deux arcs, de l’autre côté de (d).", ok: "M′ est placé." }
      ],
      fin: g => { seg(g, M, Mp, { style: "stroke-width:1.8;stroke-dasharray:6 5" }); angleDroit(g, H, u, 12); tiret(g, M, H, 2); tiret(g, H, Mp, 2); },
      bravo: "Bravo ! E et F sont chacun à égale distance de M et de M′ : (d) est la médiatrice de [MM′]."
    });
  })();

  /* ================= ATELIER : BISSECTRICE AU COMPAS ================= */
  (function () {
    const O = [130, 470], a2 = -55 * DEG, X = polar(O, 520, 0), Y = polar(O, 520, a2);
    const G = st => sub(add(st.pts.E, st.pts.F), O);
    atelier({
      id: "bis",
      pts: { O },
      lab: { O: [-18, 14], E: [6, 24], F: [-22, -4], G: [18, -14] },
      depart: [[600, 530], [650, 530]],
      decor: g => {
        seg(g, O, X, { style: "stroke-width:2.5" }); seg(g, O, Y, { style: "stroke-width:2.5" });
        nomPt(g, X, "x", -14, 20); nomPt(g, Y, "y", 18, 6);
      },
      intro: "Pique la pointe du compas sur le sommet O de l’angle.",
      etapes: [
        { t: "arc", c: "O", rSol: 3, rf: r => r < 1.2 * U ? "Écartement trop petit : prends au moins 1,5 cm pour y voir clair." : null,
          couvre: r => [polar(O, r, 0), polar(O, r, a2)], txt: "Un arc de centre <b>O</b> coupe les côtés en <b>E</b> et <b>F</b>.", ok: "L’arc coupe les deux côtés : voici E et F.",
          encore: "Ton arc doit couper les <b>deux</b> côtés de l’angle : continue de tourner.",
          apres: st => { st.pts.E = polar(O, st.ctx.r0, 0); st.pts.F = polar(O, st.ctx.r0, a2); } },
        { t: "arc", c: "E", rDe: 0, couvre: (r, st) => [G(st)], txt: "Même écartement : un arc de centre <b>E</b>, à l’intérieur de l’angle.", ok: "Arc de centre E tracé.", encore: "Le centre et l’écartement sont bons : prolonge ton arc à l’intérieur de l’angle." },
        { t: "arc", c: "F", rDe: 0, couvre: (r, st) => [G(st)], txt: "Même écartement : un arc de centre <b>F</b>, qui coupe le précédent en <b>G</b>.", ok: "Les deux arcs se coupent.", encore: "Le centre et l’écartement sont bons : prolonge ton arc pour qu’il coupe l’arc de centre E." },
        { t: "point", nom: "G", ou: st => G(st), txt: "Place <b>G</b> à l’intersection des deux arcs.", ok: "G est placé." },
        { t: "ligne", a: "O", b: "G", demi: true, coul: C.orange, txt: "Je trace la demi-droite <b>[OG)</b> : clique sur O, puis sur G.", rate: "La bissectrice part du sommet O et passe par G." }
      ],
      fin: (g, st) => {
        const ag = ang(O, G(st));
        [[a2, ag], [ag, 0]].forEach(([p, q]) => {
          S("path", { d: arcD(O, 62, p, q), fill: "none", stroke: C.orange, "stroke-width": 2.5 }, g);
          const m = polar(O, 62, (p + q) / 2), v = unit(sub(m, O));
          seg(g, add(m, mul(v, -6)), add(m, mul(v, 6)), { style: `stroke:${C.orange};stroke-width:2.5` });
        });
      },
      bravo: "Bravo ! OE = OF = EG = FG : [OG) partage l’angle en deux angles de même mesure."
    });
  })();

  Diapo.demarrer();
})();
