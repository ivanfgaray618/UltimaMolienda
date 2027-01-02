/* Ahorros que no se ven: matrices que solo se recalculan si algo se movió, objetos que no llegan a un píxel y la pausa quieta. */
/* --- Matrices --- three recompone la de todo objeto en cada cuadro. Aquí se compara primero: si ni la posición, ni el giro, ni
   la escala, ni el padre cambiaron, se deja la que había (y con ella la de mundo de todos sus hijos). */
{const O=THREE.Object3D.prototype,rehacer=O.updateMatrix,poner=O.add,quitar=O.remove;
 O.updateMatrix=function(){const a=this.position,q=this.quaternion,e=this.scale;let m=this._quieta;if(m){if(m[0]===a.x&&m[1]===a.y&&m[2]===a.z&&m[3]===q._x&&m[4]===q._y&&m[5]===q._z&&m[6]===q._w&&m[7]===e.x&&m[8]===e.y&&m[9]===e.z&&this._padre===this.parent)return}else m=this._quieta=new Float64Array(10);
  m[0]=a.x;m[1]=a.y;m[2]=a.z;m[3]=q._x;m[4]=q._y;m[5]=q._z;m[6]=q._w;m[7]=e.x;m[8]=e.y;m[9]=e.z;this._padre=this.parent;rehacer.call(this)};
 /* lo que cambia de sitio en el árbol se recalcula siempre */
 O.add=function(...l){for(const o of l)if(o)o._quieta=null;return poner.apply(this,l)};O.remove=function(...l){for(const o of l)if(o)o._quieta=null;return quitar.apply(this,l)}}
/* --- Tamaño en pantalla --- Lo que ocuparía menos de un par de píxeles no se manda a la tarjeta; entre la bruma, un poco antes.
   Solo vale mientras se dibuja la escena del juego: las sombras, los talleres y el creador no recortan nada. */
const corteP={x:0,y:0,z:0,k:0,n0:1,n1:2};
function medirCorte(cam,alto,factor=1){corteP.k=0;if(!cam||!cam.isPerspectiveCamera)return;const e=cam.matrixWorld.elements;corteP.x=e[12];corteP.y=e[13];corteP.z=e[14];corteP.n0=S.fog.near;corteP.n1=Math.max(1,S.fog.far-S.fog.near);corteP.k=({baja:2.2,media:1.5,alta:1}[AJ.vegetacion]||1)*factor*2*Math.tan(cam.fov*Math.PI/360)/Math.max(200,alto)}
{const F=THREE.Frustum.prototype,esf=new THREE.Sphere();F.intersectsObject=function(o){if(o._esfera)return this.intersectsSphere(o._esfera);const g=o.geometry,de=o._de||o,lj=corteP.k&&de._cuad&&de._cuad.lejos;if(lj&&!de._suelto)return false;if(g.boundingSphere===null)g.computeBoundingSphere();esf.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);
  if(corteP.k){const c_=esf.center,d=Math.hypot(c_.x-corteP.x,c_.y-corteP.y,c_.z-corteP.z);if(esf.radius<corteP.k*(lj?3.5:1)*d*(1+2.5*Math.max(0,Math.min(1,(d-corteP.n0)/corteP.n1))))return false}
  return this.intersectsSphere(esf)}}
/* --- Pausa --- Con el menú encima no hay nada que mover: se dibujan unos cuadros para dejar la imagen puesta y se para todo. Cambiar
   un ajuste o el tamaño de la ventana la vuelve a dibujar. */
let cuadrosP=0,tamP='';const despertarPausa=()=>{cuadrosP=0};
function pausaQuieta(){if(!pausa){cuadrosP=0;return false}const q=c.clientWidth+'x'+c.clientHeight;if(q!=tamP){tamP=q;cuadrosP=0}return ++cuadrosP>12}
addEventListener('visibilitychange',despertarPausa);
/* --- Cuadrantes --- Un edificio son cinco o seis mallas; a 260 metros no hace falta mandarlas una por una. Lo inmóvil que comparte
   material se junta por cuadrantes de 300 m, con una copia sin detalles menores de un píxel. El cuadrante entero se cambia por el
   original al acercarse. Se arman de a poco, solo los que están lejos y a la vista. */
