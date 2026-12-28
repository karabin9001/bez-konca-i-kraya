// Обучалка демки: время почти встаёт, на экране одна большая клавиша. Первый подарок и первый гудок. window.TEACH
// Ничего не ждём вечно: через несколько секунд пассажирка делает всё сама.
window.TEACH=(()=>{
const T={on:null,done:{}},WAIT=7,CATCH=()=>clamp(car.speed*2.3+6,43,90);let k=1,real=0,askW=8,el,cap,big,sub,arr,sd=0,tr=null,st=0,miss=0,bad=0,note=0;
const css=`#teach{position:fixed;inset:0;z-index:6;pointer-events:none;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding-top:max(21vh,calc(96px + var(--st,0px)));opacity:0;transition:opacity .18s;background:radial-gradient(ellipse at 50% 62%,transparent 34%,rgba(4,8,12,.62) 92%);color:#fff;text-align:center}
#teach.on{opacity:1}#teach b{font:800 clamp(30px,5.4vw,62px)/1 "Sofia Sans Extra Condensed","Arial Narrow",sans-serif;text-shadow:0 2px 14px rgba(0,0,0,.8)}#teach p{margin:8px 16px 18px;font-size:clamp(15px,1.8vw,21px);text-shadow:0 1px 8px #000}
#teach .r{display:flex;align-items:center;gap:22px}#teach i{font-style:normal;font-size:clamp(34px,5vw,60px);color:#ffcf66;visibility:hidden;text-shadow:0 0 18px rgba(255,170,40,.7)}#teach i.on{visibility:visible;animation:tgo .55s infinite alternate}
#teach kbd{min-width:1.5em;padding:.16em .42em .22em;border-radius:14px;background:#f4ead6;color:#17130c;font:800 clamp(42px,6.6vw,78px)/1 "Sofia Sans Extra Condensed","Arial Narrow",sans-serif;box-shadow:0 9px 0 #a88f63,0 16px 40px rgba(0,0,0,.6);animation:tkey .62s infinite}
#teach.bad kbd{background:#e2543f}@keyframes tkey{0%,55%,100%{transform:none}25%{transform:translateY(7px);box-shadow:0 2px 0 #a88f63,0 8px 24px rgba(0,0,0,.6)}}@keyframes tgo{to{transform:scale(1.18)}}
body.teach #msg{visibility:hidden}body.touch.teach :is(#radio,#party,#blow,#block){visibility:hidden}@media(max-height:480px){body.touch.teach :is(#blow,#block){visibility:hidden}}body.tg #thorn,body.td #tg,body.td #tl{box-shadow:0 0 0 4px #ffcf66,0 0 26px #ffb52e;animation:tgo .4s infinite alternate}
@media(prefers-reduced-motion:reduce){#teach kbd,#teach i.on,body.tg #thorn,body.td #tg,body.td #tl{animation:none}}`;
T.build=()=>{const s=document.createElement('style');s.textContent=css;document.head.append(s);el=document.createElement('div');el.id='teach';el.innerHTML='<b></b><p></p><div class="r"><i>◀</i><kbd></kbd><i>▶</i></div>';document.body.append(el);big=el.querySelector('b');sub=el.querySelector('p');cap=el.querySelector('kbd');arr=el.querySelectorAll('i')};
const open=(id,a,b,key,side)=>{T.on=id;real=0;bad=0;big.textContent=a;sub.textContent=b;cap.textContent=key;arr[0].classList.toggle('on',side>0);arr[1].classList.toggle('on',side<0);el.classList.remove('bad');el.classList.add('on');document.body.classList.add('teach');document.body.classList.toggle('tg',id==='horn'||id==='year');document.body.classList.toggle('td',id==='drift');document.body.classList.toggle('tgi',id==='gift')};
const close=()=>{if(!T.on)return;T.done[T.on]=1;T.on=null;el.classList.remove('on','bad');document.body.classList.remove('teach','tg','td','tgi')};
T.reset=()=>{close();T.done={};T.cb=null;k=1;st=miss=note=0;tr=null};
// множитель времени: вниз быстро, обратно мягче. raw — настоящие секунды кадра
T.slow=dt=>{if(T.on&&dead)close();/* погиб посреди урока: время не держим */if(state!=='play'){return 1}const w=T.on?.045:st===3?(HELP.tight?.3:HELP.fly>0?.6:1):1;k+=(w-k)*Math.min(1,dt*(w<k?9:5));if(T.on)real+=dt;return k};
// бросок: верная сторона засчитана, неверная краснеет
T.threw=s=>{if(T.on!=='gift')return;if(s===sd||DEMO.now&&s===DEMO._.side_(DEMO.now))close();else{bad=.35;el.classList.add('bad')}};
T.honk=()=>{if(T.cb){const f=T.cb;T.cb=null;if(T.on==='year')close();f();return true}if(EPIC.st===6&&HELP._.best()!=='fix')return true;/* гудят подряд: Дед уже идёт, чудо бережём */if(st===3)return true;if(st===0&&DEMO.st===1&&(tr=pair()))st=1;if(T.on!=='horn'&&!((st===1||st===2)&&ahead()<115&&Math.abs(ps_u())<6.5&&!INTRO.on&&DEMO.st===1&&HELP.fly<=0))return false;close();T.done.horn=1;/* фуры жмутся друг к другу и встают */const L=tr.filter(t=>t.on&&!t.free);L.forEach(t=>{t.vd=0;t.lane=t.u<0?-1.45:1.45;t.g.userData.blink&&t.g.userData.blink(2)});const f=Math.max(...L.map(t=>t.z+t.hl));for(const t of traffic.slice())if(!t.keep&&!t.path&&!t.fury&&!t.park&&t.z>f&&t.z<f+85)take(t);HELP.n=Math.max(1,HELP.n);HELP.hurry();HELP.cast('ramp',0,near(),L);st=3;w3=0;sfx('horn',.6);say('Дед Мороз','Слышу. Держитесь за крышу',1.6);RADIO.say('Слышу. Держитесь за крышу','moroz');return true};
// урок по заказу другой сцены: гудок (или пассажирка через wait секунд) вызывает cb и чудо не тратит
T.ask=(id,a,b,key,cb,wait=8)=>{T.cb=cb;askW=wait;open(id,a,b,key,0)};
const near=()=>(tr||[]).filter(t=>t.on&&!t.free).sort((a,b)=>Math.abs(a.x-car.pos.x)-Math.abs(b.x-car.pos.x))[0];
const ahead=()=>Math.min(1e9,...(tr||[]).filter(t=>t.on&&!t.free&&t.z>car.pos.z).map(t=>t.z-t.hl))-car.pos.z;let w3=0;
const free=()=>state==='play'&&!dead&&!INTRO.on&&!T.on&&!NOTES.on&&HELP.fly<=0&&DEMO.st===1;
// две попутные фуры каравана: одна обгоняет другую, обе еле едут (караван 820 в fury.js ставит их рядом)
const pair=()=>{const c=FURY.convoys[1];return c&&c.st===1&&c.t.length>1?c.t:null};
T.step=(dt,play)=>{if(!DEMO.on||!play)return;const ps=car.pos.z;if(bad>0&&(bad-=.016)<=0)el.classList.remove('bad');
  if(T.on==='gift'){const n=DEMO.now;if(!n){close()}else if(real>WAIT)DEMO.throw(sd)}
  if(T.on==='horn'&&(real>WAIT+1||ahead()<9&&real>.12)){say('Снегурочка','Дотянулась и погудела сама',2);T.honk()}
  if(T.on==='year'){if(!T.cb||dead)close();else if(real>askW){say('Снегурочка','Дотянулась до гудка',2);T.honk()}}
  // первый подарок, и ещё раз, если три подряд уехали мимо
  if(!(window.PIT&&PIT.on)&&free()&&DEMO.now&&!DEMO.now.fly&&!DEMO.now.rex&&(!T.done.gift||miss>=3&&note<1)){if(T.done.gift)note++;miss=0;sd=DEMO._.side_(DEMO.now);open('gift','Кидай подарок',TC()?'Бант золотой: пора. Кнопка или тап':'Бант золотой: пора',TC()?'ПОДАРОК':'X',sd)}
  if((DEMO.miss||0)>=3&&!note)miss=3;
  // площадь: занос с ходу
  if(!T.on&&!T.done.drift&&DEMO.st===3&&!PARTY.on&&ps>PZ0+5&&ps<PZ0+45&&!(window.DVB&&DVB.talk)&&!(window.DVD&&DVD.hot)&&car.speed>7&&HELP.fly<=0&&msgT<=0)open('drift','Дрифт-режим',TC()?'Газ и стрелка ставят боком, другая стрелка ловит':'Газ и руль ставят боком, другая сторона ловит',TC()?'ГАЗ + ◀':'W + A',0);
  if(T.on==='drift'&&(real>2.4&&(key.KeyA||key.KeyD||key.ArrowLeft||key.ArrowRight||hold.l||hold.r)&&(key.KeyW||key.ArrowUp||key.Space||hold.g||hold.d)||real>5))close();
  // первый гудок
  if(st===0&&DEMO.st===1&&(tr=pair()))st=1;
  if(st===1||st===2){const live=tr.filter(t=>t.on&&!t.free);if(live.length<2||ps>1330||live.every(t=>t.z<ps-25)){st=9;for(const t of tr){t.lane=null;t.vd=16}}else{const g0=Math.min(...live.map(t=>t.z-t.hl))-ps;if(g0<130)for(const t of live)t.vd=8.5;for(const t of traffic.slice())if(!t.keep&&!t.path&&!t.fury&&t.z>ps+14&&(t.dir<0||t.z<live[0].z))take(t);const g=Math.min(...live.map(t=>t.z-t.hl))-ps;
    if(st===1&&g<95){st=2;say('Фура обгоняет фуру','Обе едут ровно двадцать пять',2.6)}
    if(st===2&&g<CATCH()&&g>5&&car.speed>7&&Math.abs(ps_u())<6&&free()){open('horn','Объезда нет. Приехали','Остаётся только гудеть',TC()?'ГУДОК':'G',0);sfx('chimes',.3)}}}
  if(st===3&&(w3+=dt)>16&&HELP.fly<=0&&ahead()>4){/* так и не поехал: расходимся */st=9;HELP.drop();for(const t of tr){t.vd=16;t.lane=null;t.g.userData.blink&&t.g.userData.blink(0)}}
  if(st===3&&HELP.fly<=0&&tr&&tr.every(t=>!t.on||t.z<ps-20)){st=9;HELP.drop();for(const t of tr){t.vd=16;t.lane=null;t.g.userData.blink&&t.g.userData.blink(0)}/* про гудок ещё раз скажет очередь на заправке, azs.js */}};
Object.defineProperty(T,'busy',{get:()=>st>0&&st<4});T._={get st(){return st},get k(){return k},get tr(){return tr}};return T})();
