/* Cámaras: isométrica, cenital, tres distancias en tercera persona, primera persona, y en vehículo capó y cine. */
let plano=null;
const VISTAS=['tercera','lejana','hombro','primera','iso','cenital'],VISTAS_V=['tercera','lejana','capo','cine','iso','cenital'],NOMBRE_V={iso:'Isométrica',cenital:'Cenital',tercera:'Tercera persona',hombro:'Sobre el hombro',lejana:'Tercera persona lejana',primera:'Primera persona',capo:'Capó',cine:'Cine'};
const PARAM_V={tercera:{a:27,l:3.4,h:12.4,aA:15,lA:5.6,hA:10.8},hombro:{a:17,l:5.6,h:11.4,aA:10.5,lA:4.3,hA:9.9},lejana:{a:52,l:3,h:19,aA:26,lA:7,hA:12.5}};
let ladoHombro=1,inclIso=Math.atan(1/Math.SQRT2);const camP={a:30,l:8,h:14,libre:1,lista:false},_cm=new THREE.Vector3();
/* La vista que de verdad se usa según si vas a pie o en vehículo */
const vistaReal=()=>p.moto?(vista=='primera'?'capo':vista=='hombro'?'tercera':vista):vista=='capo'||vista=='cine'?'tercera':vista;
function ponerVista(v){const antes=enIso();vista=v;AJ.vista=v;guardarAjustes();focoListo=false;camP.lista=false;cineT=0;if(enIso()){if(document.exitPointerLock)document.exitPointerLock();zoomMeta=Math.max(38,zoomMeta)}else if(antes){incl=-.07;capturar()}aviso='Cámara: '+NOMBRE_V[v];avisoT=90}
function cambiarVista(d=1){if(plano)return;const l=p.moto?VISTAS_V:VISTAS,i=Math.max(0,l.indexOf(vistaReal()));ponerVista(l[(i+d+l.length)%l.length])}
function cambiarHombro(){ladoHombro*=-1}
let ladeo=0;
/* Avance libre de una cámara desde la cabeza hacia atrás */
function tramoLibre(hx,hz,dx,dz,l,alt=-1e9){const ve=s=>cabeP(hx+dx*s,hz+dz*s,1.6,s>8,alt);for(let s=4;s<=l;s+=2)if(!ve(s)){/* punto exacto: si se queda en saltos de dos en dos, la cámara tiembla junto a los muros */let a=s-2,b=s;for(let i=0;i<4;i++){const m=(a+b)/2;ve(m)?a=m:b=m}return Math.max(3,a-1.4)}return l}
/* --- Cámara firme --- Solo se mueve cuando la mueve quien juega. En vehículo acompaña el giro del vehículo conservando hacia dónde se
   miraba; acomodarse sola detrás al manejar es opcional (Configuración › Juego). Nada de rondas ni vaivenes en reposo. */
let miroT=-1e9,atrasC=false,rumboC=null,motoC=null,alineaC=0;
function seguirCamara(dt){const m=p.moto;if(enIso()||plano||modo!=0||charla.activa||enVictoria){rumboC=null;return}if(!m){motoC=null;rumboC=null;return}
 const ya=performance.now();if(motoC!==m||rumboC===null){if(motoC!==m)alineaC=1.2;motoC=m;rumboC=m.r}const a=lerpAng(rumboC,m.r,1-Math.exp(-dt*9));if(!apunta)th+=a-rumboC;rumboC=a;if(apunta||fuego||ruedaAbierta)return;
 if(alineaC>0){alineaC-=dt;if(miroT>ya-400)alineaC=0;th=lerpAng(th,m.r,1-Math.exp(-dt*5))}
 else if(carrera&&NFS.m===m&&ya-miroT>900&&(m.vf||0)>.25)th=lerpAng(th,m.r,1-Math.exp(-dt*3.2));
 else if(AJ.centrar&&ya-miroT>4000&&(m.vf||0)>.25)th=lerpAng(th,m.r,1-Math.exp(-dt*1.6))}
