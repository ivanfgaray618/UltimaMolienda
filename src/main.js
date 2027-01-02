/* Arranque. Se prepara el mundo detrás del título y se dibuja un cuadro para que los shaders queden compilados. */
terminarLocales();ponerTalleres();ponerCarreras();cargarTerreno();ponerPersonas();nuevo();avanzarClima(0,true);enPartida=false;caja.hidden=true;aplicarGraficos();pintarMedidor();
/* Simulación a paso fijo (60 Hz) y dibujo a la tasa del monitor o al límite elegido. En el título la tarjeta descansa. */
const porEsculpir=['criollo','gris','negro'].map(id=>[id,6]);let ultEsc=0,antesT=performance.now(),resto_=0,listo=false,ultDib=0;
/* Avanza la partida el tiempo que pasó. En línea no se detiene con el menú abierto. */
function simular(dt){const L=enRed();resto_+=dt*(ruedaAbierta&&!L?.14:1)*ritmoV()*ritmoNfs()*60;while(resto_>=1){resto_--;if(congelado>0){congelado--;if(congelado>0){resto_=Math.min(resto_,.99);if(!L)continue}else if(!L)continue}if(pausa&&!enRed()||!enPartida&&L)break;paso();pasoRed()}alfa=congelado>0&&!L?1:Math.min(1,resto_)}
/* Lo último de la carga, un paso por cuadro para que la rueda no se trabe: primer cuadro, shaders de lo que aún no se ve (cielo, lluvia, muros
   de cerca), un giro completo para subir texturas y mallas a la tarjeta, y los animales que acompañan. Así no hay tirones al empezar. */
const arranque=(function*(){yield;dibujar(1/60);yield;if(postListo){R.setRenderTarget(rtEscena);R.compile(S,C);yield;const q=C.quaternion.clone();for(let i=0;i<6;i++){C.rotation.set(0,i*1.047,0,'YXZ');C.updateMatrixWorld();R.setRenderTarget(rtEscena);R.render(S,C);yield}C.quaternion.copy(q);C.updateMatrixWorld();R.setRenderTarget(null)}for(const id of mascotasDe(personaje.mascota)){geoAnimal(id,11);yield}})();
(function ciclo(ahora){requestAnimationFrame(ciclo);ahora=ahora||performance.now();const lim=pausa&&!previa.activa&&!lobby3d.activa&&!tallerV.activa&&!tallerA.activa?30:AJ.fps;if(lim&&ahora-antesT<1000/lim-1.5)return;
 const dt=Math.min(.1,Math.max(.001,(ahora-antesT)/1000));antesT=ahora;
 if(!listo){const q=arranque.next();if(!q.done)return;listo=true;cargaP.fin();MENU.classList.remove('cargando');mostrar('titulo');historial=[];return}
 leerMando(dt);if(document.hidden)return;avanzarDetalle();const sigue=pausa&&enPartida&&enRed();if(sigue)simular(dt);
 if(tallerA.activa){tallerA.dibujar(dt);return}
 if(tallerV.activa){tallerV.dibujar(dt);return}
 if(previa.activa){previa.dibujar(dt);return}
 if(lobby3d.activa){lobby3d.dibujar(dt);return}
 if(!enPartida&&!MENU.hidden){/* con el título en pantalla se van esculpiendo los animales de la calle, uno por cuarto de segundo */if(porEsculpir.length&&ahora-ultEsc>250){ultEsc=ahora;geoAnimal(...porEsculpir.shift())}else if(ahora-ultEsc>400){const q=personasHistoria.find(q=>!q.cuerpo);if(q){ultEsc=ahora;q.m}}return}
 if(!pausa)simular(dt);else if(!sigue)sonarMotor(null);if((!pausa||mapaVisible||!MENU.hidden)&&!sigue&&pausaQuieta())return;
 if(!pausa){avanzarCharla(dt);avanzarTarjeta(dt)}avanzarClima(dt);dibujar(dt);marcadores();
 if(pausa)return;vigilarGuardado(dt);vigilarRitmo(dt);if(AJ.verFps&&cuadro%30==0)pintarMedidor()
})();
