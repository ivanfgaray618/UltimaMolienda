/* Cuerpos articulados: al morir, el esqueleto se vuelve 14 puntos con integración de Verlet unidos por varillas.
   Caen por el golpe que recibieron, se doblan contra muros y andenes, y los huesos siguen a los puntos. */
const cadaveres=[];
/* 0-1 caderas, 2-3 rodillas, 4-5 pies, 6-7 hombros, 8-9 codos, 10-11 manos, 12 cabeza, 13 cuello (izq = −x primero) */
const RADIO_PT=[2.6,2.6,1.7,1.7,1.1,1.1,2.5,2.5,1.2,1.2,1,1,3.2,2.2];
const _m1=new THREE.Vector3(),_m2=new THREE.Vector3(),_m3=new THREE.Vector3(),_mx=new THREE.Vector3(),_my=new THREE.Vector3(),_mz=new THREE.Vector3(),_muq=new THREE.Quaternion(),_muq2=new THREE.Quaternion(),_mm4=new THREE.Matrix4(),_abajo=new THREE.Vector3(0,-1,0),_arriba=new THREE.Vector3(0,1,0);
const VARILLAS=[[0,1],[6,7],[0,6],[1,7],[0,7],[1,6],[13,6],[13,7],[13,0],[13,1],[12,13],[0,2],[1,3],[2,4],[3,5],[6,8],[7,9],[8,10],[9,11]];
/* Topes: distancia mínima (en proporción a la postura de pie) para que nada se doble del todo ni se cruce */
const TOPES=[[4,0,.42],[5,1,.42],[10,6,.34],[11,7,.34],[12,0,.82],[12,1,.82],[12,6,.9],[12,7,.9],[2,3,.8],[8,0,.45],[9,1,.45],[2,6,.42],[3,7,.42]];
const HUESO_PT=['pierna-1','pierna1','rodilla-1','rodilla1',null,null,'brazo-1','brazo1','codo-1','codo1',null,null,'cabeza',null];
function crearMuneco(m,vx,vz,vy,golpe){const u=m.userData,e=u.escala;m.updateMatrixWorld(true);const P=[];
 for(let i=0;i<14;i++){const h=HUESO_PT[i];if(h)_m1.setFromMatrixPosition(u.h[h].matrixWorld);else if(i<6)_m1.set(0,-10.8,0).applyMatrix4(u.h[i==4?'rodilla-1':'rodilla1'].matrixWorld);else if(i<12)_m1.set(0,-8.6,0).applyMatrix4(u.h[i==10?'codo-1':'codo1'].matrixWorld);else _m1.set(0,15.6,0).applyMatrix4(u.h.tronco.matrixWorld);P.push([_m1.x,_m1.y,_m1.z,0,0,0])}
 const re=reposo(u.op),R0=[re['pierna-1'],re.pierna1,re['rodilla-1'],re.rodilla1,[re['pierna-1'][0],1.2,0],[re.pierna1[0],1.2,0],re['brazo-1'],re.brazo1,re['codo-1'],re.codo1,[re['brazo-1'][0],21.8,-.4],[re.brazo1[0],21.8,-.4],re.cabeza,[0,40.6,0]],largo=(a,b)=>Math.hypot(R0[a][0]-R0[b][0],R0[a][1]-R0[b][1],R0[a][2]-R0[b][2])*e;
 const q={P,V:VARILLAS.map(([a,b])=>[a,b,largo(a,b)]),T:TOPES.map(([a,b,f])=>[a,b,largo(a,b)*f]),n:0,quieto:0};
 /* el impulso entra por donde pegó: cabeza, torso o piernas */const alto=golpe=='cabeza'?1:golpe=='pierna'?-.6:.25;
 P.forEach((o,i)=>{const h=(R0[i][1]-24)/24,f=Math.max(.15,1+alto*h*1.3);let x=vx*f+azarE(-.05,.05),y=vy*(.6+Math.max(0,h)*.5),z_=vz*f+azarE(-.05,.05);if(i==12&&golpe=='cabeza'){x*=1.5;z_*=1.5}o[3]=o[0]-x;o[4]=o[1]-y;o[5]=o[2]-z_});return q}
