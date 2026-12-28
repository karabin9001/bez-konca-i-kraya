// Тихое начало демки: своя спокойная пьеса «Снег на капоте» вместо рейва, вздохи камеры и стартёр. Рейв включается потом одним ударом. window.CALM
// Есть запись «На цыпочках шин» (muz.js), играет она, а эта пьеса остаётся запасной: облёт тогда чуть медленнее, 90 ударов вместо 96, и остановки камеры так же попадают в долю.
// Части: A под завязку (места ударов совпадают с остановками камеры, 9,5 такта), B едем, C нарастание по кругу, пока не пойман первый подарок. Отдаёт их радио через RADIO.lull
window.CALM=(()=>{
const {bars,midi}=RADIO._,BPM=96,S=60/BPM,C={on:false,ph:'',t:0,BPM,BAR:S*4,Z:330,ZC:128,rec:false,k:1};
const N=s=>s.split(' ').map(midi),hz=m=>440*Math.pow(2,(m-69)/12);
const PAD={dm:N('f3 a3 c4 e4'),bb:N('f3 a3 d4'),fa:N('f3 a3 c4 g4'),c:N('e3 g3 c4 d4'),gm:N('f3 a#3 d4 a4'),as:N('e3 a3 d4 g4'),a:N('e3 g3 c#4 a4')},SUB={dm:38,bb:34,fa:33,c:36,gm:31,as:33,a:33};
// тема: полторы доли, качание, и последняя нота отвечает прошлому такту
const HOOK=['f5:1 e5:.5 d5:1 a4:1.5','d5:1 c5:.5 d5:1 f5:1.5','a5:1 g5:.5 f5:1 c5:1.5','e5:1 d5:.5 e5:1 g5:1.5','bb5:1 a5:.5 g5:1 d5:1.5','a5:1 g5:.5 f5:1 d5:1.5','f5:1 g5:.5 f5:.5 d5:2','e5:1.5 d5:.5 c#5:2'].map(s=>bars(s)[0]);

// --- партитура: события [доля, инструмент, нота, длина в долях, сила]
function sheet(id,beats,f,name){const ev=[],a=(b,n,k,d,v,x)=>ev.push({t:b*S,n,k,d:d*S,v,x}),tune=(b,i,v,n='felt',up=0)=>{for(const o of HOOK[i])if(o.m)a(b+o.b,n,o.m+up,o.d,v*(o.b?.86:1))};
  f(a,tune);ev.sort((p,q)=>p.t-q.t);return{id,ev,cue:name?[{t:0,kind:'song',text:name}]:[],sec:[{id,t:0}],mel:[],dur:beats*S,beat:S,N:4,wide:1}}
const bar=(a,b,c,d=3.9,v=1,cut=900)=>{a(b,'pad',PAD[c],d,.8*v,cut);a(b,'sub',SUB[c],d*.9,.75*v)};
const NAME='«Снег на капоте»';
const partA=sheet('calmA',38,(a,T)=>{
  bar(a,0,'dm',7.6,.7,520);a(1.5,'box',81,2,.42);a(2.5,'box',86,2,.36);a(3.5,'box',88,3,.42);a(5,'box',81,2,.3);
  a(5,'felt',69,1,.32);a(5.5,'felt',74,1,.36);a(6,'felt',76,2,.42);
  bar(a,8,'dm',3.9,1,800);T(8,0,.62);bar(a,12,'bb',3.9,1,850);T(12,1,.62);for(let i=8;i<20;i++)a(i,'heart',0,.3,i%2?.22:.4);
  bar(a,16,'fa',3.9,1.05,950);T(16,2,.68);a(18.5,'box',84,2,.25);
  // Дед Мороз на горизонте: шире и выше
  bar(a,20,'gm',3.9,1.25,1500);T(20,4,.72);T(20,4,.3,'box',12);a(20,'bell',50,4,.5);bar(a,24,'c',1.9,1.1,1200);a(24,'felt',79,1.5,.6);a(25.5,'felt',76,.5,.5);
  // сани: одна шкатулка
  bar(a,26,'dm',3.9,.62,560);bar(a,30,'bb',1.9,.6,560);for(const[b,m,v]of[[26,81,.5],[27,77,.4],[27.5,76,.4],[28,74,.46],[29.5,72,.36],[30,74,.46],[30.5,77,.38]])a(b,'box',m,2,v);
  // Кочка глохнет: музыка тоже
  a(32,'pad',PAD.as,.75,.6,900);a(32,'sub',33,.7,.6);a(32,'felt',69,.6,.5);a(34.5,'box',86,1.5,.22);
  [69,73,76,79].forEach((m,i)=>a(36+i*.5,'felt',m,.5,.34+i*.09));a(36,'pad',PAD.a,1.9,.6,1300)},NAME);
const partB=p=>sheet('calmB',32,(a,T)=>{['dm','bb','fa','c','gm','dm','bb','as'].forEach((c,i)=>{const b=i*4,P=PAD[c];if(i===7){a(b,'pad',PAD.as,1.9,.8,1000);a(b+2,'pad',PAD.a,1.9,.8,1200);a(b,'sub',33,3.6,.75)}else bar(a,b,c,3.9,1,950);T(b,i,.66);if(p||i>3)T(b,i,.2,'box',12);
    for(let k=0;k<8;k++)a(b+k*.5,'felt',P[[0,2,1,2,P.length-1,2,1,2][k]]+12,.6,k%4?.17:.22);a(b,'heart',0,.3,.62);a(b+1.5,'heart',0,.3,.34);a(b+2.5,'heart',0,.3,.5);a(b+1,'tick',0,.1,.34);a(b+3,'tick',0,.1,.4);if(i%2)a(b+3.5,'tick',0,.1,.22)})},p?'':NAME);
// нарастание: два такта по кругу, с каждым разом плотнее, дальше третьего не лезет
const partC=p=>sheet('calmC',8,a=>{const q=Math.min(p,2);a(0,'pad',PAD.as,3.95,1+.45*q,[900,1500,2200][q]);a(4,'pad',PAD.a,3.95,1.15+.5*q,[1200,1900,2600][q]);
  for(let k=0;k<16;k++)a(k*.5,'sub',33,.42,.5+.02*k);const st=q?.25:.5,M=[69,74,76,81,76,74];for(let k=0;k*st<8;k++)a(k*st,'felt',M[k%6]+(k*st>=4&&k%6===1?-1:0)+(q>1?12:0),.4,.3+.022*k*st+.10*q);
  for(let k=0;k<8;k+=q?1:2)a(k,'heart',0,.3,.7+.05*k);if(q)for(let k=6;k<8;k+=.5)a(k+.25,'heart',0,.2,.3+.05*k)},'');

// --- оркестр: войлочное пианино, шкатулка, тёплый ковёр, низ, сердце. Верх у всего срезан, шума в нём нет
const IR=new WeakMap(),WV=new WeakMap();
function room(ctx){let b=IR.get(ctx);if(!b){const n=ctx.sampleRate*1.9|0;b=ctx.createBuffer(2,n,ctx.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let l=0,m=0,s=c?77:31;for(let i=0;i<n;i++){s=(s*1664525+1013904223)>>>0;l+=.16*(s/2147483648-1-l);m+=.16*(l-m);d[i]=m*Math.exp(-i/n*5.5)*Math.min(1,i/300)}}IR.set(ctx,b)}return b}
function kit(ctx,dest){let w=WV.get(ctx);if(!w)WV.set(ctx,w=ctx.createPeriodicWave(new Float32Array(9),new Float32Array([0,1,.42,.2,.13,.06,.04,.02,.01])));
  const g=ctx.createGain(),lp=ctx.createBiquadFilter(),rv=ctx.createConvolver(),wet=ctx.createGain();lp.type='lowpass';lp.frequency.value=5200;lp.Q.value=.5;g.connect(lp);const lv=ctx.createGain();lv.gain.value=.44;/* тише рейва на 7-8 дБ, иначе удара не слышно */lp.connect(lv);lv.connect(dest);const bus=ctx.createGain();bus.connect(g);rv.buffer=room(ctx);wet.gain.value=.5;bus.connect(rv);rv.connect(wet);wet.connect(g);const dry=ctx.createGain();dry.connect(g);
  const osc=(t,e,f,dt,ty,to)=>{const o=ctx.createOscillator();typeof ty==='string'?o.type=ty:o.setPeriodicWave(ty);o.frequency.value=f;o.detune.value=dt;o.connect(to);o.start(t);o.stop(e);return o},dec=(t,v,d,to,a=.004)=>{const e=ctx.createGain();e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+a);e.gain.exponentialRampToValueAtTime(.0004,t+d);e.connect(to);return e},cut=(t,f0,f1,d,to)=>{const f=ctx.createBiquadFilter();f.type='lowpass';f.Q.value=.6;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);f.connect(to);return f};
  return{g,crash(){},kill(){g.disconnect();lp.disconnect();lv.disconnect();rv.disconnect()},
   felt(t,m,d,v){const L=Math.max(.7,Math.min(2.6,.9+d*1.1)),f=hz(m),e=dec(t,v*.36,L,bus,.008);osc(t,t+L,f,0,w,cut(t,Math.min(4200,f*6),Math.max(320,f*1.2),L*.5,e));osc(t,t+.09,f*.5,0,'sine',dec(t,v*.10,.08,dry,.003))},
   box(t,m,d,v){const f=hz(m);osc(t,t+1.8,f,3,'sine',dec(t,v*.22,1.7,bus));osc(t,t+.5,f*4,0,'sine',dec(t,v*.035,.4,bus));osc(t,t+.2,Math.min(4800,f*6.27),0,'sine',dec(t,v*.012,.12,bus))},
   bell(t,m,d,v){for(const[k,q,l]of[[1,.3,1],[2.01,.2,.8],[2.98,.12,.5],[4.2,.06,.35]])osc(t,t+4,hz(m)*k,0,'sine',dec(t,v*q*.6,3.8*l,bus,.01))},
   pad(t,n,d,v,x=900){const e=ctx.createGain(),p=e.gain,A=Math.min(.55,d*.3),R=.7;p.setValueAtTime(0,t);p.linearRampToValueAtTime(v*.058,t+A);p.setValueAtTime(v*.058,t+Math.max(A,d-.1));p.linearRampToValueAtTime(0,t+d+R);e.connect(bus);const f=ctx.createBiquadFilter();f.type='lowpass';f.Q.value=.5;f.frequency.setValueAtTime(x*.55,t);f.frequency.linearRampToValueAtTime(x,t+d);f.connect(e);for(const m of n)for(const c of[-8,7])osc(t,t+d+R,hz(m),c,'sawtooth',f)},
   sub(t,m,d,v){const e=ctx.createGain(),p=e.gain,A=Math.min(.05,d*.2);p.setValueAtTime(0,t);p.linearRampToValueAtTime(v*.17,t+A);p.linearRampToValueAtTime(v*.12,t+d*.8);p.linearRampToValueAtTime(0,t+d+.12);e.connect(dry);osc(t,t+d+.14,hz(m),0,'sine',e);const h=ctx.createGain();h.gain.value=.4;h.connect(e);osc(t,t+d+.14,hz(m+12),4,'triangle',h)},
   heart(t,m,d,v){osc(t,t+.3,92,0,'sine',dec(t,v*.42,.26,dry,.005)).frequency.exponentialRampToValueAtTime(43,t+.12)},
   tick(t,m,d,v){osc(t,t+.08,860,0,'sine',dec(t,v*.10,.06,bus,.002)).frequency.exponentialRampToValueAtTime(610,t+.05)}}}

