/* Movimiento del cuerpo: resistencia, agacharse, acostarse, barrerse, esquivar, saltar obstáculos y trepar a los techos.
   La física corre en fisica.js; aquí están las reglas y, más abajo, las poses. */
/* --- Resistencia --- */
const resistencia=()=>p.est===undefined?p.est=100:p.est;
/* Gasta n si alcanza. Al vaciarse queda agotado hasta recuperar un poco. */
function gastar(n,min=0){if(resistencia()<=min||p.cansa&&min>0)return false;p.est=Math.max(0,p.est-n);p.descansa=45;if(p.est==0&&!p.cansa){p.cansa=true;sonar('jadeo')}return true}
function recuperar(){resistencia();if(p.descansa>0){p.descansa--;return}p.est=Math.min(100,p.est+(p.post&&Math.hypot(p.vx,p.vy)<.1?.62:Math.hypot(p.vx,p.vy)>.2?.26:.42));if(p.cansa&&p.est>28)p.cansa=false}
/* --- Carrera táctica --- Doble toque a correr: unos segundos a toda, con el arma arriba. Después hay que alzarla antes de disparar. */
const alzarT=()=>armaActual().cuerpo?0:Math.round((armaActual().larga?9:5)*(1+(armaActual().peso||0)*3));
function avanzarCarrera_(corre,aire){const s=!!k.shift;if(s&&!p.shA){if(t-(p.tSh||-99)<19&&!p.post&&!p.cansa&&!(p.enfT>0)){p.tac=170;p.enfT=330;gastar(6)}p.tSh=t}p.shA=s;if(p.enfT>0)p.enfT--;if(p.tac>0){if(!corre&&!aire||p.post)p.tac=0;else p.tac--}if(corre&&!enIso())p.sf=Math.round(alzarT()*(p.tac>0?1.5:1));else if(p.sf>0)p.sf--}
/* Hacia atrás y de lado se camina un poco más lento; en isométrico da igual */
const paso_L=()=>{if(enIso()||!apunta&&!fuego&&cadera<=0&&!enPrimera())return 1;const [,,av,lat]=direccionPedida();return av<-.1?.86:Math.abs(lat)>.1&&av<.1?.94:1};
/* Dispersión real del disparo, la misma que dibuja la retícula. Apuntando va a la retícula; desde la cadera se abre un cono que crece al
   moverse, al saltar y con la ráfaga, y se cierra enseguida. La escopeta conserva su patrón de perdigones. */
