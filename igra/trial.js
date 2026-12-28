// Недостроенный мост и лес за площадью: дорога кончается в воздухе, Кочка падает в сугроб и выбирается лесом по одной из дорог.
// TRL — рельеф, снег и дороги леса (его зовут base, height и offroad из world.js), TRIAL — предметы и правила. Участок TRA..TRB, кромка моста TRE.
const TRL=(()=>{
const N=(TRB-TRA)*4+1,LAND_=TRE+58;// LAND_: конец посадочного сугроба
// узлы кривых: [s, значение, наклон], между ними кубика
const fill=K=>{const A=new Float32Array(N);for(let i=0,k=0;i<N;i++){const s=TRA+i/4;while(k<K.length-2&&K[k+1][0]<=s)k++;const a=K[k],b=K[k+1],d=b[0]-a[0],t=clamp((s-a[0])/d,0,1),t2=t*t,t3=t2*t;A[i]=(2*t3-3*t2+1)*a[1]+(t3-2*t2+t)*d*a[2]+(3*t2-2*t3)*b[1]+(t3-t2)*d*b[2]}return A};
const at=(A,s)=>{const f=clamp((s-TRA)*4,0,N-1.001),i=f|0;return A[i]+(A[i+1]-A[i])*(f-i)};
// D: дно оврага относительно дороги, которая была бы тут без него
const D=fill([[TRA,0,-.16],[4262,-3.6,-.21],[4284,-7,-.09],[4300,-7.6,-.03],[4350,-8.6,-.01],[4540,-9.2,0],[4640,-8.8,0],[4666,-8.4,.05],[4678,-6.3,.25],[4696,-1.7,.25],[4708,0,.03],[4720,0,0],[TRB,0,0]]);
// --- дороги. C: ось поперёк (u, влево плюс), E: высота ('m' — как у просеки), hw: полширины полотна, f: длина откоса, t: докуда нет деревьев, Z: снег на оси,
// X: большие места, где нужен приём: [от, до, сколько снега сверху, яма в земле, пролом (отступ от оси, полуширина), только у одного борта (±1)],
// H: намёты [s, высота, полудлина, отступ, полуширина (0 — во всю дорогу)], r: колея в снегу, rh: колея в мёрзлой земле, tilt: косогор [от, до, уклон]
const P=[],by={},road=(id,name,a,b,o)=>{const n=(K,A)=>fill(K.map(q=>q[1]==='m'?[q[0],at(A,q[0]),q[2]===undefined?(at(A,q[0]+.5)-at(A,q[0]-.5)):q[2]]:q[1]==='c'?[q[0],at(by.crk.C,q[0]),q[2]]:q)),m=by.main,p={id,name,a,b,n:P.length,hw:3.3,f:4,t:5.7,r:.06,rh:0,H:[],X:[],...o};
  p.C=n(o.C,m&&m.C);p.E=o.E?n(o.E,D):D;p.W=fill(o.W||[[TRA,p.hw,0],[TRB,p.hw,0]]);p.Z=fill(typeof p.Z==='number'?[[TRA,p.Z,0],[TRB,p.Z,0]]:p.Z);p.K=new Float32Array(N);for(let i=0;i<N;i++){const j=clamp(i,2,N-3);p.K[i]=1/Math.hypot(1,p.C[j+2]-p.C[j-2])}p.c=s=>at(p.C,s);P.push(by[id]=p)};
road('main','Просека',TRA,TRB,{C:[[TRA,0,0],[4352,0,0],[4388,7,.02],[4408,6.5,-.15],[4438,-5,0],[4466,4,0],[4492,-2,0],[4514,1.5,0],[4538,-.5,0],[4562,5,0],[4588,-4,0],[4611,-6,0],[4640,-2,.1],[4662,0,0],[TRB,0,0]],
  Z:[[TRA,.10,0],[4348,.14,0],[4366,.16,0],[4440,.15,0],[4500,.17,0],[4600,.15,0],[4654,.13,0],[4668,.21,0],[4682,.21,0],[4692,.14,0],[4708,.12,0],[TRB,.08,0]],
  H:[[4371,.30,2.9,0,0],[4379.5,.34,2.9,0,0],[4388,.38,3,0,0],[4405,.5,3,1.9,1.7],[4416,.5,3,-1.9,1.7],[4470,.36,3,0,0],[4581,.55,3.1,-1.8,1.8],[4592,.55,3.1,1.8,1.8],[4604,.40,3,0,0],[4722,.34,3,0,0]],
  X:[[4410,4420.5,1.2,0],[4499,4510,1.15,.36],[4563,4573,1.4,0,-2.4,1.25],[4654,4661,.42,0]]});
road('crk','Ручей',4386,4541,{x:1,hw:4.4,f:4.5,Z:.04,r:0,C:[[4386,-37,0],[4402,-31.5,.35],[4420,-30,0],[4446,-27.5,0],[4470,-31,-.3],[4500,-37,-.1],[4541,-38.5,0]],E:[[4386,-9.7,0],[4402,-10.5,0],[4470,-10.5,0],[4520,-10.2,.01],[4541,-10.0,0]],W:[[TRA,4.6,0],[4458,4.6,0],[4474,2.6,0],[TRB,2.6,0]]});
road('low','Низина',4360,4492,{hw:3.4,t:6.2,r:0,C:[[4360,'m'],[4400,-28,-.32],[4420,-30,0],[4446,-27.5,.04],[4465,-25.5,.3],[4492,'m',.85]],E:[[4360,'m'],[4398,-10.35,-.02],[4410,-10.5,0],[4460,-10.5,0],[4483,-9.5,.05],[4492,'m',0]],
  Z:[[TRA,.12,0],[4366,.14,0],[4382,.36,0],[4394,.34,-.03],[4404,.05,0],[4456,.05,0],[4466,.38,0],[4480,.34,0],[4491,.12,0],[TRB,.12,0]],H:[[4376,.30,3,0,0],[4386,.38,3.2,0,0],[4478,.30,3,0,0]],X:[[4380,4388.5,.85,0],[4461,4472.5,1,.17]]});
road('upper','Верхняя',4396,4606,{hw:2.3,f:4.4,t:3.7,r:.05,tilt:[4448,4544,.13],C:[[4396,'m'],[4440,31,.25],[4470,32.5,0],[4500,30,0],[4534,31,0],[4551,27.5,-.5],[4586,6,-.6],[4606,'m',-.2]],
  // трамплин в конце: кромка 4556, дальше откос вниз
  E:[[4396,'m'],[4440,-4.9,.06],[4470,-4.4,0],[4500,-4.9,0],[4534,-4.6,0],[4547,-4.6,.02],[4556,-3.75,.17],[4557.2,-4.0,-.5],[4565,-7.1,-.3],[4578,-8.95,-.03],[4606,'m',0]],W:[[TRA,2.3,0],[4550,2.3,0],[4562,4.6,0],[TRB,4.6,0]],
  Z:[[TRA,.12,0],[4400,.12,0],[4424,.26,0],[4444,.13,0],[4540,.14,0],[4552,.06,0],[4556,.05,0],[4566,.5,0],[4588,.45,0],[4604,.12,0],[TRB,.12,0]],H:[[4458,.42,2.6,1.6,1.3],[4481,.46,2.6,-1.3,1.2],[4519,.44,2.6,1.4,1.3]],X:[[4418,4427,.85,0],[4460,4474.5,1.35,0,0,0,-1],[4499,4509.5,1.4,0,2.15,1.15]]});
road('laz','Лаз',4492,4540,{hw:1.8,f:3.2,t:2.35,r:.03,C:[[4492,'m',.85],[4512,16,.9],[4530,29.5,.35],[4540,31,0]],E:[[4492,'m',0],[4512,-7.6,.09],[4532,-4.75,.06],[4540,-4.6,0]],Z:[[TRA,.12,0],[4494,.12,0],[4502,.30,0],[4530,.24,0],[4540,.08,0],[TRB,.08,0]],H:[],X:[[4502,4508,.72,0],[4514,4519,.9,.2]]});
road('log','Лесовозная',4488,4606,{hw:2.9,f:3.6,t:4.9,r:.05,rh:.15,C:[[4488,'m'],[4518,-21,-.55],[4532,-27,0],[4552,-27,0],[4578,-18,.5],[4606,'m',.2]],E:[[4488,'m'],[4520,-8.75,0],[4552,-8.7,0],[4606,'m',0]],Z:[[TRA,.12,0],[4490,.12,0],[4502,.24,0],[4590,.24,0],[4604,.12,0],[TRB,.12,0]],H:[[4512,.34,2.8,1.4,1.4],[4526,.30,2.8,0,0],[4572,.36,2.8,0,0]],X:[[4511,4520,.9,0],[4556,4565.5,1.2,.42],[4581,4590,1.4,0,2.15,1.45]]});
road('serp','Серпантин',4636,4712,{hw:2.7,f:3.4,t:4.5,r:.05,C:[[4636,'m'],[4672,-31,0],[4694,-14,1.05],[4712,0,.25]],E:[[4636,'m'],[4648,-8.3,.09],[4672,-4.9,.14],[4700,-.7,.09],[4712,0,0]],Z:[[TRA,.12,0],[4640,.12,0],[4650,.17,0],[4700,.14,0],[4712,.10,0],[TRB,.10,0]],H:[],X:[[4653.5,4660.5,.45,0],[4679,4687,1.15,0,-1.5,1.45]]});
// ручей: до 4446 как был, дальше уходит влево вместе с низиной и прячется под перемёт. Раньше лёд шёл прямо, а дорога сворачивала, и ехать по нему было некуда. OC: старое русло, там теперь лес на бугре
const CRE=4464,OC=by.crk.C.slice(),OK=by.crk.K.slice();{const p=by.crk,q=by.low;for(let i=0;i<N;i++){const k=sst(4443,4457,TRA+i/4);p.C[i]=lerp(p.C[i],q.C[i],k);p.E[i]=lerp(p.E[i],q.E[i],k);p.Z[i]=lerp(p.Z[i],Math.min(q.Z[i],.05),k)}for(let i=0;i<N;i++){const j=clamp(i,2,N-3);p.K[i]=1/Math.hypot(1,p.C[j+2]-p.C[j-2])}p.b=CRE}
const LOGS=[[4449,.17],[4458,.19]],FORD=4538,roads=P.filter(p=>!p.x),main=by.main,c=main.c,scr=u=>FORD-(u-c(FORD))*.12,
 BR={a:4535.6,b:4546.4,w:2.35,p:by.log,y:s=>prof(s)-8.62};// мостик из брёвен на лесовозной дороге
// край леса: настоящий вал, склон оврага под снегом. LO, HI: подошва справа и слева (u), LN, HN: наклон кромки, BH: высота. Невидимой стенки больше нет: где не проехать, там стоит склон
const LO=new Float32Array(N),HI=new Float32Array(N),LN=new Float32Array(N),HN=new Float32Array(N),BH=new Float32Array(N),bend=s=>near01(s,4461,4483,7);
{const wd=s=>sst(TRE+58,TRE+72,s);for(let i=0;i<N;i++){const s=TRA+i/4;let a=1e9,b=-1e9;for(const p of P){if(p.x||s<p.a||s>p.b)continue;const c_=at(p.C,s),k=at(p.K,s),l=5.2*(1-wd(s));
   a=Math.min(a,c_-(8+l-2.5*(p===by.low?bend(s):0)+5.5*near01(s,4495,4506,6)/* штабель стоит перед склоном */-(p===by.serp?3.5*near01(s,4650,4692,6):0)/* у серпантина склон сразу за бровкой: там была канава в два метра, из неё не выбирались */)/k);b=Math.max(b,c_+(8+l+16*near01(s,4602,4622,5)/* поляна с избушкой */)/k)}
   a=Math.min(a,lerp(a,-42.4,near01(s,4384,4397,8)));/* карман с заначкой */const q=sst(TRE+8,TRE-4,s)*4;LO[i]=a-q;HI[i]=b+q;BH[i]=(2.5+1.1*near01(s,4462,4486,9))*sst(4284,4306,s)*(1-.2*sst(4690,4712,s))*(1-sst(4743,4755,s))}
 for(const A of[LO,HI])for(let k=0;k<3;k++){const o=A.slice();for(let i=0;i<N;i++){let v=0;for(let j=-9;j<=9;j++)v+=o[clamp(i+j,0,N-1)];A[i]=v/19}}
 for(const[A,B]of[[LO,LN],[HI,HN]])for(let i=0;i<N;i++){const j=clamp(i,2,N-3);B[i]=A[j+2]-A[j-2]}}
let oS=0,oN=0;/* сторона и наклон кромки у последней точки */const outd=(s,u)=>{const f=clamp((s-TRA)*4,0,N-1.001),i=f|0,g=f-i,a=LO[i]+(LO[i+1]-LO[i])*g,b=HI[i]+(HI[i+1]-HI[i])*g;if(u>a&&u<b)return 0;oS=u>=b?1:-1;oN=oS>0?HN[i]:LN[i];return(oS>0?u-b:a-u)/Math.hypot(1,oN)};
const bank=(s,u)=>{const d=outd(s,u);if(d<=0)return 0;const f=(s-TRA)*4|0;return BH[clamp(f,0,N-1)]*(sst(0,3.3,d)*(1+.22*noise(s*.11,oS*5+2)+.10*noise(s*.5,u*.4))+.10*Math.exp(-(((d-3.5)/.9)**2)))};
// тонкий лёд на ручье: s, отступ, радиус; st: 0 цел, дальше растёт до 1, когда провалился
const ICE=[[4413,1.5,1.7],[4427,-1.6,1.9],[4440,1.5,1.7],[4452,-1.2,1.6]].map(([s,d,r])=>({s,d,r,u:by.low.c(s)+d,st:0}));
// всё, что дороги делают с точкой: высота, вес, снег на полотне, ближайшая ось. Ответ лежит в m*, чтобы не плодить объекты
let mS=0,mE=0,mK=0,mZ=0,mQ=0,mR=0,mG=0,mP=main,mD=0,mB=0,mF=0,mX=0;
const RH=1.1;/* сколько на наддуве рыхлого, м */function mix(s,u){mS=s;const g=clamp((s-TRA)*4,0,N-1.001),i=g|0,f=g-i,L=A=>A[i]+(A[i+1]-A[i])*f;let k1=1,q1=1,W=0,E=0,V=0,Z=0;mD=1e9;mR=mG=mB=mF=mX=0;let bd=1e9,g1=1e9,g2=1e9;
  for(const p of P){if(s<p.a||s>p.b)continue;const d=(u-L(p.C))*L(p.K),a=Math.abs(d),w=L(p.W);const e=p===main?1:sst(p.a,p.a+7,s)*(1-sst(p.b-7,p.b,s));if(!p.x){const o=a-w+(1-e)*1.5;if(o<g1){g2=g1;g1=o}else if(o<g2)g2=o}if(!p.x&&a+(1-e)*1.6<bd){bd=a+(1-e)*1.6;mD=d;mP=p}if(a>w+6)continue;if(!p.x&&a>w-.6&&a<w+4.4)mB=Math.max(mB,e*Math.exp(-(((a-w-1.8)/1.05)**2))*sst(-.05,.55,noise(s*.10+p.n*7,d>0?3:8)));/* бровка: снег, надутый у края дороги */
    let dp=0;for(const q of p.X)if(s>q[0]-1.5&&s<q[1]+1.5){/* наддув: пологий заход, гребень чуть наискось через дорогу, скат. Внутри слежался (его держит земля), сверху рыхлое: на нём и борьба. От лазейки к гребню снег поднимается плавно */const t=(s-q[0]+1.5+noise(d*.45+q[0],s*.12)*.8-.4+d*.22)/(q[1]-q[0]+3),x=sst(.12,.6,t)*(1-sst(.57,.96,t)),v=x*(1-sst(w+1.4,w+3.4,a))*e*(q[5]?1-.8*(1-sst(q[5]*.6,q[5]+2.3,Math.abs(d-q[4]))):1)*(q[6]?.35+.65*sst(-2.2,2,d*q[6]):1),r=Math.min(q[2],RH);mX=Math.max(mX,v*(r*(1+.3*Math.exp(-(((a-w-.6)/.8)**2)))+.08*noise(s*.7,d*.7)+.07*noise(s*1.9+d*.7,d*.3)))/* по краям надуло выше: перемёт видно из-за машины */;dp-=v*(q[2]-q[3]-r)}
    const k=(1-sst(w,w+p.f,a))*e,z=(1-sst(w*.6,w+1.2,a))*e;
    if(k>0){W+=k;k1*=1-k;E+=k*(L(p.E)-dp+(p.tilt?p.tilt[2]*clamp(d,-4,4)*near01(s,p.tilt[0],p.tilt[1],7):0))}
    if(z>0){let h=0;for(const q of p.H){const x=Math.abs(s-q[0]);if(x<q[2])h+=q[1]*(.5+.5*Math.cos(Math.PI*x/q[2]))*(q[4]?1-sst(q[4]*.3,q[4]*1.65,Math.abs(d-q[3])):1-sst(w*.9,w*1.4,a))}V+=z;q1*=1-z;Z+=z*(L(p.Z)+h)}
    if(p.r&&a<1.7){const r=Math.exp(-(((a-.74)/.25)**2))*e*(p===main?sst(4352,4366,s):1);mR=Math.max(mR,r*p.r);mG=Math.max(mG,r*p.rh)}}
  mF=1-sst(2.4,6.6,g2);mB*=1-mF;/* клин у развилки: снег там раскатан, выбрать дорогу можно и в последний миг */mK=1-k1;mQ=1-q1;mE=W?E/W:0;mZ=V?Z/V:0}
const land=s=>sst(TRE-14,TRE,s)*(1-sst(LAND_,LAND_+12,s)),wide=s=>sst(4325,4372,s)*(1-sst(4698,4728,s));
// поперечная часть ручья: брод на просеке, под мостиком глубже
const cross=(s,u)=>u>24||u<-46||Math.abs(s-FORD)>12?0:(1-sst(1.6,4.2,Math.abs(s-scr(u))+noise(u*.33,s*.21)*1.1+noise(u*1.1,s*.9)*.35))*(1-sst(15,20,u-c(FORD)))*sst(-45,-39,u);
// снег поверх твёрдой земли; mix для этой точки уже посчитан
/* снаружи поворота серпантина 0..1: канавы нет, земля вровень с дорогой, снег неглубокий */const zas=s=>mP===by.serp&&mD<0?near01(s,4655,4691,5)*sst(1.6,3.4,-mD):0;
function depth(s,u){const z=(.70+.17*noise(s*.11,u*.13)+.08*noise(s*.6,u*.6)+.60*mB-.36*mF)*(1-.55*zas(s));return clamp((z+(mZ-z)*mQ-mR*(1-Math.min(1,mX*3))+mX*(1-.55*(1-mQ)))*(1-.92*cross(s,u))*(1-.68*stash(s,u)),.02,1.65)}
// тропка лесника: от низины к заначке, снег притоптан
const stash=(s,u)=>s<4376||s>4396||u>-16||u<-40?0:(1-sst(1.5,3.2,Math.abs((u+36)*.53+(s-4391)*.85)))*sst(4376,4381,s)*(1-sst(-20,-16,u))*(1-sst(4392,4396,s))*sst(-40,-37,u);
const olds=(s,u)=>{const a=Math.abs(u-c(s)),L=land(s);return(.16+.3*sst(3,5.5,a)+.55*L*(1-.45*sst(6,12,a)))*sst(TRA,TRA+8,s)};
const rim=(s,u)=>{const a=Math.abs(u-c(s)),w=wide(s);return lerp(sst(13+3*land(s),44,a),sst(44,84,Math.abs(u)),w)};
const T={C:main.C,D,c,LOGS,FORD,LAND_,ICE,BR,by,paths:roads,creek:by.crk,scr,deck:true,d:s=>at(D,s),slope:s=>c(s+.5)-c(s-.5),yaw:s=>T.yawP(main,s),
 yawP:(p,s)=>Math.atan(cxd(s)+p.c(s+.5)-p.c(s-.5)),
 // u точки, лежащей в d метрах сбоку от оси
 side:(p,s,d)=>p.c(s)+d/at(p.K,s),hw:(p,s)=>at(p.W,s),e:(p,s)=>at(p.E,s),
 near(s,u){mix(clamp(s,TRA,TRB),u);return{p:mP,d:mD}},
 span(s){let a=1e9,b=-1e9;for(const p of roads)if(s>=p.a&&s<=p.b){const q=at(p.C,s);if(q<a)a=q;if(q>b)b=q}return[a,b]},
 // столбец сетки земли: у оси идёт за просекой, вдали прямой
 col:(s,q)=>q+c(s)*(1-sst(24,60,Math.abs(q))),land,cross,
 // намёт на дороге и накатанность 0..1: для раскраски земли
 nad(s,u){if(s<4350||s>4720)return 0;mix(s,u);return sst(.10,.35,mX)},/* наддув под точкой 0..1 */
 nx(s,u){mix(s,u);return mX},/* сколько надуло, м: только для ряби */
 pack(s,u){mix(s,u);return mQ*(1-.85*sst(.28,.5,mZ+mX))},
 rut:()=>Math.min(9,Math.abs(mD)+(mP===by.low?1.9*(1-sst(4472,4476,mS)):0)+mX*7),/* в низине колеи нет: там ещё никто не ездил, а перемёт её засыпал. После поворота следы видны */
 ground(s,u,h){const m=rim(s,u);if(m>=1)return h;const t=sst(4334,4364,s);let v=0;
  if(t<1){const d=u-c(s),a=Math.abs(d),L=land(s);v=prof(s)+at(D,s)+sst(4262,4284,s)*(.36*sst(2.9,4.4,a)+noise(s*.35,u*.35)*.13*sst(2.4,4,a))*(1-.75*L)+.9*sst(5+5*L,14+3*L,a)*sst(4256,4284,s)+noise(s*.9,d*.8)*.02+L*noise(s*.12,u*.16)*.14}
  if(t>0){mix(s,u);const n=at(D,s)+.2+4.3*sst(19.5,27.5,u)*sst(4405,4442,s)*(1-sst(4552,4582,s))+noise(s*.35,u*.35)*.13+.42*noise(s*.06,u*.08)*sst(4372,4390,s),q=cross(s,u),zs=zas(s);
   const w=prof(s)+lerp(zs>0?lerp(n,at(by.serp.E,s),zs):n,mE,mK)+noise(s*.9,u*.8)*.02-mG-q*lerp(.62,1.25,1-sst(-22,-12,u))+depth(s,u);v=t<1?lerp(v,w,t):w}
  return lerp(h,lerp(v,h,m)+bank(s,u)*(1-m),sst(TRA,TRA+3,s)*(1-sst(TRB-12,TRB,s)))},
 // за краем: сколько метров по склону от подошвы, и куда наружу
 out(s,u){const d=outd(s,u);if(d<=0)return{d:0,x:0,z:0};const l=1/Math.hypot(1,oN);return{d,x:oS*l,z:-oS*oN*l,sd:oS}},edge(s){return[at(LO,s),at(HI,s)]},bend,CRE,oc:s=>at(OC,s),
 // глубина рыхлого снега над твёрдой землёй; base это верх снега
 snow0(s,u){if(s<=TRA||s>=TRB)return 0;const m=rim(s,u);if(m>=1)return .5;const t=sst(4334,4364,s);let z=t<1?olds(s,u):0;if(t>0){mix(s,u);z=lerp(z,depth(s,u),t)}return lerp(z,.5,m)*(1-sst(TRB-16,TRB-3,s))},
 snow(s,u){if(s<=TRA||s>=TRB||s<TRE+.2&&T.deck&&Math.abs(u)<5.25||T.span_(s,u))return 0;const w=T.hole(s,u);return T.snow0(s,u)*(1-w)},
 top:(s,u)=>{const k=clamp((s-TRE+6)/6,0,1);return prof(s)-Math.min(Math.abs(u),8)*.022+.36*k*k},
 // на мостике или на бревне: снега нет
 span_(s,u){if(s>BR.a&&s<BR.b)return Math.abs(u-BR.p.c(s))<BR.w;for(const[q]of LOGS)if(Math.abs(s-q)<.5&&Math.abs(u-c(s))<3.9)return true;return false},
 // провалившийся лёд
 hole(s,u){if(s<4408||s>4457||u>-20)return 0;let w=0;for(const q of ICE)if(q.st>0){const r=Math.hypot(s-q.s,u-q.u);if(r<q.r)w=Math.max(w,q.st*(1-sst(q.r*.62,q.r,r)))}return w},
 ice(s,u){if(s>4388&&s<CRE-2&&u<-18){const w=at(by.crk.W,s)+.4;return 1-sst(w-.8,w+.3,Math.abs(u-by.crk.c(s)))}return cross(s,u)},
 // то, чего нет в сетке земли: настил моста (пока машина на нём), брёвна, мостик и полыньи
 add(s,u){if(s<TRE+.2)return T.deck&&Math.abs(u)<5.25?T.top(s,u)-base(s,u):0;
  if(s>BR.a&&s<BR.b){const a=Math.abs(u-BR.p.c(s));return a<BR.w?Math.max(0,BR.y(s)+.028*Math.cos((s-BR.a)*12.57)-base(s,u)):0}
  if(s>4408&&s<4457&&u<-20)return-.34*T.hole(s,u);
  let h=0;for(const[q,r]of LOGS){const x=Math.abs(s-q);if(x<.5&&Math.abs(u-c(s))<3.9)h=r*1.1*(.5+.5*Math.cos(Math.PI*x/.5))}return h},
 // рыхлость: 0 настил, треть на колее, единица в целине
 off(s,u){if(s<TRE+.2&&T.deck&&Math.abs(u)<5.25)return 0;if(s<4350)return clamp(.3+.7*sst(2.4,4.4,Math.abs(u-c(s)))+.6*land(s),0,1);if(T.span_(s,u))return .1;return clamp(.3+1.25*(T.snow0(s,u)-.12),.12,1)},
 // просвет от въезда на серпантин к стрелке
 vid(s,u){const a=s-4656,b=u+18.5,t=a*.702-b*.713;return t>2&&t<27.6&&Math.abs(a*.713+b*.702)<2.6+.09*t},
 // место, которое лес не занимает
 keep(s,u,w=6.4){if(s<TRA-3||s>TRB+3)return w>4&&u<-6&&u>-17.5&&(s>4074&&s<4114||s>4128&&s<4187);if(s<TRE+2)return Math.abs(u)<9;const big=w>4;
  if(s<4320){const d=Math.abs(u-c(s));return d<w+(big?6.5:2)*land(s)||big&&Math.hypot(s-4324,u+14.5)<4}
  const L=land(s);for(const p of P){if(s<p.a||s>(p.x?4541:p.b))continue;const a=Math.abs(u-at(p.x?OC:p.C,s))*at(p.x?OK:p.K,s),h=at(p.W,s);if(a<(big?p.x?h+1.2:Math.max(p.t,h+(p.id==='upper'&&s>4550?2.6:1.2))+(p===main?6.5*L:p.x?0:3.6*(1-sst(p.a+10,p.a+27,s))/* раструб у развилки: видно, куда ведёт */):h+.35))return true}
  if(Math.abs(s-scr(u))<(big?4:2.6)&&u<21&&u>-44)return true;
  return big&&(Math.hypot(s-4611,(u-c(4611)-12)*.9)<10.5||s>4614&&s<4636&&u<c(s)&&u>c(s)-9.5||Math.hypot(s-4324,u+14.5)<4||Math.hypot(s-4350,u-14)<4||Math.hypot(s-4355,u+7)<4.6||Math.hypot(s-4500,u+18)<5.5||Math.hypot(s-4390,u+37)<5||s>4374&&s<4394&&u<-14&&u>-38&&Math.abs((u+36)*.53-(s-4391)*-.85)<4.2/* просвет к заначке */)}};
// --- посадки: у каждой дороги своя стенка елей, между дорогами редкий лес, за крайними густой. Заряженные снегом ели идут в T.load
Object.assign(T,{W0:4320,W1:4720,load:[],plant(c,put,bad,bush,rnd){const a=c.s0,b=a+CH;
 const fir=(s,u,o,k)=>{const n=c.tr?c.tr.length:0;put(s,u,o,k);if(c.tr&&c.tr.length>n&&o==='f')return true};
 for(const p of roads)for(const sd of[1,-1]){const st=p.id==='laz'?2.1:2.9;for(let s=Math.max(a,p.a+4)+rnd()*st;s<Math.min(b,p.b-3);s+=st*(.7+.6*rnd())){const r=rnd(),q=rnd(),o=rnd()<(p.id==='laz'||p.id==='upper'?.95:.78)?'f':'b',d=p.t+.25+r*r*3.4,u=T.side(p,s,sd*d);if(s>=b||p.id==='upper'&&sd<0&&q<.72&&s>4436&&s<4556/* со стороны обрыва открыто: видно весь лес */||bad(s,u))continue;
   if(fir(s,u,o,p.id==='laz'?.8:.95)&&d<p.t+1.3&&T.load.length<500&&!T.vid(s,u))T.load.push({s,u,p})}}
 for(let i=0;i<44;i++){const s=a+rnd()*CH,u=(rnd()-.5)*100;if(!bad(s,u)&&!(s>4436&&s<4556&&u>17&&u<29&&rnd()<.8))put(s,u,rnd()<.6?'f':'b')}
 for(let i=0;i<44;i++){const s=a+rnd()*CH,u=(rnd()<.5?1:-1)*(45+Math.pow(rnd(),1.3)*32);if(!bad(s,u))put(s,u)}
 for(let i=0;i<20;i++){const s=a+rnd()*CH,u=(rnd()-.5)*90;if(bad(s,u))continue;const B=rnd()<.5,g=.75+rnd()*.4;bush.push({x:cx(s)+u,y:base(s,u)-.04,z:s,k:B?.16+rnd()*.2:.13+rnd()*rnd()*.3,a:rnd()*6.28,v:(rnd()*3)|0,b:B,c:B?[g*1.1,g*(.8+rnd()*.25),g*.55]:[g,g*1.04,g]})}
 {const sd=seed,add=(s,u)=>{if(s>=a&&s<b)put(s,u,'f',1.05)};seed=4711;for(let i=0;i<13;i++)for(const[d,o]of[[3.3,0],[6.1,1.1]]){const s=4462+i*2.35+o+hash(i,d*10|0)*.9,f=LO[(s-TRA)*4|0],n=LN[(s-TRA)*4|0],l=1/Math.hypot(1,n);add(s+n*l*d,f-l*d)}for(let i=0;i<17;i++){const s=4487+i*3.2,u=at(OC,s)+(i%2?2:-2.2)+hash(i,61)*1.4;if(outd(s,u)>3.4)add(s,u)}seed=sd}}});
return T})();

