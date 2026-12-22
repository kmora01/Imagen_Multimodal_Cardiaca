/* Título profesional que muestran la portada y el cierre de cada
   presentación y la página "Acerca del proyecto".
   Al recibir el grado de cardiólogo, escribir la fecha en CARDIOLOGO_DESDE
   ("AAAA-MM-DD"): desde ese día el título cambia solo en todo el sitio.
   Mientras esté vacía, se muestra el título de fellow. */
(function () {
  const CARDIOLOGO_DESDE = "";
  const hoy = new Date().toLocaleDateString("en-CA", { timeZone: "America/Bogota" });
  const graduado = CARDIOLOGO_DESDE !== "" && hoy >= CARDIOLOGO_DESDE;
  window.PERFIL = {
    nombre: "Dr. Kevin Mora",
    titulo: graduado ? "Cardiólogo" : "Fellow de Cardiología ICESI FVL",
  };
})();
