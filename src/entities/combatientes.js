/* Combatientes: personas armadas que no son el jugador. Rivales y compañeros de los modos, manejados por el juego o por la red.
   Un combatiente siempre tiene: id, n (nombre), eq (equipo), x, y, r, h, escudo, arma, estado (vivo, caido, muerto). */
let tipoJuego='historia',combs=[],nComb=1;
const enHistoria=()=>tipoJuego=='historia',MODOS={},modoJ=()=>MODOS[tipoJuego];
const RAREZAS=[{n:'Común',c:'#b4bac0',f:1},{n:'Poco común',c:'#5ccf55',f:1.06},{n:'Rara',c:'#46a4ff',f:1.12},{n:'Épica',c:'#c07bff',f:1.19},{n:'Legendaria',c:'#ffb02e',f:1.27},{n:'Mítica',c:'#ff5a3c',f:1.36}];
/* Un infectado aguanta 6 puntos y una persona 100: así se convierte el daño de las armas */
const danoHumano=(id,rar=0)=>ARMAS[id].dano*(id=='machete'?6.5:8)*RAREZAS[rar].f;
/* El jugador, visto con la misma forma que los demás */
const pieDe=e=>pisoEn(e.x,e.y,e)+(e.alto||0),apuntables=()=>combs.length||busca?[...z,...blancosC().filter(c_=>!c_.poli||busca)]:z;
const yo={yo:true,id:0,bajas:0,sin:[false,false,false,false],get n(){return personaje.nombre},get eq(){return p.eq},get x(){return p.x},get y(){return p.y},get vx(){return p.vx},get vy(){return p.vy},get h(){return p.h},get escudo(){return p.escudo||0},get alto(){return salto},get bajo(){return p.bajo||0},get arma(){return p.arma},get r(){return th},get estado(){return p.fuera?'muerto':p.derribado?'caido':'vivo'}};
const todosC=()=>[yo,...combs],porId=id=>id===yo.id?yo:combs.find(c_=>c_.id===id);
const enemigos=(a,b)=>a!==b&&a.eq!==b.eq&&!(a.pasivo||b.pasivo);
const equipoDe=e=>todosC().filter(q=>q.eq===e);
const NOMBRES_B=['Yeison','Paola','Wilmer','Karen','Duván','Milena','Brayan','Luz Dary','Edwin','Yuliana','Ferney','Marcela','Jhon Jairo','Ximena','Óscar','Natalia','Héctor','Viviana','Robinson','Adriana','Fabio','Leidy','Nelson','Sandra','Camilo','Diana','Iván','Tatiana','Hernán','Angie','Rubén','Lorena','Gustavo','Patricia','Álvaro','Claudia','Mauricio','Johana','Freddy','Gloria','Arley','Rocío','Jaime','Liliana','Harold','Mónica','Orlando','Yadira','Germán','Sonia'];
const ropaB=[['#7a3b2a','#2b2f36'],['#35506a','#3a3328'],['#4c5a38','#26282c'],['#8a7a3a','#2f3a4a'],['#5a3a5c','#3a3444'],['#a8a294','#38302a'],['#23282e','#4a4438'],['#a4552a','#28323c']];
/* Pocas formas y varios colores: comparten malla */
function opBot(i){const [camisa,pantalon]=ropaB[i%8],m=i%2;return{sexo:m?'m':'h',camisa,camisa2:oscurecer(camisa,.65),pantalon,corte:'cargo',calzado:i%3?'bota':'tenis',bota:['#2b211a','#d8d4cc','#3a3a3e'][i%3],piel:['#b98260','#8f5e40','#c99874','#a5714c'][i%4],pelo:['#1c130d','#3a2416'][i%2],peinado:m?['cola','trenzas'][(i>>1)%2]:['corto','degradado'][(i>>1)%2],prenda:['chaqueta','camiseta'][(i>>2)%2],mochila:'militar',mochilaC:['#4a4a34','#5a3a2a','#2c3440'][i%3],gorro:!m&&i%3==0?'gorra':'no',gorroC:'#2a2c30',det:.23*calidadCuerpo}}
function crearComb(op){const id=op.id===undefined?nComb++:op.id;return{id,n:NOMBRES_B[id%50],x:0,y:0,r:Math.random()*6.28,vx:0,vy:0,h:100,escudo:0,eq:id,arma:'machete',rar:{},carg:0,sin:[false,false,false,false],alto:0,bajo:0,post:0,anda:0,estado:'vivo',bot:true,hab:azarE(.25,.85),fase:Math.random()*900|0,look:op.look||opBot(id),bajas:0,recarga:0,fija:0,visto:0,...op}}
/* --- Cuerpos: se crean al acercarse y se sueltan al alejarse --- */
function soltarCuerpo(c_){if(c_.m){S.remove(c_.m);c_.m=null;c_.armaM=null}}
function ponerCuerpo(c_){const m=persona({...c_.look}),g=new THREE.Group();g.position.set(...PUNO_);g.rotation.x=Math.PI/2;m.userData.ext[1].userData.art.add(g);m.userData.dueno=c_;m.userData.manoC=g;S.add(m);c_.m=m;c_.armaM=null;return m}
function armarCuerpo(c_){if(c_.armaM&&c_.armaM.id==c_.arma)return c_.armaM.m;const g=c_.m.userData.manoC;if(c_.armaM)g.remove(c_.armaM.m);const m=mallaArma(c_.arma);m.scale.setScalar(1.18);if(ARMAS[c_.arma].larga)m.position.z=1;g.add(m);c_.armaM={id:c_.arma,m};return m}
/* Listos para que una bala del jugador los toque */
const blancosC=()=>[...combs,...agentes].filter(c_=>c_.estado!='muerto'&&enemigos(yo,c_));
const mallasEnemigas=()=>blancosC().filter(c_=>c_.m&&c_.m.visible).map(c_=>c_);
function posarComb(c_,m,dt){const u=m.userData,e=u.ext,X=ix(c_),Y=iy(c_),y=pisoEn(X,Y,c_)+c_.alto,v=Math.hypot(c_.vx,c_.vy),w=armarCuerpo(c_);c_.rv=lerpAng(c_.rv===undefined?c_.r:c_.rv,c_.r,1-Math.exp(-dt*12));
 m.rotation.set(0,c_.rv,0);m.position.set(X,y,Y);m.scale.setScalar(u.escala);w.visible=true;
 if(c_.enMoto){const M_=c_.enMoto;(c_.asiento?posarPasajero(m,M_,c_.asiento,ix(M_),M_.g.position.y,iy(M_)):posarEnMoto(m,M_,ix(M_),M_.g.position.y,iy(M_)));m.visible=seVeEn(M_,c_.asiento||0);w.visible=false;return}
 andar(m,v>.03?c_.anda*.35:0,Math.min(1.35,v*1.5));
 if(c_.rueda>0){aplicarClave(u,e,cuadrosClave(POSE_RUEDA,Math.min(1,1-(c_.rueda-alfa)/34)),X,y,Y,c_.rang,1,m);return}
 const meta=c_.estado=='caido'?2:c_.post;c_.bajoV=(c_.bajoV||0)+(meta-(c_.bajoV||0))*(1-Math.exp(-dt*7));const g=Math.min(1,c_.bajoV),a=Math.max(0,c_.bajoV-1),LE=g>.02?posarBajoDe(m,X,y,Y,g,a,Math.min(1,v*2.4),c_.anda*.5,c_.rv,c_.alto<.5):0;
 if(c_.estado=='caido'){w.visible=false;const s=Math.sin(performance.now()/260+c_.fase);e[1].rotation.set(-2.5+s*.35*Math.min(1,v*8),0,.2);e[3].rotation.set(-.9,0,-.35);e[1].userData.art.rotation.x=-.8;e[3].userData.art.rotation.x=-1.6;u.cabeza.rotation.x=-.7;return}
 if(c_.cura>0||c_.ayuda){e[1].rotation.set(-1,0,.35);e[3].rotation.set(-1,0,-.35);e[1].userData.art.rotation.x=e[3].userData.art.rotation.x=-1.3+Math.sin(performance.now()/120)*.15;w.visible=false;return}
 const A_=ARMAS[c_.arma];if(A_.mano){const f=c_.golpe>0?1-c_.golpe/18:0;posarPelea(u,{g:1,v,ti:c_.golpe>0?'cruzado':'',f,imp:.35});return}if(A_.cuerpo||A_.lanza){if(c_.golpe>0){const f=1-c_.golpe/18;e[1].rotation.set(-2.9+Math.sin(f*Math.PI*.5)*2.4,0,.5-f);e[1].userData.art.rotation.x=-.5*(1-f);u.tronco.rotation.y=.5*(1-f*2)}else e[1].userData.art.rotation.x-=.45;return}
 const P_=POSTURA[c_.arma]||POSTURA.pistola,tira=c_.tira>0||c_.estado=='vivo'&&c_.obj&&c_.visto>0;c_.alzaV=(c_.alzaV||0)+((tira?1:0)-(c_.alzaV||0))*(1-Math.exp(-dt*13));const q=Math.max(c_.alzaV,a),B=v>.8&&!tira?P_.corre:P_.baja,mz=i=>B[i]+((P_.tiro[i]||0)-B[i])*q,sube_=(c_.inc||0)*q,cu=(c_.culata||0);c_.culata=cu*Math.exp(-dt*14);
 e[1].rotation.set(mz(0)-sube_-cu*.2-LE,mz(1),mz(2));e[1].userData.art.rotation.set(mz(3),0,0);u.tronco.rotation.y=mz(4);u.cabeza.rotation.y=-mz(4)*.9;u.cabeza.rotation.x-=sube_*.5;
 u.manoC.rotation.set(Math.PI/2-(w.userData.rx||0)+mz(5),0,w.userData.rz||0);if(Math.hypot(X-p.x,Y-p.y)<170)apoyarMano(e[3],w,m)}
