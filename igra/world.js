// Мир: шоссе с ямами, обочины, канавы, лес, поля, небо и погода.
// Координаты: s = z вдоль дороги, u = x - cx(s) поперёк. Лево по ходу = +x, своя полоса u<0.
const S0=-160,S1=5240,FIN=4900,KM=134,ALL=9100,CH=40,DS=1/3,NR=121,LANE=1.88,EDGE=5.6;
// вставка XA..XA+XL удлиняет погоню: дорога в ней идёт по той же кривой туда и обратно, поэтому дальше всё ложится как раньше
const XA=2060,XL=1200,xs=s=>s<=XA?s:s>=XA+XL?s-XL:XA+Math.sin((s-XA)/XL*2*Math.PI)*XL/(2*Math.PI);
const cx=q=>{const s=xs(q),k=sst(0,220,s);return k*(45*Math.sin(s/230)+8*Math.sin(s/85+.6))};
const cxd=s=>cx(s+.5)-cx(s-.5);
const prof=q=>{const s=xs(q);return sst(-20,220,s)*(7*Math.sin(s/330)+2.4*Math.sin(s/140+.7))};
// места: от, до, имя
const LAND=[[-160,250,'city'],[250,900,'wood'],[900,1400,'dacha'],[1400,1570,'dps'],[1570,3500,'field'],[3500,3840,'market'],[3840,4050,'street'],[4050,5240,'wood']];
// обрыв моста и лесная тропа (trial.js): дороги здесь нет, рельеф целиком считает TRL. TRE — кромка сломанного моста
const TRA=4240,TRB=4760,TRE=4292;
const land=s=>{for(const l of LAND)if(s<l[1])return l[2];return'wood'};
const near01=(s,a,b,w=14)=>sst(a-w,a+w,s)*(1-sst(b-w,b+w,s));
// улица Боковая: асфальтовая площадь PZ0..PZ1, до PZU в обе стороны
const PZ0=3886,PZ1=4014,PZU=23.5,PZC=[3918,3980],PZR=7,PZX=14;const plaza=s=>near01(s,PZ0,PZ1,6);
// где нет канавы: площадки поста, рынка, въезды
const flatK=(s,u)=>Math.max(u<0?near01(s,1405,1555):0,near01(s,3530,3810),near01(s,PZ0-4,PZ1+4,8),u<0?near01(s,615,665,8):0);
// --- объезды через поле (pole.js): накатанный коридор справа от дороги. a, b — откуда и докуда; m, n — длина съезда и возврата; c0, c1 — ось у дороги и в поле; vir — вираж: от, до, вынос
// трамплины в j: [s кромки, высота, длина захода, длина приземления]; wash — стиральная доска: от, до, размах, шаг
const PHW=8,POLES=[
 {f:1,a:262,b:725,m:70,n:70,c0:-4,c1:-24,vir:[540,632,-6],j:[[396,.55,7,17],[418,.75,8,19],[468,1.05,9.5,21],[506,1.6,12,50],[640,.85,8.5,20]],wash:[[438,456,.10,3.6]]},
 {a:1650,b:2040,m:70,n:75,c0:-4,c1:-24,vir:null,j:[[1732,.95,9,20],[1794,1.6,12,50],[1862,1.1,9.5,21],[1918,1.65,12,50],[1981,.6,7,17]],wash:[[1884,1902,.10,3.6]]}];
for(const z of POLES){const N=z.N=Math.ceil((z.b-z.a)*8)+1,C=z.C=new Float32Array(N),H=z.H=new Float32Array(N),T=z.T=new Float32Array(N),K=[];
  for(const[s,h,L,F]of z.j){const big=F>30;K.push([s-L,0,0],[s,h,1.7*h/L],[s+.8,h*.98,-.26]);big?K.push([s+3,h*.72,-.10],[s+13,h*.42,-.11],[s+34,-h*.9,-.05],[s+F,0,0]):K.push([s+3.6,h*.42,-.14],[s+F*.68,-h*.42,-.015],[s+F,0,0])}
  const q=s=>z.c0+(z.c1-z.c0)*sst(z.a,z.a+z.m,s)*(1-sst(z.b-z.n,z.b,s))+(z.vir?z.vir[2]*sst(z.vir[0],z.vir[0]+44,s)*(1-sst(z.vir[1]-44,z.vir[1],s)):0);
  for(let i=0,k=0;i<N;i++){const s=z.a+i/8;C[i]=q(s);if(z.vir)T[i]=-clamp((q(s+3)+q(s-3)-2*q(s))/9*6,-.13,.13)*near01(s,z.vir[0]-4,z.vir[1]+4,5);while(k<K.length-1&&K[k+1][0]<=s)k++;const A=K[k],B=K[k+1];
    if(B&&s>=A[0]){const d=B[0]-A[0],t=(s-A[0])/d,t2=t*t,t3=t2*t;H[i]=(2*t3-3*t2+1)*A[1]+(t3-2*t2+t)*d*A[2]+(3*t2-2*t3)*B[1]+(t3-t2)*d*B[2]}
    for(const[w0,w1,g,l]of z.wash)H[i]+=g*(1-Math.cos((s-w0)*6.2832/l))*sst(w0,w0+3,s)*(1-sst(w1-3,w1,s))}}
// --- первое поле шире: справа от коридора целина до fieldR с сугробами; fieldE — 0..1, насколько точка в целине
const DUNES=[[357,-45,.8,6,4.5],[378,-37,.85,6,4.4],[399,-47.5,1.0,6.5,4.8],[404,-34.5,.5,4.5,3],[421,-39,.95,6,4.6],[443,-49,1.05,6.5,4.8],[452,-35,.55,5,3.2],[465,-41,1.0,6,4.4],[488,-49.5,1.1,6.5,4.6],[498,-36,.6,5,3.2],[511,-42,1.0,6,4.4],[534,-50,1.1,6.5,4.4],[557,-44,1.0,6,4],[580,-50.5,1.0,6.5,3.8],[603,-43.5,.95,6,4],[622,-36,.7,5.5,3.6],[640,-42,.8,5.5,4]];
const FZ=POLES[0],fieldC=s=>FZ.C[clamp(Math.round((s-FZ.a)*8),0,FZ.N-1)],fieldR=s=>lerp(fieldC(s)-PHW,-54,sst(284,340,s)*(1-sst(612,706,s))),
 fieldE=(s,u)=>{if(u>-11||u<-60||s<=FZ.a||s>=FZ.b)return 0;const r=fieldR(s);return u<r-3?0:sst(PHW-2,PHW+3,fieldC(s)-u)*(1-sst(-1,3,r-u))};
function fieldH(s,u){if(u>-11||u<-64||s<270||s>720)return 0;const r=fieldR(s),b=r-u,w=fieldE(s,u);let h=1.25*sst(-3,1.5,b)*(1-sst(2.5,8,b))*(.8+.3*noise(s*.17,9))*near01(s,300,700,12);
  if(w>0){let d=.13*(1-Math.cos(s*.52+u*.16+1.5*noise(s*.05,u*.07)))+.10*noise(s*.5,u*.45);for(const q of DUNES){let a=s-q[0];if(a>q[3]||a<-q[3]*1.35)continue;a/=a>0?q[3]:q[3]*1.35;const e=(u-q[1]-a*1.2)/q[4],k=1-a*a-e*e;if(k>0)d+=q[2]*k*k*(1.6-.6*k)}h+=w*d}return h}
const poleZ=s=>{for(const z of POLES)if(s>z.a&&s<z.b)return z;return null},poleV=(z,A,s)=>{const f=clamp((s-z.a)*8,0,z.N-1.001),i=Math.min(z.N-2,f|0);return A[i]+(A[i+1]-A[i])*(f-i)},poleC=(z,s)=>poleV(z,z.C,s);
// 0..1: насколько точка в коридоре; у начала и конца канава засыпается за десять метров
const poleK=(s,u)=>{if(u>5||u<-46)return 0;const z=poleZ(s);if(!z)return 0;return(1-sst(PHW,PHW+2.5,Math.abs(u-poleC(z,s))))*sst(z.a,z.a+10,s)*(1-sst(z.b-10,z.b,s))};
// высота: трамплины, уклон виража и валики по краям; ближе 11 м к оси дороги ничего не добавляет
function poleH(s,u){if(u>-11||u<-46)return 0;const z=poleZ(s);if(!z)return 0;const d=u-poleC(z,s),a=Math.abs(d),e=sst(11,15,-u);if(a>PHW+6)return 0;
  return e*(poleV(z,z.H,s)*(1-sst(PHW-1.5,PHW+1.8,a))+poleV(z,z.T,s)*clamp(d,-PHW,PHW)*(1-sst(PHW,PHW+5,a))+(.62+.28*noise(s*.21,d>0?3:8))*(z.f?d<0?1-sst(284,318,s)*(1-sst(660,700,s)):1+.7*near01(s,340,655,10):1)*sst(PHW-1,PHW+1.8,a)*(1-sst(PHW+1.8,PHW+5.5,a))*sst(z.a+8,z.a+22,s)*(1-sst(z.b-22,z.b-8,s)))}
// что надо убрать с пути: коридор с запасом m, а на съездах и всё между ним и дорогой
const poleIn=(s,u,m=0)=>{if(u<-13&&s>FZ.a&&s<FZ.b&&u>fieldR(s)-m*1.6&&u<fieldC(s))return true;if(u>-6||u<-50)return false;if(m>2&&u>-17&&POLES.some(q=>s>q.a-48&&s<=q.a))return true;/* щит у съезда не загораживаем */const z=poleZ(s)||poleZ(s+8)||poleZ(s-8);if(!z)return false;const d=u-poleC(z,s);return d>-PHW-m&&(d<PHW+m+(m>1.2&&s>520&&s<612?13:0)||poleC(z,s)>-19.5)/* после большого прыжка в поворот: слева от просеки тоже пусто */};
const openK=s=>Math.max(1-sst(210,270,s),near01(s,900,1400),near01(s,1405,1555),near01(s,1570,3500,22),near01(s,3500,3840)*.7,near01(s,3855,4045));
// съезд на овощебазу перед постом: дуга вправо и дальше прямо в поле. Сюда уходит фура с мандаринами (ny.js)
const BAZA={s:1392,u:-5,R:32,A:1.3,L:150,at(d,x,z,y,o){const{R,A}=BAZA,q=Math.min(d/R,A),e=d-q*R,fx=Math.sin(y),fz=Math.cos(y),f=R*Math.sin(q)+e*Math.cos(q),r=R*(1-Math.cos(q))+e*Math.sin(q);o.x=x+fx*f-fz*r;o.z=z+fz*f+fx*r;o.a=y-q;return o},
 near(s,u,m){if(s<1385||s>1500||u>-6)return false;const o={},x=cx(s)+u;for(let d=4;d<BAZA.L;d+=4){BAZA.at(d,cx(BAZA.s)+BAZA.u,BAZA.s,roadYaw(BAZA.s),o);if((o.x-x)**2+(o.z-s)**2<m*m)return true}return false}};
// ямы: s, u, полуразмеры, глубина
const HOLES=[],HB={};
{let q=91;const r=()=>{q=(q*16807)%2147483647;return q/2147483647};
 const add=(s,u,rs,ru,d)=>{const h={s,u,rs,ru,d,id:HOLES.length,k:r()*9};HOLES.push(h);for(let b=Math.floor((s-rs-1)/8);b<=Math.floor((s+rs+1)/8);b++)(HB[b]=HB[b]||[]).push(h)};
 for(let s=130;s<4320;){const l=land(s),n=l==='dps'||l==='street'?0:1;if(n){const ln=r()<.66?-1:1,m=r()<.3?2+(r()*2|0):1;for(let i=0;i<m;i++)add(s+r()*5,ln*(LANE+(r()-.5)*2.5),.45+r()*.75,.35+r()*.5,.07+r()*.07)}
  s+=(l==='field'?26:l==='wood'?30:38)*(.5+r())}
 for(const s of[540,2080,4165])for(let i=0;i<6;i++)add(s+i*4.6+r()*2,(i%2?-1:1)*(.9+r()*2)-(i%3===0?1.6:0),.8+r()*.8,.6+r()*.5,.13+r()*.07)}
function holeAt(s,u){if(s>TRA)return 0;let d=0;for(const h of HB[Math.floor(s/8)]||[]){const a=(s-h.s)/h.rs,b=(u-h.u)/h.ru;let q=a*a+b*b;if(q>1.8)continue;q=Math.sqrt(q)*(1+.2*noise(s*2.3+h.k,u*2.6));d=Math.max(d,h.d*(1-sst(.68,1.02,q)))}return d}
// --- целина за правым валом площади (u<0): вал переезжается, за ним снежное поле до домов, дальний край загибается вверх сугробом. Левее оси и дальше площади не меняет ничего
// op: 1 там, где вал настоящий и по нему едут; 0 в углах и у гостей, там старый мягкий сугроб. PR: [середина, полуширина, высота]: низкие съезды и трамплины, между ними вал пониже
const CEL={S0:3888,S1:4012,FU:58,PR:[[3901,5.5,.09],[3911.5,3.4,.82],[3961.8,4.6,.09],[3972,3.6,.82],[3989.5,3.6,.82],[4000,5.2,.09]],GU:[3933,3955.5,-24.8,2],
 ed:s=>23-14.6*(1-sst(3879,3891,s)+sst(4009,4021,s)),
 op:s=>Math.max(sst(3891.5,3894,s)*(1-sst(3929,3931.5,s)),sst(3956.5,3959,s)*(1-sst(4006,4008.5,s))),
 H(s){let h=.46+.08*noise(s*.31,5);for(const[c,w,k]of CEL.PR)h=lerp(h,k,1-sst(w-1,w+1.6,Math.abs(s-c)));return h*CEL.op(s)},
 // сколько метров до дальнего края: минус внутри, плюс за ним; углы скруглены
 far(s,u){const R=15,a=Math.abs(s-3950)-(62-R),b=-u-(CEL.FU-R);return a>0||b>0?Math.hypot(Math.max(a,0),Math.max(b,0))-R:Math.max(a,b)-R},
 // 0..1: насколько точка в рыхлом
 k(s,u){if(u>-22||u<-74||s<3874||s>4026)return 0;return sst(1,4,-u-CEL.ed(s))*(1-sst(9,12,CEL.far(s,u)))},
 // бугры целины: гряда, через которую прыгают вдоль поля, и чаша, по которой ходят кругами
 hum(s,u){const v=-u-43;let h=.10*noise(s*.16,u*.16)+.05*noise(s*.5,u*.4);{const a=(s-3916+v*.25)/7.5,e=v/10;if(Math.abs(a)<1&&Math.abs(e)<1)h+=.95*(1-a*a)**2*(1-e*e*e*e)}
  {const d=Math.hypot(s-3973,(v-1)*1.06);if(d<20)h+=.62*Math.exp(-(((d-13)/3.1)**2))-.45*(1-sst(2,11,d))}{const a=(s-3945)/6,e=(v+3)/9;if(Math.abs(a)<1&&Math.abs(e)<1)h+=.45*(1-a*a)**2*(1-e*e)}return h},
 add(s,u){const o=-u-CEL.ed(s);if(o<-3)return 0;const q=o-1.4,f=CEL.far(s,u);let h=0;if(q<5)h=CEL.H(s)*(q<0?sst(-4.2,.15,q):1-sst(-.15,4.8,q));
  if(o>3){const w=sst(3,9,o)*(1-sst(-10,-4,f));if(w>0)h+=w*CEL.hum(s,u)}
  if(f>-6)h+=1.75*sst(-6,6,f)*(1-sst(9,17,f))*sst(0,3,o)*(.9+.2*noise(s*.2,u*.2));return h},
 deep(s,u){const o=-u-CEL.ed(s);if(o<-1)return 0;const f=CEL.far(s,u);let d=.23+.06*noise(s*.11,u*.13+3)+.03*noise(s*.4,u*.5);
  if(o<6){let p=0;for(const[c,w]of CEL.PR)p=Math.max(p,1-sst(w-.6,w+1.4,Math.abs(s-c)));d*=1-.68*p*(1-sst(2.5,6,o))}/* съезды и трамплины прикатаны */return lerp(d,.55,sst(-4,2,f))*sst(-1,2,o)*Math.max(CEL.op(s),sst(3,6,o))*(1-sst(8,11,f))}};
