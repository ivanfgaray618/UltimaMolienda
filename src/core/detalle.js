/* Niveles de detalle. Lo cercano usa su malla completa; a media distancia y de lejos, copias con menos triángulos que se
   calculan solas, una por cuadro. Lo repetido va en InstancedMesh (ver manojo), lo único en THREE.LOD y los cuerpos
   cambian de geometría sin tocar el esqueleto. Todos los niveles comparten el mismo material y las mismas texturas. */
const trisDe=g=>(g.index?g.index.count:g.attributes.position?g.attributes.position.count:0)/3;
/* Junta vértices por celdas. La posición la comparte toda la celda (no quedan grietas) y el resto de atributos se copia
   del vértice original, separando por cara y por color para que no se manchen los bordes. La normal es la media pesada
   por área: manda la cara grande y no el bisel. 'tope' es el lado máximo de la celda: con él una ventana no se funde con su muro. */
function simplificar(g,meta,tope=1e9){const P=g.attributes.position,N=g.attributes.normal,K=g.attributes.color,n=P.count,I=g.index?g.index.array:null,m=I?I.length:n;
 if(!N||P.isInterleavedBufferAttribute||g.groups.length>1||g.morphAttributes.position)return null;const A=P.array,a0=[1e9,1e9,1e9],a1=[-1e9,-1e9,-1e9];for(let i=0;i<n;i++)for(let e=0;e<3;e++){const v=A[i*3+e];if(v<a0[e])a0[e]=v;if(v>a1[e])a1[e]=v}
 let area=0;for(let i=0;i<m;i+=3){const a=(I?I[i]:i)*3,b=(I?I[i+1]:i+1)*3,c_=(I?I[i+2]:i+2)*3,ux=A[b]-A[a],uy=A[b+1]-A[a+1],uz=A[b+2]-A[a+2],vx=A[c_]-A[a],vy=A[c_+1]-A[a+1],vz=A[c_+2]-A[a+2];area+=Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx)/2}
 const med=a0.map((v,e)=>(v+a1[e])/2);let s=Math.max(Math.sqrt(2*area/Math.max(20,meta))*.8,Math.max(...a0.map((v,e)=>a1[e]-v))/900);s=Math.min(s,tope);
 for(let vez=0;;vez++){const cel=new Map(),ver=new Map(),de=new Int32Array(n),rep=[],pos=[],lej=[],gr=[];
  for(let i=0;i<n;i++){const x=A[i*3],y=A[i*3+1],z_=A[i*3+2],c_=Math.round((x-a0[0])/s)+Math.round((y-a0[1])/s)*1024+Math.round((z_-a0[2])/s)*1048576,d=(x-med[0])**2+(y-med[1])**2+(z_-med[2])**2;let q=cel.get(c_);if(q===undefined){cel.set(c_,q=pos.length);pos.push(i);lej.push(d)}else if(d>lej[q]){lej[q]=d;pos[q]=i}
   const nx=N.getX(i),ny=N.getY(i),nz=N.getZ(i),ax=Math.abs(nx),ay=Math.abs(ny),az=Math.abs(nz),cara=ax>ay&&ax>az?(nx>0?0:1):ay>az?(ny>0?2:3):nz>0?4:5,co=K?(Math.min(7,K.getX(i)*7|0)+Math.min(7,K.getY(i)*7|0)*8+Math.min(7,K.getZ(i)*7|0)*64):0,k_=(q*6+cara)*512+co;let w=ver.get(k_);if(w===undefined){ver.set(k_,w=rep.length);rep.push(i);gr.push(q)}de[i]=w}
  const ix_=[],nn=new Float32Array(rep.length*3);for(let i=0;i<m;i+=3){const ia=I?I[i]:i,ib=I?I[i+1]:i+1,ic=I?I[i+2]:i+2,a=de[ia],b=de[ib],c_=de[ic],qa=gr[a],qb=gr[b],qc=gr[c_];
   {const A1=ia*3,B1=ib*3,C1=ic*3,ux=A[B1]-A[A1],uy=A[B1+1]-A[A1+1],uz=A[B1+2]-A[A1+2],vx=A[C1]-A[A1],vy=A[C1+1]-A[A1+1],vz=A[C1+2]-A[A1+2],w=Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx)+1e-9;for(const [o,d] of [[ia,a],[ib,b],[ic,c_]]){nn[d*3]+=N.getX(o)*w;nn[d*3+1]+=N.getY(o)*w;nn[d*3+2]+=N.getZ(o)*w}}
   if(qa!=qb&&qb!=qc&&qa!=qc)ix_.push(a,b,c_)}
  if(ix_.length/3>meta*1.5&&vez<6&&s<tope){s=Math.min(tope,s*1.3);continue}
  const r=new THREE.BufferGeometry();for(const k_ in g.attributes){const o=g.attributes[k_];if(o.isInterleavedBufferAttribute)return null;const t_=o.itemSize,L=new o.array.constructor(rep.length*t_);for(let i=0;i<rep.length;i++){const d=k_=='position'?pos[gr[i]]:rep[i];for(let e=0;e<t_;e++)L[i*t_+e]=o.array[d*t_+e]}r.setAttribute(k_,new THREE.BufferAttribute(L,t_,o.normalized))}
  {const q=r.attributes.normal,e=new THREE.Vector3();for(let i=0;i<rep.length;i++){e.fromArray(nn,i*3);if(e.lengthSq()>0){e.normalize();if(q.normalized&&!(q.array instanceof Float32Array)){const M_=q.array.BYTES_PER_ELEMENT==1?127:32767;q.setXYZ(i,e.x*M_,e.y*M_,e.z*M_)}else q.setXYZ(i,e.x,e.y,e.z)}}}
  r.setIndex(new THREE.BufferAttribute(rep.length>65535?new Uint32Array(ix_):new Uint16Array(ix_),1));r.computeBoundingSphere();if(g.boundingSphere)r.boundingSphere.copy(g.boundingSphere);return r}}
