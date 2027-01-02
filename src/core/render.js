/* Dibujo de cada fotograma: cámaras, poses y luces móviles. */
let giroIso=Math.PI/4,giroMeta=Math.PI/4,zoomIso=42,zoomMeta=42,heroeR=0,ocl=0;const focoIso=new THREE.Vector3(),INCL_ISO=Math.atan(1/Math.SQRT2);let focoListo=false;
const lerpAng=(a,b,f)=>a+((((b-a+Math.PI)%(2*Math.PI))+2*Math.PI)%(2*Math.PI)-Math.PI)*f;
function girarIso(d){giroMeta+=d*Math.PI/4}
/* ¿Algo tapa al jugador? Se recorre la línea hacia la cámara y se compara con las alturas de los edificios. */
function tapado(x,y,h){const s=Math.sin(giroIso),q=Math.cos(giroIso),lejos=Math.hypot(x-CI[0],y-CI[1])<380?230:95,tan=Math.tan(inclIso);
 for(let a=5;a<lejos;a+=4){const X=x+s*a,Y=y+q*a;if(dentro(X,Y)&&h+a*tan<alturaTerreno(X,Y)+(lejos>100?205:62)&&(choca(X,Y,true)||localEn(X,Y)))return 1}
 for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)for(const [tx,tz] of troncos[((x+s*65)/60+i|0)+','+((y+q*65)/60+j|0)]||[]){const u=tx-x,v=tz-y,a=u*s+v*q;if(a>1&&a<130&&Math.abs(u*q-v*s)<32)return 1}return 0}
/* Temblor: ruido suave (no senos que se repiten), con peso según el cuadrado del golpe */
const tablaT=Array.from({length:256},()=>Math.random()*2-1),temblor=(c_,f=17)=>{const x=performance.now()/1000*f+c_*37.3,i=Math.floor(x),u=x-i,s=u*u*(3-2*u);return(tablaT[i&255]*(1-s)+tablaT[i+1&255]*s)*.75+tablaT[(i*3+c_*11)&255]*.25*(1-Math.abs(u*2-1))};
function camaraIso(hx,hy,hz,w,h,dt){inclIso+=((vista=='cenital'?1.36:INCL_ISO)-inclIso)*(focoListo?1-Math.exp(-dt*5):1);
 const m=p.moto,v=m?Math.hypot(m.vx,m.vy):0;giroIso+=(giroMeta-giroIso)*(1-Math.exp(-dt*7));const zq=zoomMeta*(1+Math.min(.55,v*.2)+(m&&m.mo.carro?.22:0))*(apunta?.92:1);zoomIso+=(zq-zoomIso)*(1-Math.exp(-dt*3));
 const ad=m?16:0,lm_=22+(m||!miraDe(p.arma)?0:Math.min(85,(zoomMira()-1)*17)*ads),fm_=apunta?.3+(lm_-22)*.004:.13,mx=miraIso&&!tactil?Math.max(-lm_,Math.min(lm_,(miraIso.punto.x-hx)*fm_)):0,mz=miraIso&&!tactil?Math.max(-lm_,Math.min(lm_,(miraIso.punto.z-hz)*fm_)):0;
 const X=hx+mx+(m?m.vx*ad:0),Z=hz+mz+(m?m.vy*ad:0),f=focoListo?1-Math.exp(-dt*6.5):1;focoIso.x+=(X-focoIso.x)*f;focoIso.z+=(Z-focoIso.z)*f;focoIso.y+=(hy+5-focoIso.y)*f;focoListo=true;
 const sq=sacudida*sacudida,T_=performance.now()/1000,pc=conSacudida?culata.v*26:0,di=th-giroIso,sx=temblor(1)*sq*4.4-Math.sin(di)*pc,sy=temblor(2)*sq*4.4+Math.cos(di)*pc*.6,co=Math.cos(inclIso)*520,a=w/h;
 CIso.left=-zoomIso*a;CIso.right=zoomIso*a;CIso.top=zoomIso;CIso.bottom=-zoomIso;CIso.position.set(focoIso.x+Math.sin(giroIso)*co,focoIso.y+Math.sin(inclIso)*520,focoIso.z+Math.cos(giroIso)*co);CIso.up.set(0,1,0);CIso.lookAt(focoIso);
 CIso.translateX(sx);CIso.translateY(sy);CIso.rotateZ(sx*.004);CIso.updateProjectionMatrix();CIso.updateMatrixWorld()}
