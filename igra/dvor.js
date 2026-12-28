// Дворы за площадью, ровная земля, сугробы по краю полосы, дома, фонари, стрелки, круг. План лежит в dvor_put.js. window.DVOR
// Физика заноса чужая и та же (driftmode.js): здесь только место, где она работает. Пружина сугроба тоже общая с площадью, её считает square.js.
window.DVOR=(()=>{
const {W,L,main:MN,cut:CT,B,near}=DVP,N=MN.length,cl=clamp,nrm=a=>Math.atan2(Math.sin(a),Math.cos(a)),fin=[];
// open: проёмы открыты (только свободная площадь и «Дворы»); mode: заезд начат кнопкой «Дворы»; on: машина во дворах; zone: площадь или дворы
let nh=0;/* 1: землю спрашивают без сугробов */const D={open:false,mode:false,on:false,zone:false,i:0,prog:0,lap:0,segs:[],lapT:0,best:0,dir:1,arch:false},subs=[];
D.sub=f=>{subs.push(f);return()=>subs.splice(subs.indexOf(f),1)};const fire_=(e,q)=>{for(const f of subs)f(e,q)};

// --- карта полосы: E — сколько метров до чистой полосы (минус: внутри), узлы через полметра, хватает и физике, и картинке
const GS=.5,Q0=[W(-124,14),W(-124,152),W(118,14),W(118,152)],GX=Math.floor(Math.min(...Q0.map(o=>o.x))),GZ=Math.floor(Math.min(...Q0.map(o=>o.z))),NX=Math.ceil((Math.max(...Q0.map(o=>o.x))-GX)/GS)+1,NZ=Math.ceil((Math.max(...Q0.map(o=>o.z))-GZ)/GS)+1,EM=9,E=new Float32Array(NX*NZ).fill(EM),NI=new Int16Array(NX*NZ).fill(-1);
for(const[A,m]of[[MN,1],[CT,0]])A.forEach((o,i)=>{const R=o.w+EM,a=Math.max(0,Math.floor((o.x-R-GX)/GS)),b=Math.min(NX-1,Math.ceil((o.x+R-GX)/GS)),c=Math.max(0,Math.floor((o.z-R-GZ)/GS)),d=Math.min(NZ-1,Math.ceil((o.z+R-GZ)/GS));for(let j=c;j<=d;j++)for(let k=a;k<=b;k++){const e=Math.hypot(GX+k*GS-o.x,GZ+j*GS-o.z)-o.w,n=j*NX+k;if(e<E[n]){E[n]=e;if(m)NI[n]=i}}});
const eAt=(x,z)=>{const u=(x-GX)/GS,v=(z-GZ)/GS,i=Math.floor(u),j=Math.floor(v);if(i<0||j<0||i>=NX-1||j>=NZ-1)return EM;const f=u-i,g=v-j,n=j*NX+i;return(E[n]*(1-f)+E[n+1]*f)*(1-g)+(E[n+NX]*(1-f)+E[n+NX+1]*f)*g};
const iAt=(x,z)=>{const i=Math.round((x-GX)/GS),j=Math.round((z-GZ)/GS);return i<0||j<0||i>=NX||j>=NZ?-1:NI[j*NX+i]};
D.e=eAt;

// --- земля. Дворы лежат на уровне улицы и чуть падают прочь от неё; за домами плавно уходят в прежнее поле. Ближе 23 м к оси улицы ничего не меняется
const BUMP={i:299,h:1,up:7,dn:7};// мягкий бугор: номер точки кольца, высота, подъём и спуск
const mask=(p,q,u)=>sst(23,31,u)*sst(-128,-113,p)*(1-sst(101,117,p))*(1-sst(147,166,q));
const hill=(x,z)=>{if(!BUMP.h)return 0;const i=iAt(x,z);if(i<0||Math.abs(i-BUMP.i)>14)return 0;const o=MN[BUMP.i],l=(x-o.x)*Math.sin(o.a)+(z-o.z)*Math.cos(o.a),t=l<0?1+l/BUMP.up:1-l/BUMP.dn;return t<=0?0:BUMP.h*t*t*(3-2*t)*(1-sst(.5,3,eAt(x,z)))};
D.base=(s,u,h)=>{const x=cx(s)+u,o=L(x,s),k=mask(o.p,o.q,u);if(k>0)h=lerp(h,prof(s)-.176-.010*Math.max(0,o.q-26),k)+hill(x,s)*k;return nh?h:h+thick(x,s,o)};
// h: сама земля, top: вместе со снегом, по верху которого и едут
D.h=(x,z)=>{nh=1;const h=base(z,x-cx(z));nh=0;return h};D.top=(x,z)=>base(z,x-cx(z));
D.off=(s,u)=>{const x=cx(s)+u;return Math.min(1,sst(23,25.5,u)*sst(.2,2.6,eAt(x,s)))};// укатано или рыхлое: звук, след шин и пыль

// --- дома: коробки в осях плана, у дома с аркой их две. Борт встречает отрезок стены, поэтому скользит
const BOX=[];for(const b of B){const a=b.p-b.w/2,c=b.p+b.w/2,q0=b.q-b.d/2,q1=b.q+b.d/2,m=b.arch?b.p+b.arch[0]:0;(b.arch?[[a,m-b.arch[1]],[m+b.arch[1],c]]:[[a,c]]).forEach(([p0,p1])=>BOX.push({p0,p1,q0,q1,h:b.h,b}))}
const SG=[];BOX.forEach((o,k)=>{const c=[W(o.p0,o.q0),W(o.p1,o.q0),W(o.p1,o.q1),W(o.p0,o.q1)],m=W((o.p0+o.p1)/2,(o.q0+o.q1)/2);o.c=c;for(let i=0;i<4;i++){const a=c[i],b=c[(i+1)%4],l=Math.hypot(b.x-a.x,b.z-a.z),tx=(b.x-a.x)/l,tz=(b.z-a.z)/l;let nx=tz,nz=-tx;if((a.x-m.x)*nx+(a.z-m.z)*nz<0){nx=-nx;nz=-nz}D.segs.push([a.x,a.z,b.x,b.z]);SG.push({x:a.x,z:a.z,l,tx,tz,nx,nz,k})}});
// --- снег: вал вдоль полосы, рыхлое поле за ним и левый валик площади. Настоящий рельеф: на него въезжают, его мнёт snow.js. Толщина лежит в узлах карты, на чистой полосе ровно ноль
let TH=null;const opL=s=>sst(3891.5,3894,s)*(1-sst(4006,4008.5,s));/* где валик площади проезжий; углы и концы держат по-прежнему */
const fr=(p,q)=>sst(-124,-113,p)*(1-sst(105,117,p))*(1-sst(142,151,q));
function snowMap(){TH=new Float32Array(NX*NZ);for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=GX+i*GS,z=GZ+j*GS,u=x-cx(z),n=j*NX+i,e=E[n];if(u<23||e<.75)continue;const o=L(x,z);if(Math.abs(o.p-AP)<7&&Math.abs(o.q-AR.q)<AR.d/2+1.5)continue;
   const up=sst(.7,2,e),a=(.60+.30*noise(x*.23,z*.23))*up*(1-sst(2.3,4.6,e)),f=(.30+.12*noise(x*.13,z*.13)+.05*noise(x*.5,z*.5)+.55*Math.max(0,noise(x*.085+7,z*.085))*sst(4,8,e))*up,
    b=(.8+.45*noise(z*.45,7))*.74*sst(.1,1.5,u-23)*(1-sst(2,4.8,u-23))*up*opL(z);TH[n]=Math.max(a,f*sst(23.5,26,u),b)*sst(-.1,.9,dBox(o.p,o.q))*fr(o.p,o.q)}}
const thick=(x,z)=>{if(!TH)snowMap();const u=(x-GX)/GS,v=(z-GZ)/GS,i=Math.floor(u),j=Math.floor(v);if(i<0||j<0||i>=NX-1||j>=NZ-1)return 0;const n=j*NX+i,f=u-i,g=v-j;return(TH[n]*(1-f)+TH[n+1]*f)*(1-g)+(TH[n+NX]*(1-f)+TH[n+NX+1]*f)*g};
D.snow=thick;
// глубина рыхлого для snow.js: вал рыхлый до самой земли, поэтому его пробивают насквозь
D.deep=(s,u)=>{if(!D.open)return 0;const t=thick(cx(s)+u,s);return t<.004?0:Math.min(1.05,t+.12*sst(.004,.2,t))};
// 0..1: насколько колесо в рыхлом. Тянет вниз ход (square.js), на полосе ноль
D.k=(x,z)=>x-cx(z)<23?0:sst(.03,.24,thick(x,z));
// корма в сугробе, а нос ещё на полосе: очки за касание
D.tail=(c,cs,sn)=>{const t=(x,z)=>{const X=c.pos.x+x*cs+z*sn,Z=c.pos.z-x*sn+z*cs;return X-cx(Z)<23?0:thick(X,Z)};return Math.max(t(.8,-1.86),t(-.8,-1.86))>.1&&Math.max(t(.8,1.6),t(-.8,1.6))<.06};
const dBox=(p,q)=>{let d=99;for(const o of BOX)d=Math.min(d,Math.hypot(Math.max(o.p0-p,0,p-o.p1),Math.max(o.q0-q,0,q-o.q1)));return d};
const AR=B.find(b=>b.arch),AP=AR.p+AR.arch[0],AH=AR.arch[2],inArch=(p,q,m=0)=>Math.abs(p-AP)<AR.arch[1]+.2&&Math.abs(q-AR.q)<AR.d/2+m;
D.hits=(x1,z1,x2,z2)=>{const dx=x2-x1,dz=z2-z1;for(const[a,b,c,d]of D.segs){const ex=c-a,ez=d-b,k=dx*ez-dz*ex;if(Math.abs(k)<1e-9)continue;const t=((a-x1)*ez-(b-z1)*ex)/k,s=((a-x1)*dz-(b-z1)*dx)/k;if(t>=0&&t<=1&&s>=0&&s<=1)return true}return false};
// забор, ларьки, загородки у людей: такие же отрезки. У забора две стороны, нормаль смотрит на машину
const OB=[];const wall_=(a,b,m)=>{const l=Math.hypot(b.x-a.x,b.z-a.z),tx=(b.x-a.x)/l,tz=(b.z-a.z)/l;let nx=tz,nz=-tx;if(m&&(a.x-m.x)*nx+(a.z-m.z)*nz<0){nx=-nx;nz=-nz}D.segs.push([a.x,a.z,b.x,b.z]);SG.push({x:a.x,z:a.z,l,tx,tz,nx,nz,k:-1,f:m?0:1})};
const FN=[],O_=W(0,80);for(const l of DVP.fence)for(let i=0;i<l.length-1;i++){const a=W(...l[i]),b=W(...l[i+1]),k=1.8/Math.hypot(b.x-a.x,b.z-a.z),X=(b.x-a.x)*k,Z=(b.z-a.z)*k;/* на стыках щиты с нахлёстом, нос в угол не пролезет */wall_(i?{x:a.x-X,z:a.z-Z}:a,i<l.length-2?{x:b.x+X,z:b.z+Z}:b,l[0][1]===44||l[0][1]===38?0:{x:2*a.x-O_.x,z:2*a.z-O_.z}/* за дальним забором ничего нет: держит всегда внутрь */);FN.push([l[i],l[i+1]])}
const solid=c=>{const m={x:0,z:0};for(const o of c){m.x+=o.x/4;m.z+=o.z/4}for(let i=0;i<4;i++)wall_(c[i],c[(i+1)%4],m);OB.push({c})};
// столбы: фонари и ворота во двор. Твёрдые, только пока дворы открыты
const PO=[],post_=(x,z,r=.13)=>PO.push({x,z,r,k:'post'});
// отрезки рядом с машиной раз в кадр, удары по ним на каждом шаге физики
let nS=[],nC=[];D.wall={n:0,t:0,last:null};const _d=new Float32Array(10),_g=new Array(10);
function gather(){nS.length=nC.length=0;const x=car.pos.x,z=car.pos.z;for(const s of SG){const a=x-s.x,b=z-s.z,t=cl(a*s.tx+b*s.tz,0,s.l);if(Math.hypot(a-s.tx*t,b-s.tz*t)<5){nS.push(s);if(s.f&&a*s.nx+b*s.nz<-.3){s.nx=-s.nx;s.nz=-s.nz}}}if(nS.length)for(const L_ of[BOX,OB])for(const o of L_)for(const c of o.c)if(Math.hypot(c.x-x,c.z-z)<4)nC.push(c)}
const bang=(px,pz,nx,nz)=>{const c=car,vn=(c.v.x+c.w.y*(pz-c.pos.z))*nx+(c.v.z-c.w.y*(px-c.pos.x))*nz;c.touch=.3;if(vn>0){impulse(px,pz,nx,nz,vn,0,.05,'wall');if(vn>.5&&D.wall.t<=0){D.wall.n++;D.wall.last={x:px,z:pz,v:vn};D.wall.log&&D.wall.log.push(D.wall.last)}D.wall.t=.4}};
D.bumps=(c,cs,sn)=>{if(!nS.length)return;_d.fill(9);let mx=0,mX=0,mZ=0;
  for(const s of nS)for(let i=0;i<10;i++){const[x,z]=RIM[i],a=c.pos.x+x*cs+z*sn-s.x,b=c.pos.z-x*sn+z*cs-s.z,t=a*s.tx+b*s.tz;if(t<0||t>s.l)continue;const d=-(a*s.nx+b*s.nz);if(d>0&&d<1.4&&d<_d[i]){_d[i]=d;_g[i]=s}}
  for(let i=0;i<10;i++){if(_d[i]>2)continue;const[x,z]=RIM[i],s=_g[i];bang(c.pos.x+x*cs+z*sn,c.pos.z-x*sn+z*cs,-s.nx,-s.nz);if(_d[i]>mx){mx=_d[i];mX=s.nx;mZ=s.nz}}
  // угол дома внутри кузова: грань берём ближнюю
  for(const o of nC){const a=o.x-c.pos.x,b=o.z-c.pos.z,x=a*cs-b*sn,z=a*sn+b*cs,ox=.8-Math.abs(x),oz=1.82-Math.abs(z);if(ox<=0||oz<=0)continue;let nx,nz;if(ox<oz){const g=Math.sign(x)||1;nx=g*cs;nz=-g*sn}else{const g=Math.sign(z)||1;nx=g*sn;nz=g*cs}bang(o.x,o.z,nx,nz);const e=Math.min(ox,oz);if(e>mx){mx=e;mX=-nx;mZ=-nz}}
  if(mx){const q=Math.min(.03,mx*.5);c.pos.x+=mX*q;c.pos.z+=mZ*q}};
// прежние стены вдоль дороги слева во дворах не нужны
let dal=0,inY=true;/* внутри забора; снаружи обочина как обочина */D.pass=w=>D.open&&inY&&w[2]>0&&w[3]>40&&car.pos.z>3800&&car.pos.z<4080;

const eg=s=>s>3877&&s<4023?SQ._.edge(cl(s,3879,4021)):15;
// где валик площади проезжий: не только в проёмах, а почти весь
D.gap=(x,z)=>{const e=eAt(x,z);return opL(z)>.5||e<.9||e<4&&x-cx(z)>eg(z)};

// ---------- постройка
let G=null,guide=null,gm=null,lamps=[],ice=null,bkA=null,bkB=null,bkP=null,isOpen=null;const M4=new THREE.Matrix4(),q4=new THREE.Quaternion(),e4=new THREE.Euler(),p4=new THREE.Vector3(),s4=new THREE.Vector3(1,1,1);
const inBox=(x,z)=>{const u=x-cx(z);if(u<22||u>175||z<3800||z>4080)return false;const o=L(x,z);return o.p>-126&&o.p<115&&o.q<164};
function build(sc){G=new THREE.Group();sc.add(G);clear_();ground();houses();signs(sc);lights();fence_();people_();banks();
  {const b=document.getElementById('dvr');if(b)b.onclick=()=>D.start()}hooks()}
// что стояло на месте дворов: в обычной поездке стоит и дальше, только опущено на новую землю; пока проёмы открыты, убрано. Списки посадок не трогаем, чтобы остальной лес рос там же
const OI=[],OP=[];
function clear_(){const dv=window.DVOR,h0=(x,z)=>{window.DVOR=undefined;const h=base(z,x-cx(z));window.DVOR=dv;return h},dy=(x,z)=>D.h(x,z)-h0(x,z);for(const c of chunks){if(c.s0+CH<3800||c.s0>4080)continue;
   for(const m of c.inst||[]){const A=m.instanceMatrix.array,C=m.instanceColor&&m.instanceColor.array,a=[],b=[];for(let i=0;i<m.full;i++)(inBox(A[i*16+12],A[i*16+14])?b:a).push(i);if(!b.length)continue;const A0=A.slice(),C0=C&&C.slice();[...a,...b].forEach((i,n)=>{for(let k=0;k<16;k++)A[n*16+k]=A0[i*16+k];if(C)for(let k=0;k<3;k++)C[n*3+k]=C0[i*3+k];if(n>=a.length)A[n*16+13]+=dy(A[n*16+12],A[n*16+14])});m.instanceMatrix.needsUpdate=true;if(C)m.instanceColor.needsUpdate=true;OI.push([m,a.length,m.full])}
   for(const g of c.props||[]){const p=g.position;const lo=p.x-cx(p.z)<27&&eAt(p.x,p.z)>1.8;if(!inBox(p.x,p.z)||lo&&!/^(trash|tyre)$/.test(g.name))continue;if(!lo)p.y+=dy(p.x,p.z);g.updateMatrix();g.updateMatrixWorld(true);OP.push([c,g])}}
  let n=0;for(const t of solids){const u=t.x-cx(t.z);if(inBox(t.x,t.z)&&(u>27||eAt(t.x,t.z)<1.8))continue;solids[n++]=t}solids.length=n}
const swap_=b=>{for(const[m,k,f]of OI){m.full=b?k:f;m.count=m.full}for(const[c,g]of OP)if(b){c.group.remove(g);c.props=c.props.filter(q=>q!==g)}else if(!c.props.includes(g)){c.group.add(g);c.props.push(g)}};
// своя сетка через полметра на материале дороги: полоса выглядит укатанной, как площадь, остальное целиной. Старые треугольники под ней выброшены
function ground(){const mat=chunks[0].mesh.material,U0=[20];for(let u=20.5;u<150;u+=.5)U0.push(u);U0.push(150,154,160,170,190);const UC=U0.filter((u,i)=>u<150?(u-20)%5===0||u===23||u===27||u===31:true),j20=colsU.indexOf(20),nc0=colsU.length;
  for(const c of chunks){if(c.s0<3800-1||c.s0>=4080)continue;{const a=c.mesh.geometry.index.array,o=[];for(let i=0;i<a.length;i+=3)if(Math.min(a[i]%nc0,a[i+1]%nc0,a[i+2]%nc0)<j20)o.push(a[i],a[i+1],a[i+2]);c.mesh.geometry.setIndex(new THREE.BufferAttribute(new Uint16Array(o),1))}
   const crs=c.s0<3840||c.s0>=4040,US=[17,19.4,...(crs?UC:U0)],ds=crs?1:.5,nr=Math.round(CH/ds)+1,nc=US.length,H=new Float32Array((nr+2)*nc),n=nr*nc,P=new Float32Array(n*3),Nn=new Float32Array(n*3),C=new Float32Array(n*3),V=new Float32Array(n*2);
   for(let i=-1;i<=nr;i++){const s=c.s0+i*ds;for(let j=0;j<nc;j++){const u=US[j],x=cx(s)+u,o=L(x,s);H[(i+1)*nc+j]=base(s,u)}}
   // край у прежней земли: та же прямая между её редкими столбцами
   if(c.s0<3801||c.s0>4039)for(let j=0;j<nc;j++){const i=c.s0<3801?0:nr-1,s=c.s0+i*ds,u=US[j];let m=0;while(m<nc0-2&&colsU[m+1]<=u)m++;const a=colsU[m],b=colsU[m+1];H[(i+1)*nc+j]=lerp(base(s,a),base(s,b),cl((u-a)/(b-a),0,1))}
   for(let i=0,k=0;i<nr;i++){const s=c.s0+i*ds,x0=cx(s),cd=cxd(s);for(let j=0;j<nc;j++,k++){const u=US[j],x=x0+u,h=(i+1)*nc+j,jl=Math.max(0,j-1),jr=Math.min(nc-1,j+1),du=(H[(i+1)*nc+jr]-H[(i+1)*nc+jl])/(US[jr]-US[jl]),dz=(H[h+nc]-H[h-nc])/(2*ds),nx=-du,nz=-(dz-cd*du),l=1/Math.hypot(nx,1,nz),e=eAt(x,s);
     P[k*3]=x;P[k*3+1]=H[h]-(j>1?0:.04);P[k*3+2]=s;Nn[k*3]=nx*l;Nn[k*3+1]=l;Nn[k*3+2]=nz*l;C[k*3]=1;C[k*3+2]=noise(x*.09,s*.09)*.5+.5;
     // шейдер дороги сам решает по «метрам от оси», где укатано: отдаём ему расстояние до края полосы
     const w=sst(23.5,27,u),b=iAt(x,s),t=b<0?0:Math.abs(b%60-30)-15;const lv=cl(23.6+(e-.2)*3,13,60);V[k*2]=Math.min(lerp(u,lv,w),lv);V[k*2+1]=lerp(s,3949+t,w)}}
   const I=new Uint32Array((nr-1)*(nc-1)*6);for(let i=0,q=0;i<nr-1;i++)for(let j=0;j<nc-1;j++){const a=i*nc+j;I[q++]=a;I[q++]=a+nc;I[q++]=a+1;I[q++]=a+1;I[q++]=a+nc;I[q++]=a+nc+1}
   const g=new THREE.BufferGeometry();for(const[k,a,z]of[['position',P,3],['normal',Nn,3],['color',C,3],['hol',new Float32Array(n),1],['us',V,2]])g.setAttribute(k,new THREE.BufferAttribute(a,z));g.setIndex(new THREE.BufferAttribute(I,1));g.computeBoundingBox();g.bx=g.boundingBox;const m=new THREE.Mesh(g,mat);m.receiveShadow=true;m.renderOrder=1;c.group.add(m);c.dv={m,P,nc,nr,ds}/* отсюда snow.js берёт землю под колею */}
  // каток на широкой дуге: темнее и глаже видом, едет так же
  {const a=ICE[0],b=ICE[1],n=b-a+1,g=new THREE.PlaneGeometry(1,1,8,n-1),p=g.attributes.position.array,c=new Float32Array(n*9*4);for(let i=0,k=0;i<n;i++){const o=MN[(a+i)%N],f=sst(0,6,i)*(1-sst(n-7,n-1,i));for(let j=0;j<=8;j++,k++){const t=(j/4-1),r=t*(o.w-.3),x=o.x+Math.cos(o.a)*r,z=o.z-Math.sin(o.a)*r;p[k*3]=x;p[k*3+1]=D.h(x,z)+.012;p[k*3+2]=z;c[k*4]=c[k*4+1]=c[k*4+2]=1;c[k*4+3]=f*(1-sst(.7,1,Math.abs(t)))}}up_(g);g.setAttribute('color',new THREE.BufferAttribute(c,4));
   ice=new THREE.Mesh(g,std({color:0x2b4256,roughness:.16,metalness:.1,snow:0,transparent:true,opacity:.8,vertexColors:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));ice.receiveShadow=true;ice.renderOrder=1;G.add(ice)}}
const up_=g=>{g.computeVertexNormals();if(g.attributes.normal.array[1]<0){const x=g.index.array;for(let i=0;i<x.length;i+=3){const t=x[i];x[i]=x[i+1];x[i+1]=t}g.computeVertexNormals()}};
const ICE=[0,0];{let a=1e9,b=0;MN.forEach((o,i)=>{if(o.q>98&&o.p<-24){a=Math.min(a,i);b=Math.max(b,i)}});ICE[0]=a;ICE[1]=b}
// дома, ларьки и зрители стоят в dvor_dom.js
let DG=null;function houses(){G.add(DG=DDOM.build(G,D,{W,BOX,B,AR,AP,AH}))}
// забор вокруг двора: плиты с ромбами и снегом поверху. Стоит ровно на отрезках, в которые упирается борт
function fence_(){const t=canvasTex(256,192,(c,w,h)=>{c.fillStyle='#a3a49e';c.fillRect(0,0,w,h);const a=32,b=27;for(let y=0;y<3;y++)for(let x=0;x<4;x++){const X=32+x*64,Y=30+y*54;for(const[k,p]of[['#c3c4bd',[-1,0,0,-1]],['#b0b1aa',[0,-1,1,0]],['#74766f',[1,0,0,1]],['#8a8b84',[0,1,-1,0]]]){c.fillStyle=k;c.beginPath();c.moveTo(X,Y);c.lineTo(X+p[0]*a*.92,Y+p[1]*b*.92);c.lineTo(X+p[2]*a*.92,Y+p[3]*b*.92);c.fill()}}c.fillStyle='#8d8f88';c.fillRect(0,0,5,h);c.fillRect(w-5,0,5,h);c.fillRect(0,h-20,w,20);let q=5;const r=()=>(q=q*16807%2147483647)/2147483647;for(let i=0;i<70;i++){c.fillStyle=r()<.5?'rgba(40,40,36,.10)':'rgba(255,255,255,.08)';c.fillRect(r()*w,r()*h,2+r()*14,4+r()*34)}});
  const L_=[];for(const[a,b]of FN){const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/3));for(let i=0;i<n;i++){const p=(i+.5)/n,o=W(lerp(a[0],b[0],p),lerp(a[1],b[1],p)),A_=W(...a),B_=W(...b);L_.push([o.x,D.h(o.x,o.z)-.12+.05*noise(i*3.1,l),o.z,Math.atan2(-(B_.z-A_.z),B_.x-A_.x),l/n])}}
  const g=merge([new THREE.BoxGeometry(1,2.5,.12).translate(0,1.25,0)]),sn=new THREE.BoxGeometry(1.01,.16,.24,1,1,1).translate(0,2.55,0),mk=(G_,m)=>{const o=new THREE.InstancedMesh(G_,m,L_.length);L_.forEach(([x,y,z,a,l],i)=>{o.setMatrixAt(i,M4.compose(p4.set(x,y,z),q4.setFromEuler(e4.set(0,a,0)),s4.set(l,1,1)))});s4.set(1,1,1);o.frustumCulled=false;o.receiveShadow=true;G.add(o);return o};
  mk(g,std({map:t,roughness:.9,snow:.12}));mk(sn,std({color:0xc6ced8,roughness:.92,snow:.5}))}
