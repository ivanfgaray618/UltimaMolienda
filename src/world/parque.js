/* Parque principal y costado de la Calle 4, levantados a partir de fotos de la calle: iglesia, casa del balcón,
   Cinema Villeta, alcaldía, jardineras con banca y baranda ondulada, carpa, quioscos y árboles podados en cono.
   Todo va en coordenadas locales de la iglesia: +z sale de la fachada hacia el parque, +x corre por la Calle 4. */
const matAdoquin=superficie('#ffffff',{tipo:'ladrillo',esc:.05,fue:1,man:.6,mundo:true,oculta:false,charcos:true,brillo:18},{vertexColors:true}),
 matJardin=superficie('#ffffff',{tipo:'hierba',esc:.05,fue:1,man:.6,mundo:true,oculta:false},{vertexColors:true}),
 matFachada=superficie('#ffffff',{tipo:'estuco',esc:.11,fue:.38,man:.3,nocturno:true,muro:true,porVertice:true},{vertexColors:true}),
 matSilleria=superficie('#ffffff',{tipo:'piedra',esc:.09,fue:.3,man:.4,brillo:14},{vertexColors:true}),
 matLona=superficie('#ffffff',{tipo:'tela',esc:.12,fue:.4,man:.45,brillo:20},{vertexColors:true,side:THREE.DoubleSide});
/* Mampostería irregular (zócalo de la iglesia): celdas de Voronoi con pega clara, dibujadas una sola vez. */
const texMamposteria=(()=>{const T=512,cv=document.createElement('canvas');cv.width=cv.height=T;const g=cv.getContext('2d'),im=g.createImageData(T,T),n=9,pt=[];let s=4711;const az=()=>(s=s*16807%2147483647)/2147483647;
 for(let j=0;j<n;j++)for(let i=0;i<n;i++)pt.push([(i+.15+az()*.7)/n,(j+.15+az()*.7)/n,az()]);
 for(let y=0;y<T;y++)for(let x=0;x<T;x++){const u=x/T,v=y/T;let a=9,b=9,c=0;const ci=u*n|0,cj=v*n|0;for(let j=-2;j<3;j++)for(let i=-2;i<3;i++){const q=pt[(cj+j+n)%n*n+(ci+i+n)%n],ox=Math.floor((ci+i)/n),oy=Math.floor((cj+j)/n),d=Math.hypot(u-q[0]-ox,(v-q[1]-oy)*1.25);if(d<a){b=a;a=d;c=q[2]}else if(d<b)b=d}
  const k_=Math.min(1,(b-a)*110),t_=.62+c*.5,i=(y*T+x)*4,m=1-k_;im.data[i]=(66*t_)*k_+150*m;im.data[i+1]=(68*t_)*k_+144*m;im.data[i+2]=(74*t_)*k_+132*m;im.data[i+3]=255}
 g.putImageData(im,0,0);const t_=new THREE.CanvasTexture(cv);t_.wrapS=t_.wrapT=THREE.RepeatWrapping;t_.anisotropy=ANISO;return t_})();
const matMamposteria=vestir(new THREE.MeshStandardMaterial({map:texMamposteria,roughness:.8}),{tipo:'piedra',esc:.1,fue:.8,man:.35});
/* Caja con la textura repetida a escala real (12 unidades por baldosa) */
function muroPiedra(padre,w,h,d,x,y,z,ry=0){const g=new THREE.BoxGeometry(w,h,d),n=g.attributes.normal,q=g.attributes.position,uv=g.attributes.uv,c=Math.cos(ry),s=Math.sin(ry);
 for(let i=0;i<q.count;i++){const a=q.getX(i)*c+q.getZ(i)*s+x,b=q.getZ(i)*c-q.getX(i)*s+z,f=Math.abs(n.getX(i))>.5?b*(Math.abs(c)>.5?1:0)+a*(Math.abs(c)>.5?0:1):Math.abs(n.getY(i))>.5?a:a*(Math.abs(c)>.5?1:0)+b*(Math.abs(c)>.5?0:1);uv.setXY(i,f/22,(Math.abs(n.getY(i))>.5?b:q.getY(i)+y)/22)}
 const m=new THREE.Mesh(g,matMamposteria);m.position.set(x,y,z);m.rotation.y=ry;m.castShadow=m.receiveShadow=true;padre.add(m);return m}
/* Obra: un molde por material; al final sale una malla por material. */
const obra=()=>({e:new Molde(),t:new Molde(),u:new Molde(),p:new Molde(),l:new Molde()});
function montarObra(o,grupo){for(const [k_,mat] of [['e',matFachada],['t',matTeja],['u',matUtil],['p',matSilleria],['l',matLona]])if(o[k_].q.length)grupo.add(o[k_].malla(mat))}
/* Muro con vanos en arco. vanos: [centro, ancho, arranque del arco, base]. La cara queda en z=0 y el espesor va hacia atrás. */
function muroArcos(w,h,vanos,esp){const s=new THREE.Shape([new THREE.Vector2(-w/2,0),new THREE.Vector2(w/2,0),new THREE.Vector2(w/2,h),new THREE.Vector2(-w/2,h)]);
 for(const [c_,a,y,b=0] of vanos){const q=new THREE.Path();q.moveTo(c_-a/2,b+.01);q.lineTo(c_+a/2,b+.01);q.lineTo(c_+a/2,y);q.absarc(c_,y,a/2,0,Math.PI,false);q.lineTo(c_-a/2,b+.01);s.holes.push(q)}
 return new THREE.ExtrudeGeometry(s,{depth:esp,bevelEnabled:false,curveSegments:10}).translate(0,0,-esp)}
const discoArco=(a,n=12)=>geoCache('da'+a+n,()=>new THREE.CircleGeometry(a/2,n,0,Math.PI)),aroArco=(r0,r1,p_=1)=>geoCache('aa'+[r0,r1,p_],()=>{const s=new THREE.Shape();s.absarc(0,0,r1,0,Math.PI,false);s.absarc(0,0,r0,Math.PI,0,true);return new THREE.ExtrudeGeometry(s,{depth:p_,bevelEnabled:false,curveSegments:12})});
/* Hoja de puerta en arco con tablones y herrajes */
function puertaArco(m,x,y,z,a,h,c,rot=0){const cs_=Math.cos(rot),sn_=Math.sin(rot),P=(u,v,w)=>({x:x+u*cs_+w*sn_,y:y+v,z:z-u*sn_+w*cs_,ry:rot});m.pon(cuboBase,c,{...P(0,h/2,0),sx:a,sy:h,sz:.6}).pon(discoArco(a),c,P(0,h,.3));for(let i=-a/2+a/8;i<a/2;i+=a/4)m.pon(cuboBase,oscurecer(c,.7),{...P(i,h/2+a*.12,.4),sx:.25,sy:h+a*.2,sz:.3});for(let j=1.5;j<h;j+=2.6)for(let i=-a/2+.9;i<a/2;i+=a/5)m.pon(geoEsf(5),'#8a7a5a',{...P(i,j,.5),sx:.22,sy:.22,sz:.22})}
/* Baranda de hierro forjado: pasamanos, varillas y volutas */
function baranda(m,a,b,alto_=5.4,c='#1d1c1c',paso_=1.15){const l=Math.hypot(b[0]-a[0],b[2]-a[2]),n=Math.max(1,Math.round(l/paso_)),ang=-Math.atan2(b[2]-a[2],b[0]-a[0]);m.barra(c,.24,[a[0],a[1]+alto_,a[2]],[b[0],b[1]+alto_,b[2]],{s:6}).barra(c,.18,[a[0],a[1]+.6,a[2]],[b[0],b[1]+.6,b[2]],{s:5}).barra(c,.13,[a[0],a[1]+alto_*.78,a[2]],[b[0],b[1]+alto_*.78,b[2]],{s:5});
 for(let i=0;i<=n;i++){const f=i/n,x=a[0]+(b[0]-a[0])*f,z_=a[2]+(b[2]-a[2])*f;m.pon(geoCil(.1,.1,1,4),c,{x,y:a[1]+alto_/2,z:z_,sx:1,sy:alto_,sz:1});if(i%4==2)for(const y of[.34,.6])m.pon(geoToro(.75,.1,10),c,{x,y:a[1]+alto_*y,z:z_,ry:ang})}}
/* Alero de teja de barro sobre canes de madera oscura. Cae hacia +z desde (y,z). */
function alero(o,x0,x1,y,z0,z1,cae,{canes=true,col='#a5472c'}={}){const l=Math.hypot(z1-z0,cae),a=Math.atan2(cae,z1-z0),w=x1-x0,cx=(x0+x1)/2,cy=y-cae/2,cz=(z0+z1)/2;o.t.caja(col,w,1,l,cx,cy,cz,{rx:a,b:.2});for(let x=x0+1.2;x<x1;x+=2.5)o.t.cil(((x*7|0)%3)?'#9a4128':'#b0573a',.78,.78,l,x,cy+.6,cz,{rx:Math.PI/2+a,s:6});
 if(canes)for(let x=x0+2;x<x1;x+=4.6)o.u.caja('#2c1c12',.9,1.1,Math.min(l,9),x,cy-1.4-(Math.min(l,9)-l)*-.0,z1-4.6-(0),{rx:a,b:.15})}
function dovelas(m,x,y,z,r,c,n=13){for(let i=0;i<n;i++){const a=(i+.5)/n*Math.PI;m.caja(i%2?c:oscurecer(c,.88),r*Math.PI/n*.98,2,.7,x+Math.cos(a)*(r+1),y+Math.sin(a)*(r+1),z,{rz:a-Math.PI/2,b:.1})}}
/* Ventana con reja tipo jaula: barrotes, copete y volutas blancas como en la casa del balcón */
function ventanaReja(o,x,y,z,w,h,c='#e8e2d2'){o.u.bloque('#17191c',w,h,.6,x,y,z+.1,{ru:.15});for(let i=1;i<4;i++)o.u.bloque('#d9ccae',.35,h,.5,x-w/2+w*i/4,y,z+.5);for(let j=1;j<6;j++)o.u.bloque('#d9ccae',w,.3,.5,x,y-h/2+h*j/6,z+.5);o.e.caja('#e2c79a',w+3,1.3,3.4,x,y-h/2-1,z+1.4,{b:.2});
 for(let i=0;i<=8;i++){const u=x-w/2-.4+(w+.8)*i/8;o.u.pon(geoCil(.13,.13,1,4),c,{x:u,y,z:z+2.6,sy:h+1.4,sx:1,sz:1})}for(let j=0;j<=5;j++)o.u.caja(c,w+1.2,.2,.24,x,y-h/2+h*j/5,z+2.6,{b:.04});
 for(let j=0;j<3;j++)for(let i=0;i<4;i++)o.u.pon(geoToro(.72,.1,10),c,{x:x-w/2+w*(i+.5)/4,y:y-h/2+h*(j*2+1)/6,z:z+2.8});for(let i=0;i<5;i++)o.u.pon(geoToro(.9,.12,10,Math.PI*1.4),c,{x:x-w/2+w*i/4,y:y+h/2+1.3,z:z+2.6,rz:i})}
