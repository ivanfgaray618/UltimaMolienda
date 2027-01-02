/* Posproceso propio (sin dependencias): escena en HDR → oclusión ambiental + luz rebotada → niebla volumétrica →
   composición → bloom emisivo → lente (profundidad de campo y desenfoque de movimiento) → ACES y suavizado. */
const G2=R.capabilities.isWebGL2,HDR=G2&&!!(R.getContext().getExtension('EXT_color_buffer_float')||R.getContext().getExtension('EXT_color_buffer_half_float'));
const tipoRT=HDR?THREE.HalfFloatType:THREE.UnsignedByteType,opRT={type:tipoRT,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter};
let anchoRT=0,altoRT=0;let rtEscena=null,rtNiebla=null,rtAO=null,rtAO2=null,rtMezcla=null,rtLente=null,rtReflejo=null;const rtBloom=[],NIVELES=5;
const camPlana=new THREE.OrthographicCamera(-1,1,1,-1,0,1),triangulo=new THREE.Mesh(new THREE.BufferGeometry(),null),escPlana=new THREE.Scene();
triangulo.geometry.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));triangulo.frustumCulled=false;escPlana.add(triangulo);
const pase=(uniforms,fragmentShader)=>new THREE.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;\n'+fragmentShader});
function pintar(mat,destino){triangulo.material=mat;R.setRenderTarget(destino);R.render(escPlana,camPlana)}
/* --- Niebla: recorre el rayo y suma lo que dispersa cada luz. Usa el mapa de alturas para pegarse al relieve
   y el mapa de sombras del sol o la luna para dibujar los haces. --- */
let texAlturas=new THREE.DataTexture(new Uint16Array(4),1,1,THREE.RedFormat,THREE.HalfFloatType);texAlturas.needsUpdate=true;
/* Dos canales: altura del suelo y humedad (1 sobre el río, 0 a 200 unidades), para que la niebla se junte en el agua. */
function humedadDe(x,z){let d2=4e4;for(const [,q] of MAPA.agua)for(let i=1;i<q.length;i++){const [ax,az]=q[i-1],dx=q[i][0]-ax,dz=q[i][1]-az,f=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1))),u=x-ax-dx*f,v=z-az-dz*f;d2=Math.min(d2,u*u+v*v)}const h=1-Math.sqrt(d2)/200;return h*h*(3-2*h)}
alActualizarTerreno(()=>{if(!alturasTerreno||!G2)return;const d=new Uint16Array(TNX*TNZ*2),a=THREE.DataUtils.toHalfFloat,/* la humedad cambia despacio: se calcula en una malla cuatro veces más gruesa y se interpola */M=Math.ceil((TNX-1)/4)+1,MZ=Math.ceil((TNZ-1)/4)+1,h=new Float32Array(M*MZ);for(let i=0;i<h.length;i++)h[i]=humedadDe(MX0+i%M*PASO_T*4,MZ0+(i/M|0)*PASO_T*4);
 for(let i=0;i<TNX*TNZ;i++){const x=i%TNX/4,y=(i/TNX|0)/4,x0=Math.min(M-2,x|0),y0=Math.min(MZ-2,y|0),u=x-x0,v=y-y0,j=y0*M+x0;d[i*2]=a(alturasTerreno[i]);d[i*2+1]=a((h[j]*(1-u)+h[j+1]*u)*(1-v)+(h[j+M]*(1-u)+h[j+M+1]*u)*v)}
 texAlturas=new THREE.DataTexture(d,TNX,TNZ,THREE.RGFormat,THREE.HalfFloatType);texAlturas.internalFormat='RG16F';texAlturas.minFilter=texAlturas.magFilter=THREE.LinearFilter;texAlturas.needsUpdate=true;uNiebla.tAlt.value=texAlturas});
const NL=N_LUCES+1;
const uNiebla={tRuido:{value:relieve('nube')},tProf:{value:null},tAlt:{value:texAlturas},tSombra:{value:null},mSombra:{value:new THREE.Matrix4()},conSombra:{value:0},inv:{value:new THREE.Matrix4()},ojo:{value:new THREE.Vector3()},orto:{value:0},tiempo:UNI.tiempo,densidad:{value:1},
 color:{value:colorNiebla},ambiente:{value:.6},sol:{value:SOL},colSol:UNI.colorSol,luzPos:{value:Array.from({length:NL},()=>new THREE.Vector4())},luzCol:{value:Array.from({length:NL},()=>new THREE.Vector3())},
 faroP:{value:new THREE.Vector3()},faroD:{value:new THREE.Vector3(0,0,1)},faroC:{value:new THREE.Vector3()},cuadro:{value:0}};
