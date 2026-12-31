const R=new THREE.WebGLRenderer({canvas:c,antialias:true,powerPreference:'high-performance'}),S=new THREE.Scene(),C=new THREE.PerspectiveCamera(55,1,1,4000);
/* Cámara isométrica verdadera: ortográfica, 45° de giro y 35,26° de inclinación. */
const CIso=new THREE.OrthographicCamera(-100,100,60,-60,1,1500);
let vista=AJ.vista;
const enIso=()=>(vista=='iso'||vista=='cenital')&&modo!=2&&modo!=1&&!plano,camara=()=>enIso()?CIso:C;
let escalaPixel=Math.min(devicePixelRatio,1.75);R.setPixelRatio(escalaPixel);R.info.autoReset=false;S.background=null;S.fog=new THREE.Fog('#d9906e',650,2100);
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const cubo=cuboBase;
function caj(col,w,h,d,x,y,z,padre){const men=Math.min(w,h,d),bis=men>1.2?Math.min(.9,men*.12):0,m=new THREE.Mesh(bis?geoBisel(w,h,d,bis):cubo,M(col));if(!bis)m.scale.set(w,h,d);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;(padre||S).add(m);if(!padre&&(x||z))apoyarEnTerreno(m,x,z,y);return m}
const terrenoGeo=new THREE.PlaneGeometry(W,W,RESOLUCION_TERRENO,RESOLUCION_TERRENO);
terrenoGeo.rotateX(-Math.PI/2);terrenoGeo.setAttribute('color',new THREE.BufferAttribute(new Float32Array(terrenoGeo.attributes.position.count*3).fill(1),3));
const terrenoMalla=new THREE.Mesh(terrenoGeo,superficie('#ffffff',{tipo:'hierba',esc:.032,fue:1.1,man:.75,mundo:true,oculta:false,suelo:true,brillo:6},{vertexColors:true}));terrenoMalla.position.set(W/2,0,W/2);terrenoMalla.receiveShadow=true;S.add(terrenoMalla);
let profundidadesCauceMalla;
/* La cancha y sus alrededores no llevan losa encima: ahí el suelo no se hunde */
function enLoteEstadio(x,z){if(typeof ESTADIO=='undefined')return false;const c_=Math.cos(ESTADIO.r),s=Math.sin(ESTADIO.r),u=x-ESTADIO.x,w=z-ESTADIO.z,a=u*c_-w*s,b=u*s+w*c_;return a>-490&&a<270&&Math.abs(b)<322&&!enOtraCalle(x,z,-1,22)}
function actualizarMallaTerreno(){
 const v=terrenoGeo.attributes.position;
 if(!profundidadesCauceMalla){profundidadesCauceMalla=new Float32Array(v.count);for(let i=0;i<v.count;i++){const x=W/2+v.getX(i),z=W/2+v.getZ(i);let d=profundidadCauce(x,z);/* la malla es gruesa: junto al río se hunde toda para no asomar sobre el talud, y la ribera tapa el borde */if(!enOtraCalle(x,z,-1,14))for(let a=0;a<8;a++)d=Math.max(d,profundidadCauce(x+Math.cos(a*.785)*15,z+Math.sin(a*.785)*15));profundidadesCauceMalla[i]=d}}
 /* Bajo las calles el suelo se hunde un poco para que nunca asome entre dos vértices. */
 const cerca2=(x,z)=>{for(const a of[-16,0,16])for(const b of[-16,0,16])if(dentro(x+a,z+b)&&grid[idx(x+a,z+b)]==2&&!enLoteEstadio(x+a,z+b))return 1;return 0};
 const hs=new Float32Array(v.count);
 for(let i=0;i<v.count;i++){const x=W/2+v.getX(i),z=W/2+v.getZ(i);hs[i]=alturaTerreno(x,z);v.setY(i,hs[i]-profundidadesCauceMalla[i]-.15-cerca2(x,z)*1.1)}
 v.needsUpdate=true;terrenoGeo.computeVertexNormals();
 /* Color por altura y curvatura: valles húmedos y oscuros, lomas secas; las hondonadas se ensombrecen. */
 const L=RESOLUCION_TERRENO+1,k_=terrenoGeo.attributes.color,bajo=new THREE.Color('#34482a'),medio=new THREE.Color('#4c6034'),seco=new THREE.Color('#736a40'),barro=new THREE.Color('#4a3d2b'),q=new THREE.Color();
 for(let i=0;i<v.count;i++){const x=i%L,z=(i/L)|0,h=hs[i],prom=x&&z&&x<L-1&&z<L-1?(hs[i-1]+hs[i+1]+hs[i-L]+hs[i+L])/4:h;
  q.copy(bajo).lerp(medio,Math.max(0,Math.min(1,(h+260)/260))).lerp(seco,Math.max(0,Math.min(1,(h-60)/420)));
  if(profundidadesCauceMalla[i]>0)q.lerp(barro,.8);const s_=Math.max(.6,Math.min(1.3,1+(h-prom)*.16));k_.setXYZ(i,q.r*s_,q.g*s_,q.b*s_)}
 k_.needsUpdate=true
}
/* calles y agua reales */
const superficies={},ANCHO_ANDEN=7,ALTURA_CALLE=.12,ALTURA_ANDEN=.82,ALTURA_AGUA=-4.3;
const cauceCune=MAPA.agua[0],RADIO_AGUA_CUNE=26,RADIO_CAUCE=17,ANCHO_TALUD=13,PROFUNDIDAD_CAUCE=14;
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
 const secciones=seccionesRuta(rutaDensa(cauceCune[1],12)),altura=(s,lateral)=>{const [x,z]=puntoSeccion(s,lateral,0);return .05-profundidadCauce(x,z)},talud=(s,l)=>altura(s,l)+(Math.abs(l)<RADIO_CAUCE+ANCHO_TALUD-.1?1.1:-.6);
 agregarCinta('#70695b',secciones,RADIO_CAUCE,-RADIO_CAUCE,(s,l)=>altura(s,l)+.3);
 for(const lado of[-1,1])for(const [a,b] of[[30,40],[40,52],[52,64]])for(const tr of tramosLibres(secciones,lado*(a+b)/2,-1))agregarCinta('#574a34',tr,lado>0?b:-a,lado>0?a:-b,(s,l)=>Math.abs(l)>60?-1.2:.3);
 /* El talud va en tres franjas que siguen la curva del corte, un poco por encima de la malla del terreno. */
 for(let i=0;i<3;i++){const a=RADIO_CAUCE+ANCHO_TALUD*(i+1)/3,b=RADIO_CAUCE+ANCHO_TALUD*i/3;agregarCinta('#574a34',secciones,a,b,talud);agregarCinta('#574a34',secciones,-b,-a,talud)}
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
 const secciones=seccionesRuta(rutaDensa(cauceCune[1],12)),puente=[2787,2026],materiales=['#77756c','#928b7b','#635f57','#a49a84'].map(color=>superficie(color,{tipo:'piedra',esc:.12,fue:1}));
 let centro=secciones[0],distancia=Infinity;
 for(const s of secciones){const d=Math.hypot(s.x-puente[0],s.z-puente[1]);if(d<distancia){centro=s;distancia=d}}
 const geo=esculpir(geoEsf(9),(x,y,z)=>{const r=1+Math.sin(x*3.1+y*2.3)*.13+Math.cos(z*4.1-y*1.7)*.1;return[x*r,y*r,z*r]});
 for(let i=0;i<secciones.length;i++){
  const s=secciones[i];if(Math.abs(s.distancia-centro.distancia)>132)continue;
  const lateral=(i%2?1:-1)*(RADIO_AGUA_CUNE-3+Math.sin(i*2.17)*3),[x,z]=puntoSeccion(s,lateral,0),tam=.8+(i*7%9)*.16;
  const roca=new THREE.Mesh(geo,materiales[i%materiales.length]);roca.position.set(x,0,z);roca.scale.set(tam*1.25,tam*.9,tam);roca.rotation.set(i*.37,i*1.71,i*.23);S.add(roca);apoyarEnTerreno(roca,x,z,ALTURA_AGUA-.35);
  if(i%3===0){const lado=lateral>0?-1:1,offset=lado*(RADIO_AGUA_CUNE-1+tam),[rx,rz]=puntoSeccion(s,offset,0),pequena=new THREE.Mesh(geo,materiales[(i+1)%materiales.length]),escala=tam*.58;pequena.position.set(rx,0,rz);pequena.scale.set(escala,escala*.8,escala);pequena.rotation.set(i*.61,i*.83,i*.42);S.add(pequena);apoyarEnTerreno(pequena,rx,rz,ALTURA_AGUA-.4)}
 }
}
/* ¿Cae el punto dentro de otra calle? Sirve para cortar andenes y líneas en las esquinas. */
const cajasCalle=MAPA.calles.map(([a,q])=>[Math.min(...q.map(v=>v[0]))-a,Math.max(...q.map(v=>v[0]))+a,Math.min(...q.map(v=>v[1]))-a,Math.max(...q.map(v=>v[1]))+a]);
function enOtraCalle(x,z,propia,margen=0){for(let j=0;j<MAPA.calles.length;j++){if(j==propia)continue;const c_=cajasCalle[j];if(x<c_[0]||x>c_[1]||z<c_[2]||z>c_[3])continue;const [a,q]=MAPA.calles[j],r=a/2+margen;
  for(let i=1;i<q.length;i++){const [ax,az]=q[i-1],dx=q[i][0]-ax,dz=q[i][1]-az,f=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1)));if(Math.hypot(x-ax-dx*f,z-az-dz*f)<r)return true}}return false}
