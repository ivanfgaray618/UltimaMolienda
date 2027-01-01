/* Tiempo y clima. Por defecto son los reales de Villeta: la hora sale del reloj (Colombia, UTC−5) y el clima de
   Open-Meteo, un servicio público sin clave al que solo se le envían las coordenadas del pueblo. Sin internet, el clima varía solo. */
const VILLETA=[5.01,-74.47],clima={lluvia:0,nubes:.25,viento:1,bruma:.3,tormenta:0,mojado:0,rayo:0,meta:{lluvia:0,nubes:.25,viento:1,bruma:.3,tormenta:0},real:null,texto:'',sol:[6,18]};
const TIPOS_CLIMA={seco:['Despejado',{lluvia:0,nubes:.1,viento:.8,bruma:.2,tormenta:0}],nublado:['Nublado',{lluvia:0,nubes:.8,viento:1.1,bruma:.45,tormenta:0}],niebla:['Niebla',{lluvia:0,nubes:.65,viento:.5,bruma:1,tormenta:0}],lluvia:['Lluvia',{lluvia:.6,nubes:.9,viento:1.5,bruma:.55,tormenta:0}],tormenta:['Tormenta',{lluvia:1,nubes:1,viento:2.4,bruma:.7,tormenta:1}]};
/* Hora local de Villeta en la escala del juego: .25 es el amanecer y .75 el atardecer de hoy. */
function horaVilleta(ahora=Date.now()){const h=((ahora/36e5-5)%24+24)%24,[a,b]=clima.sol;return h<a?h/a*.25:h<b?.25+(h-a)/(b-a)*.5:.75+(h-b)/(24-b)*.25}
const relojVilleta=()=>AJ.tiempo=='real'?new Date().toLocaleTimeString('es-CO',{timeZone:'America/Bogota',hour:'numeric',minute:'2-digit'}):((h,m)=>(h%12||12)+':'+String(m).padStart(2,'0')+(h<12?' a. m.':' p. m.'))(Math.floor(hora*24),Math.floor(hora*1440%60));
function leerClima(d){const c_=d.current,cod=c_.weather_code,ll=cod>=51?Math.min(1,.28+(c_.precipitation||0)*.22+(cod>=80||cod==65?.25:0)):0;
 clima.real={lluvia:ll,nubes:Math.max(ll?.75:0,(c_.cloud_cover||0)/100),viento:.5+Math.min(2.5,(c_.wind_speed_10m||0)/12),bruma:cod==45||cod==48?1:Math.max(.15,((c_.relative_humidity_2m||60)-55)/70),tormenta:cod>=95?1:0};
 clima.temp=Math.round(c_.temperature_2m);clima.texto=cod>=95?'Tormenta':cod>=51?'Lluvia':cod==45||cod==48?'Niebla':clima.real.nubes>.6?'Nublado':clima.real.nubes>.25?'Parcialmente nublado':'Despejado';
 const hs=t_=>{const [h,m]=String(t_).slice(11,16).split(':').map(Number);return h+m/60};if(d.daily&&d.daily.sunrise){const s=[hs(d.daily.sunrise[0]),hs(d.daily.sunset[0])];if(s[0]>3&&s[1]>s[0])clima.sol=s}}
let climaPedido=0;
async function consultarClima(){if(AJ.clima!='real'||Date.now()-climaPedido<15*6e4)return;climaPedido=Date.now();
 try{const r=await fetch('https://api.open-meteo.com/v1/forecast?latitude='+VILLETA[0]+'&longitude='+VILLETA[1]+'&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,cloud_cover,wind_speed_10m&daily=sunrise,sunset&timezone=America%2FBogota&forecast_days=1',{referrerPolicy:'no-referrer',credentials:'omit'});if(r.ok)leerClima(await r.json())}catch(_){/* sin internet sigue el clima propio */}}