const matNiebla=pase(uNiebla,`#include <common>
#include <packing>
uniform sampler2D tProf,tAlt,tSombra,tRuido;uniform mat4 inv,mSombra;uniform vec3 ojo,color,sol,colSol,faroP,faroD,faroC;uniform float orto,tiempo,densidad,ambiente,conSombra,cuadro;
uniform vec4 luzPos[${NL}];uniform vec3 luzCol[${NL}];
/* Ruido 3D barato: dos lecturas de una textura desplazadas según la altura */
float rv(vec3 p){return mix(texture2D(tRuido,p.xz*.035+p.y*.021).a,texture2D(tRuido,p.zx*.031-p.y*.027+.37).a,.5);}
void main(){float z=texture2D(tProf,u).x;vec4 a=inv*vec4(u*2.-1.,z*2.-1.,1.),b=inv*vec4(u*2.-1.,-1.,1.);vec3 fin=a.xyz/a.w,ini=b.xyz/b.w;
 vec3 d=fin-ini;float L=length(d);d/=L;float tramo=orto>.5?min(L,170.):min(L,520.),t0=orto>.5?L-tramo:0.;
 const int N=PASOS;float paso=tramo/float(N),j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 float T=1.;vec3 s=vec3(0.);
 for(int i=0;i<N;i++){vec3 q=ini+d*(t0+paso*(float(i)+j));vec2 sh=texture2D(tAlt,((q.xz-vec2(${MX0}.,${MZ0}.))/${PASO_T}.+.5)/vec2(${TNX}.,${TNZ}.)).rg;float h=max(q.y-sh.x,0.);
  float n=rv(q*.022+vec3(tiempo*.12,0.,tiempo*.07))*.65+rv(q*.06-vec3(tiempo*.1,tiempo*.05,0.))*.35;
  float den=densidad*(.0004+(.0095+.03*sh.y)*exp(-h*(.075-.03*sh.y))*smoothstep(.32-.2*sh.y,.68,n));
  float lum=1.;
  if(conSombra>.5){vec4 m=mSombra*vec4(q,1.);m.xyz/=m.w;if(all(greaterThan(m.xyz,vec3(0.)))&&all(lessThan(m.xyz,vec3(1.))))lum=step(m.z-.002,unpackRGBAToDepth(texture2D(tSombra,m.xy)));}
  float g=pow(max(dot(d,sol),0.),4.);vec3 luz=color*ambiente+colSol*lum*(.22+g*.9);
  for(int k=0;k<${NL};k++){vec3 e=luzPos[k].xyz-q;float x=max(1.-dot(e,e)*luzPos[k].w,0.);luz+=luzCol[k]*x*x*x*1.15;}
  vec3 e=q-faroP;float le=length(e),c=dot(e/le,faroD);luz+=faroC*smoothstep(.87,.97,c)*max(1.-le/210.,0.)*smoothstep(2.,26.,le);
  float ab=exp(-den*paso);s+=T*(1.-ab)*luz;T*=ab;}
 gl_FragColor=vec4(s,T);}`);
