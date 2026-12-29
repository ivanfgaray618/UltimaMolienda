/* iglesia según la foto */
const ig=new THREE.Group();ig.position.set(iglesia[0],0,iglesia[1]);ig.rotation.y=-2.68;S.add(ig);apoyarEnTerreno(ig,iglesia[0],iglesia[1]);
const blanco='#f7f2e8',oro='#d29a1f',osc='#2a1b14';
const alto=new THREE.Group();ig.add(alto);
function arco(x,y,z,a,h,lado){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=lado||0;alto.add(g);
 for(const [col,e,p] of[[oro,3,0],[osc,0,.4]]){caj(col,a+e*2,h,1,0,h/2,p,g);const k=new THREE.Mesh(new THREE.CircleGeometry(a/2+e,16,0,Math.PI),M(col));k.position.set(0,h,p+.6);g.add(k)}}
for(const [x,z,w,d] of muro){caj(blanco,w,20,d,x,10,z,ig);caj('#6b5444',w+1,7,d+1,x,3.5,z,ig);caj(blanco,w,52,d,x,46,z,alto)}
caj(blanco,105,48,5,0,48,100,alto);caj('#a8482c',106,4,206,0,74,0,alto);caj(oro,108,3,208,0,71,0,alto);
caj('#b5654a',100,1,200,0,1.5,0,ig);caj('#8c2f2a',16,1,180,0,2,5,ig);
for(const [x,z,w,d] of bancas)caj('#6b4024',w,5,d,x,4,z,ig);
caj('#f7f2e8',34,10,10,0,6,-90,ig);caj(oro,36,2,12,0,12,-90,ig);caj(oro,3,26,2,0,32,-97,ig);caj(oro,14,3,2,0,37,-97,ig);
const tri=new THREE.Shape([new THREE.Vector2(-50,72),new THREE.Vector2(50,72),new THREE.Vector2(0,104)]);
const fr=new THREE.Mesh(new THREE.ExtrudeGeometry(tri,{depth:5,bevelEnabled:false}),M(blanco));fr.position.z=96;alto.add(fr);
for(const s of[-1,1]){const b=caj(oro,60,4,7,s*25,89,99,alto);b.rotation.z=-s*.57}
for(const [x,w] of[[-31,14],[0,20],[32,14]]){for(const s of[-1,1])caj(oro,2,24,2,x+s*w/2,12,103,alto);const k=new THREE.Mesh(new THREE.RingGeometry(w/2-1,w/2+2,16,1,0,Math.PI),M(oro));k.position.set(x,24,103.5);alto.add(k)}
arco(0,48,102,7,13);
for(let i=0;i<6;i++)for(const s of[-1,1])arco(s*53,20,-80+i*30,11,30,s*Math.PI/2);
/* torre a la izquierda */
caj(blanco,36,54,36,-33,99,84,alto);for(const x of[-49,-17])for(const z of[68,100])caj(blanco,4,42,4,x,147,z,alto);caj(blanco,36,4,36,-33,168,84,alto);
for(const x of[-50,-16])for(const z of[67,101])caj(oro,4,170,4,x,85,z,alto);
for(const y of[78,122,168])caj(oro,44,5,44,-33,y,84,alto);
for(const y of[88])for(const [dx,dz,r] of[[0,18.6,0],[-18.6,0,-Math.PI/2],[18.6,0,Math.PI/2],[0,-18.6,Math.PI]])for(const s of[-7,7]){
 const x=-33+dx+Math.cos(r)*s,z=84+dz-Math.sin(r)*s;arco(x,y,z,9,17,r);const b=caj(blanco,11,7,2,x+Math.sin(r)*2,y+3,z+Math.cos(r)*2,alto);b.rotation.y=r}
const reloj=new THREE.Mesh(new THREE.CircleGeometry(9,20),M('#ffffff'));reloj.position.set(-33,112,102.8);alto.add(reloj);caj(osc,1,7,1,-33,115,103.5,alto);caj(osc,6,1,1,-30,112,103.5,alto);
const punta=new THREE.Mesh(techo,M(oro));punta.scale.set(34,30,34);punta.position.set(-33,185,84);alto.add(punta);caj(oro,2,18,2,-33,207,84,alto);caj(oro,9,2,2,-33,210,84,alto);
for(let i=0;i<12;i++){caj('#8a5a2b',10,3,3,-44,3*i+1.5,73+i*2.1,ig);caj('#8a5a2b',10,3,3,-32,39+3*i,96-i*2.1,ig)}
caj('#8a5a2b',22,3,6,-38,36,98,ig);
