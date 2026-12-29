/* lugares de la historia */
const pm=(x,y)=>[(x+700)*5,(y+700)*5];
// Flota Águila, Calle 7, projected from the church anchor into map coordinates.
const lugares=[['Flota Águila',-78.2,-208.6],['Parque La Molienda',-35,-55],['Iglesia de San Miguel Arcángel',-13,-7],['Trapiche panelero',-420,330],['Compuerta del Río Dulce',327,172],['Camino al Salto de los Micos',-600,-480]].map(([n,x,y])=>[n,...pm(x,y)]);
const inicioFlota=[lugares[0][1]-17,lugares[0][2]+92];
lugares[2][1]=CI[0]+31;lugares[2][2]=CI[1]+63;
lugares.forEach((l,i)=>marcar(l[1],l[2],i===0?175:60,2));
/* edificios reales */
for(let x=-125;x<=125;x+=20)for(let z=130;z<=360;z+=20)marcar(CI[0]+x*cs+z*sn,CI[1]-x*sn+z*cs,18,2);
marcar(AL.x,AL.z,125,2);
for(let x=60;x<=190;x+=20)for(let z=0;z<=140;z+=20)marcar(CI[0]+x*cs+z*sn,CI[1]-x*sn+z*cs,20,2);
lugares[1][1]=CI[0]+240*sn;lugares[1][2]=CI[1]+240*cs;
const iglesia=pm(0,18);for(let s=-120;s<=80;s+=20)marcar(iglesia[0]+s*.45,iglesia[1]+s*.89,60,2);
for(const q of reales){const f=new THREE.Shape(q.map(([x,y])=>new THREE.Vector2(x,-y))),m=new THREE.Mesh(new THREE.ExtrudeGeometry(f,{depth:45,bevelEnabled:false}),M('#e3cfa8'));m.rotation.x=-Math.PI/2;S.add(m);
 const xs=q.map(a=>a[0]),ys=q.map(a=>a[1]);apoyarEnTerreno(m,xs.reduce((a,b)=>a+b,0)/xs.length,ys.reduce((a,b)=>a+b,0)/ys.length);for(let x=Math.min(...xs);x<Math.max(...xs);x+=15)for(let y=Math.min(...ys);y<Math.max(...ys);y+=15){
  let d=false;q.forEach((a,i)=>{const b=q[(i+q.length-1)%q.length];if((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])d=!d});if(d&&dentro(x,y))grid[idx(x,y)]=1}}
/* casas de relleno a lo largo de las calles */
const casas=[];
for(const [a,q] of MAPA.calles){if(a<20)continue;for(let i=1;i<q.length;i++){const [ax,ay]=q[i-1],[bx,by]=q[i],L=Math.hypot(bx-ax,by-ay),ux=(bx-ax)/L,uy=(by-ay)/L;
 for(let s=25;s<L;s+=50)for(const l of[-1,1]){const d=a/2+28,x=ax+ux*s-uy*d*l,y=ay+uy*s+ux*d*l;
  const pts=[];for(const u of[-20,0,20])for(const v of[-18,0,18])pts.push([x+ux*u-uy*v,y+uy*u+ux*v]);
  if(casas.length<3000&&pts.every(([px,py])=>dentro(px,py)&&!grid[idx(px,py)])){casas.push([x,y,Math.atan2(ux,uy),l]);const llave=(x/60|0)+','+(y/60|0);(cubetas[llave]=cubetas[llave]||[]).push([x,y,Math.atan2(ux,uy)]);pts.forEach(([px,py])=>grid[idx(px,py)]=1)}}}}
const techo=new THREE.ConeGeometry(.72,1,4);techo.rotateY(Math.PI/4);
const muros=instancias(cubo,new THREE.MeshLambertMaterial(),casas.length),tejas=instancias(techo,M('#a8482c'),casas.length),colores=['#f4efe2','#e9b44c','#d9785a','#9cc3b8','#f4efe2'].map(x=>new THREE.Color(x));
casas.forEach(([x,y,r],i)=>{const h=30+i*7%3*10;fijar(muros,i,x,h/2,y,36,h,40,r);muros.setColorAt(i,colores[i%5]);fijar(tejas,i,x,h+8,y,42,16,46,r)});
/* instancing procedural: fachadas, árboles, arbustos y pasto */
let semilla=1551;const azar=()=>(semilla=semilla*16807%2147483647)/2147483647;
const puertas=instancias(cubo,M('#5a3418'),casas.length),ventanas=instancias(cubo,M('#37566b'),casas.length*2),zocalos=instancias(cubo,M('#7a5a48'),casas.length);
casas.forEach(([x,y,r,l],i)=>{const ax=Math.cos(r),az=-Math.sin(r),bx=Math.sin(r),bz=Math.cos(r),en=(d,w)=>[x+ax*d*l+bx*w,y+az*d*l+bz*w];
 let [px,pz]=en(18.3,0);fijar(puertas,i,px,8,pz,1,16,8,r);
 [-12,12].forEach((w,j)=>{[px,pz]=en(18.3,w);fijar(ventanas,i*2+j,px,15,pz,1,9,8,r)});
 [px,pz]=en(0,0);fijar(zocalos,i,px,2.5,pz,36.8,5,40.8,r)});
function sembrar(n,margen,poner){let i=0;for(let k_=0;k_<n*5&&i<n;k_++){const x=azar()*W,y=azar()*W;
 if([[0,0],[margen,0],[-margen,0],[0,margen],[0,-margen]].every(([a,b])=>dentro(x+a,y+b)&&!grid[idx(x+a,y+b)]))poner(x,y,i++)}return i}
const hojas=new THREE.IcosahedronGeometry(1,0),tallo=instancias(cubo,M('#5a4030'),1800),copas=instancias(hojas,new THREE.MeshLambertMaterial(),1800),matas=instancias(hojas,M('#4a8a35'),2500),pasto=instancias(new THREE.ConeGeometry(1,1,3),M('#6fa046'),7000);
const verdes=['#2f6b2a','#3f7d34','#56883a','#6a9a3a'].map(c=>new THREE.Color(c));
tallo.count=copas.count=sembrar(1800,20,(x,y,i)=>{const h=24+azar()*22,r=13+azar()*11;fijar(tallo,i,x,h/2,y,4,h,4,0);fijar(copas,i,x,h+r*.5,y,r,r*.8,r,azar()*6);copas.setColorAt(i,verdes[i%4]);
 const llave=(x/60|0)+','+(y/60|0);(troncos[llave]=troncos[llave]||[]).push([x,y])});
matas.count=sembrar(2500,10,(x,y,i)=>{const r=3+azar()*4;fijar(matas,i,x,r*.6,y,r,r*.7,r,azar()*6)});
pasto.count=sembrar(7000,4,(x,y,i)=>{const h=2+azar()*3;fijar(pasto,i,x,h/2-1,y,1.5,h,1.5,azar()*6)});