matNiebla.defines={PASOS:12};let divNiebla=2;
function pasosNiebla(n,div){if(matNiebla.defines.PASOS!=n){matNiebla.defines.PASOS=n;matNiebla.needsUpdate=true}if(div!=divNiebla){divNiebla=div;anchoRT=0}}
/* --- Bloom: se extrae lo que supera el umbral, se reduce en pirámide y se vuelve a subir sumando. --- */
const uBaja={t:{value:null},px:{value:new THREE.Vector2()},umbral:{value:0}},matBaja=pase(uBaja,`uniform sampler2D t;uniform vec2 px;uniform float umbral;
vec3 m(vec2 o){vec3 c=min(texture2D(t,u+o*px).rgb,vec3(12.));if(umbral>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(umbral*.82,umbral*1.35,l);c/=1.+l*.08;}return c;}
void main(){gl_FragColor=vec4(m(vec2(0.))*.25+(m(vec2(-1.,-1.))+m(vec2(1.,-1.))+m(vec2(-1.,1.))+m(vec2(1.,1.)))*.125+(m(vec2(-2.,0.))+m(vec2(2.,0.))+m(vec2(0.,2.))+m(vec2(0.,-2.)))*.0625,1.);}`);
const uSube={t:{value:null},t2:{value:null},px:{value:new THREE.Vector2()}},matSube=pase(uSube,`uniform sampler2D t,t2;uniform vec2 px;
void main(){vec3 c=texture2D(t,u).rgb*.25;c+=(texture2D(t,u+vec2(px.x,0.)).rgb+texture2D(t,u-vec2(px.x,0.)).rgb+texture2D(t,u+vec2(0.,px.y)).rgb+texture2D(t,u-vec2(0.,px.y)).rgb)*.125;
c+=(texture2D(t,u+px).rgb+texture2D(t,u-px).rgb+texture2D(t,u+vec2(px.x,-px.y)).rgb+texture2D(t,u+vec2(-px.x,px.y)).rgb)*.0625;gl_FragColor=vec4(c*.85+texture2D(t2,u).rgb,1.);}`);
/* --- Oclusión ambiental y luz rebotada (GI en espacio de pantalla): se mira alrededor de cada punto; lo que lo
   encierra le quita luz del cielo y a la vez le presta su color. rgb = rebote, a = luz que llega. --- */
const uAO={t:{value:null},tProf:{value:null},inv:uNiebla.inv,px:{value:new THREE.Vector2()},esc:{value:new THREE.Vector2()},orto:uNiebla.orto,cuadro:uNiebla.cuadro,ojo:uNiebla.ojo},matAO=pase(uAO,`uniform sampler2D t,tProf;uniform mat4 inv;uniform vec2 px,esc;uniform float orto,cuadro;uniform vec3 ojo;
vec3 P(vec2 q){vec4 a=inv*vec4(vec3(q,texture2D(tProf,q).x)*2.-1.,1.);return a.xyz/a.w;}
void main(){float z=texture2D(tProf,u).x;if(z>.99999){gl_FragColor=vec4(0.,0.,0.,1.);return;}vec3 p=P(u);
 vec3 r=P(u+vec2(px.x,0.))-p,l=p-P(u-vec2(px.x,0.)),a=P(u+vec2(0.,px.y))-p,b=p-P(u-vec2(0.,px.y));vec3 n=normalize(cross(dot(r,r)<dot(l,l)?r:l,dot(a,a)<dot(b,b)?a:b));
 float R=9.,g=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),lejos=orto>.5?1.:max(distance(p,ojo),4.);vec2 rad=min(esc*R/lejos,vec2(.16));float o=0.;vec3 gi=vec3(0.);
 for(int i=0;i<MUESTRAS;i++){float f=(float(i)+.5)/float(MUESTRAS),q=float(i)*2.39996+g;vec2 w=u+vec2(cos(q),sin(q))*rad*(f*f*.9+.03);vec3 d=P(w)-p;float d2=dot(d,d)+1e-4,c=max(dot(n,d)/sqrt(d2)-.12,0.),k=max(1.-d2/(R*R),0.);o+=c*k;gi+=min(texture2D(t,w).rgb,vec3(1.6))*c*(.35+.65*k)*step(d2,R*R*6.);}
 gl_FragColor=vec4(gi/float(MUESTRAS)*1.5,pow(clamp(1.-o/float(MUESTRAS)*2.1,0.,1.),1.25));}`);matAO.defines={MUESTRAS:10};
