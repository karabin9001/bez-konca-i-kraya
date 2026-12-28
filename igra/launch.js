// Старт с пробуксовкой: газ с места бросает сцепление, колёса срываются, корма приседает и подвиливает, из-под колёс летит снег. window.LAUNCH
// k: 0..1, сколько осталось от рывка. На скорости и в нотах не работает.
window.LAUNCH=(()=>{
const L={k:0,n:0},V1=12.5,OUT=new V3();let arm=1,t=0,g0=0;
L.reset=()=>{L.k=0;L.n=0;arm=1;t=0;g0=0};
const can=()=>!NOTES.on&&!(DRM.k>.2)&&!(TRIAL.st===1)&&!dead&&!INTRO.on&&car.hp>0;
// газ открывается сразу; вызывается из control после того, как посчитан c.thr
L.gas=(dt,th)=>{const c=car,v=c.speed;if(th<.9){if(v<2.5&&v>-.6)arm=1;g0=0;L.k=Math.max(0,L.k-dt*5);return}
  if(!g0){g0=1;if(arm&&v<3.5&&v>-.6&&can()){arm=0;t=0;L.k=1;L.n++;if(A&&!muted)A.thump(120,.20,.22)}}
  if(L.k>0){t+=dt;c.thr=Math.min(1,c.thr+dt*9);L.k=can()?(1-sst(8.5,V1,v))*(1-sst(2.6,3.4,t)):0;if(c.shiftT>.14)c.shiftT=.14}};
// тяга на колесо: столько, чтобы держать сцепление на пределе и ещё раскрутить резину
L.tw=(w,i,dt,I,T)=>{if(L.k<=.01||car.rev||car.brk>.3)return T;const vf=Math.max(0,car.speed),sp=(i>1?9.5:3.2)*L.k,want=(vf+sp)/WR,hold=.86*Math.max(1500,w.F||0)*WR;return lerp(T,clamp(hold+I*26*(want-w.w),0,2600),L.k)*car.thr};
// подвиливание: только когда водитель сам держит руль
L.wag=dt=>{if(L.k>.05&&car.speed>1)car.w.y+=(car.inp||0)*L.k*1.6*dt};
L.fx=dt=>{if(NOTES.on||EPIC.auto)L.k=Math.max(0,L.k-dt*5);if(L.k<.06||calm&&RND()<.5)return;const c=car,sn=WX.snow>.3;for(let i=0;i<4;i++){const w=c.wheels[i];if(!w.on||w.slip<2)continue;let n=dt*(i>1?110:38)*L.k;for(;n>0;n--){if(n<1&&RND()>n)break;
    const f=clamp(w.slip/9,.3,1.2),a=(RND()-.5)*.5;OUT.set(a,0,-1).applyQuaternion(c.q);const v=(3+RND()*5.5)*f,big=RND()<.45,q=lerp(1,1.7,WX.nt)*(sn?.80:w.off>.3?.30:.62);
    // комья летят назад веером, пыль остаётся облаком
    if(big)emit(w.P.x+OUT.x*.3,w.P.y+.12,w.P.z+OUT.z*.3,OUT.x*v*1.2+c.v.x*.4,(2.2+RND()*3.4)*f,OUT.z*v*1.2+c.v.z*.4,q*1.15,q*1.19,q*1.25,.9,.10+RND()*.17,1.1,8.5,.1);
    else{const z=.16+RND()*.2;emit(w.P.x+OUT.x*.35,w.P.y+.24+z*.5,w.P.z+OUT.z*.35,OUT.x*v*.8+c.v.x*.4,(1.1+RND()*1.5)*f,OUT.z*v*.8+c.v.z*.4,q,q*1.03,q*1.08,.24,z,1.3,.5,1.5)}}}};
return L})();
