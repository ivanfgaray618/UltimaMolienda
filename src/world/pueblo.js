/* lugares de la historia */
const pm=(x,y)=>[(x+700)*5,(y+700)*5];
// Flota Águila, Calle 7, projected from the church anchor into map coordinates.
const lugares=[['Flota Águila',-78.2,-208.6],['Parque La Molienda',-35,-55],['Iglesia de San Miguel Arcángel',-13,-7],['Trapiche panelero',-420,330],['Compuerta del Río Dulce',327,172],['Camino al Salto de los Micos',-600,-480]].map(([n,x,y])=>[n,...pm(x,y)]);
/* El suelo se aplana bajo la plaza (con iglesia y alcaldía), la terminal y los sitios de la historia. */
explanadas.push([...mundoLocal(110,190),420,190],[lugares[0][1]+40,lugares[0][2]+10,125,90],[lugares[3][1]+50,lugares[3][2],110,80],[lugares[4][1],lugares[4][2],60,60],[lugares[5][1],lugares[5][2]-40,120,120]);
const inicioFlota=[lugares[0][1]-17,lugares[0][2]+92];
lugares[2][1]=CI[0]+31;lugares[2][2]=CI[1]+63;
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
function geoReal(q,n){const cx=q.reduce((a,b)=>a+b[0],0)/q.length,cz=q.reduce((a,b)=>a+b[1],0)/q.length,m=new Molde(),f=new THREE.Shape(q.map(([x,y])=>new THREE.Vector2(x-cx,-(y-cz))));
 const col=['#c9b48c','#b9826a','#a9b09a','#c2a05e'][n%4];m.pon(new THREE.ExtrudeGeometry(f,{depth:59,bevelEnabled:false}),col,{y:-14,rx:-Math.PI/2,w:1}).pon(new THREE.ShapeGeometry(f),'#6d665c',{y:45.2,rx:-Math.PI/2});
 q.forEach((a,i)=>{const b=q[(i+1)%q.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<4)return;const r=-Math.atan2(b[1]-a[1],b[0]-a[0]),mx=(a[0]+b[0])/2-cx,mz=(a[1]+b[1])/2-cz;
  m.caja('#8a7a66',l+2,3,2.4,mx,46,mz,{ry:r}).caja('#5c4a3e',l+.8,18,1.4,mx,-5,mz,{ry:r});
  for(let s=11;s<l-6;s+=17)for(const y of[14,32]){const x=a[0]+(b[0]-a[0])*s/l-cx,z=a[1]+(b[1]-a[1])*s/l-cz,luz=(s*7+y+n*5|0)%6==0;
   m.caja('#e6dcc6',9.4,11.4,1.2,x,y,z,{ry:r}).bloque(luz?'#ffb052':'#1f2c33',7.6,9.6,1.7,x,y,z,{ry:r,luz:luz?1.5:0,ru:.12}).bloque('#3a2a1e',.5,9.6,2,x,y,z,{ry:r}).bloque('#3a2a1e',7.6,.5,2,x,y,z,{ry:r}).caja('#a08c70',10.5,1,3,x,y-6,z,{ry:r})}});
 const r=m.geo();r.translate(cx,0,cz);return r}
reales.forEach((q,n)=>{const m=new THREE.Mesh(geoReal(q,n),matReal);m.castShadow=m.receiveShadow=true;S.add(m);
 const xs=q.map(a=>a[0]),ys=q.map(a=>a[1]);apoyarEnTerreno(m,xs.reduce((a,b)=>a+b,0)/xs.length,ys.reduce((a,b)=>a+b,0)/ys.length);for(let x=Math.min(...xs);x<Math.max(...xs);x+=15)for(let y=Math.min(...ys);y<Math.max(...ys);y+=15){
  let d=false;q.forEach((a,i)=>{const b=q[(i+q.length-1)%q.length];if((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])d=!d});if(d&&dentro(x,y))grid[idx(x,y)]=1}});