window.TRIAL=(()=>{
const T={st:0,air:0,on:false,t:0,fails:0,push:0,jumped:0};// st: 0 дорога, 1 полёт, 2 тропа, 3 снова дорога
// рыхлые кучи по дорогам: s, смещение, размер; тройки стоят стенкой во всю ширину
const HEAP={main:[[4376,-1.9,1.1],[4384,2,1.15],[4390.6,-2.4,1.25],[4391.4,.1,1.4],[4390.8,2.5,1.2],[4412,-1.8,1.15],[4437,-2.4,1.3],[4437.8,.2,1.45],[4437.2,2.6,1.2],[4482,1.8,1.1],[4506,-1.9,1.2],[4520,-2.4,1.25],[4520.6,.1,1.45],[4520,2.5,1.3],[4553,-1.5,1.3],[4553.6,1.5,1.35],[4575,1.9,1.15],[4586,-1.9,1.2],[4597,1.7,1.2],[4622,-2.5,1.3],[4622.7,0,1.5],[4622,2.5,1.3],[4642,2.6,1],[4731,-1.8,1.2],[4738,1.6,1.25],
  // валы по обочинам
  [4360,4.9,1.2],[4386,5.2,1.3],[4428,-5.2,1.3],[4450,5.2,1.1],[4468,-5,1.2],[4530,5,1.3],[4566,5.2,1.3],[4581,-5.2,1.2],[4631,5,1.2],[4654,5.1,1.2],[4718,5,1.2],[4746,-5,1.2]],
 low:[[4381,-1.6,1.3],[4381.6,1.5,1.35],[4392,-1.9,1.3],[4398,5,1.3],[4420,6,1.3],[4436,-6.2,1.4],[4459,6,1.3],[4471,1.6,1.3],[4481,-1.6,1.3],[4481.6,1.4,1.35]],upper:[[4420,2.4,1.1],[4446,3.6,1.3],[4470,1.2,.95],[4508,-.9,.95],[4531,3.4,1.2]],laz:[[4524,1.9,.9]],
 log:[[4504,-3.8,1.2],[4517,1.7,1.2],[4526,-4,1.2],[4556,4,1.3],[4567,1.6,1.15],[4583,-2.2,1.3],[4583.7,.1,1.4],[4583,2.3,1.3],[4594,-4,1.2]],serp:[[4652,-3.8,1.2],[4662,-1.3,1.15],[4672,3.8,1.3],[4678,-3.8,1.3],[4690,1.3,1.15],[4699,-3.7,1.2]]},
 CP={main:[4326,4362,4396,4433,4466,4496,4528,4550,4576,4610,4638,4712,4742],low:[4374,4403,4422,4447,4475],upper:[4406,4430,4452,4477,4490,4513,4528,4582],laz:[4500,4510.5,4521],log:[4498,4522,4532,4550,4568,4592],serp:[4644,4663,4673,4689,4702]}/* точки не внутри перемётов: R ставит перед ними, Дед Мороз переносит за них */,R=TRL.by;
let ND=[],NA,ndm;/* рябь на наддувах */const ndA=o=>{const c=ndm.geometry.attributes.color;for(let i=o.i;i<o.i+o.n;i++)c.array[i*4+3]=NA[i]*o.k;c.needsUpdate=true};
let VH=[],vehi,vtop;/* вехи: красная у сугроба, зелёная у пролома */let sc,G,GN,heaps,posts,glass,planks,bulbs,H=[],K=[],B=[],rub=[],fl=null,blink=null,fire=null,G_=0,wait=0,told={},best=0,idle=0,camL=new V3(),camP=new V3(),sk=1,after=0,vh=0,mt=0,mi_=0,splash=0,lowT=0,hudS='',nagT=0,crk=0,sideT=0,anc=null,offT=0,offW=0;
const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),A_=new V3(),S_=new V3(),X=new V3(),F=new V3();
const setI=(m,i,x,y,z,rx,ry,rz,k)=>{M.compose(A_.set(x,y,z),Q.setFromEuler(E.set(rx,ry,rz,'YXZ')),S_.set(k,k,k));m.setMatrixAt(i,M);m.instanceMatrix.needsUpdate=true};
const once=(k,f)=>{if(!told[k]){told[k]=1;f()}};
const sneg=(t,s=2.8)=>{if(!DEMO.on)return;say('Снегурочка',t,s);RADIO.say(t,'sneg')};

// --- сборка неподвижного: всё в две сетки, цвет в вершинах
function kit(){const P=[],N=[],U_=[],C=[],o={v(x,y,z,nx,ny,nz,u,v,c){P.push(x,y,z);N.push(nx,ny,nz);U_.push(u,v);C.push(...c)},
  add(g,c,m){if(m)g.applyMatrix4(m);if(g.index)g=g.toNonIndexed();const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.86+.28*hash((x*9)|0,(z*9+y*7)|0),ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i));o.v(x,y,z,n.getX(i),n.getY(i),n.getZ(i),(ax>.6?z:x)*.35,(ay>.6?z:y)*.35,[c[0]*k,c[1]*k,c[2]*k])}},
  // брусок из точки в точку
  bar(a,b,w,h,c){const d=new V3().subVectors(b,a),l=d.length(),m=new THREE.Matrix4().lookAt(new V3(),d,new V3(0,1,0));m.setPosition((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);o.add(new THREE.BoxGeometry(w,h,l),c,m)},
  rod(a,b,r,c,n=6){const d=new V3().subVectors(b,a),l=d.length(),m=new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),d.normalize()));m.setPosition((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);o.add(new THREE.CylinderGeometry(r,r,l,n),c,m)},
  geo(){const g=new THREE.BufferGeometry();for(const[n,a,z]of[['position',P,3],['normal',N,3],['uv',U_,2],['color',C,3]])g.setAttribute(n,new THREE.Float32BufferAttribute(a,z));return g}};return o}
const CON=[.36,.355,.34],STL=[.05,.09,.15],RST=[.17,.065,.03],WOOD=[.23,.15,.085],RED=[.50,.03,.02],WHT=[.62,.62,.58];
const P3=(s,u,y)=>new V3(cx(s)+u,y,s),G3=(s,d,y=0)=>{const u=TRL.c(s)+d;return new V3(cx(s)+u,base(s,u)+y,s)},GP=(p,s,d,y=0)=>{const u=TRL.side(p,s,d);return new V3(cx(s)+u,base(s,u)+y,s)};

