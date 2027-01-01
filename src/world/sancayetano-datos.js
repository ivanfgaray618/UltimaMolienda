/* San Cayetano y Puerto Leticia, cuadra por cuadra según las fotos de la calle. Mismo formato de calles-datos.js, pero en
   coordenadas del mundo (m:1). Opciones propias: rt retiro del andén · an antejardín [muro, alto, reja, alto de la reja] · al alero de zinc
   · ad andén de tableta · ver color de la veranera · pa antena. Los letreros son genéricos: no llevan nombres ni teléfonos reales. */
const PARQUE_SC=[[5442,3507],[5207,3138],[5173,3110],[4972,3482],[5138,3694],[5252,3624]],
 CL1_SC=[[5346,3952],[5207,4057],[5077,4200],[4931,4397],[4784,4645],[4691,4803]],
 PL_SC=[[4918,4958],[4935,4956],[4943,4951],[4967,4916],[5124,4746],[5527,4265],[5636,4156],[5747,4068],[5866,3994]],
 CRA4_SC=[[4934,3489],[5143,3724],[5346,3952]],CRA3_SC=[[5641,3767],[5475,3512],[5308,3258],[5208,3105]],
 CL2_SC=[[5475,3512],[5251,3640],[5143,3724],[4866,3984],[4527,4335]],CRA5_SC=[[4691,4803],[4625,4741],[4551,4657],[4467,4539],[4409,4435]];
