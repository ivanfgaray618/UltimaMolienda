/* Interiores: cada edificación del pueblo tiene al menos una sala a la que se entra caminando, sin pantalla de carga.
   Un "local" es esa sala con sus muros, puertas y muebles. Marco propio: x a lo ancho de la fachada y +z hacia la calle; la fachada está en z=0.
   mapaL dice en una sola lectura en qué local cae un punto, así que choca() y pisoEn() cuestan lo mismo con una casa que con tres mil. */
const locales=[null],mapaL=new Uint16Array(LVX*LVZ);
const enLocal=(L,x,z)=>{const a=x-L.x,b=z-L.z;return[a*L.c-b*L.s,a*L.s+b*L.c]},deLocal=(L,u,v)=>[L.x+u*L.c+v*L.s,L.z-u*L.s+v*L.c];
/* {x,z,r (mundo), w,d, techo, alto, piso, base:[x,z] donde se mide el terreno, muros:[[x,z,w,d]], muebles:[[x,z,w,d,alto?]], puertas:[{x,z,w,h,c}], tipo} */
function nuevoLocal(o){const L={techo:18,alto:26,piso:.9,muros:[],muebles:[],puertas:[],tipo:'vivienda',c:Math.cos(o.r),s:Math.sin(o.r),y:0,...o};L.base=L.base||[L.x+L.s*2,L.z+L.c*2];L.id=locales.push(L)-1;
 const [cx,cz]=deLocal(L,0,-L.d/2),R_=Math.hypot(L.w,L.d)/2;for(let i=Math.max(0,(cx-R_-MX0)/2.5|0);i<=(cx+R_-MX0)/2.5&&i<LVX;i++)for(let j=Math.max(0,(cz-R_-MZ0)/2.5|0);j<=(cz+R_-MZ0)/2.5&&j<LVZ;j++){const [u,v]=enLocal(L,MX0+i*2.5+1.25,MZ0+j*2.5+1.25);if(Math.abs(u)<L.w/2&&v<0&&v>-L.d)mapaL[j*LVX+i]=L.id}
 ponerNivel(L);return L}
const ponerNivel=L=>{L.y=(L.nivel?nivelPlaza():alturaTerreno(...L.base))+L.piso};
alActualizarTerreno(()=>{for(let i=1;i<locales.length;i++)ponerNivel(locales[i])});
function localEn(x,z){return dentro(x,z)?locales[mapaL[celdaV(x,z)]]:null}
/* true o false si el punto está dentro del local; undefined si la celda lo toca pero el punto queda fuera */
function chocaLocal(L,x,z,salta){const [u,v]=enLocal(L,x,z);if(Math.abs(u)>L.w/2||v>0||v<-L.d)return undefined;for(const m of L.muros)if(Math.abs(u-m[0])<m[2]/2&&Math.abs(v-m[1])<m[3]/2)return true;for(const m of L.muebles)if((!salta||m[4])&&Math.abs(u-m[0])<m[2]/2&&Math.abs(v-m[1])<m[3]/2)return true;return false}
/* Muro de x0 a x1 en z con huecos [[centro,ancho]]: devuelve los pedazos macizos */
function pedazos(x0,x1,z,g,huecos){const r=[];let x=x0;for(const [c_,w] of[...huecos].sort((a,b)=>a[0]-b[0])){if(c_-w/2-x>.2)r.push([(x+c_-w/2)/2,z,c_-w/2-x,g]);x=c_+w/2}if(x1-x>.2)r.push([(x+x1)/2,z,x1-x,g]);return r}
/* Para entrar o salir hay que pasar por la puerta: hacia dónde caminar si uno está adentro y el otro afuera. null si van directo. */
function porPuerta(x,z,X,Z){const a=localEn(x,z),b=localEn(X,Z);if(a===b)return null;const L=a||b;if(!L||!L.puertas.length)return null;const [u,v]=enLocal(L,x,z);let q=L.puertas[0],d=1e9;for(const o of L.puertas){const e=Math.abs(o.x-u)+Math.abs(o.z-v);if(e<d){d=e;q=o}}
 const enfila=Math.abs(u-q.x)<2.4;return a?deLocal(L,q.x,enfila||v>q.z?8:q.z-6):deLocal(L,q.x,enfila&&v<14||v<0?q.z-7:8)}
