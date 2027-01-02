const R=new THREE.WebGLRenderer({canvas:c,antialias:true,powerPreference:'high-performance'}),S=new THREE.Scene(),C=new THREE.PerspectiveCamera(55,1,1,10000);
/* Cámara isométrica verdadera: ortográfica, 45° de giro y 35,26° de inclinación. */
const CIso=new THREE.OrthographicCamera(-100,100,60,-60,1,1500);
let vista=AJ.vista,enVictoria=false;
const enIso=()=>!enVictoria&&(vista=='iso'||vista=='cenital')&&modo!=2&&modo!=1&&!plano,camara=()=>enIso()?CIso:C;
let escalaPixel=Math.min(devicePixelRatio,1.75);R.setPixelRatio(escalaPixel);R.info.autoReset=false;S.background=null;S.fog=new THREE.Fog('#d9906e',650,2100);
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const cubo=cuboBase;
function caj(col,w,h,d,x,y,z,padre){const men=Math.min(w,h,d),bis=men>1.2?Math.min(.9,men*.12):0,m=new THREE.Mesh(bis?geoBisel(w,h,d,bis):cubo,M(col));if(!bis)m.scale.set(w,h,d);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;(padre||S).add(m);if(!padre&&(x||z))apoyarEnTerreno(m,x,z,y);return m}
/* El suelo va en bloques de 1000 × 1000 con tres niveles de detalle; solo se dibujan los que caen en la vista. Una falda tapa las uniones. */
const matSuelo=superficie('#ffffff',{tipo:'hierba',esc:.032,fue:1.1,man:.75,mundo:true,oculta:false,suelo:true,brillo:6},{vertexColors:true}),BLOQUE=50,NIVELES_T=[[1,0],[2,1.2],[5,3.5]],bloquesT=[],terrenoVertices=TNX*TNZ;
const colorT=new Float32Array(TNX*TNZ*3),normalT=new Float32Array(TNX*TNZ*3),alturaT=new Float32Array(TNX*TNZ),indiceT=NIVELES_T.map(([s])=>{const n=BLOQUE/s,L=n+3,r=[];for(let j=0;j<n+2;j++)for(let i=0;i<n+2;i++){const a=j*L+i;r.push(a,a+L,a+1,a+1,a+L,a+L+1)}return new THREE.BufferAttribute(new Uint16Array(r),1)});
for(let bz=0;bz<(TNZ-1)/BLOQUE;bz++)for(let bx=0;bx<(TNX-1)/BLOQUE;bx++){const B={x:MX0+(bx+.5)*BLOQUE*PASO_T,z:MZ0+(bz+.5)*BLOQUE*PASO_T,m:[],bx,bz};
 NIVELES_T.forEach(([s],k)=>{const L=BLOQUE/s+3,q=new THREE.BufferGeometry();for(const a of['position','normal','color'])q.setAttribute(a,new THREE.BufferAttribute(new Float32Array(L*L*3),3));q.setIndex(indiceT[k]);const m=new THREE.Mesh(q,matSuelo);m.receiveShadow=true;m.visible=!k;S.add(m);B.m.push(m)});bloquesT.push(B)}
