/* Iluminación dinámica: ciclo de día y noche, faroles, fogonazos, faro de moto y linterna.
   El número de luces es fijo (los shaders no se recompilan): las luces se reasignan a lo que esté más cerca. */
const hemi=new THREE.HemisphereLight('#c9a0d0','#5a3f30',.6),sol=new THREE.DirectionalLight('#ff9a4a',1);S.add(hemi,sol,sol.target);
sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);sol.shadow.bias=-.0006;sol.shadow.normalBias=.6;sol.shadow.radius=9;
Object.assign(sol.shadow.camera,{left:-230,right:230,top:230,bottom:-230,near:1,far:900});
/* hora: 0 medianoche, .25 amanecer, .5 mediodía, .75 atardecer. Un día dura 16 minutos; la noche pasa más despacio. */
let hora=.765,luzNoche=0;const DURACION_DIA=60*60*16;
const claves=[
 {h:0,sol:'#7f9fe8',f:.62,cielo:'#4a5f92',suelo:'#23252d',fh:.6,niebla:'#141c2c'},
 {h:.2,sol:'#7f9fe8',f:.6,cielo:'#4a5f92',suelo:'#23252d',fh:.6,niebla:'#141c2c'},
 {h:.27,sol:'#ffb070',f:.6,cielo:'#8f86a8',suelo:'#4a3a34',fh:.5,niebla:'#8a7480'},
 {h:.36,sol:'#f6e6c8',f:.82,cielo:'#9fb2c6',suelo:'#5c5244',fh:.55,niebla:'#9fb0b8'},
 {h:.62,sol:'#f4dfb8',f:.82,cielo:'#9fb2c6',suelo:'#5c5244',fh:.55,niebla:'#a4acaa'},
 {h:.74,sol:'#ff9a4a',f:.95,cielo:'#b58fb8',suelo:'#5a3f30',fh:.55,niebla:'#a06a58'},
 {h:.8,sol:'#c86a5a',f:.4,cielo:'#5a5684',suelo:'#2a2428',fh:.46,niebla:'#43364a'},
 {h:.85,sol:'#7f9fe8',f:.58,cielo:'#4a5f92',suelo:'#23252d',fh:.6,niebla:'#141c2c'},
 {h:1,sol:'#7f9fe8',f:.62,cielo:'#4a5f92',suelo:'#23252d',fh:.6,niebla:'#141c2c'}].map(q=>({...q,sol:new THREE.Color(q.sol),cielo:new THREE.Color(q.cielo),suelo:new THREE.Color(q.suelo),niebla:new THREE.Color(q.niebla)}));
const colorNiebla=new THREE.Color();
/* Entorno para reflejos y luz ambiental: un cielo pequeño que se repinta cuando cambian la hora o las nubes. */
const pmrem=new THREE.PMREMGenerator(R),escEntorno=new THREE.Scene();let rtEntorno=null,claveEntorno='';
{const g=new THREE.SphereGeometry(10,32,20);g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*3),3));escEntorno.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})))}
function actualizarEntorno(){const cl=Math.round(hora*60)+'|'+Math.round(clima.nubes*6)+'|'+Math.round(luzNoche*8);if(cl==claveEntorno)return;claveEntorno=cl;
 const g=escEntorno.children[0].geometry,q=g.attributes.position,k_=g.attributes.color,col=new THREE.Color(),hz=colorNiebla.clone().multiplyScalar(1.25),alto=hemi.color.clone().multiplyScalar(.62+.25*(1-luzNoche)),suelo=hemi.groundColor.clone().multiplyScalar(.45),v=new THREE.Vector3();
 for(let i=0;i<q.count;i++){v.fromBufferAttribute(q,i).multiplyScalar(.1);if(v.y<0)col.copy(suelo).lerp(hz,Math.max(0,1+v.y*9)*.5);else col.copy(hz).lerp(alto,Math.min(1,v.y*1.9));const d=Math.max(0,v.dot(SOL));col.r+=sol.color.r*sol.intensity*(Math.pow(d,24)*4+d*d*.12);col.g+=sol.color.g*sol.intensity*(Math.pow(d,24)*4+d*d*.12);col.b+=sol.color.b*sol.intensity*(Math.pow(d,24)*4+d*d*.12);k_.setXYZ(i,col.r,col.g,col.b)}
 k_.needsUpdate=true;const n=pmrem.fromScene(escEntorno,.03);if(rtEntorno)rtEntorno.dispose();rtEntorno=n;ENTORNO=n.texture;for(const m of conEntorno)m.envMap=ENTORNO}
