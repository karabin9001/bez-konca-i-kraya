// Новогодний выпуск: гирлянды вдоль трассы, Дед Мороз на горизонте, мандарины, ёлка на крышу, салют у границы.
window.NY=(()=>{
const NY={on:false,tree:0,mand:0,snowmen:0,flash:0,fin:0};
const PAL=[[1,.05,.03],[1,.50,.08],[.05,.85,.16],[.08,.28,1],[1,.10,.42],[.95,.75,.45]];
const ARC=60,PU=8.9,TREE={s:PZC[0],u:-9.4,r:4};
let G,bulbs,carBulbs,mor=null,big=null,poles=[],scene;

// --- гирлянды: все лампочки одним набором точек, мигают в шейдере
const GU={H:{value:700},uT:U.t,nt:{value:1},fd:{value:.004},gz:{value:-1e5},bt:{value:0},lit:{value:new THREE.Vector2(0,0)},hw:{value:new THREE.Vector3(-1e5,0,0)}/* волна от гудка: где, сила, вспышка на самой Кочке (help.js) */};
const gmat=()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:GU,
  vertexShader:`attribute vec3 c;attribute vec2 ph;uniform float H,uT,fd,nt,gz,bt;uniform vec2 lit;uniform vec3 hw;varying vec3 q;varying float k;void main(){vec4 v=modelViewMatrix*vec4(position,1.);float d=max(1.,-v.z),s=.62*H/d;
    float w=ph.y<.5?.30+.70*smoothstep(-.2,.5,sin(uT*2.6+ph.x)):ph.y<1.5?.25+.75*smoothstep(.0,.6,sin(uT*1.4-ph.x*.35)):.45+.55*step(.0,sin(uT*5.+ph.x*2.));float hz=(position.z-hw.x)/24.;hz=hw.y*exp(-hz*hz)+hw.z*step(abs(position.z),3.);w+=hz;s*=1.+.16*min(hz,4.);
    k=min(1.,s/3.2);k*=k;q=c*w*exp(-length(v.xyz)*fd*.75)*mix(.75,1.25,nt)*(1.+bt);if(length(v.xyz)>520.||position.z<gz&&!(position.z>lit.x&&position.z<lit.y))k=0.;gl_Position=projectionMatrix*v;gl_PointSize=k<=0.?0.:clamp(s,3.2,90.);}`,
  fragmentShader:`uniform float nt;varying vec3 q;varying float k;void main(){float r=length(gl_PointCoord-.5)*2.;float o=smoothstep(.27,.17,r),g=exp(-r*r*7.)*(1.-smoothstep(.8,1.,r))*mix(.12,.42,nt);gl_FragColor=vec4((q*(o*2.4+g)+vec3(.5)*o*dot(q,vec3(.3)))*k,o*k*.9);}`});
function strand(){const p=[],c=[],h=[],w=[];let n=0;return{p,c,h,w,
  dot(x,y,z,pat){const k=PAL[n%5===4?5:n%5];p.push(x,y,z);c.push(...k);h.push(n*1.9,pat);n++},
  // нить между точками с провисом
  line(a,b,sag,step,pat){const L=a.distanceTo(b),m=Math.max(2,Math.round(L/step));let q=null;for(let i=0;i<=m;i++){const t=i/m,x=lerp(a.x,b.x,t),y=lerp(a.y,b.y,t)-sag*4*t*(1-t),z=lerp(a.z,b.z,t);if(q)w.push(...q,x,y,z);q=[x,y,z];if(i&&i<m)this.dot(x,y-.07,z,pat)}},
  pts(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('c',new THREE.Float32BufferAttribute(c,3));g.setAttribute('ph',new THREE.Float32BufferAttribute(h,2));const o=new THREE.Points(g,gmat());o.frustumCulled=false;o.renderOrder=4;return o}}}
const at=(s,u,y)=>new V3(cx(s)+u,base(s,u)+y,s);

