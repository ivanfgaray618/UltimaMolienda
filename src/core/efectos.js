/* Efectos: partículas, hit-stop, sacudida, estelas (afterimages), casquillos, restos, manchas y fuego. */
let nivelParticulas=1,cuadro=0,congelado=0,sacudida=0,conSacudida=AJ.sacudida;
const azarE=(a,b)=>a+Math.random()*(b-a);
/* Hit-stop: congela la simulación unos ticks (1/60 s) para que el impacto pese. */
function pausaGolpe(n){if(AJ.golpe)congelado=Math.max(congelado,n)}
function sacudir(f){vibrar(f);if(conSacudida)sacudida=Math.min(1,sacudida+f)}
/* Fuente de la plaza */
const charco=new THREE.Mesh(new THREE.CircleGeometry(34,48),matRio);charco.rotation.x=-Math.PI/2;charco.position.set(0,2.8,165);pq.add(charco);mallasSuelo.push(charco);
const fuente_=new Molde().torno('#b9b1a2',[[37,0],[37.5,1],[36.5,2.6],[36.8,3.6],[35.6,4],[34,3.6],[33.6,0]],0,0,0,{s:48}).torno('#c9c2b4',[[7,0],[5,2],[3,5],[2.6,12],[4,13.4],[12,15],[13,16.4],[12,16.4],[3,14.8],[1.6,16],[1.4,22],[5,23],[5.6,24],[0,23.6]],0,0,0,{s:24}).malla(superficie('#ffffff',{tipo:'piedra',esc:.06,fue:.7},{vertexColors:true}));
fuente_.position.set(0,2.4,165);pq.add(fuente_);
/* --- Partículas: un solo dibujo por tipo de mezcla --- */
const uPart={escala:{value:400},amb:{value:new THREE.Color(1,1,1)},luzV:{value:new THREE.Vector3(0,1,0)}};
class Nube{constructor(n,suma){this.n=n;this.i=0;this.suma=suma;this.vivas=[];
  const g=this.g=new THREE.BufferGeometry(),a=(k_,t_)=>{const b=new THREE.BufferAttribute(new Float32Array(n*t_),t_);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k_,b);return b.array};
  this.pos=a('position',3);this.col=a('aColor',3);this.dat=a('aDatos',3);
  const m=this.m=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:uPart,transparent:true,depthWrite:false,blending:suma?THREE.AdditiveBlending:THREE.NormalBlending,
   vertexShader:'attribute vec3 aColor,aDatos;uniform float escala;varying vec4 c;varying float k;void main(){vec4 q=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;gl_PointSize=min(400.,aDatos.x*escala/(isOrtho()?1.:max(.5,-q.z)));c=vec4(aColor,aDatos.y);k=aDatos.z;}'.replace('isOrtho()','projectionMatrix[2][3]>-.5'),
   fragmentShader:`uniform vec3 amb,luzV;varying vec4 c;varying float k;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float r(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
   void main(){vec2 p=gl_PointCoord*2.-1.;float d=length(p),a;if(k<.5)a=smoothstep(1.,.1,d);else a=smoothstep(1.,.2,d+(r(p*2.3+k*9.)-.5)*.9)*(.55+.45*r(p*4.+k*5.));vec3 l_=vec3(1.);${suma?'':'if(k>.5&&d<1.){/* volumen: normal de la bocanada contra la luz del cielo */vec3 n_=normalize(vec3(p.x+(r(p*3.+k*7.)-.5)*.9,-p.y+(r(p*3.+k*3.)-.5)*.9,sqrt(1.-d*d)+.25));l_=vec3(.62+.62*max(dot(n_,luzV),0.));}'}if(a*c.a<.01)discard;gl_FragColor=vec4(${suma?'c.rgb':'c.rgb*amb*l_'},a*c.a);}`}));
  m.frustumCulled=false;m.renderOrder=1000;S.add(m)}
 /* o: vx vy vz, color, tam, crece, vida, grav, roce, rebote, alfa, humo, luz */
 echar(x,y,z_,o){if(nivelParticulas<1&&Math.random()>nivelParticulas)return;if(this.vivas.length>=this.n)this.vivas.shift();
  const q=_ce.set(o.color||'#fff'),l=o.luz||1;this.vivas.push({x,y,z:z_,vx:o.vx||0,vy:o.vy||0,vz:o.vz||0,r:q.r*l,g:q.g*l,b:q.b*l,t:o.tam||1,cr:o.crece||0,v:o.vida||40,v0:o.vida||40,gr:o.grav||0,ro:o.roce===undefined?.97:o.roce,re:o.rebote,a:o.alfa===undefined?1:o.alfa,h:o.humo?1+Math.random():0,al:o.alCaer})}
 avanzar(){const L=this.vivas;let j=0;for(let i=0;i<L.length;i++){const q=L[i];if(--q.v<=0)continue;q.vy-=q.gr;q.vx*=q.ro;q.vy*=q.ro;q.vz*=q.ro;q.x+=q.vx;q.y+=q.vy;q.z+=q.vz;q.t+=q.cr;
   if(q.re!==undefined&&q.vy<0){const s=pisoEn(q.x,q.z)+.3;if(q.y<s){if(q.al)q.al(q);if(q.re<=0)continue;q.y=s;q.vy*=-q.re;q.vx*=.6;q.vz*=.6}}
   L[j++]=q}L.length=j}
 subir(){const L=this.vivas,P=this.pos,K=this.col,D=this.dat;for(let i=0;i<L.length;i++){const q=L[i],j=i*3,f=q.v/q.v0;P[j]=q.x;P[j+1]=q.y;P[j+2]=q.z;K[j]=q.r;K[j+1]=q.g;K[j+2]=q.b;D[j]=q.t;D[j+1]=q.a*Math.min(1,f*2.2)*(q.h?Math.min(1,(1-f)*8):1);D[j+2]=q.h}
  this.g.setDrawRange(0,L.length);for(const k_ in this.g.attributes)this.g.attributes[k_].needsUpdate=true}
}
const _ce=new THREE.Color(),brasas=new Nube(1400,true),humos=new Nube(1000,false);
/* --- Manchas: sangre, quemaduras y agua derramada, acostadas sobre la pendiente --- */
const cvM=document.createElement('canvas');cvM.width=cvM.height=128;{const g=cvM.getContext('2d');g.fillStyle='#fff';for(let i=0;i<46;i++){const a=i*2.4,r=i<16?i*1.5:18+(i*17%40),t_=i<16?16-i*.4:7-(i%6);g.beginPath();g.arc(64+Math.cos(a)*r,64+Math.sin(a)*r,Math.max(1,t_),0,7);g.fill()}}
const N_MANCHAS=180,manchas=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(cvM),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-9000,roughness:.22}),N_MANCHAS);
manchas.frustumCulled=false;/* el búfer de colores se crea según count: hay que pedirlo antes de ponerlo en cero */manchas.setColorAt(0,new THREE.Color());manchas.count=0;manchas.receiveShadow=true;manchas.renderOrder=1;S.add(manchas);let iMancha=0;
const _o=new THREE.Object3D(),_nr=new THREE.Vector3(),_up=new THREE.Vector3(0,1,0),_qr=new THREE.Quaternion();
function mancha(x,z_,tam,color='#8a1210'){const i=iMancha++%N_MANCHAS;_nr.set(-pendienteEn(x,z_,1,0),1,-pendienteEn(x,z_,0,1)).normalize();
 _o.position.set(x,pisoEn(x,z_)+.3,z_);_o.quaternion.setFromUnitVectors(_up,_nr).multiply(_qr.setFromAxisAngle(_up,Math.random()*6.3));_o.scale.set(tam,1,tam);_o.updateMatrix();manchas.setMatrixAt(i,_o.matrix);manchas.setColorAt(i,_ce.set(color));manchas.count=Math.min(N_MANCHAS,iMancha);manchas.instanceMatrix.needsUpdate=manchas.instanceColor.needsUpdate=true}
