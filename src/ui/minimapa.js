const J=document.getElementById('j'),nodo=(tag,css)=>{const n=document.createElement(tag);n.style.cssText=css;J.insertBefore?J.insertBefore(n,caja):J.append(n);return n};
const rojo=nodo('div','position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 90px 30px #b00;opacity:0');
const barra=nodo('div','position:absolute;left:8px;bottom:158px;width:140px;height:14px;background:#000a;border:2px solid #fff;border-radius:4px;overflow:hidden'),vida=document.createElement('div');barra.append(vida);
const mini=nodo('canvas','position:absolute;left:8px;bottom:8px;width:140px;height:140px;border-radius:50%;border:2px solid #fff;pointer-events:none');mini.width=mini.height=280;
const base=document.createElement('canvas');base.width=base.height=1400;
{const g=base.getContext('2d');g.scale(.2,.2);g.fillStyle='#3c5a30';g.fillRect(0,0,W,W);g.lineCap=g.lineJoin='round';
 for(const [lista,col] of [[MAPA.agua,'#4aa3d0'],[MAPA.calles,'#cfc8ba']])for(const [a,q] of lista){g.strokeStyle=col;g.lineWidth=a;g.beginPath();q.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}}
function minimapa(){const g=mini.getContext('2d'),R_=600,k_=140/R_,aqui=(x,y)=>[140+(x-p.x)*k_,140+(y-p.y)*k_];
 g.fillStyle='#3c5a30';g.fillRect(0,0,280,280);g.drawImage(base,(p.x-R_)*.2,(p.y-R_)*.2,R_*.4,R_*.4,0,0,280,280);
 const punto2=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
 for(const e of z)punto2(...aqui(e.x,e.y),5,'#ff3030');for(const q of civ)punto2(...aqui(q.x,q.y),5,'#40c8ff');for(const o of cajas)punto2(...aqui(o.x,o.y),4,o.tipo=='m'?'#ffd000':'#ff8a8a');
 const l=lugares[capitulos[cap]?capitulos[cap][0]:5];let [ox,oy]=aqui(l[1],l[2]);const d=Math.hypot(ox-140,oy-140);if(d>124){ox=140+(ox-140)/d*124;oy=140+(oy-140)/d*124}punto2(ox,oy,10,'#ffe14a');
 g.save();g.translate(140,140);g.rotate(Math.atan2(Math.sin(th),-Math.cos(th)));g.fillStyle='#fff';g.beginPath();g.moveTo(0,-14);g.lineTo(9,10);g.lineTo(-9,10);g.fill();g.restore();
 g.fillStyle='#fff';g.font='bold 22px Georgia';g.textAlign='center';g.fillText('N',140,24)}
function marcadores(){const v=Math.max(0,p.h);vida.style.cssText='height:100%;width:'+v+'%;background:'+(v>60?'#3fbf4a':v>30?'#f0b020':'#e02a20');
 rojo.style.opacity=Math.max(dolor/25,v<30?.45:0);minimapa()}
