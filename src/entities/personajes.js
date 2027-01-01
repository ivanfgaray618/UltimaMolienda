/* Personajes: esqueleto de 16 huesos y una sola malla con pesos (skinning); piel y ropa esculpidas (ver core/escultor.js).
   Medidas locales: 55 unidades de alto. +z es el frente y la derecha del personaje es −x. */
const ESCALA_PERSONA=.17;
const formas={},geosCuerpo={};let calidadCuerpo=1;/* Presupuesto: 20.000 a 50.000 triángulos por personaje. Cabeza y manos se llevan la parte más fina. */
const DET_HEROE=.5,DET_GENTE=.5,DET_Z=.31;
const BASE_PERSONA={sexo:'h',ancho:1,talla:1,rostro:0,peinado:'corto',barba:'no',prenda:'camisa',patron:'liso',corte:'largo',gorro:'no',mochila:'no',guante:false,zombi:false,gordo:1,casco:false,descalzo:false,calzado:'bota',gafas:'no',reloj:'no',manilla:false,cadena:false,abrigo:'no',aretes:'no',cara:'no',tatuaje:'no',bolso:'no',caraC:'#1c1e22',bolsoC:'#5a3018',det:.5,
 piel:'#b98260',pelo:'#1c130d',ojos:'#3a2416',camisa:'#b8402c',camisa2:'#e8dfc8',pantalon:'#2f3a4a',bota:'#3a2a1e',gorroC:'#e4d3a4',mochilaC:'#5a4a30',abrigoC:'#8a3a2a',acento:'#c8202a'};
/* Proporciones: cadera a 25 de 53 (piernas largas, torso corto). Ellas llevan hombros más estrechos, cintura marcada y cadera más ancha. */
const CADERA_Y=25,ESTIRA_TORSO=.92,medidas=o=>{const F=o.sexo=='m',a=o.ancho*(o.gordo>1?1.12:1)*(o.zombi&&!(o.gordo>1)?.93:1);return{F,a,hombro:(F?5.2:6.85)*a,cadera:(F?3.02:2.75)*Math.sqrt(a),br:(F?.76:1)*Math.sqrt(a)*(o.zombi&&!(o.gordo>1)?.86:1)}};
/* --- Torso --- */
function cuerpoTorso(o){const {F,a,hombro:H}=medidas(o),c=new Arcilla(),g=o.gordo;
 const zf=o.zombi&&!(g>1);
 if(F){/* pelvis ancha, glúteos redondos, cintura estrecha y caja torácica más corta */c.elip('piel',0,-1.9,-.1,5.35*a,4,3.25*a).par(s=>c.elip('piel',s*2.3,-2.3,-1.7,2.6,2.7,2.3,{k:1}).elip('piel',s*3.5*a,-2.4,0,2*a,3.4,2.4*a,{k:1.8}));
  c.elip('piel',0,5.4,.05,3.5*a*g,5.6,2.6*a*g*g,{k:3.4}).elip('piel',0,11.5,-.2,4.25*a,5.2,3*a,{k:2})}
 else{c.elip('piel',0,-.7,-.1,4.95*a,3.7,3.25*a).par(s=>c.elip('piel',s*2.1,-1.5,-1.6,2.35,2.5,2.1,{k:1}));
  c.elip('piel',0,5,.05,(zf?4:4.4)*a*g,5.2,(zf?2.45:2.85)*a*g*g,{k:2.2}).elip('piel',0,11.2,-.15,5.7*a,6,3.45*a,{k:2.2}).par(s=>c.elip('piel',s*4.2*a,10.6,-1,1.9*a,4.6,2.2*a,{k:1.6}))}
 c.cap('piel',[-H*.86,F?15.7:15.9,-.4],[H*.86,F?15.7:15.9,-.4],F?1.5:2.15,undefined,{k:F?1.5:1.7});
 if(F)c.par(s=>c.elip('piel',s*1.98*a,11.5,2.15*a,2.02,1.95,1.75,{k:.85}).elip('piel',s*1.9*a,13.2,1.5*a,1.7,2,1.3,{k:1.2}));else c.par(s=>c.elip('piel',s*2.35*a,13,1.85,2.7*a,1.9,1.35,{k:1}));
 c.par(s=>c.cap('piel',[s*.9,19.2,-.8],[s*H*.75,16.6,-.6],1.05,1.3,{k:1.4}).elip('piel',s*2.6*a,12.5,-2,2.5*a,3.6,1.4,{k:1}));
 c.cap('piel',[0,16.5,-.7],[0,22,-.35],F?1.3:1.95,F?1.24:1.8,{k:F?1.1:1.3}).par(s=>c.cap('piel',[s*.5,17.4,.9],[s*(F?3.4:4)*a,17.5,.5],.32,.28,{k:.7}));if(g>1)c.elip('piel',0,4.2,2.2,4.4,4,3.2,{k:2});return c}