// --- звуки завязки: вздох камеры с торможением и низкий удар, стартёр, чих. to: куда, t: когда
const NB=new WeakMap();
const soft=x=>{let b=NB.get(x);if(!b){const n=x.sampleRate*2|0;b=x.createBuffer(1,n,x.sampleRate);const d=b.getChannelData(0);let l=0,m=0;for(let i=0;i<n;i++){l+=.10*(Math.random()*2-1-l);m+=.10*(l-m);d[i]=m*9}NB.set(x,b)}return b};
const env=(x,p,t,L)=>{p.setValueAtTime(0,t);for(const[a,v]of L)p.linearRampToValueAtTime(v,t+a)};
// L — длина рывка, самый быстрый миг на 0,42; удар ровно в остановку
function whoosh(x,to,t,L,k=1){const s=x.createBufferSource(),f=x.createBiquadFilter(),l=x.createBiquadFilter(),v=x.createGain(),P=t+L*.42;s.buffer=soft(x);s.loop=true;f.type='bandpass';f.Q.value=1.1;f.frequency.setValueAtTime(150,t);f.frequency.exponentialRampToValueAtTime(720,P);f.frequency.exponentialRampToValueAtTime(170,t+L*1.05);l.type='lowpass';l.frequency.value=1500;env(x,v.gain,t,[[L*.2,.12*k],[L*.42,.62*k],[L*.7,.24*k],[L*1.1,0]]);s.connect(f);f.connect(l);l.connect(v);v.connect(to);s.start(t);s.stop(t+L*1.2);
  const o=x.createOscillator(),e=x.createGain();o.frequency.setValueAtTime(70,t);o.frequency.exponentialRampToValueAtTime(190,P);o.frequency.exponentialRampToValueAtTime(60,t+L);env(x,e.gain,t,[[L*.42,.13*k],[L,0]]);o.connect(e);e.connect(to);o.start(t);o.stop(t+L+.05);hit(x,to,t+L,k*.8)}
