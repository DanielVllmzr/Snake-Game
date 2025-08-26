# Snake Retro (PWA) — v2

Arreglos:
- **Botón Pausa**: binding con `pointerdown`/`touchstart`/`mousedown` sin eventos duplicados.
- **Ícono iOS**: estilo redondeado tipo iOS (squircle) y `apple-touch-icon` + `maskable` en manifest.

## Publicar en GitHub Pages
1. Subí todos los archivos a un repo nuevo.
2. Settings → Pages → Deploy from a branch → `main`.
3. Abrí la URL desde Safari (iPhone) y usá **Agregar a pantalla de inicio**.

## PWA
- `manifest.json` incluye íconos con `purpose: "any maskable"`.
- `sw.js` cachea assets para uso offline.