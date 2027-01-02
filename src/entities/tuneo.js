/* Personalización de carros y motos: qué piezas hay, cuánto cuestan, cómo se ven y qué cambian al manejar.
   Un vehículo guarda sus piezas en m.per = {ranura: opción}; por la red y en las partidas viaja como un código corto (codV / leeV). */
Object.assign(ACABADO,{perlado:{m:.62,ru:.16},satinado:{m:.3,ru:.42}});
const RINES_C={negro:'#17181a',dorado:'#c89a3a',blanco:'#e4e4de',rojo:'#b3261e',cromo:'#e2e6ea',azul:'#1f4f9c'},NEON_C={azul:'#2a7aff',rojo:'#ff2a1c',verde:'#2aff6a',morado:'#a03aff',ambar:'#ffa01c'},FRANJA_C={blanca:'#e8e6de',negra:'#131416',roja:'#b3261e',dorada:'#c89a3a'};
/* para: a = carros, m = motos, x = los dos. no: modelos que no la llevan */
const PIEZAS_V={
 acabado:{n:'Acabado',para:'x',op:{mate:['Mate',150,'Sin brillo, no delata.'],satinado:['Satinado',180,'Brillo suave.'],perlado:['Perlado',320,'Cambia con la luz.'],cromo:['Cromado',900,'Un espejo sobre ruedas.']}},
 franja:{n:'Franjas',para:'x',op:{blanca:['Blancas',120,'Dobles, de punta a punta.'],negra:['Negras',120,'Dobles, de punta a punta.'],roja:['Rojas',120,'Dobles, de punta a punta.'],dorada:['Doradas',160,'Dobles, de punta a punta.']}},
 numero:{n:'Número',para:'x',op:{n7:['7',90,'De carreras.'],n10:['10',90,'De carreras.'],n23:['23',90,'De carreras.'],n88:['88',90,'De carreras.']}},
 rines:{n:'Rines',para:'a',op:{cinco:['Cinco brazos',260,'Clásicos.'],seis:['Seis brazos',280,'De campero.'],diez:['Diez brazos',340,'Deportivos.']}},
 rinC:{n:'Color de rines',para:'x',op:{negro:['Negro',90,''],dorado:['Dorado',140,''],blanco:['Blanco',90,''],rojo:['Rojo',110,''],azul:['Azul',110,''],cromo:['Cromo',220,'']}},
 vidrio:{n:'Vidrios',para:'a',no:['willys'],op:{claro:['Claros',80,'Se ve la cabina.'],azul:['Azulados',140,''],ambar:['Ámbar',140,'']}},
 aleron:{n:'Alerón',para:'a',no:['willys'],op:{bajo:['Discreto',220,'Un labio atrás.'],alto:['De competencia',480,'Pega el carro al piso.']}},
 defensa:{n:'Defensa',para:'x',op:{tumba:['Tumbacocos',360,'Tubos que protegen el frente.'],labio:['Labio bajo',240,'Corta el aire.']},noMoto:['labio']},
 techo:{n:'Techo',para:'a',op:{luces:['Exploradoras',320,'Una barra de seis farolas.'],parrilla:['Parrilla',180,'Para cargar de todo.']}},
 baul:{n:'Equipaje',para:'m',op:{maletero:['Maletero',140,'Atrás del asiento.'],alforjas:['Alforjas',180,'Una a cada lado.']}},
 neon:{n:'Luz bajo el chasis',para:'x',op:{azul:['Azul',300,''],rojo:['Roja',300,''],verde:['Verde',300,''],morado:['Morada',300,''],ambar:['Ámbar',300,'']}},
 motor:{n:'Motor',para:'x',op:{n1:['Filtro y escape',500,'+5 % de velocidad.'],n2:['Repotenciado',1100,'+10 % de velocidad.'],n3:['De carreras',2200,'+16 % de velocidad y mucha más salida.']}},
 frenos:{n:'Frenos',para:'x',op:{n1:['Ventilados',300,'Frena antes.'],n2:['De competencia',700,'Frena en seco.']}},
 llantas:{n:'Llantas',para:'x',op:{pista:['De pista',420,'Se agarran al asfalto.'],trocha:['De trocha',420,'No pierden fuerza en la tierra.']}},
 blindaje:{n:'Refuerzo',para:'x',op:{n1:['Láminas',600,'Aguanta 25 % más.'],n2:['Blindaje',1500,'Aguanta el doble.']}},
 nitro:{n:'Nitro',para:'a',op:{n1:['Una botella',650,'El empujón dura 40 % más.'],n2:['Dos botellas',1300,'Dura casi el doble.'],n3:['De carreras',2400,'Más del doble.']}}},RAN_V=Object.keys(PIEZAS_V);
