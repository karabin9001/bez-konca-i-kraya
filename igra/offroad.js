// Офроад в лесу за мостом: низкая камера у колёс, лебёдка, приборы, звук натуги, снег на бампере. window.OFFR
// Работает только при TRIAL.st===2. Снег берёт из window.SNOW (sink, k, dig), без него судит по TRL.off. Дорогу за водителя не ищет: руль и газ всегда его.
window.OFFR=(()=>{
const O={on:false,k:0,side:0,used:0},V=()=>new V3(),a=V(),b=V(),c_=V(),r_=V(),up=V(),X=V(),Y=V(),q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),M=new THREE.Matrix4(),M2=new THREE.Matrix4(),E=new THREE.Euler();
let sc,G,told={},run=-1,lz=0,lx=0,rho=0,pit=0,rr=0,rp=0,mouse=0,mt=0,inT=0,cakeR=0;
const sn=()=>window.SNOW,play_=()=>state==='play'&&!dead;
// насколько закопаны колёса, как глубоко под машиной, роет ли прямо сейчас
O.sink=i=>sn()&&SNOW.sink?clamp(SNOW.sink(i)||0,0,1):clamp((car.wheels[i].off||0)-.35,0,1)*.5;
const sinkA=()=>(O.sink(0)+O.sink(1)+O.sink(2)+O.sink(3))/4,deep=()=>sn()?clamp(SNOW.k||0,0,1):clamp(car.wheels.reduce((s,w)=>s+(w.off||0)/4,0),0,1),dig=()=>sn()?clamp(SNOW.dig||0,0,1):0;
const once=(k,f)=>{if(!told[k]){told[k]=1;f();return true}},ang=d=>Math.atan2(Math.sin(d),Math.cos(d)),few=()=>post.q>1?1:post.q?.6:.4;
let dir=1;/* 1: трос с носа, −1: с кормы, когда уткнулись носом в ствол или держат назад */const drumP=o=>{const p=GARAGE.cfg&&GARAGE.cfg.bumper;if(dir<0)return o.set(0,-.10,-1.88);return o.set(0,p?-.02:-.075,p?1.94:1.80)};

// ================= ДЕРЕВЬЯ: выбор, метка, качание
let tgt=null,scanT=0,mark,icon,ma=0;
const gy=t=>t.y0===undefined?(t.y0=base(t.z,t.x-cx(t.z))):t.y0,HK_=.95;
const hd=()=>car.yaw+(dir<0?Math.PI:0),nose=()=>{const cs=Math.cos(car.yaw),sn=Math.sin(car.yaw);return car.near.some(t=>{const x=t.x-car.pos.x,z=t.z-car.pos.z,a=x*cs-z*sn,b=x*sn+z*cs;return Math.abs(a)<.72+t.r&&b>1.6&&b<2.05+t.r})};
const val=t=>{const dx=t.x-lx,dz=t.z-lz,d=Math.hypot(dx,dz);if(d<6.5||d>25)return 1e9;const e=Math.abs(ang(Math.atan2(dx,dz)-(hd()+(car.inp||0)*.55*dir)));if(e>1.0||Math.abs(ang(Math.atan2(dx,dz)-hd()))>1.15)return 1e9;
  return e*e*9+Math.max(0,11-d)*.16+Math.max(0,d-16)*.16+(t.r<.2?.8:0)+Math.max(0,gy(t)-car.pos.y-3)*.4};
// трос не должен идти сквозь чужой ствол
const clear_=(t,L)=>{const dx=t.x-lx,dz=t.z-lz,d=Math.hypot(dx,dz),ux=dx/d,uz=dz/d;let n=0;for(const q of L){if(q===t)continue;const x=q.x-lx,z=q.z-lz,l=x*ux+z*uz;if(l>2.5&&l<d-.6&&Math.abs(x*uz-z*ux)<q.r+.15)n++}
  // и машина не должна упереться: коридор в её ширину от бампера вперёд
  for(const q of car.near){if(q===t)continue;const x=q.x-lx,z=q.z-lz,l=x*ux+z*uz;if(l>-.6&&l<Math.min(9,d-2)&&Math.abs(x*uz-z*ux)<q.r+.9)n+=1.4-l*.1}return n};
function scan(){const d_=key.KeyS||key.ArrowDown||hold.b||Math.abs(car.speed)<1&&nose()?-1:1;if(d_!==dir){dir=d_;tgt=null}const L=[];a.copy(drumP(a)).applyQuaternion(car.q).add(car.pos);lx=a.x;lz=a.z;for(const c of chunks){if(Math.abs(c.s0+CH/2-lz)>CH/2+26)continue;for(const t of c.sol||[])if(t.k==='tree'&&t.r>.15&&(!t.ny||NY.on))L.push(t)}
  let q=null,m=1e8;for(const t of L){let e=val(t);if(e>1e8)continue;if(t===tgt)e-=.55;e+=clear_(t,L)*2.2;if(e<m){m=e;q=t}}tgt=q}
// качаем настоящую ёлку: её строка в сетках леса. Запоминаем и возвращаем на место
const sw={t:null,L:[],x:0,v:0,dx:0,dz:0,f:0,on:0};
function grab(t){if(sw.t===t)return;letgo();sw.t=t;sw.L=[];const ch=chunkAt(t.z);for(const m of ch.inst||[]){const e=m.instanceMatrix.array;for(let i=0;i<m.full;i++)if(Math.abs(e[i*16+12]-t.x)<.02&&Math.abs(e[i*16+14]-t.z)<.02)sw.L.push([m,i,e.slice(i*16,i*16+16)])}sw.x=sw.v=0;sw.on=1}
function letgo(){for(const[m,i,e]of sw.L){m.instanceMatrix.array.set(e,i*16);m.instanceMatrix.needsUpdate=true}sw.L=[];sw.t=null;sw.on=0;sw.x=sw.v=0}
function stepTree(dt){if(!sw.t)return;const w=W.st===2?W.T/FM():0,n=Math.ceil(dt/.02);for(let i=0;i<n;i++){sw.v+=((w*.038-sw.x)*46-sw.v*1.7)*dt/n;sw.x+=sw.v*dt/n}if(W.st!==2&&Math.abs(sw.x)<.0006&&Math.abs(sw.v)<.004)return letgo();
  const y=gy(sw.t),ax=X.set(sw.dz,0,-sw.dx).normalize();M.makeRotationAxis(ax,sw.x);M.setPosition(0,0,0);M2.makeTranslation(sw.t.x,y,sw.t.z).multiply(M);M.makeTranslation(-sw.t.x,-y,-sw.t.z);M2.multiply(M);for(const[m,i,e]of sw.L){M.fromArray(e).premultiply(M2);m.instanceMatrix.array.set(M.elements,i*16);m.instanceMatrix.needsUpdate=true}}
// снег с веток: комья и облако, упали и рассыпались
const FN=34,FL=[];let lumps;
function shed(t,n,k=1){n=Math.round(n*few());const y=gy(t);for(let i=0;i<n;i++){const f=FL.find(f=>!f.on);if(!f)break;const h=2.2+RND()*6.5,R=(2.1-h*.16)*Math.sqrt(RND()),g=RND()*6.283;f.on=1;f.w=RND()*.7*k;f.x=t.x+Math.cos(g)*R;f.z=t.z+Math.sin(g)*R;f.y=y+h;f.vx=(RND()-.5)*.6;f.vz=(RND()-.5)*.6;f.vy=0;f.k=.07+RND()*.13;f.r=RND()*6}
  puffT=t;puffN=Math.max(puffN,n*3*k)}
let puffT=null,puffN=0;const glow=()=>lerp(.62,1.5,WX.nt);
function stepLumps(dt){let ch=0;const e=glow();if(puffN>0&&puffT){for(let i=0;i<2&&puffN>0;i++){puffN--;const h=1.6+RND()*6,R=(2.2-h*.16)*Math.sqrt(RND()),g=RND()*6.283;emit(puffT.x+Math.cos(g)*R,gy(puffT)+h,puffT.z+Math.sin(g)*R,(RND()-.5)*.8,-.4-RND()*.8,(RND()-.5)*.8,.74*e,.80*e,.88*e,.30,.5+RND()*.6,1.9,.9,.6)}}
  FL.forEach((f,i)=>{if(!f.on)return;ch=1;if(f.w>0){f.w-=dt;return}f.vy-=9.8*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;f.r+=dt*3;const y=height(f.x,f.z);if(f.y<y+.03){f.on=0;for(let j=0;j<5;j++)emit(f.x,y+.08,f.z,(RND()-.5)*2.4,.7+RND()*1.5,(RND()-.5)*2.4,.74*e,.80*e,.88*e,.5,.10+RND()*.2,.7,5,.9);if(A&&Math.hypot(f.x-car.pos.x,f.z-car.pos.z)<16)thud(210,.05+f.k*.25,.09);M.makeScale(0,0,0)}else{M.compose(a.set(f.x,f.y,f.z),q1.setFromEuler(E.set(f.r,f.r*.7,0)),b.set(f.k,f.k*.8,f.k))}lumps.setMatrixAt(i,M)});if(ch)lumps.instanceMatrix.needsUpdate=true;lumps.visible=ch||O.warm}

// ================= ЛЕБЁДКА
const W=O.win={st:0,t:0,T:0,len:0,tree:null,a:V(),h:V(),d:0,jerk:0,t2:0,lock:0,sn:1,pull:0};// st: 0 смотана, 1 летит, 2 держит, 3 сматывается
const FM=()=>MASS*GRAV*1.2,KR=26000,CR=5200,VR=2.5,NS=26,RS=6;let rope,ropeG,hook,strap,wob=0,wobV=0,cPh=0;
const held=()=>!!(key.KeyX||key.KeyZ||key.Enter||key.NumpadEnter||hold.w||mouse>0);
O.held=held;const drum=o=>drumP(o).applyQuaternion(car.q).add(car.pos);
const off_=()=>{if(W.st===2||W.st===1){W.st=3;W.t=0;W.T=0;W.h0=W.h.clone();sfx('clunk',.3)}};
function fire(){if(!tgt){say('Не за что зацепиться','Поверни руль к дереву',1.6);W.lock=1;return}const t=tgt;W.tree=t;W.st=1;W.t=0;W.T=0;W.t2=0;W.sn=.5;O.used++;drum(a);const dx=t.x-a.x,dz=t.z-a.z,d=Math.hypot(dx,dz);W.a.set(t.x-dx/d*(t.r+.05),gy(t)+HK_,t.z-dz/d*(t.r+.05));W.dur=clamp(d/36,.26,.6);W.h.copy(a);sfx('whistle',.16);if(A)thud(330,.12,.07)}
// каждый мелкий шаг физики: натяжение по длине троса, не больше предела мотора
function pull(dt){const c=car;drumP(r_).applyQuaternion(c.q);a.copy(r_).add(c.pos);b.copy(W.a).sub(a);const d=b.length();W.d=d;b.divideScalar(d);const vd=-(Y.crossVectors(c.w,r_).add(c.v)).dot(b),fm=FM()*sst(0,.55,W.t2);W.t2+=dt;
  if(W.len>d)W.len=Math.max(d-.01,W.len-7*dt);else W.len-=VR*(1-.72*W.T/FM())*dt;let x=d-W.len,T=x>0?KR*x+CR*vd:0;if(KR*x>fm)W.len=d-fm/KR;T=clamp(T,0,fm);if(T-W.T>fm*.4&&W.T<fm*.2)W.jerk=1;W.T+=(T-W.T)*Math.min(1,dt*60);
  const F=W.T;if(F<1)return;c.v.addScaledVector(b,F/MASS*dt);const tq=Y.crossVectors(r_,b).multiplyScalar(F).applyQuaternion(q1.copy(c.q).conjugate());tq.x*=dt/INER[0]*.6;tq.y*=dt/INER[1];tq.z*=dt/INER[2]*.6;c.w.add(tq.applyQuaternion(c.q))}
function stepWinch(dt,play){const h=play&&O.on&&held()&&!(window.FLIP&&(FLIP.st||FLIP.eat)),c=car;if(!h)W.lock=0;scanT-=dt;if(O.on&&W.st===0&&scanT<=0){scanT=.16;scan()}
  if(h&&!W.lock&&W.st===0&&!(TRIAL.st===1))fire();if(!h&&(W.st===1||W.st===2)&&play)off_();W.t+=dt;
  if(W.st===1){const k=Math.min(1,W.t/W.dur);drum(a);W.h.lerpVectors(a,W.a,k);W.h.y+=Math.sin(k*Math.PI)*(.5+a.distanceTo(W.a)*.045);if(k>=1){W.st=2;W.t=W.t2=0;W.len=a.distanceTo(W.a)+.55;grab(W.tree);{const dx=a.x-W.a.x,dz=a.z-W.a.z,l=Math.hypot(dx,dz)||1;sw.dx=dx/l;sw.dz=dz/l}sfx('clunk',.7);crack(.5);W.sn=.85;W.pull=0;W.s0=c.pos.z}}
  else if(W.st===2){W.h.copy(W.a);if(W.jerk){W.jerk=0;wobV+=5;sw.v+=.10;shed(W.tree,16,1);crack(1);W.sn*=.35;for(let i=4;i<NS-1;i+=few()<1?3:1){const p=PT[i],g=glow();emit(p.x,p.y,p.z,(RND()-.5)*.8,.3+RND()*.6,(RND()-.5)*.8,.74*g,.80*g,.88*g,.7,.05+RND()*.08,.8,5,.25)}if(!calm)shake=Math.min(.12,shake+.05)}
    if(W.T>FM()*.55){W.pull+=dt;if(RND()<dt*.9){sw.v+=(RND()-.3)*.07;shed(W.tree,3,.4);if(RND()<.5)crack(.35)}}
    drum(a);b.copy(W.a).sub(a);const f=X.set(0,0,1).applyQuaternion(c.q),l=b.length();if(l<2.7||b.dot(f)*dir/l<.12){off_();W.lock=1;if(l<2.7)say('Приехали к дереву','Отпусти и цепляй следующее',1.7)}else if(l>38){off_();W.lock=1;say('Трос кончился','',1.4)}
    W.sn=Math.min(1,W.sn+dt*.10*(WX.fall+.2)*(1-W.T/FM()))}
  else if(W.st===3){const k=Math.min(1,W.t/.5),e=k*k;drum(a);W.h.lerpVectors(W.h0,a,e);W.h.y=Math.max(height(W.h.x,W.h.z)+.04,W.h.y-.5*Math.sin(Math.min(1,k*1.3)*Math.PI));if(k>=1){W.st=0;W.tree=null;scanT=0}}
  if(W.st===0)W.T=0;wobV+=(-wob*900-wobV*7)*Math.min(dt,.02);wob+=wobV*Math.min(dt,.02);stepTree(dt);stepLumps(dt);drawRope(dt)}
// трос: провисает по лишней длине, ложится на снег, под нагрузкой звенит. Снег на нём сверху
const PT=Array.from({length:NS},V);
function drawRope(dt){const on=W.st>0;rope.visible=on||O.warm;hook.visible=on&&W.st!==2||O.warm;strap.visible=W.st===2||O.warm;if(!on)return;drum(a);a.y+=window.AZS&&AZS.up||0;/* кузов поднят: рисуем трос от бампера, сила считается как раньше */if(VANI&&dir>0&&car.accM.geometry.drawRange.count===Infinity)a.add(X.set(0,-.05,-.04).applyQuaternion(car.q));const e=W.h,d=a.distanceTo(e),fx=W.st===2,sl=fx?Math.max(0,W.len-d):0,t=fx?W.T/FM():0,sag=fx?Math.min(d*.22,Math.sqrt(sl*d*.375))+.012*d*(1-t):W.st===1?.05*d:.1*d;
  b.copy(e).sub(a);c_.set(b.z,0,-b.x).normalize();for(let i=0;i<NS;i++){const k=i/(NS-1),p=PT[i].lerpVectors(a,e,k),s=4*k*(1-k);p.y-=sag*s;const w=wob*.05*Math.sin(k*Math.PI*3)*(1-t*.4)+(W.st===1?.12*Math.sin(k*14-W.t*40)*s*(1-W.t/W.dur):0)+(fx&&t>.5&&!calm?.004*Math.sin(U.t.value*160+i)*s:0);p.y+=w;p.addScaledVector(c_,w*.6);if(s>.05){const g=height(p.x,p.z)+.02;if(p.y<g)p.y=g}}
  const P=ropeG.attributes.position.array,N=ropeG.attributes.normal.array,C=ropeG.attributes.color.array,L=d*5;for(let i=0;i<NS;i++){b.copy(PT[Math.min(NS-1,i+1)]).sub(PT[Math.max(0,i-1)]).normalize();X.crossVectors(Y.set(0,1,0),b).normalize();Y.crossVectors(b,X);const ds=PT[i].distanceTo(cam.position),r=Math.max(.019,ds*.0034),sk=W.sn*WX.snow*(.55+.6*noise(i*1.7,W.a.z));for(let j=0;j<=RS;j++){const g=j/RS*6.2832,cs=Math.cos(g),si=Math.sin(g),u=Math.max(0,si),m=(i*(RS+1)+j)*3,q=r*(1+u*u*sk*1.1);P[m]=PT[i].x+(X.x*cs+Y.x*si)*q;P[m+1]=PT[i].y+(X.y*cs+Y.y*si)*q;P[m+2]=PT[i].z+(X.z*cs+Y.z*si)*q;N[m]=X.x*cs+Y.x*si;N[m+1]=X.y*cs+Y.y*si;N[m+2]=X.z*cs+Y.z*si;const s=clamp(sst(.55,.95,si)*sk*1.5,0,1);C[m]=lerp(.60,1.7,s);C[m+1]=lerp(.10,1.8,s);C[m+2]=lerp(.004,2,s);ropeG.attributes.uv.array[(i*(RS+1)+j)*2]=i/(NS-1)*L}}
  for(const n of['position','normal','color','uv'])ropeG.attributes[n].needsUpdate=true;
  if(fx&&t>.3&&W.sn>.05&&RND()<dt*20){const p=PT[3+RND()*(NS-6)|0],g=glow();emit(p.x,p.y,p.z,(RND()-.5)*.4,-.2,(RND()-.5)*.4,.74*g,.80*g,.88*g,.6,.04+RND()*.05,.8,5,.1);W.sn=Math.max(.12,W.sn-.02)}
  hook.position.copy(e);hook.rotation.set(0,Math.atan2(b.x,b.z),0);if(fx){const T=W.tree;strap.position.set(T.x,gy(T)+HK_,T.z);strap.scale.set(T.r+.05,1,T.r+.05)}}
// метка на стволе: заранее видно, за что зацепится. Ярче, когда машина еле ползёт
function stepMark(dt){const t=W.st===0&&O.on&&tgt&&play_()?tgt:null,slow=1-sst(2,7,Math.abs(car.speed)),w=t?lerp(.45,1,Math.max(slow,sst(.4,1.5,stk)))*(told.win||slow>.5?1:.6):0;if(t&&t!==mark.t){if(ma>.05){ma=Math.max(0,ma-dt*7)}else{mark.t=t;const y=gy(t)+HK_;mark.position.set(t.x,y,t.z);mark.scale.set(t.r+.07,1,t.r+.07);icon.position.set(t.x,y+1.15,t.z)}}else ma+=clamp(w-ma,-dt*4,dt*4);
  mark.visible=icon.visible=ma>.01||O.warm;if(!mark.visible)return;const p=.75+.25*Math.sin(U.t.value*5);mark.material.uniforms.k.value=ma*p;icon.material.opacity=sst(.55,.95,ma);const d=cam.position.distanceTo(icon.position);icon.scale.setScalar(clamp(d*.066,.4,1.7)*(calm?1:1+.05*Math.sin(U.t.value*5)));icon.position.y=mark.position.y+1.0+icon.scale.x*.35}

// ================= ЗАСТРЯЛ: подсказки по одному разу, Дед Мороз последним
let stk=0,bs=0,epi=0,ht=0,wt=0,tr=0,tx=0,tz=0,hung=0,wrk=0,nsT=0,nsW=0,pb=0,ps=0;// tr: сколько секунд бьёмся на одном пятачке, даже если чуть ездим туда-сюда
// trial.js спрашивает перед тем, как звать помощь: true — рано, борьба ещё идёт
O.wait=()=>{if(!O.on)return false;const last=stk>30||W.pull>9&&stk>20;if(!last)return true;stk=12;W.pull=0;TRIAL.fails=1;return false};
function stepStuck(dt){const c=car,s=c.pos.z,v=Math.abs(c.speed),try_=c.thr>.4||W.st===2;if(s>bs+1.6||s<bs-25){bs=s;if(stk>1.5)epi++;stk=0;wt=0}else if(try_&&v<3.2)stk+=dt;stuckT=0;wrk=c.rev||c.brk>.4||W.st===2?3:wrk-dt;nsW-=dt;nsT=c.thr>.4&&!c.rev&&v<.6&&W.st!==2&&nose()?nsT+dt:0;hung+=((window.SNOW&&SNOW.bell>MASS*GRAV*.55&&v<1?1:0)-hung)*Math.min(1,dt*2);
  if(Math.hypot(c.pos.x-tx,s-tz)>11){tx=c.pos.x;tz=s;tr=0}else if(c.thr>.4||c.brk>.4||W.st===2)tr+=dt*(wrk<=0&&v<.8?2:1);/* только жмёт газ и стоит: Дед Мороз приходит вдвое раньше */if(s>pb+3||s<pb-45){pb=s;ps=0}else if(try_&&v<3.2)ps+=dt;/* сколько секунд боремся без новых метров вперёд, хоть бы и сползали назад */
  if((tr>(TRIAL.hn>0&&Math.abs(s-TRIAL.hs)<40?15:26)||ps>24)&&TRIAL.push<=0&&!(window.FLIP&&FLIP.st)){tr=stk=ps=0;TRIAL.fails=1;TRIAL._.help();return}ht-=dt;if(msgT>0||ht>0||TRIAL.push>0||inT>0)return;const T=TC();
  if(TRIAL.lost&&stk<8)return;/* уехал с дороги на склон: сначала показываем, где дорога, а не как копать */
  if(nsT>.9&&nsW<=0){nsW=14;ht=2.4;say('Упёрлась носом','Сдай назад, потом в обход',2.2);return}
  const hg=hung>.6&&tgt; // лежит на брюхе: раскачивать нечем, сразу к лебёдке
  if(!told.low&&!c.low&&stk>1&&TRL.nad(s,ps_u())>.3){/* встал в большом сугробе на повышенной: дело в ней */told.low=1;ht=2.2;say('Включи пониженную',T?'Она этот сугроб пройдёт':'Клавиша Q, она этот сугроб пройдёт',2.4);return}
  if(!told.rock&&!hg&&(stk>1.5||dig()>.55&&stk>.6)){told.rock=1;told.ep=epi;ht=2.6;say('Закопался','Раскачай: назад и вперёд',2.8);return}
  if(told.rock&&epi>told.ep&&!hg&&stk>2.5&&stk<5&&wrk<=0){/* застрял снова: коротко напомнить */told.ep=epi;ht=2;say('Раскачай','Назад, потом вперёд',2);return}
  if(!told.win&&(stk>4.6&&(c.low||told.low)||stk>7||hg&&stk>1.8)&&tgt){told.win=1;ht=3;say(hg?'Села на брюхо':'Лебёдка',T?'Держи кнопку, цепляет дерево с огоньком':'Держи X, цепляет дерево с огоньком',3.6);return}
  if(!told.low&&!c.low&&stk>3.4){told.low=1;ht=2.2;say('Включи пониженную',T?'Тяги станет больше':'Клавиша Q, тяги больше',2.4);return}
  if(!told.lock&&!c.lock&&stk>11){told.lock=1;ht=2.2;say('Включи блокировку',T?'Крутят все четыре':'Клавиша E, крутят все четыре',2.4);return}
  if(told.win&&W.st===0&&tgt&&stk>5&&wt<2){wt++;ht=6;say(T?'Держи лебёдку':'Держи X','Лебёдка сама себя не размотает',2.2)}}

// ================= КАМЕРА
let side=0,sideV=0,sdT=1,sdW=0,tilt=0,pu=0,pv=0,cF=0,lo=0,wk=0,af=0;
const TT_=[0,.35,.7],gr_=(x,z)=>height(x,z)+(window.SNOW?Math.max(0,SNOW._.at(x,z)[0]):0);
O.shot=dt=>{if(O.k<=.002||camMode===2||state!=='play'&&state!=='pause')return false;const c=car,k=sst(0,1,O.k),por=innerHeight>innerWidth,v=Math.abs(c.speed);dragT+=dt;const mo=ORB.step(dt,v);if(cam.view&&cam.view.enabled)cam.clearViewOffset();
  const f=X.set(0,0,1).applyQuaternion(c.q),cy=Math.atan2(f.x,f.z)-(state==='play'?clamp(c.beta||0,-.7,.7)*.45*c.dr:0);if(camA===null){camA=cy;camY=c.pos.y;tilt=pu=pv=cF=0}
  camA+=ang(cy-camA)*(1-Math.exp(-dt*lerp(5,calm?2.6:3.4,k)));camY+=(c.pos.y-camY)*(1-Math.exp(-dt*lerp(9,calm?4:6,k)));
  // сбоку от машины, с внешней стороны поворота: видно и колёса, и куда ведёт тропа. Сторону меняет редко и плавно
  const s=c.pos.z,bn=ang(Math.atan2(cx(s+24)+TRL.c(s+24)-c.pos.x,24)-camA);sdW-=dt;if(mo){/* сторону и сдвиг держим, пока крутят мышью */}else if(W.st===2&&W.tree){sdT=ang(Math.atan2(W.tree.x-c.pos.x,W.tree.z-c.pos.z)-camA)>0?-1:1;sdW=2.4}else if(sdW<=0&&bn*sdT<-.09){sdT=-sdT;sdW=3.2}
  {const g=clamp(Math.max(dig(),sinkA()*1.1-.1,sst(.6,2,stk)*.8),0,1);lo+=(g-lo)*(1-Math.exp(-dt*(g>lo?1.5:1)));wk+=((W.st===2?1:0)-wk)*(1-Math.exp(-dt*2))}
  {const w=(calm?.10:por?.15:.27)*sdT*(1+.25*lo+.5*wk)*(1-.45*sst(7,13,v)),om=1.7;if(mo)sideV=0;else{sideV+=((w-side)*om*om-2*om*sideV)*dt;side+=sideV*dt}}
  const fl=POLE.fl;af+=((c.af||0)-af)*Math.min(1,dt*4);const kick=calm||!PH.roll?0:clamp(af*.075,-.7,.55);
  const d=ORB.D(lerp(((camMode?4.1:5.9)+v*.028)*(por?1.25:1)+1.7*fl+kick+EPIC.d+NITRO.d,((camMode?3.7:4.75)-.55*lo+.5*wk+v*.03)*(por?1.22:1)+kick*.5+NITRO.d*.6,k)),h=ORB.H(lerp((camMode?1.25:2.0)-.35*fl+EPIC.h,(camMode?.95:1.28)-.44*lo+.34*wk+(por?.25:0),k)),A_=camA+side*k+yaw;
  cp.set(c.pos.x-Math.sin(A_)*d*Math.cos(pitch),camY+h+Math.sin(pitch)*d,c.pos.z-Math.cos(A_)*d*Math.cos(pitch));
  // ёлки не лезут в объектив: отходим от веток и стволов между нами и машиной
  {let ex=0,ez=0;for(const t of c.near)for(const q of TT_){const x=lerp(cp.x,c.pos.x,q)-t.x,z=lerp(cp.z,c.pos.z,q)-t.z,l=Math.hypot(x,z)||1,R=t.k==='tree'?q?t.r+.5:t.r*4.2+1.05:q?0:(t.r||.4)+.7;if(l<R){const m=(R-l)*(1-q*.4);if(Math.abs(x/l*m)>Math.abs(ex))ex=x/l*m;if(Math.abs(z/l*m)>Math.abs(ez))ez=z/l*m}}const e=1-Math.exp(-dt*5);pu+=(ex*(1-mo)-pu)*e;pv+=(ez*(1-mo)-pv)*e;cp.x+=pu*k;cp.z+=pv*k}
  {let g=gr_(cp.x,cp.z)+.55;/* и по бокам: стенка сугроба могла встать прямо в объективе */{const x=Math.cos(A_)*.5,z=-Math.sin(A_)*.5,p=Math.sin(A_)*.7,q=Math.cos(A_)*.7;g=Math.max(g,gr_(cp.x+x+p,cp.z+z+q)+.3,gr_(cp.x-x+p,cp.z-z+q)+.3)}for(const q of TRIAL._.H)if(q.on){const l=Math.hypot(q.x-cp.x,q.z-cp.z),R=1.5*q.k+.4;if(l<R)g=Math.max(g,q.y+(.85*q.k+.35)*(1-sst(R*.6,R,l))+.2)}const n=Math.max(0,g-cp.y);cF+=(n-cF)*(1-Math.exp(-dt*(n>cF?10:2.4)));cp.y=Math.max(cp.y+cF,g-.2)}if(mo)ORB.put(cp,dt);
  cam.position.copy(cp);shake*=Math.exp(-dt*7);{const z=calm?0:shake*.8+v*v*.0000055;if(z>.003){cam.position.x+=(RND()-.5)*z;cam.position.y+=(RND()-.5)*z}}
  const fw=lerp(2.4,lerp(6.2,4.0,lo),k)*(1-mo),ly=lerp(lerp(.72+EPIC.up,.62-.20*lo,k),.42,mo);cv.set(c.pos.x+Math.sin(camA)*fw,camY+ly,c.pos.z+Math.cos(camA)*fw);/* камера стоит сбоку, но смотрит почти вдоль машины: иначе прямая езда выглядит сносом, а смена борта будто сама рулит */{const l=(pu*Math.cos(camA)-pv*Math.sin(camA)-Math.sin(side*k)*d*Math.cos(pitch))*.62*k*(1-mo)*(1-sst(.08,.5,Math.abs(yaw)));cv.x+=Math.cos(camA)*l;cv.z-=Math.sin(camA)*l}if(wk>.02&&W.tree)cv.lerp(c_.copy(W.a),.16*wk*k*(1-mo));
  // горизонт чуть кренится вместе с машиной
  up.set(0,1,0).applyQuaternion(c.q);const lt=up.x*Math.cos(camA)-up.z*Math.sin(camA),w=calm?0:clamp(lt*.26,-.10,.10);tilt+=(w-tilt)*(1-Math.exp(-dt*3.6));const t=(tilt*k+(!calm&&PH.roll?clamp(-(c.al||0)*.0075,-.05,.05)*(1-k*.6):0))*(1-mo);cam.up.set(Math.cos(camA)*t,1,-Math.sin(camA)*t);cam.lookAt(cv);cam.up.set(0,1,0);cam.updateMatrixWorld();{const q=a.set(c.pos.x,c.pos.y+.35,c.pos.z).applyMatrix4(cam.matrixWorldInverse);U.eye.value.set(q.x,q.y,q.z,k)}
  const fv=lerp(por?66:52,por?70:57,k)+clamp(v*.42,0,15)*(1-.4*k)+EPIC.f+NITRO.fov;if(Math.abs(fv-cam.fov)>.03){cam.fov+=(fv-cam.fov)*Math.min(1,dt*5);cam.updateProjectionMatrix()}return true};

// ================= СНЕГ НА МАШИНЕ: налипает снизу и на бампер, отваливается кусками
const CK=[];
// где держится снег: полка и низ бампера, губа капота, арки, пороги, зад. p: силовой бампер и расширители
const spots=p=>{const L=[],row=(n,x0,x1,f)=>{for(let i=0;i<n;i++)L.push(f(lerp(x0,x1,n>1?i/(n-1):.5)+(hash(i,n+x1*9|0)-.5)*.6*(x1-x0)/n,i))},j=(i,k)=>hash(i,k)-.5,q=p?1:0,X_=(r,h,w)=>[r*(1.5+w),r*h,r,0],Z_=(r,h,w)=>[r*.7,r*h,r*(1.5+w),0];// размеры куска и наклон
  row(10,-.70,.70,(x,i)=>[x,q?.074:.034,(q?1.83:1.735)-Math.max(0,Math.abs(x)-.62)*.8+j(i,2)*.02,...X_(.045+.035*hash(i,3),.55,hash(i,31))]);
  row(9,-.62,.62,(x,i)=>[x,q?-.145:-.080,(q?1.84:1.725)-Math.max(0,Math.abs(x)-.55)*.9,...X_(.055+.05*hash(i,5),.8,hash(i,32))]);
  row(8,-.52,.52,(x,i)=>[x,.482,1.60+j(i,8)*.05,...X_(.05+.045*hash(i,9),.34,hash(i,33))]);
  for(const s of[1,-1]){for(const z of[1.12,-1.08])row(8,.18,2.96,(a,i)=>[s*(q?.865:.775),-.09+(q?.465:.415)*Math.sin(a),z+(q?.49:.42)*Math.cos(a),.026+.012*hash(i,10),.022+.020*hash(i,11+z*7|0),.070+.055*hash(i,12+s),Math.atan2(-Math.cos(a),-Math.sin(a))]);
   row(7,-.50,.56,(z,i)=>[s*.722,-.195,z,...Z_(.045+.035*hash(i,14+s),.75,1+hash(i,34))])}
  row(8,-.66,.66,(x,i)=>[x,q?.107:.068,(q?-1.92:-1.86)+j(i,16)*.02,...X_(.045+.035*hash(i,17),.5,hash(i,35))]);return L};
let cake,ck=0,ckT=0;
function buildCake(){const g=new THREE.IcosahedronGeometry(1,2),p=g.attributes.position;for(let i=0;i<p.count;i++){a.fromBufferAttribute(p,i);const k=1+.22*noise(a.x*2.1+a.y*1.3,a.z*2.1+4)+.10*noise(a.x*5+3,a.z*5+a.y*4);p.setXYZ(i,a.x*k,a.y*k,a.z*k)}g.computeVertexNormals();
  cake=new THREE.InstancedMesh(g,std({color:0xdfe7f2,roughness:.95,snow:.9}),120);cake.frustumCulled=false;cake.castShadow=false;cake.receiveShadow=true;cake.count=0;car.g.add(cake);return g}
function layCake(){CK.length=0;const L=spots(GARAGE.cfg&&GARAGE.cfg.bumper);L.forEach(([x,y,z,sx,sy,sz,rx],i)=>CK.push({x,y,z,sx,sy,sz,rx,h:.15+.8*hash(i,3),k:0,t:0,a:hash(i,7)*6}));cake.count=CK.length;cakeR=GARAGE.cfg&&GARAGE.cfg.bumper?1:0}
function stepCake(dt){if((GARAGE.cfg&&GARAGE.cfg.bumper?1:0)!==cakeR||!CK.length)layCake();const dp=O.on?Math.max(deep(),sinkA()):0,v=Math.abs(car.speed),cold=WX.snow>.3;if(O.on&&cold)ck=Math.min(1,ck+dt*(v>.8?.05:0)*dp*(1+dig()));else ck=Math.max(0,ck-dt*(O.k>0?.02:.10));
  // тряхнуло: часть отваливается
  const j=car.acc>22?1:0;ckT-=dt;let ch=0,n=0;CK.forEach((e,i)=>{const w=ck>e.h?sst(e.h,e.h+.25,ck):0;if(e.t>0)e.t-=dt;if(e.k>.4&&n<4&&ckT<=0&&(j&&RND()<.12||RND()<dt*.012*v)){n++;e.k=0;e.t=3+RND()*5;ch=1;a.set(e.x,e.y,e.z).applyQuaternion(car.q).add(car.pos);const g=glow();for(let m=0;m<4*few()+1;m++)emit(a.x+(RND()-.5)*.1,a.y,a.z+(RND()-.5)*.1,car.v.x*.8+(RND()-.5)*1.2,.2+RND()*.6,car.v.z*.8+(RND()-.5)*1.2,.72*g,.78*g,.86*g,.9,.05+RND()*.09,.9,9.8,0)}
    const q=e.t>0?0:w,o=e.k;e.k+=clamp(q-e.k,-dt*2,dt*.5);if(e.k!==o||ch)ch=1;if(e.k!==e.p){e.p=e.k;const r=Math.sqrt(e.k)+1e-4;M.compose(a.set(e.x,e.y,e.z),q1.setFromEuler(E.set(e.rx,0,0)).multiply(q2.setFromAxisAngle(b.set(0,1,0),(e.a-3)*.07)),b.set(r*e.sx,r*e.sy,r*e.sz));cake.setMatrixAt(i,M);ch=2}});if(n)ckT=.12;if(ch===2)cake.instanceMatrix.needsUpdate=true;cake.visible=ck>.01||O.warm}

// ================= ТЕЛА: водителя и пассажирку мотает, кузов дрожит от натуги
function stepBodies(dt){const c=car;X.set(1,0,0).applyQuaternion(c.q);Y.set(0,0,1).applyQuaternion(c.q);const r=Math.asin(clamp(X.y,-1,1)),p=Math.asin(clamp(Y.y,-1,1));rr+=((r-rho)/Math.max(dt,.004)-rr)*Math.min(1,dt*8);rp+=((p-pit)/Math.max(dt,.004)-rp)*Math.min(1,dt*8);rho=r;pit=p;const k=O.k;DRIVER.sw=clamp(-r*.55-rr*.07,-.24,.24)*k;DRIVER.nod=clamp(p*.40+rp*.05,-.16,.16)*k;
  const d=DEMO.on&&DEMO._&&DEMO._.ded;if(d&&d.parent===c.g&&k>.01&&RIDE.b===3)d.quaternion.premultiply(q2.setFromEuler(E.set(clamp(p*.3+rp*.03,-.10,.10)*k,0,clamp(-r*.4-rr*.05,-.16,.16)*k)))}
let trem=0;const sync2=()=>{const c=car;if(O.k<.01||calm||state!=='play')return;const l=O.on&&c.thr>.5?(1-sst(1,6,Math.abs(c.speed)))*O.k:0;trem+=(l-trem)*.1;if(trem<.02)return;const t=U.t.value*c.rpm/60*3.1;c.g.quaternion.multiply(q2.setFromEuler(E.set(.0022*Math.sin(t*.83)*trem,0,(.0045*Math.sin(t)+.008)*trem)))};

// ================= ЗВУК: всё ниже полутора килогерц
let S=null;const vol=()=>S&&!muted;
function audio_(){const x=A.x,n=x.sampleRate*9.7|0,g=x.createBuffer(1,n,x.sampleRate),d=g.getChannelData(0),bus=x.createGain();bus.gain.value=1;bus.connect(A.out);
  // хруст: россыпь коротких щелчков разной силы, а не ровный шум
  for(let i=0;i<2000;i++){const s=Math.random()*n|0,l=(90+Math.random()*620)|0,q=Math.pow(Math.random(),2.2)*.9;let y=0;for(let j=0;j<l;j++){y+=(Math.random()*2-1-y)*.35;d[(s+j)%n]+=y*q*Math.exp(-j/l*4)}}
  const flt=(t,f,q)=>{const e=x.createBiquadFilter();e.type=t;e.frequency.value=f;e.Q.value=q;return e},osc=(t,f,v,to)=>{const o=x.createOscillator(),e=x.createGain();o.type=t;o.frequency.value=f;e.gain.value=v;o.connect(e);e.connect(to);o.start();return o},gn=to=>{const e=x.createGain();e.gain.value=0;e.connect(to);return e};
  const cg=gn(bus),c1=flt('lowpass',900,.6),c2=flt('lowpass',1300,.5),cs=x.createBufferSource();cs.buffer=g;cs.loop=true;cs.connect(c1);c1.connect(c2);c2.connect(cg);cs.start();
  const eg=gn(bus),el=flt('lowpass',260,1.6);el.connect(eg);const e1=osc('sawtooth',40,.55,el),e2=osc('square',20,.35,el),e3=osc('triangle',80,.4,el);
  const wg=gn(bus),wl=flt('lowpass',820,.8),wp=flt('peaking',420,1.4);wp.gain.value=5;wp.connect(wl);wl.connect(wg);const w1=osc('sawtooth',190,.34,wp),w2=osc('sawtooth',193,.30,wp),w3=osc('triangle',570,.16,wp),lf=x.createOscillator(),lg=x.createGain();lf.frequency.value=17;lg.gain.value=5;lf.connect(lg);lg.connect(w1.frequency);lf.start();
  S={x,bus,cs,c1,cg,el,eg,e:[[e1,1],[e2,.5],[e3,2]],wg,w:[[w1,1],[w2,1.012],[w3,3]],buf:g}}
const thud=(f,g,t)=>{if(!A||muted||state!=='play')return;A.thump(f,g,t)};
// треск ветки: два-три сухих щелчка
function crack(k){if(!vol()||state!=='play')return;const x=S.x,t=x.currentTime;for(let i=0;i<2+k*3;i++){const s=x.createBufferSource(),l=x.createBiquadFilter(),e=x.createGain(),u=t+i*(.03+Math.random()*.07);s.buffer=S.buf;l.type='bandpass';l.frequency.value=480+Math.random()*620;l.Q.value=2.2;e.gain.setValueAtTime(0,u);e.gain.linearRampToValueAtTime(.55*k*(.4+Math.random()*.6),u+.002);e.gain.exponentialRampToValueAtTime(.0005,u+.05+Math.random()*.06);s.connect(l);l.connect(e);e.connect(S.bus);s.start(u,Math.random()*9,.14)}}
// скрип троса: низкая пила ползёт вверх и срывается
function creak(k){if(!vol())return;const x=S.x,t=x.currentTime,o=x.createOscillator(),l=x.createBiquadFilter(),e=x.createGain(),f=95+Math.random()*70,D=.14+Math.random()*.22;o.type='sawtooth';o.frequency.setValueAtTime(f,t);o.frequency.linearRampToValueAtTime(f*(1.15+Math.random()*.35),t+D);l.type='bandpass';l.frequency.value=560+Math.random()*380;l.Q.value=5;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(.11*k,t+.03);e.gain.linearRampToValueAtTime(.07*k,t+D*.8);e.gain.linearRampToValueAtTime(0,t+D);o.connect(l);l.connect(e);e.connect(S.bus);o.start(t);o.stop(t+D+.02)}
let crT=0,clT=0;
function snd(dt){if(!A)return;if(!S){if(O.k<=0)return;audio_()}const T=S.x.currentTime,set=(p,v,t=.06)=>p.setTargetAtTime(v,T,t),run=state==='play'&&!dead?O.k:0,c=car,v=Math.abs(c.speed),cab=camMode===2?.6:1;if(run<=0&&!S.live)return;S.live=run>0;
  let on=0,sp=0;for(const w of c.wheels)if(w.on){on+=.25;sp=Math.max(sp,Math.min(8,w.slip||0))}const dp=clamp(Math.max(deep(),sinkA())*1.1,0,1),mv=clamp(v/7+sp*.05,0,1);
  set(S.cg.gain,run*on*dp*(.10+.55*mv)*(v+sp>.4?1:0)*(.8+.4*Math.random())*cab*.9,.04);set(S.cs.playbackRate,.62+Math.min(.7,v*.045+sp*.03));set(S.c1.frequency,620+dp*180+v*22);
  if(A.grav)set(A.grav.v.gain,run>0?Math.min(.5,v*.024)*on*.45*(1-.6*run):A.grav.v.gain.value,.05);// щебня под снегом нет: прежний гул уступает хрусту
  const ld=run*c.thr*(1-sst(5,11,v)),f=c.rpm/60;for(const[o,m]of S.e)set(o.frequency,f*m*(1+.015*Math.sin(T*23)));set(S.eg.gain,ld*(.075+.05*clamp(sinkA()+dig(),0,1))*(1+.18*Math.sin(T*11))*cab);set(S.el.frequency,170+c.rpm*.05);if(run>0&&c.hp>0)set(A.eg.gain,(.06+c.thr*.075)*cab*(1-.42*ld));
  const w=run&&(W.st===2||W.st===3)?1:0,t=W.st===2?W.T/FM():.05,q=W.st===3?300:235-85*t;for(const[o,m]of S.w)set(o.frequency,q*m,.09);set(S.wg.gain,w*(.045+.04*t)*cab,w?.08:.05);
  if(run<=0)return;crT-=dt;if(W.st===2&&t>.35&&crT<=0){crT=.25+Math.random()*(1.3-t*.8);creak(.5+t*.5)}
  // комья по аркам
  clT-=dt;if(clT<=0&&on>0){const r=dp*(sp*1.1+v*.35);if(Math.random()<r*.05){clT=.035+Math.random()*.10;A.thump(115+Math.random()*170,(.05+.13*Math.random())*Math.min(1,.4+dp)*cab,.05+Math.random()*.06)}else clT=.03}}

// ================= ПРИБОРЫ
let el,ui_={},hT=0,btn,bi,wrap={};
const css=`#offr{position:fixed;left:50%;top:calc(74px + var(--st));transform:translate(-50%,-14px);opacity:0;visibility:hidden;transition:opacity .35s,transform .35s,visibility 0s .35s;display:flex;align-items:center;gap:14px;height:62px;padding:0 16px 0 12px;border-radius:12px;background:rgba(16,25,26,.8);pointer-events:none;white-space:nowrap;font-variant-numeric:tabular-nums;z-index:2}
body.offr #offr{opacity:1;visibility:visible;transform:translate(-50%,0);transition:opacity .35s,transform .35s}body.offr #party{visibility:hidden!important}
#offr svg{display:block;flex:none;overflow:visible}#offr .g{display:flex;align-items:center;gap:7px}#offr .g b{font:800 25px/1 "Sofia Sans Extra Condensed","Arial Narrow",sans-serif;min-width:1.45em}#offr .hot b{color:var(--hot)}#offr .hot .car{fill:var(--hot)}
#offr .car{fill:#e9efe9}#offr .arc{fill:none;stroke:#5d6d6d;stroke-width:2}#offr .lim{fill:none;stroke:#c4600e;stroke-width:2.5}
#offr .l{display:grid;gap:5px}#offr .l span{font-size:12px;line-height:1;font-weight:600;padding:5px 7px;border-radius:5px;background:#26343580;color:#8fa09c;transition:background .2s,color .2s}#offr .l span.on{background:var(--hot);color:#1c1206}
#offr .w{min-width:142px;font-size:14px;line-height:1.2;font-weight:600}#offr .w p{margin:0;display:flex;align-items:center;gap:7px}#offr .w kbd{margin:0;padding:1px 6px 2px;border-radius:4px;background:#e9e6da;color:#17130c;font-size:12px}#offr .w i{display:block;height:7px;border-radius:4px;background:#2b3a3b;overflow:hidden;margin:5px 0 4px}#offr .w i b{display:block;height:100%;width:100%;transform-origin:0 0;transform:scaleX(0);background:var(--egg)}#offr .w i.hot b{background:var(--hot)}#offr .w small{font-size:12.5px;color:var(--dim);font-weight:400}
#offr .rdy{color:var(--egg)}#offr.zov .w kbd{animation:tgo .45s 6 alternate}
body.offin #msg b.big{font-size:clamp(64px,10vw,132px);letter-spacing:.01em}body.offin #msg.on{animation:ofin .5s cubic-bezier(.2,1.2,.4,1) both}body.offin #msg span{font-size:clamp(16px,1.7vw,21px)}@keyframes ofin{from{opacity:0;transform:translateX(-50%) scale(1.35)}to{opacity:1;transform:translateX(-50%) scale(1)}}@keyframes ofinl{from{opacity:0;transform:scale(1.35)}to{opacity:1;transform:none}}@media(min-width:661px) and (min-height:481px){html body.offin:not(.epic,.clash) #msg{left:max(20px,3vw)!important;top:27%!important;transform:none!important;transform-origin:0 50%;width:min(300px,24vw)!important;text-align:left!important}html body.offin:not(.epic,.clash) #msg.on{animation-name:ofinl}html body.offin:not(.epic,.clash) #msg b.big{font-size:clamp(48px,6.2vw,86px)}html body.offin:not(.epic,.clash) #msg span:not(:empty){margin-left:0}}/* слева, как «Последняя прямая»: посередине слово лежало на крыше и на Снегурочке */
#touch #tgift.win{background:rgba(196,96,14,.86)!important;font-size:14px;letter-spacing:-.01em}#touch #tgift.win.off{background:rgba(16,25,26,.6)!important}#touch #tgift.win.hold{background:#ffc23d!important;color:#241400;box-shadow:0 0 0 4px rgba(255,214,110,.5)}
@media(max-width:1000px){#offr{top:calc(124px + var(--st))}}
@media(min-width:661px) and (max-width:1000px) and (min-height:481px){body.offr #msg{top:max(19%,calc(204px + var(--st)))}body.touch.offr #radio{top:calc(198px + var(--st))}}
@media(max-width:660px) and (min-height:481px){#offr{top:calc(118px + var(--st));height:56px;gap:9px;padding:0 10px 0 7px;width:max-content;max-width:calc(100vw - 12px)}#offr .g{gap:3px}#offr .g b{font-size:21px}#offr .r svg,#offr .p svg{width:38px}#offr .w{min-width:104px;font-size:13px}#offr .w small{font-size:12px}#offr .l span{font-size:11px;padding:4px 5px}body.offr #radio,body.touch.offr #radio{top:calc(182px + var(--st))!important}body.offr #msg{top:max(29%,calc(268px + var(--st)))!important}}
@media(max-height:480px) and (max-width:1000px){body.offr #top .opt{display:none}#offr{left:calc(142px + var(--sl));top:calc(11px + var(--st));height:50px;gap:9px;padding:0 10px 0 7px;transform:translate(0,-14px)}body.offr #offr{transform:none}#offr .g{gap:3px}#offr .g b{font-size:20px}#offr .r svg,#offr .p svg{width:36px}#offr .w{min-width:100px;font-size:12.5px}#offr .w i{margin:3px 0 2px;height:6px}#offr .w small{font-size:11.5px}#offr .l{gap:3px}#offr .l span{font-size:10.5px;padding:3px 5px}body.offr #bsnd{display:none}body.offr:not(.offin) #msg{left:calc(50% + 26px);top:calc(116px + var(--st))!important;width:min(276px,40vw)!important}}
@media(max-height:480px) and (max-width:700px){#offr .l{display:none}}
@media(prefers-reduced-motion:reduce){#offr,body.offin #msg.on{animation:none!important;transition:none}#offr.zov .w kbd{animation:none}}`;
const REAR='<g class="car"><path d="M-13 5h26v-7q0-2-2-2.500L8.500-12q-.6-2-2.500-2H-6q-1.900 0-2.500 2L-11-4.500q-2 .5-2 2.500ZM-7.200-11.600q.2-.7 1-.7H6.200q.8 0 1 .7L8.600-5.400H-8.600Z" fill-rule="evenodd"/><path d="M-13 6h5.500v6h-5.500ZM7.500 6H13v6H7.500Z"/></g>',SIDE='<g class="car"><path d="M-19 4v-7q0-1.500 1.600-1.700L-15-13q.5-1.400 2-1.400H1.500q1.200 0 1.900 1L8-5.200l9.400 1.200Q19-3.700 19-2V4H16A5.300 5.300 0 0 0 5.700 4H-6.200A5.300 5.300 0 0 0-16.500 4ZM-12.400-11.800-14-5.500h7.300v-6.300ZM-4.700-11.800v6.300H5L1.300-11.800Z" fill-rule="evenodd"/><circle cx="-11.300" cy="6.300" r="4"/><circle cx="10.900" cy="6.300" r="4"/></g>';
const HOOK='<svg viewBox="0 0 24 24"><path d="M12 2v7M12 9a2 2 0 1 0 .01 0M12 13v2.500a4 4 0 1 1-6.500 3M5.500 18.500l-1.500 2M5.500 18.500l2.300 1"/></svg>';
function buildUI(){const s=document.createElement('style');s.textContent=css;document.head.append(s);const gauge=(c,g)=>`<div class="g ${c}"><svg viewBox="-24 -22 48 40" width="46"><path class="arc" d="M-20.500-9.500A22.600 22.600 0 0 1 20.500-9.500"/><path class="lim" d="M-20.500-9.500A22.600 22.600 0 0 1-16-16M16-16A22.600 22.600 0 0 1 20.500-9.500"/><g class="rot">${g}</g></svg><b>0°</b></div>`,wh=(x,y,i)=>`<g transform="translate(${x} ${y})"><rect x="-4" y="-7" width="8" height="14" rx="2" fill="#33403f"/><rect class="sk" x="-4" y="-7" width="8" height="14" rx="2" fill="#dfe8f0"/><rect x="-4" y="-7" width="8" height="14" rx="2" fill="none" stroke="#90a09d" stroke-width="1.200"/></g>`;
  el=document.createElement('div');el.id='offr';el.setAttribute('aria-hidden','true');el.innerHTML=gauge('r',REAR)+gauge('p',SIDE)+`<svg viewBox="-17 -22 34 44" width="36" class="dg"><path class="ln" d="M-11-13H11M-11 13H11M0-13V13" fill="none" stroke="#5d6d6d" stroke-width="2.500"/><circle class="df" r="3.600" fill="#5d6d6d"/>${wh(-13,-13)}${wh(13,-13)}${wh(-13,13)}${wh(13,13)}</svg><div class="l"><span>Пониж.</span><span>Блок.</span></div><div class="w"><p><span></span><kbd>X</kbd></p><i><b></b></i><small></small></div>`;$('party').after(el);
  const q=s=>el.querySelector(s);ui_={r:q('.r'),p:q('.p'),rg:q('.r .rot'),pg:q('.p .rot'),rb:q('.r b'),pb:q('.p b'),ln:q('.ln'),df:q('.df'),sk:[...el.querySelectorAll('.sk')],lo:el.querySelectorAll('.l span')[0],lk:el.querySelectorAll('.l span')[1],wt:q('.w p span'),wb:q('.w i'),wi:q('.w i b'),ds:q('.w small')};
  // кнопка подарка на телефоне в лесу становится лебёдкой
  btn=$('tgift');const f=()=>{hold.w=0};btn.addEventListener('pointerdown',e=>{if(!O.on)return;e.preventDefault();try{btn.setPointerCapture(e.pointerId)}catch(_){}hold.w=1});for(const n of['pointerup','pointercancel','lostpointercapture'])btn.addEventListener(n,f);
  // мышь и палец на дороге: удержал на месте, работает лебёдка; повёл, крутится камера
  const cv_=$('c');let p0=null;cv_.addEventListener('pointerdown',e=>{if(O.on&&state==='play'){p0=[e.clientX,e.clientY];mt=.2;mouse=0}});cv_.addEventListener('pointermove',e=>{if(p0&&(!mouse||W.st===1)&&Math.hypot(e.clientX-p0[0],e.clientY-p0[1])>9){p0=null;mt=mouse=0}});const u=()=>{p0=null;mt=0;mouse=0};for(const n of['pointerup','pointercancel','lostpointercapture'])cv_.addEventListener(n,u);addEventListener('blur',()=>{u();f()})}
const put=(e,k,v)=>{if(e[k]!==v)e[k]=v},cl_=(e,c,v)=>{if(e.classList.contains(c)!==!!v)e.classList.toggle(c,!!v)},att=(e,k,v)=>{if(e['_'+k]!==v){e['_'+k]=v;e.setAttribute(k,v)}};
let hr=0,hp_=0,hs=[0,0,0,0];
function hud2(dt){if(!O.on)return;hr+=(rho*57.3-hr)*Math.min(1,dt*9);hp_+=(pit*57.3-hp_)*Math.min(1,dt*9);hT-=dt;if(hT>0)return;hT=.05;const R=Math.round(hr),P=Math.round(hp_);att(ui_.rg,'transform',`rotate(${hr.toFixed(1)})`);att(ui_.pg,'transform',`rotate(${(-hp_).toFixed(1)})`);put(ui_.rb,'textContent',Math.abs(R)+'°');put(ui_.pb,'textContent',Math.abs(P)+'°');cl_(ui_.r,'hot',Math.abs(R)>=18);cl_(ui_.p,'hot',Math.abs(P)>=18);
  // колёса сверху вниз: перед, зад; на схеме левое слева
  [0,1,2,3].forEach(i=>{hs[i]+=(O.sink(i)-hs[i])*.35;const h=(14*clamp(hs[i],0,1)).toFixed(1);att(ui_.sk[i],'height',h);att(ui_.sk[i],'y',(7-h).toFixed(1));att(ui_.sk[i],'fill',hs[i]>.6?'#ff8b2b':'#dfe8f0')});cl_(ui_.lo,'on',car.low);cl_(ui_.lk,'on',car.lock);att(ui_.ln,'stroke',car.lock?'#ff8b2b':'#5d6d6d');att(ui_.df,'fill',car.lock?'#ff8b2b':'#5d6d6d');
  const t=W.st===2?W.T/FM():0,s=window.FLIP&&FLIP.st===1?'На колёса':window.FLIP&&FLIP.st?'Встаёт':W.st===1?'Летит':W.st===2?dir<0?'Тянет назад':t>.8?'Тянет изо всех сил':t>.08?'Тянет':'Выбирает трос':W.st===3?'Сматывает':tgt?dir<0?'Лебёдка назад':'Лебёдка готова':'Не за что зацепить';put(ui_.wt,'textContent',s);cl_(ui_.wt.parentNode,'rdy',W.st===0&&tgt);ui_.wt.nextSibling.style.display=TC()||W.st||!tgt?'none':'';ui_.wi.style.transform=`scaleX(${t.toFixed(2)})`;cl_(ui_.wb,'hot',t>.8);put(ui_.ds,'textContent','До трассы '+Math.max(0,Math.round((TRB-car.pos.z)/5)*5)+' м');cl_(el,'zov',stk>4&&!W.st&&tgt)/* не «go»: так зовётся большая кнопка меню, и цифры чернели */;
  if(btn){cl_(btn,'off',!tgt&&!W.st);cl_(btn,'hold',W.st===1||W.st===2)}}
function mode(on){if(on===O.on)return;O.on=on;document.body.classList.toggle('offr',on);if(on){wrap={h:btn.innerHTML,hid:btn.hidden,go:btn.className};btn.innerHTML=HOOK+'<span>Лебёдка</span>';btn.className='win';btn.hidden=false;bs=pb=car.pos.z;stk=ps=0;side=sideV=0;sdT=1;sdW=0;O.t=0}
  else{btn.innerHTML=wrap.h;btn.className=wrap.go;btn.hidden=wrap.hid;hold.w=0;mouse=0;off_();tgt=null}}
function enter(){inT=3.1;document.body.classList.add('offin');say('Офроад',car.low?'Не гони. Застрянешь, подскажу':TC()?'Не гони. Включи пониженную':'Не гони. Включи пониженную, клавиша Q',3);sfx('clunk',.9);if(A){A.thump(95,.32,.4);setTimeout(()=>state==='play'&&A.thump(150,.2,.14),190)}}

// ================= СБОРКА И ШАГ
O.build=scene=>{sc=scene;G=new THREE.Group();sc.add(G);
  {ropeG=new THREE.BufferGeometry();const n=NS*(RS+1),I=[],uv=new Float32Array(n*2);for(let i=0;i<NS;i++)for(let j=0;j<=RS;j++){uv[(i*(RS+1)+j)*2+1]=j/RS;if(i<NS-1&&j<RS){const p=i*(RS+1)+j;I.push(p,p+1,p+RS+1,p+1,p+RS+2,p+RS+1)}}for(const k of['position','normal','color'])ropeG.setAttribute(k,new THREE.BufferAttribute(new Float32Array(n*3),3));ropeG.setAttribute('uv',new THREE.BufferAttribute(uv,2));ropeG.setIndex(I);
   const t=canvasTex(64,32,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.strokeStyle='#a2a2a2';g.lineWidth=3;for(let i=-2;i<8;i++){g.beginPath();g.moveTo(i*16,0);g.lineTo(i*16+16,h);g.stroke();g.beginPath();g.moveTo(i*16+16,0);g.lineTo(i*16,h);g.stroke()}});t.wrapS=t.wrapT=THREE.RepeatWrapping;
   rope=new THREE.Mesh(ropeG,std({map:t,vertexColors:true,roughness:.8,snow:0,emissive:0xff5a08,emissiveMap:t,emissiveIntensity:.55,side:THREE.DoubleSide}));rope.frustumCulled=false;rope.castShadow=true;G.add(rope)}
  hook=new THREE.Mesh(merge([new THREE.TorusGeometry(.075,.017,8,16,4.4).rotateY(Math.PI/2).translate(0,-.02,.06),new THREE.CylinderGeometry(.028,.028,.07,10).rotateX(Math.PI/2)]),std({color:0xb3150e,roughness:.45,snow:.2}));strap=new THREE.Mesh(new THREE.CylinderGeometry(1,1,.11,18,1,true),std({color:0xd8741a,roughness:.8,snow:.2,side:THREE.DoubleSide,emissive:0x3a1602,emissiveIntensity:.6}));G.add(hook,strap);
  mark=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1.1,20,1,true),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{k:{value:0},t:U.t},vertexShader:'varying float y;varying float f;void main(){y=position.y/.55;vec4 v=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);f=abs(dot(n,normalize(v.xyz)));gl_Position=projectionMatrix*v;}',fragmentShader:'uniform float k,t;varying float y,f;void main(){float b=smoothstep(.24,.18,abs(y))+.8*smoothstep(.10,.05,abs(abs(y)-.52-.12*sin(t*5.)));gl_FragColor=vec4(vec3(2.4,.62,.03)*(.6+.4*f),min(1.,b)*k);}'}));mark.t=null;
  {const t=canvasTex(128,128,(g)=>{g.clearRect(0,0,128,128);g.fillStyle='#ff7a10';g.beginPath();g.arc(64,64,60,0,7);g.fill();g.fillStyle='#1a1006';g.beginPath();g.arc(64,64,50,0,7);g.fill();g.strokeStyle='#ffc46a';g.lineCap=g.lineJoin='round';g.lineWidth=10;g.beginPath();g.moveTo(64,24);g.lineTo(64,44);g.stroke();g.beginPath();g.arc(64,53,8,0,7);g.stroke();g.beginPath();g.moveTo(64,62);g.lineTo(64,72);g.arc(60,82,16,-1.1,2.9);g.stroke()});icon=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false,depthWrite:false,fog:false,opacity:0,color:new THREE.Color(1.7,1.5,1.3)}));icon.renderOrder=9;icon.scale.setScalar(.6)}G.add(mark,icon);
  for(const m of[hook,strap,mark])m.frustumCulled=false;icon.frustumCulled=false;const lg=buildCake();lumps=new THREE.InstancedMesh(lg,cake.material,FN);lumps.frustumCulled=false;lumps.receiveShadow=true;M.makeScale(0,0,0);for(let i=0;i<FN;i++){FL.push({on:0});lumps.setMatrixAt(i,M)}G.add(lumps);buildUI();O.warm=1;O.w0=8;
  // соседи: мелкий шаг физики, поза машины, звук, подарок в лесу не кидается
  {const f=stepCar,g=syncCar,h=sound,t=DEMO.toss;stepCar=dt=>{if(W.st===2)pull(dt);f(dt)};syncCar=()=>{g();sync2()};sound=dt=>{h(dt);snd(dt)};DEMO.toss=()=>O.on?false:t()}};
