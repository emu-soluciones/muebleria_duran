# Durán — Diseño y Espacios en Madera

Sitio web de **Durán**, empresa familiar costarricense con más de 25 años de experiencia en muebles a medida, remodelaciones y restauración de madera. Dirigida por Alejandro Durán.

## Stack

- HTML5 + CSS3 + JavaScript vanilla, sin frameworks ni build tools.
- Tipografía: [Fraunces](https://fonts.google.com/specimen/Fraunces) + [Epilogue](https://fonts.google.com/specimen/Epilogue) (Google Fonts).
- Hosting: Cloudflare Workers (assets estáticos, deploy automático al pushear a `main`).

## Estructura

```
├── wrangler.jsonc          Config de Cloudflare (sirve public/)
├── public/                 Sitio servible
│   ├── index.html          Página única (one-page)
│   ├── 404.html            Redirección de rutas amigables (/galeria → /#galeria)
│   ├── css/styles.css      Estilos (mobile-first, tokens CSS)
│   ├── js/main.js          Nav, reveals, galería y lightbox
│   ├── js/gallery-data.js  Manifiesto generado de la galería (dimensiones)
│   └── img/galeria/        66 fotos × 2 tamaños WebP (thumb 640px / full 1600px)
├── media/                  Fuentes originales (logos PNG y fotos JPG) — no se despliegan
└── scripts/                Utilidades (optimización de imágenes)
```

## Rendimiento

- Las fotos originales (14.8 MB) se sirven como WebP: **2.7 MB** en miniaturas y **7.2 MB** en versión completa.
- La galería carga **bajo demanda**: las miniaturas de una categoría se descargan solo al elegirla, y la foto en alta solo al abrir el lightbox.
- `loading="lazy"` + `decoding="async"` en todo lo que está bajo el pliegue; hero con `<picture>` (recorte distinto para móvil) y `preload`.

Para regenerar los WebP tras agregar fotos a `media/galeria/fotos_portafolio/<categoría>/`, correr `python3 scripts/optimizar_imagenes.py` (usa Pillow) y volver a commitear `img/` y `js/gallery-data.js`.

## Contacto del cliente

- WhatsApp: [8938 2169](https://wa.me/50689382169)

---

Desarrollado por [EMU Soluciones](https://github.com/emu-soluciones).