// твёрдое, что раньше пряталось за сугробом: ларьки, крыльцо под козырьком, люди за загородкой, ворота во двор
function people_(){const bars=[],kr=[],ks=[];
  for(const[p,q0]of[[-28,126],[-21.6,122]]){let q=q0;for(let i=0;i<120;i++){const m=W(p,q);if(eAt(m.x,m.z)<=5)break;q-=.1}const a=Math.atan2(84-q,-19-p),f=(r,d)=>W(p-Math.sin(a)*r+Math.cos(a)*d,q+Math.cos(a)*r+Math.sin(a)*d);solid([f(-1.5,-1.1),f(1.5,-1.1),f(1.5,1.2),f(-1.5,1.2)])}
  const pen=L_=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const[p,q]of L_){a=Math.min(a,p-.75);b=Math.max(b,p+.75);c=Math.min(c,q-.7);d=Math.max(d,q+.7)}const C=[W(a,c),W(b,c),W(b,d),W(a,d)];solid(C);for(let i=0;i<4;i++){const A=C[i],B_=C[(i+1)%4],l=Math.hypot(B_.x-A.x,B_.z-A.z),r=Math.atan2(-(B_.z-A.z),B_.x-A.x),n=Math.max(2,Math.round(l/.28)),y=k=>D.top(lerp(A.x,B_.x,k),lerp(A.z,B_.z,k)),y0=y(0),y1=y(1);for(let j=0;j<=n;j++){const k=j/n,e=j===0||j===n;bars.push(new THREE.CylinderGeometry(e?.03:.014,e?.03:.014,e?1.5:.8,5).translate(lerp(A.x,B_.x,k),lerp(y0,y1,k)+(e?.38:.68),lerp(A.z,B_.z,k)))}
     for(const h of[1.08,.28])bars.push(new THREE.CylinderGeometry(.024,.024,l,5).rotateZ(Math.PI/2).rotateZ(Math.atan2(y1-y0,l)).rotateY(r).translate((A.x+B_.x)/2,(y0+y1)/2+h,(A.z+B_.z)/2))}};
  for(const x of DDOM._.crowd)if(x.L){const H=x.L.map(o=>[o.m.position.z,o.m.position.x]),U_=[];for(const h of H){const g=U_.find(g=>g.some(k=>Math.hypot(k[0]-h[0],k[1]-h[1])<4));g?g.push(h):U_.push([h])}U_.forEach(pen)}
  // бабушка у левого края площади стоит там всегда: теперь за такой же загородкой
  for(const c of chunks)for(const g of c.props||[]){const p=g.position,u=p.x-cx(p.z);if(u<23||u>27||p.z<PZ0||p.z>PZ1||eAt(p.x,p.z)<1.8)continue;let b=0;g.traverse(o=>{if(/^lyudi/.test(o.name||''))b=1});if(b){const l=L(p.x,p.z);pen([[l.p,l.q]])}}
  if(bars.length){const m=new THREE.Mesh(merge(bars),std({color:0x9aa3ab,roughness:.5,metalness:.4}));G.add(m)}
  // козырьки подъездов: места берём из готовой картинки, чтобы упор был ровно по ним
  for(const m of DG.children){if(!m.isMesh||!Object.values(PROPS.mats).includes(m.material)&&!(window.DINAST&&m.material===DINAST._.mat)/* у дома со словом своя копия */)continue;const P=m.geometry.attributes.position;for(const b of BOX){if(b.b.k!=='panel')continue;for(const e of[-1,1]){const A=[],w=e>0?b.q1:b.q0;for(let i=0;i<P.count;i++)if(Math.abs(P.getY(i)-b.y-3.29)<.012&&Math.abs((P.getX(i)-w)*e-1.8)<.02&&P.getZ(i)>b.p0-.1&&P.getZ(i)<b.p1+.1&&!A.some(a=>Math.abs(a-P.getZ(i))<.05))A.push(P.getZ(i));A.sort((x,y)=>x-y);for(let i=0;i+1<A.length;i++)if(Math.abs(A[i+1]-A[i]-3.4)<.05){const a=A[i]+.02,b=A[i+1]-.02,d=w+e*1.74,o=W((a+b)/2,w+e*.88),y=D.h(o.x,o.z);solid([W(a,w),W(b,w),W(b,d),W(a,d)]);for(const[t,h,g]of[[kr,.52,0],[ks,.09,.52]])t.push(new THREE.BoxGeometry(1.72,h,b-a).translate(w+e*.87,y+g+h/2-.06,(a+b)/2))}}}}
  // крыльцо под козырьком: бетонная плита со снегом, в неё и упирается бампер
  if(kr.length)for(const[t,m]of[[kr,std({color:0x8b8d86,roughness:.9,snow:.1})],[ks,std({color:0xc6ced8,roughness:.92,snow:.5})]]){const o=new THREE.Mesh(merge(t),m);o.receiveShadow=true;DG.add(o)}
  {const o=MN[MN.findIndex(o=>o.q>24)],w=o.w+2.2;for(const s of[-w,w])post_(o.x+Math.cos(o.a)*s,o.z-Math.sin(o.a)*s,.09)}}
