/* Modelador procedural: junta muchas piezas (biseladas, torneadas, deformadas) en una sola malla
   con color por vértice. Más detalle con menos llamadas de dibujo. */
const _mm=new THREE.Matrix4(),_mn=new THREE.Matrix3(),_mv=new THREE.Vector3(),_mq=new THREE.Quaternion(),_me=new THREE.Euler(),_mp=new THREE.Vector3(),_ms=new THREE.Vector3();
const oscurecer=(c,f)=>'#'+new THREE.Color(c).multiplyScalar(f).getHexString(),mezclar=(a,b,f)=>'#'+new THREE.Color(a).lerp(new THREE.Color(b),f).getHexString();
const suave01=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const geosPieza={};
function geoCache(clave,crear){return geosPieza[clave]||(geosPieza[clave]=crear())}
/* Caja con aristas biseladas: la luz se quiebra en los bordes en vez de cortarse en seco. */
function geoBisel(w,h,d,b){return geoCache('b'+[w,h,d,b],()=>{
 const g=new THREE.BoxGeometry(w,h,d,3,3,3),q=g.attributes.position,n=g.attributes.normal,m=[w/2,h/2,d/2];b=Math.min(b,m[0]*.95,m[1]*.95,m[2]*.95);
 for(let i=0;i<q.count;i++){const v=[q.getX(i),q.getY(i),q.getZ(i)],ci=v.map((x,j)=>Math.sign(x)*(m[j]-b));
  const dif=v.map((x,j)=>Math.abs(x)>m[j]-1e-4?Math.sign(x)*b:0),l=Math.hypot(...dif)||1;
  q.setXYZ(i,...ci.map((x,j)=>x+dif[j]/l*b));n.setXYZ(i,...dif.map(x=>x/l))}
 return g})}
