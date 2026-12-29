let efx=true,cuadro=0;const SOL=new THREE.Vector3(-220,135,-240).normalize();
/* 1. reflejo planar */
const rt=new THREE.WebGLRenderTarget(512,512),cam2=new THREE.PerspectiveCamera(),matriz=new THREE.Matrix4(),uAgua={mapa:{value:rt.texture},matriz:{value:matriz},tiempo:{value:0},fuerza:{value:1}};
const agua=new THREE.ShaderMaterial({uniforms:uAgua,
vertexShader:`uniform mat4 matriz;varying vec4 uvR;varying vec3 w;void main(){vec4 q=vec4(position,1.);
#ifdef USE_INSTANCING
q=instanceMatrix*q;
#endif
q=modelMatrix*q;w=q.xyz;uvR=matriz*q;gl_Position=projectionMatrix*viewMatrix*q;}`,
fragmentShader:`uniform sampler2D mapa;uniform float tiempo,fuerza;varying vec4 uvR;varying vec3 w;void main(){vec2 o=vec2(sin(w.z*.21+tiempo*2.),cos(w.x*.17+tiempo*1.6))*.006;
vec3 r=texture2D(mapa,uvR.xy/uvR.w+o).rgb;float f=.35+.55*pow(1.-abs(normalize(cameraPosition-w).y),2.);gl_FragColor=vec4(mix(vec3(.08,.24,.3),r,f*fuerza),1.);}`});
const aguas=[];S.traverse(n=>{if(n.isMesh&&n.material===M('#3d8fae')){n.material=agua;n.castShadow=false;aguas.push(n)}});
const charco=new THREE.Mesh(new THREE.CircleGeometry(34,48),agua);charco.rotation.x=-Math.PI/2;charco.position.set(0,2.8,165);pq.add(charco);aguas.push(charco);
const borde_=new THREE.Mesh(new THREE.TorusGeometry(35,1.4,6,48),M('#c9c2b4'));borde_.rotation.x=Math.PI/2;borde_.position.set(0,3,165);pq.add(borde_);
const plano=new THREE.Plane(),cp=new THREE.Vector4(),qq=new THREE.Vector4(),mira_=new THREE.Vector3();
function reflejo(){const h=2,o=C.position;C.getWorldDirection(mira_);cam2.position.set(o.x,2*h-o.y,o.z);cam2.up.set(0,1,0).applyQuaternion(C.quaternion);cam2.up.y*=-1;
 cam2.lookAt(o.x+mira_.x,2*h-o.y-mira_.y,o.z+mira_.z);cam2.projectionMatrix.copy(C.projectionMatrix);cam2.updateMatrixWorld();
 matriz.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(cam2.projectionMatrix).multiply(cam2.matrixWorldInverse);
 plano.set(new THREE.Vector3(0,1,0),-2.6).applyMatrix4(cam2.matrixWorldInverse);cp.set(plano.normal.x,plano.normal.y,plano.normal.z,plano.constant);const P=cam2.projectionMatrix.elements;qq.set((Math.sign(cp.x)+P[8])/P[0],(Math.sign(cp.y)+P[9])/P[5],-1,(1+P[10])/P[14]);cp.multiplyScalar(2/cp.dot(qq));P[2]=cp.x;P[6]=cp.y;P[10]=cp.z+1;P[14]=cp.w;
 aguas.forEach(a=>a.visible=false);R.shadowMap.autoUpdate=false;R.setRenderTarget(rt);R.render(S,cam2);R.setRenderTarget(null);R.shadowMap.autoUpdate=true;aguas.forEach(a=>a.visible=true)}
