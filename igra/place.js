// Что где стоит вдоль дороги: остановка, дачи, пост, рынок, знаки, столбы, люди.
const folk=[],NYPOST=new Map(),NYTOPS=[]; // столбы и провода, на которых зимой висят гирлянды
async function buildPlace(scene){const P=PROPS,H=Math.PI/2;let q=33;const r=()=>{q=(q*16807)%2147483647;return q/2147483647};
  window.ZAST&&await ZAST.mig();// предмет лицом назад (к водителю); turn=1 — лицом к дороге
  const at=(g,s,u,o={})=>{const sd=Math.sign(u)||1;g.position.set(cx(s)+u,base(s,u)+(o.y||0),s);g.rotation.y=roadYaw(s)+(o.turn?sd*H:0)+(o.ry||0);const c=chunkAt(s);c.group.add(g);(c.props=c.props||[]).push(g);g.far=o.far||340;g.updateMatrixWorld(true);if(o.solid){const n=o.solid.length?o.solid:[[0,0,o.solid]];for(const[x,z,rr]of n){const v=new V3(x,0,z).applyMatrix4(g.matrixWorld);solids.push({x:v.x,z:v.z,r:rr,k:'post'})}}return g};
  const wall=(a,b,sd,u)=>WALLS.push([a,b,sd,u]);wall(S0,S1,1,58);wall(S0,S1,-1,58);
  const post=.09,lamp_=(s,u,turn)=>{const g=at(P.pole('lamp'),s,u,{turn,solid:.12,far:420}),l=g.userData.light.clone().applyMatrix4(g.matrixWorld);const L={x:l.x,y:l.y,z:l.z};LAMPS.push(L);NYPOST.set(L,g.position)};
  window.ZAST&&await ZAST.mig();// знаки: по правой обочине
  const sign=(s,...a)=>at(P.sign(...a),s,-8.3,{ry:-.06,solid:post,far:230});
  sign(60,'dirs',['Балашиха',8],['Владимир',160],['Владивосток',9100]);sign(130,'townEnd','Москва');sign(505,'rough','Ямы 9 км');sign(400,'animals','Собаки');sign(962,'town','Старые Грядки');sign(1392,'townEnd','Старые Грядки');sign(1318,'speed',60);sign(1366,'dirs',['Овощебаза',1]);sign(1425,'stop');sign(1586,'dirs',['Нижний Новгород',385],['Владивосток',9040]);sign(2050,'rough','До Владивостока');sign(3510,'town','Большие Обочины');sign(3868,'town','улица Боковая');sign(4058,'townEnd','Большие Обочины');sign(4080,'animals','Опять собаки');sign(4210,'dirs',['Владимирская обл.',18],['Владивосток',8985]);
  for(let i=1;i<8;i++)at(P.sign('km',15*i),i===5?3264:i*400+20,-7.7,{solid:post,far:150});
  window.ZAST&&await ZAST.mig();// щиты
  [[205,1,0],[752,-1,1],[1130,1,2],[1628,-1,3],[1930,1,4],[3460,-1,5],[4072,1,0],[4150,-1,1]].forEach(([s,sd,i])=>at(P.billboard(i),s,sd*(sd<0?15.5:16.5),{ry:sd*.16,solid:.25,far:460}));
  window.ZAST&&await ZAST.mig();// окраина: панельки и гаражи
  [[-60,78,9,3],[20,-92,16,1],[70,120,16,2],[120,-70,9,4],[190,95,9,3],[250,-128,16,2],[330,150,16,1],[-20,-150,9,4]].forEach(([s,u,f,n],i)=>at(P.panelBlock(f,n,i%3),s,u,{turn:1,ry:(i%3-1)*.14,far:900,y:-.4}));
  const gs=[[-7.6,0,.9],[7.6,0,.9]];for(let x=-7.6;x<=7.7;x+=1.52)gs.push([x,2.1,.9],[x,-2.1,.9]);
  const gar=(s,u)=>at(P.garages(5,s|0),s,u,{turn:1,solid:gs});
  for(let i=-2;i<=2;i++)at(P.jersey(),-113.4,i*2.5,{far:200});gar(60,26);gar(150,-27);
  window.ZAST&&await ZAST.mig();// остановка в карманe
  at(P.busStop(),640,-12.6,{turn:1,solid:[[-3.2,0,.5],[3.2,0,.5],[0,1.2,1]]});
  window.ZAST&&await ZAST.mig();// дачи с заборами
  const fk=['picket','metal','slate'];let k=0;
  for(const sd of[1,-1])for(let s=930;s<1375;){window.ZAST&&await ZAST.mig();const w=23+r()*6,mid=s+w/2,uF=15.2;IZBA.settle(at(IZBA.make(k,sd),mid+(r()-.5)*4,sd*(25+r()*4),{turn:1,ry:(r()-.5)*.12,far:420}));
    const kind=fk[(r()*3)|0];fence(s,s+w-1.2,sd,uF,kind,mid);const it=['woodpile','greenhouse','tank','outhouse','well'][k%5];if(P[it])at(P[it](),s+w*.18,sd*(21+r()*3),{turn:1,ry:(r()-.5)*.5,far:160});k++;s+=w}
  function fence(a,b,sd,u,kind,gate){const F=P.fence(kind),L=2.5,n=Math.floor((b-a)/L),m=new Map();for(let i=0;i<n;i++){const s=a+(i+.5)*L;if(Math.abs(s-gate-7)<2.2)continue;const x=cx(s)+sd*u,y=base(s,sd*u)-.03,c=chunkAt(s);(m.get(c)||m.set(c,[]).get(c)).push({x,y,z:s,a:roadYaw(s)+sd*H})}
    for(const[c,l]of m)for(const e of F.children)inst(c,e.geometry,e.material,l,1);wall(a,b,sd,u-.1)}
  window.ZAST&&await ZAST.mig();// пост ДПС
  at(P.dpsPost(),1492,-20,{turn:1,solid:[[0,0,3]],far:460});for(let i=0;i<5;i++)at(P.cone(),1440+i*4,-6.1-i*.12,{far:140});
  window.ZAST&&await ZAST.mig();// поле: церковь, стога
  at(P.church(),1880,128,{turn:1,ry:.2,far:1200,y:-.2});for(let i=0;i<14;i++){const s=1640+r()*600,u=(r()<.5?1:-1)*(30+r()*70);at(P.hay(),s,poleIn(s,u,4)?u-24:u,{ry:r()*3,far:360})}
  window.ZAST&&await ZAST.mig();// рынок
  [['apples',3592,-13],['apples',3606,-13.4],['towels',3620,-13.5],['fish',3636,-13],['shashlik',3662,-15],['apples',3690,13],['shashlik',3720,15],['towels',3748,13.5]].forEach(([n,s,u])=>at(P.stall(n),s,u,{turn:1,solid:.9,far:240}));
  window.ZAST&&await ZAST.mig();// граница
  at(P.borderStele(),FIN+16,-13.5,{far:700,solid:1.2});
  window.ZAST&&await ZAST.mig();// столбы с проводами слева, фонари в городе и у поста
  const tops=[];let line=[];for(let s=-140;s<S1-60;s+=46){if(s>TRA-6&&s<TRB+8)continue;const u=s>PZ0-30&&s<PZ1+30?25.6:13.6,w=P.pole('wood');at(w,s===3954?3961:s/* проём арки */,u,{solid:.16,far:420});const o=w.userData.tops||[[0,8,0]];line.push(o.map(t=>(t.isVector3?t.clone():new V3(...t)).applyMatrix4(w.matrixWorld)))}
  NYTOPS.push(...line);for(let i=0;i<line.length-1;i++)if(line[i+1][0].z-line[i][0].z<90)for(let j=0;j<Math.min(3,line[i].length);j++){const g=P.wires([line[i][j],line[i+1][j]],{sag:line[i][j].z>3800&&line[i][j].z<4060?.03/* доля пролёта: половина уводила провода под землю у въезда во дворы */:.5});const c=chunkAt((line[i][j].z+line[i+1][j].z)/2);c.group.add(g);g.far=200;(c.props=c.props||[]).push(g)}
  for(const[a,b]of[[-130,250],[1400,1570],[3520,3820]])for(let s=a;s<b;s+=38)lamp_(s,-9.4,0);
  window.ZAST&&await ZAST.mig();// улица Боковая
  const boxS=(a,b)=>{const l=[];for(let x=-a;x<=a+.01;x+=2.56)l.push([x,-b,1.4],[x,b,1.4]);for(let z=-b+2.5;z<b;z+=2.5)l.push([-a,z,1.4],[a,z,1.4]);return l};
  for(let s=PZ0+4;s<PZ1;s+=30)for(const sd of[1,-1])lamp_(s===3950&&sd>0?3940:s/* напротив арки */,sd*24.4,1);for(const s of[3860,4042])lamp_(s,-9.4,0);
  [[3888,56,9,3],[3962,58,9,4],[4036,56,5,2],[3900,-57,5,3],[3976,-58,9,4],[4046,-60,9,2]].forEach(([s,u,f,n],i)=>at(P.panelBlock(f,n,i%3),s,u,{turn:1,ry:(i%3-1)*.05,far:700,y:-.5,solid:boxS(12.8*n,6.2)}));wall(PZ0-20,PZ1+20,1,41);wall(PZ0-20,PZ1+20,-1,41);
  gar(PZ0+22,30);gar(PZ1-18,-30);at(P.stall('shashlik'),3949,25.5,{turn:1,solid:.9,far:240});at(P.trash(),3957,24.6,{far:120});for(const[s,u]of[[3933,-24.5],[3937,-24.8],[3965,24.7]])at(P.tyre(),s,u,{ry:s,far:120});
  window.ZAST&&await ZAST.mig();// бочка с костром
  {const g=new THREE.Group(),m=new THREE.Mesh(new THREE.CylinderGeometry(.30,.30,.86,18,1,true).translate(0,.43,0),std({color:0x4a2413,roughness:.85,metalness:.3,side:THREE.DoubleSide})),e=new THREE.Mesh(new THREE.CircleGeometry(.28,16).rotateX(-Math.PI/2).translate(0,.70,0),std({color:0x120803,emissive:0xff5a10,emissiveIntensity:2.2,snow:0}));m.castShadow=true;g.add(m,e);at(g,3947,-23.6,{solid:.32,far:240});DRF.fire={x:g.position.x,y:g.position.y+1.05,z:g.position.z,fire:1};LAMPS.push(DRF.fire)}
  window.ZAST&&await ZAST.mig();// отбойник на изгибах, мусор
  {const g=P.guardrail(),L=4;for(const[a,b,sd]of[[740,840,-1],[4090,4160,1]]){const m=new Map();for(let s=a;s<b;s+=L){const c=chunkAt(s);(m.get(c)||m.set(c,[]).get(c)).push({x:cx(s)+sd*7.3,y:base(s,sd*7.3),z:s,a:roadYaw(s)+(sd>0?Math.PI:0)})}for(const[c,l]of m)for(const e of g.children)inst(c,e.geometry,e.material,l,1);wall(a,b,sd,7.2)}}
  for(let i=0;i<9;i++)at(P.tyre(),200+i*330+r()*80,(r()<.5?1:-1)*(7.4+r()*1.5),{ry:r()*6,far:90});
  P.setLight(0);P.wet.value=.3;at(P.swan(),1476,-14.5,{turn:1,far:160});at(P.barrier(),1452,-12.4,{far:200});at(P.trash(),655,-14,{far:90});for(const u of[-1,1])at(P.gate('metal'),3530,u*24,{far:200});
  window.ZAST&&await ZAST.mig();// люди и звери
  const man=(g,s,u,st,o={})=>{at(g,s,u,{turn:o.look===undefined?1:0,ry:Math.PI+(o.look||0),far:150,y:o.y||0});folk.push({g,s,st,an:{mode:st,t:r()*9,speed:0}})};
  man(MAN_('par',()=>SCULPT.man(0),{sign:1}),312,-7.2,'hitch',{look:-.35});man(MAN_('sid',()=>SCULPT.babushka(0)),637,-13.0,'sit',{y:.17});man(MAN_('ded',()=>SCULPT.man(2)),990,9.2,'wave');man(MAN_('bab',()=>SCULPT.babushka(1)),1090,-13.2,'wave');man(MAN_('dal',()=>SCULPT.man(1)),1262,13.4,'stand');man(MAN_('sid',()=>SCULPT.babushka(0)),3594,-15,'sit');man(MAN_('bab',()=>SCULPT.babushka(1)),3622,-15.2,'fist');man(MAN_('dal',()=>SCULPT.man(1)),3664,-12.4,'stand');man(MAN_('par',()=>SCULPT.man(2)),3692,15,'wave');man(MAN_('dal',()=>SCULPT.man(0)),3945.6,-24.4,'wave',{look:-1.9});man(MAN_('ryb',()=>SCULPT.man(1)),3948.6,-24.6,'stand',{look:-1.3});man(MAN_('ded',()=>SCULPT.man(2)),3950.6,-23.4,'wave',{look:-1.2});man(MAN_('bab',()=>SCULPT.babushka(1)),3973,24.6,'fist',{look:1.5});man(MAN_('zap',()=>SCULPT.man(0)),3943,24.8,'stand',{look:1.4});man(MAN_('par',()=>SCULPT.man(0),{sign:1}),4135,-7.4,'hitch',{look:-.35});
  for(const[s,u]of[[1690,22],[1700,27],[1790,-41],[3390,30]])man(SCULPT.cow(),s,u,'stand',{look:r()*6});
  window.ZAST&&await ZAST.mig();// стоящие машины
  parked=[['truck',1,3550,-15],['gazel',0,3774,-14.5],['truck',2,3800,14.5],['sedan',4,1176,-11.8],['sedan',1,3708,11.6],['six',1,3953.5,-26.6],['six',3,3929,26.4]].map(([k,v,s,u])=>{const t=newCar(k,v);scene.add(t.g);return{t,s,u}})}
let parked=[];
function resetPlace(){for(const{t,s,u}of parked){put(t,s,u,1,0);t.park=t.keep=true;t.turn=0;t.g.userData.lights(false);rail(t,0);show(t,0)}}
function stepPlace(dt){if(window.IZBA)IZBA.step(dt);if(window.VILL){if(!VILL.on){VILL.on=1;VILL.init()}VILL.step()}if(window.SVET)SVET.pool();const z=car.pos.z;for(const f of folk){if(Math.abs(f.s-z)>150)continue;f.an.t+=dt;f.g.userData.update(dt,f.an)}}
