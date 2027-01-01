/* Destinos fuera del centro: el Salto de los Micos, el club Payandé, el Club Social y las discotecas. Aquí va lo que el mundo necesita saber
   antes de levantarse: terrenos planos, piscinas, pozas, plataformas, calles de acceso y lotes reservados. Lo que se ve está en salto.js,
   clubes.js y discotecas.js. 5 unidades = 1 m. */
const suave_=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)};
/* --- Salto de los Micos: siete caídas seguidas en la quebrada Cune. s crece aguas arriba; d es el lado: positivo, la margen del sendero. --- */
const RIO_S=(()=>{const q=MAPA.agua[0][1].slice().reverse(),l=[];let s=0;for(let i=1;i<q.length;i++){const a=q[i-1],b=q[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(s+L>10050&&s<12700)l.push([a[0],a[1],(b[0]-a[0])/L,(b[1]-a[1])/L,L,s]);s+=L}return l})();
/* dónde cae cada salto y a qué altura queda el agua quieta de cada tramo */
const SALTOS=[10720,10920,11120,11320,11740,11930,12120],NIVEL_S=[309,330,356,386,412,434,458,486],S_INI=10400,S_FIN=12320,CAJA_S=[-2420,-1040,-1000,420];
const enCanon=(x,z)=>x>CAJA_S[0]&&x<CAJA_S[1]&&z>CAJA_S[2]&&z<CAJA_S[3];
function cauceSalto(x,z){let m=1e18,s=0,d=0;for(const [ax,az,ux,uz,L,s0] of RIO_S){const px=x-ax,pz=z-az,f=Math.max(0,Math.min(L,px*ux+pz*uz)),ex=px-ux*f,ez=pz-uz*f,e=ex*ex+ez*ez;if(e<m){m=e;s=s0+f;d=Math.sign(-uz*px+ux*pz)*Math.sqrt(e)}}return[s,d]}
const puntoSalto=(s,d=0)=>{let q=RIO_S[0];for(const r of RIO_S)if(s>=r[5])q=r;const f=s-q[5];return[q[0]+q[2]*f-q[3]*d,q[1]+q[3]*f+q[2]*d]},rumboSalto=s=>{let q=RIO_S[0];for(const r of RIO_S)if(s>=r[5])q=r;return Math.atan2(q[2],q[3])};
const tramoSalto=s=>{let i=0;while(i<7&&s>=SALTOS[i])i++;return i};
/* el sendero sube con calma entre un salto y el siguiente */
function alturaSendero(s){const i=tramoSalto(s);if(i==7)return NIVEL_S[7];/* antes del quinto la quebrada dobla en codo: el sendero llega ya subido al atajo */const a=i?SALTOS[i-1]:S_INI+80,b=i==4?11552:SALTOS[i]-34,c=i==4?11466:Math.max(a+36,b-150);return NIVEL_S[i]+(NIVEL_S[i+1]-NIVEL_S[i])*suave_(c,b,s)}
let naturalT=null;
/* Altura tallada del cañón, o null fuera de él. nat: lo que mide el relieve ahí */
function alturaSalto(x,z,nat){const [s,d]=cauceSalto(x,z),a=Math.abs(d);if(a>170||s<=S_INI||s>=S_FIN)return null;const i=tramoSalto(s);let bed=NIVEL_S[i];/* el filo mide menos de un metro */if(i<7){const f=SALTOS[i]-s;if(f<5)bed+=(NIVEL_S[i+1]-NIVEL_S[i])*(1-f/5)}
 let h=d>=0?bed+(alturaSendero(s)-bed)*suave_(40,60,d):bed;const lado=d>=0?suave_(112,168,a):suave_(44,118,a),ext=suave_(S_INI,S_INI+110,s)*(1-suave_(S_FIN-120,S_FIN,s));h+=(nat-h)*lado;return nat+(h-nat)*ext}
/* --- Terrenos planos de los clubes y las discotecas: {x, z, w, d, y, t: transición} --- */
const EXPLANADAS=[{x:6080,z:-4640,w:240,d:360,y:-46,t:46},{x:6060,z:-4330,w:220,d:200,y:-50,t:46},{x:6285,z:-4640,w:130,d:300,y:-58,t:19},{x:210,z:1050,w:440,d:320,y:79,t:60},{x:3210,z:3040,w:150,d:130,y:-39,t:30},{x:2590,z:-1270,w:320,d:280,y:362,t:70}];
/* campo de golf: salida, quiebre y green de cada hoyo; lagos con el agua a nivel */
const HOYOS_GOLF=[{par:4,t:[6770,-4520],g:[7700,-4560]},{par:3,t:[7840,-4600],g:[8040,-5020]},{par:4,t:[8040,-5140],g:[7200,-5230]},{par:3,t:[7060,-5260],g:[6780,-4900]},{par:5,t:[6800,-4790],q:[7300,-4860],g:[7860,-4760]},{par:4,t:[7740,-4900],g:[6960,-5040]}];
const LAGOS_GOLF=[{x:7430,z:-4452,radio:50},{x:7950,z:-4800,radio:44},{x:7560,z:-5112,radio:52}];
function tallarTerreno(){naturalT=alturasTerreno.slice();const vert=(x0,x1,z0,z1,f)=>{for(let j=Math.max(0,Math.floor((z0-MZ0)/PASO_T));j<=Math.min(TNZ-1,Math.ceil((z1-MZ0)/PASO_T));j++)for(let i=Math.max(0,Math.floor((x0-MX0)/PASO_T));i<=Math.min(TNX-1,Math.ceil((x1-MX0)/PASO_T));i++){const k_=j*TNX+i;alturasTerreno[k_]=f(MX0+i*PASO_T,MZ0+j*PASO_T,alturasTerreno[k_])}};
 for(const E of EXPLANADAS)vert(E.x-E.w/2-E.t,E.x+E.w/2+E.t,E.z-E.d/2-E.t,E.z+E.d/2+E.t,(x,z,h)=>{const d=Math.hypot(Math.max(0,Math.abs(x-E.x)-E.w/2),Math.max(0,Math.abs(z-E.z)-E.d/2));return E.y+(h-E.y)*suave_(0,E.t,d)});
 const redondo=(x,z,R_,t,f)=>{const y=muestraT(naturalT,x,z);vert(x-R_-t,x+R_+t,z-R_-t,z+R_+t,(a,b,h)=>h+(y+(h-y)*f-h)*(1-suave_(R_,R_+t,Math.hypot(a-x,b-z))))};for(const {t,g} of HOYOS_GOLF){redondo(...t,16,34,0);redondo(...g,44,60,.3)}for(const q of LAGOS_GOLF)redondo(q.x,q.z,q.radio+30,50,0);
 vert(CAJA_S[0],CAJA_S[1],CAJA_S[2],CAJA_S[3],(x,z,h)=>{const q=alturaSalto(x,z,h);return q===null?h:q});nivelarSC(vert)}
/* --- Agua fuera de los ríos: piscinas rectangulares o redondas, con el agua casi al ras --- */
const AGUA_PISCINA=-1.3,PISCINAS=[{x:6172,z:-4725,w:46,d:120,p:10.5,id:'paya1'},{x:6285,z:-4565,w:74,d:90,p:10.5,id:'paya2'},{x:6010,z:-4700,radio:26,p:9.5,id:'paya3'},{x:150,z:1110,w:150,d:52,p:11,id:'social1'},{x:318,z:1112,radio:22,p:9.5,id:'social2'},{x:2640,z:-1215,w:120,d:52,p:10.5,id:'vip'}];
/* pozas al pie de cada salto: se clava uno desde arriba y no toca fondo */
const POZAS=SALTOS.map((s,i)=>{const [x,z]=puntoSalto(s-29,8);return{x,z,radio:38,p:24,i}});
/* quien se tira con carrera cae más lejos: el agua sigue honda un buen trecho */
SALTOS.forEach((s,i)=>{const [x,z]=puntoSalto(s-70,7);POZAS.push({x,z,radio:36,p:17,i})});
/* Salientes de roca y tarimas: piso propio por encima del relieve */
const PLATAFORMAS=SALTOS.map((s,i)=>{const [x,z]=puntoSalto(s-3,24);return{x,z,r:rumboSalto(s),w:16,d:30,y:NIVEL_S[i+1]+.5,i}});
for(const q of LAGOS_GOLF)PISCINAS.push({...q,p:9.5,id:'lago'});
/* la escalera entre las dos terrazas del club */for(let i=0;i<4;i++)PLATAFORMAS.push({x:6203.5+i*5,z:-4645,r:0,w:5,d:20,y:-46-i*3});
const rejaD=new Map(),meterD=(q,R_)=>{const v=new Set();for(let a=-R_;a<=R_+99;a+=50)for(let b=-R_;b<=R_+99;b+=50)v.add(Math.floor((q.x+Math.min(a,R_))/100)*4096+Math.floor((q.z+Math.min(b,R_))/100));for(const k_ of v)rejaD.has(k_)?rejaD.get(k_).push(q):rejaD.set(k_,[q])};
for(const q of PISCINAS){q.agua=true;q.r=q.r||0;meterD(q,q.radio?q.radio+20:Math.hypot(q.w,q.d)/2+20)}for(const q of POZAS){q.poza=true;meterD(q,q.radio+20)}for(const q of PLATAFORMAS){q.piso=true;meterD(q,Math.hypot(q.w,q.d)/2+4)}
const dentroD=(q,x,z)=>{const a=x-q.x,b=z-q.z;if(q.radio)return a*a+b*b<q.radio*q.radio;const c=Math.cos(q.r),s=Math.sin(q.r);return Math.abs(a*c-b*s)<q.w/2&&Math.abs(a*s+b*c)<q.d/2},cercaD=(x,z)=>rejaD.get(Math.floor(x/100)*4096+Math.floor(z/100));
function piscinaEn(x,z){const l=cercaD(x,z);if(l)for(const q of l)if(q.agua&&dentroD(q,x,z))return q;return null}
function plataformaEn(x,z){const l=cercaD(x,z);if(l)for(const q of l)if(q.piso&&dentroD(q,x,z))return q;return null}
/* Cuánto baja el fondo por una piscina o una poza */
function hoyoEn(x,z){const l=cercaD(x,z);if(!l)return 0;let h=0;for(const q of l){if(q.agua&&dentroD(q,x,z))h=Math.max(h,q.p);else if(q.poza){const d=Math.hypot(x-q.x,z-q.z);if(d<q.radio)h=Math.max(h,q.p*(1-suave_(q.radio*.66,q.radio,d)))}}return h}
/* Altura de la superficie del agua respecto al terreno */
const nivelAgua=(x,z)=>piscinaEn(x,z)?AGUA_PISCINA:ALTURA_AGUA;
/* --- Calles de acceso: salen del punto más cercano de la vía que ya existe --- */
function accesoA(ancho,nombre,clase,...pts){let m=null,d=1e9;const [x,z]=pts[0];for(const [a,q] of MAPA.calles)if(a>=24)for(const v of q){const e=Math.hypot(v[0]-x,v[1]-z);if(e<d){d=e;m=v}}MAPA.calles.push([ancho,[m,...pts],nombre,clase])}
accesoA(18,'Entrada al Salto de los Micos','trocha',[-985,590],[-1030,470],[-1092,372]);
accesoA(22,'Entrada al Club Payandé','calle',[6560,-4640],[6440,-4642],[6352,-4642]);
accesoA(22,'Entrada al Club Social','calle',[640,1040],[520,1050],[446,1050]);
accesoA(22,'Entrada a la Piscina VIP','calle',[2860,-1300],[2762,-1290]);
/* --- Lotes reservados: ahí no se siembran casas, árboles ni pasto alto --- */
function reservarDestinos(){const pon=(x,z)=>{if(dentro(x,z)&&!grid[idx(x,z)])grid[idx(x,z)]=3};for(const E of EXPLANADAS)for(let x=E.x-E.w/2-26;x<=E.x+E.w/2+26;x+=10)for(let z=E.z-E.d/2-26;z<=E.z+E.d/2+26;z+=10)pon(x,z);
 for(let x=CAJA_S[0];x<CAJA_S[1];x+=10)for(let z=CAJA_S[2];z<CAJA_S[3];z+=10){const [s,d]=cauceSalto(x,z);if(d<118&&d>-58&&s>S_INI-90&&s<S_FIN+40)pon(x,z)}
 for(const L of LAGOS_GOLF)for(let x=-L.radio-45;x<=L.radio+45;x+=10)for(let z=-L.radio-45;z<=L.radio+45;z+=10)pon(L.x+x,L.z+z);
 for(const {t,g,q} of HOYOS_GOLF){const l=[t,...(q?[q]:[]),g];for(let i=1;i<l.length;i++){const [a,b]=[l[i-1],l[i]],L=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let f=-40;f<=L+50;f+=10)for(let o=-85;o<=85;o+=10)pon(a[0]+(b[0]-a[0])*f/L-(b[1]-a[1])/L*o,a[1]+(b[1]-a[1])*f/L+(b[0]-a[0])/L*o)}}}
/* ¿Hay un corte que no se sube caminando? Solo se mira cerca de lo que tiene desniveles a pico. */
function corteA(o,x,z,alto=0){if(!enCanon(x,z)&&!cercaD(x,z))return false;const a=pisoEn(o.x,o.y,o)+alto,b=pisoEn(x,z,o);if(b-a>4.2)return true;if(alto>1.5||!enCanon(x,z))return false;const l=Math.hypot(x-o.x,z-o.y)||1;return plataformaEn(x,z)||plataformaEn(o.x,o.y)?false:pendienteEn(x,z,(x-o.x)/l,(z-o.y)/l)>1.05}