function empujarMuneco(q,x,y,z_,r,f){for(const o of q.P){const dx=o[0]-x,dy=o[1]-y,dz=o[2]-z_,d=Math.hypot(dx,dy,dz)||1;if(d<r){const k_=f*(1-d/r);o[3]-=dx/d*k_;o[4]-=(Math.abs(dy)/d+.5)*k_;o[5]-=dz/d*k_}}q.quieto=0}
function pasoMuneco(q,esc){const P=q.P;let mov=0;
 for(const o of P){const vx=(o[0]-o[3])*.988,vy=(o[1]-o[4])*.995-.026,vz=(o[2]-o[5])*.988,l=Math.hypot(vx,vy,vz),k_=l>1.6?1.6/l:1;o[3]=o[0];o[4]=o[1];o[5]=o[2];o[0]+=vx*k_;o[1]+=vy*k_;o[2]+=vz*k_}
 /* muros: solo se miran cabeza, cadera y manos, y cada punto a su altura */
 for(const i of[12,0,1,13]){const o=P[i];if(dentro(o[0],o[2])&&choca(o[0],o[2],o[1]>pisoEn(o[0],o[2])+7,true)&&!choca(o[3],o[5],true,true)){o[0]=o[3];o[2]=o[5]}}
 const pisos=q.pisos||(q.pisos=P.map(o=>pisoEn(o[0],o[2])));{const i=q.n%2;for(let j=i;j<14;j+=2)pisos[j]=pisoEn(P[j][0],P[j][2])}
 for(let v=0;v<7;v++){
  for(const [a,b,l] of q.V){const A=P[a],B=P[b],x=B[0]-A[0],y=B[1]-A[1],z_=B[2]-A[2],d=Math.sqrt(x*x+y*y+z_*z_)||.001,f=(d-l)/d*.5;A[0]+=x*f;A[1]+=y*f;A[2]+=z_*f;B[0]-=x*f;B[1]-=y*f;B[2]-=z_*f}
  for(const [a,b,l] of q.T){const A=P[a],B=P[b],x=B[0]-A[0],y=B[1]-A[1],z_=B[2]-A[2],d=Math.sqrt(x*x+y*y+z_*z_)||.001;if(d>=l)continue;const f=(d-l)/d*.5;A[0]+=x*f;A[1]+=y*f;A[2]+=z_*f;B[0]-=x*f;B[1]-=y*f;B[2]-=z_*f}
  if(v%3==0){/* rodillas y codos solo doblan hacia su lado */ejesMuneco(P);for(const [a,b,c_,s] of[[0,2,4,1],[1,3,5,1],[6,8,10,-1],[7,9,11,-1]]){const A=P[a],B=P[b],D=P[c_];_m1.set(B[0]-A[0],B[1]-A[1],B[2]-A[2]).normalize();_m2.copy(_mz).addScaledVector(_m1,-_mz.dot(_m1));if(_m2.lengthSq()<.05)continue;_m2.normalize();const f=((D[0]-B[0])*_m2.x+(D[1]-B[1])*_m2.y+(D[2]-B[2])*_m2.z)*s;if(f>0){const g=f*.35*s;D[0]-=_m2.x*g;D[1]-=_m2.y*g;D[2]-=_m2.z*g;B[0]+=_m2.x*g*.6;B[1]+=_m2.y*g*.6;B[2]+=_m2.z*g*.6}}}
  for(let i=0;i<14;i++){const o=P[i],s=pisos[i]+RADIO_PT[i]*esc;if(o[1]<s){if(v==0&&o[4]-o[1]>.45&&!q.sono){q.sono=true;polvareda(o[0],o[2],4,.7);sonar('carne',o[0],o[2])}o[1]=s;/* roce contra el suelo */o[3]+=(o[0]-o[3])*.32;o[5]+=(o[2]-o[5])*.32;if(o[4]>o[1])o[4]=o[1]}}}
 for(const o of P)mov=Math.max(mov,Math.abs(o[0]-o[3])+Math.abs(o[1]-o[4])+Math.abs(o[2]-o[5]));q.n++;q.quieto=mov<.035?q.quieto+1:0}
