/* Vehículos en marcha: física de motos y carros (agarre lateral, pendiente, saltos, choques), tráfico, robo y chatarra. */
let motos=[];
function nuevaMoto(id,x,y,r,op={}){const mo=moDe(id,op.per),color=op.color||mo.color,m={id,mo,x,y,r,vx:0,vy:0,vz:0,alt:pisoEn(x,y),giro:0,incl:0,cab:0,rueda:0,salud:100,mia:false,g:construirMoto(id,color,op.per),...op};motos.push(m);return m}
const COLORES_MOTO=['#b3261e','#1f4fa8','#1c1e20','#d0a020','#2f5d50','#d8d8d2'],COLORES_AUTO=['#e2e2dc','#17191c','#7a1a1e','#8f979c','#1f3a5a','#5a4a3a'];
const colorDe=(id,i)=>id=='taxi'?'#f2c21a':id=='raptor'?['#1f4f9c','#c2561a','#17191c'][i%3]:MODELOS_MOTO[id].carro&&id!='willys'?COLORES_AUTO[i%6]:id=='willys'?['#4a5a34','#8a2a20','#2a4a6a'][i%3]:COLORES_MOTO[i*5%6];
const esCuatri=m=>m.mo.tipo=='cuatri',radioR=m=>m.g.userData.q?m.g.userData.q.r:RADIO_RUEDA;
/* Distancia desde un punto hasta la carrocería (0 = encima o dentro) */
function distVeh(m,x,y){const dx=x-m.x,dy=y-m.y;if(!m.mo.carro)return Math.max(0,Math.hypot(dx,dy)-(esCuatri(m)?3:2));const s=Math.sin(m.r),c_=Math.cos(m.r),a=Math.max(0,Math.abs(dx*c_-dy*s)-m.mo.w/2),b=Math.max(0,Math.abs(dx*s+dy*c_)-m.mo.l/2);return Math.hypot(a,b)}
const chatarra=[];
/* ¿Estorba un carro? Lo usan el jugador, los infectados y los demás carros. */
function chocaAuto(x,y,r,yo){for(const m of motos)if(m!==yo&&m.mo.carro&&p.moto!==m&&Math.abs(m.x-x)<22&&Math.abs(m.y-y)<22&&distVeh(m,x,y)<r)return m;for(const m of chatarra)if(m!==yo&&Math.abs(m.x-x)<22&&Math.abs(m.y-y)<22&&distVeh(m,x,y)<r)return m;return null}
function libreVeh(m,x,y,alto){if(!m.mo.carro)return libre(x,y,esCuatri(m)?3.8:3.2,alto);const [fx,fz]=adelante(m.r),e=m.mo.l*.5-m.mo.w*.42,r=m.mo.w*.42;for(const f of[-e,0,e])if(!libre(x+fx*f,y+fz*f,r,alto))return false;for(const f of[-e,e]){const q=chocaAuto(x+fx*f,y+fz*f,r,m);if(q&&!chocaAuto(m.x+fx*f,m.y+fz*f,r-.6,m)){if(q.vx!==undefined){q.vx+=m.vx*.25;q.vy+=m.vy*.25}return false}}return true}

