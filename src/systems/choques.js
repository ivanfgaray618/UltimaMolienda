/* Vehículos como cuerpos: masa, agarre de cada eje, choques con impulso y daño en el sitio exacto del golpe.
   5 unidades = 1 m y 60 ticks = 1 s: 1 u/tick son 12 m/s (43 km/h) y 1 m/s² son .00139 u/tick². */
const KMH=43.2,G_V=.01363,ACEL_SI=5/3600;
/* masa en kg (motos y bicicletas, con quien las monta), potencia en kW y resistencia al aire (Cd·A) */
const REALES_V={panelera:[183,6.1,.55],nkd:[195,8.3,.52],clasica:[210,9.2,.55],bws:[193,7.2,.6],trocha:[193,9,.56],dt125:[190,11,.56],dt175:[186,12.8,.56],xtz250:[225,15.6,.56],cuatri:[350,17,.8],cuatriR:[305,34,.78],mt:[244,31,.5],deportiva:[215,14.6,.34],willys:[1180,46,1.15],taxi:[960,49,.68],logan:[1150,63,.7],duster:[1370,84,.85],prado:[2180,121,1.02],txl:[2480,202,1.05],raptor:[2660,331,1.2],bici:[89,.33,.5],bmx:[91,.36,.52],patineta:[93,.75,.58],patinetaR:[108,2.2,.6]};
for(const id in REALES_V)if(MODELOS_MOTO[id])[MODELOS_MOTO[id].masa,MODELOS_MOTO[id].kw,MODELOS_MOTO[id].cda]=REALES_V[id];
const esBici=m=>m.mo.tipo=='bici';
function datosV(m){if(m.dV&&m.dV.mo===m.mo)return m.dV;const mo=m.mo,q=m.g.userData.q,a=q?q.ejes[0]:mo.tipo=='bici'?2.6:EJE,b=q?-q.ejes[1]:a,l=mo.carro?mo.l:esCuatri(m)?9.6:mo.tipo=='bici'?8.6:9.8,w=mo.carro?mo.w:esCuatri(m)?6:mo.tipo=='bici'?1.7:2.4;return m.dV={mo,a,b,L:a+b,l,w,masa:mo.masa||1000,i:(l*l+w*w)/12,kw:(mo.kw||50)*(mo.acel/(MODELOS_MOTO[m.id].acel||mo.acel))}}
/* Agarre del piso bajo el vehículo: asfalto seco, mojado, tierra o agua */
function agarreV(m){const mo=m.mo,calle=dentro(m.x,m.y)&&(grid[idx(m.x,m.y)]==2||realce(m.x,m.y)),todo=mo.tipo=='trocha'||mo.todoterreno;let u=calle?1.16:todo?.94:.72;u*=1+(.85-mo.agarre)*1.1;u*=1-.3*(clima.mojado||0)*(calle?1:.6);if(enAgua(m.x,m.y))u*=.6;return u}
const pegaV=x=>x/Math.pow(1+Math.pow(Math.abs(x),2.4),1/2.4);
/* Volante, motor, frenos y llantas. gas 1/-1, dirG 1 = derecha. Devuelve [adelante, izquierda] en el marco del vehículo. */
function rodarV(m,gas,dirG,fmano){const D=datosV(m),mo=m.mo,[fx,fz]=adelante(m.r),moto=!mo.carro&&mo.tipo!='bici'&&mo.tipo!='cuatri';let vf=m.vx*fx+m.vy*fz,vl=m.vx*fz-m.vy*fx,w=m.w||0;const mu=agarreV(m),G=mu*G_V,av=Math.abs(vf),ll=m.llantas||[0,0,0,0],dos=!m.g.userData.q,fl=dos?[ll[1],ll[0]]:[(ll[0]+ll[1])/2,(ll[2]+ll[3])/2],pg=moto&&!fmano?1.2:1,muF=G*pg*(1-.55*fl[0]),muR=G*pg*(1-.55*fl[1]);
 /* la dirección se cierra con la velocidad: lo que dan las llantas y un poco más */m.giro+=(dirG-m.giro)*(dos&&mo.tipo!='bici'?dirG?.13+.1/(1+av*1.5):.2:dirG?.085+.06/(1+av*2):.17);const tope=Math.min(mo.carro?.6:.68,Math.atan(D.L*G*(moto?1.2:1.02)/Math.max(.02,vf*vf))+(moto?.06:dos?.045:.075)),de=-m.giro*tope*(moto?mandoDel(m):1)+(m.desv||0)*Math.min(1,av*2)+(dos?0:((ll[1]||0)-(ll[0]||0))*.05*Math.min(1,av*2));
 let ax=0;const pr=pendienteEn(m.x,m.y,fx,fz),vs=Math.max(2.4,av*12),caja=mo.tipo=='bici'?1:cajaDeCambios(m,vf,gas),vivo=(m.motor===undefined||m.motor>0),tr=mo.carro&&!mo.todoterreno?.62:mo.carro?.95:.8;
 if(gas>0&&vivo){const P=D.kw*1000*(moto?1.18:.86)*Math.min(1,caja)*(m.motor===undefined?1:.45+.55*m.motor/100),f=P/(D.masa*vs)*ACEL_SI;ax+=Math.min(G*tr,f)*gas*Math.min(1,Math.max(0,1-vf/mo.max)*7)}
 else if(gas<0){if(vf>.04)ax-=G*(mo.tipo=='bici'?.55:.86)*Math.min(1.25,(mo.freno||.036)/.036)*-gas;else if(vivo&&vf>-(mo.carro?.42:moto?.17:.12))ax-=(moto?.0046:.0052)*-gas}
 if(fmano&&av>.01)ax-=Math.sign(vf)*G*.42;const antes=vf;vf+=ax;if(gas<0&&antes>.04&&vf<0)vf=0;if(fmano&&antes*vf<0)vf=0;
 /* aire, rodadura, freno de motor, llantas bajas y cuesta */vf-=Math.sign(vf)*Math.min(Math.abs(vf),(.6*mo.cda/D.masa*(av*12)*(av*12)*ACEL_SI+G_V*(mu<1&&!mo.todoterreno?.03:mo.tipo=='bici'?.007:.013)+(gas>0||mo.tipo=='bici'?0:.0011)+G_V*.07*(fl[0]+fl[1])));if(!(Math.abs(vf)<.05&&gas==0))vf-=G_V*pr/Math.hypot(1,pr);else if(!gas)vf=0;
 /* eje delantero y trasero por separado: de ahí salen el subviraje, el derrape y el freno de mano */const uso=Math.min(.95,Math.abs(ax)/G),t_=Math.max(0,Math.min(1,(vf-.32)/.3)),wk=vf*Math.tan(de)/D.L;
 if(t_>0){const aF=Math.atan2(vl+w*D.a,av)-de,aR=Math.atan2(vl-w*D.b,av),fF=-muF*(D.b/D.L)*pegaV(aF*16)*Math.sqrt(1-uso*uso*(gas<0?.55:.12)),fR=-muR*(D.a/D.L)*pegaV(aR*23)*(fmano?.34:Math.sqrt(1-uso*uso*(gas>0&&!mo.carro?.5:gas>0?.3:.4)));vl+=fF*Math.cos(de)+fR-w*vf;vf+=w*vl*.98;w+=(D.a*fF-D.b*fR)/(D.a*D.b);if(!fmano&&Math.abs(vl)>.13*av)vl*=.955}
 else vl-=Math.sign(vl)*Math.min(Math.abs(vl),G*.9);m.w=wk+(w-wk)*(t_>0?t_*.999:Math.max(0,Math.min(1,Math.abs(w-wk)>.02?.9:0)));if(t_<1)vl*=1-.35*(1-t_);m.vf=vf;return[vf,vl]}
