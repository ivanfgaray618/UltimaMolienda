/* Lo común a los modos: empezar y salir, acciones que toman tiempo, estar derribado, mirar a otros, avisos y tablero. */
/* --- Acciones que toman tiempo (abrir, curarse, levantar a alguien) --- */
function hacer(txt,T,f,camina){p.hace={txt,T,n:0,f,x:p.x,y:p.y,camina}}
function avanzarHacer(){const h=p.hace;if(!h)return;if(p.derribado||p.fuera||p.moto||fuego||tiro||voltereta>0||Math.hypot(p.x-h.x,p.y-h.y)>(h.camina?1e9:4)||p.h<(h.h0===undefined?h.h0=p.h:h.h0)-8||h.si&&!h.si()){p.hace=null;if(h.deja)h.deja();return}if(h.camina)p.lento=2;if(h.cada)h.cada();if(++h.n>=h.T){p.hace=null;h.f()}}
/* Derribado o fuera no se puede hacer casi nada */
const incapaz=()=>!!(p.derribado||p.fuera);
function avanzarDerribado(){const d=p.derribado;if(!d)return;p.post=2;d.n++;if(!(d.ayuda>0))d.h-=modoJ().sangra||.028;else d.ayuda--;p.h=Math.max(1,p.h);if(d.h<=0)caer(yo,p.quienT||null,null)}
/* --- Empezar y salir --- */
let mirado=null;
function limpiarModo(){for(const c_ of combs)soltarCuerpo(c_);combs=[];limpiarBotin();const m=modoJ();if(m&&m.salir)m.salir();tipoJuego='historia';yo.id=0;yo.pasivo=false;yo.bajas=0;mirado=null;tablero.hidden=true;noticias.innerHTML='';fichaN.innerHTML='';document.body.classList.remove('en-modo');for(const n of nombresC.values())n.remove();nombresC.clear();for(const e of numerosD)e.n.hidden=true;for(const id in objetosM)objetosM[id].visible=false;for(const a of anillos)a.visible=false}
/* Jugador nuevo para un modo: sin plata, sin historia y con lo puesto */
function empezarModo(tipo,op={}){limpiarMundo();tipoJuego=tipo;enPartida=true;document.body.classList.add('en-modo');cap=0;finCap=false;tJugado=ultAuto=0;
 p={x:inicioFlota[0],y:inicioFlota[1],h:100,vx:0,vy:0,plata:0,bajas:0,arma:'machete',armas:{},carg:{},mun:{},rar:{},curas:{},escudo:0,eq:1,moto:null,aire:100,est:100,acc:{},accT:{},mis:null};rearmarTodo();darArma('machete');z=[];cajas=[];civ=[];victimas.length=0;nComb=1;yo.id=op.yoId||0;
 for(const q of personasHistoria){q.visible=false;if(q.cuerpo)q.cuerpo.visible=false}adoptar(tipo=='libre'?personaje.mascota:'no');poblarMotos();ruta_=[];rutaO=null;tablero.hidden=false;ultTab='';modoJ().empezar(op);focoListo=false;camP.lista=false}
