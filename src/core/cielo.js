const uCielo={sol:{value:SOL},colSol:UNI.colorSol,horizonte:{value:colorNiebla},nubes:{value:.3},noche:UNI.noche,tiempo:UNI.tiempo};
const cielo=new THREE.Mesh(new THREE.SphereGeometry(3500,48,24),new THREE.ShaderMaterial({uniforms:uCielo,side:THREE.BackSide,depthWrite:false,fog:false,
vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`varying vec3 d;uniform vec3 sol,colSol,horizonte;uniform float noche,tiempo,nubes;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float r(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){vec3 v=normalize(d);float y=max(v.y,0.),a=max(dot(v,sol),0.);
 vec3 alto=mix(mix(vec3(.2,.34,.6),vec3(.2,.16,.36),smoothstep(.6,.3,sol.y)),vec3(.012,.02,.055),noche);
 vec3 c=mix(horizonte*1.25,alto,smoothstep(0.,.5,y));
 vec2 q=v.xz/(y+.12)*1.6+tiempo*.004;float n=r(q)*.55+r(q*2.3)*.3+r(q*5.1)*.15;
 c+=vec3(.8,.85,1.)*step(.9975,h(floor(v.xz/(y+.25)*190.)))*noche*smoothstep(.05,.3,y);
 c=mix(c,mix(horizonte*.55,colSol*.9+horizonte*.4,a*a),smoothstep(.62-nubes*.5,.9-nubes*.5,n)*smoothstep(.02,.18,y)*.92);
 c+=(1.-nubes*.9)*(colSol*pow(a,8.)*.45+(colSol*.5+.5)*mix(3.,1.6,noche)*smoothstep(mix(.9989,.9984,noche),mix(.9993,.9987,noche),a));
 gl_FragColor=vec4(c,1.);}`}));cielo.frustumCulled=false;cielo.renderOrder=-10;S.add(cielo);