/* Cáscara de una edificación con la sala excavada en el primer piso. m: molde de muros; la cara exterior va en z=zf. sala:[x0,x1,fondo] */
function cascara(m,L,{col,x0=-L.w/2,x1=L.w/2,h=L.alto,zf=0,D=L.d,sala=[x0+1.6,x1-1.6,-L.d+1.6],techo=L.techo,huecos=[],dentro='#d8cfbc',suelo='#8a6f58',cielo='#cfc6b4',hondo=16,g=1.6,m2=m,op={w:.4},ancho2}){const [a,b,f]=sala,cx=(x0+x1)/2,W_=x1-x0,A=L.piso,zi=zf-g,cz=(zi+f)/2;
 m.caja(col,W_,hondo+A-.5,D,cx,-(hondo-A+.5)/2,zf-D/2,{b:.05,...op});if(h>techo+.5)m.caja(col,ancho2||W_,h-techo,D,cx,techo+(h-techo)/2,zf-D/2,{b:.25,...op});
 const bl=(x,z,w,d)=>{if(w>.05&&d>.05){m.bloque(col,w,techo+1,d,x,(techo+1)/2,z,op);L.muros.push([x,z,w,d])}};
 bl((x0+a)/2,zf-D/2,a-x0,D);bl((b+x1)/2,zf-D/2,x1-b,D);bl((a+b)/2,(f+zf-D)/2,b-a,f-zf+D);
 for(const [x,z,w,d] of pedazos(a,b,zf-g/2,g,huecos.map(q=>[q[0],q[1]])))bl(x,z,w,d);for(const [x,w,y] of huecos)if(y<techo)m.bloque(col,w,techo-y+A,g,x,(techo+y+A)/2,zf-g/2,op);
 /* forro, piso y cielo raso */m2.bloque(suelo,b-a,.5,zi-f+g,(a+b)/2,A-.25,cz+g/2).bloque(cielo,b-a,.4,zi-f,(a+b)/2,techo-.2,cz).bloque(dentro,.2,techo-A,zi-f,a+.1,(techo+A)/2,cz).bloque(dentro,.2,techo-A,zi-f,b-.1,(techo+A)/2,cz).bloque(dentro,b-a,techo-A,.2,(a+b)/2,(techo+A)/2,f+.1);
 for(const [x,z,w] of pedazos(a,b,zi,.2,huecos.map(q=>[q[0],q[1]])))m2.bloque(dentro,w,techo-A,.2,x,(techo+A)/2,z-.05);for(const [x,w,y] of huecos)if(y<techo)m2.bloque(dentro,w,techo-y,.2,x,(techo+y+A)/2,zi-.05);
 const z_=oscurecer(dentro,.62);m2.bloque(z_,.3,1.4,zi-f,a+.2,A+.7,cz).bloque(z_,.3,1.4,zi-f,b-.2,A+.7,cz).bloque(z_,b-a,1.4,.3,(a+b)/2,A+.7,f+.2);
 L.sala=[a,b,f,zi];return m}
/* ---- Muebles ---- Cada uno recibe la sala y devuelve las cajas que estorban. */
const PALETA_M=['#c8322c','#e8b83a','#3a78b4','#5a9a4a','#e8e2d2','#d86a2a','#7a3a8a','#2a8a8a'];
/* Recorre la sala desde la puerta con el ancho del jugador. Devuelve la parte alcanzable y el punto más al fondo. */
function recorrerSala(L,r=RADIO_JUGADOR+.3){const [a,b,f,z0]=L.sala,P=1.5,ok=(x,z)=>x>a+r&&x<b-r&&z>f+r&&z<=z0+2&&!L.muros.concat(L.muebles).some(m=>Math.abs(x-m[0])<m[2]/2+r&&Math.abs(z-m[1])<m[3]/2+r),q=L.puertas[0],v=new Map(),l=[];let tot=0;const K=(i,j)=>i*4096+j,I=x=>Math.round((x-a)/P),J=z=>Math.round((z-f)/P);
 for(let z=z0-1;z>z0-6&&!l.length;z-=P)for(const d of[0,-1.5,1.5]){const i=I(q.x+d),j=J(z);if(ok(a+i*P,f+j*P)){l.push([i,j]);v.set(K(i,j),1);break}}
 for(let h=0;h<l.length;h++){const [i,j]=l[h];for(const [e,o] of[[1,0],[-1,0],[0,1],[0,-1]]){const k=K(i+e,j+o);if(i+e<0||j+o<0||v.has(k)||!ok(a+(i+e)*P,f+(j+o)*P))continue;v.set(k,1);l.push([i+e,j+o])}}
 for(let x=a;x<b;x+=P)for(let z=f;z<z0;z+=P)if(ok(x,z))tot++;return{pts:l.map(([i,j])=>[a+i*P,f+j*P]),tot,area:l.length*P*P,total:(b-a)*(z0-f)}}