function base(s,u){const x=cx(s)+u,a=Math.abs(u);let h=prof(s)-Math.min(a,8)*.022+noise(s*.16,u*.35)*.016;
  if(a<EDGE+.3)h-=holeAt(s,u);
  if(a>5.2)h+=-.05*sst(5.4,6,a)+noise(s*1.3,u*1.6)*.02*sst(5.4,6,a);
  if(a>7){const f=(1-flatK(s,u))*(1-poleK(s,u))*(u<0&&s<320?1-near01(s,240,300,12):1);/* у съезда в первое поле кювета нет */h-=f*.95*sst(7.2,9.7,a)*(1-sst(10,13.2,a));h+=sst(9,12,a)*f*noise(s*.4,x*.4)*.12+sst(14+13*plaza(s),44+10*plaza(s),a)*(noise(s*.013,x*.013+5)*3.2+.4)+sst(60,200,a)*noise(s*.004+9,x*.006)*7+poleH(s,u)+fieldH(s,u)}
  if(u>23&&s>3800&&s<4080&&window.DVOR)h=DVOR.base(s,u,h);/* дворы за площадью: ровная земля, dvor.js */
  if(u<-9&&s>3868&&s<4032)h+=CEL.add(s,u);
  if(s>TRA&&s<TRB)h=TRL.ground(s,u,h);
  return h}
// снег вне леса, только зимой (сам слой живёт в snow.js): base это его верх, твёрдая земля ниже на deep(). На асфальте, площадках и у площади его нет
const SNO={
 // где вдоль дороги лежит: без стены дома, битвы и нот (они только в демке), без площади, моста и финала
 zone:s=>Math.max(near01(s,48,2190,8),near01(s,2500,DEMO.on?2625:3780,8),near01(s,4116,4200,6),near01(s,4792,4846,6)),
 // отступ от накатанного съезда на овощебазу
 baza(s,u){if(s<1386||s>1530||u>-5||u<-125)return 99;const y=roadYaw(BAZA.s),a=cx(s)+u-cx(BAZA.s)-BAZA.u,b=s-BAZA.s,f=a*Math.sin(y)+b*Math.cos(y),r=b*Math.sin(y)-a*Math.cos(y),R=BAZA.R,g=Math.atan2(f,R-r);if(g>=0&&g<=BAZA.A)return Math.abs(Math.hypot(f,R-r)-R);if(g<0)return 99;const e=f*Math.cos(BAZA.A)+(r-R)*Math.sin(BAZA.A);return e<0||e>BAZA.L?99:Math.abs(f*Math.sin(BAZA.A)-(r-R)*Math.cos(BAZA.A)-R)},
 // глубина рыхлого, м: от кромки дороги до 25–40 см в кювете, коридор поля укатан, целина 35–70, на сугробах до метра
 deep(s,u){if(u>23)return s>3800&&s<4080&&window.DVOR?DVOR.deep(s,u):SNO.deep0(s,u);return SNO.deep0(s,u)},
 deep0(s,u){const a=Math.abs(u);if(u<-19&&s>3868&&s<4032)return CEL.deep(s,u);if(a<5.9||a>66)return 0;const z=SNO.zone(s)*(1-sst(58,65,a));if(z<=0)return 0;
  let d=.05*sst(5.9,6.5,a)+.07*sst(6.4,7.6,a)+.20*sst(7.5,9.4,a)+(.05*noise(s*.21,u*.33)+.06*noise(s*.07,u*.1+9))*sst(7,10,a)+.05*sst(13,17,a);d*=1-.8*flatK(s,u)*(1-sst(17,23,a));
  if(u<0){const q=poleZ(s);if(q){const e=q.f?fieldE(s,u):0,k=poleK(s,u);if(k>0){let c=.12+.03*noise(s*.13,u*.35+2);for(const j of q.j)c*=1-.5*sst(j[0]-j[2]-3,j[0]-j[2]+1,s)*(1-sst(j[0]+.2,j[0]+1.2,s));d=lerp(d,c*sst(5.9,7.5,a),k)}if(e>0)d=lerp(d,.47+.13*noise(s*.09,u*.11+3)+.45*clamp(fieldH(s,u)-.2,0,.9),e)}
   const g=SNO.baza(s,u);if(g<4.4)d=lerp((.11+.03*noise(s*.2,u*.2+4))*sst(5.9,7.5,a),d,sst(2.5,4.2,g))}/* накат фуры на базу: укатан, как коридор поля, колея на нём видна */
  return clamp(d,0,1.05)*z},
 // во сколько раз слой плотнее рыхлого: укатано ратраком и фурой
 pack(s,u){let k=u<-5.9?poleK(s,u):0;if(k>0)k*=1-fieldE(s,u);if(u<-5.9)k=Math.max(k,1-sst(2.6,4.2,SNO.baza(s,u)));return 1+.30*k},
 // вязкость слоя на первом поле, Н на м/с с колеса: снег там за день слежался и тянет ровно, как тянул раньше
 tug(s,u){const q=u<-5.9?poleZ(s):null;if(!q||!q.f)return 0;const e=fieldE(s,u);return (40-15.5*e)*Math.max(poleK(s,u),e)},
 // вал грейдера у кромки, тот же, что нарисован в weather.js: строка из шести точек [u, высота] для s, кратного полуметру
 row(s,sd){const q=(1-Math.min(1,flatK(s,sd*8)*1.6))*(1-Math.max(poleK(s,sd*8),poleK(s-3,sd*8),poleK(s+3,sd*8)))*(1-near01(s,1395,1560,4))*(1-near01(s,TRA,TRB,3)),k=q*(.55+.75*(noise(s*.35,sd*7)*.5+.5));return[[5.65,-.03],[5.95,.15],[6.3,.30],[6.7,.24],[7.15,.09],[7.7,-.12]].map(([a,h])=>[a+noise(s*.6,sd*3+a)*.10,(h>0?h*k*(1+.35*noise(s*1.7,a*5)):h)-(1-q)*.12])},
 rowAt(r,a){if(a<=r[0][0]||a>=r[5][0])return 0;let i=0;while(a>r[i+1][0])i++;const p=r[i],q=r[i+1];return Math.max(0,p[1]+(q[1]-p[1])*(a-p[0])/(q[0]-p[0]))},
 berm(s,u){const a=Math.abs(u);if(a<5.5||a>7.9)return 0;const z=SNO.zone(s);if(z<.99)return 0;const sd=Math.sign(u),i=Math.floor(s*2),f=s*2-i;return lerp(SNO.rowAt(SNO.row(i/2,sd),a),SNO.rowAt(SNO.row((i+1)/2,sd),a),f)}};
// всё, кроме продавленного снега: верх нетронутого вне леса
const height0=(x,z)=>base(z,x-cx(z))+(typeof WALL!=='undefined'&&z>2242&&z<2472?WALL.add(x,z):0)+(typeof HELP!=='undefined'&&HELP.on?HELP.add(x,z):0)+(typeof EPIC!=='undefined'&&EPIC.nW?EPIC.add(x,z):0)+(z>FIN-20&&z<FIN?FINAL.add(z,x-cx(z)):0);
const height=(x,z)=>typeof WALL!=='undefined'&&WALL.v?WALL.h(x,z):base(z,x-cx(z))+(typeof WALL!=='undefined'&&z>2242&&z<2472?WALL.add(x,z):0)+(typeof HELP!=='undefined'&&HELP.on?HELP.add(x,z):0)+(typeof EPIC!=='undefined'&&EPIC.nW?EPIC.add(x,z):0)+(z>TRA&&z<TRB?TRL.add(z,x-cx(z))+(z>TRE&&window.SNOW?SNOW.cut(x,z):0):0)+(z>FIN-20&&z<FIN?FINAL.add(z,x-cx(z)):0)+(z<=TRA||z>=TRB?window.SNOW&&SNOW.ou?SNOW.cut(x,z):0:0);
const offroad=(u,s=0)=>{if(u>23&&s>3800&&s<4080&&window.DVOR)return DVOR.off(s,u);if(typeof WALL!=='undefined'&&WALL.v)return WALL.off;if(s>TRA&&s<TRB)return TRL.off(s,u);const a=Math.abs(u),k=sst(5.7,8.4,a)*(1-.9*poleK(s,u))*(1-.4*fieldE(s,u));return k&&s>PZ0-8&&s<PZ1+8?k*(1-plaza(s)*(1-sst(PZU,PZU+2,a))):k};

