// Заправка «Обочина-Ойл»: бензин кончился строго по сценарию, перед вами сорок шесть машин. Гудок, посох, и очередь либо разъезжается, либо едем прямо по ней. window.AZS
// Стоит между полётом над фурами и деревней. Своё: станция, щит с ценами, очередь, колёса выше капота. Чужую физику не трогаем: радиус колеса на время сцены растёт и возвращается ровно тот же.
window.AZS=(()=>{
const T={on:false,ph:0,_:{}},STOP=867.4,Q0=871.4,Q1=903.2,PMP=915.5,OUT=925,PIT5=5.35,WB=1.15;
// ph: 0 едем как ехали, 1 накат, 2 ждём гудка, 3 выбор, 4 посох, 5 дорога по очереди, 6 колонка, 7 выезд
// очередь: s, u, вид кузова, куда съедет (u), поворот
const ROW=[
 [873.7,-1.9,0,-8.4,-.35],[879.05,-1.9,2,-8.7,.3],[884.4,-1.9,1,-8.3,-.25],[889.75,-1.9,4,-8.6,.2],[895.1,-1.9,3,-8.2,-.3],[900.5,-1.9,0,-6.3,-.10],
 [873.7,1.9,3,8.1,.32],[879.05,1.9,1,8.5,-.28],[884.4,1.9,2,8.0,.25],
 [883.5,-5.7,1,-11.6,.25],[889,-5.7,2,-11.8,-.3],[894.6,-5.7,0,-11.5,.35],
 [891.6,5.9,4,11.6,-.25],[896.3,5.9,3,11.4,.3]];
const KINDS=[['sedan',1],['sedan',2],['six',1],['sedan',4],['gazel',1]];
const TRK=[[895.3,1.95,0,7.2,.05,1],[881,6.0,3,11.6,-.07,2]];
let sc,G,Qg,cars=[],trucks=[],sets=[],heads,berm,berms=[],wheels=[],orb,hose,gun,sign,sg,stx,tick_=0,price=98,cashier,tea,guy,crew=[],faces=null,lmps=[],el,ui,fuelEl;
let t=0,te=0,k=0,way=0,first=true,sel=0,done=true,seen=false,boom=0,wave=-1,idle=0,far=0,say_=0,fire=0,spk=0,snd=null,hid=[],hidOn=null,w0=null,mine=-1,told={},bump_=0,fuel=0,sn=0;
const a=new V3(),b=new V3(),c=new V3(),M=new THREE.Matrix4(),M2=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(0,0,0,'YXZ'),S=new V3(),P=new V3(),O=new THREE.Matrix4().makeScale(0,0,0);
const ded=(x,s=2.4)=>{say('Дед Мороз',x,s);RADIO.say(x,'moroz')},sneg=(x,s=2.4)=>{say('Снегурочка',x,s);RADIO.say(x,'sneg')};
const tone=(...x)=>DEMO._.tone&&DEMO._.tone(...x),boing=(q=1)=>tone(150*q,430*q,.30,.16,1100,'triangle',17),near=()=>Math.abs(car.pos.z-896)<130;
const ease=x=>1-Math.pow(1-clamp(x,0,1),3),hash_=i=>{const x=Math.sin(i*127.1+3.7)*43758.5;return x-Math.floor(x)};

// ================= СБОРКА СЕТОК С ЦВЕТОМ
function mk(list){let n=0;list=list.map(([g,h])=>[g.index?g.toNonIndexed():g,h]);for(const[g]of list)n+=g.attributes.position.count;const p=new Float32Array(n*3),q=new Float32Array(n*3),u=new Float32Array(n*2),cl_=new Float32Array(n*3),C=new THREE.Color();let i=0;
  for(const[g,h]of list){const m=g.attributes.position.count;p.set(g.attributes.position.array,i*3);q.set(g.attributes.normal.array,i*3);if(g.attributes.uv)u.set(g.attributes.uv.array,i*2);C.set(h).convertSRGBToLinear();for(let j=0;j<m;j++)cl_.set([C.r,C.g,C.b],(i+j)*3);i+=m}
  const o=new THREE.BufferGeometry();for(const[k,v,z]of[['position',p,3],['normal',q,3],['uv',u,2],['color',cl_,3]])o.setAttribute(k,new THREE.BufferAttribute(v,z));return o}
const box=(w,h,d,x=0,y=0,z=0)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z),cyl=(r0,r1,h,x=0,y=0,z=0,n=14)=>new THREE.CylinderGeometry(r0,r1,h,n).translate(x,y,z);
const FNT='"Sofia Sans Extra Condensed","Arial Narrow",sans-serif';

// ================= ЩИТ С ЦЕНАМИ: виден с полусотни метров
const PRICE=[['МАНДАРИНЫ','95'],['ОЛИВЬЕ',null],['СНЕГ ДИЗ.','56'],['ПОДАРОК Б/У','31']];
function drawSign(){const w=640,h=864,x=stx;x.fillStyle='#0a1a2e';x.fillRect(0,0,w,h);x.fillStyle='#b3151b';x.fillRect(0,0,w,160);x.fillStyle='#fff3d6';x.textAlign='center';x.textBaseline='middle';fit('ОБОЧИНА-ОЙЛ',w/2,84,592,130,'#fff3d6');
  PRICE.forEach(([n,p],i)=>{const y=230+i*140;x.fillStyle=i%2?'#0d2138':'#081423';x.fillRect(0,y-70,w,140);x.textAlign='left';fit(n,22,y+4,400,124,'#ffffff');x.textAlign='right';fit(p===null?String(price):p,w-22,y+4,190,138,'#ffd23c')});
  x.fillStyle='#8c1218';x.fillRect(0,h-142,w,142);x.textAlign='center';fit('ЧУДО: НЕТ ЗАВОЗА',w/2,h-68,600,112,'#ffe9c4');
  function fit(s,X,Y,W,H,c){x.font='800 '+H+'px '+FNT;const m=x.measureText(s).width,q=Math.min(1,W/m);x.save();x.translate(X,Y);x.scale(q,1);x.fillStyle=c;x.fillText(s,0,0);x.restore()}}

// ================= СТАНЦИЯ
const pt=(s,u,y,o)=>{o=o||new V3();return o.set(cx(s)+u,base(s,-5)+y,s)};
function station(){G=new THREE.Group();G.visible=false;sc.add(G);const y0=base(PMP,-5),yaw=roadYaw(PMP),g=new THREE.Group();g.position.set(cx(PMP),y0,PMP);g.rotation.y=yaw;G.add(g);
  // площадка поверх кювета
  {const N=12,K=8,p=[],ix=[],uv=[];for(let i=0;i<=N;i++)for(let j=0;j<=K;j++){const s=904+i*2.05,u=-6.2-j*1.9,e=i===0||i===N||j===K;p.push(cx(s)+u,e?base(s,u)-.3:Math.max(base(s,u),base(s,-6.2))+.03,s);uv.push(j/2,i/2);if(i<N&&j<K){const q=i*(K+1)+j;ix.push(q,q+1,q+K+1,q+1,q+K+2,q+K+1)}}
   const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(p,3));o.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));o.setIndex(ix);o.computeVertexNormals();if(o.attributes.normal.getY(20)<0){for(let i=0;i<ix.length;i+=3){const q=ix[i];ix[i]=ix[i+1];ix[i+1]=q}o.setIndex(ix);o.computeVertexNormals()}const m=new THREE.Mesh(o,std({color:0x4b5058,roughness:.95,snow:.7}));m.receiveShadow=true;G.add(m)}
  const L=[],W='#e8ebee',R='#b3151b',D='#23282d';
  // навес: крыша нависает над правой полосой, колонны за обочиной
  for(const z of[-5.6,5.6])for(const x of[-6.9,-14.6]){L.push([cyl(.17,.2,5.8,x,2.9,z),W]);for(let i=0;i<4;i++)L.push([cyl(.185,.185,.45,x,.7+i*1.4,z),R])}
  L.push([box(16,.62,14.4,-8.2,6.1,0),W],[box(16.12,.2,14.52,-8.2,5.9,0),R],[box(16.4,.34,14.8,-8.2,6.56,0),'#eef3f8']);
  // островки и колонки
  for(const z of[-2.8,2.8]){L.push([box(1.1,.2,2.6,-5.75,.1,z),'#8d949a'],[box(.62,1.75,.95,-5.75,1.05,z),R],[box(.66,.5,.99,-5.75,1.62,z),W],[box(.68,.1,1.02,-5.75,1.98,z),'#eef3f8'],[box(.12,.5,.10,-5.40,1.1,z+.3),D])}
  // будка с окошком
  L.push([box(5.4,3.3,9,-17.4,1.65,.3),'#d9c9a4'],[box(5.7,.35,9.4,-17.4,3.45,.3),'#eef3f8'],[box(5.45,.8,9.05,-17.4,.4,.3),'#7a2a22'],[box(.1,2.2,1.05,-14.66,1.15,-2.8),'#5a3a22'],[box(.3,.08,3.0,-14.6,1.12,1.6),'#8d949a']);
  // ноги щита
  const h=new THREE.Mesh(mk(L),std({vertexColors:true,color:0xffffff,roughness:.6,snow:.5}));h.castShadow=true;h.receiveShadow=true;g.add(h);
  // светится: окно, потолок, экраны колонок
  const Y=[[box(.06,1.15,2.8,-14.66,1.78,1.6),'#ffcf7a'],[box(.5,.05,10,-3,5.78,0),'#fff2d0'],[box(.5,.05,10,-10.5,5.78,0),'#fff2d0']];for(const z of[-2.8,2.8])Y.push([box(.02,.3,.6,-5.41,1.62,z),'#7dffb0'],[box(.6,.3,.02,-5.75,1.62,z-.505),'#7dffb0']);
  g.add(new THREE.Mesh(mk(Y),new THREE.MeshBasicMaterial({vertexColors:true})));
  // вывеска на козырьке смотрит на очередь, внизу номер
  const lbl=(w,H,W_,H_,x,y,z,f)=>{const tx=canvasTex(w,H,f),m=new THREE.Mesh(new THREE.PlaneGeometry(W_,H_),new THREE.MeshBasicMaterial({map:tx}));m.position.set(x,y,z);m.rotation.y=Math.PI;g.add(m);return m};
  lbl(820,96,8.8,1.03,-4.75,6.12,-7.28,(x,w,h)=>{x.fillStyle='#0a1a2e';x.fillRect(0,0,w,h);x.font='800 92px '+FNT;x.textBaseline='middle';x.textAlign='left';x.fillStyle='#ffd23c';x.fillText('ОБОЧИНА-ОЙЛ',30,52);x.fillStyle='#ff5a3c';x.fillText('ОЧЕРЕДЬ 47',452,52)});
  {const m=lbl(256,128,1.5,.75,-14.6,2.75,1.6,(x,w,h)=>{x.fillStyle='#fff3d6';x.fillRect(0,0,w,h);x.fillStyle='#b3151b';x.textAlign='center';x.textBaseline='middle';x.font='800 58px '+FNT;x.fillText('ПЕРЕРЫВ',w/2,38);x.fillStyle='#1c2226';x.font='800 40px '+FNT;x.fillText('ДО ВЕСНЫ',w/2,92)});m.rotation.y=Math.PI/2}
  // кассирша чуть двигается в окне
  cashier=new THREE.Mesh(mk([[new THREE.SphereGeometry(.17,12,10).translate(0,.52,0),'#c08a6e'],[new THREE.SphereGeometry(.2,12,10).scale(1,.9,1).translate(-.03,.6,0),'#8a3a1c'],[new THREE.SphereGeometry(.34,12,10).scale(.8,1,1.1),'#b3151b']]),new THREE.MeshBasicMaterial({vertexColors:true,color:0x9a9a9a}));if(window.LYUDI){cashier.geometry=LYUDI.still('sid',.50).translate(0,-.80,-.03).rotateY(Math.PI/2);cashier.material=new THREE.MeshBasicMaterial({map:LYUDI._.TXL.d,color:0xb8a894})}cashier.position.set(-14.6,1.55,1.6);g.add(cashier);
  // щит с ценами
  {const cv=document.createElement('canvas');cv.width=640;cv.height=864;cv.__keep=1;stx=cv.getContext('2d');drawSign();sign=new THREE.CanvasTexture(cv);sign.encoding=THREE.sRGBEncoding;sign.anisotropy=8;sg=new THREE.Group();const s=899.3,u=-10;sg.position.set(cx(s)+u,base(s,-6)-.9,s);sg.rotation.y=roadYaw(s)+Math.PI+.12;sg.scale.setScalar(1.22);
   const f=new THREE.Mesh(mk([[box(.28,2.6,.28,-1.9,.8,-.25),'#8d949a'],[box(.28,2.6,.28,1.9,.8,-.25),'#8d949a'],[box(5.7,7.55,.34,0,5.5,-.2),R],[box(5.9,.3,.6,0,9.4,-.2),'#eef3f8']]),std({vertexColors:true,color:0xffffff,roughness:.6,snow:.6}));f.castShadow=true;sg.add(f);const m=new THREE.Mesh(new THREE.PlaneGeometry(5.35,7.22),new THREE.MeshBasicMaterial({map:sign}));m.position.set(0,5.5,.0);sg.add(m);G.add(sg);
   const Z=NY.strand(),V=[[-2.85,1.75],[2.85,1.75],[2.85,9.25],[-2.85,9.25]].map(([x,y])=>new V3(x,y,.1));for(let i=0;i<4;i++)Z.line(V[i],V[(i+1)%4],0,.55,i%3);sg.add(Z.pts())}
  {const Z=NY.strand(),y=5.85,V=[[-.1,-7.35],[-.1,7.35],[-16.3,7.35],[-16.3,-7.35]].map(([x,z])=>new V3(x,y,z));for(let i=0;i<4;i++){const p=V[i],q=V[(i+1)%4],n=4;for(let j=0;j<n;j++)Z.line(p.clone().lerp(q,j/n),p.clone().lerp(q,(j+1)/n),.32,.42,(i+j)%3)}g.add(Z.pts())}
  for(const[s,u,y,c,i]of[[PMP-1,-5,5.6,[1,.86,.62],1.1],[PMP+4,-11,5.6,[1,.86,.62],1],[899,-6.5,9,[.8,.88,1],.6],[880,-1,6,[1,.42,.22],.8]]){const l={...{x:cx(s)+u,y:base(s,-5)+y,z:s},c,i,ny:1,off:true};lmps.push(l);LAMPS.push(l)}
  // шланг: дуга от колонки к бачку
  hose=new THREE.Mesh(new THREE.BufferGeometry(),std({color:0xff7a1a,roughness:.5,snow:0,emissive:0xc24a00,emissiveIntensity:.5}));hose.frustumCulled=false;hose.visible=false;G.add(hose)}

