# Villeta: la última molienda

Juego de zombies en 3D ambientado en Villeta, Cundinamarca. Se juega en tercera persona con cámara libre y se puede cambiar a isométrica, primera persona y otras. Antes de empezar creas a tu personaje, mujer u hombre. Trae quince armas con balística propia que se personalizan en el taller, una historia de 50 misiones con personajes que conversan, motos, cuatrimotos, patinetas y carros que se roban, se compran y se personalizan, carreras, fútbol, micro, baloncesto, golf, tenis, senderismo, un celular con juegos, edificios a los que se entra, mascotas, lluvia, objetos que se rompen, ciclo de día y noche y el relieve real del municipio.

## Ejecutar
Abre `index.html` en el navegador, o usa `npm start` (requiere Node.js). Funciona sin internet, salvo el clima real, las emisoras de verdad y las partidas en línea; el relieve Copernicus DEM GLO-30 de Villeta está incluido localmente. Si el DEM local no está disponible, el juego sigue en terreno plano y muestra el aviso en pantalla.

La primera carga tarda más porque el navegador compila los sombreadores; las siguientes usan su caché.

## Exportar
Los instalables se arman con `exportar/exportar.js` y quedan en `exportar/salida/`, que no se sube al repositorio.

```
node exportar/exportar.js pc    # instalador y portable de Windows (Electron)
node exportar/exportar.js apk   # APK de Android 8 o superior
```

- **Windows**: pide la tarjeta gráfica dedicada y abre a pantalla completa. F11 cambia a ventana. No va firmado, así que Windows puede mostrar un aviso la primera vez.
- **Android**: corre en el WebView del sistema con la GPU del teléfono, en horizontal y a la tasa de refresco más alta de la pantalla. Necesita el SDK de Android y un JDK.
- **Otro disco**: con `VILLETA_OBRA=G:/carpeta` todo se arma y queda en `G:/carpeta/salida`, sin ocupar el disco del juego.
- **Versión**: sale de `exportar/pc/package.json` para los tres archivos.
- **Llave del APK**: la primera vez se crea `exportar/android/villeta.keystore`. Guárdala: sin ella no se puede instalar una versión nueva encima de la anterior. Para publicar, usa una clave propia con `VILLETA_CLAVE`.

## Publicar con GitHub Pages
En el repositorio: Settings → Pages → Deploy from a branch → `main` / `(root)`.

## Menú
- **Continuar**: lista de partidas guardadas. Hay un guardado automático y tres manuales (Esc › Guardar partida).
- **Nueva partida**: creador de personaje y comienzo de la historia.
- **Modos**: battle royale, supervivencia y partidas en línea. No tocan la historia ni sus guardados.
- **Amigos**: tu código, solicitudes, grupo e invitaciones.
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
| Recargar; con los puños, golpe fuerte | R |
| Culatazo con un arma de fuego, patada con machete o puños | Q |
| Curarse (en los modos) | G |
| Correr a toda | Doble Shift |
| Tinto, panela o combustible | T |
| Alternar entre machete y puños | 1 |
| Elegir arma | 1 a 9, rueda del mouse, o mantener Tab para la rueda de armas |
| Cambiar el aumento de la telescópica | Rueda del mouse, o + y -, mientras apuntas |
| Sostener el pulso con la mira | Shift mientras apuntas |
| Hablar, robar o subir a una moto o carro, bajarse, tiendas, campanario, consentir a la mascota | E |
| Girar la cámara, solo en vista isométrica | Q y Shift+Q |
| Acercar o alejar | + y -, o Shift + rueda del mouse |
| Cambiar de cámara (tercera, lejana, hombro, primera, isométrica, cenital; en vehículo, capó y cine) | V |
| Mirar atrás en un vehículo | Mantener C |
| Nadar rápido / bucear / subir | Shift / C / Espacio |
| Pitar en vehículo | H |
| Caballito / cargar adelante (con el freno levanta la llanta trasera) en moto | Shift / Z |
| Nitro / tiempo lento en carro | Mantener Shift / Z |
| Derrapar en carro | Espacio en la curva |
| Tirarse de un vehículo en marcha | E |
| Cambiar de emisora en vehículo | X |
| Celular | P |
| Linterna | L |
| Aceptar o rechazar una invitación | J / N |
| Mapa / menú | M / Esc |