// повороты плана: где радиус меньше тридцати, там снаружи дуги щиты со стрелками, а перед ней один большой
const TURN=[];{const n=N,r=MN.map((o,i)=>nrm(MN[(i+5)%n].a-MN[(i-5+n)%n].a)/10);let c=null;for(let i=0;i<n;i++){const k=r[i];if(Math.abs(k)>1/30){if(c&&c.s===Math.sign(k)&&i-c.b<6){c.b=i;c.k=Math.max(c.k,Math.abs(k))}else TURN.push(c={a:i,b:i,s:Math.sign(k),k:Math.abs(k)})}}}
D.turns=TURN;
const FAN=[[-50.4,97],[-33.8,126],[-24.6,123]];function signs(){const t=canvasTex(256,192,(c,w,h)=>{c.fillStyle='#15181b';c.fillRect(0,0,w,h);c.strokeStyle='#ffc21f';c.lineWidth=10;c.strokeRect(8,8,w-16,h-16);c.fillStyle='#ffc21f';for(const x of[44,136]){c.beginPath();c.moveTo(x,30);c.lineTo(x+38,30);c.lineTo(x+84,h/2);c.lineTo(x+38,h-30);c.lineTo(x,h-30);c.lineTo(x+46,h/2);c.fill()}});
  const L_=[],P_=[],put=(i,s,k,back,tn)=>{const o=MN[(i+N)%N],r=-s*(o.w+2.5)/* снаружи дуги */,x=o.x+Math.cos(o.a)*r,z=o.z-Math.sin(o.a)*r,q=L(x,z);if(x-cx(z)<26||eAt(x,z)<1.4||dBox(q.p,q.q)<.5||L_.some(l=>Math.hypot(l[0]-x,l[2]-z)<8.5)||FAN.some(f=>Math.hypot(f[0]-q.p,f[1]-q.q)<5.5)/* не перед зрителями */)return;const f=MN[(i-back+N)%N],a=Math.atan2(f.x-x,f.z-z);L_.push([x,D.h(x,z),z,a,k,s,tn])};
  for(const t of TURN){if(!TS.includes(t))continue;const m=Math.max(3,Math.round((t.b-t.a+6)/10));/* реже: сплошной забор из стрелок читался хуже одной */put(t.a-13,t.s,1.25,22,t);for(let j=0;j<m;j++)put(Math.round(lerp(t.a-1,t.b-2,j/(m-1))),t.s,1,14,t)}
  // по щиту с двух сторон у каждого проёма, чтобы выезд был виден с площади
  for(const[p,s]of[[52,1],[-62.5,1]]){const o=W(p,26.2);L_.push([o.x,D.h(o.x,o.z),o.z,Math.atan2(W(0,0).x-o.x,W(p-14,0).z-o.z),1.35,s,p>0?TURN.find(t=>t.b-t.a>4):null])}
  const g=new THREE.PlaneGeometry(2.3,1.72),mk=(m,G_,f)=>{const o=new THREE.InstancedMesh(G_,m,L_.length);L_.forEach((q,i)=>{f(q);o.setMatrixAt(i,M4)});o.frustumCulled=false;G.add(o);return o};
  // стрелка на картинке смотрит вправо: для левого поворота щит перевёрнут
  SGN=L_;sgM=mk(new THREE.MeshBasicMaterial({map:t,color:0xffffff,transparent:true,opacity:.96}/* рисуется после дыма шестёрок и светит сквозь него: иначе за дымом щит становился белым прямоугольником *//* с изнанки щита стрелка смотрела бы наоборот, поэтому сзади его не видно */),g,([x,y,z,a,k,s])=>M4.compose(p4.set(x,y+1.25+.75*k,z),q4.setFromEuler(e4.set(0,a,s>0?Math.PI:0,'YXZ')),s4.set(k,k,k)));sgM.renderOrder=4;
  sgP=mk(std({color:0x3b3f44,roughness:.7}),new THREE.CylinderGeometry(.05,.05,2,6).translate(0,1,0),([x,y,z,a,k])=>M4.compose(p4.set(x-Math.sin(a)*.08,y-.1,z-Math.cos(a)*.08),q4.identity(),s4.set(1,(1.3+.3*k)/2+.35,1)));s4.set(1,1,1);
  // бегущие стрелки над полосой перед носом, как на площади, только жёлтые и ведут по кругу
  {const h=new THREE.Shape();[[0,.7],[.85,-.12],[.85,-.55],[0,.24],[-.85,-.55],[-.85,-.12]].forEach(([x,y],i)=>i?h.lineTo(x,y):h.moveTo(x,y));guide=new THREE.InstancedMesh(new THREE.ShapeGeometry(h).rotateX(-Math.PI/2).rotateY(Math.PI).rotateX(-.95),gm=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.92,depthWrite:false,fog:false,toneMapped:false,side:THREE.DoubleSide}),GN);for(let i=0;i<GN;i++)guide.setColorAt(i,gc.setRGB(1,.7,.1));guide.count=0;guide.frustumCulled=false;guide.renderOrder=5;G.add(guide)}}
