/* Nadar en el río: flotar, avanzar, bucear con aire limitado y dejarse llevar por la corriente.
   "salto" sigue siendo la altura sobre el fondo, así que cámara, sombras y balística no necesitan saber del agua. */
const PECHO=6.6,CUELGA=6.3;let hondo=0,vHondo=0,tendidoN=0;
const aguaEn=(x,z_)=>Math.max(0,profundidadCauce(x,z_)+nivelAgua(x,z_));
/* Suelo del jugador: al nadar bajo un puente cuenta el lecho, no la calle de arriba */
const pisoJugador=(x,z_)=>p.nada?alturaTerreno(x,z_)-profundidadCauce(x,z_):pisoEn(x,z_,p);
/* Sentido de la corriente: a lo largo del tramo más cercano, hacia donde baja el terreno */
let sentidoRio=[];alActualizarTerreno(()=>{sentidoRio=MAPA.agua.map(([,l])=>{const q=l.filter(v=>dentro(...v));return q.length<2||alturaTerreno(...q[0])>=alturaTerreno(...q[q.length-1])?1:-1})});
function corriente(x,z_){let d=1e18,r=[0,0];for(const [ax,az,dx,dz,n] of rejaRio.get(llaveR(x,z_))||[]){const l2=dx*dx+dz*dz||1,f=Math.max(0,Math.min(1,((x-ax)*dx+(z_-az)*dz)/l2)),e=(x-ax-dx*f)**2+(z_-az-dz*f)**2;if(e<d){d=e;const l=Math.sqrt(l2);r=[dx/l*sentidoRio[n],dz/l*sentidoRio[n]]}}return r}
function salpicadura(n=26,f=1){const y=alturaTerreno(p.x,p.y)+nivelAgua(p.x,p.y);for(let i=0;i<n;i++){const a=Math.random()*6.3,v=azarE(.05,.4)*f;humos.echar(p.x+Math.cos(a)*2,y+.3,p.y+Math.sin(a)*2,{vx:Math.cos(a)*v,vy:azarE(.2,.75)*f,vz:Math.sin(a)*v,color:'#bcd6d4',tam:azarE(.5,1.2),vida:34,grav:.035,alfa:.6})}}
function salirDelAgua(){p.nada=false;hondo=vHondo=0;salto=Math.max(0,salto);vy=0}
let brazada_=0;
function nadar(dx,dy,pide){let A=aguaEn(p.x,p.y);const av=direccionPedida()[2],bajo=hondo>1.5,rapido=k.shift&&pide>.1&&!p.cansa,cab=bajo&&!enIso()&&Math.abs(av)>.1?Math.max(-1,Math.min(1,incl*1.7))*Math.sign(av):0,
  /* cada brazada empuja y luego se desliza */pulso=pide>.1?1+(bajo?.34:.2)*Math.sin(anda*(bajo?.34:.42)*(bajo?1:2)):1,v=(bajo?rapido?.74:.5:rapido?.76:.46)*pulso*(p.cansa?.7:1)*Math.sqrt(1-cab*cab*.7);if(rapido)gastar(bajo?.17:.14);else if(p.descansa>0)p.descansa--;else{p.est=Math.min(100,resistencia()+(pide>.1?.12:.34));if(p.cansa&&p.est>28)p.cansa=false}avanzarPostura();const [cx,cy]=corriente(p.x,p.y);p.vx+=(dx*v+cx*.07-p.vx)*.07;p.vy+=(dy*v+cy*.07-p.vy)*.07;
 const x0=p.x,y0=p.y;p.x+=p.vx;if(!cabeNado(p.x,p.y)||contraCaida(x0,y0)){p.x=x0;p.vx=0}p.y+=p.vy;if(!cabeNado(p.x,p.y)||contraCaida(p.x,y0)){p.y=y0;p.vy=0}anda+=Math.hypot(p.x-x0,p.y-y0);
 vHondo+=(k.c?.024:k[' ']?-.034:bajo?-.0012:hondo>0?-.006:0)-cab*(rapido?.03:.02);vHondo*=.92;const antes=hondo;hondo=Math.max(0,Math.min(Math.max(0,A-CUELGA+4.6),hondo+vHondo));if(hondo==antes)vHondo=0;if(antes>1&&hondo<=1&&antes>hondo){salpicadura(10,.5);sonar('brazada')}
 /* aire */if(hondo>2.2){p.aire=Math.max(0,p.aire-(rapido?.11:pide>.1?.07:.05));if(t%46==0)sonar('burbujas');if(t%(rapido?3:8)==0)humos.echar(p.x,alturaTerreno(p.x,p.y)+nivelAgua(p.x,p.y)-hondo,p.y,{vx:azarE(-.03,.03),vy:.09,vz:azarE(-.03,.03),color:'#d8f0ee',tam:.35,vida:30,roce:.99,alfa:.6});if(p.aire<=0&&t%42==0){lastimar(9);aviso='¡Te ahogas! Sube a respirar';avisoT=60}}else p.aire=Math.min(100,p.aire+.7);
 if(pide>.1&&hondo<1.5&&anda-brazada_>7){brazada_=anda;sonar('brazada',p.x,p.y);salpicadura(rapido?7:4,.45);if(rapido)ruidoCerca(110)}
 A=aguaEn(p.x,p.y);if(A<CUELGA-.1){salirDelAgua();p.bajo=1;p.vx*=.6;p.vy*=.6;salpicadura(8,.4);return}salto=Math.max(0,A-CUELGA-hondo)}