const uLimpia={t:{value:null},tProf:{value:null},paso:{value:new THREE.Vector2()},plano:{value:new THREE.Vector4()}},matLimpia=pase(uLimpia,`uniform sampler2D t,tProf;uniform vec2 paso;uniform vec4 plano;
float D(vec2 q){float z=texture2D(tProf,q).x;return plano.z>.5?mix(plano.x,plano.y,z):plano.x*plano.y/(plano.y-z*(plano.y-plano.x));}
void main(){float d=D(u),s=1.;vec4 c=texture2D(t,u);for(int i=-3;i<=3;i++){if(i==0)continue;vec2 q=u+paso*float(i);float w=exp(-abs(D(q)-d)*(plano.z>.5?.5:14./d));c+=texture2D(t,q)*w;s+=w;}gl_FragColor=c/s;}`);
/* --- Composición: oclusión, rebote y niebla sobre la escena --- */
const uMezcla={t:{value:null},ao:{value:null},niebla:{value:null},px:{value:new THREE.Vector2()},conAO:{value:1},conNiebla:{value:1}},matMezcla=pase(uMezcla,`uniform sampler2D t,ao,niebla;uniform vec2 px;uniform float conAO,conNiebla;
void main(){vec3 c=texture2D(t,u).rgb;
 if(conAO>.5){vec4 a=texture2D(ao,u);float m=max(c.r,max(c.g,c.b));vec3 tono=c/(m+.12);c*=mix(a.a,1.,smoothstep(.9,2.,m));c+=a.rgb*tono*1.1;}
 if(conNiebla>.5){vec4 f=vec4(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)f+=texture2D(niebla,u+px*1.6*vec2(float(i),float(j)));f/=9.;c=c*f.a+f.rgb;}
 gl_FragColor=vec4(c,1.);}`);
/* --- Lente: profundidad de campo y desenfoque de movimiento en una sola pasada. La velocidad de cada píxel sale de
   comparar su posición en el mundo con la cámara del fotograma anterior; el jugador y su vehículo quedan nítidos. --- */
const uLente={t:{value:null},tProf:{value:null},inv:uNiebla.inv,previa:{value:new THREE.Matrix4()},jug:UNI.jugador,radioJ:{value:6},plano:uLimpia.plano,foco:{value:60},abre:{value:0},rango:{value:20},mov:{value:0},asp:{value:1.77},cuadro:uNiebla.cuadro},matLente=pase(uLente,`uniform sampler2D t,tProf;uniform mat4 inv,previa;uniform vec3 jug;uniform vec4 plano;uniform float foco,abre,rango,mov,asp,cuadro,radioJ;
float D(float z){return plano.z>.5?mix(plano.x,plano.y,z):plano.x*plano.y/(plano.y-z*(plano.y-plano.x));}
float K(float d){float e=max(abs(d-foco)-rango,0.);return abre*(plano.z>.5?min(e/90.,1.):min(e/d*1.5,1.));}
void main(){float z=texture2D(tProf,u).x,d=D(z),k=K(d);vec3 c=texture2D(t,u).rgb;vec2 v=vec2(0.);
 if(mov>0.){vec4 w=inv*vec4(vec3(u,z)*2.-1.,1.);w/=w.w;vec4 q=previa*w;v=(u-(q.xy/q.w*.5+.5))*mov*smoothstep(radioJ,radioJ*1.6,distance(w.xyz*vec3(1.,.7,1.),jug*vec3(1.,.7,1.)));float l=length(v);if(l>.035)v*=.035/l;}
 if(k<.0006&&dot(v,v)<6e-7){gl_FragColor=vec4(c,1.);return;}
 float g=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),s=1.,j=g/6.2832;c=min(c,vec3(9.));
 for(int i=0;i<12;i++){float f=(float(i)+.5)/12.,a=float(i)*2.39996+g;vec2 q=u+vec2(cos(a)/asp,sin(a))*sqrt(f)*k+v*((float(i)+j)/12.-.5);float e=D(texture2D(tProf,q).x),r=K(e),m=e>d-2.?1.:clamp(r/max(k,1e-5),0.,1.);m=max(m,dot(v,v)>1e-6?.6:.02);c+=min(texture2D(t,q).rgb,vec3(9.))*m;s+=m;}
 gl_FragColor=vec4(c/s,1.);}`);
