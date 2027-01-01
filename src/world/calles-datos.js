/* Las calles que bajan y suben desde el parque, cuadra por cuadra, según las fotos de la calle.
   Cada hilera recorre una calle (coordenadas de la iglesia) por un lado: lado 1 es la derecha de quien camina. "e" son los predios en orden:
   [ancho, pisos, color, opciones]. Los que no son edificio llevan k: muro, lote, seto, cerca, puestos o vacio.
   opciones: r letrero [texto,fondo,letra] · u uso · a entrada p puerta|v vitrina|s persiana|g garaje · t techo t teja|p plano|z zinc|a arco · z zócalo · c2 color de arriba
   v ventanas n|r reja|a arco|f franja|x vidrio · m marco · b balcón r reja|b balaustre|l losa · l toldo [c1,c2] · x adornos · d daño 0-2 · mo motos parqueadas · ca carro */
const CRA5S=[[-70,124],[-70,2],[-84,-27],[-110,-55],[-181,-107],[-219,-145],[-266,-217],[-292,-291],[-334,-458]],SUBIDA=[[-334,-458],[-477,-367],[-613,-267],[-744,-160]],CL4E=[[-609,147],[-566,150],[-317,150],[-70,124]],CRA6S=[[368,111],[368,-410]],CL4O=[[368,111],[814,98],[1389,79]],CRA6N=[[358,481],[352,616],[346,805]];
const HILERAS=[
{n:'Carrera 5, al frente de la iglesia',v:CRA5S,lado:-1,s0:80,e:[
 [38,2,'#e8b83a',{c2:'#f2ecdc',z:'#c98a2a',v:'r',m:'#f4efe2',b:'r',ca:'duster'}],
 [42,2,'#8a1f22',{c2:'#a8583c',v:'r',x:['diamante'],m:'#e8e4da',t:'p',mo:2}],
 [30,1,'#f0ede6',{a:'g',g:'#e8eaea',t:'p',v:'r',u:'taller'}],
 [30,1,'#b08a62',{a:'g',g:'#8f959a',x:['rayas'],t:'z',u:'bodega',d:1}],
 [38,2,'#c9a24a',{c2:'#a8683f',a:'s',v:'r',t:'p',u:'tienda',r:['TIENDA LA BAJADA','#d8b23c','#3a1a10'],ca:'logan'}],
 [32,2,'#9a948a',{x:['calado'],t:'p',v:'n',d:1}],
 [34,1,'#e4e0d4',{a:'g',g:'#8fc98a',v:'r'}],
 [40,1,'#2a63a8',{a:'v',u:'ropa',r:['SALA DE BELLEZA','#1a3a6a','#ffffff'],x:['cerca'],t:'z',mo:2}],
 [38,2,'#e9ecee',{c2:'#3f78b8',a:'v',u:'drogueria',r:['CLÍNICA VETERINARIA','#f4f6f6','#2a4a9a'],t:'t',x:['rampa'],mo:1}],
 [56,5,'#f1f0ec',{a:'s',b:'l',v:'n',x:['franjas'],r:['FERRETERÍA','#f1f0ec','#c8401c'],u:'taller',t:'p',mo:3}],
 [56,5,'#f2f1ee',{x:['franjas','curva','persianas'],c2:'#f2f1ee',b:'r',v:'f',t:'p',u:'vivienda',r:['EDIFICIO PORTOBELO','#f2f1ee','#5a2418'],z:'#dedad0'}]]},
{n:'Carrera 5, costado de la iglesia',v:CRA5S,lado:1,s0:174,e:[
 [48,0,'',{k:'lote',r:['PARQUEADERO','#f0ede6','#c01f22'],vallas:1,ca:'willys'}],
 [48,0,'',{k:'muro'}],
 [32,1,'#a4502e',{a:'g',g:'#b02a24',x:['grafiti'],t:'z',u:'bodega',d:1}],
 [50,6,'#f4f3ef',{b:'r',v:'f',a:'v',t:'p',u:'cafe',r:['ALITAS Y ALGO MÁS','#1c2f6a','#ffffff'],z:'#c8c4ba',x:['materas'],mo:2}],
 [46,6,'#eeece6',{b:'r',v:'f',a:'v',t:'t',u:'tienda',r:['MISCELÁNEA','#2a6ab0','#ffffff'],z:'#c8c4ba',x:['materas']}]]},
{n:'La subida al hotel, izquierda',v:SUBIDA,lado:-1,s0:36,e:[
 [44,2,'#f0eee8',{v:'r',x:['calado'],t:'p',u:'oficina'}],
 [30,2,'#b0402c',{m:'#f0ece2',pt:'#2f5a9a',v:'n',t:'t'}],
 [48,1,'#a8492f',{x:['piedra','escalones'],v:'r',t:'z',m:'#22242a'}],
 [44,0,'',{k:'seto'}],
 [54,3,'#efece2',{v:'r',x:['ropaTendida'],t:'p',u:'vivienda',d:1}],
 [70,0,'',{k:'seto'}],
 [46,3,'#f2efe6',{v:'n',m:'#4a3020',t:'t',b:'l'}],
 [62,2,'#f1f1ee',{x:['piedra','cinta','mural'],m:'#2a62a8',v:'n',t:'p',u:'hotel',r:['HOTEL BENNU','#1a2a3a','#e8b83a']}]]},
{n:'La subida al hotel, derecha',v:SUBIDA,lado:1,s0:30,e:[
 [52,0,'',{k:'cerca'}],
 [42,1,'#a85a3c',{a:'s',l:['#2a5aa0','#24508f'],t:'z',u:'taller',x:['mesas'],r:['MONTALLANTAS','#e8c02a','#1a1a1a']}],
 [40,1,'#e8e6dc',{pt:'#2a6a3a',b:'',v:'r',t:'t',x:['balaustre']}],
 [42,1,'#9a5236',{a:'s',l:['#2f6a3a','#e8e2d2'],u:'restaurante',r:['AREPAS EL BETEL','#f0e6c8','#8a2418'],t:'z',x:['mesas']}],
 [48,1,'#2a2422',{a:'v',v:'r',u:'cafe',r:['LA ROMELIA','#17150f','#e8dcb0'],t:'z',x:['rejas','mesas'],mo:2}],
 [38,2,'#8a5a42',{c2:'#e8c23a',v:'n',t:'t'}],
 [46,2,'#eef0e8',{z:'#a8d0b8',a:'s',v:'f',u:'cafe',r:['PANADERÍA','#a8d8c0','#8a2a1c'],x:['ajedrez','mesas'],t:'p',mo:3}],
 [52,3,'#e08a3c',{v:'f',b:'l',a:'s',t:'t',u:'tienda',c2:'#e59a50',r:['FLORISTERÍA CHEPITA','#f2ecd8','#3a5a2a'],x:['ajedrez','flores']}]]},
{n:'Calle 4, hacia la torre, izquierda',v:CL4E,lado:-1,s0:34,e:[
 [50,1,'#e8b81c',{x:['mural'],a:'g',g:'#4a4d50',t:'p',u:'bodega',r:['PARQUEADERO','#e8b81c','#1a1a1a'],ca:'taxi'}],
 [38,1,'#f0efec',{pt:'#1c1e22',v:'r',x:['ladrilloBlanco'],t:'p',u:'cafe',r:['DULCEOSO','#1c1e22','#f0c8d8'],ca:'taxi'}],
 [34,2,'#f0ece2',{c2:'#f0ece2',m:'#2a6a4a',z:'#a8282a',v:'r',t:'t',x:['cornisaVerde']}],
 [40,1,'#d8a02c',{z:'#2f6a4a',m:'#f0e6c8',v:'r',t:'t',u:'hotel',r:['HOSPEDAJE','#2f6a4a','#f4efd8'],mo:3}],
 [34,2,'#ecebe4',{c2:'#a0562f',v:'n',a:'g',g:'#2a2420',t:'p'}],
 [46,1,'#f0eee6',{a:'g',g:'#6fb04a',z:'#c8c4b8',t:'t',v:'r',ca:'logan'}],
 [40,1,'#efe9da',{z:'#a83a24',v:'r',m:'#a83a24',u:'hotel',r:['HOTEL DANUBIO REAL','#f2efe4','#2a4a7a'],t:'t',mo:5}],
 [32,1,'#1c1a1c',{c2:'#c8201c',a:'v',u:'cafe',r:['FRESH PUNCH','#c8201c','#ffffff'],t:'p',x:['cintaRoja'],mo:4}]]},
{n:'Calle 4, hacia la torre, derecha',v:CL4E,lado:1,s0:42,e:[
 [44,1,'#d8432e',{t:'z',tc:'#c23a30',x:['porche'],z:'#8d9196',m:'#f0ece2',v:'r'}],
 [36,1,'#e0503a',{a:'s',u:'bodega',r:['LA BODEGA','#f0ece2','#a8241c'],t:'t',z:'#c8b8a0',ca:'duster'}],
 [42,1,'#ecdcb4',{z:'#e0682a',m:'#e0682a',v:'r',u:'hotel',r:['POSADA LA CASONA','#f2ead0','#8a3a1c'],t:'t',x:['cono']}],
 [34,2,'#efece4',{a:'s',l:['#b0322a','#3a6a3a'],x:['piedra'],u:'restaurante',r:['LA HERRADURA','#2a1a12','#e8c060'],t:'p',mo:1}],
 [36,1,'#e8e0dc',{a:'s',l:['#e06a9a','#f4f0ee'],u:'tienda',t:'p',r:['VARIEDADES','#c8407a','#ffffff']}],
 [40,2,'#a85a40',{x:['buganvilla','rejas'],c2:'#b0704a',b:'r',t:'p',u:'vivienda'}],
 [40,3,'#b03a34',{a:'v',v:'n',b:'r',u:'cafe',r:['HELADERÍA YES','#8a1c2a','#ffe8b0'],t:'p',mo:2}],
 [30,2,'#f0eeea',{c2:'#a8503a',a:'s',u:'oficina',r:['FUNERARIA','#e4ecf0','#2a5a7a'],t:'p'}],
 [48,2,'#d8982c',{z:'#8a3a22',m:'#f4efe2',a:'v',v:'n',u:'restaurante',r:['POLLO BROASTER','#c8241c','#ffe04a'],t:'t',mo:4,x:['canes']}],
 [40,2,'#e0a434',{z:'#8a3a22',m:'#f4efe2',a:'s',v:'n',u:'oficina',r:['INTERSERVIS','#4a4f58','#ffffff'],t:'t',mo:3}]]},
{n:'Carrera 6 bajando, derecha',v:CRA6S,lado:1,s0:92,e:[
 [44,2,'#8c9aa6',{v:'a',m:'#e8ecee',a:'g',g:'#5a6570',t:'z',u:'oficina',x:['canes']}],
 [48,3,'#2a2c30',{c2:'#5a5e62',a:'v',b:'r',v:'x',t:'z',u:'billar',r:['CERVECERÍA LA SEXTA','#0f1a18','#4ad0b0'],l:['#8a2a6a','#2a8a80'],mo:3}],
 [40,1,'#e8782a',{pt:'#2a6a3a',m:'#2a6a3a',a:'g',g:'#2a6a3a',t:'z',u:'vivienda',l:['#3a78b0','#3a78b0'],ca:'taxi'}],
 [36,2,'#e6e4de',{v:'n',t:'p',c2:'#b8b4ac',d:1}],
 [38,0,'',{k:'puestos',c:'#5a3a8a'}],
 [36,0,'',{k:'muro'}],
 [40,1,'#c8a878',{t:'z',v:'r',u:'taller',a:'s',r:['TALLER LA CURVA','#e8c02a','#1a1a1a'],d:1}],
 [52,2,'#f2f1ed',{x:['madera'],v:'f',t:'t',u:'oficina',a:'p',z:'#8d9196'}]]},
{n:'Carrera 6 bajando, izquierda',v:CRA6S,lado:-1,s0:176,e:[
 [58,0,'',{k:'puestos',c:'#8a4a24'}],
 [48,1,'#eceade',{z:'#7ab05a',a:'g',g:'#5a9a4a',t:'t',u:'bodega',r:['CERÁMICAS VILLETA','#f0eee4','#2a5a3a'],mo:1}],
 [40,1,'#f1efe8',{v:'r',m:'#1c1e22',pt:'#2a1c3a',t:'t',x:['piedra'],mo:2}],
 [44,0,'',{k:'puestos',c:'#a83a24'}],
 [46,2,'#f2f0ea',{v:'f',t:'z',x:['madera'],r:['RESTAURANTE EL FOGÓN','#6a2a1c','#f4e0b0'],u:'restaurante',a:'v'}],
 [60,0,'',{k:'seto'}]]},
{n:'Carrera 6 peatonal',v:CRA6N,lado:-1,s0:62,e:[
 [58,3,'#d8a83c',{a:'v',v:'f',b:'l',u:'banco',r:['BANCO DEL GUALIVÁ','#2c2a29','#ffd23a'],x:['materas','faroles'],t:'p',l:['#e07a2a','#d8a83c']}],
 [40,3,'#8fb08a',{a:'v',v:'n',u:'tienda',r:['ARTESANÍAS','#e8e0c8','#6a2a1c'],t:'p',x:['mercancia']}],
 [38,2,'#e8b0c8',{c2:'#2f5aa8',a:'s',v:'n',u:'ropa',r:['VARIEDADES ROSITA','#d84a8a','#ffffff'],t:'p',x:['materas','mercancia']}],
 [36,0,'',{k:'lote',r:['PARQUEADERO','#f0c02a','#1a1a1a'],ca:'prado'}],
 [44,2,'#f2efe6',{z:'#e8641c',c2:'#f2efe6',v:'n',m:'#e8641c',b:'r',x:['arcos'],a:'v',t:'t',u:'restaurante',r:['PIZZA DE LA ESQUINA','#c8241c','#ffe8b0']}]]},
{n:'Calle 4 al occidente, derecha',v:CL4O,lado:1,s0:74,e:[
 [58,2,'#f3f0e8',{v:'a',b:'b',x:['arcos'],a:'v',u:'restaurante',r:['LA TERRAZA','#2a5a3a','#f4e8c0'],t:'t',ca:'taxi'}],
 [50,2,'#b8c4ce',{v:'x',a:'v',u:'ropa',r:['ALMACÉN LA ECONOMÍA','#e8edf2','#2a4a8a'],t:'a',mo:3}],
 [52,3,'#7a86a0',{a:'v',v:'x',b:'l',x:['gradas'],u:'restaurante',r:['ARDE LA BRASA','#a8201c','#ffd040'],t:'a',mo:5}],
 [52,2,'#f0f0ee',{v:'f',a:'v',u:'super',r:['SUPERMERCADO','#1c2a5a','#ffffff'],t:'p',x:['afiche']}],
 [44,1,'#f0c420',{a:'v',u:'ropa',r:['CALZADO','#f0c420','#1a3a8a'],t:'p',mo:4}],
 [38,2,'#c8402a',{c2:'#f0e4c8',a:'s',v:'n',u:'restaurante',r:['BRASAS Y LLAMAS','#8a1a14','#ffc83a'],t:'t',mo:2}],
 [40,1,'#22252a',{a:'v',u:'ropa',r:['ROOT+','#101214','#ffffff'],t:'z',x:['mercancia']}]]},
{n:'Calle 4 al occidente, izquierda',v:CL4O,lado:-1,s0:100,e:[
 [54,4,'#dcc48e',{v:'f',a:'v',u:'ropa',r:['CALZADO INEBAL','#e8d8a8','#5a2a18'],t:'p',mo:4}],
 [48,3,'#a85238',{b:'r',v:'n',a:'v',u:'billar',r:['BILLARES EL CACIQUE','#1c2a22','#e8c04a'],t:'a',mo:4}],
 [44,4,'#a05a42',{c2:'#b06a4c',b:'l',v:'f',a:'s',u:'cafe',r:['EMPANADAS LUNA','#e8b01c','#8a1c14'],t:'p',mo:3}],
 [44,3,'#eceae6',{a:'v',v:'x',u:'ropa',r:['SPORTS PEOPLE','#17191c','#ffffff'],t:'p',x:['mercancia'],mo:4,d:1}],
 [66,2,'#f2f3f0',{z:'#2f6a3a',v:'n',m:'#5a6064',u:'policia',r:['POLICÍA NACIONAL','#2f6a3a','#ffffff'],t:'p',x:['banderas','cintaVerde','policia'],mo:4}]]},
{n:'Carrera 7, frente a la policía',v:CL4O,lado:-1,s0:474,e:[
 [46,2,'#f0f2f4',{z:'#1f5ab0',a:'v',u:'drogueria',r:['DROGUERÍA LA SÉPTIMA','#1f5ab0','#ffffff'],v:'n',t:'p',x:['cintaAzul'],mo:2}]]},
{n:'Calle 4, más allá de la séptima',v:CL4O,lado:-1,s0:676,e:[
 [44,2,'#d8a860',{v:'n',a:'s',u:'tienda',t:'t',r:['MERCADO CAMPESINO','#3a6a2a','#f4efd8'],d:1}],
 [40,1,'#c4684c',{v:'r',t:'t'}]]}];
