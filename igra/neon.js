// Легендарная краска: кузов переливается всеми цветами, светятся диски, снег под днищем и след за кормой. window.NEON
// Краску считает шейдер кузова (NEON_GL в car.js), здесь сила, время, свет вокруг и кнопка в гараже. Открывают её три лампочки (rgb.js).
window.NEON=(()=>{
const N={want:0,k:0,f:null,fk:0,rv:9},GX=10,GZ=14,TN_=34,C3=[[1,.05,.03],[.06,1,.16],[.08,.24,1]],CSS=['#ff3b30','#34e36a','#3d7bff'],NAMES=['красная','зелёная','синяя'];
const HUE='vec3 rgbN(float h){vec3 c=.5+.5*cos(6.28318*(h+vec3(0.,.333,.667)));c*=c;return c/(.35+.65*dot(c,vec3(.45,.85,.35)));}\n';
let U_=null,under,trail,rims=[],lamp=null,t0=0,tl=[],asked=0;const v=new V3(),col=(h,o)=>{let s=0;for(let i=0;i<3;i++){const c=.5+.5*Math.cos(6.28318*(h+i/3));o[i]=c*c}s=.35+.65*(o[0]*.45+o[1]*.85+o[2]*.35);for(let i=0;i<3;i++)o[i]/=s;return o};
Object.defineProperty(N,'found',{get:()=>(store.rgb|0)&7});Object.defineProperty(N,'open',{get:()=>N.found===7});
N.count=()=>[1,2,4].filter(b=>N.found&b).length;N.C=C3;N.NAMES=NAMES;N.col=col;
N.set=on=>{N.want=on?1:0;if(!on)N.rv=9};
// --- свет вокруг машины
function build(){const sc=car.g.parent;if(!sc)return;U_={k:{value:0},t:{value:0},b:{value:0},fd:{value:.004},ov:{value:new THREE.Vector4()}};const add={transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:U_,side:THREE.DoubleSide};
  // пятно на снегу: сетка ложится по земле, цвет в осях машины
  {const P=[],Q=[],I=[];for(let j=0;j<=GZ;j++)for(let i=0;i<=GX;i++){P.push(0,0,0);Q.push(i/GX*2-1,j/GZ*2-1)}for(let j=0;j<GZ;j++)for(let i=0;i<GX;i++){const a=j*(GX+1)+i;I.push(a,a+GX+1,a+1,a+1,a+GX+1,a+GX+2)}
   const g=new THREE.BufferGeometry(),p=new THREE.Float32BufferAttribute(P,3);p.usage=THREE.DynamicDrawUsage;g.setAttribute('position',p);g.setAttribute('q',new THREE.Float32BufferAttribute(Q,2));g.setIndex(I);
   under=new THREE.Mesh(g,new THREE.ShaderMaterial({...add,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-8,vertexShader:'attribute vec2 q;varying vec2 p;varying float d;void main(){p=q*vec2(2.7,4.1);vec4 v=modelViewMatrix*vec4(position,1.);d=-v.z;gl_Position=projectionMatrix*v;}',
    fragmentShader:HUE+'uniform float k,t,b,fd;uniform vec4 ov;varying vec2 p;varying float d;void main(){vec2 a=abs(p)-vec2(.62,1.55);float r=length(max(a,0.))+min(max(a.x,a.y),0.);float e=exp(-max(r,0.)*max(r,0.)*1.35)*smoothstep(2.1,1.2,r)*smoothstep(-.9,.05,r);vec3 c=mix(rgbN(p.y*.17-t*.16+abs(p.x)*.06),ov.rgb*1.3,ov.a);gl_FragColor=vec4(c*e*max(k,ov.a)*(.40+.18*b)*exp(-d*d*fd*fd),1.);}'}))}
  // след: две ленты от задних фонарей, всегда лицом к камере
  {const P=[],D=[],Q=[],I=[];for(let r=0;r<2;r++)for(let i=0;i<TN_;i++){const o=(r*TN_+i)*2;for(const s of[-1,1]){P.push(0,-99,0);D.push(0,0,1);Q.push(s,i/(TN_-1))}if(i<TN_-1)I.push(o,o+1,o+2,o+2,o+1,o+3)}
   const g=new THREE.BufferGeometry();for(const[n,a,z]of[['position',P,3],['d',D,3],['q',Q,2]]){const b=new THREE.Float32BufferAttribute(a,z);if(n!=='q')b.usage=THREE.DynamicDrawUsage;g.setAttribute(n,b)}g.setIndex(I);
   trail=new THREE.Mesh(g,new THREE.ShaderMaterial({...add,uniforms:{...U_,s:{value:0}},vertexShader:'attribute vec3 d;attribute vec2 q;varying vec2 p;varying float f;uniform float fd;void main(){p=q;vec3 V=cameraPosition-position,s=normalize(cross(d,V));float D=length(V);f=exp(-D*D*fd*fd);gl_Position=projectionMatrix*viewMatrix*vec4(position+s*q.x*(.05+.10*q.y),1.);}',
    fragmentShader:HUE+'uniform float k,t,s,b;varying vec2 p;varying float f;void main(){float e=exp(-p.x*p.x*5.),w=1.-p.y;gl_FragColor=vec4(rgbN(-.34-p.y*.9-t*.16)*e*w*w*k*s*f*(.8+.3*b),1.);}'}));}
  for(const m of[under,trail]){m.frustumCulled=false;m.visible=false;sc.add(m)}under.renderOrder=1;trail.renderOrder=5;
  // диски: кольцо и пять бегущих дуг
  const rm=new THREE.PlaneGeometry(.62,.62).rotateY(Math.PI/2);rims=car.vis.map((h,i)=>{const o=new THREE.Mesh(rm,new THREE.ShaderMaterial({...add,uniforms:{...U_,a:{value:0},h:{value:i<2?.29:-.18}},vertexShader:'varying vec2 p;void main(){p=vec2(position.z,position.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:HUE+'uniform float k,t,a,h,b;varying vec2 p;void main(){float r=length(p),g=atan(p.y,p.x);float o=exp(-pow((r-.205)/.013,2.))+.22*exp(-pow((r-.205)/.04,2.));float s=smoothstep(.45,.95,cos(g*5.+a*5.))*exp(-pow((r-.145)/.035,2.))*.7;gl_FragColor=vec4(rgbN(h-t*.16+g*.08)*(o*1.5+s)*k*(.85+.3*b),1.);}'}));o.position.x=i%2?-.128:.128;o.visible=false;o.renderOrder=5;h.add(o);return o});
  LAMPS.push(lamp={x:0,y:0,z:-999,c:[1,1,1],i:.8,ny:1,off:true})}
// вспышка цвета под машиной: подобрали лампочку
N.flash=i=>{N.f=C3[i];N.fk=1};
const _f=new V3(),_s=new V3();
N.step=()=>{if(!car.g||typeof scene==='undefined'||!scene)return;if(!U_)build();if(!U_)return;const c=car,F=c.fin,dt=clamp(U.t.value-t0,0,.1);t0=U.t.value;N.k+=clamp(N.want-N.k,-dt*2,N.rv<9?1:dt*2);N.fk=Math.max(0,N.fk-dt*.7);if(N.rv<9&&N.rv>5)N.rv=9;
  const nb=typeof RADIO!=='undefined'?RADIO.beat:null,q=nb!=null?((nb%1)+1)%1:(U.t.value*1.9)%1,b=calm?0:Math.exp(-q*3.2)*sst(0,.12,q);const in_=camMode===2&&state!=='menu'&&state!=='end',dead_=c.hp<=0?.35:1,k=N.k*dead_;
  F.uRg.value=k*(in_?.5:1);F.uRt.value+=dt*(calm?.35:1);F.uRb.value=b;F.uRv.value=N.rv;const T=F.uRt.value,on=k>.003||N.fk>0,w=N.rv<9?sst(.4,3.6,N.rv):1;
  under.visible=on;for(const r of rims){r.visible=k>.003&&(N.rv>8||N.rv>(rims.indexOf(r)<2?.9:3.1));r.material.uniforms.a.value=r.parent.spin.rotation.x}U_.k.value=k*w;U_.t.value=T;U_.b.value=b;U_.fd.value=scene.fog.density*.6;U_.ov.value.set(...(N.f||C3[0]),N.fk*N.fk);
  if(!on){trail.visible=false;lamp.off=true;tl.length=0;return}
  const s=Math.sin(c.yaw||0),z=Math.cos(c.yaw||0),A=under.geometry.attributes.position,g0=height(c.pos.x,c.pos.z),up=clamp(1-(c.pos.y-g0-.75)/1.6,0,1);U_.k.value*=.25+.75*up;
  for(let j=0,n=0;j<=GZ;j++)for(let i=0;i<=GX;i++,n++){const a=(i/GX*2-1)*2.7,e=(j/GZ*2-1)*4.1,x=c.pos.x+z*a+s*e,Z=c.pos.z-s*a+z*e;A.setXYZ(n,x,Math.max(height(x,Z),base(Z,x-cx(Z)))+.05,Z)}A.needsUpdate=true;
  // точки следа ставим через равный путь, первая всегда у фонаря
  {const v_=Math.abs(c.speed),S=trail.material.uniforms.s;S.value+=((v_>5?clamp((v_-5)/12,0,1)*(1+.6*clamp(Math.abs(c.beta||0)*2,0,1)):0)-S.value)*Math.min(1,dt*4);trail.visible=S.value>.01&&k>.003&&!in_;
   if(tl.length&&Math.hypot(tl[0][0].x-c.pos.x,tl[0][0].z-c.pos.z)>9)tl.length=0;const h=[new V3(.60,.18,-1.86),new V3(-.60,.18,-1.86)].map(p=>p.applyQuaternion(c.q).add(c.pos));
   if(!tl.length)for(let i=0;i<TN_;i++)tl.push(h.map(p=>p.clone()));if(h[0].distanceTo(tl[1][0])>.42){tl.unshift(h);tl.length=TN_}else tl[0]=h;
   if(trail.visible){const P=trail.geometry.attributes.position,D=trail.geometry.attributes.d;for(let r=0;r<2;r++)for(let i=0;i<TN_;i++){const p=tl[i][r],a=tl[Math.max(0,i-1)][r],e=tl[Math.min(TN_-1,i+1)][r];_f.subVectors(a,e);if(_f.lengthSq()<1e-6)_f.set(s,0,z);for(let m=0;m<2;m++){const n=(r*TN_+i)*2+m;P.setXYZ(n,p.x,p.y,p.z);D.setXYZ(n,_f.x,_f.y,_f.z)}}P.needsUpdate=D.needsUpdate=true}}
  // свет на сугробы и ёлки рядом
  lamp.off=k<.05&&N.fk<.1;lamp.x=c.pos.x-s*.6;lamp.z=c.pos.z-z*.6;lamp.y=c.pos.y+3.4;if(N.fk>.1&&(k<.5||w<.3))lamp.c=N.f;else col(.1-T*.16,lamp.c=[0,0,0]);lamp.i=(in_?.55:1)*(1.5+.5*b)*Math.max(k*w,N.fk)};
// --- гараж
const ASK=[['Дед вёз гирлянду во Владивосток и растерял три лампочки. Где, не признаётся'],['Одна лампочка есть. Остальные тоже лежат не у дороги'],['Две есть. Последняя точно где-то светится']];
N.ask=()=>{asked=1;N.ui()};
N.ui=()=>{const b=document.querySelector('#gbody .leg');if(!b)return;const o=N.open;b.classList.toggle('open',o);if(o)b.textContent='Легендарная';else{b.innerHTML='???'+[0,1,2].map(i=>`<i style="--c:${CSS[i]}"${N.found&1<<i?' class="on"':''}></i>`).join('');b.setAttribute('aria-label','Секретная сборка, лампочек найдено '+N.count()+' из 3')}
  $('legt').textContent=!o&&asked?ASK[N.count()]:'';for(const e of document.querySelectorAll('#gbody [data-k=neon]'))e.closest('fieldset').hidden=!o};
return N})();