const geoCil=(a,b,h,s=12)=>geoCache('c'+[a,b,h,s],()=>new THREE.CylinderGeometry(a,b,h,s));
const geoEsf=(s=14)=>geoCache('e'+s,()=>new THREE.SphereGeometry(1,s,Math.ceil(s*.75)));
const geoToro=(r,t_,s=20,a=Math.PI*2)=>geoCache('t'+[r,t_,s,a],()=>new THREE.TorusGeometry(r,t_,8,s,a));
/* Torneado: lista de [radio, altura], de abajo hacia arriba. */
const geoTorno=(perfil,s=14)=>geoCache('l'+perfil+'|'+s,()=>new THREE.LatheGeometry(perfil.map(([r,y])=>new THREE.Vector2(r,y)),s));
class Molde{
 constructor(){this.q=[];this.def=null}
 /* o: {x,y,z, sx,sy,sz, rx,ry,rz, luz, m, ru, w} — luz>0 vuelve la pieza emisiva; m metal, ru rugosidad, w máscara de pared */
 pon(geo,color,o={}){this.q.push([geo,color,this.def?{...this.def,...o}:o]);return this}
 caja(color,w,h,d,x=0,y=0,z=0,o={}){return this.pon(geoBisel(w,h,d,o.b===undefined?Math.min(w,h,d)*.18:o.b),color,{x,y,z,...o})}
 bloque(color,w,h,d,x=0,y=0,z=0,o={}){return this.pon(cuboBase,color,{x,y,z,sx:w,sy:h,sz:d,...o})}
 cil(color,a,b,h,x=0,y=0,z=0,o={}){return this.pon(geoCil(a,b,h,o.s||12),color,{x,y,z,...o})}
 esf(color,rx_,ry_,rz_,x=0,y=0,z=0,o={}){return this.pon(geoEsf(o.s||12),color,{x,y,z,sx:rx_,sy:ry_,sz:rz_,...o})}
 torno(color,perfil,x=0,y=0,z=0,o={}){return this.pon(geoTorno(perfil,o.s||14),color,{x,y,z,...o})}
 toro(color,r,t_,x=0,y=0,z=0,o={}){return this.pon(geoToro(r,t_,o.s||20,o.arco||Math.PI*2),color,{x,y,z,...o})}
 /* Tubo recto entre dos puntos: chasis, barandas, cables */
 barra(color,r,a,b,o={}){const v=_mv.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=v.length(),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());
  return this.pon(geoCil(1,1,1,o.s||8),color,{x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,z:(a[2]+b[2])/2,sx:r,sy:l,sz:r,q,...o})}
 geo(){let nv=0,ni=0;for(const [g] of this.q){nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count}
  const P=new Float32Array(nv*3),Q=new Float32Array(nv*3),K=new Float32Array(nv*3),conMat=this.q.some(q=>q[2].m!==undefined||q[2].ru||q[2].w),X=conMat&&new Float32Array(nv*3),I=new Uint32Array(ni),col=new THREE.Color();let v0=0,i0=0;
  for(const [g,color,o] of this.q){const a=g.attributes.position,b=g.attributes.normal;
   _mm.compose(_mp.set(o.x||0,o.y||0,o.z||0),o.q||_mq.setFromEuler(_me.set(o.rx||0,o.ry||0,o.rz||0)),_ms.set(o.sx||1,o.sy||o.sx||1,o.sz||o.sx||1));_mn.getNormalMatrix(_mm);
   col.set(color);const l=o.luz||0,c3=l?[1+col.r*l+.002,1+col.g*l,1+col.b*l]:[col.r,col.g,col.b];
   for(let i=0;i<a.count;i++){const j=(v0+i)*3;_mv.fromBufferAttribute(a,i).applyMatrix4(_mm);P[j]=_mv.x;P[j+1]=_mv.y;P[j+2]=_mv.z;
    _mv.fromBufferAttribute(b,i).applyMatrix3(_mn).normalize();Q[j]=_mv.x;Q[j+1]=_mv.y;Q[j+2]=_mv.z;K.set(c3,j);if(X){X[j]=o.m||0;X[j+1]=o.ru||0;X[j+2]=o.w||0}}
   {const n=g.index?g.index.count:a.count,vuelta=_mm.determinant()<0;for(let i=0;i<n;i++){const h=vuelta?i-i%3+2-i%3:i;I[i0+i]=v0+(g.index?g.index.getX(h):h)}}
   v0+=a.count;i0+=g.index?g.index.count:a.count}
  const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.BufferAttribute(P,3));r.setAttribute('normal',new THREE.BufferAttribute(Q,3));r.setAttribute('color',new THREE.BufferAttribute(K,3));if(X)r.setAttribute('aMat',new THREE.BufferAttribute(X,3));r.setIndex(new THREE.BufferAttribute(I,1));return r}
 /* Junta geometrías que ya traen color y acabado propios */
 geoCopia(){const r=this.geo(),K=r.attributes.color,X=new Float32Array(K.count*3);let v=0;for(const [g] of this.q){K.array.set(g.attributes.color.array,v*3);if(g.attributes.aMat)X.set(g.attributes.aMat.array,v*3);v+=g.attributes.position.count}r.setAttribute('aMat',new THREE.BufferAttribute(X,3));return r}
 malla(mat){const m=new THREE.Mesh(this.geo(),mat);m.castShadow=m.receiveShadow=true;return m}
}
const cuboBase=new THREE.BoxGeometry(1,1,1);
/* Deforma una geometría vértice a vértice y recalcula normales suaves. */
function esculpir(geo,f){const g=geo.clone(),q=g.attributes.position;for(let i=0;i<q.count;i++){const r=f(q.getX(i),q.getY(i),q.getZ(i));q.setXYZ(i,...r)}g.computeVertexNormals();return g}
/* Junta en pocas mallas lo que nunca se mueve (iglesia, alcaldía, terminal, plaza): de cientos de dibujos a unos pocos. */
const matsTipo={};
function materialFijo(m){const t_=m.tipoFijo;return matsTipo[t_]||(matsTipo[t_]=superficie('#ffffff',{...m.opFijo},{vertexColors:true}))}
function fusionarEstaticos(grupo,ignora=[]){grupo.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(grupo.matrixWorld).invert(),g={},fuera=[];
 const ver=o=>{if(ignora.includes(o))return;if(o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&o.visible&&o.material.tipoFijo&&(o===grupo||!o.children.length)){(g[o.material.tipoFijo]=g[o.material.tipoFijo]||[]).push(o);fuera.push(o)}for(const h of o.children)ver(h)};for(const h of [...grupo.children])ver(h);
 for(const t_ in g){let nv=0,ni=0;for(const o of g[t_]){nv+=o.geometry.attributes.position.count;ni+=o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count}
  const P=new Float32Array(nv*3),N=new Float32Array(nv*3),K=new Float32Array(nv*3),I=new Uint32Array(ni);let v0=0,i0=0;
  for(const o of g[t_]){const a=o.geometry.attributes.position,b=o.geometry.attributes.normal,q=o.geometry.index,c_=o.material.color,n=q?q.count:a.count;_mm.multiplyMatrices(inv,o.matrixWorld);_mn.getNormalMatrix(_mm);const vuelta=_mm.determinant()<0;
   for(let i=0;i<a.count;i++){const j=(v0+i)*3;_mv.fromBufferAttribute(a,i).applyMatrix4(_mm).toArray(P,j);_mv.fromBufferAttribute(b,i).applyMatrix3(_mn).normalize().toArray(N,j);K[j]=c_.r;K[j+1]=c_.g;K[j+2]=c_.b}
   for(let i=0;i<n;i++){const k_=vuelta?i-i%3+2-i%3:i;I[i0+i]=v0+(q?q.getX(k_):k_)}v0+=a.count;i0+=n}
  const r=new THREE.BufferGeometry();for(const [k_,v] of [['position',P],['normal',N],['color',K]])r.setAttribute(k_,new THREE.BufferAttribute(v,3));r.setIndex(new THREE.BufferAttribute(I,1));const m=new THREE.Mesh(r,materialFijo(g[t_][0].material));m.castShadow=m.receiveShadow=true;grupo.add(m)}
 for(const o of fuera)o.parent.remove(o)}
