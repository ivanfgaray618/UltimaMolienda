let marca=0;
function herir(e){chispas(e.x,e.sin[0]&&e.sin[2]?2:8,e.y);marca=12;e.golpe=14;const d=Math.hypot(e.x-p.x,e.y-p.y)||1;mover(e,(e.x-p.x)/d*3,(e.y-p.y)/d*3)}
function disparar(){if(recarga>0||p.m<1)return;p.m--;recarga=32;
 const r=impacto(apunta?(anda!=antes?.022:.004):.05),e=r.e;aviso='¡Descachado!';avisoT=45;
 if(e&&e.civil){civ=civ.filter(q=>q!==e);aviso='¡Le diste a un civil!'}
 else if(e){if(r.parte=='cabeza'){e.h=0;aviso='¡En la cabeza!'}
  else if(r.parte=='brazo'||r.parte=='pierna'){e.sin[r.limbo]=true;e.h-=1;aviso=r.parte=='brazo'?'Le volaste un brazo':'Le volaste una pierna'}
  else{e.h-=2;aviso='Al cuerpo'}
  herir(e);if(e.h<=0&&r.parte!='cabeza')aviso='¡Abatido!';balas[balas.length]={x:r.punto.x,y:r.punto.z,alt:r.punto.y,n:14,sangre:true,de:r.punto}}
 balas.push({x:r.punto.x,y:r.punto.z,alt:r.punto.y,n:14,de:modo==2?C.position.clone().add(new THREE.Vector3(0,-1.5,0)):new THREE.Vector3(p.x-Math.cos(th)*2.4,alturaTerreno(p.x,p.y)+salto+6.5,p.y+Math.sin(th)*2.4)});incl=Math.min(.35,incl+.022)}
