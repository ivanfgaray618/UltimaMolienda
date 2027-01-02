/* Música y radio. El menú y las pantallas de carga tienen su tema; las demás canciones y las emisoras de verdad suenan en el radio del carro.
   Todo va con <audio>, que también funciona al abrir el juego como archivo y con transmisiones en vivo. */
const pistaM=n=>'src/sound/'+encodeURIComponent(n)+'.mp3',ajM=(k_,d)=>typeof AJ=='undefined'||AJ[k_]===undefined?d:AJ[k_];
const MUSICA={menu:'Apocalipsis Villeta',carga:'Jungle Decay',el:{},cual:'',fuerza:0};
function elementoM(k_){let e=MUSICA.el[k_];if(!e){e=MUSICA.el[k_]=new Audio(pistaM(MUSICA[k_]));e.loop=true;e.preload='auto';e.volume=0}return e}
const sonarEl=e=>{if(!e.paused||e._pide)return;e._pide=true;const r=e.play();if(r&&r.then)r.then(()=>e._pide=false,()=>{e._pide=false;e._no=performance.now()});else e._pide=false};
/* Qué debería sonar ahora mismo: '' es nada */
function musicaQueToca(){if(document.querySelector('.pantalla-carga:not(.sale)'))return'carga';if(typeof enPartida=='undefined'||document.hidden)return'';return!enPartida?'menu':''}
function avanzarMusica(dt){const q=musicaQueToca(),v=ajM('musica',70)/100*ajM('volumen',80)/100*.8;MUSICA.cual=q;for(const k_ of['menu','carga']){if(k_!=q&&!MUSICA.el[k_])continue;const e=elementoM(k_),m=k_==q?v:0;e.volume=Math.max(0,Math.min(1,e.volume+(m-e.volume)*Math.min(1,dt*(m>e.volume?1.6:3.2))));if(m>0&&e.paused&&!(performance.now()-(e._no||-1e9)<400))sonarEl(e);else if(!m&&e.volume<.012&&!e.paused){e.pause();if(k_=='carga')e.currentTime=0}}}
for(const q of['pointerdown','keydown','touchend'])addEventListener(q,()=>{for(const k_ in MUSICA.el)MUSICA.el[k_]._no=0;RADIO.no=0},true);
/* ---- Emisoras ---- en orden de frecuencia. Las de «vivo» son la señal por internet de cada emisora; «temas» es la del juego. */
const STW='https://playerservices.streamtheworld.com/api/livestream-redirect/',MDS=id=>'https://mdstrm.com/audio/'+id+'/icecast.audio';
const EMISORAS=[
 {id:'blu',f:89.9,n:'Blu Radio',g:'Noticias y opinión',l:'Bogotá',c:'#2f8fe0',u:STW+'BLURADIO.mp3'},
 {id:'mega',f:90.9,n:'La Mega',g:'Urbano y reguetón',l:'Bogotá',c:'#f2c230',u:MDS('632c9ae6660fef03fe3855fe')},
 {id:'javeriana',f:91.9,n:'Javeriana Estéreo',g:'Clásica, jazz y del mundo',l:'Bogotá',c:'#6f9fd8',u:'https://radio06.cehis.net/proxy/javerian?mp=%2Fstream'},
 {id:'lafm',f:94.9,n:'La FM',g:'Noticias y pop',l:'Bogotá',c:'#e0433a',u:MDS('632c9b23d1dcd7027f32f7fe')},
 {id:'molienda',f:96.1,n:'Molienda FM',g:'La banda sonora del juego',l:'Villeta',c:'#e0a040',temas:['Carretera y Sabor','Noche De Travesura','El Poeta','La Vida Bailando','Morning Light','Por Última Vez','Our War']},
 {id:'kalle',f:96.9,n:'La Kalle',g:'Popular y vallenato',l:'Bogotá',c:'#f07a2a',u:STW+'LA_KALLE.mp3'},
 {id:'activa',f:97.9,n:'RadioActiva',g:'Rock',l:'Bogotá',c:'#d8342c',u:STW+'RADIO_ACTIVA_SC'},
 {id:'w',f:99.9,n:'W Radio',g:'Noticias y música',l:'Bogotá',c:'#d9d4c8',u:STW+'WRADIO_SC'},
 {id:'caracol',f:100.9,n:'Caracol Radio',g:'Noticias y deportes',l:'Bogotá',c:'#3a78c8',u:STW+'CARACOL_RADIO_SC'},
 {id:'jazmar',f:101.3,n:'Jazmar Estéreo',g:'Tropical, ranchera y vallenato',l:'Villeta',c:'#5ec46a',u:'https://radiohd.streaminghd.co:9398/stream'},
 {id:'candela',f:101.9,n:'Candela Estéreo',g:'Tropical y popular',l:'Bogotá',c:'#f2602a',u:STW+'CANDELAESTEREO_SC'},
 {id:'tropicana',f:102.9,n:'Tropicana',g:'Salsa y tropical',l:'Bogotá',c:'#30b8a8',u:STW+'TROPICANA_SC'},
 {id:'lax',f:103.9,n:'La X',g:'Pop y electrónica',l:'Bogotá',c:'#b45af0',u:'https://s5.radio.co/s980fc5249/listen'},
 {id:'vibra',f:104.9,n:'Vibra',g:'Romántica',l:'Bogotá',c:'#f06aa0',u:STW+'VIBRA_SC'},
 {id:'olimpica',f:105.9,n:'Olímpica Stereo',g:'Vallenato y tropical',l:'Bogotá',c:'#e8b020',u:STW+'OLP_BOGOTAAAC.aac'}];