/* Ejes del torso en _mx,_my,_mz */
function ejesMuneco(P){_my.set(P[6][0]+P[7][0]-P[0][0]-P[1][0],P[6][1]+P[7][1]-P[0][1]-P[1][1],P[6][2]+P[7][2]-P[0][2]-P[1][2]).normalize();_mx.set(P[7][0]-P[6][0]+P[1][0]-P[0][0],P[7][1]-P[6][1]+P[1][1]-P[0][1],P[7][2]-P[6][2]+P[1][2]-P[0][2]);_mx.addScaledVector(_my,-_mx.dot(_my));if(_mx.lengthSq()<1e-6)_mx.set(1,0,0);_mx.normalize();_mz.crossVectors(_mx,_my)}
function posarMuneco(q,m,hundir=0){const P=q.P,u=m.userData,e=u.escala,h=u.h;ejesMuneco(P);_muq.setFromRotationMatrix(_mm4.makeBasis(_mx,_my,_mz));m.quaternion.copy(_muq);_m1.set(0,-24.6*e,0).applyQuaternion(_muq);m.position.set((P[0][0]+P[1][0])/2+_m1.x,(P[0][1]+P[1][1])/2+_m1.y-hundir,(P[0][2]+P[1][2])/2+_m1.z);
 u.tronco.position.y=CADERA_Y;u.tronco.rotation.set(0,0,0);_muq.conjugate();
 _m1.set(P[12][0]-P[13][0],P[12][1]-P[13][1],P[12][2]-P[13][2]).applyQuaternion(_muq).normalize();u.cabeza.quaternion.setFromUnitVectors(_arriba,_m1);
 for(const [a,b,c_,n,k_] of LIMBOS_M){_m1.set(P[b][0]-P[a][0],P[b][1]-P[a][1],P[b][2]-P[a][2]).applyQuaternion(_muq).normalize();h[n].quaternion.setFromUnitVectors(_abajo,_m1);_m2.set(P[c_][0]-P[b][0],P[c_][1]-P[b][1],P[c_][2]-P[b][2]).applyQuaternion(_muq).normalize().applyQuaternion(_muq2.copy(h[n].quaternion).conjugate());h[k_].quaternion.setFromUnitVectors(_abajo,_m2)}}
const LIMBOS_M=[[0,2,4,'pierna-1','rodilla-1'],[1,3,5,'pierna1','rodilla1'],[6,8,10,'brazo-1','codo-1'],[7,9,11,'brazo1','codo1']];
function caerCuerpo(m,o){const q={m,mu:crearMuneco(m,o.vx,o.vz,o.vy,o.parte),n:o.dura||1100,civil:o.civil};cadaveres.push(q);const tope=calidadCuerpo<1?14:24;if(cadaveres.length>tope){const i=cadaveres.findIndex(c_=>c_.n<1e6);if(i>=0)S.remove(cadaveres.splice(i,1)[0].m)}return q}
function matar(e){redMata(e);const m=vivos.get(e);vivos.delete(e);const q=TIPOS_Z[e.tipo||'deambulante'];if(p.agarre&&p.agarre.e===e)p.agarre=null;if(modo==0&&!e.ajeno){p.plata+=q.plata;p.bajas++}if(q.alMorir)q.alMorir(e);
 if(!m)return;if(e.sinCabeza)cortar(m.userData.cabeza,true);if(!m.visible){m.visible=true;posarZombi(e,m)}const f=Math.min(3,e.emp||.6),dx=e.dx||0,dz=e.dz||0;caerCuerpo(m,{vx:dx*f*.34+(e.vx||0),vz:dz*f*.34+(e.vy||0),vy:.05+Math.max(0,f-.8)*.16,parte:e.parteF})}
function avanzarCadaveres(){for(let i=cadaveres.length-1;i>=0;i--){const q=cadaveres[i],m=q.m,mu=q.mu;if(--q.n<0){S.remove(m);cadaveres.splice(i,1);continue}
  const P=mu.P,x=P[13][0],z_=P[13][2],lejos=Math.hypot(x-p.x,z_-p.y);m.visible=lejos<(enIso()?330:800);q.x=x;q.z=z_;
  if(p.moto&&lejos<18&&Math.hypot(p.vx,p.vy)>.4&&t%3==0&&distVeh(p.moto,x,z_)<2){for(const o of P){o[3]-=p.vx*.35;o[4]-=.16;o[5]-=p.vy*.35}mu.quieto=0}
  if(mu.quieto<25&&mu.n<900){pasoMuneco(mu,m.userData.escala);posarMuneco(mu,m)}else if(!q.charco){q.charco=true;mancha(x,z_,10+Math.random()*5)}
  if(q.n<120)posarMuneco(mu,m,(120-q.n)*.02)}}
