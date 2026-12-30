/* Tela simulada (Verlet): ruana, puntas de la bufanda y falda. Cada nudo se mueve por inercia, gravedad y viento; los
   hilos conservan su largo y las cápsulas del cuerpo la empujan hacia afuera. Los nudos se guardan en el mundo. */
const TIPO_TELA={ruana:{hueso:'tronco',n:30,m:9,cierra:true,largo:15.5,gr:'abrigoC'},falda:{hueso:'cadera',n:26,m:7,cierra:true,largo:11.5,gr:'pantalon'},bufanda:{hueso:'tronco',n:4,m:9,cierra:false,largo:13,gr:'abrigoC'},bufanda2:{hueso:'tronco',n:4,m:7,cierra:false,largo:10,gr:'abrigoC'}};
/* Punto de reposo de cada nudo en el hueso que lo sostiene */
function reposoTela(tipo,i,j,q,md){const f=j/(q.m-1),H=md.hombro,a=md.a;if(tipo=='ruana'){const an=i/q.n*Math.PI*2,r=3+f*q.largo,ab=Math.min(1,f*2.1),ex=2.8+(H+4.2-2.8)*ab,ez=2.3+(5.6*a-2.3)*ab;return[Math.sin(an)*ex,19-Math.max(0,f-.3)*q.largo*1.3-ab*.5,-.4+Math.cos(an)*ez]}
 if(tipo=='falda'){const an=i/q.n*Math.PI*2,w=1+f*.55;return[Math.sin(an)*5.5*a*w,.9-f*q.largo,-.05+Math.cos(an)*3.9*a*w]}
 const u=(i/(q.n-1)-.5)*3.2,s=tipo=='bufanda'?1:-1;return[s*1.6+u,16.8-f*q.largo,(s>0?4.3:3.9)*a+f*.8+(s>0?.4:0)]}