function dibujarCombs(dt){let nuevos=0;const lim=enIso()?330:900;for(const c_ of combs){const d=Math.hypot(c_.x-p.x,c_.y-p.y);if(c_.estado=='muerto'||d>lim+80){if(c_.m)soltarCuerpo(c_);continue}if(!c_.m){if(nuevos++||d>lim)continue;ponerCuerpo(c_)}c_.m.visible=d<lim&&!c_.oculto;if(c_.m.visible&&tocaPose(c_,nivelCuerpo(c_.m,d,enIso()))&&(c_.posado=true))posarComb(c_,c_.m,pausa?0:dt)}dibujarNombres()}
/* --- Puntería y disparo --- Un rayo con error: la habilidad, la distancia y el movimiento del blanco mandan. */
const _oriC=new THREE.Vector3(),_finC=new THREE.Vector3();
const altoCuerpo=q=>q.tipo?(tendido(q)?3:9.2):q.estado=='caido'?2.6:q.enMoto||q.yo&&p.moto?8.5:9.2-Math.min(1,q.bajo||0)*2.6-Math.max(0,(q.bajo||0)-1)*4;
function rayoTapado(o,dx,dy,dz,largo){for(let s=5;s<largo;s+=2.4){const x=o.x+dx*s,y=o.y+dy*s,w=o.z+dz*s;if(!dentro(x,w))return s;const piso=pisoEn(x,w);if(y<piso||tapaBala(x,y,w,piso))return s}return largo}
const seVen=(a,b)=>lineaLibre(a.x,a.y,b.x,b.y);
function dispararComb(c_,B){const id=c_.arma,a=ARMAS[id],rar=c_.rar[id]||0;c_.carg--;c_.recarga=(a.rafaga?(a.cad*a.rafaga+a.pausa)/a.rafaga:a.cad)*(a.auto?1.2:1.45)|0;c_.tira=26;c_.culata=1;
 const y0=pisoEn(c_.x,c_.y,c_)+c_.alto+6.5-Math.min(1,c_.post)*2.4,alto=altoCuerpo(B),pie=pisoEn(B.x,B.y,B)+(B.alto||0),dx0=B.x-c_.x,dz0=B.y-c_.y,d=Math.hypot(dx0,dz0)||1;_oriC.set(c_.x+dx0/d*4,y0,c_.y+dz0/d*4);
 const mv=Math.hypot(B.vx||0,B.vy||0),err=(a.disp*.7+(.062-.05*c_.hab)*(1+Math.min(1.6,mv)*.7)*Math.max(.4,1-c_.fija/300))*(c_.post?.85:1);let D=0,cab=false,fin=null;
 for(let i=0;i<(a.perd||1);i++){let dx=B.x-_oriC.x,dy=pie+alto*azarE(.5,.86)-_oriC.y,dz=B.y-_oriC.z;const l=Math.hypot(dx,dy,dz)||1;dx=dx/l+azarE(-err,err);dy=dy/l+azarE(-err,err)*.6;dz=dz/l+azarE(-err,err);const n=Math.hypot(dx,dy,dz);dx/=n;dy/=n;dz/=n;
  const lim=rayoTapado(_oriC,dx,dy,dz,Math.min(a.alcance,l+60)),s=Math.min(lim,(B.x-_oriC.x)*dx+(B.y-_oriC.z)*dz),x=_oriC.x+dx*s,y=_oriC.y+dy*s,z_=_oriC.z+dz*s;_finC.set(x,y,z_);
  const toca=lim>=s-.5&&s<=a.alcance&&Math.hypot(x-B.x,z_-B.y)<1.9&&y>pie&&y<pie+alto&&!(B.yo&&esquivando())&&!(B.rueda>8);if(toca){const h_=y>pie+alto*.83;cab=cab||h_;D+=(B.tipo?a.dano*(h_?3.2:1):danoHumano(id,rar)*(h_?1.8:1))*Math.max(a.perd?.3:.6,1-s/a.alcance*(a.perd?.7:.4))}else if(i<2)_finC.set(_oriC.x+dx*lim,_oriC.y+dy*lim,_oriC.z+dz*lim);if(!fin)fin=_finC.clone()}
 ecoDisparo(c_,_oriC,fin,id);if(!c_.poli&&typeof redDisparo=='function')redDisparo(c_,_oriC,fin,id);if(D>0)danarDe(B,D*(B.yo&&c_.poli?.05+.012*c_.nivel:B.yo||B.remoto?modoJ().dureza||.7:B.tipo?1:.55),c_,id,cab,dx0/d,dz0/d);
 if(c_.carg<=0){c_.recargaT=a.unoAuno?a.unoAuno*a.carga:a.recarga}ruidoDe(c_,a.larga?300:220)}
