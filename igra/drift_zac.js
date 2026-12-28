// «Зацеп»: занос, посчитанный по шинам. Две оси, у каждой свой увод и своя кривая: держит, на пике отпускает, дальше скользит слабее. window.ZAC
// Тяга и боковое держание зада — одна и та же резина: крутятся колёса, бок не держит; бросил газ, колёса догнали дорогу и корма зацепилась.
// Угол никто не ведёт: он выходит из того, куда смотрят передние колёса и сколько газа. Помощников два, и оба видно крутилками: руль ходит не мгновенно, и колёса сами тянутся по ходу (как у настоящей машины, когда руль отпущен).
// Подключение в driftmode.js: характер с z:1. Крутилки в drift_krut.js. Вне площади и дворов не считается ничего.
window.ZAC=(()=>{
const A_=1.1,B_=1.08,Z={};/* оси от центра масс, м */
// крутилки: k имя, n надпись, t подсказка, a..m..b — число при 0, 50 и 100. Силы в м/с² на всю машину
const KR=[
 {k:'pw',n:'Мощность',t:'Больше: газ легче срывает корму. Меньше 50: мотор вялый, толкает слабо и корму не сорвёт. Выше 50 разница мала',a:50,m:290,b:480},
 {k:'gr',n:'Зацеп сзади',t:'Больше: корма держится за дорогу дольше и хватает крепче',a:14,m:20.5,b:29},
 {k:'gf',n:'Зацеп спереди',t:'Больше: нос острее идёт за рулём. Меньше: нос плывёт наружу',a:9.8,m:15.2,b:20.8},
 {k:'sh',n:'Как резко срывает',t:'Меньше: отпускает плавно. Больше: держит, держит и вдруг сорвало',a:0.05,m:0.5,b:1},
 {k:'sr',n:'Быстрота руля',t:'Больше: колёса мгновенно идут за стрелкой. Меньше: спокойнее',a:2,m:6.5,b:16},
 {k:'ca',n:'Колёса сами по ходу',t:'Больше: отпустил стрелку, и колёса сами ловят занос. Ноль: лови сам',a:0.15,m:0.56,b:0.95},
 {k:'iz',n:'Вес кормы',t:'Больше: тяжело раскачать и тяжело остановить, хлёст сильнее',a:0.5,m:0.83,b:1.9},
 {k:'wt',n:'Нырок на сбросе газа',t:'Больше: бросил газ, нос вгрызается, корма легче и уходит в сторону',a:0,m:1.3,b:3.4},
 {k:'hb',n:'Сила ручника',t:'Больше: пробел сразу и сильно заносит корму. Меньше: чуть поправляет угол',a:3,m:9,b:30},
 {k:'hs',n:'Ручник тормозит',t:'Меньше: только заносит корму. Больше: заодно съедает скорость',a:0.05,m:0.3,b:1},
 {k:'vm',n:'Предел скорости боком',t:'Больше: в заносе летишь, меньше: боком медленнее и теснее',a:5.5,m:10,b:18},
 {k:'nb',n:'Сила нитро',t:'Держи Shift: толкает вперёд по носу, пока держишь. Больше: резче вытягивает из дуги',a:4,m:11,b:20},
 {k:'rl',n:'Крен кузова',t:'Больше: машина сильнее валится набок и клюёт носом. Выше 50 внутренние колёса отрываются, и занос держится дольше',a:0,m:1.2,b:2.6}];
const num_=(q,x)=>{x=clamp(x,0,100)/50;return x<1?lerp(q.a,q.m,x):lerp(q.m,q.b,x-1)};
Z.KR=KR;Z.K={};Z.V={};
Z.set=(k,x)=>{const q=KR.find(o=>o.k===k);if(!q)return;Z.V[k]=x=clamp(Math.round(x),0,100);Z.K[k]=num_(q,x)};
Z.all=v=>{for(const q of KR)Z.set(q.k,v&&isFinite(v[q.k])?+v[q.k]:50)};
// остальное: top предел оборотов, rec сколько хода возвращает боковое скольжение, mw вес колёс с мотором, yd гашение вращения, cs как быстро колёса встают по ходу
const C_=Z.C={top:25,dr:.019,rec:.62,mw:.1,yd:1.7,yr:.19,cs:28,kq:.63,af:1.5,lk:.85,sf:.85,in:2,h0:.72,h1:.02,rl:.97/* бросил газ боком: сколько хода возвращает зацеп; .62 как под газом, и тогда подхват только тормозит */};
// готовые наборы, 0..100, чего нет, то 50
Z.PRE=[
 {n:'Длинные дуги',t:'Под долгие широкие дуги на скорости. Сам не держит: ловишь рулём и газом',v:{pw:90,gr:17,gf:30,ca:43,hb:19,vm:85}},
 {n:'Обычный',t:'Все крутилки посередине. Держишь газ и стрелку, и занос почти стоит сам',v:{}},
 {n:'Липкий',t:'Держит до последнего, газом почти не сорвать. Срывай ручником, хватает крепко',v:{gr:80,gf:78,sh:66,pw:28,vm:60,hb:66}},
 {n:'Мыло',t:'Как по мылу: срывает от всего, плывёт широко и мягко',v:{gr:3,gf:18,sh:4,pw:45,ca:54,wt:62,vm:66}},
 {n:'Злой зад',t:'Газ сразу выносит корму. Лови быстро и дозируй газ',v:{pw:70,gr:46,gf:60,sh:62,sr:66,ca:50,vm:68,hb:68}},
 {n:'Тяжёлый',t:'Раскачать трудно, остановить ещё труднее. Перекладка с хлёстом',v:{iz:90,sr:40,wt:74,rl:82,gr:44,ca:62,pw:60}},
 {n:'Спокойный',t:'Срывает плавно, колёса сами ловят. Для первых кругов',v:{pw:62,sh:40,ca:60,sr:42,wt:26,iz:66,vm:36,hb:42,gf:46}}];Z.all(Z.PRE[0].v);
// кривая сцепления: ro — во сколько раз скольжение дальше пика. До пика растёт, после падает к sl и там остаётся
const D_=(ro,sl)=>ro<1?1.5-.5*ro*ro:(sl+(1-sl)*2*ro/(1+ro*ro))/ro;/* уже поделено на ro: при нуле не делим ноль на ноль */
// один шаг. S: vw ход резины задних колёс, st поворот передних, ld куда ушёл вес. f, s, r: вперёд, влево, вращение. I: руль i, газ th, тормоз brk, ручник hb, q колёса на земле, gk погода и резина
const O={ax:0,ay:0,r:0};
Z.core=(S,f,s,r,I,dt)=>{const K=Z.E||Z.K,v=Math.hypot(f,s),ap=lerp(.24,.125,K.sh),sl=lerp(.9,.6,K.sh),af=ap*C_.af,sf=lerp(sl,.95,C_.sf),q=I.q*I.gk;
 // руль: стрелка ведёт руку, рука даёт угол к ходу; колёса сами тянутся туда, куда едет нос машины
 S.hx=S.hx||0;const i=I.i;S.hx+=clamp(i-S.hx,-dt*K.sr*(i?S.hx*i<0?2:1:1.7),dt*K.sr*(i?S.hx*i<0?2:1:1.7));
 const h=S.hx*(.5+.5*Math.abs(S.hx)),ru=f>.5?Math.atan2(s+A_*r,Math.max(f,1.2))*sst(1,4,v):0,dm=lerp(.62,af*C_.in,sst(2,11,v)),want=clamp(ru*K.ca+h*dm,-C_.lk,C_.lk);S.st+=(want-S.st)*(1-Math.exp(-dt*C_.cs));
 // вес: разгон грузит зад, сброс и тормоз грузят нос; ld — доля веса, ушедшая вперёд
 const lt=clamp(-Math.max(0,S.a)*.0143+(Math.max(0,-S.a)*.011+(1-(I.hb?0:I.th))*.035/* ручник: сцепление выжато, газ зад не грузит */+I.brk*.03)*K.wt,-.2,.27);S.ld+=(lt-S.ld)*(1-Math.exp(-dt*(lt>S.ld?13:7)));
 const cf=K.gf*(.5+S.ld)*q,cr=K.gr*(.5-S.ld)*q*(I.hb?1-.4*clamp((K.hb-6)/24,0,1):1);
 // зад: скольжение резины вдоль и вбок вместе, сила одна на двоих
 const hq=Math.sqrt(clamp((K.hb-3)/27,0,1)),hl=I.hb?lerp(lerp(C_.h0,C_.h1,hq),1,sst(.8,1.35,Math.atan2(Math.abs(s),f))*(1-hq)):1;/* слабый ручник сам не докручивает до разворота, сильный может */const V0=Math.max(Math.abs(f),3.2),ly=s-B_*r,kp=ap*C_.kq;let lx=S.vw-f;const rr=Math.hypot(lx/(V0*kp),ly/(V0*ap)),d=D_(rr,sl)*cr,kx=d/(V0*kp),ky=d/(V0*ap)*hl/* ручник отпускает корму вбок: угол растёт, а не тает */;
 // колёса: мотор раскручивает, дорога держит, ручник и тормоз останавливают
 const mw=C_.mw,Fe=I.hb?0:I.th*Math.min(K.pw/8.5,K.pw/Math.max(S.vw,1))*clamp((C_.top-S.vw)/3,0,1),rl=I.hb||v<3?0:(1-I.th)*(1-I.brk)*sst(.12,.4,Math.abs(s)/v),Fb=(I.hb?K.hb:0)+I.brk*4+(1-I.th)*1.6*(1-.8*rl);
 let w=(S.vw*mw+dt*(Fe+kx*f))/(mw+dt*kx);{const c=dt*Fb/(mw+dt*kx);w=Math.abs(w)<c?0:w-Math.sign(w)*c}S.vw=clamp(w,-8,30);lx=S.vw-f;
 // перед: свободно катится, держит только поперёк колеса
 const cs=Math.cos(S.st),sn=Math.sin(S.st),lf=(s+A_*r)*cs-f*sn,rf=Math.abs(lf)/(V0*af),bf=I.brk*6*Math.min(1,cf/5),kf=D_(rf,sf)*cf*Math.sqrt(Math.max(.15,1-(bf/Math.max(cf,.1))**2))/(V0*af);
 // вбок и вращение решаем вместе и неявно: ни на малом ходу, ни на 30 кадрах не дрожит
 const J=K.iz,a11=1+dt*(kf*cs*cs+ky),a12=dt*(kf*cs*cs*A_-ky*B_),b1=s+dt*kf*cs*f*sn,a21=dt*(A_*kf*cs*cs-B_*ky)/J,a22=1+dt*((A_*A_*kf*cs*cs+B_*B_*ky)/J+C_.yd/J+C_.yr*Math.abs(r)),b2=r+dt*A_*kf*cs*f*sn/J,de=a11*a22-a12*a21,s1=(b1*a22-a12*b2)/de,r1=(a11*b2-a21*b1)/de;
 const lf1=(s1+A_*r1)*cs-f*sn;let ay=(s1-s)/dt,ax=kx*lx*(I.hb&&lx<0?K.hs:1)/* ручник держит только задние: корму сносит, а ход почти цел */+kf*lf1*sn-clamp(f/Math.max(dt,1e-3),-bf,bf)-clamp(f*2,-.25,.25)-(.0016+C_.dr*I.th)*f*Math.abs(f);S.a+=(ax-S.a)*(1-Math.exp(-dt*12));
 // скольжение вбок съедает ход не целиком: rec возвращаем вдоль пути, иначе боком не едешь, а стоишь
 if(v>1){const tx=f/v,ty=s/v,al=(kf*lf1*sn*tx+ay*ty);const b=Math.abs(s)/v;let k=al<0?-al*lerp(C_.rec,C_.rl,rl)*sst(1,4,v):0;/* быстрее предела боком не едет */k-=Math.min(7,Math.max(0,v-K.vm-(I.nk||0)*4)*1.1)*sst(.1,.45,b);ax+=k*tx;ay+=k*ty}
 S.rr=rr;S.rf=rf;S.lx=lx;S.ly=ly;S.lf=lf1;O.ax=ax;O.ay=ay;O.r=clamp(r1,-5,5);return O};
Z.fresh=()=>({vw:0,st:0,ld:0,a:0,hx:0,rr:0,rf:0,lx:0,ly:0,lf:0});
// ================= в игре: состояние машины туда и обратно
let S=Z.fresh(),live=0,sk=0,ts=0,pk=0,ev=0,po=0,jam=0,jd=0,jc=0;Object.defineProperty(Z,'S',{get:()=>S});Z.on=false;Z.n1=Z.n2=0;
Z.off=()=>{live=0;Z.on=false;ti=Z.tk=0;Z.E=null};
Z.pre=(D,dt)=>{const c=car,g=c.wheels,f=c.v.x*_fw.x+c.v.z*_fw.z;if(!live){live=1;S=Z.fresh();S.vw=(g[2].w+g[3].w)/2*WR;S.st=c.steer;S.hx=clamp(c.inp||0,-1,1);sk=ts=pk=ev=jam=jc=0}Z.on=true;
  if(!(g[0].on||g[1].on||g[2].on||g[3].on)){c.w.y*=1-Math.min(1,dt*5)*D.w;S.vw=(g[2].w+g[3].w)/2*WR}/* слетел с бугра боком: волчком в воздухе не крутит */
  D.ws=S.vw;D.T=6000;D.mf=1.2;D.mr=.8;D.sp=clamp((S.vw-Math.max(f,0))/7,0,1.5);D.gv=Math.max(0,S.vw)*.68*D.w;/* мотор слышно по колёсам: сорвало, взвыл; зацепился, просел */return D};
// тесный круг у ёлки и костра: пока крутишься вокруг, настройки мягко уходят к T_, уехал, и твои вернулись. Руль и газ не трогает. Z.help=0 выключает
const T_=Z.T={pw:[47,-1],gr:[55,0],gf:[90,1],sr:[88,1],ca:[72,1],iz:[15,-1],vm:[3,-1]};/* куда; 1 только вверх, -1 только вниз */
Z.help=null;Z.tk=0;let ti=0;const E_={};
Z.mix=k=>{if(!(k>.002)){Z.E=null;return}for(const q in Z.K)E_[q]=Z.K[q];for(const q in T_){const[t,d]=T_[q],x=Z.V[q],y=d>0?Math.max(x,t):d<0?Math.min(x,t):t;E_[q]=num_(KR.find(o=>o.k===q),lerp(x,y,k))}Z.E=E_};
const ring=(dt,v,i)=>{if(Z.help===null)Z.help=store.krh===0?0:1;let g=0,nr=0;if(Z.help&&window.SQ&&SQ._&&v>2){const c=car;for(const f of SQ._.F){if(f.k!=='ring'||!f.i&&!NY.on)continue;const X=c.pos.x-f.x,Z_=c.pos.z-f.z,d=Math.hypot(X,Z_)||1;const m=Math.abs(X*c.v.z-Z_*c.v.x)/v;if(d>f.r+(ti>.4?11:9)||ti<.4&&m>f.r+4.5)continue;/* мимо по длинной дуге: не наш круг */nr=1;/* с какой стороны середина круга: плюс слева */const sd=Math.sign(c.v.z*-X-c.v.x*-Z_)||1,inn=-(c.v.x*X+c.v.z*Z_)/(v*d);if(i*sd>0&&inn>-.75)g=1;else if(i*sd<0&&inn<-.3||NITRO.on)g=-1}}else g=-1;
  ti=clamp(ti+dt*(g>0?5:g<0?-3:-.9),0,1);if(!g&&!nr)ti=Math.max(0,ti-dt*2.5);/* уехал */
  Z.tk+=clamp(ti*ti*(3-2*ti)-Z.tk,-dt*2,dt*5);Z.mix(Z.tk)};
const I={i:0,th:0,brk:0,hb:0,q:1,gk:1,nk:0};
Z.post=(D,dt,q0,ox,oz,ow)=>{const c=car,q=Math.min(1,q0*1.5),l=Math.hypot(_fw.x,_fw.z)||1,fx=_fw.x/l,fz=_fw.z/l,sx=fz,sz=-fx,f=c.v.x*fx+c.v.z*fz,s=c.v.x*sx+c.v.z*sz,v=Math.hypot(f,s),W=D.w,r=c.w.y,g=c.wheels;
  const be=c.beta=v>1.2?Math.atan2(-s,f):0,b=Math.abs(be);D.b=be;
  I.i=(key.KeyA||key.ArrowLeft||hold.l?1:0)-(key.KeyD||key.ArrowRight||hold.r?1:0);I.th=c.thr*(jam>.6?.1:1)/* пока отскакивает от столба, мотор в него не давит */;I.brk=c.brk;I.hb=c.hand?1:0;I.q=q;I.nk=window.NITRO?NITRO.k:0;I.gk=clamp(Math.sqrt(TN.snow/.58),.95,1.08)*(1+(GRIP[c.grip].s-.28)*.2);
  ring(dt,v,I.i);const o=Z.core(S,f,s,r,I,dt);let r1=o.r;const nt=window.SQ&&SQ.nt;if(nt)r1=r+(nt-r)*(1-Math.exp(-dt*10));/* нос в сугробе: выкручивает square.js */
  c.v.x+=ox+W*(fx*o.ax+sx*o.ay)*dt;c.v.z+=oz+W*(fz*o.ax+sz*o.ay)*dt;c.w.y+=ow+W*(r1-r);for(const i of[2,3])g[i].w=lerp(g[i].w,S.vw/WR,W);
  // упёрся носом в столб или машину: отскакивает на полметра и доворачивает, куда просят
  if(jc>0)jc-=dt;if(c.touch>0&&v<1.8&&c.thr>.5&&Math.abs(c.inp)>.3&&(jam<=0&&jc<=0||jd*c.inp<0)){jam=1.2;jd=Math.sign(c.inp)}else if(jam>0){jam=f>2.4?0:jam-dt;if(jam<=0)jc=1/* столб не у носа, а у борта: дальше просто протискивается вперёд */}if(jam>0&&c.thr>.5&&jd*c.inp>.3&&v<4){c.w.y+=clamp(jd*2.2-c.w.y,-1,1)*28*dt*q;if(jam>.6&&f>-1.6&&f<2){const n=8*dt*q;c.v.x-=fx*n;c.v.z-=fz*n}}
  c.dr+=clamp((b>.17&&v>2?1:0)-c.dr,-dt*2.4,dt*6);c.fl=0;c.hk=c.hand;D.sl=sst(.9,1.5,S.rr);
  // сорвало и подхватило: по этим двум мигам звук, снег и толчок
  const ly=Math.abs(S.ly);if(!sk){if(S.rr>1.25&&ly>1.5&&v>3){sk=1;ts=0;pk=ly;ev=1;Z.n1++}}else{ts+=dt;pk=Math.max(pk*(1-dt*1.5),ly);if(S.rr<.95||ly<.5||v<2){sk=0;if(ts>.2&&v>3.5&&S.rr<1){ev=2;po=clamp(pk/6,.3,1);Z.n2++;const k=.32*po*Z.K.rl/1.2*W;c.w.x-=sx*k;c.w.z-=sz*k/* корму поймало: Кочка чуть приседает на зад */}}}
  // кузов: валится наружу дуги, приседает на газу, клюёт на сбросе
  const al=clamp(o.ay,-13,13),af=clamp(o.ax,-9,9),hs=clamp((KS*PH.ks*.5+ARB*PH.arb)/10000,.6,1.1);c.al=(c.al||0)+(al-(c.al||0))*Math.min(1,dt*6);c.af=(c.af||0)+(clamp((f-(c.f0||0))/dt,-12,12)-(c.af||0))*Math.min(1,dt*5);c.f0=f;
  {const R=al*.75*Z.K.rl*hs,T=-af*.62*Z.K.rl/1.2*hs;c.w.x+=(fx*R+sx*T)*dt*1.5*q0*W;c.w.z+=(fz*R+sz*T)*dt*1.5*q0*W}
  D.st=clamp(S.st,-.64,.64);c.steer=lerp(c.steer,D.st,W)};
// ---------- слышно и видно: хруст меняет тон, веер снега летит туда, куда скользит резина, след толще
// хруст: россыпь коротких зёрен, верх срезан дважды, не шипит. На грани зацепа тихий скрип повыше, сорвало: ниже, гуще и громче
Z.voice=(x,out)=>{const n=x.sampleRate*2|0,b=x.createBuffer(1,n,x.sampleRate),d=b.getChannelData(0);let z=77;const rn=()=>(z=(z*16807)%2147483647)/2147483647;for(let k=0;k<520;k++){const a=rn()*n|0,L=(.004+.011*rn())*x.sampleRate,g=(.25+.75*rn()*rn());let y=0;for(let i=0;i<L*4;i++){y+=((rn()*2-1)-y)*.35;d[(a+i)%n]+=y*g*Math.exp(-i/L)*Math.min(1,i/20)}}
  const s=x.createBufferSource(),f=x.createBiquadFilter(),l1=x.createBiquadFilter(),l2=x.createBiquadFilter(),v=x.createGain();s.buffer=b;s.loop=true;f.type='bandpass';f.frequency.value=600;f.Q.value=2;l1.type=l2.type='lowpass';l1.frequency.value=l2.frequency.value=1300;l1.Q.value=.54;l2.Q.value=.8;v.gain.value=0;s.connect(f);f.connect(l1);l1.connect(l2);l2.connect(v);v.connect(out);s.start();return{s,f,v}};
let vo=null,ga=0,hkd=0;const tone=(...a)=>{const f=window.DEMO&&DEMO._.tone;f&&f(...a)};
Z.snd=(o,T,e,k,v)=>{/* e: насколько близко к срыву, k: насколько скользит */const p=(q,x,t=.04)=>q.setTargetAtTime(x,T,t);p(o.f.frequency,lerp(820,360,k));p(o.f.Q,lerp(4.5,1.1,k));p(o.s.playbackRate,lerp(.75,1.25,k)*(.8+.35*Math.min(1,v/14)));p(o.v.gain,Math.max(.75*e*(1-k),1.5*k)*sst(1.5,6,v),.03)};
Z.fx=(D,dt,on)=>{if(!hkd)hook();on=on&&D.on&&Z.on&&!dead;const c=car,W=on?D.w:0,v=Math.hypot(c.v.x,c.v.z),sp=Math.hypot(S.lx,S.ly),k=W*sst(.95,1.8,S.rr)*Math.min(1,sp/8),e=W*Math.max(sst(.45,1,S.rr),sst(.6,1.1,S.rf)*.8);Z.k=k;
  if(A){if(!vo)vo=Z.voice(A.x,A.out);/* зёрна считаем сразу со звуком игры, а не в миг первого срыва */if(vo){if(on||ga){ga=on;Z.snd(vo,A.x.currentTime,e,k,on?v:0)}}}
  if(!on){ev=0;return}
  D.snd+=(k*.2-D.snd)*Math.min(1,dt*10);if(A){A.dr_=D.snd>.0005;A.grav.b.frequency.setTargetAtTime(230+150*k,A.x.currentTime,.06)}
  const E=ev;ev=0;if(E===1&&v>4){if(A&&!muted)A.thump(300,.16,.2);tone(210,120,.16,.05,500,'triangle')}if(E===2){if(A&&!muted)A.thump(130,.34*po,.24);tone(120,205,.13,.07*po,600,'triangle')}
  if(WX.snow<.3)return;const fx=Math.sin(c.yaw),fz=Math.cos(c.yaw),q=.72*lerp(1,2.6,WX.nt),cm=calm?.35:1;
  // x: вдоль, y: вбок — скорость, с которой резина тащит снег
  const fan=(w,x,y,n)=>{if(!w.on)return;const h=Math.hypot(x,y)||1;for(;n>0;n--){if(n<1&&RND()>n)break;const g=.35+.6*RND(),j=(RND()-.5)*h*.35,X=x*g-y/h*j,Y=y*g+x/h*j,vx=fx*X+fz*Y,vz=fz*X-fx*Y,a=(RND()-.5)*.36,px=w.P.x+fx*a+fz*(RND()-.5)*.2,pz=w.P.z+fz*a-fx*(RND()-.5)*.2;
    if(RND()<.4)emit(px,w.P.y+.12,pz,vx+c.v.x*.15,1.4+RND()*(1.5+.33*h),vz+c.v.z*.15,q*1.15,q*1.19,q*1.25,.9,.03+RND()*RND()*.09,1.1,8.5,.06);
    else emit(px,w.P.y+.18+.2*RND(),pz,vx*.6+c.v.x*.2,.6+RND()*(.8+.18*h),vz*.6+c.v.z*.2,q,q*1.03,q*1.09,.26+.24*Math.min(1,h/9),.34+RND()*.4,1.5,.9,2.1+.12*h)}};
  const m=dt*(24+150*k)*cm*(k>.02?1:0),X=-S.lx,Y=S.ly;fan(c.wheels[2],X,Y,m/2);fan(c.wheels[3],X,Y,m/2);if(S.rf>1&&v>3)for(const i of[0,1])fan(c.wheels[i],0,S.lf,dt*30*Math.min(1,Math.abs(S.lf)/4)*cm*W);
  if(E===2)for(const i of[2,3])fan(c.wheels[i],-3,(Math.sign(S.ly)||1)*(3+4*po),12*cm)};
// следы: держит — две тонкие нитки, скользит — широкая полоса, и сразу видно, где подхватило
const hook=()=>{hkd=1;const s0=stepSkid;stepSkid=()=>{if(!Z.on||!(DRM.w>.5))return s0();sk_.material.uniforms.sn.value=WX.snow;sk_.material.uniforms.fd.value=scene.fog.density;let ch=0;const v=Math.hypot(car.v.x,car.v.z);car.wheels.forEach((w,i)=>{const rr=i<2?S.rf:S.rr,y=Math.abs(i<2?S.lf:S.ly);if(!w.on||w.off>.4||rr<(i<2?.95:.6)||v<.3){skL[i]=null;return}const p=w.P,l=skL[i];if(!l){skL[i]=p.clone();return}const dx=p.x-l.x,dz=p.z-l.z,d=Math.hypot(dx,dz);if(d<.28)return;if(d<2){const a=Math.atan2(dx,dz),wd=rr<1?.09:.17+.24*Math.min(1,y/Math.max(v,2));SKM.makeRotationY(a).scale(_t.set(wd,1,d+.01));SKM.setPosition((p.x+l.x)/2,(p.y+l.y)/2+.02,(p.z+l.z)/2);sk_.setMatrixAt(ski=(ski+1)%SKN,SKM);ch=1}l.copy(p)});if(ch)sk_.instanceMatrix.needsUpdate=true}};
return Z})();