// --- земля и асфальт
const WX={rain:0,wet:.45,sun:1},UW_={value:.45};
// земля для ступени «встроенная видеокарта» (VST, sheid.js): те же снег, полотно, колеи, разметка и ямы, но шум берём из готовых картинок снега, а не считаем. Имена переменных прежние: сюда вставляют своё snow.js и yamy.js
function terrainV(m){m.zemlya=1;m.onBeforeCompile=s=>{s.uniforms.uT=U.t;s.uniforms.uCar=U.car;s.uniforms.uCy=U.carY;s.uniforms.uWet=UW_;s.uniforms.uRn=U.rain;s.uniforms.uPz=PURGA.pz;s.uniforms.uKn=PURGA.u.kN;s.uniforms.uGr=U.gr;s.uniforms.uGt=U.gt;snowU(s);s.uniforms.tLd={value:TX.leaf_d};
    s.vertexShader='attribute float hol;attribute vec2 us;varying float vH;varying vec3 vW;varying vec2 vS;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvH=hol;vW=position;vS=us;');
    s.fragmentShader='varying float vH;varying vec3 vW;varying vec2 vS;uniform float uT,uCy,uWet,uRn,uGt;uniform vec4 uCar,uPz,uGr;uniform sampler2D tLd,uKn;\n#define ZEMLYA_\n'+GL+SNGL+`
     float bar_(float x,float w,float f){return 1.-smoothstep(w-f,w+f,abs(x));}
     float crk(vec2 p){vec4 c=texture2D(uS2,p*.21);return abs(c.z*1.5-.75+(c.w-.5)*.2);}\n`+s.fragmentShader
     .replace('#include <color_fragment>',`
      vec2 p=mod(vW.xz+512.,vec2(1024.)),q=vS,pf=vec2(vS.x+8.,mod(vS.y,32.));float a=abs(q.x),vd=length(vViewPosition),fw=max(fwidth(q.x),.002);
      float pz=smoothstep(3886.-5.,3886.+5.,q.y)*(1.-smoothstep(4014.-5.,4014.+5.,q.y)),ed=18.*pz,pf0=1.-pz;vec2 e1=q-vec2(-9.4,3930.);float ra_=max(length(e1),1.);// площадь накатана кругами у ёлки: та же одна выборка, только по расстоянию. На стыке с дорогой рисунок гаснет (kr_)
      vec4 f_=texture2D(uS1,vW.xz*.61),v_=texture2D(uS2,mat2(.103,-.036,.036,.103)*vW.xz),r_t=texture2D(uS2,pz>.5?vec2(p.x*.05-p.y*.03,ra_*.27):vec2(q.y*.061+q.x*.02,q.x*.31+q.y*.0013));vec2 rd_=r_t.xy*2.-1.;if(pz>.5)rd_=e1.yx*(rd_.y/ra_);
      float n1=v_.z,n2=mix(f_.z,.5,.6*pz)/* на площади одно пятно без полос читалось узором */,nb=vColor.b;
      float as=1.-smoothstep(-.05,.05,a-ed-5.5+(n2-.5)*.5),xr=abs(a-1.88)-.74,fk=smoothstep(9.,28.,vd);
      float rb=0.;if(pz>.01){// резина от пятаков: места те же, что у полной; кольца считаем только рядом с кольцом
       vec2 e=vec2(a-14.,abs(q.y-3949.)-31.);float r=length(e);if(abs(r-7.)<2.6){float th=atan(e.y,e.x);for(int k=0;k<4;k++){float fk=float(k),o=(vn(vec2(th*1.3+fk*9.,fk*3.))-.5)*1.7;rb+=(1.-smoothstep(.07,.16,abs(r-7.+o+(mod(fk,2.)-.5)*1.25)))*smoothstep(.25,.6,vn(vec2(th*2.5+fk*5.,fk*7.+2.)));}}
       if(a<12.){vec2 z=vec2(q.x,q.y-(q.y<3949.?3918.:3980.));for(int k=0;k<2;k++){float d=dot(z,vec2(.5,k==0?-.866:.866));if(abs(d)<1.7)rb+=(1.-smoothstep(.08,.2,abs(abs(d+(vn(vec2(q.x*.2,float(k)))-.5)*1.6)-.6)))*.7;}}rb=min(rb,1.)*pz;}
      vec3 nt=vec3(0.,0.,1.);float sm=0.,ln=0.,trk=0.,hd=0.,ice=0.,film=0.,damp=0.;
      if(uSn<.995){// лето: листва, трава, обочина, асфальт с заплатами и разметкой
       vec3 lef=textureLod(tLd,p/3.,log2(1.+vd*.5)).rgb;lef*=lef;float ll=dot(lef,vec3(.3,.6,.1)),far=smoothstep(12.,60.,vd);vec3 forestc=mix(vec3(ll),lef,.85)*vec3(1.0,.86,.60)*(.7+.5*nb),grs=mix(vec3(.20,.17,.065),vec3(.095,.125,.036),smoothstep(.2,.55,nb*.7+n1*.4))*(.45+mix(ll*5.5,.62,far)+.45*(n2-.4))*mix(.66,.95,far),soil=vec3(.115,.088,.062)*(.6+.8*n2);
       sm=smoothstep(.4,.6,vColor.g+(n1-.5)*.7);vec3 gnd=mix(mix(forestc,grs,smoothstep(.35,.65,vColor.r+(n1-.5)*.5)),soil,sm);float gv=1.-smoothstep(6.7,8.1,a-ed+(n1-.5)*2.2);gnd=mix(gnd,mix(vec3(.17,.145,.115),vec3(.247,.233,.214),.22+.55*f_.w)*(.80+.30*n2)/* щебень: камушки из комков той же картинки. Крупные пятна двух красок читались остатками снега */,gv);
       vec3 asp=vec3(.092,.091,.090)*(.72+.42*nb+.3*n1)*(.72+.56*n2);vec2 cell=vec2(floor(q.x/1.88+100.),floor(q.y/7.)),ce=vec2(fract(q.x/1.88+100.)-.5,fract(q.y/7.)-.5);asp=mix(asp,vec3(.048,.048,.050)*(.8+.5*n2),step(.80,h2t(cell))*(1.-smoothstep(.40,.42,abs(ce.x)+(n2-.5)*.05))*(1.-smoothstep(.40,.42,abs(ce.y)))*.85);
       trk=exp(-xr*xr*11.);asp*=(1.-.20*trk)*(1.-.72*rb);asp=mix(asp,vec3(.13,.108,.08)*(.6+.6*n2),smoothstep(4.7,5.6,a-ed+(n1-.5)*.9)*.75);
       ln=max(bar_(a-3.75,.065,fw),bar_(q.x,.07,fw)*max(step(1380.,q.y)*step(q.y,1560.),1.-smoothstep(4.-.05,4.+.05,mod(q.y,12.))))*smoothstep(.16,.52,n2*.55+n1*.5+.06-.10*trk)*mix(1.,.25,pz)*smoothstep(.05,.0,vH);asp=mix(asp,vec3(.50,.50,.47)*(.8+.25*n2),ln*.86);
       hd=smoothstep(.06-.045*fk,.30-.20*fk,vH+(n2-.5)*.18*(1.-fk));asp=mix(asp,vec3(.27,.25,.215)*(.55+.75*n2),smoothstep(.015,.07,vH+(n2-.5)*.05)*(1.-hd)*.8);asp=mix(asp,vec3(.040,.031,.023)*(.3+.9*n2),hd);
       nt.xy=(f_.xy*2.-1.)*mix(.8,.35,as);diffuseColor.rgb=mix(gnd,asp,as);
       float wz_=mix(smoothstep(.40,.80,max(uWet,uRn*1.2)),1.,uZs.w);film=as*max(smoothstep(.62-.34*uWet,.74-.30*uWet,n1*.7+trk*.10)*step(.02,uWet)*min(1.,wz_*4.)*(1.-.8*ln),smoothstep(.50,.62,vH+(n2-.5)*.06));damp=clamp(uWet*1.1-.25*(n1-.5),0.,1.)*wz_;diffuseColor.rgb*=mix(1.,mix(.74,.58,as),damp)*(1.-(.38+.30*hd*as)*film);}
      float sn=0.,hS=.5,iz_=0.;if(uSn>.995&&as<.004&&vH<.004){/* целина: одна краска, без колеи и льда */sn=1.;hS=f_.z*.42+v_.z*.58;nt.xy=((f_.xy*2.-1.)*.42+mat2(.103,-.036,.036,.103)*(v_.xy*2.-1.)*5.7)*(.67+.60*uNt*uZs.z);diffuseColor.rgb=snC_(hS)*(.93+.14*(n1*.55+n2*.45))*(1.+uNt*(.86*uZs.y*(hS-.5)));}else if(uSn>.002){float nS=n1*.55+n2*.45,rut=as*exp(-xr*xr*13.7)*pf0,cv=mix(1.12,.80-.64*rut*mix(.50,1.,smoothstep(.35,.60,r_t.z))-.35*rb,as)+(nS-.5)*mix(.3,.75,as),
        hl_=as*smoothstep(.05-.03*fk,.20-.09*fk,vH+(n1-.5)*.16*step(.004,vH)+(n2-.5)*.08);cv+=.5*as*smoothstep(.0,.03,vH)*(1.-hl_);sn=(1.-hl_*.96)*smoothstep(.30,.62,cv*(.35+.65*uSn)-.75*(1.-uSn))*smoothstep(0.,.25,uSn);
       float b_=.8*as,pl=smoothstep(.40,.65,r_t.z),ed_=as*pf0*smoothstep(4.55,5.5,a+(n1-.5)*.8),rg_=as*pf0*exp(-(abs(xr)-.37)*(abs(xr)-.37)*82.),lo_=clamp(ed_+rg_*.7,0.,1.),P_=max(uZd.z,pz);
       vec4 L_=vec4((f_.xy*2.-1.)*mix(.42,.80,b_)+(mat2(.103,-.036,.036,.103)*(v_.xy*2.-1.))*(5.7*(1.-.8*b_)),mix(f_.z*.42+v_.z*.58,f_.z,b_),f_.w);L_.z=mix(L_.z,.31+.32*f_.z+.07*v_.z,pz);vec3 sc_=mix(vec3(0.,0.,L_.z),vec3(rd_,r_t.z),mix(.18+.62*smoothstep(.42,.58,n1),.62+.23*smoothstep(.42,.58,n1),pz)*abs(pz*2.-1.));
       float hP=mix(sc_.z*.55+L_.z*.45,L_.z,lo_);vec3 pk=mix(mix(vec3(.440,.451,.467),vec3(.385,.402,.428),P_),mix(vec3(.508,.517,.530),vec3(.560,.570,.585),P_),smoothstep(.28,.72,hP+(nS-.5)*.5));
       pk=mix(pk,vec3(.350,.350,.352)*(.75+.5*hP),clamp(rut*.8+rb*.6+mix(.12,.30,P_)*(1.-nS),0.,1.)*(1.-lo_))*(1.-.13*pl*(1.-lo_));pk*=mix(vec3(1.),mix(vec3(.92,.96,1.02),vec3(.955,.965,.985),uZs.x),uNt*(1.-lo_))*(1.+.14*pz*uNt);
       pk=mix(pk,snC_(.25+.65*L_.z)*vec3(.93,.92,.905),lo_*.75);pk=mix(snC_(L_.z)*(.93+.14*nS)*(1.+uNt*(.86*uZs.y*(L_.z-.5))),pk,as);hS=mix(L_.z,hP,as);
       iz_=rut*uSn*(1.-hl_);diffuseColor.rgb=mix(diffuseColor.rgb*mix(1.,.8,uSn),vec3(.168,.177,.192)*(.70+.6*L_.z)*(1.-.88*rb),max(iz_*(.38+.52*smoothstep(.35,.6,r_t.z)),step(.995,uSn)));iz_*=1.-sn;diffuseColor.rgb=mix(diffuseColor.rgb,pk,sn);
       vec2 rn=mix(L_.xy,vec2(sc_.y*.42,sc_.x*.05)+L_.xy*mix(.70,.28,pl),as*(1.-lo_));rn=mix(rn,L_.xy*1.5,lo_)*mix(.67+.60*uNt*uZs.z,mix(.80,1.25,P_),as);nt=mix(nt,vec3(rn,1.),sn);nt.xy*=1.-.85*iz_;nt.x-=sign(q.x)*sign(a-1.88)*xr*3.7*exp(-xr*xr*13.7)*.55*as*pf0*uSn*smoothstep(40.,12.,vd);
       diffuseColor.rgb*=1.-(.45+.3*fk)*hl_*uSn;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.15,.172,.21)*(.6+.7*n2),hl_*uSn*.72);film*=1.-sn;ice=sn*as;`+PURGA.snake+`}
      if(q.x>200.){float t_=abs(q.x-300.),fr=smoothstep(4352.,4366.,q.y)*min(1.,vColor.g*1.25),r_=exp(-(t_-.74)*(t_-.74)*22.7)*fr,w_=smoothstep(3.3,2.2,t_+(n1-.5)*1.4)*fr;diffuseColor.rgb*=1.-(.16*w_+r_*(.27+.05*sin(q.y*21.)*smoothstep(16.,5.,vd)))*mix(.5,1.,uSn);nt.y+=r_*cos(q.y*21.)*.10*smoothstep(16.,5.,vd);}
      if(vH<-.01){float gk=smoothstep(.05,.35,-vH)*(1.-as),bu=gk*smoothstep(.56,.40,hS*.45+n1*.55),kf=smoothstep(.034,.012,fw)*bu,w=6.2832/.13;diffuseColor.rgb*=1.-(gk*.07+bu*.06+kf*.035*sin(q.x*w))*mix(.6,1.,uSn);nt.xy*=1.-.45*bu;nt.x+=kf*cos(q.x*w)*.18;diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.30,.13,.05),vec3(.62,.13,.07),uSn)*(.7+.5*n2),smoothstep(.55,.85,-vH+(n2-.5)*.12)*(1.-as)*.8);}
      vec2 cd=vW.xz-uCar.xy;float und=0.;if(dot(cd,cd)<12.){cd=abs(vec2(cd.x*uCar.w-cd.y*uCar.z,cd.x*uCar.z+cd.y*uCar.w));float up_=uCy-vW.y;und=(1.-smoothstep(.45,1.15,cd.x))*(1.-smoothstep(1.2,2.15,cd.y))*(1.-smoothstep(.7,1.5,up_));vec2 wd=(cd-vec2(.71,1.1))*vec2(4.2,2.5);und=max(und*.9,exp(-dot(wd,wd))*(1.-smoothstep(.7,1.1,up_)));und=max(und,.62*smoothstep(.85,1.5,up_)*(1.-smoothstep(2.4,5.5,up_))*(1.-smoothstep(.35,1.5,cd.x))*(1.-smoothstep(1.2,2.7,cd.y)));diffuseColor.rgb*=1.-.8*und;}`)
     .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(mix(mix(.92,mix(.82,.42-.10*trk,damp),as),.04,film),.93,sn);roughnessFactor=mix(roughnessFactor,.17,iz_);')
     .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n      {vec2 g=-nt.xy*mix(1.5,.8,as)*(1.-.94*film);normal=normalize(normal+(viewMatrix*vec4(-g.x,0.,-g.y,0.)).xyz);}')
     .replace('#include <aomap_fragment>',`#include <aomap_fragment>
      if(vH<-.01){vec3 q_=reflectedLight.directDiffuse;float x_=max(q_.r,max(q_.g,q_.b))/.40;x_*=x_;reflectedLight.directDiffuse/=mix(1.,sqrt(sqrt(1.+x_*x_)),smoothstep(.01,.2,-vH));}
      // искры на снегу: здесь их нет, а свет в толще прежний
      if(sn>.01){reflectedLight.directDiffuse=snMax_(reflectedLight.directDiffuse,dot(diffuseColor.rgb,vec3(.333)),hS,sn);snLit_(reflectedLight.directDiffuse,reflectedLight.indirectDiffuse,sn,hS);
if(uNt*as*uZd.w>.01){vec3 d_=reflectedLight.directDiffuse,i_=reflectedLight.indirectDiffuse;reflectedLight.indirectDiffuse=mix(i_,vec3(dot(i_,vec3(.25,.55,.20)))*vec3(1.015,.985,1.01),uZd.w*uNt*as*uSn*(1.-smoothstep(.0,.3,(d_.r-d_.b)/(d_.r+1e-4))*smoothstep(.0,.6,d_.g/(i_.g+d_.g+1e-4))));}
if(uGt>.01&&a<30.){// цветные отсветы гирлянд
vec2 g_=q.y-uGr.xz;g_*=g_;float k_=dot(exp(-g_*.075),uGr.yw)*smoothstep(11.,7.,a),e_=q.x/1.55;if(pz>.01){vec2 z=q-vec2(-9.4,3918.);float r=length(z),o_=floor(r/2.1),y_=r/2.1-o_-.5;if(r<17.){k_+=.36*pz*smoothstep(16.,8.,r)*smoothstep(3.,5.,r)*(1.-4.*y_*y_)*(1.-4.*y_*y_);e_=atan(z.y,z.x)*floor(o_*1.05+1.)+o_*.5;}}
if(k_>.01){float i_=floor(e_),x_=e_-i_-.5,m=mod(i_,5.);vec3 c_=m<.5?vec3(1.,.13,.07):m<1.5?vec3(1.,.52,.12):m<2.5?mix(vec3(.13,.92,.30),vec3(1.,.40,.16),pz):m<3.5?vec3(.14,.42,1.):vec3(1.,.78,.46);reflectedLight.directDiffuse+=diffuseColor.rgb*c_*(k_*uGt*(1.-4.*x_*x_)*(1.-4.*x_*x_)*(.75+.25*sin(uT*2.6+i_*1.9))*sn*(.35+1.3*hS)*.95);}}}
      reflectedLight.directSpecular=mix(min(reflectedLight.directSpecular,vec3(.08+.4*uRn)),min(reflectedLight.directSpecular,vec3(.22))*(1.-iz_),uSn);`)
     .replace('#include <tonemapping_fragment>','if(film+damp>.01){float nv=clamp(dot(geometry.viewDir,normal),0.,1.);gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor*1.02,(1.-und)*(film*(.03+.72*pow(1.-nv,4.))+as*damp*(1.-film)*(1.-.8*sn)*.42*pow(1.-nv,6.)));}\n#include <tonemapping_fragment>')};
  return m}