const ruidoDe=(c_,r)=>{for(const e of z)if(!e.alerta&&Math.hypot(e.x-c_.x,e.y-c_.y)<r){e.est='investiga';e.tx=c_.x;e.ty=c_.y;e.memo=500}};
/* Lo que se ve y se oye de un disparo ajeno */
function ecoDisparo(c_,o,fin,id){if(Math.hypot(o.x-p.x,o.z-p.y)>900)return;sonar(id,o.x,o.z);trazo(o.clone?o.clone():new THREE.Vector3(o.x,o.y,o.z),fin.clone());if(Math.hypot(o.x-p.x,o.z-p.y)<420){destellar(o.x,o.y,o.z,'#ffd08a',1.6);for(let i=0;i<3;i++)brasas.echar(o.x+Math.sin(c_.r)*i*.6,o.y,o.z+Math.cos(c_.r)*i*.6,{color:i?'#ffa03a':'#fff0c0',luz:4,tam:2.4*(1-i*.2),vida:3,alfa:.95});if(Math.random()<.5)saltar_('pared',fin.x,fin.y,fin.z,0,1,0,.5)}
 /* silbido de las que pasan cerca */const dx=fin.x-o.x,dz=fin.z-o.z,l=dx*dx+dz*dz||1,f=Math.max(0,Math.min(1,((p.x-o.x)*dx+(p.y-o.z)*dz)/l));if(!c_.yo&&Math.hypot(o.x+dx*f-p.x,o.z+dz*f-p.y)<9)sonar('silbido')}
