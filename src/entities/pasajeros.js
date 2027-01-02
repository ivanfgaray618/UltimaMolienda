/* Pasajeros: el equipo se sube al mismo vehículo. p.moto es el vehículo y p.asiento el puesto (0 maneja).
   Para los demás, c.enMoto y c.asiento. Desde los puestos de pasajero se puede disparar. */
const cupoV=m=>m.mo.carro?4:m.mo.tipo=='bici'?1:2;
const ocupaV=(m,i)=>p.moto===m&&(p.asiento||0)==i?yo:combs.find(c=>c.enMoto===m&&(c.asiento||0)==i&&c.estado!='muerto')||(m.poli&&agentes.find(c=>c.enMoto===m&&(c.asiento||0)==i&&c.estado=='vivo'))||(i==0&&m.piloto?m.piloto:null);
const libreA=(m,desde=1)=>{for(let i=desde;i<cupoV(m);i++)if(!ocupaV(m,i))return i;return-1};
const conductorV=m=>p.moto===m&&!p.asiento?yo:combs.find(c=>c.enMoto===m&&!c.asiento&&c.estado!='muerto')||(m.poli&&agentes.find(c=>c.enMoto===m&&c.estado=='vivo'))||null;
const amigoV=c=>c&&(tipoJuego=='libre'||!enemigos(yo,c));
/* Puesto que le toca a quien se acerca: el volante si está libre y no hay enemigos a bordo */
function puestoPara(m){if(m.poli&&agentes.some(c=>c.enMoto===m))return-1;const gente=combs.filter(c=>c.enMoto===m&&c.estado!='muerto');if(gente.some(c=>!amigoV(c)))return-1;return ocupaV(m,0)?libreA(m):0}
function subirPasajero(m,i){if(p.moto||p.entra||ocupaV(m,i))return;p.moto=m;p.asiento=i;p.robando=null;p.x=m.x;p.y=m.y;salto=vy=0;p.vx=p.vy=0;p.post=0;m.usada=true;const c=conductorV(m);aviso=c?'Vas con '+c.n:'Vas de pasajero';avisoT=110;if(m.mo.carro)sonar('puerta',m.x,m.y);camP.lista=false}
/* Un tick de quien va de pasajero */
function irDePasajero(){const m=p.moto;if(m.salud<=0||!motos.includes(m)){p.asiento=0;return bajarMoto(true)}p.x=m.x;p.y=m.y;const v=velV(m);p.vx=v[0];p.vy=v[1];salto=0;sonarMotor(esBici(m)?null:Math.min(1,Math.hypot(...v)/m.mo.max),m.mo.carro)}
function pasarAlVolante(){const m=p.moto;if(!m||!p.asiento||ocupaV(m,0))return;p.asiento=0;m.w=m.w||0;aviso='Al volante';avisoT=70;if(!esBici(m))sonar('arranque',m.x,m.y)}
/* --- El equipo que maneja el juego --- */
function bajarComb(c){const m=c.enMoto;if(!m)return;c.enMoto=null;const i=c.asiento||0;c.asiento=0;c.ruta=null;if(!m.g)return;const [fx,fz]=adelante(m.r),A=datosV(m).w/2+3.4;for(const [a,b] of[[i%2?-A:A,i>1?-4:0],[i%2?A:-A,0],[0,-datosV(m).l/2-4],[0,datosV(m).l/2+4],[0,0]]){const x=m.x+fz*a+fx*b,y=m.y-fx*a+fz*b;if(libre(x,y,2)&&!chocaAuto(x,y,1.2)||!a&&!b){c.x=c.px=x;c.y=c.py=y;break}}}
/* Devuelve true si el combatiente va montado y este tick ya quedó resuelto */
function viajarComb(c,lista){const m=c.enMoto;if(!m){/* ¿alguien del equipo espera con el motor prendido? */if(c.estado!='vivo'||enRedCliente()||c.ayuda||c.cura>0)return false;const q=(t+c.fase)%12==0?null:c.vaA;if(!q){if((t+c.fase)%12)return false;c.vaA=null;for(const o of motos){if(Math.hypot(o.x-c.x,o.y-c.y)>150||o.salud<=20)continue;const d=conductorV(o);if(!d||d===c||d.eq!==c.eq||!(d.yo||d.remoto)||Math.hypot(...velV(o))>.5)continue;const i=libreA(o);if(i>0){c.vaA=o;break}}if(!c.vaA)return false}
  const o=c.vaA;if(!motos.includes(o)||!conductorV(o)||libreA(o)<1||Math.hypot(...velV(o))>.9){c.vaA=null;return false}if(distVeh(o,c.x,c.y)<4.5||(c.tSube=(c.tSube||0)+1)>420&&distVeh(o,c.x,c.y)<22){c.enMoto=o;c.asiento=libreA(o);c.vaA=null;c.tSube=0;c.post=0;c.fija=0;sonar(o.mo.carro?'puerta':'metal',o.x,o.y);if(p.moto===o){aviso='Se subió '+c.n;avisoT=80}return true}
  caminarA(c,o.x,o.y,1.05);moverComb(c);if(Math.hypot(c.vx,c.vy)>.08)c.r=lerpAng(c.r,Math.atan2(c.vx,c.vy),.16);return true}
 const d=conductorV(m);if(!motos.includes(m)||m.salud<=0||c.estado!='vivo'||!d||d.eq!==c.eq||m.salud<18){if(!d&&motos.includes(m)&&Math.hypot(...velV(m))>.5){/* sin nadie al volante, espera a que frene */}else{bajarComb(c);return false}}
 c.x=m.x;c.y=m.y;const v=velV(m);c.vx=v[0];c.vy=v[1];c.alto=0;c.post=0;c.r=m.r;const B=c.obj&&(c.obj.tipo?c.obj.h>0:c.obj.estado!='muerto')?c.obj:null;if((t+c.fase)%14==0)c.obj=buscarBlanco(c,lista(c),c.lejosV||220);if(c.recarga>0)c.recarga--;if(c.recargaT>0&&--c.recargaT==0)c.carg=ARMAS[c.arma].carga||0;
 if(B&&!ARMAS[c.arma].cuerpo&&!m.mo.carro||B&&!ARMAS[c.arma].cuerpo&&m.mo.carro&&(t+c.fase)%2==0){const q=Math.hypot(B.x-c.x,B.y-c.y);if(q<ARMAS[c.arma].alcance*.8&&c.recarga<=0&&!(c.recargaT>0)){c.fija=9;if(c.carg>0)dispararComb(c,B);else c.recargaT=ARMAS[c.arma].recarga||60}}return true}