HILERAS.push(
{n:'Carrera 4, frente al parque de San Cayetano',m:1,v:CRA4_SC,lado:1,s0:34,e:[
 [48,3,'#efe3c2',{c2:'#f2e8cc',v:'n',b:'r',t:'p',al:'#1f3a6a',an:['#a8432e',2.4,'#a8432e',5],rt:6,u:'oficina',r:['CASA DE ORACIÓN','#a9d4ea','#1a3a6a'],x:['ante']}],
 [46,2,'#f1f0ec',{b:'b',v:'r',t:'p',rt:9,an:['#e8e6e0',2.6,'#1c1e20',5.4],x:['ante','escalera']}],
 [44,1,'#a9cfe2',{v:'r',t:'t',rt:8,an:['#7a2420',1.6,'#7a2420',6],x:['ante']}],
 [42,1,'#d8a232',{v:'r',t:'t',rt:8,an:['#c8922a',2.4,'#f0ece2',5],x:['ante']}],
 [44,1,'#ece0c4',{v:'n',t:'t',rt:8,an:['#cdb994',4.4,'#1c1e20',5],x:['ante']}]]},
{n:'Carrera 4, del edificio azul al río',m:1,v:CRA4_SC,lado:1,s0:344,e:[
 [56,3,'#1f4fb0',{c2:'#1f4fb0',m:'#ffffff',z:'#1a3f92',v:'f',t:'t',rt:8,an:['#1f4fb0',3,'#ffffff',5],x:['ante','ajedrez','escalera'],u:'hotel'}],
 [44,1,'#ecdfc0',{a:'g',g:'#22242a',v:'r',t:'t'}],
 [46,1,'#f3f2ee',{z:'#a8282a',m:'#a8282a',v:'r',t:'t',rt:8,an:['#a8282a',3,'#1c1e20',5],x:['ante','hamaca']}]]},
{n:'Carrera 4, al otro lado, bajando al río',m:1,v:CRA4_SC,lado:-1,s0:344,e:[
 [48,1,'#c4805e',{v:'r',t:'t',rt:10,an:['#f0eeea',2.4,'#ffffff',5.4],ver:'#5a8a3a',x:['ante','bloque','veranera']}],
 [46,2,'#f4f3ef',{b:'b',v:'n',t:'t'}],
 [40,1,'#f1efe8',{z:'#a8282a',v:'r',t:'t',an:['#f4f2ec',10,0,0],rt:8,x:['ante']}]]},
{n:'Calle 2, frente al parque',m:1,v:CL2_SC,lado:-1,s0:40,e:[
 [50,1,'#bd7a58',{v:'r',t:'t',rt:9,an:['#f0eeea',2.4,'#ffffff',5],x:['ante','bloque']}],
 [46,2,'#f2efe4',{b:'l',v:'f',t:'t',ca:'taxi'}],
 [44,1,'#dfe8d8',{v:'r',t:'t',rt:7,an:['#dfe8d8',3,'#2f5a3a',5],x:['ante']}],
 [46,2,'#e8c98a',{v:'r',b:'r',t:'p'}]]},
{n:'Calle 2, hacia el centro, izquierda',m:1,v:CL2_SC,lado:-1,s0:424,e:[
 [44,1,'#e8c02c',{a:'s',t:'t',u:'tienda',r:['TIENDA DEL PARQUE','#e8c02c','#3a1a10'],mo:1}],
 [42,1,'#b5dcc0',{v:'r',t:'t',rt:7,an:['#b5dcc0',2.6,'#f4f2ec',5],x:['ante']}],
 [44,2,'#eceae2',{v:'r',b:'r',t:'p',ca:'taxi'}],
 [42,1,'#e6a8a8',{a:'g',g:'#5a3a24',v:'r',t:'t'}],
 [46,2,'#d8d2c4',{v:'f',t:'p',x:['confinado'],c2:'#c4805e'}]]},
{n:'Calle 2, hacia el centro, derecha',m:1,v:CL2_SC,lado:1,s0:424,e:[
 [46,1,'#f0eee8',{v:'r',t:'t',rt:8,an:['#e8e4da',2.6,'#1c1e20',5],x:['ante']}],
 [44,2,'#efdcae',{v:'n',b:'b',t:'t'}],
 [44,1,'#c8dce8',{v:'r',a:'g',g:'#e8eaea',t:'z'}],
 [46,2,'#f0ece0',{v:'f',b:'l',t:'p'}]]},
{n:'Carrera 3, del río a la Calle 2, izquierda',m:1,v:CRA3_SC,lado:-1,s0:44,e:[
 [58,2,'#f1f0ec',{c2:'#f1f0ec',v:'f',m:'#2a2622',t:'p',b:'l',x:['bloque']}],
 [58,2,'#eeece6',{c2:'#c4805e',v:'f',m:'#2a2622',t:'p',b:'l'}],
 [52,4,'#eee2c4',{b:'r',v:'f',m:'#2f6a4a',t:'p',u:'hotel',x:['materas']}]]},
{n:'Carrera 3, del río a la Calle 2, derecha',m:1,v:CRA3_SC,lado:1,s0:44,e:[
 [50,1,'#ecdfc4',{x:['piedra','ante'],rt:9,an:['#e6d8ba',9,0,0],v:'r',t:'t'}],
 [52,2,'#f6f4ee',{b:'r',v:'n',m:'#5a3a22',t:'t',x:['canes']}],
 [44,0,'',{k:'seto'}],[48,1,'#f4f2ea',{v:'a',m:'#5a3a22',t:'t',x:['columnas']}]]},
{n:'Carrera 3, frente al parque',m:1,v:CRA3_SC,lado:1,s0:346,e:[
 [62,0,'',{k:'seto'}],[74,0,'',{k:'muro'}],
 [50,0,'',{k:'muro'}],
 [50,2,'#7e2f24',{c2:'#7e2f24',m:'#f0ece2',v:'r',b:'b',t:'t',x:['bloque','escalera']}],
 [44,1,'#f0e8d4',{a:'s',u:'tienda',t:'t',r:['TIENDA LA PALMA','#2f6a3a','#f4efd8']}]]},
{n:'Calle 1, frente al río',m:1,v:CL1_SC,lado:1,s0:30,e:[
 [44,1,'#dd8434',{m:'#2f7a3a',z:'#2f7a3a',v:'r',t:'t',rt:8,an:['#f4f2ec',2.4,'#ffffff',5],x:['ante']}],
 [74,2,'#d9a79a',{v:'r',m:'#f0e6dc',t:'t',rt:16,an:['#e9e6e0',11,0,0],ver:'#e8743a',ad:'#a8452e',x:['ante','veranera','ladrilloMuro']}],
 [44,2,'#a9d3ea',{c2:'#a9d3ea',v:'n',m:'#5a3a24',t:'p',a:'g',g:'#3f6a9a',ad:'#a8452e'}],
 [42,2,'#e4d8b4',{b:'b',v:'x',t:'z',a:'g',g:'#c8b683',al:'#c4c6c2',mo:2}],
 [36,1,'#1f93a8',{z:'#187a8c',v:'r',t:'z',tc:'#8a7a6a',rt:8,an:['#1f93a8',4.6,0,0],x:['ante','calados'],mo:1}],
 [42,1,'#b4cfe8',{z:'#7ab03a',v:'n',m:'#5a4a34',t:'p',rt:8,an:['#8cc24a',4.6,0,0],x:['ante','calados']}],
 [38,2,'#d6cdb4',{c2:'#c98560',v:'n',t:'p',x:['confinado'],pa:1}],
 [46,1,'#e6e2d8',{v:'f',t:'z',tc:'#8f8a80',an:['#e6e2d8',4,'#c8c8c2',9],rt:6,ad:'#a8452e',x:['ante'],mo:2}],
 [60,1,'#b98a8a',{v:'n',t:'z',tc:'#c98f92',al:'#c98f92',an:['#3a2c44',.8,'#3a2a48',12.6],rt:7,x:['ante']}],
 [46,1,'#ece8de',{z:'#8a2f2a',v:'n',m:'#2a2622',t:'z',al:'#8f9496',an:['#8a2f2a',4.2,'#b8a468',5],rt:9,ad:'#8f8a80',x:['ante']}],
 [48,1,'#e8e0cc',{v:'r',t:'t',an:['#f2f0ea',3,'#1a1c1e',5],rt:9,x:['ante','tejita']}],
 [50,2,'#c98560',{t:'p',x:['obra','confinado'],v:'n',d:2}],
 [64,2,'#d3b98e',{c2:'#d3b98e',m:'#ffffff',z:'#c4805e',v:'x',a:'s',u:'taller',al:'#3f78c8',ad:'#a8452e',r:['FERRETERÍA EL PUENTE','#1f4a8a','#ffffff'],t:'p',x:['carretillas'],mo:2}],
 [48,1,'#b8b0a2',{z:'#c4805e',v:'f',t:'z',al:'#5f92d8',an:['#c4805e',4.6,'#e8e6e0',8.4],rt:5,x:['ante']}]]},
{n:'Carrera 5, subiendo desde el puente, derecha',m:1,v:CRA5_SC,lado:1,s0:30,e:[
 [52,1,'#c07a54',{a:'v',v:'n',t:'p',c2:'#d8d6d0',u:'drogueria',r:['CENTRO VETERINARIO','#f4f6f6','#c8282a'],x:['bloque','copete'],mo:2}],
 [60,1,'#f2f2ee',{z:'#3f8ad0',m:'#3f8ad0',v:'n',t:'z',u:'bodega'}],
 [44,2,'#c98560',{x:['confinado'],v:'n',t:'p',a:'s',u:'tienda',d:1}],
 [46,1,'#e0c9a0',{a:'s',u:'restaurante',t:'t',r:['ASADERO LA QUINTA','#8a2418','#f0e6c8'],x:['mesas']}]]},
{n:'Carrera 5, subiendo desde el puente, izquierda',m:1,v:CRA5_SC,lado:-1,s0:26,e:[
 [86,1,'#c98560',{u:'bodega',t:'p',v:'n',rt:12,an:['#b0593c',15,0,0],x:['ante','confinado','ladrilloMuro','avisoMuro'],r:['BODEGA','#24418a','#ffffff']}],
 [70,1,'#c47e58',{u:'bodega',t:'z',v:'n',a:'g',g:'#e8eaea',x:['confinado']}],
 [46,2,'#e6dfcf',{a:'s',u:'tienda',v:'r',b:'r',t:'p',mo:2}]]},
{n:'Puerto Leticia, lado del río',m:1,v:PL_SC,lado:-1,s0:150,e:[
 [40,1,'#dcc98a',{v:'n',t:'z',tc:'#6f675c',d:1,x:['bloque']}],
 [34,1,'#c98560',{v:'n',t:'z',tc:'#7a7268',d:1,a:'g',g:'#6a5a4a',x:['confinado']}],
 [34,1,'#dca6a6',{v:'r',t:'z',tc:'#7a7268',al:'#c8cac8',x:['materas']}],
 [36,1,'#2f6a2c',{pt:'#6a3a24',v:'r',m:'#6a3a24',t:'z',tc:'#8a8278',al:'#a8aaa6'}],
 [36,1,'#e4ddcc',{v:'r',m:'#a82a2a',a:'g',g:'#d8d2c2',t:'z',mo:1}],
 [44,3,'#c98560',{c2:'#cf9068',v:'n',t:'p',x:['confinado','terraza'],d:1}],
 [54,1,'#b04a22',{pt:'#23285a',m:'#23285a',v:'n',t:'z',tc:'#6f675c',d:1}],
 [38,1,'#d8c07a',{a:'g',g:'#9aa0a0',t:'z',v:'n'}],
 [32,1,'#4fa8d0',{a:'s',u:'tienda',al:'#58b0d8',t:'z',r:['TIENDA EL PUERTO','#4fa8d0','#ffffff']}],
 [32,1,'#8a5ab0',{v:'n',t:'z'}],
 [44,1,'#ece8e0',{pt:'#17181a',m:'#17181a',v:'n',t:'z',mo:1}],
 [46,2,'#e07a2c',{m:'#f4f2ec',z:'#c8621c',v:'n',t:'p',x:['recuadros']}],
 [38,2,'#8a8a3a',{v:'f',b:'l',t:'z',pa:1}],
 [60,1,'#118a90',{z:'#0e757a',m:'#8a8478',v:'r',al:'#2f7fe0',t:'p'}],
 [34,1,'#e2cfa6',{v:'r',m:'#23285a',pt:'#23285a',t:'z',x:['materas']}],
 [38,1,'#9a5040',{c2:'#c98560',v:'n',t:'p',x:['confinado'],a:'g',g:'#eceae4',mo:1}],
 [40,2,'#e0502f',{c2:'#e0502f',m:'#f0ece2',v:'r',a:'g',g:'#e4dfd6',t:'p',pa:1}],
 [38,1,'#e2b8ac',{a:'g',g:'#4a2016',pt:'#4a2016',v:'n',t:'z',tc:'#a8887a'}],
 [40,1,'#ab5840',{z:'#7c8088',v:'r',t:'z',x:['bloque'],mo:1}],
 [40,2,'#c9ab78',{b:'r',v:'n',m:'#1a1a1a',t:'t',x:['piedra','mesas']}],
 [46,2,'#e6dcc0',{c2:'#a08a72',m:'#e8eaea',v:'f',b:'r',t:'p',x:['laja','terraza'],pa:1,mo:1}],
 [40,2,'#b02a20',{z:'#8cb82f',v:'r',m:'#8cb82f',t:'p',x:['cintaLima']}]]},
{n:'Puerto Leticia, lado de la loma',m:1,v:PL_SC,lado:1,s0:330,e:[
 [44,0,'',{k:'seto'}],
 [46,1,'#e8e6e0',{v:'n',t:'z',tc:'#c4c8c8'}],
 [44,1,'#a8a294',{v:'n',t:'z',rt:5,x:['materas']}],
 [48,2,'#dd8a88',{z:'#b8524e',v:'n',m:'#f0e0dc',t:'p'}]]},
{n:'Puerto Leticia, después del polideportivo',m:1,v:PL_SC,lado:1,s0:740,e:[
 [44,1,'#f0eee8',{z:'#a5402c',v:'n',t:'t',x:['columnas']}],
 [48,1,'#f1f0ec',{z:'#c4805e',v:'n',t:'z',tc:'#c4c8c8',al:'#c4c8c8',x:['escalones','bloque']}],
 [44,2,'#8d8a84',{c2:'#8d8a84',m:'#17181a',v:'f',t:'p',x:['confinado'],al:'#b8bcbc',ca:'logan',mo:2}],
 [44,1,'#e4dcc4',{z:'#4a6a4a',c2:'#c98560',m:'#2f6a5a',pt:'#2a2a2a',v:'r',a:'g',g:'#8a6a4a',t:'p',x:['confinado','terraza']}],
 [44,2,'#b86a4c',{m:'#2a2a2a',pt:'#3a5a34',v:'r',b:'r',t:'p',x:['bloque'],al:'#5f92d8'}]]});