/* --- Daño --- De quien sea a quien sea. "quien" puede faltar (tormenta, caída, infectado). */
function danarDe(B,d,quien,arma,cab,dx=0,dz=0){if(B.tipo){if(B.h>0)golpeZ(B,d,cab,dx,dz,quien);return}if(B.estado=='muerto'||quien&&!enemigos(quien,B))return;
 if(B.poli&&quien===yo)delito('agresion');if(B.yo)return danarYo(d,quien,arma,dx,dz);if(B.remoto&&typeof redDano=='function'&&redDano(B,d,quien,arma,cab))return pintarHerida(B,d,cab,dx,dz,quien);pintarHerida(B,d,cab,dx,dz,quien);
 if(quien){B.ultimo=quien;B.alarma=t;if(!B.obj||B.visto<=0){B.sospecha=quien;B.r=Math.atan2(quien.x-B.x,quien.y-B.y)}}if(B.estado=='caido'){B.h-=d;if(B.h<=0)caer(B,quien,arma);return}
 const e=Math.min(B.escudo,d);B.escudo-=e;B.h-=d-e;if(B.h<=0){B.h=0;caer(B,quien,arma)}else if(B.bot&&!(B.rueda>0)&&t-(B.tRueda||0)>200&&Math.random()<.16+.2*B.hab)rodarComb(B)}
