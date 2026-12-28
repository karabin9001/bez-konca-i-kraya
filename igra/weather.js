// Погода и время суток: свет, небо, снег на всём, хлопья, фонари и фары в темноте.
// Выбор игрока: WXS.w — way|clear|rain|snow|fog, WXS.t — way|morning|day|sunset|night. way — меняется по дороге.
const WXS={w:'way',t:'way'};
// d — откуда светит, sc/si — цвет и сила солнца, hs/hg/hi — небо и земля в тенях, ev — отражения, a/b — горизонт и облака, o/bo — они же в пасмурный день,
// g — ореол солнца, h0/h1 — просветы, lv — яркость частиц, nt — ночь (фонари, окна, фары), st — звёзды, ex — выдержка
const TIMES={
 morning:{d:[.44,.25,.86],sc:[1,.62,.34],si:2.5,hs:[.60,.66,.84],hg:[.24,.17,.11],hi:.42,ev:.42,a:[.60,.47,.38],b:[.62,.55,.56],o:[.29,.30,.32],bo:[.40,.42,.45],g:[1,.58,.26],h0:[.72,.56,.42],h1:[.17,.27,.46],lv:.82,nt:.10,st:0,ex:1.02,fd:.0034},
 day:{d:[.80,.50,-.34],sc:[1,.737,.434],si:2.7,hs:[.552,.644,.716],hg:[.068,.050,.023],hi:.46,ev:.58,a:[.46,.50,.52],b:[.60,.64,.68],o:[.30,.34,.35],bo:[.42,.47,.49],g:[1,.80,.52],h0:[.42,.58,.74],h1:[.10,.24,.50],lv:1,nt:0,st:0,ex:1.02,fd:.0027},
 sunset:{d:[.90,.155,.40],sc:[1,.40,.13],si:2.6,hs:[.46,.42,.66],hg:[.20,.11,.07],hi:.34,ev:.30,a:[.50,.24,.13],b:[.50,.28,.25],o:[.17,.15,.165],bo:[.24,.21,.23],g:[1,.42,.12],h0:[.66,.34,.22],h1:[.10,.12,.28],lv:.55,nt:.45,st:.12,ex:1.05,fd:.0030},
 night:{d:[-.52,.55,.65],sc:[.42,.58,1],si:.60,hs:[.30,.37,.58],hg:[.075,.07,.08],hi:.24,ev:.075,a:[.0105,.0145,.025],b:[.018,.024,.042],o:[.013,.0155,.021],bo:[.020,.023,.030],g:[.20,.26,.40],h0:[.010,.016,.034],h1:[.003,.006,.017],lv:.10,nt:1,st:1,ex:1.2,fd:.0032}};
const TKEY=[[420,'morning'],[850,'day'],[1650,'day'],[3290,'sunset'],[3580,'sunset'],[3820,'night']];
let moonOn=0,discK=1; // луна вместо солнца и видимость диска
const TN_={};for(const k in TIMES.day)TN_[k]=Array.isArray(TIMES.day[k])?[0,0,0]:0;
function timeAt(s){let a=TIMES[WXS.t],b=a,k=0;if(!a){a=b=TIMES.morning;for(let i=0;i<TKEY.length-1;i++)if(s>=TKEY[i][0]){a=TIMES[TKEY[i][1]];b=TIMES[TKEY[i+1][1]];k=clamp((s-TKEY[i][0])/(TKEY[i+1][0]-TKEY[i][0]),0,1)}if(s>=TKEY[5][0])a=b}
  for(const q in TN_){const o=TN_[q];if(typeof o==='number')TN_[q]=lerp(a[q],b[q],k);else for(let i=0;i<3;i++)o[i]=lerp(a[q][i],b[q][i],k)}
  moonOn=b===TIMES.night?1:0;discK=1;
  // солнце село, потом взошла луна: направление меняется, пока света нет
  if(b===TIMES.night&&a!==b){const n=k>.5;moonOn=n?1:0;discK=n?sst(.6,1,k):1-sst(.2,.45,k);TN_.d=(n?b:a).d.slice();TN_.sc=(n?b:a).sc.slice();TN_.si=n?b.si*sst(.6,1,k):a.si*(1-sst(0,.45,k));TN_.d[1]=n?TN_.d[1]:lerp(a.d[1],.04,sst(0,.5,k))}
  return TN_}
