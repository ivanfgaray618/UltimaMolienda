/* Tiendas (armería y venta de motos) e interacción con la tecla E. */
const tiendas=[];
function letreroNeon(txt,color){const cv=document.createElement('canvas');cv.width=512;cv.height=96;const g=cv.getContext('2d');g.fillStyle='#0c0a0c';g.fillRect(0,0,512,96);g.strokeStyle=color;g.lineWidth=5;g.strokeRect(9,9,494,78);g.fillStyle='#fff';g.font='bold 50px Georgia';g.textAlign='center';g.shadowColor=color;g.shadowBlur=16;g.fillStyle=color;g.fillText(txt,256,66);
 return new THREE.Mesh(new THREE.PlaneGeometry(34,6.4),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),color:new THREE.Color(1.3,1.3,1.3)}))}
function abrirTiendaEn(tipo,n,cx,cz,color){let mejor,d=1e9;for(const q of casas){if(q.ruina)continue;const e=Math.hypot(q[0]-cx,q[1]-cz);if(e<d&&!tiendas.some(o=>o.casa===q)&&libre(q[0]+Math.cos(q[2])*27*q[3],q[1]-Math.sin(q[2])*27*q[3],4)){d=e;mejor=q}}if(!mejor)return;
 const [x,y,r,l]=mejor,ux=Math.cos(r)*l,uy=-Math.sin(r)*l,s={tipo,n,casa:mejor,x:x+ux*28,y:y+uy*28,r:Math.atan2(ux,uy)};
 const g=new THREE.Group(),a=letreroNeon(n,color);a.position.set(0,20.4,24.4);g.add(a);const m=new Molde().caja('#1a1618',36,7.6,.8,0,20.4,23.8).caja(tipo=='armas'?'#5a2a20':'#234a5a',38,.8,8,0,15.6,22.6,{rx:.22});for(let i=-4;i<=4;i++)m.caja(i%2?'#e8dcc0':tipo=='armas'?'#a8322a':'#2a6a86',4.1,.3,8,i*4.1,16.2,22.8,{rx:.22,b:.1});g.add(m.malla(matUtil),new Molde().toro(color,5.5,.35,0,.6,28,{rx:Math.PI/2,luz:1.8,s:30}).malla(matMate));g.rotation.y=s.r;g.position.set(x,0,y);S.add(g);apoyarEnTerreno(g,x,y,0);
 const f={x:x+ux*30,y:18,z:y+uy*30,color,f:1.5,r:80};alActualizarTerreno(()=>f.y=alturaTerreno(f.x,f.z)+17);fuentes.push(f);tiendas.push(s)}