/* --- Casquillos con rebote --- */
const N_CASQ=70,casquillos=new THREE.InstancedMesh(geoCil(.09,.09,.42,6),new THREE.MeshStandardMaterial({metalness:.8,roughness:.3,envMap:matMetal.envMap}),N_CASQ),listaCasq=[];casquillos.frustumCulled=false;casquillos.setColorAt(0,_ce);S.add(casquillos);
function casquillo(x,y,z_,dx,dz,tam=1,color='#e0a83c'){if(listaCasq.length>=N_CASQ)listaCasq.shift();listaCasq.push({x,y,z:z_,vx:dx*azarE(.18,.32),vy:azarE(.28,.45),vz:dz*azarE(.18,.32),r:Math.random()*6,w:azarE(-.5,.5),n:260,t:tam,c:color})}
/* --- Restos: miembros y piezas que salen volando --- */
const restos=[];
function resto(m,x,y,z_,vx,vy,vz,vida=420,radio=0){m.position.set(x,y,z_);S.add(m);restos.push({m,vx,vy,vz,wx:azarE(-.3,.3),wz:azarE(-.3,.3),n:vida,radio});if(restos.length>34)S.remove(restos.shift().m)}
/* --- Trazadoras: rayo corto en HDR que alimenta el bloom --- */
const trazos=[],matTrazo=new THREE.MeshBasicMaterial({color:new THREE.Color(5,3,1.1),transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});
for(let i=0;i<28;i++){const m=new THREE.Mesh(geoCil(.11,.03,1,5).clone().rotateX(-Math.PI/2),matTrazo);m.visible=false;m.renderOrder=1001;S.add(m);trazos.push({m,n:0})}
let iTrazo=0;
function trazo(de,a){const q=trazos[iTrazo++%trazos.length];q.de=de.clone();q.a=a.clone();q.l=de.distanceTo(a);q.n=0;q.vivo=q.l>3}
/* --- Estelas (sprite afterimages): copias congeladas de la pose que se apagan --- */
const estelas=[];
/* Copia congelada en el mundo: las mallas con huesos guardan la pose del instante en un esqueleto propio. */
function calco(o){o.updateMatrixWorld(true);const g=new THREE.Group(),ver=n=>{if(!n.visible)return;if(n.isSkinnedMesh){const k_=n.skeleton,m=new THREE.SkinnedMesh(n.geometry,n.material);m.bindMode='detached';m.frustumCulled=false;m.bind(new THREE.Skeleton(k_.bones.map(b=>{const q=new THREE.Bone();q.matrixWorld.copy(b.matrixWorld);return q}),k_.boneInverses),new THREE.Matrix4());g.add(m)}else if(n.isMesh&&n.material!==matTela){const m=new THREE.Mesh(n.geometry,n.material);m.matrixAutoUpdate=false;m.matrix.copy(n.matrixWorld);g.add(m)}for(const h of n.children)ver(h)};ver(o);return g}
const soltarCalco=g=>g.traverse(n=>{if(n.isSkinnedMesh)n.skeleton.dispose()});
function estela(obj,color='#ff8a3a',vida=16,fuerza=.42){const g=calco(obj),mat=new THREE.MeshBasicMaterial({color:new THREE.Color(color).multiplyScalar(1.5),transparent:true,opacity:fuerza,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,skinning:true});
 g.traverse(n=>{if(n.isMesh){n.material=mat;n.castShadow=n.receiveShadow=false}});S.add(g);estelas.push({g,mat,n:vida,n0:vida,f:fuerza});if(estelas.length>14){const q=estelas.shift();S.remove(q.g);soltarCalco(q.g);q.mat.dispose()}}