const emisoraDe=id=>EMISORAS.findIndex(q=>q.id==id);
const RADIO={i:-1,el:null,est:'',no:0,tema:0,sube:0,cel:false,ver:0,abierto:false,mant:0,sel:0,acum:0,intentos:0,prox:0,ult:null,estatica:null};
/* est: '' apagada · busca · suena · fuera (la emisora no está transmitiendo) · red (sin internet) */
function soltarEl(){const e=RADIO.el;if(!e)return;e.onplaying=e.onerror=e.onended=e.onstalled=e.onwaiting=null;e.pause();e.removeAttribute('src');try{e.load()}catch(_){}RADIO.el=null}
function encenderEl(){soltarEl();const E=EMISORAS[RADIO.i];if(!E)return;const e=new Audio(),yo_=e;RADIO.el=e;RADIO.est='busca';RADIO.pide=performance.now();e.volume=0;e.preload='auto';
 e.onplaying=()=>{if(RADIO.el!==yo_)return;RADIO.est='suena';RADIO.intentos=0};e.onerror=()=>{if(RADIO.el!==yo_)return;falloRadio()};
 if(E.temas){e.src=pistaM(E.temas[RADIO.tema%E.temas.length]);e.onended=()=>{if(RADIO.el!==yo_)return;RADIO.tema++;encenderEl()};/* la emisora ya venía sonando */if(RADIO.entra){const f=RADIO.entra;RADIO.entra=0;e.onloadedmetadata=()=>{if(isFinite(e.duration))e.currentTime=e.duration*f}}}else e.src=E.u+(RADIO.intentos?(E.u.includes('?')?'&':'?')+'r='+Date.now():'');RADIO.no=0}