function build(sc){scene=sc;G=new THREE.Group();G.visible=false;sc.add(G);const S=strand(),lamps=[];
  // полосатые столбы и нити поперёк дороги
  const free=s=>!(s>PZ0-14&&s<PZ1+14)&&!(s>1440&&s<1500)&&Math.abs(s-640)>12&&!(s>262&&s<345)&&!poleIn(s,-PU,1.2)&&!POLES.some(z=>s>z.b&&s<z.b+30)&&s<FIN+24&&!(s>TRA-12&&s<TRB+6);
  for(let s=-60,i=0;s<FIN+26;s+=ARC,i++){let q=s;if(!free(q)){if(free(q+16))q+=16;else continue}const W=q>PZ1&&q<PZ1+40?12.4:PU,/* на съезде с площади столбы шире: в них утыкалась каждая третья Кочка */a=at(q,W,6.9),b=at(q,-W,6.9);poles.push([q,W],[q,-W]);S.line(a,b,1.0,.52,i%3);lamps.push({x:cx(q),y:base(q,0)+5.6,z:q,c:PAL[[1,0,3,2,4][i%5]].map((v,j)=>lerp(v,[1,.66,.34][j],.66)),i:2.2,ny:1});
    // вторая нить крест-накрест к следующему столбу
    const n=q+ARC;if(free(n)&&free(q+ARC/2)&&n<FIN+26&&(i%2===0||n>FIN))S.line(at(q,W,6.7),at(n,PU,6.7),1.6,.75,1),S.line(at(q,-W,6.7),at(n,-PU,6.7),1.6,.75,1),(NY.niti=NY.niti||[]).push([at(q,W,6.7),at(n,PU,6.7)],[at(q,-W,6.7),at(n,-PU,6.7)])/* для svet.js */}
  // старые провода слева и фонарные столбы
  const W=NYTOPS;for(let i=0;i<W.length-1;i++){if(W[i+1][0].z-W[i][0].z>90)continue;const a=W[i][0].clone(),b=W[i+1][0].clone();a.y-=.15;b.y-=.15;S.line(a,b,.65,.95,1)}
  for(const l of LAMPS)if(!l.fire){const u0=l.x-cx(l.z),sd=Math.sign(u0);const f=NYPOST.get(l);if(!f)continue;for(let k=0;k<34;k++){const y=.6+k*.17,a=k*.8;S.dot(f.x+Math.cos(a)*.13,f.y+y,f.z+Math.sin(a)*.13,0)}}
  // отбойники и дачные заборы
  for(const w of WALLS){const[a,b,sd,u]=w;if(u>20||b-a<8)continue;const y=u<8?.82:1.75;for(let s=a+1;s<b-3;s+=4)if(!(window.MAST&&sd<0&&u>8&&s>1030.5&&s<1045.5)/* тут въезд в мастерскую */)S.line(at(s,sd*(u+(u<8?.05:-.05)),y),at(Math.min(s+4,b-.5),sd*(u+(u<8?.05:-.05)),y),.18,.5,u<8?1:0)}
  // ёлка на площади, нити к фонарям
  big=NYP.bigTree();const T0=at(TREE.s,TREE.u,0);big.position.copy(T0);G.add(big);solids.push({x:T0.x,z:T0.z,r:3.7,k:'tree',ny:1});const top=T0.clone();top.y+=9.5;
  for(const l of LAMPS)if(!l.fire&&!l.ny&&l.z>PZ0&&l.z<PZ1&&Math.abs(l.x-cx(l.z))>18){S.line(top,new V3(l.x,l.y+.1,l.z),2.0,.6,2);(NY.niti=NY.niti||[]).push([top,new V3(l.x,l.y+.1,l.z),2])}
  lamps.push({x:T0.x+4.4,y:T0.y+7,z:T0.z,c:[1,.62,.30],i:2.2,ny:1},{x:T0.x,y:T0.y+7,z:T0.z+4.6,c:[1,.45,.28],i:1.8,ny:1});
  for(let i=0;i<9;i++){const a=i*.7+.3,g=NYP.gift(i%3);g.position.set(T0.x+Math.cos(a)*3.95,T0.y,T0.z+Math.sin(a)*3.95);g.rotation.y=a*3;G.add(g)}
  bulbs=S.pts();G.add(bulbs);{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(S.w,3));const o=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0x0b0d0e}));o.frustumCulled=false;G.add(o)}
  LAMPS.push(...lamps);
  // столбы: красно-белая карамель
  {const t=canvasTex(32,256,(x,w,h)=>{x.fillStyle='#e9e6df';x.fillRect(0,0,w,h);x.fillStyle='#b3151b';for(let i=-1;i<9;i++){x.beginPath();x.moveTo(0,i*32);x.lineTo(w,i*32+32);x.lineTo(w,i*32+48);x.lineTo(0,i*32+16);x.fill()}});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,3);
    const g=new THREE.CylinderGeometry(.055,.075,7.4,10).translate(0,3.3,0),ball=new THREE.SphereGeometry(.17,12,8).translate(0,7.05,0),mk=(g,m)=>{const o=new THREE.InstancedMesh(g,m,poles.length),M=new THREE.Matrix4();poles.forEach(([s,u],i)=>{M.makeTranslation(cx(s)+u,base(s,u),s);o.setMatrixAt(i,M)});o.frustumCulled=false;o.castShadow=true;G.add(o);candyM.push(o)};
    mk(g,std({map:t,roughness:.45,snow:.4}));mk(ball,std({color:0xc98a1c,roughness:.25,metalness:.8,snow:.7}));poles.forEach(([s,u],i)=>{const x=cx(s)+u;candy.push({i,x,y:base(s,u),z:s,t:-1,a:0})})}
  // снеговики и ёлочный базар
  [[130,7.9,0],[245,-8.0,1],[470,-7.9,0],[590,8.1,2],[720,8.0,1],[948,-7.8,0],[1050,8.2,1],[1290,-8.0,2],[1408,7.9,2],[1600,8.0,0],[1760,-7.9,1],[2010,8.0,2],[3410,-8.0,0],[3545,8.1,1],[3760,-8.0,0],[4078,7.9,2],[4222,-7.9,1],[4845,7.9,0]].forEach(([s,u,v],i)=>{const g=NYP.snowman(v),p=at(s,u,-.04);g.position.copy(p);g.rotation.y=Math.PI+(u>0?.5:-.5);G.add(g);men.push({g,p,on:1})});
  for(const s0 of BAZ)for(let i=0;i<6;i++){const s=s0+(i%3)*2.6,u=-7.0-(i/3|0)*1.9-(i%3)*.15,g=NYP.smallTree(),p=at(s,u,0),k=.85+(i*37%10)*.035;g.position.copy(p);g.rotation.y=i*1.3;g.scale.setScalar(k);G.add(g);trees.push({g,p,ry:i*1.3,on:1,v:null})}
  // мандарины
  {const{geo}=NYP.mandarin,mat=std({vertexColors:true,color:0xffffff,roughness:.5,snow:0,emissive:0xff3a00,emissiveIntensity:.34});/* на дороге светятся: иначе в синих сумерках их не видно */mi=new THREE.InstancedMesh(geo,mat,MN);mi.frustumCulled=false;mi.castShadow=true;mi.count=0;G.add(mi)}
  truck=newCar('truck',2);sc.add(truck.g);baseRoad();
  // ёлка на крыше: ведёт себя как груз
  roof=NYP.smallTree(true);roof.userData={...roof.userData,name:'tree',title:'ёлка',home:new V3(-.02,1.27,-.42),hq:new THREE.Quaternion()};roof.visible=false;car.g.add(roof);
  {const C=strand(),y=1.23,P=[[.56,.32],[.56,-1.42],[-.56,-1.42],[-.56,.32],[.56,.32]].map(([x,z])=>new V3(x,y,z));for(let i=0;i<4;i++)C.line(P[i],P[i+1],.03,.15,i%2?0:1);const p=C.pts();p.material.vertexShader=p.material.vertexShader.replace('.62*H','.20*H').replace(/3\.2/g,'2.0');carBulbs=p;p.visible=false;car.g.add(p)}
  maid=NYP.maiden(dps.cop);
  mor=MOROZ.make();mor.scale.setScalar(79);mor.visible=false;mor.traverse(o=>{o.frustumCulled=false;o.castShadow=false});sc.add(mor);
  NYP.hat&&NYP.warm&&NYP.warm();buildFw(sc);DEMO.build(sc);HELP.build(sc);TEACH.build();GU.gz=DEMO.dark;carBulbs.material.uniforms={...GU,gz:{value:-1e5}}}