// осадки по месту: r дождь, f снегопад, g снег на земле, m туман, w сырость асфальта, c ясность
function weatherAt(s){switch(WXS.w){
  case'clear':return{r:0,f:0,g:0,m:0,w:.10,c:1};
  case'rain':return{r:.82+.18*Math.sin(s*.011),f:0,g:0,m:0,w:1,c:0};
  case'snow':{const q=.5+.5*Math.sin(s*.0083+.6);return{r:0,f:(.38+.62*q)*(NY.on?.5:1),g:1,m:0,w:.38,c:0}}
  case'fog':return{r:0,f:0,g:0,m:1,w:.62,c:0};
  default:{const r=near01(s,1720,3620,70),g=sst(3650,3870,s);return{r,f:sst(3640,3740,s)*(.72+.28*Math.sin(s*.02)),g,m:0,w:Math.max(.38,r,s>3600?.7:0),c:0}}}}
Object.assign(WX,{snow:0,fall:0,mist:0,clr:0,nt:0,lv:1,ex:1.02,dark:0});
const C_=(a,k=1)=>C2.setRGB(a[0]*k,a[1]*k,a[2]*k);let ntSet=-1;
function setWeather(s,dt){const w=weatherAt(s),T=timeAt(s),go=(k,v,q)=>{WX[k]+=(v-WX[k])*Math.min(1,dt*q)};
  go('rain',w.r,.8);go('fall',w.f,.8);go('snow',w.g,.7);go('mist',w.m,.8);go('wet',w.w,.35);go('clr',w.c,.8);
  const r=WX.rain,sn=WX.fall,m=WX.mist,o=clamp(Math.max(r,sn*.86,m*.92),0,1),k=1-o,gs=WX.snow;
  UW_.value=WX.wet;U.rain.value=r;U.snow.value=gs;U.fall.value=sn;U.q.value=post.q;rain.visible=r>.02;flakes.visible=sn>.02;
  const br=1-gs*.30*(1-T.nt); // над снегом светлее
  scene_.fog.color.copy(C1.setRGB(...T.a).lerp(C_(T.o,lerp(1,1.22,Math.max(sn,m))),o));
  scene_.fog.density=T.fd*(1-.35*WX.clr)+.0035*r+.0066*sn+.019*m;
  const u=sky.material.uniforms;u.a.value.copy(scene_.fog.color);u.b.value.setRGB(...T.b).lerp(C_(T.bo,lerp(1,1.05,Math.max(sn,m))),o);u.cl.value=k;u.cc.value=WX.clr*.13;SUND.set(...T.d).normalize();u.sd.value.copy(SUND);
  u.gc.value.setRGB(...T.g);u.h0.value.setRGB(...T.h0);u.h1.value.setRGB(...T.h1);u.st.value=T.st*k;u.mo.value=moonOn;u.dk.value=discK;u.fg.value=m;
  hemi.color.setRGB(...T.hs);hemi.groundColor.setRGB(...T.hg).lerp(C2.setRGB(.55,.60,.68),gs*.5);hemi.intensity=lerp(T.hi,T.hi*1.2+.0,o)*br;
  sun.color.setRGB(...T.sc).lerp(C2.setRGB(.72,.80,.92),o*.75);sun.intensity=T.si*lerp(1,.185,o)*lerp(1,.66,gs);
  const ev=T.ev*lerp(1,.8,o);for(const q of MATS)q.envMapIntensity=ev;
  WX.nt=T.nt;WX.lv=T.lv*lerp(1,.86,o);WX.ex=T.ex*lerp(1,.72+.12*o,gs*(1-T.nt));WX.dark=clamp(Math.max(T.nt*1.15,r,m*.8,sn*.5),0,1);U.lv.value=WX.lv;U.nt.value=sst(.25,.95,T.nt);
  if(Math.abs(ntSet-T.nt)>.02&&window.PROPS){ntSet=T.nt;PROPS.setLight(T.nt,lerp(.10,.055,T.nt))}
  for(const b of BERM){b.visible=gs>.05;b.position.y=lerp(-.42,0,sst(.1,.9,gs))}}
const snapWeather=s=>{setWeather(s,99)};

