var fuego=false,derecho=false,tiro=false;
c.onmousedown=e=>{e.preventDefault();if(e.button==2)derecho=true;if(e.button==0){fuego=tiro=true}};
onmouseup=e=>{if(e.button==2)derecho=false;if(e.button==0)fuego=false};
onkeydown=e=>{const n=e.key.toLowerCase();if(n=='m'&&!e.repeat&&!pausa){e.preventDefault();abrirMapa();return}
 if(mapaVisible&&(n=='m'||n=='escape')){e.preventDefault();e.mapaHandled=true;e.stopImmediatePropagation();cerrarMapa();return}
 if(!pausa){k[n]=1;if(n=='e')accion();if(n==' '&&!e.repeat)saltar();if(n==' '||n.startsWith('arrow'))e.preventDefault()}};
onkeyup=e=>delete k[e.key.toLowerCase()];onblur=()=>{for(const i in k)delete k[i];fuego=derecho=false};
c.oncontextmenu=e=>e.preventDefault();
let giraId=null,gx=0,gy=0;
function mirar(dx,dy){if(modo==2){const f=apunta?.0007:.003;th-=dx*f;incl=Math.max(-1.2,Math.min(.2,incl-dy*f));return}th-=dx*(apunta?.0018:.0035);incl=Math.max(-.6,Math.min(.35,incl-dy*(apunta?.0015:.003)))}
c.onpointerdown=e=>{if(e.pointerType=='mouse'){try{const r=c.requestPointerLock&&c.requestPointerLock();if(r&&r.catch)r.catch(()=>{})}catch(_){}return}
 c.setPointerCapture(e.pointerId);if(e.clientX>c.clientWidth/2){giraId=e.pointerId;gx=e.clientX;gy=e.clientY}else toque={id:e.pointerId,x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY}};
c.onpointermove=e=>{if(e.pointerType=='mouse'){if(pausa)return;mirar(e.movementX,e.movementY);
  borde=document.pointerLockElement?0:e.clientX<c.clientWidth*.07?1:e.clientX>c.clientWidth*.93?-1:0}
 else if(e.pointerId==giraId){mirar((e.clientX-gx)*1.5,e.clientY-gy);gx=e.clientX;gy=e.clientY}else if(toque&&e.pointerId==toque.id){toque.x=e.clientX;toque.y=e.clientY}};
c.onpointerleave=()=>borde=0;
c.onpointerup=c.onpointercancel=e=>{if(e.pointerId==giraId)giraId=null;if(toque&&e.pointerId==toque.id)toque=null};
function tecla(txt,abajo,der,baja){const b=document.createElement('button');b.textContent=txt;b.style.cssText='position:absolute;right:'+der+'px;bottom:'+baja+'px;touch-action:none';b.onpointerdown=abajo;b.onpointerup=b.onpointercancel=b.onpointerleave=()=>{if(txt=='Disparar')fuego=false};document.getElementById('j').append(b)}
tecla('Apuntar',()=>boton=!boton,8,90);tecla('Disparar',()=>fuego=true,8,36);
const laser=new THREE.Mesh(cubo,new THREE.MeshBasicMaterial({color:'#ff2020'}));laser.scale.set(.25,.25,1);S.add(laser);
const punto_=new THREE.Mesh(new THREE.SphereGeometry(1,8,6),laser.material);S.add(punto_);