// --- снеговики, ёлки, мандарины
const BAZ=[1130,3568],men=[],trees=[],MN=420,mans=Array.from({length:MN},()=>({on:0,x:0,y:0,z:0,vx:0,vy:0,vz:0,rx:0,rz:0,gy:0}));let mi,mk=0,truck,roof,maid,ev=[],mt=0;
const M4=new THREE.Matrix4(),Q4=new THREE.Quaternion(),E4=new THREE.Euler(),P4=new V3(),S4=new V3(1.55,1.55,1.55),L4=new V3(),IQ=new THREE.Quaternion();
const puff=(p,n,r,g,b,v)=>{for(let i=0;i<n;i++)emit(p.x+(RND()-.5)*.6,p.y+RND()*1.4,p.z+(RND()-.5)*.6,(RND()-.5)*v+car.v.x*.4,1+RND()*v*.6,(RND()-.5)*v+car.v.z*.4,r,g,b,.8,.10+RND()*.22,1.2,6,.6)};
function spill(x,y,z,vx,vz){const m=mans[mk=(mk+1)%MN];Object.assign(m,{on:1,x,y,z,vx:vx+(RND()-.5)*2.6,vy:1+RND()*1.6,vz:vz+(RND()-.5)*2.4,rx:RND()*6,rz:RND()*6,gy:null})}
// столбы-леденцы ломаются, а не держат: раньше после волны Кочка вставала в столб и сцена шла без неё
const candy=[],candyM=[],C1=new V3(1,1,1);let crunch=0;const lay_=q=>{const w=1.5*Math.max(0,q.t)**2;M4.compose(P4.set(q.x,q.y,q.z),Q4.setFromAxisAngle(L4.set(Math.cos(q.a),0,-Math.sin(q.a)),w),C1);for(const m of candyM){m.setMatrixAt(q.i,M4);m.instanceMatrix.needsUpdate=true}};
NY._c=()=>candy;function stepCandy(dt){const c=car,ps=c.pos.z;for(const q of candy){if(q.t>=0){if(q.t<1){q.t=Math.min(1,q.t+dt*2.8);lay_(q)}continue}if(Math.abs(q.z-ps)>3.4||dead||Math.abs(q.x-c.pos.x)>3||c.pos.y-q.y>7.2/* столб через улицу или под колёсами не задет: на стене машина лежит на боку */)continue;L4.set(q.x-c.pos.x,0,q.z-c.pos.z).applyQuaternion(IQ);const v=Math.hypot(c.v.x,c.v.z);if(Math.abs(L4.x)>.95||Math.abs(L4.z)>2.15||v<.5)continue;
  q.t=0;q.a=Math.atan2(c.v.x,c.v.z);c.v.x*=.92;c.v.z*=.92;damage(2,1);sfx('crash',.4);sfx('glass',.35);if(!calm)shake=Math.min(.16,shake+.07);for(let i=0;i<26;i++){const k=i%2;emit(q.x+(RND()-.5)*.4,c.pos.y+RND()*1.6,q.z+(RND()-.5)*.4,(RND()-.5)*4+c.v.x*.6,1+RND()*3.5,(RND()-.5)*4+c.v.z*.6,k?.9:.62,k?.9:.05,k?.92:.06,.9,.05+RND()*.09,1.3,9.8,.1)}if(!crunch&&!(DEMO.on&&q.z>2168&&q.z<2500)/* у дома и так есть что читать */){crunch=1;say('Столб был леденцом','Хрустнул. Гирлянда держится на честном слове',2.2)}}}
// --- фура с мандаринами: двери нараспашку, едет впереди со скоростью Кочки и сыплет дорожкой. Дорожка петляет, по ней и надо ехать
const RUN={b:1305,n:288};let last=0;let back=null,doors=[],dk=0,rs0=0,run0=0,cb=0,cbT=0,rl=null;
let tw=0,pu=0;const LEFT=(a,b,t)=>sst(a,a+34,t)*(1-sst(b,b+34,t)),trailU=t=>-1.88+.55*Math.sin(t*.085)+3.7*(LEFT(56,112,t)+LEFT(196,250,t));// своя полоса, встречная, снова своя: виляет сама фура, дорожка остаётся точно за ней
function rear(){back=new THREE.Group();truck.g.add(back);const e=-7.62,tx=canvasTex(256,288,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#ffcf86');q.addColorStop(.35,'#a8672c');q.addColorStop(1,'#3a1f0d');g.fillStyle=q;g.fillRect(0,0,w,h);g.fillStyle='#5a3416';g.fillRect(54,58,148,150);
    for(let r=0;r<5;r++)for(let i=0;i<5;i++){const k=.58+r*.11,cw=w*k/5,x=(w-w*k)/2+i*cw,y=76+r*38,hh=34+r*3;g.fillStyle=['#8a5a2a','#9b6833','#7a4d22'][(i+r)%3];g.fillRect(x+1,y,cw-2,hh);g.fillStyle='#4a2c12';g.fillRect(x+1,y+hh*.42,cw-2,3);for(let j=0;j<7;j++){g.fillStyle=['#ff8a1c','#ffa02e','#f0700c'][j%3];g.beginPath();g.arc(x+4+j*(cw-8)/6,y+2+(j%2)*3,5+r*.7,0,7);g.fill()}}}),
   hole=new THREE.Mesh(new THREE.PlaneGeometry(2.36,2.66).rotateY(Math.PI),new THREE.MeshBasicMaterial({map:tx}));hole.position.set(0,2.53,e-.065);back.add(hole);
  const wood=std({color:0x9a6a36,roughness:.8,snow:0}),{geo,mat}=NYP.mandarin,cr=new THREE.InstancedMesh(new THREE.BoxGeometry(.72,.36,.5),wood,5),mm=new THREE.InstancedMesh(geo,mat,60);let n=0;
  [[-.80,1.40],[.02,1.40],[.82,1.40],[-.42,1.77],[.76,1.77]].forEach(([x,y],i)=>{M4.makeRotationY((i%3-1)*.09);M4.setPosition(x,y,e-.10);cr.setMatrixAt(i,M4);for(let j=0;j<12;j++){M4.compose(P4.set(x+((j%4)-1.5)*.16,y+.20+(j%3)*.02,e-.26+((j/4|0)*.15)),Q4.setFromEuler(E4.set(j,j*2,0)),S4.setScalar(1.35));mm.setMatrixAt(n++,M4)}});
  back.add(cr,mm);const dm=std({color:0xe9e4d8,roughness:.6,snow:.2}),bm=std({color:0x8b1d18,roughness:.6,snow:0});for(const s of[-1,1]){const h=new THREE.Group(),d=new THREE.Mesh(new THREE.BoxGeometry(1.2,2.7,.05).translate(-s*.6,0,0),dm),l=new THREE.Mesh(new THREE.BoxGeometry(1.2,.34,.056).translate(-s*.6,-.55,0),bm);h.add(d,l);h.position.set(s*1.24,2.53,e-.09);d.castShadow=true;back.add(h);doors.push([h,s])}
  back.visible=false;S4.setScalar(1.55);rl={x:0,y:0,z:-999,c:[1,.52,.16],i:2.6,ny:1,off:true};LAMPS.push(rl)}