// ================= ОЧЕРЕДЬ: кузова общие, рисуются пачками
function cloneMat(m){const n=m.clone(),d=Object.getOwnPropertyDescriptor(m,'onBeforeCompile'),f=m.onBeforeCompile,q=m.customProgramCacheKey;n.onBeforeCompile=f;n.customProgramCacheKey=q;if(m.uniforms)n.uniforms=m.uniforms;if(d&&MATS.includes(m))MATS.push(n);return n}
function queue(){Qg=new THREE.Group();Qg.visible=false;sc.add(Qg);const mats=new Map();
  cars=ROW.map(([s,u,v,u1,r],i)=>({i,s,u,v,s0:s,u0:u,u1,r1:r,r:0,k:0,sy:1,vy:0,y:0,x:0,z:0,rb:i===9?Math.PI:0,on:0,head:0,ht:0,tilt:0,hgt:0,len:0,wid:0,puff:hash_(i)*2,shake:hash_(i+40)*6}));
  KINDS.forEach(([kd,v],n)=>{const own=cars.filter(c=>c.v===n);if(!own.length)return;const g=AUTO.make(kd,v),d=g.userData;d.brake(true);d.lights(false);for(const c of own){c.hgt=d.hgt||1.4;c.len=d.len;c.wid=d.wid}g.updateMatrixWorld(true);
    g.traverse(o=>{if(!o.isMesh||!o.visible)return;let m=mats.get(o.material);if(!m){m=cloneMat(o.material);mats.set(o.material,m)}const im=new THREE.InstancedMesh(o.geometry,m,own.length);im.frustumCulled=false;im.castShadow=o.castShadow&&o.geometry.attributes.position.count>900;im.receiveShadow=o.receiveShadow;im.renderOrder=o.renderOrder;Qg.add(im);sets.push({im,own,loc:o.matrixWorld.clone()})})});
  trucks=TRK.map(([s,u,v,u1,r,q],i)=>{const g=AUTO.make('truck',v),d=g.userData;d.brake(true);d.lights(true);Qg.add(g);return{tr:1,i:20+i,g,s,u,s0:s,u0:u,u1,r1:r,r:0,k:0,sy:1,vy:0,on:0,ht:0,hgt:3.9,len:d.len,wid:d.wid,puff:q,shake:q*2,tilt:0}});
  // водители: голова в ушанке и кулак, вылезают из окна
  heads=new THREE.InstancedMesh(mk([[new THREE.SphereGeometry(.13,12,10).translate(0,.16,0),'#c98d6e'],[cyl(.15,.155,.13,0,.27,0),'#5b4632'],[new THREE.SphereGeometry(.15,12,8,0,6.3,0,1.6).translate(0,.32,0),'#4a3827'],[box(.05,.17,.12,.14,.14,0),'#5b4632'],[box(.05,.17,.12,-.14,.14,0),'#5b4632'],[new THREE.SphereGeometry(.2,10,8).scale(1,.9,.8).translate(0,-.12,0),'#3b4a63'],[cyl(.05,.06,.5,.26,.10,0),'#3b4a63'],[new THREE.SphereGeometry(.075,8,6).translate(.26,.38,0),'#c98d6e'],[box(.03,.03,.03,0,.15,-.13),'#a8543c']]),std({vertexColors:true,color:0xffffff,roughness:.9,snow:0}),16);heads.frustumCulled=false;Qg.add(heads);for(let i=0;i<16;i++)heads.setMatrixAt(i,O);
  // высовываются живые: трое разных по очереди
  if(window.LYUDI)faces=['dal','ryb','zap'].map(n=>{const o=new THREE.InstancedMesh(LYUDI.still(n,1.07,(arm)=>arm(0,[1.9,.25,0,1.0,.1])).translate(0,-1.14,0).rotateY(Math.PI),LYUDI.mat(),16);o.frustumCulled=false;Qg.add(o);for(let i=0;i<16;i++)o.setMatrixAt(i,O);return o});if(faces)heads.visible=false;
  // сугробы вдоль обочин: сбоку не пролезть. Съехавшие машины въезжают в них носом
  const B=[];for(let s=846;s<=900;s+=2.6)B.push([s,-7.7,1.05]);for(let s=846;s<=871;s+=2.6)B.push([s,7.4,1.1]);for(let s=890;s<=902;s+=2.7)B.push([s,7.9,.95]);
  const bg=new THREE.SphereGeometry(1,18,12);{const p=bg.attributes.position;for(let i=0;i<p.count;i++){a.fromBufferAttribute(p,i);const q=1+.16*noise(a.x*2.1+a.y,a.z*2.1+4)+.06*noise(a.x*5,a.z*5+a.y*4);p.setXYZ(i,a.x*q,Math.max(-.2,a.y*q),a.z*q)}bg.computeVertexNormals()}
  berms=B.map(([s,u,h],i)=>({s,u,h:h*(.8+.4*hash_(i)),r:1.5+.4*hash_(i+9),k:1,a:hash_(i+5)*6}));const n0=berms.length;for(const q of[...cars,...trucks])berms.push({s:q.s0,u:q.u1+Math.sign(q.u1)*(q.tr?1.7:1.2),h:q.tr?1.9:1.25,r:q.tr?3.4:2.0,k:0,a:q.i,q});
  const bm_=std({color:0xdfe8f2,roughness:.95,snow:0});bm_.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <fog_vertex>','#include <fog_vertex>\nvAirP=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;');snowSkin(s);/* надутый сугроб, а не куча камней: мягче рельеф, светлее */s.fragmentShader=s.fragmentShader.replace('snL_(vAirP.xz,1.)','snL_(vAirP.xz,.3)').replace('snB_(L_,9.,vAirP.xz);','mix(snC_(L_.z),vec3(.70,.735,.785),.5);').replace('vec4(L_.x,0.,L_.y,0.)','vec4(L_.x,0.,L_.y,0.)*.55')};bm_.customProgramCacheKey=()=>'azsberm';berm=new THREE.InstancedMesh(bg,bm_,berms.length);berm.frustumCulled=false;berm.receiveShadow=true;berm.castShadow=false;G.add(berm);berms.n0=n0;
  // чай на капоте и тот, кто вышел размяться
  tea=MAN_('sid',()=>SCULPT.babushka(0),{nobox:1});guy=MAN_('dal',()=>SCULPT.man(2));for(const g of[tea,guy])Qg.add(g);
  // заправщик у колонок и двое у окошка, где перерыв до весны
  if(window.LYUDI)for(const[n,s,u,ry,m]of[['zap',910.6,-7.3,2.75,'wave'],['bab',916.6,-12.4,-1.75,'fist'],['ryb',914.6,-11.9,2.3,'stand']]){const g=LYUDI.make(n);g.position.set(cx(s)+u,Math.max(base(s,u),base(s,-6.2)),s);g.rotation.y=roadYaw(s)+ry;Qg.add(g);crew.push({g,an:{mode:m,t:s%7,speed:0}})}
  tea.userData.mug=new THREE.Mesh(mk([[cyl(.05,.045,.11),'#e8ebee'],[cyl(.045,.045,.01,0,.055,0),'#6b2f12']]),std({vertexColors:true,color:0xffffff,snow:0}));tea.add(tea.userData.mug);tea.userData.mug.position.set(.10,.72,.36);if(window.LYUDI)tea.userData.mug.visible=false/* чашка уже в руке */}