const pliegue=(x,y,z)=>.13*Math.sin(y*1.55+Math.sin(x*.8+z*.5)*1.6)*Math.max(0,1-Math.abs(y-3.5)/6)+.07*Math.sin(x*1.3-y*.9+z*1.1);
function formaTorso(o){const f=new Forma(o.det),c=cuerpoTorso(o),{F,a,hombro:H}=medidas(o),zb=o.zombi,L=11,cj=[-L*a,F?-6.4:-4.6,-7,L*a,22.4,7.5],bol=(x,y,z,X,Y,Z,r)=>Math.hypot(x-X,y-Y,z-Z)-r;
 const sangre=(x,y,z)=>zb&&Math.sin(x*1.1+1)*Math.sin(y*.8)*Math.cos(z*.9+x*.4)>.42?'sangre':null;
 /* piel visible: cuello, escote y brazos según la prenda; en los infectados, todo lo que asoma por los rotos */
 const alto=zb?-9:o.prenda=='esqueleto'?9.5:15.2,piel=prenda(c,'piel',0,(x,y,z)=>alto-y);if(zb)piel.pintar(sangre);
 if(zb)piel.pintar((x,y,z)=>{const h=Math.min(Math.abs(Math.hypot(x-2.6,(y-7.5)*.8,z-3)-.7),Math.abs(Math.hypot(x+3.4,(y-13)*.7,z-3)-.9));return h<.5+Math.sin(x*5+y*4)*.25?'sangre':null});
 f.esculpe(piel,cj,.36,{tono:F?null:(x,y,z)=>1});
 /* pantalón, cinturón y hebilla */
 const pel=prenda(c,'pantalon',.38,(x,y,z)=>Math.max(y-1,(F?-6.2:-4.4)-y));f.esculpe(pel,cj,.36);
 if(/deportivo|jogger|falda/.test(o.corte))f.esculpe(prenda(c,'pantalon',.6,(x,y,z)=>Math.abs(y-.75)-.72),cj,.3,{tono:()=>.85});else f.esculpe(prenda(c,'cuero',.62,(x,y,z)=>Math.abs(y-.75)-.72),cj,.3).pieza('metal',m=>m.caja('#fff',1.9,1.5,.5,0,.75,3.75*a*(o.gordo>1?1.3:1),{b:.22}));
  const roto=(x,y,z)=>zb?Math.max(1.35-Math.hypot(x-2.6,(y-7.5)*.8,z-3),1.6-Math.hypot(x+3.4,(y-13)*.7,z-3),1.5-Math.hypot(x+1,y-5,z+3.4)):-9,dob=(x,y)=>zb?-1.2+Math.sin(x*2.1)*.9+Math.sin(x*5.3)*.4:0;
 if(o.prenda=='esqueleto'){const s=prenda(c,'camisa',(x,y,z)=>.34+pliegue(x,y,z)*.6,(x,y,z)=>Math.max(1.3+dob(x,y)-y,-bol(x,y,z,0,20.2,2.2,4.6),(F?3.1:3.5)-Math.hypot(Math.abs(x)-H*1.02,(y-15.6)*.72,z*.55),roto(x,y,z)));if(zb)s.pintar(sangre);f.esculpe(s,cj,.33)}
 else if(o.prenda=='chaqueta'){
  f.esculpe(prenda(c,'interior',(x,y,z)=>.28+pliegue(x,y,z)*.4,(x,y,z)=>Math.max(1.2-y,-bol(x,y,z,0,20.4,.7,3),-z-1,Math.abs(x)-3.4)),cj,.36);
  const ab=(x,y)=>1.15+Math.max(0,y-10)*.13+Math.max(0,3-y)*.12,j_=prenda(c,'camisa',(x,y,z)=>(F?.55:.8)+pliegue(x,y,z)*(F?.9:1.25)+suave01(1.5,-2,y)*.5,(x,y,z)=>Math.max(-2.2-y,y-17.9,z>0?ab(x,y)-Math.abs(x):-9,roto(x,y,z)));
  j_.pintar((x,y,z)=>z>0&&Math.abs(x)<ab(x,y)+.35?'camisa2':y<-1.6?'camisa2':null);f.esculpe(j_,cj,.33);
  const cu=new Arcilla();cu.d=(x,y,z)=>{const r=Math.hypot(x,(z+.35)*.95),t_=2.55+(y-17)*.12;return tope(Math.max(Math.abs(r-t_)-.32,Math.abs(y-18.3)-1.35),z>0?1.3-Math.abs(x):-9,.2)};cu.ranura=()=>nR.camisa;f.esculpe(cu,[-4,16.4,-4.2,4,20.2,4],.24);
  for(const s of[-1,1])f.pieza('camisa',m=>m.caja('#fff',2.6,2.3,.42,s*3.4*a,12.6,4.35*a-.35,{b:.18,ry:s*.42}).caja('#fff',2.7,.7,.5,s*3.4*a,13.9,4.4*a-.35,{b:.16,ry:s*.42}),.9)}
 else if(o.prenda=='chaleco'){/* chaleco acolchado sobre camiseta */
  f.esculpe(prenda(c,'interior',(x,y,z)=>.3+pliegue(x,y,z)*.4,(x,y,z)=>Math.max(.4-y,-bol(x,y,z,0,20.2,.55,2.85),roto(x,y,z))),cj,.34);
  const ab=(x,y)=>.5+Math.max(0,y-11)*.16,ch=prenda(c,'camisa',(x,y,z)=>.75+.42*Math.abs(Math.sin((y+1)*1.12)),(x,y,z)=>Math.max(.2-y,-bol(x,y,z,0,20.3,.6,3),(F?3.3:3.7)-Math.hypot(Math.abs(x)-H*1.03,(y-15.2)*.7,z*.55),z>0?ab(x,y)-Math.abs(x):-9));f.esculpe(ch,cj,.3);
  const cu=new Arcilla();cu.d=(x,y,z)=>{const r=Math.hypot(x,(z+.35)*.95),t_=2.75+(y-17)*.1;return tope(Math.max(Math.abs(r-t_)-.36,Math.abs(y-18)-1.2),z>0?.9-Math.abs(x):-9,.2)};cu.ranura=()=>nR.camisa;f.esculpe(cu,[-4,16,-4.2,4,20,4],.24)}
 else if(o.prenda=='sudadera'){/* buzo con capota y bolsillo canguro */const b_=prenda(c,'camisa',(x,y,z)=>(F?.5:.72)+pliegue(x,y,z)*1.1+suave01(1,-1.5,y)*.35,(x,y,z)=>Math.max(-2-y,-bol(x,y,z,0,20.2,.55,2.7),roto(x,y,z)));b_.pintar((x,y,z)=>y<-1.2?'camisa2':null);f.esculpe(b_,cj,.33);
  const ca=new Arcilla().elip('camisa',0,16.9,-3.6,3.7,2.5,1.9,{r:[.35,0,0]}).elip('camisa',0,18.4,-3.4,2.4,1.5,1.5,{k:.8});ca.par(s=>ca.cap('camisa',[s*2.6,18,-2],[s*1.3,15.6,2.9*a],.75,.5,{k:.8}));f.esculpe(ca,[-5.5,12.5,-7,5.5,21,5],.27);
  f.esculpe(prenda(c,'camisa',1.15,(x,y,z)=>Math.max(Math.abs(x)-3.3+Math.max(0,y-3.5)*.45,y-6.6,1.4-y,-z)),cj,.3,{tono:()=>.93});for(const s of[-1,1])f.pieza('blanco',m=>m.barra('#fff',.13,[s*.8,16.1,3.1*a],[s*.95,12,4.15*a],{s:6}))}
 else{const gua=o.prenda=='guayabera',manga=o.prenda=='camisa'||o.prenda=='polo'||gua,dep=o.prenda=='deportiva',cuello=manga||dep?2.35:F?3.2:2.85,cam=prenda(c,'camisa',(x,y,z)=>(F?.27:.42)+pliegue(x,y,z)*(F?.7:1)+(y<0?.18*-y*.25:0),(x,y,z)=>Math.max((zb?.4+dob(x,y):.5)-y,-bol(x,y,z,0,20.2,.55,cuello),roto(x,y,z)));
  if(dep)cam.pintar((x,y,z)=>{const ax=Math.abs(x),ra=ax-(H*.98-(17.6-y)*.0-Math.max(0,y-11)*.52);if(z>0&&ax<.16&&y>12.6)return'negro';if(Math.abs(ra)<.17&&y>11)return'camisa2';return y<11.4&&ax>H*.62+Math.abs(z)*.1?'camisa2':null});
  if(o.patron=='cuadros')cam.pintar((x,y,z)=>{const u=Math.atan2(x,z)*4.4,p_=((u%2.2)+2.2)%2.2<.62,q=((y%2.4)+2.4)%2.4<.68;return p_!=q?'camisa2':p_&&q?'interior':null});else if(o.patron=='rayas')cam.pintar((x,y,z)=>((y%2.6)+2.6)%2.6<.9?'camisa2':null);
  if(gua)cam.pintar((x,y,z)=>Math.abs(Math.abs(x)-2.7*a)<.55&&Math.sin(x*14)>.1?'camisa2':null);if(zb)cam.pintar(sangre);f.esculpe(cam,cj,.33);
  if(gua&&!zb){const zf=y=>{let z=6;while(z>0&&c.d(0,y,z)>.55)z-=.1;return z};for(const s of[-1,1])f.pieza('camisa',m=>m.caja('#fff',2.4,2.4,.3,s*2.7*a,4.2,zf(4.2)-.35,{b:.12,ry:s*.3}).caja('#fff',2.5,.6,.36,s*2.7*a,5.2,zf(5.2)-.33,{b:.1,ry:s*.3}),.86)}
  if(dep){/* cuello alto con cremallera */const cu=new Arcilla();cu.d=(x,y,z)=>{const r=Math.hypot(x,(z+.35)*.96),t_=2.3+(18.9-y)*.2;return Math.max(tope(Math.abs(r-t_)-.24,Math.abs(y-18.3)-1.25,.15),z>0?.1+(y-17.6)*.28-Math.abs(x):-9)};cu.ranura=(x,y,z)=>y>19.2?nR.camisa2:nR.camisa;f.esculpe(cu,[-4,16.6,-4.2,4,20.2,4],.2);const zf=y=>{let z=6;while(z>0&&c.d(0,y,z)>.55)z-=.1;return z};f.pieza('metal',m=>m.caja('#fff',.3,.7,.16,0,12.5,zf(12.5)+.06,{b:.05})).pieza('blanco',m=>m.caja('#fff',.9,.3,.08,2.6*a,13.6,zf(13.6)-.28,{b:.02,ry:.3}))}
  else if(manga){const cu=new Arcilla();cu.d=(x,y,z)=>{const r=Math.hypot(x,(z+.35)*.97),t_=2.5+(18.9-y)*.42;return tope(Math.max(Math.abs(r-t_)-.2,Math.abs(y-18.1)-.95),z>0?.35+(18.9-y)*.42-Math.abs(x):-9,.12)};cu.ranura=()=>nR.camisa;f.esculpe(cu,[-4,16.6,-4.2,4,19.6,4],.2);
   if(!zb){const zf=y=>{let z=6;while(z>0&&c.d(0,y,z)>.55)z-=.1;return z};for(let i=o.prenda=='polo'?3:0;i<5;i++)f.pieza('blanco',m=>m.cil('#fff',.27,.27,.22,.12,3+i*2.9,zf(3+i*2.9)+.05,{rx:Math.PI/2,s:10}),.85);f.pieza('camisa',m=>m.caja('#fff',2.3,2.2,.3,-2.7*a,12.7,zf(12.7)-.15,{b:.12,ry:-.25}),.85)}}
  else{const rb=prenda(c,'camisa',.6,(x,y,z)=>Math.abs(bol(x,y,z,0,20.2,.55,cuello+.1))-.24);f.esculpe(rb,[-5,14,-5,5,20.5,6],.24,{tono:()=>.86})}}
 if(o.prenda=='overol'){/* peto y tirantes de la tela del pantalón */f.esculpe(prenda(c,'pantalon',.72,(x,y,z)=>Math.max(.4-y,z>0?Math.max(y-12.6,Math.abs(x)-3.5*a+Math.max(0,y-6)*.12):Math.max(y-7+Math.abs(x)*.5,-9))),cj,.3).esculpe(prenda(c,'pantalon',.82,(x,y,z)=>Math.max(Math.abs(Math.abs(x)-(z>0?2.7*a:2.7*a-Math.max(0,16-y)*.18))-.55,(z>0?11.6:5)-y)),cj,.28,{tono:()=>.9});for(const s of[-1,1])f.pieza('metal',m=>{let z=6;while(z>0&&c.d(s*2.7*a,11.9,z)>.95)z-=.1;m.cil('#fff',.36,.36,.18,s*2.7*a,11.9,z,{rx:Math.PI/2,s:12})});f.pieza('pantalon',m=>{let z=6;while(z>0&&c.d(0,9,z)>.8)z-=.1;m.caja('#fff',3,2.4,.24,0,9,z,{b:.1})},.86)}
 if(o.bolso!='no'){const gr=/chaqueta|chaleco|sudadera/.test(o.prenda)?1.45:.95;
  if(o.bolso=='canguro'){let z=7;while(z>0&&c.d(1.4,.9,z)>.8)z-=.1;f.esculpe(prenda(c,'bolso2',gr,(x,y,z)=>Math.abs(y-.9)-.5),cj,.28).esculpe(new Arcilla().caja('bolso',1.4,.6,z+.9,5.6,3.2,2,.8),[-2.5,-2,z-1,5,3,z+3],.24).pieza('metal',m=>m.barra('#fff',.09,[-.8,1.3,z+1.98],[3.6,1.3,z+1.98],{s:5}))}
  else{const pl=(x,y)=>(x+4.6*a-(y+1)*.56*a)*.87,car=o.bolso=='carriel';f.esculpe(prenda(c,'bolso2',gr,(x,y,z)=>Math.max(Math.abs(pl(x,y))-.42,-1-y)),cj,.28);const X=-5.5*a,Z=2.6;f.esculpe(new Arcilla().caja('bolso2',X,-2.6,Z,2.2,4.6,4.4,.5).caja('bolso',X-.35,-1.6,Z,2.2,3.2,4.7,.6,{k:.1}),[X-2.2,-5.6,Z-3.2,X+2,.8,Z+3.2],.24);f.pieza(car?'metal':'blanco',m=>{m.caja('#fff',.18,.8,.9,X-1.5,-2.9,Z,{b:.06});if(car)for(let i=0;i<5;i++)m.esf('#fff',.16,.16,.16,X-1.44,-1.1,Z-1.6+i*.8,{s:6})})}}
 if(o.cadena)f.esculpe(prenda(c,'oro',o.prenda=='esqueleto'?.14:.5,(x,y,z)=>Math.max(Math.abs(bol(x,y,z,0,20.6,.2,3.25))-.15  ,z>-1?-9:0,/deportiva|sudadera/.test(o.prenda)?Math.abs(x)-1.2:-9)),[-5,14,-5,5,20.5,6],.2);
 if(o.abrigo=='bufanda')f.esculpe(new Arcilla().cap('acento',[-2,18,.2],[2,18,.2],1.5,undefined,{k:.8}).par(()=>{}).elip('acento',0,18,1.2,2.9,1.35,2.5,{k:.8}).elip('acento',0,18.4,-1.4,2.9,1.4,2.4,{k:.9}),[-5,15.5,-5,5,20.6,5],.26);
 if(o.corte=='deportivo'){const zf=y=>{let z=6;while(z>0&&c.d(0,y,z)>.6)z-=.1;return z};for(const s of[-1,1])f.pieza('acento',m=>m.barra('#fff',.14,[s*.25,.9,zf(.9)+.12],[s*.75,-2.4,zf(-1)+.2],{s:6}))}
 if(zb){const co=new Arcilla();for(let i=0;i<3;i++)co.cap('hueso',[1.2,6.4+i*1.15,3.2*a],[4,6.9+i*1.15,2.2*a],.26);f.esculpe(co,[0,5,0,5.5,10.5,5],.3)}
 if(o.mochila!='no'){const m=o.mochila,q=new Arcilla(),chica=m=='botiquin'||m=='escolar',w=chica?7.2:8.8,h=chica?9:11.5,z0=-5.6-(a-1)*3;
  q.caja('mochila',0,9.6,z0,w,h,3.8,1.3).caja('mochila',0,9.6+h*.42,z0-.1,w+.5,2.6,4.5,1.1,{k:.25}).caja('mochila2',0,chica?7.4:6.9,z0-2.2,w*.74,h*.38,1.7,.6,{k:.15});
  if(!chica){q.par(s=>q.caja('mochila2',s*(w/2+.35),7.4,z0,1.5,4.6,2.9,.6,{k:.15}));q.cap('mochila2',[-4.4,16.7,z0-.1],[4.4,16.7,z0-.1],1.25,undefined,{k:.12}).par(s=>q.caja('cuero',s*2.7,16.7,z0-.1,.7,2.9,2.9,.3,{k:.05}))}
  q.par(s=>q.caja('cuero',s*1.9,11,z0-2.35,.55,6.5,.6,.2,{k:.05}));q.deforma=(d,x,y,z)=>d+.07*Math.sin(x*1.4+y*1.1)*Math.sin(y*.9-z);
  f.esculpe(q,[-6.6,2,-9.8,6.6,18.6,-2.6],.32);
  const co=prenda(c,'cuero',(x,y,z)=>o.prenda=='chaqueta'?1.25:.86,(x,y,z)=>Math.max(Math.abs(Math.abs(x)-H*.56)-.62,5.5-y,-3.4-z));f.esculpe(co,cj,.3);
  if(m=='botiquin')f.pieza('blanco',M_=>M_.caja('#fff',3.1,1,.25,0,8.2,z0-3.1,{b:.1}).caja('#fff',1,3.1,.26,0,8.2,z0-3.1,{b:.1}));else for(const s of[-1,1])f.pieza('metal',M_=>M_.caja('#fff',.9,.7,.3,s*1.9,8.6,z0-2.85,{b:.1}))}
 return f.fin()}
