const cielo=new THREE.Mesh(new THREE.SphereGeometry(3500,48,24),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`varying vec3 d;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float r(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){vec3 v=normalize(d),s=normalize(vec3(-220.,135.,-240.));float y=max(v.y,0.),a=max(dot(v,s),0.);
 vec3 c=mix(vec3(1.,.55,.3),vec3(.72,.34,.52),smoothstep(0.,.22,y));c=mix(c,vec3(.13,.17,.4),smoothstep(.18,.75,y));
 vec2 q=v.xz/(y+.12)*1.6;float n=r(q)*.55+r(q*2.3)*.3+r(q*5.1)*.15;
 c=mix(c,mix(vec3(.45,.22,.4),vec3(1.,.66,.42),a),smoothstep(.5,.78,n)*smoothstep(.02,.15,y)*.85);
 c+=vec3(1.,.45,.15)*pow(a,8.)*.5+vec3(1.,.85,.55)*smoothstep(.9989,.9993,a);
 gl_FragColor=vec4(c,1.);}`}));cielo.frustumCulled=false;S.add(cielo);
