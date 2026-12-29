let cerro=0;
function capturar(){try{const r=c.requestPointerLock&&c.requestPointerLock();if(r&&r.catch)r.catch(()=>{})}catch(_){}}
function menu(){const op=decir;op('Pausa','Capítulo '+Math.min(cap+1,6)+'. Salud '+Math.max(0,p.h|0)+', munición '+p.m+'.',[
 ['Continuar',capturar],
 ['Controles',()=>{decir('Controles','W, A, S, D: moverte. M: abrir o cerrar el mapa. Shift: correr. Espacio: saltar. Mouse: mirar. Clic derecho: apuntar (puedes caminar despacio). Clic izquierdo: disparar, apuntando o desde la cadera. Esc: menú. En el celular, arrastra a la izquierda para caminar y a la derecha para mirar.',[['Volver',menu]])}],
 ['Ayuda de puntería: '+['ninguna','baja','alta'][ayuda],()=>{ayuda=(ayuda+1)%3;menu()}],
 ['Efectos: '+(efx?'sí':'no'),()=>{efx=!efx;menu()}],
 ['Reiniciar partida',()=>decir('¿Reiniciar?','Se pierde el avance de esta partida.',[['Sí, reiniciar',nuevo],['No, volver',menu]])]]);
 caja.style.bottom='30%';cerro=Date.now()}
document.onpointerlockchange=()=>{if(!document.pointerLockElement&&!pausa)menu()};
addEventListener('keydown',e=>{if(e.mapaHandled||e.key!='Escape')return;if(!pausa)menu();else if(Date.now()-cerro>400&&caja.innerHTML.startsWith('<b>Pausa')){caja.hidden=true;pausa=false}});
const bm=document.createElement('button');bm.textContent='Menú';bm.style.cssText='position:absolute;right:8px;top:56px';bm.onclick=()=>{if(!pausa)menu()};document.getElementById('j').append(bm);
const cruz=document.createElement('div');cruz.style.cssText='position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);color:#fff;font:bold 22px monospace;text-shadow:0 0 3px #000;pointer-events:none';document.getElementById('j').append(cruz);
const sube_=document.createElement('button');sube_.style.cssText='position:absolute;left:8px;top:56px';sube_.onclick=accion;document.getElementById('j').append(sube_);
tecla('Saltar',saltar,8,144);
