// РОЛИК НА ЗАСТАВКУ: положи файл рядом с index.html и впиши сюда его имя. Без звука, по кругу, 6–10 с, до 1,5 МБ. Первый кадр положи в zast.webp.
// Обычный ролик 1280×720 тоже встанет, но края обрежутся (наш шире экрана), а Кочка на нём не совпадёт с Кочкой в игре: будет простая смена картинки. Переснять всё из самой игры: w14/start44/snyat.sh <игра>
// Пусто, файла нет, экран стоймя или ролик рвётся — остаётся картинка zast.webp (стоя zast_v.webp)
const ZROLIK='zast.mp4';
// откуда сняты картинки: расстояние до Кочки, сдвиг кадра вправо и вниз, экран съёмки, сама картинка вместе с запасом по краям (в точках экрана). Пишет snyat.sh
const FOTO={l:[6.034,0,33.52,1280,720,1840,828],v:[10.007,-17.55,88.31,390,844,440,940]};
// Заставка загрузки. window.ZAST. Разметка и стиль лежат в index.html (#zast, #zcss), поэтому видна раньше всех скриптов.
// 1. Прогноз честный: скорость сети, шаги сборки мира, собранные шейдеры. Не измерили — пишем «Считаю дорогу», а не выдуманные секунды. Прошлую загрузку помнит (localStorage niva_zast), не пятится и до конца раньше времени не доходит.
// 2. Прогрев: первый кадр проходим вхолостую порциями, шейдеры собираются по нескольку штук на свободных ядрах, тяжёлые вперёд, а мы только спрашиваем, готово ли. Страница при этом живая.
// 3. «Поехали» можно нажать сразу: игра стартует сама, как прогреется.
window.ZAST=(()=>{
const el=i=>document.getElementById(i),now=()=>performance.now(),cl=(v,a,b)=>v<a?a:v>b?b:v,Z={log:{v:1,shag:[]}},L=Z.log,box=el('zast');
let M={};try{M=JSON.parse(localStorage.niva_zast||'{}')||{}}catch(e){}
const UA=navigator.userAgent,TEL=matchMedia('(pointer:coarse)').matches,WIN=/Windows/.test(UA),CPU=navigator.hardwareConcurrency||4;
let done=0,press=0,bad=0,pusk=0,ND=1;/* ND: 1 ждём только программы первого кадра, .7 и те, что видны у старта */const miss=[];

// --- откуда знаем, сколько осталось
const ZT=(window.ZVES||'').split(',').map(a=>a.split(' ')).filter(a=>+a[1])/* скрипты по порядку и их вес в КБ сжатыми, пишет w14/bystro57/instr/zves.py */,VJ=ZT.reduce((a,x)=>a+x[1]*1e3,0);
// считаем переданные байты, а не размер на диске. Скрипты по списку; начальные картинки едут вторым соединением, их считает kart.js; поздние в счёт не идут, ехать они не мешают. kz: сервер не сжимает (или список устарел) — вес скриптов поправляем по уже приехавшим
let bj=0,zj=0;const KI=()=>window.KART?KART.S:{by:0,vs:0},kz=()=>zj>3e4?cl(bj/zj,.3,6):1,VES=()=>VJ*kz()+KI().vs;
let by=0,tf=now(),kp=0,tn=1e9,h1=1;const PS=[],FL=[],FD=new Map(),ZW=new Map(ZT.map(x=>[x[0],x[1]*1e3])),BAZA=location.href.split(/[?#]/)[0].replace(/[^/]*$/,'');
try{new PerformanceObserver(q=>{for(const e of q.getEntries()){if(!/\.(js|jpe?g|webp|png)(\?|$)/.test(e.name)||/zast/.test(e.name))continue;const w=e.encodedBodySize||e.decodedBodySize||0;tf=now();if(w&&/\.js(\?|$)/.test(e.name)&&e.name.startsWith(BAZA)){const z=ZW.get(decodeURI(e.name.slice(BAZA.length)).split('?')[0]);if(!z)continue;by+=w;bj+=w;zj+=z;const q={i:decodeURI(e.name.slice(BAZA.length)).split('?')[0],w,n:e.requestStart||e.startTime,k:e.responseEnd};tn=Math.min(tn,q.n);h1=/^http\/1/.test(e.nextHopProtocol);FL.push(q);FD.set(q.i,q)}}}).observe({type:'resource',buffered:true})}catch(e){}
// Файлы в дороге. Большие едут по шесть сразу и молчат, пока не приедут целиком: если считать только приехавшие, скорость выходит втрое меньше настоящей. Скорость одной струи знаем по последним приехавшим, а кто сейчас в пути, видно по порядку скриптов
function puti(t){if(!FL.length)return null;let a=0,b=0,fly=0;for(const q of FL.filter(q=>q.w>3e4).slice(-8)){a+=q.w;b+=Math.max(20,q.k-q.n)}
  if(b){let last=-1,n=0,s=tn;ZT.forEach((x,i)=>{if(FD.has(x[0]))last=i});for(let i=0;i<ZT.length&&n<6;i++){const q=FD.get(ZT[i][0]);if(q){s=q.n;continue}if(i>last&&!h1)break;n++;fly+=Math.min(ZT[i][1]*950*kz(),a/b*Math.max(0,t-s))}}
  const K=KI(),e=t-tn,B=by+fly+K.by,r=Math.max(0,VES()-by-fly-K.by);/* скорость: средняя пополам с последними секундами. На GitHub у скриптов и у картинок свой потолок: одни доехали — сеть стала вдвое медленнее, а средняя об этом не знает */
  const h=PS[PS.length-1];if(!h||t-h[0]>400)PS.push([t,B]);while(PS.length>2&&t-PS[1][0]>5e3)PS.shift();const q=PS[0],v0=B/e;let v=v0;if(t-q[0]>3e3)v=(v0+cl((B-q[1])/(t-q[0]),v0*.2,v0*4))/2;return{B,e,s:r/v/1e3}}
const SHAG={Terrain:3.1,Forest:.5,Place:2.6,Particles:.2,Car:.35,Traffic:.95,NY:.87,FURY:.08,POLE:3.2,SCULPT:.02,GARAGE:.22,sim:.03},SS=Object.values(SHAG).reduce((a,b)=>a+b,0);/* доли шагов сборки мира, мерили на встроенной видеокарте */
// ожидания в секундах, пока ничего не измерили: файлы, сборка мира, шейдеры, первый кадр
const PR={set:M.set||6,mir:M.mir||(WIN?CPU>=12?12:16:TEL?6:4),kadr:M.kadr||(WIN?CPU>=12?3:7:1)},N=['set','mir','shed','kadr'],QQ=M.q||(TEL?27e3:48e3),WM=cl(CPU-2,2,12)/* столько собираем разом */,VV=(M.v||(WIN?300*CPU:TEL?6e3:15e3)/WM);/* цена всех шейдеров первого кадра и сколько её одно ядро осиливает за секунду */
let f=0,t0=[0],sh=0,q0=0,q1=0,vs=0,om=0,vm=0,kf=1;// f номер части, sh сделано шагов мира, q0 вся цена шейдеров, q1 собрано, vs список полный, om сколько ждать самую тяжёлую из начатых, vm измеренная скорость, kf во сколько раз мир собирается дольше ожидания
const part=n=>{if(n<=f)return;if(!f)zvuk();const t=now();for(;f<n;f++){L[N[f]]=Math.round(t-t0[f]);t0[f+1]=t}};
// шейдеры собираются, пока строится мир: после него остаётся доля от его времени, мерили. te: сколько прошло к концу последнего шага
let te=0;const rn=()=>!TEL&&!(typeof LEGKO!=='undefined'&&LEGKO)&&(!G0||!!X)&&!/[?&]rano=0\b/.test(location.search),
 MR=()=>f>1&&L.mir?L.mir/1000:f===1&&sh/SS>.15?(k=>PR.mir*(1-k)+te/(sh/SS)*k)(Math.min(1,sh/SS*2)):PR.mir,KD=()=>M.kadr||(rn()?MR()*.16:PR.kadr);
// сколько секунд осталось по нынешним меркам
function rem(){const t=now(),e=(t-t0[f])/1000;let s=0;
  if(f===0){const q=puti(t);if(q&&q.e>300){s=.3+q.s;izm=q.B>1e6&&(BYL||q.e>3000)/* прошлому разу про сеть не верим: в первый раз файлы ехали, во второй лежат в браузере */}
    else{const k=cl(by?(by+KI().by)/VES():Math.min(1,document.scripts.length/150)*.6+kp*.4,0,.985);s=Math.max(.5,(PR.set-e)*(1-k))}}
  else if(f===1){const k=cl(sh/SS,0,.97),c=(SHAG[sn]||0)/SS;s=Math.max(.3,MR()*(1-k)-cl(e-te,0,MR()*c))/* текущий шаг не тянем дольше его доли */}
  else if(f===2)s=tep?Math.max(TP()-e,.5):rn()?Math.max(PR_()-e,vs?(q0-q1)/(VK()*WM):0,.4):vs?Math.max((q0-q1)/(VK()*WM),om,.5):Math.max(1,PR_()-e);
  else s=Math.max(.3,KD()-e)+(press&&q1<q0?(q0-q1)/(VK()*WM):0);
  if(f<1)s+=MR();if(f<2)s+=PR_();if(f<3)s+=KD()*(press&&!rn()?.45:1)/* нажали: предметы из меню дорисуем в дороге */;return s}
// незнакомый компьютер: собирает мир вдвое быстрее ожидания — и шейдеры соберёт быстрее. Сверяемся после каждого шага, потом верим уже собранным
const sver=()=>{if(sh/SS>.2)kf=cl((now()-t0[1])/1000/(sh/SS)/PR.mir,.25,2)};
const BYL=M.set>0&&M.q>0;/* здесь уже были */let tep=BYL&&M.tep!==0?1:0,izm=0;// tep: были, браузер держит собранные шейдеры. Не держит (или игра новая) — видно по первой же тяжёлой программе, см. ask. izm: скорость сети измерена
const TP=()=>M.tp||PR.mir*.42/* повторная сборка: сколько заняла в прошлый раз */,V1=()=>(M.vx||VV)/(M.v?1:kf),VK=()=>vm||V1(),PR_=()=>tep?TP():rn()?MR()*(press?.28/* и картинки дороги */:.19):Math.max(PR.mir*.35/* даже с готовыми шейдерами: холостой кадр и картинки в видеокарту */,(vs?q0:QQ*(press?1.5:1)/* нажали сразу: ждём все программы, а не только первого кадра */)/(VK()*WM));

// --- что видно. Кочка и полоса едут через CSS, поэтому не замирают, пока страница занята: цель ставим чуть вперёд, чем сейчас
let p=0,mol=0,rs=null,lt=0,up=0,sT='',sK='';const bar=el('zf'),num=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'\u00a0');
const sek=s=>{if(s>=100)return'ещё минуты '+['две','три','четыре','пять'][cl(Math.round(s/60)-2,0,3)];if(s>=75)return'ещё минуты полторы';if(s>=52)return'ещё примерно минута';if(s<2.5)return'вот-вот';const n=s>=20?Math.round(s/5)*5:Math.ceil(s),a=n%10,b=n%100;return`ещё примерно ${n} ${b>10&&b<20||a>4||!a?'секунд':a===1?'секунда':'секунды'}`};
function put(x,sec){const v=((1-x)*100).toFixed(2);for(const[o,s]of[[bar,-1],[bar.firstChild,1]]){o.style.transitionDuration=sec+'s';o.style.transform=`translate3d(${s*v}%,0,0)`}}
function step(ahead=.7){if(done||bad||!box)return;const t=now(),dt=Math.min(4,(t-lt)/1000);lt=t;const g=rem(),m=f<1&&!izm||TEL&&!BYL&&f<3&&(!vm||!vs);if(mol&&!m)rs=g;mol=m;/* не обещаем секунд, пока не измерили: на компьютере сеть, на телефоне в первый раз ещё и шейдеры, телефоны очень разные */
  if(m){/* полоска тем временем ползёт, но не дальше пятой части пути */rs=g;p+=(.23-p)*Math.min(.9,dt/9)}if(rs===null){if(t<500&&!by)return;rs=g}
  if(g>rs*1.3+3){if(!up)up=t;if(t-up>1500){rs=g;up=0}}/* ошиблись в меньшую сторону: говорим честно, но Кочка назад не едет */else up=0;
  const r=g<rs?1+(rs-g)/Math.max(1.5,g*.35):Math.max(.25,1-(g-rs)/Math.max(3,rs*.6));rs=Math.max(.8,rs-dt*Math.min(r,9));if(!m)p+=(1-p)*Math.min(.9,dt/(rs+dt));p=Math.min(p,.985);
  put(m?p+(.23-p)*Math.min(.8,ahead/9):Math.min(.99,p+(1-p)*Math.min(.8,ahead/(rs+ahead))),ahead);
  const s=m?'Считаю дорогу':sek(rs),k='осталось '+num(Math.max(10,Math.round(9100*(1-p)/10)*10))+'\u00a0км';if(s!==sT)el('zs').textContent=sT=s;if(k!==sK)el('zkm').textContent=sK=k;el('zp').setAttribute('aria-valuenow',Math.round(p*100));
  if(!f&&!pusk&&t-tf>(by?6e4/* большие файлы на медленной сети едут долго */:25e3))tiho();if(Z.v&&t-vt>3000)rol(t)}
// ролик рвётся (компьютер занят сборкой) — тихо возвращаем картинку
let vt=0,vd=0,vn=0,vb=0;function rol(t){vt=t;const v=Z.v,q=v.getVideoPlaybackQuality&&v.getVideoPlaybackQuality();if(!q||v.paused)return;const d=q.droppedVideoFrames-vd,n=q.totalVideoFrames-vn;vd+=d;vn+=n;if(n>9&&d/n>.15?++vb>1:(vb=0)){L.rolik=[Math.round(t),vd,vn];v.classList.remove('on');setTimeout(()=>v.pause(),400)}}
const iv=setInterval(step,200);
// шуточные строчки
const S=['Завожу Кочку. Так зовут машину, кочки на дороге отдельно.','Грею салон. Печка обещает подумать.','Протираю фары рукавом.','Пересчитываю ямы. Сбился, начал сначала.','Спрашиваю у машины, готова ли она. Молчит, значит, да.','Закрываю дверь. Закрываю ещё раз, теперь с душой.','Кладу мандарины и трос. Трос важнее.','Навигатор говорит: девять тысяч километров прямо.','Снеговик просится на переднее сиденье.','Подкачал три колеса. Четвёртое обещало само.','Наливаю чай в термос и немного мимо.','Скребу стекло скидочной картой. Десять процентов уже видно.','Дворники проснулись. Пока один.','Дед сказал, что короче через лес. Дед пешком не ходил.','Ищу в бардачке карту. Нашёл прошлый год.','Уговариваю аккумулятор. Говорим о лете.'];
// через одну с шутками: чем ехать. «Управление» открывают не все, а здесь всё равно ждут. На телефоне кнопки и так на экране
const kb=t=>t.replace(/\[(.+?)\]/g,'<kbd>$1</kbd>'),KL=TEL?[]:['[W] газ [A] [D] руль [Пробел] занос','[X] подарок [Shift] нитро [G] гудок','Стрелками тоже: [↑] газ [←] [→] руль','[W] газ [A] [D] руль [Пробел] занос','Застрял: [R] вернёт на дорогу. Пауза: [P]'].map(kb);
{let i=M.str||0,j=0,n=0;const a=el('zl'),tx=()=>{if(KL.length&&n++%2)a.innerHTML=KL[j++%KL.length];else{a.textContent=S[i++%S.length];M.str=i%S.length}a.classList.add('on')},go=()=>{if(done)return;if(bad)return void setTimeout(go,900);a.classList.remove('on');setTimeout(()=>{if(!bad&&!done)tx()},280);setTimeout(go,5600)};if(a){tx();setTimeout(go,4200)}}

// --- картинка и ролик
{const im=el('zk');if(im){let n=0;const ok=()=>im.classList.add('on'),no=()=>{/* архив друзей: картинки лежат в igra/, их подаёт pak.js, он загрузится чуть позже */const a=im.parentNode;if(a.tagName==='PICTURE')for(const s of[...a.querySelectorAll('source')])s.remove();if(n++>20)return;setTimeout(()=>{if(window.__PAK)im.src=innerHeight>innerWidth?'zast_v.webp':'zast.webp';else if(n<20)no()},250)};im.addEventListener('load',ok);im.addEventListener('error',no);if(im.complete)im.naturalWidth?ok():no()}
 if(ZROLIK&&box&&innerWidth>innerHeight&&!matchMedia('(prefers-reduced-motion:reduce)').matches&&!(navigator.connection&&navigator.connection.saveData)){const v=document.createElement('video');v.id='zv';v.muted=v.loop=v.playsInline=true;v.setAttribute('muted','');v.setAttribute('playsinline','');v.preload='auto';v.onplaying=()=>v.classList.add('on');v.onerror=()=>v.remove();const go=()=>{v.src=ZROLIK;const q=v.play();q&&q.catch(()=>{})};im_().after(v);/* сперва картинка, потом ролик */let n=0;setTimeout(function w(){if(done||bad)return;el('zk').classList.contains('on')||++n>40?go():setTimeout(w,100)},100);Z.v=v}
 function im_(){return el('zk').closest('picture')||el('zk')}}

// --- песни и голоса (15 МБ) не занимают дорогу файлам, без которых игра не начнётся: их просят сразу, а отдаём, когда мир уже приехал. На обычном интернете это десять секунд
let zvuk=()=>{};{const F=window.fetch,w=new Promise(r=>zvuk=()=>{zvuk.ok=1;r()});if(F)window.fetch=function(u){const a=arguments;return!zvuk.ok&&/\.(mp3|m4a)([?#]|$)/i.test(typeof u==='string'?u:u&&u.url||'')?w.then(()=>F.apply(window,a)):F.apply(window,a)}}

// --- «Поехали» до готовности. Нажатие заодно разрешает звук: контекст рождается внутри нажатия, игра потом возьмёт его, а не новый
function snd(){try{const k=window.AudioContext?'AudioContext':'webkitAudioContext',X=window[k];if(!X)return;const c=new X();c.resume();const s=c.createBufferSource();s.buffer=c.createBuffer(1,1,22050);s.connect(c.destination);s.start(0);window[k]=function(){window[k]=X;return c}}catch(e){}}
const btn=el('zgo');function jmi(){if(done||press)return;if(bad)return location.reload();press=1;ND=.7;L.press=Math.round(now());snd();btn.textContent='Поедем, как прогреется';btn.classList.add('on');btn.setAttribute('aria-pressed','true')}
// вторая кнопка, «Дрифт на площади»: стоит там же, где в меню (вид в #zdcss, index.html), и раньше времени нажимается так же, как «Поехали». kuda: что нажмём в меню, когда всё прогреется; передумал — нажми другую
let kuda='start';const zdr=document.createElement('button');zdr.type='button';zdr.id='zdr';zdr.textContent='Дрифт на площади';if(btn)btn.after(zdr);
const vyb=k=>{if(done)return;if(bad)return jmi();kuda=k;jmi();for(const[b,t,q]of[[btn,'Поехали','start'],[zdr,'Дрифт на площади','plz']]){const on=q===k;b.textContent=on?'Поедем, как прогреется':t;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}};
if(btn){btn.onclick=()=>vyb('start');zdr.onclick=()=>vyb('plz')}const kd=e=>{if(e.target&&e.target.id==='zre')return;/* вторая кнопка нажимается сама */if(e.code==='F2')return e.stopImmediatePropagation();/* менять меню посреди сборки нельзя */if(!e.repeat&&/^(Enter|NumpadEnter|Space)$/.test(e.code)){e.preventDefault();e.stopImmediatePropagation();vyb(e.target===zdr?'plz':'start')}};addEventListener('keydown',kd,true);

// --- беда
addEventListener('error',e=>{const s=e.target;if(s&&s.tagName==='SCRIPT'&&s.src&&!(window.PVT&&!/[?&]p=5/.test(s.src)))miss.push(decodeURIComponent(s.src.split('/').pop().split('?')[0]))},true);
Z.beda=t=>{if(done)return;const zr=el('zre');if(zr)zr.remove();if(miss.length)t='Файл потерялся по дороге: '+miss[0]+'. Проверь интернет.';if(miss.includes('vani.js')||/(^|[ \/])vani_\w+\.(jpg|webp)/.test(t))t='Машина не загрузилась. Обнови страницу.';bad=1;L.bad=t;if(!box)return;box.classList.add('bad');put(p,.1);el('zs').textContent='Приехали раньше времени';const a=el('zkm');a.setAttribute('role','alert');a.textContent=t;el('zl').classList.remove('on');btn.textContent='Попробовать ещё раз';btn.classList.remove('on')};
const vtor=(t,f)=>{const o=el('zre');if(o)o.remove();const b=document.createElement('button');b.type='button';b.id='zre';b.textContent=t;b.onclick=f;el('zqt').append(b)};/* вторая, маленькая кнопка в нижней строке */
function tiho(){if(box.classList.contains('tiho'))return;box.classList.add('tiho');vtor('Начать заново',()=>location.reload());el('zs').textContent=sT='интернет задумался, ждём'}
// скрипты кончились, а игра не началась: какой-то файл не приехал
addEventListener('load',()=>setTimeout(()=>{if(!pusk&&!done)Z.beda('Игра не завелась. Обычно помогает открыть страницу заново.')},1500));
// скрипты приехали все? Потерялся один из второстепенных — игра завелась бы, а сломалась в дороге. Говорим сразу и ждём, что решит человек. Без three.js выбора нет, об этом скажет сама игра
Z.pusk=async()=>{pusk=1;L.miss=miss.slice();if(!miss.length||!box||!window.THREE)return;Z.beda('');await new Promise(r=>{if(!miss.some(f=>/^(kart|rasp|sheid|base|world|weather|car|place|vani|data|forest|post|plavno|pole|field|driver|ded|god|izba_a|dom)\.js$/.test(f)))vtor('Ехать без него',r)/* без этих не соберётся ни дорога, ни машина: только ещё раз */});el('zre').remove();bad=0;lt=now();box.classList.remove('bad');el('zkm').removeAttribute('role');sT=sK='';btn.textContent=press?'Поедем, как прогреется':'Поехали';btn.classList.toggle('on',!!press)};Z.kart=k=>{kp=k};

// --- передышка: дать браузеру нарисовать заставку. Вкладка спрятана — кадров нет, идём дальше без них
const mc=new MessageChannel(),wq=[];mc.port1.onmessage=()=>{const r=wq.shift();r&&r()};
const dyh=()=>new Promise(r=>{let d=0;const go=()=>{if(d)return;d=1;clearTimeout(t);wq.push(r);mc.port2.postMessage(0)},t=setTimeout(go,120);document.hidden?go():requestAnimationFrame(go)});
// маленькая передышка внутри долгого шага: не чаще раза в .15 с
const ustup=()=>new Promise(r=>{wq.push(r);mc.port2.postMessage(0)});
let mt=0,ft=0;Z.mig=()=>{const t=now();if(t-mt<90)return 0;poputno();/* заставка едет сама (CSS), ей хватает уступить очередь; настоящий кадр ждём раз в секунду: каждое ожидание стоит 20–30 мс */if(t-ft<1000)return ustup().then(()=>{mt=now()});return dyh().then(()=>{mt=ft=now()})};
let sn='',st=0;Z.shag=n=>{part(1);const t=now();if(sn){L.shag.push([sn,Math.round(t-st)]);sh+=SHAG[sn]||0;te=(t-t0[1])/1000;sver()}sn=n;step(cl((SHAG[n]||.3)/SS*MR()*1.2,.5,4));if(RR&&RANO()){zavod();poputno(1);if(t-ft<1000)return ustup().then(()=>{st=mt=now()})}return dyh().then(()=>{st=mt=ft=now()})};

// --- попутно со сборкой мира, в её передышках: раздаём шейдеры готового и передаём видеокарте картинки. Разжимает картинки браузер на свободных ядрах, раньше это делал процессор игры прямо при передаче, секунды три
// поздние картинки (kart.js), которые успели приехать. Отвечает, сколько ещё не легло
const pozdn=ms=>BM&&RR&&window.KART&&KART.tolk?KART.tolk(RR,ms):0;
let tn_=0;const poputno=nov=>{if(!G0)return;const t=now();if(nov||t-tn_>700){nov=1;tn_=t}W=RW;PLAV.z.rano(RR,nov?14:6,nov,v=>{need=v});need=1;ask();kart_(6);pozdn(6);tron(4)},RW=cl(+(/[?&]rw=(\d+)/.exec(location.search)||[])[1]||(CPU>>1)-1,1,12);
const BL=new Map(),KS=[],SN=[],KO=[],KV=new WeakSet(),BM=!TEL&&!!window.createImageBitmap;let kr=0,ki=null,kt=0,kp_=0;/* сколько точек сейчас в работе: разжатая картинка 2048 на 2048 это 16 МБ */if(BM){const C=URL.createObjectURL;URL.createObjectURL=function(b){const u=C.call(URL,b);if(!done&&b&&/^image\//.test(b.type))BL.set(u,b);return u}}
const slep=t=>[t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.anisotropy,t.format,t.type,t.flipY,t.generateMipmaps,t.premultiplyAlpha].join(),nado=t=>t&&t.isTexture&&t.version>0&&t.image instanceof HTMLImageElement&&t.image.src&&RR.properties.get(t).__version!==t.version;
// Картинка приехала — код игры ставит ей needsUpdate. Замечаем это сразу (зовёт sheid.js, как только есть three.js): модели отдавали свои видеокарте только после сборки мира, по одной в 200 мс
const KN=[];Z.tx=()=>{if(!BM||/[?&]rano=0\b/.test(location.search))return;const T=THREE.Texture.prototype,d=Object.getOwnPropertyDescriptor(T,'needsUpdate');if(!d||!d.configurable)return;Object.defineProperty(T,'needsUpdate',{configurable:true,set(v){d.set.call(this,v);if(v===true&&this.image instanceof HTMLImageElement)KN.push(this)}});Z.txk=()=>{Object.defineProperty(T,'needsUpdate',d);KN.length=0}};
const svoi=r=>{if(!BM||ki)return;ki=r.initTexture;r.initTexture=t=>{if(t&&KV.has(t)&&nado(t)||vzyat(t))return;ki.call(r,t)}};/* и те, что модели шлют сами: через ту же очередь */
// поставить картинку в очередь. Сами байты берём там же, где взял браузер: из памяти или из его кэша
const vzyat=t=>{if(!BM||KV.has(t)||!nado(t))return false;KV.add(t);KO.push(t);return true};
function kart_(ms){if(!BM||!RR)return 0;if(!kt&&G0&&typeof TX!=='undefined'){kt=1;for(const k in TX)vzyat(TX[k])}while(KN.length)vzyat(KN.pop());const a=now();
  while(KS.length&&now()-a<ms){const[t,m,f]=KS.shift(),im=t.image;KV.delete(t);if(!m){if(nado(t))ki.call(RR,t);continue}if(nado(t)&&t.flipY===f&&im.width===m.width&&im.height===m.height){t.image=m;try{ki.call(RR,t)}finally{t.image=im}SN.push([t,slep(t)]);L.kb=(L.kb||0)+1}m.close()}
  while(kr+KS.length<10&&KO.length&&(kp_<2e7||!kr)){const t=KO.shift(),f=t.flipY,b=BL.get(t.image.src),pt=t.image.width*t.image.height;kr++;kp_+=pt;(b?Promise.resolve(b):fetch(t.image.src,{cache:'force-cache'}).then(r=>{if(!r.ok)throw 0;return r.blob()})).then(b=>createImageBitmap(b,{imageOrientation:f?'flipY':'none',premultiplyAlpha:'none',colorSpaceConversion:'none'})).then(m=>{kr--;kp_-=pt;KS.push([t,m,f])},()=>{kr--;kp_-=pt;KS.push([t,null,f])/* не вышло (игра открыта файлом): по-старому */})}return kr+KS.length+KO.length}

// --- пока едут последние картинки, видеокарта стоит без дела: заводим рисовальщика заранее, и шейдеры отражения неба собираются сами. Раньше сборка мира с них начиналась и полсекунды ждала
const zaranee=()=>{if(TEL||typeof LEGKO!=='undefined'&&LEGKO||!window.THREE||/[?&]rano=0\b/.test(location.search))return;const K=THREE.WebGLRenderer,G=THREE.PMREMGenerator;try{const r=new K({canvas:el('c'),antialias:false,powerPreference:'high-performance'});THREE.WebGLRenderer=function(){THREE.WebGLRenderer=K;return r};
  if(!r.getContext().getExtension('KHR_parallel_shader_compile'))return;const d=r.debug.checkShaderErrors;r.debug.checkShaderErrors=false;const p=new G(r);p.compileEquirectangularShader();r.debug.checkShaderErrors=d;THREE.PMREMGenerator=function(q){THREE.PMREMGenerator=G;return q===r?p:new G(q)};L.zar=Math.round(now());if(BM){RR=r;svoi(r);const f=()=>{if(G0||done)return;kart_(8);setTimeout(f,20)};f()}}catch(e){L.zar=e.message}};
{const q=Z.pusk;Z.pusk=async()=>{await q();zaranee()}}

// --- прогрев
let W0=WM,D=null,ZV=0,ZB=0;/* ZV: едем, а дальнее ещё собирается. Чья программа не готова, тот появится чуть позже, кадр его не ждёт. ZB: внутри begin, там все рисования пробные */const VU=new Map();/* краска → какие виды уже просили */
// самый внутренний слой рисования: вхолостую просим программу и не ждём её. Вызываем сразу после создания рисовальщика
Z.kadr=R=>{RR=R;const rb=R.renderBufferDirect;R.renderBufferDirect=function(cm,sc,g,m,o,gr){if(!D){if(!ZV||sc&&sc!==scene&&!ZB)return rb.call(this,cm,sc,g,m,o,gr);ZV=2;try{rb.call(this,cm,sc,g,m,o,gr)}catch(e){if(!Array.isArray(e))throw e;R.properties.get(m).__version=undefined;L.prop=(L.prop||0)+1;if(window.PROP_)PROP_(o,m)}finally{ZV=1}return}
  if(D.lim!==undefined){if(D.ot-->0)return;/* этот уже передан прошлой порцией */if(D.lim-->0)rb.call(this,cm,sc,g,m,o,gr);else D.more=1;return}
  const rt=R.getRenderTarget(),k=(o.isInstancedMesh?1:0)+(o.instanceColor?2:0)+(o.isSkinnedMesh?4:0)+(sc?8:0)+'.'+(rt?rt.texture.encoding:0);let s=VU.get(m);if(s&&s.has(k))return;if(now()-D.t>D.ms){D.more=1;return}
  if(!s)VU.set(m,s=new Set());s.add(k);try{rb.call(this,cm,sc,g,m,o,gr)}catch(e){if(!Array.isArray(e))throw e;/* программа попрошена, список её переменных спросим, когда соберётся */R.properties.get(m).__version=undefined}}};
const met=n=>(L.met=L.met||[]).push([n,Math.round(now())]);
// готовую программу видеокарта досвязывает при первом вопросе к ней, миллисекунд по десять. Спрашиваем заранее, понемногу
const tron=ms=>{const a=now();let k=0;for(let i=0;i<Q.length&&now()-a<ms;i++){const x=Q[i];if(x.ok&&!x.net&&!x.tr){x.tr=1;G0.getProgramParameter.call(g,x.q,35718);k++}}return k};
const cena=l=>l>6e4?300+3100/(1+Math.exp((87e3-l)/5e3)):30+l/250;/* мс на сборку по длине текста: мерили на UHD 630 с облегчёнными шейдерами (sheid.js) */
// Очередь шейдеров. three.js просит собрать программу, а мы только записываем её: текст готов, сборка потом. Заводится с первым шагом сборки мира: пока процессор строит дорогу на одном ядре, свободные уже собирают краску готового (Z.mig, P.z.rano в plavno.js)
let tih=0,RR=null,g=null,X=null,db=true,Q=[],PD=new Map(),PA=new Map(),KEY=new Map(),G0=null,acc=0,tx='',need=1,sh2=[],W=WM,fly=[];const RANO=()=>window.PLAV&&PLAV.z&&!PLAV.off&&!(typeof LEGKO!=='undefined'&&LEGKO)&&!/[?&]rano=0\b/.test(location.search);
const pusti=a=>{PD.delete(a.q);for(const s of a.s)G0.compileShader.call(g,s);G0.linkProgram.call(g,a.q);for(const s of a.s)G0.deleteShader.call(g,s);a.t=Math.round(now());fly.push(a)};
const sbor=v=>{if(!v){for(const k of['shaderSource','compileShader','linkProgram','deleteShader','deleteProgram'])delete g[k];return}g.shaderSource=function(s,t){acc+=t.length;tx+=window.VST&&VST.ved?VST.ved(t):t;return G0.shaderSource.call(g,s,t)};g.compileShader=function(s){sh2.push(s)};g.deleteShader=function(s){if(!Q.some(a=>PD.has(a.q)&&a.s.includes(s)))G0.deleteShader.call(g,s)};
  // программу удалили, не дождавшись (так делает отражение неба: собрал, нарисовал, убрал): готовности от неё не дождёшься
  g.deleteProgram=function(q){const a=PA.get(q);if(a){if(PD.delete(q))for(const s of a.s)G0.deleteShader.call(g,s);if(!a.ok){a.ok=Math.round(now());a.net=1;a.c=0}PA.delete(q);fly=fly.filter(b=>b!==a);for(const[k,b]of KEY)if(b===a)KEY.delete(k)}G0.deleteProgram.call(g,q)};
  g.linkProgram=function(q){const a={q,s:sh2,c:cena(acc),l:acc,need,z:Math.round(now())},b=KEY.get(tx);if(b){/* такой же текст уже в работе: подождём, браузер отдаст готовое */a.par=b;a.c=5}else KEY.set(tx,a);acc=0;tx='';sh2=[];Q.push(a);PD.set(q,a);PA.set(q,a)}};
function zavod(){if(G0)return;g=RR.getContext();svoi(RR);
  X=g.getExtension('KHR_parallel_shader_compile');const P=window.PLAV;if(RANO())P.z.rano(RR,0);/* сперва обёртка plavno.js, потом наша: наша должна видеть вопрос первой */
  db=RR.debug.checkShaderErrors;RR.debug.checkShaderErrors=false;G0={};for(const k of['shaderSource','compileShader','linkProgram','deleteShader','deleteProgram','getProgramParameter'])G0[k]=g[k];sbor(1);
  // кто-то спросил программу раньше очереди: собираем её немедленно (вхолостую plavno.js уходит отсюда исключением, до сборки не доходит)
  g.getProgramParameter=function(q,k){if(D&&k===35718&&PA.has(q)){PA.get(q).need=1;if(!X&&D.ms)throw[]}if(ZV===2&&k===35718&&X&&(PD.has(q)/* ещё не начата: про такую видеокарта отвечает «готова» */||!G0.getProgramParameter.call(g,q,37297))){const a=PA.get(q);if(a)a.need=1;throw[]}const a=PD.get(q);if(a){if(k===37297)return false;if(k===35718){G0.getProgramParameter.call(g,q,k);pusti(a);(L.sil=L.sil||[]).push([a.l,Math.round(now())])}}return G0.getProgramParameter.call(g,q,k)}}
  // насос: тяжёлые вперёд, в работе не больше W штук. Все разом быстрее не собираются, зато экран встаёт на две секунды (мерили). Отдаёт сразу — значит, лежали готовые, берём помногу
const ask=()=>{const t=now(),n=fly.length;fly=fly.filter((a,i)=>{if(X){if(!G0.getProgramParameter.call(g,a.q,37297))return true}else{/* расширения нет: спрашиваем по одной и ждём ответа, между ними заставка дышит */if(i||t-a.t<30)return true;G0.getProgramParameter.call(g,a.q,35714)}a.ok=Math.round(now());return false});q0=q1=om=0;let c=0,d=0,fl=0;const v=VK();for(const a of Q)if(a.need>=ND){const w=a.need?a.c:a.c*.75/* поздние собираются быстрее: мерили */;q0+=w;if(a.ok){q1+=w;if(a.c>300){c+=a.c;d+=a.ok-a.t}}else if(a.t){const e=(t-a.t)/1000;if(a.c>300)fl+=t-a.t;q1+=Math.min(w*.93,e*v);om=Math.max(om,a.c/v-e)}}if(d>2500)vm=TEL?c/(d+fl*.2)*1000/* первыми готовы самые лёгкие, по ним одним выходит втрое быстрее: считаем и те, что в работе */:(c+12*V1())/(d+12e3)*1000/* по первым двум-трём не судим: счёт прыгал с 25 секунд на 50 */;if(tep&&fly.some(a=>a.c>300&&t-a.t>Math.max(900,a.c/(M.vx||VV)*400)))tep=0;/* тяжёлая собирается долго: готовых нет */
    if(n>=W&&!fly.length)W=Math.min(W*2,32);else if(W>W0&&fly.some(a=>t-a.t>60))W=W0;
    for(const a of PD.values())if(a.par&&a.par.need<a.need)a.par.need=a.need;/* близнец важен так же */
    for(let k=0;k<9&&PD.size&&fly.length<W&&now()-t<6;k++){let b=null;for(const a of PD.values())if((!a.par||a.par.ok)&&(!b||a.need>b.need||a.need===b.need&&a.c>b.c))b=a;if(!b||b.need<1&&(tih&&b.need<(press?.7:1)||vs&&fly.length>=(CPU>>1)-1&&fly.some(a=>a.need>=1)))break;/* нужное меню ещё собирается: остальному только свободные ядра */pusti(b)}},wait=async(k,ms)=>{const a=now();while(Q.some(a=>!a.ok&&a.need>=k)&&now()-a<ms){await dyh();ask()}};
Z.progrev=async()=>{if(sn){L.shag.push([sn,Math.round(now()-st)]);sh+=SHAG[sn]||0;sver();sn=''}part(2);step();const P=window.PLAV,X=RR.getContext().getExtension('KHR_parallel_shader_compile');L.par=X?1:0;
  if(!P||!P.z||P.off){step(4);await dyh();await dyh();part(3);return}/* старый путь: первый кадр ждёт всё разом */
  const g=RR.getContext(),fen=async()=>{if(!g.fenceSync)return;const s=g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE,0);g.flush();const a=now();do await dyh();while(g.getSyncParameter(s,g.SYNC_STATUS)!==g.SIGNALED&&now()-a<8000);g.deleteSync(s)};
  zavod();P.zag=P.hush=1;need=1;L.ranD=Q.length;L.ranG=Q.filter(a=>a.ok).length;W=W0=WM;
  // кадр в угол на 16 точек; что мерить видеокарту будем
  const malo=()=>{const vp=g.viewport;g.viewport=function(x,y,w,h){vp.call(g,0,0,Math.min(16,w),Math.min(16,h))};try{draw()}finally{delete g.viewport;R.state.reset();R.setRenderTarget(null)}},zam=()=>(!LEGKO||window.__SLAB/* слабый компьютер из архива друзей: рисует как телефон, а меряет сам */)&&!AQ.bd&&document.hasFocus()&&!document.hidden;
  // все картинки сцены, каких у видеокарты ещё нет
  let zd=null;const TS=new Set(),sob=()=>{if(BM)scene.traverse(o=>{for(const m of Array.isArray(o.material)?o.material:[o.material])if(m){for(const k in m)if(m[k]&&m[k].isTexture)TS.add(m[k]);const u=m.uniforms||R.properties.get(m).uniforms;for(const k in u){const v=u[k]&&u[k].value;for(const x of Array.isArray(v)?v:[v])if(x&&x.isTexture&&!x.isRenderTargetTexture)TS.add(x)}}})};
  const dob=()=>{const a=now(),B=zd?45/* табличка с отсчётом, картинка стоит: лишь бы быстрее */:press&&!done?25:5;for(const t of TS){if(now()-a>B)break;TS.delete(t);if(!t.isCubeTexture&&!t.isDataTexture3D&&!t.isDataTexture2DArray&&t.version>0&&t.image&&(t.image.complete!==false)&&R.properties.get(t).__version!==t.version)R.initTexture(t)}return kart_(B)+TS.size+tron(B)};
  // кадр вхолостую: только просим программы, порциями по 9 мс
  const vhol=async()=>{for(let i=0;i<200;i++){let m;D={t:now(),ms:9,more:0};P.z.dry(1);try{draw();if(!D.more&&!L.lite){L.lite=1;D.ms=1e9;post.warm(R)}}finally{P.z.dry(0);m=D.more;D=null}R.setRenderTarget(null);await dyh();ask();if(!m)return}};
  try{for(let r=0;r<3;r++){tick(.016);await vhol()}/* три кадра подряд: в первом игра держит заготовки у самой камеры, кое-что показывается только с третьего */
    {const n=Q.filter(a=>a.need>=1);L.need=n.length;L.q0=n.reduce((s,a)=>s+a.c,0)}L.tneed=Math.round(now());vs=1;if(tep&&Math.abs(L.q0/M.q-1)>.004)tep=0;/* игра с прошлого раза другая */
    // остальное, чего в первом кадре нет: пусть собирается на свободных ядрах, пока идёт тяжёлое
    for(const k of[1,0]){need=k?.7:0;const A=P.z.W,B=k?A.filter(o=>!P.z.blz(o)):[];P.z.W=k?A.filter(P.z.blz):[...A.filter(P.z.shown),...A.filter(o=>!P.z.shown(o))];while(P.z.W.length){P.z.deal(7);await dyh();ask()}P.z.W=B}
    // что просили раньше, чем оно встало на место: у старта видно — нужно к отъезду
    scene.traverse(o=>{if(!o.material||!o.geometry||!P.z.blz(o))return;for(const m of Array.isArray(o.material)?o.material:[o.material]){const q=m&&R.properties.get(m).programs;if(q)for(const x of q.values()){const a=PA.get(x.program);if(a&&a.need<.7)a.need=.7}}});L.vsego=Q.length;L.trazd=Math.round(now());
    // картинки в видеокарту, по одной-две за кадр. Уже переданные проверяем: настройки могли поменять по ходу сборки
    met('k0');while(kart_(8)){await dyh();ask()}met('k1');for(const[t,q]of SN)if(slep(t)!==q){t.needsUpdate=true;L.kz=(L.kz||0)+1}SN.length=0;
    const T=new Set(),add=t=>{if(t&&t.isTexture&&!t.isCubeTexture&&t.version>0&&t.image&&R.properties.get(t).__version!==t.version)T.add(t)};for(const m of VU.keys()){for(const k in m)add(m[k]);if(m.uniforms)for(const k in m.uniforms){const v=m.uniforms[k]&&m.uniforms[k].value;Array.isArray(v)?v.forEach(add):add(v)}}L.kart=T.size;
    let a=now();L.tk=[];for(const t of T){const t0=now();R.initTexture(t);const d=now()-t0;if(d>8)L.tk.push([Math.round(d),t.image.width,t.image.height,(t.image.tagName||t.image.constructor.name)+(t.isDataTexture?'D':''),t.name]);kart_(4);if(now()-a>6){await dyh();ask();a=now()}}met('kt');while(kart_(8)){await dyh();ask()}L.tkart=Math.round(now());
    await wait(1,24e4);while(tron(8))await dyh();L.tsob=Math.round(now());if(!press)part(3);step();
    // первый настоящий кадр тоже частями: видеокарта получает предметы порциями и не держит заставку. Сборка остального идёт рядом
    W0=W=Math.max(1,W0-2);/* каждый предмет один раз и в угол на 16 точек: здесь важно передать сетки, а не закрасить экран. Сборка для меню кончилась, остальное придерживаем: скоро замер видеокарты, ему нужна тишина */tih=zam();for(let n=60,ot=0;;ot+=n,n=Math.min(400,n*1.5|0)){D={ot,lim:n,more:0};R.shadowMap.needsUpdate=true;malo();const m=D.more;D=null;await fen();ask();if(!m||ot>1e5)break}L.tkadr=Math.round(now());
    W0=W=WM;if(press){sob();while(dob()||Q.some(a=>!a.ok&&a.need>=.7)){await dyh();ask()}L.tvse=Math.round(now())}part(3);step();L.v=Math.round(vm);
    // следующий кадр: если показалось что-то новое, дособерём и это
    VU.clear();need=1;tick(.016);await vhol();met('vh2');await wait(1,2e4);met('w2')
  }finally{D=null;P.z.dry(0);sbor(0);KEY.clear();R.debug.checkShaderErrors=db;P.zag=0;VU.clear()}
  // первый кадр игра рисует с заготовками прямо в камере (так она готовит великанов), следующий уже чистый: показываем только чистый
  // замер видеокарты, который игра делала бы на глазах через полсекунды после меню. Мерить надо в тишине: ждём то, что уже собирается, нового не даём
  if(zam()){W0=W=0;window.KART&&KART.tiho&&KART.tiho(6e3);{const a=now();while(fly.length&&now()-a<4000){await dyh();ask()}}met('tisha');step(1);for(let i=0;i<3;i++){draw();await fen();tick(.016)}/* в первых двух кадрах великаны стоят прямо в камере, кадр в восемь раз дольше обычного. Зато за это время встроенная видеокарта набирает частоту: без разгона тот же кадр 42 мс вместо 16, и замер выбирал мутную ступень */met('tri');step(1.5);await dyh();try{AQ.bench()}catch(e){}window.KART&&KART.tiho&&KART.tiho(0);met('bench');L.zamer=[Math.round(AQ.bt||0),AQ.n]}
  tih=0;tick(.016);draw();await fen();W0=W=WM;if(press)await wait(.7,24e4);
  // чего в первом кадре нет, собирается дальше в меню на половине ядер. Пока не собрано, plavno.js не трогает: он бы встал и ждал. Нажали «Поехали» раньше — табличка с отсчётом и сразу в путь, без заминок в дороге
  // И картинки: по приезде в игру машина осматривается во все стороны, и всё, чего в меню не видно, грузилось в одном кадре
  W0=W=Math.max(1,(CPU>>1)-1);P.hush=1;let tz=0,ed=0;sob();
  // Ждём только то, что видно у старта. Дальнее и спрятанное собирается уже в дороге, на трёх ядрах, и кадр не держит (ZV)
  const vazh=()=>TS.size||kr+KS.length+KO.length||zd&&now()-tz<2e3&&pozdn(8)/* приехавшие поздние картинки ждём не дольше двух секунд, остальные доедут в дороге */||Q.some(a=>(!a.ok||!a.tr)&&!a.net&&a.need>=.7),b=begin,ehat=()=>{ed=1;ZV=1;W0=W=TEL?1:3;L.edem=Math.round(now());begin=begin===bz?b:begin;tabl();const a=zd;zd=null;ZB=1;try{b(...a)}finally{ZB=0}};
  const fon=()=>{ask();const kd=dob(),v=vazh();if(zd&&(!v||now()-tz>6e4))ehat();
    if(PD.size||fly.length||kd){if(zd)tabl(sek(Math.max((q0-q1)/(VK()*W0),1)));return void requestAnimationFrame(fon)}
    P.hush=ZV=0;if(ki){R.initTexture=ki;ki=null;Z.txk&&Z.txk()}BL.clear();L.fon=Math.round(now());L.q=Q.map(a=>[a.l,a.need,a.t,a.ok,a.z]);fon.ok=1;if(zd)ehat();ZV=0;if(!ed)begin=begin===bz?b:begin;tabl()};
  // старт с дальнего места (площадь, с середины дороги): там ждём всё
  const bz=(...a)=>{if(fon.ok)return b(...a);if(!zd){tz=now();W0=W=WM;L.zhdem=Math.round(tz);snd()}if(a[0]>40||a[1])for(const x of Q)x.need=Math.max(x.need,.7);zd=a;if(!vazh())ehat()};ND=.7;begin=bz;fon()};
let tb=null;function tabl(t){if(window.DEMKA&&DEMKA.zhdi&&(DEMKA.on||!t)){DEMKA.zhdi(t);if(t){tb&&tb.remove();tb=null;return}}if(!t){tb&&tb.remove();tb=null;return}if(!tb){tb=document.createElement('div');tb.id='ztb';tb.innerHTML='<div role="status"><b>Поедем, как прогреется</b><span></span></div>';document.body.append(tb)}const s=tb.querySelector('span');if(s.textContent!==t)s.textContent=t}

// --- стык с меню демки. demka.js зовёт отсюда, как только расставил своё меню под заставкой
// 1) дисплей оживает: рисует его тот же код, что и в меню; 2) название, щиток и кнопка встают точь-в-точь туда же (обычно уже там: размеры списаны); 3) картинка подгоняется так, чтобы Кочка была того же роста и на том же месте, что в игре
if(Z.pusk){const q=Z.pusk;Z.pusk=async()=>{await q();if(press)vyb(kuda)}}/* «Ехать без него» возвращает надпись на «Поехали»: ставим на ту, что нажали */
const STK=[['zh','#dmm h1'],['zpl','#dmm .pl'],['zds','#dmm .ds'],['zgo','#start'],['zdr','#dmm .plo'],['zqt','#dmm .qt']];
Z.stik=()=>{if(done||!box||!window.DEMKA)return;try{if(!Z.ek){Z.ek=1;el('menu').inert=true;DEMKA.ekran(el('zcv'),el('zds'));addEventListener('resize',mesta);addEventListener('DOMContentLoaded',mesta);addEventListener('load',mesta);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(mesta)}mesta()}catch(e){L.stik=String(e)}};
function mesta(){const D=DEMKA;if(done||bad||!D.on||D.mv!==1)return;const r=e=>{const b=e.getBoundingClientRect();return[b.left,b.top,b.width,b.height]};L.mesta=[];
  for(const[a,b]of STK){const o=el(a),n=document.querySelector(b);if(a==='zh'&&o.innerHTML!==n.innerHTML)o.innerHTML=n.innerHTML;o.style.cssText='transform:none';/* утопленная кнопка сдвинута, меряем без сдвига */if(a==='zh')o.style.fontSize=getComputedStyle(n).fontSize;
    const p=r(o),q=r(n);if(p.some((v,i)=>Math.abs(v-q[i])>.6)){L.mesta.push([a,p.map(Math.round),q.map(Math.round)]);o.style.cssText+=`;position:absolute;grid-area:auto;margin:0;left:${q[0]}px;top:${q[1]}px;width:${q[2]}px;height:${q[3]}px`}o.style.transform=''}
  if(typeof clamp==='undefined')return;/* base.js ещё едет, позовут ещё раз */D._.fit();foto(D.view())}
function foto(v){if(!v)return;const W=innerWidth,H=innerHeight,s=H>W,[d,x,y,w,h,wi,hi]=FOTO[s?'v':'l'],kc=s?Math.max(W*1.1282/wi,H/hi):Math.max(H*1.15/hi,W/wi)/* во сколько раз картинку растянул стиль */,tl=!s&&H<=480/* телефон лёжа: машина в меню стоит выше, картинке не хватает высоты. Поднимаем её, а низ за щитком закрывает размытый снег (--zn: где картинка кончилась) */,k=Math.max(H/v.d/(h/d),W/wi,tl?0:H/hi),my=(k*hi-H)/2,zy=cl(k*y-v.y,-my-(tl?H*.2:0),my),lim=(v,a)=>cl(v,-a,a),t=box.style;
  t.setProperty('--zm',(k/kc).toFixed(4));t.setProperty('--zx',lim(k*x-v.x,(k*wi-W)/2).toFixed(1)+'px');t.setProperty('--zy',zy.toFixed(1)+'px');t.setProperty('--zn',(H/2+k*hi/2+zy).toFixed(1)+'px');L.foto=[k/kc,k*x-v.x,k*y-v.y,v.d,v.x,v.y,H/v.d/(h/d)/k,zy].map(a=>+a.toFixed(3))}
// ролик чуть качает камеру (6 с по кругу, .05 рад, снято так же): меню подхватывает её с того же места
function faza(){try{const v=Z.v,on=v&&v.classList.contains('on');menuA=on?Math.asin(.05*Math.sin(Math.PI*2*v.currentTime/6)/(DEMKA.on&&DEMKA._?DEMKA._.V.w:.22))/2:0;if(on)v.pause()}catch(e){}}

// --- готово
const hide=()=>{box.classList.add('off');setTimeout(()=>{if(Z.v){Z.v.pause();Z.v.removeAttribute('src')}box.remove()},420)};
// дисплей возвращается в меню; остальное под заставкой уже стоит на тех же местах
const stop_=()=>{const m=el('menu');if(m)m.inert=false;try{window.DEMKA&&DEMKA.ekran&&DEMKA.ekran()}catch(e){}};
Z.gotovo=()=>{part(4);done=1;clearInterval(iv);removeEventListener('keydown',kd,true);L.itog=Math.round(now());L.by=by+KI().by;if(!box)return;box.style.pointerEvents='none';put(1,.35);el('zs').textContent=press?'поехали':'готово, садись';el('zkm').textContent='остался 1\u00a0км';if(!press)faza();stop_();
  try{const g=BYL?tep||!L.v||L.v>3*(M.vx||1e9)?1:0:undefined;L.tep=g;localStorage.niva_zast=JSON.stringify({...M,tep:g,tp:g&&!press?L.shed/1000:M.tp,by:L.by,set:L.set/1000,mir:L.mir/1000,v:L.v||M.v||0,vx:Math.min(L.v||1e9,M.vx||1e9),q:vs?Math.round(L.q0):0,kadr:press?M.kadr:L.kadr/1000})}catch(e){}
  if(press){(kuda==='plz'&&window.DEMKA&&DEMKA.on&&document.querySelector('#dmm .plo')||el(kuda)).click();let n=0;const w=()=>{++n<4?requestAnimationFrame(w):hide()};requestAnimationFrame(w)}else hide()};
return Z})();