/* --- Posturas --- */
/* Puestos en el marco del carro: izquierda es +x */
function puestoV(m,i){const q=m.g.userData.q,wi=m.id=='willys',y=wi?-.39:q.piso-3.54,z_=wi?-1.2:-.2;if(q.platon&&i>1)return[(i==2?1:-1)*q.w*.42,q.cola-3.2,q.lun[0]-2.6];if(wi&&i>1)return[(i==2?1:-1)*1.55,.25,-4.6];return[(i%2?-1:1)*q.w*.4,y,i>1?z_-Math.min(5.2,(q.ejes[0]-q.ejes[1])*.4):z_]}
const seVeEn=(m,i)=>!m.mo.carro||m.id=='willys'||m.mo.abierto&&i<2||!!(m.g.userData.q.platon&&i>1);
function posarPasajero(per,m,i,x,h,y,arma){const u=per.userData,e=u.ext,g=m.g;if(!m.mo.carro){/* detrás de quien maneja */const cu=esCuatri(m),[fx,fz]=adelante(g.rotation.y),b=.95+(cu?.42:m.mo.tipo=='trocha'?.45:0),at=-3.35,s=Math.sin(m.incl);per.rotation.set(m.cab,g.rotation.y,m.incl);per.position.set(x+fx*at+fz*s*b,h+b-.34,y+fz*at-fx*s*b);u.tronco.position.y=CADERA_Y;u.tronco.rotation.set(.08,0,0);u.cabeza.rotation.set(-.05,0,0);for(const [j,l] of[[0,-1],[2,1]]){e[j].rotation.set(-1.32,0,l*.3);e[j].userData.art.rotation.x=1.62}for(const [j,l] of[[1,-1],[3,1]]){e[j].rotation.set(-.95,0,-l*.16);e[j].userData.art.rotation.x=-.7}return}
 posarEnCarro(per,m,i)}
