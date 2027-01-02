/* Física del jugador: aceleración y fricción, pendientes, agua, salto, aterrizaje y voltereta. */
let salto=0,vy=0,anda=0,voltereta=0,enfriaV=0,aplasta=0;
function saltar(){if(act&&act.boton)return;if(act&&act.mueve&&act.sinArmas&&!pausa&&(act.id=='tenis'||act.fase=='apunta')){act.clic();return}if(incapaz()||!pausa&&forcejear())return;if(pausa||modo!=0||p.moto||p.entra||p.nada||p.tumbado>0||ocupado()||p.firme===false||vy)return;if(p.barre){/* cancelar la barrida con un salto conserva el envión */p.barre=null;p.post=0;gastar(5);vy=.82;p.firme=false;aplasta=-.12;return}if(p.post){p.post=0;return}if(intentarTrepar())return;gastar(5);vy=.9;p.firme=false;aplasta=-.12}
function mover(o,dx,dy){const antes=plantaA;plantaA=o.pl||0;const r=mover_(o,dx,dy);seguirPlanta(o);plantaA=o===p?p.pl||0:antes;return r}
function mover_(o,dx,dy){const s=typeof p!='undefined'&&o===p&&salto>2,r=o===p?RADIO_JUGADOR:o.r_||3,li=typeof p!='undefined'&&o===p?(x,y)=>cabeP(x,y,r,s):(x,y)=>libre(x,y,r,s);const al_=o===p?salto:0;let ok=true;const q=chocaAuto(o.x,o.y,1.6)?null:1;if(li(o.x+dx,o.y)&&!corteA(o,o.x+dx,o.y,al_)&&!(q&&chocaAuto(o.x+dx,o.y,1.6)))o.x+=dx;else ok=false;if(li(o.x,o.y+dy)&&!corteA(o,o.x,o.y+dy,al_)&&!(q&&chocaAuto(o.x,o.y+dy,1.6)))o.y+=dy;else ok=false;return ok}
/* WASD o palanca táctil → dirección en el mundo. En isométrico es relativa a la pantalla. */
function direccionPedida(){let av=(k.w||k.arrowup?1:0)-(k.s||k.arrowdown?1:0),lat=(k.d||k.arrowright?1:0)-(k.a||k.arrowleft?1:0);
 if(toque){av=Math.max(-1,Math.min(1,(toque.y0-toque.y)/40));lat=Math.max(-1,Math.min(1,(toque.x-toque.x0)/40))}
 if(conMando&&!av&&!lat){av=p.moto?palanca.gas:-palanca.y;lat=palanca.x}
 const n=Math.max(1,Math.hypot(av,lat)),a=enIso()?giroIso+Math.PI:th,fx=Math.sin(a),fz=Math.cos(a);return[(fx*av-fz*lat)/n,(fz*av+fx*lat)/n,av,lat]}
/* A una casa solo se entra por sus puertas. Se compara en qué sala se está antes y después del paso: si cambió sin cruzar un vano
   (saltando contra la pared, resbalando del alero, rodando), el paso se deshace y el cuerpo queda afuera. */
const salaDe=(x,y,alt)=>{const L=bajoTecho(x,y,alt);return L&&!L.ruina&&!(L.portico&&enLocal(L,x,y)[1]>L.portico)?L:null};
function cruzaVano(L,x0,y0,x1,y1){const q=enLocal(L,x0,y0),r=enLocal(L,x1,y1),ok=(x,w,z_)=>[q,r].some(([u,v])=>Math.abs(u-x)<w/2+.6&&Math.abs(v-z_)<5);return L.puertas.some(o=>ok(o.x,o.w||6,o.z))||(L.huecosF||[]).some(h=>ok(h[0],h[1],0))}
function caminar(){const x0=p.x,y0=p.y,a0=alturaP(),A=salaDe(x0,y0,a0);caminar_();if(p.moto||p.nada||p.entra)return;const B=salaDe(p.x,p.y,alturaP());if(A===B||Math.hypot(p.x-x0,p.y-y0)>6)return;if(!B&&(p.pl||salto<1))return;if(cruzaVano(B||A,x0,y0,p.x,p.y))return;
 if(B){p.salva=p.trepa=null;voltereta=0;const h=techoEn(p.x,p.y);/* venía por encima del techo: se queda arriba */if(h!==null&&a0>h-5&&macizo(p.x,p.y,h+1)){salto=h-pisoEn(p.x,p.y,p);vy=0;p.firme=true;return}
  p.x=x0;p.y=y0;p.vx=p.vy=0;if(salaDe(x0,y0,alturaP()))/* ya estaba metido en el muro: sale por el lado más cercano */expulsar(B)}else{p.x=x0;p.y=y0;p.vx=p.vy=0}}
