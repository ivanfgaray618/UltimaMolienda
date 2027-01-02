/* Actividades del pueblo: senderismo, golf, tenis, baile. Una a la vez; cada una trae su paso a 60 Hz, su dibujo, su objetivo y su tecla E.
   Aquí también vive la gente que las atiende (encargados). */
let act=null;const panelAct=nodo('div','');panelAct.className='panel-carrera panel-act';panelAct.hidden=true;
function empezarAct(a){if(act)acabarAct();act={t0:t,...a};if(act.ini)act.ini();return act}
function acabarAct(txt){const a=act;act=null;panelAct.hidden=true;if(a&&a.fin)a.fin();if(txt){aviso=txt;avisoT=200}}
function pasoActividad(){pasoObjetos();if(typeof avanzarSaltos=='function')avanzarSaltos();if(act&&(!conTiendas()||p.fuera||p.h<=0))return acabarAct();if(act&&act.paso)act.paso()}
function pintarAct(html){if(panelAct.ult!==html){panelAct.ult=html;panelAct.innerHTML=html}panelAct.hidden=false}
function dibujarActividad(dt){dibujarObjetos(dt);dibujarDiscos(dt);dibujarEncargados(dt);if(act&&act.dibujar)act.dibujar(dt);if(!act||pausa)panelAct.hidden=true}
const objetivoActividad=()=>act&&act.objetivo?act.objetivo():null;
function interaccionActividad(){if(!conTiendas()||incapaz()||carrera)return null;if(act&&act.tecla){const q=act.tecla();if(q!==undefined)return q}if(p.moto||p.nada)return null;const dz_=discoCerca();if(dz_)return dz_;const q=encargadoCerca();return q?{txt:q.txt()+' (E)',f:()=>{if(document.exitPointerLock)document.exitPointerLock();q.f(q)}}:null}
/* --- Encargados --- {id, n, op (cuerpo), en:()=>[x,y], r, txt, f, pose?(cuerpo, encargado, dt), ve?} */
const ENCARGADOS=[];
function encargado(o){const q={cuerpo:null,fase:ENCARGADOS.length*2.3,ve:()=>true,mov:0,...o};[q.x,q.y]=q.en();q.r0=q.r||0;const tx=q.txt;q.txt=typeof tx=='function'?()=>tx(q):()=>tx;ENCARGADOS.push(q);return q}
function dibujarEncargados(dt){const ver=conTiendas()&&modo!=2;for(const q of ENCARGADOS){const d=Math.hypot(q.x-p.x,q.y-p.y),v=ver&&q.ve()&&d<(enIso()?330:620);if(q.cuerpo)q.cuerpo.visible=v;if(!v)continue;if(!q.cuerpo){if(ENCARGADOS.hecho==cuadro)continue;ENCARGADOS.hecho=cuadro;q.cuerpo=persona({...q.op,det:DET_GENTE*calidadCuerpo})}const m=q.cuerpo;m.visible=true;m.position.set(q.x,pisoEn(q.x,q.y,q)+(q.alto||0),q.y);if(q.pose){q.pose(m,q,dt);continue}q.r=lerpAng(q.r||0,d<40&&!q.fijo?Math.atan2(p.x-q.x,p.y-q.y):q.r0,1-Math.exp(-dt*3));m.rotation.set(0,q.r,0);posarCharla(m,d<22&&!q.fijo,q.fase)}}
function encargadoCerca(){let m=null,d=13;for(const q of ENCARGADOS){if(!q.f||!q.ve())continue;const e=Math.hypot(q.x-p.x,q.y-p.y);if(e<d&&Math.abs(pisoEn(p.x,p.y,p)-pisoEn(q.x,q.y,q))<6){d=e;m=q}}return m}
/* Aro luminoso para señalar un punto */
const aroAct=new THREE.Mesh(geoCache('aroAct',()=>new Molde().toro('#ffd060',5,.3,0,0,0,{rx:Math.PI/2,luz:2,s:36}).geo()),matMate);aroAct.visible=false;S.add(aroAct);
function aroEn(x,z,y=null,e=1){aroAct.visible=true;aroAct.position.set(x,(y===null?pisoEn(x,z):y)+.5+Math.sin(UNI.tiempo.value*3)*.25,z);aroAct.scale.setScalar(e*(1+Math.sin(UNI.tiempo.value*3)*.05))}
const filasAct=(tit,l)=>'<b>'+tit+'</b>'+l.map(([a,b])=>'<span><i>'+a+'</i>'+b+'</span>').join('');
sonidos.cascada=v=>{golpeRuido(1.2,1500,.5*v,'lowpass',700);golpeRuido(1.1,3200,.14*v,'bandpass',2000)};