/* Coloca motos parqueadas y motociclistas que recorren las calles reales. */
function poblarMotos(){for(const m of motos){S.remove(m.g);if(m.piloto)S.remove(m.piloto.m)}motos=[];for(const q of chatarra)S.remove(q.g);chatarra.length=0;const ids=['panelera','cuatri','taxi','dt125','duster','trocha','bws','prado','cuatriR','logan','xtz250','willys','clasica','raptor','deportiva','dt175','nkd','txl','cuatri','mt'],azul=Math.random()*3|0;
 const cerca_=[];for(let i=0;i<casas.length&&cerca_.length<44;i+=29){const c_=casas[(i*7+11)%casas.length],FA_C=c_.fa,[x,y,r,l]=c_,X=x+Math.cos(r)*(FA_C+6)*l,Y=y-Math.sin(r)*(FA_C+6)*l;if(libre(X,Y,6)&&!cerca_.some(q=>Math.hypot(q[0]-X,q[1]-Y)<40))cerca_.push([X,Y,r])}
 const ini=casas.map(q=>[Math.hypot(q[0]-inicioFlota[0],q[1]-inicioFlota[1]),q]).sort((a,b)=>a[0]-b[0]);let n0=0;for(const [,c_] of ini.slice(0,14)){const FA_C=c_.fa,[x,y,r,l]=c_,X=x+Math.cos(r)*(FA_C+6)*l+Math.sin(r)*9,Y=y-Math.sin(r)*(FA_C+6)*l+Math.cos(r)*9;if(n0<4&&libre(X,Y,5)&&!cerca_.some(q=>Math.hypot(q[0]-X,q[1]-Y)<26)){cerca_.unshift([X,Y,r]);n0++}}
 ponerWillysRosa();cerca_.forEach(([x,y,r],i)=>{const id=ids[i%ids.length],q=MODELOS_MOTO[id].carro;nuevaMoto(id,x,y,r+(q?i%2*Math.PI:.2),{color:colorDe(id,i+azul),alarma:i%3==1})});const trafico=['taxi','dt125','logan','panelera','willys','cuatri','duster','xtz250','bws','prado','deportiva'];
 const vias=MAPA.calles.filter(([a,q],i)=>a>=30&&!PEATONALES.has(i)&&q.every(([x,y])=>dentro(x,y)));for(let i=0;i<trafico.length&&vias.length;i++){const id=trafico[i],via=vias[(i*5+1)%vias.length][1],m=nuevaMoto(id,via[0][0],via[0][1],0,{color:colorDe(id,i*3+1)}),pm_=crearCivil({casco:m.mo.carro?false:COLORES_MOTO[(i*3+1)%6]});m.piloto={m:pm_,via,i:0,s:azarE(0,1),d:1,v:.9+i%3*.12}}}
