// Модели боя: мандариномёт на крыше, ковёр-самолёт, злой снеговик, мандарин, кожура, долька, сетка мандаринов. Сделано в Blender (scan/boy_mod.js, scan/boy_*.jpg; исходники w14/model/blend). window.BOYMOD
// Всё рисуется готовым шейдером крыльев (krylo.js), новых программ в кадре нет. Тел два материала на всё: a мандариномёт и мандарины, b ковры и снеговик.
//  gun()       один на игру, сам висит на машине и сам ходит из KRYLO.step. .spin обороты стволов, рад/с (разгон и выбег сами); .muzzle точка вылета (Object3D, +z по стволу); .fire() один выстрел: отдача, лента, крышка трубы; .ammo 0..1 сколько в ящике; .heat 0..1 дым из стволов
//  carpet(n)   узор n 0..3 (3 обоз). .o корень (нос +z, 2,5 x 3,8 м); .step(dt); .amp волна; .sp скорость волны; .bank крен для кромки; .fold 0 летит, 1 сложился, -1 повис; .lamp гирлянда; .seat место седока; .at(z,out) точка на ковре
//  snowman()   .o корень (ноль под ним); .step(dt); .yaw .pitch куда смотрит; .mad 0..1; .throw_(f) замах 0,45 с, потом f(); .hand точка вылета; .burst(v) рассыпался, v скорость в мире; .gone разлетелся до конца; .reset()
//  rider(n)    ковёр и седок вместе: .o, .c, .s, .bag (у обоза); .step(dt); .hit(v) сбит: седок рассыпается, ковёр складывается; .reset()
//  tangerine(r) peel(r) slice(r) bag()   крупные, r радиус в метрах
//  flock(вид,n) вид tang|peel|slice|ice|ball: n мелких одной сеткой и одним вызовом. .b[i] кость: position, quaternion, scale; .put(i,x,y,z,s) .hide(i)
window.BOYMOD=typeof SCAN==='undefined'||!SCAN.boy||!window.KRYLO?null:(()=>{
const D=SCAN.boy,T={hide:0,on:0/* 0 лежит в багажнике, 0…1 выскакивает, 1 стоит на крыше: ведёт poly_boy.js на взлёте */},K=KRYLO,TAU=Math.PI*2,ALL=[];
let sd=11;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647; // свой жребий: общий RND не трогаем
const bin=(s,C)=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new C(a.buffer)};
// ================= КАРТИНКИ: пока не пришли, ровный цвет; в видеокарту по одной ещё в меню
const TX={};for(const a of'ab')for(const m of'dno'){const t=TX[a+m]=new THREE.Texture();if(m==='d')t.encoding=THREE.sRGBEncoding;t.anisotropy=m==='o'?1:8;const c=document.createElement('canvas');c.width=c.height=2;const x=c.getContext('2d');x.fillStyle=m==='d'?a==='a'?'#b8702c':'#a8a4a0':m==='n'?'#8080ff':'#ffa000';x.fillRect(0,0,2,2);t.image=c;t.needsUpdate=true;
  const im=new Image(),ok_=()=>{t.image=im;t.needsUpdate=true;t.up_=1},ok=()=>window.PLAV&&PLAV.later?PLAV.later(t,ok_):ok_()/* телефону картинка нужна только к концу дороги, см. plavno.js */;im.src=`scan/${typeof LEGKO!=='undefined'&&LEGKO?'m/':''}boy_${a}_${m}.jpg`;im.decode?im.decode().then(ok,()=>{im.onload=ok}):im.onload=ok}
let tr=0;const send=()=>{const R=window.GAME&&GAME.R,t=R&&Object.values(TX).find(t=>t.up_===1);if(t){t.up_=2;R.initTexture(t)}if(++tr<240&&Object.values(TX).some(t=>t.up_!==2))setTimeout(send,200)};setTimeout(send,900);
// материал крыльев со своими картинками: шейдер тот же до буквы, поэтому второй раз не собирается
const MT={},mat=(a,glow)=>{const k=a+(glow||'');if(MT[k])return MT[k];const s=K._.ms[0].material,m=new THREE.MeshStandardMaterial({skinning:true,vertexColors:true,map:TX[a+'d'],normalMap:TX[a+'n'],roughnessMap:TX[a+'o'],metalnessMap:TX[a+'o'],roughness:1,metalness:1});m.envMapIntensity=s.envMapIntensity;m.onBeforeCompile=s.onBeforeCompile;m.customProgramCacheKey=s.customProgramCacheKey;if(glow)m.emissive.setHex(glow);MATS.push(m);return MT[k]=m};
// ================= СЕТКИ И КОСТИ
const GEO={};function geo(n,rug=0){const key=n+rug;if(GEO[key])return GEO[key];const d=D.m[n],g=new THREE.BufferGeometry(),S=(k,v,q,f)=>g.setAttribute(k,new THREE.BufferAttribute(v,q,f));
  if(rug){const b=geo(n);for(const k in b.attributes)g.setAttribute(k,b.attributes[k]);g.setIndex(b.index);const u=b.attributes.uv.array.slice();for(let i=0;i<u.length;i+=2)if(u[i]<.2505&&u[i+1]>248/1024-.002)u[i]+=.25*rug;S('uv',u,2)}
  else{const A=bin(d.a,Uint8Array),c=new Uint8Array(A.length*3);for(let i=0;i<A.length;i++)c[i*3]=c[i*3+1]=c[i*3+2]=A[i];S('position',Float32Array.from(bin(d.p,Int16Array),v=>v/D.k),3);S('normal',Float32Array.from(bin(d.n,Int8Array),v=>v/127),3);S('uv',Float32Array.from(bin(d.u,Uint16Array),v=>v/65535),2);S('color',c,3,true);S('skinIndex',bin(d.j,Uint8Array),4);S('skinWeight',bin(d.w,Uint8Array),4,true);g.setIndex(new THREE.BufferAttribute(bin(d.i,Uint16Array),1))}
  return GEO[key]=g}
function make(n,rug,glow){const d=D.m[n],o=new THREE.SkinnedMesh(geo(n,rug),mat(d.at==='a'?'a':'b',glow)),B={},L=[],I=[];o.name='boy_'+n;for(const[k,p,u]of d.bones){const b=new THREE.Bone(),q=u<0?[0,0,0]:d.bones[u][1];b.name=k;b.position.set(p[0]-q[0],p[1]-q[1],p[2]-q[2]);b.h=b.position.clone();b.P=new V3(...p);(u<0?o:L[u]).add(b);B[k]=b;L.push(b);I.push(new THREE.Matrix4().makeTranslation(-p[0],-p[1],-p[2]))}
  o.frustumCulled=false;o.receiveShadow=true;o.bind(new THREE.Skeleton(L,I),new THREE.Matrix4());o.B=B;ALL.push(o);return o}
const big=(n,r)=>{const o=make(n);o.scale.setScalar(r);return o};
T.tangerine=(r=.3)=>big('tang',r);T.peel=(r=.3)=>big('peel',r);T.slice=(r=.3)=>big('slice',r);T.bag=()=>make('bag');
// стая мелочи: каждая штука это кость, сетка одна
const KIND={tang:['ftang',.22,0x3a1002],peel:['fpeel',.2,0x300f02],slice:['slice',.16,0x4a2404],ice:['fice',.34,0x10222e],ball:['fball',.2,0x141a20]};
T.flock=(kind,n=48)=>{const[m,r,gl]=KIND[kind],d=D.m[m],s=geo(m),g=new THREE.BufferGeometry(),A=s.attributes,V=A.position.count,I=s.index.array,ix=new(V*n>65535?Uint32Array:Uint16Array)(I.length*n),J=new Uint16Array(V*n*4),W=new Uint8Array(V*n*4);
  for(const k of['position','normal','uv','color']){const a=A[k],b=new a.array.constructor(a.array.length*n);for(let i=0;i<n;i++)b.set(a.array,i*a.array.length);g.setAttribute(k,new THREE.BufferAttribute(b,a.itemSize,a.normalized))}
  for(let i=0;i<n;i++){for(let j=0;j<I.length;j++)ix[i*I.length+j]=I[j]+i*V;for(let j=0;j<V;j++){J[(i*V+j)*4]=i;W[(i*V+j)*4]=255}}g.setAttribute('skinIndex',new THREE.BufferAttribute(J,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(W,4,true));g.setIndex(new THREE.BufferAttribute(ix,1));
  const o=new THREE.SkinnedMesh(g,mat(d.at==='a'?'a':'b',gl)),b=[];for(let i=0;i<n;i++){const q=new THREE.Bone();q.scale.setScalar(1e-5);o.add(q);b.push(q)}o.bind(new THREE.Skeleton(b,b.map(()=>new THREE.Matrix4())),new THREE.Matrix4());o.frustumCulled=false;o.name='boy_flock_'+kind;o.b=b;o.n=n;o.r=r;
  o.put=(i,x,y,z,k=1)=>{b[i].position.set(x,y,z);b[i].scale.setScalar(r*k)};o.hide=i=>b[i].scale.setScalar(1e-5);ALL.push(o);return o};

// ================= МАНДАРИНОМЁТ
let G=null;const PT=D.m.gun.belt.map(p=>new V3(...p)),LEN=[0];for(let i=1;i<PT.length;i++)LEN.push(LEN[i-1]+PT[i].distanceTo(PT[i-1]));
const v1=new V3(),v2=new V3(),v3=new V3(),q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),e1=new THREE.Euler(),Z_=new V3(0,0,1),NB=9;
const path=(s,p,d)=>{s=clamp(s,0,1)*LEN[LEN.length-1];let i=1;while(i<LEN.length-1&&LEN[i]<s)i++;p.lerpVectors(PT[i-1],PT[i],(s-LEN[i-1])/(LEN[i]-LEN[i-1]));d.subVectors(PT[i],PT[i-1]).normalize()};
T.gun=()=>{if(G||!K._.G)return G;const o=make('gun');G=o;o.castShadow=true;o.visible=false;car.g.add(o);const B=o.B;o.spin=0;o.rpm=0;o.ammo=1;o.heat=0;o.blt=1/* сколько ленты уже вставлено */;o.muzzle=new THREE.Object3D();o.muzzle.position.set(0,0,1.04);B.kick.add(o.muzzle);
  B.bt=[];for(let j=0;j<NB;j++){const b=B['t'+j];path(j/NB,v1,v2);b.q=new THREE.Quaternion().setFromUnitVectors(Z_,v2).invert();B.bt.push(b)}
  {const L=D.m.gun.glow,g=new THREE.BufferGeometry(),p=[],c=[],h=[];for(const l of L){p.push(l[0]-D.gun[0],l[1]-D.gun[1],l[2]+.24);c.push(...COL[l[3]]);h.push(h.length*.6,.1)}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('c',new THREE.Float32BufferAttribute(c,3));g.setAttribute('h',new THREE.Float32BufferAttribute(h,2));B.brl.add(o.pts=lit(g))}
  let k=0,kv=0,ph=0,pt_=0,fl=0,fv=0,am=1,sm=0;
  o.fire=()=>{kv-=1.5;pt_+=1;fv+=5+rn()*4;return o};
  o.step=dt=>{o.rpm+=(o.spin-o.rpm)*(1-Math.exp(-dt*(o.spin>o.rpm?7:1.5)));if(o.rpm<.05&&!o.spin)o.rpm=0;B.brl.rotation.z=(B.brl.rotation.z+o.rpm*dt)%TAU;
    const h=Math.min(dt,.033);kv+=(-900*k-34*kv)*h;k=clamp(k+kv*h,-.05,.02);B.kick.position.z=B.kick.h.z+k;
    // лента ползёт на мандарин за выстрел; входящий в воронку пропадает, у ящика появляется новый
    if(pt_-ph>6)ph=pt_-6;ph+=(pt_-ph)*(1-Math.exp(-dt*16));const f=ph%1;for(let j=0;j<NB;j++){const b=B.bt[j],s=(j+f)/NB;path(s,v1,v2);b.position.copy(v1);const w=Math.min(1,o.rpm/30)*(calm?.3:1);b.position.y+=w*.010*Math.sin(U.t.value*31+j*1.9);b.quaternion.setFromUnitVectors(Z_,v2).multiply(b.q);b.scale.setScalar(Math.max(1e-5,sst(0,.06,s)*(o.ammo>0||j>NB*.55?1:0)*(o.blt<1?sst(j,j+1,o.blt*NB):1)))}
    am+=(o.ammo-am)*(1-Math.exp(-dt*4));B.fill.position.y=B.fill.h.y-.135*(1-clamp(am,0,1));
    // пылесос дрожит, крышка трубы хлопает
    const w=Math.min(1,o.rpm/20)*(calm?.4:1),t=U.t.value;B.vac.rotation.set(.006*w*Math.sin(t*53),0,.016*w*Math.sin(t*67));B.vac.scale.setScalar(1+.008*w*Math.sin(t*41));fv+=(-60*fl-7*fv+(o.rpm>4?14*w*(1+Math.sin(t*37)):0))*h;fl=clamp(fl+fv*h,0,1.25);if(fl<=0&&fv<0)fv*=-.25;B.flap.rotation.z=-fl;
    o.pts.k=K.lamp*lerp(.55,1,WX.nt)*(1+w*.5);o.pts.visible=K.lamp>.02;
    if(o.visible&&(o.heat>.35||fv>2)&&(sm-=dt)<0){sm=.07+.12*(1-o.heat);const m=o.heat>.35&&rn()<.6;v1.set(m?D.gun[0]+(rn()-.5)*.2:.555,m?D.gun[1]:2.05,m?.62:-.535).applyQuaternion(car.q).add(car.pos);v2.copy(car.v).multiplyScalar(.7);emit(v1.x,v1.y,v1.z,v2.x+(rn()-.5)*.6,v2.y+.8+rn(),v2.z+(rn()-.5)*.6,.24,.22,.21,.34+.3*o.heat,.07+rn()*.08,.7,-.6,1.5)}};
  return o};
// до взлёта его не видно: лежит в багажнике. На взлёте вылетает оттуда дугой, кувыркнувшись, и встаёт на крышу. Пылинкой в меню рисуется, чтобы в небе ничего не собиралось
const CN=new V3(.12,1.75,-.45);function onCar(dt,show){const o=T.gun();if(!o)return;const g=K._.G,q=T.on,big=g.scale.x>.01;o.visible=g.visible&&K._.mv>0&&!T.hide&&(q>0||!big);o.scale.copy(g.scale);if(!o.visible){o.rpm=0;return}
  if(big&&q<1){const h=sst(0,1,q),k=lerp(.28,1,sst(0,.7,q));o.scale.multiplyScalar(k);o.rotation.set(-2.6*(1-sst(.1,.95,q)),0,.5*Math.sin(h*Math.PI));v1.copy(CN).multiplyScalar(k).applyEuler(o.rotation);o.position.set(lerp(0,CN.x,h),lerp(.75,CN.y,h)+1.55*Math.sin(Math.PI*Math.pow(h,.8)),lerp(-2.1,CN.z,h)).sub(v1)}else{o.position.set(0,0,0);o.rotation.set(0,0,0)}o.step(dt)}
// крылья собираются первыми, мы берём их шейдер; шаг тоже общий. В меню всё на миг рисуется пылинкой, чтобы в бою ничего не догружалось
let warm=0,WM=null;{const st=K.step;K.step=(dt,k,s,show,fly)=>{st(dt,k,s,show,fly);const g=K._.G;if(!g)return;const dust=g.visible&&g.scale.x<.01;onCar(dt,show);
  if(dust&&!warm){warm=1;WM=new THREE.Group();for(const n of['carpet','snow','tang','peel','slice','bag']){const o=make(n);ALL.pop();WM.add(o)}for(let i=1;i<4;i++){const o=make('carpet',i);ALL.pop();WM.add(o)}WM.scale.setScalar(.002);car.g.add(WM)}else if(!dust&&warm===1){warm=2;car.g.remove(WM);WM.traverse(o=>{if(o.isSkinnedMesh&&o.skeleton.boneTexture)o.skeleton.dispose&&o.skeleton.dispose()});WM=null}}}

// ================= КОВЁР
const RZ=D.rz,NR=RZ.length,HW=D.W/2;let ptM=null;const COL=[[1,.16,.06],[1,.62,.10],[.12,1,.25],[.22,.5,1]];
// огни: один материал на всех, яркость у каждого своя. Первый раз рисуется в меню вместе с мандариномётом: шейдер запоминает число ламп, позже он собрался бы заново
const ptMat=()=>{if(ptM)return ptM;const s=K._.G.children.find(o=>o.isPoints).material;return ptM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{H:s.uniforms.H,t:U.t,k:{value:1}},vertexShader:s.vertexShader,fragmentShader:s.fragmentShader})},lit=g=>{const o=new THREE.Points(g,ptMat());o.k=0;o.frustumCulled=false;o.renderOrder=5;o.onBeforeRender=()=>{ptM.uniforms.k.value=o.k;ptM.uniformsNeedUpdate=true};return o};
T.carpet=(n=0)=>{const o=make('carpet',n%4),B=o.B,L=D.m.carpet.glow,N=L.length,c={o:new THREE.Group(),mesh:o,n,amp:1,sp:1,bank:0,fold:0,lamp:1,seat:new THREE.Object3D(),t:rn()*20,f:0,fv:0,eyes:null};c.o.add(o);c.o.add(c.seat);
  const Y=[[],[]],ZZ=[[],[]],A=[[],[]];
  const g=new THREE.BufferGeometry(),P=new Float32Array((N+2)*3),C=[],H=[];for(const l of L){C.push(...COL[l[3]]);H.push(H.length*.37%6.283,.32)}for(let i=0;i<2;i++){C.push(1,.34,.05);H.push(0,.45)}g.setAttribute('position',new THREE.BufferAttribute(P,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('c',new THREE.Float32BufferAttribute(C,3));g.setAttribute('h',new THREE.Float32BufferAttribute(H,2));const pts=c.pts=lit(g);c.o.add(pts);
  // где на полотне точка (x,z): вес рядов и сторон тот же, что у сетки
  const spot=(x,y,z,out)=>{let i=0;while(i<NR-2&&z>RZ[i+1])i++;const t=clamp((z-RZ[i])/(RZ[i+1]-RZ[i]),0,1),u=clamp(x/D.W+.5,0,1);out.set(0,0,0);for(const[r,w]of[[i,1-t],[i+1,t]])for(const[s,q]of[['L',u],['R',1-u]]){const k=w*q;if(k<.001)continue;const b=B[r+s];v3.set(x-b.P.x,y,z-b.P.z).applyMatrix4(b.matrix);out.addScaledVector(v3,k)}return out};
  c.at=(z,out,x=0)=>spot(x,0,z,out);
  c.step=dt=>{c.t+=dt*c.sp;c.fv+=(38*(c.fold-c.f)-7*c.fv)*Math.min(dt,.033);c.f+=c.fv*Math.min(dt,.033);const t=c.t*5.2,F=clamp(c.f,-1.12,1.08),k=c.amp*(calm?.55:1)*(1-.6*Math.abs(F));
    for(let s=0;s<2;s++){const e=s?-1:1,ph=e*.42+c.n*1.3,y0=.05*Math.sin(t*.55+ph)*k+e*c.bank*.12,sl=z=>k*(.15+.05*Math.abs(z))*Math.sin(t-z*1.75+ph)+k*.05*Math.sin(t*1.9-z*3.4+ph*2);
      for(const d of[1,-1]){let y=y0,z=0,pz=0;for(let i=d>0?NR/2:NR/2-1;i>=0&&i<NR;i+=d){const z0=Math.abs(RZ[i]),l=z0-pz;pz=z0;const zm=(z0-l*.5),q=d*sl(d*zm)+F*1.52*sst(0,.62,zm)+(z0>2?-.25*(1-Math.abs(F)):0);y+=Math.sin(q)*l;z+=Math.cos(q)*l;Y[s][i]=y;ZZ[s][i]=d*z;A[s][i]=-d*(d*sl(RZ[i])+F*1.52*sst(0,.62,z0))}}}
    for(let i=0;i<NR;i++){const r=Math.atan2(Y[0][i]-Y[1][i],D.W);for(let s=0;s<2;s++){const b=B[i+(s?'R':'L')];b.position.set((s?-1:1)*HW*Math.cos(r)*(1-.10*Math.abs(F)*(i%3-1)*.3),Y[s][i],ZZ[s][i]);b.rotation.set(A[s][i],0,r);b.updateMatrix()}}
    // место седока: ряд под ним, качается вполсилы
    c.at(.72,c.seat.position);c.at(.35,v1);c.at(1.1,v2);const pt=Math.atan2(v2.y-v1.y,v2.z-v1.z),rl=Math.atan2(Y[0][6]-Y[1][6],D.W);c.seat.rotation.set(-pt*.7,0,rl*.8);
    for(let i=0;i<N;i++){const l=L[i];spot(l[0],l[1],l[2],v1);P[i*3]=v1.x;P[i*3+1]=v1.y;P[i*3+2]=v1.z}
    if(c.eyes&&c.eyes.o.visible&&!c.eyes.dead){c.o.updateMatrixWorld(true);m1.copy(c.o.matrixWorld).invert();c.eyes.eye(P,N*3,m1)}else for(let i=0;i<6;i++)P[N*3+i]=i%3===1?-1e4:0;
    g.attributes.position.needsUpdate=true;pts.k=c.lamp*lerp(.65,1.15,WX.nt);pts.visible=c.lamp>.02};
  c.reset=()=>{c.f=c.fv=c.fold=0;c.lamp=c.amp=c.sp=1;c.bank=0;c.o.visible=true};c.reset();c.step(0);return c};
const m1=new THREE.Matrix4(),m2=new THREE.Matrix4();

// ================= СНЕГОВИК
const FREE=['bot','mid','head','buck','nose','armL','armR'],GL=D.m.snow.glow;
T.snowman=()=>{const o=make('snow'),B=o.B,s={o,mesh:o,yaw:0,pitch:0,mad:.5,aim:0/* замах: 1 рука со снежком над головой и ждёт */,av:0,dead:0,gone:false,lean:0,hand:new THREE.Object3D(),t:rn()*20,rein:null},w=[],G0=new V3(),up=Object.fromEntries(D.m.snow.bones.map(b=>[b[0],b[2]<0?null:D.m.snow.bones[b[2]][0]]));B.ball.add(s.hand);let th=-1,cb=null,ho=0,yw=0,pw=0;
  const home=()=>{for(const k in B){const b=B[k];(up[k]?B[up[k]]:o).add(b);b.position.copy(b.h);b.quaternion.set(0,0,0,1);b.scale.setScalar(k==='ball'||k[0]==='l'?1e-5:1)}w.length=0};
  s.throw_=(f,t0=0)=>{if(s.dead||th>=0&&!t0)return false;th=t0;cb=f||null;return true};
  s.eye=(P,i,inv)=>{B.head.updateWorldMatrix(true,false);m2.multiplyMatrices(inv,B.head.matrixWorld);for(const[,p]of GL){v1.set(p[0]-B.head.P.x,p[1]-B.head.P.y,p[2]-B.head.P.z).applyMatrix4(m2);P[i++]=v1.x;P[i++]=v1.y;P[i++]=v1.z}};
  s.step=dt=>{s.t+=dt;const t=s.t;if(s.dead)return pieces(dt);const e=1-Math.exp(-dt*7),c=calm?.5:1;yw+=(clamp(s.yaw,-1.5,1.5)-yw)*e;pw+=(clamp(s.pitch,-.6,.6)-pw)*e;
    B.mid.rotation.set(.05*Math.sin(t*3.1)*c+s.lean*.3,yw*.22,.05*Math.sin(t*2.3+1)*c);B.head.rotation.set(-pw+.05*Math.sin(t*4.3)*c,yw*.72,.09*Math.sin(t*1.9)*c);B.buck.rotation.z=.06*Math.sin(t*5.7)*c;B.buck.rotation.x=.05*Math.sin(t*4.9)*c;B.nose.rotation.x=.05*Math.sin(t*9)*c;
    const m=clamp(s.mad,0,1)+(th>=0?.5:0);for(const[k,q]of[['brL',1],['brR',-1]]){const b=B[k];b.rotation.z=q*(.30-.42*m+.05*Math.sin(t*13+q));b.position.y=b.h.y+.02-.035*m}
    B.sA.rotation.set(.16*Math.sin(t*9)*c-.1,.28*Math.sin(t*7.1)*c,.2*Math.sin(t*5));B.sB.rotation.set(.32*Math.sin(t*9-1.1)*c,.45*Math.sin(t*7.1-1)*c,.2*Math.sin(t*6));
    // левая держит вожжу, правая кидает: замах за голову, хлёст вперёд, назад к вожже
    let r=0,l=0;s.av+=((s.aim||0)-s.av)*(1-Math.exp(-dt*14));if(th<0){r=s.av;l=sst(.05,.35,s.av);B.ball.scale.setScalar(Math.max(1e-5,1.9*sst(.05,.55,s.av)))}if(th>=0){const p=th;th+=dt;r=th<.38?sst(0,.34,th):th<.52?1-1.75*sst(.38,.50,th):-.75*(1-sst(.56,.95,th));l=sst(.02,.2,th)*(1-sst(.6,.95,th));B.ball.scale.setScalar(th<.45?Math.max(1e-5,1.9*sst(.05,.30,th)):1e-5);if(p<.45&&th>=.45&&cb){const f=cb;cb=null;f(s)}if(th>1)th=-1}
    B.armR.rotation.set(-1.9*r-.25*l,0,-.35*r-.15*l);B.armL.rotation.set(.06*Math.sin(t*6)*c,0,.05*Math.sin(t*4.4)*c);
    ho+=(l-ho)*(1-Math.exp(-dt*18));for(const[k,q]of[['L',1],['R',-1]]){const b=B['rn'+k];b.position.copy(b.h);if(s.rein){s.rein(b.h.x,v1);b.position.x=v1.x;b.position.y=v1.y;b.position.z=v1.z}if(k==='R'&&ho>.01){b.position.lerp(v2.set(-.40,.30,.62),ho*.0);}}
    // вожжа правой руки на замахе остаётся на ковре: сустав тянется, поэтому прячем её в варежку
    B.rnR.scale.setScalar(1);if(ho>.01){B.armR.updateMatrix();v1.set(-.44,.52,.80).sub(B.armR.P).applyMatrix4(B.armR.matrix).add(B.mid.P);B.rnR.position.lerp(v1,ho)}};
  // рассыпался: каждая часть летит сама, лежит в осях тела, застывшего на месте удара
  s.burst=v=>{if(s.dead)return;s.dead=1;s.gone=false;s.dt=0;th=-1;cb=null;const sc=car.g.parent;o.updateWorldMatrix(true,true);if(o.parent!==sc)sc.attach(o);o.updateMatrixWorld(true);B.ball.scale.setScalar(1e-5);
    const inv=q1.copy(o.quaternion).invert(),vl=v2.copy(v||v1.set(0,0,0)).applyQuaternion(inv);G0.set(0,-15,0).applyQuaternion(inv);o.attach(B.sA);for(const k of['L','R'])B['arm'+k].attach(B['rn'+k]);
    for(const k of['nose','buck','head','armL','armR','mid','bot'])o.attach(B[k]);B.mid.attach(B.sA);
    const go=(b,k)=>{const p=b.position,a=5.5;w.push({b,k,v:new V3((p.x)*a+(rn()-.5)*5,2+rn()*4.5+(p.y-.7)*3,(p.z-.05)*a+(rn()-.5)*5).add(vl),w:new V3(rn()-.5,rn()-.5,rn()-.5).multiplyScalar(k==='bot'||k==='mid'?7:16),s:1})};for(const k of FREE)go(B[k],k);for(let i=0;i<6;i++)go(B['l'+i],'l');
    v1.set(0,.9,0).applyMatrix4(o.matrixWorld);const vv=v||v3.set(0,0,0);for(let i=0;i<54;i++)emit(v1.x+(rn()-.5)*1.1,v1.y+(rn()-.5)*1.3,v1.z+(rn()-.5)*1.1,vv.x*.8+(rn()-.5)*11,vv.y*.8+1+rn()*6,vv.z*.8+(rn()-.5)*11,.86,.92,1,.85,.10+rn()*.26,.7+rn()*.7,7,1.1)};
  function pieces(dt){s.dt+=dt;const T_=s.dt,q=1-sst(2.6,3.3,T_);for(const p of w){p.v.addScaledVector(G0,dt);p.b.position.addScaledVector(p.v,dt);const a=p.w.length()*dt;if(a>0){q2.setFromAxisAngle(v1.copy(p.w).normalize(),a);p.b.quaternion.premultiply(q2)}const k=p.k==='l'?sst(0,.10,T_):p.k==='bot'?lerp(1,.62,sst(0,.16,T_)):p.k==='mid'?lerp(1,.70,sst(0,.16,T_)):1;p.b.scale.setScalar(Math.max(1e-5,k*q))}if(T_>3.3){s.gone=true;o.visible=false}}
  s.reset=p=>{s.dead=0;s.aim=s.av=0;s.gone=false;th=-1;cb=null;yw=pw=ho=0;home();o.visible=true;if(p)p.add(o);o.position.set(0,0,0);o.quaternion.set(0,0,0,1);o.scale.setScalar(1);return s};s.reset();return s};
// ================= ВМЕСТЕ
T.rider=(n=0)=>{const c=T.carpet(n),s=T.snowman(),r={o:c.o,c,s,n,bag:n===3?T.bag():null,down:0};c.eyes=s;s.rein=(x,out)=>{c.at(1.86,out,x);out.sub(c.seat.position).applyQuaternion(q1.copy(c.seat.quaternion).invert());return out};if(r.bag)c.o.add(r.bag);
  r.step=dt=>{c.step(dt);if(r.bag&&r.bag.visible){c.at(-.85,r.bag.position);r.bag.position.y-=.03}s.step(dt);if(r.down){r.down+=dt;c.lamp=r.down<.9&&Math.sin(r.down*60)>-.3?1-r.down:0}};
  r.hit=v=>{if(r.down)return;r.down=1e-4;s.burst(v);c.fold=1;c.fv=7;c.amp=1.5;c.sp=1.8};
  r.reset=()=>{r.down=0;c.reset();s.reset(c.seat);if(r.bag)r.bag.visible=true;r.step(0);return r};return r.reset()};
T._={make,geo,mat,TX,ALL,get G(){return G},get warm(){return warm}};return T})();
