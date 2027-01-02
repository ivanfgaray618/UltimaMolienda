let cadera=0,apunta=false,boton=false;
let civ=[],modo=0,sube=0,balasR=0,salvados=0,dolor=0;
const mundo=mundoLocal;
const ruta=[[-44,70,0],[-44,96,36],[-32,96,36],[-32,72,72],[-33,84,130]];
const alPie=()=>{const [x,y]=mundo(-44,66);return Math.hypot(p.x-x,p.y-y)<14};
function bajarCampanario(){modo=0;civ=[];z=[];[p.x,p.y]=mundo(-38,42);p.alt=0;p.vx=p.vy=0;incl=-.07;th=.47+Math.PI}
function oleada(){civ=[];z=[];salvados=0;balasR=30;
 for(let i=0;i<6;i++){const [x,y]=mundo(110+i*38+Math.random()*16,124+Math.random()*7);civ.push({x,y,r:0,civil:true,sin:[],h:1})}
 for(let i=0;i<9;i++){const [x,y]=mundo(140+Math.random()*180,165+Math.random()*130);z.push({...crearInfectado({x,y},'deambulante'),v:.8+Math.random()*.4,alerta:true,est:'persigue',mv:1})}}
function campanario(){apunta=!!(derecho||k.f||boton);recarga--;avisoT--;
 if(fuego||tiro){tiro=false;if(recarga<=0&&balasR>0){balasR--;recarga=45;const r=impacto(apunta?0:.025,460),e=r.e,o=C.position.clone().add(new THREE.Vector3(Math.sin(th)*4,-1.5,Math.cos(th)*4)),d=r.punto.clone().sub(o),l=Math.hypot(d.x,d.z)||1;trazo(o,r.punto);sonar('cerrojo');sacudir(.4);destellar(o.x,o.y,o.z,'#ffd08a',3);aviso='¡Descachado!';avisoT=50;
  if(e&&e.civil){civ=civ.filter(q=>q!==e);morirCivil(e,d.x/l*.4,d.z/l*.4);aviso='¡Le diste a un civil!';chispas(e.x,r.punto.y,e.y)}else if(e){herir(e,r.parte=='cabeza'?6:3,r,d.x/l,d.z/l,1.2);pausaGolpe(5);aviso=e.h<=0?'Infectado abatido':'Herido'}else{const n_=r.suelo?[0,1,0]:(q=>[q[0],0,q[1]])(normalMuro(r.punto.x,r.punto.z));saltar_(r.suelo?'asfalto':'pared',r.punto.x,r.punto.y,r.punto.z,...n_,1.4);if(r.suelo||n_[0]||n_[2])marcarHueco('pared',r.punto.x,r.punto.y,r.punto.z,...n_,2);rebotar(r.punto.x,r.punto.y,r.punto.z,d.x/l,d.z/l)}}}
 for(const e of z)if(e.h<=0)matar(e);
 z=z.filter(e=>e.h>0);const [mx,my]=mundo(0,115);
 for(const q of civ){const d=Math.hypot(mx-q.x,my-q.y),dx=(mx-q.x)/d,dy=(my-q.y)/d;q.x+=dx*.2;q.y+=dy*.2;q.r=Math.atan2(dx,dy);if(d<6){q.fuera=true;salvados++}}
 for(const e of z){if(e.golpe>0)e.golpe--;if(e.caido>0){e.caido--;continue}if(e.est=='come'){if(--e.memo<0)e.est='persigue';continue}let o,d=1e9;for(const q of civ){const a=Math.hypot(q.x-e.x,q.y-e.y);if(a<d){d=a;o=q}}if(!o)break;
  const s=e.v*.27*((e.sin[0]?.6:1)*(e.sin[2]?.6:1));e.x+=(o.x-e.x)/d*s;e.y+=(o.y-e.y)/d*s;e.anda=(e.anda||0)+s;e.mv=1;e.r=Math.atan2(o.x-e.x,o.y-e.y);if(d<5){o.fuera=true;morirCivil(o,(o.x-e.x)*.04,(o.y-e.y)*.04);e.est='come';e.memo=260;aviso='Atraparon a un civil';avisoT=60}}
 civ=civ.filter(q=>!q.fuera);
 if(!civ.length){const n=salvados;p.mun.pistola+=n*5;p.plata+=n*40;modo=2;z=[];decir('Fin de la oleada','Salvaste a '+n+' de 6 civiles. Ganas '+n*5+' balas de pistola y '+pesos(n*40)+'.',[['Bajar',bajarCampanario],['Otra oleada',oleada]])}}