/* Copias ya hechas, por geometría. Pedir una que no está la deja en fila y devuelve null. */
/* lado de celda por nivel: cerca de un píxel a la distancia en que entra cada uno */let filaSucia=false;const copiasD=new WeakMap(),filaD=[],TOPE_D=[0,.22,.65];
function copiaDe(g,i,meta,ya,tope=TOPE_D[i]){let c_=copiasD.get(g);const v=g.attributes.position?g.attributes.position.version:0;if(!c_||c_.v!=v)copiasD.set(g,c_={v,l:[]});if(c_.l[i]!==undefined)return c_.l[i];if(ya){const r=simplificar(g,meta,tope);return c_.l[i]=r&&trisDe(r)<trisDe(g)*.8?r:false}if(!c_['p'+i]){c_['p'+i]=true;filaD.push([g,i,meta,tope,trisDe(g)]);filaSucia=true}return null}
/* Más lejos cambia el detalle cuanto mejor sea la calidad; con telescópica, más lejos aún */
const sesgoD=()=>({baja:.55,media:.85,alta:1.25}[AJ.vegetacion]||1)*Math.min(4,Math.max(1,50/Math.max(8,C.fov)));
/* --- Mallas únicas (edificios, mobiliario, vehículos): un THREE.LOD colgado de cada malla pesada --- */
let detalleListo=false;/* hasta que el relieve esté puesto no se toca nada */const lodsD=[],vistasD=new WeakSet(),_cd=new THREE.PerspectiveCamera(),PESADA=1500;
const metaLOD=(T,n)=>Math.max(n<2?500:120,T*(n<2?.12:.04));
function ponerLOD(m){if(vistasD.has(m))return;vistasD.add(m);const g=m.geometry;if(!g||!g.attributes.position||!g.attributes.normal||g.attributes.aCentro||m.layers.mask!=1||!m.frustumCulled||Array.isArray(m.material)||m.material.transparent||trisDe(g)<PESADA)return;
 if(!g.boundingSphere)g.computeBoundingSphere();if(!g.boundingBox)g.computeBoundingBox();const o=g.boundingSphere,l=new THREE.LOD();l.autoUpdate=false;l.position.copy(o.center);l.addLevel(new THREE.Object3D(),0);l.userData={m,g,T:trisDe(g)};lodsD.push(l);m.add(l);/* las más pesadas se adelantan, sin esperar a que hagan falta */if(l.userData.T>6000)for(const n of [1,2])copiaDe(g,n,metaLOD(l.userData.T,n))}