const puntoRegistro=L=>{let m=null,e=1e9;for(const [x,z] of recorrerSala(L).pts){const d=(z-L.sala[2])+Math.abs(x-(L.sala[0]+L.sala[1])/2)*.15;if(d<e){e=d;m=[x,z]}}return m};
function amoblar(m,L,tipo,n=0){const [a,b,f,z0]=L.sala,A=L.piso,W_=b-a,H=z0-f,cx=(a+b)/2,B=L.muebles,q_=L.puertas[0]||{x:cx},T=L.techo;
 const pz=(x,z,ry=0)=>{const c=Math.cos(ry),s=Math.sin(ry);return(col,w,h,d,u,y,v,o={})=>m.caja(col,w,h,d,x+u*c+v*s,A+y,z-u*s+v*c,{ry,b:.12,...o})},tapa=(x,z,w,d,ry,alto)=>{const g=Math.abs(Math.sin(ry))>.7;B.push([x,z,g?d:w,g?w:d,alto])};
 const lampara=(x,z,y=T-4)=>{m.barra('#2a2623',.1,[x,T,z],[x,y+1,z],{s:4}).torno('#3a4a44',[[1.7,0],[.6,1.3],[0,1.5]],x,y-.4,z,{s:10}).esf('#ffd9a0',.6,.6,.6,x,y-.3,z,{s:7,luz:2.2})},tubo=(x,z)=>m.caja('#e8eef0',7,.35,.8,x,T-.7,z,{luz:1.7,b:.08});
 const cama=(x,z,ry,c)=>{const o=pz(x,z,ry);o('#5a3820',6.4,1.4,11,0,1,0);o('#e8e2d2',6,1.1,10.4,0,2.2,0,{b:.4});o(c,6.2,.6,6.8,0,2.8,1.8,{b:.25});o('#f4f0e6',4.4,.8,2.2,0,3,-3.9,{b:.35});o('#5a3820',6.6,5,.5,0,2.5,-5.5);tapa(x,z,6.6,11,ry)},
 sofa=(x,z,ry,c)=>{const o=pz(x,z,ry);o(c,10,1.8,4.4,0,1.5,0,{b:.4});o(c,10,3.2,1.2,0,3.4,-1.8,{b:.5});for(const s of[-1,1]){o(c,1.2,2.6,4.4,s*4.8,2,0,{b:.4});o(oscurecer(c,1.15),4,.8,3.4,s*2.1,2.7,.3,{b:.35})}tapa(x,z,10.6,4.6,ry)},
 armario=(x,z,ry,c='#6b4426')=>{const o=pz(x,z,ry);o(c,7,11,3.2,0,5.5,0);for(const s of[-1,1]){o(oscurecer(c,.8),3,9.6,.3,s*1.65,5.6,1.6);o('#c9a24a',.25,1.2,.3,s*.35,5.6,1.8)}tapa(x,z,7,3.4,ry,1)},
 mesa=(x,z,w,d,c,sil='#5a3a22')=>{m.caja(c,w,.5,d,x,A+3.9,z,{b:.12});for(const s of[-1,1])for(const e of[-1,1])m.caja(oscurecer(c,.8),.5,3.8,.5,x+s*(w/2-.5),A+1.9,z+e*(d/2-.5),{b:.08});if(sil)for(const e of[-1,1]){const o=pz(x,z+e*(d/2+1.7),e>0?Math.PI:0);o(sil,2.5,.35,2.5,0,2.5,0);o(sil,2.5,3,.35,0,4.2,-1.2);for(const s of[-1,1])o(sil,.3,2.4,.3,s*1,1.2,1);for(const s of[-1,1])o(sil,.3,2.4,.3,s*1,1.2,-1)}B.push([x,z,w,d])},
 estante=(x,z,w,ry,pal,k=4)=>{const o=pz(x,z,ry);o('#8a8f92',w,.3,2.6,0,.3,0);o('#9aa0a3',w,10,.25,0,5,-1.2);for(let j=0;j<k;j++){const y=.5+j*10/k;o('#c9ced2',w,.25,2.6,0,y,0);for(let i=0;i*1.5<w-1.4;i++)if((i*7+j*5+n)%6)o(pal[(i*3+j*2)%pal.length],1.15,1+(i*5+j)%3*.35,1.5,-w/2+.9+i*1.5,y+.75,.1,{b:.1})}tapa(x,z,w,2.8,ry,1)},
 nevera=(x,z,ry,c='#e8ecee')=>{const o=pz(x,z,ry);o(c,3.6,9,3.4,0,4.5,0,{b:.3});o('#8a9094',.25,2.6,.3,1.3,6,1.8);o('#9aa0a4',3.6,.15,3.5,0,5.6,0);tapa(x,z,3.6,3.6,ry,1)},
 cocina=(x,z,ry,w)=>{const o=pz(x,z,ry);o('#d8d2c4',w,3.8,3.2,0,1.9,0);o('#4a4a4c',w+.2,.4,3.4,0,4,0);for(let i=0;i<4;i++)o('#1a1a1c',.9,.15,.9,-w/2+1.4+i%2*1.4,4.3,-.7+(i>>1)*1.4);o('#b4babf',2.4,.2,1.8,w/2-2.2,4.3,0);o('#b4babf',.2,1.4,.2,w/2-2.2,5,-1.1);o('#8a4a2a',w,3,1.6,0,9.4,-.8);m.torno('#9aa0a4',[[.9,0],[1,.2],[1,1.3],[.9,1.3],[.8,.3],[0,.3]],x-w/2+1.6,A+4.3,z,{s:10});tapa(x,z,w,3.4,ry)},
 mostrador=(x,z,w,ry,c,vit)=>{const o=pz(x,z,ry);o(c,w,4,2.6,0,2,0);o(oscurecer(c,.6),w+.4,.4,3,0,4.2,0);if(vit){o('#bcd0d6',w*.6,1.8,2,-w*.15,5.2,0,{b:.1});for(let i=0;i<w*.6/1.4-1;i++)o(PALETA_M[(i+n)%8],.9,.7,1,-w*.15-w*.3+1.1+i*1.4,4.9,.7,{b:.2})}o('#2a2c30',1.8,1.4,1.6,w*.32,5,0,{b:.15});o('#7fd0a0',1.2,.6,.1,w*.32,5.4,-.9,{luz:.6});tapa(x,z,w,3,ry)},
 tv=(x,z,ry)=>{const o=pz(x,z,ry);o('#4a3020',7,2.6,2.4,0,1.3,0);o('#141416',5.4,3.4,.4,0,4.5,0);o(n%2?'#5a90b8':'#1a2028',4.9,2.9,.1,0,4.5,.25,{luz:n%2?.8:0});tapa(x,z,7,2.6,ry)},
 cuadro=(x,y,z,ry,c)=>pz(x,z,ry)(c,3.6,2.8,.2,0,y,.2,{b:.05})&&pz(x,z,ry)('#5a3a1e',4.1,3.3,.15,0,y,.1,{b:.05}),
 cajas=(x,z,k)=>{for(let i=0;i<k;i++)m.caja(['#a8865a','#b8956a','#97784e'][i%3],2.8,2.4,2.6,x+(i%2)*3,A+1.2+(i>>1)*2.4,z+(i%3)*.4,{ry:i*.3,b:.08});B.push([x+1.4,z,6,3.4,k>4])},
 mata=(x,z)=>{m.torno('#a04e2e',[[.8,0],[1.2,2],[1.35,2.2],[0,2]],x,A,z,{s:12});for(let i=0;i<7;i++){const g=i*2.4;m.barra('#4f8038',.22,[x,A+2,z],[x+Math.cos(g)*1.7,A+4.6+i%3,z+Math.sin(g)*1.7],{s:4})}B.push([x,z,2.2,2.2])},
 rev=()=>{/* señales de que alguien salió corriendo */for(let i=0;i<5;i++)m.caja(['#e8e2d2','#c8b890','#8a8378'][i%3],1.4,.08,1,a+4+(i*37+n*11)%Math.max(4,W_-8),A+.08,f+6+(i*23+n*7)%Math.max(4,H-12),{ry:i*1.3,b:.02});if(n%3==0)m.caja('#5a0f0c',5,.04,3.4,cx+(n%5-2)*2,A+.04,f+H*.5,{ry:n,b:.01})};
 const lejosP=q_.x<cx?1:-1/* lado libre de la puerta */,c0=PALETA_M[n%8],c1=PALETA_M[(n+3)%8];
 /* --- Distribución --- Todo se recuesta contra un muro y el centro queda libre. Tres muros (fondo, izquierda y derecha) con un cursor
    cada uno; muro() entrega el siguiente puesto o null si ya no cabe. Lo que va suelto en el centro pasa por centro(), que exige un paso
    de 8 unidades (1,6 m) por todos lados y deja libre la entrada. */
 const PASO=8,cur={fondo:a+1,izq:f+1,der:f+1},tope_={fondo:b-1,izq:z0-3,der:z0-3};let zF=f;
 if(q_.x-a<14)tope_.izq=z0-15;if(b-q_.x<14)tope_.der=z0-15;
 const muro=(l,w,d,aire=.8)=>{const c=cur[l];if(c+w>tope_[l])return null;cur[l]=c+w+aire;const t_=c+w/2,g=d/2+.35;if(l=='fondo')return[t_,zF+g,0];return l=='izq'?[a+g,t_,Math.PI/2]:[b-g,t_,-Math.PI/2]},
 hueco=(l,k)=>cur[l]+=k,en=(l,w,d,fn,aire)=>{const q=muro(l,w,d,aire);if(q)fn(...q);return!!q},
 centro=(x,z,w,d,fn)=>{if(x-w/2<a+3||x+w/2>b-3||z-d/2<f+3||z+d/2>z0-PASO||Math.abs(x-q_.x)<w/2+q_.w/2+1&&z+d/2>z0-13)return false;for(const m_ of B)if(Math.abs(x-m_[0])<(w+m_[2])/2+PASO&&Math.abs(z-m_[1])<(d+m_[3])/2+PASO)return false;fn(x,z);return true},
 lados=lejosP>0?['der','izq']:['izq','der'],[LJ,LC]=lados,escritorio=(x,z,ry)=>{const o=pz(x,z,ry);o('#8a6a48',7,.4,3.4,0,3.8,0);for(const s of[-1,1])o('#5a6064',.4,3.6,3.2,s*3.1,1.9,0);o('#1a1c20',2.4,1.7,.3,-.6,5,-.6);o('#2a2c30',.4,.8,.4,-.6,4.2,-.6);o('#d8d2c2',1.5,.08,1.1,2,4.05,.5);o('#2a2c30',2.2,.4,2.2,0,2.4,3);o('#2a2c30',2.2,2.6,.35,0,4,4.1);tapa(x,z,7,3.6,ry)},
 sillas=(x,z,ry,k)=>{for(let i=0;i<k;i++){const o=pz(x,z,ry),u=(i-(k-1)/2)*2.9;o('#3a4a5a',2.5,.35,2.2,u,2.4,0);o('#3a4a5a',2.5,2.6,.35,u,4,-1);o('#23282c',2.3,.25,.3,u,1.2,0)}tapa(x,z,k*2.9,2.6,ry)},
 banda=(x,z,ry,c)=>{const o=pz(x,z,ry);o('#4a2c18',7,.35,2.4,0,2.3,0);o(c,7,2.6,.4,0,3.9,-1.1);tapa(x,z,7,2.6,ry)};
 if(tipo=='vivienda'){
  if(W_>=38&&H>=36){/* alcoba y estudio al fondo, sala, comedor y cocina adelante; las dos puertas de adentro miden 2 m */
   const zt=f+Math.max(17,H*.4),xm=cx+lejosP*W_*.06,v1=xm+(b-xm)*.5,v2=xm-(xm-a)*.5,mt=(x,z,w,d,y0=A)=>m.bloque('#cfc4ae',w,T-y0,d,x,(T+y0)/2,z);
   for(const [x,z,w,d] of pedazos(a,b,zt,.9,[[v1,10],[v2,10]])){mt(x,z,w,d);L.muros.push([x,z,w,d])}for(const x of[v1,v2]){mt(x,zt,10,.9,A+14);for(const s of[-1,1])m.caja('#6b4426',.7,14,1.3,x+s*4.8,A+7,zt,{b:.1})}
   mt(xm,(f+zt)/2,.9,zt-f);L.muros.push([xm,(f+zt)/2,.9,zt-f]);
   const [aA,aB,eA,eB]=lejosP>0?[xm,b,a,xm]:[a,xm,xm,b];
   cama(aA+4.6,f+6,0,c0);m.caja('#6b4426',2.4,2.6,2.4,aA+9.6,A+1.3,f+1.7,{b:.15}).esf('#ffd9a0',.7,.8,.7,aA+9.6,A+3.6,f+1.7,{luz:1.4});B.push([aA+9.6,f+1.7,2.4,2.4]);if(aB-aA>22)armario(aB-4.4,f+2.1,0);
   escritorio(eB-4.8,f+2.2,0);if(eB-eA>17)estante(eA+4.4,f+1.8,7,0,PALETA_M,3);lampara((aA+aB)/2,f+(zt-f)/2);
   for(const l of['izq','der']){cur[l]=zt+1.4}zF=zt+.45;
   en(LJ,10.6,4.6,(x,z,r)=>sofa(x,z,r,c1));en(LC,8,3.4,(x,z,r)=>cocina(x,z,r,8));en(LC,3.6,3.6,(x,z,r)=>nevera(x,z,r));en(LJ,7,2.6,tv);
   centro(cx-lejosP*2,zt+(z0-zt)*.47,5.4,4,(x,z)=>mesa(x,z,5.4,4,'#8a5a30'));lampara(cx,zt+(z0-zt)*.5)}
  else{en('fondo',7.4,11.6,(x,z,r)=>cama(x,z,r,c0));en('fondo',7,3.4,armario,1.4);en('fondo',7,3.4,(x,z,r)=>cocina(x,z,r,7));cur.izq=f+13;cur.der=f+5;en('der',10.6,4.6,(x,z,r)=>sofa(x,z,r,c1));lampara(cx,f+H*.5)}
  cuadro(a+.2,A+9,z0-7,Math.PI/2,'#7a9ab0');cuadro(b-.2,A+9,z0-7,-Math.PI/2,'#b08a5a')}
 else if(tipo=='tienda'){/* el tendero atiende detrás del mostrador; la clientela tiene todo el frente */
  const w=Math.min(W_*.5,24);estante(cx,f+1.8,W_-7,0,PALETA_M);mostrador(cx+lejosP*(W_/2-w/2-.4),f+11.4,w,0,'#7a4a26',1);cur.izq=cur.der=f+16;
  en(LJ,Math.min(12,H*.32),2.8,(x,z,r)=>estante(x,z,Math.min(12,H*.32),r,PALETA_M));cur[LC]=f+7;en(LC,3.6,3.6,(x,z,r)=>nevera(x,z,r,'#c8242c'));en(LC,3.6,3.6,(x,z,r)=>nevera(x,z,r,'#dfe6e8'));en(LC,7,3.6,(x,z)=>cajas(x-1.4,z,3),1);
  centro(cx,f+H*.62,9,5.4,(x,z)=>{estante(x,z-1.4,9,Math.PI,PALETA_M,2);estante(x,z+1.4,9,0,PALETA_M,2)});tubo(cx,f+H*.3);tubo(cx,f+H*.7)}
 else if(tipo=='super'){for(let x=a+3;x<b-2;x+=4)nevera(x,f+2,0,'#dfe6e8');/* góndolas dobles con pasillos de 2 m */const k=Math.max(1,Math.floor((W_-8)/16)),l=Math.min(H*.4,20),s=(W_-4)/k;for(let i=0;i<k;i++)centro(a+2+s*(i+.5),f+4+PASO+l/2,5.8,l,(x,z)=>{estante(x-1.4,z,l,-Math.PI/2,PALETA_M);estante(x+1.4,z,l,Math.PI/2,PALETA_M)});
  centro(cx+lejosP*W_*.27,z0-10.5,9,3,(x,z)=>mostrador(x,z,9,0,'#c8641c'));for(const x of[-.25,.25])for(const z of[.3,.7])tubo(cx+W_*x,f+H*z)}
 else if(tipo=='restaurante'||tipo=='cafe'){const cf=tipo=='cafe',w=Math.min(W_*.52,26);cocina(cx+lejosP*(W_/2-w/2-.4),f+2,0,w*.72);cur.fondo=a+1;mostrador(cx+lejosP*(W_/2-w/2-.4),f+11.6,w,0,cf?'#3a6a5a':'#7a2a1c',1);cur[LC]=f+1;en(LC,3.6,3.6,(x,z,r)=>nevera(x,z,r));
  /* bancas contra los muros y mesas sueltas donde de verdad hay paso */for(const l of lados){if(l==LJ)cur[l]=f+17;else cur[l]=f+8;while(en(l,7,2.6,(x,z,r)=>{banda(x,z,r,cf?'#3a6a5a':'#a8321c');const u=x+(l=='izq'?1:-1)*3.7;mesa(u,z,3.4,4.4,cf?'#e8d8b0':'#8a4a26',null)},4));}
  for(let z=f+22;z<z0-9;z+=16)for(let i=-2;i<3;i++)centro(cx+i*17,z,4.6,4,(x,y)=>mesa(x,y,4.6,4,cf?'#e8d8b0':'#8a4a26',(i+z|0)%2?'#c8322c':'#5a3a22'));lampara(cx-W_*.22,f+H*.6);lampara(cx+W_*.22,f+H*.6);cuadro(a+.2,A+10,f+H*.5,Math.PI/2,'#1f3a28')}
 else if(tipo=='drogueria'){const pal=['#f4f4f0','#e04038','#f0c830','#5ab0d8','#78b86a'],w=Math.min(W_*.62,30);estante(cx,f+1.8,W_-5,0,pal,5);mostrador(cx+lejosP*(W_/2-w/2-.4),f+11.4,w,0,'#e8ecec',1);cur.izq=cur.der=f+17;en(LJ,Math.min(12,H*.3),2.8,(x,z,r)=>estante(x,z,Math.min(12,H*.3),r,['#f4f4f0','#5ab0d8','#e04038','#d8a0c0'],5));en(LC,8.7,2.6,(x,z,r)=>sillas(x,z,r,3));tubo(cx,f+H*.3);tubo(cx,f+H*.7);m.caja('#2aa04a',.8,3,.3,cx,A+13,f+.4,{luz:1.4}).caja('#2aa04a',3,.8,.3,cx,A+13,f+.4,{luz:1.4})}
 else if(tipo=='ropa'){estante(cx,f+1.7,W_-8,0,PALETA_M,3);const perch=(x,z,r,w)=>{const o=pz(x,z,r);o('#b4babf',w,.3,.3,0,7,0,{b:.05});for(const s of[-1,1])o('#b4babf',.3,7,.3,s*w/2,3.5,0,{b:.05});for(let i=0;i<w/1.3-1;i++)o(PALETA_M[(i*3+n)%8],.5,4,2.8,-w/2+1+i*1.3,4.7,0,{b:.12});tapa(x,z,w,3,r)},w=Math.min(14,H*.34);cur.izq=cur.der=f+8;en('izq',w,3,(x,z,r)=>perch(x,z,r,w));en('der',w,3,(x,z,r)=>perch(x,z,r,w));
  centro(cx+lejosP*W_*.12,f+13,10,3,(x,z)=>mostrador(x,z,10,0,'#5a3a2a'));for(const l of lados)en(l,3,3,(x,z)=>{m.cil('#8a8f92',.9,.9,.3,x,A+.2,z,{s:12}).barra('#8a8f92',.15,[x,A,z],[x,A+4,z]).esf('#e8d8c4',1.3,2.4,.9,x,A+6,z).esf('#e8d8c4',.7,.9,.7,x,A+9.3,z).caja(PALETA_M[(n+(l=='izq'?1:4))%8],2.9,3.6,2.1,x,A+6.4,z,{b:.6});B.push([x,z,2.4,2.4])});centro(cx,f+H*.62,7,5,(x,z)=>{mesa(x,z,7,5,'#b89468',null);for(let i=0;i<6;i++)m.caja(PALETA_M[(i+n)%8],1.8,.7,1.5,x-2+i%3*2,A+4.6,z-1.1+(i/3|0)*2.2,{b:.12})});tubo(cx,f+H*.35);tubo(cx,f+H*.75)}
 else if(tipo=='hotel'){const w=Math.min(W_*.42,22),x0=cx+lejosP*(W_/2-w/2-.4);const o=pz(x0,f+.8,0);o('#5a3420',w,6,.8,0,8,0);for(let i=0;i<8;i++)for(let j=0;j<3;j++)o('#d8b04a',.4,.9,.2,-w*.4+i*w*.11,6+j*1.8,.6);mostrador(x0,f+9.6,w,0,'#6b3f22');cur[LJ]=f+15;en(LJ,10.6,4.6,(x,z,r)=>sofa(x,z,r,'#7a2a24'));en(LJ,2.4,2.4,(x,z)=>mata(x,z));cur[LC]=f+1;
  en(LC,13,7.4,(x,z)=>{for(let i=0;i<5;i++)m.caja('#7a4a28',7,1.6,2.6,x,A+.8+i*1.6,z+5-i*2.5,{b:.1});B.push([x,z,7.4,13,1])});en(LC,10.6,4.6,(x,z,r)=>sofa(x,z,r,'#7a2a24'));m.caja('#8c2f2a',6,.15,H*.7,q_.x,A+.1,f+H*.6,{b:.03});centro(cx,f+H*.55,5,4,(x,z)=>mesa(x,z,5,4,'#5a3418',null));lampara(cx,f+H*.6);lampara(cx,f+H*.25)}
 else if(tipo=='banco'||tipo=='oficina'||tipo=='policia'){const c=tipo=='policia'?'#2f5a34':tipo=='banco'?'#e8b81c':'#4a6a8a',pol=tipo=='policia',ini=pol&&W_>44?b-13:b;
  /* atrás, puestos de trabajo con su silla y espacio para sentarse; adelante, ventanilla con paso por un lado y sala de espera */
  const chica=H<28,zm=chica?f+6.4:f+Math.max(15,H*.42),w=Math.min((ini-a)*.55,30),xm=lejosP>0?ini-w/2-.4:a+w/2+.4;if(!chica)for(let x=a+5.5;x<ini-5;x+=13)escritorio(x,f+2.4,0);mostrador(xm,zm,w,0,c);for(let i=1;i<3;i++)m.caja('#bcd0d6',.2,3.4,2.6,xm-w/2+w*i/3,A+6,zm,{b:.03});cur.izq=cur.der=zm+4;
  en(LJ,11.6,2.6,(x,z,r)=>sillas(x,z,r,4));en(LC,7,3.4,(x,z,r)=>armario(x,z,r,'#7a8288'));if(!pol)en(LC,2.4,2.4,(x,z)=>mata(x,z));m.barra('#c9a24a',.18,[a+1.4,A,z0-1.6],[a+1.4,A+12,z0-1.6]);[['#fcd116',4],['#003893',2],['#ce1126',2]].reduce((y,[k,h])=>{m.caja(k,.3,h*.7,4,a+1.8,y-h*.35,z0-3.4,{b:.03});return y-h*.7},A+11.6);for(const z of[.25,.7])tubo(cx,f+H*z);
  if(pol&&ini<b){/* calabozo con la reja abierta */const zc=f+12;for(let z=f+.6;z<zc;z+=1.3)m.barra('#4a4f54',.18,[ini,A,z],[ini,T,z],{s:5});B.push([ini,f+6,.8,12,1]);banda(b-1.8,f+6,-Math.PI/2,'#5a6064')}}
 else if(tipo=='taller'){const w=Math.min(W_*.6,24),x0=cx+lejosP*(W_/2-w/2-.6),o=pz(x0,f+2,0);o('#6b4a2c',w,.6,3.2,0,4,0);for(const s of[-1,1])o('#5a3c22',.6,4,3,s*w*.46,2,0);o('#4a5a66',w*.92,5,.3,0,8.4,-1.4);for(let i=0;i<9;i++)o(['#b4babf','#c8322c','#e8b83a'][i%3],.5,2+i%3*.6,.3,-w*.4+i*w*.1,8.2,-1.1,{rz:i%2*.2});B.push([x0,f+2,w,3.4]);
  cur.izq=cur.der=f+6;en(LJ,4.4,4.4,(x,z)=>{for(let i=0;i<4;i++)m.pon(geoToro(1.5,.55,14),'#1c1c1e',{x,y:A+.6+i*1.1,z,rx:Math.PI/2});B.push([x,z,4.2,4.2])});en(LJ,3.4,3.4,(x,z)=>{m.cil('#a8321c',1.6,1.6,5,x,A+2.5,z,{s:14});B.push([x,z,3.4,3.4])});cur[LC]=f+4;en(LC,7,3.4,(x,z,r)=>armario(x,z,r,'#8a2f24'));en(LC,4,6,(x,z)=>cajas(x-1.4,z,4));m.caja('#2a2624',9,.05,7,cx,A+.03,f+H*.6,{ry:.4,b:.01});tubo(cx,f+H*.35);tubo(cx,f+H*.75)}
 else if(tipo=='billar'){const bar=Math.min(W_*.42,18);mostrador(cx+lejosP*(W_/2-bar/2-.4),f+7,bar,0,'#4a2a18',1);estante(cx+lejosP*(W_/2-bar/2-.4),f+1.7,bar*.8,0,PALETA_M,3);
  /* a cada mesa le caben los tacos por los cuatro lados */const k=Math.max(1,Math.floor((W_-6)/26));for(let i=0;i<k;i++)centro(a+W_*(i+.5)/k,f+H*.6,14,8,(x,z)=>{m.caja('#6b3a1c',14,1.4,8,x,A+3.8,z,{b:.2}).caja('#2a7a4a',12.8,.2,6.8,x,A+4.55,z,{b:.03});for(const s of[-1,1])for(const e of[-1,1])m.caja('#5a2f16',1.2,3.4,1.2,x+s*6,A+1.7,z+e*3.2);for(let j=0;j<8;j++)m.esf(['#f4f0e6',...PALETA_M][j],.32,.32,.32,x-4+(j*37)%9,A+4.95,z-2.4+(j*23)%5,{s:7});B.push([x,z,14,8]);lampara(x,z,T-6)});cur.izq=cur.der=f+14;for(const l of lados)en(l,8.7,2.6,(x,z,r)=>sillas(x,z,r,3))}
 else if(tipo=='bodega'){estante(cx,f+1.7,W_-10,0,['#a8865a','#8a8378','#b8956a'],4);cur.izq=cur.der=f+8;for(const l of lados){en(l,5,6,(x,z)=>cajas(x-1.4,z,l==LJ?6:4),3);en(l,5,6,(x,z)=>cajas(x-1.4,z,3))}en(LJ,4,4,(x,z)=>{m.caja('#5a6a4a',4,3,4,x,A+1.5,z,{b:.6});B.push([x,z,4,4])});centro(cx,f+H*.55,6,3.4,(x,z)=>cajas(x-1.4,z,4));tubo(cx,f+H*.35);tubo(cx,f+H*.75)}
 /* algo que registrar: un punto pisable junto al fondo, comprobado contra los muebles y al que se llega desde la puerta */
 L.registro=puntoRegistro(L)||[cx,f+H*.5];
 rev();return B}