/* ---- Piso del parque ---- */
const RP={x0:-46,x1:344,z0:134,z1:452},PLAZA_ALTO=.45,contornoPlaza=[[-46,137],[345,125],[334,455],[-64,434]];
{const f=new THREE.Shape(contornoPlaza.map(([x,z])=>new THREE.Vector2(x,-z))),m=new Molde().pon(new THREE.ShapeGeometry(f),'#94685a',{y:PLAZA_ALTO,rx:-Math.PI/2});
 /* franjas de tableta verde en diagonal y cañuela de la Calle 4 */
 const franja=(a,b,w,c,y)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);m.pon(cuboBase,c,{x:(a[0]+b[0])/2,y,z:(a[1]+b[1])/2,sx:l,sy:.12,sz:w,ry:-Math.atan2(b[1]-a[1],b[0]-a[0])})};
 franja([190,128],[335,330],7,'#4d6b62',PLAZA_ALTO+.02);franja([335,150],[190,350],7,'#4d6b62',PLAZA_ALTO+.03);franja([186,140],[186,430],6,'#4d6b62',PLAZA_ALTO+.04);franja([190,350],[330,350],5,'#7d7468',PLAZA_ALTO+.05);
 franja([-52,121.6],[350,110],1.1,'#2d2624',.2);franja([-52,123.4],[350,111.8],.3,'#2d2624',.2);for(const [x,z] of[[66,112],[150,118],[262,106],[40,128]])franja([x-4,z],[x+4,z-.24],7,'#5c5348',.22);
 const g=new THREE.Mesh(m.geo(),matAdoquin);g.receiveShadow=true;pq.add(g)}
/* ---- Jardineras ---- */
const jardines=[],sitioArbol=[];
const L2M=(x,z)=>{const [a,b]=mundoLocal(x,z);return{x:a,z:b}};
/* Barre un perfil [separación hacia adentro, altura] por una curva cerrada. */
function barrer(q,perfil,color){const P=[],N=q.length,m=perfil.length;const nor=q.map((v,i)=>{const a=q[(i+N-1)%N],b=q[(i+1)%N],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;return[-dz/l,dx/l]}),e=(i,j)=>[q[i%N][0]+nor[i%N][0]*perfil[j][0],perfil[j][1],q[i%N][1]+nor[i%N][1]*perfil[j][0]];
 for(let i=0;i<N;i++)for(let j=0;j+1<m;j++){const a=e(i,j),b=e(i+1,j),c_=e(i+1,j+1),d=e(i,j+1);P.push(...a,...c_,...b,...a,...d,...c_)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();return g}
const setosL=[],amarillosL=[],setoG=(()=>{const f=new Follaje(21),c=['#7fa850','#94ba58','#6a9444','#a8c460'];for(let i=-1;i<2;i++)f.copa(i*2.5,2.1,0,2.4,2,2.1,13,3.6,c,1);return f.geo()})(),setoAmarillo=new Follaje(23).copa(0,1.3,0,2.1,1.3,2.1,15,2.7,['#d8dc58','#c2cc48','#a8bc48','#e6e070'],1).geo();
function jardin(pts,{seto=true,baranda_=true}={}){const cu=new THREE.CatmullRomCurve3(pts.map(([x,z])=>new THREE.Vector3(x,0,z)),true,'catmullrom',.4),n=Math.round(cu.getLength()/5),q=cu.getSpacedPoints(n).slice(0,n).map(v=>[v.x,v.z]);
 let ar=0;q.forEach((a,i)=>{const b=q[(i+1)%n];ar+=a[0]*b[1]-b[0]*a[1]});if(ar<0)q.reverse();/* interior siempre a la izquierda del recorrido */
 const m=new Molde();m.pon(barrer(q,[[0,0],[0,2.1],[.25,2.35],[3.1,2.35],[3.1,3.5],[4.3,3.5],[4.3,2.2]]),'#93705a');pq.add(m.malla(matSilleria));
 const dentroQ=q.map((a,i)=>{const b=q[(i+n-1)%n],c_=q[(i+1)%n],dx=c_[0]-b[0],dz=c_[1]-b[1],l=Math.hypot(dx,dz)||1;return[a[0]-dz/l*4,a[1]+dx/l*4,dx/l,dz/l]});
 const t_=new Molde().pon(new THREE.ShapeGeometry(new THREE.Shape(dentroQ.map(([x,z])=>new THREE.Vector2(x,-z)))),'#4f6a34',{y:2.75,rx:-Math.PI/2}),g=new THREE.Mesh(t_.geo(),matJardin);g.receiveShadow=true;pq.add(g);
 if(baranda_){const b=new Molde();let ant=null;for(let i=0;i<=n*2;i++){const a=dentroQ[(i>>1)%n],c_=dentroQ[((i>>1)+(i&1))%n],x=(a[0]+c_[0])/2,z_=(a[1]+c_[1])/2,y=5.9+Math.sin(i*.42)*.85,v=[x,y,z_];if(ant)b.barra('#22252a',.34,ant,v,{s:6}).barra('#22252a',.16,[ant[0],ant[1]-1.5,ant[2]],[x,y-1.5,z_],{s:4});if(i%4==0)b.barra('#22252a',.36,[x,2.6,z_],[x,y,z_],{s:6});ant=v}pq.add(b.malla(matUtil))}
 for(let i=0;i<n;i++){const a=q[i],b=q[(i+1)%n],w=L2M((a[0]+b[0])/2-(b[1]-a[1])/Math.hypot(b[0]-a[0],b[1]-a[1])*2.2,(a[1]+b[1])/2+(b[0]-a[0])/Math.hypot(b[0]-a[0],b[1]-a[1])*2.2),d=L2M(b[0],b[1]),o=L2M(a[0],a[1]);obstaculo({...w,r:Math.atan2(d.x-o.x,d.z-o.z),w:4.4,d:Math.hypot(d.x-o.x,d.z-o.z)+.8,bajo:true})}
 if(seto)for(let i=0;i<n;i++)if((i*7+pts.length)%23>2){const [x,z_,dx,dz]=dentroQ[i],w=L2M(x-dz*5,z_+dx*5),v=L2M(x+dx,z_+dz),o=L2M(x,z_);setosL.push({...w,y:2.6,r:Math.atan2(-(v.z-o.z),v.x-o.x),s:.82+(i*13%7)*.05,sy:.9+(i*5%4)*.08})}
 const xs=dentroQ.map(a=>a[0]),zs=dentroQ.map(a=>a[1]);for(let x=Math.min(...xs);x<Math.max(...xs);x+=1.6)for(let z_=Math.min(...zs);z_<Math.max(...zs);z_+=1.6)if(enPoli(x,z_,dentroQ))pisarVereda(...mundoLocal(x,z_),2);
 jardines.push(dentroQ)}
/* NO: jardín largo frente a la iglesia y la casa del balcón, con la esquina curva de la foto */
jardin([[-32,152],[10,147],[60,146],[110,146],[150,150],[166,166],[158,186],[120,190],[84,206],[40,210],[-10,208],[-34,196],[-40,172]]);
/* costados del patio de la carpa */
jardin([[-38,236],[-20,226],[-6,240],[-6,300],[-6,360],[-14,398],[-38,408],[-50,390],[-50,320],[-46,268]]);
jardin([[30,392],[90,388],[140,392],[166,404],[164,428],[130,438],[70,436],[20,430],[8,412]]);
jardin([[146,226],[164,232],[170,262],[168,320],[164,360],[148,368],[138,350],[140,300],[138,250]]);
/* ---- Árboles: palma real, mango viejo y los conos podados del costado de la alcaldía ---- */
const palmaReal=(()=>{const m=new Molde(),f=new Follaje(31);m.torno('#efece2',[[2.7,-1],[2.5,2],[2.15,11.5]],0,0,0,{s:12}).torno('#a89a86',[[2.15,11.5],[1.9,24],[1.75,38],[1.5,47]],0,0,0,{s:12});for(let y=14;y<46;y+=3)m.toro('#8d7f6c',2-(y-12)*.012,.13,0,y,0,{rx:Math.PI/2,s:10});m.torno('#7fa04a',[[1.5,47],[1.75,49],[1.45,55],[.7,59]],0,0,0,{s:10});
 for(let i=0;i<17;i++)f.fronda(0,58,0,i*2.4,21,1.5-i/17*1.2,.4+i/17*1.05,4.6,['#7aa848','#8fba54','#6a983e'][i%3],7);return[m.geo(),f.geo()]})(),
 mangoViejo=(()=>{const m=new Molde(),f=new Follaje(33),c=['#5c8a3a','#73a044','#4a7830','#b0b04a','#86a848'];m.torno('#ece9e0',[[4.6,-1],[3.6,1.5],[3.2,9]],0,0,0,{s:12});for(const [a,l] of[[.4,15],[2.5,17],[4.6,14]]){const b=[Math.cos(a)*7,22,Math.sin(a)*7];m.barra('#4d3a2c',2,[Math.cos(a)*.8,8,Math.sin(a)*.8],b,{s:8});for(const d of[-.5,.5]){const e=[Math.cos(a+d)*l,34,Math.sin(a+d)*l];m.barra('#4d3a2c',1,b,e,{s:6});f.copa(e[0],38,e[2],12,8.5,12,34,12,c,0)}}
  f.copa(0,44,0,20,10,20,64,14,c,0);for(let i=0;i<14;i++){const a=i*2.4;m.esf(i%3?'#8a9a3a':'#d09a34',.8,1.2,.8,Math.cos(a)*15,27+i%4*2,Math.sin(a)*15,{s:6}).barra('#6b7a3a',.06,[Math.cos(a)*15,28+i%4*2,Math.sin(a)*15],[Math.cos(a)*15,33+i%4*2,Math.sin(a)*15],{s:3})}return[m.geo(),f.geo()]})(),
 arbolCono=(()=>{const m=new Molde().torno('#5a4636',[[1.7,-1],[1.2,2],[1,14]],0,0,0,{s:9}).barra('#5a4636',.8,[0,12,0],[0,46,0],{s:6}),f=new Follaje(35),c=['#4a7a3c','#5a8a46','#3c6832','#6c9a4e'];for(const [y,r,h,n] of[[17,14.5,7,56],[26,12.2,7,46],[34,9.2,6.5,34],[42,5.8,6,22],[49,2.6,5,10]])f.copa(0,y,0,r,h,r,n,8.6,c,1);return[m.geo(),f.geo()]})();
const troncoEn=(x,z)=>{const w=L2M(x,z),l=(w.x/60|0)+','+(w.z/60|0);(troncos[l]=troncos[l]||[]).push([w.x,w.z]);return w};
const poner=(lista,s0)=>lista.map(([x,z,s=1],i)=>({...troncoEn(x,z),y:PLAZA_ALTO,r:i*2.1,s:s*s0}));
manojoArbol(palmaReal,poner([[-18,170],[-6,176],[70,166],[80,172],[128,164],[-28,270],[-30,340],[64,414],[78,418],[152,256],[156,330],[118,412]],1));
manojoArbol(mangoViejo,poner([[36,182,.95],[108,172,.8],[100,416,.95],[154,292,.8]],1));
const conos=[[212,166],[258,160],[304,170],[214,262],[262,238],[306,268],[232,396],[288,400]];manojoArbol(arbolCono,poner(conos.map(q=>[...q,1.05]),1));
{const m=new Molde();for(const [x,z] of conos){const c=[];for(let i=0;i<28;i++){const a=i/28*Math.PI*2;c.push([x+Math.cos(a)*11,z+Math.sin(a)*11])}m.pon(barrer(c,[[0,0],[0,2],[1.4,2],[1.4,1.4]]),'#7d6553').cil('#4a3a28',9.8,9.8,.3,x,1.5,z,{s:24});obstaculo({...L2M(x,z),radio:11,bajo:true});for(let i=0;i<13;i++){const a=i*2.4,r=4+i%3*2;amarillosL.push({...L2M(x+Math.cos(a)*r,z+Math.sin(a)*r),y:1.5,r:a,s:.95+i%3*.2})}}pq.add(m.malla(matSilleria))}
manojo(setoG,matFolla,setosL);manojo(setoAmarillo,matFolla,amarillosL,{alcance:.85});
{const l=[[],[]];for(const [i,q] of jardines.entries()){const xs=q.map(a=>a[0]),zs=q.map(a=>a[1]);let n=0;for(let k_=0;k_<70&&n<16;k_++){const x=Math.min(...xs)+azar()*(Math.max(...xs)-Math.min(...xs)),z_=Math.min(...zs)+azar()*(Math.max(...zs)-Math.min(...zs));if(!enPoli(x,z_,q)||q.some(a=>Math.hypot(a[0]-x,a[1]-z_)<9))continue;l[(n+i)%3?0:1].push({...L2M(x,z_),y:2.5,r:azar()*6,s:.7+azar()*.5});n++}}manojoArbol(arbusto,l[0]);manojo(platano,matHoja,l[1])}
/* ---- Patio de la carpa ---- */
{const o=obra(),x0=14,x1=126,z0=232,z1=368;o.p.caja('#8d8a84',x1-x0+10,.5,z1-z0+6,70,PLAZA_ALTO+.1,300,{b:.05});for(let x=x0;x<x1;x+=16)o.p.bloque('#6d6a66',.25,.52,z1-z0+6,x,PLAZA_ALTO+.12,300);
 /* lona tensada con dos mástiles y borde festoneado */
 const lona=new THREE.PlaneGeometry(112,92,28,22).rotateX(-Math.PI/2),q=lona.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),z_=q.getZ(i),a=Math.hypot((x+27)/34,z_/34),b=Math.hypot((x-27)/34,z_/34),pico=15*Math.exp(-a*1.7)+15*Math.exp(-b*1.7),fx=Math.abs(x)/56,fz=Math.abs(z_)/46;q.setXYZ(i,x*(1-.07*Math.sin((z_/46+1)*Math.PI/2)*fx),30+pico-5*fx*fx*Math.cos(z_/46*1.4)-3*fz*fz*Math.cos(x/56*1.4),z_*(1-.08*Math.cos(x/56*Math.PI/2)*fz))}lona.computeVertexNormals();o.l.pon(lona,'#d8d2bd',{x:70,z:290});
 for(const [x,z_] of[[15,245],[70,243],[125,245],[15,335],[70,337],[125,335]]){for(const a of[-1.1,1.1])for(const b of[-1.1,1.1])o.u.pon(geoCil(.22,.22,1,5),'#26282c',{x:x+a,y:14,z:z_+b,sx:1,sy:28,sz:1});for(let y=1;y<27;y+=3.4)for(const s of[-1,1]){o.u.barra('#26282c',.12,[x-1.1*s,y,z_-1.1],[x+1.1*s,y+3,z_-1.1],{s:4}).barra('#26282c',.12,[x-1.1,y,z_-1.1*s],[x-1.1,y+3,z_+1.1*s],{s:4})}obstaculo({...L2M(x,z_),radio:2.2})}
 for(const z_ of[245,335]){for(const y of[25.4,27.6])o.u.barra('#26282c',.26,[15,y,z_],[125,y,z_],{s:5});for(let x=15;x<125;x+=5)o.u.barra('#26282c',.12,[x,25.4,z_],[x+2.5,27.6,z_],{s:4}).barra('#26282c',.12,[x+2.5,27.6,z_],[x+5,25.4,z_],{s:4})}
 for(const x of[15,125]){for(const y of[25.4,27.6])o.u.barra('#26282c',.26,[x,y,245],[x,y,335],{s:5})}
 /* tarima al fondo con consola vieja */o.p.caja('#5f5046',56,3.4,20,70,2,356,{b:.2});obstaculo({...L2M(70,356),r:CR,w:56,d:20,bajo:true});for(const x of[48,92])o.u.caja('#17181a',7,12,6,x,9.6,360,{b:.3}).esf('#2a2c30',2.4,2.4,.8,x,8,356.8,{s:12}).esf('#2a2c30',1.6,1.6,.8,x,12.4,356.8,{s:12});
 montarObra(o,pq)}