const GN=5,gc=new THREE.Color();
// щиты: ярко горят только у ближайшего поворота впереди, остальные притушены, чтобы на экране не спорили стрелки в разные стороны. У самой камеры тоже гаснут: там счёт и угол
let SGN=[],sgM=null,sgP=null,sgT=0;
// щит на палке: задела, и он лёг в снег. На новом заезде снова стоит
const fT=new THREE.Matrix4(),fR=new THREE.Matrix4(),fA=new THREE.Vector3();let sgF=[];
function knock(dt){const c=car,cs=Math.cos(c.yaw||0),sn=Math.sin(c.yaw||0),v=Math.hypot(c.v.x,c.v.z);if(D.on&&v>1&&c.pos.y<D.top(c.pos.x,c.pos.z)+2)SGN.forEach((q,i)=>{const a=q[0]-c.pos.x,b=q[2]-c.pos.z;if(a*a+b*b>6||sgF.some(f=>f.i===i))return;const x=a*cs-b*sn,z=a*sn+b*cs;if(Math.abs(x)>.92||z>1.95||z<-2)return;const f={i,t:0,x:c.v.z/v,z:-c.v.x/v,m:[sgM,sgP].map(m=>{const M=new THREE.Matrix4();m.getMatrixAt(i,M);return M})};sgF.push(f);c.v.x*=.96;c.v.z*=.96;sfx('bump',.5);if(window.KUCHA)KUCHA.hit(q[0],q[1]+.3,q[2],26,Math.min(9,v))});
  for(const f of sgF)if(f.t<1){f.t=Math.min(1,f.t+dt*2.6);lay_(f,f.t*f.t*1.42)}}
