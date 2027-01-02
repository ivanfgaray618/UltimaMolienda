/* Pisos altos: cada local puede tener varias plantas unidas por escaleras. Todo el juego piensa en plano (x, z), así que cada quien lleva
   en qué planta va (e.pl) y con eso se sabe contra qué choca y a qué altura camina.
   L.pl[k] = {y: altura del piso sobre L.y, alto, muros, muebles}; L.pl[0] es el primer piso, con los muros y muebles de siempre.
   L.esc = [{k, eje, a0, a1, c0, c1, y0, y1}]: sube de la planta k a la k+1 a lo largo de "eje", de a0 (abajo) a a1 (arriba). */
const ANCHO_ESC=8.4,ALTO_PISO=20;/* de piso a piso: 4 m, para que quepan la persona y la cámara */let plantaA=0;
const muros_=L=>L.pl&&plantaA&&L.pl[plantaA]?L.pl[plantaA].muros:L.muros,muebles_=L=>L.pl&&plantaA&&L.pl[plantaA]?L.pl[plantaA].muebles:L.muebles;
/* Escalera de la planta en la que se va, si el punto cae en su huella: [escalera, avance 0..1] */
function enEscalera(L,u,v,pl){for(const s of L.esc){if(pl!=s.k&&pl!=s.k+1)continue;const a=s.eje=='x'?u:v,c_=s.eje=='x'?v:u;if(c_<s.c0||c_>s.c1)continue;const f=(a-s.a0)/(s.a1-s.a0);if(f>=0&&f<=1)return[s,f]}return null}
const plantaDe=(L,e)=>L&&L.pl&&e&&e.plL==L.id&&L.pl[e.pl]?e.pl:0;
function alturaPlanta(L,x,z,e){const pl=plantaDe(L,e);if(!L.pl)return 0;const [u,v]=enLocal(L,x,z),q=enEscalera(L,u,v,pl);return q?q[0].y0+(q[0].y1-q[0].y0)*q[1]:L.pl[pl].y}
/* Después de moverse: al pasar la mitad de la escalera se cambia de planta */
function seguirPlanta(e){const L=localEn(e.x,e.y);if(!L||!L.pl){e.pl=0;return}if(e.plL!=L.id){e.plL=L.id;e.pl=0}const [u,v]=enLocal(L,e.x,e.y),q=enEscalera(L,u,v,e.pl);if(q)e.pl=q[0].k+(q[1]>.5?1:0)}
/* A qué planta corresponde una altura del mundo */
function plantaA_(L,y){let k_=0;for(let i=1;i<L.pl.length;i++)if(y>L.y+L.pl[i].y-1)k_=i;return k_}
const altoTecho=L=>L.pl?L.pl[L.pl.length-1].y+L.pl[L.pl.length-1].alto:L.techo;
const mismaPlanta=(a,b)=>Math.abs(pisoEn(a.x,a.y,a)-pisoEn(b.x,b.y,b))<8;
/* Hacia dónde caminar para llegar a otra planta del mismo local */
function porEscalera(e,X,Z,o){const L=localEn(e.x,e.y);if(!L||!L.pl||L!==localEn(X,Z))return null;const a=plantaDe(L,e),b=plantaDe(L,o);if(a==b)return null;const s=L.esc.find(s=>s.k==(b>a?a:a-1));if(!s)return null;const [u,v]=enLocal(L,e.x,e.y),en=(q,c_)=>s.eje=='x'?deLocal(L,q,c_):deLocal(L,c_,q),m=(s.c0+s.c1)/2,d=Math.sign(s.a1-s.a0),sube=b>a,ini=sube?s.a0-d*2.6:s.a1+d*2.6,fin=sube?s.a1+d*2.6:s.a0-d*2.6,cu=s.eje=='x'?u:v,cv=s.eje=='x'?v:u;
 if(enEscalera(L,u,v,a)||Math.abs(cv-m)<1.6&&Math.abs(cu-ini)<3.4)return en(fin,m);return en(ini,m)}
/* --- Trazado --- ys: altura de cada piso alto en el molde. lado: de qué costado queda la caja de escaleras (+1 derecha).
   Las que salen de plantas pares van recostadas al muro del fondo y las impares al costado; se turnan para no pisarse. */