function hit(x,to,t,k=1,f0=88,f1=34,d=.9){const o=x.createOscillator(),v=x.createGain();o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+.16);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.40*k,t+.006);v.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(v);v.connect(to);o.start(t);o.stop(t+d)}
// стартёр: жужжит толчками. ok: схватил
function crank(x,to,t,d,ok){const o=x.createOscillator(),h=x.createOscillator(),l=x.createBiquadFilter(),v=x.createGain(),m=x.createOscillator(),q=x.createGain(),am=x.createGain();o.type='sawtooth';h.type='square';for(const z of[o,h]){z.frequency.setValueAtTime(z===o?74:148,t);z.frequency.linearRampToValueAtTime(z===o?(ok?112:58):(ok?224:117),t+d);z.connect(l)}l.type='lowpass';l.frequency.value=680;l.Q.value=2;am.gain.value=.6;m.frequency.value=8.5;q.gain.value=.4;m.connect(q);q.connect(am.gain);l.connect(am);am.connect(v);env(x,v.gain,t,[[.03,.13],[d-.05,.12],[d,0]]);v.connect(to);for(const z of[o,h,m]){z.start(t);z.stop(t+d+.02)}if(ok)hit(x,to,t+d,.5,120,48,.35)}
function cough(x,to,t,n=2){for(let i=0;i<n;i++)hit(x,to,t+i*.19+(i>1?.12:0),.55-.1*i,150-20*i,52,.16)}
// перед ударом рейва: подъезд тоном вверх, потом бум
function boom(x,to,t){const n=x.currentTime,o=x.createOscillator(),v=x.createGain(),a=Math.max(n,t-.5);o.type='triangle';o.frequency.setValueAtTime(110,a);o.frequency.exponentialRampToValueAtTime(880,t);v.gain.setValueAtTime(0,a);v.gain.linearRampToValueAtTime(.16,t-.03);v.gain.linearRampToValueAtTime(0,t);o.connect(v);v.connect(to);o.start(a);o.stop(t+.02);hit(x,to,t,1.5,110,30,1.5)}
let bus=null;const out=()=>{if(!A||A.x.state!=='running')return null;if(!bus){bus=A.x.createGain();bus.connect(A.out)}return bus};
for(const[k,f]of Object.entries({whoosh,hit,crank,cough}))C[k]=(d,...a)=>{const b=out();if(k==='whoosh')a[0]/=C.k;if(b)f(A.x,b,A.x.currentTime+.01+d,...a)};
C.hushFx=()=>{if(!bus)return;const b=bus,T=A.x.currentTime;bus=null;b.gain.setTargetAtTime(0,T,.06);setTimeout(()=>b.disconnect(),700)};

