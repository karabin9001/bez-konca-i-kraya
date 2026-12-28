// Снег как материал: в лесу колесо, днище и бампер мнут, гребут и копают настоящий слой. window.SNOW
// Поле высот с шагом 10 см живёт плитками 6,4 м только там, где была машина. В узле: C — насколько поверхность сдвинута от нетронутой (минус продавлено, плюс отвал),
// Плитки двух родов: лес (числа и границы прежние) и всё остальное зимой: обочина, кювет, оба поля, съезд на базу. Глубину там даёт SNO из world.js, сетка узлов у них общая.
// D — сколько снега лежало, M — сколько его осталось, если распушить обратно. Плотность = M/(D+C): рыхлый 1, утоптанный 3,6. Из неё давление, опора, сцепление и сопротивление.
window.SNOW=(()=>{
const CE=.1,TN_=64,TM=CE*TN_,Z0=TRE+.6,Z1=TRB-1,EM=.72,P0=11500,RHO=120;// P0 — сколько держит чуть примятый снег, Па; EM — предел сжатия
// вне леса: k — насколько отпускаем аркаду, kv — на сколько из этого возвращаем её на скорости, uk — насколько рыхлый снег мешает выравниванию (без этих двух Болотная на 100 км/ч ложилась на бок о вал), pull — как тянет в сторону снега, mu — доля снежного сцепления, q, v — сопротивление колеса смятию и разгону снега, n, nv — упор носа, vm — выше этой скорости нос не упирается сильнее, dig — как быстро закапывается
const PO_={k:.5,kv:.8,uk:.3,mu:.18,q:.42,v:.22,n:.5,nv:.22,vm:14,dig:.35,pull:1.1},A0=-9,MW=48,B0=-712,MH=880,CAP=()=>post.q>1?150:90;// клетка плиток: от X0+A0*TM, TRE+B0*TM
const S={P:PO_,uk:1,ou:false,nr:false,k:0,dig:0,on:false,flow:0,plow:0,bell:0,mu:1};
let X0=0,NX=0,NZ=0,T=new Map(),live=[],bank=[],win=0,mats=[],q_=[],sc=null,matT=null,matD=null,mask=null,mTex=null,ix1,ix2,ix3,grp=null,lastA=1e9,lastB=1e9,lastT=null,hit_=0,hitT=0;
// глубина рыхлого снега: карту даёт мастер дорог (TRL.snow), до неё своя
const own=(s,u)=>{const d=u-TRL.c(s),a=Math.abs(d),L=TRL.land(s);let v=.13+.07*noise(s*.23,d*.4)+.95*TRL.hump(s,d)*(a<6?1:0)+.42*sst(1.9,4.2,a)+.25*sst(4.5,8.5,a)+.42*L
  +.20*near01(s,4412,4434,5)+.16*near01(s,4474,4500,6)+.30*near01(s,4554,4606,5)+.20*near01(s,4666,4698,6)+.10*noise(s*.13,d*.3+4)*(1-sst(TRB-40,TRB-20,s));
  for(const l of TRL.LOGS)v*=1-.6*(1-sst(.5,2,Math.abs(s-l[0])));return v*sst(3.4,6.5,Math.abs(s-TRL.FORD))};
const snowD=(s,u)=>s<=TRE+.2||s>=TRB?0:clamp(TRL.snow?TRL.snow(s,u):own(s,u),0,1.7)*sst(TRE+.4,TRE+2.5,s)*(1-sst(TRB-9,TRB-2,s));

// вне леса: верх нетронутого снега и глубина
const wood=b=>b>=0&&b<NZ,top_=(x,z,f)=>f?base(z,x-cx(z)):height0(x,z);

// --- плитки
const gI=x=>Math.floor((x-X0)/CE),gJ=z=>Math.floor((z-TRE)/CE);
function tile(a,b,mk){if(a===lastA&&b===lastB&&(lastT||!mk))return lastT;let t=null;if(wood(b)?a>=0&&a<NX:S.ou&&(b<-8||b>=NZ)&&a>=A0&&a<A0+MW&&b>=B0&&b<B0+MH){const k=(b-B0)*MW+a-A0;t=T.get(k)||null;if(!t&&mk)T.set(k,t=make(a,b))}lastA=a;lastB=b;return lastT=t}
function make(a,b){const n=TN_,D=new Float32Array(n*n),G=[],h=17,st=TM/(h-1),wd=wood(b),snowD=wd?S.depth:SNO.deep;for(let j=0;j<h;j++)for(let i=0;i<h;i++){const z=TRE+b*TM+j*st,x=X0+a*TM+i*st;G.push(snowD(z,x-cx(z)))}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const u=i/4,v=j/4,p=u|0,q=v|0,f=u-p,g=v-q,k=q*h+p;D[j*n+i]=(G[k]*(1-f)+G[k+1]*f)*(1-g)+(G[k+h]*(1-f)+G[k+h+1]*f)*g}
  const t={a,b,C:new Float32Array(n*n),D,M:D.slice(),E:null,mesh:null,seen:0,r:null,bm:0,pk:1};if(!wd)out_(t);live.push(t);return t}
// вне леса: укатанное плотнее, у кромки дороги лежит вал грейдера
function out_(t){const n=TN_,x0=X0+t.a*TM,z0=TRE+t.b*TM,um=x0+TM/2-cx(z0+TM/2);if(um<-1){t.pk=0;const h=9,st=TM/(h-1),G=[];let mx=1;for(let j=0;j<h;j++)for(let i=0;i<h;i++){const z=z0+j*st,p=SNO.pack(z,x0+i*st-cx(z));G.push(p);t.pk+=p/81;if(p>mx)mx=p}
    if(mx>1)for(let j=0;j<n;j++)for(let i=0;i<n;i++){const u=i/8,v=j/8,p=u|0,q=v|0,f=u-p,g=v-q,k=q*h+p;t.M[j*n+i]*=(G[k]*(1-f)+G[k+1]*f)*(1-g)+(G[k+h]*(1-f)+G[k+h+1]*f)*g}}
  if(Math.abs(Math.abs(um)-6.7)>TM/2+3)return;for(const sd of[1,-1]){if(um*sd<0)continue;let i0=1e9,r0,r1;for(let j=0;j<n;j++){const z=z0+j*CE,c=cx(z),i=Math.floor(z*2),f=z*2-i;if(SNO.zone(z)<=0)continue;if(i!==i0){r0=i===i0+1?r1:SNO.row(i/2,sd);r1=SNO.row((i+1)/2,sd);i0=i}
    for(let q=0;q<n;q++){const a=(x0+q*CE-c)*sd;if(a<5.5||a>7.9)continue;const y=lerp(SNO.rowAt(r0,a),SNO.rowAt(r1,a),f);if(y>.004){const k=j*n+q;t.C[k]=y;t.M[k]+=y*1.25;t.bm=1}}}}}
// лишнее забываем: память на плитки ограничена, уходит самая дальняя
function evict(){const x=car.pos.x,z=car.pos.z;let j=-1,m=60;const fo=z>TRE-80&&z<TRB+80;/* лес, пока мы в нём, помнит всё, как раньше */for(let i=0;i<live.length;i++){const t=live[i];if(fo&&wood(t.b))continue;const d=Math.hypot(X0+(t.a+.5)*TM-x,TRE+(t.b+.5)*TM-z);if(d>m){m=d;j=i}}if(j<0)return;const t=live[j];live[j]=live[live.length-1];live.pop();T.delete((t.b-B0)*MW+t.a-A0);t.dead=1;lastA=lastB=1e9;lastT=null;if(t.mesh){grp.remove(t.mesh);bank.push(t.mesh);t.mesh=null;const k=((t.b-B0)*MW+t.a-A0)*4;if(mask[k]){mask[k]=0;mTex.needsUpdate=true}}}
// среднее по четырём узлам: поверхность, масса, исходная глубина
let oC=0,oM=0,oD=0;
function at(x,z){const u=(x-X0)/CE,v=(z-TRE)/CE,i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j;oC=oM=oD=0;for(let q=0;q<2;q++)for(let p=0;p<2;p++){const w=(p?f:1-f)*(q?g:1-g),I=i+p,J=j+q,t=tile(I>>6,J>>6,1);if(!t)continue;const k=(J&63)*64+(I&63);oC+=t.C[k]*w;oM+=t.M[k]*w;oD+=t.D[k]*w}}
S.cut=(x,z)=>{if(z<=TRE+.4||z>=TRB?!S.ou||!live.length||z>TRA&&z<TRB:!S.on)return 0;const u=(x-X0)/CE,v=(z-TRE)/CE,i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j;let c=0;for(let q=0;q<2;q++)for(let p=0;p<2;p++){const I=i+p,J=j+q,t=tile(I>>6,J>>6,0);if(t)c+=t.C[(J&63)*64+(I&63)]*(p?f:1-f)*(q?g:1-g)}return c};
// что изменилось: прямоугольник узлов; сетка соседней плитки берёт крайний ряд отсюда же
function touch(i0,j0,i1,j1){for(let b=(j0-3)>>6;b<=(j1+2)>>6;b++)for(let a=(i0-3)>>6;a<=(i1+2)>>6;a++){const t=tile(a,b,1);if(!t)continue;if(!t.seen){t.seen=1;if(t.bm)t.r=[0,0,64,64]}const x=a<<6,y=b<<6,r=t.r||(t.r=[99,99,-1,-1]);r[0]=Math.min(r[0],clamp(i0-2-x,0,64));r[1]=Math.min(r[1],clamp(j0-2-y,0,64));r[2]=Math.max(r[2],clamp(i1+2-x,0,64));r[3]=Math.max(r[3],clamp(j1+2-y,0,64))}}

// --- механика слоя
const press_=e=>{const x=Math.min(e/EM,.985);return P0*x*EM/(1-x)};// давление, при котором снег сжат на долю e
// продавить узел до высоты y над нетронутой поверхностью; вернёт, на сколько просел
const down=(t,k,y)=>{const lo=-t.D[k]+(1-EM*.985)*t.M[k],c=Math.max(y,lo),d=t.C[k]-c;if(d<=0)return 0;t.C[k]=c;return d};
// насыпать: v — объём, м³, вокруг точки
function pour(x,z,v,r=.17){if(v<=1e-7)return;const i0=gI(x-r),i1=gI(x+r)+1,j0=gJ(z-r),j1=gJ(z+r)+1;let n=0;for(let p=0;p<2;p++)for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const dx=X0+i*CE-x,dz=TRE+j*CE-z,w=1-(dx*dx+dz*dz)/(r*r);if(w<=0)continue;if(!p){n+=w;continue}const t=tile(i>>6,j>>6,1);if(!t)continue;const k=(j&63)*64+(i&63),h=v/(CE*CE)*w/n,c=t.C[k];if(c+h>.5)continue;t.C[k]=c+h;t.M[k]+=h*1.45}touch(i0,j0,i1,j1);if(!RX)RX=[i0,j0,i1,j1];else{RX[0]=Math.min(RX[0],i0);RX[1]=Math.min(RX[1],j0);RX[2]=Math.max(RX[2],i1);RX[3]=Math.max(RX[3],j1)}}
// насыпанное осыпается до угла около сорока градусов; стенку колеи не трогаем
let RX=null;function slump(){if(!RX)return;let[i0,j0,i1,j1]=RX;RX=null;i0-=2;j0-=2;i1+=2;j1+=2;if((i1-i0)*(j1-j0)>5200)return;let a=1e9,b=1e9,c=-1e9,d=-1e9;for(let n=0;n<3;n++)for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++){const t=tile(i>>6,j>>6,0);if(!t)continue;const k=(j&63)*64+(i&63);for(let q=0;q<2;q++){const I=i+(q?0:1),J=j+q,e=(I>>6)===t.a&&(J>>6)===t.b?t:tile(I>>6,J>>6,1);if(!e)continue;const m=(J&63)*64+(I&63),x=t.C[k],y=e.C[m];if(x<-.04||y<-.04)continue;const f=x-y,g=Math.abs(f)-.078;if(g<=0)continue;const h=Math.min(g*.24,Math.max(x,y))*Math.sign(f);t.C[k]-=h;e.C[m]+=h;t.M[k]=Math.max(0,t.M[k]-h*1.45);e.M[m]+=h*1.45;if(i<a)a=i;if(j<b)b=j;if(I>c)c=I;if(J>d)d=J}}if(c>-1e9)touch(a,b,c,d)}
S.press=(x,z,r=.5,m=300)=>{if(z<Z0||z>Z1?!S.nr:!S.on)return;const p=m*9.8/(3.14*r*r),e=EM*p/(p+P0*EM),i0=gI(x-r),i1=gI(x+r)+1,j0=gJ(z-r),j1=gJ(z+r)+1;for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const dx=X0+i*CE-x,dz=TRE+j*CE-z,w=1-(dx*dx+dz*dz)/(r*r);if(w<=0)continue;const t=tile(i>>6,j>>6,1);if(!t)continue;const k=(j&63)*64+(i&63);down(t,k,-t.D[k]+t.M[k]*(1-e*Math.min(1,w*2.2)))}touch(i0,j0,i1,j1)};