/* ---- Quioscos, casetas y carritos de comida ---- */
{const o=obra(),caja_=(x,z,w,d,bajo)=>obstaculo({...L2M(x,z),r:CR,w,d,bajo});
 const quiosco=(x,z)=>{for(const a of[-6,6])for(const b of[-5,5])o.u.caja('#6b3f26',1.1,14,1.1,x+a,7,z+b,{b:.15});o.e.caja('#b4573a',11,5,9,x,2.7,z,{b:.2});o.e.caja('#c33a2c',9,5,1.2,x,8,z-3.4,{b:.2});o.p.caja('#8a7f72',14,1,12,x,.8,z);for(const s of[-1,1]){o.t.caja('#a5472c',18.5,.8,11,x,16.6,z+s*4.7,{rx:s*.42,b:.2});for(let i=-8.4;i<9;i+=2.4)o.t.cil('#93402a',.7,.7,11,x+i,17.1,z+s*4.9,{rx:Math.PI/2+s*.42,s:6})}o.t.cil('#7c321f',1,1,18.6,x,18.9,z,{rz:Math.PI/2,s:7});caja_(x,z,14,12)};
 quiosco(24,222);quiosco(116,222);
 const sombrilla=(x,z,c,r=9)=>{o.u.pon(geoCil(.25,.25,1,6),'#ddd8cc',{x,y:8,z,sx:1,sy:16,sz:1});o.l.pon(new THREE.ConeGeometry(r,3.6,10,1,true),c,{x,y:16,z}).pon(new THREE.CylinderGeometry(r,r,1.2,10,1,true),oscurecer(c,.85),{x,y:13.7,z})};
 const toldo=(x,z,w,d,y,c,c2)=>{for(let i=0;i<w;i+=3)o.l.caja(i/3%2?c:c2,3,.35,d,x-w/2+i+1.5,y,z,{b:.05}).caja(i/3%2?c:c2,3,2.2,.3,x-w/2+i+1.5,y-1.1,z+d/2,{b:.05})};
 /* carrito de fritos con toldo azul */
 const carrito=(x,z,c,c2)=>{o.u.caja('#d9d4c8',18,6.4,8,x,4.6,z,{b:.4}).caja(c,18.2,3.4,8.2,x,4.2,z,{b:.3}).caja('#c9ced2',17,.6,7.4,x,8,z);for(const a of[-8,8])for(const b of[-3.4,3.4])o.u.pon(geoCil(.2,.2,1,5),'#c9ced2',{x:x+a,y:12,z:z+b,sx:1,sy:8,sz:1});toldo(x,z,21,12,16.4,c,c2);for(const a of[-6,6])o.u.cil('#1c1c1e',2,2,1,x+a,2,z+4.2,{rx:Math.PI/2,s:14}).cil('#8d9498',.8,.8,1.2,x+a,2,z+4.2,{rx:Math.PI/2,s:8});for(let i=0;i<6;i++)o.u.caja(['#e8c23a','#d8482e','#5a9a4a'][i%3],1.8,1.6+i%2,1.6,x-6.4+i*2.5,9.2,z-1+i%2*1.8,{b:.2});caja_(x,z,19,9)};
 carrito(238,196,'#2e78c4','#e8edf2');carrito(320,214,'#3a9a58','#f0ece0');carrito(196,318,'#2e78c4','#e8edf2');
 /* carro de helados rojo volcado */o.u.caja('#c8242c',9,5,5,206,2.8,196,{ry:.7,rz:1.45,b:.8}).caja('#f3efe6',5,3,5.1,206,3,196,{ry:.7,rz:1.45,b:.4});sombrilla(214,206,'#d8323a',5);
 /* caseta rosada */{const x=186,z=214;for(const a of[-9,9])for(const b of[-6,6])o.u.pon(geoCil(.25,.25,1,5),'#e6e0d2',{x:x+a,y:9,z:z+b,sx:1,sy:18,sz:1});toldo(x,z,20,14,18.6,'#d84a92','#e65fa4');for(const s of[-1,1])o.l.caja('#e9dfcf',.3,15,5,x+s*9.4,8,z+3,{rz:s*.12});o.u.caja('#e9e2d2',15,6,4,x,3.6,z-2,{b:.3}).caja('#d8323a',3,5,3,x-4,9,z-3,{b:.3}).caja('#3aa66a',3,4,3,x+3,8.6,z-3,{b:.3});caja_(x,z-2,16,6)}
 /* mesas con sombrilla roja */for(const [x,z] of[[316,330],[322,356],[304,346],[318,384],[300,372]]){sombrilla(x,z,'#c22f2c');o.u.torno('#efe9dc',[[.4,0],[.4,4],[3.6,4.2],[3.6,4.6],[0,4.6]],x,.5,z,{s:14});for(let i=0;i<3;i++){const a=i*2.1+x;if((x+i)%4==0)o.u.caja('#efe9dc',2.6,.4,2.6,x+Math.cos(a)*6,1.6,z+Math.sin(a)*6,{rz:1.3,ry:a});else o.u.caja('#efe9dc',2.6,.4,2.6,x+Math.cos(a)*6,3,z+Math.sin(a)*6,{ry:-a}).caja('#efe9dc',.4,3.4,2.6,x+Math.cos(a)*7.3,4.6,z+Math.sin(a)*7.3,{ry:-a})}obstaculo({...L2M(x,z),radio:3.6,bajo:true})}
 montarObra(o,pq)}
