/* Miras: cada una tiene su óptica, su retícula y su mecánica. Al apuntar en tercera persona se mira a través de ella.
   d: distancia del ojo al lente (en punto y holográfica el arma sigue a la vista) · r: radio del lente sobre el alto de la pantalla
   fuera: qué tan negro se ve lo que queda por fuera del tubo · pasos: aumentos que se cambian con la rueda. */
const VISORES={
 punto:{d:1.75,nota:'Apuntas más rápido y caminas sin que se abra el tiro.'},
 holo:{d:1.6,nota:'El aro marca el blanco y se enciende al tenerlo. Aguanta la ráfaga.'},
 lupa:{r:.4,fuera:.8,nota:'Las rayas miden: si los hombros llenan una, está a 20, 40 o 60 m.'},
 larga:{r:.46,fuera:1,pasos:[4,8,12],nota:'La rueda cambia entre 4×, 8× y 12×. Telémetro y pulso con Shift.'},
 termica:{r:.42,fuera:.93,cuadro:true,luz:1,nota:'Los cuerpos brillan, incluso entre niebla y humo.'},
 nocturna:{r:.44,fuera:.97,luz:2,nota:'Amplifica la noche. De día encandila.'},
 fabrica:{r:.43,fuera:1},ballesta:{r:.33,fuera:.8}};
