/* ==========================================================
   Registro de temas de Echo Study
   ----------------------------------------------------------
   Para agregar un tema nuevo, añade un objeto a la lista.
   - id:        identificador corto (sin espacios); también es la
                carpeta de la presentación: presentaciones/<id>/
   - estado:    "listo" (tiene presentación) | "preparacion"
   - portada:   energy | wave | violet | deep | aurora
   ========================================================== */
window.ECHO_TEMAS = [
  {
    id: "metodos-fisicos",
    numero: 1,
    titulo: "Métodos físicos en ecocardiografía",
    modulo: "Fundamentos",
    resumen:
      "Bases físicas del ultrasonido: ondas, frecuencia, impedancia acústica, resolución, Doppler y artefactos.",
    objetivos: [
      "Comprender cómo se genera y se propaga el ultrasonido en los tejidos.",
      "Relacionar frecuencia, longitud de onda y resolución con la calidad de imagen.",
      "Aplicar el principio Doppler a la medición de velocidades de flujo.",
      "Reconocer los artefactos más frecuentes y cómo corregirlos."
    ],
    duracion: "—",
    diapositivas: 0,
    estado: "preparacion",
    portada: "energy"
  }
];

window.ECHO_MODULOS = ["Fundamentos", "Función ventricular", "Valvulopatías", "Cardiopatías", "Técnicas avanzadas"];