/* --- Piernas --- */
function formaMuslo(o,lado){const f=new Forma(o.det),{F,a}=medidas(o),w=Math.sqrt(a),c=new Arcilla(),cj=[-5,-14.6,-5,5,3.8,5];
 const zm=o.zombi&&!(o.gordo>1)?.88:1;c.cap('piel',[F?-lado*.12:0,-2.1,0],[0,-12,.15],(F?2.98:2.7)*w*zm,(F?1.68:1.85)*w*zm).elip('piel',F?lado*.35:0,-4.2,F?.55:.8,(F?2.55:2.35)*w*zm,F?5:4.8,(F?2.15:1.9)*w*zm,{k:.8}).elip('piel',0,-5,-.9,2.1*w,4.6,1.7*w,{k:.8});
 const fal=o.corte=='falda',dep=o.corte=='deportivo',corto=o.corte=='corto'||dep||fal,lar=dep?-9.4:fal?-3.4:-6.6;if(corto)f.esculpe(prenda(c,'piel',0,(x,y,z)=>y-lar-2.2),cj,.32);
 const pa=prenda(c,'pantalon',(x,y,z)=>(corto?.62-y*(dep?.045:.02):o.corte=='ajustado'?.2:.45)+.13*Math.sin(y*1.7+x*.9)*suave01(-4,-12,y)+.12*Math.sin(y*2.1+z*1.3)*suave01(-3,1,y),(x,y,z)=>corto?lar+(dep?0:Math.sin(x*4+z*3)*.18)-y:-14.4-y);if(o.corte=='corto')pa.pintar((x,y)=>y<-6.2?'blanco':null);if(dep)pa.pintar((x,y,z)=>{const u=z-.4-Math.max(0,-y-5)*.35;return x*lado>1&&Math.abs(u)<.2?'acento':x*lado>1&&Math.abs(u-.42)<.13?'blanco':null});if(o.corte=='roto')pa.pintar((x,y,z)=>{const d=Math.min(Math.hypot((x-.3)*.8,(y+12.6)*1.1),Math.hypot((x+.7)*.7,(y+7)*1.7)+.25)+.18*Math.sin(x*7+y*5);return z>.4&&d<.95?'piel':z>.4&&d<1.35?'blanco':null});if(o.zombi)pa.pintar((x,y,z)=>Math.sin(y*.9+x)*Math.cos(z*1.2+y*.3)>.72?'sangre':null);f.esculpe(pa,cj,.34);
 if(o.corte=='cargo')f.esculpe(new Arcilla().caja('pantalon',lado*(3.15*w),-6.6,0,1.25,4.4,3.5,.45,{r:[0,0,lado*.07]}).caja('pantalon',lado*(3.3*w),-4.9,0,1.3,1.3,3.8,.35,{k:.12,r:[0,0,lado*.07]}),cj,.26,{tono:()=>.92});
 return f.fin()}
function formaPierna(o){const f=new Forma(o.det),{F,a}=medidas(o),w=Math.sqrt(a)*(F?.93:1),c=new Arcilla(),corto=/corto|deportivo|falda/.test(o.corte),jog=o.corte=='jogger',cz=o.descalzo?'no':o.calzado,cj=[-3.8,-11,-3.8,3.8,2.8,5.4];
 c.cap('piel',[0,0,.1],[0,-9.2,-.2],(F?1.72:1.9)*w,(F?.9:1.05)*w).elip('piel',0,-3.1,F?-.85:-.75,1.5*w,3.3,(F?1.55:1.45)*w,{k:.8}).elip('piel',0,.1,.75,1.2,1.4,1.1,{k:.6});
 if(corto||o.descalzo)f.esculpe(prenda(c,'piel',0,(x,y,z)=>corto?-9.6-y:y+6),cj,.3);
 if(!corto){const pa=prenda(c,'pantalon',(x,y,z)=>(o.corte=='ajustado'?.22:.5)+(o.corte=='campana'?1.5*suave01(-2.6,-8.6,y):0)+.16*Math.sin(y*1.9+z*.7)*suave01(-3,-8,y)*(o.corte=='ajustado'?.3:1)+.12*Math.sin(y*2.3+x)*suave01(-3,1,y)+(jog?-.42*suave01(-7,-8.6,y):y<-6?.2:0),(x,y,z)=>(cz=='caucho'?-4.3:o.zombi?-8+Math.sin(x*3)*.6+Math.sin(z*4)*.4:-8.5)-y);if(o.corte=='roto')pa.pintar((x,y,z)=>{const d=Math.hypot((x-.3)*.8,(y-.6)*1.1)+.18*Math.sin(x*7+y*5);return z>.4&&d<.95?'piel':z>.4&&d<1.35?'blanco':null});if(o.zombi)pa.pintar((x,y,z)=>Math.sin(y+x*1.3)*Math.cos(z)>.7?'sangre':null);f.esculpe(pa,cj,.32)}
 const v0_=f.P.length;const b=new Arcilla(),pie_=cz=='no'||cz=='sandalia'||cz=='chancla',caucho=cz=='caucho',cb=pie_?'piel':'bota';b.cap(cb,[0,-9.15,-.75],[0,-9.45,2.4],pie_?1:cz=='zapato'?1.12:1.3,pie_?.85:cz=='zapato'?.92:1.15).elip(cb,0,-9.45,cz=='zapato'?3.3:3,cz=='zapato'?1.2:1.45,cz=='zapato'?.8:.95,cz=='zapato'?1.8:1.6,{k:.6});
 if(!pie_){const alto=/bota|altos|caucho/.test(cz);b.cap(cb,[0,-9,-.3],[0,alto?corto?-6:-7.4:-8.3,-.35],1.45,alto?1.5:1.32,{k:.5});if(caucho)b.cap(cb,[0,-8.6,-.3],[0,-3.4,-.35],1.75*w,2.25*w,{k:.5});else if(corto||!alto)b.cap('media',[0,alto?-6:-8.6,-.25],[0,alto?-5.3:-6.9,-.2],alto?1.5:1.28,alto?1.45:1.24,{k:.1})}
 if(caucho)b.pintar((x,y)=>y>-3.1?'negro':null);if(cz=='tenis'||cz=='altos')b.pintar((x,y,z,q)=>q!=nR.bota?null:Math.abs(x)>.75&&z>-.2&&z<2.3&&((z*1.5+y*1.1+20)%1.15)<.42?'calzado2':z<-1.6&&y>-8.6?'calzado2':null);
 b.deforma=(d,x,y,z)=>tope(d,-(y+10.25),.12);f.esculpe(b,cj,.3,{max:.7});
 if(cz!='no'){const te=cz=='tenis'||cz=='altos',s=new Arcilla(),gr=te?.62:cz=='zapato'?.3:.38;s.op((x,y,z)=>{const ex=Math.max(0,Math.hypot(x*(z>1?1:1.12),Math.max(0,z<-.4?z+.4:z>2.7?z-2.7:0))-(te?1.5:1.42));return Math.max(ex,Math.abs(y+10.55-gr-(te?Math.max(0,z-2.4)*.16+Math.max(0,-z-.6)*.1:0))-gr)},te?'suela':cz=='alpargata'?'hueso':'negro',{k:0});if(te)s.pintar((x,y,z)=>y<-10.35?'negro':null);f.esculpe(s,[-2.4,-11,-3,2.4,-9,5.4],.26,{max:.5});
  if(cz=='bota'||te)for(let i=0;i<(te?4:3);i++)f.pieza('blanco',m=>m.caja('#fff',te?1.25:1.5,.15,.2,0,(te?-8.45:-8)+(te?-i*.2:i*.55-.1),te?.95+i*.42:1.35+(2-i)*.42,{rx:-.6,b:.06}),te?1:.8);if(te)f.pieza('calzado2',m=>m.caja('#fff',1,1.1,.3,0,-7.75,.85,{rx:-.35,b:.13}));
  if(cz=='altos')f.pieza('blanco',m=>{for(let i=0;i<3;i++)m.caja('#fff',1.1,.15,.2,0,-7.7+i*.42,1.05-i*.04,{rx:-.2,b:.06})}).pieza('calzado2',m=>m.cil('#fff',.5,.5,.12,1.38,-7.6,-.3,{rz:Math.PI/2,s:14}).cil('#fff',.5,.5,.12,-1.38,-7.6,-.3,{rz:Math.PI/2,s:14}));
  if(cz=='alpargata')f.pieza('negro',m=>{for(const s of[-1,1])m.barra('#fff',.13,[s*.9,-8.9,1.5],[-s*.7,-8.1,.7],{s:5});m.toro('#fff',1.3,.13,0,-7.4,-.3,{rx:Math.PI/2,s:16})});
  if(cz=='chancla')f.pieza('bota',m=>m.toro('#fff',1.3,.42,0,-9.5,1.7,{rx:.3,s:20,sz:2.1}));
  if(cz=='sandalia')f.pieza('cuero',m=>{m.toro('#fff',1.28,.17,0,-9.35,1.9,{ry:0,rx:.35,s:18}).toro('#fff',1.2,.15,0,-8.7,-.5,{rx:1.25,s:18})})}
 /* calzado algo más grande que el pie */for(let i=v0_;i<f.P.length;i+=3){const k=suave01(-6.6,-8.8,f.P[i+1]);f.P[i]*=1+.2*k;f.P[i+2]=f.P[i+2]*(1+.24*k)+.1*k;f.P[i+1]+=(f.P[i+1]+10.9)*.12*k*suave01(-10.9,-10,f.P[i+1])}
 return f.fin()}
/* --- Brazos --- */
/* Tatuajes: bandas, hojas y líneas sobre la piel */
const tinta_=(x,y,z)=>{const u=Math.atan2(x,z),h=Math.sin(u*3+y*1.6)*Math.sin(y*1.1-u*2)+.35*Math.sin(u*7-y*3);return h>.32||Math.abs(((y%3.4)+3.4)%3.4-1.7)<.13?'tinta':null};
function formaBrazo(o){const f=new Forma(o.det),{br:w}=medidas(o),c=new Arcilla(),cj=[-4,-11.6,-4,4,3.6,4];
 c.elip('piel',o.sexo=='m'?0:0,-.9,0,1.78*w,2.35*w,1.85*w).cap('piel',[0,0,0],[0,-9.2,0],1.5*w,1.2*w,{k:1}).elip('piel',0,-4.7,.55,1.4*w,2.5,1.25*w,{k:.6}).elip('piel',0,-4.4,-.65,1.3*w,2.7,1.1*w,{k:.6});
 const largo=/camisa|chaqueta|sudadera|sueter/.test(o.prenda)&&o.prenda!='camiseta',corta=/camiseta|polo|deportiva|guayabera|chaleco|overol/.test(o.prenda),dep=o.prenda=='deportiva';if(!largo){const pb=prenda(c,'piel',0,(x,y,z)=>corta?y+3.6:-20);if(o.tatuaje=='mangas')pb.pintar(tinta_);f.esculpe(pb,cj,o.tatuaje=='mangas'?.2:.28)}
 if(largo||corta){const g=/chaqueta|sudadera/.test(o.prenda)?.72:o.prenda=='sueter'?.58:.42,s=prenda(c,o.prenda=='chaleco'?'interior':'camisa',(x,y,z)=>g*(o.sexo=='m'?.72:1)+(corta?.12*suave01(-2,-5,y):0)+.15*Math.sin(y*1.8+x*1.1)*suave01(-3,-8,y)+.1*Math.sin(y*2.2+z),(x,y,z)=>(corta?-5.2+(o.zombi?Math.sin(x*4+z*2)*.7:0):-11.4)-y);
  if(o.patron=='cuadros')s.pintar((x,y,z)=>{const u=Math.atan2(x,z)*2,p_=((u%2.1)+2.1)%2.1<.62,q=((y%2.4)+2.4)%2.4<.68;return p_!=q?'camisa2':p_&&q?'interior':null});else if(o.patron=='rayas')s.pintar((x,y)=>((y%2.6)+2.6)%2.6<.9?'camisa2':null);if(dep)s.pintar((x,y,z)=>y<-4.85?'camisa2':z<-.4&&z>-1&&y<-2.6?'blanco':null);else if(corta)s.pintar((x,y)=>y<-4.8&&(o.patron!='liso'||o.prenda=='polo')?'camisa2':null);f.esculpe(s,cj,.3)}
 return f.fin()}
