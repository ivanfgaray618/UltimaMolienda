let antes=0,cadera=0,borde=0,alza=0,apunta=false,boton=false,anda=0;
let civ=[],modo=0,sube=0,balasR=0,salvados=0;
const mundo=(lx,lz)=>[CI[0]+lx*cs+lz*sn,CI[1]-lx*sn+lz*cs];
const ruta=[[-44,70,0],[-44,96,36],[-32,96,36],[-32,72,72],[-33,84,130]];
const alPie=()=>{const [x,y]=mundo(-44,66);return Math.hypot(p.x-x,p.y-y)<14};
function accion(){if(pausa)return;
 if(modo==0&&alPie()){modo=1;sube=0;return}
 if(modo==2){modo=0;civ=[];z=[];[p.x,p.y]=mundo(-38,42);p.alt=0;incl=-.07;th=.47+Math.PI}}
function oleada(){civ=[];z=[];salvados=0;balasR=30;
 for(let i=0;i<6;i++){const [x,y]=mundo(-90+i*30,260+Math.random()*60);civ.push({x,y,r:0,civil:true,sin:[],h:1})}
 for(let i=0;i<9;i++){const [x,y]=mundo((i%2?1:-1)*(120+Math.random()*90),170+Math.random()*190);z.push({x,y,v:.8+Math.random()*.4,h:6,sin:[false,false,false,false]})}}
function campanario(){apunta=!!(derecho||k.f||boton);recarga--;cadera--;avisoT--;for(const b of balas)b.n--;balas=balas.filter(b=>b.n>0);
 if(fuego||tiro){tiro=false;if(recarga<=0&&balasR>0){balasR--;recarga=45;const r=impacto(apunta?0:.05),e=r.e;aviso='¡Descachado!';avisoT=50;
  if(e&&e.civil){civ=civ.filter(q=>q!==e);aviso='¡Le diste a un civil!'}else if(e){herir(e);e.h-=r.parte=='cabeza'?6:3;if(r.limbo!==undefined)e.sin[r.limbo]=true;aviso=e.h<=0?'Zombi abatido':'Herido'}
  balas.push({x:r.punto.x,y:r.punto.z,alt:r.punto.y,n:14,de:modo==2?C.position.clone().add(new THREE.Vector3(0,-1.5,0)):new THREE.Vector3(p.x-Math.cos(th)*2.4,alturaTerreno(p.x,p.y)+salto+6.5,p.y+Math.sin(th)*2.4)})}}
 z=z.filter(e=>e.h>0);const [mx,my]=mundo(0,115);
 for(const q of civ){const d=Math.hypot(mx-q.x,my-q.y),dx=(mx-q.x)/d,dy=(my-q.y)/d;q.x+=dx*.2;q.y+=dy*.2;q.r=Math.atan2(dx,dy);if(d<6){q.fuera=true;salvados++}}
 for(const e of z){let o,d=1e9;for(const q of civ){const a=Math.hypot(q.x-e.x,q.y-e.y);if(a<d){d=a;o=q}}if(!o)break;
  const s=e.v*.27*((e.sin[0]?.6:1)*(e.sin[2]?.6:1));e.x+=(o.x-e.x)/d*s;e.y+=(o.y-e.y)/d*s;if(d<5){o.fuera=true;aviso='Atraparon a un civil';avisoT=60}}
 civ=civ.filter(q=>!q.fuera);
 if(!civ.length){const n=salvados;p.m+=n*5;modo=2;z=[];decir('Fin de la oleada','Salvaste a '+n+' de 6 civiles. Ganas '+n*5+' balas para tu pistola.',[['Bajar',accion],['Otra oleada',oleada]])}}