function terrainMat(){const m=std({vertexColors:true,roughness:1,snow:0});
  if(VST.on)return terrainV(m);
  m.onBeforeCompile=s=>{s.uniforms.uT=U.t;s.uniforms.uCar=U.car;s.uniforms.uCy=U.carY;s.uniforms.uWet=UW_;s.uniforms.uRn=U.rain;s.uniforms.uPz=PURGA.pz;s.uniforms.uKn=PURGA.u.kN;s.uniforms.uGr=U.gr;s.uniforms.uGt=U.gt;KOL.uni(s);snowU(s);for(const[k,t]of[['tLd','leaf_d'],['tLn','leaf_n']])s.uniforms[k]={value:TX[t]};
    s.vertexShader='attribute float hol;attribute vec2 us;varying float vH;varying vec3 vW;varying vec2 vS;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvH=hol;vW=position;vS=us;');
    // color: r — трава вместо листвы, g — укатанная земля, b — крупный шум
    s.fragmentShader='varying float vH;varying vec3 vW;varying vec2 vS;uniform float uT,uCy,uWet,uRn,uGt;uniform vec4 uCar,uPz,uGr;uniform sampler2D tLd,tLn,uKn;\n'+GL+SNGL+GLNT+KOL.fn+`
     float crk(vec2 p){p+=(vec2(vn(p*7.),vn(p*7.+9.))-.5)*.16;return abs(vn(p)+.5*vn(p*2.1+5.)-.75);}
     float vor(vec2 p){vec2 c=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),o=vec2(h2t(c+g),h2t(c+g+17.));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}
     float bar_(float x,float w,float f){return 1.-smoothstep(w-f,w+f,abs(x));}\n`+s.fragmentShader
     .replace('#include <color_fragment>',`
      vec2 p=mod(vW.xz+512.,vec2(1024.)),q=vS,pf=vec2(vS.x+8.,mod(vS.y,32.));mat2 J_=mat2(dFdx(vW.xz),dFdy(vW.xz));float a=abs(q.x),vd=length(vViewPosition),fw=max(fwidth(q.x),.002);const mat2 R1=mat2(.8,.6,-.6,.8);
      float n1=fb(p*1.7),n2=fb(p*7.),nb=vn(p*.13+4.);float pz=smoothstep(3886.-5.,3886.+5.,q.y)*(1.-smoothstep(4014.-5.,4014.+5.,q.y)),ed=18.*pz,pf0=1.-pz;
      // резина от пятаков
      float rb=0.;if(pz>.01){vec2 e=vec2(a-14.,abs(q.y-3949.)-31.);float r=length(e),th=atan(e.y,e.x);for(int k=0;k<4;k++){float fk=float(k);float o=(vn(vec2(th*1.3+fk*9.,fk*3.))-.5)*1.7;rb+=(1.-smoothstep(.07,.16,abs(r-7.+o+(mod(fk,2.)-.5)*1.25)))*smoothstep(.25,.6,vn(vec2(th*2.5+fk*5.,fk*7.+2.)));}
       vec2 z=vec2(q.x,q.y-(q.y<3949.?3918.:3980.));for(int k=0;k<2;k++){float d=dot(z,vec2(.5,k==0?-.866:.866));rb+=(1.-smoothstep(.08,.2,abs(abs(d+(vn(vec2(q.x*.2,float(k)))-.5)*1.6)-.6)))*step(a,12.)*.7;}rb=min(rb,1.)*pz;}
      float as=1.-smoothstep(-.05,.05,a-ed-5.5+(vn(q.yx*vec2(.8,1.3))-.5)*.55+(vn(p*6.)-.5)*.22);
      // листва и трава: под сплошным асфальтом их не считаем
      vec2 b1=p/3.,b2=R1*p/6.3+.17,x1=dFdx(b1),y1=dFdy(b1),x2=dFdx(b2),y2=dFdy(b2);vec3 gnd=vec3(0.),nt=vec3(0.,0.,1.);float sm=0.;if(as<1.&&uSn<.995){float wB=smoothstep(.36,.64,vn(p*.31+9.)*.75+n2*.25);
      vec3 lef=mix(textureGrad(tLd,b1,x1,y1).rgb,textureGrad(tLd,b2,x2,y2).rgb,wB);lef*=lef;vec3 q3=textureGrad(tLn,b1,x1,y1).rgb,q4=textureGrad(tLn,b2,x2,y2).rgb;
      vec3 nl=vec3(mix(q3.xy*2.-1.,(q4.xy*2.-1.)*R1,wB),mix(q3.z,q4.z,wB));float ll=dot(lef,vec3(.3,.6,.1));
      vec3 forestc=mix(vec3(ll),lef,.85)*vec3(1.0,.86,.60)*(.7+.5*vColor.b);
      float far=smoothstep(12.,60.,vd);vec3 grs=mix(vec3(.20,.17,.065),vec3(.095,.125,.036),smoothstep(.3,.7,nb*.7+n1*.4))*(.45+mix(ll*5.5,.62,far)+.45*(n2-.4));
      vec3 soil=vec3(.115,.088,.062)*(.6+.8*n2);
      float gm=smoothstep(.35,.65,vColor.r+(n1-.5)*.5);sm=smoothstep(.4,.6,vColor.g+(n1-.5)*.7);
      gnd=mix(mix(forestc,grs,gm),soil,sm);nt=nl;nt.xy*=mix(1.,.55,sm);
      // обочина: щебень с песком
      vec3 grv=vec3(0.);float gv=1.-smoothstep(6.7,8.1,a-ed+(n1-.5)*2.2);if(gv>0.){vec2 gc=pf*17.,gi=floor(gc),gf=fract(gc)-.5-(vec2(h2t(gi),h2t(gi+7.))-.5)*.5;float st=smoothstep(.45,.15,length(gf))*step(.35,h2t(gi+3.)),gk=smoothstep(26.,8.,vd);
      grv=mix(vec3(.17,.145,.115),vec3(.26,.245,.225)*(.5+.9*h2t(gi+1.)),st*gk*.8+.25*(1.-gk))*(.65+.6*n2);
      gnd=mix(gnd,grv,gv);nt=mix(nt,vec3(gf*st*gk*1.3,1.),gv);}}
      // асфальт
      float ln=0.,trk=0.,hd=0.,ice=0.;vec3 asp=vec3(0.),na=vec3(0.,0.,1.);float xr=abs(a-1.88)-.74;/* от середины колеи */if(as>.002&&(uSn<.995||abs(xr)<.62`+KOL.c('&&uQ<.5','')+`||vH>.0||pz>.002)){float ag=vn(pf*95.),ag2=vn(pf*47.+3.),nk=smoothstep(22.,5.,vd);float fine=mix(.5,ag*.6+ag2*.4,nk);
      asp=vec3(.092,.091,.090)*(.62+.42*vn(p*.45)+.3*n1)*(.72+.56*fine);
      vec2 cell=vec2(floor(q.x/1.88+100.),floor(q.y/7.));float hc=h2(cell*1.31+.7),pat=step(.80,hc);vec2 ce=vec2(fract(q.x/1.88+100.)-.5,fract(q.y/7.)-.5);float pe=pat*(1.-smoothstep(.40,.42,abs(ce.x)+(n2-.5)*.05))*(1.-smoothstep(.36+.1*h2t(cell),.37+.1*h2t(cell),abs(ce.y)+(n2-.5)*.02));
      asp=mix(asp,vec3(.048,.048,.050)*(.8+.5*fine),pe*.85);
      trk=exp(-pow((abs(a-1.88)-.74)/.30,2.));asp*=1.-.72*rb;asp*=1.-.20*trk;asp*=1.-.16*exp(-pow((a-1.88)/.35,2.))*vn(q*vec2(1.,.2));
      float cw=.012+fw*.6,cr=(1.-smoothstep(0.,cw*2.2,crk(p*.62)))*smoothstep(.52,.74,vn(p*.19+8.))*.8;{float am=smoothstep(.60,.74,vn(p*.33+31.)+.10*trk);if(am>0.&&vd<60.)cr=max(cr,(1.-smoothstep(.02,.07+fw*3.,vor(p*5.+(n2-.5)*.8)))*am);}cr=max(cr,(1.-smoothstep(.0,.02+fw,abs(q.x+.09+.05*sin(q.y*.6)+(n2-.5)*.05)))*.7*step(.4,vn(vec2(q.y*.13,2.))));
      float cx1=fract(q.y/11.3+h2t(vec2(floor(q.y/11.3),1.)))*11.3;cr=max(cr,(1.-smoothstep(0.,.022+fw,abs(cx1-5.6+(vn(vec2(q.x*1.6,floor(q.y/11.3)))-.5)*1.1)))*.8);
      cr*=1.-pe;cr*=smoothstep(90.,30.,vd);asp*=1.-.72*cr;
      float dr=smoothstep(4.7,5.6,a-ed+(n1-.5)*.9);asp=mix(asp,vec3(.13,.108,.08)*(.6+.6*n2),dr*.75);
      // разметка: края сплошные, середина прерывистая
      float sol=step(1380.,q.y)*step(q.y,1560.),wr=smoothstep(.16,.52,n2*.55+vn(p*1.1)*.5+fine*.12-.10*trk);
      ln=max(bar_(a-3.75,.065,fw),bar_(q.x,.07,fw)*max(sol,1.-smoothstep(4.-.05,4.+.05,mod(q.y,12.))));
      ln*=wr*mix(1.,.25,pz)*(1.-pe*.9)*(1.-cr*.7);ln*=smoothstep(.05,.0,vH);asp=mix(asp,vec3(.50,.50,.47)*(.8+.25*fine),ln*.86);
      // яма: сколотый край, щебень внутри, вода на дне
      float fk=smoothstep(9.,28.,vd);hd=smoothstep(.06-.045*fk,.30-.20*fk,vH+(n2-.5)*.18*(1.-fk));float rim=smoothstep(.015,.07,vH+(n2-.5)*.05)*(1.-hd);asp=mix(asp,vec3(.27,.25,.215)*(.55+.75*fine),rim*.8);asp=mix(asp,vec3(.040,.031,.023)*(.3+.9*n2),hd);
      na=vec3((vec2(ag,vn(pf*95.+31.))-.5)*.55*nk+(vec2(vn(p*9.),vn(p*9.+7.))-.5)*.10,1.);na.xy+=vec2(cr*.5,cr*.4);if(hd>0.)na.xy+=hd*(vec2(vn(p*14.),vn(p*14.+4.))-.5)*.9;}
      diffuseColor.rgb=mix(gnd*(.35+.65*nt.z),asp,as);nt=mix(nt,na,as);
      // влага и лужицы
      float dip=0.;if(`+KOL.c('uSn<.995||(uNt<.5||abs(xr)<.62)&&uQ<.5','uNt<.5||uSn<.995||abs(xr)<.62')+`||vH>.0/* ночью под сплошным снегом луж нет, не считаем */)dip=fb(p*vec2(.55)+13.)*.8+vn(q*vec2(.5,.12))*.35+trk*.10-abs(a-5.2)*0.;
      float wz_=mix(smoothstep(.40,.80,max(uWet,uRn*1.2)),1.,uZs.w),ws_=.16*(1.-wz_),film=as*max(smoothstep(.80-.34*uWet+ws_,.90-.30*uWet+ws_,dip)*step(.02,uWet)*min(1.,wz_*4.)*(1.-.8*ln),smoothstep(.50,.62,vH+(n2-.5)*.06));
      if(sm>0.)film=max(film,(1.-as)*smoothstep(.75,.85,vColor.g*.5+fb(p*.8+3.)*.8-(1.-uWet)*.25)*.9*sm);
      float damp=clamp(uWet*1.1-.25*(n1-.5),0.,1.)*wz_;diffuseColor.rgb*=mix(1.,mix(.74,.58,as),damp);diffuseColor.rgb*=1.-(.38+.30*hd*as)*film;
      // снег: целина на обочине, накат на дороге, колея до асфальта
      float sn=0.,hS=.5,iz_=0.,ks_=0.,kw_=0.,kl_=0.,gS_=0.;vec4 kd_=vec4(0.);/* колея и гладкость, kolei.js */if(uSn>.002){float nS=vn(p*.8+21.)*.55+n2*.45,rut=as*exp(-pow(xr/.27,2.))*pf0;`+KOL.pre+`
       float cv=mix(1.12,.80-.64*rut*mix(.50,1.,smoothstep(.22,.55,vn(vec2(q.y*.085,sign(q.x)*5.+step(1.88,a)*3.))))/* местами колею перемело */-.35*rb,as)+(nS-.5)*mix(.3,.75,as);float fk=smoothstep(9.,28.,vd),hl_=as*smoothstep(.05-.03*fk,.20-.09*fk,vH+(vn(p*4.3)-.5)*.16*step(.004,vH)+(n2-.5)*.08);cv+=.5*as*smoothstep(.0,.03,vH)*(1.-hl_);sn=(1.-hl_*.96)*smoothstep(.30,.62,cv*(.35+.65*uSn)-.75*(1.-uSn))*smoothstep(0.,.25,uSn);
       // слои: рыхлый у обочины, укатанный с полосами от ножа грейдера, в колее лёд, по кромке раскрошенная грязная каша
       vec4 L_=snL_(vW.xz,.8*as),sc_=sS_(uS2,vec2(q.y*.061+q.x*.02,q.x*.31+q.y*.0013));float tk_=0.,ic_=0.,kr_=0.,kt_=0.;if(pz*uNt>.01&&!(${LEGKO?'false':'uQ>.5'})){vec2 e1=q-vec2(-9.4,3930.);float ra_=length(e1);vec4 sm_=sS_(uS2,vec2(p.x*.05-p.y*.03,ra_*.27));sm_.xy=e1.yx*sm_.y/max(ra_,1.);sc_=mix(sc_,sm_,pz*uNt);}else if(pz*uNt>.01){vec2 e1=q-vec2(-9.4,3918.),e2=q-vec2(6.,3980.);float w1=(vn(p*.09+3.)-.5)*5.,ra_=length(e1)+w1,rb_=length(e2)-w1,m_=smoothstep(-7.,7.,q.y-3949.+w1*3.);vec4 s1=sS_(uS2,vec2(p.x*.05-p.y*.03,ra_*.27)),s2=sS_(uS2,vec2(p.x*.04+p.y*.05,rb_*.27)+.37);vec4 sm_=mix(s1,s2,m_);sm_.xy=mix(e1/max(ra_,1.),e2/max(rb_,1.),m_).yx*sm_.y;sc_=mix(sc_,sm_,pz*uNt);{vec2 R_=vec2(ra_,rb_)/3.9,c_=floor(R_),f_=abs(fract(R_)-.5+(vec2(h2t(c_.xx+3.),h2t(c_.yy+8.))-.5)*.3)*3.9,t_=smoothstep(.17+fw*.6,.10,abs(f_-.72))*smoothstep(.34,.52,vec2(vn(p*.10+c_.x*7.3),vn(p*.10+c_.y*5.1+40.)));tk_=max(t_.x,t_.y)*pz*uNt;`+KOL.pl+`kr_=smoothstep(.16,.05,abs(abs(abs(t_.x>t_.y?f_.x:f_.y)-.72)-.24))*step(.05,max(smoothstep(.34,.52,vn(p*.10+c_.x*7.3)),0.))*pz*uNt;}}sc_.xyz=mix(vec3(0.,0.,L_.z),sc_.xyz,.18+.62*smoothstep(.38,.68,vn(q*vec2(.62,.047)+17.)));/* нож скоблил не везде */hS=L_.z;
       float pl=smoothstep(.45,.75,vn(q*vec2(.55,.11)+31.)),ed_=as*pf0*smoothstep(4.55,5.5,a+(n1-.5)*.8),rg_=as*pf0*exp(-pow((abs(xr)-.37)/.11,2.))*(1.-kw_),lo_=clamp(ed_+rg_*.7,0.,1.);
       float hP=mix(sc_.z*.55+L_.z*.45,L_.z,lo_);float P_=max(uZd.z,pz);vec3 pk=mix(mix(vec3(.440,.451,.467),vec3(.385,.402,.428),P_),mix(vec3(.508,.517,.530),vec3(.560,.570,.585),P_),smoothstep(.28,.72,hP+(nS-.5)*.5));pk=mix(pk,vec3(.350,.350,.352)*(.75+.5*hP),clamp(rut*.8+rb*.6+mix(.12,.30,P_)*(1.-nS),0.,1.)*(1.-lo_));pk*=1.-.13*pl*(1.-lo_);if(uNt>.01){pk*=mix(vec3(1.),mix(vec3(.92,.96,1.02),vec3(.955,.965,.985),uZs.x),uNt*(1.-lo_));pk*=1.+.14*pz*uNt;if(${LEGKO?'false':'uQ>.5'}){ic_=smoothstep(.60,.72,vn(q*mix(vec2(.46,.075),vec2(.25,.22),pz)+51.)*.80+nS*.22)*(1.-lo_)*(1.-.8*rut)*smoothstep(.02,.0,vH)*uNt*mix(uZd.y,1.,pz);pk=mix(pk,vec3(.205,.262,.335)*(.75+.6*hP),ic_*(`+KOL.c('uQ>.5?.44:','')+`.72-.22*pz));pk=mix(pk,vec3(.235,.285,.350)*(.72+.6*hP+.20*sin(p.x*37.)*sin(p.y*37.)*smoothstep(16.,6.,vd)),tk_*.80);pk+=vec3(.150,.155,.162)*kt_;/* снежная крошка: у следов и россыпью */kr_=uNt*smoothstep(.15,.95,L_.w)*max(kr_,smoothstep(.42,.70,vn(p*.45+60.)));pk+=vec3(.15,.155,.165)*kr_;}}
       pk=mix(pk,snC_(.25+.65*L_.z)*vec3(.93,.92,.905),lo_*.75);pk+=vec3(.16,.16,.155)*L_.w*smoothstep(.45,.75,L_.w)*lo_;
       float dt_=ed_*smoothstep(.35,.75,vn(q*vec2(1.1,.23)+9.)*.7+L_.z*.4);pk=mix(pk,vec3(.30,.285,.265)*(.7+.6*hP),dt_*.24);
       pk=mix(snC_(L_.z)*(.93+.14*nS)*(1.+uNt*(.86*uZs.y*(L_.z-.5))),pk,as);hS=mix(hS,hP,as);
       // лёд в колее: голый асфальт только местами
       iz_=rut*uSn*(1.-hl_);float gp=smoothstep(.25,.7,vn(q*vec2(1.3,.21)+5.)*.75+n1*.25);diffuseColor.rgb=mix(diffuseColor.rgb*mix(1.,.8,uSn),vec3(.132,.158,.190)*(.70+.6*L_.z),iz_*(.38+.52*gp));iz_*=1.-sn;
       diffuseColor.rgb=mix(diffuseColor.rgb,pk,sn);
       vec2 rn=L_.xy;rn=mix(rn,vec2(sc_.y*.42,sc_.x*.05)+L_.xy*mix(.70,.28,pl),as*(1.-lo_));rn=mix(rn,L_.xy*1.5,lo_);rn*=mix(.67+.60*uNt*uZs.z,mix(.80,1.25,P_),as);rn*=1.-.7*ic_;rn+=L_.xy*1.6*smoothstep(.05,.4,kr_);
       nt=mix(nt,vec3(rn,1.),sn);nt.xy*=1.-.85*iz_;
       {float e_=xr/.27;/* борта колеи */nt.x-=sign(q.x)*sign(a-1.88)*e_*exp(-e_*e_)*.55*as*pf0*uSn*(1.-kw_)*smoothstep(40.,12.,vd);}
       `+KOL.rut+`
       diffuseColor.rgb*=1.-(.45+.3*fk)*hl_*uSn;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.15,.172,.21)*(.6+.7*n2),hl_*uSn*.72);/* яму присыпало: серая, а не чёрная */film*=1.-sn;ice=sn*as;iz_=max(iz_,ic_*sn*`+KOL.c('as*(uQ>.5?.45-.30*pz:.45)','.45')+`);`+PURGA.snake+`}
      // накатанный объезд: полосы от ратрака; кромка трамплина прокрашена поперёк, чтобы видеть её ночью
      // лесная тропа: чужая старая колея, её уже присыпало; свою настоящую рисует snow.js. До первого поворота снег нетронутый
      if(q.x>200.){float t_=abs(q.x-300.),fr=smoothstep(4352.,4366.,q.y)*min(1.,vColor.g*1.25),r_=exp(-pow((t_-.74)/.21,2.))*fr,w_=smoothstep(3.3,2.2,t_+(n1-.5)*1.4)*fr;diffuseColor.rgb*=1.-(.16*w_+r_*(.27+.05*sin(q.y*21.)*smoothstep(16.,5.,vd)))*mix(.5,1.,uSn);nt.y+=r_*cos(q.y*21.)*.10*smoothstep(16.,5.,vd);}
      if(vH<-.01){float gk=smoothstep(.05,.35,-vH)*(1.-as),w=6.2832/.13,bu=gk*smoothstep(.56,.40,hS*.45+vn(p*vec2(.21,.13)+3.)*.55),kf=smoothstep(.034,.012,fw)*bu,x4=fract(q.x/3.3)*3.3-1.65,sm_=exp(-x4*x4*70.)*smoothstep(.22,.06,fw)*bu;/* вельвет ратрака, местами задут; раз в три метра шов */diffuseColor.rgb*=1.-(gk*.07+bu*.06+kf*.035*sin(q.x*w)-.05*sm_)*mix(.6,1.,uSn);nt.xy*=1.-.45*bu;nt.x+=kf*cos(q.x*w)*.18+sm_*x4*3.2;float dy=smoothstep(.55,.85,-vH+(n2-.5)*.12)*(1.-as);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.30,.13,.05),vec3(.62,.13,.07),uSn)*(.7+.5*n2),dy*.8);}
      vec2 cd=vW.xz-uCar.xy;cd=abs(vec2(cd.x*uCar.w-cd.y*uCar.z,cd.x*uCar.z+cd.y*uCar.w));float und=(1.-smoothstep(.45,1.15,cd.x))*(1.-smoothstep(1.2,2.15,cd.y))*(1.-smoothstep(.7,1.5,uCy-vW.y));{vec2 wd=(cd-vec2(.71,1.1))*vec2(4.2,2.5);und=max(und*.9,exp(-dot(wd,wd))*(1.-smoothstep(.7,1.1,uCy-vW.y)));}{float up_=uCy-vW.y;und=max(und,.62*smoothstep(.85,1.5,up_)*(1.-smoothstep(2.4,5.5,up_))*(1.-smoothstep(.35,1.5,cd.x))*(1.-smoothstep(1.2,2.7,cd.y)));}diffuseColor.rgb*=1.-.8*und;`)
     .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directSpecular=min(reflectedLight.directSpecular,vec3(.55));')
     .replace('#include <roughnessmap_fragment>',`float roughnessFactor=mix(mix(.92,mix(.82,.42-.10*trk,damp),as),.04,film);roughnessFactor=mix(roughnessFactor,mix(.93,mix(mix(.86,.60,uZd.x),.60,pz),as),sn);roughnessFactor=mix(roughnessFactor,.17,iz_);roughnessFactor=mix(roughnessFactor,.95,und*.8);`)
     .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      {vec2 g=-nt.xy*mix(1.5,.8,as)*(1.-.94*film);if(vd<18.&&uRn>.05)g+=rip(p*1.4,uT)*.34*uRn*max(film,as*.35*damp);
      normal=normalize(normal+(viewMatrix*vec4(-g.x,0.,-g.y,0.)).xyz);}`)
     .replace('#include <aomap_fragment>',`#include <aomap_fragment>
      // откос трамплина смотрит прямо в фары: сверху свет поджат, чтобы снег не выгорал
      if(vH<-.01){vec3 q_=reflectedLight.directDiffuse;float x_=max(q_.r,max(q_.g,q_.b))/.40;x_*=x_;reflectedLight.directDiffuse/=mix(1.,sqrt(sqrt(1.+x_*x_)),smoothstep(.01,.2,-vH));}
      // искры на снегу и свет в толще: на свету теплее, в тени и впадинах синее
      if(sn>.01){reflectedLight.directDiffuse*=1.+kl_;reflectedLight.directDiffuse=snMax_(reflectedLight.directDiffuse,dot(diffuseColor.rgb,vec3(.333)),hS,sn);snLit_(reflectedLight.directDiffuse,reflectedLight.indirectDiffuse,sn,hS);if(uNt*as*uZd.w>.01){vec3 d_=reflectedLight.directDiffuse,i_=reflectedLight.indirectDiffuse;reflectedLight.indirectDiffuse=mix(i_,vec3(dot(i_,vec3(.25,.55,.20)))*vec3(1.015,.985,1.01),uZd.w*uNt*as*uSn*(1.-smoothstep(.0,.3,(d_.r-d_.b)/(d_.r+1e-4))*smoothstep(.0,.6,d_.g/(i_.g+d_.g+1e-4))));}`+KOL.lit+`if(vd<34.&&uQ>.5)reflectedLight.directDiffuse+=snS_(reflectedLight.directDiffuse,reflectedLight.indirectDiffuse)*snG_(vW.xz,J_,geometry.viewDir,vd)*snT_(vW.xz)*sn*(1.-(.6+.12*uNt)*as)`+KOL.c('*(1.-.8*max(ks_,kd_.x*kw_))','')+`;if(uGt>.01&&a<30.){// цветные отсветы гирлянд: бегут под нитями поперёк дороги и кругом у ёлки
vec2 g_=q.y-uGr.xz;g_*=g_;float k_=dot(exp(-g_*.075),uGr.yw)*smoothstep(11.,7.,a),f_=q.x/1.55;if(pz>.01){vec2 z=q-vec2(-9.4,3918.);float r=length(z),o_=floor(r/2.1),y_=r/2.1-o_-.5;if(r<17.){k_+=.36*pz*smoothstep(16.,8.,r)*smoothstep(3.,5.,r)*(1.-4.*y_*y_)*(1.-4.*y_*y_);f_=atan(z.y,z.x)*floor(o_*1.05+1.)+o_*.5;}}
if(k_>.01){float i_=floor(f_),x_=f_-i_-.5,m=mod(i_,5.);vec3 c_=m<.5?vec3(1.,.13,.07):m<1.5?vec3(1.,.52,.12):m<2.5?mix(vec3(.13,.92,.30),vec3(1.,.40,.16),pz):m<3.5?vec3(.14,.42,1.):vec3(1.,.78,.46);reflectedLight.directDiffuse+=diffuseColor.rgb*c_*(k_*uGt*(1.-4.*x_*x_)*(1.-4.*x_*x_)*(.75+.25*sin(uT*2.6+i_*1.9))*sn*(.35+1.3*hS)*.95);}}}
      reflectedLight.directSpecular=mix(reflectedLight.directSpecular,min(reflectedLight.directSpecular,vec3(.22))*(1.-iz_),uSn);/* луна в наледи давала белую сыпь за колесом */
      if(iz_>.03&&uLn>.5)reflectedLight.directSpecular+=lampG_(cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz,wN_,normalize((vec4(-vViewPosition,0.)*viewMatrix).xyz))*iz_;`)
     .replace('#include <tonemapping_fragment>',`{float nv=clamp(dot(normalize(vViewPosition),normal),0.,1.),rf_=(1.-und)*(film*(.03+.72*pow(1.-nv,4.))+as*damp*(1.-film)*(1.-.8*sn)*.42*pow(1.-nv,6.));`+KOL.far+`gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor*1.02,rf_);gl_FragColor.a=4.+min(rf_*1.25+(max(gS_,.10*ice*mix(uZd.x,1.,pz))+.55*iz_)*pow(1.-nv,3.),.95);}\n#include <tonemapping_fragment>`)};
  return m}