function formaAntebrazo(o,lado){const f=new Forma(o.det),{br:w}=medidas(o),c=new Arcilla(),cj=[-3,-13,-3,3,2.4,3.4],zb=o.zombi;
 c.cap('piel',[0,0,0],[0,-7.7,0],1.24*w,.8*w).elip('piel',0,-2.2,.1,1.5*w,2.7,1.3*w,{k:.6});
 if(o.tatuaje!='no')c.pintar(tinta_);f.esculpe(c,cj,o.tatuaje!='no'?.19:.26);
 /* Mano en reposo natural: la palma mira al cuerpo y el pulgar va adelante. Se modela con x = lado del pulgar y z = lado
    de la palma, y q() la gira a su sitio según sea derecha o izquierda. */
 const h=new Arcilla(),k=.14,q=(x,y,z)=>[-lado*z,y,lado*x],e=(c_,x,y,z,a,b,d,op)=>h.elip(c_,-lado*z,y,lado*x,d,b,a,op),A=o.puno?[1.2,1.35,.8]:zb?[.2,.75,.8]:[.3,.42,.32],fino=o.det>=.4,rw=Math.sqrt(w);
 h.caja('piel',-lado*.02,-9.05,0,.95,2.5,2.05*rw,.42,{k:.4});h.cap('piel',[0,-7,0],[0,-8.3,0],.78*w,.74,{k:.55});e('piel',.62,-8.75,.32,.5,.95,.42,{k:.35});e('piel',-.6,-9,.3,.38,1,.34,{k:.35});
 for(let i=0;i<4;i++){const x=(1.5-i)*.55,l=[.92,1,.95,.78][i],r=fino?.285:.38,P=[[x*.98,-10.05,-.02]];let g=0;[.98,.66,.52].forEach((s_,n)=>{g+=A[n]*(1+i*.07);const u=P[n];P.push([u[0]+(o.puno?-x*.04:x*.03),u[1]-Math.cos(g)*s_*l,u[2]+Math.sin(g)*s_*l])});
  for(let n=0;n<3;n++)h.cap('piel',q(...P[n]),q(...P[n+1]),r*(1-n*.06),r*(.95-n*.06),{k:n?.06:k});if(fino){e('piel',x,-10,-.24,.24,.26,.2,{k:.16});const t_=P[3],c1=-Math.cos(g),c2=Math.sin(g);if(!zb)e('labio',t_[0],t_[1]-c1*.02-c2*.19,t_[2]-c2*.02+c1*.19,.17,.2,.1,{k:.02})}}
 const D=o.puno?[[.72,-8.45,.25],[1.12,-9.3,.95],[.75,-9.95,1.5],[.2,-10.2,1.75]]:[[.72,-8.4,.2],[1.3,-9.3,.55],[1.42,-10.05,.8],[1.36,-10.55,.98]];for(let n=0;n<3;n++)h.cap('piel',q(...D[n]),q(...D[n+1]),[.42,.35,.32][n],[.35,.32,.27][n],{k:n?.08:.3});
 if(zb)h.pintar((x,y)=>y<-10+Math.sin(x*3)*.6?'sangre':null);f.esculpe(h,[-2.9,-13.2,-2.6,2.9,-6.4,2.6],.17,{max:.34});
 if(o.guante)f.esculpe(prenda(h,'cuero',.12,(x,y,z)=>Math.max(-10.65-y,y+7.1)),[-2.7,-11.3,-2.4,2.7,-6.6,2.4],.2);
 if(/chaqueta|sudadera|sueter/.test(o.prenda)||o.prenda=='camisa'){const re=o.prenda=='camisa',g=re?.5:.62,s=prenda(c,'camisa',(x,y,z)=>g+(re&&y<-1.7?.24:0)+.13*Math.sin(y*2+x),(x,y,z)=>(re?-2.9:-6.7)-y);if(o.patron=='cuadros')s.pintar((x,y,z)=>{const u=Math.atan2(x,z)*2,p_=((u%2.1)+2.1)%2.1<.62,q=((y%2.4)+2.4)%2.4<.68;return p_!=q?'camisa2':p_&&q?'interior':null});if(!re)s.pintar((x,y)=>y<-6.1?'camisa2':null);f.esculpe(s,cj,.28)}
 /* el reloj va en la muñeca derecha y la manilla en la izquierda */
 if(o.reloj!='no'&&lado<0){const g=o.reloj=='acero';f.pieza(g?'metal':'negro',m=>{m.torno('#fff',[[1.02*w,-.34],[1.12*w,-.3],[1.12*w,.3],[1.02*w,.34]],0,-7.25,0,{s:22}).cil('#fff',g?.66:.6,g?.7:.6,.42,lado*1.12*w,-7.25,0,{rz:Math.PI/2,s:20});if(g){m.toro('#fff',.62,.09,lado*(1.12*w+.22),-7.25,0,{ry:Math.PI/2,s:20}).cil('#fff',.09,.09,.24,lado*1.12*w,-7.25,.74,{rx:Math.PI/2,s:6});for(let i=0;i<12;i++){const q=i/12*6.283;m.caja('#fff',.1,.72,.06,Math.sin(q)*1.13*w,-7.25,Math.cos(q)*1.13*w,{ry:q,b:.02})}}});f.pieza(g?'negro':'iris',m=>m.cil('#fff',.52,.52,.05,lado*(1.12*w+.24),-7.25,0,{rz:Math.PI/2,s:18}));if(g)f.pieza('blanco',m=>m.caja('#fff',.03,.4,.05,lado*(1.12*w+.28),-7.1,0,{b:0}).caja('#fff',.03,.05,.3,lado*(1.12*w+.28),-7.25,.13,{b:0}))}
 if(o.manilla&&lado>0)f.pieza('negro',m=>{for(let i=0;i<16;i++){const q=i/16*6.283;m.esf('#fff',.21,.21,.21,Math.sin(q)*1.02*w,-7.35+Math.cos(q)*.08,Math.cos(q)*1.02*w,{s:7})}});
 return f.fin()}
/* --- Cabeza: cráneo, rostro, ojos con párpados, orejas, pelo, barba y sombreros --- */
/* rostro: [mandíbula, mentón, nariz, pómulo, largo] */
const ROSTROS=[[1,1,1,1,1],[1.14,1.18,1.1,.85,.98],[.88,.88,.9,1.2,1.04],[1.06,.92,1.28,1.1,.94],[1.05,1,1.1,1.08,.95]];
function cuerpoCabeza(o){const F=o.sexo=='m',[mj,mt,nz,pm,lg]=ROSTROS[o.rostro%5],redonda=o.rostro==4,zb=o.zombi,c=new Arcilla(),j=mj*(F?.76:.97);
 c.elip('piel',0,1,-.35,F?3.12:3.25,3.7,3.85).elip('piel',0,-1.1*lg,.75,2.6*j,3.15*lg,2.7,{k:1.1}).elip('piel',0,-3.55*lg,F?2.3:2.15,mt*(F?.6:1),F?.6:.8,F?.66:.85,{k:F?1.3:.9});
 c.par(s=>c.elip('piel',s*(F?1.62:2),-2.1*lg,.4,(F?.8:.9)*j,1.1,1.5,{k:F?1.2:.9}).elip('piel',s*(F?1.66:1.7),F?-.55:-.55,F?2.1:2.25,.95*pm,F?.7:.7,.8,{k:F?1.1:.9}).elip('piel',s*1.45,-1.75*lg,1.75,F?1.02*j:1.08*j,1.3,F?1.3:1.15,{k:1.2}).cap('piel',[s*.35,1.2,3.2],[s*1.9,1.25,2.55],F?.12:.4,F?.1:.34,{k:.8}));
 if(redonda)c.par(s=>c.elip('piel',s*1.9,-1.5,1.55,.95,1.1,1.05,{k:1.3}));
 c.par(s=>c.elip('piel',s*1.28,.5,3.75,.78,.6,.75,{k:.6,quita:true}));if(zb)c.par(s=>c.elip('piel',s*2.35,-1.5,2.7,.75,1.2,.8,{k:.9,quita:true}));
 c.cap('piel',[0,.95,3],[0,-.6,F?3.85:3.95],F?.16:.24,(F?.27:.36)*nz,{k:.55}).elip('piel',0,-.72,F?3.9:3.98,(F?.34:.42)*nz,F?.3:.36,F?.38:.44,{k:.3}).par(s=>c.elip('piel',s*(F?.33:.42)*nz,-.85,3.7,(F?.24:.3)*nz,.26,.38,{k:.2}));
 /* párpados: una bolita sobre la cuenca con un corte almendrado */
 c.par(s=>c.elip('piel',s*1.28,.48,2.72,.8,.7,.74,{k:.22}));c.par(s=>c.elip('piel',s*1.28,.44,3.6,F?.7:.6,zb?.3:F?.31:.21,.75,{k:.06,quita:true,r:[0,0,s*(F?.16:.05)]}));
 if(zb)c.elip('piel',0,-2.55*lg,3.3,.95,.95,1.3,{k:.2,quita:true});
 else c.elip('labio',0,-1.92*lg,3.12,F?.8:.92,F?.19:.15,.38,{k:.2}).elip('labio',0,-2.3*lg,3.1,F?.68:.78,F?.27:.2,.4,{k:.2}).cap('piel',[-.95,-2.1*lg,3.55],[.95,-2.1*lg,3.55],.07,undefined,{k:.12,quita:true});
 c.par(s=>c.elip('piel',s*3.22,.05,-.35,.36,1.05,.68,{k:.25,r:[0,s*.35,0]}).elip('piel',s*3.62,.15,-.15,.2,.62,.36,{k:.15,quita:true}));
 c.cap('piel',[0,-2.4,-.7],[0,-6.4,-1],F?1.5:1.95,F?1.4:1.85,{k:.9});if(!F&&!zb)c.elip('piel',0,-4.6,1,.4,.6,.5,{k:.5});
 /* las cejas se apoyan en la piel: se busca la superficie delante de cada punto */
 const sup=(x,y)=>{let z=5;for(let i=0;i<40&&z>0;i++){const d=c.d(x,y,z);if(d<.01)break;z-=Math.max(.02,d*.8)}return z};
 if(!zb){const cejas=[-1,1].map(s=>(F?[[.62,1.4],[1.1,1.62],[1.6,1.62],[2.15,1.36]]:[[.6,1.38],[1.1,1.56],[1.6,1.54],[2.15,1.28]]).map(([x,y])=>[s*x,y,sup(s*x,y)+(F?.0:.03)]));c.cejas=cejas}
 
 c.sup=sup;if(!zb)c.pintar((x,y,z,q)=>q==nR.labio?'piel':null);
 return c}
