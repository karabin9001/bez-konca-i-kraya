// Дороги демки: откуда продолжить после смерти, починка перед мостом и цена объездов. window.ROADS
// Первое поле: слева трамплины, справа мандарины и варежка с чудом. Второе: полем погоня вязнет, дорогой бежит динозавр, и он потом поможет.
window.ROADS=(()=>{
const W={rr:0,cp:null,next:null,_:{}},FS=215,V0=14;
// участки: откуда продолжаем, что сказать на экране поражения и что сказать при старте
const SEC=[{s:8,k:0,q:'Начнёшь с саней, тут недалеко'},
 {s:FS,k:1,q:'Продолжишь с поля, у фур',m:['Снова у фур','Они за это время не помирились']},
 {s:930,k:1.5,w:70,q:'Продолжишь с деревни',m:['Снова деревня','Бабушки уже всё обсудили']},
 {s:1392,k:1.6,w:70,q:'Продолжишь у поста',m:['Снова у поста','Лаптев тебя уже где-то видел']},
 {s:1592,k:2,q:'Продолжишь с погони',m:['Ещё раз','Старый год тоже отдохнул']},
 {s:3032,k:3,q:'Продолжишь с нот',m:['Ещё раз','Оркестр начинает сначала']},
 {s:3868,k:4,q:'Продолжишь с площади',m:['Снова площадь','Ёлка горит, шестёрки ждут']},
 {s:4100,k:5,q:'Продолжишь от моста',m:['Снова у моста','За ночь его не достроили']}];
let sc,n=1,fixed=0,later=null,G,G2,sign,signA=0,arrowK=0,mit,mitT=0,mitOn=0,row=0,trail=[],eat0=0,ate=0,told={},cap=0,j0=0,inPole=0,rx=null,tv=null,used=0,cont=null,anew=null;
const P=new V3(),A=new V3(),B=new V3(),C=new V3(),quiet=()=>msgT<=.3&&!TEACH.on;

// ================= СНИМОК УЧАСТКА
const rexOk=()=>{const r=DEMO._.Rx;return !!r&&(r.st==='fed'||!!r.home)};
function save_(i){const c=car,D=DEMO;W.cp={i,s:SEC[i].s,hp:c.hp,lock:c.lock,low:c.low,time,tele:{...tele},off:c.cargo.map(o=>o.parent!==c.g),dogs:dogs.filter(d=>d.st==='roof').map(d=>d.slot),roof:roofDogs,
  d:{got:D.got,lost:D.lost,left:D.left,miss:D.miss,nh:D.nh,na:D.na,nb:D.nb,ns:D.ns,np:D.np,jumped:D.jumped,rise:D.rise},t:D._.T.map(t=>[t.k,t.gone]),told:{...D._.told},rex:rexOk(),duel:DUELO.all,
  help:[HELP.n,HELP.used],nitro:[NITRO.charge,NITRO.used],pole:{jumps:POLE.jumps,best:POLE.best,heaps:POLE.heaps},field:{seen:FIELD.seen,dodge:FIELD.dodge,hits:FIELD.hits,helped:FIELD.helped},
  ny:{mand:NY.mand,snowmen:NY.snowmen,tree:NY.tree},party:{st:PARTY.st,score:PARTY.score,best:PARTY.best,hits:PARTY.hits,done:PARTY.done,seen:PARTY.seen,t:PARTY.t},teach:{...TEACH.done},called:TRIAL.called,fixed,used,said:{...told},pit:window.PIT&&PIT.snap()}}
// готов ли снимок: внучка в машине, подарок не в полёте, погоня и площадь в нужном состоянии
const ready=(i,D=DEMO)=>{i=SEC[i].k;return!(i>1&&i<2&&(TEACH.busy||HELP.fly>0||NY.mrun>0))&&D.k>=1&&!D._.T.some(t=>t.fly)&&(i<3?D.st===1:i===3?D.st===2&&!EPIC.auto:i===4?D.st===3:D.st===3&&!PARTY.on&&D._.ded.parent===car.g)&&(!window.PIT||PIT.ok(i))};
// заезд уже собран с нуля: переносим Кочку и возвращаем счёт
function load_(c){const D=DEMO,s=c.s,k=SEC[c.i].k,y=roadYaw(s);placeCar(s);car.v.set(Math.sin(y)*V0,0,Math.cos(y)*V0);car.lock=c.lock;car.low=c.low;gears();resetDogs(scene,s);resetPost(s);snapWeather(s);resetDrift(s);
  // пассажирка уже за окном, начало с санями позади
  const d=D._.ded;car.g.add(d);d.userData.grabK=0;RIDE.reset();RIDE.b=3;RIDE.o=1;d.visible=true;D.sack.visible=true;D.st=1;D.k=1;
  if(k>1.5)NY.reset(3600);if(k>1)FURY.convoys.forEach((v,i)=>{if(k>1.5||i<2)v.st=2});
  if(k>1||c.d.got)CALM.off();
  // после битвы Старый год просто идёт следом: приметы и взгляд назад второй раз не нужны
  if(k>2){D._.T.forEach((t,i)=>{t.k=c.t[i][0]});/* иначе всех позади сочтёт пропущенными */const p=EPIC.pre;EPIC.pre=()=>true;D.step(1/60,true);EPIC.pre=p;const Z=D._.Z,r=D._.Rx;if(k>3&&Z)Z.out=4;
    if(c.rex&&r){r.st='fed';r.f=9;r.t=0;r.sd=1;r.u=7.2;r.v=V0;r.s=k>4?PZ0+51:s+13;const x=D._.rex;x.visible=true;x.userData.gift(true);x.userData.hat(true)}}
  Object.assign(D,c.d);D._.T.forEach((t,i)=>{[t.k,t.gone]=c.t[i];t.t=0});Object.assign(D._.told,c.told);D.sack.userData.fill(1-D.got/D.all*.8);
  [HELP.n,HELP.used]=c.help;HELP.seed(D.got+D.lost);Object.assign(POLE,c.pole);Object.assign(FIELD,c.field);Object.assign(PARTY,c.party);Object.assign(TEACH.done,c.teach);TRIAL.called=c.called;
  NY.mand=c.ny.mand;NY.snowmen=c.ny.snowmen;if(c.ny.tree){NY.tree=c.ny.tree;NY.treeTold=1;if(c.ny.tree===1){const r=car.g.children.find(o=>o.userData.name==='tree');if(r)r.visible=true}}
  car.cargo.forEach((o,i)=>{if(c.off[i]&&o.parent)o.parent.remove(o)});c.dogs.forEach((k,i)=>{const d=dogs[i],o=car.cargo[k]&&car.cargo[k].userData.home;if(!o)return;d.st='roof';d.slot=k;car.g.add(d.g);d.g.visible=true;d.g.position.set(o.x,1.165,o.z);d.g.rotation.set(0,i,0)});roofDogs=c.roof;
  time=c.time;tele={...c.tele};car.hp=Math.max(70,c.hp);hpUI();fixed=c.fixed;used=c.used;DUELO.all=c.duel;told={...c.said};later=c;n=c.i+1;/* слова про сломанные сани сказаны в начале сборки заезда */VOX_.reset();MSG.clear();say(...SEC[c.i].m,2.4);sfx('jingle',.7)}
W.begin=c=>{n=1;fixed=used=inPole=cap=j0=ate=0;row=0;told={};later=null;rx=null;W.next=null;DEMO.cap=0;mitOn=1;arrowK=0;signA=0;if(tv)tv.visible=false;if(sign)sign.rotation.set(0,sign.userData.y,0);W.cp=c;if(c)load_(c)};
W.end=k=>{const o=DEMO.on&&(k==='broke'||k==='caught'),c=o?W.cp:null;W.next=c;if(!cont)return;cont.hidden=!o;anew.hidden=!c;$('plz2').hidden=!!c;
  if(o)cont.textContent=SEC[c?c.i:0].q+(c&&c.d.got?'. Подарков в зачёте: '+c.d.got:'')};

// ================= ПОЧИНКА ПЕРЕД МОСТОМ
W.patch=()=>{fixed=1};function repair(){if(window.PIT||fixed||!DEMO.on||DEMO.st!==3||PARTY.on||dead)return;const s=car.pos.z;if(s<PZ1+52||s>TRA-20||!quiet()&&s<PZ1+76)return;fixed=1;const h=car.hp;car.hp=Math.max(70,Math.min(100,h+35));mend();hpUI();NY.cheer(2.4);NY.pop(.35,.7,1,.7);sfx('chimes',.6);sfx('clunk',.7);
  const p=car.pos;for(let i=0;i<46;i++)emit(p.x+(RND()-.5)*2,p.y+RND()*1.2,p.z+(RND()-.5)*3,(RND()-.5)*5+car.v.x,1+RND()*3.4,(RND()-.5)*5+car.v.z,.62,.84,1.1,.75,.08+RND()*.16,1.1,3,.5);say('Дед Мороз',h<98?'Подлатал на дорожку. Дорожки, правда, нет':'Осмотрел издалека. Не отвалилось',2.8)}

// ================= ПЕРВОЕ ПОЛЕ: СПРАВА ВКУСНО
// дорожка по целине: плавно гуляет между сугробами, у красной лампочки обрывается
const PTS=[[326,-24],[340,-33],[356,-39.6],[378,-43],[399,-42.6],[421,-44.6],[443,-43.6],[465,-45.6],[488,-44.4],[511,-46],[534,-45.4],[548,-47.6],[572,-46],[590,-45.4],[612,-46],[630,-41.5],[648,-37.5],[664,-33]],GAP=[545,569],MS=607;
const trU=s=>{let i=0;while(i<PTS.length-2&&PTS[i+1][0]<s)i++;const a=PTS[i],b=PTS[i+1];return lerp(a[1],b[1],sst(a[0],b[0],s))};
function tasty(dt,ps){if(!FIELD.on||ps<150||ps>FZ.b+30)return;const pu=ps_u();
  while(row<trail.length&&trail[row][0]<ps+190){const[s,u]=trail[row++];if(s>ps-20)NY.lay(s,u)}
  if(NY.mand>eat0&&ps>300&&ps<700){ate+=NY.mand-eat0;NY.mrun=1.6}else if(NY.mrun>0&&ps<720)NY.mrun=Math.max(0,NY.mrun-dt);eat0=NY.mand;
  // намёк, не ответ
  if(!told.red&&ps>496&&ps<536&&pu<-34&&!NEON.found&&msgT<=.3){told.red=1;say('Снегурочка','Там что-то красненькое. Или кажется',2.2)}
  if(!told.sum&&ate>12&&ps>676){if(quiet()){told.sum=1;say(ate+' '+plural(ate,'мандарин','мандарина','мандаринов'),'Дольше, зато с витаминами',2.2);NITRO.add(Math.min(1,ate/70),'витамины')}else if(ps>716){told.sum=1;NITRO.add(Math.min(1,ate/70),'витамины')/* слова не влезли, награда всё равно твоя */}}
  // варежка: одно запасное чудо
  mit.visible=mitOn>0;if(!mit.visible)return;mitT+=dt;const u=trU(MS),x=cx(MS)+u,y=height(x,MS)+1.05+.16*Math.sin(mitT*2.4);mit.position.set(x,y,MS);mit.children[0].rotation.y=mitT*1.7;mit.children[1].material.opacity=.75+.2*Math.sin(mitT*4);mitL.off=false;
  if(mitOn===1&&Math.abs(MS-ps)<3.2&&Math.abs(u-pu)<2.7&&car.pos.y-y<2.4&&!dead){mitOn=0;mit.visible=false;mitL.off=true;sfx('chimes',.7);NY.pop(.35,.7,1,.6);for(let i=0;i<40;i++)emit(x,y,MS,(RND()-.5)*7+car.v.x*.6,1+RND()*5,(RND()-.5)*7+car.v.z*.6,.5,.85,1.2,.9,.06+RND()*.12,1.2,5,.4);
    if(HELP.n<3){HELP.n++;say('Дедова варежка','А в ней чудо. Гудни, когда прижмёт',2.6)}else{NITRO.add(1,'варежка');say('Дедова варежка','Чудеса не влезли, взяли нитро',2.6)}}}
const mitL={x:0,y:0,z:-999,c:[.45,.8,1],i:2.2,ny:1,off:true};
function stepSign(dt,ps){sign.visible=FIELD.on&&ps>150&&ps<430;if(!sign.visible)return;const p=sign.position;if(!signA&&Math.abs(p.z-ps)<2.4&&Math.abs(p.x-car.pos.x)<1.3){signA=.01;sfx('clunk',.8)}if(signA>0&&signA<1){signA=Math.min(1,signA+dt*3);sign.rotation.set(1.5*signA*signA,sign.userData.y,0,'YXZ')}}

// ================= ВТОРОЙ ОБЪЕЗД
const Q2=POLES[1];
function detour(dt,ps){const D=DEMO,Z=D._.Z;G2.visible=DEMO.on&&ps>1380&&ps<1730;
  // стрелка загорается, когда с шестёркой уже разобрались
  if(G2.visible){const t=D._.T.find(t=>t.six===0),go=ps>1537||ps>1500&&t&&t.k>0&&!t.fly;if(go&&!told.arr){told.arr=1;sfx('chime',.6)}arrowK+=((told.arr?1:0)-arrowK)*Math.min(1,dt*5);G2.children[0].visible=arrowK>.02;arL.off=!(arrowK>.1)}else arL.off=true;
  if(D.st!==2||!Z)return;
  if(EPIC.st===3&&POLE.k>.3&&ps>Q2.a+20){if(!inPole){inPole=1;j0=POLE.jumps}D.cap=170;if(Z.gap>74&&!told.mud&&POLE.jumps>j0-(ps>1850)&&msgT<=.3){told.mud=1;say('Старый год увяз','Ищет, где у снега ступеньки',2.2)}}
  else if(D.cap&&Z.gap<62&&EPIC.st!==3)D.cap=0}
// динозавр ловит телевизор и возвращает отправителю. Один раз за заезд
function friend(dt,ps){const D=DEMO,r=D._.Rx,x=D._.rex,Z=D._.Z;
  if(!rx){const c=EPIC._.cur;if(used||!r||r.st!=='fed'||!Z||!c||c.k!=='lob'||dead)return;const j=EPIC._.junk.find(j=>j.on&&j.tv&&!j.land&&j.t>.3&&j.t<1);if(!j)return;
    used=1;if(!tv){tv=new THREE.Group();tv.add(j.g.children[0].clone(),j.g.children[1].clone());tv.visible=false;sc.add(tv)}rx={t:0,j,u0:x.position.x-cx(x.position.z),d:x.position.z-ps,ph:0};roarr(.7)}
  const q=rx,v=Math.max(8,car.speed),t=q.t+=dt,sd=Math.sign(r.u)||1;if(D.st!==2||!Z||dead){rx=null;tv.visible=false;return}
  // прыжок наперерез (0..0,55), в зубах (до 1,25), бросок назад (до 1,75), телевизор летит до 2,6
  const k=sst(0,.55,t),b=sst(1.35,2.1,t),dz=lerp(lerp(q.d,12.5,k),13,b),uu=lerp(lerp(q.u0,1.1*sd,k),r.u,b),hop=t<.95?Math.sin(clamp(t/.95,0,1)*Math.PI)*3.1:0,s=ps+dz,xx=cx(s)+uu,w=t>1.05&&t<2?Math.sin(sst(1.05,2,t)*Math.PI)*2.6*sd:0;
  x.position.set(xx,base(s,uu)+hop,s);x.rotation.set(-.22*Math.sin(clamp(t/.95,0,1)*Math.PI),roadYaw(s)+w,0);x.userData.gift(false);r.f=Math.max(.45,Math.min(r.f,1));
  if(q.ph===0&&t>.45){q.ph=1;q.j.s=ps-20;/* свой шаг его сам уберёт вместе с меткой */q.j.g.visible=false;tv.visible=true;sfx('clunk',1);sfx('chime',.7);say('Динозавр поймал телевизор','Канал ему не понравился',2)}
  if(q.ph>0){x.userData.mouth(A);if(t<1.42){tv.position.copy(A);tv.position.y-=.35;tv.rotation.set(0,x.rotation.y,.12*Math.sin(t*30));C.copy(tv.position)}
    else{if(q.ph===1){q.ph=2;roarr(1);sfx('whistle',.5)}const e=clamp((t-1.42)/1.05,0,1);B.set(cx(ps-46),base(ps-46,0)+9,ps-46);tv.position.lerpVectors(C,B,e);tv.position.y+=Math.sin(e*Math.PI)*9;tv.rotation.set(-t*9,t*5,0);if(RND()<.7)emit(tv.position.x,tv.position.y,tv.position.z,0,.5,car.v.z*.3,.7,.8,1,.5,.2,.8,2,.6);
      if(e>=1){tv.visible=false;Z.z-=24;D.cap=Math.max(D.cap||0,120);roarr(.9);sfx('crash',.8);sfx('glass',.7);NY.pop(1,.8,.5,.5);NY.star(B.x,B.y+6,B.z,60,16,1.2);if(!calm)shake=Math.min(.2,shake+.1);say('Возврат отправителю','Старый год поймал телевизор лбом',2.4);rx=null}}}}
const roarr=k=>DEMO._.roar&&DEMO._.roar(k);
let arL;

// ================= СБОРКА
function build(scene){sc=scene;G=new THREE.Group();G2=new THREE.Group();sc.add(G,G2);
  for(let s=326;s<666;s+=2.9){if(s>GAP[0]&&s<GAP[1]||Math.abs(s-MS)<4)continue;trail.push([s,trU(s)+.12*Math.sin(s*9)])}
  // последние перед обрывом скатились к красному огоньку
  trail.push([546.5,-48.1],[549,-48.9]);trail.sort((a,b)=>a[0]-b[0]);
  // развилка: столб с двумя досками
  {const t=canvasTex(512,256,(g,w,h)=>{g.clearRect(0,0,w,h);const T=(q,y,c,f,dir)=>{g.fillStyle=c;g.beginPath();if(dir<0){g.moveTo(70,y);g.lineTo(w-6,y);g.lineTo(w-6,y+112);g.lineTo(70,y+112);g.lineTo(6,y+56)}else{g.moveTo(6,y);g.lineTo(w-70,y);g.lineTo(w-6,y+56);g.lineTo(w-70,y+112);g.lineTo(6,y+112)}g.closePath();g.fill();g.lineWidth=7;g.strokeStyle=f;g.stroke();g.fillStyle=f;g.font='900 92px "Sofia Sans Extra Condensed","Arial Narrow",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(q,w/2+(dir<0?20:-20),y+60)};T('БЫСТРО',8,'#123a5c','#d9d2bd',-1);T('ВКУСНО',134,'#8a3f06','#e6d9b8',1)});
   const m=std({map:t,alphaTest:.5,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.42,roughness:.8,snow:0,side:THREE.DoubleSide}),s=349,u=-31.4;sign=new THREE.Group();const f=new THREE.Mesh(new THREE.PlaneGeometry(3.6,1.8).rotateY(Math.PI).translate(0,2.5,-.08),m),st=new THREE.Mesh(new THREE.CylinderGeometry(.06,.08,3.9,7).translate(0,1.5,0),std({color:0x5a4630,roughness:.9}));st.castShadow=true;sign.add(f,st);sign.position.set(cx(s)+u,base(s,u),s);sign.userData.y=roadYaw(s)-.32;sign.rotation.set(0,sign.userData.y,0);G.add(sign)}
  // варежка: красная, с белой опушкой, и холодное сияние вокруг
  {const smt=(...a)=>SCULPT.mt(...a),R_=smt('#b3151b',.9,.02),Wh=smt('#eef2f5',.95,.03),q=SCULPT.shape();q.ell([0,.46,0],[.30,.34,.17],R_,0).ell([0,.70,0],[.25,.24,.15],R_,.10).cap([.20,.34,0],[.42,.62,0],.12,.10,R_,.06).ring([0,.12,0],.20,.31,.10,Wh,.03,[0,0,0]);const g=SCULPT.mesh(q,[-.42,-.08,-.36,.62,1.02,.36],.03,{ao:.05}),o=new THREE.Mesh(g,SCULPT.material);o.position.y=-.45;const h=new THREE.Group();h.add(o);h.scale.setScalar(2.2);
   const cv=canvasTex(128,128,(g,w)=>{const q=g.createRadialGradient(64,64,1,64,64,63);q.addColorStop(0,'#9fd4ff');q.addColorStop(.3,'#2f6fb0');q.addColorStop(.65,'#0b2138');q.addColorStop(1,'#000');g.fillStyle=q;g.fillRect(0,0,w,w)}),sp=new THREE.Sprite(new THREE.SpriteMaterial({map:cv,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false,toneMapped:false}));sp.scale.setScalar(6.5);sp.material.color.setRGB(3.2,3.2,3.2);mit=new THREE.Group();mit.add(h,sp);mit.visible=false;sc.add(mit);const u=trU(MS);mitL.x=cx(MS)+u;mitL.y=base(MS,u)+2.4;mitL.z=MS;LAMPS.push(mitL)}
  // стрелка из лампочек у второго объезда, такая же, как над валом
  {const p=[],c=[],h=[],w=[],ar=[],S=1618,U0=-5.8,y0=base(S,-6)+7.6;for(let i=0;i<=16;i++)for(const r of[-.5,.5])ar.push([6.4-i*.70,r]);for(let i=0;i<=6;i++)for(const q of i?[-1,1]:[1])ar.push([-8.6+i*.62,q*i*.62]);
   for(const[a,b]of ar){const ss=S-a*.3;p.push(cx(S)+U0+a*.85,y0+b*1.1,ss);c.push(1,.62,.10);h.push(-a*.42,3)}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('c',new THREE.Float32BufferAttribute(c,3));g.setAttribute('ph',new THREE.Float32BufferAttribute(h,2));const o=new THREE.Points(g,FIELD.bm);o.frustumCulled=false;o.renderOrder=4;o.visible=false;
   const X=cx(S)+U0-2.6,yb=base(S,U0-2.6),bx=(a,b,d,x,y,z)=>new THREE.BoxGeometry(a,b,d).translate(x,y,z),f=new THREE.Mesh(merge([bx(.16,y0-yb+1.6,.16,X,(y0+yb)/2-.2,S+.2),bx(11,.10,.10,X+2.9,y0+.75,S+.2),bx(11,.10,.10,X+2.9,y0-.75,S+.2)]),std({color:0x5a4630,roughness:.9}));f.castShadow=true;G2.add(o,f);solids.push({x:X,z:S+.2,r:.12,k:'post',ny:1});LAMPS.push(arL={x:X,y:y0-.8,z:S-3,c:[1,.62,.22],i:2.6,ny:1,off:true})}
  // экран поражения: откуда продолжишь
  cont=document.createElement('p');cont.id='cont';cont.hidden=true;{const e=document.createElement('style');e.textContent='#cont{margin:0;font-weight:700;color:#ffc861}@media(max-height:480px) and (min-width:621px){#end #cont{position:fixed;right:calc(16px + var(--sr));bottom:calc(134px + var(--sb));max-width:330px;padding:5px 10px;border-radius:8px;background:rgba(12,20,21,.86)}}';document.head.append(e)}$('again').before(cont);anew=document.createElement('button');anew.id='anew';anew.hidden=true;anew.textContent='Начать сначала';anew.onclick=()=>begin();$('plz2').before(anew);
  // R не добивает нигде: помечаем удар от возврата
  {const k=act.KeyR;act.KeyR=()=>{W.rr=1;try{k()}finally{W.rr=0}}}
  {const p=EPIC.pace;EPIC.pace=(v,g)=>EPIC.st===3&&POLE.k>.3&&car.pos.z>Q2.a+20?clamp(v*.55+3,5,14.5):p(v,g)}}
W.step=(dt,play)=>{if(state==='menu'||!DEMO.on){if(mit){mit.visible=sign.visible=G2.visible=false;mitL.off=arL.off=true}return}const ps=car.pos.z;
  // нитро заводится первым кадром заезда, возвращаем его после
  if(later&&(later.w=(later.w||0)+1)>2){NITRO.charge=later.nitro[0];NITRO.used=later.nitro[1];later.w=0;later=null}
  stepSign(dt,ps);if(!play)return;tasty(dt,ps);detour(dt,ps);friend(dt,ps);repair();
  if(!dead)for(let i=SEC.length-1;i>=n;i--)if(ps>=SEC[i].s){if(ps<SEC[i].s+(SEC[i].w||260)&&ready(i)&&(SEC[i].k<5||fixed)){save_(i);n=i+1}break}};
{const b=POLE.build,p=POLE.step;POLE.build=async s=>{await b(s);window.ZAST&&await ZAST.mig();build(s)};POLE.step=(dt,play)=>{p(dt,play);W.step(dt,play)}}
W._={get n(){return n},get rx(){return rx},SEC,trail,trU,MS,get mit(){return mit},get told(){return told},get used(){return used},get ate(){return ate}};
return W})();
