// Снегурочка в машине: сидит справа, а когда есть кому кинуть или чему радоваться, вылезает в окно и садится на дверцу. window.RIDE
// o: 0 сидит внутри, 1 снаружи на дверце. Всё считается в осях машины: точка таза, поворот к салону, наклон через проём.
window.RIDE=(()=>{
const R={o:0,b:0},S_=.82,OUT_=.56,SILL=new V3(-.775,.665,-.015),SEAT=new V3(-.395,.262,-.125),GR=new V3(-.56,1.262,-.19);
const p=new V3(),a=new V3(),b=new V3(),g=new V3(),qz=new THREE.Quaternion(),qy=new THREE.Quaternion(),zz=new V3(0,0,1),up=new V3(0,1,0),st={};
let hold=0,t=0,ph=0,toss=9,sd=1,turn=0,air=0,yaw0=0,s0=1;
R.reset=()=>{R.o=R.b=hold=t=ph=air=0;toss=9;turn=0;car.fin.uWn.value.x=0;s0=1;if(dd)door(0)};
// подол за дверью ниже края окна не рисуется; плоскости ставятся прямо перед отрисовкой, когда машина уже на месте
let dd=null;const na=new V3(),pa=new V3();function door(on){const u=dd.userData.uni;if(!on){u.dA.value.set(0,0,0,0);return}const m=car.g.matrixWorld;pa.set(-.70,.545,0).applyMatrix4(m);na.set(-1,0,0).transformDirection(m);u.dA.value.set(na.x,na.y,na.z,-na.dot(pa));na.set(0,1,0).transformDirection(m);u.dB.value.set(na.x,na.y,na.z,-na.dot(pa))}
const hook=ded=>{if(dd===ded)return;dd=ded;ded.traverse(o=>{if(o.isMesh&&o.material.uniforms.kind&&o.material.uniforms.kind.value===1)o.onBeforeRender=()=>door(R.b===3&&ded.parent===car.g)})};
// место тела при выходе o: сперва голова и плечи через проём, потом таз на край двери
function seat(ded,o,s){const u=sst(0,1,o),m=u*(1-u)*4,h=ded.userData.bones.hips.position.y;p.lerpVectors(SEAT,SILL,u);p.y+=.05*m;p.x+=.06*m;qy.setFromAxisAngle(up,lerp(.10,1.36,sst(.1,.9,o)));qz.setFromAxisAngle(zz,.92*m+(.10-.34*(window.WALL&&WALL.gx?WALL.gx():0))*u);ded.quaternion.copy(qz).multiply(qy);ded.scale.setScalar(s);ded.position.copy(a.set(0,-h*s,-.02*s).applyQuaternion(ded.quaternion)).add(p)}
R.toss=q=>{sd=q;toss=0;hold=Math.max(hold,1.6)};
// точка, откуда летит подарок: рука, а пока она вылезает, край окна
R.hand=(ded,o)=>{if(R.o>.7)return ded.userData.hand(o);return o.set(-1.0,.95,.05).applyQuaternion(car.q).add(car.pos)};
// посадка: 1 бежит от саней, 2 прыгает на дверцу. Возвращает true, когда уже сидит
R.board=(ded,dt,beat,from)=>{const u=ded.userData;hook(ded);if(!R.b){R.b=1;t=0;yaw0=ded.rotation.y}t+=dt;u.wind=1;
  if(R.b===1){const T=.80,k=Math.min(1,t/T),e=k*k*(3-2*k)*.35+k*.65;b.set(-1.55,0,.02).applyQuaternion(car.q).add(car.pos);const x=lerp(from.x,b.x,e),z=lerp(from.z,b.z,e),y=height(x,z),j=clamp(t/.24,0,1);ded.position.set(x,lerp(Math.max(from.y,y),y,j*j)+.16*Math.sin(j*Math.PI),z);
    const w=Math.atan2(b.x-from.x,b.z-from.z),d=Math.atan2(Math.sin(w-yaw0),Math.cos(w-yaw0));ded.rotation.set(0,yaw0+d*sst(0,.22,t),0);if(j>=1&&RND()<dt*26)emit(x,y+.08,z,(RND()-.5)*1.4,.8+RND(),(RND()-.5)*1.4,.8,.86,.94,.3,.16,.7,2,1.4);
    u.update(dt,{mode:j<.8?'cheer':'run',beat});if(k>=1){R.b=2;t=0;car.g.updateMatrixWorld();car.g.attach(ded);g.copy(ded.position);qy.copy(ded.quaternion);R.q0=ded.quaternion.clone();sfx('jingle',.6)}return false}
  const k=Math.min(1,t/.30);st.mode='out';st.seat=OUT_;st.beat=beat;st.act='up';st.tuck=0;st.turn=0;st.toss=9;car.fin.uWn.value.x=1;seat(ded,1,1);a.copy(ded.position);qy.copy(ded.quaternion);ded.position.lerpVectors(g,a,sst(0,1,k));ded.position.y+=.42*Math.sin(k*Math.PI);ded.quaternion.copy(R.q0).slerp(qy,sst(.1,1,k));u.grab=GR;u.grabK=sst(.6,1,k);u.update(dt,st);
  if(k<1)return false;R.o=1;R.b=3;hold=1.1;car.v.y-=.5;return true};
// want: надо ли наружу; c: {got,grow,act,turn}
R.step=(ded,dt,beat,want,c)=>{const u=ded.userData;toss+=dt;if((POLE.air>.25||TRIAL.air>.25)&&car.pos.y>0)air=.9;air=Math.max(0,air-dt);if(want)hold=Math.max(hold,1.5);hold-=dt;const go=(hold>0||air>0)&&!dead?1:0;
  R.o=clamp(R.o+(go?dt:-dt)/.36,0,1);const o=R.o;car.fin.uWn.value.x=clamp(o*3.5,0,1);
  const s=lerp(S_,1+c.got*.010+c.grow*.09,sst(.25,1,o));s0=lerp(s0,s,o<1?1:Math.min(1,dt*9));
  turn+=(c.turn-turn)*(1-Math.exp(-dt*6));st.mode=o>.30?'out':'ride';st.seat=st.mode==='out'?OUT_:.34;st.beat=beat;st.turn=turn;st.act=air>0?'up':c.act;st.toss=toss/.52;st.sd=sd;{const q=sst(0,1,o);st.tuck=q*(1-q)*4}
  u.wind=2.1*sst(.5,1,o);u.grab=GR;u.grabK=sst(.62,.95,o);seat(ded,o,s0);u.update(dt,st);DRIVER.light(u.uni,sst(.3,.9,o))};
return R})();