function laminaLabios(sup,y0,w,arr,aba){const A=20,B=8,P=[],I=[];for(let j=0;j<=B;j++)for(let i=0;i<=A;i++){const u=i/A*2-1,q=1-u*u,x=u*w,t_=arr*Math.pow(q,.85)*(1-.2*Math.exp(-u*u*38)),b=aba*Math.pow(q,.75),c_=y0-.05*u*u,y=c_-b+(t_+b)*j/B,v=j/B*2-1;P.push(x,y,sup(x,y)+.02+.05*(1-v*v)*q)}for(let j=0;j<B;j++)for(let i=0;i<A;i++){const a=j*(A+1)+i;I.push(a,a+1,a+A+1,a+1,a+A+2,a+A+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);g.computeVertexNormals();return g}
function formaCabeza(o){const f=new Forma(o.det*1.12),c=cuerpoCabeza(o),F=o.sexo=='m',zb=o.zombi,cj=[-4.6,-7,-5,4.6,5.4,5.4],[,,,,lg]=ROSTROS[o.rostro%5];
 if(zb)c.pintar((x,y,z)=>y<-1.3&&z>2.4&&Math.abs(x)<1.5+Math.sin(y*4)*.4||Math.hypot(x+2.4,y-2.4,z-2.2)<1.2?'sangre':null);

 f.esculpe(c,cj,.18,{max:.42,tono:o.barba=='sombra'?(x,y,z)=>1-.34*suave01(-.7+Math.abs(x)*.2,-1.9+Math.abs(x)*.2,y)*suave01(-1.1,.5,z)*suave01(-5,-4.2,y)*suave01(.7,1.05,Math.hypot(x/1.05,(y+2.12*lg)/.42)):0});
 for(const s of[-1,1])f.pieza('ojo',m=>m.esf('#fff',.62,.6,.6,s*1.28,.46,2.72,{s:16})).pieza('iris',m=>m.esf('#fff',.29,.29,.12,s*1.24,.46,3.25,{s:14}));
 if(!zb)for(const s of[-1,1])f.pieza('negro',m=>m.esf('#fff',.14,.14,.06,s*1.24,.46,3.35,{s:10})).pieza('blanco',m=>m.esf('#fff',.05,.05,.04,s*1.24+.1,.57,3.38,{s:6}));
 else f.pieza('hueso',m=>{for(let i=-2;i<=2;i++)m.caja('#fff',.28,.42,.24,i*.34,-1.95,3.25-Math.abs(i)*.12,{b:.06}).caja('#fff',.26,.38,.22,i*.32,-3.05,3.1-Math.abs(i)*.12,{b:.06})});
 /* cejas y pestañas: trazos finos apoyados en la piel */if(c.cejas)f.pieza('ceja',m=>{for(const q of c.cejas)for(let i=1;i<q.length;i++){const r=(F?.085:.16)*(1-(i-1)*.2);for(const dy of F?[0]:[0,.13])m.barra('#fff',r,[q[i-1][0],q[i-1][1]+dy,q[i-1][2]],[q[i][0],q[i][1]+dy*.4,q[i][2]],{s:6})}});
 if(F&&!zb)f.pieza('negro',m=>{for(const s of[-1,1]){const l=[[s*.66,.46,3.4],[s*.95,.72,3.44],[s*1.35,.8,3.38],[s*1.75,.72,3.2],[s*2,.62,c.sup(s*2,.62)+.03]];for(let i=1;i<l.length;i++)m.barra('#fff',.055+i*.008,l[i-1],l[i],{s:5})}});
 /* labios: una lámina fina con su contorno, apoyada en la piel */if(!zb)f.pieza('labio',m=>m.pon(laminaLabios(c.sup,-2.11*lg,F?.98:.95,F?.3:.16,F?.36:.23),'#fff',{})).pieza('sangre',m=>{const w=F?.9:.88,y=-2.11*lg;for(let i=0;i<8;i++){const q=i=>{const x=(i/4-1)*w;return[x,y-.05*(x/w)*(x/w),c.sup(x,y)+.028]};m.barra('#fff',.022,q(i),q(i+1),{s:4})}});
 /* barba */
 if(o.barba=='completa'||o.barba=='candado'){const b=prenda(c,'pelo',(x,y,z)=>.3*suave01(-.7,-1.7,y+(o.barba=='candado'?-.6:0))+.04+.3*suave01(-2,-4,y)+.05*Math.sin(x*9+y*3),(x,y,z)=>{const r=o.barba=='candado'?Math.max(Math.abs(x)-1.35,y+1.25,1.6-z):Math.max(y+1-Math.max(0,Math.abs(x)-2.3)*1.7,-.4-z,-4.75-y);return Math.max(r,1-Math.hypot(x/1.02,(y+2.12*lg)/.42,(z-3.4)/1.4))});f.esculpe(b,[-4,-5.6,-1.4,4,2,5],.18)}
 /* pelo: casco sobre el cráneo con línea de nacimiento, más mechones según el peinado */
 const pe=o.peinado,cubre=o.gorro!='no'&&o.gorro!='audifonos'||o.casco;
 if(pe!='calvo'){const g={rapado:.13,corto:.5,despeinado:.55,crespo:1.35,cola:.4,largo:.55,trenzas:.4,mono:.4,degradado:.72,afro:2.3,bob:.6,flequillo:.55,rastas:.55,mohicano:.12,entradas:.42}[pe]||.5,h=new Arcilla(),recogido=/cola|mono|trenzas|rastas/.test(pe),suelto=/largo|bob|flequillo/.test(pe),fr0=recogido?3.35:suelto?3.15:pe=='entradas'?3.25:pe=='afro'?2.7:2.9,
   fr=(x,z)=>fr0+(pe=='entradas'&&z>0?1.15*suave01(.8,2.3,Math.abs(x))-.35*suave01(1,0,Math.abs(x)):0),
   grosor=(x,y,z)=>pe=='degradado'?.09+.65*suave01(1.4,3.6,y):pe=='entradas'?.16+.28*suave01(1.2,3,y)*(1-.75*suave01(2.6,.8,Math.hypot(x,z+1.6))):pe=='mohicano'?.12+(Math.abs(x)<1.1?1.9*suave01(1.15,.5,Math.abs(x))*suave01(-3,1,y):0):pe=='afro'?g*(.35+.65*suave01(-2.5,2.2,y+Math.max(0,-z)*.5))*suave01(-.3,2.6,y-fr(x,z)+4.6*suave01(2.7,-.9,z)+.9)+.16*Math.sin(x*4.6)*Math.sin(y*4.3)*Math.sin(z*4.7):g+(pe=='crespo'?.2*Math.sin(x*3.4)*Math.sin(y*3.2+1)*Math.sin(z*3.5):0);
  const linea=(x,z)=>fr(x,z)-4.6*suave01(2.7,-.9,z)-(F?1.6:.9)*suave01(-1,-3,z),casq=prenda(c,'pelo',(x,y,z)=>(cubre?Math.min(grosor(x,y,z),.35):grosor(x,y,z))*(.12+.88*suave01(-.2,recogido?2.6:pe=='mohicano'?.4:1.3,y-linea(x,z))),(x,y,z)=>Math.max(linea(x,z)-y+(Math.abs(x)>2.7&&z<.6&&z>-1.3?Math.min(1.4,(z+1.3)*2):0)*(suelto?0:1),-5-y));
  if(pe=='afro'&&!cubre)casq.d=(x,y,z)=>{const q=Math.sqrt((x/5.2)**2+((y-2.1)/4.9)**2+((z+1.1)/4.9)**2),b=(q-1)*4.9+.14*Math.sin(x*4.6)*Math.sin(y*4.3)*Math.sin(z*4.7);return tope(b,linea(x,z)-y+(z<.4&&z>-1.2&&Math.abs(x)<3.9&&Math.abs(x)>2.9?1.2:0),1.1)};
  const extra=new Arcilla();let hay=false;const m_=(...a)=>{hay=true;extra.mechon('pelo',...a)};let q=7;const az=()=>(q=(q*16807)%2147483647)/2147483647;az();az();
  if(!cubre){if(pe=='corto')for(let i=0;i<13;i++){const x=(i/12-.5)*5;m_([[x,3.9-Math.abs(x)*.25,.4],[x*1.02,4.65-Math.abs(x)*.3+az()*.25,1.9],[x*.95+.3,4.05-Math.abs(x)*.25,3.35+az()*.25]],.62,.22,{k:.3})}
   if(pe=='degradado')for(let i=0;i<26;i++){const x=((i%7)/6-.5)*4.4,z=(i/7|0)*1.35-1.7;m_([[x,4.35-x*x*.13-Math.max(0,z-1)*.2,z],[x*1.03+az()*.3-.15,4.95-x*x*.13+az()*.35-Math.max(0,z-1)*.25,z+.75],[x+az()*.4-.2,4.8-x*x*.14+az()*.3-Math.max(0,z-1)*.3,z+1.45]],.42,.16,{k:.22})}
   if(pe=='mohicano')for(let i=0;i<16;i++){const q=(i/15-.32)*3.3;m_([[az()*.5-.25,1+Math.cos(q)*3.6,-.4+Math.sin(q)*-3.9],[az()*.7-.35,1+Math.cos(q)*5.6,-.4+Math.sin(q)*-5.8]],.62,.12,{k:.3})}
   if(pe=='rastas')for(let i=0;i<30;i++){const an=(i/29-.5)*4.9,sx=Math.sin(an),cz=-Math.cos(an),w=1+(i%2)*.09,l=5.5+az()*2.8;m_([[sx*1.4,4.4,cz*1.5-.2],[sx*3.3,2.3,cz*3.3-.3],[sx*3.9*w,-.8,cz*3.95*w-.4],[sx*3.9*w+az()*.4,-l*.6,cz*3.7-.8],[sx*3.7+az()*.6,-l,cz*3.4-1]],.44,.3,{k:.07})}
   if(pe=='flequillo')for(let i=0;i<9;i++){const x=(i/8-.5)*4.6;m_([[x*.6,4.5,.8],[x*.95,3.9-Math.abs(x)*.12,3],[x,1.75+Math.abs(x)*.05,3.85-x*x*.13]],.62,.3,{k:.3})}
   if(pe=='despeinado')for(let i=0;i<34;i++){const an=i*2.4,r=Math.sqrt(i/34)*3.1,x=Math.cos(an)*r,z=Math.sin(an)*r-.5,y=4.3-r*r*.23,l=.8+az()*.8,dx=x*.28+az()-.5,dz=z*.22+az()*.9-.2;{const up=Math.max(-.35,1-r/2.5);m_([[x,y-.5,z],[x+dx*.5*l,y+.45*l*up,z+dz*.5*l],[x+dx*l,y+.6*l*up-.15,z+dz*l]],.66,.24,{k:.3})}}}
  if(pe=='cola'){m_([[0,2.6,-3.6],[0,2.7,-5.2],[.2,.2,-6.2],[.1,-3,-6],[0,-5.8,-5.4]],1.15,.25,{k:.4});for(const s of[-1,1])m_([[s*.5,2.4,-4.9],[s*1,-.6,-6],[s*.6,-4.6,-5.6]],.75,.15,{k:.3});f.pieza('cinta',m=>m.toro('#fff',.95,.26,0,2.7,-4.6,{s:16,rx:.2}))}
  if(suelto)for(let i=0;i<25;i++){const bb=pe=='bob';const an=(i/24-.5)*4.6,sx=Math.sin(an),cz=-Math.cos(an),w=1+az()*.12;m_([[sx*1.5,4.3,cz*1.6-.2],[sx*3,2.4,cz*3-.3],[sx*3.65*w,-.6,cz*3.7*w-.4],bb?[sx*3.65*w,-2.6,cz*3.6-.5]:[sx*3.75*w,-4,cz*3.5-.9],bb?[sx*3.1,-4.1-az()*.3,cz*3.1-.3]:[sx*(3.3+az()*.6),-7.2-az()*1.3,cz*3.1-1.2]],.9,bb?.62:.42,{k:.75})}
  if(pe=='trenzas')for(const s of[-1,1]){for(let i=0;i<9;i++){hay=true;extra.elip('pelo',s*(3.1+.25*Math.sin(i*1.4)),-1-i*.95,-1.2+(i%2?.18:-.18)+i*.2,.78-i*.035,.72,.72-i*.035,{k:.12})}f.pieza('cinta',m=>m.toro('#fff',.5,.2,s*3.2,-9,.4,{s:12,rx:Math.PI/2}))}
  if(pe=='mono'){hay=true;extra.elip('pelo',0,3.1,-4.1,1.75,1.6,1.5,{k:.3});extra.deforma=(d,x,y,z)=>d+.09*Math.sin(Math.atan2(x,y-3.1)*3+Math.hypot(x,y-3.1)*5)}
  h.d=(x,y,z)=>{let d=casq.d(x,y,z);if(hay)d=mezclaS(d,extra.d(x,y,z),.35);if(d<1&&!/rapado|crespo|afro|rastas|entradas/.test(pe))d+=.075*Math.sin(Math.atan2(x,-z+.5)*19+Math.sin(y*1.3)*1.2)*suave01(5,3.5,y)+.06*Math.sin(x*6.5+Math.sin(z*1.2))*suave01(3,4.4,y);return d};h.ranura=()=>nR.pelo;
  if(zb){const d0=h.d;h.d=(x,y,z)=>{const d=d0(x,y,z);return d<1?Math.max(d,1.3-Math.hypot(x-1.8,y-3.2,z-.6),1-Math.hypot(x+2.6,y-1.6,z+2)):d}}
  f.esculpe(h,[-6.8,-10,-8,6.8,9.4,6.6],pe=='rapado'?.24:.25,{max:.6})}
 /* gafas: de fórmula, de sol o deportivas envolventes */
 if(o.gafas!='no'&&!o.casco){const sol_=o.gafas!='formula',dp_=o.gafas=='deportivas',col=/formula|redondas|aviador/.test(o.gafas)?'metal':'negro';f.pieza(col,m=>{for(const s of[-1,1]){if(dp_)m.barra('#fff',.16,[s*.2,1.05,4.35],[s*2.7,1.05,3.2],{s:6});else m.toro('#fff',{redondas:.74,aviador:.95}[o.gafas]||(sol_?.86:.8),/redondas|aviador/.test(o.gafas)?.075:sol_?.13:.085,s*1.32,.4,4.12,{s:22,ry:s*.16});m.barra('#fff',.1,[s*(dp_?2.7:2.12),.7,dp_?3.2:3.95],[s*3.45,.75,-.1],{s:5}).barra('#fff',.09,[s*3.45,.75,-.1],[s*3.4,-.25,-.75],{s:5})}m.barra('#fff',.09,[-.5,.62,4.25],[.5,.62,4.25],{s:5})});
  if(sol_)f.pieza('lente',m=>{for(const s of[-1,1])if(dp_)m.esf('#fff',1.35,.72,.3,s*1.4,.45,3.85,{s:16,ry:s*.42});else m.cil('#fff',{redondas:.7,aviador:.93}[o.gafas]||.8,{redondas:.7,aviador:.93}[o.gafas]||.8,.07,s*1.32,.4,4.12,{rx:Math.PI/2,rz:-s*.16,s:22})})}
 if(o.aretes!='no'&&!o.casco)f.pieza('oro',m=>{for(const s of[-1,1])if(o.aretes=='candongas')m.toro('#fff',.62,.09,s*3.62,-1.75,-.2,{ry:Math.PI/2+s*.25,s:20});else m.esf('#fff',.2,.2,.2,s*3.62,-.85,-.05,{s:9})});
 if(o.cara!='no'){const bn=o.cara=='bandana',g=/completa|candado/.test(o.barba)?.8:.3,q=prenda(c,'mascara',(x,y,z)=>g+(bn?.1*Math.sin(x*2.4+y*1.7):.07*Math.abs(Math.sin(y*2.6))),(x,y,z)=>bn?Math.max(y+.25+Math.max(0,-z)*.12,-5.6-y-Math.max(0,z-1)*.45):Math.max(y+.3+Math.max(0,Math.abs(x)-1)*.28,-4.4-y,.9-z));f.esculpe(q,[-4.6,-7,-5,4.6,1.2,5.6],.2);
  if(bn)f.esculpe(new Arcilla().elip('mascara',0,-1.4,-4.2,.7,.6,.6).cap('mascara',[.2,-1.5,-4.4],[1.2,-3.8,-5],.4,.6).cap('mascara',[-.2,-1.5,-4.4],[-1,-4.2,-4.8],.4,.6),[-2.4,-5.4,-6.4,2.6,0,-3],.22);else f.pieza('blanco',m=>{for(const s of[-1,1])for(const y of[-1.1,-3.2])m.barra('#fff',.07,[s*2.75,y,1.3],[s*3.45,y>-2?.5:-.7,-.5],{s:4})})}
 if(o.gorro=='audifonos')f.pieza('gorro',m=>{m.pon(geoToro(4.25,.3,26,Math.PI),'#fff',{y:.6,z:-.4});for(const s of[-1,1])m.cil('#fff',1.15,1.25,.8,s*3.95,.1,-.35,{rz:Math.PI/2,s:20})}).pieza('negro',m=>{for(const s of[-1,1])m.toro('#fff',.95,.3,s*3.5,.1,-.35,{ry:Math.PI/2,s:18})});
 if(o.gorro=='balde')f.pieza('gorro',m=>m.torno('#fff',[[3.6,.2],[5.6,-1.2],[5.75,-1.05],[3.9,.7],[3.75,1],[3.45,3.3],[2.9,3.75],[0,3.95]],0,2.1,-.3,{s:36})).pieza('cinta',m=>m.torno('#fff',[[3.84,.75],[3.92,.85],[3.82,1.25],[3.72,1.3]],0,2.1,-.3,{s:36}));
 if(o.gorro=='aguadeno')f.pieza('gorro',m=>m.torno('#fff',[[3.3,.15],[5,.1],[6.5,.5],[6.7,.75],[5,.4],[3.8,.5],[3.75,2.4],[3.35,4.1],[2.6,4.5],[1.2,4.1],[0,4.05]],0,2.3,-.3,{s:44})).pieza('negro',m=>m.torno('#fff',[[3.8,.5],[3.92,.6],[3.88,1.7],[3.76,1.75]],0,2.3,-.3,{s:40}));
 if(o.gorro=='boina')f.esculpe(prenda(new Arcilla().elip('gorro',.5,3.3,-.7,4.6,1.9,4.7,{r:[-.12,0,-.16]}).elip('gorro',0,2,-.4,3.6,2.4,4,{k:.5}),'gorro',0,(x,y,z)=>1.9-y+Math.max(0,-z)*.1),[-5.4,1,-6,6,6.4,5],.24).pieza('gorro',m=>m.barra('#fff',.14,[.6,5,-.8],[.7,5.7,-.8],{s:6}));
 if(o.gorro=='atras'){const g=new Arcilla();g.elip('gorro',0,2,-.4,3.75,3.55,4.15);f.esculpe(prenda(g,'gorro',0,(x,y,z)=>2-y-Math.max(0,-z)*.12),[-4.6,.6,-5.2,4.6,6.4,4.6],.24).esculpe(new Arcilla().elip('cinta',0,1.6,-5,2.8,.32,2.5,{r:[-.22,0,0]}),[-3.6,.2,-7.9,3.6,3.2,-2.2],.22).pieza('cinta',m=>m.esf('#fff',.35,.2,.35,0,5.55,-.4))}
 if(o.gorro=='lana'){const g=prenda(c,'gorro',(x,y,z)=>.72+.09*Math.sin(Math.atan2(x,z)*26)+(y<2.4?.22:0),(x,y,z)=>1.35-Math.max(0,-z)*.22-y);f.esculpe(g,[-5,-.5,-5.6,5,6.6,5],.23);f.pieza('cinta',m=>m.pon(racimo(1),'#fff',{y:5.9,z:-.4,sx:.95}))}
 if(o.casco)for(const [n,q] of PIEZAS_CASCO)f.pieza(n,q);
 if(o.gorro=='vueltiao')f.pieza('gorro',m=>m.torno('#fff',[[2.9,.1],[5,.05],[7.6,.55],[8.1,1.25],[7.7,1.15],[5,.55],[3.7,.6]],0,2.4,-.3,{s:44}).torno('#fff',[[3.72,.45],[3.75,2],[3.6,3.6],[3,4.35],[1.8,4.3],[.7,3.75],[0,3.7]],0,2.4,-.3,{s:36})).pieza('negro',m=>{m.torno('#fff',[[3.76,.6],[3.86,.7],[3.82,1.7],[3.72,1.75]],0,2.4,-.3,{s:36});for(const [r,y] of[[5.1,.62],[6.3,.86],[7.4,1.12]])m.torno('#fff',[[r-.18,y-.03],[r,y+.06],[r+.18,y+.03]],0,2.4,-.3,{s:44});for(let i=0;i<14;i++){const a=i/14*Math.PI*2;m.caja('#fff',.32,.12,.75,Math.sin(a)*5.7,3.18,Math.cos(a)*5.7-.3,{ry:a,b:.04})}});
 if(o.gorro=='gorra'){const g=new Arcilla();g.elip('gorro',0,2,-.4,3.75,3.55,4.15);const v=new Arcilla().elip('cinta',0,2.45,4.1,2.9,.32,2.7,{r:[.14,0,0]});f.esculpe(prenda(g,'gorro',0,(x,y,z)=>2-y+Math.max(0,-z)*.1),[-4.6,1,-5.2,4.6,6.4,4.6],.24).esculpe(v,[-3.6,1.2,1,3.6,3.8,7.4],.22).pieza('cinta',m=>m.esf('#fff',.35,.2,.35,0,5.55,-.4))}
 if(o.gorro=='panoleta'){const g=prenda(c,'gorro',(x,y,z)=>.62+.08*Math.sin(x*2+z*3),(x,y,z)=>2.3-Math.max(0,-z)*.32-y);f.esculpe(g,[-4.6,0,-5.4,4.6,6,4.6],.22).esculpe(new Arcilla().elip('gorro',0,1.2,-4.6,.7,.6,.6).cap('gorro',[.2,1,-4.8],[1.2,-1.6,-5.6],.45,.7).cap('gorro',[-.2,1,-4.8],[-1,-2,-5.3],.45,.65),[-2.4,-3.2,-7,2.6,2.4,-3.4],.22)}
 return f.fin()}
/* Casco integral: visera, mentonera, tomas de aire y franjas. El mismo que se lleva en la mano (ver pilotaje.js). */
const geoVisor=(r0,r1,y0,y1,an)=>geoCache('visor'+[r0,r1,y0,y1,an],()=>{const P=[];for(let i=0;i<=8;i++){const f=i/8;P.push(new THREE.Vector2(r0+(r1-r0)*f+Math.sin(f*Math.PI)*.22,y0+(y1-y0)*f))}return new THREE.LatheGeometry(P,26,-an,an*2)});
const PIEZAS_CASCO=[['casco',m=>m.torno('#fff',[[3.2,-4.5],[3.95,-4.25],[4.3,-3],[4.6,-.6],[4.72,1.2],[4.5,3],[3.75,4.7],[2.3,5.85],[1.1,6.2],[0,6.28]],0,.1,-.25,{s:40,sx:1,sy:1,sz:1.1}).esf('#fff',3.15,1.75,1.55,0,-2.75,3.45,{s:20})],
 ['negro',m=>{m.pon(geoVisor(4.72,4.7,-1.75,2.75,1.34),'#fff',{y:.1,z:-.2,sx:1,sy:1,sz:1.1}).toro('#fff',3.5,.34,0,-4.35,-.25,{rx:Math.PI/2,s:30,sy:1.1});for(const s of[-1,1])m.caja('#fff',.9,.34,.3,s*1.1,-3,4.98,{b:.12,ry:s*.2}).caja('#fff',.8,.2,1.1,s*1.3,5.25,1.6,{b:.08,rx:.55}).cil('#fff',.62,.62,.35,s*4.62,.5,.9,{rz:Math.PI/2,s:16})}],
 ['lente',m=>m.pon(geoVisor(4.86,4.84,-1.35,2.35,1.2),'#fff',{y:.1,z:-.2,sx:1,sy:1,sz:1.1})],
 ['acento',m=>{for(const s of[-1,1])m.pon(geoToro(4.76,.16,30,1.9),'#fff',{x:s*1.05,y:.25,z:-.25,ry:Math.PI/2,rx:0,sz:1,sx:1.1,sy:1.22})}]];
/* Cada parte se esculpe una vez por combinación de forma; el color va aparte. */
const CLAVES={cab:['sexo','rostro','peinado','barba','gorro','gafas','aretes','cara','casco','zombi','det'],tor:['sexo','ancho','gordo','prenda','patron','mochila','corte','cadena','abrigo','bolso','zombi','det'],mus:['sexo','ancho','gordo','corte','zombi','det'],pie:['sexo','ancho','gordo','corte','calzado','zombi','descalzo','det'],bra:['sexo','ancho','gordo','prenda','patron','tatuaje','zombi','det'],ant:['sexo','ancho','gordo','prenda','patron','guante','reloj','manilla','tatuaje','zombi','puno','det']};
const HACER={cab:formaCabeza,tor:formaTorso,mus:formaMuslo,pie:formaPierna,bra:formaBrazo,ant:formaAntebrazo};
const paletaDe=o=>({piel:o.piel,camisa:o.camisa,camisa2:o.camisa2,interior:/chaqueta|chaleco/.test(o.prenda)?o.camisa2:mezclar(o.camisa,o.camisa2,.55),pantalon:o.pantalon,pelo:o.pelo,bota:o.bota,iris:o.zombi?new THREE.Color(o.ojos).multiplyScalar(.75).addScalar(1.01).toArray():o.ojos,ojo:o.zombi?'#b8a890':'#e6e0d6',labio:mezclar(o.piel,o.sexo=='m'?'#a04444':'#8a3a34',o.sexo=='m'?.42:.32),cuero:'#33241a',metal:'#b09a62',mochila:o.mochilaC,mochila2:oscurecer(o.mochilaC,.78),negro:'#15120f',sangre:'#2c0706',hueso:'#b7a878',gorro:o.gorroC,cinta:/gorra|atras/.test(o.gorro)?oscurecer(o.gorroC,.6):'#8a1f1f',casco:o.casco||'#ccc',blanco:'#ddd6c8',ceja:oscurecer(o.pelo,.8),barba:mezclar(o.piel,o.pelo,.38),media:'#e4e0d8',lente:'#0c1014',oro:'#d8a83a',acento:o.abrigo=='bufanda'?o.abrigoC:o.acento,suela:'#eceae4',calzado2:mezclar(o.bota,'#ffffff',.72),tinta:mezclar(o.piel,'#141c26',.74),mascara:o.caraC,bolso:o.bolsoC,bolso2:oscurecer(o.bolsoC,.72)});
/* La piel de los infectados es piel muerta, y solo los pantalones de calle son de dril */
function retipar(f,o){const liso=/deportivo|jogger|falda/.test(o.corte),t_=f.tip.array;if(o.zombi||liso)for(let i=0;i<t_.length;i++)if(o.zombi&&t_[i]==1)t_[i]=-2;else if(liso&&t_[i]==-1)t_[i]=0;return f}
const formaDe=(n,o,lado)=>{const k_=n+(lado||'')+CLAVES[n].map(q=>q=='casco'?!!o[q]:o[q]).join('|');return[k_,formas[k_]||(formas[k_]=retipar(HACER[n](o,lado),o))]};
/* --- Esqueleto --- Posiciones de reposo: solo traslaciones, así que la inversa de cada hueso es otra traslación. */
const HUESOS=['cadera','tronco','cabeza','pierna-1','rodilla-1','pie-1','pierna1','rodilla1','pie1','brazo-1','codo-1','mano-1','brazo1','codo1','mano1','dedos-1','dedos1'],iH={};HUESOS.forEach((n,i)=>iH[n]=i);
const reposo=o=>{const m=medidas(o),r={cadera:[0,CADERA_Y,0],tronco:[0,CADERA_Y,0],cabeza:[0,48,.4]};for(const s of[-1,1]){r['pierna'+s]=[s*m.cadera,24.6,0];r['rodilla'+s]=[s*m.cadera,12,0];r['pie'+s]=[s*m.cadera,1.2,-.2];r['brazo'+s]=[s*m.hombro,39.6,-.4];r['codo'+s]=[s*m.hombro,30.4,-.4];r['mano'+s]=[s*m.hombro,22.7,-.4];r['dedos'+s]=[s*m.hombro,20.35,-.4]}return r};
/* Reparto de cada parte entre dos huesos [parte, hueso de origen, (x,y,z) → [hueso A, hueso B, peso de B]] */
const PESOS={tor:()=>['tronco',(x,y)=>['cadera','tronco',suave01(-2.5,4.5,y)]],cab:()=>['cabeza',(x,y)=>['tronco','cabeza',suave01(-6.2,-3.2,y)]],
 mus:s=>['pierna'+s,(x,y)=>y>-6?['cadera','pierna'+s,1-.55*suave01(-1.5,3,y)]:['pierna'+s,'rodilla'+s,suave01(-9.8,-14.2,y)]],
 pie:s=>['rodilla'+s,(x,y)=>y>-5?['pierna'+s,'rodilla'+s,suave01(2.2,-2.2,y)]:['rodilla'+s,'pie'+s,suave01(-8.3,-9.5,y)]],
 bra:s=>['brazo'+s,(x,y)=>y>-4?['tronco','brazo'+s,1-.6*suave01(.4,3.2,y)]:['brazo'+s,'codo'+s,suave01(-7.4,-11,y)]],
 ant:s=>['codo'+s,(x,y)=>y>-4?['brazo'+s,'codo'+s,suave01(1.8,-1.8,y)]:y<-9.75&&Math.abs(x)*2+z*s*s<9&&!(z>.98&&y>-10.95)?['mano'+s,'dedos'+s,suave01(-9.75,-10.35,y)]:['codo'+s,'mano'+s,suave01(-5.6,-8.4,y)]]};
/* Las partes se esculpen en sus medidas originales y aquí se estiran a las del esqueleto */
const estirar=(n,y)=>n=='tor'?y*ESTIRA_TORSO:n=='mus'?y*1.05:n=='pie'?(y>-7?y*(y>0?1:1.23):y-1.61):y;
const cuerpos={};
/* Junta las diez partes en una malla con pesos. Se guarda por forma; el color va aparte, así 40 infectados comparten geometría. */
function cuerpoDe(o){const L=[['tor'],['cab'],['mus',-1],['mus',1],['pie',-1],['pie',1],['bra',-1],['bra',1],['ant',-1],['ant',1]].map(([n,s])=>[n,s,...formaDe(n,o,n=='bra'||n=='pie'?undefined:s)]),kf=L.map(q=>q[2]).join('·');if(cuerpos[kf])return cuerpos[kf];
 let nv=0,ni=0;for(const q of L){nv+=q[3].ran.length;ni+=q[3].idx.count}const re=reposo(o),P=new Float32Array(nv*3),N=new Float32Array(nv*3),T_=new Float32Array(nv),ran=new Uint8Array(nv),ton=new Float32Array(nv),I=new Uint32Array(ni),SI=new Uint16Array(nv*4),SW=new Float32Array(nv*4);let v=0,i0=0;
 for(const [n,s,,f] of L){const [h,peso]=PESOS[n](s),[ox,oy,oz]=re[h],c=f.ran.length,a=f.pos.array;N.set(f.nor.array,v*3);T_.set(f.tip.array,v);ran.set(f.ran,v);ton.set(f.ton,v);for(let i=0;i<c;i++){const x=a[i*3],y=a[i*3+1],z=a[i*3+2],j=v+i,[A,B,w]=peso(x,y,z);P[j*3]=x+ox;P[j*3+1]=estirar(n,y)+oy;P[j*3+2]=z+oz;SI[j*4]=iH[A];SI[j*4+1]=iH[B];SW[j*4]=1-w;SW[j*4+1]=w}for(let i=0;i<f.idx.count;i++)I[i0+i]=f.idx.array[i]+v;v+=c;i0+=f.idx.count}
 const B=THREE.BufferAttribute;return cuerpos[kf]={kf,pos:new B(P,3),nor:new B(N,3),tip:new B(T_,1),idx:new B(I,1),ran,ton,si:new B(SI,4),sw:new B(SW,4)}}
function geoPersona(o){const f=cuerpoDe(o),kc=o.det<.5&&f.kf+JSON.stringify(paletaDe(o));if(kc&&geosCuerpo[kc])return geosCuerpo[kc];const g=colorear(f,paletaDe(o));g.setAttribute('skinIndex',f.si);g.setAttribute('skinWeight',f.sw);g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,26,0),44);if(kc)geosCuerpo[kc]=g;return g}
/* Cadera, pies y manos se acomodan solos según el resto de la pose, justo antes de calcular las matrices. */
function rematarPose(u){const h=u.h,t_=h.tronco,c_=h.cadera;c_.position.copy(t_.position);c_.rotation.set(t_.rotation.x*.3,t_.rotation.y*.25,t_.rotation.z*.4);for(const s of[-1,1]){const p_=h['pierna'+s],r=h['rodilla'+s];h['pie'+s].rotation.x=Math.max(-.55,Math.min(.75,-(p_.rotation.x+r.rotation.x)*.8));h['mano'+s].rotation.x=h['codo'+s].rotation.x*.12;
  /* dedos: se cierran si empuñan algo. La izquierda que sostiene un arma vuelve la palma hacia arriba */
  const m_=s<0&&u.manoC&&u.manoC.children.some(q=>q.visible),ag=s<0?(m_?1:0):(u.apoya||0);h['dedos'+s].rotation.z=-s*(ag?1.3:.12);h['mano'+s].rotation.y=s>0?ag*1.15:0}u.apoya=0}