const adelante=r=>[Math.sin(r),Math.cos(r)];
function moverMoto(m,gas,dirG,fmano){
 const [fx,fz]=adelante(m.r),mo=m.mo,todo=mo.tipo=='trocha'||mo.todoterreno,x0=m.x,y0=m.y;let vf=m.vx*fx+m.vy*fz,vl=m.vx*fz-m.vy*fx;const suelo=pisoEn(m.x,m.y,m),toca=m.alt<=suelo+.12;
 const fz_=cajaDeCambios(m,vf,gas);if(toca){if(gas>0)vf+=mo.acel*gas*fz_*Math.max(0,1-vf/(mo.max*(m.salud<35?.72:1)));else if(gas<0)vf=vf>.05?vf-(mo.freno||.036):Math.max(-.35,vf-.012);
  vf-=pendienteEn(m.x,m.y,fx,fz)*.034;vf*=fmano?.982:gas?.997:.99;/* casi quieta y sin acelerar: el pie la sostiene en la loma */if(!gas&&Math.abs(vf)<.12)vf=0;const calle=dentro(m.x,m.y)&&grid[idx(m.x,m.y)]==2;if(!calle&&!todo)vf*=.991;if(enAgua(m.x,m.y)){vf*=.95;if(aguaEn(m.x,m.y)>4.5){vf*=.9;m.salud-=.22;if(p.moto===m&&t%60==0){aviso='El motor se está ahogando';avisoT=60}}}vl*=fmano?.968:calle||todo?mo.agarre:mo.agarre+.09;
  const k_=Math.min(1,Math.abs(vf)/.55)*(1-Math.min(.55,Math.abs(vf)/mo.max*.55))*(fmano?1.55:1);m.r-=m.giro*mo.giro*k_*Math.sign(vf||1)}
 m.giro+=(dirG-m.giro)*.13;const [nx,nz]=adelante(m.r);
 if(toca){m.vx=nx*vf+nz*vl;m.vy=nz*vf-nx*vl}
 const vel=Math.hypot(m.vx,m.vy);m.deriva=toca?Math.abs(vl):0;m.vf=vf;
 /* choque por ejes: rebota, daña y sacude según la velocidad perdida */
 let golpe=0;if(libreVeh(m,m.x+m.vx,m.y,m.alt>suelo+7))m.x+=m.vx;else{golpe+=Math.abs(m.vx);m.vx*=-.32}if(libreVeh(m,m.x,m.y+m.vy,m.alt>suelo+7))m.y+=m.vy;else{golpe+=Math.abs(m.vy);m.vy*=-.32}
 if(golpe>.35){m.salud-=golpe*(mo.carro?7:13);romperCerca(m.x+nx*(mo.carro?mo.l/2:4),m.y+nz*(mo.carro?mo.l/2:4),mo.carro?8:5,nx,nz,golpe);sonar('choque',m.x,m.y);for(let i=0;i<3;i++)rebotar(m.x+nx*4,m.alt+3,m.y+nz*4,nx,nz);if(p.moto===m){sacudir(golpe*.3);pausaGolpe(Math.min(5,golpe*2|0));if(golpe>1.5){lastimar(golpe*(mo.carro?3.5:9));if(!mo.carro)bajarMoto(true)}}}
 /* vertical: la moto despega si el piso cae más rápido que ella */
 const s2=pisoEn(m.x,m.y,m);if(toca){const sub=s2-suelo;if(sub<m.vz-.09&&vel>.9){m.alt+=m.vz;m.vz-=.05}else{m.alt=s2;m.vz=Math.min(.75,sub)}}else{m.vz-=.05;m.alt+=m.vz;if(m.alt<=s2){const imp=-m.vz;m.alt=s2;m.vz=0;m.susp=Math.min(1,imp*1.4);if(imp>.35){polvareda(m.x,m.y,8,1);if(p.moto===m)sacudir(imp*.35)}}}
 const ac_=vf-(m.vfa||0);m.vfa=vf;m.cabeceo=(m.cabeceo||0)+((mo.carro?-ac_*1.6:0)-(m.cabeceo||0))*.12;const pend=Math.atan(pendienteEn(m.x,m.y,nx,nz));m.cab+=((toca?-pend:m.cab*.98)-m.cab)*.2;m.incl+=((mo.carro||esCuatri(m)?-m.giro*Math.min(1,Math.abs(vf)/1.6)*.075+Math.atan(pendienteEn(m.x,m.y,nz,-nx)):m.giro*Math.min(1,Math.abs(vf)/1.3)*.62)-m.incl)*.14;m.susp=(m.susp||0)*.86;m.rueda+=vf/radioR(m);
 if(toca&&vel>.5){if(m.deriva>.16||(gas>0&&vf<.6&&!enIso())){if(t%2==0)polvareda(m.x-nx*4,m.y-nz*4,2,.8,'#8d8578')}else if(t%5==0&&grid[idx(m.x,m.y)]!=2)polvareda(m.x-nx*4,m.y-nz*4,1,.7);if(m.deriva>.22&&t%3==0)mancha(m.x-nx*3.4,m.y-nz*3.4,1.5,'#0d0d0d')}
 if(enAgua(m.x,m.y)&&vel>.2)for(let i=0;i<3;i++)humos.echar(m.x,m.alt+1,m.y,{vx:azarE(-.3,.3),vy:azarE(.2,.5),vz:azarE(-.3,.3),color:'#9fc0c4',tam:1,vida:24,grav:.035,alfa:.5});
 return vel}
function humoEscape(m){const [fx,fz]=adelante(m.r);humo(m.x-fx*4.4-fz*1,m.alt+1.8,m.y-fz*4.4+fx*1,{vx:-fx*.08,vz:-fz*.08,color:'#7a7874',tam:.7,crece:.05,vida:30,alfa:.22})}
function montar(m){p.moto=m;p.entra=null;p.sale=0;m.nM=1;m.rpm=0;m.piloto=null;p.x=m.x;p.y=m.y;salto=vy=0;p.vx=p.vy=0;th=m.r;p.robando=null;m.usada=true;aviso=m.rosa?'El Willys de Rosa. Aún huele a panela.':m.mo.n+(m.mia?'':m.mo.carro?' (robado)':' (robada)');avisoT=120}
function bajarMoto(volar){const m=p.moto;if(!m)return;const [fx,fz]=adelante(m.r);p.moto=null;p.vx=p.vy=0;
 if(volar){p.vx=fx*1.1;p.vy=fz*1.1;vy=.7;salto=2.2;p.tumbado=36;polvareda(m.x,m.y,14,1.3)}
 const la=m.mo.carro?m.mo.w/2+3.4:4.5,at=m.mo.carro?m.mo.l/2+3.5:7;for(const [a,b] of volar&&!m.mo.carro?[[0,0]]:[[fz*la,-fx*la],[-fz*la,fx*la],[-fx*at,-fz*at],[fx*at,fz*at],[0,0]])if(libre(m.x+a,m.y+b,RADIO_JUGADOR)&&!chocaAuto(m.x+a,m.y+b,1.5,a||b?null:m)){p.x=m.x+a;p.y=m.y+b;break}if(!volar){p.sale=14;p.saleDe=m;if(m.mo.carro)sonar('puerta',m.x,m.y)}sonarMotor(null)}
