var fuego=false,derecho=false,tiro=false,tactil=matchMedia('(pointer:coarse)').matches;
document.body.classList.toggle('tactil',tactil);
const conCaptura=()=>!enIso()||modo==2;
c.onmousedown=e=>{e.preventDefault();if(pausa||ruedaAbierta)return;if(e.button==2)derecho=true;if(e.button==0){fuego=tiro=true}};
onmouseup=e=>{if(e.button==2)derecho=false;if(e.button==0)fuego=false};
onkeydown=e=>{const n=traducir(e);usarMando(false);if(n=='tab'&&!pausa){e.preventDefault();if(!e.repeat)abrirRueda();return}
 if(tiendaAbierta){if(n=='escape'||(n=='e'&&!e.repeat)){e.preventDefault();e.mapaHandled=true;e.stopImmediatePropagation();cerrarTienda()}return}
 if(n=='m'&&!e.repeat&&!pausa){e.preventDefault();abrirMapa();return}
 if(mapaVisible&&(n=='m'||n=='escape')){e.preventDefault();e.mapaHandled=true;e.stopImmediatePropagation();cerrarMapa();return}
 if(pausa||e.ctrlKey||e.metaKey)return;k[n]=1;if(n==' '||n.startsWith('arrow'))e.preventDefault();if(e.repeat)return;
 if(n=='e')accion();else if(n==' ')saltar();else if(n=='c'){if(p.moto)atrasC=true;else esquivar()}else if(n=='z')agachar();else if(n=='b')acostar();else if(n=='r')recargarArma();else if(n=='g')curarse();else if(n=='t')energia();else if(n=='q')enIso()||modo!=0||p.moto?girarIso(e.shiftKey?-1:1):golpeFuerte();else if(n=='v'&&modo==0)cambiarVista();else if(n=='p'||n=='arrowup'&&!p.moto)abrirCel();else if(n=='x')p.moto?radioAbajo():cambiarHombro();else if(n=='l'){linterna=!linterna}else if(n=='h')tocarPito();else if((n=='+'||n=='=')&&cambiarAumento(1)||n=='-'&&cambiarAumento(-1)){}else if(n=='+'||n=='=')zoomMeta=Math.max(38,zoomMeta-8);else if(n=='-')zoomMeta=Math.min(115,zoomMeta+8);
 else if(n>='1'&&n<='9')teclaArma(+n)};
/* 1 alterna entre machete y puños. En los modos, 1 es el machete y las demás son las ranuras; en la historia, una tecla por arma básica y 9 recorre las otras */
function teclaArma(n){if(n==1&&p.arma=='machete')return elegirArma('punos');if(!enHistoria()){const id=n==1?'machete':armasP()[n-2];if(id)elegirArma(id);return}if(n<9)return elegirArma(ORDEN_ARMAS[n-1]);const l=NUEVAS_A.filter(id=>p.armas[id]);if(l.length)elegirArma(l[(l.indexOf(p.arma)+1)%l.length])}
onkeyup=e=>{const n=traducir(e);if(n=='tab')cerrarRueda();if(n=='c')atrasC=false;delete k[n]};onblur=()=>{for(const i in k)delete k[i];fuego=derecho=atrasC=false;cerrarRueda()};
c.oncontextmenu=e=>e.preventDefault();
c.addEventListener('wheel',e=>{e.preventDefault();if(pausa||modo!=0)return;if(e.shiftKey)zoomMeta=Math.max(38,Math.min(115,zoomMeta+Math.sign(e.deltaY||e.deltaX)*8));else if(Math.abs(e.deltaY)>3&&performance.now()-ultRueda>90){ultRueda=performance.now();if(!cambiarAumento(-Math.sign(e.deltaY)))cambiarArma(Math.sign(e.deltaY))}},{passive:false});let ultRueda=0;
/* Chrome en Windows a veces manda un salto falso de cientos de píxeles con el mouse capturado: se descarta si no se parece a lo que venía */
let mediaM=0,captT=0,falsosM=0;document.addEventListener('pointerlockchange',()=>{captT=performance.now();mediaM=0});
function pulsoMouse(e){const x=e.movementX||0,y=e.movementY||0,d=Math.hypot(x,y);if(performance.now()-captT<80)return[0,0];if(d>120&&d>mediaM*6+60&&falsosM<2){falsosM++;return[0,0]}falsosM=0;mediaM+=(d-mediaM)*.3;return[x,y]}
let roceT=0,roceM=0,giraId=null,gx=0,gy=0;
function mirar(dx,dy){if(act&&act.arrastre&&act.arrastre(dx,dy))return;if(dx||dy)miroT=performance.now();dx*=AJ.sensMouse;dy*=AJ.sensMouse*(AJ.invertirY?-1:1);if(modo==2){const f=apunta?.0007:.003;th-=dx*f;incl=Math.max(-1.2,Math.min(.2,incl-dy*f));return}if(enIso()||plano)return;const s_=Math.min(1,C.fov/52);th-=dx*.0035*s_;const i0=incl;incl=Math.max(-1.2,Math.min(enPrimera()?1:.75,incl-dy*.003*s_));if(incl<i0)culata.deuda=Math.max(0,culata.deuda-(i0-incl));culata.deudaH*=Math.max(0,1-Math.abs(dx)*.02)}
c.onpointerdown=e=>{if(e.pointerType=='mouse'){if(!conCaptura()||pausa)return;try{const r=c.requestPointerLock&&c.requestPointerLock();if(r&&r.catch)r.catch(()=>{})}catch(_){}return}
 if(!tactil){tactil=true;document.body.classList.add('tactil')}
 c.setPointerCapture(e.pointerId);if(e.clientX>c.clientWidth/2){giraId=e.pointerId;gx=e.clientX;gy=e.clientY}else toque={id:e.pointerId,x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY}};
addEventListener('pointermove',e=>{if(e.pointerType!='mouse')return;if(conMando){/* un roce de la mesa no le quita el turno al mando: hay que mover el mouse de verdad */const a=performance.now();if(a-roceT>350){roceT=a;roceM=0}roceM+=Math.abs(e.movementX)+Math.abs(e.movementY);if(roceM>45)usarMando(false);else return}if(tactil&&(e.movementX||e.movementY)){tactil=false;document.body.classList.remove('tactil')}if(!document.pointerLockElement){cursorX=e.clientX/c.clientWidth*2-1;cursorY=1-e.clientY/c.clientHeight*2}if(ruedaAbierta)moverRueda(e.movementX,e.movementY)});
c.onpointermove=e=>{if(e.pointerType=='mouse'){if(pausa||ruedaAbierta)return;const [mx,my]=pulsoMouse(e);mirar(mx,my)}
 else if(e.pointerId==giraId){if(enIso()&&Math.abs(e.clientX-gx)>90){girarIso(e.clientX>gx?-1:1);gx=e.clientX}else if(!enIso()){mirar((e.clientX-gx)*1.5,e.clientY-gy);gx=e.clientX;gy=e.clientY}}else if(toque&&e.pointerId==toque.id){toque.x=e.clientX;toque.y=e.clientY}};
c.onpointerup=c.onpointercancel=e=>{if(e.pointerId==giraId)giraId=null;if(toque&&e.pointerId==toque.id)toque=null};
const laser=new THREE.Mesh(cubo,new THREE.MeshBasicMaterial({color:new THREE.Color(2.6,.12,.08),transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));laser.scale.set(.25,.25,1);S.add(laser);
const punto_=new THREE.Mesh(new THREE.SphereGeometry(1,8,6),laser.material);S.add(punto_);
