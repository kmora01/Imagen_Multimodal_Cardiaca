/* Imagen Multimodal Cardíaca · motor de Brief Reviews
   Adaptado del motor de MAPA Decoded: lienzo 1920×1080, transición "morph" (FLIP) con GSAP,
   barra del presentador, lupa, foco, índice y modo presentador con notas.

   Uso: BRIEF.start({ id, slides, exit, fin })   fin = texto final del teleprompter (opcional)
   slide = { id, n, bg: "d"|"l", title, html, notes: [..], t }
     n     número de diapositiva; varios cuadros seguidos con el mismo n son pasos de la misma diapositiva
     notes párrafos del teleprompter; los que empiezan con "»" son acciones
     t     minutos previstos
   Morph:
     data-m="clave"  bloque HTML que vuela y cambia de tamaño entre diapositivas
     data-p="clave"  <path> del SVG .art que se deforma punto a punto
     data-l="clave"  flecha de medición (BRIEF.arrow) que se desplaza y rota
   Simuladores: los clics y gestos dentro de un bloque .sim no cambian de diapositiva. */
window.BRIEF = (function () {
  const gsap = window.gsap;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const NS = "http://www.w3.org/2000/svg";
  const r1 = (v) => Math.round(v * 10) / 10;

  /* ---------- Flechas de medición ---------- */
  function arrowInner([x1, y1, x2, y2], w = 6) {
    const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L;
    const h = Math.min(w * 4, L / 2.2), k = h * 0.42;
    const head = (x, y, s) => `<path d="M${r1(x)},${r1(y)} L${r1(x + s * ux * h - uy * k)},${r1(y + s * uy * h + ux * k)} L${r1(x + s * ux * h + uy * k)},${r1(y + s * uy * h - ux * k)} Z" fill="currentColor"/>`;
    return `<line x1="${r1(x1 + ux * h * 0.8)}" y1="${r1(y1 + uy * h * 0.8)}" x2="${r1(x2 - ux * h * 0.8)}" y2="${r1(y2 - uy * h * 0.8)}" stroke="currentColor" stroke-width="${w}"/>` + head(x1, y1, 1) + head(x2, y2, -1);
  }
  const arrow = (key, c, color, w = 6) => `<g class="ar" data-l="${key}" data-c="${c.map(r1).join(",")}" data-w="${w}" style="color:${color}">${arrowInner(c, w)}</g>`;
  const coords = (g) => g.dataset.c.split(",").map(Number);

  /* ---------- Muestreo de trazados ---------- */
  const N = 180;
  function sample(p) {
    if (p._s) return p._s;
    const L = p.getTotalLength(), closed = /z\s*$/i.test(p.getAttribute("d")), out = [];
    for (let i = 0; i < N; i++) { const q = p.getPointAtLength((L * i) / (closed ? N : N - 1)); out.push([q.x, q.y]); }
    return (p._s = { pts: out, closed });
  }
  const center = (a) => { let x = 0, y = 0; a.forEach((p) => { x += p[0]; y += p[1]; }); return [x / a.length, y / a.length]; };
  const area = (a) => a.reduce((s, p, i) => { const q = a[(i + 1) % a.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
  /* Hace coincidir sentido y punto inicial para que la forma no se retuerza */
  const turn = ([x, y], w) => { const c = Math.cos(w), s = Math.sin(w); return [x * c - y * s, x * s + y * c]; };
  function align(A, B, w = 0) {
    let a = A.pts; const b = w ? B.pts.map((p) => turn(p, -w)) : B.pts, ca = center(a), cb = center(b);
    const cost = (f) => { let s = 0; for (let i = 0; i < N; i += 6) { const p = f(i); s += (p[0] - ca[0] - b[i][0] + cb[0]) ** 2 + (p[1] - ca[1] - b[i][1] + cb[1]) ** 2; } return s; };
    if (A.closed && B.closed) {
      if (area(a) * area(b) < 0) a = [...a].reverse();
      let best = 0, bc = Infinity;
      for (let k = 0; k < N; k += 3) { const c = cost((i) => a[(i + k) % N]); if (c < bc) { bc = c; best = k; } }
      return a.map((_, i) => a[(i + best) % N]);
    }
    const rev = [...a].reverse();
    return cost((i) => rev[i]) < cost((i) => a[i]) ? rev : a;
  }
  const STYLE = ["fill", "stroke", "strokeWidth", "fillOpacity", "opacity"];
  const styles = (el) => { const c = getComputedStyle(el); return Object.fromEntries(STYLE.map((k) => [k, c[k]])); };

  /* ---------- Mazo ---------- */
  function createDeck({ stage, viewport, slides, onChange }) {
    const bgs = { d: document.createElement("div"), l: document.createElement("div"), ct: document.createElement("div") };
    Object.entries(bgs).forEach(([k, e]) => { e.className = "bg bg-" + k; e.style.opacity = 0; stage.appendChild(e); });
    const els = slides.map((s) => {
      const el = document.createElement("section");
      el.className = `slide on-${s.bg === "l" ? "l" : "d"}`; if (s.bg === "ct") el.classList.add("on-ct"); el.dataset.id = s.id; el.setAttribute("aria-hidden", "true");
      stage.appendChild(el); return el;
    });
    /* Dos formatos: horizontal (1920×1080) y vertical para celular (columna con desplazamiento).
       En vertical se usa `tall` si existe; `vb` es el recorte [x, y, ancho, alto] de la figura. */
    let tall = null, SW = 1920, SH = 1080;
    function build() {
      document.body.classList.toggle("tall", tall);
      els.forEach((el, i) => {
        const s = slides[i]; el.innerHTML = (tall && s.tall) || s.html; el.scrollTop = 0;
        const a = $(".art", el); if (!tall || !a) return;
        if (!s.vb) { a.remove(); return; }
        a.setAttribute("viewBox", s.vb.join(" ")); a.style.aspectRatio = `${s.vb[2]} / ${s.vb[3]}`;
      });
    }
    let cur = -1, busy = false, queued = null, busyAt = 0, tl = null, over = null;

    function fit() {
      const W = viewport.clientWidth, H = viewport.clientHeight, rot = document.body.classList.contains("rotated");
      const want = !rot && innerWidth <= 900 && innerWidth < innerHeight, flip = want !== tall;
      tall = want; SW = tall ? (W > 600 ? 940 : 720) : 1920; SH = tall ? Math.round((SW * H) / W) : 1080;
      stage.style.width = SW + "px"; stage.style.height = SH + "px";
      const s = tall ? W / SW : rot ? Math.min(H / 1920, W / 1080) : Math.min(W / 1920, H / 1080);
      stage.style.transform = rot
        ? `translate(${(W + 1080 * s) / 2}px, ${(H - 1920 * s) / 2}px) rotate(90deg) scale(${s})`
        : `translate(${(W - SW * s) / 2}px, ${(H - SH * s) / 2}px) scale(${s})`;
      if (flip) { build(); if (cur >= 0) show(cur); }
    }
    addEventListener("resize", fit); fit();

    /* posición en coordenadas del lienzo, independiente de escala y rotación */
    const rect = (el) => { let x = 0, y = 0, e = el; while (e && e !== stage) { x += e.offsetLeft; y += e.offsetTop - (e !== el ? e.scrollTop : 0); e = e.offsetParent; } return { x, y, w: el.offsetWidth, h: el.offsetHeight }; };
    const blocks = (sl) => [...sl.children].filter((e) => !e.classList.contains("art"));
    const actors = (sl) => Object.fromEntries($$("[data-p],[data-l]", sl).map((e) => [e.dataset.p ? "p:" + e.dataset.p : "l:" + e.dataset.l, e]));
    /* de coordenadas de la figura a coordenadas del lienzo: { s: escala, f: punto → punto } */
    const place = (sl) => {
      const a = $(".art", sl), i = els.indexOf(sl); if (!tall || !a) return { s: 1, f: (p) => p };
      const [vx, vy, vw, vh] = slides[i].vb, k = stage.getBoundingClientRect(), z = k.width / SW, g = a.getBoundingClientRect();
      const w = g.width / z, h = g.height / z, sc = Math.min(w / vw, h / vh), ox = (g.left - k.left) / z + (w - vw * sc) / 2, oy = (g.top - k.top) / z + (h - vh * sc) / 2;
      return { s: sc, f: (p) => [ox + (p[0] - vx) * sc, oy + (p[1] - vy) * sc] };
    };
    const extras = (sl) => { const a = $(".art", sl); return a ? [...a.children].filter((e) => !e.matches("[data-p],[data-l],defs")) : []; };
    const setBg = (n, d) => Object.entries(bgs).forEach(([k, e]) => gsap.to(e, { opacity: k === slides[n].bg ? 1 : 0, duration: d, ease: "power2.inOut" }));

    /* animaciones internas al entrar */
    function enter(sl, morphed, D) {
      const fresh = (e) => ![...morphed].some((m) => m.contains(e));
      $$(".count", sl).forEach((el) => {
        const to = +el.dataset.to, dec = +(el.dataset.dec || 0), o = { v: 0 };
        const put = (v) => (el.textContent = v.toFixed(dec).replace(".", ","));
        gsap.to(o, { v: to, duration: 1.5, delay: D, ease: "power2.out", onUpdate: () => put(o.v), onComplete: () => put(to) });
      });
      $$(".bar i", sl).filter(fresh).forEach((b, i) => gsap.fromTo(b, { scaleX: 0, transformOrigin: b.matches(".neg") ? "100% 50%" : "0 50%" }, { scaleX: 1, duration: 1.1, delay: D + i * 0.12, ease: "power3.out" }));
      const items = $$(".it", sl).filter(fresh);
      if (items.length) gsap.fromTo(items, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.6, delay: D, stagger: Math.min(0.1, 1.2 / items.length), ease: "power3.out", clearProps: "transform,opacity" });
      $$(".art .dr", sl).forEach((p, i) => { const L = p.getTotalLength(); gsap.fromTo(p, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: 1.1, delay: D + i * 0.05, ease: "power2.inOut", clearProps: "strokeDasharray,strokeDashoffset" }); });
    }
    function grow(g, D) {
      const c = coords(g), mx = (c[0] + c[2]) / 2, my = (c[1] + c[3]) / 2, o = { t: 0 }, w = +g.dataset.w;
      const put = () => (g.innerHTML = arrowInner([mx + (c[0] - mx) * o.t, my + (c[1] - my) * o.t, mx + (c[2] - mx) * o.t, my + (c[3] - my) * o.t], w));
      put(); return gsap.to(o, { t: 1, duration: 0.8, delay: D, ease: "back.out(1.4)", onUpdate: put });
    }

    function settle() { /* deja todo en su estado final */
      if (tl) { tl.kill(); tl = null; }
      if (over) { over.remove(); over = null; }
      els.forEach((e, i) => {
        gsap.set([e, ...e.children, ...extras(e), ...Object.values(actors(e))], { clearProps: "transform,opacity,filter,visibility,zIndex" });
        e.classList.toggle("is-active", i === cur); e.classList.remove("is-moving"); e.setAttribute("aria-hidden", i === cur ? "false" : "true");
      });
      busy = false;
    }
    function show(n) {
      queued = null; cur = n; settle();
      Object.entries(bgs).forEach(([k, e]) => { gsap.killTweensOf(e); gsap.set(e, { opacity: k === slides[n].bg ? 1 : 0 }); });
      if (!reduce) { enter(els[n], new Set(), 0.15); $$("[data-l]", els[n]).forEach((g, i) => grow(g, 0.3 + i * 0.1)); }
      onChange(n);
    }

    function go(n) {
      n = Math.max(0, Math.min(slides.length - 1, n));
      if (n === cur && !busy) return;
      if (busy) { if (Date.now() - busyAt > 4000) { queued = null; show(n); } else { queued = n; if (tl) tl.timeScale(3); } return; }
      if (cur < 0 || reduce) { show(n); return; }
      busy = true; busyAt = Date.now();
      const a = els[cur], b = els[n], dir = n > cur ? 1 : -1, D = 1.2, E = "power3.inOut";
      b.classList.add("is-moving"); b.scrollTop = 0;
      const pool = {}; blocks(a).forEach((e) => { if (e.dataset.m) pool[e.dataset.m] = e; });
      const pairs = [], fresh = [], used = new Set(), morphed = new Set();
      blocks(b).forEach((e) => { const o = pool[e.dataset.m]; if (o) { pairs.push([o, e]); used.add(o); morphed.add(e); } else fresh.push(e); });
      const gone = blocks(a).filter((e) => !used.has(e));
      const rects = pairs.map(([o, e]) => [rect(o), rect(e)]);
      const QA = place(a), QB = place(b);
      cur = n; onChange(n); setBg(n, D * 0.8);
      const T = (tl = gsap.timeline({ onComplete: () => { settle(); if (queued !== null) { const q = queued; queued = null; go(q); } } }));

      /* 1 · bloques compartidos: vuelan y cambian de tamaño con fundido cruzado */
      pairs.forEach(([o, e], i) => {
        const [p, q] = rects[i], same = o.innerHTML === e.innerHTML;
        let sx = p.w / Math.max(1, q.w), sy = p.h / Math.max(1, q.h);
        const k = sx / sy; if (k > 0.8 && k < 1.25) sx = sy = Math.sqrt(sx * sy);
        gsap.set([o, e], { transformOrigin: "0 0" });
        T.fromTo(e, { x: p.x - q.x, y: p.y - q.y, scaleX: sx, scaleY: sy, opacity: same ? 1 : 0 }, { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: D, ease: E }, 0);
        if (same) { gsap.set(o, { opacity: 0 }); return; }
        T.to(e, { opacity: 1, duration: D * 0.5, ease: "power1.inOut" }, D * 0.25)
          .to(o, { x: q.x - p.x, y: q.y - p.y, scaleX: 1 / sx, scaleY: 1 / sy, duration: D, ease: E }, 0)
          .to(o, { opacity: 0, duration: D * 0.45, ease: "power1.in" }, D * 0.1);
      });

      /* 2 · anatomía y flechas: la forma misma se transforma */
      const PA = actors(a), PB = actors(b);
      over = document.createElementNS(NS, "svg"); over.setAttribute("viewBox", `0 0 ${SW} ${SH}`); over.setAttribute("class", "art morphing"); if (tall) stage.appendChild(over); else stage.insertBefore(over, els[0]);
      /* giro común: `giro` (grados) dice cómo está orientada la anatomía en cada diapositiva */
      const W = (((slides[n].giro || 0) - (slides[els.indexOf(a)].giro || 0)) * Math.PI) / 180;
      const mid = (P) => (P["p:luz"] ? center(sample(P["p:luz"]).pts) : [960, 540]), CA = W ? QA.f(mid(PA)) : [0, 0], CB = W ? QB.f(mid(PB)) : [0, 0];
      const mover = (p, q) => { /* punto p de A hasta punto q de B, girando junto con el resto */
        p = QA.f(p); q = QB.f(q);
        const u = [p[0] - CA[0], p[1] - CA[1]], v = turn([q[0] - CB[0], q[1] - CB[1]], -W);
        return (t) => { const z = turn([u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t], W * t); return [z[0] + CA[0] + (CB[0] - CA[0]) * t, z[1] + CA[1] + (CB[1] - CA[1]) * t]; };
      };
      const run = [];
      Object.entries(PB).forEach(([k, eb]) => {
        const ea = PA[k];
        if (!ea) {
          if (k[0] === "l") { T.set(eb, { opacity: 1 }, 0.55); gsap.set(eb, { opacity: 0 }); T.add(() => grow(eb, 0), 0.55); }
          else T.fromTo(eb, { opacity: 0 }, { opacity: getComputedStyle(eb).opacity, duration: 0.6, ease: "power2.out" }, 0.75);
          return;
        }
        const sa = styles(ea), sb = styles(eb);
        if (k[0] === "p") {
          const B = sample(eb), pa = align(sample(ea), B, W), path = pa.map((p, i) => mover(p, B.pts[i])), node = eb.cloneNode(false), end = B.closed ? "Z" : "";
          over.appendChild(node);
          sa.strokeWidth = parseFloat(sa.strokeWidth) * QA.s + "px"; sb.strokeWidth = parseFloat(sb.strokeWidth) * QB.s + "px";
          const mix = STYLE.map((s) => [s, gsap.utils.interpolate(sa[s] === "none" ? "rgba(0,0,0,0)" : sa[s], sb[s] === "none" ? "rgba(0,0,0,0)" : sb[s])]);
          run.push((t) => {
            let d = ""; for (let i = 0; i < N; i++) { const z = path[i](t); d += (i ? "L" : "M") + r1(z[0]) + "," + r1(z[1]); }
            node.setAttribute("d", d + end); mix.forEach(([s, f]) => (node.style[s] = f(t)));
          });
        } else {
          const ca = coords(ea); let cb = coords(eb); const node = eb.cloneNode(false); over.appendChild(node);
          const g = turn([ca[2] - ca[0], ca[3] - ca[1]], W); if ((cb[2] - cb[0]) * g[0] + (cb[3] - cb[1]) * g[1] < 0) cb = [cb[2], cb[3], cb[0], cb[1]];
          const e1 = mover(ca.slice(0, 2), cb.slice(0, 2)), e2 = mover(ca.slice(2), cb.slice(2));
          const col = gsap.utils.interpolate(getComputedStyle(ea).color, getComputedStyle(eb).color), wa = +ea.dataset.w * QA.s, wb = +eb.dataset.w * QB.s;
          run.push((t) => { node.style.color = col(t); node.innerHTML = arrowInner([...e1(t), ...e2(t)], wa + (wb - wa) * t); });
        }
        gsap.set([ea, eb], { visibility: "hidden" });
      });
      Object.entries(PA).forEach(([k, ea]) => { if (!PB[k]) T.to(ea, { opacity: 0, duration: 0.4 }, 0); });
      const o = { t: 0 }, put = () => run.forEach((f) => f(o.t)); put();
      T.to(o, { t: 1, duration: D, ease: E, onUpdate: put }, 0);

      /* 3 · lo que se va se disuelve; lo nuevo se construye */
      T.to(gone, { opacity: 0, y: -26 * dir, filter: "blur(8px)", duration: 0.45, ease: "power2.in", stagger: 0.02 }, 0);
      T.to(extras(a), { opacity: 0, duration: 0.35 }, 0);
      if (extras(b).length) T.fromTo(extras(b), { opacity: 0 }, { opacity: 1, duration: 0.6, stagger: 0.03, ease: "power2.out" }, 0.8);
      fresh.forEach((e, i) => T.fromTo(e, { opacity: 0, y: 34 * dir, filter: "blur(6px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.8, ease: "power3.out" }, 0.45 + Math.min(i, 12) * 0.06));
      T.add(() => enter(b, morphed, 0.15), 0.4);
    }
    return { go, show, fit, get cur() { return cur; }, /* destino: cuenta los avances pedidos durante una transición */ get target() { return queued === null ? cur : queued; }, get busy() { return busy; } };
  }

  /* ---------- Interfaz ---------- */
  const UI = `
  <div id="viewport"><div id="zoomer"><div id="stage"></div></div></div>
  <div id="spot" hidden></div>
  <button id="v-big" type="button" aria-label="Cambiar entre vista vertical y diapositiva horizontal" title="Vista vertical u horizontal">⤢</button>
  <div id="hud">
    <button data-a="prev" title="Anterior (←)" aria-label="Anterior">‹</button>
    <span class="pos"></span>
    <button data-a="next" title="Siguiente (→)" aria-label="Siguiente">›</button>
    <span class="sep"></span>
    <button data-a="zoom" title="Lupa sobre el cursor (Z) · rueda para acercar">🔍 Lupa</button>
    <button data-a="spot" title="Foco circular (L) · rueda para cambiar el tamaño">◉ Foco</button>
    <span class="sep"></span>
    <button data-a="pres" title="Modo presentador con notas (N)">🎤<span class="tx"> Presentador</span></button>
    <button data-a="menu" title="Índice (M)" aria-label="Índice">☰</button>
    <button data-a="fs" title="Pantalla completa (F)" aria-label="Pantalla completa">⛶</button>
    <a data-a="out" title="Volver al sitio" aria-label="Volver al sitio">⏻</a>
  </div>
  <div id="track" aria-hidden="true"><i></i></div>
  <aside id="prompter" hidden>
    <div class="pr-top"><span class="pr-pos"></span><span class="pr-clock">⏱ <b id="pr-el">00:00</b></span><span class="pr-pace" id="pr-pace"></span>
      <span class="pr-tools"><button data-p="restart" title="Reiniciar el cronómetro">↺</button><button data-p="minus" title="Letra más pequeña">A−</button><button data-p="plus" title="Letra más grande">A+</button><button data-p="scroll" title="Desplazamiento automático (S)">▶ Auto</button><button data-p="close" title="Salir del modo presentador (N)">✕</button></span></div>
    <div class="pr-title"><h3 id="pr-h"></h3><span id="pr-t"></span></div>
    <div class="pr-body" id="pr-body"></div>
    <div class="pr-next"><small>Siguiente</small><b id="pr-next"></b></div>
  </aside>
  <div id="menu" hidden><h3>Diapositivas</h3><button id="menu-x" type="button" aria-label="Cerrar el índice">✕</button><div class="menu-grid"></div></div>`;

  function start({ id, slides, exit, fin = "Fin del Brief Review" }) {
    document.body.insertAdjacentHTML("afterbegin", UI);
    const body = document.body, hud = $("#hud"), total = slides[slides.length - 1].n;
    const frames = (n) => slides.filter((s) => s.n === n);
    const label = (i) => { const s = slides[i], f = frames(s.n), k = f.indexOf(s) + 1; return `<b>${s.n}</b> / ${total}${f.length > 1 ? ` <em class="lg">· paso ${k} de ${f.length}</em><em class="sm"> · ${k} de ${f.length}</em>` : ""}`; };
    let acc = 0; const plan = slides.map((s) => { const r = acc; acc += s.t || 0.5; return r; });

    const deck = createDeck({ stage: $("#stage"), viewport: $("#viewport"), slides, onChange: (i) => {
      $(".pos", hud).innerHTML = label(i) + `<span class="ttl"> · ${slides[i].title}</span>`;
      $("#track i").style.width = ((i + 1) / slides.length) * 100 + "%";
      history.replaceState(null, "", "#" + (i + 1)); paint(i);
    } });

    /* índice */
    const menu = $("#menu"), grid = $(".menu-grid");
    grid.innerHTML = slides.map((s, i) => `<button data-i="${i}"><small>Diapositiva ${s.n}</small>${s.title}</button>`).join("");
    $("#menu-x").onclick = () => toggleMenu(false);
    grid.onclick = (e) => { const b = e.target.closest("button"); if (b) { toggleMenu(false); deck.go(+b.dataset.i); } };
    const toggleMenu = (v) => { menu.hidden = v === undefined ? !menu.hidden : !v; $$("button", grid).forEach((b) => b.classList.toggle("cur", +b.dataset.i === deck.cur)); };

    /* lupa y foco */
    const zoomer = $("#zoomer"), spot = $("#spot");
    let zoomOn = false, spotOn = false, zf = 2.2, rad = 190, mx = innerWidth / 2, my = innerHeight / 2;
    const applyZoom = (d = 0.35) => zoomOn && gsap.to(zoomer, { duration: d, ease: "power2.out", x: mx - mx * zf, y: my - my * zf, scale: zf, transformOrigin: "0 0" });
    const setZoom = (v) => { zoomOn = v; $("[data-a=zoom]").classList.toggle("on", v); if (v) { setSpot(false); applyZoom(0.5); } else gsap.to(zoomer, { x: 0, y: 0, scale: 1, duration: 0.5, ease: "power2.inOut" }); };
    const applySpot = () => { spot.style.setProperty("--x", mx + "px"); spot.style.setProperty("--y", my + "px"); spot.style.setProperty("--r", rad + "px"); };
    function setSpot(v) { if (v === spotOn) return; spotOn = v; $("[data-a=spot]").classList.toggle("on", v); if (v) { if (zoomOn) setZoom(false); applySpot(); } spot.hidden = !v; }
    addEventListener("wheel", (e) => {
      if (zoomOn) { e.preventDefault(); zf = Math.max(1.4, Math.min(4, zf - e.deltaY * 0.002)); applyZoom(0.2); }
      else if (spotOn) { e.preventDefault(); rad = Math.max(80, Math.min(520, rad - e.deltaY * 0.3)); applySpot(); }
    }, { passive: false });

    /* modo presentador */
    const store = { get: (k) => { try { return localStorage.getItem("brief-" + k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem("brief-" + k, v); } catch (e) { /* almacenamiento bloqueado */ } } };
    let t0 = 0, tick = null, size = +(store.get("font") || 28), raf = null;
    const mmss = (ms) => { const s = Math.max(0, Math.round(ms / 1000)); return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); };
    function clock() {
      const el = Date.now() - t0, d = el - plan[deck.cur] * 60000, p = $("#pr-pace"), ok = Math.abs(d) < 45000;
      $("#pr-el").textContent = mmss(el); p.textContent = ok ? "A tiempo" : d > 0 ? `Vas ${mmss(d)} tarde` : `Vas ${mmss(-d)} adelantado`; p.className = "pr-pace " + (ok ? "ok" : d > 0 ? "late" : "early");
    }
    function stopAuto() { cancelAnimationFrame(raf); raf = null; const b = $("[data-p=scroll]"); b.textContent = "▶ Auto"; b.classList.remove("on"); }
    function auto() {
      if (raf) return stopAuto();
      const el = $("#pr-body"), b = $("[data-p=scroll]"); b.textContent = "❚❚ Auto"; b.classList.add("on");
      let last = performance.now(), y = el.scrollTop; const step = (t) => { y += ((t - last) / 1000) * size * 0.9; last = t; el.scrollTop = y; raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step);
    }
    function paint(i) {
      if (!body.classList.contains("presenter")) return;
      const s = slides[i], nx = slides[i + 1]; stopAuto();
      $(".pr-pos").innerHTML = label(i); $("#pr-h").textContent = s.title;
      $("#pr-t").textContent = `≈ ${Math.round((s.t || 0.5) * 60)} s · minuto ${Math.floor(plan[i])} de ${Math.round(acc)}`;
      const el = $("#pr-body"); el.style.fontSize = size + "px"; el.scrollTop = 0;
      el.innerHTML = (s.notes || ["(Sin notas.)"]).map((x) => (x[0] === "»" ? `<p class="cue">${x.slice(1).trim()}</p>` : `<p>${x}</p>`)).join("");
      $("#pr-next").textContent = nx ? nx.title : fin; clock();
    }
    function presenter() {
      const on = body.classList.toggle("presenter"); $("#prompter").hidden = !on; clearInterval(tick); stopAuto();
      if (on) { t0 = t0 || Date.now(); tick = setInterval(clock, 1000); paint(deck.cur); }
      deck.fit();
    }
    $("#prompter").onclick = (e) => {
      const b = e.target.closest("[data-p]"); if (!b) return; const k = b.dataset.p;
      if (k === "close") presenter(); else if (k === "scroll") auto(); else if (k === "restart") { t0 = Date.now(); clock(); }
      else { size = Math.max(18, Math.min(56, size + (k === "minus" ? -3 : 3))); store.set("font", size); $("#pr-body").style.fontSize = size + "px"; }
    };

    const fs = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.());
    const act = { prev: () => deck.go(deck.target - 1), next: () => deck.go(deck.target + 1), menu: () => toggleMenu(), fs, zoom: () => setZoom(!zoomOn), spot: () => setSpot(!spotOn), pres: presenter };
    $("[data-a=out]").href = exit;
    if (window.top !== window) $("[data-a=out]").target = "_top"; /* incrustada en la página del tema */
    hud.onclick = (e) => { const b = e.target.closest("button"); if (b) { act[b.dataset.a](); b.blur(); } };
    $("#v-big").onclick = () => { body.classList.toggle("rotated"); deck.fit(); };
    addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key, l = k.toLowerCase(), onBtn = e.target.closest && e.target.closest("button, a");
      if ((k === "Enter" || k === " ") && onBtn) return;
      if (e.target.matches && e.target.matches("input") && /^(Arrow|Page|Home|End)/.test(k)) return; /* mueve el control del simulador */
      if (["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"].includes(k)) { e.preventDefault(); act.next(); }
      else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(k)) { e.preventDefault(); act.prev(); }
      else if (k === "Home") deck.go(0); else if (k === "End") deck.go(slides.length - 1);
      else if (k === "Escape") { toggleMenu(false); setSpot(false); if (zoomOn) setZoom(false); }
      else if (l === "m") toggleMenu(); else if (l === "z") act.zoom(); else if (l === "l") act.spot(); else if (l === "f") fs(); else if (l === "n") presenter();
      else if (l === "s" && body.classList.contains("presenter")) auto();
    });
    $("#viewport").addEventListener("click", (e) => { if (e.target.closest("a, .sim") || swiped) return; const w = $("#viewport").clientWidth; deck.go(deck.target + (e.clientX > w / 3 ? 1 : -1)); });
    let tx = null, tx0 = 0, ty = null, swiped = false;
    const vp = $("#viewport");
    vp.addEventListener("touchstart", (e) => { if (e.target.closest(".sim input")) { tx = null; return; } tx = tx0 = e.touches[0].clientX; ty = e.touches[0].clientY; swiped = false; }, { passive: true });
    vp.addEventListener("touchend", (e) => {
      if (tx === null) return; const rot = body.classList.contains("rotated");
      const d = rot ? ty - e.changedTouches[0].clientY : tx - e.changedTouches[0].clientX; tx = null;
      const o = rot ? tx0 - e.changedTouches[0].clientX : ty - e.changedTouches[0].clientY;
      if (Math.abs(d) > 50 && Math.abs(d) > Math.abs(o) * 1.3) { swiped = true; setTimeout(() => (swiped = false), 400); deck.go(deck.target + (d > 0 ? 1 : -1)); }
    });

    /* barra de cristal: aparece con el mouse en la franja inferior, con un toque o con el teclado sobre ella */
    let idle; const hide = () => { if (!hud.matches(":hover, :focus-within")) hud.classList.add("idle"); };
    const reveal = (ms = 2200) => { hud.classList.remove("idle"); clearTimeout(idle); idle = setTimeout(hide, ms); };
    addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; applyZoom(); if (spotOn) applySpot(); if (my > innerHeight - 110) reveal(); });
    addEventListener("pointerdown", (e) => { if (e.pointerType === "touch") reveal(3000); });
    hud.addEventListener("focusin", () => reveal());
    hud.addEventListener("pointerleave", () => reveal(900));

    const from = Math.max(0, Math.min(slides.length - 1, (parseInt(location.hash.slice(1), 10) || 1) - 1));
    const init = () => { deck.fit(); deck.show(from); reveal(3500); };
    (document.fonts ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]) : Promise.resolve()).then(init);
    return deck;
  }
  return { start, arrow };
})();