function dispersion(a){if(a.cuerpo||a.lanza)return 0;const mv=Math.min(1.1,Math.hypot(p.vx,p.vy)),cal=culata.calor,aire=p.firme===false&&!p.moto,cono=(a.disp*1.2+.011)*a.cadera*(1+mv*.75)*(1+cal*.4),fino=a.disp*(.04+(mv>.12?.12*(a.pasoF||1):0)+cal*.1*(a.rafF||1));if(a.perd)return a.disp*(1-.22*ads)*(a.cadera*(1-ads)+ads)*(aire?1.3:1);return(fino+(cono-fino)*(1-ads)*(1-ads))*firmeza()*(aire?1.6:1)+(p.moto?.02:0)}
/* --- Posturas: 0 de pie, 1 agachado, 2 tendido. "bajo" es la transición suave. --- */
const agachadoN=()=>Math.min(1,p.bajo||0),tendidoP=()=>Math.max(0,(p.bajo||0)-1),bajaOjos=()=>agachadoN()*2.5+tendidoP()*3.7;
/* Menos temblor al disparar con el cuerpo apoyado */
const firmeza=()=>1-.26*agachadoN()-.26*tendidoP();
/* Cuánto se le ve y se le oye */
const sigilo=()=>1-.36*agachadoN()-.26*tendidoP();
const puedePostura=()=>!pausa&&!incapaz()&&modo==0&&!plano&&!p.moto&&!p.entra&&!p.nada&&!p.agarre&&!(p.tumbado>0)&&!p.trepa&&!p.salva&&!voltereta;
function agachar(){if(act&&act.boton)return;if(!puedePostura())return;if(p.barre){/* cortar la barrida y seguir de pie */p.barre=null;p.post=0;return}if(p.post==1){p.post=0;return}if(!p.post&&k.shift&&Math.hypot(p.vx,p.vy)>.8&&p.firme!==false&&gastar(9,9)){const l=Math.hypot(p.vx,p.vy);p.barre={n:0,x:p.vx/l,y:p.vy/l,v:Math.max(1.42,l*1.32)};p.tac=0;sonar('machete');polvareda(p.x,p.y,8,1)}p.post=1}
function acostar(){if(act&&act.boton)return;if(!puedePostura()||p.firme===false)return;p.post=p.post==2?0:2;p.barre=null;if(p.post==2&&Math.hypot(p.vx,p.vy)>.6)polvareda(p.x,p.y,6,.8)}
/* El esfuerzo y el sol del mediodía hacen sudar; el agua lo lava */
function sudar(){const s=UNI.sudor,m=p.nada?0:Math.min(1,(1-resistencia()/100)*1.1+(hora>.4&&hora<.68?.18:0));s.value+=(m-s.value)*(p.nada?.03:m>s.value?.006:.0015)}
function avanzarPostura(){sudar();if(p.nada||p.moto||p.agarre||p.trepa||p.salva||p.tumbado>0){p.post=0;p.barre=null}const m=p.post||0,b=p.bajo||0;p.bajo=b<m?Math.min(m,b+(b>=1?.055:.1)):Math.max(m,b-(b>1?.05:.09))}
/* --- Alturas: a qué altura queda el techo en un punto, o null si ahí no hay una casa a la que se pueda subir --- */
function techoEn(x,y){const L=localEn(x,y);if(L){if(L.ruina)return null;const [u,v]=enLocal(L,x,y);return L.y+(L.perfil?L.perfil(u,v):L.alto)}
 for(let i=0;i<reales.length;i++){const [a,b,c_,d]=cajasReales[i];if(x>a&&x<b&&y>c_&&y<d&&enPoli(x,y,reales[i]))return localReal[i]?localReal[i].y-.9+altoR(i):alturaTerreno((a+b)/2,(c_+d)/2)+altoR(i)}return null}