### Mando
Funciona con los mandos que reconoce el navegador. Los de perfil estándar (Xbox, PlayStation, Switch Pro) no necesitan ajustes; en los demás se asigna cada botón en Configuración › Mando. Al conectarlo sale una tarjeta con los botones, y los avisos del juego pasan a mostrar los de tu mando. La ayuda para apuntar se gradúa en esa misma pantalla.

| Acción | Xbox | PlayStation |
| --- | --- | --- |
| Mover / apuntar | Palanca izquierda / derecha | Igual |
| Disparar / afinar puntería | RT / LT | R2 / L2 |
| Saltar / esquivar / recargar / interactuar | A / B / X / Y | ✕ / ○ / □ / △ |
| Rueda de armas / siguiente arma | LB / RB | L1 / R1 |
| Correr / cambiar cámara / mirar atrás | L3 / R3 / mantener R3 | Igual |
| Agacharse / acostarse | ↓ / mantener ↓ | Igual |
| Linterna / celular / girar cámara | ↑ / mantener ↑ / ← → | Igual |
| Mapa / pausa | Vista / Menú | Share / Options |

En moto o carro, RT acelera, LT frena, A es el freno de mano y RB dispara. En carro, B es el nitro y X el tiempo lento.

### Pelea a mano limpia
Los puños están siempre en la rueda de armas.

- **Combo**: clic izquierdo encadena recto, cruzado, gancho y golpe hacia arriba si no dejas pasar el ritmo.
- **Golpe fuerte**: R. Tumba y rompe la guardia, pero gasta más resistencia.
- **Guardia**: clic derecho. Fija al rival, con un aro que va de verde a rojo según lo que le quede, y cubre golpes de frente. No cubre balas.
- **Esquivar**: C, o Espacio en guardia. Si lo haces justo antes del golpe, el siguiente clic es un contragolpe.
- **Otros**: corriendo se embiste, por la espalda a alguien distraído se le derriba en silencio, y al caído se le pisa.
- **La gente**: pegarle a alguien es delito. Unos huyen y otros responden; a veces también vuelve el conductor al que le quitaste el carro.
- **Apuestas**: al lado del coliseo, Arnulfo Bejarano arma peleas contra tres rivales por $50, $150 y $400. Ganar paga el doble; perder no mata.

### Resistencia
La barra amarilla se gasta al correr, esquivar, barrerse, saltar, trepar y nadar rápido, y se recupera al bajar el ritmo; agachado o quieto, más rápido. Si se vacía, el personaje queda agotado un momento: no corre ni trepa, y si estaba colgado de un muro se cae. Agachado y acostado se dispara con mejor puntería y los infectados tardan más en notarte. Se puede subir a las casas, pero no a la iglesia.

### Armas, miras y consumibles
- **Armas**: a las ocho de siempre se suman revólver, fusil de ráfaga, ametralladora ligera, fusil de tirador, escopeta de dos cañones, ballesta y lanzacohetes. En los modos tienen seis rarezas, de común a mítica.
- **Accesorios**: se ponen en el taller de armas y funcionan de inmediato.
- **Miras**: punto rojo, holográfica, lupa 3×, telescópica de 4× a 12× con telémetro, térmica y visión nocturna. Al apuntar en tercera persona se mira a través de ellas; en Configuración › Controles se puede dejar sobre el hombro. En battle royale las armas raras ya traen mira.
- **Salud y escudo**: vendas, botiquín, bocadillo veleño, aguapanela, guarapo y placa blindada.
- **Energía**: tinto cargado y bloque de panela. La panela también sirve de combustible.

### Cámara
La cámara se queda donde la dejas y no se mueve sola. Si prefieres que en vehículo vuelva detrás, se activa en Configuración › Juego.

### Celular
Se abre con ↑ o P y el juego sigue corriendo: se puede caminar mientras se usa. Se maneja con las flechas o la rueda, clic o Enter para entrar y clic derecho o Retroceso para volver. Trae contactos (taxi, mecánico, droguería a domicilio y lugares), mensajes, cámara con selfi, galería de ocho fotos, mapa, radio, banco y cuatro juegos con récord: Culebra cañera, Bloques de panela, Vía La Vega y Rompecocos.

### Vehículos y pantalla táctil
Hay cerca de noventa vehículos: carros de calle, deportivos, camionetas, de trabajo y un monoplaza, motos de todo tipo y dos cuatrimotos. En la venta de vehículos están por secciones, con su velocidad, arranque y agarre. Gastan combustible. También hay dos bicicletas, que no gastan nada ni hacen ruido pero cansan (Shift para pedalear a fondo), y dos patinetas eléctricas.

