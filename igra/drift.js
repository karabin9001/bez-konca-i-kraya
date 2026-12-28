// Улица Боковая: шестёрки крутят пятаки на площади, перебегают дорогу боком и едут юзом впереди.
const DRF={figs:[],snake:[],st:0,near:1e9,sk:0,sl:0,bt:0,fire:null};
const S0F=2.1*2; // угол, на котором круг переходит в прямую: 240° от входа
const PZL=2*PZX-PZR; // длина перебежки по поперечной координате
function buildDrift(scene){for(const s0 of PZC){const f={s0,t:2,c:[]};for(let i=0;i<2;i++){const t=newCar('six',(DRF.figs.length*2+i)%4);scene.add(t.g);f.c.push(t)}DRF.figs.push(f)}
  for(let i=0;i<3;i++){const t=newCar('six',(i+1)%4);scene.add(t.g);DRF.snake.push(t)}}
function resetDrift(s){for(const t of[...DRF.figs.flatMap(f=>f.c),...DRF.snake]){if(t.on)take(t);t.path=null;t.on=false;t.g.visible=false}DRF.st=s>PZ1?2:0;DRF.near=1e9;DRF.sk=0}
const join_=(t,path,v)=>{put(t,0,0,1,v);Object.assign(t,{path,keep:true,vd:v});driftMove(t,1e-4)};
function stepDrift(dt,play){const ps=car.pos.z;DRF.near=1e9;DRF.sk=0;
  if(DRF.st===0&&ps>PZ0-330&&ps<PZ1){DRF.st=1;DRF.snake.forEach((t,i)=>join_(t,{k:'snake',ph:i*1.1,s:PZ1-24+i*8,amp:1,w:0,go:0},0));DRF.figs.forEach((f,j)=>{f.t=1;f.sh=0;f.c.forEach((t,i)=>join_(t,{k:'fig',f,i,c:i,arc:i?3.5+j:.4+j,run:0,go:0,d:0},8+j*.5))})}
  // колонна ждёт у выезда с площади и срывается перед самым носом
  // но только в свободную полосу; не дождалась — остаётся стоять
  if(DRF.st===1&&play&&!(window.DVB&&DVB.hold)&&ps>PZ1-24-Math.max(56,car.speed*3.4)){if(ps>PZ1-30)DRF.st=2;else if(!traffic.some(o=>!o.path&&!o.park&&(o.free?Math.abs(o.x-cx(o.z)+LANE)<3&&o.z>PZ1-34&&o.z<PZ1+20:o.dir>0&&o.z+o.v*2.2>PZ1-34&&o.z<PZ1+5))){DRF.st=2;for(const t of DRF.snake)if(t.path)t.path.go=1}}
  for(const t of DRF.snake)if(t.on&&t.path&&t.z<ps-110)take(t);
  if(DRF.st&&ps>PZ1+130)for(const f of DRF.figs)for(const t of f.c)if(t.on)take(t);
  for(const f of DRF.figs){const L=f.c.filter(t=>t.on&&t.path);if(!L.length)continue;f.t-=dt;const g=f.s0-ps;if(play&&!f.sh&&g>0&&g<car.speed*6.5+25){f.sh=1;f.t=0}if(f.t<0&&!L.some(t=>t.path.go||t.path.run)){for(const t of L)t.path.go=1;f.t=3.5+RND()*4}}}