/* Dentro de una sala y por debajo del cielo raso */
const bajoTecho=(x,y,alt)=>{const L=localEn(x,y);return L&&(L.ruina||alt<L.y+altoTecho(L)-3)?L:null},macizo=(x,y,alt=alturaP())=>choca(x,y,true)||!!localEn(x,y)&&!bajoTecho(x,y,alt);
const alturaP=()=>pisoEn(p.x,p.y,p)+salto;
/* ¿Cabe el jugador aquí, a la altura a la que va? Encima de un techo sí. */
function cabeP(x,y,r=RADIO_JUGADOR,s=salto>2,alt=alturaP()){for(const [a,b] of[[0,0],[r,0],[-r,0],[0,r],[0,-r]]){const X=x+a,Y=y+b;if(!dentro(X,Y))return false;const L=localEn(X,Y);if(choca(X,Y,s)||L&&!bajoTecho(X,Y,alt)&&!L.ruina){const h=techoEn(X,Y);if(h===null||alt<h-2.4)return false}}return true}
/* Lo que sostiene los pies, medido desde el suelo */
function apoyoP(){const h=macizo(p.x,p.y)?techoEn(p.x,p.y):null;if(h!==null&&alturaP()>h-3)return h-pisoEn(p.x,p.y,p);return libre(p.x,p.y,RADIO_JUGADOR)||salto<3&&p.firme!==false&&!vy?0:libre(p.x,p.y,RADIO_JUGADOR,true)?6:0}
/* Al caer pegado a una pared, la pared lo empuja hacia afuera */
function despegar(){if(cabeP(p.x,p.y))return;const L0=macizo(p.x,p.y)?null:bajoTecho(p.x,p.y,alturaP());let nx=0,ny=0;for(let i=0;i<8;i++){const a=i*.7854,X=p.x+Math.cos(a)*4,Y=p.y+Math.sin(a)*4;/* el interior de una casa no cuenta como salida */if(!choca(X,Y,true)&&bajoTecho(X,Y,alturaP())===L0){nx+=Math.cos(a);ny+=Math.sin(a)}}const l=Math.hypot(nx,ny);if(l>.1){p.x+=nx/l*.7;p.y+=ny/l*.7}}
/* ¿Una bala a esa altura choca con lo que hay ahí? Por encima de los techos pasa. */
function tapaBala(x,y,z_,piso){const L=localEn(x,z_);if(L&&L.pl&&y>L.y+4&&y<L.y+altoTecho(L)){/* dentro del edificio: muros de esa planta y las losas, salvo por el hueco de la escalera */const k_=plantaA_(L,y),q=L.pl[k_],[u,v]=enLocal(L,x,z_);if(y>L.y+q.y+q.alto)return!L.esc.some(s=>{const [a,b,c_,d]=huellaEsc(s);return s.k==k_&&u>a&&u<b&&v>c_&&v<d});for(const m of k_?q.muros:L.muros)if(!(m[2]<=.51||m[3]<=.51)&&Math.abs(u-m[0])<m[2]/2&&Math.abs(v-m[1])<m[3]/2)return!(k_&&v>-1.7&&(L.vanos||[]).some(w=>w[0]==k_&&Math.abs(u-w[1])<w[3]/2&&y>L.y-L.piso+w[2]&&y<L.y-L.piso+w[2]+w[4]));return false}if(L&&!L.ruina&&y>L.y+L.techo-L.piso)return y<techoEn(x,z_);if(!choca(x,z_,y>piso+7,true))return false;const h=y>piso+20?techoEn(x,z_):null;return h!==null?y<h:y<piso+38}
/* --- Saltar por encima y trepar --- */
function intentarTrepar(){let [dx,dy]=direccionPedida();const l=Math.hypot(dx,dy);if(l>.1){dx/=l;dy/=l}else{const a=enIso()?heroeR:th;dx=Math.sin(a);dy=Math.cos(a)}
 const alt=alturaP();let s=0;for(let q=3;q<=8;q+=.5)if(!cabeP(p.x+dx*q,p.y+dy*q,.4,false,alt)){s=q;break}if(!s)return false;let e_=.6;while(e_<1.7&&!macizo(p.x+dx*(s+e_),p.y+dy*(s+e_),alt))e_+=.5;const X=p.x+dx*(s+e_),Y=p.y+dy*(s+e_);
 if(!macizo(X,Y,alt)){/* bajo: lo salva de un envión, o se sube si es muy ancho */let lim=s;while(lim<s+18&&!choca(p.x+dx*lim,p.y+dy*lim,true))lim+=.4;/* nunca más allá del primer muro */for(let q=s+3;q<=Math.min(s+15,lim-1.5);q+=1){const x=p.x+dx*q,y=p.y+dy*q;if(cabeP(x,y,RADIO_JUGADOR,false,alt)&&!chocaAuto(x,y,1.6)){if(!gastar(8,4))return false;empezarSalva('salta',x,y,pisoEn(x,y),26+q*.5|0,dx,dy);return true}if(!libre(x,y,1,true))break}
  if(lim<s+3.4||!gastar(9,4))return false;empezarSalva('sube',p.x+dx*(s+2.6),p.y+dy*(s+2.6),pisoEn(p.x+dx*(s+2.6),p.y+dy*(s+2.6))+6,30,dx,dy);return true}
 const h=techoEn(X,Y);if(h===null||h<alt+4||bajoTecho(p.x,p.y,alt))return false;if(p.cansa||resistencia()<14){aviso='Sin aliento para trepar';avisoT=60;return true}
 const [nx,ny]=normalMuro(X,Y,(x,y)=>macizo(x,y,1e9));if(nx||ny){dx=-nx;dy=-ny}p.trepa={dx,dy,n:0,f:0,x:p.x,y:p.y};p.post=0;recargando=0;vy=0;p.firme=true;sonar('ropa');return true}
