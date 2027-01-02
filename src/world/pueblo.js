/* lugares de la historia */
const pm=(x,y)=>[(x+700)*5,(y+700)*5];
// Flota Águila, Calle 7, projected from the church anchor into map coordinates.
const lugares=[['Flota Águila',-78.2,-208.6],['Parque La Molienda',-35,-55],['Iglesia de San Miguel Arcángel',-13,-7],['Trapiche panelero',-420,330],['Compuerta del Río Dulce',327,172],['Camino al Salto de los Micos',-600,-480]].map(([n,x,y])=>[n,...pm(x,y)]);/* la entrada de verdad, junto a la quebrada */lugares[5][1]=-1096;lugares[5][2]=330;
/* Estadio y coliseo: centro y giro de la cancha real (estadio.js los levanta) */
const ESTADIO={x:2461,z:6136,r:-.263};
/* Las explanadas (plaza, terminal, sitios de la historia y estadio) ya vienen niveladas de herramientas/mundo.py. Lo que se marque de aquí en adelante queda reservado: ninguna casa del mapa se planta encima. */
const calzada=grid.slice();reservarDestinos();
/* Lo que ocupan la terminal y el trapiche (sitios.js los levanta después de sembrar la calle) */
const enSitio=(x,z,m=3)=>{const u=x-lugares[0][1]-68,v=z-lugares[0][2]+6,c=Math.cos(2.04),s=Math.sin(2.04),a=v*s-u*c,b=u*s+v*c;return b>13-m&&b<95+m&&(a>-87-m&&a<-11+m||a>52-m&&a<92+m)||x>lugares[3][1]+58-m&&x<lugares[3][1]+118+m&&Math.abs(z-lugares[3][2])<35+m},tapaAcera=(x,z)=>enSeparadorSC(x,z)||choca(x,z)||!!localEn(x,z)||enSitio(x,z);
const inicioFlota=[lugares[0][1]-17,lugares[0][2]+92];
lugares[2][1]=CI[0]+31;lugares[2][2]=CI[1]+63;
for(let a=-470;a<=250;a+=30)for(let b=-300;b<=300;b+=30)if(a>-215||Math.abs(b)<130||a>-300)marcar(ESTADIO.x+a*Math.cos(ESTADIO.r)+b*Math.sin(ESTADIO.r),ESTADIO.z-a*Math.sin(ESTADIO.r)+b*Math.cos(ESTADIO.r),24,2);
lugares.forEach((l,i)=>marcar(l[1],l[2],i===0?175:60,2));
/* edificios reales */
for(let x=-44;x<=340;x+=16)for(let z=0;z<=446;z+=16)marcar(...mundoLocal(x,z),17,2);
marcar(AL.x,AL.z,125,2);
/* frentes del parque: 44 de fondo, más el ala de ARA y el edificio detrás de Paga Todo */
for(const n in FRENTES){const [ax,az,bx,bz]=FRENTES[n],l=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/l,uz=(bz-az)/l;for(let s=2;s<=l;s+=9)for(let d=4;d<=(n=='calle5'&&s<46?112:n=='cra6'&&s>225?84:42);d+=9)marcar(...mundoLocal(ax+ux*s+uz*d,az+uz*s-ux*d),7,2)}
[lugares[1][1],lugares[1][2]]=mundoLocal(186,206);
const iglesia=pm(0,18);for(let s=-120;s<=80;s+=20)marcar(iglesia[0]+s*.45,iglesia[1]+s*.89,60,2);
const matReal=superficie('#ffffff',{tipo:'estuco',esc:.045,fue:.9,man:.42,nocturno:true,muro:true,porVertice:true},{vertexColors:true});
/* Edificios con contorno real de OpenStreetMap: cornisa, zócalo y ventanas repartidas por cada fachada. */
const centroDe=q=>[q.reduce((a,b)=>a+b[0],0)/q.length,q.reduce((a,b)=>a+b[1],0)/q.length];
function geoReal(q,n,L){const [cx,cz]=centroDe(q),m=new Molde(),forma=l=>new THREE.Shape(l.map(([x,y])=>new THREE.Vector2(x-cx,-(y-cz)))),f=forma(q),F=FICHA_R[n],h=altoR(n);
 const col=n==11?'#e8591c':F.uso=='hospital'?'#e4e2d6':F.uso=='mercado'?'#c98a4a':F.uso=='biblioteca'?'#d8cbb0':n==2?'#9a5238':['#c9b48c','#b9826a','#a9b09a','#c2a05e'][n%4],zoc=F.uso=='hospital'?'#3f7a8a':'#5c4a3e';
 m.pon(new THREE.ExtrudeGeometry(L?forma(contornoSala(q,L)):f,{depth:h+20,bevelEnabled:false}),col,{y:-20,rx:-Math.PI/2,w:1}).pon(new THREE.ShapeGeometry(f),'#6d665c',{y:h+.4,rx:-Math.PI/2});
 if(L){girarMolde(m,L.m,L.x-cx,L.z-cz,L.r);L.m=null;const [a,b]=deLocal(L,0,.4),c=Math.cos(L.r),s=Math.sin(L.r),W_=L.puertas[0].w;for(const e of[-1,1])m.caja('#cfc4ae',1.4,16.6,1.6,a-cx+c*e*(W_/2+.7),8.3,b-cz-s*e*(W_/2+.7),{ry:L.r});m.caja('#cfc4ae',W_+2.8,1.6,1.8,a-cx,17,b-cz,{ry:L.r}).caja(['#b8322a','#2f6a8a','#c8862a','#3a7a4a'][n%4],W_+10,.6,5,a-cx+s*2.6,18,b-cz+c*2.6,{ry:L.r,b:.1})}
 const pisos=Array.from({length:F.niv},(_,i)=>i?19.4+(i-1)*ALTO_PISO+9.4:11.4);
 q.forEach((a,i)=>{const b=q[(i+1)%q.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<4)return;const r=-Math.atan2(b[1]-a[1],b[0]-a[0]),mx=(a[0]+b[0])/2-cx,mz=(a[1]+b[1])/2-cz,sale=L&&L.i==i;
  m.caja('#8a7a66',l+2,3,2.4,mx,h+1.2,mz,{ry:r});if(F.niv>1)m.caja('#a8987e',l+.8,1,1.6,mx,19.2,mz,{ry:r,b:.1});if(sale)for(const [x,,w] of pedazos(-l/2,l/2,0,1,[[0,L.puertas[0].w+3]]))m.caja(zoc,w,10,1.2,mx+x*Math.cos(r),-1.4,mz-x*Math.sin(r),{ry:r,b:.1});else m.caja(zoc,l+.8,16,1.4,mx,-4.4,mz,{ry:r,b:.1});
  /* columnas embebidas cada cuatro ventanas */for(let s=0;s<=l;s+=Math.max(24,l/Math.max(1,Math.round(l/68))))m.caja(oscurecer(col,.86),2.6,h+6,1.6,a[0]+(b[0]-a[0])*Math.min(1,s/l)-cx,h/2-3,a[1]+(b[1]-a[1])*Math.min(1,s/l)-cz,{ry:r,b:.2});
  for(let s=11;s<l-6;s+=17)for(const y of pisos){const x=a[0]+(b[0]-a[0])*s/l-cx,z=a[1]+(b[1]-a[1])*s/l-cz,luz=(s*7+y+n*5|0)%6==0;if(sale&&y<15&&Math.abs(s-l/2)<L.puertas[0].w/2+8)continue;
   m.caja('#e6dcc6',9.4,10.4,1.2,x,y,z,{ry:r}).bloque(luz?'#ffb052':'#1f2c33',7.6,8.6,1.7,x,y,z,{ry:r,luz:luz?1.5:0,ru:.12}).bloque('#3a2a1e',.5,8.6,2,x,y,z,{ry:r}).bloque('#3a2a1e',7.6,.5,2,x,y+1.6,z,{ry:r}).caja('#a08c70',10.5,1,3,x,y-5.6,z,{ry:r});if(y<15&&F.uso!='hospital')for(let g=-3;g<=3;g+=1.5)m.bloque('#2a2623',.2,8.8,.2,x+g*Math.cos(r)+Math.sin(r)*1.2,y,z-g*Math.sin(r)+Math.cos(r)*1.2,{ry:r})}});
 /* cubierta: tanques, cuarto de escaleras y tejas del mercado */{let x=cx,z=cz;if(!enPoli(x,z,q)){x=q[0][0]*.7+q[1][0]*.2+q[2][0]*.1;z=q[0][1]*.7+q[1][1]*.2+q[2][1]*.1}m.torno('#1d3f66',[[4.6,0],[5,.8],[5,8],[3.8,9.4],[1.6,9.8],[0,9.8]],x-cx-8,h+.5,z-cz,{s:14}).caja('#a89c88',12,9,11,x-cx+8,h+4.6,z-cz,{b:.2,w:.4})}
 const r=m.geo();r.translate(cx,0,cz);return r}