/* --- Contornos --- */
function puntosV(m,x,y,r,g=0){const D=datosV(m),s=Math.sin(r),c_=Math.cos(r),A=D.w/2+g,B=D.l/2+g,l=D.w<3?[[0,B],[0,-B],[0,0]]:[[A,B],[-A,B],[A,-B],[-A,-B],[0,B],[0,-B],[A,0],[-A,0],[A,B/2],[-A,B/2],[A,-B/2],[-A,-B/2]];return l.map(([u,v])=>[x+c_*u+s*v,y-s*u+c_*v])}
/* Impulso en un punto contra algo inmóvil. n sale del obstáculo. Devuelve el cambio de velocidad. */
function impulsoFijo(m,X,Y,nx,ny,e=.12,mu=.45){const D=datosV(m),a=X-m.x,b=Y-m.y,vx=m.vx+(m.w||0)*b,vy=m.vy-(m.w||0)*a,vn=vx*nx+vy*ny;if(vn>=0)return 0;const cn=b*nx-a*ny,j=-(1+e)*vn/(1+cn*cn/D.i),tx=-ny,ty=nx,vt=vx*tx+vy*ty,ct=b*tx-a*ty,jt=Math.max(-mu*j,Math.min(mu*j,-vt/(1+ct*ct/D.i))),Jx=nx*j+tx*jt,Jy=ny*j+ty*jt;m.vx+=Jx;m.vy+=Jy;m.w=(m.w||0)+(b*Jx-a*Jy)/D.i;return j}
/* Avanza contra casas, postes y muros. Choca en la esquina que toca, gira y resbala por la pared. */
function avanzarCuerpo(m,alto){const D=datosV(m),r0=m.r;m.r+=m.w||0;if(m.w&&!libreVeh(m,m.x,m.y,alto)){m.r=r0;m.w*=-.15}
 const v=Math.hypot(m.vx,m.vy);if(v<1e-4)return 0;if(libreVeh(m,m.x+m.vx,m.y+m.vy,alto)){m.x+=m.vx;m.y+=m.vy;return 0}
 /* primero lo que se rompe: postes, canecas, materas */const n0=rotas.length;if(v>.25){const [dx,dy]=[m.vx/v,m.vy/v];romperCerca(m.x+dx*D.l*.5,m.y+dy*D.l*.5,mz_(D),dx,dy,v*Math.min(1.5,Math.sqrt(D.masa/600)));if(rotas.length>n0&&libreVeh(m,m.x+m.vx,m.y+m.vy,alto)){const q=rotas[rotas.length-1],dv=v*Math.min(.6,(q.tipo=='farol'?160:35)/D.masa+.03);m.vx*=1-dv/v;m.vy*=1-dv/v;golpeVeh(m,dv*1.6,m.x+dx*D.l*.5,m.y+dy*D.l*.5,-dx,-dy);m.x+=m.vx;m.y+=m.vy;return dv}}
 let dv=0,gx=0,gy=0,mx=0,my=0;const tapa=(a,b)=>!dentro(a,b)||choca(a,b,alto);for(const [X,Y] of puntosV(m,m.x+m.vx,m.y+m.vy,m.r,.35)){if(!tapa(X,Y))continue;let [nx,ny]=normalMuro(X-m.vx/v*.5,Y-m.vy/v*.5,tapa);if(!nx&&!ny||nx*m.vx+ny*m.vy>0&&!m.w){nx=-m.vx/v;ny=-m.vy/v}const j=impulsoFijo(m,X,Y,nx,ny);if(j>dv){dv=j;gx=X;gy=Y;mx=nx;my=ny}}
 if(!dv){/* solo roza con la holgura de la carrocería */const nx=-m.vx/v,ny=-m.vy/v;dv=v*.4;gx=m.x-nx*D.l/2;gy=m.y-ny*D.l/2;mx=nx;my=ny;if(libreVeh(m,m.x+m.vx,m.y,alto)){m.vy*=-.1;dv=Math.abs(m.vy)*.4}else if(libreVeh(m,m.x,m.y+m.vy,alto)){m.vx*=-.1;dv=Math.abs(m.vx)*.4}else{m.vx*=-.12;m.vy*=-.12}}
 if(libreVeh(m,m.x+m.vx,m.y+m.vy,alto)){m.x+=m.vx;m.y+=m.vy}else if(libreVeh(m,m.x+m.vx,m.y,alto))m.x+=m.vx;else if(libreVeh(m,m.x,m.y+m.vy,alto))m.y+=m.vy;else if(!libreVeh(m,m.x,m.y,alto))for(let i=0;i<8;i++){const a=i*.785;if(libreVeh(m,m.x+Math.sin(a)*2,m.y+Math.cos(a)*2,alto)){m.x+=Math.sin(a)*.5;m.y+=Math.cos(a)*.5;break}}
 golpeVeh(m,dv,gx,gy,mx,my);return dv}