/* casas de relleno a lo largo de las calles */
const casas=[];
for(const [a,q] of MAPA.calles){if(a<20)continue;for(let i=1;i<q.length;i++){const [ax,ay]=q[i-1],[bx,by]=q[i],L=Math.hypot(bx-ax,by-ay),ux=(bx-ax)/L,uy=(by-ay)/L;
 for(let s=25;s<L;s+=50)for(const l of[-1,1]){const d=a/2+28,x=ax+ux*s-uy*d*l,y=ay+uy*s+ux*d*l;
  const pts=[];for(const u of[-20,0,20])for(const v of[-18,0,18])pts.push([x+ux*u-uy*v,y+uy*u+ux*v]);
  if(casas.length<3000&&pts.every(([px,py])=>dentro(px,py)&&!grid[idx(px,py)])){casas.push([x,y,Math.atan2(ux,uy),l]);const llave=(x/60|0)+','+(y/60|0);(cubetas[llave]=cubetas[llave]||[]).push([x,y,Math.atan2(ux,uy)]);pts.forEach(([px,py])=>grid[idx(px,py)]=1)}}}}
const techo=new THREE.ConeGeometry(.72,1,4);techo.rotateY(Math.PI/4);
/* --- Casas: tres tipologías del pueblo, modeladas pieza a pieza. +x es la fachada a la calle. --- */
const paredes=['#efe6d2','#d9a23f','#c4684c','#86ada2','#e4d9c4'],zocalosC=['#7a3b2a','#2f5d50','#5a3a22','#284a5e','#8a2f24'],puertasC=['#5a3418','#2c5a45','#6b2a1c','#23465c','#4a2c14'];
function ventana(m,x,y,z,w,h,luz,madera){m.caja(madera,1.6,h+2.4,w+2.4,x,y,z).bloque(luz?'#ffb35a':'#16232b',2,h,w,x+.1,y,z,{luz:luz?1.7:0,ru:.1}).bloque(madera,2.4,h,.5,x+.2,y,z).bloque(madera,2.4,.5,w,x+.2,y,z).caja('#cfc4ae',3,1,w+3.6,x+.6,y-h/2-1.5,z)}
function puerta(m,x,z,w,h,color){m.caja('#cfc4ae',1.8,h+1.6,w+2.6,x,h/2+.4,z).caja(color,2.4,h,w,x+.1,h/2,z,{b:.3});for(const s of[-1,1])for(const y of[.28,.7])m.caja(color,3,h*.32,w*.34,x+.1,h*y,z+s*w*.23,{b:.25});m.esf('#d8a840',.45,.45,.45,x+1.8,h*.48,z+w*.1,{s:6})}
function techoDosAguas(h,alto,vuelo){const m=new Molde(),w=18+vuelo,ang=Math.atan2(alto,w),l=Math.hypot(w,alto);
 for(const s of[-1,1]){m.caja('#a5472c',l,1.6,44+vuelo,s*w/2,h+alto/2,0,{rz:-s*ang,b:.3});for(let z=-20-vuelo/2;z<=20+vuelo/2;z+=2.7)m.cil('#8f3b24',.75,.75,l,s*w/2,h+alto/2+.95,z,{rz:Math.PI/2-s*ang,s:6})}
 return m.cil('#7c321f',1.5,1.5,45+vuelo,0,h+alto+.7,0,{rx:Math.PI/2,s:8}).geo()}
