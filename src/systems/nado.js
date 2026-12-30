/* Nadar en el río: flotar, avanzar, bucear con aire limitado y dejarse llevar por la corriente.
   "salto" sigue siendo la altura sobre el fondo, así que cámara, sombras y balística no necesitan saber del agua. */
const PECHO=6.6,CUELGA=6.3;let hondo=0,vHondo=0,tendidoN=0;
const aguaEn=(x,z_)=>Math.max(0,profundidadCauce(x,z_)+ALTURA_AGUA);
/* Suelo del jugador: al nadar bajo un puente cuenta el lecho, no la calle de arriba */
const pisoJugador=(x,z_)=>p.nada?alturaTerreno(x,z_)-profundidadCauce(x,z_):pisoEn(x,z_);
/* Sentido de la corriente: a lo largo del tramo más cercano, hacia donde baja el terreno */
let sentidoRio=0;alActualizarTerreno(()=>{const q=cauceCune[1],a=q[0],b=q[q.length-1];sentidoRio=alturaTerreno(...a)>=alturaTerreno(...b)?1:-1});
function corriente(x,z_){const q=cauceCune[1];let d=1e18,r=[0,0];for(let i=1;i<q.length;i++){const [ax,az]=q[i-1],dx=q[i][0]-ax,dz=q[i][1]-az,l2=dx*dx+dz*dz||1,f=Math.max(0,Math.min(1,((x-ax)*dx+(z_-az)*dz)/l2)),e=(x-ax-dx*f)**2+(z_-az-dz*f)**2;if(e<d){d=e;const l=Math.sqrt(l2);r=[dx/l*sentidoRio,dz/l*sentidoRio]}}return r}
function salpicadura(n=26,f=1){const y=alturaTerreno(p.x,p.y)+ALTURA_AGUA;for(let i=0;i<n;i++){const a=Math.random()*6.3,v=azarE(.05,.4)*f;humos.echar(p.x+Math.cos(a)*2,y+.3,p.y+Math.sin(a)*2,{vx:Math.cos(a)*v,vy:azarE(.2,.75)*f,vz:Math.sin(a)*v,color:'#bcd6d4',tam:azarE(.5,1.2),vida:34,grav:.035,alfa:.6})}}
function salirDelAgua(){p.nada=false;hondo=vHondo=0;salto=Math.max(0,salto);vy=0}
let brazada_=0;
function nadar(dx,dy,pide){const A=aguaEn(p.x,p.y),rapido=k.shift&&pide>.1,v=hondo>1.5?.5:rapido?.7:.44,[cx,cy]=corriente(p.x,p.y);p.vx+=(dx*v+cx*.07-p.vx)*.07;p.vy+=(dy*v+cy*.07-p.vy)*.07;
 const x0=p.x,y0=p.y;p.x+=p.vx;if(!cabeNado(p.x,p.y)){p.x=x0;p.vx=0}p.y+=p.vy;if(!cabeNado(p.x,p.y)){p.y=y0;p.vy=0}anda+=Math.hypot(p.x-x0,p.y-y0);
 vHondo+=(k.c?.022:k[' ']?-.03:hondo>0?-.004:0);vHondo*=.92;const antes=hondo;hondo=Math.max(0,Math.min(Math.max(0,A-CUELGA+4.6),hondo+vHondo));if(hondo==antes)vHondo=0;if(antes>1&&hondo<=1&&antes>hondo){salpicadura(10,.5);sonar('brazada')}
 /* aire */if(hondo>2.2){p.aire=Math.max(0,p.aire-.075);if(t%46==0)sonar('burbujas');if(t%7==0)humos.echar(p.x,alturaTerreno(p.x,p.y)+ALTURA_AGUA-hondo,p.y,{vx:azarE(-.03,.03),vy:.09,vz:azarE(-.03,.03),color:'#d8f0ee',tam:.35,vida:30,roce:.99,alfa:.6});if(p.aire<=0&&t%42==0){lastimar(9);aviso='¡Te ahogas! Sube a respirar';avisoT=60}}else p.aire=Math.min(100,p.aire+.7);
 if(pide>.1&&hondo<1.5&&anda-brazada_>7){brazada_=anda;sonar('brazada',p.x,p.y);salpicadura(rapido?7:4,.45);if(rapido)ruidoCerca(110)}
 if(A<CUELGA-.1){salirDelAgua();return}salto=Math.max(0,A-CUELGA-hondo)}