function pintarHerida(B,d,cab,dx,dz,quien){const y=pisoEn(B.x,B.y,B)+(B.alto||0)+altoCuerpo(B)*(cab?.95:.65);if(Math.hypot(B.x-p.x,B.y-p.y)<500){if(B.escudo>0)for(let i=0;i<9;i++)brasas.echar(B.x,y,B.y,{vx:azarE(-.3,.3),vy:azarE(0,.4),vz:azarE(-.3,.3),color:'#58c8ff',luz:3,tam:.6,vida:22,grav:.02});else chispas(B.x,y,B.y,dx,dz,12);sonar('carne',B.x,B.y)}if(quien===yo){marca=10;marcaT=B.h-d<=0&&B.escudo<d?2:cab?1:0;sonar(marcaT==2?'baja':'toque');numeroDano(B.x,y+1.5,B.y,Math.max(1,Math.round(d)),cab?'#ffd23a':B.escudo>0?'#6fd0ff':'#fff')}}
function danarYo(d,quien,arma,dx,dz){if(p.fuera||esquivando()||plano)return;if(quien){p.ultimo=quien;p.ultArma=arma;p.ultT=t;golpeDesde(quien)}if(p.moto&&p.moto.mo.carro){const m=p.moto,D=datosV(m),l=Math.hypot(dx||0,dz||0);if(quien&&l>.1){/* la bala entra por el lado de donde vino */const s=Math.sin(m.r),c=Math.cos(m.r),u=-(dx*c-dz*s)/l,v=-(dx*s+dz*c)/l,k_=Math.min(D.w/2/Math.max(.01,Math.abs(u)),D.l/2/Math.max(.01,Math.abs(v))),X=m.x+(c*u+s*v)*k_,Z=m.y+(-s*u+c*v)*k_,ar=ARMAS[arma]||ARMAS.pistola;balazoVeh(m,X,m.alt+azarE(1.4,m.mo.h-.8),Z,dx/l,0,dz/l,-dx/l,-dz/l,ar.dano?ar:ARMAS.pistola,.8)}else m.salud-=d*.4;d*=.35}lastimar(d);sonar('carne');if(d>12){p.vx+=dx*.2;p.vy+=dz*.2}}
/* Un compañero le pega a un infectado */
function golpeZ(e,d,cab,dx,dz,quien){chispas(e.x,pisoEn(e.x,e.y,e)+(cab?9:6),e.y,dx,dz,10);e.h-=d;e.golpe=TIPOS_Z[e.tipo].recio?0:9;e.kx=(e.kx||0)+dx*.3;e.ky=(e.ky||0)+dz*.3;if(!e.alerta)alertar(e,quien.x,quien.y);if(e.h<=0){e.dx=dx;e.dz=dz;e.emp=1;e.parteF=cab?'cabeza':'torso';e.ajeno=!quien.yo;quien.bajas=(quien.bajas||0)+1}else derribar(e,d>4?1.95:.8,{parte:'torso'})}
function rodarComb(c_,ang){c_.rueda=34;c_.tRueda=t;c_.rang=ang===undefined?c_.r+(Math.random()<.5?1.4:-1.4):ang;c_.post=0}
/* --- Caer, sangrar y levantarse --- Decide quien manda: la partida local o el anfitrión. */
const puedeCaer=q=>equipoDe(q.eq).some(o=>o!==q&&o.estado=='vivo');
function caer(q,quien,arma){if(q.estado=='muerto')return;if(q.poli)return caeAgente(q,quien);const m=modoJ();if(!m)return;if(typeof redCaida=='function'&&redCaida(q,quien,arma))return;const antes=q.estado,va=antes=='vivo'&&!m.sinDerribo&&puedeCaer(q)?'caido':'muerto';if(antes=='caido'&&q.quienT)quien=q.quienT;if(va=='caido')q.quienT=quien;
 if(quien&&(va=='caido'||antes=='vivo')&&quien!==q){quien.bajas=(quien.bajas||0)+1}ponerEstado(q,va,quien,arma);
 /* sin nadie en pie, el equipo queda fuera */if(!equipoDe(q.eq).some(o=>o.estado=='vivo'))for(const o of equipoDe(q.eq))if(o.estado=='caido')ponerEstado(o,'muerto',o.quienT||quien,arma)}
function ponerEstado(q,va,quien,arma){if(typeof redEstado=='function')redEstado(q,va,quien,arma);aplicarEstado(q,va,quien,arma)}
function aplicarEstado(q,va,quien,arma){const m=modoJ();if(q.yo){if(va=='caido'){p.derribado={h:100,n:0};p.h=1;p.escudo=0;p.post=2;p.hace=null;fuego=tiro=false;if(p.moto)bajarMoto();sacudir(.5);sonar('jadeo')}else if(va=='muerto'){p.derribado=null;p.fuera=true;p.h=0;p.hace=null;if(p.moto)bajarMoto();const c_=caerCuerpo(clonHeroe(),{vx:p.vx,vz:p.vy,vy:.05,dura:3000});c_.x=p.x;c_.z=p.y}else{p.derribado=null;p.fuera=false;p.h=m.vidaRevive||30;p.post=1;p.sinDano=90}}
 else{if(va=='muerto'){if(q.m){q.m.visible=true;const c_=caerCuerpo(q.m,{vx:q.vx*.6,vz:q.vy*.6,vy:.08,dura:1500});q.m=null;c_.x=q.x;c_.z=q.y}soltarCuerpo(q)}q.obj=null;q.ayuda=null;q.cura=0;if(va=='caido'){q.h=100;q.escudo=0;q.ruta=null}if(va=='vivo'){q.h=m.vidaRevive||30;q.post=1}q.estado=va}
 if(va!='vivo')noticia(q,va,quien,arma);if(m.alCaer)m.alCaer(q,va,quien,arma)}