/* Faroles dobles del parque */
{const g=new Molde().torno('#c9c2b4',[[1.9,0],[1.7,2.4],[1.1,2.8]],0,0,0,{s:10}).torno('#2a2c30',[[.75,2.6],[.5,6],[.38,36]],0,0,0,{s:10});for(const s of[-1,1])g.barra('#2a2c30',.22,[0,33+s,0],[s*7,36+s,0],{s:6}).caja('#8d9296',4.6,.9,2,s*8.6,36.4+s,0,{rz:-s*.1}).caja('#ffd9a0',3.6,.4,1.6,s*8.6,35.8+s,0,{luz:4.5,b:.1});
 const l=[[176,160],[-52,216],[132,214],[8,222],[240,216],[180,384],[286,196],[250,330],[330,300],[4,380],[134,378],[300,410]].map(([x,z],i)=>{const w=L2M(x,z);obstaculo({...w,radio:1.6});const f={x:w.x,y:0,z:w.z,color:i%4==2?'#dfe8ff':'#ffc078',f:1.7,r:120,noche:true,parpadeo:i%5==1};alActualizarTerreno(()=>f.y=alturaTerreno(f.x,f.z)+33);fuentes.push(f);return{...w,y:.4,r:i*.9}});manojo(g.geo(),matUtil,l)}
/* ---- Casa del balcón ---- */
{const o=obra(),c='#dba56c',cl='#ecd2a4';
 /* casa con sala al nivel del parque: origen (x,z) de la cara exterior */
 const casaP=(col,x,z,op,cas,uso,n)=>{const q=L2M(x,z),L=nuevoLocal({x:q.x,z:q.z,r:CR,nivel:true,piso:.7,tipo:uso,...op}),mm=new Molde(),mu=new Molde();cascara(mm,L,{col,m2:mu,...cas});amoblar(mu,L,uso,n);girarMolde(o.e,mm,x,z,0);const g=new THREE.Mesh(mu.geo(),matSala);g.position.set(x,0,z);g.receiveShadow=true;pq.add(g);return L};
 muroPiedra(pq,141,22,90,122,-10.95,55);
 casaP(c,98,100,{w:48,d:90,techo:19,alto:55,puertas:[{x:18,z:-10,w:8,h:14,c:'#4a2a16'}]},{zf:-10,D:80,h:50,sala:[-22.4,22.4,-46],huecos:[[18,8,15]],dentro:'#e8d4b0'},'hotel',3).muros.push(...pedazos(-24,24,-1.5,3,[[18,9.4]]));
 casaP('#efe7d6',132,98,{w:17,d:86,techo:18,alto:46,puertas:[{x:-4,z:-1,w:7,h:14,c:'#5a3018'}]},{sala:[-7.3,7.3,-32],huecos:[[-4,7,15]]},'vivienda',5);
 casaP('#f3efe6',184.5,96,{w:15,d:84,techo:16,alto:46,puertas:[{x:0,z:-1,w:10,h:13}]},{sala:[-6.3,6.3,-28],huecos:[[0,10,14]]},'tienda',4);
 casaP(c,63,100,{w:22,d:90,techo:18,alto:50.4,puertas:[{x:0,z:-1,w:8,h:14,c:'#4a2a16'}]},{sala:[-9.4,9.4,-34],huecos:[[0,8,15]],dentro:'#e8d4b0'},'cafe',6);
 o.e.pon(muroArcos(48,26,[-18,-6,6,18].map(x=>[x,9.4,13.5]),3),c,{x:98,z:100,w:.4});for(const x of[80,92,104,116]){dovelas(o.e,x,13.5,100.1,4.7,'#e9cf9c');for(const s of[-1,1])o.p.caja('#c7a87c',1.6,13,3.6,x+s*5.6,6.6,99,{b:.3})}
 o.p.caja('#b08a62',70.5,2.6,1.6,87,1.3,100.4,{b:.3}).caja(cl,48,2.2,14,98,26.4,94,{b:.3}).caja('#5c4030',48,.5,9,98,25,95);
 /* rejas negras y carteles tras los arcos; la del zaguán quedó abierta */for(const x of[80,92,104])for(let i=-4;i<=4;i+=1.15)o.u.pon(geoCil(.16,.16,1,4),'#151515',{x:x+i,y:6.6,z:97.4,sx:1,sy:13.2,sz:1});
 o.u.caja('#b8232a',7,6,.4,79,9,91.2).caja('#d9dfe2',6,7.5,.4,92,8.6,91.2).caja('#e0a53a',6,7,.4,104,8.6,91.2);
 /* galería alta: columnas, baranda, puertas al fondo */for(const x of[75,86.5,98,109.5,121])o.p.cil(cl,1.1,1.3,16,x,35.4,99,{s:12}).caja(cl,3.4,1.2,3.4,x,43.6,99,{b:.2}).caja(cl,3.2,1.4,3.2,x,28,99,{b:.2});for(let i=0;i<4;i++){baranda(o.u,[76.4+i*11.5,27.4,99],[85.2+i*11.5,27.4,99]);o.u.caja('#5a3418',6.4,13,.8,80.8+i*11.5,34,90.4,{b:.15}).bloque('#1a2026',4.8,8,.9,80.8+i*11.5,36,90.5,{ru:.15})}
 o.u.caja('#3a2416',49,1.6,1.8,98,45,99,{b:.2}).caja('#4a3020',48,.6,12,98,45.6,94);
 /* ventana de reja y balcón volado junto a la iglesia */ventanaReja(o,62.5,14,100,9.6,15);
 o.u.caja('#6a4426',6.4,13.5,.8,62.5,34.4,100.2,{b:.15}).caja('#e9dcc0',5.6,12.6,.5,62.5,34.4,100.6);for(const a of[-1.35,1.35])for(let j=0;j<4;j++)o.u.bloque('#20262c',2.1,2.4,.4,62.5+a,29.8+j*2.9,101,{ru:.15});
 o.p.caja('#c79a68',16,1.6,7,62.5,26.4,103.4,{b:.3});for(let i=-3;i<=3;i++)o.u.caja('#241812',1,1.6,7,62.5+i*2.3,25,103,{rx:-.12,b:.15});baranda(o.u,[54.8,27,106.4],[70.2,27,106.4]);baranda(o.u,[54.8,27,100.6],[54.8,27,106.4]);baranda(o.u,[70.2,27,100.6],[70.2,27,106.4]);
 alero(o,51,75,54,86,106.5,6);alero(o,73,123.5,53,84,107,7);alero(o,51,123.5,54,10,85,-4,{canes:false});
 /* ---- casa angosta de balcón ---- */
 o.e.caja('#8a4a30',8.8,6,.8,136.2,3,98.4);ventanaReja(o,136,10.5,98,5,9,'#1d1c1c');o.u.caja('#5a3018',5.4,12,.8,132,31,98.2,{b:.15}).bloque('#1a2026',3.8,8,.9,132,32.6,98.4,{ru:.15});o.p.caja('#c79a68',14,1.2,6,132,24.4,101,{b:.2});baranda(o.u,[125.4,24.8,103.6],[138.6,24.8,103.6],5,'#3a2416');for(const x of[125.6,138.4])o.u.caja('#4a2c18',.9,18,.9,x,33.6,103.6,{b:.15});alero(o,123,141,46,90,107,5);alero(o,123,141,46,12,90,-3,{canes:false});
 /* ---- Cinema Villeta ---- */
 const n='#e8792a',b='#f3efe6';for(const [x,z,w,d] of salaCine)o.e.caja(b,w,25,d,x,12.5,z,{b:.2,w:.4});
 o.e.caja(b,36,27,88,158,38.5,55,{b:.3,w:.4}).caja('#5c4a3e',34,.6,84,158,24.6,55);o.e.caja('#6b2a30',35,.4,86,158,.7,56);
 for(const x of[146.5,158,169.5]){o.u.caja(n,8.4,11,.9,x,40,99.3,{b:.2}).bloque('#1d2a34',6.8,9.4,1.1,x,40,99.4,{ru:.12}).bloque(n,.6,9.4,1.4,x,40,99.4).bloque(n,6.8,.6,1.4,x,40,99.4);o.p.caja('#d9d2c2',9.6,1,2.4,x,34,99.8,{b:.2})}
 for(const x of[146.5,169.5]){puertaArco(o.u,x,.6,99.8,8,11,n);dovelas(o.e,x,11.6,100.2,4.2,'#cfc6b4',9)}/* la del centro quedó abierta */dovelas(o.e,158,11.6,100.2,5.2,'#cfc6b4',11);for(const s of[-1,1])puertaArco(o.u,158+s*6.4,.6,102.6,4.6,11,n,-s*1.25);
 for(const [x,w] of[[142.6,3],[152,3.4],[164,3.4],[173.6,3]])muroPiedra(pq,w,5.4,1.6,x,2.7,100.1);
 for(const [x,k_] of[[152.2,'#7a1f2a'],[164,'#1f4a6a']])o.u.caja('#2a2624',3.4,5,.4,x,9.4,100.4,{b:.05}).caja(k_,2.8,4.2,.5,x,9.4,100.5,{b:.04}).esf('#e8c08a',.7,.9,.2,x,10,100.8,{s:8});
 /* sala: pantalla, silletería y proyector */o.u.caja('#e9ecef',30,15,.5,158,14,13.2,{luz:.35,b:.1}).caja('#5a1a20',3,20,1,142.4,11,14).caja('#5a1a20',3,20,1,173.6,11,14);for(const [x,z,w,d] of bajos)for(let i=0;i<w/4-.5;i++)o.u.caja('#8c1f2a',3.4,3,3.2,x-w/2+2+i*4,2.4,z,{b:.5}).caja('#7a1a24',3.4,5,1,x-w/2+2+i*4,5.4,z+1.8,{b:.4});
 alero(o,139,177.5,53,88,104,4);alero(o,139,177.5,53,12,88,-3,{canes:false});
 /* ---- tienda de avena ---- */
 for(const s of[-1,1])o.e.caja('#b8c0a0',2.6,18,.6,184.5+s*6.3,9.4,96.2);o.e.caja('#b8c0a0',10,3.6,.6,184.5,16.6,96.2);for(let i=0;i<5;i++)o.l.caja(i%2?'#f3efe6':'#c8322c',3,.3,8,178.5+i*3,16.4,100,{rx:.3,b:.05});o.u.caja('#5a3018',5,9,.7,184.5,33,96.3).caja('#d8a040',4.4,7,.5,179,4,109,{rx:-.2}).caja('#d8a040',4.4,7,.5,179,4,111.4,{rx:.2});alero(o,176.5,192.5,46,88,102,4);alero(o,176.5,192.5,46,12,88,-3,{canes:false});
 montarObra(o,pq)}
