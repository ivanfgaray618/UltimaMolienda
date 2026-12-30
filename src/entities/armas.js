/* Arsenal. dano en puntos (un deambulante tiene 6), cad = ticks entre disparos, disp = dispersión en radianes,
   hs = ticks de hit-stop, sac = sacudida de cámara. */
const ARMAS={
 machete:{n:'Machete',ic:0,cuerpo:true,dano:4,cad:24,hs:4,sac:.16,precio:0},
 pistola:{n:'Pistola 9 mm',dano:2.4,cad:15,disp:.018,carga:12,reserva:48,recarga:70,alcance:260,hs:2,sac:.14,retro:.35,precio:0,bala:60,paq:24},
 escopeta:{n:'Escopeta',dano:1.6,perd:8,cad:46,disp:.085,carga:6,reserva:24,recarga:110,alcance:130,hs:5,sac:.42,retro:1,larga:true,precio:450,bala:80,paq:12},
 subfusil:{n:'Subfusil',dano:1.5,cad:5,disp:.05,carga:30,reserva:120,recarga:85,alcance:200,hs:1,sac:.1,retro:.25,auto:true,precio:700,bala:90,paq:60},
 fusil:{n:'Fusil Gualivá',dano:3,cad:8,disp:.018,carga:30,reserva:90,recarga:95,alcance:330,hs:2,sac:.17,retro:.5,auto:true,larga:true,precio:1200,bala:130,paq:60},
 cerrojo:{n:'Rifle de cerrojo',dano:12,cad:58,disp:.004,carga:5,reserva:20,recarga:120,alcance:460,hs:6,sac:.45,retro:1.3,larga:true,atraviesa:3,precio:950,bala:110,paq:10},
 molotov:{n:'Molotov',lanza:true,cad:45,carga:1,reserva:3,recarga:1,sac:0,precio:70,bala:70,paq:1},
 granada:{n:'Granada',lanza:true,cad:45,carga:1,reserva:3,recarga:1,sac:0,precio:110,bala:110,paq:1}};
const ORDEN_ARMAS=Object.keys(ARMAS);
/* Modelos: cañón hacia +z, unidades locales del personaje. a = metal fijo, b = madera o polímero, m = pieza móvil
   (corredera, cerrojo o guardamanos de bombeo), g = cargador, v = mira de fábrica. Cada una es una malla aparte para poder animarla. */
