/* Uniformes para fútbol, micro y baloncesto. Los equipos de fútbol llevan el nombre y los colores de clubes y selecciones reales, sin escudos ni marcas.
   [nombre, camisa, color 2, dibujo, pantaloneta, medias, nivel 1-5, [visitante: camisa, color 2, dibujo, pantaloneta, medias]] */
const EQUIPOS_F=[
 ['Atlético Nacional','#f4f4f0','#12803c','bastones','#f4f4f0','#f4f4f0',3,['#1a1c1e','#12803c','banda','#1a1c1e','#1a1c1e']],
 ['Millonarios','#1a3f9c','#f4f4f0','liso','#f4f4f0','#1a3f9c',3,['#f4f4f0','#1a3f9c','liso','#1a3f9c','#f4f4f0']],
 ['Independiente Santa Fe','#c8202a','#f4f4f0','liso','#f4f4f0','#c8202a',3,['#f4f4f0','#c8202a','franja','#c8202a','#f4f4f0']],
 ['América de Cali','#c8141e','#f4f4f0','liso','#c8141e','#c8141e',3,['#f4f4f0','#c8141e','liso','#f4f4f0','#f4f4f0']],
 ['Deportivo Cali','#0f7a3c','#f4f4f0','liso','#f4f4f0','#0f7a3c',2,['#f4f4f0','#0f7a3c','faja','#0f7a3c','#f4f4f0']],
 ['Junior','#f4f4f0','#c8202a','bastones','#1a3f8c','#f4f4f0',3,['#1a3f8c','#c8202a','liso','#1a3f8c','#1a3f8c']],
 ['Selección Colombia','#f5cf1a','#1a3f9c','liso','#1a3f9c','#c8202a',4,['#16203c','#f5cf1a','liso','#16203c','#16203c']],
 ['Real Madrid','#f6f6f2','#c8b06a','liso','#f6f6f2','#f6f6f2',5,['#22262c','#c8b06a','liso','#22262c','#22262c']],
 ['Barcelona','#a01a3c','#1a3a8c','bastones','#1a2a5c','#1a2a5c',5,['#f0d84a','#1a3a8c','liso','#f0d84a','#f0d84a']],
 ['Atlético de Madrid','#f4f4f0','#c8202a','bastones','#1a3a8c','#c8202a',4,['#1c2438','#c8202a','liso','#1c2438','#1c2438']],
 ['Manchester United','#c8141e','#f4f4f0','liso','#f4f4f0','#1a1c1e',4,['#f4f4f0','#1a1c1e','liso','#1a1c1e','#f4f4f0']],
 ['Manchester City','#7ab8e8','#f4f4f0','liso','#f4f4f0','#7ab8e8',5,['#22262c','#d8f04a','liso','#22262c','#22262c']],
 ['Liverpool','#b8101e','#e8c04a','liso','#b8101e','#b8101e',5,['#f4f0e4','#b8101e','liso','#1a1c1e','#f4f0e4']],
 ['Arsenal','#d0141e','#f4f4f0','liso','#f4f4f0','#d0141e',5,['#f0d84a','#1a2a5c','liso','#1a2a5c','#f0d84a']],
 ['Chelsea','#1a3fae','#f4f4f0','liso','#1a3fae','#f4f4f0',4,['#f4f4f0','#1a3fae','liso','#f4f4f0','#f4f4f0']],
 ['Bayern Múnich','#c8142a','#f4f4f0','liso','#c8142a','#c8142a',5,['#f4f4f0','#c8142a','aros','#f4f4f0','#f4f4f0']],
 ['Borussia Dortmund','#f5dc1a','#1a1c1e','liso','#1a1c1e','#f5dc1a',4,['#1a1c1e','#f5dc1a','liso','#1a1c1e','#1a1c1e']],
 ['Paris Saint-Germain','#1c2a54','#c8202a','banda','#1c2a54','#1c2a54',5,['#f4f4f0','#c8202a','banda','#f4f4f0','#f4f4f0']],
 ['Juventus','#f4f4f0','#1a1c1e','bastones','#f4f4f0','#f4f4f0',4,['#f0c8d4','#1a1c1e','liso','#f0c8d4','#f0c8d4']],
 ['Milan','#c0141e','#1a1c1e','bastones','#f4f4f0','#1a1c1e',4,['#f4f4f0','#c0141e','liso','#f4f4f0','#f4f4f0']],
 ['Inter','#1a4aa8','#1a1c1e','bastones','#1a1c1e','#1a1c1e',5,['#f4f4f0','#1a4aa8','franja','#f4f4f0','#f4f4f0']],
 ['Boca Juniors','#14306c','#f2c41a','faja','#14306c','#14306c',3,['#f2c41a','#14306c','faja','#f2c41a','#f2c41a']],
 ['River Plate','#f4f4f0','#d0141e','franja','#1a1c1e','#f4f4f0',3,['#1a1c1e','#d0141e','franja','#1a1c1e','#1a1c1e']],
 ['Flamengo','#c0141e','#1a1c1e','aros','#f4f4f0','#c0141e',4,['#f4f4f0','#c0141e','faja','#f4f4f0','#f4f4f0']],
 ['Argentina','#f4f4f0','#7ab8e0','bastones','#1a1c1e','#f4f4f0',5,['#1c2a5c','#7ab8e0','liso','#1c2a5c','#1c2a5c']],
 ['Brasil','#f5d81a','#128a3c','liso','#1a3fa0','#f4f4f0',5,['#1a3fa0','#f4f4f0','liso','#f4f4f0','#1a3fa0']],
 ['España','#c0141e','#f0c41a','liso','#1a2a5c','#c0141e',5,['#f4f0dc','#c0141e','liso','#f4f0dc','#f4f0dc']],
 ['Francia','#1c2f6c','#c8202a','liso','#f4f4f0','#c8202a',5,['#f4f4f0','#1c2f6c','liso','#1c2f6c','#f4f4f0']],
 ['Alemania','#f4f4f0','#1a1c1e','liso','#1a1c1e','#f4f4f0',4,['#c8387a','#4a2a7c','mitades','#c8387a','#4a2a7c']],
 ['Real Villeta','#2f8a4a','#f5cf1a','mitades','#1a1c1e','#f5cf1a',2,['#f5cf1a','#2f8a4a','franja','#2f8a4a','#2f8a4a']]].map(q=>({n:q[0],k:[q.slice(1,6),q[7]],niv:q[6]}));
