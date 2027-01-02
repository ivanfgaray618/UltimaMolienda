/* Aplica los ajustes gráficos en caliente y mantiene la tasa de cuadros. */
const LADO_SOMBRA={baja:1024,media:2048,alta:4096};
let factorDin=1,nivelPasto=1,alcanceVista=1;
/* fuera de «nativa» no se pasa de 1,25 puntos por píxel (1 en el teléfono): de ahí en adelante no se nota y sí pesa */const ES_MOVIL=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||navigator.maxTouchPoints>2&&/Mac/.test(navigator.platform||'');
/* la resolución dinámica y el escalado FSR reducen lo que se dibuja por dentro (fraccionFsr), no el lienzo */function escalaDeseada(){const base=AJ.resolucion=='nativa'?(ES_MOVIL?Math.min(1.5,devicePixelRatio):devicePixelRatio):Math.min(ES_MOVIL?AJ.fsr&&AJ.fsr!='no'?1.5:1:1.25,AJ.resolucion/Math.max(1,c.clientHeight||innerHeight));return Math.max(.35,Math.min(2.5,base*(AJ.dinamica&&!postListo?factorDin:1)))}
function aplicarResolucion(){escalaPixel=escalaDeseada()}
function aplicarGraficos(){despertarPausa();
 aplicarResolucion();
 const con=AJ.sombras!='no';sol.castShadow=faro.castShadow=con;for(const [l,n] of[[sol,LADO_SOMBRA[AJ.sombras]||1024],[faro,(LADO_SOMBRA[AJ.sombras]||1024)/2]])if(l.shadow.mapSize.x!=n||!con){l.shadow.mapSize.set(n,n);if(l.shadow.map){l.shadow.map.dispose();l.shadow.map=null}}
 uNiebla.tSombra.value=null;
 cambiarTexturas({baja:128,media:256,alta:512}[AJ.texturas],{baja:1,media:4,alta:16}[AJ.texturas]);
 pasosNiebla(AJ.niebla=='baja'?7:12,AJ.niebla=='baja'?3:2);
 {const n=AJ.oclusion=='alta'?12:7;if(matAO.defines.MUESTRAS!=n){matAO.defines.MUESTRAS=n;matAO.needsUpdate=true}}
 nivelParticulas={baja:.35,media:.7,alta:1}[AJ.particulas];
 nivelPasto={baja:.3,media:.65,alta:1}[AJ.vegetacion];alcanceVista={baja:.55,media:.8,alta:1}[AJ.vegetacion];manojos.sucio=true;
 const q=AJ.modelos=='alta'?1:.7;if(q!=calidadCuerpo){calidadCuerpo=q;vestirHeroe(personaje)}
}
/* Resolución dinámica: si el promedio no alcanza la meta, baja un escalón; si sobra tiempo, vuelve a subir. */
let sumaDt=0,nDt=0,lentos=0,sube_en=0,fpsMedido=0;
function vigilarRitmo(dt){sumaDt+=dt;nDt++;if(sumaDt<1)return;const media=sumaDt/nDt;fpsMedido=1/media;sumaDt=nDt=0;if(!AJ.dinamica)return;const meta=1/Math.min(AJ.fps||60,60);
 /* un segundo lento suelto suele ser una carga: solo cuentan dos seguidos */
 lentos=media>meta*1.14?lentos+1:0;
 /* con la resolución ya al mínimo y cinco segundos por debajo de 30 FPS, se baja un escalón de calidad: mejor fluido que bonito */
 if(factorDin<=.55&&lentos>4&&media>1/30){const o=['baja','media','alta','ultra'],i=o.indexOf(AJ.calidad);if(i>0){lentos=0;factorDin=1;AJ.calidad=o[i-1];Object.assign(AJ,PRESETS[AJ.calidad]);guardarAjustes();aplicarGraficos();aviso='Gráficos en calidad '+AJ.calidad+' para que corra fluido';avisoT=200;return}}
 if(lentos>1&&factorDin>.55){lentos=0;factorDin=Math.max(.55,factorDin-.12);sube_en=12;aplicarResolucion()}else if(media<meta*1.04&&factorDin<1&&--sube_en<0){factorDin=Math.min(1,factorDin+.08);sube_en=8;aplicarResolucion()}}
const medidorF=document.createElement('div');medidorF.className='medidor';medidorF.hidden=true;document.getElementById('j').append(medidorF);
function pintarMedidor(){medidorF.hidden=!AJ.verFps;if(AJ.verFps){const i=R.info,m=i.memory,mil=v=>v>1e6?(v/1e6).toFixed(2)+' M':Math.round(v/1000)+' mil';medidorF.textContent=Math.round(fpsMedido)+' FPS · '+(postListo&&anchoRT&&anchoRT!=c.width?anchoRT+' × '+altoRT+' → ':'')+Math.round(c.width)+' × '+c.height+' · '+i.render.calls+' llamadas · '+mil(i.render.triangles)+' de triángulos · '+m.geometries+' mallas · '+m.textures+' texturas'}}
