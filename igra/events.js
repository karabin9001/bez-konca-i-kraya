// Поток машин, собаки, пост ДПС и погоня.
const POST=1478,RND=Math.random,pick=a=>a[(RND()*a.length)|0];
const poseAt=(g,s,u,yaw,lift=0,hl=1.5)=>{const x=cx(s)+u,dx=Math.sin(yaw)*hl,dz=Math.cos(yaw)*hl,f=base(s+dz,x+dx-cx(s+dz)),b=base(s-dz,x-dx-cx(s-dz));g.position.set(x,(f+b)/2+lift,s);g.rotation.set(-Math.atan2(f-b,2*hl),yaw,0,'YXZ')};
const roadYaw=s=>Math.atan(cxd(s));

// --- машины
const traffic=[],pool=[];
const FLOW={city:[70,60],wood:[125,95],dacha:[110,90],dps:[150,120],field:[120,85],market:[80,65],street:[120,120]}; // промежутки: попутные, встречные
function newCar(kind,variant){const g=AUTO.make(kind,variant),d=g.userData;g.visible=false;return{g,kind,hw:d.wid/2,hl:d.len/2,m:d.mass,wr:d.wheelR,wheels:d.wheels,s:0,u:0,v:0,vd:18,dir:1,x:0,z:0,yaw:0,vx:0,vz:0,w:0,free:false,on:false,rot:0,off:0,kick:0,honk:0}}
function buildTraffic(scene){const list=[['sedan',0],['sedan',1],['sedan',2],['sedan',3],['sedan',4],['gazel',0],['gazel',1],['gazel',2],['truck',0],['truck',1],['truck',2],['truck',3],['bus',0],['tractor',0]];
  for(const[k,v]of list){const t=newCar(k,v);scene.add(t.g);pool.push(t)}
  dps.t=newCar('dps',0);scene.add(dps.t.g);dps2=newCar('dps',0);scene.add(dps2.g)}
let dps2;
function put(t,s,u,dir,v){Object.assign(t,{s,u,dir,v,vd:v,path:null,free:false,on:true,w:0,kick:0,off:0,honk:0,wait:0,still:0,park:false,lane:null});t.g.visible=true;const d=t.g.userData;d.blink&&d.blink(0);d.lights&&d.lights(true);d.brake&&d.brake(false);rail(t,0);if(!traffic.includes(t))traffic.push(t)}
const take=t=>{t.on=false;t.g.visible=false;const i=traffic.indexOf(t);if(i>=0)traffic.splice(i,1)};
function rail(t,dt){const ox=t.x,oz=t.z;t.s+=t.dir*t.v*dt;t.u+=clamp((t.lane??-t.dir*LANE)+t.off-t.u,-dt*2.2,dt*2.2)*(t.park?0:1);t.x=cx(t.s)+t.u;t.z=t.s;t.yaw=roadYaw(t.s)+(t.dir<0?Math.PI:0)+(t.turn||0);t.vx=Math.sin(t.yaw)*t.v;t.vz=Math.cos(t.yaw)*t.v;t.w=0}
function show(t,dt){t.rot+=t.v*dt/t.wr*(t.free?0:1);for(const w of t.wheels)w.rotation.x=t.rot;poseAt(t.g,t.z,t.x-cx(t.z),t.yaw,0,Math.min(t.hl*.6,3))}
// нет ли впереди тихохода, которого игрок будет обгонять как раз при встрече с машиной, выпущенной за D метров; в демке участок 1100..1420 оставлен без встречных
const roomFor=(ps,pv,D=390,vt=22,zone=DEMO.on)=>{const v=Math.max(pv,16),T=D/(v+vt),m=ps+v*T;if(zone&&m>1080&&m<1430)return false;for(const t of traffic)if(t.dir>0&&!t.park&&!t.free&&t.s>ps-15&&t.s-t.hl-ps-(v-t.v)*T<45)return false;return true};
function spawnFlow(ps,pv){const[ga,gb]=FLOW[land(ps+300)].map(q=>q*(DEMO.on?1.7:1)),far=ps+390;let a=-1e9,b=-1e9;for(const t of traffic){if(t.free||t.park)continue;if(t.dir>0)a=Math.max(a,t.s);else b=Math.max(b,t.s)}
  const free=pool.filter(t=>!t.on);if(!free.length)return;
  if(far<FIN+60&&!(DEMO.on&&FURY.hold(ps))&&far-a>ga*(.7+RND()*.8)){const t=pick(DEMO.on?free.filter(t=>t.kind!=='tractor'):free);if(!t)return;put(t,far,-LANE,1,t.kind==='tractor'?7:t.kind==='truck'?16+RND()*2:t.kind==='bus'?15:17+RND()*4);return}
  if(far-b>gb*(.7+RND()*.9)&&(!NY.on||roomFor(ps,pv))){const c=free.filter(t=>t.kind!=='tractor');if(c.length)put(pick(c),far,LANE,-1,19+RND()*6)}}