// --- хлопья: ближние крупные, в свете фар горят
let flakes,glows;const BERM=[];
const CONE='uniform vec3 hl,hd;uniform float hi,uLv;float cone(vec3 p){vec3 q=p-hl;float l=length(q);return smoothstep(.80,.97,dot(q/l,hd))*hi/(1.+.012*l*l)*smoothstep(.3,7.,l);}\n';
const HLU={hl:{value:new THREE.Vector3()},hd:{value:new THREE.Vector3(0,0,1)},hi:{value:0},uLv:U.lv};
function buildWeather(scene){buildBlobs(scene);
  const N=9000,b=new Float32Array(N*3);for(let i=0;i<N*3;i++)b[i]=Math.random();const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(b,3));
  flakes=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:U.t,cabM:U.cabM,cam:rain.material.uniforms.cam,k:U.fall,H:{value:700},...HLU},
    vertexShader:CABIN+CONE+`uniform float uT,H,k;uniform vec3 cam;varying float a,br;void main(){vec3 B=vec3(28.,14.,28.);float h=fract(position.x*91.7+position.z*37.3);vec3 p=position*B;p.y-=uT*(1.5+h*1.3);p.x+=uT*1.1+sin(uT*1.3+h*40.)*.5;p.z+=cos(uT*1.1+h*70.)*.45;p=mod(p-cam+B*.5,B)-B*.5+cam;
      vec4 v=viewMatrix*vec4(p,1.);float d=-v.z;a=smoothstep(.5,2.2,d)*(1.-smoothstep(9.,14.,length(v.xyz)))*(1.-cabin(p))*step(fract(h*57.3),k);br=max(uLv*1.05,.20)+cone(p)*1.6;gl_Position=projectionMatrix*v;gl_PointSize=a<.01?0.:clamp((.030+.040*h)*H/max(d,.4),1.6,15.);}`,
    fragmentShader:'varying float a,br;void main(){float r=length(gl_PointCoord-.5)*2.;float o=a*.95*(1.-smoothstep(.25,1.,r));if(o<.01)discard;gl_FragColor=vec4(vec3(.80,.84,.90)*br,o);}'}));
  flakes.frustumCulled=false;flakes.renderOrder=5;flakes.visible=false;scene.add(flakes);PURGA.flakes(scene);/* в новогоднем выпуске вместо них хлопья слоями: purga.js */
  // дождь и частицы темнеют вместе со светом
  {const m=rain.material;Object.assign(m.uniforms,HLU);m.vertexShader=CONE+m.vertexShader.replace('varying float a;','varying float a,br;').replace('gl_Position=','br=uLv+cone(p);gl_Position=');m.fragmentShader=m.fragmentShader.replace('varying float a;','varying float a,br;').replace('vec4(col,','vec4(col*br,')}
  {const m=pt.mesh.material;Object.assign(m.uniforms,HLU,{red:{value:new THREE.Vector4()}});m.vertexShader=CONE+m.vertexShader.replace('q=c;','q=c;{vec3 wp=(modelMatrix*vec4(position,1.)).xyz;q.rgb*=max(uLv,.16)+min(cone(wp),1.);}')}
  // огни: фары, стоп-сигналы, фонари
  const M=220,G=new THREE.BufferGeometry(),A=(n,z)=>{const a=new THREE.BufferAttribute(new Float32Array(M*z),z);G.setAttribute(n,a);return a.array};glows={M,G,p:A('position',3),c:A('c',3),z:A('z',1)};
  glows.o=new THREE.Points(G,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{H:{value:700}},vertexShader:'attribute vec3 c;attribute float z;varying vec3 q;uniform float H;void main(){q=c;vec4 v=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=z>0.?clamp(z*H/max(1.,-v.z),3.,220.):0.;}',
    fragmentShader:'varying vec3 q;void main(){float r=length(gl_PointCoord-.5)*2.;float a=exp(-r*r*26.)*1.6+.16*pow(max(0.,1.-r),2.5);gl_FragColor=vec4(q*a,1.);}'}));glows.o.frustumCulled=false;glows.o.renderOrder=6;scene.add(glows.o);
  // снежный вал у обочины: оставил грейдер
  const m=std({color:0xffffff,roughness:.92,snow:0});m.userData.f=s=>{s.vertexShader='attribute float bu;varying float vB;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvB=bu;');s.fragmentShader='varying float vB;\n'+s.fragmentShader;snowSkin(s,'vB')};m.onBeforeCompile=m.userData.f;m.customProgramCacheKey=()=>'berm';
  for(const c of chunks){const P=[],I=[],Bu=[],X=[[5.65,-.03],[5.95,.15],[6.3,.30],[6.7,.24],[7.15,.09],[7.7,-.12]],n=CH*2;let any=0;for(const sd of[1,-1]){const b0=P.length/3;for(let i=0;i<=n;i++){const s=c.s0+i/2,q=(1-Math.min(1,flatK(s,sd*8)*1.6))*(1-Math.max(poleK(s,sd*8),poleK(s-3,sd*8),poleK(s+3,sd*8)))*(1-near01(s,1395,1560,4))*(1-near01(s,TRA,TRB,3)),k=q*(.55+.75*(noise(s*.35,sd*7)*.5+.5));any=Math.max(any,q);for(const[a,h]of X){const u=sd*(a+noise(s*.6,sd*3+a)*.10);Bu.push(Math.abs(u));P.push(cx(s)+u,base(s,u)+(h>0?h*k*(1+.35*noise(s*1.7,a*5)):h)-(1-q)*.12,s)}}
      const w=X.length;for(let i=0;i<n;i++)for(let j=0;j<w-1;j++){const a=b0+i*w+j;sd>0?I.push(a,a+w,a+1,a+1,a+w,a+w+1):I.push(a,a+1,a+w,a+1,a+w+1,a+w)}}
    if(any<.05)continue;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('bu',new THREE.Float32BufferAttribute(Bu,1));g.setIndex(I);g.computeVertexNormals();const o=new THREE.Mesh(g,m);o.receiveShadow=true;o.frustumCulled=false;c.group.add(o);BERM.push(o)}}