/* ---- Lo que se mueve: hojas de puerta que ceden al acercarse alguien, la luz de adentro y el corte de casa de muñecas ---- */
const matSala=superficie('#ffffff',{tipo:'estuco',esc:.3,fue:.12,man:.22,brillo:16},{vertexColors:true});
const geoHoja=(()=>{const m=new Molde().caja('#ffffff',1,1,.07,.5,.5,0,{b:.01});for(const y of[.27,.72])m.caja('#c8c8c8',.68,.36,.1,.5,y,0,{b:.02});m.caja('#e8c050',.07,.05,.2,.9,.48,0,{b:.01});return m.geo()})();
/* material propio: en r128 el programa con color por instancia no se puede compartir con las que no lo tienen */const N_HOJAS=60,hojas=new THREE.InstancedMesh(geoHoja,superficie('#ffffff',{tipo:'madera',esc:.12,fue:.6,man:.4},{vertexColors:true}),N_HOJAS);hojas.frustumCulled=false;hojas.castShadow=hojas.receiveShadow=true;hojas.setColorAt(0,new THREE.Color());hojas.count=0;S.add(hojas);
const _ch=new THREE.Color(),lucesL=[0,1,2].map(()=>{const f={x:0,y:-999,z:0,color:'#ffd9a0',f:0,r:78};fuentes.push(f);return f});let cercaL=[],cercaT=0,salaV=0,salaL=null;
/* Los locales a la vista: se recalculan de a ratos y con una rejilla gruesa */
const rejaL={};function localesCerca(x,z,r){const o=[];for(let i=(x-r)/120|0;i<=((x+r)/120|0);i++)for(let j=(z-r)/120|0;j<=((z+r)/120|0);j++)for(const L of rejaL[i+','+j]||[])if(Math.hypot(L.x-x,L.z-z)<r)o.push(L);return o}
function armarRejaL(){for(const L of locales)if(L){const k_=(L.x/120|0)+','+(L.z/120|0);(rejaL[k_]=rejaL[k_]||[]).push(L)}}
function terminarLocales(){armarRejaL();const d=new Uint8Array(LVX*LVZ);for(let i=0;i<d.length;i++)if(mapaL[i])d[i]=255;const t_=new THREE.DataTexture(d,LVX,LVZ,THREE.RedFormat);t_.unpackAlignment=1;t_.needsUpdate=true;UNI.hueco.value=t_}
function dibujarLocales(dt){if(--cercaT<=0){cercaT=20;for(const q of salasLejos)q[0].visible=Math.hypot(q[1]-p.x,q[2]-p.y)<200;cercaL=localesCerca(p.x,p.y,230).map(L=>[L,Math.hypot(...enLocal(L,p.x,p.y).map((v,i)=>i?v+L.d/2:v))]).sort((a,b)=>a[1]-b[1]).map(q=>q[0]);
  lucesL.forEach((f,i)=>{const L=cercaL.filter(L=>L.sala&&!L.ruina)[i];if(!L||modo==2){f.f=0;return}const [a,b,g,h]=L.sala;[f.x,f.z]=deLocal(L,(a+b)/2,(g+h)/2);f.y=L.y+L.techo-L.piso-4.5;f.f=(L.id*7%5==0?1.7:2.5);f.parpadeo=L.id%6==0})}
 let n=0;for(const L of cercaL){for(const q of L.puertas){if(!q.c||n>=N_HOJAS)continue;const [x,z_]=deLocal(L,q.x,q.z);let abre=0;if(Math.hypot(x-p.x,z_-p.y)<9.5&&salto<9&&!p.moto)abre=1;else for(const l of[z,combs,civ])for(const e of l)if(Math.abs(e.x-x)<8&&Math.abs(e.y-z_)<8){abre=1;break}
   if(abre&&!(q.a>.02))sonar('madera',x,z_);q.a=(q.a||0)+(abre-(q.a||0))*(1-Math.exp(-dt*(abre?9:2.6)));
   _me.set(0,L.r+q.a*1.5,0);const [hx,hz]=deLocal(L,q.x-q.w/2,q.z-.5);_mm.compose(_mp.set(hx,L.y,hz),_mq.setFromEuler(_me),_ms.set(q.w,q.h,8));_mm.toArray(hojas.instanceMatrix.array,n*16);hojas.setColorAt(n,_ch.set(q.c));n++}}
 hojas.count=n;hojas.instanceMatrix.needsUpdate=true;hojas.instanceColor.needsUpdate=true;
 const L=modo==0&&enIso()&&!plano?localEn(p.x,p.y):null,dentro_=L&&L.sala&&alturaP()<L.y+L.techo-4;if(dentro_)salaL=L;salaV+=((dentro_?1:0)-salaV)*(1-Math.exp(-dt*8));UNI.salaT.value.w=salaV<.02?0:salaV;
 if(salaL){UNI.sala.value.set(salaL.x,salaL.z,salaL.c,salaL.s);UNI.salaT.value.set(salaL.w/2,salaL.d,salaL.y,UNI.salaT.value.w);const a=Math.sin(giroIso),b=Math.cos(giroIso);UNI.salaC.value.set(a*salaL.c-b*salaL.s,a*salaL.s+b*salaL.c)}}