const modelosArma={
 machete:(a,b)=>{const f=new THREE.Shape();f.moveTo(0,0);f.lineTo(0,17);f.quadraticCurveTo(.4,20.6,2.7,21);f.quadraticCurveTo(3,16,2.1,9);f.lineTo(1.5,0);a.pon(new THREE.ExtrudeGeometry(f,{depth:.12,bevelEnabled:true,bevelSize:.16,bevelThickness:.12,bevelSegments:2}),'#c4cacf',{rx:Math.PI/2,ry:0,x:-.9,z:2.4});
  b.caja('#3a2214',1.7,1.1,5.6,-.1,0,-.3,{b:.45});for(const z_ of[-2,-.2,1.6])a.cil('#d8b45a',.24,.24,1.5,-.1,0,z_,{s:8});a.caja('#8d9298',2.6,1.3,.5,-.1,0,2.5,{b:.18})},
 pistola:(a,b,m,g)=>{m.caja('#3d4248',1.35,1.5,8.2,0,1.75,2.4,{b:.26}).caja('#8d949a',.12,.7,2,.7,1.95,2.2,{b:.04});for(let i=0;i<5;i++)m.caja('#1c1f22',1.45,1.1,.18,0,1.85,-1.2+i*.42,{b:.04});for(let i=0;i<3;i++)m.caja('#1c1f22',1.42,.9,.16,0,1.85,4.9+i*.42,{b:.04});
  m.caja('#15171a',.3,.5,.4,0,2.7,6,{b:.08}).esf('#eafff0',.09,.09,.09,0,2.78,5.76,{luz:.8,s:6}).caja('#15171a',.32,.45,.4,-.3,2.7,-1.2,{b:.06}).caja('#15171a',.32,.45,.4,.3,2.7,-1.2,{b:.06});
  a.cil('#9aa1a7',.4,.4,8,0,1.75,2.9,{rx:Math.PI/2}).cil('#17191b',.27,.27,.2,0,1.75,6.95,{rx:Math.PI/2}).caja('#24282c',1.2,1,6.6,0,.65,1.9,{b:.22}).caja('#15171a',1.05,.3,3,0,.08,3.6,{b:.06});g.caja('#8d949a',.95,4.1,1.5,0,-1.15,-.62,{rx:.2,b:.15}).caja('#1a1c1f',1.35,.45,2.3,0,-3.25,-1.05,{rx:.2,b:.12}).cil('#d8a83a',.3,.3,1.1,0,.75,-.3,{rx:Math.PI/2,s:8});a.toro('#24282c',.95,.16,0,-.35,2.1,{ry:Math.PI/2,s:14}).caja('#6d747a',.24,.9,.3,0,-.3,1.8,{rx:.3,b:.08});b.caja('#6b3f22',1.45,4.2,2.3,0,-1.1,-.6,{rx:.2,b:.42});for(let i=0;i<4;i++)b.caja('#2f1b0f',1.55,.18,1.8,0,-.3-i*.7,-.45-i*.14,{rx:.2,b:.05})},
 escopeta:(a,b,m)=>{a.cil('#3a3f44',.55,.55,17,0,1.7,11,{rx:Math.PI/2,s:14}).cil('#2b2f33',.5,.5,14,0,.55,9.5,{rx:Math.PI/2,s:14}).caja('#454b51',1.7,2.6,7,0,1,.8,{b:.4}).toro('#6d747a',.62,.14,0,1.7,19.3,{s:12}).toro('#6d747a',.75,.18,0,1.1,16,{s:12}).esf('#ffd8a0',.2,.2,.2,0,2.4,19,{s:6}).toro('#24282c',1,.16,0,-.8,-.4,{ry:Math.PI/2,s:14}).caja('#17191b',.2,1.1,2.4,.86,1.4,1.4,{b:.05});
  m.caja('#7a4a28',1.9,1.9,6,0,.5,8.6,{b:.6});for(let i=0;i<7;i++)m.caja('#54301a',2,1.5,.2,0,.4,6.4+i*.72,{b:.06});m.mate=true;b.caja('#7a4a28',1.6,2.2,5,0,-.6,-4,{rx:.24,b:.6}).caja('#7a4a28',1.7,3.4,7,0,-1.8,-8.6,{rx:.12,b:.7}).caja('#231610',1.75,3.6,.7,0,-2.2,-12,{rx:.12,b:.2});for(let i=0;i<4;i++)b.cil('#b3261e',.36,.36,1.5,-1.05,1.2,-1.4+i*.95,{s:8})},
 subfusil:(a,b,m,g)=>{a.caja('#33383d',1.7,2.3,9,0,1.3,2,{b:.4}).cil('#22262a',.4,.4,4,0,1.5,8.2,{rx:Math.PI/2}).cil('#1a1d20',.7,.6,1.6,0,1.5,10,{rx:Math.PI/2}).caja('#1a1d20',1.35,1.2,2,0,-.2,3.4,{b:.2}).caja('#15171a',.5,1,.4,0,2.9,6,{b:.1}).caja('#15171a',.3,1,.4,-.32,2.9,-1.6,{b:.08}).caja('#15171a',.3,1,.4,.32,2.9,-1.6,{b:.08});m.caja('#8d949a',.7,.5,1.2,0,2.6,.5,{b:.12}).caja('#8d949a',.12,.8,2.2,.86,1.6,1.4,{b:.04});g.caja('#24282c',1.05,6.4,1.6,0,-2.4,3.4,{rx:-.1,b:.25}).caja('#15171a',1.2,.45,1.9,0,-5.6,3.7,{rx:-.1,b:.12});for(let i=0;i<4;i++)g.caja('#3a4046',1.12,.12,1.3,0,-1.6-i*1,3.35+i*.1,{b:.03});for(let i=0;i<4;i++)a.cil('#15171a',.3,.3,1.85,0,1.7,4+i*.8,{rz:Math.PI/2,s:8});
  a.barra('#454b51',.22,[.6,1.6,-2.4],[.6,1.2,-8]).barra('#454b51',.22,[-.6,1.6,-2.4],[-.6,1.2,-8]).caja('#24282c',1.6,3.2,.6,0,.4,-8.2,{b:.2});b.caja('#1d1f21',1.5,3.8,2,0,-1.4,-1.2,{rx:.18,b:.4})},
 fusil:(a,b,m,g)=>{a.caja('#3b4146',1.8,2.5,9.4,0,1.1,1,{b:.4}).cil('#24282c',.38,.38,10,0,1.7,15.6,{rx:Math.PI/2}).cil('#1a1d20',.62,.55,2.2,0,1.7,21,{rx:Math.PI/2}).cil('#33383d',.34,.34,8,0,2.7,11,{rx:Math.PI/2}).caja('#1a1d20',.45,1.6,.5,0,2.9,18.6,{b:.1}).caja('#1a1d20',1.1,.8,1,0,2.7,2,{b:.15});m.caja('#8d949a',.2,.6,3,.95,1.6,1.4,{b:.06}).cil('#8d949a',.2,.2,1.1,1.4,1.7,2.4,{rz:Math.PI/2,s:8});
  for(let i=0;i<5;i++)g.caja('#2a2e32',1.25,1.75,2,0,-1-i*1.35,3+i*i*.17,{rx:-.12-i*.09,b:.25});b.caja('#8a4f28',1.9,1.7,7,0,.8,9,{b:.5}).caja('#8a4f28',1.6,1.1,6,0,2.6,8.4,{b:.4}).caja('#8a4f28',1.5,3.8,1.9,0,-1.5,-2.2,{rx:.32,b:.5}).caja('#8a4f28',1.6,2.8,8.4,0,0,-8,{rx:.12,b:.6}).caja('#1d130c',1.7,3.4,.6,0,-.5,-12.2,{rx:.1,b:.2}).barra('#3a3020',.22,[1,.2,12],[1.1,-2.4,2],{s:5}).barra('#3a3020',.22,[1.1,-2.4,2],[1,-.6,-10],{s:5})},
 cerrojo:(a,b,m,g,v)=>{a.cil('#33383d',.62,.42,17,0,1.6,12,{rx:Math.PI/2,s:14}).caja('#454b51',1.6,1.8,7,0,1.4,0,{b:.4});m.cil('#a8aeb4',.34,.34,4.6,0,1.7,-2.4,{rx:Math.PI/2}).barra('#a8aeb4',.22,[-.4,1.7,-3],[-2.2,.7,-3]).esf('#c4cacf',.55,.55,.55,-2.4,.6,-3,{s:10});g.caja('#24282c',1.15,1.7,3.4,0,-.75,3,{b:.2});
  v.cil('#17191b',.75,.75,9,0,3.9,1,{rx:Math.PI/2,s:16}).torno('#17191b',[[.75,0],[1.25,1.4],[1.3,3]],0,3.9,5.2,{rx:Math.PI/2,s:16}).torno('#17191b',[[1.1,0],[1.1,1.6],[.75,2.4]],0,3.9,-5.4,{rx:Math.PI/2,s:16}).cil('#5a86c8',1.12,1.12,.1,0,3.9,8.15,{rx:Math.PI/2,s:16}).cil('#17191b',.5,.5,1,0,5,1,{s:10}).cil('#17191b',.45,.45,1,1,3.9,1,{rz:Math.PI/2,s:10});for(const z_ of[-1.6,3])v.caja('#24282c',1,1.8,.9,0,2.8,z_,{b:.2});
  b.caja('#6b3a1e',1.8,1.7,13,0,.4,6,{b:.55}).caja('#6b3a1e',1.6,2.4,5,0,-.7,-5,{rx:.28,b:.65}).caja('#6b3a1e',1.8,3.6,7.6,0,-1.7,-9.6,{rx:.1,b:.7}).caja('#1d130c',1.9,3.8,.6,0,-2.1,-13.3,{rx:.1,b:.2}).caja('#4a2814',2,1,4,0,.4,-9.4,{b:.35})},
 molotov:(a,b)=>{a.torno('#3f7a4a',[[0,-3.4],[1.5,-3.4],[1.6,-2.8],[1.6,1.4],[.6,3],[.6,4.8],[.75,5.1]],0,0,1,{s:16});b.caja('#d8c9a0',1,2.2,.9,0,6,1,{rz:.3,b:.2}).caja('#e0c060',2.6,2,2.7,0,-1.2,1,{b:.9}).esf('#ff8a2a',.8,1.4,.8,.3,7.6,1,{s:8,luz:3.5})},
 granada:(a,b)=>{b.pon(racimo(0),'#4a5a34',{z:1,sx:1.9,sy:2.3,sz:1.9});for(let i=0;i<3;i++)b.toro('#36432a',1.8,.12,0,-1+i,1,{rx:Math.PI/2,s:14});a.cil('#8d949a',.7,.8,1.1,0,2.5,1).barra('#8d949a',.24,[.6,2.9,1],[1.9,-.6,1]).toro('#d8b45a',.7,.13,-1.3,2.8,1,{s:12})}};