const mz_=D=>D.w<3?4:D.w*.75;
/* --- Choque entre dos vehículos: rectángulos que se empujan según su masa --- */
function cruceV(A,B){const a=datosV(A),b=datosV(B),dx=A.x-B.x,dy=A.y-B.y;let pen=1e9,nx=0,ny=0;const ej=(m,D)=>{const s=Math.sin(m.r),c_=Math.cos(m.r);return[[s,c_,D.l/2],[c_,-s,D.w/2]]},EA=ej(A,a),EB=ej(B,b);for(const [x,y] of[...EA,...EB]){let r=0;for(const [u,v,h] of[...EA,...EB])r+=Math.abs(u*x+v*y)*h;const d=dx*x+dy*y,p_=r-Math.abs(d);if(p_<=0)return null;if(p_<pen){pen=p_;const s=d<0?-1:1;nx=x*s;ny=y*s}}
 let X=0,Y=0,n=0;const en=(m,D,x,y)=>{const u=x-m.x,v=y-m.y,s=Math.sin(m.r),c_=Math.cos(m.r);return Math.abs(u*c_-v*s)<=D.w/2+.1&&Math.abs(u*s+v*c_)<=D.l/2+.1};for(const [x,y] of puntosV(A,A.x,A.y,A.r))if(en(B,b,x,y)){X+=x;Y+=y;n++}for(const [x,y] of puntosV(B,B.x,B.y,B.r))if(en(A,a,x,y)){X+=x;Y+=y;n++}if(!n){X=(A.x*b.w+B.x*a.w)/(a.w+b.w);Y=(A.y*b.w+B.y*a.w)/(a.w+b.w);n=1}return{pen,nx,ny,x:X/n,y:Y/n}}