const EQUIPOS_B=[['Villeta','#1f6a3a','#f0c030',2],['Bogotá','#c8202a','#f0c030',3],['Los Ángeles','#5a2a82','#f2b72a',5],['Boston','#0f7a46','#f4f4f0',5],['Chicago','#c0142c','#1a1c1e',4],['Miami','#98002e','#f9a01b',4],['San Francisco','#1d428a','#ffc72c',5],['Nueva York','#1f5aa8','#f58426',4]].map(q=>({n:q[0],k:[[q[1],q[2],'liso',q[1],'#f4f4f0'],['#f4f4f0',q[1],'liso','#f4f4f0',q[1]]],niv:q[3]}));
const opEq={fut:{a:7,ua:0,b:8,ub:0},bal:{a:0,ua:0,b:2,ub:0}};{const q=ALMACEN.leer('equipos',null);if(q)for(const m of['fut','bal'])for(const i of['a','b']){const L=m=='fut'?EQUIPOS_F:EQUIPOS_B;if(q[m]){opEq[m][i]=ent(q[m][i],0,L.length-1,opEq[m][i]);opEq[m]['u'+i]=ent(q[m]['u'+i],0,1,0)}}}
/* ropa de un jugador: el equipo, cuál uniforme y si es arquero */
function uniforme(eq,u,bal,arq){const [c1,c2,pat,sh,me]=eq.k[u];if(arq){const c_=['#e0742a','#3ac06a','#8a4ac0'][(c1.charCodeAt(1)+c1.charCodeAt(3))%3];return{...LIMPIO_D,prenda:'camiseta',patron:'liso',camisa:c_,camisa2:'#1a1c1e',corte:'deportivo',pantalon:c_,acento:'#1a1c1e',medias:c_,calzado:'guayos',bota:'#f0f0ec',guante:true}}
 return{...LIMPIO_D,prenda:bal?'esqueleto':'camiseta',patron:bal?'liso':pat,camisa:c1,camisa2:c2,corte:'deportivo',pantalon:sh,acento:c2,medias:me,calzado:bal?'altos':'guayos',bota:bal?c2:['#1a1c1e','#f4f4f0','#e0342a','#d8f03a'][(c2.charCodeAt(2)+eq.n.length)%4]}}