function bermPut(){let ch=0;berms.forEach((q,i)=>{if(q.p===q.k)return;q.p=q.k;ch=1;const y=Math.max(base(q.s,q.u),-99);M.compose(P.set(cx(q.s)+q.u,y-.25+(-.6)*(1-q.k),q.s),Q.setFromEuler(E.set(0,q.a,0)),S.set(q.r,Math.max(.01,q.h*q.k),q.r));berm.setMatrixAt(i,q.k>.01?M:O)});if(ch)berm.instanceMatrix.needsUpdate=true}

// где стоит, как сплющена и как наклонена каждая
function carPut(q){const u=q.u,s=q.s,y=Math.max(base(s,u),base(s,Math.sign(u)*7.4)-.35)+(q.k>0?.10*Math.min(1,q.k):0),x=cx(s)+u;q.x=x;q.z=s;q.y=y;const j=q.on||T.ph>7?0:.006*Math.sin(U.t.value*23+q.shake);const tl=q.tilt+j-(q.tr||q.on?0:.10*lean(s)*clamp((1-q.sy)*1.9,0,1));E.set(Math.atan2(base(s+1.4,u)-base(s-1.4,u),2.8)*(q.rb?1:-1)+q.tilt*.4,roadYaw(s)+q.r+(q.rb||0),q.rb?-tl:tl,'YXZ');Q.setFromEuler(E);const w=Math.max(.82,1+(1-q.sy)*(q.tr?.5:.95));/* сплющило: раздалась в стороны, под оба колеса */M.compose(P.set(x,y,s),Q,S.set(w,q.sy,1+(1-q.sy)*.06))}
function queuePut(){for(const o of sets){let i=0;for(const q of o.own){carPut(q);o.im.setMatrixAt(i++,M2.multiplyMatrices(M,o.loc))}o.im.instanceMatrix.needsUpdate=true}for(const q of trucks){carPut(q);q.g.position.copy(P);q.g.quaternion.copy(Q);q.g.scale.copy(S)}
  let n=0;for(const q of[...cars,...trucks]){const h=q.ht>0?sst(0,.22,q.ht)*(1-sst(2.0,2.5,q.ht)):0;if(h<=.01){heads.setMatrixAt(n++,O);continue}const sd=(q.u<=0?1:-1)*(q.rb?-1:1);/* высовывается в сторону игрока */const w=q.wid/2+(faces&&!q.tr?.01:.08),yy=(q.tr?2.35:q.hgt*.70)*q.sy;a.set(sd*w,yy-.35*(1-h),q.tr?q.len/2-1.1:.05);const y=roadYaw(q.s)+q.r+(q.rb||0);b.set(Math.cos(y)*a.x+Math.sin(y)*a.z,a.y,-Math.sin(y)*a.x+Math.cos(y)*a.z);M.compose(P.set(q.x+b.x,q.y+b.y,q.z+b.z),Q.setFromEuler(E.set(.15*Math.sin(q.ht*13),Math.atan2(cam.position.x-q.x,cam.position.z-q.z)+Math.PI,-.25*sd+.12*Math.sin(q.ht*11),'YXZ')),S.setScalar(h*1.25));heads.setMatrixAt(n++,M)}if(faces)for(let j=0;j<3;j++){const o=faces[j];let c=0;for(let i=j;i<n;i+=3){heads.getMatrixAt(i,M);if(Math.abs(M.elements[0])+Math.abs(M.elements[2])>1e-4)o.setMatrixAt(c++,M)}if(!c)o.setMatrixAt(c++,O);o.count=c;o.instanceMatrix.needsUpdate=true}else heads.instanceMatrix.needsUpdate=true}

// ================= КОЛЁСА ВЫШЕ КАПОТА
function bigWheels(){if(window.KOLESO){wheels=KOLESO.build();return}/* дальше запасные, если файла модели нет */const L=[],T_='#16191c',tor=new THREE.TorusGeometry(.80,.35,14,30).scale(1,1,1.05).rotateY(Math.PI/2);L.push([tor,T_]);for(let i=0;i<22;i++){const y=i/22*6.2832;for(const e of[-1,1]){const g=box(.30,.13,.15,e*.17,1.10,0);g.rotateY(0);g.applyMatrix4(new THREE.Matrix4().makeRotationX(y+(e>0?.14:0)));L.push([g,'#22262a'])}}
  // диск: карамель, полоски по кругу
  L.push([new THREE.CylinderGeometry(.52,.52,.34,24).rotateZ(Math.PI/2),'#f1ece2']);for(let i=0;i<8;i++)for(const e of[-1,1]){const g=box(.05,.46,.17,e*.17,.27,0);g.applyMatrix4(new THREE.Matrix4().makeRotationX(i/8*6.2832));L.push([g,'#c4141c'])}L.push([new THREE.CylinderGeometry(.15,.15,.46,14).rotateZ(Math.PI/2),'#e0a52a']);
  const g=mk(L),m=std({vertexColors:true,color:0xffffff,roughness:.7,snow:.12});for(let i=0;i<4;i++){const o=new THREE.Mesh(g,m);o.castShadow=true;o.visible=false;o.rotation.order='YXZ';car.vis[i].add(o);wheels.push(o)}}
// k от 0 до 1: радиус, колея и база растут и возвращаются ровно к прежним
function grow(v){if(v<=0){if(w0){WR=w0.r;DROOP=w0.d;car.wheels.forEach((w,i)=>{w.x=w0.x[i];w.z=w0.z[i]});car.vis.forEach((h,i)=>{h.spin.visible=true;h.children.forEach(o=>{if(o.userData.az)o.visible=true,o.userData.az=0});wheels[i].visible=false});w0=null}k=0;return}
  if(!w0){w0={r:WR,d:DROOP,x:car.wheels.map(w=>w.x),z:car.wheels.map(w=>w.z)};car.vis.forEach((h,i)=>{h.children.forEach(o=>{if(o!==wheels[i]&&o.visible){o.visible=false;o.userData.az=1}});wheels[i].visible=true})}
  else{if(WR!==mine.r)w0.r=WR;if(DROOP!==mine.d)w0.d=DROOP}/* в гараже сменили подвеску: вернём уже новую */
  k=v;WR=lerp(w0.r,WB,v);DROOP=lerp(w0.d,-.42,v);mine={r:WR,d:DROOP};car.wheels.forEach((w,i)=>{w.x=lerp(w0.x[i],Math.sign(w0.x[i])*1.24,v);w.z=lerp(w0.z[i],Math.sign(w0.z[i])*1.42,v)});
  wheels.forEach((o,i)=>{const s=WR/WB;o.scale.set(lerp(.55,1,clamp(v,0,1.1)),s,s);o.rotation.x=car.wheels[i].rot;/* руль вывернут: огромное колесо не должно резать крыло */const y=car.vis[i].rotation.y;o.rotation.y=-.5*y;o.position.x=Math.sign(w0.x[i])*Math.abs(y)*.5})}

// ================= ПОДЪЁМ КУЗОВА: пружины, мосты и просвет под дном. Только картинка: числа физики те же, что без него
// y: на сколько кузов сейчас выше своего места; цель складывается из деталей (зубастые, лифт) и огромных колёс; под капотом за рулём не видно, там ноль
const LF={y:0,v:0,sq:0},UPW=.10,UPS=.12,BIG=.62;let kit=null,kl=null;
const legs=()=>{const g=GARAGE.cfg;return(g.wheels===1?UPW:0)+(g.susp===1?UPS:0)},liftTo=()=>legs()+BIG*k+LF.sq+(window.PIT&&PIT.sq||0);
T.legs=(h,snap)=>{const g=liftTo();if(snap){LF.y=g;LF.v=0;return}for(h=Math.min(h,.1);h>1e-5;h-=1/120){const q=Math.min(h,1/120);LF.v+=(150*(g-LF.y)-(calm?24:8.5)*LF.v)*q;LF.y+=LF.v*q}LF.y=Math.max(LF.y,-.2);if(Math.abs(g-LF.y)<8e-4&&Math.abs(LF.v)<.006){LF.y=g;LF.v=0}};
function buildKit(){const n=8,H=new THREE.Curve();H.getPoint=(t,o=new V3())=>o.set(.088*Math.cos(t*n*6.2832),t,.088*Math.sin(t*n*6.2832));
  const m=std({vertexColors:true,color:0xffffff,roughness:.5,snow:.05}),I=(l,c)=>{const o=new THREE.InstancedMesh(mk(l),m,c);o.frustumCulled=false;o.castShadow=true;o.visible=false;car.g.add(o);return o};
  kit={s:I([[new THREE.TubeGeometry(H,n*14,.017,6),'#ffb21e'],[cyl(.040,.040,.55,0,.275,0,10),'#1d2125'],[cyl(.022,.022,.5,0,.75,0,8),'#c9d1d6']],4),b:I([[cyl(.075,.075,1,0,0,0,12).rotateZ(Math.PI/2),'#30363c']],2),d:I([[new THREE.SphereGeometry(.19,16,12).scale(1,1,.85),'#c4141c'],[cyl(.10,.10,.12,0,0,0,12).rotateX(Math.PI/2).translate(0,0,.17),'#30363c']],2),l:I([[cyl(.036,.036,1,0,0,0,8).rotateX(Math.PI/2).translate(0,0,.5),'#8d979e']],4)}}
