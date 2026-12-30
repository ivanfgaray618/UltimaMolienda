# Villeta: la última molienda

Juego de zombies en 3D ambientado en Villeta, Cundinamarca. Se juega en vista isométrica y se puede cambiar a tercera persona. Antes de empezar creas a tu personaje, mujer u hombre. Trae ocho armas con balística propia que se personalizan en el taller, una historia en cinco capítulos con personajes que conversan, catorce motos y carros que se roban o se compran, mascotas, lluvia, objetos que se rompen, ciclo de día y noche y el relieve real del municipio.

## Ejecutar
Abre `index.html` en el navegador, o usa `npm start` (requiere Node.js). Necesita internet para cargar three.js; el relieve Copernicus DEM GLO-30 de Villeta está incluido localmente. Si el DEM local no está disponible, el juego sigue en terreno plano y muestra el aviso en pantalla.

La primera carga tarda más porque el navegador compila los sombreadores; las siguientes usan su caché.

## Publicar con GitHub Pages
En el repositorio: Settings → Pages → Deploy from a branch → `main` / `(root)`.

## Menú
- **Continuar**: lista de partidas guardadas. Hay un guardado automático y tres manuales (Esc › Guardar partida).
- **Nueva partida**: creador de personaje y comienzo de la historia.
- **Modos**: battle royale, supervivencia y partidas en línea. No tocan la historia ni sus guardados.
- **Configuración**: gráficos (resolución, FPS, sombras, texturas, niebla…), teclas, mando, sonido y juego.
- **Extras**: infectados, finales y créditos.

Las partidas y los ajustes se guardan en el navegador (`localStorage`). Si borras los datos del sitio, se pierden.

## Controles
Todas las teclas de acción se pueden cambiar en Configuración › Controles.

| Acción | Tecla |
| --- | --- |
| Mover / correr | WASD / Shift |
| Apuntar / disparar | Mouse, clic derecho para afinar / clic izquierdo |
| Saltar, pasar por encima de obstáculos y trepar a los techos | Espacio, de frente al obstáculo |
| Esquivar (en el aire, amortigua la caída) | C |
| Agacharse; corriendo, barrerse | Z |
| Acostarse | B |
| Recargar | R |
| Curarse (en los modos) | G |
| Elegir arma | 1 a 8, rueda del mouse, o mantener Tab para la rueda de armas |
| Hablar, robar o subir a una moto o carro, bajarse, tiendas, campanario, consentir a la mascota | E |
| Girar la cámara isométrica | Q y Shift+Q |
| Acercar o alejar | + y -, o Shift + rueda del mouse |
| Cambiar de cámara (isométrica, cenital, tercera, lejana, hombro, primera; en vehículo, capó y cine) | V |
| Nadar rápido / bucear / subir | Shift / C / Espacio |
| Pitar en vehículo | H |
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
| Agacharse / acostarse | ↓ / mantener ↓ | Igual |
| Linterna / zoom / girar cámara | ↑ / mantener ↑ / ← → | Igual |
| Mapa / pausa | Vista / Menú | Share / Options |

En moto o carro, RT acelera, LT frena, A es el freno de mano y RB dispara.

### Resistencia
La barra amarilla se gasta al correr, esquivar, barrerse, saltar, trepar y nadar rápido, y se recupera al bajar el ritmo; agachado o quieto, más rápido. Si se vacía, el personaje queda agotado un momento: no corre ni trepa, y si estaba colgado de un muro se cae. Agachado y acostado se dispara con mejor puntería y los infectados tardan más en notarte. Se puede subir a las casas, pero no a la iglesia, la alcaldía ni los locales del parque.

### Vehículos y celular
En moto o carro, WASD acelera, frena y gira; Espacio es el freno de mano. En celular se camina con el dedo en la mitad izquierda y hay botones para saltar, esquivar, agacharse (mantenido, acostarse), apuntar, disparar y cambiar de arma.

## Modos
- **Battle royale**: 50 personas en solitario, dúo o trío. El bus de la Flota Águila deja a cada equipo en un punto al azar. Se buscan armas de cinco rarezas, curas y escudo en el suelo y en cofres, y una nube va cerrando el mapa. En dúo y trío quien cae puede ser levantado. No se construye. Los rivales los maneja el juego.
- **Supervivencia**: cuatro sobrevivientes cruzan Villeta de refugio en refugio en cuatro etapas y dos dificultades. El juego aprieta o afloja según cómo va el equipo y suelta tres infectados propios del modo: el escupidor, el melcochudo y el trapichero. Al final se llama al bus por radio y hay que aguantar.
- **En línea**: modo libre para 8 personas (encargos, armería, vehículos compartidos y modo pasivo), supervivencia para 4 y battle royale para 12 más rivales del juego. Se entra por partida rápida o con el código de una sala privada.

