/* Destrucción: objetos de la calle que se rompen, y sus pedazos como cuerpos rígidos con peso, giro, rebote y roce. */
const TROZOS={
 tabla:[()=>new Molde().caja('#8a6236',5.2,.4,.95,0,0,0,{b:.08}).geo(),[2.6,.2,.48]],panela:[()=>new Molde().caja('#a8662a',1.35,.6,1.35,0,0,0,{b:.18}).geo(),[.68,.3,.68]],
 tiesto:[()=>new Molde().caja('#a04e2e',1.3,.35,1,0,0,0,{b:.1}).geo(),[.65,.18,.5]],terron:[()=>new Molde().pon(racimo(1),'#4a3626',{sx:.7}).geo(),[.6,.6,.6]],
 vidrio:[()=>new Molde().caja('#a8c4c8',.9,.08,.6,0,0,0,{b:.03}).geo(),[.45,.05,.3]],lata:[()=>new Molde().caja('#6a4a34',2.2,.14,1.6,0,0,0,{b:.05}).geo(),[1.1,.07,.8]],
 farol:[()=>farolG.clone().translate(-4,-17,0),[1,18,.6]],caneca:[()=>canecaG.clone().translate(0,-3.1,0),[1.9,3.1,1.9]],pipeta:[()=>pipetaG.clone().translate(0,-3,0),[1.4,3,1.4]],cargador:[()=>new Molde().caja('#23272b',.34,1.15,.5,0,0,0,{b:.06}).geo(),[.17,.57,.25]]};
const piezasFis=[],_qf=new THREE.Quaternion(),_vf1=new THREE.Vector3(),MAX_PIEZAS=90;
/* Lanza un trozo. v: velocidad; w: giro (rad por tick) */
function soltarTrozo(tipo,x,y,z_,vx,vy,vz,{giro=.25,vida=600,esc=1,mat=matUtil,ry}={}){const T_=TROZOS[tipo],g=geoCache('trozo'+tipo,T_[0]),m=new THREE.Mesh(g,mat);m.castShadow=m.receiveShadow=true;m.position.set(x,y,z_);if(ry===undefined)m.quaternion.setFromEuler(_me.set(azarE(-3,3),azarE(-3,3),azarE(-3,3)));else m.rotation.y=ry;m.scale.setScalar(esc);S.add(m);
 const q={m,tipo,vx,vy,vz,wx:azarE(-giro,giro),wy:azarE(-giro,giro),wz:azarE(-giro,giro),e:T_[1].map(a=>a*esc),n:vida,quieto:0};piezasFis.push(q);while(piezasFis.length>MAX_PIEZAS){S.remove(piezasFis.shift().m)}return q}
