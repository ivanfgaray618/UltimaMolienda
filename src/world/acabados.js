/* Acabados de los interiores: piso de baldosa, tablón o mosaico, paredes a dos tonos con guardaescoba y cornisa, ventanas con cortina,
   vigas o cielo raso de láminas y lo que cuelga de la pared. Los dibujos del piso y la veta los hace el material de la sala (ver SALA en
   materiales.js) según el número w de cada pieza: 1 baldosa, 2 tablón, 3 azulejo, 4 mosaico, 5 veta de madera, 6 tela, 7 lámina de cielo raso. */
const MAD={w:5,ru:.42},TEL={w:6,ru:.96},MET={m:.55,ru:.32},LOZA={ru:.16};
/* [tipo de piso, color, brillo], zócalo [alto, color, tipo], color de la pared, vigas */
const ESTILO_SALA={
 vivienda:[{p:[2,'#9a6238',.4],z:[0],c:'#e6d3a8',v:1},{p:[4,'#c98a62',.3],z:[5,'#3f7f86',0],c:'#ece2cc',v:1},{p:[1,'#b9694a',.34],z:[5,'#b4553a',0],c:'#f0dfc0',v:1},{p:[1,'#d9cdb6',.22],z:[0],c:'#b9cfc4'},{p:[2,'#7a4a2c',.36],z:[5.4,'#f0e8d8',0],c:'#d99a78',v:1}],
 tienda:[{p:[1,'#cfc4ae',.26],z:[6,'#2f6fa8',0],c:'#f0ead8'},{p:[4,'#b8785a',.3],z:[6,'#c8442f',0],c:'#f3e6c4'},{p:[1,'#c9b79a',.26],z:[6,'#3c8a58',0],c:'#f2ecd6'}],
 super:[{p:[1,'#dcdad2',.14],z:[6,'#d8641f',0],c:'#f4f1e8'}],
 restaurante:[{p:[4,'#c08058',.28],z:[6.4,'#f0ead8',3],c:'#d9843f',v:1},{p:[1,'#a8583c',.34],z:[6.4,'#2f7a70',3],c:'#f2dfb4',v:1}],
 cafe:[{p:[2,'#8a5a36',.38],z:[6,'#2e5a48',0],c:'#ead9b8',v:1},{p:[4,'#8fa39a',.28],z:[6,'#6a3a24',5],c:'#f0e2c6',v:1}],
 drogueria:[{p:[1,'#e2e6e4',.14],z:[7,'#e6f0ee',3],c:'#f2f6f4'}],hospital:[{p:[1,'#cfdcd8',.16],z:[7,'#bfe0d8',3],c:'#f0f5f2'}],
 ropa:[{p:[2,'#b98a5e',.34],z:[0],c:'#f2e4dc'},{p:[1,'#dcd6cc',.16],z:[0],c:'#d8c4d2'}],
 hotel:[{p:[4,'#b89878',.18],z:[6.6,'#6b3f22',5],c:'#efdcae',v:1}],
 banco:[{p:[1,'#d2cdc2',.12],z:[6,'#8a8f94',0],c:'#f2efe6'}],oficina:[{p:[1,'#c4bfb2',.22],z:[6,'#7f98a8',0],c:'#efeade'},{p:[2,'#a87a4e',.36],z:[0],c:'#e6e0d0'}],
 policia:[{p:[1,'#b4b8ac',.26],z:[6.4,'#3f6a44',0],c:'#eeeedd'}],alcaldia:[{p:[1,'#a8664a',.24],z:[6.6,'#5a3420',5],c:'#f2e8d0',v:1}],concejo:[{p:[2,'#7a4a2c',.34],z:[6.6,'#5a3420',5],c:'#f2e8d0',v:1}],
 biblioteca:[{p:[2,'#8f6038',.38],z:[6,'#6b4426',5],c:'#ece2c8',v:1}],mercado:[{p:[1,'#b0aa9c',.4],z:[7,'#e8e4d6',3],c:'#e8d9a8'}],
 taller:[{p:[0,'#77746e',.7],z:[7,'#3a5f86',0],c:'#d8d4c8'}],bodega:[{p:[0,'#8a867e',.75],z:[6,'#8a8f86',0],c:'#d4cdbc',v:1}],billar:[{p:[2,'#5f3a22',.38],z:[6.4,'#1f5a3c',0],c:'#d8c49a',v:1}]};