function lay_(f,a){const q=SGN[f.i];[sgM,sgP].forEach((m,k)=>{fR.makeRotationAxis(fA.set(f.x,0,f.z),a);fT.makeTranslation(q[0],q[1]+.12*Math.min(1,a),q[2]).multiply(fR).multiply(M4.makeTranslation(-q[0],-q[1],-q[2])).multiply(f.m[k]);m.setMatrixAt(f.i,fT);m.instanceMatrix.needsUpdate=true})}
const TS=TURN.filter((t,i)=>{const n=TURN[i+1];return t.b-t.a>4&&!(t.b-t.a<10&&n&&n.a-t.b<10&&n.s!==t.s)/* короткий излом перед встречным поворотом щитов не получает, иначе спорят */});D.next=()=>{let b=null,m=1e9;for(const t of TS){const d=((t.b-13-D.i)%N+N)%N;if(d<m){m=d;b=t}}return b};
function lit(dt){if((sgT-=dt)>0||!sgM)return;sgT=.05;const t=D.dir>0?D.next():null,c=cam.position;let ch=false;SGN.forEach((q,i)=>{const near_=Math.hypot(q[0]-c.x,q[2]-c.z),w=(q[6]===t?1:.13)*(near_<11?.4:1),o=q[7]===undefined?1:q[7];if(Math.abs(w-o)<.004&&q[7]!==undefined)return;q[7]=o+(w-o)*.45;gc.setRGB(q[7],q[7],q[7]);sgM.setColorAt(i,gc);ch=true});if(ch)sgM.instanceColor.needsUpdate=true}
// фонари: у поворотов чаще. Свет даёт общая десятка ламп, ей нужно честное расстояние (l.q)
const LI=[];{let k=0;for(let i=44;i<N-40;){LI.push([i,TURN.find(t=>i>=t.a-6&&i<=t.b+6)]);i+=k++%2?19:21}}
function lights(){const P_=[];for(const[i,t]of LI){const o=MN[i];for(const s of t?[-t.s,t.s]:[1,-1]){const r=s*(o.w+2.9),x=o.x+Math.cos(o.a)*r,z=o.z-Math.sin(o.a)*r,q=L(x,z);if(x-cx(z)<26||eAt(x,z)<1.8||dBox(q.p,q.q)<.6)continue;const y=D.h(x,z);P_.push([x,y,z,Math.atan2(o.x-x,o.z-z)]);post_(x,z);const l={x:x+(o.x-x)*.25,y:y+5.6,z:z+(o.z-z)*.25,dv:1,q:0};lamps.push(l);break}}
  {const a=W(AP,AR.q),l={x:a.x,y:D.h(a.x,a.z)+AH-.25,z:a.z,dv:1,q:0,i:1.6};lamps.push(l)}for(const[p,q,i]of[[-26,118.5,1.1],[-49,101.5,.9]]){const a=W(p,q);/* свет от ларьков и у зрителей */lamps.push({x:a.x,y:D.h(a.x,a.z)+3.4,z:a.z,dv:1,q:0,i})}LAMPS.push(...lamps);
  const pg=merge([new THREE.CylinderGeometry(.06,.09,5.8,8).translate(0,2.9,0),new THREE.CylinderGeometry(.045,.045,1.7,6).rotateX(Math.PI/2).translate(0,5.75,.8)]),m=new THREE.InstancedMesh(pg,std({color:0x4a4e53,roughness:.7}),P_.length);P_.forEach(([x,y,z,a],i)=>{M4.compose(p4.set(x,y-.1,z),q4.setFromEuler(e4.set(0,a,0)),s4.set(1,1,1));m.setMatrixAt(i,M4)});m.frustumCulled=false;m.castShadow=true;G.add(m)}