/* Manojo: instancias que solo suben a la GPU las que están cerca del jugador. */
const manojos=[],LADO_CUBETA=160;
function manojo(geo,mat,lista,{sombra=true,alcance=1,fijo=0}={}){
 const m=new THREE.InstancedMesh(geo,mat,Math.max(1,lista.length)),cub=new Map(),mz=new Float32Array(lista.length*16);
 m.frustumCulled=false;m.castShadow=sombra;m.receiveShadow=true;m.count=0;if(mat.sombraAlfa)m.customDepthMaterial=mat.sombraAlfa;S.add(m);
 lista.forEach((o,i)=>{const l=Math.floor(o.x/LADO_CUBETA)+','+Math.floor(o.z/LADO_CUBETA);cub.has(l)?cub.get(l).push(i):cub.set(l,[i])});
 const calcular=()=>lista.forEach((o,i)=>{_mm.compose(_mp.set(o.x,(o.base?alturaTerreno(...o.base):alturaTerreno(o.x,o.z))+(o.y||0),o.z),_mq.setFromEuler(_me.set(o.rx||0,o.r||0,o.rz||0)),_ms.set(o.s||1,o.sy||o.s||1,o.s||1));_mm.toArray(mz,i*16)});
 const mj={m,/* esconde una pieza rota para siempre */quitar(i){mz.fill(0,i*16,i*16+16);manojos.sucio=true},restaurar(){calcular();manojos.sucio=true},filtrar(cx,cz,R_){R_=fijo?Math.min(fijo,R_):R_*alcance;let n=0;const a=m.instanceMatrix.array;
  for(let i=Math.floor((cx-R_)/LADO_CUBETA);i<=Math.floor((cx+R_)/LADO_CUBETA);i++)for(let j=Math.floor((cz-R_)/LADO_CUBETA);j<=Math.floor((cz+R_)/LADO_CUBETA);j++)for(const q of cub.get(i+','+j)||[]){for(let h=0;h<16;h++)a[n*16+h]=mz[q*16+h];n++}
  m.count=n;m.instanceMatrix.needsUpdate=true}};
 calcular();alActualizarTerreno(()=>{calcular();manojos.sucio=true});manojos.push(mj);return mj
}
let mjx=1e9,mjz=1e9,mjr=0;
function actualizarManojos(cx,cz,R_){if(!manojos.sucio&&R_==mjr&&Math.hypot(cx-mjx,cz-mjz)<40)return;manojos.sucio=false;mjx=cx;mjz=cz;mjr=R_;for(const j of manojos)j.filtrar(cx,cz,R_);sembrarPasto(cx,cz,Math.min(R_,300))}
