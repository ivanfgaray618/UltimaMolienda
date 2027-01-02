/* Modelador procedural: junta muchas piezas (biseladas, torneadas, deformadas) en una sola malla
   con color por vértice. Más detalle con menos llamadas de dibujo. */
const _mm=new THREE.Matrix4(),_mn=new THREE.Matrix3(),_mv=new THREE.Vector3(),_mq=new THREE.Quaternion(),_me=new THREE.Euler(),_mp=new THREE.Vector3(),_ms=new THREE.Vector3();
const oscurecer=(c,f)=>'#'+new THREE.Color(c).multiplyScalar(f).getHexString(),mezclar=(a,b,f)=>'#'+new THREE.Color(a).lerp(new THREE.Color(b),f).getHexString();
const suave01=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const geosPieza={};
function geoCache(clave,crear){return geosPieza[clave]||(geosPieza[clave]=crear())}
/* Caja con aristas biseladas: la luz se quiebra en los bordes en vez de cortarse en seco. */
function geoBisel(w,h,d,b){return geoCache('b'+[w,h,d,b],()=>{
 const g=new THREE.BoxGeometry(w,h,d,3,3,3),q=g.attributes.position,n=g.attributes.normal,m=[w/2,h/2,d/2];b=Math.min(b,m[0]*.95,m[1]*.95,m[2]*.95);b=Math.max(b,.004);/* sin bisel no habría normal */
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
    _mv.fromBufferAttribute(b,i).applyMatrix3(_mn).normalize();Q[j]=_mv.x;Q[j+1]=_mv.y;Q[j+2]=_mv.z;if(o.propio){const k_=g.attributes.color.array;K[j]=k_[i*3];K[j+1]=k_[i*3+1];K[j+2]=k_[i*3+2]}else K.set(c3,j);if(X){X[j]=o.m||0;X[j+1]=o.ru||0;X[j+2]=o.w||0}}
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
/* Manojo: instancias agrupadas por cuadras. Solo suben a la GPU las cuadras que se están viendo (ver actualizarManojos). */
let sesgoM=1;const manojos=[],LADO_CUBETA=160,N_CUBX=Math.ceil(MW/LADO_CUBETA)+1,N_CUBZ=Math.ceil(MD/LADO_CUBETA)+1,distCub=new Float32Array(N_CUBX*N_CUBZ),cubetaDe=(x,z)=>Math.max(0,Math.min(N_CUBX-1,Math.floor((x-MX0)/LADO_CUBETA)))*N_CUBZ+Math.max(0,Math.min(N_CUBZ-1,Math.floor((z-MZ0)/LADO_CUBETA)));
function manojo(geo,mat,lista,{sombra=true,alcance=1,fijo=0}={}){
 const m=new THREE.InstancedMesh(geo,mat,Math.max(1,lista.length)),cub=new Map(),mz=new Float32Array(lista.length*16);
 m.frustumCulled=false;m.castShadow=sombra;m.receiveShadow=true;m.count=0;if(mat.sombraAlfa)m.customDepthMaterial=mat.sombraAlfa;S.add(m);
 lista.forEach((o,i)=>{const l=cubetaDe(o.x,o.z);cub.has(l)?cub.get(l).push(i):cub.set(l,[i])});const grupos=[...cub];
 const calcular=()=>lista.forEach((o,i)=>{_mm.compose(_mp.set(o.x,(o.base?alturaTerreno(...o.base):alturaTerreno(o.x,o.z))+(o.y||0),o.z),_mq.setFromEuler(_me.set(o.rx||0,o.r||0,o.rz||0)),_ms.set(o.sx||o.s||1,o.sy||o.s||1,o.sz||o.s||1));_mm.toArray(mz,i*16)});
 /* tres niveles de detalle por distancia de la cuadra al jugador; cada uno es un InstancedMesh con el mismo material */
 const T_=trisDe(geo),niveles=[m];if(T_>=400&&!fijo)for(const [i,f] of[[1,.12],[2,.04]]){const g=copiaDe(geo,i,Math.max(i<2?220:70,T_*f),true);if(!g)break;const x=new THREE.InstancedMesh(g,mat,Math.max(1,lista.length));x.frustumCulled=false;x.castShadow=sombra;x.receiveShadow=true;x.count=0;x.visible=false;if(mat.sombraAlfa)x.customDepthMaterial=mat.sombraAlfa;S.add(x);niveles.push(x)}
 if(!geo.boundingSphere)geo.computeBoundingSphere();const radioM=(geo.boundingSphere.radius+geo.boundingSphere.center.length())*lista.reduce((s,o)=>Math.max(s,o.s||1,o.sx||0,o.sy||0,o.sz||0),0)*(mat.viento||1)+4;for(const x of niveles){x._esfera=new THREE.Sphere();x.frustumCulled=true}
 let huella=-1;const mj={m,niveles,total:lista.length,/* esconde una pieza rota para siempre */quitar(i){mz.fill(0,i*16,i*16+16);manojos.sucio=true},restaurar(){calcular();manojos.sucio=true},
  /* distCub trae la distancia de cada cuadra al jugador, o infinito si no se ve */
  filtrar(R_,todo){R_=fijo?Math.min(fijo,R_):R_*alcance;let n=0,s=0;const l=niveles.map(()=>[]);for(const g of grupos){const d=distCub[g[0]];if(d<=R_){const v=Math.min(niveles.length-1,d>290*sesgoM?2:d>60*sesgoM?1:0);l[v].push(g[1]);n+=g[1].length;s=(s*31+g[0]*3+v+1)%1e9}}
   if(s!=huella||todo){huella=s;niveles.forEach((m,v)=>{const a=m.instanceMatrix.array;let k=0;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,z0=1e9,z1=-1e9;for(const q of l[v])for(const i of q){const o=i*16;for(let h=0;h<16;h++)a[k+h]=mz[o+h];k+=16;if(!mz[o+15])continue;const x=mz[o+12],y=mz[o+13],z_=mz[o+14];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z_<z0)z0=z_;if(z_>z1)z1=z_}/* esfera que encierra a las que quedaron: con ella se descarta el grupo entero si no cae en la vista o en el cuadro de sombra */if(k){m._esfera.center.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);m._esfera.radius=x1<x0?-1:Math.hypot(x1-x0,y1-y0,z1-z0)/2+radioM}m.count=k/16;m.instanceMatrix.updateRange.count=k;if(k)m.instanceMatrix.needsUpdate=true;m.visible=k>0})}
   if(n)mj.vista=performance.now()},vista:0};
 calcular();alActualizarTerreno(()=>{calcular();manojos.sucio=true});manojos.push(mj);return mj
}
/* En primera y tercera persona solo cuenta lo que queda de frente (con un margen, para que nada aparezca en el borde al girar),
   lo que está pegado al jugador y lo que tira su sombra hacia la vista. En isométrica se ve todo alrededor. */