// --- колесо. Обод касается слоя дугой: каждый кусок дуги давит, держит и упирается отдельно, поэтому сопротивление, выход из ямы и лёгкий второй проход получаются сами
const W=.22,OUT={g:0,mu:0,k:1,Fx:0,Fy:0,nx:0,ny:1,nz:0};
S.wheel=(w,i,px,py,pz,dt,vx,vy)=>{const fo=pz>=Z0&&pz<=Z1;if(!fo){if(!S.nr||pz>TRA&&pz<TRB){return null}at(px,pz);if(oM<.012){w.D=0;w.sz=undefined;w.sk=0;w.gb=NaN;return null}}else if(!S.on)return null;const c=car,O=fo?null:PO_,st=i<2?steer_():0,l=Math.hypot(_fw.x,_fw.z)||1,a=Math.atan2(_fw.x,_fw.z)+st,fx=Math.sin(a),fz=Math.cos(a),ux=px-cx(pz),H=(d,e)=>{const x=px+fx*d+fz*e,z=pz+fz*d-fx*e;return fo?base(z,x-cx(z))+TRL.add(z,x-cx(z)):height0(x,z)};
  const b0=w.gb=H(0,0),bf=H(.24,0),bb=H(-.24,0),gl=(H(0,.24)-H(0,-.24))/.48,gf=(bf-bb)/.48;{const n=1/Math.hypot(gf,1,gl);OUT.ny=n;OUT.nx=-(fx*gf+fz*gl)*n;OUT.nz=-(fz*gf-fx*gl)*n}
  at(px,pz);const D0=oD,M0=oM,C0=oC,free=py-WR,load=(w.F||0)+260,sl=w.w*WR-vx,as=Math.abs(sl);w.D=D0;
  // твёрдое дно; брёвна и кочки ловит как раньше, тремя точками
  const hard=Math.max(b0-D0,bf-D0-.055,bb-D0-.055)+(1-EM*.98)*M0;let y=Math.max(Math.min(b0-(w.sz===undefined?D0*.3:w.sz),b0+C0+.2),free,hard);/* выше снега колесо ничего не помнит: в полёте касаний нет */
  let R=0,Q=0,dn=0,dw=0;const rate=1+.045*Math.abs(vx),dA=.06*W/2,y0=y;
  for(let n=0;n<11;n++){const d=-.27+n*.057,wy=y+WR-Math.sqrt(WR*WR-d*d),co=Math.sqrt(1-d*d/(WR*WR));for(let e=-1;e<2;e+=2){const x=px+fx*d+fz*e*.05,z=pz+fz*d-fx*e*.05;at(x,z);if(oM<.012)continue;const g=b0+gf*d+gl*e*.05,sf=g+oC,q=clamp(1+(sf-wy)/.012,0,1);if(!q)continue;const col=Math.min(wy,sf)-(g-oD),E=clamp(1-col/oM,0,EM),p=Math.min(press_(E)*rate,420000)*q*dA;R+=p*co;Q-=p*d/WR;if(n>3&&n<8){dn+=oM/Math.max(.02,col);dw++}}}
  const dens=dw?dn/dw:3.4;
  if(R>0)y+=clamp((R-load)/2600,-3.5,3.5)*dt;else y=Math.max(y-14*dt,Math.min(y,b0+C0-.004));y=Math.max(y,free,hard);const lift=y-hard<.012;w.sz=b0-y;w.on=y>free+1e-4;
  if(as>7)w.w-=Math.sign(sl)*(as-7)*dt*2/WR;// каша тормозит раскрученное колесо
  // след: узлы под ободом проминаются по его дуге, часть снега выжимает в бортики
  let vol=0;if(w.on||R>0){const r=.36,i0=gI(px-r),i1=gI(px+r)+1,j0=gJ(pz-r),j1=gJ(pz+r)+1;const dg=as>.9&&w.on?clamp((as-.6)*.016*Math.min(1.3,load/2600)*(c.low?.45:1)*(c.lock?.6:1)*(O?O.dig:1),0,.22)*dt:0;let ch=0;
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const dx=X0+i*CE-px,dz=TRE+j*CE-pz,d=dx*fx+dz*fz,e=dx*fz-dz*fx;if(d>.30||d<-.27||e>W/2+.12||e<-W/2-.12)continue;const ed=Math.max(0,Math.abs(e)-W/2);const t=tile(i>>6,j>>6,1);if(!t)continue;const k=(j&63)*64+(i&63);
     // буксующее колесо выгребает снег из-под себя
     if(dg&&ed<.04&&Math.abs(d)<.17){const m=Math.min(t.M[k],dg/Math.max(1,dens)*2.4);t.M[k]-=m;vol+=m*.5;const top=t.M[k]-t.D[k];if(t.C[k]>top){t.C[k]=top;ch=1}w.dug=(w.dug||0)+m}
     const q=down(t,k,y+WR-Math.sqrt(WR*WR-d*d)-(b0+gf*d+gl*e)+ed*(1.1+ed*17));if(q){ch=1;w.vs=(w.vs||0)+q}}
   if(ch)touch(i0,j0,i1,j1);
   if(vol){const s=-Math.sign(sl)*(.62+.35*RND()),e=(RND()-.5)*.5;pour(px+fx*s+fz*e,pz+fz*s-fx*e,vol*CE*CE*.45,.24)}
   if(w.vs>.05){const v=w.vs*CE*CE*.19;w.vs=0;for(const e of[-1,1]){const s=-.10-.1*RND();pour(px+fx*s+fz*e*(W/2+.13),pz+fz*s-fx*e*(W/2+.13),v,.15)}}}
  if(!w.on){w.sk=0;w.wall=0;return Object.assign(OUT,{g:Math.min(free-.002,b0+C0),mu:0,Fx:0,Fy:0})}
  // разгребание: снег впереди надо не только примять, но и сдвинуть с места; растёт с квадратом скорости
  const dir=vx<0?-1:1;at(px+fx*.36*dir,pz+fz*.36*dir);const ex=Math.max(0,b0+gf*.36*dir+oC-y),dq=oM/Math.max(.03,oD+oC),bg=.8+.2*TX_.bog;let Fx=(br?Q*(1-.5*br):Q)*bg*(O?O.q:1)-.95*RHO*clamp(dq,.6,3)*Math.min(ex,.6)*W*vx*Math.abs(vx)*bg*(O?O.v:1)-(.018+.02*Math.min(1,D0*3))*load*Math.tanh(vx/.25)-(O?SNO.tug(pz,ux)*(sst(.02,.09,D0)+1.2*clamp(Math.abs(vx)/12-1,0,.4)*sst(.25,.4,D0))*(c.low?.6:1)*vx*Math.min(1,Math.abs(vx)/12):0);
  // борта колеи держат сбоку: чем выше и плотнее, тем крепче
  let Fy=0,wl=0;for(const e of[-1,1]){at(px+fz*e*.25,pz-fx*e*.25);const h=clamp(b0+gl*e*.25+oC-y,0,.55),q=(2600+7500*clamp((oM/Math.max(.03,oD+oC)-1)/1.3,0,1))*h*.6;wl=Math.max(wl,h);if(vy*e>0)Fy-=e*Math.min(q,5200*Math.abs(vy));}
  w.wall=wl;w.sk=clamp((b0+Math.max(0,oC)-y-.05)/.45,0,1);
  // сцепление: рыхлый рассыпается под шашками, утоптанный держит; срыв в букс теряет ещё треть
  const tr=Math.pow(TN.off/.55,.3)*Math.pow(TN.snow/.58,.5),ga=lerp(GRIP[c.grip].d,GRIP[c.grip].s,WX.snow);let mu=((lift?.56:lerp(.40,.68,sst(1.25,2.8,dens)))*(c.lock?c.low?1.18:1.08:1)*tr+ga*.30)*(1-.34*sst(1.6,9,as))*(1-(.30*sst(.48,.8,M0)+.24*sst(.75,1.05,M0))*clamp((2.4-dq)/1.4,0,1));
  OUT.k=O?O.mu:1;OUT.g=y;OUT.mu=mu;OUT.Fx=Fx;OUT.Fy=Fy;return OUT};
