/* Dibujo de cada fotograma: cámaras, poses y luces móviles. */
let giroIso=Math.PI/4,giroMeta=Math.PI/4,zoomIso=42,zoomMeta=42,heroeR=0,ocl=0;const focoIso=new THREE.Vector3(),INCL_ISO=Math.atan(1/Math.SQRT2);let focoListo=false;
const lerpAng=(a,b,f)=>a+((((b-a+Math.PI)%(2*Math.PI))+2*Math.PI)%(2*Math.PI)-Math.PI)*f;
function girarIso(d){giroMeta+=d*Math.PI/4}
function cambiarVista(){vista=vista=='iso'?'tercera':'iso';focoListo=false;if(vista=='iso'){if(document.exitPointerLock)document.exitPointerLock();borde=0}else{incl=-.07;capturar()}aviso=vista=='iso'?'Vista isométrica':'Tercera persona';avisoT=90}
/* ¿Algo tapa al jugador? Se recorre la línea hacia la cámara y se compara con las alturas de los edificios. */
function tapado(x,y,h){const s=Math.sin(giroIso),q=Math.cos(giroIso),lejos=Math.hypot(x-CI[0],y-CI[1])<380?230:95,tan=Math.tan(INCL_ISO);
 for(let a=5;a<lejos;a+=4){const X=x+s*a,Y=y+q*a;if(dentro(X,Y)&&h+a*tan<alturaTerreno(X,Y)+(lejos>100?205:62)&&choca(X,Y,true))return 1}
 for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)for(const [tx,tz] of troncos[((x+s*65)/60+i|0)+','+((y+q*65)/60+j|0)]||[]){const u=tx-x,v=tz-y,a=u*s+v*q;if(a>1&&a<130&&Math.abs(u*q-v*s)<32)return 1}return 0}
/* Temblor: ruido suave (no senos que se repiten), con peso según el cuadrado del golpe */
const tablaT=Array.from({length:256},()=>Math.random()*2-1),temblor=(c_,f=17)=>{const x=performance.now()/1000*f+c_*37.3,i=Math.floor(x),u=x-i,s=u*u*(3-2*u);return(tablaT[i&255]*(1-s)+tablaT[i+1&255]*s)*.75+tablaT[(i*3+c_*11)&255]*.25*(1-Math.abs(u*2-1))};
function camaraIso(hx,hy,hz,w,h,dt){
 const m=p.moto,v=m?Math.hypot(m.vx,m.vy):0;giroIso+=(giroMeta-giroIso)*(1-Math.exp(-dt*7));const zq=zoomMeta*(1+Math.min(.55,v*.2)+(m&&m.mo.carro?.22:0))*(apunta?.92:1);zoomIso+=(zq-zoomIso)*(1-Math.exp(-dt*3));
 const ad=m?16:0,mx=miraIso&&!tactil?Math.max(-22,Math.min(22,(miraIso.punto.x-hx)*(apunta?.3:.13))):0,mz=miraIso&&!tactil?Math.max(-22,Math.min(22,(miraIso.punto.z-hz)*(apunta?.3:.13))):0;
 const X=hx+mx+(m?m.vx*ad:0),Z=hz+mz+(m?m.vy*ad:0),f=focoListo?1-Math.exp(-dt*6.5):1;focoIso.x+=(X-focoIso.x)*f;focoIso.z+=(Z-focoIso.z)*f;focoIso.y+=(hy+5-focoIso.y)*f;focoListo=true;
 const sq=sacudida*sacudida,T_=performance.now()/1000,pc=conSacudida?culata.v*26:0,di=th-giroIso,sx=temblor(1)*sq*4.4-Math.sin(di)*pc,sy=temblor(2)*sq*4.4+Math.cos(di)*pc*.6,co=Math.cos(INCL_ISO)*520,a=w/h;
 CIso.left=-zoomIso*a;CIso.right=zoomIso*a;CIso.top=zoomIso;CIso.bottom=-zoomIso;CIso.position.set(focoIso.x+Math.sin(giroIso)*co,focoIso.y+Math.sin(INCL_ISO)*520,focoIso.z+Math.cos(giroIso)*co);CIso.up.set(0,1,0);CIso.lookAt(focoIso);
 CIso.translateX(sx);CIso.translateY(sy);CIso.rotateZ(sx*.004);CIso.updateProjectionMatrix();CIso.updateMatrixWorld()}
