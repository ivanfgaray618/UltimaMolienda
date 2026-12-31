/* Partidas: una automática y tres manuales, en el almacenamiento del navegador. */
const RANURAS_G=['auto','1','2','3'],nombreRanura=r=>r=='auto'?'Guardado automático':'Partida '+r;
let finCap=false,tJugado=0;
const estadisticas=()=>ALMACEN.leer('estadisticas',{bajas:0,finales:[],muertes:0});
function anotar(f){const e=estadisticas();f(e);ALMACEN.poner('estadisticas',e)}
const sePuedeGuardar=()=>enPartida&&enHistoria()&&modo==0&&!plano&&p.h>0&&!finCap;
/* Miniatura: se dibuja un cuadro y se copia en el mismo instante, antes de que el navegador lo descarte. */
function miniatura(){try{dibujar(0);const cv=document.createElement('canvas');cv.width=256;cv.height=144;const a=c.width/c.height,q=16/9,w=a>q?c.height*q:c.width,h=a>q?c.height:c.width/q;cv.getContext('2d').drawImage(c,(c.width-w)/2,(c.height-h)/2,w,h,0,0,256,144);return cv.toDataURL('image/jpeg',.7)}catch(_){return''}}
function guardarPartida(ranura,conFoto=true){if(!sePuedeGuardar())return false;const r=q=>Math.round(q*100)/100,ant=ALMACEN.leer('partida.'+ranura,null);
 const d={v:1,mv:2,fecha:Date.now(),jugado:Math.round(tJugado),personaje,cap,hora:r(hora),th:r(th),foto:conFoto?miniatura():ant&&ant.foto||'',
  p:{x:r(p.x),y:r(p.y),h:r(p.h),plata:p.plata,bajas:p.bajas,arma:p.arma,armas:p.armas,carg:p.carg,mun:p.mun,fama:p.fama||0,est:Math.round(p.est===undefined?100:p.est),acc:p.acc||{},accT:p.accT||{},curas:p.curas||{},escudo:Math.round(p.escudo||0),mis:p.mis},
  motos:motos.filter(m=>m.mia||m.usada).slice(-8).map(m=>({id:m.id,x:r(m.x),y:r(m.y),r:r(m.r),salud:r(m.salud),gas:Math.round(gasDe(m)),mia:m.mia,rosa:m.rosa,color:m.color||m.mo.color,t:codV(m.per),monta:p.moto===m})),
  z:z.filter(e=>Math.hypot(e.x-p.x,e.y-p.y)>45).map(e=>({x:r(e.x),y:r(e.y),tipo:e.tipo,h:r(e.h),sin:e.sin})),cajas:cajas.map(q=>({x:r(q.x),y:r(q.y),tipo:q.tipo})),reg:[...registrados]};
 return ALMACEN.poner('partida.'+ranura,d)}
/* Las partidas de la historia de cinco capítulos siguen en la misión que les corresponde */
const capGuardado=d=>d.mv==2?Math.max(0,Math.min(MISIONES.length-1,d.cap|0)):CLAVE_M[Math.max(0,Math.min(4,d.cap|0))];
const leerPartida=r=>{const d=ALMACEN.leer('partida.'+r,null);return d&&d.v==1&&d.p?d:null};
const listaPartidas=()=>RANURAS_G.map(r=>({r,d:leerPartida(r)})).filter(q=>q.d).sort((a,b)=>b.d.fecha-a.d.fecha);
function cargarPartida(ranura){const d=leerPartida(ranura);if(!d)return false;limpiarMundo();vestirHeroe(d.personaje);
 p={vx:0,vy:0,moto:null,...d.p,mis:sanarMis(d.p.mis)};{const q=d.p.curas&&typeof d.p.curas=='object'?d.p.curas:{venda:2,bloque:1};p.curas={};for(const id in CURAS)if(q[id]>0)p.curas[id]=Math.min(CURAS[id].tope,q[id]|0);p.escudo=Math.max(0,Math.min(100,+d.p.escudo||0))}for(const id in ARMAS){if(p.armas[id]){if(!(p.carg[id]>=0))p.carg[id]=0;if(!(p.mun[id]>=0))p.mun[id]=0}}
 cap=capGuardado(d);hora=d.hora;th=d.th;tJugado=d.jugado||0;poblarMotos();/* el Willys de Rosa viene en la partida: sobra el que pone el mundo */if(d.motos.some(m=>m.rosa)){const i=motos.findIndex(m=>m.rosa);if(i>=0){S.remove(motos[i].g);motos.splice(i,1)}}for(const m of d.motos){if(!MODELOS_MOTO[m.id])continue;const n=nuevaMoto(m.id,m.x,m.y,m.r,{color:m.color,per:leeV(m.id,m.t),salud:m.salud,gas:m.gas>=0?Math.min(100,m.gas):100,mia:m.mia,rosa:m.rosa,usada:true});if(m.monta)montar(n)}
 z=d.z.filter(e=>TIPOS_Z[e.tipo]).map(e=>({...crearInfectado({x:e.x,y:e.y},e.tipo),h:e.h,sin:e.sin}));poblarVictimas(false);cajas=d.cajas;registrados=new Set(Array.isArray(d.reg)?d.reg.slice(0,5000):[]);
 if(!p.moto&&!libre(p.x,p.y,RADIO_JUGADOR)){for(let r=5;r<60;r+=5)for(let a=0;a<6.3;a+=.5){const x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r;if(libre(x,y,RADIO_JUGADOR)){p.x=x;p.y=y;r=99;break}}}
 rearmarTodo();adoptar(personaje.mascota);enPartida=true;focoListo=false;aviso='Partida cargada';avisoT=110;return true}
/* Guardado automático: al pasar de misión, cada minuto de juego y al cerrar la pestaña. */
let ultAuto=0;
function autoguardar(foto){if(sePuedeGuardar()&&guardarPartida('auto',foto)){ultAuto=tJugado;return true}return false}
function vigilarGuardado(dt){tJugado+=dt;if(tJugado-ultAuto>60&&!z.some(e=>e.alerta&&Math.hypot(e.x-p.x,e.y-p.y)<60))autoguardar(true)}
addEventListener('pagehide',()=>{if(typeof p!='undefined'&&p&&enPartida)autoguardar(false)});
