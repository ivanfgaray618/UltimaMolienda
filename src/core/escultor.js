/* Escultor: modelado orgánico con campos de distancia. Las formas se funden entre sí como arcilla y luego
   se convierten en una malla continua (surface nets) con normales analíticas. Cada vértice guarda una
   "ranura" de color (piel, camisa, pelo…) y un tono, así una misma malla se puede repintar sin recalcularla. */
const RANURAS=['piel','camisa','camisa2','interior','pantalon','pelo','bota','iris','ojo','labio','cuero','metal','mochila','mochila2','negro','sangre','hueso','gorro','cinta','casco','blanco','ceja','barba','media','lente','oro','acento','suela','calzado2','tinta','mascara','bolso','bolso2','medias'],nR={};RANURAS.forEach((r,i)=>nR[r]=i);
/* 0 tela, 1 piel, 2 pelo, 3 cuero, 4 ojo, 5 metal, -1 dril, -2 piel muerta. El material lo usa para cambiar relieve, rugosidad y brillo. */
const TIPO_RANURA=RANURAS.map(r=>/piel|labio|barba|tinta/.test(r)?1:/pelo|ceja/.test(r)?2:/metal|oro/.test(r)?5:/ojo|iris|casco|lente/.test(r)?4:/cuero|bota|negro|suela|bolso|sangre/.test(r)?3:/pantalon/.test(r)?-1:0);
const _rq=new THREE.Quaternion(),_re=new THREE.Euler(),_rm=new THREE.Matrix4();
const mezclaS=(a,b,k)=>{const h=k-Math.abs(a-b);return h>0?Math.min(a,b)-h*h*.25/k:Math.min(a,b)},tope=(a,b,k)=>-mezclaS(-a,-b,k);
class Arcilla{
 constructor(){this.l=[];this.deforma=null;this.pinta=[]}
 op(f,c,o={}){this.l.push({f,c:nR[c],k:o.k===undefined?.5:o.k,quita:!!o.quita});return this}
 /* Elipsoide, con giro opcional o.r=[x,y,z] */
 elip(c,x,y,z,rx,ry,rz,o={}){let f;const d=(X,Y,Z)=>{const a=X/rx,b=Y/ry,e=Z/rz,k0=Math.sqrt(a*a+b*b+e*e),k1=Math.sqrt(a*a/rx/rx+b*b/ry/ry+e*e/rz/rz);return k1<1e-6?-Math.min(rx,ry,rz):k0*(k0-1)/k1};
  if(o.r){const m=_rm.makeRotationFromQuaternion(_rq.setFromEuler(_re.set(...o.r))).elements.slice();f=(X,Y,Z)=>{X-=x;Y-=y;Z-=z;return d(X*m[0]+Y*m[1]+Z*m[2],X*m[4]+Y*m[5]+Z*m[6],X*m[8]+Y*m[9]+Z*m[10])}}else f=(X,Y,Z)=>d(X-x,Y-y,Z-z);
  return this.op(f,c,o)}
 /* Cápsula cónica entre dos puntos */
 cap(c,a,b,r1,r2=r1,o={}){const [ax,ay,az]=a,bx=b[0]-ax,by=b[1]-ay,bz=b[2]-az,l=bx*bx+by*by+bz*bz||1e-6;return this.op((X,Y,Z)=>{X-=ax;Y-=ay;Z-=az;const h=Math.max(0,Math.min(1,(X*bx+Y*by+Z*bz)/l)),u=X-bx*h,v=Y-by*h,w=Z-bz*h;return Math.sqrt(u*u+v*v+w*w)-r1-(r2-r1)*h},c,o)}
 /* Caja redondeada; w,h,d son medidas completas */
 caja(c,x,y,z,w,h,d,r,o={}){const a=w/2-r,b=h/2-r,e=d/2-r,m=o.r?_rm.makeRotationFromQuaternion(_rq.setFromEuler(_re.set(...o.r))).elements.slice():null;return this.op((X,Y,Z)=>{X-=x;Y-=y;Z-=z;if(m){const i=X*m[0]+Y*m[1]+Z*m[2],j=X*m[4]+Y*m[5]+Z*m[6];Z=X*m[8]+Y*m[9]+Z*m[10];X=i;Y=j}const u=Math.abs(X)-a,v=Math.abs(Y)-b,w_=Math.abs(Z)-e,p=Math.max(u,0),q=Math.max(v,0),s=Math.max(w_,0);return Math.sqrt(p*p+q*q+s*s)+Math.min(Math.max(u,v,w_),0)-r},c,o)}
 /* Mechón: cadena de cápsulas que se adelgaza */
 mechon(c,pts,r0,r1,o={}){for(let i=1;i<pts.length;i++){const a=(i-1)/(pts.length-1),b=i/(pts.length-1);this.cap(c,pts[i-1],pts[i],r0+(r1-r0)*a,r0+(r1-r0)*b,o)}return this}
 par(f){f(-1);f(1);return this}
 d(x,y,z){let d=1e3;for(const o of this.l){const q=o.f(x,y,z);if(o.quita)d=o.k?tope(d,-q,o.k):Math.max(d,-q);else if(q<d+o.k)d=o.k?mezclaS(d,q,o.k):Math.min(d,q)}return this.deforma?this.deforma(d,x,y,z):d}
 ranura(x,y,z){let m=1e3,c=0;for(const o of this.l){if(o.quita)continue;const q=o.f(x,y,z);if(q<m){m=q;c=o.c}}for(const f of this.pinta){const q=f(x,y,z,c);if(q)c=nR[q]}return c}
 pintar(f){this.pinta.push(f);return this}
}
/* Prenda: la superficie de un cuerpo inflada g unidades y recortada por una región (negativo = dentro). */
function prenda(cuerpo,color,g,region){const a=new Arcilla();a.d=(x,y,z)=>{const r=region(x,y,z);if(r>1.5)return r;return tope(cuerpo.d(x,y,z)-(typeof g=='function'?g(x,y,z):g),r,.18)};a.ranura=(x,y,z)=>{let c=nR[color];for(const f of a.pinta){const q=f(x,y,z,c);if(q)c=nR[q]}return c};return a}
/* Junta mallas esculpidas y piezas rígidas en una sola forma repintable. */
class Forma{
 constructor(det=1){this.det=det;this.P=[];this.N=[];this.I=[];this.K=[];this.T=[]}
 /* caja: [x0,y0,z0,x1,y1,z1]; res: tamaño de celda */
 esculpe(a,cj,res,o={}){res=Math.min(res/this.det,o.max||9);const n=[0,1,2].map(i=>Math.ceil((cj[i+3]-cj[i])/res)+1),[nx,ny,nz]=n,v=new Float32Array(nx*ny*nz).fill(NaN),B=4,id=(i,j,k)=>(k*ny+j)*nx+i,mapa=new Int32Array(nx*ny*nz).fill(-1),x0=cj[0],y0=cj[1],z0=cj[2],celdas=[],v0=this.P.length/3;
  const val=(i,j,k)=>{const q=id(i,j,k);let r=v[q];if(r!==r)r=v[q]=a.d(x0+i*res,y0+j*res,z0+k*res);return r},lim=B*res*.87*1.45+.3,e=new Float64Array(8);
  for(let k=0;k<nz-1;k+=B)for(let j=0;j<ny-1;j+=B)for(let i=0;i<nx-1;i+=B){if(Math.abs(a.d(x0+(i+B/2)*res,y0+(j+B/2)*res,z0+(k+B/2)*res))>lim)continue;
   for(let c=k;c<Math.min(k+B,nz-1);c++)for(let b=j;b<Math.min(j+B,ny-1);b++)for(let q=i;q<Math.min(i+B,nx-1);q++){let m=0;for(let h=0;h<8;h++){e[h]=val(q+(h&1),b+(h>>1&1),c+(h>>2));if(e[h]<0)m|=1<<h}if(!m||m==255)continue;
    let sx=0,sy=0,sz=0,s=0;for(let h=0;h<8;h++)for(let t_=1;t_<8;t_<<=1){if(h&t_)continue;const g=h|t_;if((e[h]<0)==(e[g]<0))continue;const f=e[h]/(e[h]-e[g]);sx+=(h&1)+(t_==1?f:0);sy+=(h>>1&1)+(t_==2?f:0);sz+=(h>>2)+(t_==4?f:0);s++}
    let X=x0+(q+sx/s)*res,Y=y0+(b+sy/s)*res,Z=z0+(c+sz/s)*res;/* gradiente con cuatro muestras en tetraedro y un paso hacia la superficie */const E_=res*.3,d0=a.d(X+E_,Y-E_,Z-E_),d1=a.d(X-E_,Y-E_,Z+E_),d2=a.d(X-E_,Y+E_,Z-E_),d3=a.d(X+E_,Y+E_,Z+E_);let gx=d0-d1-d2+d3,gy=-d0-d1+d2+d3,gz=-d0+d1-d2+d3;const l=Math.sqrt(gx*gx+gy*gy+gz*gz)||1,w=Math.max(-res*.4,Math.min(res*.4,(d0+d1+d2+d3)/4));gx/=l;gy/=l;gz/=l;X-=gx*w;Y-=gy*w;Z-=gz*w;
    mapa[id(q,b,c)]=this.P.length/3;celdas.push(q,b,c,m);this.P.push(X,Y,Z);this.N.push(gx,gy,gz);this.K.push(a.ranura(X,Y,Z));
    /* sombra propia: cuánto aire hay justo delante de la superficie */const ao=Math.max(0,Math.min(1,a.d(X+gx*.9,Y+gy*.9,Z+gz*.9)/.9));this.T.push((.62+.38*ao)*(o.tono?o.tono(X,Y,Z):1))}}
  for(let h=0;h<celdas.length;h+=4){const q=celdas[h],b=celdas[h+1],c=celdas[h+2],m=celdas[h+3],s=m&1;
   const cara=(t_,A,B_,D,F)=>{if((m>>t_&1)==s||A<0||B_<0||D<0||F<0)return;s?this.I.push(A,B_,D,A,D,F):this.I.push(A,D,B_,A,F,D)},y=mapa[id(q,b,c)];
   if(b&&c)cara(1,y,mapa[id(q,b-1,c)],mapa[id(q,b-1,c-1)],mapa[id(q,b,c-1)]);
   if(q&&c)cara(2,y,mapa[id(q,b,c-1)],mapa[id(q-1,b,c-1)],mapa[id(q-1,b,c)]);
   if(q&&b)cara(4,y,mapa[id(q-1,b,c)],mapa[id(q-1,b-1,c)],mapa[id(q,b-1,c)])}
  return this}
 /* Pieza rígida del Molde: ojos, botones, hebillas, sombreros */
 pieza(ranura,crear,tono=1){const m=new Molde();crear(m);const g=m.geo(),v0=this.P.length/3,p_=g.attributes.position.array,n=g.attributes.normal.array;for(let i=0;i<p_.length;i++){this.P.push(p_[i]);this.N.push(n[i])}for(let i=0;i<p_.length/3;i++){this.K.push(nR[ranura]);this.T.push(tono)}for(const i of g.index.array)this.I.push(v0+i);return this}
 fin(){const n=this.K.length,f={pos:new THREE.BufferAttribute(new Float32Array(this.P),3),nor:new THREE.BufferAttribute(new Float32Array(this.N),3),idx:new THREE.BufferAttribute(new Uint32Array(this.I),1),ran:new Uint8Array(this.K),ton:new Float32Array(this.T),tip:new THREE.BufferAttribute(new Float32Array(n),1)};for(let i=0;i<n;i++)f.tip.array[i]=TIPO_RANURA[f.ran[i]];return f}
}
/* Pinta una forma con una paleta {ranura: color}. Un color puede ser [r,g,b] mayores que 1 para que brille. */
const _pc=new THREE.Color();
function colorear(f,pal){const n=f.ran.length,K=new Float32Array(n*3),t_=RANURAS.map(r=>{const c=pal[r]||'#808080';if(Array.isArray(c))return c;_pc.set(c);return[_pc.r,_pc.g,_pc.b]});
 for(let i=0;i<n;i++){const c=t_[f.ran[i]],s=c[0]>1?1:f.ton[i];K[i*3]=c[0]*s;K[i*3+1]=c[1]*s;K[i*3+2]=c[2]*s}
 const g=new THREE.BufferGeometry();g.setAttribute('position',f.pos);g.setAttribute('normal',f.nor);g.setAttribute('aTipo',f.tip);g.setAttribute('color',new THREE.BufferAttribute(K,3));g.setIndex(f.idx);return g}