function empezarSalva(tipo,x,y,alt,T,dx,dy){p.salva={tipo,x0:p.x,y0:p.y,a0:alturaP(),x1:x,y1:y,a1:alt,n:0,T,r:Math.atan2(dx,dy),dx,dy,lado:Math.random()<.5?1:-1};p.trepa=null;p.post=0;p.barre=null;vy=0;recargando=0;sonar('ropa')}
function avanzarSalva(){const g=p.salva;g.n++;const f=Math.min(1,g.n/g.T),s=f*f*(3-2*f),corona=g.tipo!='salta';p.vx=g.dx*.4;p.vy=g.dy*.4;
 /* primero sube y después avanza */const q=corona?Math.max(0,Math.min(1,(f-.42)/.5)):s,h=corona?Math.min(1,f/.62):f;p.x=g.x0+(g.x1-g.x0)*q*(corona?q*(3-2*q)/Math.max(q,1e-6):1);p.y=g.y0+(g.y1-g.y0)*q*(corona?q*(3-2*q)/Math.max(q,1e-6):1);
 const alt=corona?g.a0+(g.a1-g.a0)*h*h*(3-2*h):g.a0+(g.a1-g.a0)*s+Math.sin(f*Math.PI)*4.6;salto=Math.max(0,alt-pisoEn(p.x,p.y,p));if(f>=1){p.salva=null;vy=0;p.vx=g.dx*(corona?.15:.7);p.vy=g.dy*(corona?.15:.7);p.firme=true;salto=apoyoP();polvareda(p.x,p.y,3,.5)}}
function soltarPared(imp){const g=p.trepa;p.trepa=null;p.firme=false;vy=imp?.45:-.01;p.vx=-g.dx*(imp?.95:.25);p.vy=-g.dy*(imp?.95:.25)}
function avanzarTrepa(){const g=p.trepa,[,,av,lat]=direccionPedida(),sube_=av>.1||k[' ']?1:av<-.1?-1:0;g.n++;let X=p.x+g.dx*4.4,Y=p.y+g.dy*4.4;
 /* pegado al muro, a un brazo de distancia */{const d=macizo(p.x+g.dx*3,p.y+g.dy*3,1e9)?-.12:macizo(X,Y,1e9)?0:.2;if(cabeP(p.x+g.dx*d,p.y+g.dy*d,1,true)){p.x+=g.dx*d;p.y+=g.dy*d}}
 if(lat){const x=p.x-g.dy*-lat*-.16,y=p.y+g.dx*-lat*-.16,h=techoEn(x+g.dx*4.4,y+g.dy*4.4);if(h!==null&&cabeP(x,y,1.6,true)){p.x=x;p.y=y;g.f+=.09}}X=p.x+g.dx*4.4;Y=p.y+g.dy*4.4;p.vx=p.vy=0;
 const h=techoEn(X,Y);if(h===null){if(g.n>20)soltarPared(false);return}
 if(!gastar(sube_>0?.24:.07)||p.cansa){aviso='¡Se te acabaron las fuerzas!';avisoT=70;soltarPared(false);return}
 const v=sube_>0?.3:sube_<0?-.42:0;salto+=v;g.f+=Math.abs(v)*.42;if(sube_&&g.n%16==0){sonar('ropa');if(Math.random()<.5)polvareda(X,Y,1,.4)}
 if(salto<=0){salto=0;p.trepa=null;p.firme=true;return}
 if(alturaP()>h-6.4){const x=p.x+g.dx*8.4,y=p.y+g.dy*8.4,q=techoEn(x,y);if(q!==null)empezarSalva('corona',x,y,q,40,g.dx,g.dy);else soltarPared(false)}}