/* Reparte los predios sobre el terreno: cada uno busca sitio hacia adelante en su calle hasta que no tape vías ni vecinos. Devuelve lo que levantará calles.js */
const PREDIOS=[],sinSitio=[];
function trazarCalles(){const seg=[];for(const [a,q] of MAPA.calles)for(let j=1;j<q.length;j++)if(Math.hypot(q[j][0]-CI[0],q[j][1]-CI[1])<3200)seg.push([...q[j-1],...q[j],a]);
 const aCalle=(x,z)=>{let d=1e9;for(const [ax,az,bx,bz,a] of seg){const ex=bx-ax,ez=bz-az,f=Math.max(0,Math.min(1,((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez||1)));d=Math.min(d,Math.hypot(x-ax-ex*f,z-az-ez*f)-a/2)}return d};
 const puntos=(P,m)=>{const o=[],nx=Math.ceil(P.w/9),nz=Math.ceil(P.d/9);for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++)o.push(deLocal(P,(i/nx-.5)*(P.w-m*2),-m-(P.d-m*2)*j/nz));return o};
 const pisa=(P,Q)=>{for(const [A,B] of[[P,Q],[Q,P]]){const e=[[-1,0],[1,0],[-1,1],[1,1]].map(([a,b])=>enLocal(A,...deLocal(B,a*(B.w/2-.6),-b*B.d)));if(e.every(q=>q[0]<-A.w/2)||e.every(q=>q[0]>A.w/2)||e.every(q=>q[1]>-.6)||e.every(q=>q[1]<-A.d+.6))return false}return true};
 for(const H of HILERAS){const V=H.m?H.v:H.v.map(q=>mundoLocal(...q)),ac=[0];for(let i=1;i<V.length;i++)ac.push(ac[i-1]+Math.hypot(V[i][0]-V[i-1][0],V[i][1]-V[i-1][1]));const T=ac[ac.length-1],en=s=>{let i=1;while(i<V.length-1&&ac[i]<s)i++;const f=(s-ac[i-1])/(ac[i]-ac[i-1]);return[V[i-1][0]+(V[i][0]-V[i-1][0])*f,V[i-1][1]+(V[i][1]-V[i-1][1])*f]};let s=H.s0;
  for(const [w,pisos,col,e] of H.e){let P=null,s1=s;for(;s1+w<=T&&s1<s+90&&!P;s1+=4)for(const d of e.k?[26]:[e.D||38,30,24]){const a=en(s1),b=en(s1+w),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,m=en(s1+w/2),nx=uz*H.lado,nz=-ux*H.lado,r=Math.atan2(nx,nz);
    const Q={w,d,r,c:Math.cos(r),s:Math.sin(r),x:0,z:0};/* en la curva la fachada se retira para no pisar la calzada */let ok=false;const rt=e.rt||0;for(let f=27.5+rt;f<46+rt&&!ok;f+=3){Q.x=m[0]-nx*f;Q.z=m[1]-nz*f;ok=puntos(Q,.5).every(q=>aCalle(...q)>7.5)}
    if(ok&&!PREDIOS.some(o=>Math.hypot(o.x-Q.x,o.z-Q.z)<110&&pisa(o,Q))&&puntos(Q,10).every(q=>dentro(...q)&&!grid[idx(...q)]&&profundidadCauce(...q)==0)){P={...Q,pisos,col,e,h:H.n,m:H.m};break}}
   if(!P){sinSitio.push(H.n+' '+(e.r?e.r[0]:e.k||w));continue}PREDIOS.push(P);s=s1-4+w+1}}
 PREDIOS.forEach((P,n)=>{const a=P.e.a,az=((n*37)%5-2)/2;P.E=a=='g'?-P.w*.28:az*P.w*(a=='s'?.16:.2);for(const q of puntos(P,1))grid[idx(...q)]=2})}
/* ¿El punto estorba en el andén de un predio reconstruido? hasta: cuánto sale a la calle; puerta: solo cuenta el paso de la entrada */
function enFachada(x,z,hasta=13,puerta=0){return PREDIOS.some(P=>{if(Math.abs(P.x-x)>70||Math.abs(P.z-z)>70)return false;const [u,v]=enLocal(P,x,z);return v>-1&&v<hasta&&(puerta?!P.e.k&&Math.abs(u-P.E)<puerta:Math.abs(u)<P.w/2)})}