function falloRadio(){soltarEl();RADIO.est=navigator.onLine===false?'red':'fuera';RADIO.intentos++;RADIO.prox=performance.now()+Math.min(60,6*RADIO.intentos)*1e3}
function sintonizar(i,callado){const n=EMISORAS.length;i=i<0?-1:i%n;if(i!=RADIO.i||i>=0&&!RADIO.el){RADIO.i=i;RADIO.intentos=0;if(i<0){soltarEl();RADIO.est=''}else{if(EMISORAS[i].temas){RADIO.tema=Math.random()*EMISORAS[i].temas.length|0;RADIO.entra=Math.random()*.55}encenderEl();if(typeof sonar=='function'&&!callado)sonar('rueda')}}if(typeof cel!='undefined')cel.radio=i;RADIO.sel=i;if(!callado)RADIO.ver=performance.now()+5200;pintarRadio()}
/* Cambia de canción dentro de la emisora del juego */
function saltarTema(d=1){const E=EMISORAS[RADIO.i];if(!E||!E.temas)return;RADIO.tema=(RADIO.tema+d+E.temas.length)%E.temas.length;RADIO.entra=0;encenderEl();RADIO.ver=performance.now()+5200;pintarRadio()}
function ponerRadio(i){RADIO.cel=i>=0;if(i>=0)guardarEmisora(i);sintonizar(i)}
function guardarEmisora(i){if(typeof AJ=='undefined')return;AJ.emisora=i<0?'no':EMISORAS[i].id;guardarAjustes()}
function rotarRadio(d=1){const n=EMISORAS.length+1,i=((RADIO.i+1+d)%n+n)%n-1;guardarEmisora(i);sintonizar(i)}
const volRadio=()=>ajM('radio',70)/100*ajM('volumen',80)/100;
function avanzarRadio(dt){const ya=performance.now();if(typeof enPartida=='undefined'||!p)return;const mo=enPartida&&!p.fuera&&p.moto,conR=mo&&!esBici(mo)?mo:null;
 /* al subirse, el radio sigue en la última emisora; al bajarse se queda en el carro */if(conR!==RADIO.ult){RADIO.ult=conR;if(conR&&!RADIO.cel){const i=AJ.emisora=='no'?-1:Math.max(0,emisoraDe(AJ.emisora||'molienda'));if(conR.mo.carro||AJ.emisora)sintonizar(i);}else if(!conR&&!RADIO.cel)sintonizar(-1,true);if(!conR)cerrarEstereo(false)}
 if(!enPartida&&RADIO.i>=0){RADIO.cel=false;sintonizar(-1,true)}
 const e=RADIO.el;if(RADIO.i>=0&&!e&&ya>RADIO.prox)encenderEl();if(e){const disco=typeof musD!='undefined'&&musD.disco,m=document.hidden||disco||!conSonido?0:volRadio()*(pausa?.35:conR?conR.mo.carro?.85:.6:.45);e.volume=Math.max(0,Math.min(1,e.volume+(m-e.volume)*Math.min(1,dt*4)));if(e.paused&&!e.ended&&ya-RADIO.no>900){RADIO.no=ya;sonarEl(e)}if(RADIO.est=='busca'&&ya-RADIO.pide>14000&&!e.paused&&e.readyState<2)falloRadio();else if(RADIO.est=='busca'&&!EMISORAS[RADIO.i].temas&&ya-RADIO.pide>22000)falloRadio()}
 /* ruido entre emisoras */if(ac&&ruidoBuf&&maestro){if(!RADIO.estatica&&RADIO.est=='busca'){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=ruidoBuf;s.loop=true;f.type='bandpass';f.frequency.value=2200;f.Q.value=.6;g.gain.value=0;s.connect(f);f.connect(g);g.connect(maestro);s.start();RADIO.estatica=g}if(RADIO.estatica)RADIO.estatica.gain.setTargetAtTime(RADIO.est=='busca'&&RADIO.i>=0&&ya-RADIO.pide<5000&&!document.hidden&&!pausa?.05*volRadio():0,ac.currentTime,.08)}
 if(RADIO.mant&&!RADIO.abierto&&ya-RADIO.mant>320){RADIO.mant=0;abrirEstereo()}if(RADIO.est!=RADIO.estP||ya-(RADIO.tP||0)>400){RADIO.estP=RADIO.est;RADIO.tP=ya;pintarRadio()}}
