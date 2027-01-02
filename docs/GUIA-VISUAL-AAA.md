# Guía visual: materiales, modelos y rendimiento

Cómo se logra el aspecto de *Villeta: la última molienda*, qué está hecho, dónde vive en el código y qué falta para acercarse a un acabado AAA. Sirve para dos cosas: mantener un mismo criterio al agregar arte y tener listo el paso a otro motor (Unity HDRP o Unreal) si algún día se da.

**Escala:** 5 unidades = 1 m. **Motor:** three.js r128 sobre WebGL 2, sin compilación. **Regla de la casa:** el juego se abre con doble clic, así que las texturas van incrustadas en un `.js`.

## 1. Cómo se arma un material

Todos salen de `vestir()` en `src/core/materiales.js`, que amplía el material PBR estándar de three.js. Cada opción activa una capa:

| Opción | Qué agrega |
| --- | --- |
| `tipo`, `esc`, `fue`, `man` | Textura base, escala, fuerza del relieve y manchas |
| `cuerpo` | Tela, dril, cuero, piel, piel muerta, pelo, ojos y metal, elegidos por vértice |
| `musgo` / `suelo` | Mezcla por altura con musgo y barro |
| `oxido` | Costra de óxido, de 0 a 1 |
| `muro` | Escurridos, humedad en el zócalo y pañete caído que deja ver el ladrillo |
| `charcos` | Grietas, parches, aceite, agua y reflejo |
| `pelaje` | Pelo por capas |

Los objetos no necesitan UV: la textura se proyecta desde los tres ejes (triplanar) y solo se leen los planos que pesan.

### Formato de las texturas

Dos imágenes de 512 px por tipo, que se repiten sin costura:

| Imagen | Canales |
| --- | --- |
| `n` | R y G = normal en convención OpenGL · B = rugosidad centrada en 0,5 |
| `a` | Luminancia del albedo sin sombras grandes, centrada en 0,55 |

El color lo pone el juego. Así una sola textura de tela sirve para todas las camisas.

## 2. Recetas por material

### Tela
- **Objetivo:** tejido visible de cerca, sin brillo plástico.
- **Aquí:** jersey de algodón para camisas; dril aparte para jeans, con costura lateral, puntada doble y desgaste en la rodilla.
- **Rugosidad:** 0,8 a 0,95. Si una tela brilla, el valor está mal, salvo que esté mojada.

### Cuero
- **Objetivo:** grano fino y filos gastados.
- **Aquí:** el desgaste se calcula con la curvatura: en los bordes el cuero se aclara y se vuelve más áspero.
- **Rugosidad:** 0,4 a 0,6.

### Piel viva
- **Objetivo:** que no parezca cera ni plástico.
- **Aquí:** poros, tono irregular, dispersión de luz bajo la piel aproximada, zonas de grasa (frente, nariz, mentón) y mejillas mates. Al esforzarse aparecen gotas de sudor.
- **Rugosidad:** 0,5 de base; 0,36 donde hay grasa; 0,24 con sudor.

### Piel muerta
- **Objetivo:** que un infectado se reconozca por la piel, no solo por la sangre.
- **Aquí:** menos saturación, tinte verdoso, livideces moradas en las partes bajas, venas oscuras y contraste entre zonas resecas (0,92) y húmedas (0,2).
- **Regla:** sin dispersión cálida. La sangre que no circula no deja pasar luz roja.

### Roca y suelo
- **Objetivo:** que las piezas parezcan parte del terreno.
- **Aquí:** proyección triplanar y mezcla **por altura**, no por transparencia: el barro llena primero las grietas y el musgo cubre las caras de arriba. En pendientes fuertes el suelo cambia a roca.

### Metal y óxido
- **Objetivo:** que metal y óxido respondan distinto a la luz.
- **Aquí:** donde hay óxido, el valor metálico baja a 0 y la rugosidad sube a 0,94. El óxido no es metal: si se deja metálico, se ve pintado.

### Mojado
La lluvia oscurece lo que mira al cielo y reduce la rugosidad. En las calles crecen charcos con reflejo y ondas.

## 3. Mask Map de Unity HDRP

Unity HDRP guarda cuatro mapas en una sola imagen:

| Canal | Contenido | Equivale aquí a |
| --- | --- | --- |
| R | Metálico | `metalness` del material o del vértice |
| G | Oclusión ambiental | Oclusión en pantalla y sombreado por vértice |
| B | Máscara de detalle | Segunda octava de relieve |
| A | Suavidad = 1 − rugosidad | Canal B de la imagen `n`, invertido |

**Al pasar texturas a HDRP:**
1. Invierte la rugosidad para obtener la suavidad.
2. Importa el Mask Map y los normales **sin sRGB**. Solo el albedo lleva sRGB.
3. Revisa el canal verde del normal: Unity usa OpenGL (Y+); Unreal usa DirectX (Y−).
4. Usa *Layered Lit* con mezcla por altura para roca, musgo y barro.
5. Para la piel viva, un *Diffusion Profile*; para la muerta, otro con radio menor y sin rojo.

El importador también entiende un Mask Map: basta que el archivo tenga `mask` en el nombre.

