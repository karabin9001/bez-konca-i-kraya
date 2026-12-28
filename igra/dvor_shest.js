// Парни на шестёрках: три машины ведут игрока групповым дрифтом по кольцу дворов. window.DVS
// Машины берём у колонны (DRF.snake), лишних моделей нет. Едет каждая сама: курс, скорость и угол заноса раздельно, у всего есть предел и вес. Рельсов нет, поэтому линии чуть разные.
// st: off, wait (крутят пятаки на площади), go (ведут), bye (прощаются). Числа для правки собраны в SET.
window.DVS=(()=>{
const P=window.DVP;if(!P)return{st:'off',cars:[],near:1e9,go(){},bye(){},wait(){},reset(){},step(){}};
const M=P.main,N=M.length,nrm=a=>Math.atan2(Math.sin(a),Math.cos(a)),hyp=Math.hypot,cl=clamp,mod=i=>((i%N)+N)%N,mv=(a,b,d)=>a+cl(b-a,-d,d);
// темп у них свой, под игрока они не подстраиваются. far: сколько метров вперёд ближняя, средняя и дальняя уходят, не оглядываясь (дальше ещё дюжина метров, за которые ход плавно сравнивается); cru: медленнее этого на ходу не едут; ay: с какой хваткой проходят поворот; am: предел, если надо увернуться; w0, z: как хлёстко перекладываются
const SET={far:[6,12,19],cru:11,ay:14.5,am:21,vm:18.5,w0:6.2,z:.58,m:260,wait:17,spinR:2.6,spinV:5.6};
const V={st:'off',cars:[],near:1e9,SET,in:true,eye:0,auto:true,wide:false,sp:1,n:{hit:0,out:0,back:0,spin:0,side:0,flick:0},t:0};
let run=-1,figs=null,pi=0,pd=0,pl=0,pv=0,pm=0,ovT=0,eyeT=0,goT=0,inT=0,ord=[],losT=0,skid=null,ski=0,hornT=0,lastH=0,chor=[],sideT=12,sideOn=0,sideC=null,pg=0,sc=null;const SKN=1080,SM=new THREE.Matrix4(),S3=new THREE.Vector3(),_v=new THREE.Vector3();

// ---------- что известно о кольце заранее: кривизна, скорость, угол
// K: кривизна (плюс влево), VM: скорость с учётом торможения, TA: угол по повороту со знаком, SW: где прямая и машину качает маятником
const K=new Float32Array(N),VM=new Float32Array(N),TA=new Float32Array(N),SW=new Float32Array(N);
{for(let i=0;i<N;i++)K[i]=nrm(M[mod(i+4)].a-M[mod(i-4)].a)/8;const q=K.slice();for(let i=0;i<N;i++){let s=0;for(let j=-3;j<=3;j++)s+=q[mod(i+j)];K[i]=s/7}
 for(let i=0;i<N;i++)VM[i]=Math.min(SET.vm,Math.sqrt(SET.ay/Math.max(Math.abs(K[i]),1e-3)));for(let r=0;r<2;r++)for(let i=N-1;i>=0;i--)VM[i]=Math.min(VM[i],Math.sqrt(VM[mod(i+1)]**2+12));
 const big=i=>Math.abs(K[mod(i)])>1/48;for(let i=0;i<N;i++){let d=0;while(d<60&&!big(i+d))d++;const j=mod(i+d),k=K[j],g=Math.sign(k),a=.40+cl(Math.abs(k)*6,0,.48);let back=0;while(back<30&&!big(i-back))back++;
  // до поворота меньше 15 м: машина уже стоит боком. Дальше маятник
  if(d<15)TA[i]=g*(d?a*(.78+.22*(1-d/15)):a);SW[i]=d<15?0:sst(15,20,d)*sst(2,9,back)}}
const VA=VM.reduce((a,b)=>a+b)/N;V._={K,VM,VA,TA,SW,C:null};
const path={M,VM,TA,SW,K,closed:true};
// запасные дороги для прощания: арка с площади во двор и улица назад
const line=(a)=>{const n=a.length,o={M:a,VM:new Float32Array(n).fill(13),TA:new Float32Array(n),SW:new Float32Array(n).fill(1),K:new Float32Array(n)};a.forEach((q,i)=>{const b=a[Math.min(n-1,i+1)],c=a[Math.max(0,i-1)];q.a=Math.atan2(b.x-c.x,b.z-c.z)});return o};
const arch=line(P.cut.map(o=>({x:o.x,z:o.z,w:o.w})).reverse());{const n=arch.M.length;for(let i=0;i<n;i++){arch.VM[i]=9;arch.SW[i]=i<12?1:0}}
// прощальный пятак справа от хода Кочки: виден весь выезд, дорогу к мосту не занимает
const bow=line([[-49,14],[-44,7],[-37,1],[-29,-4],[-21,-7.5],[-13,-9.6],[-6,-10.6],[1,-10.8]].flatMap(([p,q],i,a)=>{const n=a[i+1]||a[i];return[0,1,2,3].slice(0,a[i+1]?4:1).map(k=>({...P.W(lerp(p,n[0],k/4),lerp(q,n[1],k/4)),w:5}))}));bow.M.forEach((_,i)=>{bow.VM[i]=i>18?8.5:12});

// ---------- мелочи
const at=(H,i)=>H.closed?H.M[mod(i)]:H.M[cl(i,0,H.M.length-1)],val=(H,A,i)=>H.closed?A[mod(Math.round(i))]:A[cl(Math.round(i),0,A.length-1)];
function find(H,x,z,h){const n=H.M.length;let b=1e9,j=0;if(h===undefined)for(let i=0;i<n;i++){const o=H.M[i],d=(o.x-x)**2+(o.z-z)**2;if(d<b){b=d;j=i}}else for(let e=-14;e<=14;e++){const i=H.closed?mod(Math.round(h)+e):cl(Math.round(h)+e,0,n-1),o=H.M[i],d=(o.x-x)**2+(o.z-z)**2;if(d<b){b=d;j=i}}
 const o=H.M[j],s=Math.sin(o.a),c=Math.cos(o.a),X=x-o.x,Z=z-o.z;return{i:j+(X*s+Z*c),l:X*c-Z*s,o,d:Math.sqrt(b)}}
const ahead=(a,b)=>{let d=(a-b)%N;if(d>N/2)d-=N;else if(d<-N/2)d+=N;return d};
const hits=(a,b,c,d)=>window.DVOR&&DVOR.hits?DVOR.hits(a,b,c,d):false;
// видно ли точку игроку: в кадре и не за домом
const seen=(x,z,m=1.15)=>{const y=base(z,x-cx(z))+.8,d=hyp(x-cam.position.x,z-cam.position.z);if(d<7)return true;if(d>130)return false;_v.set(x,y,z).project(cam);return _v.z<1&&Math.abs(_v.x)<m+3/d&&Math.abs(_v.y)<1.4&&!hits(cam.position.x,cam.position.z,x,z)};
const loud=t=>cl(1.1-hyp(t.x-car.pos.x,t.z-car.pos.z)/60,.12,.6);
const horn=(C,n=2)=>{for(let i=0;i<n;i++)chor.push([V.t+i*.24,C])};
// машина, которой надо сторониться: ДПС погони, поста и дорожная
const cops=[];function others(){cops.length=0;const add=t=>{if(t&&t.g&&t.g.visible&&hyp(t.x-car.pos.x,t.z-car.pos.z)<90&&!cops.includes(t))cops.push(t)};
 for(const D of[window.DVD,window.DVB])for(const c of D&&D.cars||[])add(c.t||c);if(dps.t&&dps.t.on)add(dps.t);for(const t of traffic)if(!t.dvs)add(t)}

// ---------- постановка
// камера всегда смотрит из-за Кочки, и прямо по курсу крыша закрывает всё. Первая ждёт слева у самого проёма и уходит туда, пока ещё говорят. Вторая стартует справа перед носом, когда Кочка метрах в тридцати, и пересекает ей весь вид. Третья справа у проёма ходит широким кругом: когда игрок доворачивает к проёму, она у него сбоку и на глазах срывается туда же
const SPOT=[[35,-3,1],[20.5,12.4,1],[1,-10.6,1]],GATE=M.findIndex(o=>o.q>24),IN=[0,GATE+13,GATE+25];
function newC(t,k){return{t,k,x:0,z:0,ps:0,v:0,b:0,bw:0,i:0,l:0,H:path,m:'ride',dir:1,L:0,T:0,un:0,los:true,door:0,sh:0,cx:0,cz:0,ph:k*2.1,am:1+[0,.09,-.08][k],bd:0,h:0,fl:0,br:0,av:0,g:0,wT:0,sk:[null,null],out:0,delay:0,roll:0,R:2.6,bk:0}}
function bring(){if(!DRF.snake.length)return false;if(!figs){figs=DRF.figs.slice()}/* чужие пятаки стоят прямо на выезде, пока отдыхают */for(const t of[...figs.flatMap(f=>f.c),...DRF.snake]){if(t.on)take(t);t.path=null}DRF.st=2;V.cars=DRF.snake.slice(0,3);DRF.figs.length=0;DRF.figs.push({s0:-1e6,t:1e9,sh:1,c:V.cars});
 C_=V.cars.map((t,k)=>{const C=newC(t,k);put(t,3950,0,1,0);t.path={k:'dvs'};t.keep=true;t.dvs=1;t.m0=t.m0||t.m;t.m=SET.m;return C});V._.C=C_;ord=C_.slice();
 // стоячая шестёрка у въезда не должна торчать в проёме
 const q=window.SQ&&SQ._&&SQ._.cars&&SQ._.cars[0];if(q&&q.on&&q.park&&q.s<3900&&q.u>0){q.s=3910;rail(q,0);show(q,0);q.y0=0}return true}
let C_=[];
V.wait=()=>{if(run!==NY.run){run=NY.run;V.reset()}if(V.st!=='off'&&V.st!=='bye')return;if(!bring())return;V.st='wait';C_.forEach((C,k)=>{const[p,q,d]=SPOT[k],o=P.W(p,q),a=k*2.2;C.m='spin';C.dir=d;C.door=k?0:1;C.sh=1;C.R=k?2.6:5.6;C.cx=o.x;C.cz=o.z;C.hold=1;C.x=o.x+Math.sin(a)*C.R;C.z=o.z+Math.cos(a)*C.R;C.ps=a+d*Math.PI/2;C.v=SET.spinV;C.b=d*.9;const f=find(path,C.x,C.z);C.i=f.i;C.l=f.l;pose(C,0)})};
V.go=()=>{if(V.st==='go')return;if(V.st==='off'||V.st==='bye'){V.st='off';V.wait()}if(V.st!=='wait')return;V.st='go';V.in=false;goT=V.t;
 // первой уходит та, что ближе к выезду, последней та, что держит дверь
 const l=C_.slice().sort((a,b)=>a.door-b.door||hyp(a.x-M[46].x,a.z-M[46].z)-hyp(b.x-M[46].x,b.z-M[46].z));l.forEach((C,j)=>{C.delay=.05+j*.55;C.hold=0;horn(C,3)});ord=l.slice().reverse();sfx('jingle',.4)};
V.bye=()=>{if(V.st!=='go'&&V.st!=='wait')return;V.st='bye';V.bt=0;C_.forEach((C,k)=>{C.hold=0;C.by=null;C.delay=0;chor.push([V.t+k*.18,C],[V.t+.5+k*.12,C],[V.t+.8+k*.1,C])})};
V.reset=()=>{for(const C of C_){const t=C.t;if(t.on)take(t);t.path=null;t.dvs=0;t.park=false;if(t.m0)t.m=t.m0;t.g.userData.blink(0);t.g.userData.brake(false);t.br=false}if(figs){DRF.figs.length=0;DRF.figs.push(...figs);figs=null}C_=[];V._.C=C_;V.cars=[];V.st='off';V.near=1e9;V.t=0;V.shown=0;chor.length=0;ord=[];sideOn=0;sideC=null;sideT=12;V.sp=1;V.in=true;inT=-99;V.eye=eyeT=ovT=pm=0;mark_(0);gate_(0);V.n={hit:0,out:0,back:0,spin:0,side:0,flick:0};
 if(skid){SM.makeScale(0,0,0);for(let i=0;i<SKN;i++)skid.setMatrixAt(i,SM);skid.instanceMatrix.needsUpdate=true;skid.visible=false}};

// ---------- куда и как быстро
// игрок на кольце: номер, сдвиг от середины, ход вдоль
function player(dt){const c=car.pos;let f=find(path,c.x,c.z,pi);if(f.d>9)f=find(path,c.x,c.z);pi=f.i;pd=f.d;pl=f.l;const on=pd<f.o.w+5,s=on?car.v.x*Math.sin(f.o.a)+car.v.z*Math.cos(f.o.a):0;pv+=(Math.max(0,s)-pv)*Math.min(1,dt*(s>pv?6:3.2));pm+=(pv-pm)*Math.min(1,dt*(pv>pm?1.4:.45))/* обычный ход игрока: на миг бросил газ, шестёрки этого не замечают */;
 if(!V.in){const G=M[GATE];if(on&&pi>GATE-6&&pi<300||hyp(c.x-G.x,c.z-G.z)<26){V.in=true;inT=V.t}}}
function brain(C,r,dt){const w=at(path,Math.round(C.i)).w,g=C.g=ahead(C.i,pi),far=SET.far[r]*(1+.10*Math.sin(V.t*.6+C.ph))*(V.eye||g<6?1:.7)/* потерял из виду: ближе к нему */,k=val(path,K,C.i+3),a0=ord[0],sd=r?(a0.lsd||1):C.lsd=pl>1.1?-1:pl<-1.1?1:C.lsd||1;C.rk=r;let L=0,lim=val(path,VM,C.i+C.v*.12)*(1+.02*C.k),q_=g-far,vw=lerp(lim,Math.min(lim,Math.max(SET.cru-4.5*sst(28,50,q_)/* ушли совсем далеко: сбросить и подождать */,(pm-Math.max(0,q_-12)*.34)*cl(lim/VA,.86,1.14)/* в повороте тише, на прямой быстрее, как ехали бы и сами */)),sst(0,12,q_));
 if(!V.in)return start(C,lim);
 // своя линия: ближняя держится сбоку от игрока, средняя у внутреннего края, дальняя шире
 const room=Math.max(0,w-2.6);/* прямо перед носом Кочка их закрывает: ближняя и средняя держатся по бокам от её хода */L=[pl+sd*3.6,pl-sd*3.3+Math.sign(k)*Math.min(.8,Math.abs(k)*12),Math.sign(k)*-Math.min(1.6,Math.abs(k)*20)+.5*Math.sin(C.i*.11)][r];
 if(r===0&&Math.abs(L)>w-1.7)C.lsd=-sd;if(g<9)lim*=1+.13*cl((9-g)/5,0,1);if(vw>=val(path,VM,C.i+C.v*.12)*.98)vw=lim;/* наступают на хвост: прибавляют, а не тормозят */
 // бок о бок: на широком месте ближняя опускается к игроку
 if(C===sideC&&sideOn>0&&g<13){vw=pv+(.6-g)*.9;L=pl+C.sd_*4.3;lim*=1.12}
 // игрок лезет в толпу: в сторону и ходу
 else if(g>-5&&g<5.4&&w>5){const e=C.l-pl,s=Math.abs(e)>.5?Math.sign(e):sd,r1=pl+s*3.4,ok=Math.abs(r1)<w-1.5;L=ok?r1:pl-s*3.4;if(Math.abs(L)>w-1.3)L=Math.sign(L)*(w-1.3);vw=Math.max(vw,Math.min(pv+1,lim))}
 else if(g<=-5&&g>-40){// отстала: обходит сбоку, где есть место, в узком едет следом
  ovT=Math.max(ovT,0);if((w>5.6||pv<4)&&(pm<lim-1.5||pv<6)&&(C.bk=(C.bk||0)+dt)>2.5/* пропустила вперёд и сразу обратно не лезет */){L=pl+(C.l>pl?1:-1)*4.3;if(Math.abs(L)>w-1.3)L=pl+(C.l>pl?-1:1)*4.3;lim=Math.min(lim*1.3,19);vw=Math.max(vw,pv+4)}else{vw=Math.min(lim*1.12,pv+(-g-11)*.8/* ближе нельзя: там камера */)}}else C.bk=0;
 if(pv<4)vw=Math.max(vw,4);/* игрок встал: тихонько уходят вперёд, там и покрутятся */L=cl(L,-Math.max(room,1.2)-.5,Math.max(room,1.2)+.5);
 // друг за другом: дистанция до той, что впереди, и до чужих
 for(const D of C_)if(D!==C&&D.m!=='out'){const d=ahead(D.i,C.i);if(d>-.8&&d<9){const e=C.l-D.l;if(Math.abs(e)<2.9&&d>.8)vw=Math.min(vw,D.v+(d-5)*1.4);if(d<5.5)L+=(e>=0?1:-1)*(e||C.k-1?.7:-.7)}}else if(D!==C){const d=ahead(D.i,C.i);if(d>0&&d<14){const e=C.l-D.l;L=D.l+(e>=0?1:-1)*3.4;if(Math.abs(L)>w-1.2)L=D.l-(e>=0?1:-1)*3.4}}
 for(const q of cops){const f=find(path,q.x,q.z,C.i),d=ahead(f.i,C.i);if(f.d>12||d<-3||d>16)continue;const e=C.l-f.l;if(Math.abs(e)<3){L=f.l+(e>=0?1:-1)*3.3;if(Math.abs(L)>w-1.2)L=f.l-(e>=0?1:-1)*3.3;if(d>3&&Math.abs(e)<2)vw=Math.min(vw,4+(d-5)*1.2)}}
 // ждать: игрок отстал, стоит или пропал за домом. Стоять столбом нельзя, крутится пятак на широком месте
 const e=g-far,late=(pv<3||V.t-inT>4/* только въехали: крутиться некогда */)&&(e>SET.wait&&(pm<SET.cru||!C.los)||e>SET.wait+14||pv<2.2&&e>2);C.wT=late?C.wT+dt:0;if(late&&C.wT>.25){vw=Math.min(lim,8);L*=.25;if(w>5.4&&g>10&&C.v<10&&Math.abs(C.l)<w-2.6&&!C_.some(D=>D!==C&&hyp((D.m==='spin'?D.cx:D.x)-C.x,(D.m==='spin'?D.cz:D.z)-C.z)<(D.m==='ride'&&D.v>3&&ahead(D.i,C.i)>4?4.6:9.2))&&!cops.some(q=>hyp(q.x-C.x,q.z-C.z)<9)){spin(C)}}
 C.L=L;return cl(Math.min(vw,lim),0,19)}
// старт: пока игрок не доехал до проёма, двое заезжают во двор и крутятся там на виду, третья держит дверь
function start(C,lim){const j=C.k===1?2:1,c=IN[j]-C.i,k=((c%N)+N)%N,d=k>N/2?k-N:k;C.L=C.door?0:(C.k===1?0:-3)*(1-sst(25,45,C.i>N/2?0:C.i));if(d<4&&C.v<9){if(C.m==='ride')spin(C);return 4}return Math.min(lim,Math.sqrt(2*5.5*Math.max(0,d-1))+3)}
function spin(C){C.m='spin';C.mT=0;V.n.spin++;C.dir=C.b>0?1:-1;const o=at(path,Math.round(C.i)),s=C.dir*SET.spinR;C.cx=C.x+Math.cos(C.ps)*s;C.cz=C.z-Math.sin(C.ps)*s;C.h=.5+RND();void o}
// хватит крутиться: игрок подъехал. Срывается, когда нос смотрит вдоль дороги
const e_=C=>{const o=at(C.H,Math.round(C.i)+5);return Math.abs(nrm(o.a-C.ps))<.8||C.mT>1.6};
const near_=C=>{const c=car;let m=99;for(let t=0;t<1.5;t+=.25)m=Math.min(m,hyp(c.pos.x+c.v.x*t-C.x-Math.sin(C.ps)*C.v*t*.6,c.pos.z+c.v.z*t-C.z-Math.cos(C.ps)*C.v*t*.6));return m};
function unspin(C){if(C.hold)return false;if(V.st==='go'&&!V.in){if(!C.door){if(C.i>GATE&&C.i<N-90)return false;const e=V.t-goT;if(C.k===1)return e>.3&&e_(C)||e>1.2;return e>3.2||(e>2.3||hyp(car.pos.x-C.cx,car.pos.z-C.cz)<34)&&e_(C)}const G=M[GATE],d=hyp(car.pos.x-G.x,car.pos.z-G.z);if(d>66||V.t-goT<1.6)return false;return d<50||e_(C)}/* Кочка вот-вот пролетит мимо: пропускает её и срывается следом */if((C.hw||0)<3&&hyp(car.v.x,car.v.z)>2.5&&near_(C)<6.4){C.hw=(C.hw||0)+C.dt_;return false}const o=at(C.H,Math.round(C.i)+3),e=Math.abs(nrm(o.a-C.ps));if(V.st==='bye'||C.delay===0&&V.st==='go'&&!C.gone)return e<.8||C.mT>1.6;const g=ahead(C.i,pi),far=SET.far[C.rk||0];if(g<4.5)return true;return(g<far+9+pv*1.5&&pv>2.5||V.t-inT<4&&pv>5||g<far&&pv>1||g<0)&&(e<.8||g<far+4)}

// ---------- езда
function drive(C,dt){const t=C.t,H=C.H,f=find(H,C.x,C.z,C.i);if(f.d>14&&H.closed){const q=find(H,C.x,C.z);C.i=q.i;C.l=q.l}else{C.i=H.closed?mod(f.i):f.i;C.l=f.l}
 let vw,om,sw,L=C.L,A=C.am;C.mT=(C.mT||0)+dt;C.dt_=dt;if(C.m!=='spin')C.hw=0;if(C.delay>0){C.delay-=dt;if(C.delay<=0)C.delay=0}
 if(C.m==='out'){// выбили: скользит и крутится сама, потом заводится
  const k=Math.max(0,C.v-6.5*dt);C.v=k;C.x+=Math.sin(C.ps)*k*dt;C.z+=Math.cos(C.ps)*k*dt;C.yw*=Math.exp(-dt*1.5);t.yaw+=C.yw*dt;C.b=nrm(t.yaw-C.ps);C.bw=0;C.out+=dt;
  if(C.out>1.1&&C.v<1){if(!seen(C.x,C.z)&&place(C))return;if(C.out>3.2){C.m='ride';C.ps=t.yaw;C.b=0;C.v=1;C.out=0}}wall(C,dt);pose(C,dt);return}
 if(C.m==='spin'){const R=C.door&&!V.in?C.R:C.hold?2.6:SET.spinR;vw=SET.spinV+(R-2.6)*.8+.5*Math.sin(V.t*1.3+C.ph);const X=C.x-C.cx,Z=C.z-C.cz,d=hyp(X,Z)||1;// держится своего круга
  const tan=Math.atan2(X/d,Z/d)+C.dir*(Math.PI/2+cl((d-R)*.7,-.9,.9));om=C.dir*C.v/R+cl(nrm(tan-C.ps)*3.5,-3,3);sw=C.dir*(1.0+.1*Math.sin(V.t*2+C.ph));
  if(!C.hold){const o=at(H,Math.round(C.i)),lm=Math.max(0,o.w-4.4),cc=(C.cx-o.x)*Math.cos(o.a)-(C.cz-o.z)*Math.sin(o.a),e=cl(cc,-lm,lm)-cc;C.cx+=Math.cos(o.a)*cl(e,-1.2*dt,1.2*dt);C.cz-=Math.sin(o.a)*cl(e,-1.2*dt,1.2*dt)}
  if(!C.delay&&unspin(C)){C.m='ride';C.gone=1;C.mT=0;C.burst=1.1;C.v+=2}}
 else{if(V.st==='bye')vw=leave(C,dt);else vw=brain(C,ord.indexOf(C),dt);L=C.L;if(C.m==='spin'){pose(C,dt);return}
  const Ld=3.6+.36*C.v,o=at(H,Math.round(C.i+Ld));const X=o.x+Math.cos(o.a)*L-C.x,Z=o.z-Math.sin(o.a)*L-C.z,e=nrm(Math.atan2(X,Z)-C.ps),q=SET.am/Math.max(C.v,2.5);om=cl(2*C.v*Math.sin(cl(e,-1.57,1.57))/Ld,-q,q);if(Math.abs(e)>1.2)vw=Math.min(vw,6);
  // угол: по повороту впереди, на прямой маятник
  const j=C.i+C.v*.30,s=val(H,H.SW,j),a=val(H,H.TA,j);sw=lerp(a,.52*Math.sin(j*.235+C.ph*.35),s)*A;
  // руль добавляет: чем круче доворачивает на самом деле, тем глубже угол
  sw=cl(sw+cl(om*C.v/SET.am,-1,1)*.16,-.98,.98)*sst(1.5,6,C.v);C.bst=C.burst>0?(C.burst-=dt,1):0;if(C.bst&&Math.abs(sw)<.5)sw=(Math.sign(sw)||1)*.6}
 const a0=C.v;C.v=Math.max(0,C.v+cl(vw-C.v,-8.5*dt,(C.bst?9:6.4)*dt));C.av+=((C.v-a0)/Math.max(dt,1e-3)-C.av)*Math.min(1,dt*8);C.ps=nrm(C.ps+om*dt);C.om=om;
 {const n=Math.max(1,Math.ceil(dt*90)),h=dt/n;for(let i=0;i<n;i++){C.bw+=((sw-C.b)*SET.w0**2-C.bw*2*SET.z*SET.w0)*h;C.bw=cl(C.bw,-5.5,5.5);C.b+=C.bw*h}}
 {const g=Math.abs(C.b)>.22?Math.sign(C.b):0;if(g&&g!==C.bd){if(C.bd)V.n.flick++;C.bd=g}}
 C.x+=Math.sin(C.ps)*C.v*dt;C.z+=Math.cos(C.ps)*C.v*dt;wall(C,dt);pose(C,dt)}
// край полосы: корма может чиркнуть по сугробу, но не уехать в него. Стены домов ещё дальше
const body=(C,o)=>{const e=C.t.yaw-o.a;return 1.95*Math.abs(Math.sin(e))+.8*Math.abs(Math.cos(e))};
function wall(C,dt){if(C.m==='spin'&&C.hold)return;const H=C.H,f=find(H,C.x,C.z,C.i),o=f.o,m=C.fan?99:Math.max(.9,o.w-(H===arch?1.15:Math.max(1.2,body(C,o)*.86)));if(f.d>16)return;const v=Math.abs(f.l)-m;if(v<=0){C.rub=0;return}/* с площади на кольцо заезжают издалека: там прижимать нечего */const p=P.L(C.x,C.z);if(p.q<21&&Math.abs(p.p)<60&&v>1){C.rub=0;return}
 const g=Math.sign(f.l),s=v>1.2?v-1.2+1.2*(1-Math.exp(-dt*9)):v*(1-Math.exp(-dt*9));C.x-=Math.cos(o.a)*g*s;C.z+=Math.sin(o.a)*g*s;if(H.closed)C.ps=nrm(C.ps-cl(nrm(C.ps-o.a)*g,0,1)*g*Math.min(1,dt*6));C.rub=1}
// разъехаться друг с другом, с ДПС и с Кочкой: кружки по длине кузова, уступают только шестёрки
const DOT=[-1.15,0,1.15];
function apart(dt){for(let r=0;r<3;r++){for(let i=0;i<C_.length;i++){const A=C_[i];if(!A.t.on)continue;for(let j=i+1;j<C_.length;j++)if(C_[j].t.on)shove(A,C_[j].t,C_[j],2.02,.5);for(const q of cops)shove(A,q,null,2.05,1);
   // Кочку не бьём: место уступаем заранее, но мягко, иначе машину дёргает
   const c=car;if(hyp(c.pos.x-A.t.x,c.pos.z-A.t.z)<5.2){_n.x=c.pos.x;_n.z=c.pos.z;_n.yaw=c.yaw||0;shove(A,_n,null,2.4,Math.min(1,dt*7))}}}
 for(const A of C_)if(A.t.on&&A.m!=='out')duck(A,dt)}
// заранее: где обе машины будут через 0, 0.3 и 0.6 с; ближе 2,9 м шестёрка плавно уходит в свою сторону
function duck(A,dt){const c=car,t=A.t,s=Math.sin(t.yaw),k=Math.cos(t.yaw),S=Math.sin(c.yaw||0),Q=Math.cos(c.yaw||0),wx=c.v.x-t.vx,wz=c.v.z-t.vz;let nx=0,nz=0,b=0;const d0=hyp(t.x-c.pos.x,t.z-c.pos.z);
 if(d0<16)for(const h of[0,.3,.6])for(const e of DOT)for(const g of DOT){const X=t.x+s*e-c.pos.x-S*g-wx*h,Z=t.z+k*e-c.pos.z-Q*g-wz*h,d=hyp(X,Z)||.01,w=(2.9-d)*(1-h*.7);if(w>b){b=w;nx=X/d;nz=Z/d}}
 // от хода Кочки уходим вбок, а не вперёд: вперёд она всё равно быстрее
 if(b>0){const v=hyp(c.v.x,c.v.z);if(v>3){const lx=c.v.z/v,lz=-c.v.x/v,q=nx*lx+nz*lz,g=Math.abs(q)>.12?Math.sign(q):(A.dk||A.lsd||1);A.dk=g;nx=lerp(nx,lx*g,.75);nz=lerp(nz,lz*g,.75);const l=hyp(nx,nz)||1;nx/=l;nz/=l}move(A,nx,nz,Math.min(5.2,b*6.5)*dt)}else A.dk=0;
 // коридор камеры
 const px=cam.position.x,pz=cam.position.z,ax=c.pos.x-px,az=c.pos.z-pz,l=hyp(ax,az)||1;if(l>14)return;let m=0,sx=1;for(const e of DOT){const X=t.x+s*e-px,Z=t.z+k*e-pz,f=(X*ax+Z*az)/l,q=(X*az-Z*ax)/l;if(f>-2.5&&f<l-1){const w=2.5-Math.abs(q);if(w>m){m=w;sx=Math.sign(q)||1}}}if(m>0)move(A,az/l*sx,-ax/l*sx,Math.min(6,m*7)*dt)}
const move=(A,nx,nz,p)=>{A.x+=nx*p;A.z+=nz*p;A.t.x+=nx*p;A.t.z+=nz*p;if(A.m==='spin'){A.cx+=nx*p;A.cz+=nz*p}};
const _n={x:0,z:0,yaw:0};
function shove(A,q,B,R,k){const t=A.t;if(hyp(t.x-q.x,t.z-q.z)>5.4)return;const s=Math.sin(t.yaw),c=Math.cos(t.yaw),S=Math.sin(q.yaw),Q=Math.cos(q.yaw);let b=0,nx=0,nz=0;for(const e of DOT)for(const g of DOT){const X=t.x+s*e-q.x-S*g,Z=t.z+c*e-q.z-Q*g,d=hyp(X,Z)||.01;if(R-d>b){b=R-d;nx=X/d;nz=Z/d}}if(b<=0)return;const p=Math.min(b,.6)*k;A.x+=nx*p;A.z+=nz*p;t.x+=nx*p;t.z+=nz*p;if(B){B.x-=nx*p;B.z-=nz*p;B.t.x-=nx*p;B.t.z-=nz*p}A.sh=1}
// удар Кочки: толкнуло, качнуло, поехала дальше. Сильный удар выбивает
function kicked(C){const t=C.t;if(t.kick<=.05){t.kick=0;return}const k=t.kick;t.kick=0;V.n.hit++;if(C.m==='out')return;const vx=t.vx,vz=t.vz,v=hyp(vx,vz);if(k>8){V.n.out++;C.m='out';C.out=0;C.ps=Math.atan2(vx,vz);C.v=Math.min(v,14);C.yw=cl(t.w,-4,4)||(RND()<.5?-3:3);horn(C,1);sfx('bump',.6);puff(C,26);return}
 if(v>1&&C.m!=='spin'){const e=nrm(Math.atan2(vx,vz)-C.ps);C.ps=nrm(C.ps+cl(e,-.35,.35));C.v=mv(C.v,v*Math.cos(e),3)}else if(C.m==='spin'){C.cx+=cl(vx,-2,2)*.2;C.cz+=cl(vz,-2,2)*.2}C.bw+=cl(t.w,-2.5,2.5)*1.1;if(!(C.hk>V.t)){C.hk=V.t+3;horn(C,1)}}
// потерялась или выбита: ставим туда, где игрок не видит, впереди него
function place(C){for(let d=20;d<92;d+=3){const j=mod(Math.round(pi)+d),o=M[j];if(o.w<5.4||seen(o.x,o.z,1.3)||seen(o.x+Math.sin(o.a)*3,o.z+Math.cos(o.a)*3,1.3)||C_.some(D=>D!==C&&hyp(D.x-o.x,D.z-o.z)<9)||cops.some(q=>hyp(q.x-o.x,q.z-o.z)<10))continue;
  C.x=o.x;C.z=o.z;C.i=j;C.l=0;C.ps=o.a;C.v=Math.max(5,Math.min(pv,VM[j]));C.b=TA[j]*.9;C.bw=0;C.m='ride';C.out=C.un=0;C.sk[0]=C.sk[1]=null;C.H=path;V.n.back++;pose(C,0);return true}return false}

// ---------- прощание: веером, каждая в свой проём
const roads=()=>[path,bow,arch];
function leave(C,dt){const g=ahead(C.i,pi);if(!C.by){const l=P.L(C.x,C.z);C.H=path;C.L=(C.k-1)*1.4;
  // ещё во дворах: кто впереди, уходит вперёд с запасом, кто сзади, держится подальше от камеры
  if(l.q>17||l.p<-60)return g>0?Math.min(16,val(path,VM,C.i)*1.15,Math.max(9,pv+(16-g)*.8)):Math.max(0,Math.min(12,pv-2+(-g-15)*.6));
  // на площади каждая уходит в свою сторону: первая ведёт дальше по кругу, вторая крутит пятак справа, третья ныряет в арку. Те, что за спиной у игрока, вперёд не лезут
  const used=C_.map(D=>D.by),fr=roads().filter(r=>!used.includes(r)&&!(r!==path&&find(r,C.x,C.z).i>r.M.length-12)),o=g<2&&fr.includes(arch)?arch:fr[0]||path;C.by=C.H=o;C.fan=2.5;const f=find(C.H,C.x,C.z);C.i=o===arch?Math.min(f.i,14):f.i;horn(C,3);C.L=0;return 10}
 C.fan=Math.max(0,C.fan-dt);if(C.fan<.05)C.fan=0;C.byT=(C.byT||0)+dt;const end=!C.H.closed&&C.i>C.H.M.length-(C.H===arch?4:3),d=hyp(C.x-car.pos.x,C.z-car.pos.z);
 if(end&&C.H===bow){spin(C);C.hold=1;return SET.spinV}if(end){C.H=path;const f=find(path,C.x,C.z);C.i=f.i;C.l=f.l}
 if(C.byT>2&&(!seen(C.x,C.z)||d>110)){gone(C);return 0}
 return Math.min(15.5,val(C.H,C.H.VM,C.i+2)*(C.H===path?1.1:1))}
const gone=C=>{C.t.g.visible=false;C.gone_=1;take(C.t)};

// ---------- вид
const puff=(C,n)=>{const t=C.t;for(let i=0;i<n;i++)emit(t.x+(RND()-.5)*2,t.g.position.y+.2+RND()*.5,t.z+(RND()-.5)*2,(RND()-.5)*6,1+RND()*3,(RND()-.5)*6,1.3,1.35,1.42,.6,.2+RND()*.3,1.2,3,1.4)};
function pose(C,dt){const t=C.t;if(!t.on)return;t.yaw=C.m==='out'?t.yaw:C.ps+C.b;
 // по линии идёт перёд машины, корму выносит наружу
 const d=.75;t.x=C.x+d*(Math.sin(C.ps)-Math.sin(t.yaw))*(C.m==='out'?0:1);t.z=C.z+d*(Math.cos(C.ps)-Math.cos(t.yaw))*(C.m==='out'?0:1);t.vx=Math.sin(C.ps)*C.v;t.vz=Math.cos(C.ps)*C.v;t.w=0;t.v=C.v;t.s=t.z;t.u=t.x-cx(t.z);t.dir=1}
function draw_(C,dt){const t=C.t;if(!t.on)return;const u=t.g.userData,q=Math.abs(C.b),k=sst(.18,.75,q)*sst(1.5,7,C.v),dist=hyp(t.x-car.pos.x,t.z-car.pos.z);t.x0=t.x;show(t,0);t.rot+=C.v*Math.cos(C.b)*dt/t.wr;t.wheels.forEach((w,i)=>w.rotation.x=t.rot*(i===2?1.9:1));if(u.steer)u.steer(cl(-C.b*.95+(C.om||0)*.05,-.62,.62));
 // кузов валится наружу дуги, приседает на газу
 C.roll+=(cl((C.om||0)*C.v*.006+C.bw*.012,-.11,.11)-C.roll)*Math.min(1,dt*7);t.g.rotation.z+=C.roll;t.g.rotation.x-=cl(C.av*.004,-.03,.03);if(!calm)t.g.position.y+=.012*Math.sin(V.t*31+C.ph)*Math.min(1,C.v/8);
 // стопы: сброс перед поворотом и миг перекладки
 if(C.sh&&V.st==='go'&&C.i>GATE+16&&C.i<300)C.sh=0;/* sh: заезд на виду, от пятака до проёма: снега вдвое, следы сплошные, левый поворотник */
 const br=C.av<-1.6||C.v<1||C.m==='ride'&&Math.abs(C.bw)>2.4&&C.b*C.bw<0;C.brT=br?.16:Math.max(0,(C.brT||0)-dt);const b=C.brT>0;if(b!==t.br){t.br=b;u.brake(b)}
 // ждёт или прощается: моргает фарами и аварийкой
 const call=V.st==='wait'||V.st==='bye'||C.m==='spin'||C.m==='out'||C.sh;C.fl+=dt;const c=(C.fl+C.k*.37)%1.5,off=call&&(c<.13||c>.26&&c<.39);if(off!==t.park){t.park=off;t.lit=0;u.lights(!off)}const bl=C.sh&&V.st==='go'?-1:call?2:0;if(bl!==C.bl){C.bl=bl;u.blink(bl)}
 DRF.near=Math.min(DRF.near,dist);V.near=Math.min(V.near,dist);DRF.sk=Math.max(DRF.sk,cl(q*1.6,0,1)*Math.min(1,C.v/6)/(1+dist*dist*.0012));
 if(dist>115)return;const s=Math.sin(t.yaw),z=Math.cos(t.yaw),y=t.g.position.y;
 // снег: комья веером из-под ведущих и пыль следом, как у Кочки на площади
 if(WX.snow>.3){const Q=.72*lerp(1,2.6,WX.nt)*.85,m=(C.bst||C.sh&&V.st==='go'?2:1)*(calm?.35:1)*(dist>55?.4:1);for(let n=dt*m*(10*Math.min(1,C.v/8)+78*k);n>0;n--){if(n<1&&RND()>n)break;const e=RND()<.5?.62:-.62,X=t.x-s*1.2+z*e,Z=t.z-z*1.2-s*e,p=2+4*RND(),r=(RND()-.5)*.9;if(RND()<.34)emit(X,y+.15,Z,-s*p*1.7+z*r*3+t.vx*.3,1.6+RND()*4*k,-z*p*1.7-s*r*3+t.vz*.3,Q*1.15,Q*1.19,Q*1.25,.9,.03+RND()*RND()*.09,1,8.5,.06);else{const h=RND();emit(X,y+.2+.3*h*k,Z,-s*p*.8+t.vx*.2,.8+(1+2*h)*k,-z*p*.8+t.vz*.2,Q,Q*1.03,Q*1.09,.28+.2*k,.34+RND()*.36,1.4,.9,2.1+1.3*k)}}
  // корма чиркнула по сугробу
  if(C.rub&&k>.3&&RND()<dt*40)for(let i=0;i<3;i++)emit(t.x-s*1.9,y+.3,t.z-z*1.9,(RND()-.5)*3+t.vx*.4,2+RND()*2.5,(RND()-.5)*3+t.vz*.4,1.5,1.56,1.64,.6,.16+RND()*.2,1,6,1)}
 // следы задних колёс
 for(let i=0;i<2;i++){const e=i?-.62:.62,X=t.x-s*1.02+z*e,Z=t.z-z*1.02-s*e,l=C.sk[i];if(q<.2&&!(C.sh&&V.st==='go')||C.v<1.5||C.m==='spin'&&(C.mT>3||C.door&&V.st==='go')){C.sk[i]=null;continue}const Y=base(Z,X-cx(Z));if(!l){C.sk[i]={x:X,y:Y,z:Z};continue}const dx=X-l.x,dz=Z-l.z,d=hyp(dx,dz);if(d<.5)continue;if(d<2.5){SM.makeRotationY(Math.atan2(dx,dz)).scale(S3.set(.17+.12*k+(C.sh?.1:0),1,d));SM.elements[9]=Y-l.y;/* след лежит по уклону: ровные куски уходили под снег ступеньками */SM.setPosition((X+l.x)/2,(Y+l.y)/2+.03,(Z+l.z)/2);skid.setMatrixAt(ski=(ski+1)%SKN,SM);V.ch=1}l.x=X;l.y=Y;l.z=Z}}

// ---------- видит ли их игрок; метка у края экрана и огни у проёма
let el=null,mS='',ar=null;const look_=dt=>{let any=0,b=null;for(const C of C_){C.see=0;if(!C.t.on)continue;const t=C.t,d=hyp(t.x-cam.position.x,t.z-cam.position.z);_v.set(t.x,t.g.position.y+.8,t.z).project(cam);C.see=_v.z<1&&d<95&&Math.abs(_v.x)<.96&&Math.abs(_v.y)<.96&&!hits(cam.position.x,cam.position.z,t.x,t.z)?1:0;if(C.see&&C.m!=='out')any=1;if((C.g>-3||!V.in)&&(!b||C.g<b.g))b=C}
 // видел только что: полсекунды не дёргаемся
 eyeT=any?0:eyeT+dt;V.eye=eyeT<.5?1:0;gate_(V.in&&(pi>GATE+12&&pi<440||pd>30)?0:1);
 if(V.st!=='go'||V.eye||!b||eyeT<.6||V.t-goT<1.2||dead){mark_(0);return}
 // сторона, куда они ушли; прямо по курсу за домом: сторона ближайшего поворота
 const y=Math.atan2(car.pos.x-cam.position.x,car.pos.z-cam.position.z);let a=nrm(Math.atan2(b.t.x-car.pos.x,b.t.z-car.pos.z)-y);if(Math.abs(a)<.3){const o=at(path,Math.round(pi)+16);a=nrm(Math.atan2(o.x-car.pos.x,o.z-car.pos.z)-y)}mark_(a>0?1:-1)};
function mark_(k){const s=k?(k>0?'l':'r'):'';if(s===mS)return;mS=s;if(!el){if(!k)return;const c=document.createElement('style');c.textContent='#dvs{position:fixed;top:60%;display:flex;align-items:center;gap:9px;padding:7px 13px 8px;border-radius:10px;background:rgba(16,25,26,.82);color:#ffc21f;font:800 25px/1 "Sofia Sans Extra Condensed","Arial Narrow",sans-serif;letter-spacing:.02em;white-space:nowrap;pointer-events:none;z-index:2}#dvs[hidden]{display:none}#dvs i{width:15px;height:15px;border:solid #ffc21f;border-width:0 0 5px 5px;transform:rotate(45deg);animation:dvsm .7s ease-in-out infinite alternate}#dvs.l{left:calc(14px + var(--sl,0px))}#dvs.r{right:calc(14px + var(--sr,0px));flex-direction:row-reverse}#dvs.r i{transform:rotate(225deg)}@keyframes dvsm{from{opacity:.45}}body:has(#pause:not([hidden])) #dvs,body.scene #dvs,body.clash #dvs{visibility:hidden}@media(max-height:480px){#dvs{top:63%;font-size:19px;padding:5px 10px 6px;gap:7px}body.touch #dvs.r{right:calc(214px + var(--sr,0px))}#dvs i{width:11px;height:11px;border-width:0 0 4px 4px}}';document.head.append(c);el=document.createElement('div');el.id='dvs';el.innerHTML='<i></i><span>Шестёрки</span>';document.body.append(el)}
 el.hidden=!s;if(s)el.className=s}
// проём во дворы: дуга тёплых лампочек и свет на снегу, огоньки бегут внутрь. Своих ламп в сцене не добавляет
const AB=46,ac=new THREE.Color();function gateBuild(){const G=M[GATE],w=G.w+2.2,H=5.6,g=new THREE.Group(),cs=Math.cos(G.a),sn=Math.sin(G.a),y=k=>base(G.z-sn*k,G.x+cs*k-cx(G.z-sn*k));
 const b=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.13,1),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.98,depthWrite:false,fog:false,toneMapped:false,side:THREE.DoubleSide}),AB);for(let i=0;i<AB;i++){const t=i/(AB-1)*2-1,u=Math.abs(t);let k,h;if(u>.52){k=Math.sign(t)*w;h=H*(1-(u-.52)/.48)}else{k=w*t/.52;h=H+1.5*(1-(t/.52)**2)}SM.makeTranslation(G.x+cs*k,Math.max(y(k),y(0))+h+.15,G.z-sn*k);b.setMatrixAt(i,SM);b.setColorAt(i,ac.setRGB(1,.6,.15))}b.frustumCulled=false;b.renderOrder=5;g.add(b);
 const p=new THREE.InstancedMesh(new THREE.CylinderGeometry(.06,.08,H,8).translate(0,H/2,0),std({color:0x4a4e53,roughness:.7}),2);[-1,1].forEach((q,i)=>{SM.makeTranslation(G.x+cs*w*q,y(w*q)-.1,G.z-sn*w*q);p.setMatrixAt(i,SM)});p.frustumCulled=false;g.add(p);
 const t=canvasTex(64,64,(c,q)=>{const e=c.createRadialGradient(q/2,q/2,0,q/2,q/2,q/2);e.addColorStop(0,'#fff');e.addColorStop(.35,'#777');e.addColorStop(.7,'#1c1c1c');e.addColorStop(1,'#000');c.fillStyle=e;c.fillRect(0,0,q,q)}),f=new THREE.Mesh(new THREE.PlaneGeometry(1,1,14,14),new THREE.MeshBasicMaterial({map:t,color:0xffffff,transparent:true,depthWrite:false,fog:false,toneMapped:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-6})),a=f.geometry.attributes.position;for(let i=0;i<a.count;i++){const X=G.x+a.getX(i)*30,Z=G.z+a.getY(i)*30;a.setXYZ(i,X,(window.DVOR&&DVOR.top?Math.max(DVOR.h(X,Z),0*DVOR.top(X,Z)):base(Z,X-cx(Z)))+.1,Z)}f.frustumCulled=false;f.renderOrder=2;g.add(f);const t2=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:t,color:0xffffff,transparent:true,depthWrite:false,fog:false,toneMapped:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));t2.position.set(G.x,y(0)+5,G.z);t2.renderOrder=6;t2.frustumCulled=false;g.add(t2);const A=[];for(let i=0;i<AB;i++){b.getMatrixAt(i,SM);A.push([SM.elements[12],SM.elements[13],SM.elements[14]])}scene.add(g);ar={g,b,f,h:t2,A,k:0}}
