/* =====================================================================
   COURS INTERACTIFS — constructions guidées (à charger après moteur-cours.js)
   Repris du cours « Cercles et disques » (cercles.js), avec en plus :
     - l'étape « angle »  : tracer une demi-droite au rapporteur (le rapporteur est posé,
                            l'élève fait tourner la demi-droite et lit la bonne graduation) ;
     - l'étape « report » : placer un point sur une demi-droite à une distance donnée.
   Tout est exposé dans window.Constr.
   ===================================================================== */
(function () {
  const { S, T, nb } = Diapo;
  const $ = s => document.querySelector(s);
  const C = { bleu: "#1f5fa8", vert: "#2e8b57", orange: "#d9822b", violet: "#6b5bb5", rouge: "#c4302b", jaune: "#d9a400", gris: "#8796aa", texte: "#1c2430", fonce: "#174a84", doux: "#5a6778" };
  const U = 50;               // pixels par centimètre dans les constructions
  const TAU = 2 * Math.PI, DEG = Math.PI / 180;
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mul = (a, k) => [a[0] * k, a[1] * k];
  const unit = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
  const milieu = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const ang = (c, p) => Math.atan2(p[1] - c[1], p[0] - c[0]);
  const polar = (c, r, a) => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
  const f = x => x.toFixed(1);
  const cmTxt = (px, u = U) => nb(Math.round(px / u * 10) / 10);
  const normPi = a => { a = (a % TAU + TAU) % TAU; return a > Math.PI ? a - TAU : a; };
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
  /* petit arc de codage d'angle en X entre les directions vers p et vers q (le plus petit des deux) */
  function arcAngle(g, X, p, q, r = 26, attrs = {}) {
    let a0 = ang(X, p), a1 = ang(X, q), d = normPi(a1 - a0);
    if (d < 0) { [a0, a1] = [a1, a0]; d = -d; }
    return S("path", { d: arcD(X, r, a0, a0 + d), fill: "none", stroke: C.texte, "stroke-width": 2, ...attrs }, g);
  }
  function angleDroit(g, X, u, s = 14, attrs = {}) {
    const n = [-u[1], u[0]], p = add(X, mul(u, s)), q = add(X, mul(n, s)), m = add(p, mul(n, s));
    return S("path", { d: `M${f(p[0])},${f(p[1])} L${f(m[0])},${f(m[1])} L${f(q[0])},${f(q[1])}`, fill: "none", stroke: C.texte, "stroke-width": 2, ...attrs }, g);
  }
  /* angle droit en X entre les directions vers p et vers q */
  function angleDroitEntre(g, X, p, q, s = 14, attrs = {}) {
    const u = unit(sub(p, X)), v = unit(sub(q, X)), a = add(X, mul(u, s)), b = add(X, mul(v, s)), m = add(a, mul(v, s));
    return S("path", { d: `M${f(a[0])},${f(a[1])} L${f(m[0])},${f(m[1])} L${f(b[0])},${f(b[1])}`, fill: "none", stroke: C.texte, "stroke-width": 2, ...attrs }, g);
  }
  function tiret(g, a, b, n = 1, coul = C.texte) {
    const m = milieu(a, b), u = unit(sub(b, a)), v = [-u[1], u[0]];
    for (let k = 0; k < n; k++) { const c = add(m, mul(u, (k - (n - 1) / 2) * 6)); seg(g, add(c, mul(v, -8)), add(c, mul(v, 8)), { style: `stroke:${coul};stroke-width:2.2` }); }
  }
  function interCercles(c1, r1, c2, r2) {
    const d = dist(c1, c2);
    if (d < 1e-9 || d > r1 + r2 + 1e-9 || d < Math.abs(r1 - r2) - 1e-9) return [];
    const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
    const u = unit(sub(c2, c1)), m = add(c1, mul(u, a)), n = [u[1], -u[0]];
    return [add(m, mul(n, h)), sub(m, mul(n, h))];
  }
  /* intersection de deux droites (p + t·u) et (q + s·v) */
  function interDroites(p, u, q, v) {
    const den = u[0] * v[1] - u[1] * v[0]; if (Math.abs(den) < 1e-9) return null;
    const w = sub(q, p), t = (w[0] * v[1] - w[1] * v[0]) / den;
    return add(p, mul(u, t));
  }
  function centreCirc(a, b, c) {
    const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]));
    if (Math.abs(d) < 1e-6) return null;
    const s = p => p[0] * p[0] + p[1] * p[1];
    return [(s(a) * (b[1] - c[1]) + s(b) * (c[1] - a[1]) + s(c) * (a[1] - b[1])) / d, (s(a) * (c[0] - b[0]) + s(b) * (a[0] - c[0]) + s(c) * (b[0] - a[0])) / d];
  }
  /* mesure (en degrés, entre 0 et 180) de l'angle de sommet X formé avec p et q */
  const mesure = (X, p, q) => Math.abs(normPi(ang(X, q) - ang(X, p))) / DEG;
  const posSvg = (svg, e) => { const p = Diapo.point(svg, e); return [p.x, p.y]; };
  const retour = (el, h, k) => { el.innerHTML = h || ""; el.classList.remove("ok", "ko"); if (k) el.classList.add(k); };
  const sansKbd = i => i.addEventListener("keydown", e => e.stopPropagation());
  function glisserSvg(svg, surPoint, fin) {
    let id = null;
    svg.addEventListener("pointerdown", e => { id = e.pointerId; svg.setPointerCapture(id); surPoint(posSvg(svg, e), true, e); });
    svg.addEventListener("pointermove", e => { if (e.pointerId === id) surPoint(posSvg(svg, e), false, e); });
    const stop = e => { if (e.pointerId === id) { id = null; fin && fin(); } };
    svg.addEventListener("pointerup", stop); svg.addEventListener("pointercancel", stop);
  }
  /* revoir une diapo (depuis un message) : <button data-revoir="s-id"> */
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-revoir]"); if (!b) return;
    const i = [...document.querySelectorAll(".slide")].findIndex(s => s.id === b.dataset.revoir);
    if (i >= 0) document.querySelectorAll("#sommaire a")[i].click();
  });
  const revoir = (id, txt) => ` <button class="btn" data-revoir="${id}">${txt} ↩</button>`;

  /* ---------- rapporteur dessiné : demi-disque au-dessus de la base, centre [0,0] ----------
     graduation extérieure (bleue) : 0 à droite ; graduation intérieure (rouge) : 0 à gauche */
  function rapporteur(g, R, attrs = {}) {
    const grp = S("g", attrs, g);
    const P = (a, r) => [r * Math.cos(a * DEG), -r * Math.sin(a * DEG)];
    S("path", { d: `M${R},0 A${R},${R} 0 0 0 ${-R},0 Z`, fill: "rgba(31,95,168,.08)", stroke: C.bleu, "stroke-width": 2 }, grp);
    for (let d = 0; d <= 180; d += 1) {
      const l = d % 10 === 0 ? R * 0.09 : d % 5 === 0 ? R * 0.06 : R * 0.03;
      const p = P(d, R), q = P(d, R - l);
      S("line", { x1: f(p[0]), y1: f(p[1]), x2: f(q[0]), y2: f(q[1]), stroke: C.bleu, "stroke-width": d % 10 ? 0.8 : 1.5 }, grp);
      if (d % 10 === 0) {
        const a = P(d, R * 0.8), b = P(d, R * 0.64), dy = d === 0 || d === 180 ? -8 : 0;
        T(grp, a[0], a[1] + dy, String(d), { style: "font-size:12px;font-weight:700", fill: C.fonce });
        T(grp, b[0], b[1] + dy, String(180 - d), { style: "font-size:11px;font-weight:700", fill: C.rouge });
      }
    }
    S("line", { x1: -R, y1: 0, x2: R, y2: 0, stroke: C.bleu, "stroke-width": 2 }, grp);
    S("path", { d: "M-8,0 L8,0 M0,-8 L0,0", stroke: C.bleu, "stroke-width": 2 }, grp);
    return grp;
  }

  /* ===================== COMPAS VIRTUEL ===================== */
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
    return { get P() { return P; }, get r() { return dist(P, M); }, place(p, m) { P = p.slice(); M = m.slice(); draw(); }, montrer(v) { g.style.display = v ? "" : "none"; } };
  }
  const dansArc = (a, phi, tol = 3 * DEG) => {
    if (a.a1 - a.a0 >= TAU - 0.01) return true;
    const t = ((phi - a.a0) % TAU + TAU) % TAU;
    return t <= a.a1 - a.a0 + tol || t >= TAU - tol;
  };

  /* =====================================================================
     CONSTRUCTION GUIDÉE — étapes vérifiées une à une. Types d'étapes :
       pointe {p} · ecart {p, r | pt} · arc {c, r|pt|rDe|rf, couvre(r, st) | plein}
       milieu {a, b, nom} · point {nom, ou(st)} · ligne {a, b, demi, seg}
       angle  {o, vers, a, sens, nom}  : demi-droite d'origine o faisant un angle a (degrés) avec [o vers),
                                         du côté sens = +1 (au-dessus si vers est à droite) ; le rapporteur est posé sur [o vers)
       report {o, ray, r, nom}         : placer nom sur la demi-droite ray, à r cm de o
     Dans la page : #fig-ID, #ID-etapes, #ID-ret, #ID-gom, #ID-raz, #ID-sol
     ===================================================================== */
  function atelier(cfg) {
    const id = cfg.id, svg = $("#fig-" + id), liste = $("#" + id + "-etapes"), ret = $("#" + id + "-ret");
    svg.style.touchAction = "none";
    const E = cfg.etapes, N = E.length;
    let st, compas, L, rot = null;
    const msg = (h, k) => retour(ret, h, k);
    const sansBalises = h => h.replace(/<[^>]+>/g, "");
    const nomAff = n => n.replace("'", "′");
    function init() {
      svg.innerHTML = "";
      L = { fond: S("g", {}, svg), arcs: S("g", {}, svg), dyn: S("g", {}, svg), rap: S("g", {}, svg), vise: S("g", { style: "pointer-events:none" }, svg), sel: S("g", { style: "pointer-events:none" }, svg), pts: S("g", { style: "pointer-events:none" }, svg), comp: S("g", {}, svg) };
      st = { pts: {}, arcs: [], k: 0, sel: null, ctx: { rays: {} }, n: 0 };
      for (const k in cfg.pts) st.pts[k] = cfg.pts[k].slice();
      cfg.decor && cfg.decor(L.fond, st);
      compas = Compas(svg, L.comp, L.arcs, { depart: cfg.depart || [[600, 520], [650, 520]], pts: () => Object.values(st.pts), change: surCompas, arc: surArc, clic: q => { const e = E[st.k]; if (e && e.t !== "arc" && e.t !== "pointe" && e.t !== "ecart") clic(q); } });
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
        nomPt(L.pts, X, nomAff(n), o[0], o[1]);
      }
    }
    /* outils visibles selon l'étape : compas, ou rapporteur posé */
    function outils() {
      const e = E[st.k];
      const avecCompas = cfg.compas !== false && !(e && (e.t === "angle" || e.t === "report"));
      compas.montrer(avecCompas);
      L.rap.innerHTML = "";
      if (e && e.t === "angle") {
        const o = st.pts[e.o], th0 = ang(o, st.pts[e.vers]), rotDeg = (e.sens > 0 ? th0 : th0 - Math.PI) / DEG;
        rapporteur(L.rap, e.R || 150, { transform: `translate(${f(o[0])},${f(o[1])}) rotate(${f(rotDeg)})`, style: "pointer-events:none" });
        const th = th0 - e.sens * 120 * DEG; // position de départ de la demi-droite mobile
        rot = { e, o, th0, th: th };
        dessineRot();
      } else if (rot) { rot = null; L.vise.innerHTML = ""; }
    }
    function dessineRot() {
      L.vise.innerHTML = "";
      if (!rot) return;
      const q = polar(rot.o, Math.min((rot.e.L || 7) * U, (rot.e.R || 150) + 70), rot.th); // poignée toujours visible
      seg(L.vise, rot.o, q, { style: `stroke:${C.violet};stroke-width:2.5` });
      S("circle", { cx: f(q[0]), cy: f(q[1]), r: 11, fill: C.violet, stroke: "#fff", "stroke-width": 2.5 }, L.vise);
    }
    function maj() { [...liste.children].forEach((li, i) => { li.className = i < st.k ? "ok" : i === st.k ? "cur" : ""; }); dessinePts(); outils(); }
    function valide(i) {
      while (st.k <= i && st.k < N) { const e = E[st.k]; st.k++; e.apres && e.apres(st, L.dyn); }
      maj();
      if (st.k >= N) { cfg.fin && cfg.fin(L.dyn, st); msg(cfg.bravo, "ok"); return true; }
      return false;
    }
    const suite = () => E[st.k] ? " Étape suivante : " + sansBalises(E[st.k].txt) : "";
    const nomEn = X => { for (const [n, Y] of Object.entries(st.pts)) if (n[0] !== "_" && dist(X, Y) < 0.6) return nomAff(n); return null; };
    function okC(e) {
      if (dist(compas.P, st.pts[e.p]) > 0.5) return false;
      if (e.t === "pointe") return true;
      const rv = e.pt ? dist(st.pts[e.p], st.pts[e.pt]) : e.r * U;
      return Math.abs(compas.r - rv) < 0.6;
    }
    function surCompas() {
      let e = E[st.k], fait = null;
      while (e && (e.t === "pointe" || e.t === "ecart") && okC(e)) { fait = e; if (valide(st.k)) return; e = E[st.k]; }
      if (fait) msg("✓ " + (fait.ok || "C’est bien ça.") + suite(), "ok");
    }
    function diag(e, i, arc) {
      const c = st.pts[e.c];
      if (dist(arc.c, c) > 0.6) {
        const n = nomEn(arc.c);
        return n ? `Ta pointe était sur ${n} : pour cet arc, il faut la piquer sur ${nomAff(e.c)}.` : `Ta pointe n’était sur aucun point : pique-la exactement sur ${nomAff(e.c)} (elle s’y accroche).`;
      }
      const prem = st.arcs.find(a => a.step === i);
      if (prem && Math.abs(arc.r - prem.r) > 0.6) return `Garde le même écartement que pour ton premier arc de centre ${nomAff(e.c)} (${cmTxt(prem.r)} cm).`;
      if (e.r != null && Math.abs(arc.r - e.r * U) > 0.6) return `Ton écartement était de ${cmTxt(arc.r)} cm : il faut ${nb(e.r)} cm${e.pourquoi ? ", " + e.pourquoi : ""}.`;
      if (e.pt && Math.abs(arc.r - dist(c, st.pts[e.pt])) > 0.6) return `Ton arc ne passe pas par ${nomAff(e.pt)} : pose la mine exactement sur ${nomAff(e.pt)} pour prendre l’écartement ${nomAff(e.c)}${nomAff(e.pt)}.`;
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
      if (couvert(e, i)) { if (!valide(i)) msg("✓ " + (e.ok || "Bien !") + suite(), "ok"); }
      else msg(e.plein ? "Le centre et l’écartement sont bons… continue de tourner pour faire un tour complet." : (e.encore || "Le centre et l’écartement sont bons, mais ton arc est trop court : il doit passer là où les arcs vont se couper. Continue de tourner."));
    }
    function gommerDernier() {
      const a = st.arcs[st.arcs.length - 1];
      if (!a) { msg("Il n’y a pas d’arc à gommer."); return; }
      if (a.step < st.k) { msg("Ce dernier arc fait partie d’une étape déjà validée : pour tout reprendre, clique sur « Recommencer »."); return; }
      st.arcs.pop(); a.el.remove(); msg("Arc gommé.");
    }
    function posMilieu(e, q) {
      const a = st.pts[e.a], b = st.pts[e.b], ab = dist(a, b), u = unit(sub(b, a));
      const v = sub(q, a), t0 = v[0] * u[0] + v[1] * u[1], perp = Math.abs(v[0] * u[1] - v[1] * u[0]);
      if (perp > 18 || t0 < -12 || t0 > ab + 12) return null;
      const t = Math.min(ab, Math.max(0, Math.round(t0 / (U / 10)) * (U / 10)));
      return { X: add(a, mul(u, t)), t, ab, u };
    }
    /* position d'un clic sur une demi-droite enregistrée, au millimètre */
    function posRay(e, q) {
      const r = st.ctx.rays[e.ray]; if (!r) return null;
      const u = [Math.cos(r.th), Math.sin(r.th)], v = sub(q, r.o), t0 = v[0] * u[0] + v[1] * u[1], perp = Math.abs(v[0] * u[1] - v[1] * u[0]);
      if (perp > 18 || t0 < -12) return null;
      const t = Math.max(0, Math.round(t0 / (U / 10)) * (U / 10));
      return { X: add(r.o, mul(u, t)), t, u };
    }
    function survol(q) {
      if (rot) return;
      L.vise.innerHTML = "";
      const e = E[st.k]; if (!e) return;
      if (e.t === "milieu") {
        const p = posMilieu(e, q); if (!p) return;
        const a = st.pts[e.a], n = [p.u[1], -p.u[0]];
        seg(L.vise, add(p.X, mul(n, -12)), add(p.X, mul(n, 12)), { style: `stroke:${C.bleu};stroke-width:3` });
        const m1 = add(milieu(a, p.X), mul(n, 22)), m2 = add(milieu(p.X, st.pts[e.b]), mul(n, 22));
        T(L.vise, m1[0], m1[1], cmTxt(p.t) + " cm", { class: "lab gras", fill: C.bleu, style: "font-size:16px" });
        T(L.vise, m2[0], m2[1], cmTxt(p.ab - p.t) + " cm", { class: "lab gras", fill: C.bleu, style: "font-size:16px" });
      } else if (e.t === "report") {
        const p = posRay(e, q); if (!p) return;
        const o = st.ctx.rays[e.ray].o, n = [p.u[1], -p.u[0]], s = e.cote || 1;
        seg(L.vise, add(p.X, mul(n, -12)), add(p.X, mul(n, 12)), { style: `stroke:${C.bleu};stroke-width:3` });
        const m = add(milieu(o, p.X), mul(n, 24 * s));
        T(L.vise, m[0], m[1], cmTxt(p.t) + " cm", { class: "lab gras", fill: C.bleu, style: "font-size:16px;paint-order:stroke;stroke:#fff;stroke-width:5px" });
      }
    }
    function traceLigne(e) {
      const a = st.pts[e.a], b = st.pts[e.b], u = unit(sub(b, a));
      const p1 = e.seg || e.demi ? a : add(a, mul(u, -1500)), p2 = e.seg ? b : add(a, mul(u, 1500));
      S("line", { x1: f(p1[0]), y1: f(p1[1]), x2: f(p2[0]), y2: f(p2[1]), stroke: e.coul || C.violet, "stroke-width": e.seg ? 2.5 : 3, "stroke-linecap": "round" }, L.dyn);
    }
    function traceRay(e, th) {
      const o = st.pts[e.o];
      st.ctx.rays[e.nom] = { o, th };
      seg(L.dyn, o, polar(o, (e.L || 7) * U, th), { style: `stroke:${C.gris};stroke-width:2` });
      const th0 = ang(o, st.pts[e.vers]), a0 = Math.min(th0, th0 + normPi(th - th0)), d = Math.abs(normPi(th - th0));
      S("path", { d: arcD(o, 30, a0, a0 + d), fill: "none", stroke: C.orange, "stroke-width": 2 }, L.dyn);
      const m = polar(o, 50, th0 + normPi(th - th0) / 2);
      T(L.dyn, m[0], m[1], e.a + "°", { class: "lab gras", fill: C.orange, style: "font-size:16px" });
    }
    /* la demi-droite mobile suit le pointeur ; on vérifie au relâchement */
    function tourner(q) { if (!rot) return; rot.th = ang(rot.o, q); const m = Math.round(rot.e.sens * normPi(rot.th0 - rot.th) / DEG); rot.th = rot.th0 - rot.e.sens * m * DEG; rot.m = m; dessineRot(); }
    function lacher() {
      if (!rot || rot.m == null) return;
      const e = rot.e, m = Math.abs(rot.m - e.a) <= 1 ? e.a : rot.m; // tolérance de 1° (précision du rapporteur)
      if (m === e.a) { traceRay(e, rot.th0 - e.sens * e.a * DEG); if (!valide(st.k)) msg(`✓ L’angle mesure bien ${e.a}°.` + suite(), "ok"); }
      else if (m < 0) msg(`Ta demi-droite est du mauvais côté de [${e.o}${e.vers}] : trace l’angle au-dessus, du côté du rapporteur.`, "ko");
      else if (Math.abs(m - (180 - e.a)) <= 1) msg(`Tu as lu la mauvaise graduation : ton angle mesure ${m}°, pas ${e.a}°. Pars du <b>0</b> qui est sur [${e.o}${e.vers}) et suis cette graduation-là.` + (e.revoir ? revoir(e.revoir, "Revoir la méthode") : ""), "ko");
      else msg(`Ton angle mesure ${m}°. Il faut ${e.a}° : lis la graduation qui part du 0 posé sur [${e.o}${e.vers}).`, "ko");
    }
    function clic(q) {
      const e = E[st.k]; if (!e) return;
      if (e.t === "milieu") {
        const p = posMilieu(e, q);
        if (!p) { msg(`Clique sur le segment [${e.a}${e.b}] pour y placer ${e.nom}.`, "ko"); return; }
        if (Math.abs(p.t - p.ab / 2) < 0.5) { st.pts[e.nom] = p.X; L.vise.innerHTML = ""; if (!valide(st.k)) msg(`✓ ${e.a}${e.nom} = ${cmTxt(p.t)} cm et ${e.nom}${e.b} = ${cmTxt(p.ab - p.t)} cm : ${e.nom} est bien le milieu de [${e.a}${e.b}].` + suite(), "ok"); }
        else msg(`Ici, tu es à ${cmTxt(p.t)} cm de ${e.a} et à ${cmTxt(p.ab - p.t)} cm de ${e.b} : ce n’est pas le milieu.`, "ko");
      } else if (e.t === "report") {
        const p = posRay(e, q);
        if (!p) { msg(`Clique sur la demi-droite tracée pour y placer ${e.nom}.`, "ko"); return; }
        if (Math.abs(p.t - e.r * U) < 0.6) { st.pts[e.nom] = p.X; L.vise.innerHTML = ""; if (!valide(st.k)) msg(`✓ ${e.o}${e.nom} = ${nb(e.r)} cm.` + suite(), "ok"); }
        else msg(`Ici, tu es à ${cmTxt(p.t)} cm de ${e.o} : il faut ${e.o}${e.nom} = ${nb(e.r)} cm. Le zéro de la règle est sur ${e.o}.`, "ko");
      } else if (e.t === "point") {
        const X = e.ou(st);
        if (dist(q, X) < 18) { st.pts[e.nom] = X; if (!valide(st.k)) msg("✓ " + (e.ok || `Le point ${nomAff(e.nom)} est placé.`) + suite(), "ok"); }
        else msg(e.rate || `Clique exactement à l’intersection pour placer ${nomAff(e.nom)}.`, "ko");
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
        traceLigne(e); if (!valide(st.k)) msg("✓ " + (e.ok || "Tracé !") + suite(), "ok");
      } else msg("Pour cette étape, on se sert du compas : fais glisser sa pointe, sa mine ou sa poignée ↻.");
    }
    function solution() {
      st.sel = null; L.sel.innerHTML = ""; L.vise.innerHTML = ""; rot = null;
      let garde = 0;
      while (st.k < N && garde++ < 60) {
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
        else if (e.t === "angle") { const o = st.pts[e.o]; traceRay(e, ang(o, st.pts[e.vers]) - e.sens * e.a * DEG); }
        else if (e.t === "report") { const r = st.ctx.rays[e.ray]; st.pts[e.nom] = polar(r.o, e.r * U, r.th); }
        valide(i);
      }
      msg(cfg.bravo + " <i>(Clique sur « Recommencer » pour la faire toi-même.)</i>", "ok");
    }
    svg.addEventListener("pointerdown", e => {
      if (e.target.closest(".compas")) return;
      const q = posSvg(svg, e);
      if (rot) { svg.setPointerCapture(e.pointerId); rot.drag = true; tourner(q); return; }
      clic(q);
    });
    svg.addEventListener("pointermove", e => {
      if (rot) { if (rot.drag) tourner(posSvg(svg, e)); return; }
      if (e.buttons && e.target.closest(".compas")) return; survol(posSvg(svg, e));
    });
    const fin = () => { if (rot && rot.drag) { rot.drag = false; lacher(); } };
    svg.addEventListener("pointerup", fin); svg.addEventListener("pointercancel", fin);
    svg.addEventListener("pointerleave", () => { if (!rot) L.vise.innerHTML = ""; });
    const bouton = (s, fn) => { const b = $("#" + id + s); if (b) b.addEventListener("click", fn); };
    bouton("-gom", gommerDernier); bouton("-raz", init); bouton("-sol", solution);
    init();
    return { recommencer: init };
  }

  window.Constr = { C, U, TAU, DEG, dist, add, sub, mul, unit, milieu, ang, polar, f, cmTxt, normPi, croix, nomPt, pt, seg, cercle, droite, arcD, arcAngle, angleDroit, angleDroitEntre, tiret,
    interCercles, interDroites, centreCirc, mesure, posSvg, retour, sansKbd, glisserSvg, revoir, rapporteur, Compas, atelier };
})();
