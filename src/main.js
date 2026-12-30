/* Arranque. Se prepara el mundo detrás del título y se dibuja un cuadro para que los shaders queden compilados. */
cargarTerreno();ponerPersonas();nuevo();avanzarClima(0,true);enPartida=false;caja.hidden=true;aplicarGraficos();pintarMedidor();
/* Simulación a paso fijo (60 Hz) y dibujo a la tasa del monitor o al límite elegido. En el título la tarjeta descansa. */
const porEsculpir=['criollo','gris','negro'].map(id=>[id,6]);let ultEsc=0,antesT=performance.now(),resto_=0,listo=false,ultDib=0;
(function ciclo(ahora){requestAnimationFrame(ciclo);ahora=ahora||performance.now();const lim=pausa&&!previa.activa&&!tallerV.activa?30:AJ.fps;if(lim&&ahora-antesT<1000/lim-1.5)return;
 const dt=Math.min(.1,Math.max(.001,(ahora-antesT)/1000));antesT=ahora;
 if(!listo){listo=true;dibujar(dt);/* también lo que aún no se ve (cielo, lluvia, muros de cerca): así no hay tirones al cambiar de cámara */if(postListo){R.setRenderTarget(rtEscena);R.compile(S,C);R.setRenderTarget(null)}MENU.classList.remove('cargando');mostrar('titulo');historial=[];return}
 leerMando(dt);if(document.hidden)return;
 if(tallerV.activa){tallerV.dibujar(dt);return}
 if(previa.activa){previa.dibujar(dt);return}
 if(!enPartida&&!MENU.hidden){/* con el título en pantalla se van esculpiendo los animales de la calle, uno por cuarto de segundo */if(porEsculpir.length&&ahora-ultEsc>250){ultEsc=ahora;geoAnimal(...porEsculpir.shift())}else if(ahora-ultEsc>400){const q=personasHistoria.find(q=>!q.cuerpo);if(q){ultEsc=ahora;q.m}}return}
 if(!pausa){resto_+=dt*(ruedaAbierta?.14:1)*60;while(resto_>=1){resto_--;if(congelado>0){congelado--;if(congelado>0){resto_=Math.min(resto_,.99)}continue}if(pausa)break;paso()}alfa=congelado>0?1:resto_}else sonarMotor(null);
 if(!pausa){avanzarCharla(dt);avanzarTarjeta(dt)}avanzarClima(dt);dibujar(dt);marcadores();
 if(pausa)return;vigilarGuardado(dt);vigilarRitmo(dt);if(AJ.verFps&&cuadro%30==0)pintarMedidor()
})();