function acabar(m,L,tipo,n){const [a,b,f,z0]=L.salaC||L.sala,A=L.piso,T=L.techo-.42,l=ESTILO_SALA[tipo]||ESTILO_SALA.vivienda,k=l[Math.abs(n|0)%l.length],cx=(a+b)/2,cz=(f+z0)/2,W=b-a,H=z0-f,[zh,zc,zw]=k.z,alta=!!L.huecoP,hs=L.huecosF||L.puertas.map(q=>[q.x,q.w,q.h]),W_={ru:.8};
 losaHueca(m,k.p[1],a+.1,b-.1,f+.1,z0,A-.02,A+.05,L.huecoP,{w:k.p[0],ru:k.p[2]});
 /* pintura: dos tonos en los cuatro muros, con la moldura que los separa */
 const pa=(c,x,z,w,d,y0,y1,o)=>y1-y0>.1&&w>.05&&d>.05&&m.bloque(c,w,y1-y0,d,x,(y0+y1)/2,z,o),franja=(y0,y1,c,g,o)=>{pa(c,a+.1+g/2,cz,g,H,y0,y1,o);pa(c,b-.1-g/2,cz,g,H,y0,y1,o);pa(c,cx,f+.1+g/2,W,g,y0,y1,o);if(!alta)for(const [x,z,w] of pedazos(a,b,z0,g,hs.map(q=>[q[0],q[1]+(y0<A+3&&y1<A+9?1.6:0)])))pa(c,x,z-.15-g/2,w,g,y0,y1,o)};
 franja(A,T,k.c,.24,W_);if(zh){franja(A,A+zh,zc,.32,{w:zw,ru:zw==3?.14:zw==5?.4:.5});franja(A+zh,A+zh+.34,zw==5?oscurecer(zc,.75):'#efe8d8',.55,{w:zw==5?5:0,ru:.45})}
 franja(A,A+1,zw==5?oscurecer(zc,.7):k.v?'#5f3c22':'#d8d2c4',.6,{w:k.v||zw==5?5:0,ru:.45});franja(T-.9,T-.3,'#f2ecde',.7,{ru:.6});franja(T-.35,T,'#e6dfcf',1.1,{ru:.6});
 if(!alta)for(const [x,w,y] of hs)if(y<T-1)m.bloque(k.c,w,T-y-A-.2,.1,x,(T+y+A)/2,z0-.2,W_);
 /* marco de la puerta */if(!alta)for(const q of L.puertas)if(q.h<T-A){for(const s of[-1,1])m.bloque(k.v?'#5a3820':'#e8e2d4',.9,q.h+.9,.5,q.x+s*(q.w/2+.45),A+q.h/2+.45,z0-.3,{w:k.v?5:0,ru:.4});m.bloque(k.v?'#5a3820':'#e8e2d4',q.w+2.6,.9,.6,q.x,A+q.h+.6,z0-.3,{w:k.v?5:0,ru:.4})}
 /* arriba: vigas de madera o láminas */
 const hp=L.huecoArriba;if(k.v){losaHueca(m,'#efe6d2',a+.2,b-.2,f+.2,z0-.3,T-.08,T-.02,hp,{w:8,ru:.9});const nV=Math.max(2,Math.round(H/8.5));for(let i=0;i<nV;i++){const z=f+H*(i+.5)/nV;if(hp&&z>hp[2]-1&&z<hp[3]+1){for(const [x0,x1] of[[a,hp[0]],[hp[1],b]])if(x1-x0>2)m.bloque('#5a3820',x1-x0,.9,1,(x0+x1)/2,T-.45,z,MAD)}else m.bloque('#5a3820',W,.9,1,cx,T-.45,z,MAD)}}
 else losaHueca(m,'#f0ece0',a+.2,b-.2,f+.2,z0-.3,T-.08,T-.02,hp,{w:7,ru:.9});
 /* ventanas del frente, con reja o cortina */
 if(!alta&&!L.portico&&!['bodega','taller','mercado','super'].includes(tipo))for(const [x,,w] of pedazos(a,b,z0,1,hs.map(q=>[q[0],q[1]+2]))){if(w<11)continue;const vw=Math.min(9,w-5),y0=A+5.6,y1=Math.min(T-2.4,A+14),yc=(y0+y1)/2,h=y1-y0,z=z0-.25,mc=k.v?'#5a3820':'#ece6d8',om={w:k.v?5:0,ru:.4};
  m.bloque('#c4d6da',vw,h,.12,x,yc,z,{luz:.32});for(const s of[-1,0,1])m.bloque(mc,s?.7:.35,h+.7,.5,x+s*vw/2,yc,z-.1,om);for(const y of[y0,y1,y0+h*.66])m.bloque(mc,vw+1,y==y0||y==y1?.6:.3,.5,x,y,z-.1,om);m.caja(mc,vw+2.2,.4,1.5,x,y0-.45,z-.6,{b:.1,...om});
  if(['vivienda','hotel','restaurante','cafe','ropa'].includes(tipo)){const c=['#b8453a','#e6dcc4','#4a7a86','#c9953c','#7a8f5a'][n%5];m.barra('#3a2a1c',.14,[x-vw/2-1.6,y1+1,z-.9],[x+vw/2+1.6,y1+1,z-.9],{s:6});for(const s of[-1,1])for(let i=0;i<4;i++)m.cil(i%2?c:oscurecer(c,.86),.42,.55,h+2.2,x+s*(vw/2+1-i*.72),yc-.1,z-.9-(i%2)*.22,{s:7,...TEL})}
  else if(n%2)for(let i=0;i<8;i++)m.bloque('#dfe2dc',vw-.4,.5,.1,x,y1-.5-i*.62,z-.35,{ru:.5})}}