/* --- Esquivar --- Corriendo o caminando rueda sobre el hombro; apuntando da un paso lateral; quieto salta atrás; tendido gira sobre el suelo. */
const T_ESQ={rueda:34,paso:20,giro:26};
const esquivando=()=>{if(!voltereta||!p.esq)return false;const f=1-voltereta/p.esq.T;return f>.06&&f<(p.esq.tipo=='rueda'?.76:.7)};
function esquivar(){if(act&&act.boton)return;if(incapaz()||!pausa&&forcejear())return;if(p.trepa){soltarPared(true);return}if(pausa||modo!=0||p.moto||p.entra||p.nada||p.salva||voltereta>0||enfriaV>0||p.firme===false||p.tumbado>0)return;
 if(p.cansa||!gastar(p.post==2?10:16,6)){aviso='Estás sin aliento';avisoT=50;return}
 const [dx,dy]=direccionPedida(),l=Math.hypot(dx,dy),a0=enIso()?heroeR:th,quieto=l<.1,tipo=(p.bajo||0)>1.5?'giro':quieto||apunta?'paso':'rueda';p.vdx=quieto?-Math.sin(a0):dx/l;p.vdy=quieto?-Math.cos(a0):dy/l;let lado=Math.sign(p.vdx*-Math.cos(th)+p.vdy*Math.sin(th))||1;
 if(tipo=='giro'){p.vdx=-Math.cos(th)*lado;p.vdy=Math.sin(th)*lado}const T=T_ESQ[tipo];p.esq={tipo,T,lado,ang:Math.atan2(p.vdx,p.vdy),post:p.post||0};voltereta=T;enfriaV=T+14;p.barre=null;if(tipo=='rueda')p.post=0;
 polvareda(p.x,p.y,tipo=='paso'?3:6,.8);sonar('machete');
 /* esquiva justa: el zarpazo ya venía */const e=z.find(e=>(e.ataca>4||e.salta>0)&&!(e.caido>0)&&Math.hypot(e.x-p.x,e.y-p.y)<14);if(e){p.est=Math.min(100,p.est+16);if(e.salta>0){e.salta=0;e.caido=e.caidoT=100;e.caeA=1}else e.susto=34;aviso='¡Justo a tiempo!';avisoT=45;pausaGolpe(3)}esquivaPelea()}
/* Impulso: empuja, rueda y se frena al incorporarse */
function impulsoEsquiva(){const q=p.esq||{tipo:'rueda',T:34},f=1-voltereta/q.T,v=q.tipo=='rueda'?f<.14?.75:f<.42?1.5:f<.8?1.08:.55:q.tipo=='paso'?f<.55?1.35*(1-f*.7):.2:.8*Math.sin(Math.min(1,f*1.1)*Math.PI);p.vx+=(p.vdx*v-p.vx)*.5;p.vy+=(p.vdy*v-p.vy)*.5;
 if(q.tipo=='rueda'){if(voltereta%4==0&&f<.8)estela(heroe,'#ff8a3a',10,.16);const n=q.T-voltereta;if(n==14)polvareda(p.x,p.y,6,.8);if(n==15)sonar('ropa')}if(--voltereta==0)polvareda(p.x,p.y,3,.5)}
function impulsoBarrida(){/* cuesta abajo la barrida se alarga; cuesta arriba muere pronto */const g=p.barre,pe=pendienteEn(p.x,p.y,g.x,g.y);g.f=(g.f||0)+(1+Math.max(-.6,Math.min(.8,pe*1.6)))/32;g.n++;const f=g.f,v=(g.v||1.42)*(1-f)+.3*f;{const [dx,dy]=direccionPedida();g.x+=dx*.02;g.y+=dy*.02;const l=Math.hypot(g.x,g.y)||1;g.x/=l;g.y/=l}p.vx=g.x*v;p.vy=g.y*v;if(g.n%3==0)polvareda(p.x,p.y,2,.6);if(g.n<20)for(const e of z)if(!(e.caido>0)&&Math.hypot(e.x-p.x,e.y-p.y)<6){e.caido=e.caidoT=110;e.caeA=1;e.kx=g.x*.8;e.ky=g.y*.8;sonar('choque',e.x,e.y)}if(f>=1||!k.shift&&f>.5)p.barre=null}
const ocupado=()=>voltereta>0||p.preso>0||!!p.trepa||!!p.salva;