const steer_=()=>clamp(car.steer*(1-.75*car.dr)*(1+1.1*S.k),-.6,.6);S.steer=steer_;
S.hard=(x,z)=>{if(z<Z0||z>Z1){if(!S.nr||z>TRA&&z<TRB)return height(x,z);at(x,z);return oM>0?height0(x,z)-oD+(1-EM*.98)*oM:height(x,z)}if(!S.on)return height(x,z);at(x,z);return base(z,x-cx(z))+TRL.add(z,x-cx(z))-oD+(1-EM*.98)*oM};

// --- днище и бампер
const BT=1.6,NC=[2600,900,1.7];/* упор вала перед носом на наддуве в пониженной: с места, прибавка на м/с, не больше чем во столько раз против обычного */const NH=1.6;let bt=0/* внатяг не взяла: шипы и выхлоп выдувают снег из-под брюха, Кочка ложится на колёса, 0..1 */,br=0;/* встала на наддуве внатяг: за полторы секунды прорывает вал, снег под брюхом и под колёсами, 0..1 */
const BX=[-.46,0,.46],BZ=[-1.15,-.69,-.23,.23,.69,1.15],NX_=[-.64,-.32,0,.32,.64],BY=-.33,NY=x=>Math.abs(x)<.45?-.24:-.17;/* защита картера ниже бампера, она и гребёт */const b1=new V3(),b2=new V3(),b3=new V3();
S.body=dt=>{const fo=car.pos.z>=Z0+1&&car.pos.z<=Z1-2;if(fo?!S.on:!S.nr||car.pos.z>TRA&&car.pos.z<TRB)return 0;const c=car,O=fo?null:PO_;if(S.k<.02&&!S.dm)return 0;let bel=0;const wn=window.OFFR&&OFFR.win.st===2/* лебёдка тянет: наддув прорывается и на повышенной */,vq=Math.abs(c.speed);if(!fo||!(c.low||wn)||!S.nd)br=bt=0;else if((c.thr>.5||wn)&&vq<.7){if(br>=1)bt=Math.min(1,bt+dt/1.2);br=Math.min(1,br+dt/1.4)}else if(vq>1.6){br=Math.max(0,br-dt/.8);bt=Math.max(0,bt-dt/.8)}
  // вне леса верх снега под днищем берём плоскостью по колёсам: считать base() на каждую точку дорого
  const G4=O&&c.wheels.every(w=>w.gb>-1e9)?c.wheels:null,gq=(x0,z0)=>{let a=0;for(const w of G4)a+=w.gb*(.5+.5*x0/w.x)*(.5+.5*z0/w.z);return a};
  const A=.46*.46;for(const z0 of BZ)for(const x0 of BX){const r=b1.set(x0,BY,z0).applyQuaternion(c.q),x=c.pos.x+r.x,z=c.pos.z+r.z,y=c.pos.y+r.y;at(x,z);if(oM<.02)continue;const g=G4?gq(x0,z0):top_(x,z,fo),sf=g+oC,q=clamp(1+(sf-y)/.02,0,1);if(!q)continue;const v=velAt(r),E=clamp(1-(Math.min(y,sf)-(g-oD))/oM,0,EM),N=clamp(press_(E)*.25*A*q-Math.min(0,v.y)*900*q-Math.max(0,v.y)*300*q,0,7000)*(br?1-.6*br:1);bel+=N;
    const vh=Math.hypot(v.x,v.z)+.001,f=(lerp(.15,.06,sst(1.15,1.7,oM/Math.max(.05,oD+oC)))+.007*Math.min(vh,12))*N*Math.min(1,vh/.2)/vh;force(b2.set(-v.x*f,N,-v.z*f),r)}
  c.belly+=bel;S.bell+=(bel-S.bell)*Math.min(1,dt*8);
  // нос гребёт вал: упор по высоте вала плюс разгон снега с места
  let pl=0,hh=0,pw=0;const dir=c.speed<-.2?-1:1,/* наддув на пониженной: вал перед бампером ползёт, осыпается по бокам и машину не запирает. Упор носа не больше того, что осилят колёса, и растёт с ходом. На повышенной вал давит в NH раз сильнее: вязнет или идёт с трудом. Прочие места прежние */nd=fo&&TRL.nad?Math.max(c.low?(S.nd||0)-Math.abs(c.speed)*dt/3:0/* вал, что нагребли сами, ещё три метра такой же */,TRL.nad(c.pos.z,ps_u()),TRL.nad(c.pos.z+_fw.z*2*dir,c.pos.x+_fw.x*2*dir-cx(c.pos.z+_fw.z*2*dir))):0,kl=nd?lerp(1,!c.low?wn?1-.75*br:NH:Math.min(NC[2],(NC[0]*clamp(1.1-1.3*S.bell/(MASS*GRAV),.1,1)+NC[1]*Math.abs(c.speed))*(1-.75*br)/Math.max(1,S.pr||0)),nd):1;for(const x0 of NX_){const r=b1.set(x0,NY(x0),dir>0?1.76:-1.9).applyQuaternion(c.q),x=c.pos.x+r.x+_fw.x*.24*dir,z=c.pos.z+r.z+_fw.z*.24*dir;at(x,z);if(O&&oM<.012)continue;const g=top_(x,z,fo),q=clamp(g+oC-(c.pos.y+r.y),0,.9);if(q<=0)continue;const v=velAt(r),vn=O?Math.min(O.vm,(v.x*_fw.x+v.z*_fw.z)*dir):(v.x*_fw.x+v.z*_fw.z)*dir;hh+=q/5;const de=clamp(oM/Math.max(.05,oD+oC),.7,3);
    if(vn<=0)continue;const F=.32*(((3600+3800*(de-1))*q+9000*q*q)*(O?O.n:1)+.95*RHO*de*q*vn*vn*(O?O.nv:1))*Math.min(1,vn/.25)*kl;pl+=F;pw+=F/kl;force(b2.set(-_fw.x*F*dir,-F*.02,-_fw.z*F*dir),b3.copy(r).multiplyScalar(1))}
  // борт, что глубже в снегу, вязнет сильнее: нос мягко тянет в ту сторону, руль это легко перебивает
  if(O&&c.dr<=0){const w=c.wheels;let d=0;for(let i=0;i<4;i++)d+=(w[i].on?w[i].D:0)*Math.sign(w[i].x)*.5;c.w.y+=O.pull*clamp(d/.12,-1,1)*Math.min(1,Math.abs(c.speed)/12)*Math.sign(c.speed)*dt}
  S.plow+=(pl-S.plow)*Math.min(1,dt*20);S.pr=pw;S.nd=nd;S.nose=hh;return bel};

