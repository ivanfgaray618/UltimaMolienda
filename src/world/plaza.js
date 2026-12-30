/* parque, sitios y montañas */
const matCartel=t_=>vestir(new THREE.MeshStandardMaterial({map:t_,emissive:'#ffffff',emissiveMap:t_,emissiveIntensity:.09,roughness:.6}),{esc:.05,fue:.2,man:.25});
const rotulos=[],basicos=[];/* rótulos flotantes y avisos sin luz propia, que se atenúan de noche */
function letrero(txt,x,y,z){const cv=document.createElement('canvas');cv.width=512;cv.height=64;const g=cv.getContext('2d');
 g.fillStyle='#2b1a0c';g.fillRect(0,0,512,64);g.fillStyle='#ffe7ab';g.font='bold 28px Georgia';g.textAlign='center';g.fillText(txt,256,43);
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv)}));s.scale.set(80,10,1);rotulos.push(s);basicos.push(s.material);s.position.set(x,y,z);S.add(s);apoyarEnTerreno(s,x,z,y)}
const pq=new THREE.Group();pq.position.set(CI[0],0,CI[1]);pq.rotation.y=CR;S.add(pq);apoyarEnTerreno(pq,CI[0],CI[1]);
const pisoPlazaGeo=new THREE.BoxGeometry(220,2.4,220,8,1,8),pisoPlaza=new THREE.Mesh(pisoPlazaGeo,M('#9a6a58'));pisoPlaza.position.set(0,1.2,240);pq.add(pisoPlaza);
const alturasBasePiso=Float32Array.from(pisoPlazaGeo.attributes.position.array.filter((_,i)=>i%3==1)),alturasBaseHijos=new WeakMap();
function ajustarPlazaAlTerreno(){
 const base=alturaTerreno(CI[0],CI[1]),v=pisoPlazaGeo.attributes.position;
 pq.position.y=base;
 for(const hijo of pq.children){const yBase=alturasBaseHijos.has(hijo)?alturasBaseHijos.get(hijo):hijo.position.y;alturasBaseHijos.set(hijo,yBase);
  const wx=CI[0]+hijo.position.x*cs+hijo.position.z*sn,wz=CI[1]-hijo.position.x*sn+hijo.position.z*cs;hijo.position.y=yBase+alturaTerreno(wx,wz)-base}
 for(let i=0;i<v.count;i++){const lx=pisoPlaza.position.x+v.getX(i),lz=pisoPlaza.position.z+v.getZ(i),wx=CI[0]+lx*cs+lz*sn,wz=CI[1]-lx*sn+lz*cs;
  const centroX=CI[0]+pisoPlaza.position.x*cs+pisoPlaza.position.z*sn,centroZ=CI[1]-pisoPlaza.position.x*sn+pisoPlaza.position.z*cs;
  v.setY(i,alturasBasePiso[i]+alturaTerreno(wx,wz)-alturaTerreno(centroX,centroZ))}
 v.needsUpdate=true;pisoPlazaGeo.computeVertexNormals()
}
alActualizarTerreno(ajustarPlazaAlTerreno);