// можно ли бежать: к центру выскочим через полторы секунды, и там в этот миг никого не должно быть
function clearFor(f,t){const hit=(g,v,w)=>v>1?Math.abs(g/v-1.5)<w:Math.abs(g)<5;if(hit(f.s0-car.pos.z,car.speed,.8)&&Math.abs(ps_u())<11)return false;for(const o of traffic){if(o.path)continue;if(o.free?Math.hypot(o.x-cx(o.z),o.z-f.s0)<9:!o.park&&hit((f.s0-o.z)*o.dir,o.v,.7+o.hl*.08))return false}return true}
function driftMove(t,dt){const p=t.path;let u,s,du,ds,S,roll;const T=U.t.value;
  if(p.k==='fig'){const f=p.f,o=f.c[1-p.i],V=t.vd*(1+.08*Math.sin(T*.7+p.i*2));{const x=car.pos.x+car.v.x*.3-t.x,z=car.pos.z+car.v.z*.3-t.z,d=Math.hypot(x,z),a=(x*t.vx+z*t.vz)/((t.v||1)*(d||1));p.y=clamp((d-5)/5,0,1)*.85+.15;if(a<.35||d>10)p.y=1}/* игрок перед носом: пропускает */t.v+=clamp(V*p.y-t.v,-(p.y<1?13:6)*dt,4*dt);
    if(p.run){p.d+=t.v*1.12*dt/24.25;if(p.d>=1){p.run=0;p.go=0;p.c^=1;p.arc=(p.d-1)*24.25/PZR}}
    else{const a0=p.arc;p.arc+=t.v/PZR*dt;const q=Math.floor((p.arc-4.18879)/6.28319),lead=p.i===0||!(o.on&&o.path)||o.path.run||!o.path.go;if(p.go&&q>Math.floor((a0-4.18879)/6.28319)&&lead&&clearFor(f,t)){p.run=1;p.d=0}}
    const sg=p.c?-1:1,sl=.74+.10*Math.sin(T*1.9+p.i*3);
    if(p.run){const d=p.d,A=PZX-PZR/2,B=PZR*.8660254;u=sg*lerp(A,-A,d);s=f.s0+lerp(B,-B,d);du=-sg*2*A;ds=-2*B;S=lerp(-sg*sl,sg*sl*1.05,sst(.18,.72,d));roll=lerp(1,-1,sst(.2,.8,d))*sg}
    else{const a=p.c?-1.0472-p.arc:4.18879+p.arc;u=sg*PZX+Math.cos(a)*PZR;s=f.s0+Math.sin(a)*PZR;du=-Math.sin(a)*sg;ds=Math.cos(a)*sg;S=-sg*sl;roll=sg}}
  else{const ps=car.pos.z,i=DRF.snake.indexOf(t);p.ph+=dt*1.75;p.w=Math.min(1,p.w+(p.go?dt*.45:0));p.amp=1-sst(PZ1+230,PZ1+290,p.s);const g=p.s-ps;let v=p.go?clamp(car.speed*(g>70?.6:.86),10,17):0;
    // своих держим по дистанции, перед чужими, разбитыми и игроком тормозим заранее
    const ahead=(z,q,vz,hl)=>{const e=z-p.s-t.hl-hl;if(z>p.s&&e<40&&Math.min(Math.abs(q-t.u),p.w>0?Math.abs(q+1.95):9)<2.1)v=Math.min(v,Math.max(0,vz)+Math.max(0,e-4)*.5)};
    for(const o of traffic){if(o===t)continue;const q=o.x-cx(o.z);if(o.path){if(o.z>p.s&&o.z-p.s<t.hl+o.hl+6&&q<.6)v=Math.min(v,Math.max(0,o.v*o.dir-.5))}else ahead(o.z,q,o.vz,o.hl)}
    const pk=sst(4120,4165,p.s);v=Math.min(v,Math.sqrt(Math.max(0,4218-i*9-p.s)*5));// у моста колонна встаёт на обочину
    if(p.go)ahead(ps,ps_u(),car.v.z,1.9);
    t.v+=clamp(v-t.v,-9*dt,3.5*dt);p.s+=t.v*dt;const w=1.15*p.amp*sst(0,4,t.v);s=p.s;u=lerp(-8.6,-1.95+w*Math.sin(p.ph),sst(0,1,p.w));u=lerp(u,-6.6,pk);du=w*1.75*Math.cos(p.ph)+(p.w>0&&p.w<1?4.4*p.w*(1-p.w)*4*.45:0);ds=Math.max(t.v,.1);S=-.66*p.amp*Math.sin(p.ph+.35)*sst(2,8,t.v);roll=Math.sin(p.ph)*p.amp;
    if(p.amp<.01){t.path=null;t.keep=false;t.vd=17;t.u=u;t.s=s;t.dir=1;rail(t,0);show(t,dt);return}}
  // зацепили чужого: оба летят кувырком
  for(const o of traffic)if(!o.path&&!o.park&&o!==t&&Math.abs(o.z-s)<o.hl+1.2&&Math.abs(o.x-cx(o.z)-u)<o.hw+1){t.kick=Math.max(t.kick,2.4);if(o.free){o.vx+=t.vx*.4;o.vz+=t.vz*.4;o.w+=RND()-.5;t.vx*=.6;t.vz*=.6}else o.kick=Math.max(o.kick,1.6);sfx('crash',clamp(1-Math.abs(s-car.pos.z)/90,.05,.7))}
  const vx=du+cxd(s)*ds,l=Math.hypot(vx,ds)||1,vy=Math.atan2(vx,ds);t.s=t.z=s;t.u=u;t.x=cx(s)+u;t.yaw=vy+S;t.vx=vx/l*t.v;t.vz=ds/l*t.v;t.w=0;t.dir=1;
  t.rot+=t.v*dt/t.wr*1.5;show(t,0);t.g.rotation.z=-roll*.055*Math.min(1,t.v/6);const ud=t.g.userData;if(ud.steer)ud.steer(clamp(-S*.95,-.62,.62));if(t.wheels[2])t.wheels[2].rotation.x=t.rot*(1+Math.abs(S)*1.4);
  // дым из-под задних колёс, зимой снежная пыль
  const d=Math.hypot(t.x-car.pos.x,t.z-car.pos.z),q=Math.abs(S);DRF.near=Math.min(DRF.near,d);DRF.sk=Math.max(DRF.sk,clamp(q*1.6,0,1)*Math.min(1,t.v/6)/(1+d*d*.0012));
  if(d<150&&q>.25&&RND()<dt*34){const sn=WX.snow,e=RND()<.5?1:-1,sy=Math.sin(t.yaw),cy=Math.cos(t.yaw),x=t.x-sy*1.15+cy*e*.62,z=t.z-cy*1.15-sy*e*.62,k=lerp(.66,.80,sn);emit(x,t.g.position.y+.16,z,t.vx*.25-sy*2+(RND()-.5)*1.5,.5+sn*1.1+RND()*.6,t.vz*.25-cy*2+(RND()-.5)*1.5,k,k,k*lerp(1,1.06,sn),lerp(.26,.34,sn),.55,lerp(1.7,1.0,sn),lerp(-.15,1.6,sn),lerp(2.1,1.9,sn))}}
// костёр в бочке и басы из припаркованной шестёрки
function stepYard(dt){const ps=car.pos.z,F=DRF.fire;if(!F||Math.abs(ps-F.z)>170)return;if(RND()<dt*16)emit(F.x+(RND()-.5)*.2,F.y-.1,F.z+(RND()-.5)*.2,(RND()-.5)*.4,1.3+RND(),(RND()-.5)*.4,3.2,1.1,.22,.5,.22,.6,-1,.2);if(RND()<dt*3)emit(F.x,F.y+.4,F.z,(RND()-.5)*.5,1.2,(RND()-.5)*.5,.2,.2,.2,.18,.3,2.4,-.4,.8);
  DRF.bt-=dt;if(DRF.bt<=0){DRF.bt+=60/128;if(DRF.bt<0)DRF.bt=0;const d=Math.hypot(car.pos.x-F.x,ps-F.z),g=.5/(1+d*d*.0016);if(A&&state==='play'&&g>.02)A.thump(88,g*(camMode===2?.7:1),.16)}}