// проёмы в левом валике площади: закрыты в обычной поездке, открыты на свободной площади
function banks(){const g=SQ.bankL.geometry,p=g.attributes.position;bkP=p;bkA=p.array.slice();bkB=p.array.slice();for(let i=0;i<p.count;i++){const x=bkA[i*3],z=bkA[i*3+2],k=Math.max(opL(z),1-sst(.5,1.7,eAt(x,z)));if(k>0)bkB[i*3+1]=lerp(bkA[i*3+1],D.h(x,z)-.25,k)}}
function setOpen(b){if(b===isOpen)return;isOpen=b;swap_(b);for(const o of PO){const c=chunkAt(o.z);c.sol=(c.sol||[]).filter(q=>q!==o);if(b)c.sol.push(o)}bkP.array.set(b?bkB:bkA);bkP.needsUpdate=true;SQ.bankL.geometry.computeVertexNormals()}

// ---------- камера: между ней и машиной не должно быть стены, под аркой не выше свода
let arm=1;D.cam=(c,dt)=>{const p=car.pos;if(!G||p.z<3800||p.z>4080||!(D.on||arm<.999||nS.length)){arm=1;return}const a=L(p.x,p.z),b=L(c.x,c.z),dp=b.p-a.p,dq=b.q-a.q;let w=1;
  for(const o of BOX){let e=.5;const d0=Math.hypot(Math.max(o.p0-a.p,0,a.p-o.p1),Math.max(o.q0-a.q,0,a.q-o.q1));if(d0<e)e=Math.max(0,d0*.8);let t0=0,t1=1;for(const[s,d,l,h]of[[a.p,dp,o.p0-e,o.p1+e],[a.q,dq,o.q0-e,o.q1+e]]){if(Math.abs(d)<1e-6){if(s<=l||s>=h)t0=2;continue}const x=(l-s)/d,y=(h-s)/d;t0=Math.max(t0,Math.min(x,y));t1=Math.min(t1,Math.max(x,y))}if(t0<=t1)w=Math.min(w,t0)}
  for(const[f,g]of FN){const ex=g[0]-f[0],eq=g[1]-f[1],k=dp*eq-dq*ex;if(Math.abs(k)<1e-6)continue;const X=f[0]-a.p,Y=f[1]-a.q,t=(X*eq-Y*ex)/k,r=(X*dq-Y*dp)/k;if(t>0&&t<1.1&&r>=0&&r<=1)w=Math.min(w,t-.4/Math.hypot(dp,dq))}/* и не за забором */
  w=cl(w,.3,1);arm+=(w-arm)*(1-Math.exp(-dt*(w<arm?26:3.5)));const k=Math.min(arm,w+.04);if(k<.998){c.x=p.x+(c.x-p.x)*k;c.z=p.z+(c.z-p.z)*k;c.y+=(1-k)*1.7}
  const q=L(c.x,c.z);if(inArch(q.p,q.q,.9))c.y=Math.min(c.y,D.h(c.x,c.z)+AH-.55)};