// двери: распахиваются рывком, дальше болтаются на ходу
function swing(dt){back.visible=truck.on&&truck.mand>0;rl.off=!back.visible||!NY.on;if(!back.visible)return;dk=Math.min(1,dk+dt*(run0?2.4:0));const t=U.t.value,w=(1-Math.pow(1-dk,3))*(2.1+.16*Math.sin(t*3.1)+.09*Math.sin(t*7.7));for(const[h,s]of doors)h.rotation.y=-s*(w+(s>0?.08*Math.sin(t*4.3)*dk:0));const c=Math.cos(truck.yaw),q=Math.sin(truck.yaw),L=truck.hl+3;rl.x=truck.x-q*L;rl.z=truck.z-c*L;rl.y=truck.g.position.y+3.4}
// дорожка кончилась: фура жмётся к обочине, моргает вправо и до поста уходит на овощебазу
const PB={};function toBase(dt,ps){const t=truck,off=()=>{t.lv=t.mand=0;t.g.userData.blink&&t.g.userData.blink(0)};if(t.free){off();return false}
  if(!t.park){const past=t.s<ps-20;if(run0<2&&t.s<1322&&!past)return false;if(run0<2)run0=3;if(t.s<ps-150){off();take(t);return true}
    t.off=0;if(t.s>1290){t.lane=BAZA.u;t.g.userData.blink&&t.g.userData.blink(1)}t.turn=lerp(t.turn||0,clamp((t.lane??-LANE)-t.u,-1,1)*.06,Math.min(1,dt*4));
    const rem=BAZA.s-t.s,want=Math.min(Math.sqrt(121+10*Math.max(0,rem)),past?16:clamp(car.speed+6,18,33));t.v+=clamp(want-t.v,-7*dt,6*dt);t.vd=t.v/(1-.2*WX.snow-.12*WX.mist);
    if(rem<=0){t.park=true;t.lane=null;t.turn=0;PB.d=0;PB.x=t.x;PB.z=t.z;PB.a=roadYaw(t.s)}return true}
  t.v+=clamp((PB.d<BAZA.R*BAZA.A?11:16)-t.v,-5*dt,3*dt);PB.d+=t.v*dt;BAZA.at(PB.d,PB.x,PB.z,PB.a,L4);t.x=L4.x;t.z=t.s=L4.z;t.u=t.x-cx(t.z);t.yaw=L4.a;t.vx=Math.sin(t.yaw)*t.v;t.vz=Math.cos(t.yaw)*t.v;
  if(RND()<dt*30){const c=Math.cos(t.yaw),q=Math.sin(t.yaw),k=(RND()<.5?-1:1)*1.1;emit(t.x-q*6+c*k,t.g.position.y+.3,t.z-c*6-q*k,-q*2+RND()-.5,1.2+RND(),-c*2+RND()-.5,.75,.82,.95,.45,.4,1.2,-.2,1.6)}
  if(PB.d>BAZA.L-6||t.z<ps-90){off();t.park=false;take(t)}return true}