/* A cada edificio real se le abre una sala en la fachada más cercana a una calle */
/* Lo que OpenStreetMap sabe de cada uno */
const FICHA_R=reales.map(q=>{const [x,z]=centroDe(q),e=MUNDO_V.edificios.find(e=>Math.hypot(centroDe(e[2])[0]-x,centroDe(e[2])[1]-z)<30)||['',0],hosp=Math.hypot(x-3278,z-5930)<260,n=e[0]||(hosp?'Hospital Salazar de Villeta':'');return{n,niv:hosp?2:Math.min(6,e[1]||2),uso:hosp?'hospital':/mercado/i.test(n)?'mercado':/biblioteca/i.test(n)?'biblioteca':/banco/i.test(n)?'banco':/gasolina/i.test(n)?'tienda':''}}),altoR=n=>19.4+(FICHA_R[n].niv-1)*ALTO_PISO+(FICHA_R[n].niv>1?1.6:3);
const localReal=[],USO_R=['super','oficina','bodega','billar'];
function salaReal(q,n){let mejor=null,dm=1e9;q.forEach((a,i)=>{const b=q[(i+1)%q.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<24)return;const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l;let nx=uz,nz=-ux;if(enPoli(mx+nx*2,mz+nz*2,q)){nx=-nx;nz=-nz}
  const w=Math.min(l-6,80);let D=62;for(;D>=18;D-=4)if([-.5,-.25,0,.25,.5].every(f=>enPoli(mx+ux*w*f-nx*(D+1),mz+uz*w*f-nz*(D+1),q)))break;if(D<18)return;let d=1e9;for(const [,c_] of MAPA.calles)for(let j=1;j<c_.length;j++){const [ax,az]=c_[j-1],ex=c_[j][0]-ax,ez=c_[j][1]-az,f=Math.max(0,Math.min(1,((mx-ax)*ex+(mz-az)*ez)/(ex*ex+ez*ez||1)));d=Math.min(d,Math.hypot(mx-ax-ex*f,mz-az-ez*f))}
  d-=Math.min(l,60)*.3;if(d<dm){dm=d;mejor={i,x:mx,z:mz,r:Math.atan2(nx,nz),w,d:D}}});if(!mejor)return null;const o=mejor,F=FICHA_R[n],h=altoR(n),W_=Math.min(12,o.w*.4),m=new Molde(),mu=new Molde(),alto=F.niv>1&&o.w>=36&&o.d>=30,YS=alto?Array.from({length:F.niv-1},(_,i)=>20+i*ALTO_PISO):[],uso=F.uso||(n==11?'super':n==2?'ropa':USO_R[n%4]),L=nuevoLocal({...o,alto:h,techo:17.6,tipo:uso=='hospital'?'drogueria':uso,nombre:F.n,especial:!!F.n,puertas:[{x:0,z:-1,w:W_,h:15}]});L.i=o.i;const dn=uso=='hospital'?'#e6ecea':'#d8cfbc',su=uso=='hospital'?'#b8c4c4':'#a8a090';cascara(m,L,{col:'#b9a88c',h:alto?h:18,techo:alto?h-1.2:17.6,huecos:[[0,W_,16]],suelo:su,dentro:dn,m2:mu});if(alto)trazarEscaleras(L,YS,1);amoblar(mu,L,uso,n);cerrarEscalera(L);
 YS.forEach((Y,i)=>{plantaAlta(mu,L,i+1,{Y,cielo:i<YS.length-1?YS[i+1]-1.2:h-1.4,cieloAbajo:i?YS[i]-1.2:17.6,uso:uso=='hospital'||uso=='biblioteca'?uso:'oficina',n:n+i*3,dentro:dn,suelo:su});for(let x=-o.w/2+12;x<o.w/2-8;x+=17)mu.caja('#6b4426',9.2,10.2,.3,x,Y+9,-1.85,{b:.05}).bloque('#b8cdd2',7.6,8.6,.34,x,Y+9,-1.87,{luz:.35})});L.m=m;L.mu=mu;return L}
/* contorno con la sala descontada */
function contornoSala(q,L){const [ax,az]=deLocal(L,-L.w/2,0),[bx,bz]=deLocal(L,L.w/2,0),A=deLocal(L,-L.w/2,-L.d),B=deLocal(L,L.w/2,-L.d),v=q[L.i],m=Math.hypot(ax-v[0],az-v[1])<Math.hypot(bx-v[0],bz-v[1])?[[ax,az],A,B,[bx,bz]]:[[bx,bz],B,A,[ax,az]];return[...q.slice(0,L.i+1),...m,...q.slice(L.i+1)]}
const porSala=[];reales.forEach((q,n)=>{localReal[n]=salaReal(q,n);const L=localReal[n],m=new THREE.Mesh(geoReal(q,n,L),matReal);if(L)porSala.push(L);m.castShadow=m.receiveShadow=true;S.add(m);
 const xs=q.map(a=>a[0]),ys=q.map(a=>a[1]);if(L)apoyarEnTerreno(m,...L.base);else apoyarEnTerreno(m,...centroDe(q));for(let x=Math.min(...xs);x<Math.max(...xs);x+=15)for(let y=Math.min(...ys);y<Math.max(...ys);y+=15){
  let d=false;q.forEach((a,i)=>{const b=q[(i+q.length-1)%q.length];if((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])d=!d});if(d&&dentro(x,y))grid[idx(x,y)]=1}});