function camaraTercera(hx,hy,hz){const fx=Math.sin(th),fz=Math.cos(th),rx=-fz,rz=fx,lado=p.moto?0:apunta?6:8;let atras=p.moto?p.moto.mo.carro?50:36:apunta?17:30;while(atras>6&&!libre(hx-fx*atras+rx*lado,hz-fz*atras+rz*lado,2))atras-=2;
 const sq=sacudida*sacudida,T_=performance.now()/1000,i2=incl+(Math.sin(t/23)*(apunta?.006:0))+temblor(3)*sq*.05+culata.v,t2=th+Math.cos(t/31)*(apunta?.006:0)+temblor(4)*sq*.05-culata.h,x=hx-fx*atras+rx*lado,z_=hz-fz*atras+rz*lado;
 C.position.set(x,Math.max(alturaTerreno(x,z_)+3,hy+(apunta?11:p.moto?p.moto.mo.carro?20:15:14)-Math.sin(i2)*atras),z_);C.up.set(0,1,0);C.lookAt(C.position.x+Math.sin(t2)*Math.cos(i2),C.position.y+Math.sin(i2),C.position.z+Math.cos(t2)*Math.cos(i2));C.rotateZ(temblor(5)*sq*.045+culata.h*.6)}
/* Lleva la mano izquierda al guardamanos: codo por ley de cosenos y hombro girado hacia el punto. */
const _ap=new THREE.Vector3(),_ah=new THREE.Vector3();
function apoyarMano(br){const art=br.userData.art,m=enMano[p.arma];_ap.copy(m.userData.boca.position).multiplyScalar(.46);_ap.y=.3;heroe.updateMatrixWorld(true);br.parent.worldToLocal(m.localToWorld(_ap)).sub(br.position);
 const A=Math.abs(art.position.y),B=9.4,l=Math.max(4,Math.min(A+B-.1,_ap.length())),b=Math.PI-Math.acos(Math.max(-1,Math.min(1,(A*A+B*B-l*l)/(2*A*B))));
 art.rotation.set(-b,0,0);_ah.set(0,-A-B*Math.cos(b),B*Math.sin(b)).normalize();br.quaternion.setFromUnitVectors(_ah,_ap.normalize())}