// накатанный снег съезда с двумя колеями
function baseRoad(){const N=72,C=[],P=[],UV=[],I=[],o={};for(let i=0;i<=N;i++){const d=2+i*(BAZA.L-2)/N;BAZA.at(d,cx(BAZA.s)+BAZA.u,BAZA.s,roadYaw(BAZA.s),o);for(let j=0;j<=6;j++){const w=(j/6-.5)*6.4,x=o.x+Math.cos(o.a)*w,z=o.z-Math.sin(o.a)*w;P.push(x,height(x,z)+.045,z);UV.push(j/6,d/14);C.push(1,1,1,sst(0,7,d-2)*(1-sst(BAZA.L-30,BAZA.L,d)));if(i<N&&j<6){const a=i*7+j;I.push(a,a+7,a+1,a+1,a+7,a+8)}}}
  const tx=canvasTex(256,1024,(g,w,h)=>{g.clearRect(0,0,w,h);const b=g.createLinearGradient(0,0,w,0);[[0,0],[.14,.55],[.5,.72],[.86,.55],[1,0]].forEach(([p,a])=>b.addColorStop(p,`rgba(150,166,190,${a})`));g.fillStyle=b;g.fillRect(0,0,w,h);for(const c of[.34,.66])for(let y=0;y<h;y+=2){const T=6.2832*y/h,k=17+2*Math.sin(T*5+c*9)+1.5*Math.sin(T*13+c);for(const[e,a]of[[1.5,.22],[1,.34],[.6,.30]]){g.fillStyle=`rgba(34,38,48,${a+.05*Math.sin(T*9+c*5)})`;g.fillRect(c*w-k*e/2,y,k*e,2)}}});tx.wrapT=THREE.RepeatWrapping;
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setAttribute('color',new THREE.Float32BufferAttribute(C,4));g.setIndex(I);g.computeVertexNormals();const m=new THREE.Mesh(g,std({map:tx,vertexColors:true,transparent:true,depthWrite:false,roughness:.95,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.receiveShadow=true;m.name='ny_baza';G.add(m)}
function stepRun(dt,play){const ps=car.pos.z;if(!back)rear();swing(dt);NY.mrun=Math.max(0,NY.mrun-dt);cbT-=dt;
  // счёт, когда проехал всю дорожку
  if(run0===2&&ps>last+4){run0=3;NY.mrun=0;const k=NY.mand-NY.mrun0,q=k/Math.max(1,NY.shed);if(play&&k){say(k+' '+plural(k,'мандарин','мандарина','мандаринов'),q>.7?'Нитро полное, аллергии нет':q>.35?'Половину съест дорога':'Остальные достанутся воронам',3);if(window.NITRO)NITRO.add(q>.7?1:q*.8,'витамины')}}
  if(truck.on&&truck.lv&&toBase(dt,ps))return;
  if(!truck.on||!truck.mand)return;
  if(truck.free||truck.s<ps-20){run0=0;truck.mand=0;return}
  const gap=truck.s-truck.hl-ps,v=Math.max(0,car.speed);
  if(!run0){if(play&&gap<62){run0=1;dk=0;rs0=truck.s-truck.hl;tw=0;pu=truck.u;truck.sp=truck.s;mt=0;NY.mrun0=NY.mand;NY.shed=0;sfx('clunk',.9);say('Двери распахнулись','Собирай мандарины',2.8);NY.mtold=2}}
  else if(run0===1){NY.mrun=2.5;// держится в 36 метрах: дорожку видно за две секунды
    const near_=traffic.some(t=>t!==truck&&t.on&&t.dir<0&&!t.park&&t.s>truck.s-34&&t.s<truck.s+150),left=trailU(tw+4)>-1.1;if(!(near_&&left))tw+=truck.v*dt;truck.off=0;truck.lane=near_&&left?-1.88:trailU(tw);
    const du=(truck.u-pu)/Math.max(.004,dt);pu=truck.u;truck.turn=lerp(truck.turn||0,clamp(du/Math.max(6,truck.v),-.14,.14),Math.min(1,dt*5));
    if(truck.s-truck.hl>RUN.b||truck.s-rs0>RUN.n+truck.hl){run0=2;last=truck.sp-truck.hl;truck.lane=null;sfx('clunk',.7)}
    else{while(truck.sp<truck.s){truck.sp+=.95;const s=truck.sp-truck.hl-.3,T=.62,x0=truck.x-Math.sin(truck.yaw)*truck.hl+(RND()-.5)*1.1,y0=truck.g.position.y+1.55+RND()*.5,x1=x0+(RND()-.5)*.7;NY.shed++;const m=mans[mk=(mk+1)%MN];Object.assign(m,{on:1,mg:0,x:x0,y:y0,z:s,vx:(x1-x0)/T,vy:(-(y0-height(x1,s-3)-.1)+4.9*T*T)/T,vz:-3/T+1.5,rx:RND()*6,rz:RND()*6,b:1})}}}
  else truck.turn=(truck.turn||0)*Math.exp(-dt*3);
  const want=run0===1?clamp(v+(clamp(v*1.35,24,38)-gap)*.55,7,31):run0>1?33:clamp(v*.4,5,8);truck.v+=clamp(want-truck.v,-7*dt,(run0>1?6:9)*dt);truck.vd=truck.v/(1-.2*WX.snow-.12*WX.mist);if(run0>1&&gap>150){take(truck);truck.mand=0}}
function stepMand(dt){const ps=car.pos.z;let n=0;IQ.copy(car.q).conjugate();S4.setScalar(2.1);
  for(const m of mans){if(!m.on)continue;if(m.z<ps-70||m.z>ps+420){m.on=0;continue}
    // рядом с Кочкой мандарин сам прыгает на капот
    if(m.mg>0){m.mg+=dt*6.5;L4.set(m.lx*(1-m.mg),lerp(m.ly,.55,m.mg)+Math.sin(m.mg*Math.PI)*.5,lerp(m.lz,1.05,m.mg)).applyQuaternion(car.q).add(car.pos);m.x=L4.x;m.y=L4.y;m.z=L4.z;if(m.mg>=1){m.on=0;eat(m);continue}}
    else{const sp=Math.hypot(m.vx,m.vz);
    if(m.vy!==0||sp>.02){m.vy-=9.8*dt;m.x+=m.vx*dt;m.y+=m.vy*dt;m.z+=m.vz*dt;m.rx+=m.vz*dt*9;m.rz-=m.vx*dt*9;const g=height(m.x,m.z)+.16;if(m.y<g){m.y=g;if(m.vy<-1.2){m.vy*=-.30;m.vx*=.25;m.vz*=.35}else m.vy=0;const k=Math.exp(-dt*3);m.vx*=k;m.vz*=k;if(sp<.12&&!m.vy)m.vx=m.vz=0}}
    if(Math.abs(m.z-ps)<5&&state==='play'){L4.set(m.x,m.y,m.z).sub(car.pos).applyQuaternion(IQ);if(Math.abs(L4.x)<1.75&&L4.z>-1.8&&L4.z<3.1&&L4.y<1.6&&Math.abs(car.speed)>.5){m.mg=.001;m.lx=L4.x;m.ly=L4.y;m.lz=L4.z}}}
    S4.setScalar(m.mg>0?2.2:2.5+clamp((m.z-ps)*.045,0,1.8));M4.compose(P4.set(m.x,m.y,m.z),Q4.setFromEuler(E4.set(m.rx,0,m.rz)),S4);mi.setMatrixAt(n++,M4)}
  mi.count=n;mi.instanceMatrix.needsUpdate=true}
let sq=0,stN=0,stU=0;const SCALE=[0,2,4,7,9,12,14,16,19,21,24];
function eat(m){if(state!=='play')return;NY.mand++;cb=cbT>0?cb+1:0;cbT=.7;for(let i=0;i<4;i++)emit(m.x,m.y+.05,m.z,(RND()-.5)*2+car.v.x*.6,1.4+RND()*1.8,(RND()-.5)*2+car.v.z*.6,1,.34,.03,.8,.05+RND()*.05,.6,9.8,.1);
  if(sq<=0){sq=.07;HRUST.mand(1,-(m.lx||0)*.3)}
  if(NY.mand%15===0&&car.hp>0&&!dead){car.hp=Math.min(100,car.hp+4);hpUI();HRUST.mandZ()}}
function near(p,r){return Math.abs(p.z-car.pos.z)<4&&(L4.copy(p).sub(car.pos).applyQuaternion(IQ),Math.abs(L4.x)<.8+r&&Math.abs(L4.z)<1.85+r&&L4.y<1)}
function stepThings(dt){const v=Math.abs(car.speed);
  for(const m of men)if(m.on&&v>2&&near(m.p,.45)){m.on=0;m.g.visible=false;NY.snowmen++;puff(m.p,46,.82,.86,.92,6);sfx('bump',.8);shake=Math.min(.3,shake+.08);car.v.multiplyScalar(.93);say(pick(['Снеговик против не был','Был снеговик, стал сугроб','Морковку оставь собакам']),'',1.6)}
  for(const t of trees){if(t.v){t.v.y-=9.8*dt;t.g.position.addScaledVector(t.v,dt);t.g.rotation.x+=t.w*dt;t.g.rotation.z+=t.w*.6*dt;if(t.v.y<0){const g=height(t.g.position.x,t.g.position.z)+.25;if(t.g.position.y<g){t.v=null;t.g.position.y=g}}}
    else if(v>.5&&t.g.visible&&near(t.g.position,.35)){t.on=0;sfx('clunk',.7);puff(t.p,14,.80,.85,.9,3);if(!NY.tree&&car.hp>0&&!dead&&t.g.position.y<t.p.y+.1){t.g.visible=false;takeTree()}else{const sd=L4.x>=0?1:-1,cs=Math.cos(car.yaw),sn=Math.sin(car.yaw),k=3.5+RND()*2;t.v=new V3(car.v.x*.8+cs*sd*k,3+RND()*2,car.v.z*.8-sn*sd*k);t.w=3+RND()*5}}}}
function takeTree(){NY.tree=1;car.g.add(roof);roof.position.copy(roof.userData.home);roof.quaternion.copy(roof.userData.hq);roof.scale.set(1,1,1);roof.visible=true;say('Ёлка теперь на крыше','Довези до Нового года',2.6)}
function loseTree(){NY.tree=2;dropOne(roof);say('Ёлка уехала сама','Праздник отстал',2)}

// --- Дед Мороз: всегда впереди, догнать нельзя
let hail=0;let mu=0,wave=0,mside=0,stT=0,mbeat=0,rate=2,bp=null;
function stepMoroz(dt,play){const c=car,ps=c.pos.z,up=NY.on&&(state==='play'||state==='talk'||state==='pause'||state==='end')&&(DEMO.on||ps>330);if(!up&&(state==='menu'||!NY.on))mu=0;if(up)mu=Math.min(1,mu+dt/6);if(DEMO.on&&up)mu=1;mor.visible=NY.on&&mu>0;if(!mor.visible)return;
  if(DEMO.on)NY.seen=NY.told=1;if(up&&mu>.1&&!NY.seen&&play&&time>3&&msgT<=0&&!(window.DVD&&DVD.hot)){NY.seen=1;say('На горизонте Дед Мороз','Танцует. Рост уточняется',3.2)}
  if(NY.seen&&!NY.told&&play&&time>4&&!PARTY.on&&!(window.DVD&&DVD.hot)&&RADIO.event('ny_moroz'))NY.told=1;
  // он маяк: до самого леса держится впереди, а у границы области стоит на месте и растёт всю последнюю прямую
  const D=600,L=land(ps+90),nr=sst(FIN-430,FIN-190,ps),FM=FINAL.moroz(ps),tu=ps>PARTY.PM-640?0:(DEMO.on?(L==='field'?120:L==='dacha'?95:62):L==='field'?88:34)*(Math.sin(ps*.0042)>0?1:-1);mside+=(tu-mside)*Math.min(1,dt*.35);const s=Math.min(ps+D,FM.s);mor.scale.setScalar(lerp(DEMO.on?112*DEMO.far()*(1-.4*DEMO.lift):79,FM.sc,nr));
  const k=1-(1-mu)*(1-mu),b=RADIO.beat;mor.position.set(cx(s)+mside*(1-nr),base(Math.min(s,S1-10),0)-(DEMO.on?18*(1-.4*DEMO.lift):24)*(1-nr)-170*(1-k),s);{const g=FM.face,q=Math.atan2(cam.position.x-mor.position.x,cam.position.z-mor.position.z),e=Math.atan2(Math.sin(q-Math.PI),Math.cos(q-Math.PI));mor.rotation.y=g>=1?Math.PI:Math.PI+e*(1-g)}const E_=DEMO.on?EPIC.moroz(mor,dt):null;
  {// свой счёт долей: темп и фазу берём у песни, но без скачков
    if(b!=null&&bp!=null&&dt>0){const r=(b-bp)/dt;if(r>1&&r<3)rate=lerp(rate,r,Math.min(1,dt*2))}else if(b==null)rate=lerp(rate,124/60,Math.min(1,dt));bp=b;mbeat+=dt*rate;if(b!=null){let e=(b-mbeat)%1;e=e>.5?e-1:e<-.5?e+1:e;mbeat+=e*Math.min(1,dt*2)}}wave-=dt;hail-=dt;const ud=mor.userData;ud.update(dt,E_&&E_.mode?E_:FM.st?(FM.st.beat=mbeat,FM.st):SUPER.k>.5?{mode:(mbeat/8&1)?'dance':'cheer',beat:mbeat*2}:{mode:NY.fin||hail>0?'cheer':wave>0?'wave':'dance',beat:mbeat});stT-=dt;
  // земля вздрагивает, только когда он в кадре
  if(ud.stomp&&stT<0&&play&&mu>.6){stT=.4;P4.copy(mor.position);P4.y+=90;P4.project(cam);if(P4.z<1&&Math.abs(P4.x)<.95&&Math.abs(P4.y)<1.1){QUAKE.hit(.18);/* шаги подряд уходят в фон, после паузы снова слышно */stN=Math.max(0,stN-(U.t.value-stU)*.3)+1;stU=U.t.value;sfx('stomp',(.17+.29*Math.exp(-.45*(stN-1)))*(.85+.3*HRUST.J()))}}
  const q=ud.uni;q.haze.value.copy(scene.fog.color);q.hz.value=clamp(.16+.34*WX.fall+.3*WX.rain+.5*WX.mist,0,.86)*lerp(1,.35,E_?Math.max(nr,E_.near):nr);q.key.value.copy(SUND);q.kc.value.copy(sun.color).multiplyScalar(sun.intensity*.5);q.amb.value.copy(hemi.color).multiplyScalar(hemi.intensity);q.glow.value=WX.nt}

// --- салют: частицы считает видеокарта
const FN=9000,FB=230;let fw,fi=0,ft=0,rk=[];
function buildFw(sc){const g=new THREE.BufferGeometry();for(const[n,z]of[['position',3],['v',3],['c',3],['t0',2]]){const a=new THREE.BufferAttribute(new Float32Array(FN*z),z);a.usage=THREE.DynamicDrawUsage;g.setAttribute(n,a)}g.attributes.t0.array.fill(-99);
  fw=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uT:U.t,H:GU.H},
    vertexShader:`attribute vec3 v,c;attribute vec2 t0;uniform float uT,H;varying vec3 q;void main(){float t=uT-t0.x,f=t/t0.y;vec3 p=position+v*(1.-exp(-t*1.5))/1.5-vec3(0.,2.6,0.)*t*t*.5;vec4 w=modelViewMatrix*vec4(p,1.);float on=step(0.,t)*step(f,1.);q=c*on*(1.-f*f)*(.65+.35*sin(uT*31.+t0.x*9.+v.x*7.))*2.6;gl_Position=projectionMatrix*w;gl_PointSize=on>.5?clamp(2.3*H/max(1.,-w.z),2.5,34.):0.;}`,
    fragmentShader:'varying vec3 q;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(q*(exp(-r*r*8.)+.12*max(0.,1.-r)),1.);}'}));fw.frustumCulled=false;fw.renderOrder=3;fw.visible=false;sc.add(fw)}