/* ¿Este juego decide cómo se mueve ese vehículo? En línea cada quien responde por el suyo. */
const gobierna=m=>!enRed()||(p.moto===m?!p.asiento:red.soy=='anfitrion'&&!(m.con&&m.con!==yo.id));
const velV=m=>m.vx===undefined?[0,0]:m.mv&&!gobierna(m)?m.mv:[m.vx,m.vy];
/* Un vehículo del tráfico deja el riel y pasa a moverse como cuerpo libre */
function soltarRiel(m,n=130){if(m.piloto&&!(m.libreT>0)){const [fx,fz]=adelante(m.r),v=m.piloto.va||0;m.vx=fx*v;m.vy=fz*v;m.w=0}m.libreT=Math.max(m.libreT||0,n)}
function chocarV(A,B){if(Math.abs((A.alt||0)-(B.alt===undefined?A.alt:B.alt))>7)return;const q=cruceV(A,B);if(!q)return;if(B.piloto&&!(B.libreT>0))soltarRiel(B,8);if(A.piloto&&!(A.libreT>0))soltarRiel(A,8);
 const a=datosV(A),b=datosV(B),fijo=B.vx===undefined,mvA=gobierna(A),mvB=!fijo&&gobierna(B),iA=1/a.masa,iB=fijo?1/(b.masa*3):1/b.masa,[avx,avy]=velV(A),[bvx,bvy]=velV(B),ra=[q.x-A.x,q.y-A.y],rb=[q.x-B.x,q.y-B.y],wa=A.w||0,wb=B.w||0,vx=avx+wa*ra[1]-bvx-wb*rb[1],vy=avy-wa*ra[0]-bvy+wb*rb[0],vn=vx*q.nx+vy*q.ny;
 /* separa primero, sin meter a nadie en una pared */const sB=mvB?(mvA?iB/(iA+iB):1):0,mueve=(m,x,y)=>{if(libreVeh(m,m.x+x,m.y+y)){m.x+=x;m.y+=y;return true}};const pe=Math.min(1.6,q.pen);if(mvB&&!mueve(B,-q.nx*pe*sB,-q.ny*pe*sB)&&mvA)mueve(A,q.nx*pe,q.ny*pe);else if(mvA)mueve(A,q.nx*pe*(1-sB),q.ny*pe*(1-sB));if(vn>=0)return;
 const ca=ra[1]*q.nx-ra[0]*q.ny,cb=rb[1]*q.nx-rb[0]*q.ny,K=iA*(1+ca*ca/a.i)+iB*(1+cb*cb/b.i),j=-(1.16)*vn/K,tx=-q.ny,ty=q.nx,vt=vx*tx+vy*ty,ta=ra[1]*tx-ra[0]*ty,tb=rb[1]*tx-rb[0]*ty,Kt=iA*(1+ta*ta/a.i)+iB*(1+tb*tb/b.i),jt=Math.max(-.4*j,Math.min(.4*j,-vt/Kt)),Jx=q.nx*j+tx*jt,Jy=q.ny*j+ty*jt;
 if(mvA){A.vx+=Jx*iA;A.vy+=Jy*iA;A.w=wa+(ra[1]*Jx-ra[0]*Jy)*iA/a.i;golpeVeh(A,j*iA,q.x,q.y,q.nx,q.ny,B)}
 if(mvB){B.vx-=Jx*iB;B.vy-=Jy*iB;B.w=wb-(rb[1]*Jx-rb[0]*Jy)*iB/b.i;soltarRiel(B);golpeVeh(B,j*iB,q.x,q.y,-q.nx,-q.ny,A)}else if(!fijo&&enRedCliente()&&!B.con&&B.nid&&t-(B.tEmp||-9)>5){B.tEmp=t;alAnfitrion({k:'empuja',id:B.nid,x:r2(-Jx*iB),y:r2(-Jy*iB),w:r2(-(rb[1]*Jx-rb[0]*Jy)*iB/b.i),px:r1(q.x),py:r1(q.y),nx:r2(-q.nx),ny:r2(-q.ny)})}}
/* Parejas que se tocan. Solo mira alrededor de lo que se mueve. */
function avanzarChoques(){for(const A of motos){const v=A.piloto&&!(A.libreT>0)?0:Math.hypot(...velV(A));if(!(p.moto===A&&!p.asiento||A.corre||v>.03))continue;const D=datosV(A),R_=D.l/2+16;
  for(const B of motos){if(B===A||Math.abs(B.x-A.x)>R_+2||Math.abs(B.y-A.y)>R_+2)continue;if((B.corre||p.moto===B||Math.hypot(...velV(B))>.03)&&motos.indexOf(B)<motos.indexOf(A)&&!(B.piloto&&!(B.libreT>0)))continue;chocarV(A,B)}
  for(const B of chatarra)if(Math.abs(B.x-A.x)<R_&&Math.abs(B.y-A.y)<R_)chocarV(A,B);
  /* carros parqueados o abandonados: al tocarlos pasan a ser vehículos de verdad */if(v>.05)for(const o of cosasCerca(A.x+A.vx*2,A.y+A.vy*2,D.l/2+1))if(o.tipo=='auto'){const q=despertarAuto(o);if(q)chocarV(A,q)}}}
/* --- Carros parqueados y abandonados --- */
/* Tres de cada cuatro vehículos sueltos se pueden robar: el resto tiene candado, no tiene batería o está sin motor */
const TRABAS=['Tiene candado y cadena','No tiene batería','Le quitaron el motor','Tiene la dirección trabada'];
function trabaDe(x,y){const h=Math.abs(Math.sin(x*12.9898+y*78.233)*43758.5453)%1;return h<.765?null:TRABAS[(h*400|0)%4]}
function despertarAuto(o,nid){if(o.rota)return null;const i=cosas.indexOf(o);if(enRedCliente()&&!nid){if(t-(o.tPide||-99)>40){o.tPide=t;alAnfitrion({k:'desp',i})}return null}if(motos.length>112&&!nid)return null;
 o.rota=true;rotas.push(o);o.mj.quitar(o.i);Object.assign(o.ob,{w:0,d:0,radio:0});const q=o.q,h=Math.abs(Math.sin(o.x*3.7+o.z)*999)%1,m=nuevaMoto(q.id||'logan',o.x,o.z,o.r,{color:q.color,traba:trabaDe(o.x,o.z),alarma:!!q.limpio&&h>.6,gas:q.limpio?40+h*55:12+h*45});m.salud=q.limpio?100:62+h*30;m.motor=q.limpio?100:45+h*45;m.deCosa=i;if(!enHistoria())m.usada=true;if(nid)m.nid=nid;else if(mandaR()){m.nid=red.nidM++;aTodos({k:'auto',i,n:m.nid})}return m}
