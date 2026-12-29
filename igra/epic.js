// Погоня 1760..3090 как событие: гаснет свет, выходит Старый год, волны из-под его ног, гудок, Дед Мороз идёт сам, битва над дорогой, тишина. window.EPIC
// st: 0 нет, 1 приметы, 2 взгляд назад, 3 первая погоня (лазер и динозавр), 4 он рядом, 5 безнадёга, 6 битва, 7 тишина, 9 прошли
window.EPIC=(()=>{
const E={on:false,auto:false,nW:0,d:0,h:0,up:0,f:0,st:0,SD:2790};
const ZS=92,Z0=56,MS=48,US=MOROZ.STRIDE*MS,UZ=60,A0=1635,B0=2020,B1=2602,D1=3085,DARK=3440,UN=1/4.02;
const GAPS={2:58,3:44,4:36,5:18,6:50,7:62};
let sc,Z=null,Rx=null,t=0,rt=0,raw=0,shT=0,sl=0,passed=0,sk=1,gz=-1e5,litOn=0,clk=0,tone_=0,rq=0,said={},cur=null,qi=0,due=0;
let zs=0,zu=0,zy=0,zv=0,zt=0,rel=-60,sh=0,stepD=0,foot=0,top_=0,kb=0,m0=null,blast=0,beat=0,shots=0,calN=0,mSpin=0;
const v1=new V3(),v2=new V3(),v3=new V3(),v4=new V3(),v5=new V3(),Kp=new V3(),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),EU=new THREE.Euler(),S1_=new V3();
const zil=()=>DEMO._.zil,storm=()=>DEMO._.storm,tone=(...a)=>DEMO._.tone(...a),roar=k=>{RYK.go(k)||DEMO._.roar(k)},v_=()=>Math.max(0,car.speed);
const sneg=(s,d=2.6)=>{say('Снегурочка',s,d);RADIO.say(s,'sneg')},ded=(s,d=2.6)=>{say('Дед Мороз',s,d);RADIO.say(s,'moroz')};
const once=(k,f)=>{if(!said[k]){said[k]=1;f()}},jolt=k=>{if(!calm)shake=Math.min(.22,shake+k)},pop=(r,g,b,k)=>{if(!calm)NY.pop(r,g,b,k)};
const thud=k=>{tone(62,30,.55,.42*k,240,'sine');tone(41,26,.8,.34*k,160,'sine');if(A&&!muted)A.thump(170,.34*k,.5);QUAKE.hit(k)},/* шаг Старого года: d метров до машины, u вбок от неё, q тряска */shag=(k,d,u,side,q=k)=>{if(window.SHAGI&&SHAGI.go(k,d,u,side))QUAKE.hit(q);else thud(q)};
const P=(s,u,y,o)=>o.set(cx(s)+u,base(clamp(s,S0+5,S1-5),u)+y,s),por=()=>innerHeight>innerWidth;

// пока великаны в кадре, надписи уходят с их лиц: на компьютере и в альбомном влево вниз, в портретном под верхние кнопки
const css=`body.epic #msg{left:max(20px,3vw)!important;top:56%!important;transform:none!important;width:min(420px,30vw)!important;text-align:left!important}body.epic #party,body.epic #top button:not(#bpause){visibility:hidden}body.epic.touch #bsnd{display:none}body.touch.epic #top #bres{visibility:visible}
body.touch.epic #radio,body.touch.epic #top .opt{visibility:hidden}body.touch.epic #msg{left:calc(16px + var(--sl))!important;top:42%!important;width:230px!important}body.touch.epic #msg b.big{font-size:26px}@media(max-height:480px){body.touch.epic #msg{top:calc(76px + var(--st))!important}}
@media(orientation:portrait){body.epic #msg{left:50%!important;top:calc(var(--mt,14px) + var(--mh,109px) + 48px)!important;/* одно место и с зеркалом, и без */transform:translateX(-50%)!important;width:92vw!important;text-align:center!important}body.touch.epic #msg{left:50%!important;top:calc(var(--mt,14px) + var(--mh,109px) + 48px)!important;width:92vw!important}}`;
let clsOn=0;const cls=v=>{if(v!==clsOn){clsOn=v;document.body.classList.toggle('epic',!!v)}};

// ================= ВЕЩИ
let waves=[],junk=[],marks=[],cal,ci=[],shade,ball=[],ice=[],flash,all=[];
function build(scene){sc=scene;{const e=document.createElement('style');e.textContent=css;document.head.append(e)}const add=o=>{o.visible=false;o.frustumCulled=false;sc.add(o);all.push(o);return o};
  // снежный вал поперёк дороги: сетка едет по профилю дороги, высота та же, что в add()
  const wm=std({color:0xffffff,vertexColors:true,roughness:1,snow:0,transparent:true,side:THREE.DoubleSide});for(let i=0;i<3;i++){const g=new THREE.PlaneGeometry(1,1,WX_,WZ_).rotateX(-Math.PI/2);waves.push({m:add(new THREE.Mesh(g,wm)),on:0,s:0,v:0,a:0,t:0});waves[i].m.receiveShadow=true;g.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count*4),4))}
  // телевизор и тазик оливье
  const paint=(g,c,f)=>{g=g.index?g.toNonIndexed():g;const p=g.attributes.position,a=new Float32Array(p.count*3),q=new THREE.Color();for(let i=0;i<p.count;i++){q.set(f?f(p.getX(i),p.getY(i),p.getZ(i),i):c).convertSRGBToLinear();a.set([q.r,q.g,q.b],i*3)}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g};
  const mrg=L=>{const o=merge(L),n=o.attributes.position.count,a=new Float32Array(n*3);let k=0;for(const g of L){a.set(g.attributes.color.array,k);k+=g.attributes.color.array.length}o.setAttribute('color',new THREE.BufferAttribute(a,3));return o};
  const vm=std({vertexColors:true,roughness:.55,snow:.35,emissive:0xffffff,emissiveIntensity:0});
  const bx=(w,h,d,x,y,z,c)=>paint(new THREE.BoxGeometry(w,h,d).translate(x,y,z),c),scr=canvasTex(256,192,(g,w,h)=>{g.fillStyle='#b9d4e8';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=`rgba(${i%2?'20,34,50':'240,250,255'},${.1+hash(i,1)*.35})`;g.fillRect(hash(i,2)*w,hash(i,3)*h,3+hash(i,4)*16,2)}g.fillStyle='#0f2236';g.textAlign='center';g.font='800 74px "Sofia Sans Extra Condensed","Arial Narrow",sans-serif';g.fillText('31 ДЕК',w/2,92);g.font='800 38px "Sofia Sans Extra Condensed","Arial Narrow",sans-serif';g.fillText('ПОВТОР',w/2,142)});
  const tvG=mrg([bx(2.5,1.75,1.25,0,1.2,0,'#7a4420'),bx(2.3,1.55,.08,0,1.2,-.64,'#3a2413'),bx(.42,1.4,.1,-.90,1.2,-.68,'#b59a68'),...[-1,1].flatMap(a=>[-1,1].map(b=>paint(new THREE.CylinderGeometry(.05,.03,.42,6).translate(a*.95,.16,b*.4),'#2a1a10'))),...[.7,1.15,1.6].map(y=>paint(new THREE.CylinderGeometry(.11,.11,.12,10).rotateX(Math.PI/2).translate(-.9,y,-.76),'#1c1510')),...[-.5,.5].map(a=>paint(new THREE.CylinderGeometry(.018,.018,1.5,5).translate(0,.75,0).rotateZ(a).translate(0,2.05,.1),'#9aa2a8'))]);
  const sm=new THREE.MeshBasicMaterial({map:scr,color:0xbfd8ea}),sg=new THREE.PlaneGeometry(1.58,1.18).rotateY(Math.PI).translate(.28,1.2,-.70);
  const L=[];for(let i=0;i<=8;i++){const a=i/8*1.45;L.push(new THREE.Vector2(.45+.95*Math.sin(a),.95*(1-Math.cos(a))))}L.push(new THREE.Vector2(1.46,.98),new THREE.Vector2(1.28,.90));
  const dom=new THREE.SphereGeometry(1.24,18,8,0,6.2832,0,1.35).scale(1,.62,1).translate(0,.62,0),PC=['#e8dfb8','#efe6c4','#5f9a35','#d9772c','#e5a6a0','#efe6c4','#7fae45'],bits=[];for(let i=0;i<46;i++){const a=hash(i,1)*6.28,r=Math.sqrt(hash(i,2))*1.05,k=.10+hash(i,3)*.08;bits.push(paint(new THREE.BoxGeometry(k*2,k*2,k*2).rotateX(i).rotateY(i*2).translate(Math.cos(a)*r,.62+.76*Math.sqrt(Math.max(0,1-r*r/1.55)),Math.sin(a)*r),PC[i%7]))}
  const boG=mrg([paint(new THREE.LatheGeometry(L,28),0,(x,y,z,i)=>y>.62&&y<.8?'#2f63b5':'#e9eef2'),paint(dom,'#ece2ba'),...bits,paint(new THREE.CylinderGeometry(.05,.05,2.0,6).rotateZ(.7).translate(.9,1.75,0),'#a7adb2')]);
  // льдина: пучок гранёных кристаллов; у предупреждения есть стенка света, плашмя кольцо с водительского места не видно
  const icG=(()=>{const L=[];for(let i=0;i<9;i++){const c=!i,a=i*2.4,r=c?0:.55+.35*hash(i,1),H=c?2.9:1.1+1.1*hash(i,2),w=c?.62:.26+.2*hash(i,3),t=c?.06:.28+.3*hash(i,4);L.push(paint(new THREE.CylinderGeometry(0,w*.86,H*.38,6).translate(0,H*.81,0).rotateZ(-t).rotateY(-a).translate(Math.cos(a)*r,-.1,Math.sin(a)*r),'#e4f6ff'),paint(new THREE.CylinderGeometry(w*.86,w,H*.62,6).translate(0,H*.31,0).rotateZ(-t).rotateY(-a).translate(Math.cos(a)*r,-.1,Math.sin(a)*r),i%2?'#8cc4ea':'#6aaede'))}return mrg(L)})(),icM=std({vertexColors:true,roughness:.18,snow:0,flatShading:true,emissive:0x1f6fc0,emissiveIntensity:.55});
  const wlG=new THREE.CylinderGeometry(2.7,2.7,1,28,1,true).translate(0,.5,0),wlM=new THREE.MeshBasicMaterial({map:canvasTex(8,64,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#000');q.addColorStop(.55,'#2a1400');q.addColorStop(1,'#ff9a20');g.fillStyle=q;g.fillRect(0,0,w,h)}),blending:THREE.AdditiveBlending,transparent:true,side:THREE.DoubleSide,depthWrite:false,fog:false});
  for(let i=0;i<4;i++){const g=new THREE.Group(),tv=new THREE.Mesh(tvG,vm),s=new THREE.Mesh(sg,sm),b=new THREE.Mesh(boG,vm);tv.castShadow=b.castShadow=true;g.add(tv,s,b);tv.frustumCulled=s.frustumCulled=b.frustumCulled=false;const im=new THREE.Mesh(icG,icM);im.castShadow=true;im.frustumCulled=false;g.add(im);const w=add(new THREE.Mesh(wlG,wlM.clone()));w.renderOrder=3;junk.push({g:add(g),tm:tv,scr:s,b,im,w,on:0});
    const m=add(new THREE.Mesh(new THREE.PlaneGeometry(4.4,4.4).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:ring(),transparent:true,opacity:0,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5})));m.renderOrder=2;marks.push(m)}
  // листки отрывного календаря
  {const tx=canvasTex(128,160,(g,w,h)=>{g.fillStyle='#efe9da';g.fillRect(0,0,w,h);g.fillStyle='#b3151b';g.textAlign='center';g.font='800 92px "Sofia Sans Extra Condensed","Arial Narrow",sans-serif';g.fillText('31',w/2,92);g.font='800 24px "Sofia Sans Extra Condensed","Arial Narrow",sans-serif';g.fillText('ДЕКАБРЯ',w/2,122);g.fillStyle='#777';g.fillText('опять',w/2,148)}),g=new THREE.PlaneGeometry(.62,.78,1,3),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.10*Math.sin(p.getY(i)*3.2));g.computeVertexNormals();
   cal=add(new THREE.InstancedMesh(g,new THREE.MeshLambertMaterial({map:tx,side:THREE.DoubleSide,emissive:0x8a8a90,emissiveMap:tx,emissiveIntensity:.32}),44));cal.count=0;ci=Array.from({length:44},(_,i)=>({x:0,y:0,z:0,k:hash(i,5),on:0}))}
  // тень рогов и плеч на дороге
  {const tx=canvasTex(256,512,(g,w,h)=>{g.clearRect(0,0,w,h);g.filter='blur(7px)';g.fillStyle='#000';g.strokeStyle='#000';g.lineCap='round';g.lineJoin='round';g.fillRect(58,360,140,120);g.beginPath();g.ellipse(128,360,104,66,0,0,7);g.fill();g.beginPath();g.ellipse(128,268,44,64,0,0,7);g.fill();for(const k of[-1,1]){const X=x=>128+k*x;g.lineWidth=24;g.beginPath();g.moveTo(X(24),226);g.quadraticCurveTo(X(86),186,X(78),60);g.stroke();g.lineWidth=15;g.beginPath();g.moveTo(X(66),170);g.lineTo(X(108),112);g.moveTo(X(81),118);g.lineTo(X(112),48);g.stroke()}},false);tx.flipY=true;
   shade=add(new THREE.Mesh(new THREE.PlaneGeometry(1,1,6,20).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:tx,color:0x01030a,side:THREE.DoubleSide,transparent:true,opacity:0,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3})));shade.renderOrder=1}
  // снежки размером с дом
  {const g=new THREE.IcosahedronGeometry(1,4),p=g.attributes.position;for(let i=0;i<p.count;i++){v1.fromBufferAttribute(p,i);const k=1+.10*noise(v1.x*2.3+v1.y,v1.z*2.3+4)+.05*noise(v1.x*6,v1.z*6+v1.y*5);p.setXYZ(i,v1.x*k,v1.y*k,v1.z*k)}g.computeVertexNormals();const m=std({color:0xf2f7ff,roughness:.9,emissive:0x4a78a8,emissiveIntensity:.55});m.fog=false;for(let i=0;i<2;i++)ball.push({m:add(new THREE.Mesh(g,m)),on:0,a:new V3(),b:new V3(),t:0,T:1,r:5,f:null})}
  // ледяной луч и точка, где лучи упёрлись
  {const g=new THREE.CylinderGeometry(1,1,1,10,1,true).rotateX(Math.PI/2).translate(0,0,.5),mb=(c,o)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false});for(const[c,o]of[[0xb8e2ff,.95],[0x2a7dff,.42]]){const m=add(new THREE.Mesh(g,mb(c,o)));m.renderOrder=6;ice.push(m)}
   const tx=canvasTex(128,128,(g,w)=>{const q=g.createRadialGradient(64,64,1,64,64,63);q.addColorStop(0,'#fff');q.addColorStop(.14,'#dff0ff');q.addColorStop(.36,'#5a86c8');q.addColorStop(.7,'#141c38');q.addColorStop(1,'#000');g.fillStyle=q;g.fillRect(0,0,w,w)},false);flash=add(new THREE.Sprite(new THREE.SpriteMaterial({map:tx,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false,toneMapped:false})));flash.renderOrder=7}
  LOM.init({thud,tone});CLASH.build({zil,storm,tone,roar,ded,sneg,thud,shag,pop,flash,all,sfx:(...a)=>sfx(...a),pos:o=>{o.u=zu;o.s=zs},done:clashDone,sweep},sc);DUELO.build({add})
}
let ring_=null;const ring=()=>ring_||(ring_=canvasTex(128,128,(g,w)=>{g.clearRect(0,0,w,w);const q=g.createRadialGradient(64,64,4,64,64,50);q.addColorStop(0,'rgba(0,0,0,.95)');q.addColorStop(.7,'rgba(0,0,0,.7)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,w,w);g.strokeStyle='#ffb02e';g.lineWidth=7;g.setLineDash([26,13]);g.beginPath();g.arc(64,64,56,0,7);g.stroke()}));
// круг под льдину толще и ярче: на белом снегу под фарами и издали виден овалом, в середине растёт тень
let ring2_=null;const ring2=()=>ring2_||(ring2_=canvasTex(256,256,(g,w)=>{g.clearRect(0,0,w,w);g.fillStyle='rgba(255,92,0,.55)';g.beginPath();g.arc(128,128,112,0,7);g.fill();const q=g.createRadialGradient(128,128,6,128,128,74);q.addColorStop(0,'rgba(8,10,24,1)');q.addColorStop(.6,'rgba(8,10,24,.8)');q.addColorStop(1,'rgba(8,10,24,0)');g.fillStyle=q;g.fillRect(0,0,w,w);g.strokeStyle='#ff6a00';g.lineWidth=26;g.beginPath();g.arc(128,128,110,0,7);g.stroke();g.strokeStyle='#ffd23c';g.lineWidth=8;g.beginPath();g.arc(128,128,110,0,7);g.stroke()}));
E.build=build;
E.prime=v=>{for(const o of all){if(v){o.userData.pv=o.visible;o.visible=true;o.userData.ps=o.scale.x;o.scale.setScalar(.002);o.position.copy(car.pos)}else{o.visible=false;o.scale.setScalar(1);o.position.set(0,0,0)}}if(cal)cal.count=v?1:0;for(const j of junk){j.tm.visible=j.scr.visible=j.b.visible=j.im.visible=true}};

// ================= ВОЛНЫ: дорога вздрагивает и катит бугор сзади вперёд
const WX_=18,WZ_=16,q_=1,HL=6.5,WW=8.2;
const prof_=d=>{const q=Math.abs(d)/HL;return q>=1?0:(1+Math.cos(q*Math.PI))*.5},wide=u=>1-sst(WW-1.8,WW,Math.abs(u));
E.add=(x,z)=>{let h=0;for(const w of waves)if(w.on){const d=z-w.s;if(d>-HL&&d<HL)h=Math.max(h,w.a*prof_(d)*wide(x-cx(z)))}return h+CLASH.pit(x,z)+(LOM.hot?LOM.add(x,z):0)};
function wave(a,dv=11){const w=waves.find(w=>!w.on)||waves[0];Object.assign(w,{on:1,s:car.pos.z-34,v:Math.max(24,v_()+dv),A:a*(1-.4*sst(26,36,v_())),a:0,t:0,hit:0});w.m.visible=true}
function stepWaves(dt){let n=0;const c=car,ps=c.pos.z;for(const w of waves){if(!w.on)continue;w.t+=dt;w.v=Math.max(w.v,v_()+17);/* волна всегда обгоняет: раньше на полном газу машина ехала на ней верхом */w.s+=w.v*dt;const f=w.s-ps;w.a=w.A*sst(0,.5,w.t)*(1-sst(34,62,f));if(f>62||w.t>7){w.on=0;w.m.visible=false;continue}n++;
    const g=w.m.geometry,p=g.attributes.position,a=p.array,C=g.attributes.color,ca=C.array;let k=0,q=0;for(let j=0;j<=WZ_;j++)for(let i=0;i<=WX_;i++){const u=(i/WX_*2-1)*WW,s=w.s+(1-j/WZ_*2)*HL,n1=noise(u*1.3+3*q_,s*.9),n2=noise(u*3.1,s*2.3),h=w.a*prof_(s-w.s)*wide(u),e=clamp(h/w.A,0,1),l=.20+.26*e+.12*n1+.08*n2;a[k++]=cx(s)+u;a[k++]=base(s,u)+.03+h*1.06+e*(.10+.09*(n1+n2));a[k++]=s;ca[q++]=l*.90;ca[q++]=l*.98;ca[q++]=l*1.12;ca[q++]=sst(.04,.42,e+.16*n1+.14*n2)}p.needsUpdate=C.needsUpdate=true;g.computeVertexNormals();
    for(let i=0;i<3;i++)if(RND()<dt*60){const u=(RND()*2-1)*WW*.9;P(w.s+1+RND()*2,u,w.a*.9,v1);emit(v1.x,v1.y,v1.z,(RND()-.5)*2,1.4+RND()*2.2,w.v*.7,.62,.70,.82,.7,.25+RND()*.4,1.1,3,.9)}
    // прокатилась под машиной: подбросила и подтолкнула
    if(!w.hit&&f>-1.5&&Math.abs(ps_u())<WW){w.hit=1;if(state==='play'&&!dead){const k=w.a/1;c.v.y=Math.max(c.v.y,1.5*k);if(c.thr>.4&&c.speed<23){const l=Math.hypot(c.v.x,c.v.z)||1;c.v.x+=c.v.x/l*2.4;c.v.z+=c.v.z/l*2.4;once('surf',()=>say('Прокатились','На волне. Зимой. На Кочке',2))}thud(.7);air=1.6}}}
  CLASH.live(raw);E.nW=n+(CLASH.broken?1:0)+LOM.hot/* пролом живёт в той же добавке высоты, что и волны */}
let air=0;E.fly=s=>{air=Math.max(air,s)};E.all=all;/* разломы на дороге: lom.js */
// после подброса держим машину ровно и гасим удар о землю
function level(dt){if(air<=0)return;air-=dt;const c=car;if(c.wheels.some(w=>w.on))return;_up.set(0,1,0).applyQuaternion(c.q);v1.crossVectors(_up,v2.set(0,1,0));c.w.addScaledVector(v1,dt*14);const k=Math.exp(-dt*4);c.w.x*=k;c.w.z*=k;if(c.v.y<-4.5)c.v.y=-4.5}

// ================= ЛЕТИТ ИЗ ПРОШЛОГО
function lob(){const i=junk.findIndex(j=>!j.on);if(i<0)return;const j=junk[i],ps=car.pos.z,v=Math.max(12,v_()),T=1.75,u=(clamp(ps_u(),-9,9)<0?-2.05:2.05)*(shots%3===2?-1:1),tv=true;shots++;Object.assign(j,{on:1,t:0,T,u,s:ps+v*T+Math.max(20,v*1.35),tv,hit:0,rx:RND()*6});P(ps-30,u*3+(RND()-.5)*10,34,j.a=j.a||new V3());j.ic=0;j.im.visible=false;j.tm.visible=j.scr.visible=tv;j.b.visible=!tv;j.g.visible=true;j.g.scale.setScalar(1);tone(210,70,1.5,.10,520,'triangle',7);
  }
const COLD=[['Айсберг прямо по курсу','Кочка не «Титаник», не тонет'],['Лёд к чаю','Чая нет, лёд есть'],['Минус кристалл','Стразы на бампер']];let ci_=0;
const NOTE=[['Телевизор ещё работал','Показывал всё то же'],['Оливье на капоте','С прошлого года, но бодрый'],['Минус телевизор','Плюс тишина'],['Второй тазик','Доедать до пятницы']];let ni=0;
function stepJunk(dt){const ps=car.pos.z;junk.forEach((j,i)=>{const m=marks[i];if(!j.on)return;j.t+=dt;P(j.s,j.u,0,v1);m.visible=!!j.ic;/* телевизор ловит динозавр: кольцо на дороге не нужно */m.position.copy(v1).setY(v1.y+.10);m.rotation.y=roadYaw(j.s);const k=Math.min(1,j.t/j.T);m.scale.setScalar(lerp(2.6,1.55,k)*(1+.10*Math.sin(j.t*14)));if(j.ic){m.material.map=ring2();m.scale.setScalar(lerp(1.9,1.62,k)*(1+.05*Math.sin(j.t*16)))}else m.material.map=ring();m.material.opacity=j.ic&&k<1?Math.min(1,j.t*6):k<1?.35+.6*k:Math.max(0,1-(j.t-j.T)*1.5);{const w=j.w,o=j.ic?(k<1?.46+.12*Math.sin(j.t*16):Math.max(0,.4-(j.t-j.T))):0;w.visible=o>.01;if(w.visible){w.position.copy(v1);w.scale.set(1.14,lerp(3.4,1.3,k),1.14);w.material.color.setScalar(o)}}
    if(k<1){j.g.position.lerpVectors(j.a,v1,k);j.g.position.y+=Math.sin(k*Math.PI)*13;j.g.rotation.set(j.rx+j.t*4.2*(1-k),roadYaw(j.s),j.t*2.6*(1-k));if(j.ic){j.g.scale.setScalar(lerp(2.6,1,k));if(RND()<dt*50)emit(j.g.position.x,j.g.position.y+1,j.g.position.z,(RND()-.5)*3,(RND()-.5)*3,(RND()-.5)*3,.5,.8,1.2,.7,.4+RND()*.7,.9,2,.6)}if(k>.985)j.rx=0}
    else if(!j.land){j.land=1;j.g.position.copy(v1);j.g.scale.setScalar(1);j.g.rotation.set(j.tv?-.10:0,roadYaw(j.s)+(j.tv?.22:0),j.ic?0:j.tv?.09:-.12);thud(.55);sfx(j.ic?'glass':j.tv?'crash':'clunk',.35);for(let q=0;q<30;q++)emit(v1.x+(RND()-.5)*2,v1.y+.2,v1.z+(RND()-.5)*2,(RND()-.5)*7,1.5+RND()*4,(RND()-.5)*7,.55,.62,.72,.8,.2+RND()*.4,1.2,5,.7)}
    if(j.land&&!j.hit&&Math.abs(j.s-ps)<2.9&&Math.abs(j.u-ps_u())<1.9&&car.pos.y-v1.y<2.2){j.hit=1;j.g.visible=false;if(Z)Z.z+=E.st===3?9:0;/* льдиной битву не проиграть */damage(j.ic?Math.min(4,Math.max(0,car.hp-9)):j.tv?9:5);jolt(.16);car.v.multiplyScalar(.86);sfx('crash',j.tv?.8:.45);if(j.tv||j.ic)sfx('glass',.7);const C=j.ic?[[.75,.92,1.15],[.35,.62,1],[.95,1,1.1]]:j.tv?[[.30,.16,.08],[.6,.75,.85],[.05,.05,.06]]:[[.8,.76,.55],[.30,.55,.16],[.8,.36,.10]];for(let q=0;q<46;q++){const e=C[q%3];emit(v1.x+(RND()-.5)*2,v1.y+.4+RND()*1.4,v1.z,(RND()-.5)*9+car.v.x*.5,2+RND()*5,(RND()-.5)*6+car.v.z*.7,...e,1,.07+RND()*.14,1.5,9.8,0)}if(j.ic)NY.star(v1.x,v1.y+1,v1.z,50,9,.5,3);say(...j.ic?COLD[ci_++%3]:NOTE[(ni++%2)*2+(j.tv?0:1)],2)}
    if(j.s<ps-14){j.on=j.land=0;j.g.visible=m.visible=j.w.visible=false}})}
function stepCal(dt){const want=calN,c=car,ps=c.pos.z;let n=0;for(let i=0;i<ci.length;i++){const q=ci[i];if(!q.on){if(i<want&&RND()<dt*2.5){q.on=1;q.t=0;q.x=(RND()*2-1)*13;q.y=1.2+RND()*8;q.z=-14-RND()*16;q.v=7+RND()*11}else continue}q.t+=dt;q.z+=q.v*dt;const x=q.x+Math.sin(q.t*1.7+q.k*9)*1.8,y=q.y+Math.sin(q.t*2.3+q.k*5)*.8,s=ps+q.z;if(q.z>70||i>=want&&q.z<-10){q.on=0;continue}
    if(Math.abs(x)<1.6&&y<3&&Math.abs(q.z)<4)continue;v1.set(c.pos.x-cx(ps)+cx(s)+x,c.pos.y+y,s);M.compose(v1,Q.setFromEuler(EU.set(q.t*(2+q.k*3),q.t*(1.4+q.k*2)+q.k*6,q.t*1.1)),S1_.setScalar(1+.7*q.k));cal.setMatrixAt(n++,M)}cal.count=n;cal.visible=n>0;if(n)cal.instanceMatrix.needsUpdate=true}
function stepShade(dt){const m=shade.material;m.opacity+=(Math.max(sh,LOM.sh)*.72-m.opacity)*(1-Math.exp(-dt*(LOM.sh>0?9:2.2)));shade.visible=m.opacity>.02;if(!shade.visible)return;const a=shade.geometry.attributes.position.array,ps=car.pos.z,sw=Math.sin(zt*1.1)*1.6;let k=0;for(let j=0;j<=20;j++)for(let i=0;i<=6;i++){const f=1-j/20,s=ps-3+f*lerp(52,LOM.far,LOM.sh),u=(i/6*2-1)*lerp(7,12,f)+sw*(.4+f);a[k++]=cx(s)+u;a[k++]=base(s,u)+.09+E.add(cx(s)+u,s);a[k++]=s}shade.geometry.attributes.position.needsUpdate=true}

// ================= СНЕЖОК И ЛУЧИ
function hurl(a,b,T,r,r1,f){const q=ball.find(q=>!q.on)||ball[0];q.on=1;q.t=0;q.T=T;q.r=r;q.r1=r1;q.a.copy(a);q.b.copy(b);q.f=f;q.m.visible=true;tone(120,300,.7,.12,480,'sine')}
function stepBalls(dt){for(const q of ball){if(!q.on)continue;q.t+=dt;const k=Math.min(1,q.t/q.T);q.live&&q.live(q.b);v1.lerpVectors(q.a,q.b,k);v1.y+=Math.sin(k*Math.PI)*q.a.distanceTo(q.b)*.10;q.m.position.copy(v1);q.m.scale.setScalar(lerp(q.r,q.r1,k));q.m.rotation.set(q.t*3,q.t*2,0);
    if(cam.position.distanceTo(v1)<420)for(let i=0;i<2;i++)emit(v1.x+(RND()-.5)*q.r,v1.y+(RND()-.5)*q.r,v1.z+(RND()-.5)*q.r,(RND()-.5)*4,(RND()-.5)*4,(RND()-.5)*4,.55,.68,.9,.7,1+RND()*1.6,1.1,1,1.5);if(k>=1){q.on=0;q.live=null;q.m.visible=false;burst(v1,q.r1);q.f&&q.f(v1)}}}
function burst(p,r){NY.star(p.x,p.y,p.z,240,r*4.5,1.5,3);for(let i=0;i<60;i++){const a=RND()*6.283,q=RND()*2-1;emit(p.x+Math.cos(a)*r*.6,p.y+q*r,p.z+Math.sin(a)*r*.6,Math.cos(a)*r*(1+RND()*2),q*r*2+3,Math.sin(a)*r*(1+RND()*2),.62,.74,.95,.75,.9+RND()*2.2,1.8,3.6,2.2)}thud(1);tone(420,60,.6,.22,700,'triangle');pop(.45,.75,1,.9)}
const reds=()=>DEMO._.beams.b,noBeams=()=>{for(const m of ice)m.visible=false;flash.visible=false;for(const p of reds())for(const m of p)m.visible=false};

// ================= СВЕТ ВДОЛЬ ДОРОГИ
let lampT=0;function lamps(){const g=DEMO.dark.value,a=NY.GU.lit.value;for(const l of LAMPS)if(l.ny&&l.z>1500&&l.z<3560)l.off=!NY.on||l.z<g&&!(l.z>a.x&&l.z<a.y)}
const kill=(to,dt,rate)=>{if(gz<to&&(clk-=dt)<0){clk=rate;gz=Math.min(to,(Math.floor((gz+6)/60)+1)*60+2);tone(180,70,.12,.16,420,'square');if(A&&!muted)A.thump(260,.16,.10);lampT=0}};

// ================= СТАРЫЙ ГОД
// тело стоит в (zs,zu), идёт со скоростью zv; стопы сами держатся за землю
const bs_=(x,z)=>{const s=clamp(z,S0+5,S1-5);return base(s,clamp(x-cx(s),-90,90))},ft_={gy:null,sync:null,one:0},feet=on=>{const u=zil().userData;if(!on){if(u.foot===ft_)u.foot=null;return}ft_.gy=ft_.sync=null;ft_.one=0;u.foot=ft_};
let gyS=0,gyZ=1e9,topS=0,topV=0,wt=null,wv=0,zuT=0,zuW=null,zuV=0,uv=0;const gr={k:1,s:0,x:0,sc:1,ya:0};
function put_(yaw,dt,mode,sp,sc_=ZS){const z=zil();let X=cx(clamp(zs,S0+5,S1))+zu,Y=zs;/* рост и место после первой погони перетекают, а не меняются за кадр: его видно в зеркале */if(gr.k<1){gr.k=Math.min(1,gr.k+dt/1.2);gr.s+=car.v.z*dt;const e=gr.k*gr.k*(3-2*gr.k);sc_*=lerp(gr.sc,1,e);X=lerp(gr.x,X,e);Y=lerp(gr.s,Y,e);yaw=lerp(gr.ya,yaw,e)}z.scale.setScalar(sc_);
  /* корпус не повторяет каждую кочку поля, землю находят стопы */const g=bs_(X,Y);gyS=Math.abs(Y-gyZ)>12?g:gyS+(g-gyS)*(1-Math.exp(-dt*5));gyZ=Y;z.position.set(X,gyS-sc_*.012+zy,Y);z.rotation.set(0,yaw,0);const u=z.userData;u.foot=ft_;ft_.gy=bs_;ft_.sync=E.st>3&&gr.k>=1?stepD/(1.55*ZS*UN)+(sd_>0?0:.5):null;/* топот и снег из-под лапы приходятся на касание */ft_.one=E.st===5?foot:0;u.update(dt,{mode,speed:sp,beat});{const h=Math.min(dt,.05);topV+=((top_-topS)*26-topV*10.2)*h;topS+=topV*h}if(!zm)z.traverse(o=>{if(o.isMesh&&!zm)zm=o.material});zm.emissive.setRGB(.10,.16,.26);zm.emissiveIntensity=E.st===6?(blast>1?.9:.13):E.st===5?.09:E.st===4?.05:0;const B=z.userData.bones;B.tail1.rotation.x+=topS*.75;B.tail2.rotation.x+=topS*.35;
  if(foot>0){B.thighR.rotation.x+=-1.15*foot;B.shinR.rotation.x+=.55*foot;B.footR.rotation.x+=1.05*foot;B.toeR.rotation.x+=.10*foot}}
// шаг: через каждые полшага удар, снег из-под лапы и лёгкая дрожь
// идёт за целью без отставания, но разгоняется и тормозит с весом: e сколько осталось, vt скорость цели, v своя
const fol=(e,vt,v,lo,hi,dt,a)=>v+clamp(clamp(vt+Math.sign(e)*Math.min(Math.abs(e)*4,Math.sqrt(a*Math.abs(e))),lo,hi)-v,-a*dt,a*dt);
const vel=(x,o,w,dt)=>o===null||Math.abs(x-o)>Math.max(2,110*dt)?w:w+((x-o)/dt-w)*(1-Math.exp(-dt*10));
function side_(dt){if(dt<1e-4)return;uv=vel(zuT,zuW,uv,dt);zuW=zuT;zuV=fol(zuT-zu,uv,zuV,-34,34,dt,50);zu+=zuV*dt}
function walk(target,dt,mx){const o=zs;if(dt<1e-4)return;wv=vel(target,wt,wv,dt);wt=target;zv=fol(target-zs,wv,zv,-8,mx,dt,70);zs+=zv*dt;stepD+=Math.hypot(zs-o,zuV*dt);/* вбок и назад он тоже топает */const L=1.55*ZS*UN/2;if(stepD>L){stepD-=L;sd_=-sd_;const d=Math.abs(zs-car.pos.z);shag(clamp(1.25-d/90,.25,1),d,zu+cx(zs)-car.pos.x,sd_);const s=zs+.48*ZS*UN;P(s,zu+sd_*.5*ZS*UN,0,v1);if(d<90)for(let i=0;i<34;i++){const a=RND()*6.283,r=4+RND()*4;emit(v1.x+Math.cos(a)*r,v1.y+.4,v1.z+Math.sin(a)*r,Math.cos(a)*(4+RND()*6),1.5+RND()*4,Math.sin(a)*(4+RND()*6),.50,.58,.70,.7,.7+RND()*1.3,1.6,3.4,1.6)}return true}}
let sd_=1,zm=null;
// в битве метель стоит за спинами великанов: на ней видно рога
const stormAt=()=>{const S=storm();if(CLASH.on)return CLASH.storm(S);if(E.st===6){const s=E.SD+92;S.position.set(cx(s),base(s,0)-8,s);S.scale.set(2.5,1.75,1);S.u.k.value=.9*(1-sst(1.6,4.6,blast));S.u.fl.value=.10;return}S.scale.set(1,1,1);if(E.st===2)S.scale.set(1.35,1.2,1);const z=E.st===2?zs+26-66*sst(.85,1.45,shT):Z.z,s=clamp(z,S0+5,S1);S.position.set(cx(s),base(s,0)-6,z);S.u.k.value=E.st===7?.5:1};
const busy=()=>Rx&&/come|side|bite/.test(Rx.st);
E.rex=()=>!E.on||E.st===3&&car.pos.z>1770||E.st===4&&!cur&&qi<2&&car.pos.z<2090;
E.laser=()=>!E.on&&tours>0||E.st===3&&tours>0&&!busy()&&car.pos.z>1760&&car.pos.z<B0-70&&!LOM.near(car.pos.z+10,car.pos.z+v_()*1.25+60);
// нагоняет настолько, насколько надо сцене; от того, кто едет быстрее 15, не отрывается и не догоняет
E.pace=(v,g)=>{if(E.st===3)return clamp(v*.7+6.6,13,40)+Math.max(0,g-56)*.6;/* едешь быстрее 80, отстаёт; медленнее, догоняет */const w=v+clamp((g-(GAPS[E.st]||50))*.7,-7,9);if(E.st>4)return w;/* нога поднята, идёт битва или он уже заморожен: сзади кусать некому, чудо не тратим */return v<14.5?Math.max(w,14.5):w};
E.zil=dt=>{if(!E.on||E.st===3||E.st===9)return false;const z=zil(),fz=HELP.frozen>0&&E.st<5;stormAt();z.visible=E.st!==7;Z.fire=Math.max(Z.fire,2);const D_=DEMO._.beams;if(D_.on&&E.st!==2){D_.on=0;D_.warn.visible=false;noBeams()}zt+=fz?0:dt;beat+=dt*2;
  if(E.st===2)return true;if(E.st===7)return true;return true};
function body(dt,ps,v){const z=zil();
  if(E.st===4){if(window.WALL&&WALL.hold)[rel,zuT,top_]=WALL.hold;/* сцена на стене дома ставит его рядом */if(HELP.frozen<=0){side_(dt);walk(ps+rel,dt,v+46)}else wt=zuW=null;z.userData.glow(.5);put_(roadYaw(zs),HELP.frozen>0?1e-5:dt,'walk',zv)}
  else if(E.st===5){side_(dt);walk(ps+rel,dt,v+46);z.userData.glow(.8);put_(roadYaw(zs)-.06*sst(0,1.2,t),dt,'walk',zv)}}

// ================= СЦЕНЫ
let tours=0;/* сколько раз доехали до тишины: полоса огня и волна появляются со второго заезда, в первом и без них есть на что смотреть */
const Bq=[[2050,'lob'],[2082,'over']];let lull=0;
function sceneB(dt,ps,v){if(cur){cur.t+=HELP.frozen>0?0:dt;const c=cur,T=c.t;
    if(c.k==='wave'||c.k==='wave2'){rel=-52;const N=2;if(c.n<N&&T>c.n*1.45+.2){c.n++;wave(c.k==='wave'?.62+.14*c.n:1.05);thud(1);if(c.n===1&&c.k==='wave')say('Дорога пошла волной','Держи прямо и не сбрасывай',2.4)}sh=c.k==='wave2'?.75:.25;if(T>N*1.45+.6)cur=null}
    else if(c.k==='over'){sh=T<5.4?.8:.2;rel=lerp(-46,13,sst(.3,3.1,T))-60*sst(5.2,7.4,T);top_=sst(.2,1.5,T);if(T>.5)once('over',()=>say('Он сейчас наступит','',1.8));if(T>3.4&&!c.r){c.r=1;roar(1)}if(T>7.4)cur=null}
    else if(c.k==='lob'){rel=-56;sh=.2;if(c.n<1&&T>.1){c.n++;lob()}if(T>1.4)cur=null}
    if(cur===null)qi++}
  else if(qi<Bq.length){const[s,k]=Bq[qi];if(k==='wave'&&!tours||k==='lob'&&ps>s&&(!(Rx&&Rx.st==='fed')||ROADS._.used||POLE.k>.3)){qi++;return}/* телевизор он кидает один раз и только под нос сытому динозавру (roads.js) *//* едешь тихо: до телевизоров далеко, дорога вздрагивает ещё раз */if(k==='lob'&&!said.w2&&ps<s-28&&HELP.frozen<=0){if((lull+=dt)>.8){said.w2=1;lull=0;qi--;cur={k:'wave2',t:0,n:0};return}}else lull=0;if(k==='over'?ps>2190:ps>s+130){qi++;return}if(ps>s&&!(busy()&&ps<2230)){if(busy())Rx.st='leave',Rx.t=3;cur={k,t:0,n:0}}else rel=-56}
  if(ps>B1&&(!cur||cur.k!=='over'||cur.t>5)&&!junk.some(j=>j.on&&j.s>ps-3)){/* в самый тёмный миг шутка про телевизор не прилетает */E.st=5;t=0;cur=null;TEACH.cb=go;gz=Math.max(gz,ps-120);sneg('Темнеет. Мне это не нравится',2.2)}}
// первая погоня: он ломает дорогу впереди, потом динозавр; подошёл вплотную, и тень с рогами накрывает дорогу
let ta=0;Object.defineProperty(E,'t3',{get:()=>ta});function sceneA(dt,ps){if(HELP.frozen<=0)ta+=dt;/* сперва кто это и что делать, дорогу ломает после (lom.js) */if(ta>.4)once('goal',()=>say('Это Старый год','Держи газ, уезжай к Деду',3.2));sh=clamp(1-(Z.gap-10)/22,0,1)}
function hopeless(dt,ps){t+=dt;sh=1;rel=lerp(-46,-7,sst(.1,2.0,t));zuT=.6*ZS*UN*sst(1.45,2.3,t);/* сперва ноги проходят по бокам, потом лапа заносится сбоку: камера не попадает внутрь */top_=1;foot=sst(1.25,2.2,t);kill(DARK,dt,.07);if(t>1.5)once('r5',()=>roar(1));
  if(t>3.3&&TEACH.on!=='year'&&TEACH.cb===go)TEACH.ask('year','Всё. Приехали в прошлый год','Над крышей нога. Остаётся гудеть',TC()?'ГУДОК':'G',go)}
// гудок услышан
function go(){if(E.st!==5)return;E.st=6;feet(0);gr.k=1;topS=topV=0;t=0;blast=0;passed=0;m0=null;const ps=car.pos.z;sfx('horn',1);if(!(window.MUZ&&MUZ.boy))sfx('chimes',.5);NY.cheer(0);calN=0;foot=top_=0;Z.z=Math.min(Z.z,ps-58);E.auto=true;CLASH.start()}
// на дороге чисто: ни телевизоров, ни волн, ни ящера перед камерой схватки. back: друг догоняет нас сзади
function sweep(back){const ps=car.pos.z,m=DEMO._.rex,fr=Rx&&Rx.st==='fed';if(back){if(fr){Rx.s=ps-30;m.visible=true}return}junk.forEach((j,i)=>{j.on=j.land=0;j.g.visible=marks[i].visible=j.w.visible=false});const h=E.add(car.pos.x,ps);for(const w of waves){w.on=0;w.m.visible=false}E.nW=0;car.pos.y-=h;for(const q of ci)q.on=0;if(Rx&&/come|side|bite|leave|fed/.test(Rx.st)){m.visible=false;if(!fr){Rx.st='wait';Rx.t=6}}}
// схватка кончилась: Старый год лежит в поле ледяной статуей, Дед идёт вперёд и встаёт над дорогой воротами
function clashDone(o){zs=o.zs;zu=o.zu;zy=0;t=0;blast=1;near=1e-4;kstep=0;mode='walk';mb=0;m0={s:o.s,u:o.u,y:base(clamp(o.s,S0,S1),clamp(o.u,-90,90))-.4,sc:o.sc,ry:o.ry};DUELO.all=o.self?2:1;
  /* ноги не на столбах гирлянды (они через 60 м) */let q=o.s+84;const r=((q%60)+60)%60;if(r<16)q+=16-r;else if(r>44)q-=r-44;E.SD=Math.min(q,2985)}
const eas=k=>k<.5?2*k*k:1-2*(1-k)*(1-k);
let mode='dance',mb=0,near=0;
function duel(dt,ps,v){if(CLASH.on){kill(DARK,dt,.05);sh=0;CLASH.step(dt,ps);return}t+=dt;const SD=E.SD;sh=0;blast+=dt;kill(DARK,dt,.05);
  {const e0=eas(near);near=clamp(t/3.0,0,1);if(near<1){mode='walk';const e=eas(near),pa=Math.atan2(-US-m0.u,SD-m0.s),d_=Math.cos(lerp(lerp(m0.ry,pa,sst(0,.18,near)),Math.PI,sst(.80,1,near))-pa)/* оборачивается на ходу: дальше пятится */*(e-e0)*Math.hypot(SD-m0.s,US+m0.u)/(.379*lerp(m0.sc,MS,Math.pow(e,.8)))/* .379 своей единицы опорная ступня проходит за долю */;mb+=d_;if(((mb%1)+1)%1<Math.abs(d_))thud(.3+.5*near)}
  else if(kstep<1){mode='side';mb=kstep=Math.min(1,kstep+dt/1.5);if(kstep>.52)once('st1',()=>thud(.8))}else{once('st2',()=>thud(1));mode='gate';mb+=dt*1.6}}
  if(t>1.1)once('zam',()=>say('Замёрз','До весны не пригодится',2.2));
  if(!passed&&ps>SD-17){passed=1;sl=calm?0:1.2;NY.star(cx(SD),base(SD,0)+20,SD,160,16,2.4,2);sneg('Дедушка, ноги выше!',1.4)}
  if(ps>SD+30){E.st=7;t=0;Z.z=ps-62;noBeams();mode='dance'}}
let kstep=0;
// место Деда поверх обычного: с горизонта к дороге
E.moroz=(mor,dt)=>{if(E.st===7){const k=sst(.8,4.4,t);mor.position.y-=210*(1-k);return k<1?{mode:'dance',beat:t*2,near:0}:null}if(E.st!==6)return null;if(CLASH.on)return CLASH.moroz(mor,dt);const k=near,e=eas(k),SD=E.SD,x=mor.position;if(k<=0){m0={s:x.z,u:x.x-cx(x.z),y:x.y,sc:mor.scale.x,ry:mor.rotation.y};return{mode,beat:mb,near:0}}
  const u1=-US+US*sst(0,1,kstep),s=lerp(m0.s,SD,e),u=lerp(m0.u,u1,e),gy=base(clamp(SD,S0,S1),kstep>=1?0:u1)-.3,y1=lerp(base(SD,-US),base(SD,0),kstep)-.4;mor.scale.setScalar(lerp(m0.sc,MS,Math.pow(e,.8)));x.set(cx(s)+u,lerp(m0.y,y1,sst(.1,.8,k)),s);
  const tw=roadYaw(SD);/* идёт вперёд, на месте оборачивается к нам */mor.rotation.y=lerp(lerp(m0.ry,Math.atan2(-US-m0.u,SD-m0.s),sst(0,.18,k)),Math.PI,sst(.80,1,k))+tw;return{mode,beat:mb,near:.4+.6*k}};
// тишина: гирлянды загораются по одной и ведут дальше
const SCL=[523,587,659,784,880,1047,1175,1319];let li=0;
function calmD(dt,ps){t+=dt;const a=NY.GU.lit.value;sh=0;calN=0;if(t<.1){gz=Math.max(gz,DARK);a.set(ps-90,ps+20);li=0;clk=.9;RADIO.mood('talk')}
  if((clk-=dt)<0&&a.y<3520){clk=.42;a.y=(Math.floor((a.y+8)/60)+1)*60+3;const f=SCL[li++%SCL.length];tone(f,f,.7,.07,2600,'sine');tone(f*2,f*2,.35,.02,3000,'sine');lampT=0}
  if(t>2)once('q1',()=>sneg('Тихо как. Даже радио стесняется',3));if((t>5.2||t>.8&&ps>D1-190)&&ps<D1-50)once('q2',()=>ded('Езжайте по огонькам. Он к утру оттает',2.6));
  for(let i=0;i<2;i++)if(RND()<dt*16)emit(car.pos.x+(RND()-.5)*26,car.pos.y+7+RND()*5,ps+RND()*42,(RND()-.5)*.6,-.9,(RND()-.5)*.6,.62,.70,.82,.8,.07+RND()*.08,4.5,.12,0);
  /* пять секунд тишины на любой скорости */if(t>5.4&&ps>D1-60||ps>D1+4)out()}
function out(){const was=E.st;if(was===7)tours++;t=0;DUELO.reset();cls(0);CLASH.stop();E.auto=false;E.st=9;E.on=false;sh=0;foot=top_=0;calN=0;noBeams();TEACH.cb=null;for(const q of ball){q.on=0;q.m.visible=false}for(const w of waves){w.on=0;w.m.visible=false}E.nW=0;junk.forEach((j,i)=>{j.on=j.land=0;j.g.visible=marks[i].visible=j.w.visible=false});NY.GU.lit.value.set(0,0);gz=-1e5;lamps();
  const z=zil();feet(1);gr.k=1;if(zm)zm.emissiveIntensity=0;storm().scale.set(1,1,1);z.visible=true;z.scale.setScalar(Z0);z.rotation.set(0,0,0);if(Z&&DEMO.st===2){Z.z=Math.min(Z.z,car.pos.z-50);Z.fire=Math.max(Z.fire,3.5);DEMO.dark.value=Z.z;if(was===7)RADIO.mood('chase')}}

// ================= ПРИМЕТЫ И ВЗГЛЯД НАЗАД
function omen(dt,ps){t+=dt;if(gz<ps-300)gz=ps-190;kill(ps+170,dt,.42);DEMO.dark.value=gz;
  if(t<.1){RYK.warm();window.SHAGI&&SHAGI.warm();RADIO.mood('talk');say('Радио закашлялось','Гирлянды гаснут по одной',2.6)}
  /* гирлянда искрит, как плохая проводка: гул сети и щелчки, полторы секунды */if(t<1.5&&(tone_-=dt)<0){tone_=.09+RND()*.22;tone(100,100,.10,.10,520,'square');if(A&&!muted)A.thump(1500,.10,.03)}
  /* миг тишины, и сзади рычит кто-то размером с дом */if(t>1.4&&!rq){rq=1;RADIO.levels({radio:.22},.12)}
  if(t>1.8)once('ryk',()=>{if(!RYK.go(1.25,.86,.25))DEMO._.roar(1);thud(1);jolt(.12);if(!calm)car.v.y+=.12;say('Р-Р-Р-Р-Р','Это сзади. И это не мотор',1.6);for(let i=0;i<46;i++)emit(car.pos.x+(RND()-.5)*22,car.pos.y+5+RND()*4,ps+RND()*30,(RND()-.5),-1.5-RND()*2,(RND()-.5),.7,.78,.9,.8,.06+RND()*.12,2.2,2,.6)/* с веток осыпается снег */});
  if((due-=dt)<0){due=Math.max(.62,1.25-t*.14);if(t<1.2||t>3.2)shag(clamp(.25+t*.17,.3,1),Math.max(35,150-t*22),0,sd_=-sd_);if(!calm)car.v.y+=.08}
  if(t>3.3)once('om',()=>sneg('Это не проводка',2))}
E.omen=()=>E.st===1&&t>1.7&&!dead;/* рык уже был: в зеркале тёмная фигура */E.pre=dt=>{if(E.st===0&&car.pos.z>1900)return true;if(E.st===0){E.st=1;t=0}return t>4.8&&(POLE.air<=0||t>7)};
E.start=(z,r)=>{Z=z;Rx=r;E.on=true;said={};cur=null;qi=0;shots=ni=0;zt=0;near=blast=kstep=passed=0;DUELO.all=0;stepD=0;foot=top_=topS=topV=0;zu=zuT=zuV=uv=0;zy=0;zv=wv=v_();wt=zuW=null;gr.k=1;gyZ=1e9;const ps=car.pos.z;gz=Math.max(gz,ps-60);for(const q of traffic.slice())if(!q.park&&!q.keep&&q.z>ps-60&&q.z<ps+140)take(q);
  if(ps>2320){E.st=ps>D1-60?9:4;zs=ps-60;rel=-56;qi=ps>2430?3:2;if(E.st===9)E.on=false;zil().scale.setScalar(E.on?ZS:Z0);return}
  E.st=2;shT=0;zil().userData.phase&&zil().userData.phase(.93);/* удары на .15 и 1.05 с попадают в касания */E.auto=true;zs=ps-112;zu=clamp(ps_u(),-24,0)*.6;Z.z=ps-126;Z.gap=126;Rx.t=6;put_(Math.atan2(car.pos.x-cx(zs)-zu,ps-zs),0,'walk',29,Z0);/* первый же кадр взгляда назад: он уже на месте, а не там, где стоял с прошлого раза */tone(55,38,2.6,.3,200,'sine')};
const LEN=()=>calm?2.4:3.4;E.cut=()=>{if(E.st===2)shT=99};// оглядку уже показал ролик
function look(ps,dt){// зверь живёт в почти настоящем времени, машина едет в замедлении
  const z=zil(),T=shT,S=storm(),d=raw*.75;zs+=raw*22*lerp(1,.45,sst(1.8,2.4,T));Z.z=zs-14;stormAt();zt+=d;S.u.k.value=lerp(.45,1,sst(.2,1.1,T));S.u.fl.value=T<1.05?.0:Math.max(0,1.5*Math.exp(-(T-1.05)*3.2))*(calm?.35:1)+(T>2?.35:0);z.userData.glow(T<1?.35:.95);put_(Math.atan2(car.pos.x-cx(zs)-zu,ps-zs),d,T>1.75?'fire':'walk',29,Z0);if(T>.15)once('s0',()=>shag(1,30,0,1));if(T>1.05)once('s1',()=>{shag(1,25,0,-1);pop(.55,.7,1,.8)});if(T>2.0)once('s2',()=>{RYK.go(1.5,.8)||DEMO._.roar(1);say('Старый год','Он ещё не закончился',.95)})}
E.shot=dt=>{if((CLASH.on||CLASH.back>0)&&(state==='play'||state==='pause')){shake*=Math.exp(-dt*7);return CLASH.shot(dt)}if(E.st!==2||state!=='play'&&state!=='pause')return false;const c=car,T=shT,L=LEN(),y=roadYaw(c.pos.z),p=por(),k=calm?.6:clamp(T/L,0,1),fx=Math.sin(y),fz=Math.cos(y),d=(p?11.5:9.2)-1.6*k,o=(p?1.4:3.1)-.8*k;
  cam.position.set(c.pos.x+fx*d+fz*o,0,c.pos.z+fz*d-fx*o);cam.position.y=Math.max(c.pos.y+.35,height(cam.position.x,cam.position.z)+.75);const z=zil(),h=calm?.6:sst(.7,2.0,T);v1.copy(c.pos);v1.y+=1.3;v2.copy(z.position);v2.y+=Z0*lerp(.35,.52,h);v3.copy(v1).sub(cam.position).normalize();v4.copy(v2).sub(cam.position).normalize();v3.lerp(v4,lerp(.30,.66,h)).add(cam.position);
  /* v3 всего в метре от камеры: сдвиг до lookAt крутил взгляд, поэтому качаем после и гасим shake здесь же */shake*=Math.exp(-dt*7);cam.up.set(0,1,0);cam.lookAt(v3);if(!calm)cam.position.y+=QUAKE.y*.6;const f=p?64:lerp(44,54,h);cam.fov=f;cam.updateProjectionMatrix();camA=null;return true};
// пока смотрим назад, машина держит дорогу сама
E.drive=dt=>CLASH.on||CLASH.back>0?CLASH.drive(dt,hold_):hold_(dt);
const hold_=dt=>{const c=car,ps=c.pos.z,v=v_(),pz=poleZ(ps),u=ps_u(),pole=pz&&u<-9,uw=pole?poleC(pz,ps+v*.4):clamp(u,-2.4,2.4),want=roadYaw(ps+v*.3)+clamp((uw-u)*.10,-.22,.22),e=Math.atan2(Math.sin(want-c.yaw),Math.cos(want-c.yaw)),q=clamp(e*5-c.w.y*.5,-1,1);c.inp=(c.inp||0)+clamp(q-(c.inp||0),-dt*6,dt*6);c.steer+=clamp(c.inp*.10-c.steer,-dt,dt);c.thr+=((v<19?.8:.15)-c.thr)*Math.min(1,dt*4);c.brk+=((v>25?.3:0)-c.brk)*Math.min(1,dt*6);c.hand=0;c.rev=false};
// настоящие секунды кадра приходят сюда, отсюда же замедление
E.slow=dt=>{raw=dt;let w=1;if(CLASH.on)return sk=CLASH.slow(dt);if(CLASH.after(dt)&&E.st===6)E.auto=false;if(E.st===2){shT+=dt;w=calm?.35:.30;if(shT>LEN()){E.st=3;E.auto=false;camA=null;yaw=pitch=0;dragT=9;sk=.5;t=0;zs=car.pos.z-60;zil().scale.setScalar(Z0);feet(1);Z.fire=5.6;Rx.t=POLE.k>.3||ps_u()<-9?3.2:6.8;ta=0;if(tours)Z.fire=.9;/* полоса огня успевает до первого разлома */Z.z=car.pos.z-58}else return sk=w}else if(sl>0){sl-=dt;w=.35}sk+=(w-sk)*Math.min(1,dt*(w<sk?10:3.5));return sk>.995?1:sk};

// ================= КАМЕРА: шире и выше, руль остаётся у игрока
const CAM={3:[.8,.3,.5,3],4:[2,.7,.8,7],over:[3.6,-.2,4.6,15],lob:[2,1,1,8],5:[3.4,-.7,5.4,17],6:[3.2,.2,3,14],7:[1.6,.4,1.4,6]};
function frame_(dt,ps){let c=E.on?CAM[cur&&CAM[cur.k]?cur.k:E.st]||[0,0,0,0]:[0,0,0,0],up=c[2];let fv=c[3];if(E.st===6&&near>.2){const d=Math.max(30,E.SD-ps+10);if(!passed)fv=lerp(17,por()?6:-9,sst(80,235,d));up=clamp(Math.atan2(MS*1.12,d),.05,.36)*11}if(E.st===6&&passed)up=1.2;const k=1-Math.exp(-dt*1.5),p=por()?.7:1;E.d+=(c[0]-E.d)*k;E.h+=(c[1]-E.h)*k;E.up+=(up-E.up)*k;E.f+=(fv*p-E.f)*k;if(!E.on&&Math.abs(E.f)<.01)E.d=E.h=E.up=E.f=0}

// ================= ШАГ
E.step=(dt,play)=>{const ps=car.pos.z,v=v_();/* едешь тихо: до нот ещё далеко, подсказываем, что впереди */if(play&&!dead&&E.st===9&&!E.on&&DEMO.st===2&&ps<3070&&v<14&&(t+=dt)>4)once('q3',()=>sneg('Слышишь? Впереди гирлянды настраивают',2.4));if(play&&E.st===0&&DEMO.st===1&&!dead&&ps>A0&&ps<1900&&!NOTES.on){E.st=1;t=0;due=.3;RYK.warm();window.SHAGI&&SHAGI.warm()}
  if(E.st===1){if(DEMO.st===1&&play)omen(dt,ps)}if(rq===1&&(E.st!==1||t>4.5||dead)){rq=2;if(E.st<2)RADIO.levels({radio:1},.4)}
  if(DEMO.st!==2)feet(0);/* дальше у него другие хозяева: площадь, небо */
  if(!E.on){if(E.d||E.f)frame_(dt,ps);if(E.st===1&&(lampT-=dt)<0){lampT=.1;lamps()}if(shade.visible)stepShade(dt);if(air>0)level(dt);return}
  if(DEMO.st!==2||ps>D1+60){out();return}
  if(play&&!dead){if(E.st===2)look(ps,dt);else if(E.st===3){sceneA(dt,ps);if(ps>B0&&(!busy()||ps>2230)){E.st=4;{const p=zil().position;Object.assign(gr,{k:0,s:p.z,x:p.x,sc:zil().scale.x/ZS,ya:zil().rotation.y})}zs=ps-60;rel=-56;zu=zuT=zuV=uv=0;zv=wv=v;wt=zuW=null;topS=topV=0;gyZ=gr.s;gyS=zil().position.y+.012*Z0;roar(.6);calN=26}}else if(E.st===4){sceneB(dt,ps,v)}else if(E.st===5)hopeless(dt,ps);else if(E.st===6)duel(dt,ps,v);else if(E.st===7)calmD(dt,ps);
    if(E.st===4||E.st===5)body(dt,ps,v)}
  else if(dead&&E.st===5){TEACH.cb=null}else if(dead&&CLASH.on){CLASH.stop();E.auto=false}
  if(!E.on)return;cls(E.st===2||E.st===6||E.st===4&&cur&&cur.k==='over'?1:0);level(dt);if(play&&!dead&&!E.auto&&E.st>2&&E.st<8){/* метель в лоб: быстрее 24 м/с не разогнаться, на нитро 30, в тишине глубокий снег */const lim=(E.st===7?t>6?24:17:E.st===4?24:20)+(NITRO.fov>2?E.st===7?1:6:0);if(v>lim&&car.wheels.some(w=>w.on)){const k=Math.exp(-dt*Math.min(1.2,(v-lim)*.35));car.v.x*=k;car.v.z*=k}}stepWaves(dt);stepJunk(dt);DUELO.step(dt,play);stepCal(dt);stepShade(dt);stepBalls(dt);frame_(dt,ps);if((lampT-=dt)<0){lampT=.1;lamps()}
  // гирлянды: погасшее впереди не загорается, пока его не проехали
  E.gz=Math.max(Z.z,gz)};
E.late=()=>{if(E.on&&Z)DEMO.dark.value=Math.max(Z.z,gz)};
E.hud=()=>!E.on?'':E.st===4&&cur&&cur.k==='over'?'Старый год: над крышей':E.st===5?'Нога уже здесь':E.st===6?CLASH.on?'':passed?'Проскочили':'Под Дедом проезд':E.st===7?'По огонькам':'';
E.quiet=()=>{cls(0);if(all.length)feet(0);CLASH.stop();CLASH.mend();DUELO.reset();if(!E.st)return;for(const o of all)o.visible=false;for(const w of waves)w.on=0;for(const q of ball)q.on=0;junk.forEach(j=>{j.on=j.land=0});for(const q of ci)q.on=0;E.nW=0;if(E.on)noBeams();E.auto=false;E.d=E.h=E.up=E.f=0;TEACH.cb=null};
E.reset=()=>{if(rq===1)RADIO.levels({radio:1},.2);rq=0;if(!all.length)return;E.quiet();DUELO.all=0;const w=E.st;E.st=0;E.on=false;Z=Rx=null;t=shT=sl=passed=0;sk=1;gz=-1e5;calN=0;sh=0;air=0;said={};cur=null;qi=0;foot=top_=topS=topV=0;feet(0);gr.k=1;near=blast=kstep=0;shade.material.opacity=0;cal.count=0;NY.GU.lit.value.set(0,0);if(w){const z=zil();if(zm)zm.emissiveIntensity=0;storm().scale.set(1,1,1);z.rotation.set(0,0,0);lamps()}};
E._={get tours(){return tours},set tours(v){tours=v},get t(){return t},zt2:()=>shT,get cur(){return cur},get blast(){return blast},waves,junk,get near(){return near},get zs(){return zs},get sk(){return sk},get gz(){return gz}};
E.near=()=>E.st===3||E.st===4&&!(cur&&cur.k==='over'&&cur.t>1.2);
return E})();
