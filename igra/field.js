// Первый акт демки: фуры встали поперёк дороги, едем полем. Вал у фур, рыхлый снег, следы, мягкие борта и те, кто сидит под снегом. window.FIELD
// Рельеф поля лежит в world.js (DUNES, fieldR, fieldE). Здесь всё, что живёт только в демке; к игре цепляется само в build.
window.FIELD=(()=>{
const F={on:false,hits:0,dodge:0,seen:0,helped:0,soft:0,salt:(Math.random()*1e4)|0,t:0,fun:[]},A=FZ.a,B=FZ.b,END=B+75;
let sc,G,fresh=0,run=0,berm,bulbs,mounds,ruts,fire,lampB,men=[],lor=[],tip=[],r_=null,capt=0,slow=0,again=0,burstT=0,told=0,near=0,ownMsg=0,pend=0;
const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),P=new V3(),S=new V3(),v0=new V3(),IQ=new THREE.Quaternion(),C=new THREE.Color();
const rnd_=(i,k)=>hash(run*131+F.salt*7+i*17,k*53+run),mesh=(g,m,sh=1)=>{const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=!!sh;return o};
const free=()=>msgT<=1.3||ownMsg>0&&msgT<=ownMsg,tell=(a,b,t=2)=>{if(!free()||TEACH.on||MSG.any())return false;say(a,b,t);ownMsg=t;return true};

// --- вал: грейдер сгрёб его наискосок, от левого леса к полю. Точки s, u
const BW=[[235,58],[252,20],[264,12.6],[274,7.4],[330,-11.8],[342,-14.6]],bq={d:99,nx:0,nz:1};
// расстояние до оси вала: плюс перед ним, минус за ним; bq.nx, bq.nz смотрят в вал
function bermD(s,u){let best=1e9;for(let i=0;i<BW.length-1;i++){const a=BW[i],b=BW[i+1],dS=b[0]-a[0],dU=b[1]-a[1],l=dS*dS+dU*dU,t=clamp(((s-a[0])*dS+(u-a[1])*dU)/l,0,1),ps=s-a[0]-dS*t,pu=u-a[1]-dU*t,d=Math.hypot(ps,pu);if(d<best){best=d;const L=Math.sqrt(l);bq.d=dS*pu-dU*ps<0?d:-d;bq.nx=dS/L;bq.nz=-dU/L}}return bq.d}
const bermH=(s,u)=>{if(s<250||s>346||u>22||u<-18)return 0;const d=Math.abs(bermD(s,u));return d>2.7?0:1.25*(1-sst(.35,2.7,d))*(.82+.4*noise(s*.55,u*.55))*(1-sst(336,344,s))};
// насколько рыхло: целина глубокая, коридор едва присыпан
const deep=(s,u)=>{const e=fieldE(s,u);return clamp(e*(.72+.35*noise(s*.09,u*.11+3)),0,1)+(1-e)*.44*(1-.9*near01(s,438,522,10))/* перед большим трамплином наст, там разгон */*poleK(s,u)*(u<-11?1:sst(-4,-9,u))};
F.deep=deep;
// зимой колёса мнут настоящий слой (snow.js): формулы торможения, осадки и нарисованная колея тут молчат
const phys=()=>!!(window.SNOW&&SNOW.ou);
// прибавка к земле под колёсами: вал, кротовина, и колесо тонет в рыхлом
F.add=(x,z)=>{if(!F.on||z<248||z>B+4)return 0;const u=x-cx(z);let h=z<346?bermH(z,u):0;if(u<-9&&!phys())h-=.17*deep(z,u);if(mole.on&&Math.abs(z-mole.s)<16)h+=mole.bump(z,u);return h};

// --- фигуры
const smt=(...a)=>SCULPT.mt(...a);
function hatG(a,b){const s=SCULPT.shape(),K=smt(a,.95,.006,.6,(x,y,z,o)=>{if(((y*26+9)|0)%2)return;C.set(b).convertSRGBToLinear();o[0]=C.r;o[1]=C.g;o[2]=C.b}),W=smt('#eef0f2',.95,.02);s.ell([0,.19,-.012],[.102,.118,.118],K,0).ring([0,.142,-.006],.094,.108,.024,W,.004,[-.10,0,0]).ell([0,.335,-.02],[.055,.055,.055],W,.006);return SCULPT.mesh(s,[-.14,.10,-.15,.14,.40,.13],[.02,.02,.02],{ao:.02})}
const pose=(g,th,sh)=>{for(const i of[1,2]){const t=g.children[i];t.rotation.x=th;t.rotation.z=(i===1?1:-1)*.22;t.children[0].rotation.x=sh}};
const color=(g,c)=>{C.set(c).convertSRGBToLinear();const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([C.r,C.g,C.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));return g};
const glue=l=>{const g=merge(l.map(e=>e[0])),n=l.reduce((a,e)=>a+(e[0].index?e[0].index.count:e[0].attributes.position.count),0),a=new Float32Array(n*3);let p=0;for(const[q,c]of l){const k=q.index?q.index.count:q.attributes.position.count;C.set(c).convertSRGBToLinear();for(let i=0;i<k;i++)a.set([C.r,C.g,C.b],(p+i)*3);p+=k}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g};
const box=(w,h,d,x,y,z,rx=0,rz=0)=>new THREE.BoxGeometry(w,h,d).rotateX(rx).rotateZ(rz).translate(x,y,z),cyl=(a,b,h,x,y,z,n=12,rx=0)=>new THREE.CylinderGeometry(a,b,h,n).translate(0,h/2,0).rotateX(rx).translate(x,y,z);
function fisher(){const g=new THREE.Group(),m=SCULPT.man(2),h=mesh(hatG('#2f6d8f','#d9d2c0'),SCULPT.material);m.children[0].children[0].add(h);m.position.set(0,-.36,0);
  g.add(m,mesh(glue([[box(.62,.40,.42,0,.20,-.10),'#c8541c'],[box(.64,.05,.44,0,.42,-.10),'#e9e2cf'],[cyl(.42,.42,.02,0,.0,1.0,20),'#071018'],[new THREE.TorusGeometry(.46,.09,6,20).rotateX(Math.PI/2).translate(0,.03,1.0),'#b9c9d6'],[cyl(.075,.075,.32,-.62,0,.18),'#b3151b'],[cyl(.06,.075,.09,-.62,.32,.18),'#d9d9d9'],[cyl(.012,.006,.75,.18,.62,.42,6,1.05),'#d8b25a'],[cyl(.003,.003,.62,.18,.38,1.06,4,.0),'#e8f0f4'],[box(.05,.16,.02,.18,.36,1.06),'#8fb4c4']]),std({vertexColors:true,roughness:.6,snow:.25})));
  g.scale.setScalar(1.3);return{g,hw:.95,H:2.25,up(dt,t,a){a.mode=t<1.1?'wave':'stand';a.t=t;m.userData.update(dt,a);pose(m,-1.5,1.45)}}}
function lads(){const g=new THREE.Group(),L=[['#c1272d','#e9e6df'],['#1c5fa8','#f0c11f'],['#2f8f4a','#e9e6df']].map(([a,b],i)=>{const m=SCULPT.man([1,0,1][i]);m.children[0].children[0].add(mesh(hatG(a,b),SCULPT.material));m.position.set((i-1)*1.05,-.52,i===1?.18:0);m.rotation.y=(1-i)*.22;g.add(m);return m});
  g.add(mesh(glue([[box(.5,.03,.5,1.6,.45,.35,0,.0),'#a5814f'],[cyl(.03,.03,.45,1.6,0,.35,6),'#6b4e2c'],[cyl(.13,.13,.18,1.6,.47,.35,14),'#b9bdc2'],[cyl(.05,.05,.12,1.42,.47,.5,8),'#e9e6df']]),std({vertexColors:true,roughness:.6,snow:.2})));
  g.scale.setScalar(1.42);return{g,hw:2.2,H:2.05,up(dt,t,a){L.forEach((m,i)=>{a.mode=(t*1.2+i*.5)%2.4<.9&&i!==1?'wave':'stand';a.t=t+i;m.userData.update(dt,a);pose(m,-2.0,2.35);m.position.y=-.52+.05*Math.sin(t*6+i*1.3)})}}}
function zhiga(){const g=new THREE.Group(),t=AUTO.make('six',0),d=t.userData;t.position.set(0,-.18,0);t.rotation.set(-.16,0,.10,'YXZ');g.add(t);d.lights(true);const cap=mesh(moundG(),snowM());cap.scale.set(.62,.42,1.0);cap.position.set(0,1.18,-.35);g.add(cap);
  return{g,hw:.95,H:2.0,up(dt,t_){const b=(t_*3|0)%2===0;d.lights(b);d.blink(2);t.rotation.z=.10+.02*Math.sin(t_*17)}}}
function bear(){const B='#4a2f1c',s=SCULPT.shape(),nz=(k)=>(x,y,z,o)=>{const n=1+.25*Math.sin(x*23+y*17)*Math.sin(z*21-y*11);o[0]*=n;o[1]*=n;o[2]*=n;if(k&&z>0){const q=sst(.42,.2,Math.hypot(x,(y-.95)*.6));o[0]+=(.30-o[0])*q;o[1]+=(.19-o[1])*q;o[2]+=(.10-o[2])*q}},FU=smt(B,.95,.045,0,nz(1)),FH=smt(B,.95,.03,0,nz(0)),LM=smt('#a07a52',.9,.012),BK=smt('#0b0908',.3);
  s.ell([0,.70,0],[.64,.80,.54],FU,0).ell([0,1.42,-.02],[.50,.52,.42],FU,.18);const body=SCULPT.mesh(s,[-.72,-.1,-.62,.72,2.0,.62],.062,{ao:.12,shells:2});
  const h=SCULPT.shape();h.ell([0,.14,0],[.34,.31,.32],FH,0).two('ell',[.25,.40,-.04],[.11,.12,.06],FH,.04).ell([0,.03,.28],[.18,.14,.20],LM,.06).ell([0,.10,.47],[.075,.052,.05],BK,.01).ell([0,-.07,.38],[.10,.045,.11],smt('#5a1418',.4),.01).cut();
  const eye=SCULPT.dress(new THREE.SphereGeometry(.036,10,8),BK),hd=SCULPT.join([SCULPT.mesh(h,[-.40,-.22,-.36,.40,.56,.56],.036,{ao:.06,shells:1}),[eye,.13,.20,.285],[eye,-.13,.20,.285]]);
  const a=SCULPT.shape();a.cap([0,0,0],[.26,-.36,.10],.19,.15,FH,0).cap([.26,-.36,.10],[.32,-.70,.36],.15,.155,FH,.05);for(const i of[-1,0,1])a.cap([.32+i*.07,-.80,.44],[.32+i*.075,-.87,.53],.024,.010,smt('#d8cdb4',.5),.006);
  const ag=SCULPT.mesh(a,[-.22,-.92,-.22,.52,.22,.58],.050,{ao:.06,shells:1}),g=new THREE.Group(),K=SCULPT.material,b=mesh(body,K),H=mesh(hd,K),a1=mesh(ag,K),a2=mesh(ag,K),hat=NYP.hat();H.position.set(0,1.92,.05);a1.position.set(.44,1.58,.02);a2.position.set(-.44,1.58,.02);a2.scale.x=-1;hat.scale.set(3.1,3.0,3.1);hat.position.set(.0,.42,-.06);hat.rotation.set(-.15,0,-.12);H.add(hat);b.add(H,a1,a2);g.add(b);
  return{g,hw:.95,H:2.7,up(dt,t){const q=Math.max(0,1-t/.9);b.rotation.y=.35*q*Math.sin(t*34);b.rotation.z=.10*q*Math.sin(t*29)+.03*Math.sin(t*4);H.rotation.set(.08*Math.sin(t*5)-.1,0,.1*Math.sin(t*3));const w=t>.7?Math.sin(t*9)*.3:0;a1.rotation.set(-1.9*(1-q)-.3,0,.3+w);a2.rotation.set(-.5,0,-.2);if(q>.05&&RND()<dt*70)puffAt(g.position,1,3.5,1.6)}}}
function snowy(){const g=new THREE.Group(),m=NYP.snowman(1);m.scale.setScalar(1.12);g.add(m);return{g,hw:.65,H:2.1,up(dt,t){m.rotation.y=Math.max(0,1-t/.8)*9;m.rotation.z=.12*Math.sin(t*9)*Math.exp(-t);m.position.y=.10*Math.abs(Math.sin(t*6))*Math.exp(-t*.8)}}}
function krot(){const V=smt('#2b2733',.93,.05,0,(x,y,z,o)=>{const n=1+.22*Math.sin(x*9+y*7)*Math.sin(z*8);o[0]*=n;o[1]*=n;o[2]*=n}),PK=smt('#d88a8f',.6),OR=smt('#e2701a',.35),s=SCULPT.shape();
  s.ell([0,.75,-.1],[1.25,1.75,1.10],V,0).cap([0,1.75,.45],[0,1.62,1.35],.62,.30,V,.25).ell([0,1.70,1.62],[.24,.20,.18],smt('#e0616e',.35),.04).box([0,1.26,1.28],[.16,.13,.05],.03,smt('#efe9d6',.4),.01)
   .ell([0,2.42,-.05],[.80,.62,.86],OR,.02).ring([0,2.22,.0],.92,1.02,.075,OR,.03,[.10,0,0]);
  const g=new THREE.Group(),K=SCULPT.material,b=mesh(SCULPT.mesh(s,[-1.4,-.2,-1.3,1.4,3.15,1.95],.105,{ao:.2,shells:1}),K),h=SCULPT.shape();h.cap([0,0,0],[.15,.05,.55],.30,.26,V,0).ell([.18,.03,.85],[.42,.15,.40],PK,.08);for(let i=-2;i<3;i++)h.cap([.18+i*.17,.02,1.1],[.18+i*.20,-.10,1.42],.075,.035,PK,.03);
  const hg=SCULPT.mesh(h,[-.45,-.35,-.35,.75,.40,1.52],.062,{ao:.08}),p1=mesh(hg,K),p2=mesh(hg,K);p1.position.set(.95,.95,.35);p2.position.set(-.95,.95,.35);p2.scale.x=-1;
  const gl=mesh(glue([...[-1,1].map(x=>[new THREE.TorusGeometry(.20,.035,8,20).translate(x*.25,2.0,1.10),'#15171a']),...[-1,1].map(x=>[new THREE.SphereGeometry(.085,10,8).translate(x*.25,2.0,1.02),'#f3f1e6']),...[-1,1].map(x=>[new THREE.SphereGeometry(.042,8,6).translate(x*.23,2.0,1.10),'#0a0a0c']),[box(.14,.03,.03,0,2.0,1.12),'#15171a'],[cyl(.17,.17,.13,0,2.62,.70,14,Math.PI/2),'#2a2c30']]),std({vertexColors:true,roughness:.4,snow:0})),lp=mesh(cyl(.13,.13,.02,0,2.62,.835,14,Math.PI/2),new THREE.MeshBasicMaterial({color:0xfff0c0}),0);
  b.add(p1,p2,gl,lp);g.add(b);return{g,hw:1.75,H:3.4,up(dt,t){b.rotation.z=.05*Math.sin(t*5);b.rotation.x=.05*Math.sin(t*7);p1.rotation.x=-.5+.5*Math.sin(t*8);p2.rotation.x=-.5+.5*Math.sin(t*8+2.4)}}}

// --- бугры из снега: одна сетка на всех
let mG=null,mM=null;
const moundG=()=>{if(mG)return mG;const g=new THREE.IcosahedronGeometry(1,3),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.98+.18*noise(x*2.3+y,z*2.3+4)+.12*noise(x*5+3,z*5+y*4);p.setXYZ(i,x*k,Math.max(-.25,y*k),z*k)}g.deleteAttribute('uv');g.computeVertexNormals();// у сетки нет общих точек: нормали усредняем сами
  const n=g.attributes.normal,K={},id=i=>(p.getX(i)*50|0)+','+(p.getY(i)*50|0)+','+(p.getZ(i)*50|0);for(let i=0;i<p.count;i++){const v=K[id(i)]=K[id(i)]||new V3();v.x+=n.getX(i);v.y+=n.getY(i);v.z+=n.getZ(i)}for(let i=0;i<p.count;i++){P.copy(K[id(i)]).normalize();n.setXYZ(i,P.x,P.y,P.z)}return mG=g},snowM=()=>{if(mM)return mM;mM=std({color:0xccd4de,roughness:.95,snow:0});mM.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec3 q=vAirP*vec3(5.,6.,5.);float a=sv_(q)+.55*sv_(q*2.7);vec3 d=vec3(sv_(q+vec3(.35,0,0))+.55*sv_((q+vec3(.35,0,0))*2.7),sv_(q+vec3(0,.35,0))+.55*sv_((q+vec3(0,.35,0))*2.7),sv_(q+vec3(0,0,.35))+.55*sv_((q+vec3(0,0,.35))*2.7))-a;normal=normalize(normal-(viewMatrix*vec4(d,0.)).xyz*.75);diffuseColor.rgb*=mix(.80,1.06,smoothstep(-.15,.45,vAirP.y))*(.90+.16*a);}`)};return mM};
const MN=64;let mi=0;
const setM=(i,x,y,z,a,b,c,ry=0,rx=0,rz=0)=>{M.compose(P.set(x,y,z),Q.setFromEuler(E.set(rx,ry,rz,'YXZ')),S.set(a,b,c));mounds.setMatrixAt(i,M);mounds.instanceMatrix.needsUpdate=true};

// --- кто под снегом. s — где примерно, w — разброс вдоль поля
const CAST=[
 {s:371,w:4,mk:snowy,n:'Снеговик',l:['Я тут с ноября. Кто газонокосилку вызывал?','Морковку не отдам','Стучаться надо'],ok:'Снеговик снял ведро',no:'Рассыпался и доволен: наконец-то прилёг'},
 {s:411,w:4,mk:fisher,n:'Рыбак',l:['Тише, клюёт! Лёд, правда, не нашёл','Третий день сижу. Поле, а рыбы нет','Объезжай, у меня поклёвка'],ok:'Рыбак налил вам из термоса',no:'Нырнул в лунку. Там, говорит, теплее'},
 {s:634,w:4,mk:lads,n:'Лыжная секция',l:['Братан, а лыжи не видел?','Сидим ровно, ждём весну','Есть чё? Мазь есть, для лыж'],ok:'Пацаны оценили',no:'Секция залегла в сугроб'},
 {s:453,w:4,mk:zhiga,n:'Сосед под снегом',l:['Я припарковался ещё в октябре!','Не сигналь, я первый начал','Это не сугроб, это личный транспорт'],ok:'Сосед поморгал спасибо',no:'Сосед ушёл на подснежную парковку'},
 {s:670,w:4,mk:bear,n:'Медведь',l:['Уже апрель?!','Кто бибикал? Я по будильнику сплю','Десять минуточек ещё!'],ok:'Медведь помахал и лёг обратно',no:'Нырнул в берлогу и попросил не хлопать'}];
const MOLE={n:'Крот-проходчик',l:['До Владивостока далеко? С апреля копаю','Метро строю. Станция «Поле»','Каску надень, тут стройка'],ok:'Крот выписал пропуск',no:'Крот ушёл на нижний горизонт'};
let act=[];
const y_=(s,u)=>base(s,u);
function puffAt(p,n,v,up,k0=1){const kn=lerp(1,2.2,WX.nt)*k0;for(let i=0;i<n;i++){const a=RND()*6.283,q=.55+RND()*.8,f=(.80+RND()*.2)*kn;if(RND()<.6)emit(p.x+Math.cos(a)*q,p.y+.2+RND()*.9,p.z+Math.sin(a)*q,Math.cos(a)*v*(.4+RND()*.6),up*(.4+RND()),Math.sin(a)*v*(.4+RND()*.6),.80*f,.86*f,.94*f,.55,.35+RND()*.4,1.5+RND()*.6,2.2,.9);else emit(p.x+Math.cos(a)*q,p.y+.3,p.z+Math.sin(a)*q,Math.cos(a)*v,up*(.9+RND()*1.1),Math.sin(a)*v,.8*f,.86*f,.94*f,.95,.05+RND()*.12,1.4,9.8,0)}}
const rumble=k=>{const t=DEMO._.tone;const j=HRUST.J,p=.84+.38*j();t&&t(46*p,34*p*(.9+.2*j()),.40+.34*j(),.22*k*(.7+.4*j()),140+60*j(),'triangle',6+6*j())/* гул под снегом каждый раз чуть другой */},pop=()=>{const t=DEMO._.tone,p=.78+.5*HRUST.J();t&&t(90*p,240*p,.13+.07*HRUST.J(),.16,700,'triangle');sfx('bump',.7)};
const cheer=['Мимо!','Увернулся!','Чисто!','Красиво обошёл!','Как по лыжне!'];

// --- крот: бугор бежит рядом, обгоняет, режет дорогу и вылезает
const mole={on:0,s:0,u:0,t:0,st:0,d:0,H:1.25,bump(z,u){if(this.st>2)return 0;const a=(z-this.s)/2.2,b=(u-this.u)/2.0,q=a*a+b*b;let h=q<1?.55*(1-q)*(1-q):0;return h}};
function stepMole(dt,play){const m=mole,ps=car.pos.z,pu=ps_u(),v=Math.max(7,car.speed);if(!m.on){if(m.done||!play||ps<492||ps>575||act.some(q=>q.st===1||q.st===2&&q.s>ps))return;m.on=1;m.st=0;m.t=0;m.d=0;m.sd=pu>(fieldR(ps)+fieldC(ps)+PHW)/2?-1:1;m.s=ps-13;m.u=pu+m.sd*7;m.v=v+6;m.said=0;rumble(1)}
  if(!m.said&&m.st<2&&m.t>.3)m.said=tell('Под снегом кто-то едет','И обгоняет. Без номеров',2.2);
  m.t+=dt;const R=fieldR(m.s)+3,L=fieldC(m.s)+PHW-2.5;let want=0,uu=m.u;
  if(m.st===0){want=v+clamp((ps+7-m.s)*1.3,-4,9);uu=pu+m.sd*(5.6-1.2*Math.sin(m.t*2.2));if(m.t>2.1&&m.s>ps+3){m.st=1;m.t=0}}
  else if(m.st===1){want=v+clamp((ps+v*1.75-m.s)*1.6,-3,16);uu=pu+m.sd*4.8;if(m.s>ps+v*1.55&&m.t>.5||m.t>1.9){m.st=2;m.t=0;m.to=pu-m.sd*8;m.fu=m.u}}
  else if(m.st===2){want=v*.55;m.u=lerp(m.fu,m.to,sst(0,1.1,m.t));uu=m.u;if(m.t>1.1){m.on=0;m.done=1;const s=ps+Math.max(24,v*2.5);if(s>690)return;arm(5,s,1);return}}
  m.v+=clamp(want-m.v,-26*dt,24*dt);m.s+=m.v*dt;m.u=clamp(m.u+clamp(uu-m.u,-7*dt,7*dt),R,L);
  const wob=.12*Math.sin(m.t*23),x=cx(m.s)+m.u,y=y_(m.s,m.u);setM(6,x,y-.05,m.s,1.75+wob,m.H-wob*.5,2.3,car.yaw+wob);F.ml.off=false;F.ml.x=x;F.ml.y=y+2.6;F.ml.z=m.s;F.ml.i=1.1+.7*Math.sin(m.t*13);
  m.d+=m.v*dt;if(m.d>1.25){m.d=0;const i=8+(mi=(mi+1)%(MN-8)),k=.55+RND()*.25;tr[i]={t:0,x,y:y-.12,z:m.s,k,a:RND()*6};P.set(x,y,m.s);v0.copy(P);puffAt(v0,5,2.6,2.6)}
  if((m.rb=(m.rb||0)-dt)<0){m.rb=.36+.40*HRUST.J();rumble(.38+.26*HRUST.J());if(!calm&&Math.abs(m.s-ps)<16)shake=Math.min(.09,shake+.035)}}
const tr=[];function stepTrail(dt){for(let i=8;i<MN;i++){const q=tr[i];if(!q)continue;q.t+=dt;if(!q.sq&&Math.abs(q.z-car.pos.z)<2.3&&Math.abs(q.x-car.pos.x)<1.7&&car.pos.y-q.y<1.6){q.sq=1;q.k*=.3;q.t=.1;q.f=0;P.set(q.x,q.y,q.z);v0.copy(P);puffAt(v0,7,3,2.4);sfx('bump',.25);if(phys()){SNOW.burst(q.x,q.y+.3,q.z,24,car.speed);SNOW._.pour(q.x,q.z,.10,.5);tr[i]=null;setM(i,0,-99,0,0,0,0);continue}}const k=Math.min(1,q.t*7);if(q.t<.2||!q.f){setM(i,q.x,q.y,q.z,1.15*k,q.k*k,1.25*k,q.a);if(k>=1)q.f=1}if(q.z<car.pos.z-60){tr[i]=null;setM(i,0,-99,0,0,0,0)}}}

// появление: бугор встаёт заранее на пути игрока, дальше человек сам решает, с какой стороны объехать
function arm(i,s,giant=0){const a=act[i],pu=ps_u(),v=Math.max(7,car.speed),T=(s-car.pos.z)/v,l=Math.hypot(car.v.x,car.v.z)||1,vu=(car.v.x-cxd(car.pos.z)*car.v.z)*.8,R=fieldR(s)+a.hw+3.2,L=fieldC(s)+PHW-a.hw-3.2;a.s=s;a.u=clamp(pu+clamp(vu*T,-14,14)+(rnd_(i,3)<.5?-1:1)*(1.3+.9*rnd_(i,4))/* чуть сбоку, иначе его закрывает сама Кочка */,R,Math.max(R,L));a.st=1;a.t=0;a.k=0;a.min=99;a.x=cx(s)+a.u;a.y=y_(s,a.u);rumble(1);if(!giant)sfx('bump',.25)}
// вылез: бугор осыпается вокруг него настоящим рыхлым снегом
const ring=(i,a,k)=>{setM(i,0,-99,0,0,0,0);for(let j=0;j<7;j++){const w=j*.9+i;SNOW._.pour(a.x+Math.cos(w)*(a.hw+.55),a.s+Math.sin(w)*1.15,.10*k*(.7+.6*rnd_(i,20+j)),.55)}};
function stepCast(dt,play){const ps=car.pos.z,pu=ps_u(),v=Math.max(6,car.speed),L=F.ml;let lit=mole.on;
  for(let i=0;i<act.length;i++){const a=act[i];if(a.st===0){if(i<5&&play&&!mole.on&&ps<a.s0+34&&a.s0-ps<Math.max(24,v*2.75)&&Math.max(a.s0,ps+v*2.5)<(i===2?664:706)/* лыжники не успели — уступают медведю */&&!act.some(q=>q.st===1||q.st===2&&q.s>ps))arm(i,Math.max(a.s0,ps+v*2.5));else if(i<5&&ps>a.s0+(mole.on||mole.done?34:0))a.st=5;continue}
    if(a.st===5)continue;a.t+=dt;const d=a.s-ps,eta=d/v,k_=a.big||1;
    if(a.st===1){// бугор дрожит, дышит паром и светится изнутри
      const w=sst(0,.5,a.t),j=.07*Math.sin(a.t*31)+.05*Math.sin(a.t*47);setM(i,a.x+j*.6,a.y-.12,a.s,(1.0+a.hw*.45)*w*(1+j),(.62+.25*sst(.3,1.4,a.t))*w*k_*(1+j*1.6),1.25*w*k_*(1-j),i*1.7);P.set(a.x,a.y,a.s);v0.copy(P);if(RND()<dt*34){const g=lerp(1,2.2,WX.nt),e=.5+RND()*.6;emit(a.x+(RND()-.5)*a.hw,a.y+.5,a.s,(RND()-.5)*.8,3.2+RND()*2.6*k_,(RND()-.5)*.8,.95*g,.60*g,.30*g,.42,.35+e*.4,1.2+RND()*.7,.4,1.1)}if((a.rb=(a.rb||0)-dt)<0){a.rb=.30+.34*HRUST.J();rumble(.42+.42*Math.min(1,a.t/1.5));if(!calm&&d<26)shake=Math.min(.06,shake+.018)}
      L.x=a.x;L.z=a.s;L.y=a.y+2.2;L.i=(.7+.9*sst(0,1.2,a.t))*(Math.sin(a.t*(7+a.t*5))>-.2?1:.35);lit=1;
      if(eta<1.62&&a.t>1.2||d<5){a.st=2;a.t=0;F.seen++;v0.set(a.x,a.y,a.s);puffAt(v0,44,4.6,4.2);pop();if(i===3)sfx('horn',.8);a.g.visible=true;{const l=a.l[(rnd_(i,9)*a.l.length)|0];if(i<5||TEACH.on)tell(a.n,l,1.7);else{say(a.n,l,2.1);ownMsg=2.1}}if(phys())ring(i,a,k_);else setM(i,a.x,a.y-.16,a.s,1.15+a.hw*.55,.34*k_,1.35*k_,i*1.7)}}
    else if(a.st===2||a.st===3){const out=a.st===3;a.k=clamp(a.k+(out?-dt/.20:dt/.26),0,1);const k=a.k,e=out?k*k:1+2.2*Math.pow(k-1,3)+1.2*(k-1)*(k-1);a.g.position.set(a.x,a.y-.05-a.H*(1-e),a.s);const w=Math.atan2(car.pos.x-a.x,ps-a.s);if(!out||k===1)a.g.rotation.y=w;a.up(dt,a.t,a.an);L.x=a.x+(car.pos.x-a.x)*.12;L.z=a.s-2.2;L.y=a.y+3.2;L.i=1.5;if(d>-6)lit=1;
      // касание: в осях машины. Кто сидит, тот успевает нырнуть, машина бьёт только сугроб
      v0.set(a.x,car.pos.y,a.s).sub(car.pos).applyQuaternion(IQ.copy(car.q).conjugate());const sx=Math.abs(v0.x),hi=car.pos.y-a.y>2.1;a.min=Math.min(a.min,d<3&&d>-3?sx:99);
      if(!out&&!hi&&sx<a.hw+.75&&v0.z>-1&&v0.z<2.1+v*.17){a.st=3}
      if(!a.hit&&!a.done&&!hi&&sx<a.hw+.85&&Math.abs(v0.z)<2.3){a.hit=1;a.st=3;F.hits++;burst(1.4);if(phys())SNOW.burst(a.x,a.y+.6,a.s,70,car.speed);v0.set(a.x,a.y,a.s);puffAt(v0,46,5,4.4);const f=.84;car.v.x*=f;car.v.z*=f;car.v.y+=.7;car.w.z+=(RND()-.5)*.5;damage(1.5);sfx('bump',.9);if(!calm)shake=Math.min(.2,shake+.12);if(!phys())setM(i,a.x,a.y-.2,a.s,1.6+a.hw*.5,.2,1.7,i);tell(a.n,a.no,1.9)}
      if(!a.done&&d<-2.2){a.done=1;if(!a.hit&&a.min<a.hw+5.5){F.dodge++;window.NITRO&&NITRO.add&&NITRO.add(.18);window.HRUST?HRUST.ding():sfx('chime',.5);if(!TEACH.on)tell(cheer[(rnd_(i,5)*5)|0],a.ok,1.7)}}
      if(d<-32||out&&k<=0&&d<-4){a.st=5;a.g.visible=false}else if(out&&k<=0)a.g.visible=false}}
  L.off=!lit}

// --- снег: сопротивление, брызги через капот, колея
let bt_=0;function burst(k){if(phys()){if(F.t<bt_&&F.t>bt_-1)return;bt_=F.t+.16;v0.set(0,-.1,1.7).applyQuaternion(car.q).add(car.pos);return SNOW.burst(v0.x,v0.y,v0.z,34*k|0,car.speed)}burstT=Math.max(burstT,.22*k)}
const RN=1300;let ri=0;const rl=[null,null,null,null].map(()=>new V3(0,-999,0));
function rutG(){const X=[[-.36,-.02],[-.22,.05],[-.13,.0],[.13,.0],[.22,.05],[.36,-.02]],p=[],q=[],ix=[];for(const z of[-.5,.5])X.forEach(([x,y])=>{p.push(x,y,z);q.push(x/.72+.5,z+.5)});for(let i=0;i<5;i++)ix.push(i,i+6,i+1,i+1,i+6,i+7);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(q,2));g.setIndex(ix);g.computeVertexNormals();return g}
const rutT=()=>canvasTex(128,256,(g,w,h)=>{let q_=9;const r=()=>(q_=(Math.imul(q_,1664525)+1013904223)>>>0)/4294967296,R=(a,b)=>a+(b-a)*r();g.clearRect(0,0,w,h);g.fillStyle='#aab3bf';g.fillRect(w*.22,0,w*.56,h);// осыпь по краям
  for(let i=0;i<240;i++){const s=r()<.5?-1:1,d=Math.pow(r(),1.7)*w*.25,k=R(150,214)|0;g.fillStyle=`rgb(${k*.93|0},${k*.97|0},${Math.min(255,k*1.06)|0})`;g.beginPath();g.ellipse(w/2+s*(w*.21+d),R(0,h),R(2,9)*(1-d/w*2.2),R(3,12)*(1-d/w*2.2),R(-.6,.6),0,7);g.fill()}
  const k=g.createLinearGradient(w*.30,0,w*.70,0);k.addColorStop(0,'rgba(84,95,112,0)');k.addColorStop(.25,'rgba(84,95,112,.85)');k.addColorStop(.75,'rgba(84,95,112,.85)');k.addColorStop(1,'rgba(84,95,112,0)');g.fillStyle=k;g.fillRect(w*.30,0,w*.40,h);
  for(let y=4;y<h;y+=16)for(const s of[-1,1]){g.fillStyle=`rgba(188,198,212,${R(.25,.6).toFixed(2)})`;g.save();g.translate(w/2+s*w*.075,y+(s>0?8:0));g.rotate(s*.45);g.fillRect(-w*.06,-2.5,w*.12,R(3,6));g.restore()}
  for(let i=0;i<90;i++){g.fillStyle=`rgba(205,214,226,${R(.2,.7).toFixed(2)})`;g.fillRect(R(w*.3,w*.7),R(0,h),R(1,4),R(1,4))}});
function stepSnow(dt){const c=car,s=c.pos.z,u=ps_u(),v=Math.hypot(c.v.x,c.v.z);let on=0;for(const w of c.wheels)if(w.on)on+=.25;const e=deep(s,u)*WX.snow*on;F.soft=e;const sn=phys();
  if(e>.02&&v>.4&&!sn){const E_=fieldE(s,u),/* справа медленнее на несколько секунд, а не на пятнадцать */a=e*sst(0,4.5,v)*(1.3*(1-.15*E_)*(c.low?.55:1)*(c.lock?.7:1)+(.30-.09*E_)*v),k=Math.max(0,1-a*dt/v);c.v.x*=k;c.v.z*=k}
  // встал: через четыре секунды пассажирка толкает, второй раз подряд машина возвращается на накатанное
  again-=dt;if(!dead&&(c.thr>.4||c.rev)&&Math.abs(c.speed)<2&&poleZ(s+14)&&!TEACH.on)slow+=dt;else slow=Math.max(0,slow-dt*3);
  if(slow>4){slow=0;F.helped++;if(again>0){if(!back(1))reset()}else{again=9;const l=Math.hypot(_fw.x,_fw.z)||1;_fw.set(0,0,1).applyQuaternion(c.q);const w=roadYaw(s);c.v.x+=(_fw.x*.5+Math.sin(w)*.5)*6.5;c.v.z+=(_fw.z*.5+Math.cos(w)*.5)*6.5;c.v.y+=1.1;v0.copy(c.pos);puffAt(v0,40,4,3);sfx('jingle',.7);say('Снегурочка толкнула','Сказала, что в метель и не такое толкала',2.2)}}
  // бурун перед капотом: гуще в глубоком и на склоне сугроба
  if(sn)return;
  if(e>.12&&v>4){const l=1/v,h0=base(s,u),x1=c.pos.x+c.v.x*l*2.6,z1=s+c.v.z*l*2.6,g=(base(z1,x1-cx(z1))-h0)/2.6;if(g>.13&&v>7&&e>.3)burst(.8);burstT-=dt;const n=(RND()<dt*(burstT>0?170:34)*e*Math.min(1.5,v/11)?1:0)+(burstT>0?1:0),kn=lerp(1,2.0,WX.nt);
    for(let i=0;i<n;i++){const sd=(RND()-.5)*1.9,b=burstT>0;P.set(sd,-.25+RND()*.35,1.75).applyQuaternion(c.q).add(c.pos);const f=(.78+RND()*.22)*kn,o=sd*2.4;_sd.set(1,0,0).applyQuaternion(c.q);if(RND()<.6)emit(P.x,P.y,P.z,c.v.x*.80+_sd.x*o,(b?2.6:1.1)+RND()*(b?2.6:1.4),c.v.z*.80+_sd.z*o,.80*f,.86*f,.94*f,b?.42:.30,.30+RND()*.35,.95,3.4,b?1.5:1.0);else emit(P.x,P.y,P.z,c.v.x*.9+_sd.x*o*1.3,2+RND()*(b?4:2),c.v.z*.9+_sd.z*o*1.3,.8*f,.86*f,.94*f,.92,.04+RND()*.09,1.1,9.8,0)}}else burstT-=dt;
  if(e>.12&&v>4.5){const n=dt*(burstT>0?130:70)*Math.min(1,e*1.3)*Math.min(1.3,v/12),kn=lerp(1,2.0,WX.nt),k=Math.min(1.25,v/12);_sd.set(1,0,0).applyQuaternion(c.q);for(const d of[-1,1])for(let j=0;j<2;j++)if(RND()<n*.6){P.set(d*(.80+RND()*.15),-.42,1.45-RND()*.5).applyQuaternion(c.q).add(c.pos);const f=(.74+RND()*.24)*kn,o=d*(2.2+RND()*2.4)*k,b=j&&RND()<.55;emit(P.x,P.y,P.z,c.v.x*.58+_sd.x*o,(1.5+RND()*1.9)*k,c.v.z*.58+_sd.z*o,.80*f,.86*f,.94*f,b?.92:.36,b?.04+RND()*.08:.20+RND()*.24,b?1:.85,b?9.8:4.6,b?0:1.5)}}
  // колея
  let ch=0;for(let i=0;i<4;i++){const w=c.wheels[i],l=rl[i];if(i<2&&c.dr<.2&&Math.abs(c.beta||0)<.12)continue;/* задние идут по следу передних */if(!w.on||w.P.x-cx(w.P.z)>-9.5){l.y=-999;continue}if(l.y<-900){l.copy(w.P);continue}const dx=w.P.x-l.x,dz=w.P.z-l.z,d=Math.hypot(dx,dz);if(d<.75)continue;if(d<3){const mx=(w.P.x+l.x)/2,mz=(w.P.z+l.z)/2,ya=base(l.z,l.x-cx(l.z)),yb=base(w.P.z,w.P.x-cx(w.P.z)),k=.45+.75*Math.min(1,deep(mz,mx-cx(mz)));M.compose(P.set(mx+(RND()-.5)*.05,(ya+yb)/2+.02,mz),Q.setFromEuler(E.set(-Math.atan2(yb-ya,d),Math.atan2(dx,dz),0,'YXZ')),S.set(.75+.3*k+(RND()-.5)*.14,k*(.7+RND()*.6),d+.10));ruts.setMatrixAt(ri=(ri+1)%RN,M);ch=1}l.copy(w.P)}
  if(ch)ruts.instanceMatrix.needsUpdate=true}

// --- мягкие борта: вал и сугробы по краям гасят скорость поперёк себя, урона нет
const PTS=[[.72,1.6],[-.72,1.6],[.72,-1.7],[-.72,-1.7]];
function press(px,pz,nx,nz,p,dt){const c=car,vn=(c.v.x+c.w.y*(pz-c.pos.z))*nx+(c.v.z-c.w.y*(px-c.pos.x))*nz;if(vn>0){const n=HITS.length;impulse(px,pz,nx,nz,vn*(1-Math.exp(-dt*(5+13*p))),0,0,'wall');HITS.length=n;if(vn>3){burst(.5);if(RND()<.7){v0.set(px,c.pos.y-.2,pz);puffAt(v0,2,2.5,2.4)}if((F.bt=(F.bt||0)-dt)<0){F.bt=.3;sfx('bump',clamp(vn/16,.15,.6))}}}const q=Math.min(p,1.2)*dt*1.6;c.pos.x-=nx*q;c.pos.z-=nz*q;if(p>1.5){c.pos.x-=nx*(p-1.5)*.5;c.pos.z-=nz*(p-1.5)*.5}}
function walls(dt){const c=car,cs=Math.cos(c.yaw),sn=Math.sin(c.yaw);for(const[x,z]of PTS){const px=c.pos.x+x*cs+z*sn,pz=c.pos.z-x*sn+z*cs,u=px-cx(pz);
    if(pz<343){const d=bermD(pz,u);if(d<1.7&&d>-6)press(px,pz,bq.nx,bq.nz,1.7-d,dt)}
    const lm=pz>629&&pz<651?-17:-14.2;/* там остановка */if(pz>=341&&pz<655&&u>lm&&u<-6)press(px,pz,1,0,u-lm,dt);
    if(pz>270&&pz<708){const r=fieldR(pz)-.2;if(u<r){const g=(fieldR(pz+1)-fieldR(pz-1))/2+cxd(pz),l=Math.hypot(1,g);press(px,pz,-1/l,g/l,Math.min(3,r-u),dt)}}}
  // за вал никого не пускаем: если перелетел, вернём в поле
  if(c.pos.z>262&&c.pos.z<341&&bermD(c.pos.z,ps_u())<-3)back()}

// --- возврат: R в поле ставит на накатанное лицом к выезду
function back(q){if(!F.on||dead||NOTES.on)return false;let s=car.pos.z;const u=ps_u();if(s<(q?A-8:A+6)||s>B-4||s<345&&u>-3&&bermD(s,u)>6)return false;s=clamp(s-3,A+40,B-30);
  const near=a=>a.st>0&&a.st<4&&Math.abs(a.s-s)<9;for(let i=0;i<6&&act.some(near);i++)s=Math.max(A+40,s-6);let uu=fieldC(s)+(s<340?-2.5:0);if(act.some(near))uu-=6;placeCar(s,uu);{const w=roadYaw(s)+Math.atan((fieldC(s+2)-fieldC(s-2))/4);car.q.setFromAxisAngle(v0.set(0,1,0),w)}HELP.fly=0;stuckT=slow=0;camA=null;for(const l of rl)l.y=-999;damage(1,1);say(q?'Дед переставил на накатанное':'Снова в поле','',1.4);return true}
F.back=back;

// --- сборка
function build(scene){sc=scene;G=new THREE.Group();G.visible=false;sc.add(G);
  // вал: лента по земле, от белого верха к серому низу
  {const L=[],W=[-3.0,-2.2,-1.5,-.8,-.25,.3,.9,1.6,2.3,3.0],p=[],q=[],ix=[];for(let i=1;i<BW.length-1;i++){const a=BW[i],b=BW[i+1],n=Math.max(2,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/.8));for(let k=0;k<n;k++)L.push([lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n)])}const n=L.length;
   L.forEach(([s,u],i)=>{const a=L[Math.max(0,i-2)],b=L[Math.min(n-1,i+2)],l=Math.hypot(b[0]-a[0],b[1]-a[1]),ns=-(b[1]-a[1])/l,nu=(b[0]-a[0])/l;for(const w of W){const S_=s+ns*w,U_=u+nu*w,h=bermH(S_,U_),j=noise(S_*1.9,U_*1.9);p.push(cx(S_)+U_,base(S_,U_)+(Math.abs(w)>2.9?-.12:h+.07*j*sst(0,.4,h)),S_);const k=.55+.45*sst(0,.8,h)+.14*noise(S_*1.1,U_*1.1);q.push(.60*k,.655*k,.74*k)}if(i)for(let j=0;j<W.length-1;j++){const o=(i-1)*W.length+j,m=o+W.length;ix.push(o,m,o+1,o+1,m,m+1)}});
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(q,3));g.setIndex(ix);g.computeVertexNormals();berm=mesh(g,std({vertexColors:true,roughness:.95,snow:0,side:THREE.DoubleSide}));berm.frustumCulled=false;G.add(berm)}
  // щиты со стрелками на валу и надпись
  {const t=canvasTex(1024,256,(g,w,h)=>{g.fillStyle='#b3151b';g.fillRect(0,0,w,h);g.fillStyle='#fff6e2';for(let x=20;x<w;x+=128){g.beginPath();g.moveTo(x,34);g.lineTo(x+52,34);g.lineTo(x+104,128);g.lineTo(x+52,222);g.lineTo(x,222);g.lineTo(x+52,128);g.fill()}g.strokeStyle='#fff6e2';g.lineWidth=12;g.strokeRect(6,6,w-12,h-12)}),t2=canvasTex(1024,300,(g,w,h)=>{g.fillStyle='#f4ead6';g.fillRect(0,0,w,h);g.strokeStyle='#b3151b';g.lineWidth=14;g.strokeRect(12,12,w-24,h-24);g.fillStyle='#17130c';g.textAlign='center';g.textBaseline='middle';const T=(q,y,px)=>{g.font=`900 ${px}px "Sofia Sans Extra Condensed","Arial Narrow",Arial,sans-serif`;const k=Math.min(1,(w-80)/g.measureText(q).width);g.save();g.translate(w/2,y);g.scale(k,1);g.fillText(q,0,0);g.restore()};T('ДОРОГА ЗАНЯТА ПРАЗДНИКОМ',100,120);g.fillStyle='#b3151b';T('ПОЛЕ СВОБОДНО С 1861 ГОДА',212,106)});
   const at=(s,u,y,w,h,r)=>{const g=new THREE.PlaneGeometry(w,h).rotateY(Math.PI-r).translate(cx(s)+u,base(s,u)+bermH(s,u)+y,s);return g},legs=[],pl=[[282,4.2,.42],[298,-1.2,.38],[314,-6.7,.36]].map(([s,u,r])=>{const y=1.15;for(const e of[-1.1,1.1])legs.push(cyl(.05,.05,1.9,cx(s)+u+e*Math.cos(r),base(s,u)+bermH(s,u)-.6,s+.06+e*Math.sin(r),6));return at(s,u,y,3.4,.85,-r)});
   const m=q=>std({map:q,emissive:0xffffff,emissiveMap:q,emissiveIntensity:.42,roughness:.6,snow:0,side:THREE.DoubleSide});G.add(mesh(merge(pl),F.arr=m(t)));const s=307,u=1.6;for(const e of[-3.1,3.1])legs.push(cyl(.06,.06,4.1,cx(s)+u+e,base(s,u)-.1,s+.08,6));G.add(mesh(at(s,u,3.05,6.8,2.0,-.10),m(t2)),mesh(merge(legs),std({color:0x5a4630,roughness:.9})))}
  // огни: большая стрелка из лампочек над валом и гирлянды по краям поля
  {const p=[],c=[],h=[],w=[],D=(x,y,z,k,a,b)=>{p.push(x,y,z);c.push(...k);h.push(a,b)},arrow=[];for(let i=0;i<=16;i++)for(const r of[-.5,.5])arrow.push([6.4-i*.70,r]);for(let i=0;i<=6;i++)for(const q of i?[-1,1]:[1])arrow.push([-8.6+i*.62,q*i*.62]);
   for(const[a,b]of arrow){const s=303,u=a*.95-3.2,ss=s-a*.38;D(cx(ss)+u,base(303,0)+8.6+b,ss,[1,.62,.10],-a*.42,3)}for(const[s,u,y]of[[322.5,8.5,4.9],[322.5,1.5,4.9],[336.5,-1,4.9],[336.5,-8,4.9]])D(cx(s)+u,base(s,u)+y,s,[1,.45,.06],u,4);for(const u of[3.2,-9.2]){const ss=303-(u+3.2)/.95*.38;w.push(cx(ss)+u,base(ss,u),ss,cx(ss)+u,base(303,0)+8.1,ss)}
   const PAL=[[1,.10,.04],[1,.62,.14],[.1,.85,.25],[.15,.38,1],[1,.8,.5]];let n=0;for(const side of[1,-1]){let o=null;for(let s=(side>0?348:322);s<(side>0?652:690);s+=6.5){const u=side>0?fieldC(s)+PHW+.35:fieldR(s)-.35;if(side>0&&u>-12.4){o=null;continue}const q=[cx(s)+u,base(s,u)+1.62,s];if(o)for(let k=0;k<6;k++){const t=k/6,x=lerp(o[0],q[0],t),z=lerp(o[2],q[2],t),y=lerp(o[1],q[1],t)-.42*4*t*(1-t);w.push(x,y,z);const t2=(k+1)/6;w.push(lerp(o[0],q[0],t2),lerp(o[1],q[1],t2)-.42*4*t2*(1-t2),lerp(o[2],q[2],t2));D(x,y-.06,z,PAL[n%5],n++*1.05,1)}o=q}}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('c',new THREE.Float32BufferAttribute(c,3));g.setAttribute('ph',new THREE.Float32BufferAttribute(h,2));
   bulbs=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:NY.GU,
    vertexShader:'attribute vec3 c;attribute vec2 ph;uniform float H,uT,fd,nt;varying vec3 q;varying float k;void main(){vec4 v=modelViewMatrix*vec4(position,1.);float ar=step(2.,ph.y),bc=step(3.5,ph.y),d=max(1.,-v.z),s=(mix(.46,1.5,ar)+bc*2.6)*H/d,w=mix(.35+.65*smoothstep(-.3,.5,sin(uT*3.-ph.x)),.45+1.1*smoothstep(.1,.9,sin(uT*6.-ph.x*1.5)),ar);w=mix(w,.12+1.5*smoothstep(.55,.95,sin(uT*5.+ph.x)),bc);k=min(1.,s/3.);k*=k;q=c*w*exp(-length(v.xyz)*fd*mix(.75,.35,ar))*mix(.6,1.2,nt);if(length(v.xyz)>420.)k=0.;gl_Position=projectionMatrix*v;gl_PointSize=k<=0.?0.:clamp(s,mix(3.,4.5+bc*6.,ar),110.);}',
    fragmentShader:'varying vec3 q;varying float k;void main(){float r=length(gl_PointCoord-.5)*2.,o=smoothstep(.27,.17,r),g=exp(-r*r*7.)*(1.-smoothstep(.8,1.,r))*.36;gl_FragColor=vec4((q*(o*2.2+g)+vec3(.4)*o*dot(q,vec3(.3)))*k,o*k*.9);}'}));bulbs.frustumCulled=false;bulbs.renderOrder=4;G.add(bulbs);F.bm=bulbs.material;
   const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(w,3));const ls=new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:0x14110e}));ls.frustumCulled=false;G.add(ls)}
  // свет: стрелка, костёр, лампы над полем и та, что ходит за сюрпризом
  const lamp=(s,u,y,c,i,o={})=>{const l={x:cx(s)+u,y:base(s,u)+y,z:s,c,i,ny:1,off:true,...o};LAMPS.push(l);F.lamps.push(l);return l};F.lamps=[];lamp(297,-3,6.2,[1,.62,.22],2.6);lamp(316,3,5.5,[1,.55,.30],2.2);fire=lamp(313.5,1.3,1.3,[1,.42,.10],2,{fire:1});
  [[346,-42],[392,-44],[436,-40],[482,-45],[528,-44],[572,-47],[616,-42],[662,-33]].forEach(([s,u],i)=>lamp(s,u,6.4,[[1,.60,.30],[.55,.72,1],[1,.42,.30],[.5,1,.7]][i%4],2.3));
  F.ml={x:0,y:0,z:-999,c:[1,.52,.16],i:1,ny:1,off:true};LAMPS.push(F.ml);
  // водители греются у бочки
  {const b=PROPS.barrel();b.position.set(cx(313.5)+1.3,base(313.5,1.3),313.5);G.add(b);const f=mesh(new THREE.CircleGeometry(.27,14).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xff8a2a,toneMapped:false}),0);f.position.copy(b.position);f.position.y+=.9;G.add(f);
   [[0,313.9,-.1,'wave'],[1,312.1,1.2,'stand'],[2,313.2,2.9,'stand']].forEach(([v,s,u,mode],i)=>{const g=MAN_(['dal','bab','ded'][i],()=>SCULPT.man(v));g.position.set(cx(s)+u,base(s,u),s);/* двое лицом друг к другу, третий слушает */{const[q,w]=[[312.1,1.2],[313.9,-.1],[313,.5]][i];g.rotation.y=Math.atan2(cx(q)+w-g.position.x,q-s)}G.add(g);men.push({g,an:{mode,t:i*2,speed:0}})})}
  mounds=new THREE.InstancedMesh(moundG(),snowM(),MN);ruts=new THREE.InstancedMesh(rutG(),std({map:rutT(),alphaTest:.5,roughness:.95,snow:0,side:THREE.DoubleSide}),RN);for(const m of[mounds,ruts]){m.frustumCulled=false;m.receiveShadow=true;m.castShadow=m===mounds;G.add(m)}
  act=[...CAST,{...MOLE,mk:krot,big:1.7}].map(c=>{const o=c.mk();o.g.visible=false;sc.add(o.g);return{...c,...o,st:0,an:{mode:'stand',speed:0,t:0}}});
  hook();wipe()}
// цепляемся к чужим шагам, чтобы не трогать их строки
function hook(){const h0=HELP.add,p0=POLE.step,r0=POLE.reset,w0=POLE.rows,s0=spawnFlow,b0=reset,t0=TEACH.step;
  // «Фура обгоняет фуру» звучит ещё в поле и затирает медведя: придержим до асфальта
  TEACH.step=(dt,p)=>{const m=$('msg'),st=TEACH._.st,a=m.firstChild.textContent,b=m.lastChild.textContent,k=msgT,o=m.classList.contains('on');t0(dt,p);if(F.on&&st===1&&TEACH._.st===2&&car.pos.z<B+16){m.firstChild.textContent=a;m.lastChild.textContent=b;msgT=k;m.classList.toggle('on',o);pend=1}if(pend&&(!F.on||TEACH._.st!==2))pend=0;if(pend&&!TEACH.on&&car.pos.z>=B+16&&msgT<=.3){pend=0;say('Фура обгоняет фуру','Обе едут ровно двадцать пять',2.2)}};
  HELP.add=(x,z)=>h0(x,z)+F.add(x,z);POLE.step=(dt,p)=>{p0(dt,p);step(dt,p)};POLE.reset=s=>{r0(s);start(s)};POLE.rows=()=>[...w0(),...rows()];spawnFlow=(ps,v)=>{if(!F.on||ps>B-65)s0(ps,v)};reset=()=>{if(!back())b0()}}
function wipe(){M.makeScale(0,0,0);for(let i=0;i<MN;i++){mounds.setMatrixAt(i,M);tr[i]=null}for(let i=0;i<RN;i++)ruts.setMatrixAt(i,M);mounds.instanceMatrix.needsUpdate=ruts.instanceMatrix.needsUpdate=true;for(const l of rl)l.y=-999}

// кого переставить: попутчик ждёт за фурами у въезда
const MOVE=[[312,338,-15.6,.4]];
function moved(on){for(const[s0,s,u,ry]of MOVE){const t=DEMO._.T.find(t=>(t.s00||t.s)===s0);if(!t||!t.fk)continue;if(!t.s00){t.s00=t.s;t.h0=t.home;t.u0=t.u;t.h1={p:new V3(cx(s)+u,base(s,u),s),r:t.home.r+ry,s}}t.s=on?s:t.s00;t.u=on?u:t.u0;t.home=on?t.h1:t.h0;const g=t.fk.g,a=chunkAt(g.position.z),b=chunkAt(t.home.s);if(a!==b){const i=(a.props||[]).indexOf(g);if(i>=0)a.props.splice(i,1);b.group.add(g);(b.props=b.props||[]).push(g)}g.position.copy(t.home.p);g.rotation.y=t.home.r;t.fk.s=t.home.s}}
// фуры: две поперёк, две стоят следом. Берём последние из каравана, первые две нужны паре на 820
const PARKED=[[322.5,4.8,-1.82],[336.5,-4.2,-1.20],[362,-1.7,.03],[386,1.5,-.05]];
function start(s){run=NY.run|0;F.on=DEMO.on;F.hits=F.dodge=F.seen=F.helped=F.t=0;told=capt=slow=again=burstT=ownMsg=qs=qe=qw=0;F.soft=0;fresh=1;G.visible=F.on;mole.on=mole.done=mole.st=0;wipe();moved(F.on);tip.length=0;for(const p of POLE.posts){M.makeTranslation(p[2],p[3],p[4]);p[0].setMatrixAt(p[1],M);p[0].instanceMatrix.needsUpdate=true;p.d=0}
  act.forEach((a,i)=>{a.st=0;a.g.visible=false;a.hit=a.done=0;a.k=0;if(a.s!==undefined&&a.s1===undefined)a.s1=a.s;a.s0=i<5?a.s1+(rnd_(i,1)-.5)*2*a.w:1e9});for(const l of F.lamps)l.off=!F.on;F.ml.off=true;lor.length=0;
  if(!F.on)return;const c=FURY.convoys[0];if(c&&c.dir<0&&c.at<500)c.st=2;FURY._.T.slice(2,6).forEach((t,i)=>{const[q,u,w]=PARKED[i];put(t,q,u,1,0);t.park=t.keep=true;t.turn=w;t.hn=1;t.g.userData.blink(2);rail(t,0);show(t,0);lor.push(t)})}
// гараж и меню стоят на том же месте дороги: убираем вал, фуры и свет
function shut(){F.on=false;G.visible=false;for(const a of act){a.st=5;a.g.visible=false}for(const l of F.lamps)l.off=true;F.ml.off=true;mole.on=0;for(const t of lor){t.keep=false;take(t)}lor.length=0;moved(false);car.pos.y=base(car.pos.z,ps_u())+.75;car.v.set(0,0,0)}
let qe=0,qw=0,qon=0,qs=0;/* кнопки раскрыты, пока надпись на экране, и ещё полторы секунды */const qeB=()=>{const v=qe>0&&state==='play'?1:0;if(v!==qon)document.body.classList.toggle('qe',!!(qon=v))};
function step(dt,play){if(qe>0)qe-=dt;if(qw>0){qw-=dt;const m=document.getElementById('msg');if(m.classList.contains('on')&&m.textContent.startsWith('Глубокий снег'))qe=1.5}if(!F.on||state==='menu')qe=qw=0;qeB();if(!F.on){for(const l of F.lamps)l.off=true;return}if(state==='menu'){shut();return}const ps=car.pos.z,u=ps_u();F.t+=dt;ownMsg-=dt;if(fresh){fresh=0;for(const t of traffic.slice())if(!t.keep&&!t.fury)take(t)}
  for(const t of lor)t.kick=0;if(ps>END&&lor.length){for(const t of lor){t.keep=false;take(t)}lor.length=0}
  G.visible=ps>A-260&&ps<B+130;for(const l of F.lamps)l.off=!G.visible;if(!G.visible)return;F.arr.emissiveIntensity=.42+.35*(Math.sin(U.t.value*7)>0?1:0);
  if(ps<420&&ps>150)for(const m of men){m.an.t+=dt;m.g.userData.update(dt,m.an)}
  if(play&&!dead){if(told===0&&window.ZAV&&ZAV.told)told=1;if(told===0&&ps>192&&ps<285&&msgT<=0&&!TEACH.on&&!(window.ZAV&&ZAV.plan)){told=1;say('Фуры встали поперёк','Водители спорят, чей дед старше. Объезд справа, полем',3.2)}if(told===1&&ps>296&&u<-6&&MSG.free)told=2;/* что такое Q и E: один раз за заезд, когда Снегурочка уже села, и пока ни ту ни другую не нажимали. Кнопки сверху на это время раскрываются с названиями */if(told===2&&!qs&&ps>316&&ps<B-90&&u<-6&&!store.qe&&!car.low&&!car.lock&&MSG.free&&!TEACH.on&&!DEMO.now&&!(window.ZAV&&ZAV.hold)&&!document.body.classList.contains('zavm')){qs=1;const m=document.body.classList.contains('touch');say('Глубокий снег',m?'Пониженная: сильнее тянет. Блокировка: гребут все колёса':'Q пониженная: сильнее тянет. E блокировка: гребут все колёса',4.2);qw=9}if(ps>B-14&&told<3&&(msgT<=.3||ps>B+8)){told=3;if(F.seen&&!TEACH.on&&!TEACH.busy)say('Снова асфальт',F.hits?'Поле передало привет и немного снега':'Никого не разбудил. Почти',1.9)}}
  if(!play)return;if(ps>240&&ps<B+12){walls(dt);stepSnow(dt)}stepMole(dt,play);stepTrail(dt);stepCast(dt,play);
  // стойки ворот валятся, а не бьют
  for(const p of POLE.posts){if(p.d>=1)continue;if(p.d){p.d=Math.min(1,p.d+dt*2.6);const e=p.d*p.d*1.42;M.compose(P.set(p[2],p[3]+(1-Math.cos(e))*.2,p[4]),Q.setFromEuler(E.set(e*Math.cos(p.w),0,-e*Math.sin(p.w))),S.set(1,1,1));p[0].setMatrixAt(p[1],M);p[0].instanceMatrix.needsUpdate=true;continue}if(Math.abs(p[4]-ps)>3.5)continue;v0.set(p[2],car.pos.y,p[4]).sub(car.pos).applyQuaternion(IQ.copy(car.q).conjugate());if(Math.abs(v0.x)<.92&&Math.abs(v0.z)<2.05){p.d=.02;p.w=Math.atan2(car.v.x,car.v.z);sfx('clunk',.5);v0.set(p[2],car.pos.y,p[4]);puffAt(v0,10,2.5,2)}}}
F.qeOff=()=>{qw=0;qe=Math.min(qe,.6)};
const rows=()=>F.seen?[['Увернулся в поле',F.dodge+' из '+F.seen]]:[];
F._={get act(){return act},mole,bermD,get lor(){return lor},get men(){return men},get ruts(){return ruts}};
{const b=POLE.build;POLE.build=async scene=>{await b(scene);window.ZAST&&await ZAST.mig();build(scene)}}
return F})();
// нажал Q или E хоть раз: в поле больше не объясняем (act появляется позже этого файла)
{const b=POLE.build;let w=0;POLE.build=async x=>{await b(x);window.ZAST&&await ZAST.mig();if(w++)return;for(const k of['KeyQ','KeyE']){const f=act[k];act[k]=()=>{const a=car.low,b=car.lock;f();if((a!==car.low||b!==car.lock)&&!store.qe){store.qe=1;save();FIELD.qeOff()}}}}}