// две ближние нити гирлянд поперёк дороги: где и как ярко. По ним шейдер снега кладёт цветные отсветы
let GN_=null,GL_n=0;function grStep(on){if(GL_n!==LAMPS.length){GL_n=LAMPS.length;GN_=LAMPS.filter(l=>l.ny&&Math.abs(l.x-cx(l.z))<.02&&l.i===2.2&&l.z<FIN+26);for(const l of GN_)l.nt_=1}
  const v=U.gr.value,z=cam.position.z,L=GN_.map(l=>[l.z-z,l]).filter(e=>e[0]>-9&&e[0]<70&&!e[1].off).sort((a,b)=>a[0]-b[0]);U.gt.value=NY.on&&uSnOn()?on:0;const g=DEMO.dark?DEMO.dark.value:-1e5,k=e=>e&&!(e[1].z<g)?1-sst(45,66,e[0]):0;v.set(L[0]?L[0][1].z:-1e4,k(L[0]),L[1]?L[1][1].z:-1e4,k(L[1]))}
const uSnOn=()=>U.snow.value>.05;
const chunks=[];let colsU;
const chunkAt=s=>chunks[clamp(Math.floor((s-S0)/CH),0,chunks.length-1)];
const poleLip=(s,u)=>{const z=poleZ(s);return z&&u<-12&&Math.abs(u-poleC(z,s))<PHW-1&&z.j.some(j=>s>j[0]-.75&&s<j[0]+.05)};let ibU;
async function buildTerrain(scene){
  const out=[6.3,7,7.8,8.7,9.7,10.8,12,13.4,16,20,27,38,55,80,120,190];colsU=[];
  for(const o of out.slice().reverse())colsU.push(-o);for(let j=-29;j<=29;j++)colsU.push(j*.2);colsU.push(...out);
  // у объездов сетка справа от дороги гуще: метр с четвертью, иначе трамплины вышли бы гранёными
  const colsP=[...colsU.filter(u=>u<-42),...Array.from({length:27},(_,i)=>-42+i*1.25),...colsU.filter(u=>u>-9)],grid_=n=>{const I=[];for(const st of LEGKO?[1,3]:[1]/* телефону второй список, каждый третий ряд: вдали треугольников втрое меньше */)for(let i=0;i<NR-1;i+=st)for(let j=0;j<n-1;j++){const a=i*n+j,b=a+n*st;I.push(a,b,a+1,a+1,b,b+1)}return new THREE.BufferAttribute(new Uint16Array(I),1)},ibP=grid_(colsP.length),colsF=[...colsU.filter(u=>u<-62),...Array.from({length:40},(_,i)=>-58.75+i*1.25),...colsU.filter(u=>u>-9)],ibF=grid_(colsF.length),dense=q=>{const s=S0+q*CH;return POLES.some(z=>z.b>s&&z.a<s+CH)};// в лесу столбцы идут за осью просеки: у неё шаг .2, дальше до самых крайних дорог ровно .36 (на телефоне .5)
  const wdn=matchMedia('(pointer:coarse)').matches?.5:.36,wn=Math.round(38.2/wdn),wo=[47,51,56,62,69,78,90,120,190],colsW=[...wo.slice().reverse().map(o=>-o),...Array.from({length:wn},(_,i)=>-5.8-38.2*(1-i/wn)),...Array.from({length:59},(_,i)=>(i-29)*.2),...Array.from({length:wn},(_,i)=>5.8+38.2*(i+1)/wn),...wo],wood=(s0)=>s0>=TRL.W0&&s0<TRL.W1,
   // издали хватает каждого третьего ряда; крайние ряды общие с соседом, щелей нет
   ibW=(()=>{const I=[],n=colsW.length;for(const st of[1,3])for(let i=0;i<NR-1;i+=st)for(let j=0;j<n-1;j++){const a=i*n+j,b=a+n*st;I.push(a,b,a+1,a+1,b,b+1)}return new THREE.BufferAttribute(new Uint16Array(I),1)})();
  const nU=colsU.length,mat=terrainMat();ibU=grid_(nU);
  for(let q=0;q<(S1-S0)/CH;q++){window.ZAST&&await ZAST.mig();const trl=S0+q*CH>=TRA&&S0+q*CH<TRB,dn=dense(q),fw=dn&&S0+q*CH<FZ.b,wd=trl&&wood(S0+q*CH),cols=wd?colsW:fw?colsF:dn?colsP:colsU,nc=cols.length,ib=wd?ibW:fw?ibF:dn?ibP:ibU,c={q,s0:S0+q*CH,group:new THREE.Group()},n=nc*NR,H=new Float32Array(nc*(NR+2)),P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),W=new Float32Array(n),V=new Float32Array(n*2);
    for(let i=-1;i<=NR;i++){const s=c.s0+i*DS;for(let j=0;j<nc;j++)H[(i+1)*nc+j]=base(s,trl?TRL.col(s,cols[j]):cols[j]);
      // край частой лесной сетки повторяет редкую сетку соседа, иначе на стыке видна щель
      if(wd&&(i===0&&!wood(c.s0-CH)||i===NR-1&&!wood(c.s0+CH)))for(let j=0,m=0;j<nc;j++){const u=TRL.col(s,cols[j]);while(m<nU-2&&TRL.col(s,colsU[m+1])<=u)m++;const a=TRL.col(s,colsU[m]),b=TRL.col(s,colsU[m+1]);H[(i+1)*nc+j]=lerp(base(s,a),base(s,b),clamp((u-a)/(b-a),0,1))}
      // шов с редкой сеткой соседа: высоты по его точкам, иначе видна щель
      if(dn&&(i===0&&!dense(q-1)||i===NR-1&&!dense(q+1)))for(let j=0;j<nc;j++){const u=cols[j];let m=0;while(m<nU-2&&colsU[m+1]<=u)m++;const a=colsU[m],b=colsU[m+1];H[(i+1)*nc+j]=lerp(base(s,a),base(s,b),(u-a)/(b-a))}}
    for(let i=0;i<NR;i++){const s=c.s0+i*DS,x0=cx(s),cd=cxd(s),op=openK(s);for(let j=0;j<nc;j++){const u=trl?TRL.col(s,cols[j]):cols[j],k=i*nc+j,h=(i+1)*nc+j,a=Math.abs(u),jl=Math.max(0,j-1),jr=Math.min(nc-1,j+1);
      const du=(H[(i+1)*nc+jr]-H[(i+1)*nc+jl])/(wd?TRL.col(s,cols[jr])-TRL.col(s,cols[jl]):cols[jr]-cols[jl]),ds=(H[h+nc]-H[h-nc])/(2*DS),nx=-du,nz=-(ds-(trl?cd+TRL.col(s+.5,cols[j])-TRL.col(s-.5,cols[j]):cd)*du),l=1/Math.hypot(nx,1,nz);
      P[k*3]=x0+u;P[k*3+1]=H[h];P[k*3+2]=s;N[k*3]=nx*l;N[k*3+1]=l;N[k*3+2]=nz*l;V[k*2]=trl?300+cols[j]:u;V[k*2+1]=s;const pk=dn&&a>EDGE+.3?poleK(s,u):0;W[k]=a<EDGE+.3?Math.min(1,holeAt(s,u)/.13):pk?-pk*(poleLip(s,u)?1:.4):0;
      C[k*3]=Math.max(op,pk,fw?fieldE(s,u):0,1-sst(10.5,14.5,a+noise(s*.1,u*.2)*1.5));C[k*3+1]=Math.max(flatK(s,u)*sst(6,7,a)*(1-sst(19,24,a)),pk*.42*sst(7,10,a));C[k*3+2]=noise((x0+u)*.09,s*.09)*.5+.5;if(trl){C[k*3]=.25;if(s<4336)C[k*3+1]=.8*(1-sst(2.2,4,Math.abs(cols[j])));else{C[k*3+1]=.8*TRL.pack(s,u);V[k*2]=300+TRL.rut()}}}}
    const g=new THREE.BufferGeometry(),A=(n,a,z)=>g.setAttribute(n,new THREE.BufferAttribute(a,z));A('position',P,3);A('normal',N,3);A('color',C,3);A('hol',W,1);A('us',V,2);g.setIndex(ib);if(wd||LEGKO){c.lg=[(nc-1)*(NR-1)*6,(nc-1)*(NR-1)*2];g.setDrawRange(0,c.lg[0])}
    c.mesh=new THREE.Mesh(g,mat);c.mesh.receiveShadow=true;g.computeBoundingBox();g.bx=g.boundingBox.clone().expandByScalar(8);c.mesh.renderOrder=1;c.group.add(c.mesh);scene.add(c.group);chunks.push(c)}}

