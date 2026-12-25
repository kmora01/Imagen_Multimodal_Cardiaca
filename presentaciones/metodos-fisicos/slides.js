/* Revisión de tema · Métodos físicos en ecocardiografía
   Todas las figuras son esquemas propios. La fuente de cada diapositiva va en ref(). */
(function () {
  const { start } = window.BRIEF;
  const LOGO = "../../assets/img/logo-oscuro.svg";
  const f1 = (v) => Math.round(v * 10) / 10;
  const es = (v, d = 0) => v.toFixed(d).replace(".", ",");

  /* ---------- Piezas ---------- */
  const at = (x, y, w, h) => `left:${x}px;top:${y}px;` + (w ? `width:${w}px;` : "") + (h ? `height:${h}px;` : "");
  const box = (cls, m, pos, html, k) => `<div class="${cls}"${m ? ` data-m="${m}"` : ""} style="${at(...pos)}${k ? `--k:${k};` : ""}">${html}</div>`;
  const head = (k, t) => `<div class="kick" data-m="kick">${k}</div><h2 class="h" data-m="h">${t}</h2>`;
  const ref = (t) => `<p class="ref" data-m="ref">${t}</p>`;
  const take = (t, y = 872) => box("take", "take", [110, y, 1700], t);
  const art = (inner) => `<svg class="art" viewBox="0 0 1920 1080" aria-hidden="true">${inner}</svg>`;
  const DR = `<div class="cv-d" data-m="dr" style="${at(110, 838)}">${PERFIL.nombre}<small>${PERFIL.titulo}</small></div>`;
  /* Tarjeta con figura: fila de n columnas entre y y y + h */
  const cols = (n, i, y, h, gap = 22) => { const w = (1700 - gap * (n - 1)) / n; return [Math.round(110 + i * (w + gap)), y, Math.floor(w), h]; };
  const fig = (w, h, inner, eco) => `<svg class="fg${eco ? " eco" : ""}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${inner}</svg>`;
  const fila = (y, h, L) => L.map(([svg, t, p], i) => box("card fc", "c" + i, cols(L.length, i, y, h), `${svg}<h3>${t}</h3><p>${p}</p>`)).join("");
  const lista = (L, k) => `<ul class="lst"${k ? ` style="--k:${k}"` : ""}>${L.map((x) => `<li>${x}</li>`).join("")}</ul>`;

  /* ---------- Trazos ---------- */
  const C = { v: "#7B2FF7", b: "#0A6CC9", m: "#C2004A", p: "#37003C", g: "#00FF85", c: "#04F5FF", l: "#D7FF2E", k: "#FF5C93", e: "#8D739A" };
  const tx = (x, y, s, a = "middle", c = "", st = "") => `<text x="${x}" y="${y}" text-anchor="${a}"${c ? ` class="${c}"` : ""}${st ? ` style="${st}"` : ""}>${s}</text>`;
  const ln = (x1, y1, x2, y2, c, w = 4, d = "") => `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${c}" stroke-width="${w}"${d ? ` stroke-dasharray="${d}"` : ""} stroke-linecap="round"/>`;
  const pt = (d, c, w = 4, f = "none", x = "") => `<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  const rc = (x, y, w, h, f, r = 0, x2 = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${x2}/>`;
  const ci = (x, y, r, f, x2 = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${x2}/>`;
  const el = (x, y, a, b, f, x2 = "") => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${x2}/>`;
  /* flecha recta; dos = doble punta */
  const ar = (x1, y1, x2, y2, c, w = 4, dos) => {
    const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, h = w * 3.6, k = h * 0.5;
    const tip = (x, y, s) => `<path d="M${f1(x)},${f1(y)} L${f1(x - s * ux * h - uy * k)},${f1(y - s * uy * h + ux * k)} L${f1(x - s * ux * h + uy * k)},${f1(y - s * uy * h - ux * k)} Z" fill="${c}"/>`;
    return ln(x1 + (dos ? ux * h * 0.8 : 0), y1 + (dos ? uy * h * 0.8 : 0), x2 - ux * h * 0.8, y2 - uy * h * 0.8, c, w) + tip(x2, y2, 1) + (dos ? tip(x1, y1, -1) : "");
  };
  /* onda: env(t) modula la amplitud entre 0 y 1; vert la dibuja hacia abajo */
  const onda = (x0, x1, y, A, L, env = () => 1, vert) => { let d = ""; const n = Math.ceil((x1 - x0) / Math.max(2, L / 22)); for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n, v = y - A * env(i / n) * Math.sin((2 * Math.PI * (x - x0)) / L); d += (i ? "L" : "M") + (vert ? `${f1(v)},${f1(x)}` : `${f1(x)},${f1(v)}`) + " "; } return d; };
  const pulso = (t) => Math.sin(Math.PI * t) ** 1.2;
  const D2 = Math.PI / 180;
  const pol = (x, y, r, a) => [x + r * Math.sin(a * D2), y + r * Math.cos(a * D2)];
  const sector = (x, y, r, a) => { const p = pol(x, y, r, -a), q = pol(x, y, r, a); return `M${x},${y} L${f1(p[0])},${f1(p[1])} A${r},${r} 0 0 0 ${f1(q[0])},${f1(q[1])} Z`; };
  const arco = (x, y, r, a, b = -a) => { const p = pol(x, y, r, b), q = pol(x, y, r, a); return `M${f1(p[0])},${f1(p[1])} A${r},${r} 0 0 0 ${f1(q[0])},${f1(q[1])}`; };
  const sonda = (x, y, w = 60, c = "#B9AFC2") => rc(x - w / 2, y, w, 20, c, 6);
  /* cuatro cámaras simplificadas; s = escala, (x, y) = ápex del corazón */
  const camaras = (x, y, s, w = "#C9B6D8", f = "#14021A") => {
    const q = (a, b) => `${f1(x + a * s)},${f1(y + b * s)}`;
    return pt(`M${q(6, 0)} C${q(-64, 6)} ${q(-92, 90)} ${q(-88, 176)} C${q(-88, 240)} ${q(-40, 262)} ${q(4, 258)} C${q(56, 264)} ${q(100, 240)} ${q(98, 176)} C${q(104, 80)} ${q(70, 4)} ${q(6, 0)} Z`, "none", 0, w) +
      pt(`M${q(24, 22)} C${q(66, 26)} ${q(84, 90)} ${q(80, 160)} L${q(16, 160)} C${q(10, 110)} ${q(8, 60)} ${q(24, 22)} Z`, "none", 0, f) +
      pt(`M${q(-18, 40)} C${q(-52, 50)} ${q(-76, 100)} ${q(-74, 160)} L${q(-2, 160)} C${q(-6, 110)} ${q(-8, 70)} ${q(-18, 40)} Z`, "none", 0, f) +
      pt(`M${q(16, 172)} L${q(82, 172)} C${q(88, 226)} ${q(56, 246)} ${q(12, 242)} Z`, "none", 0, f) + pt(`M${q(-2, 172)} L${q(-74, 172)} C${q(-76, 224)} ${q(-40, 246)} ${q(0, 242)} Z`, "none", 0, f);
  };

  /* ---------- Fuentes ---------- */
  const F = {
    ase: "Lang RM, et al. ASE’s Comprehensive Echocardiography. 3.ª ed. Elsevier; 2021",
    ase2: "Lang RM, et al. ASE’s Comprehensive Echocardiography. 2.ª ed. Elsevier; 2016",
    fei: "Armstrong WF, Ryan T. Feigenbaum’s Echocardiography. 8.ª ed. Wolters Kluwer; 2019",
    otto: "Otto CM, et al. Guía práctica de ecocardiografía. 2.ª ed. Elsevier; 2012",
    art: "Saric M, et al. Guía ASE de artefactos. J Am Soc Echocardiogr 2026;39:435-475",
    quien: "Quien MM, Saric M. Echocardiography 2018;35:1388-1401",
    ett: "Mitchell C, et al. Guía ASE de ETT. J Am Soc Echocardiogr 2019;32:1-64",
    reg: "Zoghbi WA, et al. J Am Soc Echocardiogr 2017;30:303-371",
    ea: "Baumgartner H, et al. J Am Soc Echocardiogr 2017;30:372-392",
    con: "Porter TR, et al. J Am Soc Echocardiogr 2018;31:241-274",
    str: "Voigt JU, et al. Eur Heart J Cardiovasc Imaging 2015;16:1-11",
    dia: "Nagueh SF, et al. J Am Soc Echocardiogr 2025;38:537-569",
  };
  const S = [];
  const EXIT = "../../tema.html?id=metodos-fisicos";

  /* ==================== Simuladores ==================== */
  /* Cada uno: controles [clave, texto, mín, máx, paso, inicial, decimales, unidad] y ver(valores) → HTML de resultados */
  const res = (L) => `<div class="res">${L.map(([v, u, t]) => `<div><b>${v} <small>${u}</small></b>${t}</div>`).join("")}</div>`;
  const SIM = {
    frec: {
      ctl: [["f", "Frecuencia", 1.5, 10, 0.5, 3, 1, "MHz"], ["d", "Profundidad", 4, 20, 1, 12, 0, "cm"]],
      nota: "Supuestos: 1540 m/s, 0,5 dB/cm/MHz, ida y vuelta, pulso de dos ciclos.",
      ver({ f, d }) {
        const L = 1.54 / f, dB = 0.5 * f * 2 * d, k = dB > 70 ? C.k : dB > 45 ? C.l : C.g, W = 980;
        const env = (t) => Math.max(0.03, Math.pow(10, (-dB * t) / 60));
        return fig(1000, 300, rc(0, 0, 1000, 300, "#14021A", 18) + rc(0, 90, 26, 130, "#B9AFC2", 8) + pt(onda(34, W, 155, 105, 520 / f, env), k, 5) +
          tx(40, 42, "Transductor", "start") + tx(970, 42, `${d} cm`, "end") + tx(500, 284, "Amplitud del pulso a medida que se propaga (esquema)", "middle", "m"), true) +
          res([[es(L, 2), "mm", "Longitud de onda"], [es(L, 2), "mm", "Resolución axial teórica"], [es(dB), "dB", "Atenuación total"]]) +
          `<p class="msg" style="--k:${dB > 70 ? "#C2004A" : "#7B2FF7"}">${dB > 70 ? "El eco profundo se debilita demasiado: conviene reducir la frecuencia o usar una ventana más cercana." : f >= 5 ? "Buen detalle con penetración suficiente a esta profundidad." : "Penetración adecuada. Si la estructura es superficial, una frecuencia mayor aporta más detalle."}</p>`;
      },
    },
    fps: {
      ctl: [["d", "Profundidad", 6, 24, 1, 16, 0, "cm"], ["n", "Líneas por cuadro", 40, 200, 8, 128, 0, ""]],
      nota: "Cálculo con una línea por pulso. Los equipos actuales reciben varias líneas a la vez y superan estas cifras.",
      ver({ d, n }) {
        const prf = 77000 / d, q = prf / n, A = 8 + (n / 200) * 34, R = 60 + d * 9; let g = "";
        for (let i = 0; i <= 14; i++) { const [x, y] = pol(270, 14, R, -A + (2 * A * i) / 14); g += ln(270, 14, x, y, "rgba(4,245,255,.5)", 2); }
        let c = ""; const m = Math.min(40, Math.round(q / 2.5)); for (let i = 0; i < 40; i++) c += rc(600 + (i % 10) * 36, 70 + Math.floor(i / 10) * 44, 28, 34, i < m ? C.g : "rgba(255,255,255,.14)", 6);
        return fig(1000, 300, rc(0, 0, 1000, 300, "#14021A", 18) + pt(sector(270, 14, R, A), C.c, 3, "rgba(150,60,255,.25)") + g + c + tx(600, 44, "Cuadros por segundo", "start") + tx(600, 278, "Cada bloque equivale a 2,5 cuadros/s", "start", "m"), true) +
          res([[es(prf), "/s", "Pulsos posibles"], [es(1000 / q), "ms", "Tiempo por cuadro"], [es(q), "c/s", "Resolución temporal"]]) +
          `<p class="msg" style="--k:${q < 40 ? "#C2004A" : "#7B2FF7"}">${q < 40 ? "Insuficiente para el análisis de deformación. Reduzca la profundidad o estreche el sector." : "Alcanza el mínimo de 40 cuadros/s que suele pedirse para el análisis de deformación."}</p>`;
      },
    },
    ang: {
      ctl: [["v", "Velocidad real", 1, 6, 0.1, 5, 1, "m/s"], ["a", "Ángulo haz-flujo", 0, 90, 5, 0, 0, "°"]],
      nota: "Velocidad medida = velocidad real × cos θ. Gradiente máximo = 4v².",
      ver({ v, a }) {
        const m = v * Math.cos(a * D2), p = (1 - Math.cos(a * D2)) * 100, q = pol(500, 210, 240, 90 - a);
        return fig(1000, 300, rc(0, 0, 1000, 300, "#14021A", 18) + rc(120, 140, 760, 74, "rgba(233,0,82,.4)", 37) + ar(300, 177, 840, 177, C.k, 9) + tx(860, 130, "Flujo", "end") +
          ln(500, 177, 500 - 250 * Math.cos(a * D2), 177 - 165 * Math.sin(a * D2), C.c, 6) + `<g transform="translate(${f1(500 - 250 * Math.cos(a * D2))} ${f1(177 - 165 * Math.sin(a * D2))}) rotate(${a > 0 ? f1(Math.atan2(165 * Math.sin(a * D2), 250 * Math.cos(a * D2)) / D2) : 0})">${rc(-34, -20, 34, 40, "#B9AFC2", 6)}</g>` +
          tx(500, 262, `θ = ${a}°`, "middle") + tx(500, 290, "Esquema sin escala angular", "middle", "m"), true) +
          res([[es(m, 2), "m/s", "Velocidad medida"], [es(4 * m * m), "mmHg", `Gradiente máximo (real: ${es(4 * v * v)})`], [a ? "−" + es(p) : "0", "%", "Error en la velocidad"]]) +
          `<p class="msg" style="--k:${p > 6.1 ? "#C2004A" : "#7B2FF7"}">${a === 90 ? "Con el haz perpendicular al flujo no se registra desplazamiento Doppler." : p > 6.1 ? "Subestimación relevante. En el gradiente el error aumenta porque la velocidad se eleva al cuadrado." : "Hasta 20°, el error de velocidad no supera 6 %."}</p>`;
      },
    },
    nyq: {
      ctl: [["v", "Velocidad del flujo", 0.5, 5, 0.1, 1.5, 1, "m/s"], ["d", "Profundidad", 4, 18, 1, 6, 0, "cm"], ["f", "Frecuencia Doppler", 1.5, 5, 0.5, 2.5, 1, "MHz"]],
      nota: "Límite teórico con la línea de base centrada: c² / (8 · f · profundidad).",
      ver({ v, d, f }) {
        const N = (1540 * 1540) / (8 * f * 1e6 * (d / 100)), w = (u) => ((((u + N) % (2 * N)) + 2 * N) % (2 * N)) - N, H = 105, Y = 150; let g = "";
        for (let b = 0; b < 3; b++) for (let i = 1; i < 40; i++) { const u = v * Math.sin((Math.PI * i) / 40), x = 130 + b * 285 + i * 5.6, y = Y - (w(u) / N) * H; g += rc(f1(x), f1(y - 7), 7, 14, u > N ? C.k : C.g, 3); }
        return fig(1000, 300, rc(0, 0, 1000, 300, "#14021A", 18) + ln(110, Y, 980, Y, "rgba(255,255,255,.7)", 3) + ln(110, Y - H, 980, Y - H, C.c, 3, "10 10") + ln(110, Y + H, 980, Y + H, C.c, 3, "10 10") + g +
          tx(100, Y - H + 8, "+" + es(N, 1), "end") + tx(100, Y + 8, "0", "end") + tx(100, Y + H + 8, "−" + es(N, 1), "end") + tx(975, 28, "Límite de Nyquist (m/s)", "end", "m"), true) +
          res([[es(N, 2), "m/s", "Velocidad máxima medible"], [es(77000 / d / 1000, 1), "kHz", "PRF máxima"], [v > N ? "Sí" : "No", "", "Aliasing"]]) +
          `<p class="msg" style="--k:${v > N ? "#C2004A" : "#7B2FF7"}">${v > N * 2 ? "La velocidad supera el doble del límite: desplazar la línea de base no basta. Use Doppler continuo." : v > N ? "Desplace la línea de base o reduzca la profundidad y la frecuencia. Si no basta, use Doppler continuo." : "La velocidad se mide sin ambigüedad y se conserva la localización de la muestra."}</p>`;
      },
    },
  };
  const uni = (c, v) => `${es(v, c[6])}${c[7] === "°" ? "°" : c[7] ? " " + c[7] : ""}`;
  const sim = (k, pos) => {
    const s = SIM[k], v = Object.fromEntries(s.ctl.map((c) => [c[0], c[5]]));
    return box("sim card", "sim", pos, `<div class="ctl">${s.ctl.map((c) => `<label><b>${uni(c, c[5])}</b>${c[1]}<input type="range" data-k="${c[0]}" min="${c[2]}" max="${c[3]}" step="${c[4]}" value="${c[5]}"></label>`).join("")}<p class="hint">${s.nota}</p></div><div class="out">${s.ver(v)}</div>`)
      .replace('class="sim card"', `class="sim card" data-sim="${k}"`);
  };
  document.addEventListener("input", (e) => {
    const q = e.target.closest("[data-sim]"); if (!q) return;
    const s = SIM[q.dataset.sim], v = {};
    q.querySelectorAll("input").forEach((i) => { const c = s.ctl.find((x) => x[0] === i.dataset.k); v[c[0]] = +i.value; i.parentNode.querySelector("b").textContent = uni(c, +i.value); });
    q.querySelector(".out").innerHTML = s.ver(v);
  });
  /* al soltar el control con el mouse o el dedo, las flechas del teclado vuelven a cambiar de diapositiva */
  addEventListener("pointerup", (e) => { if (e.target.matches && e.target.matches(".sim input")) e.target.blur(); });

  /* ==================== 1 · Portada ==================== */
  const corazon = (o = 1) => pt(sector(1400, 100, 800, 33), C.v, 3, "rgba(150,60,255,.16)", 'data-p="sec"') + [220, 360, 500, 640].map((r) => pt(arco(1400, 100, r, 31), C.c, 3, "none", `opacity="${o * 0.45}" class="flow"`)).join("") + `<g opacity="${o}">${camaras(1400, 270, 2.1, "rgba(201,182,216,.55)", "#2B0533")}</g>` +
    pt(onda(140, 860, 1400, 74, 60, (t) => Math.exp(-1.7 * t), true), C.g, 7, "none", 'data-p="onda"') + rc(1345, 66, 110, 36, "#fff", 10);
  S.push({ id: "portada", vb: [930, 60, 940, 860], n: 1, bg: "d", t: 0.5, title: "Portada",
    html: art(corazon()) + `<img class="logo" data-m="logo" src="${LOGO}" alt="" style="${at(110, 84)}">` + box("cv-k", "kick", [110, 236], "REVISIÓN DE TEMA") +
      `<h1 class="cv-t" data-m="h" style="${at(110, 340, 960)}font-size:116px">Métodos físicos <span>en ecocardiografía</span></h1>` + box("cv-s", "ref", [110, 690, 820], "Del pulso de ultrasonido a la interpretación correcta de la imagen") + DR,
    notes: ["Buenos días. Hoy revisaremos los métodos físicos en ecocardiografía.", "La física explica por qué una imagen es buena, por qué una velocidad se subestima y por qué una estructura que parece una masa puede no existir."] });

  /* ==================== 2 · Mapa ==================== */
  const MP = [["Onda y tejido", "Frecuencia, longitud de onda, impedancia y atenuación.", C.v], ["Haz e imagen", "Transductor, resolución, armónicos y ecocardiografía 3D.", C.b], ["Doppler", "Ángulo, Nyquist, color, presiones, flujos y Doppler tisular.", C.m], ["Artefactos", "Mecanismo, clasificación ASE 2026 y método para reconocerlos.", "#E90052"], ["Contraste y seguridad", "Índice mecánico, índice térmico y principio ALARA.", "#0B7A4B"], ["Práctica y novedades", "Ajustes del equipo, alta cadencia de cuadros e inteligencia artificial.", "#963CFF"]];
  S.push({ id: "mapa", n: 2, bg: "l", t: 1, title: "Contenido de la revisión",
    html: art(pt(onda(110, 1810, 905, 26, 85), C.v, 5, "none", 'data-p="onda" opacity=".5"')) + head("Contenido", "Seis bloques y <em>dos casos</em> para resolver") +
      box("mp", "", [110, 210, 1700], MP.map(([a, b, k], i) => `<div class="card it" style="--k:${k}"><span class="n">${i + 1}</span><h3>${a}</h3><p>${b}</p></div>`).join("")) +
      ref(`Fuentes de base: ${F.ase} · ${F.fei} · ${F.otto}`),
    notes: ["La revisión tiene seis bloques. En Doppler y en artefactos hay un caso con pregunta, y la respuesta llega después de revisar el concepto.", "Hay cuatro simuladores en los que se pueden mover los parámetros del equipo."] });

  /* ==================== 3 · Onda ==================== */
  S.push({ id: "onda", vb: [100, 195, 880, 380], n: 3, bg: "l", t: 1.5, title: "La onda de ultrasonido",
    html: art(ln(110, 390, 1810, 390, C.e, 3, "4 12") + pt(onda(110, 1810, 390, 110, 340), C.v, 9, "none", 'data-p="onda"') +
      ar(195, 236, 535, 236, C.m, 5, true) + tx(365, 222, "Longitud de onda (λ)") + ar(875, 390, 875, 280, C.b, 5, true) + tx(790, 262, "Amplitud", "start") +
      tx(1810, 540, "Compresión y rarefacción del medio", "end", "s") + ar(1470, 236, 1800, 236, C.p, 5) + tx(1635, 222, "Propagación: 1540 m/s")) +
      head("Onda y tejido", "El ultrasonido es una onda mecánica <em>de alta frecuencia</em>") +
      [["Frecuencia (f)", "Ciclos por segundo. En ecocardiografía se usan de 2 a 10 MHz. El oído percibe hasta 20 kHz."], ["Longitud de onda (λ)", "λ = c / f. En tejido blando, λ (mm) = 1,54 / f (MHz). A 3 MHz mide 0,51 mm."], ["Amplitud", "Intensidad de la oscilación. Se expresa en decibeles. Cada 6 dB duplican la amplitud."], ["Velocidad (c)", "Depende del medio, no de la frecuencia. El equipo asume 1540 m/s para calcular la distancia."]]
        .map(([a, b], i) => box("card", "c" + i, cols(4, i, 590, 250), `<h3>${a}</h3><p>${b}</p>`)).join("") +
      take("Mayor frecuencia: <b>más detalle y menos penetración</b>. Menor frecuencia: lo contrario.") + ref(`${F.fei}, cap. 2 · ${F.otto}, cap. 1`),
    notes: ["El ultrasonido es una onda longitudinal que comprime y expande el tejido.", "La relación central es velocidad igual a frecuencia por longitud de onda. Como la velocidad en el tejido es casi constante, al elegir la frecuencia se elige la longitud de onda.", "Con 3 MHz, la longitud de onda es cercana a medio milímetro. Una estructura menor que una fracción de esa distancia no produce un reflejo nítido."] });

  const TV = [["Aire", 330, "0,08", "Refleja casi todo el haz: impide la ventana pulmonar", "#963CFF"], ["Agua", 1480, "380", "Transmite casi sin pérdida", C.b], ["Tejido blando", 1540, "1 a 5", "Valor que asume el equipo", "#0B7A4B"], ["Sangre", 1570, "15", "Atenúa poco: refuerzo posterior", C.m], ["Músculo", 1580, "0,6 a 1", "Atenúa más que la sangre", "#E90052"], ["Hueso", 4080, "0,2 a 0,7", "Atenúa mucho: sombra acústica", C.p]];
  S.push({ id: "velocidades", n: 3, bg: "l", t: 1, title: "Velocidad y atenuación por tejido",
    html: head("Onda y tejido", "Cada tejido propaga y atenúa <em>de manera distinta</em>") +
      `<table class="tb cmp" data-m="c0" style="${at(110, 196)}"><thead><tr><th>Medio</th><th style="width:640px">Velocidad de propagación (m/s)</th><th>Distancia que reduce la intensidad a la mitad (cm)</th><th>Consecuencia</th></tr></thead><tbody>` +
      TV.map(([a, v, d, c, k]) => `<tr class="it" style="--k:${k}"><td>${a}</td><td class="w" data-t="Velocidad"><span style="display:grid;grid-template-columns:1fr 90px;gap:16px;align-items:center"><span class="bar"><i style="--w:${f1((v / 4080) * 100)}%;--k:${k}"></i></span><b>${v}</b></span></td><td class="w" data-t="Distancia de semiatenuación (cm)"><b>${d}</b></td><td>${c}</td></tr>`).join("") + `</tbody></table>` +
      take("Si la velocidad real difiere de 1540 m/s, <b>la estructura se dibuja en una profundidad incorrecta</b>.") + ref(`${F.fei}, cap. 2`),
    notes: ["El equipo no mide la velocidad del sonido: la asume. Por eso una prótesis o una capa gruesa de grasa puede desplazar una estructura en la pantalla.", "El aire y el hueso explican las ventanas limitadas en enfisema, en ventilación mecánica y detrás de calcio o prótesis."] });

  /* ==================== 4 · Interacción ==================== */
  const dosMedios = (y = 170) => rc(0, 0, 400, y, "#EFE8F6", 16) + rc(0, y, 400, 340 - y, "#D9C2F7", 16) + ln(0, y, 400, y, C.p, 5);
  const tL = (x, y, s, a) => tx(x, y, s, a, "", "fill:#37003C");
  S.push({ id: "interaccion", n: 4, bg: "l", t: 1.75, title: "Reflexión, dispersión, refracción y atenuación",
    html: head("Onda y tejido", "La imagen se forma con <em>lo que regresa</em> al transductor") + fila(196, 650, [
      [fig(400, 340, dosMedios() + ar(150, 14, 196, 160, C.v, 7) + ar(204, 160, 250, 14, C.m, 7) + ar(200, 180, 200, 320, C.v, 4) + tL(262, 40, "Eco", "start") + tL(20, 210, "Z₂", "start") + tL(20, 40, "Z₁", "start")), "Reflexión especular", "En interfaces lisas y extensas. Depende de la diferencia de impedancia (Z = densidad × velocidad) y es máxima con el haz perpendicular."],
      [fig(400, 340, rc(0, 0, 400, 340, "#EFE8F6", 16) + ar(200, 12, 200, 130, C.v, 7) + ci(200, 170, 20, C.m) + [20, 65, 115, 160, 200, 245, 295, 340].map((a) => { const p = pol(200, 170, 34, a), q = pol(200, 170, 105, a); return ar(p[0], p[1], q[0], q[1], C.m, 3); }).join("") + tL(200, 322, "Glóbulos rojos, miocardio")), "Dispersión", "En estructuras menores que la longitud de onda. Es de 100 a 1000 veces más débil que la reflexión. Origina el moteado y la señal Doppler."],
      [fig(400, 340, dosMedios() + ar(70, 14, 196, 164, C.v, 7) + ar(204, 176, 250, 326, C.v, 7) + ln(200, 176, 322, 322, C.e, 4, "10 10") + tL(300, 236, "Trayecto", "start") + tL(300, 262, "asumido", "start")), "Refracción", "El haz se desvía al cruzar en forma oblicua medios con distinta velocidad. Puede duplicar estructuras o desplazarlas hacia un lado."],
      [fig(400, 340, rc(0, 0, 400, 340, "#EFE8F6", 16) + pt(onda(24, 380, 160, 110, 40, (t) => Math.exp(-2.4 * t)), C.v, 6) + pt("M24,50 Q130,150 380,150", C.m, 3, "none", 'stroke-dasharray="9 9"') + tL(376, 316, "Profundidad →", "end")), "Atenuación", "Pérdida por absorción, reflexión y dispersión. En tejido blando es de 0,5 a 1 dB por cm y por MHz."],
    ]) + take("El gel elimina el aire entre el transductor y la piel. Sin él <b>se refleja más de 99 % del haz</b>.") + ref(`${F.fei}, cap. 2 · ${F.otto}, cap. 1 · ${F.ase}, sección I`),
    notes: ["La reflexión especular dibuja bordes: pericardio, válvulas, endocardio perpendicular al haz.", "La dispersión genera la textura del miocardio y permite medir la velocidad de la sangre.", "En la vista apical, las paredes laterales quedan paralelas al haz y reflejan poco. Por eso se pierde el borde endocárdico."] });

  /* ==================== 5 · Atenuación y frecuencia ==================== */
  S.push({ id: "decibeles", vb: [100, 200, 900, 370], n: 5, bg: "d", t: 1.25, title: "Decibeles y compensación de ganancia",
    html: art(ln(110, 390, 1810, 390, "rgba(255,255,255,.4)", 3, "4 12") + pt(onda(110, 1810, 390, 160, 85, (t) => Math.exp(-3 * t)), C.g, 7, "none", 'data-p="onda"') + pt("M110,226 C360,330 700,378 1810,384", C.k, 5, "none", 'stroke-dasharray="14 14"') + tx(300, 246, "La amplitud decrece con la profundidad", "start") + tx(1810, 330, "Eco profundo débil", "end", "s")) +
      head("Onda y tejido", "La atenuación obliga a <em>amplificar los ecos profundos</em>") +
      box("card", "c0", cols(3, 0, 590, 250), `<h3>Escala en decibeles</h3><p><b>6 dB</b> = 2 veces la amplitud<br><b>20 dB</b> = 10 veces<br><b>40 dB</b> = 100 veces<br><b>60 dB</b> = 1000 veces</p>`) +
      box("card", "c1", cols(3, 1, 590, 250), `<h3>Ejemplo</h3><p>Con 3 MHz y 12 cm de profundidad, el pulso recorre 24 cm entre ida y vuelta. La pérdida es de <b>36 a 72 dB</b>.</p>`) +
      box("card", "c2", cols(3, 2, 590, 250), `<h3>Compensación por profundidad (TGC)</h3><p>Amplifica más los ecos que tardan más en regresar. Iguala el brillo, pero <b>también amplifica el ruido</b>.</p>`) +
      take("La ganancia no recupera información perdida: <b>primero la ventana y la frecuencia, después la ganancia</b>.") + ref(`${F.fei}, cap. 2 · ${F.otto}, cap. 1`),
    notes: ["La escala logarítmica resume diferencias enormes. Una pérdida de 60 dB equivale a una amplitud mil veces menor.", "La compensación de ganancia por profundidad corrige el brillo, no la calidad de la señal."] });
  S.push({ id: "sim-frecuencia", n: 5, bg: "l", t: 1.5, title: "Simulador: frecuencia y penetración",
    html: head("Simulador 1", "Frecuencia: <em>detalle frente a penetración</em>") + sim("frec", [110, 200, 1700, 650]) + take("Regla práctica: use <b>la frecuencia más alta que alcance la profundidad de interés</b>.") + ref(`Cálculo propio con las ecuaciones de ${F.fei}, cap. 2, y ${F.otto}, cap. 1`),
    notes: ["» Mueva la frecuencia de 3 a 7 MHz sin cambiar la profundidad.", "La resolución axial mejora, pero la atenuación aumenta en proporción a la frecuencia.", "» Reduzca después la profundidad a 5 cm: la frecuencia alta vuelve a ser útil. Es la situación del ápex y de la ecocardiografía transesofágica."] });

  /* ==================== 6 · Transductor ==================== */
  const haz = (foco) => pt(foco ? "M20,70 C150,96 220,146 290,148 C360,150 430,120 540,84 L540,236 C430,200 360,172 290,172 C220,174 150,224 20,250 Z" : "M20,90 L240,100 L540,30 L540,290 L240,220 L20,230 Z", C.v, 4, "rgba(123,47,247,.16)");
  S.push({ id: "transductor", n: 6, bg: "l", t: 1.75, title: "Transductor, pulso y haz",
    html: head("Haz e imagen", "Del cristal piezoeléctrico <em>al haz dirigido</em>") + fila(196, 650, [
      [fig(560, 340, rc(60, 40, 440, 90, "#8D739A", 14) + tx(280, 94, "Amortiguador", "middle", "", "fill:#fff") + Array.from({ length: 16 }, (_, i) => rc(62 + i * 27.5, 138, 23, 56, C.v, 3)).join("") + rc(60, 202, 440, 26, "#00B368", 6) + pt("M60,250 Q280,300 500,250 M100,276 Q280,318 460,276", C.b, 4) + tx(280, 334, "Cristales · capa de acople · pulso")), "Transductor de arreglo en fase", "El cristal piezoeléctrico convierte voltaje en vibración y el eco en voltaje. El amortiguador acorta el pulso y la capa de acople mejora la transmisión. Suele tener 64 a 128 elementos en 2D."],
      [fig(560, 340, ln(20, 150, 540, 150, C.e, 3) + [30, 330].map((x) => pt(onda(x, x + 90, 150, 100, 30, pulso), C.v, 6)).join("") + ar(120, 260, 330, 260, C.m, 4, true) + tx(225, 300, "Escucha del eco") + tx(75, 30, "Pulso") + tx(375, 30, "Pulso") + ar(30, 330, 330, 330, C.b, 4, true) + tx(350, 334, "1 / PRF", "start")), "Pulso y escucha", "Cada pulso tiene 2 o 3 ciclos. El equipo emite cerca de 0,1 % del tiempo y escucha el resto. La frecuencia de repetición (PRF) depende de la profundidad."],
      [fig(560, 340, rc(0, 74, 18, 172, "#8D739A", 5) + haz(true) + ln(290, 60, 290, 262, C.m, 3, "8 8") + tx(290, 46, "Foco") + tx(30, 320, "Campo cercano", "start") + tx(540, 320, "Campo lejano", "end")), "Campo cercano y foco", "El campo cercano mide r² / λ. Aumenta con el tamaño del transductor y con la frecuencia. El retardo electrónico de los elementos orienta y enfoca el haz."],
    ]) + take("Coloque el foco <b>a la altura de la estructura que evalúa</b>: allí el haz es más estrecho.") + ref(`${F.ase}, sección I · ${F.fei}, cap. 2 · ${F.otto}, cap. 1`),
    notes: ["El mismo cristal emite y recibe. Al amortiguarlo, el pulso es corto y mejora la resolución axial.", "Con un transductor de 10 mm de diámetro, el campo cercano mide cerca de 32 mm a 2 MHz y 65 mm a 4 MHz.", "En los equipos actuales, el enfoque en recepción es dinámico y algunos sistemas reconstruyen el foco en toda la profundidad."] });

  /* ==================== 7 · Resolución ==================== */
  const pts = (L, c) => L.map(([x, y]) => ci(x, y, 9, c)).join("");
  S.push({ id: "resolucion", n: 7, bg: "d", t: 1.75, title: "Resolución espacial",
    html: head("Haz e imagen", "Resolución: distinguir <em>dos puntos cercanos</em>") + fila(196, 650, [
      [fig(400, 340, ln(200, 20, 200, 320, "rgba(255,255,255,.35)", 3, "6 10") + pt(onda(40, 130, 200, 60, 30, pulso, true), C.g, 6) + ci(200, 180, 12, C.k) + ci(200, 226, 12, C.k) + ar(260, 180, 260, 226, C.c, 4, true) + tx(280, 212, "λ × n / 2", "start"), true), "Axial", "A lo largo del haz. Equivale a la mitad de la longitud del pulso: cerca de 0,5 mm a 3 MHz. Mejora con la frecuencia. Es la mejor de las tres."],
      [fig(400, 340, pt("M150,20 C170,120 188,150 188,170 C188,200 140,280 110,330 L290,330 C260,280 212,200 212,170 C212,150 230,120 250,20 Z", C.v, 3, "rgba(150,60,255,.35)") + ci(178, 170, 10, C.k) + ci(222, 170, 10, C.k) + el(200, 292, 74, 9, C.k) + tx(384, 158, "Separados", "end") + tx(200, 268, "Fusionados"), true), "Lateral", "Perpendicular al haz. Depende del ancho del haz: es óptima en el foco y empeora con la profundidad y con la ganancia excesiva."],
      [fig(400, 340, pt("M80,60 L260,60 L330,20 L150,20 Z", "#B9AFC2", 3, "rgba(185,175,194,.5)") + pt("M80,60 L30,300 L290,300 L260,60 Z", C.v, 3, "rgba(150,60,255,.3)") + pt("M260,60 L290,300 L380,250 L330,20 Z", C.c, 3, "rgba(4,245,255,.25)") + ar(296, 312, 388, 262, C.c, 4, true) + tx(20, 330, "Grosor del corte", "start"), true), "Elevacional", "Grosor del plano de corte, de varios milímetros. Suma estructuras vecinas en una misma imagen y puede simular masas."],
      [fig(400, 340, Array.from({ length: 8 }, (_, i) => rc(30 + i * 43, 60, 43, 70, `rgb(${i * 36},${i * 36},${i * 36})`)).join("") + [0, 1].map((i) => rc(30 + i * 172, 190, 172, 70, i ? "#fff" : "#000", 0, 'stroke="#8D739A" stroke-width="2"')).join("") + tx(200, 44, "Rango dinámico amplio") + tx(200, 296, "Rango dinámico estrecho"), true), "De contraste", "Capacidad de diferenciar tonos de gris. Depende del rango dinámico, de la compresión y del ruido."],
    ]) + take("Mida en dirección <b>axial siempre que sea posible</b>: es la dimensión con menor error.") + ref(`${F.ase}, sección I · ${F.fei}, cap. 2 · ${F.otto}, cap. 1`),
    notes: ["La resolución axial depende de la longitud del pulso. La lateral, del ancho del haz. La elevacional, del grosor del corte.", "Por eso el tracto de salida se mide en paraesternal: sus bordes quedan perpendiculares al haz.", "Un punto brillante lejos del foco se ve como una línea horizontal."] });
  S.push({ id: "sim-cuadros", n: 7, bg: "l", t: 1.5, title: "Simulador: resolución temporal",
    html: head("Simulador 2", "Resolución temporal: <em>el sonido limita los cuadros</em>") + sim("fps", [110, 200, 1700, 650]) + take("Para ganar cuadros por segundo: <b>menor profundidad, sector más estrecho</b> y un solo foco.") + ref(`Cálculo propio: cuadros/s = c / (2 × profundidad × líneas). ${F.ase}, sección I · ${F.str}`),
    notes: ["El equipo debe esperar el eco más profundo antes de emitir otro pulso.", "» Reduzca la profundidad de 16 a 10 cm y luego las líneas a 64.", "La recepción en paralelo permite obtener varias líneas por cada pulso. El modo M mantiene una sola línea y llega a 1000 o 2000 muestras por segundo."] });

  /* ==================== 8 · Formación de imagen ==================== */
  const mm = (y, a, c, w) => { let d = ""; for (let i = 0; i <= 90; i++) d += (i ? "L" : "M") + (16 + i * 4.1) + "," + f1(y - a * Math.abs(Math.sin((i / 90) * Math.PI * 3)) ** 1.5) + " "; return pt(d, c, w); };
  S.push({ id: "modos", n: 8, bg: "l", t: 1.25, title: "De los ecos a la imagen",
    html: head("Haz e imagen", "Los modos son <em>formas de mostrar el mismo eco</em>") + fila(196, 400, [
      [fig(400, 200, rc(0, 0, 400, 200, "#14021A", 16) + ln(20, 170, 380, 170, "rgba(255,255,255,.4)", 3) + pt("M20,168 L70,168 L80,60 L90,168 L190,166 L200,30 L210,166 L300,168 L310,90 L320,168 L380,168", C.g, 5), true), "Modo A", "Amplitud frente a profundidad."],
      [fig(400, 200, rc(0, 0, 400, 200, "#14021A", 16) + mm(60, -26, "#fff", 9) + mm(160, 44, "#fff", 9) + mm(182, 14, "#8D739A", 5), true), "Modo M", "Una línea en el tiempo. La mejor resolución temporal."],
      [fig(400, 200, rc(0, 0, 400, 200, "#14021A", 16) + pt(sector(200, 4, 190, 40), C.v, 2, "rgba(150,60,255,.25)") + camaras(200, 34, 0.56), true), "2D", "Un barrido de líneas en un plano. De 40 a 90 cuadros/s."],
      [fig(400, 200, rc(0, 0, 400, 200, "#14021A", 16) + pt("M200,10 L70,150 L230,190 L340,130 Z", C.v, 3, "rgba(150,60,255,.35)") + pt("M200,10 L230,190 M70,150 L190,110 L340,130", C.c, 3) + camaras(205, 80, 0.32), true), "3D", "Un volumen adquirido con un arreglo matricial."],
    ]) + box("card", "c4", [110, 618, 1700, 230], `<div class="row2" style="gap:44px">${lista(["<b>Ganancia:</b> amplifica toda la señal recibida. En exceso engrosa bordes y añade ruido.", "<b>TGC:</b> ganancia por profundidad."])}${lista(["<b>Rango dinámico:</b> tonos de gris visibles. Si es estrecho, borra ecos débiles.", "<b>Potencia de salida:</b> energía emitida. Eleva el índice mecánico."], C.m)}</div>`) +
      take("Ajuste para que <b>la sangre se vea casi negra y el miocardio gris</b>, sin borrar ecos débiles.") + ref(`${F.fei}, cap. 2 · ${F.otto}, cap. 1 · ${F.ett}`),
    notes: ["Todos los modos parten del mismo dato: tiempo de regreso y amplitud del eco.", "La ganancia y el rango dinámico actúan en recepción. La potencia de salida es la única de estas opciones que cambia la exposición del paciente."] });

  /* ==================== 9 · Armónicos ==================== */
  S.push({ id: "armonicos", vb: [100, 190, 900, 400], n: 9, bg: "d", t: 1.5, title: "Imagen armónica",
    html: art(pt(onda(110, 860, 370, 120, 250), C.c, 8, "none", 'data-p="onda"') + tx(485, 226, "Se emite: 1,3 a 2 MHz") + ar(900, 370, 1010, 370, "#fff", 7) + pt(onda(1050, 1800, 370, 70, 125), C.g, 8, "none", 'data-p="onda2"') + tx(1425, 226, "Se recibe: el doble (2f)") + tx(955, 440, "Tejido", "middle", "s") + tx(1425, 530, "La onda se deforma al propagarse y genera frecuencias múltiples", "middle", "s")) +
      head("Haz e imagen", "Imagen armónica: <em>emitir f y recibir 2f</em>") +
      box("card", "c0", cols(3, 0, 580, 262), `<h3>Origen</h3><p>El tejido se propaga más rápido en compresión que en rarefacción. El armónico crece con la distancia y es máximo entre <b>4 y 8 cm</b>.</p>`) +
      box("card", "c1", cols(3, 1, 580, 262), `<h3>Ventaja</h3><p>Los ecos de la pared torácica y de los lóbulos laterales son débiles y casi no generan armónicos: <b>menos ruido y mejor borde endocárdico</b>.</p>`) +
      box("card", "c2", cols(3, 2, 580, 262), `<h3>Límite</h3><p>El pulso es más largo: <b>peor resolución axial</b>. Las válvulas y las paredes pueden verse más gruesas.</p>`) +
      take("Es el modo habitual en ecocardiografía transtorácica de adultos. <b>Confirme en fundamental un engrosamiento dudoso.</b>") + ref(`${F.ase2}, cap. 5 · ${F.fei}, cap. 2`),
    notes: ["Se emite una frecuencia baja, que penetra bien, y se escucha el doble de esa frecuencia.", "La amplitud del armónico es proporcional al cuadrado de la amplitud fundamental. Por eso los ecos débiles, como el ruido y los lóbulos laterales, casi desaparecen."] });
  S.push({ id: "armonicos-evidencia", n: 9, bg: "d", t: 1.25, title: "Evidencia de los armónicos",
    html: head("Evidencia", "¿Los armónicos <em>cambian las mediciones</em>?") +
      box("card", "c0", cols(3, 0, 200, 640), `<div class="big">+26 <small>%</small></div><h3 style="margin-top:14px">Índice de masa del VI</h3><p>30 pacientes. Armónico 147 g/m² frente a 118 g/m² en fundamental.</p><div class="bars" style="--c1:174px;--c3:70px"><div>Armónico<span class="bar"><i style="--w:100%;--k:${C.k}"></i></span><b>147</b></div><div>Fundamental<span class="bar"><i style="--w:80%;--k:${C.c}"></i></span><b>118</b></div></div><p style="margin-top:26px">Otro estudio también encontró paredes más gruesas con armónicos.</p><p class="src" style="margin-top:14px">McGavigan 2003 · Hirata 2002</p>`) +
      box("card", "c1", cols(3, 1, 200, 640), `<div class="big" style="color:${C.l};font-size:66px;line-height:92px;white-space:nowrap">Sin diferencia</div><h3 style="margin-top:14px">Mediciones 2D</h3><p>58 pacientes. No hubo diferencia sistemática entre ambos modos y mejoró la visualización del endocardio: índice de <b>1,83 frente a 1,70</b>.</p><p class="src" style="margin-top:26px">Graham 2001</p>`) +
      box("card", "c2", cols(3, 2, 200, 640), `<div class="big" style="color:${C.c}">24,5 <small>%</small></div><h3 style="margin-top:14px">Aumento del grado de esclerosis aórtica</h3><p>480 pacientes con ambos estudios. En una cuarta parte, el grado de esclerosis aórtica aumentó al menos un nivel con armónicos.</p><p class="src" style="margin-top:26px">Hawkins 2008</p>`) +
      take("Los resultados no son uniformes: <b>compare estudios seriados con la misma modalidad</b>.") + ref("McGavigan AD, et al. Eur J Echocardiogr 2003;4:178-81 · Hirata K, et al. J Am Soc Echocardiogr 2002;15:1038-44 · Graham RJ, et al. J Am Soc Echocardiogr 2001;14:1191-6 · Hawkins K, et al. Echocardiography 2008;25:119-23"),
    notes: ["La evidencia es antigua y con muestras pequeñas, pero la conclusión práctica se mantiene.", "En seguimiento de hipertrofia, no se deben comparar un estudio en fundamental y otro en armónicos."] });

  /* ==================== 10 · 3D ==================== */
  S.push({ id: "tresd", n: 10, bg: "l", t: 1.5, title: "Física de la ecocardiografía 3D",
    html: head("Haz e imagen", "3D: <em>volumen, detalle y velocidad</em> compiten entre sí") + fila(196, 430, [
      [fig(560, 220, Array.from({ length: 84 }, (_, i) => rc(40 + (i % 14) * 34, 16 + Math.floor(i / 14) * 32, 27, 25, (i * 7) % 5 ? C.v : "#B07CFF", 4)).join("")), "Arreglo matricial", "Cerca de 3000 elementos. Parte del haz se forma dentro del transductor."],
      [fig(560, 220, [0, 1, 2, 3].map((i) => pt(`M${280 - 190 + i * 95},180 L280,10 L${280 - 95 + i * 95},180 Z`, C.v, 3, ["#D9C2F7", "#CFE6FF", "#D7FF2E", "#FFD3E0"][i])).join("") + tx(280, 210, "4 latidos: 4 subvolúmenes")), "Un latido o varios", "Varios latidos mejoran la resolución, pero las arritmias o la respiración desalinean los subvolúmenes."],
      [fig(560, 220, [["Axial", 0.5, 34], ["Lateral", 2.5, 104], ["Elevacional", 3, 174]].map(([a, v, y]) => tx(150, y + 8, a, "end") + rc(170, y - 16, v * 92, 34, C.v, 17) + tx(184 + v * 92, y + 8, es(v, 1) + " mm", "start")).join("")), "Dispersión de un punto", "Valores aproximados. Elija la ventana que muestre la estructura en dirección axial."],
    ]) + box("card", "c3", [110, 648, 1700, 200], `<div class="row2" style="gap:44px">${lista(["<b>Ejemplo:</b> un volumen de 60° × 60° con una línea por grado requiere 3600 líneas.", "A 16 cm, con una línea por pulso, solo se obtienen <b>1,3 volúmenes/s</b>."])}${lista(["Los equipos lo resuelven con recepción en paralelo y volúmenes reducidos (<i>zoom</i>).", "Mida sobre planos reconstruidos, no sobre la imagen de superficie."], C.m)}</div>`) +
      take("Optimice primero la imagen 2D: <b>un 2D deficiente produce un 3D deficiente</b>.") + ref(`${F.ase}, sección I (ecocardiografía 3D)`),
    notes: ["En 3D siempre se negocia entre tamaño del volumen, densidad de líneas y volúmenes por segundo.", "La adquisición en varios latidos necesita ritmo regular y apnea."] });

  /* ==================== 11 · Caso 1 ==================== */
  const OP1 = ["Informar 4,3 m/s: la ventana apical es la de referencia", "Promediar ambas ventanas: 4,7 m/s", "Informar 5,0 m/s, la velocidad más alta con señal adecuada", "Corregir el ángulo en la vista apical"];
  const ops = (L, ok) => `<div class="ops">${L.map((x, i) => `<div class="${ok === undefined ? "it" : i === ok ? "ok" : "ko"}"><b>${"ABCD"[i]}</b><span>${x}</span></div>`).join("")}</div>`;
  const vent = (k) => fig(700, 210, rc(0, 0, 700, 210, "#14021A", 18) + [["Apical", 4.33, 20, C.c], ["Paraesternal derecha", 5, 360, C.g]].map(([a, v, x, c]) => ln(x, 50, x + 320, 50, "rgba(255,255,255,.6)", 2) + [0, 1].map((i) => pt(`M${x + 24 + i * 150},50 Q${x + 84 + i * 150},${50 + v * 48} ${x + 144 + i * 150},50 Z`, c, 3, c, 'fill-opacity=".35"')).join("") + tx(x + 160, 34, `${a}: ${es(v, 1)} m/s`)).join("") + (k || ""), true);
  S.push({ id: "caso1", n: 11, bg: "d", t: 1.25, title: "Caso 1: dos velocidades distintas",
    html: head("Caso 1", "Una estenosis aórtica, <em>dos velocidades</em>") +
      box("card vig", "c0", [110, 200, 830, 640], `<p>Paciente de <b>74 años</b> con disnea y soplo sistólico aórtico. Fracción de eyección de 60 %.</p>${`<div style="height:250px;display:flex">${vent()}</div>`}<p style="margin-top:20px">Doppler continuo apical: <b>4,3 m/s</b>, gradiente máximo 75 mmHg.<br>Paraesternal derecha: <b>5,0 m/s</b>, gradiente máximo 100 mmHg.</p>`) +
      box("card", "c1", [962, 200, 848, 640], `<h3 style="font-size:38px;margin-bottom:26px">¿Qué velocidad debe informarse?</h3>${ops(OP1)}`) + ref("Caso ilustrativo con datos simulados"),
    notes: ["» Pida al grupo que vote antes de avanzar.", "Las dos señales tienen buena calidad y se obtuvieron en el mismo estudio. ¿Por qué difieren?"] });

  /* ==================== 12 · Doppler ==================== */
  const gr = (x, y) => el(x, y, 20, 13, C.m) + el(x, y, 9, 5, "#FF8FB3");
  S.push({ id: "doppler", n: 12, bg: "l", t: 1.5, title: "Efecto Doppler",
    html: head("Doppler", "El desplazamiento de frecuencia <em>revela la velocidad</em>") +
      box("card fc", "c0", [110, 200, 1000, 400], fig(940, 340, rc(0, 0, 940, 340, "#EFE8F6", 16) + [[130, 24, C.b, "Se acerca", "frecuencia mayor", 1], [610, 54, C.m, "Se aleja", "frecuencia menor", -1]].map(([x, L, c, a, b, s]) => sonda(x + 90, 16, 90, "#8D739A") + pt(onda(46, 210, x + 90, 34, L, () => 1, true), c, 5) + gr(x + 90, 240) + ar(x + 150, s > 0 ? 270 : 210, x + 150, s > 0 ? 200 : 280, c, 6) + tL(x + 90, 294, a) + tx(x + 90, 324, b, "middle", "m")).join(""))) +
      box("card", "c1", [1132, 200, 678, 400], `<h3>Ecuación Doppler</h3><p style="margin:16px 0 20px"><span class="fx">f<small>D</small> = 2 · f<small>T</small> · v · cos θ / c</span></p>${lista(["f<small>T</small>: frecuencia transmitida", "v: velocidad de la sangre", "θ: ángulo entre el haz y el flujo", "c: 1540 m/s en el tejido"])}`) +
      [["El factor 2", "El glóbulo rojo recibe una frecuencia ya desplazada y la vuelve a desplazar al reflejarla."], ["Ejemplo", "Con 3 MHz y 1 m/s, el desplazamiento es cercano a 4 kHz: está en el rango audible."], ["Diferencia con la imagen", "La imagen 2D requiere un haz perpendicular. El Doppler, un haz <b>paralelo</b> al flujo."]].map(([a, b], i) => box("card", "d" + i, cols(3, i, 622, 226), `<h3>${a}</h3><p>${b}</p>`)).join("") +
      take("El equipo mide frecuencias y <b>calcula la velocidad suponiendo θ = 0°</b>.") + ref(`${F.fei}, cap. 2 · ${F.otto}, cap. 1`),
    notes: ["El equipo no mide velocidad: mide un cambio de frecuencia y lo convierte.", "Para esa conversión supone que el haz está alineado con el flujo. Si no lo está, la velocidad calculada es menor que la real."] });
  S.push({ id: "sim-angulo", n: 12, bg: "l", t: 1.5, title: "Simulador: ángulo Doppler",
    html: head("Simulador 3", "El ángulo <em>solo puede subestimar</em>") + sim("ang", [110, 200, 1700, 650]) + take("Error de velocidad: <b>6 % a 20°, 13 % a 30° y 50 % a 60°</b>.") + ref(`Cálculo propio con la ecuación Doppler. ${F.fei}, cap. 2 · ${F.otto}, cap. 1`),
    notes: ["» Con una velocidad real de 5 m/s, lleve el ángulo a 30 grados.", "La velocidad cae a 4,33 y el gradiente de 100 a 75 mmHg. Son los números del caso.", "Hasta 20 grados el error es aceptable. Después crece con rapidez."] });

  S.push({ id: "caso1-respuesta", n: 13, bg: "d", t: 1.25, title: "Caso 1: respuesta",
    html: head("Caso 1 · Respuesta", "La velocidad más alta es <em>la mejor alineada</em>") +
      box("card vig", "c0", [110, 200, 830, 640], `<div style="height:250px;display:flex">${vent()}</div><p style="margin-top:24px">La diferencia equivale a un ángulo cercano a <b>30°</b>: 5,0 × cos 30° = 4,3 m/s.</p><p>El gradiente pasó de 100 a 75 mmHg: <b>25 % menos</b>, sin que la estenosis cambiara.</p>`) +
      box("card", "c1", [962, 200, 848, 640], `<h3 style="font-size:38px;margin-bottom:26px">¿Qué velocidad debe informarse?</h3>${ops(OP1, 2)}`) +
      take("Explore <b>varias ventanas acústicas</b>, incluida la paraesternal derecha. No use corrección de ángulo.") + ref(`${F.ea} · ${F.fei}, cap. 2`),
    notes: ["La respuesta es la C. El ángulo solo puede reducir la velocidad, así que la señal más alta y bien definida es la más cercana a la real.", "La recomendación conjunta europea y americana pide interrogar varias ventanas y desaconseja la corrección de ángulo.", "La excepción es medir por error otro jet, como el de insuficiencia mitral. Hay que verificar la forma y la duración de la señal."] });

  /* ==================== 14 · PW, CW, HPRF ==================== */
  const esp = (y0, h, lleno, c) => [0, 1, 2].map((i) => { const x = 24 + i * 118, d = `M${x},${y0} Q${x + 48},${y0 + h * 1.9} ${x + 98},${y0}`; return lleno ? pt(d + " Z", c, 3, c, 'fill-opacity=".45"') : pt(d, c, 12, "none"); }).join("");
  const dop = (n) => { const vol = { pw: ci(100, 140, 0, "none") + ln(84, 132, 116, 132, C.l, 5) + ln(84, 152, 116, 152, C.l, 5), cw: "", hprf: [80, 132, 184].map((y) => ln(84, y - 7, 116, y - 7, C.l, 4) + ln(84, y + 7, 116, y + 7, C.l, 4)).join("") }[n]; return fig(560, 250, rc(0, 0, 560, 250, "#14021A", 16) + pt(sector(100, 14, 214, 20), C.v, 2, "rgba(150,60,255,.3)") + ln(100, 14, 100, 226, C.c, 4) + vol + `<g transform="translate(186 0)">${ln(12, 60, 366, 60, "rgba(255,255,255,.6)", 2)}${esp(60, { pw: 46, cw: 80, hprf: 66 }[n], n === "cw", n === "cw" ? C.k : C.g)}</g>`, true); };
  S.push({ id: "modalidades", n: 14, bg: "l", t: 1.5, title: "Doppler pulsado, continuo y de alta PRF",
    html: head("Doppler", "Localizar la muestra o <em>medir velocidades altas</em>") + fila(196, 650, [
      [dop("pw"), "Pulsado", "Un mismo grupo de cristales emite y espera. <b>Localiza</b> la muestra, pero tiene un límite de velocidad.<br><br><b>Uso:</b> tracto de salida del VI, llenado mitral, venas pulmonares y Doppler tisular."],
      [dop("cw"), "Continuo", "Un grupo de cristales emite y otro recibe sin pausa. <b>Sin límite práctico de velocidad</b>, pero suma todo el trayecto del haz.<br><br><b>Uso:</b> estenosis, insuficiencias y gradiente tricuspídeo."],
      [dop("hprf"), "Alta PRF", "Emite otro pulso antes de recibir el eco anterior. Aumenta el límite, a cambio de <b>varios volúmenes de muestra</b>.<br><br><b>Uso:</b> velocidades intermedias, como la obstrucción intraventricular."],
    ]) + take("Pulsado: «dónde». Continuo: «cuánto». <b>Se complementan en el mismo estudio.</b>") + ref(`${F.fei}, cap. 2 · ${F.otto}, cap. 1 · ${F.ett}`),
    notes: ["El trazo del pulsado es una línea delgada porque las células de la muestra se mueven a velocidades parecidas.", "El del continuo es lleno porque incluye todas las velocidades a lo largo del haz.", "Si el continuo muestra una velocidad alta y no se sabe su origen, el pulsado se desplaza paso a paso para localizarlo."] });

  /* ==================== 15 · Nyquist ==================== */
  S.push({ id: "sim-nyquist", n: 15, bg: "l", t: 2, title: "Simulador: límite de Nyquist y aliasing",
    html: head("Simulador 4", "Límite de Nyquist: <em>la mitad de la PRF</em>") + sim("nyq", [110, 200, 1700, 650]) + take("Ante aliasing: <b>línea de base, escala, menor profundidad, menor frecuencia, Doppler continuo</b>.") + ref(`Cálculo propio: v máx. = c² / (8 × f × profundidad). ${F.fei}, cap. 2 · ${F.otto}, cap. 1`),
    notes: ["Para medir una frecuencia hacen falta al menos dos muestras por ciclo. Por eso el límite es la mitad de la PRF.", "» Suba la velocidad a 2,5 m/s: la punta de la señal reaparece en el lado opuesto.", "» Aumente la profundidad: el límite baja, porque el equipo debe esperar más entre pulsos.", "Al desplazar la línea de base se usa todo el rango en una sola dirección y el límite efectivo se duplica."] });

  /* ==================== 16 · Color ==================== */
  const jet = (r, m) => fig(400, 230, rc(0, 0, 400, 230, "#14021A", 16) + pt("M110,24 C60,80 60,180 110,214 L290,214 C340,180 340,80 290,24 Z", "#8D739A", 6, "#2B0533") + ln(110, 24, 185, 30, "#C9B6D8", 8) + ln(290, 24, 215, 30, "#C9B6D8", 8) + pt(`M192,30 C${200 - r},${40 + r} ${200 - r},${60 + r * 1.55} 200,${60 + r * 1.6} C${200 + r},${60 + r * 1.55} ${200 + r},${40 + r} 208,30 Z`, "none", 0, "url(#jt" + m + ")") + `<defs><linearGradient id="jt${m}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D7FF2E"/><stop offset=".35" stop-color="#04F5FF"/><stop offset="1" stop-color="#1D4DFF"/></linearGradient></defs>`, true);
  S.push({ id: "color", n: 16, bg: "d", t: 1.75, title: "Doppler color",
    html: head("Doppler", "El color muestra <em>velocidad media, no volumen</em>") + fila(196, 420, [
      [jet(74, "a"), "Nyquist bajo (35 cm/s)", "El jet parece mayor porque se colorean velocidades bajas."],
      [jet(50, "b"), "Nyquist de 50 a 70 cm/s", "Escala recomendada para evaluar insuficiencias valvulares."],
      [jet(30, "c"), "Ganancia insuficiente", "El mismo jet parece menor. Suba la ganancia hasta que aparezca ruido y redúzcala apenas."],
    ]) + box("card", "c3", [110, 638, 1700, 212], `<div class="row2" style="gap:44px">${lista(["Es Doppler pulsado en múltiples muestras: <b>siempre puede tener aliasing</b>.", "Azul se aleja y rojo se acerca. El mosaico indica varianza o aliasing."])}${lista(["El tamaño del jet depende del <b>momento</b> (flujo × velocidad) y de la carga.", "Los jets excéntricos que siguen la pared se ven más pequeños."], C.k)}</div>`) +
      take("Reduzca el sector de color y la profundidad: <b>más cuadros por segundo y mejor escala</b>.") + ref(`${F.reg} · ${F.fei}, cap. 2 · ${F.otto}, cap. 1`),
    notes: ["Las tres imágenes representan el mismo jet con distintos ajustes.", "Por eso la gravedad de una insuficiencia no se decide por el área del jet. Se integran vena contracta, PISA, Doppler continuo y repercusión en las cavidades.", "Al comparar estudios, verifique que la escala de color sea la misma."] });

  /* ==================== 17 · Presión y flujo ==================== */
  S.push({ id: "presion-flujo", n: 17, bg: "l", t: 1.75, title: "De la velocidad a la presión y al flujo",
    html: head("Doppler", "Tres ecuaciones convierten <em>velocidad en hemodinamia</em>") + fila(196, 650, [
      [fig(560, 260, rc(0, 0, 560, 260, "#EFE8F6", 16) + pt("M0,50 L190,50 C240,50 240,104 280,104 C320,104 320,50 370,50 L560,50 L560,210 L370,210 C320,210 320,156 280,156 C240,156 240,210 190,210 L0,210 Z", C.m, 5, "#FFD3E0") + ar(40, 130, 180, 130, C.m, 6) + ar(230, 130, 420, 130, C.m, 10) + tL(110, 104, "v₁") + tL(450, 138, "v₂") + tL(110, 246, "P₁") + tL(450, 246, "P₂")), "Bernoulli simplificada", `<span class="fx">ΔP = 4 · v²</span><br>Un jet de 5 m/s equivale a 100 mmHg. Si la velocidad proximal supera 1,5 m/s, use 4 (v₂² − v₁²).`],
      [fig(560, 260, rc(0, 0, 560, 260, "#EFE8F6", 16) + pt("M0,40 L260,40 L330,96 L560,96 L560,164 L330,164 L260,220 L0,220 Z", C.b, 5, "#CFE6FF") + ln(140, 40, 140, 220, C.b, 4, "9 9") + ln(440, 96, 440, 164, C.b, 4, "9 9") + tL(140, 246, "A₁ × ITV₁") + tL(440, 206, "A₂ × ITV₂") + ar(40, 130, 110, 130, C.b, 6) + ar(350, 130, 420, 130, C.b, 10)), "Continuidad", `<span class="fx">A₂ = A₁ · ITV₁ / ITV₂</span><br>El flujo que entra es igual al que sale. El diámetro se eleva al cuadrado: su error domina el resultado.`],
      [fig(560, 260, rc(0, 0, 560, 260, "#EFE8F6", 16) + pt("M130,150 A150,150 0 0 1 430,150 Z", "none", 0, "#CFE6FF") + pt("M180,150 A100,100 0 0 1 380,150 Z", "none", 0, "#7DB8F0") + pt("M225,150 A55,55 0 0 1 335,150 Z", "none", 0, "#FFC46B") + ln(0, 150, 262, 150, C.p, 9) + ln(298, 150, 560, 150, C.p, 9) + pt("M268,154 C240,200 220,230 200,256 L360,256 C340,230 320,200 292,154 Z", "none", 0, "#FFD3E0") + ar(280, 150, 280, 52, C.m, 5, true) + tL(292, 86, "r", "start")), "PISA", `<span class="fx">Flujo = 2π · r² · V<small>aliasing</small></span><br>Supone una semiesfera. Desplace la línea de base hacia 30 a 40 cm/s en insuficiencia mitral.`],
    ]) + take("Un error de 10 % en el diámetro del tracto de salida <b>produce cerca de 20 % de error en el área</b>.") + ref(`${F.ea} · ${F.reg} · ${F.fei}, cap. 2 · ${F.otto}, cap. 1`),
    notes: ["Bernoulli simplificada ignora la aceleración, la fricción y la velocidad proximal. Deja de ser válida en estenosis largas o en serie.", "La continuidad supone que el tracto de salida es circular, aunque suele ser elíptico.", "PISA supone una convergencia semiesférica. En orificios alargados subestima el flujo."] });

  /* ==================== 18 · TDI y strain ==================== */
  const tdi = () => { let d = "M20,120 "; [0, 1].forEach((i) => { const x = 30 + i * 260; d += `L${x},120 Q${x + 34},30 ${x + 68},120 L${x + 90},120 Q${x + 114},230 ${x + 138},122 L${x + 158},120 Q${x + 180},205 ${x + 202},120 `; }); return d; };
  S.push({ id: "tisular", n: 18, bg: "d", t: 1.5, title: "Doppler tisular y speckle tracking",
    html: head("Doppler", "El miocardio también <em>tiene velocidad y deformación</em>") +
      box("card fc", "c0", cols(2, 0, 196, 650), fig(820, 270, rc(0, 0, 820, 270, "#0D0111", 16) + ln(20, 135, 800, 135, "rgba(255,255,255,.4)", 2) + `<g transform="translate(20 14) scale(1.4 1)">${pt(tdi(), C.g, 10)}</g>` + tx(110, 74, "s′") + tx(222, 228, "e′") + tx(314, 214, "a′"), true) + `<h3>Doppler tisular</h3>${lista(["El filtro se invierte: conserva señales de <b>baja velocidad y alta amplitud</b>.", "Límite de Nyquist entre 15 y 20 cm/s.", "Depende del ángulo: hasta 15°, el error es de 4 % o menos.", "Un segmento sin contracción puede moverse por tracción del vecino."])}`) +
      box("card fc", "c1", cols(2, 1, 196, 650), fig(820, 270, rc(0, 0, 820, 270, "#0D0111", 16) + [[40, 330], [450, 300]].map(([x, w], j) => rc(x, 60 + j * -8, w, 120 + j * 16, "rgba(150,60,255,.3)", 20) + Array.from({ length: 40 }, (_, i) => ci(f1(x + 20 + ((i * 0.618) % 1) * (w - 40)), f1(74 + j * -8 + ((i + 0.5) / 40) * (92 + j * 16)), 5 + (i % 3), ["#fff", "#C9B6D8", C.g][i % 3])).join("")).join("") + ar(382, 120, 440, 120, C.c, 6) + tx(205, 226, "Diástole") + tx(600, 226, "Sístole") + tx(410, 256, "El patrón de moteado se sigue cuadro a cuadro", "middle", "m"), true) + `<h3>Speckle tracking</h3>${lista(["Sigue el moteado natural en la imagen 2D o 3D. <b>No depende del ángulo Doppler</b>.", "Requiere entre 40 y 80 cuadros/s y buena definición del endocardio.", "Con pocos cuadros se pierde el patrón. Con demasiados se reduce la densidad de líneas.", "Compare siempre con el mismo equipo y programa."], C.k)}`) +
      take("El Doppler tisular mide <b>velocidad</b>. El speckle tracking mide <b>deformación</b>.") + ref(`${F.ase}, sección I · ${F.str} · ${F.dia}`),
    notes: ["La sangre es rápida y débil. El tejido es lento e intenso. El filtro decide cuál de los dos se ve.", "La velocidad e prima se mide con Doppler pulsado en el anillo mitral, con el haz alineado con el movimiento longitudinal.", "El speckle tracking es menos dependiente del ángulo, pero sigue dependiendo de la calidad de la imagen."] });

  /* ==================== 19 · Caso 2 ==================== */
  const oreja = (extra = "") => fig(780, 400, rc(0, 0, 780, 400, "#0D0111", 18) + sonda(390, 4, 90) + pt(sector(390, 24, 366, 46), C.v, 2, "rgba(150,60,255,.14)") +
    pt("M190,120 C240,96 330,92 392,150 C420,176 430,184 424,214 C470,236 480,300 424,348 C360,380 268,330 250,262 C238,212 170,190 190,120 Z", "#C9B6D8", 12, "#14021A") + pt("M392,150 C424,166 440,182 424,214", "#fff", 22) + pt("M560,130 C520,120 470,150 440,180", "#C9B6D8", 10) +
    el(372, 338, 34, 13, "#C9B6D8", 'opacity=".8" transform="rotate(-24 372 338)"') + ar(596, 24, 596, 182, C.c, 4, true) + tx(606, 110, "2,5 cm", "start") + ar(690, 24, 690, 338, C.l, 4, true) + tx(700, 300, "5,0 cm", "start") + tx(24, 388, "Esquema transesofágico", "start", "m") + extra, true);
  const OP2 = ["Trombo: contraindica la cardioversión", "Reverberación de la cresta entre la orejuela y la vena pulmonar", "Artefacto por grosor de corte", "Músculo pectíneo"];
  const PRG2 = `<h3 style="font-size:38px;margin-bottom:26px">¿Cuál es la explicación más probable?</h3>`;
  S.push({ id: "caso2", n: 19, bg: "d", t: 1.25, title: "Caso 2: imagen en la orejuela izquierda",
    html: head("Caso 2", "Una imagen ecogénica <em>en la orejuela izquierda</em>") +
      box("card fc", "c0", [110, 200, 830, 640], oreja() + `<p style="margin-top:18px;font-size:27px"><b>68 años, fibrilación auricular.</b> Ecocardiograma transesofágico antes de cardioversión. La cresta muscular está a 2,5 cm del transductor y la imagen, a 5,0 cm. Ambas se mueven a la par.</p>`) +
      box("card", "c1", [962, 200, 848, 640], PRG2 + ops(OP2)) + ref("Caso ilustrativo con datos simulados"),
    notes: ["» Pida al grupo que vote y que justifique con los datos de profundidad y movimiento.", "La respuesta se discute después de revisar los mecanismos de los artefactos."] });

  /* ==================== 20 · Supuestos ==================== */
  S.push({ id: "supuestos", n: 20, bg: "l", t: 1.5, title: "Supuestos del equipo y clasificación",
    html: head("Artefactos", "Hay artefacto cuando <em>se incumple un supuesto</em> del equipo") +
      `<table class="tb cmp" data-m="c0" style="${at(110, 196)}"><thead><tr><th style="width:640px">El equipo supone que…</th><th style="width:500px">Si no se cumple</th><th>Grupo (ASE 2026)</th></tr></thead><tbody>` +
      [["Cada pulso produce un solo reflejo", "Reverberación, imagen en espejo", "Axial", C.v], ["La atenuación es uniforme", "Sombra acústica, refuerzo posterior", "Axial", C.v], ["La velocidad siempre es 1540 m/s", "Desplazamiento en profundidad", "Axial", C.v], ["El sonido viaja en línea recta", "Refracción: imagen doble o desplazada", "Lateral", C.b], ["Todo eco proviene del centro del haz", "Lóbulos laterales, ancho de haz, grosor de corte", "Lateral", C.b], ["El Doppler está bien ajustado y alineado", "Aliasing, ganancia excesiva, ensanchamiento espectral", "Fenómeno similar", C.m]]
        .map(([a, b, c, k]) => `<tr class="it" style="--k:${k}"><td style="font-weight:600">${a}</td><td class="w" data-t="Si no se cumple">${b}</td><td><span class="badge" style="--k:${k}">${c}</span></td></tr>`).join("") + `</tbody></table>` +
      take("La guía ASE 2026 separa los artefactos verdaderos de los <b>fenómenos similares, que dependen del ajuste o del ángulo</b>.") + ref(`${F.art} · ${F.quien} · ${F.ase}, sección I`),
    notes: ["Un artefacto no es un error al azar. Es la consecuencia previsible de un supuesto que no se cumplió.", "La guía también clasifica los artefactos de Doppler espectral, color, 3D, contraste y dispositivos.", "Si se identifica el supuesto, se puede anticipar dónde aparecerá la imagen falsa y qué maniobra la elimina."] });

  /* ==================== 21 · Axiales ==================== */
  const mini = (inner) => fig(320, 340, rc(0, 0, 320, 340, "#0D0111", 16) + pt(sector(160, 20, 306, 28), "rgba(150,60,255,.7)", 2, "rgba(150,60,255,.16)") + sonda(160, 2, 56) + inner, true);
  const cinco = (L) => L.map(([s, a, b], i) => box("card fc", "c" + i, cols(L.length, i, 196, 650, 18), `${s}<h3 style="font-size:28px">${a}</h3><p style="font-size:23px">${b}</p>`)).join("");
  const FAL = 'opacity=".55" stroke-dasharray="10 9"';
  S.push({ id: "axiales", n: 21, bg: "d", t: 2, title: "Artefactos axiales",
    html: head("Artefactos", "Axiales: la imagen falsa aparece <em>en la misma línea del haz</em>") + cinco([
      [mini(ln(120, 110, 200, 110, "#fff", 9) + pt("M116,200 L204,200", C.k, 8, "none", FAL) + pt("M112,290 L208,290", C.k, 6, "none", 'opacity=".4" stroke-dasharray="10 9"') + ar(226, 22, 226, 110, C.c, 3, true) + ar(226, 112, 226, 200, C.c, 3, true) + tx(238, 74, "d", "start") + tx(238, 164, "d", "start")), "Reverberación", "El sonido rebota entre dos reflectores. La copia aparece a un múltiplo exacto de la distancia. La cola de cometa es su forma corta."],
      [mini(pt("M70,214 Q160,186 250,214", "#fff", 9) + ci(160, 138, 26, C.g) + ci(160, 264, 26, "none", `stroke="${C.k}" stroke-width="6" ${FAL}`) + tx(200, 146, "Real", "start") + tx(196, 306, "Copia", "start")), "Imagen en espejo", "Un reflector intenso, como el pericardio o la pleura, duplica la estructura al otro lado. La copia se mueve en sentido opuesto."],
      [mini(el(160, 140, 34, 14, "#fff") + pt("M130,148 L190,148 L216,320 Q160,328 104,320 Z", "none", 0, "#000") + tx(160, 250, "Sin señal")), "Sombra acústica", "Calcio, prótesis o hueso bloquean el haz. Puede ocultar vegetaciones, fugas o trombos. Se requiere otra ventana."],
      [mini(ci(160, 120, 42, "#000", 'stroke="#C9B6D8" stroke-width="4"') + pt("M124,164 L196,164 L218,318 Q160,326 102,318 Z", "none", 0, "rgba(255,255,255,.6)")), "Refuerzo posterior", "El líquido atenúa menos que el tejido. Lo situado detrás se ve más brillante y puede parecer fibrosis o calcio."],
      [mini(rc(110, 100, 100, 60, "rgba(255,196,107,.6)", 10) + ln(70, 220, 110, 220, "#fff", 8) + ln(210, 220, 250, 220, "#fff", 8) + ln(112, 256, 208, 256, C.k, 8, "10 9") + ar(160, 218, 160, 246, C.c, 3) + tx(160, 138, "c lenta", "middle", "", "fill:#1F0423")), "Error de velocidad", "Si el sonido viaja más lento, el eco tarda más y la estructura se dibuja más profunda. Ocurre con el septum interauricular lipomatoso."],
    ]) + take("Clave: mida la distancia. <b>El doble exacto de profundidad sugiere reverberación.</b>") + ref(`${F.art} · ${F.quien}`),
    notes: ["En la reverberación, la copia se mueve en la misma dirección que el original. En el espejo, en dirección opuesta.", "La sombra también tiene valor diagnóstico: confirma la presencia de calcio.", "Las líneas B pulmonares son un ejemplo útil de artefacto de reverberación."] });

  /* ==================== 22 · Laterales ==================== */
  S.push({ id: "laterales", n: 22, bg: "d", t: 1.5, title: "Artefactos laterales",
    html: head("Artefactos", "Laterales: la imagen falsa aparece <em>a un lado</em> de la real") + fila(196, 650, [
      [mini(pt("M96,120 Q160,86 224,120 Q160,150 96,120 Z", "#FFC46B", 3, "rgba(255,196,107,.5)") + ln(160, 24, 150, 116, C.c, 4) + ln(150, 116, 118, 236, C.c, 4) + ci(118, 246, 16, C.g) + ci(196, 246, 16, "none", `stroke="${C.k}" stroke-width="5" ${FAL}`) + tx(118, 296, "Real") + tx(204, 296, "Copia")), "Refracción", "Grasa o músculo desvían el haz como una lente. Produce una imagen doble, por ejemplo de la válvula aórtica en eje corto."],
      [mini(pt("M150,24 L110,300 L210,300 L170,24 Z", C.c, 2, "rgba(4,245,255,.2)") + ci(160, 230, 9, C.g) + el(160, 278, 62, 7, C.k, 'opacity=".8"') + tx(180, 236, "Punto", "start")), "Ancho de haz", "Un punto brillante lejos del foco se extiende como una línea. Se corrige al ajustar el foco y la ganancia."],
      [mini(pt("M120,60 L200,60 L230,290 L90,290 Z", C.v, 3, "rgba(150,60,255,.35)") + pt("M200,60 L250,40 L290,260 L230,290 Z", C.v, 3, "rgba(150,60,255,.6)") + ci(262, 200, 15, C.g) + ci(180, 218, 15, "none", `stroke="${C.k}" stroke-width="5" ${FAL}`) + ar(246, 204, 200, 216, C.k, 3)), "Grosor de corte", "Una estructura vecina al plano se proyecta dentro de una cavidad y simula masa, trombo o sedimento."],
      [mini(ln(160, 24, 160, 300, C.c, 6) + ln(160, 24, 74, 230, C.c, 3, "8 8") + ln(160, 24, 246, 230, C.c, 3, "8 8") + ci(74, 238, 15, "#fff") + pt(arco(160, 20, 235, 24), C.k, 6, "none", FAL) + tx(74, 282, "Reflector")), "Lóbulos laterales", "Haces secundarios encuentran un reflector intenso, como un catéter. La imagen es un arco a la misma profundidad."],
    ]) + take("Clave: cambie de plano. <b>El artefacto lateral cruza bordes anatómicos o desaparece.</b>") + ref(`${F.art} · ${F.quien} · ${F.ase}, sección I`),
    notes: ["Todos comparten un principio: el equipo coloca el eco en la línea central del haz, aunque provenga de otro sitio.", "Los armónicos reducen de manera importante los lóbulos laterales."] });

  /* ==================== 23 · Doppler, 3D, interferencia ==================== */
  const onv = (n, c, f) => [0, 1].map((i) => pt(`M${30 + i * 140},${f ? 170 : 170} Q${90 + i * 140},${170 + n} ${150 + i * 140},170 Z`, c, 3, c, 'fill-opacity=".45"')).join("");
  const neg = (s) => fig(320, 340, rc(0, 0, 320, 340, "#0D0111", 16) + s, true), base = ln(16, 170, 304, 170, "rgba(255,255,255,.7)", 2);
  S.push({ id: "artefactos-doppler", n: 23, bg: "d", t: 1.75, title: "Artefactos de Doppler, 3D y dispositivos",
    html: head("Artefactos", "Doppler, 3D y <em>fuentes externas</em>") + cinco([
      [neg(base + onv(-190, C.g) + onv(170, C.k) + tx(160, 40, "Señal real") + tx(160, 316, "Copia")), "Espejo espectral", "Ganancia excesiva o ángulo cercano a 90°. Aparece una copia más débil al otro lado de la línea de base."],
      [neg(base + pt("M30,170 Q90,-70 150,170 M170,170 Q230,-70 290,170", C.k, 5, "none", FAL) + onv(-120, C.g) + tx(160, 30, "Copia: 2 × v") + tx(160, 214, "Señal real")), "Doble envolvente", "Copia tenue con el doble de velocidad, en mitral calcificada o protésica. Mida el contorno interno, más denso."],
      [neg(ln(30, 180, 290, 180, "#fff", 9) + [[0, "#1D4DFF"], [1, "#E90052"]].map(([i, c]) => pt(`M150,${i ? 190 : 170} q-40,${i ? 50 : -50} 0,${i ? 100 : -100} q50,${i ? -50 : 50} 20,${i ? -100 : 100} Z`, "none", 0, c, i ? 'opacity=".55"' : "")).join("") + tx(218, 110, "Flujo", "start") + tx(218, 256, "Copia", "start")), "Espejo y fantasma en color", "El espejo duplica el flujo tras un reflector. El color fantasma dura 1 o 2 cuadros, cruza bordes y se reduce con el filtro de pared."],
      [neg([0, 1, 2, 3].map((i) => pt(`M${30 + i * 65},${60 + (i % 2) * 22} h65 v190 h-65 Z`, C.c, 3, i % 2 ? "rgba(150,60,255,.6)" : "rgba(150,60,255,.35)")).join("") + tx(160, 312, "Subvolúmenes")), "Artefactos 3D", "Desalineación entre latidos, pérdida de señal que simula orificios y engrosamiento de bordes metálicos (<i>blooming</i>)."],
      [neg(Array.from({ length: 11 }, (_, i) => ln(40 + i * 24, 30, 40 + i * 24, 310, i % 3 ? "rgba(215,255,46,.35)" : C.l, i % 3 ? 3 : 8)).join("")), "Interferencia", "Electrobisturí, bombas de asistencia y otros equipos producen patrones geométricos que no siguen la anatomía."],
    ]) + take("Un flujo real <b>tiene correlato en Doppler espectral</b> y un origen anatómico posible.") + ref(`${F.art} · ${F.quien}`),
    notes: ["Antes de medir una velocidad, verifique que el contorno sea el modal. Si se mide la envolvente externa, el gradiente se sobreestima.", "En 3D, un orificio que no tiene flujo color suele ser una pérdida de señal."] });

  /* ==================== 24 · Algoritmo ==================== */
  S.push({ id: "algoritmo", n: 24, bg: "l", t: 1.5, title: "¿Estructura real o artefacto?",
    html: head("Artefactos", "Cinco pasos para decidir si <em>es real o artefacto</em>") +
      box("pasos", "c0", [110, 200, 1700], [["Anatomía", "¿Respeta los bordes? Un artefacto puede atravesar paredes sin deformarse."], ["Distancia y movimiento", "¿Está al doble de distancia de un reflector? ¿Se mueve igual que él o en espejo?"], ["Otros planos", "Cambie ventana, ángulo y profundidad. Lo real persiste en varios planos."], ["Ajustes", "Modifique ganancia, foco, frecuencia y armónicos. Estreche el sector de color."], ["Correlato", "Busque el flujo alrededor con color, Doppler espectral o contraste."]]
        .map(([a, b], i) => `<div class="card it" style="height:380px;border-top:10px solid ${[C.v, C.b, C.m, "#E90052", "#0B7A4B"][i]}"><span class="num">${i + 1}</span><h3>${a}</h3><p>${b}</p></div>`).join("")) +
      box("card", "c1", [110, 604, 839, 240], `<h3>A favor de artefacto</h3>${lista(["Bordes difusos que cruzan la anatomía", "Movimiento idéntico al de un reflector vecino", "Desaparece en otro plano"], C.m)}`) +
      box("card", "c2", [971, 604, 839, 240], `<h3>A favor de estructura real</h3>${lista(["Visible en dos o más planos independientes", "Movimiento propio y punto de inserción", "Modifica el flujo que la rodea"], "#0B7A4B")}`) +
      take("Si persiste la duda y cambia la conducta: <b>transesofágico, 3D, contraste, tomografía o resonancia</b>.") + ref(`${F.art} · ${F.quien}`),
    notes: ["Este es el método que debe quedar. No hace falta memorizar todos los nombres.", "Primero se piensa en la física, luego se maniobra y al final se escala a otra modalidad si la decisión clínica depende de ello."] });

  /* ==================== 25 · Caso 2 respuesta ==================== */
  S.push({ id: "caso2-respuesta", n: 25, bg: "d", t: 1.25, title: "Caso 2: respuesta",
    html: head("Caso 2 · Respuesta", "El doble de la distancia: <em>reverberación</em>") +
      box("card fc", "c0", [110, 200, 830, 640], oreja(pt("M414,196 L380,326", C.k, 5, "none", 'stroke-dasharray="10 10"') + tx(470, 366, "Copia", "start")) + `<p style="margin-top:18px;font-size:27px">La cresta está a 2,5 cm y la imagen a 5,0 cm: <b>exactamente el doble</b>. Se mueven a la par y la imagen no tiene inserción propia.</p>`) +
      box("card", "c1", [962, 200, 848, 640], PRG2 + ops(OP2, 1)) +
      take("Confirme en otros planos, con color y con la velocidad de vaciamiento. <b>Si persiste la duda, use contraste.</b>") + ref(`${F.art} · ${F.quien}`),
    notes: ["La respuesta es la B. El sonido rebota entre la cresta y el transductor y dibuja una copia al doble de distancia.", "Un trombo tendría textura propia, inserción y persistiría en varios planos. Con frecuencia se acompaña de contraste espontáneo y de velocidad de vaciamiento baja.", "El diagnóstico de artefacto exige demostrarlo. Si la duda persiste, no se debe asumir que la orejuela está libre."] });
  S.push({ id: "trampas", n: 25, bg: "d", t: 1.5, title: "Artefactos con consecuencia clínica",
    html: head("Artefactos", "Seis errores que <em>pueden cambiar la conducta</em>") +
      [["Falsa disección aórtica", "Reverberación, lóbulo lateral o cola de cometa.", "El colgajo real tiene movimiento propio, respeta la pared y divide el flujo."], ["Falso trombo en la orejuela", "Reverberación de la cresta.", "El color llena la orejuela alrededor de la imagen."], ["Falsa insuficiencia protésica", "Espejo del flujo del tracto de salida en la aurícula.", "No hay convergencia proximal ni señal en Doppler espectral."], ["Fuga o vegetación oculta", "Sombra de una prótesis o de calcio.", "Cambie de ventana o use ecocardiografía transesofágica."], ["Falso trombo apical", "Ruido de campo cercano.", "Una masa apical real suele asociarse a hipocinesia. Use contraste."], ["Falsa comunicación interauricular", "Pérdida de señal con el haz paralelo al septum.", "Use vista subcostal, color y solución salina agitada."]]
        .map(([a, b, c], i) => box("card", "c" + i, [110 + (i % 3) * 574, 200 + Math.floor(i / 3) * 328, 552, 306], `<h3>${a}</h3><p style="margin-top:10px"><b>Mecanismo:</b> ${b}</p><p style="margin-top:10px"><b>Clave:</b> ${c}</p>`)).join("") +
      take("Si la decisión depende del hallazgo, confirme con <b>otra vista u otra modalidad</b>.") + ref(`${F.art}, tabla 2 · ${F.quien}`),
    notes: ["La guía resume en su tabla 2 los escenarios con posibles consecuencias graves.", "La reverberación en la aorta ascendente se describe en 44 a 55 % de los estudios transesofágicos. En las series citadas por Quien y Saric, la especificidad para disección llegó a ser tan baja como 68 %.", "La falsa insuficiencia protésica aparece a la misma distancia de la prótesis que el tracto de salida, al otro lado del espejo."] });
  S.push({ id: "utiles", n: 25, bg: "l", t: 1, title: "Artefactos útiles para el diagnóstico",
    html: head("Artefactos", "Algunos artefactos <em>ayudan al diagnóstico</em>") +
      `<table class="tb cmp" data-m="c0" style="${at(110, 196)}"><thead><tr><th style="width:420px">Hallazgo</th><th style="width:520px">Mecanismo</th><th>Utilidad</th></tr></thead><tbody>` +
      [["Líneas A pulmonares", "Reverberación de la pleura", "Se ven en pulmón normal, neumotórax y enfermedad pulmonar obstructiva", C.v], ["Líneas B pulmonares", "Reverberación continua (<i>ring-down</i>)", "Se asocian a presión capilar elevada o función del VI reducida", C.v], ["PISA", "Aliasing provocado del color", "Cuantifica el flujo que pasa por un orificio", C.m], ["Dispersión lateral del color (<i>splay</i>)", "Lóbulos laterales", "Indicio indirecto de insuficiencia mitral significativa", C.m], ["Rayas de tigre", "Estructura que oscila en el haz", "Obliga a buscar una valva o masa móvil", C.b], ["Clics protésicos", "Apertura y cierre de la prótesis mecánica", "Su ausencia sugiere disfunción", "#0B7A4B"]]
        .map(([a, b, c, k]) => `<tr class="it" style="--k:${k}"><td>${a}</td><td class="w" data-t="Mecanismo">${b}</td><td>${c}</td></tr>`).join("") + `</tbody></table>` +
      take("Reconocer el mecanismo permite <b>descartar el artefacto o aprovecharlo</b>.") + ref(`${F.art}, tabla 3`),
    notes: ["No todo artefacto es un problema. La guía dedica una sección a los que aportan información.", "Los clics protésicos no son un artefacto verdadero, sino un hallazgo real que conviene reconocer."] });

  /* ==================== 26 · Contraste ==================== */
  const burb = (n) => fig(400, 200, rc(0, 0, 400, 200, "#0D0111", 16) + ({ a: [100, 200, 300].map((x, i) => ci(x, 100, 30, "rgba(4,245,255,.3)", `stroke="${C.c}" stroke-width="5"`)).join(""), b: ci(80, 100, 22, "rgba(0,255,133,.3)", `stroke="${C.g}" stroke-width="5"`) + ci(200, 100, 46, "rgba(0,255,133,.3)", `stroke="${C.g}" stroke-width="5"`) + ci(320, 100, 22, "rgba(0,255,133,.3)", `stroke="${C.g}" stroke-width="5"`) + ar(112, 100, 146, 100, "#fff", 4) + ar(254, 100, 290, 100, "#fff", 4), c: Array.from({ length: 16 }, (_, i) => { const a = i * 22.5, p = pol(200, 100, 34, a), q = pol(200, 100, 58 + (i % 2) * 26, a); return ln(p[0], p[1], q[0], q[1], C.k, 6); }).join("") }[n]), true);
  S.push({ id: "contraste", n: 26, bg: "l", t: 1.5, title: "Contraste ecográfico e índice mecánico",
    html: head("Contraste y seguridad", "El índice mecánico <em>decide qué hacen las microburbujas</em>") +
      box("card", "c0", [110, 196, 1700, 190], `<div class="esc"><i style="width:20%;background:#CFE6FF">Muy bajo</i><i style="width:15%;background:#7DF0B8">Bajo</i><i style="width:20%;background:#FFE08A">Intermedio</i><i style="width:40%;background:#FFB3C9">Alto: destruye burbujas</i><i style="width:5%;background:#C2004A;color:#fff"></i></div><div class="tic"><span style="left:0">0</span><span style="left:20%">0,2</span><span style="left:35%">0,3</span><span style="left:55%">0,5</span><span style="left:95%">1,9</span></div><p style="font-size:23px">Índice mecánico = presión negativa máxima (MPa) / √frecuencia (MHz). Escala esquemática. La imagen armónica habitual usa cerca de 1.</p>`) +
      [[burb("a"), "Menor de 0,2: muy bajo", "Modos específicos con cancelación del tejido. Permite opacificar cavidades y evaluar la perfusión."], [burb("b"), "Menor de 0,3: bajo", "La burbuja oscila de forma no lineal y emite armónicos. Es adecuado para definir el borde endocárdico."], [burb("c"), "Mayor de 0,5: destrucción", "La burbuja se rompe. Se usa como destello breve para medir la reposición en el miocardio."]]
        .map(([s, a, b], i) => box("card fc", "c" + (i + 1), cols(3, i, 408, 438), `${s}<h3>${a}</h3><p>${b}</p>`)).join("") +
      take("Con contraste, <b>reduzca el índice mecánico</b>. Con el ajuste habitual las burbujas se destruyen, sobre todo en el ápex.") + ref(`${F.con} · ${F.ase}, sección de contraste`),
    notes: ["Las microburbujas son más pequeñas que un glóbulo rojo y permanecen en el espacio intravascular.", "Los remolinos en el ápex suelen indicar destrucción de burbujas por un índice mecánico alto o por dosis baja.", "La sombra en las aurículas indica exceso de contraste."] });

  /* ==================== 27 · Seguridad ==================== */
  S.push({ id: "seguridad", n: 27, bg: "l", t: 1.5, title: "Seguridad: índices mecánico y térmico",
    html: head("Contraste y seguridad", "Ultrasonido seguro: <em>dos índices y un principio</em>") +
      box("card", "c0", cols(3, 0, 200, 640), `<div class="big">IM</div><h3 style="margin-top:12px">Índice mecánico</h3><p style="font-size:28px">Riesgo de <b>cavitación</b>. Aumenta con la presión y disminuye con la frecuencia.</p><div style="height:22px"></div>${lista(["Límite regulatorio en Estados Unidos: <b>1,9</b>", "En modelos animales, el umbral de hemorragia capilar pulmonar es cercano a 0,4", "Mayor atención si hay microburbujas"])}`) +
      box("card", "c1", cols(3, 1, 200, 640), `<div class="big" style="color:${C.m}">IT</div><h3 style="margin-top:12px">Índice térmico</h3><p style="font-size:28px">Riesgo de <b>calentamiento</b>. Es mayor con Doppler pulsado, cerca del hueso y con tiempos largos.</p><div style="height:22px"></div>${lista(["No es una temperatura medida: es una estimación", "Variantes: tejido blando, hueso y cráneo", "En transesofágico, vigile la temperatura de la sonda"], C.m)}`) +
      box("card", "c2", cols(3, 2, 200, 640), `<div class="big" style="color:#0B7A4B">ALARA</div><h3 style="margin-top:12px">Tan bajo como sea razonable</h3><p style="font-size:28px">La menor exposición que permita obtener la información necesaria.</p><div style="height:22px"></div>${lista(["Suba la ganancia antes que la potencia", "Reduzca el tiempo de Doppler pulsado", "Congele la imagen cuando no explore", "Haga solo estudios con indicación"], "#0B7A4B")}`) +
      take("No se han confirmado daños en humanos con el uso diagnóstico habitual. <b>La prudencia se mantiene.</b>") + ref("AIUM. ALARA Principle (reaprobado en agosto de 2026) y Mechanical Index · FDA. Guía de ultrasonido diagnóstico, 2023 · Fowlkes JB, et al. Ultrasound Med Biol 2026;52:2305-2307 · " + F.otto + ", cap. 1"),
    notes: ["El ultrasonido no usa radiación ionizante, pero deposita energía.", "El índice mecánico depende de la presión máxima. El térmico, de la potencia y del tiempo.", "Conviene valorar el beneficio de prolongar el estudio cuando cualquiera de los dos supera 1."] });
  const TI = [["1 o menos", "Sin límite", 100, "#0B7A4B"], ["Más de 1 a 2", "120 min", 74, "#0A6CC9"], ["Más de 2 a 2,5", "60 min", 56, "#7B2FF7"], ["Más de 2,5 a 3", "15 min", 36, "#963CFF"], ["Más de 3 a 4", "4 min", 20, "#E90052"], ["Más de 4 a 5", "1 min", 9, "#C2004A"], ["Más de 5 a 6", "15 s", 4, "#C2004A"]];
  S.push({ id: "tiempo", n: 27, bg: "l", t: 1, title: "Tiempo máximo según el índice térmico",
    html: head("Actualización 2026", "Índice térmico: <em>cuánto tiempo</em> puede durar la exposición") +
      box("card", "c0", [110, 200, 1080, 640], `<h3>Tiempo máximo recomendado por AIUM (otros exámenes)</h3><div class="bars" style="--c1:230px;--c3:150px;gap:24px;margin-top:30px">${TI.map(([a, b, w, k]) => `<div><span>${a}</span><span class="bar"><i style="--w:${w}%;--k:${k}"></i></span><b>${b}</b></div>`).join("")}</div><p class="src" style="margin-top:26px">La longitud de las barras es ilustrativa. No se recomienda explorar con un índice mayor de 6.</p>`) +
      box("card", "c1", [1212, 200, 598, 640], `<h3>Cómo aplicarlo</h3><div style="height:14px"></div>${lista(["Mantenga visible el índice en la pantalla.", "Con Doppler pulsado cerca del hueso, reduzca estos tiempos en un tercio.", "Los límites son más estrictos en obstetricia, neonatos y ojo.", "La categoría «otros exámenes» no nombra de forma expresa la ecocardiografía del adulto."], C.m)}`) +
      take("Con un índice de 1 o menos <b>no se fija límite de tiempo</b>. Si es mayor de 1, controle la duración.") + ref("AIUM. Recommended Maximum Scanning Times for Displayed Thermal Index Values. Revisión de noviembre de 2026"),
    notes: ["Esta tabla se revisó en noviembre de 2026.", "Se aplica al tiempo de exposición sobre un mismo punto, por lo que el movimiento del transductor ofrece un margen adicional."] });

  /* ==================== 28 · Ajustes ==================== */
  S.push({ id: "ajustes", n: 28, bg: "l", t: 1.75, title: "Problemas frecuentes y ajustes",
    html: head("Práctica", "Del problema <em>al ajuste correcto</em>") +
      `<table class="tb cmp" data-m="c0" style="${at(110, 196)}"><thead><tr><th style="width:470px">Problema</th><th style="width:620px">Primer ajuste</th><th>Fundamento</th></tr></thead><tbody>` +
      [["No se define el endocardio", "Armónicos, ventana y contraste", "Menos ruido y mejor diferencia sangre-tejido", C.v], ["Mala penetración", "Menor frecuencia, foco profundo", "Menor atenuación", C.v], ["Imagen lenta", "Menor profundidad, sector estrecho", "Menos espera y menos líneas", C.b], ["Paredes demasiado gruesas", "Menor ganancia, comparar con fundamental", "Bordes extendidos por ganancia o armónicos", C.b], ["Aliasing en Doppler pulsado", "Línea de base, escala, Doppler continuo", "La velocidad supera la mitad de la PRF", C.m], ["Jet de color demasiado grande", "Nyquist en 50 a 70 cm/s, revisar ganancia", "Escala baja: se colorean velocidades lentas", C.m], ["Señal Doppler débil", "Alinear el haz, ajustar ganancia y filtro", "El ángulo reduce el desplazamiento", C.m]]
        .map(([a, b, c, k]) => `<tr class="it" style="--k:${k}"><td>${a}</td><td class="w" data-t="Primer ajuste"><b>${b}</b></td><td>${c}</td></tr>`).join("") + `</tbody></table>` +
      take("Orden sugerido: <b>paciente y ventana, frecuencia, profundidad, foco y, al final, ganancia</b>.") + ref(`${F.ett} · ${F.reg} · ${F.fei}, cap. 2`),
    notes: ["Esta tabla resume la utilidad práctica de la física.", "La posición del paciente y la ventana mejoran más la imagen que cualquier control del equipo."] });

  /* ==================== 29 · Novedades ==================== */
  S.push({ id: "alta-cadencia", n: 29, bg: "d", t: 1.75, title: "Novedades: alta cadencia y elastografía",
    html: head("Novedades", "De decenas a <em>miles de cuadros por segundo</em>") +
      box("card fc", "c0", cols(2, 0, 196, 640), fig(820, 250, rc(0, 0, 820, 250, "#0D0111", 16) + [["Convencional", 200], ["Alta cadencia", 620]].map(([a, x], j) => sonda(x, 46, 200) + (j ? [80, 120, 160, 200].map((y) => pt(`M${x - 100 - y / 5},${y} Q${x},${y + 22} ${x + 100 + y / 5},${y}`, C.g, 5)).join("") : ln(x - 40, 68, x - 70, 220, "rgba(4,245,255,.3)", 5) + ln(x, 68, x, 220, C.c, 8) + ln(x + 40, 68, x + 70, 220, "rgba(4,245,255,.3)", 5)) + tx(x, 36, a)).join(""), true) + `<h3>Ondas planas o divergentes</h3>${lista(["Un solo pulso ilumina todo el campo y el equipo reconstruye todas las líneas.", "La suma coherente de varios ángulos recupera el contraste.", "Hace visibles eventos de milisegundos: cierre valvular, ondas mecánicas y remolinos del flujo."])}`) +
      box("card", "c1", cols(2, 1, 196, 640), `<h3>Elastografía de ondas de corte: rigidez miocárdica</h3><p>El cierre valvular genera una onda que viaja más rápido en el miocardio rígido.</p><div class="row2" style="margin:24px 0"><div><div class="big" style="font-size:76px">8,1 <small>m/s</small></div><p><b>por encima:</b> fibrosis de reemplazo con especificidad de 100 % y sensibilidad de 69 %</p></div><div><div class="big" style="font-size:76px;color:${C.c}">6,0 <small>m/s</small></div><p><b>por debajo:</b> sin fibrosis, con sensibilidad y especificidad de 90 %</p></div></div>${lista(["52 pacientes y 37 personas sanas. Área bajo la curva de 0,95.", "En otro estudio de 239 participantes, la velocidad casi no se asoció con los marcadores de función cardíaca.", "<b>Sigue en investigación:</b> faltan valores de corte comunes entre equipos."], C.k)}`) +
      take("Aún no reemplaza la valoración diastólica convencional, <b>pero mide una propiedad que el Doppler solo infiere</b>.") + ref("Petrescu A, et al. Eur Heart J Cardiovasc Imaging 2025;26:1537-1545 · Sivaraj E, et al. JACC Cardiovasc Imaging 2026;19:149-162 · Caenen A, et al. JACC Cardiovasc Imaging 2024;17:314-329 · Wu, et al. Echocardiography 2026;43:e70551"),
    notes: ["La cadencia deja de estar limitada por el número de líneas. El límite pasa a ser el tiempo de ida y vuelta de un solo pulso.", "El estudio de Petrescu comparó la velocidad de la onda con la fibrosis medida por resonancia, en pacientes con trasplante cardíaco o miocardiopatía hipertrófica. Los puntos de corte provienen de un solo grupo y requieren validación.", "El estudio de Sivaraj es un contrapeso importante: en 239 participantes hubo poca concordancia entre vistas y poca relación con la función cardíaca."] });
  S.push({ id: "ia", n: 29, bg: "d", t: 1.25, title: "Novedades: flujo e inteligencia artificial",
    html: head("Novedades", "Flujo vectorial e <em>inteligencia artificial</em>") +
      box("card", "c0", cols(3, 0, 200, 640), `<h3 style="font-size:36px">Seguimiento del moteado sanguíneo</h3><p style="font-size:28px;margin-top:16px">Estima la dirección y la velocidad de la sangre <b>sin depender del ángulo</b>. Muestra remolinos y pérdidas de energía.</p><p style="font-size:28px;margin-top:18px">La mayor experiencia es pediátrica, donde la frecuencia alta y la poca profundidad favorecen la técnica.</p><p class="src" style="margin-top:22px">Cantinotti 2026</p>`) +
      box("card", "c1", cols(3, 1, 200, 640), `<div class="big">98,8 <small>%</small></div><h3 style="margin-top:14px">Adquisición guiada por inteligencia artificial</h3><p style="font-size:28px">8 enfermeros sin experiencia previa y 240 pacientes. Porcentaje de estudios con calidad diagnóstica para tamaño y función del VI y derrame.</p><p style="font-size:28px;margin-top:14px">Para el tamaño del VD fue de <b>92,5 %</b>.</p><p class="src" style="margin-top:22px">Narang 2021</p>`) +
      box("card", "c2", cols(3, 2, 200, 640), `<div class="big" style="color:${C.k}">Artefactos</div><h3 style="margin-top:14px">También afectan a los algoritmos</h3><p style="font-size:28px">En 217 clips, la degradación controlada con artefactos redujo la clasificación correcta de vistas apicales. El ruido de moteado fue el que más la afectó.</p><p class="src" style="margin-top:22px">Orzeł-Łomozik 2026</p>`) +
      take("La inteligencia artificial <b>no corrige una mala adquisición</b>. La física de la imagen sigue siendo responsabilidad del operador.") + ref("Cantinotti M, et al. J Clin Med 2026;15:8966 · Narang A, et al. JAMA Cardiol 2021;6:624-632 · Orzeł-Łomozik GB, et al. Bioengineering 2026;13:522"),
    notes: ["La guía de adquisición por inteligencia artificial amplía el acceso, con interpretación por un experto.", "Los algoritmos aprenden de imágenes y heredan sus defectos. Un artefacto que confunde al operador puede confundir también al programa."] });

  /* ==================== 30 · Autoevaluación ==================== */
  const Q = [["Un sector de 16 cm con 128 líneas alcanza 38 cuadros/s. ¿Qué cambio aumenta más la resolución temporal?", "Reducir la profundidad y estrechar el sector. La ganancia y la frecuencia no modifican el tiempo de espera."], ["Un jet mitral ocupa media aurícula con un Nyquist de 35 cm/s. ¿Es grave?", "No puede concluirse. Ajuste la escala a 50 a 70 cm/s, revise la ganancia e integre otros parámetros."], ["El Doppler pulsado a 6 cm, con 2,5 MHz, registra un flujo de 4,5 m/s. ¿Qué ocurre?", "Aliasing: el límite teórico es cercano a 2 m/s. Se requiere Doppler continuo."], ["El septum medía 10 mm en fundamental y ahora mide 12 mm en armónicos. ¿Hubo progresión?", "No puede afirmarse. Los armónicos pueden engrosar los bordes. Compare con la misma modalidad."]];
  const qs = (a) => Q.map(([q, r], i) => box("card", "c" + i, [110 + (i % 2) * 861, 200 + Math.floor(i / 2) * 330, 839, 308], `<p style="font-size:30px;line-height:1.32"><span class="num">${i + 1}</span><b>${q}</b></p>${a ? `<p style="font-size:28px;margin-top:20px;padding-left:20px;border-left:8px solid #00B368;color:var(--fg)">${r}</p>` : ""}`)).join("");
  S.push({ id: "preguntas", n: 30, bg: "l", t: 1.5, title: "Autoevaluación: preguntas", html: head("Autoevaluación", "Cuatro preguntas <em>para aplicar la física</em>") + qs() + take("Responda antes de avanzar.") + ref("Preguntas de elaboración propia"), notes: ["» Dé un minuto para responder.", "Cada pregunta corresponde a uno de los simuladores o a la evidencia presentada."] });
  S.push({ id: "respuestas", n: 30, bg: "l", t: 1.5, title: "Autoevaluación: respuestas", html: head("Autoevaluación", "Respuestas <em>comentadas</em>") + qs(true) + take("En todas, la respuesta parte de <b>un principio físico y de un ajuste concreto</b>.") + ref(`${F.fei}, cap. 2 · ${F.reg} · McGavigan AD, et al. Eur J Echocardiogr 2003;4:178-81`), notes: ["Revise cada respuesta con su fundamento.", "En la tercera, 4,5 m/s supera el doble del límite: desplazar la línea de base tampoco basta."] });

  /* ==================== 31 · Cierre ==================== */
  S.push({ id: "claves", n: 31, bg: "l", t: 1.25, title: "Puntos clave y fórmulas",
    html: head("Resumen", "Lo que <em>debe recordarse</em>") +
      box("card", "c0", [110, 200, 1000, 640], lista(["<b>Frecuencia:</b> más alta para detalle, más baja para penetración.", "<b>Resolución:</b> la axial es la más precisa. La lateral empeora fuera del foco.", "<b>Armónicos:</b> mejoran el endocardio y pueden engrosar bordes.", "<b>Doppler:</b> haz paralelo al flujo. El ángulo solo subestima.", "<b>Nyquist:</b> la mitad de la PRF. Depende de la profundidad y de la frecuencia.", "<b>Color:</b> escala de 50 a 70 cm/s para insuficiencias.", "<b>Artefactos:</b> anatomía, distancia, otros planos, ajustes y correlato.", "<b>Seguridad:</b> la menor exposición que permita el diagnóstico."]).replace('class="lst"', 'class="lst" style="gap:20px;font-size:29px"')) +
      box("card", "c1", [1132, 200, 678, 640], `<h3>Fórmulas</h3><div style="display:grid;gap:15px;margin-top:16px">${["λ (mm) = 1,54 / f (MHz)", "Res. axial = longitud del pulso / 2", "Cuadros/s = c / (2 · D · líneas)", "f<small>D</small> = 2 · f<small>T</small> · v · cos θ / c", "v<small>máx</small> = c² / (8 · f · D)", "ΔP = 4 · v²", "Flujo = área · velocidad", "Flujo PISA = 2π · r² · V<small>a</small>", "IM = presión / √f"].map((x) => `<span class="fx" style="font-size:31px">${x}</span>`).join("")}</div>`) +
      take("Comprender la física permite <b>obtener mejores imágenes y evitar diagnósticos erróneos</b>.") + ref(`${F.ase} · ${F.fei} · ${F.otto} · ${F.art}`),
    notes: ["Si solo se recuerda una idea por bloque, que sean estas.", "Las fórmulas quedan como referencia para consulta."] });
  S.push({ id: "gracias", vb: [930, 60, 940, 860], n: 32, bg: "d", t: 0.25, title: "Gracias",
    html: art(corazon()) + `<img class="logo" data-m="logo" src="${LOGO}" alt="" style="${at(110, 84)}">` + box("cv-k", "kick", [110, 300], "REVISIÓN DE TEMA") + `<h1 class="cv-t" data-m="h" style="${at(110, 410, 900)}font-size:200px">Gracias</h1>` + box("cv-s", "ref", [110, 634, 800], "Métodos físicos en ecocardiografía") + DR,
    notes: ["Gracias por su atención. Quedo atento a sus preguntas."] });

  start({ id: "metodos-fisicos", slides: S, exit: EXIT, fin: "Fin de la presentación" });
})();
