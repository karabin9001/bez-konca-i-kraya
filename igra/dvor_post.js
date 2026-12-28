// Пост у моста и завязка дворов: ДПС закрыла мост, парни на шестёрках зовут за собой, на выезде поста уже нет. window.DVB
// Состояния st: off вне истории; block мост перекрыт; chase пост сорвался и едет; open дорога на мост свободна.
// Дворы даёт dvor.js (DVOR), шестёрок dvor_shest.js (DVS), погоню dvor_dps.js (DVD). Нет соседа: история идёт без него, пост всё равно уезжает.
window.DVB=(()=>{
const B={st:'off',story:false,talk:false,lead:false,hold:false,mode:false,t:0,log:[],n:{hit:0}},P=window.DVP,cl=clamp,hyp=Math.hypot,nrm=a=>Math.atan2(Math.sin(a),Math.cos(a));
if(!P){B.step=B.reset=()=>{};return B}
// LN: где бровка поперёк выезда, CS: ряд машин за ней. Мигалки зажигаем за полсотни метров до площади, за последней нотой
const LN=4016,CS=4021,SEE=3836,TXT=3.3,WAIT=90,V3_=THREE.Vector3;
const NO=['Тут закрыто. Но во дворах я никого не вижу','Мост отдыхает. Он ещё не работал, но уже отдыхает','Сугроб казённый, верните форму','Дальше начальство. Оно тоже дальше не едет','Объезда нет. Есть дворы, но я этого не говорил'];
let G=null,Gp=null,cop=null,an={mode:'stand',t:0},cars=[],cones=[],one=null,bat=null,trk=null,wall=null,brd=null,bk=0,bv=0,glow=null,shaft=null,halo=null,run=-1,path=null,T=0,t1=0,goT=0,said=0,noT=0,noN=0,seen=0,rel=0,remT=0,ret=0,sq=1,horn=0,sir=0,was=false,left=0,copU=0,guestT=0;
const ev=(k,a)=>{B.log.push([+T.toFixed(2),k,a??'',+car.pos.z.toFixed(0)]);if(B.log.length>200)B.log.shift()};
const edge=s=>window.SQ&&SQ._&&SQ._.edge?SQ._.edge(s):14,at=(o,s,u,dy=0)=>o.position.set(cx(s)+u,base(s,u)+dy,s);

// ---------- дорога, по которой пост уходит во дворы: из-за бровки, между столбиками ворот и дальше по кольцу
const I0=P.main.findIndex(o=>o.q>21),way=[...[[63,6],[53,9],[46,13],[42,18]].map(([p,q])=>P.W(p,q)),...P.main.slice(I0,I0+175)];
// машина едет за точкой впереди: разгон, предел поворота, перед крутым сбрасывает
function drive(c,dt){const t=c.t;while(c.i<way.length-1&&hyp(way[c.i].x-t.x,way[c.i].z-t.z)<4.5)c.i++;const o=way[c.i],e=nrm(Math.atan2(o.x-t.x,o.z-t.z)-t.yaw);
  let v=Math.abs(e)>.9?3.6:Math.abs(e)>.35?7.5:13;const p=car.pos,dx=p.x-t.x,dz=p.z-t.z,d=hyp(dx,dz),f=(dx*Math.sin(t.yaw)+dz*Math.cos(t.yaw))/(d||1);/* Кочка поперёк дороги: тормозит, а не таранит */if(d<11&&f>.6)v=d<6?0:3;
  for(const q of cars)if(q!==c&&q.on&&q.i>c.i-3){const a=q.t.x-t.x,b=q.t.z-t.z,l=hyp(a,b);if(l<7&&(a*Math.sin(t.yaw)+b*Math.cos(t.yaw))>l*.5)v=Math.min(v,2)}
  t.v+=cl(v-t.v,-11*dt,5.5*dt);t.w=cl(e*2.6,-1,1)*Math.min(1.9,.35+t.v*.33);t.yaw+=t.w*dt;const h=t.yaw-t.w*.10;t.vx=Math.sin(h)*t.v;t.vz=Math.cos(h)*t.v;t.x+=t.vx*dt;t.z+=t.vz*dt;t.s=t.z;t.u=t.x-cx(t.z);return e}
function park(c){const t=c.t;Object.assign(t,{s:CS+c.ds,z:CS+c.ds,u:c.u0,x:cx(CS+c.ds)+c.u0,yaw:roadYaw(CS)+c.y0,v:0,vx:0,vz:0,w:0,kick:0,free:false,park:true,keep:true,path:null,dir:1});t.y0=t.yaw;c.i=0;c.on=true;c.go=0;t.on=true;t.g.visible=true;show(t,0)}

// ---------- постройка
function build(sc){G=new THREE.Group();G.visible=false;sc.add(G);Gp=new THREE.Group();G.add(Gp);
  for(const[u,ds,y]of[[6.2,0,1.78],[-6.2,.3,1.40]]/* по бокам: ровно посередине их закрывала бы крыша Кочки */){const t=newCar('dps',1);t.m=2600;sc.add(t.g);t.g.userData.lights&&t.g.userData.lights(true);cars.push({t,u0:u,ds,y0:y,i:0,on:false,go:0})}
  cop=SCULPT.cop();cop.traverse(m=>{m.castShadow=false})/* два десятка мелких деталей: в тени не различить, а считать их дорого */;cop.scale.setScalar(1.12);sc.add(cop);cop.visible=false;
  // бровка: грейдер провёл и уехал. Низкий вал от сугроба до сугроба
  {const N=46,W=[[-1.5,-.12],[-.9,.24],[-.2,.62],[.5,.66],[1.1,.28],[1.7,-.14]],g=new THREE.PlaneGeometry(1,1,5,N),p=g.attributes.position.array,E=edge(LN)+.4;for(let j=0,k=0;j<=N;j++){const u=lerp(-E,E,j/N),h=.72+.6*noise(u*.7,5)-.22*Math.exp(-u*u*.05);for(let i=0;i<=5;i++,k+=3){const s=LN+W[i][0]+.3*noise(u*.6,i),y=W[i][1];p[k]=cx(s)+u;p[k+1]=base(s,u)+(y>0?y*h:y);p[k+2]=s}}
   g.computeVertexNormals();if(g.attributes.normal.array[1]<0){const x=g.index.array;for(let i=0;i<x.length;i+=3){const t=x[i];x[i]=x[i+1];x[i+1]=t}g.computeVertexNormals()}wall=new THREE.Mesh(g,std({color:0xe4eaf1,roughness:.95,snow:.4}));wall.receiveShadow=wall.castShadow=true;wall.frustumCulled=false;Gp.add(wall)}
  // щит на двух палках: выше крыши Кочки, читается с середины площади. Машина поста, уезжая, роняет его
  {const t=canvasTex(1024,320,(c,w,h)=>{c.fillStyle='#e9e4d6';c.fillRect(0,0,w,h);c.save();c.beginPath();c.rect(0,0,w,44);c.rect(0,h-44,w,44);c.clip();c.fillStyle='#c4161c';for(let i=-2;i<14;i++){c.beginPath();c.moveTo(i*90,0);c.lineTo(i*90+45,0);c.lineTo(i*90+45+h,h);c.lineTo(i*90+h,h);c.fill()}c.restore();c.fillStyle='#17130c';c.textAlign='center';c.textBaseline='middle';c.font='800 128px "Sofia Sans Extra Condensed","Arial Narrow",Arial,sans-serif';c.fillText('МОСТ ЗАКРЫТ',w/2,122);c.font='800 74px "Sofia Sans Extra Condensed","Arial Narrow",Arial,sans-serif';c.fillText('начальство смотрит, достроили ли',w/2,226,w-60)});
   brd=new THREE.Group();const m=new THREE.Mesh(new THREE.PlaneGeometry(7.4,2.31).rotateY(Math.PI).translate(0,4.3,-.07),std({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.5,roughness:.6,snow:.1})),k=new THREE.Mesh(merge([new THREE.BoxGeometry(7.5,2.4,.08).translate(0,4.3,0),...[-2.9,2.9].map(x=>new THREE.BoxGeometry(.14,5.5,.14).translate(x,2.7,.1))]),std({color:0x4a3a28,roughness:.9}));k.castShadow=true;brd.add(m,k);Gp.add(brd)}
  const cone=par=>{const g=PROPS.cone();g.scale.setScalar(1.5);par.add(g);const o={g,x:0,y:0,z:0,vx:0,vy:0,vz:0,r:0,w:0,fly:0};return o};
  for(const u of[-9.5,-6.6,-3.7,-1.2,1.2,3.7,6.6,9.5]){const o=cone(Gp);o.s0=LN-2.6+.35*noise(u,2);o.u0=u;cones.push(o)}
  one=cone(G);one.s0=4013;one.u0=2.3;
  {const L=[];for(let i=0;i<6;i++)L.push(new THREE.CylinderGeometry(.05,.05,.17,10).translate(0,.17*i,0));const mk=(k,c)=>new THREE.Mesh(merge(L.filter((_,i)=>i%2===k)),std({color:c,roughness:.5,snow:0,emissive:c,emissiveIntensity:.25}));bat=new THREE.Group();bat.add(mk(0,0xf2f2ee),mk(1,0x17181a));bat.rotation.set(Math.PI/2-.04,.0,.7);G.add(bat)}
  // следы шин: тем же ходом, каким машины потом уедут
  {const A=[],I=[];for(const c of cars){park(c);const t=c.t,L=[];for(let k=0;k<60*5.2;k++){drive({t,i:c.i},1/60);while(c.i<way.length-1&&hyp(way[c.i].x-t.x,way[c.i].z-t.z)<4.5)c.i++;if(k%3===0)L.push([t.x,t.z,t.yaw])}
    for(const sd of[-.68,.68])for(let i=0;i<L.length;i++){const[x,z,y]=L[i],cs=Math.cos(y),sn=Math.sin(y),n=A.length/3;for(const e of[-.13,.13]){const X=x+cs*(sd+e),Z=z-sn*(sd+e);A.push(X,Math.max(base(Z,X-cx(Z)),window.DVOR&&DVOR.top?DVOR.top(X,Z):-1e9)+.05/* поверх рыхлого края, иначе след рвался */,Z)}if(i)I.push(n-2,n,n-1,n-1,n,n+1)}c.on=t.on=false;t.g.visible=false}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(A,3));g.setIndex(I);trk=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0x0b0d11,transparent:true,opacity:.5,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5}));trk.frustumCulled=false;trk.renderOrder=1;G.add(trk)}
  // зарево мигалок: видно издалека сквозь снег, без новых ламп
  {const t=canvasTex(128,128,(c,w)=>{const g=c.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);g.addColorStop(0,'#fff');g.addColorStop(.12,'#aaa');g.addColorStop(.4,'#2c2c2c');g.addColorStop(1,'#000');c.fillStyle=g;c.fillRect(0,0,w,w)}),m=()=>new THREE.MeshBasicMaterial({map:t,color:0xffffff,transparent:true,depthWrite:false,fog:false,toneMapped:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
   const q=()=>cars.map(()=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(1,1),m());o.renderOrder=6;o.frustumCulled=false;G.add(o);return o});glow=q();shaft=q();
   halo=new THREE.Mesh(new THREE.PlaneGeometry(1,1,16,10),m());const p=halo.geometry.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)*34,s=LN-1+p.getY(i)*30;p.setXYZ(i,cx(s)+u,base(s,u)+.09,s)}halo.material.polygonOffset=true;halo.material.polygonOffsetFactor=-6;halo.renderOrder=2;halo.frustumCulled=false;G.add(halo)}
  {const b=document.getElementById('dvp');if(b)b.onclick=()=>B.start()}hooks()}
