/* Infectados: percepción (vista con cono y muros de por medio, oído), memoria y conducta.
   Estados: vaga (en manada), come, investiga un ruido, persigue, busca donde te perdió. */
const azarDe=(e,i)=>{const x=Math.sin((e.fase||0)*91.7+i*47.3)*43758.5;return x-Math.floor(x)};
const tendido=e=>e.repta||e.caido>25||e.sin[0]&&e.sin[2];
const lineaLibre=(x,y,X,Y)=>{const l=Math.hypot(X-x,Y-y),n=l/6|0;for(let i=1;i<n;i++)if(choca(x+(X-x)*i/n,y+(Y-y)*i/n,true,true))return false;return true};
function ruidoCerca(r,x=p.x,z_=p.y){for(const e of z){const d=Math.hypot(e.x-x,e.y-z_);if(d>r)continue;if(d<r*.45&&Math.hypot(x-p.x,z_-p.y)<30)alertar(e,x,z_);else if(!e.alerta){e.est='investiga';e.tx=x+azarE(-22,22);e.ty=z_+azarE(-22,22);e.memo=700}}}
function alertar(e,x,y){if(!e.alerta){e.alerta=true;const T_=TIPOS_Z[e.tipo];e.susto=T_.rapido?6:14+Math.random()*18|0;if(e.est=='come'){e.levanta=44;e.susto=44}if(Math.random()<.6)sonar('grunido',e.x,e.y);
  /* el gemido contagia a los de al lado */for(const o of z)if(o!==e&&!o.alerta&&Math.hypot(o.x-e.x,o.y-e.y)<60&&o.est!='come'){o.est='investiga';o.tx=x;o.ty=y;o.memo=600}}
 e.est='persigue';e.memo=480;e.tx=x;e.ty=y}
/* Golpes fuertes tumban; una pierna destrozada puede dejarlos arrastrándose. */
function derribar(e,emp,r){if(e.sin[0]&&e.sin[2])e.repta=true;else if((e.sin[0]||e.sin[2])&&e.repta===undefined)e.repta=Math.random()<.6;if(e.repta||e.caido>0||e.tipo=='terminal'&&emp<2.4||TIPOS_Z[e.tipo].recio)return;
 if(emp>=1.9||r.parte=='pierna'&&Math.random()<.4){const a=Math.atan2(e.kx||.01,e.ky||.01)-(e.r||0);e.caido=e.caidoT=120+Math.random()*50|0;e.caeA=Math.cos(a)>0?1:-1;if(p.agarre&&p.agarre.e===e)p.agarre=null}}