/* casas de relleno a lo largo de las calles */
trazarCalles();
/* Las casas se modelan de 36 × 40 y se plantan más grandes (fondo × KF, frente × KA), para que adentro se camine con holgura */
const KF=1.35,KA=1.2,FA_C=18*KF;
/* Cada casa ocupa su huella real (Overture Maps): [x, z, rumbo de la fachada, 1] y su frente y fondo. kx y kz son las escalas del molde. */
const casas=[];
{const reservado=(x,z)=>!dentro(x,z)||grid[idx(x,z)]&&!calzada[idx(x,z)]||grid[idx(x,z)]==1;MUNDO_V.casas.forEach(([x,z,r,w,d],n)=>{const c=Math.cos(r),s=Math.sin(r),l=[];for(let i=0;i<=Math.ceil(d/14);i++)for(let j=0;j<=Math.ceil(w/14);j++){const u=(i/Math.ceil(d/14)-.5)*(d-4),v=(j/Math.ceil(w/14)-.5)*(w-4);l.push([x+u*c+v*s,z-u*s+v*c])}
 if(l.some(q=>reservado(...q))||l.some(q=>profundidadCauce(...q)>0))return;const q=[x,z,r,1];q.n=n;q.w=w;q.d=d;q.kx=d/36;q.kz=w/40;q.fa=d/2;casas.push(q);for(const v of l)if(!grid[idx(...v)])grid[idx(...v)]=1})}
const LUGAR_DE=new Map(MUNDO_V.lugares.filter(l=>l[5]>=0).map(l=>[l[5],l]));
const techo=new THREE.ConeGeometry(.72,1,4);techo.rotateY(Math.PI/4);
/* --- Casas: tres tipologías del pueblo, modeladas pieza a pieza. +x es la fachada a la calle. --- */
const paredes=['#efe6d2','#d9a23f','#c4684c','#86ada2','#e4d9c4'],zocalosC=['#7a3b2a','#2f5d50','#5a3a22','#284a5e','#8a2f24'],puertasC=['#5a3418','#2c5a45','#6b2a1c','#23465c','#4a2c14'];
function ventana(m,x,y,z,w,h,luz,madera){m.caja(madera,1.6,h+2.4,w+2.4,x,y,z).bloque(luz?'#ffb35a':'#16232b',2,h,w,x+.1,y,z,{luz:luz?1.7:0,ru:.1}).bloque(madera,2.4,h,.5,x+.2,y,z).bloque(madera,2.4,.5,w,x+.2,y,z).caja('#cfc4ae',3,1,w+3.6,x+.6,y-h/2-1.5,z)}
function marcoP(m,x,z,w,h){for(const s of[-1,1])m.caja('#cfc4ae',1.8,h+1.6,1.2,x,h/2+.9,z+s*(w/2+.5));m.caja('#cfc4ae',1.8,1.4,w+2.2,x,h+1.5,z)}
function puerta(m,x,z,w,h,color){m.caja('#cfc4ae',1.8,h+1.6,w+2.6,x,h/2+.4,z).caja(color,2.4,h,w,x+.1,h/2,z,{b:.3});for(const s of[-1,1])for(const y of[.28,.7])m.caja(color,3,h*.32,w*.34,x+.1,h*y,z+s*w*.23,{b:.25});m.esf('#d8a840',.45,.45,.45,x+1.8,h*.48,z+w*.1,{s:6})}
function techoDosAguas(h,alto,vuelo){const m=new Molde(),w=18+vuelo,ang=Math.atan2(alto,w),l=Math.hypot(w,alto);
 for(const s of[-1,1]){m.caja('#a5472c',l,1.6,44+vuelo,s*w/2,h+alto/2,0,{rz:-s*ang,b:.3});for(let z=-20-vuelo/2;z<=20+vuelo/2;z+=2.7)m.cil('#8f3b24',.75,.75,l,s*w/2,h+alto/2+.95,z,{rz:Math.PI/2-s*ang,s:6})}
 return m.cil('#7c321f',1.5,1.5,45+vuelo,0,h+alto+.7,0,{rx:Math.PI/2,s:8}).geo()}
function hastial(m,h,alto,color){const f=new THREE.Shape([new THREE.Vector2(-18,0),new THREE.Vector2(18,0),new THREE.Vector2(0,alto)]);m.pon(new THREE.ExtrudeGeometry(f,{depth:40,bevelEnabled:false}),color,{y:h-.4,z:-20,w:1})}
/* Pasa las piezas de un molde a otro marco girado */
function girarMolde(m,mm,dx,dz,r){const c=Math.cos(r),s=Math.sin(r);for(const [g,col,o] of mm.q){const x=o.x||0,z=o.z||0;m.pon(g,col,{...o,x:x*c+z*s+dx,z:-x*s+z*c+dz,...(o.q||o.rx||o.rz?{q:new THREE.Quaternion().setFromAxisAngle(EJE_Y,r).multiply(o.q||new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx||0,o.ry||0,o.rz||0)))}:{ry:(o.ry||0)+r})})}return m}
const EJE_Y=new THREE.Vector3(0,1,0);
/* Franja que da la vuelta por fuera, sin atravesar las salas */
function anillo(m,c,w,h,d,y,o={}){for(const s of[-1,1])m.caja(c,w,h,1.6,0,y,s*(d/2-.8),{b:.3,...o}).caja(c,1.6,h,d-3.2,s*(w/2-.8),y,0,{b:.3,...o});return m}
/* Zócalo que respeta el hueco de la puerta: caras del marco de la casa (+x es la fachada) */
function zocaloC(m,c,y,h,z,w){const a=-20.45,b=20.45;for(const [p0,p1] of[[a,z-w/2-1],[z+w/2+1,b]])m.caja(c,.5,h,p1-p0,18.2,y,(p0+p1)/2,{b:.1});m.caja(c,.5,h,40.9,-18.2,y,0,{b:.1});for(const s of[-1,1])m.caja(c,36.8,h,.5,0,y,s*20.2,{b:.1})}
const DENTRO_C=['#dccfae','#c9b27a','#d0a890','#b8ccc4','#ddd3c0'];
/* Las tres casas tienen la misma cáscara: sala, muros con el hueco de la puerta y losa. La sala es igual en todas las del mismo tipo. */
const PLANTA=[{alto:26,techo:19,p:[1,8,16]},{alto:44,techo:20.6,p:[13,7,15]},{alto:42,techo:19,p:[12,8,15]}].map(q=>({w:40,d:36,piso:.9,alto:q.alto,techo:q.techo,muros:[],muebles:[],puertas:[{x:q.p[0],z:-1,w:q.p[1],h:q.p[2]-.9}],p:q.p}));
function cuerpoCasa(m,v,i,col){const L=PLANTA[v],mm=new Molde(),mu=L.muros;L.muros=[];cascara(mm,L,{col,h:L.alto,techo:v?L.alto-1.4:L.techo,huecos:[L.p],dentro:DENTRO_C[i],suelo:['#8a5a3c','#9a8a74','#8d8880'][v],hondo:14});if(mu.length)L.muros=mu;L.sala[3]=-1.6;return girarMolde(m,mm,18,0,Math.PI/2)}
function casaBaja(i,luz){const m=new Molde(),h=26,p_=paredes[i],z_=zocalosC[i],q=puertasC[i];cuerpoCasa(m,0,i,p_);zocaloC(m,z_,-3,20,-1,8);hastial(m,h,11,p_);
 marcoP(m,18,-1,8,16);for(const z of[-12.5,11.5]){ventana(m,18.1,14,z,7,9,luz&&z>0,q);for(let k_=-3;k_<=3;k_+=1.5)m.cil('#d9c08a',.22,.22,10,19.9,14,z+k_,{s:5});m.caja(q,2.4,.7,9,19.7,19.2,z).caja(q,2.4,.7,9,19.7,8.8,z)}
 for(const z of[-14,14])ventana(m,-18.1,14,z,6,8,0,q);m.caja('#b9b1a2',5,1.6,11,20,.3,-1).cil('#2a2623',.35,.35,3,20,21.5,-1,{rz:1.3,s:6}).torno('#2a2623',[[1.4,0],[.5,1.6],[0,1.8]],21.6,20.4,-1,{s:8}).esf('#ffc070',.75,.9,.75,21.6,20,-1,{s:8,luz:2.6});return m.geo()}