- **Motos:** el personaje pasa la pierna, prende de pedal o de botón y se pone el casco; al bajarse se lo quita. Retrocede empujando con los pies, apoya el pie al parar y se inclina en las curvas. Hay caballitos, frenadas sobre la llanta delantera y vueltas en el aire, y los caballitos y saltos largos salen anunciados. El casco reduce el daño en las caídas.
- **Manejo:** cada vehículo usa masa, potencia y resistencia al aire parecidas a las reales. El agarre va por eje, así que se puede derrapar, irse de largo en una curva o frenar mal en piso mojado.
- **Choques:** el daño depende de cuánto cambia la velocidad en el golpe. Uno leve raya; uno fuerte hunde la lata, rompe vidrios y farolas, tuerce la dirección, suelta una llanta o mata el motor. A quienes van adentro también les duele, y en dos ruedas se sale volando.
- **Disparos:** la marca queda donde pega la bala. Se pueden pinchar llantas, romper vidrios, dañar el motor, perforar el tanque o darle a quien maneja.
- **Robo:** cerca del 75 % de los carros parqueados del mapa se pueden robar. Los demás tienen candado, no tienen batería o les falta el motor.
- **Pasajeros:** en supervivencia, battle royale y modo libre, el equipo se sube al mismo vehículo: dos en moto o cuatrimoto y cuatro en carro. Desde los puestos de pasajero se puede disparar, y si el volante queda libre, con E se toma.

En moto o carro, WASD acelera, frena y gira; Espacio es el freno de mano. En celular se camina con el dedo en la mitad izquierda y hay botones para saltar, esquivar, agacharse (mantenido, acostarse), apuntar, disparar y cambiar de arma.

### Carreras
Cada pista tiene un aro azul en la salida. Son siete: villetódromo, autopista, centro, San Cayetano, Tobia, Payandé y Guaduas.

- **Estilo según la hora**: de mañana la ciudad se ve dorada y la policía te persigue en la carrera; de noche hay luces frías, el carro desliza más y corres con un parcero en tu equipo. Se fija en Configuración › Juego › Conducción de carros, donde también se apaga.
- **Nitro**: se recarga derrapando, yendo en rebufo y pasando por un pelo junto al tráfico. En el taller se le mete más.
- **Salida perfecta**: acelera justo antes del «¡Ya!». Si te adelantas mucho, patinas.
- **Pista cerrada**: vallas con flechas tapan cada bocacalle y marcan las curvas, y no hay tráfico ni gente cruzada. Si te sales mucho, vuelves al último punto de control. El tráfico se puede dejar puesto al armar la carrera.
- **Tipos**: carrera, eliminación, radares, peajes, derrape y duelo de cañón.
- **Lista negra**: diez corredores. Al que le ganes te deja su carro.

## Modos
- **Battle royale**: 50 personas en solitario, dúo, trío o escuadrón de 4 o de 5. El bus de la Flota Águila deja a cada equipo en un punto al azar. Se buscan armas de cinco rarezas, curas y escudo en el suelo y en cofres, y una nube va cerrando el mapa. En equipo, quien cae puede ser levantado. No se construye. Los rivales los maneja el juego.
- **Supervivencia**: cuatro sobrevivientes cruzan Villeta de refugio en refugio en cuatro etapas y dos dificultades. El juego aprieta o afloja según cómo va el equipo y suelta tres infectados propios del modo: el escupidor, el melcochudo y el trapichero. Al final se llama al bus por radio y hay que aguantar.
- **En línea**: modo libre para 8 personas (encargos, armería, vehículos compartidos y modo pasivo), supervivencia para 4 y battle royale para 12 más rivales del juego. Se entra por partida rápida o con el código de una sala privada.

### Lobby y chat de voz
Battle royale y supervivencia tienen un lobby con tu personaje y tu equipo de cuerpo entero, donde se escoge tamaño de equipo, ropa, gestos y quién está listo. El chat de voz va directo entre los navegadores del equipo y necesita permiso para usar el micrófono.

### Amigos e invitaciones
En el menú, Amigos muestra un código propio que no cambia. Cuando dos personas se agregan, ven en qué anda la otra, se invitan y arman grupo: el grupo entra junto a donde vaya quien lo lidera. Se puede entrar a una partida en marcha: en supervivencia se toma el lugar de un compañero del juego, en battle royale solo hasta que la nube termina su primer cierre; después se espera en la sala a la siguiente.