let flowT=0;
function stepTraffic(dt,play){const c=car,ps=c.pos.z,pu=ps_u(),cop=dps.t;flowT-=dt;if(play&&flowT<0){flowT=.35;if(!PARTY.on&&!INTRO.on&&!TEACH.busy&&ps<PZ0-290&&!(DEMO.on&&ps>1330))spawnFlow(ps,c.speed)} // у Боковой улица перекрыта: праздник
  for(let i=traffic.length-1;i>=0;i--){const t=traffic[i];
    if(t.kick>1.1&&!t.free){t.free=true;t.park=false;t.g.userData.blink&&t.g.userData.blink(2)}else if(t.kick>.05&&!t.free){t.off+=Math.sign(t.x-c.pos.x)*.3*t.kick;if(t.dir>0&&t.s>ps+1.5)t.v=Math.max(t.v,Math.min(c.speed+2,t.vd+3));else t.v*=.9}t.kick=0;if(t.free&&t.path){t.path=null;t.w+=(RND()-.5)*3}
    if(t.path){driftMove(t,dt);continue}
    if(t.free){const v=Math.hypot(t.vx,t.vz),k=Math.max(0,v-dt*((6.5+(Math.abs(t.x-cx(t.z))>7?5:0))*(1-.45*WX.snow)))/(v||1);t.vx*=k;t.vz*=k;t.w*=Math.exp(-dt*1.8);t.x+=t.vx*dt;t.z+=t.vz*dt;t.yaw+=t.w*dt;t.s=t.z;t.v=v*k;const u=t.x-cx(t.z);const mu=plaza(t.z)>.5?23:12.2;if(Math.abs(u)>mu){t.x=cx(t.z)+Math.sign(u)*mu;t.vx*=.5}
      // разбитые не лежат друг в друге
      for(const o of traffic)if(o!==t&&o.free&&Math.abs(o.z-t.z)<6){const dx=t.x-o.x,dz=t.z-o.z,l=Math.hypot(dx,dz),r=t.hw+o.hw+.7;if(l<r){const q=Math.min(r-l,dt*2.5)/(l||1);t.x+=(l?dx:1)*q;t.z+=dz*q}}
      if(v>1&&RND()<dt*25)emit(t.x,t.g.position.y+.2,t.z,RND()-.5,.8,RND()-.5,.45,.43,.4,.3,.5,1.1,-.2,1.6)}
    else if(!t.park){let lim=t.vd*(1-.2*WX.snow-.12*WX.mist);const zone=!t.mand&&t.s>1380&&t.s<1560;if(zone)lim=Math.min(lim,15);let lead=1e9,lv=0;
      const see=(s,u,v,hl,wd)=>{const d=(s-t.s)*t.dir-t.hl-hl;if(d>-t.hl&&d<lead&&Math.abs(u-t.u)<(wd||1.9)){lead=Math.max(0,d);lv=v}};
      for(const o of traffic)if(o!==t)see(o.s,o.x-cx(o.z),o.dir===t.dir&&!(o.path&&o.path.run)?o.v:0,o.hl,o.path&&(o.path.run||o.path.k==='snake'&&o.path.go&&o.path.w<1)?8:0);see(ps,pu,c.speed*t.dir,1.9);
      const safe=lead-3-t.v*.35;if(lead<70)lim=Math.min(lim,Math.max(0,lv*(lv>0?1:0)+Math.sqrt(Math.max(0,2*5*Math.max(0,safe)))*(lv>0?.35:1)));
      // встречный видит нас на своей полосе: гудит и жмётся к обочине
      const gap=(ps-t.s)*t.dir;t.honk-=dt;if(t.dir<0&&gap>0&&gap<TX_.seen&&Math.abs(pu-t.u)<2.3&&c.speed>6){t.off=1.9;if(t.honk<0){t.honk=2.4;sfx('horn',clamp(1.2-gap/110,.2,1))}}else if(gap<0||gap>TX_.seen+25)t.off*=Math.exp(-dt*.8);
      if(t.dir>0&&t.v<1&&lead<6&&t.honk<0){t.honk=5+RND()*4;sfx('horn',.35)}
      t.off=clamp(t.off,-2.2,2.2);const dv=clamp(lim-t.v,-8*dt,1.8*dt);t.v+=dv;t.slow=dv<-4*dt?.3:Math.max(0,(t.slow||0)-dt);const b=t.slow>0||t.v<.3;if(b!==t.br){t.br=b;t.g.userData.brake&&t.g.userData.brake(b)}rail(t,dt)}
    show(t,dt);if(!t.keep&&(t.s<ps-90||t.s>ps+470||t.s<S0+20))take(t)}
  c.traf.length=0;for(const t of traffic)if(Math.abs(t.z-ps)<22)c.traf.push(t);if(cop.on)c.traf.push(cop)}