const cone0=o=>{o.x=cx(o.s0)+o.u0;o.z=o.s0;o.y=base(o.s0,o.u0);o.vx=o.vy=o.vz=o.r=o.w=0;o.fly=0;o.g.position.set(o.x,o.y,o.z);o.g.rotation.set(0,o.u0,0)};

// ---------- состояния
function traf(b){for(const c of cars){const i=traffic.indexOf(c.t);if(b){if(i<0)traffic.push(c.t)}else if(i>=0)traffic.splice(i,1)}}
function hide(){traf(false);for(const c of cars){c.on=c.t.on=false;c.t.g.visible=false}cop.visible=false;guestT=0;Gp.visible=one.g.visible=bat.visible=trk.visible=halo.visible=false;for(const g of[...glow,...shaft])g.visible=false}
// тихо: первые секунды истории без посторонних подсказок и шуток
Object.defineProperty(B,'quiet',{get:()=>B.story&&(B.st==='block'||B.st==='chase'&&(T-rel<14||window.DVD&&/wake|chase|stuck/.test(DVD.st)))});
Object.defineProperty(B,'since',{get:()=>B.st==='chase'?T-rel:0});
const KEEP=/^(Мост |Парни на шест|Шестёрки во дворах|ДПС|Штраф|Оторвался|Перекрыли|Проскочил|Инспектор|Снова на полосе|Застрял|Легла отдохнуть|Дрифт: )/;
B.reset=()=>{if(!G)return;hide();G.visible=false;B.st='off';B.story=B.talk=B.lead=B.hold=false;T=t1=goT=said=noT=noN=seen=rel=remT=ret=horn=left=0;was=false;copU=0;B.t=0;B.n.hit=0;B.log.length=0;if(sir){sir=0;RADIO.setSiren(0,1)}};
const on_=()=>NY.on&&!SQ.free&&!(window.DVOR&&DVOR.mode);
function block(){B.st='block';B.story=B.talk=B.hold=true;T=0;for(const c of cars)park(c);traf(true);G.visible=Gp.visible=halo.visible=true;wall.visible=true;wall.scale.set(1,1,1);wall.position.y=0;sq=1;bk=bv=0;brd.visible=true;at(brd,LN+1.2,0,-.05);brd.rotation.set(0,roadYaw(LN),0);cones.forEach(cone0);an.mode='wave';an.t=0;copU=2.5;cop.visible=true;at(cop,LN+2.1,2.5);
  if(window.DVOR)DVOR.open=true;/* ворота во дворы открываются сразу, пока их не видно */
  {const t=window.SQ&&SQ._.cars[0];/* стояла ровно в воротах, через которые возвращаются */if(t&&t.on&&t.park&&t.z<3900){t.s=3911;rail(t,0);show(t,0)}}
  driftTold=driftSaid=1;ev('мигалки')}
