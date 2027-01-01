/* sitios de la historia, terminal y montañas. El parque y su costado están en parque.js */
const matCartel=t_=>vestir(new THREE.MeshStandardMaterial({map:t_,emissive:'#ffffff',emissiveMap:t_,emissiveIntensity:.09,roughness:.6}),{esc:.05,fue:.2,man:.25});
const rotulos=[],basicos=[];/* rótulos flotantes y avisos sin luz propia, que se atenúan de noche */
function letrero(txt,x,y,z){const cv=document.createElement('canvas');cv.width=512;cv.height=64;const g=cv.getContext('2d');
 g.fillStyle='#2b1a0c';g.fillRect(0,0,512,64);g.fillStyle='#ffe7ab';g.font='bold 28px Georgia';g.textAlign='center';g.fillText(txt,256,43);
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv)}));s.scale.set(80,10,1);rotulos.push(s);basicos.push(s.material);s.position.set(x,y,z);S.add(s);apoyarEnTerreno(s,x,z,y)}
const pq=new THREE.Group();pq.position.set(CI[0],0,CI[1]);pq.rotation.y=CR;S.add(pq);apoyarEnTerreno(pq,...mundoLocal(110,190));
/* terminal de Flota Águila */
const flota=new THREE.Group();flota.position.set(lugares[0][1]+68,0,lugares[0][2]-6);flota.rotation.y=2.04;flota.scale.x=-1;S.add(flota);apoyarEnTerreno(flota,flota.position.x,flota.position.z);
caj('#bdb9ad',120,2,100,30,1,-37,flota);caj('#e0b52d',1,1,72,30,2,-35,flota);
/* los dos cuerpos, con sala, están en sitios.js */
caj('#eeeae1',52,14,14,28,66,-48,flota);
const vidrioFlota=new THREE.Mesh(new THREE.CylinderGeometry(39,39,62,18,1,true,Math.PI,Math.PI),vestir(new THREE.MeshStandardMaterial({color:'#3d6f6a',transparent:true,opacity:.72,side:THREE.DoubleSide,roughness:.08,metalness:.2}),{tipo:'metal',esc:.05,fue:.12,man:.2,env:1.2}));
vidrioFlota.position.set(-49,34,-25);flota.add(vidrioFlota);
for(let i=0;i<=8;i++){const a=Math.PI+i*Math.PI/8,x=-49+39*Math.cos(a),z=-25+39*Math.sin(a),m=caj('#d9d4c8',1.2,62,2,x,34,z,flota);m.rotation.y=-a}
for(const y of[7,35,65])caj('#f4f0e8',80,3,5,-49,y,-63,flota);
for(const x of[-83,-65,-49,-33,-15])caj('#d9d4c8',2,62,3,x,34,-63,flota);
for(const x of[-10,58])for(const z of[-54,-40]){
 caj('#eeeae1',6,54,6,x,27,z,flota);caj('#343532',7,12,7,x,6,z,flota);caj('#edc33b',7,7,7,x,15,z,flota)
}
caj('#4b5150',112,4,82,31,58,-25,flota);
for(let x=-20;x<=80;x+=25)caj('#747b78',2,4,78,x,61,-25,flota);
for(let z=-64;z<=14;z+=20)caj('#747b78',108,2,2,31,61,z,flota);
caj('#28704f',3,42,48,62,22,28,flota);
for(let y=5;y<=38;y+=5.5)caj('#479269',3.5,1,48,62,y,28,flota);
caj('#378e62',25,20,45,33,12,8,flota);caj('#286d4b',25,4,45,33,24,8,flota);
caj('#395c55',21,10,2,33,18,-15,flota);caj('#568a72',8,6,2,24,18,-15,flota);caj('#568a72',8,6,2,42,18,-15,flota);
for(const x of[24,42])for(const z of[-3,24]){const r=new THREE.Mesh(new THREE.CylinderGeometry(4,4,3,10),M('#292a27'));r.rotation.z=Math.PI/2;r.position.set(x,5,z);flota.add(r)}
function rotuloFlota(titulo,subtitulo,x,y,z,w,h){
 const cv=document.createElement('canvas');cv.width=768;cv.height=192;const g=cv.getContext('2d');g.fillStyle='#f8f5ec';g.fillRect(0,0,768,192);
 g.strokeStyle='#b96046';g.lineWidth=10;g.strokeRect(5,5,758,182);g.textAlign='center';g.font='bold 72px Arial';g.fillStyle='#b54c36';g.fillText(titulo,384,82);
 g.fillStyle='#28694b';g.font='bold 76px Arial';g.fillText(subtitulo,384,164);
 const letreroFlota=new THREE.Mesh(new THREE.PlaneGeometry(w,h),matCartel(new THREE.CanvasTexture(cv)));letreroFlota.position.set(x,y,z);letreroFlota.rotation.y=Math.PI;letreroFlota.scale.x=-1;flota.add(letreroFlota)
}
rotuloFlota('FLOTA','ÁGUILA',-49,59,-66,70,19);
const direccionFlota=document.createElement('canvas');direccionFlota.width=768;direccionFlota.height=128;const textoDireccion=direccionFlota.getContext('2d');
textoDireccion.fillStyle='#eeeae1';textoDireccion.fillRect(0,0,768,128);textoDireccion.fillStyle='#28694b';textoDireccion.font='bold 72px Arial';textoDireccion.textAlign='center';textoDireccion.fillText('AV. 4 N. 6-128',384,90);
const placaDireccion=new THREE.Mesh(new THREE.PlaneGeometry(66,12),matCartel(new THREE.CanvasTexture(direccionFlota)));placaDireccion.position.set(30,55,-56);placaDireccion.rotation.y=Math.PI;placaDireccion.scale.x=-1;flota.add(placaDireccion);
caj('#7a3b22',16,90,16,lugares[3][1]+110,45,lugares[3][2]);

