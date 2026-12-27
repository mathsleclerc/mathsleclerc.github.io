/* =====================================================================
   L'ÎLE AU TRÉSOR — décors et perroquet
   DECORS.scene(k) : k = 0 (arrivée), 1 à 7 (les lieux), 8 (le trésor).
   La journée avance avec la partie : l'aube sur la plage, la nuit à la grotte.
   ===================================================================== */
const DECORS = (() => {
  const W = 960, H = 380;
  const HEURES = [ // ciel haut, ciel bas, mer, mer sombre, sol, sol sombre, silhouettes lointaines
    ["#f3b48b", "#fde8c4", "#4f9ea3", "#2f7c86", "#e9cf94", "#c9a866", "#8fa8a0"],
    ["#9fd3d6", "#fdf0d2", "#4ba7ab", "#2b8790", "#f0d9a0", "#d4b670", "#8db6ab"],
    ["#6fc0d4", "#e3f4ea", "#3b9cab", "#237c8d", "#a9bf6c", "#7f9b4b", "#7fae98"],
    ["#58b2d0", "#d8f0ee", "#3593a8", "#1f7389", "#b9c56d", "#8a9f49", "#7dab8f"],
    ["#7fb7c4", "#fbe3b0", "#3d8f9b", "#256f7e", "#e6c98a", "#c19f5c", "#8aa58f"],
    ["#c9626a", "#fbc27a", "#8a5a72", "#5e3f5e", "#6b4a4a", "#4a3238", "#7a4f62"],
    ["#4a3f73", "#d98a80", "#4c4a78", "#35345c", "#5d5a6b", "#3f3d50", "#5a4d78"],
    ["#0f1c3d", "#2f4a73", "#1b3357", "#122542", "#38405a", "#232a40", "#223a5e"],
    ["#0f1c3d", "#2f4a73", "#1b3357", "#122542", "#38405a", "#232a40", "#223a5e"]
  ];
  const nuage = (x, y, k, o = .8) => `<g transform="translate(${x},${y}) scale(${k})" fill="#fff" opacity="${o}"><ellipse rx="46" ry="13"/><ellipse cx="-14" cy="-10" rx="21" ry="15"/><ellipse cx="13" cy="-14" rx="25" ry="19"/></g>`;
  const palmier = (x, y, k = 1, sombre = false) => `<g transform="translate(${x},${y}) scale(${k})">
    <path d="M-7,0 Q-16,-70 14,-138 L22,-134 Q0,-70 9,0 Z" fill="${sombre ? "#2a2333" : "#9a6b3f"}"/>
    ${[-168, -140, -105, -62, -28, 4, 28].map((a, i) => `<path transform="translate(18,-137) rotate(${a})" d="M0,0 Q36,-26 86,2 Q44,-8 0,6 Z" fill="${sombre ? "#1f2b33" : i % 2 ? "#3f8a4f" : "#2f7345"}"/>`).join("")}
    <circle cx="12" cy="-130" r="6" fill="${sombre ? "#1c1822" : "#6b4426"}"/><circle cx="24" cy="-128" r="6" fill="${sombre ? "#1c1822" : "#7a5030"}"/></g>`;
  const bateau = (x, y, k) => `<g transform="translate(${x},${y}) scale(${k})"><g class="tangue"><path d="M-84,0 H88 Q74,40 44,42 H-52 Q-78,36 -84,0 Z" fill="#6d3f24"/><path d="M-84,0 H88 L85,9 H-81 Z" fill="#8f5a35"/><path d="M-34,0 V-120 M30,0 V-140" stroke="#4b2d1a" stroke-width="6"/><path d="M-76,-24 Q-52,-62 -72,-104 H-2 Q14,-62 -4,-24 Z" fill="#fbf1d9"/><path d="M-6,-26 Q18,-72 -4,-124 H72 Q90,-72 70,-26 Z" fill="#fffaf0"/><path d="M30,-140 h34 l-9,9 l9,9 h-34 z" fill="#b3372a"/></g></g>`;
  const etoiles = () => { let s = ""; for (let i = 0; i < 60; i++) s += `<circle cx="${(i * 173 + 37) % W}" cy="${(i * 97 + 11) % 190}" r="${.8 + (i % 3) * .5}" fill="#fff" opacity="${.35 + (i % 4) * .16}"/>`; return s; };
  const vagues = (y, c) => `<g stroke="${c}" stroke-width="3" stroke-linecap="round" opacity=".55" class="houle">${[0, 1, 2, 3].map(r => [0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M${i * 150 + r * 58 - 30},${y + 16 + r * 19} q15,-6 30,0"/>`).join("")).join("")}</g>`;

  function base(k, { horizon = 215, sol = null, ile = true } = {}) {
    const [c1, c2, m1, m2, , , loin] = HEURES[k];
    return `<defs><linearGradient id="ci${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
      <linearGradient id="me${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${m1}"/><stop offset="1" stop-color="${m2}"/></linearGradient>
      <radialGradient id="lu${k}"><stop offset="0" stop-color="#ffe6a3" stop-opacity=".95"/><stop offset="1" stop-color="#ffb84d" stop-opacity="0"/></radialGradient></defs>
      <rect width="${W}" height="${horizon + 2}" fill="url(#ci${k})"/>${k >= 6 ? etoiles() : ""}
      <rect y="${horizon}" width="${W}" height="${H - horizon}" fill="url(#me${k})"/>
      ${ile ? `<path d="M610,${horizon + 1} q50,-42 96,-24 q40,-34 86,0 q46,-8 84,24 z" fill="${loin}" opacity=".6"/>` : ""}
      ${vagues(horizon, "#fff")}${sol ? `<path d="${sol}" fill="${HEURES[k][4]}"/>` : ""}`;
  }
  const S = [];
  S[0] = () => base(0, { ile: false }) + `<circle cx="700" cy="206" r="58" fill="#fff3cf"/><rect y="215" width="960" height="165" fill="url(#me0)"/>` + vagues(212, "#fff") + nuage(150, 70, 1.1) + nuage(840, 60, .8) +
    `<path d="M470,300 Q520,196 610,214 Q650,120 728,166 Q800,140 838,214 Q930,216 960,262 V340 H470 Z" fill="#5c8f62"/><path d="M640,214 Q664,136 728,166 Q700,176 690,214 Z" fill="#79a873"/><path d="M380,380 Q470,280 960,276 V380 Z" fill="#e9cf94"/><path d="M330,380 Q520,304 960,312 V380 Z" fill="#f3dfae"/>` +
    palmier(560, 316, .82) + palmier(868, 318, 1.02) + palmier(790, 304, .62) + bateau(220, 254, 1.05);
  S[1] = () => base(1, { sol: "M0,300 Q260,238 520,286 T960,262 V380 H0 Z" }) + nuage(200, 66, 1.1) + nuage(560, 46, .8) + `<circle cx="800" cy="82" r="38" fill="#fff6d8"/>` +
    `<path d="M0,330 Q300,286 960,318 V380 H0 Z" fill="#f7e6b8"/>` + palmier(136, 318, 1.22) + palmier(236, 304, .78) +
    `<g fill="none" stroke="#b08f4c" stroke-width="4" stroke-linecap="round"><ellipse cx="560" cy="326" rx="150" ry="28"/></g><path d="M560,326 L700,316" stroke="#b08f4c" stroke-width="3" stroke-dasharray="8 7"/><path d="M552,328 l4,-54 l10,0 l2,54 z" fill="#7a5230"/><circle cx="700" cy="316" r="9" fill="#8e8a80"/><circle cx="436" cy="312" r="10" fill="#a39e92"/><circle cx="520" cy="354" r="8" fill="#7f7a70"/><circle cx="640" cy="348" r="11" fill="#99948a"/><circle cx="790" cy="342" r="10" fill="#8e8a80"/><path d="M850,336 q22,-26 44,0 q-22,12 -44,0" fill="#d9793b"/><path d="M850,336 l-10,-8 M894,336 l10,-8" stroke="#d9793b" stroke-width="5" stroke-linecap="round"/>`;
  S[2] = () => base(2, { horizon: 190, sol: "M0,250 Q240,196 520,236 T960,214 V380 H0 Z" }) + nuage(720, 56, 1) + nuage(330, 74, .7) +
    `<path d="M0,316 Q380,272 960,312 V380 H0 Z" fill="#8fa957"/>` + palmier(90, 300, 1.15) + palmier(880, 292, 1.1) +
    `<path d="M280,322 L410,138 L540,322 Z" fill="#d9793b"/><path d="M410,138 L540,322 H470 Z" fill="#b85f27"/><path d="M372,322 L410,214 L448,322 Z" fill="#4a2818"/><path d="M410,138 v-34 l34,12 l-34,12" fill="#b3372a" stroke="#4b2d1a" stroke-width="3"/>` +
    `<g transform="translate(660,326)"><path d="M-34,0 L34,-12 M-34,-12 L34,0" stroke="#5a3a22" stroke-width="11" stroke-linecap="round"/><path class="flamme" d="M0,-78 Q32,-40 20,-14 Q0,0 -20,-14 Q-30,-40 -8,-54 Q-6,-66 0,-78 Z" fill="#f0852f"/><path class="flamme" d="M2,-48 Q16,-28 10,-13 Q0,-6 -10,-13 Q-12,-28 2,-48 Z" fill="#fbd45e"/></g>` +
    `<g transform="translate(790,318) rotate(-6)"><rect x="-46" y="-30" width="92" height="60" fill="#f6ead0" stroke="#a98a55" stroke-width="3"/><circle cx="-6" cy="0" r="19" fill="none" stroke="#1f5fa8" stroke-width="3"/><path d="M-6,0 h19 M22,-16 L34,16" stroke="#b3372a" stroke-width="3"/></g>`;
  S[3] = () => base(3, { horizon: 200, sol: "M0,276 Q200,262 400,226 Q520,206 660,240 T960,250 V380 H0 Z" }) + nuage(160, 74, 1.2) + nuage(780, 60, .9) +
    `<path d="M0,330 Q440,276 960,326 V380 H0 Z" fill="#a2b356"/><path d="M438,300 L462,138 H542 L566,300 Z" fill="#fbf1d9"/><path d="M516,138 H542 L566,300 H528 Z" fill="#e3d2aa"/><path d="M450,140 L502,86 L554,140 Z" fill="#9c4a2f"/><path d="M484,300 v-38 q18,-20 36,0 v38 z" fill="#5a3218"/><circle cx="502" cy="196" r="11" fill="#6fb1c4" stroke="#7a5230" stroke-width="4"/>
     <circle cx="502" cy="142" r="118" fill="none" stroke="#b3372a" stroke-width="2.5" stroke-dasharray="9 8" opacity=".85"/><g transform="translate(502,142)"><g class="ailes">${[0, 90, 180, 270].map(a => `<g transform="rotate(${a})"><path d="M0,0 V-116" stroke="#5a3a22" stroke-width="6"/><path d="M4,-22 H32 V-114 H4 Z" fill="#fffaf0" stroke="#a98a55" stroke-width="2.5"/><path d="M4,-45 H32 M4,-68 H32 M4,-91 H32" stroke="#a98a55" stroke-width="2"/></g>`).join("")}<circle r="9" fill="#5a3a22"/></g></g>` + palmier(140, 318, .9) + palmier(830, 306, .85) +
    `<g fill="#d8b45a"><path d="M640,336 q20,-46 40,0 z"/><path d="M690,342 q17,-38 34,0 z"/></g>`;
  S[4] = () => base(4, { horizon: 205, sol: "M0,318 Q360,262 960,300 V380 H0 Z" }) + `<circle cx="180" cy="110" r="44" fill="#fff0c0"/>` + nuage(420, 64, 1) + nuage(880, 84, .7) +
    `<g transform="translate(520,290) rotate(-11)"><path d="M-220,-70 Q0,-34 210,-104 Q196,6 120,28 H-150 Q-206,-6 -220,-70 Z" fill="#7d4f2e"/><path d="M-214,-46 Q0,-10 206,-80 M-202,-20 Q0,14 190,-46" stroke="#5a351c" stroke-width="5" fill="none"/><path d="M-60,-14 l28,-20 l34,10 l-6,30 l-40,6 z" fill="#2f1c10"/><path d="M-90,-54 L-70,-220 M70,-60 L62,-176 L88,-190" stroke="#4b2d1a" stroke-width="11" stroke-linecap="round" fill="none"/><path d="M-150,-196 L-4,-206 Q-30,-140 -8,-96 L-70,-112 L-98,-84 L-136,-104 Q-126,-150 -150,-196 Z" fill="#efe4cb"/><circle cx="-140" cy="-28" r="13" fill="#2f1c10"/><circle cx="118" cy="-40" r="13" fill="#2f1c10"/></g>
     <path d="M0,350 Q360,306 960,334 V380 H0 Z" fill="#f0d9a0"/><g transform="translate(800,318)"><rect x="-10" y="-36" width="66" height="72" rx="16" fill="#8f5a35"/><circle r="36" fill="#a86c40"/><circle r="36" fill="none" stroke="#4b4038" stroke-width="6"/><circle r="26" fill="none" stroke="#6d3f24" stroke-width="2"/><path d="M-24,-10 H24 M-26,6 H26" stroke="#6d3f24" stroke-width="2.5"/></g><path d="M250,364 H740" stroke="#b08f4c" stroke-width="4" stroke-dasharray="14 10"/>` + palmier(76, 338, 1.1);
  const phare = (x, y, k, sens) => `<g transform="translate(${x},${y}) scale(${k})"><path class="faisceau" d="M0,-196 L${sens * 304},-262 V-124 Z" fill="#ffe9a8" opacity=".42"/><path d="M-34,0 L-20,-176 H20 L34,0 Z" fill="#fbf1e2"/><path d="M-31,-40 H31 L27,-84 H-27 Z M-24,-124 H24 L20.5,-164 H-20.5 Z" fill="#b3372a"/><rect x="-28" y="-184" width="56" height="9" fill="#3b2a30"/><rect x="-16" y="-210" width="32" height="27" fill="#ffe28a"/><path d="M-22,-210 L0,-234 L22,-210 Z" fill="#8e2a22"/></g>`;
  S[5] = () => base(5, { horizon: 220, ile: false }) + `<circle cx="480" cy="196" r="62" fill="#ffe0a0"/><rect y="220" width="960" height="160" fill="url(#me5)"/>` + vagues(220, "#ffd9a8") + nuage(700, 60, .9, .35) + nuage(230, 52, .8, .35) +
    `<path d="M0,310 Q90,258 220,276 Q330,296 360,340 H0 Z M960,310 Q880,258 744,276 Q640,296 604,340 H960 Z" fill="#6b4a4a"/><path d="M0,346 Q480,318 960,346 V380 H0 Z" fill="#4a3238"/>` + phare(170, 288, 1.02, 1) + phare(790, 288, 1.02, -1) +
    `<path d="M480,356 V120" stroke="#fff3cf" stroke-width="3" stroke-dasharray="4 11" stroke-linecap="round"/><path d="M212,352 H468 M492,352 H748" stroke="#fff3cf" stroke-width="2" opacity=".5"/>`;
  const statue = `<path d="M-30,0 h60 v-14 h-60 z M-22,-14 h44 v-10 h-44 z" fill="#b9ac9a"/><path d="M-16,-24 Q-22,-72 -9,-96 H9 Q22,-72 16,-24 Z" fill="#d3c7b3"/><circle cy="-110" r="15" fill="#d3c7b3"/><path d="M14,-88 L40,-116 L45,-110 L20,-72 Z" fill="#d3c7b3"/><circle cx="46" cy="-120" r="9" fill="#f5c84b"/>`;
  S[6] = () => base(6, { horizon: 210, sol: "M0,250 Q300,214 960,240 V380 H0 Z" }) +
    `<path d="M270,150 L480,58 L690,150 Z" fill="#b8a591"/><path d="M322,142 L480,74 L638,142 Z" fill="#9b8877"/><circle cx="480" cy="116" r="17" fill="none" stroke="#f0d08a" stroke-width="4"/>${[300, 372, 444, 516, 588, 660].map(x => `<rect x="${x - 15}" y="158" width="30" height="104" fill="#c9b8a3"/><path d="M${x + 4},158 v104" stroke="#a08d7b" stroke-width="5"/>`).join("")}<rect x="270" y="150" width="420" height="11" fill="#cdbca6"/><rect x="258" y="262" width="444" height="13" fill="#cdbca6"/><rect x="240" y="275" width="480" height="14" fill="#a99784"/><rect x="456" y="184" width="48" height="78" fill="#2c2338"/><circle cx="480" cy="222" r="60" fill="url(#lu6)"/>
     <path d="M0,326 Q480,292 960,326 V380 H0 Z" fill="#48465a"/><g transform="translate(130,322)">${statue}</g><g transform="translate(830,322) scale(-1,1)" opacity=".5">${statue}</g>` + palmier(230, 330, .7, true) + palmier(742, 330, .7, true);
  S[7] = () => base(7, { horizon: 230, ile: false }) + `<circle cx="800" cy="72" r="32" fill="#f4ecd0"/><circle cx="813" cy="65" r="28" fill="#16264a"/><path d="M40,380 Q60,196 200,166 Q270,60 420,84 Q560,40 650,146 Q790,190 820,380 Z" fill="#454b62"/><path d="M200,166 Q270,60 420,84 Q330,120 300,220 Q240,260 210,380 H40 Q60,196 200,166 Z" fill="#565d77"/><path d="M286,380 Q280,196 430,184 Q590,186 590,380 Z" fill="#120f1c"/><circle class="lueur" cx="436" cy="318" r="150" fill="url(#lu7)"/>
     <g transform="translate(436,330)"><path d="M-14,-48 Q0,-66 14,-48" fill="none" stroke="#caa25a" stroke-width="4"/><rect x="-15" y="-46" width="30" height="8" fill="#caa25a"/><rect x="-12" y="-38" width="24" height="34" rx="4" fill="#ffe28a"/><rect x="-17" y="-4" width="34" height="9" fill="#caa25a"/></g><path d="M0,360 Q480,330 960,360 V380 H0 Z" fill="#232a40"/>` + palmier(890, 366, 1.1, true) + palmier(30, 364, .8, true);
  const piece = (x, y, r = 11) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#f5c84b" stroke="#b98315" stroke-width="2.5"/><circle cx="${x}" cy="${y}" r="${r * .55}" fill="none" stroke="#b98315" stroke-width="1.6"/>`;
  S[8] = () => { let p = ""; for (let i = 0; i < 46; i++) p += piece(392 + (i * 53) % 178, 226 - ((i * 29) % 34) * (1 - Math.abs(((i * 53) % 178) - 89) / 110)); let sol = ""; for (let i = 0; i < 17; i++) sol += piece(250 + (i * 137) % 470, 336 + (i * 19) % 26, 10);
    return base(8, { horizon: 230, ile: false }) + `<path d="M0,290 Q480,252 960,290 V380 H0 Z" fill="#c9a866"/><path d="M0,330 Q480,296 960,330 V380 H0 Z" fill="#dfc084"/><circle class="lueur" cx="480" cy="210" r="230" fill="url(#lu8)"/><path d="M362,232 V176 Q366,110 480,108 Q594,110 598,176 V232 Z" fill="#4b2d1a"/><path d="M376,226 V178 Q382,124 480,122 Q578,124 584,178 V226 Z" fill="#2f1c10"/>${p}<path d="M354,232 H606 V330 H354 Z" fill="#8f5a35"/><path d="M354,232 H606 V248 H354 Z M354,316 H606 V330 H354 Z M384,232 h18 v98 h-18 z M558,232 h18 v98 h-18 z" fill="#caa25a"/><rect x="458" y="240" width="44" height="42" rx="5" fill="#caa25a"/><circle cx="480" cy="256" r="6" fill="#2f1c10"/><path d="M476,258 h8 l3,15 h-14 z" fill="#2f1c10"/>${sol}` + palmier(120, 344, 1.15, true) + palmier(850, 342, 1.05, true); };

  function scene(k, etiquette) {
    const s = svg("svg", { viewBox: `0 0 ${W} ${H}`, class: "decor", role: "img", "aria-label": etiquette || "Décor", preserveAspectRatio: "xMidYMid slice" });
    s.innerHTML = S[k]();
    return s;
  }
  /* Pi, le perroquet */
  function perroquet() {
    const s = svg("svg", { viewBox: "0 0 120 120", class: "pi", role: "img", "aria-label": "Pi, le perroquet" });
    s.innerHTML = `<circle cx="60" cy="60" r="58" fill="#f3dfae"/><path d="M22,118 Q18,78 38,58 Q30,24 62,18 Q96,18 96,52 Q98,86 92,118 Z" fill="#c23b2c"/><path d="M24,118 Q22,86 42,70 Q58,92 50,118 Z" fill="#1f7f8c"/><path d="M30,118 Q30,98 42,86 Q50,100 46,118 Z" fill="#f5c84b"/><ellipse cx="70" cy="48" rx="19" ry="17" fill="#fff6e6"/><circle class="oeil" cx="69" cy="45" r="6" fill="#241a10"/><circle cx="71" cy="43" r="2" fill="#fff"/><path d="M84,42 Q112,42 104,74 Q98,64 84,64 Z" fill="#3b2f28"/><path d="M84,64 Q94,64 97,70 Q90,78 82,70 Z" fill="#57483d"/><path d="M34,34 Q60,2 96,26 Q66,20 40,42 Z" fill="#1f5fa8"/><circle cx="48" cy="27" r="4" fill="#f5c84b"/>`;
    return s;
  }
  return { scene, perroquet };
})();