/* Copia del protagonista para el cuerpo que queda en el suelo */
function clonHeroe(){const m=persona({...personaje,det:.5*calidadCuerpo});m.position.copy(heroe.position);m.rotation.y=heroeR;S.add(m);return m}
function revivir(q,quien){if(q.estado!='caido')return;if(typeof redRevive=='function'&&redRevive(q,quien))return;ponerEstado(q,'vivo',quien)}
/* --- Camino --- Las calles para lejos, línea recta para cerca y un rodeo cuando algo estorba. */
let turnoRuta=0;
function caminarA(c_,x,y,v){const d=Math.hypot(x-c_.x,y-c_.y);if(d<3)return true;const mj=modoJ();if(mj&&mj.cruzar&&mj.cruzar(c_,x,y,v))return false;let tx=x,ty=y;
 if((t+c_.fase)%25==0||c_.recta===undefined)c_.recta=d<420&&lineaLibre(c_.x,c_.y,x,y);
 if(!c_.recta){const R_=c_.ruta;if(!R_||Math.hypot(R_.x-x,R_.y-y)>70||R_.i>=R_.l.length){if(t>turnoRuta){turnoRuta=t+1;c_.ruta={x,y,i:1,l:calcularRuta(c_.x,c_.y,x,y)};if(c_.ruta.l.length<2)c_.ruta.l=[[c_.x,c_.y],[x,y]]}}
  if(c_.ruta){const l=c_.ruta.l;while(c_.ruta.i<l.length&&Math.hypot(l[c_.ruta.i][0]-c_.x,l[c_.ruta.i][1]-c_.y)<11)c_.ruta.i++;const q=l[Math.min(l.length-1,c_.ruta.i)];/* cada quien por su lado de la calle */const a=(c_.fase%7-3)*2.2;tx=q[0]+(c_.ruta.i<l.length-1?a:0);ty=q[1]+(c_.ruta.i<l.length-1?-a:0)}}
 {const w=porPuerta(c_.x,c_.y,tx,ty);if(w&&(localEn(c_.x,c_.y)||d<70))[tx,ty]=w}const l=Math.hypot(tx-c_.x,ty-c_.y)||1;empujarC(c_,(tx-c_.x)/l,(ty-c_.y)/l,v);return false}
function empujarC(c_,ux,uy,v){if(c_.borde>0){c_.borde--;const x=ux;ux=ux*.15-uy*c_.lado;uy=uy*.15+x*c_.lado}c_.qx=ux*v;c_.qy=uy*v}
function moverComb(c_){const f=c_.rueda>0?.5:.16,agua_=c_.x&&enAgua(c_.x,c_.y)?.6:1;if(c_.rueda>0){c_.rueda--;const q=1-c_.rueda/34,v=q<.42?1.4:q<.8?1:.5;c_.qx=Math.sin(c_.rang)*v;c_.qy=Math.cos(c_.rang)*v}c_.vx+=(c_.qx*agua_-c_.vx)*f;c_.vy+=(c_.qy*agua_-c_.vy)*f;c_.qx=c_.qy=0;if(Math.abs(c_.vx)+Math.abs(c_.vy)<.01)return;
 const x0=c_.x,y0=c_.y,ok=mover(c_,c_.vx,c_.vy),h=Math.hypot(c_.x-x0,c_.y-y0);c_.anda+=h;if(!ok&&!(c_.borde>0)){c_.borde=26+Math.random()*40|0;c_.lado=Math.random()<.5?1:-1}
 c_.atasco=h<.12&&Math.hypot(c_.vx,c_.vy)>.2?(c_.atasco||0)+1:Math.max(0,(c_.atasco||0)-2);if(c_.atasco>260){c_.atasco=0;c_.ruta=null;c_.recta=undefined;if(Math.hypot(c_.x-p.x,c_.y-p.y)>(c_.sigue?70:420)||!libre(c_.x,c_.y,2)){const q=sitioCerca(c_.x,c_.y,60);if(q)[c_.x,c_.y]=q}}}
