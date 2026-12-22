/* Imagen Multimodal Cardíaca · lógica del sitio */
(function () {
  const temas = window.ECHO_TEMAS || [];
  const pad = (n) => String(n).padStart(2, "0");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* Logo interactivo: se inclina y sigue el puntero (o el toque) */
  const heroLogo = document.getElementById("hero-logo");
  if (heroLogo && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const set = (x, y) => {
      heroLogo.style.setProperty("--ry", (x * 14).toFixed(2) + "deg");
      heroLogo.style.setProperty("--rx", (-y * 14).toFixed(2) + "deg");
      heroLogo.style.setProperty("--tx", (x * 14).toFixed(1) + "px");
      heroLogo.style.setProperty("--ty", (y * 14).toFixed(1) + "px");
    };
    addEventListener("pointermove", (e) => {
      const r = heroLogo.getBoundingClientRect();
      const x = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width / 1.2)));
      const y = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height / 1.2)));
      set(x, y);
    }, { passive: true });
    document.documentElement.addEventListener("pointerleave", () => set(0, 0));
    /* Tocar el logo lo hace latir de nuevo (vuelve a cargar la animación) */
    heroLogo.addEventListener("click", () => {
      const img = heroLogo.querySelector("img");
      const src = img.src; img.src = ""; img.src = src;
    });
  }

  /* Año en el pie */
  document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* Contadores */
  document.querySelectorAll("[data-count]").forEach((el) => {
    const k = el.dataset.count;
    if (k === "temas") el.textContent = temas.length;
    if (k === "listos") el.textContent = temas.filter((t) => t.estado === "listo").length;
    if (k === "diapositivas") el.textContent = temas.reduce((a, t) => a + (t.diapositivas || 0), 0);
  });

  const modName = (t) => ((window.ECHO_MODALIDADES || []).find((m) => m.id === t.modalidad) || {}).corto || "";

  /* ---------- Modalidades (portada) ---------- */
  const modBox = document.getElementById("modalidades-grid");
  if (modBox) {
    modBox.innerHTML = (window.ECHO_MODALIDADES || []).map((m) => {
      const n = temas.filter((t) => t.modalidad === m.id).length;
      return `<a class="mod-card cover-${esc(m.portada)}" href="index.html?mod=${m.id}#temas">
        <span class="mod-abbr">${esc(m.corto)}</span>
        <div><h3>${esc(m.nombre)}</h3><p>${esc(m.desc)}</p>
        <span class="pill ${n ? "pill-dark" : "pill-light"}">${n ? n + (n === 1 ? " tema" : " temas") : "Próximamente"}</span></div>
      </a>`;
    }).join("");
  }

  /* ---------- Página principal: rejilla de temas ---------- */
  const grid = document.getElementById("topics-grid");
  if (grid) {
    const chipsBox = document.getElementById("module-chips");
    const search = document.getElementById("topic-search");
    const noRes = document.getElementById("no-results");
    const MODS = window.ECHO_MODALIDADES || [];
    let modulo = new URLSearchParams(location.search).get("mod") || "Todos";
    if (!MODS.some((m) => m.id === modulo)) modulo = "Todos";

    chipsBox.innerHTML = [{ id: "Todos", nombre: "Todas" }, ...MODS]
      .map((m) => `<button class="chip" type="button" aria-pressed="${m.id === modulo}" data-mod="${esc(m.id)}">${esc(m.nombre)}</button>`)
      .join("");
    chipsBox.addEventListener("click", (e) => {
      const b = e.target.closest(".chip");
      if (!b) return;
      modulo = b.dataset.mod;
      chipsBox.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", c === b));
      render();
    });
    search.addEventListener("input", render);

    function card(t) {
      const listo = t.estado === "listo";
      const tag = listo ? `<span class="pill pill-ready">Disponible</span>` : `<span class="pill pill-soon" style="background:rgba(55,0,60,.18);color:#37003C">En preparación</span>`;
      return `
        <a class="topic-card ${listo ? "" : "is-soon"}" href="tema.html?id=${encodeURIComponent(t.id)}">
          <div class="topic-cover cover-${esc(t.portada || "energy")}">
            <div>${tag}</div>
            <div class="topic-num">${pad(t.numero)}</div>
          </div>
          <div class="topic-body">
            <span class="eyebrow" style="color:#7B2FF7">${esc(modName(t))} · ${esc(t.modulo)}</span>
            <h3 class="h3">${esc(t.titulo)}</h3>
            <p>${esc(t.resumen)}</p>
            <div class="topic-meta">
              <span>${t.diapositivas ? t.diapositivas + " diapositivas" : "Presentación pendiente"}</span>
              ${t.duracion && t.duracion !== "—" ? `<span>· ${esc(t.duracion)}</span>` : ""}
            </div>
          </div>
        </a>`;
    }

    function render() {
      const q = search.value.trim().toLowerCase();
      const list = temas
        .filter((t) => modulo === "Todos" || t.modalidad === modulo)
        .filter((t) => !q || (t.titulo + " " + t.resumen + " " + t.modulo).toLowerCase().includes(q))
        .sort((a, b) => a.numero - b.numero);
      grid.innerHTML =
        list.map(card).join("") +
        (!q && modulo === "Todos"
          ? `<div class="empty-slot"><div><strong>Próximo tema</strong>Se agregará aquí paso a paso.</div></div>`
          : "");
      noRes.style.display = list.length ? "none" : "block";
    }
    render();
  }

  /* ---------- Página de tema ---------- */
  const topicRoot = document.getElementById("topic-root");
  if (topicRoot) {
    const id = new URLSearchParams(location.search).get("id");
    const t = temas.find((x) => x.id === id);
    if (!t) {
      topicRoot.innerHTML = `<section class="topic-hero stripes"><div class="container"><h1 class="h2">Tema no encontrado</h1><p class="lead">Revisa el enlace o vuelve al <a href="index.html#temas">listado de temas</a>.</p></div></section>`;
      return;
    }
    document.title = `${t.titulo} · Imagen Multimodal Cardíaca`;
    const listo = t.estado === "listo";
    const deckUrl = `presentaciones/${encodeURIComponent(t.id)}/index.html`;
    const idx = temas.findIndex((x) => x.id === t.id);
    const prev = temas[idx - 1], next = temas[idx + 1];

    topicRoot.innerHTML = `
      <section class="topic-hero stripes">
        <div class="container">
          <div class="breadcrumb"><a href="index.html">Inicio</a> / <a href="index.html#temas">Temas</a> / ${esc(t.modulo)}</div>
          <span class="pill pill-outline">Tema ${pad(t.numero)} · ${esc(modName(t))} · ${esc(t.modulo)}</span>
          <h1 class="display" style="font-size:clamp(2.2rem,5.5vw,4.2rem);margin:18px 0 16px">${esc(t.titulo)}</h1>
          <p class="lead">${esc(t.resumen)}</p>
          <div class="hero-actions">
            ${listo ? `<a class="btn btn-primary" href="${deckUrl}" target="_blank" rel="noopener">Abrir presentación ↗</a>` : `<span class="pill pill-soon">Presentación en preparación</span>`}
            <a class="btn btn-ghost" href="index.html#temas">← Todos los temas</a>
          </div>
        </div>
      </section>
      <section class="on-light">
        <div class="container topic-layout">
          <div>
            <div class="deck-frame">
              ${listo
                ? `<iframe src="${deckUrl}" title="Presentación: ${esc(t.titulo)}" allowfullscreen></iframe>`
                : `<div class="deck-placeholder stripes"><div><div class="eyebrow">Próximamente</div><h2 class="h2" style="margin-top:10px">La presentación de este tema<br>se publicará aquí</h2></div></div>`}
            </div>
          </div>
          <aside>
            <div class="panel">
              <h3 class="h3">Objetivos de aprendizaje</h3>
              <ul>${(t.objetivos || []).map((o) => `<li>${esc(o)}</li>`).join("")}</ul>
            </div>
            <div class="panel">
              <h3 class="h3">Ficha</h3>
              <ul style="list-style:none;padding:0">
                <li><b>Modalidad:</b> ${esc(modName(t))}</li>
                <li><b>Módulo:</b> ${esc(t.modulo)}</li>
                <li><b>Diapositivas:</b> ${t.diapositivas || "—"}</li>
                <li><b>Duración:</b> ${esc(t.duracion || "—")}</li>
                <li><b>Estado:</b> ${listo ? "Disponible" : "En preparación"}</li>
              </ul>
            </div>
          </aside>
        </div>
        <div class="container" style="display:flex;justify-content:space-between;gap:16px;margin-top:40px;flex-wrap:wrap">
          ${prev ? `<a class="btn btn-dark" href="tema.html?id=${encodeURIComponent(prev.id)}">← ${esc(prev.titulo)}</a>` : "<span></span>"}
          ${next ? `<a class="btn btn-dark" href="tema.html?id=${encodeURIComponent(next.id)}">${esc(next.titulo)} →</a>` : ""}
        </div>
      </section>`;
  }
})();
