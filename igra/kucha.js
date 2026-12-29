// Удар по сугробу и рыхлой куче: комья, волна через капот, развороченный пролом, снег на лобовом, глухой удар и толчок камеры.
// Только вид и звук. Скорость, сопротивление и сам снег считают trial.js, pole.js и snow.js, сюда приходит готовое событие
window.KUCHA=(()=>{
const K={n:0,e:0},N=84,RN_=36,C=[],W_=[],J0=Math.random;let J=J0;let sc,mt,ch,rub,gl,gu,ci=0,ri=0,busy=0,rb=0,wave=0,we=0,wv=0,cool=0,snd=0,gap=0,seen=0,spT=9,spE=0,own=0,warm=3,bl=0;
let ox=0,oy=0,kx=0,kv=0;/* толчок камеры: пружина */const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),q1=new THREE.Quaternion(),a=new V3(),b=new V3(),off=new V3(),Z0=new THREE.Matrix4().makeScale(0,0,0);
const few=()=>(post.q?1:.5)*(calm?.45:1),tone_=()=>{const f=(.80+J()*.2)*lerp(1.18,2.3,WX.nt);return[.80*f,.86*f,.94*f]};
// ком: отломанный кусок, а не жвачка: слегка неровный, с несколькими плоскими сколами. Нормаль берём с самой поверхности, крошку на ней рисует шейдер
function lump(sd,d,k1,k2){const g=new THREE.IcosahedronGeometry(1,d),p=g.attributes.position,n=g.attributes.normal,L=[],e=.07,q=new V3(),u=new V3(),v=new V3(),pu_=new V3(),pv_=new V3();
  for(let i=0;i<13;i++){const y=1-2*(i+.5)/13,t=i*2.4+sd,r=Math.sqrt(1-y*y);L.push([new V3(Math.cos(t)*r,y,Math.sin(t)*r),.70+.30*hash(i+sd*7,3)])}
  const F=(o,x,y,z)=>{const l=1/Math.hypot(x,y,z);x*=l;y*=l;z*=l;o.set(x,y,z);let r=0;for(const[w,h]of L){const m=o.dot(w)/h;if(m>0)r+=m**12}/* сколы сходятся тупыми углами, лучей не торчит */return o.multiplyScalar(r**(-1/12)*(1+k1*(noise(x*1.9+y*1.7+sd,z*1.9-y*.8+4)-.5)+k2*(noise(x*4.7+3+sd,z*4.7+y*4.1)-.5)))};
  for(let i=0;i<p.count;i++){a.fromBufferAttribute(p,i);u.set(-a.z,0,a.x);if(u.lengthSq()<1e-4)u.set(1,0,0);u.normalize();v.crossVectors(a,u);F(q,a.x,a.y,a.z);F(pu_,a.x+u.x*e,a.y+u.y*e,a.z+u.z*e).sub(q);F(pv_,a.x+v.x*e,a.y+v.y*e,a.z+v.z*e).sub(q);b.crossVectors(pu_,pv_).normalize();if(b.dot(a)<0)b.negate();n.setXYZ(i,b.x,b.y,b.z);p.setXYZ(i,q.x,q.y,q.z)}return g}
// рыхлый снег: зерно и крошка привязаны к кому, в ямках синеет, на свету не блестит
const crumb=m=>{m.onBeforeCompile=s=>{s.vertexShader='varying vec3 vK_;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvK_=position*vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));');
  s.fragmentShader=`varying vec3 vK_;float kh_(vec3 q){return fract(sin(dot(q,vec3(127.1,311.7,74.7)))*43758.5453);}float kn_(vec3 q){vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);vec2 e=vec2(0.,1.);return mix(mix(mix(kh_(i),kh_(i+e.yxx),f.x),mix(kh_(i+e.xyx),kh_(i+e.yyx),f.x),f.y),mix(mix(kh_(i+e.xxy),kh_(i+e.yxy),f.x),mix(kh_(i+e.xyy),kh_(i+1.),f.x),f.y),f.z);}
float kf_;\n`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
kf_=kn_(vK_*21.)*.55+kn_(vK_*52.+7.)*.30+kn_(vK_*117.)*.15;diffuseColor.rgb*=mix(vec3(.80,.85,.92),vec3(1.06),smoothstep(.25,.72,kf_));`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec3 A_=dFdx(vViewPosition),B_=dFdy(vViewPosition),R1=cross(B_,normal),R2=cross(normal,A_);float D_=dot(A_,R1),k_=.013*smoothstep(26.,7.,length(vViewPosition));vec3 g_=sign(D_)*(dFdx(kf_)*R1+dFdy(kf_)*R2)*k_;normal=normalize(abs(D_)*normal+g_);}`)};m.customProgramCacheKey=()=>'kucha';return m};
function build(scene){sc=scene;const m=mt=crumb(std({color:0xdfe5ee,roughness:1,metalness:0,snow:0,emissive:0x5a6c88,emissiveIntensity:0}));
  ch=new THREE.InstancedMesh(lump(0,3,.50,.20),m,N);ch.castShadow=true;
  // край пролома: горка битого снега, а не холмик
  {const P=[],G=[lump(2,2,.45,.18),lump(5,2,.5,.20),lump(9,2,.5,.20)],Y=[];for(let i=0;i<11;i++){const g=G[i?1+i%2:0],p=g.attributes.position,t=i*2.4,r=i?.45+.5*hash(i,2):0,s=i?.16+.26*hash(i,5):.62,x=Math.cos(t)*r*.62,z=Math.sin(t)*r*1.25,y=i?.10*(1-r)+.05:-.12;for(let j=0;j<p.count;j++){P.push(p.getX(j)*s+x,p.getY(j)*s*(i?.9:.62)+y,p.getZ(j)*s*(i?1:1.5)+z);const q=g.attributes.normal;Y.push(q.getX(j),q.getY(j),q.getZ(j))}}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setAttribute('normal',new THREE.Float32BufferAttribute(Y,3));rub=new THREE.InstancedMesh(g,m,RN_)}
  for(const o of[ch,rub]){o.userData.pozzhe=1;/* ключ краски тот же, что у куч лесной тропы (trial.js), и рисует комья её шейдер: первой должна собираться она, см. plavno.js */o.frustumCulled=false;o.receiveShadow=true;scene.add(o)}for(let i=0;i<N;i++){C.push({on:0,q:new THREE.Quaternion(),ax:new V3()});ch.setMatrixAt(i,Z0)}for(let i=0;i<RN_;i++){W_.push({on:0});rub.setMatrixAt(i,Z0)}
  // снег на лобовом: лист по самому стеклу, дворник стирает его той же дугой, что и воду
  {const g=new THREE.PlaneGeometry(1.24,.56,14,7),p=g.attributes.position;const bw=(x,y)=>.0303-.1319*x*x-.0221*y-.0262*y*y;const uv=[];for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i)-.01,n=bw(x,y)+.012;uv.push(x,y);p.setXYZ(i,x,WGL.c[1]+y*WGL.u[1]+n*WGL.n[1],WGL.c[2]+y*WGL.u[2]+n*WGL.n[2])}g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
   gu={uWip:U.wip,uPre:U.pre,t:{value:9},e:{value:0},s:{value:0},nt:{value:0}};
   gl=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:gu,vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 p;uniform vec4 uWip;uniform float uPre,t,e,s,nt;