// тень-пятно под чужими машинами: держит их на дороге и ночью, и в пасмурный день
let blobs;const BM=new THREE.Matrix4(),BZ=new THREE.Vector3(),BP=new THREE.Vector3();
function buildBlobs(scene){const N=48,g=new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2);blobs=new THREE.InstancedMesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,uniforms:{fd:{value:.004}},
  vertexShader:'varying vec2 q,z;varying float d;void main(){q=position.xz;z=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[2].xyz));vec4 v=viewMatrix*instanceMatrix*vec4(position,1.);d=-v.z;gl_Position=projectionMatrix*v;}',
  fragmentShader:'uniform float fd;varying vec2 q,z;varying float d;void main(){vec2 e=max(vec2(0.),abs(q)*z-(z-vec2(.62)));float a=smoothstep(.62,.0,length(e));gl_FragColor=vec4(0.,0.,0.,a*a*.62*exp(-d*d*fd*fd));}'}),N);blobs.frustumCulled=false;blobs.renderOrder=2;blobs.count=0;scene.add(blobs)}
function stepBlobs(){let n=0;blobs.material.uniforms.fd.value=scene_.fog.density;for(const t of traffic){if(n>=48||!t.g.visible||Math.abs(t.z-cam.position.z)>150)continue;BM.compose(BP.set(0,.035,0).applyQuaternion(t.g.quaternion).add(t.g.position),t.g.quaternion,BZ.set(t.hw+.30,1,t.hl+.30));blobs.setMatrixAt(n++,BM)}blobs.count=n;blobs.visible=n>0;blobs.instanceMatrix.needsUpdate=true}

