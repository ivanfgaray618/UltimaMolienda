/* sitios de la historia, terminal y montañas. El parque y su costado están en parque.js */
const matCartel=t_=>vestir(new THREE.MeshStandardMaterial({map:t_,emissive:'#ffffff',emissiveMap:t_,emissiveIntensity:.09,roughness:.6}),{esc:.05,fue:.2,man:.25});
const rotulos=[],basicos=[];/* rótulos flotantes y avisos sin luz propia, que se atenúan de noche */
function letrero(txt,x,y,z){const cv=document.createElement('canvas');cv.width=512;cv.height=64;const g=cv.getContext('2d');
 g.fillStyle='#2b1a0c';g.fillRect(0,0,512,64);g.fillStyle='#ffe7ab';g.font='bold 28px Georgia';g.textAlign='center';g.fillText(txt,256,43);
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv)}));s.scale.set(80,10,1);rotulos.push(s);basicos.push(s.material);s.position.set(x,y,z);S.add(s);apoyarEnTerreno(s,x,z,y)}
const pq=new THREE.Group();pq.position.set(CI[0],0,CI[1]);pq.rotation.y=CR;S.add(pq);apoyarEnTerreno(pq,CI[0],CI[1]);
/* terminal de Flota Águila */
const flota=new THREE.Group();flota.position.set(lugares[0][1]+68,0,lugares[0][2]-6);flota.rotation.y=2.04;flota.scale.x=-1;S.add(flota);apoyarEnTerreno(flota,flota.position.x,flota.position.z);
caj('#bdb9ad',120,2,100,30,1,-37,flota);caj('#e0b52d',1,1,72,30,2,-35,flota);
caj('#eeeae1',76,62,82,-49,31,54,flota);caj('#eeeae1',40,62,82,72,31,54,flota);
caj('#454640',78,12,84,-49,6,54,flota);caj('#454640',42,12,84,72,6,54,flota);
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
caj('#a0522d',70,35,45,lugares[3][1]+80,17,lugares[3][2]);caj('#7a3b22',16,90,16,lugares[3][1]+110,45,lugares[3][2]);
caj('#6d6a5c',160,120,40,lugares[5][1],60,lugares[5][2]-90);caj('#cdefff',44,122,3,lugares[5][1],60,lugares[5][2]-69);
const monte=esculpir(new THREE.ConeGeometry(1,1,28,10),(x,y,z)=>{const a=Math.atan2(z,x),r=1+Math.sin(a*5+y*4)*.12+Math.sin(a*11-y*7)*.07;return[x*r,y+Math.sin(a*3)*.05*(.5-y),z*r]});
for(let i=0;i<30;i++){const a=i/30*Math.PI*2,m=new THREE.Mesh(monte,superficie(i%2?'#2f4a30':'#3c5838',{tipo:'piedra',esc:.0016,fue:1.6,man:.5,mundo:true,oculta:false}));m.scale.set(900,400+i*137%350,900);m.position.set(W/2+Math.cos(a)*4700,150,W/2+Math.sin(a)*4700);S.add(m)}
const anillos=lugares.map(([n,x,y],i)=>{letrero(n,x,i==0?130:i==2?60:90,y);const a=new THREE.Mesh(new THREE.TorusGeometry(i<2?14:45,i<2?.5:.7,6,48),M('#e8dcc0'));a.rotation.x=Math.PI/2;a.position.set(x,i==0?2:4,y);a.visible=i!==0;S.add(a);apoyarEnTerreno(a,x,y,i==0?2:4);return a});
const puntos=[];for(const [,q] of MAPA.calles)for(const [x,y] of q)if(libre(x,y,12))puntos.push([x,y]);
function cercaDe(min,max){for(let i=0;i<300;i++){const [x,y]=puntos[Math.random()*puntos.length|0],d=Math.hypot(x-p.x,y-p.y);if(d>min&&d<max)return{x,y}}return null}