function verTerreno(x,z){for(const B of bloquesT){const d=Math.max(Math.abs(B.x-x),Math.abs(B.z-z))-500,k_=d<420?0:d<1500?1:2;B.m.forEach((m,i)=>m.visible=i==k_)}}
let profundidadesCauceMalla;
/* La cancha y sus alrededores no llevan losa encima: ahí el suelo no se hunde */
function enLoteEstadio(x,z){if(typeof ESTADIO=='undefined')return false;const c_=Math.cos(ESTADIO.r),s=Math.sin(ESTADIO.r),u=x-ESTADIO.x,w=z-ESTADIO.z,a=u*c_-w*s,b=u*s+w*c_;return a>-490&&a<270&&Math.abs(b)<322&&!enOtraCalle(x,z,-1,22)}
function actualizarMallaTerreno(){
 const nx=TNX,nz=TNZ,xz=i=>[MX0+i%nx*PASO_T,MZ0+(i/nx|0)*PASO_T];
 if(!profundidadesCauceMalla){profundidadesCauceMalla=new Float32Array(terrenoVertices);for(let i=0;i<terrenoVertices;i++){const [x,z]=xz(i);if(!juntoRio(x,z)&&!cercaD(x,z))continue;let d=profundidadCauce(x,z);/* la malla es gruesa: junto al río se hunde toda para no asomar sobre el talud, y la ribera tapa el borde */if(!enOtraCalle(x,z,-1,14))for(let a=0;a<8;a++)d=Math.max(d,profundidadCauce(x+Math.cos(a*.785)*15,z+Math.sin(a*.785)*15));profundidadesCauceMalla[i]=d}}
 /* Bajo las calles el suelo se hunde un poco para que nunca asome entre dos vértices. */
 const cerca2=(x,z)=>{for(const a of[-16,0,16])for(const b of[-16,0,16])if(dentro(x+a,z+b)&&grid[idx(x+a,z+b)]==2&&!enLoteEstadio(x+a,z+b))return 1;return 0},hs=alturasTerreno||new Float32Array(terrenoVertices);
 for(let i=0;i<terrenoVertices;i++){const [x,z]=xz(i);alturaT[i]=hs[i]-profundidadesCauceMalla[i]-.15-cerca2(x,z)*1.1-(typeof enPrado=='function'&&enPrado(x,z)?1:0)}
 /* Color por altura, pendiente y curvatura: valles húmedos, lomas secas, tierra a la vista donde es muy empinado; las hondonadas se ensombrecen. */
 const bajo=new THREE.Color('#34482a'),medio=new THREE.Color('#4c6034'),seco=new THREE.Color('#6c6a3c'),barro=new THREE.Color('#4a3d2b'),tierra=new THREE.Color('#7a5a3a'),q=new THREE.Color(),cl=(v,a,b)=>Math.max(0,Math.min(1,(v-a)/(b-a)));
 for(let i=0;i<terrenoVertices;i++){const x=i%nx,z=i/nx|0,o=x?i-1:i,e=x<nx-1?i+1:i,n=z?i-nx:i,s=z<nz-1?i+nx:i,h=hs[i],a=(alturaT[o]-alturaT[e])/((e-o)*PASO_T||1),b=(alturaT[n]-alturaT[s])/((s-n)/nx*PASO_T||1),l=Math.hypot(a,1,b);normalT.set([a/l,1/l,b/l],i*3);
  const prom=(hs[o]+hs[e]+hs[n]+hs[s])/4,mancha=Math.sin(x*.21+z*.13)*Math.sin(x*.07-z*.17)*.5+.5;q.copy(bajo).lerp(medio,cl(h,-240,0)*.7+mancha*.3).lerp(seco,cl(h,60,620)*.7).lerp(tierra,cl(Math.hypot(a,b),.62,1.15)*.75);
  if(profundidadesCauceMalla[i]>0)q.lerp(barro,.8);const s_=Math.max(.6,Math.min(1.3,1+(h-prom)*.16));colorT.set([q.r*s_,q.g*s_,q.b*s_],i*3)}
 for(const B of bloquesT)NIVELES_T.forEach(([s,baja],k)=>{const L=BLOQUE/s+3,g=B.m[k].geometry,P=g.attributes.position.array,N_=g.attributes.normal.array,K=g.attributes.color.array;for(let j=0;j<L;j++)for(let i=0;i<L;i++){const I=Math.max(0,Math.min(L-3,i-1)),J_=Math.max(0,Math.min(L-3,j-1)),falda=I!=i-1||J_!=j-1,X=B.bx*BLOQUE+I*s,Z=B.bz*BLOQUE+J_*s,f=(Z*nx+X)*3,o=(j*L+i)*3;P[o]=MX0+X*PASO_T;P[o+1]=alturaT[f/3]-baja-(falda?16+s*5:0);P[o+2]=MZ0+Z*PASO_T;for(let c_=0;c_<3;c_++){N_[o+c_]=normalT[f+c_];K[o+c_]=colorT[f+c_]}}
  for(const a in g.attributes)g.attributes[a].needsUpdate=true;g.computeBoundingSphere()})
}
/* calles y agua reales */
const superficies={},ANCHO_ANDEN=7,ALTURA_CALLE=.12,ALTURA_ANDEN=.82,ALTURA_AGUA=-4.3;
const cauceCune=MAPA.agua[0],RADIO_AGUA_CUNE=26,RADIO_CAUCE=17,ANCHO_TALUD=13,PROFUNDIDAD_CAUCE=14;
/* Cada río con su cauce: [mitad del lecho, ancho del talud, hondura, mitad del agua]. El primero es la quebrada Cune; los demás, el río Dulce. */
const CAUCES=MAPA.agua.map((_,i)=>i?[40,24,22,54]:[RADIO_CAUCE,ANCHO_TALUD,PROFUNDIDAD_CAUCE,RADIO_AGUA_CUNE]),rejaRio=new Map(),LR=100,llaveR=(x,z)=>Math.floor(x/LR)*4096+Math.floor(z/LR);
MAPA.agua.forEach(([,q],n)=>{const R_=CAUCES[n][0]+CAUCES[n][1]+16;for(let i=1;i<q.length;i++){const [ax,az]=q[i-1],[bx,bz]=q[i];if(Math.max(ax,bx)<MX0-500||Math.min(ax,bx)>MX1+500||Math.max(az,bz)<MZ0-500||Math.min(az,bz)>MZ1+500)continue;const l=Math.ceil(Math.hypot(bx-ax,bz-az)/50),v=new Set();for(let k_=0;k_<=l;k_++)for(const a of[-1,0,1])for(const b of[-1,0,1])v.add(llaveR(ax+(bx-ax)*k_/l+a*R_,az+(bz-az)*k_/l+b*R_));for(const c_ of v)rejaRio.has(c_)?rejaRio.get(c_).push([ax,az,bx-ax,bz-az,n]):rejaRio.set(c_,[[ax,az,bx-ax,bz-az,n]])}});
const juntoRio=(x,z)=>rejaRio.has(llaveR(x,z));
function profundidadCauce(x,z){const l=rejaRio.get(llaveR(x,z));let h=hoyoEn(x,z);if(!l)return h;
 for(const [ax,az,dx,dz,n] of l){const t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1))),d=Math.hypot(x-ax-dx*t,z-az-dz*t),[R_,T,P]=CAUCES[n];if(d>=R_+T)continue;if(d<=R_){h=Math.max(h,P);continue}const f=(d-R_)/T;h=Math.max(h,P*(1-f*f*(3-2*f)))}
 return h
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
function agregarBarandalesPuente(secciones,lateral,anden,c1='#e2ad22',c2='#f0bb2b'){
 const altoPoste=4,indices=[];
 for(let i=0;i<secciones.length;i+=2)indices.push(i);
 if(indices[indices.length-1]!==secciones.length-1)indices.push(secciones.length-1);
 for(const i of indices){const s=secciones[i],[x,z]=puntoSeccion(s,lateral,0);caj(c1,.55,altoPoste,.55,x,anden(s)+altoPoste/2+.15,z)}
 agregarCaraVertical(c2,secciones,lateral,s=>anden(s)+1.35,s=>anden(s)+1.75);
 agregarCaraVertical(c2,secciones,lateral,s=>anden(s)+3.1,s=>anden(s)+3.5)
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
 MAPA.agua.forEach(([,ruta],nr)=>{const [RADIO_CAUCE,ANCHO_TALUD]=CAUCES[nr],secciones=seccionesRuta(rutaDensa(ruta.filter(([x,z])=>x>MX0-900&&x<MX1+900&&z>MZ0-900&&z<MZ1+900),nr?20:12)),altura=(s,lateral)=>{const [x,z]=puntoSeccion(s,lateral,0);return .05-profundidadCauce(x,z)},talud=(s,l)=>altura(s,l)+(Math.abs(l)<RADIO_CAUCE+ANCHO_TALUD-.1?1.1:-.6);
 agregarCinta('#70695b',secciones,RADIO_CAUCE,-RADIO_CAUCE,(s,l)=>altura(s,l)+.3);
 for(const lado of[-1,1])for(const [a,b] of[[0,10],[10,22],[22,34]].map(q=>q.map(v=>v+RADIO_CAUCE+ANCHO_TALUD)))for(const tr of tramosLibres(secciones,lado*(a+b)/2,-1))agregarCinta('#574a34',tr,lado>0?b:-a,lado>0?a:-b,(s,l)=>Math.abs(l)>RADIO_CAUCE+ANCHO_TALUD+30?-1.2:.3);
 /* El talud va en tres franjas que siguen la curva del corte, un poco por encima de la malla del terreno. */
 for(let i=0;i<3;i++){const a=RADIO_CAUCE+ANCHO_TALUD*(i+1)/3,b=RADIO_CAUCE+ANCHO_TALUD*i/3;agregarCinta('#574a34',secciones,a,b,talud);agregarCinta('#574a34',secciones,-b,-a,talud)}})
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
/* Piso de los puentes por cuadros de 2: la rejilla de calles es de 20 y en diagonal dejaba huecos por donde se caía al agua */
const losasP=new Set(),llaveLosa=(x,z)=>Math.round((x-MX0)/2)*65536+Math.round((z-MZ0)/2),enLosa=(x,z)=>losasP.has(llaveLosa(x,z));
/* Donde una vía pasa sobre el agua: losa con canto, vigas, pilas y barandas */
function puenteCorriente(secciones,ancho){const mitad=ancho/2,peat=ancho<24,ext=mitad+(peat?0:ANCHO_ANDEN),sobre=secciones.map(s=>profundidadCauce(s.x,s.z)>1);for(let i=0;i<secciones.length;i++){if(!sobre[i])continue;let j=i;while(j+1<secciones.length&&sobre[j+1])j++;const tr=secciones.slice(Math.max(0,i-1),j+2);i=j+1;if(tr.length<2)continue;for(let a=1;a<tr.length;a++)for(let f=0;f<1;f+=.1)for(let l=-ext+.6;l<=ext-.6;l+=1.2){const u=puntoSeccion(tr[a-1],l,0),v=puntoSeccion(tr[a],l,0);losasP.add(llaveLosa(u[0]+(v[0]-u[0])*f,u[1]+(v[1]-u[1])*f))}const alto=peat?ALTURA_CALLE:ALTURA_ANDEN;
  for(const l of[-1,1]){agregarCaraVertical('#77746c',tr,l*ext,-3.2,alto);agregarCaraVertical('#6f6b63',tr,l*(mitad-2.3),-4.6,-1);agregarBarandalesPuente(tr,l*(ext-.4),()=>alto,...(Math.hypot(tr[0].x-4860,tr[0].z-4920)<130?['#23408f','#2c52b0']:[]))}agregarCinta('#77746c',tr,ext,-ext,-3.2);
  const m=tr.filter(s=>profundidadCauce(s.x,s.z)>20);if(m.length>2)for(const f of[.18,.82]){const s=m[Math.round((m.length-1)*f)];for(const l of[-.6,.6]){const [x,z]=puntoSeccion(s,l*mitad,0);caj('#85837c',4.4,24,4.4,x,-14.5,z)}}}}
function tramos(lineas,agua=false){
 let indice=0;
 for(const [ancho,q] of lineas){
  const indiceTramo=indice++;
  if(!q.some(([x,z])=>x>MX0-700&&x<MX1+700&&z>MZ0-700&&z<MZ1+700))continue;const puntos=rutaDensa(q,agua&&indiceTramo===0?12:!agua&&indiceTramo===52?6:agua?30:10);if(puntos.length<2)continue;const secciones=seccionesRuta(puntos),secciones_=secciones,mitad=ancho/2;
  if(agua){const mitadAgua=CAUCES[indiceTramo][3];agregarCinta('#748575',secciones,mitadAgua,-mitadAgua,ALTURA_AGUA)}
  else{
   if(indiceTramo===52)agregarPuenteCune(secciones,ancho);
   else{
    const pea=!agua&&PEATONALES.has(indiceTramo);agregarCinta(pea?'#8f5c4b':ancho<20?'#9a7f5c':'#555653',secciones,pea?mitad+11:mitad,pea?-mitad-11:-mitad,ALTURA_CALLE+(pea?.08:0));
    if(ancho>=24&&!pea)for(const lado of[-1,1])for(const secciones of tramosLibres(secciones_,lado*(mitad+ANCHO_ANDEN/2),indiceTramo)){
     const borde=lado*mitad;for(let i=1;i<secciones.length;i++)for(let f=0;f<1;f+=.2)for(let q_=.6;q_<ANCHO_ANDEN;q_+=1.2){const [a,b]=puntoSeccion(secciones[i-1],lado*(mitad+q_),0),[a2,b2]=puntoSeccion(secciones[i],lado*(mitad+q_),0);pisarVereda(a+(a2-a)*f,b+(b2-b)*f,1)}
     agregarCaraBordillo(secciones,borde);agregarCaraVertical('#877f71',secciones,lado*(mitad+ANCHO_ANDEN),-1.6,ALTURA_ANDEN);
     if(lado>0){agregarCinta('#b7b2a7',secciones,mitad+1,mitad,ALTURA_ANDEN);agregarCinta('#b7b2a7',secciones,mitad+ANCHO_ANDEN,mitad+1,ALTURA_ANDEN)}
     else{agregarCinta('#b7b2a7',secciones,-mitad,-mitad-1,ALTURA_ANDEN);agregarCinta('#b7b2a7',secciones,-mitad-1,-mitad-ANCHO_ANDEN,ALTURA_ANDEN)}
    }
   }
   if(indiceTramo!==52)puenteCorriente(secciones_,ancho);
   if(ancho>=30&&indiceTramo!==52&&!PEATONALES.has(indiceTramo))for(let i=1;i+1<secciones.length;i+=3)if(!enOtraCalle(secciones[i].x,secciones[i].z,indiceTramo,4))agregarCinta('#c9a43a',[secciones[i],secciones[i+1]],.45,-.45,ALTURA_CALLE+.07);
   for(let i=1;i<q.length;i++){const [ax,az]=q[i-1],[bx,bz]=q[i],l=Math.hypot(bx-ax,bz-az);if(l<.001)continue;
    for(let s=0;s<=l;s+=10)marcar(ax+(bx-ax)*s/l,az+(bz-az)*s/l,ancho/2,2)}
  }
 }
}
tramos(MAPA.agua,true);tramos(MAPA.calles);agregarMargenesCune();agregarMurosCune();
const opcionesSuperficie={'#8f5c4b':{tipo:'ladrillo',esc:.05,fue:1,man:.6,charcos:true,brillo:18},'#555653':{tipo:'asfalto',esc:.024,fue:.8,man:.5,charcos:true,brillo:26,env:.5},'#9a7f5c':{tipo:'asfalto',esc:.02,fue:1.4,man:.6,charcos:true},'#b7b2a7':{tipo:'ladrillo',esc:.045,fue:1,man:.5,brillo:20,charcos:true},'#70695b':{tipo:'piedra',esc:.05,fue:1.2,man:.6,causticas:true},'#574a34':{tipo:'piedra',esc:.05,fue:1.2,man:.6,causticas:true},'#c9a43a':{tipo:'asfalto',esc:.05,fue:.6,man:.9}};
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
  const datos=superficies[color],op=opcionesSuperficie[color]||{tipo:'piedra',esc:.03},agua_=color=='#748575',mat=agua_?matRio:superficie(color,{mundo:true,oculta:false,...op},{side:THREE.DoubleSide}),V=datos.vertices,I=datos.indices,losas=new Map();
  /* cada color se reparte en losas de 1200 para no dibujar las calles que quedan a la espalda */
  for(let i=0;i<I.length;i+=3){const a=I[i]*3,k_=Math.floor(V[a]/1200)+','+Math.floor(V[a+1]/1200);losas.has(k_)?losas.get(k_).push(I[i],I[i+1],I[i+2]):losas.set(k_,[I[i],I[i+1],I[i+2]])}
  for(const l of losas.values()){const nuevo=new Map(),v=[],ind=new Uint32Array(l.length);l.forEach((o,i)=>{let n=nuevo.get(o);if(n===undefined){n=v.length/3;nuevo.set(o,n);v.push(V[o*3],V[o*3+1],V[o*3+2])}ind[i]=n});
   const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(v.length),3));geo.setIndex(new THREE.BufferAttribute(ind,1));const m=new THREE.Mesh(geo,mat);m.receiveShadow=!agua_;S.add(m);mallasSuelo.push(m);
   const actualizar=()=>{const q=geo.attributes.position;for(let i=0;i<v.length;i+=3)q.setXYZ(i/3,v[i],alturaTerreno(v[i],v[i+1])+v[i+2],v[i+1]);q.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere()};
   actualizar();alActualizarTerreno(actualizar)}
 }
}
construirSuperficies();
agregarRocasCune();
actualizarMallaTerreno();