/* El horizonte: las montañas de verdad que rodean a Villeta, con el resto del DEM. Se dibujan encogidas hacia la cámara y al fondo de la
   profundidad, así no gastan alcance; la bruma las aclara con la distancia. */
const uLejos={sol:{value:SOL},colSol:UNI.colorSol,bruma:{value:colorNiebla},noche:UNI.noche,ojo:{value:new THREE.Vector3()},alcance:{value:9000}};
const lejosT=(()=>{const T=window.TERRENO_LEJOS;if(!T)return null;const g=new THREE.BufferGeometry(),n=T.n,m=T.h.length/n,P=new Float32Array(T.h.length*3),I=[],fuera=(i,j)=>{const x=T.x+i*T.p,z=T.z+j*T.p;return x<MX0-1||x>MX1+1||z<MZ0-1||z>MZ1+1};
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){const k_=j*n+i,x=T.x+i*T.p,z=T.z+j*T.p;P.set([x,T.h[k_]-(fuera(i,j)?0:8),z],k_*3);if(i<n-1&&j<m-1&&(fuera(i,j)||fuera(i+1,j)||fuera(i,j+1)||fuera(i+1,j+1)))I.push(k_,k_+n,k_+1,k_+1,k_+n,k_+n+1)}
 g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
 const q=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:uLejos,fog:false,vertexShader:'uniform vec3 ojo;varying vec3 w,n;void main(){w=position;n=normal;vec3 d=position-ojo;gl_Position=projectionMatrix*viewMatrix*vec4(ojo+d*.08,1.);gl_Position.z=gl_Position.w*(.9998+.00019*min(1.,length(d)/30000.));}',
  fragmentShader:`varying vec3 w,n;uniform vec3 sol,colSol,bruma,ojo;uniform float noche,alcance;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float r(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){vec3 N=normalize(n);float d=length(w-ojo),a=r(w.xz*.004)*.5+r(w.xz*.013)*.3+r(w.xz*.05)*.2;vec3 c=mix(vec3(.075,.13,.05),vec3(.2,.24,.09),smoothstep(.35,.72,a));c=mix(c,vec3(.3,.25,.13),smoothstep(.62,.8,r(w.xz*.0021+7.))*.5);
 c*=(colSol*max(dot(N,sol),0.)*.95+bruma*.55+.06*(1.-noche));c=mix(c,bruma*1.02,1.-exp(-max(d-900.,0.)/(alcance*1.25)));gl_FragColor=vec4(c,1.);}`}));q.frustumCulled=false;q.renderOrder=-9;S.add(q);
 /* faldón: une el borde exacto del terreno con los cerros, para que no se vea cielo entre los dos */{const B=[],paso=100,x0=MX0,x1=MX1,z0=MZ0,z1=MZ1;for(let x=x0;x<x1;x+=paso)B.push([x,z0,0,-1]);for(let z=z0;z<z1;z+=paso)B.push([x1,z,1,0]);for(let x=x1;x>x0;x-=paso)B.push([x,z1,0,1]);for(let z=z1;z>z0;z-=paso)B.push([x0,z,-1,0]);
  const lej=(x,z)=>{const a=Math.max(0,Math.min(n-1.01,(x-T.x)/T.p)),b=Math.max(0,Math.min(m-1.01,(z-T.z)/T.p)),i=a|0,j=b|0,u=a-i,v=b-j,h=(i,j)=>T.h[j*n+i];return(h(i,j)*(1-u)+h(i+1,j)*u)*(1-v)+(h(i,j+1)*(1-u)+h(i+1,j+1)*u)*v},N_=B.length,F=new THREE.BufferGeometry(),Q=new Float32Array(N_*9),J=[];
  B.forEach((_,i)=>{const s=(i+1)%N_;for(const k_ of[0,1]){const a=i*3+k_,b=s*3+k_;J.push(a,b,a+1,a+1,b,b+1)}});F.setAttribute('position',new THREE.BufferAttribute(Q,3));F.setIndex(J);const f=new THREE.Mesh(F,q.material.clone());f.material.uniforms=uLejos;f.material.side=THREE.DoubleSide;f.frustumCulled=false;f.renderOrder=-8;q.add(f);
  alActualizarTerreno(()=>{B.forEach(([x,z,a,b],i)=>{const h=alturaTerreno(x,z)-1;[[x,h,z],[x+a*260,(h+lej(x+a*260,z+b*260))/2,z+b*260],[x+a*720,lej(x+a*720,z+b*720)-2,z+b*720]].forEach((v,k_)=>Q.set(v,i*9+k_*3))});F.attributes.position.needsUpdate=true;F.computeVertexNormals();const N=F.attributes.normal.array;for(let i=0;i<N.length;i+=3)if(N[i+1]<0){N[i]*=-1;N[i+1]*=-1;N[i+2]*=-1}})}
 return q})();
const anillos=lugares.map(([n,x,y],i)=>{letrero(n,x,i==0?130:i==2?60:90,y);const a=new THREE.Mesh(new THREE.TorusGeometry(i<2?14:45,i<2?.5:.7,6,48),M('#e8dcc0'));a.rotation.x=Math.PI/2;a.position.set(x,i==0?2:4,y);a.visible=i!==0;S.add(a);apoyarEnTerreno(a,x,y,i==0?2:4);return a});
const puntos=[];for(const [,q] of MAPA.calles)for(const [x,y] of q)if(libre(x,y,12))puntos.push([x,y]);
function cercaDe(min,max){for(let i=0;i<300;i++){const [x,y]=puntos[Math.random()*puntos.length|0],d=Math.hypot(x-p.x,y-p.y);if(d>min&&d<max)return{x,y}}return null}
