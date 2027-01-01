let p,z,cajas,cap,pausa=true,t=0,recarga=0;const k={};let toque=null,mira=null;
let th=.47,alfa=1;
/* Posición interpolada entre dos ticks de simulación, para que se vea fluido a cualquier tasa de refresco. */
const ix=o=>o.px===undefined||Math.abs(o.x-o.px)>25?o.x:o.px+(o.x-o.px)*alfa,iy=o=>o.py===undefined||Math.abs(o.y-o.py)>25?o.y:o.py+(o.y-o.py)*alfa;
function crearInfectado(q,tipo=tipoZombi()){const T_=TIPOS_Z[tipo];return{...q,tipo,v:azarE(...T_.v),h:T_.h,sin:[false,false,false,false],kx:0,ky:0,fase:Math.random()*9,espera:azarE(200,500)|0}}
function zombi(){if(act&&act.paz)return null;const q=cercaDe(240,900);return q&&crearInfectado(q)}
let enPartida=false;
function limpiarMundo(){cerrarCarrera();if(typeof limpiarPolicia=='function')limpiarPolicia();if(p)p.gps=null;registrados.clear();if(typeof limpiarModo=='function'&&!enHistoria())limpiarModo();if(typeof plano!='undefined'){plano=null;secuencia=null;olaViva=false;filaT.length=0;tarjetaT=0;tarjeta_.hidden=charlaP.hidden=cineP_.hidden=true;charla.activa=false;document.body.classList.remove('en-cine')}finCap=false;salto=vy=0;voltereta=recarga=recargando=0;congelado=0;modo=0;civ=[];if(typeof cadaveres!='undefined'){for(const q of cadaveres)S.remove(q.m);cadaveres.length=0;for(const q of lanzados)S.remove(q.m);lanzados.length=0;for(const q of fuegos)q.n=1;balas.length=tareas.length=0;restaurarCosas()}}
function nuevo(){limpiarMundo();if(act)acabarAct();tJugado=ultAuto=0;enPartida=true;
 p={x:inicioFlota[0],y:inicioFlota[1],h:100,vx:0,vy:0,plata:350,bajas:0,arma:'pistola',armas:{},carg:{},mun:{},moto:null,aire:100,est:100,acc:{},accT:{},curas:{venda:2,bocadillo:1,bloque:1},escudo:0,mis:misNueva()};rearmarTodo();darArma('machete');darArma('pistola',36);darArma('molotov',2);
 th=flota.rotation.y;hora=.765;cap=0;adoptar(personaje.mascota);poblarMotos();z=[];for(let i=0;i<34;i++){const e=zombi();if(e)z.push(e)}poblarVictimas(true);
 cajas=[];for(let i=0;i<34;i++){const q=cercaDe(60,1500);if(q)cajas.push({...q,tipo:cajaAzar(i)})}
 decir('La última molienda','Vuelves a Villeta, la Ciudad Dulce, a buscar a tu abuela. '+textoControles(),[['Empezar',rodarIntro]])}
/* Cajas: munición, salud, plata y, a veces, un arma nueva. */
function cajaAzar(i){return['m','v','m','p','v','m','a'][i%7]}
function abrirCaja(o){sonar('dinero');for(let i=0;i<10;i++)brasas.echar(o.x,pisoEn(o.x,o.y,o)+4,o.y,{vx:azarE(-.2,.2),vy:azarE(.1,.5),vz:azarE(-.2,.2),color:colorCaja[o.tipo],luz:2,tam:.7,vida:30,grav:.02});avisoT=110;
 if(o.tipo=='v'){if(p.h<75||!p.curas){p.h=Math.min(100,p.h+35);aviso='+35 de salud'}else surtirCura(azarCura())}else if(o.tipo=='p'){const n=40+(Math.random()*8|0)*10;p.plata+=n;aviso='+'+pesos(n)}
 else if(o.tipo=='a'){const f=ORDEN_ARMAS.filter(q=>!p.armas[q]&&!((MIN_A[q]||0)>2));if(f.length){const id=f[Math.random()*f.length|0];darArma(id);p.arma=id;recargando=0;aviso='Encontraste: '+ARMAS[id].n}else{p.plata+=200;aviso='+'+pesos(200)}}
 else{const l=ORDEN_ARMAS.filter(q=>p.armas[q]&&ARMAS[q].paq),n=ARMAS[p.arma].paq?p.arma:l[Math.random()*l.length|0];p.mun[n]+=ARMAS[n].paq;aviso='+'+ARMAS[n].paq+' '+ARMAS[n].n}}