/* ==== Poses ==== */
const _qP=new THREE.Quaternion(),_qR=new THREE.Quaternion(),_eP=new THREE.Euler(0,0,0,'YXZ'),_vP=new THREE.Vector3();
/* Coloca al héroe girando alrededor de la cadera, no de los pies */
function pivotar(hx,hy,hz,alt,yaw,pitch,roll=0,eje=0,o=heroe){_eP.set(pitch,yaw,roll);_qP.setFromEuler(_eP);if(eje)_qP.multiply(_qR.setFromAxisAngle(_vP.set(0,1,0),eje));o.quaternion.copy(_qP);const esc=o.userData.escala;_vP.set(0,CADERA_Y*esc,0).applyQuaternion(_qP);o.position.set(hx-_vP.x,hy+alt-_vP.y,hz-_vP.z)}
/* Pierna por ley de cosenos: el pie queda "baja" por debajo de la cadera y "adel" por delante */
function ponerPie(g,baja,adel,abre=0){const art=g.userData.art,A=Math.abs(art.position.y),B=CADERA_Y-A,l=Math.max(6,Math.min(A+B-.05,Math.hypot(baja,adel))),a=Math.acos(Math.max(-1,Math.min(1,(A*A+l*l-B*B)/(2*A*l)))),b=Math.PI-Math.acos(Math.max(-1,Math.min(1,(A*A+B*B-l*l)/(2*A*B))));g.rotation.set(-Math.atan2(adel,baja)-a,0,abre);art.rotation.x=b}
/* Cuadros clave: [t,[altura de cadera, cabeceo, ladeo, torso, cabeza, muslo i, rodilla i, muslo d, rodilla d, brazo i, codo i, brazo d, codo d, abre brazos, abre piernas]] */
function cuadrosClave(l,f){let i=0;while(i<l.length-2&&f>l[i+1][0])i++;const [a,A]=l[i],[b,B]=l[i+1],u=Math.max(0,Math.min(1,(f-a)/(b-a))),s=u*u*(3-2*u);return A.map((v,j)=>v+(B[j]-v)*s)}
const POSE_RUEDA=[[0,[4.25,0,0,.1,0,.1,.2,-.2,.2,-.3,-.4,-.3,-.4,.1,.05]],[.13,[3.1,.4,0,.5,-.3,-1.1,1.7,-.2,1.2,-1.3,-.6,-1.2,-.6,.12,.06]],[.28,[3.7,1.2,.15,.2,-.6,.25,.35,.55,.5,-2.6,-.25,-2.7,-.2,.16,.1]],[.4,[2.7,2.2,.4,.85,.7,-.8,1.1,-.5,1.3,-2.3,-1.2,-2.1,-1.3,.32,.12]],[.56,[1.75,3.65,.45,1.1,.85,-2,2.25,-1.8,2.2,-1.4,-1.7,-1.4,-1.7,.3,.16]],[.72,[2.05,5.1,.22,.95,.45,-2,2.35,-1.5,2.1,-1.1,-1.1,-1,-1.1,.22,.12]],[.87,[2.75,6.12,.04,.5,-.1,-1.55,2,-.15,1.7,-.7,-.8,-.5,-.8,.12,.06]],[1,[4.25,6.283,0,.1,0,.1,.2,-.2,.2,-.3,-.4,-.3,-.4,.1,.05]]];
const POSE_SALTA=[[0,[4.25,.05,0,.15,0,-.5,.6,.3,.5,-.6,-.6,-.6,-.6,.1,.03]],[.22,[3.9,.3,0,.55,-.3,-.9,1.3,.3,.7,-1.15,-.1,-1.15,-.1,.12,.05]],[.5,[4.3,.35,.55,.35,-.25,-1.5,1.7,-1.35,1.55,-.7,-.1,-1.3,-.5,.3,.2]],[.78,[4,.1,.12,.2,0,-.9,.5,-.3,1.1,-.2,-.5,-.8,-.5,.3,.05]],[1,[4.2,0,0,.15,0,-.2,.35,.3,.4,-.3,-.4,-.3,-.4,.1,.03]]];
const POSE_CORONA=[[0,[4.25,0,0,.05,-.4,-.2,.6,-.6,1.2,-2.9,-.25,-2.9,-.25,.06,.05]],[.35,[4.1,.12,0,.35,-.35,-.4,1.1,-.9,1.4,-2,-.95,-2,-.95,.25,.08]],[.62,[3.7,.5,0,.7,-.3,-2,2.1,-.3,.9,-1.05,-.15,-1.05,-.15,.2,.1]],[.84,[3,.2,0,.55,-.1,-1.6,1.9,-.5,1.7,-.7,-.6,-.6,-.6,.12,.06]],[1,[4.25,0,0,.08,0,0,.1,0,.1,-.2,-.3,-.2,-.3,.08,.04]]];
function aplicarClave(u,e,q,hx,hy,hz,yaw,lado=1,o=heroe){pivotar(hx,hy,hz,q[0]*u.escala/.17,yaw,q[1],q[2]*lado,0,o);u.tronco.rotation.set(q[3],0,0);u.tronco.position.y=CADERA_Y;u.cabeza.rotation.set(q[4],0,0);const I=lado>0?0:2,D=2-I;e[I].rotation.set(q[5],0,I?q[14]:-q[14]);e[I].userData.art.rotation.x=q[6];e[D].rotation.set(q[7],0,D?q[14]:-q[14]);e[D].userData.art.rotation.x=q[8];e[I+1].rotation.set(q[9],0,I?q[13]:-q[13]);e[I+1].userData.art.rotation.set(q[10],0,0);e[D+1].rotation.set(q[11],0,D?q[13]:-q[13]);e[D+1].userData.art.rotation.set(q[12],0,0)}
/* Poses que mandan sobre todo el cuerpo. Devuelve true si se encargó. */
function posarCuerpo(hx,hy,hz){const u=heroe.userData,e=u.ext,m=enMano[p.arma];
 if(p.salva){const g=p.salva,f=Math.min(1,(g.n+alfa)/g.T);heroeR=g.r;aplicarClave(u,e,cuadrosClave(g.tipo=='salta'?POSE_SALTA:POSE_CORONA,g.tipo=='sube'?.3+f*.7:f),hx,hy,hz,g.r,g.lado);m.visible=g.tipo=='salta';return true}
 if(p.trepa){const g=p.trepa,F=g.f,s=Math.sin(F),c_=Math.cos(F);heroeR=lerpAng(heroeR,Math.atan2(g.dx,g.dy),.3);pivotar(hx,hy,hz,(4.25+Math.abs(s)*.25)*u.escala/.17,heroeR,-.07,s*.07);u.tronco.rotation.set(.1,s*.14,0);u.cabeza.rotation.set(-.5,s*.2,0);
  for(const [i,q] of[[1,s],[3,-s]]){e[i].rotation.set(-2.35-q*.6,0,i==1?-.16:.16);e[i].userData.art.rotation.set(-.75+q*.6,0,0)}for(const [i,q] of[[0,-s],[2,s]]){ponerPie(e[i],16.5-q*5,5.5,i?.16:-.16)}m.visible=false;return true}
 if(voltereta>0&&p.esq){const q=p.esq,f=Math.max(0,Math.min(1,1-(voltereta-alfa)/q.T));if(q.tipo=='rueda'){heroeR=q.ang;aplicarClave(u,e,cuadrosClave(POSE_RUEDA,f),hx,hy,hz,q.ang,1);return true}
  if(q.tipo=='giro'){pivotar(hx,hy,hz,1.35+Math.sin(f*Math.PI)*.5,heroeR,1.5,0,-f*Math.PI*2*q.lado);u.tronco.rotation.set(0,0,0);u.cabeza.rotation.set(-.2,0,0);for(const i of[0,2]){e[i].rotation.set(-.12,0,i?.05:-.05);e[i].userData.art.rotation.x=.2}for(const i of[1,3]){e[i].rotation.set(-.5,0,i==1?.25:-.25);e[i].userData.art.rotation.set(-1.9,0,0)}return true}}
 if(p.barre){const f=Math.min(1,p.barre.f||0),s=Math.min(1,f*5)*Math.min(1,(1-f)*5);heroeR=Math.atan2(p.barre.x,p.barre.y);pivotar(hx,hy,hz,4.25-2.75*s,heroeR,-.75*s,.18*s);u.tronco.rotation.set(.35*s,.15*s,0);u.cabeza.rotation.set(.25*s,0,0);e[0].rotation.set(-.85*s,0,-.08);e[0].userData.art.rotation.x=.12;e[2].rotation.set(-1.25*s,0,.3*s);e[2].userData.art.rotation.x=1.9*s;e[3].rotation.set(.9*s,0,.5*s);e[3].userData.art.rotation.set(-.3,0,0);e[1].rotation.set(-1.15,0,.1);e[1].userData.art.rotation.set(-.5,0,0);return true}
 /* en el aire: encoge al subir y busca el suelo al caer; hacia agua honda, de cabeza */
 if(p.firme===false&&salto>.4){if(p.clava){const c_=Math.min(1,Math.max(0,.55-vy)*.75),T_=.5+c_*2.2;pivotar(hx,hy,hz,4.6,heroeR,T_,0);u.tronco.rotation.set(.1,0,0);u.cabeza.rotation.set(.1,0,0);for(const i of[1,3]){e[i].rotation.set(-3,0,i==1?.12:-.12);e[i].userData.art.rotation.set(-.05,0,0)}for(const i of[0,2]){e[i].rotation.set(.04,0,0);e[i].userData.art.rotation.x=.06}m.visible=false;return true}
  const s=Math.max(0,Math.min(1,(vy+.5)/1.2)),l=salto>14&&vy<-.9;e[0].rotation.x=-.35-.6*s;e[0].userData.art.rotation.x=.45+.85*s;e[2].rotation.x=.1+.25*s;e[2].userData.art.rotation.x=.3+.5*s;u.tronco.rotation.x=.12+.14*s;for(const i of[1,3])e[i].rotation.z=(i==1?-1:1)*(l?1.3+Math.sin(T_caida()*14+i)*.35:.4+.35*(1-s))}
 return false}