/* Crea el esqueleto. ext = [pierna, brazo, pierna, brazo] (impar = brazos; índice 1 es la derecha del personaje). */
function persona(op){const o={...BASE_PERSONA,...op},raiz=new THREE.Group(),h={};for(const n of HUESOS){h[n]=new THREE.Bone();h[n].name=n}
 raiz.add(h.cadera,h.tronco,h['pierna-1'],h.pierna1);h.tronco.add(h.cabeza,h['brazo-1'],h.brazo1);const ext=[];[-1,1].forEach((s,i)=>{h['pierna'+s].add(h['rodilla'+s]);h['rodilla'+s].add(h['pie'+s]);h['brazo'+s].add(h['codo'+s]);h['codo'+s].add(h['mano'+s]);h['mano'+s].add(h['dedos'+s]);h['pierna'+s].userData={parte:'pierna',limbo:i*2,art:h['rodilla'+s]};h['brazo'+s].userData={parte:'brazo',limbo:i*2+1,art:h['codo'+s]};h['brazo'+s].rotation.order='YXZ';ext.push(h['pierna'+s],h['brazo'+s])});
 const malla=new THREE.SkinnedMesh(new THREE.BufferGeometry(),matCuerpo);malla.castShadow=malla.receiveShadow=true;raiz.add(malla);
 raiz.userData={ext,tronco:h.tronco,cabeza:h.cabeza,h,malla,telas:[]};raiz.rotation.order='YXZ';vestirPersona(raiz,o);raiz.updateMatrixWorld=function(f){rematarPose(this.userData);THREE.Object3D.prototype.updateMatrixWorld.call(this,f)};S.add(raiz);cuerposD.add(raiz);return raiz}
