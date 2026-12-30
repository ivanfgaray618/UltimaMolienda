let cadera=0,borde=0,apunta=false,boton=false;
let civ=[],modo=0,sube=0,balasR=0,salvados=0,dolor=0;
const mundo=mundoLocal;
const ruta=[[-44,70,0],[-44,96,36],[-32,96,36],[-32,72,72],[-33,84,130]];
const alPie=()=>{const [x,y]=mundo(-44,66);return Math.hypot(p.x-x,p.y-y)<14};
function bajarCampanario(){modo=0;civ=[];z=[];[p.x,p.y]=mundo(-38,42);p.alt=0;p.vx=p.vy=0;incl=-.07;th=.47+Math.PI}
function oleada(){civ=[];z=[];salvados=0;balasR=30;
 for(let i=0;i<6;i++){const [x,y]=mundo(-90+i*30,260+Math.random()*60);civ.push({x,y,r:0,civil:true,sin:[],h:1})}
 for(let i=0;i<9;i++){const [x,y]=mundo((i%2?1:-1)*(120+Math.random()*90),170+Math.random()*190);z.push({...crearInfectado({x,y},'deambulante'),v:.8+Math.random()*.4})}}
function campanario(){apunta=!!(derecho||k.f||boton);recarga--;avisoT--;
 if(fuego||tiro){tiro=false;if(recarga<=0&&balasR>0){balasR--;recarga=45;const r=impacto(apunta?0:.025,460),e=r.e,o=C.position.clone().add(new THREE.Vector3(Math.sin(th)*4,-1.5,Math.cos(th)*4)),d=r.punto.clone().sub(o),l=Math.hypot(d.x,d.z)||1;trazo(o,r.punto);sonar('cerrojo');sacudir(.4);destellar(o.x,o.y,o.z,'#ffd08a',3);aviso='¡Descachado!';avisoT=50;
  if(e&&e.civil){civ=civ.filter(q=>q!==e);aviso='¡Le diste a un civil!';chispas(e.x,r.punto.y,e.y)}else if(e){herir(e,r.parte=='cabeza'?6:3,r,d.x/l,d.z/l,1.2);pausaGolpe(5);aviso=e.h<=0?'Infectado abatido':'Herido'}else{const n_=r.suelo?[0,1,0]:(q=>[q[0],0,q[1]])(normalMuro(r.punto.x,r.punto.z));saltar_(r.suelo?'asfalto':'pared',r.punto.x,r.punto.y,r.punto.z,...n_,1.4);if(r.suelo||n_[0]||n_[2])marcarHueco('pared',r.punto.x,r.punto.y,r.punto.z,...n_,2);rebotar(r.punto.x,r.punto.y,r.punto.z,d.x/l,d.z/l)}}}
 for(const e of z)if(e.h<=0)matar(e);
 z=z.filter(e=>e.h>0);const [mx,my]=mundo(0,115);
 for(const q of civ){const d=Math.hypot(mx-q.x,my-q.y),dx=(mx-q.x)/d,dy=(my-q.y)/d;q.x+=dx*.2;q.y+=dy*.2;q.r=Math.atan2(dx,dy);if(d<6){q.fuera=true;salvados++}}
 for(const e of z){let o,d=1e9;for(const q of civ){const a=Math.hypot(q.x-e.x,q.y-e.y);if(a<d){d=a;o=q}}if(!o)break;
  const s=e.v*.27*((e.sin[0]?.6:1)*(e.sin[2]?.6:1));e.x+=(o.x-e.x)/d*s;e.y+=(o.y-e.y)/d*s;if(d<5){o.fuera=true;aviso='Atraparon a un civil';avisoT=60}}
 civ=civ.filter(q=>!q.fuera);
 if(!civ.length){const n=salvados;p.mun.pistola+=n*5;p.plata+=n*40;modo=2;z=[];decir('Fin de la oleada','Salvaste a '+n+' de 6 civiles. Ganas '+n*5+' balas de pistola y '+pesos(n*40)+'.',[['Bajar',bajarCampanario],['Otra oleada',oleada]])}}