const Z1=new V3(0,0,1),kn=new V3(),kp=new V3();
/* ноги тянутся от ступиц к раме: зовём после каждого сдвига кузова */T.kit=()=>{if(!kit)return;if(window.KOLESO){if(k>0){kit.s.visible=kit.b.visible=kit.d.visible=kit.l.visible=car.ax.visible=false;return KOLESO.pose(k)}KOLESO.off()}const V=car.vis,big=k>0,on=big||LF.y>.03&&!(camMode===2&&!INTRO.on);kit.s.visible=on;kit.b.visible=kit.d.visible=kit.l.visible=big;car.ax.visible=!big;if(!on)return;const w=big?lerp(1,2.1,clamp(k,0,1)):1;
  for(let i=0;i<4;i++){const h=V[i].position,e=Math.sign(h.x),x=big?e*.56:h.x-e*.19,y=h.y-(big?0:.03),z=h.z*(big?.985:1);M.compose(P.set(x,y,z),Q.identity(),S.set(w,Math.max(.05,(big?.02:-.02)-y),w));kit.s.setMatrixAt(i,M);if(big){kp.set(e*.34,-.26,Math.sign(h.z)*.22);kn.set(e*.44,h.y,h.z).sub(kp);const l=kn.length();M.compose(kp,Q.setFromUnitVectors(Z1,kn.divideScalar(l)),S.set(1.3,1.3,l));kit.l.setMatrixAt(i,M)}}
  if(big){for(let j=0;j<2;j++){const p=V[j*2].position,q=V[j*2+1].position,l=p.distanceTo(q);P.addVectors(p,q).multiplyScalar(.5);Q.setFromAxisAngle(Z1,Math.atan2(p.y-q.y,p.x-q.x));kit.b.setMatrixAt(j,M.compose(P,Q,S.set(l,1,1)));kit.d.setMatrixAt(j,M.compose(P,Q,S.setScalar(1)))}kit.b.instanceMatrix.needsUpdate=kit.d.instanceMatrix.needsUpdate=kit.l.instanceMatrix.needsUpdate=true}kit.s.instanceMatrix.needsUpdate=true};
/* кузов вверх, колёса на месте */function raise(){const g=car.g;a.set(0,1,0).applyQuaternion(g.quaternion);const L=T.up=camMode===2&&!INTRO.on&&(state==='play'||state==='pause')?0:LF.y*clamp(a.y*1.6-.4,0,1);if(L){g.position.addScaledVector(a,L);for(const h of car.vis)h.position.y-=L;car.ax.position.y-=L;g.updateMatrix();U.cabM.value.copy(g.matrix).invert()}T.kit()}
T.up=0;

// ================= КРЫШИ ПОД КОЛЁСАМИ: плавный настил, чтобы не швыряло
const env=s=>sst(Q0-1.8,Q0+1.4,s)*(1-sst(Q1-1,Q1+2.2,s));
// выше всего над серединой машины, ниже всего в промежутке; каждая следующая мнётся на другой бок, отсюда качка
const lean=s=>Math.round((s-873.7)/PIT5)%2?-1:1;
const deck=(s,u)=>{const e=env(s),q=Math.cos((s-873.7)/PIT5*6.2832);return e<=0?0:e*(.47+.16*q+.15*lean(s)*(.5+.5*q)*Math.sin(u*1.6535))*(1-sst(5.0,6.2,Math.abs(u)))};
T.add=(x,z)=>T.on&&way>0&&T.ph>=4&&T.ph<7&&z>Q0-2&&z<Q1+5?deck(z,x-cx(z))*rise:0;let rise=0;

// ================= ЛЕС И ЛИШНЕЕ В ЭТОМ МЕСТЕ: прячем, когда станция есть, и возвращаем, когда её нет
function gather(){const bad=(x,z)=>{const u=x-cx(z);return z>858&&z<932&&Math.abs(u)<15&&Math.abs(u)>5||z>899&&z<931&&u<0&&u>-23},N=new THREE.Matrix4();for(const q of chunks){if(q.s0+CH<856||q.s0>934)continue;for(const m of q.inst||[])for(let i=0;i<m.count;i++){m.getMatrixAt(i,N);if(bad(N.elements[12],N.elements[14])&&N.elements[0]**2+N.elements[1]**2+N.elements[2]**2>1e-6)hid.push({m,i,M:N.clone()})}
    for(const o of q.props||[])if(o.position&&bad(o.position.x,o.position.z)&&o.position.z>1)hid.push({o,p:o.parent})}
  for(const s of solids)if(bad(s.x,s.z)&&!s.ny)hid.push({s,x:s.x})}
function hideWood(v){if(hidOn===v)return;hidOn=v;for(const h of hid){if(h.m){h.m.setMatrixAt(h.i,v?O:h.M);h.m.instanceMatrix.needsUpdate=true}else if(h.o){if(v)h.p&&h.p.remove(h.o);else h.p&&h.p.add(h.o)}else h.s.x=v?h.x+5e4:h.x}car.near.length=0}

// ================= НАДПИСИ И ВЫБОР
const CSS=`#azs{position:fixed;inset:0;z-index:6;pointer-events:none;color:#fff;opacity:0;transition:opacity .2s}#azs.on{opacity:1}#azs:not(.on) *{pointer-events:none!important}#azs:not(.on) .c{visibility:hidden}body:has(#pause:not([hidden])) #azs{display:none}
#azs .t{position:absolute;left:calc(16px + var(--sl));top:calc(92px + var(--st));width:max-content;max-width:340px;padding:12px 18px 16px;border-radius:14px;background:rgba(16,25,26,.86)}#azs .t b{display:block;font:800 50px/1 "Sofia Sans Extra Condensed","Arial Narrow",sans-serif}#azs .t span{display:block;font-size:17px;line-height:1.25;opacity:.92}
#azs .g{display:none;align-items:center;gap:13px;margin-top:11px;font-size:21px;font-weight:600;white-space:nowrap}#azs.h .g{display:flex}#azs .g p{margin:0;color:#ffc861}#azs kbd{margin:0;min-width:1.4em;text-align:center;padding:.10em .34em .16em;border-radius:10px;background:#f4ead6;color:#17130c;font:800 38px/1 "Sofia Sans Extra Condensed","Arial Narrow",sans-serif;box-shadow:0 6px 0 #a88f63;animation:azk .62s infinite}@keyframes azk{0%,55%,100%{transform:none}25%{transform:translateY(5px);box-shadow:0 1px 0 #a88f63}}
#azs .c{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(26px + var(--sb));display:none;grid-template-columns:1fr 1fr;gap:14px;width:min(530px,94vw)}#azs.v .c{display:grid}#azs .o{pointer-events:auto;min-height:74px;padding:8px 12px 10px;background:rgba(16,25,26,.88);border:3px solid #ffffff38;border-radius:14px;color:#fff;font:800 28px/1.05 "Sofia Sans Extra Condensed","Arial Narrow",sans-serif;cursor:pointer}#azs .o small{display:block;font:400 15px/1.2 "Sofia Sans",sans-serif;opacity:.88;margin-top:2px}#azs .o i{font-style:normal;color:#ffc861}#azs .o.on{border-color:#ffc861;background:#3a2b10}
#azs .c em{position:absolute;left:0;bottom:-9px;height:4px;width:100%;border-radius:2px;background:#ffc861;transform-origin:0 0}
body.azs :is(#msg,#note,#party){visibility:hidden}body.azsg #thorn{box-shadow:0 0 0 4px #ffcf66,0 0 26px #ffb52e;animation:tgo .4s infinite alternate}body.touch.azs #radio,body.touch.azsr :is(#blow,#block,#top .opt){visibility:hidden}body.azsv :is(#touch,#sub,#radio,#phone){visibility:hidden}
#azsf{display:none;white-space:nowrap;margin-top:5px;font:700 16px/1.2 "Sofia Sans",sans-serif;color:#ffb02e;text-shadow:0 0 3px #000}#azsf.on{display:block;animation:azf .9s infinite}#azsf.ok{display:block;animation:none;color:#ff9a3c}@keyframes azf{0%,60%{opacity:1}61%,100%{opacity:.35}}
#azs.w .t{left:50%;top:auto;bottom:calc(20px + var(--sb));transform:translateX(-50%);width:min(540px,94vw);max-width:none;text-align:center;padding:10px 22px 19px;background:rgba(10,17,20,.86);border:3px solid #ffc86166}#azs.w.u .t{bottom:auto;top:calc(84px + var(--st));width:max-content;min-width:330px;padding:9px 26px 14px;border:0}#azs.w .t b{font-size:72px;line-height:.95}#azs.w.u .t b{font-size:58px}#azs.w .t span{font-size:20px;margin-top:5px;text-wrap:balance}#azs.w .g{justify-content:center;font-size:27px;margin-top:10px;gap:20px}#azs.w kbd{pointer-events:auto;font-size:76px;padding:.10em .42em .16em;border-radius:15px;box-shadow:0 8px 0 #a88f63,0 0 44px #ffb52e88}#azs.w.m .t{width:auto;min-width:380px}#azs.w.m .t b{font-size:50px}#azs.w.m kbd{font-size:52px}
#azs.w.v .t{bottom:calc(188px + var(--sb));border:0;background:none;text-shadow:0 2px 14px #000,0 0 4px #000;padding:0 0 6px}#azs.w.v .t b{font-size:58px}#azs.w.v .c{width:min(760px,96vw);gap:18px;bottom:calc(26px + var(--sb))}#azs.w.v .o{min-height:140px;font-size:37px;padding:10px 14px 14px}#azs.w.v .o small{font-size:19px}#azs.w.v .o svg{display:block}#azs .o svg{display:none;height:50px;margin:0 auto 5px;fill:currentColor}#azs.w.v .o.on svg{color:#ffc861}#azs.w.v .c em{display:none}
#azs .r{display:none;position:absolute;left:var(--x);top:var(--y);width:calc(var(--r)*2);height:calc(var(--r)*2);margin:calc(var(--r)*-1) 0 0 calc(var(--r)*-1);border-radius:50%;border:4px solid #ffc861;box-shadow:0 0 34px #ffb52e99,inset 0 0 34px #ffb52e55,0 0 0 200vmax rgba(4,9,16,.30);animation:azr 1.1s infinite}#azs.r .r{display:block}#azs .r i{position:absolute;right:100%;top:50%;transform:translate(-12px,-50%);font:800 34px/1 "Sofia Sans Extra Condensed","Arial Narrow",sans-serif;font-style:normal;color:#ffc861;text-shadow:0 2px 10px #000,0 0 3px #000;white-space:nowrap}@keyframes azr{0%,100%{border-color:#ffc861}50%{border-color:#fff3d6}}
body.azsw :is(#phone,#radio,#sub),body.azsw.azsv #dash{visibility:hidden}
@media(max-width:900px){body.azsw #dash{visibility:hidden}}
@media(max-width:660px) and (min-height:481px){#azs .r i{right:auto;left:50%;top:100%;transform:translate(-50%,6px);font-size:28px}#azs.w .t{padding:11px 12px 18px}#azs.w .t b{font-size:50px}#azs.w .t span{font-size:17px}#azs.w .g{font-size:20px;gap:14px;margin-top:11px}#azs.w kbd{font-size:44px}body.touch #azs.w:not(.u) .t{bottom:calc(204px + var(--sb))}#azs.w.u .t{top:calc(118px + var(--st));min-width:0}#azs.w.u .t b{font-size:42px}#azs.w.m .t{min-width:0}#azs.w.m .t b{font-size:40px}#azs.w.m kbd{font-size:36px}body #azs.w.v .t{bottom:calc(196px + var(--sb))}#azs.w.v .t b{font-size:42px}#azs.w.v .c{gap:9px;bottom:calc(36px + var(--sb))}#azs.w.v .o{min-height:146px;font-size:29px;padding:8px 6px 10px}#azs.w.v .o small{font-size:16px}#azs.w.v .o i{display:none}}
@media(max-height:480px){#azs .r i{font-size:24px}#azs.w .t{width:min(360px,46vw);padding:7px 12px 13px;bottom:calc(8px + var(--sb))}#azs.w .t b{font-size:34px}#azs.w .t span{font-size:14px;margin-top:2px}#azs.w .g{font-size:17px;margin-top:7px;gap:12px}#azs.w kbd{font-size:32px;box-shadow:0 5px 0 #a88f63}#azs.w.u .t{bottom:auto;top:calc(66px + var(--st));min-width:0}#azs.w.m .t{min-width:0}#azs.w.m .t b{font-size:30px}#azs.w.m kbd{font-size:28px}#azs.w.v .t{bottom:calc(112px + var(--sb))}#azs.w.v .t b{font-size:32px}#azs.w.v .c{width:min(560px,70vw);gap:12px;bottom:calc(10px + var(--sb))}#azs.w.v .o{min-height:92px;font-size:25px;padding:5px 8px 8px}#azs.w.v .o small{font-size:14px}#azs.w.v .o svg{height:28px;margin-bottom:2px}}
@media(max-width:660px) and (min-height:481px){#azs .t{top:calc(118px + var(--st));max-width:200px;padding:9px 13px 13px}#azs .t b{font-size:40px}#azs .t span{font-size:15px}#azs .g{font-size:17px;gap:10px}#azs kbd{font-size:30px}#azs .c{bottom:calc(40px + var(--sb));gap:8px}#azs .o{font-size:25px;padding:8px 6px 10px}#azs .o small{font-size:14px}}
@media(max-height:480px){#azsf{position:absolute;left:calc(100% + 12px);bottom:0;margin:0}#azs .t{top:calc(72px + var(--st));max-width:230px;padding:8px 13px 11px}#azs .t b{font-size:32px}#azs .t span{font-size:14px}#azs .g{font-size:16px;gap:10px;margin-top:7px}#azs kbd{font-size:25px}#azs .c{bottom:calc(14px + var(--sb));width:min(440px,60vw)}#azs .o{min-height:56px;font-size:23px}#azs .o small{font-size:13px}}
@media(prefers-reduced-motion:reduce){#azs .r,#azs kbd,#azsf.on,body.azsg #thorn{animation:none}}`;
function dom(){const s=document.createElement('style');s.textContent=CSS;document.head.append(s);el=document.createElement('div');el.id='azs';el.setAttribute('role','status');el.innerHTML='<div class="r"><i>Дед тут</i></div><div class="t"><b></b><span></span><div class="g"><kbd></kbd><p></p></div></div><div class="c"><button type="button" class="o"><svg viewBox="0 0 120 50"><path d="M4 33l7-12h20l6 12v8H4zM83 33l6-12h20l7 12v8H83zM46 24l-7 7 7 7v-4h10v-6H46zM74 24l7 7-7 7v-4H64v-6h10z"/></svg><i>◀</i> Расступись<small>Сами разъедутся</small></button><button type="button" class="o"><svg viewBox="0 0 120 50"><path d="M36 18l5-13h32l9 10 6 3v7H36z"/><circle cx="42" cy="28" r="12"/><circle cx="80" cy="28" r="12"/><path d="M14 49l5-7h82l5 7z" opacity=".55"/></svg>Большие колёса <i>▶</i><small>Поедем по крышам</small></button><em></em></div>';$('pause').before(el);
  const q=x=>el.querySelector(x);ui={b:q('.t>b'),s:q('.t>span'),k:q('.g kbd'),p:q('.g p'),o:[...el.querySelectorAll('.o')],e:q('em'),r:q('.r')};ui.k.onpointerdown=e=>{if(T.ph!==2)return;e.preventDefault();act.KeyG()};ui.o.forEach((b,i)=>b.onpointerdown=e=>{e.preventDefault();pick_(i?1:-1)});
  fuelEl=document.createElement('div');fuelEl.id='azsf';fuelEl.textContent='Бензин: 0 л';$('hpbox').append(fuelEl)}
