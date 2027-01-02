/* El relieve sale del DEM real (villeta_dem.tif), a escala 1:1 y sin exagerar. herramientas/mundo.py le quita los escalones, le da
   rasante a las calles y pendiente a los ríos; aquí llega listo: un vértice cada 20 unidades (4 m). */
const PASO_T=20,TNX=MW/PASO_T+1,TNZ=MD/PASO_T+1;
let alturasTerreno=null;
const objetosTerreno=[];
const actualizadoresTerreno=[];
/* Explanadas: [x, z, radio, transición]. Aplanan el suelo bajo los edificios grandes para que no floten. */
const explanadas=[];
function alActualizarTerreno(actualizar){actualizadoresTerreno.push(actualizar)}
function alturaTerreno(x,z){
 if(!alturasTerreno)return 0;if(naturalT&&enCanon(x,z)){const q=alturaSalto(x,z,muestraT(naturalT,x,z));if(q!==null)return q}
 return muestraT(alturasTerreno,x,z)
}
function muestraT(alturasTerreno,x,z){
 const lado=TNX,gx=Math.max(0,Math.min(TNX-1.001,(x-MX0)/PASO_T)),gz=Math.max(0,Math.min(TNZ-1.001,(z-MZ0)/PASO_T)),x0=gx|0,z0=gz|0,x1=x0+1,z1=z0+1,fx=gx-x0,fz=gz-z0;
 const a=alturasTerreno[z0*lado+x0]*(1-fx)+alturasTerreno[z0*lado+x1]*fx,b=alturasTerreno[z1*lado+x0]*(1-fx)+alturasTerreno[z1*lado+x1]*fx;
 return a*(1-fz)+b*fz
}
/* Altura por la que se camina: incluye el lecho del río, salvo sobre calles y puentes. */
const nivelPlaza=()=>alturaTerreno(...mundoLocal(110,190));
function pisoEn(x,z,quien){if(!dentro(x,z))return alturaTerreno(x,z);{const q=plataformaEn(x,z);if(q&&!(quien&&quien.nada))return q.y}const L=localEn(x,z);if(L)return L.pl&&quien?L.y+alturaPlanta(L,x,z,quien):L.y;{const [a,b]=local(x,z);if(Math.abs(a)<50&&Math.abs(b)<100)return nivelPlaza()+2+(b<-58&&Math.abs(a)<24?Math.min(3,Math.ceil((-58-b)/2))*.8:0)}const h=alturaTerreno(x,z);const e=realce(x,z);return e||grid[idx(x,z)]==2||enLosa(x,z)?h+e:h-profundidadCauce(x,z)}
/* Lo construido por encima del terreno: andenes, plaza, iglesia, alcaldía y terminal. */
const LVX=MW/2.5,LVZ=MD/2.5,veredas=new Uint8Array(LVX*LVZ),celdaV=(x,z)=>((z-MZ0)/2.5|0)*LVX+((x-MX0)/2.5|0);
function pisarVereda(x,z,v){if(dentro(x,z))veredas[celdaV(x,z)]=v}
function realce(x,z){const v=dentro(x,z)?veredas[celdaV(x,z)]:0,[lx,lz]=local(x,z);
 if(v==2)return 2.7;if(lx>-64&&lx<345&&lz>125&&lz<455&&enPoli(lx,lz,contornoPlaza))return PLAZA_ALTO;
 const dx=x-AL.x,dz=z-AL.z;if(Math.abs(dx)<115&&Math.abs(dz)<115&&Math.abs(dx*AL.c-dz*AL.s)<80&&Math.abs(dx*AL.s+dz*AL.c)<71)return 1;
 const fx=x-lugares[0][1]-68,fz=z-lugares[0][2]+6;if(Math.abs(fx)<130&&Math.abs(fz)<130){const c_=Math.cos(2.04),s=Math.sin(2.04),a=-(fx*c_-fz*s),b=fx*s+fz*c_;if(a>-30&&a<90&&b>-87&&b<13)return 2.1}
 return v?.85:0}
const enAgua=(x,z)=>dentro(x,z)&&grid[idx(x,z)]!=2&&!enLosa(x,z)&&profundidadCauce(x,z)>4.8&&!plataformaEn(x,z);
/* Pendiente en una dirección: positiva si se sube. */
function pendienteEn(x,z,dx,dz){return(alturaTerreno(x+dx*5,z+dz*5)-alturaTerreno(x-dx*5,z-dz*5))/10}
function apoyarEnTerreno(obj,x,z,y=0){objetosTerreno.push([obj,x,z,y]);obj.position.y=y+alturaTerreno(x,z);return obj}

async function cargarTerreno(){
 const credito=document.getElementById('credito');
 try{
  if(typeof window.TERRENO_LOCAL_GZIP!=='string')throw new Error('No se encontró el DEM local.');
  const binario=atob(window.TERRENO_LOCAL_GZIP),comprimido=Uint8Array.from(binario,caracter=>caracter.charCodeAt(0));
  const datos=await new Response(new Blob([comprimido]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const n=TNX*TNZ;if(datos.byteLength!==n*2)throw new Error(`El DEM local tiene un tamaño inesperado: ${datos.byteLength} bytes.`);
  /* primero los bytes bajos y luego los altos; cada fila guarda diferencias con el vértice anterior */
  const b=new Uint8Array(datos);alturasTerreno=new Float32Array(n);let ini=0;
  for(let j=0;j<TNZ;j++){let a=0;for(let i=0;i<TNX;i++){const k_=j*TNX+i,d=(b[k_]|b[n+k_]<<8)<<16>>16;if(i)a+=d;else a=ini=ini+(j?d:d&65535);/* la primera esquina va sin signo: pasa de 2.048 */alturasTerreno[k_]=a/16}}
  tallarTerreno();
  actualizarMallaTerreno();
  for(const [obj,x,z,y] of objetosTerreno)obj.position.y=y+alturaTerreno(x,z);
  for(const actualizar of actualizadoresTerreno)actualizar();
  /* con todo ya apoyado en el relieve, lo inmóvil se junta en pocas mallas */fusionarEstaticos(ig);fusionarEstaticos(al);fusionarEstaticos(flota);fusionarEstaticos(pq,[]);
  credito.textContent='Mapa © OpenStreetMap y Overture Maps · Relieve Copernicus DEM GLO-30 (DLR/Airbus)';
 }catch(error){
  console.error('No se pudo cargar el DEM Copernicus local:',error);
  credito.textContent='Mapa © OpenStreetMap · DEM local no disponible (terreno plano)';
 }
 detalleListo=true;
}