// --- кадр: примять днищем, сгрести бампером, частицы, сетка
const loc=new V3();
function sweep(dt){const c=car;_iq.copy(c.q);const X=b1.set(1,0,0).applyQuaternion(c.q),Y=b2.set(0,1,0).applyQuaternion(c.q),Z=b3.set(0,0,1).applyQuaternion(c.q);if(Y.y<.5)return;
  const pre=c.v.length()*dt,R=2.2+pre,i0=gI(c.pos.x-R),i1=gI(c.pos.x+R)+1,j0=gJ(c.pos.z-R),j1=gJ(c.pos.z+R)+1;let ch=0,mv=0;const v=c.speed,dir=v<-.2?-1:1;
  // плоскость земли под машиной: base() на каждый узел дорого
  const fo=c.pos.z>TRE&&c.pos.z<TRB,bz=(x,z)=>top_(x,z,fo),L=[];for(const q of[-1.9,-.9,0,.9,1.9]){L.push([bz(c.pos.x+Z.x*q+X.x*.7,c.pos.z+Z.z*q+X.z*.7),bz(c.pos.x+Z.x*q-X.x*.7,c.pos.z+Z.z*q-X.z*.7)])}
  const g_=(x,z)=>{const f=clamp((z+1.9)/.95,0,3.999),i=f|0,k=f-i,h=clamp(.5+x/1.4,-.1,1.1),p=L[i],q=L[i+1];return lerp(lerp(p[1],p[0],h),lerp(q[1],q[0],h),k)};
  const cl=1/Math.max(.5,Y.y);
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const dx=X0+i*CE-c.pos.x,dz=TRE+j*CE-c.pos.z,x=(dx*X.x+dz*X.z)/(X.x*X.x+X.z*X.z),z=(dx*Z.x+dz*Z.z)/(Z.x*Z.x+Z.z*Z.z);if(x>.84||x<-.84||z>1.86||z<-1.95)continue;
    const nose=dir>0?z>1.5:z<-1.6,mid=x<.56&&x>-.56;if(!nose&&!mid)continue;const t=tile(i>>6,j>>6,1);if(!t)continue;const k=(j&63)*64+(i&63);if(bt>0&&mid&&t.M[k]>.12){t.M[k]*=Math.exp(-dt*BT*bt);const top=t.M[k]-t.D[k];if(t.C[k]>top){t.C[k]=top;ch=1}}if(t.M[k]<.02)continue;
    const by=(nose||Math.abs(z)>1.35?NY(x):BY),y=c.pos.y+(x*X.y+z*Z.y)+by*cl-g_(x,z);
    if(nose&&t.C[k]>y&&t.C[k]-y<1.7){// срезаем до бампера и несём перед собой
      const h=t.C[k]-y,co=t.D[k]+t.C[k],m=t.M[k]*h/Math.max(.05,co);t.C[k]=y;t.M[k]=Math.max(0,t.M[k]-m);mv+=h;ch=1}else if(down(t,k,y))ch=1}
  if(ch)touch(i0,j0,i1,j1);
  // куда девается срезанное: ползком копится валом впереди, с ходу разлетается
  if(mv){const V=mv*CE*CE,s=clamp((Math.abs(v)-2.5)/5.5,0,1),n=5,e=dir>0?2.02:-2.16;for(let i=0;i<n;i++){const x=(i-(n-1)/2)*.36+(RND()-.5)*.1;pour(c.pos.x+X.x*x+Z.x*e,c.pos.z+X.z*x+Z.z*e,V*(.86-.72*s)/n,.36+.1*RND())}for(const x of[-1,1])pour(c.pos.x+X.x*x*(1.0+.2*RND())+Z.x*(e-.35*dir),c.pos.z+X.z*x*(1.0+.2*RND())+Z.z*(e-.35*dir),V*(.05+.10*s),.24);S.vol=V/Math.max(dt,1e-3)}else S.vol=0}