const show_=(m,x,y)=>{el.className='on '+m;ui.b.textContent=x;ui.s.textContent=y;const B=document.body.classList;B.add('azs');B.toggle('azsg',/\bh\b/.test(m));B.toggle('azsv',/\bv\b/.test(m));B.toggle('azsw',/\bw\b/.test(m))},hide=()=>{if(!el)return;el.classList.remove('on');/* гаснет там же, где стояла */setTimeout(()=>{if(!el.classList.contains('on'))el.className=''},260);document.body.classList.remove('azs','azsg','azsv','azsw')};
const mark=()=>ui.o.forEach((b,i)=>{const on=sel===(i?1:-1);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
function pick_(d){if(T.ph!==3||state!=='play')return;sel=d;mark();strike()}
addEventListener('keydown',e=>{if(T.ph!==3||state!=='play'||e.repeat||e.metaKey||e.ctrlKey)return;const d=/^(KeyA|ArrowLeft)$/.test(e.code)?-1:/^(KeyD|ArrowRight)$/.test(e.code)?1:/^(Enter|NumpadEnter|KeyG|Space)$/.test(e.code)?sel:0;if(!d)return;e.preventDefault();e.stopImmediatePropagation();if(t>(first?1.5:.7)||t>.25&&/^(Key[AD]|Arrow)/.test(e.code))pick_(d)});

// ================= ХОД СЦЕНЫ
const to=p=>{T.ph=p;t=0;idle=0};
function start(){done=true;T.on=true;to(1);te=0;boom=0;wave=-1;way=0;rise=0;told={};say_=0;fire=0;fuel=0;seen=true;const n=(store.azs||{}).v===2?store.azs.n:0;/* v 2: экран с Дедом новый, его один раз видят и те, кто уже заправлялся */first=!n;sel=first?1:-((store.azs||{}).last||1);HELP.drop();HELP.wind=0;tone(120,46,1.1,.2,420,'sawtooth',9);sfx('clunk',.5);fuelEl.className='on';fuelEl.textContent='Бензин: 0 л';document.body.classList.add('azsr');
  show_(first?'w u':'','Бензин кончился','Строго по сценарию');RADIO.say('Лампочка горела. Думала, гирлянда','sneg');for(const q of traffic)if(q.fury&&q.z<car.pos.z+30){q.vd=0;q.v=Math.min(q.v,4)}rumble(1)}
function ask(){to(2);show_(first?'h w r':'h w m',first?'Помигай Деду':'Опять 47-й',first?'Бензина нет, ты в очереди 47-й. Дед выручит':'Дед ждёт сигнала');ui.k.textContent=TC()?'ГУДОК':'G';ui.p.textContent=first?TC()?'Жми «Гудок», фары мигнут сами':'Жми: гудок и фары':'Помигай Деду'}
// фары мигают дважды вместе с гудком, потом всё как было у водителя
let bl=0,bl0=true;const blink=()=>{if(!bl)bl0=car.lights;bl=.001},stepBlink=dt=>{if(!bl)return;bl+=dt;if(bl>.84){bl=0;car.lights=bl0}else car.lights=bl%.42>.17};
T.honk=()=>{if(!T.on)return false;if(T.ph===2&&t>.25){sfx('horn',.8);setTimeout(()=>T.on&&sfx('horn',.25),420);blink();choice()}else if(T.ph===3){if(t>(first?1.5:.7))pick_(sel)}else if(T.ph===5&&way<0&&wave>=0||T.ph===1){/* очередь сигналит в ответ */if(sn<=0){sn=.8;sfx('horn',.22)}}return true};
function choice(){to(3);NY.cheer(first?2:1);sfx('chimes',.35);show_(first?'v w r':'v','Дед увидел!',first?'Теперь выбирай, как поедем':'Как едем?');mark()}
function strike(){hide();way=sel;to(4);NY.cheer(2.6);sfx('chimes',.55);ded(way>0?'Колёса дам. Большие. Не по росту':'А ну расступись, внучке на работу',2.4);orb.visible=true}
// посох ударил
function hit(){orb.visible=false;boom=1;NY.pop(.35,.7,1,.85);sfx('stomp',1);sfx('jingle',.8);QUAKE.hit(1);if(!calm)shake=Math.min(.4,shake+.2);for(let i=0;i<50;i++)emit(car.pos.x+(RND()-.5)*5,car.pos.y+RND(),car.pos.z+(RND()-.5)*5,(RND()-.5)*7,1+RND()*5,(RND()-.5)*7,.62,.84,1.1,.8,.08+RND()*.16,1.2,4,.5);
  to(5);wave=0;if(way>0)sfx('squish',.5);else for(const q of[...cars,...trucks])q.on=0}
const finish_=()=>{T.done()};
T.done=()=>{const w=way;to(8);T.on=false;grow(0);rise=0;hide();store.azs={n:((store.azs||{}).v===2?store.azs.n:0)+1,last:w||1,v:2};save();rumble(0);document.body.classList.remove('azsr');say('Впереди шиномонтаж','Держи прямо',2.6);fuelEl.className='ok';setTimeout(()=>{if(!T.on)fuelEl.className=''},6000);window.PIT&&PIT.fill&&PIT.fill('derevnya')};
// прервали посреди сцены: всё вернуть как было
T.off=()=>{T.on=false;T.ph=0;LF.sq=0;if(bl){bl=0;car.lights=bl0}fire=0;grow(0);rise=0;way=0;wave=-1;hide();rumble(0);document.body.classList.remove('azsr');if(fuelEl)fuelEl.className='';if(orb)orb.visible=false;if(hose)hose.visible=false};
T.reset=s=>{if(!G)return;T.off();T.legs(0,1);const live=DEMO.on;done=!live||s>820;hideWood(live);G.visible=Qg.visible=false;price=98;drawSign();sign.needsUpdate=true;for(const q of[...cars,...trucks])Object.assign(q,{s:q.s0,u:q.u0,r:0,k:0,sy:1,vy:0,on:0,ht:0,tilt:0});for(const q of berms)q.k=q.q?0:1;bermPut();queuePut();far=0};
T.near=()=>T.on||!done&&car.pos.z>780&&car.pos.z<930;

// едем, но до s не дальше: мягкий тормоз сам
function brakeTo(s,A){const c=car,d=s-c.pos.z,v=c.v.z,m=d>0?Math.sqrt(2*A*d):0;if(v>m){const q=Math.max(m,v-.25*A)/v;c.v.x*=q;c.v.z=v*q}if(d<=.05&&c.v.z>0)c.v.z=0}
// с боков закрыто: фура, сугробы, отбойник. Держим мягко, без ударов
function side(L,R_,dt){const c=car,u=ps_u(),e=u>L?u-L:u<-R_?u+R_:0;if(!e)return;const y=roadYaw(c.pos.z),rx=Math.cos(y),rz=-Math.sin(y),v=c.v.x*rx+c.v.z*rz;c.pos.x-=clamp(e*Math.min(1,dt*5),-dt*7,dt*7);if(v*e>0){c.v.x-=rx*v*Math.min(1,dt*14);c.v.z-=rz*v*Math.min(1,dt*14)}}
const push=(v,A,dt)=>{const c=car,y=roadYaw(c.pos.z),f=c.v.x*Math.sin(y)+c.v.z*Math.cos(y);if(f<v){const q=Math.min(A*dt,v-f);c.v.x+=Math.sin(y)*q;c.v.z+=Math.cos(y)*q}};
const cap=(v,A,dt)=>{const c=car,l=Math.hypot(c.v.x,c.v.z);if(l>v){const q=Math.max(v,l-A*dt)/l;c.v.x*=q;c.v.z*=q}};
// нос по дороге
const align=(q,dt)=>{const y=roadYaw(car.pos.z)-clamp((ps_u()+LANE)*.05,-.25,.25),e=Math.atan2(Math.sin(y-car.yaw),Math.cos(y-car.yaw));car.w.y+=(clamp(e*4,-2,2)-car.w.y)*Math.min(1,dt*q)};
const tow=(x,y)=>{NY.pop(.35,.7,1,.8);const z=T.ph===1&&far<0?STOP-.3:Math.min(STOP-2,Math.max(858,car.pos.z));placeCar(z);camA=null;if(z<STOP-1)push(5,99,1);far=0;if(T.ph===1)t=idle=0;sfx('jingle',.8);for(let i=0;i<40;i++)emit(car.pos.x+(RND()-.5)*3,car.pos.y+RND(),car.pos.z+(RND()-.5)*4,(RND()-.5)*5,1+RND()*3,(RND()-.5)*5,.62,.84,1.1,.8,.1+RND()*.16,1.1,3,.5);T.ph===1?show_('',x,y):say(x,y,2.6)};

const YB_=['Э, я тут с обеда стою','Мужчина, вы на мне','А назад так же можно? Спину отпустило','Осторожно, там оливье','Крыша сама выправится, она привыкла'],YA=['Я вообще просто постоять','Я за вами занимал','Скажите там, что сугроб тоже занят','Проезжайте, у нас чай'];
const shout=L=>{if(say_>=L.length||(told.sh||0)>U.t.value)return;told.sh=U.t.value+1.9;say(L[say_++],'',1.8)};

function stepQueue(dt,ps){const pu=ps_u();
  for(const q of[...cars,...trucks]){
    // волна дошла: газ, гудок, в сугроб
    if(way<0&&T.ph>=5&&!q.on&&wave>q.s0-ps0-(q.tr?6:0)){q.on=1;q.k=0;if(sn<=0||q.tr){sn=.16;sfx('horn',.18+.2*RND())}}
    if(q.on&&q.k<1){const p=q.k;q.k=Math.min(1,q.k+dt/(q.tr?1.15:.8));const e=ease(q.k);q.u=lerp(q.u0,q.u1,e);q.s=q.s0+(q.tr?0:.8*Math.sin(q.k*3.1));q.r=q.r1*e+(q.tr?.06:.55)*Math.sin(q.k*5.2)*(1-q.k)*Math.sign(q.u1);q.tilt=-Math.sign(q.u1)*(.16*Math.sin(q.k*3.14)+(q.tr?.05:.09)*e);if(RND()<dt*70)emit(q.x,q.y+.2,q.z+(RND()-.5)*q.len,Math.sign(q.u1)*3*RND(),1+RND()*3,(RND()-.5)*3,.75,.82,.95,.55,.3+RND()*.5,1.1,3,1.2);
      if(p<.72&&q.k>=.72){sfx('bump',q.tr?.8:.35);q.ht=.001;for(let i=0;i<(q.tr?40:22);i++)emit(cx(q.s)+q.u1+Math.sign(q.u1)*q.wid*.6,q.y+.3+RND(),q.s+(RND()-.5)*q.len,(RND()-.5)*4,2+RND()*5,(RND()-.5)*4,.82,.9,1.02,.75,.18+RND()*.4,1.5,6,.9);if(!q.tr&&q.i%4===0)shout(YA)}}
    // сплющило под колесом, отъехали: распрямилась с перелётом
    const d=Math.abs(q.s-ps),h=q.len/2,on=way>0&&T.ph>=5&&T.ph<7&&Math.abs(q.u-pu)<3.1+(q.tr?1:0);let g=1;if(on){const p=1-sst(h+(q.tr?3.2:2.1),h+(q.tr?5.6:3.8),d);g=lerp(1,clamp((q.tr?.60:.64)/q.hgt,.14,.5),p)}
    if(g<q.sy&&!q.on){q.vy=0;const p=q.sy;q.sy+=(g-q.sy)*(1-Math.exp(-dt*26));if(p>.86&&q.sy<=.86){sfx('squish',q.tr?1:.6);q.sq=1;emitRing(q);if(d<9){car.v.y+=.75;if(!calm)shake=Math.min(.16,shake+.08)}}}
    else{q.vy+=((g-q.sy)*(q.tr?120:190)-q.vy*(q.tr?5:6.5))*dt;q.sy=clamp(q.sy+q.vy*dt,.12,1.45);if(q.sq&&g>.9&&q.sy>.8){q.sq=0;boing(q.tr?.55:.85+.4*hash_(q.i));q.ht=.001;if(way>0)shout(YB_)}}
    if(q.ht>0&&(q.ht+=dt)>2.5)q.ht=0;
    // выхлоп и пар
    q.puff-=dt;if(q.puff<0&&Math.abs(q.s-ps)<70){q.puff=.22+.5*hash_(q.i);const y=roadYaw(q.s)+q.r+(q.rb||0);emit(q.x-Math.sin(y)*h,q.y+.3,q.z-Math.cos(y)*h,(RND()-.5)*.4,.5+RND()*.4,-.6-RND()*.5,.55,.56,.60,.20,.28,1.7,-.15,1.3)}}
  for(const q of berms)if(q.q)q.k=q.q.on?sst(.45,1,q.q.k):0;bermPut();queuePut()}
const emitRing=q=>{for(let i=0;i<14;i++)emit(q.x+(RND()-.5)*2,q.y+.5,q.z+(RND()-.5)*q.len,(RND()-.5)*5,1+RND()*2.5,(RND()-.5)*5,.8,.87,1,.5,.1+RND()*.2,.8,5,.6)};
let ps0=867;
function folks(dt){const q=cars[9],y=roadYaw(q.s)+q.r+q.rb;tea.position.set(q.x+Math.sin(y)*1.35,q.y+.50*q.sy,q.z+Math.cos(y)*1.35);tea.rotation.y=y;tea.userData.update(dt,{mode:'sit',speed:0});if(RND()<dt*5&&Math.abs(q.s-car.pos.z)<45){tea.userData.mug.getWorldPosition(a);emit(a.x,a.y+.06,a.z,0,.35,0,.85,.88,.95,.22,.07,1.1,-.2,.25)}
  const v=T.ph>=4?clamp((T.ph>4?t+1:t)*.9,0,1):0;guy.position.set(cx(869.8)-4.4-3.6*v,base(869.8,-4.4)+.02,869.8);guy.rotation.y=roadYaw(869)+Math.PI*.78-v*1.2;guy.userData.update(dt,{mode:v>0?'wave':'stand',t:U.t.value,speed:0});for(const f of crew){f.an.t+=dt;f.g.userData.update(dt,f.an)}}

const pumpAt=()=>PMP+(ps_>PMP?2.8:-2.8);let ps_=PMP;
function stepHose(v){hose.visible=v>.02;if(!hose.visible)return;const y=roadYaw(PMP),z=-2.8;a.set(cx(PMP)+Math.cos(y)*-5.4+Math.sin(y)*z,base(PMP,-5)+1.45,PMP-Math.sin(y)*-5.4+Math.cos(y)*z);b.set(-.80,.18+T.up,-1.25).applyQuaternion(car.q).add(car.pos);b.lerpVectors(a,b,sst(0,1,v));c.lerpVectors(a,b,.5);c.y=Math.min(a.y,b.y)-.45+.8*Math.sin(v*3.14);hose.geometry.dispose();hose.geometry=new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a.clone(),c.clone(),b.clone()),14,.06,7);if(v>.95&&RND()<.5)emit(b.x,b.y,b.z,(RND()-.5)*2,1+RND()*2,(RND()-.5)*2,2.2,.9,.12,.9,.05+RND()*.05,.6,6,.05)}

