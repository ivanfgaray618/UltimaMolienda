/* Interiores de la terminal de Flota Águila y del trapiche: los volúmenes que no salen del mapa ni de los frentes del parque */
{const volumen=({x,z,r,base,w,d,h,col,u=0,uso,n=0,sala,techo=18,zoc,zh=12,puerta='#28704f',teja})=>{const L=nuevoLocal({x,z,r,base,w,d,piso:2.2,alto:h+(teja?1:0),techo,tipo:uso,puertas:[{x:u,z:-1,w:9,h:14,c:puerta}],perfil:teja?(a,v)=>h+10*(1-Math.abs(v+d/2)/(d/2)):null}),g=new THREE.Group(),o=obra(),mu=new Molde();
  cascara(o.e,L,{col,h,sala,huecos:[[u,9,15]],m2:mu,suelo:'#a8a49a',dentro:'#e6e0d2'});amoblar(mu,L,uso,n);
  if(zoc){for(const [a,,q] of pedazos(-w/2-.6,w/2+.6,0,1,[[u,9]]))o.e.caja(zoc,q,zh,1,a,zh/2,.3,{b:.1});for(const s of[-1,1])o.e.caja(zoc,1,zh,d+1,s*(w/2+.3),zh/2,-d/2,{b:.1});o.e.caja(zoc,w+1.2,zh,1,0,zh/2,-d-.3,{b:.1})}
  for(const s of[-1,1])o.e.caja('#d9d4c8',1,15.6,1.6,u+s*5,7.8,.4,{b:.1});o.e.caja('#d9d4c8',11,1.2,1.8,u,16,.4,{b:.1}).caja('#8f8d88',11,1.4,4,u,.7,1.6,{b:.1});
  for(let a=-w/2+9;a<w/2-5;a+=13)if(Math.abs(a-u)>8||h>40)for(let y=Math.abs(a-u)>8?20:32;y<h-8;y+=15)o.u.caja('#6a4a2c',7.4,9.4,1,a,y+4,.2,{b:.12}).bloque((a*7+y|0)%5==0?'#ffb860':'#1f2c33',6.2,8.2,1.3,a,y+4,.3,{ru:.12,luz:(a*7+y|0)%5==0?1.1:0});
  if(teja)for(const s of[-1,1]){const l=Math.hypot(d/2+4,10),a=Math.atan2(10,d/2+4);o.t.caja('#a5472c',w+8,1,l,0,h+5,-d/2+s*(d/4+1),{rx:s*a,b:.2})}
  montarObra(o,g);const s=new THREE.Mesh(mu.geo(),matSala);s.receiveShadow=true;g.add(s);g.position.set(x,0,z);g.rotation.y=r;S.add(g);apoyarEnTerreno(g,...base);return L};
 /* la terminal está en espejo dentro de su grupo: (x,z) del plano a coordenadas del mundo */
 const F=flota.position,q_=flota.rotation.y,c=Math.cos(q_),s=Math.sin(q_),mundo=(x,z)=>[F.x-x*c+z*s,F.z+x*s+z*c],base=[F.x,F.z];
 {const [x,z]=mundo(-49,13);volumen({x,z,r:q_+Math.PI,base,w:76,d:82,h:62,col:'#eeeae1',u:27,uso:'oficina',n:3,sala:[-30,36.4,-44],zoc:'#454640'})}
 {const [x,z]=mundo(72,13);volumen({x,z,r:q_+Math.PI,base,w:40,d:82,h:62,col:'#eeeae1',u:9,uso:'cafe',n:5,sala:[-4.4,18.4,-36],zoc:'#454640'})}
 /* el bus parado y el muro verde también son macizos */for(const [x,z,w,d] of[[33,8,25,45],[62,8,3,12]]){const [a,b]=mundo(x,z);obstaculo({x:a,z:b,r:q_,w,d})}
 for(const x of[-10,58])for(const z of[-54,-40]){const [a,b]=mundo(x,z);obstaculo({x:a,z:b,r:q_,w:7,d:7})}
 /* trapiche: la puerta mira hacia las pailas */{const [,tx,tz]=lugares[3];volumen({x:tx+58,z:tz,r:-Math.PI/2,base:[tx+58,tz],w:70,d:45,h:33,col:'#a0522d',u:0,uso:'bodega',n:7,sala:[-30,30,-34],puerta:'#4a2a16',teja:true})}}