function buscarLOD(o){if(o.userData.ext||o.userData.sinLOD||o.isSkinnedMesh||o===C)return;if(o.isMesh&&!o.isInstancedMesh&&!o.userData.copia)ponerLOD(o);if(!o.isLOD)for(const h of o.children)buscarLOD(h)}
let buscadoL=-1e9;const _esL=new THREE.Vector3(),_imL=new THREE.Matrix4();
function avanzarLOD(iso,hx,hy,hz){if(!detalleListo)return;if(cuadro-buscadoL>=240){buscadoL=cuadro;buscarLOD(S)}if(iso)_cd.position.set(hx,hy+20,hz);else _cd.position.copy(C.position);_cd.updateMatrixWorld();const f=iso?1.6:sesgoD();
 for(let i=lodsD.length;i--;){const l=lodsD[i],u=l.userData,m=u.m;/* al abollarse o pintarse cambia la malla: esa vuelve a ir completa */
  if(m.geometry!==u.g||!m.parent){m.layers.mask=1;m.remove(l);lodsD.splice(i,1);vistasD.delete(m);continue}
  if(!m.visible||m._cuad&&m._cuad.lejos&&!m._suelto)continue;l.updateWorldMatrix(false,false);l.matrixWorld.multiplyMatrices(m.matrixWorld,l.matrix);/* cuenta la distancia al borde de la caja: una fachada larga se aligera en cuanto de verdad está lejos */const dc=_cd.position.distanceTo(_esL.setFromMatrixPosition(l.matrixWorld)),db=u.g.boundingBox.distanceToPoint(_esL.copy(_cd.position).applyMatrix4(_imL.copy(m.matrixWorld).invert()))*_esL.setFromMatrixScale(m.matrixWorld).x,r=dc-db,d=dc,d1=r+120*f,d2=r+380*f;
  if(l.levels.length<3&&d>(l.levels.length<2?d1:d2)){const n=l.levels.length,q=copiaDe(u.g,n,metaLOD(u.T,n));if(q){const x=new THREE.Mesh(q,m.material);x.userData.copia=true;x._de=m;x.castShadow=m.castShadow;x.receiveShadow=m.receiveShadow;x.position.copy(l.position).negate();if(m.customDepthMaterial)x.customDepthMaterial=m.customDepthMaterial;l.addLevel(x,n<2?d1:d2)}else if(q===false){m.layers.mask=1;m.remove(l);lodsD.splice(i,1);continue}}
  if(l.levels[1])l.levels[1].distance=d1;if(l.levels[2])l.levels[2].distance=d2;l.update(_cd);m.layers.mask=l.levels[0].object.visible?1:0;for(let j=1;j<l.levels.length;j++)l.levels[j].object.material=m.material}}
/* --- Cuerpos --- 0 = completo, 1 = medio, 2 = silueta. Las distancias llevan margen para que no parpadeen. */
function nivelCuerpo(m,d,iso){const u=m.userData;if(!u.malla)return 0;const f=iso?2:sesgoD(),a=u.nivel||0,n=d>(a>1?370:400)*f?2:d>(a>0?155:175)*f?1:0;if(!u.geoC||u.malla.geometry!==u.geoL&&u.malla.geometry!==u.geoC)u.geoC=u.malla.geometry;
 if(n!=a||n&&u.malla.geometry===u.geoC){const q=n?copiaDe(u.geoC,n,n>1?900:5000,false,1e9):u.geoC;if(q===null)return a;u.geoL=q||u.geoC;u.malla.geometry=q||u.geoC;u.nivel=n}return n}
/* De lejos la pose se calcula cada 2 o 4 cuadros; la posición, siempre */
const tocaPose=(o,n)=>!n||!o.posado||(cuadro+((o.fase||0)*40|0))%(n>1?4:2)==0;
/* --- Sombras --- Se dibujan con la copia media: la silueta es la misma y cuesta la tercera parte */
{const sm=R.shadowMap,dib=sm.render;sm.render=function(l,e,cam){/* una luz apagada no gasta sombra */l=l.filter(q=>q.intensity>.004||!q.shadow.map);const v=[],k0=corteP.k;corteP.k=0;if(sm.enabled&&(sm.autoUpdate||sm.needsUpdate)&&l.length){for(const q of lodsD){const m=q.userData.m;if(m.castShadow&&m.visible&&m.layers.mask){const g=copiaDe(q.userData.g,1,metaLOD(q.userData.T,1));if(g){v.push(m,m.geometry);m.geometry=g}}}
  for(const j of manojos)if(j.niveles[1]&&j.m.castShadow&&j.m.count){v.push(j.m,j.m.geometry);j.m.geometry=j.niveles[1].geometry}
  for(const m of cuerposD)if(!m.parent)cuerposD.delete(m);else if(m.visible){const u=m.userData;if(u.malla&&!u.nivel){const g=copiaDe(u.malla.geometry,1,5000,false,1e9);if(g){v.push(u.malla,u.malla.geometry);u.malla.geometry=g}}}}
 /* lo que pasa del cuadro de sombra no se manda */const lj=290*sesgoM>=330,sb=[];if(lj&&v.length)for(const j of manojos){const q=j.niveles[2];if(q&&q.castShadow){q.castShadow=false;sb.push(q)}}
 dib.call(this,l,e,cam);for(const q of sb)q.castShadow=true;corteP.k=k0;for(let i=0;i<v.length;i+=2)v[i].geometry=v[i+1]}}
const cuerposD=new Set();
/* Una copia por cuadro (o varias si salen baratas), la más pesada primero: así no hay tirones. En el menú o en pausa nadie
   nota un cuadro más largo, y ahí se adelanta casi todo el pueblo. */
function avanzarDetalle(){if(!filaD.length)return;if(filaSucia){filaSucia=false;filaD.sort((x,y)=>x[4]-y[4])}const a=performance.now(),l=pausa||!enPartida?14:3;while(filaD.length&&performance.now()-a<l){const [g,i,meta,tope]=filaD.pop(),c_=copiasD.get(g);if(c_&&c_.l[i]===undefined){const r=simplificar(g,meta,tope);c_.l[i]=r&&trisDe(r)<trisDe(g)*.8?r:false}}}