// --- ход: радио просит следующий кусок
let el=0,nb=0,nc=0,pre=null;
const next=T=>{if(el<.2)return null;const n=RADIO._.ctx.currentTime;if(C.ph==='A'){const f=INTRO.t+Math.max(0,T-n);if(f<partA.dur-.15)return{c:partA,kit,from:f};C.ph='B'}return C.ph==='C'?{c:partC(nc++),kit,from:0}:{c:partB(nb++),kit,from:0}};
// насколько музыка впереди картинки, секунды; null: сверять не с чем
C.err=()=>{const d=C.on&&RADIO._.cur;if(d&&d.rec&&C.rec&&d.sc.id==='cypa'&&RADIO._.ctx.state==='running')return(RADIO._.ctx.currentTime-d.T0-Math.min(.5,(A&&A.x.outputLatency)||0))*C.k-INTRO.t;if(!d||d.c!==partA||RADIO._.ctx.state!=='running')return null;return RADIO._.ctx.currentTime-d.t0-Math.min(.5,(A&&A.x.outputLatency)||0)-INTRO.t};
C.start=intro=>{C.on=true;C.ph=intro?'A':'B';el=nb=nc=0;C.t=0;C.rec=!!(window.MUZ&&MUZ.calm(intro?'zav':'zan'));C.k=C.rec?90/BPM:1;if(!C.rec)RADIO.lull(next)};
C.off=()=>{C.hushFx();pre=null;if(!C.on)return;C.on=false;C.ph='';if(C.rec)return;/* запись сменит карта сцен */if(RADIO.soft)RADIO.lull(null)};
// облёт кончился: вступает певец, «Тихо в кабине», с той же доли такта
C.go=()=>{if(C.on&&C.rec&&C.ph==='A'){C.ph='B';MUZ.calmGo()}};
C.skip=()=>{C.hushFx();if(C.rec)return C.go();if(C.on&&C.ph==='A'){C.ph='B';if(el>=.2)RADIO.turn(false)}};
C.drop=()=>{if(!C.on)return 0;C.on=false;C.ph='';const T=window.MUZ&&MUZ.drop()||RADIO.drop(),b=out();if(T&&b)boom(A.x,b,T);if(NY.on&&play_())NY.fire(calm?1:4);return T||0};const play_=()=>state==='play';
C.step=dt=>{if(!C.on)return;el+=dt;C.t+=dt;if(!RADIO.soft){C.on=false;C.ph='';return}/* N или свой трек: рейв уже позвали */if(INTRO.on)return;const z=car.pos.z;
  if(C.ph==='B'&&!C.rec&&(DEMO.st>0&&z>C.ZC||z>C.Z-120)){C.ph='C';RADIO.turn(true);const u=RADIO.nextUrl;if(u&&!pre){pre=new Audio();pre.preload='auto';pre.src=u}}
  if((window.ZAV?ZAV.hit:DEMO.got>0)||z>C.Z)C.drop()};
C._={partA,partB,partC,kit,whoosh,hit,crank,cough,boom,S};return C})();