const ps_u=()=>car.pos.x-cx(car.pos.z);

// --- собаки
const dogs=[],DOGEV=[[430,1,1],[1010,1,2],[1215,-1,3],[1335,1,1],[1660,1,1],[1985,-1,2],[3640,1,2],[3760,-1,3],[4100,1,2],[4196,-1,1]];
let dogEv=0,roofDogs=0;
function buildDogs(scene){for(let i=0;i<8;i++){const g=SCULPT.dog(i%4);g.visible=false;scene.add(g);dogs.push({g,st:'off',s:0,u:0,vs:0,vu:0,t:0,an:{mode:'stand',speed:0}})}}
function resetDogs(scene,s){for(const d of dogs){scene.add(d.g);d.g.visible=false;d.st='off'}dogEv=DOGEV.findIndex(e=>e[0]>s+60);if(dogEv<0)dogEv=DOGEV.length;roofDogs=0}
const roofFree=()=>car.cargo.findIndex((o,i)=>!dogs.some(d=>d.slot===i&&(d.st==='roof'||d.st==='leap')));
const _d1=new V3(),_d2=new V3();
function stepDogs(dt,scene){const c=car,ps=c.pos.z,pu=ps_u(),v=Math.max(c.speed,0);
  if(dogEv<DOGEV.length&&ps>DOGEV[dogEv][0]-230){const[s,sd,n]=DOGEV[dogEv++];const fr=dogs.filter(d=>d.st==='off');for(let i=0;i<Math.min(n,fr.length);i++)Object.assign(fr[i],{st:'wait',s:s+i*4.5+RND()*3,u:sd*(8.6+RND()*2.2),sd,vs:0,vu:0,t:0,slot:-1,go:2.5+RND()*1.1+i*.25,doubt:RND()<.45,barked:0}),fr[i].g.visible=true}
  for(const d of dogs){if(d.st==='off')continue;const a=d.an;d.t+=dt;
    if(d.st==='leap'){d.k+=dt/.75;const o=car.cargo[d.slot].userData.home;_d2.set(o.x,1.20,o.z).applyQuaternion(c.q).add(c.pos);const k=Math.min(1,d.k);d.g.position.lerpVectors(d.from,_d2,k);d.g.position.y+=Math.sin(k*Math.PI)*1.5;d.from.addScaledVector(c.v,dt*.97);d.g.rotation.set(-.5*Math.cos(k*3.1),c.yaw+d.spin*(1-k),0,'YXZ');a.mode='leap';
      if(k>=1){d.st='roof';c.g.add(d.g);d.g.position.set(o.x,1.165,o.z);d.g.rotation.set(0,(RND()-.5)*.5,0);roofDogs++;const it=c.cargo[d.slot];let nm='';if(it.parent===c.g){const i=c.cargo.indexOf(it),only=c.cargo;nm=dropOne(it)}onDog(nm)}}
    else if(d.st==='roof'){a.mode=RND()<dt*.25?'bark':a.mode==='bark'&&RND()>dt*1.5?'bark':'sit';a.speed=v;if(a.mode==='bark'&&(d.bk=(d.bk||0)-dt)<0){d.bk=.7+RND();sfx('bark',.5)}}
    else{const gap=d.s-ps;
      if(d.st==='wait'){a.mode='stand';if(gap/Math.max(v,4)<d.go&&gap<110&&gap>0){d.st='cross';d.vu=-d.sd*(5.2+RND()*1.8);d.vs=(RND()-.5)*1.5}}
      else if(d.st==='cross'){a.mode='run';if(d.doubt&&d.u*d.sd<1.4){d.doubt=false;d.st='think';d.t=0}if(d.u*d.sd<-9)d.st='sit'}
      else if(d.st==='think'){a.mode='stand';d.vu=d.vs=0;if(d.t>.55){d.vu=d.sd*6;d.st='back'}}
      else if(d.st==='back'){a.mode='run';if(d.u*d.sd>8.5)d.st=RND()<.5&&land(d.s)==='dacha'?'chase':'sit'}
      else if(d.st==='chase'){a.mode='run';d.vs=lerp(d.vs,Math.min(14,v+(ps-d.s)*.8),dt*3);d.vu=(d.sd*6.6-d.u)*1.5;if((d.bk=(d.bk||0)-dt)<0){d.bk=.35+RND()*.5;sfx('bark',clamp(1-Math.abs(gap)/30,.05,.8))}if(d.t>14||Math.abs(gap)>40)d.st='sit'}
      else if(d.st==='flee'){a.mode='run';if(d.t>2.4)d.st='sit'}
      else{a.mode=d.t%4<1?'bark':'sit';d.vs=d.vu=0;if(land(d.s)==='dacha'&&Math.abs(gap)<9&&v>4&&!d.barked){d.barked=1;d.st='chase';d.t=0}}
      d.s+=d.vs*dt;d.u+=d.vu*dt;const sp=Math.hypot(d.vs,d.vu);a.speed=sp;const x=cx(d.s)+d.u;d.g.position.set(x,base(d.s,d.u),d.s);if(sp>.3){const w=Math.atan2(d.vu,d.vs);let q=w-(d.yaw||0);q=Math.atan2(Math.sin(q),Math.cos(q));d.yaw=(d.yaw||0)+q*Math.min(1,dt*12)}d.g.rotation.set(0,d.yaw||0,0);
      // на капот не бросаемся: собака прыгает сама
      _d1.set(x-c.pos.x,0,d.s-c.pos.z).applyQuaternion(_iq.copy(c.q).conjugate());
      if(v>3&&Math.abs(_d1.x)<1.2&&_d1.z>-1.5&&_d1.z<1.95+v*.10&&d.st!=='flee'){const sl=roofFree();if(sl<0){d.st='flee';d.t=0;d.vu=(d.u>=pu?1:-1)*8;d.u+=Math.sign(d.vu)*1.2;d.vs=v*.5;sfx('bark',.8)}else{d.st='leap';d.slot=sl;d.k=0;d.from=d.g.position.clone();d.spin=(d.yaw||0)-(c.yaw||0);sfx('bark',1)}}
      if(gap<-70)d.st='off',d.g.visible=false}
    if(d.g.visible)d.g.userData.update(dt,a)}}
