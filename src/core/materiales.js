/* Materiales PBR: relieve por normal mapping triplanar, mapa de rugosidad, ruido procedural (manchas, grietas,
   humedad, desconchados), piel translúcida (subsurface scattering), contraluz Fresnel, cáusticas y emisivos.
   Todo el mundo comparte estos uniformes; cada fotograma los actualizan render.js, luces.js y clima.js. */
const SOL=new THREE.Vector3(-220,135,-240).normalize();
const UNI={calor:{value:0},jugador:{value:new THREE.Vector3()},oclusion:{value:0},radioOcl:{value:26},noche:{value:0},tiempo:{value:0},colorSol:{value:new THREE.Color('#ff9a4a')},viento:{value:1},sudor:{value:0},
 mojado:{value:0},lluvia:{value:0},reflejo:{value:null},matReflejo:{value:new THREE.Matrix4()},conReflejo:{value:0},corte:{value:new THREE.Vector4(0,0,0,1)},contraluz:{value:new THREE.Color('#5a6a90')},agua:{value:new THREE.Vector2(-1e5,0)},sala:{value:new THREE.Vector4()},salaT:{value:new THREE.Vector4()},salaC:{value:new THREE.Vector2()},hueco:{value:null},cerca:{value:new THREE.Vector3(0,0,600)}};
/* Sombras suaves con penumbra variable (PCSS): busca qué tapa la luz y difumina más cuanto más lejos está.
   Usa 14 lecturas en vez de las 25 del filtro original, así que también es más rápido. */
{const k='shadowmap_pars_fragment',t_=THREE.ShaderChunk[k],i=t_.indexOf('float getShadow('),j=t_.indexOf('vec2 cubeToUV(');
THREE.ShaderChunk[k]=t_.slice(0,i)+`vec2 vogel_(float i,float n,float g){float r=sqrt((i+.5)/n),a=i*2.39996+g;return vec2(cos(a),sin(a))*r;}
 float getShadow(sampler2D mapa,vec2 tam,float sesgo,float radio,vec4 q){q.xyz/=q.w;q.z+=sesgo;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.||q.z>1.)return 1.;
  vec2 px=1./tam;float g=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),s=0.,n=0.;
  for(int i=0;i<5;i++){float d=unpackRGBAToDepth(textureLod(mapa,q.xy+vogel_(float(i),5.,g)*px*radio,0.));if(d<q.z){s+=d;n++;}}
  if(n<.5)return 1.;float pen=clamp((q.z-s/n)*tam.x*.13,1.1,radio),l=0.;q.z+=sesgo*pen*.35;
  for(int i=0;i<9;i++)l+=step(q.z,unpackRGBAToDepth(textureLod(mapa,q.xy+vogel_(float(i),9.,g)*px*pen,0.)));
  vec2 b=smoothstep(vec2(.5),vec2(.44),abs(q.xy-.5));return mix(1.,l/9.,b.x*b.y);}
 `+t_.slice(j)}
let TAM_REL={baja:128,media:256,alta:512}[AJ.texturas]||256,ANISO=AJ.texturas=='baja'?1:AJ.texturas=='alta'?16:4;
/* Ruido de valor que se repite en los bordes, para que las texturas no muestren costuras. */
function ruidoTeselado(semilla){
 const tabla=new Float32Array(4096);let s=semilla*7919+13;for(let i=0;i<4096;i++){s=(s*16807)%2147483647;tabla[i]=s/2147483647}
 const v=(x,y,p)=>tabla[((((x%p)+p)%p)*61+(((y%p)+p)%p)*127+p*17)&4095];
 return(x,y,p)=>{x*=p;y*=p;const i=Math.floor(x),j=Math.floor(y);let a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);
  return(v(i,j,p)*(1-a)+v(i+1,j,p)*a)*(1-b)+(v(i,j+1,p)*(1-a)+v(i+1,j+1,p)*a)*b}
}
const alturasRelieve={
 estuco:(u,v,n)=>n(u,v,8)*.35+n(u,v,32)*.3+n(u,v,96)*.35,
 hierba:(u,v,n)=>n(u,v,6)*.3+n(u,v,24)*.3+n(u,v*.5+.1,90)*.4,
 asfalto:(u,v,n)=>{const g=Math.abs(n(u,v,5)-.5);return n(u,v,110)*.5+n(u,v,50)*.25+Math.min(1,g*22)*.25},
 piedra:(u,v,n)=>1-Math.abs(n(u,v,7)-.5)*1.5+n(u,v,40)*.25-.2,
 madera:(u,v,n)=>{const t=u*6+n(u,v,4)*.5,f=t-Math.floor(t);return Math.min(1,Math.min(f,1-f)*14)*.6+n(u,v*.2,64)*.4},
 ladrillo:(u,v,n)=>{const fila=Math.floor(v*12),a=u*6+(fila%2)*.5,f=a-Math.floor(a),g=v*12-fila;return Math.min(1,Math.min(f,1-f)*22)*Math.min(1,Math.min(g,1-g)*11)*.75+n(u,v,64)*.25},
 teja:(u,v,n)=>{const a=u*8,f=a-Math.floor(a),b=v*8,g=b-Math.floor(b);return Math.sin(f*Math.PI)*.7+g*.22+n(u,v,48)*.12},
 tela:(u,v,n)=>(Math.sin(u*Math.PI*128)*Math.sin(v*Math.PI*128)*.5+.5)*.3+n(u,v,7)*.5+n(u,v,20)*.2,
 /* poros: hoyitos repartidos en celdas, unidos por las líneas finas que forman rombos en la piel */
 piel:(u,v,n)=>{const g=26,x=u*g,y=v*g,i=Math.floor(x),j=Math.floor(y);let a=9,b=9;for(let q=-1;q<2;q++)for(let w=-1;w<2;w++){const I=((i+q)%g+g)%g,J=((j+w)%g+g)%g,d=Math.hypot(i+q+.5+(n(I/g,J/g,g)-.5)*.9-x,j+w+.5+(n(J/g,I/g,g)-.5)*.9-y);if(d<a){b=a;a=d}else if(d<b)b=d}return .35+Math.min(1,a*3.2)*.3+Math.min(1,(b-a)*2.6)*.25+(n(u,v,60)-.5)*.2},
 metal:(u,v,n)=>n(u,v,60)*.5+n(u,v,12)*.5,
 cepillado:(u,v,n)=>n(u,v*.05,120)*.6+n(u,v,12)*.4,
 cuero:(u,v,n)=>Math.min(1,Math.abs(n(u,v,40)-.5)*3)*.6+n(u,v,90)*.3,
 denim:(u,v,n)=>(Math.sin((u+v)*Math.PI*120)*.5+.5)*.4+n(u,v,30)*.4,
 musgo:(u,v,n)=>n(u,v,18)*.5+n(u,v,70)*.5,
 oxido:(u,v,n)=>n(u,v*.5,14)*.6+n(u,v,50)*.4,
 nube:(u,v,n)=>n(u,v,5)*.5+n(u,v,11)*.3+n(u,v,24)*.2,
 hoja:(u,v,n)=>Math.abs(n(u,v,14)-.5)*1.2+n(u,v,44)*.5
};
const fuerzaRelieve={nube:1,estuco:2.2,hierba:5,asfalto:3,piedra:6,madera:3,ladrillo:4,teja:7,tela:3,piel:1.6,metal:1,cepillado:1,cuero:3,denim:2,musgo:4,oxido:2,hoja:6};
const texRelieve={};
/* RG = normal, B = rugosidad (0,5 = la del material), A = altura o luminancia del albedo (también oscurece las juntas). */
function datosRelieve(tipo){
 const T=TAM_REL,h=new Float32Array(T*T),n=ruidoTeselado(tipo.length*31+tipo.charCodeAt(0)),f=alturasRelieve[tipo],d=new Uint8Array(T*T*4),k_=fuerzaRelieve[tipo]*TAM_REL/256;
 for(let y=0;y<T;y++)for(let x=0;x<T;x++)h[y*T+x]=f(x/T,y/T,n);
 for(let y=0;y<T;y++)for(let x=0;x<T;x++){
  const dx=(h[y*T+(x+1)%T]-h[y*T+(x+T-1)%T])*k_,dy=(h[((y+1)%T)*T+x]-h[((y+T-1)%T)*T+x])*k_,l=Math.hypot(dx,dy,1),i=(y*T+x)*4;
  d[i]=(-dx/l*.5+.5)*255;d[i+1]=(-dy/l*.5+.5)*255;d[i+2]=127;d[i+3]=Math.max(0,Math.min(1,h[y*T+x]))*255}
 return d}
