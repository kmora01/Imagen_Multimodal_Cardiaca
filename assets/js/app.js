/* Echo Study · lógica del sitio */
(function () {
  const temas = window.ECHO_TEMAS || [];
  const pad = (n) => String(n).padStart(2, "0");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* Menú móvil */
  const toggle = document.querySelector(".nav-toggle");
  const links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", () => {
      const open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open);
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

  /* ---------- Página principal: rejilla de temas ---------- */
  const grid = document.getElementById("topics-grid");
  if (grid) {
    const chipsBox = document.getElementById("module-chips");
    const search = document.getElementById("topic-search");
    const noRes = document.getElementById("no-results");
    let modulo = "Todos";

    const modulos = ["Todos", ...new Set(temas.map((t) => t.modulo))];
    chipsBox.innerHTML = modulos
      .map((m) => `<button class="chip" type="button" aria-pressed="${m === "Todos"}" data-mod="${esc(m)}">${esc(m)}</button>`)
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
            <span class="eyebrow" style="color:#7B2FF7">${esc(t.modulo)}</span>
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
        .filter((t) => modulo === "Todos" || t.modulo === modulo)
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
    document.title = `${t.titulo} · Echo Study`;
    const listo = t.estado === "listo";
    const deckUrl = `presentaciones/${encodeURIComponent(t.id)}/index.html`;
    const idx = temas.findIndex((x) => x.id === t.id);
    const prev = temas[idx - 1], next = temas[idx + 1];

    topicRoot.innerHTML = `
      <section class="topic-hero stripes" style="background:var(--es-grad-deep)">
        <div class="container">
          <div class="breadcrumb"><a href="index.html">Inicio</a> / <a href="index.html#temas">Temas</a> / ${esc(t.modulo)}</div>
          <span class="pill pill-outline">Tema ${pad(t.numero)} · ${esc(t.modulo)}</span>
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
