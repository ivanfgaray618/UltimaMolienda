/* Ajustes del jugador. Se cargan antes que todo lo demás porque deciden el detalle de texturas y modelos. */
const ALMACEN={leer(k,def){try{const v=localStorage.getItem('villeta.'+k);return v===null?def:JSON.parse(v)}catch(_){return def}},poner(k,v){try{localStorage.setItem('villeta.'+k,JSON.stringify(v));return true}catch(_){return false}},borrar(k){try{localStorage.removeItem('villeta.'+k)}catch(_){}}};
const PRESETS={
 baja:{resolucion:720,sombras:'no',texturas:'baja',niebla:'no',brillo:false,suavizado:false,particulas:'baja',vegetacion:'baja',modelos:'media',oclusion:'no',reflejos:false,profundidad:false,movimiento:false},
 media:{resolucion:900,sombras:'baja',texturas:'media',niebla:'baja',brillo:true,suavizado:true,particulas:'media',vegetacion:'media',modelos:'media',oclusion:'baja',reflejos:false,profundidad:false,movimiento:true},
 alta:{resolucion:1080,sombras:'media',texturas:'media',niebla:'alta',brillo:true,suavizado:true,particulas:'alta',vegetacion:'alta',modelos:'alta',oclusion:'alta',reflejos:true,profundidad:true,movimiento:true},
 ultra:{resolucion:'nativa',sombras:'alta',texturas:'alta',niebla:'alta',brillo:true,suavizado:true,particulas:'alta',vegetacion:'alta',modelos:'alta',oclusion:'alta',reflejos:true,profundidad:true,movimiento:true}};
/* Qué tarjeta usa el navegador. Con un contexto desechable, para saberlo antes de crear el del juego. */
const TARJETA=(()=>{try{const cv=document.createElement('canvas'),g=cv.getContext('webgl',{powerPreference:'high-performance'});if(!g)return'';const e=g.getExtension('WEBGL_debug_renderer_info'),n=String(g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER));const l=g.getExtension('WEBGL_lose_context');if(l)l.loseContext();return n}catch(_){return''}})();
const tarjetaCorta=()=>{const m=TARJETA.match(/ANGLE \([^,]*, (.*?)(?: \(0x[0-9a-f]+\))?(?: Direct3D| OpenGL| Vulkan|,|\))/i);return(m?m[1]:TARJETA)||'desconocida'};
const SIN_GPU=/swiftshader|basic render|llvmpipe|software/i.test(TARJETA),INTEGRADA=/intel|uhd|iris|radeon\(tm\) graphics|vega \d|adreno|mali|powervr/i.test(TARJETA)&&!/arc|nvidia|geforce|rtx|gtx|radeon rx/i.test(TARJETA);
const calidadSugerida=SIN_GPU?'baja':INTEGRADA?'media':'alta';
const AJ={calidad:calidadSugerida,...PRESETS[calidadSugerida],tiempo:'real',clima:'real',dinamica:true,botones:'auto',fps:0,verFps:false,volumen:80,ambiente:60,ayuda:0,cine:true,voces:'murmullo',sacudida:true,golpe:true,vista:'tercera',porMira:true,centrar:false,sensMouse:1,sensMando:1,asistencia:'media',invertirY:false,vibracion:true,zona:.18,teclas:{},mandos:{},...ALMACEN.leer('ajustes',{})};
/* quien venía de la versión isométrica empieza una vez en la cámara libre */if(!AJ.camLibre){AJ.camLibre=1;AJ.vista='tercera';AJ.botones='auto'}
const guardarAjustes=()=>{if(typeof despertarPausa!='undefined')despertarPausa();return ALMACEN.poner('ajustes',AJ)};
/* Teclas: cada acción tiene una tecla de fábrica, que es la que entiende el resto del código. */
const ACCIONES=[['w','Avanzar o acelerar'],['s','Retroceder o frenar'],['a','Izquierda'],['d','Derecha'],['shift','Correr'],[' ','Saltar, trepar o freno de mano'],['c','Esquivar, bucear o mirar atrás en vehículo'],['z','Agacharse o barrerse'],['b','Acostarse'],['e','Interactuar'],['r','Recargar'],['g','Curarse'],['t','Tinto, panela o combustible'],['tab','Rueda de armas'],['f','Apuntar'],['q','Girar la cámara'],['v','Cambiar de cámara'],['x','Cambiar de hombro o de emisora'],['p','Celular'],['l','Linterna'],['h','Pitar en vehículo'],['m','Mapa']];
const nombreTecla=t=>({' ':'Espacio',shift:'Shift',tab:'Tab',control:'Ctrl',alt:'Alt',enter:'Enter',arrowup:'↑',arrowdown:'↓',arrowleft:'←',arrowright:'→',backspace:'Retroceso',capslock:'Bloq Mayús'}[t]||t.toUpperCase()),teclaDe=a=>AJ.teclas[a]||a;
function traducir(e){const f=(e.key||'').toLowerCase();for(const [a] of ACCIONES)if(teclaDe(a)==f)return a;return ACCIONES.some(([a])=>a==f)?'':f}
/* Asigna una tecla; si ya la usaba otra acción, las dos la intercambian. */
function asignarTecla(accion,t_){const antes=teclaDe(accion),otra=ACCIONES.find(([a])=>a!=accion&&teclaDe(a)==t_);if(otra)AJ.teclas[otra[0]]=antes;AJ.teclas[accion]=t_;guardarAjustes()}