function percibir(e,T_,dx,dy,q){if(plano||p.fuera)return false;const sg=sigilo(),cerca=q<(T_.quieto?40:26)*sg&&salto<16,vel=Math.hypot(p.vx,p.vy);if(cerca||(!p.moto&&vel>.3&&q<46*sg&&salto<16))return true;
 const lim=(T_.quieto?70:luzNoche>.5?linterna||p.moto?230:150:250)*(e.alerta?1.35:1)*(p.moto?1:sg);if(q>lim)return false;let a=Math.atan2(dx,dy)-(e.r||0);a=Math.abs(((a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI);return a<(e.alerta?1.9:1.05)&&lineaLibre(e.x,e.y,p.x,p.y)}
/* A dónde va cuando nadie lo molesta: tras un cuerpo, con la manada o a la deriva */
function deambular(e){const c_=cadaveres.find(q=>q.civil&&q.x!==undefined&&Math.hypot(q.x-e.x,q.z-e.y)<150);if(c_&&Math.random()<.5){e.tx=c_.x+azarE(-4,4);e.ty=c_.z+azarE(-4,4);e.presa=c_;return}e.presa=null;
 if(Math.random()<.45){const o=z.find(o=>o!==e&&!o.alerta&&o.tx!==undefined&&Math.hypot(o.x-e.x,o.y-e.y)<95);if(o){e.tx=o.tx+azarE(-14,14);e.ty=o.ty+azarE(-14,14);return}}
 const a=(e.r||0)+azarE(-1.3,1.3),d=azarE(40,130);e.tx=e.x+Math.sin(a)*d;e.ty=e.y+Math.cos(a)*d}
function avanzarInfectados(){if(enRedCliente())return moverReplicas();if(p.sinAgarre>0)p.sinAgarre--;avanzarAgarre();if(t%30==0)avanzarVictimas();
 for(const e of z){const T_=TIPOS_Z[e.tipo],dx=p.x-e.x,dy=p.y-e.y,q=Math.hypot(dx,dy)||1;if(e.r===undefined)e.r=e.fase*2;
  if(e.kx||e.ky){mover(e,e.kx,e.ky);e.kx*=.82;e.ky*=.82;if(Math.abs(e.kx)+Math.abs(e.ky)<.02)e.kx=e.ky=0}
  if(e.golpe>0)e.golpe--;if(e.arde>0){e.arde--;if(t%4==0)llama(e.x+azarE(-1,1),pisoEn(e.x,e.y,e)+azarE(3,8),e.y+azarE(-1,1),.9);if(t%20==0){e.h-=.5;e.golpe=4;e.dx=e.dz=0}}if(e.susto>0)e.susto--;if(e.levanta>0)e.levanta--;if(e.muerde>0)e.muerde--;if(e.ataca>0)e.ataca-=.5;if(e.grito>0)e.grito--;e.mv=(e.mv||0)*.9;
  if(e.caido>0){e.caido--;continue}if(p.agarre&&p.agarre.e===e)continue;
  {const B=blancoZ(e);if(T_.especial&&avanzarEspecial(e,T_,B||yo))continue;if(B){if(perseguirComb(e,B,T_))continue}else if(p.fuera)e.alerta=false}
  if(q>620&&!e.alerta&&(t+(e.fase*50|0))%4)continue;
  if(e.alerta&&e.est!='persigue')alertar(e,p.x,p.y);
  if((t+(e.fase*97|0))%12==0){if(percibir(e,T_,dx,dy,q)){alertar(e,p.x,p.y);e.visto=26}}if(e.visto>0)e.visto--;
  /* abalanzarse: corre a ciegas en línea recta; si falla, se va de bruces */
  if(e.salta>0){e.salta--;mover(e,Math.sin(e.r)*.95,Math.cos(e.r)*.95);e.mv=1;e.anda=(e.anda||0)+.9;if(q<6.5&&mismaPlanta(e,p)&&!p.agarre&&!esquivando()&&!p.trepa&&!p.salva&&!p.moto&&salto<2&&!(p.tumbado>0)){agarrar(e);continue}if(e.salta==0&&Math.random()<.55){e.caido=e.caidoT=95;e.caeA=1;polvareda(e.x,e.y,4,.6)}continue}
  let s=0,ux=0,uy=0;const cojo=(e.sin[0]?1:0)+(e.sin[2]?1:0),freno=[1,.55,.28][cojo]*(e.repta?.5:1),F=(e.anda||0)*(T_.rapido?.42:.62)+e.fase,tiron=T_.rapido?1:.45+.87*Math.abs(Math.sin(F));
  if(e.est=='persigue'){if(--e.memo<0||q>700){e.est='busca';e.alerta=false;e.espera2=0;e.memo=420}
   const tx=e.visto>0||q<30?p.x:e.tx,ty=e.visto>0||q<30?p.y:e.ty,X=tx-e.x,Y=ty-e.y,d=Math.hypot(X,Y)||1;if(e.visto>0){e.tx=p.x;e.ty=p.y}else if(d<9&&q>30){e.est='busca';e.alerta=false;e.espera2=60;e.memo=420}
   ux=X/d;uy=Y/d;{const w=porPuerta(e.x,e.y,tx,ty,e,p);if(w){const a=w[0]-e.x,b=w[1]-e.y,l=Math.hypot(a,b)||1;ux=a/l;uy=b/l}}const junto=p.moto&&p.moto.mo.carro?distVeh(p.moto,e.x,e.y)<=2.6:q<=7.5;if(!junto)s=e.v*.3*freno*tiron*(enAgua(e.x,e.y)?.45:1);
   if(T_.rapido){/* corren a lo loco y se cansan */e.aire=(e.aire===undefined?420:e.aire)-1;if(e.aire<0){s*=.42;if(e.aire<-150)e.aire=420}}
   if(q<16&&q>8&&e.visto>0&&!cojo&&!e.repta&&!p.agarre&&!(p.sinAgarre>0)&&salto<4&&!p.moto&&!p.nada&&!(e.golpe>0)&&!(e.sin[1]&&e.sin[3])&&e.tipo!='terminal'&&e.v>.3&&Math.random()<.012){e.salta=15;e.r=Math.atan2(dx,dy);sonar('grunido',e.x,e.y)}}
  else if(T_.quieto){/* el acechador espera inmóvil */}
  else if(e.est=='come'){if(!(e.levanta>0)&&t%50==0){sonar('carne',e.x,e.y);if(q<200)chispas(e.x+Math.sin(e.r)*3,pisoEn(e.x,e.y,e)+2,e.y+Math.cos(e.r)*3,0,0,3)}if(--e.memo<0){e.est='vaga';e.presa=null;e.levanta=44;e.espera2=60}}
  else{if(e.est=='investiga'||e.est=='busca'){if(--e.memo<0)e.est='vaga'}
   if(e.espera2>0)e.espera2--;else{if(e.tx===undefined)deambular(e);const X=e.tx-e.x,Y=e.ty-e.y,d=Math.hypot(X,Y)||1;if(d<6){if(e.presa&&cadaveres.includes(e.presa)){e.est='come';e.memo=900+Math.random()*900|0;e.r=Math.atan2(e.presa.x-e.x,e.presa.z-e.y);e.presa=null}else{if(e.est=='investiga')e.est='busca';e.espera2=60+Math.random()*260|0;if(e.est=='busca'){const a=Math.random()*6.3;e.tx=e.x+Math.sin(a)*34;e.ty=e.y+Math.cos(a)*34;e.espera2=40+Math.random()*70|0}else deambular(e)}}
    else{ux=X/d;uy=Y/d;s=Math.min(e.v,1.5)*(e.est=='investiga'?.2:.12)*freno*tiron}}
   if(e.espera2>0&&Math.random()<.008)e.r+=azarE(-.8,.8)}
  if(e.golpe>0||e.susto>0||e.levanta>0)s=0;
  if(ux||uy){if(q<700)for(const o of z){if(o===e)continue;const a=e.x-o.x,b=e.y-o.y;if(Math.abs(a)<5&&Math.abs(b)<5){const d=Math.hypot(a,b)||.1;if(d<5){ux+=a/d*(5-d)*.3;uy+=b/d*(5-d)*.3}}}
   if(e.borde>0){e.borde--;const x=ux;ux=ux*.2-uy*e.lado;uy=uy*.2+x*e.lado}
   if(s){const ok=mover(e,ux*s,uy*s);if(!ok&&!(e.borde>0)&&Math.random()<.1){e.borde=50;e.lado=Math.random()<.5?1:-1;if(e.est=='vaga'&&Math.random()<.5)deambular(e)}e.anda=(e.anda||0)+s;e.mv+=.1}
   const m=Math.atan2(ux,uy);e.r=lerpAng(e.r,m,e.est=='persigue'?.2:.06)}
  if(e.alerta&&T_.rapido&&q<120&&q>10&&t%5==0&&!cojo&&s>.6){const m=vivos.get(e);if(m)estela(m,'#7a1010',9,.13)}
  if(e.alerta&&T_.grita&&q<170&&--e.espera<0){e.espera=620;e.grito=50;sonar('grito',e.x,e.y);sacudir(.25*(1-q/200));ruidoCerca(420,e.x,e.y);for(let i=0;i<26;i++){const a=i/26*6.28;brasas.echar(e.x,pisoEn(e.x,e.y,e)+7,e.y,{vx:Math.cos(a)*1.1,vz:Math.sin(a)*1.1,color:'#7ab8ff',luz:1.4,tam:2,vida:34,roce:.98,alfa:.4})}aviso='Un Resonante grita tu nombre…';avisoT=110}
  if(Math.random()<(e.alerta?.0016:.0005))sonar('grunido',e.x,e.y);
  const alcanza=!plano&&(!e.pl&&!p.pl||mismaPlanta(e,p))&&(p.moto?Math.hypot(p.vx,p.vy)<.7:salto<4);if((p.moto&&p.moto.mo.carro?distVeh(p.moto,e.x,e.y)<4:q<9)&&alcanza&&!(e.golpe>0)&&!(e.susto>0)){if(!(e.muerde>0)){e.ataca=11;e.muerde=34;const da=(e.sin[1]&&e.sin[3])?2.5:(e.sin[1]||e.sin[3])?5:e.tipo=='terminal'?14:8;if(p.moto&&p.moto.mo.carro){p.moto.salud-=da*.35;sonar('metal',e.x,e.y);lastimar(p.moto.id=='willys'?da*.6:da*.18)}else golpeDesde(e),lastimar(T_.pega||da)}}}}
/* --- Agarre: hay que sacudírselo pulsando rápido --- */
function agarrar(e){p.agarre={e,n:0,f:0};e.salta=0;p.vx=p.vy=0;fuego=tiro=false;recargando=0;sonar('grunido');sacudir(.4);vibrar(.6)}
function forcejear(){const a=p.agarre;if(!a)return false;a.f++;sacudir(.14);vibrar(.3);if(a.f>=6)soltarse(false);return true}
function soltarse(mal){const e=p.agarre.e,a=Math.atan2(e.x-p.x,e.y-p.y);p.agarre=null;p.sinAgarre=700;e.kx=Math.sin(a)*1.5;e.ky=Math.cos(a)*1.5;e.caido=e.caidoT=130;e.caeA=-1;sonar('choque',e.x,e.y);if(mal)lastimar(10);else{aviso='¡Te lo quitaste de encima!';avisoT=70;pausaGolpe(3)}}
function avanzarAgarre(){const a=p.agarre;if(!a)return;const e=a.e;if(!z.includes(e)||e.h<=0||p.moto||modo!=0){p.agarre=null;return}a.n++;const r=e.r+Math.PI,X=p.x+Math.sin(r)*4.6,Y=p.y+Math.cos(r)*4.6;e.x+=(X-e.x)*.3;e.y+=(Y-e.y)*.3;e.r=Math.atan2(p.x-e.x,p.y-e.y);e.mv=0;p.vx=p.vy=0;th=lerpAng(th,e.r+Math.PI,.12);if(a.n%34==20){lastimar(4);sonar('carne');chispas(p.x,pisoEn(p.x,p.y,p)+8,p.y,0,0,6)}if(a.n>200)soltarse(true)}
/* --- Víctimas en la calle: cuerpos con infectados encima. Se arman cuando el jugador se acerca. --- */
const victimas=[];
function poblarVictimas(conZ){victimas.length=0;for(const [a,b] of[[120,178],[238,246],[52,300],[300,395],[-150,120]]){const [x,y]=mundoLocal(a,b);if(libre(x,y,3))victimas.push({x,y})}for(let i=0;i<7;i++){const q=cercaDe(110,900);if(q)victimas.push({...q})}
 if(conZ)victimas.forEach((q,i)=>{for(let j=0;j<1+i%3;j++){const a=j*2.2+i,x=q.x+Math.sin(a)*5.2,y=q.y+Math.cos(a)*5.2;if(libre(x,y,2.5))z.push({...crearInfectado({x,y},Math.random()<.8?'deambulante':'agresivo'),est:'come',memo:1e9,r:a+Math.PI})}})}
function morirCivil(q,vx=0,vz=0,dura){let m=vivos.get(q);vivos.delete(q);if(!m){m=crearCivil(q);m.position.set(q.x,pisoEn(q.x,q.y,q),q.y);m.rotation.y=q.r||0}return caerCuerpo(m,{vx,vz,vy:.05,civil:true,dura})}
function avanzarVictimas(){for(const q of victimas)if(!q.hecha&&Math.hypot(q.x-p.x,q.y-p.y)<300){q.hecha=true;const c_=morirCivil({x:q.x,y:q.y,r:Math.random()*6.3},azarE(-.2,.2),azarE(-.2,.2),1e9);c_.x=q.x;c_.z=q.y;mancha(q.x+azarE(-1,1),q.y+azarE(-1,1),17,'#5a0c0a');mancha(q.x+azarE(-4,4),q.y+azarE(-4,4),9,'#5a0c0a')}}
/* --- Pose --- Cada infectado tiene su propia cojera, hombro caído, cuello torcido y espasmos. */
const suaveZ=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
function posarZombi(e,m){const T_=TIPOS_Z[e.tipo],u=m.userData,x=u.ext,esc=u.escala,X=ix(e),Y=iy(e),f=(e.anda||0)*(T_.rapido?.42:.62)+e.fase,mv=Math.min(1,e.mv===undefined?0:e.mv),s=Math.sin(f),c_=Math.cos(f),suelo=pisoEn(X,Y,e),r0=azarDe(e,1),r1=azarDe(e,2),r2=azarDe(e,3),mala=r0<.5?0:2,buena=2-mala,corre=T_.rapido&&e.alerta,Bz=e.bl||p,dx=Bz.x-X,dy=Bz.y-Y,q=Math.hypot(dx,dy),T=t+e.fase*40;
 x.forEach((g,i)=>cortar(g,e.sin[i]));e.rv=lerpAng(e.rv===undefined?e.r||0:e.rv,e.r===undefined?e.fase:e.r,.16);m.rotation.set(0,e.rv,0);m.position.set(X,suelo,Y);
 const pi=x[mala],pb=x[buena],bi=x[1],bd=x[3],art=g=>g.userData.art.rotation,esp=Math.max(0,Math.sin(T*.027+r1*9)-.9)*10,tic=Math.sin(T*1.1)*esp,ap=q<85&&e.alerta;
 /* mirada: la cabeza busca al jugador, colgada hacia un lado */
 let g_=lerpAng(0,Math.atan2(dx,dy)-e.rv,1);g_=e.alerta&&Math.abs(g_)<2?Math.max(-.9,Math.min(.9,g_)):Math.sin(T*.013+r2*6)*.35;
 u.tronco.position.y=CADERA_Y+Math.abs(c_)*.9*mv-(mala?.4:.4);
 if(e.repta||e.sin[0]&&e.sin[2]){m.rotation.x=1.42;m.rotation.z=s*.1*mv;m.position.set(X-Math.sin(e.rv)*6,suelo+1.1,Y-Math.cos(e.rv)*6);u.tronco.rotation.set(-.22,0,s*.16);u.cabeza.rotation.set(-.85+tic*.2,g_*.6,(r2-.5)*.6);bi.rotation.set(-2.6+s*.55,0,.25);bd.rotation.set(-2.6-s*.55,0,-.25);art(bi).x=-.7-Math.max(0,s)*.8;art(bd).x=-.7-Math.max(0,-s)*.8;for(const g of[x[0],x[2]]){g.rotation.set(.05,0,g===x[0]?-.12:.16);art(g).x=.12+Math.max(0,tic)*.3}return}
 /* piernas: la buena da el paso y la mala se arrastra tiesa y abierta */
 const z_=corre?.92:.5;pb.rotation.set(s*z_*mv-.03,0,0);art(pb).x=.1+Math.max(0,-c_)*(corre?1.35:.75)*mv;
 if(corre){pi.rotation.set(-s*z_*mv,0,0);art(pi).x=.12+Math.max(0,c_)*1.35*mv}else{pi.rotation.set(-s*.3*mv+.1,r0*.4*(mala?-1:1),(mala?1:-1)*.13);art(pi).x=.05+Math.max(0,c_)*.16*mv}
 const lad=(mala?1:-1),hom=(r1-.5)*.34;
 u.tronco.rotation.set(T_.encorva*(corre?1.25:.8)+(corre?.12:0)+Math.max(0,s*lad)*.12*mv+Math.sin(T*.035)*.03-(e.golpe>0?e.golpe*.05:0)+Math.abs(tic)*.12,s*(corre?.3:.16)*mv+tic*.14+(e.golpe>0?(r2-.5)*e.golpe*.09:0),hom+s*lad*(corre?.05:.13)*mv);
 u.cabeza.rotation.set((e.alerta?-T_.encorva*.8-.05:.3-T_.encorva*.3)+(e.grito>0?-.65:0)+Math.sin(T*.05)*.05,g_+tic*.3,(r2-.5)*(e.alerta?.7:1)+Math.sin(T*.021)*.12);
 /* brazos */const cu=Math.sin(T*.11)*.12,cv=Math.cos(T*.093)*.12;
 if(e.ataca>0){const a=1-e.ataca/11,z1=Math.sin(Math.min(1,a*1.6)*Math.PI),b=(e.muerde||0)%2?1:-1;bi.rotation.set(-1.5-z1*.9*(b>0?1:.4)+a*.6,0,.15-b*.2);bd.rotation.set(-1.5-z1*.9*(b<0?1:.4)+a*.6,0,-.15-b*.2);art(bi).x=-.4-z1*.6;art(bd).x=-.4-z1*.6;u.tronco.rotation.x+=z1*.38;u.cabeza.rotation.x-=z1*.3}
 else if(corre){bi.rotation.set(-s*.8*mv-(ap?1.3:.45)+cu,0,-.2);bd.rotation.set(s*.8*mv-(ap?1.2:.3)+cv,0,.2);art(bi).x=art(bd).x=-.55-Math.abs(s)*.4*mv}
 else if(e.alerta){/* de lejos levanta un solo brazo; cerca, los dos */const uno=r0<.5,A=-1.38+cu,B=ap?-1.18+cv:-.14-s*.16*mv;bi.rotation.set(uno?A:B,0,uno||ap?.12:-.06);bd.rotation.set(uno?B:A,0,!uno||ap?-.12:.06);art(bi).x=uno||ap?-.3+cv:-.18;art(bd).x=!uno||ap?-.38+cu:-.18;if(tic>.3)bi.rotation.z-=tic*.4}
 else{bi.rotation.set(.06-T_.encorva*.8+Math.sin(f-.7)*.16*mv+cu*.3,0,-.05+tic*.2);bd.rotation.set(-.02-T_.encorva*.8-Math.sin(f-.7)*.16*mv+cv*.3,0,.05);art(bi).x=-.14-r1*.5;art(bd).x=-.12-r2*.5}
 if(p.agarre&&p.agarre.e===e){const w=Math.sin(t*.45);bi.rotation.set(-1.42+w*.06,0,.3);bd.rotation.set(-1.42-w*.06,0,-.3);art(bi).x=art(bd).x=-.55;u.tronco.rotation.set(.36+w*.05,w*.08,0);u.cabeza.rotation.set(-.12+Math.max(0,w)*.4,w*.15,.35);return}
 if(e.salta>0){u.tronco.rotation.x=.75;u.cabeza.rotation.x=-.6;bi.rotation.set(-1.9,0,.1);bd.rotation.set(-1.9,0,-.1);art(bi).x=art(bd).x=-.1;return}
 /* arrodillado: comiendo, o encogido si es un acechador al acecho */
 let k_=e.est=='come'?1:0;if(e.levanta>0)k_=e.levanta/44;if(k_>0){k_=suaveZ(k_);const w=Math.sin(T*.09),n=Math.max(0,w),me=(g,X_,Y_,Z_)=>{g.rotation.x+=(X_-g.rotation.x)*k_;g.rotation.z+=(Z_-g.rotation.z)*k_};for(const [g,l] of[[x[0],-1],[x[2],1]]){me(g,-1.05,0,l*.18);art(g).x+=(2.55-art(g).x)*k_}m.position.y-=17*esc*k_;u.tronco.rotation.x+=(.98-n*.22-u.tronco.rotation.x)*k_;u.cabeza.rotation.x+=(.25-n*.3-u.cabeza.rotation.x)*k_;me(bi,-1-n*.5,0,.2);me(bd,-1.05-Math.max(0,-w)*.5,0,-.2);art(bi).x+=(-.45-n*1.3-art(bi).x)*k_;art(bd).x+=(-.45-Math.max(0,-w)*1.3-art(bd).x)*k_}
 else if(T_.quieto&&!e.alerta){m.position.y-=10*esc;for(const g of[x[0],x[2]]){g.rotation.x=-1.25;art(g).x=2}u.tronco.rotation.x=.8;u.cabeza.rotation.x=-.75;bi.rotation.set(-.75,0,.1);bd.rotation.set(-.7,0,-.1);art(bi).x=art(bd).x=-.4}
 /* caída y levantada */
 if(e.caido>0){const a=e.caidoT-e.caido,cae=Math.min(1,a/15),sube_=suaveZ(1-e.caido/55),d=e.caeA||1,k1=cae*cae*(1-sube_),b=Math.sin(sube_*Math.PI);m.rotation.x=d*k1*1.5;m.position.y+=k1*(d>0?.5:.9);for(const g of[x[0],x[2]]){g.rotation.x=g.rotation.x*(1-k1)-b*1.2-(d<0?k1*.25*(g===pb?1:.2):0);art(g).x=art(g).x*(1-k1)+b*1.9+k1*.2}m.position.y-=b*9*esc;u.tronco.rotation.x=u.tronco.rotation.x*(1-k1)+b*.6;bi.rotation.set(-1.9*cae*(1-sube_)*(d>0?1:.4)-b*.9,0,-.35*k1);bd.rotation.set(-1.7*cae*(1-sube_)*(d>0?1:.5)-b*.9,0,.45*k1);art(bi).x=art(bd).x=-.35}}