function avanzarPiezas(){for(let i=piezasFis.length-1;i>=0;i--){const q=piezasFis[i],o=q.m.position;if(--q.n<0){S.remove(q.m);piezasFis.splice(i,1);continue}if(q.n<50)q.m.scale.multiplyScalar(.93);if(q.quieto>25)continue;
  q.vy-=.03;const nx=o.x+q.vx,nz=o.z+q.vz;if(o.y<alturaTerreno(nx,nz)+30&&(!dentro(nx,nz)||choca(nx,nz,o.y>pisoEn(o.x,o.z)+7,true))&&!choca(o.x,o.z,true,true)){q.vx*=-.35;q.vz*=-.35;q.wy*=-.6}else{o.x=nx;o.z=nz}o.y+=q.vy;
  /* giro */const w=Math.hypot(q.wx,q.wy,q.wz);if(w>1e-5){_qf.setFromAxisAngle(_vf1.set(q.wx/w,q.wy/w,q.wz/w),w);q.m.quaternion.premultiply(_qf)}
  /* contacto de las ocho esquinas con el piso: impulso normal y roce en el punto que toca */
  const [a,b,c_]=q.e,I=(a*a+b*b+c_*c_)*.4+.05;let hondo=0,toca=0;for(let s=0;s<8;s++){const r=_vf1.set(s&1?a:-a,s&2?b:-b,s&4?c_:-c_).applyQuaternion(q.m.quaternion),px=o.x+r.x,pz=o.z+r.z,d=pisoEn(px,pz)+.12-(o.y+r.y);if(d<=0)continue;toca++;hondo=Math.max(hondo,d);
   const ux=q.vx+q.wy*r.z-q.wz*r.y,uy=q.vy+q.wz*r.x-q.wx*r.z,uz=q.vz+q.wx*r.y-q.wy*r.x;if(uy>=0)continue;
   const jn=-uy*(uy<-.2?1.3:1)/(1+(r.x*r.x+r.z*r.z)/I)*.5;const ut=Math.hypot(ux,uz)||1,jt=Math.min(jn*.55,ut*.4),fx=-ux/ut*jt,fz=-uz/ut*jt;
   q.vx+=fx;q.vy+=jn;q.vz+=fz;q.wx+=(r.y*fz-r.z*jn)/I;q.wy+=(r.z*fx-r.x*fz)/I;q.wz+=(r.x*jn-r.y*fx)/I;
   if(uy<-.35&&!(q.son>t)){q.son=t+14;sonar({tabla:'madera',panela:'impacto',tiesto:'impacto',terron:'impacto',vidrio:'vidrio',cargador:'casquillo'}[q.tipo]||'metal',o.x,o.z);if(q.e[1]>2)polvareda(px,pz,3,.6)}}
  if(toca){o.y+=hondo*.6;q.wx*=.93;q.wy*=.93;q.wz*=.93;q.vx*=.97;q.vz*=.97;if(Math.abs(q.vx)+Math.abs(q.vy)+Math.abs(q.vz)+w<.11)q.quieto++;else q.quieto=0}const W_=Math.hypot(q.wx,q.wy,q.wz);if(W_>.6){q.wx*=.6/W_;q.wy*=.6/W_;q.wz*=.6/W_}}}
