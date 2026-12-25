/* ==========================================================
   Registro de temas de Imagen Multimodal Cardíaca
   ----------------------------------------------------------
   Para agregar un tema nuevo, añade un objeto a la lista.
   - id:        identificador corto (sin espacios); también es la
                carpeta de la presentación: presentaciones/<id>/
   - estado:    "listo" (tiene presentación) | "preparacion"
   - modalidad: eco | tc | rm   (ver ECHO_MODALIDADES)
   - portada:   energy | wave | violet | deep | aurora
   ========================================================== */
window.ECHO_TEMAS = [
  {
    id: "metodos-fisicos",
    numero: 1,
    modalidad: "eco",
    titulo: "Métodos físicos en ecocardiografía",
    modulo: "Fundamentos",
    resumen:
      "Del pulso de ultrasonido a la interpretación de la imagen: ondas, resolución, armónicos, 3D, Doppler, artefactos, contraste, seguridad y novedades. Incluye dos casos, cuatro simuladores y autoevaluación.",
    objetivos: [
      "Comprender cómo se genera y se propaga el ultrasonido en los tejidos.",
      "Relacionar frecuencia, resolución y cadencia de cuadros con la calidad de imagen en 2D, armónicos y 3D.",
      "Aplicar el principio Doppler a velocidades, presiones, flujos y movimiento del miocardio.",
      "Reconocer los artefactos según la guía ASE 2026 y diferenciarlos de estructuras reales.",
      "Usar los índices mecánico y térmico para un estudio seguro, con y sin contraste."
    ],
    duracion: "60 min",
    diapositivas: 32,
    estado: "listo",
    portada: "energy"
  }
];

window.ECHO_MODALIDADES = [
  { id: "eco", nombre: "Ecocardiografía", corto: "Eco", portada: "energy",
    desc: "Física del ultrasonido, función ventricular, valvulopatías, Doppler y técnicas avanzadas." },
  { id: "tc", nombre: "Tomografía cardíaca", corto: "TC", portada: "wave",
    desc: "Score de calcio, angiotomografía coronaria, estructuras y planeación de procedimientos." },
  { id: "rm", nombre: "Resonancia magnética cardíaca", corto: "RM", portada: "violet",
    desc: "Secuencias, función, realce tardío, mapeo T1/T2 y caracterización tisular." },
];

/* Brief Reviews: revisiones cortas, listas para presentar.
   Cada una vive en presentaciones/<id>/ y usa brief.css y brief.js. */
window.ECHO_BRIEFS = [
  {
    id: "medicion-aorta",
    titulo: "Medición de la aorta",
    resumen: "Umbrales de intervención, insuficiencia aórtica, cómo medir por eco, angio-TC y resonancia, y la evidencia de cada línea de medida.",
    modalidades: "Eco · TC · RM",
    diapositivas: 8,
    minutos: 20,
    imagen: "assets/img/brief-medicion-aorta.jpg"
  }
];