function rotuloCanvas(txt,w,h,pinta,grupo,x,y,z,ry=0){const cv=document.createElement('canvas');cv.width=1024;cv.height=Math.round(1024*h/w);const g=cv.getContext('2d');pinta(g,cv.width,cv.height,txt);const t_=new THREE.CanvasTexture(cv);t_.anisotropy=ANISO;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),matCartel(t_));m.position.set(x,y,z);m.rotation.y=ry;grupo.add(m);return m}
const letraPlana=(fondo,color,f='bold')=>(g,w,h,t_)=>{g.fillStyle=fondo;g.fillRect(0,0,w,h);g.fillStyle=color;let q=h*.62;do g.font=f+' '+(q-=2)+'px "Barlow Condensed",Arial';while(g.measureText(t_).width>w*.92);g.textAlign='center';g.textBaseline='middle';g.fillText(t_,w/2,h*.54)};
rotuloCanvas('CINEMA VILLETA',28,5.4,letraPlana('#1c4f9c','#ffffff'),pq,158,29,99.7);rotuloCanvas('AVENA FRÍA',11,2.6,letraPlana('#c8322c','#fff3d0'),pq,184.5,20,97);rotuloCanvas('Función: La noche dulce',28,4,letraPlana('#101820','#c9d6e0','italic'),pq,158,12,13.6);
rotuloCanvas('AVENA · BUÑUELOS',4,2.4,letraPlana('#d8a040','#3a1a10'),pq,179,5,112);
/* ---- Iglesia ---- */
{const o=obra(),oc='#e2b077',bl='#f0ece2',co='#a9b4bd',fr='#c9d3da',osc='#241813';
 /* la nave se queda a nivel y el zócalo de piedra crece a medida que la Cra. 5 baja */muroPiedra(ig,113,34,199,-1.7,-16.9,-1.5);
 /* muros: zócalo de piedra, franja clara y paño ocre */
 for(const [x,z,w,d] of muro){muroPiedra(ig,w+1.2,9,d+1.2,x,4.5,z);o.e.caja(fr,w+.8,2.4,d+.8,x,10.2,z,{b:.2}).caja('#6f7b86',w+1,.6,d+1,x,11.7,z,{b:.1}).caja(oc,w,20,d,x,22,z,{b:.1,w:.4})}
 o.e.caja(oc,5,42,200,-50,53,0,{b:.2,w:.4}).caja(oc,5,42,200,50,53,0,{b:.2,w:.4}).caja(oc,105,42,5,0,53,-100,{b:.2,w:.4}).caja(oc,105,42,5,0,53,100,{b:.2,w:.4});
 for(const [x,a] of[[-31,14],[0,20],[32,14]])o.e.pon(muroArcos(a+2,12,[[0,a-2,3.4]],5),oc,{x,y:20,z:102.5,w:.4});
 /* cornisa corrida y cubierta de teja a dos aguas */
 o.e.caja(co,107,1.6,3.4,0,74.4,101.6,{b:.4}).caja('#8f9ba6',109,1.2,4.6,0,75.8,102,{b:.4});for(const s of[-1,1]){o.e.caja(co,3.4,1.6,204,s*52,74.4,0,{b:.4});const l=Math.hypot(54,15);o.t.caja('#a5472c',l,1.2,202,s*27,82.5,-2,{rz:-s*.271,b:.2});for(let z=-101;z<98;z+=2.9)o.t.cil((z*7|0)%3?'#9a4128':'#b0573a',.85,.85,l,s*27,83.3,z,{rz:Math.PI/2-s*.271,s:6})}o.t.cil('#7c321f',1.6,1.6,203,0,90.6,-2,{rx:Math.PI/2,s:8});
 /* contrafuertes y ventanas altas de los costados */
 for(let z=-80;z<=70;z+=30)for(const s of[1]){o.e.pon(muroArcos(3,1,[],1),oc,{x:s*53,y:0,z}).caja(co,2,22,9,s*53,53,z,{b:.3}).bloque('#1a222b',2.4,17,5.6,s*53.1,52,z,{ru:.2}).pon(discoArco(5.6),'#1a222b',{x:s*54.4,y:60.4,z,ry:s*Math.PI/2});for(const y of[48,54])o.e.bloque(bl,2.7,.5,5.6,s*53.1,y,z);o.e.bloque(bl,2.7,17,.5,s*53.1,52,z);if(z<60)muroPiedra(ig,5,26,4,s*54.6,13,z+15)}
 /* costado de la carrera 5 según las fotos: blanco, filos ocre, vitrales de arco con tracería y balaustrada sobre zócalo de piedra */
 {const oc2='#d8963a',X=-52.6;o.e.caja('#f3efe6',.8,61,166,X-.2,42.6,-17,{b:.1,w:.4}).caja(oc2,1.6,3,168,X-.4,73.4,-17,{b:.2}).caja(oc2,1.4,1.6,168,X-.4,68,-17,{b:.2}).caja(oc2,1.6,64,3,X-.4,43,-99,{b:.2});muroPiedra(ig,1.4,9,166,X-.4,4.5,-17);
  const vit=new THREE.CanvasTexture((()=>{const cv=document.createElement('canvas');cv.width=256;cv.height=640;const g=cv.getContext('2d');g.fillStyle='#22303e';g.fillRect(0,0,256,640);const q=g.createLinearGradient(0,0,256,640);q.addColorStop(0,'rgba(120,160,200,.45)');q.addColorStop(1,'rgba(30,40,60,.2)');g.fillStyle=q;g.fillRect(0,0,256,640);g.strokeStyle='#efeae0';g.lineWidth=7;for(let j=0;j<9;j++)for(const x of[64,128,192]){g.beginPath();g.arc(x,120+j*58,24,0,7);g.stroke()}g.lineWidth=9;for(const x of[36,96,160,220]){g.beginPath();g.moveTo(x,60);g.lineTo(x,640);g.stroke()}for(const y of[150,330,500]){g.beginPath();g.moveTo(0,y);g.lineTo(256,y);g.stroke()}g.lineWidth=16;g.beginPath();g.moveTo(128,190);g.lineTo(128,470);g.moveTo(70,270);g.lineTo(186,270);g.stroke();g.lineWidth=10;for(const r of[40,80,112]){g.beginPath();g.arc(128,128,r,Math.PI,0);g.stroke()}return cv})()),mv=matCartel(vit),A=13,H=32,s=new THREE.Shape();s.moveTo(-A/2,0);s.lineTo(A/2,0);s.lineTo(A/2,H-A/2);s.absarc(0,H-A/2,A/2,0,Math.PI,false);s.lineTo(-A/2,0);const gv=new THREE.ShapeGeometry(s,12),uv=gv.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/A+.5,uv.getY(i)/H);
  for(const z of[38,8,-22,-52,-82]){const m=new THREE.Mesh(gv,mv);m.position.set(X-.85,24,z);m.rotation.y=-Math.PI/2;ig.add(m);o.e.pon(aroArco(A/2,A/2+1.8,1),oc2,{x:X-.4,y:24+H-A/2,z,ry:-Math.PI/2}).caja(oc2,1.2,H-A/2,1.8,X-.8,24+(H-A/2)/2,z-A/2-.9,{b:.1}).caja(oc2,1.2,H-A/2,1.8,X-.8,24+(H-A/2)/2,z+A/2+.9,{b:.1}).caja(oc2,1.8,1.8,A+5,X-1,23,z,{b:.15}).caja('#e8e2d2',.9,56,1.6,X-.6,40,z+15,{b:.1})}
  muroPiedra(ig,1.6,3.4,150,X-4.4,1.7,-24);o.p.caja('#efeae0',1.8,.8,151,X-4.4,3.8,-24,{b:.15}).caja('#efeae0',2,.9,151,X-4.4,8.6,-24,{b:.15});for(let z=-98;z<=50;z+=2.6)o.p.pon(geoTorno([[.35,0],[.65,1.1],[.28,2.4],[.42,4.2]],7),'#f3efe6',{x:X-4.4,y:4.1,z});for(let z=-98;z<=52;z+=18.6)o.p.caja('#efeae0',2.2,5.6,2.2,X-4.4,6.4,z,{b:.2})}
 /* ---- portada central: dos cuerpos con pilastras, ventana y hornacina ---- */
 o.e.pon(muroArcos(27,33,[[0,15,14]],2.6),bl,{y:3,z:105.4,w:.4});muroPiedra(ig,5.4,9,3.4,-10.8,4.5,104.4);muroPiedra(ig,5.4,9,3.4,10.8,4.5,104.4);o.e.pon(aroArco(7.5,9.4,1),co,{y:17,z:105.4});
 o.e.caja(co,30,1.4,5,0,36.8,104.6,{b:.4}).caja(oc,29,1,4.4,0,38,104.4,{b:.3}).caja(co,31,1,5.6,0,39,104.8,{b:.3});
 for(const x of[-12,-7.4,7.4,12])o.e.caja(bl,2.6,30,2.4,x,54.6,103.6,{b:.3}).caja(co,3.4,1.2,3,x,40.6,103.8,{b:.25}).caja(co,3.4,1.4,3,x,69.8,103.8,{b:.25});o.e.caja('#e8ddc6',12,30,1.2,0,54.6,103,{b:.2});
 /* hornacina con el santo */o.e.bloque(osc,5,8,.6,0,46,103.8).pon(discoArco(5),osc,{y:50,z:104.12}).caja(bl,2,1,2,0,42.6,104.6).torno('#e9e4d6',[[.9,0],[1.1,1],[.7,3.4],[.95,4.6],[.4,5.4],[.55,6.2],[0,6.8]],0,43,104.6,{s:10});
 o.e.caja(co,14.6,1.2,4,0,53.4,104,{b:.3});/* ventana */o.e.bloque('#1b2530',5.6,11,.6,0,60.4,103.8,{ru:.15}).pon(discoArco(5.6),'#1b2530',{y:65.9,z:104.12}).pon(aroArco(2.8,3.9,.8),co,{y:65.9,z:103.8});for(const y of[57,60.4,64])o.e.bloque(bl,5.6,.3,.8,0,y,103.9);for(const x of[-1.4,1.4])o.e.bloque(bl,.3,11,.8,x,60.4,103.9);o.e.caja(co,17,1.4,4,0,71.6,104,{b:.35});
 /* remate curvo con óculo */
 {const s=new THREE.Shape();s.moveTo(-26,0);s.quadraticCurveTo(-17,1,-14,8);s.quadraticCurveTo(-11,13,-7,13.4);s.absarc(0,13.4,7,Math.PI,0,true);s.quadraticCurveTo(11,13,14,8);s.quadraticCurveTo(17,1,26,0);s.lineTo(-26,0);o.e.pon(new THREE.ExtrudeGeometry(s,{depth:4,bevelEnabled:false,curveSegments:14}),oc,{y:76,z:98.5,w:.4});
  const q=s.getPoints(14);for(let i=1;i<q.length-1;i++){const a=q[i-1],b=q[i],l=Math.hypot(b.x-a.x,b.y-a.y);if(l>.2&&b.y>.01)o.e.caja(co,l+.5,1.3,5.4,(a.x+b.x)/2,76+(a.y+b.y)/2+.4,100.6,{rz:Math.atan2(b.y-a.y,b.x-a.x),b:.25})}
  o.e.pon(geoToro(2.6,.5,20),co,{y:86,z:102.7}).cil('#1b2530',2.4,2.4,.4,0,86,102.6,{rx:Math.PI/2,s:18}).caja('#3a3430',.7,7,.7,0,100,100.5).caja('#3a3430',4,.7,.7,0,101,100.5)}
 /* ---- puertas laterales ---- */
 for(const [x,a,h,g] of[[-31,10.4,11,17],[32,10.4,12.4,20]]){o.e.pon(muroArcos(g,h+11,[[0,a,h]],2),bl,{x,y:1.6,z:104.6,w:.4}).pon(aroArco(a/2,a/2+1.6,.8),co,{x,y:h+1.6,z:104.5});for(const s of[-1,1])muroPiedra(ig,(g-a)/2,9,2.6,x+s*(a/2+(g-a)/4),4.5,104);o.e.caja('#e8c79a',g+1,1.2,3,x,h+13,104,{b:.3}).caja(co,g+3,1.6,4.6,x,h+14.2,104.4,{b:.4}).caja('#8f9ba6',g+1.6,1.4,3.6,x,h+15.6,104,{b:.5})}
 /* hojas: la central y la lateral abiertas, la de la torre entornada */
 for(const [x,a,h] of[[-31,5,11],[0,7.4,14],[32,5,12.4]])for(const s of[-1,1])puertaArco(o.u,x+s*(a*.96),2,99,a*.96,h,'#2c1b12',-s*1.3);
 /* placa, carteleras y aviso rojo */o.p.caja('#8f959a',8,6.4,.5,18.5,27,102.8,{b:.15});for(let i=0;i<3;i++)o.u.caja('#1b1c1f',4.2,9,.7,-20.4+i*4.6-0,17,102.9,{b:.1}).bloque('#dfe4e6',2.6,3,.9,-20.6+i*4.6,18.4,102.9).bloque('#e8e0c4',2.4,2.6,.9,-20.2+i*4.6,14.8,102.9);
 /* ---- espadaña sobre el costado derecho ---- */
 o.e.pon(muroArcos(30,19,[[-7,7,9,2],[7,7,9,2]],4),oc,{x:34,y:76,z:102,w:.4}).caja(co,33,1.4,5.6,34,96,100,{b:.4}).caja('#8f9ba6',31,1.2,5,34,97.2,100,{b:.4}).pon(muroArcos(14,9,[[0,5,4,1]],4),oc,{x:34,y:97.6,z:102,w:.4}).caja(co,16,1.2,5.4,34,107.2,100,{b:.4});for(const x of[27,41])o.e.pon(aroArco(3.5,4.6,.8),co,{x,y:85,z:102}).torno('#8a6f3a',[[0,0],[1.9,0],[1.5,.8],[1,2.6],[.5,3.4],[0,3.6]],x,83.4,100,{s:12,m:.7,ru:.4}).caja(co,8.6,1,5,x,78,100.4,{b:.2});o.e.caja('#3a3430',.6,5,.6,34,110,100).caja('#3a3430',3,.6,.6,34,111,100);
 /* ---- torre ---- */
 const T_=[-33,84];o.e.caja(oc,36,34,36,T_[0],59,T_[1],{b:.3,w:.4}).caja(co,39.4,1.6,39.4,T_[0],76.6,T_[1],{b:.4}).caja('#8f9ba6',41,1.4,41,T_[0],78,T_[1],{b:.4});
 const cuerpo=(y,h,w,n)=>{/* cuatro caras con vanos en arco y balaustres */for(let k_=0;k_<4;k_++){const r=k_*Math.PI/2,s=Math.sin(r),c=Math.cos(r),P=(u,v,d)=>({x:T_[0]+u*c+d*s,y:v,z:T_[1]-u*s+d*c,ry:r}),v=n==2?[-w*.21,w*.21]:[0];
   o.e.pon(muroArcos(w,h,v.map(x=>[x,w*.2,h*.62,h*.16]),2),bl,{...P(0,y,w/2),w:.4});for(const x of v){o.e.pon(aroArco(w*.1,w*.1+1.1,.8),co,P(x,y+h*.62,w/2));for(let j=-2;j<3;j++)o.e.pon(geoTorno([[.3,0],[.6,1],[.3,2],[.4,3]],6),bl,P(x+j*w*.043,y+h*.17,w/2-.8));o.e.pon(cuboBase,co,{...P(x,y+h*.17+3.4,w/2-.6),sx:w*.24,sy:.8,sz:2})}
   for(const x of[-w/2+1.4,0,w/2-1.4])if(n==2||x)o.e.pon(cuboBase,'#fbf8f0',{...P(x,y+h/2,w/2+.3),sx:2,sy:h,sz:.8})}
  o.e.caja(co,w+2.6,1.5,w+2.6,T_[0],y+h+.6,T_[1],{b:.4}).caja('#8f9ba6',w+4.4,1.2,w+4.4,T_[0],y+h+1.9,T_[1],{b:.4})};
 cuerpo(78.6,28,34,2);o.e.caja(osc,24,24,24,T_[0],92,T_[1]);cuerpo(109,30,29,1);
 /* relojes en las cuatro caras */
 for(let k_=0;k_<4;k_++){const r=k_*Math.PI/2,s=Math.sin(r),c=Math.cos(r),d=15.4,P=(u,v,e=0)=>({x:T_[0]+u*c+(d+e)*s,y:v,z:T_[1]-u*s+(d+e)*c,ry:r});o.e.pon(new THREE.CircleGeometry(4,28),'#fdfbf4',{...P(0,134.6,.1),luz:.25}).pon(geoToro(4.1,.35,28),'#3a3430',P(0,134.6));for(let i=0;i<12;i++){const a=i/12*Math.PI*2;o.e.pon(cuboBase,'#2a2624',{...P(Math.sin(a)*3.3,134.6+Math.cos(a)*3.3,.2),sx:.28,sy:.8,sz:.1,rz:-a})}for(const [a,l] of[[.9,2.2],[3.9,3]])o.e.pon(cuboBase,'#1a1614',{...P(Math.sin(a)*l/2,134.6+Math.cos(a)*l/2,.25),sx:.35,sy:l,sz:.12,rz:-a})}
 /* cupulín, pináculos y San Miguel en lo alto */
 o.e.pon(new THREE.CylinderGeometry(9,20,11,4,1),bl,{x:T_[0],y:146.6,z:T_[1],ry:Math.PI/4,w:.4}).caja(co,14,1.4,14,T_[0],152.6,T_[1],{b:.4}).pon(new THREE.CylinderGeometry(1.8,8.6,7,4,1),'#e2b077',{x:T_[0],y:156.6,z:T_[1],ry:Math.PI/4});for(const a of[-1,1])for(const b of[-1,1])o.e.torno(bl,[[1.7,0],[1.9,.6],[.9,1.6],[1.5,3],[1.1,4.6],[.3,6.6],[0,7]],T_[0]+a*13.6,141,T_[1]+b*13.6,{s:10}).torno(bl,[[1.7,0],[1.9,.6],[.9,1.6],[1.5,3],[.3,6],[0,6.4]],T_[0]+a*17,79,T_[1]+b*17,{s:8});
 o.e.torno('#4a4640',[[1.5,0],[1.7,1],[1.1,5],[1.4,7.4],[.5,8.6],[.75,9.8],[0,10.8]],T_[0],160,T_[1],{s:10}).caja('#4a4640',.4,9,.4,T_[0]+2.2,167,T_[1],{rz:-.5});for(const s of[-1,1])o.e.caja('#4a4640',5,3.4,.4,T_[0]+s*2.6,167.6,T_[1]-.8,{rz:s*.6,b:.1});
 /* ---- interior ---- */
 o.p.caja('#8f4f3a',100,1,200,0,1.5,0,{b:.05});for(let x=-48;x<50;x+=8)o.p.bloque('#6f3a2a',.3,1.06,200,x,1.5,0);o.l.caja('#8c2f2a',16,.3,180,0,2.15,5,{b:.05}).caja('#d8a848',.6,.34,180,-7.2,2.16,5).caja('#d8a848',.6,.34,180,7.2,2.16,5);
 for(const [x,z,w,d] of bancas)o.u.caja('#6b4024',w,.8,d*.6,x,5,z-1,{b:.2}).caja('#6b4024',w,5,.8,x,7,z+2,{rx:.12,b:.2}).caja('#5a3418',1,5,d,x-w/2+1,4,z,{b:.2}).caja('#5a3418',1,5,d,x+w/2-1,4,z,{b:.2}).caja('#5a3418',w,.6,2,x,3,z+4.4,{b:.1});
 o.e.caja(bl,34,10,10,0,6,-90,{b:.4}).caja('#d29a1f',36,1.6,12,0,11.6,-90,{b:.3}).caja('#e9e2d2',46,3,26,0,2,-86,{b:.2});
 /* retablo */for(const x of[-16,-8,8,16])o.e.cil('#d29a1f',1,1.2,30,x,27,-96,{s:12,m:.4,ru:.4}).caja('#d29a1f',3,1.4,3,x,42.6,-96,{b:.2});o.e.caja('#f3ead2',40,34,1.4,0,27,-97).caja('#d29a1f',42,2,4,0,44.6,-96,{b:.4}).pon(muroArcos(42,16,[],1),'#f3ead2',{y:44,z:-96}).bloque('#3a2418',9,20,.6,0,26,-96.2).pon(discoArco(9),'#3a2418',{y:36,z:-95.8});
 o.e.torno('#e4dcc8',[[2,0],[2.4,2],[1.6,8],[2,11],[.8,12.6],[1.1,14.4],[0,15.6]],0,17,-94,{s:12}).caja('#d8a848',.5,12,.5,3,27,-93,{rz:-.5,m:.7,ru:.35});for(const s of[-1,1])o.e.caja('#f3ead2',6,5,.5,s*4,29,-94.6,{rz:s*.6,b:.1});
 for(let i=0;i<9;i++)o.u.cil('#f1ead6',.35,.35,2.6,-14+i*3.5,13.6,-88,{s:7}).esf('#ffb050',.3,.6,.3,-14+i*3.5,15.4,-88,{s:6,luz:3});
 for(const z of[-60,-20,20,60])o.u.caja('#4a2f1c',100,2.6,2.6,0,70,z,{b:.3}).barra('#4a2f1c',1,[-48,54,z],[-34,70,z],{s:6}).barra('#4a2f1c',1,[48,54,z],[34,70,z],{s:6});
 /* escalera al campanario */for(let i=0;i<12;i++)o.u.caja('#8a5a2b',10,1.4,3,-44,3*i+1.5,73+i*2.1,{b:.1}).caja('#8a5a2b',10,1.4,3,-32,39+3*i,96-i*2.1,{b:.1});o.u.caja('#8a5a2b',22,1.6,6,-38,36,98,{b:.1});
 montarObra(o,ig)}