// --- фонари и чужие фары: десять ближних (на простой картинке семь) светят на всё вокруг, остальные видны огоньками
const LAMPS=[]; // {x,y,z,c:[r,g,b],i,fire}
let lpN=0;const near_=[];
function setLamp(i,x,y,z,k,c,dx,dy,dz,sp){U.lp.value[i].set(x,y,z,k);U.ld.value[i].set(dx,dy,dz,sp);U.lc.value[i].set(...c)}
// где у машин сами фонари: [вбок, вверх, вынос] спереди и сзади
const LP0=[[.55,.70],[.60,.73]],LPS={six:[[.505,.735],[.51,.735]],sedan:[[.54,.70],[.58,.733]],gazel:[[.585,.865],[.89,1.05]],truck:[[.83,.86],[.86,.62,-.12]],bus:[[.80,.80],[.911,1.09]],tractor:[[.42,1.42],[.82,.88]]};
const HC=[1,.86,.62],HX=[1,.52,.16],RC=[1,.03,.01];
function stepLights(dt){stepBlobs();const nt=WX.nt,on=sst(.2,.6,nt),low=clamp(Math.max(on,WX.mist*.7,WX.rain*.35,WX.fall*.45),0,1),z=car.pos.z;let n=0,g=0;if(on>.02&&(state==='menu'||state==='end'||state==='load'||state==='talk')){const dx=cam.position.x-car.pos.x,dz=cam.position.z-car.pos.z;setLamp(n++,car.pos.x+dx*.9,car.pos.y+5.2,car.pos.z+dz*.9,on*(state==='talk'?1.1:2.6),[1,.80,.58],0,-1,0,0)}if(on>.02&&car.lights&&car.hp>0&&!dead){const s=Math.sin(car.yaw||0),q=Math.cos(car.yaw||0);setLamp(n++,car.pos.x+s*1.2,car.pos.y+1.5,car.pos.z+q*1.2,on*9*TX_.light,HC,s*.985,-.17,q*.985,1)}const{p,c,z:Z,M}=glows,put=(x,y,zz,col,k,s)=>{if(g>=M)return;p[g*3]=x;p[g*3+1]=y;p[g*3+2]=zz;const f=k*Math.exp(-Math.hypot(x-cam.position.x,zz-cam.position.z)*scene_.fog.density*.8);c[g*3]=col[0]*f;c[g*3+1]=col[1]*f;c[g*3+2]=col[2]*f;Z[g++]=s};
  near_.length=0;for(const l of LAMPS){if(l.off)continue;const d=Math.abs(l.z-z)+(l.q||0);if(d>330)continue;const k=(l.fire?.75+.25*Math.sin(U.t.value*17+Math.sin(U.t.value*9)*3):1)*on;if(k>.01){if(d<85)near_.push([d,l,k]);if(!l.fire&&!l.ny)put(l.x,l.y-.08,l.z,l.h||HX,k*1.5,1.5)}}
  if(low>.02){for(const t of traffic){const d=Math.abs(t.z-z);if(d>380||(t.park&&!t.lit)||!t.g.visible)continue;const s=Math.sin(t.yaw),q=Math.cos(t.yaw),cx_=cam.position.x-t.x,cz=cam.position.z-t.z,fr=cx_*s+cz*q>0,[w,yl,zl=.12]=(LPS[t.kind]||LP0)[fr?0:1],h=t.hl+zl;
      for(const e of[w,-w]){BP.set(e,yl,fr?h:-h).applyQuaternion(t.g.quaternion).add(t.g.position);if(fr)put(BP.x,BP.y,BP.z,HC,low*(t.kind==='truck'?1.5:1.2),1.25);else put(BP.x,BP.y,BP.z,RC,low*(t.br?1.6:.55),.7)}
      if(on>.02&&d<85&&t!==dps.t)near_.push([d+18,t,on])}
    near_.sort((a,b)=>a[0]-b[0]);const NL=post.nl||(post.q?10:7),D=Math.min(85,near_[NL-n]?near_[NL-n][0]:85); // кто не влез в десятку, гаснет заранее
    for(const[d,l,k]of near_){if(n>=NL)break;const f=k*(1-sst(60,85,d))*(1-sst(D-15,D,d));if(l.g){const s=Math.sin(l.yaw),q=Math.cos(l.yaw);setLamp(n++,l.x+s*l.hl,l.g.position.y+.7,l.z+q*l.hl,f*1.9,HC,s*.995,-.09,q*.995,1)}else setLamp(n++,l.x,l.y,l.z,f*(l.fire?2.2:l.i*(1+NOTES.glow)||lerp(5.2,2.6,WX.snow)),l.ny&&l.nt_?[1,.76,.47]:l.c||(l.fire?[1,.42,.10]:[1,.62,.27]),0,-1,0,l.fire?2:0)}}
  {const k=1-.62*WX.snow;for(let i=0;i<n;i++)U.lp.value[i].w*=k}U.ln.value=n;for(let i=g;i<lpN;i++)Z[i]=0;lpN=g;for(const q of['position','c','z'])glows.G.attributes[q].needsUpdate=true;glows.o.visible=g>0;grStep(on)}