// ---------- возврат на полосу: Кочка плавно переезжает, а не прыгает
let gl=null;const A0=new THREE.Vector3(),A1=new THREE.Vector3(),Qa=new THREE.Quaternion(),Qb=new THREE.Quaternion(),Y_=new THREE.Vector3(0,1,0);
D.back=(txt='Снова на полосе')=>{if(gl||dead)return false;const c=car,m=near(c.pos.x,c.pos.z),o=MN[m.i],v=c.v.x*Math.sin(o.a)+c.v.z*Math.cos(o.a),d=Math.abs(v)>1.5?Math.sign(v):D.dir||1,a=o.a+(d<0?Math.PI:0);A0.copy(c.pos);Qa.copy(c.q);let h=-9;for(const[x,z]of WH)h=Math.max(h,height(o.x+x,o.z+z));A1.set(o.x,h+WR-DROOP-.06,o.z);Qb.setFromAxisAngle(Y_,a);gl={t:0,T:cl(A0.distanceTo(A1)/14,.35,.9),a};stuck=out=lay=0;stuckT=0;say(txt,'',1.3);return true};
function glide(dt){gl.t+=dt;const k=sst(0,1,gl.t/gl.T),c=car;c.pos.lerpVectors(A0,A1,k);c.pos.y+=Math.sin(k*Math.PI)*.5;c.q.copy(Qa).slerp(Qb,k);c.v.set(0,0,0);c.w.set(0,0,0);c.dr=c.beta=0;if(gl.t>=gl.T){c.v.set(Math.sin(gl.a)*5,0,Math.cos(gl.a)*5);for(const w of c.wheels)w.w=5/WR;gl=null}}

// ---------- шаг
let stuck=0,out=0,outN=0,lay=0,cr=2,run=0,top=0,r0=0,pi=null,cutOn=0,runN=-1,said=0,lapS=0,lapB=0,lapM=0,lastS='';
// куски круга: проехал боком больше половины, получил фигуру в серию
const FG=[{n:'Котельная боком',p:[66,103],q:[64,112],c:250},{n:'Двор у арки',p:[-20,24],q:[58,86],c:250},{n:'Каток боком',p:[-90,-30],q:[92,126],c:300},{n:'Въезд боком',p:[-60,-42],q:[26,76],c:200}].map(f=>{const o=W((f.p[0]+f.p[1])/2,(f.q[0]+f.q[1])/2);return{...f,k:'yard',i:-1,x:o.x,z:o.z,l:0,b:0,cool:0,fl:0}}),ARF={k:'yard',n:'Арка боком',i:-1,...W(AP,AR.q),l:0,b:0,cool:0,fl:0,c:400};
const row=()=>PARTY.on&&PARTY.st===1;
function figs(o,ds,dr){for(const f of FG){if(o.p>f.p[0]&&o.p<f.p[1]&&o.q>f.q[0]&&o.q<f.q[1]){f.l+=ds;if(dr)f.b+=ds}else if(f.l){if(f.l>22&&f.b/f.l>.5&&row())SQ._.take_(f,f.c,f.n);f.l=f.b=0}}
  if(inArch(o.p,o.q)){ARF.l+=ds;if(dr)ARF.b+=ds}else if(ARF.l){if(ARF.l>8&&ARF.b/ARF.l>.4&&row()&&D.wall.t<=0)SQ._.take_(ARF,ARF.c,ARF.n);ARF.l=ARF.b=0}}
function reset_(){later=null;les=0;D.on=D.zone=false;D.i=0;D.prog=D.lap=0;D.dir=1;for(const f of sgF)lay_(f,0);sgF=[];cr=2;outN=0;run=top=r0=0;pi=null;stuck=out=lay=cutOn=said=0;lapS=lapB=lapM=0;D.lapT=0;gl=null;for(const f of[...FG,ARF])f.l=f.b=0;D.wall.n=0;D.wall.t=0}
D.step=(dt,play)=>{if(!G)return;const c=car,x=c.pos.x,z=c.pos.z,vis=z>3560&&z<4260&&state!=='menu';G.visible=vis&&D.open;{const b=G.visible&&(D.on||D.mode);if(b!==cls){document.body.classList.toggle('dvr',cls=b);const e=document.getElementById('bres');if(e)e.firstChild.data=b?'На полосу ':'На дорогу '}}/* телефон: счёт и плашка ДПС встают иначе */if(runN!==NY.run){runN=NY.run;reset_()}
  // фонари: в общем списке расстояние меряют только вдоль дороги
  for(const l of lamps){l.off=!vis||!D.open;if(vis)l.q=Math.hypot(l.x-x,l.z-z)-Math.abs(l.z-z)}
  for(const l of LAMPS)if(!l.dv&&l.z>3830&&l.z<4080){if(l.q0===undefined)l.q0=l.q||0;l.q=D.on?l.q0+Math.hypot(l.x-x,l.z-z)-Math.abs(l.z-z):l.q0}
  if(!vis){D.on=D.zone=false;guide.visible=false;return}
  setOpen(D.open);D.mat.emissiveIntensity=.2+1.0*WX.nt;DDOM.step(dt);
  if(!D.open||!play){D.on=D.zone=false;guide.visible=false;nS.length=0;return}
  if(D.mode&&!gl&&!D.on&&Math.abs(L(x,z).p)>90)return again();
  if(gl){glide(dt);nS.length=0}else gather();D.wall.t=Math.max(0,D.wall.t-dt);
  const u=x-cx(z),o=L(x,z),sq=z>PZ0-8&&z<PZ1+8&&u<eg(z)+1,was=D.on;inY=DVP.yard(o.p,o.q);D.on=inY&&u>eg(z)+(was?-.3:1)&&z>3800&&z<4080;if(!inY&&!gl&&u>43&&c.pos.y<height(x,z)+2){const w=c.v.x;/* наружу вязнет, назад и вдоль едет свободно */if(w>0)c.v.x=w*Math.exp(-dt*.6*(u-43));if(w>.5)for(const h of c.wheels)if(h.on&&RND()<dt*w*2.2)emit(h.P.x,h.P.y+.1,h.P.z,c.v.x*.3+(RND()-.5)*2,1+RND()*1.6,c.v.z*.3+(RND()-.5)*2,.84,.89,.96,.6,.10+RND()*.16,.9,6,.6);if((dal=Math.abs(c.thr)>.4&&Math.hypot(c.v.x,c.v.z)<2?dal+dt:0)>1.2&&msgT<=0){dal=-14;say('Дальше глубокий снег',TC()?'Кнопка «На дорогу» вернёт':'R вернёт на дорогу',2.4)}}D.zone=D.on||sq;if(D.on!==was)fire_(D.on?'in':'out');
  // где мы на круге
  let m=near(x,z,D.i);if(m.d>12)m=near(x,z);const e=eAt(x,z),v=Math.hypot(c.v.x,c.v.z),dr=Math.abs(c.beta||0)>.24&&v>2.5,ds=v*dt;D.arch=inArch(o.p,o.q,2);
  if(m.d<14){let d=m.i-D.i;if(d>N/2)d-=N;else if(d<-N/2)d+=N;D.i=m.i;/* срезать по снегу можно, но метры круга идут только за настоящий путь: круг от этого короче не станет */if(e<.3&&Math.abs(d)<=7)cr=2;else{cr=Math.min(4,cr+ds*1.2);d=cl(d,-cr,cr);cr-=Math.abs(d)}if(Math.abs(d)<40){run+=d;if(Math.abs(d))D.dir=run-r0>0||v<3?D.dir:D.dir}top=Math.max(top,run);D.prog=Math.max(D.prog,run)}
  {const t=MN[D.i],k=c.v.x*Math.sin(t.a)+c.v.z*Math.cos(t.a);if(v>3&&Math.abs(k)>v*.5&&m.d<12)turn=cl(turn+Math.sign(k)*dt,-.6,.6);if(turn>.3)D.dir=1;else if(turn<-.3)D.dir=-1}
  figs(o,ds,dr);lapM+=ds;if(dr)lapB+=ds;lapS+=dt;D.lapT=lapS;
  if(D.arch)cutOn=1;else if(cutOn&&(o.q<34||o.q>54)){cutOn=0;fire_('cut')}
  if(Math.abs(run-r0)>=N){r0+=Math.sign(run-r0)*N;D.lap++;const T=lapS,b=lapM?Math.round(lapB/lapM*100):0;fire_('lap',{n:D.lap,t:T,b});const rec=D.best&&T<D.best;if(!D.best||rec)D.best=T;say('Круг за '+T.toFixed(1).replace('.',',')+' с','Боком '+b+'%'+(rec?', быстрее прежнего':''),2.2);lapS=lapB=lapM=0}
  if(!said&&D.on&&!D.mode){said=1;if(msgT<=0&&!(window.DVB&&DVB.story))say('Дворы','Держись жёлтых стрелок, вернёшься на площадь',2.6)}
  if(later&&lapS>=3.6&&msgT<=0&&!(window.DVD&&DVD.hot)/* пока гонятся, не до уроков */){const l=later;later=null;les=1;say(...l)}
  // застрял или перевернулся: возвращаем. Далеко в снегу не трогаем, только подсказываем
  if(D.on&&!gl){const up=1-2*(c.q.x*c.q.x+c.q.z*c.q.z);stuck=Math.abs(c.thr)>.5&&v<.7?stuck+dt:Math.max(0,stuck-dt*2);outN-=dt;out=e>=8&&!D.arch?out+dt:0;if(out>3&&outN<=0&&msgT<=0){outN=18;say('Далеко от полосы',TC()?'Кнопка «На полосу» вернёт':'R вернёт на полосу',2.4)}lay=up<.35?lay+dt:0;if(stuck>2.6||lay>1.3)D.back()}
  knock(dt);
  guide_(m,v);lit(dt)};