/* Dentro del cauce no estorban los puentes; en la orilla mandan los choques de siempre */
const cabeNado=(x,z_)=>dentro(x,z_)&&(aguaEn(x,z_)>CUELGA-.1||libre(x,z_,RADIO_JUGADOR)&&grid[idx(x,z_)]!=2);
/* Una cascada no se remonta nadando */
const contraCaida=(x,y)=>enCanon(x,y)&&alturaTerreno(p.x,p.y)-alturaTerreno(x,y)>.9*Math.hypot(p.x-x,p.y-y)+.02;
/* ¿Toca empezar a nadar? También frena la caída desde un puente. */
function revisarAgua(){if(p.nada||p.moto)return;const A=enAgua(p.x,p.y)?aguaEn(p.x,p.y):0;if(A<PECHO||salto>A-CUELGA+.4)return;p.nada=true;const clava=p.clava;p.clava=false;p.trepa=p.salva=p.barre=null;if(p.aire===undefined)p.aire=100;const golpe=-vy;hondo=Math.max(0,A-CUELGA-salto);vHondo=clava?Math.min(.62,.3+golpe*.16):Math.min(.3,Math.max(0,golpe)*.35);if(clava){tendidoN=1;const l=Math.hypot(p.vx,p.vy)||1;p.vx+=p.vx/l*.5;p.vy+=p.vy/l*.5}vy=0;voltereta=0;recargando=0;salpicadura(clava?26:golpe>.4?44:16,clava?.9:golpe>.4?1.2:.6);sonar('chapuzon',p.x,p.y);if(golpe>.4)sacudir(clava?.1:.2)}
/* Pose: de pie flotando o tendido braceando */
let picoN=0,ladeoN=0,rumboN=0;
function posarNado(u,e,dt){const v=Math.hypot(p.vx,p.vy),T_=UNI.tiempo.value,bajo=hondo>1.5,f=v>.2||bajo?1:0,{x,y:hy,z:z_}=heroe.position,s=u.escala/ESCALA_PERSONA;tendidoN+=(f-tendidoN)*(1-Math.exp(-dt*4.5));const h=tendidoN,rapido=k.shift&&v>.55,F=anda*(bajo?.34:.42)+T_*(1-h)*1.6;
 /* el cuerpo mira hacia donde de verdad avanza: se clava al bajar y se ladea en las curvas */const pic=bajo?Math.atan2(vHondo,Math.max(.22,v))*.95:0;picoN+=(pic-picoN)*(1-Math.exp(-dt*6));const giro=lerpAng(0,heroeR-rumboN,1);rumboN=heroeR;ladeoN+=(Math.max(-.7,Math.min(.7,-giro/Math.max(dt,.004)*.16))-ladeoN)*(1-Math.exp(-dt*5));
 const ola=bajo?Math.sin(F*2)*.1*(rapido?1.8:.7):0,rueda=bajo?ladeoN:Math.sin(F)*.36*h+ladeoN*.5,flota=bajo?0:Math.sin(T_*1.7)*.18;
 pivotar(x,hy,z_,(4.25+(bajo?.9:1.55)*h)*s+flota,heroeR,h*(1.46+ola)+picoN*h,0,-rueda*h);u.tronco.position.y=CADERA_Y;
 u.tronco.rotation.set(.05-ola*1.4*h,bajo?0:Math.sin(F)*.16*h,0);
 if(bajo){/* braza: junta, abre y desliza; a toda marcha, patada de delfín con los brazos al frente */const c_=(F/(Math.PI*2)%1+1)%1,jala=c_<.42?Math.sin(c_/.42*Math.PI):0,g=rapido?1:0;u.cabeza.rotation.set(-.55*h+jala*.2,0,0);
  for(const [i,l] of[[1,-1],[3,1]]){e[i].rotation.set(-2.95+(1-g)*jala*1.75,0,l*(.06+(1-g)*jala*1.15));e[i].userData.art.rotation.set(-.12-(1-g)*jala*.9,0,0)}
  const pat=c_>.3&&c_<.75?Math.sin((c_-.3)/.45*Math.PI):0,del=Math.sin(F*2-1.1);for(const [i,l] of[[0,-1],[2,1]]){e[i].rotation.set(g?del*.34:-pat*.95,0,l*(.05+(1-g)*pat*.5));e[i].userData.art.rotation.x=g?.28+Math.max(0,-del)*.75:.12+pat*1.7}}
 else{/* crol: la cabeza sale a respirar cada dos brazadas */const res=Math.max(0,Math.sin(F*.5))*h;u.cabeza.rotation.set(-.62*h,res*.85-Math.sin(F)*.1*h,0);
  for(const [i,l] of[[1,-1],[3,1]]){const q=F+(l>0?Math.PI:0),g=lerpAng(0,q,1),r_=Math.sin(q),fl=T_*2.2+i;/* tira por debajo y recobra por encima del agua */e[i].rotation.set(g*h-(1-h)*(.55+Math.sin(fl)*.22),0,l*(.12+.2*Math.max(0,r_)*h+(1-h)*(.85+Math.sin(T_*2.2)*.32)));e[i].userData.art.rotation.set(-(.12+1.25*Math.max(0,r_)+.55*Math.max(0,-r_))*h-.4*(1-h),0,0)}
  for(const [i,l] of[[0,-1],[2,1]]){/* patada corta tendido; bicicleta al flotar */const q=F*(rapido?3:2.1)+(l>0?Math.PI:0),b=T_*3.1+(l>0?Math.PI:0);e[i].rotation.set(Math.sin(q)*.24*h-(1-h)*(.55+Math.sin(b)*.4),0,l*(.05+.12*(1-h)));e[i].userData.art.rotation.x=(.14+Math.max(0,-Math.sin(q))*.4)*h+(1-h)*(.95+Math.cos(b)*.5)}}
 for(const id of ORDEN_ARMAS)enMano[id].visible=false}
