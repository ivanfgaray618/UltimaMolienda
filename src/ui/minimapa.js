/* Mapa grande (tecla M) */
const J=document.getElementById('j'),nodo=(tag,css)=>{const n=document.createElement(tag);n.style.cssText=css;J.insertBefore?J.insertBefore(n,caja):J.append(n);return n};
const base=document.createElement('canvas');base.width=base.height=1400;
{const g=base.getContext('2d');g.scale(.2,.2);g.fillStyle='#3c5a30';g.fillRect(0,0,W,W);g.lineCap=g.lineJoin='round';
 for(const [lista,col] of [[MAPA.agua,'#4aa3d0'],[MAPA.calles,'#cfc8ba']])for(const [a,q] of lista){g.strokeStyle=col;g.lineWidth=a;g.beginPath();q.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
 g.fillStyle='#b98a5a';for(const P of PREDIOS)if(!P.e.k){g.beginPath();[[-1,0],[1,0],[1,1],[-1,1]].forEach(([a,b],i)=>g[i?'lineTo':'moveTo'](...deLocal(P,a*P.w/2,-b*P.d)));g.fill()}}
const panelMapa=nodo('div','');panelMapa.className='mapa-overlay';panelMapa.hidden=true;
const tarjetaMapa=document.createElement('section');tarjetaMapa.className='mapa-tarjeta';panelMapa.append(tarjetaMapa);
const encabezadoMapa=document.createElement('header');encabezadoMapa.className='mapa-encabezado';
const tituloMapa=document.createElement('div');tituloMapa.innerHTML='<strong>Mapa de Villeta</strong><small>N arriba · Pulsa M o Esc para cerrar</small>';
const cerrarMapaBtn=document.createElement('button');cerrarMapaBtn.type='button';cerrarMapaBtn.textContent='Cerrar mapa';cerrarMapaBtn.onclick=()=>cerrarMapa();
encabezadoMapa.append(tituloMapa,cerrarMapaBtn);tarjetaMapa.append(encabezadoMapa);
const mapaGrande=document.createElement('canvas');mapaGrande.className='mapa-lienzo';mapaGrande.width=base.width;mapaGrande.height=base.height;
mapaGrande.setAttribute('aria-label','Mapa con tu ubicación, la iglesia y la estación de policía');tarjetaMapa.append(mapaGrande);
const leyendaMapa=document.createElement('div');leyendaMapa.className='mapa-leyenda';
leyendaMapa.innerHTML='<span><i class="marca-jugador"></i>Tu ubicación</span><span><i class="marca-objetivo"></i>Objetivo actual</span><span><i class="marca-flota"></i>Flota Águila</span><span><i class="marca-iglesia"></i>Iglesia de San Miguel Arcángel</span><span><i class="marca-policia"></i>Estación de Policía · Carrera 7</span>';
tarjetaMapa.append(leyendaMapa);
// Google Maps pin projected relative to the church's in-game anchor.
const estacionPolicia=(P=>P?deLocal(P,P.E,16):[iglesia[0]-733,iglesia[1]+325])(PREDIOS.find(P=>P.e.u=='policia'));
let mapaVisible=false;
function puntoMapa(g,x,z,color,texto,forma='circle',etiquetaIzquierda=false){
 const px=x*.2,py=z*.2;
 if(px<0||py<0||px>mapaGrande.width||py>mapaGrande.height)return;
 g.save();g.translate(px,py);g.fillStyle=color;g.strokeStyle='#172018';g.lineWidth=4;
 if(forma=='jugador'){g.rotate(Math.PI-th);g.beginPath();g.moveTo(0,-14);g.lineTo(10,11);g.lineTo(0,6);g.lineTo(-10,11);g.closePath();g.fill();g.stroke()}
 else if(forma=='square'){g.fillRect(-10,-10,20,20);g.strokeRect(-10,-10,20,20)}
 else{g.beginPath();g.arc(0,0,10,0,Math.PI*2);g.fill();g.stroke()}
 const tx=etiquetaIzquierda?-16:16;g.font='bold 21px Georgia';g.textAlign=etiquetaIzquierda?'right':'left';g.lineWidth=5;g.strokeStyle='#172018';g.strokeText(texto,tx,-8);g.fillStyle='#fff';g.fillText(texto,tx,-8);g.restore()
}
function dibujarMapaGrande(){
 const g=mapaGrande.getContext('2d');g.clearRect(0,0,mapaGrande.width,mapaGrande.height);g.drawImage(base,0,0);
 g.fillStyle='#fff';g.font='bold 24px Georgia';g.textAlign='center';g.fillText('N',42,42);g.beginPath();g.moveTo(42,49);g.lineTo(34,65);g.lineTo(50,65);g.closePath();g.fill();
 const mision=objetivoActual();if(!enHistoria()){const m=modoJ();if(m.mapa)m.mapa(g,(x,y)=>[x*.2,y*.2],.2);for(const q of combs)if(q.estado!='muerto'&&(!enemigos(yo,q)||m.verTodos))puntoMapa(g,q.x,q.y,'#5fd0ff',q.n)}if(ruta_.length>1){g.strokeStyle='#ffb52e';g.lineWidth=5;g.lineJoin='round';g.beginPath();ruta_.forEach(([x,y],i)=>i?g.lineTo(x*.2,y*.2):g.moveTo(x*.2,y*.2));g.stroke()}
 puntoMapa(g,iglesia[0],iglesia[1],'#d895ff','Iglesia','circle');
 puntoMapa(g,estacionPolicia[0],estacionPolicia[1],'#40b9ff','Policía','square');
 puntoMapa(g,ESTADIO.x,ESTADIO.z,'#7fe08a','Estadio');puntoMapa(g,...enEstadio(-378,0),'#e0a83a','Coliseo','square',true);
 puntoMapa(g,lugares[0][1],lugares[0][2],'#ff9e46','Flota Águila','square');
 for(const s of conTiendas()?tiendas:[])puntoMapa(g,s.x,s.y,s.tipo=='armas'?'#ff5a3a':'#4ad0ff',s.tipo=='armas'?'Armería':'Motos','square');
 if(conTiendas()){for(const T of talleres)puntoMapa(g,T.x,T.y,'#ffb52e','Taller','square');for(const P of PISTAS)puntoMapa(g,P.ins[0],P.ins[1],'#7fe08a',P.n)}if(carrera){g.strokeStyle='#7fe08a';g.lineWidth=5;g.beginPath();carrera.P.l.forEach(([x,y],i)=>i?g.lineTo(x*.2,y*.2):g.moveTo(x*.2,y*.2));if(carrera.P.vuelta)g.closePath();g.stroke()}
 for(const m of motos)if(m.mia||m.usada)puntoMapa(g,m.x,m.y,'#fff',m.mo.carro?'Tu carro':'Tu moto');
 if(p.mis&&p.mis.sec.foto==1)puntoMapa(g,...pozo(),'#c58bff','Álbum');
 puntoMapa(g,p.x,p.y,'#ff6048','Tú','jugador',true);
 if(mision)puntoMapa(g,mision[1],mision[2],'#ffcf4a','Objetivo','square')
}
function abrirMapa(){
 if(pausa)return;
 mapaVisible=true;pausa=true;panelMapa.hidden=false;dibujarMapaGrande();
 for(const i in k)delete k[i];
 fuego=derecho=tiro=false;
 if(document.exitPointerLock)document.exitPointerLock();
}
function cerrarMapa(){
 if(!mapaVisible)return;
 mapaVisible=false;panelMapa.hidden=true;pausa=false;
}
function alternarMapa(){if(mapaVisible)cerrarMapa();else abrirMapa()}