const sirveV=(id,r,o)=>{const q=PIEZAS_V[r],c_=!!MODELOS_MOTO[id].carro;return(q.para=='x'||q.para==(c_?'a':'m'))&&!(q.no||[]).includes(id)&&!(o&&!c_&&(q.noMoto||[]).includes(o))};
const codV=per=>per?RAN_V.map(r=>per[r]?Object.keys(PIEZAS_V[r].op).indexOf(per[r])+1:0).join('').replace(/0+$/,''):'';
function leeV(id,cod){if(typeof cod!='string'||!/^\d{1,20}$/.test(cod))return undefined;const per={};let hay=false;[...cod].forEach((d,i)=>{const r=RAN_V[i];if(!r||d=='0')return;const o=Object.keys(PIEZAS_V[r].op)[d-1];if(o&&sirveV(id,r,o)){per[r]=o;hay=true}});return hay?per:undefined}
/* Ficha de manejo con las piezas puestas */
function moDe(id,per){const b=MODELOS_MOTO[id];if(!per)return b;const n=q=>+(per[q]||'n0').slice(1)||0,m=n('motor');return{...b,max:b.max*(1+[0,.05,.1,.16][m]),acel:b.acel*(1+[0,.12,.24,.42][m]),agarre:b.agarre-(per.llantas=='pista'?.09:per.llantas=='trocha'?.02:0)-(per.aleron=='alto'?.04:per.aleron?.015:0),freno:Math.max(b.freno||0,.036)+n('frenos')*.014,nos:n('nitro'),todoterreno:b.todoterreno||per.llantas=='trocha',blin:[0,.25,.5][n('blindaje')]+(per.defensa=='tumba'?.08:0)}}
/* --- Forma --- */
function geoLista(x0,x1,z0,z1,alto,n=16){const P=[],I=[],k_=4;for(let i=0;i<=n;i++)for(let j=0;j<=k_;j++){const x=x0+(x1-x0)*j/k_,z=z0+(z1-z0)*i/n;P.push(x,alto(x,z),z)}for(let i=0;i<n;i++)for(let j=0;j<k_;j++){const a=i*(k_+1)+j,b=a+k_+1;z1<z0===x1>x0?I.push(a,a+1,b,a+1,b+1,b):I.push(a,b,a+1,a+1,b,b+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);g.computeVertexNormals();return g}
/* Cifras de siete segmentos sobre un disco blanco, para puertas y carenados */
const SEG_N={0:'abcdef',1:'bc',2:'abged',3:'abgcd',7:'abc',8:'abcdefg'};
function numeroEn(m,txt,x,y,z,s,k_=1){const h=1.25*k_,w=.62*k_,g=.17*k_;m.cil('#ecebe4',1.35*k_,1.35*k_,.05,x,y,z,{rz:Math.PI/2,s:24});[...txt].forEach((d,i)=>{const u=(i-(txt.length-1)/2)*.92*k_;for(const q of SEG_N[d]){const [a,b,W_,H_]={a:[0,h/2,w,g],g:[0,0,w,g],d:[0,-h/2,w,g],b:[w/2,h/4,g,h/2],c:[w/2,-h/4,g,h/2],f:[-w/2,h/4,g,h/2],e:[-w/2,-h/4,g,h/2]}[q];m.caja('#131416',.06,H_+.03,W_+.03,x+s*.03,y+b,z-s*(u+a),{b:.01})}})}
const FICHA_W={w:3.75,L:9.3,r:1.75,ejes:[5.9,-5.2],piso:2.2,capo:5.6,cinta:5.4,techo:8.5,par:[3,2.2],lun:[-4.6,-4.6]};
/* Añade las piezas a los moldes de un carro */
function piezasAuto(id,q,v,alto,{pi,pl,cr,lu},color){const wi=id=='willys';if(wi)q=FICHA_W;const {w,L,piso,capo,cinta,techo,par,lun,ejes,r}=q,wt=w*.78,za=par[1]+.2,zb=lun[1]-.1,cola=!wi&&(q.platon||lun[0]>-L+2);
 if(v.franja){const c=FRANJA_C[v.franja],cap=wi?()=>5.67:(x,z)=>alto(z)+.2-Math.abs(x)/w*.1,tec=(x,z)=>{const f=Math.abs((z-(za+zb)/2)/(za-zb))*2;return techo+.13+(1-(x/wt)**2)*.16-f**4*.12};for(const s of[-1,1]){const a=s>0?.3:-1.25,b=a+.95;pi.pon(geoLista(a,b,wi?8.8:L-1.5,par[0]+(wi?.1:-.3),cap),c);if(!wi){pi.pon(geoLista(a,b,za,zb,tec),c);if(cola&&!q.platon)pi.pon(geoLista(a,b,lun[0]-.5,-L+.55,cap,8),c)}}}
 if(v.numero)for(const s of[-1,1])numeroEn(pl,v.numero.slice(1),s*(w+(wi?.02:.05)),piso+(cinta-piso)*.52,wi?-1.6:(q.puertas[0]+q.puertas[1])/2,s,wi?.72:.9);
 if(v.aleron){const b=v.aleron=='bajo',y=cola?q.platon?cinta+.2:q.cola+.1:techo-.05,z=cola?-L+1:lun[1]-.3;if(b)pi.caja(color,wt*1.75,.2,1.1,0,y+.22,z-.25,{b:.08,rx:-.16});else{for(const s of[-1,1]){pl.caja('#141517',.16,1.7,.7,s*w*.52,y+.8,z,{b:.05,rx:-.12});pl.caja('#141517',.14,.95,1.6,s*w*.9,y+1.7,z-.2,{b:.05})}pi.caja(color,w*1.8,.16,1.35,0,y+1.7,z-.2,{b:.06,rx:-.16}).caja('#141517',w*1.74,.1,.6,0,y+2.02,z-.65,{b:.04,rx:-.4})}}
 if(v.defensa=='tumba'){const z=L+(wi?1:.75),y0=piso+.3,y1=capo-.35;for(const s of[-1,1])cr.barra('#2a2d30',.21,[s*w*.42,y0-.4,z-.5],[s*w*.42,y1,z],{s:10}).barra('#2a2d30',.19,[s*w*.42,y1,z],[s*w*.86,y1-.9,z-.45],{s:10}).barra('#2a2d30',.19,[s*w*.86,y1-.9,z-.45],[s*w*.86,y0,z-.6],{s:10});cr.barra('#2a2d30',.21,[-w*.42,y1,z],[w*.42,y1,z],{s:10}).barra('#2a2d30',.19,[-w*.86,(y0+y1)/2-.1,z-.2],[w*.86,(y0+y1)/2-.1,z-.2],{s:10})}
 else if(v.defensa=='labio'){pl.caja('#121315',w*1.9,.18,1.5,0,piso-.12,L-.05,{b:.06});for(const s of[-1,1])pl.caja('#121315',.18,.55,ejes[0]-ejes[1]-r*2-1.4,s*w*.99,piso+.05,(ejes[0]+ejes[1])/2,{b:.06}).caja('#121315',.14,.7,1.4,s*w*.93,piso+.2,L-.2,{b:.05})}
 if(v.techo=='luces'){const y=techo+(wi?.2:.5),z=wi?2.2:za-.4;pl.caja('#141517',wt*1.7,.42,.5,0,y,z,{b:.12});for(let i=0;i<6;i++)lu.cil('#fff6e0',.3,.3,.2,(i-2.5)*wt*.27,y,z+.24,{rx:Math.PI/2,s:14,luz:2.6});if(!wi)for(const s of[-1,1])pl.caja('#141517',.2,.5,.3,s*wt*.7,y-.25,z,{b:.05})}
 else if(v.techo=='parrilla'){const y=techo+(wi?.35:.75),a=wi?2.2:za-.6,b=wi?-4.6:zb+.4;for(const s of[-1,1]){cr.barra('#24272a',.13,[s*wt*.9,y,a],[s*wt*.9,y,b],{s:7}).barra('#24272a',.1,[s*wt*.9,y+.5,a],[s*wt*.9,y+.5,b],{s:7});for(const z of[a,(a+b)/2,b])cr.barra('#24272a',.1,[s*wt*.9,y-.7,z],[s*wt*.9,y+.5,z],{s:6})}for(let i=0;i<7;i++){const z=a+(b-a)*i/6;cr.barra('#24272a',.09,[-wt*.9,y,z],[wt*.9,y,z],{s:6})}cr.barra('#24272a',.1,[-wt*.9,y+.5,a],[wt*.9,y+.5,a],{s:6});pl.caja('#7a5a34',wt*.9,.9,2.2,-wt*.25,y+.6,(a+b)/2-.6,{b:.2}).caja('#4a5a34',wt*.7,.7,1.6,wt*.35,y+.5,(a+b)/2+1.2,{b:.25})}
 if(v.neon)for(const s of[-1,1])lu.caja(NEON_C[v.neon],.16,.14,ejes[0]-ejes[1]-r*2-.6,s*w*.88,piso-.28,(ejes[0]+ejes[1])/2,{luz:3.4,b:.04})}
/* Y a los de una moto. fijo: chasis; dir: lo que gira con el manubrio */
function piezasMoto(id,T,v,color,{pint,met,mat,luz,dp,dm,dl,al}){const sc=T=='scooter',neg=T=='deportiva'||T=='naked',ya=sc?4.7:neg?5.15:4.45+al;
 if(v.franja){const c=FRANJA_C[v.franja];for(const s of[-1,1]){if(sc)pint.caja(c,.05,.34,2.6,s*.86,3.5,-2.6,{b:.02,rx:-.12});else pint.caja(c,.06,.3,1.7,s*(neg?1.02:.98),4.5+al,.95,{b:.02,rx:-.15,ry:s*.08});pint.caja(c,.05,.22,1.8,s*(neg?.42:.46),neg?4.75:4.02+al,-3.3,{b:.02,rx:.2})}}
 if(v.numero)for(const s of[-1,1])numeroEn(mat,v.numero.slice(1),s*(sc?.95:.85),sc?3:3.15+al,sc?-1.5:-1.15,s,.5);
 if(v.baul=='maletero'){mat.caja('#17181a',2.1,1.5,1.7,0,ya+1.05,-4.5,{b:.35}).caja('#17181a',1.1,.2,1.6,0,ya+.2,-4.3,{b:.06});pint.caja(color,2.14,.28,1.74,0,ya+1.35,-4.5,{b:.12});luz.caja('#c21a12',1.2,.2,.06,0,ya+.85,-5.36,{luz:.9,b:.03})}
 else if(v.baul=='alforjas')for(const s of[-1,1]){mat.caja('#4a3420',.75,1.6,2,s*1.15,3.1+al,-3.1,{b:.25}).caja('#3a2818',.85,.6,2.05,s*1.17,3.7+al,-3.1,{b:.18});for(const z of[-3.6,-2.6])met.caja('#c9a24a',.08,.3,.2,s*1.6,3.35+al,z,{b:.03})}
 if(v.defensa=='tumba')for(const s of[-1,1])met.barra('#c4c9cd',.14,[s*.4,3.3+al,1.6],[s*1.75,2.9+al,1.3],{s:8}).barra('#c4c9cd',.14,[s*1.75,2.9+al,1.3],[s*1.7,1.5,.9],{s:8}).barra('#c4c9cd',.14,[s*1.7,1.5,.9],[s*.5,1.3,.8],{s:8});
 if(v.neon)for(const s of[-1,1])luz.caja(NEON_C[v.neon],.1,.12,2.6,s*.62,1.05,0,{luz:3.4,b:.04})}
/* Charco de luz bajo el carro */
const texNeon=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d'),q=g.createRadialGradient(32,32,4,32,32,31);q.addColorStop(0,'#fff');q.addColorStop(.5,'#777');q.addColorStop(1,'#000');g.fillStyle=q;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(cv)})(),matNeon={};
function charcoNeon(c,w,l){const m=new THREE.Mesh(geoCache('charcoN',()=>new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2)),matNeon[c]||(matNeon[c]=new THREE.MeshBasicMaterial({map:texNeon,color:NEON_C[c],transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})));m.scale.set(w,1,l);m.position.y=.22;m.renderOrder=2;m.userData.sinQuemar=true;return m}
/* Cambia color y piezas de un vehículo que ya está en la calle */
function tunear(m,color,per){const g=m.g;m.color=color;m.per=per&&Object.keys(per).length?per:undefined;m.mo=moDe(m.id,m.per);m.g=construirMoto(m.id,color,m.per);m.g.position.copy(g.position);m.g.rotation.copy(g.rotation);m.g.visible=g.visible;soltarVehiculo(g);return m}
function soltarVehiculo(g){(g.parent||S).remove(g);for(const q of g.userData.propias||[])q.dispose()}
