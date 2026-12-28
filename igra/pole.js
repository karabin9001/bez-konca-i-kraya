// Объезды через поле: указатель, вешки, ворота с флажками, рыхлые кучи и счёт полётов. Рельеф и границы коридора лежат в world.js (POLES).
window.POLE=(()=>{
const P={posts:[],fl:0,air:0,best:0,jumps:0,heaps:0,zones:POLES.map(z=>({a:z.a,b:z.b,m:z.m,n:z.n,c:s=>poleC(z,s),jumps:z.j.map(j=>j[0])}))};
const HEAP=[[366,3],[428,-4.5],[429.5,-2.6],[486,3.6],[487.5,1.2],[489,-1.4],[560,-3],[576,4.4],[578,2.2],[594,-4.6],[606,2.4],[608,0],[668,-3],[690,1.5],[1694,-2],[1712,3],[1756,-3.6],[1758,-1.2],[1760,1.4],[1762,3.8],[1774,-4.6],[1844,4],[1846,1.8],[1879,-4.4],[1903,3.6],[1964,-3.4],[1965.5,-1],[1996,2.8],[2006,-2]]; // s и смещение от оси
const GATES=[[372,5],[490,5.6],[540,5],[628,5],[1698,5],[1778,5.6],[1903,5.6]];
let sc,G,heaps,stakes,flags,bulbs,H=[],K=[],said=0,quiet=0,soft=0,wasZ=null,camF=0,told=0,air0=0;
const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),A=new V3(),Z1=new V3(),X_=new V3(),F_=new V3();
const at=(s,d)=>{const z=poleZ(s),c=poleC(z,s),h=roadYaw(s)+Math.atan((poleC(z,s+1)-poleC(z,s-1))/2),x=cx(s)+c+Math.cos(h)*d,zz=s-Math.sin(h)*d;return{x,z:zz,y:height(x,zz),h}};
const setI=(m,i,x,y,z,rx,ry,rz,k,ky=k)=>{M.compose(A.set(x,y,z),Q.setFromEuler(E.set(rx,ry,rz,'YXZ')),Z1.set(k,ky,k));m.setMatrixAt(i,M);m.instanceMatrix.needsUpdate=true};
const col=(g,f)=>{const p=g.attributes.position,a=new Float32Array(p.count*3);for(let i=0;i<p.count;i++)a.set(f(p.getX(i),p.getY(i),p.getZ(i)),i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));return g};
const im=(g,m,n,sh)=>{const o=new THREE.InstancedMesh(g,m,n);o.frustumCulled=false;o.castShadow=!!sh;o.receiveShadow=true;G.add(o);return o};
const RED=[.52,.028,.022],WHT=[.66,.66,.62];

// щит в начале: рисуем сами, лицом к водителю
function board(s,u,a,b,c){const t=canvasTex(1024,560,(g,w,h)=>{g.fillStyle='#e8a21c';g.fillRect(0,0,w,h);g.strokeStyle='#17130c';g.lineWidth=16;g.strokeRect(20,20,w-40,h-40);g.fillStyle='#17130c';g.textBaseline='middle';
    const T=(q,x,y,px,mw)=>{g.font=`800 ${px}px "Sofia Sans Extra Condensed","Arial Narrow",Arial,sans-serif`;const k=Math.min(1,mw/g.measureText(q).width);g.save();g.translate(x,y);g.scale(k,1);g.fillText(q,0,0);g.restore()};
    T(a,60,132,176,600);T(b,60,322,120,904);T(c,60,456,120,904);
    // стрелка вправо через два бугра
    g.lineWidth=26;g.lineJoin='round';g.lineCap='round';g.strokeStyle='#17130c';g.beginPath();g.moveTo(700,190);g.quadraticCurveTo(745,190,772,120);g.quadraticCurveTo(800,190,835,190);g.quadraticCurveTo(870,185,930,92);g.stroke();g.beginPath();g.moveTo(866,92);g.lineTo(936,84);g.lineTo(944,152);g.stroke();
    // потёртости
    for(let i=0;i<240;i++){g.fillStyle=`rgba(${i%3?'60,40,10':'255,240,200'},${.03+.06*hash(i,3)})`;g.beginPath();g.arc(hash(i,1)*w,hash(i,2)*h,2+hash(i,4)*16,0,7);g.fill()}});
  const g=new THREE.Group(),fm=std({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.13,roughness:.55}),wood=std({color:0x6a5138,roughness:.9}),W=5,Hh=W*.547,y0=1.9;
  const f=new THREE.Mesh(new THREE.PlaneGeometry(W,Hh).rotateY(Math.PI).translate(0,y0+Hh/2,-.05),fm),bx=(w,h,d,x,y,z,r=0)=>new THREE.BoxGeometry(w,h,d).rotateZ(r).translate(x,y,z);
  const bk=new THREE.Mesh(merge([bx(W+.1,Hh+.1,.06,0,y0+Hh/2,0),bx(.11,y0+Hh+.5,.11,1.9,(y0+Hh)/2-.25,.08),bx(.11,y0+Hh+.5,.11,-1.9,(y0+Hh)/2-.25,.08),bx(4.0,.09,.05,0,.75,.10,.34)]),wood);
  f.receiveShadow=bk.castShadow=bk.receiveShadow=true;g.add(f,bk);g.position.set(cx(s)+u,base(s,u)-.02,s);g.rotation.y=roadYaw(s)-.10;G.add(g);g.updateMatrixWorld(true);for(const x of[-1.9,1.9]){A.set(x,0,0).applyMatrix4(g.matrixWorld);solids.push({x:A.x,z:A.z,r:.08,k:'post'})}}

