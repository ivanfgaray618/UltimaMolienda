/* Bus intermunicipal de la Flota Águila: 12 metros, dos ejes, franjas amarilla y verde. Va por las calles y deja a la gente. */
const LARGO_BUS=58,ANCHO_BUS=12.4,ALTO_BUS=15.6;
function geoBus(){return geoCache('busFA',()=>{const m=new Molde(),L=LARGO_BUS,A=ANCHO_BUS;
 m.caja('#eef0ea',A,10.8,L,0,8.8,0,{b:1.3,m:.1,ru:.35}).caja('#e8b71c',A+.1,1.700,L-.8,0,5.500,0,{b:.3,ru:.35}).caja('#1f7a3c',A+.14,.8,L-.8,0,4.100,0,{b:.2,ru:.35}).caja('#24282b',A-.6,1.700,L-3,0,2.900,0,{b:.3});
 /* techo con aire acondicionado */m.caja('#f7f8f4',A-2.400,1.100,12,0,14.500,-6,{b:.5}).caja('#30363a',A-3.400,.5,10,0,15.100,-6,{b:.15}).caja('#f7f8f4',3,.7,4,0,14.400,14,{b:.3});
 /* ventanas */for(const s of[-1,1])for(let i=0;i<8;i++){if(s==-1&&i==0)continue;m.caja('#10181d',.2,3.900,5,s*(A/2+.02),10.300,L/2-9-i*6,{b:.06,m:.5,ru:.08})}
 m.caja('#0f171c',A-1.400,5.400,.3,0,10.200,L/2+.02,{b:.1,m:.5,ru:.06}).caja('#10181d',A-2.600,3.400,.3,0,10.800,-L/2-.02,{b:.1,m:.5,ru:.1});
 /* puerta delantera del lado del andén */m.caja('#152027',.24,8.600,4.200,-A/2-.03,7.200,L/2-6,{b:.06,m:.4,ru:.1}).caja('#c9ced2',.3,8.600,.2,-A/2-.08,7.200,L/2-6,{b:.03});
 for(const s of[-1,1]){m.caja('#fff4d0',2.400,1.200,.5,s*4.300,5.100,L/2+.05,{b:.25,luz:1.5}).caja('#ff9a1c',.9,.8,.4,s*5.700,5.100,L/2-.05,{b:.15,luz:.8}).caja('#d81e14',1,2.400,.4,s*5.400,6,-L/2-.03,{b:.12,luz:1.2}).barra('#1b1d1f',.16,[s*5.900,12.900,L/2-.6],[s*7.300,12.200,L/2+1.500]).caja('#1b1d1f',.5,2.200,1.200,s*7.400,10.900,L/2+1.600,{b:.2})}
 m.caja('#2b2f33',A-.2,1.900,1.200,0,2.900,L/2+.1,{b:.4}).caja('#2b2f33',A-.2,1.900,1.100,0,2.900,-L/2-.1,{b:.4}).caja('#f4d21a',3.400,1.100,.2,0,2.900,L/2+.75,{b:.05});
 return m.geo()})}
const geoRuedaBus=()=>geoCache('ruedaBus',()=>new Molde().cil('#17181a',2.500,2.500,1.700,0,0,0,{rz:Math.PI/2,s:26}).cil('#b9bec2',1.400,1.400,1.760,0,0,0,{rz:Math.PI/2,s:18}).cil('#6d7378',.5,.5,1.900,0,0,0,{rz:Math.PI/2,s:10}).geo());
function crearBus(){const g=new THREE.Group(),a=new THREE.Mesh(geoBus(),matVehiculo);a.castShadow=a.receiveShadow=true;g.add(a);g.ruedas=[];for(const [z_,d] of[[18.500,0],[-16,0]])for(const s of[-1,1]){const r=new THREE.Mesh(geoRuedaBus(),matVehiculo);r.castShadow=true;r.position.set(s*5,2.500,z_);g.add(r);g.ruedas.push(r)}
 for(const s of[-1,1])rotuloCanvas('FLOTA ÁGUILA',26,2.6,letraPlana('#eef0ea','#1b5e2f','italic bold'),g,s*(ANCHO_BUS/2+.09),7.35,-4,s*Math.PI/2);rotuloCanvas('VILLETA',7.4,1.3,letraPlana('#101418','#ffb52e'),g,0,13.55,LARGO_BUS/2+.12);S.add(g);return g}
/* Recorre una lista de puntos. s es lo andado. */
function largoRuta(l){let s=0;for(let i=1;i<l.length;i++)s+=Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]);return s}
function puntoRuta(l,s){for(let i=1;i<l.length;i++){const d=Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]);if(s<=d||i==l.length-1){const f=d?Math.min(1,s/d):0;return[l[i-1][0]+(l[i][0]-l[i-1][0])*f,l[i-1][1]+(l[i][1]-l[i-1][1])*f]}s-=d}return l[0]}
function ponerBus(b,s,v){const [x,y]=puntoRuta(b.l,s),A=puntoRuta(b.l,s+16),B=puntoRuta(b.l,Math.max(0,s-16)),r=Math.atan2(A[0]-B[0],A[1]-B[1]);b.r=b.r===undefined?r:lerpAng(b.r,r,.12);b.x=x;b.y=y;const fx=Math.sin(b.r),fz=Math.cos(b.r),h1=alturaTerreno(x+fx*18,y+fz*18),h2=alturaTerreno(x-fx*18,y-fz*18);b.alt=(h1+h2)/2+Math.abs(h1-h2)*.05+.3;b.g.position.set(x,b.alt,y);b.g.rotation.order='YXZ';b.g.rotation.set(-Math.atan2(h1-h2,36),b.r,Math.sin(t*.11)*.006*v);for(const q of b.g.ruedas)q.rotation.x+=v/2.5}
function humoBus(b){const fx=Math.sin(b.r),fz=Math.cos(b.r);humo(b.x-fx*30+fz*4,b.alt+2.5,b.y-fz*30-fx*4,{color:'#3a3834',tam:1.6,crece:.1,vida:46,alfa:.4})}
/* Punto de la puerta, sobre el andén */
const puertaBus=b=>{const fx=Math.sin(b.r),fz=Math.cos(b.r);return[b.x+fx*23-fz*10,b.y+fz*23+fx*10]};