abrirTiendaEn('motos','MOTOS Y CARROS',inicioFlota[0],inicioFlota[1],'#4ad0ff');abrirTiendaEn('armas','ARMERÍA',inicioFlota[0]+60,inicioFlota[1]+120,'#ff5a3a');
abrirTiendaEn('armas','ARMERÍA',CI[0]-300,CI[1]+330,'#ff5a3a');abrirTiendaEn('motos','MOTOS Y CARROS',CI[0]+260,CI[1]+260,'#4ad0ff');
const panelT=document.createElement('div');panelT.className='tienda';panelT.hidden=true;document.getElementById('j').append(panelT);let tiendaAbierta=null;
const pesos=n=>'$'+n.toLocaleString('es-CO');
function abrirTienda(s){tiendaAbierta=s;pausa=true;fuego=derecho=tiro=false;for(const i in k)delete k[i];if(document.exitPointerLock)document.exitPointerLock();panelT.hidden=false;pintarTienda()}
function cerrarTienda(){if(!tiendaAbierta)return;tiendaAbierta=null;panelT.hidden=true;pausa=false}
function comprar(precio,f){if(p.plata<precio){avisarTienda('No te alcanza la plata.');return}p.plata-=precio;sonar('dinero');const m=f();pintarTienda();avisarTienda(m)}
function avisarTienda(txt){const q=panelT.querySelector('.aviso');if(q)q.textContent=txt}
function pintarTienda(){const s=tiendaAbierta;panelT.innerHTML='<section><header><div><strong>'+(s.tipo=='armas'?'Armería':'Vehículos Villeta')+'</strong><small>Tienes '+pesos(p.plata)+'</small></div></header><div class="lista"></div><p class="aviso" role="status">Elige qué comprar.</p></section>';
 const cr=document.createElement('button');cr.textContent='Salir';cr.onclick=cerrarTienda;panelT.querySelector('header').append(cr);const l=panelT.querySelector('.lista'),fila=(img,n,det,precio,txt,f)=>{const d=document.createElement('article');d.innerHTML=(img?'<img alt="" src="'+img+'">':'')+'<div><b>'+n+'</b><small>'+det+'</small></div>';const b=document.createElement('button');b.textContent=txt+' '+pesos(precio);b.disabled=p.plata<precio;b.onclick=()=>comprar(precio,f);d.append(b);l.append(d)};
 if(s.tipo=='armas'){for(const id of ORDEN_ARMAS){const a=ARMAS[id];if(id=='machete')continue;if(!p.armas[id])fila(iconos[id],a.n,'Daño '+(a.lanza?'en área':(a.dano*(a.perd||1)).toFixed(1))+(a.auto?' · automática':''),a.precio,'Comprar',()=>{darArma(id);return a.n+' en tu arsenal.'});else fila(iconos[id],'Munición: '+a.n,'Tienes '+(p.mun[id]+p.carg[id])+' · paquete de '+a.paq,a.bala,'Comprar',()=>{p.mun[id]+=a.paq;return'+'+a.paq+' para '+a.n+'.'})}
  {const d=document.createElement('article');d.className='taller-t';d.innerHTML='<div><b>Taller</b><small>Miras, silenciadores, cargadores y camuflajes para tus armas</small></div>';const b=document.createElement('button');b.textContent='Personalizar';b.onclick=()=>abrirTaller(true);d.append(b);l.prepend(d)}
  fila('','Botiquín','Recupera 50 de salud',80,'Comprar',()=>{p.h=Math.min(100,p.h+50);return'Te sientes mejor.'})}
 else{for(const id in MODELOS_MOTO){const m=MODELOS_MOTO[id];fila(fotoVehiculo(id),m.n,'Máx. '+Math.round(m.max*43)+' km/h · '+(m.carro?m.todoterreno?'carro, sirve en trocha':'carro':{calle:'urbana',clasica:'estable',trocha:'agarra en tierra',deportiva:'la más rápida',naked:'ágil',scooter:'liviana'}[m.tipo]),m.precio,'Comprar',()=>{const fx=Math.sin(s.r),fz=Math.cos(s.r);const n=nuevaMoto(id,s.x+fx*(m.carro?10:6)+fz*(m.carro?20:9),s.y+fz*6-fx*(m.carro?20:9)+(m.carro?fz*4:0),s.r+Math.PI/2,{mia:true});guardarGaraje(n);return m.n+' te espera afuera.'})}
  const m=motos.find(q=>q.usada&&q.salud<95&&Math.hypot(q.x-s.x,q.y-s.y)<70);if(m)fila('','Reparar '+m.mo.n,'Estado '+Math.max(0,m.salud|0)+' %',120,'Reparar',()=>{m.salud=100;return'Quedó como de fábrica.'})}
 cr.focus()}