/* --- Daño --- */
const _gv=new THREE.Vector3(),_gn=new THREE.Vector3(),_gm=new THREE.Matrix4(),azarV=(a,b,c_)=>{const q=Math.sin(a*12.98+b*78.23+c_*37.72)*43758.54;return q-Math.floor(q)};
const cuerposV=m=>{const u=m.g.userData;return[u.incl.children.find(q=>q.isMesh),m.mo.carro?null:u.dir&&u.dir.children.find(q=>q.isMesh)].filter(Boolean)};
/* Hunde la chapa alrededor de un punto, en la dirección del golpe. Pela la pintura, estrella los vidrios y apaga las luces que alcanza. */
function deformar(m,X,Y,Z,nx,ny,nz,prof,radio,o={}){const u=m.g.userData;m.g.updateMatrixWorld(true);m.danado=true;for(const ma of cuerposV(m)){let g=ma.geometry;const L=ma.worldToLocal(_gv.set(X,Y,Z)),N=_gn.set(nx,ny,nz).transformDirection(_gm.copy(ma.matrixWorld).invert());if(!ma.userData.suya){g=ma.geometry=g.clone();ma.userData.suya=true;g.userData.base=g.attributes.position.array.slice();(u.propias=u.propias||[]).push(g)}
  const P=g.attributes.position.array,Q=g.attributes.normal.array,K=g.attributes.color.array,A=g.attributes.aMat&&g.attributes.aMat.array,B=g.userData.base,r2_=radio*radio,max=Math.max(.5,Math.min(m.mo.carro?3:1,prof*1.6));let toco=false;
  for(let i=0;i<P.length;i+=3){const a=B[i]-L.x,b=(B[i+1]-L.y)*.62,c_=B[i+2]-L.z,d=a*a+b*b+c_*c_;if(d>r2_)continue;const f0=1-d/r2_,f=f0*f0,vi=A&&A[i+1]<.06&&K[i]<=1,lu=K[i]>1||K[i+1]>1||K[i+2]>1;toco=true;
   if(prof>0&&!o.soloVidrio){const a_=azarV(Math.round(B[i]*1.4),Math.round(B[i+1]*1.6),Math.round(B[i+2]*1.4)),h=prof*f*(.55+.9*a_);P[i]+=N.x*h;P[i+1]+=N.y*h-prof*f*.12*a_;P[i+2]+=N.z*h;const x=P[i]-B[i],y=P[i+1]-B[i+1],z_=P[i+2]-B[i+2],l=Math.hypot(x,y,z_);if(l>max){const k_=max/l;P[i]=B[i]+x*k_;P[i+1]=B[i+1]+y*k_;P[i+2]=B[i+2]+z_*k_}const e=Math.min(.75,prof*.8)*f;let qx=Q[i]+(a_-.5)*2*e,qy=Q[i+1]+(azarV(a_,B[i],3)-.5)*2*e,qz=Q[i+2]+(azarV(a_,B[i+2],7)-.5)*2*e;const n=Math.hypot(qx,qy,qz)||1;Q[i]=qx/n;Q[i+1]=qy/n;Q[i+2]=qz/n}
   if(lu){if(prof>.25&&f0>.3){K[i]*=.04;K[i+1]*=.04;K[i+2]*=.04}}else if(vi){if(o.vidrio&&f0>.12){const a_=azarV(Math.round(B[i]*3),Math.round(B[i+1]*3),Math.round(B[i+2]*3));if(o.vidrio>1){K[i]=K[i+1]=K[i+2]=.012;A[i+1]=.95}else{const w=a_>.42?.5+a_*.2:.05;K[i]=w*.92;K[i+1]=w;K[i+2]=w;A[i+1]=.4}}}
   else if(prof>.12&&f0>.45&&A&&A[i+1]<.5&&azarV(Math.round(B[i]*2.2),Math.round(B[i+1]*2.6),Math.round(B[i+2]*2.2))<Math.min(.7,prof*.7)*f0){K[i]=.17;K[i+1]=.165;K[i+2]=.16;A[i]=.75;A[i+1]=.55}}
  if(toco)for(const k_ of['position','normal','color','aMat'])if(g.attributes[k_])g.attributes[k_].needsUpdate=true}
 if(o.vidrio>1&&m.id=='willys')for(const q of u.incl.children)if(q.material===vidrioWillys)q.visible=false}
