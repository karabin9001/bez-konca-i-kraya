// Завязка демки одним планом: облёт Кочки рывками (разгон, почти стоп на детали, снова разгон), Дед Мороз, сани, и камера сама садится за руль. 23,75 с, остановки по тактам музыки (calm.js). Любая клавиша или касание пропускает. window.INTRO
window.INTRO=(()=>{
const I={on:false,t:0,seen:0,cold:false,END:23.75},SL=108;
const TXT=[[11,15.05,'Дед Мороз уже начал. Весь город его видит, а внучки всё нет.'],[15.1,20.62,'Сани у внучки сломались. До праздника три километра и целый старый год.'],[20.7,23.75,'Мимо как раз ехала… Точнее, пыталась.']],TTL=[.5,3.35];
// Остановки. a, b — приехали и тронулись, секунды; между ними медленный дрейф от первого значения ко второму.
// az — угол вокруг машины от носа к левому борту, d — просвет до кузова, y — высота от центра машины, T — куда смотрим (оси машины), f — угол объектива, r — завал.
// M: смотрим на Деда Мороза; R и L — точка и цель на дороге (вдоль, поперёк, высота). bp, by, br: на рывке после остановки отлететь, подняться, завалиться
const K=[
 {a:0,b:3.6,az:[-22,-37],d:[3.1,1.55],y:[.12,-.24],T:[[.9,.42,0],[.2,.34,.3]],TP:[[0,.75,0],[0,.55,.3]],f:[70,84],r:[0,.02],bp:1.7,by:1.0,br:-.20},
 {a:5,b:6.6,az:[-337,-343],d:[.62,.44],y:[.02,.08],T:[[.30,.20,1.3],[.36,.20,1.3]],f:[86,82],r:[.05,.03],bp:.9,by:-.02,br:.12},
 {a:7.5,b:8.9,az:[-405,-409],d:[.74,.62],y:[-.30,-.27],T:[[-.62,-.10,.95],[-.66,-.10,.90]],f:[88,84],r:[-.05,-.03],bp:1.5,by:.55,br:-.20},
 {a:10,b:11.4,az:[-645,-650],d:[.62,.48],y:[.78,.74],T:[[.36,.62,.02],[.36,.64,.0]],f:[68,64],r:[.03,.02],bp:.9,by:.7,br:.14},
 {a:12.5,b:13.5,az:[-560,-556],d:[.95,.86],y:[1.92,1.84],T:[[-.02,1.08,.5],[0,1.12,.8]],TP:[[.3,1.08,.5],[.35,1.12,.8]],f:[84,82],r:[-.04,-.02]},
 {a:14.2,b:15.05,az:[-547,-546],d:[1.0,.94],y:[1.70,1.66],M:1,f:[42,38],r:[0,0],by:1.5,br:-.10},
 {a:16.25,b:18.95,R:[[SL-7.4,-2.2,1.6],[SL-5.0,-3.2,1.35]],L:[[SL-.2,-5.9,1.5],[SL-.2,-6.1,1.15]],f:[46,40],r:[0,0],by:1.6,br:.12},
 {a:20,b:22.6,az:[-325,-331],d:[1.9,1.35],y:[-.20,-.27],T:[[.10,.30,.5],[.15,.30,.7]],TP:[[-.1,.28,-.1],[-.1,.28,0]],f:[68,74],r:[.03,.03],bp:1.2,by:.6,br:.16},
 {a:I.END,b:99,az:[-180,-180],d:[0,0],y:[0,0],T:[[0,.72,2.4],[0,.72,2.4]],f:[52,52],r:[0,0],G:1}];
let el,bar,txt,ttl,dip,shown='',ei=0,ttlOn=false,l0=true,cs=1,sn=0,por=false,key_=null;const p=new V3(),l=new V3(),Pa=new V3(),La=new V3(),Pb=new V3(),Lb=new V3(),da=new V3(),db=new V3();
const st=document.createElement('style');st.textContent=`#intr{position:fixed;inset:0;z-index:5;pointer-events:none;overflow:hidden}#intr i{position:absolute;left:0;right:0;height:9vh;background:#05080a}#intr i:first-child{top:0}#intr i:nth-child(2){bottom:0}
#intr::before{content:"";position:absolute;left:0;right:0;bottom:9vh;height:22vh;background:linear-gradient(0deg,rgba(5,8,10,.82),rgba(5,8,10,.55) 45%,rgba(5,8,10,0));opacity:0;transition:opacity .35s}#intr.say::before{opacity:1}
#intr p{position:absolute;left:50%;bottom:calc(10.5vh + var(--sb));transform:translateX(-50%);width:min(760px,88vw);margin:0;text-align:center;text-wrap:balance;font:600 clamp(18px,2.5vw,26px)/1.3 "Sofia Sans",system-ui,sans-serif;text-shadow:0 2px 10px #000;opacity:0;transition:opacity .3s}#intr.say p{opacity:1}#intr button{position:absolute;right:calc(16px + var(--sr));bottom:calc(max(0px,(9vh - 44px)/2) + var(--sb));pointer-events:auto;background:#1b2729;font-size:15px}
#intr h2{position:absolute;left:calc(5vw + var(--sl));top:50%;margin:-1.6em 0 0;font:800 clamp(52px,min(10.4vh + 1.5vw,7.35vw),122px)/.9 "Sofia Sans Extra Condensed","Arial Narrow",sans-serif;letter-spacing:.005em;text-shadow:0 3px 26px rgba(4,8,14,.75);opacity:0;transform:translateX(-26px);transition:opacity .7s,transform 1.3s cubic-bezier(.16,.84,.3,1)}#intr h2 span{display:block;font-size:.72em;line-height:1.05;text-shadow:0 1px 3px rgba(4,8,14,.95),0 0 12px rgba(4,8,14,.8),0 2px 30px rgba(4,8,14,.9);color:var(--egg)}
#intr.ttl h2{opacity:1;transform:none}#intr.out h2{opacity:0;transform:translateX(-46vw) skewX(9deg);transition:opacity .28s .05s,transform .36s cubic-bezier(.6,0,.9,.4)}
@media(orientation:portrait){#intr h2{left:0;right:0;top:15vh;margin:0;text-align:center;font-size:clamp(56px,19vw,116px)}}#intr b{position:absolute;inset:0;background:#05080a;opacity:0}
@media(prefers-reduced-motion:reduce){#intr h2,#intr.out h2{transform:none;transition:opacity .5s}}
body.intro :is(#top,#dash,#radio,#msg,#touch,#party,#chase){visibility:hidden!important}body:has(#pause:not([hidden])) #intr{visibility:hidden}`;document.head.append(st);
el=document.createElement('div');el.id='intr';el.hidden=true;el.innerHTML='<i></i><i></i><b></b><h2>'+DEMKA.name('span')+'</h2><p role="status"></p><button type="button">Пропустить</button>';document.getElementById('pause').before(el);dip=el.children[2];txt=el.children[4];
const show=t=>{let s='';for(const q of TXT)if(t>=q[0]&&t<q[1])s=q[2];if(s!==shown){shown=s;if(s){txt.textContent=s;const k='ny-intro-0'+(TXT.findIndex(q=>q[2]===s)+1);if(RADIO.voices.has(k))RADIO.say(s,'dj',k)}el.classList.toggle('say',!!s)}const o=t>=TTL[0]&&t<TTL[1];if(o!==ttlOn){ttlOn=o;if(o)el.classList.add('ttl');else{el.classList.add('out');el.classList.remove('ttl')}}};

// --- что происходит: фары, стартёр, чих. Звуки в calm.js
const steam=(n,k)=>{for(let i=0;i<n;i++){exhAt(_b,-.5+(RND()-.5)*.1,-.42,-1.95);emit(_b.x,_b.y,_b.z,(RND()-.5)*.7*k-.25,.25+RND()*.5*k,-.5-RND()*1.5*k,.55,.58,.64,.13+.06*k,.16,1.8,-.25,1.1)}};
const shudder=k=>{if(!calm){car.w.z+=k;car.w.x+=k*.4}},hood=n=>{for(let i=0;i<n;i++){_b.set((RND()-.5)*1.1,.36,1.2+RND()*.5).applyQuaternion(car.q).add(car.pos);emit(_b.x,_b.y,_b.z,(RND()-.5)*.4,.5+RND()*.5,.1,.6,.63,.68,.13,.14,1.6,-.4,.9)}};
const EV=[[3.6,()=>CALM.whoosh(0,1.4,.9)],[5.02,()=>{car.lights=true;CALM.hit(0,.35,190,70,.12)}],[5.13,()=>{car.lights=false}],[5.24,()=>{car.lights=true}],
 [6.6,()=>CALM.whoosh(0,.9,.7)],[7.72,()=>{CALM.crank(0,.42,false);shudder(.16)}],[7.95,()=>shudder(-.18)],[8.35,()=>{CALM.crank(0,.4,true);shudder(.2)}],[8.75,()=>{I.cold=false;car.rpm=3000;shudder(-.5);steam(26,1.2)}],
 [8.9,()=>CALM.whoosh(0,1.1,1)],[11.4,()=>CALM.whoosh(0,1.1,.75)],[13.5,()=>CALM.whoosh(0,.7,.35)],[15.05,()=>CALM.whoosh(0,1.2,.9)],[18.95,()=>CALM.whoosh(0,1.05,.8)],
 // точнее, пыталась
 [20.45,()=>{I.cold=true;car.rpm=500;CALM.cough(0,3);shudder(.55);steam(14,1.6);hood(10)}],[20.64,()=>shudder(-.4)],[20.95,()=>shudder(.25)],[21.0,()=>{car.lights=false}],[21.2,()=>{car.lights=true}],
 [21.4,()=>{CALM.crank(0,.4,false);shudder(.16)}],[22.05,()=>{CALM.crank(0,.42,true);shudder(-.16)}],[22.47,()=>{I.cold=false;car.rpm=3300;shudder(.5);steam(24,1.4);sfx('horn',.3)}],[22.6,()=>CALM.whoosh(0,1.15,.85)]];

I.start=()=>{if(!DEMO.on)return;const go=!I.seen;CALM.start(go);if(!go)return;I.seen=1;I.on=true;I.t=0;ei=0;shown='';ttlOn=false;el.className='';dip.style.opacity=0;el.hidden=false;document.body.classList.add('intro');l0=car.lights;car.lights=false;LAMPS_.k=0;I.cold=true;
  // подсветка борта рядом с объективом: своя точка в общем списке фонарей
  if(!key_)LAMPS.push(key_={x:0,y:0,z:-999,c:[1,.80,.62],i:1.1,ny:1,nev:1});key_.off=false};
const fin=()=>{I.on=I.cold=false;el.hidden=true;document.body.classList.remove('intro');car.lights=l0;post.mb=-1;if(key_){key_.off=true;key_.z=-999}};
I.stop=()=>{if(!I.on){el.hidden=true;return}const early=I.t<I.END-.02;fin();camA=null;if(early){RADIO.hush();CALM.skip()}else CALM.go();if(state==='play')DEMO.hello()};
I.reset=()=>{if(I.on)fin();el.hidden=true;document.body.classList.remove('intro');CALM.off()};
const can=()=>I.on&&I.t>.4&&state==='play';
el.lastChild.onclick=e=>{e.currentTarget.blur();if(can())I.stop()};
addEventListener('keydown',e=>{if(!can()||e.repeat||e.metaKey||e.ctrlKey||/^Key[MP]$|Escape/.test(e.code))return;e.preventDefault();e.stopImmediatePropagation();key[e.code]=1;I.stop()},true);
addEventListener('pointerdown',e=>{if(can()&&e.target.id==='c'){I.stop();e.stopImmediatePropagation()}},true);
I.step=dt=>{CALM.step(dt);if(!I.on)return;if(!I.t)for(const t of traffic.slice())if(!t.keep&&!t.park&&!t.path)take(t);
  // картинка мягко держится за музыку, чтобы остановки попадали в удар
  const e=CALM.err();I.t+=dt*CALM.k*(e!==null&&Math.abs(e)<1.2?1+clamp(e*.6,-.1,.1):1);car.brk=.38;/* стоп-сигналы не горят: они заливали весь снег красным */
  while(ei<EV.length&&EV[ei][0]<=I.t)EV[ei++][1]();if(I.t>=I.END){I.stop();return}show(I.t)};

// --- камера
const at=(s,u,y,o)=>o.set(cx(s)+u,base(s,u)+y,s),loc=(x,y,z,o)=>{const c=car.pos;return o.set(c.x+cs*x+sn*z,c.y+y,c.z-sn*x+cs*z)};
const H=[{az:0,d:0,y:0,f:0,r:0},{az:0,d:0,y:0,f:0,r:0}],mix=(a,k)=>a[0]+(a[1]-a[0])*k,RAD=Math.PI/180;
// радиус обвода кузова под этим углом: скруглённый прямоугольник, от него и отсчитываем просвет
const rim=az=>{const s=Math.sin(az)/.86,c=Math.cos(az)/1.95;return 1/Math.pow(s*s*s*s+c*c*c*c,.25)};
function hold(h,t,o,P,L){const k=h.b>90?0:(t-h.a)/(h.b-h.a);o.f=mix(h.f,k)*(por?h.R||h.M?1.36:1.12:1);o.r=mix(h.r,k);
  if(h.R){at(mix([h.R[0][0],h.R[1][0]],k),mix([h.R[0][1],h.R[1][1]],k),mix([h.R[0][2],h.R[1][2]],k),P);at(mix([h.L[0][0],h.L[1][0]],k),mix([h.L[0][1],h.L[1][1]],k),mix([h.L[0][2],h.L[1][2]],k),L);return}
  o.az=mix(h.az,k)*RAD;o.d=mix(h.d,k)+(por&&!h.M&&!h.G?.45:0);o.y=mix(h.y,k);if(h.G){o.d=(camMode?4.1:5.9)*(por?1.25:1)-1.95;o.y=camMode?1.25:2;o.f=por?66:52}
  if(h.M){const m=NY.mor.position;L.copy(m);L.y+=100}else{const T=por&&h.TP||h.T;loc(mix([T[0][0],T[1][0]],k),mix([T[0][1],T[1][1]],k),mix([T[0][2],T[1][2]],k),L)}}
const pol=(o,P)=>{const R=rim(o.az)+o.d;return loc(Math.sin(o.az)*R,o.y,Math.cos(o.az)*R,P)};
// всё, что рывок покажет за спиной, собираем до первого кадра: иначе шейдеры и текстуры собирались бы посреди облёта
let warm=0;const heat=()=>{warm=1;const T=new THREE.WebGLRenderTarget(16,16,{type:THREE.HalfFloatType}),su=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;cam.fov=90;cam.updateProjectionMatrix();cam.up.set(0,1,0);R.setRenderTarget(T);for(const z of[0,96])for(let i=0;i<4;i++){const a=(z?i:i+.5)*Math.PI/2;p.copy(car.pos);p.x+=Math.sin(a)*3;p.z+=z+Math.cos(a)*3;p.y+=1.5;cam.position.copy(p);l.set(p.x-Math.sin(a)*9,p.y,p.z-Math.cos(a)*9);cam.lookAt(l);cam.updateMatrixWorld();visibility();R.render(scene,cam)}R.setRenderTarget(null);R.shadowMap.autoUpdate=su;T.dispose()};
I.cam=()=>{const t=I.t;if(cam.view&&cam.view.enabled)cam.clearViewOffset();if(!warm)heat();por=innerHeight>innerWidth;_fw.set(0,0,1).applyQuaternion(car.q);{const n=Math.hypot(_fw.x,_fw.z)||1;cs=_fw.z/n;sn=_fw.x/n}
  let i=0;while(i<K.length-1&&t>=K[i+1].a)i++;const A_=K[i],B_=K[i+1],a=H[0],b=H[1];hold(A_,t,a,Pa,La);if(!A_.R)pol(a,Pa);let f=a.f,r=a.r,mb=0;
  if(B_&&t>A_.b){let x=(t-A_.b)/(B_.a-A_.b);hold(B_,t,b,Pb,Lb);if(!B_.R)pol(b,Pb);
    if(calm){dip.style.opacity=clamp(1.25-Math.abs(x-.5)*3.2,0,1);if(x>=.5){Pa.copy(Pb);La.copy(Lb);f=b.f;r=b.r}}
    else{x=Math.pow(x,.86);const w=x*x*x*(x*(x*6-15)+10),q=Math.sin(Math.PI*w),u=q*q;/* u: горб рывка, на концах ноль вместе с наклоном */
      f=lerp(f,b.f,w)+(A_.M?26:7)*u;r=lerp(r,b.r,w)+(A_.br||0)*u;const far=A_.M||A_.R||B_.M||B_.R;if(far){da.copy(La).sub(Pa).normalize();db.copy(Lb).sub(Pb).normalize()}
      if(!A_.R&&!B_.R){a.az=lerp(a.az,b.az,w);a.d=lerp(a.d,b.d,w)+(A_.bp||0)*u;a.y=lerp(a.y,b.y,w)+(A_.by||0)*u;pol(a,Pa)}else{Pa.lerp(Pb,w);Pa.y+=(A_.by||0)*u}
      if(far)La.copy(da).lerp(db,w).normalize().multiplyScalar(20).add(Pa);else{La.lerp(Lb,w);Lb.copy(car.pos);Lb.y+=.35;La.lerp(Lb,.75*u)}mb=.62}}
  else if(calm)dip.style.opacity=0;
  if(B_&&t<.12)mb=.001;// шейдер смаза собирается на первом кадре, а не на первом рывке
  Pa.y=Math.max(Pa.y,height(Pa.x,Pa.z)+.12);post.mb=calm?0:mb;cam.up.set(0,1,0);cam.position.copy(Pa);cam.lookAt(La);if(r&&!calm)cam.rotateZ(r);cam.fov=Math.min(f,104);cam.updateProjectionMatrix();
  if(key_){const k=sst(0,1.2,t)*(1-sst(I.END-1,I.END,t));key_.i=1.1*k;key_.x=lerp(Pa.x,car.pos.x,.25);key_.z=lerp(Pa.z,car.pos.z,.25);key_.y=Math.max(Pa.y,car.pos.y)+1.9;if(Math.abs(Pa.z-car.pos.z)>12)key_.i=0}};
I._={K,EV,TXT};
return I})();