const FABRICA_V={cerrojo:'fabrica',tirador:'fabrica',ballesta:'ballesta'};
let pasoZoom=1,distV=0,quienV=null,visorT=0;
/* Qué mira lleva el arma en la mano; cadena vacía si apunta con hierros */
const miraDe=id=>{const q=p&&p.acc&&p.acc[id];return q&&q.mira||FABRICA_V[id]||''};
const conMiraPuesta=()=>modo==0&&!enIsoV()&&!plano&&!p.moto&&!p.fuera&&!p.agarre&&!!miraDe(p.arma);
const enIsoV=()=>vista=='iso'||vista=='cenital';
/* 0..1: cuánto se ha metido la cámara de tercera persona en la mira */
const entraMira=()=>vista!='primera'&&AJ.porMira&&conMiraPuesta()?suave01(.12,.72,ads):0;
const zoomMira=()=>{const v=VISORES[miraDe(p.arma)];return v&&v.pasos?v.pasos[pasoZoom]:armaActual().zoom};
function cambiarAumento(d){const v=VISORES[miraDe(p.arma)];if(!v||!v.pasos||!apunta||modo!=0||ads<.3)return false;const n=Math.max(0,Math.min(v.pasos.length-1,pasoZoom+d));if(n!=pasoZoom){pasoZoom=n;sonar('toque')}return true}
/* La térmica y la nocturna cambian la imagen completa; en isométrica también, con solo apuntar */
function luzVisor(){const v=VISORES[miraDe(p.arma)];return modo==0&&!plano&&!p.moto&&!pausa&&v&&v.luz&&ads>(enIso()?.5:.9)&&(enIso()||enPrimera())?v.luz:0}
/* --- Retículas: se dibujan centradas en 0,0; R = radio del lente. Las usa también el taller como muestra --- */
const RETICULAS={
 punto(g,R,q){const r=Math.max(2,R*.03),a=g.createRadialGradient(0,0,0,0,0,r*4);a.addColorStop(0,'#ff3b24cc');a.addColorStop(1,'#ff3b2400');g.fillStyle=a;g.fillRect(-r*4,-r*4,r*8,r*8);g.fillStyle=q.blanco?'#fff0e0':'#ff2a14';g.beginPath();g.arc(0,0,r,0,7);g.fill()},
 holo(g,R,q){const c_=q.blanco?'#7dff6a':'#ff4a2a',r=R*.5;g.strokeStyle=g.fillStyle=c_;g.shadowColor=c_;g.shadowBlur=R*.08;g.lineWidth=Math.max(1.5,R*.03);g.beginPath();g.arc(0,0,r,0,7);g.stroke();for(let i=0;i<4;i++){g.save();g.rotate(i*Math.PI/2);g.beginPath();g.moveTo(0,-r*1.22);g.lineTo(0,-r*.84);g.stroke();g.restore()}g.beginPath();g.arc(0,0,Math.max(1.6,R*.028),0,7);g.fill();g.shadowBlur=0},
 lupa(g,R,q){const c_=q.blanco?'#ffb03a':'#ff3a22',s=R*.07;g.strokeStyle='#0a0a0a';g.lineWidth=Math.max(1,R*.007);linea(g,0,s*1.5,0,R*.62);linea(g,-R,0,-R*.3,0);linea(g,R*.3,0,R,0);g.fillStyle=c_;g.beginPath();g.moveTo(0,0);g.lineTo(s,s*1.25);g.lineTo(s*.5,s*1.25);g.lineTo(0,s*.62);g.lineTo(-s*.5,s*1.25);g.lineTo(-s,s*1.25);g.fill();
  /* hombros de 2,4 unidades vistos a 20, 40 y 60 m */g.font='600 '+R*.055+'px "Barlow Condensed",sans-serif';g.textAlign='left';g.textBaseline='middle';[[20,.2],[40,.36],[60,.5]].forEach(([m,y])=>{const w=Math.max(3,2.4/(m*5)*(q.escala||R*7)/2);linea(g,-w,R*y,w,R*y);g.fillStyle='#0a0a0a';g.fillText(m,w+R*.03,R*y)})},
 larga(g,R,q){g.strokeStyle=g.fillStyle='#050505';for(let i=0;i<4;i++){g.save();g.rotate(i*Math.PI/2);g.lineWidth=Math.max(1,R*.005);linea(g,0,R*.02,0,R*.6);g.lineWidth=R*.022;linea(g,0,R*.6,0,R);for(let j=1;j<6;j++){g.beginPath();g.arc(0,R*j*.1,Math.max(1.2,R*.008),0,7);g.fill()}g.restore()}g.fillStyle='#ff2a14';g.beginPath();g.arc(0,0,Math.max(1.3,R*.007),0,7);g.fill()},
 termica(g,R,q){const c_=q.blanco?'#fff':'#ffe9b0',s=R*.13;g.strokeStyle=g.fillStyle=c_;g.lineWidth=Math.max(1.5,R*.01);for(const a of[-1,1]){for(const b of[-1,1]){g.beginPath();g.moveTo(a*s*2,b*s*1.2);g.lineTo(a*s*2,b*s*1.8);g.lineTo(a*s*1.4,b*s*1.8);g.stroke()}linea(g,a*s*.35,0,a*s,0);linea(g,0,a*s*.35,0,a*s)}g.fillRect(-1.5,-1.5,3,3)},
 nocturna(g,R,q){g.strokeStyle=g.fillStyle=q.blanco?'#eaffd8':'#b8ffb0';g.lineWidth=Math.max(1.2,R*.008);for(let i=0;i<3;i++){g.save();g.rotate(i*2.0944);linea(g,0,R*.08,0,R*.34);g.restore()}g.beginPath();g.arc(0,0,R*.44,0,7);g.globalAlpha=.4;g.stroke();g.globalAlpha=1;g.beginPath();g.arc(0,0,Math.max(1.5,R*.01),0,7);g.fill()},
 fabrica(g,R,q){g.strokeStyle='#050505';for(let i=0;i<4;i++){g.save();g.rotate(i*Math.PI/2);g.lineWidth=Math.max(1,R*.006);linea(g,0,0,0,R*.4);g.lineWidth=R*.028;linea(g,0,R*.4,0,R);g.restore()}},
 ballesta(g,R,q){g.strokeStyle='#050505';g.lineWidth=Math.max(1,R*.009);linea(g,0,-R*.4,0,R);linea(g,-R,0,-R*.12,0);linea(g,R*.12,0,R,0);for(let i=1;i<4;i++)linea(g,-R*.16/i,R*.17*i,R*.16/i,R*.17*i);g.fillStyle=q.blanco?'#7dff6a':'#ff2a14';g.beginPath();g.arc(0,0,Math.max(2,R*.018),0,7);g.fill()}};