/* --- Fuego y explosiones --- */
const fuegos=[];
function incendiar(x,z_,r,vida){const f={x,y:pisoEn(x,z_)+5,z:z_,color:'#ff7a2a',f:2.2,r:85,parpadeo:true,n:vida,radio:r};fuegos.push(f);fuentes.push(f);mancha(x,z_,r*2.6,'#0c0906')}
function llama(x,y,z_,f=1){brasas.echar(x,y,z_,{vx:azarE(-.05,.05),vy:azarE(.12,.3)*f,vz:azarE(-.05,.05),color:Math.random()<.35?'#ffd070':'#ff6a1c',luz:2.1,tam:azarE(1.6,3.6)*f,crece:-.05*f,vida:azarE(14,30),alfa:.5,humo:1})}
function humo(x,y,z_,o={}){humos.echar(x,y,z_,{vx:azarE(-.06,.06),vy:azarE(.06,.16),vz:azarE(-.06,.06),color:'#4a4642',tam:2,crece:.09,vida:70,alfa:.4,roce:.98,humo:1,...o})}
function polvareda(x,z_,n=8,f=1,color='#a08a68'){const y=pisoEn(x,z_)+.8;for(let i=0;i<n;i++){const a=Math.random()*6.3,v=azarE(.08,.26)*f;humo(x+Math.cos(a),y,z_+Math.sin(a),{vx:Math.cos(a)*v,vy:azarE(.02,.1)*f,vz:Math.sin(a)*v,color,tam:azarE(1,2.2),crece:.08,vida:azarE(22,44),alfa:.34,roce:.93})}}
function explotar(x,y,z_){romperCerca(x,z_,34,0,0,0,30);empujarPiezas(x,y,z_,48,1.4);
 /* onda de choque a ras de piso y terrones */for(let i=0;i<30;i++){const a=i/30*6.283;humo(x+Math.cos(a)*4,pisoEn(x,z_)+1,z_+Math.sin(a)*4,{vx:Math.cos(a)*1.25,vy:.03,vz:Math.sin(a)*1.25,color:'#a89a84',tam:3,crece:.16,vida:30,alfa:.4,roce:.9})}for(let i=0;i<20;i++)humos.echar(x,y+1,z_,{vx:azarE(-.9,.9),vy:azarE(.5,1.5),vz:azarE(-.9,.9),color:i%2?'#4a3a2a':'#2a2420',tam:azarE(.5,1.2),vida:azarE(50,90),grav:.04,rebote:.3,roce:.99});
 destellar(x,y+6,z_,'#ffb050',7);sacudir(.85);pausaGolpe(4);sonar('explosion',x,z_);mancha(x,z_,26,'#0b0806');
 brasas.echar(x,y+4,z_,{color:'#fff0c0',luz:3.5,tam:34,crece:1.4,vida:7,alfa:.9});
 for(let i=0;i<46;i++){const a=Math.random()*6.3,e=Math.random()*1.5,v=azarE(.3,1.5);brasas.echar(x,y+2,z_,{vx:Math.cos(a)*Math.cos(e)*v,vy:Math.sin(e)*v,vz:Math.sin(a)*Math.cos(e)*v,color:i%3?'#ff8a2a':'#ffe08a',luz:3,tam:azarE(.5,1.3),vida:azarE(25,60),grav:.035,rebote:.35})}
 for(let i=0;i<22;i++)llama(x+azarE(-7,7),y+azarE(0,7),z_+azarE(-7,7),2.2);
 for(let i=0;i<24;i++)humo(x+azarE(-7,7),y+azarE(1,10),z_+azarE(-7,7),{color:'#2b2724',tam:azarE(6,11),crece:.12,vida:azarE(70,140),alfa:.5})}
