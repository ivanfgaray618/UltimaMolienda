/* Pilotar motos: caballitos, frenadas en la llanta delantera, giros en el aire, pies al piso, reversa a pie, casco y encendido. */
/* --- Casco integral --- Las mismas piezas sirven para el que va en la cabeza y para el que se lleva en la mano. */
const TINTE_CASCO={negro:'#14161a',lente:'#0a1016',acento:'#f1ede2'};
const cascosM={};
function crearCasco(color){if(!cascosM[color]){const q=PIEZAS_CASCO.map(([n,f])=>{const m=molde(n=='casco'?'pintura':n=='lente'?'vidrio':'plastico');f(m);for(const a of m.q)a[1]=n=='casco'?color:TINTE_CASCO[n];return m});cascosM[color]=unir(...q)}const g=new THREE.Mesh(cascosM[color],matVehiculo);g.castShadow=true;g.scale.setScalar(ESCALA_PERSONA);S.add(g);return g}
/* Deja al personaje con o sin casco. El pelo se aplasta debajo, por eso se vuelve a vestir. */
function ponCasco(color){p.casco=color||null;vestirPersona(heroe,{...personaje,...(color?{casco:color,gorro:'no',cara:'no',acento:TINTE_CASCO.acento}:{}),det:DET_HEROE*calidadCuerpo})}
const usaCasco=m=>!!m&&!m.mo.carro&&!esBici(m)&&!esCuatri(m);
const colorCasco=m=>{const c=new THREE.Color(m.color||m.mo.color||'#b3261e'),h={};c.getHSL(h);return h.l<.06?'#d8d4cc':'#'+c.getHexString()};

/* --- Arrancar --- De pedal en las de trabajo, de botón en las demás. */
const dePedal=m=>/panelera|clasica|nkd|dt125|dt175/.test(m.id),N_PEDAL=46,N_BOTON=20,N_CASCO=58;
function encenderM(m){if(esBici(m)||m.mo.carro)return;m.enc=m.enc0=dePedal(m)?N_PEDAL:N_BOTON;m.arranca=m.enc+6;if(usaCasco(m)&&!p.casco&&!enRedCasco())p.cascoN=1}
const enRedCasco=()=>!!(typeof carrera!='undefined'&&carrera&&carrera.est=='cuenta');
function soltarCascoMano(){if(p.cascoG){S.remove(p.cascoG);p.cascoG=null}}