// щиты: один холст на все пять
const BRD=[['МОСТ','Продолжение','в следующем году'],['ОБЪЕЗДА НЕТ','Вертолёта','тоже'],['ЛЕС','До трассы 400 метров.','Дорог много, все плохие'],['ПОДЪЁМ','С разгона. Или Q и E,','они для этого и есть'],['АСФАЛЬТ','Местами','']];
function boards(K_){const W=1024,H_=400,t=canvasTex(W,2048,(g)=>{BRD.forEach((b,i)=>{const y0=i*H_,wd=i===2||i===3;g.fillStyle=wd?'#33220f':'#e8a21c';g.fillRect(0,y0,W,H_);if(wd)for(let k=0;k<5;k++){g.fillStyle=k%2?'#3d2a17':'#4a341e';g.fillRect(0,y0+k*80,W,77)}g.strokeStyle=wd?'#e9dcc0':'#17130c';g.lineWidth=14;g.strokeRect(16,y0+16,W-32,H_-32);g.fillStyle=wd?'#f3e8cf':'#17130c';g.textBaseline='middle';g.textAlign='center';
   const R=(q,y,px)=>{g.font=`800 ${px}px "Sofia Sans Extra Condensed","Arial Narrow",Arial,sans-serif`;const k=Math.min(1,900/g.measureText(q).width);g.save();g.translate(W/2,y0+y);g.scale(k,1);g.fillText(TC()&&i===3?q.replace('Или Q и E,','Или пониженная,').replace('они для этого и есть','она для этого и есть'):q,0,0);g.restore()};R(b[0],b[2]?98:140,b[2]?150:200);R(b[1],b[2]?218:290,104);b[2]&&R(b[2],320,104);
   for(let k=0;k<120;k++){g.fillStyle=`rgba(${k%3?'40,28,10':'255,240,210'},${.03+.05*hash(k,i)})`;g.beginPath();g.arc(hash(k,1+i)*W,y0+hash(k,2+i)*H_,2+hash(k,4)*13,0,7);g.fill()}})});
  const m=std({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.15,roughness:.6}),L=[];
  // лицом к водителю, левый край щита для него слева
  for(const[i,s,u,w,tl]of[[1,4112,-12,5.8,0],[0,4184,-11.6,7,0],[2,4358,-7.6,3.6,.03],[3,4621,-11.2,3.6,-.03]/* раньше стоял на 4631 и закрывал стрелку «В обход» */,[4,4778,-10.6,3.6,0]]){const h=w*H_/W,y0=i>1&&i<4?1.0:1.7,y=base(s,u),a=(s<TRA||s>TRB?roadYaw(s):TRL.yaw(s))-.16,g=new THREE.PlaneGeometry(w,h).rotateY(Math.PI),uv=g.attributes.uv;for(let k=0;k<4;k++)uv.setY(k,1-(i+1-uv.getY(k))*H_/2048);
   const mm=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0,a,tl,'YXZ')).setPosition(cx(s)+u,y,s);L.push(g.translate(0,y0+h/2,-.06).applyMatrix4(mm));K_.add(new THREE.BoxGeometry(w+.08,h+.08,.07).translate(0,y0+h/2,0),WOOD,mm);for(const x of[-w*.36,w*.36]){K_.add(new THREE.BoxGeometry(.12,y0+h+.6,.12).translate(x,(y0+h)/2-.25,.09),WOOD,mm);const q=new V3(x,0,0).applyMatrix4(mm);solids.push({x:q.x,z:q.z,r:.09,k:'post'})}}
  const o=new THREE.Mesh(merge(L),m);o.receiveShadow=true;o.frustumCulled=false;G.add(o)}

const edge=u=>TRE+.55*noise(u*1.7,3)+.3*noise(u*5.1,8);
function bridge(K_){const n=30,W=5.35,U=[];for(let u=-W;u<=W+.01;u+=W/15)U.push(u);
  // настил: верх отдельным материалом, снег на нём укатан
  {const T_=kit(),y=(s,u)=>TRL.top(s,u),s=(i,u)=>TRA+(edge(u)-TRA)*i/n,q=(i,j,dy)=>{const u=U[j],z=s(i,u);return[cx(z)+u,y(z,u)+dy,z,u]};
   const tri=(o,a,b,c,col)=>{const e=new V3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),f=new V3(c[0]-a[0],c[1]-a[1],c[2]-a[2]),m=e.cross(f).normalize();for(const p of[a,b,c])o.v(p[0],p[1],p[2],m.x,m.y,m.z,p[3]*.35,(p[2]+p[1])*.35,col(p))};
   const as=p=>{const a=Math.abs(p[3]),r=Math.exp(-(((Math.abs(a-1.88)-.74)/.3)**2)),k=lerp(.24+.07*noise(p[2]*.5,p[3]),.42,sst(3.9,4.8,a))*(1-.88*r);return[k,k,k*.97]},cn=p=>{const k=.8+.4*hash((p[2]*3)|0,(p[3]*3)|0);return CON.map(v=>v*k*.9)},quad=(o,a,b,c,d,col)=>{tri(o,a,b,c,col);tri(o,a,c,d,col)};
   for(let i=0;i<n;i++)for(let j=0;j<U.length-1;j++){quad(T_,q(i,j,0),q(i+1,j,0),q(i+1,j+1,0),q(i,j+1,0),as);quad(K_,q(i,j,-.5),q(i,j+1,-.5),q(i+1,j+1,-.5),q(i+1,j,-.5),cn)}
   for(let i=0;i<n;i++){const j=U.length-1;quad(K_,q(i,j,0),q(i+1,j,0),q(i+1,j,-.5),q(i,j,-.5),cn);quad(K_,q(i,0,0),q(i,0,-.5),q(i+1,0,-.5),q(i+1,0,0),cn)}
   // излом: неровный торец, нижняя кромка отбита сильнее
   for(let j=0;j<U.length-1;j++){const a=q(n,j,0),b=q(n,j+1,0),c=q(n,j+1,-.5),d=q(n,j,-.5),m=q(n,j,-.24),k=q(n,j+1,-.24);m[2]+=.22*hash(j,5);k[2]+=.22*hash(j+1,5);quad(K_,a,m,k,b,cn);quad(K_,m,d,c,k,cn)}
   const o=new THREE.Mesh(T_.geo(),std({map:tex,vertexColors:true,roughness:.8,snow:.12}));o.receiveShadow=true;o.castShadow=true;o.frustumCulled=false;G.add(o)}
  // балки, поперечины и опоры
  for(const u of[-3.6,0,3.6]){let p=null;for(let s=TRA;s<=TRE+.1;s+=4){const z=Math.min(s,TRE)+(s>=TRE?.75+u*.09:0),v=P3(z,u,TRL.top(Math.min(z,TRE),u)-.86);if(p)K_.bar(p,v,.34,.72,RST);p=v}}
  for(const s of[4256,4274,4288]){const yt=TRL.top(s,0)-1.2;K_.bar(P3(s,-4.9,yt-.35),P3(s,4.9,yt-.35),.95,.7,CON);for(const u of[-3.2,3.2]){const y0=base(s,u)-1;K_.rod(P3(s,u,y0),P3(s,u,yt-.4),.46,CON,14)}}
  K_.bar(P3(TRA+.7,-5.8,prof(TRA)-1.9),P3(TRA+.7,5.8,prof(TRA)-1.9),1.5,2.8,CON);
  // перила: у излома погнуты наружу
  for(const sd of[-1,1]){let p=null;for(let s=TRA+.4;s<TRE-1.5;s+=2.5){const k=sst(TRE-9,TRE-2,s),u=sd*(5.12+.75*k*k),y=TRL.top(s,u)-.05,a=P3(s,sd*5.12,y),b=P3(s+.5*k,u,y+1.06-.35*k);K_.bar(a,b,.11,.11,STL);if(p)for(const[t,w]of[[1,.085],[.62,.05],[.3,.05]])K_.bar(p[0].clone().lerp(p[1],t),a.clone().lerp(b,t),w,w,(Math.round(s/2.5)%2&&t===1)?WHT:t===1?RED:STL);p=[a,b]}
   // оторванный конец поручня
   K_.rod(p[1],p[1].clone().add(new V3(sd*.7,-.5,1.5)),.035,STL)}
  // арматура из торца
  for(let i=0;i<19;i++){const u=-4.9+i*.54+.2*hash(i,2),s=edge(u)-.15,y=TRL.top(TRE,u)-.14-.24*(i%2),l=.5+.9*hash(i,7);let a=P3(s,u,y),dy=.1-.25*hash(i,4),dx=(hash(i,9)-.5)*.5;for(let k=0;k<4;k++){const b=a.clone().add(new V3(dx*l/4,dy*l/4,l/4));K_.rod(a,b,.016,RST,5);a=b;dy+=(hash(i,11)-.62)*1.3;dx*=1.5}}
  // доски поверх излома: кто-то уже пробовал
  for(const[s,u,a,l,t]of[[TRE-.3,-3.9,.12,3.2,.05],[TRE-.5,-3.5,-.08,2.8,.03],[TRE-1.6,3.7,.5,2.6,.0],[TRE+.1,4.3,-.05,2.4,-.12]]){const y=TRL.top(Math.min(s,TRE),u)+.05;K_.add(new THREE.BoxGeometry(.24,.05,l),WOOD,new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(t,roadYaw(s)+a,0,'YXZ')).setPosition(cx(s)+u,y,s))}
  // упавшие плиты под изломом: назад под мост не заехать
  for(const[s,u,w,h,l,rx,rz]of[[TRE+1.2,-3.6,3.2,.5,3.4,.5,.14],[TRE+2.2,.2,3.6,.5,2.8,-.32,-.1],[TRE+.8,3.9,2.8,.5,3.6,.62,.2],[TRE+3.4,-5.9,1.6,.5,1.8,.2,.4]]){K_.add(new THREE.BoxGeometry(w,h,l),CON,new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,roadYaw(s)+rz,rz,'YXZ')).setPosition(cx(s)+u,base(s,u)+.35,s));rub.push({x:1e6,X:cx(s)+u,z:s-.6,r:1.35,k:'post'})}
  solids.push(...rub);for(const sd of[1,-1])WALLS.push([TRA+.5,TRE+.4,sd,5.05]);
  // опоры, до которых пролёт так и не дошёл
  for(const[s,u]of[[4324,-14.5],[4350,14]]){const y=base(s,u),t=prof(s)-1.4;K_.rod(P3(s,u,y-1),P3(s,u,t),.5,WHT,14);K_.bar(P3(s,u-2.6,t+.3),P3(s,u+2.6,t+.3),.95,.7,WHT);for(let i=0;i<6;i++)K_.rod(P3(s-.3+.12*i,u-2+.8*i,t+.6),P3(s-.35+.15*i,u-2+.8*i,t+1.3+.3*hash(i,3)),.018,RST,5);solids.push({x:cx(s)+u,z:s,r:.55,k:'post'})}}
let tex;

function build(scene){sc=scene;G=new THREE.Group();GN=new THREE.Group();sc.add(G);G.add(GN);const K_=kit();
  tex=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#d6d6d6';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){const k=hash(i,5);g.fillStyle=k<.5?`rgba(60,60,60,${.03+.07*hash(i,6)})`:`rgba(255,255,255,${.04+.08*hash(i,7)})`;g.beginPath();g.ellipse(hash(i,1)*w,hash(i,2)*h,1+hash(i,3)*9,1+hash(i,4)*6,k*6,0,7);g.fill()}});tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  boards(K_);bridge(K_);
  // брёвна поперёк тропы и поленница у избушки
  {const L=[],lg=(a,b,r)=>{const d=new V3().subVectors(b,a),l=d.length(),g=new THREE.CylinderGeometry(r*.92,r,l,12);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*1.2,uv.getY(i)*l*.45);L.push(g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),d.normalize())).setPosition((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2)))};
   for(const[s,r]of TRL.LOGS){const a=G3(s,-4.6),b=G3(s,4.4),y=base(s,TRL.c(s));a.y=y+.0;b.y=y+.03;lg(a,b,r)}
   for(let r=0;r<3;r++)for(let i=0;i<5-r;i++){const y=.13+r*.22,q=G3(4622,8.2+i*.26+r*.13,y),w=G3(4623.6,8.2+i*.26+r*.13,y);w.y=q.y;lg(q,w,.13)}
   const o=new THREE.Mesh(merge(L),std({map:TX.bark_d,normalMap:TX.bark_n,roughness:.85}));o.castShadow=o.receiveShadow=true;o.frustumCulled=false;G.add(o)}
  FORK.turn(K_);const st=new THREE.Mesh(K_.geo(),std({map:tex,vertexColors:true,roughness:.85,side:THREE.DoubleSide}));st.castShadow=st.receiveShadow=true;st.frustumCulled=false;G.add(st);
  // ручей: лёд по краям, посередине вода
  {const t=canvasTex(512,256,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#c4d3dc');q.addColorStop(.24,'#9db6c6');q.addColorStop(.36,'#35566a');q.addColorStop(.5,'#1a3140');q.addColorStop(.64,'#35566a');q.addColorStop(.76,'#9db6c6');q.addColorStop(1,'#c4d3dc');g.fillStyle=q;g.fillRect(0,0,w,h);g.strokeStyle='rgba(235,245,250,.24)';for(let i=0;i<60;i++){let x=hash(i,1)*w,y=(i%2?hash(i,2)*.3:.7+hash(i,2)*.3)*h;g.lineWidth=.6+hash(i,3)*1.5;g.beginPath();g.moveTo(x,y);for(let k=0;k<4;k++)g.lineTo(x+=(hash(i,k+4)-.5)*60,y+=(hash(i,k+9)-.5)*26);g.stroke()}
     for(let i=0;i<26;i++){g.fillStyle=`rgba(200,220,232,${.2+.3*hash(i,20)})`;g.beginPath();const x=hash(i,21)*w,y=h*(.3+.4*hash(i,22)),r=4+hash(i,23)*13;for(let k=0;k<5;k++)g.lineTo(x+Math.cos(k*1.26+i)*r*(.6+.5*hash(i,k)),y+Math.sin(k*1.26+i)*r*.6);g.fill()}});t.wrapS=THREE.RepeatWrapping;
   const P=[],U_=[],I=[],n=44,y0=base(TRL.FORD,TRL.c(TRL.FORD))+.30;for(let i=0;i<=n;i++){const d=17-59*i/n,s=TRL.FORD-d*.12,yy=y0-.30*sst(-12,-25,d)-.24*sst(-27,-37,d);for(const k of[1,-1]){const z=s+k*5.2;P.push(cx(z)+TRL.c(TRL.FORD)+d,yy,z);U_.push(i/n*7,k*.8+.5)}if(i<n)I.push(i*2,i*2+1,i*2+2,i*2+2,i*2+1,i*2+3)}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U_,2));g.setIndex(I);g.computeVertexNormals();const o=new THREE.Mesh(g,std({map:t,roughness:.13,metalness:.1,snow:0}));o.receiveShadow=true;o.frustumCulled=false;G.add(o);T.wy=y0}
  // рыхлые кучи: пробиваются с облаком снега
  {const P=[],I=[],n=26,m=11;for(let i=0;i<=m;i++)for(let k=0;k<n;k++){const a=k/n*6.2832,q=i/m*(1+.13*noise(Math.cos(a)*1.7+3,Math.sin(a)*1.7)),x=Math.cos(a)*q*1.4,z=Math.sin(a)*q*1.05;P.push(x,.74*Math.pow(.5+.5*Math.cos(Math.PI*i/m),.8)*(1+.22*noise(x*2.2+5,z*2.2)+.07*noise(x*6,z*6))-.07,z);if(i<m){const b=i*n+k,c=i*n+(k+1)%n;I.push(b,c,b+n,c,c+n,b+n)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);g.computeVertexNormals();
   H=Object.keys(HEAP).flatMap(id=>HEAP[id].map(([s,d,k])=>{const q=GP(R[id],s,d);if(TRL.nad(s,TRL.side(R[id],s,d))>.02){/* на склоне наддува край кучи не висит */let m=q.y;for(const[a,b]of[[.95,0],[-.95,0],[0,1.25],[0,-1.25]])m=Math.min(m,GP(R[id],s+a*k,d+b*k).y);q.y=Math.max(q.y-.45,m+.03)}return{x:q.x,y:q.y,z:s,k,h:TRL.yawP(R[id],s)+.5*(hash(s,d)-.5),on:1}}));heaps=im(g,(()=>{/* та же снежная кожа, что у вала: белое на белом читается складками и мягкой тенью у подошвы */const m=std({color:0x8a743c,roughness:1,snow:0});m.onBeforeCompile=s=>{s.vertexShader='varying float vHp;\n'+s.vertexShader.replace('#include <fog_vertex>','#include <fog_vertex>\nvHp=position.y;vAirP=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;');snowSkin(s);s.fragmentShader='varying float vHp;\n'+s.fragmentShader.replace('snL_(vAirP.xz,1.)','snL_(vAirP.xz,.35)').replace('diffuseColor.rgb=snB_(L_,9.,vAirP.xz);','diffuseColor.rgb=mix(diffuseColor.rgb,snC_(L_.z)*mix(vec3(.80,.85,.93),vec3(1.03),smoothstep(-.04,.42,vHp+(L_.z-.5)*.30)),uSn);')};m.customProgramCacheKey=()=>'kucha';return m})(),H.length+6,1);heaps.receiveShadow=true}
  // фонари на жердях: по ним видно, куда ведёт тропа
  {const k=kit(),c=[.13,.08,.045];k.bar(new V3(0,-.4,0),new V3(0,1.95,0),.075,.075,c);k.bar(new V3(0,1.8,0),new V3(.42,1.86,0),.05,.05,c);for(const[y,w]of[[1.72,.22],[1.40,.20]])k.add(new THREE.BoxGeometry(w,.03,w).translate(.38,y,0),STL);for(const a of[-1,1])for(const b of[-1,1])k.add(new THREE.BoxGeometry(.016,.32,.016).translate(.38+a*.085,1.56,b*.085),STL);
   const g=new THREE.BoxGeometry(.14,.26,.14).translate(.38,1.55,0);const put=(p,s,d,t,y0=-.02)=>{const u=TRL.side(p,s,d);if(TRL.paths.some(o=>o!==p&&s>o.a&&s<o.b&&Math.abs(u-o.c(s))<TRL.hw(o,s)+.7))return 0;const q=GP(p,s,d,y0);if(p===R.main&&Math.abs(s-TRL.FORD)<5)q.y+=.1;const y=TRL.yawP(p,s)+(d>0?Math.PI:0),L=LT[t],l={x:q.x+Math.cos(y)*.38,y:q.y+1.55,z:q.z-Math.sin(y)*.38,c:L[0],h:L[2],i:L[3],q:0};LAMPS.push(l);K.push({x:q.x,y:q.y,z:q.z,h:y,l,g:L[1],on:1,t:0,dx:0});return 1};let i=0;
   // просека: тёплые по обе стороны; верхняя: красные по самому обрыву; низина: холодные у льда; лаз: зелёный у входа; серпантин: частые, видно весь зигзаг
   for(let s=4362;s<4756;s+=14.5,i++){const sd=i%2?1:-1;put(R.main,s,sd*4.5,0)||put(R.main,s,-sd*4.5,0)}
   for(const[s,d]of[[4407,3.3],[4414,3.1],[4421,3.1],[4429,3.1],[4437,-2.75]])put(R.upper,s,d,1);for(let s=4447;s<4556;s+=11.5)put(R.upper,s,-2.75,1);for(const[s,d]of[[4368,-4.4],[4376,-4.5],[4390,-4.8],[4390,4.3],[4400,5.2],[4418,-5.3],[4435,5.3],[4452,-5.2],[4466,4.3],[4480,-4.3]])put(R.low,s,d,2);
   for(const[s,d]of[[4457,4.9],[4472.6,4.5],[4487.5,-4.7]])put(R.low,s,d,0);/* поворот с ручья: тёплые, видно издали */
   for(const[s,d]of[[4501,2.3],[4513,-2.3],[4527,2.3]])put(R.laz,s,d,3);for(const[s,d]of[[4506,-3.9],[4521,3.9],[4532,3.9],[4549.5,-3.7],[4565,3.9],[4582,-3.9]])put(R.log,s,d,0,-.02);
   for(let s=4645,k=0;s<4710;s+=7.2,k++)put(R.serp,s,k%2?3.7:-3.7,0);
   posts=im(k.geo(),std({map:tex,vertexColors:true,roughness:.85,snow:.7}),K.length,1);glass=im(g,new THREE.MeshBasicMaterial({fog:true}),K.length,0);K.forEach((k,i)=>glass.setColorAt(i,new THREE.Color(...k.g)))}
  // вехи с катафотами: где перемёт, видно в фарах раньше, чем сам снег
  {VH=[];for(const p of TRL.paths)for(const q of p.X){const w=TRL.hw(p,q[0]),add=(d,s,c)=>{const u=TRL.side(p,s,d);if(TRL.paths.some(o=>o!==p&&s>o.a&&s<o.b&&Math.abs(u-o.c(s))<TRL.hw(o,s)+.4))return;const g=GP(p,s,d);VH.push({x:g.x,y:g.y-.40,z:s,h:TRL.yawP(p,s),a:.10*(hash(s,d*7)-.5),c,on:1,t:0,dx:0})};
    if(!q[6]||q[6]>0)add(w+.7,q[0]+.6,0);if((!q[6]||q[6]<0)&&!(p===R.low&&q[0]===4461)/* там стрелка, веха её закрывала */)add(-w-.7,q[0]+.6,0);if(q[5])for(const e of[-1,1])add(q[4]+e*(q[5]+.12),q[0]+1.5,1);if(q[6])add(-q[6]*(w+.6),q[0]+.6,1)}
   // ряд куч поперёк дороги: по красной вехе с каждого края
   for(const id in HEAP){let l=-99;for(const[s,d,k]of HEAP[id]){const p=R[id],w=TRL.hw(p,s);if(Math.abs(d)>w||k<1.1||s-l<3||VH.some(q=>Math.abs(q.z-s)<5&&Math.abs(q.x-cx(q.z)-p.c(s))<w+2))continue;l=s;for(const e of[-1,1]){const u=TRL.side(p,s,e*(w+.8));if(TRL.paths.some(o=>o!==p&&s>o.a&&s<o.b&&Math.abs(u-o.c(s))<TRL.hw(o,s)+.4))continue;const g=GP(p,s,e*(w+.8));VH.push({x:g.x,y:g.y-.40,z:s,h:TRL.yawP(p,s),a:.10*(hash(s,e*7)-.5),c:0,on:1,t:0,dx:0})}}}
   const k=kit();for(let i=0;i<9;i++)k.add(new THREE.CylinderGeometry(.034,.036,.27,7).translate(0,.13+i*.27,0),i%2?[.10,.09,.08]:WHT);vehi=im(k.geo(),std({map:tex,vertexColors:true,roughness:.7,snow:.2}),VH.length,1);
   vtop=im(new THREE.BoxGeometry(.15,.30,.05).translate(0,2.40,0),new THREE.MeshBasicMaterial({fog:true}),VH.length,0);VH.forEach((q,i)=>vtop.setColorAt(i,new THREE.Color(...(q.c?[.12,2.0,.34]:[2.3,.16,.05]))))}
  // рябь и тень на наддувах: под фарами снег весь белый, и гребень видно только по ней. Машина въехала — рябь сходит, дальше там настоящая колея
  {const V_=[],C_=[],U_=[],I_=[],n=15,m=17;ND=[];for(const p of TRL.paths)for(const q of p.X){const w=TRL.hw(p,q[0])+2.6,l=q[1]-q[0]+3,b=V_.length/3,o={p,a:q[0]-1.2,b:q[1]+1.2,w,i:b,n:n*m,k:1,t:1};
     for(let i=0;i<m;i++)for(let j=0;j<n;j++){const t=.12+.56*i/(m-1),d=-w+2*w*j/(n-1),s=q[0]-1.4-d*.22+t*l,u=TRL.side(p,s,d),x=TRL.nx(s,u);V_.push(cx(s)+u,base(s,u)+.055,s);U_.push(d/7.2+hash(q[0],3),i/(m-1));C_.push(.030,.062,.145,sst(.02,.20,x)*(1-sst(w-1.3,w,Math.abs(d))));if(i<m-1&&j<n-1){const e=b+i*n+j;I_.push(e,e+n,e+1,e+1,e+n,e+n+1)}}ND.push(o)}
   const t=canvasTex(512,256,(g,W_,H_)=>{const im_=g.createImageData(W_,H_),D_=im_.data;for(let y=0;y<H_;y++)for(let x=0;x<W_;x++){/* v: 0 подошва, 1 за гребнем */const v=1-y/H_,a=x/W_*6.2832,wv=.030*Math.sin(a*2+1)+.022*Math.sin(a*5+v*7)+.012*Math.sin(a*11+2),f=(v+wv)*8.5,r=f-Math.floor(f),rp=r<.80?r/.80:(1-r)/.20,cr=sst(.62,.80,v+wv)*(1-sst(.815,.86,v+wv)),k=(.34+.58*rp*rp)*(1-sst(.62,.70,v+wv))*sst(0,.10,v)*(.82+.18*Math.sin(a*3+f*.7))+.97*cr*(.9+.1*Math.sin(a*7)),i=(y*W_+x)*4;D_[i]=D_[i+1]=D_[i+2]=255;D_[i+3]=255*clamp(k,0,1)}g.putImageData(im_,0,0)},false);t.wrapS=THREE.RepeatWrapping;
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V_,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U_,2));g.setAttribute('color',new THREE.Float32BufferAttribute(C_,4));g.setIndex(I_);NA=C_.filter((v,i)=>i%4===3);
   ndm=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:t,vertexColors:true,transparent:true,depthWrite:false,fog:true,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-30}));ndm.renderOrder=1;ndm.frustumCulled=false;G.add(ndm)}
  // козлы перед изломом: полосатые доски, разлетаются от бампера
  {const g=kit();for(let i=0;i<7;i++)g.add(new THREE.BoxGeometry(.243,.2,.045).translate(-.73+i*.243,0,0),i%2?WHT:RED);planks=im(g.geo(),std({map:tex,vertexColors:true,roughness:.6,snow:.4,emissive:0x331008,emissiveIntensity:.35}),14,1);
   for(let i=0;i<14;i++){const b=i<8,s=4281,u=b?(-3+((i%4)*2)):(-4+((i-8)*1.6));B.push({s,u,y:b?(i<4?.95:.58):.42,rx:0,rz:b?0:Math.PI/2+(i%2?.35:-.35),dz:b?0:(i%2?.2:-.2),k:b?1.12:.55})}}
  // лампа на козлах мигает, другая подсвечивает машину в полёте
  blink={x:cx(4281)+4.2,y:prof(4281)+1.25,z:4281,c:[1,.42,.06],i:2.6};LAMPS.push(blink);{const s=TRE-3;LAMPS.push({x:cx(s)-5.2,y:prof(s)+1.9,z:s,c:[1,.55,.2],i:1.6})}
  fl={x:0,y:0,z:-999,c:[.62,.76,1],i:3.4,ny:1,off:true};LAMPS.push(fl);
  hut();garland();FORK.build(G,K_=>0);P_reset()}