const LADO_Q=1500,LEJOS_Q=1320,cuadrantes=new Map(),filaQ=[];let cuadrantesListos=false;
function repartirCuadrantes(){cuadrantesListos=true;const usos=new Map(),l=[],e=new THREE.Sphere();
 for(const o of new Set(objetosTerreno.map(q=>q[0]))){if(o.parent!==S||o.userData.movil||anillos.includes(o))continue;o.updateMatrixWorld(true);o.traverse(m=>{if(!m.isMesh||m.isInstancedMesh||m.isSkinnedMesh||m.userData.copia||Array.isArray(m.material)||!m.geometry.attributes.position||!m.geometry.attributes.normal||!m.frustumCulled)return;usos.set(m.material,(usos.get(m.material)||0)+1);l.push(m)})}
 for(const m of l){const g=m.geometry;if(!g.boundingSphere)g.computeBoundingSphere();e.copy(g.boundingSphere).applyMatrix4(m.matrixWorld);if(e.radius>900)continue;const k_=Math.floor((e.center.x-MX0)/LADO_Q)+','+Math.floor((e.center.z-MZ0)/LADO_Q);let q=cuadrantes.get(k_);if(!q)cuadrantes.set(k_,q={x0:1e9,x1:-1e9,z0:1e9,z1:-1e9,junta:[],lejos:false,hecho:null,d:0});
  m._cuad=q;/* lo que tiene material propio (avisos, vidrios) no se junta, pero de lejos se le exige más tamaño */const mt=m.material;if(mt.transparent||mt.isShaderMaterial||mt.map||usos.get(mt)<4){m._suelto=true;continue}
  q.junta.push(m);q.x0=Math.min(q.x0,e.center.x-e.radius);q.x1=Math.max(q.x1,e.center.x+e.radius);q.z0=Math.min(q.z0,e.center.z-e.radius);q.z1=Math.max(q.z1,e.center.z+e.radius)}
 for(const [k_,q] of cuadrantes)if(q.junta.length<4)cuadrantes.delete(k_)}
/* Un edificio a más de 280 metros no tiene nada que recalcular: su árbol de objetos se salta entero */
const dormibles=[];function dormirLejos(x,z){if(!dormibles.length){const b=new THREE.Box3(),e=new THREE.Sphere();for(const o of new Set(objetosTerreno.map(q=>q[0])))if(o.parent===S&&!o.userData.movil&&!anillos.includes(o)&&o.children.length){b.setFromObject(o).getBoundingSphere(e);if(e.radius>0&&e.radius<900)dormibles.push([o,e.center.x,e.center.z,e.radius])}}
 for(const [o,a,b,r] of dormibles)o._dormido=Math.hypot(a-x,b-z)-r>1400}
S.updateMatrixWorld=function(forzar){if(this.matrixAutoUpdate)this.updateMatrix();if(this.matrixWorldNeedsUpdate||forzar){this.matrixWorld.copy(this.matrix);this.matrixWorldNeedsUpdate=false;forzar=true}const l=this.children;for(let i=0;i<l.length;i++){const o=l[i];/* ni lo dormido ni los cuerpos y vehículos que no se ven */if(forzar||!o._dormido&&(o.visible||o===heroe||!(o.userData.ext||o.userData.ruedas)))o.updateMatrixWorld(forzar)}};
const seVeQ=m=>{for(let o=m;o&&o!==S;o=o.parent)if(!o.visible)return false;return!!m.parent};
/* qué había al armarlo: si algo se movió, se escondió o cambió de pinta, se vuelve a armar */
const firmaQ=m=>seVeQ(m)?m.material.id*31+m.geometry.id+m.matrixWorld.elements[12]+m.matrixWorld.elements[14]*3+m.matrixWorld.elements[13]*7+m.matrixWorld.elements[0]:0;
const ligeras=new WeakMap();function ligera(g){let r=ligeras.get(g);if(r)return r;const T=trisDe(g);let b=g;if(T>=PESADA){b=copiaDe(g,2,metaLOD(T,2));if(b===null)return null;b=b||g}const n=trisDe(b)>40?simplificar(b,Math.max(30,T*.03),1.6):null;r=n&&trisDe(n)<trisDe(b)*.85&&trisDe(n)>3?n:b;ligeras.set(g,r);return r}
function*armarCuadrante(q){const grupos=new Map(),firmas=[];for(const m of q.junta){const f=firmaQ(m);firmas.push(f);if(!f)continue;let g=ligera(m.geometry);while(g===null){yield 1;g=ligera(m.geometry)}const k_=m.material.id+Object.keys(g.attributes).sort().map(a=>{const t_=g.attributes[a];return a+t_.itemSize+t_.array.constructor.name+t_.normalized}).join();let l=grupos.get(k_);if(!l)grupos.set(k_,l=[]);l.push([m,g]);yield 0}
 const r=[];for(const l of grupos.values()){let nv=0,ni=0;for(const [,g] of l){nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count}const geo=new THREE.BufferGeometry(),A={},I=nv>65535?new Uint32Array(ni):new Uint16Array(ni),v=new THREE.Vector3(),nm=new THREE.Matrix3();for(const a in l[0][1].attributes){const t_=l[0][1].attributes[a];A[a]=new THREE.BufferAttribute(new t_.array.constructor(nv*t_.itemSize),t_.itemSize,t_.normalized);geo.setAttribute(a,A[a])}
  let v0=0,i0=0;for(const [m,g] of l){const M_=m.matrixWorld,vuelta=M_.determinant()<0,P=g.attributes.position,N=g.attributes.normal,n=P.count,ent=N.array instanceof Float32Array?1:N.array.BYTES_PER_ELEMENT==1?127:32767;nm.getNormalMatrix(M_);for(const a in A)if(a!='position'&&a!='normal')A[a].array.set(g.attributes[a].array.subarray(0,n*A[a].itemSize),v0*A[a].itemSize);
   for(let i=0;i<n;i++){v.fromBufferAttribute(P,i).applyMatrix4(M_);A.position.setXYZ(v0+i,v.x,v.y,v.z);v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();A.normal.setXYZ(v0+i,v.x*ent,v.y*ent,v.z*ent)}
   const c_=g.index?g.index.count:n;for(let i=0;i<c_;i++){const o=vuelta?i-i%3+2-i%3:i;I[i0+i]=v0+(g.index?g.index.array[o]:o)}v0+=n;i0+=c_;yield 0}
  geo.setIndex(new THREE.BufferAttribute(I,1));geo.computeBoundingSphere();const x=new THREE.Mesh(geo,l[0][0].material);x.receiveShadow=l[0][0].receiveShadow;x.userData.copia=x.userData.sinLOD=true;x.visible=false;r.push(x)}
 q.hecho={mallas:r,firmas};for(const x of r)S.add(x)}
