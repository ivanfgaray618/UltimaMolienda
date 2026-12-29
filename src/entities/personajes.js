function pieza(geo,col,x,y,z,padre,sx,sy,sz){const m=new THREE.Mesh(geo,M(col));m.position.set(x,y,z);m.scale.set(sx||1,sy||1,sz||1);padre.add(m);return m}
const bola=new THREE.SphereGeometry(1,14,10),tubo=(a,b,h)=>new THREE.CylinderGeometry(a,b,h,10);
const ESCALA_PERSONA=.17;
const muslo=tubo(4,3.2,12),pierna=tubo(3.2,2.3,11),torso=tubo(8,6,17),brazo=tubo(2.8,2.2,9),antebrazo=tubo(2.2,1.6,9),cuello=tubo(2.4,2.6,4);
function persona(camisa,piel,zombie){const o=new THREE.Group(),jean=zombie?'#3c3a34':'#2f4a73',ext=[];
 for(const s of[-1,1]){const g=new THREE.Group();g.position.set(s*4,23,0);o.add(g);ext.push(g);
  const rod=new THREE.Group();rod.position.y=-12;g.add(rod);g.userData.art=rod;
  pieza(muslo,jean,0,-6,0,g);pieza(bola,jean,0,0,0,rod,3.3,3.3,3.3);pieza(pierna,jean,0,-5,0,rod);pieza(bola,'#3a2616',0,-10,2,rod,3,2,5);
  const h=new THREE.Group();h.position.set(s*9.5,38,0);o.add(h);ext.push(h);
  pieza(bola,camisa,0,0,0,h,3.2,3.2,3.2);pieza(brazo,camisa,0,-4.5,0,h);const codo=new THREE.Group();codo.position.y=-9;h.add(codo);h.userData.art=codo;
  pieza(bola,piel,0,0,0,codo,2.3,2.3,2.3);pieza(antebrazo,piel,0,-4,0,codo);pieza(bola,piel,0,-9.5,0,codo,1.8,2.4,1.8);
  if(zombie)h.rotation.x=-1.4+s*.12}
 pieza(torso,camisa,0,31.5,0,o,1,1,.65);pieza(tubo(6.2,6.2,2.5),'#2a1c12',0,23,0,o,1,1,.68);pieza(cuello,piel,0,41.5,0,o);
 pieza(bola,piel,0,48,0,o,5,6,5);
 for(const s of[-1,1]){pieza(bola,zombie?'#d01818':'#21140c',s*1.9,49,4.5,o,.8,.7,.6);pieza(bola,piel,s*5,48,0,o,1,1.6,1)}
 pieza(bola,piel,0,47,5,o,.9,1.3,1);caj(zombie?'#300':'#7a3b30',3,.7,.6,0,44.6,4.5,o);
 if(!zombie){pieza(tubo(9,9,1),'#e8d9ae',0,52.5,0,o);pieza(tubo(4.6,5.3,5),'#e8d9ae',0,55,0,o);pieza(tubo(5.4,5.4,1.4),'#1d1712',0,53.6,0,o);
  caj('#8a5a2b',11,13,5,0,32,-7,o);caj('#e8d9ae',1.5,16,1,-4,32,5.4,o);caj('#e8d9ae',1.5,16,1,4,32,5.4,o)}
 else pieza(bola,'#2b2a1c',0,51,-1,o,5.2,4,5.2);
 o.userData.ext=ext;o.traverse(n=>{if(n.isMesh)n.castShadow=n.receiveShadow=true});for(const n of o.children)n.userData.parte=n.position.y>=44?'cabeza':'torso';
 ext.forEach((g,i)=>{g.userData.parte=i%2?'brazo':'pierna';g.userData.limbo=i});o.rotation.order='YXZ';o.scale.setScalar(ESCALA_PERSONA);S.add(o);return o}
function andar(o,f){const [pi,bi,pd,bd]=o.userData.ext,v=Math.sin(f)*.6;pi.rotation.x=v;pd.rotation.x=-v;bi.rotation.x=-v;bd.rotation.x=v;
 const c=f?Math.cos(f):0;pi.userData.art.rotation.x=.08+Math.max(0,-c)*1.15;pd.userData.art.rotation.x=.08+Math.max(0,c)*1.15;
 bi.userData.art.rotation.x=-.2-Math.max(0,v)*.9;bd.userData.art.rotation.x=-.2-Math.max(0,-v)*.9}
const heroe=persona('#b8402c','#b98260'),flecha=new THREE.Mesh(new THREE.ConeGeometry(7,22,6),M('#ffd000'));flecha.geometry.rotateX(Math.PI/2);S.add(flecha);
const vivos=new Map();
function sincronizar(lista,crear,poner){for(const o of lista){if(!vivos.has(o)){const m=crear(o);m.userData.lista=lista===z?'z':lista===balas?'b':'c';vivos.set(o,m)}poner(o,vivos.get(o))}}
const rayo=new THREE.Raycaster(),suelo=new THREE.Plane(new THREE.Vector3(0,1,0),-6),punto=new THREE.Vector3();
function angulo(){rayo.setFromCamera({x:mira.x/c.clientWidth*2-1,y:1-mira.y/c.clientHeight*2},C);
 suelo.constant=-(alturaTerreno(p.x,p.y)+6);return rayo.ray.intersectPlane(suelo,punto)?Math.atan2(punto.z-p.y,punto.x-p.x):-Math.PI/2}
let ax=0,ay=0;