P.build=scene=>{sc=scene;G=new THREE.Group();sc.add(G);
  board(238,-10.6,'ОБЪЕЗД','СЛЕВА БЫСТРО.','СПРАВА ВКУСНО');board(1637,-12,'ОБЪЕЗД','ПОГОНЯ ВЯЗНЕТ.','ПОДВЕСКА ТОЖЕ');
  // кучи: летом копны, зимой их целиком засыпает
  {const g=new THREE.IcosahedronGeometry(1,3),p=g.attributes.position,n=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){A.fromBufferAttribute(p,i);const k=1+.17*noise(A.x*2.1+A.y,A.z*2.1+4)+.09*noise(A.x*5,A.z*5+A.y*4),y=A.y;p.setXYZ(i,A.x*k,Math.max(-.12,y*.72*k),A.z*k);A.set(A.x,A.y*1.35+.15*noise(A.x*7,A.z*7),A.z).normalize();n.set([A.x,A.y,A.z],i*3)}g.setAttribute('normal',new THREE.BufferAttribute(n,3));
   H=HEAP.map(([s,d],i)=>{const q=at(s,d);return{...q,s,k:.72+.42*hash(i,7),on:1}});const t=canvasTex(256,256,(c,w,h)=>{c.fillStyle='#8a743c';c.fillRect(0,0,w,h);for(let i=0;i<2600;i++){const x=hash(i,1)*w,y=hash(i,2)*h,a=(hash(i,3)-.5)*1.5,l=8+hash(i,4)*22,b=hash(i,5);c.strokeStyle=b<.3?'rgba(58,44,18,.7)':b<.75?'rgba(170,142,76,.75)':'rgba(214,190,122,.7)';c.lineWidth=.8+hash(i,6)*1.3;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.sin(a)*l,y+Math.cos(a)*l);c.stroke()}});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(4,2);
   heaps=im(g,std({map:t,roughness:1,snow:1,frost:'.97'}),H.length,1)}
  // вешки: палка с полосами и лоскутом
  {const c=(r,a,b)=>new THREE.CylinderGeometry(r,r,b-a,6).translate(0,(a+b)/2,0),fl=new THREE.PlaneGeometry(.46,.27,2,1).translate(.25,1.50,0);const fp=fl.attributes.position;for(let i=0;i<fp.count;i++)fp.setZ(i,.05*Math.sin(fp.getX(i)*13));const g=col(merge([c(.022,-.3,1.66),fl]),(x,y)=>x>.03?[.86,.10,.03]:((y+.3)/.32|0)%2?RED:WHT);g.attributes.position.needsUpdate=true;
   for(const z of POLES)for(let s=z.a+4;s<z.b-3;s+=13)for(const sd of[1,-1]){const u=z.f&&sd<0?fieldR(s)-.35:poleC(z,s)+sd*(PHW+.35);if(sd>0?u>-12.4:u>-10)continue;const x=cx(s)+u;K.push({x,z:s,y:base(s,u),a:hash(s|0,sd+5)*.9-.45,on:1,t:0,dx:0})}
   // стойки ворот — те же вешки, только выше: отдельной сеткой не заводим
   stakes=im(g,std({vertexColors:true,roughness:.75,side:THREE.DoubleSide,snow:.35}),K.length,0)}
  gates();P.reset(0)};