function arbol(x,z){const m=new THREE.Mesh(ceiba,matHoja);m.castShadow=m.receiveShadow=true;m.position.set(x,5,z);m.scale.setScalar(1.35);m.rotation.y=x;pq.add(m)}
for(const [x,z,w,d] of macetas){caj('#c9c2b4',w,5,d,x,3.5,z,pq);if(w==d){caj('#4f8a3a',w-6,2,d-6,x,6,z,pq);arbol(x,z)}}
for(const [x,z,col] of[[-90,240,'#2e6fd0'],[90,235,'#d83a2e'],[95,270,'#f2b81e']]){caj('#777',1.5,20,1.5,x,10,z,pq);const t=new THREE.Mesh(new THREE.ConeGeometry(15,7,8),M(col));t.position.set(x,23,z);pq.add(t);caj('#8a5a2b',14,7,9,x,5,z+6,pq)}
/* casa cural y Pizza de Película */
function cartel(txt,x,y,z,w,fondo){const cv=document.createElement('canvas');cv.width=512;cv.height=96;const g=cv.getContext('2d');g.fillStyle=fondo;g.fillRect(0,0,512,96);g.fillStyle='#fff';g.font='bold 40px Georgia';g.textAlign='center';g.fillText(txt,256,62);
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,w*96/512),matCartel(new THREE.CanvasTexture(cv)));m.position.set(x,y,z);pq.add(m)}
caj('#f4f0e6',60,58,90,88,29,55,pq);caj('#a8482c',64,8,96,88,62,55,pq);caj('#4a2c14',12,24,1,88,12,100.6,pq);
for(const x of[70,106]){caj('#5a7a5a',12,14,1,x,18,100.6,pq);caj('#5a7a5a',12,14,1,x,42,100.6,pq)}
cartel('Casa cural',88,30,101.5,34,'#5a3a22');
for(const [x,z,w,d] of extra.slice(1))caj('#e8a23c',w,52,d,x,26,z,pq);
caj('#e8a23c',20,26,3,152,39,99,pq);caj('#8a3b28',64,3,92,154,53,55,pq);caj('#5a2030',61,1,87,154,2.6,55,pq);
cartel('Pizza de Película',154,40,101.5,52,'#b3261e');
for(const [x,z,w,d] of bajos)caj('#8c1f2a',w,6,d,x,5,z,pq);
caj('#111111',54,30,1,154,23,13,pq);cartel('Función: La noche dulce',154,24,14,48,'#1d3557');
for(const x of[171,177]){const q=new THREE.Mesh(new THREE.CylinderGeometry(4,4,1,12),M('#f2c14e'));q.position.set(x,8.6,80);pq.add(q)}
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
/* alcaldía según la foto */
const al=new THREE.Group();al.position.set(AL.x,0,AL.z);al.rotation.y=.479;S.add(al);apoyarEnTerreno(al,AL.x,AL.z);
caj('#b5654a',160,2.4,142,0,1.2,0,al);caj('#f4f0e6',110,66,92,0,33,0,al);caj('#f4f0e6',156,7,138,0,35,0,al);caj('#f4f0e6',156,8,138,0,66,0,al);
for(const [x,z] of columnas){caj('#cfc6b4',5,26,5,x,13,z,al);caj('#f4f0e6',5,24,5,x,50,z,al)}
function arcada(x,z,ancho,rot){for(const y of[24,52]){const k=new THREE.Mesh(new THREE.RingGeometry(ancho/2-3,ancho/2,14,1,0,Math.PI),superficie('#d29a1f',{esc:.05,fue:.5},{side:THREE.DoubleSide}));k.position.set(x,y,z);k.rotation.y=rot;k.scale.y=Math.min(1,18/ancho);al.add(k)}}
for(let i=-60;i<=60;i+=30)for(const z of[-69.5,69.5]){arcada(i,z,28,0);caj('#1c1c1c',27,1,1,i,48,z,al);for(let j=-12;j<=12;j+=6)caj('#1c1c1c',.8,9,.8,i+j,43.5,z,al)}
for(let j=-33;j<=33;j+=22)for(const x of[-78.5,78.5]){arcada(x,j,20,Math.PI/2);caj('#1c1c1c',1,1,19,x,48,j,al)}
for(let i=-75;i<=75;i+=30){['#fcd116','#003893','#ce1126'].forEach((c,n)=>caj(c,n?2:4,n?15:16,1,i+n*2.4+(n?1:0)-2,48,-70.5,al))}
for(const z of[-64,64]){const g=new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-78,70),new THREE.Vector2(78,70),new THREE.Vector2(0,100)])),superficie('#f4f0e6',{esc:.05,fue:.5},{side:THREE.DoubleSide}));g.position.z=z;al.add(g)}
const hueco=new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-20,76),new THREE.Vector2(20,76),new THREE.Vector2(0,88)])),new THREE.MeshBasicMaterial({color:'#3a261a',side:THREE.DoubleSide}));hueco.position.z=-64.6;al.add(hueco);
for(const l of[-1,1]){const t=caj('#a8482c',85,4,146,l*40,86,0,al);t.rotation.z=-l*.367}
letrero('Alcaldía de Villeta',AL.x-40,112,AL.z-80);
caj('#a0522d',70,35,45,lugares[3][1]+80,17,lugares[3][2]);caj('#7a3b22',16,90,16,lugares[3][1]+110,45,lugares[3][2]);
caj('#6d6a5c',160,120,40,lugares[5][1],60,lugares[5][2]-90);caj('#cdefff',44,122,3,lugares[5][1],60,lugares[5][2]-69);
const monte=esculpir(new THREE.ConeGeometry(1,1,28,10),(x,y,z)=>{const a=Math.atan2(z,x),r=1+Math.sin(a*5+y*4)*.12+Math.sin(a*11-y*7)*.07;return[x*r,y+Math.sin(a*3)*.05*(.5-y),z*r]});
for(let i=0;i<30;i++){const a=i/30*Math.PI*2,m=new THREE.Mesh(monte,superficie(i%2?'#2f4a30':'#3c5838',{tipo:'piedra',esc:.0016,fue:1.6,man:.5,mundo:true,oculta:false}));m.scale.set(900,400+i*137%350,900);m.position.set(W/2+Math.cos(a)*4700,150,W/2+Math.sin(a)*4700);S.add(m)}
const anillos=lugares.map(([n,x,y],i)=>{letrero(n,x,i==0?130:i==2?60:90,y);const a=new THREE.Mesh(new THREE.TorusGeometry(i==0?14:45,i==0?.5:.7,6,48),M('#e8dcc0'));a.rotation.x=Math.PI/2;a.position.set(x,i==0?2:4,y);a.visible=i!==0;S.add(a);apoyarEnTerreno(a,x,y,i==0?2:4);return a});
const puntos=[];for(const [,q] of MAPA.calles)for(const [x,y] of q)if(libre(x,y,12))puntos.push([x,y]);
function cercaDe(min,max){for(let i=0;i<300;i++){const [x,y]=puntos[Math.random()*puntos.length|0],d=Math.hypot(x-p.x,y-p.y);if(d>min&&d<max)return{x,y}}return null}