const colorCaja={m:'#ffc21a',v:'#ff4a4a',p:'#4adf7a',a:'#5ab8ff'};
function decir(tit,txt,ops){caja.style.bottom='';tiro=false;pausa=true;if(document.exitPointerLock)document.exitPointerLock();toque=fuego=derecho=boton=false;for(const i in k)delete k[i];caja.hidden=false;caja.innerHTML='<b>'+tit+'</b><br>'+txt+'<br>';
 (ops||[['Seguir',()=>{}]]).forEach(([n,f])=>{const b=document.createElement('button');b.textContent=n;b.onclick=()=>{caja.hidden=true;pausa=false;f()};caja.append(b)})}
let ayuda=AJ.ayuda,incl=-.07,aviso='',avisoT=0;
const tirador=new THREE.Raycaster(),dir=new THREE.Vector3(),_po=new THREE.Vector3(),_pv=new THREE.Vector3(),_pq=new THREE.Vector3();
let cursorX=0,cursorY=0,miraIso=null;
/* Primer cuerpo que toca el rayo de "tirador": se prueba contra las cápsulas de cada hueso, sin recorrer triángulos. */
const _ca=new THREE.Vector3(),_cb=new THREE.Vector3(),_cr=new THREE.Vector3(),_cs=new THREE.Vector3();
function cuerpoEnRayo(lista){let mejor=null,dm=tirador.far;for(const m of lista){const u=m.userData;for(const [n,a,b,r,parte,limbo] of CAPSULAS){const h=u.h[n];if(limbo!==undefined&&u.ext[limbo].scale.x<.01||n=='cabeza'&&h.scale.x<.01)continue;_ca.set(...a).applyMatrix4(h.matrixWorld);_cb.set(...b).applyMatrix4(h.matrixWorld);const R_=r*u.escala*(parte=='torso'?1:1.1),d2=tirador.ray.distanceSqToSegment(_ca,_cb,_cr,_cs);if(d2>R_*R_)continue;const d=_cr.distanceTo(tirador.ray.origin)-Math.sqrt(R_*R_-d2);if(d<tirador.near-1||d>=dm)continue;dm=d;mejor={e:u.dueno,parte,limbo,punto:tirador.ray.at(Math.max(0,d),new THREE.Vector3())}}}return mejor}
function mallasCerca(origen,direccion,ancho,lejos){const l=[];for(const e of[...z,...civ,...mallasEnemigas()]){const m=e.m||vivos.get(e);if(!m||!m.userData.h)continue;_pv.set(e.x,pisoEn(e.x,e.y,e)+(e.alto||0)+5,e.y);const a=_pq.copy(_pv).sub(origen).dot(direccion);if(a>-8&&a<lejos&&tirador.ray.distanceToPoint(_pv)<ancho){m.userData.dueno=e;m.updateMatrixWorld(true);l.push(m)}}return l}
/* Lo que hay bajo el cursor en la vista isométrica: un infectado o un punto del relieve. */
function mirarIso(){CIso.updateMatrixWorld();tirador.setFromCamera({x:cursorX,y:cursorY},CIso);tirador.near=0;tirador.far=1500;const o=tirador.ray.origin,d=tirador.ray.direction,r=cuerpoEnRayo(mallasCerca(o,d,9,1500));if(r&&!r.e.civil)return r;
 /* Enganche: si el cursor queda pegado a un infectado (o la cámara se corre bajo el cursor), cuenta como apuntarle. */
 let cerca=[2.6,4.5,6.5][ayuda],pegado;for(const e of apuntables()){if(!(e.h>0))continue;_pv.set(e.x,pieDe(e)+(tendido(e)?2:6),e.y);const l=tirador.ray.distanceToPoint(_pv);if(l<cerca){cerca=l;pegado={e,parte:'torso',punto:_pv.clone()}}}if(pegado)return pegado;
 let h=alturaTerreno(p.x,p.y),x,z_;for(let i=0;i<7;i++){const a=(h-o.y)/d.y;x=o.x+d.x*a;z_=o.z+d.z*a;h+=(alturaTerreno(x,z_)-h)*.8}return{punto:_po.set(x,h,z_).clone(),suelo:true}}