let turn=.5;
function guide_(m,v){let n=0;const show=!(window.DVS&&DVS.lead)&&(D.on||D.mode||window.DVB&&DVB.lead)&&m.d<11&&!D.arch;if(show){const gap=8.5,ph=(U.t.value*(calm?0:5))%gap,s=D.dir;for(let k=0;k<GN;k++){const d=6+ph+k*gap,j=D.i+s*d,a=MN[((Math.floor(j)%N)+N)%N],t=j-Math.floor(j),b=MN[((Math.floor(j)+1)%N+N)%N],X=lerp(a.x,b.x,t),Z=lerp(a.z,b.z,t),w=sst(5,9,d)*(1-sst(36,47,d))*sst(6,11,Math.hypot(X-cam.position.x,Z-cam.position.z));if(w<.02)continue;q4.setFromEuler(e4.set(0,a.a+(s<0?Math.PI:0),0));const z=(.8+.55*sst(8,36,d))*w;M4.compose(p4.set(X,D.h(X,Z)+.95,Z),q4,s4.set(z,z,z));guide.setMatrixAt(n,M4);guide.setColorAt(n++,gc.setRGB(1,.27,0))}s4.set(1,1,1)}
  guide.count=n;guide.visible=n>0;if(n)guide.instanceMatrix.needsUpdate=guide.instanceColor.needsUpdate=true}

// ---------- старт и клавиши
let want=0,later=null,les=0,cls=false;
// прогрев: то, что на старте за спиной, рисуем разок в крохотную картинку, иначе первый разворот у котельной дёргает кадр
let wrm=0;function warm_(){if(wrm)return;wrm=1;setOpen(true);G.visible=true;const R=GAME.R,su=R.shadowMap.autoUpdate,T=new THREE.WebGLRenderTarget(16,16,{type:THREE.HalfFloatType}),c=new THREE.PerspectiveCamera(80,1.6,.3,cam.far);R.shadowMap.autoUpdate=false;R.setRenderTarget(T);for(const i of[3,187])for(let k=0;k<4;k++){const o=MN[i];c.position.set(o.x,D.h(o.x,o.z)+2.4,o.z);c.rotation.set(0,k*Math.PI/2,0);c.updateMatrixWorld();R.render(scene,c)}R.setRenderTarget(null);R.shadowMap.autoUpdate=su;T.dispose()}
D.start=()=>{want=1;begin(3760)};
const onLane=()=>{const o=MN[3],c=car;c.pos.x=o.x;c.pos.z=o.z;c.pos.y=height(o.x,o.z)+WR-DROOP-.08;c.q.setFromAxisAngle(Y_,o.a);c.v.set(Math.sin(o.a)*7,0,Math.cos(o.a)*7);c.w.set(0,0,0);for(const w of c.wheels)w.w=7/WR;camA=null};
// в заезде «Дворы» проскочил поворот и уехал по улице: ставим обратно перед поворотом, иначе за площадью начинается пит-стоп и сюжет моста
function again(){const n=D.prog<120&&D.lap<1;onLane();stuckT=0;stuck=out=lay=0;run=r0;lapS=lapB=lapM=0;D.dir=1;turn=.5;D.i=3;window.DVD&&DVD.reset();if(n)say('Проскочил поворот','Поворачивай налево, под огни',2.8);else say('Дальше улица','В этом заезде только дворы',2.4)}
function hooks(){{const s=show;show=(t,dt)=>{nh=1;s(t,dt);nh=0}}/* чужие машины едут по земле, а не по верху сугроба */const b0=begin,k0=act.KeyR,l0=SQ.line;for(const p of STORY.PTS)if((p.id==='party'||p.id==='hleb')&&!p.if)p.if=()=>!SQ.free;
  begin=(s=8,cp=null)=>{let w=want||s===3896&&D.mode;if(!w&&D.mode&&s===8&&!cp&&state==='end'){w=1;s=3760}/* «Ещё раз» возвращает во дворы, а не к началу дороги */want=0;D.open=D.mode=false;b0(s,cp);D.open=!!SQ.free;D.mode=D.open&&!!w;if(!D.mode)return;
   onLane();for(const t of[...DRF.figs.flatMap(f=>f.c),...DRF.snake]){if(t.on)take(t);t.path=null}warm_();DRF.st=2;/* шестёрки в этом заезде отдыхают: выезд свободен */
   driftSaid=1;/* радио и дед про хоровод здесь ни к чему */say('Дворы','Поворачивай налево, под огни',3.6)};
  // первые секунды на экране «налево по стрелкам», урок заноса подождёт
  {const m0=MSG.say;MSG.say=(a,...z)=>{if(D.mode&&!les&&D.lap<1&&a==='Дрифт-режим'){later=[a,...z];return}m0(a,...z)}}
  act.KeyR=()=>{if(D.open&&state==='play'&&!dead&&(D.on||D.mode))return void(D.mode&&!D.on&&Math.abs(L(car.pos.x,car.pos.z).p)>70?again():D.back());k0()};
  SQ.line=()=>{if(!(D.open&&(D.on||D.mode)))return l0();return(SQ.chain>1?'Подряд '+SQ.chain+'. ':'')+'Круг '+(D.lap+1)+': '+Math.round(cl(Math.abs(run-r0),0,N))+' из '+N+' м'}}
{const b=POLE.build,p=POLE.step;POLE.build=async s=>{await b(s);window.ZAST&&await ZAST.mig();build(s)};POLE.step=(dt,play)=>{p(dt,play);D.step(dt,play)}}
D._={BUMP,ICE,TURN,lamps,E,dBox,get gl(){return gl},get run(){return run},get arm(){return arm}};
return D})();