const deshacerQ=q=>{if(q.hecho)for(const x of q.hecho.mallas){S.remove(x);x.geometry.dispose()}q.hecho=null;q.lejos=false};
let obraQ=null,turnoQ=0;
function verCuadrantes(x,z,fov,corre=true){if(!detalleListo)return;if(!cuadrantesListos)repartirCuadrantes();if(cuadro%20==0)dormirLejos(x,z);const f=Math.min(6,Math.max(1,50/Math.max(6,fov)));let mejor=null;
 for(const q of cuadrantes.values()){q.d=Math.hypot(Math.max(q.x0-x,0,x-q.x1),Math.max(q.z0-z,0,z-q.z1))/f;const l=!!q.hecho&&q.d>(q.lejos?LEJOS_Q-90:LEJOS_Q);if(l!=q.lejos){q.lejos=l;for(const m of q.hecho.mallas)m.visible=l}if(!q.hecho&&q.d*f>LEJOS_Q&&(!mejor||q.d<mejor.d))mejor=q}
 if(cuadro%45==0){const l=[...cuadrantes.values()],q=l[turnoQ++%l.length];if(q&&q.hecho&&q.lejos&&q.junta.some((m,i)=>Math.abs(firmaQ(m)-q.hecho.firmas[i])>.01))deshacerQ(q)}
 if(!corre)return;if(!obraQ&&mejor)obraQ=armarCuadrante(mejor);if(obraQ){const a=performance.now();while(performance.now()-a<1.6){const q=obraQ.next();if(q.done){obraQ=null;break}if(q.value)break}}}
/* Las losas de terreno lejanas también van juntas, de a nueve */
const losas9=[];function juntarLosas(){const g=new Map();for(const B of bloquesT){const k_=(B.bx/3|0)+','+(B.bz/3|0);g.has(k_)?g.get(k_).push(B):g.set(k_,[B])}
 for(const l of g.values()){const u=l.map(B=>B.m[2].geometry),n=u[0].attributes.position.count,ni=u[0].index.count,geo=new THREE.BufferGeometry(),I=new Uint32Array(ni*l.length);for(const a of['position','normal','color']){const A=new Float32Array(n*3*l.length);u.forEach((q,i)=>A.set(q.attributes[a].array,i*n*3));geo.setAttribute(a,new THREE.BufferAttribute(A,3))}l.forEach((_,i)=>{for(let j=0;j<ni;j++)I[i*ni+j]=u[0].index.array[j]+i*n});geo.setIndex(new THREE.BufferAttribute(I,1));geo.computeBoundingSphere();const m=new THREE.Mesh(geo,matSuelo);m.receiveShadow=true;m.visible=false;S.add(m);sinReflejo(m);losas9.push({l,m})}}
function verLosas(){if(!detalleListo)return;if(!losas9.length)juntarLosas();for(const q of losas9){const j=q.l.every(B=>B.m[2].visible);q.m.visible=j;if(j)for(const B of q.l)B.m[2].visible=false}}
