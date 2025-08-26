# Snake Retro (PWA)

Juego estilo *Snake* pixel‑art, listo para iPhone (Add to Home) y GitHub Pages.

## Estructura
- `index.html` – App web
- `styles.css` – Estilos minimal
- `game.js` – Lógica del juego (wrap‑around, banana x2, haptics, récord con iniciales, historial)
- `manifest.json` – PWA
- `sw.js` – Service Worker (offline)
- `assets/icon-*.png` – Íconos

## Ejecutar local
Abrí `index.html` con un servidor estático (para PWA/Service Worker). Por ejemplo con Python:
```bash
python3 -m http.server 8000
```
y visitá http://localhost:8000

## Publicar en GitHub Pages
1. Creá un repo nuevo y subí estos archivos (raíz del repo).
2. En **Settings → Pages**, elegí **Deploy from a branch**, branch `main`, carpeta `/root`.3. Abrí la URL de Pages y en Safari (iPhone): **Compartir → Agregar a pantalla de inicio**.

## Controles
- D‑pad táctil o flechas del teclado / WASD.
- ▶︎ / ⏸ para iniciar, pausar y reanudar.
- Al superar el **mejor puntaje**, se piden **3 iniciales** y se guarda en historial (Top 10 y Recientes).