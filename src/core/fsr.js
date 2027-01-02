/* Escalado espacial FSR 1: el juego se dibuja con menos píxeles y dos pasadas lo llevan al tamaño de la pantalla.
   EASU agranda siguiendo la dirección de los bordes; RCAS devuelve la nitidez sin dejar halos.
   Adaptado a WebGL2 de FidelityFX Super Resolution 1.0. Copyright (c) 2021 Advanced Micro Devices, Inc. Licencia MIT:
   se permite usar, copiar, modificar y distribuir con este aviso; el software se entrega "tal cual", sin garantías. */
const RATIO_FSR={no:1,ultra:1.3,calidad:1.5,equilibrado:1.7,rendimiento:2};
const uEasu={t:{value:null},ent:{value:new THREE.Vector2()},sal:{value:new THREE.Vector2()}},matEasu=pase(uEasu,`uniform sampler2D t;uniform vec2 ent,sal;
vec3 L(ivec2 q){return texelFetch(t,clamp(q,ivec2(0),ivec2(ent)-1),0).rgb;}
float Y(vec3 c){return c.b*.5+(c.r*.5+c.g);}
/* dirección y fuerza del borde en uno de los cuatro cuadros vecinos */
void borde(inout vec2 d,inout float l,float w,float a,float b,float c,float e,float f){
 float dc=e-c,cb=c-b,x=max(abs(dc),abs(cb)),dx=e-b;d.x+=dx*w;float lx=clamp(abs(dx)/max(x,1e-5),0.,1.);l+=lx*lx*w;
 float ec=f-c,ca=c-a,y=max(abs(ec),abs(ca)),dy=f-a;d.y+=dy*w;float ly=clamp(abs(dy)/max(y,1e-5),0.,1.);l+=ly*ly*w;}
void toma(inout vec3 s,inout float p,vec2 o,vec2 d,vec2 l,float lob,float cl,vec3 c){vec2 v=vec2(o.x*d.x+o.y*d.y,-o.x*d.y+o.y*d.x)*l;float q=min(dot(v,v),cl),b=.4*q-1.,a=lob*q-1.;b*=b;a*=a;b=1.5625*b-.5625;float w=b*a;s+=c*w;p+=w;}
void main(){vec2 pp=gl_FragCoord.xy*ent/sal-.5,fp=floor(pp);pp-=fp;ivec2 i=ivec2(fp);
 vec3 b=L(i+ivec2(0,-1)),c=L(i+ivec2(1,-1)),e=L(i+ivec2(-1,0)),f=L(i),g=L(i+ivec2(1,0)),h=L(i+ivec2(2,0)),I=L(i+ivec2(-1,1)),j=L(i+ivec2(0,1)),k=L(i+ivec2(1,1)),l=L(i+ivec2(2,1)),n=L(i+ivec2(0,2)),o=L(i+ivec2(1,2));
 float bL=Y(b),cL=Y(c),eL=Y(e),fL=Y(f),gL=Y(g),hL=Y(h),iL=Y(I),jL=Y(j),kL=Y(k),lL=Y(l),nL=Y(n),oL=Y(o);
 vec2 d=vec2(0.);float len=0.;
 borde(d,len,(1.-pp.x)*(1.-pp.y),bL,eL,fL,gL,jL);borde(d,len,pp.x*(1.-pp.y),cL,fL,gL,hL,kL);borde(d,len,(1.-pp.x)*pp.y,fL,iL,jL,kL,nL);borde(d,len,pp.x*pp.y,gL,jL,kL,lL,oL);
 float r=dot(d,d);if(r<1./32768.)d=vec2(1.,0.);else d*=inversesqrt(r);
 len*=.5;len*=len;float st=1./max(abs(d.x),abs(d.y));vec2 l2=vec2(1.+(st-1.)*len,1.-.5*len);float lob=.5-.29*len,cl=1./lob;
 vec3 s=vec3(0.);float p=0.;
 toma(s,p,vec2(0.,-1.)-pp,d,l2,lob,cl,b);toma(s,p,vec2(1.,-1.)-pp,d,l2,lob,cl,c);toma(s,p,vec2(-1.,1.)-pp,d,l2,lob,cl,I);toma(s,p,vec2(0.,1.)-pp,d,l2,lob,cl,j);
 toma(s,p,-pp,d,l2,lob,cl,f);toma(s,p,vec2(-1.,0.)-pp,d,l2,lob,cl,e);toma(s,p,vec2(1.,1.)-pp,d,l2,lob,cl,k);toma(s,p,vec2(2.,1.)-pp,d,l2,lob,cl,l);
 toma(s,p,vec2(2.,0.)-pp,d,l2,lob,cl,h);toma(s,p,vec2(1.,0.)-pp,d,l2,lob,cl,g);toma(s,p,vec2(1.,2.)-pp,d,l2,lob,cl,o);toma(s,p,vec2(0.,2.)-pp,d,l2,lob,cl,n);
 gl_FragColor=vec4(clamp(s/p,min(min(f,g),min(j,k)),max(max(f,g),max(j,k))),1.);}`);