function honkDogs(){NY.honk();for(const d of dogs){const gap=d.s-car.pos.z;if(gap>-3&&gap<48&&(d.st==='cross'||d.st==='think'||d.st==='wait'||d.st==='back')){d.st='flee';d.t=0;d.sd=d.u>=0?1:-1;d.vu=d.sd*7;d.vs=2;d.g.visible=true}}}
function dropOne(o){const all=car.cargo;car.cargo=[o];const n=dropCargo(1);car.cargo=all;return n}

// --- пост и погоня
const dps={t:null,st:'post',cop:null,an:{mode:'stand',t:0},gapT:0,near:0,hp:3,say:0,w:0};
function buildCop(scene){dps.cop=SCULPT.cop();scene.add(dps.cop)}
function resetPost(s){const t=dps.t;Object.assign(dps,{st:s>POST+30?'gone':'post',gapT:0,near:0,hp:3,say:0,w:0,hits:0,seen:0});dps.an.mode='stand';dps.cu=-6.5;dps.cs=POST;dps.cop.visible=dps.st==='post';t.on=false;put(t,POST-22,-13.5,1,0);traffic.splice(traffic.indexOf(t),1);t.park=true;t.keep=true;t.turn=.5;t.siren=0;rail(t,0);show(t,0);t.g.visible=dps.st==='post';t.g.userData.siren(false,0);RADIO.setSiren(0,1);
  put(dps2,POST+18,-15.5,1,0);dps2.park=dps2.keep=true;dps2.turn=-.35;rail(dps2,0);show(dps2,0)}