/* Lleva la mano izquierda al guardamanos: codo por ley de cosenos y hombro girado hacia el punto. */
const _ap=new THREE.Vector3(),_ah=new THREE.Vector3();
function apoyarMano(br,m=enMano[p.arma],de=heroe){const art=br.userData.art;_ap.copy(m.userData.izq||m.userData.boca.position);de.updateMatrixWorld(true);br.parent.worldToLocal(m.localToWorld(_ap)).sub(br.position);
 const A=Math.abs(art.position.y),B=9.4,l=Math.max(4,Math.min(A+B-.1,_ap.length())),b=Math.PI-Math.acos(Math.max(-1,Math.min(1,(A*A+B*B-l*l)/(2*A*B))));
 art.rotation.set(-b,0,0);_ah.set(0,-A-B*Math.cos(b),B*Math.sin(b)).normalize();br.quaternion.setFromUnitVectors(_ah,_ap.normalize());de.userData.apoya=1}
/* Postura de cada arma: [hombro x, y, z, codo, giro del torso, inclinación del arma]. Baja al caminar, al trote y en tiro. */
const POSTURA={pistola:{baja:[-.62,.12,.1,-.95,-.08,.35],corre:[-.5,.1,-.05,-1.25,0,-.35],tiro:[-1.5,.06,.16,-.06,-.1,0]},subfusil:{baja:[-.42,.35,-.05,-1.15,-.3,.3],corre:[-.35,.3,-.1,-1.5,-.2,-.3],tiro:[-1.0,.42,0,-.55,-.42,0]},escopeta:{baja:[-.4,.55,-.1,-1.1,-.35,.42],corre:[-.3,.75,-.1,-1.55,-.3,-.45],tiro:[-.74,.55,0,-.82,-.55,0]},fusil:{baja:[-.42,.5,-.1,-1.05,-.38,.42],corre:[-.3,.7,-.1,-1.5,-.3,-.45],tiro:[-.72,.55,0,-.84,-.55,0]},cerrojo:{baja:[-.36,.6,-.12,-1.05,-.4,.5],corre:[-.28,.8,-.12,-1.5,-.35,-.5],tiro:[-.72,.56,0,-.84,-.58,0]}};for(const id of NUEVAS_A)POSTURA[id]=POSTURA[baseA(id)];let alzada=0;
/* Pose del héroe según lo que hace: conducir, rodar, golpear, apuntar, recargar o caminar. */
function posarHeroe(hx,hy,hz,dt){posarHeroe_(hx,hy,hz,dt);if(p.cascoQ&&!p.moto&&!p.tumbado&&!p.nada&&!plano)posarQuitaCasco(heroe.userData);if(p.preso>0||detP>4)posarPreso(heroe.userData,heroe.userData.ext)}
function posarHeroe_(hx,hy,hz,dt){if(enVictoria&&!p.moto)return bailar(hx,hy,hz);if(p.sienta)return posarSentado(hx,hy,hz);const u=heroe.userData,e=u.ext,a=armaActual();for(const id of ORDEN_ARMAS)enMano[id].visible=id==p.arma;mano.rotation.set(a.cuerpo?.42:Math.PI/2,0,0);
 if(act&&act.pose&&!p.moto&&!p.nada&&act.pose(hx,hy,hz,dt)){enMano[p.arma].visible=false;return}
 const tira=(apunta||cadera>0)&&!a.cuerpo&&!a.lanza;
 if(p.moto){const m=p.moto;(p.asiento?posarPasajero(heroe,m,p.asiento,ix(m),m.g.position.y,iy(m)):posarEnMoto(heroe,m,ix(m),m.g.position.y,iy(m)));heroe.visible=seVeEn(m,p.asiento||0);heroeR=heroe.rotation.y;enMano[p.arma].visible=tira;if(tira){let d=lerpAng(0,th-heroe.rotation.y,1);u.tronco.rotation.y=Math.max(-1.4,Math.min(1.4,d));e[1].rotation.set(-1.6-.3+retroceso*-.25,0,0);e[1].userData.art.rotation.x=0}return}
 const v=Math.hypot(p.vx,p.vy);if(p.entra&&!p.entra.f)th=lerpAng(th,p.entra.r||th,enIso()?1:.08);heroeR=lerpAng(heroeR,!tira&&golpeM<=0&&!fuego&&!p.entra&&!charla.activa&&!plano&&!enPrimera()?(v>.08?Math.atan2(p.vx,p.vy):heroeR):th,1-Math.exp(-dt*(tira?22:13)));
 andar(heroe,v>.03?anda*.35:0,Math.min(1.35,v*1.5));if(v<=.03){u.tronco.rotation.x=.04+Math.sin(performance.now()/900)*.015}
 heroe.rotation.set(0,heroeR,0);heroe.position.set(hx,hy,hz);if(charla.activa){heroe.scale.setScalar(u.escala);enMano[p.arma].visible=false;posarCharla(heroe,charla.habla=='yo'&&charla.escribe);return}{const q=u.escala;heroe.scale.set(q*(1+aplasta*.6),q*(1-aplasta),q*(1+aplasta*.6))};
 if(p.nada){posarNado(u,e,dt);return}tendidoN=0;if(posarEntrada(u,e))return;
 if(!(p.tumbado>0)&&!p.agarre&&modo==0&&posarCuerpo(hx,hy,hz))return;const LE=p.tumbado>0||p.agarre||modo!=0?0:posarBajo(hx,hy,hz);
 if(p.derribado&&!modoJ().tiraCaido){const s_=Math.sin(anda*.5);enMano[p.arma].visible=false;e[1].rotation.set(-2.5+s_*.35,0,.2);e[3].rotation.set(-.9,0,-.35);e[1].userData.art.rotation.x=-.8;e[3].userData.art.rotation.x=-1.6;return}
 if(p.hace&&!p.hace.camina){u.tronco.rotation.x+=.3;e[1].rotation.set(-1,0,.3);e[3].rotation.set(-1,0,-.3);e[1].userData.art.rotation.x=e[3].userData.art.rotation.x=-1+Math.sin(t*.3)*.15;enMano[p.arma].visible=false;return}
 if(p.tumbado>0){heroe.rotation.x=1.45;heroe.position.y+=1;return}
 const alza_=enIso()?0:incl;if(p.agarre){const w=Math.sin(t*.4);e[1].rotation.set(-1.25+w*.12,0,.25);e[3].rotation.set(-1.25-w*.12,0,-.25);e[1].userData.art.rotation.x=e[3].userData.art.rotation.x=-.75;u.tronco.rotation.set(-.24+w*.05,w*.12,0);u.cabeza.rotation.set(-.2,w*.25,0);enMano[p.arma].visible=false;return}
 if(golpeM>0&&(a.cuerpo||a.lanza)){const f=1-golpeM/18,w=a.lanza?0:comboM;e[1].rotation.set(-2.9+Math.sin(f*Math.PI*.5)*2.4,0,w==1?-.7+f*1.4:.5-f*1);e[1].userData.art.rotation.x=-.5*(1-f);u.tronco.rotation.y=(w==1?-.7:.75)*(1-f*2)*.7;u.tronco.rotation.x=.1+f*.32;if(!a.lanza)mano.rotation.x=.25+f*.5;return}
 if(a.cuerpo||a.lanza){e[1].userData.art.rotation.x-=.45;return}
 const m=enMano[p.arma],P_=POSTURA[p.arma]||POSTURA.pistola,r=retroceso*.2,f=suave01(0,1,ads),corre=k.shift&&v>.8&&!apunta&&!tira&&!(p.sf<=0);animarArma(m,p.arma);
 const alza=tira||ads>.05?1:0;alzada+=((alza&&recargando<=0||alza&&a.unoAuno?1:0)-alzada)*(1-Math.exp(-dt*(a.larga?13:18)));const g=Math.max(alzada,tendidoP()),X=(i,x,y,z_)=>{const q=e[i].rotation;q.x+=(x-q.x)*1;q.y=y;q.z=z_};
 /* mezcla entre la postura baja del arma y la de tiro */
 const B=corre?P_.corre:P_.baja,A=P_.tiro,mz=(i)=>B[i]+((A[i]||0)-B[i])*g,al2=alza_*g,bam=(1-g)*Math.sin(anda*.35)*Math.min(.12,v*.12);
 X(1,mz(0)-al2-r*g+bam-LE,mz(1),mz(2));e[1].userData.art.rotation.x=mz(3)-r*.4*g;u.tronco.rotation.y=mz(4);u.cabeza.rotation.y=-mz(4)*.9;u.tronco.rotation.x+=-retroceso*.06*g+(a.larga?.05*g:0);u.cabeza.rotation.z=a.larga?-.16*f*g:0;u.cabeza.rotation.x+=-al2*.5;if(p.esq&&voltereta>0&&p.esq.tipo=='paso'){/* paso lateral: cede la cadera y se ladea hacia donde va */const f_=1-(voltereta-alfa)/p.esq.T,s_=Math.sin(Math.min(1,f_)*Math.PI),dl=(p.vdx*-Math.cos(heroeR)+p.vdy*Math.sin(heroeR)),df=p.vdx*Math.sin(heroeR)+p.vdy*Math.cos(heroeR);heroe.rotation.z=dl*.26*s_;heroe.rotation.x=df*.2*s_;heroe.position.y-=s_*1.1;ponerPie(e[0],25-6.4*s_,df*7*s_,-.1-.38*s_*Math.max(0,-dl));ponerPie(e[2],25-6.4*s_,-df*5*s_,.1+.38*s_*Math.max(0,dl))}
 mano.rotation.set(Math.PI/2-(m.userData.rx||0)+mz(5),0,(m.userData.rz||0));apoyarMano(e[3]);
 if(p.robando){u.tronco.rotation.x=.75;e[1].rotation.x=-1.2+Math.sin(t*.5)*.1;e[3].rotation.x=-1.3+Math.cos(t*.4)*.1}}