/* Lo que cuelga: recorre los muros y llena los trechos sin mueble alto */
function colgar(m,L,tipo,n){const [a,b,f,z0]=L.util||L.sala,A=L.piso,B=L.muebles,T=L.techo,casa=tipo=='vivienda'||tipo=='hotel',
 muros=[[a+.38,1,0,f+4,z0-6],[b-.38,-1,0,f+4,z0-6],[f+.38,0,1,a+4,b-4]];let i=n;
 muros.forEach(([q,nx,nz,s0,s1],k)=>{for(let s=s0+2.5;s<s1-2;s+=9.5){i++;const x=nz?s:q,z=nz?q:s,ry=nz?0:nx*Math.PI/2;if(i%5==4)continue;if(B.some(o=>(o[4]||o[5])&&Math.abs(o[0]-x)<o[2]/2+(nz?3.2:2.4)&&Math.abs(o[1]-z)<o[3]/2+(nz?2.4:3.2))||L.muros.some(o=>o[2]<2&&nz&&Math.abs(o[0]-x)<3.5&&o[1]<f+30)||L.escZ&&x>L.escZ[0]-3&&x<L.escZ[1]+3&&z>L.escZ[2]-3&&z<L.escZ[3]+3)continue;
  const c=Math.cos(ry),s_=Math.sin(ry),o=(col,w,h,d,u,y,v,op={})=>m.bloque(col,w,h,d,x+u*c+v*s_,A+y,z-u*s_+v*c,{ry,...op}),pt=(u,y,v)=>[x+u*c+v*s_,A+y,z-u*s_+v*c],marco=(w,h,y,cm)=>{o(cm,w+.7,h+.7,.22,0,y,.1,MAD);o('#f4efe2',w,h,.1,0,y,.2)};
  const que=casa?['paisaje','repisa','fotos','cruz','espejo','reloj']:{tienda:['afiche','calendario','afiche','reloj','repisa'],super:['oferta','oferta','reloj'],restaurante:['paisaje','afiche','menu','sombrero','reloj'],cafe:['menu','paisaje','repisa','sombrero'],ropa:['espejo','afiche','repisa'],drogueria:['afiche','reloj','calendario'],hospital:['afiche','reloj','afiche'],taller:['afiche','llaves','reloj','calendario'],billar:['afiche','tacos','reloj'],biblioteca:['paisaje','fotos','reloj'],alcaldia:['fotos','paisaje','reloj'],concejo:['fotos','paisaje'],bodega:['calendario','llaves'],mercado:['oferta','afiche']}[tipo]||['diploma','reloj','calendario','paisaje'],e=que[i%que.length],C=['#c8442f','#2f6fa8','#e0a030','#3c8a58','#7a4a8a'],cc=C[i%5],Y=9.4;
  if(e=='paisaje'){marco(5,3.4,Y,'#5a3820');o('#8fc0d8',4.6,3,.1,0,Y,.26);o('#4f8a5a',4.6,1.1,.1,0,Y-.95,.3);o('#2f6a48',2.6,1.5,.1,-.9,Y-.7,.28);o('#e8c84a',.7,.7,.1,1.4,Y+.8,.3);o('#d8b27a',1.3,.9,.1,1,Y-.9,.34);o('#a8402c',1.6,.4,.1,1,Y-.35,.36)}
  else if(e=='fotos'){for(const [u,y,w,h] of[[-1.7,.9,1.7,2.1],[.5,1.1,2.1,1.5],[-1.5,-1.3,2,1.5],[.7,-1,1.6,2.1]]){o(i%2?'#5a3820':'#2a2623',w+.4,h+.4,.2,u,Y+y,.1);o('#efe6d2',w,h,.1,u,Y+y,.18);o('#b98a62',w*.34,h*.34,.1,u,Y+y+h*.12,.24);o(cc,w*.55,h*.3,.1,u,Y+y-h*.28,.24)}}
  else if(e=='cruz'){o('#5a3420',.45,3.4,.25,0,Y+.6,.2,MAD);o('#5a3420',2.1,.45,.25,0,Y+1.2,.2,MAD)}
  else if(e=='espejo'){o('#c49a44',3.3,6,.24,0,8,.12,MET);o('#a8bcc2',2.8,5.5,.1,0,8,.22,{m:.9,ru:.06})}
  else if(e=='reloj'){const q=pt(0,11,.2);m.cil('#2a2623',1.15,1.15,.3,...q,{rx:nz?Math.PI/2:0,rz:nz?0:Math.PI/2,s:20});const r=pt(0,11,.38);m.cil('#f6f2e6',.98,.98,.06,...r,{rx:nz?Math.PI/2:0,rz:nz?0:Math.PI/2,s:20});o('#1c1a18',.1,.75,.06,0,11.3,.44);o('#1c1a18',.55,.1,.06,.25,11,.44)}
  else if(e=='repisa'){o('#7a4a28',5.6,.3,1.5,0,7.6,.8,MAD);for(const u of[-2,2])o('#3a2a1c',.25,1,1.1,u,7,.6);for(let j=0;j<5;j++)o(C[(j+i)%5],.36,1.5+j%3*.25,1.1,-2.3+j*.42,8.5+j%3*.12,.7);const q=pt(1,7.75,.8);m.torno('#b8603c',[[.35,0],[.55,.8],[.6,.9],[0,.85]],...q,{s:10});for(let j=0;j<6;j++){const g=j*1.05;m.esf('#4f8a3c',.42,.3,.42,q[0]+Math.cos(g)*.45,q[1]+1.25+j%2*.3,q[2]+Math.sin(g)*.35,{s:6})}m.torno('#e0d6c0',[[.3,0],[.4,.5],[.2,.9],[.28,1.1]],...pt(2.1,7.75,.8),{s:10,...LOZA})}
  else if(e=='calendario'){o('#f4f0e4',2.4,3.6,.1,0,8.6,.15);o(cc,2.4,1.5,.1,0,9.6,.2);for(let j=0;j<12;j++)o('#8a8478',.24,.2,.06,-.8+j%4*.53,8.3-(j>>2)*.45,.22)}
  else if(e=='afiche'){o('#f6f2e6',3.4,4.8,.1,0,8.8,.14);o(cc,3.1,4.5,.1,0,8.8,.18);o('#f8e9b8',2.3,.5,.1,0,10.3,.24);const q=pt(0,8.7,.24);m.cil('#f8f2e2',.95,.95,.1,...q,{rx:nz?Math.PI/2:0,rz:nz?0:Math.PI/2,s:16});o(C[(i+2)%5],.7,1.5,.1,0,8.7,.34);o('#f6f2e6',2.5,.3,.1,0,7.2,.24);o('#f6f2e6',1.8,.22,.1,0,6.75,.24)}
  else if(e=='oferta'){o('#f2c81e',6.4,2.8,.14,0,11.4,.15);o('#c8281e',5.6,1.2,.1,0,11.8,.26);o('#1f1c1a',4,.4,.1,0,10.5,.26)}
  else if(e=='menu'){o('#5a3820',6,4.6,.24,0,9.2,.12,MAD);o('#1f3328',5.5,4.1,.1,0,9.2,.24);for(let j=0;j<6;j++){o('#e8e6da',1.9+j%3*.4,.16,.06,-1,10.5-j*.56,.3);o('#f0d060',.7,.16,.06,1.9,10.5-j*.56,.3)}}
  else if(e=='sombrero'){const q=pt(0,9.6,.35);m.torno('#e8d8a8',[[2,0],[1.9,.16],[.95,.1],[.9,.85],[.7,1.05],[0,1]],...q,{s:20,rx:nz?Math.PI/2:0,rz:nz?0:-nx*Math.PI/2});m.toro('#1c1a18',.94,.1,...pt(0,9.6,.62),{s:20,ry})}
  else if(e=='diploma'){marco(3.6,2.6,9.6,'#2a2623');o('#c9a24a',.6,.6,.08,1,8.9,.28);for(let j=0;j<4;j++)o('#8a8478',2.2-j*.3,.14,.06,0,10.3-j*.4,.28)}
  else if(e=='llaves'){o('#8a6a48',6,4,.25,0,8.6,.14,MAD);for(let j=0;j<7;j++){const h=1.3+j%4*.45;o(j%3?'#b4bac0':'#c8442f',.26,h,.18,-2.5+j*.83,9.9-h/2,.34,MET);o('#b4bac0',.55,.4,.18,-2.5+j*.83,9.9-h,.34,MET)}}
  else if(e=='tacos'){o('#4a2a18',5,.5,.6,0,11,.3,MAD);o('#4a2a18',5,.5,.9,0,4,.4,MAD);for(let j=0;j<5;j++)m.barra(j%2?'#b98a52':'#8a4a26',.11,pt(-2+j,4.2,.5),pt(-2+j,11.6,.4),{s:5})}}})}
/* ladrillo a la vista, compartido por el marco del parque y las calles */
const matLadrilloM=()=>matLadrilloM.m||(matLadrilloM.m=superficie('#ffffff',{tipo:'ladrillo',esc:.12,fue:1,man:.45,brillo:12},{vertexColors:true}));