/* --- Final: bloom, curva fílmica ACES, tinte frío en sombras y viñeta. --- */
const uFinal={t:{value:null},bloom:{value:null},pt:{value:new THREE.Vector2()},cuadro:uNiebla.cuadro,dolor:{value:0},noche:UNI.noche,conBloom:{value:1},conSuave:{value:1},exposicion:{value:1},visor:{value:0},estilo:{value:0}};
const matFinal=pase(uFinal,`uniform sampler2D t,bloom;uniform vec2 pt;uniform float cuadro,dolor,noche,conBloom,conSuave,exposicion,visor,estilo;
/* FXAA compacto; la luminancia se comprime para que los brillos HDR no rompan la detección de bordes */
float lu(vec3 c){float l=dot(c,vec3(.299,.587,.114));return l/(1.+l);}
vec3 suave(){vec3 m=texture2D(t,u).rgb;vec3 a3=texture2D(t,u+vec2(-1.,-1.)*pt).rgb,b3=texture2D(t,u+vec2(1.,-1.)*pt).rgb,c3=texture2D(t,u+vec2(-1.,1.)*pt).rgb,d3=texture2D(t,u+pt).rgb;float a=lu(a3),b=lu(b3),c=lu(c3),d=lu(d3),e=lu(m);
 float mn=min(e,min(min(a,b),min(c,d))),mx=max(e,max(max(a,b),max(c,d)));/* lejos de un borde se afila con las mismas muestras: texturas nítidas sin lecturas de más */if(mx-mn<max(.02,mx*.09))return max(m+(m-.25*(a3+b3+c3+d3))*.4,0.);
 vec2 r=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float q=1./(min(abs(r.x),abs(r.y))+max((a+b+c+d)*.03,.004));r=clamp(r*q,-6.,6.)*pt;
 vec3 A=.5*(texture2D(t,u-r*.1667).rgb+texture2D(t,u+r*.1667).rgb),B=A*.5+.25*(texture2D(t,u-r*.5).rgb+texture2D(t,u+r*.5).rgb);float l=lu(B);return l<mn||l>mx?A:B;}
/* ACES (ajuste de Stephen Hill). Los colores del juego están en espacio gamma: se pasan a lineal y se devuelven. */
vec3 aces(vec3 c){c=pow(max(c,0.),vec3(2.2))*exposicion;c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.432951)+.238081);c=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c;return pow(clamp(c,0.,1.),vec3(.4545));}
void main(){vec2 c_=u-.5;vec3 c=conSuave>.5?suave():texture2D(t,u).rgb;
 if(dolor>.01){vec2 o=c_*dolor*.012;c.r=texture2D(t,u+o).r;c.b=texture2D(t,u-o).b;}
 if(conBloom>.5)c+=texture2D(bloom,u).rgb*.3;
 if(visor>1.5){/* tubo intensificador: verde, grano y luces que revientan */vec3 n_=conSuave>.5?suave():texture2D(t,u).rgb;float l=dot(n_,vec3(.35,.5,.15)),g_=fract(sin(dot(floor(gl_FragCoord.xy/1.5)+cuadro*7.,vec2(12.9898,78.233)))*43758.5453);l=1.-exp(-l*mix(9.,4.2,noche));l+=dot(texture2D(bloom,u).rgb,vec3(.3))*.8;l*=.95+g_*.1;gl_FragColor=vec4(vec3(.42,1.,.36)*l*l*.75+vec3(.5)*smoothstep(.85,1.4,l),1.);return;}
 if(visor>.5){/* térmica: los cuerpos llegan con un brillo imposible para el resto de la escena */vec3 n_=texture2D(t,u).rgb;float k=max(n_.r,max(n_.g,n_.b)),h=clamp((k-12.)/44.,0.,1.),l=pow(clamp(dot(n_,vec3(.33)),0.,1.),.7)*.3*(1.-step(9.,k)),q=max(l,step(9.,k)*(.42+.6*h));q+=(fract(sin(dot(gl_FragCoord.xy+cuadro,vec2(12.9898,78.233)))*43758.5453)-.5)*.03;
  vec3 f=mix(vec3(.02,.01,.07),vec3(.28,.05,.42),smoothstep(0.,.32,q));f=mix(f,vec3(.93,.28,.12),smoothstep(.32,.62,q));f=mix(f,vec3(1.,.78,.2),smoothstep(.6,.82,q));f=mix(f,vec3(1.,.99,.9),smoothstep(.82,1.,q));gl_FragColor=vec4(f,1.);return;}
 float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,mix(1.,.88,noche));c+=vec3(-.012,.004,.014)*(1.-smoothstep(0.,.45,l));c=aces(c);
 if(estilo<-.01){/* día: dorado, lavado y con contraste */float w=-estilo,g=dot(c,vec3(.299,.587,.114));vec3 d=mix(vec3(g),c,.7)*vec3(1.13,1.03,.79);d=mix(d,d*d*(3.-2.*d),.6);d+=vec3(.05,.03,0.)*smoothstep(.55,1.,g);c=mix(c,d,w*.85);}
 else if(estilo>.01){/* noche: sombras petróleo y neón encendido */float g=dot(c,vec3(.299,.587,.114));vec3 d=mix(vec3(g),c,1.22);d=mix(d*vec3(.68,.96,1.16)+vec3(0.,.008,.022),d*vec3(1.05,1.,.97),smoothstep(.2,.8,g));d=mix(d,d*d*(3.-2.*d),.38);c=mix(c,max(d,0.),estilo*.9);}
 c*=1.-dot(c_,c_)*mix(.5,.85,noche);/* tramado fijo de un solo nivel de color: evita las franjas del cielo y no se mueve, así nada parece lluvia */c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;
 gl_FragColor=vec4(max(c,0.),1.);}`);