const cristales=(x,y,z_,nx,nz,n=16)=>{sonar('vidrio',x,z_);for(let i=0;i<n;i++)humos.echar(x+azarE(-1.4,1.4),y+azarE(-.5,.8),z_+azarE(-1.4,1.4),{vx:nx*.2+azarE(-.25,.25),vy:azarE(.02,.35),vz:nz*.2+azarE(-.25,.25),color:i%3?'#cfe4ea':'#8fb0b8',tam:azarE(.18,.42),vida:azarE(40,80),grav:.03,rebote:.35,alfa:.9})};
function astilla(m,x,y,z_,vx,vz,f=1){const c=m.color||m.mo.color,g=geoCache('astillaV',()=>esculpir(new THREE.BoxGeometry(1.3,.07,.7,4,1,3),(a,b,d)=>[a,b+Math.sin(a*4)*.09+Math.cos(d*5)*.07,d])),k_='astilla'+c,mat=astilla[k_]||(astilla[k_]=new THREE.MeshStandardMaterial({color:c,metalness:.4,roughness:.4,side:THREE.DoubleSide})),q=new THREE.Mesh(g,mat);q.castShadow=true;q.scale.setScalar(azarE(.5,1.3)*f);resto(q,x,y,z_,vx*.4+azarE(-.3,.3),azarE(.15,.55),vz*.4+azarE(-.3,.3),900,.15)}
/* Golpe de carrocería. dv: cambio de velocidad (u/tick). n apunta hacia adentro del vehículo. eco: solo se ve, el daño lo cuenta otro. */
function golpeVeh(m,dv,x,z_,nx,nz,otro,eco){const kmh=dv*KMH,D=datosV(m),ca=m.mo.carro,pr=p.moto===m;if(kmh<2.5)return;const y=(m.alt||0)+(ca?Math.min(m.mo.h*.42,3.6):esBici(m)?2.6:3);
 if(t-(m.tGol||-99)<7&&kmh<(m.kGol||0)*1.2)return;m.tGol=t;m.kGol=kmh;
 /* leve: rayón y ruido seco */const f=Math.min(1,kmh/60);sonar(kmh<12?'roce':kmh<38?'choque':'choqueG',x,z_);if(kmh<6)return;
 const s=Math.sin(m.r),c_=Math.cos(m.r),u=(x-m.x)*c_-(z_-m.y)*s,v=(x-m.x)*s+(z_-m.y)*c_,B=D.l/2,del=v>B*.55,tras=v<-B*.55;
 deformar(m,x,y,z_,nx,0,nz,ca?.12+f*2.5:.08+f*.7,ca?2.4+f*6.2:1.6+f*2,{vidrio:!ca?0:kmh>46?2:kmh>24?1:0});
 for(let i=0;i<4+kmh/5;i++)brasas.echar(x,y+azarE(-1,1),z_,{vx:nx*azarE(0,.4)+azarE(-.3,.3),vy:azarE(0,.45),vz:nz*azarE(0,.4)+azarE(-.3,.3),color:i%3?'#ffb850':'#fff0c8',luz:2.6,tam:azarE(.2,.45),vida:azarE(8,26),grav:.035,rebote:.4});if(kmh>14)polvareda(x,z_,3+kmh/9|0,.8,'#8d8578');
 if(ca&&kmh>18&&(del||tras))cristales(x,y,z_,nx,nz,6+kmh/6|0);if(kmh>22&&!esBici(m))for(let i=0;i<Math.min(6,kmh/14);i++)astilla(m,x,y,z_,m.vx||0,m.vy||0);
 if(del&&kmh>13){if(ca||esCuatri(m)){if(u>-D.w*.18)m.luzI=0;if(u<D.w*.18)m.luzD=0}else if(kmh>22)m.luzI=m.luzD=0}
 const enC=carrera&&(m.corre||m===carrera.m);/* en carrera se abolla igual, pero siempre se puede terminar */if(kmh>30&&!enC&&!esBici(m)&&Math.abs(v)>B*.3&&(ca?Math.abs(u)>D.w*.2:true))m.desv=Math.max(-.09,Math.min(.09,(m.desv||0)+(u>0?1:-1)*(ca?.0007:.0005)*(kmh-22)));
 if(kmh>(ca?62:55)&&(del||tras)&&!eco&&!enC)soltarLlanta(m,ca||esCuatri(m)?(del?0:2)+(u>0?1:0):del?1:0,x,z_);
 if(!eco&&otro&&otro===p.moto&&!p.asiento&&(m.poli||m.ronda)&&kmh>12){m.tYo=t;if(Math.hypot(otro.v0x||0,otro.v0y||0)>Math.hypot(m.v0x||0,m.v0y||0))delito('agresion')}if(!eco){const k2=kmh*kmh;let s1=m.salud-k2/(ca?52:esCuatri(m)?70:esBici(m)?28:46);/* un choque destroza, pero casi nunca explota */if(s1<20&&kmh<105&&!esBici(m))s1=Math.min(m.salud,20);m.salud=s1;
  if(!esBici(m)&&(del||!ca)){const mo0=m.motor===undefined?100:m.motor;m.motor=Math.max(enC?Math.min(mo0,55):0,mo0-Math.max(0,k2-120)/(ca?15:20));if(pr&&mo0>0&&m.motor<=0){aviso='El motor no da más';avisoT=130;sonar('chirrido',m.x,m.y)}}
  if(ca&&tras&&kmh>42&&Math.random()<.4)m.fuga=900;if(typeof redGolpeV=='function')redGolpeV(m,'g',x,y,z_,nx,nz,dv);ocupantesV(m,kmh,nx,nz)}}
