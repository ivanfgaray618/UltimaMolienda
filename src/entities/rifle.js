let alzar=0;const rifle=new THREE.Group();S.add(C);C.add(rifle);
function tuboR(col,r,l,x,y,z){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,l,12),M(col));m.rotation.x=Math.PI/2;m.position.set(x,y,z);rifle.add(m);return m}
tuboR('#2b2d30',.16,5,0,.1,-2.6);tuboR('#1c1e21',.24,.6,0,.1,-5);tuboR('#3a3d42',.3,2.2,0,0,0);
caj('#6b4024',.6,.55,2.4,0,-.35,-.9,rifle);caj('#5a341c',.6,1,2,0,-.45,2,rifle);caj('#2b2d30',.3,.8,.5,0,-.8,.3,rifle);
tuboR('#17181a',.32,2.2,0,.75,-.3);tuboR('#17181a',.45,.5,0,.75,-1.5);tuboR('#17181a',.42,.4,0,.75,.9);
for(const z of[-.8,.3])caj('#2b2d30',.2,.4,.2,0,.4,z,rifle);
const manija=new THREE.Group();manija.position.set(.4,.1,.6);rifle.add(manija);caj('#8d9298',.6,.12,.12,.2,0,0,manija);caj('#8d9298',.28,.28,.28,.55,-.05,0,manija);
const mirilla=document.createElement('div');mirilla.style.cssText='position:absolute;inset:0;display:none;pointer-events:none;overflow:hidden';
mirilla.innerHTML='<div style="position:absolute;left:50%;top:50%;width:72vmin;height:72vmin;transform:translate(-50%,-50%);border-radius:50%;box-shadow:0 0 0 200vmax #000;border:3px solid #222"><i style="position:absolute;left:0;right:0;top:50%;height:1px;background:#000"></i><i style="position:absolute;top:0;bottom:0;left:50%;width:1px;background:#000"></i><i style="position:absolute;left:calc(50% - 2px);top:calc(50% - 2px);width:5px;height:5px;border-radius:50%;background:#e00"></i></div>';
document.getElementById('j').insertBefore?document.getElementById('j').insertBefore(mirilla,hud):document.getElementById('j').append(mirilla);
S.traverse(n=>{if(n.isMesh&&n.material.isMeshLambertMaterial){n.receiveShadow=true;n.castShadow=n!==pasto}});
C.traverse(n=>{n.castShadow=n.receiveShadow=false});
