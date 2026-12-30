/* Rifle en primera persona del campanario */
let alzar=0;const rifle=new THREE.Group();S.add(C);C.add(rifle);
{const a=new Molde(),b=new Molde(),X={rx:Math.PI/2};
 a.cil('#33383d',.13,.19,5.4,0,.1,-2.8,X).cil('#1c1e21',.24,.24,.7,0,.1,-5.6,X).caja('#454b51',.52,.6,2.3,0,.08,0,{b:.14}).caja('#24282c',.34,.8,.55,0,-.62,.1,{b:.1}).toro('#24282c',.32,.05,0,-.5,.95,{ry:Math.PI/2});for(let i=0;i<4;i++)a.toro('#0f1012',.25,.03,0,.1,-5.35-i*.14,{s:14});
 a.cil('#1b1d20',.3,.3,2.6,0,.78,-.2,{...X,s:20}).torno('#1b1d20',[[.3,0],[.47,.45],[.49,.95],[.43,.95]],0,.78,-1.45,{rx:-Math.PI/2,s:20}).torno('#1b1d20',[[.3,0],[.42,.35],[.42,.8],[.36,.8]],0,.78,1.05,{rx:Math.PI/2,s:20}).cil('#1b1d20',.17,.19,.35,0,1.17,-.2).cil('#1b1d20',.17,.19,.35,.4,.78,-.2,{rz:Math.PI/2}).cil('#456fa8',.42,.42,.03,0,.78,-2.36,X);
 for(const z_ of[-.85,.45])a.caja('#24282c',.42,.42,.26,0,.42,z_,{b:.08});
 b.caja('#6b3a1e',.62,.55,4,0,-.28,-1.7,{b:.2}).caja('#6b3a1e',.56,.9,1.3,0,-.55,1.25,{rx:.45,b:.22}).caja('#6b3a1e',.62,1.15,2.3,0,-.72,2.7,{rx:.1,b:.24}).caja('#1d130c',.64,1.2,.2,0,-.84,3.9,{rx:.1,b:.06});
 rifle.add(new THREE.Mesh(a.geo(),matMetal),new THREE.Mesh(b.geo(),matMate))}
const manija=new THREE.Group();manija.position.set(.4,.1,.6);rifle.add(manija);manija.add(new THREE.Mesh(new Molde().barra('#b4bac0',.07,[-.2,0,0],[.5,-.12,0]).esf('#d0d5da',.17,.17,.17,.58,-.14,0).geo(),matMetal));
const mirilla=document.createElement('div');mirilla.style.cssText='position:absolute;inset:0;display:none;pointer-events:none;overflow:hidden';
mirilla.innerHTML='<div style="position:absolute;left:50%;top:50%;width:72vmin;height:72vmin;transform:translate(-50%,-50%);border-radius:50%;box-shadow:0 0 0 200vmax #000,inset 0 0 60px 20px #000c;border:3px solid #222"><i style="position:absolute;left:0;right:0;top:50%;height:1px;background:#000"></i><i style="position:absolute;top:0;bottom:0;left:50%;width:1px;background:#000"></i><i style="position:absolute;left:calc(50% - 2px);top:calc(50% - 2px);width:5px;height:5px;border-radius:50%;background:#e00"></i></div>';
document.getElementById('j').insertBefore(mirilla,hud);
C.traverse(n=>{n.castShadow=n.receiveShadow=false});
