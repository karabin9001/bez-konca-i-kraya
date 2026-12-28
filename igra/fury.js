// Караван «Просто квас»: красные фуры в лампочках. Только новогодний выпуск.
// Встречные у 400, две попутные у 820, пара навстречу у 1350 и одна стоит на площади.
window.FURY=(()=>{
const F={convoys:[]},D0=366,STEP=31,PARK=[3925,-29.6];
let sc,T=[],decor=null,L=[],prime=0,primed=0,told=0;
const v=()=>Math.max(10,car.speed);
F.build=scene=>{sc=scene;for(let i=0;i<7;i++){const t=newCar('truck',5+i%2);scene.add(t.g);t.fury=1;t.pts=t.g.children.find(o=>o.isPoints);T.push(t);
    // отсвет: тёплая лампа над прицепом светит на снег и борта, едет вместе с фурой
    const l={x:0,y:0,z:-999,c:[1,.50,.19],i:2.2,ny:1,off:true};L.push(l);LAMPS.push(l)}
  decor=T.pop()};
// на снегу поток едет на пятую часть медленнее заданного: v — заданная, SN — поправка для расчёта встречи
const SN=()=>1-.2*WX.snow;
// список: s — где встретимся с головной фурой, dir, сколько, st: 0 ждёт, 1 едет, 2 разошлись
F.reset=s=>{for(const t of[...T,decor]){if(t.on)take(t);t.on=false;t.g.visible=false;t.keep=false;t.hn=0}told=0;
  F.convoys=NY.on?[{at:385,dir:-1,n:4,v:21,till:330},{at:780,dir:1,n:2,v:15,till:560},{at:1345,dir:-1,n:2,v:21,till:1235}].filter(c=>c.at-D0*.62>s).map(c=>({...c,st:0,t:[]})):[];
  if(!NY.on)return;const d=decor;put(d,PARK[0],PARK[1],1,0);d.park=d.keep=true;d.turn=Math.PI;rail(d,0);show(d,0);d.g.userData.lights(false);
  // шейдер и рисунки бортов собираются в первом кадре заезда, а не при появлении каравана
  if(!primed){primed=prime=1;for(const t of T.slice(0,2)){t.g.visible=true;t.g.scale.setScalar(.002);t.g.position.copy(car.pos);t.g.traverse(o=>{o.frustumCulled=false})}T[1].g.traverse(o=>{if(o.isMesh)o.onBeforeRender=()=>{prime=2}})}};
const unprime=()=>{prime=0;for(const t of T.slice(0,2)){t.g.scale.setScalar(1);if(!t.on)t.g.visible=false;t.g.traverse(o=>{o.frustumCulled=true;o.onBeforeRender=()=>{}})}};
// место свободно: ни попутных, ни встречных той же полосы, ни разбитых
const clear=(s,dir,len)=>!traffic.some(t=>!t.park&&(t.free||t.dir===dir)&&t.z>s-t.hl-24&&t.z<s+len+t.hl+24);
function launch(c){const len=(c.n-1)*STEP,s=[0,12,36,70].filter(q=>q+len<=102).map(q=>car.pos.z+D0+q).find(s=>clear(s,c.dir,len));if(!s)return false; // дальше 470 м поток машины убирает
  const f=T.filter(t=>!t.on);if(f.length<c.n)return false;
  if(prime)unprime();for(let i=0;i<c.n;i++){const t=f[i];const by=c.dir>0&&i&&DEMO.on;put(t,by?s+2:s+i*STEP,by?LANE:-c.dir*LANE,c.dir,c.dir>0?4:c.v);if(by)t.lane=LANE;t.keep=false;t.hn=0;t.turn=0;c.t.push(t)}c.st=1;return true}
// попутные ползут вдали и разгоняются, когда их догоняют (но всегда медленнее игрока): иначе к нужному месту не догнать
F.hold=ps=>{const c=F.convoys[1];return!!c&&c.st===0&&ps>140};
F.step=(dt,play)=>{if(prime===2)unprime();const U_=AUTO.fest,ps=car.pos.z;U_.nt.value=WX.nt;U_.fd.value=sc.fog.density;U_.H.value=R.domElement.height/(2*Math.tan(cam.fov*Math.PI/360));
  if(!NY.on)for(const t of[...T,decor])if(t.on)take(t);
  if(play&&!dead)for(const c of F.convoys){if(c.st===2)continue;
    if(c.st===0){const vp=v(),go=c.dir<0?ps+D0*vp/(vp+c.v*SN())>=c.at:ps+D0/(1-4/vp)>=c.at;if(!go)continue;if(ps>c.till){c.st=2;continue}if(c.dir<0&&c.at>1000&&TEACH.busy)continue;if(c.at>1000&&!roomFor(ps,vp,D0,c.v*SN(),false))continue;launch(c);continue}
    const A=c.t.filter(t=>t.on&&!t.free);if(!A.length||!A.some(t=>t.s>ps-30)){c.st=2;continue}
    if(c.dir>0){const g=Math.min(...A.map(t=>t.s-t.hl))-ps;if(g<95&&DEMO.st!==2&&!TEACH.busy)for(const t of A)t.vd=clamp((v()-7)/SN(),12,c.v)}
    for(let i=0;i<c.t.length;i++){const t=c.t[i],g=t.s-ps;if(!t.on||t.free)continue;
      if(!told&&g<170&&g>0&&msgT<=0&&!(window.FIELD&&FIELD.on&&ps<900)){told=1;say('Колонна с квасом','Везут прошлогодний, но он ещё бодрый',3)}
      if(!t.hn&&g>0&&g<(c.dir<0?62:24)){t.hn=1;if(c.dir<0||!i)sfx('horn',c.dir<0?.85-.12*i:.5)}}}
  // отсвет и мелочи: вдали колёс и стёкол не видно, их не рисуем
  for(let i=0;i<7;i++){const t=T[i]||decor,l=L[i],d=Math.abs(t.z-ps);if(t===decor&&t.on)t.g.visible=d<460;const on=t.on&&t.g.visible&&NY.on;l.off=!on;if(!on)continue;l.x=t.x;l.z=t.z;l.y=t.g.position.y+5.6;const nr=d<150;if(nr!==t.nr){t.nr=nr;for(const w of t.wheels)w.visible=nr;t.g.children[1].visible=nr}}};
F._={T,get decor(){return decor}};
return F})();
