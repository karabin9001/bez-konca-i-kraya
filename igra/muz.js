// Музыка сцен: весь первый проезд идёт на своих готовых записях. Песни лежат в music/, короткие вещи в muz/, играет их радио (RADIO.scene). Нет файла: в этом месте всё как раньше, собранное программой. window.MUZ
window.MUZ=(()=>{
// near: где по дороге держать запись раскрытой в памяти; дальше она снова сжата
const S={
 field:{f:'ny_field',gain:.95,loop:[.5,29.3],bpm:100,ph:.375,near:[-100,1750]},
 // бой собран из проигрыша «Печки» (145, соль минор) и своих ударов. temno: стемнело, песня ушла за стену; b0…b7: от удара до удара; zhd: просьба по кругу; bros: бросок до добивающего удара; fin: последний аккорд, дальше тишина
 fight:{f:'ny_fight39',gain:1,bpm:145,near:[1300,3100],then:()=>S.tish,P:{temno:{a:0.15,b:6.7707,to:'temn2'},temn2:{a:7.3007,b:13.9214,to:'temn2'},b0:{a:14.4514,b:16.3214,to:'b1'},b1:{a:16.8514,b:20.1314,to:'b2'},b2:{a:20.6614,b:21.5114,to:'b3'},b3:{a:22.0414,b:23.6414,to:'b4'},b4:{a:24.1714,b:26.4714,to:'b5'},b5:{a:27.0014,b:27.9014,to:'b6'},b6:{a:28.4314,b:29.2314,to:'b7'},b7:{a:29.7614,b:38.0373,to:'zhd'},zhd:{a:38.9114,b:42.2217,to:'zhd'},bros:{a:42.7517,b:44.9117},fin:{a:45.4417,b:51.6417}}},
 fall:{f:'ny_fall',gain:.9,near:[3600,4500],then:()=>S.forest.buf&&zone!==''?S.forest:null},
 forest:{f:'ny_forest',gain:1.35,loop:[.5,60.4956],bpm:84,ph:.03,near:[3600,4900]},
 end:{f:'ny_end',gain:1.2,bpm:128,ph:0,near:[4300,1e9],fest:()=>fin_&&NY.fin&&PARTY.st!==2},
 // --- песни. Размечены по самим файлам (tests/razmetka.py, takt.py): темп ровный по всей длине, ph: граница четырёх тактов, bar(k): начало k-го такта. Части смотри в RADIO.recDeck
 // «На цыпочках шин», 90. под облёт только вступление без голоса, чтобы певец не спорил с ведущим: zav шесть долей и pov две, вместе два такта по кругу (своя пауза в конце второго такта по кругу звучала бы дырой); edem: первая строка «Тихо в кабине», дальше целиком; zan: то же с начала, без облёта
 cypa:{f:'На цыпочках шин',dir:1,soft:1,gain:1,bpm:90,ph:6.0549,near:[-200,335],P:{zav:{a:.7216,b:4.7216,to:'pov'},pov:{a:2.0549,b:3.3882,to:'zav'},edem:{a:5.3882,b:69.3882,to:'krug'},zan:{a:.7216,b:69.3882,to:'krug'},krug:{a:26.7216,b:69.3882,to:'krug'}}},
 // «Дорога на Владивосток», 140, без слов. Удар 13,56, второй 47,85
 doroga:{f:'Дорога на Владивосток',dir:1,gain:.92,bpm:140,ph:6.7046,near:[-200,810],P:{udar:{a:13.5618,b:87.2761,to:'krug'},krug:{a:59.8475,b:87.2761,to:'krug'}}},
 // «До океана пустяк», вальс 170. Четыре такта гармони, «Старая Кочка стоит у дороги»; по кругу от проигрыша после первого припева
 kopeika:{f:'До океана пустяк',dir:1,gain:1.35,bpm:170,N:3,ph:.0541,near:[430,1490],P:{stih:{a:4.2894,b:84.76,to:'krug'},krug:{a:42.4070,b:84.76,to:'krug'}}},
 // «Печка на троечку», 145. post: провал «Едет Кочка, пол дрожит»; stih: погоня с поста; pogonya: удар после провала, «Первая! Вторая!» идёт затактом; duel: второй припев
 pechka:{f:'Печка на троечку',dir:1,gain:1,bpm:145,ph:3.3217,near:[1000,3150],P:{post:{a:19.8735,b:33.1148,to:'post',pick:.4},stih:{a:6.6321,b:18.2183,to:'stih',pick:.8},pogonya:{a:36.4252,b:102.632,to:'krug',pick:.85},duel:{a:76.1494,b:102.632,to:'krug',pick:.6},krug:{a:62.9080,b:102.632,to:'krug',pick:.8}}},
 // «Боком-боком», 130. pod: тихое вступление, ждёт въезда; udar: припев, дальше до конца
 bokom:{f:'Боком-боком',dir:1,name:'«Боком-боком»',gain:1,bpm:130,ph:.0543,near:[3300,4330],P:{pod:{a:7.4389,b:14.8235,to:'pod'},udar:{a:14.8235,b:103.4389}}},
 // после боя музыки нет: тишина тоже сцена
 tish:{mute:1,near:[1e9,1e9]},
 // завязка ждёт, пока раскроется песня: доли секунды после рестарта
 zhdu:{mute:1,soft:1,near:[1e9,1e9]}};
const SONG=['cypa','doroga','kopeika','pechka','bokom'],CLEAN=/\s*\([^()]*\)\s*$/,PH_=matchMedia('(pointer:coarse)').matches;for(const k of SONG)S[k].name='«'+S[k].f+'»';
// вход на площадь: удар к z 3888. Едем издалека, сначала играет вступление, и оно подгадано под въезд
const PLZ=3888,BB=4*60/130,eta=()=>car.pos.z<PLZ-2?(PLZ-car.pos.z)/Math.max(6,Math.abs(car.speed)):0;
S.bokom.enter=(from,wait=0)=>{const P=S.bokom.P;if(from>P.udar.a)return{part:'udar',off:from-P.udar.a};const e=eta()-wait;return e<.3?{part:'udar',off:0}:{part:'pod',off:(4-clamp(Math.round(e/BB),1,4))*BB}};
let zone='',todo='',inF=0,fin_=0,busy=0,lvl=0,war=0,first=1,pend=null,rst=0;const M={S,log:[],get busy(){return!!(busy||pend)},get zone(){return zone}},rest=o=>{o.pos=undefined};
for(const k in S){S[k].id=k;S[k].src=null;S[k].buf=null}
M.has=k=>!!(S[k]&&(S[k].mute||S[k].src||S[k].buf));
// грузим по порядку сцен. Песня раскрывается целиком (96 с это 35 МБ), поэтому в памяти их две, на миг три; на телефоне частота ниже, и песня вдвое легче
const WEB=/^https?:$/.test(location.protocol),get_=async(o,u)=>{try{const r=await fetch(u);if(r.ok&&!/html/.test(r.headers.get('content-type')||''))o.src=await r.arrayBuffer()}catch(e){}};
const open_=async(o,x)=>{if(!o.src||o.buf||o.bad)return;busy=1;try{o.buf=await x.decodeAudioData(o.src.slice(0))}catch(e){o.bad=1;o.src=null}busy=0},OFF=window.OfflineAudioContext||window.webkitOfflineAudioContext,small=()=>new OFF(2,1,PH_?32000:48000);
// новая запись «До океана пустяк». Части S.kopeika размечены по прежней записи; для новой их надо снять с файла (tests/razmetka.py) и вписать в NOV: {gain,bpm,ph,P:{stih,krug}}. Пока там пусто, темп и громкость считаем сами, песня идёт целиком по кругу
const NOV={gain:1.35,bpm:170,ph:.0541,P:{stih:{a:4.2894,b:84.76,to:'krug'},krug:{a:42.4070,b:84.76,to:'krug'}}}/* 27.12: музыка та же, что в прежней записи */,nova=async o=>{if(NOV)return void Object.assign(o,NOV);let t={bpm:170,ph:0,gain:1};try{t={...t,...await TRACKS.measure(o.src.slice(0))}}catch(e){}const B=60*(o.N||4)/t.bpm,a=t.ph,b=t.dur?a+Math.floor((t.dur-.05-a)/B)*B:undefined;Object.assign(o,{gain:t.gain,bpm:t.bpm,ph:t.ph,P:{stih:{a,b,to:'krug'},krug:{a,b,to:'krug'}}})};
M.songs=(async()=>{if(!WEB)return;let L=[];try{L=await RADIO.dir('music')}catch(e){}for(const k of SONG){const o=S[k],q=L.find(f=>f.name.replace(CLEAN,'')===o.f);if(q){await get_(o,q.url);if(k==='kopeika'&&!q.kl&&o.src)await nova(o);/* первая нужна сразу после «Поехали», раскрываем ещё в меню */if(k==='cypa')try{await open_(o,small())}catch(e){}}}})();
M.ready=WEB?Promise.all([M.songs,...Object.values(S).filter(o=>!o.dir&&!o.mute).map(o=>get_(o,'muz/'+o.f+'.mp3'))]):Promise.resolve();
// раскрываем по одной и заранее: на ходу это делает браузер в стороне от кадра
const live=o=>RADIO.sceneId===o.id||[RADIO._.cur,...RADIO._.old].some(d=>d&&d.sc===o);
function stock(z){const c=RADIO._.ctx;if(!c||busy)return;const ks=Object.keys(S);ks.unshift(pend?'cypa':z>RAVE-110&&z<TRE-30?'bokom':(todo||zone).split('/')[0]||'end');/* сперва то, что нужно прямо сейчас */for(const k of ks){const o=S[k];if(o.mute)continue;const in_=pend&&k==='cypa'||z>o.near[0]&&z<o.near[1]&&(!o.dir||DEMO.on||NY.on&&k==='bokom');if(!in_||k==='field'&&DEMO.on&&M.has('kopeika')){if(o.buf&&!live(o))o.buf=null;continue}
  if(o.src&&!o.buf&&!o.bad){open_(o,o.dir&&PH_&&OFF?small():c);return}}}
// карта демки: меняется только на событиях. Завязка → первый подарок → заправка и деревня → пост, оглядка, погоня → бой по часам → поединок → тишина → ноты (своя пьеса) → площадь → срыв → лес до самой границы → финиш
const VIL=930,CH=1478,CALM_=2935,RAVE=3850,mood0=RADIO.mood,finale0=RADIO.finale,here=()=>(DEMO.on||NY.on)&&state==='play';
RADIO.mood=m=>{const z=car.pos.z;if(here()){if(m==='chase'&&z>3040){mood0('drive');return}/* перед нотами погоня мелькала на полсекунды */if(m!=='chase'&&RADIO.moodNow==='chase'&&z>CH&&z<CALM_)return}/* началась погоня: держим до затишья */mood0(m)};
if(finale0)RADIO.finale=b=>{if(!b&&here()&&car.pos.z>RAVE-110&&car.pos.z<TRE)return;finale0(b)};// рейв не обрываем между площадью и мостом
// что играть в демке. Назад по дороге музыка не возвращается: lvl помнит, докуда доехали. После дробной черты часть песни
function song(z){const E=EPIC.st,D=DEMO.st;if(NOTES.on||z>RAVE-30)return'';if(E===7||E===9&&D===2&&z<3100)return war&&M.has('fight')?'fight/fin':'tish';if(z>3100)return'';
  if(D===2&&E>1)return E<7?war&&E===6?'pechka/duel':E===5&&M.has('fight')?'fight/temno':'pechka/pogonya':'';
  if(window.AZS&&AZS.on)lvl=Math.max(lvl,2);
  if(z>CH||first&&z>CH-95)lvl=3;else if(z>845||z>800&&TEACH.on!=='horn'&&car.wheels.some(w=>w.on))lvl=Math.max(lvl,2);else if(z>330||(window.ZAV?ZAV.hit:DEMO.got>0))lvl=Math.max(lvl,1);
  return lvl===3?RADIO.moodNow==='chase'&&D<2?'pechka/stih':'pechka/post':['cypa','doroga/udar','kopeika/stih'][lvl]}
const HOW={cypa:{part:'zan'},'doroga/udar':{at:'beat',lead:.4,hit:1,L:1.6,why:'фуры поперёк'},'kopeika/stih':{L:2.2,why:'после фур'},'pechka/post':{L:1,why:'пост'}/* обе со словами: хвост короткий, чтобы не пели разом */,'pechka/stih':{at:'beat',lead:.5,L:1,why:'инспектор погнался'},'pechka/pogonya':{at:'beat',lead:.9,hit:1,L:1.4,why:'погоня'},'pechka/duel':{at:'now',L:.7,low:.06,when:()=>CLASH.on&&CLASH.thr?RADIO._.ctx.currentTime+Math.max(.06,CLASH.TA+CLASH.HF-CLASH.T):0,why:'добивающий удар'},'fight/temno':{at:'bar',lead:.25,w:1.75,L:1.1,why:'стемнело'},'fight/b0':{at:'now',L:.5,hit:1,why:'гудок и бой'},'fight/bros':{at:'now',L:.3,hit:1,why:'бросок'},'fight/fin':{at:'bar',lead:.12,w:1.7,L:.9,why:'последний аккорд'},tish:{at:'beat',L:3.4,why:'тишина'},'polet/nar':{at:'beat',lead:.25,L:1.2,why:'погоня перед взлётом'},'polet/posad':{at:'beat',lead:.12,hit:1,L:.8,why:'посадка'}};
const WHY={field:'поле',fight:'бой',fall:'срыв',forest:'лес',end:'финиш'},note=(w,T)=>{M.log.push([+(RADIO._.ctx?T===true||!T?RADIO._.ctx.currentTime:T:0).toFixed(2),car.pos.z|0,w,(HOW[w]||{}).why||WHY[w]||'']);if(M.log.length>60)M.log.shift()};
function where(z){if(fin_)return'end';{const p=window.POGON&&POGON.mus;if(p&&M.has('polet'))return p}/* погоня и посадка: poly_pog.js */if(CLASH.on)return!CLASH.thr?'fight/b0':/* припев заводим за секунду, чтобы затакт и первая доля легли ровно на удар */CLASH.T>CLASH.TA+CLASH.HF-1?'pechka/duel':'fight/bros';if(TRIAL.st===1)return'fall';if(TRIAL.st===2||TRIAL.st===3&&z>TRE&&z<FIN)return'forest';
  if(DEMO.on){const w=song(z);return!w||M.has(w.split('/')[0])?w:z>VIL&&z<1720&&RADIO.moodNow!=='chase'?'field':''}
  if(FIELD.on&&z<FZ.b+6){if(!inF)inF=z>FZ.a+16||z>300&&Math.abs(ps_u())>8;else if(z<FZ.a)inF=0}else inF=0;return inF?'field':''}
M.end=()=>{fin_=1;if(DEMO.on){store.rides=(store.rides||0)+1;RADIO.all=true;save()}};
// радио спрашивает, ждать ли: своя запись вот-вот вступит, песне эфира мелькать незачем
RADIO.map=()=>rst||NOTES.on||here()&&!fin_&&(DEMO.on||car.pos.z>RAVE-110)&&(()=>{const z=car.pos.z,w=where(z);return!!w&&M.has(w.split('/')[0])||z>RAVE-30&&z<TRE-30&&M.has('bokom')})();
RADIO.square=()=>S.bokom.buf?[S.bokom]:[];
// запись для завязки: отдаёт её calm.js. part: с какой части. false: файла нет или игрок поставил своё
M.calm=part=>{const o=S.cypa,c=RADIO._.ctx;pend=null;if(!DEMO.on||!M.has('cypa')||o.bad)return false;/* в самый первый раз звука ещё нет, он включится через миг: сцену займём уже сейчас */zone='cypa';todo='';if(!o.buf){if(RADIO.scene(S.zhdu,{at:'now',L:.5})===false)return false;pend={part,t:c?c.currentTime+.08:.1};stock(8);return true}const r=RADIO.scene(o,{part,at:'now'});if(r===false)return false;first=0;note('cypa',r);return true};
M.calmGo=()=>{if(pend){pend.part='edem';pend.t=RADIO._.ctx.currentTime}else RADIO.scene(S.cypa,{part:'edem',at:'bar',on:3,lead:.12,w:2.7})};
M.drop=()=>{const o=S.doroga;if(!o.buf)return 0;const T=RADIO.scene(o,{...HOW['doroga/udar'],part:'udar',over:1});if(T===false)return 0;zone='doroga/udar';lvl=Math.max(lvl,1);first=0;todo='';note(zone,T);return T===true?0:T};
// перед возвращением звука после ролика: сразу то, что нужно сцене, а не то, что играло до него
{const q=RADIO.quiet;RADIO.quiet=(b,lead)=>{if(b&&!RADIO.on&&here0())pick(car.pos.z);q(b,lead)}}
const here0=()=>DEMO.on||NY.on;
// рейв площади просят до того, как запись раскрылась: ждём её (доли секунды), а не заводим другую
{const p=RADIO.party;RADIO.party=b=>{const o=S.bokom,z=car.pos.z;if(b&&here0()&&o.src&&!o.buf&&!o.bad&&z>o.near[0]&&z<TRE-30&&!RADIO.partyOn)return;p(b)}}
M.reset=q=>{rst=NY.on&&q!==999;/* новый заезд: песня эфира не мелькает, музыку поставит первый же кадр */if(finale0&&RADIO.partyOn)finale0(false);inF=fin_=lvl=war=0;first=1;RADIO.all=!!store.rides;const c=CALM.on&&/cypa|zhdu/.test(RADIO.sceneId);if(!c)pend=null;zone=c?'cypa':'';todo='';for(const k in S)if(!c||k!=='cypa')rest(S[k]);if(RADIO.sceneId&&!c)RADIO.scene(null);mood0('drive')};
M.step=play=>{const z=car.pos.z;if(state!=='menu')stock(z);if(!play&&!fin_)return;rst=0;
  if(play&&finale0&&(DEMO.on?z>RAVE:NY.on&&z>RAVE-110)&&z<TRE-30&&!NOTES.on&&!RADIO.partyOn&&TRIAL.st===0&&(S.bokom.buf||!S.bokom.src||S.bokom.bad)){finale0(true);const d=RADIO._.cur;if(d&&d.rec)note('bokom/'+d.part,d.T0)}
  pick(z);
  // площадь: вступление крутится, пока до въезда дальше ближайшего такта
  {const d=RADIO._.cur;if(d&&d.rec&&RADIO.partyOn&&d.sc===S.bokom&&d.part==='pod'&&d.Q[d.Q.length-1].name!=='udar'){const T=RADIO._.edge({lead:.12,w:3}),t=T-RADIO._.ctx.currentTime,e=eta();if(e<=t+BB*.4){d.jump('udar',e<t-.9?RADIO._.edge({at:'beat',lead:.12}):T);note('bokom/udar',T)}}}};
// бой: каждая часть начинается с удара. Кадр отстал или пропустили: переставляем только ещё не прозвучавший удар, темп не трогаем
const HT=[0,1.87,5.15,6,7.6,9.9,10.8,11.6];
function boy_(){const d=RADIO._.cur;if(!d||!d.rec||!CLASH.on&&!(CLASH.back>0&&d.sc===S.pechka))return;const n=RADIO._.ctx.currentTime;
  if(CLASH.thr){/* припев уже заведён, а кадр отстал или бросок пропустили: переставляем его на удар */const q=d.Q[0],e=CLASH.on?CLASH.TA+CLASH.HF-CLASH.T:0,T=n+Math.max(.06,e);if(d.sc===S.pechka&&d.Q.length===1&&q.T>n+.08&&Math.abs(T-q.T)>.04){if(e<=0)for(const o of RADIO._.old)if(o.sc===S.fight&&o.S){o.S.o.gain.cancelScheduledValues(n);o.S.o.gain.setTargetAtTime(0,n,.05)}q.e.disconnect();d.jump('duel',T)}return}
  if(d.sc!==S.fight)return;if(CLASH.T>=CLASH.TA){if(/^b[0-6]$/.test(d.part)&&!d.Q.some(q=>q.name==='b7'&&q.T<n+.05)/* уже назначена: не откладываем */)d.jump('b7',n+.03);return}
  const q=d.Q[d.Q.length-1],w=d.Q[d.Q.length-2],k=+q.name[1],T=n+HT[k]-CLASH.T;if(w&&w.T<=n&&q.name[0]==='b'&&k>0&&q.T>n+.05&&T>n+.04&&Math.abs(T-q.T)>.025)d.jump(q.name,T)}
Object.defineProperty(M,'boy',{get:()=>{const d=RADIO._.cur,c=RADIO._.ctx;return!!(d&&d.rec&&RADIO.on&&c.state==='running'&&EPIC.st>4&&(d.sc===S.fight||d.sc===S.pechka))}});/* битва звучит своей музыкой: куранты и сердце уже в ней */
RADIO.mild=()=>!DEMO.on?'':CLASH.on&&CLASH.thr?'h':CLASH.on||EPIC.st>1&&EPIC.st<8?'b':'';
function pick(z){const w=where(z);if(/^fight/.test(w))war=1;boy_();if(first&&zone==='cypa'&&CALM.t>1)first=0;
  // песня раскрылась: вступает с того места, где была бы, начнись она вместе с облётом
  if(pend){const o=S.cypa;if(w!=='cypa'||RADIO.sceneId!=='zhdu'||o.bad)pend=null;else if(o.buf){const q=pend,d=Math.max(0,RADIO._.ctx.currentTime+.06-q.t),p=o.P[q.part],L=p.b-p.a,t=d%(L+o.P.pov.b-o.P.pov.a),far=d>L-1;pend=null;o.pos=far?q.part==='zav'?{part:t<L?'zav':'pov',off:t<L?t:t-L,t:d}:{part:'edem',off:0,t:0}:{part:q.part,off:d,t:d};note('cypa',RADIO.scene(o));first=0;return}else return}
  if(w==='doroga/udar'&&CALM.on&&M.has('doroga')&&S.doroga.buf&&/cypa|zhdu/.test(RADIO.sceneId))return;/* первый удар даёт calm.js: в долю и с гулким «бум» */
  if(w!==zone){zone=w;todo=w;if(!w){const o=S[RADIO.sceneId];if(o&&(o.loop||o.P||o.mute)&&!NOTES.on&&!(z>RAVE-30&&M.has('bokom')&&RADIO.map()))RADIO.scene(null)}}
  if(!todo)return;const[k,part]=todo.split('/'),o=S[k],n=RADIO.sceneId;/* продолжаем не с саней, а завязку уже завели: снимаем, пока не зазвучала */if(first&&n==='cypa'&&k!==n&&M.has(k)&&!o.buf&&!o.mute){RADIO.scene(S.zhdu,{at:'now',L:.1});return}if(k==='forest'&&(n==='fall'||n==='forest')||!M.has(k)){todo='';return}
  if(!o.buf&&!o.mute)return;
  // игрок только что сам включил эту же песню (N в завязке): не начинаем её заново
  if(k==='doroga'&&!n&&RADIO.title===o.f){todo='';return}
  rest(o);if(todo==='fight/b0'&&CLASH.T>.2&&CLASH.T<CLASH.TA&&n!=='fight'){/* запись опоздала к гудку: входим с того места, где бой уже идёт */let i=7;while(HT[i]>CLASH.T)i--;o.pos={part:'b'+i,off:CLASH.T-HT[i],t:0};note(todo,RADIO.scene(o,.1));first=0;todo='';return}
  if(RADIO.partyOn){if(k==='end')RADIO.party(false);else if(finale0)finale0(false)}
  if(o.P||o.mute){const h=HOW[todo]||{},r=RADIO.scene(o,{...h,T:h.when?h.when():0,part:h.part||part||'',...(first&&k!=='cypa'?{at:'now',in_:.6}:{})});if(r!==false){note(todo,r);first=0}todo='';return}
  const r=RADIO.scene(o,k==='fall'||k==='fight'?0:k==='end'?.05:.7);if(r!==false){note(todo,r);first=0}if(r!==false||k!=='field')todo=''}
// подключение через соседей, как у тропы и лампочек
{const r=POLE.reset,p=POLE.step;POLE.reset=q=>{r(q);M.reset(q)};POLE.step=(dt,play)=>{p(dt,play);M.step(play)}}
return M})();