function gate_(on){if(!ar){if(!on)return;gateBuild()}ar.k=on?1:0;ar.g.visible=!!on&&V.st!=='off'&&V.st!=='bye';if(!ar.g.visible)return;const T=U.t.value,G=M[GATE],d=hyp(cam.position.x-G.x,cam.position.z-G.z),z=cl(d/20,1,3.4);for(let i=0;i<AB;i++){const A=ar.A[i];SM.makeScale(z,z,z).setPosition(A[0],A[1],A[2]);ar.b.setMatrixAt(i,SM);const u=1-Math.abs(i/(AB-1)*2-1),q=calm?.6:.25+.75*Math.max(0,Math.sin(u*14-T*6.5));ar.b.setColorAt(i,ac.setRGB(2.6*q,1.25*q,.22*q))}ar.b.instanceColor.needsUpdate=ar.b.instanceMatrix.needsUpdate=true;const k=calm?.34:.30+.12*Math.sin(T*6.5),h=k*2.1*sst(14,40,d);ar.h.quaternion.copy(cam.quaternion);ar.h.scale.set(16+d*.12,9+d*.09,1);ar.h.material.color.setRGB(h,h*.5,h*.1);ar.f.material.color.setRGB(k,k*.52,k*.12)}
// ---------- шаг
V.step=(dt,play)=>{if(run!==NY.run){run=NY.run;V.reset()}V.near=1e9;V.lead=false;const z=car.pos.z,DO=window.DVOR;
 // без сценария поста заезд «Дворы» ведём сами: постояли, позвали, поехали
 // с постом (DVB) встают на площади, как только мост перекрыт, а срывает их DVS.go()
 if(V.auto&&V.st==='off'&&!V.shown&&play&&(DO&&DO.mode||window.DVB&&DVB.st==='block')){V.shown=1;V.wait();V.aT=0}
 if(V.st==='wait'&&V.auto&&DO&&DO.mode&&play&&(V.aT+=dt)>.05){V.go();player(1);C_.forEach((C,k)=>{const j=mod(Math.round(pi)+16+k*8),o=M[j];Object.assign(C,{m:'ride',x:o.x,z:o.z,i:j,l:0,ps:o.a,v:8,b:0,bw:0,delay:0,gone:1,door:0,sh:0});pose(C,0)});ord=C_.slice();V.in=true}
 if(V.st==='off'||!C_.length)return;if(state!=='play'){for(const C of C_)if(C.t.on)show(C.t,0);mark_(0);return}if(dt<=0)return;V.t+=dt;others();player(dt);
 if(!skid){skid=new THREE.InstancedMesh(sk_.geometry,sk_.material,SKN);skid.frustumCulled=false;skid.renderOrder=1;SM.makeScale(0,0,0);for(let i=0;i<SKN;i++)skid.setMatrixAt(i,SM);scene.add(skid)}skid.visible=true;V.ch=0;
 // порядок в колонне: меняются местами только при явном обгоне
 for(const C of C_)C.g=ahead(C.i,pi);for(let j=0;j<ord.length-1;j++)if(ord[j].g>ord[j+1].g+2.6){const q=ord[j];ord[j]=ord[j+1];ord[j+1]=q}
 // бок о бок раз в несколько секунд, где широко впереди на 25 м
 if(V.st==='go'){const n=ord[0];if(sideOn>0){sideOn-=dt;let ok=n===sideC/* обогнали: у новой ближней стороны ещё нет */&&pv>6&&n.m==='ride'&&pd<6;for(let d=0;d<14;d+=3)if(M[mod(Math.round(pi)+d)].w<6)ok=false;if(!ok||V.sp>0||Math.abs(pl+n.sd_*4.3)>at(path,Math.round(n.i)).w-1.2)sideOn=0;if(sideOn<=0)sideT=5+RND()*4}else if((sideT-=dt)<0){let ok=pv>10&&!V.sp&&n.m==='ride'&&n.g>3&&n.g<11&&pd<5;for(let d=0;d<24;d+=3)if(M[mod(Math.round(pi)+d)].w<6.3)ok=false;if(ok){sideC=n;n.sd_=n.l>pl?1:-1;const w=at(path,Math.round(n.i)).w;if(Math.abs(pl+n.sd_*4.3)>w-1.4)n.sd_=-n.sd_;if(Math.abs(pl+n.sd_*4.3)<w-1.4){sideOn=4.5;V.n.side++}else sideT=1}else sideT=.4}}
 /* sp: 1 на площади и в воротах, во дворах тает за шесть секунд */if(V.st==='go'&&pi>78&&pi<440&&pd<7)V.sp=Math.max(0,V.sp-dt/6);
 if((losT-=dt)<0){losT=.2;for(const C of C_)C.los=!hits(car.pos.x,car.pos.z,C.x,C.z)}
 for(const C of C_){if(!C.t.on)continue;kicked(C);if(V.st==='bye'&&C.hold&&(C.byT+=dt)>3&&(!seen(C.x,C.z)||hyp(C.x-car.pos.x,C.z-car.pos.z)>100)){gone(C);continue}drive(C,dt);
  // отстала на полкруга или убежала туда, где её не видно: появляется впереди
  if(V.st==='go'&&C.t.on){const g=ahead(C.i,pi);C.un=(g>90||g<-16)&&!seen(C.x,C.z)?C.un+dt:0;if(C.un>.7){C.un=.2;place(C)}}
  if(C.m==='spin'&&(C.h-=dt)<0){C.h=3+RND()*2.6;if(!C.hold||V.t>1)horn(C,2)}}
 look_(dt);V.lead=V.st==='go'&&(!V.in&&V.t-goT<12/* жёлтые стрелки на площади идут вдоль кольца, то есть прямо, и сбивают: поворот показывают сами */||V.eye>0&&C_.some(C=>C.see&&C.g>1&&C.m!=='out'));/* ведут: жёлтые стрелки можно погасить */apart(dt);for(const C of C_)if(C.t.on){wall(C,dt*.5);pose(C,dt);draw_(C,dt)}
 for(let i=chor.length-1;i>=0;i--)if(chor[i][0]<=V.t){const C=chor[i][1];chor.splice(i,1);if(C.t.on&&V.t-lastH>.11){lastH=V.t;sfx('horn',loud(C.t))}}
 if(V.ch)skid.instanceMatrix.needsUpdate=true;if(V.st==='bye'){V.bt+=dt;if(!C_.some(C=>C.t.on)){V.reset();V.shown=1}}};