const geosArma={},bocaArma={machete:[0,0,22],pistola:[0,1.75,7.6],escopeta:[0,1.7,19.8],subfusil:[0,1.5,11.4],fusil:[0,1.7,22.6],cerrojo:[0,1.6,21],molotov:[0,7,1],granada:[0,2,1]};
/* conf: accesorios puestos (ver arsenal.js). userData.partes guarda las mallas que se mueven. */
function mallaArma(id,conf){if(!geosArma[id]){const l=[0,1,2,3,4].map(()=>new Molde());modelosArma[id](...l);geosArma[id]=l.map(m=>m.q.length?m.geo():null);geosArma[id].mate=!!l[2].mate}
 const g=new THREE.Group(),q=geosArma[id],P={};['fijo','mate','movil','cargador','mira'].forEach((n,i)=>{if(!q[i])return;const m=new THREE.Mesh(q[i],i==1||i==2&&q.mate?matMate:matMetal);m.castShadow=true;g.add(m);P[n]=m});
 const b=new THREE.Object3D();b.position.set(...bocaArma[id]);g.add(b);g.userData={boca:b,partes:P,id};if(conf)armarAccesorios(g,id,conf);return g}
/* Arma en la mano derecha: el eje del cañón sigue el antebrazo. */
const enMano={};const mano=new THREE.Group();mano.position.set(0,-10,.6);mano.rotation.x=Math.PI/2;heroe.userData.ext[1].userData.art.add(mano);
for(const id of ORDEN_ARMAS){const m=mallaArma(id);m.scale.setScalar(1.18);m.visible=false;if(ARMAS[id].larga)m.position.z=1;mano.add(m);enMano[id]=m}
const _boca=new THREE.Vector3();
function boca(){const m=enPrimera()&&!p.moto?armaVista(p.arma):enMano[p.arma];m.updateWorldMatrix(true,false);m.userData.boca.updateWorldMatrix(false,false);return _boca.setFromMatrixPosition(m.userData.boca.matrixWorld).clone()}
/* Íconos de la rueda: se fotografían los propios modelos una vez al arrancar. */
const iconos={};
function fotografiarArmas(lista=ORDEN_ARMAS){const w=192,h=112,rt=new THREE.WebGLRenderTarget(w,h),e=new THREE.Scene(),cm=new THREE.OrthographicCamera(-1,1,1,-1,.1,200);e.add(new THREE.HemisphereLight('#fff','#a99',1.1));const l=new THREE.DirectionalLight('#fff',1.7);l.position.set(-5,6,2);e.add(l);
 const px=new Uint8Array(w*h*4),ant=new THREE.Color();R.getClearColor(ant);const al_=R.getClearAlpha();R.setClearColor('#000',0);
 for(const id of lista){const g=mallaArma(id,typeof p!='undefined'&&p&&p.acc&&p.acc[id]);e.add(g);const b=new THREE.Box3().setFromObject(g),c_=b.getCenter(new THREE.Vector3()),s=b.getSize(new THREE.Vector3()),k_=Math.max(s.z/w*h,s.y,6)*.56;cm.left=-k_*w/h;cm.right=k_*w/h;cm.top=k_;cm.bottom=-k_;cm.position.set(c_.x-60,c_.y+14,c_.z);cm.lookAt(c_);cm.updateProjectionMatrix();
  R.setRenderTarget(rt);R.clear();R.render(e,cm);R.readRenderTargetPixels(rt,0,0,w,h,px);e.remove(g);
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d'),im=x.createImageData(w,h);for(let y=0;y<h;y++)im.data.set(px.subarray((h-1-y)*w*4,(h-y)*w*4),y*w*4);x.putImageData(im,0,0);iconos[id]=cv.toDataURL()}
 R.setRenderTarget(null);R.setClearColor(ant,al_);rt.dispose()}
fotografiarArmas();
/* --- Combate --- */
let marca=0,recargando=0,golpeM=0,comboM=0,retroceso=0;const lanzados=[];
const armaActual=()=>statArma(p.arma);
function darArma(id,balasX){const a=ARMAS[id],nueva=!p.armas[id];if(nueva){p.armas[id]=true;p.carg[id]=a.carga||0;p.mun[id]=0}if(a.carga)p.mun[id]+=balasX===undefined?a.reserva:balasX;return nueva}
function elegirArma(id){if(!p.armas[id]||p.arma==id)return;p.arma=id;recargando=0;recarga=Math.max(recarga,9);sonar('rueda')}
function cambiarArma(d){const l=ORDEN_ARMAS.filter(q=>p.armas[q]);elegirArma(l[(l.indexOf(p.arma)+d+l.length)%l.length])}
function recargarArma(){const a=armaActual();if(!a.carga||a.lanza||recargando||p.carg[p.arma]>=a.carga||p.mun[p.arma]<1)return;recargando=a.unoAuno||a.recarga;sonar('recargar');if(!a.unoAuno&&p.arma!='cerrojo')tareas.push({n:14,f(){const o=boca();soltarTrozo('cargador',o.x-Math.sin(th)*2.4,o.y-.8,o.z-Math.cos(th)*2.4,azarE(-.05,.05),-.05,azarE(-.05,.05),{giro:.12,vida:900})}})}
function terminarRecarga(){const a=armaActual();if(a.unoAuno){if(p.mun[p.arma]>0&&p.carg[p.arma]<a.carga){p.carg[p.arma]++;p.mun[p.arma]--}if(p.mun[p.arma]>0&&p.carg[p.arma]<a.carga){recargando=a.unoAuno;sonar('recargar')}return}const n=Math.min(a.carga-p.carg[p.arma],p.mun[p.arma]);p.carg[p.arma]+=n;p.mun[p.arma]-=n}
/* Daño a un infectado: parte del cuerpo, empuje, sangre, hit-stop y muerte. */
function herir(e,dano,r,dx,dz,emp=1){const alt=r.punto?r.punto.y:pisoEn(e.x,e.y)+6;chispas(e.x,alt,e.y,dx,dz,12+dano*2|0);sonar('carne',e.x,e.y);marca=10;if(!TIPOS_Z[e.tipo].recio)e.golpe=14;if(typeof redHerir=='function')redHerir(e,dano,r,dx,dz,emp);e.alerta=true;e.kx=(e.kx||0)+dx*emp*.55;e.ky=(e.ky||0)+dz*emp*.55;
 if(r.parte=='cabeza')dano*=3.2;e.h-=dano;
 if((r.parte=='brazo'||r.parte=='pierna')&&!e.sin[r.limbo]&&!TIPOS_Z[e.tipo].recio&&(dano>=2||Math.random()<.3)){e.sin[r.limbo]=true;const m=vivos.get(e);if(m){const c_=miembro(m,r.limbo),o=c_.position;resto(c_,o.x,o.y,o.z,dx*.5+azarE(-.15,.15),azarE(.3,.6),dz*.5+azarE(-.15,.15))}aviso=r.parte=='brazo'?'Le volaste un brazo':'Le volaste una pierna'}
 else aviso=r.parte=='cabeza'?'¡En la cabeza!':'Al cuerpo';avisoT=45;
 if(e.h>0)derribar(e,emp,r,dx,dz);
 e.parteF=r.parte;if(e.h<=0){e.dx=dx;e.dz=dz;e.emp=emp;aviso=r.parte=='cabeza'?'¡En la cabeza!':'¡Abatido!';if(r.parte=='cabeza'&&dano>=6){e.sinCabeza=true;chispas(e.x,alt+1,e.y,dx*.6,dz*.6,26)}}}
const lateralBala=()=>{const f=th;return[Math.cos(f)*-1,Math.sin(f)]};
function disparar(){const a=armaActual(),id=p.arma;if(recarga>0||p.fuera||p.derribado&&!modoJ().tiraCaido)return;if(recargando){if(a.unoAuno&&p.carg[id]>0)recargando=0;else return}
 if(a.cuerpo)return machetazo(a);
 if(a.lanza){if(p.carg[id]<1&&p.mun[id]<1){sonar('vacio');recarga=20;return}if(p.carg[id]>0)p.carg[id]--;else p.mun[id]--;recarga=a.cad;const o=boca(),q=puntoMira(),d=Math.min(150,Math.max(18,Math.hypot(q.x-o.x,q.z-o.z))),r=Math.atan2(q.x-o.x,q.z-o.z),n=Math.max(16,d/3.2),m=mallaArma(id);m.scale.setScalar(.2);S.add(m);
  lanzados.push({id,m,x:o.x,y:o.y,z:o.z,vx:Math.sin(r)*d/n,vz:Math.cos(r)*d/n,vy:.045*n/2+(pisoEn(q.x,q.z)-o.y)/n,n:id=='granada'?95:400});redArroja(lanzados[lanzados.length-1]);golpeM=16;sonar('machete');return}
 if(p.carg[id]<1){sonar('vacio');recarga=16;recargarArma();return}
 p.carg[id]--;recarga=a.cad;const o=boca(),mv=Math.hypot(p.vx,p.vy),err=a.disp*(1.35*a.cadera-(1.35*a.cadera-.55)*ads)*(1+mv*.8)*(1+culata.calor*.5)*firmeza()+(p.moto?.03:0);if(typeof redTiro=='function')redTiro(o,id);
 destellar(o.x,o.y,o.z,'#ffd08a',(1.6+a.fog*1.05)*(a.sil?.25:1));sonar(a.sil?'silenciado':id,p.x,p.y);sacudir(a.sac);ciclo=0;retroceso=Math.min(1.4,retroceso+a.retro);{/* culatazo: sube siempre y se va a los lados según la racha */const c_=culata;c_.racha=(c_.racha||0)+1;c_.n=a.cad;const f=(apunta?.8:1.15)*firmeza()*Math.min(1.5,.9+c_.racha*.05);c_.dv+=a.pat[0]*f*.55;c_.dh+=(Math.sin(c_.racha*.9)*.75+azarE(-.5,.5))*a.pat[1]*f*.6;c_.calor=Math.min(2,c_.calor+a.retro*.5);incl=Math.min(.35,incl+a.pat[0]*.22)}
 {const f=()=>{const o=boca(),[lx,lz]=lateralBala();casquillo(o.x-Math.sin(th)*2.8,o.y,o.z-Math.cos(th)*2.8,lx,lz,a.manga,a.perd?'#b3261e':'#e0a83c')};a.casq?tareas.push({n:a.casq,f(){f();sonar('recargar')}}):f()}
 for(let i=0;i<4;i++)brasas.echar(o.x+Math.sin(th)*i*.55,o.y,o.z+Math.cos(th)*i*.55,{color:i?'#ffa03a':'#fff0c0',luz:4.5,tam:(a.perd?4.4:2.9)*(1-i*.17),vida:3+i%2,alfa:.95});
 for(let i=0;i<3;i++)humo(o.x,o.y,o.z,{vx:Math.sin(th)*azarE(.05,.2),vz:Math.cos(th)*azarE(.05,.2),color:'#9a948c',tam:1,crece:.09,vida:30,alfa:.26});
 p.vx-=Math.sin(th)*a.retro*.12;p.vy-=Math.cos(th)*a.retro*.12;aviso='¡Descachado!';avisoT=30;const traza=!a.auto||p.carg[id]%3==0;
 for(let i=0;i<(a.perd||1);i++){const r=impacto(err,a.alcance),d_=r.punto.clone().sub(o),l=d_.length()||1;d_.divideScalar(l);if(l<4)d_.set(Math.sin(th),0,Math.cos(th));
  /* mira puesta a cero: compensa la caída hasta 200 unidades (40 m) */d_.y+=GRAVEDAD*Math.min(l,200)/a.vel/a.vel*.5;const b=lanzarBala(o,d_,a,{traza:traza&&(!a.perd||i%3==0),meta:r.e,metaY:r.punto.y,parte:r.parte,limbo:r.limbo});b.vivo=volar(b);b.nuevo=true;if(!i&&!a.sil)encender(o,d_,a.fog)}
 if(a.fuego){for(let i=0;i<22;i++){const d=azarE(2,34);llama(o.x+Math.sin(th)*d+azarE(-1,1)*d*.12,o.y-d*.03,o.z+Math.cos(th)*d+azarE(-1,1)*d*.12,1.1)}for(const e of z){const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy);if(d<44&&(dx*Math.sin(th)+dy*Math.cos(th))/(d||1)>.9){e.arde=200}}}
 aplicarGolpes();ruidoCerca((a.larga?330:240)*a.ruido)}