/* Luz de velas dentro de la iglesia */
{const [x,z]=mundoLocal(0,-78),f={x,y:18,z,color:'#ffb060',f:1.4,r:110,parpadeo:true};alActualizarTerreno(()=>f.y=nivelPlaza()+18);fuentes.push(f)}
/* ---- Alcaldía: once arcos por piso, muros encalados ásperos, columnas de piedra, balcones con materas ---- */
const al=new THREE.Group();al.position.set(AL.x,0,AL.z);al.rotation.y=.479;S.add(al);apoyarEnTerreno(al,...mundoLocal(110,190));
{const o=obra(),b='#f1ede3',xs=ARCOS_ALCALDIA,F=-69,fr_=new Follaje(41);/* la fachada mira a -z de este grupo */
 o.p.caja('#9a6f5c',160,1,142,0,.5,0,{b:.1});muroPiedra(al,160,22,142,0,-10.95,0);
 /* El local incluye la galería de arcos: v=0 es el filo de la fachada y el muro va en v=-24. Arriba se sale al balcón. */
 {const c=Math.cos(.479),s=Math.sin(.479),L=nuevoLocal({x:AL.x-70*s,z:AL.z-70*c,r:.479+Math.PI,w:156,d:136,nivel:true,piso:1.05,techo:20,alto:62,portico:-24,especial:true,nombre:'Alcaldía Municipal de Villeta',tipo:'oficina',puertas:[{x:0,z:-25,w:9,h:15,c:'#4a2c18'}],perfil:(u,v)=>61+8*(1-Math.abs(v+68)/68)}),mm=new Molde(),mu=new Molde(),Y=25.7,sala=[-56,56,-94],op={col:b,h:52,zf:-24,D:112,techo:50.4,frente:22,sala,huecos:[[0,9,16]],m2:mu,suelo:'#9a6f5c',dentro:'#efe6d0'};
  cascara(mm,L,op);trazarEscaleras(L,[Y],1,sala,-25.6);const col_=xs.map(x=>x-6.95).concat([xs[10]+6.95]).map(x=>[x,-1,3.9,3]),lados=[[-76,-12,4,24],[76,-12,4,24]];L.muros.push(...col_,...lados);amoblar(mu,L,'alcaldia',2);cerrarEscalera(L);
  plantaAlta(mu,L,1,{Y,cielo:50.4,cieloAbajo:21.4,sala,zi:-25.6,suelo:'#8a5a3c',dentro:'#efe6d0',uso:'concejo',n:4});muroVentanas(mm,mu,-78,78,22,52,[[0,Y+.1,7,13.4],...[-41.7,-27.8,27.8,41.7].map(x=>[x,Y+6,5.2,8])],b,'#efe6d0',{z:-24});
  const G=L.pl[1];/* la galería: baranda al frente, columnas y la puerta abierta */G.muros=G.muros.filter(q=>q[3]!=25.6);for(const [x,,q] of pedazos(-78,78,0,1,[[0,7]]))G.muros.push([x,-24.8,q,1.6]);G.muros.push([0,-1.2,156,1.4],...col_,...lados);
  girarMolde(o.e,mm,0,-70,Math.PI);const g=new THREE.Mesh(mu.geo(),matSala);g.position.set(0,0,-70);g.rotation.y=Math.PI;g.receiveShadow=true;al.add(g)}
 for(const y of[0,25.4]){const m=muroArcos(156,y?26:25.4,xs.map(x=>[x,10.6,13.4,y?.2:0]),4);m.rotateY(Math.PI);o.e.pon(m,b,{y:y+.4,z:F,w:.4})}
 for(const x of xs){if(1)dovelas(o.e,x,25.8+13.4,F-.1,5.3,'#b9775a',13);dovelas(o.e,x,13.8,F-.1,5.3,'#e2dccd',11);baranda(o.u,[x-5,26.6,F+1.6],[x+5,26.6,F+1.6],5.6);
  const h=(x*3|0)%3;if(h)fr_.copa(x,25,F-.9,2,1.8,1,12,2.4,['#6f9f44','#86b04c','#5a8a3a'],1);
  /* portones tallados y ventanas de la galería; el del centro está abierto */if(x)o.u.caja('#4a2c18',7.4,14,.8,x,7.6,-46.3,{b:.2}).caja('#2e1a0e',2.6,5,1,x-1.7,10.6,-46.5,{b:.2}).caja('#2e1a0e',2.6,5,1,x+1.7,10.6,-46.5,{b:.2}).caja('#2e1a0e',2.6,5,1,x-1.7,4.4,-46.5,{b:.2}).caja('#2e1a0e',2.6,5,1,x+1.7,4.4,-46.5,{b:.2});if(x&&![2,3].includes(Math.round(Math.abs(x)/13.9)))o.u.caja('#4a2c18',7,13,.8,x,33.6,-46.3,{b:.2}).bloque('#1a2026',5.2,8,1,x,35.6,-46.4,{ru:.15});else if(x){for(const s of[-1,1])o.u.caja('#4a2c18',1,10,.9,x+s*3.1,35.7,-46.3,{b:.1}).caja('#4a2c18',7.2,1,.9,x,35.7+s*4.5,-46.3,{b:.1});o.u.caja('#4a2c18',.4,8,.5,x,35.7,-46,{b:.05})}else for(const s of[-1,1])o.u.caja('#4a2c18',.8,13.4,3.4,s*3.9,32.4,-47.6,{b:.1})}
 for(let i=0;i<=xs.length;i++){const x=i?xs[i-1]+6.95:xs[0]-6.95;o.p.cil('#b9a68c',1.35,1.6,12.6,x,6.6,F-.7,{s:12}).caja('#c9b89e',3.9,1.3,3.6,x,13.4,F-.5,{b:.25}).caja('#9d8b74',4.2,1.6,4,x,1.2,F-.6,{b:.25}).cil('#b9a68c',1.1,1.3,13,x,32,F-.6,{s:12}).caja('#c9b89e',3.5,1.2,3.2,x,38.6,F-.5,{b:.25})}
 /* entrepiso, cielos de madera y costados */o.u.caja('#5a3c26',156,1,24,0,25.2,-57,{b:.1}).caja('#5a3c26',156,1,24,0,51.4,-57,{b:.1});for(let x=-75;x<78;x+=5)o.u.caja('#3a2416',.9,1,22,x,24.4,-57,{b:.1}).caja('#3a2416',.9,1,22,x,50.6,-57,{b:.1});for(const x of[-76,76])o.e.caja(b,4,52,24,x,26,-57,{b:.3,w:.4});
 muroPiedra(al,16,8,1,-41.7,8.6,-46.6);/* mural de piedra */
 alero(o,-81,81,60,-10,20,0,{canes:false});o.t.q.length-=66;/* cumbrera simple, sin tejas sueltas */
 for(const s of[-1,1]){const l=Math.hypot(80,17);o.t.caja('#a5472c',162,1.2,l,0,61.5,s*40-0,{rx:s*.21,b:.2});for(let x=-80;x<=80;x+=2.8)o.t.cil(((x*7|0)%3)?'#9a4128':'#b0573a',.85,.85,l,x,62.3,s*40,{rx:Math.PI/2+s*.21,s:6})}o.t.cil('#7c321f',1.5,1.5,162,0,70.8,0,{rz:Math.PI/2,s:8});for(let x=-78;x<=78;x+=4.6)o.u.caja('#2c1c12',1,1.2,9,x,52.6,-75,{rx:-.21,b:.15});for(const x of[-78,78])o.e.pon(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-66,0),new THREE.Vector2(66,0),new THREE.Vector2(0,17)]),{depth:1,bevelEnabled:false}),b,{x,y:52,ry:Math.PI/2,w:.4});
 for(const x of[-60,-36,-12,12,36,60])for(const y of[14,38])for(const z of[66.4]){o.u.caja('#4a2c18',8,11,.9,x,y,z,{b:.2}).bloque('#1a2026',6.4,9,1.2,x,y,z,{ru:.15})}
 for(const x of[-78.3,78.3])for(const z of[-30,-6,18,42])for(const y of[14,38])o.u.caja('#4a2c18',.9,11,8,x,y,z,{b:.2}).bloque('#1a2026',1.2,9,6.4,x,y,z,{ru:.15});
 /* banderas y materas grises con palmas */[-7,0,7].forEach((x,i)=>{o.u.barra('#c9c2b4',.18,[x,27,F-1],[x,38,F-9],{s:5});[['#fcd116',4],['#003893',2],['#ce1126',2]].reduce((y,[c,h])=>{o.l.caja(c,.2,h,7,x,y-h/2,F-7,{b:.02});return y-h},36.5)});
 for(const x of xs.concat([-83,83]).map(v=>v+6.95).filter(v=>Math.abs(v)<78&&Math.abs(v-1)>9)){o.p.caja('#8f8d88',5.6,5,5.6,x,3,F-9,{b:.3}).caja('#4a3a28',4.6,.4,4.6,x,5.5,F-9);for(let i=0;i<9;i++)fr_.fronda(x,5.4,F-9,i*2.4,5.6,2.1-i%3*.5,.5+i%3*.3,1.5,i%2?'#7fae4c':'#6a9a40',4);{const c=Math.cos(.479),s=Math.sin(.479);obstaculo({x:AL.x+x*c+(F-9)*s,z:AL.z-x*s+(F-9)*c,r:.479,w:5.6,d:5.6,bajo:true})}}
 montarObra(o,al);{const m=new THREE.Mesh(fr_.geo(),matFolla);m.customDepthMaterial=matFolla.sombraAlfa;m.castShadow=m.receiveShadow=true;al.add(m)}rotuloCanvas('ALCALDÍA MUNICIPAL DE VILLETA',44,3.6,letraPlana('#e9e4d8','#5a3a22'),al,0,22,F-.4,Math.PI)}