function casaAlta(i,luz){const m=new Molde(),h=44,p_=paredes[i],z_=zocalosC[i],q=puertasC[i];anillo(cuerpoCasa(m,1,i,p_),'#cfc4ae',37.4,1.4,41.4,22);zocaloC(m,z_,-4,18,-13,7);hastial(m,h,11,p_);
 marcoP(m,18,-13,7,15);m.caja('#4a4d50',1.6,15.4,19,18,8,6.5);for(let y=1.4;y<15;y+=1.35)m.cil('#83888c',.6,.6,18,18.6,y,6.5,{rx:Math.PI/2,s:6});m.caja(z_,3,3,20,18.8,17.2,6.5);
 m.caja('#6b4a2c',9,1.4,36,22,23.4,0);for(let z=-17;z<=17;z+=2.4)m.cil(q,.38,.38,6.4,26,27.2,z,{s:6});m.caja(q,1.2,1,36,26,30.6,0);for(const z of[-17.4,17.4]){m.caja(q,9,1,1,22,30.6,z).cil(q,.8,.8,20,26,34,z,{s:8});for(let x=19;x<26;x+=2.4)m.cil(q,.38,.38,6.4,x,27.2,z,{s:6})}m.caja('#7c321f',10.5,1,38,22.6,44.4,0,{rz:-.18});
 for(const z of[-11,0,11])ventana(m,18.1,33,z,6,11,luz&&z<=0,q);for(const z of[-12,0,12]){ventana(m,-18.1,33,z,6,8,0,q);ventana(m,-18.1,13,z,6,8,0,q)}
 for(const [z,c]of[[-9,'#c2447a'],[3,'#d8a030'],[12,'#b23a2a']]){m.torno('#9a4a2c',[[.8,0],[1.5,1.8],[1.2,1.8]],24.6,24.2,z,{s:8});for(let k_=0;k_<5;k_++)m.esf(k_%2?c:'#3f6a30',.8,.7,.8,24.6+Math.cos(k_*1.3)*.8,26.6+k_%2*.5,z+Math.sin(k_*1.3)*.8,{s:6})}return m.geo()}
function casaObra(i,luz){const m=new Molde(),h=42,p_=paredes[i],q=puertasC[i];cuerpoCasa(m,2,i,'#a85a3c').caja(p_,.8,h-16,40.4,18,16+(h-16)/2,0,{b:.2,w:1}).caja(p_,.8,16,27.6,18,8,6.2,{b:.2,w:1}).caja(p_,.8,16,4,18,8,-18.1,{b:.2,w:1}).caja('#8d8880',38,2,42,0,h+.6,0,{b:.3});anillo(m,'#8d8880',36.8,1.6,41,20);
 for(const x of[-15,15])for(const z of[-17.5,17.5]){m.caja('#9a948a',3.4,8,3.4,x,h+5,z,{b:.2});for(const a of[-.8,.8])for(const b of[-.8,.8])m.cil('#7a4a30',.16,.16,5,x+a,h+11,z+b,{s:4,rz:a*.1})}
 m.torno('#1d3f66',[[4.6,0],[5,.8],[5,4],[4.7,4.4],[5,4.8],[5,8.6],[3.8,10],[1.6,10.4],[1.6,11.2],[0,11.2]],-6,h+1.6,5,{s:16});for(let z=-13;z<=13;z+=6.5)m.caja('#a85a3c',1.6,4.6,5.4,17.4,h+3.6,z,{b:.2});
 m.barra('#444',.14,[13,h+8,-15],[13,h+8,15],{s:4});[['#c94f3d',-9],['#e8e2d2',-3],['#3f6fa8',4],['#d8b23c',10]].forEach(([c,z])=>m.caja(c,.3,5,4.2,13,h+5.6,z,{b:.1}));
 marcoP(m,18.3,-12,8,15);ventana(m,18.3,11,6,12,9,luz,'#44484a');for(const z of[-10,8])ventana(m,18.3,29,z,10,8,luz&&z<0,'#44484a');for(const z of[-10,8])ventana(m,-17.6,28,z,7,7,0,'#44484a');return m.geo()}
/* Casa destruida: muros partidos a distinta altura, vigas caídas, escombros y hollín sobre los vanos */
function casaRuina(i){const m=new Molde(),p_=mezclar(paredes[i],'#5c5148',.35),h0=[[22,30,34,26,12,8],[8,14,28,36,30,20],[30,26,10,6,16,24]][i%3];
 const lado=(n,poner)=>{for(let j=0;j<6;j++){const h=h0[(j+n*2)%6]+((j*5+n*3+i)%4)*1.6;poner((j+.5)/6-.5,h,j)}};
 for(const s of[-1,1])lado(s+1,(f,h,j)=>{if(s>0&&(j==2||j==3))return;const z=f*40,hueco=j==1||j==4;m.caja('#96543a',2.6,hueco?Math.min(h,9)+6:h+6,6.8,s*16.8,hueco?Math.min(h,9)/2-3:h/2-3,z,{b:.25}).caja(p_,.7,(hueco?Math.min(h,8):h*.86)+4,6.7,s*18.2,(hueco?Math.min(h,8):h*.86)/2-2,z,{b:.2,w:1});if(hueco&&h>20)m.caja('#96543a',2.6,h-19,6.8,s*16.8,19+(h-19)/2,z,{b:.25}).caja('#1c1714',.8,6,5,s*18.4,20,z,{b:.3})});
 for(const s of[-1,1])lado(s+4,(f,h)=>m.caja('#96543a',6.1,h+6,2.6,f*36,h/2-3,s*18.6,{b:.25}).caja(p_,6,h*.8+4,.7,f*36,h*.4-2,s*20,{b:.2,w:1}));
 for(let k_=0;k_<7;k_++)m.barra('#1d1613',.75,[-15+k_*4.6,2,(k_*37%30)-15],[-9+(k_*53%22),14+k_*5%13,(k_*71%34)-17],{s:6});for(let k_=0;k_<26;k_++){const a=k_*2.4,r=3+Math.sqrt(k_/26)*20;m.pon(racimo(k_%4),['#7a4a36','#8a8378','#5c5046','#a8583c'][k_%4],{x:Math.cos(a)*r,y:.4+(k_%3)*.5,z:Math.sin(a)*r,sx:1.4+k_%4*.8,sy:.9+k_%3*.5,sz:1.4+k_%5*.5,ry:a})}
 m.caja('#6b2f22',13,1.2,16,5,6,-6,{rx:.5,rz:.35,b:.2}).caja('#241c18',34,.6,36,0,.6,0,{b:.1});return m.geo()}