function quitarTrafico(){for(const m of motos)if(m.piloto){S.remove(m.piloto.m);m.piloto=null}for(const m of motos){m.alarma=false;m.usada=true}}
function abandonarModo(){if(typeof salirRed=='function')salirRed();limpiarModo();irAlTitulo()}
/* Cierre de partida: título, texto y opciones */
function cerrarModo(tit,txt,ops){sonarMotor(null);decir(tit,txt,[...ops,['Menú principal',abandonarModo]])}
/* --- Mirar a otros cuando quedas fuera --- El cuerpo invisible sigue a quien se mira */
function mirarOtro(){const l=equipoDe(p.eq).filter(q=>!q.yo&&q.estado!='muerto'),v=combs.filter(q=>q.estado!='muerto');const o=l.length?l:p.ultimo&&!p.ultimo.yo&&p.ultimo.estado!='muerto'?[p.ultimo]:v;mirado=o[(o.indexOf(mirado)+1)%o.length]||null}
function espectar(){if(!mirado||mirado.estado=='muerto')mirarOtro();if(tiro){tiro=false;mirarOtro()}fuego=false;p.vx=p.vy=0;if(mirado){p.x=mirado.x;p.y=mirado.y;p.px=mirado.px;p.py=mirado.py;salto=p.psalto=mirado.alto;}}
/* --- Un tick de cualquier modo --- */
function pasoModo(){const m=modoJ();if(!m)return;avanzarHacer();avanzarDerribado();if(p.sinDano>0)p.sinDano--;if(p.lento>0)p.lento--;recogerSolo();m.paso()}
/* Lo que haría la tecla E en un modo */
function interaccionModo(){if(p.hace)return{txt:p.hace.txt,f:()=>{const h=p.hace;p.hace=null;if(h.deja)h.deja()}};if(incapaz())return null;const c_=equipoDe(p.eq).find(q=>!q.yo&&q.estado=='caido'&&Math.hypot(q.x-p.x,q.y-p.y)<13);if(c_)return{txt:'Levantar a '+c_.n+' (E)',f:()=>levantarA(c_)};const m=modoJ();return m.interaccion&&m.interaccion()||interaccionBotin()}
function levantarA(c_){hacer('Levantando a '+c_.n+'…',modoJ().tRevive||300,()=>revivir(c_,yo),false);p.hace.cada=()=>{c_.levantan=true;if(typeof redAyuda=='function')redAyuda(c_)};p.hace.si=()=>c_.estado=='caido'}
/* Un compañero levanta al que está en el suelo */
function ayudarCaido(c_,lista){const q=lista.find(o=>o!==c_&&o.estado=='caido'&&Math.hypot(o.x-c_.x,o.y-c_.y)<(modoJ().lejosRevive||260)&&!combs.some(k_=>k_!==c_&&k_.ayuda===o));if(!q){c_.ayuda=null;c_.tAyu=0;return false}c_.ayuda=q;const d=Math.hypot(q.x-c_.x,q.y-c_.y);c_.tAyu=d>8?(c_.tAyu||0)+1:c_.tAyu;/* si algo estorba, estira el brazo */if(d>8+Math.min(9,Math.max(0,(c_.tAyu||0)-160)/30)){c_.tRev=0;caminarA(c_,q.x,q.y,1.02);return true}c_.post=1;c_.r=Math.atan2(q.x-c_.x,q.y-c_.y);if(q.yo)p.derribado.ayuda=3;else q.levantan=true;if(q.remoto&&typeof redAyuda=='function')redAyuda(q);if(q.yo&&c_.tRev%30==0){aviso=c_.n+' te está levantando';avisoT=40}if((c_.tRev=(c_.tRev||0)+1)>=(modoJ().tRevive||300)){c_.tRev=0;c_.ayuda=null;revivir(q,c_)}return true}
/* ==== Tablero ==== */
const tablero=nodo('div','');tablero.className='tablero';tablero.hidden=true;tablero.innerHTML='<div class="cuenta"></div><ul class="escuadra"></ul>';const fichaN=nodo('div','');fichaN.className='curas';const noticias=nodo('div','');noticias.className='noticias';noticias.setAttribute('role','log');
const flechaD=nodo('div','');flechaD.className='golpe-de';flechaD.hidden=true;const velaT=nodo('div','');velaT.className='vela-t';velaT.hidden=true;
let ultTab='',golpeT=0,golpeA=0;
function golpeDesde(q){golpeT=1;golpeA=Math.atan2(q.x-p.x,q.y-p.y)}
const numCasa=s=>(s/60|0)+':'+String(s%60|0).padStart(2,'0');
function pintarTablero(){const m=modoJ();if(!m)return;const l=equipoDe(p.eq).filter(q=>!q.yo),dat=m.cuenta(),cur=Object.keys(CURAS).filter(k_=>p.curas&&p.curas[k_]>0),clave=dat.map(q=>q.join(':')).join('|')+l.map(q=>q.n+q.estado+(q.h|0)+(q.escudo|0)).join()+cur.map(k_=>k_+p.curas[k_]).join()+conMando+tactil+(p.derribado?p.derribado.h|0:'')+(mirado&&p.fuera?mirado.id:'');
 if(clave==ultTab)return;ultTab=clave;const [cu,es]=tablero.children;cu.innerHTML='';for(const [v,n] of dat){const b=document.createElement('span'),s=document.createElement('strong');s.textContent=v;b.append(s,n);cu.append(b)}
 es.innerHTML='';for(const q of l){const li=document.createElement('li'),n=document.createElement('span');li.className=q.estado;n.textContent=q.n+(q.estado=='caido'?' · derribado':q.estado=='muerto'?' · fuera':'');const b=document.createElement('b'),e=document.createElement('i'),h=document.createElement('i');e.className='esc';e.style.width=Math.max(0,q.escudo)+'%';h.style.width=(q.estado=='muerto'?0:Math.max(0,q.h))+'%';b.append(h,e);li.append(n,b);es.append(li)}
 ponerFichas(cur);
 if(p.fuera&&mirado){const s=document.createElement('p');s.textContent='Miras a '+mirado.n;const i=document.createElement('small');i.textContent=tactil?'Dispara para cambiar':'Clic para cambiar';s.append(i);fichaN.append(s)}
 if(p.derribado){const s=document.createElement('p');s.textContent='Estás en el suelo';const i=document.createElement('small');i.textContent='Aguanta '+Math.ceil(p.derribado.h)+' · arrástrate hasta tu equipo';s.append(i);fichaN.append(s)}}