function gates(){const n=GATES.length,pm=im(col(new THREE.CylinderGeometry(.05,.07,6.4,8,12).translate(0,2.9,0),(x,y)=>Math.floor((y+.3)/.533)%2?RED:WHT),std({vertexColors:true,roughness:.6,snow:.3}),n*2,1),L=[],F=[],B=[],C=[],O=[],PAL=[[1,.10,.04],[1,.62,.14],[.1,.85,.25],[.15,.38,1],[1,.8,.5]];
  GATES.forEach(([s,h],i)=>{const W=PHW+.9,p=[at(s,W),at(s,-W)],y=Math.max(p[0].y,p[1].y)+h;p.forEach((q,j)=>{setI(pm,i*2+j,q.x,q.y+y-q.y-6,q.z,0,0,0,1);s<FZ.b?P.posts.push([pm,i*2+j,q.x,q.y+y-q.y-6,q.z]):j&&solids.push({x:q.x,z:q.z,r:.07,k:'post'})});
    for(const[dy,sag]of[[0,.55],[-.42,.62]]){let o=null;const N=dy?22:26;for(let k=0;k<=N;k++){const t=k/N,x=lerp(p[0].x,p[1].x,t),z=lerp(p[0].z,p[1].z,t),yy=y+dy-.1-sag*4*t*(1-t);if(o)L.push(...o,x,yy,z);o=[x,yy,z];if(k&&k<N){if(dy)F.push([x,yy,z,p[0].h,F.length]);else{B.push(x,yy-.07,z);C.push(...PAL[k%5]);O.push(k)}}}}});
  {const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(L,3));const o=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0x14110e}));o.frustumCulled=false;G.add(o)}
  {const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-.24,0,0,.24,0,0,0,-.52,0],3));g.setAttribute('normal',new THREE.Float32BufferAttribute([0,.2,-1,0,.2,-1,0,.2,-1],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,.5,1],2));
   const m=std({color:0xffffff,roughness:.8,side:THREE.DoubleSide,snow:0});m.onBeforeCompile=q=>{q.uniforms.uT=U.t;q.vertexShader='uniform float uT;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.z+=position.y*(.35*sin(uT*3.1+instanceMatrix[3].x*2.3+instanceMatrix[3].z)+.25);')};m.customProgramCacheKey=()=>'poleflag';
   flags=im(g,m,F.length,0);const c=new THREE.Color(),FC=[[.62,.03,.03],[.75,.42,.04],[.62,.62,.58],[.03,.22,.50]];F.forEach(([x,y,z,h,i])=>{setI(flags,i,x,y,z,0,h,0,1);flags.setColorAt(i,c.setRGB(...FC[i%4]))})}
  // лампочки: одна сетка точек на все ворота
  {const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(B,3));g.setAttribute('c',new THREE.Float32BufferAttribute(C,3));g.setAttribute('ph',new THREE.Float32BufferAttribute(O,1));
   bulbs=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{H:{value:700},uT:U.t,nt:{value:1},fd:{value:.004},gz:DEMO.dark||{value:-1e5}},
    vertexShader:'attribute vec3 c;attribute float ph;uniform float H,uT,nt,fd,gz;varying vec3 q;varying float k;void main(){vec4 v=modelViewMatrix*vec4(position,1.);float d=max(1.,-v.z),s=.50*H/d,w=.35+.65*smoothstep(-.3,.5,sin(uT*3.-ph*1.05));k=min(1.,s/3.);k*=k;q=c*w*exp(-length(v.xyz)*fd*.75)*nt;if(length(v.xyz)>420.||position.z<gz)k=0.;gl_Position=projectionMatrix*v;gl_PointSize=k<=0.?0.:clamp(s,3.,70.);}',
    fragmentShader:'varying vec3 q;varying float k;void main(){float r=length(gl_PointCoord-.5)*2.,o=smoothstep(.27,.17,r),g=exp(-r*r*7.)*(1.-smoothstep(.8,1.,r))*.34;gl_FragColor=vec4((q*(o*2.+g)+vec3(.35)*o*dot(q,vec3(.3)))*k,o*k*.9);}'}));bulbs.frustumCulled=false;bulbs.renderOrder=4;G.add(bulbs)}
  for(const[s,h]of GATES){const q=at(s,0);LAMPS.push({x:q.x,y:q.y+h-.4,z:q.z,c:[1,.66,.36],i:2.0,ny:1})}}