// парни зовут: фары, сигнал, колонна срывается
function call(){goT=T;said=2;say('Парни на шестёрках','Давай за нами! Налево, во дворы',3.4);RADIO.say('Давай за нами! Налево, во дворы!','par');horn=1.5;for(let i=0;i<3;i++)setTimeout(()=>state==='play'&&beep(.045),[0,210,420][i]);if(window.DVS&&DVS.go)DVS.go();B.lead=true;remT=T+12;ev('за нами')}
const beep=g=>{DEMO._.tone(415,412,.13,g,1300,'square');DEMO._.tone(523,519,.13,g*.7,1300,'square')};
// пост снимается: why = во дворы (игрок уехал за шестёрками), зов (праздник кончился), время (никто никуда не едет)
function leave(why){if(B.st!=='block')return;B.st='chase';rel=T;B.talk=false;traf(false);an.mode='angry';an.t=0;trk.visible=true;trk.material.opacity=0;for(const[i,c]of cars.entries()){c.go=T+(why==='во дворы'?.15:.35)+(1-i)*.8/* первой идёт правая: сносит бровку и щит */;c.t.park=false}sfx('whistle',near_(60));ev('пост сорвался',why);RADIO.say(why==='во дворы'?'По машинам! Мост никуда не денется, его нет!':'Шестёрки уходят! За ними!','insp');
  if(why!=='во дворы'){MSG.note('Инспектор','Шестёрки уходят! За ними!');ret=T+3.2}}