function prepararPost(w,h){if(w==anchoRT&&h==altoRT)return;anchoRT=w;altoRT=h;
 for(const r of[rtEscena,rtNiebla,rtAO,rtAO2,rtMezcla,rtLente,rtReflejo,...rtBloom])if(r)r.dispose();rtBloom.length=0;
 const sinProf={...opRT,depthBuffer:false},mitad=n=>Math.ceil(n/2);
 /* Sin MSAA: resolver la profundidad multimuestra es lentísimo en ANGLE/D3D11. El suavizado va en el pase final. */
 rtEscena=new THREE.WebGLRenderTarget(w,h,opRT);rtEscena.depthTexture=new THREE.DepthTexture(w,h,THREE.UnsignedIntType);
 rtNiebla=new THREE.WebGLRenderTarget(Math.ceil(w/divNiebla),Math.ceil(h/divNiebla),sinProf);
 rtAO=new THREE.WebGLRenderTarget(mitad(w),mitad(h),sinProf);rtAO2=new THREE.WebGLRenderTarget(mitad(w),mitad(h),sinProf);rtMezcla=new THREE.WebGLRenderTarget(w,h,sinProf);rtLente=new THREE.WebGLRenderTarget(w,h,sinProf);
 rtReflejo=new THREE.WebGLRenderTarget(Math.ceil(w/3),Math.ceil(h/3),opRT);UNI.reflejo.value=rtReflejo.texture;
 for(let i=0,a=w,b=h;i<NIVELES;i++){a=Math.max(2,a>>1);b=Math.max(2,b>>1);rtBloom.push([0,1].map(()=>new THREE.WebGLRenderTarget(a,b,sinProf)))}
 for(const r of rtBloom)r.dispose=()=>r.forEach(x=>x.dispose())}
const postListo=G2&&HDR;
const _tam=new THREE.Vector2();
/* --- Reflejo planar: la escena vista desde una cámara reflejada en el plano del suelo mojado o del río. El suelo, el agua
   y el pasto están en la capa 1, que esa cámara no ve. Se renueva los fotogramas en que no toca renovar las sombras. --- */