/* Un punto libre cerca, para sacar a quien quedó encajado o repartir gente y cosas */
function sitioCerca(x,y,r,m=3){for(let i=0;i<60;i++){const a=Math.random()*6.28,d=Math.random()*r*(.3+i/60),X=x+Math.cos(a)*d,Y=y+Math.sin(a)*d;if(libre(X,Y,m)&&!enAgua(X,Y)&&!chocaAuto(X,Y,3))return[X,Y]}return null}
/* --- Cabeza --- */
const DISTANCIA_B={machete:6,pistola:70,escopeta:32,subfusil:62,fusil:125,cerrojo:200,molotov:60,granada:60,...deFichas('dist')},VOTO_B={cerrojo:3,fusil:3.4,subfusil:2.6,escopeta:2.4,pistola:1.6,...deFichas('voto')};
function mejorArma(c_){const o=[...Object.keys(VOTO_B).filter(id=>VOTO_B[id]>0),'machete'],d=c_.obj?Math.hypot(c_.obj.x-c_.x,c_.obj.y-c_.y):90;let m='machete',q=-1;for(const id of o){if(id!='machete'&&c_.rar[id]===undefined)continue;const v=id=='machete'?(d<9?1.2:0):(VOTO_B[id]+c_.rar[id]*.5)-Math.abs(d-DISTANCIA_B[id])/90;if(v>q){q=v;m=id}}return m}
function buscarBlanco(c_,lista,lejos){let m=null,d=1e9;for(const o of lista){const e=Math.hypot(o.x-c_.x,o.y-c_.y),q=e*(o.estado=='caido'?2.4:1);if(e>lejos||q>d)continue;if(q>60&&!o.tipo){let a=Math.abs(lerpAng(0,Math.atan2(o.x-c_.x,o.y-c_.y)-c_.r,1));if(a>1.7&&o!==c_.sospecha)continue;if((o.bajo||0)>1.5&&q>110)continue}if(!seVen(c_,o))continue;m=o;d=q}return m}
/* Un tick de un combatiente manejado por el juego. "plan" decide a dónde va cuando no pelea. */
function avanzarComb(c_,lista,plan){if(c_.estado=='muerto')return;c_.px=c_.x;c_.py=c_.y;if(c_.tira>0)c_.tira--;if(c_.golpe>0)c_.golpe--;if(c_.remoto)return moverRemoto(c_);if(!enRedCliente()&&viajarComb(c_,lista))return;c_.qx=c_.qy=0;c_.bajo=c_.estado=='caido'?2:c_.post;
 if(c_.estado=='caido'){if(!c_.levantan)c_.h-=.028;if(c_.h<=0)return caer(c_,c_.quienT);const q=equipoDe(c_.eq).find(o=>o!==c_&&o.estado=='vivo');if(q&&!c_.levantan&&Math.hypot(q.x-c_.x,q.y-c_.y)>14)caminarA(c_,q.x,q.y,.16);c_.levantan=false;if(c_.vx||c_.vy)c_.r=lerpAng(c_.r,Math.atan2(c_.vx,c_.vy),.05);return moverComb(c_)}
 if(c_.recarga>0)c_.recarga--;if(c_.recargaT>0&&--c_.recargaT==0)c_.carg=ARMAS[c_.arma].carga||0;
 if((t+c_.fase)%14==0){const o=buscarBlanco(c_,lista(c_),c_.lejosV||260);if(o!==c_.obj){if(o)c_.fija=0;c_.obj=o}if(o)c_.visto=30;if(!c_.recargaT){const id=mejorArma(c_);if(id!=c_.arma&&!(c_.tira>10)){c_.arma=id;c_.carg=ARMAS[id].carga||0;c_.recarga=24}}}
 const B=c_.obj&&(c_.obj.tipo?c_.obj.h>0:c_.obj.estado!='muerto')?c_.obj:null;if(!B)c_.obj=null;if(c_.visto>0)c_.visto--;if(c_.sospecha&&t-c_.alarma>240)c_.sospecha=null;
 if(c_.cura>0){if(--c_.cura==0){const k_=c_.curaDe;k_(c_)}if(!(B&&c_.visto>0&&c_.cura>60)){c_.post=1;return moverComb(c_)}c_.cura=0}
 if(B&&c_.visto>0&&!c_.ayuda&&!(c_.arma=='machete'&&!B.tipo&&B.arma!='machete'&&Math.hypot(B.x-c_.x,B.y-c_.y)>24)){pelear(c_,B);return moverComb(c_)}c_.post=0;c_.fija=0;c_.inc=0;
 plan(c_);if(c_.recargaT<=0&&c_.arma!='machete'&&c_.carg<(ARMAS[c_.arma].carga||0)*.5)c_.recargaT=ARMAS[c_.arma].recarga;
 moverComb(c_);if(Math.hypot(c_.vx,c_.vy)>.08)c_.r=lerpAng(c_.r,Math.atan2(c_.vx,c_.vy),.14);else if(c_.sospecha)c_.r=lerpAng(c_.r,Math.atan2(c_.sospecha.x-c_.x,c_.sospecha.y-c_.y),.1)}
