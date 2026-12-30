/* Rueda de armas: mantener Tab, apuntar con el mouse y soltar. El tiempo se ralentiza mientras está abierta. */
let ruedaAbierta=false,rx_=0,ry_=0,selR=null;
const rueda=document.createElement('div');rueda.className='rueda';rueda.hidden=true;document.getElementById('j').append(rueda);
const centroR=document.createElement('div');centroR.className='centro';rueda.append(centroR);
const gajos=ORDEN_ARMAS.map((id,i)=>{const b=document.createElement('button'),a=(i/8)*Math.PI*2-Math.PI/2;b.type='button';b.style.left=50+Math.cos(a)*36+'%';b.style.top=50+Math.sin(a)*36+'%';b.innerHTML='<img alt="'+ARMAS[id].n+'" src="'+iconos[id]+'"><span></span>';b.onpointerdown=e=>{e.preventDefault();e.stopPropagation();if(p.armas[id]){selR=id;cerrarRueda()}};rueda.append(b);return b});
function abrirRueda(){if(pausa||modo!=0||ruedaAbierta)return;ruedaAbierta=true;rx_=ry_=0;selR=p.arma;fuego=tiro=false;rueda.hidden=false;pintarRueda()}
function cerrarRueda(){if(!ruedaAbierta)return;ruedaAbierta=false;rueda.hidden=true;tiro=false;if(selR)elegirArma(selR)}
function moverRueda(dx,dy){rx_+=dx;ry_+=dy;const d=Math.hypot(rx_,ry_);if(d>90){rx_*=90/d;ry_*=90/d}if(d<18)return;const i=Math.round((Math.atan2(ry_,rx_)+Math.PI/2)/(Math.PI/4)+8)%8,id=ORDEN_ARMAS[i];if(p.armas[id]&&id!=selR){selR=id;sonar('rueda');pintarRueda()}}
function pintarRueda(){ORDEN_ARMAS.forEach((id,i)=>{const b=gajos[i],a=ARMAS[id];b.className=(p.armas[id]?'':'vacia ')+(selR==id?'activa':'');b.lastChild.textContent=!p.armas[id]?'—':a.cuerpo?'':a.lanza?(p.carg[id]+p.mun[id]):p.carg[id]+' / '+p.mun[id]});centroR.innerHTML='<b>'+ARMAS[selR].n+'</b><small>'+pesos(p.plata)+'</small>'}
