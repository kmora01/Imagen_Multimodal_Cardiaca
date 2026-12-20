# Imagen Multimodal Cardíaca

Sitio web con los temas de estudio y las presentaciones del entrenamiento avanzado en imagen cardíaca (eco, TC y RM).

Sitio estático (HTML, CSS y JavaScript sin dependencias), listo para GitHub Pages.

## Estructura

```
index.html                 Página principal (inicio, temas, metodología)
tema.html?id=<id>          Página de cada tema con su presentación incrustada
assets/css/styles.css      Sistema de diseño (paleta, tipografía, componentes)
assets/css/deck.css        Estilos de las presentaciones (lienzo 1920×1080)
assets/js/temas.js         Registro de temas  ← aquí se agregan los temas
assets/js/app.js           Lógica del sitio
assets/js/deck.js          Navegación de presentaciones
presentaciones/_plantilla  Plantilla para una presentación nueva
```

## Agregar un tema

1. Añade un objeto en `assets/js/temas.js` (id, número, título, módulo, resumen, objetivos…).
2. Copia `presentaciones/_plantilla/` como `presentaciones/<id>/` y escribe las diapositivas.
3. Cambia `estado` a `"listo"` y pon el número de `diapositivas`.

Navegación en las presentaciones: ← → o clic para avanzar, `F` pantalla completa.

## Paleta

| Token | Color | Uso |
|---|---|---|
| `--es-ink` | `#1F0423` | Fondo profundo |
| `--es-purple` | `#37003C` | Marca, texto sobre claro |
| `--es-violet` | `#963CFF` | Acento, bordes |
| `--es-magenta` | `#E90052` | Alertas |
| `--es-cyan` | `#04F5FF` | Acento |
| `--es-green` | `#00FF85` | Acento |
| `--es-lime` | `#D7FF2E` | Acento |
| `--es-cloud` | `#F4F2F6` | Fondo claro |

Tipografía: **Outfit** (Google Fonts), pesos 300 a 800.

## Antes de cada commit

`bash scripts/version.sh` agrega `?v=<fecha>` a CSS, JS y logos para que los navegadores (sobre todo Safari en iPhone) no muestren versiones viejas.

## Logos

- `assets/img/logo.svg`: línea anatómica, para páginas blancas.
- `assets/img/logo-oscuro.svg`: emblema morado, para páginas moradas (`<body class="theme-dark">`), pie de página y diapositivas.