## 4. De dónde salen las texturas

El repositorio es público: lo que se suba aquí se está redistribuyendo. Por eso solo incluye material CC0.

| Fuente | Para qué sirve | ¿Se puede subir al repositorio? |
| --- | --- | --- |
| [Poly Haven](https://polyhaven.com) | Rocas, telas, metales, maderas | Sí, CC0. **En uso** |
| [ambientCG](https://ambientcg.com) | Cuero, tejidos, metal oxidado | Sí, CC0. **En uso** |
| LotPixel | Cuero, telas, superficies orgánicas | No: su licencia prohíbe redistribuir las texturas sueltas |
| Texturing.xyz | Piel humana | No: de pago |
| 3D Scan Store | Cabezas y cuerpos escaneados | No: de pago |
| Quixel Megascans | Rocas, suelos, materiales | No: atada a la cuenta de quien la descarga |

Confirma la licencia vigente antes de comprar o publicar; las condiciones cambian.

### Usar un paquete comprado

1. Pon los mapas en una carpeta por tipo: `mis-texturas/cuero/`, `mis-texturas/piedra/`…
2. Ejecuta (necesita Python con Pillow y numpy):

   ```
   python herramientas/texturas.py mis-texturas cuero
   ```

3. Abre el juego. `src/core/texturas-datos.js` ya trae la textura nueva.
4. **No subas ese archivo** si la licencia no permite redistribuir.

Los ajustes de cada tipo (recorte, fuerza, contraste) y su procedencia están en `herramientas/texturas.json`. La piel usa hoy un relieve hecho por código: es el primer lugar donde un escaneo real se notaría.

## 5. Presupuesto de triángulos

| Pieza | Meta | Hoy |
| --- | --- | --- |
| Protagonista | 20.000 a 50.000 | 43.000 a 48.000 |
| Gente del pueblo | 20.000 a 50.000 | 36.600 |
| Infectados | 20.000 | 17.500 a 20.700 |
| Burro Matías | 50.000 por pieza | 10 piezas, unos 503.000 |

Son valores con «Modelos de personajes» en Altos. En Medios bajan alrededor de un tercio.

- La cabeza y las manos se llevan la malla más fina.
- Lejos se usa una copia liviana. Quien tenga más de 20.000 triángulos la necesita.
- Matías se esculpe en un hilo aparte al acercarse al estadio; mientras tanto se ve su copia liviana.

## 6. Miras

Cada una tiene su óptica en `src/entities/miras.js` y sus números en `src/entities/arsenal.js`.

| Mira | Aumento | Qué la hace distinta |
| --- | --- | --- |
| Punto rojo | 1,2× | Apunta más rápido; caminar casi no abre el tiro |
| Holográfica | 1,4× | El aro cambia de color sobre un blanco; aguanta la ráfaga |
| Lupa | 3× | Rayas que miden la distancia por el ancho de los hombros |
| Telescópica | 4×, 8× y 12× | Aumento con la rueda, telémetro, pulso con Shift |
| Térmica | 2,5× | Los cuerpos brillan entre niebla y oscuridad |
| Visión nocturna | 2× | Amplifica la luz e ilumina en infrarrojo; de día encandila |

**Regla:** la bala sale por el centro de la retícula. Toda mira nueva debe cumplirla y aportar una función propia, no solo más aumento.

## 7. Dibujar solo lo que se ve

En primera y tercera persona el pueblo se divide en cuadras de 32 m (`src/core/modelador.js`):

- **Se dibujan** las cuadras de frente, con un margen para que nada aparezca en el borde al girar.
- **También** las que están pegadas al jugador y las que proyectan su sombra hacia la vista.
- **Lo demás** no se envía a la tarjeta gráfica.
- **Memoria:** la geometría que pasa unos 25 segundos lejos y sin verse se descarga, y vuelve sola.

En isométrica se dibuja todo el entorno, porque todo está a la vista.

Medido en el mismo punto y con la misma dirección, antes y después:

| Vista | Llamadas de dibujo | Triángulos |
| --- | --- | --- |
| Tercera persona | 424 → 164 | 11,4 → 2,0 millones |
| Primera persona | 422 → 297 | 11,0 → 4,1 millones |
| Isométrica | 162 → 189 | 1,9 → 1,9 millones |

El ahorro depende de hacia dónde se mire: hacia el centro del pueblo se han visto hasta 7,6 millones. Decidir qué se ve cuesta en promedio 1,1 ms, solo cuando la cámara gira o avanza lo suficiente.

### Ahorros de `rendimiento.js`

- **Matrices:** solo se recalculan las de lo que se movió.
- **Cuadrantes:** lo inmóvil que comparte material se junta por cuadrantes de 300 m. Se usan a más de 260 m; de cerca vuelve la pieza original.
- **Tamaño en pantalla:** lo que ocuparía menos de un par de píxeles no se envía.
- **Sombras:** una luz apagada no dibuja sombra, y lo que cae fuera del cuadro de sombra se descarta.
- **Pausa:** con el menú o el mapa abiertos no se dibuja.

Calidad alta, misma vista y mismo equipo:

| Lugar | Llamadas | Tiempo por cuadro |
| --- | --- | --- |
| Puerto Leticia | 1.744 → 730 | 22,7 → 11,1 ms |
| Calle del centro | 1.166 → 517 a 933 | 23,0 → 13,8 ms |
| Parque | 504 → 383 | 16,7 → 13,2 ms |
| Payandé | 287 → 223 | 13,7 → 10,3 ms |
| San Cayetano | 803 → 512 | 15,0 → 13,1 ms |

**Regla:** para algo inmóvil nuevo usa `apoyarEnTerreno` y un material compartido; así entra solo en los cuadrantes. Si se mueve, ponle `userData.movil=true`.

## 8. Luz e imagen

Sombras del sol y faros, niebla volumétrica, oclusión y rebote de luz en pantalla, reflejo en charcos, profundidad de campo, resplandor, curva fílmica ACES y suavizado FXAA. Todo se apaga por separado en Configuración › Gráficos.

## 9. Diez técnicas para vehículos y objetos duros

Así se ven hoy motos, carros, bicicletas, cuatrimotos y patinetas. Sirven igual para un arma, un electrodoméstico o una máquina.

| Técnica | Qué aporta | Dónde está | Cómo usarla |
| --- | --- | --- | --- |
| Biseles | El filo recoge luz y la pieza deja de verse recortada | `Molde.caja` (opción `b`), `geoPerfil` | Bisel de 0,1 a 0,5 unidades. Ninguna arista visible de cerca va en 90° |
| PBR | Cada material responde distinto a la luz | `molde(acabado)` y `ACABADO` | Un acabado por pieza: pintura, cromo, metal, goma, plástico, cuero, vidrio o luz |
| Mapa de normales | Grano y rayones sin más triángulos | `vestir()`, capa `vehiculo` | Goma y cuero con grano, metal cepillado y escamas en la pintura. Lo que cambia la silueta se modela |
| Instancias | Lo repetido se dibuja una sola vez | `manojo()` en `src/core/modelador.js` | Para más de unas diez copias iguales. Lo que se mueve por separado no va aquí |
| HDRI | El metal tiene qué reflejar | `actualizarEntorno()` en `src/core/luces.js` | Agrega el material a `conEntorno`. Es un cielo generado que cambia con la hora y las nubes, no una foto |
| Sombras | Asientan el objeto en el suelo | `castShadow` y `receiveShadow`; sol, faro y mapa de sombras | Las piezas menudas no proyectan sombra |
| Oclusión ambiental | Oscurece juntas y huecos | `hornearAO()` en `src/entities/carroceria.js`, más la de pantalla en `src/core/post.js` | `unir()` la calcula una vez y la guarda en el vértice (`aMat.z`) |
| Resplandor (*bloom*) | Faros, testigos y neón alumbran | `src/core/post.js` | Acabado `luz`, con color por encima de 1. Solo lo que emite luz debe pasar el umbral |
| Luz volumétrica | El haz del faro se ve en la niebla | `matNiebla` en `src/core/post.js` | El faro y seis luces cercanas entran solos; se registran en `fuentes` |
| Reflejos | La laca brilla aparte de la pintura | Capa `vehiculo` (barniz) y `reflejar()` para el piso mojado | El barniz solo cubre la pintura. Goma y cuero no lo llevan |

**Receta corta para un vehículo nuevo**

1. Arma cada pieza con `molde(acabado)` y biseles; júntalas con `unir()`, que hornea la oclusión.
2. Usa `matVehiculo`. Ya trae escamas, grano, filos gastados, polvo abajo y barniz.
3. Deja aparte lo que gira: ruedas, manubrio y pedales.
4. Registra masa, potencia y agarre en `REALES_V`, en `src/systems/choques.js`.
5. Míralo al mediodía, de noche con el faro prendido y mojado.

## 10. Lista de revisión para arte nuevo

- [ ] La rugosidad varía dentro de la pieza.
- [ ] Nada es metálico a medias: 0 o 1, salvo transiciones finas.
- [ ] El albedo no trae sombras pintadas ni negro o blanco puros.
- [ ] El tamaño del detalle es real (5 unidades = 1 m).
- [ ] Se ve bien de día, de noche y mojado.
- [ ] Tiene versión lejana si pasa de 20.000 triángulos.
- [ ] La procedencia y la licencia quedaron anotadas en `herramientas/texturas.json`.
- [ ] Se midió el costo antes y después.

## 11. Lo que falta

| Mejora | Por qué | Dificultad |
| --- | --- | --- |
| Piel escaneada | El relieve actual es procedural | Baja, si se compra el paquete |
| Texturas de 1024 px para primer plano | 512 px se queda corto en los planos de conversación | Baja; aumenta la descarga |
| Animación capturada | Hoy todo se anima por código | Alta |
| Oclusión por edificios | Se descarta lo que está detrás de la cámara, no lo que tapa una pared | Media |
| Iluminación global real | WebGL no tiene trazado de rayos | Requiere cambiar de motor |

Un acabado AAA completo exige también un equipo de arte y un motor con esas funciones. Esta base reduce la distancia; no la elimina.
