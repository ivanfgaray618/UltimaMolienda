const R=new THREE.WebGLRenderer({canvas:c,antialias:true}),S=new THREE.Scene(),C=new THREE.PerspectiveCamera(55,1,1,4000);
R.setPixelRatio(Math.min(devicePixelRatio,2));S.background=new THREE.Color('#8cc8f0');S.fog=new THREE.Fog('#d9906e',650,2100);
S.add(new THREE.HemisphereLight('#c9a0d0','#5a3f30',.62));const sol=new THREE.DirectionalLight('#ff9a4a',1.05);S.add(sol,sol.target);
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);sol.shadow.bias=-.0005;sol.shadow.normalBias=.6;
Object.assign(sol.shadow.camera,{left:-260,right:260,top:260,bottom:-260,near:1,far:900});
const mats={},M=col=>mats[col]||(mats[col]=new THREE.MeshLambertMaterial({color:col}));
const cubo=new THREE.BoxGeometry(1,1,1);
function caj(col,w,h,d,x,y,z,padre){const m=new THREE.Mesh(cubo,M(col));m.scale.set(w,h,d);m.position.set(x,y,z);(padre||S).add(m);return m}
caj('#4f7a3a',W+2000,2,W+2000,W/2,-3,W/2);
/* calles y agua reales */
const tiras={};
function tramos(lineas,alto,colorDe){for(const [ancho,q] of lineas)for(let i=1;i<q.length;i++){const [ax,ay]=q[i-1],[bx,by]=q[i],L=Math.hypot(bx-ax,by-ay),col=colorDe(ancho);
 (tiras[col]=tiras[col]||[]).push([ancho,alto+ancho/1000,L+ancho/2,(ax+bx)/2,(ay+by)/2,Math.atan2(bx-ax,by-ay)]);
 if(col!='#3d8fae')for(let s=0;s<=L;s+=10)marcar(ax+(bx-ax)*s/L,ay+(by-ay)*s/L,ancho/2,2)}}
tramos(MAPA.agua,.5,()=>'#3d8fae');tramos(MAPA.calles,1,a=>a<20?'#b59a74':'#77736c');
const O=new THREE.Object3D();
function instancias(geo,mat,n){const m=new THREE.InstancedMesh(geo,mat,n);m.frustumCulled=false;S.add(m);return m}
function fijar(m,i,x,y,z,sx,sy,sz,rot){O.position.set(x,y,z);O.scale.set(sx,sy,sz);O.rotation.set(0,rot,0);O.updateMatrix();m.setMatrixAt(i,O.matrix)}
for(const col in tiras){const m=instancias(cubo,M(col),tiras[col].length);tiras[col].forEach(([a,h,L,x,z,r],i)=>fijar(m,i,x,0,z,a,h*2,L,r))}