const snowy=()=>{const f=(.80+RND()*.2)*lerp(1.18,2.3,WX.nt);return WX.snow>.4?[.80*f,.86*f,.94*f]:[.30*f,.25*f,.15*f]};
// свои частицы: в общем котле всего 900 штук, снег сам себя вытеснял через четверть секунды
const NP_=1500,pp={i:0,p:new Float32Array(NP_*3),v:new Float32Array(NP_*3),c:new Float32Array(NP_*4),z:new Float32Array(NP_),l:new Float32Array(NP_),g:new Float32Array(NP_),r:new Float32Array(NP_),a:new Float32Array(NP_),n:0,m:null};
function puff(x,y,z,vx,vy,vz,r,g,b,a,size,life,grav=9.8,grow=0){const i=pp.i=(pp.i+1)%NP_,k=i*3,q=i*4;pp.p[k]=x;pp.p[k+1]=y;pp.p[k+2]=z;pp.v[k]=vx;pp.v[k+1]=vy;pp.v[k+2]=vz;pp.c[q]=r;pp.c[q+1]=g;pp.c[q+2]=b;pp.c[q+3]=a;pp.a[i]=a/Math.min(.4,life);pp.z[i]=size;pp.l[i]=life;pp.g[i]=grav;pp.r[i]=grow;pp.n=2.5}
function stepPuffs(dt){if(!pp.m)return;pp.n-=dt;pp.m.visible=pp.n>0;if(pp.n<=0)return;const f=Math.exp(-dt*1.8);for(let i=0;i<NP_;i++){if(pp.l[i]<=0)continue;pp.l[i]-=dt;const k=i*3;pp.v[k+1]-=pp.g[i]*dt;if(pp.g[i]<=4){pp.v[k]*=f;pp.v[k+2]*=f;pp.v[k+1]*=f}pp.p[k]+=pp.v[k]*dt;pp.p[k+1]+=pp.v[k+1]*dt;pp.p[k+2]+=pp.v[k+2]*dt;pp.z[i]+=pp.r[i]*dt;if(pp.l[i]<=0){pp.c[i*4+3]=0;pp.z[i]=0}else if(pp.l[i]<.4)pp.c[i*4+3]=Math.min(pp.c[i*4+3],pp.a[i]*pp.l[i])}const g=pp.m.geometry.attributes;g.position.needsUpdate=g.c.needsUpdate=g.z.needsUpdate=true}
S.puff=puff;
// куча или сугроб разлетается: комья вперёд и в стороны, следом облако
S.burst=(x,y,z,n,v)=>{const c=car;n=n*(post.q?1:.5)*(calm?.6:1)|0;for(let i=0;i<n;i++){const g=snowy(),a=RND()*6.283,r=RND()*.9,o=(.4+RND())*(1+v*.16),f=.35+.75*RND(),u=(.4+RND())*(1.2+v*.22);if(i%5<3)puff(x+Math.sin(a)*r,y+RND()*.5,z+Math.cos(a)*r,Math.sin(a)*o+c.v.x*f,u*1.35,Math.cos(a)*o+c.v.z*f,...g,.95,.03+RND()*RND()*(window.KUCHA?.08:.20)/* крупное теперь настоящие комья, а не кружки */,1.6,9.8,0);else puff(x+Math.sin(a)*r,y+RND()*.4,z+Math.cos(a)*r,Math.sin(a)*o+c.v.x*f*.7,u*.8,Math.cos(a)*o+c.v.z*f*.7,...g,.5,.4+RND()*.5,1.1+RND()*.5,2.6,2)}};
function fx(dt){const c=car,v=Math.abs(c.speed);let slip=0;const few=calm?.5:1,ph=post.q?1:.55;
  for(let i=0;i<4;i++){const w=c.wheels[i];const s=w.w*WR-c.speed,a=Math.abs(s);if(w.on&&w.D>.06&&a>1.4){slip=Math.max(slip,a*Math.min(1,(w.dug||0)*400));
     // комья и веер из-под буксующего колеса
     let n=dt*Math.min(130,a*14)*few*ph;for(;n>0;n--){if(n<1&&RND()>n)break;const g=snowy(),q=-Math.sign(s),k=(1.6+RND()*.55*Math.min(a,11)),e=(RND()-.5)*.8,X=_fw.x*q+_fw.z*e,Z=_fw.z*q-_fw.x*e;if(RND()<.55)puff(w.P.x+_fw.x*q*.32,w.P.y+.12,w.P.z+_fw.z*q*.32,X*k+c.v.x*.5,1.6+RND()*(1.4+.35*Math.min(a,10)),Z*k+c.v.z*.5,...g,.93,.03+RND()*RND()*.11,1.2,9.8,0);else puff(w.P.x+_fw.x*q*.35,w.P.y+.2,w.P.z+_fw.z*q*.35,X*k*.8+c.v.x*.4,1.4+RND()*(1.2+.2*Math.min(a,10)),Z*k*.8+c.v.z*.4,...g,.42,.2+RND()*.22,1.5,2.6,1.35)}}
    // борозда на ходу: из-под каждого колеса наружу летит пелена, а над ней комья. Чем глубже и быстрее, тем выше
    if(w.on&&w.D>.05&&v>2){const q=Math.min(1,w.D/.42),out=Math.sign(w.x);let n=dt*v*(4+13*q)*ph*few;for(;n>0;n--){if(n<1&&RND()>n)break;const g=snowy(),o=out*(RND()<.86?1:-.6)*(.5+RND())*(.5+.10*v)*(.55+.6*q),fw=c.speed*(.34+.3*RND()),u=(.5+RND())*(.6+.13*v)*(.45+.75*q),X=w.P.x+_fw.z*out*.14-_fw.x*.1,Z=w.P.z-_fw.x*out*.14-_fw.z*.1;
       if(RND()<.42)puff(X,w.P.y+.12,Z,_fw.z*o*1.25+_fw.x*fw*1.2,u*1.7,-_fw.x*o*1.25+_fw.z*fw*1.2,...g,.95,.025+RND()*RND()*(.05+.10*q),1.2,9.8,0);else puff(X,w.P.y+.14,Z,_fw.z*o+_fw.x*fw,u,-_fw.x*o+_fw.z*fw,...g,.30+.28*q,.13+RND()*.18+.12*q,.75+.4*RND(),2.6,.9+1.1*q)}}
    w.dug=(w.dug||0)*Math.exp(-dt*5)}
  // вал: сколько снега в секунду поднял бампер
  const fl=S.vol||0;S.flow+=(fl-S.flow)*Math.min(1,dt*12);hitT-=dt;const dir=c.speed<-.2?-1:1,fr=(x,y,z)=>loc.set(x,y,z).applyQuaternion(c.q).add(c.pos);
  if(fl>.02&&v>1.2){let n=dt*Math.min(150,fl*110+v*3)*few*ph;for(;n>0;n--){if(n<1&&RND()>n)break;const g=snowy(),x=(RND()-.5)*1.9,p=fr(x,-.02+RND()*.2,1.85*dir),o=Math.sign(x)*(.5+RND()*1.6)*(.4+v*.1),u=.5+RND()*(.5+.24*v);if(RND()<.4)puff(p.x,p.y,p.z,c.v.x*(.9+.25*RND())+_fw.z*o,u*1.5,c.v.z*(.9+.25*RND())-_fw.x*o,...g,.93,.03+RND()*RND()*.13,1.3,9.8,0);else puff(p.x,p.y,p.z,c.v.x*.8+_fw.z*o,u,c.v.z*.8-_fw.x*o,...g,.38,.3+RND()*.3,1.2,2.6,1.8)}}
  // влетел с ходу: взрыв снега через капот
  if(fl>.55&&v>5.5&&hitT<=0){const wd=c.pos.z>TRE&&c.pos.z<TRB;hitT=wd?1.1:1.7;S.hit=(S.hit||0)+1;const n=(60+v*7)*few*ph*(wd?1:.55)|0;/* в поле сугробы идут один за другим: не слепим */for(let i=0;i<n;i++){const g=snowy(),x=(RND()-.5)*2,p=fr(x,RND()*.35,1.9),o=x*(1.2+RND()*1.6),u=1.5+RND()*(1.5+.36*v);if(i%3)puff(p.x,p.y,p.z,c.v.x*(.75+.4*RND())+_fw.z*o,u,c.v.z*(.75+.4*RND())-_fw.x*o,...g,.55,.5+RND()*.7,1.7,2.9,2.6);else puff(p.x,p.y,p.z,c.v.x*(.8+.5*RND())+_fw.z*o*1.4,u*1.35,c.v.z*(.8+.5*RND())-_fw.x*o*1.4,...g,.95,.04+RND()*RND()*.17,1.5,9.8,0)}if(!window.HRUST){sfx('bump',clamp(v/16,.3,.8));if(A&&!muted)A.thump(95,.25,.28)}/* удар по таймеру звучал метрономом: теперь hrust.js слушает сам поток снега */if(!calm)shake=Math.min(.16,shake+.05+v*.004)}
  const dg=v<2.5&&slip>1?clamp(slip/6,0,1):0;S.dig+=(dg-S.dig)*Math.min(1,dt*6);if(S.dig<.01)S.dig=0}