/* Ni el parque ni su marco se tocan: la destrucción empieza una cuadra más allá y se hace más densa hacia afuera. */
const esRuina=(x,z,i)=>{const [a,b]=local(x,z),d=Math.hypot(a-140,b-240);return a>-110&&a<390&&b>-60&&b<500&&d<330?false:(i*37%100)<(d<520?26:d<1200?19:12)};
/* sala de cada casa: comparte muros y muebles con su tipo */const MUROS_R=[[-13.4,-1.2,13.2,3],[13.4,-1.2,13.2,3],[0,-34.8,40,3],[-18.6,-18,3,36],[18.6,-18,3,36]],USO_C=[['vivienda','cafe','vivienda'],['tienda','vivienda','drogueria'],['taller','vivienda','bodega']];
/* lo que mide de verdad cada planta, en el marco del local (x = frente, z = fondo) */
const cajasG=(l,a=KA,f=KF)=>l.map(([x,z,w,d,...r])=>[x*a,z*f,w*a,d*f,...r]),plantaG=(L,a=KA,f=KF)=>({...L,w:L.w*a,d:L.d*f,muros:cajasG(L.muros,a,f),puertas:L.puertas.map(q=>({...q,x:q.x*a,z:q.z*f,w:q.w*a})),huecosF:L.huecosF&&L.huecosF.map(([x,w,y])=>[x*a,w*a,y]),sala:L.sala&&[L.sala[0]*a,L.sala[1]*a,L.sala[2]*f,L.sala[3]*f]});
const tiposCasa=[casaBaja,casaAlta,casaObra],grupoCasa={},ruinas=[],salasCasa={};
/* tallas de sala: el mueble se estira a lo sumo un poco para ajustar a cada casa */const TALLA_A=[.8,1.2,1.65],TALLA_F=[.95,1.35,1.85],talla=(l,v)=>l.reduce((m,t_,i)=>Math.abs(Math.log(v/t_))<Math.abs(Math.log(v/l[m]))?i:m,0);
/* Las del centro son de dos pisos con más frecuencia; en las afueras mandan las de un piso y las que siguen en obra */
const tipoDe=q=>{if(q.w<33||q.d<32)return 0;const g=(q.n*7919)%100,d=Math.hypot(q[0]-3000,q[1]-3500);return d<1700?g<30?0:g<72?1:2:g<50?0:g<72?1:2};
casas.forEach((q_,i)=>{const [x,z,r]=q_,v=q_.v=tipoDe(q_),lu=LUGAR_DE.get(q_.n),a=q_.kz,f=q_.kx,fx=x+Math.cos(r)*q_.fa,fz=z-Math.sin(r)*q_.fa;q_.base=[x+Math.cos(r)*(q_.fa+2),z-Math.sin(r)*(q_.fa+2)];q_.lugar=lu;
 if(q_.ruina=!lu&&esRuina(x,z,i)&&Math.hypot(x-inicioFlota[0],z-inicioFlota[1])>150){nuevoLocal({x:fx,z:fz,r:r+Math.PI/2,w:40*a,d:36*f,ruina:true,techo:900,alto:0,base:q_.base,muros:cajasG(MUROS_R,a,f),muebles:cajasG([[6,-14,10,8]],a,f),puertas:[{x:0,z:-1,w:13*a,h:15}]});(ruinas[i%5]=ruinas[i%5]||[]).push({x,z,r,i,base:q_.base,sx:f,sy:1,sz:a});return}
 const L=plantaG(PLANTA[v],a,f),[pu]=L.puertas,uso=lu?lu[1]:USO_C[v][q_.n%3];q_.L=nuevoLocal({...L,x:fx,z:fz,r:r+Math.PI/2,base:q_.base,tipo:uso,puertas:[{...pu,c:puertasC[i%5]}],perfil:v==2?()=>42.9:(u,w)=>L.alto+11*(1-Math.abs(w+q_.fa)/(q_.fa+4))+.6});if(lu){q_.L.nombre=lu[0];lu.casa=q_}
 const ta=talla(TALLA_A,a),tf=talla(TALLA_F,f),ks=[v,uso,ta,tf].join();(salasCasa[ks]=salasCasa[ks]||[]).push([q_.L,a/TALLA_A[ta],f/TALLA_F[tf]]);
 const k_=v+','+i%5;(grupoCasa[k_]=grupoCasa[k_]||[]).push({x,z,r,base:q_.base,sx:f,sy:1,sz:a})});
ruinas.forEach((l,i)=>manojo(casaRuina(i),matCasa,l));
for(const k_ in grupoCasa){const [v,i]=k_.split(',').map(Number);manojo(tiposCasa[v](i,i!=1&&i!=3),matCasa,grupoCasa[k_])}
/* muebles: una malla por tipo de casa, uso y talla, que solo se dibuja de cerca */
Object.keys(salasCasa).forEach((ks,n)=>{const [v,uso,ta,tf]=ks.split(','),A={...plantaG(PLANTA[v],TALLA_A[ta],TALLA_F[tf]),muebles:[]},m=new Molde();
 if(v>0){const Y=v==1?22.7:20.8;A.techo=Y-2.1;trazarEscaleras(A,[Y],1,A.sala,A.sala[3]);amoblar(m,A,uso,n*7+1);cerrarEscalera(A);plantaAlta(m,A,1,{Y,cielo:PLANTA[v].alto-1.6,cieloAbajo:Y-2.1,uso:n%4==3?'oficina':'vivienda',n:n*5+2,zi:A.sala[3],dentro:DENTRO_C[n%5],suelo:'#8a5a3c'});/* por dentro, las ventanas dejan ver claridad */for(const z of v==1?[-11,0,11]:[-10,8])m.caja('#6b4426',(v==1?6:10)*TALLA_A[ta]+1.6,v==1?12:9.4,.3,-z*TALLA_A[ta],v==1?33:29,A.sala[3]-.25,{b:.05}).bloque('#b8cdd2',(v==1?6:10)*TALLA_A[ta],v==1?10.6:8,.34,-z*TALLA_A[ta],v==1?33:29,A.sala[3]-.27,{luz:.35})}else amoblar(m,A,uso,n*7+1);
 for(const [q,ea,ef] of salasCasa[ks]){q.muebles=cajasG(A.muebles,ea,ef);q.registro=[A.registro[0]*ea,A.registro[1]*ef];q.obj=A.obj;q.obE=[ea,ef];if(A.sala)q.sala=[A.sala[0]*ea,A.sala[1]*ea,A.sala[2]*ef,A.sala[3]*ef];if(A.pl){q.muros=cajasG(A.muros,ea,ef);Object.assign(q,escalarPl(A,ea,ef))}}manojo(m.geo(),matSala,salasCasa[ks].map(([q,ea,ef])=>({x:q.x,z:q.z,r:q.r,base:q.base,sx:ea,sy:1,sz:ef})),{fijo:190})});
[techoDosAguas(26,11,4),techoDosAguas(44,11,4)].forEach((g,v)=>manojo(g,matTeja,casas.filter(q=>!q.ruina&&q.v==v).map(q=>({x:q[0],z:q[1],r:q[2],base:q.base,sx:q.kx,sy:1,sz:q.kz}))));
/* Más allá de lo que se dibuja con detalle, cada casa sigue ahí como un volumen con techo: desde un cerro se ve el pueblo entero. El volumen
   se encoge a nada en cuanto la casa de verdad entra en el alcance. */
