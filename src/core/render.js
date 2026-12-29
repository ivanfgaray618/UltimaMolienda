function dibujar(){const w=c.clientWidth,h=c.clientHeight;R.setSize(w,h,false);C.aspect=w/h;C.updateProjectionMatrix();
 const fx=Math.sin(th),fz=Math.cos(th),rx=-fz,rz=fx,lado=apunta?6:8;
 let atras=apunta?17:30;while(atras>6&&!libre(p.x-fx*atras+rx*lado,p.y-fz*atras+rz*lado,2))atras-=2;
 const bamboleo=apunta?.006:0,i2=incl+Math.sin(t/23)*bamboleo,t2=th+Math.cos(t/31)*bamboleo;
 const camX=p.x-fx*atras+rx*lado,camZ=p.y-fz*atras+rz*lado;
 C.position.set(camX,alturaTerreno(camX,camZ)+Math.max(3,(apunta?14:17)-Math.sin(i2)*atras),camZ);
 C.lookAt(C.position.x+Math.sin(t2)*Math.cos(i2),C.position.y+Math.sin(i2),C.position.z+Math.cos(t2)*Math.cos(i2));
 laser.visible=punto_.visible=apunta;if(marca>0)marca--;cruz.style.color=marca?'#ff2a2a':'#fff';cruz.textContent=marca?'✕':apunta?'+':'○';
 if(apunta){const fin=impacto(0).punto,ini=new THREE.Vector3(p.x+rx*2.4,alturaTerreno(p.x,p.y)+salto+6.5,p.y+rz*2.4);
  laser.scale.z=ini.distanceTo(fin);laser.position.copy(ini).lerp(fin,.5);laser.lookAt(fin);punto_.position.copy(fin);punto_.scale.setScalar(.45)}
 
 heroe.rotation.y=th;andar(heroe,p.x!=ax||p.y!=ay?anda*.35:0);ax=p.x;ay=p.y;
 if(apunta||cadera>0)heroe.userData.ext[3].rotation.x=apunta?-1.55:-1,heroe.userData.ext[3].userData.art.rotation.x=apunta?0:-.55;
 heroe.position.set(p.x,modo==1?p.alt:alturaTerreno(p.x,p.y)+salto,p.y);
 const hay=new Set([...z,...balas,...cajas,...civ]);for(const [o,m] of vivos)if(!hay.has(o)){S.remove(m);vivos.delete(o)}
 sincronizar(z,e=>{const m=persona(['#5b4a3a','#56606b','#6b3f3f'][z.indexOf(e)%3],'#8fae6a',true);m.userData.zombi=e;return m},(e,m)=>{
  const x=m.userData.ext,rumbo=Math.atan2(p.x-e.x,p.y-e.y),v=Math.sin(t/7+e.v*9)*.4,arrastra=e.sin[0]&&e.sin[2];
  x.forEach((g,i)=>g.visible=!e.sin[i]);m.scale.setScalar(e.golpe>8?ESCALA_PERSONA*1.12:ESCALA_PERSONA);m.rotation.y=rumbo;m.rotation.x=arrastra?1.5:e.golpe>0?-e.golpe*.03:0;
  if(arrastra){m.position.set(e.x-Math.sin(rumbo)*7,alturaTerreno(e.x,e.y)+1.6,e.y-Math.cos(rumbo)*7);x[1].rotation.x=-2.8+v;x[3].rotation.x=-2.8-v}
  else{if(e.ataca>0){e.ataca--;x[1].rotation.x=x[3].rotation.x=-1.9+Math.sin(t*.8)*.5}else{x[1].rotation.x=-1.52;x[3].rotation.x=-1.28}m.position.set(e.x,alturaTerreno(e.x,e.y)+Math.abs(Math.sin(t/8+e.v*9)),e.y);x[0].rotation.x=v;x[2].rotation.x=-v;const c=Math.cos(t/7+e.v*9);x[0].userData.art.rotation.x=.15+Math.max(0,-c)*.7;x[2].userData.art.rotation.x=.15+Math.max(0,c)*.7}});
 sincronizar(civ,q=>{const m=persona(['#2e86c1','#f4d03f','#8e44ad','#ffffff','#e67e22','#16a085'][civ.indexOf(q)%6],'#b98260');m.userData.zombi=q;return m},(q,m)=>{m.position.set(q.x,alturaTerreno(q.x,q.y),q.y);m.rotation.y=q.r;andar(m,t*.45+q.x)});
 sincronizar(balas,()=>{const g=new THREE.Group(),cobre=new THREE.MeshBasicMaterial({color:'#e8a84a'});
  const cuerpo=new THREE.Mesh(new THREE.CylinderGeometry(.28,.28,1.3,10),cobre),punta_=new THREE.Mesh(new THREE.ConeGeometry(.28,.7,10),cobre),estela=new THREE.Mesh(new THREE.CylinderGeometry(.08,.02,5,6),new THREE.MeshBasicMaterial({color:'#fff3c0',transparent:true,opacity:.6}));
  cuerpo.rotation.x=punta_.rotation.x=estela.rotation.x=Math.PI/2;punta_.position.z=1;estela.position.z=-3.1;
  const chispa=new THREE.Mesh(new THREE.SphereGeometry(.7,8,6),new THREE.MeshBasicMaterial({color:'#ffd35a'}));g.add(cuerpo,punta_,estela,chispa);S.add(g);return g},
 (b,m)=>{const fin=new THREE.Vector3(b.x,b.alt,b.y),f=Math.min(1,(14-b.n)/9);m.position.copy(b.de).lerp(fin,f);if(f<1)m.lookAt(fin);
  m.children.forEach((c,i)=>c.visible=i<3?f<1:f>=1);m.children[3].material.color.set(b.sangre?'#c00000':'#ffd35a');m.children[3].scale.setScalar(b.sangre?1+(14-b.n)/6:Math.max(.2,b.n/5))});
 sincronizar(cajas,o=>caj(o.tipo=='m'?'#ffd000':'#d62f2f',6,6,6,0,0,0),(o,m)=>{m.position.set(o.x,alturaTerreno(o.x,o.y)+5,o.y);m.rotation.y=t/30});
 const obj=capitulos[cap]?capitulos[cap][0]:5,l=lugares[obj],a=Math.atan2(l[2]-p.y,l[1]-p.x);
 anillos.forEach((r,i)=>r.material=M(i==obj?'#ffd000':'#e8dcc0'));
 flecha.scale.setScalar(.35);flecha.position.set(p.x+Math.cos(a)*18,alturaTerreno(p.x+Math.cos(a)*18,p.y+Math.sin(a)*18)+3,p.y+Math.sin(a)*18);flecha.rotation.y=Math.atan2(l[1]-p.x,l[2]-p.y);
 heroe.visible=modo!=2;alto.visible=modo!=1;S.children.forEach(o=>{if(o.isSprite)o.visible=modo!=2});
 if(modo==1){const [cx,cz]=mundo(60,10);C.position.set(cx,p.alt+70,cz);C.lookAt(p.x,p.alt+8,p.y);laser.visible=punto_.visible=false}
 alzar=modo==2?Math.max(0,Math.min(1,alzar+(apunta?.07:-.09))):0;const suave=alzar*alzar*(3-2*alzar),golpe=Math.max(0,(recarga-30)/15),cerrojo=recarga>6&&recarga<30?Math.sin((30-recarga)/24*Math.PI):0;
 rifle.visible=modo==2&&suave<.93;mirilla.style.display=modo==2&&suave>=.93?'block':'none';mirilla.style.transform='translateY('+(-golpe*30)+'px)';
 rifle.position.set(2.4*(1-suave),-2.2+1.15*suave-golpe*.2,-6.5+1.8*suave+golpe);rifle.rotation.set(golpe*.18,.13*(1-suave),-.25*cerrojo);manija.position.z=.6+cerrojo*.9;
 const fov=55-39*suave;if(C.fov!=fov){C.fov=fov;C.updateProjectionMatrix()}
 if(modo==2){const [cx,cz]=mundo(-33,105),base=alturaTerreno(cx,cz);C.position.set(cx,base+148,cz);C.lookAt(cx+Math.sin(th)*Math.cos(incl),base+148+Math.sin(incl),cz+Math.cos(th)*Math.cos(incl));laser.visible=punto_.visible=false;cruz.textContent=alzar>.1?'':'+'}
 sube_.hidden=!(modo==2||(modo==0&&alPie()));sube_.textContent=modo==2?'Bajar (E)':'Subir al campanario (E)';
 sol.target.position.set(p.x,alturaTerreno(p.x,p.y),p.y);sol.position.set(p.x-220,alturaTerreno(p.x,p.y)+135,p.y-240);cielo.position.copy(C.position);
 efectos();R.render(S,C);
 hud.textContent=(avisoT>0?aviso+'   ':'')+'Salud '+Math.max(0,p.h|0)+'   Munición '+p.m+'   Objetivo: '+l[0]+' ('+(Math.hypot(l[1]-p.x,l[2]-p.y)/5|0)+' m)';if(modo==2)hud.textContent=(avisoT>0?aviso+'   ':'')+'Rifle '+balasR+'   Civiles en la plaza '+civ.length+'   A salvo '+salvados}