/* ---- Señales del brote ---- */
/* Columnas de humo sobre los incendios lejanos: una lámina que siempre mira a la cámara, con ruido que sube */
const uHumo={tiempo:UNI.tiempo,nube:{value:relieve('nube')},niebla:{value:new THREE.Color('#888')},noche:UNI.noche},incendios=ruinas.flat().filter((q,i)=>i%9==0).slice(0,26);
const humaredas=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1,1,1).translate(0,.5,0),new THREE.ShaderMaterial({uniforms:uHumo,transparent:true,depthWrite:false,side:THREE.DoubleSide,
 vertexShader:'varying vec2 u;varying float s,d;uniform float tiempo;void main(){u=uv;vec3 o=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;s=fract(o.x*.013+o.z*.017);vec3 r=vec3(viewMatrix[0][0],0.,viewMatrix[2][0]);r/=max(length(r),.001);float w=length(instanceMatrix[0].xyz),h=length(instanceMatrix[1].xyz);vec3 p=o+r*position.x*w*(.25+uv.y*1.1)+vec3(uv.y*uv.y*60.+sin(uv.y*4.+tiempo*.3+s*9.)*6.,uv.y*h,uv.y*uv.y*24.);vec4 q=viewMatrix*vec4(p,1.);d=-q.z;gl_Position=projectionMatrix*q;}',
 fragmentShader:'varying vec2 u;varying float s,d;uniform sampler2D nube;uniform vec3 niebla;uniform float tiempo,noche;void main(){float n=texture2D(nube,vec2(u.x*.5+s,u.y*.9-tiempo*.035)).a*.6+texture2D(nube,vec2(u.x*1.1-s,u.y*2.-tiempo*.07)).a*.4;float b=smoothstep(.5,.12,abs(u.x-.5)+(.5-n)*.5),a=b*smoothstep(.2,.62,n+.14)*smoothstep(1.,.35,u.y)*smoothstep(0.,.05,u.y);vec3 c=mix(vec3(.075,.068,.065),niebla*.55,u.y*.75);c+=vec3(.9,.3,.06)*pow(1.-u.y,9.)*(.35+noche);gl_FragColor=vec4(mix(c,niebla,smoothstep(500.,2300.,d)),a*.82);}'}),Math.max(1,incendios.length));