/* distancia entre dos colores, para avisar cuando los uniformes se confunden */
const lejosC=(a,b)=>{const q=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),[x,y]=[q(a),q(b)];return Math.hypot(x[0]-y[0],x[1]-y[1],x[2]-y[2])};
/* Pantalla de equipos: los dos capitanes de cuerpo entero con lo que escojas */
let pideEq=null;/* {bal, tit, sub, jugar(o)} */
function elegirEquipos(o){pideEq=o;abrirPantallaJ('equipos')}
PANTALLAS.equipos=()=>{const o=pideEq;if(!o)return seguir();const m=o.bal?'bal':'fut',L=o.bal?EQUIPOS_B:EQUIPOS_F,S_=opEq[m];MENU.dataset.pantalla='sala';const A=L[S_.a],B=L[S_.b],cap=(eq,u,yo_)=>({id:yo_?0:1,n:'',op:{...PERSONAJE_BASE,...(yo_?personaje:{peinado:'degradado',barba:'no',piel:'#8f5e40',rostro:3}),...uniforme(eq,u,o.bal)},yo:yo_,listo:true});lobby3d.poner([cap(B,S_.ub,false),cap(A,S_.ua,true)],2)/* el tuyo queda a la izquierda, bajo su panel */;
 const D=nodoM('div','lob equipos-d'),t_=nodoM('header','lob-top');t_.append(botonL('Volver',()=>o.volver?o.volver():seguir(),'plano'),nodoM('b','tit-eq',o.tit));D.append(t_);
 const lado=(k_,cls,tit)=>{const q=nodoM('section',cls),eq=L[S_[k_]],cam=d=>()=>{S_[k_]=(S_[k_]+d+L.length)%L.length;ALMACEN.poner('equipos',opEq);sonar('rueda');refrescarPantalla()};q.append(nodoM('h2','',tit));const r=nodoM('div','gira-eq');const i=botonL('‹',cam(-1)),d=botonL('›',cam(1));i.setAttribute('aria-label','Equipo anterior');d.setAttribute('aria-label','Equipo siguiente');r.append(i,nodoM('b','',eq.n),d);q.append(r);const u=nodoM('div','lob-tam dos');for(let j=0;j<2;j++){const b=botonL('',()=>{S_['u'+k_]=j;ALMACEN.poner('equipos',opEq);refrescarPantalla()},'',S_['u'+k_]==j),mu=nodoM('span','muestra-eq'),[c1,c2,pat,sh]=eq.k[j];mu.style.background=pat=='liso'?c1:pat=='franja'?'linear-gradient(135deg,'+c1+' 40%,'+c2+' 40% 60%,'+c1+' 60%)':pat=='faja'||pat=='aros'?'linear-gradient('+c1+' 33%,'+c2+' 33% 66%,'+c1+' 66%)':'linear-gradient(90deg,'+c1+' 33%,'+c2+' 33% 66%,'+c1+' 66%)';mu.style.borderBottom='8px solid '+sh;b.append(mu,nodoM('small','',j?'Visitante':'Local'));u.append(b)}q.append(u);const e=nodoM('p','fuerza-eq','Nivel '+'●'.repeat(eq.niv)+'○'.repeat(5-eq.niv));q.append(e);return q};
 D.append(lado('a','lob-izq','Tu equipo'),lado('b','lob-der','Rival'));const ig=lejosC(A.k[S_.ua][0],B.k[S_.ub][0])<90,ab=nodoM('footer','lob-pie'),J_=nodoM('div','lob-jugar'),b=botonM('A la cancha',()=>{const q={A,B,ua:S_.ua,ub:S_.ub};seguir();o.jugar(q)},'lob-play');b.dataset.primero='';J_.append(nodoM('p','estado-r',ig?'Los uniformes se parecen: cambia uno para no confundirte':o.sub||''),b);
 const ops=nodoM('div','lob-gestos');for(const x of o.ops||[])ops.append(botonM(x.n+': '+x.l[x.lee()],()=>{x.pone((x.lee()+1)%x.l.length);refrescarPantalla()},'plano'));ab.append(ops,J_);D.append(ab);panelM.append(D)};