function ponerFichas(cur){fichaN.innerHTML='';if(!cur.length||p.fuera)return;const g=mejorCura();let en=cur.includes('tinto')?'tinto':'bloque';for(const k_ of cur){const s=document.createElement('button');s.type='button';s.tabIndex=-1;s.className=k_==g||k_==en?'lista':'';s.style.setProperty('--c',CURAS[k_].c);if((k_==g||k_==en)&&!tactil)s.innerHTML='<i>'+glifo(k_==g?'curar':'energia')+'</i>';s.append(CURAS[k_].n+' × '+p.curas[k_]);s.onclick=()=>curarse(k_);fichaN.append(s)}}
let ultFi='';function fichasHistoria(){const cur=p.curas?Object.keys(CURAS).filter(k_=>p.curas[k_]>0):[],q=cur.map(k_=>k_+p.curas[k_]).join()+(p.h|0)+(p.escudo|0)+(p.brio>0)+conMando+tactil;if(q!=ultFi){ultFi=q;ponerFichas(cur)}}
/* Ranuras de armas de los modos: ícono, número y color de la rareza */
const ranN=nodo('div','');ranN.className='ranuras';let ultRan='';
function pintarRanuras(){const v=!enHistoria()&&!plano&&!p.fuera&&modo==0;ranN.hidden=!v;if(!v)return;const l=armasP(),q=l.map(id=>id+p.rar[id]+p.carg[id]+'/'+p.mun[id]).join()+p.arma+tactil;if(q==ultRan)return;ultRan=q;ranN.innerHTML='';for(let i=0;i<TOPE_ARMAS;i++){const id=l[i],b=document.createElement('button');b.type='button';b.tabIndex=-1;if(id){b.style.setProperty('--c',ARMAS[id].lanza?'#8a8f94':RAREZAS[p.rar[id]||0].c);b.className=id==p.arma?'activa':'';b.innerHTML='<img alt="'+ARMAS[id].n+'" src="'+iconos[id]+'"><span>'+(ARMAS[id].lanza?p.carg[id]+p.mun[id]:p.carg[id])+'</span>'+(tactil?'':'<kbd>'+(i+2)+'</kbd>');b.onpointerdown=e=>{e.stopPropagation();elegirArma(id)}}else b.className='libre';ranN.append(b)}}
/* Quién cayó y por quién */
function noticia(q,va,quien,arma){const d=document.createElement('p'),a=document.createElement('b'),b=document.createElement('b');b.textContent=q.n;b.className=q.eq===p.eq?'mio':'';if(quien&&quien!==q){a.textContent=quien.n;a.className=quien.eq===p.eq?'mio':'';d.append(a,va=='caido'?' derribó a ':' eliminó a ',b)}else d.append(b,va=='caido'?' cayó al suelo':' quedó fuera');if(arma&&ARMAS[arma]){const s=document.createElement('small');s.textContent=ARMAS[arma].n;d.append(s)}noticias.append(d);while(noticias.children.length>5)noticias.firstChild.remove();setTimeout(()=>d.remove(),7000);
 if(quien===yo){aviso=va=='caido'?'Derribaste a '+q.n:'Eliminaste a '+q.n;avisoT=130;sonar('dinero')}}