/* Las fotos del catálogo se toman la primera vez que se abre la tienda */
const fotosMoto={};
function fotoVehiculo(id){if(fotosMoto[id])return fotosMoto[id];const mo=MODELOS_MOTO[id],q_=mo.carro?mo.l/9.6:1,g=construirMoto(id,MODELOS_MOTO[id].color);S.remove(g);const w=192,h=128,rt=new THREE.WebGLRenderTarget(w,h),e=new THREE.Scene(),cm=new THREE.PerspectiveCamera(28,w/h,1,100),px=new Uint8Array(w*h*4);e.add(g,new THREE.HemisphereLight('#fff','#665544',1.1));const l=new THREE.DirectionalLight('#fff',1.6);l.position.set(-6,9,4);e.add(l);cm.position.set(-17*q_,8*q_,(mo.carro?15:12)*q_);cm.far=400;cm.updateProjectionMatrix();cm.lookAt(0,mo.carro?3.6:2.6,0);
 const al_=R.getClearAlpha();R.setClearAlpha(0);R.setRenderTarget(rt);R.clear();R.render(e,cm);R.readRenderTargetPixels(rt,0,0,w,h,px);R.setRenderTarget(null);R.setClearAlpha(al_);rt.dispose();const cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d'),im=x.createImageData(w,h);for(let y=0;y<h;y++)im.data.set(px.subarray((h-1-y)*w*4,(h-y)*w*4),y*w*4);x.putImageData(im,0,0);return fotosMoto[id]=cv.toDataURL()}
/* Qué haría la tecla E ahora mismo. */
function interaccion(){if(pausa||p.entra||plano)return null;if(modo==2)return{txt:'Bajar (E)',f:bajarCampanario};if(modo!=0)return null;
 if(p.agarre)return{txt:'¡Sacúdetelo! Pulsa rápido (E)',f:forcejear};
 if(p.trepa||p.salva||salto>9&&!p.nada)return null;
 if(p.enBus||p.fuera)return null;if(p.hace&&enHistoria())return{txt:p.hace.txt,f:()=>p.hace=null};{const q=interaccionCarrera()||interaccionTaller();if(q)return q}if(p.moto)return Math.hypot(p.moto.vx,p.moto.vy)<1.1?{txt:'Bajarte (E)',f:()=>bajarMoto()}:null;
 
 if(!enHistoria()){const q=interaccionModo();if(q||incapaz())return q}
 {const q=interaccionMision();if(q)return q}
 let m=null,d=12;for(const q of motos){const e=distVeh(q,p.x,p.y)+(q.mo.carro?4:2);if(e<d&&q.salud>0&&!q.con){d=e;m=q}}
 const s=conTiendas()&&tiendas.find(q=>Math.hypot(q.x-p.x,q.y-p.y)<12);if(s&&!p.robando&&(!m||Math.hypot(s.x-p.x,s.y-p.y)<=d+1))return{txt:(s.tipo=='armas'?'Entrar a la armería':'Ver vehículos')+' (E)',f:()=>abrirTienda(s)};
 if(m){if(m.piloto)return{txt:m.mo.carro?'Bajar al conductor (E)':'Bajar al motociclista (E)',f:()=>{tumbarPiloto(m);subirse(m)}};if(m.mia||m.usada)return{txt:(m.rosa?'Subirte al Willys de Rosa':(m.mo.carro?'Subirte: ':'Subirte a la ')+m.mo.n)+' (E)',f:()=>subirse(m)};return{txt:p.robando===m?'Haciendo puente… '+Math.round(p.robo/80*100)+' %':(m.mo.carro?'Robar: ':'Robar la ')+m.mo.n+' (E)',f:()=>{if(p.robando===m)return;p.robando=m;p.robo=0;if(m.alarma){m.alarma=false;sonar('alarma',m.x,m.y);aviso='¡La alarma! Vienen hacia ti';avisoT=120;ruidoCerca(480,m.x,m.y)}}}}
 {const q=animalCerca();if(q&&!alPie())return{txt:'Acariciar'+(NOMBRE_M[q.id]?' a '+NOMBRE_M[q.id]:'')+' (E)',f:()=>acariciar(q)}}
 {const q=interaccionVestidor()||interaccionLocal();if(q)return q}
 return enHistoria()&&alPie()?{txt:'Subir al campanario (E)',f:()=>{modo=1;sube=0;p.alt=nivelPlaza()}}:null}
const conTiendas=()=>enHistoria()||tipoJuego=='libre';
function accion(){if(p.enBus)return modoJ().bajar();if(!pausa&&forcejear())return;const q=interaccion();if(q)q.f()}
function avanzarRobo(){const m=p.robando;if(!m)return;if(distVeh(m,p.x,p.y)>11||p.moto||m.salud<=0){p.robando=null;return}p.robo++;if(t%6==0)rebotar(m.x,m.alt+3.4,m.y);if(p.robo>=80)montar(m)}