// дворы за площадью и её левый валик (dvor.js)
const yard_=(s,u)=>u>20&&s>3800&&s<4080&&!!window.DVOR&&DVOR.open;
S.step=(dt,play)=>{if(!sc)return;const c=car,s=c.pos.z,near=s>TRE-60&&s<TRB+60;S.on=near;S.uk=near?1:PO_.uk;
  // зима: только когда снег лёг; включаем и убираем, пока машина на асфальте
  const w_=WX.snow>(win?.4:.6)?1:0,u_=Math.abs(ps_u());if(w_!==win&&(u_<4||state!=='play')){win=w_;lastA=lastB=1e9;lastT=null}
  const o_=!!win&&!WALL.v&&!NOTES.on&&state!=='menu';if(o_!==S.ou){S.ou=o_;lastA=lastB=1e9;lastT=null}
  S.nr=S.ou&&(s<=TRA||s>=TRB)&&(u_>3||S.dm>0)&&(SNO.zone(s+4)+SNO.zone(s-4)>0||s>3872&&s<4028&&ps_u()<-19||yard_(s,ps_u()));if(live.length>CAP())evict();if(!near&&!S.ou){S.k=S.dig=0;return}
  let d=0;const wd=!TRL.deck&&s>Z0&&s<Z1,inz=wd||S.nr;for(const w of c.wheels)d+=(inz&&w.D||0)/4;if(!inz)for(const w of c.wheels){w.D=0;w.sz=undefined;w.sk=0}S.dm=d;S.k+=(sst(.07,.32,d)*(wd?1:PO_.k*(1-PO_.kv*sst(12,21,Math.abs(c.speed))))-S.k)*(1-Math.exp(-dt*5));if(S.k<.003)S.k=0;
  if(inz&&TRIAL.st!==1){// плитки впереди готовим заранее, по одной сетке за кадр
    const V=c.v,mk=(x,z)=>{if(!wd&&(Math.abs(x-cx(z))<5.4||SNO.zone(z)<=0&&!(z>3872&&z<4028&&x-cx(z)<-20)&&!yard_(z,x-cx(z))))return;const a=Math.floor((x-X0)/TM),b=Math.floor((z-TRE)/TM),t=tile(a,b,1);if(t&&!t.mesh&&!q_.includes(t))q_.push(t)};for(const f of[0,.5,1])for(const e of[-1.4,1.4])mk(c.pos.x+V.x*f+_fw.x*2*f+_fw.z*e,c.pos.z+V.z*f+_fw.z*2*f-_fw.x*e);
    if(d>.01)sweep(dt);if(play)fx(dt)}
  stepPuffs(dt);slump();let t;if((t=q_.shift())&&!t.mesh&&!t.dead)skin(t);S.draw()};

// --- сетка: точные копии треугольников земли плюс продавленное. Пока плитку не тронули, её рисует обычная земля
function skin(t){const n=65,N=n*n,old=bank.pop(),oa=old&&old.geometry.attributes,F_=(k,z)=>oa?oa[k].array:new Float32Array(N*z),P=F_('position',3),Nn=F_('normal',3),Cc=F_('color',3),Us=F_('us',2),Ho=F_('hol',1),zm=wood(t.b)?TRB-.001:1e9;
  for(let j=0;j<n;j++){const z=Math.min(TRE+(t.b*64+j)*CE,zm),c=chunkAt(z),g=c.mesh.geometry.attributes,p=g.position.array,nc=p.length/3/NR,f_=clamp((z-c.s0)/DS,0,NR-1.0001),i=f_|0,f=f_-i,A=i*nc,B=A+nc;let m=0,xL=0,xR=0;const X=k=>p[(A+k)*3]*(1-f)+p[(B+k)*3]*f;
    const dv=c.dv,cz_=cx(z);let i2=0,f2=0,m2=0;if(dv){const q=clamp((z-c.s0)/dv.ds,0,dv.nr-1.0001);i2=q|0;f2=q-i2}
    {const x=X0+t.a*64*CE;let lo=0,hi=nc-2;while(lo<hi){const q=(lo+hi+1)>>1;if(X(q)<=x)lo=q;else hi=q-1}m=lo;xL=X(m);xR=X(m+1)}
    for(let i=0;i<n;i++){const x=X0+(t.a*64+i)*CE,k=j*n+i;while(m<nc-2&&xR<x){m++;xL=xR;xR=X(m+1)}
      // треугольник a, a+n, a+1 или a+1, a+n, a+n+1
      let q0=A+m,q1=B+m,q2=A+m+1,w0,w1,w2;const wa=(p[q2*3]-p[q0*3]);let g1=(x-xL)/wa;if(f+g1<=1){w1=f;w2=g1;w0=1-f-g1}else{q0=B+m+1;const wb=p[q0*3]-p[q1*3];w2=1-f;w1=(xR-x)/wb;w0=1-w1-w2}
      let G_=g,p_=p;if(dv&&x-cz_>20.6){/* дворы: у земли своя частая сетка */const d=dv.P,A=i2*dv.nc,B=A+dv.nc,Y=k=>d[(A+k)*3]*(1-f2)+d[(B+k)*3]*f2;while(m2<dv.nc-2&&Y(m2+1)<x)m2++;const l=Y(m2),r=Y(m2+1),t=(x-l)/(r-l);if(f2+t<=1){q0=A+m2;q1=B+m2;q2=q0+1;w1=f2;w2=t;w0=1-f2-t}else{q0=B+m2+1;q1=B+m2;q2=A+m2+1;w2=1-f2;w1=1-t;w0=1-w1-w2}G_=dv.m.geometry.attributes;p_=d}
      const mix_=(a,z,o)=>a[q0*z+o]*w0+a[q1*z+o]*w1+a[q2*z+o]*w2;P[k*3]=x;P[k*3+1]=mix_(p_,3,1);P[k*3+2]=z;for(let o=0;o<3;o++){Nn[k*3+o]=mix_(G_.normal.array,3,o);Cc[k*3+o]=mix_(G_.color.array,3,o)}Ho[k]=mix_(G_.hol.array,1,0);Us[k*2]=mix_(G_.us.array,2,0);Us[k*2+1]=mix_(G_.us.array,2,1)}}
  for(let q=1;q<64;q+=2)for(const[k,d]of[[q,1],[64*65+q,1],[q*65,65],[q*65+64,65]])P[k*3+1]=(P[(k-d)*3+1]+P[(k+d)*3+1])/2;
  t.E=(old&&old.E||new Float32Array(N)).fill(NaN);if(old){for(const k in oa)oa[k].needsUpdate=true;oa.cut.array.fill(0);oa.cut.updateRange.offset=0;oa.cut.updateRange.count=N*4;old.geometry.boundingSphere.center.set(X0+(t.a+.5)*TM,P[(32*65+32)*3+1],TRE+(t.b+.5)*TM);old.visible=false;grp.add(old);old.layers.enable(1);old.ml=true;t.mesh=old;return}
  const g=new THREE.BufferGeometry(),A=(n,a,z)=>g.setAttribute(n,new THREE.BufferAttribute(a,z));A('position',P,3);A('normal',Nn,3);A('color',Cc,3);A('us',Us,2);A('hol',Ho,1);const at_=new THREE.BufferAttribute(new Int16Array(N*4),4,true);at_.setUsage(THREE.DynamicDrawUsage);g.setAttribute('cut',at_);g.setIndex(ix1);
  const cx_=X0+(t.a+.5)*TM,cz=TRE+(t.b+.5)*TM;g.boundingSphere=new THREE.Sphere(new V3(cx_,P[(32*65+32)*3+1],cz),5.6);
  const m=new THREE.Mesh(g,matT);m.receiveShadow=true;m.castShadow=true;m.customDepthMaterial=matD;m.renderOrder=1;m.visible=false;m.layers.enable(1);m.layers.enable(2);/* и в зеркале, и в зеркале погони ДПС: иначе там дыра вместо снега */grp.add(m);t.mesh=m;m.E=t.E}
