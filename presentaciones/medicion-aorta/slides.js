/* Brief Review · Medición de la aorta
   Los esquemas son redibujos propios. La fuente de cada diapositiva va en ref(). */
(function () {
  const { arrow, start } = window.BRIEF;
  const LOGO = "../../assets/img/logo-oscuro.svg";
  const f1 = (v) => Math.round(v * 10) / 10;

  /* ---------- Piezas ---------- */
  const at = (x, y, w, h) => `left:${x}px;top:${y}px;` + (w ? `width:${w}px;` : "") + (h ? `height:${h}px;` : "");
  const box = (cls, m, pos, html) => `<div class="${cls}"${m ? ` data-m="${m}"` : ""} style="${at(...pos)}">${html}</div>`;
  const head = (k, t) => `<div class="kick" data-m="kick">${k}</div><h2 class="h" data-m="h">${t}</h2>`;
  const ref = (t) => `<p class="ref" data-m="ref">${t}</p>`;
  const art = (inner) => `<svg class="art" viewBox="0 0 1920 1080" aria-hidden="true">${inner}</svg>`;
  const num = (v, dec = 0) => `<span class="count" data-to="${v}" data-dec="${dec}">${v.toFixed(dec).replace(".", ",")}</span>`;
  const bar = (w, k) => `<span class="bar"><i style="--w:${w}%;${k ? `--k:${k}` : ""}"></i></span>`;
  const t = (x, y, s, a = "middle", c = "") => `<text x="${x}" y="${y}" text-anchor="${a}" class="${c}">${s}</text>`;

  /* ---------- Geometría: curvas como listas de puntos [x,y] ---------- */
  /* C = [p0, [c1,c2,p], [p] ...]  (un solo punto = recta) */
  const rev = (C) => { const out = [C[C.length - 1].at(-1).length ? C[C.length - 1].at(-1) : C[C.length - 1]]; for (let i = C.length - 1; i > 0; i--) { const s = C[i], prev = i === 1 ? C[0] : C[i - 1].at(-1); out.push(s.length === 3 ? [s[1], s[0], prev] : [prev]); } return out; };
  const seg = (C, T) => C.slice(1).map((s) => (s.length === 3 ? "C" : "L") + s.map((p) => T(p).map(f1).join(",")).join(" ")).join(" ");
  const open = (C, T) => `M${T(C[0]).map(f1).join(",")} ${seg(C, T)}`;
  const chain = (parts, T) => parts.map((C, i) => (i ? "L" : "M") + T(C[0]).map(f1).join(",") + " " + seg(C, T)).join(" ") + " Z";
  const xf = (s, x, y) => (p) => [p[0] * s + x, p[1] * s + y];

  /* Aorta completa (panel de TC y RM) */
  const AO = {
    izq: [[424, 800], [[470, 860], [486, 905], [484, 945]], [[483, 985], [455, 1005], [430, 1035]], [[360, 1120], [323, 1230], [323, 1330]], [[323, 1400], [345, 1460], [378, 1522]], [[384, 1560], [366, 1590], [380, 1640]], [[395, 1690], [440, 1712], [480, 1710]], [[525, 1708], [553, 1670], [551, 1635]], [[550, 1610], [540, 1595], [528, 1585]]],
    int: [[545, 1580], [[553, 1612], [575, 1645], [617, 1645]], [[660, 1643], [692, 1605], [692, 1560]], [[690, 1500], [640, 1465], [600, 1437]], [[575, 1415], [557, 1370], [557, 1320]], [[557, 1230], [615, 1157], [687, 1157]], [[770, 1157], [811, 1240], [811, 1340]], [[811, 1480], [775, 1640], [745, 1770]]],
    der: [[912, 800], [[880, 845], [864, 900], [864, 958]], [[930, 1010], [1040, 1110], [1040, 1340]], [[1040, 1480], [1005, 1640], [980, 1770]]],
    v1: [[527, 763], [[545, 830], [575, 895], [603, 940]], [[648, 931]], [[650, 880], [658, 815], [667, 760]]],
    v2: [[731, 762], [[722, 820], [714, 880], [714, 928]], [[788, 940]], [[800, 885], [825, 825], [854, 773]]],
  };
  const aoLumen = (T) => chain([AO.izq, AO.int, rev(AO.der), rev(AO.v2), rev(AO.v1)], T);
  /* Corte longitudinal de eco (raíz, unión sinotubular y ascendente) */
  const sup = [[228, 303], [[205, 312], [190, 308], [177, 308]], [[125, 300], [83, 275], [83, 235]], [[83, 190], [125, 155], [177, 155]], [[225, 155], [250, 180], [290, 200]], [[614, 200]]];
  const inf = sup.map((s, i) => (i ? s.map(([x, y]) => [x, 634 - y]) : [s[0], 634 - s[1]]));
  const ecoLumen = (T) => chain([rev(sup).slice(0, -1), inf.slice(1).reduce((a, s) => (a.length ? [...a, s] : [s.at(-1)]), [])], T);

  /* Trébol de los senos: tres círculos (r = 2) a distancia 1 del centro.
     Con esa forma S-C / S-S máx. = 0,925, la relación publicada en TC (31,1 / 33,6 mm; Suzuki 2021). */
  const RAD = Math.PI / 180, SEN = { RCC: -90, LCC: 30, NCC: 150 }, R = 2, CC = 0.5 + Math.sqrt(R * R - 0.75);
  const pol = (a, d) => [Math.cos(a * RAD) * d, Math.sin(a * RAD) * d];
  const lobe = (a, T, u) => { const p = T(pol(a - 60, CC)), q = T(pol(a + 60, CC)); return [p, `A${f1(R * u)},${f1(R * u)} 0 0 1 ${f1(q[0])},${f1(q[1])}`]; };
  const wallTre = (a, T, u) => { const [p, d] = lobe(a, T, u); return `M${f1(p[0])},${f1(p[1])} ${d}`; };
  const treLumen = (T, u) => { const [p, d] = lobe(-90, T, u); return `M${f1(p[0])},${f1(p[1])} ${d} ${lobe(30, T, u)[1]} ${lobe(150, T, u)[1]} Z`; };
  const seno = (a) => pol(a, 1 + R), com = (a) => pol(a + 180, CC);
  const ssMax = (a, b) => { const p = pol(a, 1), q = pol(b, 1), L = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / L, uy = (q[1] - p[1]) / L; return [p[0] - ux * R, p[1] - uy * R, q[0] + ux * R, q[1] + uy * R]; };
  const T4 = (T, c) => [...T([c[0], c[1]]), ...T([c[2], c[3]])];
  const pct = (d) => Math.round((100 * d) / (Math.sqrt(3) + 2 * R));
  const CC_PCT = pct(Math.sqrt(3) * CC);
  const circ = (x, y, r) => `M${x - r},${y} A${r},${r} 0 1 1 ${x + r},${y} A${r},${r} 0 1 1 ${x - r},${y} Z`;

  /* Actores que se transforman: luz + pared (doble trazo) */
  const TH = {
    l: { f: "#F2A3BF", w: "#FBDDE7", o: "#37003C" },
    d: { f: "#B3265F", w: "#F7A8C6", o: "#1F0423" },
    ct: { f: "#E9E4EC", w: "#B9AFC2", o: "#2A1730" },
  };
  const lumen = (d, c) => `<path data-p="luz" d="${d}" fill="${c.f}" stroke="none"/>`;
  const wall = (k, d, c, s = 1) => `<path data-p="${k}o" d="${d}" fill="none" stroke="${c.o}" stroke-width="${17 * s}" stroke-linecap="round" stroke-linejoin="round"/><path data-p="${k}i" d="${d}" fill="none" stroke="${c.w}" stroke-width="${10 * s}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const aorta = (T, c, s) => lumen(aoLumen(T), c) + wall("a", open(AO.izq, T), c, s) + wall("b", open(AO.int, T), c, s) + wall("c", open(AO.der, T), c, s) + wall("v", open(AO.v1, T), c, s) + wall("w", open(AO.v2, T), c, s);
  const eco = (T, c) => lumen(ecoLumen(T), c) + wall("a", open(sup, T), c) + wall("b", open(inf, T), c);
  const trebol = (T, u, c, s) => lumen(treLumen(T, u), c) + wall("a", wallTre(150, T, u), c, s) + wall("b", wallTre(30, T, u), c, s) + wall("c", wallTre(-90, T, u), c, s);
  const anillo = (x, y, r, c, s) => lumen(circ(x, y, r), c) + wall("a", `M${x},${y + r} A${r},${r} 0 0 1 ${x},${y - r}`, c, s) + wall("b", `M${x},${y - r} A${r},${r} 0 0 1 ${x},${y + r}`, c, s);
  const cierre = (T, col) => [30, 150, 270].map((a) => { const p = T([0, 0]), q = T(com(a)); return `<line x1="${p[0]}" y1="${p[1]}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke="${col}" stroke-width="3" stroke-dasharray="9 8"/>`; }).join("");
  const DR = `<div class="cv-d" data-m="dr" style="${at(110, 838)}">${PERFIL.nombre}<small>${PERFIL.titulo}</small></div>`;

  /* ---------- Fuentes ---------- */
  const F = {
    esc: "Mazzolai L, et al. Guías ESC 2024. Eur Heart J 2024;45:3538-3700",
    vhd: "Praz F, et al. Guías ESC/EACTS 2025. Eur Heart J 2025;46:4635-4736",
    aha: "Isselbacher EM, et al. Guía ACC/AHA 2022. Circulation 2022;146:e334-e482",
    pape: "Pape LA, et al. (IRAD). Circulation 2007;116:1120-7",
    wu: "Wu J, et al. Eur Heart J Imaging Methods Pract 2023;1:qyad019",
    paru: "Paruchuri V, et al. Cardiology 2015;131:265-72",
    kalo: "Kalogerakos PD, et al. J Am Heart Assoc 2021;10:e020645",
    rod: "Rodríguez-Palomares JF, et al. J Am Soc Echocardiogr 2016;29:819-26",
    ams: "Amsallem M, et al. Int J Cardiol 2015;184:22-7",
    bur: "Burman ED, et al. Circ Cardiovasc Imaging 2008;1:104-13",
    ele: "Elefteriades JA, et al. J Am Coll Cardiol 2020;76:201-17",
    plo: "Plonek T, et al. J Thorac Cardiovasc Surg 2019;157:479-86",
    bons: "Bons LR, et al. Congenit Heart Dis 2018;13:988-96",
    leo: "Leong K, et al. Br J Radiol 2021;94:20201232",
    wei: "Weinrich JM, et al. Int J Cardiovasc Imaging 2020;36:1533-42",
    her: "Hernandez-Pineda A, et al. Eur Heart J 2025;46(Supl 1), resumen de congreso",
    zel: "Zelis JM, et al. Eur Heart J Imaging Methods Pract 2026;4:qyag173",
    tch: "Tchetche D, et al. (BAVARD). Circ Cardiovasc Interv 2019;12:e007107",
    yam: "Yamauchi H, et al. JTCVS Tech 2026;35:102163",
    gas: "Gasparyan V. Braz J Cardiovasc Surg 2020;35:821-3",
    suz: "Suzuki M, et al. Clin Anat 2021;34:333-41",
    mas: "Masri A, et al. Circulation 2016;134:1724-37",
    mas2: "Masri A, et al. Circ Cardiovasc Imaging 2017;10:e006249",
    kal: "Kalyanasundaram A, et al. Ann Thorac Surg Short Rep 2025;3:962-6",
  };
  const src = (...k) => k.map((x) => F[x]).join(" · ");
  const S = [];

  /* ========== 1 · Portada ========== */
  {
    const T = xf(0.86, 700, -585);
    const m = (k, c) => arrow(k, T4(T, c), "#D7FF2E", 7);
    S.push({ id: "portada", vb: [960, 60, 660, 900], n: 1, bg: "d", t: 0.5, title: "Portada",
      html: art(aorta(T, TH.d, 1.15) + m("m1", [394, 1648, 672, 1516]) + m("m2", [380, 1518, 578, 1424]) + m("m3", [334, 1268, 551, 1297])) +
        `<img class="logo" data-m="logo" src="${LOGO}" alt="" style="${at(110, 84)}">` +
        box("cv-k", "kick", [110, 236], "BRIEF REVIEW") +
        `<h1 class="cv-t" data-m="h" style="${at(110, 340, 1000)}"><span>Medición</span><br>de la aorta</h1>` +
        box("cv-s", "sub", [110, 664, 900], "Ecocardiografía · angiotomografía<br>Resonancia magnética") + DR,
      notes: ["» Espera a que el auditorio esté listo. La barra aparece al llevar el mouse abajo.", "Vamos a responder una pregunta que parece sencilla: ¿cómo se mide la aorta? De esa medida depende que un paciente vaya a cirugía o siga en control.", "Primero los umbrales, luego cómo medir en cada modalidad y al final qué dice la evidencia."] });
  }

  /* ========== 2 · Umbrales de intervención ========== */
  {
    const c = TH.l, W = 324, X = (i) => 110 + i * (W + 20);
    const st = [
      ["40–44", "f", "#CFE6FF", "ETT cada <strong>2–3 años</strong> si crece menos de 3 mm/año", "Seguimiento"],
      ["45–49", "f", "#CFE6FF", "ETT <strong>anual</strong>, o cada 6 meses si crece ≥ 3 mm/año", "Seguimiento"],
      ["50–52", "b2", "#FFC46B", "Raíz con válvula <strong>bicúspide: clase I</strong>. Raíz tricúspide o ascendente de alto riesgo: <strong>IIb</strong>", "Según fenotipo"],
      ["53–54", "a2", "#D7FF2E", "Ascendente con <strong>bajo riesgo</strong> operatorio. En la raíz, igual que en <span style=\"white-space:nowrap\">50–52</span>", "Clase IIa"],
      ["≥ 55", "c1", "#00E67A", "Cirugía de <strong>raíz o ascendente</strong>, válvula tricúspide o bicúspide", "Clase I"],
    ];
    S.push({ id: "umbrales", n: 2, bg: "l", t: 1.25, title: "Umbrales de intervención",
      html: art(anillo(1716, 140, 74, c, 0.8) + arrow("m1", [1642, 140, 1790, 140], "#C2004A", 6)) +
        head("Umbrales de intervención", "¿A qué diámetro se <em>interviene</em> la aorta?") +
        st.map((s, i) => { const h = 360 + i * 78; return `<div class="st" data-m="b${i}" style="${at(X(i), 940 - h, W, h)}background:${s[2]}"><b>${s[0]} <small>mm</small></b><p>${s[3]}</p><span class="cl">${s[4]}</span></div>`; }).join("") +
        ref("Algoritmo redibujado de: " + src("esc") + ". Raíz o ascendente dilatada con función valvular normal; confirmar siempre con TC o RM."),
      notes: ["Esta es la escalera de decisión de la guía europea de 2024. Aplica a la raíz y a la aorta ascendente, con válvula tricúspide o bicúspide y función valvular normal.", "Por debajo de 50 milímetros se sigue; desde 55, cirugía clase I. En medio decide el fenotipo.", "Fíjense en la diferencia entre los escalones: dos o tres milímetros. Es el mismo tamaño del error que cometemos al medir."] });

    /* algoritmo completo */
    const nd = (cls, m, cx, y, w, h, s) => box("nd " + cls, m, [cx - w / 2, y, w, h], s);
    const C = [230, 545, 905, 1455, 1745], Rz = 1190;
    const L = (d) => `<path class="ed" d="${d}"/>`;
    const A = (x, y, dir = "d") => { const k = { d: "-9,-14 9,-14", r: "-14,-9 -14,9", l: "14,-9 14,9" }[dir]; return `<polygon class="hd" transform="translate(${x},${y})" points="0,0 ${k}"/>`; };
    const V = (x, y1, y2) => L(`M${x},${y1} V${y2 - 8}`) + A(x, y2);
    const edges =
      L("M960,218 V232") + C.map((x) => L(`M960,232 H${x} V260`)).join("") + C.map((x) => A(x, 268)).join("") +
      [1, 2, 3, 4].map((i) => V(C[i], 320, i === 1 ? 480 : 350)).join("") + V(C[0], 320, 350) +
      V(C[0], 436, 480) + V(C[0], 530, 846) + L(`M${C[0] + 95},505 H${C[1] - 118}`) + A(C[1] - 110, 505, "r") + V(C[1], 546, 846) +
      V(C[2], 404, 434) + V(C[3], 404, 434) + L(`M${C[2] + 80},457 H${Rz - 62}`) + A(Rz - 54, 457, "r") + L(`M${C[3] - 80},457 H${Rz + 62}`) + A(Rz + 54, 457, "l") +
      V(C[2], 480, 510) + V(C[3], 480, 510) + V(C[2], 556, 590) + V(C[3], 556, 846) + V(C[4], 404, 846) +
      V(Rz, 480, 590) + L(`M${Rz},636 V690`) + L(`M${Rz},690 H1052 V838`) + A(1052, 846) + V(Rz, 690, 846) +
      V(C[2], 646, 846) + L(`M${C[2] - 95},618 H742 V650`) + A(742, 658) + L(`M742,744 V790 H862 V838`) + A(862, 846) + L("M690,744 V984 H792") + A(800, 984, "r") +
      L("M1000,948 V958") + L(`M${C[3]},948 V984 H1398`) + A(1390, 984, "l");
    const ruta = (i, tit, pasos) => `<div class="path" data-m="b${i}"><b>${tit}</b><ol>${pasos.map((x) => `<li>${x}</li>`).join("")}</ol></div>`;
    const go = (cls, x) => `<span class="go ${cls}">${x}</span>`;
    const algTall = head("Umbrales de intervención", "El algoritmo completo, paso a paso") +
      `<div class="nd top" style="padding:14px 22px;font-size:27px">Raíz o ascendente dilatada, válvula tricúspide o bicúspide, función valvular normal</div>` +
      ruta(0, "40–44 mm", ["TC o RM basal y ETT en 1 año", "Si crece &lt; 3 mm/año" + go("f", "ETT cada 2–3 años"), "Si crece ≥ 3 mm/año" + go("f", "Pasa al grupo de 45–49 mm")]) +
      ruta(1, "45–49 mm", ["Confirmar con TC o RM", "Seguimiento" + go("f", "ETT anual, o cada 6 meses si crece ≥ 3 mm/año")]) +
      ruta(2, "50–52 mm", ["Confirmar con TC o RM", "Raíz con válvula bicúspide" + go("c1", "Cirugía, clase I"), "Raíz con válvula tricúspide" + go("b2", "Clase IIb si el riesgo operatorio es bajo"), "Ascendente con rasgos de alto riesgo" + go("b2", "Clase IIb si el riesgo operatorio es bajo"), "Ascendente sin esos rasgos: TC o RM a los 6 meses" + go("b2", "Si crece ≥ 3 mm/año, clase IIb") + go("f", "Si crece menos, imagen cada 6 meses")]) +
      ruta(3, "53–54 mm", ["Confirmar con TC o RM", "Ascendente" + go("a2", "Clase IIa si el riesgo operatorio es bajo"), "Raíz" + go("f", "Igual que en 50–52 mm")]) +
      ruta(4, "≥ 55 mm", ["Confirmar con TC o RM", "Raíz o ascendente" + go("c1", "Cirugía, clase I")]) +
      box("take", "take", [0, 0], "Si no se opera entre 50 y 54 mm: nueva imagen cada <b>6 meses</b>.") +
      ref("Redibujado de: " + src("esc") + ". ETT: ecocardiograma transtorácico.");
    S.push({ id: "algoritmo", tall: algTall, n: 2, bg: "l", t: 1.5, title: "Algoritmo ESC 2024 completo",
      html: art(anillo(1756, 98, 44, c, 0.55) + arrow("m1", [1712, 98, 1800, 98], "#C2004A", 4.5) + `<g>${edges}</g>`) +
        head("Umbrales de intervención", "El algoritmo completo, paso a paso") +
        nd("top", "", 960, 172, 1160, 46, "Raíz o ascendente dilatada · válvula tricúspide (VAT) o bicúspide (VAB) · función valvular normal") +
        ["40–44 mm", "45–49 mm", "50–52 mm", "53–54 mm", "≥ 55 mm"].map((b, i) => nd("band", "b" + i, C[i], 268, 190, 52, b)).join("") +
        nd("", "", C[0], 350, 240, 86, "TC o RM basal y ETT en 1 año") + nd("", "", C[1], 480, 220, 66, "Confirmar con<br>TC o RM") +
        [2, 3, 4].map((i) => nd("", "", C[i], 350, 250, 54, "Confirmar con TC/RM")).join("") +
        nd("", "", C[0], 480, 190, 50, "Crecimiento") + nd("tag", "", C[0], 640, 150, 42, "&lt; 3 mm/año") + nd("tag", "", 380, 440, 108, 40, "≥ 3 mm") +
        nd("", "", C[2], 434, 160, 46, "Fenotipo") + nd("", "", C[3], 434, 160, 46, "Fenotipo") + nd("", "", Rz, 434, 108, 46, "Raíz") +
        nd("", "", C[2], 510, 170, 46, "Ascendente") + nd("", "", C[3], 510, 170, 46, "Ascendente") + nd("", "", C[2], 590, 190, 56, "¿Rasgos de<br>alto riesgo?") +
        nd("no", "", 742, 596, 44, 44, "No") + nd("yes", "", C[2], 700, 44, 44, "Sí") + nd("", "", 742, 658, 220, 86, "TC o RM a 6 meses<br>¿Crecimiento?") +
        nd("tag", "", 672, 800, 128, 42, "&lt; 3 mm/a") + nd("tag", "", 822, 768, 128, 42, "≥ 3 mm/a") +
        nd("", "", Rz, 590, 150, 46, "¿Válvula?") + nd("tag", "", 1052, 748, 84, 42, "VAT") + nd("tag", "", Rz, 748, 84, 42, "VAB") +
        box("oc f", "", [110, 846, 240, 102], "ETT cada<br><b>2–3 años</b>") + box("oc f", "", [405, 846, 256, 102], "<b>ETT anual</b>6 meses si ≥ 3 mm/año") +
        box("oc b2", "", [800, 846, 290, 102], "<b>Clase IIb</b>si bajo riesgo operatorio") + box("oc c1", "", [1106, 846, 170, 102], "Cirugía<br><b>Clase I</b>") +
        box("oc a2", "", [1330, 846, 250, 102], "<b>Clase IIa</b>si bajo riesgo operatorio") + box("oc c1", "", [1625, 846, 240, 102], "Cirugía<br><b>Clase I</b>") +
        box("oc f", "", [800, 960, 590, 46], "Si no se opera: nueva imagen cada 6 meses") +
        ref("Redibujado de: " + src("esc") + ". ETT: ecocardiograma transtorácico."),
      notes: ["» Puedes usar la lupa (Z) para recorrer cada rama.", "Todas las ramas pasan por el mismo punto: confirmar con tomografía o resonancia antes de decidir.", "Entre 50 y 52, la raíz con válvula bicúspide es clase I. La raíz con válvula tricúspide y la ascendente con rasgos de alto riesgo son IIb si el riesgo operatorio es bajo.", "Entre 53 y 54 la ascendente sube a IIa."] });

    /* insuficiencia aórtica: figura 5 de la guía de valvulopatías */
    const tejido = "¿Buen tejido, equipo experto<br>y paciente joven?";
    const Nn = (x, y) => nd("no", "", x, y - 21, 42, 42, "No"), Ss = (x, y) => nd("yes", "", x, y - 21, 42, 42, "Sí");
    const iaEdges =
      V(960, 214, 238) + L("M720,262 H400 V312") + A(400, 320) + L("M1200,262 H1580 V312") + A(1580, 320) +
      V(400, 368, 412) + L("M310,344 H150 V902") + A(150, 910) + L("M525,436 H682") + A(690, 436, "r") + V(400, 460, 508) +
      L("M575,550 H712") + A(720, 550, "r") + V(400, 592, 640) + V(400, 724, 772) + L("M225,682 H150") + L("M535,806 H668") + A(676, 806, "r") +
      V(840, 460, 516) + V(840, 584, 764) + L("M770,848 V902") + A(770, 910) + L("M920,848 V880 H990 V902") + A(990, 910) + L("M990,436 H1190 V902") + A(1190, 910) +
      L("M1475,344 H1350 V470") + A(1350, 478) + V(1640, 368, 478) + L("M1560,562 V672") + A(1560, 680) + L("M1720,562 V672") + A(1720, 680);
    const iaHead = head("Umbrales de intervención", "¿Cuándo operar la <em>insuficiencia aórtica</em>?");
    const iaRef = ref("Redibujado de la figura 5 de: " + src("vhd") + "<br>IA: insuficiencia aórtica · DTSVI y VTSVI: diámetro y volumen telesistólicos del VI (i: indexados) · FEVI: fracción de eyección");
    const nota45 = "Considerar reemplazar también la raíz o la ascendente desde <b>45 mm</b>, si el riesgo quirúrgico es bajo.";
    S.push({ id: "insuficiencia", n: 2, bg: "l", t: 1.5, title: "Algoritmo de insuficiencia aórtica 2025",
      html: art(anillo(1756, 98, 44, c, 0.55) + arrow("m1", [1712, 98, 1800, 98], "#C2004A", 4.5) + `<g>${iaEdges}</g>`) + iaHead +
        nd("top", "", 960, 168, 560, 46, "Paciente con insuficiencia aórtica (IA)") + nd("", "", 960, 238, 480, 48, "¿Dilatación significativa de la raíz?") + Nn(560, 262) + Ss(1390, 262) +
        nd("", "b0", 400, 320, 180, 48, "¿IA grave?") + Nn(230, 344) + Ss(400, 390) +
        nd("", "b1", 400, 412, 250, 48, "¿Síntomas?") + Ss(606, 436) + Nn(400, 484) +
        nd("", "b2", 400, 508, 350, 84, "FEVI ≤ 50 %, DTSVI &gt; 50 mm<br>o DTSVIi &gt; 25 mm/m²") + Ss(640, 550) + Nn(400, 616) +
        nd("", "b3", 400, 640, 350, 84, "FEVI ≤ 55 %, DTSVIi &gt; 22 mm/m²<br>o VTSVIi &gt; 45 mL/m²") + Nn(188, 682) + Ss(400, 748) +
        box("oc b2", "", [265, 772, 270, 68], "Cirugía valvular<br><b>Clase IIb</b>") +
        nd("", "", 840, 412, 300, 48, "¿Candidato a cirugía?") + Ss(840, 487) + Nn(1095, 436) + box("oc c1", "", [720, 516, 240, 68], "Cirugía valvular<br><b>Clase I</b>") +
        nd("", "", 840, 764, 328, 84, tejido) + Nn(770, 876) + Ss(955, 880) +
        box("oc f", "", [70, 910, 180, 70], "Seguimiento") + box("oc f", "", [670, 910, 200, 70], "Reemplazo<br>valvular") + box("oc a2", "", [890, 910, 200, 70], "Reparación<br><b>Clase IIa</b>") + box("oc b2", "", [1110, 910, 160, 70], "TAVI<br><b>Clase IIb</b>") +
        nd("", "", 1580, 320, 210, 48, "¿IA significativa?") + Nn(1350, 412) + Ss(1640, 412) +
        nd("", "b4", 1640, 478, 330, 84, tejido) + Nn(1560, 620) + Ss(1720, 620) +
        box("oc f", "", [1235, 478, 220, 84], "Reemplazo de raíz con preservación valvular") + box("oc f", "", [1455, 680, 175, 100], "Cirugía de Bentall") + box("oc f", "", [1645, 680, 175, 100], "Preservación y reparación valvular") +
        box("card", "x0", [1310, 798, 500, 192], `<h3 style="font-size:27px">Si ya se opera la válvula</h3><p style="font-size:24px;line-height:1.28">${nota45}</p>`) + iaRef,
      tall: iaHead +
        ruta(0, "Raíz con dilatación significativa", ["IA no significativa" + go("f", "Reemplazo de raíz con preservación valvular"), "IA significativa, buen tejido, equipo experto y paciente joven" + go("f", "Preservación de la raíz y reparación valvular"), "IA significativa sin esas condiciones" + go("f", "Cirugía de Bentall")]) +
        ruta(1, "IA grave con síntomas", ["Candidato a cirugía" + go("c1", "Cirugía valvular, clase I"), "No es candidato a cirugía" + go("b2", "TAVI, clase IIb")]) +
        ruta(2, "IA grave sin síntomas", ["FEVI ≤ 50 %, DTSVI &gt; 50 mm o DTSVIi &gt; 25 mm/m²" + go("c1", "Cirugía valvular, clase I"), "FEVI ≤ 55 %, DTSVIi &gt; 22 mm/m² o VTSVIi &gt; 45 mL/m²" + go("b2", "Cirugía valvular, clase IIb"), "Ninguno de los anteriores" + go("f", "Seguimiento")]) +
        ruta(3, "Al operar la válvula", ["Buen tejido, equipo experto y paciente joven" + go("a2", "Reparación valvular, clase IIa"), "Sin esas condiciones" + go("f", "Reemplazo valvular quirúrgico"), nota45]) +
        ruta(4, "IA no grave, raíz sin dilatación", ["Seguimiento"]) + iaRef,
      notes: ["En insuficiencia aórtica, la guía europea de valvulopatías de 2025 empieza por la misma pregunta que nos ocupa hoy: ¿la raíz está dilatada?", "» Señala la rama derecha.", "Si lo está, se decide por la aorta. Con buen tejido, equipo experto y paciente joven se preserva la válvula; si no, cirugía de Bentall.", "Si no está dilatada, importa si la insuficiencia es grave y si hay síntomas. Con síntomas y candidato a cirugía, clase I. Si no es candidato, TAVI es IIb.", "Sin síntomas decide el ventrículo: fracción de eyección de 50 o menos, diámetro telesistólico mayor de 50, o mayor de 25 indexado, clase I.", "Lo nuevo es el escalón siguiente: 55 por ciento, 22 milímetros o 45 mililitros por metro cuadrado. Con bajo riesgo se puede considerar cirugía, IIb.", "Y un dato para nosotros: si ya se va a operar la válvula, la aorta se considera desde 45 milímetros. Todo depende de medir bien.", "Ahora, ¿de dónde salen los umbrales de la aorta?"] });
  }

  /* ========== 3 · Evidencia de los umbrales ========== */
  {
    // Barras a partir de RR 1 (logaritmo 0): a la izquierda, menos riesgo que la población general; a la derecha, más
    const lo = -1.3, hi = 2.6, pc = (x) => (100 * (x - lo)) / (hi - lo), cero = pc(0).toFixed(1);
    const fila = ([d, rr, k]) => {
      const l = Math.log10(rr), es = (x) => String(x).replace(".", ",");
      return `<div><span>${d}</span><div class="bar dv" style="--z:${cero}%"><i${l < 0 ? ' class="neg"' : ""} style="left:${pc(Math.min(0, l)).toFixed(1)}%;--w:${(pc(Math.max(0, l)) - pc(Math.min(0, l))).toFixed(1)}%;--k:${k}"></i></div><b>${es(rr)}</b><b class="lg10">${l < 0 ? "−" : "+"}${es(Math.abs(l).toFixed(2))}</b></div>`;
    };
    S.push({ id: "evidencia-umbrales", n: 3, bg: "d", t: 1.75, title: "Evidencia de los umbrales",
      html: head("Evidencia de los umbrales", "La disección también ocurre <em>por debajo de 55 mm</em>") +
        box("card", "b1", [110, 200, 460, 520], `<h3>Disección tipo A en IRAD</h3><p class="src">591 pacientes</p><div class="big" style="margin-top:22px">${num(59)} <small>%</small></div><p>se disecó con <b>menos de 55 mm</b></p><div class="big" style="margin-top:26px;color:var(--a2)">${num(40)} <small>%</small></div><p>se disecó con <b>menos de 50 mm</b></p><p class="src" style="margin-top:20px">Diámetro medido después de disecarse.</p>`) +
        box("card", "b2", [595, 200, 650, 520], `<h3>Riesgo según el diámetro</h3><p class="src">Disección frente a la población general (3.573 personas)</p><div class="bars log" style="margin-top:14px;gap:12px"><div class="hd"><span>Diámetro</span><span class="z" style="--z:${cero}%"><i>RR 1</i></span><span>Riesgo relativo</span><span>Escala log₁₀</span></div>${[["&lt; 35 mm", 0.055, "var(--a2)"], ["35–39 mm", 2.5, "var(--a1)"], ["40–44 mm", 4.9, "var(--a1)"], ["≥ 45 mm", 346.8, "var(--bad)"]].map(fila).join("")}</div><p class="src" style="margin-top:12px">RR 1 = log 0: mismo riesgo. Cada unidad = riesgo&nbsp;×&nbsp;10.</p><p style="margin-top:6px">Hay muchas disecciones pequeñas porque hay <b>muchas más aortas pequeñas</b>.</p>`) +
        box("card", "b4", [1270, 200, 540, 520], `<h3>La raíz tiene mayor riesgo</h3><p class="src">1.162 pacientes; disección, ruptura o muerte aórtica</p><div class="row2" style="margin-top:22px"><div><div class="big" style="font-size:78px">${num(50)}</div><p>mm · punto de quiebre en la <b>raíz</b></p></div><div><div class="big" style="font-size:78px;color:var(--a2)">${num(52.5, 1)}</div><p>mm · en la <b>ascendente</b> media</p></div></div><p style="margin:24px 0 0">Riesgo estimado con 50 mm:</p><div class="bars" style="--c1:158px;--c3:80px"><div><span>Raíz</span>${bar(100)}<b>≈ 12 %</b></div><div><span>Ascendente</span>${bar(50, "var(--a2)")}<b>≈ 6 %</b></div></div>`) +
        box("card", "b0", [110, 742, 1700, 106], `<p style="margin-top:-8px;text-align:center;font-size:25px;line-height:1.3"><b>ACC/AHA 2022, aneurisma esporádico</b><br>≥ 55 mm: clase 1 · ≥ 50 mm con equipo experto: clase 2a · crece ≥ 3 mm/año por 2 años o ≥ 5 mm en 1 año: clase 1</p>`) +
        box("take", "take", [110, 868, 1700], "Decidir entre 50 y 55 mm exige una medida con error <b>menor que la diferencia</b> entre umbrales.") +
        ref(src("pape", "paru") + "<br>" + src("kalo", "aha")),
      notes: ["IRAD mostró que casi seis de cada diez disecciones tipo A ocurren por debajo de 55 milímetros. Ojo: el diámetro se midió después de la disección, y la aorta crece al disecarse.", "La paradoja se explica con el denominador. Casi todo el mundo tiene la aorta pequeña. Cuando se corrige por la población, el riesgo relativo desde 45 milímetros se dispara.", "La escala es logarítmica: el cero equivale a un riesgo relativo de 1, y cada unidad multiplica el riesgo por diez. Por debajo de 35 milímetros el riesgo es menor que el de la población general; desde 45, casi 350 veces mayor.", "Y la raíz es más maligna que la ascendente: su curva de riesgo quiebra en 50 y la ascendente en 52,5. Por eso la guía separa los dos fenotipos.", "Guarden este dato: en ese estudio la raíz se midió de seno a comisura. Vamos a volver a él."] });
  }

  {
    // Wu 2023, tabla suplementaria 2: [grupo, personas, disecciones tipo A]; "≥ 45" suma sus cinco grupos
    const G = [["&lt; 35 mm", 513470, 1415], ["35–39 mm", 103636, 1435], ["40–44 mm", 23096, 1062], ["≥ 45 mm", 6885, 1127]];
    const P = G.reduce((s, g) => s + g[1], 0), D = G.reduce((s, g) => s + g[2], 0), es = (x, d = 1) => x.toFixed(d).replace(".", ",") + " %";
    const cel = (tit, v, txt, k, max) => `<div class="pc"><small>${tit}</small>${bar(Math.max(1, (100 * v) / max).toFixed(1), k)}<b>${txt}</b></div>`;
    const c1 = "Del total de personas", c2 = "Del total de disecciones", c3 = "Personas del grupo con disección";
    S.push({ id: "evidencia-paradoja", n: 3, bg: "d", t: 1, title: "Por qué se disecan aortas pequeñas",
      html: head("Evidencia de los umbrales", "¿Por qué hay tantas disecciones <em>en aortas pequeñas</em>?") +
        box("card", "b2", [110, 200, 1700, 520], `<div class="pd"><div class="hd"><span>Diámetro</span><span><b>Personas</b>porcentaje del total de personas</span><span><b>Disecciones</b>porcentaje del total de disecciones</span><span><b>Prevalencia en el grupo</b>personas del grupo con disección</span></div>${G.map(([d, p, x], i) => {
          const a = (100 * p) / P, b = (100 * x) / D, c = (100 * x) / p;
          return `<div><span class="g">${d}</span>${cel(c1, a, es(a), "var(--a2)", 100)}${cel(c2, b, es(b), "var(--a1)", 100)}${cel(c3, c, `${es(c, c < 1 ? 2 : 1)}<i>1 de ${Math.round(p / x)}</i>`, "var(--bad)", 100)}</div>`;
        }).join("")}</div>`) +
        box("card", "b0", [110, 742, 1700, 106], `<p style="margin-top:-8px;text-align:center;font-size:25px;line-height:1.3"><b>647.087 adultos con ecocardiograma en un hospital de China · 5.039 disecciones tipo A</b><br>Población hospitalaria: la prevalencia no equivale a la de la población general.</p>`) +
        box("take", "take", [110, 868, 1700], "Con menos de 35 mm el riesgo individual es bajo, pero ahí está el <b>79 % de las personas</b> y por eso el <b>28 % de las disecciones</b>.") +
        ref(src("wu")),
      notes: ["Aquí se entiende la paradoja. Lean la tabla de izquierda a derecha.", "Primera columna: casi ocho de cada diez personas tienen la aorta por debajo de 35 milímetros. Desde 45 milímetros, apenas una de cada cien.", "Segunda columna: aun así, el 28 por ciento de las disecciones ocurre por debajo de 35, y más de la mitad por debajo de 40.", "Tercera columna: el riesgo individual va al revés. Por debajo de 35 tiene disección 1 de cada 363 personas; desde 45, 1 de cada 6.", "Es una cohorte hospitalaria china, de personas a quienes se les pidió un ecocardiograma. Las proporciones entre grupos ilustran la idea; la prevalencia no se debe trasladar a la población general."] });
  }

  /* ========== 4 · Cómo se mide: eco → TC y RM ========== */
  {
    const c = TH.l, T = xf(1.72, 10, 5), a = (k, q) => arrow(k, T4(T, q), "#7B2FF7", 7);
    const key = (m, y, h, n, title, p) => box("card", m, [1200, y, 610, h], `<h3><span class="num">${n}</span>${title}</h3><p>${p}</p>`);
    S.push({ id: "medir-eco", giro: 90, vb: [80, 195, 1030, 640], n: 4, bg: "l", t: 1.25, title: "Cómo se mide por ecocardiografía",
      html: art(eco(T, c) + a("m1", [177, 149, 177, 473]) + a("m2", [290, 194, 290, 428]) + a("m3", [540, 194, 540, 428]) +
        t(314, 236, "Raíz (senos de Valsalva)") + t(500, 800, "Unión sinotubular", "start") + t(939, 312, "Ascendente media") + t(110, 900, "Arriba, pared anterior: la medida empieza en su borde externo.", "start", "s") + t(110, 934, "Abajo, pared posterior: termina en su borde interno.", "start", "s")) +
        head("Cómo se mide · Ecocardiografía", "Eco: de <em>borde externo a borde interno</em>") +
        key("b1", 196, 218, 1, "Dónde", "Eje largo paraesternal, <b>perpendicular al flujo</b>. El eje corto subestima la raíz.") +
        key("b2", 434, 218, 2, "Cuándo", "En <b>telediástole</b>. En sístole la aorta se expande unos 2 mm.") +
        key("b4", 672, 278, 3, "Por qué así", "Esta convención (<i>leading edge</i>) es la que mejor coincide con el diámetro interno: diferencia de <b>0,6 ± 2,6 mm</b> con TC y <b>0,4 ± 3,5 mm</b> con RM.") +
        ref("Esquema redibujado de la figura 12 de: " + src("aha") + " (adaptada de Borger 2018)<br>" + src("esc", "rod")),
      notes: ["En ecocardiografía medimos de borde externo a borde interno: desde el borde externo de la pared anterior hasta el borde interno de la pared posterior. Es lo que las guías en inglés llaman leading edge to leading edge.", "Tres sitios: senos de Valsalva, unión sinotubular y ascendente media. Siempre en telediástole y perpendicular al eje del vaso.", "¿Por qué no de borde interno a interno? Porque subestima frente a TC y RM. Medir de externo a interno casi iguala el diámetro interno de la tomografía.", "» Avanza: la raíz del eco se transforma en la aorta completa."] });

    const Q = xf(0.755, 82, -402), b = (k, q) => arrow(k, T4(Q, q), "#7B2FF7", 6);
    const lb = (x, y, s, an, dy) => s.split("|").map((l, i) => t(x, y + i * dy, l, an)).join("");
    const tcrm = (dy) => art(aorta(Q, c, 0.9) + b("m1", [394, 1648, 672, 1516]) + b("m2", [380, 1518, 578, 1424]) + b("m3", [334, 1268, 551, 1297]) + b("m4", [471, 998, 606, 1180]) + b("m5", [628, 940, 666, 1152]) + b("m6", [885, 985, 765, 1175]) + b("m7", [818, 1393, 1026, 1425]) +
        lb(352, 850, "Raíz", "end", dy) + lb(336, 730, "Unión|sinotubular", "end", dy) + lb(312, 552, "Ascendente|media", "end", dy) + lb(410, 292, "Ascendente|distal", "end", dy) + lb(620, 366, "Arco", "middle", dy) + lb(786, 292, "Descendente|proximal", "start", dy) + lb(886, 664, "Descendente|media", "start", dy)) +
        head("Cómo se mide · Angio-TC y resonancia", "TC y RM: de <em>borde interno a borde interno</em>") +
        key("b1", 196, 218, 1, "Dónde", "Siete niveles fijos, con <b>doble oblicuo</b>: el plano se alinea perpendicular al eje de la aorta.") +
        key("b2", 434, 218, 2, "Cuándo", "En <b>telediástole</b>, con sincronización al ECG. Misma técnica en cada control.") +
        key("b4", 672, 278, 3, "Excepciones", "Si la pared está enferma (trombo, hematoma, aortitis, disección), informar también <b>externo a externo</b>. En la raíz: máximo <b>seno a seno</b>.") +
        ref("Esquema redibujado de la figura 12 de: " + src("aha") + " (adaptada de Borger 2018)<br>" + src("esc"));
    S.push({ id: "medir-tc-rm", vb: [80, 170, 1060, 850], n: 4, bg: "l", t: 1.5, title: "Cómo se mide por angio-TC y resonancia", html: tcrm(31), tall: tcrm(42),
      notes: ["En tomografía y resonancia la regla cambia: de borde interno a borde interno, también en telediástole.", "Lo que no se negocia es el doble oblicuo. Medir en el axial puro corta la aorta en diagonal y la agranda.", "Son siete niveles. Si la pared está enferma se agrega la medida externa.", "» Avanza: ahora entramos al plano de los senos, que es donde está la discusión."] });
  }

  /* ========== 5 · El plano de los senos ========== */
  {
    const c = TH.ct, u = 112, T = (p) => [f1(560 + p[0] * u), f1(560 + p[1] * u)];
    const lab = (p, s, a) => { const q = T(p); return `<text x="${q[0]}" y="${q[1]}" text-anchor="${a}" style="fill:#fff;font-size:26px">${s}</text>`; };
    const lobes = lab([1.75, -2.4], "Derecho", "start") + lab([2.95, 2.55], "Izquierdo", "middle") + lab([-2.95, 2.55], "No coronario", "middle");
    /* el fondo de TC es un bloque compartido para que quede detrás de la anatomía que se transforma */
    const base = (arrows, extra = "") => art(trebol(T, u, c, 1) + `<g>${cierre(T, "#5B4566")}</g><g>${lobes}</g>` + arrows + (extra ? `<g>${extra}</g>` : ""));
    const key = (m, y, h, html, st = "") => `<div class="card" data-m="${m}" style="${at(1050, y, 760, h)}${st}">${html}</div>`;
    const tag = (s, k, kt = "#37003C") => `<span class="badge" style="--k:${k};--kt:${kt}">${s}</span>`;
    const mm = { a: "#C2004A", b: "#0A5BB5", c: "#5A0F8C" };
    const ss = (k, x, y) => arrow(k, T4(T, ssMax(x, y)), mm.a, 8), sc = (k, a) => arrow(k, T4(T, [...seno(a), ...com(a)]), mm.b, 8);
    const K = ["RCC", "LCC", "NCC"].map((k) => SEN[k]);

    S.push({ id: "seno-seno", vb: [110, 192, 900, 750], n: 5, bg: "ct", t: 1.25, title: "Seno a seno",
      html: base(ss("m1", K[0], K[1]) + ss("m2", K[0], K[2]) + ss("m3", K[2], K[1])) +
        head("El plano de los senos", "Seno a seno: la distancia <em>más amplia</em> de la raíz") +
        key("b1", 192, 236, `${tag("S-S · recomendada", "#FF9DBE")}<p style="margin-top:16px">Del fondo de un seno a la pared del seno vecino. Se trazan las <b>tres</b> y se informa la <b>máxima</b>.</p>`) +
        key("b2", 448, 250, `<h3>Dos formas de trazarla</h3><p><b>Máxima:</b> la mayor distancia posible entre dos senos.<br><b>Media:</b> del centro de un seno al centro del otro.<br>La máxima da <b>3,6 mm más</b> en promedio.</p>`) +
        key("b4", 718, 224, `<h3>Si la raíz es asimétrica</h3><p>Más de 5 mm entre las medidas indica <b>asimetría</b>, frecuente en válvula bicúspide. Informar todas.</p>`) +
        ref(src("aha", "esc") + "<br>" + src("zel")),
      notes: ["Este es el corte perpendicular a la raíz, como se ve en tomografía. No es un círculo: es un trébol.", "Seno a seno va de la pared de un seno a la pared del vecino. La guía americana de 2022 pide registrar la máxima de las tres.", "Hay dos variantes, máxima y media, y difieren 3,6 milímetros. Escriban en el informe cuál usaron."] });

    S.push({ id: "seno-comisura", vb: [110, 192, 900, 750], n: 5, bg: "ct", t: 1.25, title: "Seno a comisura",
      html: base(sc("m1", K[0]) + sc("m2", K[2]) + sc("m3", K[1])) +
        head("El plano de los senos", "Seno a comisura: válida, pero <em>más corta</em>") +
        key("b1", 192, 236, `${tag("S-C · alternativa", "#8AD8FF")}<p style="margin-top:16px">Del fondo de un seno, por el centro, a la <b>comisura opuesta</b>. También son tres medidas.</p>`) +
        key("b2", 448, 250, `<h3>En el mismo paciente</h3><div class="row2" style="margin-top:12px"><div><div class="big" style="font-size:72px;color:#FF9DBE">56,1 <small>mm</small></div><p>seno a seno</p></div><div><div class="big" style="font-size:72px;color:#8AD8FF">51,1 <small>mm</small></div><p>seno a comisura</p></div></div>`) +
        key("b4", 718, 224, `<h3>5 mm que cambian la conducta</h3><p>Con una línea supera los 55 mm. Con la otra, no. <b>Nunca comparar controles hechos con líneas distintas.</b></p>`) +
        ref("Tomografía del ejemplo: figura 13 de " + src("aha") + " (esquema redibujado)<br>" + src("ele")),
      notes: ["Seno a comisura pasa por el centro y termina en la comisura opuesta, que es el punto más hundido del contorno. Por eso siempre es más corta.", "En esta tomografía el mismo paciente mide 56,1 de seno a seno y 51,1 de seno a comisura. Con una medida llega al umbral de 55; con la otra, no.", "No está mal medir así, pero hay que decirlo y no mezclarla con la otra en el seguimiento."] });

    const cc = (k, a, b) => arrow(k, T4(T, [...com(a), ...com(b)]), mm.c, 8);
    S.push({ id: "comisura-comisura", vb: [110, 192, 900, 750], n: 5, bg: "ct", t: 1.25, title: "Por qué no comisura a comisura",
      html: base(cc("m1", K[1], K[2]) + cc("m2", K[0], K[2]) + cc("m3", K[0], K[1])) +
        head("El plano de los senos", "Comisura a comisura: <em>deja los senos por fuera</em>") +
        key("b1", 192, 200, `${tag("C-C · no para el diámetro de la raíz", "#FF5C93", "#1F0423")}<p style="margin-top:16px">Une los tres puntos <b>más hundidos</b> del trébol. Los senos, que son lo que se dilata, quedan fuera de la medida.</p>`) +
        key("b2", 412, 310, `<h3>Pérdida frente a seno a seno</h3><div class="bars" style="--c1:62px;--c3:160px;gap:10px;margin-top:10px"><div><span>S-S</span>${bar(100, "#FF9DBE")}<b>Referencia</b></div><div><span>S-C</span>${bar(pct(1 + R + CC), "#8AD8FF")}<b>≈ −${100 - pct(1 + R + CC)} %</b></div><div><span>C-C</span>${bar(CC_PCT, "#FF5C93")}<b>≈ −${100 - CC_PCT} %</b></div></div><p class="src" style="margin-top:14px">En color, lo que mide la línea; en gris, lo que pierde. Cálculo en un trébol ideal; en 40 pacientes con TC, C-C midió ≈ 25 % menos que el seno.</p>`) +
        key("b4", 742, 200, `<h3>De S-S a C-C se pierde cerca del ${100 - CC_PCT} %</h3><p>No sirve para decidir por diámetro. <b>Sí se usa para planear</b> TAVI en válvula bicúspide y cirugía valvular.</p>`) +
        ref("Trébol ideal calibrado con las proporciones en TC de: " + src("suz") + "<br>" + src("tch", "yam") + "<br>" + src("esc", "aha")),
      notes: ["¿Y por qué no de comisura a comisura? Porque las comisuras son los puntos más hundidos del contorno. La línea corta el trébol por dentro y deja los senos por fuera.", "Al pasar de seno a seno a comisura a comisura se pierde cerca del 30 por ciento de la dimensión; con seno a comisura, cerca del 7 por ciento. Aclaro que es un cálculo en un modelo geométrico.", "En pacientes va en la misma dirección: en 40 tomografías previas a cirugía de David, la distancia entre comisuras midió 32 a 37 milímetros y los senos 44 a 47, cerca de 25 por ciento menos. Ojo: allí se midió en la punta de las comisuras, no en el plano de los senos.", "Las guías de aorta describen seno a seno y seno a comisura para decidir por diámetro. Pero la distancia intercomisural sí se reporta en la válvula: en TAVI sobre válvula bicúspide se mide 4 milímetros por encima del anillo y puede ayudar cuando la talla está en zona gris. El anillo sigue siendo la medida principal.", "También se usa en la cirugía de David, para ubicar las comisuras, y en la reconstrucción con pericardio, para calcular el tamaño de las valvas. Es una medida para planear la intervención, no para vigilar el aneurisma."] });
  }

  /* ========== 6 · Evidencia de cada método ========== */
  {
    const c = TH.l, X = (i) => 110 + i * 346, W = 316, mid = (i) => X(i) + W / 2, cy = 420;
    const ar = (q, col = "#7B2FF7", w = 5) => `<g style="color:${col}">${arrow("x", q, col, w).replace(' data-l="x"', "")}</g>`;
    const ring = (x, r, w, col) => `<circle cx="${x}" cy="${cy}" r="${r}" fill="none" stroke="${col}" stroke-width="${w}"/>`;
    const mini = xf(0.205, mid(3) - 140, 176), tr = (p) => [f1(mid(4) + p[0] * 38), f1(cy + 6 + p[1] * 38)];
    const cards = [["Sístole o diástole", "1–2 mm", "La aorta se expande en sístole."], ["Con pared o sin pared", "34 → 38 mm", "La pared suma 1–3 mm por lado."], ["Cursor fuera del borde", "Error de trazo", "Sobre la pared o apenas por fuera."], ["Corte oblicuo", "38,9 → 43,3 mm", "Fuera del eje, la aorta crece."], ["Seno o comisura", "35 → 38 mm", "La línea elegida cambia el valor."]];
    const figs = [
      ring(mid(0), 92, 12, "#F2A3BF") + ring(mid(0), 112, 5, "#37003C") + ring(mid(0), 84, 4, "#C2004A") + t(mid(0), cy - 6, "Diástole", "middle", "s") + t(mid(0), cy + 24, "adentro", "middle", "s") + t(mid(0), cy - 128, "Sístole afuera", "middle", "s"),
      ring(mid(1), 96, 24, "#F2A3BF") + ring(mid(1), 109, 4, "#37003C") + ring(mid(1), 84, 4, "#37003C") + ar([mid(1) - 82, cy - 18, mid(1) + 82, cy - 18], "#0A5BB5") + ar([mid(1) - 109, cy + 22, mid(1) + 109, cy + 22], "#C2004A"),
      ring(mid(2), 92, 22, "#F2A3BF") + ring(mid(2), 104, 4, "#37003C") + ar([mid(2) - 104, cy - 18, mid(2) + 104, cy - 18], "#0A5BB5") + `<path d="M${mid(2) - 122},${cy + 22} H${mid(2) + 122} M${mid(2) - 122},${cy + 4} v36 M${mid(2) + 122},${cy + 4} v36" stroke="#C2004A" stroke-width="5" fill="none"/>`,
      `<path d="${aoLumen(mini)}" fill="#F2A3BF" stroke="#37003C" stroke-width="4"/>` + ar(T4(mini, [326, 1395, 568, 1395]), "#C2004A", 4) + ar(T4(mini, [352, 1470, 566, 1385]), "#0A5BB5", 4),
    ];
    const quinta = `<path d="${treLumen(tr, 38)}" fill="#F2A3BF" stroke="#37003C" stroke-width="5"/>` + ar(T4(tr, ssMax(-90, 30)), "#C2004A") + ar(T4(tr, [...seno(-90), ...com(-90)]), "#0A5BB5");
    const discHead = head("Evidencia de cada método", "Por qué dos informes del mismo paciente <em>no coinciden</em>");
    const discFin = box("take", "take", [110, 884, 1700], "Un cambio menor de <b>3 mm</b> puede ser solo la técnica: confirmar con TC o RM y con el mismo método.") +
      ref("Esquema redibujado de: " + src("ele") + "<br>" + src("esc"));
    S.push({ id: "discrepancias", tall: discHead + cards.map((k, i) => `<div class="drow" data-m="d${i}"><svg class="mini" viewBox="${mid(i) - 130} ${cy - 130} 260 260" aria-hidden="true">${[...figs, quinta][i]}</svg><div><h3>${i + 1}. ${k[0]}</h3><p class="v">${k[1]}</p><p>${k[2]}</p></div></div>`).join("") + discFin, n: 6, bg: "l", t: 1.25, title: "Cinco fuentes de discrepancia",
      html: art(`<g>${cards.map((_, i) => `<rect x="${X(i)}" y="200" width="${W}" height="660" rx="30" fill="#fff" stroke="#DCD3E3" stroke-width="2"/>`).join("")}` +
        figs.join("") + `</g>` +
        trebol(tr, 38, c, 0.55) + arrow("m1", T4(tr, ssMax(-90, 30)), "#C2004A", 5) + arrow("m2", T4(tr, [...seno(-90), ...com(-90)]), "#0A5BB5", 5)) +
        discHead +
        cards.map((k, i) => box("dc", "d" + i, [X(i) + 22, 590, W - 44, 250], `<h3 style="margin:0;font-size:30px;line-height:1.1"><span class="num" style="width:40px;height:40px;font-size:23px;margin-right:9px">${i + 1}</span>${k[0]}</h3><p style="margin:14px 0 6px;font-size:34px;font-weight:800;color:var(--a1);line-height:1.05">${k[1]}</p><p style="margin:0;font-size:25px;line-height:1.28;color:var(--mut)">${k[2]}</p>`)).join("") +
        discFin,
      notes: ["Elefteriades resumió cinco razones por las que dos informes del mismo paciente no coinciden.", "Fase del ciclo, incluir o no la pared, dónde se pone el cursor, la oblicuidad y la línea en los senos. En su ejemplo, el corte oblicuo convierte 38,9 en 43,3 milímetros.", "Si se suman dos o tres de estos errores, pasamos un umbral quirúrgico sin que la aorta haya crecido."] });

    const col = (m, x, h, html) => box("card", m, [x, 200, 550, h], html);
    S.push({ id: "metodos", n: 6, bg: "d", t: 1.5, title: "Sensibilidad, especificidad y precisión",
      html: head("Evidencia de cada método", "El eco es <em>muy específico</em>, pero poco sensible") +
        col("b1", 110, 646, `${`<span class="badge" style="--k:#D7FF2E;--kt:#37003C">Ecocardiografía</span>`}<p class="src" style="margin:14px 0 4px">Detectar aorta ≥ 40 mm, con TC como referencia. Cohorte de 349 pacientes</p><p style="margin-top:14px"><b>Sensibilidad</b></p><div class="bars" style="margin-top:8px"><div><span>Senos</span>${bar(61, "var(--bad)")}<b>61 %</b></div><div><span>Ascendente</span>${bar(57, "var(--bad)")}<b>57 %</b></div></div><p style="margin-top:20px"><b>Especificidad</b></p><div class="bars" style="margin-top:8px"><div><span>Senos</span>${bar(96)}<b>96 %</b></div><div><span>Ascendente</span>${bar(100)}<b>100 %</b></div></div><p style="margin-top:24px">Sirve para <b>tamizar y seguir</b>. Un eco normal no descarta: hacer TC o RM al menos una vez.</p>`) +
        col("b2", 685, 646, `${`<span class="badge" style="--k:#04F5FF;--kt:#37003C">Angio-TC</span>`}<p class="src" style="margin:14px 0 4px">Diámetro máximo de la raíz en los mismos 112 pacientes</p><div class="bars" style="--c1:170px;--c3:120px;margin-top:18px;gap:18px"><div><span>TC 3D</span>${bar(100)}<b>49,1 mm</b></div><div><span>TC axial</span>${bar(92.7, "var(--a2)")}<b>45,5 mm</b></div><div><span>Eco</span>${bar(91.2, "var(--bad)")}<b>44,8 mm</b></div></div><p style="margin-top:26px">Un solo plano <b>subestima unos 4 mm</b>. El doble oblicuo encuentra el diámetro real.</p><p style="margin-top:18px">Reproducibilidad en eje corto:<br><b style="font-size:36px;color:var(--a1)">CCI 0,96–0,99</b></p><p style="margin-top:14px">Es el método de <b>referencia</b>.</p>`) +
        col("b4", 1260, 646, `${`<span class="badge" style="--k:#C79BFF;--kt:#37003C">Resonancia</span>`}<p class="src" style="margin:14px 0 4px">40 pacientes con Marfan, angio-RM sin contraste. Acuerdo entre observadores en los senos</p><div class="bars" style="--c1:200px;--c3:80px;margin-top:18px;gap:18px"><div><span>Borde interno</span>${bar(94)}<b>0,94</b></div><div><span>Borde externo</span>${bar(75, "var(--bad)")}<b>0,75</b></div></div><p style="margin-top:26px">Diferencia con el eco: <b>1,1 ± 2,3 mm</b> con borde interno y 6,9 ± 3,1 mm con externo.</p><p style="margin-top:18px">Las guías la aceptan <b>igual que la TC</b>. Sin radiación, conviene para controles repetidos en jóvenes.</p>`) +
        box("take", "take", [110, 868, 1700], "TC y RM son el patrón de comparación: por eso <b>no tienen</b> sensibilidad ni especificidad propias publicadas en estos estudios.") +
        ref(src("bons", "plo") + "<br>" + src("leo", "wei")),
      notes: ["¿Cuál es más sensible y más específico? En 349 pacientes en tamizaje, el eco detectó solo seis de cada diez aortas dilatadas, con especificidad de 96 a 100 por ciento.", "La tomografía con reconstrucción 3D encontró una raíz 4 milímetros mayor que el eco o que el axial simple.", "En resonancia, el borde interno es mucho más reproducible que el externo.", "TC y RM son la referencia contra la que se compara. Por eso no les puedo dar una sensibilidad propia."] });
  }

  /* ========== 7 · Qué línea elegir ========== */
  {
    const COL = ["", "Tamaño", "Correlación con eco¹", "Acuerdo entre observadores", "Guías y uso"];
    const row = (k, m, cells) => `<tr class="it" style="--k:${k}">${cells.map((x, i) => `<td${cells.length > 2 && i ? ` data-t="${COL[i]}"` : ""}${i === 1 ? ' class="w"' : ""}>${x}</td>`).join("")}</tr>`;
    S.push({ id: "reproducibilidad", n: 7, bg: "l", t: 1.5, title: "Qué línea es más reproducible",
      html: head("Evidencia de cada línea", "La más reproducible: <em>seno a seno máxima</em>") +
        `<table class="tb" data-m="tb" style="${at(110, 186, 1700)}"><thead><tr><th style="width:330px">Línea en los senos</th><th style="width:370px">Tamaño</th><th style="width:270px">Correlación con eco¹</th><th style="width:310px">Acuerdo entre observadores</th><th>Guías y uso</th></tr></thead><tbody>` +
        row("#C2004A", "", ["Seno a seno <br>máxima", "<b>Referencia</b><small>La mayor de todas</small>", "<b>0,93</b>", "<b>CCI 0,99</b><small>Intraobservador 1,00¹</small>", "ACC/AHA 2022: registrar la máxima seno a seno (clase 1)"]) +
        row("#7B2FF7", "", ["Seno a seno <br>media", "<b>−3,6 mm</b><small>frente a la máxima, por RM</small>", "<b>0,76</b>", "<b>CCI 0,97</b><small>Intraobservador 0,99¹</small>", "ESC 2024: seno a seno es la que mejor se ajusta al eco"]) +
        row("#0A5BB5", "", ["Seno a comisura", "<b>−1,3 a −2,6 mm</b><small>frente a seno a seno, por TC y RM</small>", "<b>0,70</b>", "<b>CCI 0,96–0,99</b><small>Todas las líneas en eje corto, por TC</small>", "ACC/AHA 2022: válida, pero siempre la misma línea"]) +
        row("#8D739A", "", ["Comisura a comisura", `<b>≈ −${100 - CC_PCT} %</b><small>Estimación geométrica</small>`, "<b>Sin datos</b>", "<b>CCI 0,96</b><small>Cirujano y algoritmo²</small>", "Para planear intervención valvular, no para vigilar la raíz"]) + `</tbody></table>` +
        box("card", "b1", [110, 752, 553, 172], `<h3>A favor de seno a seno</h3><p>En Marfan coincidió con el eco (0 a 1,1 mm); S-C midió <b>2,9 a 3,7 mm menos</b>.</p>`) +
        box("card", "b2", [683, 752, 553, 172], `<h3>A favor de seno a comisura</h3><p>En 120 sanos por RM se ajustó mejor a <b>edad y superficie corporal</b>.</p>`) +
        box("card", "b4", [1257, 752, 553, 172], `<h3>Dónde se usa C-C</h3><p><b>TAVI en bicúspide³</b>, cirugía de David² y reconstrucción valvular⁴.</p>`) +
        ref("¹ " + src("her") + " · ² " + src("yam") + " · ³ " + src("tch") + "<br>⁴ " + src("gas") + " · " + src("zel", "leo") + "<br>" + src("bur", "ams", "rod") + "<br>Guías: Circulation 2022;146:e334-e482 · Eur Heart J 2024;45:3538-3700"),
      notes: ["La línea más reproducible es la seno a seno máxima: coeficiente de 0,99 entre observadores y la mejor correlación con el eco. Ese dato viene de un resumen de congreso de 2025, con 103 pacientes.", "Seno a comisura también es reproducible. La diferencia no está en la precisión sino en que mide menos.", "Y tiene un punto a favor: Burman encontró que se relaciona mejor con la edad y la superficie corporal en sanos.", "Comisura a comisura tiene otro papel: planear TAVI en válvula bicúspide, cirugía de David o reconstrucción de las valvas. El 0,96 compara a un cirujano con un algoritmo, en tomografía."] });

    const T = (p) => [f1(1610 + p[0] * 52), f1(352 + p[1] * 52)];
    S.push({ id: "desenlaces", vb: [1290, 180, 640, 330], n: 7, bg: "d", t: 1.75, title: "Qué medida predice desenlaces",
      html: art(trebol(T, 52, TH.d, 0.7) + arrow("m1", T4(T, ssMax(-90, 30)), "#FF9DBE", 6) + arrow("m2", T4(T, [...seno(-90), ...com(-90)]), "#8AD8FF", 6)) +
        head("Evidencia de cada línea", "¿Cuál se relaciona con <em>desenlaces</em>?") +
        box("card", "b1", [110, 200, 640, 340], `<h3>Seno a comisura</h3><p class="src">1.162 pacientes, TC o RM</p><div class="big" style="font-size:76px;margin-top:12px;color:#8AD8FF">50 <small>mm</small></div><p>El punto de quiebre de la raíz se obtuvo con el <b>promedio de las tres S-C</b>. Predijo eventos (<span style="white-space:nowrap">p = 0,017</span>).</p>`) +
        box("card", "b2", [770, 200, 600, 340], `<h3>Área de la raíz ÷ talla</h3><p class="src">771 pacientes con válvula tricúspide</p><div class="big" style="font-size:76px;margin-top:12px">HR ${num(4.04, 2)}</div><p>de muerte con <b>≥ 10 cm²/m</b> (IC 95 %: <span style="white-space:nowrap">2,69–6,23</span>). En bicúspides, área ascendente: HR 2,0.</p>`) +
        `<table class="tb" data-m="tb2" style="${at(110, 552, 1700)}"><tbody>` + row("#D7FF2E", "", [`<span style="font-size:29px">Seno a seno</span>`, "Es la recomendada por <b style='font-size:27px'>concordancia</b>, no por desenlaces: <b style='font-size:27px'>no se han publicado cohortes</b> que la comparen con seno a comisura frente a disección o muerte. En 14 tomografías previas a una disección, ninguna llegó a 55 mm por seno a comisura."]) + `</tbody></table>` +
        `<div class="fin" data-m="b4" style="${at(110, 692, 1700)}">` + [["1", "Eco", "Borde externo a borde interno, en telediástole"], ["2", "TC y RM", "Borde interno a interno, con doble oblicuo"], ["3", "En la raíz", "Tres medidas seno a seno; informar la máxima"], ["4", "Cerca del umbral", "Añadir área ÷ talla y anotar la línea usada"]].map((k) => `<div class="card it"><h3><span class="num" style="background:#00FF85;color:#37003C">${k[0]}</span>${k[1]}</h3><p>${k[2]}</p></div>`).join("") + `</div>` +
        box("take", "take", [110, 896, 1700], "La mejor medida es la que se puede <b>repetir igual</b> en el siguiente control.") +
        ref(src("kalo", "mas", "mas2") + "<br>" + src("kal", "aha")),
      notes: ["Un punto clave: la mejor evidencia de desenlaces en la raíz, la del punto de quiebre de 50 milímetros, se obtuvo midiendo de seno a comisura.", "Seno a seno se recomienda porque concuerda con el eco, que es como se midió en la mayoría de estudios de cirugía profiláctica. No se han publicado cohortes que comparen las dos líneas frente a disección o muerte.", "El predictor más fuerte es el área dividida por la talla: con 10 o más, el riesgo de muerte se multiplica por cuatro.", "Para llevar a casa: de borde externo a interno en eco, de interno a interno en TC y RM, máxima seno a seno en la raíz, y siempre la misma técnica."] });
  }

  /* ========== 8 · Gracias ========== */
  {
    const T = xf(0.86, 700, -585), m = (k, c) => arrow(k, T4(T, c), "#D7FF2E", 7);
    S.push({ id: "gracias", vb: [960, 60, 660, 900], n: 8, bg: "d", t: 0.25, title: "Gracias",
      html: art(aorta(T, TH.d, 1.15) + m("m1", [394, 1648, 672, 1516]) + m("m2", [380, 1518, 578, 1424]) + m("m3", [334, 1268, 551, 1297])) +
        `<img class="logo" data-m="logo" src="${LOGO}" alt="" style="${at(110, 84)}">` + box("cv-k", "kick", [110, 300], "BRIEF REVIEW") +
        `<h1 class="cv-t" data-m="h" style="${at(110, 410, 1000)}font-size:200px">Gracias</h1>` + box("cv-s", "sub", [110, 634, 900], "Medición de la aorta") + DR,
      notes: ["Gracias. Quedo atento a sus preguntas."] });
  }

  start({ id: "medicion-aorta", slides: S, exit: "../../seccion.html?s=presentaciones" });
})();