// фонари: свет, стекло, ореол, сила
const LT=[[[1,.60,.24],[2.2,1.15,.38],null,1.75],[[1,.20,.07],[2.6,.34,.12],[1,.14,.05],1.5],[[.42,.76,1],[.75,1.55,2.3],[.30,.62,1],2.3],[[.45,1,.40],[.6,2.0,.5],[.25,.9,.25],1.2]];
const im=(g,m,n,sh)=>{const o=new THREE.InstancedMesh(g,m,n);o.frustumCulled=false;o.castShadow=!!sh;o.receiveShadow=true;G.add(o);return o};
const hang=(g,s,far=170)=>{const c=chunkAt(s);c.group.add(g);(c.props=c.props||[]).push(g);g.far=far};
// избушка лесника на поляне: окно, дым, костёр, хозяин
function hut(){const s=4611,h=IZBA.make(2,1),p=G3(s,14.2,-.15);h.position.copy(p);h.rotation.y=TRL.yaw(s)+Math.PI/2;hang(h,s,260);IZBA.settle(h);for(let i=-2;i<=2;i++)solids.push({x:p.x-1.5,z:s+i*2,r:1.6,k:'post'});T.hut={x:p.x+1,y:p.y+6.2,z:s+1};
  const q=G3(s+4.4,7.9);fire={x:q.x,y:q.y+.55,z:q.z,fire:1};LAMPS.push(fire);const k=kit();for(let i=0;i<6;i++){const a=i*1.05;k.rod(new V3(q.x+Math.cos(a)*.5,q.y+.02,q.z+Math.sin(a)*.5),new V3(q.x-Math.cos(a)*.08,q.y+.42,q.z-Math.sin(a)*.08),.06,WOOD,6)}for(let i=0;i<9;i++)k.add(new THREE.DodecahedronGeometry(.13).translate(q.x+Math.cos(i*.7)*.72,q.y+.05,q.z+Math.sin(i*.7)*.72),CON);const o=new THREE.Mesh(k.geo(),std({map:tex,vertexColors:true,roughness:.9,snow:.5}));o.castShadow=true;hang(o,s);solids.push({x:q.x,z:q.z,r:.6,k:'post'});
  for(const[g,s1,d,st,l]of[[MAN_('ded',()=>SCULPT.man(1)),s+5.4,9.5,'wave',-1.9],[SCULPT.dog(1),s+3.1,9.3,'sit',-1.2]]){const w=G3(s1,d);g.position.copy(w);g.rotation.y=TRL.yaw(s1)-Math.PI/2+(st==='sit'?.4:0);hang(g,s1);folk.push({g,s:s1,st,an:{mode:st,t:s1%9,speed:0}});if(st==='wave')solids.push({x:w.x,z:w.z,r:.35,k:'post'})}
  LAMPS.push({x:p.x-4.6,y:p.y+2.4,z:s-1,c:[1,.66,.34],i:2.2})}
// гирлянды между елями: только в новогоднем выпуске
function garland(){const B_=[],C=[],O=[],L=[],PAL=[[1,.10,.04],[1,.62,.14],[.1,.85,.25],[.15,.38,1],[1,.8,.5]];let n=0;
  const line=(a,b,sag,one)=>{const m=Math.round(a.distanceTo(b)/.55);let o=null;for(let k=0;k<=m;k++){const t=k/m,x=lerp(a.x,b.x,t),y=lerp(a.y,b.y,t)-sag*4*t*(1-t),z=lerp(a.z,b.z,t);if(o)L.push(...o,x,y,z);o=[x,y,z];if(k&&k<m){B_.push(x,y-.07,z);C.push(...(one||PAL[n%5]));O.push(n++)}}};
  for(const s of[4356,4390,4426,4444,4470,4528,4552,4574,4632,4664,4700,4730])line(G3(s,7.6,5.2),G3(s+2,-7.6,4.9),1.0);
  for(const sd of[1,-1])for(let s=TRA+.5;s<TRE-8;s+=5)line(P3(s,sd*5.12,TRL.top(s,5)+1.05),P3(s+5,sd*5.12,TRL.top(s+5,5)+1.05),.22);
  // вход в низину светится льдом, начало верхней дороги красным: куда ведёт дорога, видно раньше указателя
  for(const[p,L_,sd,c]of[[R.low,[4367,4376],-1,[.35,.80,1.15]],[R.low,[4394,4404],-1,[.35,.80,1.15]]/* в разрыве гирлянды тропка к заначке */,[R.low,[4384,4392,4400,4408],1,[.35,.80,1.15]],[R.upper,[4408,4416,4424,4432,4440],1,[1.1,.12,.05]],[R.upper,[4424,4432,4440],-1,[1.1,.12,.05]]])for(let i=1;i<L_.length;i++)line(GP(p,L_[i-1],sd*(TRL.hw(p,L_[i-1])+1.5),2.3),GP(p,L_[i],sd*(TRL.hw(p,L_[i])+1.5),2.3),.45,c);
  // поворот с ручья налево: тёплые огни на кольях с обеих сторон и ворота, в которые ехать
  for(const L_ of FORK.stakes)for(let i=1;i<L_.length;i++)line(GP(R.low,L_[i-1][0],L_[i-1][1],L_[i-1][2]),GP(R.low,L_[i][0],L_[i][1],L_[i][2]),L_[i][3]||.32,[1.25,.62,.13]);
  for(let i=1;i<FORK.serp.length;i++){const a=FORK.serp[i-1],b=FORK.serp[i];line(GP(R.serp,...a),GP(R.serp,...b),.28,[1.25,.62,.13])}
  for(const s of[4666,4682])for(const sd of[1,-1])line(G3(s,sd*5.4,2.4),G3(s+16,sd*5.4,2.4),.5);
  {const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(L,3));const o=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0x0d0f10}));o.frustumCulled=false;GN.add(o)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(B_,3));g.setAttribute('c',new THREE.Float32BufferAttribute(C,3));g.setAttribute('ph',new THREE.Float32BufferAttribute(O,1));
  bulbs=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{H:{value:700},uT:U.t,nt:{value:1},fd:{value:.004}},
   vertexShader:'attribute vec3 c;attribute float ph;uniform float H,uT,nt,fd;varying vec3 q;varying float k;void main(){vec4 v=modelViewMatrix*vec4(position,1.);float d=max(1.,-v.z),s=.46*H/d,w=.45+.55*smoothstep(-.3,.5,sin(uT*1.6-ph*.9));k=min(1.,s/3.);k*=k;q=c*w*exp(-length(v.xyz)*fd*.75)*nt;if(length(v.xyz)>260.)k=0.;gl_Position=projectionMatrix*v;gl_PointSize=k<=0.?0.:clamp(s,3.,60.);}',
   fragmentShader:'varying vec3 q;varying float k;void main(){float r=length(gl_PointCoord-.5)*2.,o=smoothstep(.27,.17,r),g=exp(-r*r*7.)*(1.-smoothstep(.8,1.,r))*.34;gl_FragColor=vec4((q*(o*2.+g)+vec3(.35)*o*dot(q,vec3(.3)))*k,o*k*.9);}'}));bulbs.frustumCulled=false;bulbs.renderOrder=4;GN.add(bulbs)}

// --- сброс и предметы
const heapI=i=>{const h=H[i];setI(heaps,i,h.x,h.y-.04,h.z,0,h.h,0,h.on?h.k:0)},postI=i=>{const k=K[i],a=1.4*sst(0,.4,k.t);setI(posts,i,k.x,k.y,k.z,k.on?0:a,k.on?k.h:k.dx,0,1);setI(glass,i,k.x,k.y,k.z,k.on?0:a,k.on?k.h:k.dx,0,k.on?1:0);k.l.off=!k.on},vehI=i=>{const q=VH[i],a=1.3*sst(0,.35,q.t);for(const m of[vehi,vtop])setI(m,i,q.x,q.y,q.z,q.on?0:a,q.on?q.h:q.dx,q.on?q.a:0,1.35)},plankI=i=>{const b=B[i];if(b.v)setI(planks,i,b.p.x,b.p.y,b.p.z,b.rx,b.ry,b.rz,b.k);else setI(planks,i,cx(b.s)+b.u,TRL.top(b.s,b.u)+b.y,b.s+b.dz,0,roadYaw(b.s),b.rz,b.k)};
function P_reset(){zT=zO=zW=zN=T.rh=0;zA=99;for(const o of ND)if(o.k<1){o.k=o.t=1;ndA(o)}Object.assign(T,{st:0,air:0,on:false,t:0,fails:0,push:0,fs:0,hs:-99,hn:0,p:R.main,d:0});told={};anc=null;offT=offW=0;T.lost=false;FORK.reset();best=idle=wait=after=mt=mi_=nagT=crk=lowT=sideT=0;sk=crT=1;hudS='';TRL.deck=true;music(false);H.forEach((h,i)=>{h.on=1;heapI(i)});for(let i=0;i<6;i++)setI(heaps,H.length+i,0,-99,0,0,0,0,0);K.forEach((k,i)=>{k.on=1;k.t=0;postI(i)});VH.forEach((q,i)=>{q.on=1;q.t=0;vehI(i)});B.forEach((b,i)=>{b.v=null;plankI(i)});blink.off=false;fl.off=true;T.called=0}
const cloud=(x,y,z,n,v,up,sz)=>{const w=WX.snow>.4,nk=lerp(1,2.5,WX.nt),c=car.v;for(let i=0;i<n;i++){const a=RND()*6.283,r=RND(),f=(.8+RND()*.2)*nk,g=w?[.80*f,.86*f,.94*f]:[.30*f,.25*f,.15*f],q=RND(),ca=Math.cos(a),sa=Math.sin(a);
  if(q<.62)emit(x+ca*(.5+r),y+RND()*.4,z+sa*(.5+r),ca*v*(.4+r)+c.x*.5,.6+RND()*up*.8,sa*v*.5+c.z*.5,...g,.58,sz*(1.1+RND()*1.1),1.7+RND()*.8,1.5,sz*2.4);else emit(x+ca*.8,y+RND()*.4,z+sa*.8,ca*v*1.2+c.x*.5,1.4+RND()*up*1.4,sa*v+c.z*.5,...g,.9,.05+RND()*.09,1.4,9.8,0)}};

// --- звук тропы: радио глохнет в лесу, поверх редкая музыкальная шкатулка (мелодия своя)
const TUNE=[74,0,77,81,0,79,77,0,76,74,0,0,72,0,76,79,0,77,76,0,72,74,0,0,70,0,74,77,0,76,74,0,70,69,0,0,73,0,76,81,0,79,77,76,73,74,0,0];let mus=false;
function music(b){if(b===mus)return;mus=b;if(RADIO.moodNow!=='chase')RADIO.mood(b?'talk':'drive')}
function bell(m,g){if(!A||muted)return;const x=A.x,t=x.currentTime,f=440*Math.pow(2,(m-69)/12),l=x.createBiquadFilter(),v=x.createGain();l.type='lowpass';l.frequency.value=2600;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+.006);v.gain.exponentialRampToValueAtTime(.0004,t+1.9);l.connect(v);v.connect(A.out);for(const[k,a]of[[1,1],[2.01,.32],[4.1,.10]]){const o=x.createOscillator(),q=x.createGain();o.frequency.value=f*k;q.gain.value=a;o.connect(q);q.connect(l);o.start(t);o.stop(t+2)}}
function tune(dt){if(window.MUZ&&MUZ.has('forest'))return;mt-=dt;if(mt>0)return;mt=.34;const n=TUNE[mi_++%TUNE.length];if(n)bell(n,.055);if(mi_%12===1)bell((n||74)-24,.05)}

