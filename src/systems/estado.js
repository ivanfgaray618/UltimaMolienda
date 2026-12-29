let p,z,balas,cajas,cap,pausa=true,t=0,recarga=0;const k={};let toque=null,mira=null;
let th=.47;
function zombi(){const q=cercaDe(350,1100);return q&&{...q,v:1+Math.random()*.6,h:6,sin:[false,false,false,false]}}
function nuevo(){salto=vy=0;modo=0;civ=[];p={x:inicioFlota[0],y:inicioFlota[1],h:100,m:40};th=flota.rotation.y;cap=0;balas=[];z=[];for(let i=0;i<30;i++){const e=zombi();if(e)z.push(e)}
 cajas=[];for(let i=0;i<28;i++){const q=cercaDe(80,1500);if(q)cajas.push({...q,tipo:i%3?'m':'v'})}
 decir('La última molienda','Vuelves a Villeta, la Ciudad Dulce, a buscar a tu abuela. Muévete con WASD, corre con Shift, salta con Espacio y mira con el mouse (haz clic en el juego para capturarlo y Esc para soltarlo). Dispara con clic desde la cadera, o apunta con clic derecho para más precisión. En el celular, arrastra a la izquierda para caminar y a la derecha para mirar. Las cajas amarillas dan munición y las rojas, salud.',[['Empezar',()=>decir('Capítulo 1',capitulos[0][1])]])}
function decir(tit,txt,ops){caja.style.bottom='';tiro=false;pausa=true;borde=0;if(document.exitPointerLock)document.exitPointerLock();toque=mira=null;fuego=derecho=boton=false;for(const i in k)delete k[i];caja.hidden=false;caja.innerHTML='<b>'+tit+'</b><br>'+txt+'<br>';
 (ops||[['Seguir',()=>{}]]).forEach(([n,f])=>{const b=document.createElement('button');b.textContent=n;b.onclick=()=>{caja.hidden=true;pausa=false;f()};caja.append(b)})}
let ayuda=0,incl=-.07,aviso='',avisoT=0;
const tirador=new THREE.Raycaster(),dir=new THREE.Vector3();
function impacto(err){C.updateMatrixWorld();C.getWorldDirection(dir);
 dir.x+=(Math.random()-.5)*err;dir.y+=(Math.random()-.5)*err;dir.z+=(Math.random()-.5)*err;dir.normalize();
 if(ayuda){ let mejor=[0,.035,.09][ayuda],fijo;for(const e of z)for(const h of e.sin[0]&&e.sin[2]?[2]:[5.5,8.2]){const v=new THREE.Vector3(e.x,alturaTerreno(e.x,e.y)+h,e.y).sub(C.position),a=dir.angleTo(v);if(a<mejor){mejor=a;fijo=v.normalize()}}
  if(fijo)dir.lerp(fijo,ayuda==1?.6:1).normalize()}
 const o=C.position,desde=Math.hypot(o.x-p.x,o.z-p.y);let fin=desde;
 while(fin<320){const x=o.x+dir.x*fin,y=o.y+dir.y*fin,w=o.z+dir.z*fin,piso=alturaTerreno(x,w);if(y<piso||(y<piso+30&&!libre(x,w,.5,y>piso+7)))break;fin+=1.5}
 tirador.set(o,dir);tirador.near=desde;tirador.far=fin;
 const lista=[];for(const e of [...z,...civ]){const m=vivos.get(e);if(m&&Math.hypot(e.x-p.x,e.y-p.y)<330){m.updateMatrixWorld(true);lista.push(m)}}
 for(const h of tirador.intersectObjects(lista,true)){let n=h.object,parte,limbo,visible=true;
  while(n){if(!n.visible)visible=false;if(n.userData.parte){parte=n.userData.parte;limbo=n.userData.limbo}if(n.userData.zombi&&visible)return{e:n.userData.zombi,parte,limbo,punto:h.point};n=n.parent}}
 const v=new THREE.Vector3(),q=new THREE.Vector3();
 let cerca_,dc=fin;for(const e of z)for(const h of e.sin[0]&&e.sin[2]?[2]:[2.5,5.5,8.2]){v.set(e.x,alturaTerreno(e.x,e.y)+h,e.y);const d=q.copy(v).sub(o).dot(dir);if(d>desde&&d<dc&&tirador.ray.distanceToPoint(v)<2.2){dc=d;cerca_=e}}
 if(cerca_)return{e:cerca_,parte:'torso',punto:o.clone().addScaledVector(dir,dc)};
 return{punto:o.clone().addScaledVector(dir,fin)}}