function stepOrb(dt){const m=NY.mor;if(!m||!m.userData.tip)return hit();const D=first?1.15:.65,e=sst(0,1,clamp(t/D,0,1));m.userData.tip.getWorldPosition(a);if(way>0)b.copy(car.pos).setY(car.pos.y+.6);else pt(876,0,1,b);c.lerpVectors(a,b,e);c.y+=Math.sin(e*3.1416)*26;orb.position.copy(c);const d=c.distanceTo(cam.position);orb.scale.setScalar(clamp(d*.07,1.6,34)*(.85+.15*Math.sin(t*40)));orb.material.opacity=Math.min(1,t*6);if(d<220&&RND()<dt*90)emit(c.x,c.y,c.z,(RND()-.5)*3,(RND()-.5)*3,(RND()-.5)*3,.5,.8,1.2,.8,.12+RND()*.2,.8,1,.4);if(t>=D)hit()}

T.step=(dt,play)=>{if(!G)return;stepBlink(dt);if(!(window.PIT&&PIT.on))T.legs(dt);if(window.KOLESO)KOLESO.step(dt,k,play);/* на пит-стопе время стоит, там пружину считает он */const cr=car,ps=cr.pos.z,live=DEMO.on&&Math.abs(ps-890)<330&&state!=='menu';if(sn>0)sn-=dt;
  G.visible=live;Qg.visible=live&&ps<1130;for(const l of lmps)l.off=!live||Math.abs(l.z-ps)>150;if(!live){if(fire>0)exhaust(dt,play);return}
  if(play&&(tick_-=dt)<0){tick_=T.on?.55:1.6;if(price<999){price+=T.on&&T.ph<4?1:0;if(ps>780&&ps<930){drawSign();sign.needsUpdate=true}}}
  sg.children[1].material.color.setScalar(1);cashier.position.z=1.6+.5*Math.sin(U.t.value*.7);
  // чужие в очереди не нужны: поток здесь не едет, фуры из урока ждут позади
  if(!T.on||T.ph<8)for(let i=traffic.length;i--;){const q=traffic[i];if(q.park)continue;if(q.fury){if((T.on||done&&ps>Q1)&&q.z<Q0+4&&q.dir>0){q.vd=0;if(q.z>ps-26&&q.z<ps)q.v=0;if(ps>q.z+110)take(q)}}else if(!q.keep&&q.z>846&&q.z<934&&(ps<934||q.z<ps-40)||T.on&&!q.keep&&q.dir>0&&q.z<ps)take(q)}
  if(play&&!dead&&!done&&!T.on&&DEMO.st===1&&!TEACH.on&&HELP.fly<=0&&(TEACH._.st===9&&ps>800||ps>846||ps>822&&Math.abs(ps_u())>8.5)&&ps<930)start();
  // перелетел дальше расчётного: в хвост очереди всё равно не воткнёмся
  if(!done&&!T.on&&HELP.fly>0&&ps>838)brakeTo(STOP,9);
  if(T.on&&play&&!dead)run(dt,ps);
  if(Qg.visible&&(T.on||ps>700)){stepQueue(dt,ps);if(Math.abs(ps-880)<90)folks(dt)}
  if(fire>0)exhaust(dt,play)};

