const RESOLUCION_TERRENO=384;
let alturasTerreno=null;
const objetosTerreno=[];
const actualizadoresTerreno=[];
function alActualizarTerreno(actualizar){actualizadoresTerreno.push(actualizar)}
function alturaTerreno(x,z){
 if(!alturasTerreno)return 0;
 const lado=RESOLUCION_TERRENO+1,gx=Math.max(0,Math.min(RESOLUCION_TERRENO,x/W*RESOLUCION_TERRENO)),gz=Math.max(0,Math.min(RESOLUCION_TERRENO,z/W*RESOLUCION_TERRENO));
 const x0=Math.floor(gx),z0=Math.floor(gz),x1=Math.min(RESOLUCION_TERRENO,x0+1),z1=Math.min(RESOLUCION_TERRENO,z0+1),fx=gx-x0,fz=gz-z0;
 const a=alturasTerreno[z0*lado+x0]*(1-fx)+alturasTerreno[z0*lado+x1]*fx,b=alturasTerreno[z1*lado+x0]*(1-fx)+alturasTerreno[z1*lado+x1]*fx;
 return a*(1-fz)+b*fz
}
function apoyarEnTerreno(obj,x,z,y=0){objetosTerreno.push([obj,x,z,y]);obj.position.y=y+alturaTerreno(x,z);return obj}
async function cargarTerreno(){
 const credito=document.getElementById('credito');
 try{
  if(typeof window.TERRENO_LOCAL_GZIP!=='string')throw new Error('No se encontró el DEM local.');
  const binario=atob(window.TERRENO_LOCAL_GZIP),comprimido=Uint8Array.from(binario,caracter=>caracter.charCodeAt(0));
  const datos=await new Response(new Blob([comprimido]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const cantidad=(RESOLUCION_TERRENO+1)**2;
  if(datos.byteLength!==cantidad*2)throw new Error(`El DEM local tiene un tamaño inesperado: ${datos.byteLength} bytes.`);
  const vista=new DataView(datos);
  alturasTerreno=new Float32Array(cantidad);
  for(let i=0;i<cantidad;i++)alturasTerreno[i]=vista.getInt16(i*2,true);
  actualizarMallaTerreno();actualizarInstanciasTerreno();
  for(const [obj,x,z,y] of objetosTerreno)obj.position.y=y+alturaTerreno(x,z);
  for(const actualizar of actualizadoresTerreno)actualizar();
  credito.textContent='Mapa © OpenStreetMap · Relieve Copernicus DEM GLO-30 (local, DLR/Airbus)';
 }catch(error){
  console.error('No se pudo cargar el DEM Copernicus local:',error);
  credito.textContent='Mapa © OpenStreetMap · DEM local no disponible (terreno plano)';
 }
}