humaredas.frustumCulled=false;S.add(humaredas);
alActualizarTerreno(()=>{incendios.forEach((q,i)=>{_mm.compose(_mp.set(q.x,alturaTerreno(q.x,q.z)+4,q.z),_mq.identity(),_ms.set(46+i%4*14,230+i%5*46,1)).toArray(humaredas.instanceMatrix.array,i*16)});humaredas.instanceMatrix.needsUpdate=true});
incendios.forEach(q=>{const f={x:q.x,y:10,z:q.z,color:'#ff6a22',f:2.4,r:130,parpadeo:true};alActualizarTerreno(()=>f.y=alturaTerreno(q.x,q.z)+10);fuentes.push(f)});
/* Refugio de la parroquia: trincheras de costales y vallas en las bocacalles del parque, carteles de personas desaparecidas */
{const o=obra(),costales=(x,z,n,r)=>{const c=Math.cos(r),s=Math.sin(r);for(let k_=0;k_<3;k_++)for(let i=0;i<n-k_;i++){const u=(i-(n-1-k_)/2)*3.9;o.l.pon(geoEsf(8),['#a8946a','#b8a478','#978460'][(i+k_)%3],{x:x+u*c,y:1.5+k_*2.1,z:z-u*s,sx:2.2,sy:1.25,sz:1.5,ry:r})}obstaculo({...L2M(x,z),r:CR+r,w:n*3.9,d:3.4,bajo:true})};
 costales(-44,99,4,1.4);costales(-46,143,4,1.75);costales(343,96,4,1.6);costales(334,98,4,1.5);costales(236,452,6,-.04);costales(-18,222,4,.5);
 const valla=(x,z,r)=>{const c=Math.cos(r),s=Math.sin(r);for(const y of[3,5.4])for(let i=-4;i<4;i++)o.u.caja(i%2?'#e8e4da':'#d8641e',2.5,1.5,.5,x+(i*2.5+1.25)*c,y,z-(i*2.5+1.25)*s,{ry:r,b:.1});for(const k_ of[-1,1])o.u.barra('#8a8f94',.25,[x+k_*9*c-1.5*s,0,z-k_*9*s-1.5*c],[x+k_*9*c,6.5,z-k_*9*s],{s:5}).barra('#8a8f94',.25,[x+k_*9*c+1.5*s,0,z-k_*9*s+1.5*c],[x+k_*9*c,6.5,z-k_*9*s],{s:5});obstaculo({...L2M(x,z),r:CR+r,w:20,d:2,bajo:true})};
 valla(-54,161,1.6);valla(338,190,1.55);valla(338,260,1.5);valla(120,447,-.04);valla(-60,330,1.6);
 /* carpa de triaje de la enfermera junto a la iglesia */for(const x of[52,72])for(const z_ of[129,143])o.u.pon(geoCil(.25,.25,1,6),'#c9ced2',{x,y:7,z:z_,sx:1,sy:14,sz:1});o.l.caja('#e8ebe8',21,.4,8.4,62,15.4,132.6,{rx:-.28,b:.05}).caja('#e8ebe8',21,.4,8.4,62,15.4,139.4,{rx:.28,b:.05}).caja('#c8242c',5,.5,1.4,62,15.7,132.4,{rx:-.28,b:.05}).caja('#c8242c',1.4,.5,5,62,15.7,132.4,{rx:-.28,b:.05});
 for(const x of[56,67]){o.u.caja('#8f979c',11,.6,4.6,x,3.6,140,{b:.2}).caja('#dfe4e6',10.4,.9,4.2,x,4.3,140,{b:.3}).caja('#f2f4f4',2.4,.9,3.6,x-4,5,140,{b:.35});for(const a of[-4.6,4.6])o.u.caja('#8f979c',.4,3.4,4.2,x+a,1.8,140);obstaculo({...L2M(x,140),r:CR,w:11,d:5,bajo:true})}
 montarObra(o,pq);
 rotuloCanvas('REFUGIO',13,3.4,(g,w,h)=>{g.fillStyle='#d8cdb4';g.fillRect(0,0,w,h);g.fillStyle='#8a1a14';g.font='bold 150px "Barlow Condensed",Arial';g.textAlign='center';g.fillText('REFUGIO AQUÍ',w/2,h*.5);g.fillStyle='#2a2018';g.font='bold 74px "Barlow Condensed",Arial';g.fillText('Agua · Medicina · No haga ruido',w/2,h*.84)},pq,17,21.6,103.6);
 rotuloCanvas('SE BUSCA',4,5,(g,w,h)=>{for(let i=0;i<9;i++){const x=(i%3)*w/3+14,y=(i/3|0)*h/3+14,a=w/3-28,b=h/3-28;g.save();g.translate(x+a/2,y+b/2);g.rotate(((i*7%5)-2)*.03);g.fillStyle=['#efe9da','#f5f1e4','#e4dcc6'][i%3];g.fillRect(-a/2,-b/2,a,b);g.fillStyle='#a11d18';g.font='bold 44px Arial';g.textAlign='center';g.fillText('SE BUSCA',0,-b/2+48);g.fillStyle=['#8a6a50','#6d5442','#a07c60'][i%3];g.beginPath();g.arc(0,-10,54,0,7);g.fill();g.fillStyle='#2a1c14';g.beginPath();g.arc(0,-34,56,3.3,6.1);g.fill();g.fillStyle='#333';for(let j=0;j<3;j++)g.fillRect(-a*.36,b/2-86+j*24,a*(.72-j*.12),9);g.restore()}},pq,-15.8,17.2,103.6)}
letrero('Alcaldía de Villeta',...(([x,z])=>[x,84,z])(mundoLocal(272,96)));