const T_caida=()=>performance.now()/1000;
/* Agachado y tendido: baja la cadera y dobla las piernas; devuelve cuánto se inclinó el cuerpo, para que el arma siga al frente. */
const posarBajo=(hx,hy,hz)=>posarBajoDe(heroe,hx,hy,hz,agachadoN(),tendidoP(),Math.min(1,Math.hypot(p.vx,p.vy)*2.4),anda*.5,heroeR,salto<.5);
function posarBajoDe(o,hx,hy,hz,g,a,v,F,giro,suelo){if(g<=0)return 0;const u=o.userData,e=u.ext,esc=u.escala/.17,lean=.34*g*(1-a)-.3*a,H=25-9.5*g;
 /* la pendiente del suelo bajo el cuerpo tendido */const s=Math.sin(giro),c_=Math.cos(giro),pend=a>0&&suelo?Math.max(-.6,Math.min(.6,(pisoEn(hx+s*4,hz+c_*4)-pisoEn(hx-s*4,hz-c_*4))/8)):0,pitch=a*(1.46-Math.atan(pend));
 pivotar(hx-s*(1.2*g*(1-a)),hy,hz-c_*(1.2*g*(1-a)),(H*.17*(1-a)+(1.25+Math.abs(Math.sin(F))*.12*v)*a)*esc,giro,pitch,Math.sin(F)*.07*a*v,0,o);u.tronco.position.y=CADERA_Y;u.tronco.rotation.set(lean,0,0);u.cabeza.rotation.set(-lean*.7-a*.95,0,0);
 for(const [i,l] of[[0,-1],[2,1]]){const q=F+(l>0?Math.PI:0),paso_=Math.sin(q)*7*v,alza=Math.max(0,Math.cos(q))*3.4*v;ponerPie(e[i],H-alza,(l<0?5.5:-4.5)*(1-v*.6)+paso_+4*g,l*.1);if(a>0){const r=e[i].rotation,w=e[i].userData.art.rotation,t_=Math.max(0,Math.sin(q))*v;r.x+=(-.06-t_*.5-r.x)*a;r.z+=(l*(.2+t_*.55)-r.z)*a;w.x+=(.1+t_*1.1-w.x)*a}}
 return lean+pitch}
