/* parque, sitios y montañas */
function letrero(txt,x,y,z){const cv=document.createElement('canvas');cv.width=512;cv.height=64;const g=cv.getContext('2d');
 g.fillStyle='#2b1a0c';g.fillRect(0,0,512,64);g.fillStyle='#ffe7ab';g.font='bold 28px Georgia';g.textAlign='center';g.fillText(txt,256,43);
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv)}));s.scale.set(160,20,1);s.position.set(x,y,z);S.add(s)}
const pq=new THREE.Group();pq.position.set(CI[0],0,CI[1]);pq.rotation.y=CR;S.add(pq);
caj('#9a6a58',220,2.4,220,0,1.2,240,pq);
const copa=new THREE.SphereGeometry(1,8,6);
function arbol(x,z){caj('#5a4030',6,50,6,x,25,z,pq);for(const [dx,dy,dz,r] of[[0,62,0,30],[18,52,6,20],[-18,55,-8,22]]){const h=new THREE.Mesh(copa,M('#376b2c'));h.position.set(x+dx,dy,z+dz);h.scale.set(r,r*.65,r);pq.add(h)}}
for(const [x,z,w,d] of macetas){caj('#c9c2b4',w,5,d,x,3.5,z,pq);if(w==d){caj('#4f8a3a',w-6,2,d-6,x,6,z,pq);arbol(x,z)}}
for(const [x,z,col] of[[-90,240,'#2e6fd0'],[90,235,'#d83a2e'],[95,270,'#f2b81e']]){caj('#777',1.5,20,1.5,x,10,z,pq);const t=new THREE.Mesh(new THREE.ConeGeometry(15,7,8),M(col));t.position.set(x,23,z);pq.add(t);caj('#8a5a2b',14,7,9,x,5,z+6,pq)}
/* casa cural y Pizza de Película */
function cartel(txt,x,y,z,w,fondo){const cv=document.createElement('canvas');cv.width=512;cv.height=96;const g=cv.getContext('2d');g.fillStyle=fondo;g.fillRect(0,0,512,96);g.fillStyle='#fff';g.font='bold 40px Georgia';g.textAlign='center';g.fillText(txt,256,62);
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,w*96/512),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv)}));m.position.set(x,y,z);pq.add(m)}
caj('#f4f0e6',60,58,90,88,29,55,pq);caj('#a8482c',64,8,96,88,62,55,pq);caj('#4a2c14',12,24,1,88,12,100.6,pq);
for(const x of[70,106]){caj('#5a7a5a',12,14,1,x,18,100.6,pq);caj('#5a7a5a',12,14,1,x,42,100.6,pq)}
cartel('Casa cural',88,30,101.5,34,'#5a3a22');
for(const [x,z,w,d] of extra.slice(1))caj('#e8a23c',w,52,d,x,26,z,pq);
caj('#e8a23c',20,26,3,152,39,99,pq);caj('#8a3b28',64,3,92,154,53,55,pq);caj('#5a2030',61,1,87,154,2.6,55,pq);
cartel('Pizza de Película',154,40,101.5,52,'#b3261e');
for(const [x,z,w,d] of bajos)caj('#8c1f2a',w,6,d,x,5,z,pq);
caj('#111111',54,30,1,154,23,13,pq);cartel('Función: La noche dulce',154,24,14,48,'#1d3557');
for(const x of[171,177]){const q=new THREE.Mesh(new THREE.CylinderGeometry(4,4,1,12),M('#f2c14e'));q.position.set(x,8.6,80);pq.add(q)}
/* alcaldía según la foto */
const al=new THREE.Group();al.position.set(AL.x,0,AL.z);al.rotation.y=.479;S.add(al);
caj('#b5654a',160,2.4,142,0,1.2,0,al);caj('#f4f0e6',110,66,92,0,33,0,al);caj('#f4f0e6',156,7,138,0,35,0,al);caj('#f4f0e6',156,8,138,0,66,0,al);
for(const [x,z] of columnas){caj('#cfc6b4',5,26,5,x,13,z,al);caj('#f4f0e6',5,24,5,x,50,z,al)}
function arcada(x,z,ancho,rot){for(const y of[24,52]){const k=new THREE.Mesh(new THREE.RingGeometry(ancho/2-3,ancho/2,14,1,0,Math.PI),new THREE.MeshLambertMaterial({color:'#d29a1f',side:THREE.DoubleSide}));k.position.set(x,y,z);k.rotation.y=rot;k.scale.y=Math.min(1,18/ancho);al.add(k)}}
for(let i=-60;i<=60;i+=30)for(const z of[-69.5,69.5]){arcada(i,z,28,0);caj('#1c1c1c',27,1,1,i,48,z,al);for(let j=-12;j<=12;j+=6)caj('#1c1c1c',.8,9,.8,i+j,43.5,z,al)}
for(let j=-33;j<=33;j+=22)for(const x of[-78.5,78.5]){arcada(x,j,20,Math.PI/2);caj('#1c1c1c',1,1,19,x,48,j,al)}
for(let i=-75;i<=75;i+=30){['#fcd116','#003893','#ce1126'].forEach((c,n)=>caj(c,n?2:4,n?15:16,1,i+n*2.4+(n?1:0)-2,48,-70.5,al))}
for(const z of[-64,64]){const g=new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-78,70),new THREE.Vector2(78,70),new THREE.Vector2(0,100)])),new THREE.MeshLambertMaterial({color:'#f4f0e6',side:THREE.DoubleSide}));g.position.z=z;al.add(g)}
const hueco=new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-20,76),new THREE.Vector2(20,76),new THREE.Vector2(0,88)])),new THREE.MeshBasicMaterial({color:'#3a261a',side:THREE.DoubleSide}));hueco.position.z=-64.6;al.add(hueco);
for(const l of[-1,1]){const t=caj('#a8482c',85,4,146,l*40,86,0,al);t.rotation.z=-l*.367}
letrero('Alcaldía de Villeta',AL.x-40,112,AL.z-80);
caj('#a0522d',70,35,45,lugares[3][1]+80,17,lugares[3][2]);caj('#7a3b22',16,90,16,lugares[3][1]+110,45,lugares[3][2]);
caj('#6d6a5c',160,120,40,lugares[5][1],60,lugares[5][2]-90);caj('#cdefff',44,122,3,lugares[5][1],60,lugares[5][2]-69);
const monte=new THREE.ConeGeometry(1,1,7);
for(let i=0;i<30;i++){const a=i/30*Math.PI*2,m=new THREE.Mesh(monte,new THREE.MeshLambertMaterial({color:i%2?'#4c7040':'#5f8249'}));m.scale.set(900,400+i*137%350,900);m.position.set(W/2+Math.cos(a)*4700,150,W/2+Math.sin(a)*4700);S.add(m)}
const anillos=lugares.map(([n,x,y],i)=>{letrero(n,x,i==2?60:90,y);const a=new THREE.Mesh(new THREE.TorusGeometry(45,3,6,32),M('#e8dcc0'));a.rotation.x=Math.PI/2;a.position.set(x,4,y);S.add(a);return a});
const puntos=[];for(const [,q] of MAPA.calles)for(const [x,y] of q)if(libre(x,y,12))puntos.push([x,y]);
function cercaDe(min,max){for(let i=0;i<300;i++){const [x,y]=puntos[Math.random()*puntos.length|0],d=Math.hypot(x-p.x,y-p.y);if(d>min&&d<max)return{x,y}}return null}
