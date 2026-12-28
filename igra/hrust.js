// Звук снега под Кочкой: один удар на одно событие, мелочь сливается в хруст. window.HRUST
// Было: пока машина пашет целину, тройной удар шёл по таймеру каждые 1,72 с, один и тот же. Теперь удар звучит, когда бампер и правда вошёл в новый снег, а между ударами хрустит сама пахота.
// Только звук. Физику, частицы и камеру не трогает. Верх срезан на 2 кГц, шипеть нечему
window.HRUST=(()=>{
let sd_=(Date.now()%2147483000)+1;const J=()=>(sd_=sd_*16807%2147483647)/2147483647/* свой жребий, чтобы не трогать общий */,H={n:0,m:0,log:null,J,seed(v){sd_=v}},r=(a,b)=>a+(b-a)*J();let S=null,ps_=0,pb=0,pm=0,P=0,ml=0,gap=0,last=0,lt=9,bt=9,bk=0,gt=0,vi=-1,vj=-1,di=0,dt_=9,dm=0;
// удар: высота в начале и в конце, длина, срез и длина шума, сколько комьев сыплется следом
const V=[[92,38,.24,430,.20,4],[74,33,.34,300,.30,6],[112,47,.17,640,.13,3],[64,30,.42,250,.36,7],[84,42,.27,520,.23,5]];
// хруст: россыпь мелких щелчков, 7,3 с и замкнута сама на себя, стыка нет. Считаем порциями, чтобы не было рывка; два слоя с разным ходом не совпадают минутами
function build(){const x=A.x,n=x.sampleRate*7.3|0,b=x.createBuffer(1,n,x.sampleRate),f=x.createBiquadFilter(),f2=x.createBiquadFilter(),g=x.createGain(),bus=x.createBiquadFilter();bus.type=f.type=f2.type='lowpass';bus.frequency.value=2000;bus.Q.value=.5;f.frequency.value=700;f.Q.value=.6;f2.frequency.value=1500;f2.Q.value=.5;g.gain.value=0;f.connect(f2);f2.connect(g);g.connect(bus);bus.connect(A.out);S={x,b,d:b.getChannelData(0),n,i:0,N:1500,f,g,bus,s:[]}}
function grains(k){const{d,n}=S;for(;k>0&&S.i<S.N;k--,S.i++){const s=J()*n|0,l=(110+J()*760)|0,q=Math.pow(J(),2)*.9,a=.16+J()*.34;let y=0;for(let j=0;j<l;j++){y+=(J()*2-1-y)*a;d[(s+j)%n]+=y*q*Math.min(1,j/12)*Math.exp(-j/l*4)}}
  if(S.i>=S.N)for(const[v,o]of[[.83,0],[1,3.1]]){const s=S.x.createBufferSource();s.buffer=S.b;s.loop=true;s.playbackRate.value=v;s.connect(S.f);s.start(0,o);S.s.push([s,v])}}
const env=(t,v,a,d,to)=>{const e=S.x.createGain(),p=e.gain;p.setValueAtTime(.0001,t);p.exponentialRampToValueAtTime(Math.max(.0002,v),t+a);p.exponentialRampToValueAtTime(.0001,t+a+d);e.connect(to||S.bus);return e};
const noise=(t,d,ty,f,q,v,a)=>{const s=S.x.createBufferSource(),b=S.x.createBiquadFilter();s.buffer=A.nb;b.type=ty;b.frequency.value=f;b.Q.value=q;s.connect(b);b.connect(env(t,v,a,d));s.start(t,J()*(A.nb.duration-d-.2),a+d+.03)};
const body=(t,f0,f1,d,v)=>{const o=S.x.createOscillator();o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d*.62);o.connect(env(t,v,.004,d));o.start(t);o.stop(t+d+.05)};
// k сила 0..1. Чем сильнее, тем ниже, длиннее и больше комьев на капот; подряд один вариант не берём
function play(k){let i;do i=J()*V.length|0;while(i===vi||i===vj);vj=vi;vi=i;const[f0,f1,d,nf,nd,m]=V[i],t=S.x.currentTime+.004,p=r(.90,1.12)*(1.16-.24*k),g=.16+.84*Math.pow(k,1.25),l=.72+.5*k;
  body(t,f0*p,f1*p,d*l,.95*g);noise(t,nd*l,'lowpass',nf*(.8+.6*k)*r(.85,1.2),.7,.85*g,.006);if(k>.5)body(t+r(.08,.17),f0*p*r(.70,.86),f1*.92,d*l*.8,.42*g);
  for(let j=Math.round(m*(.5+k));j>0;j--){const u=Math.pow(J(),1.4);noise(t+.05+u*(.16+.5*k),r(.035,.10),'bandpass',r(260,780),1.3,(.10+.26*J())*g*(1-.6*u),.005)}
  H.n++;H.log&&H.log.push([+t.toFixed(2),'удар',+k.toFixed(2),i])}
// мягкий мелкий хруст
function soft(k){const t=S.x.currentTime+.004;for(let j=1+(J()*2.4|0);j>0;j--)noise(t+r(0,.07),r(.04,.12),J()<.5?'lowpass':'bandpass',r(240,700),.9,r(.10,.24)*k,.012);H.m++;H.log&&H.log.push([+t.toFixed(2),'хруст',+k.toFixed(2)])}
const snow_=()=>WX.snow>.4&&(dm>.04||car.pos.z>250&&car.pos.z<760&&ps_u()<-9);
H.hit=k=>{ps_=Math.max(ps_,k)};/* куча, сугроб, приземление */H.mel=k=>{pm=Math.max(pm,k)};/* кочка, борт, вешка */H.bump=k=>{pb=Math.max(pb,k);return true};
// удачный объезд: мягкий звон, каждый раз своя нота, подряд идёт вверх
const NT=[0,4,7,9,12,16,19];H.ding=(k=1)=>{if(!S||muted)return;di=dt_<9?Math.min(NT.length-1,di+1):J()*2|0;dt_=0;const f=294*2**(NT[di]/12),t=S.x.currentTime+.004;for(const[m,v,d]of[[1,.17,.9],[2.01,.06,.5],[3.02,.02,.3]]){const o=S.x.createOscillator();o.type='triangle';o.frequency.value=f*m;o.connect(env(t,v*k,.006,d));o.start(t);o.stop(t+d+.1)}};
// зовёт sound() в конце кадра: всё, что ударило за кадр, звучит один раз
H.step=dt=>{if(!A)return;if(!S||S.x!==A.x){build();return}if(S.i<S.N){grains(120);if(S.i<S.N)return}
  const run=state==='play'&&!dead&&!muted&&!(window.POLET&&POLET.on)&&!(window.WALL&&WALL.v),v=Math.abs(car.speed),cab=camMode===2?.62:1,wood=window.OFFR?OFFR.k||0:0;dm=run&&window.SNOW?SNOW.dm||0:0;const vol=dm>.01?Math.min(8,SNOW.vol||0):0;gap-=dt;lt+=dt;bt+=dt;gt-=dt;dt_+=dt;
  ml+=(vol-ml)*Math.min(1,dt*3.2);const up=vol-ml;let k=ps_,b=pb,m=pm;ps_=pb=pm=0;if(!(state==='play'||state==='talk')||muted){P=0;k=b=m=0}
  if(b&&(snow_()||k)){if(b>.38)k=Math.max(k,b*.95);else m=Math.max(m,b*1.4);b=0}
  // бампер вошёл в новый снег: поток вырос, а не просто держится
  let w_=.27,f_=.42,t_=1.3;if(run&&up>1.6&&v>4.5&&gap<=0){const q=clamp(.14+.095*up+.030*(v-5),0,1);if(q>k){k=q;w_=.46;f_=.60;t_=2.6}}/* пахота дышит сама, отдельный удар только на заметном валу */
  // к одинаковым ударам подряд ухо привыкает: слабее прошлого и сразу за ним уходит в хруст, заметно сильнее звучит всегда
  if(k){const e=k-f_*last*Math.exp(-lt/t_);if(e<w_||gap>0&&k<last*1.2){m=Math.max(m,k);k=0}else{k=clamp((w_>.3?k*.6+e*.4:e)*r(.92,1.08),.2,1);play(k*(cab<1?.8:1));last=k;lt=0;gap=.95-.55*k+J()*.45;P+=.35*k}}
  if(m){P=Math.min(1,P+m*.34);if(gt<=0){soft(Math.min(1,m)*cab);gt=.09+J()*.16}}
  // кочка на твёрдом: четыре колеса подряд это не четыре одинаковых удара
  if(b){if(bt<.07&&b<bk*1.25)b=0;else{const w=bt<.4?.5+1.25*bt:1;bk=b;bt=0;RADIO.sfx('bump',clamp(b*w*r(.9,1.1),.12,1),1)}}
  P*=Math.exp(-dt*5);let sp=0;for(const w of car.wheels)if(w.on)sp=Math.max(sp,Math.min(8,Math.abs(w.slip||0)));/* буксует на месте: хрустит из-под колёс */const T=S.x.currentTime,set=(p,q,t)=>p.setTargetAtTime(q,T,t),fl=Math.max(Math.min(1,vol/5),v<4&&car.thr>.2?sp*.055:0),bed=run?((.09+.52*fl)*sst(.03,.22,dm)*sst(.6,9,Math.max(v,car.thr>.2?sp:0))*(1-.75*wood)+.26*P)*cab:0;
  set(S.g.gain,bed*(.86+.28*J()),.05);set(S.f.frequency,430+520*fl+v*16,.08);for(const[s,w]of S.s)set(s.playbackRate,w*(.72+Math.min(.55,Math.max(v,sp*1.4)*.028)),.15);
  /* щебня под снегом нет: прежний ровный гул уступает хрусту */if(run&&dm>.03&&wood<.01&&!(DRM.k>.02))set(A.grav.v.gain,Math.min(.5,v*.024)*car.wheels.reduce((a,w)=>a+(w.on?w.off/4:0),0)*(1-.6*sst(.03,.2,dm))*cab,.05)};
// МАНДАРИН. Сочный «чпок» вместо писка: пузырёк, который быстро взлетает к ноте, снизу мягкий шлепок, внутри немного мякоти. Ноты взяты из лада песни, что сейчас играет. Шум срезан сверху, шипеть нечему
const LAD={doroga:2,polet:2,cypa:7,kopeika:7,pechka:7,fight:7,avar:7,bokom:3,field:4,forest:9},PEN=[0,3,5,7,10],MB=[380,640,1060];let mb=null,mc=-1,mt_=-9,mv_=0;
function mbuild(){const x=A.x,R=x.sampleRate,mk=(t,f)=>{const n=R*t|0,b=x.createBuffer(1,n,R),d=b.getChannelData(0);f(d,n);for(let i=0;i<n;i++)d[i]*=Math.min(1,i/(R*.0025),(n-i)/(R*.02));return b};
  // тело: высота взлетает за 25 мс, дальше держит ноту и гаснет
  const telo=(f0,T)=>mk(T*5,(d,n)=>{let p=0,q=0;for(let i=0;i<n;i++){const t=i/R;p+=6.2832*f0*(1-.46*Math.exp(-t/.010))/R;q+=6.2832*(92+88*Math.exp(-t/.014))/R;d[i]=Math.sin(p)*Math.exp(-t/T)+.20*Math.sin(2*p)*Math.exp(-t/(T*.40))+.42*Math.sin(q)*Math.exp(-t/.022)}});
  // мякоть: короткий влажный шорох 500…1700 Гц и капля следом
  const sok=()=>mk(.13,(d,n)=>{let a=0,b=0,c=0,e=0,p=0;const u=.040+.030*J(),w=r(.8,1.2);for(let i=0;i<n;i++){const t=i/R,k=.075+.085*Math.exp(-t/.014);a+=(J()*2-1-a)*k;b+=(a-b)*k;c+=(b-c)*.045;e=b-c;const s=t-u;p+=s>0?6.2832*(560+5200*Math.min(.05,s))*w/R:0;d[i]=e*4.2*Math.exp(-t/.017)+(s>0?.10*Math.sin(p)*Math.min(1,s*500)*Math.exp(-s/.014):0)}});
  mb={t:MB.map(f=>telo(f,.052)),z:MB.map(f=>telo(f,.150)),s:[0,1,2,3,4].map(sok)}}
const mpl=(b,t,g,k,pan)=>{const x=A.x,s=x.createBufferSource(),v=x.createGain();s.buffer=b;s.playbackRate.value=k;v.gain.value=g;s.connect(v);if(pan&&x.createStereoPanner){const p=x.createStereoPanner();p.pan.value=clamp(pan,-.6,.6);v.connect(p);p.connect(A.out)}else v.connect(A.out);s.start(t)};
const nota=i=>{const k=LAD[window.RADIO&&RADIO.sceneId]??2,o=k<2?12:0;return 261.626*2**((k+o+PEN[i%5]+12*(i/5|0))/12)},tel=(L,f,t,g,p)=>{const j=f<500?0:f<840?1:2;mpl(L[j],t,g,f/MB[j]*r(.992,1.008),p)};
// съел мандарин: g громкость, pan с какого борта. Подряд ноты идут вверх тройками, как и раньше, потом качаются наверху
H.mand=(g=1,pan=0)=>{if(!A||muted)return;if(!mb)mbuild();const n=A.x.currentTime;if(n-mt_<.062)return;mc=n-mt_<.75?mc+1:0;mt_=n;const i=mc<18?(mc/3|0)+mc%3:5+[0,1,2,3,2,1][mc%6],t=n+.004,v=g*r(.88,1.08)*(mc>8?.86:1);
  tel(mb.t,nota(i),t,.21*v,pan);let j;do j=J()*5|0;while(j===mv_);mv_=j;mpl(mb.s[j],t+.004,(mc%3?.16:.28)*v,r(.88,1.16),pan);H.mn=(H.mn||0)+1};
// каждый пятнадцатый чинит: тройка нот вверх, звонче и длиннее
H.mandZ=()=>{if(!A||muted)return;if(!mb)mbuild();const t=A.x.currentTime+.05;[5,7,10].forEach((i,j)=>tel(mb.z,nota(i),t+j*.075,.17,0))};
H._={get S(){return S},play,soft,get P(){return P}};return H})();