// --- лес
const solids=[]; // {x,z,r}: во что можно врезаться
const LODS={hi:[0,46],lo:[46,125],mid:[0,125],imp:[125,1e9],near:[0,40]};
// куски мира проверяем по коробке, она стоит в мировых осях. Шар вокруг куска сорок на двести метров цеплял кадр почти всегда, а лишние вызовы и вершины стоили лесу 3 мс рывком
{const F=THREE.Frustum.prototype,f=F.intersectsObject;F.intersectsObject=function(o){const b=o.geometry&&o.geometry.bx;return b?b.ten?b.ten(this,o)/* тени деревьев, zem.js */:this.intersectsBox(b):f.call(this,o)}}
const instM={M:new THREE.Matrix4(),Q:new THREE.Quaternion(),E:new THREE.Euler(),P:new THREE.Vector3(),Z:new THREE.Vector3(),C:new THREE.Color()};
function inst(c,geo,mat,arr,shadow,lod,tt=-1){if(!arr.length)return;if(lod==='hi'||lod==='lo'||lod==='mid')arr=arr.slice().sort((a,b)=>b.z-a.z);/* от дальних к ближним: что за спиной, zem.js отрежет счётом */const{M,Q,E,P,Z,C}=instM,m=new THREE.InstancedMesh(geo,mat,arr.length);arr.forEach((t,i)=>{E.set(t.tx||0,t.a||0,t.tz||0);const k=t.k||1;M.compose(P.set(t.x,t.y,t.z),Q.setFromEuler(E),Z.set(t.sx||k,k,t.sz||t.sx||k));m.setMatrixAt(i,M);if(t.c)m.setColorAt(i,C.setRGB(...t.c))});
  // общая сетка в своей обёртке со своей коробкой: куски за спиной и вне света не рисуются (см. inView ниже)
  {if(!geo.boundingSphere)geo.computeBoundingSphere();const g=new THREE.BufferGeometry(),r=geo.boundingSphere.center.length()+geo.boundingSphere.radius,A=m.instanceMatrix.array,b=g.bx=new THREE.Box3(),v=new THREE.Vector3();g.index=geo.index;g.attributes=geo.attributes;g.groups=geo.groups;g.userData=geo.userData;
   for(let i=0;i<A.length;i+=16){const q=2+r*Math.sqrt(Math.max(A[i]**2+A[i+1]**2+A[i+2]**2,A[i+4]**2+A[i+5]**2+A[i+6]**2,A[i+8]**2+A[i+9]**2+A[i+10]**2));b.expandByPoint(v.set(A[i+12]-q,A[i+13]-q,A[i+14]-q));b.expandByPoint(v.set(A[i+12]+q,A[i+13]+q,A[i+14]+q))}
   m.geometry=g;m.frustumCulled=true}
  m.sh=!!shadow;m.castShadow=m.sh;if(shadow&&mat.alphaTest)m.customDepthMaterial=mat.userData.dm||(mat.userData.dm=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:mat.map,alphaTest:mat.alphaTest}));m.receiveShadow=true;m.full=arr.length;c.group.add(m);(c.inst=c.inst||[]).push(m);m.lod=lod;m.tt=tt;m.zs=tt<0?undefined:null;m.cut_=0;m.fi=geo.index;m.z0=1e9;m.z1=-1e9;for(const t of arr){m.z0=Math.min(m.z0,t.z);m.z1=Math.max(m.z1,t.z)}return m}