const heapI=i=>{const h=H[i];setI(heaps,i,h.x,h.y-.03,h.z,0,i*2.1,0,h.on?h.k:0)},stakeI=i=>{const k=K[i],a=1.35*sst(0,.35,k.t);setI(stakes,i,k.x,k.y,k.z,k.on?0:a,k.on?k.a:k.dx,0,1)};
P.reset=()=>{P.fl=P.air=P.best=P.jumps=P.heaps=0;air0=soft=quiet=camF=0;told=0;wasZ=null;H.forEach((h,i)=>{h.on=1;heapI(i)});K.forEach((k,i)=>{k.on=1;k.t=0;stakeI(i)})};
// облако: зимой снег, летом трава с землёй
const cloud=(x,y,z,n,v,up,sz,kn=2.7)=>{const w=WX.snow>.4,s=w?1:.42,nk=lerp(1,kn,WX.nt),c=car.v;for(let i=0;i<n;i++){const a=RND()*6.283,r=RND(),f=(.82+RND()*.18)*nk,g=w?[.80*f,.86*f,.94*f]:RND()<.5?[.30*f,.25*f,.15*f]:[.34*f,.34*f,.14*f];
   const q=RND(),ca=Math.cos(a),sa=Math.sin(a),X=x+ca*(.5+r*.8),Z=z+sa*(.5+r*1.1);
   // дымка, комья и мелкая крошка
   if(q<.62)emit(X,y+RND()*.4,Z,ca*v*(.4+r)+c.x*.6,.6+RND()*up*.8,sa*v*.5+c.z*.6,...g,.62,sz*(1.1+RND()*1.1),1.9+RND()*.8,1.5,sz*2.8*s);
   else if(q<.78)emit(X,y+RND()*.3,Z,ca*v*(.6+r*.7)+c.x*.55,1.2+RND()*up*1.1,sa*v*.6+c.z*.55,...g,w?.72:.6,sz*(.2+RND()*.35),1.6,6.5,sz*.8*s);
   else emit(X,y+RND()*.4,Z,ca*v*1.3+c.x*.5,1.5+RND()*up*1.5,sa*v+c.z*.5,...g,.92,.05+RND()*.08,1.4,9.8,0)}};
const JOKE=[[1.45,['Диспетчер, Кочка на связи','Багажник просит парашют','Так и до Владивостока недалеко']],[1.05,['Подвеска вспомнила молодость','Пристегните собак','Гравитация взяла отгул']],[0,['Ямы позавидовали','Это ещё разбег','Колёса на секунду отдохнули']]];let jk=0;
function landed(t,v){if(t>=.5)P.jumps++;P.best=Math.max(P.best,t);const k=clamp((v-1.5)/5,0,1);cloud(car.pos.x,height(car.pos.x,car.pos.z)+.12,car.pos.z,(40+60*k)|0,2.8+3.6*k,1.3+2.4*k,.42+.24*k);sfx('bump',.25+.5*k);if(t>.9)sfx('clunk',.4);if(!calm)shake=Math.min(.13,shake+.03+.07*k);
  if(t>=.75&&quiet<=0&&(msgT<.5||said)){quiet=2.4;said=1;const J=JOKE.find(j=>t>=j[0])[1];say('Полёт '+t.toFixed(1).replace('.',',')+' с',J[jk++%J.length],1.9)}}