const uCasasL={jug:{value:new THREE.Vector3(0,0,900)}},casasLejos=(()=>{const mat=new THREE.MeshLambertMaterial({vertexColors:true}),losas=new Map(),col=new THREE.Color();mat.onBeforeCompile=sh=>{sh.uniforms.uJug=uCasasL.jug;sh.vertexShader='attribute vec2 aCentro;uniform vec3 uJug;\n'+sh.vertexShader.replace('#include <begin_vertex>','vec3 transformed=distance(aCentro,uJug.xy)<uJug.z?vec3(aCentro.x,-9999.,aCentro.y):position;')};
 const meter=(x,z,r,f,w,h,cum,cp,ct,yb)=>{const k_=Math.floor(x/1500)+','+Math.floor(z/1500);if(!losas.has(k_))losas.set(k_,{P:[],N:[],K:[],A:[],l:[]});const L=losas.get(k_),c=Math.cos(r),s=Math.sin(r),q=(u,y,v)=>[x+u*c+v*s,y,z-u*s+v*c],a=f/2-.8,b=w/2-.8,cara=(v,n,co)=>{const i0=v.length==3?[0,1,2]:[0,1,2,0,2,3];col.set(co);for(const i of i0){L.P.push(...q(...v[i]));L.N.push(n[0]*c+n[2]*s,n[1],-n[0]*s+n[2]*c);L.K.push(col.r,col.g,col.b);L.A.push(x,z)}},ti=Math.hypot(a,cum),nx=cum/ti,ny=a/ti;L.l.push([L.P.length/3,yb]);
  cara([[a,-16,b],[a,-16,-b],[a,h,-b],[a,h,b]],[1,0,0],cp);cara([[-a,-16,-b],[-a,-16,b],[-a,h,b],[-a,h,-b]],[-1,0,0],cp);for(const s_ of[1,-1])cara([[-a,-16,s_*b],[a,-16,s_*b],[a,h,s_*b],[-a,h,s_*b]].map((v,i,l)=>s_>0?v:l[3-i]),[0,0,s_],cp);
  if(cum){for(const s_ of[1,-1])cara([[-a,h,s_*b],[a,h,s_*b],[0,h+cum,s_*b]].map((v,i,l)=>s_>0?v:l[2-i]),[0,0,s_],cp);cara([[a+3,h-1,b+2],[a+3,h-1,-b-2],[0,h+cum,-b-2],[0,h+cum,b+2]],[nx,ny,0],ct);cara([[-a-3,h-1,-b-2],[-a-3,h-1,b+2],[0,h+cum,b+2],[0,h+cum,-b-2]],[-nx,ny,0],ct)}else cara([[a,h,b],[a,h,-b],[-a,h,-b],[-a,h,b]],[0,1,0],ct);L.l[L.l.length-1].push(L.P.length/3)};
 casas.forEach((q,i)=>{if(q.ruina)return;meter(q[0],q[1],q[2],q.d,q.w,q.v==1?44:q.v==2?39:26,q.v==2?0:11,q.v==2?'#a87458':paredes[i%5],q.v==2?'#9a958a':i%3?'#a04a30':'#8a4430',q.base)});
 for(const P of PREDIOS)if(!P.e.k){const [x,z]=deLocal(P,0,-P.d/2);meter(x,z,P.r-Math.PI/2,P.d,P.w,19+(P.pisos-1)*ALTO_PISO,P.pisos>1?0:8,P.e.c2||P.col,P.pisos>1?'#b8b2a4':'#a04a30',deLocal(P,P.E,3))}
 const l=[];for(const L of losas.values()){const g=new THREE.BufferGeometry(),y0=L.P.filter((_,i)=>i%3==1),y=new Float32Array(L.P);g.setAttribute('position',new THREE.BufferAttribute(y,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(L.N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(L.K,3));g.setAttribute('aCentro',new THREE.Float32BufferAttribute(L.A,2));alActualizarTerreno(()=>{for(const [a,b,e] of L.l){const h=alturaTerreno(...b);for(let i=a;i<e;i++)y[i*3+1]=y0[i]+h}g.attributes.position.needsUpdate=true;g.computeBoundingSphere()});const m=new THREE.Mesh(g,mat);S.add(m);l.push(m)}return l})();
function verCasasLejos(R_,x,z){uCasasL.jug.value.set(x,z,R_-2);for(const m of casasLejos)m.visible=R_>0}
/* --- Vegetación --- */
let semilla=1551;const azar=()=>(semilla=semilla*16807%2147483647)/2147483647;
/* El casco siempre recibe las mismas matas; las veredas del norte y del oriente se siembran aparte, con su propia semilla y más monte */
const CASCO=[-3800,-5400,8200,8600],enCasco=(x,y)=>x>CASCO[0]&&x<CASCO[2]&&y>CASCO[1]&&y<CASCO[3];
function sembrar(n,margen,poner){const a=sembrarEn(n,margen,poner,CASCO[0],CASCO[1],CASCO[2]-CASCO[0],CASCO[3]-CASCO[1],0),s=semilla;semilla=7001+margen;const extra=n*((MW*MD)/((CASCO[2]-CASCO[0])*(CASCO[3]-CASCO[1]))-1)*1.5|0,b=sembrarEn(extra,margen,(x,y,i)=>{if(!enCasco(x,y))poner(x,y,i)},MX0,MZ0,MW,MD,a,true);semilla=s;return b}
function sembrarEn(n,margen,poner,X0,Z0,AN,LA,i0,fuera){let i=i0;const fin=i0+n;for(let k_=0;k_<n*(fuera?16:5)&&i<fin;k_++){const x=X0+azar()*AN,y=Z0+azar()*LA;if(fuera&&enCasco(x,y))continue;
 if([[0,0],[margen,0],[-margen,0],[0,margen],[0,-margen]].every(([a,b])=>dentro(x+a,y+b)&&!grid[idx(x+a,y+b)])&&profundidadCauce(x,y)==0)poner(x,y,i++)}return i}
function racimo(n){return geoCache('racimo'+n,()=>esculpir(geoEsf(12),(x,y,z)=>{const r=.86+.2*Math.sin(x*7+n*3)*Math.cos(z*6+n)+.13*Math.sin(y*11+x*9+n*5);return[x*r,y*r,z*r]}))}
function copaArbol(m,x,y,z,r,n,c){for(let i=0;i<n;i++){const a=i*2.4,e=i/n,d=r*.62*Math.sqrt(e);m.pon(racimo(i%4),c[i%c.length],{x:x+Math.cos(a)*d,y:y+(1-e)*r*.55-r*.1+(i%3)*r*.08,z:z+Math.sin(a)*d,sx:r*(.62-e*.2),sy:r*(.46-e*.12),sz:r*(.62-e*.2),ry:a})}return m}
function troncoCurvo(m,color,h,r0,r1,cur=0){const n=5;let a=[0,-3,0];for(let i=1;i<=n;i++){const f=i/n,b=[Math.sin(f*2.2)*cur,h*f,Math.sin(f*3.1)*cur*.6];m.barra(color,r0+(r1-r0)*f,a,b,{s:7});a=b}return a}
const ramas=(m,color,e,n,r,h0,h1,g=.9)=>{for(let i=0;i<n;i++){const a=i*6.283/n+.4,b=[e[0]+Math.cos(a)*r*.55,(h0+h1)/2,e[2]+Math.sin(a)*r*.55];m.barra(color,g,[e[0]*.8,h0,e[2]*.8],b,{s:6});for(const d of[-.45,.4])m.barra(color,g*.5,b,[e[0]+Math.cos(a+d)*r,h1,e[2]+Math.sin(a+d)*r],{s:5})}};
const ceiba=(()=>{const m=new Molde(),e=troncoCurvo(m,'#6a5644',30,3.4,1.9,2);for(let i=0;i<5;i++){const a=i*1.26;m.barra('#6a5644',.9,[Math.cos(a)*4.6,-2,Math.sin(a)*4.6],[Math.cos(a)*1.6,8,Math.sin(a)*1.6],{s:5})}ramas(m,'#6a5644',e,5,13,25,40);
 const f=new Follaje(3),c=['#5f9440','#74a848','#4e8238','#8cb452'];f.copa(e[0],40,e[2],17,9,17,46,13,c,0);for(let i=0;i<5;i++){const a=i*1.257;f.copa(e[0]+Math.cos(a)*11,38+i%2*3,e[2]+Math.sin(a)*11,8,5.5,8,15,10,c,i%2*3)}return[m.geo(),f.geo()]})();
const mango=(()=>{const m=new Molde(),e=troncoCurvo(m,'#54402f',18,2.6,1.7,-1.6);ramas(m,'#54402f',e,4,8,16,26);for(let i=0;i<8;i++){const a=i*2.1;m.esf('#c98a2c',.8,1.1,.8,e[0]+Math.cos(a)*9,19+i%3*2,e[2]+Math.sin(a)*9,{s:6})}
 return[m.geo(),new Follaje(5).copa(e[0],27,e[2],13,10,13,62,11,['#4c8036','#5f9440','#3e6e2e','#7f9a40'],0).geo()]})();
const palma=(()=>{const m=new Molde(),e=troncoCurvo(m,'#8a7a62',40,1.7,1.1,4),f=new Follaje(9);for(let i=0;i<14;i++)f.fronda(e[0],40,e[2],i*2.4,16+i%3*2,1.1-i/14*.9,.35+i/14*1,3.4,i%2?'#7fae4c':'#6a9a40');for(let i=0;i<5;i++)m.esf('#7a5a24',1,1.2,1,e[0]+Math.cos(i*1.26)*1.7,39,e[2]+Math.sin(i*1.26)*1.7,{s:6});return[m.geo(),f.geo()]})();
const arbolesL=[[],[],[]];sembrar(6200,18,(x,y,i)=>{const v=i%7<3?0:i%7<6?1:2;a_={x,z:y,r:azar()*6.3,s:.8+azar()*.5};if(enSitio(x,y,8))return;arbolesL[v].push(a_);const llave=(x/60|0)+','+(y/60|0);(troncos[llave]=troncos[llave]||[]).push([x,y])});
[ceiba,mango,palma].forEach((g,i)=>manojoArbol(g,arbolesL[i]));
const arbusto=[(()=>{const m=new Molde();for(let i=0;i<5;i++)m.barra('#5a4a34',.16,[0,0,0],[Math.cos(i*1.3)*2.4,3.4,Math.sin(i*1.3)*2.4],{s:4});for(let i=0;i<7;i++)m.esf(i%2?'#d0486a':'#e0a83a',.4,.4,.4,Math.cos(i*2.2)*3.2,4.2+i%3*.6,Math.sin(i*2.2)*3.2,{s:5});return m.geo()})(),new Follaje(11).copa(0,2.9,0,4,2.8,4,20,4.6,['#6f9f44','#82b04c','#5a8a3a'],1).geo()],platano=(()=>{const m=new Molde().cil('#7d8a4a',.7,1.1,9,0,4.5,0,{s:7});for(let i=0;i<7;i++){const a=i*.9;for(let j=0;j<4;j++)m.caja(i%2?'#5f9a3c':'#4e8432',3.2,.25,3.1-j*.5,Math.cos(a)*(1.4+j*2.7),9.5+Math.sin(j*.9)*3-j*.5,Math.sin(a)*(1.4+j*2.7),{ry:-a,rz:.7-j*.45,b:.1})}return m.geo()})();
const matasL=[[],[]];sembrar(9500,8,(x,y,i)=>matasL[i%3==0?1:0].push({x,z:y,r:azar()*6.3,s:.65+azar()*.7}));
manojoArbol(arbusto,matasL[0],{alcance:.85});manojo(platano,matHoja,matasL[1],{alcance:.85});
/* Pasto denso solo alrededor del jugador: cada celda decide siempre lo mismo a partir de su posición. */
const N_PASTO=5200,geoPasto=(()=>{const m=new Molde();for(let i=0;i<6;i++){const a=i*1.05,d=.5+i%3*.5;m.pon(geoCache('brizna',()=>new THREE.ConeGeometry(.34,1,3,1,true).translate(0,.5,0)),i%2?'#6f8f3e':'#57782f',{x:Math.cos(a)*d,z:Math.sin(a)*d,rx:Math.sin(a)*.35,rz:-Math.cos(a)*.35,sy:2+i%3*.8,sx:1})}return m.geo()})();
const pasto=new THREE.InstancedMesh(geoPasto,matHoja,N_PASTO);pasto.frustumCulled=false;pasto.receiveShadow=true;pasto.count=0;S.add(pasto);
const _op=new THREE.Object3D();
function sembrarPasto(cx,cz,R_,q){let n=0;const ve=(x,z)=>!q||q.m>3||enCono(q,x,z,12);const L=8.5;for(let i=Math.floor((cx-R_)/L);i<=(cx+R_)/L&&n<N_PASTO;i++)for(let j=Math.floor((cz-R_)/L);j<=(cz+R_)/L&&n<N_PASTO;j++){
  let h=Math.sin(i*127.1+j*311.7)*43758.5453;h-=Math.floor(h);if(h>.62*nivelPasto)continue;const h2=h*97%1,x=(i+h2)*L,z=(j+h*31%1)*L;if(Math.hypot(x-cx,z-cz)>R_||!ve(x,z)||!dentro(x,z)||grid[idx(x,z)]||localEn(x,z)||profundidadCauce(x,z)>1)continue;
  _op.position.set(x,alturaTerreno(x,z)-.35,z);_op.rotation.set(0,h*40,0);_op.scale.setScalar(.7+h2*.9);_op.updateMatrix();pasto.setMatrixAt(n++,_op.matrix)}
 pasto.count=n;pasto.instanceMatrix.needsUpdate=true}
/* --- Mobiliario de la calle: faroles, cables, carros abandonados, barricadas y basura --- */
const faroles=[],carros=[],barriles=[],escombros=[],guacales=[],materas=[],pipetas=[];
for(const [n_calle,[a,q]] of MAPA.calles.entries()){if(a<24||PEATONALES.has(n_calle))continue;let lado=1,acum=60,nc=0;for(let i=1;i<q.length;i++){const [ax,ay]=q[i-1],[bx,by]=q[i],L=Math.hypot(bx-ax,by-ay),ux=(bx-ax)/L,uy=(by-ay)/L;
 while(acum<L){const d=(a/2+4)*lado,x=ax+ux*acum-uy*d,z=ay+uy*acum+ux*d;
  if(dentro(x,z)&&!tapaAcera(x,z)&&profundidadCauce(x,z)==0&&Math.hypot(x-CI[0],z-CI[1])>60&&!enFachada(x,z,14,6.5)){{const ob={x,z,radio:1};faroles.push({x,z,r:Math.atan2(ux*lado,uy*lado),ob});obstaculo(ob)}
   if(++nc%3==0&&faroles.length%2){const e=(a/2-6)*-lado,cx=ax+ux*(acum+18)-uy*e,cz=ay+uy*(acum+18)+ux*e,r=Math.atan2(ux,uy)+(nc%2?.25:-.12)+(nc%4==0?Math.PI:0);if(Math.hypot(cx-inicioFlota[0],cz-inicioFlota[1])>45&&!tapaAcera(cx,cz)&&!enFachada(cx,cz,24)&&profundidadCauce(cx,cz)==0){const ob={x:cx,z:cz,r,w:9.6,d:21};carros.push({x:cx,z:cz,r,c:carros.length,ob});obstaculo(ob)}}
   if(nc%4==1){const e=(a/2+9)*lado,bx_=x-uy*lado*3+ux*7,bz=z+ux*lado*3+uy*7;if(!tapaAcera(bx_,bz)&&!enFachada(bx_,bz)){const ob={x:bx_,z:bz,radio:2.2};barriles.push({x:bx_,z:bz,r:nc,ob});obstaculo(ob)}}
   /* guacales de panela, materas y pipetas de gas contra las fachadas */{const e=(a/2+8.5)*lado,l=[guacales,materas,pipetas,materas][nc%4],bx_=ax+ux*(acum-17)-uy*e,bz=ay+uy*(acum-17)+ux*e,ra=l===guacales?3.2:l===materas?1.9:1.6;if(dentro(bx_,bz)&&!enFachada(bx_,bz)&&!tapaAcera(bx_,bz)&&!choca(bx_+2,bz+2)&&profundidadCauce(bx_,bz)==0&&Math.hypot(bx_-inicioFlota[0],bz-inicioFlota[1])>14){const ob={x:bx_,z:bz,radio:ra};l.push({x:bx_,z:bz,r:Math.atan2(ux,uy)+nc%3*.2,ob});obstaculo(ob)}}
   if(nc%2){escombros.push({x:x+ux*11,z:z+uy*11,r:nc*1.7,s:.8+nc%3*.25})}}
  lado*=-1;acum+=74}acum-=L}}
const farolG=new Molde().torno('#2c3032',[[1.5,-3],[1.5,.6],[.8,1.4],[.55,3],[.42,26],[.3,33]],0,0,0,{s:10}).barra('#2c3032',.28,[0,32,0],[4,36,0]).barra('#2c3032',.28,[4,36,0],[9,36.4,0]).caja('#3a3f42',5.4,1.1,2.4,10.5,36.4,0).caja('#ffba66',4.2,.5,1.8,10.6,35.7,0,{luz:5,b:.1}).caja('#d8c23a',1.1,3,1.1,0,3.4,0,{b:.1}).geo();
const mjFarol=manojo(farolG,matUtil,faroles.map(q=>({x:q.x,z:q.z,r:q.r})));
faroles.forEach((q,i)=>{const a=q.r,f=q.luz={x:q.x+Math.cos(a)*10.5,y:0,z:q.z-Math.sin(a)*10.5,color:i%5==3?'#cfe0ff':'#ffa94e',f:1.5,r:112,noche:true,parpadeo:i%4==1};alActualizarTerreno(()=>f.y=alturaTerreno(q.x,q.z)+33);f.y=33;fuentes.push(f)});
/* Carros abandonados: los mismos modelos del juego, sucios y con las llantas en el piso */
const ABANDONADOS=[['logan','#7a3a30'],['taxi','#c9a83a'],['duster','#4a5a66'],['prado','#8c8a80']],geoAbandonado=(id,color)=>{const a=geoAuto(id,color),m=new Molde();m.pon(a.cuerpo,'#fff',{y:-.18,rz:.02});for(const e of a.q.ejes)for(const s of[-1,1])m.pon(a.rueda,'#fff',{x:s*a.q.via,y:a.q.r-.14,z:e,ry:e>0?.35:0});return m.geoCopia()};
ABANDONADOS.forEach(([id,c],i)=>{const l=carros.filter(q=>q.c%4==i),mj=manojo(geoAbandonado(id,c),matAbandonado,l);l.forEach((q,j)=>{q.mj=mj;q.j=j;q.id=id;q.color=c;q.ob.w=MODELOS_MOTO[id].w;q.ob.d=MODELOS_MOTO[id].l})});
/* Barricada con caneca encendida */
const canecaG=new Molde().torno('#6a3a24',[[2,0],[2.1,.3],[2,1.9],[2.15,2.1],[2,2.3],[2,4],[2.15,4.2],[2,4.4],[2,6.2],[1.7,6.2],[1.7,5]],0,0,0,{s:14}).cil('#ff7a22',1.6,1.6,.4,0,5.2,0,{luz:3.2}).geo(),mjCaneca=manojo(canecaG,matUtil,barriles);
const guacalG=(()=>{const m=new Molde();for(const [y,g,e] of[[0,0,1],[4.2,.25,.86]]){for(const s of[-1,1])for(let i=0;i<3;i++){m.caja(i%2?'#9a7040':'#86602f',5.4*e,1.05,.3,0,y+.7+i*1.35,s*2.6*e,{b:.06,ry:g}).caja(i%2?'#86602f':'#9a7040',.3,1.05,5.2*e,s*2.7*e,y+.7+i*1.35,0,{b:.06,ry:g})}m.caja('#7a5528',5.2*e,.3,5*e,0,y+.25,0,{b:.05,ry:g});for(let i=0;i<9;i++)m.caja(i%2?'#a8662a':'#b87634',1.4*e,.8,1.3*e,(i%3-1)*1.6*e,y+3.6,((i/3|0)-1)*1.55*e,{b:.2,ry:g})}return m.geo()})(),mjGuacal=manojo(guacalG,matUtil,guacales);
const mjMatera=manojo((()=>{const m=new Molde().torno('#a04e2e',[[1.1,0],[1.3,.2],[1.8,2.2],[1.75,2.6],[2.05,2.7],[2.05,3.2],[1.7,3.2],[1.6,2.7],[0,2.6]],0,0,0,{s:18});for(let i=0;i<9;i++){const a=i*2.4,d=.5+i%3*.55;m.pon(racimo(i%4),i%2?'#3f7030':'#548a3a',{x:Math.cos(a)*d,y:3.7+i%3*.6,z:Math.sin(a)*d,sx:.95,ry:a});m.esf(['#c2447a','#e0a030','#d8483a'][i%3],.32,.28,.32,Math.cos(a)*(d+.5),4.5+i%3*.55,Math.sin(a)*(d+.5),{s:7})}return m.geo()})(),matUtil,materas);
const pipetaG=new Molde().torno('#c8481e',[[1.25,0],[1.4,.2],[1.4,4.2],[1.1,5],[.5,5.3],[.45,5.7]],0,0,0,{s:18}).torno('#8d949a',[[.95,5],[1,5.1],[1,6.1],[.92,6.2],[.92,5.1]],0,0,0,{s:16}).cil('#b8a050',.22,.22,.7,0,5.9,0,{s:8}).torno('#e8e2d2',[[1.42,2],[1.42,2.9]],0,0,0,{s:18}).geo(),mjPipeta=manojo(pipetaG,matUtil,pipetas);
barriles.forEach(q=>{const f=q.luz={x:q.x,y:9,z:q.z,color:'#ff7a2a',f:1.5,r:72,parpadeo:true,noche:true,caneca:true};alActualizarTerreno(()=>f.y=alturaTerreno(q.x,q.z)+9);fuentes.push(f)});
manojo((()=>{const m=new Molde();for(let i=0;i<4;i++)m.pon(racimo(i),['#1a1c1e','#22262a','#2c3a30','#16181a'][i],{x:Math.cos(i*1.8)*2,y:1.1,z:Math.sin(i*1.8)*2,sx:1.7,sy:1.5,sz:1.6});m.caja('#a8865a',3.6,2.4,2.8,3.4,1.4,1.6,{ry:.5,b:.1}).caja('#b0905f',2.6,.2,2.6,4.8,2.9,1.2,{ry:.5,rz:.6,b:.05}).cil('#5a7a4a',.35,.35,1.5,-3.4,.7,2.2,{rx:1.5,s:7}).caja('#d8d2c2',2,.1,1.5,-2.4,.7,-3,{ry:.7,b:.02});return m.geo()})(),matUtil,escombros,{alcance:.8});