let dolor=0;
function paso(){t++;if(dolor>0)dolor--;
 if(modo==1){sube+=1/45;const i=Math.min(3,sube|0),f=Math.min(1,sube-i),a=ruta[i],b=ruta[i+1];[p.x,p.y]=mundo(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f);p.alt=alturaTerreno(p.x,p.y)+a[2]+(b[2]-a[2])*f;anda+=.8;
  if(sube>=4){modo=2;p.alt=0;th=CR;incl=-.75;oleada();decir('El campanario','Hay un rifle apoyado en la baranda. Seis civiles corren hacia la puerta: protégelos. Clic derecho para la mira telescópica, clic para disparar, E para bajar.')}return}
 if(modo==2)return campanario();
 const [ex,ez]=local(p.x,p.y);if(ex>-52&&ex<-24&&ez>56&&ez<76){modo=1;sube=0;p.alt=alturaTerreno(p.x,p.y);salto=vy=0;return}
 if(vy||salto){vy-=.06;salto+=vy;const piso=libre(p.x,p.y,RADIO_JUGADOR)?0:6; if(vy<0&&salto<=piso){salto=piso;vy=0}}
 recarga--;
 apunta=!!(k.f||boton||derecho);
 let av=(k.w||k.arrowup?1:0)-(k.s||k.arrowdown?1:0),lat=(k.d||k.arrowright?1:0)-(k.a||k.arrowleft?1:0);
 if(toque){av=Math.max(-1,Math.min(1,(toque.y0-toque.y)/40));lat=Math.max(-1,Math.min(1,(toque.x-toque.x0)/40))}
 th+=borde*.025;
 const n=Math.max(1,Math.hypot(av,lat)),v=(apunta?.3:k.shift?1.1:.6)/n,fx=Math.sin(th),fz=Math.cos(th),x0=p.x,y0=p.y;
 mover(p,(fx*av-fz*lat)*v,(fz*av+fx*lat)*v);anda+=Math.hypot(p.x-x0,p.y-y0);
 for(const e of z){const q=Math.hypot(e.x-p.x,e.y-p.y);if(q<300){const cojo=(e.sin[0]?1:0)+(e.sin[2]?1:0),s=e.v*[.3,.16,.08][cojo]*(q>8&&!(e.golpe>0)?1:0);if(e.golpe>0)e.golpe--;mover(e,(p.x-e.x)/q*s,(p.y-e.y)/q*s)}if(q<9&&salto<4&&!(e.golpe>0))dolor=20,e.ataca=10,p.h-=(e.sin[1]&&e.sin[3])?.08:(e.sin[1]||e.sin[3])?.16:.25}
 cadera--;avisoT--;
 if(fuego||tiro){if(recarga<=0){tiro=false;if(!apunta)cadera=30;disparar()}}
 antes=anda;
 for(const b of balas)b.n--;
 balas=balas.filter(b=>b.n>0);z=z.filter(e=>e.h>0);z=z.filter(e=>Math.hypot(e.x-p.x,e.y-p.y)<1600);if(t%45==0&&z.length<30){const e=zombi();if(e)z.push(e)}
 cajas=cajas.filter(o=>{if(Math.hypot(o.x-p.x,o.y-p.y)>10)return true;if(o.tipo=='m')p.m+=15;else p.h=Math.min(100,p.h+35);return false});
 if(t%300==0){const q=cercaDe(150,700);if(q)cajas.push({...q,tipo:t%900?'m':'v'})}
 if(p.h<=0)return decir('Te alcanzaron','Villeta necesita que lo intentes otra vez.',[['Volver a empezar',nuevo]]);
 const l=lugares[capitulos[cap]?capitulos[cap][0]:5];
 if(Math.hypot(l[1]-p.x,l[2]-p.y)<60){cap++;p.h=100;p.m+=20;
  if(cap<5)decir('Capítulo '+(cap+1),capitulos[cap][1]);
  else decir('El salto','Rosa está viva. La cura solo alcanza a prepararse una vez: ¿qué haces?',[
   ['Echarla al acueducto',()=>decir('Amanecer dulce','El pueblo despierta sin recordar nada. La abuela vuelve a su puesto en el parque. Fin.',[['Jugar de nuevo',nuevo]])],
   ['Llevarla a Bogotá',()=>decir('El último bus','Salvas la fórmula para todo el país, pero Villeta tendrá que resistir hasta que vuelvas. Fin.',[['Jugar de nuevo',nuevo]])]])}}
