// «Дедовы колёса»: огромные колёса с подвеской на заправке. Модель и картинка из Blender (scan/koleso.js, scan/koleso_*.jpg; исходники w14/kolesa/blend). window.KOLESO
// Одна сетка на 46 костей, один материал, два вызова рисования вместо девяти. Радиус, вылет и просвет решает azs.js, тут только вид.
// build() отдаёт четыре кости вместо прежних колёс; pose(k) после каждого сдвига кузова; step(dt,k,play) снег и хлопки; off() спрятать.
window.KOLESO=typeof SCAN==='undefined'||!SCAN.koleso?null:(()=>{
const K=SCAN.koleso,T={},B={},NM=['w0','w1','w2','w3',...K.m.susp.bones.map(b=>b[0])];
let sd=11;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;// свой жребий: общий RND не трогаем, чтобы дорога не менялась
const bin=(s,C)=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new C(a.buffer)};
let mesh=null,G,prime=0,k1=0,vk=0,bz=0,bv=0,pop=0,ph=0,lad=0,lv=0,av=0,roll=0;
// картинки грузятся сами и уходят в видеокарту по одной ещё в меню: при появлении колёс ждать нечего
const TXK={};for(const m of'dno'){const t=TXK[m]=new THREE.Texture();if(m==='d')t.encoding=THREE.sRGBEncoding;t.anisotropy=m==='o'?1:8;const c=document.createElement('canvas');c.width=c.height=2;const x=c.getContext('2d');x.fillStyle=m==='d'?'#3a3a3e':m==='n'?'#8080ff':'#ffa000';x.fillRect(0,0,2,2);t.image=c;t.needsUpdate=true;
  const im=new Image(),ok=()=>{t.image=im;t.needsUpdate=true;t.up_=1};im.src=`scan/${typeof LEGKO!=='undefined'&&LEGKO?'m/':''}koleso_${m}.jpg`;im.decode?im.decode().then(ok,()=>{im.onload=ok}):im.onload=ok}
let tr=0;const send=()=>{const R=window.GAME&&GAME.R,t=R&&Object.values(TXK).find(t=>t.up_===1);if(t){t.up_=2;R.initTexture(t)}if(++tr<240&&Object.values(TXK).some(t=>t.up_!==2))setTimeout(send,200)};setTimeout(send,350);

T.build=()=>{G=new THREE.Group();car.g.add(G);for(const n of NM){const b=B[n]=new THREE.Bone();b.name=n;const i=+n[1];if(n[0]==='w'){b.rotation.order='YXZ';car.vis[i].add(b)}else if(n[0]==='h')car.vis[i].add(b);else G.add(b)}
  // колесо одно: левые как есть, правые отражены, а буквы на боковине повёрнуты обратно
  const W=K.m.wheel,S=K.m.susp,D=[W,S].map(d=>({p:bin(d.p,Int16Array),n:bin(d.n,Int8Array),u:bin(d.u,Uint16Array),a:bin(d.a,Uint8Array),j:bin(d.j,Uint8Array),i:bin(d.i,Uint16Array)})),nw=D[0].a.length,ns=D[1].a.length,N=nw*4+ns,P=new Float32Array(N*3),R=new Float32Array(N*3),U_=new Float32Array(N*2),C=new Uint8Array(N*3),J=new Uint8Array(N*4),Q=new Uint8Array(N*4),I=new Uint16Array(D[0].i.length*4+D[1].i.length);let o=0,e=0;
  const put=(d,bone,m)=>{const n=d.a.length;for(let i=0;i<n;i++){const q=o+i;for(let c=0;c<3;c++){const s=m&&!c?-1:1;P[q*3+c]=d.p[i*3+c]/K.k*s;R[q*3+c]=d.n[i*3+c]/127*s;C[q*3+c]=d.a[i]}const u=d.u[i*2]/65535,v=d.u[i*2+1]/65535;U_[q*2]=m&&v>.7499?1-u:u;U_[q*2+1]=v;J[q*4]=bone<0?d.j[i*4]+4:bone;Q[q*4]=255}
    for(let i=0;i<d.i.length;i+=3){I[e]=d.i[i]+o;I[e+1]=d.i[i+(m?2:1)]+o;I[e+2]=d.i[i+(m?1:2)]+o;e+=3}o+=n};
  for(let i=0;i<4;i++)put(D[0],i,i%2);put(D[1],-1,0);
  const g=new THREE.BufferGeometry(),A=(k,v,q,f)=>g.setAttribute(k,new THREE.BufferAttribute(v,q,f));A('position',P,3);A('normal',R,3);A('uv',U_,2);A('color',C,3,true);A('skinIndex',J,4);A('skinWeight',Q,4,true);g.setIndex(new THREE.BufferAttribute(I,1));
  const m=std({snow:0,skinning:true,vertexColors:true,map:TXK.d,normalMap:TXK.n,roughnessMap:TXK.o,metalnessMap:TXK.o,roughness:1,metalness:1});m.onBeforeCompile=s=>{nivL(s);s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directSpecular=min(reflectedLight.directSpecular,vec3(.7));')};
  mesh=T.mesh=new THREE.SkinnedMesh(g,m);mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true;mesh.visible=false;mesh.name='koleso';car.g.add(mesh);mesh.bind(new THREE.Skeleton(NM.map(n=>B[n]),NM.map(()=>new THREE.Matrix4())),new THREE.Matrix4());T.bones=B;return[0,1,2,3].map(i=>B['w'+i])};

// ================= ПОЗА: всё тянется между ступицами и рамой
const a=new V3(),b=new V3(),c=new V3(),d=new V3(),Y1=new V3(0,1,0),Z1=new V3(0,0,1),q=new THREE.Quaternion(),q2=new THREE.Quaternion();
// кость из точки p в сторону t вдоль своей оси; len: длина, под которую лепили (0 не тянуть)
const aim=(n,p,t,ax,len,s=1)=>{const o=B[n];d.copy(t).sub(p);const l=d.length();o.position.copy(p);o.quaternion.setFromUnitVectors(ax,d.divideScalar(l));o.scale.set(s,s,s);if(len)o.scale[ax===Y1?'y':'z']=l/len;return l};
T.pose=k=>{if(!mesh)return;if(prime&&prime<99)unprime();mesh.visible=true;const V=car.vis,s=clamp(k*1.15,.05,1),f=clamp(k,0,1),yT=lerp(.02,-.10,f);
  B.fr.position.set(0,lerp(-.10,-.265,f),0);B.fr.scale.setScalar(lerp(.7,1,f));
  for(let i=0;i<4;i++){const h=V[i].position,e=Math.sign(h.x),z=Math.sign(h.z);B['h'+i].scale.setScalar(s);
    // пружина стоит на мосту, шток внутри стакана
    a.set(e*lerp(.45,.60,f),h.y+.10*s,h.z*.985);b.set(e*.54,yT,h.z*.965);aim('s'+i,a,b,Y1,K.L,lerp(.55,1,f));aim('r'+i,a,b,Y1,0,s);c.copy(a);aim('c'+i,b,a,Y1,0,s);B['c'+i].quaternion.multiply(q2.setFromAxisAngle(Z1,Math.PI));
    a.set(e*.44,h.y-.06*s,h.z-z*.10);b.set(e*.36,yT-.10,h.z-z*.42);aim('e'+i,a,b,Y1,0,s);aim('d'+i,b,a,Y1,0,s);B['d'+i].quaternion.multiply(q2);
    a.set(e*.345,-.33*f-.02,z*.24);b.set(e*.44,h.y-.06*s,h.z-z*.09);aim('t'+i,a,b,Z1,1,s);a.set(e*.36,-.27*f-.02,z*.52);b.set(e*.22,h.y+.22*s,h.z-z*.02);aim('t'+(i+4),a,b,Z1,1,s)}
  for(let j=0;j<2;j++){const p=V[j*2].position,r=V[j*2+1].position,z=j?-1:1;a.addVectors(p,r).multiplyScalar(.5);q.setFromAxisAngle(Z1,Math.atan2(p.y-r.y,p.x-r.x));const m=B['a'+j],g=B['g'+j];m.position.copy(a);m.quaternion.copy(q);m.scale.set(p.distanceTo(r)/2.48,s,s);g.position.copy(a);g.quaternion.copy(q);g.scale.setScalar(s);
    c.set(0,-.305*f,z*.23);b.copy(a).setZ(a.z-z*.27*s);aim('k'+j,c,b,Z1,1,s);B['k'+j].quaternion.multiply(q2.setFromAxisAngle(Z1,roll*z))
    if(!j){B.st.position.copy(a);B.st.position.z-=.30*s;B.st.position.y-=.03;B.st.position.x=-Math.sin(V[0].rotation.y)*.16;B.st.quaternion.copy(q);B.st.scale.set(p.distanceTo(r)/2.48,s,s)}}
  roll=(car.wheels[0].rot+car.wheels[2].rot)*1.5%6.2832;
  // лесенка выпадает из-под порога и болтается на поворотах
  for(let i=0;i<2;i++){const l=B['l'+i],e=i?-1:1;l.position.set(e*.80,-.235,.02);l.rotation.set(-av*.05,0,e*(1-lad)*2.6+roll_);l.scale.setScalar(clamp(k*2-.6,.01,1))}
  // надуваются: пока растут, шина вширь гуляет сама по себе
  for(let i=0;i<4;i++){const o=B['w'+i];o.scale.x*=1+bz*(i%2?1:.8)}};
let roll_=0;
function unprime(){prime=99;mesh.scale.setScalar(1);mesh.visible=false}
// меню: первые кадры сетка рисуется крошечной под машиной, чтобы шейдер и буферы были готовы заранее
T.off=()=>{if(!mesh)return;const m=state==='menu'&&NY.on;if(m&&prime<6){prime++;for(const n of NM){B[n].scale.setScalar(.002)}mesh.visible=true;return}if(prime&&prime<99)unprime();if(prime!==99||mesh.visible)mesh.visible=false};

// ================= СНЕГ: хлопок, выдох, комья
const at=(i,x,y,z)=>(fw=i<2,a).set(x,y,z).applyQuaternion(car.vis[i].quaternion).add(car.vis[i].position).applyQuaternion(car.g.quaternion).add(car.g.position);
// ночью погода гасит частицы до шестой части: под фонарями заправки поднимаем снег до яркости дороги
let fw=0;/* перед колёсами ещё и фары светят */const snowy=(r,g,b_,...x)=>{const f=(fw?.40:.80)/Math.max(.16,U.lv.value);emit(a.x,a.y,a.z,b.x+x[4]*car.v.x,b.y,b.z+x[4]*car.v.z,r*f,g*f,b_*f,x[0],x[1],x[2],x[3],x[5]||0)};
// у частиц тяжесть больше 4 держит густоту, меньше тает сразу; густота выше .9 рисует комок с краем
function burst(n,v,sz){for(let i=0;i<4;i++){const e=i%2?-1:1;for(let j=0;j<n;j++){const m=j%2,t=rn()*6.283,r=WR*(.6+.45*rn()),y=Math.cos(t),z=Math.sin(t);at(i,e*(.1+.3*rn()),y*r,z*r);b.set(e*(.5+2.4*rn()),y*v*(.3+.7*rn())+1.4,z*v*(.3+.7*rn())).applyQuaternion(car.q);if(m)snowy(.55,.60,.70,.95,sz*(.16+.6*rn()*rn()),1.2,9.8,1);else{b.multiplyScalar(.6);snowy(.80,.87,1,.28,sz*(1.6+1.8*rn()),.45+.4*rn(),4.2,1,1.9)}}}}
T.step=(dt,k,play)=>{if(!mesh)return;const v=(k-k1)/Math.max(dt,.004);k1=k;if(k<=0){ph=0;bz=bv=lad=lv=0;return}
  const nn=calm?.45:1;for(let h=Math.min(dt,.1);h>1e-4;h-=1/120){const g=Math.min(h,1/120);bv+=(-260*bz-(9)*bv+clamp(v,-3,6)*24)*g;bz=clamp(bz+bv*g,-.12,.24);const w=clamp(k*1.6-.9,0,1);lv+=((w-lad)*60-5*lv)*g;lad+=lv*g}av=lerp(av,car.speed,1-Math.exp(-dt*6));roll_=clamp(car.w.y*.18,-.2,.2);
  if(!play)return;
  if(ph===0){ph=1;burst(12*nn|0,2.4,.28)}// старые колёса пропали в облаке
  if(ph===1&&k>.93){ph=2;burst(26*nn|0,5.5,.24);sfx('clunk',.4)}// дулись, дулись и встали: хлопок
  if(ph===2&&AZS.ph>=6&&v<-.05&&k<.99){ph=3;burst(8*nn|0,3,.22)}
  if(ph===3&&rn()<dt*60*nn){const i=rn()*4|0,e=i%2?-1:1;at(i,e*.4,WR*.5,0);b.set(e*(4+3*rn()),rn()*2-.5,rn()*2-1).applyQuaternion(car.q);b.y+=1;snowy(.8,.88,1,.24,.2,.4,4.2,1,2)}
  if(ph===3&&k<.09){ph=4;burst(10*nn|0,2.4,.28)}
  // комья с протектора: летят назад и вверх, падают тяжело
  const s=Math.abs(car.speed);if(ph===2&&s>1.5&&k>.9){let n=Math.min(6,s*1.6)*dt*12*nn;while(n>0){if(n<1&&rn()>n)break;n--;const i=rn()*4|0,w=car.wheels[i];if(!w.on)continue;const t=Math.PI*(1.12+.30*rn()),y=Math.cos(t)*WR,z=Math.sin(t)*WR;at(i,(rn()-.5)*.6,y,z);b.set((rn()-.5)*1.4,1.4+rn()*2.6+s*.16,-s*(.15+.35*rn())).applyQuaternion(car.q);snowy(.36,.40,.48,.95,.05+rn()*rn()*.22,1.1,9.8,.5)}
    if(rn()<dt*s*2.2*nn){const i=2+(rn()*2|0);at(i,(rn()-.5)*.5,-WR*.9,-.3);b.set(0,1.8,0);snowy(.72,.80,.94,.24,.5,.7,4.1,.3,1.4)}}};
T._={B,NM,get lad(){return lad},get bz(){return bz},get prime(){return prime}};return T})();