El código y la lista se guardan en el navegador: si borras los datos del sitio, cambia el código. Los demás solo te ven conectado mientras tienes el juego abierto.

### Cómo funciona en línea
Las partidas van de navegador a navegador (WebRTC). Quien abre la sala es el anfitrión y su equipo mueve el mundo: si se va, la partida termina. Para encontrarse se usa el servidor público de [PeerJS](https://peerjs.com), un servicio gratuito de terceros sin garantía de disponibilidad. Solo se envían el nombre y el aspecto del personaje, además de lo que pasa en la partida y tu voz si activas el chat de voz. Como la conexión es directa, las demás personas podrían ver tu dirección IP. Algunas redes de empresas, colegios o celulares la bloquean.

No hay cuentas ni protección seria contra trampas. Para usar un servidor de encuentro propio (`npx peer --port 9000`), cambia `servidor` en `src/systems/red.js`. La plata y las armas del modo libre se guardan en el navegador.

## El pueblo
- **Mapa**: 2,6 × 3,6 km de Villeta, hasta las veredas de Payandé, con las calles, quebradas, barrios, comercios y relieve reales. Las casas ocupan la huella real de cada edificio; su fachada es un modelo genérico, salvo las del parque y las calles hechas con fotos.
- **Mapa en pantalla**: con M se abre; se acerca con la rueda, se arrastra y permite poner una marca con ruta. Los lugares tienen iconos y se filtran por tipo. El barrio y la calle se ven siempre arriba a la izquierda, y el nombre entra en grande al cambiar de barrio. Los límites de los barrios son aproximados.
- **Veredas**: Payandé Bajo y Payandé Alto, con dieciséis fincas de potrero cercado, corral y establo, donde vive el ganado. Las vías, las casas y el relieve son reales; las fincas y los límites de cada vereda son aproximaciones del juego.
- **San Cayetano y Puerto Leticia**: hechos a partir de fotos. Los avisos de los negocios son genéricos.
- **Fauna**: dos guacamayas que recorren el pueblo, palomas, gallinazos, garzas, gallinas, vacas, iguanas, mariposas y luciérnagas.
- **Calles**: las que rodean la iglesia y el parque están hechas a partir de fotos. Pasada la esquina de la iglesia la calle baja, como en el pueblo.
- **Interiores**: se entra caminando a las casas y locales, sin pantalla de carga. Los edificios de varios pisos tienen escaleras y todos sus pisos se recorren; los infectados y los rivales también suben. La alcaldía, el hospital, la biblioteca y la plaza de mercado tienen distribución propia. Las casas muy angostas quedan de un piso. Se puede registrar y encontrar plata, munición o botiquines.
- **Almacenes de ropa**: hay vestidor. Te pruebas lo que quieras y pagas al salir.
- **Talleres**: llega con una moto o un carro al anillo amarillo. Color, acabado, franjas, número, rines, vidrios, alerón, defensas, neón, motor, frenos, llantas y blindaje. Las piezas de motor, frenos, llantas y blindaje cambian cómo anda. En modo libre el mecánico guarda hasta seis vehículos entre partidas.
- **Iglesia San Miguel Arcángel, parque, alcaldía y plaza de la panela**: rehechos a partir de fotos. La iglesia tiene nave, altar y bancas.
- **Salto de los Micos**: siete saltos con su poza. Camilo, de Turismo de Villeta, organiza la caminata: se sube por el sendero, se salta al agua y se sigue al de arriba. También hay contrarreloj.
- **Club Payandé**: golf de seis hoyos con reglas y dos caddies. Juanes mide y sugiere palo; Nicolás lee la caída del green. También hay cancha de tenis y piscinas.
- **Club Social**: tenis y piscina, por el barrio Las Acacias.
- **Copa Cabana y Piscina VIP**: discotecas para mayores de 18 años. Tienen música, barra, reservados, gente bailando y un juego de baile al ritmo; la Piscina VIP además tiene piscina, bar al aire libre y portero.
- **Cancha municipal**: el Profe Ramiro arma partidos de once contra once, tiros libres y penaltis.
- **Coliseo**: micro con Yesid Mahecha y baloncesto con Jhon Mosquera: partidos de 5 o de 3, concurso de triples y tiros libres. Antes de cada partido se escogen equipos y uniformes.
- **Carreras**: Villetódromo (vueltas por la autopista) y Autopista a fondo. Contra rivales en tres dificultades o contrarreloj, con premio y mejor tiempo. En línea alguien convoca y quien llegue en vehículo a la salida antes de 30 segundos corre.

En la pausa, Eventos y talleres marca en el mapa el más cercano.

## Historia y personajes
La historia tiene 50 misiones en diez actos. Villeta se queda sin agua en plena sequía, hay quien hace negocio con la escasez, y de esa agua sale lo que termina en la panela. Las misiones piden hablar, buscar, llevar, llegar a tiempo, defender un sitio o resistir una oleada. Los personajes, cargos y empresas de la historia son inventados.

La gente del pueblo está siempre en su sitio: Valentina (enfermera, cura), Julián (expolicía, reparte munición), Tobías (sacristán), don Efraín (panelero), Sebastián (mecánico, repara vehículos), doña Carmenza (encargo del álbum en el río) y la abuela Rosa. Lo que decides cambia la confianza de cada quien, las pruebas que reúnes y los finales, que son tres.

Con E empiezas a hablar; E, Enter, clic o A en el mando avanzan; los números eligen respuesta. También puedes escribir tus propias preguntas. Las respuestas salen de lo que cada personaje sabe, escrito en `src/systems/dialogos.js`: no es una inteligencia artificial en línea y nada de lo que escribes sale del navegador. No se puede hablar con infectados cerca.

Las escenas de cine y las voces se ajustan en Configuración › Juego.

## Mascotas
Mateo (perro), Shyru (gato), Ghost (samoyedo) y Chipi Chipi (gato) se eligen en el creador, pestaña Mascota: una, en parejas o las cuatro. Siguen al personaje, avisan, muerden y encuentran provisiones. Consentirlos devuelve algo de salud. En la calle hay otros perros y gatos.

## Policía
En la historia y en el modo libre, los delitos dan estrellas de búsqueda, de una a cinco: robar un vehículo con alarma o con alguien adentro, atropellar o matar a una persona, usar explosivos en la calle o atacar a un agente. Los infectados no cuentan.

- **Con más estrellas** llegan más patrullas y motos, mejor armadas; después hay retenes y helicóptero.
- **Para escapar** hay que salir de su vista y de la zona de búsqueda del mapa hasta que se apaguen las estrellas.
- **Si te quedas quieto**, te capturan: pagas una multa y sales en la estación.
- **En línea**, cada quien ve solo su propia persecución y quien entra como invitado solo enfrenta agentes a pie.

## Matías y el estadio
El burro Matías ronda la cancha y el coliseo, como lo recuerda el pueblo. Se le puede acariciar y dar panela. El sitio de la cancha sale del contorno que aparece en OpenStreetMap, junto al hospital.

## Clima y hora
En Configuración › Juego, el clima y la hora pueden seguir los de Villeta en este momento o quedar fijos. El clima viene de Open-Meteo: solo se envían las coordenadas del municipio. Sin internet, el juego usa su propio clima.

## Estructura
- `src/core`: escena, cámaras y planos de cine, materiales (relieve de superficie y desvanecido de lo que tapa al jugador), modelador, escultor (cuerpos orgánicos), calidad gráfica, niveles de detalle (`detalle.js`), ahorros de dibujo (`rendimiento.js`), luces, posproceso (niebla volumétrica y resplandor), efectos, sonido, cielo, mapa y dibujo
- `src/world`: pueblo, iglesia, plaza, frentes del parque (`marco.js`), calles hechas con fotos (`calles-datos.js`, `calles.js`), interior de la iglesia (`templo.js`), destinos (`salto.js`, `clubes.js`, `discotecas.js`) veredas (`veredas.js`), San Cayetano (`sancayetano.js`) e interiores (`locales.js`, `sitios.js`, `acabados.js`)
- `src/entities`: personajes (esqueleto de 15 huesos), mascotas, armas, balística, carrocerías, piezas de personalización (`tuneo.js`), motos, pilotaje de motos y casco (`pilotaje.js`), bicicletas (`bicicletas.js`), patinetas (`patinetas.js`), pasajeros (`pasajeros.js`), combatientes de los modos, infectados especiales, bus y rifle del campanario
- `src/systems`: colisiones, terreno Copernicus, física, manejo y choques de vehículos (`choques.js`), historia, estado, oleadas, clima, tela, destrucción, nado, tiendas, personas, diálogos, misiones, ajustes, guardado, botín, modos (`modos.js`, `royale.js`, `supervivencia.js`, `libre.js`), actividades (`actividades.js`, `senderismo.js`, `golf.js`, `tenis.js`, `baile.js`), fútbol y micro (`balon.js`), baloncesto (`baloncesto.js`), equipos y uniformes (`equipos.js`), carreras (`carreras.js`, `nfs.js`, `trazado.js`), chat de voz (`voz.js`), amigos (`amigos.js`) y red (`red.js`)
- `src/ui`: controles, mando, celular (`celular.js`), rueda de armas, HUD, conversaciones, taller de armas y de vehículos, vestidor, menú, creador de personaje y minimapa
- `src/main.js`: arranque y bucle principal (simulación fija a 60 Hz)
- `public`: imágenes del menú y tipografía. Los modelos, el relieve de los materiales y casi todos los sonidos se generan por código; la música y los motores de las motos están en `src/sound`

## Rendimiento
En primera y tercera persona solo se dibuja lo que está de frente, lo que rodea al jugador y lo que proyecta sombra hacia la vista. Lo que queda lejos y sin verse sale de la memoria de video.

Con el menú o el mapa abiertos el dibujo se detiene (en línea no, porque la partida sigue). Lo inmóvil se junta por cuadrantes de 300 m cuando está lejos, y lo que ocuparía menos de un píxel no se dibuja. En Configuración › Gráficos, «Mostrar FPS» enseña llamadas de dibujo, triángulos, mallas y texturas.

**Escalado FSR 1**: en Configuración › Gráficos. Dibuja a menos resolución y la sube con el reescalado abierto de AMD, que corre en cualquier tarjeta. Va de Ultra calidad a Rendimiento.

El juego elige una calidad según la tarjeta gráfica y baja la resolución por momentos si no alcanza los FPS; si con la resolución al mínimo sigue por debajo de 30, baja un escalón de calidad y avisa. Lo repetido se dibuja con `InstancedMesh` por cuadras y fuera de la vista no se dibuja; edificios y vehículos usan `THREE.LOD`, y personas e infectados cambian a mallas más livianas y se animan con menos frecuencia desde unos 35 y 80 m (más o menos según la calidad). Si va lento, baja la resolución o apaga la niebla volumétrica, los reflejos o la oclusión ambiental en Configuración › Gráficos. El desenfoque de movimiento y la profundidad de campo se activan y desactivan ahí mismo. Ahí también se ve qué tarjeta usa el navegador; en un portátil con dos, se elige en Windows › Pantalla › Gráficos.

## Rehacer el mapa
- `herramientas/mundo.py` genera `src/world/villeta-datos.js` y `src/systems/terreno-datos.js` a partir de un GeoJSON de OpenStreetMap, un DEM en GeoTIFF y los edificios y lugares de Overture Maps. Ahí está la lista `BARRIOS`, para corregir o agregar la ubicación de un barrio.
- `herramientas/villeta_blender.py` arma el mismo pueblo en Blender 4.x y lo exporta a GLB y FBX. Necesita `pyproj` y `tifffile` en el Python de Blender; las instrucciones están al comienzo del archivo.

## Materiales
La [guía visual](docs/GUIA-VISUAL-AAA.md) explica cada material, el presupuesto de triángulos y cómo usar paquetes de texturas propios con `herramientas/texturas.py`.

## Radio
En carro o moto, X cambia de emisora. Hay canciones propias en `src/sound` y emisoras reales de Villeta y Bogotá, que suenan por internet desde el servidor de cada una: si la emisora está apagada, no suena. Los nombres de emisoras, equipos y marcas pertenecen a sus dueños y habría que pedir permiso o cambiarlos para vender el juego.

## Pendiente
Los archivos son scripts clásicos que comparten variables globales. El siguiente paso es pasarlos a módulos ES.

## Créditos
Datos del mapa © colaboradores de OpenStreetMap (licencia ODbL). Edificios y lugares: Overture Maps Foundation, con datos de OpenStreetMap, Google Open Buildings, Microsoft, Meta y Foursquare (ODbL, CDLA Permissive 2.0 y Apache 2.0). Relieve: Copernicus DEM GLO-30, © DLR/Airbus Defence and Space. Texturas: Poly Haven y ambientCG (CC0). Motor gráfico: three.js (licencia MIT). Conexión en línea: PeerJS (licencia MIT). Tipografía: Barlow Condensed, de Jeremy Tribby (licencia SIL OFL 1.1).
