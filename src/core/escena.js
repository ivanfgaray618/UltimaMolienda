const R=new THREE.WebGLRenderer({canvas:c,antialias:true}),S=new THREE.Scene(),C=new THREE.PerspectiveCamera(55,1,1,4000);
R.setPixelRatio(Math.min(devicePixelRatio,2));S.background=new THREE.Color('#8cc8f0');S.fog=new THREE.Fog('#d9906e',650,2100);
S.add(new THREE.HemisphereLight('#c9a0d0','#5a3f30',.62));const sol=new THREE.DirectionalLight('#ff9a4a',1.05);S.add(sol,sol.target);
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);sol.shadow.bias=-.0005;sol.shadow.normalBias=.6;
Object.assign(sol.shadow.camera,{left:-260,right:260,top:260,bottom:-260,near:1,far:900});
const mats={},M=col=>mats[col]||(mats[col]=new THREE.MeshLambertMaterial({color:col}));
const cubo=new THREE.BoxGeometry(1,1,1);
function caj(col,w,h,d,x,y,z,padre){const m=new THREE.Mesh(cubo,M(col));m.scale.set(w,h,d);m.position.set(x,y,z);(padre||S).add(m);if(!padre&&(x||z))apoyarEnTerreno(m,x,z,y);return m}
const terrenoGeo=new THREE.PlaneGeometry(W,W,RESOLUCION_TERRENO,RESOLUCION_TERRENO);
terrenoGeo.rotateX(-Math.PI/2);
const terrenoMalla=new THREE.Mesh(terrenoGeo,M('#4f7a3a'));terrenoMalla.position.set(W/2,0,W/2);terrenoMalla.receiveShadow=true;S.add(terrenoMalla);
let profundidadesCauceMalla;
function actualizarMallaTerreno(){
 const v=terrenoGeo.attributes.position;
 if(!profundidadesCauceMalla){profundidadesCauceMalla=new Float32Array(v.count);for(let i=0;i<v.count;i++)profundidadesCauceMalla[i]=profundidadCauce(W/2+v.getX(i),W/2+v.getZ(i))}
 for(let i=0;i<v.count;i++)v.setY(i,alturaTerreno(W/2+v.getX(i),W/2+v.getZ(i))-profundidadesCauceMalla[i]-.15);
 v.needsUpdate=true;terrenoGeo.computeVertexNormals()
}
/* calles y agua reales */
const superficies={},ANCHO_ANDEN=7,ALTURA_CALLE=.12,ALTURA_ANDEN=.82,ALTURA_AGUA=-4.3;
const cauceCune=MAPA.agua[0],RADIO_AGUA_CUNE=9,RADIO_CAUCE=13,ANCHO_TALUD=9,PROFUNDIDAD_CAUCE=6.5;
function profundidadCauce(x,z){
 let distancia2=Infinity;const puntos=cauceCune[1],radio=RADIO_CAUCE+ANCHO_TALUD;
 for(let i=1;i<puntos.length;i++){const [ax,az]=puntos[i-1],[bx,bz]=puntos[i],minX=Math.min(ax,bx)-radio,maxX=Math.max(ax,bx)+radio,minZ=Math.min(az,bz)-radio,maxZ=Math.max(az,bz)+radio;if(x<minX||x>maxX||z<minZ||z>maxZ)continue;
  const dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz))),px=ax+dx*t,pz=az+dz*t,ex=x-px,ez=z-pz;distancia2=Math.min(distancia2,ex*ex+ez*ez)}
 const distancia=Math.sqrt(distancia2);
 if(distancia<=RADIO_CAUCE)return PROFUNDIDAD_CAUCE;
 if(distancia>=RADIO_CAUCE+ANCHO_TALUD)return 0;
 const t=(distancia-RADIO_CAUCE)/ANCHO_TALUD,suave=t*t*(3-2*t);
 return PROFUNDIDAD_CAUCE*(1-suave)
}
function agregarCuadricula(color,puntos){
 const d=superficies[color]||(superficies[color]={vertices:[],indices:[]}),i=d.vertices.length/3;
 for(const [x,z,y] of puntos)d.vertices.push(x,z,y);
 d.indices.push(i,i+1,i+2,i,i+2,i+3)
}
function rutaDensa(q,paso=30){
 const puntos=[q[0]];
 for(let i=1;i<q.length;i++){const [ax,az]=q[i-1],[bx,bz]=q[i],l=Math.hypot(bx-ax,bz-az);if(l<.001)continue;
  const n=Math.max(1,Math.ceil(l/paso));for(let j=1;j<=n;j++)puntos.push([ax+(bx-ax)*j/n,az+(bz-az)*j/n])}
 return puntos
}
function seccionesRuta(puntos){
 const distancias=[0];
 for(let i=1;i<puntos.length;i++)distancias.push(distancias[i-1]+Math.hypot(puntos[i][0]-puntos[i-1][0],puntos[i][1]-puntos[i-1][1]));
 const total=distancias[distancias.length-1]||1;
 return puntos.map(([x,z],i)=>{
  const antes=puntos[Math.max(0,i-1)],[despuesX,despuesZ]=puntos[Math.min(puntos.length-1,i+1)];
  let dx=despuesX-antes[0],dz=despuesZ-antes[1],l=Math.hypot(dx,dz);  if(l<.001)return{x,z,nx:1,nz:0,t:distancias[i]/total,distancia:distancias[i]};
  dx/=l;dz/=l;let nx=-dz,nz=dx;
  if(i>0&&i<puntos.length-1){
   const [px,pz]=puntos[i-1],[nx_,nz_]=puntos[i+1],la=Math.hypot(x-px,z-pz),lb=Math.hypot(nx_-x,nz_-z);
   const n1x=-(z-pz)/la,n1z=(x-px)/la,n2x=-(nz_-z)/lb,n2z=(nx_-x)/lb,mx=n1x+n2x,mz=n1z+n2z,ml=Math.hypot(mx,mz);
   if(ml>.001){nx=mx/ml;nz=mz/ml;const escala=Math.min(2.5,1/Math.max(.35,Math.abs(nx*n2x+nz*n2z)));nx*=escala;nz*=escala}
  }
  return{x,z,nx,nz,t:distancias[i]/total,distancia:distancias[i]}
 })
}
function puntoSeccion(s,lateral,y){return[s.x+s.nx*lateral,s.z+s.nz*lateral,y]}
function agregarCinta(color,secciones,izquierda,derecha,y){
 const d=superficies[color]||(superficies[color]={vertices:[],indices:[]}),base=d.vertices.length/3;
 for(const s of secciones){const yi=typeof y==='function'?y(s,izquierda):y,yd=typeof y==='function'?y(s,derecha):y;d.vertices.push(...puntoSeccion(s,izquierda,yi),...puntoSeccion(s,derecha,yd))}
 for(let i=0;i<secciones.length-1;i++){const a=base+i*2,b=a+2;d.indices.push(a,b,b+1,a,b+1,a+1)}
}
function agregarCaraVertical(color,secciones,lateral,abajo,arriba){
 for(let i=1;i<secciones.length;i++){const a=secciones[i-1],b=secciones[i];
  const abajoA=typeof abajo==='function'?abajo(a):abajo,abajoB=typeof abajo==='function'?abajo(b):abajo,arribaA=typeof arriba==='function'?arriba(a):arriba,arribaB=typeof arriba==='function'?arriba(b):arriba;
  agregarCuadricula(color,[puntoSeccion(a,lateral,abajoA),puntoSeccion(b,lateral,abajoB),puntoSeccion(b,lateral,arribaB),puntoSeccion(a,lateral,arribaA)])}
}
function agregarCaraBordillo(secciones,lateral){agregarCaraVertical('#877f71',secciones,lateral,ALTURA_CALLE,ALTURA_ANDEN)}
function agregarBarandalesPuente(secciones,lateral,anden){
 const altoPoste=4,indices=[];
 for(let i=0;i<secciones.length;i+=2)indices.push(i);
 if(indices[indices.length-1]!==secciones.length-1)indices.push(secciones.length-1);
 for(const i of indices){const s=secciones[i],[x,z]=puntoSeccion(s,lateral,0);caj('#e2ad22',.55,altoPoste,.55,x,anden(s)+altoPoste/2+.15,z)}
 agregarCaraVertical('#f0bb2b',secciones,lateral,s=>anden(s)+1.35,s=>anden(s)+1.75);
 agregarCaraVertical('#f0bb2b',secciones,lateral,s=>anden(s)+3.1,s=>anden(s)+3.5)
}
function agregarPuenteCune(secciones,ancho){
 const mitad=ancho/2,arco=s=>.6*Math.sin(Math.PI*s.t)**2,calle=s=>ALTURA_CALLE+arco(s),anden=s=>ALTURA_ANDEN+arco(s),exterior=mitad+ANCHO_ANDEN;
 agregarCinta('#555653',secciones,mitad,-mitad,calle);
 for(const lado of[-1,1]){
  const borde=lado*mitad;
  agregarCaraVertical('#877f71',secciones,borde,calle,anden);
  if(lado>0){agregarCinta('#b7b2a7',secciones,mitad+1,mitad,anden);agregarCinta('#b7b2a7',secciones,mitad+ANCHO_ANDEN,mitad+1,anden)}
  else{agregarCinta('#b7b2a7',secciones,-mitad,-mitad-1,anden);agregarCinta('#b7b2a7',secciones,-mitad-1,-mitad-ANCHO_ANDEN,anden)}
  const bordeExterior=lado*exterior;
  agregarCaraVertical('#77746c',secciones,bordeExterior,s=>anden(s)-1.3,anden);
  agregarBarandalesPuente(secciones,lado*(exterior-.4),anden);
  const viga=lado*(mitad-2.3);
  agregarCaraVertical('#6f6b63',secciones,viga,s=>calle(s)-2.2,s=>calle(s)-.8)
 }
}
function agregarMargenesCune(){
 const secciones=seccionesRuta(rutaDensa(cauceCune[1],12)),altura=(s,lateral)=>{const [x,z]=puntoSeccion(s,lateral,0);return .05-profundidadCauce(x,z)};
 agregarCinta('#70695b',secciones,RADIO_CAUCE,RADIO_AGUA_CUNE,altura);
 agregarCinta('#70695b',secciones,-RADIO_AGUA_CUNE,-RADIO_CAUCE,altura);
 agregarCinta('#837b69',secciones,RADIO_CAUCE+ANCHO_TALUD,RADIO_CAUCE,altura);
 agregarCinta('#837b69',secciones,-RADIO_CAUCE,-RADIO_CAUCE-ANCHO_TALUD,altura)
}
function agregarMurosCune(){
 const secciones=seccionesRuta(rutaDensa(cauceCune[1],12)),puente=[2787,2026];
 let centro=secciones[0],distancia=Infinity;
 for(const s of secciones){const d=Math.hypot(s.x-puente[0],s.z-puente[1]);if(d<distancia){centro=s;distancia=d}}
 const tramo=secciones.filter(s=>Math.abs(s.distancia-centro.distancia)<=120);
 for(const lado of[-1,1]){
  const lateral=lado*(RADIO_CAUCE+ANCHO_TALUD);
  agregarCaraVertical('#85837c',tramo,lateral,-PROFUNDIDAD_CAUCE+.15,-.15);
  agregarCinta('#aaa79f',tramo,lateral+.55,lateral-.55,-.05)
 }
}
function agregarRocasCune(){
 const secciones=seccionesRuta(rutaDensa(cauceCune[1],12)),puente=[2787,2026],materiales=['#77756c','#928b7b','#635f57','#a49a84'].map(color=>new THREE.MeshLambertMaterial({color}));
 let centro=secciones[0],distancia=Infinity;
 for(const s of secciones){const d=Math.hypot(s.x-puente[0],s.z-puente[1]);if(d<distancia){centro=s;distancia=d}}
 const geo=new THREE.DodecahedronGeometry(1,0);
 for(let i=0;i<secciones.length;i++){
  const s=secciones[i];if(Math.abs(s.distancia-centro.distancia)>132)continue;
  const lateral=Math.sin(i*2.17)*RADIO_AGUA_CUNE*.78,[x,z]=puntoSeccion(s,lateral,0),tam=.8+(i*7%9)*.16;
  const roca=new THREE.Mesh(geo,materiales[i%materiales.length]);roca.position.set(x,0,z);roca.scale.set(tam*1.25,tam*.9,tam);roca.rotation.set(i*.37,i*1.71,i*.23);S.add(roca);apoyarEnTerreno(roca,x,z,ALTURA_AGUA-.35);
  if(i%3===0){const lado=lateral>0?-1:1,offset=lado*(2+tam),[rx,rz]=puntoSeccion(s,offset,0),pequena=new THREE.Mesh(geo,materiales[(i+1)%materiales.length]),escala=tam*.58;pequena.position.set(rx,0,rz);pequena.scale.set(escala,escala*.8,escala);pequena.rotation.set(i*.61,i*.83,i*.42);S.add(pequena);apoyarEnTerreno(pequena,rx,rz,ALTURA_AGUA-.4)}
 }
}
function tramos(lineas,agua=false){
 let indice=0;
 for(const [ancho,q] of lineas){
  const indiceTramo=indice++;
  const puntos=rutaDensa(q,agua&&indiceTramo===0?12:!agua&&indiceTramo===52?6:30);if(puntos.length<2)continue;const secciones=seccionesRuta(puntos),mitad=ancho/2;
  if(agua){const mitadAgua=indiceTramo===0?RADIO_AGUA_CUNE:mitad;agregarCinta(indiceTramo===0?'#748575':'#3d8fae',secciones,mitadAgua,-mitadAgua,indiceTramo===0?ALTURA_AGUA:ALTURA_CALLE)}
  else{
   if(indiceTramo===52)agregarPuenteCune(secciones,ancho);
   else{
    agregarCinta(ancho<20?'#a58f70':'#555653',secciones,mitad,-mitad,ALTURA_CALLE);
    if(ancho>=24)for(const lado of[-1,1]){
     const borde=lado*mitad;
     agregarCaraBordillo(secciones,borde);
     if(lado>0){agregarCinta('#b7b2a7',secciones,mitad+1,mitad,ALTURA_ANDEN);agregarCinta('#b7b2a7',secciones,mitad+ANCHO_ANDEN,mitad+1,ALTURA_ANDEN)}
     else{agregarCinta('#b7b2a7',secciones,-mitad,-mitad-1,ALTURA_ANDEN);agregarCinta('#b7b2a7',secciones,-mitad-1,-mitad-ANCHO_ANDEN,ALTURA_ANDEN)}
    }
   }
   for(let i=1;i<q.length;i++){const [ax,az]=q[i-1],[bx,bz]=q[i],l=Math.hypot(bx-ax,bz-az);if(l<.001)continue;
    for(let s=0;s<=l;s+=10)marcar(ax+(bx-ax)*s/l,az+(bz-az)*s/l,ancho/2,2)}
  }
 }
}
tramos(MAPA.agua,true);tramos(MAPA.calles);agregarMargenesCune();agregarMurosCune();
function construirSuperficies(){
 for(const color in superficies){
  const datos=superficies[color],posiciones=new Float32Array(datos.vertices.length);
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(posiciones,3));geo.setIndex(datos.indices);
  const mat=color=='#3d8fae'?M(color):color=='#748575'?new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide}):new THREE.MeshLambertMaterial({color,side:THREE.DoubleSide});
  const m=new THREE.Mesh(geo,mat);m.receiveShadow=color!=='#748575';if(color=='#877f71')mat.side=THREE.DoubleSide;S.add(m);
  const actualizar=()=>{const v=geo.attributes.position;for(let i=0;i<datos.vertices.length;i+=3){v.setXYZ(i/3,datos.vertices[i],alturaTerreno(datos.vertices[i],datos.vertices[i+1])+datos.vertices[i+2],datos.vertices[i+1])}
   v.needsUpdate=true;geo.computeVertexNormals()};
  actualizar();alActualizarTerreno(actualizar)
 }
}
construirSuperficies();
agregarRocasCune();
actualizarMallaTerreno();
const O=new THREE.Object3D();
function instancias(geo,mat,n){const m=new THREE.InstancedMesh(geo,mat,n);m.frustumCulled=false;S.add(m);return m}
const matricesTerreno=[];
function fijar(m,i,x,y,z,sx,sy,sz,rot,pitch=0,pendiente=null){const base=pendiente?(alturaTerreno(pendiente[0],pendiente[1])+alturaTerreno(pendiente[2],pendiente[3]))/2:alturaTerreno(x,z);O.position.set(x,y+base,z);O.scale.set(sx,sy,sz);O.rotation.set(pitch,rot,0);O.updateMatrix();m.setMatrixAt(i,O.matrix);matricesTerreno.push([m,i,x,y,z,sx,sy,sz,rot,pitch,pendiente])}
function actualizarInstanciasTerreno(){for(const [m,i,x,y,z,sx,sy,sz,rot,pitchBase,pendiente] of matricesTerreno){const pitch=pendiente?-Math.atan2(alturaTerreno(pendiente[2],pendiente[3])-alturaTerreno(pendiente[0],pendiente[1]),Math.hypot(pendiente[2]-pendiente[0],pendiente[3]-pendiente[1])):pitchBase,base=pendiente?(alturaTerreno(pendiente[0],pendiente[1])+alturaTerreno(pendiente[2],pendiente[3]))/2:alturaTerreno(x,z);O.position.set(x,y+base,z);O.scale.set(sx,sy,sz);O.rotation.set(pitch,rot,0);O.updateMatrix();m.setMatrixAt(i,O.matrix);m.instanceMatrix.needsUpdate=true}}