/* Un tick de simulación: 1/60 s, sin importar la tasa de refresco del monitor. */
function paso(){t++;for(const o of[p,...z,...civ]){o.px=o.x;o.py=o.y}if(plano&&modo==0){p.vx=p.vy=0;avanzarHora();avanzarEfectos();avanzarCadaveres();avanzarLanzados();avanzarDestruccion();if(!p.moto&&!p.agarre)avanzarInfectados();avanzarMascotas();{const m=modoJ();if(m&&m.cine)m.cine()}return}p.psalto=salto;if(dolor>0)dolor--;avanzarHora();avanzarEfectos();avanzarCadaveres();avanzarLanzados();avanzarBalas();avanzarDestruccion();salpicar();{const w=modo==0&&(p.nada||enAgua(p.x,p.y));UNI.agua.value.set(w?alturaTerreno(p.x,p.y)+nivelAgua(p.x,p.y):UNI.agua.value.x,w?1:0)}retroceso*=.84;if(golpeM>0)golpeM--;
 if(modo==1){sube+=1/45;const i=Math.min(3,sube|0),f=Math.min(1,sube-i),a=ruta[i],b=ruta[i+1];[p.x,p.y]=mundo(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f);p.alt=nivelPlaza()+a[2]+(b[2]-a[2])*f;anda+=.8;
  if(sube>=4){modo=2;p.alt=0;th=CR+.9;incl=-.6;recargando=0;oleada();decir('El campanario','Hay un rifle apoyado en la baranda. Seis civiles corren hacia la puerta: protégelos. Clic derecho para la mira telescópica, clic para disparar, E para bajar.')}return}
 if(modo==2)return campanario();
 const [ex,ez]=local(p.x,p.y);if(enHistoria())avanzarHacer();if(enHistoria()&&!p.moto&&ex>-52&&ex<-24&&ez>56&&ez<76){modo=1;sube=0;p.alt=nivelPlaza();salto=vy=0;return}
 recarga--;if(recargando>0&&--recargando==0)terminarRecarga();apunta=!!(k.f||boton||derecho)&&!ruedaAbierta&&!p.nada;
 avanzarMira();const [,,av,lat]=direccionPedida();avanzarMotos();avanzarCasco();pasoCarrera();pasoActividad();
 if(p.moto){const ti=toque&&enIso();conducir(av,lat,!!k[' '])}else if(p.fuera)espectar();else if(p.preso>0||p.sienta)p.vx=p.vy=0;else if(!(act&&act.mueve&&act.mueve(av,lat)))caminar();
 avanzarRobo();avanzarInfectados();avanzarPolicia();avanzarHuidos();pasoPelea();avanzarMascotas();avanzarMatias();avanzarFauna();cadera--;avisoT--;
 if(act&&act.sinArmas&&act.sinArmas()){if(tiro&&act.clic)act.clic();tiro=false;if(!act.boton)fuego=false;p.raf=0}
 const a=armaActual();/* al vaciarse el cargador se recarga sin pedirlo */if(a.carga&&!a.lanza&&p.carg[p.arma]<1&&recarga<-4&&!recargando&&p.mun[p.arma]>0&&!ocupado()&&!p.agarre&&modo==0)recargarArma();if((fuego&&!(act&&act.boton)&&(a.auto||a.cuerpo||tactil))||tiro||p.raf>0){if(p.agarre){if(tiro){tiro=false;forcejear()}}else if(recarga<=0&&!(p.sf>0)&&!ocupado()&&!p.entra&&!p.nada&&!ruedaAbierta&&!p.tumbado){if(a.cuerpo&&p.moto){tiro=false}else{tiro=false;if(!apunta)cadera=30;if(enIso()&&tactil)apuntarSolo();disparar()}}}
 for(const e of z)if(e.h<=0)matar(e);z=z.filter(e=>e.h>0&&(Math.hypot(e.x-p.x,e.y-p.y)<1300||redCerca(e)));const tope=luzNoche>.5?46:34;if((enHistoria()||tipoJuego=='libre'&&!enRedCliente())&&t%(luzNoche>.5?25:45)==0&&z.length<tope){const e=zombi();if(e)z.push(e)}
 cajas=cajas.filter(o=>{if(Math.hypot(o.x-p.x,o.y-p.y)>9||salto>9)return true;abrirCaja(o);return false});
 if(t%300==0&&cajas.length<44&&(enHistoria()||tipoJuego=='libre')){const q=cercaDe(150,700);if(q)cajas.push({...q,tipo:cajaAzar(t/300)})}
 if(!enHistoria()){if(p.h<=0&&!incapaz())caer(yo,t-(p.ultT||-999)<900?p.ultimo:null,t-(p.ultT||-999)<900?p.ultArma:null);return pasoModo()}
 if(p.h<=0){sonarMotor(null);enPartida=false;anotar(e=>{e.muertes++;e.bajas+=p.bajas});return decir('Te alcanzaron','Villeta necesita que lo intentes otra vez.',[...(listaPartidas().length?[['Cargar última partida',()=>cargarPartida(listaPartidas()[0].r)]]:[]),['Volver a empezar',nuevo],['Menú principal',irAlTitulo]])}
 empujarDePersonas();vigilarMision()}
function terminar(cual,tit,txt){enPartida=false;anotar(e=>{if(!e.finales.includes(cual))e.finales.push(cual);e.bajas+=p.bajas});decir(tit,txt+' Los personajes, cargos y empresas de esta historia son inventados.',[['Jugar de nuevo',nuevo],['Menú principal',irAlTitulo]])}
/* En pantallas táctiles el disparo busca al infectado más cercano. */
function apuntarSolo(){let m,d=170;for(const e of apuntables()){const q=Math.hypot(e.x-p.x,e.y-p.y);if(q<d){d=q;m=e}}miraIso=m?{e:m,parte:'torso',punto:new THREE.Vector3(m.x,pieDe(m)+6,m.y)}:null;if(m)th=Math.atan2(m.x-p.x,m.y-p.y)}
function avanzarHuidos(){for(const q of civ){if(!q.huye)continue;q.huye--;const dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy)||1;q.r=Math.atan2(dx/d,dy/d);if(!mover(q,dx/d*.75,dy/d*.75))mover(q,-dy/d*.75,dx/d*.75)}civ=civ.filter(q=>!(q.huye<=1))}
