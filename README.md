# Villeta: la última molienda

Juego de zombies en 3D y tercera persona ambientado en Villeta, Cundinamarca.

## Ejecutar
Abre `index.html` en el navegador, o usa `npm start` (requiere Node.js). Necesita internet para cargar three.js r128.

## Publicar con GitHub Pages
En el repositorio: Settings → Pages → Deploy from a branch → `main` / `(root)`.

## Controles
WASD mover, Shift correr, Espacio saltar, mouse mirar, clic derecho apuntar, clic disparar, E bajar del campanario, Esc menú.

## Estructura
- `src/core`: escena, mapa, cielo, efectos y dibujo
- `src/world`: pueblo, iglesia y plaza
- `src/entities`: personajes y armas
- `src/systems`: colisiones, física, historia, estado y oleadas
- `src/ui`: controles, menú y minimapa
- `src/main.js`: arranque y bucle principal
- `public`: carpetas para modelos, texturas y audio (aún vacías)

## Pendiente
Los archivos son scripts clásicos que comparten variables globales. El siguiente paso es pasarlos a módulos ES.

## Créditos
Datos del mapa © colaboradores de OpenStreetMap (licencia ODbL). Motor gráfico: three.js (licencia MIT).