/* 2. dispersión bajo la superficie (aproximada) en piel y hojas */
function sss(m,color){m.onBeforeCompile=sh=>{sh.uniforms.dirSol={value:SOL};sh.uniforms.tono={value:new THREE.Color(color)};
 sh.vertexShader='varying vec3 vM;\n'+sh.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
 vec4 q_=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 q_=instanceMatrix*q_;
 #endif
 vM=(modelMatrix*q_).xyz;`);
 sh.fragmentShader='varying vec3 vM;uniform vec3 dirSol,tono;\n'+sh.fragmentShader.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );','outgoingLight+=diffuseColor.rgb*tono*(.12+.9*pow(max(dot(normalize(vM-cameraPosition),dirSol),0.),3.));gl_FragColor = vec4( outgoingLight, diffuseColor.a );')};
 m.customProgramCacheKey=()=>'sss'+color;m.needsUpdate=true}
for(const c_ of['#b98260','#8fae6a'])sss(M(c_),'#80281c');for(const m of[copas.material,matas.material,pasto.material,M('#376b2c')])sss(m,'#c8e040');
/* 3. partículas */
const gota=document.createElement('canvas');gota.width=gota.height=32;{const g=gota.getContext('2d'),r=g.createRadialGradient(16,16,2,16,16,16);r.addColorStop(0,'#fff');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,32,32)}
const redonda=new THREE.CanvasTexture(gota);
function nube(n,tam,color,suma){const g=new THREE.BufferGeometry(),a=new Float32Array(n*3).fill(-999);g.setAttribute('position',new THREE.BufferAttribute(a,3));
 const m=new THREE.Points(g,new THREE.PointsMaterial({color,size:tam,map:redonda,transparent:true,opacity:.85,depthWrite:false,blending:suma?THREE.AdditiveBlending:THREE.NormalBlending}));m.frustumCulled=false;S.add(m);return{m,a,v:new Float32Array(n*3),i:0,n}}
const polvo=nube(450,.7,'#ffcf6a',true),sangre=nube(300,1,'#b00000',false);
for(let i=0;i<450;i++){polvo.a.set([Math.random()*200,2+Math.random()*40,Math.random()*200],i*3)}
function chispas(x,y,z_){for(let j=0;j<24;j++){const i=sangre.i++%sangre.n;sangre.a.set([x,y,z_],i*3);sangre.v.set([(Math.random()-.5)*.8,Math.random()*.7,(Math.random()-.5)*.8],i*3)}}
/* 4. luz volumétrica: haces de luz */
const haz=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
vertexShader:'varying vec3 n,v;varying float a;void main(){vec4 q=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=-q.xyz;a=uv.y;gl_Position=projectionMatrix*q;}',
fragmentShader:'varying vec3 n,v;varying float a;void main(){float f=pow(abs(dot(normalize(n),normalize(v))),3.);gl_FragColor=vec4(1.,.62,.28,f*sin(a*3.14159)*.11);}'});
const haces=[],tubo_=new THREE.CylinderGeometry(5,15,210,14,1,true);
for(let i=0;i<14;i++){const m=new THREE.Mesh(tubo_,haz);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),SOL);S.add(m);haces.push({m,x:(i*137)%420,z:(i*241)%420})}
for(let z_=-70;z_<=60;z_+=32){const m=new THREE.Mesh(new THREE.CylinderGeometry(3,9,75,10,1,true),haz);m.position.set(-22,30,z_);m.rotation.z=.75;ig.add(m)}
const envolver=(v,c_,L)=>c_+((v-c_+L/2)%L+L)%L-L/2;
function efectos(){cuadro++;const ver=efx;polvo.m.visible=sangre.m.visible=ver;haz.visible=ver;uAgua.fuerza.value=ver?1:0;uAgua.tiempo.value=cuadro/60;
 if(!ver)return;
 for(let i=0;i<450;i++){const j=i*3;polvo.a[j]=envolver(polvo.a[j]+Math.sin(cuadro/70+i)*.08+.04,p.x,200);polvo.a[j+1]=2+(polvo.a[j+1]-2+.02)%40;polvo.a[j+2]=envolver(polvo.a[j+2]+Math.cos(cuadro/90+i)*.08,p.y,200)}
 for(let i=0;i<sangre.n;i++){const j=i*3;if(sangre.a[j+1]<-900)continue;sangre.v[j+1]-=.05;for(let c_=0;c_<3;c_++)sangre.a[j+c_]+=sangre.v[j+c_];if(sangre.a[j+1]<0)sangre.a[j+1]=-999}
 polvo.m.geometry.attributes.position.needsUpdate=sangre.m.geometry.attributes.position.needsUpdate=true;
 for(const q of haces)q.m.position.set(envolver(q.x,p.x,420),60,envolver(q.z,p.y,420));
 if(cuadro%2==0&&aguas.some(a=>a===charco?Math.hypot(a.parent.position.x-p.x,a.parent.position.z-p.y)<500:Math.abs(p.x-(327+700)*5)<900))reflejo()}