### Cómo funciona en línea
Las partidas van de navegador a navegador (WebRTC). Quien abre la sala es el anfitrión y su equipo mueve el mundo: si se va, la partida termina. Para encontrarse se usa el servidor público de [PeerJS](https://peerjs.com), un servicio gratuito de terceros sin garantía de disponibilidad. Solo se envían el nombre y el aspecto del personaje, además de lo que pasa en la partida. Como la conexión es directa, las demás personas podrían ver tu dirección IP. Algunas redes de empresas, colegios o celulares la bloquean.

No hay cuentas ni protección seria contra trampas. Para usar un servidor de encuentro propio (`npx peer --port 9000`), cambia `servidor` en `src/systems/red.js`. La plata y las armas del modo libre se guardan en el navegador.

## Historia y personajes
Cada capítulo se divide en etapas: hablar con alguien, buscar algo o resistir una oleada. La gente del pueblo está siempre en su sitio: Valentina (enfermera, cura), Julián (expolicía, reparte munición), Tobías (sacristán), don Efraín (panelero), Sebastián (mecánico, repara vehículos), doña Carmenza (encargo del álbum en el río) y la abuela Rosa. Lo que decides cambia la confianza de cada quien, las pruebas que reúnes y los finales, que son tres.

Con E empiezas a hablar; E, Enter, clic o A en el mando avanzan; los números eligen respuesta. También puedes escribir tus propias preguntas. Las respuestas salen de lo que cada personaje sabe, escrito en `src/systems/dialogos.js`: no es una inteligencia artificial en línea y nada de lo que escribes sale del navegador. No se puede hablar con infectados cerca.

Las escenas de cine y las voces se ajustan en Configuración › Juego.

## Mascotas
Shyru (gato) y Mateo (perro) se eligen en el creador, pestaña Mascota. Siguen al personaje, avisan, muerden y encuentran provisiones. Consentirlos devuelve algo de salud. En la calle hay otros perros y gatos.

## Clima y hora
En Configuración › Juego, el clima y la hora pueden seguir los de Villeta en este momento o quedar fijos. El clima viene de Open-Meteo: solo se envían las coordenadas del municipio. Sin internet, el juego usa su propio clima.

## Estructura
- `src/core`: escena, cámaras y planos de cine, materiales (relieve de superficie y desvanecido de lo que tapa al jugador), modelador, escultor (cuerpos orgánicos), calidad gráfica, luces, posproceso (niebla volumétrica y resplandor), efectos, sonido, cielo, mapa y dibujo
- `src/world`: pueblo, iglesia y plaza
- `src/entities`: personajes (esqueleto de 15 huesos), mascotas, armas, balística, carrocerías, motos, combatientes de los modos, infectados especiales, bus y rifle del campanario
- `src/systems`: colisiones, terreno Copernicus, física, historia, estado, oleadas, clima, tela, destrucción, nado, tiendas, personas, diálogos, misiones, ajustes, guardado, botín, modos (`modos.js`, `royale.js`, `supervivencia.js`, `libre.js`) y red (`red.js`)
- `src/ui`: controles, mando, rueda de armas, HUD, conversaciones, taller, menú, creador de personaje y minimapa
- `src/main.js`: arranque y bucle principal (simulación fija a 60 Hz)
- `public`: imágenes del menú y tipografía. Los modelos, el relieve de los materiales y los sonidos se generan por código

## Rendimiento
El juego elige una calidad según la tarjeta gráfica y baja la resolución por momentos si no alcanza los FPS. Si va lento, baja la resolución o apaga la niebla volumétrica, los reflejos o la oclusión ambiental en Configuración › Gráficos. El desenfoque de movimiento y la profundidad de campo se activan y desactivan ahí mismo. Ahí también se ve qué tarjeta usa el navegador; en un portátil con dos, se elige en Windows › Pantalla › Gráficos.

## Pendiente
Los archivos son scripts clásicos que comparten variables globales. El siguiente paso es pasarlos a módulos ES.

## Créditos
Datos del mapa © colaboradores de OpenStreetMap (licencia ODbL). Relieve: Copernicus DEM GLO-30, © DLR/Airbus Defence and Space. Motor gráfico: three.js (licencia MIT). Conexión en línea: PeerJS (licencia MIT). Tipografía: Barlow Condensed, de Jeremy Tribby (licencia SIL OFL 1.1).