/* Cambia cuerpo y ropa sin tocar el esqueleto: lo que cuelga de los huesos (el arma) se conserva. */
function vestirPersona(raiz,op){const o={...BASE_PERSONA,...op},u=raiz.userData,g=geoPersona(o),re=reposo(o),h=u.h;if(u.op&&u.op.det>=.5&&u.malla.geometry!==g)u.malla.geometry.dispose();u.malla.geometry=g;
 const de={cadera:0,tronco:0,cabeza:'tronco'};for(const s of[-1,1]){de['pierna'+s]=0;de['rodilla'+s]='pierna'+s;de['pie'+s]='rodilla'+s;de['brazo'+s]='tronco';de['codo'+s]='brazo'+s;de['mano'+s]='codo'+s;de['dedos'+s]='mano'+s}for(const n of HUESOS){const p_=de[n]?re[de[n]]:[0,0,0];h[n].position.set(re[n][0]-p_[0],re[n][1]-p_[1],re[n][2]-p_[2])}
 if(u.malla.skeleton)u.malla.skeleton.dispose();u.malla.bind(new THREE.Skeleton(HUESOS.map(n=>h[n]),HUESOS.map(n=>new THREE.Matrix4().makeTranslation(-re[n][0],-re[n][1],-re[n][2]))),new THREE.Matrix4());
 u.op=o;u.escala=ESCALA_PERSONA*o.talla;raiz.scale.setScalar(u.escala);if(u.telas)coserTelas(raiz);return raiz}
