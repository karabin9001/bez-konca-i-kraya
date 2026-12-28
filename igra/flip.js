// Валкая Кочка: в лесу на скорости машина кренится по-настоящему, встаёт на два колеса и может лечь. Легла — полежала и снова на колёса. window.FLIP
// s: 0..1, лес и едем медленнее 25 км/ч: тут шина опрокинуть не может, см. car.js.
// k: 0..1, насколько мы в лесу; f: 0..1, насколько быстро едем (держится секунду). car.js умножает на них опрокидывающий момент. На трассе всё по нулям.
window.FLIP=(()=>{
const F={k:0,f:0,w:0,s:0,h:0,st:0,t:0,n:0,lean:0,eat:0,saved:0},A_=new V3(),P0=new V3(),P1=new V3(),Q0=new THREE.Quaternion(),Q1=new THREE.Quaternion();// st: 0 едет, 1 лежит, 2 встаёт
let lie=0,cr=0,top=0,air=0,told=0,hint=0,wait=0,burst=0,last=-9;const UP=.62;
const SAY=[['Прилегла','Снег мягкий, ей понравилось'],['Вид снизу','Днище чистое, можно гордиться'],['Кверху лапами','Дедушка просил не кантовать'],['Боком тоже едет','Но недолго'],['Легла отдохнуть','Стаж позволяет']],RISE=[['Встала','Сделала вид, что так и надо'],['На колёса','Раз, два, и поехали'],['Отряхнулась','Помяло только гордость']];
const held=()=>window.OFFR&&OFFR.held&&OFFR.held();
F.clear=()=>{F.st=0;F.t=lie=wait=0;F.f=F.w=0};
F.reset=()=>{F.clear();F.k=F.s=F.h=0;F.n=0;F.eat=0;F.saved=0;told=hint=0;top=cr=0;last=-9};
const snowAt=(x,z,n,v)=>window.SNOW&&SNOW.burst(x,height(x,z)+.15,z,n,v);
// лежит: снег под боком примялся, и вот уже встаёт, носом по дороге, на том же месте
function rise(by){const c=car,s=c.pos.z,n=TRL.near(s,ps_u()),p=n.p,y=TRL.yawP(p,s);let u=ps_u();{const w=TRL.hw(p,s)+1;if(Math.abs(n.d)>w)u-=Math.sign(n.d)*Math.min(1.4,Math.abs(n.d)-w)}
  const cs=Math.cos(y),sn=Math.sin(y),bad=q=>{const x0=cx(s)+q;return c.near.some(t=>{const dx=t.x-x0,dz=t.z-s,a=dx*cs-dz*sn,b=dx*sn+dz*cs;return Math.hypot(a-clamp(a,-.8,.8),b-clamp(b,-1.9,1.8))<t.r+.1})};
  if(bad(u)){const g=-Math.sign(n.d)||1;for(let i=1;i<14;i++)if(!bad(u+g*i*.3)){u+=g*i*.3;break}}
  P0.copy(c.pos);Q0.copy(c.q);Q1.setFromAxisAngle(A_.set(0,1,0),y);const x=cx(s)+u;if(window.SNOW)for(const a of[-1.3,0,1.3])for(const b of[-.6,.6])SNOW.press(x+sn*a+cs*b,s+cs*a-sn*b,.75,900);
  let h=-99;for(const w of c.wheels){A_.set(w.x,0,w.z).applyQuaternion(Q1);h=Math.max(h,height(x+A_.x,s+A_.z))}P1.set(x,h+WR-DROOP-.10,s);
  // наклон земли под колёсами, чтобы встать ровно на четыре
  F.st=2;F.t=0;F.by=by;c.v.set(0,0,0);c.w.set(0,0,0);sfx('bump',.5);if(A)A.thump(90,.3,.25);snowAt(P0.x,P0.z,30,2.4);const m=RISE[(F.n-1)%RISE.length];say(m[0],m[1],1.6)}
// внутри каждого мелкого шага физики: пока встаёт, машину ведём сами
F.hold=dt=>{if(F.st!==2)return false;const c=car;F.t+=dt;const k=Math.min(1,F.t/UP),e=k*k*(3-2*k);c.q.copy(Q0).slerp(Q1,e);c.pos.lerpVectors(P0,P1,e);c.pos.y+=Math.sin(Math.PI*k)*.42;c.v.set(0,0,0);c.w.set(0,0,0);c.speed=0;for(const w of c.wheels){w.w=0;w.on=false;w.sz=undefined;w.F=0}_fw.set(0,0,1).applyQuaternion(c.q);_up.set(0,1,0).applyQuaternion(c.q);
  if(k>=1){F.st=0;F.t=lie=0;F.f=F.w=0;c.v.set(_fw.x*.8,-.8,_fw.z*.8);c.gear=1;c.rev=false;c.dr=0;stuckT=0;snowAt(c.pos.x,c.pos.z,24,2);sfx('clunk',.6);if(window.OFFR&&OFFR.win)OFFR.win.lock=1}return true};
F.step=(dt,play)=>{const c=car,s=c.pos.z,v=Math.hypot(c.v.x,c.v.z),inz=TRIAL.st===2&&s>TRE+3&&s<TRB-14&&!dead;F.k=clamp(F.k+(inz?dt/1.6:-dt/.6),0,1);const q=sst(8.3,13.3,v);F.f=q>F.f?F.f+(q-F.f)*Math.min(1,dt*8):Math.max(q,F.f-dt*.8);F.w=F.k*F.f;const q2=sst(5.8,8.9,v);F.h=q2>F.h?q2:Math.max(q2,F.h-dt);F.s=F.k*(1-F.h);if(F.eat&&!held())F.eat=0;
  if(!inz&&F.st)F.clear();A_.set(1,0,0).applyQuaternion(c.q);const lt=A_.y,uy=_up.set(0,1,0).applyQuaternion(c.q).y;F.lean=Math.atan2(-lt,uy);const L=Math.abs(F.lean);if(!play||!inz){top=0;return}
  if(F.st===0){let n=0;for(const w of c.wheels)if(w.on)n++;
    // два колеса в воздухе: скрип, один раз подсказка; поймал рулём — награда
    if(L>.42&&n<4){top=Math.max(top,L);cr-=dt;if(cr<=0){cr=.5;sfx('clunk',.25);if(A)A.thump(140,.14,.12)}if(!hint&&L>.5&&msgT<1.4){hint=1;say('На двух колёсах','Рули туда, куда падаешь',1.8)}}
    else if(top&&L<.22&&n>2){if(top>.60&&time-last>6){last=time;F.saved++;if(window.NITRO&&NITRO.add)NITRO.add(.25);sfx('chime',.5);say('Поймал',F.saved%2?'Дедушка уже отстегнулся':'Два колеса, тоже транспорт',1.6)}top=0}
    // прислонилась к дереву или к борту и не падает: тоже помогаем
    wait=uy<.66&&v<.8?wait+dt:0;if(uy<.34||wait>1.3){F.st=1;F.t=lie=0;F.n++;burst=0;top=0;hintT=5;const m=SAY[(F.n-1)%SAY.length];say(m[0],told?m[1]:TC()?'Жми «Лебёдка», поставим на колёса':'Жми X, поставим на колёса',2.4);told=1;damage(3)}}
  else if(F.st===1){F.t+=dt;hintT=4;stuckT=0;if(!burst&&uy<.22){burst=1;snowAt(c.pos.x+c.v.x*.1,c.pos.z+c.v.z*.1,60+v*6|0,3+v*.3);sfx('bump',1);if(A)A.thump(62,.5,.35);if(!calm)shake=Math.min(.25,shake+.14);if(window.SNOW)SNOW.press(c.pos.x,c.pos.z,1.3,1500)}
    // скользит боком и гребёт снег
    if(v>.5){const e=Math.exp(-dt*(burst?1.5:.3));c.v.x*=e;c.v.z*=e;for(let m=dt*v*9;m>0;m--)if(m>1||RND()<m)snowAt(c.pos.x,c.pos.z,1,2+v*.3)}c.w.multiplyScalar(Math.exp(-dt*(burst?1.6:0)));
    if(uy>.8&&F.t>.5){let n=0;for(const w of c.wheels)if(w.on)n++;if(n>2){F.st=0;say('Кувырок','Приземлилась на все четыре. Судьи встали',2);return}}
    if(v<2.6||F.t>1.6)lie+=dt;const b=held();if(b&&lie>.35&&!F.eat){F.eat=1;rise(1)}else if(lie>1.35||F.t>3.2)rise(0)}};
{const r=POLE.reset,p=POLE.step;POLE.reset=s=>{r(s);F.reset()};POLE.step=(dt,q)=>{p(dt,q);F.step(dt,q)}}
return F})();