/* Clima propio: cambia solo cada pocos minutos, con más lluvia en la tarde, como en la zona. */
let climaAzar='nublado',climaHasta=0;
function climaPropio(){if(tJugado>climaHasta||tJugado<climaHasta-900){climaHasta=tJugado+150+Math.random()*240;const r=Math.random(),tarde=hora>.55&&hora<.85?.15:0;climaAzar=r<.38-tarde?'seco':r<.66-tarde?'nublado':r<.78-tarde?'niebla':r<.94-tarde/2?'lluvia':'tormenta'}return TIPOS_CLIMA[climaAzar][1]}
const nombreClima=()=>AJ.clima=='real'&&clima.real?clima.texto:TIPOS_CLIMA[AJ.clima]?TIPOS_CLIMA[AJ.clima][0]:TIPOS_CLIMA[climaAzar][0];
let proxRayo=8;
function avanzarClima(dt,rapido){consultarClima();clima.meta=TIPOS_CLIMA[AJ.clima]?TIPOS_CLIMA[AJ.clima][1]:AJ.clima=='real'&&clima.real?clima.real:climaPropio();
 const f=rapido?1:1-Math.exp(-dt*.35);for(const k_ in clima.meta)clima[k_]+=(clima.meta[k_]-clima[k_])*f;
 /* el piso se moja en segundos y tarda minutos en secarse */const m=Math.min(1,clima.lluvia*1.7);clima.mojado=rapido?m:clima.mojado+(m-clima.mojado)*(1-Math.exp(-dt*(m>clima.mojado?.16:.012)));
 clima.rayo*=Math.exp(-dt*9);if(clima.tormenta>.5&&(proxRayo-=dt)<0){proxRayo=5+Math.random()*14;clima.rayo=1;if(Math.random()<.6)setTimeout(()=>{clima.rayo=.8},130);const d=700+Math.random()*2600;setTimeout(()=>{if(!pausa){sonar('trueno');if(d<1300)sacudir(.12)}},d)}
 UNI.mojado.value=clima.mojado;UNI.lluvia.value=clima.lluvia;UNI.viento.value=clima.viento;if(typeof lluviaMalla!='undefined')actualizarLluvia();ajustarAmbiente()}
/* --- Lluvia: 7000 gotas que mueve la tarjeta gráfica dentro de una caja que sigue a la cámara --- */
const N_GOTAS=7000,uLluvia_={tiempo:UNI.tiempo,centro:{value:new THREE.Vector3()},viento:{value:0},fuerza:{value:0},color:{value:new THREE.Color()},alto:{value:0},grueso:{value:1}};
const lluviaMalla=(()=>{const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],3));g.setIndex([0,1,2,0,2,3]);const a=new Float32Array(N_GOTAS*4);for(let i=0;i<a.length;i++)a[i]=Math.random();g.setAttribute('aGota',new THREE.InstancedBufferAttribute(a,4));g.instanceCount=0;
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:uLluvia_,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,vertexShader:`attribute vec4 aGota;uniform float tiempo,viento,alto,grueso;uniform vec3 centro;varying float a;
 void main(){vec3 L=vec3(230.,120.,230.);float v=150.+aGota.w*70.;vec3 d=normalize(vec3(viento*.13,-1.,viento*.06));vec3 q=aGota.xyz*L;q+=d*mod(tiempo*v,2400.);q=mod(q-centro+L*.5,L)-L*.5+centro;q.y+=alto;
  float largo=5.5+aGota.w*4.5;vec3 e=(modelViewMatrix*vec4(q,1.)).xyz,t=normalize((viewMatrix*vec4(-d,0.)).xyz);vec3 s=normalize(cross(t,vec3(0.,0.,1.)))*grueso*(.6+aGota.w*.6);e+=t*position.y*largo+s*position.x;gl_Position=projectionMatrix*vec4(e,1.);a=(1.-position.y)*(.35+aGota.w*.5);}`,
 fragmentShader:'uniform vec3 color;uniform float fuerza;varying float a;void main(){gl_FragColor=vec4(color*a*fuerza,1.);}'}));m.frustumCulled=false;m.renderOrder=1002;m.visible=false;S.add(m);return m})();
/* dentroC: 0 a la intemperie, 1 bajo techo. Adentro no llueve ni entra la neblina. */let dentroC=0;
function actualizarLluvia(){const f=clima.lluvia,b=typeof p!='undefined'&&p&&!p.moto&&modo==0&&bajoTecho(p.x,p.y,alturaP())&&!bajoTecho(p.x,p.y,alturaP()).ruina?1:0;dentroC+=(b-dentroC)*.08;lluviaMalla.visible=f>.06&&!b;if(!lluviaMalla.visible)return;lluviaMalla.geometry.instanceCount=Math.floor(N_GOTAS*Math.min(1,f*1.1)*nivelParticulas);uLluvia_.viento.value=clima.viento;uLluvia_.fuerza.value=.16+f*.16;uLluvia_.color.value.copy(hemi.color).multiplyScalar(.75+clima.rayo).addScalar(.12+.1*sol.intensity);uLluvia_.grueso.value=enIso()?.13:.07;
 if(enIso())uLluvia_.centro.value.copy(focoIso);else uLluvia_.centro.value.set(C.position.x,C.position.y-20,C.position.z)}
/* Salpicaduras alrededor del jugador, una vez por tick */
function salpicar(){const f=clima.lluvia;if(f<.05||nivelParticulas<.5)return;const n=Math.round(f*5),r=enIso()?Math.min(110,zoomIso*1.8):60;for(let i=0;i<n;i++){const x=p.x+azarE(-r,r),z_=p.y+azarE(-r,r);if(localEn(x,z_))continue;humos.echar(x,pisoEn(x,z_)+.3,z_,{vx:azarE(-.05,.05),vy:azarE(.08,.2),vz:azarE(-.05,.05),color:'#b4c4cc',tam:azarE(.25,.6),crece:.05,vida:9,grav:.02,alfa:.4})}}