function tramosLibres(secciones,lateral,propia){const r=[];let a=[];for(const s of secciones){const [x,z]=puntoSeccion(s,lateral,0);if(enOtraCalle(x,z,propia,1)){if(a.length>1)r.push(a);a=[]}else a.push(s)}if(a.length>1)r.push(a);return r}
/* Las cuatro cuadras del parque son peatonales: adoquín a nivel, sin andén ni línea. */
const PEATONALES=new Set(MAPA.calles.map(([,q],i)=>q.every(([x,y])=>{const [a,b]=local(x,y);return a>-100&&a<372&&b>95&&b<485})||i==1?i:-1).filter(i=>i>=0));
function tramos(lineas,agua=false){
 let indice=0;
 for(const [ancho,q] of lineas){
  const indiceTramo=indice++;
  const puntos=rutaDensa(q,agua&&indiceTramo===0?12:!agua&&indiceTramo===52?6:agua?30:10);if(puntos.length<2)continue;const secciones=seccionesRuta(puntos),secciones_=secciones,mitad=ancho/2;
  if(agua){const mitadAgua=indiceTramo===0?RADIO_AGUA_CUNE:mitad;agregarCinta(indiceTramo===0?'#748575':'#3d8fae',secciones,mitadAgua,-mitadAgua,indiceTramo===0?ALTURA_AGUA:ALTURA_CALLE)}
  else{
   if(indiceTramo===52)agregarPuenteCune(secciones,ancho);
   else{
    const pea=!agua&&PEATONALES.has(indiceTramo);agregarCinta(pea?'#8f5c4b':ancho<20?'#a58f70':'#555653',secciones,pea?mitad+11:mitad,pea?-mitad-11:-mitad,ALTURA_CALLE+(pea?.08:0));
    if(ancho>=24&&!pea)for(const lado of[-1,1])for(const secciones of tramosLibres(secciones_,lado*(mitad+ANCHO_ANDEN/2),indiceTramo)){
     const borde=lado*mitad;for(let i=1;i<secciones.length;i++)for(let f=0;f<1;f+=.2)for(let q_=.6;q_<ANCHO_ANDEN;q_+=1.2){const [a,b]=puntoSeccion(secciones[i-1],lado*(mitad+q_),0),[a2,b2]=puntoSeccion(secciones[i],lado*(mitad+q_),0);pisarVereda(a+(a2-a)*f,b+(b2-b)*f,1)}
     agregarCaraBordillo(secciones,borde);agregarCaraVertical('#877f71',secciones,lado*(mitad+ANCHO_ANDEN),-1.6,ALTURA_ANDEN);
     if(lado>0){agregarCinta('#b7b2a7',secciones,mitad+1,mitad,ALTURA_ANDEN);agregarCinta('#b7b2a7',secciones,mitad+ANCHO_ANDEN,mitad+1,ALTURA_ANDEN)}
     else{agregarCinta('#b7b2a7',secciones,-mitad,-mitad-1,ALTURA_ANDEN);agregarCinta('#b7b2a7',secciones,-mitad-1,-mitad-ANCHO_ANDEN,ALTURA_ANDEN)}
    }
   }
   if(ancho>=30&&indiceTramo!==52&&!PEATONALES.has(indiceTramo))for(let i=1;i+1<secciones.length;i+=3)if(!enOtraCalle(secciones[i].x,secciones[i].z,indiceTramo,4))agregarCinta('#c9a43a',[secciones[i],secciones[i+1]],.45,-.45,ALTURA_CALLE+.07);
   for(let i=1;i<q.length;i++){const [ax,az]=q[i-1],[bx,bz]=q[i],l=Math.hypot(bx-ax,bz-az);if(l<.001)continue;
    for(let s=0;s<=l;s+=10)marcar(ax+(bx-ax)*s/l,az+(bz-az)*s/l,ancho/2,2)}
  }
 }
}
tramos(MAPA.agua,true);tramos(MAPA.calles);agregarMargenesCune();agregarMurosCune();
const opcionesSuperficie={'#8f5c4b':{tipo:'ladrillo',esc:.05,fue:1,man:.6,charcos:true,brillo:18},'#555653':{tipo:'asfalto',esc:.024,fue:.8,man:.5,charcos:true,brillo:26,env:.5},'#a58f70':{tipo:'asfalto',esc:.02,fue:1.4,man:.6,charcos:true},'#b7b2a7':{tipo:'ladrillo',esc:.045,fue:1,man:.5,brillo:20,charcos:true},'#70695b':{tipo:'piedra',esc:.05,fue:1.2,man:.6,causticas:true},'#574a34':{tipo:'piedra',esc:.05,fue:1.2,man:.6,causticas:true},'#c9a43a':{tipo:'asfalto',esc:.05,fue:.6,man:.9}};
/* Agua: lecho refractado que se absorbe con la profundidad, cáusticas, reflejo planar, anillos de lluvia, espuma y sol o luna. */
const uRio={tiempo:UNI.tiempo,rel:{value:relieve('hoja')},lecho:{value:relieve('piedra')},nube:{value:relieve('nube')},sol:{value:SOL},colSol:UNI.colorSol,cieloAgua:{value:new THREE.Color('#6a5a78')},lluvia:UNI.lluvia,reflejo:UNI.reflejo,matRef:UNI.matReflejo,conRef:UNI.conReflejo,noche:UNI.noche};
const matRio=new THREE.ShaderMaterial({uniforms:uRio,side:THREE.DoubleSide,
vertexShader:'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
fragmentShader:`uniform sampler2D rel,lecho,nube,reflejo;uniform mat4 matRef;uniform float tiempo,lluvia,conRef,noche;uniform vec3 sol,colSol,cieloAgua;varying vec3 w;
`+GLSL_RUIDO+`void main(){vec4 a=texture2D(rel,w.xz*.012+vec2(tiempo*.05,tiempo*.03)),b=texture2D(rel,w.zx*.023-vec2(tiempo*.07,-tiempo*.04));vec2 r=(a.xy+b.xy-1.)*.24;
if(lluvia>.02)r+=gotas_(w.xz*.42,tiempo)*lluvia*.3;
vec3 n=normalize(vec3(r.x,1.,r.y)),v=isOrthographic?normalize(vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2])):normalize(cameraPosition-w);
/* lecho: el rayo se dobla al entrar y llega a las piedras del fondo */
vec3 t=refract(-v,n,.75);float h=1.6+1.6*texture2D(nube,w.xz*.009).a;vec2 f=w.xz+t.xz/max(-t.y,.2)*h;vec4 g=texture2D(lecho,f*.045);float luz=.35+max(dot(normalize(vec3(g.x*2.-1.,1.,g.y*2.-1.)),sol),0.)*.6;
vec3 c=mix(vec3(.2,.17,.11),vec3(.42,.38,.28),g.a)*luz*(cieloAgua*.9+colSol*.45);c+=caustica_(nube,f*2.2,tiempo)*(colSol*.5+cieloAgua*.12)*(1.-lluvia*.7);
c=mix(vec3(.05,.12,.1)*(cieloAgua+colSol*.3),c,exp(-h*vec3(.42,.26,.3)/max(-t.y,.3)));
float F=.03+.85*pow(1.-max(dot(n,v),0.),3.5);vec3 ref=cieloAgua;if(conRef>.5){vec4 q=matRef*vec4(w,1.);vec2 p=q.xy/q.w+r*.09;ref=mix(cieloAgua,texture2D(reflejo,p).rgb,.85*step(abs(p.x-.5),.5)*step(abs(p.y-.5),.5));}
c=mix(c,ref,clamp(F+.1,0.,1.));float e=pow(max(dot(reflect(-sol,n),v),0.),90.);c+=colSol*e*.9;
float esp=smoothstep(.7,.92,a.a*.55+b.a*.55)*smoothstep(.45,.7,texture2D(nube,w.xz*.021+tiempo*.03).a);c=mix(c,(cieloAgua+colSol*.4)*.8,esp*.5);gl_FragColor=vec4(c,min(1.,.66+F*.5+esp*.3));}`});
matRio.transparent=true;matRio.side=THREE.DoubleSide;
const mallasSuelo=[];
function construirSuperficies(){
 for(const color in superficies){
  const datos=superficies[color],posiciones=new Float32Array(datos.vertices.length);
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(posiciones,3));geo.setIndex(datos.indices);
  const op=opcionesSuperficie[color]||{tipo:'piedra',esc:.03},agua_=color=='#3d8fae'||color=='#748575';
  const mat=agua_?matRio:superficie(color,{mundo:true,oculta:false,...op},{side:THREE.DoubleSide});
  const m=new THREE.Mesh(geo,mat);m.receiveShadow=!agua_;S.add(m);mallasSuelo.push(m);
  const actualizar=()=>{const v=geo.attributes.position;for(let i=0;i<datos.vertices.length;i+=3){v.setXYZ(i/3,datos.vertices[i],alturaTerreno(datos.vertices[i],datos.vertices[i+1])+datos.vertices[i+2],datos.vertices[i+1])}
   v.needsUpdate=true;geo.computeVertexNormals()};
  actualizar();alActualizarTerreno(actualizar)
 }
}
construirSuperficies();
agregarRocasCune();
actualizarMallaTerreno();