/* Dentro del cauce no estorban los puentes; en la orilla mandan los choques de siempre */
const cabeNado=(x,z_)=>dentro(x,z_)&&(aguaEn(x,z_)>CUELGA-.1||libre(x,z_,RADIO_JUGADOR)&&grid[idx(x,z_)]!=2);
/* ¿Toca empezar a nadar? También frena la caída desde un puente. */
function revisarAgua(){if(p.nada||p.moto)return;const A=enAgua(p.x,p.y)?aguaEn(p.x,p.y):0;if(A<PECHO||salto>A-CUELGA+.4)return;p.nada=true;if(p.aire===undefined)p.aire=100;const golpe=-vy;hondo=Math.max(0,A-CUELGA-salto);vHondo=Math.min(.3,Math.max(0,golpe)*.35);vy=0;voltereta=0;recargando=0;salpicadura(golpe>.4?44:16,golpe>.4?1.2:.6);sonar('chapuzon',p.x,p.y);if(golpe>.4)sacudir(.2)}
/* Pose: de pie flotando o tendido braceando */
function posarNado(u,e,dt){const v=Math.hypot(p.vx,p.vy),T_=UNI.tiempo.value,f=v>.2||hondo>1.5?1:0;tendidoN+=(f-tendidoN)*(1-Math.exp(-dt*5));const h=tendidoN,F=anda*.42+T_*(1-h)*1.6,rana=hondo>1.5,s=u.escala/ESCALA_PERSONA;
 const pic=rana?Math.max(-.7,Math.min(.7,vHondo*5)):0;heroe.rotation.set(h*(1.42+pic),heroeR,(rana?0:Math.sin(F)*.22*h));heroe.position.x-=Math.sin(heroeR)*4.4*h*s;heroe.position.z-=Math.cos(heroeR)*4.4*h*s;heroe.position.y+=h*(rana?4.2:5.5)+Math.sin(T_*1.7)*.18;
 u.tronco.rotation.set(.05,rana?0:Math.sin(F)*.18*h,0);u.cabeza.rotation.set(-.95*h,rana?0:Math.sin(F)*.35*h,0);
 for(const [i,l] of[[1,-1],[3,1]]){const q=F+(l>0?Math.PI:0),b=rana?(Math.sin(F*.8)+1)/2:0;if(rana){e[i].rotation.set(-2.9+b*1.6,0,l*b*1.1);e[i].userData.art.rotation.x=-.5*Math.sin(b*Math.PI)}else{const cr=-1.57+Math.cos(q)*1.55;e[i].rotation.set(-1.2*(1-h)*.6+cr*h-(1-h)*(.35+Math.sin(T_*2.2+i)*.25),0,l*(.25+(1-h)*(.75+Math.sin(T_*2.2)*.3)));e[i].userData.art.rotation.x=-.35-.45*h*Math.max(0,Math.sin(q))}}
 for(const [i,l] of[[0,-1],[2,1]]){const q=rana?F*.8:F*2.1+(l>0?Math.PI:0),b=rana?(Math.sin(q)+1)/2:0;e[i].rotation.set(rana?-b*.9:Math.sin(q)*(.18+.22*(1-h)),0,l*(rana?b*.5:.06));e[i].userData.art.rotation.x=rana?b*1.5:.22+Math.max(0,Math.sin(q))*.3}
 for(const id of ORDEN_ARMAS)enMano[id].visible=false}
/* Vista bajo el agua */
const veloAgua=document.createElement('div');veloAgua.className='bajo-agua';veloAgua.hidden=true;c.after(veloAgua);const _cBajo=new THREE.Color('#1d4a48');let sumergida=false;
function vistaBajoAgua(){const q=C.position;sumergida=!enIso()&&modo==0&&aguaEn(q.x,q.z)>.2&&q.y<alturaTerreno(q.x,q.z)+ALTURA_AGUA-.1;veloAgua.hidden=!sumergida;if(sumergida){_cBajo.setRGB(.05,.17,.16).multiplyScalar(1-luzNoche*.7);S.fog.color.copy(_cBajo);colorNiebla.copy(_cBajo);S.fog.near=6;S.fog.far=115}else{S.fog.near=650;S.fog.far=2100}}
/* La cámara de quien nada baja con él, sin salirse del cauce */
function camaraNado(X,Z,fx,fz,D,y){if(!p.nada)return D;for(let d=D;d>4;d-=1.5){const x=X-fx*d,z_=Z-fz*d;if(alturaTerreno(x,z_)-profundidadCauce(x,z_)+1.2<y)return d}return 4}