function hastial(m,h,alto,color){const f=new THREE.Shape([new THREE.Vector2(-18,0),new THREE.Vector2(18,0),new THREE.Vector2(0,alto)]);m.pon(new THREE.ExtrudeGeometry(f,{depth:40,bevelEnabled:false}),color,{y:h-.4,z:-20,w:1})}
function casaBaja(i,luz){const m=new Molde(),h=26,p_=paredes[i],z_=zocalosC[i],q=puertasC[i];m.caja(p_,36,h+14,40,0,h/2-7,0,{b:.4,w:1}).caja(z_,36.9,20,40.9,0,-3,0,{b:.3});hastial(m,h,11,p_);
 puerta(m,18,-1,8,16,q);for(const z of[-12.5,11.5]){ventana(m,18.1,14,z,7,9,luz&&z>0,q);for(let k_=-3;k_<=3;k_+=1.5)m.cil('#d9c08a',.22,.22,10,19.9,14,z+k_,{s:5});m.caja(q,2.4,.7,9,19.7,19.2,z).caja(q,2.4,.7,9,19.7,8.8,z)}
 for(const z of[-14,14])ventana(m,-18.1,14,z,6,8,0,q);m.caja('#b9b1a2',5,1.6,11,20,.3,-1).cil('#2a2623',.35,.35,3,20,21.5,-1,{rz:1.3,s:6}).torno('#2a2623',[[1.4,0],[.5,1.6],[0,1.8]],21.6,20.4,-1,{s:8}).esf('#ffc070',.75,.9,.75,21.6,20,-1,{s:8,luz:2.6});return m.geo()}
function casaAlta(i,luz){const m=new Molde(),h=44,p_=paredes[i],z_=zocalosC[i],q=puertasC[i];m.caja(p_,36,h+14,40,0,h/2-7,0,{b:.4,w:1}).caja(z_,36.9,18,40.9,0,-4,0,{b:.3}).caja('#cfc4ae',37.4,1.4,41.4,0,22,0,{b:.4});hastial(m,h,11,p_);
 puerta(m,18,-13,7,15,q);m.caja('#4a4d50',1.6,15.4,19,18,8,6.5);for(let y=1.4;y<15;y+=1.35)m.cil('#83888c',.6,.6,18,18.6,y,6.5,{rx:Math.PI/2,s:6});m.caja(z_,3,3,20,18.8,17.2,6.5);
 m.caja('#6b4a2c',9,1.4,36,22,23.4,0);for(let z=-17;z<=17;z+=2.4)m.cil(q,.38,.38,6.4,26,27.2,z,{s:6});m.caja(q,1.2,1,36,26,30.6,0);for(const z of[-17.4,17.4]){m.caja(q,9,1,1,22,30.6,z).cil(q,.8,.8,20,26,34,z,{s:8});for(let x=19;x<26;x+=2.4)m.cil(q,.38,.38,6.4,x,27.2,z,{s:6})}m.caja('#7c321f',10.5,1,38,22.6,44.4,0,{rz:-.18});
 for(const z of[-11,0,11])ventana(m,18.1,33,z,6,11,luz&&z<=0,q);for(const z of[-12,0,12]){ventana(m,-18.1,33,z,6,8,0,q);ventana(m,-18.1,13,z,6,8,0,q)}
 for(const [z,c]of[[-9,'#c2447a'],[3,'#d8a030'],[12,'#b23a2a']]){m.torno('#9a4a2c',[[.8,0],[1.5,1.8],[1.2,1.8]],24.6,24.2,z,{s:8});for(let k_=0;k_<5;k_++)m.esf(k_%2?c:'#3f6a30',.8,.7,.8,24.6+Math.cos(k_*1.3)*.8,26.6+k_%2*.5,z+Math.sin(k_*1.3)*.8,{s:6})}return m.geo()}