/* Nivel de detalle: de lejos los infectados y civiles usan una malla de unos 5.000 triángulos con los mismos huesos y colores */
function detalleLejos(m,lejos){const u=m.userData;if(!u.malla||!!u.lejos==lejos)return;u.lejos=lejos;if(lejos&&!u.geoL){u.geoC=u.malla.geometry;u.geoL=geoPersona({...u.op,det:DET_Z*.45*calidadCuerpo})}else if(lejos)u.geoC=u.malla.geometry;u.malla.geometry=lejos?u.geoL:u.geoC}
/* Un miembro suelto: las mismas partes, sin esqueleto, para que salga volando */
function miembro(raiz,limbo){const u=raiz.userData,o=u.op,s=limbo<2?-1:1,b=limbo%2,h=u.ext[limbo],g=new THREE.Group(),pal=paletaDe(o),pieza=(n,l)=>{const m=new THREE.Mesh(colorear(formaDe(n,o,l)[1],pal),matCuerpoSuelto);m.scale.y=n=='mus'?1.05:n=='pie'?1.15:1;m.castShadow=true;return m};g.add(pieza(b?'bra':'mus',b?undefined:s));const art=new THREE.Group();art.position.copy(h.userData.art.position);art.rotation.copy(h.userData.art.rotation);art.add(pieza(b?'ant':'pie',b?s:undefined));g.add(art);h.updateWorldMatrix(true,false);h.matrixWorld.decompose(g.position,g.quaternion,g.scale);g.scale.setScalar(u.escala);return g}
const cortar=(h,si)=>h.scale.setScalar(si?1e-4:1);
/* Cápsulas de choque de cada hueso: [hueso, a, b, radio, parte, limbo]. Sirven para las balas y para la tela. */
const CAPSULAS=[['tronco',[0,-1,0],[0,13.4,0],5.1,'torso'],['cabeza',[0,-1.6,.3],[0,1.6,-.1],3.9,'cabeza'],...[-1,1].flatMap((s,i)=>[['pierna'+s,[0,0,0],[0,-12.6,0],2.9,'pierna',i*2],['rodilla'+s,[0,0,0],[0,-12,.6],2.1,'pierna',i*2],['brazo'+s,[0,.4,0],[0,-9.2,0],2,'brazo',i*2+1],['codo'+s,[0,0,0],[0,-10.6,.3],1.6,'brazo',i*2+1]])];
/* Marcha: zancada, balanceo de cadera y contrapeso de brazos. f = fase, v = intensidad 0..1.5 */
function andar(o,f,v=1){const u=o.userData,[pi,bi,pd,bd]=u.ext,s=Math.sin(f)*.62*v,c_=Math.cos(f);
 pi.rotation.set(s,0,0);pd.rotation.set(-s,0,0);bi.rotation.set(-s*.85,0,-.07);bd.rotation.set(s*.85,0,.07);
 pi.userData.art.rotation.x=.08+Math.max(0,-c_)*1.2*v;pd.userData.art.rotation.x=.08+Math.max(0,c_)*1.2*v;
 bi.userData.art.rotation.x=-.22-Math.max(0,s)*.9-v*.3;bd.userData.art.rotation.x=-.22-Math.max(0,-s)*.9-v*.3;
 u.tronco.rotation.set(.05+v*.1,s*.16,0);u.tronco.position.y=CADERA_Y+Math.abs(Math.sin(f))*.9*v-.4*v;u.cabeza.rotation.set(-v*.07,-s*.12,0)}
const TIPOS_Z={
 deambulante:{n:'Deambulante',prob:.6,v:[.55,1.1],h:6,plata:15,talla:1,encorva:.28},
 agresivo:{n:'Agresivo',prob:.82,v:[2.6,3.3],h:5,plata:30,talla:.98,encorva:.42,rapido:true,ojos:'#c8321c'},
 acechador:{n:'Acechador',prob:.9,v:[3.4,3.9],h:4,plata:35,talla:.95,encorva:.75,rapido:true,quieto:true,ojos:'#c8a040'},
 resonante:{n:'Resonante',prob:.96,v:[.8,1],h:8,plata:50,talla:1.02,encorva:.1,grita:true,ojos:'#8aa8b8'},
 terminal:{n:'Terminal',prob:1,v:[1,1.3],h:22,plata:90,talla:1.16,encorva:.35,gordo:1.18,ojos:'#b85a34'}};
function tipoZombi(){const r=Math.random();for(const k_ in TIPOS_Z)if(r<TIPOS_Z[k_].prob)return k_}
const ropaZ=[['#5b4a3a','#3c3a34'],['#56606b','#2e3238'],['#6b3f3f','#35302a'],['#4a5a44','#4a4030'],['#7a7060','#2a3040'],['#5e4a62','#38332c']],pielZ=['#83877a','#938c7e','#74807a','#9b9080'];let nZ=0;
/* Pocas formas y muchos colores: los infectados comparten mallas y no se esculpe nada en plena partida. */
const formasZ=[{sexo:'h',peinado:'rapado',prenda:'camisa'},{sexo:'h',peinado:'entradas',prenda:'deportiva',corte:'deportivo',calzado:'tenis'},{sexo:'m',peinado:'largo',prenda:'camiseta'},{sexo:'h',peinado:'despeinado',prenda:'camiseta',descalzo:true},{sexo:'m',peinado:'cola',prenda:'esqueleto'}];
const opZombi=(i,q)=>{const [camisa,pantalon]=ropaZ[i%6],f=q.gordo?formasZ[0]:formasZ[i%5];return{...f,zombi:true,camisa,camisa2:oscurecer(camisa,.7),pantalon,piel:pielZ[(i>>1)%4],pelo:i%3?'#1c1a12':'#4a4640',ojos:q.ojos||'#a8a890',talla:q.talla,gordo:q.gordo||1,det:DET_Z*calidadCuerpo}};
function crearZombi(e){return persona(opZombi(nZ++,TIPOS_Z[e.tipo||'deambulante']))}
const ropaC=[['#2e86c1','#2f3a4a'],['#d4b03f','#3a2f28'],['#8e44ad','#2f4a73'],['#dedad0','#4a4030'],['#c86a22','#2a2e34'],['#16a085','#3a3444']];let nC=0;
function crearCivil(q){const i=nC++,[camisa,pantalon]=ropaC[i%6],m=i%2;return persona({sexo:m?'m':'h',camisa,pantalon,calzado:'tenis',bota:['#d8d4cc','#2a3a5a','#3a2a1e'][i%3],corte:['largo','falda','deportivo','largo'][i%4]=='falda'&&!m?'largo':['largo','corto','deportivo','largo'][i%4],piel:['#b98260','#8f5e40','#c99874'][i%3],pelo:['#1c130d','#3a2416'][i%2],peinado:m?['cola','bob'][i%4>1?1:0]:['corto','degradado'][i%4>1?1:0],prenda:['camiseta','polo'][i%4>1?1:0],casco:q.casco||false,det:DET_Z*calidadCuerpo})}
/* El protagonista. "personaje" es lo que se elige en el creador y se guarda con la partida. */
const PERSONAJE_BASE={nombre:'Alex',sexo:'h',ancho:1,talla:1,rostro:0,peinado:'despeinado',barba:'sombra',prenda:'chaqueta',patron:'liso',corte:'cargo',gorro:'no',mochila:'militar',guante:true,piel:'#b98260',pelo:'#1c130d',ojos:'#3a2416',camisa:'#2c3440',camisa2:'#6a6f74',pantalon:'#2a2c30',bota:'#2e241c',gorroC:'#e4d3a4',mochilaC:'#5a4a30',calzado:'bota',gafas:'no',reloj:'no',manilla:false,cadena:false,abrigo:'no',abrigoC:'#8a3a2a',acento:'#c8202a',aretes:'no',cara:'no',tatuaje:'no',bolso:'no',caraC:'#1c1e22',bolsoC:'#5a3018',mascota:'mateo'};
let personaje={...PERSONAJE_BASE};
const heroe=persona({...personaje,det:DET_HEROE*calidadCuerpo});
function vestirHeroe(op){personaje={...PERSONAJE_BASE,...op};vestirPersona(heroe,{...personaje,det:DET_HEROE*calidadCuerpo})}
const flecha=new THREE.Mesh(new Molde().pon(new THREE.ConeGeometry(5,13,4).rotateX(Math.PI/2),'#ffc21a',{z:5,sy:.35,luz:.9}).caja('#ffc21a',3,1.4,10,0,0,-5,{luz:.9}).geo(),matMate);S.add(flecha);
const vivos=new Map();
function sincronizar(lista,crear,poner){for(const o of lista){if(!vivos.has(o))vivos.set(o,crear(o));poner(o,vivos.get(o))}}
let ax=0,ay=0;