// --- развилки: указатели, мостик, бревно поперёк, молодые ёлки, снег на лапах, тонкий лёд, заначка лесника
const FORK=(()=>{const F_={},SG=[],Y=[],CAP=[],TR={},dq=new THREE.Quaternion(),ax=new V3(),C0=new THREE.Color();let ym=[],caps,paws,holes,deck,logM,crackM,sec=null,DL=[],bt=0,lash=0,shd=0,flyT=0,lastP=null;
// указатели стоят на стрелке между дорогами: [левая, правая, доски [куда, крупно, мелко]]
const SIGN=[['main','low',[[1,'ПРОСЕКА','брёвна, зато свои'],[-1,'НИЗОМ','короче, если лёд не против']]],['upper','main',[[1,'ВЕРХОМ','в конце полетаем'],[-1,'ПРОСЕКА','там кто-то лес уронил']]],['laz','main',[[1,'ЛАЗ','зеркала сложить']]],['main','log',[[1,'ПРОСЕКА','через ручей'],[-1,'ЛЕСОВОЗ','колея по колено']]],['main','serp',[[1,'В ЛОБ','с разгона'],[-1,'В ОБХОД','с достоинством']]]];
function signs(){const ROW=227,n=SIGN.reduce((a,b)=>a+b[2].length,0);let r=0;const t=canvasTex(1024,2048,g=>{let i=0;for(const[,,L]of SIGN)for(const[d,a,b]of L){const y0=i*ROW;g.fillStyle='#33220f';g.fillRect(0,y0,1024,ROW);for(let k=0;k<3;k++){g.fillStyle=k%2?'#3d2a17':'#4a341e';/* доска тёмная: в свете фар светлая выгорала вместе с буквами */g.fillRect(0,y0+k*76,1024,73)}g.fillStyle='#fff3d6';g.textBaseline='middle';g.textAlign='center';const R_=(q,y,px,m)=>{g.font=`800 ${px}px "Sofia Sans Extra Condensed","Arial Narrow",Arial,sans-serif`;const k=Math.min(1,m/g.measureText(q).width);g.save();g.translate(512+(d>0?48:-48),y0+y);g.scale(k,1);g.fillText(q,0,0);g.restore()};R_(a,86,172,830);R_(b,190,68,800);i++}});
  const m=std({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.22,roughness:1,snow:.25,side:THREE.DoubleSide}),pm=std({map:tex,vertexColors:true,roughness:.85,snow:.6});
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=.05;')};m.customProgramCacheKey=()=>'ukaz';// без блика: низкое солнце затягивало доску серым
  for(const[a,b,L]of SIGN){const p=R[a],q=R[b];let s=Math.max(p.a,q.a)+6;while(s<4700&&(p.c(s)-q.c(s))*Math.min(Math.cos(Math.atan(TRL.slope(s))),1/Math.hypot(1,q.c(s+.5)-q.c(s-.5),p.c(s+.5)-p.c(s-.5)))<TRL.hw(p,s)+TRL.hw(q,s)+1.7)s+=.5;s+=.8;
   const u=(p.c(s)+q.c(s))/2,x=cx(s)+u,g=new THREE.Group(),P=[],U_=[],N_=[],I=[],k=kit();
   L.forEach(([d,],i)=>{const y=(L.length>1?2.05:2.5)+(L.length-1-i)*.78,b0=P.length/3;for(const[X_,Y_]of[[1.5,0],[1.12,.33],[-1.45,.33],[-1.45,-.33],[1.12,-.33]]){const xx=X_*d+d*.35;P.push(xx,y+Y_,-.07);N_.push(0,0,-1);U_.push(d>0?(1.5-X_)/3:(X_+1.5)/3,1-(r*ROW+(.33-Y_)/.66*(ROW-6)+2)/2048)}I.push(b0,b0+1,b0+4,b0+1,b0+2,b0+3,b0+1,b0+3,b0+4);k.add(new THREE.BoxGeometry(2.4,.56,.05).translate(d*.25,y,-.03),WOOD);r++});
   k.bar(new V3(0,-.5,0),new V3(0,L.length>1?3.35:3.0,0),.13,.13,WOOD);const e=new THREE.BufferGeometry();e.setAttribute('position',new THREE.Float32BufferAttribute(P,3));e.setAttribute('normal',new THREE.Float32BufferAttribute(N_,3));e.setAttribute('uv',new THREE.Float32BufferAttribute(U_,2));e.setIndex(I);
   for(const[G0,M0]of[[e,m],[k.geo(),pm]]){const o=new THREE.Mesh(G0,M0);o.castShadow=M0===pm;o.receiveShadow=true;g.add(o)}g.position.set(x,base(s,u)-.05,s);const back=s-16,ub=TRL.near(back,(p.c(back)+q.c(back))/2).p.c(back);g.rotation.set(0,Math.atan2(x-cx(back)-ub,16),0,'YXZ');g.scale.setScalar(1.6);/* буквы читаются метров с тридцати: на 40 км/ч это три секунды на выбор */G.add(g);const l={x,y:g.position.y+5.75,z:s-.9,c:[1,.72,.42],h:[1,.6,.25],i:2.7,q:0};LAMPS.push(l);SG.push({g,l,s,x,on:1,t:0})}}
const lg=(L,a,b,r,n=12)=>{const d=new V3().subVectors(b,a),l=d.length(),g=new THREE.CylinderGeometry(r*.94,r,l,n);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*1.2,uv.getY(i)*l*.45);L.push(g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),d.normalize())).setPosition((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2)))};
// лёд вдоль низины: тёмный, со снежными языками от берегов
function ice(){const t=canvasTex(256,1024,(g,w,h)=>{const q=g.createLinearGradient(0,0,w,0);q.addColorStop(0,'#e2e8ec');q.addColorStop(.14,'#bccad2');q.addColorStop(.34,'#84a0ae');q.addColorStop(.5,'#5d7e8e');q.addColorStop(.66,'#84a0ae');q.addColorStop(.86,'#bccad2');q.addColorStop(1,'#e2e8ec');g.fillStyle=q;g.fillRect(0,0,w,h);
    for(let i=0;i<90;i++){let x=hash(i,31)*w,y=hash(i,32)*h;g.strokeStyle=`rgba(235,247,252,${.12+.4*hash(i,33)})`;g.lineWidth=.5+hash(i,34)*1.8;g.beginPath();g.moveTo(x,y);const a=hash(i,35)*6.28;for(let k=0;k<6;k++)g.lineTo(x+=Math.cos(a+(hash(i,k+36)-.5)*1.8)*22,y+=Math.sin(a+(hash(i,k+36)-.5)*1.8)*22);g.stroke()}
    for(let i=0;i<150;i++){const sd=i%2,m=i<110?34:110,x=sd?w-hash(i,51)*m:hash(i,51)*m,y=hash(i,52)*h;g.fillStyle=`rgba(226,233,240,${i<110?.45+.45*hash(i,53):.10+.22*hash(i,53)})`;g.beginPath();g.ellipse(x,y,16+hash(i,54)*34,10+hash(i,55)*44,0,0,7);g.fill()}});t.wrapS=t.wrapT=THREE.RepeatWrapping;
  const P=[],U_=[],I=[],c=TRL.creek;let n=0;for(let s=4392;s<=TRL.CRE+3;s+=1.5,n++){const w=TRL.hw(c,s)+.8;for(const k of[1,-1]){const u=TRL.side(c,s,k*w);P.push(cx(s)+u,prof(s)+TRL.e(c,s)+.075,s);U_.push(k*.5+.5,s/22)}if(n)I.push(n*2-2,n*2-1,n*2,n*2,n*2-1,n*2+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U_,2));g.setIndex(I);g.computeVertexNormals();const o=new THREE.Mesh(g,std({map:t,roughness:.17,metalness:.05,snow:0}));o.receiveShadow=true;o.frustumCulled=false;G.add(o);
  const ct=canvasTex(256,256,(g,w)=>{g.clearRect(0,0,w,w);const m=w/2,q=g.createRadialGradient(m,m,4,m,m,m);q.addColorStop(0,'rgba(12,30,42,.75)');q.addColorStop(.55,'rgba(18,42,56,.45)');q.addColorStop(1,'rgba(18,42,56,0)');g.fillStyle=q;g.fillRect(0,0,w,w);for(let i=0;i<13;i++){const a=i*.483+hash(i,3)*.3;let x=m,y=m;g.strokeStyle='rgba(240,250,255,.9)';g.lineWidth=2.6;g.beginPath();g.moveTo(x,y);for(let k=1;k<6;k++)g.lineTo(x=m+Math.cos(a+(hash(i,k)-.5)*.4)*k*23*(.7+.3*hash(i,9)),y=m+Math.sin(a+(hash(i,k)-.5)*.4)*k*23*(.7+.3*hash(i,9)));g.stroke()}for(const r of[34,66]){g.lineWidth=1.6;g.beginPath();for(let k=0;k<=18;k++){const a=k*.349,e=r*(.8+.4*hash(k%18,r));g.lineTo(m+Math.cos(a)*e,m+Math.sin(a)*e)}g.stroke()}});
  crackM=im(new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2),std({map:ct,transparent:true,depthWrite:false,roughness:.2,snow:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),TRL.ICE.length,0);
  const k=kit(),dk=[.018,.045,.062];for(let i=0;i<20;i++){const a=i*.31416,b=a+.31416,r=j=>.90+.16*hash(j%20,71);for(const[x,z]of[[0,0],[Math.cos(b)*r(i+1),Math.sin(b)*r(i+1)],[Math.cos(a)*r(i),Math.sin(a)*r(i)]])k.v(x,0,z,0,1,0,x,z,dk)}for(let i=0;i<24;i++){const a=i*.571+hash(i,72)*.4,r=.28+.68*Math.sqrt(hash(i,73)),z=.04+.10*hash(i,74);k.add(new THREE.CylinderGeometry(z,z*1.05,.018,4+i%3).rotateY(a*3).rotateX((hash(i,75)-.5)*.35).translate(Math.cos(a)*r,.012,Math.sin(a)*r),[.24,.36,.44])}
  holes=im(k.geo(),std({vertexColors:true,roughness:.08,metalness:.1,snow:0}),TRL.ICE.length,0)}
const iceI=i=>{const q=TRL.ICE[i],x=cx(q.s)+q.u,y=prof(q.s)+TRL.e(TRL.creek,q.s);setI(crackM,i,x,y+.09,q.s,0,i*1.3,0,q.st>.5?0:q.r*1.1);setI(holes,i,x,y+.10,q.s,0,i*2.1,0,q.st*q.r*.98)};
// поворот с ручья: колья с огнями [s, отступ, высота, провис], ворота, завал из брёвен с льдинами и стрелка «Налево»
F_.stakes=[[[4444,5.3,1.7],[4450.5,5.2,1.75],[4457.5,5.2,1.8],[4464.5,5.1,1.9],[4470.5,5,2],[4476,4.9,4.5,.1]],[[4476,4.9,4.5],[4476,-4.6,4.5,.55]],[[4476,-4.6,4.5],[4481,-4.9,2,.1],[4487,-5.2,1.9]],[[4476,4.9,4.5],[4482,5,2,.1],[4487,5.1,1.9]]];
// серпантин: цепь огней по внешней стороне, от стрелки влево
F_.serp=[[4660,-4.7,1.75],[4664.5,-4.5,1.8],[4668.5,-4.3,1.85],[4672.5,-4.2,1.9],[4677,-4.3,1.9],[4681.5,-4.5,1.85],[4686,-4.7,1.8],[4690.5,-4.8,1.75],[4695,-4.8,1.7]];
F_.turn=K_=>{const p=R.low;for(const L_ of F_.stakes)for(const[s,d,y]of L_)K_.rod(GP(p,s,d,-.5),GP(p,s,d,y+.06),y>3?.085:.042,WOOD,y>3?9:6);for(const[s,d,y]of F_.serp)K_.rod(GP(R.serp,s,d,-.5),GP(R.serp,s,d,y+.06),.042,WOOD,6);for(const[s,d,y]of[[4467.95,-7.5,2.3],[4468.3,-6.35,3.3]])/* оба столба за щитом: передний перечёркивал буквы */K_.rod(GP(p,s,d,-.5),GP(p,s,d,y),.075,WOOD,8);for(const[a,y]of[[-1.2,3.9],[1.2,3.9]]){const q=zn(a,.12);K_.rod(q.clone().add(new V3(0,-.6,0)),q.clone().add(new V3(0,y,0)),.075,WOOD,8)}{const q=GP(p,4468.3,-6.35);K_.add(new THREE.CylinderGeometry(.17,.2,.07,8),STL,new THREE.Matrix4().setPosition(q.x,q.y+3.62,q.z))}/* колпак фонаря над стрелкой */for(const d of[4.9,-4.6]){const q=GP(p,4476,d);solids.push({x:q.x,z:q.z,r:.1,k:'post'})}
  // льдины: вода вынесла их к завалу и бросила стоймя
  for(let i=0;i<20;i++){const s=4460.2+i*.42+hash(i,41)*.5,d=-4.45-1.0*hash(i,42),q=GP(p,s,d,-.05+.14*hash(i,43)),r=.26+.40*hash(i,44)**1.6,n=6+i%3,g=new THREE.CylinderGeometry(r*.9,r,.06+.08*hash(i,45),n),A=g.attributes.position,k=.8+.35*hash(i,47);for(let j=0;j<A.count;j++){const x=A.getX(j),z=A.getZ(j);if(Math.hypot(x,z)<.01)continue;const e=.62+.62*hash(Math.round((Math.atan2(z,x)+6.283)/6.283*n)%n,i+60);A.setX(j,x*e);A.setZ(j,z*e*(.6+.3*hash(i,46)))}g.computeVertexNormals();K_.add(g,[.40*k,.58*k,.68*k],new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-.2-.8*hash(i,48),hash(i,49)*6.28,(hash(i,50)-.5)*.6,'YXZ')).setPosition(q))}
  for(let s=4461.8;s<4475.5;s+=.8){const q=GP(p,s,-5.75);solids.push({x:q.x,z:q.z,r:.5,k:'post'})}};
const jam=L=>{const p=R.low,V=(s,d,y)=>GP(p,s,d,y);
  // нижний ряд лежит вдоль берега, верхние навалены как попало и упираются в склон
  for(const[s,d,y,s2,d2,y2,r]of[[4461,-5.3,.22,4467.6,-5.6,.22,.27],[4466.6,-5.3,.25,4473.4,-5.5,.25,.29],[4471.8,-5.3,.2,4477.4,-5.7,.2,.24],[4462.2,-5.75,.5,4469.4,-5.65,.55,.25],[4467.8,-5.7,.5,4475,-5.75,.5,.23],[4463.6,-5.55,.95,4470.6,-5.9,.8,.21],[4461.7,-5,.1,4463.6,-8.3,.22,.19],[4469.6,-4.7,.1,4471.2,-8.3,.22,.21],[4473.8,-4.8,.1,4476.2,-7.8,.2,.17],[4462.3,-6.2,-.3,4460.9,-5.9,1.0,.13],[4475.2,-5.9,-.3,4476,-5.3,1.7,.12]]){const a=V(s,d,0),b=V(s2,d2,0);a.y+=y;b.y+=y2;lg(L,a,b,r,11);const e=new V3().subVectors(b,a);for(let k=0;k<3;k++){const h=hash(s*7|0,k+90),q=a.clone().addScaledVector(e,.2+.65*h),w=hash(s*5|0,k+94)*6.28;lg(L,q,q.clone().add(new V3(Math.cos(w)*.5,.35+.35*h,Math.sin(w)*.5)),.035,5)}}};
// стрелка на завале и следы колёс по льду
// щит у поворота серпантина стоит прямо по ходу: a вдоль доски, b за ней
const ZN_={s:4674.4,d:-6.6,s0:4654,d0:0},zn=(a,b,y=0)=>{const q=GP(R.serp,ZN_.s,ZN_.d),e=GP(R.serp,ZN_.s0,ZN_.d0),h=Math.atan2(q.x-e.x,q.z-e.z);const x=q.x+Math.cos(h)*a+Math.sin(h)*b,z=q.z-Math.sin(h)*a+Math.cos(h)*b;return new V3(x,base(z,x-cx(z))+y,z)};
const arrow=()=>{const t=canvasTex(1024,320,(g,w,h)=>{g.fillStyle='#33220f';g.fillRect(0,0,w,h);for(let k=0;k<4;k++){g.fillStyle=k%2?'#3d2a17':'#4a341e';g.fillRect(0,k*80,w,77)}g.fillStyle='#ffe9b8';g.textAlign='center';g.textBaseline='middle';g.font='800 210px "Sofia Sans Extra Condensed","Arial Narrow",Arial,sans-serif';g.fillText('НАЛЕВО',575,118);g.font='800 92px "Sofia Sans Extra Condensed","Arial Narrow",Arial,sans-serif';g.fillText('по огонькам',575,262);g.strokeStyle='#ffb52e';g.lineWidth=34;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(235,70);g.lineTo(130,160);g.lineTo(235,250);g.stroke()});
  const q=GP(R.low,4467.4,-6.1),W=4,H_=1.25,P=[],N_=[],U_=[],I=[0,1,4,1,2,3,1,3,4];for(const[x,y]of[[2.35,0],[1.7,.62],[-2,.62],[-2,-.62],[1.7,-.62]]){P.push(x,y,-.07);N_.push(0,0,-1);U_.push((2.35-x)/4.35,(y+.62)/H_)}
  const e=new THREE.BufferGeometry();e.setAttribute('position',new THREE.Float32BufferAttribute(P,3));e.setAttribute('normal',new THREE.Float32BufferAttribute(N_,3));e.setAttribute('uv',new THREE.Float32BufferAttribute(U_,2));e.setIndex(I);
  const o=new THREE.Mesh(e,std({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.42,roughness:1,snow:.2,side:THREE.DoubleSide})),x0=cx(4440)-27.6;q.y=base(4467.4,q.x-cx(4467.4))+2.3;o.position.copy(q);o.rotation.y=Math.atan2(q.x-x0,4467.4-4440);o.frustumCulled=false;G.add(o);{/* такой же у серпантина */const e2=GP(R.serp,ZN_.s0,ZN_.d0),q2=zn(0,0),m=new THREE.Mesh(e,o.material);m.position.copy(q2);m.position.y+=3.3;m.scale.setScalar(1.15);m.rotation.y=Math.atan2(q2.x-e2.x,q2.z-e2.z);m.frustumCulled=false;G.add(m);const l=zn(0,-.5);LAMPS.push({x:l.x,y:m.position.y+1.35,z:l.z,c:[1,.72,.42],h:[1,.6,.25],i:2.2,q:0})}{const l=GP(R.low,4468.3,-6.35);LAMPS.push({x:l.x,y:l.y+3.5,z:l.z-.12,c:[1,.72,.42],h:[1,.6,.25],i:2.4,q:0})}return o};