const _cmA=new THREE.Vector3(),_cmQ=new THREE.Quaternion();
/* Al apuntar con una mira puesta, la cámara pasa del hombro al ojo */
function camaraTercera(hx,hy,hz,dt=1/60){if(cel.selfie&&cel.on)return camaraSelfie(hx,hy,hz);if(enVictoria)return camaraVictoria(hx,hy,hz);moverRetroceso(dt);if(act&&act.camara&&!p.moto&&!p.nada&&act.camara(dt))return;seguirCamara(dt);if(atrasC&&!apunta){const a=th,b=incl;th+=Math.PI;incl=-.08;const v=vistaReal();camaraDe(v=='cine'||v=='capo'||v=='primera'?'tercera':v,hx,hy,hz,dt);th=a;incl=b;return}const e=entraMira(),v=vistaReal();if(e<=0||v=='primera')return camaraDe(v,hx,hy,hz,dt);if(e<1){camaraDe(v,hx,hy,hz,dt);_cmA.copy(C.position);_cmQ.copy(C.quaternion)}camaraDe('primera',hx,hy,hz,dt);if(e<1){C.position.lerp(_cmA,1-e);C.quaternion.slerp(_cmQ,1-e)}else camP.lista=false}
let rolC=0;const hombroC=(l,dt)=>{if(camP.hl===undefined)camP.hl=l;return camP.hl+=(l-camP.hl)*(1-Math.exp(-dt*(l<camP.hl?26:4)))};
function camaraDe(v,hx,hy,hz,dt){const v_=v,sq=sacudida*sacudida,a=armaActual(),vm=a.tele?a.vaiven*(k.shift&&aliento>0?0:1)*.0011*ads:0,i2=incl+Math.sin(t/23)*vm+Math.sin(t/57)*vm*.7+temblor(3)*sq*.016,t2=th+Math.cos(t/31)*vm+temblor(4)*sq*.016,fx=Math.sin(th),fz=Math.cos(th),rx=-fz,rz=fx;
 if(v=='primera'){const paso_=anda*.35,m=Math.min(1,Math.hypot(p.vx,p.vy))*(1-ads*.8),tum=p.tumbado>0?5:voltereta>0?Math.sin((1-voltereta/p.esq.T)*Math.PI)*(p.esq.tipo=='rueda'?4:.7):p.barre?3.4:bajaOjos(),e=heroe.userData.escala/ESCALA_PERSONA;C.position.set(hx+fx*.7,hy+8.1*e-tum+Math.abs(Math.sin(paso_))*.07*m-aplasta*3,hz+fz*.7);C.up.set(0,1,0);if(p.agarre){C.position.y-=.4}
  C.lookAt(C.position.x+Math.sin(t2)*Math.cos(i2),C.position.y+Math.sin(i2),C.position.z+Math.cos(t2)*Math.cos(i2));ladeo+=((p.barre?.05:0)-ladeo)*(1-Math.exp(-dt*8));C.rotateZ(temblor(5)*sq*.012+ladeo);return}
 const m=p.moto;if(m&&v=='capo'){const c_=m.mo.carro;_cm.set(0,c_?(m.mo.h*.82):6.6,c_?m.mo.l*.12:1.2).applyEuler(new THREE.Euler(m.cab,m.g.rotation.y,m.incl,'YXZ'));C.position.set(hx+_cm.x,hy+_cm.y,hz+_cm.z);C.up.set(0,1,0);C.lookAt(C.position.x+Math.sin(t2)*Math.cos(i2*.6),C.position.y+Math.sin(i2*.6)-.05,C.position.z+Math.cos(t2)*Math.cos(i2*.6));C.rotateZ(-m.incl*.4+temblor(5)*sq*.02);return}
 if(m&&v=='cine')return camaraCine(hx,hy,hz,dt);
 const q=PARAM_V[v]||PARAM_V.tercera,le=v=='lejana'?1.5:1,at=m?(m.mo.carro?distNfs(m,v):29+Math.min(8,Math.abs(m.vf||0)*4.5))*le:p.agarre?14:q.a+(q.aA-q.a)*ads,la=m?0:(q.l+(q.lA-q.l)*ads)*ladoHombro,al_=m?(m.mo.carro?altoNfs(m,v):13.2)*(v=='lejana'?1.3:1):p.agarre?11:q.h+(q.hA-q.h)*ads-bajaOjos()*.92-(p.barre?1.5:0),k1=camP.lista?1-Math.exp(-dt*9):1;camP.lista=true;camP.a+=(at-camP.a)*k1;camP.l+=(la-camP.l)*k1;camP.h+=(al_-camP.h)*k1;/* los escalones y andenes no le pegan saltos a la cámara */{if(k1==1||Math.abs(hy-camP.y)>9)camP.y=hy;camP.y+=(hy-camP.y)*(1-Math.exp(-dt*(m?22:15)));hy=camP.y}
 /* primero el hombro, luego hacia atrás: así no se mete en los muros */const ll=Math.abs(camP.l),sl=Math.sign(camP.l)||1,L=m?0:tramoLibre(hx,hz,rx*sl,rz*sl,ll+1.6,hy+camP.h-2)-1.6,hl=hombroC(Math.min(ll,Math.max(0,L)),dt),X=hx+rx*sl*hl,Z=hz+rz*sl*hl,d=tramoLibre(X,Z,-fx,-fz,camP.a,hy+camP.h-2)/camP.a;/* se acerca de una vez y solo se aleja cuando lleva un momento despejado: adentro no bombea */if(d<camP.libre-.004){camP.libre+=(d-camP.libre)*(1-Math.exp(-dt*30));camP.esp=.45}else if((camP.esp=(camP.esp||0)-dt)<0)camP.libre+=(d-camP.libre)*(1-Math.exp(-dt*3.2));
 const D=camaraNado(X,Z,fx,fz,camP.a*camP.libre,hy+camP.h-Math.sin(i2)*camP.a),x=X-fx*D,z_=Z-fz*D;C.position.set(x,Math.max((p.nada?alturaTerreno(x,z_)-profundidadCauce(x,z_)-1:alturaTerreno(x,z_))+3,hy+camP.h-Math.sin(i2)*D-(p.nada&&hondo>1.5?5:0)),z_);C.up.set(0,1,0);C.lookAt(C.position.x+Math.sin(t2)*Math.cos(i2),C.position.y+Math.sin(i2),C.position.z+Math.cos(t2)*Math.cos(i2));C.rotateZ(temblor(5)*sq*.012+(m&&!m.mo.carro?rolC=(rolC||0)+((m.incl||0)*-.13-(rolC||0))*(1-Math.exp(-dt*6)):0))}
