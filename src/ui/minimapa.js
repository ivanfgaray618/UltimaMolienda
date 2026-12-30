const J=document.getElementById('j'),nodo=(tag,css)=>{const n=document.createElement(tag);n.style.cssText=css;J.insertBefore?J.insertBefore(n,caja):J.append(n);return n};
const rojo=nodo('div','position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 90px 30px #b00;opacity:0');
const barra=nodo('div','position:absolute;left:8px;bottom:158px;width:140px;height:10px;background:#000a;border:2px solid #fff;border-radius:4px;overflow:hidden'),vida=document.createElement('div');barra.append(vida);
const mini=nodo('canvas','position:absolute;left:8px;bottom:8px;width:140px;height:140px;border-radius:50%;border:2px solid #fff;pointer-events:none');mini.width=mini.height=280;
const base=document.createElement('canvas');base.width=base.height=1400;
{const g=base.getContext('2d');g.scale(.2,.2);g.fillStyle='#3c5a30';g.fillRect(0,0,W,W);g.lineCap=g.lineJoin='round';
 for(const [lista,col] of [[MAPA.agua,'#4aa3d0'],[MAPA.calles,'#cfc8ba']])for(const [a,q] of lista){g.strokeStyle=col;g.lineWidth=a;g.beginPath();q.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}}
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
const estacionPolicia=[iglesia[0]-733,iglesia[1]+325];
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
 const mision=lugares[capitulos[cap]?capitulos[cap][0]:5];
 puntoMapa(g,iglesia[0],iglesia[1],'#d895ff','Iglesia','circle');
 puntoMapa(g,estacionPolicia[0],estacionPolicia[1],'#40b9ff','Policía','square');
 puntoMapa(g,lugares[0][1],lugares[0][2],'#ff9e46','Flota Águila','square');
 for(const s of tiendas)puntoMapa(g,s.x,s.y,s.tipo=='armas'?'#ff5a3a':'#4ad0ff',s.tipo=='armas'?'Armería':'Motos','square');
 for(const m of motos)if(m.mia||m.usada)puntoMapa(g,m.x,m.y,'#fff','Tu moto');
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
function minimapa(){const g=mini.getContext('2d'),R_=600,k_=140/R_,aqui=(x,y)=>[140+(x-p.x)*k_,140+(y-p.y)*k_];
 g.fillStyle='#3c5a30';g.fillRect(0,0,280,280);g.drawImage(base,(p.x-R_)*.2,(p.y-R_)*.2,R_*.4,R_*.4,0,0,280,280);
 const punto2=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
 for(const e of z)punto2(...aqui(e.x,e.y),5,'#ff3030');for(const q of civ)punto2(...aqui(q.x,q.y),5,'#40c8ff');for(const o of cajas)punto2(...aqui(o.x,o.y),4,colorCaja[o.tipo]);for(const q of motos)punto2(...aqui(q.x,q.y),q===p.moto?0:5,q.mia||q.usada?'#fff':'#b48cff');for(const s of tiendas){const [x,y]=aqui(s.x,s.y);g.fillStyle=s.tipo=='armas'?'#ff5a3a':'#4ad0ff';g.fillRect(x-7,y-7,14,14)};
 const l=lugares[capitulos[cap]?capitulos[cap][0]:5];let [ox,oy]=aqui(l[1],l[2]);const d=Math.hypot(ox-140,oy-140);if(d>124){ox=140+(ox-140)/d*124;oy=140+(oy-140)/d*124}punto2(ox,oy,10,'#ffe14a');
 g.save();g.translate(140,140);g.rotate(Math.atan2(Math.sin(th),-Math.cos(th)));g.fillStyle='#fff';g.beginPath();g.moveTo(0,-14);g.lineTo(9,10);g.lineTo(-9,10);g.fill();g.restore();
 g.fillStyle='#fff';g.font='bold 22px Georgia';g.textAlign='center';g.fillText('N',140,24)}
function marcadores(){const v=Math.max(0,p.h);vida.style.cssText='height:100%;width:'+v+'%;background:'+(v>60?'#3fbf4a':v>30?'#f0b020':'#e02a20');
 rojo.style.opacity=Math.max(dolor/25,v<30?.45:0);if(cuadro%3==0)minimapa()}

/* Panel de arma, plata y velocímetro */
const panelArma=nodo('div','');panelArma.className='panel-arma';let ultHUD='';
function marcarHUD(l){const id=p.arma,a=ARMAS[id],mm=modo==2?balasR+' balas':a.cuerpo?'':a.lanza?'× '+(p.carg[id]+p.mun[id]):recargando?'Recargando…':p.carg[id]+' / '+p.mun[id],vel=p.moto?Math.round(Math.hypot(p.moto.vx,p.moto.vy)*43):-1,hh=(hora*24|0),mi=(hora*1440|0)%60;
 const obj=modo==2?'Civiles en la plaza '+civ.length+' · A salvo '+salvados:l[0]+' · '+(Math.hypot(l[1]-p.x,l[2]-p.y)/5|0)+' m',txt=[id,mm,vel,p.plata,obj,avisoT>0?aviso:'',hh,mi-mi%10,modo].join('|');if(txt==ultHUD)return;ultHUD=txt;
 hud.innerHTML='<span>'+obj+'</span><time>'+String(hh).padStart(2,'0')+':'+String(mi-mi%10).padStart(2,'0')+'</time>';avisoN.textContent=avisoT>0?aviso:'';
 panelArma.innerHTML='<b class="plata">'+pesos(p.plata)+'</b><img alt="" src="'+(modo==2?iconos.cerrojo:iconos[id])+'"><span>'+(modo==2?'Rifle':a.n)+'</span><strong>'+mm+'</strong>'+(vel>=0?'<em>'+vel+' km/h</em>':'')}
const avisoN=nodo('div','');avisoN.className='aviso-juego';avisoN.setAttribute('role','status');