/* Bajar a un motociclista a la fuerza: queda huyendo a pie. */
function tumbarPiloto(m){const q=m.piloto,[fx,fz]=adelante(m.r),la=m.mo.carro?m.mo.w/2+3:4,c_={x:m.x+fz*la,y:m.y-fx*la,r:m.r,civil:true,huye:600,sin:[],h:1};if(!libre(c_.x,c_.y,2)){c_.x=m.x;c_.y=m.y}q.m.visible=true;vivos.set(c_,q.m);civ.push(c_);m.piloto=null;m.vx=m.vy=0;p.fama=(p.fama||0)+1;sonar('carne',m.x,m.y);polvareda(c_.x,c_.y,6);pausaGolpe(3);ruidoCerca(260,m.x,m.y)}
function avanzarMotos(){
 for(let i=motos.length-1;i>=0;i--){const m=motos[i];m.px=m.x;m.py=m.y;m.palt=m.alt;m.pr=m.r;
  if(m.mo.blin&&m.sal0>m.salud&&m.sal0-m.salud<90)m.salud+=(m.sal0-m.salud)*m.mo.blin;m.sal0=m.salud;
  if(redMoto(m));else if(m.corre)correrRival(m);else if(m.piloto){const q=m.piloto,L=q.via;let a=L[q.i],b=L[q.i+q.d];if(!b){q.d*=-1;q.s=0;b=L[q.i+q.d];if(!b)continue}const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/l,uy=(b[1]-a[1])/l,dx=p.x-m.x,dy=p.y-m.y,d=Math.hypot(dx,dy),frena=d<34&&(dx*ux+dy*uy)/(d||1)>.55&&!p.moto;
   if(q.apura>0)q.apura--;q.va=(q.va||0)+((frena?0:q.v*(q.apura>0?1.7:1))-(q.va||0))*.06;m.rueda+=q.va/radioR(m);q.s+=q.va/l;if(q.s>=1){q.i+=q.d;q.s=0}
   const ca=m.mo.carro?7.5:6,tx=a[0]+ux*q.s*l-uy*ca,ty=a[1]+uy*q.s*l+ux*ca;m.x+=(tx-m.x)*.12;m.y+=(ty-m.y)*.12;if(Math.hypot(tx-m.x,ty-m.y)>60){m.x=tx;m.y=ty}const r=Math.atan2(ux,uy);let dr=((r-m.r+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;m.r+=dr*.07;m.giro+=(Math.max(-1,Math.min(1,-dr*2.5))-m.giro)*.1;m.incl+=((m.mo.carro||esCuatri(m)?Math.atan(pendienteEn(m.x,m.y,uy,-ux)):-dr*.5)-m.incl)*.1;m.alt=pisoEn(m.x,m.y,m);m.cab+=(-Math.atan(pendienteEn(m.x,m.y,ux,uy))-m.cab)*.2;m.vf=q.va;
   if(distVeh(m,p.x,p.y)<(m.mo.carro?1.6:3)&&q.va>.5&&!p.moto){lastimar(m.mo.carro?24:14);p.vx=ux*1.2;p.vy=uy*1.2;sacudir(.4);q.va=0;aviso='¡Te atropellaron!';avisoT=80}if(t%9==0&&d<250)humoEscape(m)}
  else if(p.moto!==m&&(Math.hypot(m.vx,m.vy)>.02||m.alt>pisoEn(m.x,m.y,m)+.2)){moverMoto(m,0,0,true);m.vx*=.96;m.vy*=.96}
  if(m.salud<40&&t%6==0)humo(m.x,m.alt+4,m.y,{color:m.salud<18?'#1c1a18':'#77736c',tam:1.6});if(m.salud<18&&t%3==0)llama(m.x,m.alt+3,m.y,.7);if(m.salud<18)m.salud-=.05;
  if(m.salud<=0&&(!enRedCliente()||m.revienta)){redExplota(m);const [fx,fz]=adelante(m.r);if(p.moto===m){bajarMoto(true);lastimar(12)}if(m.piloto)tumbarPiloto(m);motos.splice(i,1);explotar(m.x,m.alt,m.y);incendiar(m.x,m.y,m.mo.carro?12:9,m.mo.carro?520:300);if(!enRedCliente())danoArea(m.x,m.y,m.mo.carro?44:34,m.mo.carro?24:18);
   /* queda el casco quemado y las ruedas salen rodando */const u=m.g.userData;for(const r of u.ruedas){if(m.mo.carro&&Math.random()<.4)continue;r.updateWorldMatrix(true,false);const q=new THREE.Mesh(r.geometry,matQuemado);q.castShadow=true;const w=new THREE.Vector3().setFromMatrixPosition(r.matrixWorld);r.visible=false;resto(q,w.x,w.y,w.z,(w.x-m.x)*azarE(.05,.12)+azarE(-.2,.2),azarE(.5,1.1),(w.z-m.y)*azarE(.05,.12)+azarE(-.2,.2),700,1.3)}
   m.g.traverse(q=>{if(q.userData.sinQuemar)q.visible=false;else if(q.isMesh)q.material=matQuemado});m.cae=m.mo.carro||esCuatri(m)?0:1.35;m.g.position.y=pisoEn(m.x,m.y,m)-(m.mo.carro?.7:-.4);m.g.rotation.set(m.cab+(m.cabeceo||0)*.4,m.r,0);u.incl.rotation.z=m.cae;m.vx=m.vy=undefined;chatarra.push(m);if(chatarra.length>6)S.remove(chatarra.shift().g)}}}
/* Conducción del jugador */
function conducir(gas,dirG,fmano){if(carrera&&carrera.est=='cuenta'){gas=dirG=0;fmano=true}const m=p.moto;gas=gastarGas(m,gas);const vel=moverMoto(m,gas,dirG,fmano);if(!p.moto)return;p.x=m.x;p.y=m.y;p.vx=m.vx;p.vy=m.vy;salto=0;
 if(vel>m.mo.max*.85&&t%4==0&&!AJ.movimiento)estela(m.g,'#ff5a2a',12,.2);if(t%7==0)humoEscape(m);sonarMotor(Math.min(1,(m.rpm||0)*.72+vel/m.mo.max*.28)*(m.mo.carro?.7:1),m.mo.carro);if(vel>1)ruidoCerca(130);
 if(vel>.55)for(const c_ of combs){if(c_.estado=='muerto'||c_.rueda>0||t-(c_.tAtr||0)<40||distVeh(m,c_.x,c_.y)>(m.mo.carro?2:3.2))continue;c_.tAtr=t;danarDe(c_,vel*38,yo,null,false,m.vx/vel,m.vy/vel);if(!c_.remoto){c_.vx=m.vx*.8;c_.vy=m.vy*.8}m.salud-=2;sacudir(.22)}
 if(vel>.55)for(const e of z){const dx=e.x-m.x,dy=e.y-m.y,d=Math.hypot(dx,dy);if(d<24&&distVeh(m,e.x,e.y)<(m.mo.carro?2:3.6)&&!(e.golpe>0)){herir(e,vel*5.5,{parte:vel>1.5?'pierna':'torso',limbo:Math.random()<.5?0:2,punto:new THREE.Vector3(e.x,m.alt+5,e.y)},m.vx/vel,m.vy/vel,vel*1.7);m.vx*=m.mo.carro?.95:.86;m.vy*=m.mo.carro?.95:.86;m.salud-=m.mo.carro?.9:2.2;sacudir(.22);pausaGolpe(2)}}}
function dibujarMotos(){for(const m of motos){const x=ix(m),y=iy(m),g=m.g;g.visible=Math.hypot(x-p.x,y-p.y)<(enIso()?320:1100);if(m.piloto)m.piloto.m.visible=g.visible&&(!m.mo.carro||m.id=='willys');if(!g.visible)continue;const h=m.palt===undefined?m.alt:m.palt+(m.alt-m.palt)*alfa,u=g.userData,quieta=!m.piloto&&p.moto!==m;
  g.position.set(x,h-(m.susp||0)*.5,y);g.rotation.set(m.cab+(m.cabeceo||0)*.4,m.pr===undefined?m.r:m.pr+(m.r-m.pr)*alfa,0);if(m.mo.carro){u.incl.rotation.z=m.incl;u.incl.rotation.x=(m.cabeceo||0);const gd=-m.giro*(vista?.5:.5);for(const q of u.dirs)q.rotation.y=gd;for(const q of u.ruedas)q.rotation.x=m.rueda}else if(u.dirs){u.incl.rotation.z=quieta?Math.atan(pendienteEn(m.x,m.y,Math.cos(m.r),-Math.sin(m.r))):m.incl;u.dir.rotation.y=-m.giro*.4;for(const q of u.dirs)q.rotation.y=-m.giro*.45;for(const q of u.ruedas)q.rotation.x=m.rueda}else{u.incl.rotation.z=quieta?-.17:m.incl;u.dir.rotation.y=quieta?.42:-m.giro*.32;for(const q of u.ruedas)q.rotation.x=m.rueda}
  if(m.piloto)posarEnMoto(m.piloto.m,m,x,h,y)}}
/* Sentado al volante (izquierda del carro, +x) */
const _se=new THREE.Vector3();
function posarEnCarro(per,m){const u=per.userData,e=u.ext,g=m.g,q=g.userData.q,wi=m.id=='willys';g.updateMatrixWorld();per.position.copy(g.localToWorld(_se.set(q.w*.4,wi?-.39:q.piso-3.54,wi?-1.2:-.2)));per.rotation.set(m.cab,g.rotation.y,m.incl);u.tronco.position.y=CADERA_Y;u.tronco.rotation.set(-.12,0,0);u.cabeza.rotation.set(.08,-m.giro*.35,0);
 e[0].rotation.set(-1.35,0,-.12);e[2].rotation.set(-1.35,0,.12);e[0].userData.art.rotation.x=e[2].userData.art.rotation.x=1.15;e[1].rotation.set(-1.15-m.giro*.2,0,.12);e[3].rotation.set(-1.15+m.giro*.2,0,-.12);e[1].userData.art.rotation.x=e[3].userData.art.rotation.x=-.45}
function posarEnMoto(per,m,x,h,y){if(m.mo.carro)return posarEnCarro(per,m);const u=per.userData,e=u.ext,g=m.g,cu=esCuatri(m),alto=cu?.42:m.mo.tipo=='trocha'?.45:0,dep=m.mo.tipo=='deportiva'?.5:.12,s=Math.sin(m.incl);
 per.rotation.set(m.cab,g.rotation.y,m.incl);const [fx,fz]=adelante(g.rotation.y),b=.62+alto-(m.susp||0)*.7,at=-1.35;per.position.set(x+fx*at-fz*s*b*-1,h+b-.34,y+fz*at+fx*s*b*-1);
 u.tronco.position.y=CADERA_Y;u.tronco.rotation.set(.22+dep,0,0);u.cabeza.rotation.set(-.15-dep*.8,m.giro*-.35,0);
 const ab=cu?.36:.2;e[0].rotation.set(-1.28,0,-ab);e[2].rotation.set(-1.28,0,ab);e[0].userData.art.rotation.x=e[2].userData.art.rotation.x=cu?1.25:1.5;
 e[1].rotation.set(-1.32-dep*.25,0,-.12);e[3].rotation.set(-1.32-dep*.25,0,.12);e[1].userData.art.rotation.x=e[3].userData.art.rotation.x=-.22}
/* El relieve puede llegar después de repartir los vehículos: se vuelven a apoyar en el suelo. */
alActualizarTerreno(()=>{for(const m of motos){m.alt=pisoEn(m.x,m.y,m);m.palt=undefined;m.vz=0}});