const camRefP=new THREE.PerspectiveCamera(),camRefO=new THREE.OrthographicCamera(),_n=new THREE.Vector3(),_pl=new THREE.Vector3(),_ra=new THREE.Vector3(),_rb=new THREE.Vector3();
C.layers.enable(1);CIso.layers.enable(1);const sinReflejo=(...l)=>{for(const m of l)m.layers.set(1)};
const espejo=v=>v.addScaledVector(_n,-2*v.dot(_n)),sesgo_=new THREE.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
let cercaRio=0;
function reflejar(cam){const x=UNI.jugador.value.x,z_=UNI.jugador.value.z,quiere=AJ.reflejos&&modo==0;if(cuadro%15==0)cercaRio=humedadDe(x,z_);
 if(!quiere||(clima.mojado<.12&&cercaRio<.45)){UNI.conReflejo.value=0;return}if(cuadro%2==0&&UNI.conReflejo.value)return;
 const rio=cercaRio>.5&&profundidadCauce(x,z_)<=0||cercaRio>.75,h=alturaTerreno(x,z_);_n.set(-pendienteEn(x,z_,1,0),1,-pendienteEn(x,z_,0,1)).normalize();_pl.set(x,h+(rio?nivelAgua(x,z_):ALTURA_CALLE),z_);
 const v=cam.isOrthographicCamera?camRefO:camRefP;v.copy(cam,false);v.layers.set(0);cam.getWorldPosition(_ra);cam.getWorldDirection(_rb).add(_ra);
 const up=v.up.set(0,1,0).applyQuaternion(cam.quaternion);espejo(_ra.sub(_pl)).add(_pl);espejo(_rb.sub(_pl)).add(_pl);espejo(up);v.position.copy(_ra);v.lookAt(_rb);v.updateMatrixWorld();v.projectionMatrix.copy(cam.projectionMatrix);v.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
 UNI.matReflejo.value.copy(sesgo_).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);UNI.corte.value.set(_n.x,_n.y,_n.z,-_n.dot(_pl)+.3);const o=UNI.oclusion.value;UNI.oclusion.value=0;UNI.conReflejo.value=0;
 R.shadowMap.needsUpdate=false;/* la textura no puede leerse mientras se dibuja en ella */UNI.reflejo.value=null;R.setRenderTarget(rtReflejo);R.clear();medirCorte(cam,altoRT,2.5);R.render(S,v);corteP.k=0;UNI.reflejo.value=rtReflejo.texture;UNI.corte.value.set(0,0,0,1);UNI.oclusion.value=o;UNI.conReflejo.value=1}
