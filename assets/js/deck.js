/* Imagen Multimodal Cardíaca · navegación de presentaciones
   ← → / espacio / clic: avanzar · F: pantalla completa · Inicio/Fin
   La URL guarda la diapositiva actual (#3) */
(function () {
  const stage = document.querySelector(".stage");
  const slides = [...document.querySelectorAll(".slide")];
  const bar = document.querySelector(".progress > i");
  let i = Math.min(Math.max(parseInt(location.hash.slice(1), 10) - 1 || 0, 0), slides.length - 1);

  slides.forEach((s, n) => {
    if (!s.querySelector(".slide-num")) s.insertAdjacentHTML("beforeend", `<div class="slide-num">${n + 1} / ${slides.length}</div>`);
  });

  function fit() {
    const k = Math.min(innerWidth / 1920, innerHeight / 1080);
    stage.style.transform = `translate(-50%, -50%) scale(${k})`;
  }
  function show(n) {
    i = Math.min(Math.max(n, 0), slides.length - 1);
    slides.forEach((s, k) => s.classList.toggle("active", k === i));
    if (bar) bar.style.width = ((i + 1) / slides.length) * 100 + "%";
    history.replaceState(null, "", "#" + (i + 1));
  }
  function full() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  }
  addEventListener("resize", fit);
  addEventListener("keydown", (e) => {
    if (["ArrowRight", "PageDown", " "].includes(e.key)) { e.preventDefault(); show(i + 1); }
    if (["ArrowLeft", "PageUp"].includes(e.key)) { e.preventDefault(); show(i - 1); }
    if (e.key === "Home") show(0);
    if (e.key === "End") show(slides.length - 1);
    if (e.key.toLowerCase() === "f") full();
  });
  document.querySelector(".deck").addEventListener("click", (e) => {
    if (e.target.closest("a, button, video, iframe")) return;
    show(e.clientX > innerWidth / 3 ? i + 1 : i - 1);
  });
  document.querySelector("[data-prev]")?.addEventListener("click", () => show(i - 1));
  document.querySelector("[data-next]")?.addEventListener("click", () => show(i + 1));
  document.querySelector("[data-full]")?.addEventListener("click", full);
  fit(); show(i);
})();