const steps=()=>{const t=canvasTex(64,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='rgba(222,234,243,.13)';g.fillRect(5,0,w-10,h);for(let i=0;i<8;i++){g.fillStyle=`rgba(226,237,246,${.14+.26*hash(i,3)})`;for(const k of[0,1]){g.save();g.translate(k?46:18,i*16+(k?8:0)+6);g.rotate(k?.22:-.22);g.fillRect(-13,-4,26,8);g.restore()}}});t.wrapS=t.wrapT=THREE.RepeatWrapping;const P=[],U_=[],I=[],C=TRL.creek;let n=0;
  for(const e of[-.74,.74]){let m=0;for(let s=4418;s<=4462;s+=1,m++){const d=lerp(-1.4,.35,sst(4424,4452,s))+.25*Math.sin(s*.13)+e;for(const k of[.15,-.15]){const u=TRL.side(C,s,d+k);P.push(cx(s)+u,prof(s)+TRL.e(C,s)+.088,s);U_.push(k>0?1:0,s/1.3)}if(m)I.push(n-2,n-1,n,n,n-1,n+1);n+=2}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U_,2));g.setIndex(I);g.computeVertexNormals();const o=new THREE.Mesh(g,std({map:t,transparent:true,depthWrite:false,roughness:.9,snow:0,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));o.receiveShadow=true;o.frustumCulled=false;G.add(o)};
F_.build=()=>{signs();ice();arrow();steps();const bark=std({map:TX.bark_d,normalMap:TX.bark_n,roughness:.85}),L=[];
  // мостик: прогоны, поверх поперечные брёвна, каждое гуляет само
  const b=TRL.BR,n=Math.floor((b.b-b.a)/.36);for(const d of[-1.8,0,1.8])lg(L,P3(b.a-.5,b.p.c(b.a)+d,b.y(b.a)-.47),P3(b.b+.5,b.p.c(b.b)+d,b.y(b.b)-.47),.17);
  {const g=new THREE.CylinderGeometry(.165,.165,5.3,10).rotateZ(Math.PI/2);deck=im(g,std({map:TX.bark_d,normalMap:TX.bark_n,roughness:.85}),n,1);for(let i=0;i<n;i++){const s=b.a+.18+i*.36,u=b.p.c(s);DL.push({x:cx(s)+u+.16*(hash(i,4)-.5),y:b.y(s)-.145,z:s,h:roadYaw(s)+.05*(hash(i,5)-.5),o:0,v:0})}}
  // перила из жердей: с мостика не упасть, а из ручья под него не заехать
  for(const sd of[-1,1]){const X_=z=>sd*(2.75+1.25*(1-sst(b.a-2.6,b.a+.4,z))+.8*sst(b.b-.2,b.b+2,z)),V=z=>P3(z,b.p.c(z)+X_(z),(z<b.a||z>b.b?Math.max(b.y(z),base(z,b.p.c(z)+X_(z))):b.y(z))+.36);let p=null;for(const z of[b.a-2.6,b.a-1.1,b.a+.4,b.a+3.6,b.a+6.8,b.b-.2,b.b+2]){const q=V(z);if(p)lg(L,p,q,.10,8);p=q;lg(L,q.clone().add(new V3(0,-1.1,0)),q.clone().add(new V3(0,.12,0)),.085,8)}
   for(let z=b.a-2.6;z<b.b+2;z+=.7)solids.push({x:cx(z)+b.p.c(z)+X_(z)+sd*.05,z,r:.12,k:'post'})}
  // штабель у лесовозной дороги
  for(let r=0;r<4;r++)for(let i=0;i<6-r;i++){const y=.24+r*.42,d=-18-1.3+i*.5+r*.25,a=P3(4497,d,0),e=P3(4503.4+.5*hash(i,r),d,0);a.y=e.y=base(4500,-18)+y;lg(L,a,e,.24,10)}for(const s of[4498,4500,4502.4])solids.push({x:cx(s)-18.1,z:s,r:1.45,k:'post'});
  jam(L);const o=new THREE.Mesh(merge(L),bark);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;G.add(o);
  // бревно поперёк просеки: держится за пень, другой конец лежит свободно
  {const s=4427,p=R.main,q=GP(p,s,5.3);Object.assign(TR,{x:q.x,z:s,len:8.1,r:.33,a0:TRL.yawP(p,s)-Math.PI/2-.08});const g=[];lg(g,new V3(0,0,0),new V3(0,0,8.1),.32,14);for(let i=0;i<9;i++){const a=hash(i,81)*6.28,z=2.6+i*.6,l=.35+.7*hash(i,82);if(Math.sin(a)<-.3)continue;lg(g,new V3(Math.cos(a)*.25,Math.sin(a)*.25,z),new V3(Math.cos(a)*(.3+l),Math.sin(a)*(.3+l),z+.4*l),.045,6)}logM=new THREE.Mesh(merge(g),bark);logM.castShadow=logM.receiveShadow=true;logM.frustumCulled=false;G.add(logM);
   const st=new THREE.Mesh(new THREE.CylinderGeometry(.36,.46,1.0,14),bark);st.position.set(q.x+.35,q.y+.25,s);st.castShadow=true;G.add(st);solids.push({x:q.x+.35,z:s,r:.45,k:'tree'})}
  // молодые ёлки: гнутся и пружинят
  for(const p of TRL.paths){const lz=p.id==='laz',st=lz?2.6:p.id==='main'?8.5:7;for(let s=Math.max(p.a+8,4356),i=0;s<Math.min(p.b-5,4712);s+=st*(.7+.6*hash(i,p.n+90)),i++){const sd=(i+p.n)%2?1:-1,w=TRL.hw(p,s),d=sd*(lz?.95+.75*hash(i,p.n+91):w+.1+1.5*hash(i,p.n+91)),u=TRL.side(p,s,d);
    if(p.id==='upper'&&s>4546||s<4364||Math.hypot(s-4619,u+10.6)<4.5||TRL.ice(s,u)>.05||Math.abs(s-TRL.FORD)<9||Math.hypot(s-4611,u-6)<10||TRL.paths.some(o=>o!==p&&s>o.a&&s<o.b&&Math.abs(u-o.c(s))<TRL.hw(o,s))||SG.some(g=>Math.hypot(g.s-s,g.x-cx(s)-u)<2))continue;Y.push({x:cx(s)+u,y:base(s,u)-.10,z:s,k:.20+.15*hash(i,p.n+92),a:hash(i,p.n+93)*6.28,m:i%3,b:0,w:0,dx:0,dz:1,t:0})}}
  ym=[0,1,2].map(v=>{const l=Y.filter(y=>y.m===v),a=im(TRL.fir.g[v],TRL.fir.m,l.length,1),t=im(TRL.fir.tg[v],TRL.fir.tm,l.length,0);l.forEach((y,i)=>{y.i=i;const g=.8+.3*hash(i,v+60);a.setColorAt(i,C0.setRGB(g,g,g*.94));t.setColorAt(i,C0)});return[a,t]});
  // шапки на лапах над дорогой
  {const N_=[];for(const q of TRL.load){if(N_.some(e=>Math.hypot(e.z-q.s,e.u-q.u)<(q.p.id==='laz'?3.4:7.5)))continue;const c0=q.p.c(q.s),sd=Math.sign(c0-q.u)||1,k=.30+.16*hash(q.s*7|0,3),x=cx(q.s)+q.u+sd*.80;N_.push({x,z:q.s,u:q.u,sd,y:base(q.s,q.u)+3.1+1.0*hash(q.s*5|0,4),k,h:.5*(hash(q.s*3|0,5)-.5),st:0,v:0,p:0})}CAP.push(...N_)}
  {const g=new THREE.IcosahedronGeometry(1,3),p=g.attributes.position,N=g.attributes.normal;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n_=1+.20*noise(x*2.1+4,z*2.1+y)+.12*noise(x*5+2,z*5+9),h=Math.max(.25,.45+.75*y),l=Math.hypot(x*.8,h,z*.8);p.setXYZ(i,x*n_*1.25,y*(y>0?.60:.16)*n_-.24*x*x-.16*z*z,z*n_*.86);N.setXYZ(i,x*.8/l,h/l,z*.8/l)}/* гладкие нормали: шапка была гранёной, с тёмным дном */caps=im(g,std({color:0x8a743c,roughness:1,snow:1,frost:'.97'}),CAP.length,1);
   // под каждой шапкой еловая лапа от ствола: без неё снег висел в воздухе тарелкой
   const pg=TRL.fir.g[2].clone().rotateZ(-1.66).scale(1,.62,1),pn=pg.attributes.normal;for(let i=0;i<pn.count;i++){const x=pn.getX(i)*.45,z=pn.getZ(i)*.45,l=Math.hypot(x,1,z);pn.setXYZ(i,x/l,1/l,z/l)}/* нормали вверх: сверху на лапе лежит снег */paws=im(pg,TRL.fir.m,CAP.length,0);CAP.forEach((q,i)=>paws.setColorAt(i,C0.setRGB(.9,.9,.85)))}
  // заначка лесника: наряжённая ёлочка у начала ручья, видно её только снизу
  {const s=4390.5,u=-36.4,x=cx(s)+u,y=base(s,u)-.05,g=new THREE.Group(),one=(a,b)=>{const m=new THREE.InstancedMesh(a,b,1);m.setMatrixAt(0,M.identity());m.setColorAt(0,C0.setRGB(1,1,.94));m.frustumCulled=false;return m},f=one(TRL.fir.g[0],TRL.fir.m),t=one(TRL.fir.tg[0],TRL.fir.tm),k=kit(),C_=[[1,.10,.04],[1,.62,.14],[.1,.85,.25],[.2,.45,1]];f.scale.setScalar(.34);t.scale.setScalar(.34);f.castShadow=true;
   TRL.fir.g[0].computeBoundingBox();const H_=TRL.fir.g[0].boundingBox.max.y*.34;for(let i=0;i<30;i++){const e=i/30,a=i*2.4,r=(1-e)*.78+.08;k.add(new THREE.SphereGeometry(.045,8,6).translate(Math.cos(a)*r,.35+e*(H_-.4),Math.sin(a)*r),C_[i%4].map(v=>v*2.2))}k.add(new THREE.OctahedronGeometry(.17).translate(0,H_+.08,0),[2.6,1.7,.4]);for(const[bx,bz,c]of[[.75,-.3,RED],[-.65,-.5,[.05,.20,.42]],[.1,-.95,[.34,.22,.04]]])k.add(new THREE.BoxGeometry(.42,.36,.42).rotateY(bx*3).translate(bx,.16,bz),c);
   const m=new THREE.Mesh(k.geo(),new THREE.MeshBasicMaterial({vertexColors:true,fog:true}));g.add(f,t,m);g.position.set(x,y,s);G.add(g);const l={x,y:y+2.6,z:s-.6,c:[1,.74,.4],h:[1,.7,.3],i:2.2,q:0};LAMPS.push(l);sec={x,z:s,y,g,l,m}}};
// --- состояние
const signI=q=>{q.g.rotation.x=q.on?0:1.38*sst(0,.5,q.t);q.l.off=!q.on},
 firI=y=>{const[a,t]=ym[y.m];ax.set(y.dz,0,-y.dx);Q.setFromAxisAngle(ax,y.b).multiply(dq.setFromEuler(E.set(0,y.a,0)));M.compose(A_.set(y.x,y.y,y.z),Q,S_.setScalar(y.k));a.setMatrixAt(y.i,M);t.setMatrixAt(y.i,M);a.instanceMatrix.needsUpdate=t.instanceMatrix.needsUpdate=true},
 capI=i=>{const q=CAP[i];setI(caps,i,q.x,q.y-.06+(q.p||0),q.z,0,q.h,0,q.st===2?0:q.k);setI(paws,i,q.x-q.sd*.80,q.y-.10,q.z,0,(q.sd>0?0:Math.PI)+q.h,q.st?.16:0,.19+q.k*.12)},deckI=i=>{const q=DL[i];setI(deck,i,q.x,q.y+q.o,q.z,0,q.h,0,1)},
 logP=()=>{const T_=TR,a=T_.a,x=T_.x+Math.sin(a)*T_.len,z=T_.z+Math.cos(a)*T_.len,y0=height(T_.x,T_.z)+.36,y1=height(x,z)+.20;logM.position.set(T_.x,y0,T_.z);logM.lookAt(x,y1,z)};
F_.reset=()=>{if(!logM)return;TR.a=TR.a0;TR.w=0;logP();for(const q of SG){q.on=1;q.t=0;signI(q)}TRL.ICE.forEach((q,i)=>{q.st=0;q.t=0;iceI(i)});for(const y of Y){y.b=y.w=y.t=0;firI(y)}CAP.forEach((q,i)=>{q.st=0;q.v=0;q.p=0;capI(i)});DL.forEach((q,i)=>{q.o=q.v=0;deckI(i)});sec.on=1;sec.m.visible=true;sec.l.off=false;lastP=null;flyT=lash=shd=0;bt=0};
// свет чужих дорог не отбирает лампы у своей
F_.live=(dt,s)=>{const x=car.pos.x;for(const k of K)k.l.q=Math.max(0,Math.abs(k.l.x-x)-9)*1.6;for(const q of SG)q.l.q=Math.max(0,Math.abs(q.l.x-x)-14)*1.4;sec.l.q=Math.max(0,Math.abs(sec.x-x)-20)*2;
  for(const q of SG)if(!q.on&&q.t<.5){q.t+=dt;signI(q)}
  for(let i=0;i<CAP.length;i++){const q=CAP[i];if(q.st!==1)continue;q.v-=9.8*dt;q.p+=q.v*dt;const g=height(q.x,q.z),c=car.pos,on=Math.abs(q.z-c.z)<2.1&&Math.abs(q.x-c.x)<1.3&&q.y+q.p>c.y,f=on?c.y+1.15:g;if(q.y+q.p<f+.12){q.st=2;cloud(q.x,f+.15,q.z,on?34:22,2.2,1.4,.34);if(A)A.thump(on?95:70,on?.30:.16,.28);if(on){car.v.y-=.5;if(!calm)shake=Math.min(.14,shake+.08);once('cap',()=>say('Снег на голову','Ёлка передаёт привет',2))}}capI(i)}
  for(const y of Y){if(!y.b&&!y.w)continue;if(y.t>0)y.t-=dt;else{y.w+=(-70*y.b-3.4*y.w)*dt;y.b+=y.w*dt;if(Math.abs(y.b)<.004&&Math.abs(y.w)<.04)y.b=y.w=0}firI(y)}
  for(let i=0;i<DL.length;i++){const q=DL[i];if(!q.o&&!q.v)continue;q.v+=(-190*q.o-9*q.v)*dt;q.o+=q.v*dt;if(Math.abs(q.o)<.001&&Math.abs(q.v)<.01)q.o=q.v=0;deckI(i)}
  TRL.ICE.forEach((q,i)=>{if(q.t>0&&q.st<1){q.t+=dt;if(q.t>.32){if(!q.st){sfx('glass',.5);if(A)A.thump(160,.4,.4);const x=cx(q.s)+q.u,y=prof(q.s)+TRL.e(TRL.creek,q.s)+.1;for(let k=0;k<46;k++){const a=RND()*6.28,r=RND()*q.r;emit(x+Math.cos(a)*r,y,q.s+Math.sin(a)*r,Math.cos(a)*1.8,1.5+RND()*3.2,Math.sin(a)*1.8,.7,.88,1.05,.75,.04+RND()*.10,1,9.8,.1)}}q.st=Math.min(1,q.st+dt*5);iceI(i)}}})};