float h2(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}float vn(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
float arc(vec2 q,float w){float r=length(q),h=(2.93-atan(q.y,q.x))/1.06;if(r<.18||r>.658||h<-.03||h>1.02)return w;float u=acos(1.-2.*clamp(h,.001,.999))/6.28318;float g=min(fract(uWip.x-u),fract(uWip.x+u))*uWip.y;return min(w,g<uWip.z?g+uWip.w:uWip.z+uWip.w+uPre+u*uWip.y);}
void main(){float ag=arc(p-vec2(.059,-.251),arc(p-vec2(.571,-.248),99.));vec2 q=p+vec2(s,t*.03*vn(p*9.+s));
 float n=vn(q*9.)*.5+vn(q*23.)*.32+vn(q*61.)*.18;
 /* шлепок закрывает стекло на миг, потом ветер сдувает, у нижнего края и по углам лежит до дворника */
 float ed=smoothstep(-.17,-.27,p.y)*.55+smoothstep(.40,.62,abs(p.x))*.30,cv=e*(1.-smoothstep(.10,.42,t))*.95+e*(.16+ed)*(1.-smoothstep(3.2,5.2,t));
 float a=smoothstep(1.-cv,1.-cv+.10,n+.10)*smoothstep(0.,.05,t);if(ag<t)a=0.;a*=smoothstep(.27,.21,p.y+.07*n)*smoothstep(.62,.57,abs(p.x));
 float d=(vn(q*23.+vec2(0.,.35))-vn(q*23.-vec2(0.,.35)))*.5;vec3 c=mix(vec3(.80,.86,.93),vec3(.40,.44,.51),nt)*(.86+.5*d+.2*n);gl_FragColor=vec4(c,a*.96);}`}));gl.frustumCulled=false;gl.renderOrder=6;gl.visible=false;car.g.add(gl)}}
const spot=(o,x,z)=>{o.g=height(x,z);if(window.SNOW&&SNOW.on&&z>TRE&&z<TRB){const c=SNOW._.at(x,z)[0];if(c<0)o.g+=c}return o.g};
// ком с места (x,y,z) со скоростью
function chunk(x,y,z,vx,vy,vz,r){const i=ci=(ci+1)%N,c=C[i];c.x=x;c.y=y;c.z=z;c.vx=vx;c.vy=vy;c.vz=vz;c.r=r;c.on=1;c.R=J;c.t=0;c.h=0;c.sx=.8+J()*.5;c.sy=.65+J()*.4;c.q.set(J()-.5,J()-.5,J()-.5,J()-.5).normalize();c.ax.set(J()-.5,J()-.5,J()-.5).normalize();c.w=(2+J()*7)*(vy>0?1:.5)*Math.min(1.4,.22/r);c.f=i&1;spot(c,x,z);busy=1}/* комья с кормы: korma.js. Жребий у них свой до самой земли, место берут свободное или своё и кольцо не двигают: обычные комья и общий жребий остаются теми же, что без них */K.kom=(R,...a)=>{const s=ci;let i=s,n=N;while(n&&C[i].on&&C[i].R===J0){i=(i+N-1)%N;n--}if(!n)return;for(let k=i,m=n;m;m--,k=(k+N-1)%N)if(!C[k].on){i=k;break}ci=(i+N-1)%N;J=R;chunk(...a);J=J0;ci=s};
const rubble=(x,z,h,k,kz)=>{const i=ri=(ri+1)%RN_,o=W_[i];Object.assign(o,{on:1,x,z,h,k,kz,t:0,y:0});spot(o,x,z);rb=1};
// событие: место, сколько снега (как в SNOW.burst) и скорость. pile — это куча: от неё остаётся пролом
K.hit=(x,y,z,n,v,pile)=>{if(!sc||WX.snow<.4||window.WALL&&WALL.v||window.NOTES&&NOTES.on)return;const c=car,p=sst(1,9,v),e=clamp(n/85,.3,1.25)*(.26+.84*p);K.n++;K.e=e;const m=few(),l=Math.hypot(c.v.x,c.v.z)||1,fx=c.v.x/l,fz=c.v.z/l,sx=fz,sz=-fx;
  const q=(cool>0?.45:1)*m;let k=Math.round((6+24*e)*q);for(;k>0;k--){const u=J()*J(),r=(.055+.23*u)*(.7+.4*e),f=(J()-.5)*2,s=f*(.5+J()*.5),out=Math.sign(f)*(.9+3.3*J())*(.5+.6*e);/* в стороны охотнее, чем вперёд: дорога сразу чистая */chunk(x+sx*s+fx*(J()-.4)*.7,y+.1+J()*.5,z+sz*s+fz*(J()-.4)*.7,c.v.x*(.35+.65*J()*(1-u*.5))+sx*out,(1.7+4*J())*(.55+.55*e)*(1-.5*u),c.v.z*(.35+.65*J()*(1-u*.5))+sz*out,r)}
  if(pile){const h=Math.atan2(fx,fz),d=(x-c.pos.x)*sx+(z-c.pos.z)*sz,g=clamp(n/100,.5,1.2);for(const s of[-1,1]){const L=clamp(1.42*s-d,-1.9,1.9);rubble(x+sx*L+fx*(.25+.3*J()),z+sz*L+fz*(.25+.3*J()),h+s*.22,(.62+.2*J())*g,(1.05+.3*J())*g);if(m>.4)rubble(x+sx*(L+s*.25)+fx*(1.7+J()),z+sz*(L+s*.25)+fz*(1.7+J()),h+s*.4+J(),(.30+.16*J())*g,(.42+.2*J())*g)}}
  if(window.HRUST)pile?HRUST.hit(.28+.62*e):HRUST.mel(.55*e);
  if(cool<=0){cool=.16;/* вал и целина бьют подряд: удар, толчок и шлепок на стекло не чаще раза в 1,2 с, а куча всегда */const hard=pile||gap<=0;if(hard)gap=1.2;if(e>.30){wave=.20+.10*Math.min(1,e);we=e;wv=v}
   if(hard&&e>.42&&(spT>1.6||e>spE)){spT=0;spE=Math.min(1,e);gu.s.value=J()*40;if(!car.wipe){own=2.7;car.wipe=true}}
   if(!window.HRUST&&hard&&snd<=0&&A&&!muted&&state==='play'){snd=.45;A.thump(58,Math.min(.62,.16+.42*e),.34);A.thump(135,.05+.12*e,.55)}
   if(hard&&!calm&&state==='play')kv=Math.max(kv,7.5*Math.min(1.1,e))}};
function step(dt){if(!sc)return;cool-=dt;snd-=dt;gap-=dt;const c=car;if(SNOW.hit!==seen){const h=SNOW.hit||0;if(h>seen){a.set(0,-.05,1.75).applyQuaternion(c.q).add(c.pos);K.hit(a.x,a.y,a.z,52+Math.abs(c.speed)*3,Math.abs(c.speed),0)}seen=h}
  // наддув на пониженной: снег раз за разом наползает на капот и валится с него по бокам
  if(SNOW.nd>.3&&c.low&&!c.rev&&c.thr>.3&&SNOW.nose>.16&&state==='play'&&(bl-=dt)<=0){const e=clamp(SNOW.nose*1.6,.35,1),v=Math.abs(c.speed);bl=.24+.26*J();wave=Math.max(wave,.13);we=.30+.30*e;wv=v;for(let k=Math.round((2+3*e)*few());k>0;k--){const f=J()<.5?-1:1;a.set(f*(.35+.4*J()),.22+.16*J(),1.35+.5*J()).applyQuaternion(c.q).add(c.pos);const o=f*(.9+1.5*J());chunk(a.x,a.y,a.z,c.v.x*.75+_fw.z*o,.5+1.1*J(),c.v.z*.75-_fw.x*o,.05+.13*J()*J()+.03*e)}}
  // волна: пелена встаёт перед носом и перекатывается через капот на стекло
  if(wave>0){wave-=dt;let n=dt*250*we*few();for(;n>0;n--){if(n<1&&J()>n)break;const g=tone_(),x=(J()-.5)*1.9,u=1-Math.abs(x)*.45;a.set(x,-.05+J()*.35,1.95).applyQuaternion(c.q).add(c.pos);const f=.80+.16*J(),o=x*(.5+J()*.9),up=(2+J()*2+.16*wv)*u;
     if(J()<.55)SNOW.puff(a.x,a.y,a.z,c.v.x*f+_fw.z*o,up,c.v.z*f-_fw.x*o,...g,.62,.26+J()*.26,.42+.2*J(),3.6,1.5);else SNOW.puff(a.x,a.y,a.z,c.v.x*(f+.08)+_fw.z*o*1.5,up*1.15,c.v.z*(f+.08)-_fw.x*o*1.5,...g,.96,.02+J()*J()*.07,.8,9.8,0)}}
  // лобовое
  spT+=dt;gl.visible=warm>0||spT<5.3;if(gl.visible){gu.t.value=warm>0?9:spT;gu.e.value=spE;gu.nt.value=WX.nt}if(own>0){if(!car.wipe)own=0;else if((own-=dt)<=0){own=0;if(!(WX.rain>.12||WX.fall>.25))car.wipe=false}}
  // комья: летят, подпрыгивают, катятся и остаются лежать, пока не понадобятся для новой кучи
  if(busy){let mv=0,on=0;for(let i=0;i<N;i++){const o=C[i];if(!o.on)continue;J=o.R;if(o.on===2){/* лежит: колесом давит, далеко позади убирает */if((i+K.f&7)===0){const dz=o.z-c.pos.z;if(dz<-90||dz>140){o.on=0;ch.setMatrixAt(i,Z0);mv=1;continue}if(o.r>.05&&Math.abs(dz)<2&&Math.abs(o.x-c.pos.x)<2){a.set(o.x,o.y,o.z).sub(c.pos).applyQuaternion(Q.copy(c.q).conjugate());if(Math.abs(a.x)<.85&&Math.abs(a.z)<1.9){o.on=0;ch.setMatrixAt(i,Z0);mv=1;const g=tone_();for(let j=0;j<3;j++)SNOW.puff(o.x,o.y+.05,o.z,(J()-.5)*2,.6+J(),(J()-.5)*2,...g,.8,.04+J()*.06,.6,9.8,0)}}}continue}
      on=1;o.t+=dt;o.vy-=9.8*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;const r=o.r*.72;/* в полёте ком крошится */if(o.r>.10&&o.vy&&J()<dt*22){const g=tone_();SNOW.puff(o.x+(J()-.5)*r,o.y+(J()-.5)*r,o.z+(J()-.5)*r,o.vx*.7,o.vy*.5,o.vz*.7,...g,.5,J()<.5?.03+J()*.04:.10+J()*.12,.45,4.5,.5)}if(o.y-r<o.g+.6&&(i+K.f&1))spot(o,o.x,o.z);
      if(o.y<o.g+r){o.y=o.g+r;const hv=Math.hypot(o.vx,o.vz);if(o.vy<-1.1){o.h++;if(o.h<3&&o.r>.09){const g=tone_();for(let j=0;j<2;j++)SNOW.puff(o.x,o.g+.06,o.z,o.vx*.3+(J()-.5)*1.6,.5+J()*1.1,o.vz*.3+(J()-.5)*1.6,...g,.5,.10+J()*.14,.45,2.6,.8)}
          if(o.r>.17&&o.vy<-3.4&&o.h===1){/* крупный раскалывается */o.r*=.74;chunk(o.x,o.y+.05,o.z,o.vx*.8+o.vz*.22,1.2+J(),o.vz*.8-o.vx*.22,o.r*.62)}
          o.vy*=-.26;o.vx*=.62;o.vz*=.62}else{o.vy=0;const s=Math.max(0,1-(3.4+.5/o.r*.2)*dt/Math.max(.05,hv));o.vx*=s;o.vz*=s}
        if(hv>.05){o.ax.set(o.vz/hv,0,-o.vx/hv);o.w=Math.min(16,hv/r)}else{o.w=0;if(o.vy===0){o.on=2;o.y=o.g+r*.55}}}
      if(o.t>6)o.on=2;if(o.w)o.q.premultiply(q1.setFromAxisAngle(o.ax,o.w*dt));M.compose(a.set(o.x,o.y,o.z),o.q,b.set(o.r*o.sx,o.r*o.sy,o.r));ch.setMatrixAt(i,M);mv=1}
    J=J0;if(mv)ch.instanceMatrix.needsUpdate=true;if(!on&&!C.some(o=>o.on))busy=0}
  if(rb){let mv=0,on=0;for(let i=0;i<RN_;i++){const o=W_[i];if(!o.on)continue;on=1;if(o.t<.22){o.t+=dt;const k=.35+.65*sst(0,.22,o.t);M.compose(a.set(o.x,o.g-.03,o.z),Q.setFromAxisAngle(b.set(0,1,0),o.h),b.set(o.k*k,o.k*k,o.kz*k));rub.setMatrixAt(i,M);mv=1}else if(o.z<c.pos.z-110||o.z>c.pos.z+160){o.on=0;rub.setMatrixAt(i,Z0);mv=1}}if(mv)rub.instanceMatrix.needsUpdate=true;rb=on}
  K.f=(K.f|0)+1;ch.visible=busy>0||warm>0;mt.emissiveIntensity=.26*WX.nt;rub.visible=rb>0||warm>0;if(warm>0)warm--}
// камеру кивает вперёд и вниз и отпускает; сдвиг снимаем до расчёта следующего кадра, чтобы он не копился
K.cam=dt=>{if(!dt){if(ox){cam.position.sub(off);ox=0}return}if(!kx&&!kv)return;const w=19,ac=-w*w*kx-2*w*kv;kv+=ac*dt;kx+=kv*dt;if(kx<.002&&kv<.05){kx=kv=0;return}if(state!=='play'||calm)return;cam.getWorldDirection(off);off.multiplyScalar(kx).y-=kx*.45;cam.position.add(off);ox=1};
K.reset=()=>{if(!sc)return;for(let i=0;i<N;i++){C[i].on=0;ch.setMatrixAt(i,Z0)}for(let i=0;i<RN_;i++){W_[i].on=0;rub.setMatrixAt(i,Z0)}ch.instanceMatrix.needsUpdate=rub.instanceMatrix.needsUpdate=true;busy=rb=wave=kx=kv=0;spT=9;if(own){own=0;car.wipe=false}cool=snd=gap=0;seen=SNOW.hit||0};
{const f=SNOW.burst;SNOW.burst=(x,y,z,n,v)=>{f(x,y,z,n,v);K.hit(x,y,z,n,v,n>=60)}}
{const b_=POLE.build,r=POLE.reset,p=POLE.step;POLE.build=async q=>{await b_(q);window.ZAST&&await ZAST.mig();build(q)};POLE.reset=q=>{r(q);K.reset()};POLE.step=(dt,play)=>{p(dt,play);K._.step(dt)}}
K._={C,W_,step,get ms(){return[ch,rub,gl]},get busy(){return busy},get kx(){return kx},get sp(){return spT}};return K})();