class Tela{
 constructor(raiz,tipo){const q=this.q=TIPO_TELA[tipo],o=raiz.userData.op,md=medidas(o),n=q.n,m=q.m,N=n*m;Object.assign(this,{raiz,tipo,N,listo:false});this.P=new Float32Array(N*3);this.A=new Float32Array(N*3);this.L=new Float32Array(N*3);
  for(let j=0;j<m;j++)for(let i=0;i<n;i++)this.L.set(reposoTela(tipo,i,j,q,md),(j*n+i)*3);
  const h=[],une=(a,b,k)=>{const L=this.L;h.push(a,b,Math.hypot(L[a*3]-L[b*3],L[a*3+1]-L[b*3+1],L[a*3+2]-L[b*3+2])*raiz.userData.escala,k)},w=q.cierra?n:n-1;
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n;if(j&&i<w)une(a,b,1);if(j<m-1){une(a,a+n,1);if(i<w){une(a,b+n,.6);une(b,a+n,.6)}}if(j<m-2)une(a,a+2*n,.25)}this.h=h;
  const g=new THREE.BufferGeometry(),c1=new THREE.Color(o[q.gr]),c2=new THREE.Color(oscurecer(o[q.gr],.55)),c3=new THREE.Color(mezclar(o[q.gr],'#f0e6d0',.65)),K=new Float32Array(N*3),Q=new Float32Array(N*3);
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const k=j*n+i,f=j/(m-1),c=tipo=='falda'?c1:f>.82||f<.08?c2:tipo=='ruana'?(Math.abs(f-.62)<.08?c3:Math.abs(f-.75)<.05?c2:c1):(j%3==2?c3:c1);c.toArray(K,k*3);Q[k*3]=i*1.1;Q[k*3+1]=j*1.6}
  const I=[];for(let j=0;j<m-1;j++)for(let i=0;i<w;i++){const a=j*n+i,b=j*n+(i+1)%n;I.push(a,a+n,b,b,a+n,b+n)}g.setIndex(I);const pos=new THREE.BufferAttribute(this.P,3);pos.setUsage(THREE.DynamicDrawUsage);g.setAttribute('position',pos);g.setAttribute('color',new THREE.BufferAttribute(K,3));g.setAttribute('aRep',new THREE.BufferAttribute(Q,3));
  const x=this.malla=new THREE.Mesh(g,matTela);x.castShadow=x.receiveShadow=true;x.frustumCulled=false;x.updateMatrixWorld=function(){this.matrixWorld.identity()};x.layers.set(1);raiz.add(x)}
 quitar(){this.raiz.remove(this.malla);this.malla.geometry.dispose()}
 mover(dt){const {P,A,L,N,h,q,raiz}=this,u=raiz.userData,e=u.escala,M=u.h[q.hueso].matrixWorld,v=_tv,n=q.n;const pon=(k,t)=>{v.set(L[k*3],L[k*3+1],L[k*3+2]).applyMatrix4(M);P[k*3]=v.x;P[k*3+1]=v.y;P[k*3+2]=v.z;if(t){A[k*3]=v.x;A[k*3+1]=v.y;A[k*3+2]=v.z}};
  /* si el personaje se teletransporta, la tela se vuelve a colgar */v.set(L[0],L[1],L[2]).applyMatrix4(M);if(!this.listo||Math.hypot(P[0]-v.x,P[1]-v.y,P[2]-v.z)>9){for(let k=0;k<N;k++)pon(k,true);this.listo=true}
  const T_=UNI.tiempo.value,vi=clima.viento*(raiz===heroe?1:.25),g2=-.022;for(let k=n;k<N;k++){const i=k*3,vx=(P[i]-A[i])*.965,vy=(P[i+1]-A[i+1])*.965,vz=(P[i+2]-A[i+2])*.965;A[i]=P[i];A[i+1]=P[i+1];A[i+2]=P[i+2];const rf=Math.sin(T_*2.1+P[i]*.5)*.5+Math.sin(T_*3.7+P[i+2]*.7)*.5+.6;P[i]+=vx+.0035*vi*rf;P[i+1]+=vy+g2;P[i+2]+=vz+.002*vi*rf}
  for(let k=0;k<n;k++)pon(k);const C_=[];for(const [nb,a,b,r,parte,limbo] of CAPSULAS){if(nb=='cabeza'||limbo!==undefined&&this.tipo!='ruana'&&parte=='brazo')continue;const w=u.h[nb].matrixWorld;_ta.set(...a).applyMatrix4(w);_tb.set(...b).applyMatrix4(w);C_.push([_ta.x,_ta.y,_ta.z,_tb.x-_ta.x,_tb.y-_ta.y,_tb.z-_ta.z,(r+(parte=='torso'?.5:this.tipo=='ruana'?1.7:1.05))*e,parte=='torso'])}
  if(this.tipo=='ruana'){const w=u.h.tronco.matrixWorld,H=medidas(u.op).hombro;_ta.set(-H,15.8,-.4).applyMatrix4(w);_tb.set(H,15.8,-.4).applyMatrix4(w);C_.push([_ta.x,_ta.y,_ta.z,_tb.x-_ta.x,_tb.y-_ta.y,_tb.z-_ta.z,3.9*e])}
  const suelo=raiz.position.y+.12;for(let it=0;it<5;it++){for(let s=0;s<h.length;s+=4){const a=h[s]*3,b=h[s+1]*3,x=P[b]-P[a],y=P[b+1]-P[a+1],z_=P[b+2]-P[a+2],l=Math.sqrt(x*x+y*y+z_*z_)||1e-6,fa=h[s]<n,fb=h[s+1]<n,d=(l-h[s+2])/l*h[s+3]*(fa||fb?1:.5);if(!fa){P[a]+=x*d;P[a+1]+=y*d;P[a+2]+=z_*d}if(!fb){P[b]-=x*d;P[b+1]-=y*d;P[b+2]-=z_*d}}
   if(it%2==0)for(let k=n;k<N;k++){const i=k*3;for(const c of C_){const X=P[i]-c[0],Y=P[i+1]-c[1],Z=P[i+2]-c[2],l2=c[3]*c[3]+c[4]*c[4]+c[5]*c[5],t_=Math.max(0,Math.min(1,(X*c[3]+Y*c[4]+Z*c[5])/l2)),x=X-c[3]*t_,y=Y-c[4]*t_,z_=Z-c[5]*t_,d=x*x+y*y+z_*z_;if(d<c[6]*c[6]&&d>1e-9){const s=c[6]/Math.sqrt(d)-1;P[i]+=x*s;P[i+1]+=y*s;P[i+2]+=z_*s}}if(P[i+1]<suelo)P[i+1]=suelo}}}
 subir(){const g=this.malla.geometry;g.attributes.position.needsUpdate=true;g.computeVertexNormals()}}
const _tv=new THREE.Vector3(),_ta=new THREE.Vector3(),_tb=new THREE.Vector3();
function coserTelas(raiz){const u=raiz.userData,o=u.op;for(const q of u.telas)q.quitar();u.telas=[];if(o.det<.5)return;const l=[];if(o.abrigo=='ruana')l.push('ruana');if(o.abrigo=='bufanda')l.push('bufanda','bufanda2');if(o.corte=='falda')l.push('falda');for(const n of l)u.telas.push(new Tela(raiz,n))}
/* Paso fijo de 1/60 s, con un máximo por fotograma */
function moverTelas(raiz,dt){const u=raiz.userData;if(!u.telas.length||!raiz.visible)return;raiz.updateMatrixWorld(true);u.tt=Math.min(.05,(u.tt||0)+dt);let k_=0;while(u.tt>=1/60&&k_++<3){u.tt-=1/60;for(const q of u.telas)q.mover()}if(k_)for(const q of u.telas)q.subir()}
