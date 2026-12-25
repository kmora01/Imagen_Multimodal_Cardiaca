/* Imagen Multimodal Cardíaca · encabezado, barra de secciones y menú lateral
   Edita NAV para cambiar las secciones en todo el sitio. */
(function () {
  const NAV = [
    { t: "Inicio", h: "index.html" },
    { t: "Temas", h: "index.html#temas" },
    {
      t: "Modalidades",
      sub: [
        { t: "Ecocardiografía", h: "index.html?mod=eco#temas" },
        { t: "Tomografía cardíaca", h: "index.html?mod=tc#temas" },
        { t: "Resonancia magnética cardíaca", h: "index.html?mod=rm#temas" },
      ],
    },
    { t: "Presentaciones", h: "seccion.html?s=presentaciones" },
    { t: "Casos clínicos", h: "seccion.html?s=casos" },
    { t: "Valores de referencia", h: "seccion.html?s=valores" },
    {
      t: "Calculadoras",
      sub: [
        { t: "Masa ventricular izquierda", h: "seccion.html?s=calc-masa" },
        { t: "Área valvular (ecuación de continuidad)", h: "seccion.html?s=calc-continuidad" },
        { t: "Gradientes y presiones (Bernoulli)", h: "seccion.html?s=calc-bernoulli" },
      ],
    },
    { t: "Bibliografía", h: "seccion.html?s=bibliografia" },
  ];
  const MORE = [
    { t: "Metodología", h: "index.html#metodologia" },
    { t: "Glosario", h: "seccion.html?s=glosario" },
    { t: "Atlas de imágenes", h: "seccion.html?s=atlas" },
    { t: "Autoevaluación", h: "seccion.html?s=autoevaluacion" },
    { t: "Acerca de", h: "seccion.html?s=acerca" },
  ];

  const dark = document.body.classList.contains("theme-dark");
  const LOGO = dark ? "assets/img/logo-oscuro.svg?v=202612251725" : "assets/img/logo.svg?v=202612251725";
  const here = location.pathname.split("/").pop() + location.search;
  const isCur = (h) => !h.includes("#") && h === (here || "index.html");
  const chev = `<svg class="chev" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="m6 9 6 6 6-6"/></svg>`;
  const link = (i) => `<a href="${i.h}"${isCur(i.h) ? ' aria-current="page"' : ""}>${i.t}</a>`;

  const barItems = NAV.map((i) =>
    i.sub
      ? `<li class="has-sub"><button type="button" aria-expanded="false">${i.t} ${chev}</button><ul class="dropdown">${i.sub.map((s) => `<li>${link(s)}</li>`).join("")}</ul></li>`
      : `<li>${link(i)}</li>`
  ).join("");

  const drawerItems = NAV.map((i) =>
    i.sub
      ? `<li><button type="button" class="acc" aria-expanded="false">${i.t} ${chev}</button><ul class="acc-panel">${i.sub.map((s) => `<li>${link(s)}</li>`).join("")}</ul></li>`
      : `<li>${link(i)}</li>`
  ).join("");

  const html = `
  <header class="es-header">
    <div class="container es-top">
      <button class="icon-btn" id="es-burger" aria-label="Abrir menú" aria-controls="es-drawer" aria-expanded="false">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
      </button>
      <a class="brand" href="index.html"><img class="mark" src="${LOGO}" alt=""><span class="wm"><b>Imagen Multimodal</b> <span>Cardíaca</span></span></a>
      <div class="es-actions">
        <a class="icon-btn" href="index.html#temas" aria-label="Buscar tema" data-search>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        </a>
        <a class="btn-grad-outline" href="login.html?modo=registro">Únete</a>
        <a class="signin" href="login.html">Iniciar sesión</a>
      </div>
    </div>
    <nav class="es-bar" aria-label="Secciones">
      <ul class="container">${barItems}
        <li class="has-sub more"><button type="button" aria-expanded="false">Más ${chev}</button><ul class="dropdown">${MORE.map((s) => `<li>${link(s)}</li>`).join("")}</ul></li>
      </ul>
    </nav>
  </header>
  <div class="es-scrim" id="es-scrim" hidden></div>
  <aside class="es-drawer" id="es-drawer" aria-label="Menú" aria-hidden="true">
    <div class="drawer-head">
      <a class="brand" href="index.html"><img class="mark" src="${LOGO}" alt=""><span class="wm"><b>Imagen Multimodal</b> <span>Cardíaca</span></span></a>
      <button class="icon-btn" id="es-close" aria-label="Cerrar menú">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>
      </button>
    </div>
    <div class="drawer-auth">
      <a class="btn btn-primary" href="login.html">Iniciar sesión</a>
      <a class="btn-grad-outline" href="login.html?modo=registro">Crear una cuenta</a>
    </div>
    <ul class="drawer-list">${drawerItems}</ul>
    <div class="drawer-label">Más</div>
    <ul class="drawer-list small">${MORE.map((s) => `<li>${link(s)}</li>`).join("")}</ul>
  </aside>`;

  const slot = document.getElementById("es-header");
  if (!slot) return;
  slot.outerHTML = html;

  /* Menú lateral */
  const drawer = document.getElementById("es-drawer");
  const scrim = document.getElementById("es-scrim");
  const burger = document.getElementById("es-burger");
  const open = (on) => {
    drawer.classList.toggle("open", on);
    drawer.setAttribute("aria-hidden", !on);
    burger.setAttribute("aria-expanded", on);
    scrim.hidden = !on;
    document.body.style.overflow = on ? "hidden" : "";
    if (on) drawer.querySelector("#es-close").focus();
    else burger.focus();
  };
  burger.addEventListener("click", () => open(true));
  document.getElementById("es-close").addEventListener("click", () => open(false));
  scrim.addEventListener("click", () => open(false));
  drawer.addEventListener("click", (e) => { if (e.target.closest("a")) open(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && drawer.classList.contains("open")) open(false); });

  /* Acordeones del menú lateral */
  drawer.querySelectorAll(".acc").forEach((b) =>
    b.addEventListener("click", () => b.setAttribute("aria-expanded", b.getAttribute("aria-expanded") !== "true"))
  );

  /* Desplegables de la barra */
  const subs = document.querySelectorAll(".es-bar .has-sub > button");
  const closeAll = (except) => subs.forEach((b) => b !== except && b.setAttribute("aria-expanded", "false"));
  subs.forEach((b) =>
    b.addEventListener("click", (e) => {
      e.stopPropagation();
      const on = b.getAttribute("aria-expanded") !== "true";
      closeAll(b);
      b.setAttribute("aria-expanded", on);
    })
  );
  document.addEventListener("click", () => closeAll());
  addEventListener("keydown", (e) => { if (e.key === "Escape") closeAll(); });

  /* Sombra al hacer scroll */
  const hdr = document.querySelector(".es-header");
  const onScroll = () => hdr.classList.toggle("scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Lupa: enfoca el buscador si está en la página */
  document.querySelector("[data-search]").addEventListener("click", (e) => {
    const s = document.getElementById("topic-search");
    if (s) { e.preventDefault(); s.scrollIntoView({ behavior: "smooth", block: "center" }); setTimeout(() => s.focus(), 400); }
  });
})();