/* Texturas fotografiadas (Poly Haven y ambientCG, CC0; ver herramientas/texturas.py). Se descodifican aparte y entran
   cuando están listas; si una falla queda el relieve por fórmula. */
let fotosPend=0;const _fotos={};
function leerFoto(tipo){return _fotos[tipo]||(_fotos[tipo]=Promise.all(['n','a'].map(k=>new Promise((si,no)=>{const m=new Image();m.onload=()=>si(m);m.onerror=no;m.src=TEXTURAS_PBR[tipo][k]}))))}
function ponerFoto(q,tipo){const T=TAM_REL;fotosPend++;leerFoto(tipo).then(([n,a])=>{if(T!=TAM_REL)return;const c=document.createElement('canvas');c.width=c.height=T;const g=c.getContext('2d'),pide=m=>{g.drawImage(m,0,0,T,T);return g.getImageData(0,0,T,T).data},N=pide(n),A=pide(a),d=new Uint8Array(T*T*4);
  for(let y=0;y<T;y++)for(let x=0;x<T;x++){const i=(y*T+x)*4,o=((T-1-y)*T+x)*4;d[i]=N[o];d[i+1]=N[o+1];d[i+2]=N[o+2];d[i+3]=A[o]}q.image={data:d,width:T,height:T};q.needsUpdate=true}).catch(()=>{q.image={data:datosRelieve(tipo),width:TAM_REL,height:TAM_REL};q.needsUpdate=true}).then(()=>fotosPend--)}
function relieve(tipo){
 if(texRelieve[tipo])return texRelieve[tipo];
 const real=typeof TEXTURAS_PBR!='undefined'&&TEXTURAS_PBR[tipo],t_=real?new THREE.DataTexture(new Uint8Array([128,128,127,140]),1,1,THREE.RGBAFormat):new THREE.DataTexture(datosRelieve(tipo),TAM_REL,TAM_REL,THREE.RGBAFormat);if(real)ponerFoto(t_,tipo);t_.wrapS=t_.wrapT=THREE.RepeatWrapping;t_.magFilter=THREE.LinearFilter;t_.minFilter=THREE.LinearMipmapLinearFilter;t_.generateMipmaps=true;t_.anisotropy=ANISO;t_.needsUpdate=true;
 return texRelieve[tipo]=t_
}
/* Rehace las texturas con otro tamaño sin tocar los materiales que ya las usan. */
function cambiarTexturas(lado,aniso){if(lado==TAM_REL&&aniso==ANISO)return;const otro=lado!=TAM_REL;TAM_REL=lado;ANISO=aniso;for(const n in texRelieve){const q=texRelieve[n];q.anisotropy=aniso;if(otro&&typeof TEXTURAS_PBR!='undefined'&&TEXTURAS_PBR[n])ponerFoto(q,n);else{if(otro)q.image={data:datosRelieve(n),width:lado,height:lado};q.needsUpdate=true}}}
/* Materiales con reflejo del entorno: luces.js les cambia el cielo cuando cambia la hora o el clima. */
let ENTORNO=null;const conEntorno=[];
/* Bloques GLSL compartidos con el agua */
const GLSL_RUIDO=`float bayer2(vec2 a){a=floor(a);return fract(a.x/2.+a.y*a.y*.75);}
float bayer8(vec2 a){return bayer2(a*.25)*.0625+bayer2(a*.5)*.25+bayer2(a);}
float azar_(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
/* anillos de las gotas sobre el agua */
vec2 gotas_(vec2 p,float t){vec2 s=vec2(0.);for(int k=0;k<2;k++){vec2 c=floor(p)+float(k)*17.,f=fract(p)-.5;float h=azar_(c),q=fract(t*1.5+h*7.);vec2 o=(vec2(h,azar_(c+9.))-.5)*.5;f-=o;float d=length(f)+1e-4;s+=f/d*sin((d-q*.45)*52.)*smoothstep(.07,0.,abs(d-q*.45))*(1.-q);p=p*1.37+4.7;}return s;}
/* cáusticas: crestas donde se cruzan dos capas de ruido en movimiento */
float caustica_(sampler2D r,vec2 p,float t){float a=texture2D(r,p*.031+vec2(t*.021,t*.013)).a,b=texture2D(r,p.yx*.037-vec2(t*.017,-t*.023)).a,c=texture2D(r,p*.071-vec2(t*.03,t*.011)).a;float x=1.-abs(a-b)*5.5;return pow(max(x,0.),4.)*(.35+1.4*c);}
`;
/* Viste un MeshStandardMaterial. Opciones: tipo de relieve, escala, fuerza, manchas y las capas que se activan.
   mundo: coordenadas de mundo (suelo, calles). Sin él se usan las del propio objeto, que no "nadan" al moverse. */
/* Textura de pelaje: r = altura del pelo que cubre ese punto (repartida por igual entre 0 y 1), g = tono propio de la hebra */
let _fibra=null;function texFibra(){if(_fibra)return _fibra;const n=256,k_=46,r=azarF=>{let a=azarF;return()=>{a=a*16807%2147483647;return a/2147483647}},z_=r(7919),P_=[];for(let i=0;i<k_*k_;i++)P_.push([(i%k_+z_())/k_*n,((i/k_|0)+z_())/k_*n,.35+.65*z_(),z_()]);
 const V=new Float32Array(n*n),D=new Uint8Array(n*n*4),R_=n/k_*1.25;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const cx=x/n*k_|0,cy=y/n*k_|0;let m=-9,t_=0;for(let j=-2;j<3;j++)for(let i=-2;i<3;i++){const q=P_[((cy+j+k_)%k_)*k_+(cx+i+k_)%k_];let dx=Math.abs(x-q[0]),dy=Math.abs(y-q[1]);dx=Math.min(dx,n-dx);dy=Math.min(dy,n-dy);const v=q[2]*(1-Math.sqrt(dx*dx+dy*dy)/R_);if(v>m){m=v;t_=q[3]}}V[y*n+x]=m;D[(y*n+x)*4+1]=t_*255}
 const o=Array.from(V.keys()).sort((a,b)=>V[a]-V[b]);o.forEach((i,j)=>{D[i*4]=j/o.length*255;D[i*4+3]=255});const t_=_fibra=new THREE.DataTexture(D,n,n,THREE.RGBAFormat);t_.wrapS=t_.wrapT=THREE.RepeatWrapping;t_.generateMipmaps=true;t_.minFilter=THREE.LinearMipmapLinearFilter;t_.magFilter=THREE.LinearFilter;t_.anisotropy=4;t_.needsUpdate=true;return t_}