/* fuentes: todo lo que alumbra {x,y,z,color,f,r,vive?,parpadeo?,noche?}. Las luces reales son un grupo pequeño. */
const N_LUCES=6,fuentes=[],luces=[];
for(let i=0;i<N_LUCES;i++){const l=new THREE.PointLight('#ffb060',0,90,1.6);S.add(l);luces.push(l)}
const fogonazo=new THREE.PointLight('#ffd08a',0,120,1.8);S.add(fogonazo);
const faro=new THREE.SpotLight('#ffe9c8',0,230,.46,.55,1.1);S.add(faro,faro.target);
faro.castShadow=true;faro.shadow.mapSize.set(1024,1024);faro.shadow.bias=-.004;faro.shadow.radius=3.5;faro.shadow.camera.near=2;faro.shadow.camera.far=230;
let linterna=true;
function destellar(x,y,z_,color='#ffd08a',fuerza=3.2){fogonazo.color.set(color);fogonazo.position.set(x,y,z_);fogonazo.intensity=fuerza}
function avanzarHora(){if(carrera&&carrera.hora!==undefined){hora=carrera.hora;return}if(AJ.tiempo=='real'){hora=horaVilleta();return}hora=(hora+(luzNoche>.5?.72:1.35)/DURACION_DIA)%1}
const _fc=new THREE.Color();
function iluminar(cx,cz){
 let i=0;while(i<claves.length-2&&hora>claves[i+1].h)i++;const a=claves[i],b=claves[i+1],f=Math.max(0,Math.min(1,(hora-a.h)/(b.h-a.h)));
 const dia=Math.sin((hora-.25)*Math.PI*2);luzNoche=Math.max(0,Math.min(1,(.16-dia)/.3));UNI.noche.value=luzNoche;
 /* El sol va de oriente a occidente; cuando se oculta, la misma luz pasa a ser la luna. */
 if(dia>-.12){const q=(hora-.5)*Math.PI*1.7;SOL.set(-Math.sin(q),Math.max(.32,Math.cos(q)*1.1),-.75).normalize()}else SOL.set(.55,.95,.45).normalize();
 const cruce=Math.min(1,Math.abs(dia+.12)*14);
 sol.color.copy(a.sol).lerp(b.sol,f);const nb=clima.nubes,ray=clima.rayo;sol.intensity=(a.f+(b.f-a.f)*f)*cruce*(1-nb*.72)+ray*.9;hemi.color.copy(a.cielo).lerp(b.cielo,f);hemi.groundColor.copy(a.suelo).lerp(b.suelo,f);hemi.intensity=(a.fh+(b.fh-a.fh)*f)*(1+nb*.12)*.86+ray*1.4;if(nb>.01){const g=_fc.setScalar((hemi.color.r+hemi.color.g+hemi.color.b)/3);hemi.color.lerp(g,nb*.55);g.setScalar((sol.color.r+sol.color.g+sol.color.b)/3);sol.color.lerp(g,nb*.6)}
 colorNiebla.copy(a.niebla).lerp(b.niebla,f);if(nb>.01){const g=(colorNiebla.r+colorNiebla.g+colorNiebla.b)/3;colorNiebla.lerp(_fc.setRGB(g*.92,g*.97,g),nb*.75)}colorNiebla.multiplyScalar(1+ray*1.5);UNI.contraluz.value.copy(hemi.color).lerp(sol.color,.35).multiplyScalar(.34+.3*luzNoche);S.fog.color.copy(colorNiebla);UNI.colorSol.value.copy(sol.color).multiplyScalar(sol.intensity);uRio.cieloAgua.value.copy(colorNiebla).lerp(hemi.color,.4);
 /* La sombra avanza a saltos de un texel: así no tiembla al caminar. */
 const cy=alturaTerreno(cx,cz),tex=460/2048*8;const sx=Math.round(cx/tex)*tex,sz=Math.round(cz/tex)*tex;
 sol.target.position.set(sx,cy,sz);sol.position.copy(sol.target.position).addScaledVector(SOL,380);
 actualizarEntorno();const cerca_=[];for(const q of fuentes){if(q.noche&&luzNoche<.05)continue;const d=Math.hypot(q.x-cx,q.z-cz);if(d<330)cerca_.push([d,q])}
 cerca_.sort((x,y)=>x[0]-y[0]);const corte=cerca_[N_LUCES]?cerca_[N_LUCES][0]:330;
 for(let j=0;j<N_LUCES;j++){const l=luces[j],q=cerca_[j];if(!q){l.intensity=0;continue}const s=q[1];
  l.position.set(s.x,s.y,s.z);l.color.set(s.color);l.distance=s.r;
  l.intensity=s.f*(s.noche?luzNoche:.35+.65*luzNoche)*.5*Math.min(1,Math.max(0,(corte-q[0])/40))*(s.parpadeo?.72+.28*Math.sin(t*.31+s.x)*Math.sin(t*.17+s.z)-(Math.sin(t*.043+s.x)>.93?.5:0):1)}
 fogonazo.intensity*=.72;if(fogonazo.intensity<.02)fogonazo.intensity=0;
}