// дальние деревья: плоские картинки, снятые с тех же моделей при запуске
function bakeTrees(R,list){const W=256,H=512,n=list.length,T=new THREE.WebGLRenderTarget(W*n,H,{minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:true,encoding:THREE.sRGBEncoding});
  const sc=new THREE.Scene(),ca=new THREE.OrthographicCamera(-1,1,1,0,-30,30),out=[];const cc=new THREE.Color();R.getClearColor(cc);const ca0=R.getClearAlpha(),ac=R.autoClear;R.autoClear=false;R.setRenderTarget(T);R.setClearColor(0x57502a,0);R.clear();
  list.forEach((parts,i)=>{const ms=parts.map(([g,m])=>{const b=new THREE.MeshBasicMaterial({map:m.map,alphaTest:m.alphaTest?.38:0,vertexColors:m.vertexColors,side:THREE.DoubleSide,color:m.color});const o=new THREE.Mesh(g,b);sc.add(o);g.computeBoundingBox();return o});
    const h=Math.max(...parts.map(p=>p[0].boundingBox.max.y))*1.02,w=Math.max(...parts.map(p=>Math.max(p[0].boundingBox.max.x,-p[0].boundingBox.min.x)))*1.02;ca.left=-w;ca.right=w;ca.top=h;ca.bottom=0;ca.updateProjectionMatrix();T.viewport.set(W*i,0,W,H);R.setRenderTarget(T);R.clearDepth();R.render(sc,ca);ms.forEach(o=>{sc.remove(o);o.material.dispose()});
    const g=new THREE.PlaneGeometry(w*2,h).translate(0,h/2,0),uv=g.attributes.uv;for(let k=0;k<4;k++)uv.setX(k,(i+.01+uv.getX(k)*.98)/n);g.userData.tile=[i/n,(i+1)/n];out.push(g)});
  R.setRenderTarget(null);R.setClearColor(cc,ca0);R.autoClear=ac;
  const m=std({map:T.texture,alphaTest:.42,roughness:1,snow:'((vUv.x>.5?.86:.30)+.35*vUv.y)'});const iX=window.PLAV?'(position.x*instanceMatrix[0].z)':'position.x',iY=window.PLAV?'(position.y*instanceMatrix[2].x)':'position.y';/* все породы одним вызовом, см. PLAV.imp */m.onBeforeCompile=s=>{if(window.PLAV)s.vertexShader=s.vertexShader.replace('#include <uv_vertex>','vUv=vec2(mix(instanceMatrix[0].x,instanceMatrix[0].y,uv.x),uv.y);');s.vertexShader=s.vertexShader.replace('#include <defaultnormal_vertex>',`vec3 transformedNormal=normalize((viewMatrix*vec4(0.,.8,0.,0.)).xyz+vec3(${iX}*.12,0.,.5));`).replace('#include <project_vertex>',`vec4 wc=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);float ik=length(instanceMatrix[1].xyz);wc.y+=${iY}*ik;vec4 mvPosition=viewMatrix*wc;mvPosition.x+=${iX}*ik;gl_Position=projectionMatrix*mvPosition;`);
    s.fragmentShader=s.fragmentShader.replace('#include <alphatest_fragment>',`{vec2 dx=dFdx(vUv)*vec2(${W*n}.,${H}.),dy=dFdy(vUv)*vec2(${W*n}.,${H}.);diffuseColor.a*=1.+.32*max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy))));}\n#include <alphatest_fragment>`).replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=.05;')};m.customProgramCacheKey=()=>'imp';
  return{geos:out,mat:m}}
function buildForest(scene,R){
  const F=(map,o)=>std({map:TX[map],alphaTest:.45,snow:map==='birch'?.94:map==='fir'?.62:.70,side:THREE.DoubleSide,roughness:.8,vertexColors:true,...o});
  const needleM=sway(F('fir',{normalMap:TX.fir_n,normalScale:new THREE.Vector2(.8,.8),roughness:.7}),.0008,2048),leafM=sway(F('birch',{roughness:.55}),.001,1024),grassM=sway(F('grass',{color:0xc4bd92,roughness:.55}),.09,1024),fernM=sway(F('fern',{color:0xc9b98c}),.05,1024);
  needleM.color.setRGB(1.05,1,.84);leafM.color.setRGB(1.30,1.45,.72);
  const trunkM=std({frost:'.15',map:TX.bark_d,normalMap:TX.bark_n,roughness:.8}),birchM=sway(std({frost:'step(vColor.r,.5)*.8',map:TX.birchbark,roughness:.7,vertexColors:true}),.001,512),rockM=std({map:TX.rock_d,normalMap:TX.rock_n,normalScale:new THREE.Vector2(1,-1),roughness:.6,color:0xc8c8c8});
  const firH=[0,1,2].map(t=>firGeo(t,1)),firL=[0,1,2].map(t=>firGeo(t,0)),trG=[0,1,2].map(firTrunk),bir=[0,1,2].map(birchGeo).map(([a,b])=>[ZEM.birch(a),ZEM.leaf(b)]),gr=[0,1,2,3].map(grassGeo).map(ZEM.grass),rocks=['rock01','rock03','rock06'].map(scanGeo),fern=['ferna','fernc','fernd'].map(scanGeo);
  const I=bakeTrees(R,[...firL.map((g,i)=>[[g,needleM],[trG[i],trunkM]]),...bir.map(b=>[[b[1],leafM],[b[0],birchM]])]);
  const split=(a,n)=>Array.from({length:n},(_,k)=>a.filter((_,i)=>i%n===k)),by=(a,v)=>a.filter(t=>t.v===v),strip=(a,n,s0)=>{const o=Array.from({length:n},()=>[]);a.forEach((t,i)=>o[clamp(Math.floor((t.z-s0)/CH*n+(hash(i,n)-.5)*.5),0,n-1)].push(t));return o}/* каждая порода в своей полосе поперёк дороги: полоса за спиной не рисуется, дальняя реже и проще */;
  for(const c of chunks){const fir=[],br=[],gra=[],sto=[],fe=[],far=[],bush=[];const mid=c.s0+CH/2,L=land(mid);
    const put=(s,u,only,k0=1)=>{const x=cx(s)+u,l=c.tr=c.tr||[];for(const t of l)if((t[0]-x)**2+(t[1]-s)**2<3.4)return;l.push([x,s]);
      const w=noise(s*.012,u*.03+7),b=only==='b'||(only!=='f'&&rnd()<.68+.5*w),k=(.72+rnd()*.62)*k0,g=.72+rnd()*.42,y=rnd();const t={x,z:s,y:base(s,u)-.12,k,u,a:rnd()*6.28,tx:(rnd()-.5)*.07,tz:(rnd()-.5)*.07,v:(rnd()*3)|0,c:b?(y<.70?[1.1*g,1.0*g,.55*g]:y<.82?[1.2*g,.74*g,.40*g]:[.72*g,1.0*g,.55*g]):[g,g,g*.94]};
      if(W&&TRL.vid(s,u))return;(b?br:fir).push(t);if(Math.abs(u)<(W?62:45)&&!poleIn(s,u,3))solids.push({x,z:s,r:(b?.15:.2)*k+.05,k:'tree'})};
    const bad=(s,u)=>BAZA.near(s,u,5.5)||flatK(s,u)>.2&&Math.abs(u)<26||L==='dps'&&u<0&&u>-34||L==='street'&&Math.abs(u)<44&&s>PZ0-14&&s<PZ1+14||TRL.keep(s,u);
    const W=c.s0>=TRL.W0&&c.s0<TRL.W1;if(W)TRL.plant(c,put,bad,bush,rnd);else{
    for(const sd of[1,-1]){
      if(L==='wood'){for(let i=0;i<8;i++){const s=c.s0+(i+rnd()*.8)*5,u=sd*(12.6+rnd()*2.6);if(!bad(s,u))put(s,u,rnd()<.75?'b':0)}for(let i=0;i<36;i++){const s=c.s0+rnd()*CH,u=sd*(14.5+Math.pow(rnd(),1.3)*44);if(!bad(s,u))put(s,u)}}
      else if(L==='city'){for(let i=0;i<4;i++)put(c.s0+(i+.5)*10,sd*(13.5+rnd()),'b',.8);for(let i=0;i<5;i++)far.push([c.s0+rnd()*CH,sd*(48+rnd()*40)])}
      else if(L==='street'){for(let i=0;i<14;i++){const s=c.s0+rnd()*CH,u=sd*(14+rnd()*30);if(!bad(s,u))put(s,u)}for(let i=0;i<9;i++)far.push([c.s0+rnd()*CH,sd*(88+rnd()*40)])}
      else if(L==='dacha'){for(let i=0;i<3;i++)put(c.s0+rnd()*CH,sd*(30+rnd()*16),0,.85);for(let i=0;i<17;i++)far.push([c.s0+rnd()*CH,sd*(62+rnd()*40)])}
      else if(L==='dps'||L==='market'){for(let i=0;i<22;i++){const s=c.s0+rnd()*CH,u=sd*(28+rnd()*32);if(!(L==='dps'&&sd<0&&u>-36))put(s,u)}if(L==='dps'&&sd>0)for(let i=0;i<9;i++)put(c.s0+rnd()*CH,13+rnd()*14)}
      else{if(rnd()<.5)put(c.s0+rnd()*CH,sd*(14+rnd()*3),'b',.95);for(let i=0;i<30;i++)far.push([c.s0+rnd()*CH,sd*(128+rnd()*50+18*noise(c.s0*.01,sd*9))])}
      for(let i=0;i<9;i++){const s=c.s0+rnd()*CH,u=sd*(11+rnd()*14);if(bad(s,u))continue;const b=rnd()<.6,g=.75+rnd()*.4;bush.push({x:cx(s)+u,y:base(s,u)-.04,z:s,k:b?.16+rnd()*.2:.13+rnd()*rnd()*.3,a:rnd()*6.28,v:(rnd()*3)|0,b,c:b?[g*1.1,g*(.8+rnd()*.25),g*.55]:[g,g*1.04,g]})}}
    // вдоль тропы ели стоят стеной: заблудиться негде
    if(c.s0>=TRA&&c.s0<TRB)for(let i=0;i<15;i++)for(const sd of[1,-1]){const s=c.s0+(i+rnd())*CH/15,u=TRL.c(s)+sd*(7+rnd()*rnd()*7);if(!bad(s,u))put(s,u,rnd()<.82?'f':'b',.95)}
    }
    const ng=L==='wood'?1000:L==='field'?1500:1050;for(let i=0;i<ng;i++){const s=c.s0+rnd()*CH,a=W?6.6+rnd()*40:6.6+Math.pow(rnd(),1.7)*(L==='wood'?12:26),u=a*(rnd()<.5?1:-1);if(plaza(s)>.05&&a<PZU+1.5||TRL.keep(s,u,2.6)||noise(s*.22,u*.35+30)<-.3-.1*rnd()||flatK(s,u)>.25&&a<23&&rnd()<.97)continue;const g=.62+rnd()*.62,w=rnd();gra.push({x:cx(s)+u,y:base(s,u)-.03,z:s,k:(.55+rnd()*.95)*sst(6,9,a)*1.15+.25,a:rnd()*6,c:w<.5?[g,g*.92,g*.62]:[g*.72,g*.9,g*.5]})}
    for(let i=0;i<5;i++){const s=c.s0+rnd()*CH,u=(7.5+rnd()*9)*(rnd()<.5?1:-1);if(!bad(s,u))sto.push({x:cx(s)+u,y:base(s,u)-.05,z:s,k:.12+rnd()*rnd()*.5,a:rnd()*6})}
    if(L==='wood')for(let i=0;i<26;i++){const s=c.s0+rnd()*CH,u=(11.5+rnd()*9)*(rnd()<.5?1:-1),g=.7+rnd()*.5;if(W&&TRL.keep(s,u,2.6))continue;fe.push({x:cx(s)+u,y:base(s,u)-.02,z:s,k:1+rnd()*.9,a:rnd()*6,c:[g*(1.1+rnd()*.35),g*.95,g*.55]})}
    // просека под объезд: список посадок тот же, лишнее просто не ставим
    if(POLES.some(z=>z.b>c.s0&&z.a<c.s0+CH))for(const[a,m]of[[fir,3],[br,3],[bush,1.6],[sto,1],[fe,.6],[gra,.2]]){let n=0;for(const t of a)if(!poleIn(t.z,t.x-cx(t.z),m))a[n++]=t;else if(m===3&&t.u<-15&&t.z<FZ.b){const h=hash(t.z*9|0,t.u*7|0);t.u=-61-h*h*34;t.x=cx(t.z)+t.u;t.y=base(t.z,t.u)-.15;t.k*=1.15;a[n++]=t}/* лес с просеки уходит за дальний край поля */a.length=n}
    const hi_=t=>W?Math.abs(TRL.near(t.z,t.u).d)<8.5:Math.abs(t.u)<19,nr=fir.filter(hi_),fr=fir.filter(t=>!hi_(t));
    for(let v=0;v<3;v++){inst(c,firH[v],needleM,by(nr,v),1,'hi',v);inst(c,firL[v],needleM,by(nr,v),1,'lo',v);inst(c,firL[v],needleM,by(fr,v),1,'mid',v);inst(c,trG[v],trunkM,by(fir,v),1,'mid',3+v);inst(c,bir[v][0],birchM,by(br,v).map(t=>({...t,c:[.9,.9,.88]})),1,'mid',6+v);inst(c,bir[v][1],leafM,by(br,v),1,'mid',9+v);
      inst(c,firL[v],needleM,by(bush,v).filter(t=>!t.b),0,'near2');const bb=by(bush,v).filter(t=>t.b);inst(c,bir[v][1],leafM,bb,0,'near2');
      inst(c,I.geos[v],I.mat,by(fir,v),0,'imp');inst(c,I.geos[3+v],I.mat,by(br,v),0,'imp');
      const fa=far.filter((_,i)=>i%3===v).map(([s,u])=>{const g=.7+rnd()*.45,b=rnd()<.6;return{x:cx(s)+u,y:base(s,u)-.2,z:s,k:.8+rnd()*.6,b,c:b?[1.1*g,1.0*g,.55*g]:[g,g,g*.94]}});inst(c,I.geos[v],I.mat,fa.filter(t=>!t.b),0);inst(c,I.geos[3+v],I.mat,fa.filter(t=>t.b),0);
      inst(c,rocks[v],rockM,split(sto,3)[v],0,'near2');inst(c,fern[v],fernM,strip(fe,3,c.s0)[v],0,'thin')}
    strip(gra,4,c.s0).forEach((a,i)=>inst(c,gr[i],grassM,a,0,'thin'));
    if(window.PLAV)PLAV.imp(c,I);if(c.s0+CH===TRB)seed=2131426882}/* лес с дорогами тратит свои случайные числа: дальше всё растёт там же, где росло */
  TRL.fir={g:firL,m:needleM,tg:trG,tm:trunkM};ZEM.trees(scene,[...firL.map(g=>[g,needleM]),...trG.map(g=>[g,trunkM]),...bir.map(b=>[b[0],birchM]),...bir.map(b=>[b[1],leafM])])}
function lodChunk(c,d){if(!ZEM.ground(c,d)&&c.lg){const f=d>(LEGKO?30:post.q?52:26);c.mesh.geometry.setDrawRange(f?c.lg[0]:0,c.lg[f?1:0])}const q=LEGKO&&post.q<2?0:post.q,L=q>1?46:q?26:LEGKO?12:0,I=q>1?ZEM.on?104:125:q?85:LEGKO?60:VST.les||55,sh=d<(LEGKO?24:VST.ten||58);/* телефон: одно и то же на любой ступени качества, иначе лес переключался вместе с ней. «Полная» бывает только рукой: она полная и тут */
  const T_=ZEM.shade(),cz=cam.position.z;c.sh=sh;for(const m of c.inst||[]){const k=m.lod;m.castShadow=m.sh&&sh&&!(T_&&m.tt>=0);if(!k)continue;
    if(k==='hi')m.visible=d<L;else if(k==='lo')m.visible=d>=L&&d<I;else if(k==='mid'){m.visible=d<I;const f=m.geometry.userData.far;if(f)m.geometry.index=d<(LEGKO?22:30)||!ZEM.on?m.fi:f}else if(k==='imp')m.visible=d>=I;else if(k==='near2'){m.visible=d<(q>1?90:q?55:30);const f=m.geometry.userData.far;if(f)m.geometry.index=d<26||!ZEM.on?m.fi:f}
    else if(k==='thin'){const on=ZEM.on/* выключенный zem.js рисует как раньше: так их сравнивают */,e=on?Math.max(0,m.z0-cz,cz-m.z1):d,u=m.geometry.userData;m.visible=e<(q>1?on?165:150:q?on?105:90:LEGKO?on?70:60:on?55:45);m.count=Math.ceil(m.full*(e<(on?36:26)?1:e<(on?70:60)?.6:.28)*(q>1?1:q?.6:LEGKO?.45:.3));if(u.mid)m.geometry.index=e<8||!on?m.fi:e<34?u.mid:u.far}}
  for(const o of c.props||[])o.traverse?o.visible=d<(o.far||320):0}

// --- небо, свет, погода
let sun,hemi,sky,rain,scene_;U.rain={value:0};
function buildSky(scene,renderer){scene_=scene;scene.fog=new THREE.FogExp2(0x9aa3a4,.0042);
  sky=new THREE.Mesh(new THREE.SphereGeometry(800,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new THREE.Color()},b:{value:new THREE.Color()},gc:{value:new THREE.Color(1,.8,.52)},h0:{value:new THREE.Color()},h1:{value:new THREE.Color()},st:{value:0},mo:{value:0},dk:{value:1},cc:{value:0},fg:{value:0},cl:{value:0},sd:{value:new THREE.Vector3(0,1,0)},uT:U.t,m:{value:TX.sky},kn:{value:null},ny:{value:0},au:{value:0},qq:{value:1},pxs:{value:.0016},dd:{value:new THREE.Vector4(0,0,1,0)}},/* небо рисуем последним и на самой дальней глубине: закрытое землёй и домами видеокарта не считает */
    vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w;}',
    fragmentShader:GL+`uniform vec3 a,b,sd,gc,h0,h1;uniform float uT,cl,st,mo,dk,cc,fg;uniform sampler2D m;varying vec3 p;
// новогодняя ночь: звёзды, Млечный Путь, сияние лентами, облака с подсветкой, ореол у луны, зарево городов и лес на горизонте. Клочья берём из картинки метели (purga.js), поэтому дешевле прежнего неба. qq 0: простая картинка и телефон
uniform sampler2D kn;uniform float ny,au,qq,pxs;uniform vec4 dd;
float zer_(float u){return abs(fract(u)*2.-1.);}
vec3 lenta_(float m,float e,vec4 k){vec4 w=texture2D(kn,vec2(m*k.x+uT*.0010,k.y+uT*.0004));float h=e-k.z-k.w*(w.x-.5)-.13*(w.y-.5),r=smoothstep(.22,.80,texture2D(kn,vec2(m*k.x*6.3+w.x*.9-uT*.0021,k.y+.3+h*.10+uT*.0013)).x),p=smoothstep(.30,.68,texture2D(kn,vec2(m*1.7+h*(.14+1.1*(w.y-.5))-uT*.0013,k.y+.61)).x);
 float f=smoothstep(-.030,.060,h)*exp(-max(h,0.)*mix(11.,4.2,r))*(.42+.95*r*r)*(.14+.86*p);return mix(mix(vec3(.92,.12,.40),vec3(.10,1.,.46),smoothstep(-.018,.062,h)),vec3(.42,.22,.95),.75*smoothstep(.12,.42,h))*f;}
vec3 zima_(vec3 d){float e=max(d.y,0.),sm=max(dot(d,sd),0.),m=zer_(atan(d.x,d.z)*.159155+.21);
 vec2 q=d.xz/(e+.13);float w=texture2D(kn,q*.045+uT*vec2(.0011,.0005)).x,n=w*.6+texture2D(kn,q*.13+w*.1-uT*vec2(.0006,.0014)).y*.4,c=smoothstep(.45,.64,n+(1.-cl)*.07)*smoothstep(.0,.12,d.y);
 vec3 k=mix(vec3(.013,.024,.050),vec3(.0032,.0058,.018),smoothstep(0.,.60,e));
 {vec3 g=d*92.,i=floor(g);float r=h2(i.xy+i.z*vec2(37.17,11.7));if(r>.962){float h=fract(r*977.3),z=max(.085+.09*h*h,pxs*74.);vec3 o=vec3(h,fract(r*313.7),fract(r*571.1))*.5-.25;k+=mix(vec3(.75,.86,1.),vec3(1.,.86,.66),step(.8,fract(r*131.)))*(.16+3.2*h*h*h*h)*smoothstep(z,z*.25,length(g-i-.5-o))*(.75+.25*sin(uT*2.3+r*7919.))*smoothstep(.02,.22,d.y)*min(1.,.012/(z*z));}}
 if(qq>.5){float b=dot(d,vec3(.0952,-.8762,.4724));k+=vec3(.016,.019,.030)*exp(-b*b*26.)*(.25+1.3*texture2D(kn,vec2(dot(d,vec3(-.9635,.0381,.2650))*.55,b*1.3)).y)*smoothstep(.05,.3,e);}
 vec3 A=lenta_(m,e,vec4(.85,.13,.150,.30));if(qq>.5)A+=lenta_(m,e,vec4(1.35,.57,.330,.36))*.75;A*=au*(1.-dd.w*smoothstep(.965,.995,dot(d,dd.xyz)));k+=A*.46;
 // ореол: тёплое кольцо вплотную и бледное морозное подальше
 float mo_=cl*dk*mo;k+=mo_*(vec3(.24,.29,.38)*pow(sm,90.)*.55+vec3(.17,.12,.08)*exp(-pow((sm-.9936)/.0016,2.))*.22+vec3(.05,.07,.11)*(pow(sm,7.)*.40+.42*exp(-pow((sm-.927)/.010,2.))));
 // зарево: большой город позади, два поменьше впереди по сторонам
 vec2 a_=normalize(d.xz+1e-4);float z_=exp(-e*9.)*(.9*pow(max(-a_.y,0.),3.)+.75*pow(max(dot(a_,vec2(.60,.80)),0.),22.)+.55*pow(max(dot(a_,vec2(-.72,.69)),0.),26.));
 vec3 O=vec3(.017,.026,.047)+vec3(.075,.10,.15)*mo_*pow(sm,9.)*(.3+n)+vec3(.13,.16,.22)*mo_*pow(sm,34.)*(1.-c)+vec3(.012,.060,.036)*au*.32*exp(-e*2.5)+vec3(.11,.060,.028)*z_*.6;
 k=mix(k,O,c*.72)+vec3(.085,.046,.020)*z_+vec3(.012,.020,.036)*exp(-e*13.)+mo_*vec3(.15,.19,.27)*(.30+n)*(.55*pow(sm,70.)+.24*pow(sm,16.));
 return k;}
// лес на горизонте в два слоя: дальний тонет в дымке
vec3 les_(vec3 k,vec3 d){if(d.y>.075)return k;float m=zer_(atan(d.x,d.z)*.159155+.21),t=texture2D(kn,vec2(m*3.1,.31)).x,j=texture2D(kn,vec2(m*31.,.12)).y,s=pxs*1.3+.0008,g=smoothstep(-.034,.008,d.y)/* ниже горизонта лес уходит в дымку: с высоты полёта видно */,a_=.030+.046*(t-.40)+.0085*j,b_=.013+.040*(.62-t)+.0060*texture2D(kn,vec2(m*47.,.71)).y;
 k=mix(k,vec3(.0075,.0125,.0245),.80*g*smoothstep(a_+s,a_-s,d.y));return mix(k,vec3(.0036,.0062,.0132),.88*g*smoothstep(b_+s,b_-s,d.y));}
void main(){vec3 d=normalize(p),k,Z=vec3(0.);if(ny>.001){Z=zima_(d);Z=mix(a,Z,smoothstep(-.03,.10,d.y));}
     if(ny<.999){float u=atan(d.z,d.x)/6.28318+.5+uT*.0004,y=acos(clamp(d.y,0.,1.))/1.5708;vec3 s=texture2D(m,vec2(abs(fract(u)*2.-1.),1.-y*.97)).rgb;s*=s;
     k=mix(a,b*(.35+s*2.1),smoothstep(.0,.34,d.y));
     // просветы: голубое небо и подсвеченные края облаков
     vec2 q=d.xz/max(d.y+.12,.05);float f=fb(q*.9+uT*.004)*.62+fb(q*2.7+4.)*.38,gap=smoothstep(.50+cc,.36+cc*1.2,f)*cl*smoothstep(.02,.2,d.y),sm=max(dot(d,sd),0.);
     vec3 bl=mix(h0,h1,smoothstep(0.,.6,d.y));{vec2 g=vec2(u*900.,y*230.),i=floor(g);float r=h2(i);bl+=vec3(.8,.9,1.)*st*step(.982,r)*(.25+.75*h2(i+3.))*smoothstep(.45,.0,length(fract(g)-.5))*(.7+.3*sin(uT*3.+r*900.))*smoothstep(.02,.25,d.y);};k=mix(k,bl,gap*.9);k+=gc*cl*dk*(pow(sm,6.)*.16+pow(sm,60.)*.7)*(.45+.55*smoothstep(.75,.4,f));k*=1.+cl*.35*smoothstep(.42,.52,f)*(1.-smoothstep(.52,.70,f));
     // диск солнца или луны
     {float e=mo>.5?.99988:.99993;float D=smoothstep(e-.00004,e,sm)*cl*dk*smoothstep(.62,.45,f);k+=mo>.5?vec3(.75,.82,.95)*D*(.55+.45*vn(d.xy*220.)):(gc+.25)*D*5.;}
     k=mix(k,Z,ny);}else{float sm=dot(d,sd),D=smoothstep(.99984,.99988,sm)*cl*dk*mo;k=Z+(D>0.?vec3(.75,.82,.95)*D*(.55+.45*vn(d.xy*220.)):vec3(0.));}if(ny>.001)k=mix(k,les_(k,d),ny);
     k=mix(k,a,fg*smoothstep(.75,.1,d.y));
     gl_FragColor=vec4(k,1.);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}`}));
  sky.frustumCulled=false;sky.renderOrder=VST.on?1.05:.5;/* на дешёвой ступени после земли: закрытое небо не считаем */scene.add(sky);
  const sc=SCAN.env,eq=new THREE.DataTexture(RASP.bin(sc.d,Uint8Array),sc.w,sc.h,THREE.RGBAFormat,THREE.UnsignedByteType);eq.encoding=THREE.RGBEEncoding;eq.minFilter=eq.magFilter=THREE.NearestFilter;eq.generateMipmaps=false;eq.flipY=true;eq.needsUpdate=true;
  eq.mapping=THREE.EquirectangularReflectionMapping;const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromEquirectangular(eq).texture;pm.dispose();
  hemi=new THREE.HemisphereLight(0xc4d2dc,0x4a3f2a,.5);scene.add(hemi);
  sun=new THREE.DirectionalLight(0xffdfb0,1);sun.castShadow=true;sun.shadow.mapSize.set(LEGKO?1024:2048,LEGKO?1024:2048);const q=sun.shadow.camera;q.left=q.bottom=-42;q.right=q.top=42;q.near=1;q.far=150;sun.shadow.bias=-.0007;sun.shadow.normalBias=.10;sun.shadow.radius=3;scene.add(sun,sun.target);
  const N=4200,b=new Float32Array(N*6),e=new Float32Array(N*2);for(let i=0;i<N;i++){const x=rnd(),y=rnd(),z=rnd();b.set([x,y,z,x,y,z],i*6);e[i*2+1]=1}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(b,3));g.setAttribute('e',new THREE.BufferAttribute(e,1));
  rain=new THREE.LineSegments(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:U.t,cabM:U.cabM,cam:{value:new THREE.Vector3()},vel:{value:new THREE.Vector3()},k:U.rain,col:{value:new THREE.Color(.62,.67,.7)}},
    vertexShader:CABIN+`attribute float e;uniform float uT;uniform vec3 cam,vel;varying float a;void main(){vec3 B=vec3(34.,20.,34.);vec3 p=position*B;p.y-=uT*(17.+position.x*5.);p.x+=uT*1.6;p=mod(p-cam+B*.5,B)-B*.5+cam;
      p+=(vec3(-1.6,18.,0.)+vel)*.030*e;vec4 v=viewMatrix*vec4(p,1.);a=smoothstep(.6,3.,-v.z)*(1.-smoothstep(10.,18.,-v.z))*mix(.6,.08,e)*(1.-cabin(p));gl_Position=projectionMatrix*v;}`,
    fragmentShader:'uniform vec3 col;uniform float k;varying float a;void main(){gl_FragColor=vec4(col,a*k);}'}));
  rain.frustumCulled=false;rain.renderOrder=5;scene.add(rain)}