/* Machete: combo de tres; solo el tercer golpe empuja fuerte. */
function machetazo(a){recarga=a.cad;golpeM=18;comboM=(t-(p.tGolpe||-99)<60)?(comboM+1)%3:0;p.tGolpe=t;const fin=comboM==2;sonar('machete');p.vx+=Math.sin(th)*.5;p.vy+=Math.cos(th)*.5;let n=0;
 for(const e of z){const dx=e.x-p.x,dz=e.y-p.y,d=Math.hypot(dx,dz);if(d<(fin?15:12.5)&&(dx*Math.sin(th)+dz*Math.cos(th))/(d||1)>.35){n++;herir(e,a.dano*(fin?1.9:1),{parte:Math.random()<.22?'cabeza':Math.random()<.3?'brazo':'torso',limbo:Math.random()<.5?1:3,punto:new THREE.Vector3(e.x,pisoEn(e.x,e.y)+6.5,e.y)},dx/(d||1),dz/(d||1),fin?2.6:.7)}}
 romperCerca(p.x+Math.sin(th)*7,p.y+Math.cos(th)*7,3,Math.sin(th),Math.cos(th),.5);for(const c_ of blancosC()){const dx=c_.x-p.x,dz=c_.y-p.y,d=Math.hypot(dx,dz);if(d<(fin?15:12.5)&&(dx*Math.sin(th)+dz*Math.cos(th))/(d||1)>.35){n++;danarDe(c_,danoHumano('machete')*(fin?1.5:1),yo,'machete',false,dx/(d||1),dz/(d||1))}}
 if(n){pausaGolpe(a.hs+(fin?3:0));sacudir(a.sac*(fin?2.2:1))}}