const vpAnterior=new THREE.Matrix4(),_vp=new THREE.Matrix4();let camAnterior=null,tAnterior=0;
function renderizar(cam){
 R.info.reset();
 uMezcla.conNiebla.value=AJ.niebla=='no'?0:1;uFinal.conBloom.value=AJ.brillo?1:0;uFinal.conSuave.value=AJ.suavizado?1:0;
 if(!postListo){R.shadowMap.needsUpdate=true;R.setRenderTarget(null);R.render(S,cam);return}
 R.getDrawingBufferSize(_tam);const Wp=_tam.x,Hp=_tam.y,fE=fraccionFsr(),esc_=fE<.985;prepararPost(esc_?Math.max(2,Math.round(Wp*fE)):Wp,esc_?Math.max(2,Math.round(Hp*fE)):Hp);if(esc_)prepararFsr(anchoRT,altoRT,Wp,Hp);
 R.shadowMap.autoUpdate=false;reflejar(cam);
 /* las sombras se renuevan un fotograma sí y otro no */R.shadowMap.needsUpdate=cuadro%2==0||!sol.shadow.map;
 R.setRenderTarget(rtEscena);R.clear();medirCorte(cam,altoRT);R.render(S,cam);corteP.k=0;
 const n=uNiebla,orto=cam.isOrthographicCamera;n.tProf.value=uAO.tProf.value=uLimpia.tProf.value=uLente.tProf.value=rtEscena.depthTexture;_vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);n.inv.value.copy(_vp).invert();n.orto.value=orto?1:0;n.cuadro.value=cuadro%64;n.ojo.value.setFromMatrixPosition(cam.matrixWorld);
 uLimpia.plano.value.set(cam.near,cam.far,orto?1:0,0);
 const ao=AJ.oclusion!='no';uMezcla.conAO.value=ao?1:0;
 if(ao){const e=cam.projectionMatrix.elements;uAO.t.value=rtEscena.texture;uAO.px.value.set(2/anchoRT,2/altoRT);uAO.esc.value.set(e[0]*.5,e[5]*.5);pintar(matAO,rtAO);uLimpia.t.value=rtAO.texture;uLimpia.paso.value.set(2/anchoRT,0);pintar(matLimpia,rtAO2);uLimpia.t.value=rtAO2.texture;uLimpia.paso.value.set(0,2/altoRT);pintar(matLimpia,rtAO)}
 if(AJ.niebla!='no'){n.conSombra.value=sol.shadow.map?1:0;if(sol.shadow.map){n.tSombra.value=sol.shadow.map.texture;n.mSombra.value=sol.shadow.matrix}
 n.ambiente.value=.62+luzNoche*.5;n.densidad.value=(orto?.6+luzNoche*.25:.41+luzNoche*.36)*(.55+clima.bruma*1.15+clima.lluvia*.3)*(UNI.calor.value?.12:1)*(1-.92*dentroC);
 [...luces,fogonazo].forEach((l,i)=>{n.luzPos.value[i].set(l.position.x,l.position.y,l.position.z,1/Math.pow((l.distance||1)*.62,2));n.luzCol.value[i].set(l.color.r,l.color.g,l.color.b).multiplyScalar(l.intensity)});
 n.faroP.value.copy(faro.position);n.faroD.value.copy(faro.target.position).sub(faro.position).normalize();n.faroC.value.set(faro.color.r,faro.color.g,faro.color.b).multiplyScalar(faro.intensity*.5);pintar(matNiebla,rtNiebla)}
 uMezcla.t.value=rtEscena.texture;uMezcla.ao.value=rtAO.texture;uMezcla.niebla.value=rtNiebla.texture;uMezcla.px.value.set(1/rtNiebla.width,1/rtNiebla.height);pintar(matMezcla,rtMezcla);
 let o=rtMezcla.texture,ow=anchoRT,oh=altoRT;
 if(AJ.brillo){for(let i=0;i<NIVELES;i++){const r=rtBloom[i][0];uBaja.t.value=o;uBaja.px.value.set(1/ow,1/oh);uBaja.umbral.value=i?0:1;pintar(matBaja,r);o=r.texture;ow=r.width;oh=r.height}
 for(let i=NIVELES-2;i>=0;i--){const r=rtBloom[i][1];uSube.t.value=o;uSube.t2.value=rtBloom[i][0].texture;uSube.px.value.set(1/ow,1/oh);pintar(matSube,r);o=r.texture;ow=r.width;oh=r.height}}
 /* lente */const ahora=performance.now(),dtm=Math.max(4,ahora-tAnterior),l=uLente;tAnterior=ahora;/* solo la velocidad de un vehículo arrastra la imagen: a pie todo queda nítido */const vm_=p.moto&&!plano?Math.hypot(p.moto.vx,p.moto.vy):0;l.mov.value=AJ.movimiento&&vm_>.9&&!uFinal.visor.value&&camAnterior===cam&&!pausa?Math.min(1,.4*16.7/dtm)*Math.min(1,(vm_-.9)/1.6):0;l.previa.value.copy(vpAnterior);vpAnterior.copy(_vp);camAnterior=cam;l.asp.value=anchoRT/altoRT;l.radioJ.value=p.moto?p.moto.mo.carro?17:9:6;
 /* el desenfoque es de cine: jugando no se aplica nunca */l.abre.value=AJ.profundidad&&plano&&!orto?.0085:0;l.rango.value=orto?62:5;const fm=_ra.copy(UNI.jugador.value);if(plano)fm.copy(plano.foco);else if(!orto&&apunta&&puntoFoco)fm.copy(puntoFoco);const df=orto?_rb.set(0,0,-1).applyQuaternion(cam.quaternion).dot(fm.sub(n.ojo.value)):fm.distanceTo(n.ojo.value);l.foco.value+=(df-l.foco.value)*(Math.abs(df-l.foco.value)>400?1:.12);if(plano){l.rango.value=plano.charla?2.6:40;if(plano.charla)l.foco.value=df}else if(!orto&&!apunta)l.rango.value=26;
 let img=rtMezcla.texture;if(l.abre.value||l.mov.value){l.t.value=img;pintar(matLente,rtLente);img=rtLente.texture}
 uFinal.exposicion.value=2.75+luzNoche*.25;uFinal.t.value=img;uFinal.bloom.value=o;uFinal.pt.value.set(1/anchoRT,1/altoRT);uFinal.dolor.value=Math.max(dolor/20,sacudida*.5,uFinal.dolorN||0);
 pintar(matFinal,esc_?rtFinal:null);if(esc_)escalarFsr(anchoRT,altoRT,Wp,Hp)}
let puntoFoco=null;
/* Qué no aparece en los reflejos */
sinReflejo(...bloquesT.flatMap(B=>B.m),manchas,pasto,humos.m,lluviaMalla,...mallasSuelo);