const near_=k=>cl(1.15-hyp(car.pos.x-cx(LN),car.pos.z-LN)/k,.12,1);
// инспектор вышел выписать штраф: зовёт dvor_dps.js, когда машина встала перед Кочкой
const gan={mode:'wave',t:0};B.guest=(x,z)=>{if(!G||B.st==='block'||Gp.visible&&cop.visible)return;cop.position.set(x,height(x,z),z);cop.visible=true;gan.t=0;guestT=5.2};
// дорога свободна: остались конус, палочка и следы
function open(quiet){B.st='open';B.lead=B.talk=B.hold=false;hide();B.story=true;G.visible=true;if(sir){sir=0;RADIO.setSiren(0,1)}if(window.DVOR)DVOR.open=true;
  {const keep=inCam(cx(LN),LN)&&car.pos.z<LN&&hyp(car.pos.x-cx(LN),car.pos.z-LN)<150;if(keep){Gp.visible=true;cop.visible=wall.visible=false;brd.visible=true}else{cone0(one);one.g.visible=true}}bat.visible=trk.visible=true;trk.material.opacity=.3;at(bat,4011.4,1.3,.06);ev('мост открыт',quiet?'тихо':'');if(window.DVS&&DVS.bye&&DVS.st==='go')DVS.bye();if(quiet)return;
  say('Мост открыт','Поста нет. Остались конус и палочка',2.4);RADIO.say('Мост открыт! Остались конус и палочка!','par');sfx('jingle',.6);for(let i=0;i<2;i++)setTimeout(()=>state==='play'&&beep(.03),900+i*230);
  if(window.DVD&&/wake|chase|stuck/.test(DVD.st)&&DVD._&&DVD._.away)DVD._.away('hid');ret=T+2.6}