const nodeC=(i,j)=>{const t=tile(i>>6,j>>6,0);return t?t.C[(j&63)*64+(i&63)]:S.ou&&!wood(j>>6)?SNO.berm(TRE+j*CE,X0+i*CE-cx(TRE+j*CE)):0};
let vC=0,vL=0,vR=0,vU=0,vD=0;
S.draw=()=>{if(S.pw){if(S.pq!==post.q){S.pq=post.q;S.pn=0}const v=++S.pn<40||S.pn%180<3;for(const m of S.pw)m.visible=v}/* прогрел и убрал: пустышка стоила кадру до пяти миллисекунд. Раз в три секунды мелькнёт: вдруг сменился свет и шейдер нужен другой */let mk=0;const far=post.q?26:11;/* рядом подробно и на слабом телефоне: стенка колеи из клеток по 20 см выглядит пилой */for(const t of live){if(!t.seen)continue;if(!t.mesh)skin(t);const m=t.mesh;if(!m.visible){m.visible=true;const k=((t.b-B0)*MW+t.a-A0)*4;mask[k]=255;mk=1;if(!wood(t.b))for(const e of[.01,TM-.01]){const c=chunkAt(TRE+t.b*TM+e);if(c.mesh.material!==S.mg){mats.push([c,c.mesh.material]);c.mesh.material=S.mg}if(c.dv&&c.dv.m.material!==S.mg){mats.push([{mesh:c.dv.m},c.dv.m.material]);c.dv.m.material=S.mg}}}
    const d=Math.hypot(m.geometry.boundingSphere.center.x-cam.position.x,m.geometry.boundingSphere.center.z-cam.position.z),wd=wood(t.b),ix=d<(wd?far:Math.min(far,15))?ix1:wd||d<40?ix2:ix3;if(!wd&&m.ml!==d<24){m.ml=d<24;m.ml?m.layers.enable(1):m.layers.disable(1)}/* дальний след: клетка 40 см, в зеркало не рисуем */if(m.geometry.index!==ix)m.geometry.setIndex(ix);m.castShadow=wd&&d<30&&post.q>0;/* вне леса следы мелкие, а их тени стоили до пяти миллисекунд кадра */
    if(!t.r)continue;const[a0,b0,a1,b1]=t.r,g=m.geometry.attributes,A=g.cut.array,P=g.position.array,gx=t.a<<6,gz=t.b<<6;t.r=null;
    // стенка в метр высотой на клетке 12 см шла гармошкой: высоту и наклон там берём по кругу из двух клеток. Только вид, физика по узлам
    const steep=(I,J,c,h,k)=>{let s=0,w=0,x=0,y=0,q=0;for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){const m=a*a+b*b;if(m>5)continue;const e=a||b?nodeC(I+a,J+b):c,g=1/(1+m*.12);s+=e*g;w+=g;x+=e*a*g;y+=e*b*g;q+=a*a*g}x=x/q;y=y/q;vL=lerp(vL,c-x,k);vR=lerp(vR,c+x,k);vU=lerp(vU,c-y,k);vD=lerp(vD,c+y,k);return lerp(h,s/w,k*.9)};
    // высота узла: крутую стенку сглаживаем по соседям (иначе край колеи идёт пилой по клеткам сетки), точку берём с учётом разницы сетки и base()
    const val=(i,j)=>{const k=j*65+i,I=gx+i,J=gz+j;let c,l,r,u,d;if(i>0&&j>0&&i<63&&j<63){const q=j*64+i,C=t.C;c=C[q];l=C[q-1];r=C[q+1];u=C[q-64];d=C[q+64]}else{c=nodeC(I,J);l=nodeC(I-1,J);r=nodeC(I+1,J);u=nodeC(I,J-1);d=nodeC(I,J+1)}
      vL=l;vR=r;vU=u;vD=d;vC=c;let h=c;const st=Math.max(Math.abs(l-c),Math.abs(r-c),Math.abs(u-c),Math.abs(d-c));if(st>.05)h+=((l+r+u+d)*.25-c)*.62*sst(.05,.20,st);{let m=st;if(i>0&&j>0&&i<63&&j<63){const q=j*64+i,C=t.C;m=Math.max(m,Math.abs(C[q-65]-c),Math.abs(C[q-63]-c),Math.abs(C[q+63]-c),Math.abs(C[q+65]-c))}else m=Math.max(m,Math.abs(nodeC(I-1,J-1)-c),Math.abs(nodeC(I+1,J-1)-c),Math.abs(nodeC(I-1,J+1)-c),Math.abs(nodeC(I+1,J+1)-c));if(m>.18)h=steep(I,J,c,h,sst(.18,.5,m))}if(c<-.02){let e=t.E[k];if(e!==e)e=t.E[k]=wood(t.b)?clamp(base(P[k*3+2],P[k*3]-cx(P[k*3+2]))-P[k*3+1],-.12,.12):clamp(base(P[k*3+2],P[k*3]-cx(P[k*3+2]))-P[k*3+1],-.2,.2);h+=e*clamp((-c-.02)/.06,0,1)}return h};
    for(let j=b0;j<=b1;j++)for(let i=a0;i<=a1;i++){const k=j*65+i,I=gx+i,J=gz+j;let h;
      // нечётный узел на краю плитки лежит ровно между чётными: подробная и редкая сетки сходятся без щели
      if((i===0||i===64)&&j&1)h=(val(i,j-1)+val(i,j+1))/2;else if((j===0||j===64)&&i&1)h=(val(i-1,j)+val(i+1,j))/2;else h=NaN;const h1=val(i,j);if(h!==h)h=h1;let mm=0;{const q=tile(I>>6,J>>6,0);if(q){const e=(J&63)*64+(I&63);mm=q.M[e]/Math.max(.03,q.D[e]+vC)/q.pk;mm=(mm-1)/(3.4/q.pk-1)}}
      A[k*4]=clamp(h/1.6,-1,1)*32767;A[k*4+1]=clamp((vR-vL)/(2*CE)/8,-1,1)*32767;A[k*4+2]=clamp((vD-vU)/(2*CE)/8,-1,1)*32767;A[k*4+3]=clamp(mm,0,1)*32767}
    {const R=g.cut.updateRange;let o=b0*260,e=(b1+1)*260;if(R.count>0){e=Math.max(e,R.offset+R.count);o=Math.min(o,R.offset)}/* прошлый кусок ещё не ушёл в видеокарту (плитка была вне кадра): копим, а не затираем, иначе в колее остаются щели */R.offset=o;R.count=e-o}g.cut.needsUpdate=true}
  if(mk)mTex.needsUpdate=true};
S.reset=()=>{for(const t of live)if(t.mesh){grp.remove(t.mesh);t.mesh.geometry.setIndex(null);t.mesh.geometry.dispose()}T.clear();live=[];q_=[];for(const[c,m]of mats)c.mesh.material=m;mats=[];S.nr=false;S.dm=0;lastA=lastB=1e9;lastT=null;S.k=S.dig=S.flow=S.plow=S.bell=S.vol=S.nd=br=0;hitT=0;pp.l.fill(0);pp.z.fill(0);pp.c.fill(0);for(const w of car.wheels){w.sz=undefined;w.sk=w.D=w.dug=w.vs=0}if(mask){mask.fill(0);mTex.needsUpdate=true}};
S.sink=i=>car.wheels[i].sk||0;