/* Sangre orientada por el disparo: rocío fino, gotas pesadas que manchan al caer. */
function chispas(x,y,z_,dx=0,dz=0,n=20){for(let j=0;j<n;j++){const v=azarE(.05,.6);humos.echar(x,y,z_,{vx:dx*v+azarE(-.2,.2),vy:azarE(-.05,.45),vz:dz*v+azarE(-.2,.2),color:j%4?'#8e0c0a':'#b81a14',tam:azarE(.35,1.1),vida:azarE(24,60),grav:.03,roce:.985,rebote:0,alCaer:j%5==0?q=>mancha(q.x,q.z,azarE(1.4,3.4)):null})}
 for(let j=0;j<5;j++)humo(x,y,z_,{vx:dx*.16+azarE(-.05,.05),vz:dz*.16+azarE(-.05,.05),vy:.03,color:'#5a0808',tam:1.4,crece:.12,vida:18,alfa:.42})}
function rebotar(x,y,z_,dx=0,dz=0){for(let j=0;j<9;j++)brasas.echar(x,y,z_,{vx:-dx*azarE(.05,.5)+azarE(-.25,.25),vy:azarE(0,.5),vz:-dz*azarE(.05,.5)+azarE(-.25,.25),color:'#ffc060',luz:2.6,tam:azarE(.25,.6),vida:azarE(9,24),grav:.035,rebote:.4});
 for(let j=0;j<4;j++)humo(x,y,z_,{color:'#8d8577',tam:1.2,vida:26,alfa:.35})}