// ---------- бровка держит мягко, как сугроб площади, только глубже и на любой высоте
function hold_(dt){if(B.st!=='block')return;const c=car;if(c.pos.z<LN-4||c.pos.z>LN+9||Math.abs(ps_u())>16)return;const cs=Math.cos(c.yaw),sn=Math.sin(c.yaw);let d=0,bx=0,bz=0;
  for(const[x,z]of RIM){const X=x*cs+z*sn,Z=-x*sn+z*cs,e=c.pos.z+Z-(LN-1.1);if(e>d){d=e;bx=X;bz=Z}}if(d<=0)return;stuckT=0;/* это не яма: «включи блокировку» тут ни к чему */
  const vn=-(c.v.z-c.w.y*bx),J=Math.min(d,2.4)*46*dt*cl(1-vn/1.6,0,1)+(vn<0?-vn*Math.min(1,dt*(5+9*d)):0);c.v.z-=J;c.v.x*=1-Math.min(.03,d*.015);c.w.y+=cl(bx*J*.4,-.1,.1);if(d>2.6)c.pos.z-=Math.min(.12,(d-2.6)*.5);
  if(vn<-1.2&&RND()<dt*60)for(let i=0;i<3;i++)emit(c.pos.x+bx,c.pos.y-.1+RND()*.4,c.pos.z+bz,c.v.x*.4+(RND()-.5)*3,1.5+RND()*3,-1-RND()*3,.82,.87,.94,.6,.18+RND()*.2,1,6,1);
  if(vn<-2.5&&T-noT>.6)sfx('bump',.45);
  if(T-noT>4.5){noT=T;B.n.hit++;an.mode='angry';an.t=0;{const i=noN++%NO.length;MSG.note('Инспектор',NO[i]);if(!B.talk)RADIO.say(NO[i]+'.','insp')}sfx('whistle',.5);ev('упёрся',Math.round(Math.max(0,-vn)*10)/10)}}
const tap=(o,X,Z,y,vx,vz)=>{const dx=o.x-X,dz=o.z-Z,v=hyp(vx,vz);if(dx*dx+dz*dz>9||o.fly||v<.4)return;const cs=Math.cos(y),sn=Math.sin(y);if(Math.abs(dx*cs-dz*sn)>1.1||Math.abs(dx*sn+dz*cs)>2.15)return;o.fly=1;o.vx=vx*1.05+(RND()-.5)*2;o.vz=vz*1.05+(RND()-.5)*2;o.vy=1.2+v*.16;o.w=3+RND()*5;sfx('bump',.25)};
function cones_(dt){for(const o of Gp.visible?cones:[one]){if(!o.g.visible)continue;if(!o.fly){tap(o,car.pos.x,car.pos.z,car.yaw,car.v.x,car.v.z);if(B.st==='chase')for(const c of cars)c.on&&tap(o,c.t.x,c.t.z,c.t.yaw,c.t.vx,c.t.vz)}
   if(o.fly===1){o.vy-=9.8*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;o.r=Math.min(1.45,o.r+o.w*dt);const g=base(o.z,o.x-cx(o.z))+.12;if(o.y<g){o.y=g;o.vy=Math.abs(o.vy)>1?-o.vy*.3:0;o.vx*=.7;o.vz*=.7;if(hyp(o.vx,o.vz)<.3)o.fly=2}o.g.position.set(o.x,o.y,o.z);o.g.rotation.x=o.r}}}
// бровку машины сносят сами
function smash(){sq=.99;sfx('squish',.5*near_(60));for(let i=0;i<70;i++){const u=(RND()-.5)*12;emit(cx(LN)+u,base(LN,u)+RND()*.7,LN,(RND()-.5)*5,1.5+RND()*4,-1-RND()*4,.84,.89,.96,.8,.12+RND()*.22,1.2,7,.7)}}