function run(dt,ps){t+=dt;te+=dt;const cr=car,u=ps_u(),gas=key.KeyW||key.ArrowUp||hold.g,rl=key.KeyA||key.KeyD||key.ArrowLeft||key.ArrowRight||hold.l||hold.r;stuckT=0;
  if(T.ph<6&&ps<Q0-5&&Math.abs(u)>6.8){far+=dt;if(far>.5)tow('Лесом не объехать','Там тоже очередь, только из ёлок')}else far=0;
  if(T.ph===1){const m=first?6.5:13;/* накат: тяги нет, снег и уклон доносят до хвоста */side(3.4,3.4,dt);align(3,dt);if(RND()<dt*9){sfx('clunk',.10);emit(cr.pos.x-Math.sin(cr.yaw)*2,cr.pos.y-.2,ps-2,(RND()-.5),.6,-1,.18,.18,.2,.5,.3,1.3,-.2,1.2)}
    push(Math.min(m,Math.sqrt(2*4*Math.max(0,STOP-ps))+.4),7,dt);if(first)cap(9,6.5,dt);brakeTo(STOP,7);const back=Math.cos(cr.yaw-roadYaw(ps))<.75;if(STOP-ps<.6&&Math.abs(cr.v.z)<.9&&!back)ask();else if(t>7||(idle=Math.abs(cr.speed)<1.5?idle+dt:0)>1.2||back&&STOP-ps<.6)far=-1,tow('Подтолкнули','Из очереди, чтобы не задерживал')}
  else if(T.ph<=4){side(3.4,3.4,dt);cr.v.x*=Math.exp(-dt*6);cr.v.z*=Math.exp(-dt*6);if(ps>STOP+.4)cr.pos.z-=Math.min(dt*4,ps-STOP);if(ps<STOP-9)tow('Подтолкнули','Из очереди, чтобы не задерживал');if(T.ph===2&&first&&t>7&&!told.hn){told.hn=1;RADIO.say('Гудок нажмите. Дед без гудка не верит','sneg')}if(T.ph===2&&t>(first?18:4.5)){/* руки заняты или отошли: очередь не вечная */told.self=1;sneg('Погудела за вас. Мы же не до февраля тут',2.4);T.honk()}
    if(T.ph===3){ui.e.style.transform='scaleX('+clamp(1-t/4,0,1).toFixed(3)+')';if(t>(first&&!told.self?12:4))strike()}
    if(T.ph===4)stepOrb(dt)}
  else if(T.ph===5){wave+=dt*(first?34:46);
    // снежная волна катится по дороге вперёд
    if(way<0&&wave<44)for(let i=0;i<4;i++)if(RND()<dt*70){const s=ps0+wave,q=(RND()-.5)*9;emit(cx(s)+q,base(s,q)+.2,s,q*.9,2+RND()*4,10,.7,.85,1.1,.7,.3+RND()*.5,1,4,1.1)}
    if(way>0){/* присел, выстрелил, качнулся, лёг */const q=t-SQ();LF.sq=q<0?-.17:0;if(q>=0){if(!told.up){told.up=1;LF.v+=1.6;sfx('squish',.8);tone(70,230,1.0,.22,700,'sawtooth',11);puff()}const e=clamp(q/1.15,0,1),z=e>=1?1:1-Math.pow(2,-8*e)*Math.cos(e*7.5);grow(Math.max(.02,z));rise=1;if(q<1.2)upright_(dt)}}
    side(way>0?2.9:3.6,way>0?2.9:3.6,dt);const go=way>0?t>GO():wave>26,auto=!gas&&(idle+=dt)>2.2;if(gas)idle=0;
    if(!go){cr.v.x*=Math.exp(-dt*5);cr.v.z*=Math.exp(-dt*5);if(ps>STOP+.4)cr.v.z=Math.min(0,cr.v.z)}
    else{const v=way>0?(first?7:15):(first?10:16);if(!told.go){told.go=1;show_(first?'w u':'',way>0?'Прямо по крышам':'Проезжай',TC()?'Держи «Газ»':'Держи газ');told.sh=U.t.value+2}if(t>(way>0?GO()+2:2.2)&&el.classList.contains('on'))hide();if(gas||auto)push(v,way>0?7:6.5,dt);cap(v+.8,16,dt);if(auto&&!rl)align(4,dt);else if(way>0&&!rl)align(1.4,dt);if(auto&&!told.au){told.au=1;sneg('Педаль справа. Ладно, я сама',2)}
      if(way>0){upright_(dt);if(!rl&&ps<Q1)rail(dt);if(Math.abs(cr.v.y)>3)cr.v.y*=Math.exp(-dt*6)}}
    if(ps<STOP-6)cr.v.z=Math.max(cr.v.z,0);brakeTo(PMP,6);if(PMP-ps<.7&&cr.v.z<1.2){to(6);hide();ps_=PMP;sfx('clunk',.7);if(!first)say('Мандариновый 95','Полный бак',2.4);first&&RADIO.say('Полный бак. Сдача мандаринами','sneg')}}
  else if(T.ph===6){const D=first?2.0:.95;cr.v.x*=Math.exp(-dt*7);cr.v.z*=Math.exp(-dt*7);if(ps>PMP+.5)cr.v.z=Math.min(0,cr.v.z);side(3.4,3.4,dt);fuel=clamp((t-.35)/(D-.6),0,1);stepHose(t<.35?t/.35:t>D-.25?(D-t)/.25:1);fuelEl.textContent='Мандариновый: '+Math.round(fuel*45)+' л';if(fuel>0&&fuel<1&&(tick2-=dt)<0){tick2=.09;tone(420+fuel*700,440+fuel*730,.07,.05,2400,'triangle')}
    if(way>0){const e=1-sst(.2,D*.8,t);grow(e);if(e<=0)rise=0}
    if(t>=D){hose.visible=false;NITRO.charge=1;NITRO.add(1,'мандариновый');fire=60;sfx('chimes',.5);tone(60,190,.9,.24,900,'sawtooth',7);to(7);say('Теперь выхлоп с цедрой','Нитро тоже полное',2.4)}}
  else if(T.ph===7){grow(0);side(4.2,3.4,dt);push(17,t<1.1?13:3,dt);align(2,dt);if(ps>OUT)finish_()}}
let tick2=0;const SQ=()=>first?.45:.25,GO=()=>first?2.3:1.05,puff=()=>{for(const w of car.wheels)for(let i=0;i<9;i++)emit(car.pos.x+w.x*1.3+(RND()-.5)*.5,car.pos.y-.4,car.pos.z+w.z*1.2+(RND()-.5)*.5,w.x*4*RND()+(RND()-.5)*2,1+RND()*3,(RND()-.5)*4,.75,.84,1,.7,.12+RND()*.25,1.1,5,.7)};
// до восьми градусов кузову дают качаться, дальше выравниваем всерьёз
const upright_=dt=>{const c=car;a.set(0,1,0).applyQuaternion(c.q);const m=clamp((1-a.y)*90,.12,1),q=Math.exp(-dt*3.5*m);c.w.x*=q;c.w.z*=q;b.crossVectors(a,c0.set(0,1,0));c.w.addScaledVector(b,dt*16*m)};
// руль отпущен: колёса сами держатся крыш своего ряда
const rail=dt=>{const c=car,u=ps_u(),y=roadYaw(c.pos.z),rx=Math.cos(y),rz=-Math.sin(y),v=c.v.x*rx+c.v.z*rz,d=(clamp((u>0?1.9:-1.9)-u,-1,1)*1.6-v)*Math.min(1,dt*5);c.v.x+=rx*d;c.v.z+=rz*d};const c0=new V3();
// минуту после заправки: оранжевый выхлоп с искрами
function exhaust(dt,play){if(!play||dead)return;fire-=dt;if(EXH){/* струя строго из среза и назад по трубе: горячее ядро, рыжий дым, искры узким снопом */const c=car,q=Math.min(1,fire/6),T=c.thr;exhAt(a);for(let n=dt*(30+42*T+5*clamp(c.speed,0,22))*q*(calm?.6:1);n>0;n--){if(n<1&&RND()>n)break;const h=RND()<.45,e=exhV((h?3.0:1.8)+2.2*T+RND(),h?.3:.6,.90),j=RND()*dt,x=a.x+(e.x-c.v.x)*j,y=a.y,z=a.z+(e.z-c.v.z)*j;if(h)emit(x,y,z,e.x,e.y,e.z,2.8,1.2,.20,.8,.12,.60+.15*T,-.2,.45);else emit(x,y,z,e.x,e.y+.1,e.z,1.8,.62,.07,.5,.14,1.7+RND()*.6,-.45,.55+.25*T)}
  if(RND()<dt*(9+22*T)*q){const e=exhV(3.5+RND()*4,1.7,.84);emit(a.x,a.y,a.z,e.x,e.y+.5,e.z,3,1.35,.18,1,.03+RND()*.025,.6,5,0)}return}const c_=car,v=Math.max(0,c_.speed);a.set(-.5,-.33,-2.1).applyQuaternion(c_.q).add(c_.pos);const q=Math.min(1,fire/6);if(RND()<dt*(26+30*c_.thr)*q)emit(a.x,a.y,a.z,(RND()-.5)*.8+c_.v.x*.75,.3+RND()*.7,c_.v.z*.75-1.2,1.9,.72,.10,.5,.14+RND()*.12,2.2,-.5,.75);if(RND()<dt*(12+22*c_.thr)*q)emit(a.x,a.y,a.z,(RND()-.5)*2.4+c_.v.x*.72,.8+RND()*2.2,c_.v.z*.72-1-RND()*2,3,1.35,.18,1,.05+RND()*.04,.9,6,0)}