function vestir(mat,{tipo='estuco',esc=.06,fue=1,man=.35,mundo=false,charcos=false,oculta=true,nocturno=false,viento=false,brote=null,suelo=false,cuerpo=false,muro=false,porVertice=false,pelaje=false,causticas=false,reposo=false,follaje=false,sinHebras=false,oxido=0,musgo=false,sala=false,vehiculo=false,env=0}={}){
 const D=[mundo&&'REL_MUNDO',charcos&&'CHARCOS',oculta&&'OCULTA',nocturno&&'NOCTURNO',viento&&'VIENTO',brote&&'BROTE',suelo&&'SUELO',cuerpo&&'CUERPO',muro&&'MURO',porVertice&&'PBR_VERTICE',pelaje&&'PELAJE',causticas&&'CAUSTICAS',reposo&&'REPOSO',follaje&&'FOLLAJE',sinHebras&&'SIN_HEBRAS',oxido&&'OXIDO',sala&&'SALA',vehiculo&&'VEHICULO',(musgo||suelo)&&'MUSGO',!mundo&&!oculta&&'ENTIDAD'].filter(Boolean),cab=D.map(x=>'#define '+x+'\n').join('');
 mat.extensions={derivatives:true};if(env){mat.envMapIntensity=env;mat.envMap=ENTORNO;conEntorno.push(mat)}
 mat.onBeforeCompile=sh=>{
  Object.assign(sh.uniforms,{uRel:{value:relieve(tipo)},uTierra:{value:relieve('piedra')},uRuido:{value:relieve('nube')},...(pelaje?{uFibra:{value:texFibra()}}:{}),uLadri:{value:relieve('ladrillo')},uEsc:{value:esc},uFue:{value:fue},uMan:{value:man},uJug:UNI.jugador,uCalor:UNI.calor,uOcl:UNI.oclusion,uRad:UNI.radioOcl,uNoche:UNI.noche,uTiempo:UNI.tiempo,uSol:{value:SOL},uColSol:UNI.colorSol,uBrote:{value:new THREE.Color(brote||'#000')},uViento:UNI.viento,
   uMojado:UNI.mojado,uLluvia:UNI.lluvia,uReflejo:UNI.reflejo,uMatRef:UNI.matReflejo,uConRef:UNI.conReflejo,uCorte:UNI.corte,uContraluz:UNI.contraluz,uAgua:UNI.agua,uSala:UNI.sala,uSalaT:UNI.salaT,uSalaC:UNI.salaC,uHueco:UNI.hueco,uCerca:UNI.cerca});
  if(cuerpo)Object.assign(sh.uniforms,{uDenim:{value:relieve('denim')},uCuero:{value:relieve('cuero')},uPiel:{value:relieve('piel')},uSudor:UNI.sudor});if(musgo||suelo)sh.uniforms.uMusgo={value:relieve('musgo')};if(oxido)Object.assign(sh.uniforms,{uOxido:{value:relieve('oxido')},uCuantoOx:{value:oxido}});
  sh.vertexShader=cab+`varying vec3 vPm,vNm,vWm;uniform float uTiempo,uViento;
#ifndef REL_MUNDO
varying mat3 vRm;
#endif
#ifdef CUERPO
attribute float aTipo;varying float vTipo;varying vec3 vRep;
#endif
#ifdef PBR_VERTICE
attribute vec3 aMat;varying vec3 vMat;
#endif
#ifdef PELAJE
attribute vec2 aCapa;attribute vec4 aPeine;varying float vCapa,vLargo;varying vec3 vRaiz;
#endif
#ifdef REPOSO
attribute vec3 aRep;
#endif
`+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef CUERPO
vTipo=aTipo;vRep=position;
#endif
#ifdef PBR_VERTICE
vMat=aMat;
#endif
#ifdef PELAJE
/* la hebra nace hacia afuera y se acuesta hacia donde va peinada */vCapa=aCapa.x;vLargo=aCapa.y;{float s_=aCapa.x,l_=aCapa.y;transformed+=normal*l_*s_*mix(1.,aPeine.w,s_*.6)+aPeine.xyz*l_*s_*(.35+.65*s_);transformed.y-=s_*s_*l_*.22;}
#endif
vec3 base_=transformed;
#ifdef VIENTO
{vec3 b_=vec3(0.);
#ifdef USE_INSTANCING
b_=instanceMatrix[3].xyz;
#endif
float a_=max(position.y,0.);transformed.x+=sin(uTiempo*1.7+b_.x*.05+b_.z*.03+position.y)*a_*.035*uViento;transformed.z+=cos(uTiempo*1.3+b_.z*.06+position.x)*a_*.025*uViento;}
#endif`).replace('#include <project_vertex>',`#include <project_vertex>
{mat4 m_=modelMatrix;
#ifdef USE_INSTANCING
m_=modelMatrix*instanceMatrix;
#endif
vWm=(m_*vec4(transformed,1.)).xyz;vec3 e_=vec3(length(m_[0].xyz),length(m_[1].xyz),length(m_[2].xyz));
#ifdef REL_MUNDO
vPm=vWm;vNm=normalize(mat3(m_)*(objectNormal/(e_*e_)));
#else
/* el relieve se calcula en la pose de reposo: así la tela y la piel no se deslizan al animar los huesos */
vPm=base_*e_;vNm=normalize(normal/e_);
#ifdef PELAJE
vRaiz=position*e_;vLargo*=e_.x;
#endif
#ifdef REPOSO
vPm=aRep;vNm=vec3(0.,0.,1.);
#endif
vRm=mat3(viewMatrix)*mat3(m_[0].xyz/e_.x,m_[1].xyz/e_.y,m_[2].xyz/e_.z);
#ifdef USE_SKINNING
vRm=vRm*mat3(skinMatrix);
#endif
#endif
}`);
  const luz=THREE.ShaderChunk.lights_physical_pars_fragment.replace('reflectedLight.directDiffuse += ( 1.0 - clearcoatDHR ) * irradiance * BRDF_Diffuse_Lambert( material.diffuseColor );',`reflectedLight.directDiffuse += irradiance * BRDF_Diffuse_Lambert( material.diffuseColor );
#ifdef CUERPO
/* Subsurface scattering: la luz rodea el borde de la sombra teñida de rojo y atraviesa orejas, nariz y dedos */
if(piel_>.01){float w_=dot(geometry.normal,directLight.direction);vec3 e_=max((vec3(w_)+vec3(.42,.2,.13))/vec3(1.42,1.2,1.13),0.);e_=e_*e_-vec3(dotNL*dotNL);
float t_=pow(saturate(dot(geometry.viewDir,-normalize(directLight.direction+geometry.normal*.45))),3.)*.4;
reflectedLight.directDiffuse+=piel_*directLight.color*material.diffuseColor*(max(e_,0.)*vec3(1.,.62,.5)+t_*vec3(1.,.3,.16));}
#endif
#ifdef CUERPO
/* pelusa: las fibras sueltas atrapan la luz en los bordes de la ropa */
if(tela_>.01)reflectedLight.directDiffuse+=tela_*irradiance*RECIPROCAL_PI*mix(material.diffuseColor,vec3(.5),.25)*pow(1.-saturate(dot(geometry.normal,geometry.viewDir)),3.)*1.1;
#endif
#ifdef BROTE
{float t_=pow(saturate(dot(geometry.viewDir,-normalize(directLight.direction+geometry.normal*.3))),2.);reflectedLight.directDiffuse+=directLight.color*material.diffuseColor*uBrote*t_*.8;}
#endif`);
  sh.fragmentShader=cab+`varying vec3 vPm,vNm,vWm;uniform sampler2D uRel,uTierra,uRuido,uLadri,uReflejo;uniform float uEsc,uFue,uMan,uOcl,uRad,uNoche,uTiempo,uMojado,uLluvia,uConRef,uCalor;uniform vec3 uJug,uSol,uColSol,uBrote,uContraluz;uniform vec4 uCorte,uSala,uSalaT;uniform vec2 uAgua,uSalaC;uniform sampler2D uHueco;uniform vec3 uCerca;uniform mat4 uMatRef;
#ifndef REL_MUNDO
varying mat3 vRm;
#endif
#ifdef CUERPO
varying float vTipo;varying vec3 vRep;uniform sampler2D uDenim,uCuero,uPiel;uniform float uSudor;
#endif
#ifdef MUSGO
uniform sampler2D uMusgo;
#endif
#ifdef OXIDO
uniform sampler2D uOxido;uniform float uCuantoOx;
#endif
#ifdef PBR_VERTICE
varying vec3 vMat;
#endif
#ifdef PELAJE
varying float vCapa,vLargo;varying vec3 vRaiz;uniform sampler2D uFibra;float hebra_=.5;
#endif
#if defined(PBR_VERTICE)&&!defined(VEHICULO)
#define MASCARA_ vMat.z
#elif defined(VEHICULO)
#define MASCARA_ 0.
#else
#define MASCARA_ 1.
#endif
float charco_=0.,piel_=0.,pelo_=0.,cuero_=0.,humedo_=0.,rug_=0.,alt_=.5,tela_=0.,muerta_=0.,sudor_=0.,grasa_=0.,seco_=0.,tr_=.5,ox_=0.;vec3 brillo_=vec3(0.),pert_=vec3(0.);
`+GLSL_RUIDO+sh.fragmentShader.replace('#include <lights_physical_pars_fragment>',luz).replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
#ifdef REL_MUNDO
if(distance(vWm.xz,uCerca.xy)<uCerca.z&&texture2D(uHueco,(vWm.xz-vec2(${MX0}.,${MZ0}.))/vec2(${MW}.,${MD}.)).r>.5)discard;/* bajo las casas no hay loma que se meta en la sala */
#endif
#ifdef OCULTA
if(uSalaT.w>.01){vec2 e_=vWm.xz-uSala.xy,q_=vec2(e_.x*uSala.z-e_.y*uSala.w,e_.x*uSala.w+e_.y*uSala.z);float h_=vWm.y-uSalaT.z;
 if(h_>2.6&&abs(q_.x)<uSalaT.x+4.&&q_.y<11.&&q_.y>-uSalaT.y-5.){bool pared_=abs(q_.x)>uSalaT.x-3.||q_.y>-3.||q_.y<-uSalaT.y+3.;float cer_=dot(vec2(q_.x/uSalaT.x,(q_.y+uSalaT.y*.5)/(uSalaT.y*.5)),uSalaC);
  if(h_>(pared_&&cer_>.25?2.6:13.5)&&uSalaT.w>bayer8(gl_FragCoord.xy)+.01)discard;}}
if(dot(uCorte,vec4(vWm,1.))<0.)discard;
if(uOcl>.01&&vWm.y>uJug.y-3.){vec3 j_=(viewMatrix*vec4(uJug,1.)).xyz,f_=-vViewPosition;
 vec2 d_=isOrthographic?f_.xy-j_.xy:f_.xy*(j_.z/min(f_.z,-.01))-j_.xy;float cerca_=smoothstep(4.,12.,f_.z-j_.z);
 float a_=1.-uOcl*cerca_*(1.-smoothstep(uRad*.45,uRad,length(d_*vec2(1.,.8))))*.86;if(a_<bayer8(gl_FragCoord.xy)+.01)discard;}
#endif
#ifdef PELAJE
/* Hebras: cada punto de la textura es un pelo que se adelgaza hacia la punta; el pelo largo se junta en mechones */
{vec3 a_=abs(vNm),w_=smoothstep(vec3(.3),vec3(.62),a_),q_=vRaiz*1.75,dx_=dFdx(q_),dy_=dFdy(q_);float la_=smoothstep(.12,.42,vLargo);vec3 x_=vec3(0.);
if(w_.x>.01){vec2 f_=textureGrad(uFibra,q_.zy,dx_.zy,dy_.zy).rg,g_=textureGrad(uFibra,q_.zy*.27+.3,dx_.zy*.27,dy_.zy*.27).rg;x_=vec3(f_.r,g_.r,f_.g)*w_.x;}
if(w_.y>.01){vec2 f_=textureGrad(uFibra,q_.xz,dx_.xz,dy_.xz).rg,g_=textureGrad(uFibra,q_.xz*.27+.3,dx_.xz*.27,dy_.xz*.27).rg;x_=max(x_,vec3(f_.r,g_.r,f_.g)*w_.y);}
if(w_.z>.01){vec2 f_=textureGrad(uFibra,q_.xy,dx_.xy,dy_.xy).rg,g_=textureGrad(uFibra,q_.xy*.27+.3,dx_.xy*.27,dy_.xy*.27).rg;x_=max(x_,vec3(f_.r,g_.r,f_.g)*w_.z);}
hebra_=x_.z;float h_=mix(x_.x*.75+x_.y*.25,x_.x*.45+x_.y*.55,la_);if(vCapa>.01&&h_<vCapa*.93+.05)discard;}
#endif`).replace('#include <color_fragment>',`
#ifdef USE_COLOR
if(max(vColor.r,max(vColor.g,vColor.b))>1.001){brillo_=max(vColor-1.,0.);diffuseColor.rgb*=.12;}else diffuseColor.rgb*=vColor;
#endif
#ifdef PELAJE
diffuseColor.rgb*=(.6+.46*vCapa)*(.86+.28*hebra_);/* la raíz del pelo queda en sombra */
#endif
{vec3 b_=pow(abs(vNm),vec3(5.));b_/=b_.x+b_.y+b_.z;vec3 q_=vPm*uEsc,gx_=dFdx(q_),gy_=dFdy(q_);
/* Solo se leen los planos que pesan: en paredes y calles basta uno de los tres */
vec4 x_=vec4(.5,.5,1.,.55),y_=x_,z_=x_;
if(b_.x>.04)x_=textureGrad(uRel,q_.zy,gx_.zy,gy_.zy);if(b_.y>.04)y_=textureGrad(uRel,q_.xz,gx_.xz,gy_.xz);if(b_.z>.04)z_=textureGrad(uRel,q_.xy,gx_.xy,gy_.xy);
#ifdef SUELO
float roca_=smoothstep(.88,.74,vNm.y);if(roca_>0.){x_=mix(x_,textureGrad(uTierra,q_.zy*.6,gx_.zy,gy_.zy),roca_);y_=mix(y_,textureGrad(uTierra,q_.xz*.6,gx_.xz,gy_.xz),roca_);z_=mix(z_,textureGrad(uTierra,q_.xy*.6,gx_.xy,gy_.xy),roca_);}
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.29,.22),roca_*.75);
#endif
#ifdef CUERPO
/* 0 tela, 1 piel, 2 pelo, 3 cuero, 4 ojo, 5 metal, -1 dril, -2 piel muerta */
piel_=1.-smoothstep(.2,.8,abs(vTipo-1.));pelo_=1.-smoothstep(.2,.8,abs(vTipo-2.));cuero_=1.-smoothstep(.2,.8,abs(vTipo-3.));muerta_=smoothstep(-1.2,-1.8,vTipo);float dril_=1.-smoothstep(.2,.8,abs(vTipo+1.)),carne_=max(piel_,muerta_);tela_=1.-smoothstep(.2,.8,abs(vTipo+.5)-.5);
if(dril_>.5){x_=textureGrad(uDenim,q_.zy,gx_.zy,gy_.zy);y_=textureGrad(uDenim,q_.xz,gx_.xz,gy_.xz);z_=textureGrad(uDenim,q_.xy,gx_.xy,gy_.xy);}
else if(cuero_>.5){x_=textureGrad(uCuero,q_.zy*1.6,gx_.zy*1.6,gy_.zy*1.6);y_=textureGrad(uCuero,q_.xz*1.6,gx_.xz*1.6,gy_.xz*1.6);z_=textureGrad(uCuero,q_.xy*1.6,gx_.xy*1.6,gy_.xy*1.6);}
else if(carne_>.5){x_=textureGrad(uPiel,q_.zy*4.,gx_.zy*4.,gy_.zy*4.);y_=textureGrad(uPiel,q_.xz*4.,gx_.xz*4.,gy_.xz*4.);z_=textureGrad(uPiel,q_.xy*4.,gx_.xy*4.,gy_.xy*4.);}
#endif
/* segunda octava de relieve en el plano dominante: detalle fino de cerca */
bvec2 dom_=bvec2(b_.y>.5,b_.x>.5);vec2 qd_=dom_.x?q_.xz:dom_.y?q_.zy:q_.xy;vec4 det_=texture2D(uRel,qd_*3.7+.31);
#ifdef CUERPO
if(vTipo<-.5||vTipo>.5)det_=dom_.x?y_:dom_.y?x_:z_;/* cada material usa su propio detalle */
#endif
tr_=x_.b*b_.x+y_.b*b_.y+z_.b*b_.z;vec2 dn_=(det_.xy*2.-1.)*.55;
vec3 nx_=x_.xyz*2.-1.,ny_=y_.xyz*2.-1.,nz_=z_.xyz*2.-1.;nx_.xy+=dn_;ny_.xy+=dn_;nz_.xy+=dn_;
alt_=x_.a*b_.x+y_.a*b_.y+z_.a*b_.z;alt_=mix(alt_,det_.a,.22);
#ifdef MUSGO
{/* mezcla por altura: el musgo sale en las caras de arriba y el barro llena primero las grietas */
#ifdef SUELO
float hay_=roca_;
#else
float hay_=1.;
#endif
if(hay_>.02){vec4 m_=texture2D(uMusgo,qd_*.8+.17);float ma_=texture2D(uRuido,vWm.xz*.011+vWm.y*.013).a,ar_=smoothstep(.1,.9,vNm.y);
float mu_=hay_*smoothstep(0.,.22,m_.a+(ma_-.5)*1.5+ar_*.35-alt_-.18);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.17,.055)*(.6+m_.a),mu_*.8);dn_=mix(dn_,(m_.xy*2.-1.)*.8,mu_);
float ba_=hay_*smoothstep(.42,.3,alt_)*(1.-mu_);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.115,.07),ba_*.6);tr_+=mu_*.25+ba_*.2-uMojado*ba_*.5;}}
#endif
float mugre_=texture2D(uRel,(q_.xz+q_.yy)*.09).a;
float man_=uMan,fue_=uFue;
#ifdef CUERPO
float liso_=smoothstep(3.3,3.8,vTipo);man_*=1.-carne_*.8-pelo_*.4-cuero_*.2-liso_;fue_*=1.-carne_*.72-pelo_*.6-liso_;
/* poros, pecas y venas: tono irregular de la piel */
if(carne_>.01){float p_=texture2D(uRuido,vPm.xy*.9+vPm.z*.4).a,r_=texture2D(uRuido,vPm.zy*.23+vPm.x*.3).a;diffuseColor.rgb*=1.+carne_*((p_-.5)*.16+(det_.a-.55)*.35);diffuseColor.rgb*=mix(vec3(1.),vec3(1.05,.96,.94),piel_*smoothstep(.45,.75,r_));
/* cara: frente, nariz y mentón con grasa; mejillas mates (vRep = pose de reposo, cabeza hacia y=48) */
float ca_=step(43.,vRep.y)*smoothstep(1.,2.6,vRep.z);grasa_=piel_*ca_*max(smoothstep(1.5,.4,abs(vRep.x)),smoothstep(49.2,50.4,vRep.y));seco_=piel_*ca_*smoothstep(1.2,1.9,abs(vRep.x))*smoothstep(49.,48.,vRep.y);
if(uSudor>.01&&piel_>.5){float d_=length(vWm.xz-uJug.xz);if(d_<5.){vec2 g_=qd_*vec2(26.,17.);vec2 c_=floor(g_),f_=fract(g_)-.5;float h_=azar_(c_);f_-=(vec2(h_,azar_(c_+3.))-.5)*.5;float go_=step(1.-uSudor*.55,h_)*smoothstep(.2,.08,length(f_));sudor_=uSudor*piel_;dn_-=f_*go_*3.;grasa_=max(grasa_,go_);}}
/* piel muerta: sin sangre que circule. Pálida y verdosa, con livideces moradas donde se asienta la sangre y venas oscuras */
if(muerta_>.01){float g_=dot(diffuseColor.rgb,vec3(.3,.59,.11)),li_=smoothstep(.5,.68,r_+smoothstep(26.,2.,vRep.y)*.16),ve_=smoothstep(.03,.006,abs(texture2D(uRuido,vPm.xy*.31+vPm.z*.27).a-.5))*smoothstep(.45,.6,p_);
vec3 m_=mix(diffuseColor.rgb,vec3(g_)*vec3(.98,1.04,.93),.7);m_=mix(m_,m_*vec3(.62,.46,.6),li_*.7);m_=mix(m_,m_*vec3(.42,.42,.52),ve_*.6);diffuseColor.rgb=mix(diffuseColor.rgb,m_,muerta_);seco_=muerta_*(1.-smoothstep(.55,.62,r_));grasa_=muerta_*smoothstep(.6,.68,r_);}}
/* cuero: el roce aclara y raspa los filos; se mide con la curvatura de la pieza */
if(cuero_>.01){float cu_=length(fwidth(vNm))/max(length(fwidth(vPm)),1e-4),ga_=cuero_*smoothstep(2.2,6.,cu_)*smoothstep(.35,.6,det_.a+.05);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.7+vec3(.03,.022,.015),ga_*.6);tr_+=ga_*.35;}
/* dril: costura lateral con su puntada doble y desgaste en la rodilla */
if(dril_>.01){float l_=abs(vRep.z+.1),co_=dril_*step(vRep.y,24.)*step(1.,vRep.y);co_*=smoothstep(3.6,4.2,abs(vRep.x));diffuseColor.rgb*=1.-co_*.45*smoothstep(.09,.03,l_);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.3,.14),co_*.7*smoothstep(.05,.02,abs(l_-.26))*step(.35,fract(vRep.y*2.6)));diffuseColor.rgb*=1.+dril_*.3*smoothstep(3.4,.6,length(vec2(vRep.y-12.5,abs(vRep.x)-2.8)))*step(.5,vRep.z);}
/* hebras del pelo: brillo que sigue el mechón */
#ifndef SIN_HEBRAS
if(pelo_>.01){float h_=texture2D(uRuido,vec2(vPm.x*2.6+vPm.z*2.1,vPm.y*.22)).a;diffuseColor.rgb*=1.+pelo_*(h_-.5)*1.1;}
#endif
#endif
diffuseColor.rgb*=1.+man_*(alt_-.55)*1.6+man_*(mugre_-.5)*.9;rug_=(alt_-.5)*.2+(mugre_-.5)*.3-(tr_-.5)*.8;
#ifdef VEHICULO
/* Cada acabado trae su propio detalle: escamas en la pintura, grano en el cuero, surcos en la goma, cepillado en el metal, polvo abajo y filos gastados */
{float luz_=step(1.001,max(vColor.r,max(vColor.g,vColor.b))),go_=step(.8,vMat.y)*step(vMat.x,.02),cu_=step(abs(vMat.y-.5),.02)*step(vMat.x,.02),pi_=step(abs(vMat.x-.4),.05)*step(abs(vMat.y-.24),.05),me_=step(.7,vMat.x)*step(.3,vMat.y),af_=length(fwidth(vPm)),cer_=1.-smoothstep(.02,.07,af_);
vec2 s_=dom_.x?vPm.zy:dom_.y?vPm.xz:vPm.xy;
if(luz_<.5){vec3 h_=vec3(azar_(floor(s_*48.)),azar_(floor(s_*48.)+19.),azar_(floor(s_*48.)+41.))-.5;pert_+=h_*.1*pi_*cer_;
float n1_=texture2D(uRuido,s_*.9).a,n2_=texture2D(uRuido,s_*.9+vec2(.012,0.)).a,n3_=texture2D(uRuido,s_*.9+vec2(0.,.012)).a;pert_+=vec3(n1_-n2_,n1_-n3_,n2_-n3_)*(cu_*3.2+go_*2.2)*cer_;
float ce_=texture2D(uRuido,vec2(s_.x*.16,s_.y*3.1)).a;rug_+=(ce_-.5)*.55*me_;diffuseColor.rgb*=1.+(ce_-.5)*.22*me_;
float cv_=length(fwidth(vNm))/max(af_,.004),fi_=smoothstep(1.6,5.,cv_)*smoothstep(.46,.66,texture2D(uRuido,s_*.31+.37).a)*(1.-go_)*(1.-cu_)*cer_;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.5,.49,.47),fi_*.38);
float po_=texture2D(uRuido,s_*.11).a,ba_=smoothstep(3.,.2,vPm.y)*smoothstep(.34,.74,po_)*(1.-uMojado*.6);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.29,.235,.175),ba_*(go_>.5?.34:.42));rug_-=ba_*.9;
diffuseColor.rgb*=1.-.74*vMat.z;}}
#endif
#ifdef SALA
/* Acabados de interior: el número que trae cada pieza dice qué dibujo lleva (ver acabados.js) */
{float k_=vMat.z;if(k_>.5){vec2 s_=dom_.x?vPm.xz:dom_.y?vPm.zy:vPm.xy;float af_=max(fwidth(s_.x),fwidth(s_.y));vec3 c0_=diffuseColor.rgb;
if(k_<1.5||k_>6.5||(k_>2.5&&k_<4.5)){float l_=k_<1.5?3.6:k_<3.5?1.5:k_<4.5?3.4:k_<7.5?8.:900.;vec2 t_=s_/l_,f_=fract(t_),e_=min(f_,1.-f_)*l_;float j_=smoothstep(.01,.045+af_*1.1,min(e_.x,e_.y)),g_=azar_(floor(t_)+7.);
if(k_>3.5&&k_<4.5){vec2 q_=abs(f_-.5);float d_=q_.x+q_.y,r_=length(q_),w_=.015+af_*.2;vec3 os_=c0_*vec3(.36,.34,.38),cl_=mix(c0_,vec3(.86,.8,.68),.75);c0_=mix(cl_,c0_,smoothstep(w_,-w_,d_-.46));c0_=mix(c0_,os_,smoothstep(w_,-w_,abs(r_-.3)-.035));c0_=mix(c0_,cl_,smoothstep(w_,-w_,d_-.25));c0_=mix(c0_,os_,smoothstep(w_,-w_,max(q_.x,q_.y)-.075));c0_=mix(c0_,os_,smoothstep(w_,-w_,.84-d_));}
c0_*=k_>6.5?1.:.92+.16*g_;j_=mix(j_,.9,smoothstep(.1,.5,af_/l_));diffuseColor.rgb=c0_*mix(k_>6.5?.72:.58,1.,j_);if(k_>6.5)brillo_=diffuseColor.rgb*.2;rug_-=(1.-j_)*1.4;}
else if(k_<2.5){float fi_=floor(s_.y/2.5),h_=azar_(vec2(fi_,3.)),x_p=s_.x/15.+h_*5.;vec2 f_=vec2(fract(x_p),fract(s_.y/2.5)),e_=min(f_,1.-f_)*vec2(15.,2.5);float g_=azar_(vec2(fi_,floor(x_p)+2.)),v_=texture2D(uRuido,vec2(s_.x*.035+g_*3.,s_.y*.42+g_)).a,j_=mix(smoothstep(.01,.06+af_*1.3,min(e_.x,e_.y)),.9,smoothstep(.25,1.,af_));diffuseColor.rgb=c0_*(.74+.4*g_)*(.72+.56*v_)*mix(.4,1.,j_);rug_+=(v_-.5)*.3-(1.-j_);}
else if(k_<5.5){vec2 q_=dom_.x?s_.yx:s_;float v_=texture2D(uRuido,vec2(q_.x*.5,q_.y*.045)).a,a_=.5+.5*sin(q_.x*7.+v_*16.);diffuseColor.rgb=c0_*(.68+.46*v_+.16*a_);rug_+=(v_-.5)*.35;}
else{float t_=sin(s_.x*52.)*sin(s_.y*52.)*(1.-smoothstep(.02,.06,af_)),v_=texture2D(uRuido,s_*.11).a;diffuseColor.rgb=c0_*(1.+t_*.1)*(.84+.32*v_);}}}
#endif
#ifdef OXIDO
{/* óxido: lo que se ve ya no es metal, es una costra naranja y áspera */vec4 o_=texture2D(uOxido,qd_*.55+.2);float z_o=texture2D(uRuido,qd_*.13+vPm.y*.02).a;ox_=smoothstep(.02,.16,uCuantoOx+(z_o-.5)*.9-o_.a*.75+.1);
diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.16,.06,.025),vec3(.42,.17,.055),smoothstep(.15,.6,o_.a+z_o*.3)),ox_*.85);}
#endif
#ifdef MURO
{/* Paredes de Villeta: escurridos bajo el alero, humedad y musgo en el zócalo, y pañete caído que deja ver el ladrillo */
float mu_=MASCARA_,lat_=dom_.y?vPm.z:vPm.x;vec2 pl_=vec2(lat_,vPm.y);float a_=texture2D(uRuido,vec2(lat_*.021+vWm.x*.0007,vPm.y*.0028)).a,m1_=texture2D(uRuido,pl_*.0135+floor(vWm.xz*.02)*.13).a,m2_=texture2D(uRuido,pl_*.052).a;
diffuseColor.rgb*=1.-mu_*.34*smoothstep(.48,.78,a_)*smoothstep(2.,24.,vPm.y);diffuseColor.rgb*=1.+mu_*(m2_-.5)*.22;
float hu_=mu_*smoothstep(11.,0.,vPm.y+(m2_-.5)*13.);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.52,.56,.42),hu_*.8);
float ro_=mu_*smoothstep(.69,.715,m1_*.72+m2_*.28)*step(abs(vNm.y),.5);if(ro_>0.){vec4 l_=texture2D(uLadri,pl_*vec2(.055,.05));diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.42,.38,.33),vec3(.56,.27,.18)*(.75+m2_*.5),smoothstep(.25,.5,l_.a)),ro_);vec2 g_=(l_.xy*2.-1.)*2.2;nx_.xy=mix(nx_.xy,g_,ro_);nz_.xy=mix(nz_.xy,g_,ro_);rug_+=ro_*.12;}
float gr_=abs(texture2D(uRuido,pl_*.021+.4).a-.5);diffuseColor.rgb*=1.-mu_*.4*smoothstep(.011,.002,gr_)*smoothstep(.5,.62,m1_);}
#endif
#ifdef CHARCOS
{/* Calles: grietas, parches de reparación, aceite y huellas de llanta */
float c1_=texture2D(uRuido,vWm.xz*.0112).a,c2_=texture2D(uRuido,vWm.zx*.031+.3).a,pa_=texture2D(uRuido,floor(vWm.xz*.045)*.173).a;
float gr_=smoothstep(.02,.003,abs(c1_-.5+(c2_-.5)*.18))*smoothstep(.42,.6,c2_);diffuseColor.rgb*=1.-gr_*.55;rug_+=gr_*.2;
diffuseColor.rgb*=mix(1.,.72,smoothstep(.62,.66,pa_)*smoothstep(.02,.06,min(fract(vWm.x*.045),fract(vWm.z*.045))));diffuseColor.rgb*=1.-.3*smoothstep(.62,.8,c2_*.6+c1_*.4);
charco_=smoothstep(.75-uMojado*.29,.83-uMojado*.24,texture2D(uRel,vWm.xz*.0031).a+c1_*.12-.04)*step(.9,vNm.y)*step(.02,uMojado+.3);diffuseColor.rgb*=mix(1.,.5,charco_);}
#endif
pert_=(vec3(0.,nx_.y,nx_.x)*b_.x+vec3(ny_.x,0.,ny_.y)*b_.y+vec3(nz_.x,nz_.y,0.)*b_.z)*fue_*(1.-charco_*.97);
/* lluvia: todo lo que mira al cielo se oscurece y brilla */
#if defined(ENTIDAD)&&!defined(PELAJE)
humedo_=uMojado*.45;
#else
humedo_=uMojado*smoothstep(.1,.7,vNm.y);
#endif
diffuseColor.rgb*=1.-humedo_*.34*(1.-charco_);
#ifdef CHARCOS
if(uLluvia>.02&&charco_>.05){vec2 r_=gotas_(vWm.xz*.42,uTiempo)*uLluvia*charco_*.35;pert_.xz+=r_;}
#endif
}`).replace('#include <roughnessmap_fragment>',`float roughnessFactor=roughness;
#ifdef PBR_VERTICE
if(vMat.y>.001)roughnessFactor=vMat.y;
#endif
#ifdef CUERPO
roughnessFactor=mix(roughnessFactor,.5,max(piel_,muerta_));roughnessFactor=mix(roughnessFactor,.36,grasa_);roughnessFactor=mix(roughnessFactor,muerta_>.5?.92:.62,seco_);roughnessFactor=mix(roughnessFactor,.24,sudor_*.75);if(muerta_>.5)roughnessFactor=mix(roughnessFactor,.2,grasa_);roughnessFactor=mix(roughnessFactor,.44,pelo_);roughnessFactor=mix(roughnessFactor,.46,cuero_);if(vTipo>3.5)roughnessFactor=vTipo>4.5?.28:.06;
#endif
/* mapa de rugosidad: lo alto está pulido por el roce, lo hundido guarda polvo */
roughnessFactor=clamp(roughnessFactor*(1.-rug_*1.3),.045,1.);roughnessFactor=mix(roughnessFactor,.94,ox_);roughnessFactor=mix(roughnessFactor,roughnessFactor*.42,humedo_);roughnessFactor=mix(roughnessFactor,.05,charco_);`).replace('#include <metalnessmap_fragment>',`float metalnessFactor=metalness;
#ifdef PBR_VERTICE
metalnessFactor=vMat.x;
#endif
#ifdef CUERPO
if(vTipo>4.5)metalnessFactor=1.;
#endif
metalnessFactor*=1.-ox_;`).replace('#include <normal_fragment_maps>',`{vec3 n_=normalize(vNm)+pert_;
#ifdef REL_MUNDO
n_=mat3(viewMatrix)*n_;
#else
n_=vRm*n_;
#endif
#ifdef REPOSO
n_=normalize(vNormal)+vec3(pert_.xy,0.)*.7;
#endif
normal=normalize(n_);
#if defined(DOUBLE_SIDED)&&!defined(FOLLAJE)
normal*=faceDirection;
#endif
}`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
#ifdef NOCTURNO
brillo_*=uNoche;
#ifdef MURO
/* mapa emisivo de las ventanas: persianas, cortinas y luz desigual del cuarto */
if(brillo_.r>0.){float l_=abs(vNm.x)>.5?vPm.z:vPm.x;brillo_*=(.3+1.5*texture2D(uRuido,vec2(l_*.045+vWm.x*.003,vPm.y*.03)).a)*(.72+.28*smoothstep(.2,.3,fract(vPm.y*.72)))*(.9+.1*sin(uTiempo*3.+vWm.x));}
#endif
#endif
totalEmissiveRadiance+=brillo_;
vec3 v_=isOrthographic?vec3(0.,0.,1.):normalize(vViewPosition);
#ifdef ENTIDAD
/* contraluz: Fresnel que recorta la silueta con el color del cielo */
{float f_=pow(1.-saturate(dot(normal,v_)),3.);vec3 n_=inverseTransformDirection(normal,viewMatrix);totalEmissiveRadiance+=uContraluz*f_*(.35+.65*saturate(n_.y*.6+.4+dot(n_,uSol)*.3))*(.25+diffuseColor.rgb)*(1.-humedo_*.3);}
#endif
#ifdef CHARCOS
if(charco_>.02&&uConRef>.5){vec4 r_=uMatRef*vec4(vWm,1.);vec2 p_=r_.xy/r_.w+pert_.xz*.12;float f_=.1+.9*pow(1.-saturate(dot(normal,v_)),4.);totalEmissiveRadiance+=texture2D(uReflejo,p_).rgb*f_*2.2*charco_;}
#endif
#if defined(CAUSTICAS)||defined(ENTIDAD)
{float s_=0.;
#ifdef CAUSTICAS
s_=smoothstep(.9,.0,abs(vNm.y-1.))*.5;
#endif
#ifdef ENTIDAD
s_=uAgua.y*smoothstep(uAgua.x+5.,uAgua.x-1.,vWm.y);
#endif
if(s_>.01)totalEmissiveRadiance+=caustica_(uRuido,vWm.xz*2.4+vWm.y*.8,uTiempo)*s_*(uColSol*.55+uContraluz*.5)*diffuseColor.rgb;}
#endif
#ifdef CUERPO
/* mira térmica: de frente más caliente que en los bordes */
if(uCalor>.5)totalEmissiveRadiance=vec3(16.+40.*pow(saturate(dot(normal,v_)),1.8))*(.72+.28*smoothstep(-6.,9.,vPm.y));
#endif`);
  /* barniz: segunda capa transparente que refleja el cielo sobre la pintura, y rincones que no reciben reflejo */if(vehiculo)sh.fragmentShader=sh.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
{float oc_=1.-.8*vMat.z;reflectedLight.indirectSpecular*=oc_;reflectedLight.indirectDiffuse*=oc_;
#if defined(USE_ENVMAP)&&defined(ENVMAP_TYPE_CUBE_UV)
float pi_=step(abs(vMat.x-.4),.05)*step(abs(vMat.y-.24),.05);if(pi_>.5){vec3 nb_=normalize(vRm*normalize(vNm));float f_=.04+.96*pow(1.-saturate(dot(geometry.viewDir,nb_)),5.);reflectedLight.indirectSpecular+=getLightProbeIndirectRadiance(geometry.viewDir,nb_,.06,maxMipLevel)*f_*1.15*oc_*(1.-saturate(-rug_)*.8);}
#endif
}`)};
 mat.customProgramCacheKey=()=>'v'+D.join();return mat
}
/* superficie(color): material PBR. brillo (0-90) se traduce a rugosidad; env activa los reflejos del cielo. */
const rugosidad=b=>Math.min(.96,Math.pow(2/(b+2),.25)*1.35);
function superficie(color,op={},extra={}){const{brillo=12,metal=0,...o}=op;return vestir(new THREE.MeshStandardMaterial({color,roughness:rugosidad(brillo),metalness:metal,...extra}),o)}
/* M(color): material compartido por color; el tipo de relieve se deduce del uso que ya tenía cada tono. */
const tipoPorColor={'#a8482c':'teja','#8a3b28':'teja','#b5654a':'ladrillo','#a0522d':'ladrillo','#7a3b22':'ladrillo','#9a6a58':'ladrillo','#6b4024':'madera','#8a5a2b':'madera','#5a3418':'madera','#5a341c':'madera','#4a2c14':'madera','#5a7a5a':'madera','#6d6a5c':'piedra','#c9c2b4':'piedra','#376b2c':'hoja','#4f8a3a':'hoja','#e2ad22':'metal','#286d4b':'metal','#378e62':'metal'};
const escalaTipo={estuco:.045,teja:.05,ladrillo:.1,madera:.08,piedra:.03,hoja:.07,metal:.08,hierba:.03,asfalto:.03,tela:.3,piel:.3};
const mats={},M=col=>{if(mats[col])return mats[col];const t_=tipoPorColor[col]||'estuco',op={tipo:t_,esc:escalaTipo[t_],fue:.8,man:.4,brillo:t_=='metal'?50:10,muro:t_=='estuco',musgo:t_=='piedra',oxido:t_=='metal'?.15:0,brote:t_=='hoja'?'#d8f060':null},m=mats[col]=superficie(col,op);m.tipoFijo=t_;m.opFijo=op;return m};
/* Materiales de piezas con color por vértice. */
const pieza_=(rug,metal,env,o)=>vestir(new THREE.MeshStandardMaterial({vertexColors:true,metalness:metal,roughness:rug}),{oculta:false,env,...o});
const matMetal=pieza_(.36,.82,1.1,{tipo:'cepillado',esc:.5,fue:.25,man:.12}),matMate=pieza_(.72,0,.45,{tipo:'madera',esc:.16,fue:.4,man:.35});
/* Vehículos y objetos con metal, rugosidad y pintura distintos en cada pieza: un solo dibujo por vehículo */
const matVehiculo=pieza_(.5,0,1,{tipo:'estuco',esc:.3,fue:.05,man:.12,porVertice:true,vehiculo:true});
const matAbandonado=superficie('#ffffff',{tipo:'metal',oxido:.42,esc:.05,fue:.25,man:1.1,porVertice:true,vehiculo:true,env:.5},{vertexColors:true});
const matQuemado=pieza_(.95,0,.2,{tipo:'piedra',esc:.12,fue:.9,man:.8});matQuemado.color.set('#241c17');
/* Personajes: la misma piel y ropa, con huesos o sin ellos (miembros sueltos) */
const opCuerpo={cuerpo:true,tipo:'tela',esc:.55,fue:.62,man:.38,env:.28},matCuerpo=pieza_(.86,0,.28,opCuerpo),matCuerpoSuelto=pieza_(.86,0,.28,opCuerpo);matCuerpo.skinning=true;
/* Tela simulada: el relieve usa la posición de reposo de cada hilo */
const matTela=vestir(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,side:THREE.DoubleSide}),{oculta:false,tipo:'tela',esc:.9,fue:.7,man:.35,reposo:true,env:.25});
const matCasa=superficie('#ffffff',{tipo:'estuco',esc:.045,fue:.9,man:.42,nocturno:true,muro:true,porVertice:true},{vertexColors:true});
const matTeja=superficie('#ffffff',{tipo:'teja',esc:.07,fue:1.4,man:.6},{vertexColors:true});
const matHoja=superficie('#ffffff',{tipo:'hoja',esc:.07,fue:1.1,man:.7,brote:'#d8f060',viento:true,brillo:14},{vertexColors:true});
const matUtil=superficie('#ffffff',{tipo:'metal',esc:.12,fue:.5,man:.55,nocturno:true,brillo:40,oxido:.12},{vertexColors:true});