const lx=(o,x,z)=>o.set(x,car.pos.y,z).sub(car.pos).applyQuaternion(Q.copy(car.q).conjugate());
const HI={low:['Низина','Лёд тонкий. Стоять не советую'],upper:['Верхняя дорога','Справа красиво, но туда не надо'],laz:['Лаз','Береги зеркала, они родные'],log:['Лесовозная','Колею выбирай сразу, потом поздно'],serp:['В обход','Дедушка всегда тут ездит']};
F_.step=(dt,p,d,v)=>{const c=car,s=c.pos.z;
  if(p!==lastP&&Math.abs(d)<3&&s>p.a+9){lastP=p;const h=HI[p.id];if(h&&msgT<1.2)once('p_'+p.id,()=>say(h[0],h[1],2.4))}
  for(const q of SG)if(q.on&&Math.abs(q.s-s)<3){lx(X,q.x,q.s);if(Math.abs(X.x)<.9&&Math.abs(X.z)<1.95){q.on=0;sfx('clunk',.6);signI(q)}}
  // ёлочки ложатся по ходу машины и бьют по борту
  lash-=dt;for(const y of Y){if(Math.abs(y.z-s)>2.6||Math.abs(y.x-c.pos.x)>2.6)continue;lx(X,y.x,y.z);if(Math.abs(X.x)<1.0&&Math.abs(X.z)<2.0&&v>.3){const fresh=y.b<.2;if(fresh){const k=1/Math.max(v,.1);y.dx=c.v.x*k;y.dz=c.v.z*k;c.v.x*=.975;c.v.z*=.975;for(let i=0;i<16;i++)emit(y.x+(RND()-.5)*1.1,y.y+.4+RND()*6*y.k,y.z+(RND()-.5)*1.1,(RND()-.5)*2+c.v.x*.4,.6+RND()*1.6,(RND()-.5)*2+c.v.z*.4,.85,.9,.98,.5,.12+RND()*.2,.9,3,.7);if(lash<0){lash=.07+HRUST.J()*.11;if(A)A.thump(360+HRUST.J()*330,.07+HRUST.J()*.08,.06+HRUST.J()*.09,'bandpass')}}y.b=Math.min(1.42,y.b+dt*9);y.w=0;y.t=.05}}
  // снег с лап: задел ствол или прошёл впритирку
  for(let i=0;i<CAP.length;i++){const q=CAP[i];if(q.st||Math.abs(q.z-s)>3.4)continue;const r=Math.hypot(q.x-c.pos.x,q.z-s-c.v.z*.12);if(r<(c.touch>.2?3.2:1.2+.10*Math.min(v,9))){q.st=1;for(let k=0;k<12;k++)emit(q.x+(RND()-.5),q.y+RND()*.5,q.z+(RND()-.5),(RND()-.5)*.6,-.4-RND(),(RND()-.5)*.6,.85,.9,.98,.5,.1+RND()*.2,1.3,3,.5)}}
  // бревно: упрись и отодвинь
  if(Math.abs(s-TR.z)<11){const T_=TR,I_=6400,cs=Math.cos(c.yaw||0),sn=Math.sin(c.yaw||0),dx=Math.sin(T_.a),dz=Math.cos(T_.a);let best_=0,b_=null;for(const[x,z]of RIM){const px=c.pos.x+x*cs+z*sn,pz=c.pos.z-x*sn+z*cs,ox=px-T_.x,oz=pz-T_.z,t=clamp(ox*dx+oz*dz,0,T_.len),ex=T_.x+dx*t-px,ez=T_.z+dz*t-pz,l=Math.hypot(ex,ez),q=T_.r+.05-l;if(q>best_){best_=q;b_=[px,pz,ex/(l||1),ez/(l||1),t]}}
    if(b_&&c.pos.y<height(T_.x+dx*b_[4],T_.z+dz*b_[4])+1.15){const[px,pz,nx,nz,t]=b_,arm=(dz*nx-dx*nz)*t,vn=(c.v.x+c.w.y*(pz-c.pos.z))*nx+(c.v.z-c.w.y*(px-c.pos.x))*nz-T_.w*arm;c.touch=.3;if(vn>0){const J=impulse(px,pz,nx,nz,vn,arm*arm/I_,0,'post');T_.w+=J*arm/I_;if(vn>1.2){sfx('bump',.6);cloud(px,c.pos.y-.2,pz,18,2,1.6,.3);once('push',()=>say('Подвинул бревно','Лесник искал его с осени',2.2))}}const k=Math.min(.10,best_*.5);c.pos.x-=nx*k;c.pos.z-=nz*k}}
  if(TR.w){TR.w-=Math.sign(TR.w)*Math.min(Math.abs(TR.w),.28*dt);TR.w*=Math.exp(-dt*1.5);const a=clamp(TR.a+TR.w*dt,TR.a0-.35,TR.a0+1.64);if(a!==TR.a+TR.w*dt)TR.w=0;TR.a=a;logP();shd+=Math.abs(TR.w)*dt;if(shd>.03){shd=0;const e=TR.len*(.6+.4*RND());emit(TR.x+Math.sin(a)*e,logM.position.y,TR.z+Math.cos(a)*e,(RND()-.5)*2,1+RND(),(RND()-.5)*2,.85,.9,.98,.5,.25,1,2,1)}}
  // мостик: каждое бревно под колесом проседает и стучит
  const b=TRL.BR;if(s>b.a-2&&s<b.b+2&&p===R.log)for(const w of c.wheels){if(!w.on)continue;const i=Math.floor((w.P.z-b.a)/.36);if(i<0||i>=DL.length||Math.abs(w.P.x-cx(w.P.z)-p.c(w.P.z))>b.w)continue;const q=DL[i];if(w.bi!==i){w.bi=i;q.v-=.55+.08*Math.min(v,9);if(A&&bt<=0){bt=.055;A.thump(105+40*hash(i,6),.17,.09)}once('br',()=>say('Мостик','Держится на честном слове лесника',2.2))}}bt-=dt;
  // тонкий лёд: трещит, через миг проваливается
  if(p===R.low)for(let i=0;i<TRL.ICE.length;i++){const q=TRL.ICE[i];if(q.t||Math.abs(q.s-s)>4)continue;for(const w of c.wheels)if(w.on&&Math.hypot(w.P.x-cx(q.s)-q.u,w.P.z-q.s)<q.r*.8){q.t=.001;sfx('glass',.25);if(A)A.thump(420,.24,.35);once('ice',()=>DEMO.on?sneg('Дедушка, оно хрустит!',2):say('Лёд хрустит','Это он здоровается',2));break}}
  // прыжок с верхней дороги
  {let n=0;for(const w of c.wheels)if(w.on)n++;if(p===R.upper&&s>4554&&s<4592&&!n){flyT+=dt;T.air=flyT;c.w.x*=Math.exp(-dt*2.4);c.w.z*=Math.exp(-dt*2.4)}else if(flyT>0&&n>1){if(flyT>.32){sfx('bump',.8);cloud(c.pos.x,c.pos.y-.3,c.pos.z,60,4.5,4,.5);once('leap',()=>{gift(.5);say('Красиво прилетел','Лесник поставил шесть из десяти',2.4)})}flyT=T.air=0}}
  if(p===R.low&&s>4470&&d<2)once('low',()=>{gift(.35);if(msgT<=0)say('Проскочил','Лёд обиделся, но выдержал',2.2)});
  if(p===R.laz&&s>4527)once('laz',()=>{gift(.35);if(msgT<=0)say('Пролез','Зеркала на месте, шишки в комплекте',2.2)});
  if(p===R.main&&s>4699&&s<4712&&v>5)once('lob',()=>gift(.35));
  if(sec.on&&Math.hypot(sec.x-c.pos.x,sec.z-s)<3.8){sec.on=0;sec.m.visible=false;sec.l.off=true;c.hp=100;mend();hpUI();gift(1);sfx('jingle',1);for(let i=0;i<50;i++)emit(sec.x,sec.y+.6+RND(),sec.z,(RND()-.5)*5,2+RND()*4,(RND()-.5)*5,1+RND()*1.6,.7+RND(),.3+RND(),.9,.05+RND()*.08,1.4,i%3?5:1.2,0);say('Заначка лесника','Изолента, термос и полный бак дури',3)}};
const gift=k=>{sfx('chimes',.5);if(window.NITRO&&NITRO.add)NITRO.add(k)};
Object.assign(F_,{SG,Y,CAP,TR,DL});Object.defineProperty(F_,'sec',{get:()=>sec});return F_})();

// --- полёт с моста
// камера обходит машину по дуге: туда за секунду, обратно за корму так же; в спокойном режиме прямой стык
const CV={t:9,back:0,raw:0,in:0,f:60,p:new V3(),q:new THREE.Quaternion(),c:new V3(),r:new THREE.Quaternion()};
const keep_=()=>{CV.p.copy(cam.position).sub(car.pos);CV.q.copy(cam.quaternion);CV.f=cam.fov};
const arc_=(b,k,up=0)=>{const p=car.pos,a0=Math.atan2(CV.p.x,CV.p.z),x=b.x-p.x,z=b.z-p.z,d=Math.atan2(x,z)-a0,a=a0+Math.atan2(Math.sin(d),Math.cos(d))*k,r=lerp(Math.hypot(CV.p.x,CV.p.z),Math.hypot(x,z),up?k*k*k:k)/* над настилом близко и выше перил, наружу только за краем */,X_=p.x+Math.sin(a)*r,Z_=p.z+Math.cos(a)*r;cam.position.set(X_,k<1?Math.max(p.y+lerp(CV.p.y,b.y-p.y,up?sst(.5,1,k):k)+up*Math.sin(k*Math.PI),height(X_,Z_)+.6*Math.sin(k*Math.PI)):b.y,Z_)};
function takeoff(){keep_();CV.t=calm?9:0;CV.back=0;const c=car,s=c.pos.z,v=Math.hypot(c.v.x,c.v.z),y=roadYaw(TRE+6),u=ps_u();T.st=1;T.t=0;T.jumped++;TRL.deck=false;after=0;if(c.hp<14){c.hp=14;hpUI()}vh=clamp(v,8.5,24);const lat=clamp(-u*.35,-1.4,1.4);
  c.v.set(Math.sin(y)*vh+Math.cos(y)*lat,1.5,Math.cos(y)*vh-Math.sin(y)*lat);c.w.multiplyScalar(.12);yaw=pitch=0;
  const z=TRE+clamp(vh*1.05,11,23),sd=u>0?-1:1;camP.set(cx(z)+sd*8.6,0,z);camP.y=base(z,sd*8.6)+1.35;camL.copy(c.pos);sfx('clunk',.8);sfx('whistle',.25);if(DRF.sk)DRF.sk=0;
  if(DEMO.on)sneg(pick(['Дедушка! Мост кончи-и-ился!','А говорили, до Нового года успеют!']),2.4);else say('Мост кончился','Дорога тоже',2.2);if(window.NITRO&&NITRO.add)NITRO.add(.4)}
function flight(dt){const c=car;T.t+=dt;T.air=T.t;const g=height(c.pos.x,c.pos.z),h=c.pos.y-g;X.set(1,0,0).applyQuaternion(c.q);F.set(0,0,1).applyQuaternion(c.q);
  // в воздухе ровняем крен и курс: приземляемся на четыре колеса
  const pt_=Math.asin(clamp(F.y,-1,1)),want=h>2.5?-.13:-.02,e=1-Math.exp(-dt*7),y=Math.atan2(F.x,F.z),dy=Math.atan2(Math.sin(TRL.yaw(c.pos.z)-y),Math.cos(TRL.yaw(c.pos.z)-y));c.w.addScaledVector(X,(clamp((pt_-want)*3.2,-1.6,1.6)-c.w.dot(X))*e);c.w.addScaledVector(F,(clamp(-X.y*4,-2,2)-c.w.dot(F))*e);c.w.y+=(clamp(dy*2.4,-1.6,1.6)-c.w.y)*e;
  soft(dt,h);let on=0;for(const w of c.wheels)if(w.on)on++;
  fl.off=false;fl.i=1.5+1.7*sst(2,7,h);fl.x=lerp(c.pos.x,camP.x,.45);fl.y=c.pos.y+1.6;fl.z=lerp(c.pos.z,camP.z,.45);
  if(T.t>.35&&(on>1||c.belly>0)||T.t>4)landed()}
// глубокий снег берёт удар на себя
function soft(dt,h){const c=car;if(h<1.7&&c.v.y<-2.4)c.v.y+=(-2.4-c.v.y)*(1-Math.exp(-dt*16))}
// вмятина: отброшенный снег ложится валиками вокруг места посадки
let crP=new V3(),crT=1;function crater(p,g=1){const e=TRL.yaw(p.z);for(let i=0;i<6;i++){const a=i%2?1:-1,f=[-1.9,.4,2.9][i>>1],x=p.x+Math.cos(e)*a*2.3+Math.sin(e)*f,z=p.z-Math.sin(e)*a*2.3+Math.cos(e)*f;setI(heaps,H.length+i,x,height(x,z)-.05,z,0,e+Math.PI/2+a*.25,0,[1.05,1.35,1.15][i>>1]*(.9+.2*hash(i,3))*g)}}
function landed(){const c=car,p=c.pos;T.st=2;T.air=0;after=.55;best=p.z;idle=0;c.v.x*=.74;c.v.z*=.74;const y=height(p.x,p.z)+.15;crP.copy(p);crT=0;cloud(p.x,y,p.z,120,6,6,.75);cloud(p.x,y,p.z+1.6,50,3,3,.42);sfx('bump',1);if(A)A.thump(70,.5,.35);if(!calm)shake=Math.min(.24,shake+.2);damage(3);music(true)}
const shot=dt=>{if(CV.in||state!=='play'&&state!=='pause')return false;if(!(T.st===1||after>0)){if(!(CV.back>0))return false;CV.back-=CV.raw;const k=sst(0,1,1-CV.back/.8);CV.in=1;camera_(dt);CV.in=0;const g=cam.fov;CV.c.copy(cam.position);CV.r.copy(cam.quaternion);arc_(CV.c,k);cam.up.set(0,1,0);A_.copy(car.pos);A_.y+=.7;cam.lookAt(A_);cam.quaternion.slerp(CV.r,sst(.35,1,k));cam.fov=lerp(CV.f,g,k);cam.updateProjectionMatrix();return true}const c=car,d=camP.distanceTo(c.pos),a=innerWidth/innerHeight;camL.lerp(c.pos,1-Math.exp(-dt*16));camL.y=Math.max(camL.y,camP.y-.4);cam.position.copy(camP);if(!calm&&shake>.004){cam.position.y+=(RND()-.5)*shake*.7}shake*=Math.exp(-dt*7);cam.up.set(0,1,0);A_.copy(camL);if(innerHeight<520)A_.y+=d*.17;cam.lookAt(A_);
  cam.fov=clamp(2*Math.atan(Math.max(3.4/d,4.4/d/a))*57.3,26,a<1?80:66);if(CV.t<.95){CV.t+=CV.raw;const k=sst(0,1,CV.t/.95);CV.c.copy(cam.position);arc_(CV.c,k,1.1);cam.lookAt(A_);CV.r.copy(cam.quaternion);cam.quaternion.copy(CV.q).slerp(CV.r,sst(0,.4,k));cam.fov=lerp(CV.f,cam.fov,k)}cam.updateProjectionMatrix();camA=null;return true};
// рваное время: миг над обрывом, быстрое падение, миг перед снегом
const slow=dt=>{CV.raw=state==='play'?dt:0;if(state!=='play'||!(T.st===1||after>0)){sk=1;return 1}let w=1;if(after>0){after-=dt;w=.4}else{const h=car.pos.y-height(car.pos.x,car.pos.z);w=calm?.7:T.t<.30?.20:h>2.6?.8:.26}sk+=(w-sk)*Math.min(1,dt*(w<sk?14:9));if(after<=0&&T.st!==1){sk=1;camA=null;dragT=9;if(!calm){keep_();CV.back=.8}}return sk};

// --- тропа
const along=(o,s,p=R.main)=>{const y=TRL.yawP(p,s);return o.set(Math.sin(y),0,Math.cos(y))};
function trail(dt){const c=car,s=c.pos.z,u=ps_u(),L=TRL.land(s),{p,d}=TRL.near(s,u),v=Math.hypot(c.v.x,c.v.z),eq=c.low||c.lock,gr=c.wheels.some(w=>w.on);T.p=p;T.d=d;
  // вязкий снег: целина, посадочный сугроб, а на подъёме ещё и рыхлый наст. Блокировка и пониженная гребут лучше. В лесу всё это делает настоящий снег (snow.js), формула осталась только под мостом
  if((!window.SNOW||s<=TRE)&&gr&&v>.05){const deep=clamp(.55*sst(2.8,5.2,Math.abs(u-TRL.c(s)))+.5*L,0,1);let q=(.5+.10*v)*deep+Math.max(0,v-10.5)*(.85+.8*L);if(T.push>0)q=0;const k=Math.max(0,1-q*(eq?.6:1)*dt/v);c.v.x*=k;c.v.z*=k}
  // край леса: склон под снегом. На самом верху машина вязнет, назад её никто не толкает: сдал и выехал
  {const o=TRL.out(s,u);if(o.d>2.2&&c.pos.y<height(c.pos.x,s)+2){const w=c.v.x*o.x+c.v.z*o.z;if(w>0){const k=w*(1-Math.exp(-dt*(1.5+7*(o.d-2.2))));c.v.x-=o.x*k;c.v.z-=o.z*k}}}
  // уехал на склон или едешь мимо поворота с ручья: сказать, с какой стороны дорога. Руль и камеру не трогаем
  {const sr=p===R.serp&&s>4654&&s<4690,bd=sr||p===R.low&&s>4447&&s<4482,nk=sr?'nas':'nal',o=TRL.out(s,u).d,a=Math.min(s+(bd?12:9),p.b),w=Math.atan2(cx(a)+TRL.side(p,a,0)-c.pos.x,a-s)-(c.yaw||0),q=Math.atan2(Math.sin(w),Math.cos(w)),far=o>.3&&Math.abs(q)>.2||bd&&(d<-3.4&&q>.12||q>.27&&d<-.8);T.lost=far;offT=far?offT+dt:0;offW-=dt;if(offT>(bd?.12:.5)&&offW<=0&&(msgT<=0||bd&&!told[nk])){offW=8;if(bd)told[nk]=1;say(Math.abs(q)>2.4?'Развернись':q>0?'Налево':'Направо',v<1.5&&c.thr>.4?'Сдай назад, потом держись огоньков':'Держись огоньков',2.4)}}
  if(p===R.low&&s>4434&&s<4446&&msgT<=0&&!VOX_.busy)once('pov',()=>say('Ручей уходит влево','Держись огоньков',2.4));
  FORK.step(dt,p,d,v);
  // кучи
  for(let i=0;i<H.length;i++){const h=H[i];if(!h.on||Math.abs(h.z-s)>4)continue;X.set(h.x,c.pos.y,h.z).sub(c.pos).applyQuaternion(Q.copy(c.q).conjugate());if(Math.abs(X.x)<.7+h.k*1.05&&Math.abs(X.z)<1.8+h.k*.8&&c.pos.y-.55<h.y+h.k*.7){h.on=0;heapI(i);T.heaps=(T.heaps||0)+1;cloud(h.x,h.y+.7,h.z,window.SNOW?14:45,3.4,3.6,.5);window.SNOW&&SNOW.burst(h.x,h.y+.35*h.k,h.z,70*h.k|0,v);const e=v>4?.9:.97;c.v.x*=e;c.v.z*=e;c.v.y+=.25;sfx('bump',.3);if(window.NITRO&&NITRO.add)NITRO.add(.06)}}
  for(let i=0;i<K.length;i++){const q=K[i];if(q.on){if(Math.abs(q.z-s)>3)continue;X.set(q.x,c.pos.y,q.z).sub(c.pos).applyQuaternion(Q.copy(c.q).conjugate());if(Math.abs(X.x)<.88&&Math.abs(X.z)<1.9){q.on=0;q.dx=Math.atan2(c.v.x,c.v.z);postI(i);sfx('clunk',.35)}}else if(q.t<.45){q.t+=dt;postI(i)}}
  for(let i=0;i<VH.length;i++){const q=VH[i];if(q.on){if(Math.abs(q.z-s)>3)continue;X.set(q.x,c.pos.y,q.z).sub(c.pos).applyQuaternion(Q.copy(c.q).conjugate());const hit=Math.abs(X.x)<.86&&Math.abs(X.z)<1.9;if(hit||X.z<-1.9&&Math.abs(X.x)<1.9&&v>.5){/* соседнюю валит отвалом, иначе она встаёт перед камерой */q.on=0;q.dx=Math.atan2(c.v.x,c.v.z);vehI(i);if(hit)sfx('clunk',.25)}}else if(q.t<.4){q.t+=dt;vehI(i)}}
  // брод: брызги и треск льда
  if(Math.abs(s-TRL.FORD)<5.5&&v>1){for(const w of c.wheels)if(w.on&&w.P.y<T.wy-.05&&RND()<dt*70)for(let i=0;i<2;i++)emit(w.P.x+(RND()-.5)*.3,T.wy+.05,w.P.z,(RND()-.5)*3.6+c.v.x*.3,1.4+RND()*2.6,(RND()-.5)*2+c.v.z*.4,.75,.95,1.15,.7,.05+RND()*.10,.9,9.8,.15);if(!splash){splash=1;sfx('glass',.35);if(A)A.thump(420,.22,.4);once('ford',()=>sneg('Лёд треснул. Он первый начал',2.4))}}else splash=0;
  // подсказки, по одной
  if((msgT<=0||!window.MSG||MSG.free)&&!c.low&&v>1&&(told.nd|0)<3){/* большой сугроб впереди, а передача повышенная: сказать заранее, пока есть время переключить */const q=p.X.find(q=>q[2]>.6&&q[0]-s>3&&q[0]-s<(msgT>0?18:26));if(q&&told.ns!==q[0]){told.ns=q[0];told.nd=(told.nd|0)+1;say('Сугроб впереди',TC()?'Включи пониженную':'Включи пониженную, клавиша Q',2.4)}}
  if(msgT<=0&&!VOX_.busy&&s>4362&&!told.veh&&p.X.some(q=>q[0]-s>4&&q[0]-s<20))once('veh',()=>say('Вехи','Красные: сугроб. Зелёные: лазейка',2.6));
  if(msgT<=0){if(s>4344&&s<4400)once('hi',()=>DEMO.on?sneg('Мягко сели. Держись фонариков, они знают дорогу',3.2):say('Лесная тропа','Держись фонарей',2.8));else if(p===R.main&&s>4440&&s<4452)once('log',()=>say('Брёвна','Потихоньку, по одному',2));else if(s>4596&&s<4620)once('hut',()=>say('Лесник','Говорит, мост видел. По телевизору',2.8))}
  if(s>4626&&s<4668)once('up',()=>say('Подъём',TC()?'Прямо с разгона, направо в обход':'Прямо с разгона или Q, направо в обход',3.4));
  if(c.hp<34){c.hp=Math.min(100,c.hp+30);mend();hpUI();say('Изолента и мороз','Держат лучше завода',2.2)}// в лесу машину не добивает
  if(s>4708)once('top',()=>{c.hp<100&&hpUI();sfx('jingle',.7);if(DEMO.on)sneg('Выбрались! Дедушка, мы почти доехали',2.8);else say('Выбрались','Асфальта почти не жалко',2.4)});
  // застряли: подсказка, потом помощь
  {if(T.st===2&&!anc)anc=c.pos.clone();const m=anc?Math.hypot(c.pos.x-anc.x,c.pos.z-anc.z):0;if(m>2.6){anc.copy(c.pos);idle=0;if(s>(T.fs||0)+22)T.fails=0}best=s>best||s<best-6?s:best}const tr=c.thr>.4||c.brk>.4&&v<2;if(tr&&v<8)idle+=dt;if(idle>4.5&&T.push<=0){idle=0;if(!(window.OFFR&&OFFR.wait()))fail()}
  if(T.push>0){T.push-=dt;along(X,s,p);X.x-=clamp(d,-3,3)*.06;const w=c.v.x*X.x+c.v.z*X.z;if(w<9.5){c.v.addScaledVector(X,Math.min(13*dt,9.5-w))}if(RND()<dt*60)emit(c.pos.x-X.x*2.6+(RND()-.5)*2,c.pos.y+RND(),c.pos.z-X.z*2.6,X.x*9,1+RND()*2,X.z*9,1.4,1.6,1.9,.6,.3,.8,1,.9)}
  tune(dt)}