function shot(x,y,z,vx,vy,vz,c,life){const A=fw.geometry.attributes,i=fi=(fi+1)%FN;A.position.setXYZ(i,x,y,z);A.v.setXYZ(i,vx,vy,vz);A.c.setXYZ(i,...c);A.t0.setXY(i,U.t.value,life)}
const upd=()=>{for(const k of['position','v','c','t0'])fw.geometry.attributes[k].needsUpdate=true};
function rocket(x,z,h){rk.push({x,z,y0:height(clamp(x,-900,900),clamp(z,S0+5,S1-5)),h,t:0,c:pick(PAL),n:0})}
function burst(r){const y=r.y0+r.h,two=RND()<.4?pick(PAL):r.c,ring=RND()<.25;for(let i=0;i<FB;i++){const a=RND()*6.283,q=ring?(RND()-.5)*.16:RND()*2-1,k=Math.sqrt(1-q*q),v=(ring?38:24+RND()*17);shot(r.x,y,r.z,Math.cos(a)*k*v,q*v+2,Math.sin(a)*k*v,i%3?r.c:two,1.7+RND()*1.1)}upd();NY.boom=1;NY.flash=Math.min(1,NY.flash+.55);fcol.setRGB(...r.c);const d=Math.hypot(r.x-car.pos.x,r.z-car.pos.z);setTimeout(()=>sfx('fw',clamp(1.1-d/420,.2,1)),Math.min(900,d/340*1000))}
const fcol=new THREE.Color();
function stepFw(dt,play){ft-=dt;const ps=car.pos.z,L=land(ps+60),show=NY.on&&(play||NY.fin&&state==='end');fw.visible=NY.on;
  if(show&&ft<0){if(NY.fin){ft=.28+RND()*.55;rocket(cx(Math.min(ps+240,S1))+(RND()-.5)*190,ps+190+RND()*130,34+RND()*46)}else{ft=(L==='street'||L==='market'||L==='city'?3.5:9)+RND()*6;rocket(cx(Math.min(ps+260,S1))+(RND()<.5?-1:1)*(35+RND()*70),ps+230+RND()*110,42+RND()*34)}}
  for(let i=rk.length-1;i>=0;i--){const r=rk[i];r.t+=dt;const k=Math.min(1,r.t/1.15),y=r.y0+r.h*(1-(1-k)*(1-k));shot(r.x+(RND()-.5)*.6,y,r.z,(RND()-.5)*2,-4,(RND()-.5)*2,[1,.55,.2],.35);if(k>=1){rk.splice(i,1);burst(r)}}
  if(rk.length)upd();NY.flash*=Math.exp(-dt*4.5)}