let mjx=1e9,mjz=1e9,mjr=0,mjCono=null;const MARGEN_V=.3,RADIO_CUB=LADO_CUBETA*.71+34,_dv=new THREE.Vector3();
function conoVista(cam){if(!cam.isPerspectiveCamera)return null;cam.getWorldDirection(_dv);const l=Math.hypot(_dv.x,_dv.z),alto=cam.fov*Math.PI/360,ancho=Math.atan(Math.tan(alto)*cam.aspect);return{x:cam.position.x,z:cam.position.z,a:Math.atan2(_dv.x,_dv.z),m:Math.asin(Math.min(1,Math.abs(_dv.y)))+alto>1.05?Math.PI:Math.min(Math.PI,ancho/Math.max(.3,l))}}
function enCono(q,x,z,R_){const dx=x-q.x,dz=z-q.z,d=Math.hypot(dx,dz);if(d<R_)return true;let g=Math.abs(Math.atan2(dx,dz)-q.a);if(g>Math.PI)g=6.28319-g;return g<=q.m+MARGEN_V+Math.asin(R_/d)}
function actualizarManojos(cx,cz,R_,cam){const q=cam?conoVista(cam):null,sg=cam?sesgoD():1.6;if(Math.abs(sg-sesgoM)>.3){sesgoM=sg;manojos.sucio=true}const lejos=R_!=mjr||Math.hypot(cx-mjx,cz-mjz)>=40;let gira=!q!=!mjCono;if(q&&mjCono&&!gira){let g=Math.abs(q.a-mjCono.a)%6.28319;if(g>Math.PI)g=6.28319-g;gira=g+Math.max(0,q.m-mjCono.m)>MARGEN_V*.55||q.m<mjCono.m-.35||Math.hypot(q.x-mjCono.x,q.z-mjCono.z)>40}
 if(!manojos.sucio&&!lejos&&!gira)return;const todo=manojos.sucio;manojos.sucio=false;mjx=cx;mjz=cz;mjr=R_;mjCono=q;
 const sl=Math.hypot(SOL.x,SOL.z)||1,largo=AJ.sombras=='no'?0:Math.min(190,46*sl/Math.max(.2,SOL.y)),sx=-SOL.x/sl*largo,sz=-SOL.z/sl*largo;
 for(let i=0;i<N_CUBX;i++)for(let j=0;j<N_CUBZ;j++){const x=MX0+(i+.5)*LADO_CUBETA,z=MZ0+(j+.5)*LADO_CUBETA,d=Math.max(0,Math.hypot(x-cx,z-cz)-LADO_CUBETA*.71);distCub[i*N_CUBZ+j]=d>R_?Infinity:!q||enCono(q,x,z,RADIO_CUB)||d<230&&largo&&(enCono(q,x+sx,z+sz,RADIO_CUB)||enCono(q,x+sx/2,z+sz/2,RADIO_CUB))?d:Infinity}
 for(const j of manojos)j.filtrar(R_,todo);if(lejos||todo||gira)sembrarPasto(cx,cz,Math.min(R_,300),q)}
/* Memoria de video: la geometría que lleva un buen rato lejos y sin verse se descarga; three la vuelve a subir sola al verla.
   Se revisan pocas por cuadro para que no se note. */
const estaticas=[];let turnoE=0;
function vigilarMemoria(cam,todo){if(!estaticas.length)S.traverse(m=>{if(m.isMesh&&!m.isSkinnedMesh&&!m.isInstancedMesh&&m.frustumCulled&&m.matrixAutoUpdate!==undefined&&m.geometry.attributes.position&&m.geometry.attributes.position.count>1500){const ant=m.onBeforeRender;m.vista=0;m.onBeforeRender=function(...a){m.vista=performance.now();m.cargada=true;ant.apply(m,a)};estaticas.push(m)}});
 const ya=performance.now();for(let n=todo?estaticas.length:6;n--;){const m=estaticas[turnoE++%estaticas.length];if(!m.cargada||ya-m.vista<25e3||!m.geometry.boundingSphere)continue;_dv.copy(m.geometry.boundingSphere.center).applyMatrix4(m.matrixWorld);if(_dv.distanceTo(cam.position)-m.geometry.boundingSphere.radius>420){m.geometry.dispose();m.cargada=false}}
 const j=manojos[turnoE%manojos.length];if(j&&j.vista&&ya-j.vista>25e3){for(const q of j.niveles)q.geometry.dispose();j.vista=0}}