function linea(g,a,b,x,y){g.beginPath();g.moveTo(a,b);g.lineTo(x,y);g.stroke()}
/* --- Lo que se ve por la mira, en un lienzo encima del juego --- */
const visorC=document.createElement('canvas');visorC.id='visor';visorC.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:none';document.getElementById('j').insertBefore(visorC,hud);const visorG=visorC.getContext('2d');
function dibujarVisor(dt){const id=miraDe(p.arma),v=VISORES[id],iso=enIso(),L=luzVisor(),si=v&&modo==0&&!plano&&!p.moto&&!pausa&&!p.fuera&&!ruedaAbierta&&(iso?ads>.5&&!tactil:enPrimera()&&ads>.8);uFinal.visor.value=L;UNI.calor.value=L==1?1:0;
 if(!si){if(visorC.style.display!='none')visorC.style.display='none';quienV=null;return}
 const w=c.clientWidth,h=c.clientHeight,f=Math.min(2,devicePixelRatio||1),W_=Math.round(w*f),H_=Math.round(h*f);if(visorC.width!=W_||visorC.height!=H_){visorC.width=W_;visorC.height=H_}visorC.style.display='block';const g=visorG;g.setTransform(f,0,0,f,0,0);g.clearRect(0,0,w,h);
 /* a qué se apunta y a qué distancia: se mide diez veces por segundo */visorT-=dt;if(visorT<=0){visorT=.1;const r=iso?miraIso:impacto(0,1500);quienV=r&&r.e||null;distV=r&&r.punto?Math.hypot(r.punto.x-p.x,r.punto.z-p.y)/5:0}
 const x=iso?(cursorX*.5+.5)*w:w/2,y=iso?(.5-cursorY*.5)*h:h/2,al=iso?.95:suave01(.8,.97,ads),q={blanco:!!quienV,escala:h/(2*Math.tan(C.fov*Math.PI/360))},letra=(t_,a,b,s,col,al_='left')=>{g.font='600 '+s+'px "Barlow Condensed",sans-serif';g.textAlign=al_;g.textBaseline='middle';g.fillStyle=col;g.fillText(t_,a,b)};
 g.globalAlpha=al;g.save();g.translate(x,y);
 if(iso){/* desde arriba: la retícula en el cursor y la distancia */RETICULAS[id](g,h*.055,{...q,escala:h*.4});g.restore();if(v.pasos||v.luz)letra(distV.toFixed(0)+' m'+(v.pasos?' · '+zoomMira()+'×':''),x+h*.05,y+h*.05,h*.022,'#fff');g.globalAlpha=1;return}
 if(!v.r){RETICULAS[id](g,h*.1,q);g.restore();golpeVisor(g,x,y,h);g.globalAlpha=1;return}
 const R=h*v.r,sx=balX*R*.55,sy=balY*R*.55-culata.v*R*2.2;
 /* tubo: lo de afuera se oscurece y la sombra se corre cuando el ojo no está centrado */
 g.save();g.beginPath();g.rect(-w,-h,w*2,h*2);if(v.cuadro)redondo(g,-R*1.3,-R*.86,R*2.6,R*1.72,R*.12);else{g.moveTo(R,0);g.arc(0,0,R,0,7,true)}g.fillStyle='rgba(6,6,8,'+v.fuera+')';g.fill('evenodd');g.restore();
 g.save();g.beginPath();if(v.cuadro)redondo(g,-R*1.3,-R*.86,R*2.6,R*1.72,R*.12);else g.arc(0,0,R,0,7);g.clip();if(!v.cuadro){const s=g.createRadialGradient(sx,sy,R*.72,sx,sy,R*1.06);s.addColorStop(0,'#0000');s.addColorStop(.75,'#0006');s.addColorStop(1,'#000');g.fillStyle=s;g.fillRect(-R,-R,R*2,R*2);if(!v.luz){const b=g.createLinearGradient(-R,-R,R,R);b.addColorStop(0,'#8ab4ff18');b.addColorStop(.35,'#0000');b.addColorStop(1,'#ffb86a12');g.fillStyle=b;g.fillRect(-R,-R,R*2,R*2)}}
 RETICULAS[id](g,R,q);
 /* datos propios de cada mira */const s=R*.062;
 if(id=='larga'){letra(distV>=290?'---':distV.toFixed(0)+' m',R*.2,R*.24,s*1.2,'#ff5a3c');letra(zoomMira()+'×',-R*.2,R*.24,s*1.2,'#ff5a3c','right');g.fillStyle='#0008';g.fillRect(-R*.3,R*.74,R*.6,R*.025);g.fillStyle=aliento>40?'#e8e2d4':'#ff5a3c';g.fillRect(-R*.3,R*.74,R*.6*Math.max(0,aliento)/200,R*.025)}
 if(id=='termica'){letra('IR  '+zoomMira().toLocaleString('es-CO')+'×',-R*1.2,-R*.75,s,'#ffd98a');letra(distV>=290?'---':distV.toFixed(0)+' m',R*1.2,-R*.75,s,'#ffd98a','right');letra(quienV?'CUERPO CALIENTE':'BUSCANDO',-R*1.2,R*.76,s,quienV?'#fff':'#ffd98a99');{const e=g.createLinearGradient(0,R*.5,0,-R*.5);[['0','#05021a'],['.32','#470d6b'],['.62','#ed471f'],['.82','#ffc733'],['1','#fffce6']].forEach(q=>e.addColorStop(+q[0],q[1]));g.fillStyle=e;g.fillRect(R*1.17,-R*.5,R*.05,R)}g.fillStyle='#fff1';for(let i=-R*.86;i<R*.86;i+=4)g.fillRect(-R*1.3,i,R*2.6,1)}
 if(id=='nocturna'){letra('GEN 3',-R*.5,-R*.7,s*.85,'#b8ffb0');letra(distV>=290?'---':distV.toFixed(0)+' m',R*.5,-R*.7,s*.85,'#b8ffb0','right')}
 g.restore();
 /* borde del tubo */g.strokeStyle='#2a2d31';g.lineWidth=R*.035;g.beginPath();if(v.cuadro)redondo(g,-R*1.3,-R*.86,R*2.6,R*1.72,R*.12);else g.arc(0,0,R*1.012,0,7);g.stroke();g.strokeStyle='#6d747a55';g.lineWidth=1.5;g.beginPath();if(v.cuadro)redondo(g,-R*1.32,-R*.88,R*2.64,R*1.76,R*.13);else g.arc(0,0,R*1.03,3.4,5.6);g.stroke();
 g.restore();golpeVisor(g,x,y,h);g.globalAlpha=1}
