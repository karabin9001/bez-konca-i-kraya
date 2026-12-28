// Завязка на дороге: разговор у саней (зачем подарки) и наезд камеры на фуры, перекрывшие дорогу, ровно под удар музыки. window.ZAV
// Время саней и подарков не меняется. Разговор пропускает любая клавиша, во втором заезде он в одну фразу. Записи голоса подхватятся сами: zav1, zav3, zav5 (водитель), ny-zav-1.. (Снегурочка).
window.ZAV=(()=>{
const Z={on:0,hold:false,girl:null,look:0,arm:0,hp:0,hr:0,shot:'',fury:0,hit:false,told:false,plan:false};
const HER=['Сани встали, а люди у дороги ждут подарки!','Кто до курантов без подарка, застрянет в старом году!','Командуй, когда кидать!','Опять сани встали. Люди ждут, поехали!'];RADIO.keys('ny-zav',HER,'sneg');
const BAG='Ничего, я не обидчивая. Мешок только тяжёлый';// уже записана (ny-sneg-02)
// w: кто, key: запись, s: кадр, act: жест, b: на какой секунде бежать к машине
const L1=[{w:'me',key:'zav1',t:'Снегурочка? Настоящая?',s:'him'},{w:'sneg',t:HER[0],s:'her',act:'road',mood:'warm'},{w:'me',key:'zav3',t:'А завтра нельзя?',s:'side'},{w:'sneg',t:HER[1],s:'near',act:'warn',mood:'alarm'},{w:'me',key:'zav5',t:'Садись. Я рулю, ты кидаешь.',s:'jump',b:0}],
 L2=[{w:'sneg',t:HER[3],s:'her',act:'call',mood:'joy',b:1.3}],NAME={me:'Водитель',sneg:'Снегурочка'},rd=t=>.5+t.length/13;// 13 знаков в секунду и полсекунды сверху
let wp=null,raw=.016,L=[],i=-1,k=0,T=0,wait=0,all=0,pass=0,w_=1,go=0,last=0,back=0,BK=.7,cut=0,inner=0,key_=null,el,cap,sw=0,cab=0;
const P=new V3(),A=new V3(),B=new V3(),C=new V3(),G=new V3(),FP=new V3(),FA=new V3(),Q1=new THREE.Quaternion(),D_=()=>DEMO._.ded,por=()=>innerHeight>innerWidth,live=()=>STORY._.vm==='win';
{const s=document.createElement('style');s.textContent=`#zav{position:fixed;inset:0;z-index:5;pointer-events:none;overflow:hidden;visibility:hidden}#zav i{position:absolute;left:0;right:0;height:9vh;background:#05080a;transition:transform .3s}#zav i:first-child{top:0;transform:translateY(-100%)}#zav i:nth-child(2){bottom:0;transform:translateY(100%)}#zav:is(.on,.fur){visibility:visible}#zav:is(.on,.fur) i{transform:none}
#zav::before{content:"";position:absolute;left:0;right:0;bottom:9vh;height:24vh;background:linear-gradient(0deg,rgba(5,8,10,.82),rgba(5,8,10,.55) 45%,rgba(5,8,10,0));opacity:0;transition:opacity .25s}#zav.on::before{opacity:1}
#zav p{position:absolute;left:50%;bottom:calc(10.5vh + var(--sb));transform:translateX(-50%);width:min(760px,88vw);margin:0;text-align:center;text-wrap:balance;font:600 clamp(20px,2.7vw,30px)/1.28 "Sofia Sans",system-ui,sans-serif;text-shadow:0 2px 10px #000}#zav p b{display:block;font-size:.66em;line-height:1.5;color:var(--egg)}#zav p.sneg b{color:#9fd4ff}
#zav button{display:none;position:absolute;right:calc(16px + var(--sr));bottom:calc(max(0px,(9vh - 44px)/2) + var(--sb));pointer-events:auto;background:#1b2729;font-size:15px}#zav.on button{display:block}
body.zav :is(#top,#dash,#radio,#msg,#note,#touch,#party,#chase,#sub,#phone){visibility:hidden!important}body:has(#pause:not([hidden])) #zav{visibility:hidden}
body.zavf :is(#top,#dash,#radio,#note,#party,#sub,#touch){visibility:hidden!important}html body.zavm:not(.epic,.clash) #msg{top:16vh!important}body.zavm #msg b.big{font-size:clamp(38px,6.2vw,78px)!important;line-height:.95;text-shadow:0 3px 22px rgba(4,8,14,.9)}body.zavm #msg span{font-size:clamp(20px,2.6vw,33px)!important;font-weight:700;margin-top:8px;text-shadow:0 2px 12px rgba(4,8,14,.95)}
@media(max-width:620px){html body.zavm:not(.epic,.clash) #msg{top:19vh!important}}`;document.head.append(s);
 el=document.createElement('div');el.id='zav';el.innerHTML='<i></i><i></i><p role="status"></p><button type="button">Пропустить</button>';document.getElementById('pause').before(el);cap=el.children[2]}

// ================= РАЗГОВОР
const lamp=on=>{if(!key_&&on)LAMPS.push(key_={x:0,y:0,z:-999,c:[1,.80,.62],i:1.1,ny:1});if(key_){key_.off=!on;if(!on)key_.z=-999}};
const cls=b=>{el.classList.toggle('on',b);if(!b)cap.textContent='';document.body.classList.toggle('zav',b)};
const mute=()=>{VOX_.reset();const u=D_()&&D_().userData;if(u)u.mood=null};
function next(){mute();if(++i>=L.length){done();return}const n=L[i];k=0;T=rd(n.t);cut=0;
 cap.className=n.w;cap.textContent='';{const b=document.createElement('b');b.textContent=NAME[n.w];cap.append(b,n.t)}
 if(n.w==='me'){STORY.line(n.key,n.t);const s=$('sub');if(s.classList.contains('on')){const b=document.createElement('b');b.textContent='Водитель ';s.textContent='';s.append(b,n.t);s.classList.add('vo')}}
 else{D_().userData.mood=n.mood;RADIO.say(n.t,'sneg');if(RADIO.speaking!=='sneg')SNEG.talk(n.t,Math.max(.8,T-.6))}}
const voice=()=>RADIO.speaking==='sneg'||!!(STORY._.cur&&STORY._.cur.k&&STORY._.cur.k.src);
// из салона водителя не видно (только руки): на время разговора смотрим снаружи, потом вид возвращается
const seat=b=>{if(b&&camMode===2){cab=1;camMode=1}else if(!b&&cab){cab=0;camMode=2}};
const wip=b=>{/* по лицу водителя дворники не ездят */if(b){if(wp===null){wp=car.wipe;car.wipe=false}}else if(wp!==null){car.wipe=wp;wp=null}};
function start(p){seat(1);wip(1);Z.on=1;Z.hold=true;pass=p;i=-1;k=T=wait=all=go=last=0;w_=1;L=store.zav?L2:p?[L1[0],L1[1],L1[4]]:L1;const v=Math.max(4,car.speed),S=L.reduce((a,n)=>a+rd(n.t),0);
 /* кто пролетел мимо: она уже на дверце, говорим в замедлении и кончаем раньше урока */if(p)w_=clamp((180-(10+v*1.4)-6-car.pos.z)/(v*S),.02,.14);
 lamp(true);yaw=pitch=0;if(MSG.clear)MSG.clear();cls(true);cap.textContent='';sh_='';from_();fly=cab||calm||pass||FP.lengthSq()>480?0:1;stand();if(!live()&&!fly)next()}
// внучка просится в машину: true, пока разговор её держит
Z.sled=p=>{if(go)return false;if(!Z.on){start(p);if(p)go=1}return !go};
function release(){if(!Z.hold)return;const near_=pass||sh_==='wide'||sh_==='jump';wip(0);Z.hold=false;Z.look=Z.arm=Z.hp=Z.hr=DRIVER.nod=0;lamp(false);cls(false);const v=Math.hypot(car.v.x,car.v.z);if(pass&&v<1)pass=0;back=cab||!near_?0:BK=pass?1:.7;/* с крупного плана у саней назад склейкой: полёт через всё поле и сквозь кузов тут и был */seat(0);from_();yaw=pitch=0;camA=null;dragT=9;}
function done(){release();Z.on=0;Z.girl=null;if(!last&&all){last=1;if(L!==L2&&!pass)store.zav=(store.zav||0)+1,save();/* последнее слово уже на ходу, если до урока успеваем */
  const g=146-car.pos.z,v=Math.max(9,car.speed);if(L===L1&&!TEACH.on){if(g/Math.max(14,v)>3)RADIO.say(BAG,'sneg');else if(g/v>1.6)RADIO.say(HER[2],'sneg')}}}
function skip(){if(!Z.on)return;all=0;mute();go=1;done()}
function stop(){seat(0);wip(0);if(Z.on)mute();Z.on=0;Z.hold=false;Z.girl=null;Z.look=Z.arm=Z.hp=Z.hr=DRIVER.nod=0;back=0;go=0;lamp(false);cls(false);el.classList.remove('fur');document.body.classList.remove('zavf')}
Z.drive=dt=>{const c=car;c.thr=0;c.hand=0;c.inp=0;if(pass){/* едет сама по своей полосе, пока время почти стоит */const v=Math.max(4,c.speed),w=roadYaw(c.pos.z+v*.3)-clamp((ps_u()+1.88)*.03,-.08,.08),e=Math.atan2(Math.sin(w-c.yaw),Math.cos(w-c.yaw));c.brk=0;c.thr=.35;c.steer=clamp(e*.6-c.w.y*.1,-.12,.12)}else{c.brk=1;c.rev=false;c.steer*=Math.exp(-dt*4)}};
const face=d=>{const y=Math.atan2(car.pos.x-d.position.x,car.pos.z-d.position.z),e=Math.atan2(Math.sin(y-d.rotation.y),Math.cos(y-d.rotation.y));d.rotation.y+=e*(1-Math.exp(-raw*6))};
function talk(play){if(!Z.on||!play)return;if(dead){stop();return}wait+=raw;const d=D_(),u=d.userData;
 if(i<0){/* Дед ещё говорит в телефоне: слушаем */face(d);Z.girl={mode:'wave',beat:U.t.value*1.6};if(live()&&wait<7||wait<fly+.45)return;if(RADIO.speaking==='dj')RADIO.hush();next();return}
 const n=L[i];k+=raw;all=1;{/* жест под фразу: подался к стеклу, развёл рукой, позвал в машину */const q=n.w==='me'?sst(.05,.4,k)*(1-sst(T-.35,T,k)):0,j=n.s==='jump',e=n.s==='side';Z.arm=e||j?q:0;Z.hp=q*(e?-.10:j?-.05:.10+.05*Math.sin(k*5));Z.hr=q*(e?.20:j?.08*Math.sin(k*8):-.12);DRIVER.nod=n.s==='him'?.16*q:0}Z.look=n.w==='me'&&i<L.length-1||n.w==='sneg'?-1.02:-.9;if(!Z.hold)Z.look=0;
 if(DEMO.st===0){face(d);Z.girl=n.w==='sneg'?{mode:'say',act:n.act,t:k,beat:U.t.value*2}:{mode:'say',act:'',t:k,beat:U.t.value*2};car.fin.uWn.value.x=Math.min(1,car.fin.uWn.value.x+raw*3)}
 if(n.b!==undefined&&k>=n.b)go=1;
 /* села: руль сразу у игрока, фраза договаривается обычным субтитром */if(!pass&&go&&DEMO.st>0&&DEMO.k>=1&&Z.hold)release();
 if(k>=T&&!(voice()&&k<T+4)&&!(n.b!==undefined&&!pass&&DEMO.k<1&&k<T+3))next()}

// кадры разговора: P — где камера, A — куда смотрит. Возвращает угол объектива
// Внучка всегда берётся в мире: на дверце её место считается в осях машины, и кадр, взявший его как есть, улетал к началу дороги (второй заезд)
const her=()=>D_().getWorldPosition(G);
// что стоит рядом, один раз на разговор; место камеры годится, если она ни в чём не сидит и героя оттуда видно
const ST=[];const stand=()=>{ST.length=0;for(const t of solids)if(Math.abs(t.z-car.pos.z)<26)ST.push(t)};
const own=(p,m)=>{const c=car.pos,x=p.x-c.x,z=p.z-c.z,lx=cs*x-sn*z,lz=sn*x+cs*z,y=p.y-c.y;return Math.abs(lx)<.8+m&&lz>-1.9-m&&lz<1.85+m&&y<(lz>.8?.45:1.0)+m};
const hit=(p,m,low)=>{for(const t of ST){const x=p.x-t.x,z=p.z-t.z,r=t.r+(t.ny?Math.min(m,.05):m);if(x*x+z*z<r*r&&p.y<height(t.x,t.z)+(t.k==='tree'?6:t.ny?low?.95:1.2:2.4))return true}for(const t of traffic){const x=p.x-t.x,z=p.z-t.z,q=Math.sin(t.yaw),w=Math.cos(t.yaw);if(Math.abs(q*x+w*z)<t.hl+.4+m&&Math.abs(w*x-q*z)<1.3+m)return true}return false};
const good=(n,in_)=>{const g=n==='her'||n==='near',d=n==='him'||n==='side';if(hit(P,.3)||!d&&own(P,.35)||P.y<height(P.x,P.z)+.25)return false;if(n==='jump'){/* внучка бежит к дверце: не на её дороге */her();loc(-1.55,0,.02,B);const x=B.x-G.x,z=B.z-G.z,k=clamp(((P.x-G.x)*x+(P.z-G.z)*z)/(x*x+z*z||1),0,1);if(Math.hypot(G.x+x*k-P.x,G.z+z*k-P.z)<1.1)return false}
 if(n==='wide'){/* внучку не должен закрывать кузов */her();G.y+=1.1;for(let q=.1;q<.95;q+=.04)if(own(B.lerpVectors(P,G,q),.05))return false}
 const l=P.distanceTo(A);for(let q=.4;q<l-(d?.9:1.1);q+=.2){B.lerpVectors(P,A,q/l);if(hit(B,.05,1)||g&&own(B,.05)||B.y<height(B.x,B.z)+.05)return false}return true};
// перелёт вокруг машины: угол, отход и высота по отдельности, взгляд с неё не сходит. Прямая между точками шла сквозь крышу
let fly=0,sh_='',vr=0,ff=50,oe=null;const from_=()=>{oe=null;FP.copy(cam.position).sub(car.pos);cam.getWorldDirection(FA);FA.multiplyScalar(clamp(-FP.dot(FA),2,12)).add(FP);ff=cam.fov};
const orb=(f,w)=>{const c=car.pos,a0=Math.atan2(FP.x,FP.z),r0=Math.hypot(FP.x,FP.z),x=P.x-c.x,z=P.z-c.z,E=Math.atan2(x,z)-a0,r1=Math.hypot(x,z);let e=Math.atan2(Math.sin(E),Math.cos(E));/* с какой стороны пошли, с той и обходим, даже если машина ещё катится */if(oe!==null)e+=2*Math.PI*Math.round((oe-e)/2/Math.PI);oe=e;const a=a0+e*w,r=lerp(r0,r1,w)+4*w*(1-w)*Math.max(0,4.2-Math.min(r0,r1));
 P.set(c.x+Math.sin(a)*r,lerp(FP.y+c.y,P.y,w),c.z+Math.cos(a)*r);P.y=Math.max(P.y,Math.min(height(P.x,P.z)+.5,P.y+.6));A.sub(c).multiplyScalar(w).addScaledVector(FA,1-w).add(c);return lerp(ff,f,w)};
let cs=1,sn=0;const loc=(x,y,z,o)=>{const c=car.pos;return o.set(c.x+cs*x+sn*z,c.y+y,c.z-sn*x+cs*z)};
function pose(n,t,v=0){_fw.set(0,0,1).applyQuaternion(car.q);{const q=Math.hypot(_fw.x,_fw.z)||1;cs=_fw.z/q;sn=_fw.x/q}const p=por(),d=calm?0:Math.min(t,6),g=her();
 if(pass){loc(-2.7+.05*d,1.35,1.9-.10*d,P);loc(-.30,.98,.05,A);return p?62:46}
 if(n==='wide'){/* приехали: Кочка и сани в одном кадре */B.subVectors(g,car.pos);B.y=0;const l=Math.max(.1,B.length());B.divideScalar(l);const c=car.pos,q=3.05-.14*d,m=Math.min(3.8,l*.4);const y=[5.8,-5.8,3.4,-3.4][v&3];P.set(c.x-B.x*q-B.z*y,c.y+1.45,c.z-B.z*q+B.x*y);A.set(c.x+B.x*m,c.y+.62,c.z+B.z*m);P.y=Math.max(P.y,height(P.x,P.z)+.7);return p?94:46}
 if(n==='side'&&!v){/* через пассажирское окно, прямо в лицо */loc(-1.45+.05*d,.60,.16,P);loc(.26,.80,.10,A);return p?42:30}
 if(n==='him'||n==='side'){/* v 1: нос упёрся, встаём ближе над капотом */const k=v||n==='side';loc((k?-.35:-.92)+.03*d,k?1.10:.98,(v>1?1.5:k?1.85:2.15)-.03*d,P);loc(.33,.86,0,A);return(p?1.7:1)*(v>1?36:k?28:23)}
 if(n==='jump'){/* сзади справа: внучка бежит на нас, впереди дорога и дед, а за корму отсюда два шага. Мешают сани, значит выше или спереди */const q=JP[v]||JP[0];loc(q[0]-.10*d,q[1],q[2]-.12*d*Math.sign(-q[2]),P);loc(q[3]+(p?.35:0),.80,q[4]-(p?.6:0),A);P.y=Math.max(P.y,height(P.x,P.z)+.5);return p?84:50}
 const near=n==='near'&&v<4;/* вплотную к саням крупный план не влезает: отходим и сужаем угол */loc(.33,0,0,B).sub(g);B.y=0;B.normalize();const a=(near?.55-.05*d:-.34)+[0,near?-1.1:.9,near?.6:-.7,near?-1.7:1.5,-1.4,2.1][n==='near'&&!near?v-4:v],ca=Math.cos(a),sa=Math.sin(a),r=near?1.62-.09*d:2.9-.12*d;P.set(g.x+(B.x*ca+B.z*sa)*r,g.y+(near?1.34:1.12),g.z+(B.z*ca-B.x*sa)*r);P.y=Math.max(P.y,height(P.x,P.z)+.4);
 A.copy(g);A.y+=near?1.42:n==='near'?1.36:1.12;return(p?1.3:1)*(near?28:n==='near'?22:36)}
const JP=[[-3.3,1.45,-3.7,-.55,.9],[-2.4,2.3,-4.5,-.55,.9],[-3.5,1.05,2.9,-.95,.75],[-2.0,2.4,4.2,-.6,0]];
const put_=(f,w=1)=>{Q1.copy(cam.quaternion);C.copy(cam.position);const g=cam.fov;cam.up.set(0,1,0);cam.position.copy(P);cam.lookAt(A);if(w<1){cam.position.lerpVectors(C,P,w);Q1.slerp(cam.quaternion,w);cam.quaternion.copy(Q1);f=lerp(g,f,w)}cam.fov=f;cam.updateProjectionMatrix();cam.updateMatrixWorld()};
const base_=dt=>{inner=1;camera_(dt);inner=0};

// ================= ФУРЫ ПОПЕРЁК
// 0 ждём, 1 удар назначен, 2 кадр идёт, 3 позади
let t=0,at=0,tw=0,tM=0;const FLY=.34,HOLD=1.15,PAN=.45,SEE=.4,RET=.5,END=FLY+HOLD+PAN+SEE+RET;
const ctx=()=>RADIO._.ctx,left=()=>{const c=ctx();return at&&c&&c.state==='running'?at-c.currentTime:FLY+.1-tw};
function hitMusic(){Z.hit=true;if(CALM.on)return CALM.drop();if(!MUZ.S.doroga.buf||RADIO.title===MUZ.S.doroga.f)return 0;return MUZ.drop()||0}
function fury(play){if(bg&&Z.fury!==2&&(!$('msg').classList.contains('on')||!/^Фуры/.test($('msg').textContent)))big(0);if(!DEMO.on||!FIELD.on||Z.fury===3){Z.plan=false;return}Z.plan=true;if(!play)return;const ps=car.pos.z,u=ps_u(),v=car.speed;if(dead){end_();return}
 if(Z.fury===0){if(ps<150)return;
  /* уже в поле или у самого вала: кадр опоздал, музыка всё равно бьёт */if(ps>284||ps>225&&u<-10){Z.fury=3;hitMusic();return}
  // за кадр машина не должна доехать до поворота: после него остаётся полторы секунды, но не меньше 27 м
  const z=clamp(272-Math.max(27,v*1.5)-v*.95,192,245);if(ps<z||v<1||DEMO.st!==1||DEMO.k<1||TEACH.on||live()||STORY._.sc||PIT.on||AZS.on||HELP.fly>0||Math.cos(car.yaw-roadYaw(ps))<.75)return;
  Z.fury=1;tw=0;at=hitMusic();{const c=ctx();tM=at&&c?Math.min(1.5,at-c.currentTime-FLY+.12):0}return}
 if(Z.fury===1){tw+=raw;if(left()<=FLY||tw>tM){Z.fury=2;t=0;CALM.whoosh(0,FLY,1.1);el.classList.add('fur');document.body.classList.add('zavf');for(const l of FIELD._.lor)l.g.userData.lights(true);Z.shot='фуры'}return}
 t+=raw;/* прилёт держим по часам песни */if(!Z.told&&at){const c=ctx();if(c&&c.state==='running')t=clamp(FLY+c.currentTime-at,t-raw*.6,t+.3)}if(!Z.told&&t>=FLY){Z.told=true;MSG.clear();big(1);say('Фуры встали поперёк','Водители спорят, чей дед старше. Объезд справа, полем',1.2);sfx('horn',.8);if(!calm)shake=.25}
 // водители машут руками друг на друга
 FIELD._.men.forEach((m,q)=>{m.an.mode=q===1?'hitch':'wave';m.g.userData.update(raw*(1.1+q*.3),m.an)});
 {W(311.4,-.9,2.3,B);lamp(t<FLY+HOLD+PAN);key_.x=B.x;key_.y=B.y;key_.z=t<FLY+HOLD+PAN?B.z:-999;key_.i=2.6}if(t>FLY+HOLD+PAN+SEE+.1){el.classList.remove('fur')}if(t>=END)end_()}
let bg=0;const big=b=>{bg=b;document.body.classList.toggle('zavm',!!b)};// крупная надпись держит размер, пока не уйдёт
function end_(){if(Z.fury===2){camA=null;lamp(false)}Z.fury=3;Z.shot='';el.classList.remove('fur');document.body.classList.remove('zavf');if(FIELD._.men[0]){FIELD._.men.forEach((m,q)=>m.an.mode=q?'stand':'wave')}}
const W=(s,u,y,o)=>o.set(cx(s)+u,base(s,u)+y,s);
// куда прилетаем и куда потом смотрим
function fcam(){const p=por(),q=calm?0:sst(FLY,FLY+HOLD+.2,t);if(t<FLY+HOLD){W((p?301:308.4)+.9*q,(p?-7:-6)+.5*q,p?4.6:2.5-.1*q,P);W(p?322:320.4,p?2.2:2.1,p?1.2:1.9,A);return p?72-6*q:60-11*q}
 const k=sst(0,1,(t-FLY-HOLD)/PAN);W(lerp(p?301.9:309.3,264,k),lerp(p?-6.5:-5.5,-2.5,k),lerp(p?4.6:2.4,4.2,k),P);W(lerp(p?322:320.4,300,k),lerp(p?2.2:2.1,-19,k),lerp(p?1.2:1.9,1.4,k),A);return lerp(p?66:49,p?72:60,k)}

// ================= ПОДКЛЮЧЕНИЕ
// ведущий на своей музыке игрока болтает между песнями: поверх разговора ему нельзя
{const s=RADIO.say;RADIO.say=(t,v='dj',k)=>Z.hold&&v==='dj'?false:s(t,v,k)}
function shot(dt){if(inner||state!=='play'&&state!=='pause'||!DEMO.on)return false;
 if(Z.fury===2){const f=fcam();if(calm){if(t>END-RET)return false;put_(f);return true}/* на месте чуть раньше доли: первый показ фур стоит одного долгого кадра */const a=t<FLY-.08?Math.pow(t/(FLY-.08),2.4):1,b=sst(0,1,(t-(END-RET))/RET);base_(dt);if(a<1){put_(f,a);over(Math.min(1,a*25))}else if(b>0){/* обратно за корму */Q1.copy(cam.quaternion);C.copy(cam.position);const g=cam.fov;put_(f);cam.position.lerp(C,b);cam.quaternion.slerp(Q1,b);cam.fov=lerp(f,g,b);over(Math.min(1,(1-b)*25));cam.updateProjectionMatrix()}else put_(f);post.mb=a<1||b>0&&b<1?.5:0;mb_=1;return true}
 if(mb_){mb_=0;post.mb=-1}
 if(Z.hold){cut+=raw;/* внучка побежала: с её плана уходим на посадку, а не едем за ней */const n=i<0?'wide':DEMO.st>0&&!pass?'jump':L[i].s;if(n!==sh_){sh_=n;cut=vr=0;if(!pass){const N=n==='near'?10:n==='her'?6:4;for(;vr<N;vr++){pose(n,0,vr);if(good(n))break}if(vr>=N)vr=n==='jump'?1:0;if(n==='wide'&&fly){/* чем дальше обходить машину, тем дольше */pose(n,0,vr);const e=Math.atan2(P.x-car.pos.x,P.z-car.pos.z)-Math.atan2(FP.x,FP.z);fly=clamp(.45+.5*Math.abs(Math.atan2(Math.sin(e),Math.cos(e))),.6,1.7)}}}
  let f=pose(n,pass?wait:cut,vr);{const h=n==='him'||n==='jump'||pass?loc(.1,1.75,.9,B):B.copy(P);key_.x=lerp(h.x,A.x,.25);key_.y=Math.max(h.y,A.y)+1.2;key_.z=lerp(h.z,A.z,.25);key_.i=.9}
  sw=fly?Math.min(1,wait/fly):1;if(sw<1&&n==='wide')f=orb(f,sst(0,1,sw));put_(f);return true}
 if(back>0){back-=raw;if(calm){back=0;return false}const w=sst(0,1,1-back/BK);base_(dt);const g=cam.fov;P.copy(cam.position);A.copy(cv);C.copy(P);Q1.copy(cam.quaternion);put_(orb(g,w));/* у самой кормы наклон обычной камеры */cam.quaternion.slerp(Q1,sst(.6,1,w));return true}
 return false}
const over=k=>{const q=cam.position.z-car.pos.z;cam.position.y+=1.5*k*sst(-5.8,-2.8,q)*(1-sst(3,12,q));cam.updateMatrixWorld()};
let mb_=0,slo=1;const slow=()=>{let w=1;if(Z.fury===2)w=t<END-RET?.10:lerp(.10,1,sst(0,1,(t-END+RET)/RET));else if(Z.hold&&pass)w=w_;else if(back>0&&pass)w=lerp(.12,1,sst(.35,1,1-back/BK));slo+=(w-slo)*Math.min(1,raw*(w<slo?22:14));return slo>.99?1:slo};
const can=()=>Z.on&&Z.hold&&wait>.8&&state==='play';
el.lastChild.onclick=e=>{e.currentTarget.blur();if(Z.on)skip()};
addEventListener('keydown',e=>{if(!can()||e.repeat||e.metaKey||e.ctrlKey||/^Key[MP]$|Escape/.test(e.code))return;/* газ и руль жмут по привычке сразу после остановки: первую фразу они не съедают */if(i<1&&L.length>1&&!pass&&/^Key[WASD]$|^Arrow/.test(e.code))return;e.preventDefault();e.stopImmediatePropagation();key[e.code]=1;skip()},true);
addEventListener('pointerdown',e=>{if(can()&&e.target.id==='c'){skip();e.stopImmediatePropagation()}},true);
{const p=POLE.step,r=POLE.reset,h=EPIC.shot,w=TEACH.slow,b=ROADS.begin;POLE.step=(dt,play)=>{p(dt,play);talk(play);fury(play)};POLE.reset=s=>{stop();mute();Z.fury=0;Z.hit=Z.told=Z.plan=false;Z.shot='';t=tw=at=0;big(0);slo=1;if(mb_){mb_=0;post.mb=-1}r(s)};
 EPIC.shot=dt=>inner?h(dt):shot(dt)||h(dt);TEACH.slow=dt=>{raw=state==='play'?dt:0;return Math.min(w(dt),slow())};
 // с контрольной точки у фур: их уже видели, сразу едем под быструю песню
 ROADS.begin=c=>{if(c){Z.fury=3;Z.hit=true}b(c);if(c)CALM.off()}}
Z.mimo=dt=>Z.hold&&pass?Math.max(dt,raw*.5):dt;Z.skip=skip;Z._={get i(){return i},get sh(){return sh_+vr},get back(){return back},get L(){return L},get t(){return t},get at(){return at},rd,HER,L1,L2};return Z})();