/* El parque queda reservado: ni casas ni árboles sembrados al azar. Una celda de cada cinco se deja libre para que le salga pasto. */
for(let x=4980;x<5450;x+=20)for(let z=3110;z<3690;z+=20)if(enPoli(x,z,PARQUE_SC)&&!((x*7+z*3)/20%5<1))grid[idx(x,z)]=2;
/* El lote del polideportivo y el paso de la escalera */
const POLI_SC={s0:575,w:130,d:72},ESCALERA_SC=255;
/* Punto a s unidades del comienzo de una ruta y a 'lat' de su eje (positivo: a la derecha de quien camina). Devuelve [x, z, ux, uz]. */
/* separador de la doble calzada: ahí solo van las palmas */
const MED_SC=[[5141,3082],[4917,3470]],enSeparadorSC=(x,z)=>{const [[ax,az],[bx,bz]]=MED_SC,ex=bx-ax,ez=bz-az,f=Math.max(0,Math.min(1,((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez)));return Math.hypot(x-ax-ex*f,z-az-ez*f)<25};
function enRutaSC(V,s,lat=0){let i=1;for(;i<V.length-1;i++){const l=Math.hypot(V[i][0]-V[i-1][0],V[i][1]-V[i-1][1]);if(s<=l)break;s-=l}const [ax,az]=V[i-1],[bx,bz]=V[i],l=Math.hypot(bx-ax,bz-az)||1,ux=(bx-ax)/l,uz=(bz-az)/l;return[ax+ux*s-uz*lat,az+uz*s+ux*lat,ux,uz]}
/* Planos que necesitan suelo parejo: la cancha del parque y el polideportivo */
const CANCHA_SC={x:5187,z:3285,r:0,w:75,d:140},NIVELES_SC=[{...CANCHA_SC,w:88,d:154,t:24}];
{const [x,z,ux,uz]=enRutaSC(PL_SC,POLI_SC.s0+POLI_SC.w/2,34+POLI_SC.d/2);Object.assign(POLI_SC,{x,z,r:Math.atan2(uz,-ux)});NIVELES_SC.push({x,z,r:POLI_SC.r,w:POLI_SC.w+8,d:POLI_SC.d+10,t:26,base:enRutaSC(PL_SC,POLI_SC.s0+POLI_SC.w/2,24).slice(0,2)});
 const c=Math.cos(POLI_SC.r),s=Math.sin(POLI_SC.r);for(let u=-72;u<=72;u+=10)for(let v=-40;v<=40;v+=10)grid[idx(x+u*c+v*s,z-u*s+v*c)]=2;/* la loma boscosa de la entrada: sin casas */for(let s=30;s<326;s+=10)for(let l=30;l<150;l+=10)grid[idx(...enRutaSC(PL_SC,s,l))]=2}
/* En la loma el lote se corta a nivel del andén, como en la realidad; si no, el cerro se metería por la sala. */
function nivelarSC(vert){const L=NIVELES_SC.map(q=>({...q,y:muestraT(naturalT,...(q.base||[q.x,q.z]))}));for(const P of PREDIOS)if(P.m&&!P.e.k){const [x,z]=deLocal(P,0,-P.d/2);L.push({x,z,r:P.r,w:P.w+6,d:P.d+10,t:18,y:muestraT(naturalT,...deLocal(P,P.E,3))})}
 for(const q of L){const R_=Math.hypot(q.w,q.d)/2+q.t,c=Math.cos(q.r),s=Math.sin(q.r);vert(q.x-R_,q.x+R_,q.z-R_,q.z+R_,(a,b,h)=>{const X=a-q.x,Z=b-q.z,u=Math.max(0,Math.abs(X*c-Z*s)-q.w/2),v=Math.max(0,Math.abs(X*s+Z*c)-q.d/2),d=Math.hypot(u,v);return q.y+(h-q.y)*suave_(0,q.t,d)})}}