// --- материалы: земля леса с вырезом и сама плитка
function build(scene){sc=scene;let a=1e9,b=-1e9;for(let s=TRE;s<=TRB;s+=4){a=Math.min(a,cx(s));b=Math.max(b,cx(s))}X0=Math.floor(a-60);NX=Math.ceil((b+60-X0)/TM);NZ=Math.ceil((TRB-TRE)/TM);grp=new THREE.Group();scene.add(grp);
  mask=new Uint8Array(MW*MH*4);mTex=new THREE.DataTexture(mask,MW,MH,THREE.RGBAFormat);mTex.magFilter=mTex.minFilter=THREE.NearestFilter;mTex.generateMipmaps=false;mTex.needsUpdate=true;
  const idx=st=>{const I=[];for(let j=0;j<64;j+=st)for(let i=0;i<64;i+=st){const a=j*65+i,n=65*st;I.push(a,a+n,a+st,a+st,a+n,a+n+st)}return new THREE.BufferAttribute(new Uint16Array(I),1)};ix1=idx(1);ix2=idx(2);ix3=idx(4);
  const L=chunks.filter(c=>c.s0+CH>TRE&&c.s0<TRB);if(!L.length)return;const src=L[0].mesh.material,mk=(key,f)=>{const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1});MATS.push(m);m.envMapIntensity=src.envMapIntensity;m.onBeforeCompile=(s,r)=>{src.onBeforeCompile(s,r);
   // лес: крутые бока сугробов темнее и синее, а свет фар поджат, иначе перемёт впереди выгорает в белое и его не видно
   s.fragmentShader=s.fragmentShader.replace('vec2 cd=vW.xz-uCar.xy;','if(q.x>200.){float up_=clamp(dot(normalize(vNormal),(viewMatrix*vec4(0.,1.,0.,0.)).xyz),0.,1.),st_=smoothstep(.015,.16,1.-up_);diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.60,.70,.86),vec3(.66,.715,.77),uNt),st_*uSn);}\n      vec2 cd=vW.xz-uCar.xy;').replace('// искры на снегу','if(vS.x>200.){vec3 q_=reflectedLight.directDiffuse;float x_=max(q_.r,max(q_.g,q_.b))/.42;x_*=x_;reflectedLight.directDiffuse/=sqrt(sqrt(1.+x_*x_));}\n      // искры на снегу');f(s)};m.customProgramCacheKey=()=>'snow'+key;return m};
  const u={uMk:{value:mTex},uMo:{value:new THREE.Vector4(X0+A0*TM,TRE+B0*TM,1/(MW*TM),1/(MH*TM))}};
  const mg=mk('G',s=>{Object.assign(s.uniforms,u);s.fragmentShader='uniform sampler2D uMk;uniform vec4 uMo;\n'+SHEID.les(s.fragmentShader).replace('void main() {','float mk_(vec2 o){return texture2D(uMk,(vW.xz+o-uMo.xy)*uMo.zw).r;}\nvoid main() {\nif(min(min(mk_(vec2(.03)),mk_(vec2(-.03))),min(mk_(vec2(.03,-.03)),mk_(vec2(-.03,.03))))>.5)discard;')});
  for(const c of L)c.mesh.material=mg;S.mg=mg;
  // вал грейдера лежит отдельной лентой: там, где снег свой, её не рисуем
  {const hide=(m,key)=>{const f=m.userData.f;m.onBeforeCompile=s=>{f(s);Object.assign(s.uniforms,u);s.fragmentShader='uniform sampler2D uMk;uniform vec4 uMo;\n'+s.fragmentShader.replace('void main() {','void main() {\nif(texture2D(uMk,(vAirP.xz-uMo.xy)*uMo.zw).r>.5)discard;')};m.customProgramCacheKey=()=>'cut'+key;m.needsUpdate=true};if(BERM[0])hide(BERM[0].material,'b');}
  const vs='attribute vec4 cut;varying vec4 vCt;\n';
  matT=mk('T',s=>{s.vertexShader=vs+s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=normalize(vec3(objectNormal.x/objectNormal.y-cut.y*8.,1.,objectNormal.z/objectNormal.y-cut.z*8.));').replace('vW=position;','vW=position;vCt=cut;vCt.x*=1.6;transformed.y+=vCt.x;vW.y+=vCt.x;');
    // дно укатано и чуть темнее, стенки голубые, отвал зернистый; старую нарисованную колею своя закрывает
    s.fragmentShader='varying vec4 vCt;\n'+s.fragmentShader.replace('if(q.x>200.){float t_=','float tc_=smoothstep(.015,.07,abs(vCt.x));if(q.x>200.){float t_=').replace('fr=smoothstep(4352.,4366.,q.y)','fr=(1.-tc_)*smoothstep(4352.,4366.,q.y)').replace('vec2 cd=vW.xz-uCar.xy;',`{float sl_=length(vCt.yz)*8.,dp=smoothstep(.03,.42,-vCt.x),wl=smoothstep(.45,1.5,sl_)*smoothstep(.02,-.10,vCt.x),pk_=smoothstep(.35,.95,vCt.w)*(1.-wl)*smoothstep(.02,.08,-vCt.x),nr=smoothstep(26.,7.,vd),br_=smoothstep(.015,.09,vCt.x);
       vec3 c_=diffuseColor.rgb;vec4 Lb_=snL_(vW.xz,1.);c_*=mix(vec3(1.),vec3(.76,.87,1.02),wl*uSn);{float wn_=vn(vec2((p.x+p.y)*6.,vW.y*22.))*.6+vn(vec2((p.x-p.y)*17.,vW.y*47.))*.4;c_*=1.+(wn_-.5)*.5*wl*nr;}c_*=1.-.34*dp;c_*=mix(1.,.80+.10*sin(q.y*23.+sin(q.x*17.)*.6)*nr,pk_);c_*=1.+br_*(.10*uSn+(n2-.5)*.5*nr);if(q.x<200.){float ht_=smoothstep(.02,.055,-vCt.x)*smoothstep(.12,.55,vCt.w)*(1.-wl)*uSn;c_*=1.-ht_*(.30+.16*sin(q.y*23.+sin(q.x*17.)*.6)*nr);float wb_=br_*uSn;c_=mix(c_,snB_(Lb_,a,vW.xz),.9*wb_);hS=mix(hS,Lb_.z,wb_);nt.xy=mix(nt.xy,Lb_.xy*.67,wb_);}/* вне леса: мелкая колея тоже видна рисунком шин, вал у кромки того же цвета, что нарисованный */diffuseColor.rgb=c_;
       nt.y+=pk_*cos(q.y*23.+sin(q.x*17.)*.6)*.32*nr;vec2 cr_=vec2(vn(p*13.),vn(p*13.+5.))-.5+(vec2(vn(p*29.),vn(p*29.+5.))-.5)*.6;nt.xy+=cr_*(1.3*br_*(q.x<200.?.35:1.)+.8*wl)*nr;}
      vec2 cd=vW.xz-uCar.xy;`)});
  matD=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});matD.onBeforeCompile=s=>{s.vertexShader='attribute vec4 cut;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.y+=cut.x*1.6;')};
  // прогреть шейдер плитки заранее: иначе кадр замрёт на первом следе
  {const g=new THREE.BufferGeometry();for(const[n,z]of[['position',3],['normal',3],['color',3],['us',2],['hol',1],['cut',4]])g.setAttribute(n,new THREE.BufferAttribute(new Float32Array(3*z),z));const m=new THREE.Mesh(g,matT);m.frustumCulled=false;m.receiveShadow=true;m.castShadow=true;m.customDepthMaterial=matD;grp.add(m);const m2=new THREE.Mesh(g,mg);m2.frustumCulled=false;m2.receiveShadow=true;grp.add(m2);S.pw=[m,m2]}
  {const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pp.p,3));g.setAttribute('c',new THREE.BufferAttribute(pp.c,4));g.setAttribute('z',new THREE.BufferAttribute(pp.z,1));const m=pp.m=new THREE.Points(g,pt.mesh.material);m.frustumCulled=false;m.renderOrder=pt.mesh.renderOrder;m.visible=false;scene.add(m)}
  S.on=true}
// подключение: как у trial.js, через соседей
{const b=POLE.build,r=POLE.reset,p=POLE.step;POLE.build=async q=>{await b(q);window.ZAST&&await ZAST.mig();build(q)};POLE.reset=q=>{r(q);S.reset()};POLE.step=(dt,play)=>{p(dt,play);S.step(dt,play)}}
S.depth=snowD;S.deep=(s,u)=>s>TRA&&s<TRB?snowD(s,u):S.ou?SNO.deep(s,u):0;S.build=build;S._={get live(){return live},get ix(){return[ix1,ix2]},at:(x,z)=>{at(x,z);return[oC,oM,oD]},pour,pp};return S})();