P.step=(dt,play)=>{const c=car,s=c.pos.z;let near=false;for(const z of POLES)if(s>z.a-300&&s<z.b+90)near=true;G.visible=near||state==='menu';
  const night=WX.nt;bulbs.visible=night>.15;if(bulbs.visible){const u=bulbs.material.uniforms;u.nt.value=night;u.H.value=pt.mesh.material.uniforms.H.value;u.fd.value=sc.fog.density}
  quiet-=dt;soft-=dt;if(msgT<=0)said=0;const z=poleZ(s),u=ps_u(),k=z?Math.max(poleK(s,u),fieldE(s,u)):0;P.k=k;let on=0;for(const w of c.wheels)if(w.on)on++;
  if(play)for(let i=0;i<POLES.length;i++){const q=POLES[i];if(s>q.a-(i?100:95)&&s<q.a-(i?8:20)&&told<=i&&MSG.free&&!(i&&DEMO.on)/* перед приметами тишина, поле и так видно */&&!(i&&DEMO.now)&&!(q.f&&window.FIELD&&FIELD.on)){told=i+1;say(i?DEMO.on?'Справа поле':'Ещё объезд справа':'Справа объезд через поле',i?NY.on?'Погоня там вязнет. Но не вся':'Теперь дорогу знаем':'По дороге ближе. По полю веселее',2.6)}}
  // полёт: все четыре колеса в воздухе
  if(on===0&&(k>.3||P.air>0)&&c.hp>0){if(P.air===0){air0=c.v.y;if(k>.3&&c.speed>8)for(const w of c.wheels)if(w.z<0)cloud(w.P.x,w.P.y+.1,w.P.z,14,1.8,2.0,.30)}P.air+=dt;level(dt)}
  else if(P.air>0&&(on>1||c.belly>0)){const t=P.air;P.air=0;soft=.3;if(t>.3&&play)landed(t,P.vn||0)}
  if(k>.3&&(P.air>.15||soft>0))cushion(dt);
  P.fl+=((P.air>.14?1:0)-P.fl)*(1-Math.exp(-dt*(P.air>.14?5:3)));if(P.fl<.002)P.fl=0;
  if(z){for(let i=0;i<H.length;i++){const h=H[i];if(!h.on||Math.abs(h.z-s)>4)continue;X_.set(h.x,c.pos.y,h.z).sub(c.pos).applyQuaternion(Q.copy(c.q).conjugate());if(Math.abs(X_.x)<.75+h.k*.8&&Math.abs(X_.z)<1.8+h.k*.8&&c.pos.y-.55<h.y+h.k*.7){h.on=0;heapI(i);P.heaps++;if(window.SNOW&&SNOW.ou){SNOW.burst(h.x,h.y+.5,h.z,110,c.speed);SNOW._.pour(h.x,h.z,.42*h.k,.95);cloud(h.x,h.y+.8,h.z,24,3.6,3.4,.50,1.7)}/* куча ложится рыхлым бугром, его сгребает бампер */else{cloud(h.x,h.y+.8,h.z,80,3.6,3.4,.50,1.7);c.v.x*=.985;c.v.z*=.985}c.v.y+=.35;sfx('bump',.35)}}
    for(let i=0;i<K.length;i++){const q=K[i];if(q.on){if(Math.abs(q.z-s)>3)continue;X_.set(q.x,c.pos.y,q.z).sub(c.pos).applyQuaternion(Q.copy(c.q).conjugate());if(Math.abs(X_.x)<.9&&Math.abs(X_.z)<1.95&&c.pos.y-.6<q.y+1.4){q.on=0;q.dx=Math.atan2(c.v.x,c.v.z);sfx('clunk',.25)}}else if(q.t<.4){q.t+=dt;stakeI(i)}}}};
// в воздухе машина сама выравнивается: крен к нулю, нос по траектории. Курс не трогаем
function level(dt){const c=car;X_.set(1,0,0).applyQuaternion(c.q);F_.set(0,0,1).applyQuaternion(c.q);const vh=Math.hypot(c.v.x,c.v.z);if(vh<4)return;const pt_=Math.asin(clamp(F_.y,-1,1)),want=clamp(.55*Math.atan2(c.v.y,vh),-.16,.16),e=1-Math.exp(-dt*6);
  c.w.addScaledVector(X_,(clamp((pt_-want)*3.2,-1.6,1.6)-c.w.dot(X_))*e);c.w.addScaledVector(F_,(clamp(-X_.y*4,-2,2)-c.w.dot(F_))*e)}
// рыхлый снег на приземлении: гасит часть удара до того, как его возьмёт подвеска
function cushion(dt){const c=car,h=height(c.pos.x,c.pos.z),g=(height(c.pos.x+c.v.x*.04,c.pos.z+c.v.z*.04)-h)/.04,v=c.v.y-g;P.vn=Math.max(-v,(P.vn||0)*Math.exp(-dt*3));if(v<-1.6&&c.pos.y-h<1.15)c.v.y+=(-1.6-v)*(1-Math.exp(-dt*9))}
// камера над бугром: в поле поднимается плавно, на дороге как раньше
P.cam=(p,dt)=>{const g=height(p.x,p.z)+.6;if(!poleZ(car.pos.z)||ps_u()>-9){camF=0;return Math.max(p.y,g)}const n=Math.max(0,g+.35-p.y);camF+=(n-camF)*(1-Math.exp(-dt*(n>camF?12:3)));return Math.max(p.y+camF,g-.25)};
P.rows=()=>P.jumps?[['Лучший полёт',P.best.toFixed(1).replace('.',',')+' с'],['Прыжков',P.jumps]]:[];
P._={get H(){return H},get K(){return K}};
return P})();
