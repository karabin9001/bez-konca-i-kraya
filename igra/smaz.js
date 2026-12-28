// Смаз дороги на скорости. window.SMAZ
// Не сравнение двух кадров камеры, а ход машины за время открытого затвора: поворот камеры, тряска, склейки и телепорты в него просто не попадают, занос размазан вдоль настоящего пути.
// Живёт на полной и средней картинке (post.q>0). На простой, на телефоне (LEGKO) и при «меньше движения» прохода нет совсем. Заставки ведёт прежний mM в post.js, пока там post.mb>0, здесь тишина.
// post.js зовёт post.smaz перед сведением цвета: берём кадр в полном свете вместе с тенями и туманом, отдаём такой же, смазанный. Капли на стекле, резкость и надписи ложатся уже поверх.
window.SMAZ=(()=>{
const LG=typeof LEGKO!=='undefined'&&LEGKO,Z={on:true,T:.0150,k:0,V:new THREE.Vector3(),n:0,off:0},Q=post._;if(!Q)return Z;
const NB=4,V3_=THREE.Vector3,M4=THREE.Matrix4,arr=(n,f)=>Array.from({length:n},f);
// общие для обоих проходов: сдвиг точки за выдержку в глазах камеры. w: 0 мир, 1 своя машина, 2.. чужие (стоят резкие)
const U_={tS:{value:null},tA:{value:null},tD:Q.depU.tD,t1:{value:null},ao:{value:1},zp:{value:new THREE.Vector2()},f:{value:new THREE.Vector2()},rs:{value:new THREE.Vector2()},cap:{value:100},dV:{value:arr(NB+2,()=>new V3_())},
 cB:{value:new M4()},b0:{value:new V3_()},b1:{value:new V3_()},wz:{value:new THREE.Vector4()},wy:{value:new THREE.Vector3()},oB:{value:arr(NB,()=>new M4())},nO:{value:0},near:{value:1},up:{value:new THREE.Vector4()},fl:{value:new V3_()},zx:{value:new V3_()},zz:{value:new V3_()},zr:{value:new V3_()},zk:{value:new THREE.Vector2(1,1)}};
// снег под колёсами: насколько короче смаз на полотне (zk.x) и на обочине (zk.y). zx, zz стороны света в глазах камеры, zr ось дороги дугой
const zim=(u,cam,fly)=>{const n=window.ZIMA&&!fly&&!(window.WALL&&WALL.in)?U.snow.value:0;if(!n)return u.zk.value.set(1,1);const D=ZIMA.doroga,r=lerp(1,D.smaz,n),z=cam.position.z,c=cx(z),a=cx(z+12)-c,b=cx(z+36)-c,q=(b-3*a)/864;
 u.zk.value.set(r,lerp(lerp(1,D.smazOb,n),r,window.DVOR&&DVOR.on?1:sst(7,15,Math.abs(car.pos.x-cx(car.pos.z)))));eye(u.zx.value.set(1,0,0));eye(u.zz.value.set(0,0,1));u.zr.value.set(cam.position.x-c,(a-144*q)/12,q)};
const COM=`uniform sampler2D tD;uniform vec2 zp,f,rs;uniform vec3 fl;uniform vec4 up;uniform float cap;uniform vec3 dV[${NB+2}],zx,zz,zr;uniform vec2 zk;
vec2 flow(vec2 p,float D,float w){float z=zp.y/(D*2.-1.+zp.x);vec2 n=p*2.-1.;vec3 d=dV[int(w+.5)];float k=1.;
 if(w<.5){vec3 q=vec3(n/f,-1.)*z;float g=smoothstep(fl.x,fl.y,up.w+dot(up.xyz,q)),s=dot(zz,q);k=(1.-fl.z*g)*mix(mix(zk.x,zk.y,smoothstep(4.8,9.,abs(zr.x+dot(zx,q)-s*(zr.y+zr.z*s)))),1.,g);}/* zk: снег на полотне и на обочине, ручки в zima.js *//* высота над дорогой: летит полотно, а столбы, заборы, щиты и ёлки мажутся вшестеро слабее, иначе тонкое пропадает, а надписи не прочесть. В полёте только земля внизу */
 vec2 r=(f*d.xy+n*d.z)/z*.5*rs*k;float l=length(r);return r*min(1.,cap/max(l,1e-3));}
int n1(float l){return int(clamp(ceil(sqrt(l)*.62),1.,5.));}int n2(float l,int a){return int(clamp(ceil(l/(float(a)*1.7)),2.,9.));}
`;
// первый проход: сводит цвет с тенями и туманом, помечает, чья точка, и чуть размазывает; второй протягивает на всю длину. Вместе до 45 проб, поэтому без зерна и без полос
const m1=Q.mk(COM+`uniform sampler2D tS,tA;uniform float ao,near;uniform mat4 cB,oB[${NB}];uniform vec3 b0,b1,wy;uniform vec4 wz;uniform int nO;
vec3 col(vec2 p){vec4 a=texture2D(tA,p);vec3 c=texture2D(tS,p).rgb*mix(1.,a.a,ao);return max(c+a.rgb*ao,vec3(0.));}
float who(vec2 p,float D){if(D>near)return 0.;vec4 c=vec4(vec3(p,D)*2.-1.,1.),q=cB*c;vec3 P=q.xyz/q.w;if(P.y>b0.y&&P.y<b1.y&&P.z>b0.z&&P.z<b1.z&&abs(P.x)<(P.y>.30?b1.x:b0.x))return 1.;
 if(P.y>wy.x&&P.y<b1.y&&abs(abs(P.x)-wz.x)<wz.y&&min(abs(P.z-wz.z),abs(P.z-wz.w))<wy.y)return 1.;
 for(int i=0;i<${NB};i++){if(i>=nO)break;q=oB[i]*c;P=abs(q.xyz/q.w);if(max(P.x,max(P.y,P.z))<1.)return float(i)+2.;}return 0.;}
void main(){vec3 c=col(v);float D=texture2D(tD,v).x,w=who(v,D);if(abs(w-1.)<.5){gl_FragColor=vec4(c,1.);return;}vec2 d=flow(v,D,w);float l=length(d);if(l<.9){gl_FragColor=vec4(c,w);return;}
 int a=n1(l),b=n2(l,a);vec4 s=vec4(c,1.)*1e-3;vec2 h=d/float(a*b);for(int i=0;i<5;i++){if(i>=a)break;vec2 q=(floor(v*rs+h*(float(i)-.5*float(a-1)))+.5)/rs;q=clamp(q,vec2(0.),vec2(1.));float e=texture2D(tD,q).x;if(abs(who(q,e)-w)<.5)s+=vec4(col(q),1.);}
 gl_FragColor=vec4(s.rgb/s.a,w);}`,U_);
const m2=Q.mk(COM+`uniform sampler2D t1;
void main(){vec4 c=texture2D(t1,v);float w=floor(c.a+.5);if(abs(w-1.)<.5){gl_FragColor=c;return;}vec2 d=flow(v,texture2D(tD,v).x,w);float l=length(d);if(l<.9){gl_FragColor=c;return;}
 int a=n1(l),b=n2(l,a);vec4 s=vec4(c.rgb,1.)*1e-3;d/=rs;for(int i=0;i<9;i++){if(i>=b)break;vec4 q=texture2D(t1,clamp(v+d*((float(i)+.5)/float(b)-.5),0.,1.));if(abs(q.a-w)<.02)s+=vec4(q.rgb,1.);}
 gl_FragColor=vec4(s.rgb/s.a,1.);}`,U_);
let T1=null,T2=null,hot=0;const free=()=>{for(const t of[T1,T2])if(t)t.dispose();T1=T2=null;Z.k=Z.n=0},fit=(w,h)=>{if(T1&&T1.width===w&&T1.height===h)return;const k=Z.k;free();Z.k=k;T1=new THREE.WebGLRenderTarget(w,h,Q.HF);T2=new THREE.WebGLRenderTarget(w,h,Q.HF)};
// шейдеры собираются в меню, вместе с остальными
Z.warm=(R,S,A)=>{if(LG||calm||hot||!S||!A)return;hot=1;fit(S.width,S.height);U_.tS.value=S.texture;U_.tA.value=A.texture;U_.dV.value.forEach(d=>d.set(0,0,0));U_.f.value.set(1,1);U_.rs.value.set(S.width,S.height);Q.pass(R,m1,T1);U_.t1.value=T1.texture;Q.pass(R,m2,T2)};

// --- скорость на экране: от настоящего хода машины за кадр, поэтому в замедлении смаза нет. ut: метка тика, кадр без хода времени ничего не меняет
const p0=new V3_(),c0=new V3_(),Vc=new V3_(),d_=new V3_(),e_=new V3_(),im=new M4(),ma=new M4(),mb=new M4();let ut=-1,ag=0,t0=0,cab=-1;
const cut=()=>{Z.k=0;Vc.set(0,0,0);ag=0};
function speed(cam){const c=car,t=U.t.value;if(t===ut)return;const r=clamp(ORB.r||.016,.001,.05);d_.copy(c.pos).sub(p0);e_.copy(cam.position).sub(c0);p0.copy(c.pos);c0.copy(cam.position);const old=ut;ut=t;if(old<0||camMode!==cab){cab=camMode;Z.V.copy(c.v);return cut()}
 if(d_.length()>1.5+r*110){Z.V.copy(c.v);return cut()}/* машину переставили */const k=1-Math.exp(-r/.07);d_.divideScalar(r);Z.V.x+=(d_.x-Z.V.x)*k;Z.V.z+=(d_.z-Z.V.z)*k;Z.V.y+=(d_.y-Z.V.y)*(1-Math.exp(-r/.22));/* кочки не считаем, уклон дороги считаем */
 if(e_.addScaledVector(Z.V,-r).length()>1.2+r*12)return cut();/* склейка: камера прыгнула, а машина нет */e_.divideScalar(r).add(Z.V);Vc.lerp(e_,1-Math.exp(-r/.12));
 // едет ли камера вместе с машиной. Стоит на обочине или облетает: смаза нет
 const v=Z.V.length();ag=v>4?1-sst(.30,.70,d_.copy(Vc).sub(Z.V).length()/v):0}
// сколько выдержки. До 50 км/ч ноль, к 75 видно, к 100 заметно, на нитро больше; боком, на площади и во дворах вполсилы и меньше: там смотрят на траекторию
function want(){if(state!=='play'||dead||INTRO.on||Z.off>0||AQ.n&&window.PLAV&&PLAV.li>1)return 0;const v=Z.V.length();if(window.POLET&&POLET.on)return sst(27,46,v)*1.55*ag;/* земля далеко, поэтому выдержка длиннее */
 let k=sst(13.9,32,v)*(1+.35*NITRO.k)*ag;const b=Math.abs(car.beta||0);k*=1-.55*sst(.12,.5,b);k*=1-.6*clamp(DRM.k||0,0,1);if(window.DVOR&&DVOR.on)k*=.5;k*=1-.5*ORB.m;if(NOTES.on)k*=.6;else if(EPIC.on)k*=.8;if(window.WALL&&WALL.in)k*=.75;if(camMode===2)k*=.85;return k}
// кадр потяжелел: смаз уходит первым, раньше чем AQ тронет картинку. Просадка чаще чужая (рядом считается монтаж), поэтому пробуем снова через восемь секунд, как только кадр опять лёгкий.
// Тяжело именно с ним: дальше через 40 секунд, 3 минуты, 10 минут. Полминуты спокойной езды со смазом прощают одну просадку
let nt=0,calm_=0;function guard(dt){if(Z.off>0){calm_=0;if((Z.off-=dt)<=0)Z.off=AQ.good<3?1:0;return}if(Z.k<=.02)return;if(AQ.bad>(AQ.age<12?0:1.9)){Z.off=[8,40,180,600][Math.min(nt++,3)];calm_=0}else if((calm_+=dt)>30){calm_=0;nt=Math.max(0,nt-1)}}

// чужие машины рядом: коробка, внутри которой ничего не мажется
const VT=new WeakMap(),L=[],seen=new Set();function movers(cam){L.length=0;seen.clear();const add=t=>{if(!t||!t.g||!t.g.visible||seen.has(t))return;seen.add(t);const e=t.g.matrixWorld.elements,dx=e[12]-cam.position.x,dy=e[13]-cam.position.y,dz=e[14]-cam.position.z,D=Math.hypot(dx,dy,dz);let q=VT.get(t);if(!q)VT.set(t,q={});
  if(D<48&&dx*fw.x+dz*fw.z>-t.hl-2){q.D=D-t.hl;q.t=t;L.push(q)}};
 for(const t of traffic)add(t);if(DEMO._&&DEMO._.rex){RX.g=DEMO._.rex;add(RX)}/* динозавр бежит рядом */add(dps.t);add(dps2);if(window.DVD)for(const C of DVD.cars||[])add(C.t);if(typeof DRF!=='undefined'&&DRF.snake)for(const t of DRF.snake)add(t);L.sort((a,b)=>a.D-b.D);if(L.length>NB)L.length=NB}
const fw=new V3_(),RX={hw:1,hl:5.4},eye=v=>{const x=v.x,y=v.y,z=v.z,e=im.elements;return v.set(e[0]*x+e[4]*y+e[8]*z,e[1]*x+e[5]*y+e[9]*z,e[2]*x+e[6]*y+e[10]*z)};/* поворот в глаза камеры, длину не трогает */

post.smaz=LG?null:(R,cam,S,A,fx)=>{if(!Z.on||calm||!R.capabilities.isWebGL2){Z.n=0;return null}const n=performance.now(),dt=clamp((n-t0)/1000,0,.05);t0=n;if(!hot&&state!=='load')Z.warm(R,S,A);
 speed(cam);guard(dt);const w=want();Z.k+=(w-Z.k)*(1-Math.exp(-dt*(w>Z.k?4.5:9)));if(post.mb>0)Z.k=0;if(Z.k<.012){if(w<.012)Z.k=0;Z.n=0;return null}Z.n=1;
 fit(S.width,S.height);const u=U_,W=S.width,H=S.height,e=cam.projectionMatrix.elements,T=Z.T*Z.k,fly=!!(window.POLET&&POLET.on);im.copy(cam.matrixWorldInverse);cam.getWorldDirection(fw);
 u.tS.value=S.texture;u.tA.value=A.texture;u.ao.value=fx;u.zp.value.set(e[10],e[14]);u.f.value.set(e[0],e[5]);u.rs.value.set(W,H);u.cap.value=Math.min(W,H)*.15;/* в узком высоком окне полосы не длиннее, чем в обычном */
 const dV=u.dV.value;eye(dV[0].copy(Z.V).multiplyScalar(-T));dV[1].set(0,0,0);
 // своя машина: коробка кузова со всем, что на крыше, выше борта шире (внучка высовывается из окна), и две оси. b0 (полширины внизу, низ, корма), b1 (полширины выше борта, верх, нос). В полёте шире, на крылья
 mb.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse);const c=car,g=c.g;u.cB.value.copy(ma.copy(g.matrixWorld).invert()).multiply(mb);let lo=-9;for(let i=0;i<4;i++)lo=Math.max(lo,c.vis[i].position.y-WR);const w0=c.wheels[0],wx=Math.abs(w0.x);
 if(fly){u.b0.value.set(7,-2.2,-4.5);u.b1.value.set(7,4.5,4)}else{u.b0.value.set(1.05,Math.max(-.35,lo+.09),-2.20);u.b1.value.set(1.75,3.6,2.0)}
 u.wz.value.set(wx,.24+Math.max(0,wx-.71)*.6,w0.z,c.wheels[2].z);u.wy.value.set(lo+.05,WR*1.28,0);
 d_.set(0,1,0);if(!fly&&window.WALL&&WALL.in)d_.applyQuaternion(c.q);/* на стене дорога сбоку */e_.copy(cam.position).sub(c.pos);const h=e_.dot(d_);eye(d_);u.up.value.set(d_.x,d_.y,d_.z,h);if(fly)u.fl.value.set(-16,-7,1);else u.fl.value.set(.05,.85,.84);
 let k=0,far=12;if(!fly){movers(cam);for(const q of L){const t=q.t;u.oB.value[k].copy(ma.copy(t.g.matrixWorld).multiply(mb_.makeTranslation(0,2.2,0)).scale(d_.set(t.hw+.16,2.13,t.hl+.2)).invert()).multiply(mb);dV[k+2].set(0,0,0);/* чужая машина резкая целиком: на ней шутки и номера, а летит дорога под ней */far=Math.max(far,q.D+t.hl*2+3);k++}}
 zim(u,cam,fly);u.nO.value=k;/* дальше этой глубины своих и чужих нет, коробки не считаем */u.near.value=clamp(.5+.5*(-e[10]+e[14]/Math.max(1,far+(fly?6:0))),0,1);
 Q.pass(R,m1,T1);u.t1.value=T1.texture;Q.pass(R,m2,T2);return T2.texture};
const mb_=new M4();if(post.smaz)post.smaz.free=free;
Z._={U:U_,L,free,get T(){return T2},get ag(){return ag},get nt(){return nt},Vc,want,guard};return Z})();