/* Cámara de cine para vehículos: planos fijos junto a la vía que siguen el carro y cambian solos */
let cineT=0;const cineP=new THREE.Vector3();
function camaraCine(hx,hy,hz,dt){const m=p.moto,v=Math.hypot(m.vx,m.vy),[fx,fz]=adelante(m.r);cineT-=dt;const lejos=Math.hypot(cineP.x-hx,cineP.z-hz);if(cineT<=0||lejos>130||(cineT<4&&!lineaLibre(cineP.x,cineP.z,hx,hz))){cineT=6;for(let i=0;i<14;i++){const d=azarE(24,62)*(v>.4?1:.5),l=azarE(9,22)*(Math.random()<.5?-1:1),x=hx+fx*d+fz*l,z_=hz+fz*d-fx*l;if(i==13||libre(x,z_,2,true)&&lineaLibre(x,z_,hx,hz)){cineP.set(x,pisoEn(x,z_)+azarE(2.5,11),z_);break}}}
 C.position.copy(cineP);C.up.set(0,1,0);C.lookAt(hx+m.vx*4,hy+4,hz+m.vy*4);C.rotateZ(Math.sin(cineT*.7)*.03)}
/* Aumento de la mira: abre o cierra el campo visual con suavidad */
function campoVisual(){if(plano)return plano.fov||42;const m=p.moto;if(m)return 55+(m.mo.carro?Math.min(16,Math.hypot(p.vx,p.vy)*6):Math.min(20,Math.hypot(p.vx,p.vy)*8))+(vistaReal()=='capo'?8:0)+NFS.fov-(vistaReal()=='cine'?18:0);const v=vistaReal(),b=v=='primera'?68:v=='hombro'?52:55,z_=1+(zoomMira()-1)*ads*ads*(3-2*ads);return Math.atan(Math.tan(b*Math.PI/360)/z_)*360/Math.PI+fovC()}
/* El campo visual se abre con la velocidad */
let fovV=0;const fovC=()=>{const m=plano||apunta?0:p.barre?6:p.tac>0?7:k.shift&&Math.hypot(p.vx,p.vy)>.8?3.2:0;return fovV+=(m*.6-fovV)*.08};
let aliento=200,adsL=0,adsU=0;
/* Cuánto apunta (0..1) y cuánto aire queda para sostener la mira */
function avanzarMira(){const a=armaActual(),pide=apunta&&!a.cuerpo&&!(recargando>0&&!a.unoAuno)&&!ocupado();if(ads!==adsU)adsL=ads;adsL=Math.max(0,Math.min(1,adsL+(pide?a.rapidez*.52:-.11)));adsU=ads=adsL*adsL*(3-2*adsL);ciclo++;if(ads>.5&&k.shift)aliento=Math.max(-90,aliento-1);else aliento=Math.min(200,aliento+(aliento<0?.5:1))}
/* Retícula: cuatro trazos que se abren con la dispersión real, punto central y aspa al acertar */
let cruzR=0,cruzK='';
function dibujarCruz(iso,a){const oculta=act&&act.sinArmas&&act.sinArmas()||ruedaAbierta||plano||p.moto&&!iso&&!apunta&&!fuego||modo==2&&alzar>.1||!iso&&modo==0&&((a.tele||conMiraPuesta()&&AJ.porMira)&&ads>.6||enPrimera()&&ads>.55&&!a.cuerpo)||iso&&tactil,err=dispersion(a);cruzR+=((iso?6:5+Math.min(60,err*c.clientHeight/(2*Math.tan(C.fov*Math.PI/360))))-cruzR)*.35;
 const enemigo=iso?!!(miraIso&&miraIso.e):false,k_=[oculta,Math.round(cruzR),marca>0,marcaT,enemigo,a.cuerpo||a.lanza,!!a.perd].join();if(k_==cruzK)return;cruzK=k_;cruz.style.display=oculta?'none':'';cruz.style.setProperty('--r',Math.round(cruzR)+'px');cruz.classList.toggle('acierto',marca>0);cruz.classList.toggle('baja',marcaT==2);cruz.classList.toggle('cabeza',marcaT==1);cruz.classList.toggle('aro',!!a.perd);cruz.classList.toggle('enemigo',enemigo);cruz.classList.toggle('sola',!!(a.cuerpo||a.lanza))}
