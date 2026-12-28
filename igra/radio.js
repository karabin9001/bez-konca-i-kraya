// Радио «Обочина», 101 и 7: музыка, ведущий, голоса и звуки. Всё на WebAudio; записи голоса (voice/) и треки игрока (tracks.js) по желанию.
// Мелодии и слова свои. Время в событиях: секунды от начала трека; ноты: номера MIDI.
(()=>{if(window.RADIO&&window.RADIO.init)return;
const cl=(v,a,b)=>v<a?a:v>b?b:v, hz=m=>440*Math.pow(2,(m-69)/12), any=a=>a[Math.random()*a.length|0];
const rng=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296};

// --- ноты и аккорды
const PC={c:0,d:2,e:4,f:5,g:7,a:9,b:11};
const midi=s=>{const q=/^([a-g])([#b]?)(\d)$/.exec(s);if(!q)throw Error('нота '+s);return 12*(+q[3]+1)+PC[q[1]]+(q[2]==='#'?1:q[2]?-1:0)};
const chord=s=>{const q=/^([A-G])([#b]?)(m?)(7?)$/.exec(s);if(!q)throw Error('аккорд '+s);const r=(PC[q[1].toLowerCase()]+(q[2]==='#'?1:q[2]?-1:0)+12)%12,t=[r,(r+(q[3]?3:4))%12,(r+7)%12];if(q[4])t.push((r+10)%12);return{r,t,v:q[4]?[t[0],t[1],t[3]]:t}};
// «d5:1.5 r:.5 | …» -> [такт][{m,b,d}]
const bars=s=>s.split('|').map(b=>{let p=0;return b.trim().split(/\s+/).map(k=>{const[n,d]=k.split(':'),o={m:n==='r'?0:midi(n),b:p,d:+d};p+=o.d;return o})});
// обращение аккорда, ближайшее к прошлому: голоса идут плавно
const voice=(pc,prev)=>{let best,bs=1e9;for(let i=0;i<3;i++)for(let o=52;o<=64;o+=12){const v=[];let m=o-1;for(let k=0;k<3;k++){const p=pc[(i+k)%3];m++;while(m%12!==p)m++;v.push(m)}
  const s=prev?v.reduce((a,x,k)=>a+Math.abs(x-prev[k]),0):Math.abs(v[1]-61);if(v[0]>=52&&v[2]<=73&&s<bs)bs=s,best=v}return best};
const bassOf=pc=>33+(pc-9+12)%12;
const minor=r=>[0,2,3,5,7,8,10].map(x=>(x+r)%12), major=r=>[0,2,4,5,7,9,11].map(x=>(x+r)%12);
const step=(m,sc,d)=>{do m+=d;while(!sc.includes(m%12));return m};
const under=(m,c)=>{let k=m-3;while(!c.t.includes(k%12))k--;return k}; // второй голос: звук аккорда не ближе терции

// --- треки. form: раздел, соло, h = второй голос, ly = куплет
const TR=[
{id:'chanson',name:'«Километр за километром»',bpm:112,beats:4,key:2,sc:minor(2),seed:11,style:'oom',
 sec:{
 I:{ch:'Dm A7',m:'r:4 | r:2 e5:.5 c#5:.5 bb4:.5 a4:.5'},
 A:{ch:'Dm Gm A7 Dm Bb Gm A7 Dm',m:`r:.5 a4:.5 d5:.5 e5:.5 f5:1.5 e5:.5 | d5:1.5 c5:.5 bb4:1 g4:1 | r:.5 a4:.5 c#5:.5 e5:.5 g5:1.5 f5:.5 | e5:.5 f5:.5 e5:.5 d5:.5 a4:2 |
   r:.5 d5:.5 f5:.5 g5:.5 bb5:1.5 a5:.5 | g5:1 a5:.5 g5:.5 f5:1 d5:1 | e5:1 g5:.5 f5:.5 e5:1 c#5:1 | d5:3 r:1`},
 B:{ch:'F C7 F D7 Gm Dm E7 A7',m:`a5:1.5 g5:.5 f5:1 c5:1 | e5:1.5 f5:.5 g5:2 | a5:.5 bb5:.5 a5:.5 g5:.5 f5:1 a5:1 | f#5:1 a5:1 c6:1.5 bb5:.5 |
   bb5:1.5 a5:.5 g5:1 d5:1 | a5:1.5 g5:.5 f5:1 d5:1 | g#4:.5 b4:.5 d5:.5 e5:.5 g#5:1 b5:1 | a5:1 g5:.5 e5:.5 c#5:1 a4:1`},
 C:{ch:'Bb C7 Eb A7',soft:1,m:'d5:3 c5:1 | bb4:2 e5:2 | g5:1.5 f5:.5 eb5:2 | e5:1 c#5:1 a4:1 c#5:1'},
 D:{ch:'Dm Gm A7 Dm Bb Gm A7 Dm',m:`r:.5 a4:.5 d5:.5 e5:.5 f5:1 a5:.5 f5:.5 | g5:1.5 f5:.5 d5:1 bb4:1 | r:.5 c#5:.5 e5:.5 g5:.5 bb5:1.5 a5:.5 | g5:.5 a5:.5 g5:.5 e5:.5 f5:2 |
   r:.5 f5:.5 bb5:.5 a5:.5 bb5:1 d6:1 | c6:.5 bb5:.5 a5:.5 g5:.5 bb5:1 g5:1 | a5:1 g5:.5 e5:.5 c#5:1 e5:1 | d5:3 r:1`},
 O:{ch:'Gm A7',m:'r:.5 bb4:.5 d5:.5 g5:.5 f5:1 d5:1 | c#5:1.5 e5:.5 a4:2'}},
 form:p=>[['I','acc'],['A',p%2?'pluck':'acc'],['B',p%2?'acc':'pluck',1],['C','pluck'],['D','acc',1],['O',p%2?'acc':'pluck']]},

{id:'kopeechka',name:'«До океана пустяк»',bpm:168,beats:3,key:7,sc:major(7),seed:23,style:'waltz',
 sec:{
 I:{ch:'G D7 D7 G',m:'g5:1.5 d5:.5 b4:1 | c5:1.5 a4:.5 f#4:1 | a4:1 b4:1 f#4:1 | g4:3'},
 V:{ch:'G G C G Am D7 D7 G G G7 C Cm G D7 D7 G',m:`b4:1.5 b4:.5 a4:1 | g4:1 b4:1 d5:1 | e5:1.5 d5:.5 c5:1 | b4:2 d5:1 | c5:1.5 c5:.5 b4:1 | a4:1 d5:1 c5:1 | a4:1.5 f#4:.5 a4:1 | g4:3 |
   b4:1.5 b4:.5 c5:1 | d5:1 b4:1 f5:1 | e5:1.5 d5:.5 e5:1 | eb5:2 c5:1 | d5:1.5 b4:.5 g4:1 | a4:1 b4:1 c5:1 | d5:1.5 c5:.5 a4:1 | g4:3`},
 R:{ch:'G Em C D7 Am D7 D7 G G7 C A7 D7 G D7 D7 G',m:`d5:1.5 d5:.5 d5:1 | g5:1.5 f#5:.5 e5:1 | e5:1.5 d5:.5 c5:1 | d5:3 | c5:1.5 c5:.5 c5:1 | f#5:1.5 e5:.5 d5:1 | c5:1 b4:1 a4:1 | b4:3 |
   d5:1.5 d5:.5 f5:1 | e5:1 g5:1 e5:1 | c#5:1.5 e5:.5 g5:1 | f#5:3 | g5:1.5 d5:.5 b4:1 | c5:1.5 a4:.5 f#4:1 | a4:1 b4:1 f#4:1 | g4:3`},
 O:{ch:'C Cm D7 G',beep:1,m:'e5:1.5 d5:.5 e5:1 | eb5:2 c5:1 | a4:1 b4:1 c5:1 | b4:1 r:2'}},
 ly:[['Старая Кочка стоит у дороги,','Ржавые двери, простуженный бас.','«Я не прошу ни любви, ни подмоги,','Только бензина чуть-чуть, про запас».'],
  ['Дворник один, да и тот без резинки,','Ключ от багажника помнит отец,','Вместо подвески четыре пружинки,','Всё остальное почти что дворец.'],
  ['Дайте бензинчика Кочке на бак,','До океана ей ехать пустяк:','Сядет, чихнёт, постоит под горой.','Дайте ещё, и увидит прибой!']],
 form:p=>[['I',p%2?'pluck':'acc'],['V',p%2?'acc':'pluck',0,0],['R','acc',1,2],['V',p%2?'pluck':'acc',0,1],['R',p%2?'pluck':'acc',1,2],['O','pluck']]},

{id:'dance',name:'«Дискотека на заправке»',bpm:132,beats:4,key:4,sc:minor(4),seed:37,style:'dance',
 sec:{
 I:{ch:'Em G Am B7',lite:1,m:`e5:.5 e5:.25 f#5:.25 g5:.5 b4:.5 e5:.75 d5:.25 b4:1 | d5:.5 d5:.25 e5:.25 g5:.5 b4:.5 d5:.75 b4:.25 g4:1 | c5:.5 c5:.25 d5:.25 e5:.5 a4:.5 c5:.75 e5:.25 a5:1 | b5:.5 a5:.25 f#5:.25 d#5:.5 f#5:.5 b4:1 r:.5 d#5:.5`},
 A:{ch:'Em G Am B7 Em C D Em',m:`e5:.5 e5:.25 f#5:.25 g5:.5 b4:.5 e5:.75 d5:.25 b4:1 | d5:.5 d5:.25 e5:.25 g5:.5 b4:.5 d5:.75 b4:.25 g4:1 | c5:.5 c5:.25 d5:.25 e5:.5 a4:.5 c5:.75 e5:.25 a5:1 | b5:.5 a5:.25 f#5:.25 d#5:.5 f#5:.5 b4:1 r:.5 d#5:.5 |
   e5:.5 e5:.25 f#5:.25 g5:.5 b4:.5 e5:.75 g5:.25 b5:1 | c5:.5 e5:.25 g5:.25 e5:.5 c5:.5 g5:.75 e5:.25 c5:1 | d5:.5 f#5:.25 a5:.25 f#5:.5 d5:.5 a5:.75 g5:.25 f#5:1 | e5:1.5 r:.5 g5:.5 f#5:.5 e5:.5 d5:.5`},
 U:{ch:'Am Am B7 B7',build:1,m:'a5:2 e5:2 | c6:2 a5:2 | b5:1 a5:1 f#5:1 d#5:1 | f#5:.5 r:.5 f#5:.5 r:.5 b5:.5 r:1.5'},
 B:{ch:'C D Em Em C D B7 Em',m:`g5:1.5 g5:.5 a5:1 g5:1 | f#5:1.5 d5:.5 a5:2 | b5:1 a5:.5 g5:.5 e5:2 | r:1 e5:.5 f#5:.5 g5:1 b5:1 | c6:1.5 b5:.5 g5:1 e5:1 | a5:1.5 g5:.5 f#5:1 d5:1 | d#5:1 f#5:1 a5:1 b5:1 | g5:.5 f#5:.5 e5:3`}},
 form:p=>[['I','pluck'],['A','pluck',p%2],['U','lead'],['B',p%2?'acc':'lead',1],['B',p%2?'lead':'acc',1]]},

{id:'chase',name:'Погоня',bpm:160,beats:4,key:2,sc:minor(2),seed:53,style:'chase',
 sec:{
 A:{ch:'Dm Dm Bb A7 Dm Dm Gm A7',m:`d5:.5 d5:.25 e5:.25 f5:.5 e5:.5 d5:.5 a4:.5 d5:.5 f5:.5 | a5:.5 a5:.25 g5:.25 f5:.5 e5:.5 d5:1 r:1 | d5:.5 d5:.25 f5:.25 bb5:.5 a5:.5 g5:.5 f5:.5 d5:.5 f5:.5 | e5:.5 c#5:.5 e5:.5 g5:.5 a5:1 r:1 |
   d5:.5 d5:.25 e5:.25 f5:.5 e5:.5 d5:.5 a4:.5 d5:.5 f5:.5 | a5:.5 a5:.25 bb5:.25 a5:.5 f5:.5 d6:1 r:1 | bb5:.5 a5:.5 g5:.5 d5:.5 g5:.5 a5:.5 bb5:.5 g5:.5 | a5:.5 g5:.5 e5:.5 c#5:.5 a4:1 r:1`},
 B:{ch:'Eb Dm Eb Dm Gm Bb A7 A7',m:`g5:1.5 f5:.5 eb5:1 bb4:1 | d5:.5 e5:.5 f5:.5 a5:.5 f5:1 d5:1 | bb5:1.5 a5:.5 g5:1 eb5:1 | f5:.5 g5:.5 a5:.5 f5:.5 d5:2 |
   g5:.5 g5:.25 a5:.25 bb5:.5 a5:.5 g5:.5 d5:.5 g5:.5 bb5:.5 | f5:.5 f5:.25 g5:.25 bb5:.5 a5:.5 bb5:.5 f5:.5 d5:.5 f5:.5 | e5:.5 e5:.25 f5:.25 g5:.5 e5:.5 c#5:.5 e5:.5 a5:.5 g5:.5 | a5:1 r:.5 a5:.5 a5:1 r:1`}},
 form:p=>p%2?[['B','acc',1],['A','pluck',1]]:[['A','acc'],['B','brass',0]]}];

// новогодние треки: включаются RADIO.season(true), номера 4 и 5; TR не трогаем
const NY=[
{id:'ny_polka',name:'«Бубенчик по капоту»',bpm:124,beats:4,key:9,sc:minor(9),seed:71,style:'polka',
 sec:{
 I:{ch:'C Am Dm G7',lite:1,m:'c5:.5 e5:.5 g5:1 r:.5 g5:.5 e5:1 | c5:.5 e5:.5 a5:1 r:.5 a5:.5 e5:1 | d5:.5 f5:.5 a5:1 f5:.5 d5:.5 a4:1 | b4:.5 d5:.5 g5:.5 f5:.5 d5:1 r:1'},
 V:{ch:'Am Dm E7 Am F Dm E7 Am',m:`e5:1 c5:.5 a4:.5 b4:.5 c5:.5 e5:1 | f5:1.5 d5:1.5 r:1 | d5:1 b4:.5 g#4:.5 a4:.5 b4:.5 d5:1 | c5:3 r:1 |
   c5:1 a4:.5 c5:.5 f5:.5 e5:.5 c5:1 | a5:1.5 f5:1.5 r:1 | e5:1 g#5:.5 f5:.5 e5:.5 d5:.5 b4:1 | a4:3 r:1`},
 R:{ch:'C F G7 C A7 Dm G7 C',m:`g5:.75 e5:.75 g5:.5 c6:.5 b5:.5 g5:1 | a5:1.5 f5:1.5 r:1 | f5:.75 d5:.75 f5:.5 b5:.5 a5:.5 f5:1 | g5:3 r:1 |
   e5:.75 c#5:.75 e5:.5 a5:.5 g5:.5 e5:1 | f5:1.5 a5:1.5 r:1 | g5:.75 f5:.75 d5:.5 b4:.5 d5:.5 g5:1 | c6:3 r:1`},
 O:{ch:'F Fm C C',end:1,m:'a5:.5 a5:.5 f5:1 c5:.5 f5:.5 a5:1 | ab5:.5 ab5:.5 f5:1 c5:.5 f5:.5 ab5:1 | g5:.5 e5:.5 g5:.5 c6:.5 b5:.5 a5:.5 g5:1 | c6:1 g5:.5 g5:.5 c5:1 r:1'}},
 ly:[['Снег летит на лобовое,','Печка дует мне в сапог.','На сиденье едут двое:','Я и праздничный пирог.'],
  ['Старый год сигналит сзади,','Просит место уступить.','Новый едет при параде','И не хочет тормозить.'],
  ['Бей, бубенчик, в такт мотору,','Дворник, щёткой помаши!','Мы въезжаем прямо в гору','В Новый год от всей души!']],
 form:p=>[['I','brass'],['V',p%2?'pluck':'acc',0,0],['R','brass',1,2],['V',p%2?'acc':'pluck',0,1],['R','brass',1,2],['O','brass']]},

{id:'ny_cosy',name:'«На цыпочках шин»',bpm:88,beats:4,key:5,sc:major(5),seed:83,style:'cosy',
 sec:{
 I:{ch:'F C7',m:'r:1 c5:.5 f5:.5 a5:1 g5:1 | e5:1.5 d5:.5 c5:2'},
 V:{ch:'F Am Bb C7 Dm Gm C7 F',m:`c5:1 a4:.5 bb4:.5 c5:1 f5:.5 e5:.5 | e5:1.5 d5:.5 c5:1 a4:1 | d5:1 bb4:.5 c5:.5 d5:1 g5:.5 f5:.5 | e5:1 d5:.5 c5:.5 g4:2 |
   a4:1 d5:.5 e5:.5 f5:1 a5:.5 g5:.5 | g5:1.5 f5:.5 d5:1 bb4:1 | c5:1 bb4:.5 a4:.5 g4:1 bb4:.5 d5:.5 | c5:1 g4:.5 a4:.5 f4:2`},
 R:{ch:'Bb C7 Am Dm Gm Bbm C7 F',twin:1,m:`f5:1 d5:.5 f5:.5 bb5:1 a5:.5 g5:.5 | g5:1.5 e5:.5 c5:1 e5:1 | e5:1 c5:.5 e5:.5 a5:1 g5:.5 f5:.5 | f5:1 e5:.5 d5:.5 a4:2 |
   bb4:1 d5:.5 f5:.5 g5:1 f5:.5 d5:.5 | f5:1.5 g5:.5 f5:1 db5:1 | c5:1 d5:.5 e5:.5 g5:1 bb4:.5 d5:.5 | c5:1 d5:.5 e5:.5 f5:2`},
 O:{ch:'Bbm F',m:'db5:1 f5:.5 e5:.5 db5:1 bb4:1 | a4:.5 c5:.5 f5:3'}},
 ly:[['Тихо в кабине, включил я печку,','Снег на дороге прилёг отдохнуть.','Кто-то в окошке поставил свечку,','Чтобы и фарам светлее был путь.'],
  ['Чай в термокружке почти горячий,','Пряник от кочки слегка похудел.','Если застряли, то это значит:','Праздник нас первым догнать захотел.'],
  ['Спи, мой посёлок, под белой шапкой,','Мы не шумим, мы на цыпочках шин.','Год наступает на мягких лапках,','Дай ему место меж спящих машин.']],
 form:p=>[['I','bell'],['V',p%2?'pluck':'acc',0,0],['R',p%2?'acc':'pluck',1,2],['V',p%2?'acc':'pluck',0,1],['O','bell']]}];
// рейв: номера 6 (дорожный) и 7 (новогодний), стоят в очереди первыми. loop = кусок, который крутится на площадке
const RV=[
{id:'rave',name:'«Печка на троечку»',bpm:148,beats:4,key:9,sc:minor(9),seed:101,style:'rave',yell:['hey','hey']/* запасной голос без записи */,
 sec:{
 I:{k:'I',ch:'Am F Dm E7',m:`a5:.75 a5:.75 e5:.5 c5:.75 d5:.75 e5:.5 | f5:.75 f5:.75 e5:.5 c5:.75 a4:.75 c5:.5 | d5:.75 d5:.75 f5:.5 a5:.75 f5:.75 d5:.5 | e5:.5 g#5:.5 b5:.5 g#5:.5 e5:1 r:1`},
 V:{k:'V',ch:'Am F Dm E7 Am F E7 Am',m:`a4:.5 a4:.5 a4:.5 b4:.5 c5:1 b4:1 | a4:1.5 r:2.5 | d5:.5 d5:.5 d5:.5 e5:.5 f5:1 e5:1 | d5:1 b4:1 r:2 |
   c5:.5 c5:.5 c5:.5 d5:.5 e5:1 c5:1 | a4:1.5 r:2.5 | b4:.5 b4:.5 c5:.5 d5:.5 b4:1 g#4:1 | a4:1 a4:1 r:2`},
 U:{k:'U',ch:'F G E7 E7',m:`a5:1 a5:1 c6:1 a5:1 | b5:1 b5:1 d6:1 b5:1 | g#5:.5 b5:.5 g#5:.5 b5:.5 d6:.5 b5:.5 d6:.5 b5:.5 | e6:.5 r:.5 e6:.5 r:2.5`},
 D:{k:'D',ch:'Am F C G Am F Dm E7',m:`a5:.75 a5:.75 e5:.5 c5:.75 d5:.75 e5:.5 | f5:.75 f5:.75 e5:.5 c5:.75 a4:.75 c5:.5 | g5:.75 g5:.75 e5:.5 c5:.75 d5:.75 e5:.5 | d5:.75 b4:.75 d5:.5 g5:1 r:.5 g#5:.5 |
   a5:.75 a5:.75 e5:.5 a5:.75 b5:.75 c6:.5 | a5:.75 f5:.75 a5:.5 c6:1 b5:.5 a5:.5 | f5:.5 a5:.5 d6:1 c6:.5 a5:.5 f5:1 | e5:.5 g#5:.5 b5:.5 d6:.5 b5:.5 g#5:.5 e5:1`},
 E:{k:'D',big:1,ch:'Am F C G Am F Dm E7',m:`a5:.5 a5:.25 a5:.25 e5:.5 a5:.5 c6:.75 b5:.75 a5:.5 | a5:.5 a5:.25 a5:.25 f5:.5 a5:.5 c6:.75 a5:.75 f5:.5 | g5:.5 g5:.25 g5:.25 e5:.5 g5:.5 c6:.75 b5:.75 g5:.5 | b5:.5 b5:.25 b5:.25 g5:.5 b5:.5 d6:1 b5:.5 g#5:.5 |
   a5:.5 a5:.25 a5:.25 e5:.5 a5:.5 c6:.75 d6:.75 e6:.5 | c6:.5 c6:.25 c6:.25 a5:.5 c6:.5 e6:.75 c6:.75 a5:.5 | d6:.75 a5:.75 f5:.5 a5:.5 d6:.5 c6:.5 a5:.5 | b5:.5 g#5:.5 e5:.5 g#5:.5 b5:1 r:1`},
 P:{k:'P',ch:'F G Am Am F G E7 E7',m:`c5:1 a4:.5 c5:.5 f5:1 e5:1 | d5:1.5 b4:.5 d5:2 | e5:1 c5:.5 e5:.5 a5:1 g5:1 | e5:3 r:1 | f5:1 e5:.5 f5:.5 a5:1 c6:1 | b5:1.5 a5:.5 g5:2 | g#5:1 b5:.5 g#5:.5 e5:1 d5:1 | e5:3 r:1`},
 O:{k:'O',ch:'Am F E7 Am',m:`a5:.75 a5:.75 e5:.5 c5:.75 d5:.75 e5:.5 | f5:.75 f5:.75 e5:.5 c5:.75 a4:.75 c5:.5 | e5:.5 g#5:.5 b5:.5 g#5:.5 e5:2 | a5:1 r:3`}},
 ly:[['Фара светит, но в кювет,','Печка жарит, но в багажник.','Тормозов как будто нет,','Но зато мотор отважный.'],
  ['Дворник машет мне рукой,','Он один на всю дорогу.','Я кричу ему: «Постой!»','Он не может, слава богу.'],
  ['Едет Кочка, пол дрожит,','Что не спит, то дребезжит.','Что отпало, не болит,','А оставшееся мчит!'],
  ['Первая!','Вторая!','Третья!','А где четвёртая?'],
  ['До утра ещё сто ям:','Две объедем, в сто заедем.','Нам не надо по домам,','Мы сначала не доедем.'],
  ['Коч-ка! Коч-ка!','Держись за ручку!','Коч-ка! Коч-ка!','Ручка тоже едет!']],
 form:p=>[['I','pno'],['V','vox',0,p%2],['U','saw',0,3],['D','saw',0,2],['E','saw',1,5],['P','pno',0,4],['V','vox',0,1-p%2],['U','saw',0,3],['D','saw',1,2],['E','saw',1,5],['O','saw',1]],
 loop:p=>[['U','saw',0,3],['D','saw',0,2],['E','saw',1,5],['V','vox',0,p%2],['U','saw',0,3],['D','saw',1,2],['P','pno',0,4],['E','saw',1,5]]},

{id:'ny_rave',name:'«Ёлка на ручнике»',bpm:150,beats:4,key:2,sc:minor(2),seed:113,style:'rave',yell:['hey','hey'],xmas:1,
 sec:{
 I:{k:'I',ch:'Dm C Bb A7',m:`d5:.5 f5:.5 a5:.5 f5:.5 d6:.75 c6:.25 a5:1 | c5:.5 e5:.5 g5:.5 e5:.5 c6:.75 bb5:.25 g5:1 | bb4:.5 d5:.5 f5:.5 d5:.5 bb5:.75 a5:.25 f5:1 | a5:.5 g5:.25 e5:.25 c#5:.5 e5:.5 a5:1 r:1`},
 V:{k:'V',ch:'Dm Dm Gm A7 Bb C A7 Dm',m:`d5:.5 d5:.5 c5:.5 d5:.5 f5:1 d5:1 | a4:1.5 r:2.5 | bb4:.5 bb4:.5 bb4:.5 d5:.5 g5:1 f5:1 | e5:1 c#5:1 r:2 |
   d5:.5 d5:.5 d5:.5 f5:.5 f5:1 d5:1 | e5:1.5 r:2.5 | e5:.5 e5:.5 f5:.5 g5:.5 e5:1 c#5:1 | d5:1 d5:1 r:2`},
 U:{k:'U',ch:'Gm Gm A7 A7',m:`bb5:1 bb5:1 d6:1 bb5:1 | d6:1 d6:1 g5:1 bb5:1 | c#6:.5 a5:.5 c#6:.5 a5:.5 e6:.5 c#6:.5 e6:.5 c#6:.5 | a5:.5 r:.5 a5:.5 r:2.5`},
 D:{k:'D',twin:1,ch:'Dm C Bb A7 Dm Gm A7 Dm',m:`d5:.5 f5:.5 a5:.5 f5:.5 d6:.75 c6:.25 a5:1 | c5:.5 e5:.5 g5:.5 e5:.5 c6:.75 bb5:.25 g5:1 | bb4:.5 d5:.5 f5:.5 d5:.5 bb5:.75 a5:.25 f5:1 | a5:.5 g5:.25 e5:.25 c#5:.5 e5:.5 a5:1 r:.5 a5:.5 |
   d6:.75 a5:.75 f5:.5 a5:.75 d6:.75 f6:.5 | d6:.75 bb5:.75 g5:.5 bb5:.75 d6:.75 bb5:.5 | c#6:.75 a5:.75 e5:.5 g5:.5 a5:.5 bb5:.5 c#6:.5 | d6:1 a5:.5 a5:.5 d6:1 r:1`},
 E:{k:'D',big:1,ch:'Dm C Bb A7 Dm Gm A7 Dm',m:`d6:.75 d6:.25 c6:.5 a5:.5 f5:.5 a5:.5 d6:1 | c6:.75 c6:.25 bb5:.5 g5:.5 e5:.5 g5:.5 c6:1 | bb5:.75 bb5:.25 a5:.5 f5:.5 d5:.5 f5:.5 bb5:1 | a5:.75 a5:.25 g5:.5 e5:.5 c#5:.5 e5:.5 a5:1 |
   d6:.75 d6:.25 c6:.5 a5:.5 f5:.5 a5:.5 d6:1 | bb5:.75 bb5:.25 a5:.5 g5:.5 d5:.5 g5:.5 bb5:1 | a5:.5 c#6:.5 e6:.5 c#6:.5 a5:.5 g5:.5 e5:.5 c#5:.5 | d5:.5 f5:.5 a5:.5 f5:.5 d6:1 r:1`},
 P:{k:'P',ch:'Bb C Dm Dm Bb C A7 A7',m:`f5:1 d5:.5 f5:.5 bb5:1 a5:1 | g5:1.5 e5:.5 g5:2 | a5:1 f5:.5 a5:.5 d6:1 c6:1 | a5:3 r:1 | d5:1 f5:.5 d5:.5 bb5:1 a5:1 | g5:1.5 a5:.5 c6:2 | c#6:1 a5:.5 g5:.5 e5:1 g5:1 | a5:3 r:1`},
 O:{k:'O',ch:'Dm Gm A7 Dm',m:`d6:.75 a5:.75 f5:.5 a5:.75 d6:.75 f6:.5 | d6:.75 bb5:.75 g5:.5 bb5:.75 d6:.75 bb5:.5 | c#6:.5 a5:.5 e5:.5 g5:.5 a5:2 | d6:1 r:3`}},
 ly:[['Ёлка в центре, дым столбом,','Все шестёрки в хороводе,','Дед Мороз трясёт мешком,','Он сегодня на заводе.'],
  ['Дым из шин летит в сугроб,','Снеговик просил потише,','Бабка крикнула: «Ещё б!»','И салют шатает крыши.'],
  ['Крутим, крутим Новый год,','Кто не падал, упадёт,','Мандарин стучит в капот,','Ручником встречай народ!'],
  ['Десять! Девять!','Шесть! Пять!','Три! Два!','Ручник!'],
  ['С Новым годом, кто застрял,','С Новым годом, кто толкает,','Кто доехал, тот устал,','Кто поёт, тот подпевает.'],
  ['Эй! Эй! Держим круг!','Ёлка, не падай!','Эй! Эй! Ещё круг!','Дедушка, рядом!']],
 form:p=>[['I','pno'],['V','vox',0,p%2],['U','saw',0,3],['D','saw',0,2],['E','saw',1,5],['P','pno',0,4],['V','vox',0,1-p%2],['U','saw',0,3],['D','saw',1,2],['E','saw',1,5],['O','saw',1]],
 loop:p=>[['U','saw',0,3],['D','saw',0,2],['E','saw',1,5],['V','vox',0,p%2],['U','saw',0,3],['D','saw',1,2],['P','pno',0,4],['E','saw',1,5]]}];
const ALL=[...TR,...NY,...RV];
// «Ёлка» уходит в дрифт: тот же темп, но удар вдвое реже; кото, ковбелл и низкий бас. Мелодия своя, в японской пентатонике от ре (ре ми фа ля си-бемоль), в G возвращается тема ёлки
const YL=RV[1],XT=[{...YL,id:'ny_drift',name:'«Ёлка на ручнике» (дрифт)',seed:131,sec:{...YL.sec,
 X:{k:'X',st:'drift',ch:'Dm Dm',m:`d6:.5 bb5:.5 a5:.5 f5:.5 e5:.5 d5:.5 bb4:.5 a4:.5 | d4:2 r:2`},
 K:{k:'K',st:'drift',ch:'Dm Dm Bb A7',m:`d5:.75 a5:.25 r:.5 bb5:.5 a5:.5 f5:.5 e5:1 | f5:.5 e5:.5 d5:.5 a4:.5 r:.5 d5:.5 d5:1 | d5:.75 bb5:.25 r:.5 d6:.5 bb5:.5 a5:.5 f5:1 | e5:.5 e5:.25 f5:.25 e5:.5 d5:.5 a4:1 r:1`},
 A:{k:'A',st:'drift',ch:'Dm Dm Bb A7 Dm Dm Gm A7',m:`d5:.75 a5:.25 r:.5 bb5:.5 a5:.5 f5:.5 e5:1 | f5:.5 e5:.5 d5:.5 a4:.5 r:.5 d5:.5 d5:1 | d5:.75 bb5:.25 r:.5 d6:.5 bb5:.5 a5:.5 f5:1 | e5:.5 e5:.25 f5:.25 e5:.5 d5:.5 a4:1 r:1 |
   d5:.75 a5:.25 r:.5 bb5:.5 a5:.5 d6:.5 a5:1 | f5:.5 a5:.5 f5:.5 e5:.5 r:.5 d5:.5 d5:1 | bb5:.5 a5:.5 bb5:.5 d6:.5 r:.5 bb5:.5 g5:1 | a5:.25 a5:.25 a5:.5 bb5:.5 a5:.5 e5:1 r:1`},
 B:{k:'B',st:'drift',ch:'Dm Bb Gm A7 Dm Bb Gm A7',m:`d6:.5 d6:.5 r:.5 a5:.5 d6:.5 e6:.5 f6:1 | f6:.5 e6:.5 r:.5 d6:.5 bb5:1 d6:1 | bb5:.5 bb5:.5 r:.5 g5:.5 bb5:.5 d6:.5 g6:1 | e6:.5 e6:.5 r:.5 a5:.5 e6:1 r:1 |
   d6:.5 d6:.5 r:.5 a5:.5 d6:.5 e6:.5 f6:1 | f6:.5 e6:.5 r:.5 d6:.5 bb5:1 f6:1 | d6:.5 bb5:.5 r:.5 g5:.5 bb5:.5 d6:.5 bb5:1 | a5:.5 bb5:.5 a5:.5 e5:.5 a5:1 r:1`},
 G:{k:'G',st:'drift',ch:'Dm C Bb A7 Dm C Bb A7',m:YL.sec.I.m+' | '+YL.sec.I.m},
 Z:{k:'Z',st:'drift',ch:'Dm Dm',m:`d5:.75 a5:.25 r:.5 bb5:.5 a5:.5 f5:.5 e5:1 | d5:1 r:3`}},
 form:p=>[['I','pno'],['V','vox',0,p%2],['U','saw',0,3],['D','saw',0,2],['E','saw',1,5],['X','koto'],['K','koto'],['A','koto'],['B','cow'],['A','koto',1],['G','cow'],['B','cow'],['Z','koto']],
 // на площади: переход и круг без возврата к рейву
 loop:p=>[...(p?[]:[['X','koto'],['K','koto']]),['A','koto'],['B','cow'],['A','koto',1],['G','cow'],['B','cow']]}];

// вторая проба: обрыв, голый звонкий рисунок, потом тяжёлый бит. Рисунок свой, лад ре ми-бемоль соль ля си-бемоль
XT.push({id:'ny_tokyo',name:'«Ёлка боком»',bpm:122,beats:4,key:2,sc:[2,3,7,9,10],seed:151,style:'tokyo',top:6200,yell:['hey','hey'],sec:{
 N:{k:'N',ch:'Dm C A7',m:YL.sec.I.m.split('|').slice(0,2).join('|')+'| a5:.5 r:3.5'},
 A:{k:'A',ch:'Dm Dm',m:`d6:.75 d6:.5 a5:.5 bb5:.5 a5:.75 g5:.5 a5:.5 | d6:.75 d6:.5 a5:.5 bb5:.5 d6:.5 r:.25 eb6:.5 d6:.5`},
 B:{k:'B',ch:'Dm Eb',m:`d6:.75 d6:.5 a5:.5 bb5:.5 a5:.75 g5:.5 a5:.5 | eb6:.75 eb6:.5 d6:.5 bb5:.5 a5:.25 a5:.25 r:1.25`},
 C:{k:'C',ch:'Dm Dm Dm Eb Dm Dm Dm Eb',m:`d6:.75 d6:.5 a5:.5 bb5:.5 a5:.75 g5:.5 a5:.5 | d6:.75 d6:.5 a5:.5 bb5:.5 d6:.5 r:.25 eb6:.5 d6:.5 | d6:.75 d6:.5 a5:.5 bb5:.5 a5:.75 g5:.5 a5:.5 | eb6:.75 eb6:.5 d6:.5 bb5:.5 a5:.25 a5:.25 r:1.25 | d6:.75 d6:.5 a5:.5 bb5:.5 a5:.75 g5:.5 a5:.5 | d6:.75 d6:.5 a5:.5 bb5:.5 d6:.5 r:.25 eb6:.5 d6:.5 | d6:.75 d6:.5 a5:.5 bb5:.5 a5:.75 g5:.5 a5:.5 | eb6:.75 eb6:.5 d6:.5 bb5:.5 a5:.25 a5:.25 r:1.25`},
 D:{k:'D',ch:'Dm C Bb A7 Dm C Bb A7',m:YL.sec.I.m+' | '+YL.sec.I.m}},
 form:p=>[['A','tok'],['B','tok'],['C','tok'],['D','horn']],
 // на площади: вступление «Ёлки», обрыв с подъездом баса, удар и дальше по кругу
 loop:p=>[...(p?[]:[['N','pno']]),['C','tok'],['D','horn'],['A','tok'],['B','tok'],['C','cow'],['D','horn']]});
ALL.push(XT[1]);

// партитура: раскладывает трек на события [время, инструмент, нота|аккорд, длина, сила]
function compile(tr,pass,shift=0,form=tr.form){const R=rng(tr.seed*1009+pass*97),s=60/tr.bpm,N=tr.beats,ev=[],cue=[],sec=[],mel=[];let b0=0,prev=null;
  const sh=n=>Array.isArray(n)?n.map(x=>x+shift):n+shift;
  const add=(b,n,k,d,v,x,j=.005)=>ev.push({t:Math.max(0,b*s+(R()-.5)*2*j),n,k:DR.has(n)?0:sh(k),d:d*s,v:v*(.92+R()*.16),x});
  const roll=(b,len,v0,v1,st=.25)=>{for(let k=0;k*st<len-1e-6;k++)add(b+k*st,'snare',0,.2,v0+(v1-v0)*k*st/len,0,.003)};
  const S={
   oom(b,i,c,n,V,sc,f){const r=bassOf(c.r),q=r+7>45?r-5:r+7;
     if(sc.soft){add(b,'bass',r,1.9,.8);add(b+2,'bass',q,1.9,.65);add(b,'chord',V,3.9,.42);for(let k=0;k<8;k++)add(b+k*.5,'pluck',V[[0,1,2,1][k%4]]+(k>3?12:0),.5,.3);add(b+3,'hat',0,.1,.25);add(b+3.5,'hat',0,.1,.3);return}
     add(b,'bass',r,.85,.95);const w=R()<.45&&n.r!==c.r;add(b+2,'bass',q,.85,.8);if(w)add(b+3.5,'bass',step(bassOf(n.r),tr.sc,R()<.5||bassOf(n.r)<35?1:-1),.45,.7);
     for(const k of[1,3]){add(b+k,'chord',V,.36,k===1?.6:.68);V.forEach((m,j)=>add(b+k+j*.022,'pluck',m,.3,.26))}
     add(b,'kick',0,.2,.55);add(b+2,'kick',0,.2,.45);add(b+1,'brush',0,.2,.6);add(b+3,'brush',0,.2,.7);for(let k=.5;k<4;k++)add(b+k,'hat',0,.1,.2);
     if(i%4===3)for(let k=0;k<3;k++)add(b+3.25+k*.25,'brush',0,.1,.3+k*.12)},
   waltz(b,i,c,n,V){const r=bassOf(c.r),q=r+7>45?r-5:r+7;add(b,'bass',i%2?q:r,.95,.95);if(i%4===3)add(b+2,'bass',step(bassOf(n.r),tr.sc,bassOf(n.r)>38?-1:1),.8,.6);
     for(const k of[1,2]){add(b+k+.02,'chord',V,k===1?.45:.36,k===1?.6:.5);V.forEach((m,j)=>add(b+k+.02+j*.03,'pluck',m,.3,.22))}
     add(b,'kick',0,.2,.5);add(b+1,'brush',0,.1,.42);add(b+2,'brush',0,.1,.5);if(i%4===3)add(b+2.5,'brush',0,.1,.35);add(b,'hat',0,.1,.2)},
   dance(b,i,c,n,V,sc){const r=bassOf(c.r),J=.002;
     if(sc.build){const q=(i%4)/4;add(b,'organ',V,3.9,.5);for(let k=0;k<4;k++)if(i<2)add(b+k,'kick',0,.2,.7,0,J);roll(b,i===3?2.5:4,.18+q*.5,.3+q*.5,i<2?.5:.25);if(i===3){add(b+3,'clap',0,.2,.8);add(b+3.5,'clap',0,.2,.9)}else add(b,'sbass',r,3.8,.45);return}
     if(!sc.lite||i>1)for(let k=0;k<4;k++)add(b+k,'kick',0,.2,1,0,J);for(let k=0;k<4;k++){add(b+k+.5,'ohat',0,.2,.42,0,J);add(b+k+.25,'hat',0,.1,.2,0,J);add(b+k+.75,'hat',0,.1,.24,0,J)}
     if(sc.lite){add(b,'organ',V,3.9,.42);if(i===3)roll(b+2,2,.2,.6);return}
     add(b+1,'clap',0,.2,.75,0,J);add(b+3,'clap',0,.2,.8,0,J);
     for(let k=0;k<4;k++){add(b+k+.5,'sbass',r+(k===3?12:0),.4,.95,0,J);if(k%2)add(b+k+.25,'sbass',r,.2,.6,0,J)}
     for(const k of[0,.75,1.5,2.5,3.25])add(b+k,'organ',V,.3,.62,0,J);if(i%8===7)roll(b+3,1,.3,.65)},
   chase(b,i,c,n,V){const r=bassOf(c.r),J=.003;for(let k=0;k<8;k++)add(b+k*.5,'bass',k%4===2?r+12:k%4===3?r+7:r,.42,.85,0,J);
     add(b,'kick',0,.2,.95,0,J);add(b+1.5,'kick',0,.2,.6,0,J);add(b+2,'kick',0,.2,.9,0,J);add(b+1,'snare',0,.2,.75,0,J);add(b+3,'snare',0,.2,.8,0,J);
     for(let k=0;k<16;k++)if(k%4)add(b+k*.25,'snare',0,.1,.1+.06*(k%2),0,J);for(let k=0;k<4;k++)add(b+k+.5,'hat',0,.1,.4,0,J);
     if(i%2)for(const k of[2,3,3.5])add(b+k,'brass',V,.28,.8);else{add(b,'brass',V,.3,.95);add(b+1.5,'brass',V,.22,.65)}
     if(i%4===3)roll(b+2,2,.25,.85,.125);if(i%8===0)add(b,'crash',0,1,.5)},
   // полька-диско: бас и аккорд через восьмую, бочка ровно, бубенцы сверху
   polka(b,i,c,n,V,sc,z){const r=bassOf(c.r),q=r+7>45?r-5:r+7,J=.002;for(let k=0;k<8;k++)add(b+k*.5,'sleigh',0,.2,k%2?.5:.85,0,J);
     if(sc.end&&i===3){for(const k of[0,1,2]){add(b+k,'kick',0,.2,1,0,J);add(b+k,'chord',V,.3,.8);add(b+k,'bass',r,.4,.95)}add(b+2,'crash',0,1,.5);return}
     if(!i&&!sc.lite)add(b,'crash',0,1,.45);if(!sc.lite||i>1)for(let k=0;k<4;k++)add(b+k,'kick',0,.2,.95,0,J);
     for(let k=0;k<4;k++){add(b+k,'sbass',k%2?q:r,.36,.8,0,J);add(b+k+.5,'chord',V,.22,.85,0,J);add(b+k+.5,'ohat',0,.2,.3,0,J);if(!sc.lite)V.forEach((m,j)=>add(b+k+.5+j*.015,'pluck',m+12,.2,.24))}
     if(!sc.lite){add(b+1,'clap',0,.2,.7,0,J);add(b+3,'clap',0,.2,.75,0,J)}if(i%4===3)roll(b+3,1,.25,.6)},
   // тихая: органный ковёр, перебор, щётка
   cosy(b,i,c,n,V){const r=bassOf(c.r),q=r+7>45?r-5:r+7;add(b,'bass',r,1.8,.85);add(b+2,'bass',q,1.3,.65);if(n.r!==c.r)add(b+3.5,'bass',step(bassOf(n.r),tr.sc,bassOf(n.r)>38?-1:1),.45,.5);
     add(b,'organ',V,3.9,.42);for(let k=0;k<8;k++)add(b+k*.5,'pluck',V[[0,1,2,1][k%4]]+(k>3?12:0),.55,k%4?.3:.36);
     add(b,'kick',0,.2,.42);add(b+2,'kick',0,.2,.3);add(b+1,'brush',0,.2,.5);add(b+3,'brush',0,.2,.55);for(const k of[1,3])add(b+k,'sleigh',0,.2,.42);for(let k=.5;k<4;k++)add(b+k,'hat',0,.1,.15)},
   // рейв: прямая бочка, бас и «донк» между ударами, стабы 3-3-3-3-2-2; I вступление, V куплет, U подъём, D сброс, P пианино, O конец
   rave(b,i,c,n,V,sc,L){const r=bassOf(c.r),J=.001,z=i===L-1,q=sc.k,[y1,y2]=tr.yell,kk=(v,L=[0,1,2,3])=>{for(const k of L)add(b+k,'rkick',0,.3,v,0,J)},cp=v=>{add(b+1,'rclap',0,.2,v,0,J);add(b+3,'rclap',0,.2,v,0,J)},
       hh=v=>{for(let k=0;k<4;k++){add(b+k+.5,'ohat',0,.2,v*1.9,0,J);add(b+k+.25,'hat',0,.1,v*.9,0,J);add(b+k+.75,'hat',0,.1,v*1.1,0,J)}},
       ob=v=>{for(let k=0;k<4;k++){add(b+k+.5,'obass',r+(k===3?12:0),.42,v,0,J);if(k%2)add(b+k+.75,'obass',r+12,.2,v*.6,0,J)}},rev=()=>add(b+4-.9/s,'rev',0,1,.8,0,0),yell=v=>{add(b+3,y1,0,.3,v,0,J);add(b+3.5,y2,0,.3,v,0,J)};
     if(tr.xmas&&q!=='U'&&q!=='V')for(let k=0;k<8;k++)add(b+k*.5,'sleigh',0,.2,k%2?.75:.5,0,J);
     if(q==='I'){if(i)hh(.5);for(const k of[0,.75,1.5,2.5,3.25])add(b+k,'pno',V,.35,.6,0,J);if(i>1&&!z){kk(.85);ob(.7)}if(z){kk(.85,[0,1]);roll(b+2,2,.2,.75,.25);rev();yell(.8)}}
     if(q==='V'){if(!i)add(b,'crash',0,1,.55);kk(.95);ob(.85);hh(.7);if(i>3)cp(.7);if(i%2)for(const k of[2,2.75,3.25])add(b+k,'pno',V.map(m=>m+12),.3,.7,0,J);if(i%4===3)add(b+3.5,y2,0,.3,.6,0,J);if(z)rev()}
     if(q==='U'){if(!i)add(b,'rise',0,14,.9,0,0);add(b,'saw',V,z?1.4:3.9,.34+i*.05,0,J);
       if(i<2)kk(.9);else if(!z)kk(.9,[0,.5,1,1.5,2,2.5,3,3.5]);else kk(.95,[0,.25,.5,.75,1,1.25]);roll(b,z?1.5:4,.16+i*.17,.3+i*.17,[.5,.5,.25,.125][i]);if(z){rev();yell(1.1)}else if(i)cp(.5)}
     if(q==='D'){if(!i){add(b,'imp',0,1,1,0,J);add(b,'crash',0,1,.8,0,J)}else if(i===4)add(b,'crash',0,1,.6,0,J);kk(1.05,z?[0,1,2,2.5,3,3.25,3.5,3.75]:undefined);ob(1);hh(.9);cp(1);
       for(const k of[0,.75,1.5,2.25,3,3.5])add(b+k,'stab',V,.2,k?.75:.95,0,J);if(sc.big)for(let k=0;k<4;k++){add(b+k+.5,'donk',r+24+(k===3?12:0),.2,.9,0,J);if(k===1)add(b+k+.75,'donk',r+31,.15,.6,0,J)}
       if(i%2)yell(sc.big?1:.75);if(sc.big&&!(i%2))for(const k of[1,3])add(b+k+.5,'op',0,.3,.5,0,J);if(z)roll(b+2,2,.25,.7,.25)}
     if(q==='P'){if(!i)add(b,'imp',0,1,.7,0,J);for(const k of[0,.75,1.5,2.5,3.25])add(b+k,'pno',V,.5,k?.62:.8,0,J);add(b,'obass',r,1.6,.6,0,J);add(b+2,'obass',r,1.4,.5,0,J);add(b,'saw',V,3.8,.2,0,J);
       if(i>3&&!z){kk(.9);cp(.8);hh(.7)}else if(i>1)hh(.45);if(z){kk(.9,[0,1]);roll(b+1,2.5,.2,.85,.25);add(b,'rise',0,3.8,.8,0,0);rev()}}
     if(q==='O'){if(z){kk(1,[0]);add(b,'imp',0,1,1,0,J);add(b,'crash',0,1,.9,0,J);add(b,'stab',V,.5,1,0,J);add(b,'obass',r,1.2,1,0,J);return}kk(1);ob(1);hh(.8);cp(.9);for(const k of[0,.75,1.5,2.25,3,3.5])add(b+k,'stab',V,.2,.75,0,J);if(i===2)yell(1)}},
   // голый звон, потом бочка с хлопком на 2 и 4, рваный низкий бас и медные удары; каждый четвёртый такт бит обрывается
   tokyo(b,i,c,n,V,sc,L){const r=bassOf(c.r),J=.0015,z=i===L-1,q=sc.k,kk=(L,v=1)=>{for(const k of L)add(b+k,'boom',0,.3,v,0,J)},cp=(k,v=1)=>{add(b+k,'rclap',0,.2,v*1.3,0,J);add(b+k,'snare',0,.2,v*1.3,0,J)},bs=(L)=>{for(const[k,d,m,v]of L)add(b+k,'growl',r+m,d,v||1,0,J)};
     if(q==='A'){for(let k=0;k<4;k++)add(b+k+.5,'hat',0,.1,.4,0,J);if(z)add(b+3.5,'hey',0,.3,.9,0,J);return}
     if(q==='N'){if(!z){for(const k of[0,.75,1.5,2.5,3.25])add(b+k,'pno',V,.35,.7,0,J);for(let k=0;k<4;k++){add(b+k,'sleigh',0,.2,.5,0,J);add(b+k+.5,'hat',0,.1,.5,0,J)}for(const k of i?[0,1,2,3,3.5]:[0,2])add(b+k,'taiko',0,.4,.8+k*.08,0,J);return}
       add(b,'pno',V,.3,.9,0,J);add(b,'boom',0,.3,1,0,J);add(b+1,'glide',r-3,2.92,1,0,J);add(b+3.5,'hey',0,.3,1,0,J);add(b+4-.9/s,'rev',0,1,.7,0,0);return}
     if(q==='B'){for(let k=0;k<8;k++)add(b+k*.5,'hat',0,.1,k%2?.7:.5,0,J);if(!i){for(const k of[0,1.75,2.5])add(b+k,'taiko',0,.4,k?.8:1.1,0,J);cp(3,.6)}else{for(const k of[0,.75,1.5,2])add(b+k,'taiko',0,.4,1,0,J);add(b+2.75,'hey',0,.3,1.1,0,J);add(b+4-.9/s,'rev',0,1,.8,0,0)}return}
     if(!i){add(b,'imp',0,1,1,0,J);add(b,'crash',0,1,.9,0,J)}
     const br=i%4===3;kk(br?[0,.75,1.75]:i%2?[0,.75,2.25,2.75]:[0,1.75,2.5]);cp(1);if(!br)cp(3);else{add(b+3,'hey',0,.3,1.1,0,J);for(const k of[2.5,2.75,3.5,3.75])add(b+k,'taiko',0,.4,.8+k*.08,0,J)}
     bs(br?[[0,.6,0],[.75,.5,0],[1.75,.5,12,.8]]:i%2?[[0,.6,0],[.75,.9,0],[2.25,.4,0],[2.75,.9,q==='C'?1:0]]:[[0,1.4,0],[1.75,.5,0],[2.5,1.2,0]]);
     for(let k=0;k<16;k++)if(!br||k<9)add(b+k*.25,'hat',0,.1,k%4===0?.75:k%2?.28:.5,0,J);if(!br)add(b+3.5,'ohat',0,.2,.5,0,J);
     for(let k=0;k<4;k++)add(b+k+.5,'sleigh',0,.2,.4,0,J);
     if(q==='C'){if(!(i%2)){add(b,'horn',V[0]-12,.35,1);add(b,'horn',V[0],.35,.8);add(b+1.5,'horn',V[0]-12,.2,.8)}else if(!br)add(b+3,'horn',V[0]-12,.7,.9);if(i%4===1)add(b+3.5,'op',0,.3,.7,0,J)}
     else{const P=[[0,74],[.75,74],[1.25,69],[1.75,70],[2.25,69],[3,67],[3.5,69]];for(const[k,m]of P)add(b+k,'tok',c.v.some(x=>x%12===1)&&m===70?69:m,.3,.75,0,J)}},
   // дрифт: удар на третью долю, тарелочки с дробью, бас 808 с подъездом. X визг и тишина, K вступление кото, A тема, B ковбелл и медь, G тема ёлки, Z конец
   drift(b,i,c,n,V,sc,L){const r=bassOf(c.r),J=.001,z=i===L-1,q=sc.k,e8=(k,m,d,v,x)=>add(b+k,'b808',m,d,v,x,J),kk=(L,v=1)=>{for(const k of L)add(b+k,'dkick',0,.3,v,0,J)};
     if(q==='X'){if(!i){add(b,'imp',0,1,1,0,J);add(b,'stab',V,.4,.9,0,J);add(b,'spool',0,4,.9,0,0)}else{add(b,'blow',0,1,.9,0,0);add(b+2,'taiko',0,.4,.8,0,J);add(b+3,'taiko',0,.4,.9,0,J);add(b+3.5,'taiko',0,.4,1,0,J)}return}
     if(q==='Z'){if(!i){kk([0,1.5]);e8(0,r,1.4,.9);e8(1.5,r,.9,.8);add(b+2,'rclap',0,.2,1,0,J)}else{kk([0]);add(b,'imp',0,1,1,0,J);add(b,'crash',0,1,.8,0,J);e8(0,r,2.6,1);add(b,'brass',V,.5,1)}return}
     for(let k=0;k<4;k++)add(b+k,'sleigh',0,.2,k%2?.55:.3,0,J);
     if(q==='K'){add(b,'taiko',0,.4,i?.7:1,0,J);add(b+2.5,'taiko',0,.4,.5,0,J);add(b,'organ',V,3.9,.4);for(let k=0;k<8;k++)add(b+k*.5,'hat',0,.1,k%2?.5:.35,0,J);if(i>1)add(b+2,'rclap',0,.2,.6,0,J);if(z){roll(b+2,2,.2,.7,.25);add(b+4-.9/s,'rev',0,1,.8,0,0)}return}
     if(!i){add(b,'imp',0,1,.9,0,J);add(b,'crash',0,1,.7,0,J)}
     kk(i%2?[0,.75,2.5]:[0,1.5,2.75]);e8(0,r,i%2?.7:1.4,1);if(i%2){e8(.75,r,1.2,.85);e8(2.5,r+7>45?r-5:r+7,1.3,.9,1)}else{e8(1.5,r,1.1,.85);e8(2.75,r+12,1.1,.8,-1)}
     add(b+2,'rclap',0,.2,1.05,0,J);add(b+2,'snare',0,.2,.6,0,J);
     for(let k=0;k<8;k++)add(b+k*.5,'hat',0,.1,k%2?.55:.85,0,J);add(b+1.75,'hat',0,.1,.5,0,J);if(i%2)for(let k=0;k<6;k++)add(b+3+k/6,'hat',0,.1,.35+k*.09,0,J);add(b+3.5,'ohat',0,.2,.5,0,J);
     add(b,'organ',V,3.9,q==='A'?.6:.7);
     if(q!=='A'){add(b,'brass',V,.35,1.2);add(b+1.5,'brass',V,.2,.9);if(i%2)add(b+3,'brass',V,.3,1.1)}else if(i%4===1)add(b+3,'hey',0,.3,.7,0,J);
     if(q==='G')for(const k of[.5,1,2.5,3.5])add(b+k,'koto',V[(k*2)%3]+12,.4,.4,0,J);
     if(i%4===3){add(b+3,'taiko',0,.4,.7,0,J);add(b+3.5,'taiko',0,.4,.9,0,J)}if(z)add(b+4-.9/s,'rev',0,1,.8,0,0)}};
  if(tr.style==='chase'&&!pass){roll(0,2,.2,.95,.125);add(1.5,'brass',voice(chord('A7').v),.4,.8);b0=2}
  for(const[id,lead,h,ly]of form(pass)){const sc=tr.sec[id],ch=sc.ch.split(' ').map(chord),M=sc.pm||(sc.pm=bars(sc.m));sec.push({id,t:b0*s,bars:ch.length});const vw=lead==='vox'&&tr.ly[ly].map(t=>t.toLowerCase().match(/[аяоёуюиыеэ]/g)),vk=[0,0,0,0];
    ch.forEach((c,i)=>{const b=b0+i*N,V=prev=voice(c.v,prev),n=ch[(i+1)%ch.length],up1=tr.style==='dance'?1.3:tr.style==='chase'?1.25:tr.style==='polka'?1.3:lead==='bell'?2.2:1;S[sc.st||tr.style](b,i,c,n,V,sc,ch.length);
      if(sc.beep&&i===3){add(b+1,'brass',[67,71],.3,.7);add(b+2,'brass',[67,71],.5,.8)}
      M[i].forEach((o,q)=>{if(!o.m)return;const at=b+o.b,acc=o.b===0?1:o.b%1?.8:.9,v=acc*(.84+cl((o.m-64)/60,0,.25))*(.92+.08*Math.sin(i/ch.length*6.28))*up1,L=o.d*(o.d>=2?.94:1);mel.push({t:at*s,m:o.m,d:o.d*s,sec:id,bar:i,b:o.b});
        // форшлаг и мордент только у гармони и только на заметных нотах
        if(lead==='acc'&&o.d>=1&&o.d<3&&R()<(pass?.4:.22)&&tr.style!=='chase'){const u=step(o.m,tr.sc,1);add(at,'acc',o.m,.13,v,1);add(at+.13,'acc',u,.12,v*.8,1);add(at+.25,'acc',o.m,L-.25,v*.95,1)}
        else if(vw){const l=i*4/ch.length|0;add(at,'vox',o.m,L,v,vw[l][vk[l]++],.002)}else add(at,lead,o.m,L,v,1,tr.style==='rave'?.001:.004);
        if(h)add(at+.01,lead==='pluck'?'pluck':lead==='lead'?'lead':lead==='brass'||lead==='saw'?lead:'acc',under(o.m,c),L*.95,v*.5);
        if(tr.style==='chase')add(at,'pluck',o.m+(o.m<74?12:0),o.d,v*.4);
        if(sc.twin)add(at,'bell',o.m+12,1.3,v*.5); // колокольчик октавой выше
        // ответ на долгую ноту: перебор другим инструментом
        if(o.d>=2&&tr.style!=='chase'&&tr.style!=='rave'&&!sc.build&&!sc.soft){const w=[...V,V[0]+12,V[1]+12],up=R()<.5,st=N===3?.5:tr.style==='dance'?.25:.5,k0=N===3?1:1;for(let k=0;k0+k*st<o.d-.01&&k<5;k++)add(at+k0+k*st,'pluck',w[up?k:4-k]+(lead==='pluck'?0:12),st*1.5,.3+.03*k)}})});
    if(ly!==undefined&&tr.ly)tr.ly[ly].forEach((text,k)=>{const nb=ch.length/4,a=[];for(let q=0;q<nb;q++)M[k*nb+q].forEach(o=>o.m&&a.push((b0+(k*nb+q)*N+o.b)*s));cue.push({t:(b0+k*nb*N)*s,kind:'lyric',text,dur:nb*N*s,times:a})});
    b0+=ch.length*N}
  ev.sort((a,b)=>a.t-b.t);return{id:tr.id,ev,cue,sec,mel,dur:b0*s,beat:s,N,top:tr.top||0,wide:tr.style==='rave'?.7:0}}

// заставка станции и тихая подложка под голос ведущего
function compileBreak(talk){const ev=[],a=(t,n,k,d,v)=>ev.push({t,n,k,d,v});
  [[0,67],[.16,72],[.32,76],[.56,74],[.72,79]].forEach(([t,m],i)=>{a(t,'pluck',m,.5,.8);a(t,'bell',m+12,.9,.35+.05*i)});a(.72,'organ',[60,64,67],1.1,.6);a(0,'bass',36,.5,.8);a(.72,'bass',43,.9,.8);a(1.05,'chord',[60,64,67],.12,.7);a(1.25,'chord',[62,65,71],.12,.7);a(1.5,'chord',[60,64,72],.5,.75);a(1.5,'bass',36,.5,.9);a(1.5,'brush',0,.1,.6);
  const s=.56,C=['C','Am','F','G7'],n=Math.max(1,Math.ceil(talk/(4*s)));let V=null;for(let i=0;i<n;i++){const c=chord(C[i%4]),b=2.3+i*4*s;V=voice(c.v,V);a(b,'organ',V,4*s*.98,.3);a(b,'bass',bassOf(c.r),1.2*s,.6);a(b+2.5*s,'bass',bassOf(c.r),.4*s,.45);[0,1,2,1,2,1].forEach((k,j)=>a(b+(j+1)*.5*s,'pluck',V[k]+12,.4,.2));for(let k=0;k<4;k++)a(b+(k+.5)*s,'hat',0,.1,.16);a(b+s,'brush',0,.1,.25);a(b+3*s,'brush',0,.1,.28)}
  ev.sort((x,y)=>x.t-y.t);return{id:'break',ev,cue:[{t:2.1,kind:'dj'}],sec:[{id:'J',t:0}],mel:[],dur:2.3+n*4*s,beat:s,N:4}}

// --- заготовки в памяти: струна (Карплус–Стронг), барабаны, шум
const DR=new Set(['kick','snare','brush','hat','ohat','clap','crash','sleigh','rkick','rclap','rev','imp','rise','ni','va','hey','op','dkick','boom','taiko','spool','blow']),BC=new Map();
function buffers(ctx){const sr=ctx.sampleRate;if(BC.has(sr))return BC.get(sr);const R=rng(99),w=()=>R()*2-1,mk=(sec,f)=>{const n=Math.ceil(sec*sr),b=ctx.createBuffer(1,n,sr),d=b.getChannelData(0);f(d,n);let p=0;for(let i=0;i<n;i++)p=Math.max(p,Math.abs(d[i]));if(p)for(let i=0;i<n;i++)d[i]*=Math.min(1,(n-i)/(sr*.01))/p;return b};
  const o={pl:[]};
  for(const m of[52,58,64,70,76,82,88]){const N=Math.round(sr/hz(m)-.5),b=mk(1.25,(d,n)=>{let a=0;const T=new Float32Array(N);for(let i=0;i<N;i++){a+=.62*(w()-a);T[i]=a}const h=Math.max(2,Math.round(N*.13)); // щипок ближе к подставке: гребёнка
      for(let i=0;i<N;i++)d[i]=T[i]-T[(i+N-h)%N];const k=Math.pow(.001,1/(hz(m)*(m>74?.75:1.15)));for(let i=N;i<n;i++)d[i]=k*.5*(d[i-N]+(i>N?d[i-N-1]:0))});o.pl.push({f:sr/(N+.5),b})}
  const E=(i,t)=>Math.exp(-i/(sr*t));
  o.kick=mk(.32,(d,n)=>{let p=0;for(let i=0;i<n;i++){p+=6.2832*(48+130*E(i,.022))/sr;d[i]=Math.sin(p)*E(i,.085)+w()*.25*E(i,.003)}});
  const hp=(d,n,f,k)=>{let l=0;for(let i=0;i<n;i++){const x=f(i);l+=k*(x-l);d[i]=x-l}};
  o.snare=mk(.26,(d,n)=>{hp(d,n,i=>w()*E(i,.055),.18);for(let i=0;i<n;i++)d[i]+=.55*Math.sin(6.2832*(185*i/sr+1.1*(1-E(i,.02))))*E(i,.04)});
  o.brush=mk(.18,(d,n)=>hp(d,n,i=>w()*E(i,.035)*Math.min(1,i/(sr*.006)),.3));
  o.hat=mk(.07,(d,n)=>hp(d,n,i=>w()*E(i,.013),.62));o.ohat=mk(.26,(d,n)=>hp(d,n,i=>w()*E(i,.07),.6));
  o.clap=mk(.24,(d,n)=>hp(d,n,i=>{const t=i/sr;let e=0;for(const q of[0,.011,.023])if(t>=q)e+=Math.exp(-(t-q)/(q>.02?.05:.005));return w()*e},.16));
  o.crash=mk(1.1,(d,n)=>hp(d,n,i=>w()*E(i,.3),.45));o.noise=mk(2.2,(d,n)=>{for(let i=0;i<n;i++)d[i]=w()});
  o.sleigh=mk(.32,(d,n)=>{for(let h=0;h<14;h++){const a=(R()*.022*sr)|0,f=6.2832*(3100+R()*5600)/sr,q=.03+R()*.055,v=.5+R()*.5,z=R()*6;for(let i=a;i<n;i++)d[i]+=v*Math.sin(f*(i-a)+z)*E(i-a,q)*Math.min(1,(i-a)/40)}for(let i=0;i<n;i++)d[i]+=w()*.5*E(i,.012)});
  // рейв-бочка: щелчок, быстрый спад тона, перегруженный хвост; гулкий хлопок, реверс, удар на сброс
  o.rkick=mk(.36,(d,n)=>{let p=0;for(let i=0;i<n;i++){const t=i/sr;p+=6.2832*(54+210*E(i,.014)+75*E(i,.05))/sr;d[i]=Math.tanh(5*Math.sin(p)*Math.min(1,Math.exp(-(t-.12)/.085)))*.62+w()*.8*E(i,.003)+Math.sin(6.2832*2600*t)*.7*E(i,.006)}});
  o.rclap=mk(.42,(d,n)=>{hp(d,n,i=>{const t=i/sr;let e=0;for(const q of[0,.009,.019,.028])if(t>=q)e+=Math.exp(-(t-q)/(q>.02?.045:.004));return w()*(e+.22*Math.exp(-t/.13))},.2)});
  o.rev=mk(.9,(d,n)=>{hp(d,n,i=>w()*Math.pow(i/n,2.6),.35)});o.imp=mk(1.3,(d,n)=>{let p=0,l=0;for(let i=0;i<n;i++){p+=6.2832*(34+60*E(i,.09))/sr;l+=.09*(w()-l);d[i]=Math.sin(p)*E(i,.32)+l*1.6*E(i,.22)}});
  // расстроенная пила: семь голосов сразу в памяти, на ноту уходит один источник
  o.sw=[45,52,59,66,73,80,87].map(m=>({f:hz(m),b:mk(2.1,(d,n)=>{for(const[c,g]of[[-21,.7],[-12,.8],[-5,.9],[0,1],[6,.9],[13,.8],[22,.7]]){const q=hz(m)*Math.pow(2,c/1200)/sr;let p=R();for(let i=0;i<n;i++){let x=2*p-1;if(p<q){const t=p/q;x-=t+t-t*t-1}else if(p>1-q){const t=(p-1)/q;x-=t*t+t+t+1}d[i]+=g*x;p+=q;if(p>=1)p-=1}}})}));
  // пианино из девяностых: затухающие гармоники, верх гаснет первым
  o.pn=[50,57,64,71,78,85].map(m=>({f:hz(m),b:mk(1.5,(d,n)=>{for(let h=1;h<15;h++){const f=hz(m)*h*Math.sqrt(1+.0004*h*h);if(f>9500)break;const k=Math.exp(-(1+.3*h)*(1+(m-50)*.02)/(.75*sr)),a=6.2832*f/sr,c=2*k*Math.cos(a),k2=k*k;let y1=0,y2=-Math.sin(a)/k*Math.pow(h,-.75)*(.45+Math.abs(Math.sin(h*.42)));for(let i=0;i<n;i++){const y=c*y1-k2*y2;y2=y1;y1=y;d[i]+=y}}for(let i=0;i<n;i++)d[i]=d[i]*Math.min(1,i/60)+w()*.35*E(i,.004)})}));
  // кричалка: толпа из девяти глоток через три форманты; seg: [время, F1, F2, F3, громкость, доля шума]
  const cry=(T,seg)=>mk(T,(d,n)=>{const V=[];for(let j=0;j<9;j++)V.push({f:(j%3?125:215)*(.88+R()*.26),p:R(),a:R()*.018*sr|0});const S=[[0,0],[0,0],[0,0]],at=(t,k)=>{let i=0;while(i<seg.length-2&&seg[i+1][0]<t)i++;const a=seg[i],b=seg[i+1],u=cl((t-a[0])/(b[0]-a[0]),0,1);return a[k]+(b[k]-a[k])*u};let C,lv,ns;
    for(let i=0;i<n;i++){const t=i/sr;if(!(i%64)){lv=at(t,4);ns=at(t,5);C=[1,2,3].map((k,j)=>{const f=at(t,k),r=Math.exp(-3.1416*[95,130,190][j]/sr);return[2*r*Math.cos(6.2832*f/sr),r*r,(1-r)*Math.sin(6.2832*f/sr)*[1,2,2.3][j]*Math.sqrt(f/500)]})}
      let x=0;for(const v of V)if(i>v.a){v.p+=v.f*(1.12-.3*t/T)/sr;if(v.p>=1)v.p-=1;x+=1-2*v.p}x=(x*(1-ns)+w()*5*ns)*lv;let y=0;for(let j=0;j<3;j++){const q=S[j],c=C[j],z=c[2]*x+c[0]*q[0]-c[1]*q[1];q[1]=q[0];q[0]=z;y+=j===1?-z:z}d[i]=y}});
  o.ni=cry(.24,[[0,260,1400,2500,0,0],[.02,260,1400,2500,.45,0],[.06,270,1600,2600,.5,0],[.08,320,2250,2950,1,.02],[.18,320,2250,2950,.9,.02],[.24,320,2200,2900,0,0]]);
  o.va=cry(.34,[[0,300,1000,2200,0,.4],[.03,320,1000,2200,.4,.35],[.055,620,1150,2400,1,.05],[.12,790,1280,2600,1,.03],[.24,760,1250,2550,.75,.05],[.34,700,1200,2500,0,.2]]);
  o.hey=cry(.32,[[0,520,1800,2600,0,1],[.02,520,1800,2600,.5,.9],[.05,540,1800,2600,1,.1],[.14,520,1900,2700,1,.03],[.22,340,2200,2900,.7,.04],[.32,300,2250,2950,0,.1]]);
  o.op=cry(.2,[[0,480,850,2400,0,.1],[.012,520,900,2450,1,.05],[.1,520,880,2450,.95,.04],[.13,420,750,2300,0,.1],[.2,420,750,2300,0,0]]);
  BC.set(sr,o);return o}
const WC=new WeakMap();
function waves(ctx){let o=WC.get(ctx);if(!o){const w=a=>ctx.createPeriodicWave(new Float32Array(a.length+1),new Float32Array([0,...a]));
  o={reed:w([1,.62,.7,.46,.42,.3,.27,.18,.15,.1,.08,.06,.04]),org:w([1,.75,.32,.42,0,.18,0,.2])};WC.set(ctx,o)}return o}

// --- оркестр одного трека
function Kit(ctx,dest,beat=.4,top=0){const B=buffers(ctx),W=waves(ctx),g=ctx.createGain(),ac=ctx.createGain(),al=ctx.createBiquadFilter(),lfo=ctx.createOscillator(),lg=ctx.createGain();
  if(top){let e=g;for(const q of[.54,1.31]){const l=ctx.createBiquadFilter();l.type='lowpass';l.frequency.value=top;l.Q.value=q;e.connect(l);e=l}e.connect(dest)}else g.connect(dest);al.type='lowpass';al.frequency.value=4200;ac.connect(al);al.connect(g);lfo.frequency.value=5.3;lg.gain.value=.09;lfo.connect(lg);lg.connect(ac.gain);lfo.start();
  const env=(t,v,a,d,r,to,sw=1)=>{const e=ctx.createGain(),p=e.gain;a=Math.min(a,d*.5);p.setValueAtTime(0,t);p.linearRampToValueAtTime(v,t+a);p.linearRampToValueAtTime(v*sw,t+Math.max(a+.001,d));p.linearRampToValueAtTime(0,t+d+r);e.connect(to);return e};
  const osc=(t,end,f,dt,to,ty)=>{const o=ctx.createOscillator();if(typeof ty==='string')o.type=ty;else o.setPeriodicWave(ty);o.frequency.value=f;o.detune.value=dt;o.connect(to);o.start(t);o.stop(end);return o};
  const smp=(t,b,v,rate=1,cut,to=g)=>{const s=ctx.createBufferSource(),e=ctx.createGain();s.buffer=b;s.playbackRate.value=rate;e.gain.setValueAtTime(v,t);if(cut){e.gain.setValueAtTime(v,t+cut);e.gain.linearRampToValueAtTime(0,t+cut+.09)}s.connect(e);e.connect(to);s.start(t);if(cut)s.stop(t+cut+.1)};
  const lp=(t,f0,f1,q,d,to)=>{const f=ctx.createBiquadFilter();f.type='lowpass';f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);f.connect(to);return f};
  const pl=(t,m,v,d)=>{const f=hz(m);let b=B.pl[0];for(const q of B.pl)if(Math.abs(Math.log(q.f/f))<Math.abs(Math.log(b.f/f)))b=q;smp(t,b.b,v*(v>.45?1.15:.5),f/b.f,Math.max(.12,d))};
  // качание: всё, что идёт через pump, приседает под бочку; эхо на три шестнадцатых для пилы, голоса и пианино
  let pu=null,ec=null;const pump=()=>{if(!pu){pu=ctx.createGain();pu.connect(g)}return pu},near=(L,f)=>L.reduce((a,q)=>Math.abs(Math.log(q.f/f))<Math.abs(Math.log(a.f/f))?q:a),
   echo=()=>{if(!ec){ec=ctx.createGain();const d=ctx.createDelay(1),f=ctx.createBiquadFilter(),b=ctx.createGain(),o=ctx.createGain();d.delayTime.value=.75*beat;f.type='bandpass';f.frequency.value=1700;f.Q.value=.5;b.gain.value=.36;o.gain.value=.3;ec.connect(d);d.connect(f);f.connect(b);b.connect(d);f.connect(o);o.connect(pump());ec.off=()=>{ec.disconnect();d.disconnect();b.disconnect()}}return ec};
  const FM={а:[760,1250],я:[700,1400],о:[520,900],ё:[520,1050],у:[340,720],ю:[340,950],и:[320,2200],ы:[360,1600],е:[480,1850],э:[560,1750]};
  const K={g,kill(){try{lfo.stop()}catch(e){}g.disconnect();if(ec)ec.off()},
   // гармонь: три язычка вразлив, мех чуть раздувает долгую ноту
   acc(t,m,d,v){const e=env(t,v*.125,.028,d*.97,.06,ac,d>.7?1.22:.95),f=hz(m);osc(t,t+d+.08,f,-9,e,W.reed);osc(t,t+d+.08,f,1,e,W.reed);osc(t,t+d+.08,f,12,e,W.reed)},
   chord(t,n,d,v){const e=env(t,v*.062,.016,d,.05,ac,.9);for(const m of n){osc(t,t+d+.07,hz(m),-6,e,W.reed);osc(t,t+d+.07,hz(m),7,e,W.reed)}},
   // балалайка: долгие ноты играет дробью
   pluck(t,m,d,v){if(d<.62||v<.45)return pl(t,m,v,d);const n=Math.round(d/.098);for(let i=0;i<n;i++)pl(t+i*d/n,m,v*(i?.42+.3*Math.sin(Math.PI*i/n)+(i%2?0:.07):1),.1)},
   bass(t,m,d,v){const e=env(t,v*.25,.012,d*.85,.07,g,.55);osc(t,t+d+.1,hz(m),0,e,'triangle');osc(t,t+d+.1,hz(m+12),3,e,'triangle')},
   sbass(t,m,d,v){const e=env(t,v*.3,.005,d*.8,.05,g,.8),f=lp(t,1500,320,5,Math.min(.2,d),e);osc(t,t+d+.07,hz(m),-5,f,'sawtooth');osc(t,t+d+.07,hz(m),6,f,'square')},
   lead(t,m,d,v){const e=env(t,v*.15,.01,d*.92,.09,g,.8),f=lp(t,5200,2400,2,.25,e);osc(t,t+d+.1,hz(m),-8,f,'sawtooth');osc(t,t+d+.1,hz(m),8,f,'sawtooth')},
   organ(t,n,d,v){const e=env(t,v*.085,.012,d,.05,g,.95);for(const m of n)osc(t,t+d+.07,hz(m),2,e,W.org)},
   brass(t,n,d,v){if(!Array.isArray(n))n=[n];const e=env(t,v*(n.length>1?.085:.13),.022,d,.06,g,.75),f=lp(t,700,3400,1.5,.06,e);for(const m of n){osc(t,t+d+.08,hz(m),-7,f,'sawtooth');osc(t,t+d+.08,hz(m),7,f,'sawtooth')}},
   bell(t,m,d,v){for(const[k,q]of[[1,1],[2.76,.35]]){const e=ctx.createGain();e.gain.setValueAtTime(v*.16*q,t);e.gain.exponentialRampToValueAtTime(.0005,t+d);e.connect(g);osc(t,t+d,hz(m)*k,0,e,'sine')}},
   // --- рейв
   rkick(t,m,d,v){smp(t,B.rkick,v*.46);const p=pump().gain;p.setTargetAtTime(.24,t,.004);p.setTargetAtTime(1,t+.07,.07)},
   saw(t,n,d,v){const one=!Array.isArray(n),e=env(t,v*(one?.84:.3),one?.004:.02,d*.9,.07,pump(),.82),f=lp(t,one?9500:3200,one?5200:2600,.8,.22,e);if(one){const s=ctx.createGain();s.gain.value=.5;e.connect(s);s.connect(echo())}
     for(const m of one?[n]:n){const b=near(B.sw,hz(m)),s=ctx.createBufferSource();s.buffer=b.b;s.playbackRate.value=hz(m)/b.f;s.connect(f);s.start(t);s.stop(t+d+.1)}},
   stab(t,n,d,v){const e=env(t,v*.5,.003,d,.09,pump(),.55),f=lp(t,7500,900,3,.2,e);for(const m of[n[0]-12,...n]){const b=near(B.sw,hz(m)),s=ctx.createBufferSource();s.buffer=b.b;s.playbackRate.value=hz(m)/b.f;s.connect(f);s.start(t);s.stop(t+d+.12)}},
   pno(t,n,d,v){const one=!Array.isArray(n),e=ctx.createGain();e.gain.value=v*(one?.72:.36);e.connect(pump());if(one)e.connect(echo());for(const m of one?[n]:n){const b=near(B.pn,hz(m));smp(t,b.b,1,hz(m)/b.f,Math.max(.12,d*.95),e)}if(one)smp(t,near(B.pn,hz(n-12)).b,.45,hz(n-12)/near(B.pn,hz(n-12)).f,Math.max(.12,d*.95),e)},
   obass(t,m,d,v){const e=env(t,v*.24,.004,d*.78,.04,pump(),.75),f=lp(t,5200,900,5,Math.min(.18,d),e);osc(t,t+d+.06,hz(m),-6,f,'sawtooth');osc(t,t+d+.06,hz(m+12),7,f,'square');{const u=ctx.createGain();u.gain.value=.25;u.connect(e);osc(t,t+d+.06,hz(m),0,u,'sine')}},
   donk(t,m,d,v){const e=env(t,v*.3,.002,.05,.13,pump(),.5),o=osc(t,t+.2,hz(m),0,e,'sine'),x=ctx.createGain();o.frequency.setValueAtTime(hz(m)*1.7,t);o.frequency.exponentialRampToValueAtTime(hz(m),t+.03);x.gain.setValueAtTime(hz(m)*5,t);x.gain.exponentialRampToValueAtTime(hz(m)*.3,t+.12);x.connect(o.frequency);osc(t,t+.2,hz(m)*1.5,0,x,'sine')},
   // голос куплета: пила октавой ниже через форманты гласной, поверх тонкий квадрат
   vox(t,m,d,v,ch){const F=FM[ch]||FM.а,e=env(t,v*1.25,.018,d*.86,.06,pump(),.85),f0=hz(m-12),s=ctx.createGain(),x=ctx.createGain();s.gain.value=.4;e.connect(s);s.connect(echo());for(const c of[-8,8]){const o=osc(t,t+d+.08,f0,c,x,'sawtooth');o.frequency.setValueAtTime(f0*.93,t);o.frequency.exponentialRampToValueAtTime(f0,t+.045)}
     for(const[q,Q,g]of[[F[0]*1.08,5,1],[F[1]*1.08,8,.8],[3000,7,.4]]){const b=ctx.createBiquadFilter(),k=ctx.createGain();b.type='bandpass';b.frequency.value=q;b.Q.value=Q;k.gain.value=g;x.connect(b);b.connect(k);k.connect(e)}
     osc(t,t+d+.08,hz(m),0,lp(t,2600,1500,1,.2,env(t,v*.05,.01,d*.86,.06,pump(),.8)),'square')},
   // --- дрифт: кото с подтяжкой, ковбелл, бас 808, большой барабан, турбина и сброс
   koto(t,m,d,v){const f=hz(m),e=ctx.createGain();e.gain.value=v*1.35;e.connect(g);e.connect(echo());{const u=ctx.createGain();u.gain.setValueAtTime(.0005,t);u.gain.linearRampToValueAtTime(.24,t+.006);u.gain.exponentialRampToValueAtTime(.0005,t+Math.max(.45,d*1.1));u.connect(e);const o=osc(t,t+Math.max(.45,d*1.1)+.02,f,0,u,'triangle');o.frequency.setValueAtTime(f*.944,t);o.frequency.exponentialRampToValueAtTime(f,t+.045)}for(const[k,q]of[[0,1],[12,.3]]){const b=near(B.pl,f*2**(k/12)),s=ctx.createBufferSource(),w=ctx.createGain(),R=f*2**(k/12)/b.f;s.buffer=b.b;s.playbackRate.setValueAtTime(R*.944,t);s.playbackRate.exponentialRampToValueAtTime(R,t+.045);w.gain.setValueAtTime(q,t);w.gain.setValueAtTime(q,t+Math.max(.3,d));w.gain.linearRampToValueAtTime(0,t+Math.max(.3,d)+.15);s.connect(w);w.connect(e);s.start(t);s.stop(t+Math.max(.3,d)+.2)}},
   cow(t,m,d,v){const f=hz(m-12),e=ctx.createGain(),b=ctx.createBiquadFilter();e.gain.setValueAtTime(v*.8,t);e.gain.exponentialRampToValueAtTime(v*.3,t+.08);e.gain.exponentialRampToValueAtTime(.0005,t+Math.max(.28,d*.9)+.1);b.type='bandpass';b.frequency.value=Math.min(3200,f*2.6);b.Q.value=.8;b.connect(e);e.connect(pump());e.connect(echo());osc(t,t+Math.max(.28,d*.9)+.12,f,0,b,'square');osc(t,t+Math.max(.28,d*.9)+.12,f*1.4983,0,lp(t,2400,900,1,.2,b),'square')},
   b808(t,m,d,v,x){const e=env(t,v*.25,.004,d*.85,.1,g,.7),w=ctx.createWaveShaper(),c=new Float32Array(257);for(let i=0;i<257;i++)c[i]=Math.tanh((i/128-1)*2.6);w.curve=c;w.connect(e);const o=osc(t,t+d+.12,hz(m),0,w,'sine');o.frequency.setValueAtTime(hz(m)*(x?2**(x*5/12):1.6),t);o.frequency.exponentialRampToValueAtTime(hz(m),t+(x?.16:.03))},
   // звонкий удар: металл и дерево, короткий, почти без хвоста
   tok(t,m,d,v){const f=hz(m),e=ctx.createGain();e.gain.value=v*1.05;e.connect(g);const w=ctx.createGain();w.gain.value=.35;e.connect(w);w.connect(echo());for(const[k,q,l]of[[1,1,.34],[2,.3,.2],[2.76,.42,.16],[5.4,.22,.07],[8.9,.08,.03]]){const a=ctx.createGain();a.gain.setValueAtTime(q*.6,t);a.gain.exponentialRampToValueAtTime(.0004,t+l*1.5);a.connect(e);osc(t,t+l*1.5,Math.min(f*k,9000),0,a,k===1?'triangle':'sine')}smp(t,B.hat,v*.05)},
   horn(t,m,d,v){const e=env(t,v*(m>72?.15:.34),.012,d*.9,.07,g,.75),f=lp(t,500,2600,1.2,.05,e);for(const c of[-9,0,8])osc(t,t+d+.1,hz(m),c,f,'sawtooth');osc(t,t+d+.1,hz(m-12),0,f,'square')},
   growl(t,m,d,v){const e=env(t,v*.25,.004,d*.8,.05,g,.8),w=ctx.createWaveShaper(),c=new Float32Array(257);for(let i=0;i<257;i++)c[i]=Math.tanh((i/128-1)*2.2)*.8;w.curve=c;w.connect(e);const f=lp(t,900,260,4,.18,w);osc(t,t+d+.08,hz(m),-5,f,'sawtooth');osc(t,t+d+.08,hz(m),6,f,'square');osc(t,t+d+.08,hz(m),0,w,'sine')},
   // подъезд баса: с октавы ниже к ноте, громкость и яркость растут, перед ударом тишина
   glide(t,m,d,v){const e=ctx.createGain(),p=e.gain;p.setValueAtTime(.001,t);p.exponentialRampToValueAtTime(v*.7,t+d*.92);p.linearRampToValueAtTime(0,t+d);e.connect(g);const f=lp(t,180,2200,4,d,e);for(const[k,c,y]of[[1,-6,'sawtooth'],[1,7,'square'],[.5,0,'triangle']]){const o=osc(t,t+d+.02,hz(m-12)*k,c,f,y);o.frequency.setValueAtTime(hz(m-12)*k,t+d*.25);o.frequency.exponentialRampToValueAtTime(hz(m)*k,t+d*.95)}},
   boom(t,m,d,v){smp(t,B.kick,v*.86,.88);smp(t,B.rkick,v*.24);const p=pump().gain;p.setTargetAtTime(.5,t,.004);p.setTargetAtTime(1,t+.08,.07)},
   dkick(t,m,d,v){smp(t,B.kick,v*.85);const p=pump().gain;p.setTargetAtTime(.45,t,.004);p.setTargetAtTime(1,t+.09,.08)},
   taiko(t,m,d,v){smp(t,B.kick,v*.75,.62);smp(t,B.snare,v*.12,.45)},
   spool(t,m,d,v){const e=ctx.createGain(),o=osc(t,t+d+.05,500,0,e,'triangle'),f=ctx.createBiquadFilter(),s=ctx.createBufferSource();e.gain.setValueAtTime(.0005,t);e.gain.exponentialRampToValueAtTime(.13*v,t+d);e.gain.linearRampToValueAtTime(0,t+d+.04);e.connect(g);o.frequency.exponentialRampToValueAtTime(3400,t+d);f.type='bandpass';f.Q.value=2;f.frequency.setValueAtTime(600,t);f.frequency.exponentialRampToValueAtTime(3600,t+d);s.buffer=B.noise;s.loop=true;s.connect(f);f.connect(e);s.start(t);s.stop(t+d+.05)},
   blow(t,m,d,v){const e=ctx.createGain(),f=ctx.createBiquadFilter(),s=ctx.createBufferSource(),l=ctx.createOscillator(),k=ctx.createGain();e.gain.setValueAtTime(.3*v,t);e.gain.exponentialRampToValueAtTime(.0005,t+.75);e.connect(g);l.type='square';l.frequency.setValueAtTime(26,t);l.frequency.linearRampToValueAtTime(13,t+.7);k.gain.value=.12*v;l.connect(k);k.connect(e.gain);f.type='bandpass';f.Q.value=1.2;f.frequency.setValueAtTime(3200,t);f.frequency.exponentialRampToValueAtTime(700,t+.7);s.buffer=B.noise;s.loop=true;s.connect(f);f.connect(e);l.start(t);l.stop(t+.8);s.start(t);s.stop(t+.8)},
   // подъём: шум и пила ползут вверх
   rise(t,m,d,v){const e=ctx.createGain(),p=e.gain,f=ctx.createBiquadFilter(),s=ctx.createBufferSource();p.setValueAtTime(.0005,t);p.exponentialRampToValueAtTime(.5*v,t+d);p.linearRampToValueAtTime(0,t+d+.03);e.connect(pump());f.type='bandpass';f.Q.value=1.1;f.frequency.setValueAtTime(350,t);f.frequency.exponentialRampToValueAtTime(7000,t+d);s.buffer=B.noise;s.loop=true;s.connect(f);f.connect(e);s.start(t);s.stop(t+d+.05);
     const g2=ctx.createGain();g2.gain.value=.25;g2.connect(e);const o=osc(t,t+d+.04,110,0,g2,'sawtooth');o.frequency.exponentialRampToValueAtTime(880,t+d)}};
  for(const[n,v]of[['kick',.62],['snare',.4],['brush',.26],['hat',.2],['ohat',.24],['clap',.36],['crash',.3],['sleigh',.17],['rclap',.85],['rev',.45],['imp',.6],['ni',.62],['va',.68],['hey',.68],['op',.5]])K[n]=(t,m,d,q)=>smp(t,B[n],v*q);return K}

// --- динамик в двери: приглушение разговором, полоса, лёгкий перегруз
function Speaker(ctx,dest){const inp=ctx.createGain(),cv=ctx.createBiquadFilter(),lp=ctx.createBiquadFilter(),air=ctx.createGain(),hp=ctx.createBiquadFilter(),pk=ctx.createBiquadFilter(),bx=ctx.createBiquadFilter(),cp=ctx.createDynamicsCompressor(),ws=ctx.createWaveShaper(),l2=ctx.createBiquadFilter(),out=ctx.createGain(),st=ctx.createGain(),n=ctx.createBufferSource(),nf=ctx.createBiquadFilter();
  inp.gain.value=.9;lp.type='lowpass';lp.frequency.value=12000;lp.Q.value=.4;hp.type='highpass';hp.frequency.value=165;hp.Q.value=.8;pk.type='peaking';pk.frequency.value=1750;pk.gain.value=3.5;pk.Q.value=.8;bx.type='highpass';bx.frequency.value=95;bx.Q.value=.6;
  cp.threshold.value=-20;cp.ratio.value=3.2;cp.attack.value=.006;cp.release.value=.18;const c=new Float32Array(1025);for(let i=0;i<1025;i++){const x=i/512-1;c[i]=Math.tanh(1.5*(x+.03*x*x))/1.2}ws.curve=c;ws.oversample='2x';l2.type='lowpass';l2.frequency.value=6400;l2.Q.value=.6;out.gain.value=.78;
  inp.connect(lp);cv.type='peaking';cv.frequency.value=1900;cv.Q.value=.6;cv.gain.value=0;lp.connect(cv);cv.connect(air);/* cv: место для голоса в середине, бас и бочка целы */air.connect(hp);hp.connect(pk);pk.connect(bx);bx.connect(cp);cp.connect(ws);ws.connect(l2);l2.connect(out);out.connect(dest);
  n.buffer=buffers(ctx).noise;n.loop=true;nf.type='bandpass';nf.frequency.value=2300;nf.Q.value=.5;st.gain.value=0;/* постоянных помех нет: компрессоры вытягивали их в шипение */n.connect(nf);nf.connect(st);st.connect(air);n.start();
  // шире для рейва и своих треков: 0 дверь Кочки, 1 колонки на площадке
  const wide=(k,now)=>{const t=ctx.currentTime;for(const[p,a,b]of[[hp.frequency,165,45],[bx.frequency,95,32],[l2.frequency,6400,14000],[pk.gain,3.5,1]]){const v=a*Math.pow(b/a,k);if(now)p.value=v;else p.setTargetAtTime(v,t,.12)}};
  return{inp,air,out,lp,wide,
   hiss(t,d=.4){const p=st.gain;p.cancelScheduledValues(t);p.setValueAtTime(0,t);p.linearRampToValueAtTime(.06,t+.03);p.setValueAtTime(.04,t+d*.5);p.linearRampToValueAtTime(.06,t+d*.7);p.linearRampToValueAtTime(0,t+d);
     const o=ctx.createOscillator(),e=ctx.createGain();o.frequency.setValueAtTime(2600,t);o.frequency.exponentialRampToValueAtTime(420,t+d*.55);o.frequency.exponentialRampToValueAtTime(1500,t+d);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(.045,t+.05);e.gain.linearRampToValueAtTime(0,t+d);o.connect(e);e.connect(air);o.start(t);o.stop(t+d)},
   duck(q){const t=ctx.currentTime,k=q?.2:.4;inp.gain.setTargetAtTime(q?q[0]:.9,t,k);lp.frequency.setTargetAtTime(q?q[1]:12000,t,k);cv.gain.setTargetAtTime(q&&q[2]||0,t,k)}}}

// мягкий потолок: до 0.6 без изменений, дальше плавно к 0.95
function Soft(ctx,dest){const a=ctx.createGain(),w=ctx.createWaveShaper(),c=new Float32Array(2049);a.gain.value=.25;for(let i=0;i<2049;i++){const x=(i/1024-1)*4,m=Math.abs(x);c[i]=Math.sign(x)*(m<.6?m:.6+.35*Math.tanh((m-.6)/.35))}w.curve=c;a.connect(w);w.connect(dest);return a}
// --- звуки улицы, мимо радио
function Fx(ctx,to0){const out=Soft(ctx,to0);const B=buffers(ctx),r=(a,b)=>a+Math.random()*(b-a);let sir=null;
  const G=(t,pts,to=out)=>{const e=ctx.createGain(),p=e.gain;p.setValueAtTime(0,t);for(const[dt,v]of pts)v>0||!dt?p.linearRampToValueAtTime(v,t+dt):p.linearRampToValueAtTime(0,t+dt);e.connect(to);return e};
  const D=(t,v,d,to=out)=>{const e=ctx.createGain();e.gain.setValueAtTime(.0001,t);e.gain.exponentialRampToValueAtTime(Math.max(.0002,v),t+.003);e.gain.exponentialRampToValueAtTime(.0001,t+d);e.connect(to);return e};
  const F=(ty,f,q,to)=>{const b=ctx.createBiquadFilter();b.type=ty;b.frequency.value=f;b.Q.value=q;b.connect(to);return b};
  const O=(t,d,f,to,ty='sine')=>{const o=ctx.createOscillator();o.type=ty;o.frequency.setValueAtTime(f,t);o.connect(to);o.start(t);o.stop(t+d);return o};
  const Z=(t,d,to)=>{const s=ctx.createBufferSource();s.buffer=B.noise;s.loop=true;s.connect(to);s.start(t,r(0,2));s.stop(t+d)};
  const X={
   bark(t,k){const n=k||1+(Math.random()*2|0),p=r(.85,1.2);for(let i=0;i<n;i++){const a=t+i*r(.24,.3),q=p*r(.95,1.06),e=G(a,[[.012,.5],[.07,.42],[.15,0]]),o=O(a,.17,300*q,F('bandpass',820*q,1.3,e),'sawtooth');o.connect(F('bandpass',1750*q,2.2,e));o.connect(F('lowpass',500,.7,G(a,[[.01,.16],[.12,0]])));
      o.frequency.exponentialRampToValueAtTime(560*q,a+.035);o.frequency.exponentialRampToValueAtTime(230*q,a+.16);Z(a,.14,F('bandpass',1500*q,1,G(a,[[.006,.3],[.05,.1],[.13,0]])))}},
   horn(t,d){d=d||.45;const e=G(t,[[.018,.11],[d,.105],[d+.05,0]]),f=F('peaking',1900,1.2,F('highpass',280,.7,F('lowpass',4300,.8,e)));f.gain.value=9;for(const[h,c]of[[408,0],[411,0],[511,8]]){const o=O(t,d+.07,h*.94,f,'sawtooth');o.detune.value=c;o.frequency.linearRampToValueAtTime(h,t+.05);o.frequency.setValueAtTime(h,t+d);o.frequency.linearRampToValueAtTime(h*.93,t+d+.05)}},
   whistle(t){const L=(a,d)=>{const e=G(a,[[.03,.3],[.08,.2],[d-.05,.28],[d,0]]),am=ctx.createGain();am.gain.value=.62;am.connect(e);const m=O(a,d+.02,33,ctx.createGain()),mg=ctx.createGain(),fg=ctx.createGain();mg.gain.value=.38;fg.gain.value=85;m.connect(mg);mg.connect(am.gain);m.connect(fg);
      for(const[f,v]of[[2780,1],[3010,.55]]){const w=ctx.createGain();w.gain.value=v;w.connect(am);const o=O(a,d+.02,f*.9,w);o.frequency.linearRampToValueAtTime(f,a+.05);fg.connect(o.frequency)}Z(a,d+.02,F('bandpass',2900,2,G(a,[[.02,.09],[d,0]],am)))};L(t,.24);L(t+.34,.75)},
   crash(t,s){s=cl(s===undefined?.6:s,0,1);const v=(.25+.75*s)*.5;const o=O(t,.35,130,D(t,.75*v,.3));o.frequency.exponentialRampToValueAtTime(38,t+.2);Z(t,.5,F('lowpass',900+2600*s,.7,D(t,.6*v,.16+.3*s)));Z(t,.3,F('bandpass',2600,1.2,D(t,.3*v,.12+.12*s)));
      for(const f of[213,347,523,811,1190,1730])O(t,.6,f*r(.94,1.06),D(t+r(0,.02),.085*v,r(.12,.25+.35*s)),'triangle');for(let i=0;i<2+s*4;i++)X.clunk(t+.12+r(0,.4),.35*v);if(s>.55)X.glass(t+.05,.7)},
   clunk(t,v){v=v||.8;for(const f of[268,431,702,1190])O(t,.3,f*r(.92,1.08),D(t,.14*v,r(.06,.2)),'triangle');O(t,.12,120,D(t,.4*v,.09));Z(t,.05,F('bandpass',1800,1,D(t,.35*v,.03)))},
   glass(t,v){v=v||1;Z(t,.12,F('bandpass',2700,.8,F('lowpass',4300,.7,D(t,.26*v,.07))));for(let i=0;i<16;i++){const a=t+Math.pow(Math.random(),1.7)*.65;O(a,.2,r(2400,7200),D(a,.075*v*(1-(a-t)),r(.03,.16)))}},
   bump(t,v){v=v===undefined?.7:cl(v,.1,1);const p=r(.82,1.2)*(1.12-.2*v),d=r(.8,1.25),o=O(t,.36,105*p,D(t,.95*v,.2*d));o.frequency.exponentialRampToValueAtTime(42*p,t+.14*d);Z(t,.22,F('lowpass',420*r(.7,1.3),.8,D(t,.6*v,.11*d)));/* железо отзывается не всегда и не в такт */if(v>.24)X.clunk(t+r(.035,.09),r(.18,.32)*v);if(v>.5||Math.random()<.35)X.clunk(t+r(.11,.21),r(.08,.18)*v)},
   pickup(t){[[0,76],[.075,81],[.15,88]].forEach(([a,m])=>{O(t+a,.4,hz(m),D(t+a,.26,.36),'triangle');O(t+a,.2,hz(m)*3.01,D(t+a,.035,.16))})},
   click(t){Z(t,.03,F('bandpass',2200,1,D(t,.3,.02)))},
   squeal(t){const e=G(t,[[.04,.05],[.14,.07],[.2,0]]),o=O(t,.22,1150,e);o.frequency.linearRampToValueAtTime(1320,t+.2);Z(t,.05,F('bandpass',1500,1,D(t,.25,.03)))},
   siren(t,on){X.setSiren(on===false?0:on>0?+on:.35,1)},
   // колокол: гул, основной тон, терция, квинта, номинал и верхушка, у нижних лёгкое биение
   tower(t,f,v,T){for(const[k,a,d]of[[.5,.2,1],[1,.24,.75],[1.19,.18,.6],[1.5,.08,.45],[2,.22,.4],[2.52,.08,.25],[3.01,.08,.18],[4.17,.05,.11],[5.43,.035,.07]]){O(t,T*d+.05,f*k,D(t,a*v,T*d));if(k<2)O(t,T*d+.05,f*k*1.0035,D(t,a*.4*v,T*d))}Z(t,.09,F('bandpass',f*9,1.2,D(t,.22*v,.07)))},
   chime(t,v){v=v===undefined?1:cl(v,.05,1);X.tower(t,123,v*.72,11);O(t,.3,62,D(t,.18*v,.26))},
   chimes(t,v){v=v===undefined?1:cl(v,.05,1);[[0,65],[.42,72],[.84,69],[1.26,74],[1.9,70],[2.32,67],[2.74,72],[3.16,65]].forEach(([a,m],i)=>X.tower(t+a,hz(m-5),v*(i===7?.62:.48),i===7?3.6:2.2))},
   fw(t,v){v=v===undefined?1:cl(v,.05,1);const o=O(t,.5,r(95,120),D(t,.8*v,.42));o.frequency.exponentialRampToValueAtTime(34,t+.25);Z(t,.7,F('lowpass',r(700,1100),.6,D(t,.55*v,.6)));
     const e=ctx.createGain(),p=e.gain;p.setValueAtTime(.0001,t);let a=t+.16;const z=t+r(1.2,1.6);while(a<z){const q=.42*v*r(.3,1)*(1-(a-t)/1.9);p.setValueAtTime(q,a);const d=r(.012,.05);p.exponentialRampToValueAtTime(.0001,a+d*.9);a+=d}e.connect(out);Z(t,1.7,F('bandpass',2300,.7,F('lowpass',4200,.7,e)))},
   squish(t,v){v=.65*(v===undefined?1:cl(v,.05,1));const q=r(.9,1.12),o=O(t,.12,170*q,D(t,.5*v,.1));o.frequency.exponentialRampToValueAtTime(560*q,t+.05);const f=F('bandpass',1500*q,1.6,G(t+.012,[[.014,.5*v],[.05,.3*v],[.15,0]]));f.frequency.setValueAtTime(1500*q,t);f.frequency.exponentialRampToValueAtTime(380*q,t+.14);Z(t,.18,f);
     for(let i=0;i<3;i++){const a=t+r(.07,.19),w=O(a,.05,r(420,700),D(a,.12*v,.04));w.frequency.exponentialRampToValueAtTime(r(900,1300),a+.03)}},
   jingle(t,v){v=v===undefined?1:cl(v,.05,1);[[0,1],[.15,.5],[.3,.85],[.45,.45],[.6,.7]].forEach(([a,q])=>{const s=ctx.createBufferSource(),e=ctx.createGain();s.buffer=B.sleigh;s.playbackRate.value=r(.94,1.06);e.gain.value=.4*v*q;s.connect(e);e.connect(out);s.start(t+a+r(0,.012))})},
   // помощь Деда. Волна от гудка, удар посохом с колоколом, попутный ветер, подброс, лёд, починка: шум всегда срезан сверху
   volna(t,v){v=v===undefined?1:cl(v,.05,1);const o=O(t,.55,150,F('lowpass',620,.8,G(t,[[.03,.34*v],[.2,.2*v],[.5,0]])),'triangle');o.frequency.exponentialRampToValueAtTime(420,t+.45);const f=F('lowpass',260,.7,G(t,[[.05,.5*v],[.5,0]]));f.frequency.exponentialRampToValueAtTime(640,t+.35);Z(t,.55,f)},
   posoh(t,v){v=v===undefined?1:cl(v,.05,1);const o=O(t,1.5,88,G(t,[[.012,.95*v],[.22,.55*v],[1.4,0]]));o.frequency.exponentialRampToValueAtTime(27,t+.6);const u=O(t,.4,170,D(t,.5*v,.3),'triangle');u.frequency.exponentialRampToValueAtTime(52,t+.2);Z(t,1.3,F('lowpass',190,.8,G(t,[[.015,1*v],[.2,.45*v],[1.2,0]])));X.tower(t+.02,147,.62*v,4.2);X.tower(t+.05,294,.26*v,3);O(t,2.4,73.4,D(t,.30*v,2.3))},
   veter(t,v){v=v===undefined?1:cl(v,.05,1);const T=5.6,e=G(t,[[.35,.62*v],[2.2,.46*v],[4.4,.34*v],[T,0]]),a=F('lowpass',210,.9,F('lowpass',700,.7,e)),b=F('bandpass',300,1.1,F('lowpass',640,.7,G(t,[[.4,.34*v],[3.8,.22*v],[T,0]])));a.frequency.linearRampToValueAtTime(560,t+.6);a.frequency.linearRampToValueAtTime(300,t+T);for(const[d,f]of[[.5,520],[1.3,330],[2.1,470],[3.1,290],[4.2,400],[T,220]])b.frequency.linearRampToValueAtTime(f,t+d);Z(t,T+.05,a);Z(t,T+.05,b);const o=O(t,T,41,G(t,[[.3,.30*v],[4,.16*v],[T,0]]));o.frequency.linearRampToValueAtTime(62,t+.7);o.frequency.linearRampToValueAtTime(44,t+T)},
   podbros(t,v){v=v===undefined?1:cl(v,.05,1);const o=O(t,.9,62,G(t,[[.02,.75*v],[.3,.4*v],[.85,0]]));o.frequency.exponentialRampToValueAtTime(235,t+.7);const f=F('lowpass',240,.8,G(t,[[.03,.8*v],[.25,.4*v],[.9,0]]));f.frequency.linearRampToValueAtTime(620,t+.5);Z(t,.95,f);[[.05,74],[.13,78],[.21,81],[.31,86]].forEach(([a,m])=>O(t+a,.7,hz(m),D(t+a,.10*v,.6),'triangle'))},
   lyod(t,v){v=v===undefined?1:cl(v,.05,1);for(let i=0;i<9;i++){const a=t+Math.pow(i/9,1.4)*.75+r(0,.03);Z(a,.09,F('bandpass',r(420,900),2.2,D(a,.55*v,r(.03,.07))));O(a,.1,r(120,190),D(a,.34*v,.07),'triangle')}[[.10,81],[.22,86],[.34,79],[.50,88],[.66,83],[.86,90]].forEach(([a,m])=>{O(t+a,1.3,hz(m),D(t+a,.075*v,1.2));O(t+a,.5,hz(m)*2.01,D(t+a,.018*v,.4))});const o=O(t,1.4,54,G(t,[[.03,.5*v],[.5,.3*v],[1.35,0]]));o.frequency.linearRampToValueAtTime(41,t+1.3)},
   kovka(t,v){v=v===undefined?1:cl(v,.05,1);[[0,1],[.17,.8],[.34,1]].forEach(([a,q])=>{X.clunk(t+a,.85*v*q);O(t+a,.6,392,D(t+a,.10*v*q,.5),'triangle')});[[.50,74],[.60,78],[.70,81],[.84,86]].forEach(([a,m])=>{O(t+a,1,hz(m),D(t+a,.13*v,.9),'triangle')})},
   // шаг великана издалека: мягкая атака, гул и осыпь
   stomp(t,v){v=.62*(v===undefined?1:cl(v,.05,1));const p=(X.ft=!X.ft)?r(.97,1.08):r(.80,.90)/* левая и правая */,o=O(t,1.3,64*p,G(t,[[.022,.75*v],[.18,.4*v],[1.2,0]]));o.frequency.exponentialRampToValueAtTime(29*p,t+.5);const u=O(t,.5,118*p,G(t,[[.018,.3*v],[.4,0]]));u.frequency.exponentialRampToValueAtTime(55,t+.3);Z(t,1.7,F('lowpass',150,.8,G(t,[[.03,.9*v],[.25,.4*v],[1.6,0]])));Z(t+.08,.9,F('bandpass',620,.8,G(t+.08,[[.12,.05*v],[.8,0]])))},
   // вой: громкость и сдвиг тона от сближения задаёт игра
   setSiren(gain,rate=1){const t=ctx.currentTime;gain=cl(gain||0,0,1);rate=cl(rate||1,.5,2);if(!sir){if(!gain)return;const g=ctx.createGain(),f=F('bandpass',1250,.75,g),lf=ctx.createOscillator(),lg=ctx.createGain(),a=ctx.createOscillator(),b=ctx.createOscillator(),bg=ctx.createGain();g.gain.value=0;g.connect(out);lf.type='triangle';lf.frequency.value=.27;lg.gain.value=520;lf.connect(lg);a.type='sawtooth';b.type='square';a.frequency.value=b.frequency.value=960;bg.gain.value=.35;lg.connect(a.detune);lg.connect(b.detune);a.connect(f);b.connect(bg);bg.connect(f);
        const dp=ctx.createConstantSource();dp.offset.value=0;dp.connect(a.detune);dp.connect(b.detune);const s=[lf,a,b,dp];s.forEach(x=>x.start(t));sir={g,dp,s,gain:0,rate:1,z:0}}
      if(Math.abs(gain-sir.gain)>.004||(!gain&&sir.gain)){sir.gain=gain;sir.g.gain.setTargetAtTime(gain*.3,t,.07);sir.z=t}if(Math.abs(rate-sir.rate)>.002){sir.rate=rate;sir.dp.offset.setTargetAtTime(1200*Math.log2(rate),t,.06)}},
   idle(){if(sir&&!sir.gain&&ctx.currentTime-sir.z>1){sir.s.forEach(x=>x.stop());sir.g.disconnect();sir=null}},
   // бормотание вместо речи, если в системе нет русского голоса
   mumble(t,text,p,to){const V={а:[760,1250],я:[700,1500],о:[520,900],ё:[520,1100],у:[340,720],ю:[340,1000],и:[320,2200],ы:[360,1600],е:[480,1850],э:[560,1750]},e=ctx.createGain(),a=F('bandpass',600,5,e),b=F('bandpass',1500,7,e);e.gain.value=0;e.connect(to);let q=t;const o=ctx.createOscillator();o.type='sawtooth';o.connect(a);o.connect(b);o.start(t);
      for(const c of text.toLowerCase()){if(V[c]){const f=V[c],k=p.k,d=.125/p.rate*r(.8,1.25);a.frequency.setTargetAtTime(f[0]*k,q,.018);b.frequency.setTargetAtTime(f[1]*k,q,.018);o.frequency.setTargetAtTime(p.f*r(.88,1.18),q,.03);e.gain.setTargetAtTime(.85,q,.012);e.gain.setTargetAtTime(.12,q+d*.7,.014);q+=d}else if(/[.,:!?]/.test(c)){e.gain.setTargetAtTime(0,q,.02);q+=c===','?.16:.32}}
      e.gain.setTargetAtTime(0,q,.02);o.stop(q+.2);return{end:q+.1,stop(){try{e.gain.cancelScheduledValues(0);e.gain.setTargetAtTime(0,ctx.currentTime,.02);o.stop(ctx.currentTime+.12)}catch(x){}}}}};return X}

// --- слова ведущего. Место в списке это имя записи в voice/ (dj-012, start-01): новое дописывать в конец
const DJ=['На двадцать третьем километре яма. Объезжайте по двадцать четвёртому.','Яму на сорок первом закрыли на ремонт. Открыта новая, на сорок втором.','Пробка у переезда рассосалась. Переезд, к сожалению, тоже.','Гусь на встречной полосе. Просьба не сигналить: он сигналит в ответ.','Эвакуатор застрял у моста. За ним выехал эвакуатор. За тем уже тоже выехали.','Ветром развернуло указатель. Если вы приехали не туда, теперь это туда.',
 'Найден левый ботинок. Ищем хозяина или правый ботинок, рассмотрим оба варианта.','Потерялся прицеп с сеном. Отзывается на слово «прицеп». Просьба не кормить.','Бюро находок сообщает: найдено бюро находок.','Пропал дорожный знак «Осторожно». Будьте осторожны.','Отдам попутный ветер в хорошие руки. Самовывоз.','Найден зонт. Хозяина просят прийти до дождя, после дождя не отдадим.',
 'Погода: осень. Подробности за окном.','Синоптик обещал солнце, но предупредил, что он вообще много обещает.','Завтра местами туман. Места сообщим, когда найдём.','Днём плюс восемь, ночью минус восемь. В среднем ничего не будет.',
 'Дальнобойщик Толик передаёт привет жене и просит напомнить, в каком она городе.','Экипаж фуры с арбузами приветствует экипаж фуры с дынями и ждёт извинений.','Виктор с бетономешалки просит песню покороче: у него схватывается.','Водитель Семёныч поздравляет свой мотор с третьим капитальным ремонтом. Мотор тронут. Семёныч ещё нет.',
 'Реклама. Шиномонтаж «Авось». Снимем три колеса, четвёртое отвалится бесплатно.','Реклама. Курсы парковки для уверенных в себе. Место найдётся не всем.','Реклама. Химчистка «Было и осталось». Пятно никуда не денется, но вы привыкнете.','Реклама. Такси «Пешком». Приедем сразу после вас.','Реклама. Кафе «Поворот». Борщ вчерашний, зато проверенный.','Реклама. Продаём карты местности. Местность продана отдельно.',
 'В деревне Малые Тормоза открыли светофор. Красную ленточку перерезали на зелёный.','В посёлке построили большой мост. Речку обещают к весне.','Местный житель собрал трактор из двух других. Владельцы двух других его ищут.','Конкурс теплиц выиграла теплица. Остальные участники оказались сараями.','На заправке кончился бензин, но остались пирожки. С чем, никто не признаётся.','Слушательница спрашивает, когда кончится дорога. Отвечаем: сразу после бензина.','Точное время: почти. Уточним, когда починят часы.'];
const EV={
 dog:['Собаки у дороги просят водителей ехать ровнее: им неудобно догонять.','Рыжая собака ищет попутку. Направление любое, багажник предпочтительно верхний.','Внимание, стая на обочине. Документы у них в порядке, проверяли.','Собака обогнала автобус. Автобус подал жалобу, собака подала лапу.'],
 cop:['Впереди пост. Пристегнитесь, улыбнитесь и вспомните, где аптечка.','На посту сегодня добрый инспектор. Второй тоже на посту.','Впереди машут жезлом. Это не приветствие, но помахать в ответ можно.','Пост через километр. Самое время ехать так, как вы рассказываете.'],
 chase:['Красная Кочка уходит от патруля. Болеем за дорогу.','Срочно в эфир: погоня. Скорость небольшая, но все очень стараются.','Водитель красной Кочки, вас просят остановиться. Песню мы дослушаем и без вас.','На трассе погоня. Попутных просим посторониться, встречных посочувствовать.'],
 escaped:['Патруль отстал. Говорят, вспомнили про обед.','Кочка ушла от погони. Сама удивлена.','Погоня окончена. Инспектор просил передать, что запомнил. Что именно, забыл.','Оторвались. Теперь главное, чтобы больше ничего не оторвалось.'],
 hole:['Поздравляем, вы нашли яму. Она числилась пропавшей с весны.','Этот звук был не из песни.','Яма передаёт привет вашей подвеске и ждёт на обратном пути.','Что-то упало. Если это было нужное, вы скоро узнаете.','Дорожники просят не портить ямы колёсами.'],
 crash:['Кажется, кто-то припарковался об кого-то.','Столкновение на трассе. Стороны обмениваются мнениями и бамперами.','Удар был слышен в студии. Мы поставили чайник, ждём подробностей.','Бампер на обочине отдадим хозяину. Опознать можно по форме столба.'],
 rain:['Пошёл дождь. Мойка «Капля» закрывается, не выдержав конкуренции.','Дождь. У кого дворник один, смотрите той половиной, где сухо.','Начался дождь. Ямы наполнились и теперь называются озёрами.','Осадки. Крыши проверяем снизу, жалобы принимаем в вёдрах.'],
 snow:['Пошёл снег. Дорожники удивились: у них он был записан на февраль.','Снег. Кто не переобулся, тот теперь смотрит на дорогу внимательнее.','Синоптик обещал без осадков. Синоптик сейчас откапывает машину.','Похолодало. Просьба не лизать отбойник, даже на спор.'],
 night:['Стемнело. Фонари горят через один, второй бережём.','Ночной эфир. Кто не спит, тот за рулём. Кто спит за рулём, проснитесь.','Темно. Ямы те же, но теперь сюрпризом.'],
 drift:['На улице Боковой снова едут боком. Улицу так и назвали.','Жители Боковой просят шестёрки крутиться потише: у них бельё сохнет в дыму.','Впереди площадь. Если навстречу едет дверь, это нормально, это шестёрка.','Соревнования на Боковой. Правил нет, зато есть бабушка, она судья.'],
 start:['Доброе утро. Вы слушаете «Обочину». До Владивостока девять тысяч километров, не переключайтесь.','Красная Кочка выехала на восток. Восток предупреждён.','В эфире «Обочина», сто один и семь. Дорога длинная, песен меньше.','Счастливого пути. Если стучит, сделайте погромче, мы для этого и работаем.'],
 border:['Вы покидаете область. Область просит вернуть то, что прилипло к колёсам.','Граница области. Дальше наши ямы кончаются и начинаются чужие.','Кончается область, а с ней и наш сигнал. Дальше пойте сами.','Проехали границу. Осталось всего ничего: почти всё.'],
 party:['На площади дискотека. Дресс-код: ручник.','Включаем погромче. Соседи далеко, а кто близко, тот уже танцует.','Танцуют все. У кого нет ритма, у того есть кардан.','Медленных танцев сегодня не будет: у нас тормоза не держат.','Просьба пропустить Кочку в круг. Она стесняется, но уже дымит.'],
 party_end:['Дискотека окончена. Просьба разобрать свои колёса.','Музыка кончилась, дым остался. Проветрим к утру.','Площадь благодарит за круги. Квадраты принесём в следующий раз.','Расходимся. Кто не завёлся, тот остаётся на второй танец.']};

// новогодний сезон: свой набор вместо обычного и свои варианты событий
const DJN=['Ёлка на двенадцатом километре наряжена. Кто нарядил, не признаётся, но просит вернуть стремянку.','Салат на трассе не обгонять. Он в тазике, тазик пристёгнут.','Минус двенадцать. Градусник просится в дом.','Снеговик голосует у обочины с утра. Брать только с выключенной печкой.','До Нового года осталось немного. До ближайшей заправки чуть больше.','Точное время: без пяти. Без пяти чего, уточним после праздников.',
 'Найдена варежка, левая. Правую рассмотрим в следующем году.','Пропал мешок с подарками. Особая примета: его все ждут.','Олень на дороге. Саней при нём нет, говорит, что в отпуске.','Гусь надел праздничный колпак. Поздравлять издалека.','Кот уронил ёлку в четвёртый раз. Судьи поставили ему девять баллов.','Сосулька над входом в студию просит вести эфир потише.',
 'Семёныч загадал, чтобы завелась. Не завелась. Загадывает дальше.','Дальнобойщик Толик везёт полную фуру серпантина. На повороте просит не чихать.','Виктор с бетономешалки замесил салат. Говорит, к весне схватится.','Экипаж снегоуборщика поздравляет снег с убедительной победой.',
 'Реклама. Гирлянды «Через одну». Вторая половина горит у соседей.','Реклама. Снег оптом. Самовывоз со двора, лопату дадим.','Реклама. Часы «Почти двенадцать». Праздник всегда вот-вот.','Реклама. Доставка сюрпризов. Что привезли, сами не знаем.',
 'В посёлке Нижние Сугробы выбирали лучший сугроб. Внутри нашли прошлогоднее жюри.','На площади включили ёлку. Остальной посёлок пришлось выключить.','Слушатель спрашивает, куда уходит старый год. Отвечаем: на второстепенную дорогу.','Письмо Деду Морозу вернулось. Не указаны индекс и хорошее поведение.','Напоминаем: с мандарина снимают кожуру, с ёлки ничего. Звонили двое, оба расстроены.'];
const EVN={
 start:['С наступающим. Вы слушаете «Обочину». Он наступает, вы едете, где-нибудь встретитесь.','Красная Кочка выехала в Новый год. Просила передать, что будет к горячему.','В эфире праздничная «Обочина». Песен стало больше, зима по-прежнему одна.','Счастливого пути и нового года. Если под капотом звенит, сегодня это бубенцы.'],
 cop:['Впереди пост. Инспектор с утра проверяет, кто как себя вёл.','На посту наряжен жезл. Огоньки мигают, останавливаться всё равно надо.','Пост через километр. Стихи учить поздно, аптечку искать ещё можно.','Инспектор впереди загадал тихую смену. Помогите, чем сможете.'],
 drift:['На Боковой водят хоровод. Участвуют шестёрки, ёлка держится.','На Боковой дрифтуют вокруг снеговика. Снеговик судит и немного худеет.','Жители Боковой просят шестёрки рисовать на снегу что-нибудь новогоднее. Пока выходят нули.','Впереди площадь. Дым сегодня праздничный, резина обычная.'],
 border:['Кончается область, а с ней и старый год. Проверьте, не забыли ли чего в обоих.','Граница области. По ту сторону уже почти завтра.','Вы покидаете область. Она машет вам ёлкой, другой руки у неё нет.','Проехали границу. Дальше год новый, ямы пока старые.'],
 snow:['Пошёл снег. Наконец-то что-то пришло к празднику вовремя.','Снег. Дорожники загадали, чтобы он сам. Он пока думает.','Снегопад. Снеговики передают, что у них пополнение.','Снова снег. Дороги не видно, зато как красиво её не видно.'],
 night:['Стемнело. Звезду на ёлке просят не принимать за встречный транспорт.','Ночной эфир. Кто не спит, тот режет салат. За рулём салат не режут.','Темно. Гирлянды горят, фонари им завидуют.','Ночь. Где-то уже наступил Новый год, просим его ехать осторожнее.'],
 ny_moroz:['На горизонте танцует Дед Мороз. Сейсмологи просят его шагать потише.','Приборы отметили толчки. Приборы успокоили: это праздник, четыре четверти.','Если земля дрожит в такт, это Дед Мороз. Если не в такт, это ваша подвеска.','Сейсмологи попросили Деда Мороза снять валенки. Стало тише, но холоднее.','Дед Мороз виден из трёх районов. Четвёртый попросил его немного повернуться.'],
 ny_mandarin:['На трассе рассыпались мандарины. Дорожники впервые довольны покрытием.','Фура потеряла мандарины. Водитель идёт следом и чистит дорогу. По одному.','Осторожно, мандарины. Тормозной путь длиннее, зато пахнет праздником.','Мандарины на дороге. Просьба не давить: они и так переживают.'],
 ny_tree:['Ёлка просила место у окна.','Кочка везёт ёлку. Высота машины изменилась, настроение тоже.','По трассе едет ёлка. Под ней замечена Кочка, видимо, подарок.','Ёлка на крыше хвойная, расход праздничный.'],
 ny_maiden:['На посту Снегурочка с жезлом. Голос низкий, коса уставная.','Инспектор переоделся Снегурочкой. Усы просит считать инеем.','Впереди Снегурочка. Остановит, поздравит и попросит документы.','Снегурочка на посту. Дедушку звать не надо, он за неё расписался.'],
 ny_salute:['Над трассой салют. Смотрите на дорогу, салют мы перескажем: бах, зелёный.','В небе салют. Собаки под столом, к ним присоединился наш звукорежиссёр.','Это салют. Если грохнуло снизу, это не салют.','Салют над областью. Небо просит не волноваться, оно потом само погаснет.'],
 ny_address:['Уважаемые водители! Год был длинный, местами с ямами, но мы его проехали. Пусть в новом всё, что стучит, стучит от радости.','Дорогие водители и те, кто держится за ручку над дверью! Старый год просит уступить дорогу, уступим ему без сигнала. С Новым годом, и пусть вас везде ждут с горячим чаем.','Соседи по дороге! Мы не доехали до конца, и это хорошая новость: дорога ещё есть. Желаем вам полного бака, тёплой печки и попутной собаки.'],
 party:['Хоровод открыт. Ёлка в центре, остальные боком.','Дед Мороз просит погромче. Мы не спорим, у него мешок и посох.','Танцуют все, даже снеговик. Он, правда, садится.','Ёлочка уже горит, можно не кричать. Это фары.','Кто приехал боком, тот и Дед Мороз. Настоящий не против.'],
 party_end:['Дискотека окончена. Снеговика просят вернуть на место, хотя бы воду.','Дед Мороз ушёл за второй батарейкой. Не расходитесь далеко.','Музыка кончилась, ёлка ещё кружится. Это она сама.','Хоровод окончен. Считаем шестёрки: приехало четыре, уезжает россыпь.']};
// записи голоса: ключ реплики -> файл в voice/. Регистр и нули в номере не важны
const AUD=/\.(mp3|m4a|aac|ogg|oga|opus|wav|webm|flac)$/i,KEY=new Map(),SCR=[],VOX=new Map(),nk=k=>String(k).normalize('NFC').trim().toLowerCase().replace(/[-_ ]0*(\d+)$/,'-$1');
const keys=(g,L,v='dj')=>L.forEach((t,i)=>{const key=g+'-'+String(i+1).padStart(/dj$/.test(g)?3:2,'0');if(!KEY.has(t)){KEY.set(t,key);SCR.push({key,voice:v,text:t})}});
const ST_='Вы слушаете «Обочину». Сто один и семь.';keys('kochka',[EVN.start[1]]);/* записана была с прежним именем машины: ждёт новой записи */keys('station',[ST_]);EVN.start.push(ST_);keys('dj',DJ);for(const n in EV)keys(n.replace('_','-'),EV[n]);keys('ny-dj',DJN);for(const n in EVN)keys(n==='ny_moroz'?'ny-mnews':/* ny-moroz занят голосом самого Деда Мороза */'ny-'+n.replace(/^ny_/,'').replace('_','-'),EVN[n]);
{const t='Вы слушаете «Обочину». Сто один и семь.';keys('station',[t]);DJN.push(t)}
// файлы папки рядом с игрой: list.json, а без него страница-листинг python http.server. Нет папки: пустой список
// песня «До океана пустяк»: в эфире всегда с припиской
const okean=L=>L.map(f=>/^До океана пустяк/i.test(f.name)&&!/новогод/i.test(f.name)?{...f,name:'До океана пустяк (новогодний эфир)'}:f);
// песни: сперва сама папка (новый файл виден сразу), не показывает сервер папок — тогда music/list.json
const papka=async d=>{try{const r=await fetch(d+'/',{cache:'no-cache'});if(!r.ok||!/html/.test(r.headers.get('content-type')||''))return null;const L=[...new DOMParser().parseFromString(await r.text(),'text/html').querySelectorAll('a[href]')].map(a=>{try{return decodeURIComponent(a.getAttribute('href'))}catch(e){return''}}).filter(f=>AUD.test(f));return L.length?L:null}catch(e){return null}};
async function dir(d){if(!/^https?:$/.test(location.protocol))return[];let L=d==='music'?await papka(d):null;
  if(!L)try{const r=await fetch(d+'/list.json',{cache:'no-cache'});if(r.ok){L=await r.json();if(!Array.isArray(L))L=L&&L.files}}catch(e){L=null}
  if(!Array.isArray(L))try{const r=await fetch(d+'/',{cache:'no-cache'});if(r.ok&&/html/.test(r.headers.get('content-type')||''))L=[...new DOMParser().parseFromString(await r.text(),'text/html').querySelectorAll('a[href]')].map(a=>{try{return decodeURIComponent(a.getAttribute('href'))}catch(e){return''}})}catch(e){}
  return okean([...new Set((L||[]).map(f=>String(f&&f.file||f||'')).filter(f=>AUD.test(f)&&!/^\.|[\\/]/.test(f)))].map(f=>({file:f,name:f.replace(AUD,'').normalize('NFC'),url:d+'/'+encodeURIComponent(f)})))}

// --- эфир
let ctx=null,master,rad,sfxG,spk,fx,cur=null,old=[],song=6,plays=ALL.map(()=>0),ny=false,resume=null,mood='drive',on=true,vol=1,muted=false,duck='',talk=null,brk=0,lv={radio:1,speech:1,sfx:1},voices=[],lastAuto=-99,evT=-99;
// rev: сколько раз меняли эфир (пауза сверяет, тот ли он ещё). lone: игрок сам переключил, карта сцен молчит до следующей. still: до этого мига ведущий не перебивает удар
let rev=0,lone=0,still=0,froz=null,rel=0;
const LOOK=.7,VO={dj:{pitch:.86,rate:1.03,f:112,k:1,p:1},babushka:{pitch:1.5,rate:.9,f:235,k:1.16,p:2},cop:{pitch:.62,rate:1.05,f:98,k:.95,p:3},megaphone:{pitch:.75,rate:.93,f:128,k:1.05,p:3},insp:{pitch:.62,rate:1.05,f:98,k:.95,p:3},inspm:{pitch:.62,rate:1.05,f:98,k:.95,p:3},par:{pitch:.95,rate:1.12,f:136,k:1,p:3},moroz:{pitch:.5,rate:.9,f:84,k:.9,p:3},sneg:{pitch:1.35,rate:1.04,f:222,k:1.14,p:3}};
const emit=(text,kind,x)=>{const f=RADIO.onText;if(f)try{f(text,kind,x)}catch(e){console.warn('радио: onText',e)}};
const est=s=>.8+s.length/14;
// --- сведение. У каждой музыки своя полоска: срез низа, срез верха, громкость. Ими одна запись и уступает место другой
const strip=()=>{const a=ctx.createGain(),h=ctx.createBiquadFilter(),l=ctx.createBiquadFilter(),o=ctx.createGain(),X=[a,h,l,o];h.type='highpass';h.frequency.value=10;h.Q.value=-3;l.type='lowpass';l.frequency.value=21000;l.Q.value=-3;a.connect(h);h.connect(l);l.connect(o);o.connect(spk.inp);return{a,h,l,o,X,off(){for(const n of X)n.disconnect()}}};
const own_=(K,S)=>{const k=K.kill;K.kill=()=>{k.call(K);S.off()};return K};
// уход: сперва низ (за low секунд до T его уже нет, поэтому двух бочек не бывает), потом за L секунд гаснет верх; последняя доля остаётся коротким эхом
function leave(d,T,L=1.8,low){const n=ctx.currentTime,S=d.S,b=cl(d.c&&d.c.beat||.5,.3,.7);d.dead=true;d.till=T;d.end=T+L+1.5;low=Math.min(low||2*b,Math.max(.03,T-n));const a=Math.max(n,T-low),h=S.h.frequency,l=S.l.frequency,g=S.o.gain;
  h.cancelScheduledValues(n);h.setValueAtTime(20,a);h.exponentialRampToValueAtTime(330,T);l.setValueAtTime(18000,a);l.exponentialRampToValueAtTime(5200,T);l.exponentialRampToValueAtTime(650,T+L);
  g.cancelScheduledValues(n);g.setValueAtTime(1,a);g.linearRampToValueAtTime(.8,T);g.exponentialRampToValueAtTime(.22,T+L*.6);g.linearRampToValueAtTime(0,T+L);
  const s=ctx.createGain(),y=ctx.createDelay(1),f=ctx.createBiquadFilter(),q=ctx.createGain(),w=ctx.createGain(),t0=Math.max(n,T-b);s.gain.setValueAtTime(0,n);s.gain.setValueAtTime(0,t0);s.gain.linearRampToValueAtTime(.55,t0+(T-t0)*.6+.004);s.gain.setValueAtTime(.55,T+.004);s.gain.linearRampToValueAtTime(0,T+.09);
  y.delayTime.value=b*.75;f.type='bandpass';f.frequency.value=1100;f.Q.value=.6;q.gain.value=.38;w.gain.value=.5;S.l.connect(s);s.connect(y);y.connect(f);f.connect(q);q.connect(y);f.connect(w);w.connect(spk.inp);w.gain.setValueAtTime(.5,T+L*.5);w.gain.linearRampToValueAtTime(0,T+L+1.3);S.X.push(s,y,q,w);if(d.halt)d.halt(T+L+.05);old.push(d)}
// где сменить: граница четырёх тактов, такта, полутакта или доли, смотря что ближе, но не дольше w секунд. on: доля такта, с которой вступают
const edge=({at='bar',lead=.45,w=2,on=0}={})=>{const n=ctx.currentTime;if(at==='now'||!cur||cur.mute)return n+.08;const c=cur.c,b=c.beat,N=c.N||4,z=cur.t0+(c.ph||0)+on*b;for(const s of at==='beat'?[b]:[N*4*b,N*b,...(N%2?[]:[N/2*b]),b]){const T=z+Math.ceil((n+lead-z)/s)*s;if(T<=n+w)return T}return n+lead};
const mk=(c,t0,kind,from=0,kit=Kit)=>{const S=strip(),K=own_(kit(ctx,S.a,c.beat,c.top),S);let i=0;while(i<c.ev.length&&c.ev[i].t<from-.02)i++;let ci=0;while(ci<c.cue.length&&c.cue[ci].t<from-.02)ci++;return{K,S,c,t0:t0-from,i,ci,kind,from,end:0}};
// очередь: треки игрока (строковый id), рейв, зимой новогодние, потом старые три. up: что поставить следующим вне очереди
let own=[],up='',party=false,pi=0,pn=0,pres=null,wid=0;const isOwn=s=>typeof s==='string',isRec=s=>isOwn(s)&&s.startsWith('rec:'),info=s=>isRec(s)?RADIO.square().find(o=>'rec:'+o.id===s)||{id:s,name:''}:isOwn(s)?own.find(t=>t.id===s)||{id:s,name:''}:ALL[s];
// собранные программой песни ждут первого проезда: до него в праздничном эфире готовые записи
const fresh=()=>ny&&!RADIO.all&&own.some(t=>t.ny&&!t.bad&&/^До океана пустяк/.test(t.name));
const rota=()=>[...own.filter(t=>!t.party&&!t.bad&&(ny||!t.ny)).map(t=>t.id),...(fresh()?[]:ny?own.some(t=>t.ny&&/^До океана пустяк/.test(t.name))?[7,0,2]:/* собранные программой двойники песен */[7,4,6,5,0,1,2]:[6,0,1,2])];
const after=()=>{const L=rota(),u=up;up='';return u&&u!==song&&L.includes(u)?u:L[(L.indexOf(song)+1)%L.length]};
// трек игрока: поток из <audio>; элементы держим и после паузы, чтобы продолжить с того же места даже без перемотки на сервере
const POOL=new Map();
function ownDeck(o,t0,from=0){let L=POOL.get(o.id);if(!L)POOL.set(o.id,L=[]);let p=L.filter(p=>!p.d).sort((a,b)=>Math.abs(a.el.currentTime-from)-Math.abs(b.el.currentTime-from))[0];
  if(!p){const el=new Audio();el.preload='auto';el.src=o.url;p={el,d:null,lev:ctx.createGain()};ctx.createMediaElementSource(el).connect(p.lev);L.push(p);
    el.onloadedmetadata=()=>{if(isFinite(el.duration))o.dur=el.duration};el.onended=()=>{const d=p.d;if(d)d.stop=Math.min(d.stop,ctx.currentTime-d.t0)};el.onerror=()=>{o.bad=1;if(p.d)p.d.fail=1}}
  const g=ctx.createGain(),S=strip(),el=p.el,nop=()=>{};g.connect(S.a);p.lev.disconnect();p.lev.gain.value=o.gain||(party?1.2:.5);p.lev.connect(g);if(o.prep)o.prep();
  const d=p.d={own:o,p,S,kind:'song',t0:t0-from,from,i:0,ci:0,end:0,stop:1e9,c:{id:o.id,ev:[],cue:from?[]:[{t:0,kind:'song',text:o.name}],sec:[{id:'A',t:0}],mel:[],N:4,wide:.7,get dur(){return Math.min(d.stop,o.dur||1e9)},get beat(){return 60/(o.bpm||140)},get ph(){return o.ph||0}},
   play(){if(d.dead||p.d!==d)return;const q=el.play();if(q)q.catch(e=>{if(p.d===d&&!d.dead&&e.name!=='AbortError'){o.bad=1;d.fail=1}})},
   K:{g,crash:nop,kill(){clearTimeout(tm);if(p.d===d){p.d=null;el.pause()}g.disconnect();S.off()}}};
  if(Math.abs(el.currentTime-from)>.3){if(el.seekable.length&&el.seekable.end(0)>from||!el.readyState)el.currentTime=from;else if(!from)el.load()}
  const tm=setTimeout(()=>{d.on=1;if(ctx.state==='running')d.play()},Math.max(0,(t0-ctx.currentTime)*1000));return d}
// часы трека сверяем с элементом, громкость и темп подхватываем, когда их посчитают
const sync=d=>{const el=d.p.el;if(d.dead||!d.on||el.paused||el.readyState<3)return;const e=ctx.currentTime-el.currentTime-d.t0;d.t0+=Math.abs(e)>.12?e:e*.05;if(d.own.gain&&d.g!==d.own.gain){d.g=d.own.gain;d.p.lev.gain.setTargetAtTime(d.g,ctx.currentTime,.1)}};
// финал демки: первым свой ny_tokyo; вперёд него только файл, который игрок сам добавил с меткой «финал»
let fin=false;const FIN_=ALL.findIndex(t=>t.id==='ny_tokyo');
// площадка: треки игрока с меткой (или любые его), за ними свои рейвы; только зимние (t.ny) в обычном выпуске молчат
const pList=()=>{const a=own.filter(t=>!t.bad&&(ny||!t.ny)),m=a.filter(t=>t.party),L=(m.length?m:a).map(t=>t.id);if(fin&&ny){const M=m.filter(t=>!t.game).map(t=>t.id),Q=RADIO.square().map(o=>'rec:'+o.id),q=new Set(RADIO.square().map(o=>o.f)),z=a.filter(t=>t.game&&!q.has(t.name)).sort((x,y)=>(x.party?1:0)-(y.party?1:0)||x.name.localeCompare(y.name,'ru')).map(t=>t.id);return[...M,...Q,FIN_,...(Q.length?z:L.filter(s=>!M.includes(s))),7,6]}return[...L,...(ny?[7,6]:[6,7])]};
function partyDeck(T,from=0){const L=pList(),s=L[pi%=L.length],t=info(s);if(isRec(s)){const p=t.enter(from,T-ctx.currentTime),d=recDeck(T,t,p.part,p.off);d.kind='song';d.party=s;emit(t.name,'song');return d}const c=isOwn(s)?null:compile(t,pn++,0,t.loop),d=c?mk(c,T,'song'):ownDeck(t,T,from);d.party=s;return d}
const songDeck=(t0,from=0)=>{if(ny)zload();if(isOwn(song)){const o=info(song);if(o.url)return ownDeck(o,t0,from);song=rota()[0]}if(isOwn(song))return ownDeck(info(song),t0);const c=compile(ALL[song],plays[song]);if(!from)c.cue.unshift({t:0,kind:'song',text:ALL[song].name});return mk(c,t0,'song',from)};
const chaseDeck=(t0,p)=>{let s=((info(song).key??2)-2+12)%12;if(s>6)s-=12;const d=mk(compile(TR[3],p,s),t0,'chase');d.pass=p;return d};
// поющая заставка «Радио Обочина, сто один и семь» зимой вместо собранной программой: сперва она, потом ведущий под тихую подложку
let zast=null,zbusy=0;const ZT=8.35,zload=async()=>{if(zast||zbusy||!ctx)return;zbusy=1;try{const r=await fetch('voice/zastavka.m4a');if(r.ok)zast=await ctx.decodeAudioData(await r.arrayBuffer())}catch(e){}};
const breakDeck=t0=>{const w=djPick(),c=compileBreak(est(w)+.4),z=ny&&zast;if(ny&&!zast)zload();if(z){const k=ZT-2.3;c.ev=[{t:0,n:'zast'},...c.ev.filter(e=>e.t>=2.3).map(e=>({...e,t:e.t+k}))];c.cue=[{t:ZT,kind:'dj'}];c.dur+=k}
  const d=mk(c,t0,'break');if(z){d.zt=t0+ZT-.1;d.K.zast=T=>{const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=z;g.gain.value=.55;s.connect(g);g.connect(d.K.g);s.start(T)}}d.line=w;return d};
const sung=()=>!!(cur&&cur.zt&&ctx.currentTime<cur.zt);// заставка поётся: ведущий ждёт
// fade: за сколько входит новая. out: за сколько обрезать прежнюю; не задан, значит уходит как в leave, за L секунд
function swap(d,T,fade,out,L=1.3,low){if(cur&&(cur.T0||cur.t0+cur.from)>ctx.currentTime-.05){cur.dead=true;cur.S&&cur.S.o.gain.setTargetAtTime(0,ctx.currentTime,.008);cur.end=ctx.currentTime+.1;old.push(cur)}/* ещё не прозвучала: убираем без следа */else if(cur&&out===undefined&&cur.S)leave(cur,T,L,low);else if(cur){out=out||.03;const p=cur.K.g.gain;p.cancelScheduledValues(0);p.setValueAtTime(1,Math.max(ctx.currentTime,T-.02));p.setTargetAtTime(0,T,out);cur.end=T+Math.max(.4,out*7);cur.dead=true;old.push(cur)}cur=d;if(d&&fade){const p=d.K.g.gain;p.setValueAtTime(0,ctx.currentTime);p.setValueAtTime(.0001,T);p.linearRampToValueAtTime(1,T+fade)}}
// ближайшая доля (или такт) текущей музыки
const grid=(bar)=>{const n=ctx.currentTime+.09;if(!cur)return n;const s=cur.c.beat*(bar?cur.c.N:1),z=cur.t0+(cur.c.ph||0);return Math.max(n,z+Math.ceil((n-z)/s)*s)};
// карта сцен (muz.js) обещает запись: эфир и собранная программой погоня вперёд неё не лезут
const mapped=()=>!party&&!lone&&(!isOwn(song)||!!info(song).game)&&!!RADIO.map&&RADIO.map(),chasing=()=>mood==='chase'&&!mapped();
const staged=()=>!!cur&&cur.kind==='stage',keep=()=>{if(!cur||cur.kind==='chase'||staged())return;if(cur.kind==='scene')return hold();if(cur.kind==='break'){resume=null;return}if(cur.rec){const p=cur.where();pres={song:cur.party,from:cur.sc.P[p.part].a+p.off};return}const p=Math.max(cur.from,ctx.currentTime-cur.t0);let f=0;for(const s of cur.c.sec)if(s.t<=p)f=s.t;if(cur.own)f=cur.p.el.currentTime;if(cur.party!==undefined)pres={song:cur.party,from:f};else resume={song,from:f}};
// soft: тихое начало демки (calm.js) подаёт куски вместо песен, пока рейв не позвали; null в ответ значит «ещё рано»
let soft=null,sc=null;const back=T=>{if(sc&&!party)return sceneDeck(T);if(soft&&!party){const q=soft(T);return q?mk(q.c,T,'stage',q.from,q.kit):null}if(mapped())return null;/* музыку сейчас поставит карта сцен (muz.js), песня эфира не мелькнёт */if(party){const f=pres&&isOwn(pres.song)&&pres.song===pList()[pi]?pres.from:0;pres=null;return partyDeck(T,f)}const f=resume&&resume.song===song?resume.from:0;resume=null;return songDeck(T,f)};
function advance(){const T=cur.t0+cur.c.dur,p=cur;let d;if(p.kind==='scene'){sc=p.sc.then&&p.sc.then()||null;if(!sc&&p.sc.fest&&p.sc.fest()){fin=party=true;pi=pn=0;pres=null}/* после финиша сразу «Ёлка боком» */p.end=T+.1;old.push(p);cur=go(T);if(cur){const g=cur.K.g.gain;g.setValueAtTime(.0001,ctx.currentTime);g.setValueAtTime(.0001,T);g.linearRampToValueAtTime(1,T+.6)}return}if(party){if(p.party!==undefined&&(fin||p.own||p.rec||isOwn(pList()[0])))pi++;d=partyDeck(T)}else if(p.kind==='chase')d=chaseDeck(T,p.pass+1);else if(p.kind==='stage')d=chasing()&&!isOwn(song)?chaseDeck(T,0):back(T);
  else if(p.kind==='song'){if(!p.own)plays[song]++;if(mood==='chase'){song=after();d=isOwn(song)?songDeck(T):chaseDeck(T,0)}else if(++brk>=RADIO.loops){brk=0;song=after();d=breakDeck(T)}else d=songDeck(T)}else{spk.hiss(Math.max(ctx.currentTime,T-.3),.3);d=songDeck(T)}
  if(p.rec)leave(p,T,.8);else{p.end=T+1.6;old.push(p)}cur=d}
// файл не играет: берём следующий
function skip(){const T=ctx.currentTime+.1;if(party)swap(partyDeck(T),T,0,.03);else{song=after();swap(mood==='chase'&&!isOwn(song)?chaseDeck(T,0):songDeck(T),T,0,.03)}}
function cues(d,now){while(d.ci<d.c.cue.length&&d.t0+d.c.cue[d.ci].t<=now){const q=d.c.cue[d.ci++];if(q.kind==='dj'){if(!talk&&!loud()&&now-lastAuto>5&&!(window.STORY&&STORY.busy))RADIO.say(d.line,'dj')}else emit(q.text,q.kind,q)}}
function pump(){const now=ctx.currentTime;
  for(let i=old.length-1;i>=0;i--){const d=old[i];if(!d.dead)cues(d,now);/* уходящая доигрывает до стыка */if(d.till>now){if(d.rec)d.roll(now);else if(!d.own)for(const E=d.c.ev;d.i<E.length&&d.t0+E[d.i].t<Math.min(d.till,now+LOOK);d.i++){const e=E[d.i];if(d.t0+e.t>now-.01)d.K[e.n](Math.max(now,d.t0+e.t),e.k,e.d,e.v,e.x)}}if(now>d.end){d.K.kill();old.splice(i,1)}}
  if(on){if(!cur&&!(cur=back(now+.1)))return;if(cur.fail)skip();if(cur.own)sync(cur);if(cur.rec)cur.roll(now);else if(cur.kind==='scene')follow(cur,now);{const w=party?1:cur.c.wide||0;if(w!==wid)spk.wide(wid=w)}
    for(let k=0;k<3;k++){const E=cur.c.ev;while(cur.i<E.length){const e=E[cur.i];let T=cur.t0+e.t;if(T>now+LOOK)break;if(T<now-.01){cur.t0+=now+.05-T;T=now+.05}cur.K[e.n](T,e.k,e.d,e.v,e.x);cur.i++} // опоздали: сдвигаем трек, а не глотаем ноты
      if(cur.i>=E.length&&cur.t0+cur.c.dur<now+LOOK)advance();else break;if(!cur)break}if(cur)cues(cur,now)}
  fx.idle();if(talk&&now>talk.lim)hush();
  {const l=loud();if(l!==ld_){ld_=l;levels(.6)}}
  let q=staged()?talk?'n':'':sc&&cur&&cur.kind==='scene'?talk?cur.rec?'r':'s':mood==='talk'?'v':'':mood==='talk'?'t':talk?(talk.v==='dj'?'d':'c'):'';if(q&&loud()&&!/[tvn]/.test(q))q='x';if(q==='r'&&RADIO.mild)q=RADIO.mild()||q;/* b: погоня и битва, музыка держит драйв и под фразой, голосу место вырезано; h: припев на добивающем ударе *//* x: дрифт, музыка главная: под фразой чуть ниже и с вырезом под голос. Между двумя фразами подряд музыка не подпрыгивает */if(!q&&duck){if(!rel)rel=now+.45;if(now<rel)return}else rel=0;/* r: песня со словами под речью уходит глубже; n: ноты под речью тише, но игру слышно */if(q!==duck){duck=q;rel=0;spk.duck(q==='x'?[.74,12000,-6]:q==='b'?[.74,12000,-7]:q==='h'?[.88,12000,-8]:q==='r'?[.33,3000]:q==='n'?[.5,8000]:q==='s'?[.42,6000]:q==='t'?[.46,2000]:q==='v'?[.55,4000]:q==='d'?[.34,2800]:q?[.42,2200]:null)}}

// --- речь
const SY=()=>{try{return window.speechSynthesis&&window.SpeechSynthesisUtterance?window.speechSynthesis:null}catch(e){return null}};
const grab=()=>{const s=SY();if(s)voices=s.getVoices().filter(v=>/^ru/i.test(v.lang))};
const pickV=v=>{const f=/milena|irina|svetlana|katya|google|female|жен/i,m=/yuri|pavel|dmitry|maxim|male|муж/i,w=v==='babushka'?f:m;return voices.find(x=>w.test(x.name)&&(w===f||!/female/i.test(x.name)))||voices[0]};
function hush(){const k=talk;talk=null;if(!k)return;clearTimeout(k.tm);if(k.mm)k.mm.stop();if(k.src)try{k.g.gain.setTargetAtTime(0,ctx.currentTime,.02);k.src.stop(ctx.currentTime+.12)}catch(e){}const s=SY();if(s&&k.u)s.cancel()}
// запись вместо синтезатора: тишину по краям срезаем, громкость ровняем; ведущий идёт через динамик, мегафон через свой рупор
async function rec(k,url,v){const r=await fetch(url);if(!r.ok)throw Error(r.status);const b=await ctx.decodeAudioData(await r.arrayBuffer());if(talk!==k||k.late)return;
  const d=b.getChannelData(0),n=d.length;let pk=0,a=0,z=n,q=0,m=0;for(let i=0;i<n;i++)pk=Math.max(pk,Math.abs(d[i]));if(!pk)throw Error('тишина');while(Math.abs(d[a])<pk*.03)a++;while(Math.abs(d[z-1])<pk*.03)z--;for(let i=a;i<z;i++)if(Math.abs(d[i])>pk*.05){q+=d[i]*d[i];m++}
  a=Math.max(0,a/b.sampleRate-.04);z=Math.min(b.duration,z/b.sampleRate+.1);const now=ctx.currentTime+.02,s=k.src=ctx.createBufferSource(),g=k.g=ctx.createGain();s.buffer=b;g.gain.value=Math.min(.9/pk,.2/Math.sqrt(q/m))*lv.speech;
  if(v==='megaphone'||v==='inspm'){const f=ctx.createBiquadFilter(),w=ctx.createWaveShaper(),l=ctx.createBiquadFilter(),o=ctx.createGain(),c=new Float32Array(257);for(let i=0;i<257;i++)c[i]=Math.tanh((i/128-1)*7)*.5;f.type='highpass';f.frequency.value=520;f.Q.value=1.4;l.type='lowpass';l.frequency.value=3100;l.Q.value=1.6;w.curve=c;o.gain.value=.55;s.connect(g);g.connect(f);f.connect(w);w.connect(l);l.connect(o);o.connect(sfxG)}
  else{s.connect(g);g.connect(v==='dj'?spk.air:sfxG)}
  s.onended=()=>{if(talk===k)talk=null};s.start(now,a,z-a);k.lim=now+z-a+.25;if(RADIO.onVoice)RADIO.onVoice(k.text,z-a,v)}
const bag={},recent=[];
const vkey=t=>nk(KEY.get(t)||''),live_=v=>VOX.has(v==='sneg'?'ny-sneg-1':v==='moroz'?'ny-moroz-1':v==='dj'&&ny?'ny-dj-3':'?');
// есть живые записи: выбираем из них, робота вперемешку не пускаем
function pickLine(id,L){const Q=L.filter(t=>VOX.has(vkey(t)));if(Q.length)L=Q;let b=bag[id];if(!b||!b.length){b=bag[id]=L.map((_,i)=>i);for(let i=b.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[b[i],b[j]]=[b[j],b[i]]}}let k=b.findIndex(i=>!recent.includes(L[i]));const s=L[b.splice(Math.max(k,0),1)[0]];recent.push(s);if(recent.length>14)recent.shift();return s}
const djPick=()=>ny?pickLine('ny:dj',DJN):pickLine('dj',DJ);
// площадь и дворы: сюда едут дрифтить под трек, ведущий с шутками молчит
let ld_=false;const loud=()=>typeof DRM!=='undefined'&&DRM.k>.3&&state==='play';
const levels=k=>{if(!ctx)return;const t=ctx.currentTime;master.gain.setTargetAtTime(muted?0:vol,t,.03);rad.gain.cancelScheduledValues(t);/* возврат после dip уже не нужен */rad.gain.setTargetAtTime(on?lv.radio*(ld_?1.18:1):0,t,k||.13);sfxG.gain.setTargetAtTime(lv.sfx,t,.03)};

const fxFar=[],now_=()=>party?pList()[pi]??pList()[0]:song;
// --- музыка сцены: готовая запись под поле, бой, срыв, лес и финиш. Идёт тем же путём, что радио, а радио ждёт под ней. Кто и когда зовёт: muz.js
// o: {id,buf,gain,loop:[a,b],bpm,ph,at(),fest()}; at: часы сцены, по ним музыка подстраивается; then(): что ставить, когда кончилась
const hold=()=>{if(sc&&cur&&cur.kind==='scene'&&cur.sc===sc){if(cur.mute)return;if(cur.rec){sc.pos=cur.where();return}let p=ctx.currentTime-cur.t0;if(sc.loop){const[a,b]=sc.loop;if(p>b)p=a+(p-a)%(b-a)}sc.pos=Math.max(cur.from,p)}};
// запись по частям, таблица в muz.js: P={имя:{a,b,to,pick}}. a, b: секунды файла по границам тактов; to: что дальше (своё имя: по кругу); pick: затакт, он звучит до a без низа, под уходящей музыкой.
// Следующая часть всегда заведена заранее, поэтому стык попадает в такт при любом рывке кадра
function recDeck(T0,o,part,off=0,fade=0){const S=strip(),g=ctx.createGain(),v=ctx.createGain(),b=60/o.bpm,Q=[],G=[];v.gain.value=o.gain||1;v.connect(g);g.connect(S.a);
  const on_=n=>{let q=Q[0];for(const x of Q)if(x.T<=n)q=x;return q},beatAt=n=>{const q=on_(n);return q.k+(n-q.T)/b};
  const add=(name,T,off=0,pick=0)=>{const n=ctx.currentTime,p=o.P[name],a=p.a+off,w=Q[Q.length-1];let x=Math.min(Math.max(.02,pick),a);if(T-x<n+.01)x=Math.max(.004,T-n-.01);const s=ctx.createBufferSource(),e=ctx.createGain(),k=w?Math.round(beatAt(T)):0;s.buffer=o.buf;s.connect(e);e.connect(v);
    e.gain.setValueAtTime(0,Math.max(0,T-x));e.gain.linearRampToValueAtTime(1,x>.1?T-x*.55:T);s.start(T-x,a-x);if(w){const m=w.e.gain;if(x>.1){m.setValueAtTime(1,Math.max(n,T-x));m.linearRampToValueAtTime(.55,T)}else m.setValueAtTime(1,T);m.linearRampToValueAtTime(0,T+.025);w.s.stop(T+.06)}
    Q.push({s,e,p,name,T,off,len:(p.b||o.buf.duration)-a,k,x})};
  const kill=q=>{try{q.s.stop()}catch(e){}q.e.disconnect()};
  const d={kind:'scene',rec:1,T0,sc:o,S,r:1,i:0,ci:0,end:0,from:0,t0:0,K:own_({g,crash(){},kill(){Q.forEach(kill);g.disconnect()}},S),beatAt,Q,
   c:{id:o.id,ev:[],cue:[],sec:[{id:'A',t:0}],mel:[],N:o.N||4,wide:1,beat:b,ph:o.ph,get dur(){const q=Q[Q.length-1];return q.p.to?1e9:q.T+q.len-d.t0}},
   where(n=ctx.currentTime){const q=on_(n);return{part:q.name,off:cl(q.off+n-q.T,0,Math.max(0,q.len+q.off-.05)),t:n-d.T0}},get part(){return on_(ctx.currentTime).name},
   // сетка всегда считается от файла: доля и такт там, где они в записи
   roll(n){const w=Q[Q.length-1];if(w.p.to&&w.T<n+.25&&!(d.till<w.T+w.len))add(w.p.to,w.T+w.len,0,o.P[w.p.to].pick);const q=on_(n);d.t0=q.T-q.p.a-q.off;while(Q.length>1&&Q[0]!==q&&Q[1].T+.2<n)kill(Q.shift())},
   jump(name,T,pick){const n=ctx.currentTime;while(Q.length>1&&Q[Q.length-1].T>n)kill(Q.pop());const m=Q[Q.length-1].e.gain;if(m.cancelAndHoldAtTime)m.cancelAndHoldAtTime(n);else{m.cancelScheduledValues(n);m.setValueAtTime(1,n)}m.linearRampToValueAtTime(1,n+.03);add(name,T,0,pick===undefined?o.P[name].pick:pick)},
   halt(t){for(const q of Q)try{q.s.stop(t)}catch(e){}}};
  const p=o.P[part],pk=fade?0:p.pick||0;add(part,T0,off,pk);{const q=Q[0],h=S.h.frequency;d.t0=q.T-q.p.a-q.off;d.from=q.p.a+q.off;if(q.x>.1){h.setValueAtTime(300,Math.max(0,T0-q.x));h.setValueAtTime(300,Math.max(0,T0-.03));h.exponentialRampToValueAtTime(10,T0)}if(fade){g.gain.setValueAtTime(0,Math.max(0,T0-.02));g.gain.linearRampToValueAtTime(1,T0+fade)}}return d}
// тишина по сценарию: эфир занят, но молчит
const muteDeck=(T,o)=>({kind:'scene',mute:1,sc:o,S:strip(),r:1,t0:T,from:0,i:0,ci:0,end:0,c:{id:o.id,ev:[],cue:[],sec:[{id:'A',t:0}],mel:[],N:4,wide:1,dur:1e9,beat:.5},K:{g:ctx.createGain(),crash(){},kill(){}}});
function sceneDeck(t0,fade){const o=sc;if(o.mute)return muteDeck(t0,o);if(o.P){const p=o.pos;o.pos=undefined;if(p){const d=recDeck(t0,o,p.part,p.off,.4);d.T0-=p.t;return d}return recDeck(t0,o,o.go,0,o.in_||0)}const q=o.at&&o.at(),from=cl(q!=null?q+Math.min(.3,ctx.outputLatency||0)+Math.max(0,t0-ctx.currentTime):o.pos??(o.loop?o.loop[0]:0),0,o.buf.duration-.05),S=strip(),g=ctx.createGain(),v=ctx.createGain(),s=ctx.createBufferSource();s.buffer=o.buf;v.gain.value=o.gain||1;s.connect(v);v.connect(g);g.connect(S.a);if(o.loop){s.loop=true;s.loopStart=o.loop[0];s.loopEnd=o.loop[1]}s.start(t0,from);
  return{kind:'scene',sc:o,s,S,r:1,last:t0,seek:t0,t0:t0-from,from,i:0,ci:0,end:0,c:{id:o.id,ev:[],cue:[],sec:[{id:'A',t:0}],mel:[],N:4,wide:1,dur:o.loop?1e9:o.buf.duration,beat:60/(o.bpm||120),ph:o.ph||0},halt(t){try{s.stop(t)}catch(e){}},K:own_({g,crash(){},kill(){try{s.stop()}catch(e){}g.disconnect()}},S)}}
// бой идёт по кадрам: отстал кадр, чуть замедляем запись, сильно разошлись, переставляем
function follow(d,now){if(d.mute||!d.sc.at||now<d.last)return;d.t0-=(d.r-1)*(now-d.last);d.last=now;const q=d.sc.at();let r=1;if(q!=null){const e=q+Math.min(.3,ctx.outputLatency||0)-(now-d.t0);if(Math.abs(e)>.13){if(now-d.seek>.35)swap(sceneDeck(now+.02),now+.02,.03);return}r=1+cl(e*.6,-.04,.04)}if(r!==d.r){d.r=r;d.s.playbackRate.setValueAtTime(r,now)}}
// чему играть, когда сцена отпустила радио
const go=T=>!party&&!sc&&!soft&&chasing()&&(!isOwn(song)||info(song).game)?chaseDeck(T,0):back(T);
const RADIO=window.RADIO={onText:null,loops:1,map:null,mild:null,all:false,square:()=>[],mumble:true,station:'Радио «Обочина», 101 и 7',
 init(c,dest){if(ctx)return RADIO;ctx=c;buffers(c);master=c.createGain();master.gain.value=muted?0:vol;master.connect(Soft(c,dest||c.destination));rad=c.createGain();rad.gain.value=on?lv.radio:0;rad.connect(master);sfxG=c.createGain();sfxG.gain.value=lv.sfx;sfxG.connect(master);
  spk=Speaker(c,rad);fx=Fx(c,sfxG);grab();const s=SY();if(s&&s.addEventListener)s.addEventListener('voiceschanged',grab);c.addEventListener('statechange',()=>{const r=c.state==='running',d=cur;if(!r)hush();if(d&&d.own&&d.on){if(r)d.play();else d.p.el.pause()}});return RADIO},
 get on(){return on},get loud(){return loud()},get track(){return info(now_()).id},get title(){return!party&&sc&&sc.name||info(now_()).name},get speaking(){return talk?talk.v:''},get moodNow(){return mood},
 // новогодний выпуск: свои песни, реплики и события; без него всё как раньше
 season(b){b=!!b;if(b===ny)return;ny=b;if(isOwn(song))return;const s=b?7:[4,5,7].includes(song)?6:song;if(s===song)return;song=s;if(party)pi=0;resume=null;brk=0;if(!ctx||!on||!cur||cur.kind!=='song'||party)return;const n=ctx.currentTime;spk.hiss(n+.01,.5);if(talk&&talk.v==='dj')hush();swap(songDeck(n+.4),n+.06,0,.03)},
 // доля играющей музыки (дробная, растёт с начала трека) или null: тишина, заставка, выключено
 get beat(){if(!ctx||!on||muted||!vol||!lv.radio||ctx.state!=='running')return null;const n=ctx.currentTime;for(const d of cur?[cur,...old]:old)if(n>=d.t0+d.from&&n<(d.dead?d.end-.4:d.t0+d.c.dur))return d.rec?Math.max(0,d.beatAt(n)):d.kind==='break'||d.kind==='scene'&&!d.sc.bpm?null:d.kind==='scene'?Math.max(0,(n-d.t0-d.c.ph)/d.c.beat):d.own?Math.max(0,(n-d.t0-d.c.ph)/d.c.beat+1):(n-d.t0)/d.c.beat;return null},
 // то же, что power, но без щелчка и шипения: музыка уходит под ролик и возвращается точно в указанный миг. lead: через сколько секунд первая доля
 quiet(b,lead=0){b=!!b;if(b===on)return;on=b;if(!ctx)return;const n=ctx.currentTime;if(!on){froz=null;keep();swap(null,n+.12,0,undefined,1);const L=old.filter(d=>d.own);setTimeout(()=>{for(const d of L)if(old.includes(d)){d.K.kill();old.splice(old.indexOf(d),1)}},900);if(talk&&talk.v==='dj')hush()}
  else{const T=n+Math.max(.06,lead),c=chasing()&&!party&&!soft&&!sc&&(!isOwn(song)||info(song).game);cur=c?chaseDeck(T,0):back(T);if(cur){if(c&&cur.K.rise){if(lead>.4)cur.K.rise(n+.04,0,T-n-.04,.5);cur.K.crash(T,0,1,.5)}else if(cur.rec)still=T+3.5;else{const g=cur.K.g.gain;g.setValueAtTime(.0001,n);g.setValueAtTime(.0001,T);g.linearRampToValueAtTime(1,T+.7)}}}levels()},
 power(b){b=!!b;if(b===on)return;on=b;if(!ctx)return;/* пауза останавливает и звук: если мир стоял, музыка идёт дальше с той же доли, без щелчка и настройки */if(!on&&cur){fx.click(ctx.currentTime);froz={t:ctx.currentTime,rev,resume,pres};keep();froz.pos=sc&&sc.pos;if(talk&&talk.v==='dj')hush();levels();return}if(on&&froz){const f=froz;froz=null;if(cur&&f.rev===rev&&ctx.currentTime-f.t<.5){resume=f.resume;pres=f.pres;if(sc)sc.pos=undefined;levels();return}if(cur){for(const d of[cur,...old])if(d.own){d.p.el.pause();d.K.kill();d.S=null}old=old.filter(d=>d.S);if(cur.S)swap(null,ctx.currentTime+.02,0,.03);else cur=null}if(sc&&sc.P){cur=back(ctx.currentTime+.12);levels();return}}
  fx.click(ctx.currentTime);if(!on){keep();swap(null,ctx.currentTime+.05);for(const d of old.filter(d=>d.own)){d.p.el.pause();d.K.kill();old.splice(old.indexOf(d),1)}if(talk&&talk.v==='dj')hush()}else{const T=ctx.currentTime+.45;spk.hiss(ctx.currentTime+.02,.5);cur=chasing()&&!party&&!isOwn(song)&&!soft&&!sc?chaseDeck(T,0):back(T)}levels()},
 next(){rev++;if(soft||sc&&sc.soft&&!party){RADIO.drop();return}if(staged())return;if(sc&&!party){if(!sc.loop&&!sc.P||sc.id==='fight'/* битву не листают, как и раньше */||!ctx||!on)return;const o=sc;sc=null;lone=1;if(o.P&&info(song).name===o.f){song=after();resume=null}const n=ctx.currentTime;spk.hiss(n+.01,.5);swap(go(n+.4),n+.06,0,.03);emit(RADIO.title,'song');return}if(party)pi=(pi+1)%pList().length;else{song=after();resume=null;brk=0}if(!ctx||!on)return;const n=ctx.currentTime;spk.hiss(n+.01,.5);if(talk&&talk.v==='dj')hush();if(party){swap(partyDeck(n+.4),n+.06,0,.03);if(!cur.own)emit(RADIO.title,'song')}else if(mood==='chase'&&!isOwn(song)){swap(chaseDeck(n+.4,0),n+.06,0,.03);emit(ALL[song].name,'song')}else swap(songDeck(n+.4),n+.06,0,.03)},
 mood(m){if(!['drive','chase','talk'].includes(m)||m===mood)return;const was=mood;mood=m;if(!ctx||!on||party||staged()||soft||sc)return;if(m==='chase'){if(mapped())return;if(cur&&cur.own&&!cur.own.game)return; // трек игрока не прерываем, из папки игры уступает погоне
   keep();const T=grid(false);swap(chaseDeck(T,0),T)}else if(was==='chase'&&(!cur||cur.kind==='chase')){const T=edge(),d=back(T);swap(d,T,.35);if(d)d.K.crash(T,0,1,.5)}},
 // площадка: с ближайшего такта новогодний рейв (в обычном выпуске дорожный) или трек игрока, по кругу и без ведущего
 party(b){b=!!b;if(b===party)return;rev++;pi=0;pres=null;if(b)sc=null;if(!ctx||!on){party=b;return}const T=edge(b&&staged()?{at:'beat',lead:.2}:{w:b&&fin?1.4:2});/* пьеса нот уже доиграла: ждать такта значит молчать */if(b){if(cur&&cur.kind!=='chase')keep();party=true;swap(partyDeck(T),T);if(!cur.own)emit(RADIO.title,'song')}else{const x=now_()===song;party=false;if(x){song=after();resume=null}const c=chasing()&&!isOwn(song);swap(c?chaseDeck(T,0):back(T),T,c?0:.35)}},
 get partyOn(){return party},
 // своя партия поверх эфира (дорожки с нотами): c как у compile, kit строит оркестр, from в секундах. Прежняя музыка потом вернётся сама
 stage(c,kit,from=0){if(!ctx||!on||party||ctx.state!=='running')return null;rev++;lone=0;sc=null;const n=ctx.currentTime;let T=grid(false);if(T<n+.25||T>n+.9)T=n+.35;if(talk&&talk.v==='dj')hush();keep();swap(mk(c,T,'stage',from,kit),T);return cur},
 unstage(){if(!ctx||!staged())return;const T=ctx.currentTime+.12;swap(on?chasing()&&!isOwn(song)?chaseDeck(T,0):back(T):null,T)},
 // тихое начало: lull(f) ставит подачу, lull(null) снимает; turn: следующий кусок с ближайшей доли или такта; drop: песня сразу с удара, возвращает его время
 lull(f){rev++;soft=f;sc=null;resume=null;brk=0;if(!ctx||!on||party)return;const T=ctx.currentTime+.12;swap(back(T),T,.3)},
 turn(bar){if(!soft||!ctx||!on||party)return;const T=grid(bar);swap(back(T),T,.08,.03)},
 drop(){if(!RADIO.soft)return 0;rev++;soft=sc=null;lone=1;resume=null;brk=0;if(!ctx||!on||party)return 0;const n=ctx.currentTime;let T=grid(false);while(cur&&T<n+.4)T+=cur.c.beat;evT=lastAuto=T;/* ведущий ждёт: его слова приглушали бы первый такт рейва */if(isOwn(song)){swap(songDeck(T,info(song).drop||0),T);if(info(song).drop)emit(RADIO.title,'song')}else{const c=compile(ALL[song],plays[song]),q=c.sec.find(q=>q.id==='D');swap(mk(c,T,'song',q?q.t:0),T);emit(ALL[song].name,'song')}return T},
 // сцена: scene(o) ставит запись поверх эфира, scene(null) отдаёт эфир обратно. Свой трек игрока главнее
 // fade числом: сразу, как для боя и срыва. Иначе {part,at,lead,w,L,in_,hit,over}: смена на границе такта (edge) с уходом за L секунд; part той же записи: прыжок внутри неё. Возвращает миг, на котором вступит
 scene(o,fade=.5){if(o){const q=typeof fade==='number'?null:fade||{};if(q&&q.over)soft=null;if(party||soft||staged()&&!(q&&q.over)||isOwn(song)&&!info(song).game)return false;if(sc===o&&!(q&&q.part))return true;rev++;lone=0;const same=sc===o&&cur&&cur.rec&&cur.sc===o;if(ctx&&on&&!sc)keep();sc=o;if(q){o.go=q.part;o.in_=q.in_||0;o.pos=undefined}if(!ctx||!on)return true;
   if(!q){const T=ctx.currentTime+.06;swap(sceneDeck(T),T,fade,fade?.18:.03);return T}const T=q.T||edge(q);if(same)cur.jump(q.part,T);else swap(sceneDeck(T),T,0,undefined,q.L||1.8,q.low);if(q.hit)still=Math.max(still,T+3.5);if(o.name&&!same)emit(o.name,'song');return T}
  if(!sc)return true;rev++;sc=null;if(!ctx||!on||!cur||cur.kind!=='scene')return true;const T=grid(false);swap(go(T),T,.5,.25);return true},
 get sceneId(){return sc?sc.id:''},
 get soft(){return !!soft||!party&&!!sc&&!!sc.soft},get nextUrl(){return info(song).url||''},
 // праздник демки: то же, что party, но сразу с «Ёлки боком» и её вступления; N листает дальше
 finale(b){b=!!b;if(b){if(party&&fin)return;if(party)RADIO.party(false);fin=true;pn=0}RADIO.party(b);if(!b)fin=false},
 // треки игрока [{id,name,url,party,bpm,ph,gain,dur,prep}]; play: сразу поставить этот
 own(L,play){rev++;own=L;for(const id of POOL.keys())if(!L.some(t=>t.id===id)){const P=POOL.get(id);POOL.delete(id);if(resume&&resume.song===id)resume=null;if(cur&&cur.own&&cur.own.id===id){if(song===id)song=rota()[0];const T=ctx.currentTime+.1;swap(party?partyDeck(T):mood==='chase'&&!isOwn(song)?chaseDeck(T,0):songDeck(T),T)}for(const p of P){p.el.onerror=null;p.el.pause();p.el.removeAttribute('src');p.el.load()}}
  if(isOwn(song)&&!L.some(t=>t.id===song))song=rota()[0];const f=rota()[0];if(play&&rota().includes(play)&&!party){soft=sc=null;song=play;resume=null;brk=0;if(ctx&&on&&mood!=='chase'){const n=ctx.currentTime;swap(songDeck(n+.3),n+.06)}}else if(isOwn(f)&&!isOwn(song)){if(!cur&&!resume)song=f;else up=f}},
 tick(){if(ctx&&ctx.state!=='closed')pump()},
 volume(v){vol=cl(+v||0,0,1);if(!vol)hush();levels()},
 mute(b){muted=!!b;if(muted)hush();levels()},
 levels(o,k){Object.assign(lv,o);levels(k)}, // баланс внутри модуля: radio, speech, sfx; k: насколько плавно меняется музыка
 // key: имя записи в voice/ без расширения; реплики из списков находят его сами
 say(text,voice='dj',key){const P=VO[voice]||VO.dj;if(!VO[voice])voice='dj';if(voice!=='moroz'&&voice!=='sneg')emit(text,'talk',{voice});if(!ctx||muted||!vol||ctx.state!=='running'||(voice==='dj'&&!on)||(talk&&VO[talk.v].p>P.p))return false;
  const s=SY(),was=!!talk;hush();const k=talk={v:voice,text,lim:ctx.currentTime+est(text)*2+2};if(voice==='megaphone')fx.squeal(ctx.currentTime);
  const synth=()=>{if(s&&voices.length){const u=k.u=new SpeechSynthesisUtterance(text);u.lang='ru-RU';u.voice=pickV(voice);u.pitch=P.pitch;u.rate=P.rate;u.volume=cl(vol*lv.speech,0,1);u.onstart=()=>{k.ok=1};u.onend=u.onerror=()=>{if(talk===k)talk=null};k.tm=setTimeout(()=>{if(talk===k){s.speak(u);setTimeout(()=>{if(talk===k&&!k.ok)hush()},4000)}},was?90:voice==='megaphone'?200:0)}
  else if(RADIO.mumble){k.mm=fx.mumble(ctx.currentTime+.08,text,P,voice==='dj'?spk.air:sfxG);k.lim=k.mm.end}else k.lim=ctx.currentTime+est(text)};
  const url=VOX.get(nk(key||KEY.get(text)||''));/* у кого живой голос, за того робот не говорит: без записи останется субтитр */const own_=live_(voice);if(!url&&own_){talk=null;if(RADIO.onVoice)RADIO.onVoice(text,0,voice);return false}if(!url)synth();else{const no=()=>{if(talk===k&&!k.src&&!k.late){k.late=1;if(own_)talk=null;else synth()}};k.tm=setTimeout(no,1500);rec(k,url,voice).then(()=>{if(k.src)clearTimeout(k.tm)},no)}return true},
 // записи: load() перечитывает voice/, has(ключ); keys(группа, реплики, голос) заводит ключи, lines() отдаёт сценарий для микрофона
 voices:{async load(){const L=await dir('voice');VOX.clear();for(const k in bag)delete bag[k];/* там номера строк прежнего набора */for(const f of L)VOX.set(nk(f.name),f.url);
  // записи держим под рукой, чтобы фраза не отставала от картинки
  for(const f of L)fetch(f.url).then(r=>r.ok?r.blob():null).then(b=>{const k=nk(f.name);if(b&&VOX.get(k)===f.url)VOX.set(k,URL.createObjectURL(b))}).catch(()=>0);return VOX.size},has:k=>VOX.has(nk(k)),get size(){return VOX.size}},keys,dir,
 lines:()=>SCR.map(q=>({...q,rec:VOX.has(nk(q.key))})),
 hush,
 dj(){if(!on||sung()||loud()||ctx&&ctx.currentTime<still)return null;const s=djPick();if(ctx)lastAuto=ctx.currentTime;RADIO.say(s,'dj');return s},
 // мелкие события не чаще раза в 9 с, чтобы ведущий не тараторил
 event(n){const N=ny&&EVN[n],L=N||EV[n];if(!L||!on||staged()||sung()||loud()&&!/party|escaped/.test(n))return null;const t=ctx?ctx.currentTime:0;if(t<still&&!/party|escaped/.test(n)||t<still-2.2)return null;/* удар не перебиваем */if(sc&&sc.soft&&!party&&/rain|snow|night|ny_moroz|ny_tree/.test(n))return null;/* в завязке про погоду молчим: фраза легла бы на первый удар, скажет после */if(/dog|hole|rain|snow|night|ny_moroz|ny_mandarin|ny_tree|ny_salute/.test(n)&&(talk||t-evT<9||PARTY.st===2||window.STORY&&STORY.busy)||/crash|escaped/.test(n)&&window.STORY&&STORY.busy)return null;const s=pickLine(N?'ny:'+n:n,L);evT=lastAuto=t;RADIO.say(s,'dj');return s},
 // k — громкость: дальние звуки идут через отдельные ступени
 // музыка на миг уступает удару и сама возвращается: k до какой доли, d секунд
 dip(k=.35,d=.7){if(!ctx)return;const t=ctx.currentTime,w=on?lv.radio*(ld_?1.18:1):0;rad.gain.cancelScheduledValues(t);rad.gain.setTargetAtTime(w*k,t,.045);rad.gain.setTargetAtTime(w,t+d,.32)},
 sfx(n,a,k=1){if(!(ctx&&ctx.state==='running'&&fx[n]&&n!=='idle'&&n!=='mumble'))return;const i=k>.7?0:k>.38?1:k>.16?2:3;if(i&&!fxFar[i]){const g=ctx.createGain();g.gain.value=[1,.5,.24,.1][i];g.connect(sfxG);fxFar[i]=Fx(ctx,g)}(i?fxFar[i]:fx)[n](ctx.currentTime+.005,a)},
 setSiren(g,r){if(ctx)fx.setSiren(g,r)},
 // проверка без звуковой карты: трек (номер, id), 'break' или 'sfx:имя' -> Promise<AudioBuffer>
 async renderOffline(track,seconds,o={}){const sr=o.rate||44100,c=new OfflineAudioContext(1,Math.ceil(seconds*sr),sr);if(/^sfx:/.test(track)){const x=Fx(c,c.destination),n=track.slice(4);if(n==='mumble')x.mumble(.05,o.arg||DJ[0],VO.dj,Speaker(c,c.destination).air);else x[n](.05,o.arg);return c.startRendering()}
  const S=Speaker(c,c.destination),tr=ALL[track]||[...ALL,...XT].find(t=>t.id===track),K=Kit(c,S.inp,tr?60/tr.bpm:.56,tr&&tr.top);S.wide(o.wide??(tr&&tr.style==='rave'?.7:0),1);const from=o.from||0;let t=0;for(let p=o.pass||0;t<seconds+from;p++){const q=track==='break'?compileBreak(5):compile(tr,p,o.shift||0,o.loop?tr.loop:undefined);for(const e of q.ev)if(t+e.t<seconds+from&&t+e.t>=from&&(!o.pick||o.pick(e)))K[e.n](t+e.t-from+.01,e.k,e.d,e.v,e.x);t+=q.dur}return c.startRendering()},
 _:{Kit,Speaker,get ctx(){return ctx},get rad(){return rad},TR,NY,RV,XT,rota,buffers,DJN,EVN,compile,bars,chord,midi,DJ,EV,get cur(){return cur},get old(){return old},edge,get still(){return still},get voices(){return voices.length}}};
RADIO.voices.load().catch(()=>0);
})();
