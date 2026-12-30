# Villeta: la última molienda

Juego de zombies en 3D ambientado en Villeta, Cundinamarca. Se juega en vista isométrica y se puede cambiar a tercera persona. Antes de empezar creas a tu personaje, mujer u hombre. Trae ocho armas con balística propia, catorce motos y carros que se roban o se compran, mascotas, lluvia, objetos que se rompen, ciclo de día y noche y el relieve real del municipio.

## Ejecutar
Abre `index.html` en el navegador, o usa `npm start` (requiere Node.js). Necesita internet para cargar three.js; el relieve Copernicus DEM GLO-30 de Villeta está incluido localmente. Si el DEM local no está disponible, el juego sigue en terreno plano y muestra el aviso en pantalla.

La primera carga tarda más porque el navegador compila los sombreadores; las siguientes usan su caché.

## Publicar con GitHub Pages
En el repositorio: Settings → Pages → Deploy from a branch → `main` / `(root)`.

## Menú
- **Continuar**: lista de partidas guardadas. Hay un guardado automático y tres manuales (Esc › Guardar partida).
- **Nueva partida**: creador de personaje y comienzo de la historia.
- **Configuración**: gráficos (resolución, FPS, sombras, texturas, niebla…), teclas, mando, sonido y juego.
- **Extras**: infectados, finales y créditos.

Las partidas y los ajustes se guardan en el navegador (`localStorage`). Si borras los datos del sitio, se pierden.

## Controles
Todas las teclas de acción se pueden cambiar en Configuración › Controles.

| Acción | Tecla |
| --- | --- |
| Mover / correr | WASD / Shift |
| Apuntar / disparar | Mouse, clic derecho para afinar / clic izquierdo |
| Saltar / esquivar | Espacio / C |
| Recargar | R |
| Elegir arma | 1 a 8, rueda del mouse, o mantener Tab para la rueda de armas |
| Robar o subir a una moto o carro, bajarse, tiendas, campanario, consentir a la mascota | E |
| Girar la cámara isométrica | Q y Shift+Q |
| Acercar o alejar | + y -, o Shift + rueda del mouse |
| Isométrica / tercera persona | V |
| Linterna | L |
| Mapa / menú | M / Esc |

### Mando
Funciona con los mandos que reconoce el navegador. Los de perfil estándar (Xbox, PlayStation, Switch Pro) no necesitan ajustes; en los demás se asigna cada botón en Configuración › Mando.

| Acción | Xbox | PlayStation |
| --- | --- | --- |
| Mover / apuntar | Palanca izquierda / derecha | Igual |
| Disparar / afinar puntería | RT / LT | R2 / L2 |
| Saltar / esquivar / recargar / interactuar | A / B / X / Y | ✕ / ○ / □ / △ |
| Rueda de armas / siguiente arma | LB / RB | L1 / R1 |
| Correr / cambiar vista | L3 / R3 | Igual |
| Linterna / zoom / girar cámara | ↑ / ↓ / ← → | Igual |
| Mapa / pausa | Vista / Menú | Share / Options |

En moto o carro, RT acelera, LT frena, A es el freno de mano y RB dispara.

### Vehículos y celular
En moto o carro, WASD acelera, frena y gira; Espacio es el freno de mano. En celular se camina con el dedo en la mitad izquierda y hay botones para saltar, esquivar, apuntar, disparar y cambiar de arma.

## Mascotas
Shyru (gato) y Mateo (perro) se eligen en el creador, pestaña Mascota. Siguen al personaje, avisan, muerden y encuentran provisiones. Consentirlos devuelve algo de salud. En la calle hay otros perros y gatos.

## Clima y hora
En Configuración › Juego, el clima y la hora pueden seguir los de Villeta en este momento o quedar fijos. El clima viene de Open-Meteo: solo se envían las coordenadas del municipio. Sin internet, el juego usa su propio clima.

## Estructura
- `src/core`: escena, materiales (relieve de superficie y desvanecido de lo que tapa al jugador), modelador, escultor (cuerpos orgánicos), calidad gráfica, luces, posproceso (niebla volumétrica y resplandor), efectos, sonido, cielo, mapa y dibujo
- `src/world`: pueblo, iglesia y plaza
- `src/entities`: personajes (esqueleto de 15 huesos), mascotas, armas, balística, carrocerías, motos y rifle del campanario
- `src/systems`: colisiones, terreno Copernicus, física, historia, estado, oleadas, clima, tela, destrucción, tiendas, ajustes y guardado
- `src/ui`: controles, mando, rueda de armas, menú, creador de personaje y minimapa
- `src/main.js`: arranque y bucle principal (simulación fija a 60 Hz)
- `public`: imágenes del menú y tipografía. Los modelos, el relieve de los materiales y los sonidos se generan por código

## Rendimiento
El juego elige una calidad según la tarjeta gráfica y baja la resolución por momentos si no alcanza los FPS. Si va lento, baja la resolución o apaga la niebla volumétrica, los reflejos o la oclusión ambiental en Configuración › Gráficos. El desenfoque de movimiento y la profundidad de campo se activan y desactivan ahí mismo. Ahí también se ve qué tarjeta usa el navegador; en un portátil con dos, se elige en Windows › Pantalla › Gráficos.

## Pendiente
Los archivos son scripts clásicos que comparten variables globales. El siguiente paso es pasarlos a módulos ES.

## Créditos
Datos del mapa © colaboradores de OpenStreetMap (licencia ODbL). Relieve: Copernicus DEM GLO-30, © DLR/Airbus Defence and Space. Motor gráfico: three.js (licencia MIT). Tipografía: Barlow Condensed, de Jeremy Tribby (licencia SIL OFL 1.1).
