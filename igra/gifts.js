// Новогодняя демка «Подвези Снегурочку»: Дед Мороз пляшет на горизонте, внучка у дороги, сломанные сани, подарки по сторонам, погоня старого года, гости на площади.
window.DEMO=(()=>{
const D={on:false,got:0,all:0,st:0,rise:0,quiet:false,lift:0};// st: 0 сани, 1 везём, 2 погоня, 3 площадь
const SL=108,SU=-6.7,Y0=1680,CAP=62,TC_=()=>document.body.classList.contains('touch');
let sc,ded,sani,table,rex,zil,Z,storm,beams,scar=[],six=[],T=[],own=[],marks=[],boxes=[],gs=new Map();
const v1=new V3(),v2=new V3(),v3=new V3(),q1=new THREE.Quaternion(),E1=new THREE.Euler(),UP=new V3(0,1,0);
// голос водителя: ключи demo1..demo6, файлы voice/demo1.m4a и дальше
const ME={demo1:'Снегурочка? Настоящая? Ладно, садись. К деду так к деду.',demo2:'Значит так. Я рулю, ты кидаешь. Наоборот уже пробовали.',demo3:'Получите, распишитесь!',demo4:'Ну, кому надо, тот найдёт.',demo5:'Это кто сзади? Прошлый год? А чего он не уходит?!',demo6:'До Владивостока не доехал. Зато всех собрал.',demo6b:'До Владивостока не доехал. Зато почти всех собрал.'};
const me=k=>{if(!told[k]){told[k]=1;STORY.line(k,ME[k])}};D.skazal=k=>!!told[k];let told={};
const sneg_=(t,s=2.6)=>{say('Снегурочка',t,s);RADIO.say(t,'sneg')};
// --- кому везём: f — уже стоит у дороги, n — ставим своего. Второй текст показываем при попадании
const LIST=[
 {s:180,u:8.4,n:()=>MAN_('ryb',()=>SCULPT.man(1)),st:'wave',a:'Мужик у дороги',b:'Он просто вышел подышать'},
 {s:312,f:1,a:'Попутчик',b:'Ехал в Рязань, едет праздновать'},
 {s:462,u:-53.2,n:()=>MAN_('bab',()=>SCULPT.babushka(2)),st:'wave',a:'Бабушка с палкой',b:'Перекрестила вслед бампер'},
 {s:637,f:1,a:'Бабушка на остановке',b:'Автобуса нет с 98-го, подарок приехал'},
 {s:990,f:1,a:'Дачник',b:'Давно хотел, но не говорил что'},
 {s:1027,u:-8.4,n:()=>SCULPT.cow(),st:'stand',a:'Корова',b:'Ничего не поняла, но придёт'},
 {s:1090,f:1,a:'Бабушка у калитки',b:'Уже несёт пирог'},
 {s:1262,f:1,a:'Сосед',b:'У него как раз кончилась гирлянда'},
 {s:1478,cop:1,a:'Снегурочка Лаптев',b:'Увидел настоящую. Снял кокошник, отдал честь'},
 {s:1530,six:0,u:8.3,a:'Шестёрка без бензина',b:'Поехала на радости'},
 {s:1925,u:-8.2,n:()=>MAN_('par',()=>SCULPT.man(2)),st:'wave',a:'Лыжник без лыж',b:'Теперь с подарком и без лыж'},
 {s:3390,six:1,u:-8.3,a:'Шестёрка с музыкой',b:'Сделала погромче'},
 {s:3622,f:1,a:'Бабушка с полотенцами',b:'Подарила бы тигра, да ты быстрый'},
 {s:3692,f:1,a:'Продавец яблок',b:'Закрылся на переучёт радости'}];
const SLOT=[[3904,-21.6],[3904,21.4],[3930.5,21.8],[3928,-22],[3996,21.2],[3990,-21.6],[3956,21.6],[3968,-22],[3900,-18.5],[4000,-17.5],[3963,-22],[3938,21.8],[3970,21.6],[4008,19]];

D.build=scene=>{sc=scene;ded=SNEG.make();ded.visible=false;ded.traverse(o=>{o.frustumCulled=false});sani=SANI.sleigh();table=SANI.table();
  for(const g of[sani,table]){g.visible=false;sc.add(g)}{const x=cx(SL)+SU;sani.position.set(x,base(SL,SU)-.02,SL);sani.rotation.y=roadYaw(SL)+.35;sani.updateMatrixWorld(true);sani.userData.settle&&sani.userData.settle(height);for(const z of[-1.1,0,1.1]){const v=new V3(0,0,z).applyMatrix4(sani.matrixWorld);solids.push({x:v.x,z:v.z,r:.6,k:'post',ny:1})}}
  {const s=3963,u=20.6;table.position.set(cx(s)+u,base(s,u),s);table.rotation.y=roadYaw(s)-Math.PI/2}
  D.sack=SANI.sack();D.sack.visible=false;
  rex=DINO.rex();zil=DINO.zilla();rex.visible=zil.visible=false;zil.scale.setScalar(26);zil.traverse(o=>{o.frustumCulled=false});sc.add(rex,zil);
  for(let i=0;i<2;i++){const t=newCar('six',i*2+1);sc.add(t.g);six.push(t)}
  for(const d of LIST){const t={...d,k:0,t:0,mk:null,home:null,fk:null};
    if(d.f)t.fk=folk.find(f=>f.s===d.s);else if(d.n){const g=d.n(),x=cx(d.s)+d.u;g.position.set(x,base(d.s,d.u),d.s);g.rotation.y=roadYaw(d.s)+(d.u>0?-Math.PI/2:Math.PI/2);t.fk={g,s:d.s,st:d.st,an:{mode:d.st,t:d.s%9,speed:0}};folk.push(t.fk);g.far=-1;own.push(g);hang(g,d.s)}
    if(t.fk){t.u=t.u??t.fk.g.position.x-cx(d.s);t.home={p:t.fk.g.position.clone(),r:t.fk.g.rotation.y,s:d.s}}else if(t.cop)t.u=-6.5;T.push(t)}
  D.all=T.length+1; // и динозавр
  for(let i=0;i<4;i++){const g=SANI.target();g.visible=false;sc.add(g);marks.push({g,t:null})}
  for(let i=0;i<9;i++){const g=SANI.box(i%3);g.visible=false;sc.add(g);boxes.push({g,on:0})}
  buildStorm();buildBeams();NOTES.build(sc);EPIC.build(sc)};
const unhang=g=>{for(const c of chunks){const i=(c.props||[]).indexOf(g);if(i>=0)c.props.splice(i,1)}},hang=(g,s)=>{const c=chunkAt(s);c.group.add(g);(c.props=c.props||[]).push(g)};

// --- стена метели: три слоя за спиной, лампочки за ней гаснут
function buildStorm(){storm=new THREE.Group();storm.visible=false;sc.add(storm);const U_={uT:U.t,k:{value:1},fl:{value:0},fc:{value:new THREE.Color(.5,.8,1)}};storm.u=U_;
  for(let i=0;i<3;i++){const g=new THREE.PlaneGeometry(300,95,1,1).translate(0,40,0),m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{...U_,i:{value:i}},vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 q;uniform float uT,k,i,fl;uniform vec3 fc;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(a),h(a+vec2(1,0)),f.x),mix(h(a+vec2(0,1)),h(a+1.),f.x),f.y);}
    void main(){vec2 p=q*.045+vec2(uT*(.5+i*.25)*(i==1.?-1.:1.),-uT*.35);float w=n(p+n(p*2.1)*1.6)*.55+n(p*2.7+3.*i)*.3+n(p*7.)*.15;float top=smoothstep(88.,20.,q.y+w*34.-12.),sd=smoothstep(150.,90.,abs(q.x));float a=clamp(top*sd*(.35+w*1.15),0.,1.)*(.55+.14*i)*k;vec3 c=mix(vec3(.10,.12,.17),vec3(.42,.47,.56),w*w*1.5)+fc*fl*w*.5;gl_FragColor=vec4(c,a);}`}),o=new THREE.Mesh(g,m);o.position.z=-i*16;o.renderOrder=2+(2-i)*.1;o.frustumCulled=false;storm.add(o)}}
// --- лучи из глаз: два ярких стержня и пятно на дороге; полоса-предупреждение загорается заранее
function buildBeams(){const g=new THREE.CylinderGeometry(1,1,1,8,1,true).rotateX(Math.PI/2).translate(0,0,.5),mb=(c,o)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false});
  beams={on:0,b:[],warn:null};for(let i=0;i<2;i++){const a=new THREE.Mesh(g,mb(0xffd0c8,1)),b=new THREE.Mesh(g,mb(0xff2010,.35));for(const m of[a,b]){m.frustumCulled=false;m.renderOrder=6;m.visible=false;sc.add(m)}beams.b.push([a,b])}
  const s=new THREE.PlaneGeometry(1,1,1,24).rotateX(-Math.PI/2),w=new THREE.Mesh(s,new THREE.MeshBasicMaterial({color:0xff2412,transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));w.frustumCulled=false;w.visible=false;w.renderOrder=1;sc.add(w);beams.warn=w;
  const c=new THREE.PlaneGeometry(1.5,3.6).rotateX(-Math.PI/2),cv=document.createElement('canvas');cv.width=cv.height=64;{const q=cv.getContext('2d'),a=q.createRadialGradient(32,32,2,32,32,31);a.addColorStop(0,'#fff');a.addColorStop(.25,'#c60');a.addColorStop(.6,'#501400');a.addColorStop(1,'#000');q.fillStyle=a;q.fillRect(0,0,64,64)}const ct=new THREE.CanvasTexture(cv);for(let i=0;i<44;i++){const m=new THREE.Mesh(c,new THREE.MeshBasicMaterial({map:ct,color:0xff7a30,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));m.visible=false;sc.add(m);scar.push({m,t:9})}}

// --- звук: рык, луч, ветер. Верх срезан, чтобы не шипело
let wind=null;
function tone(f0,f1,d,g,cut,type='sawtooth',wob=0){if(!A||muted)return;const x=A.x,t=x.currentTime,o=x.createOscillator(),l=x.createBiquadFilter(),v=x.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);l.type='lowpass';l.frequency.value=cut;l.Q.value=2;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+.05);v.gain.setValueAtTime(g,t+d*.55);v.gain.linearRampToValueAtTime(0,t+d);if(wob){const w=x.createOscillator(),k=x.createGain();w.frequency.value=wob;k.gain.value=f0*.22;w.connect(k);k.connect(o.frequency);w.start(t);w.stop(t+d)}o.connect(l);l.connect(v);v.connect(A.out);o.start(t);o.stop(t+d+.05)}
const roar=k=>{tone(150,58,1.25,.34*k,750,'sawtooth',27);tone(96,44,1.4,.3*k,420,'square',19)},zap=()=>{tone(900,210,.9,.11,1700,'sawtooth',46);tone(70,48,1.0,.3,300,'sine')};
function gust(k){if(!A)return;if(!wind){const x=A.x,n=x.sampleRate*3,b=x.createBuffer(1,n,x.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){l+=.035*(Math.random()*2-1-l);d[i]=l*4}for(let i=0;i<4000;i++){const q=i/4000;d[n-4000+i]=d[n-4000+i]*(1-q)+d[i]*q}const s=x.createBufferSource(),f=x.createBiquadFilter(),v=x.createGain();s.buffer=b;s.loop=true;s.loopStart=4000/x.sampleRate;f.type='lowpass';f.frequency.value=420;v.gain.value=0;s.connect(f);f.connect(v);v.connect(A.out);s.start();wind={v,f}}
  const t=A.x.currentTime;wind.v.gain.setTargetAtTime(k*.5,t,.15);wind.f.frequency.setTargetAtTime(260+k*420,t,.2)}

// --- начало заезда
D.reset=s=>{if(prime)unprime();D.on=NY.on&&s<100;D.got=0;D.st=0;D.rise=0;D.lost=0;D.left=0;D.miss=0;D.now=null;D.nh=D.na=D.nb=D.ns=D.np=0;pend=hintT=0;COMBO.gift(false,0);D.lift=0;lf=0;hurt=0;if(D.sir){D.sir=0;dps2.g.userData.siren(false,0)}told={};wt=0;cool=0;row=0;ts=0;look=0;slow_=1;hN=0;lastHud='';
  for(const m of marks){m.t=null;m.g.visible=false}for(const b of boxes){b.on=0;b.t=null;b.g.visible=false}for(const t of[...T,RT]){t.k=t.t=t.fly=t.gone=0;t.mk=null}for(const c of scar){c.t=9;c.m.visible=false}
  for(const t of T){t.k=0;t.t=0;t.mv=0;t.in=0;if(t.fk){back_(t)}}for(const g of own){g.visible=D.on;g.far=D.on?150:-1}
  sani.visible=D.on;table.visible=false;zil.scale.setScalar(26);rex.visible=zil.visible=storm.visible=false;rex.userData.hat(false);rex.userData.gift(false);Z=null;Rx=null;beams.on=0;hideBeams();gust(0);GZ.value=-1e5;NOTES.reset();EPIC.reset();nst=lost=0;D.jumped=0;INTRO.reset();HELP.reset();
  if(ded.parent)ded.parent.remove(ded);RIDE.reset();ded.visible=D.on;D.sack.visible=D.on;D.sack.userData.fill(1);STORY.quiet=D.on;
  if(D.on){sc.add(ded);sani.updateMatrixWorld(true);ded.position.set(.25,0,.05).applyMatrix4(sani.matrixWorld);ded.userData.seat=.66;ded.userData.grabK=0;ded.userData.wind=1;ded.userData.uni.cab.value=0;ded.scale.setScalar(1);ded.rotation.set(0,sani.rotation.y+Math.PI/2,0);car.g.add(D.sack);D.sack.position.set(-.34,1.17,-.62);D.sack.visible=false;
    six.forEach((t,i)=>{const d=T.find(q=>q.six===i);put(t,d.s,d.u,1,0);t.park=t.keep=true;t.turn=0;t.g.userData.lights(false);t.g.userData.blink&&t.g.userData.blink(2);rail(t,0);show(t,0)});if(!(INTRO.start(),INTRO.on))D.hello();
    // звери и метель один кадр рисуются пылинкой у бампера: шейдеры собираются здесь, а не посреди погони
    if(!primed){primed=1;prime=1;zil.traverse(o=>{if(o.isMesh)o.onBeforeRender=()=>{seen=1}});for(const g of[rex,zil,storm]){g.visible=true;g.userData.ps=g.scale.x;g.scale.setScalar(.002);g.position.copy(car.pos)}rex.traverse(o=>{o.frustumCulled=false});for(const b of beams.b)for(const m of b)m.visible=true;beams.warn.visible=table.visible=true;NOTES.prime(true);EPIC.prime(true);rex.userData.hat(true);rex.userData.gift(true)}}};
let primed=0,prime=0,seen=0;
const unprime=()=>{prime=0;NOTES.prime(false);EPIC.prime(false);for(const g of[rex,zil,storm]){g.visible=false;g.scale.setScalar(g.userData.ps)}table.visible=false;hideBeams();rex.userData.hat(false);rex.userData.gift(false)};
function back_(t){const h=t.home;unhang(t.fk.g);hang(t.fk.g,h.s);t.fk.g.position.copy(h.p);t.fk.g.rotation.y=h.r;t.fk.s=h.s;t.fk.an.mode=t.fk.st}
const GZ=D.dark={value:-1e5}; // граница, за которой гирлянды погасли

// --- броски
let cool=0,row=0,wt=0,told_=0,hN=0,ts=0;
const pos_=(t,o)=>{if(t.rex)return rex.userData.mouth(o);if(t.cop)return o.copy(dps.cop.position).setY(dps.cop.position.y+1.2);if(t.six!==undefined){const c=six[t.six];return o.set(c.x,c.g.position.y+1.1,c.z)}return o.copy(t.fk.g.position).setY(t.fk.g.position.y+1.15)};
const side_=t=>t.rex?(Rx.u>ps_u()?1:-1):t.cop?-1:Math.sign(t.u-ps_u()),reach=()=>Math.max(16,10+Math.max(0,car.speed)*1.4),PAST=-6;// бант золотой почти две секунды
const live=t=>t.k===0&&(t.cop?dps.st==='post'||dps.st==='talk':t.six!==undefined?!six[t.six].free:true),gap=t=>(t.rex?rex.position.z:t.cop?dps.cs:t.s)-car.pos.z;
const RT={rex:1,k:0,t:0,a:'Динозавр',b:'Поймал зубами. Теперь он с нами'};
function hand(o){return RIDE.hand(ded,o)}
// одна кнопка: сторону и цель выбираем сами, первым тот, кого раньше проедем. Чуть рано — запоминаем и кидаем, как только достанем; некому — мешок не тратим
let pend=0,tside=1,hint_='',hintT=0;
const aim=R=>{let t=null,b=1e9;for(const q of Rx&&Rx.st!=='fed'&&rex.visible?[...T,RT]:T){if(!live(q)||q.fly)continue;const g=gap(q);if(g<(q.rex?-14:PAST)||g>R)continue;const w=q.rex?0:g;if(w<b){b=w;t=q}}return t};
D.toss=()=>{if(!D.on||D.st<1||D.st>2||dead||state!=='play'||INTRO.on)return false;if(cool>0){pend=.4;return false}const t=aim(reach());if(t){pend=0;return D.throw(side_(t),t)}
  if(NOTES.on)return false;/* на нотах кидает сама, очки не заслоняем */if(aim(reach()+Math.max(8,car.speed*.8))){pend=1;hint_='Кину, как достану'}else hint_='Пока некому';hintT=1.1;COMBO.no();tone(300,210,.12,.05,900,'sine');return false};
D.throw=(sd,to)=>{if(sd===undefined)return D.toss();if(!D.on||D.st<1||D.st>2||cool>0||dead||state!=='play')return false;cool=TEACH.on?0:.32;TEACH.threw(sd);RIDE.toss(sd);tside=sd;let t=to||null,best=1e9;const R=reach();
  if(!to)for(const q of Rx&&Rx.st!=='fed'&&rex.visible?[...T,RT]:T){if(!live(q)||q.fly||side_(q)!==sd)continue;const g=gap(q);if(g<(q.rex?-14:PAST)||g>R)continue;if(Math.abs(g)<best){best=Math.abs(g);t=q}}
  const b=boxes.find(b=>!b.on)||boxes[0];if(b.t&&b.on)b.t.fly=0;b.on=1;b.k=0;b.t=t;hand(b.a=b.a||new V3());b.p=b.p||new V3();b.v=b.v||new V3();b.p.copy(b.a);b.g.visible=true;b.g.scale.setScalar(1);wm=.55;
  if(t){t.fly=1;b.T=.34+pos_(t,v1).distanceTo(b.a)/46}else{v1.set(sd*10,3.2,0).applyQuaternion(car.q);b.v.copy(car.v).multiplyScalar(.85).add(v1);b.gone=0}
  tone(300,620,.16,.06,1500,'triangle');return true};
function hit(t){if(t.k===2)return;if(D.st===2&&EPIC.st===3)Z.z-=t.rex?16:7;/* подарок отгоняет старый год */t.fly=0;t.k=2;t.t=0;D.got++;HELP.gift();row++;D.miss=0;D.sack.userData.fill(1-D.got/D.all*.8);pos_(t,v1);for(let i=0;i<34;i++){const c=pickC();emit(v1.x,v1.y,v1.z,(RND()-.5)*7,2+RND()*5,(RND()-.5)*7,c[0],c[1],c[2],.95,.06+RND()*.09,1.3,7,.05)}
  sfx('jingle',.9);window.HRUST?HRUST.ding(1.3):sfx('chime',.35);/* колокол гудел шесть секунд на одной ноте после каждого подарка */say(t.a,t.b,2.2);{/* шутки ждут чистой дороги: у фур и у гудка и так есть что читать */const z=car.pos.z;if(z>500&&z<700||z>1000&&z<1200&&!told.demo3)me('demo3');else if(row>=5&&!told.five&&z>1200&&!(z>1250&&z<1500)/* там пост */){told.five=1;sneg_('Пять подряд! Дедушка так не умеет, он вечно в форточку')}}if(t.fk)t.fk.an.mode=t.fk.st==='stand'&&/оров/.test(t.a)?'stand':'wave';
  if(t.cop){dps.an.mode='salute';if(dps.st==='post'||dps.st==='wake'){dps.st='gone';dps.seen=1}tele.chase='Инспектор взял подарок и отпустил'}
  if(t.six!==undefined){const c=six[t.six];c.g.userData.lights(true);sfx('horn',.6)}if(t.rex)fed();growT=1}
const PC=[[1,.25,.18],[1,.75,.2],[.3,1,.45],[.4,.7,1],[1,1,.9]],pickC=()=>PC[RND()*5|0];let growT=0,wm=0;
function stepBoxes(dt){for(const b of boxes){if(!b.on)continue;b.g.rotation.x+=dt*7;b.g.rotation.z+=dt*4;if(b.t){b.k+=dt/b.T;const k=Math.min(1,b.k);b.a.addScaledVector(car.v,dt*(1-k));pos_(b.t,v1);b.p.lerpVectors(b.a,v1,k);b.p.y+=Math.sin(k*Math.PI)*1.5;b.g.position.copy(b.p);if(k>=1){b.on=0;b.g.visible=false;const t=b.t;b.t=null;hit(t)}}
    else{if(!b.gone){b.v.y-=11*dt;b.p.addScaledVector(b.v,dt);const y=height(b.p.x,clamp(b.p.z,S0+5,S1-5))+.2;if(b.p.y<y){b.p.y=y;b.gone=1e-3;for(let i=0;i<10;i++)emit(b.p.x,y,b.p.z,(RND()-.5)*3,1+RND()*2,(RND()-.5)*3,.8,.85,.92,.6,.15,.8,5,.6)}}else{b.gone+=dt;b.g.rotation.set(0,b.g.rotation.y,0);if(b.gone>6||b.p.z<car.pos.z-40){b.on=0;b.g.visible=false}}b.g.position.copy(b.p)}}}
// бант над получателем: далеко красный, пора кидать золотой
function stepMarks(dt){hintT-=dt;if(pend>0&&(pend-=dt)>0&&cool<=0){const t=aim(reach());if(t){pend=0;hintT=0;D.throw(side_(t),t)}}const R=reach();{const t=T.find(t=>t.cop);if(t.k===0&&dps.st==='gone'&&/починил|печать/.test(tele.chase)){const q=tele.chase;hit(t);tele.chase=q}}
  if(D.st===1||D.st===2){for(const t of Rx&&Rx.st==='side'?[...T,RT]:T){const g=gap(t);if(t.k===0&&live(t)&&g<165&&g>PAST&&!t.mk){const m=marks.find(m=>!m.t);if(m){m.t=t;t.mk=m;m.s=-1}}
      if(t.k===0&&!t.rex&&g<PAST&&!t.fly){t.k=3;t.t=0;row=0;D.miss=(D.miss||0)+1;if(D.miss===1&&told.demo3)me('demo4');else if(D.miss===3)sneg_('Ничего, я не обидчивая. Мешок только тяжёлый')}}}
  for(const m of marks){const t=m.t;if(!t)continue;const g=gap(t);let s=t.k===2?2:t.k===3?3:g<R&&g>PAST?1:0;if(s!==m.s){m.s=s;m.tm=0}else m.tm+=dt;if((s>1&&m.tm>1)||t.rex&&t.k===0&&!(Rx&&Rx.st==='side')||s<2&&!live(t)){t.mk=null;m.t=null;m.g.visible=false;continue}
    pos_(t,v1);m.g.visible=true;m.g.position.set(v1.x,v1.y+(t.rex?1.5:1.15),v1.z);m.g.rotation.y=Math.atan2(cam.position.x-v1.x,cam.position.z-v1.z);m.g.scale.setScalar(clamp(cam.position.distanceTo(v1)/26,1,3.2));m.g.userData.set(s,m.tm)}
  let n=null,b=1e9;for(const m of marks)if(m.t&&m.s===1&&!m.t.fly){const g=m.t.rex?0:gap(m.t);if(g<b){b=g;n=m.t}}D.now=n;
  if(n&&!hN&&TEACH.done.gift){hN=1;if(0)say(side_(n)>0?'Кидай влево':'Кидай вправо',TC_()?(side_(n)>0?'Тапни по левой половине экрана':'Тапни по правой половине экрана'):'Клавиша X или щелчок',2.6)}}

// --- пассажирка: в салоне пляшет плечами, к делу вылезает в окно (ride.js)
let wbeat=0;
function feed(ud){const q=ud.uni;q.haze.value.copy(sc.fog.color);q.hz.value=0;q.key.value.copy(SUND);q.kc.value.copy(sun.color).multiplyScalar(sun.intensity*.5);q.amb.value.copy(hemi.color).multiplyScalar(hemi.intensity*1.25);q.glow.value=WX.nt}
function board(){D.st=1;ts=0;D.k=0;v3.copy(ded.position);D.from=v3.clone();sfx('jingle',1)}
function stepDed(dt){if(!ded.parent||FINAL.girl)return;const b=RADIO.beat;if(D.st===3&&ded.parent===sc){wbeat=b!=null?b:wbeat+dt*2;ded.userData.update(dt,{mode:PARTY.st===2?'cheer':D.rise<1?'wave':'dance',beat:wbeat});ded.userData.uni&&feed(ded.userData);return}wbeat=b!=null?b:wbeat+dt*2;wm-=dt;let mode='dance';
  if(D.st===0){mode=SL-car.pos.z<62&&!INTRO.on?'wave':'sit';const g=SL-car.pos.z;if(g<62&&!window.ZAV)me('demo1');if(((g<17&&g>-8&&car.speed<4)||g<-4)&&!(window.ZAV&&ZAV.sled(g<-4&&car.speed>=4))){if(car.speed>=4)say('Снегурочка','Сама догнала и запрыгнула',2.4);board()}}
  else{feed(ded.userData);if(D.k<1){if(window.ZAV)dt=ZAV.mimo(dt);D.k=Math.min(.99,D.k+dt/1.1);if(RIDE.board(ded,dt,wbeat,D.from||(D.from=ded.position.clone())/* посадка без разбега */)){D.k=1;D.sack.visible=true;sfx('clunk',.8);puff_(car.pos,16)}return}
    growT=Math.max(0,growT-dt*2.5);const g=Z&&D.st===2?Z.gap:99,n=D.now,q=Math.sin(wbeat*.39);let near=0;for(const m of marks)if(m.t){const d=gap(m.t);if(d<75&&d>-6)near=1}
    RIDE.step(ded,dt,wbeat,!dead&&state!=='end'&&(D.st>1||near||n||wm>0||growT>0||Math.abs(car.beta)>.4&&car.speed>6||SUPER.k>.3),{got:D.got,grow:growT,act:wm>0||growT>0||SUPER.k>.3?'up':g<34&&q>-.2?'fist':'wave',turn:wm>0&&!n&&!NOTES.on||n?((n?side_(n):tside)>0?-.1:-.75):D.st===2&&(q>-.3||Z.t<2.2)?.85:-.35+.35*q});return}
  ded.userData.update(dt,D.st===0&&window.ZAV&&ZAV.girl||{mode,beat:wbeat});ded.userData.uni&&feed(ded.userData)}
const puff_=(p,n)=>{for(let i=0;i<n;i++)emit(p.x+(RND()-.5)*1.6,p.y+RND()*1.2,p.z+(RND()-.5)*1.6,(RND()-.5)*3+car.v.x*.6,1+RND()*3,(RND()-.5)*3+car.v.z*.6,.82,.87,.94,.6,.2+RND()*.2,1.1,4,.8)};

// --- погоня старого года
let Rx=null,look=0,slow_=1;
function startYear(){D.st=2;Z={z:car.pos.z-58,gap:58,t:0,hit:0,fire:3.4,fs:0,n:0};storm.visible=zil.visible=true;look=0;Rx={st:'wait',t:4.5,u:0,s:0,v:0,n:0};
  if(dps.st==='chase'||dps.st==='wake'){dps.st='lost';dps.t.g.userData.siren(false,0);RADIO.setSiren(0,1);$('chase').hidden=true;tele.chase='Инспектор увидел старый год и уехал первым';Z.cop=1}
  RADIO.mood('chase');EPIC.start(Z,Rx)}
function stepYear(dt,play){const ps=car.pos.z,v=Math.max(0,car.speed);
  if(D.st===1&&play&&!dead&&ps>Y0&&EPIC.pre(dt))startYear();if(D.st!==2){fade(dt);return}
  Z.t+=dt;if(Z.t>.5&&!EPIC.auto)me('demo5');if(Z.cop&&look<=0){Z.cop=0;say('Инспектор посмотрел назад','И передумал догонять',2.4)}
  // нагоняет того, кто едет тише 70; к концу и на 75 дышит в бампер, но не дальше CAP
  const near=clamp(1-Z.gap/45,0,1);Z.z+=(HELP.frozen>0?0:Z.t<2?v:EPIC.on?EPIC.pace(v,Z.gap):EPIC.st===9&&!NOTES.on?v+clamp((Z.gap-24)*.5,-7,9)/* после битвы он замёрз и бредёт следом: гостей больше не отнимает, даже если стоишь */:NOTES.on?clamp(v+1.2,13,34):POLE.k>.3?17.8+Math.min(3,Z.t*.09):19.4+Math.min(3.2,Z.t*.09))*dt;Z.z=Math.max(Z.z,ps-(D.cap||CAP));Z.hit-=dt;if(Z.z>ps-5){Z.z=ps-5;if(Z.hit<0&&play&&!dead)caught()}Z.gap=ps-Z.z;
  gust(.25+.75*near);if(near>.3&&!calm)shake=Math.min(.09,shake+near*dt*.5);
  for(let i=0;i<2;i++)if(RND()<near*dt*70)emit(car.pos.x+(RND()-.5)*13,car.pos.y+RND()*4,ps-3+RND()*5,(RND()-.5)*3,RND()*1.2,v+9+RND()*8,.75,.82,.92,.4,.14,.9,1,.5);
  // попутные тоже удирают, встречные разворачиваться не успевают и пропадают вдали
  for(const t of traffic.slice())if(!t.park&&!t.free&&!t.path&&!t.keep){if(t.dir>0&&Z.t>1.9&&t.z+t.hl<ps-3)take(t);else if(t.dir>0){t.vd=34;t.v=Math.min(34,t.v+dt*7)}else if(Math.abs(t.z-ps)>150)take(t)}
  const fz=HELP.frozen>0;stepRex(dt,play);stepZil(fz?1e-5:dt,play);EPIC.late();stepNotes(dt,play);
  if(ps>PZ0-22)endYear()}
function caught(){Z.hit=v_()<4?7:2.6;/* застрял у столба: гостей не выносят одного за другим */Z.z-=26;shake=.4;sfx('crash',.5);roar(.8);puff_(car.pos,40);const L=T.filter(t=>t.k===2&&!t.gone&&(!t.mv||t.fk));car.v.z+=3.5;if(L.length){const t=L[L.length-1];t.k=4;t.gone=1;if(t.mv&&t.fk)back_(t);D.got--;D.lost++;say('Старый год забрал гостя',t.a+' остаётся в прошлом',2.6)}else{damage(NOTES.on?Math.min(9,Math.max(0,car.hp-9)):9);/* в нотах мажут, а не гибнут */say('Старый год дышит в бампер','Жми, пока он не догнал',2.4)}}
function endYear(){D.st=3;if(NOTES.on){RN.done();NOTES.reset()}ts=0;RADIO.mood('drive');hideBeams();beams.on=0;Z.out=0;sfx('chimes',.7);say('Оторвались',D.na?'Нот: '+D.nh+' из '+D.na:'Старый год на площадь не пускают',3);if(Rx&&Rx.st!=='fed')Rx.st='leave'}
// метель у площади выдыхается
function fade(dt){if(!Z||!storm.visible)return;Z.out+=dt;storm.u.k.value=Math.max(0,1-Z.out/3.5);gust(Math.max(0,.4-Z.out*.15));if(Z.out>3.5){storm.visible=false;zil.visible=D.got>=D.all*.6;gust(0)}}
let zp_=null;function stepZil(dt,play){if(EPIC.zil(dt)){zp_=null;return}const c=car,ps=c.pos.z;storm.position.set(cx(Math.max(S0+5,Z.z)),base(Math.max(S0+5,Z.z),0)-6,Z.z);storm.u.k.value=Math.min(1,Z.t/.12);GZ.value=Z.z;const zz=Math.min(Z.z+3,ps-(EPIC.st===3?24:38));{const uz=(EPIC.st===3?clamp(Z.gap*.45,7,26):38)*Math.cos(Z.t*.23),q=zp_||(zp_={z:zz,u:uz,a:0,b:0}),jz=zz-q.z-v_()*dt,ju=uz-q.u;if(Math.abs(jz)>.6+12*dt)q.a-=jz;if(Math.abs(ju)>.25)q.b-=ju;q.z=zz;q.u=uz;const h=Math.min(dt,.05);q.a-=clamp(q.a*(1-Math.exp(-h*5)),-45*h,45*h);q.b-=clamp(q.b*(1-Math.exp(-h*4)),-14*h,14*h);const s=Math.min(zz+q.a,ps-14),sc_=clamp(s,S0+5,S1);zil.position.set(cx(sc_)+uz+q.b,base(sc_,0)-zil.scale.y*.012,s);zil.rotation.y=Math.atan2(c.pos.x-zil.position.x,ps-s)}
  Z.fire-=dt;const F=beams;let mode='walk';
  if(F.on===0&&Z.fire<0&&EPIC.laser()&&!(POLE.k>.3)&&play&&!dead&&ps<PZ0-150&&v_()>6){F.on=1;F.t=0;F.u=ps_u()>-0.1?1.9:-1.9;if(Z.n%3===2)F.u=-F.u;Z.n++;F.s0=ps+Math.max(22,v_()*1.25);F.L=46;F.hit=0;if(Z.n===1)say('Полоса горит','Уходи на другую сторону',2.4)}
  if(F.on===1){F.t+=dt;const w=F.warn;w.visible=true;strip(w,F.s0,F.s0+F.L,F.u);w.material.opacity=(calm?.5:.25+.3*(Math.sin(F.t*22)>0?1:0))*Math.min(1,F.t*5);storm.u.fl.value=F.t;zil.userData.glow(F.t);if(F.t>1.15){F.on=2;F.t=0;zap()}}
  else if(F.on===2){F.t+=dt;mode='fire';const k=F.t/.85,s=lerp(F.s0+F.L,F.s0,k),x=cx(s)+F.u,y=base(s,F.u);F.warn.material.opacity=.3*(1-k);zil.userData.eyes(v1,v2);v3.set(x,y,s);[v1,v2].forEach((e,i)=>{const L=e.distanceTo(v3);for(const[m,r]of[[F.b[i][0],.10],[F.b[i][1],.42]]){m.visible=true;m.position.copy(e);m.lookAt(v3);m.scale.set(r,r,L)}});
    F.sp=(F.sp||0)-dt;if(F.sp<0){F.sp=.03;const q=scar.reduce((a,b)=>b.t>a.t?b:a);q.t=0;q.m.visible=true;q.m.position.set(x,y+.05,s);q.m.rotation.y=roadYaw(s)+(RND()-.5)*.2;for(let i=0;i<5;i++)emit(x,y+.1,s,(RND()-.5)*6,2+RND()*6,(RND()-.5)*6,2.4,.8,.2,.9,.05+RND()*.07,.8,9,.05)}
    if(!F.hit&&Math.abs(s-ps)<2.6&&Math.abs(F.u-ps_u())<2){F.hit=1;damage(11);if(EPIC.st===3)Z.z+=11;shake=.4;c.v.y+=1.6;c.w.y+=(RND()<.5?-1:1)*.8;sfx('crash',.7);puff_(c.pos,14);say('Припекло','Гребень светится, значит, сейчас снова',2)}
    if(k>=1){F.on=0;hideBeams();Z.fire=Math.max(2.1,4.2-Z.t*.05)+RND()*1.2;zil.userData.glow(.35)}}
  else{storm.u.fl.value*=Math.exp(-dt*4);zil.userData.glow(.35)}
  zil.userData.update(dt,{mode,speed:v_(),beat:wbeat})}
const v_=()=>Math.max(0,car.speed);
function hideBeams(){for(const p of beams.b)for(const m of p)m.visible=false;beams.warn.visible=false}
function strip(w,a,b,u){const p=w.geometry.attributes.position.array,n=24;for(let i=0;i<=n;i++){const s=lerp(a,b,i/n);for(let j=0;j<2;j++){const uu=u+(j?1.35:-1.35),k=(i*2+j)*3;p[k]=cx(s)+uu;p[k+1]=base(s,uu)+.07;p[k+2]=s}}w.geometry.attributes.position.needsUpdate=true}
function stepScar(dt){for(const c of scar){if(c.t>5)continue;c.t+=dt;c.m.material.opacity=Math.max(0,.85*Math.exp(-c.t*.9));if(c.t>4)c.m.visible=false}}
// --- ноты: середина погони. Лазер и новый динозавр ждут, шары приезжают в такт; серия отгоняет старый год, а Дед с четырёх подряд кидает подарки сам
let nst=0,lf=0,lost=0;const NA=3092,NB=3864,NE=3856;// NE: здесь стихает последняя нота
const take_=()=>{D.nh=NOTES.hits;D.na=NOTES.all;D.nb=NOTES.best;D.ns=NOTES.sup;D.np=NOTES.score};
const RN={hit(l,run){Z.z-=1.3;wm=.25;growT=Math.max(growT,.5);if(run===4&&NOTES.hits<12)sneg_('Держи ритм, подарки на мне')},
 miss(){Z.z+=1.7},
 done(){const k=NOTES.hits/Math.max(1,NOTES.all);take_();/* счёт говорит «Оторвались» через секунду: две строки подряд не успеть */if(k>.85)Z.z-=14;Z.fire=Math.max(Z.fire,1.6)}};
function stepNotes(dt,play){const ps=car.pos.z;if(D.st!==2){if(NOTES.on)NOTES.reset();return}
  if(!nst&&ps>NA-160&&ps<3560){Z.fire=Math.max(Z.fire,1);if(Rx&&Rx.st==='wait')Rx.t=Math.max(Rx.t,1);if(ps>NA&&play&&!dead&&!beams.on&&!(HELP.fly>0)&&car.speed>3&&(!Rx||/wait|fed|gone|leave/.test(Rx.st))){if(Math.abs(ps_u())<10){nst=1;NOTES.start(RN,NE);say('Лови мелодию',TC_()?'Стрелки меняют полосу. Газ сам':'A и D меняют полосу. Газ сам',3.6);say(NOTY.name,'',3)}else if(!lost){lost=1;say('Ноты на дороге','Вернись, без тебя не начнут',2.6)}}}
  if(nst===1&&ps>NB){nst=2;NOTES.end()}
  if(NOTES.on){Z.fire=Math.max(Z.fire,1.2);if(Rx&&Rx.st==='wait')Rx.t=Math.max(Rx.t,1);if(NOTES.run>=4&&D.now&&!D.now.fly&&play)D.throw(side_(D.now))}
  if(!dead)NOTES.step(dt,play);else if(NOTES.on){take_();NOTES.reset()}}
// динозавр: выбегает из метели, равняется, кусает. Подарок в зубы, и он друг
const fu_=()=>POLE.k>.3&&ps_u()<-9?ps_u():0;// едем полем: место динозавра считаем от машины, а не от дороги
function stepRex(dt,play){const c=car,ps=c.pos.z,v=v_(),r=Rx;if(!r||r.st==='gone')return;r.t-=dt;let mode='run',want=0;
  if(r.st==='wait'){if(r.t<0&&EPIC.rex()&&play&&v>7&&ps<PZ0-260){r.st='come';/* полем бежит рядом со стороны дороги: раньше туда не выходил, и кто ехал полем, его не видел */r.sd=fu_()?1:T.some(t=>t.k===0&&t.s>ps-10&&t.s<ps+140&&Math.sign(t.u)>0)?-1:1;r.s=Math.max(Z.z-4,ps-34);r.u=fu_()+r.sd*5.6;r.v=v+9;r.w=0;rex.visible=true;r.n++;roar(.9);say(r.n===1?'Динозавр '+(r.sd>0?'слева':'справа'):'Опять он',r.n===1?'Кинь подарок ему в зубы':'Подарок '+(r.sd>0?'влево':'вправо'),2.6)}return}
  if(r.st==='come'){want=v+clamp((ps+2.5-r.s)*.9,-3,12);if(r.s>ps-9){r.st='side';r.far=camMode===2||innerHeight>innerWidth;r.t=(r.far?4.8:3.6)+(r.n<2?1.8:0);RT.k=0;RT.fly=0}}
  else if(r.st==='side'){want=v+clamp((ps+(r.far&&r.t>1.2?15:3.2)-r.s)*1.4,-9,r.far?12:9);if(RT.fly){r.c=(r.c||0)+dt;mode='catch';r.t=Math.max(r.t,.3)}else{r.c=0;if(r.t<.9)mode='roar'}if(r.t<0){r.st='bite';r.t=.7;r.b=0;roar(1)}}
  else if(r.st==='bite'){mode='roar';want=v+clamp((ps+2-r.s)*1.4,-9,9);if(!r.b&&r.t<.4){r.b=1;if(Math.abs(r.u-ps_u())<5.2&&Math.abs(r.s-ps)<7){damage(9);if(EPIC.st===3)Z.z+=9;shake=.4;c.v.x+=-r.sd*2.6;sfx('crash',.8);const n=dropCargo(1);say('Откусил'+(n?': '+n:' кусок'),'Подарок ему нравится больше',2.2)}}if(r.t<0){if(RT.fly){r.t=.05;r.c=(r.c||0)+dt;mode='catch'}else{r.st='leave';r.t=3}}}
  else if(r.st==='leave'){want=Math.max(3,v-11);if(r.s<Z.z-8||r.s<ps-70){rex.visible=false;if(D.st===2){r.st='wait';r.t=4.5}else r.st='gone';return}}
  else if(r.st==='fed'){const f=r.f+=dt;if(f<2.9)mode='catch';else if(SUPER.k>.4)mode='dance';want=v+clamp((ps+13-r.s)*.8,-10,8);if(D.st===3){if(r.s>PZ0+50||ps>PZ0+20&&r.s<ps-6){seat();return}want=Math.max(want,14)}}
  const ul=r.st==='bite'?ps_u()+r.sd*2.9:fu_()+r.sd*(r.st==='fed'?7.2:5.4),lu=dt*(fu_()?10:5);{const e=ul-r.u,vm=lu/Math.max(dt,1e-5),vt=Math.sign(e)*Math.min(vm,Math.sqrt(2*40*Math.abs(e)));r.w=(r.w||0)+clamp(vt-(r.w||0),-60*dt,60*dt);r.u+=r.w*dt}/* вбок с разгоном, без ступенек */r.v+=clamp(want-r.v,-dt*16,dt*14);r.v=clamp(r.v,0,Math.max(31,v+10));r.s=Math.min(r.s+r.v*dt,S1-20);place(r.s,r.u,roadYaw(r.s)-clamp((r.u-(r.pu??r.u))/Math.max(dt,.001)*-.03,-.4,.4),dt);r.pu=r.u;
  rex.userData.update(dt,{mode,speed:r.v,beat:wbeat});if(!calm&&(r.sh=(r.sh||0)-dt)<0){r.sh=.3;if(Math.abs(r.s-ps)<20)shake=Math.min(.12,shake+.03)}
  if(RND()<dt*30)emit(rex.position.x,rex.position.y+.15,rex.position.z-1,(RND()-.5)*3,1.2+RND()*2,r.v*.3,.8,.85,.92,.45,.3,.9,3,1)}
const place=(s,u,yaw)=>{rex.position.set(cx(s)+u,base(s,u),s);rex.rotation.set(0,yaw,0)};
function fed(){Rx.st='fed';Rx.f=Rx.c||.45;rex.userData.gift(true);rex.userData.hat(true);roar(.5);sneg_('Хороший мальчик! Давно вымер, а манеры есть',3)}
function seat(){Rx.st='gone';Rx.home=1;place(4022,-21.5,2.85);rex.visible=true}/* за южным краем площади: на самой площади он закрывал собой Кочку и дорогу */

// --- площадь: кто получил подарок, тот пришёл
function stepGuests(dt){const ps=car.pos.z;T.forEach((t,i)=>{if(t.k!==2||t.mv||ps<Math.max(t.s+75,3745))return;t.mv=1;const[s,u]=SLOT[i],w=Math.atan2(-u,PZC[0]+30-s);
    if(t.cop){dps.cs=s;dps.cu=u;dps.an.mode='wave';dps.cop.visible=true;put(dps2,s-6,u-2.5,1,0);dps2.park=dps2.keep=true;dps2.turn=.7;rail(dps2,0);show(dps2,0);D.sir=1}
    else if(t.six!==undefined){const c=six[t.six];put(c,s,u,1,0);c.park=c.keep=true;c.turn=u>0?-1.2:1.2;c.g.userData.lights(true);rail(c,0);show(c,0)}
    else{const g=t.fk.g;unhang(g);g.position.set(cx(s)+u,base(s,u),s);g.rotation.y=w;t.fk.s=s;hang(g,s);t.fk.an.mode=/оров/.test(t.a)?'stand':'wave'}
    if(/абушк/.test(t.a))table.visible=true});
  if(D.sir&&dps2.on&&Math.abs(ps-dps2.z)<220)dps2.g.userData.siren(true,U.t.value);
  if(table.visible&&Math.abs(ps-table.position.z)<70&&RND()<dt*9)emit(table.position.x,table.position.y+1.35,table.position.z+(RND()-.5)*.3,0,.7,0,.8,.82,.85,.22,.16,1.6,-.3,1);
  if(Rx&&Rx.home&&rex.visible)rex.userData.update(dt,{mode:'dance',speed:0,beat:wbeat});
  if(D.st===3&&zil.visible&&Z&&Z.out>3.5){zil.position.set(cx(4190)-62,base(4190,0)-4,4190);zil.scale.setScalar(34);zil.rotation.y=Math.PI-.35;zil.userData.glow(.8);zil.userData.update(dt,{mode:'dance',speed:0,beat:wbeat})}
  // Деда на площади нет, он ушёл вперёд, к границе. Снегурочка остаётся в машине
  if(PARTY.on&&!told.rise&&PARTY.t<95.5){told.rise=1;say(D.got>=D.all?'Собрал всех':D.got>=12?'Собрал почти всех':D.got>=7?'Гости собрались':D.got?'Пришли не все':'Никто не пришёл',D.got?'А дедушка ушёл вперёд, встречает у границы':'Дедушка ушёл вперёд. Может, там кто-то есть',3.6)}}
// последняя прямая: кто был на площади, тот стоит у ленты. Подарка никто не взял, выходит хотя бы корова
const LAST=[[-30,-7],[-24,7],[-18,-7.1],[-13,7.1],[-9,-7],[-36,7.4],[-5,7],[-20,7.3],[6,7.4],[-44,-8],[-26,-7.2],[-50,8],[-2,-7.1],[4,-7.2]];
D.toEnd=()=>{let n=0;T.forEach((t,i)=>{if(t.k===2)n++});T.forEach((t,i)=>{const own_=D.on?t.k===2||n<4&&/Корова|Мужик|Лыжник/.test(t.a):!!t.fk;if(!own_)return;const s=FIN+LAST[i][0],u=LAST[i][1];
  if(t.cop){dps.cs=s;dps.cu=u;dps.an.mode='wave';dps.cop.visible=true;put(dps2,s+6,u+1,1,0);dps2.park=dps2.keep=true;dps2.turn=.5;rail(dps2,0);show(dps2,0)}
  else if(t.six!==undefined){const c=six[t.six];put(c,s,u,1,0);c.park=c.keep=c.lit=true;c.turn=u>0?-.5:.5;c.g.userData.lights(true);rail(c,0);show(c,0)}
  else{const g=t.fk.g;unhang(g);g.visible=true;g.far=300;g.position.set(cx(s)+u,base(s,u),s);g.rotation.y=Math.atan2(-u,-9);t.fk.s=s;hang(g,s);t.fk.an.mode=/оров/.test(t.a)?'stand':'wave'}});
  if(Rx&&Rx.home&&rex.visible)place(FIN+47,9.6,-2.1)};
D.tall=()=>lerp(.62,1.3,D.got/D.all)*(1+.10*Math.sin(Math.min(1,D.rise)*Math.PI));D.far=()=>lerp(.82,1.12,D.got/D.all);
D.calm=()=>{beams.on=0;hideBeams();if(Z)Z.fire=Math.max(Z.fire,4)};D.hello=()=>say('Подвези Снегурочку','Дед ждёт её у границы',3.2);

// --- общий шаг
let lastHud='',hudT=0;
D.step=(dt,play)=>{if(!D.on)return;{lf=clamp(lf+(NOTES.on?dt:-dt)/1.6,0,1);D.lift=sst(0,1,lf)}hurt=Math.max(0,hurt-dt*14);if(prime&&D.st)unprime();cool-=dt;if(state==='menu'||state==='load')return;if(D.st>0)ts+=dt;stepDed(dt);if(D.st>0&&ts>1.6&&D.st<3&&!window.ZAV)me('demo2');stepBoxes(dt);stepMarks(dt);stepScar(dt);if(state==='end'&&D.st===2){hideBeams();beams.on=0;gust(0);storm.u.fl.value=0;if(NOTES.on)NOTES.reset();EPIC.quiet()}else{EPIC.step(dt,play);stepYear(dt,play)}if(D.st===3&&Rx&&Rx.st!=='gone')stepRex(dt,play);stepGuests(dt);if(PARTY.st===2&&PARTY.out>4&&D.got>=12&&!told.demo6&&!told.demo6b)me(D.got<D.all?'demo6b':'demo6');
  if(PARTY.on)lastHud='';if(play&&!INTRO.on&&!PARTY.on&&(hudT-=dt)<0){hudT=.1;const e=$('party'),n=D.now,a=D.st?'Подарки: '+D.got+' из '+D.all+(D.st<3&&!NOTES.on?HELP.hud():''):'',F=beams,b=F.on===1&&Math.abs(F.u-ps_u())<2?(F.u<0?'Лазер! Уходи влево':'Лазер! Уходи вправо'):NY.mrun>0&&!n?'Мандарины: '+NY.mand:n&&!NOTES.on?(side_(n)>0?'◀ ':'')+(TC_()?'Кидай':'X, кидай')+(side_(n)<0?' ▶':''):hintT>0?hint_:NOTES.on?'Очки: '+num(NOTES.score):D.st===2?EPIC.hud()||(EPIC.st>6?'По огонькам':'')||'Старый год: '+Math.round(Z.gap)+' м'+(Z.gap<25?', жми':''):D.st===3?'На площадь':'',k=a+'|'+b+(dps.st==='chase');if(k!==lastHud){lastHud=k;e.hidden=!a||dps.st==='chase';e.children[0].textContent=a;e.children[1].textContent=b}COMBO.gift(D.st>0&&D.st<3,n?side_(n):0)}else if(PARTY.on)COMBO.gift(false,0)};
// взгляд назад в начале погони: время почти стоит, камера смотрит на того, кто сзади
D.slow=dt=>{if(!D.on||state!=='play')return 1;if(look>0){look-=dt;yaw=lerp(yaw,Math.PI-.25,1-Math.exp(-dt*9));pitch=lerp(pitch,-.12,1-Math.exp(-dt*6));dragT=0;if(look<=0){yaw=0;pitch=0;camA=null;dragT=9}slow_=.22}else slow_=Math.min(1,slow_+dt*2.5);return Math.min(slow_,EPIC.slow(dt))};
// в демке один удар снимает не больше 30: праздник не должен кончаться первым же лобовым
let hurt=0;D.soft=k=>{if(!D.on)return k;k=Math.min(k*.75,Math.max(0,30-hurt));hurt+=k;return k};
D.light=()=>{SUPER.light();if(prime&&seen)unprime();if(D.on&&D.st===2&&Z)sc.fog.density*=1+1.1*clamp(1-Z.gap/40,0,1)};
D.end=k=>{if(!D.on)return null;const n=D.got;return k==='party'||k==='border'?n>=D.all?['Всех собрал','Пятнадцать гостей и один Дед Мороз. Он\u00a0за\u00a0пятерых.']:n>=12?['Почти всех собрал','Остальные передали, что сами дойдут. К Рождеству.']:n>=6?['Гости есть','Пирогов хватило. Мимо кого проехал, тем оставили.']:['Тихий праздник','Зато подарков ещё полный мешок. Дед Мороз говорит, бывало и хуже.']:k==='broke'&&D.st===2?['Старый год догнал','Кочка осталась в прошлом. Там ей, честно говоря, привычно.']:null};
D.rows=()=>D.on?[['Подарков',D.got+' из '+D.all],...(NOTES.on&&NOTES.all?[['Поймал нот',NOTES.hits+' из '+NOTES.all]]:D.na?[['Поймал нот',D.nh+' из '+D.na]]:[]),...((NOTES.on?NOTES.best:D.nb)>1?[['Лучшее комбо',NOTES.on?NOTES.best:D.nb],['Очки за ноты',num(NOTES.on?NOTES.score:D.np)]]:[]),...((NOTES.on?NOTES.sup:D.ns)>.5?[['Супер-рейв',Math.round(NOTES.on?NOTES.sup:D.ns)+' с']]:[]),...(D.lost?[['Осталось в прошлом',D.lost]]:[]),...HELP.rows()]:[];
D._={T,feed,get told(){return told},get Z(){return Z},get Rx(){return Rx},get beams(){return beams},get ded(){return ded},get rex(){return rex},get zil(){return zil},get storm(){return storm},reach,gap,side_,live};
D._.tone=tone;D._.roar=roar;
return D})();