/* A quienes van adentro les llega según el cambio de velocidad: en carro protege la cabina, en dos ruedas nada */
const heridaV=(kmh,ca)=>ca?Math.pow(Math.max(0,kmh-16),1.35)*.5:Math.pow(Math.max(0,kmh-13),1.25)*.78;
function ocupantesV(m,kmh,nx,nz){const ca=m.mo.carro,d=heridaV(kmh,ca)*(p.moto===m&&p.casco?.62:1),cae=!ca&&kmh>(esCuatri(m)?30:esBici(m)?14:20);if(p.moto===m){sacudir(Math.min(1.1,kmh*.017));if(kmh>16&&!enRed())pausaGolpe(Math.min(5,kmh/11|0));if(typeof vibrar=='function')vibrar(Math.min(1,kmh/45));if(d>1)lastimar(d);if(cae&&p.moto===m)salirVolando(m)}
 for(const c of combs)if(c.enMoto===m&&!c.remoto&&d>4)danarDe(c,d,null,null,false,-nx,-nz);
 if(m.piloto&&!m.corre){if(kmh>(ca?46:26)){const q=m.piloto;echarPiloto(m,heridaV(kmh,ca)>(ca?55:42),nx,nz)}else if(kmh>9){m.piloto.apura=0;m.piloto.susto=1}}}
/* Sale disparado con la velocidad que traía */
function salirVolando(m){const vx=m.v0x||0,vy_=m.v0y||0;bajarMoto(true);const l=Math.hypot(vx,vy_)||1,v=Math.min(1.9,l);p.vx=vx/l*v;p.vy=vy_/l*v;p.tumbado=Math.max(p.tumbado||0,34+v*22|0)}
/* El conductor del tráfico: herido, asustado o muerto */
function echarPiloto(m,muere,nx=0,nz=0){const q=m.piloto;if(!q)return;if(p.moto&&!p.asiento&&Math.hypot(p.moto.x-m.x,p.moto.y-m.y)<34)delito(muere?'homicidio':'choque');const fama=p.fama;tumbarPiloto(m);p.fama=fama;const c_=civ[civ.length-1];if(!m.mo.carro){c_.x=m.x;c_.y=m.y}if(muere&&c_){civ.splice(civ.indexOf(c_),1);morirCivil(c_,(m.v0x||0)*.5,(m.v0y||0)*.5)}}
function soltarLlanta(m,i,x,z_){const r=m.g.userData.ruedas[i];if(!r||!r.visible)return;r.updateWorldMatrix(true,false);const q=new THREE.Mesh(r.geometry,r.material);q.castShadow=true;const w=new THREE.Vector3().setFromMatrixPosition(r.matrixWorld);r.visible=false;m.llantas=m.llantas||[0,0,0,0];m.llantas[i]=1.6;resto(q,w.x,w.y,w.z,(m.v0x||0)*.8+azarE(-.2,.2),.5,(m.v0y||0)*.8+azarE(-.2,.2),1200,1.4);sonar('metal',m.x,m.y);if(p.moto===m){aviso='Se salió una llanta';avisoT=120}}
function pincharV(m,i,x,y,z_){m.llantas=m.llantas||[0,0,0,0];if(m.llantas[i])return;m.llantas[i]=1;m.danado=true;sonar('llanta',m.x,m.y);for(let j=0;j<8;j++)humo(x,y,z_,{color:'#b8b4ac',tam:.7,crece:.1,vida:26,alfa:.45});if(p.moto===m){aviso='Llanta pinchada';avisoT=110}}
/* Balazo: pega donde pega. Llanta, vidrio, motor, tanque, luces, quien maneja o pura lata. */
function balazoVeh(m,x,y,z_,dx,dy,dz,nx,nz,arma,e=1,eco){const u=m.g.userData,ca=m.mo.carro,d=arma.dano*e;if(!eco&&typeof redGolpeV=='function')redGolpeV(m,'b',x,y,z_,dx,dz,d,dy);if(m.piloto&&!(m.libreT>0)&&!enRedCliente())m.piloto.apura=420;if(!eco&&(m.poli||m.ronda)){m.tYo=t;delito('agresion')}
 m.g.updateMatrixWorld(true);const L=u.incl.worldToLocal(_gv.set(x,y,z_)),lx=L.x,ly=L.y,lz=L.z;for(let i=0;i<u.ruedas.length;i++){const r=u.ruedas[i];if(!r.visible)continue;_gn.setFromMatrixPosition(r.matrixWorld);const R_=radioR(m);if(Math.abs(_gn.y-y)<R_&&Math.hypot(_gn.x-x,_gn.z-z_)<R_*(ca?1.15:.95)){pincharV(m,i,x,y,z_);m.salud-=d*.25;return'llanta'}}
 const q=u.q,cinta=ca?(q.cinta||5.2):99,techo=ca?m.mo.h-.35:99;
 if(ca&&ly>cinta-.1&&ly<techo){m.tiros=(m.tiros||0)+1;deformar(m,x,y,z_,dx,dy,dz,0,1.5+Math.min(1.6,d*.35),{vidrio:m.tiros%4==0||arma.vel>50||arma.perd?2:1,soloVidrio:true});cristales(x,y,z_,nx,nz,9);m.salud-=d*.3;
  /* ¿la bala llega a quien va al volante? */if(m.piloto){const D_=_gn.set(dx,dy,dz).transformDirection(_gm.copy(u.incl.matrixWorld).invert()),hx=q.w*.4-lx,hy=cinta+.3-ly,hz=-.4-lz,s=Math.max(0,hx*D_.x+hy*D_.y+hz*D_.z),l=Math.hypot(hx-D_.x*s,hy-D_.y*s,hz-D_.z*s);if(l<1.25){delito('homicidio');soltarRiel(m,260);echarPiloto(m,true);p.fama=(p.fama||0)+1;return'piloto'}}return'vidrio'}
 if(!ca&&m.piloto&&ly>4.6){delito('homicidio');soltarRiel(m,200);echarPiloto(m,true);p.fama=(p.fama||0)+1;return'piloto'}
 abollar(m,x,y,z_,nx,nz);deformar(m,x,y,z_,dx,dy,dz,Math.min(.4,.1+d*.06),.7+Math.min(1,d*.16));sonar('metal',x,z_);if(esBici(m)){m.salud-=d*2;return'lata'}
 const del=ca?lz>q.ejes[0]-1.6:Math.abs(lz)<1.5&&ly<3.7,tan=ca?lz<q.ejes[1]+1.4&&ly<4:lz>-.4&&lz<2.2&&ly>=3.7;
 if(ca&&lz>m.mo.l/2-1.4&&ly>2.6)lx>0?m.luzI=0:m.luzD=0;
 if(del){m.motor=Math.max(0,(m.motor===undefined?100:m.motor)-d*2.3);if(m.motor<55&&p.moto===m&&!(m.dijo>t)){m.dijo=t+400;aviso='Le dieron al motor';avisoT=90}}
 if(tan){if(m.fuga>0){if(Math.random()<.3)m.salud=Math.min(m.salud,17)}else if(Math.random()<.5)m.fuga=1100}
 m.salud-=d*(del?1.3:tan?1.4:.9);return'lata'}