function trazarEscaleras(L,ys,lado,sala=L.sala,zi=-1.6){const [a,b,f]=sala,A=L.piso,xc=lado>0?b:a,varias=ys.length>1,x1=xc-lado*(varias?ANCHO_ESC+4.6:5.2);L.esc=[];L.ladoE=lado;const alCostado=!varias&&Math.abs(x1-(lado>0?a:b))-5.4<(ys[0]-A)*.95&&zi-4.9-f-1>(ys[0]-A)*.95;L.escLado=alCostado;
 ys.forEach((y,k)=>{const y0=k?ys[k-1]:A,sube=y-y0;if(alCostado){const z0=f+6.6,z1=Math.min(z0+sube*1.18,zi-4.9);L.esc.push({k,eje:'z',a0:z1,a1:z0,c0:Math.min(xc,xc-lado*ANCHO_ESC),c1:Math.max(xc,xc-lado*ANCHO_ESC),y0:y0-A,y1:y-A})}else if(k%2==0){const run=Math.min(sube*1.18,Math.abs(x1-(lado>0?a:b))-5.4);L.esc.push({k,eje:'x',a0:x1-lado*run,a1:x1,c0:f,c1:f+ANCHO_ESC,y0:y0-A,y1:y-A})}
  else{const z0=f+ANCHO_ESC+.3,z1=Math.min(z0+sube*1.18,zi-4.9);L.esc.push({k,eje:'z',a0:z0,a1:z1,c0:Math.min(xc,xc-lado*ANCHO_ESC),c1:Math.max(xc,xc-lado*ANCHO_ESC),y0:y0-A,y1:y-A})}});
 const ll=varias||alCostado;L.util=[a+(ll&&lado<0?ANCHO_ESC+.8:0),b-(ll&&lado>0?ANCHO_ESC+.8:0),f+(alCostado?0:ANCHO_ESC+.8),zi];L.pl=[{y:0,alto:L.techo-A}];L.libres=[zonaEsc(L.esc[0],false,lado)];return L}
/* Lo que hay que dejar libre para llegar al extremo de una escalera */
function zonaEsc(s,arriba,lado){const d=Math.sign(s.a1-s.a0),e=arriba?s.a1:s.a0,q=arriba?e+d*6.4:e-d*6.4,l=[Math.min(e,q),Math.max(e,q)];return s.eje=='x'?[...l,s.c0,s.c1+8]:[lado>0?s.c0-8:s.c0,lado>0?s.c1:s.c1+8,...l]}
const huellaEsc=s=>s.eje=='x'?[Math.min(s.a0,s.a1),Math.max(s.a0,s.a1),s.c0,s.c1]:[s.c0,s.c1,Math.min(s.a0,s.a1),Math.max(s.a0,s.a1)];
/* Muretes invisibles que impiden meterse a la escalera por un lado: barandas abajo y arriba, y el extremo que no corresponde a cada planta */
function barandasEsc(s,arriba){const [x0,x1,z0,z1]=huellaEsc(s),g=.5,r=[];if(s.eje=='x'){r.push([(x0+x1)/2,z1+g/2,x1-x0,g]);const x=arriba?s.a0:s.a1;r.push([x,(z0+z1)/2,g,z1-z0])}else{for(const x of[x0-g/2,x1+g/2])r.push([x,(z0+z1)/2,g,z1-z0]);const z=arriba?s.a0:s.a1;r.push([(x0+x1)/2,z,x1-x0,g])}return r}
/* Losa con un hueco rectangular */
function losaHueca(m,c,x0,x1,z0,z1,y0,y1,q,o={}){const b=(a,b_,c_,d)=>{if(b_-a>.05&&d-c_>.05)m.bloque(c,b_-a,y1-y0,d-c_,(a+b_)/2,(y0+y1)/2,(c_+d)/2,o)};if(!q)return b(x0,x1,z0,z1);const [u0,u1,v0,v1]=q;b(x0,u0,z0,z1);b(u1,x1,z0,z1);b(u0,u1,z0,v0);b(u0,u1,v1,z1)}
function pintarEscalera(m,s,A,col='#8f8a80',hierro='#2a2c30'){const n=Math.max(8,Math.round((s.y1-s.y0)/1.25)),l=(s.a1-s.a0)/n,cc=(s.c0+s.c1)/2,w=s.c1-s.c0;for(let i=0;i<n;i++){const h=(s.y1-s.y0)*(i+1)/n-.12,base=Math.max(0,h-3.4),q=s.a0+l*(i+.5),X=s.eje=='x'?q:cc,Z=s.eje=='x'?cc:q,W_=s.eje=='x'?Math.abs(l)+.05:w,D=s.eje=='x'?w:Math.abs(l)+.05;m.caja(col,W_,h-base,D,X,A+s.y0+(h+base)/2,Z,{b:.06}).bloque(oscurecer(col,.72),s.eje=='x'?.25:W_,.16,s.eje=='x'?D:.25,s.eje=='x'?q-l*.45:X,A+s.y0+h+.05,s.eje=='x'?Z:q-l*.45)}
 const lado=s.eje=='x'?[s.c1]:[s.c0,s.c1],P=(f,c_,h)=>s.eje=='x'?[s.a0+(s.a1-s.a0)*f,A+s.y0+(s.y1-s.y0)*f+h,c_]:[c_,A+s.y0+(s.y1-s.y0)*f+h,s.a0+(s.a1-s.a0)*f];for(const c_ of lado){m.barra('#6b4426',.28,P(0,c_,5),P(1,c_,5),{s:6});for(let i=0;i<=8;i++)m.barra(hierro,.13,P(i/8,c_,0),P(i/8,c_,5),{s:4})}}
