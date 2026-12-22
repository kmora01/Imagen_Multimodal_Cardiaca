/* Título profesional que muestran la portada y el cierre de cada
   presentación y la página "Acerca del proyecto".
   Desde CARDIOLOGO_DESDE ("AAAA-MM-DD", hora de Bogotá) el título pasa
   solo de fellow a cardiólogo en todo el sitio. */
(function () {
  const CARDIOLOGO_DESDE = "2026-12-31";
  const hoy = new Date().toLocaleDateString("en-CA", { timeZone: "America/Bogota" });
  const graduado = hoy >= CARDIOLOGO_DESDE;
  window.PERFIL = {
    nombre: "Dr. Kevin Mora",
    titulo: graduado ? "MD Internista · Cardiólogo" : "MD Internista · Fellow de Cardiología ICESI FVL",
  };
})();