/* Fugas, vapor, chispas de rin y cansancio del motor: se ven todo el tiempo que duren */
function achaquesV(m){if(m.fuga>0){m.fuga--;m.gas=Math.max(0,gasDe(m)-.03);if(t%14==0)mancha(m.x-Math.sin(m.r)*datosV(m).l*.4+azarE(-1,1),m.y-Math.cos(m.r)*datosV(m).l*.4+azarE(-1,1),1.2,'#17130f')}
 const D=datosV(m);if(m.motor!==undefined&&m.motor<62&&m.salud>=18&&t%(m.motor<25?5:11)==0)humo(m.x+Math.sin(m.r)*D.a,m.alt+(m.mo.carro?5:3),m.y+Math.cos(m.r)*D.a,{color:m.motor<25?'#3a3632':'#c8c6c0',tam:1.1,crece:.12,vida:44,alfa:.34});
 const v=Math.hypot(m.vx||0,m.vy||0);if(m.llantas&&v>.3&&t%2==0){const u=m.g.userData;m.llantas.forEach((q,i)=>{if(!(q>1.2)||!u.ruedas[i])return;_gn.setFromMatrixPosition(u.ruedas[i].matrixWorld);for(let j=0;j<2;j++)brasas.echar(_gn.x,pisoEn(_gn.x,_gn.z)+.2,_gn.z,{vx:-m.vx*.2+azarE(-.2,.2),vy:azarE(.05,.35),vz:-m.vy*.2+azarE(-.2,.2),color:'#ffc060',luz:2.8,tam:.3,vida:16,grav:.03,rebote:.4})})}}
/* Hundido del lado de la llanta baja: [adelante, de lado] en radianes, y cuánto baja */
function ladeoV(m){const l=m.llantas;if(!l||!m.g.userData.q)return[0,0,0];const h=.28;return[((l[0]+l[1])-(l[2]+l[3]))*h*.06,((l[0]+l[2])-(l[1]+l[3]))*h*.09,(l[0]+l[1]+l[2]+l[3])*h*.25]}
const luzVeh=m=>((m.luzI===0?0:.5)+(m.luzD===0?0:.5))*(esBici(m)?0:1);
/* Como nuevo: se rehace la carrocería desde el molde */
function repararVeh(m){Object.assign(m,{motor:100,llantas:null,desv:0,fuga:0,luzI:1,luzD:1,danado:false,tiros:0,marcas:null});tunear(m,m.color||m.mo.color,m.per)}
Object.assign(sonidos,{roce:v=>golpeRuido(.12,1400,.32*v,'bandpass',700),choqueG:v=>{golpeRuido(.55,2400,1.3*v,'lowpass',90);tono('square',84,26,.3,.6*v);setTimeout(()=>ac&&golpeRuido(.35,3200,.5*v,'highpass',1800),60)},llanta:v=>{golpeRuido(.12,2600,1.1*v,'bandpass',500);setTimeout(()=>ac&&golpeRuido(.9,4200,.22*v,'highpass',2600),70)},chirrido:v=>{tono('sawtooth',320,120,.5,.2*v);golpeRuido(.4,900,.4*v,'bandpass',300)}});