const C1=new THREE.Color(),C2=new THREE.Color(),SUND=new THREE.Vector3(.80,.50,-.34).normalize();
// --- частицы: пыль, брызги, дым, щепки
const PN=900,pt={i:0,p:new Float32Array(PN*3),v:new Float32Array(PN*3),c:new Float32Array(PN*4),z:new Float32Array(PN),l:new Float32Array(PN),g:new Float32Array(PN),gr:new Float32Array(PN)};
function buildParticles(scene){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pt.p,3));g.setAttribute('c',new THREE.BufferAttribute(pt.c,4));g.setAttribute('z',new THREE.BufferAttribute(pt.z,1));
  pt.mesh=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{H:{value:700}},vertexShader:'attribute vec4 c;attribute float z;varying vec4 q;uniform float H;void main(){q=c;vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=min(z*H/max(1.2,-v.z),160.);}',
   fragmentShader:'varying vec4 q;void main(){float r=length(gl_PointCoord-.5)*2.;float a=q.a*(1.-smoothstep(q.a>.9?.7:.0,1.,r));if(a<.01)discard;gl_FragColor=vec4(q.rgb,a);}'}));pt.mesh.frustumCulled=false;pt.mesh.renderOrder=3;scene.add(pt.mesh)}
function emit(x,y,z,vx,vy,vz,r,g,b,a,size,life,grav=9.8,grow=0){const i=pt.i=(pt.i+1)%PN,k=i*3;pt.p[k]=x;pt.p[k+1]=y;pt.p[k+2]=z;pt.v[k]=vx;pt.v[k+1]=vy;pt.v[k+2]=vz;pt.c[i*4]=r;pt.c[i*4+1]=g;pt.c[i*4+2]=b;pt.c[i*4+3]=a;pt.z[i]=size;pt.l[i]=life;pt.g[i]=grav;pt.gr[i]=grow}
function stepParticles(dt){for(let i=0;i<PN;i++){if(pt.l[i]<=0)continue;pt.l[i]-=dt;const k=i*3;pt.v[k+1]-=pt.g[i]*dt;if(pt.g[i]<=4){const f=Math.exp(-dt*1.6);pt.v[k]*=f;pt.v[k+2]*=f}for(let a=0;a<3;a++)pt.p[k+a]+=pt.v[k+a]*dt;pt.z[i]+=pt.gr[i]*dt;
    if(pt.g[i]>4&&pt.p[k+1]<height(pt.p[k],pt.p[k+2]))pt.l[i]=0;if(pt.g[i]<=4)pt.c[i*4+3]=Math.min(pt.c[i*4+3],pt.l[i]*.25);if(pt.l[i]<=0)pt.z[i]=0}
  for(const n of['position','c','z'])pt.mesh.geometry.attributes[n].needsUpdate=true}