O.reset=()=>{if(!el)return;mode(false);O.k=0;W.st=0;W.T=0;W.tree=null;W.lock=0;letgo();tgt=null;told={};O.used=0;stk=epi=ht=wt=tr=inT=ck=0;for(const f of FL)f.on=0;M.makeScale(0,0,0);for(let i=0;i<FN;i++)lumps.setMatrixAt(i,M);lumps.instanceMatrix.needsUpdate=true;puffN=0;ma=0;tilt=pu=pv=cF=lo=wk=0;for(const e of CK){e.k=e.t=0}document.body.classList.remove('offin');if(window.DRIVER)DRIVER.sw=DRIVER.nod=0};
let px=0,pz=0;
O.step=(dt,play)=>{if(!el)return;if(O.warm){if(state==='menu'&&O.w0-->0){rope.scale.setScalar(1e-4)}else{O.warm=false/* не 0: three прячет только по строгому false, и трос с комьями рисовались всю игру */;rope.scale.setScalar(1)}}
  const on=TRIAL.st===2&&!dead&&(state==='play'||state==='pause'||state==='talk');if(on!==O.on)mode(on);if(!O.on&&O.k<=0){if(rope.visible||mark.visible||cake.visible)stepIdle(dt);return}
  if(on&&!told.in&&!calmAir()){told.in=1;enter()}if(inT>0&&(inT-=dt)<=0)document.body.classList.remove('offin');
  if(!calmAir())O.k=clamp(O.k+(on?dt/1.5:-dt/1.3),0,1);if(mt>0&&(mt-=dt)<=0)mouse=1;
  // телепорт: помощь, клавиша R
  if(Math.hypot(car.pos.x-px,car.pos.z-pz)>4){W.st=0;W.T=0;W.lock=1;tgt=null;scanT=0;bs=car.pos.z;stk=0}px=car.pos.x;pz=car.pos.z;
  if(play){if(on)stepStuck(dt);stepBodies(dt)}stepWinch(dt,play);stepMark(dt);stepCake(dt);hud2(dt)};
const stepIdle=dt=>{stepWinch(dt,false);stepMark(dt);stepCake(dt)};
// посадка ещё показывается сбоку: наш выход после неё
let air=0;const calmAir=()=>air;
{const b=POLE.build,r=POLE.reset,p=POLE.step,h=EPIC.shot;POLE.build=async s=>{await b(s);window.ZAST&&await ZAST.mig();O.build(s)};POLE.reset=s=>{r(s);O.reset()};POLE.step=(dt,q)=>{p(dt,q);O.step(dt,q)};EPIC.shot=dt=>{const v=h(dt);U.eye.value.w=0;air=v?1:0;return v||O.shot(dt)}}
O._={get tgt(){return tgt},get stk(){return stk},set stk(v){stk=v},get told(){return told},sw,scan,get side(){return side},get ck(){return ck},set ck(v){ck=v},FM,FL,get S(){return S},drum,CK,get lo(){return lo}};
return O})();