/* Pose del héroe según lo que hace: conducir, rodar, golpear, apuntar, recargar o caminar. */
function posarHeroe(hx,hy,hz,dt){const u=heroe.userData,e=u.ext,a=armaActual();for(const id of ORDEN_ARMAS)enMano[id].visible=id==p.arma;mano.rotation.set(Math.PI/2,0,0);
 const tira=(apunta||cadera>0)&&!a.cuerpo&&!a.lanza;
 if(p.moto){const m=p.moto;posarEnMoto(heroe,m,ix(m),m.g.position.y,iy(m));heroe.visible=!m.mo.carro||m.id=='willys';heroeR=m.r;enMano[p.arma].visible=tira;if(tira){let d=lerpAng(0,th-heroe.rotation.y,1);u.tronco.rotation.y=Math.max(-1.4,Math.min(1.4,d));e[1].rotation.set(-1.6-.3+retroceso*-.25,0,0);e[1].userData.art.rotation.x=0}return}
 const v=Math.hypot(p.vx,p.vy);heroeR=lerpAng(heroeR,enIso()&&!tira&&golpeM<=0?(v>.08?Math.atan2(p.vx,p.vy):heroeR):th,1-Math.exp(-dt*(tira?22:13)));
 andar(heroe,v>.03?anda*.35:0,Math.min(1.35,v*1.5));if(v<=.03){u.tronco.rotation.x=.04+Math.sin(performance.now()/900)*.015}
 heroe.rotation.set(0,heroeR,0);heroe.position.set(hx,hy,hz);{const q=u.escala;heroe.scale.set(q*(1+aplasta*.6),q*(1-aplasta),q*(1+aplasta*.6))};
 if(salto>.4&&modo==0){e[0].rotation.x=-.75;e[0].userData.art.rotation.x=1.2;e[2].rotation.x=.35;e[2].userData.art.rotation.x=.7;e[1].rotation.z=-.7;e[3].rotation.z=.7}
 if(p.tumbado>0){heroe.rotation.x=1.45;heroe.position.y+=1;return}
 if(voltereta>0){const f=1-voltereta/20;heroe.rotation.set(f*Math.PI*2,Math.atan2(p.vdx,p.vdy),0);const c_=4.6,A=f*Math.PI*2;heroe.position.y+=c_-Math.cos(A)*c_*.62-Math.sin(f*Math.PI)*.4;heroe.position.x-=Math.sin(heroe.rotation.y)*Math.sin(A)*c_*.62;heroe.position.z-=Math.cos(heroe.rotation.y)*Math.sin(A)*c_*.62;e[0].rotation.x=e[2].rotation.x=-1.9;e[0].userData.art.rotation.x=e[2].userData.art.rotation.x=2;e[1].rotation.x=e[3].rotation.x=-1.4;u.tronco.rotation.x=.7;return}
 const alza_=enIso()?0:incl;
 if(golpeM>0&&(a.cuerpo||a.lanza)){const f=1-golpeM/18,w=a.lanza?0:comboM;e[1].rotation.set(-2.9+Math.sin(f*Math.PI*.5)*2.4,0,w==1?-.7+f*1.4:.5-f*1);e[1].userData.art.rotation.x=-.5*(1-f);u.tronco.rotation.y=(w==1?-.7:.75)*(1-f*2)*.7;u.tronco.rotation.x=.1+f*.32;if(!a.lanza)mano.rotation.x=Math.PI/2-.5+f*.5;return}
 if(a.cuerpo||a.lanza){e[1].userData.art.rotation.x-=.45;return}
 if(tira){const r=retroceso*.2;e[1].rotation.set(-1.52-alza_-r,0,0);e[1].userData.art.rotation.x=-.03;u.tronco.rotation.y=0;u.tronco.rotation.x-=retroceso*.06;if(a.larga){u.tronco.rotation.y=-.55;u.cabeza.rotation.y=.5;e[1].rotation.set(-.72-alza_-r,.55,0);e[1].userData.art.rotation.x=-.84;}apoyarMano(e[3])}
 else if(recargando>0){const f=Math.sin(t*.22);e[1].rotation.set(-.95,0,.2);e[1].userData.art.rotation.x=-.75;e[3].rotation.set(-.85+f*.2,0,-.75);e[3].userData.art.rotation.x=-1.15+f*.3}
 else if(a.larga){e[1].rotation.set(-.55,0,-.12);e[1].userData.art.rotation.x=-1.05;mano.rotation.y=.0;e[3].rotation.set(-.8,0,-.55);e[3].userData.art.rotation.x=-.8}
 if(p.robando){u.tronco.rotation.x=.75;e[1].rotation.x=-1.2+Math.sin(t*.5)*.1;e[3].rotation.x=-1.3+Math.cos(t*.4)*.1}}
