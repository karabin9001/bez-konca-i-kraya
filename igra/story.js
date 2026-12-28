// Сюжет: дедов список «резина, хлеб, океан». Точки данными; видео и голос по желанию, без файлов всё держится на субтитрах.
// Файлы: video/<имя>.mp4, voice/<ключ>.(m4a|mp3|ogg|wav). Ключи и имена те же, что ниже, таблицы в СЦЕНАРИЙ.md.
window.STORY=(()=>{
const GAP=25,STALL=2500,el=i=>document.getElementById(i),me=(k,t)=>['me',k,t];
// --- сцены на весь экран: видео поверх игры, без него текст в кадре. c — вид листка: a — лицо, b — вычеркнут хлеб, o — оборот
const SCENES={
 intro:{v:'intro',L:[[...me('intro1','Эту Кочку мне отдал дед. В бардачке лежал список дел. Восьмидесятый год, его почерк.')],[...me('intro2','Резина, хлеб, океан. Вычеркнута только резина.'),'a'],[...me('intro3','До океана девять тысяч сто. Отпуск две недели. Хлеб возьму по дороге.'),'a']]},
 end:{v:'end',L:[[...me('end1','Резина есть. Хлеб есть, лаваш считается. Остался океан.'),'b'],[...me('end2','Переворачиваю список, а там дедовой рукой: «Заправиться».'),'o'],[...me('end3','Хороший список. Жаль, двусторонний.'),'o']]}};
// --- точки в дороге: s — окно по дороге, e — событие и сколько секунд оно ждёт, p — важность, ch — можно в погоне, L — варианты по очереди
const PTS=[
 {id:'moscow',s:[125,390],p:2,L:[[me('msk1','Всё, Москва кончилась. Дед в восьмидесятом досюда доехал и вернулся: хлебный закрывался.')],[me('msk2','В дедовом атласе дальше страницы нет. Он в неё леща завернул.')]]},
 {id:'dog',e:'dog',ttl:14,p:2,L:[[me('dog1','Собака на крыше. В списке её нет. Сейчас допишу.')],[me('dog2','Ладно, едешь со мной. Только на поворотах не комментируй.')]]},
 {id:'yamy',s:[510,1300],p:1,L:[[me('yam1','Ямы девять километров. Дед учил: если видно дно, это ещё не яма.')]]},
 {id:'bus',s:[540,634],p:2,L:[[me('bab1','Бабушка ждёт автобус. Он тут с девяносто восьмого не ходит. Она в курсе, ей отсюда просто всех видно.')],[me('bab2','Яблок бы взять. Но она не продаёт, она угощает, а это часа на полтора.')]]},
 {id:'ded1',s:[760,1130],p:3,v:'ded1',L:[[me('ded1','Дед видео прислал. Сорок секунд варежки и голос: «Оно пишет или нет?»')]]},
 {id:'gai',s:[1010,1250],p:2,if:()=>dps.st==='post',L:[[me('gai1','Впереди пост. Так, лицо человека, который едет за хлебом.')],[me('gai2','Права тут, страховка тут. Аптечка восьмидесятого года, зелёнка ещё булькает.')]]},
 {id:'laptev',e:'laptev',ttl:16,p:3,L:[[['cop','cop_okean','Океан увидите, передайте, что Лаптев тоже собирался.'],me('laptev','Ещё одного в список дописать.')],null]},
 {id:'chase',e:'chase',ttl:14,p:3,ch:1,L:[[me('pog1','Он на Кочке, и я на Кочке. Сейчас один из нас узнает про свою правду.')],[me('pog2','За мной гонится такая же Кочка. Со стороны, наверное, красиво: парад.')]]},
 {id:'escaped',e:'escaped',ttl:20,p:2,L:[[me('ushel1','У Кочки восемьдесят лошадей. Сегодня впервые пришли все.')]]},
 {id:'pole',s:[1640,1930],p:2,L:[[me('pole1','Шестьдесят километров проехал. Осталось столько же, и так ещё сто пятьдесят раз.')],{v:'kot',q:[me('kot1','Дед прислал кота в коробке. Пишет, что кот тоже собрался, просто не решил куда.')]}]},
 {id:'ded2',s:[1960,3500],p:3,v:'ded2',L:[[me('ded2','Дед налил таз, пустил мыльницу и говорит: вот тебе океан, не мучайся.')]]},
 {id:'half',e:'half',ttl:12,p:1,ch:1,L:[[me('polov1','Что-то отвалилось. Раз едем, значит, было лишнее.')]]},
 {id:'market',s:[3525,3640],p:2,L:[[me('ryn1','Рынок. Яблоки, рыба, полотенца с тигром. Хлеба нет. Дед, я тебя понимаю.')],[['dj','dj_hleb','Красная Кочка ищет хлеб. Кто видел, позвоните. Кто съел, не звоните.'],me('ryn2','Откуда он знает.')]]},
 {id:'hleb',e:'plaza',ttl:40,p:4,fin:1,L:[[me('hleb1','Шашлык в лаваше. Лаваш считается. Всё, вычёркиваю хлеб.')]]},
 {id:'party',e:'party',ttl:40,p:5,fin:1,L:[[me('prazd1','Дед, тут шестёрки водят хоровод. Встану на минутку, океан не остынет.')]]},
 {id:'kuranty',e:'party_end',ttl:30,p:6,fin:1,v:'ded3',L:[[me('kur1','С новым счастьем, дед. Мы почти доехали. Девять тысяч осталось.')]]}];
// на посту: починил жезлом или дал печать
const POSTL={fix:[me('pochin1','Стукнул жезлом, и печка заработала. Тридцать лет ездили не к тем мастерам.')],stamp:[me('pechat1','Печать «Пытался». Наклею в список, напротив океана.')]};
const SHORT={start:['dj','dj_start','Красная Кочка выехала за хлебом. Уточнение: и за океаном.']};

// --- разметка и стиль: свои, чтобы не трогать чужое
{const s=document.createElement('style');s.textContent=`
#sub{position:fixed;left:calc(382px + var(--sl));right:calc(430px + var(--sr));bottom:calc(18px + var(--sb));margin:0 auto;width:fit-content;max-width:540px;background:rgba(16,25,26,.72);border-radius:10px;padding:10px 16px;font-size:18px;line-height:1.35;text-align:center;text-wrap:balance;color:var(--egg);pointer-events:none;opacity:0;transition:opacity .25s}#sub.on{opacity:1}
@media(max-width:1180px){#sub{left:16px;right:16px;bottom:calc(176px + var(--sb))}}
@media(min-width:621px) and (max-width:1180px){body:not(.touch):has(#phone:not([hidden])) #sub{right:calc(332px + var(--sr))}}
body.touch #sub{left:calc(200px + var(--sl));right:calc(206px + var(--sr));bottom:calc(22px + var(--sb))}
@media(max-width:820px){body.touch #sub{left:16px;right:16px;bottom:calc(302px + var(--sb))}}
@media(max-width:620px){#sub{bottom:calc(186px + var(--sb));font-size:16px}body.touch #sub{bottom:calc(302px + var(--sb))}}
@media(max-height:480px){#sub,body.touch #sub{font-size:15px;padding:7px 12px}body.touch #sub{left:calc(200px + var(--sl));right:calc(206px + var(--sr));bottom:calc(66px + var(--sb))}}
#phone{position:fixed;right:calc(16px + var(--sr));bottom:calc(136px + var(--sb));width:304px;background:#0b1112;border:2px solid #33403f;border-radius:16px;padding:0 8px 10px;box-shadow:0 10px 30px #0008}
#phone p{margin:0;display:flex;justify-content:space-between;align-items:center;font-size:14px;font-weight:600;padding-left:4px}#phone button{background:none;font-size:14px;color:var(--dim);padding:8px 4px}#phone kbd{padding-left:4px}
#phone video{opacity:.999/* иначе Edge на Windows вешает над окошком чёрный прямоугольник того же размера */;display:block;width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:7px;background:#000}
body.touch #phone{bottom:calc(204px + var(--sb));width:240px}
@media(max-width:620px){#phone{bottom:calc(270px + var(--sb))}#phone,body.touch #phone{width:150px;padding:0 6px 7px}body.touch #phone{bottom:calc(372px + var(--sb))}#phone p,#phone button{font-size:13px}}
@media(min-width:621px) and (max-width:820px) and (min-height:481px){body.touch #phone{bottom:calc(372px + var(--sb))}}
@media(max-height:480px){#phone,body.touch #phone{top:calc(142px + var(--st));bottom:auto;right:calc(192px + var(--sr));width:130px;padding:0 6px 6px}#phone p span{display:none}#phone p{font-size:13px}#phone button{min-height:34px;padding:4px}}
@media(max-height:480px) and (max-width:740px){#phone,body.touch #phone{top:calc(114px + var(--st));right:calc(16px + var(--sr));width:116px}}
#scene{position:fixed;inset:0;overflow:hidden}
#scene video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#000;opacity:0;transition:opacity .3s}#scene.full video{opacity:1}
#scene.soft video,#scene.soft.full video{transition:none;opacity:0}#scene.tail{pointer-events:none}#scene.tail #stskip{display:none}#scene i{position:absolute;left:0;right:0;height:11vh;background:#070b0c;animation:stbar .5s both}#scene i:nth-of-type(1){top:0}#scene i:nth-of-type(2){bottom:0;height:calc(24vh + var(--sb));background:linear-gradient(0deg,#070b0c 45%,#070b0c00)}#scene.full i:nth-of-type(1){display:none}@keyframes stbar{from{opacity:0}}
#stx{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(7vh + var(--sb));width:min(760px,calc(100vw - 48px));margin:0;min-height:2.6em;display:flex;align-items:flex-end;justify-content:center;font-size:clamp(19px,2.3vw,27px);line-height:1.3;text-align:center;text-wrap:balance;text-shadow:0 2px 10px #000;opacity:0;transition:opacity .25s}#stx.on{opacity:1}
#scene.held #stskip{display:none}#stskip{position:absolute;right:calc(20px + var(--sr));top:calc(18px + var(--st))}
#list{position:absolute;right:max(7vw,24px);top:16vh;width:min(250px,42vw);perspective:900px;opacity:0;transform:rotate(3deg) translateY(24px);transition:opacity .4s,transform .4s}#list.on{opacity:1;transform:rotate(3deg)}#scene.full #list{display:none}
#list>div{position:relative;transform-style:preserve-3d;transition:transform .7s}#list.o>div{transform:rotateY(180deg)}
#list ul{margin:0;list-style:none;padding:26px 20px 34px 30px;min-height:236px;color:#26337a;font:600 34px/44px "Sofia Sans Extra Condensed","Arial Narrow",sans-serif;letter-spacing:.02em;backface-visibility:hidden;-webkit-backface-visibility:hidden;background:repeating-linear-gradient(0deg,#5f86a02e 0 1px,#0000 1px 22px),repeating-linear-gradient(90deg,#5f86a02e 0 1px,#0000 1px 22px),#ded6bd;box-shadow:0 14px 34px #000a}
#list ul+ul{position:absolute;inset:0;transform:rotateY(180deg)}#list li{width:fit-content;transform:rotate(-1.4deg);background:linear-gradient(#b3271c,#b3271c) 0 54%/0 3px no-repeat;transition:background-size .5s .7s}#list li:nth-child(2){transform:rotate(1deg) translateX(5px)}#list li.x,#list.b li.y,#list.o li.y{background-size:100% 3px}
@media(max-width:620px){#list{right:50%;margin-right:-105px;width:210px;top:auto;bottom:34vh}#list ul{font-size:28px;line-height:36px;min-height:180px;padding:18px 18px 22px 26px}#scene.intro #list{top:calc(11vh + 18px);bottom:auto}#stx{bottom:calc(9vh + var(--sb))}#scene i:nth-of-type(2){height:calc(34vh + var(--sb))}}
@media(max-height:480px){#list{width:172px;top:72px;right:calc(24px + var(--sr))}#list ul{font-size:25px;line-height:32px;min-height:140px;padding:14px 14px 18px 20px}#stx{bottom:calc(5vh + var(--sb))}}
body.scene :is(#top,#dash,#radio,#msg,#chase,#touch,#talk,#menu,#garage,#end){visibility:hidden!important}
#duo{display:flex;flex-wrap:wrap;gap:10px 22px}#end{justify-content:safe center}#stlist{font-size:15px;line-height:1.4}@media(max-height:830px){#end:has(#stlist){gap:9px;padding-top:calc(14px + var(--st));padding-bottom:calc(14px + var(--sb))}#end:has(#stlist) #res{line-height:1.3;gap:2px 26px}#end:has(#stlist) #res b{font-size:36px}#end:has(#stlist) #say{line-height:1.35}}#stlist s{opacity:.6}`;document.head.append(s)}
const mk=(h)=>{const d=document.createElement('div');d.innerHTML=h;return d.firstElementChild};
const sub=mk('<div id="sub" role="status"></div>'),phone=mk('<div id="phone" hidden><p><span>Видео от деда</span><button type="button">Скрыть<kbd>Enter</kbd></button></p></div>'),
 full=mk('<div id="scene" hidden><i></i><i></i><div id="list"><div><ul><li class="x">Резина</li><li class="y">Хлеб</li><li>Океан</li></ul><ul><li>Заправиться</li></ul></div></div><p id="stx" role="status"></p><button type="button" id="stskip">Пропустить <kbd>Enter</kbd></button></div>');
const V=document.createElement('video');V.playsInline=true;V.setAttribute('webkit-playsinline','');V.preload='auto';V.disablePictureInPicture=true;V.disableRemotePlayback=true;
el('pause').before(sub,phone,full); // панель паузы остаётся выше сцены
phone.querySelector('button').onclick=full.querySelector('#stskip').onclick=e=>{skip();e.currentTarget.blur()};
// выключатель в меню рядом с выпуском
let on=true;const seg=()=>{const b=el('ss');b.innerHTML='';for(const[n,v]of[['Вкл',true],['Выкл',false]]){const e=document.createElement('button');e.type='button';e.textContent=n;e.setAttribute('aria-pressed',on===v);e.onclick=()=>{on=v;store.story=v;save();seg()};b.append(e)}};
{const f=el('se').closest('fieldset'),d=document.createElement('div');d.id='duo';f.before(d);d.append(f,mk('<fieldset><legend>Сюжет</legend><div class="seg" id="ss"></div></fieldset>'))}

// --- какие файлы лежат в папках: list.json или листинг сервера, нет папки — просто нет файлов
const files={video:{},voice:{}},EXT={video:['mp4','webm'],voice:['m4a','mp3','ogg','wav']};
async function scan(k){const best={};for(const u of[k+'/list.json',k+'/'])try{const r=await fetch(u,{cache:'no-cache'});if(!r.ok)continue;const t=await r.text(),L=/json$/.test(u)?JSON.parse(t):[...t.matchAll(/href="([^"?#]+)"/gi)].map(m=>decodeURIComponent(m[1]));
  for(const q of L){const n=String(q).split('/').pop(),m=/^(.+)\.(\w+)$/.exec(n),i=m?EXT[k].indexOf(m[2].toLowerCase()):-1;if(i<0)continue;const id=m[1].toLowerCase();if(!(best[id]<=i)){best[id]=i;files[k][id]=k+'/'+encodeURIComponent(n)}}}catch(e){}}
const ready=Promise.all([scan('video'),scan('voice')]).then(()=>{const u=vurl('intro');if(u&&!vm){full.prepend(V);V.src=V.d=u}});
// осенью можно подложить свои кадры: intro_osen.mp4 вместо intro.mp4
const vurl=n=>!n?null:(!(window.NY&&NY.on)&&files.video[n+'_osen'])||files.video[n]||null;

// --- голос: запись играет через общий звук игры, поэтому «без звука», пауза и скрытая вкладка работают сами
const raw={};let duckd=0;
// под своей репликой музыка тише, под роликом в телефоне едва слышна: там говорят, а в песнях поют на тех же частотах. Возвращается плавно
const duck=b=>{b=b?vm==='win'?2:1:0;if(b===duckd)return;const w=duckd;duckd=b;RADIO.levels(b?{radio:b===2?.06:RADIO.loud?.8:.28,speech:.4}:{radio:1,speech:1},w===2?.45:.13)};
const bytes=k=>raw[k]||(raw[k]=fetch(files.voice[k]).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null));
async function voice(k){if(!files.voice[k]||!A)return null;const b=await bytes(k);if(!b){delete files.voice[k];return null}return new Promise(r=>{try{const d=A.x.decodeAudioData(b.slice(0),r,()=>r(null));if(d&&d.catch)d.catch(()=>{})}catch(e){r(null)}})}
// телефонная запись: срезаем тишину по краям и выравниваем громкость
function trim(b){const d=b.getChannelData(0),n=d.length;let pk=0;for(let i=0;i<n;i+=3)pk=Math.max(pk,Math.abs(d[i]));if(pk<.002)return null;const th=pk*.05;let a=0,z=n-1,s=0,c=0;while(a<z&&Math.abs(d[a])<th)a++;while(z>a&&Math.abs(d[z])<th)z--;for(let i=a;i<z;i+=3){const q=d[i]*d[i];if(q>th*th){s+=q;c++}}
  const from=Math.max(0,a/b.sampleRate-.06);return{from,len:Math.min(b.duration,z/b.sampleRate+.18)-from,g:clamp(.17/Math.sqrt(s/(c||1)),.3,Math.min(6,1.1/pk))}}
// реплика: свой голос — субтитр и запись, ведущий и инспектор — через радио
const est=t=>clamp(1.5+t.length/14,2.8,9);
function speak([who,key,text],box,wait){const k={t:0,T:est(text),who,src:null,dead:false,stop(){if(k.dead)return;k.dead=true;box.classList.remove('on');if(k.src){const{s,v}=k.src;try{v.gain.setTargetAtTime(0,A.x.currentTime,.04);s.stop(A.x.currentTime+.2)}catch(e){}}if(!vm)duck(false)}};log.push(key);
  if(who!=='me'){RADIO.say(text,who,key);return k}
  box.textContent=text;box.classList.add('on');
  voice(key).then(b=>{if(!b||k.dead||k.t>2.5)return;const q=trim(b);if(!q)return;const s=A.x.createBufferSource(),v=A.x.createGain();s.buffer=b;v.gain.value=q.g;s.connect(v);v.connect(A.out);s.start(0,q.from,q.len);k.src={s,v};k.T=k.t+q.len+.45;duck(true)});return k}

// --- видео: один элемент на всё. vm — 'full', 'win' или пусто
let vm='',vst=null,vq=false;
function vstart(n,mode){const u=vurl(n);if(!u)return false;if(tail)tailEnd();V.style.opacity='';/* после растворения элемент оставался прозрачным: звук есть, кадр чёрный */vst={u,mode,ct:-1,tp:performance.now(),ls:0,shown:false,held:false,n};vm=mode;
  if(mode==='win'){phone.append(V);phone.hidden=false;phone.style.opacity=0}else if(full.firstChild!==V)full.prepend(V);
  if(V.d!==u||V.currentTime>.05||V.error)V.src=V.d=u;vq=false;V.volume=0;V.muted=muted;if(mode==='win')duck(true);vplay();return true}
const vplay=()=>{const v=vst,p=V.play();if(p)p.catch(e=>{if(vst!==v||v.held||e.name==='AbortError')return;if(e.name==='NotAllowedError'&&!V.muted){vq=true;V.muted=true;V.play().catch(()=>vfail(true))}else vfail(true)})};
function vstop(){if(!vm)return;vm='';vst=null;V.pause();phone.hidden=true;const k=(sc||cur||0).k;duck(!!(k&&k.src))}
function vfail(bad){if(!vm)return;if(bad)for(const k in files.video)if(files.video[k]===vst.u)delete files.video[k];const f=vm==='full'&&vst.shown;log.push('видео не пошло: '+vst.n);vstop();if(sc){sc.v=0;if(f)close(false)}}
V.onplaying=()=>{if(!vm||vst.shown)return;vst.shown=true;if(vm==='win'){phone.style.opacity=1;duck(true)}else if(sc&&vm==='full'){sc.full=true;freeze()}};
V.onended=()=>{if(!vm)return;const f=vm==='full';vstop();if(sc){sc.v=0;if(f&&sc.full&&(sc.k||sc.i<sc.S.L.length-1))thaw()}};V.onerror=()=>{if(vm)vfail(true)};
const vhold=b=>{if(!vm||vst.held===b)return;vst.held=b;if(b)V.pause();else{vst.tp=performance.now();vplay()}};
// кадр не меняется дольше 2.5 с — идём дальше; если вкладка сама спала, отсчёт заново
function vwatch(){if(!vm)return;const n=performance.now(),v=vst;V.muted=muted||vq;/* края звука мягкие */const ed_=V.duration>1?clamp(Math.min(V.currentTime/.3,(V.duration-V.currentTime)/.35),0,1):0;V.volume=ed_*((sc?sc.k:cur&&cur.k)&&(sc?sc.k:cur.k).src?.35:vm==='win'?.8:1);if(v.held||n-v.ls>1000)v.tp=n;v.ls=n;if(V.currentTime!==v.ct){v.ct=V.currentTime;v.tp=n}else if(n-v.tp>STALL)vfail(false)}

// --- сцена: строки идут по игровому времени, под видео игра и радио стоят
let sc=null;const list=full.querySelector('#list'),stx=full.querySelector('#stx');
const freeze=()=>{prev=sc.st;state='pause';sc.S.soft?RADIO.quiet(false):RADIO.power(false);full.classList.add('full');STORY.full=true};
// ролик короче слов: не держим застывший кадр, договариваем поверх игры
const thaw=()=>{sc.full=STORY.full=false;full.classList.remove('full');state=sc.st==='end'||sc.st==='menu'?sc.st:'scene';RADIO.power(true)};
function scene(id){const S=SCENES[id];if(!S){const p=PTS.find(p=>p.id===id);if(p&&on&&!sc&&isLive()){stop();fire(p)}return Promise.resolve({id,ok:!!p})}
  if(!on)return Promise.resolve({id,ok:false});if(sc)close(true);stop();
  return new Promise(res=>{sc={id,S,i:-1,k:null,v:0,st:state,full:false,held:false,res,t:0,wait:0,T:S.L.reduce((a,l)=>a+est(l[2]),0)};seen.add(id);log.push('сцена '+id);
    if(tail)tailEnd();full.className=id+(S.soft?' soft':'');list.className='';stx.className='';stx.textContent='';full.hidden=false;document.body.classList.add('scene');msgT=0;el('msg').classList.remove('on');
    if(state!=='end'&&state!=='menu')state='scene';if(vstart(S.v,'full'))sc.v=1;vwatch()})}
// quit — без возврата состояния: его уже сменил новый заезд
// мягкий конец: игра уже едет, а ролик растворяется поверх неё вместе со своим звуком
let tail=null;const tailEnd=()=>{tail=null;if(!vm)V.pause();full.hidden=true;full.classList.remove('tail')};
function tailStep(){const n=performance.now(),k=1-(n-tail.t)/tail.ms;if(k<=0)return tailEnd();V.muted=muted||vq;V.volume=clamp(tail.v*k*k,0,1);V.style.opacity=k*k*(3-2*k)}
function soften(s,skipped){tail={t:performance.now(),ms:skipped?300:850,v:V.volume};sc=null;vm='';vst=null;STORY.full=false;document.body.classList.remove('scene');full.classList.add('tail');
  if(state==='scene'||state==='pause')state=s.st;RADIO.quiet(true);last_=clock;s.res({id:s.id,ok:true,skipped:!!skipped})}
function close(skipped,quit){const s=sc;if(!s)return;if(s.S.soft&&s.full&&!quit)return soften(s,skipped);V.style.opacity='';if(s.S.soft)RADIO.quiet(true);if(s.k)s.k.stop();sc=null;if(vm==='full')vstop();full.hidden=true;document.body.classList.remove('scene');STORY.full=false;
  if(!quit){if(state==='scene'||(state==='pause'&&s.full))state=s.st;if(s.full)RADIO.power(true);last_=clock}
  if(s.st!=='end'&&!quit){yaw=pitch=0;camA=null}duck(false);s.res({id:s.id,ok:true,skipped:!!skipped})}
function hold(){if(!sc||sc.held||state==='end'||sc.st==='end'||sc.st==='menu')return;sc.held=true;full.classList.add('held');if(!sc.full){prev=state;state='pause'}el('pause').hidden=false;if(A){RADIO.power(false);A.x.suspend()}vhold(true)}
function stepScene(dt){const s=sc;if(s.held){if(state==='pause')return;s.held=false;full.classList.remove('held');if(s.full)freeze();vhold(false)}
  vwatch();if(!sc)return;s.t+=dt;
  // мягкая сцена: картинка проступает, к концу заранее ставим музыку игры так, чтобы её первая доля пришла на стык
  if(s.S.soft&&s.full){const u=V.currentTime,D=V.duration;V.style.opacity=clamp(u/.6,0,1);if(D>1){const at=s.S.cue||D-.85;if(s.S.lead&&!s.led&&u>=at-s.S.lead){s.led=1;RADIO.quiet(true,at-u)}if(s.led)RADIO.tick(dt);if(u>=at)return close(false)}}
  // ведущий договаривает, потом мы
  if(!s.full&&s.i<0&&RADIO.speaking&&(s.wait+=dt)<4)return;
  // без записи голоса строки под роликом идут чуть быстрее, чтобы уложиться в него
  if(s.k){s.k.t+=dt*(s.full&&!s.k.src&&V.duration>1?clamp(s.T/V.duration,1,1.35):1);if(s.k.t>=s.k.T){s.k.stop();s.k=null}}
  if(!s.k){if(s.i<s.S.L.length-1){const l=s.S.L[++s.i];s.k=speak(l,stx);list.className=l[3]?'on '+l[3]:''}else if(!s.v)return close(false)}
  if(!s.full&&!s.S.soft&&s.st!=='end'){const u=sst(0,1,s.t/s.T);yaw=innerHeight>innerWidth?lerp(3.35,2.72,calm?.5:u):calm?2.5:lerp(2.75,.35,u);pitch=lerp(-.06,.05,u)}}

// --- точки в дороге
const seen=new Set(),armed=new Map(),done=new Set();let cur=null,clock=0,last_=-GAP,snap={},log=[],bread=false,lap=false,t0=0;
const isLive=()=>!['pause','menu','load','talk','end','scene'].includes(state);
const said=id=>(store.sv||{})[id]||0;
// уже слышанное целиком уступает новому
const pr=p=>p.p<4&&said(p.id)>=p.L.length?p.p-1.5:p.p;
function fire(p,L){done.add(p.id);armed.delete(p.id);const n=said(p.id);const r=L||p.L[n%p.L.length]||postL||POSTL.fix;if(!L){store.sv={...store.sv,[p.id]:n+1};save()}
  const q=Array.isArray(r)?r:r.q;last_=clock;if(p.id==='hleb')bread=true;if(r===p.L[0]&&p.id==='laptev')lap=true;cur={p,q,i:0,k:speak(q[0],sub)};const v=r.v||p.v;if(v)vstart(v,'win')}
function stop(){if(cur){const c=cur;cur=null;c.k&&c.k.stop()}if(vm==='win')vstop();duck(false)}
const arm=e=>{for(const p of PTS)if(p.e===e&&(e!=='party_end'||NY.on)&&!done.has(p.id))armed.set(p.id,clock+p.ttl)};
let postL=null;
// игра сама ничего не сообщает: смотрим, что изменилось
function watch(){const d=dps.st,o=snap;if(roofDogs>0&&!o.dog){o.dog=1;arm('dog')}if(car.hp<50&&!o.half){o.half=1;arm('half')}
  // из разговора сюда попадаем уже после него: post -> gone
  if(d!==o.d){if(o.d==='post'&&d==='gone'){postL=/починил/.test(tele.chase)?POSTL.fix:POSTL.stamp;arm('laptev')}if(d==='chase')arm('chase');if(o.d==='chase'&&d==='lost')arm('escaped');o.d=d}
  if(car.pos.z>3925&&car.pos.z<PZ1+60&&!o.pl){o.pl=1;arm('plaza')}}
function choose(){if(msgT>0||RADIO.speaking||clock-last_<GAP&&!(armed.get('kuranty')>clock))return;const z=car.pos.z,v=Math.max(12,car.speed),ch=dps.st==='chase'||dps.st==='wake';let b=null;
  // у поста молчим и до него договариваем: там надпись и свисток
  if(dps.st==='post'&&z<POST+40&&z+v*8>POST-165)return;
  if(WX.fall>.35&&!snowTold&&time<16)return; // сейчас выйдет «Пошёл снег»
  for(const p of PTS){if(done.has(p.id)||(dead&&!p.fin)||(ch&&!p.ch)||(p.if&&!p.if()))continue;if(p.s?z<p.s[0]||z>p.s[1]:!(armed.get(p.id)>clock))continue;
    // впереди важная точка, которая иначе не успеет
    if(p.s&&PTS.some(q=>q.s&&(pr(q)>pr(p)||pr(q)===pr(p)&&said(q.id)<said(p.id))&&!done.has(q.id)&&q.s[1]>z&&(q.s[1]-z)/v<GAP+1))continue;if(p.p<4&&z>3550&&z<3925&&!done.has('hleb')&&(PZ1-z)/v<GAP)continue;
    if(!b||pr(p)>pr(b)||(pr(p)===pr(b)&&said(p.id)<said(b.id)))b=p}
  if(!b)return;if(b.id==='laptev'&&said('laptev')%2){store.sv={...store.sv,laptev:said('laptev')+1};save();fire(b,postL)}else fire(b)}
function stepCur(dt){const c=cur;if(c.k){c.k.t+=dt;if(c.k.t>=c.k.T||(c.k.who!=='me'&&c.k.t>1.2&&!RADIO.speaking)){c.k.stop();c.k=null}}
  if(!c.k){if(c.i<c.q.length-1)c.k=speak(c.q[++c.i],sub);else if(vm!=='win')cur=null}}
function step(dt){if(tail){if(state==='pause')V.pause();else{if(V.paused&&!V.ended)V.play().catch(()=>0);tailStep()}}vwatch();if(sc)return stepScene(dt);if(state==='pause')return vhold(true);vhold(false);if(!isLive()){if(cur||vm)stop();return}
  if(!on&&!cur)return;clock+=dt;if(on)watch();if(cur)stepCur(dt);else if(!STORY.quiet)choose()}
// реплика со стороны: демка говорит теми же субтитрами и записями
function line(k,t){if(sc)return;stop();last_=clock;const q=me(k,t);cur={p:{id:k,L:[[]]},q:[q],i:0,k:speak(q,sub)}}

// --- снаружи
function skip(){if(sc){if(!sc.held)close(true)}else if(cur||vm==='win')stop()}
function reset(s=0){if(sc)close(true,true);if(tail)tailEnd();stop();done.clear();armed.clear();clock=0;last_=-GAP;snap={d:dps.st};postL=null;bread=lap=false;log.length=0;t0=performance.now();const o=el('stlist');if(o)o.remove();if(!on)return;
  (async()=>{for(const k in files.voice)await bytes(k)})();
  // заставка один раз за открытие страницы и только после настоящего нажатия: проверки зовут begin() без него
  const ua=navigator.userActivation;if(s<30&&!STORY.quiet&&!seen.has('intro')&&(STORY.force||!ua||ua.hasBeenActive))scene('intro').then(r=>{if(state!=='play'||!r.ok)return;last_=clock-GAP+9;say('Поехали','До Владивостока '+num(ALL)+' км',2.8);if(performance.now()-t0>1500)RADIO.say(SHORT.start[2],SHORT.start[0],SHORT.start[1])})}
const extra=()=>[roofDogs?(roofDogs>1?roofDogs+' собаки':'собака'):'',lap?'привет от Лаптева':'',window.NY&&NY.tree===1?'ёлка':''].filter(Boolean);
// события финала: plaza, party, party_end, end. На end возвращает Promise сцены
function onEv(e,d){if(!on||STORY.quiet)return null;if(e!=='end'){if(PTS.some(p=>p.e===e))arm(e);if(e==='plaza')snap.pl=1;return null}
  if(snap.end)return null;snap.end=1;const far=!/broke|caught/.test(d||''),x=extra(),o=el('stlist');if(far)bread=true;if(o)o.remove();const n=document.createElement('p');n.id='stlist';n.innerHTML='Дедов список: <s>резина</s>, '+(bread?'<s>хлеб</s>':'хлеб')+', океан.'+(x.length?' Дописано: '+x.join(', ')+'.':'')+(far?' На обороте: заправиться.':'');el('say').after(n);
  stop();return far?scene('end'):null}
addEventListener('keydown',e=>{if(e.repeat||e.metaKey||e.ctrlKey||e.altKey){if(sc&&!sc.held&&/Enter/.test(e.code))e.preventDefault();return}
  if(/^(Numpad)?Enter$/.test(e.code)&&(sc?!sc.held:isLive()&&(cur&&!STORY.quiet||vm==='win'&&V.currentTime>.7/* Enter на пит-стопе жали два раза, и второй закрывал ролик */))){e.preventDefault();e.stopImmediatePropagation();skip()}
  else if(sc&&!sc.held&&(e.code==='Escape'||e.code==='KeyP')){e.preventDefault();e.stopImmediatePropagation();hold()}},true);
addEventListener('blur',hold);document.addEventListener('visibilitychange',()=>{if(document.hidden){hold();vhold(true)}else if(sc&&!sc.held)vhold(false)});
const STORY={/* ролик заранее в элемент, чтобы первый кадр не ждал */pre:n=>{const u=vurl(n);if(on&&u&&!vm&&!sc&&!tail&&V.d!==u)V.src=V.d=u},win:n=>on&&!sc&&!vm&&vstart(n,'win'),full:false,force:false,ready,reset,step,on:onEv,scene,skip,SCENES,PTS,line,quiet:false,get busy(){return STORY.quiet?!!cur:on&&(!!cur||armed.get('kuranty')>clock)},sync(){on=store.story!==false;seg()},get enabled(){return on},_:{files,V,get cur(){return cur},get sc(){return sc},get vm(){return vm},get log(){return log},get clock(){return clock}}};
// store появляется в game.js, он грузится позже
addEventListener('DOMContentLoaded',()=>{on=store.story!==false;seg()});
return STORY})();
