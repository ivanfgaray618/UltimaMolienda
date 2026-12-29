const RESOLUCION_TERRENO=384,ESCALA_ALTURA=5;
const DEM_CENTRO={lat:5.0112575,lon:-74.4702304};
const DEM_URL='https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N05_00_W075_00_DEM/Copernicus_DSM_COG_10_N05_00_W075_00_DEM.tif';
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
  const tiff=await GeoTIFF.fromUrl(DEM_URL),imagen=await tiff.getImage(),bbox=imagen.getBoundingBox(),ancho=imagen.getWidth(),alto=imagen.getHeight();
  const metrosPorUnidad=.2,gradosLat=metrosPorUnidad/111320,gradosLon=metrosPorUnidad/(111320*Math.cos(DEM_CENTRO.lat*Math.PI/180));
  const geografia=(x,z)=>[DEM_CENTRO.lon+(x-CI[0])*gradosLon,DEM_CENTRO.lat-(z-CI[1])*gradosLat];
  const [oeste,sur,este,norte]=[geografia(0,W)[0],geografia(0,W)[1],geografia(W,0)[0],geografia(W,0)[1]];
  if(oeste<bbox[0]||este>bbox[2]||sur<bbox[1]||norte>bbox[3])throw new Error('El mosaico Copernicus no cubre toda el área del mapa.');
  const pixel=(lon,lat)=>[(lon-bbox[0])/(bbox[2]-bbox[0])*ancho,(bbox[3]-lat)/(bbox[3]-bbox[1])*alto];
  const esquinas=[pixel(oeste,norte),pixel(este,sur)],ventana=[Math.max(0,Math.floor(esquinas[0][0])),Math.max(0,Math.floor(esquinas[0][1])),Math.min(ancho,Math.ceil(esquinas[1][0])),Math.min(alto,Math.ceil(esquinas[1][1]))];
  const raster=(await imagen.readRasters({window:ventana,width:ventana[2]-ventana[0],height:ventana[3]-ventana[1]}))[0];
  const rw=ventana[2]-ventana[0],rh=ventana[3]-ventana[1],nodata=Number(imagen.fileDirectory.GDAL_NODATA),datos=new Float32Array((RESOLUCION_TERRENO+1)**2);
  function muestrear(lon,lat){
   const [px,py]=pixel(lon,lat),x=Math.max(0,Math.min(rw-1,px-ventana[0])),y=Math.max(0,Math.min(rh-1,py-ventana[1]));
   const x0=Math.floor(x),y0=Math.floor(y),x1=Math.min(rw-1,x0+1),y1=Math.min(rh-1,y0+1),fx=x-x0,fy=y-y0;
   const muestra=(a,b)=>{const v=raster[b*rw+a];if(!Number.isFinite(v)||(Number.isFinite(nodata)&&v===nodata))throw new Error('El DEM contiene una muestra de elevación inválida.');return v};
   return (muestra(x0,y0)*(1-fx)+muestra(x1,y0)*fx)*(1-fy)+(muestra(x0,y1)*(1-fx)+muestra(x1,y1)*fx)*fy
  }
  const lado=RESOLUCION_TERRENO+1;
  for(let j=0;j<lado;j++)for(let i=0;i<lado;i++){const [lon,lat]=geografia(i/RESOLUCION_TERRENO*W,j/RESOLUCION_TERRENO*W);datos[j*lado+i]=muestrear(lon,lat)}
  const referencia=muestrear(DEM_CENTRO.lon,DEM_CENTRO.lat);
  alturasTerreno=datos.map(elevacion=>(elevacion-referencia)*ESCALA_ALTURA);
  actualizarMallaTerreno();actualizarInstanciasTerreno();
  for(const [obj,x,z,y] of objetosTerreno)obj.position.y=y+alturaTerreno(x,z);
  for(const actualizar of actualizadoresTerreno)actualizar();
  credito.textContent='Mapa © OpenStreetMap · Relieve: Copernicus DEM GLO-30 (DLR/Airbus)';
 }catch(error){
  console.error('No se pudo cargar el relieve Copernicus DEM GLO-30:',error);
  credito.textContent='Mapa © OpenStreetMap · DEM Copernicus no disponible (terreno plano)';
 }
}