function fail(){T.fails++;T.fs=best;if(T.fails<2){const up=car.pos.z>4655&&car.pos.z<4704&&T.p===R.main;say(up?'Не хватило разгона':'Завяз',up?(TC()?'Сдай назад, включи пониженную и блокировку':'Сдай назад. Q и E помогут'):'Сдай назад и ещё раз',3);return}help()}
// точка возврата: последняя пройденная на этой дороге, а в самом её начале на просеке
const cp=(s,p=TRL.near(s,ps_u()).p)=>{let q=null;for(const x of CP[p.id])if(x<=s-1)q=x;if(q)return[q,p];q=CP.main[0];for(const x of CP.main)if(x<=s-1)q=x;return[q,R.main]};
function help(){T.fails=0;const c=car,s=c.pos.z,{p,d}=TRL.near(s,ps_u());let gone=0;if(Math.abs(best-(T.hs||-99))<18){if(++T.hn>2){let q=CP[p.id].find(x=>x>best+4),o=p;if(!q){o=R.main;q=CP.main.find(x=>x>best+4)}if(q){put_([q,o]);best=q;gone=1}T.hn=0}}else T.hn=1;T.hs=best;const y=TRL.yawP(p,s),e=Math.atan2(Math.sin(c.yaw-y),Math.cos(c.yaw-y));if(!gone&&(Math.abs(e)>.9||c.touch>0||Math.abs(d)>TRL.hw(p,s)+1.8||TRL.out(s,ps_u()).d>.1||p===R.low&&d<-3.4&&s>4456&&s<4484))put_(cp(s,p));T.push=s>4640&&s<4706?3.4:2;sfx('chimes',.6);cloud(c.pos.x,c.pos.y,c.pos.z-2,40,3,2.5,.4);if(NY.on){NY.cheer(2.5);say('Дед Мороз','Подтолкнул одним пальцем',2.4);RADIO.say('Раз, два, взяли!','moroz')}else say('Кто-то подтолкнул','Оглянулся, а там одни ели',2.4)}
function put_([s,p]){window.FLIP&&FLIP.clear();TRL.deck=false;placeCar(s,p.c(s));car.yaw=TRL.yawP(p,s);car.q.setFromAxisAngle(A_.set(0,1,0),car.yaw);
 // placeCar ниже −9 м не опускается и ронял машину с высоты: в овраге ставим сами
 let h=-99;for(const w of car.wheels){A_.set(w.x,0,w.z).applyQuaternion(car.q);h=Math.max(h,height(car.pos.x+A_.x,s+A_.z))}car.pos.y=h+WR-DROOP-.08;camA=null;stuckT=0;idle=0;anc=null}
const back_=()=>{placeCar(TRA-14,-1.9);camA=null;stuckT=0;idle=wait=0};
// клавиша R на этом участке: с настила к началу моста, из оврага на тропу
T.respawn=()=>{const s=car.pos.z;if(dead||s<=TRA+1||s>=TRB-2)return false;if(T.st===1)return true;if(s<TRE&&(TRL.deck||car.pos.y>TRL.top(s,0)-3)){back_();say('Снова у моста','Он не вырос',1.6);return true}
  T.st=2;put_(cp(s));music(true);damage(1);T.fs=s;if(++T.fails>=2){T.fails=0;help()}else say('Снова на дороге','Ну как на дороге',1.4);return true};

// --- мост: предупреждения, козлы, ожидание на краю
function bridge_(dt){const c=car,s=c.pos.z,v=c.speed;
  // застрял в ёлках рядом с мостом: возвращаем на дорогу
  if(s>TRA-70&&Math.abs(ps_u())>7&&v<2&&(c.thr>.4||c.brk>.4)&&c.pos.y>TRL.top(Math.max(s,TRA),0)-3){sideT+=dt;if(sideT>5){sideT=0;back_();sfx('chimes',.5);say(NY.on?'Дед Мороз':'Кто-то помог','Вынул из ёлок и поставил на дорогу',2.6)}}else sideT=Math.max(0,sideT-dt);
  const tv=STORY._.vm==='win';/* в телефоне говорят: не перебиваем */if(!DEMO.on/* в демке хватает новостей и вопроса */&&s>4096&&s<4200&&msgT<=0&&!tv)once('w1',()=>say('Впереди мост','Почти достроили',2.6));
  if(DEMO.on&&DEMO.st===3&&s>PZ1+6&&s<4048&&Math.abs(ps_u())<14&&!tv)once('w0',()=>sneg('Дальше мост. Дедушка говорит, почти достроили',3.2));
  if(s>4196&&s<4246&&!tv)once('w2',()=>DEMO.on?sneg('А почему там дальше ничего нет?',2.2):say('Мост','Продолжение в следующем году',2.4));
  if(s>4276&&s<4288&&c.v.z>0)for(let i=0;i<B.length;i++){const b=B[i];if(b.v)continue;X.set(cx(b.s)+b.u,0,b.s).sub(c.pos);if(X.z<2.6&&X.z>-2.2&&Math.abs(X.x)<1.9){b.v=new V3(c.v.x*.9+(RND()-.5)*5,2.5+RND()*4,c.v.z*(1+.4*RND())+1);b.p=new V3(cx(b.s)+b.u,TRL.top(b.s,b.u)+b.y,b.s);b.rx=0;b.ry=roadYaw(b.s);b.w=6+RND()*8;sfx('clunk',.8);blink.off=true;for(let k=0;k<4;k++)emit(b.p.x,b.p.y,b.p.z,(RND()-.5)*5,2+RND()*2,v*.6,.5,.3,.15,1,.05,1.2)}}
  // постоял на краю: мост не железный, хотя местами железный
  if(TRL.deck&&s>TRA+6&&s<TRE){if(v<2.2)wait+=dt;else wait=Math.max(0,wait-dt*.5);if(wait>4)once('cr',()=>{say('Мост заскрипел','Стоять на нём дольше, чем строить, нельзя',2.6);sfx('clunk',1)});if(wait>6.2){const y=roadYaw(s),x=Math.sin(y),z=Math.cos(y),w=c.v.x*x+c.v.z*z;if(w<7){const k=(w<0?16:12)*dt;c.v.x+=x*k;c.v.z+=z*k}crk-=dt;if(crk<0){crk=.35+HRUST.J()*.6;sfx('bump',.3+HRUST.J()*.3);if(!calm)shake=Math.min(.09,shake+.05)}}}else if(s<TRA)wait=0}
function stepPlanks(dt){for(let i=0;i<B.length;i++){const b=B[i];if(!b.v||b.done)continue;b.v.y-=9.8*dt;b.p.addScaledVector(b.v,dt);b.rx+=b.w*dt;b.rz+=b.w*.6*dt;const y=height(b.p.x,b.p.z)+.08;if(b.p.y<y){b.p.y=y;b.v.set(b.v.x*.4,0,b.v.z*.4);b.w=0;b.rx=Math.PI/2;if(b.v.length()<.5)b.done=1}plankI(i)}}

// праздник на площади кончился: в новогоднем выпуске зовут дальше
T.go=()=>{if(!NY.on||car.pos.z>PZ1+80)return false;T.called=1;nagT=9;NY.fire(7);NY.cheer(4);sfx('chimes',1);say('Праздник переехал','Езжай на Деда, он за мостом',3.4);RADIO.say('А теперь ко мне! Через мост!','moroz');if(window.NITRO&&NITRO.add)NITRO.add(1);return true};
function plaza_(dt){const c=car,s=c.pos.z;if(T.called&&s<PZ1+20){nagT-=dt;if(nagT<0&&msgT<=0){nagT=12;say('Дед за мостом',window.DVOR&&DVOR.on?'Сначала на площадь, потом прямо':'Держи прямо по дороге',2.6)}}
  // пассажирка не остаётся на площади
  const d=DEMO.on&&DEMO._.ded;if(d&&DEMO.st===3&&!FINAL.on&&!PARTY.on&&s>PZ1+12&&d.parent!==car.g){car.g.add(d);RIDE.reset();RIDE.b=3;RIDE.o=1;d.visible=true;DEMO.sack.visible=true;sfx('jingle',.8);cloud(c.pos.x,c.pos.y,c.pos.z,24,2.5,2.5,.3);if(msgT<=0)say('Снегурочка','Догнала и запрыгнула. Без неё не считается',2.4)}}
// куда повернуть к мосту: стрелкой, камеру не трогаем
const way_=()=>{const c=car,z=Math.max(PZ1+14,c.pos.z+26),a=Math.atan2(cx(z)-c.pos.x,z-c.pos.z)-c.yaw,q=Math.atan2(Math.sin(a),Math.cos(a));return Math.abs(q)>2.3?'Развернись, к мосту':q>.45?'◀ К мосту':q<-.45?'К мосту ▶':'Прямо, к мосту'};
// строка у верхнего края: сколько до трассы
function hud_(s){if(!DEMO.on||DEMO.st!==3||PARTY.on||FINAL.on||dps.st==='chase')return;const e=$('party').children[1],t=T.st===2?'До трассы: '+Math.max(0,Math.round((TRB-s)/5)*5)+' м':T.st===1?'Летим':s>TRB-9?'К границе области':T.called||s>PZ1?way_():'';if(t&&e.textContent!==t)e.textContent=t}

T.step=(dt,play)=>{const c=car,s=c.pos.z,near=s>TRA-340&&s<TRB+140;G.visible=near||state==='menu';if(near)FORK.live(dt,s);
  // попутные и встречные через лес не ездят
  if(T.st===1||T.st===2)for(const t of traffic.slice())if(!t.keep&&!t.park&&t.z>TRE&&t.z<TRB)take(t);
  GN.visible=NY.on;TRL.deck=s<TRE&&T.st!==1&&(s<TRA+.5||c.pos.y>TRL.top(s,0)-.25&&Math.abs(ps_u())<7);if(!near){if(T.st&&s<TRA-60){T.st=0;music(false)}if(play)plaza_(dt);if(play)hud_(s);return}
  const nt=WX.nt;bulbs.visible=nt>.15;{const u=bulbs.material.uniforms;u.nt.value=nt;u.H.value=pt.mesh.material.uniforms.H.value;u.fd.value=sc.fog.density}
  blink.i=(U.t.value%1.1)<.55?3:.25;if(T.st!==1&&!(after>0))fl.off=true;
  // плиты под мостом мешают только внизу
  const low=c.pos.y<TRL.top(clamp(s,TRA,TRE),0)-3.6&&T.st!==1;for(const r of rub)r.x=low?r.X:1e6;
  if(Math.abs(s-fire.z)<150){if(RND()<dt*18)emit(fire.x+(RND()-.5)*.3,fire.y-.2,fire.z+(RND()-.5)*.3,(RND()-.5)*.4,1.2+RND(),(RND()-.5)*.4,3.2,1.1,.22,.5,.22,.6,-1,.2);if(RND()<dt*5)emit(T.hut.x,T.hut.y,T.hut.z,.3,.8,0,.35,.36,.4,.22,.4,3.2,-.25,.7)}
  if(crT<1){crT=Math.min(1,crT+dt*7);crater(crP,1-(1-crT)**2)}stepPlanks(dt);if(!play)return;if(!dead){plaza_(dt);
  if(T.st===0||T.st===3&&s<TRB-30){if(s<TRE+.1)bridge_(dt);if(s>TRE-.15){if(TRL.deck||c.pos.y>TRL.top(TRE,0)-.6)takeoff();else{T.st=2;best=s;music(true);say('Объехал мост','По склону тоже дорога, только вниз',2.6)}}else if(s>TRA+1&&!TRL.deck)trail(dt)}
  if(T.st===1)flight(dt);else if(T.st===2){if(s<TRA+4)T.st=0,music(false);else{trail(dt);if(s>TRB-6){T.st=3;music(false);const e=roadYaw(s);c.low&&once('q',()=>say('Снова дорога','Пониженную можно выключить',2.6))}}}}
  hud_(s)};

// --- финал у границы: музыка и слова, которые раньше звучали на площади
let fin=0;function finale_(){if(NY.fin&&!fin){fin=1;if(window.MUZ)MUZ.end();if(PARTY.st!==2){if(RADIO.finale&&!(window.MUZ&&MUZ.has('end')))RADIO.finale(true)}}else if(!NY.fin)fin=0}
T.rows=()=>[];T.build=build;T.reset=P_reset;
let ndW=-1;function ndS(dt){const c=car.pos,w=U.snow.value>.3?1:0;if(w!==ndW){ndW=w;ndm.visible=!!w}for(const o of ND){if(o.t&&c.z>o.a&&c.z<o.b&&Math.abs(c.x-cx(c.z)-o.p.c(c.z))<o.w)o.t=0;if(!o.t&&o.k>0){o.k=Math.max(0,o.k-dt*1.8);ndA(o)}}}
// не выехать самому: газ или задний ход жмут, а Кочка топчется на месте, или долго кружит в целине мимо дороги. Где бы ни было, говорим про R
let zT=0,zO=0,zA=99,zN=0,zx=0,zz=0,zW=0,wx=0,wz=0;T.rh=0;
function out_(dt,play){const c=car,s=c.pos.z,v=Math.hypot(c.v.x,c.v.z);zN-=dt;T.rh=Math.max(0,T.rh-dt);if(!play||dead||INTRO.on||EPIC.auto||NOTES.on||TEACH.on||STORY._.sc||DEMO.on&&DEMO.st<1||window.CLASH&&CLASH.on||window.PIT&&PIT.on||window.AZS&&AZS.on||window.POLET&&POLET.on||window.FLIP&&FLIP.st||T.st===1){zT=zO=zW=0;return}
  if(Math.hypot(c.pos.x-zx,s-zz)>2.6){zx=c.pos.x;zz=s;zT=0;T.rh=Math.min(T.rh,.6)}if(c.thr>.3||c.brk>.3&&(key.KeyS||key.ArrowDown||hold.b)){const q=OFFR.held()?0:dt;zT+=q;if(v<3)zW+=q}if(Math.hypot(c.pos.x-wx,s-wz)>9){wx=c.pos.x;wz=s;zW=0}
  const u=ps_u(),les=s>TRE&&s<TRB,sq=s>PZ0-12&&s<PZ1+8&&Math.abs(u)<PZU+3,dv=window.DVOR&&DVOR.on;let o=0,a=Math.abs(u);if(les){const q=TRL.near(s,u);a=Math.abs(q.d);o=a>TRL.hw(q.p,s)+2.4}else o=!sq&&!dv&&!poleZ(s)&&a>10;if(!o)zA=99;else if(a<zA-4){zA=a;zO=Math.max(0,zO-3)}/* сам подбирается к дороге: не спешим */zO=!o?Math.max(0,zO-dt*2):v<8?zO+dt:zO;
  const w=zT>5.5||zW>14?1:zO>9?2:0;if(!w||zN>0||msgT>0&&zT<7.5&&zO<11)return;zN=zT>5.5?9:22;hintT=Math.max(hintT,4);zO=Math.min(zO,4);zW=0;/* упёрся в пост у моста: R вернёт туда же, а ехать надо в объезд */if(window.DVB&&DVB.st==='block'&&s>3980&&s<4032&&Math.abs(u)<16){say('Мост закрыт','Сдай назад и налево, во дворы',3);return}T.rh=5;const y=window.DVOR&&DVOR.on?'полосу':'дорогу';say(w===1?'Застрял':'Дорога не здесь',TC()?`Кнопка «На ${y}» вернёт`:`Жми R, вернёт на ${y}`,3)}
// подключение без правок в game.js: шаг, сброс, камера, время и клавиша R идут через соседей
{const b=POLE.build,r=POLE.reset,p=POLE.step,h=EPIC.shot,w=TEACH.slow;POLE.build=async q=>{await b(q);window.ZAST&&await ZAST.mig();build(q);const k=act.KeyR;act.KeyR=()=>{T.respawn()||k()}};POLE.reset=q=>{r(q);if(heaps)P_reset()};POLE.step=(dt,play)=>{p(dt,play);T.step(dt,play);finale_();ndS(dt);out_(dt,play)};EPIC.shot=dt=>shot(dt)||h(dt);TEACH.slow=dt=>Math.min(w(dt),slow(dt))}
T._={H,K,B,CP,cp,put:put_,help,FORK,get best(){return best}};return T})();