// ---------- шаг
const inCam=(x,z,_=new V3_())=>{_.set(x,height(x,z)+1,z).project(cam);return _.z<1&&Math.abs(_.x)<1.1&&Math.abs(_.y)<1.2};
const yard=()=>window.DVOR?DVOR.on:P.L(car.pos.x,car.pos.z).q>26;
B.step=(dt,play)=>{if(!G)return;if(run!==NY.run){run=NY.run;B.reset()}const z=car.pos.z;if(guestT>0){guestT-=dt;gan.t+=dt;cop.rotation.y=Math.atan2(car.pos.x-cop.position.x,z-cop.position.z);cop.userData.update(dt,gan);if(guestT<=0||hyp(cop.position.x-car.pos.x,cop.position.z-z)>16){guestT=0;cop.visible=false}}
  if(state==='menu'||!on_()){if(B.st!=='off')B.reset();return}
  if(play)T+=dt;B.t=T;
  if(B.st==='off'){if(!play||dead)return;if((z>LN-2&&z<TRA||z>SEE&&z<LN&&(TRIAL.called||PARTY.st===4)/* Дед уже позвал: закрывать мост поздно */)&&DEMO.st===3){/* продолжили от моста: поста здесь уже не было */open(1);return}if(z>SEE&&z<LN-6&&(DEMO.st===3||NOTES.on||B.mode||!DEMO.on))block();else return}
  if(B.st==='open'&&z>TRA+20){G.visible=false;return}
  const y=yard();
  if(play&&!dead){
   // слова: сперва мост, следом парни. Между первой мигалкой и «за нами» меньше шести секунд
   if(B.st==='block'){
    if(!said&&!NOTES.on&&T>.25||!said&&T>2.6){said=1;t1=T;say('Мост закрыт','Начальство смотрит, достроили ли',TXT);RADIO.say('Мост закрыт! Начальство смотрит, достроили ли!','inspm');sfx('whistle',.6*near_(170)+.15);ev('мост закрыт')}
    if(said===1&&(T-t1>TXT||T>5.9))call();
    if(goT){if(T-goT>3.6)B.talk=false;if(T>remT){B.lead=!B.lead;if(B.lead){remT=T+9;if(msgT<=0)say('Шестёрки во дворах','Сворачивай налево, под огни',2.6)}else remT=T+16}}
    if(y){leave('во дворы')}else if(goT&&T-goT>WAIT)leave('время')}
   if(y)left=1;
   if(B.st==='chase'){B.lead=false;
    // во дворах праздник не кончается: досидеть круг дадут всегда
    if(y&&PARTY.on&&PARTY.st===1&&!PARTY.free)PARTY.t=Math.max(PARTY.t,12);
    const gone=cars.every(c=>!c.on);if(left){if(!y&&was&&T-rel>1)ret=-1;if(ret<0&&!y&&(gone||T-rel>7)){open();}}else if(gone&&T>ret||T-rel>9)open(TRIAL.called)}
   // праздник отыграл своё, Дед зовёт через мост
   if(B.st==='open'&&ret>0&&!TRIAL.called&&PARTY.st<3&&!y&&(T>ret||z>3985)){ret=0;if(PARTY.on)PARTY.t=Math.min(PARTY.t,.01);else{PARTY.st=4;TRIAL.go()}ev('Дед зовёт')}
   hold_(dt)}
  was=y;an.t+=dt;
  // машины поста
  for(const c of cars){const t=c.t;t.kick=0;if(!c.on)continue;if(B.st==='block'){t.free=false;t.vx=t.vz=t.w=0;continue}
   if(B.st==='chase'&&T>c.go){if(sq===1&&t.z<LN+3)smash();drive(c,dt);t.rot+=t.v*dt/t.wr;show(t,0);t.g.rotation.z=cl(t.w*t.v*.006,-.07,.07);const u=t.g.userData;u.steer&&u.steer(cl(t.w*.5,-.5,.5));if(t.v>2&&RND()<dt*40)emit(t.x-Math.sin(t.yaw)*1.6,t.g.position.y+.2,t.z-Math.cos(t.yaw)*1.6,(RND()-.5)*3,1.5+RND()*2,(RND()-.5)*3,.84,.89,.96,.6,.14+RND()*.18,1,5,1.1);
    const d=hyp(t.x-car.pos.x,t.z-car.pos.z),far=t.u>28&&(!inCam(t.x,t.z)||d>70||window.DVOR&&DVOR.hits&&DVOR.hits(cam.position.x,cam.position.z,t.x,t.z)),dvd=window.DVD&&/chase|stuck/.test(DVD.st)&&!inCam(t.x,t.z);if(d>14&&far||dvd||c.i>=way.length-2){c.on=t.on=false;t.g.visible=false;ev('машина скрылась',c.i)}}
   if(c.on&&Math.abs(t.z-z)<22&&!car.traf.includes(t))car.traf.push(t)}
  if(sq<1&&sq>0){sq=Math.max(0,sq-dt*2.2);wall.scale.y=1;wall.position.y=-(1-sq)*.95;if(!sq)wall.visible=false}
  if(B.st==='chase'&&sq<1&&bk<1.5){bv+=dt*(1.2+3.4*bk);bk+=bv*dt;if(bk>=1.5){bk=1.5;sfx('bump',.6*near_(70))}brd.rotation.x=bk}
  // инспектор: машет, ругается, прыгает в машину
  if(Gp.visible&&cop.visible&&!guestT){if(B.st==='block'){if(an.mode==='angry'&&T-noT>2.4){an.mode='wave';an.t=0}else if(an.mode==='wave'&&noT&&z<LN-40)noT=0;const g=LN-z;copU+=(cl(ps_u()*.5,-2,2)*(g<30?1:0)+2.5-copU)*Math.min(1,dt*1.5);at(cop,LN+(g<7?2.9:2.1),copU)}
   else{an.mode='run';const t=cars[0].t,k=T-rel,s=lerp(LN+2.1,CS-1.1,sst(0,.8,k)),u=lerp(copU,4.6,sst(0,.8,k));at(cop,s,u);if(k>.85)cop.visible=false}
   cop.rotation.y=B.st==='block'?Math.atan2(car.pos.x-cop.position.x,z-cop.position.z):0;if(Math.abs(z-LN)<230)cop.userData.update(dt,an)}
  if(B.st==='chase'&&Gp.visible&&!inCam(cx(LN),LN)&&y){/* пока никто не видит, убрали и конусы */Gp.visible=false}
  if(B.st==='chase')trk.material.opacity=.3*sst(.5,3.5,T-rel);cones_(dt);
  /* вблизи щит притухает: поверх него ложатся подписи, на телефоне особенно */if(B.st==='block'){const m=brd.children[0].material,k=sst(8,42,LN-z);m.emissiveIntensity=.04+.46*k;m.color.setScalar(.42+.58*k)}
  // мигалки, зарево, сирена
  const tt=U.t.value;let lit=0;cars.forEach((c,i)=>{const g=glow[i],h=shaft[i],t=c.t;g.visible=h.visible=c.on;if(!c.on)return;const p=(tt*2.1+i*.23)%1,f=(p*8|0)%2===0,r=p<.5;t.g.userData.siren(true,tt+i*.11);const d=hyp(cam.position.x-t.x,cam.position.z-t.z),k=(f?1:.18)*(calm?.55:1)*(1+2.4*sst(45,130,d));g.position.set(t.x,t.g.position.y+(t.g.userData.bcy||1.75),t.z);g.quaternion.copy(cam.quaternion);g.position.y+=d*.012;g.scale.setScalar(cl(1.5+d*.1,2.4,21));/* столб света над машиной: мигалку видно над крышей Кочки за двести метров */h.position.set(t.x,t.g.position.y+1.5,t.z);h.rotation.set(0,Math.atan2(cam.position.x-t.x,cam.position.z-t.z),0);h.scale.set(cl(1+d*.06,2,11),52,1);const q=sst(25,90,d);if(r){g.material.color.setRGB(2.2*k,.08*k,.05*k);h.material.color.setRGB(1.1*k*q,.03*k*q,.03*k*q)}else{g.material.color.setRGB(.08*k,.26*k,2.6*k);h.material.color.setRGB(.03*k*q,.12*k*q,1.5*k*q)}if(!i)lit=(r?1:-1)*(f?1:.18)*(calm?.55:1)});
  halo.visible=cars[0].on&&B.st==='block';if(halo.visible){const k=Math.abs(lit)*.34;if(lit>0)halo.material.color.setRGB(k,.02*k,.02*k);else halo.material.color.setRGB(.03*k,.10*k,1.1*k)}
  {const on=play&&B.st==='chase'&&cars.some(c=>c.on)&&!(window.DVD&&DVD.st!=='off');if(on){const d=Math.min(...cars.filter(c=>c.on).map(c=>hyp(c.t.x-car.pos.x,c.t.z-car.pos.z)));sir=1;RADIO.setSiren(cl(1-d/100,.05,1)*.45,1)}else if(sir){sir=0;if(!(window.DVD&&DVD.st!=='off'))RADIO.setSiren(0,1)}}
  // парни моргают фарами
  if(horn>0){horn-=dt;const b=horn>0&&(horn*5|0)%2===0;for(const t of[...(window.SQ&&SQ._.cars||[]),...DRF.snake])if(t.on)t.g.userData.lights&&t.g.userData.lights(horn<=0||b)}
  B.hold=B.st!=='open'||!!window.DVS};