function redondo(g,x,y,w,h,r){g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
/* aspa de impacto: blanca, amarilla en la cabeza y roja si cayó */
function golpeVisor(g,x,y,h){if(marca<=0)return;const a=h*.014,b=h*(marcaT==2?.036:.028);g.strokeStyle=marcaT==2?'#ff3a2a':marcaT==1?'#ffd23a':'#fff';g.lineWidth=h*.004;for(const i of[-1,1])for(const j of[-1,1])linea(g,x+i*a,y+j*a,x+i*b,y+j*b)}
/* Muestra de la retícula para el taller */
function muestraMira(id){const cv=document.createElement('canvas'),g=cv.getContext('2d');cv.width=cv.height=96;cv.className='muestra-mira';cv.setAttribute('aria-hidden','true');g.fillStyle=id=='termica'?'#2a1446':id=='nocturna'?'#1f5a28':'#a9b4a4';g.beginPath();g.arc(48,48,47,0,7);g.fill();g.clip();g.translate(48,48);if(RETICULAS[id])RETICULAS[id](g,id=='holo'?62:47,{escala:300});return cv}
/* En el battle royale las armas buenas ya vienen con mira, según su rareza y su alcance */
function miraDeRareza(id,rar){const l=['holo','punto','lupa','larga','termica','nocturna'].filter(k_=>ACC.mira[k_].ar.includes(id));if(rar<1||!l.length)return'';const b=baseA(id),q=rar>=4&&l.includes('termica')?'termica':b=='cerrojo'||id=='tirador'?(rar>=2?'larga':''):b=='fusil'?(rar>=2?'lupa':'punto'):rar>=2?'holo':'punto';return l.includes(q)?q:''}