/* Registrar cajones: una vez por local y por partida */
let registrados=new Set();
function interaccionLocal(){const L=localEn(p.x,p.y);if(!L||!L.registro||registrados.has(L.id)||p.moto||salto>6)return null;const [u,v]=enLocal(L,p.x,p.y);if(Math.hypot(u-L.registro[0],v-L.registro[1])>9)return null;
 return{txt:'Registrar (E)',f:()=>hacer('Registrando…',50,()=>{if(registrados.has(L.id))return;registrados.add(L.id);const r=Math.random();sonar('madera');if(p.curas&&!enHistoria()&&tipoJuego!='libre'){const [x,y]=deLocal(L,u*.8,v*.8+1);sembrarBotin(libre(x,y,1)?x:p.x,libre(x,y,1)?y:p.y,L.tipo=='policia'?2:0);return}
  if(L.tipo=='policia'||r<.4){const l=armasP().filter(i=>!ARMAS[i].lanza);if(l.length){const id=l[Math.random()*l.length|0];p.mun[id]+=ARMAS[id].paq;aviso='Encontraste munición de '+ARMAS[id].n;avisoT=100;return}}
  if(L.tipo=='drogueria'||r<.66){if(p.h<60)p.h=Math.min(100,p.h+35);if(p.curas)surtirCura(L.tipo=='drogueria'?(Math.random()<.5?'botiquin':'venda'):azarCura());aviso='Encontraste: '+aviso.replace(/^\+/,'');return}
  if(r>.93){aviso='No hay nada que sirva';avisoT=80;return}const d=(5+Math.random()*(L.tipo=='banco'?60:22)|0)*10;p.plata+=d;sonar('dinero');aviso='Encontraste '+pesos(d);avisoT=100})}}