/* Baranda alrededor del hueco, en el piso de arriba */
function barandaHueco(m,s,Y,hierro='#2a2c30'){for(const [x,z,w,d] of barandasEsc(s,true)){const ax=w>d,l=ax?w:d,n=Math.max(2,Math.round(l/2));m.barra('#6b4426',.28,ax?[x-l/2,Y+5,z]:[x,Y+5,z-l/2],ax?[x+l/2,Y+5,z]:[x,Y+5,z+l/2],{s:6});for(let i=0;i<=n;i++){const q=-l/2+l*i/n;m.barra(hierro,.13,[x+(ax?q:0),Y,z+(ax?0:q)],[x+(ax?q:0),Y+5,z+(ax?0:q)],{s:4})}}}
/* Planta alta k (desde 1): losa con el hueco de su escalera, escalera, barandas, muebles y muros. cielo: altura de su cielo raso en el molde */
function plantaAlta(m,L,k,{Y,cielo,cieloAbajo,dentro='#d8cfbc',suelo='#8a6f58',uso='vivienda',n=0,sala=L.sala,zi=-1.6,muros=[],amueblar=true,mu=m}){const [a,b,f]=sala,A=L.piso,s=L.esc[k-1],q=huellaEsc(s);losaHueca(m,suelo,a,b,f,zi,Y-.5,Y,q);losaHueca(m,'#cfc6b4',a,b,f,zi,cieloAbajo-.3,Y-.5,q);
 pintarEscalera(m,s,A);barandaHueco(m,s,Y);const z_=oscurecer(dentro,.62);m.bloque(z_,.3,1.4,zi-f,a+.2,Y+.7,(zi+f)/2).bloque(z_,.3,1.4,zi-f,b-.2,Y+.7,(zi+f)/2);
 const W2=L.w/2,D=L.d,P={y:Y-A,alto:cielo-Y,muebles:[],muros:[[(-W2+a)/2,-D/2,a+W2,D],[(b+W2)/2,-D/2,W2-b,D],[(a+b)/2,(f-D)/2,b-a,f+D],[(a+b)/2,zi/2,b-a,-zi],...barandasEsc(s,true),...(L.esc[k]?barandasEsc(L.esc[k],false):[]),...muros]};
 if(amueblar){const U=L.util,T={...L,huecoP:q,salaC:[a,b,f,zi],huecoArriba:L.esc[k]?huellaEsc(L.esc[k]):null,escZ:L.esc[k]?huellaEsc(L.esc[k]):null,libres:[zonaEsc(s,true,L.ladoE),...(L.esc[k]?[zonaEsc(L.esc[k],false,L.ladoE)]:[])],piso:Y,techo:cielo,muros:[],muebles:[],pl:null,esc:null,util:U,sala:[U[0],U[1],U[2],zi],puertas:[{x:(a+b)/2,z:-1,w:2}]};amoblar(mu,T,uso,n);P.muebles=T.muebles;P.muros.push(...T.muros);P.registro=T.registro;P.obj=T.obj}
 L.pl[k]=P;return P}
/* Barandas del primer piso: se suman a los muros de siempre */
const cerrarEscalera=L=>{if(L.esc&&L.esc[0])L.muros.push(...barandasEsc(L.esc[0],false))};
/* Fachada alta con ventanas de verdad: vs = [[x, base, ancho, alto]]. m: por fuera; mu: forro por dentro */
function muroVentanas(m,mu,x0,x1,y0,y1,vs,col,dentro,{g=1.6,z=0,op={w:.4}}={}){const pon=(a,b,c_,d)=>{if(b-a<.05||d-c_<.05)return;m.bloque(col,b-a,d-c_,g-.2,(a+b)/2,(c_+d)/2,z-(g-.2)/2,op);mu.bloque(dentro,b-a,d-c_,.2,(a+b)/2,(c_+d)/2,z-g+.1)};let x=x0;for(const [c_,b,w,h] of[...vs].sort((p_,q)=>p_[0]-q[0])){const l=Math.max(x,c_-w/2),r=Math.min(x1,c_+w/2);pon(x,l,y0,y1);pon(l,r,y0,b);pon(l,r,b+h,y1);x=Math.max(x,r)}pon(x,x1,y0,y1)}
/* Escala de un plano (casas instanciadas) */
const escalarPl=(L,a,f)=>({esc:L.esc.map(s=>s.eje=='x'?{...s,a0:s.a0*a,a1:s.a1*a,c0:s.c0*f,c1:s.c1*f}:{...s,a0:s.a0*f,a1:s.a1*f,c0:s.c0*a,c1:s.c1*a}),pl:L.pl.map(q=>q.muros?{...q,muros:cajasG(q.muros,a,f),muebles:cajasG(q.muebles,a,f),registro:q.registro&&[q.registro[0]*a,q.registro[1]*f]}:q)});
/* Vidrio de cerca (se ve al otro lado) y panel oscuro de lejos, cuando la sala no se dibuja */
const matVidrio=new THREE.MeshStandardMaterial({color:'#8fb0b8',transparent:true,opacity:.2,roughness:.06,metalness:.1,depthWrite:false,side:THREE.DoubleSide});