/* Vista bajo el agua */
const veloAgua=document.createElement('div');veloAgua.className='bajo-agua';veloAgua.hidden=true;c.after(veloAgua);const _cBajo=new THREE.Color('#1d4a48');let sumergida=false;
function vistaBajoAgua(){const q=C.position;sumergida=!enIso()&&modo==0&&aguaEn(q.x,q.z)>.2&&q.y<alturaTerreno(q.x,q.z)+nivelAgua(q.x,q.z)-.1;veloAgua.hidden=!sumergida;if(sumergida){_cBajo.setRGB(.05,.17,.16).multiplyScalar(1-luzNoche*.7);S.fog.color.copy(_cBajo);colorNiebla.copy(_cBajo);S.fog.near=6;S.fog.far=115}else{/* despejado se ve hasta los cerros; con bruma o lluvia se cierra */const b=Math.min(1,clima.bruma*.85+clima.lluvia*.35);S.fog.near=1500-1200*b;S.fog.far=9000-7000*Math.sqrt(b)*Math.min(1,.35+b)}}
/* La cámara de quien nada baja con él, sin salirse del cauce */
function camaraNado(X,Z,fx,fz,D,y){if(!p.nada)return D;for(let d=D;d>4;d-=1.5){const x=X-fx*d,z_=Z-fz*d;if(alturaTerreno(x,z_)-profundidadCauce(x,z_)+1.2<y)return d}return 4}