// ---------- подключение
// крошечный кадр с постом при первом старте: шейдеры собираются здесь, а не на подъезде к площади
let warm=0;function heat(){warm=1;const X=new THREE.WebGLRenderTarget(16,16,{type:THREE.HalfFloatType}),A=[G,cop,...cars.map(c=>c.t.g)],su=R.shadowMap.autoUpdate,L=[];for(const a of A)a.traverse(o=>{L.push([o,o.visible,o.frustumCulled]);o.frustumCulled=false;if(o===a||o.parent===G||o.parent===Gp)o.visible=true});R.shadowMap.autoUpdate=false;R.setRenderTarget(X);R.render(scene,cam);R.setRenderTarget(null);R.shadowMap.autoUpdate=su;for(const[o,v,f]of L){o.visible=v;o.frustumCulled=f}X.dispose()}
let want=0;B.start=()=>{want=1;begin(3760)};
function hooks(){const m0=MSG.say,n0=MSG.note;MSG.say=(a,...z)=>B.quiet&&!KEEP.test(a)?void 0:m0(a,...z);MSG.note=(a,...z)=>B.quiet&&!KEEP.test(a)?void 0:n0(a,...z);
  for(const p of STORY.PTS)if(p.id==='party'){const f=p.if;p.if=()=>!(B.story&&B.st!=='open')&&(!f||f())}else if(p.id==='hleb'){const f=p.if;p.if=()=>!B.quiet&&(!f||f())}/* хоровод тут ни при чём, про хлеб вспомнит, когда станет тише */
  const b0=begin,go=TRIAL.go,l0=SQ.line,e0=RADIO.event;
  // кнопка полного меню: сразу к последним метрам перед площадью, с постом и по-настоящему, а не вольное катание
  begin=(s=8,cp=null)=>{let w=want||s===3896&&B.mode;if(!w&&B.mode&&s===8&&!cp&&state==='end'){w=1;s=3760}/* «Ещё раз» после гибели возвращает к посту, а не к началу дороги */want=0;B.mode=false;b0(s,cp);if(!warm)heat();if(!w)return;B.mode=true;SQ.free=PARTY.free=false;PARTY.reset();if(window.DVOR)DVOR.mode=false;MSG.clear();placeCar(SEE-14);const c=car,y=roadYaw(c.pos.z);c.v.set(Math.sin(y)*15,0,Math.cos(y)*15);for(const q of c.wheels)q.w=15/WR;camA=null};
  // Дед зовёт к мосту, а пост ещё стоит: снимается сам
  TRIAL.go=()=>{const r=go();if(r){if(B.st==='block')leave('зов');ret=0}return r};
  // строка под счётом: куда ехать
  SQ.line=()=>{if(B.st!=='block'||!goT||yard())return l0();return'За шестёрками, налево, под огни'/* сторону показывают сами шестёрки, огни над проёмом и метка у края экрана */};
  // пока говорят про мост, ведущий молчит
  RADIO.event=(k,...a)=>B.talk&&/^(party|drift|plaza)$/.test(k)?false:e0(k,...a)}
{const b=POLE.build,p=POLE.step;POLE.build=async s=>{await b(s);window.ZAST&&await ZAST.mig();build(s)};POLE.step=(dt,play)=>{p(dt,play);B.step(dt,play)}}
B.cars=cars;B._={get said(){return said},cars,cones,way,leave,open,call,get G(){return G},get cop(){return cop},get one(){return one},LN,CS};
return B})();