// ================= ГУЛ ОЧЕРЕДИ: низкие моторы через срез, без шума
function rumble(v){if(!A||!A.x)return;if(v&&!snd){const x=A.x,f=x.createBiquadFilter(),g=x.createGain();f.type='lowpass';f.frequency.value=150;f.Q.value=.5;g.gain.value=0;const o=[31,37.5,43].map((h,i)=>{const o=x.createOscillator(),l=x.createGain();o.type='sawtooth';o.frequency.value=h;l.gain.value=.4;o.connect(l);l.connect(f);o.start();return o});f.connect(g);g.connect(A.out);snd={o,g,f}}
  else if(!v&&snd){const s=snd,n=A.x.currentTime;snd=null;s.g.gain.setTargetAtTime(0,n,.25);s.o.forEach(o=>o.stop(n+1.6));setTimeout(()=>s.g.disconnect(),1900)}}
T.sound=()=>{if(!snd)return;const d=Math.max(0,Q0-car.pos.z,car.pos.z-Q1),v=muted||state!=='play'?0:.15*clamp(1-d/50,0,1);if(Math.abs(v-(snd.v||0))>.004){snd.v=v;snd.g.gain.setTargetAtTime(v,A.x.currentTime,.1)}};

// ================= ПОДКЛЮЧЕНИЕ
function build(scene){sc=scene;station();queue();bigWheels();buildKit();dom();
  {const cv=document.createElement('canvas');cv.width=cv.height=128;const g=cv.getContext('2d'),q=g.createRadialGradient(64,64,1,64,64,63);q.addColorStop(0,'#fff');q.addColorStop(.12,'#cfeaff');q.addColorStop(.32,'#3f7fc0');q.addColorStop(.65,'#0d2440');q.addColorStop(1,'#000');g.fillStyle=q;g.fillRect(0,0,128,128);orb=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false,toneMapped:false}));orb.visible=false;orb.renderOrder=7;orb.frustumCulled=false;sc.add(orb)}
  gather();
  // обёртки: сами функции не меняем
  {const f=HELP.add;HELP.add=(x,z)=>f(x,z)+T.add(x,z)}{const f=HELP.honk;HELP.honk=()=>T.on?T.honk():f()}{const f=NITRO.ok;NITRO.ok=()=>!(T.on&&T.ph<7)&&f()}
  {const f=control;control=dt=>{f(dt);if(!T.on||dead)return;const c=car,ye=Math.atan2(Math.sin(c.yaw-roadYaw(c.pos.z)),Math.cos(c.yaw-roadYaw(c.pos.z)));if(Math.abs(ye)>.45&&c.inp*ye>=0){/* в очереди не развернуться: руль сам отыгрывает назад */c.inp=-.8*Math.sign(ye);c.steer=-.35*Math.sign(ye)}if(T.ph<5||T.ph===6){c.thr=0;c.rev=false;c.hand=0;if(T.ph>1)c.brk=1;else c.brk=0/* педаль тормоза на накате не держит: до хвоста доедем всё равно */}else if(T.ph===5){c.hand=0;if(way>0)c.rev=false;if(idle>2.2){c.thr=Math.max(c.thr,.5);c.brk=0;c.rev=false}}}}
  {const f=syncCar;syncCar=()=>{f();raise()}}
  /* R посреди очереди: ставим ровно там же, назад не отбрасываем */
  {const f=act.KeyR;act.KeyR=()=>{if(!T.on||T.ph<2||dead)return f();const v=Math.max(0,car.v.z)*.6;placeCar(car.pos.z,ps_u()>0?1.9:-LANE);car.v.z=v;for(const w of car.wheels)w.w=v/WR;camA=null;sfx('clunk',.5)}}
  {const f=spawnFlow;spawnFlow=(ps,v)=>{if(!T.on&&!(DEMO.on&&!done&&ps>560&&ps<930))f(ps,v)}}
  {const f=hits;hits=()=>{if(T.on)HITS.length=0;f()}}{const f=damage;damage=(k,s)=>{if(!T.on)f(k,s)}}
  {const f=camera_;kl={x:0,y:0,z:-999,c:[1,.88,.72],i:0,ny:1,nev:1,off:true};LAMPS.push(kl);/* тёплый свет сбоку, пока растут колёса: пружины видно */let kd=0,kh=0,kw=0,kw_=0,ks=0,ks_=0;camera_=dt=>{const on=T.on&&state==='play';let d=0,h=0;if(on){if(T.ph>=2&&T.ph<=4){d=.6;h=.5}if(T.ph===5||T.ph===6){const n=sst(889,902,car.pos.z);/* под навес ныряем: вывеска висит на шести метрах */d=lerp(way>0?3.6*Math.max(k,.4):1.6,way>0?.5:.2,n);h=lerp(way>0?2.3*Math.max(k,.4)+LF.y*.5:1.5,way>0?1.1:.5,n)}}
    // kw: взгляд поднимается к Деду, пока ждём сигнала; ks: на рост колёс камера съезжает вбок и вниз, видно подвеску
    const q=1-Math.exp(-dt*5.5),B=on&&!calm&&way>0&&(T.ph===5&&t<GO()-(first?.6:.35)||T.ph===4&&t>(first?.75:.35));kw_+=((on&&T.ph>=2&&T.ph<=4&&!B?first?1:.55:0)-kw_)*q;const g=1-Math.exp(-dt*(first?B?4.6:3.6:5.5));/* назад за корму возвращаемся неспешно */ks_+=((B?first?1:.6:0)-ks_)*g;kw+=(kw_-kw)*q;ks+=(ks_-ks)*g;
    kd+=(d-kd)*(1-Math.exp(-dt*2.6));kh+=(h-kh)*(1-Math.exp(-dt*2.6));if(kd<.002&&kh<.002&&kw<.002&&ks<.002){kw=ks=0;if(kl)kl.off=true;return f(dt)}const D=EPIC.d,H_=EPIC.h,U_=EPIC.up,F_=EPIC.f;EPIC.d+=kd+2.6*kw;EPIC.h+=kh+.2*kw;EPIC.up+=(innerHeight>innerWidth?.9:1.15)*kw;EPIC.f-=(innerHeight>innerWidth?0:5)*kw;f(dt);EPIC.d=D;EPIC.h=H_;EPIC.up=U_;EPIC.f=F_;if(camMode!==2)aside(dt);ring()};
   const o=new V3(),p=new V3(),q0=new THREE.Quaternion(),m4=new THREE.Matrix4(),up=new V3(0,1,0);
   function aside(){if(kw>.002&&NY.mor){/* Дед к середине кадра */cam.getWorldDirection(o);p.copy(NY.mor.position).sub(cam.position);const e=Math.atan2(p.x,p.z)-Math.atan2(o.x,o.z);const w=Math.atan2(Math.sin(e),Math.cos(e));cam.rotateOnWorldAxis(up,w*.75*kw*(1-sst(.7,1.5,Math.abs(w))))/* мышкой оглянулись: не тащим */}
    if(ks>.002){const e=.56*ks,c=car.pos;o.copy(cam.position).sub(c);const x=o.x*Math.cos(e)-o.z*Math.sin(e),z=o.x*Math.sin(e)+o.z*Math.cos(e),l=lerp(1,.80,ks);o.set(x*l,lerp(o.y,.55,ks),z*l).add(c);o.y=Math.max(o.y,height(o.x,o.z)+.45);cam.position.copy(o);q0.copy(cam.quaternion);p.copy(c);p.y+=.35+.5*T.up;if(kl){kl.off=ks<.05;kl.i=2.6*ks;kl.x=lerp(c.x,o.x,.62);kl.z=lerp(c.z,o.z,.62);kl.y=c.y+1.5}m4.lookAt(o,p,up);cam.quaternion.setFromRotationMatrix(m4).slerp(q0,1-ks)}}
   // золотой круг держится на Деде
   function ring(){if(!el||!/\br\b/.test(el.className)||!NY.mor)return;cam.updateMatrixWorld();const m=NY.mor,s=m.scale.y;o.copy(m.position);o.y+=s*1.38;p.copy(o);p.y+=s*.62;o.project(cam);p.project(cam);const W=innerWidth,H=innerHeight,y=(p.y-o.y)*H/2,b=ui.r.style,bh=o.z>1;/* оглянулись назад: круг не врёт */b.visibility=bh?'hidden':'';if(bh)return;const r=clamp(y*1.02,H*.07,H*.2);b.setProperty('--x',((o.x+1)*W/2).toFixed(1)+'px');b.setProperty('--y',Math.max(r+6,(1-o.y)*H/2).toFixed(1)+'px');b.setProperty('--r',r.toFixed(1)+'px')}}
  {const f=sound;sound=dt=>{f(dt);T.sound()}}{const f=begin;begin=(...x)=>{T.off();return f(...x)}}T.reset(999)}
{const b=POLE.build,p=POLE.step,r=POLE.reset;POLE.build=async s=>{await b(s);window.ZAST&&await ZAST.mig();build(s)};POLE.step=(dt,play)=>{p(dt,play);T.step(dt,play)};POLE.reset=s=>{r(s);T.reset(s)}}
T._={LF,ROW,STOP,PMP,get way(){return way},get k(){return k},get t(){return t},get te(){return te},get sel(){return sel},set sel(v){sel=v},get first(){return first},get done(){return done},get fire(){return fire},get w0(){return w0},cars:()=>cars,trucks:()=>trucks,hid,start,pick:pick_,deck,G:()=>G,Q:()=>Qg};return T})();