/* ---- Radio en pantalla ---- Un toque de la tecla pasa a la siguiente y asoma la barra; mantenida abre el equipo completo. */
const barraR=document.createElement('div');barraR.className='barra-radio';barraR.hidden=true;barraR.innerHTML='<b></b><div><strong></strong><span></span></div><i class="ondas"><u></u><u></u><u></u><u></u></i>';
const estereo=document.createElement('section');estereo.className='estereo';estereo.hidden=true;estereo.setAttribute('aria-label','Radio del carro');
estereo.innerHTML='<header><output><b></b><small>MHz · FM</small></output><div><strong></strong><span></span><em></em></div><i class="ondas"><u></u><u></u><u></u><u></u><u></u><u></u><u></u></i></header><div class="dial"><svg viewBox="0 0 1000 64" preserveAspectRatio="none" aria-hidden="true"></svg><div class="nums"></div><i class="aguja"></i></div><div class="tema-r"><button type="button" aria-label="Canción anterior">⏮</button><span><u></u></span><button type="button" aria-label="Canción siguiente">⏭</button></div><nav></nav><footer><label>Volumen<input type="range" min="0" max="100" step="5" aria-label="Volumen del radio"></label><p></p></footer>';
const xDial=f=>(f-88)/(108-88)*96+2;
{const s=estereo.querySelector('svg');let d='';for(let i=0;i<=100;i++){const x=20+i*9.6,l=i%10==0?34:i%5==0?24:14;d+='M'+x+' 64v-'+l}s.innerHTML='<path d="'+d+'" stroke="#fff" stroke-opacity=".55" stroke-width="2" fill="none" vector-effect="non-scaling-stroke"/>';const n=estereo.querySelector('.nums');for(let f=88;f<=108;f+=2){const q=document.createElement('span');q.textContent=f;q.style.left=xDial(f)+'%';n.append(q)}EMISORAS.forEach(E=>{const q=document.createElement('i');q.style.left=xDial(E.f)+'%';q.style.background=E.c;n.append(q)});
 const nav=estereo.querySelector('nav');[{n:'Apagar',f:0,c:'#777'},...EMISORAS].forEach((E,j)=>{const b=document.createElement('button');b.type='button';b.style.setProperty('--c',E.c);b.innerHTML='<b></b><span></span>';b.firstChild.textContent=E.f?E.f.toFixed(1):'—';b.lastChild.textContent=E.n;b.onclick=()=>{guardarEmisora(j-1);if(!p.moto)RADIO.cel=j>0;sintonizar(j-1)};nav.append(b)});
 const [a,b]=estereo.querySelectorAll('.tema-r button');a.onclick=()=>saltarTema(-1);b.onclick=()=>saltarTema(1);const v=estereo.querySelector('input');v.oninput=()=>{AJ.radio=+v.value;guardarAjustes()};
 estereo.onpointerdown=e=>e.stopPropagation();barraR.onpointerdown=e=>{e.stopPropagation();e.preventDefault();RADIO.abierto?cerrarEstereo(false):abrirEstereo(true)};document.getElementById('j').append(barraR,estereo)}