function empujarPiezas(x,y,z_,r,f){for(const q of piezasFis){const o=q.m.position,d=Math.hypot(o.x-x,o.z-z_);if(d>r)continue;const k_=f*(1-d/r)/Math.max(1,q.e[1]*.5);q.quieto=0;q.vx+=(o.x-x)/(d||1)*k_;q.vz+=(o.z-z_)/(d||1)*k_;q.vy+=k_*.8;q.wx+=azarE(-.3,.3);q.wz+=azarE(-.3,.3)}}
/* --- Objetos que se rompen --- vida: daño que aguantan; choque: velocidad de un vehículo que los tumba */
const TIPO_COSA={farol:{vida:40,choque:.7,alto:36,mat:'metal'},caneca:{vida:9,choque:.35,alto:7,mat:'metal'},guacal:{vida:4,choque:.3,alto:8,mat:'madera'},matera:{vida:1,choque:.25,alto:6,mat:'barro'},pipeta:{vida:5,choque:1.3,alto:6.5,mat:'metal'},auto:{vida:70,choque:9,alto:7.4,mat:'metal'}};
const cosas=[],cubCosas={};
function registrarCosas(tipo,lista,mj){lista.forEach((q,i)=>{const o={tipo,T:TIPO_COSA[tipo],x:q.x,z:q.z,r:q.r||0,q,mj:q.mj||mj,i:q.mj?q.j:i,vida:TIPO_COSA[tipo].vida,ob:q.ob,luz:q.luz,f0:q.luz&&q.luz.f,ob0:q.ob&&{...q.ob}},l=(q.x/60|0)+','+(q.z/60|0);cosas.push(o);(cubCosas[l]=cubCosas[l]||[]).push(o)})}
registrarCosas('farol',faroles,mjFarol);registrarCosas('caneca',barriles,mjCaneca);registrarCosas('guacal',guacales,mjGuacal);registrarCosas('matera',materas,mjMatera);registrarCosas('pipeta',pipetas,mjPipeta);registrarCosas('auto',carros);
function cosasCerca(x,z_,r){const l=[];for(let i=(x-r-12)/60|0;i<=((x+r+12)/60|0);i++)for(let j=(z_-r-12)/60|0;j<=((z_+r+12)/60|0);j++)for(const o of cubCosas[i+','+j]||[]){if(o.rota)continue;let d;if(o.ob.w){const u=x-o.x,v=z_-o.z,c_=Math.cos(o.r),n=Math.sin(o.r);d=Math.hypot(Math.max(0,Math.abs(u*c_-v*n)-o.ob.w/2),Math.max(0,Math.abs(u*n+v*c_)-o.ob.d/2))}else d=Math.max(0,Math.hypot(x-o.x,z_-o.z)-o.ob.radio);if(d<=r)l.push(o)}return l}
/* Devuelve a su sitio todo lo roto (partida nueva) */
const rotas=[];
function restaurarCosas(){for(const o of rotas){o.rota=false;o.vida=o.T.vida;Object.assign(o.ob,o.ob0);if(o.luz)o.luz.f=o.f0;if(o.casco){S.remove(o.casco);o.casco=null}}const m=new Set(rotas.map(o=>o.mj));for(const j of m)j.restaurar();rotas.length=0;for(const q of piezasFis)S.remove(q.m);piezasFis.length=0;explosivas.length=0}
/* Las explosiones en cadena esperan unos ticks entre una y otra */
const explosivas=[];
function herirCosa(o,dano,dx=0,dz=0,f=.5){if(o.rota)return;if(o.tipo=='auto'){const m=despertarAuto(o);if(m){m.salud-=dano*.9;m.vx+=dx*f*.35;m.vy+=dz*f*.35;deformar(m,m.x-dx*datosV(m).w/2,m.alt+3,m.y-dz*datosV(m).w/2,dx,0,dz,Math.min(1.6,dano*.05),6,{vidrio:dano>14?2:1})}return}o.vida-=dano;if(o.vida<=0)romperCosa(o,dx,dz,f)}
function romperCosa(o,dx,dz,f){o.rota=true;rotas.push(o);o.mj.quitar(o.i);const y=pisoEn(o.x,o.z),ob=o.ob;if(o.luz)o.luz.f=0;if(o.tipo!='auto'){ob.w=0;ob.radio=0}
 const v=(k_=1)=>[dx*f*k_+azarE(-.22,.22),azarE(.15,.5)+f*.15,dz*f*k_+azarE(-.22,.22)];
 if(o.tipo=='farol'){const q=soltarTrozo('farol',o.x+Math.cos(o.r)*4,y+18.4,o.z-Math.sin(o.r)*4,dx*.06,.03,dz*.06,{giro:0,vida:1500,ry:o.r});q.wx=dz*.028;q.wz=-dx*.028;sonar('metal',o.x,o.z);for(let i=0;i<22;i++)brasas.echar(o.x+Math.cos(o.r)*10,y+33,o.z-Math.sin(o.r)*10,{vx:azarE(-.3,.3),vy:azarE(-.1,.4),vz:azarE(-.3,.3),color:'#ffd9a0',luz:3,tam:.5,vida:azarE(20,50),grav:.03,rebote:.4})}
 else if(o.tipo=='caneca'){soltarTrozo('caneca',o.x,y+3.4,o.z,dx*f*.8,.35+f*.2,dz*f*.8,{giro:.2,vida:1200,ry:o.r});for(let i=0;i<16;i++)llama(o.x+azarE(-2,2),y+4,o.z+azarE(-2,2),1.1);for(let i=0;i<20;i++)brasas.echar(o.x,y+5,o.z,{vx:azarE(-.4,.4)+dx*.2,vy:azarE(.2,.7),vz:azarE(-.4,.4)+dz*.2,color:'#ff8a2a',luz:2.6,tam:.6,vida:50,grav:.03,rebote:.3});sonar('metal',o.x,o.z)}
 else if(o.tipo=='guacal'){for(let i=0;i<8;i++)soltarTrozo('tabla',o.x+azarE(-2,2),y+1+i*.8,o.z+azarE(-2,2),...v(),{esc:azarE(.6,1)});for(let i=0;i<7;i++)soltarTrozo('panela',o.x+azarE(-1.5,1.5),y+2+azarE(0,4),o.z+azarE(-1.5,1.5),...v(.8));polvareda(o.x,o.z,7,.9,'#b89a6a');sonar('madera',o.x,o.z)}
 else if(o.tipo=='matera'){for(let i=0;i<9;i++)soltarTrozo('tiesto',o.x+azarE(-1.4,1.4),y+1+azarE(0,2.6),o.z+azarE(-1.4,1.4),...v(.8),{esc:azarE(.6,1.1)});for(let i=0;i<3;i++)soltarTrozo('terron',o.x,y+2,o.z,...v(.5),{esc:azarE(.6,1)});polvareda(o.x,o.z,6,.7,'#6a4a34');for(let i=0;i<14;i++)humos.echar(o.x,y+4,o.z,{vx:azarE(-.25,.25)+dx*.2,vy:azarE(.1,.4),vz:azarE(-.25,.25)+dz*.2,color:i%3?'#4f8436':'#c2447a',tam:.7,vida:60,grav:.018,roce:.95,rebote:.1});sonar('impacto',o.x,o.z)}
 else if(o.tipo=='pipeta')explosivas.push({o,n:6});
 else explosivas.push({o,n:20})}