function posarZombi(e,m){const T_=TIPOS_Z[e.tipo],u=m.userData,x=u.ext,X=ix(e),Y=iy(e),f=(e.anda||0)*(T_.rapido?.42:.62)+e.fase,v=e.alerta&&!(e.golpe>0)?1:0,s=Math.sin(f)*(T_.rapido?.85:.45)*v,arrastra=e.sin[0]&&e.sin[2],suelo=pisoEn(X,Y);x.forEach((g,i)=>cortar(g,e.sin[i]));
 e.rv=lerpAng(e.rv===undefined?(e.r||0):e.rv,e.r===undefined?e.fase:e.r,.1);m.rotation.set(0,e.rv,0);const tem=Math.sin(t*.09+e.fase)*.05;
 u.tronco.rotation.set(T_.encorva+Math.abs(s)*.12-(e.golpe>0?e.golpe*.045:0),s*.22+tem,T_.rapido?0:Math.sin(f)*.13);u.cabeza.rotation.set(-T_.encorva*.75+(e.grito>0?-.6:0),tem*2,Math.sin(t*.05+e.fase)*.22);
 if(arrastra){m.rotation.x=1.45;m.position.set(X-Math.sin(e.rv)*6,suelo+1.5,Y-Math.cos(e.rv)*6);x[1].rotation.x=-2.7+Math.sin(f*2)*.5;x[3].rotation.x=-2.7-Math.sin(f*2)*.5;return}
 m.position.set(X,suelo+Math.abs(Math.cos(f))*.35*v,Y);if(T_.quieto&&!e.alerta){m.position.y-=1.6;x[0].rotation.x=x[2].rotation.x=-1.3;x[0].userData.art.rotation.x=x[2].userData.art.rotation.x=1.9;x[1].rotation.x=x[3].rotation.x=-.5;return}
 x[0].rotation.x=s;x[2].rotation.x=-s*(T_.rapido?1:.6);x[0].userData.art.rotation.x=.18+Math.max(0,-Math.cos(f))*.9*v;x[2].userData.art.rotation.x=.18+Math.max(0,Math.cos(f))*.6*v;
 if(e.ataca>0){e.ataca-=.5;x[1].rotation.set(-1.9+Math.sin(t*.8)*.5,0,.15);x[3].rotation.set(-1.9-Math.sin(t*.8)*.5,0,-.15)}else if(T_.rapido){x[1].rotation.set(-s*1.1-.3,0,-.15);x[3].rotation.set(s*1.1-.3,0,.15)}else{x[1].rotation.set(-1.25+Math.sin(f*.7)*.14,0,.1);x[3].rotation.set(-.85+Math.cos(f*.8)*.2,0,-.12)}x[1].userData.art.rotation.x=-.35;x[3].userData.art.rotation.x=-.6}