function pelear(c_,B){const dx=B.x-c_.x,dy=B.y-c_.y,d=Math.hypot(dx,dy)||1,a=ARMAS[c_.arma],ux=dx/d,uy=dy/d,Z=!!B.tipo;c_.fija++;c_.r=lerpAng(c_.r,Math.atan2(dx,dy),.2);c_.inc=Math.atan2(pisoEn(B.x,B.y,B)+(B.alto||0)-pisoEn(c_.x,c_.y,c_)-c_.alto,d);
 if(!(c_.paso>0)){c_.paso=30+Math.random()*60|0;c_.lat=Math.random()<.3?0:Math.random()<.5?1:-1;if(!Z)c_.post=baseA(c_.arma)!='escopeta'&&Math.random()<.28+.2*c_.hab?1:0}c_.paso--;
 const q=DISTANCIA_B[c_.arma],av=a.cuerpo?1:Z?(d<26?-1:0):d>q*1.35?.8:d<q*.45?-.7:0,la=Z||a.cuerpo?0:c_.lat;const X=ux*av-uy*la*.8,Y=uy*av+ux*la*.8,l=Math.hypot(X,Y);if(l>.1)empujarC(c_,X/l,Y/l,(c_.post?.38:a.cuerpo?1.02:.62)*(Z&&av<0?1.3:1));
 if(a.cuerpo){if(d<11&&c_.recarga<=0){c_.recarga=30;c_.golpe=18;sonar('machete',c_.x,c_.y);danarDe(B,Z?ARMAS.machete.dano:danoHumano('machete')*.8,c_,'machete',false,ux,uy)}return}
 const reac=Z?8:16+(1-c_.hab)*34;if(c_.fija>reac&&c_.recarga<=0&&!(c_.recargaT>0)&&c_.carg>0&&d<a.alcance&&!(c_.rueda>0)){/* ráfagas cortas */if(a.auto&&!Z){if(!(c_.raf>0)){c_.raf=3+Math.random()*7|0;if(c_.rafN){c_.rafN=false;c_.recarga=14+Math.random()*26|0;return}}c_.raf--;c_.rafN=c_.raf<=0}dispararComb(c_,B)}else if(c_.carg<=0&&!(c_.recargaT>0))c_.recargaT=a.recarga||60}
/* --- Infectados contra combatientes --- */
function blancoZ(e){if(enHistoria()||!combs.length)return null;if((t+(e.fase*31|0))%24==0||e.bl&&e.bl.estado=='muerto'){let m=null,d=yo.estado=='muerto'?1e9:Math.hypot(p.x-e.x,p.y-e.y)*(e.bl?1:.85);for(const c_ of combs){if(c_.estado=='muerto')continue;const q=Math.hypot(c_.x-e.x,c_.y-e.y)*(c_===e.bl?.8:1)*(c_.estado=='caido'?1.3:1);if(q<d){d=q;m=c_}}e.bl=m}return e.bl}
/* Persigue y muerde a un combatiente. Devuelve true si se encargó del tick. */
function perseguirComb(e,B,T_){const dx=B.x-e.x,dy=B.y-e.y,q=Math.hypot(dx,dy)||1;if(!e.alerta){if(q<(T_.quieto?45:150)&&(t+(e.fase*97|0))%12==0&&lineaLibre(e.x,e.y,B.x,B.y)){e.alerta=true;e.susto=T_.rapido?4:14;e.est='persigue';e.memo=600}else return false}
 e.est='persigue';e.tx=B.x;e.ty=B.y;const cojo=(e.sin[0]?1:0)+(e.sin[2]?1:0);let s=q<=7?0:e.v*.3*[1,.55,.28][cojo]*(e.repta?.5:1)*(T_.rapido?1:.45+.87*Math.abs(Math.sin((e.anda||0)*.62+e.fase)))*(enAgua(e.x,e.y)?.45:1),G=q>30&&e.guia?e.guia.l[e.guia.i]:null,gd=G?Math.hypot(G[0]-e.x,G[1]-e.y)||1:1,ux=G?(G[0]-e.x)/gd:dx/q,uy=G?(G[1]-e.y)/gd:dy/q;if(!G){const w=porPuerta(e.x,e.y,B.x,B.y,e,B);if(w){const a=w[0]-e.x,b=w[1]-e.y,l=Math.hypot(a,b)||1;ux=a/l;uy=b/l}}if(e.golpe>0||e.susto>0||e.levanta>0)s=0;
 for(const o of z){if(o===e)continue;const a=e.x-o.x,b=e.y-o.y;if(Math.abs(a)<5&&Math.abs(b)<5){const d=Math.hypot(a,b)||.1;if(d<5){ux+=a/d*(5-d)*.3;uy+=b/d*(5-d)*.3}}}if(e.borde>0){e.borde--;const x=ux;ux=ux*.2-uy*e.lado;uy=uy*.2+x*e.lado}
 if(s){if(!mover(e,ux*s,uy*s)&&!(e.borde>0)&&Math.random()<.1){e.borde=50;e.lado=Math.random()<.5?1:-1}e.anda=(e.anda||0)+s;e.mv+=.1}e.r=lerpAng(e.r,Math.atan2(ux,uy),.2);
 if(q<9&&(B.alto||0)<4&&!(e.golpe>0)&&!(e.susto>0)&&!(e.muerde>0)){e.ataca=11;e.muerde=34;danarDe(B,(T_.pega||(e.tipo=='terminal'?14:7))*(B.remoto?1:.55),null,null,false,ux,uy)}
 if(Math.random()<.0016)sonar('grunido',e.x,e.y);return true}