/* --- Números de daño y nombres sobre la cabeza --- */
const numerosD=[],nombresC=new Map(),_nd=new THREE.Vector3();let iNumD=0;
for(let i=0;i<14;i++){const n=nodo('b','');n.className='num-dano';n.hidden=true;numerosD.push({n,v:0})}
function numeroDano(x,y,z_,d,col){const q=numerosD.find(q=>q.v>.75&&Math.hypot(q.x-x,q.z-z_)<4);if(q){q.d+=d;q.x=x;q.y=y;q.z=z_;q.v=1;q.n.textContent=q.d;q.n.style.color=col;return}const o=numerosD[iNumD++%14];Object.assign(o,{x,y,z:z_,v:1,d});o.n.textContent=d;o.n.style.color=col;o.n.hidden=false}
function enPantalla(x,y,z_){_nd.set(x,y,z_).applyMatrix4(camara().matrixWorldInverse);if(!enIso()&&_nd.z>-1)return null;_nd.applyMatrix4(camara().projectionMatrix);return Math.abs(_nd.x)<1.1&&Math.abs(_nd.y)<1.1?[(_nd.x*.5+.5)*c.clientWidth,(.5-_nd.y*.5)*c.clientHeight]:null}
function dibujarNombres(){for(const c_ of combs){const ver=!plano&&c_.m&&c_.m.visible&&!c_.oculto&&(!enemigos(yo,c_)||tipoJuego=='libre'&&Math.hypot(c_.x-p.x,c_.y-p.y)<150)&&c_.estado!='muerto',s=ver&&enPantalla(c_.m.position.x,c_.m.position.y+(c_.estado=='caido'?5:11.2),c_.m.position.z);let n=nombresC.get(c_);if(!s){if(n)n.hidden=true;continue}if(!n){n=nodo('span','');n.className='nombre-c';n.textContent=c_.n;nombresC.set(c_,n)}n.hidden=false;n.classList.toggle('caido',c_.estado=='caido');n.style.transform='translate('+s[0].toFixed(1)+'px,'+s[1].toFixed(1)+'px) translate(-50%,-100%)'}for(const [c_,n] of nombresC)if(!combs.includes(c_)){n.remove();nombresC.delete(c_)}}
/* De dónde vino el golpe: también en la historia */
function dibujarGolpe(dt){golpeT=Math.max(0,golpeT-dt*.9);flechaD.hidden=golpeT<=0||!!plano;if(golpeT>0){flechaD.style.opacity=golpeT;flechaD.style.transform='rotate('+((enIso()?giroIso+Math.PI:th)-golpeA)+'rad)'}}
/* Se llama en cada cuadro */
function dibujarModo(dt){dibujarGolpe(dt);if(cuadro%6==0)pintarRanuras();const m=modoJ();if(!m){if(cuadro%12==0){fichasHistoria();fichaN.style.visibility=plano||pausa&&!enPartida?'hidden':''}return}dibujarCombs(dt);dibujarBotin(dt);for(const q of numerosD){if(q.v<=0)continue;q.v-=dt*1.25;const s=enPantalla(q.x,q.y+(1-q.v)*4,q.z);q.n.hidden=!s||q.v<=0;if(s){q.n.style.transform='translate('+s[0].toFixed(1)+'px,'+s[1].toFixed(1)+'px) translate(-50%,-50%)';q.n.style.opacity=Math.min(1,q.v*2)}}
 if(m.dibujar)m.dibujar(dt);if(cuadro%6==0)pintarTablero();tablero.style.visibility=noticias.style.visibility=fichaN.style.visibility=plano?'hidden':''}
