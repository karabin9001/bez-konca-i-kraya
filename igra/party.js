// Праздник на Боковой: остановился или свернул на площадь — крутишься вместе с шестёрками, пока не пробьёт.
window.PARTY=(()=>{
const LEN=100,PM=4068,P={on:false,st:0,t:0,score:0,best:0,combo:0,mul:1,out:0,PM};// st: 0 ждём, 1 праздник, 2 пробило, 3 уехал
let arm=0,calmT=0,toldK=0,fixT=0,near=0,mono=0,side=0,hudT=0,msgN=0,idleT=0,hintN=0,burnt=0,last='';const HOW=()=>TC()?'Держи «Газ» и стрелку. Надоест, жми другую':'Держи газ и руль. Надоест, крути в другую сторону';
const inP=()=>car.pos.z>PZ0+3&&car.pos.z<PZ1-3,el=()=>$('party');
// музыка праздника: в демке финал «Ёлка боком», в обычном выпуске как раньше
const mus=b=>{if(RADIO.finale&&(DEMO.on||!b))RADIO.finale(b);else if(RADIO.party)RADIO.party(b)};
// такт: счёт долей берём у музыки с поправкой на задержку колонок, без звука идёт свой. Сильная доля через одну
// Меряем миг, когда водитель вывернул руль или дёрнул ручник: сама машина переваливается на полсекунды позже
let bt=0,br=122/60,zs=0,zb=-9,pi=0,di=0,rb=-9,hs=0,hb=-9,offT=0,jb=-9,tact=0,hitT=0,hitN=0,told=0,glow=-1;P.hits=P.done=0;
function clock(dt){const b=RADIO.beat,d=RADIO._&&RADIO._.cur;if(b!=null){if(d&&d.c.beat>.2)br=1/d.c.beat;bt=b-Math.min(.3,(A&&A.x.outputLatency)||0)*br;if(bt<jb)jb=zb=hb=rb=bt-9}else bt+=dt*br;
  const e=((bt%2)+2)%2,g=calm?0:Math.round(Math.max(0,1-Math.min(e,(2-e)*3)*1.6)*12)/12;if(g!==glow){glow=g;el().style.boxShadow=g?`0 0 0 ${1+g*2}px rgba(255,205,96,${(g*.8).toFixed(2)})`:'none'}}
// t: доля, на которую пришлось движение; flip: смена стороны, а не начало заноса
function judge(t,flip){if(t-jb<.8)return;jb=t;const e=((t%2)+2)%2;if(Math.min(e,2-e)>.36){tact>>=1;return}
  tact++;P.hits++;hitN=30*Math.min(tact,6);hitT=1.1;P.combo+=hitN;if(flip&&task&&task.k==='beat')task.n++;if(!told&&msgT<=0){told=1;say('Попал в такт','Меняй сторону под удар, множитель растёт',2.6)}}
// задания: три подряд, у каждого 28 секунд; не вышло, молча даём следующее
const TKN=3,PADS=[];for(const z of PZC)for(const e of[-1,1])PADS.push({z,e,w:0,a:null});// первый пятак с ёлкой
let task=null,plan=[],gapT=9;
const TK={tree:{n:()=>NY.on?'Круг вокруг ёлки':'Круг вокруг пятака',p:()=>Math.max(...(NY.on?PADS.slice(0,1):PADS).map(q=>Math.abs(q.w)))/6.1},
  near:{n:()=>'Боком рядом с шестёркой',p:()=>task.n/1.5},
  eight:{n:()=>'Восьмёрка между пятаками',how:'Один пятак объедь в одну сторону, другой в обратную',p:()=>{for(const q of PADS)if(Math.abs(q.w)>=4.2){const g=Math.sign(q.w);if(task.a&&task.a!==q&&task.g===-g)return 1;task.a=q;task.g=g}return(task.a?.5:0)+Math.min(.49,Math.max(...PADS.map(q=>q===task.a||task.a&&Math.sign(q.w)===task.g?0:Math.abs(q.w)))/8.4)}},
  beat:{n:()=>'Смена стороны в такт',how:'Выворачивай руль, когда мигает рамка',p:()=>task.n/3,of:3}};
function tasks(dt,dr){for(const q of PADS){const x=car.pos.x-cx(q.z)-(NY.on&&q===PADS[0]?-9.4:q.e*PZX),z=car.pos.z-q.z,a=Math.atan2(x,z);if(Math.hypot(x,z)>14.5){q.w=0;q.a=null;continue}if(q.a!==null)q.w+=Math.atan2(Math.sin(a-q.a),Math.cos(a-q.a));q.a=a}
  if(!task){if(!plan.length||(gapT-=dt)>0)return;const k=plan.shift();task={k,t:28,n:0,p:0,a:null,g:0};for(const q of PADS)q.w=0;if(TK[k].how&&msgT<=0)say(TK[k].n(),TK[k].how,2.6);return}
  if(task.k==='near'&&dr&&DRF.near<10)task.n+=dt;task.t-=dt;task.p=Math.min(1,TK[task.k].p());
  if(task.p>=1){const c=200+100*++P.done;P.score+=c;hitT=0;say('Задание выполнено','+'+num(c)+(plan.length?'':P.done===TKN?'. Все три, больше просить нечего':''),1.8);sfx('jingle',.7);task=null;gapT=2.5}else if(task.t<=0){task=null;gapT=2}}
const line=()=>hitT>0?'В такт +'+hitN+(tact>1?', подряд '+tact:''):task?TK[task.k].n()+': '+(TK[task.k].of?Math.min(task.n,TK[task.k].of)+' из '+TK[task.k].of:Math.floor(task.p*100)+'%'):window.SQ?SQ.line():' ';
{const e=document.createElement('style');e.textContent='#party.fest{align-items:center;line-height:1.3}#party.fest span:first-child{white-space:pre;min-width:17em;font-size:.88em;font-weight:500}#party.fest span:first-child::first-line{font-size:1.136em;font-weight:600}@media(min-width:1001px){body:has(#party.fest:not([hidden])) #msg{top:max(19%,calc(144px + var(--st)))}}@media(min-width:661px) and (max-width:1000px){body:has(#party.fest:not([hidden])) #msg{top:max(19%,calc(186px + var(--st)))}}@media(max-width:560px){#party.fest{font-size:14px;gap:10px;padding:6px 10px}#party.fest span:first-child{min-width:0}}';document.head.append(e)}
const fest=b=>{el().hidden=!b;el().classList.toggle('fest',b);if(!b){el().style.boxShadow='none';glow=-1}};
P.reset=()=>{Object.assign(P,{on:false,st:0,t:LEN,score:0,best:0,combo:0,mul:1,out:0});arm=calmT=toldK=fixT=near=mono=side=msgN=idleT=hintN=burnt=0;last='';P.hits=P.done=tact=told=hitT=offT=zs=hs=0;jb=zb=hb=bt-9;task=null;gapT=9;{const a=RND()<.5?['tree','near']:['near','tree'],b=RND()<.5?['beat','eight']:['eight','beat'];plan=[a[0],...(RND()<.5?[b[0],a[1]]:[b[0],b[1]])]}fest(false);mus(false)};
function start(){P.on=true;P.st=1;P.t=LEN;fest(true);
  if(dps.st==='chase'||dps.st==='wake'){if(dps.st==='chase'){dps.st='lost';dps.t.g.userData.siren(false,0);RADIO.setSiren(0,1);$('chase').hidden=true;tele.chase=NY.on?'Инспектор увидел ёлку и передумал':'Инспектор увидел шестёрки и передумал'}else dps.st='gone';RADIO.mood('drive')}
  P.free||window.DVB&&DVB.story||say('Встал в круг',HOW(),4);mus(true);RADIO.event('party');ev('party')}
const ev=n=>{if(window.STORY)STORY.on(n)};
function bank(){tact=0;if(P.combo<30){P.combo=0;return}const c=Math.round(P.combo/10)*10;P.score+=c;P.best=Math.max(P.best,c);P.combo=0;if(window.SQ&&SQ.bank(c))return;if(c>=300&&msgT<=0)say('+'+num(c),pick(['Шестёрки одобрили','Бабушка на лавке кивнула','Резина не одобрила','Как по маслу, только по снегу'].slice(0,WX.snow>.4?4:3)),1.5)}
P.lose=()=>{tact=0;if(P.on&&P.combo>=60){P.combo=0;say('Серия сгорела',burnt++?'Зато громко':'Выровняйся до удара, и очки останутся',burnt>1?1.3:2.6)}else P.combo=0};
// выбитые шестёрки возвращаются в круг, когда рядом никого
function refill(dt){fixT-=dt;if(fixT>0||window.DVOR&&DVOR.mode)return;fixT=1;for(const f of DRF.figs)f.c.forEach((t,i)=>{if(t.on&&t.path){t.lost=0;return}t.lost=(t.lost||0)+1;const o=f.c[1-i];if(t.lost<7||!(o.on&&o.path)&&i||o.on&&o.path&&o.path.run)return;
    const c=o.on&&o.path?o.path.c^1:i,u=(c?-1:1)*PZX,x=cx(f.s0)+u;if(Math.hypot(car.pos.x-x,car.pos.z-f.s0)<15||traffic.some(q=>q!==t&&q.free&&Math.hypot(q.x-x,q.z-f.s0)<11))return;
    if(t.on)take(t);t.lost=0;join_(t,{k:'fig',f,i,c,arc:RND()*2,run:0,go:0,d:0},8)})}
// чужие на площади не нужны: кто не в кадре или далеко, исчезает; кто упёрся, сдаёт задом
const _p=new V3();function clear_(){for(const t of traffic.slice()){if(t.path||t.park||t===dps.t)continue;const d=Math.hypot(t.x-car.pos.x,t.z-car.pos.z);if(t.free&&d<70)continue;_p.set(t.x,t.g.position.y+1,t.z).project(cam);const see=_p.z<1&&Math.abs(_p.x)<1.25&&Math.abs(_p.y)<1.3;if(!see&&d>9||d>150)take(t);else if(!t.free&&t.v<.4&&d<11&&(t.stuck=(t.stuck||0)+1)>50){const k=(t.s-car.pos.z)>0?1:-1;t.s+=k*.045;rail(t,0)}}}
P.step=(dt,play)=>{if(!play||dead||P.st===4)return;const c=car,v=Math.abs(c.speed);
  if(P.st===0||P.st===3){if(inP()){if(!P.seen){P.seen=1;ev('plaza')}arm=v<4||Math.abs(ps_u())>6.6||c.dr>.6?arm+dt:Math.max(0,arm-dt);if(arm>.4||P.free){if(P.st===3){P.on=true;P.st=1;fest(true);mus(true)}else start()}}else arm=0;return}
  const far=c.pos.z>PZ1+75||c.pos.z<PZ0-120;if(far&&P.st===1){bank();P.on=false;P.st=3;arm=0;fest(false);mus(false);say('Уехал с площади',c.pos.z>PZ1?'Впереди мост. Говорят, почти целый':NY.on?'Ёлка ещё горит, возвращайся':'Там ещё крутятся, возвращайся',2.6);return}
  if(!far){refill(dt);clear_()}
  // очки: угол и скорость; рядом с шестёркой и вокруг ёлки дороже
  clock(dt);hitT-=dt;const ab=Math.abs(c.beta),dr=ab>.24&&v>2.5&&c.dr>.15;near=lerp(near,DRF.near<8?1:0,Math.min(1,dt*4));const T=NY.on&&Math.hypot(c.pos.x-cx(PZC[0])+9.4,c.pos.z-PZC[0])<10.5;
  P.mul=1+(near>.5?1:0)+(T?1:0)+Math.min(3,tact>>1)+(window.SQ?SQ.mul:0);{const i=c.inp||0,d=Math.sign(i-pi);if(d!==di){di=d;if(d)rb=bt}pi=i;const q=Math.abs(i)>.1?Math.sign(i):0;if(q&&q!==zs&&q===d){zs=q;zb=rb}if(!!c.hand!==hs){hs=!!c.hand;if(hs)hb=bt}}if(dr){calmT=0;const sd=Math.sign(c.beta);if(P.st===1){const fl=side&&sd!==side&&offT<=.9;if(fl||offT>.35){const t=fl?zb:Math.max(hb,zb);judge(bt-t<3?t:bt,fl)}}offT=0;if(sd!==side){side=sd;mono=0}mono+=dt;if(mono>9&&toldK<2&&msgT<=0&&!window.SQ){toldK=2;say('Меняй сторону','За один и тот же круг дают всё меньше',2.2)}P.combo+=dt/(1+Math.max(0,mono-(window.SQ?10:5))*.3)*Math.min(ab,1)*Math.min(v,14)*22*P.mul;if(!toldK&&(near>.5||T)&&P.combo>120){toldK=1;say('Очки вдвое',near>.5?'Пока шестёрка рядом':'Пока крутишься вокруг ёлки',1.8)}}else{offT+=dt;if((calmT+=dt)>(window.SQ?SQ.hold:.9)){bank();mono=0}}
  if(P.st===1&&!(window.DVB&&DVB.story)/* задания площади под погоню не выдаём */)tasks(dt,dr);else task=null;
  if(P.score||P.combo>=30)idleT=0;else if(P.st===1&&v>2&&(idleT+=dt)>10&&hintN<(window.DVB&&DVB.story||window.DVOR&&DVOR.mode&&/wake|chase|stuck/.test(DVD.st)?0:window.DVOR&&DVOR.mode?1:3)&&msgT<=0){idleT=0;hintN++;say('Не идёт боком?',HOW(),4)}
  if(P.st===1){P.t-=dt;if(P.t<=30&&!msgN){msgN=1;say('Полминуты',NY.on?'Старый год уже собирает вещи':'И бензин кончится',2)}
    if(P.t<=0){bank();if(TRIAL.go()){P.on=false;P.st=4;fest(false);mus(false);return}/* в новогоднем праздник зовёт дальше, к мосту */P.t=0;P.st=2;P.out=0;why='party';if(NY.on)NY.end(true);else say('Бензин кончился','Зато как красиво',3);if(!NY.on)RADIO.event('party_end');ev('party_end')}}
  else{P.out+=dt;if(P.out>(NY.on?11:4)&&(P.out>26||!(window.STORY&&STORY.busy))||c.pos.z>FIN){bank();P.on=false;finish('party')}}
  if((hudT-=dt)<0){hudT=.1;const s=Math.ceil(P.t),k='Боком: '+num(P.score)+(!window.SQ&&P.combo>=10?' + '+num(Math.round(P.combo/10)*10)+(P.mul>1?' ×'+P.mul:''):'')+'|'+(P.free?SQ.rec():P.st===1?(NY.on?'До курантов ':'Бензина на ')+fmt(s):NY.on?'С Новым годом':'Пусто в баке')+'|'+(P.st===1?line():' ');if(k!==last){last=k;const e=el().children,q=k.split('|');e[0].textContent=q[0]+'\n'+q[2];e[1].textContent=q[1]}}};
P.rows=()=>{if(!P.score)return[];if(!P.free&&P.score>(store.drift||0)){store.drift=P.score;save()}return[['Боком, очков',num(P.score)],['Лучшая серия',num(P.best)],['Рекорд боком',num(store.drift)],...(P.hits?[['Попал в такт',P.hits+' '+plural(P.hits,'раз','раза','раз')]]:[]),...(P.done?[['Заданий на площади',P.done+' из '+TKN]]:[])]};
P._={get task(){return task},set plan(v){plan=v;task=null;gapT=0},get plan(){return plan},get bt(){return bt},get tact(){return tact},PADS};
return P})();