function danoArea(x,z_,r,dano,quien){for(const e of z){const d=Math.hypot(e.x-x,e.y-z_);if(d<r){const f=1-d/r*.7;herir(e,dano*f,{parte:'torso'},(e.x-x)/(d||1),(e.y-z_)/(d||1),2.6*f)}}for(const c_ of[...combs]){const d=Math.hypot(c_.x-x,c_.y-z_);if(d<r&&c_.estado!='muerto')danarDe(c_,dano*4*(1-d/r*.7),quien===undefined?yo:quien,'granada',false,(c_.x-x)/(d||1),(c_.y-z_)/(d||1))}for(const q of cadaveres)if(Math.hypot(q.x-x,q.z-z_)<r)empujarMuneco(q.mu,x,pisoEn(x,z_)-3,z_,r,1.5);const d=Math.hypot(p.x-x,p.y-z_);if(d<r*.8&&modo==0)lastimar(26*(1-d/r))
 for(const m of motos)if(distVeh(m,x,z_)<r*.8){const f=1-distVeh(m,x,z_)/r;m.salud-=(m.mo.carro?38:55)*f+6;m.vx+=(m.x-x)/r*f;m.vy+=(m.y-z_)/r*f;m.vz=Math.max(m.vz,.5*f);m.alt+=.15}}