/* --- Física de dos ruedas --- alza: ángulo con la trompa arriba (+) o abajo (−). */
const pesoM=()=>k.shift?1:k.z?-1:conMando&&Math.abs(palanca.y)>.35?Math.sign(palanca.y)*Math.min(1,(Math.abs(palanca.y)-.35)*1.8):0;
const envuelve=a=>((a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
function premio(txt){aviso=txt;avisoT=110;sonar('dinero')}
function pilotar(m,gas,dirG,toca,vf,vel,pend){if(m.alza===undefined){m.alza=0;m.vAlza=0;m.pie=0;m.rev=0;m.suelta=0;m.caba=0}const yo_=p.moto===m&&!p.asiento,dos=!esCuatri(m),peso=yo_?pesoM():0;
 const quieto=Math.abs(vf)<.07&&toca&&gas<=0;m.pie+=((quieto||m.enc>0?1:0)-m.pie)*.14;m.rev+=((gas<0&&vf<.02&&toca||vf<-.02&&toca&&gas<=0?1:0)-m.rev)*.14;m.suelta+=((toca?0:1)-m.suelta)*.12;
 if(!yo_)return;if(m.enc>0){m.enc--;if(m.enc0==N_PEDAL&&(m.enc==32||m.enc==14))sonar('pedalazo',m.x,m.y);if(m.enc==(m.enc0==N_PEDAL?12:16)){sonar('arranque',m.x,m.y);m.susp=.18}}
 if(toca){if(m.enAire>12){/* caer chueco tumba; caer derecho suma */const mal=envuelve(m.alza);if(Math.abs(mal)>.95){m.alza=0;m.vAlza=0;m.enAire=0;m.vueltas=0;m.v0x=m.vx;m.v0y=m.vy;sonar('choque',m.x,m.y);m.salud-=8;lastimar(p.casco?9:20);if(p.moto===m)salirVolando(m);return}
   const g=Math.round(Math.abs(m.alza)/(2*Math.PI));if(g>0)premio(g>1?'¡'+g+' vueltas completas!':'¡Vuelta completa!');else if(m.enAire>62)premio('Salto: '+(m.enAire/60).toFixed(1).replace('.',',')+' s en el aire');m.alza=mal;m.vAlza=0}
  m.enAire=0;const F=Math.min(1,(datosV(m).kw*1000/datosV(m).masa)/70);let meta=0,r=.05;
  if(dos&&peso>.2&&gas>.2&&vf>.06&&!(m.enc>0)){meta=(.46+.3*F)*peso+Math.sin(t*.07)*.035;r=.045+.03*F}
  else if(dos&&peso<-.2&&gas<0&&vf>.3){meta=-.62*Math.min(1,vf/.8)*-peso;r=.09}
  else if(dos&&gas>.8&&vf>.03&&vf<.5&&F>.75&&!m.caba){meta=.1;r=.06}else r=.11;
  const a0=m.alza;m.alza+=(meta-m.alza)*r;if(!meta&&Math.abs(m.alza)<.004)m.alza=0;if(a0>.2&&m.alza<.06&&!meta||a0>.12&&a0<.3&&!meta&&m.alza<=.12)m.susp=Math.max(m.susp||0,.25);
  if(m.alza>.22){m.caba=(m.caba||0)+vel/5;if(t%7==0&&m.caba>8){aviso='Caballito: '+Math.round(m.caba)+' m';avisoT=40}}else if(m.caba){if(m.caba>12)premio('Caballito de '+Math.round(m.caba)+' m');m.caba=0}
  /* muy inclinada roza la estribera */if(dos&&Math.abs(m.incl)>.7&&vel>.9&&t%3==0){const s=m.incl<0?1:-1,[fx,fz]=adelante(m.r);chispas(m.x+fz*1.6*s,m.alt+.3,m.y-fx*1.6*s,-fx*.3,-fz*.3,2)}}
 else{m.enAire=(m.enAire||0)+1;if(m.enAire==1)m.vAlza=m.alza*.01;m.vAlza+=peso*.0042;m.vAlza*=peso?.985:.95;m.alza+=m.vAlza;if(!peso)m.alza-=Math.sin(m.alza-m.cab*.2)*.012;m.w-=dirG*.0011}}
/* El paso extra de la llanta: cuánto manda la dirección con la trompa en el aire */
const mandoDel=m=>m.alza>.06?Math.max(.45,1-m.alza*.9):1;
/* Empina la moto sobre la llanta que queda apoyada */
function empinar(m,g){const a=m.alza||0;if(!a)return;const D=datosV(m),s=1-(m.suelta||0),[fx,fz]=adelante(g.rotation.y);g.rotation.x-=a;const L=a>0?D.b:D.a,c_=1-Math.cos(a),q=Math.abs(Math.sin(Math.max(-1.5,Math.min(1.5,a))))*L*s,d=(a>0?-1:1)*L*c_*s*(Math.abs(a)<1.6?1:0);g.position.y+=q;g.position.x+=fx*d;g.position.z+=fz*d}

/* --- Posturas --- */
const _pvM=new THREE.Vector3(),_pwM=new THREE.Vector3(),_phM=new THREE.Vector3();
/* Lleva una mano a un punto del mundo doblando el codo hacia abajo */
function alcanzar(br,X,Y,Z){const art=br.userData.art;br.parent.worldToLocal(_pvM.set(X,Y,Z)).sub(br.position);const A=Math.abs(art.position.y),B=9.4,l=Math.max(4,Math.min(A+B-.1,_pvM.length())),b=Math.PI-Math.acos(Math.max(-1,Math.min(1,(A*A+B*B-l*l)/(2*A*B))));art.rotation.set(-b,0,0);_phM.set(0,-A-B*Math.cos(b),B*Math.sin(b)).normalize();br.quaternion.setFromUnitVectors(_phM,_pvM.normalize())}
/* Manos en los puños de verdad, giren como giren */
function agarrarManubrio(per,m){const u=per.userData,d=m.g.userData.dir;if(!d)return;const T=m.mo.tipo,pu=m.mo.puno,al=T=='trocha'?.45:0,y=pu?pu[1]-.1:T=='deportiva'?.72:T=='scooter'?1.57:1.52+al,z=pu?pu[2]:T=='scooter'?-.95:-.7;m.g.updateMatrixWorld(true);per.updateMatrixWorld(true);for(const [i,s] of[[1,-1],[3,1]]){d.localToWorld(_pwM.set(s*(pu?pu[0]:1.6),y+.1,z));alcanzar(u.ext[i],_pwM.x,_pwM.y,_pwM.z)}}
const cercaP=m=>Math.hypot(m.x-p.x,m.y-p.y)<150;
/* Detalles sobre la pose de montado: cuerpo que acompaña, pies al piso, reversa, patada de arranque y casco */
function pulirMonta(per,m){const u=per.userData,e=u.ext,a=Math.max(-1.2,Math.min(1.2,envuelve(m.alza||0))),in_=m.incl||0,v=Math.abs(m.vf||0),es=per===heroe,dos=!esCuatri(m),pie=dos?m.pie||0:0,rev=dos?m.rev||0:0;
 u.tronco.rotation.x+=Math.min(.3,v*.13)*(a>.1?0:1)-a*.42;u.cabeza.rotation.x+=-Math.min(.25,v*.1)*(a>.1?0:1)+a*.75;u.tronco.rotation.z=dos?in_*.1:-in_*.5;u.cabeza.rotation.z=-in_*.55;
 if(dos){e[2].rotation.z+=Math.max(0,-in_-.25)*.75;e[0].rotation.z-=Math.max(0,in_-.25)*.75}
 if(a>.1){for(const i of[0,2])e[i].rotation.x+=a*.25}
 if(pie>.02&&!(m.enc>0&&m.enc0==N_PEDAL)||rev>.02){const esc=u.escala,alto=(per.position.y-m.g.position.y)/esc+CADERA_Y-.6,mz=(i,b,ad,ab,f)=>{const g=e[i],x=g.rotation.x,z_=g.rotation.z,r=g.userData.art.rotation.x;ponerPie(g,b,ad,ab);g.rotation.x=x+(g.rotation.x-x)*f;g.rotation.z=z_+(g.rotation.z-z_)*f;g.userData.art.rotation.x=r+(g.userData.art.rotation.x-r)*f},ph=(m.rueda||0)*1.15;
  if(rev>.02){const f=Math.max(rev,pie);for(const [i,s,o] of[[0,-1,0],[2,1,Math.PI]]){const q=ph+o;mz(i,alto-Math.max(0,Math.cos(q))*3.2*Math.min(1,v*14),Math.sin(q)*6.5*Math.min(1,v*14)+1.5,s*.34,f)}u.tronco.rotation.y=.34*rev;u.cabeza.rotation.y=1.3*rev;u.cabeza.rotation.x+=.1*rev}
  else mz(2,alto,2,.36,pie)}
 if(es&&m.enc>0){const n=m.enc0-m.enc;if(m.enc0==N_PEDAL){/* dos patadas: sube el pie, cae con todo el peso */const f=n<8?0:((n-8)%18)/18,b=f<.5?Math.sin(f*Math.PI):Math.max(0,1-(f-.5)*5),w=n<8?n/8:n>42?(46-n)/4:1;per.position.y+=(.18+b*.34)*w;ponerPie(e[2],22.5,1,.3);e[0].rotation.set(-.35-b*.75*w,0,-.28);e[0].userData.art.rotation.x=.35+b*1.15*w;u.tronco.rotation.x+=.12+(1-b)*.14*w;u.cabeza.rotation.x+=.3*w}else{u.cabeza.rotation.x+=.28*Math.sin(Math.min(1,n/N_BOTON)*Math.PI);ponerPie(e[2],24,2,.36)}}
 if(es||cercaP(m))agarrarManubrio(per,m);if(es&&p.cascoN)posarCasco(per,m)}
/* Ponerse el casco ya montado: lo saca del tanque, lo sube con las dos manos y lo encaja. Si aceleras, se apura. */
function avanzarCasco(){const m=p.moto;if(p.cascoN){if(!usaCasco(m)){p.cascoN=0;soltarCascoMano()}else if(!(m.enc>0)){p.cascoN+=Math.abs(m.vf||0)>.15?2:1;if(!p.casco&&p.cascoN>=N_CASCO*.72){soltarCascoMano();ponCasco(colorCasco(m));sonar('casco')}if(p.cascoN>=N_CASCO)p.cascoN=0}}
 if(p.casco&&!usaCasco(m)&&!p.cascoQ&&!(p.sale>0)&&!(p.tumbado>0))p.cascoQ=1;
 if(p.cascoQ){if(usaCasco(m)){p.cascoQ=0;soltarCascoMano()}else{const ya=p.entra||p.nada||apunta||fuego||p.agarre;p.cascoQ+=ya?30:1;if(p.casco&&p.cascoQ>=16){const c_=p.casco;ponCasco(null);sonar('casco');if(!ya){p.cascoG=crearCasco(c_)}}if(p.cascoQ>=42){p.cascoQ=0;soltarCascoMano()}}}}
const _cpM=new THREE.Vector3(),_cqM=new THREE.Quaternion();
function cascoEnManos(per,y,z,ang,ver,una){const u=per.userData;per.updateMatrixWorld(true);u.tronco.localToWorld(_cpM.set(una?5.5:0,y,z));u.tronco.getWorldQuaternion(_cqM);const g=p.cascoG;if(g){g.visible=ver;g.position.copy(_cpM);g.quaternion.copy(_cqM);g.rotateX(ang)}for(const [i,s] of una?[[3,1]]:[[1,-1],[3,1]]){u.tronco.localToWorld(_pwM.set((una?5.5:0)+s*4.3,y-1.5,z-.4));alcanzar(u.ext[i],_pwM.x,_pwM.y,_pwM.z)}}
function posarCasco(per,m){if(m.enc>0)return;if(!p.casco&&!p.cascoG)p.cascoG=crearCasco(colorCasco(m));const f=p.cascoN/N_CASCO,s=(a,b)=>suave01(a,b,f),u=per.userData,sube=s(.16,.5),baja=s(.55,.72),fin=s(.84,1);if(fin>=.98)return;u.cabeza.rotation.x+=.3*(1-sube)+.25*baja*(1-fin);u.tronco.rotation.x-=.12*sube*(1-fin);
 const y=7+(30.5-7)*sube-5.6*baja,z=10.5-9.6*sube;cascoEnManos(per,y-(fin?fin*12:0),z+fin*9,-.9*(1-sube),!p.casco,false)}
/* A pie: se lo quita y lo deja */
function posarQuitaCasco(u){if(!p.cascoQ||p.entra)return;const n=p.cascoQ,sube=suave01(0,14,n),sal=suave01(16,30,n),f=suave01(30,42,n);enMano[p.arma].visible=false;if(f>.95)return;u.cabeza.rotation.x+=.2*Math.sin(Math.min(1,n/20)*Math.PI);cascoEnManos(heroe,14+11*sube+5*sal*(1-f)-12*f,8-7.2*sube+6*sal,-.5*f,!p.casco,false)}

/* --- Subir y bajar --- Apoya las manos, pasa la pierna por encima de la silla y se acomoda. */
const N_MONTA=34,N_BAJA=28,_qaM=[],_qbM=new THREE.Quaternion();
const huesosM=u=>[u.tronco,u.cabeza,...u.ext,...u.ext.map(q=>q.userData.art)];
function posarMonta(u,e){const q=p.entra,m=q?q.m:p.saleDe,f0=q?q.n/N_MONTA:p.sale/N_BAJA,f=suave01(0,1,Math.max(0,Math.min(1,f0))),s=q?q.s:Math.sign((p.x-m.x)*Math.cos(m.r)-(p.y-m.y)*Math.sin(m.r))||1,l=huesosM(u),bi=esBici(m),x0=q?q.x:p.x,y0=q?q.y:p.y;
 posarEnMoto(heroe,m,m.g.position.x,m.g.position.y,m.g.position.z);l.forEach((h,i)=>(_qaM[i]||(_qaM[i]=new THREE.Quaternion())).copy(h.quaternion));const px=heroe.position.x,py=heroe.position.y,pz=heroe.position.z,ty=u.tronco.position.y;
 andar(heroe,0,0);u.tronco.rotation.x=.12;const giro=q?lerpAng(q.r||m.r,m.r,Math.min(1,f0*3)):m.r;heroe.rotation.set(m.g.rotation.x*f,giro,(m.incl||0)*f);heroeR=giro;const fy=alturaTerreno(x0,y0),w=suave01(.25,1,f);heroe.position.set(x0+(px-x0)*w,Math.max(fy,pisoEn(x0,y0,p))+(py-Math.max(fy,pisoEn(x0,y0,p)))*w,y0+(pz-y0)*w);u.tronco.position.y+=(ty-u.tronco.position.y)*f;
 l.forEach((h,i)=>{_qbM.copy(h.quaternion).slerp(_qaM[i],f);h.quaternion.copy(_qbM)});
 /* la pierna de afuera: sube hacia atrás, cruza abierta y baja al otro lado */const pi=s>0?0:2,g=Math.sin(Math.PI*suave01(.08,.95,f0))*(m.mo.patineta?.12:1),d=e[pi];d.rotation.z+=(pi?1:-1)*1.15*g;d.rotation.x+=(m.mo.patineta?.1:.75)*Math.sin(Math.PI*suave01(.05,.6,f0))-.1*g;d.userData.art.rotation.x+=.55*g;u.tronco.rotation.x+=.34*g;u.tronco.rotation.z+=(s>0?-1:1)*-.1*g;u.cabeza.rotation.x+=.1*g;heroe.position.y+=.25*g;
 /* las manos van al manubrio desde el principio */const A=suave01(.02,.25,f0);if(!bi&&A>.02){const qs=[1,3].map(i=>e[i].quaternion.clone()),ar=[1,3].map(i=>e[i].userData.art.quaternion.clone());agarrarManubrio(heroe,m);[1,3].forEach((i,j)=>{_qbM.copy(qs[j]).slerp(e[i].quaternion,A);e[i].quaternion.copy(_qbM);_qbM.copy(ar[j]).slerp(e[i].userData.art.quaternion,A);e[i].userData.art.quaternion.copy(_qbM)})}
 enMano[p.arma].visible=false;return true}
Object.assign(sonidos,{pedalazo:v=>{golpeRuido(.09,420,.6*v,'lowpass',160);setTimeout(()=>ac&&tono('sawtooth',34,58,.16,.22*v),50)},casco:v=>{golpeRuido(.06,1100,.3*v,'bandpass',500);setTimeout(()=>ac&&golpeRuido(.03,2600,.25*v,'bandpass',1800),90)}});