function puntoMira(){if(enIso())return miraIso?miraIso.punto:new THREE.Vector3(p.x+Math.sin(th)*60,0,p.y+Math.cos(th)*60);const d=60+Math.max(-.4,Math.min(.4,incl))*160;return new THREE.Vector3(p.x+Math.sin(th)*d,0,p.y+Math.cos(th)*d)}
/* Trayectoria del disparo. En isométrico sale del jugador hacia el cursor; en tercera persona, del centro de la cámara. */
function impacto(err,alcance=320){let desde=0;const o=new THREE.Vector3(),iso=enIso();
 if(iso){o.set(p.x,pisoEn(p.x,p.y,p)+salto+(p.moto?7:6.6-bajaOjos()*.85),p.y);const m=miraIso;if(m&&m.e&&m.e.h>0)dir.copy(m.punto).sub(o).normalize();else{const q=puntoMira();dir.set(q.x-o.x,0,q.z-o.z);const l=dir.length()||1;dir.y=Math.max(-.6,Math.min(.6,(alturaTerreno(q.x,q.z)+5.6-o.y)/l))*l;dir.normalize();
   /* corrige la altura si hay un infectado alineado, aunque esté más arriba o más abajo en la ladera */
   let mejor=ayuda==2?.14:ayuda?.09:.055,f;for(const e of apuntables()){const ex=e.x-o.x,ez=e.y-o.z,d=Math.hypot(ex,ez);if(d>alcance||d<1)continue;const a=Math.abs(Math.atan2(ex*dir.z-ez*dir.x,ex*dir.x+ez*dir.z));if(a<Math.max(mejor,2.2/d)){mejor=a;f=e}}if(f)dir.set(f.x-o.x,pieDe(f)+(tendido(f)?2:6)-o.y,f.y-o.z).normalize()}}
 else{C.updateMatrixWorld();C.getWorldDirection(dir);o.copy(C.position);desde=modo==2?0:Math.hypot(o.x-p.x,o.z-p.y)}
 dir.x+=(Math.random()-.5)*err*2;dir.y+=(Math.random()-.5)*err*(iso?.7:2);dir.z+=(Math.random()-.5)*err*2;dir.normalize();
 if(ayuda&&!iso){let mejor=[0,.035,.09][ayuda],fijo;for(const e of apuntables())for(const h of tendido(e)?[2]:[5.5,8.2]){const v=new THREE.Vector3(e.x,pieDe(e)+h,e.y).sub(o),a=dir.angleTo(v);if(a<mejor){mejor=a;fijo=v.normalize()}}if(fijo)dir.lerp(fijo,ayuda==1?.6:1).normalize()}
 let fin=desde,pared=false,suelo=false;while(fin<desde+alcance){const x=o.x+dir.x*fin,y=o.y+dir.y*fin,w=o.z+dir.z*fin,piso=pisoEn(x,w);if(y<piso){suelo=true;break}if(!dentro(x,w)||tapaBala(x,y,w,piso)){pared=true;break}fin+=1.5}
 tirador.set(o,dir);tirador.near=desde;tirador.far=fin;const r=cuerpoEnRayo(mallasCerca(o,dir,10,fin+4));if(r)return r;
 let cerca_,dc=fin;for(const e of apuntables())for(const h of tendido(e)?[2]:[2.5,5.5,8.2]){_pv.set(e.x,pieDe(e)+h,e.y);const d=_pq.copy(_pv).sub(o).dot(dir);if(d>desde&&d<dc&&tirador.ray.distanceToPoint(_pv)<1.9){dc=d;cerca_=e}}
 if(cerca_)return{e:cerca_,parte:'torso',punto:o.clone().addScaledVector(dir,dc)};
 return{punto:o.clone().addScaledVector(dir,fin),pared,suelo}}
