/* Mandos: cualquier control que el navegador reconozca. Los de perfil estándar (Xbox, PlayStation, Switch Pro…)
   funcionan solos; los demás arrancan con el orden DirectInput habitual y se pueden reasignar botón por botón. */
const ACC_MANDO=[['saltar','Saltar, trepar o freno de mano'],['esquivar','Esquivar o volver'],['recargar','Recargar'],['interactuar','Interactuar o subir a la moto'],['rueda','Rueda de armas (mantener)'],['siguiente','Siguiente arma o disparar en moto'],['apuntar','Apuntar o frenar en moto'],['disparar','Disparar o acelerar en moto'],['mapa','Mapa'],['menu','Menú de pausa'],['correr','Correr o pitar en vehículo'],['vista','Cambiar de cámara'],['agachar','Agacharse (mantener: acostarse)'],['linterna','Linterna (mantener: acercar o alejar)'],['acercar','Acercar o alejar'],['girarI','Girar la cámara o cambiar de hombro'],['girarD','Girar la cámara o cámara anterior']];
const EJES_MANDO=[['moverX','Moverse: palanca a la derecha'],['moverY','Moverse: palanca hacia abajo'],['mirarX','Apuntar: palanca a la derecha'],['mirarY','Apuntar: palanca hacia abajo']];
const PERFIL_ESTANDAR={saltar:'b0',esquivar:'b1',recargar:'b2',interactuar:'b3',rueda:'b4',siguiente:'b5',apuntar:'b6',disparar:'b7',mapa:'b8',menu:'b9',correr:'b10',vista:'b11',linterna:'b12',agachar:'b13',girarI:'b14',girarD:'b15',moverX:'a0+',moverY:'a1+',mirarX:'a2+',mirarY:'a3+'};
/* DirectInput: cuadrado/X, equis/A, círculo/B, triángulo/Y, y la cruceta como un solo eje (el 9). */
const perfilDirecto=n=>({...PERFIL_ESTANDAR,saltar:'b1',esquivar:'b2',recargar:'b0',mirarY:n>=6?'a5+':'a3+',linterna:'h0',agachar:'h2',girarI:'h3',girarD:'h1'});
let conMando=false,miraMando=false,mandoId='',mandoTipo='xbox';const palanca={x:0,y:0,rx:0,ry:0,gas:0},antesM={};const mantM={};let corriendoM=false,capturaMando=null,repM=0,repDir='',dirMira=[0,-1],girando=0;
const GLIFOS={xbox:['A','B','X','Y','LB','RB','LT','RT','Vista','Menú','L3','R3','↑','↓','←','→','Xbox'],ps:['✕','○','□','△','L1','R1','L2','R2','Share','Options','L3','R3','↑','↓','←','→','PS','Panel'],nintendo:['B','A','Y','X','L','R','ZL','ZR','−','+','L3','R3','↑','↓','←','→','Home']};
const tipoDeMando=id=>/045e|xbox|xinput/i.test(id)?'xbox':/054c|playstation|dualshock|dualsense|wireless controller/i.test(id)?'ps':/057e|nintendo|switch|joy-con/i.test(id)?'nintendo':'xbox';
const marcaMando=id=>({ps:'PlayStation',nintendo:'Nintendo',xbox:/045e|xbox|xinput/i.test(id)?'Xbox':id.replace(/\(.*?(vendor|standard).*$/i,'').trim().slice(0,32)||'genérico'}[tipoDeMando(id)]);
const perfilMando=g=>AJ.mandos[g.id]?{...(g.mapping=='standard'?PERFIL_ESTANDAR:perfilDirecto(g.axes.length)),...AJ.mandos[g.id]}:g.mapping=='standard'?PERFIL_ESTANDAR:perfilDirecto(g.axes.length);
/* Valor 0..1 de una entrada: b3 = botón, a2+ / a2- = eje, h1 = cruceta en el eje 9 */
function valorMando(g,q){if(!q)return 0;const i=parseInt(q.slice(1));if(q[0]=='b'){const b=g.buttons[i];return b?Math.max(b.value||0,b.pressed?1:0):0}if(q[0]=='a')return Math.max(0,(g.axes[i]||0)*(q.endsWith('-')?-1:1));
 const v=g.axes[9];if(v===undefined||v>1.05)return 0;const d=Math.round((v+1)*3.5);return[[7,0,1],[1,2,3],[3,4,5],[5,6,7]][i].includes(d)?1:0}
const ejeMando=(g,q)=>{const v=(g.axes[parseInt(q.slice(1))]||0)*(q.endsWith('-')?-1:1);return v};
const nombreEntrada=(g,q)=>!q?'—':q[0]=='b'?(g&&g.mapping=='standard'?GLIFOS[tipoDeMando(g.id)][q.slice(1)]:0)||'Botón '+(+q.slice(1)+1):q[0]=='h'?['↑','→','↓','←'][q[1]]:'Eje '+(+q.slice(1,-1)+1)+' '+q.slice(-1);
function mandoActual(){let l=[];try{l=[...(navigator.getGamepads?navigator.getGamepads():[])].filter(g=>g&&g.connected)}catch(_){}return l.find(g=>g.id==mandoId)||l[0]||null}
/* Qué tecla o botón mostrar en los avisos */
function nombreAccion(a){if(!conMando)return nombreTecla(teclaDe(a));const g=mandoActual();return g?nombreEntrada(g,perfilMando(g)[{e:'interactuar',' ':'saltar',c:'esquivar',z:'agachar',b:'agachar',r:'recargar',tab:'rueda',m:'mapa'}[a]]):''}
function textoControles(){const t_=a=>'<b>'+nombreAccion(a)+'</b>';if(conMando){const g=mandoActual(),q=perfilMando(g),b=n=>'<b>'+nombreEntrada(g,q[n])+'</b>';return'Muévete con la palanca izquierda, apunta con la derecha y dispara con '+b('disparar')+'. '+b('esquivar')+' esquiva, '+b('agachar')+' agacha (mantenido, acuesta), '+b('recargar')+' recarga, '+b('rueda')+' abre la rueda de armas y '+b('interactuar')+' interactúa: hay motos que puedes robar o comprar, y armerías.'}
 if(tactil)return'Arrastra a la izquierda para caminar y usa los botones para disparar, esquivar, agacharte y cambiar de arma. Hay motos que puedes robar o comprar, y armerías.';
 return'Muévete con <b>'+['w','a','s','d'].map(a=>nombreTecla(teclaDe(a))).join('')+'</b>, corre con '+t_('shift')+', esquiva con '+t_('c')+', agáchate con '+t_('z')+' y acuéstate con '+t_('b')+'. '+t_(' ')+' salta obstáculos y trepa a los techos; todo eso gasta resistencia. Apunta con el mouse y dispara con clic. Mantén '+t_('tab')+' para la rueda de armas, '+t_('r')+' recarga y '+t_('e')+' interactúa: hay motos que puedes robar o comprar, y armerías. '+t_('q')+' gira la cámara y '+t_('v')+' cambia a tercera persona.'}
function usarMando(si){if(conMando==si)return;conMando=si;miraMando=false;ayuda=si?Math.max(1,AJ.ayuda):AJ.ayuda;document.body.classList.toggle('con-mando',si);if(!si){corriendoM=false;for(const q in palanca)palanca[q]=0}if(si){tactil=false;document.body.classList.remove('tactil');const l=capaActiva();if(l&&!l.contains(document.activeElement))enfocarPrimero(l)}}
/* Vibración, si el mando y el navegador la soportan */
let ultVib=0;
function vibrar(f){if(!conMando||!AJ.vibracion||f<.06)return;const n=performance.now();if(n-ultVib<70)return;ultVib=n;const g=mandoActual(),v=g&&g.vibrationActuator;if(v&&v.playEffect)v.playEffect('dual-rumble',{duration:70+f*220,strongMagnitude:Math.min(1,f*1.3),weakMagnitude:Math.min(1,.25+f)}).catch(()=>{})}
/* En isométrico la palanca derecha mueve un cursor alrededor del personaje */
const _pm=new THREE.Vector3();
function cursorMando(hx,hy,hz){CIso.updateMatrixWorld();_pm.set(hx,hy+5,hz).project(CIso);const l=Math.hypot(palanca.rx,palanca.ry);miraMando=l>.05;let dx,dy;if(miraMando){dx=palanca.rx/l;dy=palanca.ry/l;dirMira=[dx,dy]}else{const m=Math.hypot(palanca.x,palanca.y);if(m>.05)dirMira=[palanca.x/m,palanca.y/m];[dx,dy]=dirMira}
 const r=miraMando?.2+l*.42:.26,a=c.clientHeight/c.clientWidth,X=_pm.x+dx*r*a,Y=_pm.y-dy*r;cursorX+=(X-cursorX)*.35;cursorY+=(Y-cursorY)*.35}
function avisoMando(txt){const d=document.createElement('div');d.className='brindis';d.setAttribute('role','status');d.textContent=txt;document.body.append(d);setTimeout(()=>d.remove(),4200)}
addEventListener('gamepadconnected',e=>{mandoId=e.gamepad.id;mandoTipo=tipoDeMando(mandoId);avisoMando('Mando conectado: '+marcaMando(mandoId)+(e.gamepad.mapping=='standard'||AJ.mandos[mandoId]?'':'. Si un botón no coincide, asígnalo en Configuración › Mando'));if(typeof refrescarPantalla=='function')refrescarPantalla()});
addEventListener('gamepaddisconnected',e=>{if(e.gamepad.id!=mandoId)return;avisoMando('Mando desconectado');usarMando(false);fuego=derecho=false;if(!pausa)menu();if(typeof refrescarPantalla=='function')refrescarPantalla()});
/* Se consulta una vez por cuadro */
function leerMando(dt){const g=mandoActual();if(!g||document.hidden)return;
 if(capturaMando){const q=capturaMando.eje?(()=>{const i=g.axes.findIndex((v,i)=>Math.abs(v-(capturaMando.base[i]||0))>.55&&Math.abs(v)<=1.05);return i<0?null:'a'+i+(g.axes[i]>0?'+':'-')})():(()=>{const i=g.buttons.findIndex((b,i)=>b.pressed&&!capturaMando.pul[i]);if(i>=0)return'b'+i;const h=g.axes[9];if(g.mapping!='standard'&&h!==undefined&&h<=1.05&&!(capturaMando.base[9]<=1.05))return'h'+(Math.round((h+1)*3.5)/2|0);const e=g.axes.findIndex((v,i)=>i!=9&&Math.abs(v-(capturaMando.base[i]||0))>.7);return e<0?null:'a'+e+(g.axes[e]>0?'+':'-')})();
  g.buttons.forEach((b,i)=>{if(!b.pressed)capturaMando.pul[i]=false});if(q){const f=capturaMando.f;capturaMando=null;for(const [a] of ACC_MANDO)antesM[a]=true;f(q,g)}return}
 const q=perfilMando(g),zm=AJ.zona,limpia=(x,y)=>{const l=Math.hypot(x,y);if(l<zm)return[0,0];const f=Math.min(1,(l-zm)/(.95-zm))/l;return[x*f,y*f]};
 const [x,y]=limpia(ejeMando(g,q.moverX),ejeMando(g,q.moverY)),[rx,ry]=limpia(ejeMando(g,q.mirarX),ejeMando(g,q.mirarY)),val=a=>valorMando(g,q[a]);
 const pul={},sol_={};for(const [a] of ACC_MANDO){const v=val(a)>(a=='disparar'||a=='apuntar'?.3:.5);pul[a]=v&&!antesM[a];sol_[a]=!v&&antesM[a];antesM[a]=v}
 if(!conMando){if(Math.hypot(x,y)>.3||Math.hypot(rx,ry)>.3||Object.values(pul).some(v=>v))usarMando(true);else return;if(capaActiva())return}
 palanca.x=x;palanca.y=y;palanca.rx=rx;palanca.ry=ry*(AJ.invertirY&&!enIso()?-1:1);
 const capa=capaActiva();
 if(capa){palanca.gas=0;fuego=derecho=false;const dx=antesM.girarD?1:antesM.girarI?-1:Math.abs(x)>.55?Math.sign(x):0,dy=antesM.agachar?1:antesM.linterna?-1:Math.abs(y)>.55?Math.sign(y):0,d=Math.abs(x)>Math.abs(y)&&dx?dx+',0':dy?'0,'+dy:dx?dx+',0':'';
  if(d!=repDir){repDir=d;repM=.38;if(d)navegar(...d.split(',').map(Number))}else if(d&&(repM-=dt)<0){repM=.11;navegar(...d.split(',').map(Number))}
  if(typeof girarPrevia=='function')girarPrevia(rx*dt*3);if(tallerV.activa)tallerV.metaG+=rx*dt*3;if(tallerA.activa)tallerA.metaG-=rx*dt*3;
  if(pul.saltar){const a=document.activeElement;if(a&&capa.contains(a)&&a!==document.body)a.click();else enfocarPrimero(capa)}if(pul.esquivar||(pul.menu&&pantallaActual!='titulo'))atras();else if(pul.mapa&&mapaVisible)cerrarMapa();if(pul.rueda)pestana(-1);if(pul.siguiente)pestana(1);return}
 repDir='';if(pausa)return;
 if(ruedaAbierta){const l=Math.hypot(rx,ry)>.3?[rx,ry]:[x,y];if(Math.hypot(...l)>.3){rx_=l[0]*90;ry_=l[1]*90;moverRueda(0,0)}if(sol_.rueda)cerrarRueda();return}
 const mt=p.moto;palanca.gas=mt?val('disparar')-val('apuntar'):0;
 if(mt){const f=antesM.siguiente;if(pul.siguiente)fuego=tiro=true;if(sol_.siguiente)fuego=false;derecho=miraMando&&f;if(antesM.saltar)k[' ']=1;else if(sol_.saltar)delete k[' ']}
 else{if(antesM.saltar)k[' ']=1;else if(sol_.saltar)delete k[' '];if(antesM.esquivar)k.c=1;else if(sol_.esquivar)delete k.c;if(pul.disparar)fuego=tiro=true;if(sol_.disparar)fuego=false;derecho=antesM.apuntar;if(pul.saltar)saltar();if(pul.siguiente&&modo==0)cambiarArma(1)}
 if(pul.correr){if(mt)tocarPito();else corriendoM=!corriendoM}if(Math.hypot(x,y)<.2)corriendoM=false;if(corriendoM)k.shift=1;else delete k.shift;
 if(pul.esquivar)esquivar();if(pul.recargar)recargarArma();if(pul.interactuar)accion();if(pul.rueda)abrirRueda();if(pul.vista&&modo==0)cambiarVista();for(const a of['linterna','agachar']){/* toque corto y mantenido son cosas distintas */if(pul[a])mantM[a]=.4;else if(antesM[a]&&mantM[a]>0&&(mantM[a]-=dt)<=0){if(a=='agachar')acostar();else pul.acercar=enIso()}if(sol_[a]&&mantM[a]>0){mantM[a]=0;if(a=='agachar')agachar();else linterna=!linterna}}
 if(pul.acercar)zoomMeta=zoomMeta<=42?95:zoomMeta>80?66:zoomMeta>58?50:40;if(pul.girarI)enIso()?girarIso(1):cambiarHombro();if(pul.girarD)enIso()?girarIso(-1):cambiarVista(-1);if(pul.mapa){abrirMapa();return}if(pul.menu){menu();return}
 if(!enIso()&&(rx||ry)){const s=AJ.sensMando*dt*60*11*Math.min(1,.5+.5*(1-ads)),cu=v=>v*Math.abs(v)*.6+v*.4;const sx=AJ.sensMouse;mirar(cu(rx)*s/sx,cu(ry)*s*.6/sx*(1))}}