function letreroR(){const E=EMISORAS[RADIO.i];if(!E)return['Radio apagada',''];const q=RADIO.est;return[E.n,q=='fuera'?'Fuera del aire en este momento. Sigo buscando la señal.':q=='red'?'Sin internet: esta emisora es en vivo.':q=='busca'?'Sintonizando…':E.temas?E.temas[RADIO.tema%E.temas.length]:E.g+' · '+E.l]}
const relojR=s=>isFinite(s)?(s/60|0)+':'+String(s%60|0).padStart(2,'0'):'';
function pintarRadio(){if(typeof enPartida=='undefined'||!p)return;const E=EMISORAS[RADIO.i],ya=performance.now(),mo=p.moto&&!esBici(p.moto),[a,b]=letreroR(),ver=enPartida&&!pausa&&!RADIO.abierto&&(ya<RADIO.ver||tactil&&mo);barraR.hidden=!ver;barraR.classList.toggle('chica',ver&&ya>=RADIO.ver);
 if(ver){barraR.style.setProperty('--c',E?E.c:'#888');barraR.classList.toggle('suena',RADIO.est=='suena');barraR.children[0].textContent=E?E.f.toFixed(1):'OFF';barraR.querySelector('strong').textContent=a;barraR.querySelector('span').textContent=b}
 if(!RADIO.abierto)return;const q=estereo,e=RADIO.el;q.style.setProperty('--c',E?E.c:'#888');q.classList.toggle('suena',RADIO.est=='suena');q.querySelector('output b').textContent=E?E.f.toFixed(1):'--.-';q.querySelector('header strong').textContent=a;q.querySelector('header span').textContent=b;const em=q.querySelector('em');em.hidden=!E;em.textContent=E&&E.temas?'♪ Música del juego':'En vivo';em.classList.toggle('vivo',!!E&&!E.temas&&RADIO.est=='suena');q.querySelector('.aguja').style.left=xDial(E?E.f:88)+'%';
 const t_=q.querySelector('.tema-r');t_.hidden=!(E&&E.temas);if(E&&E.temas&&e){t_.querySelector('u').style.width=(e.duration?e.currentTime/e.duration*100:0)+'%';t_.querySelector('span').dataset.t=relojR(e.currentTime)+' / '+relojR(e.duration)}
 [...q.querySelector('nav').children].forEach((n,j)=>{const s=j-1==RADIO.i;if(s!=(n.getAttribute('aria-pressed')=='true')){n.setAttribute('aria-pressed',s);if(s)n.scrollIntoView({block:'nearest',inline:'center'})}});const v=q.querySelector('input');if(document.activeElement!==v)v.value=AJ.radio;
 q.querySelector('footer p').textContent=tactil?'Toca una emisora':conMando?'Palanca derecha: cambiar · suelta para cerrar':'Mouse o rueda: cambiar · suelta '+nombreTecla(teclaDe('x'))+' para cerrar'}
function abrirEstereo(fijo){if(RADIO.abierto||!enPartida||pausa)return;RADIO.abierto=true;RADIO.fijo=!!fijo;RADIO.acum=0;estereo.hidden=false;pintarRadio()}
function cerrarEstereo(muestra=true){RADIO.mant=0;if(!RADIO.abierto)return;RADIO.abierto=RADIO.fijo=false;estereo.hidden=true;if(muestra)RADIO.ver=performance.now()+2500;pintarRadio()}
function moverEstereo(d){RADIO.acum+=d;while(Math.abs(RADIO.acum)>=46){const s=Math.sign(RADIO.acum);RADIO.acum-=s*46;const i=Math.max(-1,Math.min(EMISORAS.length-1,RADIO.i+s));if(i!=RADIO.i){guardarEmisora(i);sintonizar(i)}}}
/* tecla o botón del radio: abajo empieza a contar, arriba decide si fue toque o mantenida */
function radioAbajo(){if(!p.moto||esBici(p.moto))return;RADIO.mant=performance.now()}
function radioArriba(){if(RADIO.abierto&&!RADIO.fijo)return cerrarEstereo();if(RADIO.mant){RADIO.mant=0;if(p.moto)rotarRadio()}}
addEventListener('mousemove',e=>{if(!RADIO.abierto||RADIO.fijo)return;e.stopImmediatePropagation();moverEstereo(e.movementX||0)},true);
addEventListener('pointermove',e=>{if(RADIO.abierto&&!RADIO.fijo&&e.pointerType=='mouse')e.stopImmediatePropagation()},true);
addEventListener('wheel',e=>{if(!RADIO.abierto||RADIO.fijo)return;e.stopImmediatePropagation();moverEstereo(Math.sign(e.deltaY||e.deltaX)*46)},true);
addEventListener('pointerdown',e=>{if(RADIO.fijo&&!estereo.contains(e.target)&&!barraR.contains(e.target))cerrarEstereo(false)},true);
addEventListener('keyup',e=>{if(RADIO.mant||RADIO.abierto&&!RADIO.fijo)if(typeof traducir=='function'&&traducir(e)=='x')radioArriba()});
addEventListener('blur',()=>{if(!RADIO.fijo)cerrarEstereo(false)});
{let u=performance.now();setInterval(()=>{const a=performance.now(),dt=Math.min(.25,(a-u)/1e3);u=a;avanzarMusica(dt);if(typeof enPartida!='undefined'&&typeof musD!='undefined'){avanzarRadio(dt);motoresAjenos()}},50)}
