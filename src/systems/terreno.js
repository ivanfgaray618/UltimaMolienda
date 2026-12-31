const RESOLUCION_TERRENO=384;
/* El relieve sale del DEM Copernicus real. En una vista isométrica la altura se aplasta, así que se exagera. */
const EXAGERACION=1.6;
let alturasTerreno=null;
const objetosTerreno=[];
const actualizadoresTerreno=[];
/* Explanadas: [x, z, radio, transición]. Aplanan el suelo bajo los edificios grandes para que no floten. */
const explanadas=[];
function alActualizarTerreno(actualizar){actualizadoresTerreno.push(actualizar)}
function alturaTerreno(x,z){
 if(!alturasTerreno)return 0;
 const lado=RESOLUCION_TERRENO+1,gx=Math.max(0,Math.min(RESOLUCION_TERRENO,x/W*RESOLUCION_TERRENO)),gz=Math.max(0,Math.min(RESOLUCION_TERRENO,z/W*RESOLUCION_TERRENO));
 const x0=Math.floor(gx),z0=Math.floor(gz),x1=Math.min(RESOLUCION_TERRENO,x0+1),z1=Math.min(RESOLUCION_TERRENO,z0+1),fx=gx-x0,fz=gz-z0;
 const a=alturasTerreno[z0*lado+x0]*(1-fx)+alturasTerreno[z0*lado+x1]*fx,b=alturasTerreno[z1*lado+x0]*(1-fx)+alturasTerreno[z1*lado+x1]*fx;
 return a*(1-fz)+b*fz
}
/* Altura por la que se camina: incluye el lecho del río, salvo sobre calles y puentes. */
const nivelPlaza=()=>alturaTerreno(...mundoLocal(110,190));
function pisoEn(x,z){if(!dentro(x,z))return alturaTerreno(x,z);const L=localEn(x,z);if(L)return L.y;{const [a,b]=local(x,z);if(Math.abs(a)<50&&Math.abs(b)<100)return nivelPlaza()+2}const h=alturaTerreno(x,z);const e=realce(x,z);return e||grid[idx(x,z)]==2?h+e:h-profundidadCauce(x,z)}
/* Lo construido por encima del terreno: andenes, plaza, iglesia, alcaldía y terminal. */
const LV=2800,veredas=new Uint8Array(LV*LV);
function pisarVereda(x,z,v){const i=x/2.5|0,j=z/2.5|0;if(i>=0&&j>=0&&i<LV&&j<LV)veredas[j*LV+i]=v}
function realce(x,z){const v=veredas[(z/2.5|0)*LV+(x/2.5|0)],[lx,lz]=local(x,z);
 if(v==2)return 2.7;if(lx>-64&&lx<345&&lz>125&&lz<455&&enPoli(lx,lz,contornoPlaza))return PLAZA_ALTO;
 const dx=x-AL.x,dz=z-AL.z;if(Math.abs(dx)<115&&Math.abs(dz)<115&&Math.abs(dx*AL.c-dz*AL.s)<80&&Math.abs(dx*AL.s+dz*AL.c)<71)return 1;
 const fx=x-lugares[0][1]-68,fz=z-lugares[0][2]+6;if(Math.abs(fx)<130&&Math.abs(fz)<130){const c_=Math.cos(2.04),s=Math.sin(2.04),a=-(fx*c_-fz*s),b=fx*s+fz*c_;if(a>-30&&a<90&&b>-87&&b<13)return 2.1}
 return v?.85:0}
const enAgua=(x,z)=>dentro(x,z)&&grid[idx(x,z)]!=2&&profundidadCauce(x,z)>4.8;
/* Pendiente en una dirección: positiva si se sube. */
function pendienteEn(x,z,dx,dz){return(alturaTerreno(x+dx*5,z+dz*5)-alturaTerreno(x-dx*5,z-dz*5))/10}
function apoyarEnTerreno(obj,x,z,y=0){objetosTerreno.push([obj,x,z,y]);obj.position.y=y+alturaTerreno(x,z);return obj}
/* El DEM viene en metros enteros: se suaviza para borrar los escalones, y luego se aplican las explanadas. */
function acondicionarTerreno(){
 const lado=RESOLUCION_TERRENO+1,paso_=W/RESOLUCION_TERRENO;
 for(let n=0;n<2;n++){const o=alturasTerreno.slice();
  for(let z=1;z<lado-1;z++)for(let x=1;x<lado-1;x++){const i=z*lado+x;alturasTerreno[i]=o[i]*.4+(o[i-1]+o[i+1]+o[i-lado]+o[i+lado])*.15}}
 for(const [ex,ez,r,t_] of explanadas){const h=alturaTerreno(ex,ez),R_=r+t_;
  for(let z=Math.max(0,Math.floor((ez-R_)/paso_));z<=Math.min(lado-1,Math.ceil((ez+R_)/paso_));z++)for(let x=Math.max(0,Math.floor((ex-R_)/paso_));x<=Math.min(lado-1,Math.ceil((ex+R_)/paso_));x++){
   const d=Math.hypot(x*paso_-ex,z*paso_-ez);if(d>=R_)continue;let f=Math.max(0,(d-r)/t_);f=f*f*(3-2*f);const i=z*lado+x;alturasTerreno[i]=h*(1-f)+alturasTerreno[i]*f}}
 /* El centro no es plano: el parque y sus cuatro calles sí, pero al pasar la esquina de la iglesia la Cra. 5 y la Cra. 6 bajan hacia el sur.
    La alcaldía y las casas de la Calle 4 se quedan en su terraza; detrás se ve el corte. */
 {const h=alturaTerreno(...mundoLocal(110,190)),s=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};for(let z=0;z<lado;z++)for(let x=0;x<lado;x++){const [a,b]=local(x*paso_,z*paso_);if(Math.abs(a-155)>640||Math.abs(b-300)>640)continue;
   const sur=Math.max(0,94-b),oc=Math.max(0,-112-a),d=Math.hypot(sur,oc,Math.max(0,a-425),Math.max(0,b-525)),i=z*lado+x,f=s(d/300);let v=h*(1-f)+alturasTerreno[i]*f;if(sur||oc)v=Math.min(v,h-.088*Math.min(sur,340)-.03*Math.min(oc,420));
   const t_=Math.hypot(Math.max(0,46-a,a-338),Math.max(0,-52-b,b-100));alturasTerreno[i]=h+(v-h)*s(t_/26)}}
}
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
  for(let i=0;i<cantidad;i++)alturasTerreno[i]=vista.getInt16(i*2,true)*EXAGERACION;
  acondicionarTerreno();
  actualizarMallaTerreno();
  for(const [obj,x,z,y] of objetosTerreno)obj.position.y=y+alturaTerreno(x,z);
  for(const actualizar of actualizadoresTerreno)actualizar();
  /* con todo ya apoyado en el relieve, lo inmóvil se junta en pocas mallas */fusionarEstaticos(ig);fusionarEstaticos(al);fusionarEstaticos(flota);fusionarEstaticos(pq,[]);
  credito.textContent='Mapa © OpenStreetMap · Relieve Copernicus DEM GLO-30 (local, DLR/Airbus)';
 }catch(error){
  console.error('No se pudo cargar el DEM Copernicus local:',error);
  credito.textContent='Mapa © OpenStreetMap · DEM local no disponible (terreno plano)';
 }
}