// --- ход праздника
NY.set=on=>{NY.on=!!on;G.visible=NY.on;carBulbs.visible=NY.on;RADIO.season(NY.on);maid.set(NY.on);for(const l of LAMPS)if(l.ny)l.off=!NY.on;if(!NY.on){fw.visible=mor.visible=false;if(truck.on)take(truck);roof.visible=false}};
NY.reset=s=>{for(const q of candy)if(q.t>=0){q.t=-1;lay_(q)}crunch=0;run0=0;NY.mrun=0;truck.mand=0;cb=0;NY.tree=NY.mand=NY.snowmen=NY.flash=NY.fin=0;NY.seen=NY.told=NY.mtold=NY.ft=NY.arm=NY.treeTold=NY.boom=NY.saluteTold=0;mu=s>520?1:0;wave=0;ft=3;mt=0;rk.length=0;mside=0;fw.geometry.attributes.t0.array.fill(-99);upd();if(truck.on)take(truck);truck.keep=false;truck.g.visible=false;roof.visible=false;if(roof.parent!==car.g)car.g.add(roof);
  for(const m of mans)m.on=0;for(const m of men){m.on=1;m.g.visible=true}for(const t of trees){t.on=1;t.v=null;t.g.visible=true;t.g.position.copy(t.p);t.g.rotation.set(0,t.ry,0)}
  ev=[[934,'mand'],[BAZ[0]-75,'baz'],[BAZ[1]-75,'baz']].filter(e=>e[0]>s+5&&!(s<100&&e[0]>1500))};
