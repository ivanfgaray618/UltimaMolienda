/* Cámara de cine: planos para conversaciones y secuencias. "plano" (en camaras.js) manda sobre cualquier vista. */
const _p1=new THREE.Vector3(),_p2=new THREE.Vector3(),_pd=new THREE.Vector3(),_pcam=new THREE.Vector3(),_pb=new THREE.Vector3();
const cabezaDe=(m,v)=>v.set(m.position.x,m.position.y+7.75*(m.userData.escala/ESCALA_PERSONA),m.position.z);
/* Lado desde el que se ve bien al sujeto (sin muros de por medio) */
function ladoBueno(x,y,sx,sy,dx,dz,d,l){for(const s of[ladoCine,-ladoCine]){const X=x+dx*d+dz*l*s,Y=y+dz*d-dx*l*s;if(libre(X,Y,1.2)&&lineaLibre(X,Y,sx,sy)){ladoCine=s;return s}}return ladoCine}
let ladoCine=1;
/* tipo: cerca, hombro, dos, general, bajo. S habla y L escucha. */
function planoCharla(tipo,S,L){const mu=()=>{cabezaDe(S,_p1);cabezaDe(L,_p2);_pd.copy(_p2).sub(_p1).setY(0);const l=_pd.length()||1;_pd.divideScalar(l);return l};const l=mu();const lado={cerca:()=>ladoBueno(_p1.x,_p1.z,_p1.x,_p1.z,_pd.x,_pd.z,5.6,2.6),bajo:()=>ladoBueno(_p1.x,_p1.z,_p1.x,_p1.z,_pd.x,_pd.z,5,1.8),hombro:()=>ladoBueno(_p2.x,_p2.z,_p1.x,_p1.z,_pd.x,_pd.z,3.6,2.5),dos:()=>ladoBueno((_p1.x+_p2.x)/2,(_p1.z+_p2.z)/2,(_p1.x+_p2.x)/2,(_p1.z+_p2.z)/2,_pd.x,_pd.z,0,14),general:()=>ladoBueno((_p1.x+_p2.x)/2,(_p1.z+_p2.z)/2,(_p1.x+_p2.x)/2,(_p1.z+_p2.z)/2,_pd.x,_pd.z,8,26)}[tipo]();
 let t2=tipo;const mx=(_p1.x+_p2.x)/2,mz=(_p1.z+_p2.z)/2;if(tipo=='dos'&&!lineaLibre(mx+_pd.z*14*lado,mz-_pd.x*14*lado,mx,mz)||tipo=='general'&&!lineaLibre(mx+_pd.x*8+_pd.z*26*lado,mz+_pd.z*8-_pd.x*26*lado,mx,mz))t2='hombro';
 plano={charla:true,n:0,fov:{cerca:27,bajo:31,hombro:35,dos:36,general:44}[t2],foco:new THREE.Vector3(),mueve(dt){mu();const f=Math.min(1,this.n/7),k_=(d,la,y,de,a)=>{_pcam.set(de.x+_pd.x*d+_pd.z*la*lado,de.y+y,de.z+_pd.z*d-_pd.x*la*lado);_pb.copy(a)};
  if(t2=='cerca')k_(6.3-f*.8,2.6,.15,_p1,_p1);else if(t2=='bajo')k_(5.4,1.8+f*.5,-1.900,_p1,_p1);else if(t2=='hombro')k_(3.9-f*.3,2.300,.75,_p2,_p1);else{_pb.copy(_p1).add(_p2).multiplyScalar(.5);if(t2=='dos'){k_(0,14-f*1.200,.4,_pb,_pb.clone());_pb.y-=1.2}else{k_(8-f*4,26-f*5,14-f*8,_pb,_pb.clone());_pb.y-=1}}
  this.foco.copy(t2=='dos'||t2=='general'?_pb:_p1);if(t2!='dos'&&t2!='general')_pb.y-=.35;return true}}}
/* Secuencia de planos libres: cada uno va de un punto a otro mirando algo, con su texto */
let secuencia=null;const cineP_=document.createElement('div');cineP_.className='cine-capa';cineP_.hidden=true;cineP_.innerHTML='<p role="status"></p><button type="button">Saltar</button>';J.append(cineP_);
cineP_.lastChild.onclick=()=>terminarSecuencia();
function rodar(lista,fin){secuencia={lista,i:-1,fin};document.body.classList.add('en-cine');cineP_.hidden=false;if(document.exitPointerLock)document.exitPointerLock();fuego=derecho=tiro=boton=false;for(const i in k)delete k[i];siguientePlano()}
function siguientePlano(){const s=secuencia;if(++s.i>=s.lista.length)return terminarSecuencia();const q=s.lista[s.i];cineP_.firstChild.textContent=q.txt||'';cineP_.classList.remove('corte');void cineP_.offsetWidth;cineP_.classList.add('corte');plano={n:0,fov:q.fov||40,foco:new THREE.Vector3(...q.mira),mueve(){const f=Math.min(1,this.n/q.dur),e=f*f*(3-2*f);_pcam.set(...q.de).lerp(_p1.set(...(q.a||q.de)),e);_pb.set(...q.mira).lerp(_p1.set(...(q.mira2||q.mira)),e);this.foco.copy(_pb);if(this.n>=q.dur){siguientePlano();return!!plano}return true}}}
function terminarSecuencia(){const f=secuencia&&secuencia.fin;secuencia=null;plano=null;camP.lista=false;focoListo=false;document.body.classList.remove('en-cine');cineP_.hidden=true;if(f)f()}
function camaraPlano(dt){const q=plano;q.n+=dt;if(!q.mueve(dt)||plano!==q){if(plano)camaraPlano(0);return}/* pulso de cámara en mano */const T_=UNI.tiempo.value;C.position.copy(_pcam);C.position.y=Math.max(pisoEn(_pcam.x,_pcam.z)+1.4,_pcam.y);C.up.set(0,1,0);
 /* con respuestas en pantalla, el rostro se corre a la derecha para dejarles sitio */corrido+=((charla.activa&&!charla.habla?1:0)-corrido)*(1-Math.exp(-dt*6));const X=_pb.x-_pcam.x,Z=_pb.z-_pcam.z,g=corrido*.42*Math.tan(C.fov*Math.PI/360)*Math.min(1.78,C.aspect);
 C.lookAt(_pb.x+Z*g+Math.sin(T_*.9)*.03,_pb.y+Math.sin(T_*1.3+1)*.03,_pb.z-X*g+Math.cos(T_*.7)*.03)}
let corrido=0;