/* Un tick de simulación: 1/60 s, sin importar la tasa de refresco del monitor. */
function paso(){t++;for(const o of[p,...z,...civ]){o.px=o.x;o.py=o.y}p.psalto=salto;if(dolor>0)dolor--;avanzarHora();avanzarEfectos();avanzarCadaveres();avanzarLanzados();avanzarBalas();avanzarDestruccion();salpicar();{const w=modo==0&&enAgua(p.x,p.y);UNI.agua.value.set(w?alturaTerreno(p.x,p.y)+ALTURA_AGUA:UNI.agua.value.x,w?1:0)}retroceso*=.84;if(golpeM>0)golpeM--;
 if(modo==1){sube+=1/45;const i=Math.min(3,sube|0),f=Math.min(1,sube-i),a=ruta[i],b=ruta[i+1];[p.x,p.y]=mundo(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f);p.alt=alturaTerreno(p.x,p.y)+a[2]+(b[2]-a[2])*f;anda+=.8;
  if(sube>=4){modo=2;p.alt=0;th=CR;incl=-.75;recargando=0;oleada();decir('El campanario','Hay un rifle apoyado en la baranda. Seis civiles corren hacia la puerta: protégelos. Clic derecho para la mira telescópica, clic para disparar, E para bajar.')}return}
 if(modo==2)return campanario();
 const [ex,ez]=local(p.x,p.y);if(!p.moto&&ex>-52&&ex<-24&&ez>56&&ez<76){modo=1;sube=0;p.alt=alturaTerreno(p.x,p.y);salto=vy=0;return}
 recarga--;if(recargando>0&&--recargando==0)terminarRecarga();apunta=!!(k.f||boton||derecho)&&!ruedaAbierta;th+=borde*.025;
 const [,,av,lat]=direccionPedida();avanzarMotos();
 if(p.moto){const ti=toque&&enIso();conducir(av,lat,!!k[' ']);if(p.moto&&!enIso()&&!apunta){let d=((p.moto.r-th+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;th+=d*.09}}else caminar();
 avanzarRobo();avanzarInfectados();avanzarHuidos();avanzarMascotas();cadera--;avisoT--;
 const a=armaActual();if((fuego&&(a.auto||a.cuerpo||tactil))||tiro){if(recarga<=0&&!voltereta&&!ruedaAbierta&&!p.tumbado){if(a.cuerpo&&p.moto){tiro=false}else{tiro=false;if(!apunta)cadera=30;if(enIso()&&tactil)apuntarSolo();disparar()}}}
 for(const e of z)if(e.h<=0)matar(e);z=z.filter(e=>e.h>0&&Math.hypot(e.x-p.x,e.y-p.y)<1300);const tope=luzNoche>.5?46:34;if(t%(luzNoche>.5?25:45)==0&&z.length<tope){const e=zombi();if(e)z.push(e)}
 cajas=cajas.filter(o=>{if(Math.hypot(o.x-p.x,o.y-p.y)>9)return true;abrirCaja(o);return false});
 if(t%300==0&&cajas.length<44){const q=cercaDe(150,700);if(q)cajas.push({...q,tipo:cajaAzar(t/300)})}
 if(p.h<=0){sonarMotor(null);enPartida=false;anotar(e=>{e.muertes++;e.bajas+=p.bajas});return decir('Te alcanzaron','Villeta necesita que lo intentes otra vez.',[...(listaPartidas().length?[['Cargar última partida',()=>cargarPartida(listaPartidas()[0].r)]]:[]),['Volver a empezar',nuevo],['Menú principal',irAlTitulo]])}
 const l=lugares[capitulos[cap]?capitulos[cap][0]:5];
 if(Math.hypot(l[1]-p.x,l[2]-p.y)<60){cap++;p.h=100;p.mun.pistola+=20;p.plata+=150;
  if(cap<5){decir('Capítulo '+(cap+1),textoCap(cap));autoguardar(true)}
  else{finCap=true;decir('El salto','Rosa está viva. La cura solo alcanza a prepararse una vez: ¿qué haces?',[
   ['Echarla al acueducto',()=>terminar('pueblo','Amanecer dulce','El pueblo despierta sin recordar nada. La abuela vuelve a su puesto en el parque. Fin.')],
   ['Llevarla a Bogotá',()=>terminar('bogota','El último bus','Salvas la fórmula para todo el país, pero Villeta tendrá que resistir hasta que vuelvas. Fin.')]])}}}
function terminar(cual,tit,txt){enPartida=false;anotar(e=>{if(!e.finales.includes(cual))e.finales.push(cual);e.bajas+=p.bajas});decir(tit,txt,[['Jugar de nuevo',nuevo],['Menú principal',irAlTitulo]])}
/* En pantallas táctiles el disparo busca al infectado más cercano. */
function apuntarSolo(){let m,d=170;for(const e of z){const q=Math.hypot(e.x-p.x,e.y-p.y);if(q<d){d=q;m=e}}miraIso=m?{e:m,parte:'torso',punto:new THREE.Vector3(m.x,pisoEn(m.x,m.y)+6,m.y)}:null;if(m)th=Math.atan2(m.x-p.x,m.y-p.y)}
function avanzarInfectados(){
 for(const e of z){const T_=TIPOS_Z[e.tipo],dx=p.x-e.x,dy=p.y-e.y,q=Math.hypot(dx,dy)||1;
  /* empuje de los impactos */if(e.kx||e.ky){mover(e,e.kx,e.ky);e.kx*=.82;e.ky*=.82;if(Math.abs(e.kx)+Math.abs(e.ky)<.02)e.kx=e.ky=0}
  const oye=T_.quieto?62:luzNoche>.5?230:290;if(q<oye)e.alerta=true;if(q>520)e.alerta=false;if(e.golpe>0)e.golpe--;
  if(e.alerta){const cojo=(e.sin[0]?1:0)+(e.sin[2]?1:0),s=e.v*[.3,.16,.08][cojo]*((p.moto&&p.moto.mo.carro?distVeh(p.moto,e.x,e.y)>2.6:q>7.5)&&!(e.golpe>0)?1:0);let ux=dx/q,uy=dy/q;
   for(const o of z){if(o===e)continue;const a=e.x-o.x,b=e.y-o.y;if(Math.abs(a)<5&&Math.abs(b)<5){const d=Math.hypot(a,b)||.1;if(d<5){ux+=a/d*(5-d)*.3;uy+=b/d*(5-d)*.3}}}
   /* si un muro estorba, bordea unos ticks hacia un lado */if(e.borde>0){e.borde--;const x=ux;ux=ux*.2-uy*e.lado;uy=uy*.2+x*e.lado}
   if(s&&!mover(e,ux*s,uy*s)&&!(e.borde>0)&&Math.random()<.1){e.borde=50;e.lado=Math.random()<.5?1:-1}e.anda=(e.anda||0)+s;e.r=Math.atan2(ux,uy);
   if(T_.rapido&&q<120&&q>10&&t%5==0&&!cojo&&s>.6){const m=vivos.get(e);if(m)estela(m,'#7a1010',9,.13)}
   if(T_.grita&&q<170&&--e.espera<0){e.espera=620;e.grito=50;sonar('grito',e.x,e.y);sacudir(.25*(1-q/200));ruidoCerca(420,e.x,e.y);for(let i=0;i<26;i++){const a=i/26*6.28;brasas.echar(e.x,pisoEn(e.x,e.y)+7,e.y,{vx:Math.cos(a)*1.1,vz:Math.sin(a)*1.1,color:'#7ab8ff',luz:1.4,tam:2,vida:34,roce:.98,alfa:.4})}aviso='Un Resonante grita tu nombre…';avisoT=110}if(e.grito>0)e.grito--;
   if(Math.random()<.0012)sonar('grunido',e.x,e.y)}
  const alcanza=p.moto?Math.hypot(p.vx,p.vy)<.7:salto<4;if((p.moto&&p.moto.mo.carro?distVeh(p.moto,e.x,e.y)<4:q<9)&&alcanza&&!(e.golpe>0)){e.ataca=10;if(!(e.muerde>0)){e.muerde=34;const da=(e.sin[1]&&e.sin[3])?2.5:(e.sin[1]||e.sin[3])?5:e.tipo=='terminal'?14:8;if(p.moto&&p.moto.mo.carro){p.moto.salud-=da*.35;sonar('metal',e.x,e.y);lastimar(p.moto.id=='willys'?da*.6:da*.18)}else lastimar(da)}}if(e.muerde>0)e.muerde--}}
function avanzarHuidos(){for(const q of civ){if(!q.huye)continue;q.huye--;const dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy)||1;q.r=Math.atan2(dx/d,dy/d);if(!mover(q,dx/d*.75,dy/d*.75))mover(q,-dy/d*.75,dx/d*.75)}civ=civ.filter(q=>!(q.huye<=1))}
