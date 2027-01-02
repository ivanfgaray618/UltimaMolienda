/* Lo que comparten los deportes: ropa del partido, botones que se mantienen, planos de televisión, marcador y avisos.
   Un deporte es una actividad (empezarAct) con boton:true: así el clic, el clic derecho, C y Espacio llegan como botones de juego. */
const DEP={ropa:false};
/* La ropa del partido va solo sobre el cuerpo: "personaje" no cambia, así que no se guarda ni se pierde la de siempre */
const LIMPIO_D={mochila:'no',guante:false,abrigo:'no',bolso:'no',cara:'no',cadena:false,gorro:'no',patron:'liso',calzado:'tenis',bota:'#f0f0ec'};
function vestirDe(op){DEP.ropa=true;document.body.classList.add('en-deporte');vestirPersona(heroe,{...personaje,...LIMPIO_D,...op,det:DET_HEROE*calidadCuerpo})}
function devolverRopa(){if(!DEP.ropa)return;DEP.ropa=false;vestirPersona(heroe,{...personaje,det:DET_HEROE*calidadCuerpo})}
/* Botones: en cada tick, qué se acaba de apretar (dn), cuánto lleva (n) y qué se acaba de soltar (up, con n de lo que duró) */
function botonesD(a){const B=a.bot||(a.bot={izq:{},der:{},esp:{},c:{},q:{},r:{}}),lee={izq:fuego,der:derecho||boton||k.f,esp:k[' '],c:k.c,q:k.q,r:k.r};for(const i in B){const q=B[i],v=!!lee[i]&&!a.sinB;q.dn=v&&!q.on;q.up=!v&&!!q.on;q.n=v?(q.on?q.n+1:1):q.n||0;q.on=v}if(!lee.izq&&!lee.der&&!lee.esp&&!lee.c)a.sinB=false;return B}
/* --- Planos de televisión dentro de una actividad --- {de,a,mira,mira2,dur,fov,tit,sub,ini(),paso(f)} en coordenadas del mundo (o funciones) */
const rotuloD=nodo('div','');rotuloD.className='rotulo-d';rotuloD.hidden=true;
function cineD(a,l,fin){a.cine={l,i:-1,n:0,fin};a.sinB=true;document.body.classList.add('cine-d');sigCineD(a)}
function sigCineD(a){const s=a.cine;if(!s)return;s.i++;s.n=0;const q=s.l[s.i];if(!q){a.cine=null;a.fov=a.fovJ||0;a.sinB=true;rotuloD.hidden=true;document.body.classList.remove('cine-d');fundido();if(s.fin)s.fin();return}if(s.i)fundido();if(q.ini)q.ini();a.fov=q.fov||40;rotuloD.hidden=!q.tit;if(q.tit){rotuloD.innerHTML='<b></b><span></span>';rotuloD.firstChild.textContent=q.tit;rotuloD.lastChild.textContent=q.sub||'';rotuloD.style.animation='none';void rotuloD.offsetWidth;rotuloD.style.animation=''}}
/* Devuelve true mientras haya plano. El clic o Espacio pasan al siguiente. */
function pasoCineD(a){const s=a.cine;if(!s)return false;const q=s.l[s.i],B=botonesD(a);s.n++;if(q.paso)q.paso(Math.min(1,s.n/q.dur));if(s.n>=q.dur||s.n>14&&(B.izq.dn||B.esp.dn))sigCineD(a);return true}
const _cd1=new THREE.Vector3(),_cd2=new THREE.Vector3(),ptoD=v=>typeof v=='function'?v():v;
function camCineD(a){const s=a.cine,q=s.l[s.i],f=Math.min(1,(s.n+alfa)/q.dur),e=q.lineal?f:f*f*(3-2*f);_cd1.set(...ptoD(q.de));if(q.a)_cd1.lerp(_cd2.set(...ptoD(q.a)),e);const suelo=pisoEn(_cd1.x,_cd1.z)+1.5;C.position.set(_cd1.x,Math.max(suelo,_cd1.y),_cd1.z);_cd1.set(...ptoD(q.mira));if(q.mira2)_cd1.lerp(_cd2.set(...ptoD(q.mira2)),e);C.up.set(0,1,0);C.lookAt(_cd1);return true}
/* --- Textos --- */
const marcadorD=nodo('div','');marcadorD.className='marcador-d';marcadorD.hidden=true;const golpeD=nodo('div','');golpeD.className='golpe-d';golpeD.hidden=true;const granD=nodo('div','');granD.className='gran-d';granD.hidden=true;
const ayudaD=nodo('div','');ayudaD.className='ayuda-d';ayudaD.hidden=true;
function ponerMarcador(html){if(marcadorD.ult!==html){marcadorD.ult=html;marcadorD.innerHTML=html}marcadorD.hidden=false}
/* letrero corto de calidad: Perfecto, Temprano… */let golpeH=0,granH=0;
function letreroD(txt,tono_){golpeD.textContent=txt;golpeD.className='golpe-d '+(tono_||'');golpeD.hidden=false;golpeD.style.animation='none';void golpeD.offsetWidth;golpeD.style.animation='';golpeH=t+55}
function grandeD(txt,sub,T=130){granD.innerHTML='<b></b><span></span>';granD.firstChild.textContent=txt;granD.lastChild.textContent=sub||'';granD.hidden=false;granD.style.animation='none';void granD.offsetWidth;granD.style.animation='';granH=t+T}
function ayudasD(l){const k_=l.map(q=>q.join()).join('|')+conMando+mandoTipo+tactil;if(ayudaD.ult!==k_){ayudaD.ult=k_;ayudaD.innerHTML=l.map(([a,x])=>'<span><i>'+(a.startsWith('@')?'<kbd>'+nombreTecla(teclaDe(a.slice(1)))+'</kbd>':glifo(a))+'</i>'+x+'</span>').join('')}ayudaD.hidden=AJ.botones=='no'}
function textosD(){if(golpeH&&t>golpeH){golpeH=0;golpeD.hidden=true}if(granH&&t>granH){granH=0;granD.hidden=true}}
function limpiarD(){for(const q of[marcadorD,golpeD,granD,ayudaD,rotuloD,barraD,aroD])q.hidden=true;golpeH=granH=0;document.body.classList.remove('cine-d','en-deporte');devolverRopa()}
/* barra de fuerza vertical junto al jugador y aro de tiempo sobre la pelota */
const barraD=nodo('div','');barraD.className='barra-d';barraD.hidden=true;barraD.innerHTML='<i></i><b></b>';const aroD=nodo('div','');aroD.className='aro-d';aroD.hidden=true;aroD.innerHTML='<i></i><b></b>';
const _pv_=new THREE.Vector3();function enPantallaD(n,x,y,z_){_pv_.set(x,y,z_).project(C);const v=_pv_.z<1&&Math.abs(_pv_.x)<1.1&&Math.abs(_pv_.y)<1.1;n.style.transform='translate('+((_pv_.x+1)/2*c.clientWidth).toFixed(1)+'px,'+((1-_pv_.y)/2*c.clientHeight).toFixed(1)+'px)';return v}
function barraEn(f,verde,x,y,z_){barraD.hidden=f===null||pausa;if(f===null)return;enPantallaD(barraD,x,y,z_);barraD.lastChild.style.transform='scaleY('+Math.max(0,Math.min(1,f)).toFixed(3)+')';barraD.lastChild.className=f>.98?'pasa':verde&&f>=verde[0]&&f<=verde[1]?'bien':'';const g=barraD.firstChild;g.hidden=!verde;if(verde){g.style.bottom=verde[0]*100+'%';g.style.height=(verde[1]-verde[0])*100+'%'}}
/* --- Marca en el piso: a dónde va el tiro --- */
const marcaD=new THREE.Mesh(geoCache('marcaD',()=>new Molde().toro('#ffffff',2.6,.2,0,0,0,{rx:Math.PI/2,luz:1.4,s:40}).toro('#ffffff',.5,.2,0,0,0,{rx:Math.PI/2,luz:1.4,s:16}).geo()),new THREE.MeshBasicMaterial({color:'#ffd24a',transparent:true,opacity:.9,depthWrite:false}));marcaD.visible=false;marcaD.renderOrder=3;S.add(marcaD);
/* --- Poses que usan todos --- */
/* dar la mano: los dos cuerpos quedan de frente; w 0..1..0 */
function posarMano(m,w,f=0){posarCharla(m,false,f);const u=m.userData,e=u.ext,s=Math.sin(UNI.tiempo.value*13)*.08*w;e[1].rotation.set(-1.18*w+s,0,.12*w-.06);e[1].userData.art.rotation.set(-.42*w-s*.6,0,0);u.tronco.rotation.x=.03+.1*w;u.cabeza.rotation.x=.05*w}
/* celebrar: 0 puño, 1 brazos arriba, 2 cabizbajo, 3 salto con puño, 4 avioncito, 5 aplaude */
function celebrarD(m,tipo,T_){const u=m.userData,e=u.ext,en=Math.min(1,T_*4),w=Math.sin(T_*10);
 if(tipo==4){andar(m,T_*11,1.2);e[1].rotation.set(0,0,-1.45*en);e[3].rotation.set(0,0,1.45*en);e[1].userData.art.rotation.x=e[3].userData.art.rotation.x=-.06;u.tronco.rotation.z=Math.sin(T_*3)*.22*en;return}
 posarCharla(m,false,T_);if(tipo==0){e[1].rotation.set(-1.5*en-Math.max(0,w)*.5,0,-.2);e[1].userData.art.rotation.x=-1.9*en;e[3].rotation.set(-.3*en,0,.2);e[3].userData.art.rotation.x=-1.2*en;u.tronco.rotation.x=.16*en;u.cabeza.rotation.x=-.12*en}
 else if(tipo==1){const b=Math.abs(Math.sin(T_*5));for(const[i,s]of[[1,-1],[3,1]]){e[i].rotation.set(-2.85*en,0,s*(.25+b*.12));e[i].userData.art.rotation.x=-.25-b*.25}m.position.y+=b*.7*en;u.cabeza.rotation.x=-.25*en}
 else if(tipo==2){u.tronco.rotation.x=.3*en;u.cabeza.rotation.x=.42*en;for(const[i,s]of[[1,-1],[3,1]]){e[i].rotation.set(-.35*en,0,s*.42*en);e[i].userData.art.rotation.x=-1.05*en}}
 else if(tipo==3){const b=Math.max(0,Math.sin(Math.min(Math.PI,T_*4.2)));m.position.y+=b*3.2;e[1].rotation.set(-3*en,0,-.1);e[1].userData.art.rotation.x=-.3-b*.5;e[3].rotation.set(.3*b,0,.3);if(b>.1)for(const i of[0,2]){e[i].rotation.x=i?-.5*b:.3*b;e[i].userData.art.rotation.x=b}}
 else{const a=.5+.5*Math.sin(T_*16);for(const[i,s]of[[1,-1],[3,1]]){e[i].rotation.set(-1.25*en,s*-.55*en,s*(.1+a*.16));e[i].userData.art.rotation.x=-1.1*en}}}
Object.assign(sonidos,{aplauso:v=>{for(let i=0;i<16;i++)setTimeout(()=>ac&&golpeRuido(.05,1500+Math.random()*1800,.13*v,'bandpass',900),i*62+Math.random()*50)},publico:v=>{golpeRuido(1.9,900,.34*v,'bandpass',520);golpeRuido(1.5,1900,.12*v,'bandpass',900)},silbato:v=>{for(const f of[2650,2810])tono('sine',f,f*.99,.34,.13*v)},patada:v=>{tono('sine',170,60,.09,.55*v);golpeRuido(.05,900,.35*v,'lowpass',300)},poste:v=>{tono('triangle',920,700,.5,.4*v);tono('sine',1840,1500,.3,.15*v)},malla:v=>golpeRuido(.35,3400,.3*v,'bandpass',1900),balonB:v=>tono('sine',150,75,.1,.5*v),chirrido:v=>tono('sine',1900+Math.random()*700,2500,.06,.05*v)});