function avanzarLanzados(){for(let i=lanzados.length-1;i>=0;i--){const q=lanzados[i];q.n--;q.vy-=.045;const nx=q.x+q.vx,nz=q.z+q.vz;let choco=false;if(q.y<alturaTerreno(nx,nz)+34&&dentro(nx,nz)&&choca(nx,nz,q.y>alturaTerreno(nx,nz)+7)){q.vx*=-.35;q.vz*=-.35;choco=true}else{q.x=nx;q.z=nz}q.y+=q.vy;const s=pisoEn(q.x,q.z)+.9;if(q.y<s){q.y=s;q.vy*=-.42;q.vx*=.7;q.vz*=.7;choco=true}
  q.m.position.set(q.x,q.y,q.z);q.m.rotation.x+=.22;q.m.rotation.z+=.13;if(q.id=='molotov')llama(q.x,q.y+1,q.z,.5);
  if((q.id=='molotov'&&choco)||q.n<=0){S.remove(q.m);lanzados.splice(i,1);if(q.id=='molotov'){incendiar(q.x,q.z,17,420);destellar(q.x,q.y+4,q.z,'#ff8a3a',5);sacudir(.3);sonar('explosion',q.x,q.z);for(let j=0;j<26;j++)llama(q.x+azarE(-9,9),q.y,q.z+azarE(-9,9),1.5)}else{explotar(q.x,q.y,q.z);if(!q.eco)danoArea(q.x,q.z,46,24,q.de)}ruidoCerca(420,q.x,q.z)}}
 if(t%12==0)for(const f of fuegos){for(const e of z)if(Math.hypot(e.x-f.x,e.y-f.z)<f.radio){e.h-=.9;e.golpe=6;e.dx=e.dz=0;llama(e.x,pisoEn(e.x,e.y)+6,e.y,1.1)}for(const c_ of combs)if(c_.estado!='muerto'&&Math.hypot(c_.x-f.x,c_.y-f.z)<f.radio)danarDe(c_,4,f.de===undefined?yo:f.de,'molotov');if(Math.hypot(p.x-f.x,p.y-f.z)<f.radio-2&&salto<4)lastimar(4)}}