function avanzarDestruccion(){avanzarPiezas();for(let i=explosivas.length-1;i>=0;i--){const e=explosivas[i],o=e.o,y=pisoEn(o.x,o.z);if(o.tipo=='pipeta'&&e.n%2==0)llama(o.x,y+6,o.z,1.2);if(o.tipo=='auto')llama(o.x,y+4,o.z,1.4);if(--e.n>0)continue;explosivas.splice(i,1);explotar(o.x,y,o.z);
  if(o.tipo=='pipeta'){soltarTrozo('pipeta',o.x,y+4,o.z,azarE(-.5,.5),1.5,azarE(-.5,.5),{mat:matQuemado,giro:.35,vida:900});for(let i=0;i<5;i++)soltarTrozo('lata',o.x,y+3,o.z,azarE(-1,1),azarE(.4,1),azarE(-1,1));danoArea(o.x,o.z,34,20);incendiar(o.x,o.z,9,240)}
  else{const g=new THREE.Mesh(geoAuto(o.q.id,o.q.color).cuerpo,matQuemado);g.castShadow=g.receiveShadow=true;g.position.set(o.x,y-.9,o.z);g.rotation.set(0,o.r,azarE(-.05,.05));S.add(g);o.casco=g;for(let i=0;i<8;i++)soltarTrozo(i%2?'lata':'vidrio',o.x+azarE(-3,3),y+5,o.z+azarE(-3,3),azarE(-.9,.9),azarE(.4,1.1),azarE(-.9,.9),{mat:i%2?matQuemado:matUtil,esc:1.3});danoArea(o.x,o.z,44,24);incendiar(o.x,o.z,12,520)}
  ruidoCerca(420,o.x,o.z)}}
/* Rompe lo que haya en un radio: choques de vehículos, explosiones y machetazos */
function romperCerca(x,z_,r,nx,nz,f,explosion){for(const o of cosasCerca(x,z_,r)){if(explosion){const d=Math.hypot(o.x-x,o.z-z_)||1;herirCosa(o,explosion*(1.1-Math.min(1,d/r)),(o.x-x)/d,(o.z-z_)/d,1.1)}else if(f>=o.T.choque)romperCosa(o,nx,nz,Math.min(1.6,f))}}