function casaObra(i,luz){const m=new Molde(),h=38,p_=paredes[i],q=puertasC[i];m.caja('#a85a3c',35,h+14,40,0,h/2-7,0,{b:.2}).caja(p_,1.4,h,40.4,17.6,h/2,0,{b:.2,w:1}).caja('#8d8880',38,2,42,0,h+.6,0,{b:.3}).caja('#8d8880',36.8,1.6,41,0,20,0,{b:.2});
 for(const x of[-15,15])for(const z of[-17.5,17.5]){m.caja('#9a948a',3.4,8,3.4,x,h+5,z,{b:.2});for(const a of[-.8,.8])for(const b of[-.8,.8])m.cil('#7a4a30',.16,.16,5,x+a,h+11,z+b,{s:4,rz:a*.1})}
 m.torno('#1d3f66',[[4.6,0],[5,.8],[5,4],[4.7,4.4],[5,4.8],[5,8.6],[3.8,10],[1.6,10.4],[1.6,11.2],[0,11.2]],-6,h+1.6,5,{s:16});for(let z=-13;z<=13;z+=6.5)m.caja('#a85a3c',1.6,4.6,5.4,17.4,h+3.6,z,{b:.2});
 m.barra('#444',.14,[13,h+8,-15],[13,h+8,15],{s:4});[['#c94f3d',-9],['#e8e2d2',-3],['#3f6fa8',4],['#d8b23c',10]].forEach(([c,z])=>m.caja(c,.3,5,4.2,13,h+5.6,z,{b:.1}));
 puerta(m,18.3,-12,8,15,q);ventana(m,18.3,11,6,12,9,luz,'#44484a');for(const z of[-10,8])ventana(m,18.3,29,z,10,8,luz&&z<0,'#44484a');for(const z of[-10,8])ventana(m,-17.6,28,z,7,7,0,'#44484a');return m.geo()}
/* Casa destruida: muros partidos a distinta altura, vigas caídas, escombros y hollín sobre los vanos */
function casaRuina(i){const m=new Molde(),p_=mezclar(paredes[i],'#5c5148',.35),h0=[[22,30,34,26,12,8],[8,14,28,36,30,20],[30,26,10,6,16,24]][i%3];
 const lado=(n,poner)=>{for(let j=0;j<6;j++){const h=h0[(j+n*2)%6]+((j*5+n*3+i)%4)*1.6;poner((j+.5)/6-.5,h,j)}};
 for(const s of[-1,1])lado(s+1,(f,h,j)=>{const z=f*40,hueco=j==1||j==4;m.caja('#96543a',2.6,hueco?Math.min(h,9)+6:h+6,6.8,s*16.8,hueco?Math.min(h,9)/2-3:h/2-3,z,{b:.25}).caja(p_,.7,(hueco?Math.min(h,8):h*.86)+4,6.7,s*18.2,(hueco?Math.min(h,8):h*.86)/2-2,z,{b:.2,w:1});if(hueco&&h>20)m.caja('#96543a',2.6,h-19,6.8,s*16.8,19+(h-19)/2,z,{b:.25}).caja('#1c1714',.8,6,5,s*18.4,20,z,{b:.3})});
 for(const s of[-1,1])lado(s+4,(f,h)=>m.caja('#96543a',6.1,h+6,2.6,f*36,h/2-3,s*18.6,{b:.25}).caja(p_,6,h*.8+4,.7,f*36,h*.4-2,s*20,{b:.2,w:1}));
 for(let k_=0;k_<7;k_++)m.barra('#1d1613',.75,[-15+k_*4.6,2,(k_*37%30)-15],[-9+(k_*53%22),14+k_*5%13,(k_*71%34)-17],{s:6});for(let k_=0;k_<26;k_++){const a=k_*2.4,r=3+Math.sqrt(k_/26)*20;m.pon(racimo(k_%4),['#7a4a36','#8a8378','#5c5046','#a8583c'][k_%4],{x:Math.cos(a)*r,y:.4+(k_%3)*.5,z:Math.sin(a)*r,sx:1.4+k_%4*.8,sy:.9+k_%3*.5,sz:1.4+k_%5*.5,ry:a})}
 m.caja('#6b2f22',13,1.2,16,5,6,-6,{rx:.5,rz:.35,b:.2}).caja('#241c18',34,.6,36,0,.6,0,{b:.1});return m.geo()}