// ---------- антенны с лампочками: гибкий прут за крышей, цветные огоньки, флажок и фигурка на кончике. Видно поверх Кочки и из-за сугроба, потому что прут высокий, а не потому что светит
// у каждой свой нрав: 0 звёздочка (огоньки бегут вверх), 1 чёртик-мандарин (трясётся от смеха), 2 снежинка (дышит медленно), 3 шарик у той, что стоит на площади
const ant=(()=>{const NS=4,NB=7,NR=11,NF=6,LN=2.6,PV=NR*4+NF*2,q_=[],S=[],T_=new THREE.Vector3(),X_=new THREE.Vector3(),lp=[],D=new THREE.Vector3();let g=null,P,N_,bm,fig=[],rod;
 const COL=[[[1.5,.16,.08],[1.35,.75,.1],[.15,1.1,.22],[.2,.45,1.6]],[[1.5,.5,.05],[.3,1.1,.12],[1.5,.2,.06]],[[.35,.8,1.6],[1.1,1.2,1.35],[.55,.4,1.5]],[[1.5,.14,.12],[1.2,1.1,.9],[1.45,.7,.1]]],FL=[[.75,.05,.04],[.85,.3,.03],[.08,.22,.6],[.7,.55,.08]];
 // фигурка из кусков одного материала: [сетка, цвет]
 const glue=L=>{const p=[],c=[];for(const[G,k]of L){const n=G.index?G.toNonIndexed():G,A=n.attributes.position,Q=n.attributes.normal;for(let i=0;i<A.count;i++){p.push(A.getX(i),A.getY(i),A.getZ(i));const l=.62+.38*Math.max(0,Q.getZ(i)*.6+Q.getY(i)*.5+.3);c.push(k[0]*l,k[1]*l,k[2]*l)}}const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(p,3));o.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return o};
 const star=()=>{const p=[];for(const z of[.34,-.34])for(let i=0;i<10;i++){const a=i*Math.PI/5,b=(i+1)*Math.PI/5,R=i%2?.46:1.15,Q=i%2?1.15:.46,A=[Math.sin(a)*R,Math.cos(a)*R,0],B=[Math.sin(b)*Q,Math.cos(b)*Q,0];p.push(0,0,z,...(z>0?B:A),...(z>0?A:B))}const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(p,3));o.computeVertexNormals();return o};
 const sp=(r,x,y,z,a=1)=>new THREE.SphereGeometry(r,12,9).scale(1,a,1).translate(x,y,z),con=(r,h,a,x,y,z)=>new THREE.ConeGeometry(r,h,7).rotateZ(a).translate(x,y,z),box=(w,h,x,y,a)=>new THREE.BoxGeometry(w,h,.16).translate(x,y,0).rotateZ(a);
 const FIG=[()=>glue([[star(),[1.35,.72,.08]]]),
  ()=>glue([[sp(.86,0,0,0,.9),[.95,.24,.012]],[con(.2,.62,-.45,.5,.86,.1),[.8,.03,.02]],[con(.2,.62,.45,-.5,.86,.1),[.8,.03,.02]],[sp(.23,.3,.2,.72),[1.05,1.05,1]],[sp(.23,-.3,.2,.72),[1.05,1.05,1]],[sp(.11,.27,.17,.92),[.01,.01,.01]],[sp(.11,-.27,.17,.92),[.01,.01,.01]],[new THREE.TorusGeometry(.4,.06,5,10,2.2).rotateZ(Math.PI+.47).translate(0,-.08,.76),[.12,.01,.01]],[sp(.24,.18,.92,-.1,.4),[.12,.8,.12]]]),
  ()=>glue([0,1,2,3,4,5].flatMap(i=>[[box(.16,1.05,0,.56,i*Math.PI/3),[.75,1.15,1.6]],[box(.13,.4,0,.2,.8).translate(-.16,.7,0).rotateZ(i*Math.PI/3),[.75,1.15,1.6]],[box(.13,.4,0,.2,-.8).translate(.16,.7,0).rotateZ(i*Math.PI/3),[.75,1.15,1.6]]])),
  ()=>glue([[sp(.86,0,0,0),[1,.05,.045]],[new THREE.TorusGeometry(.84,.09,5,18).rotateX(Math.PI/2),[1.1,.8,.25]],[new THREE.CylinderGeometry(.22,.22,.3,8).translate(0,.95,0),[1.2,.9,.3]]])];
 function build(sc){if(g)return;g=new THREE.Group();const G=new THREE.BufferGeometry(),I=[],C=new Float32Array(NS*PV*3);P=new Float32Array(NS*PV*3);N_=new Float32Array(NS*PV*3);for(let k=0;k<NS;k++){const o=k*PV;for(let i=0;i<NR-1;i++)for(let j=0;j<4;j++){const a=o+i*4+j,b=o+i*4+(j+1)%4;I.push(a,b,a+4,b,b+4,a+4)}for(let i=0;i<NF-1;i++){const a=o+NR*4+i*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}for(let i=0;i<PV;i++)C.set(i<NR*4?[.10,.10,.11]:FL[k],(o+i)*3)}
  G.setAttribute('position',new THREE.BufferAttribute(P,3).setUsage(THREE.DynamicDrawUsage));G.setAttribute('normal',new THREE.BufferAttribute(N_,3).setUsage(THREE.DynamicDrawUsage));G.setAttribute('color',new THREE.BufferAttribute(C,3));G.setIndex(I);rod=new THREE.Mesh(G,std({vertexColors:true,side:THREE.DoubleSide,roughness:.6,snow:0}));rod.frustumCulled=false;g.add(rod);
  bm=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),new THREE.MeshBasicMaterial({color:0xffffff,fog:false,toneMapped:false}),NS*NB);SM.makeScale(0,0,0);for(let i=0;i<NS*NB;i++){bm.setMatrixAt(i,SM);bm.setColorAt(i,ac.setRGB(1,1,1))}bm.frustumCulled=false;g.add(bm);
  const m=new THREE.MeshBasicMaterial({vertexColors:true,fog:false,toneMapped:false,side:THREE.DoubleSide});for(let k=0;k<NS;k++){const f=new THREE.Mesh(FIG[k](),m);f.frustumCulled=false;f.visible=false;fig.push(f);g.add(f);S.push({x:0,z:0,vx:0,vz:0,px:0,pz:0,ux:0,uz:0,ax:0,az:0,t:null,on:0,ph:k*1.7})}sc.add(g)}
 const hide=k=>{const s=S[k];if(!s.on)return;s.on=0;s.t=null;P.fill(0,k*PV*3,(k+1)*PV*3);SM.makeScale(0,0,0);for(let i=0;i<NB;i++)bm.setMatrixAt(k*NB+i,SM);fig[k].visible=false;return 1};
 function put_(k,t,dt){const s=S[k],T=U.t.value,m=t.g;m.updateMatrix();const e=m.matrix.elements;
  // прут стоит на левом заднем крыле, чуть откинут назад
  const x=e[0]*.69+e[4]*.9+e[8]*-1.5+e[12],y=e[1]*.69+e[5]*.9+e[9]*-1.5+e[13],z=e[2]*.69+e[6]*.9+e[10]*-1.5+e[14];
  if(s.t!==t||hyp(x-s.px,z-s.pz)>3){s.t=t;s.px=x;s.pz=z;s.x=s.z=s.vx=s.vz=s.ax=s.az=0;s.ux=s.uz=0;s.nw=2}
  if(dt>0){const ux=(x-s.px)/dt,uz=(z-s.pz)/dt;if(s.nw){s.nw--;s.ux=ux;s.uz=uz}const f=Math.min(1,dt*14);s.ax+=(cl((ux-s.ux)/dt,-30,30)-s.ax)*f;s.az+=(cl((uz-s.uz)/dt,-30,30)-s.az)*f;s.ux=ux;s.uz=uz;s.px=x;s.pz=z;
   // кончик живёт на пружине: отстаёт от разгона, хлещет наружу в заносе, на скорости его кладёт ветром
   const w=6.6,q=calm?1.1:2.7,tx=-e[8]*.2-ux*.022,tz=-e[10]*.2-uz*.022;for(let n=Math.max(1,Math.ceil(dt*90)),h=dt/n;n>0;n--){s.vx+=(-(s.x-tx)*w*w-s.vx*2*.17*w-s.ax*q)*h;s.vz+=(-(s.z-tz)*w*w-s.vz*2*.17*w-s.az*q)*h;s.x+=s.vx*h;s.z+=s.vz*h}const l=hyp(s.x,s.z);if(l>1.45){s.x*=1.45/l;s.z*=1.45/l;s.vx*=.6;s.vz*=.6}}
  const cd=hyp(x-cam.position.x,z-cam.position.z),bx=s.x,bz=s.z,hh=LN*Math.sqrt(1-Math.min(.55,(bx*bx+bz*bz)*.62/LN/LN)),pt=(a,v)=>v.set(x+e[4]*hh*a+bx*Math.pow(a,1.9),y+e[5]*hh*a,z+e[6]*hh*a+bz*Math.pow(a,1.9)),o=k*PV;
  for(let i=0;i<NR;i++){const a=i/(NR-1),r=Math.max(.016-.009*a,cd*.0009);pt(a,D);for(let j=0;j<4;j++){const c=j&1?0:j?-1:1,n=j&1?(j>1?-1:1):0,q=(o+i*4+j)*3;P[q]=D.x+c*r;P[q+1]=D.y;P[q+2]=D.z+n*r;N_[q]=c;N_[q+1]=0;N_[q+2]=n}}
  // флажок полощет по ветру от хода
  const v=hyp(s.ux,s.uz),wx=v>.6?-s.ux/v:-e[8],wz=v>.6?-s.uz/v:-e[10],dr=1-Math.min(1,v/5),am=calm?.02:.035+.03*Math.min(1,v/12);pt(.8,X_);for(let i=0;i<NF;i++){const a=i/(NF-1),W=Math.sin(T*(calm?4:9+v*.5)-a*5.5+s.ph)*am*a*2,q=(o+NR*4+i*2)*3,l=.46*a,X=X_.x+wx*l-wz*W,Z=X_.z+wz*l+wx*W,Y=X_.y-dr*a*a*.24;P[q]=X;P[q+1]=Y+.1*(1-a);P[q+2]=Z;P[q+3]=X;P[q+4]=Y-.1*(1-a);P[q+5]=Z;for(let j=0;j<6;j+=3){N_[q+j]=-wz;N_[q+j+1]=.3;N_[q+j+2]=wx}}
  // вдали лампочки чуть крупнее, чтобы оставались точками, а не пропадали
  const r=cl(cd*.0036,.055,.17),K=COL[k];for(let i=0;i<NB;i++){const a=.2+.72*i/(NB-1),h=i*2.4;pt(a,D);const w=k===1&&!calm?.012*Math.sin(T*23+i*2):0;SM.makeScale(r,r*1.25,r).setPosition(D.x+Math.cos(h)*.05+w,D.y,D.z+Math.sin(h)*.05);bm.setMatrixAt(k*NB+i,SM);
   const c=K[i%K.length],q=calm?.85:k===0?.4+.75*Math.pow(.5+.5*Math.sin(T*6-i*.9),2):k===1?(Math.sin(T*7+i*2.7)>-.2?1.05:.3):k===2?.65+.4*Math.sin(T*1.9+i*.35):(Math.floor(T*1.6)+i)%2?1.05:.4;bm.setColorAt(k*NB+i,ac.setRGB(c[0]*q,c[1]*q,c[2]*q))}
  const f=fig[k],R=Math.max(.2,cd*.0085);pt(1,D);f.visible=true;f.position.set(D.x,D.y+R*.8,D.z);f.scale.setScalar(R);f.rotation.set(0,Math.atan2(cam.position.x-D.x,cam.position.z-D.z)+(calm?0:.5*Math.sin(T*1.7+s.ph)),cl((bx*e[0]+bz*e[2])*-.35,-.7,.7)+(k===2?T*.5:k===1&&!calm?.12*Math.sin(T*19):0));s.on=1}
 return{build,S,get g(){return g},step(dt){if(!g)return;let ch=0;for(let k=0;k<NS;k++){const t=k<3?DRF.snake[k]:window.SQ&&SQ._.cars.find(t=>t.on&&t.park&&t.g.visible);if(t&&t.on&&t.g.visible&&hyp(t.x-cam.position.x,t.z-cam.position.z)<230){put_(k,t,dt);ch=1}else if(hide(k))ch=1}
  if(ch){rod.geometry.attributes.position.needsUpdate=rod.geometry.attributes.normal.needsUpdate=true;bm.instanceMatrix.needsUpdate=bm.instanceColor.needsUpdate=true}g.visible=S.some(s=>s.on)}}})();V.ant=ant;
// ---------- подключение: колонна и поток уже есть, свои машины ведём сами
{const s0=stepDrift,m0=driftMove,r0=resetDrift;stepDrift=(dt,play)=>{s0(dt,play);V.step(dt,play);ant.step(dt)};driftMove=(t,dt)=>{if(!t.path||t.path.k!=='dvs')m0(t,dt)};resetDrift=s=>{V.reset();r0(s)}}
{const b=POLE.build;POLE.build=async s=>{await b(s);window.ZAST&&await ZAST.mig();ant.build(s);SQ.ground&&SQ.ground()}}/* частая сетка целины: после дворов, они режут ту же землю */
return V})();