NY.lay=(s,u)=>{const m=mans[mk=(mk+1)%MN],x=cx(s)+u;Object.assign(m,{on:1,mg:0,x,y:height(x,s)+.16,z:s,vx:0,vy:0,vz:0,rx:RND()*6,rz:RND()*6,gy:null})};/* один мандарин на снег: дорожка в поле, roads.js */NY._m=()=>mans.filter(m=>m.on&&!m.mg);NY.cheer=t=>{hail=t};NY.fire=n=>{for(let i=0;i<n;i++)rocket(cx(Math.min(car.pos.z+230,S1))+(i%2?-1:1)*(34+RND()*60),car.pos.z+150+RND()*110,40+RND()*30)};NY.GU=GU;/* звёзды для epic.js */NY.star=(x,y,z,n,v,life,up=0)=>{for(let i=0;i<n;i++){const a=RND()*6.283,q=RND()*2-1,k=Math.sqrt(1-q*q),w=v*(.35+.65*RND());shot(x,y,z,Math.cos(a)*k*w,q*w+up,Math.sin(a)*k*w,i%3?[.55,.85,1]:pick(PAL),life*(.6+.6*RND()))}upd()};NY.pop=(r,g,b,k)=>{fcol.setRGB(r,g,b);NY.flash=Math.max(NY.flash,k)};Object.defineProperty(NY,'mor',{get:()=>mor});
NY.honk=()=>{if(HELP.honk())return;if(NY.on&&mor.visible){wave=4;if(!NY.fin&&state==='play')say('Дед Мороз',DEMO.on&&DEMO.st>0&&DEMO.st<3?'Помахал. Чудеса кончились, кидай подарки':'Помахал в ответ',1.6)}};
NY.hit=dv=>{if(NY.on&&NY.tree===1&&dv>8.5)loseTree()};
NY.end=pt=>{NY.fin=1;ft=0;NY.ft=0;if(FINAL.on){NY.ft=9;return}/* у ленты говорят гости, а не ведущий */say('С новым счастьем',pt?'Старый год кончился, круги нет':'Старый год кончился вместе с бензином',4.5);sfx('chimes',1)};
NY.step=(dt,play)=>{if(!G)return;if(!NY.on)return;sq-=dt;
  // финал идёт по игровому времени: пауза его не съедает
  if(NY.fin){const a=NY.ft,hit=t=>a<t&&a+dt>=t;NY.ft+=dt;if(hit(1.7))RADIO.event('ny_address');if(hit(2.6)||hit(4.3))sfx('chime',.9)}
  if(play&&!dead){if(NY.tree===1&&!NY.treeTold&&RADIO.event('ny_tree'))NY.treeTold=1;if(NY.boom&&!NY.saluteTold&&RADIO.event('ny_salute'))NY.saluteTold=1}stepFw(dt,play);stepMoroz(dt,play);
  if(state==='menu'||state==='load'){if(state==='menu'&&!back)rear();/* кузов с мандаринами собираем в меню, чтобы шейдер прогрелся: в дороге он стоил кадра */return}stepMand(dt);IQ.copy(car.q).conjugate();if(play){stepThings(dt);IQ.copy(car.q).conjugate();stepCandy(dt)}
  // разбитые шестёрки отскакивают от ёлки
  for(const t of traffic)if(t.free&&Math.abs(t.z-TREE.s)<8){const dx=t.x-big.position.x,dz=t.z-big.position.z,l=Math.hypot(dx,dz)||1;if(l<5){t.x+=dx/l*(5-l);t.z+=dz/l*(5-l);t.vx*=.4;t.vz*=.4}}
  const e=ev[0];if(play&&!dead&&e&&car.pos.z>e[0]){if(e[1]==='baz'){ev.shift();if(!NY.tree)say('Ёлочный базар справа','Зацепи одну, пока не видят',3)}
    else{const s=car.pos.z+150;if(car.pos.z>e[0]+260)ev.shift();else if(!truck.on&&!traffic.some(t=>t.dir>0&&!t.park&&Math.abs(t.z-s)<t.hl+16)){ev.shift();put(truck,s,-LANE,1,8);truck.keep=true;truck.mand=truck.lv=1;truck.sp=s;run0=0;dk=0}}}
  if(run0===0&&truck.on)truck.sp=truck.s;stepRun(dt,play);
  if(NY.mtold===2&&play&&RADIO.event('ny_mandarin'))NY.mtold=3};
// после погоды: вспышки салюта подсвечивают снег
NY.light=()=>{if(!NY.on)return;{const z=cam.position.z;let d=1e9;for(const p of poles)d=Math.min(d,Math.abs(p[0]-z));for(const m of candyM)m.visible=d<195}/* в лесу столбов нет, а рисовались все 138: кадр от этого перешагивал порог и дорожал на 3 мс */GU.nt.value=WX.nt;GU.bt.value=NOTES.glow*1.5;GU.fd.value=scene.fog.density;GU.H.value=R.domElement.height/(2*Math.tan(cam.fov*Math.PI/360));if(NY.flash>.02){hemi.intensity+=NY.flash*.22*WX.nt;hemi.color.lerp(fcol,NY.flash*.6)}};
NY.strand=strand;NY.rows=()=>NY.on?[['Мандаринов',NY.mand],['Снеговиков',NY.snowmen],['Ёлка',NY.tree?[0,NY.fin?'довёз':'не довёз','потерял'][NY.tree]:0]].filter(r=>r[1]):[];
NY.build=build;return NY})();