/* Un tick de simulación visual */
function avanzarEfectos(){
 brasas.avanzar();humos.avanzar();
 for(let i=listaCasq.length-1;i>=0;i--){const q=listaCasq[i];if(--q.n<0){listaCasq.splice(i,1);continue}q.vy-=.035;q.x+=q.vx;q.y+=q.vy;q.z+=q.vz;q.r+=q.w;const s=pisoEn(q.x,q.z)+.95;if(q.y<s){q.y=s;if(q.vy<-.12)sonar('casquillo',q.x,q.z);q.vy*=-.38;q.vx*=.55;q.vz*=.55;q.w*=.5}}
 for(let i=restos.length-1;i>=0;i--){const q=restos[i];if(--q.n<0){S.remove(q.m);restos.splice(i,1);continue}q.vy-=.035;const o=q.m.position;o.x+=q.vx;o.y+=q.vy;o.z+=q.vz;q.m.rotation.x+=q.wx;q.m.rotation.z+=q.wz;const s=pisoEn(o.x,o.z)+(q.radio||.6);if(o.y<s){o.y=s;if(q.vy<-.2){if(q.radio)sonar('metal',o.x,o.z);else mancha(o.x,o.z,3)}const r=q.radio?.9:.6;q.vy*=q.radio?-.45:-.3;q.vx*=r;q.vz*=r;q.wx*=r*.7;q.wz*=r*.7}if(q.n<60)q.m.scale.multiplyScalar(.95)}
 for(const q of trazos)if(q.vivo&&++q.n>7)q.vivo=false;
 for(let i=estelas.length-1;i>=0;i--){const q=estelas[i];q.n--;q.mat.opacity=q.f*q.n/q.n0;if(q.n<=0){S.remove(q.g);soltarCalco(q.g);q.mat.dispose();estelas.splice(i,1)}}
 for(let i=fuegos.length-1;i>=0;i--){const q=fuegos[i];q.n--;q.f=2.2*Math.min(1,q.n/60);if(q.n<=0){fuegos.splice(i,1);fuentes.splice(fuentes.indexOf(q),1);continue}
  for(let j=0;j<3;j++){const a=Math.random()*6.3,r=Math.sqrt(Math.random())*q.radio,x=q.x+Math.cos(a)*r,z_=q.z+Math.sin(a)*r;llama(x,pisoEn(x,z_)+1,z_,Math.min(1.2,q.n/50))}
  if(t%5==0)humo(q.x+azarE(-4,4),q.y+6,q.z+azarE(-4,4),{color:'#26221f',tam:4,vida:90})}
 /* Ambiente: ceniza y pavesas del trapiche en el aire, luciérnagas de noche, chorro de la fuente */
 if(nivelParticulas>.5){const R_=enIso()?110:90,x=p.x+azarE(-R_,R_),z_=p.y+azarE(-R_,R_);
  if(t%3==0)humos.echar(x,alturaTerreno(x,z_)+azarE(4,40),z_,{vx:.05,vy:-.03,vz:.03,color:'#b8b0a4',tam:azarE(.25,.5),vida:160,roce:1,alfa:.5});
  if(t%7==0&&luzNoche>.4)brasas.echar(x,alturaTerreno(x,z_)+azarE(2,12),z_,{vx:azarE(-.05,.05),vy:azarE(-.01,.03),vz:azarE(-.05,.05),color:'#c8ff5a',luz:2,tam:.7,vida:130,roce:1});
  if(Math.hypot(p.x-fuenteXZ[0],p.y-fuenteXZ[1])<260)for(let i=0;i<3;i++){const a=Math.random()*6.3;humos.echar(fuenteXZ[0]+Math.cos(a)*3,pq.position.y+27,fuenteXZ[1]+Math.sin(a)*3,{vx:Math.cos(a)*.3,vy:.42,vz:Math.sin(a)*.3,color:'#b9d4dc',tam:.7,crece:.02,vida:46,grav:.03,roce:1,alfa:.6})}}
}
const fuenteXZ=mundoLocal(0,165);
/* Lo que se actualiza una vez por fotograma dibujado */
const _dt=new THREE.Vector3(),_vf=new THREE.Vector3();
function efectos(cam){cuadro++;brasas.subir();humos.subir();
 uPart.escala.value=cam.projectionMatrix.elements[5]*R.domElement.height*.5;uPart.luzV.value.copy(sol.position).sub(sol.target.position).transformDirection(cam.matrixWorldInverse);uPart.amb.value.copy(hemi.color).multiplyScalar(hemi.intensity*.9).addScalar(sol.intensity*.42+.05);
 listaCasq.forEach((q,i)=>{_o.position.set(q.x,q.y,q.z);_o.rotation.set(q.r,q.r*.7,1.57);_o.scale.setScalar(q.t*(q.n<40?q.n/40:1));_o.updateMatrix();casquillos.setMatrixAt(i,_o.matrix);casquillos.setColorAt(i,_ce.set(q.c))});casquillos.count=listaCasq.length;casquillos.instanceMatrix.needsUpdate=casquillos.instanceColor.needsUpdate=true;dibujarBalas();
 for(const q of trazos){q.m.visible=!!q.vivo;if(!q.vivo)continue;const f=Math.min(1,q.n/5),b=Math.min(q.l,q.l*f+3),a=Math.max(0,b-34);_dt.copy(q.a).sub(q.de).divideScalar(q.l);q.m.position.copy(q.de).addScaledVector(_dt,(a+b)/2);q.m.scale.set(1,1,Math.max(.1,b-a));q.m.lookAt(q.a)}
 /* Y-sorting: el búfer de profundidad ordena lo opaco; lo translúcido se ordena por su distancia sobre el eje de la vista. */
 cam.getWorldDirection(_vf);for(const q of estelas)ordenarY(q.g);for(const q of rotulos)ordenarY(q)}
function ordenarY(o){const n=Math.round(500-_vf.dot(_dt.copy(o.position).sub(camara().position))*.25);if(o.isGroup)o.traverse(m=>m.renderOrder=n);else o.renderOrder=n}

