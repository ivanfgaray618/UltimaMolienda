/* Física del jugador: aceleración y fricción, pendientes, agua, salto, aterrizaje y voltereta. */
let salto=0,vy=0,anda=0,voltereta=0,enfriaV=0,aplasta=0;
function saltar(){if(!pausa&&forcejear())return;if(!pausa&&modo==0&&!p.moto&&!p.entra&&!p.nada&&vy==0&&(salto<.1||salto==6)&&!p.tumbado){vy=.9;aplasta=-.12}}
function mover(o,dx,dy){const s=typeof p!='undefined'&&o===p&&salto>2,r=o===p?RADIO_JUGADOR:o.r_||3;let ok=true;const q=chocaAuto(o.x,o.y,1.6)?null:1;if(libre(o.x+dx,o.y,r,s)&&!(q&&chocaAuto(o.x+dx,o.y,1.6)))o.x+=dx;else ok=false;if(libre(o.x,o.y+dy,r,s)&&!(q&&chocaAuto(o.x,o.y+dy,1.6)))o.y+=dy;else ok=false;return ok}
function esquivar(){if(!pausa&&forcejear())return;if(pausa||modo!=0||p.moto||p.entra||p.nada||voltereta>0||enfriaV>0||salto>.5||p.tumbado)return;const [dx,dy]=direccionPedida(),l=Math.hypot(dx,dy);p.vdx=l>.1?dx/l:Math.sin(th);p.vdy=l>.1?dy/l:Math.cos(th);voltereta=20;enfriaV=46;polvareda(p.x,p.y,6,.9);sonar('machete')}
/* WASD o palanca táctil → dirección en el mundo. En isométrico es relativa a la pantalla. */
function direccionPedida(){let av=(k.w||k.arrowup?1:0)-(k.s||k.arrowdown?1:0),lat=(k.d||k.arrowright?1:0)-(k.a||k.arrowleft?1:0);
 if(toque){av=Math.max(-1,Math.min(1,(toque.y0-toque.y)/40));lat=Math.max(-1,Math.min(1,(toque.x-toque.x0)/40))}
 if(conMando&&!av&&!lat){av=p.moto?palanca.gas:-palanca.y;lat=palanca.x}
 const n=Math.max(1,Math.hypot(av,lat)),a=enIso()?giroIso+Math.PI:th,fx=Math.sin(a),fz=Math.cos(a);return[(fx*av-fz*lat)/n,(fz*av+fx*lat)/n,av,lat]}
function caminar(){
 if(p.entra){avanzarEntrada();if(p.entra||p.moto)return}if(p.sale>0){p.sale--;p.vx=p.vy=0;return}
 revisarAgua();const [dx,dy]=direccionPedida(),pide=Math.hypot(dx,dy),aire=salto>.05,agua_=enAgua(p.x,p.y),corre=k.shift&&!apunta&&pide>.1;
 if(p.nada)return nadar(dx,dy,pide);if(p.aire<100)p.aire=Math.min(100,p.aire+.7);
 if(p.agarre){p.vx=p.vy=0}
 else if(p.tumbado>0){p.tumbado--;p.vx*=.93;p.vy*=.93}
 else if(voltereta>0){const f=voltereta/20;p.vx=p.vdx*(1.05+f*.75);p.vy=p.vdy*(1.05+f*.75);if(voltereta%3==0)estela(heroe,'#ff8a3a',14,.3);if(--voltereta==0)polvareda(p.x,p.y,4,.6)}
 else{const m=pide>.1?Math.max(.62,Math.min(1.15,1-pendienteEn(p.x,p.y,dx/pide,dy/pide)*.75)):1,v=(apunta||p.robando?.32:corre?1.05:.6)*m*(agua_?.62:1)*(recargando?.85:1)*(1-(armaActual().peso||0)),q=aire?.045:pide>.1?.16:.24;p.vx+=(dx*v-p.vx)*q;p.vy+=(dy*v-p.vy)*q}
 if(enfriaV>0)enfriaV--;const x0=p.x,y0=p.y,suelo0=pisoEn(x0,y0),ok=mover(p,p.vx,p.vy);if(!ok){p.vx=p.x-x0;p.vy=p.y-y0}/* desnivel brusco (un puente, un muro): se cae en vez de aparecer abajo */{const baja=suelo0-pisoEn(p.x,p.y);if(baja>2.5){salto+=baja;p.psalto=(p.psalto||0)+baja;if(!vy)vy=-.01}else if(baja<-2.5&&salto>0)salto=Math.max(0,salto+baja)}const paso_=Math.hypot(p.x-x0,p.y-y0);const antesP=Math.floor(anda*.35/Math.PI);anda+=paso_;
 if(Math.floor(anda*.35/Math.PI)!=antesP&&!aire){if(agua_)for(let i=0;i<7;i++)humos.echar(p.x,pisoEn(p.x,p.y)+2,p.y,{vx:azarE(-.2,.2),vy:azarE(.15,.4),vz:azarE(-.2,.2),color:'#9fc0c4',tam:.8,vida:22,grav:.035,alfa:.55});else if(corre)polvareda(p.x,p.y,2,.55);if(corre)ruidoCerca(110)}
 if(vy||salto){vy-=.06;salto+=vy;const piso=libre(p.x,p.y,RADIO_JUGADOR)?0:6;if(vy<0&&salto<=piso){const imp=-vy;salto=piso;vy=0;aplasta=Math.min(.3,imp*.24);if(imp>.6){polvareda(p.x,p.y,6,.8);if(imp>1)sacudir(.12);if(imp>1.35)lastimar((imp-1.35)*45)}}}
 aplasta*=.82}
function lastimar(d){if(voltereta>6)return;p.h-=d;dolor=Math.max(dolor,Math.min(24,10+d*3));if(d>5)sacudir(Math.min(.6,d*.025))}