function crearCaja(o){const q=colorCaja[o.tipo],m=new Molde().caja('#4a3a28',6,4.6,6,0,0,0,{b:.4});for(const s of[-1,1])for(const r of[-1,1])m.caja('#2a2018',.8,5,.8,s*2.8,0,r*2.8,{b:.15});m.caja(q,6.2,.7,1.4,0,1.2,0,{luz:1.5,b:.1}).caja(q,1.4,.7,6.2,0,1.2,0,{luz:1.5,b:.1}).caja(q,2.6,.3,2.6,0,2.4,0,{luz:1.8,b:.1});return m.geo()}
const geosCaja={},matAnilloSi=new THREE.MeshBasicMaterial({color:new THREE.Color(1.5,1.05,.2)}),matAnilloNo=new THREE.MeshBasicMaterial({color:'#6a6048'});
let anchoP=0,altoP=0,pixelP=0;
function ajustarLienzo(w,h){if(h!=altoP)escalaPixel=escalaDeseada();if(w!=anchoP||h!=altoP||pixelP!=escalaPixel){anchoP=w;altoP=h;pixelP=escalaPixel;R.setPixelRatio(escalaPixel);R.setSize(w,h,false)}}
function dibujar(dt=1/60){const w=c.clientWidth||1,h=c.clientHeight||1;ajustarLienzo(w,h);C.aspect=w/h;
 const iso=enIso(),hx=ix(p),hz=iy(p),sal=p.psalto===undefined?salto:p.psalto+(salto-p.psalto)*alfa,hy=modo==1?p.alt:p.moto?p.moto.alt:pisoEn(hx,hz)+sal;UNI.tiempo.value+=dt;sacudida=Math.max(0,sacudida-dt*1.7);
 dibujarMotos();heroe.visible=modo!=2;posarHeroe(hx,hy,hz,dt);
 if(iso){camaraIso(hx,hy,hz,w,h,dt);if(conMando)cursorMando(hx,hy,hz);if(!tactil)miraIso=mirarIso();if(!pausa&&!ruedaAbierta){if(conMando){if(miraMando)th=Math.atan2(miraIso.punto.x-hx,miraIso.punto.z-hz);else if(Math.hypot(p.vx,p.vy)>.08&&!fuego&&!apunta)th=Math.atan2(p.vx,p.vy)}else if(tactil){if(!fuego&&Math.hypot(p.vx,p.vy)>.08)th=Math.atan2(p.vx,p.vy)}else if(miraIso)th=Math.atan2(miraIso.punto.x-hx,miraIso.punto.z-hz)}}
 else if(modo==1){const [cx,cz]=mundo(60,10);C.position.set(cx,p.alt+70,cz);C.up.set(0,1,0);C.lookAt(p.x,p.alt+8,p.y)}
 else if(modo==2){const [cx,cz]=mundo(-33,105),base_=alturaTerreno(cx,cz),sq=sacudida*sacudida*.01;C.position.set(cx,base_+148,cz);C.up.set(0,1,0);C.lookAt(cx+Math.sin(th+sq)*Math.cos(incl),base_+148+Math.sin(incl+sq),cz+Math.cos(th+sq)*Math.cos(incl))}
 else camaraTercera(hx,hy,hz);
 /* mira láser y punto */
 const a=armaActual(),conLaser=apunta&&modo==0&&!a.cuerpo&&!a.lanza;laser.visible=punto_.visible=conLaser;if(marca>0)marca--;cruz.style.color=marca?'#ff3a2a':'#fff';cruz.textContent=ruedaAbierta?'':marca?'✕':apunta?'+':'○';
 if(iso&&!tactil){cruz.style.left=(cursorX*.5+.5)*100+'%';cruz.style.top=(.5-cursorY*.5)*100+'%'}else{cruz.style.left=cruz.style.top='50%';if(iso)cruz.textContent=''}
 puntoFoco=null;if(conLaser){heroe.updateMatrixWorld(true);const ini=boca(),fin=impacto(0,a.alcance).punto;laser.scale.set(iso?.16:.1,iso?.16:.1,ini.distanceTo(fin));laser.position.copy(ini).lerp(fin,.5);laser.lookAt(fin);punto_.position.copy(fin);puntoFoco=(puntoFoco||new THREE.Vector3()).copy(fin);punto_.scale.setScalar(.4)}
 const hay=new Set([...z,...cajas,...civ]);for(const [o,m] of vivos)if(!hay.has(o)){S.remove(m);vivos.delete(o)}
 sincronizar(z,crearZombi,(e,m)=>{m.visible=Math.hypot(e.x-p.x,e.y-p.y)<(iso?330:900);if(m.visible)posarZombi(e,m)});
 sincronizar(civ,crearCivil,(q,m)=>{const X=ix(q),Y=iy(q);m.position.set(X,pisoEn(X,Y),Y);m.rotation.y=q.r;andar(m,t*.4+q.x*0,q.huye?1.3:.9)});
 sincronizar(cajas,o=>{const m=new THREE.Mesh(geosCaja[o.tipo]||(geosCaja[o.tipo]=crearCaja(o)),matMate);m.castShadow=true;S.add(m);return m},(o,m)=>{m.visible=Math.hypot(o.x-p.x,o.y-p.y)<700;const T_=performance.now()/1000;m.position.set(o.x,pisoEn(o.x,o.y)+3.6+Math.sin(T_*2+o.x)*.5,o.y);m.rotation.y=T_*.7});
 const obj=capitulos[cap]?capitulos[cap][0]:5,l=lugares[obj],an=Math.atan2(l[2]-hz,l[1]-hx);anillos.forEach((r,i)=>r.material=i==obj?matAnilloSi:matAnilloNo);
 flecha.visible=modo==0;flecha.scale.setScalar(.42);const fx=hx+Math.cos(an)*15,fz=hz+Math.sin(an)*15;flecha.position.set(fx,Math.max(hy,alturaTerreno(fx,fz))+2.6,fz);flecha.rotation.y=Math.atan2(l[1]-hx,l[2]-hz);
 /* rifle del campanario */
 alzar=modo==2?Math.max(0,Math.min(1,alzar+(apunta?.07:-.09)*dt*60)):0;const suave=alzar*alzar*(3-2*alzar),golpe=Math.max(0,(recarga-30)/15),cerrojo=recarga>6&&recarga<30?Math.sin((30-recarga)/24*Math.PI):0;rifle.visible=modo==2&&suave<.93;mirilla.style.display=modo==2&&suave>=.93?'block':'none';mirilla.style.transform='translateY('+(-golpe*30)+'px)';
 rifle.position.set(2.4*(1-suave),-2.2+1.15*suave-golpe*.2,-6.5+1.8*suave+golpe);rifle.rotation.set(golpe*.18,.13*(1-suave),-.25*cerrojo);manija.position.z=.6+cerrojo*.9;if(modo==2)cruz.textContent=alzar>.1?'':'+';
 C.fov=modo==2?55-39*suave:55+(p.moto?Math.min(16,Math.hypot(p.vx,p.vy)*6):0);C.updateProjectionMatrix();C.updateMatrixWorld();
 const q=modo==0||modo==2?interaccion():null;sube_.hidden=!q;const qt=q&&q.txt.replace('(E)','('+nombreAccion('e')+')');if(q&&sube_.textContent!=qt)sube_.textContent=qt;
 /* oclusión: solo se transparenta cuando algo tapa de verdad al personaje */
 UNI.jugador.value.set(hx,hy+4.5,hz);UNI.radioOcl.value=p.moto?p.moto.mo.carro?42:32:25;ocl+=((iso&&tapado(hx,hz,hy+3)?1:0)-ocl)*(1-Math.exp(-dt*7));UNI.oclusion.value=ocl<.02?0:ocl;
 iluminar(iso?focoIso.x:hx,iso?focoIso.z:hz);
 /* faro de la moto o linterna del jugador */
 const m=p.moto,d=m?m.g.rotation.y:apunta||cadera>0||iso?th:heroeR,sx=Math.sin(d),sz=Math.cos(d);const lm=m?m.mo.carro?m.mo.l/2+.4:3.6:2;faro.position.set(hx+sx*lm,hy+(m?5:7.4),hz+sz*lm);faro.target.position.set(hx+sx*60,Math.max(pisoEn(hx+sx*60,hz+sz*60),hy-12)+2,hz+sz*60);faro.target.updateMatrixWorld();faro.intensity=modo==0?(m?1.5:linterna?.8:0)*(.12+.88*luzNoche):0;faro.angle=m?m.mo.carro?.56:.42:.5;
 const br=1-luzNoche*.62;for(const x of basicos)x.color.setScalar(br);for(const r of rotulos)r.visible=modo!=2&&Math.hypot(r.position.x-hx,r.position.z-hz)<(iso?260:800);
 cielo.visible=!iso;cielo.position.copy(C.position);uCielo.nubes.value=clima.nubes;actualizarManojos(iso?focoIso.x:hx,iso?focoIso.z:hz,iso?Math.ceil(zoomIso*Math.max(2.4,w/h*1.35)/30)*30+90:950*alcanceVista);
 if(R.setClearColor)R.setClearColor(colorNiebla,1);dibujarMascotas(pausa?0:dt);if(!pausa)moverTelas(heroe,dt);efectos(camara());renderizar(camara());marcarHUD(l)}
