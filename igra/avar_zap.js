// «Новогодняя аварийка» настоящей записью с голосами: секретная пьеса (три гудка, notes.js). Нет файла или не раскрылся: играет прежняя, собранная программой (noty.js).
// Замена записи: новый файл в muz/ и таблица SONG ниже, больше ничего. window.ZAPIS
window.ZAPIS=(()=>{
const SONG={id:'avariyka',f:'ny_avar43_kochka',name:'«Новогодняя аварийка»',bpm:128,gain:1.12,
 // в файле стоит щелчок-метка (игра её не играет): у каждого браузера своя задержка расшифровки, поэтому начало ищем по метке. lead: от метки до первой доли такта 0; pre: за сколько до неё начинает звучать. Конец пьесы отдельно не задаётся: это последний шар таблицы плюс полторы доли
 met:.1,lead:.8,pre:.3,
 // разделы: с какого такта песни. C отсчёт на такт раньше. D: здесь салют; с любого раздела можно войти, если опоздал
 SEC:{C:-1,I:0,T:4,B:10,K:14,D:18,F:24},
 // такт: [что поют или играют, шары]. Шар: доля, полоса, ноты звона (с плюсом: вторая через восьмушку). Полосы л с п; заглавная: через полосу одним нажатием
 BAR:[
 ['проигрыш, строка 1','-.5п g4, 0п e5+e5, 1с d5+e5, 2л c5+g4, 3л g4+g4'],
 ['проигрыш, строка 2','0с e5+e5, 1с f5+d5, 2п g5, 3.5с g4'],
 ['проигрыш, строка 3','0с a4+a4, 1п f5+e5, 2с d5+c5, 3л g4+g4'],
 ['проигрыш, строка 4','0с e5+e5, 1л d5+e5, 2с c5'],
 ['А-ва-РИЙ-ка, РАЗ, ДВА','0с e5, 1с e5, 2п g5, 3с e5'],
 ['за-кру-ЖИ-лась ГО-ло-ВА','1п g5, 2п g5, 3с d5'],
 ['ЛЕ-вый, ПРА-вый, ЛЕ-вый, ПРА-вый','0Л c5, 1П a5, 2Л c5, 3П g5'],
 ['мы тан-ЦУ-ем за ка-НА-вой','1с a5, 3л g5'],
 ['а-ва-РИЙ-ка, РАЗ, ДВА, ТРИ','1с e5, 2п e5, 2.5п e5, 3п e5'],
 ['НО-вый ГОД вну-ТРИ го-РИТ','0с a5, 1л c5, 2с g5, 3п b5'],
 ['проигрыш, строка 1','0п e5+e5, 1с d5+e5, 2л c5+g4, 3л g4, 3.5л g4'],
 ['проигрыш, строка 2','0л e5, .5л e5, 1л f5+d5, 2с g5, 3.5с g4'],
 ['проигрыш, строка 3','0с a4+a4, 1п f5+e5, 2с d5+c5, 3л g4, 3.5л g4'],
 ['проигрыш, строка 4','0л e5, .5л e5, 1л d5+e5, 2с c5'],
 ['ТРИД-цать ПЕР-вое мо-РОЗ','0п g5, 1с e5, 3л d5'],
 ['Е-дет в КОЧ-ке ДЕД Мо-РОЗ','0л e5, 1с e5, 2п b5, 3с g5'],
 ['о-ли-ВЬЕ на ТОР-мо-ЗАХ','1с a5, 2л e5, 3л e5'],
 ['ман-да-РИ-ны в ВО-ло-САХ','1с e5, 2п g5, 3с e5'],
 ['А-ва-РИЙ-ка, РАЗ, ДВА','0с e5, 1с e5, 2л c5, 3с e5'],
 ['за-кру-ЖИ-лась ГО-ло-ВА','1л e5, 2л g5, 3с d5'],
 ['ЛЕ-вый, ПРА-вый, ЛЕ-вый, ПРА-вый','0Л c5, 1П a5, 2Л c5, 3П g5'],
 ['мы тан-ЦУ-ем за ка-НА-вой','1с a5, 3п b5'],
 ['а-ва-РИЙ-ка, РАЗ, ДВА, ТРИ','1с e5, 2л e5, 2.5л e5, 3л e5'],
 ['НО-вый ГОД вну-ТРИ го-РИТ','0с a5, 1п c6, 2с g5, 3л d5'],
 ['проигрыш, строка 1','0с e5, .5с e5, 1с d5+e5, 2л c5+g4, 3л g4, 3.5л g4'],
 ['проигрыш, строка 2','0л e5+e5, 1с f5+d5, 2п g5, 3.5с g4'],
 ['проигрыш, строка 3','0с a4, .5с a4, 1с f5+e5, 2л d5+c5, 3л g4, 3.5л g4'],
 ['проигрыш, строка 4','0л e5+e5, 1с d5+e5, 2с c5'],
 ['последние такты','0л a4, 1с c5, 2п e5, 2.5п d5, 3п b4'],
 ['и точка','0с c5, 1л g4, 2с c6']]};
const Z={SONG,on:true},{midi}=RADIO._,N=4,S=60/SONG.bpm,CNT=-SONG.SEC.C*N,PH_=matchMedia('(pointer:coarse)').matches,WEB=/^https?:$/.test(location.protocol),OFF=window.OfflineAudioContext||window.webkitOfflineAudioContext;
// --- таблица → шары и разделы. Доля 0 пьесы: начало отсчёта, такт 0 песни начинается с доли CNT
const chart=[],mel=[],sec=[];
SONG.BAR.forEach(([w,s],i)=>{for(const k of s.split(',')){const q=/^\s*(-?[\d.]+)([лспЛСП])\s+(\S+)\s*$/.exec(k);if(!q)throw Error('запись: такт '+i+' «'+k+'»');const t=CNT+i*N+ +q[1],nt=q[3].split('+').map((m,j)=>({b:t+j*.5,m:midi(m),d:.5}));mel.push(...nt);chart.push({t,l:'лсп'.indexOf(q[2].toLowerCase()),j:q[2]!==q[2].toLowerCase()?1:0,w,nt})}});
for(const k in SONG.SEC)sec.push({k,b:CNT+SONG.SEC[k]*N});
for(const n of chart){n.k=sec.filter(s=>s.b<=n.t+.5).pop().k;for(const q of n.nt)q.k=n.k}
const LAST=chart[chart.length-1].t,bars=SONG.BAR.length-SONG.SEC.C;
// добавка к песне, только ритм, чтобы не спорить с голосом. Имя@слой: 0 всегда, 1 и 2 подключает серия, 3 супер-рейв. k: место в секундах, по нему слой держится за запись
const ev=[],add=(b,n,v,m=0,d=.2)=>ev.push({t:b*S,n,k:{t:b*S,m},d,v});
for(let k=0;k<CNT;k++){add(k,'tok@0',.34,84);add(k+.5,'tok@0',.2,79);add(k,'sleigh@0',.45);add(k+.5,'sleigh@0',.3)}/* отсчёт: реле аварийки, «тик-так» */
for(let i=0;i<SONG.BAR.length;i++){const b=CNT+i*N,z=i===SONG.BAR.length-1;if(z)break;for(let k=0;k<N*2;k++){add(b+k*.5,'sleigh@1',k%2?.34:.2);if(k%2)add(b+k*.5,'sleigh@2',.34)}for(const k of[1,3])add(b+k,'rclap@3',.2);for(let k=0;k<N*2;k++)add(b+k*.5+.25,'sleigh@3',.22);add(b,'taiko@3',.5)}
ev.sort((a,b)=>a.t-b.t);
const tune={id:'ny_noty',ev,cue:[{t:0,kind:'song',text:SONG.name}],sec:sec.map(s=>({id:s.k,t:s.b*S})),mel:[],dur:(LAST+TAIL())*S,beat:S,N,top:7600,wide:1};
function TAIL(){return 5}

// --- файл: сжатый держим всегда, раскрываем на подъезде к нотам, после пьесы отпускаем
let src=null,buf=null,a0=0,busy=0,bad=0,tries=0,due=0;
const get=async()=>{if(!WEB||src||bad||tries>3||tries<0)return;const n=tries+1;tries=-1;try{const r=await fetch('muz/'+SONG.f+'.mp3');if(r.ok&&!/html/.test(r.headers.get('content-type')||''))src=await r.arrayBuffer()}catch(e){}tries=n};
// метка: самый громкий отсчёт в первые полсекунды до музыки
const mark=b=>{const d=b.getChannelData(0),R=b.sampleRate,n=Math.min(d.length,(SONG.met+SONG.lead-SONG.pre-.1)*R|0);let m=0,k=0;for(let i=0;i<n;i++){const v=Math.abs(d[i]);if(v>m){m=v;k=i}}return m>.12?k/R:SONG.met};
const open=()=>{const x=RADIO._.ctx||OFF&&new OFF(2,1,48000);if(!src||buf||busy||bad||!x)return busy;/* на телефоне частота ниже: память в полтора раза легче */const c=PH_&&OFF?new OFF(2,1,32000):x;return busy=(async()=>c.decodeAudioData(src.slice(0)))().then(b=>{if(b.duration<SONG.met+SONG.lead+LAST*S-CNT*S)throw Error('короткая');a0=mark(b)+SONG.lead;buf=b;busy=0},()=>0).catch(()=>0).then(()=>{if(!buf){bad=1;busy=0}})};
Z.open=open;Z.free=()=>{buf=null};
Z.ready=()=>!!buf;Z.can=()=>Z.on&&!bad&&!!(buf||busy);
// зовёт notes.js каждый кадр: q=1 гудят, песня может понадобиться сейчас
Z.step=q=>{const z=car.pos.z;if(!src){if(WEB&&!bad&&tries>=0&&performance.now()>due){due=performance.now()+4000;get()}return}if(!buf&&!busy&&!bad&&(q&&z<3600||z>2740&&z<3300))open()};
// ноты оборвались (не доехал, вышел в меню): расшифрованная песня лежит, пока машина у нот, чтобы повтор шёл без ожидания; уехала, отпускаем. Своим будильником: notes.js после погони нас уже не зовёт
addEventListener('load',()=>{setInterval(()=>{if(buf&&window.NOTES&&!NOTES.on&&(car.pos.z>3900||car.pos.z<2700))buf=null},2000);setTimeout(()=>{const g=()=>get();window.MUZ&&MUZ.ready?MUZ.ready.then(g,g):g()},400)});

// --- проигрыватель: сама запись, звон пойманных шаров и три ритмических слоя
const CH=.42,LATE=.021;// CH: громкость звона против песни
function kit(ctx,dest,beat){const Kit=RADIO._.Kit,G=ctx.createGain(),g=ctx.createGain(),v=ctx.createGain(),f=ctx.createBiquadFilter(),sg=ctx.createGain(),lg=ctx.createGain(),busy_=new Set(mel.map(n=>n.b));G.connect(g);g.connect(dest);v.gain.value=SONG.gain;f.type='lowpass';f.frequency.value=20000;f.Q.value=-3;v.connect(f);f.connect(sg);sg.connect(G);lg.connect(G);
 const L=[1,0,0,0].map(q=>{const a=ctx.createGain();a.gain.value=q;a.connect(G);return a}),kk=[Kit(ctx,L[0],beat,7600),null,null,null],kt=i=>kk[i]||(kk[i]=Kit(ctx,L[i],beat,7600)),ld=Kit(ctx,lg,beat,8200);lg.gain.value=CH;
 let s=null,e=null;const stop=T=>{if(!s)return;const q=s,w=e;s=e=null;w.gain.cancelScheduledValues(0);w.gain.setValueAtTime(1,Math.max(ctx.currentTime,T-.012));w.gain.linearRampToValueAtTime(0,T+.012);try{q.stop(T+.03)}catch(_){}};
 const K={g,T0:undefined,arm:false,sup:false,crash(){},
  // запись встаёт на своё место: T0 звуковое время доли 0, b доля, с которой вступаем. Началась до песни: ждёт отсчёт; с середины: входит плавно
  go(T0,b){K.T0=T0;if(!buf)return;const n=ctx.currentTime,Ts=T0+CNT*beat-SONG.pre,Tb=T0+b*beat,late=Tb>Ts+.01,T=Math.max(late?Tb:Ts,n+.01),o=a0+(T-T0-CNT*beat);if(o>buf.duration-.05)return;s=ctx.createBufferSource();e=ctx.createGain();s.buffer=buf;s.connect(e);e.connect(v);if(late||T>Ts+.01){e.gain.setValueAtTime(0,T);e.gain.linearRampToValueAtTime(1,T+(b*beat>1?.22:.05))}s.start(T,Math.max(0,o))},
  // место занимает другая: старая смолкает ровно в T, двух голосов разом не бывает
  cut(T){const p=G.gain;p.cancelScheduledValues(0);p.setValueAtTime(1,Math.max(ctx.currentTime,T-.012));p.linearRampToValueAtTime(0,T+.012);stop(T)},
  kill(){if(s)try{s.stop()}catch(_){}s=null;for(const k of kk)k&&k.kill();ld.kill();g.disconnect();G.disconnect()},
  energy(q){const t=ctx.currentTime;L[1].gain.setTargetAtTime(q>0?.8:0,t,.09);L[2].gain.setTargetAtTime(q>1?.8:0,t,.12)},
  rave(on,T,b,quick){const t=ctx.currentTime,p=L[3].gain,k=kk[0];K.sup=!!on;p.cancelScheduledValues(t);if(on){K.arm=true;p.setTargetAtTime(1,T,.005);if(quick)return;k.imp(T,0,1,.5);k.crash(T,0,1,.18);k.taiko(T,0,.4,.7)}else{p.setTargetAtTime(0,T,.04);K.arm=false}},
  // промах: песня на миг за стеной и тише вдвое, голос слышен
  sag(){const t=ctx.currentTime,p=f.frequency,q=sg.gain;p.cancelScheduledValues(t);q.cancelScheduledValues(t);p.setTargetAtTime(1100,t,.02);q.setTargetAtTime(.5,t,.02);p.setTargetAtTime(20000,t+.24,.09);q.setTargetAtTime(1,t+.24,.07)},
  // пойман: короткий колокольчик в тон песни, октавой выше мелодии
  lead(t,m,d,q){ld.bell(t,m+12,.55,q);ld.bell(t,m+24,.3,q*.35);ld.tok(t,m+12,.2,q*.22)},
  hit(t,n,q=1,z=-1e9){const t0=n.nt[0].b;let miss=null;for(const o of n.nt){const T=t+(o.b-t0)*beat;if(T>=z-LATE)K.lead(Math.max(T,z),o.m,.3,q*(o.b%1?.75:1));else miss=o}
   if(!miss)return;const h=t-t0*beat,c=Math.ceil((z-h)/beat*2-1e-6)/2;if(c-miss.b<1&&!busy_.has(c))K.lead(h+c*beat,miss.m,.3,q*.6)}};
 for(const nm of['tok','sleigh','rclap','taiko'])for(let i=0;i<4;i++)K[nm+'@'+i]=(t,k,d,q)=>{if(i===3&&!K.arm||K.T0!==undefined&&Math.abs(t-K.T0-k.t)>.03/* кадр запнулся: мимо доли не стучим */)return;kt(i)[nm](t,k.m,d,q)};
 return K}
// для пробы без игры: запись, все шары пойманы, кроме miss(шар)
const full=(q=2,miss=()=>0)=>{const c={...tune,ev:[...ev,...chart.filter(n=>!miss(n)).map(n=>({t:n.t*S,n:'hit',k:n,d:1})),...chart.filter(miss).map(n=>({t:n.t*S,n:'sag'}))]};c.ev.sort((a,b)=>a.t-b.t);c.e=q;return c};
const P={rec:true,id:SONG.id,name:SONG.name,chart,sec,LAST,END:LAST+1.5,S,N,BPM:SONG.bpm,kit,full,tune,bars,mel};Z.piece=P;
{const p=NOTY.pick;NOTY.pick=k=>{p(k);NOTY.rec=false;if(NOTY.id===SONG.id&&Z.can())Object.assign(NOTY,P);return NOTY}}
Z._={get buf(){return buf},get src(){return src},get a0(){return a0},get bad(){return bad},get busy(){return busy},set src(v){src=v},set bad(v){bad=v}};
return Z})();