function expulsar(L){const [u,v]=enLocal(L,p.x,p.y),w=L.w/2,l=[[w-u,w+3,v],[u+w,-w-3,v],[-v,u,3],[v+L.d,u,-L.d-3]].sort((a,b)=>a[0]-b[0]);for(const q of l){const [x,y]=deLocal(L,q[1],q[2]);if(libre(x,y,1,true)&&!salaDe(x,y,alturaP())){p.x+=(x-p.x)*.5;p.y+=(y-p.y)*.5;if(salaDe(p.x,p.y,alturaP())){p.x=x;p.y=y}return}}}
function caminar_(){if(enVictoria){p.vx=p.vy=0;return}
 if(p.entra){avanzarEntrada();if(p.entra||p.moto)return}if(p.sale>0){p.sale--;p.vx=p.vy=0;return}
 revisarAgua();const [dx,dy]=direccionPedida(),pide=Math.hypot(dx,dy),aire=p.firme===false,agua_=enAgua(p.x,p.y)&&salto<4,dispara_=(fuego||tiro)&&!armaActual().cuerpo&&!enIso(),corre=k.shift&&!apunta&&!dispara_&&pide>.1&&!p.cansa;avanzarPostura();avanzarBrio();avanzarCarrera_(corre,aire);
 if(p.nada){p.firme=true;return nadar(dx,dy,pide)}p.clava=aire&&salto>7&&aguaEn(p.x+p.vx*8,p.y+p.vy*8)>PECHO;if(p.salva){avanzarSalva();return}if(p.trepa){avanzarTrepa();return}if(corre&&p.post==1&&!p.barre)p.post=0;if(corre&&!voltereta&&!aire&&!p.barre)gastar(.13);else if(!voltereta&&!aire)recuperar();if(p.aire<100)p.aire=Math.min(100,p.aire+.7);
 if(p.agarre){p.vx=p.vy=0}
 else if(p.tumbado>0){p.tumbado--;p.vx*=.93;p.vy*=.93}
 else if(voltereta>0)impulsoEsquiva();
 else if(p.barre)impulsoBarrida();
 else{const m=pide>.1?Math.max(.62,Math.min(1.15,1-pendienteEn(p.x,p.y,dx/pide,dy/pide)*.75)):1,v=(apunta||p.robando?.32:corre&&!p.post?(p.tac>0?1.32:1.05):.62*paso_L())*(p.brio>0?1.09:1)*(1-.36*agachadoN())*(1-.58*tendidoP())*(aire?1.1:1)*m*(agua_?.62:1)*(recargando?.85:1)*(p.lento>0?.55:1)*(p.derribado?.7:1)*(p.cansa?.82:1)*(1-(armaActual().peso||0)),q=aire?.045:pide>.1?.19:.27;p.vx+=(dx*v-p.vx)*q;p.vy+=(dy*v-p.vy)*q}
 if(enfriaV>0)enfriaV--;const x0=p.x,y0=p.y,suelo0=pisoEn(x0,y0,p),ok=mover(p,p.vx,p.vy);if(!ok){p.vx=p.x-x0;p.vy=p.y-y0}/* desnivel brusco (un puente, un muro): se cae en vez de aparecer abajo */{const baja=suelo0-pisoEn(p.x,p.y,p);if(baja>2.5){salto+=baja;p.psalto=(p.psalto||0)+baja;if(!vy)vy=-.01}else if(baja<-2.5&&salto>0)salto=Math.max(0,salto+baja)}const paso_=Math.hypot(p.x-x0,p.y-y0);const antesP=Math.floor(anda*.35/Math.PI);anda+=paso_;
 if(Math.floor(anda*.35/Math.PI)!=antesP&&!aire){if(agua_)for(let i=0;i<7;i++)humos.echar(p.x,pisoEn(p.x,p.y,p)+2,p.y,{vx:azarE(-.2,.2),vy:azarE(.15,.4),vz:azarE(-.2,.2),color:'#9fc0c4',tam:.8,vida:22,grav:.035,alfa:.55});else if(corre&&!p.post)polvareda(p.x,p.y,2,.55);if(corre&&!p.post)ruidoCerca(110)}
 if(vy||salto){const firme=p.firme!==false&&!vy,piso0=apoyoP();if(firme&&piso0>0&&Math.abs(piso0-salto)<2.6){/* camina sobre un techo inclinado sin despegarse */salto=piso0}else{p.firme=false;vy-=.06;salto+=vy;despegar();const piso=apoyoP();if(vy<0&&salto<=piso){const imp=-vy;salto=piso;vy=0;p.firme=true;aplasta=Math.min(.3,imp*.24);if(imp>.6){polvareda(p.x,p.y,6,.8);if(imp>1)sacudir(.12);
  /* caer rodando quita casi todo el golpe */if(imp>1.35){const rueda=k.c&&!p.cansa&&gastar(14,4);if(rueda){enfriaV=0;const l=Math.hypot(p.vx,p.vy);p.vdx=l>.1?p.vx/l:Math.sin(th);p.vdy=l>.1?p.vy/l:Math.cos(th);p.esq={tipo:'rueda',T:34,lado:1,ang:Math.atan2(p.vdx,p.vdy),post:0};voltereta=30;enfriaV=40}lastimar((imp-1.35)*(rueda?12:45),true)}}}}}else p.firme=true;
 aplasta*=.82}
function lastimar(d,caida){if(!caida&&esquivando()||p.fuera||p.sinDano>0)return;if(p.derribado){p.derribado.h-=d;dolor=14;return}if(p.escudo>0&&!caida){const q=Math.min(p.escudo,d);p.escudo-=q;d-=q}p.h-=d;dolor=Math.max(dolor,Math.min(24,10+d*3));if(d>5)sacudir(Math.min(.6,d*.025))}
