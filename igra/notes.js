// Дорожки с нотами: три полосы, ёлочные шары приезжают в такт пьесы из noty.js. Шар это нота мелодии: поймал, звучит, пропустил, дыра.
// Пока играет пьеса, водитель только меняет полосы: одно нажатие, одна полоса. Газ и удержание полосы здесь свои, после конца не остаются.
window.NOTES=(()=>{
const N={on:false,hits:0,all:0,run:0,best:0,glow:0,fov:0,combo:0,tier:0,sup:0,score:0},U=[2.5,0,-2.5],COL=[0xff2410,0x1a62ff,0x08c044],REF=30,CATCH=.16,LATE=.2,MOVE=.23,WIDE=1.4,TH=[7,12,18];// CATCH: за сколько секунд шар уже наш, LATE: опоздал на пятую секунды, ещё поймал. TH: с какого комбо ×2, ×3 и супер-рейв
// REF: с какой скоростью подъезжают шары, м/с
const LEN=98,Q=24,SEG=32,H0=-1.7;let bs=1,M=1,AHEAD=7;// у пьес разный темп: секунд в доле, метров в доле, сколько долей видно впереди
const tune=()=>{bs=NOTY.S;M=REF*bs;AHEAD=LEN/M;if(road){const u=road.material.uniforms;u.M.value=M;u.N.value=NOTY.N}};
// пьеса: первой ёлочка, дальше по кругу; ?notes=имя ставит свою для проверки
const ASK=new URLSearchParams(location.search).get('notes');N.pick=()=>{NOTY.pick(ASK||(store.nt|0)%CNT());tune()};const played=()=>{if(nb>NOTY.END*.5&&!ASK){store.nt=((store.nt|0)+1)%CNT();save()}};
// секретная пьеса стоит в списке последней и в круг входит, только когда её открыли тремя гудками
const CNT=()=>NOTY.list.filter(p=>!p.secret||store.av).length;
let sc,road,disc,ball,cap,q=[],nb=0,gi=0,R=null,deck=null,lt=0,aA=0,aD=0,loose=0,goal=0,pk=0,sag=-9,mash=0,lat=0;
const fl=[0,0,0],ra=[9,9,9],m4=new THREE.Matrix4(),q4=new THREE.Quaternion(),p4=new V3(),s4=new V3(),y4=new V3(0,1,0),CC=COL.map(c=>new THREE.Color(c)),CB=[[1,.04,.01],[.03,.2,1],[.01,.62,.05]].map(c=>new THREE.Color(...c)),ax=new V3();
N.build=scene=>{sc=scene;const cv=document.createElement('canvas');cv.width=cv.height=128;const g=cv.getContext('2d');g.translate(64,64);g.fillStyle='rgba(6,8,14,.78)';g.beginPath();g.arc(0,0,58,0,7);g.fill();g.strokeStyle=g.fillStyle='#fff';g.lineWidth=11;g.beginPath();g.arc(0,0,51,0,7);g.stroke();
  const tex=new THREE.CanvasTexture(cv);tex.anisotropy=8;const pl=new THREE.PlaneGeometry(2.1,2.9).rotateX(-Math.PI/2).rotateY(Math.PI),inst=(g,m,o)=>{const e=new THREE.InstancedMesh(g,m,Q);for(let i=0;i<Q;i++)e.setColorAt(i,CC[0]);e.count=0;e.visible=false;e.frustumCulled=false;e.renderOrder=o;sc.add(e);return e};
  disc=inst(pl,new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,fog:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-7,polygonOffsetUnits:-7}),3);
  const mb=new THREE.MeshStandardMaterial({color:0x2a2a2a,emissive:0xffffff,emissiveIntensity:.55,roughness:.32,metalness:0,fog:false});mb.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=vColor;')};ball=inst(new THREE.SphereGeometry(.74,20,14),mb,0);
  cap=inst(new THREE.CylinderGeometry(.12,.12,.16,8).translate(0,.80,0),new THREE.MeshStandardMaterial({color:0xd9b25a,roughness:.3,metalness:.8}),0);
  // полотно: тёмный лёд, светящиеся кромки, поперечины в такт, кольца у бампера
  const G=new THREE.PlaneGeometry(1,1,2,SEG).rotateX(-Math.PI/2),a=new Float32Array((SEG+1)*6),L=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5,
    uniforms:{nb:{value:0},M:{value:14},N:{value:4},pu:{value:0},pulse:{value:0},en:{value:0},k:{value:0},su:{value:0},sad:{value:0},fl:{value:new V3()},ra:{value:new V3(9,9,9)},c0:{value:CC[0]},c1:{value:CC[1]},c2:{value:CC[2]}},
    vertexShader:'attribute vec2 w;varying vec2 q;void main(){q=w;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float nb,M,N,pu,pulse,en,k,su,sad;uniform vec3 fl,ra,c0,c1,c2;varying vec2 q;
    float ln(float d,float w){float a=fwidth(d);return 1.-smoothstep(w,w+a*1.4+.015,abs(d));}
    void main(){float u=q.x,d=q.y,l=clamp(floor((3.75-u)/2.5),0.,2.),x=u-(2.5-2.5*l),far=1.-smoothstep(${(LEN*.62).toFixed(1)},${LEN.toFixed(1)},d),near=smoothstep(${H0.toFixed(1)},-.4,d);
    vec3 c=l<.5?c0:l<1.5?c1:c2;c=mix(c,vec3(.25,.27,.3),sad*.8);float F=l<.5?fl.x:l<1.5?fl.y:fl.z,A=l<.5?ra.x:l<1.5?ra.y:ra.z,me=1.-smoothstep(1.,1.6,abs(pu-(2.5-2.5*l)));
    vec3 o=c*(.016+.012*en+.045*me+.04*pulse*(.4+en*.5));o+=c*F*(.55*exp(-abs(d-A*46.)*.16)+.25*exp(-d*.05));
    float rail=min(abs(abs(u)-1.25),abs(abs(u)-3.7)),rl=ln(rail,.05);o+=mix(vec3(.55,.66,.85),vec3(1.,.72,.3),step(2.5,abs(u))*.8)*rl*(.55+.6*pulse+.25*en);if(su>.01){float w=fract(d/9.-nb*.5);vec3 h=.55+.45*cos(6.283*(d/36.-nb*.125+vec3(0.,.33,.67)));o+=h*su*(ln(abs(abs(u)-3.7),.09)*1.6+smoothstep(2.9,3.7,abs(u))*.30*smoothstep(.0,.9,w)*(1.-smoothstep(.9,1.,w))+rl*.35);}
    float b=nb+d/M,r=floor(b+.5),e=(b-r)*M,bar=step(mod(r+.5,N),1.);o+=vec3(.6,.72,1.)*ln(e,mix(.035,.09,bar))*mix(.20,.60,bar);
    float t=length(vec2(x,d));o+=mix(c,vec3(1.),.25+.4*me)*ln(t-1.02-.07*pulse,.05+.05*me)*(.6+.7*me+.5*pulse);if(A<1.)o+=mix(c,vec3(1.),.35)*ln(t-1.-A*3.4,.10)*(1.-A)*(1.-A)*2.2;
    float al=.95*k*far*near;gl_FragColor=vec4(o*k*far*near*1.15,al);}`});
  L.extensions={derivatives:true};for(let i=0;i<=SEG;i++)for(let j=0;j<3;j++){const n=i*3+j,t=i/SEG;a[n*2]=[3.8,0,-3.8][j];a[n*2+1]=H0+(LEN-H0)*Math.pow(t,1.35)}G.setAttribute('w',new THREE.BufferAttribute(a,2));L.side=THREE.DoubleSide;road=new THREE.Mesh(G,L);road.visible=false;road.frustumCulled=false;road.renderOrder=2;sc.add(road);SUPER.build(sc);SUPER.avBuild();bord()};
const show=v=>{road.visible=v;for(const m of[disc,ball,cap]){m.visible=v;if(!v)m.count=0}};
// первый кадр заезда: шейдеры собираются на пылинке у бампера
N.prime=v=>{show(v);SUPER.prime(v);if(bd){bd.visible=!!v;bd.frustumCulled=!v}if(!v)return;lay();m4.makeScale(.01,.01,.01).setPosition(car.pos);for(const m of[disc,ball,cap]){m.count=1;m.setMatrixAt(0,m4);m.instanceMatrix.needsUpdate=true}};
function lay(){const p=road.geometry.attributes.position.array,w=road.geometry.attributes.w.array,ps=car.pos.z+2;for(let i=0;i<=SEG;i++){const s=ps+w[i*6+1];for(let j=0;j<3;j++){const n=i*3+j,u=w[n*2];p[n*3]=cx(s)+u;p[n*3+1]=base(s,u)+.06;p[n*3+2]=s}}road.geometry.attributes.position.needsUpdate=true}

// --- начало и конец
N.reset=()=>{hk=hw=0;sek_();if(N.on){played();RADIO.unstage()}N.on=false;N.glow=N.fov=0;deck=null;document.body.classList.remove('notes');clear();q.length=0;show(false);COMBO.show(false);SUPER.reset();if(!warmed){warmed=1;NOTY.pick('avariyka')}/* секретную разбираем заранее: откроют её на ходу */N.pick()/* разобрать пьесу заранее, а не посреди погони */};
const clear=()=>{N.hits=N.all=N.run=N.best=N.combo=N.tier=N.sup=N.score=0;sag=-9;mash=0};
// end: где должна кончиться пьеса. Опоздал к началу, вступаем с того раздела, который ещё помещается
N.start=(cb,end)=>{N.pick();if(!NOTY.rec&&window.ZAPIS&&!own())ZAPIS.free();R=cb;goal=end;N.on=true;document.body.classList.add('notes');clear();q.length=0;SUPER.reset();COMBO.show(true);COMBO.set(0,0,0);let b=0;for(const s of NOTY.sec)if((end-car.pos.z)/((NOTY.END-b)*bs)<11.5)b=s.b;
  nb=b-(b?2:1);gi=NOTY.chart.findIndex(n=>n.t>=b);deck=null;loose=0;aA=aD=.016;lt=RADIO._.ctx?RADIO._.ctx.currentTime:0;clock(0);D0.on=0;tapL=tapR=0;pl=pr=1;fl.fill(0);ra.fill(9);road.material.uniforms.sad.value=0;show(true)};
N.end=()=>{gi=NOTY.chart.length;for(let i=q.length-1;i>=0;i--)if(q[i].t>nb+1)q.splice(i,1);nb=Math.max(nb,NOTY.END-2)};
const over=()=>{played();N.on=false;window.ZAPIS&&ZAPIS.free();N.glow=0;document.body.classList.remove('notes');show(false);COMBO.show(false);SUPER.reset();sek_();car.steer=0;car.inp=0;R&&R.done()};

// --- часы: пока звуковая карта идёт вровень с игрой, ведёт она; отстала или молчит, считаем сами. Пьеса сбилась (пауза, звонок) — ставим её заново с нужной доли
// запись вместо собранной программой пьесы (avar_zap.js). Ещё раскрывается: отсчёт идёт, песня войдёт сама; не раскрылась: начинаем прежнюю. После паузы подхватываем ту же песню с того же места, а не заводим вторую. Где сейчас песня, решает только миг её начала
function zap_(t){const c=RADIO._.cur;if(!deck&&c&&c.kind==='stage'&&c.c===NOTY.tune&&c.K.T0!==undefined&&!c.dead&&Math.abs((t-lat-c.t0)/bs-nb)<1.5)deck=c;if(deck&&deck.K.T0!==undefined){deck.t0=deck.K.T0;return true}if(ZAPIS.ready())return true;if(!ZAPIS.can())N.start(R,goal);return false}
function clock(dt){nb+=dt/bs;const x=RADIO._.ctx;if(!x||x.state!=='running'||!RADIO.on){deck=null;return}const t=x.currentTime,adv=t-lt;lt=t;if(NOTY.rec&&!zap_(t))return;if(dt>0){const g=Math.min(1,dt*4);aA+=(Math.min(adv,.2)-aA)*g;aD+=(dt-aD)*g;if(aA<aD*(loose?.85:.65))loose=1;else if(loose)loose=2}if(loose===1)return;
  lat=clamp(x.outputLatency||x.baseLatency||0,0,.3);/* беспроводные наушники отстают на пятую секунды: шары ждут звук */const at=()=>(t-lat-deck.t0)/bs;
  if(!deck||RADIO._.cur!==deck||loose===2&&Math.abs(at()-nb)>.5){if(nb>NOTY.END-1)return;const b=Math.max(0,Math.ceil(nb-.2));const o=NOTY.rec&&RADIO._.cur;deck=RADIO.stage(NOTY.tune,NOTY.kit,b*bs);if(!deck)return;if(NOTY.rec){o&&o!==deck&&o.K.cut&&o.K.cut(deck.t0+b*bs);deck.K.go(deck.t0,b);deck.ci=0/* подпись трека и при входе с середины */}deck.K.energy(lvl());deck.K.arm=N.tier>1;if(SUPER.st===1||SUPER.st===2)deck.K.rave(1,Math.max(t+.05,deck.t0+SUPER.b*bs),SUPER.b,true);nb=at()}else if(loose===2){const w=SUPER.st===1||SUPER.st===2;if(w!==deck.K.sup)deck.K.rave(w,Math.max(t+.05,deck.t0+SUPER.b*bs),SUPER.b,true)}/* звук запинался: просьбу о слое могли пропустить */loose=0;const e=at()-nb;nb+=Math.abs(e)*bs>.06?e:e*Math.min(1,dt*8)/* кадр запнулся: шары сразу там, где звук, а не догоняют его полсекунды */}
const lvl=()=>N.tier>1?2:N.combo>=4?1:0;
// ступени: полтакта на вход и на выход, чтобы музыка и свет менялись вместе и в долю
const frac=()=>N.tier>2?1:(N.combo-(N.tier?TH[N.tier-1]:0))/(TH[N.tier]-(N.tier?TH[N.tier-1]:0)),half=()=>{const h=NOTY.N===3?3:2;return Math.ceil((nb+.6)/h)*h},rave=(on,b)=>{if(deck&&!loose)deck.K.rave(on,deck.t0+b*bs,b)};
const TIER=[['Комбо ×2','Дед Мороз притопнул'],['Комбо ×3','Гирлянды просят не останавливаться']];
function level(){const t=N.combo>=TH[2]?3:N.combo>=TH[1]?2:N.combo>=TH[0]?1:0,o=N.tier;if(t===o)return;N.tier=t;if(deck){deck.K.energy(lvl());if(t>1)deck.K.arm=true}
  if(t>o){COMBO.up();window.NITRO&&NITRO.add&&NITRO.add(t>2?.25:.1);if(t<3){say(TIER[t-1][0],TIER[t-1][1],1.5);NY.cheer(2.6);NY.fire(t*2)}else if(nb<NOTY.LAST-3){const b=half();COMBO.title();SUPER.ask(b);rave(1,b)}}
  else{COMBO.down();if(o>2&&SUPER.st){const b=half();SUPER.off(b);rave(0,b)}}}

// --- руль: одно нажатие, одна полоса
const D0={on:0,l:1,u0:0,v0:0,t:0,T:1,u:0,z:0,nose:0,roll:0,vt:14};let pl=0,pr=0,tapL=0,tapR=0;
// нажатия короче кадра ловим событиями, удержание не считается
addEventListener('keydown',e=>{if(!N.on||e.repeat||state!=='play')return;if(e.code==='KeyA'||e.code==='ArrowLeft')tapL++;else if(e.code==='KeyD'||e.code==='ArrowRight')tapR++});
for(const[id,s]of[['tl',1],['tr',-1]])document.getElementById(id).addEventListener('pointerdown',()=>{if(N.on&&state==='play')s>0?tapL++:tapR++});
const plan=(u,v,l,T)=>{D0.l=l;D0.u0=u;D0.v0=v;D0.t=0;D0.T=T},pos=()=>{const T=D0.T,x=Math.min(1,D0.t/T),a=D0.u0,b=U[D0.l],v=D0.v0*T,x2=x*x,x3=x2*x;return[a*(2*x3-3*x2+1)+v*(x3-2*x2+x)+b*(3*x2-2*x3),x>=1?0:(a*(6*x2-6*x)+v*(3*x2-4*x+1)+b*(6*x-6*x2))/T]};
const nearest=u=>u>1.25?0:u<-1.25?2:1;
// «левый, правый»: шар стоит через полосу, одно нажатие в его сторону везёт сразу к нему
const far_=n=>{const o=!!NOTY.rec&&q.find(o=>!o.c&&o.l!==D0.l&&o.t-nb>-.45);/* смотрим на ближайший шар не на своей полосе: стоит он посередине, значит, и едем на середину */return !!o&&!!o.n.j&&(D0.l-o.l)*n===2&&o.t-nb<1.7};
N.drive=(dt,l,r)=>{const c=car,ps=c.pos.z,u=ps_u(),yr=roadYaw(ps),sl=cxd(ps);
  // первый кадр, возврат на дорогу, удар: собираемся заново оттуда, где стоим
  if(!D0.on||Math.abs(ps-D0.z)>4||Math.abs(u-D0.u)>1.6){const k=nearest(u);D0.on=1;plan(u,clamp(c.v.x-sl*c.v.z,-9,9),k,clamp(Math.abs(u-U[k])/7,.45,2));D0.nose=Math.atan2(Math.sin(c.yaw-yr),Math.cos(c.yaw-yr))}
  let n=Math.max(l&&!pl?1:0,tapL)-Math.max(r&&!pr?1:0,tapR);pl=l;pr=r;mash=Math.max(0,mash-dt*4.6)+tapL+tapR;tapL=tapR=0;/* болтанка по полосам наугад: чаще пяти нажатий в секунду подряд, окно узкое */
  if(n){const[a,b]=pos(),k=clamp(D0.l-(far_(Math.sign(n))?2:1)*n,0,2);if(k!==D0.l)plan(a,b,k,MOVE*(Math.abs(a-U[k])>2.6?1.35:1));else D0.roll+=n*.03}
  D0.t+=dt;const[w,wv]=pos(),left=Math.max(.6,(NOTY.END-nb)*bs),vt=left>1.5?D0.vt=clamp((goal-ps)/left,9,19):D0.vt,vz=c.v.z+clamp(vt-c.v.z,-dt*11,dt*9);
  const uv=wv+clamp((w-u)*9,-4,4);c.v.z=vz;c.v.x=sl*vz+uv;if(c.v.y>2)c.v.y=2;D0.u=u+uv*dt;D0.z=ps+vz*dt;
  // нос чуть доворачивает, корпус кренится наружу; скорость при этом честная, физике остаётся подвеска
  const nt=clamp(wv*.0135,-.19,.19);D0.nose+=(nt-D0.nose)*(1-Math.exp(-dt*(Math.abs(D0.nose)>.3?6:20)));const e=yr+D0.nose-Math.atan2(2*(c.q.w*c.q.y+c.q.x*c.q.z),1-2*(c.q.x*c.q.x+c.q.y*c.q.y));c.q.premultiply(q4.setFromAxisAngle(y4,Math.atan2(Math.sin(e),Math.cos(e)))).normalize();c.w.y=0;c.w.x*=Math.exp(-dt*2);c.w.z*=Math.exp(-dt*2);
  D0.roll+=(clamp(wv*.0075,-.10,.10)-D0.roll)*(1-Math.exp(-dt*16));c.steer=clamp(D0.nose*1.6,-.35,.35);c.inp=0;c.rev=false;c.brk=0;c.hand=0;c.thr+=(clamp(.42+(vt-vz)*.25,.1,1)-c.thr)*Math.min(1,dt*6)};
// крен только для глаз: кузов наклоняем, колёса оставляем на земле
N.pose=()=>{const a=D0.roll;if(Math.abs(a)<.002)return;ax.set(0,0,1).applyQuaternion(car.g.quaternion);car.g.quaternion.premultiply(q4.setFromAxisAngle(ax,a));for(const h of car.vis)h.position.y-=h.position.x*a};

// --- секрет: три гудка подряд на подъезде к нотам. Пока гудки считаются, помощь Деда ждёт полсекунды: один гудок её вызовет, как всегда, три откроют дискотеку и чуда не потратят
let hk=0,hw=0,hs=0,hb=0,hn=0,hm=0,pass=false,warmed=0,bd=null;const BS=3038,ZN=[2800,3150],own=()=>NOTY.id==='avariyka',six=[];
N.zone=()=>DEMO.on&&DEMO.st===2&&(!EPIC.on||EPIC.st===7/* погоня уже кончилась, едем по огонькам к щиту */)&&!N.on&&state==='play'&&!dead&&!TEACH.on&&!ASK&&car.pos.z>ZN[0]&&car.pos.z<ZN[1]&&DEMO.k>=1;
N.gudit=()=>hk>0;/* техосмотр посреди трёх гудков не начинаем */
const honk=()=>{if(pass||hs||!N.zone())return false;hk++;hb=.28;hw=HELP.n?.55:1;if(hk>=3){hk=hw=0;open_()}return true};
function open_(){const nov=!store.av;store.av=1;store.nt=NOTY.list.length-1;save();N.pick();hs=1;hb=0;sfx('chimes',.6);NY.cheer(3);NY.fire(3);hm=nov?1:2}
// всё, что моргало, гаснет
function sek_(){hs=hm=hb=0;SUPER.av(0);for(const t of six)t.g.userData.blink&&t.g.userData.blink(0);six.length=0;if(hn){hn=0;hornT=0}}
function sek(dt,ok){if(window.ZAPIS&&!N.on)ZAPIS.step(hk>0||hs>0);if(bd)bd.visible=Math.abs(car.pos.z-BS)<330;
  if(hw>0&&(hw-=dt)<=0){hk=0;/* не три: гудок обычный, отдаём его Деду */if(!N.on&&ok){pass=N.echo=true;try{NY.honk()}finally{pass=N.echo=false}}}
  if(N.on&&own()){/* тик на долю, так между долями: лампа горит, пока слышно «тик» */const f=((nb%1)+1)%1;SUPER.av(nb<NOTY.END-1&&f<.5&&(!calm||(Math.floor(nb)&1)===0));if(!six.length||RND()<dt*2)for(const t of traffic)if(t.on&&!t.free&&t.g.userData.blink&&Math.abs(t.z-car.pos.z)<150&&!six.includes(t)){six.push(t);t.g.userData.blink(2)}return}
  if(hm&&!N.on&&!MSG.any()&&msgT<=0){/* строка ждёт, пока другие надписи договорят */say(hm<2?'Секретная дискотека':'Заказ принят','«Аварийка» уже мигает, сейчас будут ноты',2.8);hm=0}if(hs){hs+=dt;SUPER.av(hs*1.12%1<.5)}else if(hb>0){hb-=dt;SUPER.av(hb>0)}
  // телефон: кнопка гудка на подъезде видна, даже если чудес у Деда не осталось
  const z=N.zone();if(z&&!hn&&document.body.classList.contains('touch')&&!(hornT>0)){hn=1;hornT=.5}else if(!z&&hn){hn=0;hornT=0}}
{const h=HELP.honk;HELP.honk=()=>honk()||h()}
// щит у дороги: намёк, а не инструкция. Лампочки нарисованы, света не добавляет
function bord(){const W=1024,H=512,P=lit=>(c,w,h)=>{const F=(s,y,z,k,m)=>{c.font=z+'px "Druk Wide Cyr","Arial Black",Impact,sans-serif';c.fillStyle=k;c.fillText(s,W/2,y,m)};c.fillStyle=lit?'#0b0402':'#3a140c';c.fillRect(0,0,W,H);c.textAlign='center';c.textBaseline='middle';
    F('ДИСКОТЕКА',118,96,lit?'#d9d2c4':'#f4ead6',820);F('«АВАРИЙКА»',240,112,lit?'#ff9d1c':'#ffae2e',880);c.font='bold 58px Arial,sans-serif';c.fillStyle=lit?'#c9bfae':'#f4ead6';c.fillText('стучать бесполезно',W/2,350,800);c.fillStyle=lit?'#ff8a10':'#ffae2e';c.fillText('би-би-би',W/2,424,500);
    for(const x of[92,W-92]){c.lineWidth=13;c.lineJoin='round';c.strokeStyle=lit?'#ff3a14':'#ff4a22';for(const r of[62,30]){c.beginPath();for(let i=0;i<3;i++){const a=-Math.PI/2+i*2.0944;c[i?'lineTo':'moveTo'](x+Math.cos(a)*r,396+Math.sin(a)*r)}c.closePath();c.stroke()}}
    for(let i=0;i<34;i++){const t=i/34*2*(W+H-56),a=W-28,b=H-28;let x=14,y=14;if(t<a)x+=t;else if(t<a+b){x+=a;y+=t-a}else if(t<2*a+b){x+=2*a+b-t;y+=b}else y+=2*(a+b)-t;c.fillStyle=i&1?'#ff9a26':'#ffe6b4';c.beginPath();c.arc(x,y,9,0,7);c.fill()}};
  const m=std({map:canvasTex(W,H,P(0)),emissiveMap:canvasTex(W/2,H/2,(c,w,h)=>{c.scale(.5,.5);P(1)(c,W,H)}),emissive:0xffffff,emissiveIntensity:1,roughness:.86});m.map.anisotropy=8;
  const L=[],q=(g,u)=>{const a=g.attributes.uv;for(let i=0;i<a.count;i++)if(u)a.setXY(i,.5,.97);L.push(g)};const f=new THREE.PlaneGeometry(4.6,2.3);f.translate(0,2.75,.07);q(f.toNonIndexed());for(const g of[new THREE.BoxGeometry(4.7,2.4,.1).translate(0,2.75,0),new THREE.BoxGeometry(.13,1.9,.13).translate(-1.6,.75,0),new THREE.BoxGeometry(.13,1.9,.13).translate(1.6,.75,0)])q(g.toNonIndexed(),1);
  bd=new THREE.Mesh(merge(L),m);const u=-9.6;bd.position.set(cx(BS)+u,base(BS,u)-.12,BS);bd.rotation.y=Math.PI+roadYaw(BS)-.28;bd.castShadow=false;bd.receiveShadow=false;bd.visible=false;sc.add(bd)}

// --- ход: очередь шаров, попадания, свет
N.step=(dt,ok)=>{if(N.on)clock(dt);sek(dt,ok);if(!N.on)return;const ps=car.pos.z,pu=ps_u(),C=NOTY.chart,now=deck?RADIO._.ctx.currentTime:0;while(gi<C.length&&C[gi].t<nb+AHEAD+1){const n=C[gi++];q.push({t:n.t,l:n.l,n,c:0,s:0})}
  const f=Math.max(0,1-((nb%1+1)%1)*2.6),pulse=(calm?.25:1)*f*f,E=lvl(),W=road.material.uniforms,X=SUPER.k;N.glow=pulse*(.35+.45*E+.8*X);N.fov+=((calm?3:8)+3*E+(calm?0:pulse*(E*.8+13*X))-N.fov)*Math.min(1,dt*(6+6*X));if(SUPER.st===2){N.sup+=dt;if(nb>NOTY.LAST+.4){SUPER.off(nb);if(deck)deck.K.rave(0,deck.t0+(NOTY.LAST+2)*bs,NOTY.LAST+2,true)}}SUPER.step(dt,nb,pulse,ps);COMBO.step(dt,X,pulse);
  lay();W.nb.value=nb;W.pu.value=pu;W.pulse.value=pulse;W.su.value=X;W.en.value+=(E-W.en.value)*Math.min(1,dt*4);W.k.value=Math.min(1,(nb<NOTY.LAST+.6?W.k.value+dt*1.6:Math.max(0,W.k.value-dt*2.2)));W.sad.value*=Math.exp(-dt*3.2);for(let i=0;i<3;i++){fl[i]*=Math.exp(-dt*5);ra[i]+=dt*2.2}W.fl.value.fromArray(fl);W.ra.value.fromArray(ra);
  let k=0;for(let i=q.length-1;i>=0;i--){const n=q[i],d=n.t-nb;if(ok&&!n.c&&(mash>3?Math.abs(d*bs-lat*.5)<.033+lat*.5:d*bs<Math.max(CATCH,lat+.12))&&(Math.abs(pu-U[n.l])<WIDE||d>0&&mash<=3&&D0.on&&D0.l===n.l))n.c=1;/* нажал до доли, но машина ещё едет между полосами: нота уже наша и звучит в долю, а не на восьмую позже */
    // ноту ставим в звуковую очередь, как только шар наш: она звучит ровно в долю, даже если следующий кадр опоздал. Поймал поздно, разберётся hit
    if(n.c&&!n.s){n.s=1;if(deck&&!loose)deck.K.hit(deck.t0+n.t*bs,n.n,n.t%NOTY.N?1:1.1,now+.004)}
    if(n.c&&d<=.02||d*bs<-LATE){N.all++;q.splice(i,1);if(n.c)hit(n);else{N.run=0;W.sad.value=1;/* промах снимает одну ступень, а не всё; второй подряд уже не бьёт */if(N.tier>2&&nb<SUPER.b+8)COMBO.down();/* первые два такта супер-рейва промах прощается */else if(nb-sag>1.6){sag=nb;N.combo=N.tier>1?TH[N.tier-2]:0;level();COMBO.set(N.combo,N.tier,frac())}if(deck){deck.K.sag();deck.K.energy(lvl())}R&&R.miss()}continue}
    if(d>AHEAD||k>=Q)continue;const s=ps+2+d*M,u=U[n.l],y=base(s,u),z=Math.min(1,(AHEAD-d)*1.6)*(n.n.nt.length>1?1.12:1),hop=calm?.1:Math.abs(Math.sin(nb*Math.PI))*.34;
    m4.compose(p4.set(cx(s)+u,y+.10,s),q4.setFromAxisAngle(y4,roadYaw(s)),s4.setScalar(z));disc.setMatrixAt(k,m4);disc.setColorAt(k,CC[n.l]);m4.compose(p4.set(cx(s)+u,y+.86+hop,s),q4,s4);ball.setMatrixAt(k,m4);ball.setColorAt(k,CB[n.l]);cap.setMatrixAt(k++,m4)}
  for(const m of[disc,ball,cap]){m.count=k;m.instanceMatrix.needsUpdate=true}disc.instanceColor.needsUpdate=ball.instanceColor.needsUpdate=true;
  // полосы свободны: попутных отпускаем вперёд, разбитых сдвигаем в снег
  for(const t of traffic.slice()){if(t.park||t.keep)continue;const g=t.z-ps,w=t.x-cx(t.z);if(g<-30||g>150){if(Math.abs(w)<6)take(t)}else if(Math.abs(w)<5.6){if(t.free)t.x+=(w<0?-1:1)*dt*9;else if(g>0)t.v=Math.max(t.v,27)}}
  if(!calm&&RND()<dt*70)emit(car.pos.x+(RND()-.5)*22,car.pos.y+.6+RND()*5,ps+34+RND()*20,0,-.3,-16,.62,.72,.9,.42,.05+RND()*.05,1.6,0,.02);
  const sB=NOTY.sec.find(s=>s.k==='D').b;if(pk<sB&&nb>=sB){NY.cheer(3);NY.fire(E?4:2);if(!calm)shake=Math.min(.12,shake+.1)}pk=nb;if(nb>=NOTY.END)over()};
function hit(n){N.hits++;N.run++;N.combo++;N.best=Math.max(N.best,N.combo);level();N.score+=10*(N.tier+1);COMBO.set(N.combo,N.tier,frac());window.NITRO&&NITRO.add&&NITRO.add(.005*(N.tier+1));if(deck)deck.K.energy(lvl());fl[n.l]=1;ra[n.l]=0;const ps=car.pos.z,x=cx(ps+2)+U[n.l],y=base(ps+2,U[n.l])+.9,c=CC[n.l],e=lvl(),big=n.n.nt.length>1||n.t%NOTY.N===0;
  for(let k=0;k<(big?20:13)+e*3;k++)emit(x,y,ps+2,(RND()-.5)*8,1.8+RND()*4.6,car.v.z*.85+(RND()-.5)*7,c.r*1.7+.1,c.g*1.7+.1,c.b*1.7+.1,.9,.05+RND()*.08,.8,7,.05);
  if(!calm&&SUPER.k<.3)NY.pop(c.r*.8+.2,c.g*.8+.2,c.b*.8+.2,.20+.12*e);R&&R.hit(n.l,N.run);
  const m={50:['Пятьдесят подряд','Кочка вспомнила музыкальную школу'],100:['Сто подряд','Старый год ищет беруши']}[N.run];if(m){say(m[0],m[1],1.9);NY.cheer(2.6);NY.fire(4)}
  if(n.t===NOTY.LAST){NY.cheer(4);NY.fire(7)}}
N._={get q(){return q},get nb(){return nb},get bs(){return bs},get deck(){return deck},get lane(){return D0.l},get en(){return N.combo},near:nearest,U,get sek(){return{hk,hw,hs,hn,bd}}};
return N})();