/* fuerza: 1 es lo más nítido; baja a la mitad por cada punto que se le quite */
const uRcas={t:{value:null},sal:{value:new THREE.Vector2()},fuerza:{value:.87}},matRcas=pase(uRcas,`uniform sampler2D t;uniform vec2 sal;uniform float fuerza;
vec3 L(ivec2 q){return texelFetch(t,clamp(q,ivec2(0),ivec2(sal)-1),0).rgb;}
void main(){ivec2 i=ivec2(gl_FragCoord.xy);vec3 b=L(i+ivec2(0,-1)),d=L(i+ivec2(-1,0)),e=L(i),f=L(i+ivec2(1,0)),h=L(i+ivec2(0,1));
 vec3 mn=min(min(b,d),min(f,h)),mx=max(max(b,d),max(f,h)),a=min(mn,e)/max(4.*mx,1e-4),z=(1.-max(mx,e))/min(4.*mn-4.,-1e-4),q=max(-a,z);
 float l=max(-.1875,min(max(q.r,max(q.g,q.b)),0.))*fuerza;
 /* donde solo hay grano se afila la mitad */vec3 y=vec3(.5,1.,.5);float bL=dot(b,y),dL=dot(d,y),eL=dot(e,y),fL=dot(f,y),hL=dot(h,y),n=abs(.25*(bL+dL+fL+hL)-eL)/max(max(max(bL,dL),max(max(fL,hL),eL))-min(min(bL,dL),min(min(fL,hL),eL)),1e-4);l*=1.-.5*clamp(n,0.,1.);
 gl_FragColor=vec4((l*(b+d+f+h)+e)/(4.*l+1.),1.);}`);
let rtFinal=null,rtEasu=null;
/* Qué fracción del tamaño de la pantalla se dibuja de verdad */
const fraccionFsr=()=>postListo?Math.max(.38,Math.min(1,(AJ.dinamica?factorDin:1)/(RATIO_FSR[AJ.fsr]||1))):1;
function prepararFsr(w,h,W,H){if(!rtFinal||rtFinal.width!=w||rtFinal.height!=h){if(rtFinal)rtFinal.dispose();rtFinal=new THREE.WebGLRenderTarget(w,h,{depthBuffer:false,format:THREE.RGBAFormat})}if(!rtEasu||rtEasu.width!=W||rtEasu.height!=H){if(rtEasu)rtEasu.dispose();rtEasu=new THREE.WebGLRenderTarget(W,H,{depthBuffer:false,format:THREE.RGBAFormat})}}
function escalarFsr(w,h,W,H){uEasu.t.value=rtFinal.texture;uEasu.ent.value.set(w,h);uEasu.sal.value.set(W,H);pintar(matEasu,rtEasu);uRcas.t.value=rtEasu.texture;uRcas.sal.value.set(W,H);pintar(matRcas,null)}