function startChase(){const t=dps.t;if(dps.st==='chase')return;dps.st='chase';t.park=false;t.on=true;t.turn=0;t.v=Math.max(9,car.speed*.55);t.g.visible=true;dps.cop.visible=false;dps.gapT=0;dps.near=0;dps.t0=0;onChase()}
function stepPost(dt,play){const c=car,t=dps.t,ps=c.pos.z,pu=ps_u(),a=dps.an;a.t+=dt;if(dps.st!=='chase'&&dps.st!=='lost')t.vx=t.vz=t.w=t.kick=0;
  if(dps.st==='post'){const g=POST-ps;a.mode=g<190&&g>-6?'wave':'stand';if(play&&g<165&&!dps.seen){dps.seen=1;onCopSees()}if(play&&dps.seen&&g<95&&g>0&&(dps.w-=dt)<0){dps.w=1.7;sfx('whistle',clamp(1.1-g/110,.2,1))}
    if(play&&!dead&&dps.seen&&g<34&&g>-26&&c.speed<.7&&Math.abs(pu)<16){dps.st='talk';a.mode='salute';onTalk()}
    else if(play&&g<-34){a.mode='angry';dps.st='wake';dps.w=0;onRun()}}
  else if(dps.st==='talk'){const sd=_d1.set(1.55,0,.5).applyQuaternion(c.q),k=Math.min(1,dt*2.2),tx=c.pos.x+sd.x,tz=c.pos.z+sd.z;const x=cx(dps.cs)+dps.cu,nx=lerp(x,tx,k),nz=lerp(dps.cs,tz,k);if(Math.hypot(tx-x,tz-dps.cs)>.5&&a.mode!=='hit')a.mode='run';else if(a.mode==='run')a.mode='talk';dps.cs=nz;dps.cu=nx-cx(nz)}
  else if(dps.st==='wake'){dps.w+=dt;if(dps.w>1.6)startChase()}
  else if(dps.st==='chase'){dps.t0+=dt;const gap=ps-t.z;let lat=pu,tv;
    if(gap>11)tv=Math.min(43*(1-.22*WX.snow),Math.max(c.speed+clamp((gap-8)*.3,1,11),17));else if(gap>-1.5){const sd=dps.side||(dps.side=pu>0?-1:1);lat=pu+sd*(dps.ram>0?1.2:2.5);tv=c.speed+clamp((gap+.2)*.9,-4,5);dps.ram=(dps.ram||0)-dt;if(dps.ram<-2.2)dps.ram=.9,dps.side=RND()<.3?-sd:sd}else{lat=pu;tv=gap<-6?Math.max(-14,c.v.z+(gap+6)*.4):Math.max(0,c.v.z-2.5)}// проскочил вперёд — сдаёт назад
    if(gap>16)dps.side=0;
    // объезд чужих машин: водитель он средний
    for(const o of traffic){if(o===t||o===dps2)continue;const d=o.z-t.z;if(d>0&&d<32&&Math.abs(o.x-cx(o.z)-lat)<2.6){const ou=o.x-cx(o.z);lat=ou+(ou>0?-1:1)*3.4*(o.kind==='truck'||o.kind==='bus'?1.05:1);if(o.v*o.dir<t.v-2)tv=Math.min(tv,Math.max(o.v*o.dir+6,t.v-dt*4))}}
    if(t.kick>.4){if(t.kick>2.5){dps.hp-=.5}t.v=Math.hypot(t.vx,t.vz)*.9;t.lu=(t.lu||0)+t.w*.6}t.kick=0;t.w=0;
    t.stun=Math.max(0,(t.stun||0)-dt);if(holeAt(t.z,t.u-.7)>.05||holeAt(t.z,t.u+.7)>.05){if(!t.inh){t.inh=1;t.v*=.93}}else t.inh=0;
    t.v+=clamp(tv-t.v,-11*dt,(t.stun>0?0:7.5)*dt);t.lu=lerp(t.lu||0,clamp((lat-t.u)*1.4,-4.5,4.5)*sst(0,8,t.v),Math.min(1,dt*4));t.u=clamp(t.u+t.lu*dt,-8.6,8.6);t.s=t.z+t.v*dt;const px=t.x;t.z=t.s;t.x=cx(t.s)+t.u;t.yaw=roadYaw(t.s)+Math.atan2(t.lu,Math.max(6,t.v))*.9;t.vx=Math.sin(t.yaw)*t.v;t.vz=Math.cos(t.yaw)*t.v;
    for(const o of traffic){if(o===dps2||o===t)continue;const d=o.z-t.z;if(Math.abs(d)<o.hl+1.7&&Math.abs(o.x-t.x)<o.hw+.72&&!(t.stun>0)){const rel=t.v-o.v*o.dir;dps.hp-=clamp(Math.abs(rel)*.09,.3,1.6);t.stun=1.8;t.v*=.35;o.kick=Math.max(o.kick,2);o.vx+=t.vx*.3;o.vz+=t.vz*.3;o.w+=(RND()-.5)*1.5;t.u+=(t.x>o.x?1:-1)*1.2;sfx('crash',clamp(1-Math.abs(gap)/90,.1,.8));for(let i=0;i<10;i++)emit(t.x,t.g.position.y+.6,t.z+1.5,(RND()-.5)*6,2+RND()*3,(RND()-.5)*6,.5,.5,.5,1,.05,1.2);onCopCrash()}}
    t.rot+=t.v*dt/t.wr;show(t,0);t.g.userData.siren(true,U.t.value);RADIO.setSiren(play?clamp(1-Math.abs(gap)/150,.04,1)*.8:0,1+(t.v-c.speed)/340);
    dps.say-=dt;if(play&&dps.say<0&&Math.abs(gap)<60){dps.say=8+RND()*5;onMega()}
    const slow=c.speed<2.2&&Math.abs(gap)<12;dps.near=slow?dps.near+dt:Math.max(0,dps.near-dt*2);if(play&&dps.near>2.1){onCaught();dps.st='gone'}
    dps.gapT=Math.abs(gap)>150?dps.gapT+dt:0;if(play&&(dps.gapT>2.5||dps.hp<=0)){dps.st='lost';t.g.userData.siren(false,0);onEscaped(dps.hp<=0?'wreck':'far')}
    if(play&&ps>TRA-50){/* дальше мост, а он не дурак */dps.st='lost';t.g.userData.siren(false,0);onEscaped('border')}
    if(dps.hp<1.6&&RND()<dt*20)smoke(t.x,t.g.position.y+.9,t.z+1.2,.25)}
  else if(dps.st==='lost'){t.v=Math.max(0,t.v-dt*7);t.s=t.z=t.z+t.v*dt;t.u=lerp(t.u,-6.2,dt*.6);t.x=cx(t.s)+t.u;t.yaw=roadYaw(t.s);t.vx=0;t.vz=t.v;show(t,dt);RADIO.setSiren(0,1);if(dps.hp<=0&&RND()<dt*20)smoke(t.x,t.g.position.y+.9,t.z+1.2,.2);if(ps-t.z>320){t.on=false;t.g.visible=false}}
  if(dps.cop.visible){dps.cop.position.set(cx(dps.cs)+dps.cu,base(dps.cs,dps.cu),dps.cs);const w=Math.atan2(c.pos.x-dps.cop.position.x,c.pos.z-dps.cs);dps.cop.rotation.y=w;if(Math.abs(ps-dps.cs)<260)dps.cop.userData.update(dt,a)}}
const smoke=(x,y,z,k)=>emit(x,y,z,(RND()-.5)*.5,.9+RND()*.5,(RND()-.5)*.5,k,k,k,.42,.35,1.9,-.5,1.3);