/* Ni el parque ni su marco se tocan: la destrucción empieza una cuadra más allá y se hace más densa hacia afuera. */
const esRuina=(x,z,i)=>{const [a,b]=local(x,z),d=Math.hypot(a-140,b-240);return a>-110&&a<390&&b>-60&&b<500&&d<330?false:(i*37%100)<(d<520?26:d<1200?19:12)};
const tiposCasa=[casaBaja,casaAlta,casaObra],grupoCasa={},ruinas=[];
casas.forEach((q_,i)=>{const [x,z,r,l]=q_,v=i*7%3;if(q_.ruina=esRuina(x,z,i)&&Math.hypot(x-inicioFlota[0],z-inicioFlota[1])>150){(ruinas[i%5]=ruinas[i%5]||[]).push({x,z,r:r+(l<0?Math.PI:0),i});return}const k_=v+','+i%5;(grupoCasa[k_]=grupoCasa[k_]||[]).push({x,z,r:r+(l<0?Math.PI:0)})});
ruinas.forEach((l,i)=>manojo(casaRuina(i),matCasa,l));
for(const k_ in grupoCasa){const [v,i]=k_.split(',').map(Number);manojo(tiposCasa[v](i,i!=1&&i!=3),matCasa,grupoCasa[k_])}
[techoDosAguas(26,11,4),techoDosAguas(44,11,4)].forEach((g,v)=>manojo(g,matTeja,casas.map(([x,z,r,,],i)=>({x,z,r,i,ru:casas[i].ruina})).filter(q=>!q.ru&&q.i*7%3==v)));
/* --- Vegetación --- */
let semilla=1551;const azar=()=>(semilla=semilla*16807%2147483647)/2147483647;
function sembrar(n,margen,poner){let i=0;for(let k_=0;k_<n*5&&i<n;k_++){const x=azar()*W,y=azar()*W;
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
const arbolesL=[[],[],[]];sembrar(2600,18,(x,y,i)=>{const v=i%7<3?0:i%7<6?1:2;arbolesL[v].push({x,z:y,r:azar()*6.3,s:.8+azar()*.5});const llave=(x/60|0)+','+(y/60|0);(troncos[llave]=troncos[llave]||[]).push([x,y])});
[ceiba,mango,palma].forEach((g,i)=>manojoArbol(g,arbolesL[i]));
const arbusto=[(()=>{const m=new Molde();for(let i=0;i<5;i++)m.barra('#5a4a34',.16,[0,0,0],[Math.cos(i*1.3)*2.4,3.4,Math.sin(i*1.3)*2.4],{s:4});for(let i=0;i<7;i++)m.esf(i%2?'#d0486a':'#e0a83a',.4,.4,.4,Math.cos(i*2.2)*3.2,4.2+i%3*.6,Math.sin(i*2.2)*3.2,{s:5});return m.geo()})(),new Follaje(11).copa(0,2.9,0,4,2.8,4,20,4.6,['#6f9f44','#82b04c','#5a8a3a'],1).geo()],platano=(()=>{const m=new Molde().cil('#7d8a4a',.7,1.1,9,0,4.5,0,{s:7});for(let i=0;i<7;i++){const a=i*.9;for(let j=0;j<4;j++)m.caja(i%2?'#5f9a3c':'#4e8432',3.2,.25,3.1-j*.5,Math.cos(a)*(1.4+j*2.7),9.5+Math.sin(j*.9)*3-j*.5,Math.sin(a)*(1.4+j*2.7),{ry:-a,rz:.7-j*.45,b:.1})}return m.geo()})();
const matasL=[[],[]];sembrar(4200,8,(x,y,i)=>matasL[i%3==0?1:0].push({x,z:y,r:azar()*6.3,s:.65+azar()*.7}));
manojoArbol(arbusto,matasL[0],{alcance:.85});manojo(platano,matHoja,matasL[1],{alcance:.85});
/* Pasto denso solo alrededor del jugador: cada celda decide siempre lo mismo a partir de su posición. */
const N_PASTO=5200,geoPasto=(()=>{const m=new Molde();for(let i=0;i<6;i++){const a=i*1.05,d=.5+i%3*.5;m.pon(geoCache('brizna',()=>new THREE.ConeGeometry(.34,1,3,1,true).translate(0,.5,0)),i%2?'#6f8f3e':'#57782f',{x:Math.cos(a)*d,z:Math.sin(a)*d,rx:Math.sin(a)*.35,rz:-Math.cos(a)*.35,sy:2+i%3*.8,sx:1})}return m.geo()})();
const pasto=new THREE.InstancedMesh(geoPasto,matHoja,N_PASTO);pasto.frustumCulled=false;pasto.receiveShadow=true;pasto.count=0;S.add(pasto);
const _op=new THREE.Object3D();
function sembrarPasto(cx,cz,R_){let n=0;const L=8.5;for(let i=Math.floor((cx-R_)/L);i<=(cx+R_)/L&&n<N_PASTO;i++)for(let j=Math.floor((cz-R_)/L);j<=(cz+R_)/L&&n<N_PASTO;j++){
  let h=Math.sin(i*127.1+j*311.7)*43758.5453;h-=Math.floor(h);if(h>.62*nivelPasto)continue;const h2=h*97%1,x=(i+h2)*L,z=(j+h*31%1)*L;if(Math.hypot(x-cx,z-cz)>R_||!dentro(x,z)||grid[idx(x,z)]||profundidadCauce(x,z)>1)continue;
  _op.position.set(x,alturaTerreno(x,z)-.35,z);_op.rotation.set(0,h*40,0);_op.scale.setScalar(.7+h2*.9);_op.updateMatrix();pasto.setMatrixAt(n++,_op.matrix)}
 pasto.count=n;pasto.instanceMatrix.needsUpdate=true}
/* --- Mobiliario de la calle: faroles, cables, carros abandonados, barricadas y basura --- */
const faroles=[],carros=[],barriles=[],escombros=[],guacales=[],materas=[],pipetas=[];
for(const [n_calle,[a,q]] of MAPA.calles.entries()){if(a<24||PEATONALES.has(n_calle))continue;let lado=1,acum=60,nc=0;for(let i=1;i<q.length;i++){const [ax,ay]=q[i-1],[bx,by]=q[i],L=Math.hypot(bx-ax,by-ay),ux=(bx-ax)/L,uy=(by-ay)/L;
 while(acum<L){const d=(a/2+4)*lado,x=ax+ux*acum-uy*d,z=ay+uy*acum+ux*d;
  if(dentro(x,z)&&!choca(x,z)&&profundidadCauce(x,z)==0&&Math.hypot(x-CI[0],z-CI[1])>60){{const ob={x,z,radio:1};faroles.push({x,z,r:Math.atan2(ux*lado,uy*lado),ob});obstaculo(ob)}
   if(++nc%3==0&&faroles.length%2){const e=(a/2-6)*-lado,cx=ax+ux*(acum+18)-uy*e,cz=ay+uy*(acum+18)+ux*e,r=Math.atan2(ux,uy)+(nc%2?.25:-.12)+(nc%4==0?Math.PI:0);if(Math.hypot(cx-inicioFlota[0],cz-inicioFlota[1])>45&&!choca(cx,cz)&&profundidadCauce(cx,cz)==0){const ob={x:cx,z:cz,r,w:9.6,d:21};carros.push({x:cx,z:cz,r,c:carros.length,ob});obstaculo(ob)}}
   if(nc%4==1){const e=(a/2+9)*lado,bx_=x-uy*lado*3+ux*7,bz=z+ux*lado*3+uy*7;if(!choca(bx_,bz)){const ob={x:bx_,z:bz,radio:2.2};barriles.push({x:bx_,z:bz,r:nc,ob});obstaculo(ob)}}
   /* guacales de panela, materas y pipetas de gas contra las fachadas */{const e=(a/2+8.5)*lado,l=[guacales,materas,pipetas,materas][nc%4],bx_=ax+ux*(acum-17)-uy*e,bz=ay+uy*(acum-17)+ux*e,ra=l===guacales?3.2:l===materas?1.9:1.6;if(dentro(bx_,bz)&&!choca(bx_,bz)&&!choca(bx_+2,bz+2)&&profundidadCauce(bx_,bz)==0&&Math.hypot(bx_-inicioFlota[0],bz-inicioFlota[1])>14){const ob={x:bx_,z:bz,radio:ra};l.push({x:bx_,z:bz,r:Math.atan2(ux,uy)+nc%3*.2,ob});obstaculo(ob)}}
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