function crearCaja(o){const q=colorCaja[o.tipo],m=new Molde().caja('#4a3a28',6,4.6,6,0,0,0,{b:.4});for(const s of[-1,1])for(const r of[-1,1])m.caja('#2a2018',.8,5,.8,s*2.8,0,r*2.8,{b:.15});m.caja(q,6.2,.7,1.4,0,1.2,0,{luz:1.5,b:.1}).caja(q,1.4,.7,6.2,0,1.2,0,{luz:1.5,b:.1}).caja(q,2.6,.3,2.6,0,2.4,0,{luz:1.8,b:.1});return m.geo()}
const geosCaja={},matAnilloSi=new THREE.MeshBasicMaterial({color:new THREE.Color(1.5,1.05,.2)});
let anchoP=0,altoP=0,pixelP=0;const hayV=new Set();
function ajustarLienzo(w,h){if(h!=altoP)escalaPixel=escalaDeseada();if(w!=anchoP||h!=altoP||pixelP!=escalaPixel){anchoP=w;altoP=h;pixelP=escalaPixel;R.setPixelRatio(escalaPixel);R.setSize(w,h,false)}}
function dibujar(dt=1/60){const w=c.clientWidth||1,h=c.clientHeight||1;ajustarLienzo(w,h);C.aspect=w/h;
 const iso=enIso(),hx=ix(p),hz=iy(p),sal=p.psalto===undefined?salto:p.psalto+(salto-p.psalto)*alfa,hy=modo==1?p.alt:p.moto?p.moto.alt:pisoJugador(hx,hz)+sal;UNI.tiempo.value+=dt;sacudida=Math.max(0,sacudida-dt*1.7);
 dibujarMotos();dibujarTalleres();dibujarCarrera();dibujarActividad(dt);heroe.visible=modo!=2;posarHeroe(hx,hy,hz,dt);dibujarCel(dt);if((enPrimera()&&!p.moto||p.fuera||p.enBus)&&!enVictoria)heroe.visible=false;
 if(iso){camaraIso(hx,hy,hz,w,h,dt);if(conMando)cursorMando(hx,hy,hz);if(!tactil)miraIso=mirarIso();if(!pausa&&!ruedaAbierta){if(conMando){if(miraMando)th=Math.atan2(miraIso.punto.x-hx,miraIso.punto.z-hz);else if(Math.hypot(p.vx,p.vy)>.08&&!fuego&&!apunta)th=Math.atan2(p.vx,p.vy)}else if(tactil){if(!fuego&&Math.hypot(p.vx,p.vy)>.08)th=Math.atan2(p.vx,p.vy)}else if(miraIso)th=Math.atan2(miraIso.punto.x-hx,miraIso.punto.z-hz)}}
 else if(modo==1){const [cx,cz]=mundo(60,10);C.position.set(cx,p.alt+70,cz);C.up.set(0,1,0);C.lookAt(p.x,p.alt+8,p.y)}
 else if(modo==2){const [cx,cz]=mundo(-33,105),base_=nivelPlaza(),sq=sacudida*sacudida*.01;C.position.set(cx,base_+148,cz);C.up.set(0,1,0);C.lookAt(cx+Math.sin(th+sq)*Math.cos(incl),base_+148+Math.sin(incl+sq),cz+Math.cos(th+sq)*Math.cos(incl))}
 else if(plano)camaraPlano(dt);
 else{camaraTercera(hx,hy,hz,dt);mecerCamara(dt)}
 dibujarVista(dt);
 /* mira láser y punto */
 const a=armaActual(),conLaser=(apunta&&(iso||a.verde)||a.verde&&cadera>0)&&modo==0&&!plano&&!a.cuerpo&&!a.lanza&&!(a.tele&&ads>.9&&!iso);laser.material.color.setRGB(...(a.verde?[.12,2.6,.3]:[2.6,.12,.08]));laser.visible=punto_.visible=conLaser;if(marca>0)marca--;dibujarCruz(iso,a);
 if(iso&&!tactil){cruz.style.left=(cursorX*.5+.5)*100+'%';cruz.style.top=(.5-cursorY*.5)*100+'%'}else{cruz.style.left=cruz.style.top='50%'}
 puntoFoco=null;if(ads>.3&&!iso&&modo==0&&!conLaser)puntoFoco=impacto(0,a.alcance).punto;if(conLaser){heroe.updateMatrixWorld(true);const ini=boca(),fin=impacto(0,a.alcance).punto;laser.scale.set(iso?.16:.1,iso?.16:.1,ini.distanceTo(fin));laser.position.copy(ini).lerp(fin,.5);laser.lookAt(fin);punto_.position.copy(fin);puntoFoco=(puntoFoco||new THREE.Vector3()).copy(fin);punto_.scale.setScalar(.4)}
 hayV.clear();for(const o of z)hayV.add(o);for(const o of cajas)hayV.add(o);for(const o of civ)hayV.add(o);for(const [o,m] of vivos)if(!hayV.has(o)){S.remove(m);vivos.delete(o)}
 sincronizar(z,crearZombi,(e,m)=>{m.visible=Math.hypot(e.x-p.x,e.y-p.y)<(iso?330:900*Math.max(.62,alcanceVista));if(m.visible){const d_=Math.hypot(e.x-p.x,e.y-p.y);const n=nivelCuerpo(m,d_,iso);if(tocaPose(e,n)){e.posado=true;posarZombi(e,m)}else if(!e.repta&&!m.rotation.x)m.position.set(ix(e),pisoEn(ix(e),iy(e),e),iy(e))}});
 sincronizar(civ,crearCivil,(q,m)=>{const X=ix(q),Y=iy(q);m.position.set(X,pisoEn(X,Y),Y);m.rotation.y=q.r;const n=nivelCuerpo(m,Math.hypot(X-p.x,Y-p.y),iso);if(tocaPose(q,n)){q.posado=true;andar(m,t*.4+q.x*0,q.huye?1.3:.9)}});
 sincronizar(cajas,o=>{const m=new THREE.Mesh(geosCaja[o.tipo]||(geosCaja[o.tipo]=crearCaja(o)),matMate);m.castShadow=true;S.add(m);return m},(o,m)=>{m.visible=Math.hypot(o.x-p.x,o.y-p.y)<700;const T_=performance.now()/1000;m.position.set(o.x,pisoEn(o.x,o.y,o)+3.6+Math.sin(T_*2+o.x)*.5,o.y);m.rotation.y=T_*.7});
 const lo=objetivoActual(),l=lo||lugares[0],obj=lugares.indexOf(l),an=Math.atan2(l[2]-hz,l[1]-hx);anillos.forEach((r,i)=>{r.visible=i==obj&&enHistoria();r.material=matAnilloSi});
 flecha.visible=modo==0&&iso&&!!lo;flecha.scale.setScalar(.42);const fx=hx+Math.cos(an)*15,fz=hz+Math.sin(an)*15;flecha.position.set(fx,Math.max(hy,alturaTerreno(fx,fz))+2.6,fz);flecha.rotation.y=Math.atan2(l[1]-hx,l[2]-hz);
 /* rifle del campanario */
 alzar=modo==2?Math.max(0,Math.min(1,alzar+(apunta?.07:-.09)*dt*60)):0;const suave=alzar*alzar*(3-2*alzar),golpe=Math.max(0,(recarga-30)/15),cerrojo=recarga>6&&recarga<30?Math.sin((30-recarga)/24*Math.PI):0;rifle.visible=modo==2&&suave<.93;const tele=modo==0&&!iso&&!plano&&!p.moto&&a.tele&&ads>.92;mirilla.style.display=modo==2&&suave>=.93?'block':'none';mirilla.style.transform='translateY('+-golpe*30+'px)';if(tele)heroe.visible=false;
 rifle.position.set(2.4*(1-suave),-2.2+1.15*suave-golpe*.2,-6.5+1.8*suave+golpe);rifle.rotation.set(golpe*.18,.13*(1-suave),-.25*cerrojo);manija.position.z=.6+cerrojo*.9;
 dibujarNfs(dt);C.near=enPrimera()&&!p.moto&&!enVictoria?.4:1;C.fov=enVictoria?46:modo==2?55-39*suave:modo==1?55:campoVisual();C.updateProjectionMatrix();C.updateMatrixWorld();dibujarVisor(dt);
 const q=modo==0||modo==2?interaccion():null;pintarInteraccion(q);
 /* oclusión: solo se transparenta cuando algo tapa de verdad al personaje */
 UNI.jugador.value.set(hx,hy+4.5,hz);UNI.radioOcl.value=p.moto?p.moto.mo.carro?42:32:25;ocl+=((iso&&tapado(hx,hz,hy+3)?1:0)-ocl)*(1-Math.exp(-dt*7));UNI.oclusion.value=ocl<.02?0:ocl;
 iluminar(iso?focoIso.x:hx,iso?focoIso.z:hz);
 vistaBajoAgua();
 /* faro de la moto o linterna del jugador */
 const m=p.moto,d=m?m.g.rotation.y:apunta||cadera>0||iso?th:heroeR,sx=Math.sin(d),sz=Math.cos(d);const lm=m?m.mo.carro?m.mo.l/2+.4:3.6:2;faro.position.set(hx+sx*lm,hy+(m?5:7.4),hz+sz*lm);faro.target.position.set(hx+sx*60,Math.max(pisoEn(hx+sx*60,hz+sz*60),hy-12)+2,hz+sz*60);faro.target.updateMatrixWorld();faro.intensity=modo==0?(m?1.5*luzVeh(m):linterna?.8*armaActual().luz*((q=>q&&!q.ruina&&!q.apagada?.28:1)(localEn(p.x,p.y))):0)*(.12+.88*luzNoche)*(luzNoche>.08||dentroC>0?1:Math.max(0,luzNoche/.08)):0;faro.angle=m?m.mo.carro?.56:.42:.5;if(plano&&(plano.charla||C.position.distanceTo(plano.foco)<60)){/* luz de relleno junto a la cámara: que se lean las caras */_pd.copy(plano.foco).sub(C.position).setY(0).normalize();faro.position.set(C.position.x-_pd.z*3,C.position.y+3.2,C.position.z+_pd.x*3);faro.target.position.copy(plano.foco);faro.target.updateMatrixWorld();faro.angle=.6;faro.intensity=(.1+.3*luzNoche)*Math.min(plano.charla?3:2,Math.max(1,faro.position.distanceTo(plano.foco)/7))}
 if(enVictoria){/* foco de escenario: quien gana se ve bien a cualquier hora */faro.position.set(C.position.x,C.position.y+5,C.position.z);faro.target.position.set(hx,hy+7,hz);faro.target.updateMatrixWorld();faro.angle=.5;faro.intensity=.75+.5*luzNoche}
 if(uFinal.visor.value==2){/* iluminador infrarrojo: solo se ve por la mira nocturna */C.getWorldDirection(_pd);faro.position.copy(iso?_ra.set(hx,hy+7,hz):C.position);faro.target.position.copy(faro.position).addScaledVector(iso?_pd.set(Math.sin(th),-.05,Math.cos(th)):_pd,60);faro.target.updateMatrixWorld();faro.angle=.5;faro.intensity=1.5*luzNoche}
 const br=1-luzNoche*.62;for(const x of basicos)x.color.setScalar(br);for(const r of rotulos){const d_=Math.hypot(r.position.x-hx,r.position.z-hz);r.visible=modo!=2&&d_>70&&d_<(iso?260:800)}
 uHumo.niebla.value.copy(S.fog.color);humaredas.visible=!iso;cielo.visible=!iso;if(lejosT){lejosT.visible=!iso;uLejos.ojo.value.copy(C.position);uLejos.alcance.value=S.fog.far}verTerreno(iso?focoIso.x:hx,iso?focoIso.z:hz);verLosas();verCuadrantes(C.position.x,C.position.z,iso?50:C.fov);cielo.position.copy(C.position);uCielo.nubes.value=clima.nubes;UNI.cerca.value.set(iso?focoIso.x:hx,iso?focoIso.z:hz,iso?5000:Math.min(700,950*alcanceVista));verCasasLejos(iso?0:950*alcanceVista,hx,hz);actualizarManojos(iso?focoIso.x:hx,iso?focoIso.z:hz,iso?Math.ceil(zoomIso*Math.max(2.4,w/h*1.35)/30)*30+90:950*alcanceVista,iso?null:C);if(!pausa)vigilarMemoria(C);
 if(R.setClearColor)R.setClearColor(colorNiebla,1);dibujarModo(dt);if(p.mis){dibujarPersonas(pausa?0:dt);dibujarObjetosM()}dibujarMascotas(pausa?0:dt);dibujarMatias(pausa?0:dt);dibujarPolicia(pausa?0:dt);dibujarFauna(pausa?0:dt);dibujarVictoria(dt);dibujarLocales(pausa?0:dt);if(!pausa)moverTelas(heroe,dt);efectos(camara());avanzarLOD(iso,hx,hy,hz);renderizar(camara());marcarHUD()}
