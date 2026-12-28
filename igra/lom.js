// Старый год ломает дорогу ПЕРЕД нами: замах, трещина обгоняет Кочку, впереди полотно встаёт дыбом, и мы по нему едем. window.LOM
// Места заданы по карте, удар приходит за 3,6 с пути до места. Рельеф один: F() двигает вершины земли и её же видят колёса, поэтому картинка и дорога не расходятся.
// Таблица места: ряды вдоль дороги d (м от середины), столбцы поперёк u (влево +), в клетках высота к прежнему полотну.
window.LOM=(()=>{
const L={hot:0,sh:0,far:60,n:0,miss:0,on:true},US=[-5.8,-2.6,0,2.6,5.8],W5=v=>[v,v,v,v,v],R=(d,...h)=>[d,h.length>1?h:W5(h[0])];
// lip: где рваный край (туда кладём обломки), gap: провал, от и до; m: 1 как в таблице, -1 зеркально, выбирается по месту машины
const DEF=[
 {n:'трамплин',s:1890,w:.34,lip:[0],gap:[.5,7.6],T:[R(-9.5,0),R(-5,.24),R(0,.95),R(.7,-.80),R(2.4,-.72),R(8,0)]},
 {n:'ступени',s:1941,w:.26,lip:[-8.6,-4.4,-.2,12.6],T:[R(-8.9,0),R(-8.4,-.24),R(-4.7,-.12),R(-4.2,-.50),R(-.5,-.36),R(0,-.72),R(3.8,-.55),R(4.2,-.64),R(8.4,-.34),R(12.8,.40),R(13.4,-.08),R(14.6,0)]},
 {n:'край',s:1994,w:.30,lip:[-8],side:1,gap:[-7.4,8],T:[R(-8.4,0),[-7.5,[-1.15,-1.15,-.32,.05,0]],[-2,[-1.25,-1.25,-.34,.10,0]],[4,[-1.15,-1.15,-.30,.06,0]],R(12,0)]},
 {n:'боком',s:2045,w:.22,lip:[7.6],side:-1,T:[R(-13,0),[-7,[.55,.32,.12,-.10,-.30]],[-2,[1.45,.86,.34,-.16,-.55]],[7.6,[1.55,.94,.40,-.14,-.55]],[8.4,[-.10,-.10,-.12,-.18,-.48]],R(13.5,0)]},
 {n:'домик',s:2172,w:.24,lip:[0],T:[R(-10,0),R(-5.4,.40),R(-.1,1.35),R(.5,1.24),R(9.4,0)]},
 {n:'пропасть',s:2560,w:.42,big:1,lip:[0],gap:[.6,13.6],T:[R(-15,0),R(-8,.40),R(0,1.70),R(.8,-1.20),R(4.5,-1.05),R(14.6,0)]}];
const P=[],WN=.42/* замах */,CR=.32/* трещина бежит до места */,RI=.46/* плита встаёт */,ST=5.7;
const jag=(q,u)=>q.w*(noise(u*.75+q.s,3.3)+.55*noise(u*2.6,q.s*.7)),jau=(q,d)=>.55*q.w*noise(d*.8,q.s*.31+9);
// высота без времени; u уже отражён
function F(q,d,u){const a=Math.abs(u);if(a>=ST)return 0;d+=jag(q,u);if(d<=q.a||d>=q.b)return 0;u=clamp(u+jau(q,d),-5.79,5.79);const T=q.T;let i=0;while(T[i+1][0]<d)i++;let j=0;while(US[j+1]<u)j++;const A=T[i],B=T[i+1],f=(d-A[0])/(B[0]-A[0]),g=(u-US[j])/(US[j+1]-US[j]),h=(A[1][j]*(1-g)+A[1][j+1]*g)*(1-f)+(B[1][j]*(1-g)+B[1][j+1]*g)*f;return h*(1-sst(4.6,ST,a))}
const K=(q,d)=>{if(q.k>=1)return 1;const t=clamp((q.t-WN-CR-(d-q.a)/(q.b-q.a)*.24)/RI,0,1);return t<=0?0:t>=1?1:1-(1-t)**2*(1-1.9*t)};
L.add=(x,z)=>{for(const q of P){if(q.st!==2)continue;const d=z-q.s;if(d<q.a-1||d>q.b+1)continue;const k=K(q,d);return k?F(q,d,(x-cx(z))*q.m)*k:0}return 0};
// есть ли место между a и b (полоса огня туда не ложится)
L.near=(a,b)=>P.some(q=>q.st<3&&q.s+q.b>a&&q.s+q.a<b);

// ================= ЗЕМЛЯ
const JN=59,ROW=NR-1;
// сетка места: добавка и сколько тёмного нутра. Считаем заранее понемногу, на сам удар счёт не ложится
function prep(q,n=1e9){if(q.r>=q.nr)return;const DY=q.DY,HO=q.HO;for(;q.r<q.nr&&n-->0;q.r++){const d=S0+(q.I0+q.r)/3-q.s;for(let j=0;j<JN;j++)DY[q.r*JN+j]=F(q,d,(j-29)*.2)}
  if(q.r<q.nr)return;const at=(r,j)=>DY[clamp(r,0,q.nr-1)*JN+clamp(j,0,JN-1)];for(let r=0;r<q.nr;r++)for(let j=0;j<JN;j++){const k=r*JN+j,h=DY[k],gx=(at(r,j+1)-at(r,j-1))/.4,gz=(at(r+1,j)-at(r-1,j))*1.5;q.GX[k]=gx;q.GZ[k]=gz;/* излом и дно: тёмная земля; сами плиты остаются дорогой */HO[k]=h||gx||gz?Math.max(q.gap&&-h>.42?0:.15*sst(.06,.25,Math.abs(h)+.6*Math.hypot(gx,gz))*(.75+.5*noise(r*.23+q.s,j*.31)),sst(.55,1.1,Math.hypot(gx,gz)),sst(.42,.85,-h)*(.80+.20*noise(r*.9,j*.7))):0}}
function each(q,f){for(let r=0;r<q.nr;r++){const I=q.I0+r,c=Math.floor(I/ROW),i=I-c*ROW;f(r,c,i);if(!i)f(r,c-1,ROW)}}
function take_(q){if(q.sv)return;q.sv=new Map();each(q,(r,c,i)=>{const C=chunks[c],g=C.mesh.geometry.attributes,nc=g.hol.count/NR;let S=q.sv.get(c);if(!S){const x0=cx(C.s0),A=g.position.array;let j0=0;while(j0<nc&&A[j0*3]-x0<-5.81)j0++;q.sv.set(c,S={g,nc,j0,i0:i,i1:i,Y:new Float32Array(NR*JN),N:new Float32Array(NR*JN*3),H:new Float32Array(NR*JN)})}S.i0=Math.min(S.i0,i);S.i1=Math.max(S.i1,i);for(let j=0;j<JN;j++){const v=i*nc+S.j0+j,k=i*JN+j;S.Y[k]=g.position.array[v*3+1];S.H[k]=g.hol.array[v];for(let e=0;e<3;e++)S.N[k*3+e]=g.normal.array[v*3+e]}})}
function put(q,off){each(q,(r,c,i)=>{const S=q.sv.get(c),A=S.g.position.array,N=S.g.normal.array,H=S.g.hol.array,k=off?0:K(q,S0+(q.I0+r)/3-q.s);for(let j=0;j<JN;j++){const v=i*S.nc+S.j0+j,b=i*JN+j,e=r*JN+(q.m>0?j:JN-1-j),h=q.DY[e]*k;A[v*3+1]=S.Y[b]+h;const gx=q.GX[e]*k*q.m,gz=q.GZ[e]*k;if(!k||!gx&&!gz){for(let w=0;w<3;w++)N[v*3+w]=S.N[b*3+w]}else{const y=S.N[b*3+1],nx=S.N[b*3]/y-gx,nz=S.N[b*3+2]/y-gz,l=1/Math.hypot(nx,1,nz);N[v*3]=nx*l;N[v*3+1]=l;N[v*3+2]=nz*l}H[v]=lerp(S.H[b],Math.max(S.H[b]*.3,q.HO[e]),Math.min(1,k))}});
  for(const S of q.sv.values()){for(const[a,z]of[[S.g.position,3],[S.g.normal,3],[S.g.hol,1]]){const o=S.i0*S.nc*z,n=(S.i1-S.i0+1)*S.nc*z;/* в видеокарту уходит только сам кусок */if(a.updateRange.count>0){const e=Math.max(a.updateRange.offset+a.updateRange.count,o+n);a.updateRange.offset=Math.min(a.updateRange.offset,o);a.updateRange.count=e-a.updateRange.offset}else{a.updateRange.offset=o;a.updateRange.count=n}a.needsUpdate=true}}}

// ================= ТРЕЩИНЫ И ОБЛОМКИ
const NSL=26,M=new THREE.Matrix4(),Q=new THREE.Quaternion(),EU=new THREE.Euler(),S_=new V3(),p_=new V3(),C_=new THREE.Color(),Zr=new THREE.Matrix4().makeScale(0,0,0);let sc,done=0;
const G=(s,u)=>base(s,u);
// лента: тёмная по краям, внутри ледяной свет. pts: [d,u,ширина,свет]; dy(d,u) добавка высоты
function ribbon(P_,Kc,I,pts,q,hi){const b=P_.length/3;pts.forEach(([d,u,w,g],j)=>{const a=pts[Math.max(0,j-1)],c=pts[Math.min(pts.length-1,j+1)];let nx=c[0]-a[0],nz=-(c[1]-a[1]);const l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;for(let e=0;e<5;e++){const o=[-1.7,-.42,0,.42,1.7][e]*w,uu=u+nx*o,dd=d+nz*o,s=q.s+dd;P_.push(hi?uu:cx(s)+uu,hi?dd:G(s,uu)+.045,hi?0:s);const k=e===2?g:0;Kc.push(.02+.30*k,.025+.75*k,.03+1.25*k,e%4?.96:0)}if(j)for(let e=0;e<4;e++){const k=b+(j-1)*5+e;I.push(k,k+5,k+1,k+1,k+5,k+6)}})}
function build(scene){sc=scene;const bx=new THREE.BoxGeometry(1,.16,1,3,1,3),p=bx.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),k=noise(x*5+3,z*5)*.28;p.setXYZ(i,x*(1+k),p.getY(i)+(p.getY(i)>0?noise(x*4,z*4+9)*.05:0),z*(1+noise(z*5,x*5+7)*.28))}bx.computeVertexNormals();
  const sm=std({color:0xffffff,roughness:.95,flatShading:true,snow:.42}),cm=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
  DEF.forEach((o,n)=>{const T=o.T,q=Object.assign({i:n,st:0,t:0,k:0,m:1,a:T[0][0],b:T[T.length-1][0],r:0},o);q.I0=Math.floor((q.s+q.a-1-S0)*3);q.nr=Math.ceil((q.s+q.b+1-S0)*3)-q.I0+1;const c=q.nr*JN;q.DY=new Float32Array(c);q.GX=new Float32Array(c);q.GZ=new Float32Array(c);q.HO=new Float32Array(c);
    // две трещины от его ног: идут по бокам машины, у места расходятся по всей ширине
    {const V=[],Kc=[],I=[];for(const[u0,u1,k]of[[3.7,1.2,0],[-4.3,-1.4,4]]){/* своя трещина начинается за прошлым местом, дальше вспыхивает старая: рядом вторая не ложится */const pts=[],w0=Math.ceil((n&&q.s-DEF[n-1].s<112?q.s-(q.lo=q.s-DEF[n-1].s-DEF[n-1].T[DEF[n-1].T.length-1][0]+1):q.s-(q.lo=112))/.9),w1=Math.floor((q.s+q.a+.6)/.9);let of=0;for(let j=w0-20;j<=w1;j++){of=(of+(hash(j,k+7)-.5)*1.15)*.80;if(j<w0)continue;const f=(j-w0)/(w1-w0);pts.push([j*.9+.5*noise(j*2.7,k)-q.s,lerp(u0,u1,sst(.72,1,f))+of,(.045+.15*f)*(.55+1.1*hash(j,k+9))*(j>w0?1:.05),(.12+.75*f*f)*(.35+.9*hash(j*3+k,5))])}ribbon(V,Kc,I,pts,q)}
      // обе растут разом: чередуем куски
      const h=I.length/2,J=[];/* */for(let i=0;i<h;i+=24)J.push(...I.slice(i,i+24),...I.slice(h+i,h+i+24));q.g1=mk(V,Kc,J,cm,2)}
    // свет в изломах самого места: по рваным краям и вдоль плит. Высоту им даёт step, когда плиты встали
    {const V=[],Kc=[],I=[],ln=(f,w,g)=>{const pts=[];for(let j=0;j<=22;j++){const e=f(j/22);pts.push([e[0],e[1],w*(j&&j<22?1:.05)*(1+.5*noise(j*1.3,q.s+w*9)),g])}ribbon(V,Kc,I,pts,q,1)};const cr=(row,w,g)=>ln(f=>{const u=lerp(-5.1,5.1,f);return[row-jag(q,u),u]},w,g);
      for(const l of q.lip)cr(l+.10,.20,1.25);cr(q.a+.3,.07,.5);if(!(q.side>0))for(let e=q.a+2.6;e<q.lip[q.lip.length-1]-1.6;e+=2.9)cr(e+.6*hash(q.i,e|0),.055,.22);if(q.side>0)ln(f=>{const d=lerp(-7.4,9,f);return[d,-.5+.5*noise(d*.9,4)]},.13,1);else for(const u of[-3.3,-.4,2.5])ln(f=>{const d=lerp(q.a+.6,q.lip[q.lip.length-1]-.4,f);return[d,u+.5*noise(d*.7,u)]},.065,.35);q.L2=V.slice();q.g2=mk(V,Kc,I,cm,2)}
    q.z0=q.s-q.lo;q.sl=new THREE.InstancedMesh(bx,sm,NSL);q.sl.castShadow=q.sl.receiveShadow=true;C_.setRGB(1,1,1);for(let i=0;i<NSL;i++){q.sl.setColorAt(i,C_);q.sl.setMatrixAt(i,Zr)}add(q.sl);q.S=lay(q);P.push(q)});
  boomB(bx,sm,cm);
  // заплатки ям в этих местах едут за землёй, как у дома и у схватки (yamy.js)
  if(window.YAMY)for(const p of YAMY.P)if(!p.y0&&P.some(q=>p.c.s0<q.s+q.b+1&&p.c.s0+CH>q.s+q.a-1)){p.y0=new Float32Array(NR*JN);for(let i=0;i<NR;i++)for(let J=0;J<JN;J++)p.y0[i*JN+J]=p.T[(i*p.nc+p.j0+J)*3+1];p.py=p.M.geometry.attributes.position.array.slice();p.ver=p.c.mesh.geometry.attributes.position.version}}
const add=o=>{o.visible=false;o.frustumCulled=false;sc.add(o);EPIC.all.push(o);o.userData.mir=1;return o};
function mk(V,Kc,I,mat,ord){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setAttribute('color',new THREE.Float32BufferAttribute(Kc,4));g.setIndex(I);const o=new THREE.Mesh(g,mat.clone());o.renderOrder=ord;o.n=I.length;return add(o)}
// обломки: 0..N у рваного края лежат вместе с плитой, дальше стоячие у обочин, последние взлетают и падают
function lay(q){const A=[],h=(i,k)=>hash(q.i*41+i,k*17+3);let i=0;const lips=q.lip.slice(-2);for(const l of lips)for(const u of q.side>0?[-4.3,-2.4]:lips.length>1?[-4,-1.3,1.4,4.1]:[-4.5,-2.7,-.9,.9,2.7,4.5]){A.push({k:0,u:u+(h(i,1)-.5)*.5,d:l-.62-jag(q,u),z:1.9+h(i,2)*.5,ry:(h(i,3)-.5)*.5,c:.17+.07*h(i,4)});i++}
  for(const l of q.side>0?[-6,3]:q.lip.length>1?[-8.6,-4.4,12.4]:q.gap?[-.6,q.gap[1]-1]:[-.3])for(const sd of[-1,1]){const w=h(i,5),z=(q.big?3.4:2.5)+w*.9;A.push({k:1,u:sd*(6.3+z*.16+h(i,6)*.5),d:l+(h(i,7)-.5)*1.2,z,an:1.05+.35*h(i,8),ry:sd*(1.15+h(i,9)*.6),c:.13+.07*h(i,4),y0:0});i++}
  /* у «края» провал загорожен вставшими плитами: видно, какая половина цела */if(q.side>0)for(const u of[-4.9,-3.1,-1.25]){A.push({k:1,mm:1,u,d:-9.1+h(i,7)*.7,z:1.5+h(i,5)*.6,an:1.0+.3*h(i,8),ry:(h(i,9)-.5)*.5,c:.14+.07*h(i,4),y0:0});i++}
  for(;A.length<20;i++){const sd=i%2?1:-1,f=h(i,5);A.push({k:1,u:sd*(6.5+h(i,6)*1.5),d:lerp(q.a+3,q.b-1,f),z:1.2+h(i,7)*1.3,an:.7+.6*h(i,8),ry:sd*Math.PI/2+(h(i,9)-.5)*1.2,c:.15+.08*h(i,4),y0:0})}
  for(;A.length<NSL;i++)A.push({k:2,u:(h(i,5)-.5)*8,d:lerp(-3,3,h(i,6)),z:.8+h(i,7)*1.1,vx:(h(i,8)-.5)*7,vy:9+h(i,9)*7,vz:(h(i,1)-.35)*9,w:3+h(i,2)*6,c:.13+.05*h(i,3)});return A}
function slabs(q){const t=q.t-WN-CR;for(let i=0;i<NSL;i++){const o=q.S[i];let on=0;if(o.k===0){const u=o.u*q.m,s=q.s+o.d,k=K(q,o.d);if(k>.02){on=1;const e=.45,gz=(F(q,o.d+e*.4,o.u)-F(q,o.d-e*1.6,o.u))/(e*2),gx=q.side<0?(F(q,o.d-.4,o.u+.6)-F(q,o.d-.4,o.u-.6))/1.2*q.m:0;p_.set(cx(s)+u,G(s,u)+F(q,o.d-.3,o.u)*k-.10,s);Q.setFromEuler(EU.set(-Math.atan(clamp(gz,-.5,.5)*k),o.ry,Math.atan(gx*k),'XZY'));S_.set(o.z*1.1,o.z*1.25,o.z*.85)}}
   else if(o.k===1){const k=clamp((t-.12-(o.d-q.a)/(q.b-q.a)*.3)/.34,0,1);if(k>0){on=1;const e=1-(1-k)**2*(1-1.9*k),s=q.s+o.d+(o.dz||0),u=o.u*(o.mm?q.m:1)+(o.du||0);p_.set(cx(s)+u,G(s,u)+lerp(-.8,o.z*.28*Math.sin(o.an),Math.min(1,k*1.5))+(o.h||0),s);Q.setFromEuler(EU.set(-o.an*e+(o.r||0),o.ry,.12*(i%3-1),'YXZ'));S_.set(o.z*1.15,o.z,o.z)}}
   else{const f=t-.10;if(f>0&&f<1.5){on=1;const s=q.s+o.d+o.vz*f,u=o.u+o.vx*f;p_.set(cx(s)+u,G(s,u)+o.vy*f-9.5*f*f,s);Q.setFromEuler(EU.set(f*o.w,o.w+f*2,f*o.w*.6));const g=o.z*(1-sst(1.1,1.5,f));S_.set(g*1.1,g,g);if(p_.y<G(s,u)-.5)on=0}}
   if(on){M.compose(p_,Q,S_);q.sl.setMatrixAt(i,M);q.sl.setColorAt(i,C_.setRGB(o.c,o.c*1.04,o.c*1.12))}else q.sl.setMatrixAt(i,Zr)}q.sl.instanceMatrix.needsUpdate=q.sl.instanceColor.needsUpdate=true}
// стоячий обломок у обочины задет бортом: отлетает, машину не держит
function kick(q,dt){let ch=0;const c=car;for(const o of q.S){if(o.k!==1)continue;if(!o.f){const s=q.s+o.d,u=o.u*(o.mm?q.m:1);if(Math.abs(s-c.pos.z)>3.4||Math.hypot(cx(s)+u-c.pos.x,s-c.pos.z)>1.35+o.z*.45)continue;const v=Math.min(16,Math.abs(c.speed));o.f=1e-3;o.vx=Math.sign(u)*(2+v*.25);o.vz=v*.6;o.vy=2.4+v*.22;o.h=0;o.r=0;sfx('bump',.6);puff(cx(s)+u,G(s,u)+.4,s,8,2)}
   if(o.f<1.7){ch=1;o.f+=dt;o.vy-=14*dt;o.h+=o.vy*dt;if(o.h<0){o.h=0;o.vy=0;const k=Math.exp(-dt*5);o.vx*=k;o.vz*=k}o.du=(o.du||0)+o.vx*dt;o.dz=(o.dz||0)+o.vz*dt;if(o.h>0)o.r+=dt*4}}return ch}
const puff=(x,y,z,n,w,v=4)=>{for(let i=0;i<n;i++)emit(x+(RND()-.5)*w,y,z+(RND()-.5)*w,(RND()-.5)*v+car.v.x*.2,1.4+RND()*v,(RND()-.5)*v+car.v.z*.3,.58,.66,.78,.75,.35+RND()*.7,1.3,3.4,1.4)};

// ================= УДАР
let hook=0,X=null,said=0,cool=0,flyT=0,pk=0,deep=0;
L.init=x=>{X=x};
// ---- ТЕЛО В УДАРЕ. Часы tu: 0 это касание, в тот же миг бежит трещина; до нуля замах (начат заранее, пока место подъезжает), после нуля вдавил, отдача, выход.
// tt: 0 обеими лапами, 1 одной лапой, 2 топот. ts: +1 левая, -1 правая. Таз, грудь, шею двигаем до ног (dino.js зовёт u.pre), лапы ставим когтями в точку на земле после (lapy)
const LEAD=.55,SL=.28,SQ=.12,END=1.10,ZR={},KY=[
 [[-.97,ZR],[-.70,{y:-.10,z:-.04,pi:.08,cp:.10,n1:.05,h:.12}],[-.40,{y:.05,z:-.16,pi:-.23,cp:-.38,n1:-.08,n2:.05,h:.30,jaw:.40}],[-SL,{y:.07,z:-.19,pi:-.27,cp:-.45,n1:-.10,n2:.05,h:.35,jaw:.55}],
  [SQ,{y:-.38,z:.22,pi:.64,cp:.46,n1:-.32,n2:-.20,h:-.06,jaw:.85}],[.27,{y:-.31,pi:.53,cp:.35,n1:-.34,h:-.13}],[.84,{y:.02,z:0,pi:-.05,cp:-.05,n1:.03,n2:0,h:0,jaw:.2}],[END,ZR]],
 [[-.97,ZR],[-.70,{y:-.10,x:.04,pi:.06,cp:.08,h:.10}],[-.40,{y:.03,z:-.10,x:.15,pi:-.12,ya:.15,ro:.08,cp:-.24,cy:.44,cr:.25,n1:-.05,n1y:-.20,h:.22,hy:-.10,jaw:.35}],[-SL,{y:.05,z:-.12,x:.17,pi:-.16,ya:.18,ro:.10,cp:-.30,cy:.52,cr:.29,n1y:-.24,h:.26,hy:-.12,jaw:.45}],
  [SQ,{y:-.35,z:.20,x:-.06,pi:.54,ya:-.16,ro:-.10,cp:.42,cy:-.46,cr:-.28,n1:-.26,n2:-.16,n1y:.28,h:-.02,hy:.20,jaw:.8}],[.27,{y:-.28,pi:.45,cp:.32,cy:-.40}],[.86,{y:.02,z:0,x:0,pi:-.04,ya:.02,ro:0,cp:-.04,cy:.05,cr:0,n1:.02,n2:0,n1y:0,h:0,hy:0,jaw:.2}],[END,ZR]],
 [[-.97,ZR],[-.70,{y:-.08,x:-.08,pi:.05,cp:.06}],[-.40,{y:.05,x:-.20,z:-.04,pi:-.12,ro:.12,cp:-.17,cr:-.16,cy:-.12,n1:.06,h:.34,hy:.24,ap:-.75,jaw:.35}],[-SL,{y:.07,x:-.22,pi:-.15,ro:.14,cp:-.22,cr:-.18,h:.40,hy:.28,ap:-.95,jaw:.5}],
  [SQ,{y:-.30,x:.04,z:.08,pi:.26,ro:-.06,cp:.42,cr:.08,cy:.10,n1:-.10,h:.10,hy:.16,ap:.40,jaw:.85}],[.27,{y:-.23,pi:.21,cp:.32}],[.80,{y:.02,x:0,z:0,pi:-.03,ro:0,cp:-.04,cr:0,cy:0,n1:0,h:0,hy:0,ap:0,jaw:.2}],[END,ZR]]].map(rows=>{const o={};for(const[,q]of rows)for(const k in q)o[k]=[];for(const k in o)for(const[t,q]of rows)if(q===ZR)o[k].push([t,0]);else if(k in q)o[k].push([t,q[k]]);return o}),MR={x:1,ya:1,ro:1,cy:1,cr:1,n1y:1,hy:1};
const TYP=[0,1,2,1,1,0]/* по местам: первый и последний обеими */,io=k=>{k=clamp(k,0,1);return k*k*(3-2*k)},w1_=x=>((x%1)+1)%1;
let tu=null,tN=null,tt=0,ts=1,ww=0,wr=0,fj=0,rt=1,lf=0,ph_=0,syn=0,arm_=0;const TP={L:new V3(),R:new V3()},vz=new V3(),z0_=new V3();
// ключ на SQ это удар: до касания разгоняется, после гасится, скорость в касании одна и та же
const ev=(R,t)=>{let i=0;if(t<=R[0][0])return R[0][1];while(i<R.length-1&&R[i+1][0]<=t)i++;const a=R[i],b=R[i+1];if(!b)return a[1];let k=(t-a[0])/(b[0]-a[0]);if(b[0]===SQ){const h=-a[0]/(SQ-a[0]);k=k<h?k*k/h:1-(1-k)**2/(1-h)}else k=k*k*(3-2*k);return lerp(a[1],b[1],k)};
const cur_=()=>P.find(q=>q.st===1&&!q.hit);
// часы на кадр вперёд: тело считается раньше, чем шаг дороги, а сойтись они обязаны в одном кадре
const adv=dt=>{if(tu===null)return null;const q=cur_();if(q){const r=WN-q.t,d=dt*q.sp;return d>r?(d-r)/q.sp:tu*(1-d/r)}if(tu>=0)return tu+dt;return Math.min(tu+dt*rt,-WN+.05)};
function plan(dt,S,wt){const z=DEMO._.zil;if(!z)return;const un=z.scale.y/4.02,q=cur_(),go=q||S&&wt<LEAD;
  if(tu===null||tu>END-.14){if(go){tu=q?-WN:-(WN+wt);wr=ww=0;const i=(q||S).i,v=Math.hypot(vz.x,vz.z)/un/1.55,u=z.position.x-cx(z.position.z),e=j=>Math.abs(w1_(-j*.5-ph_-v*(WN+wt)+.5)-.5);tt=z.userData.foot&&EPIC.st===3?TYP[i]:TYP[i]===2?1:TYP[i];ts=Math.abs(u)<2?(i%2?1:-1):u>0?-1:1;/* бьёт лапа, что ближе к дороге */fj=tt===1?(ts<0?0:1):e(0)<e(1)?0:1;if(tt===2)ts=fj?-1:1}else if(tu!==null&&tu>END)tu=null}
  if(tu===null){if(syn)unsyn(z);return}
  const ab=tu<0&&!q&&!go;/* удар отменился: опускает лапы, а не бросает */wr=clamp(wr+dt*(ab?-3:4.2),0,1);ww=io(wr);if(ab&&wr<=0){tu=null;return}rt=S&&!q?clamp(1+(-(WN+wt)-tu)/.2,.3,1.8):1;
  // к удару нога встаёт на землю: шаг чуть подгоняется, стопы при этом не едут
  const ft=z.userData.foot;if(ft&&EPIC.st===3&&tu<0){syn=1;ft.sync=w1_(-fj*.5-Math.hypot(vz.x,vz.z)/un/1.55*(lf-(tt===2?.10:.07)))}else if(syn)unsyn(z)}
const unsyn=z=>{syn=0;const f=z.userData.foot;if(f&&EPIC.st===3)f.sync=null};
function pre(z,a,PX,dt,ph){ph_=ph;const x=z.position;if(dt>1e-4){p_.copy(x).sub(z0_).divideScalar(dt);if(p_.length()<160)vz.lerp(p_,1-Math.exp(-dt*12));z0_.copy(x)}tN=adv(dt);if(tN===null||ww<=0)return;
  const q=cur_(),t=tN;lf=t>=0?0:q?Math.max(0,(WN-q.t)/q.sp-dt):-t;const R=KY[tt];for(const k in R){const v=ev(R[k],t)*ww*(MR[k]?ts:1);if(k==='jaw')a[PX.jaw]=Math.max(a[PX.jaw],v);else a[PX[k]]+=v}
  if(tt===2){const l=3.1*ww*sst(-.82,-.36,t)*(t<-SL?1:Math.max(0,1-((t+SL)/SL)**2.2));a[fj?PX.lR:PX.lL]+=l}
  /* присел: стопа в шаге идёт низко, иначе бедро складывается щелчком */const lo=clamp((-a[PX.y]-.12)/.3,0,1);if(lo>0)for(const i of[0,1]){const u=(w1_(ph+i*.5)-.62)/.38;if(u>0)a[i?PX.lR:PX.lL]-=.95*lo*Math.sin(u*Math.PI)**1.6}}
// кость тянется концом до точки, как в схватке (clash.js); сгиб локтя наружу и назад
const Mb=new THREE.Matrix4(),nn=new V3(),dA=new V3(),dB=new V3(),dd=new V3(),pa=new V3(),pe=new V3(),qA=new THREE.Quaternion(),qB=new THREE.Quaternion(),qP=new THREE.Quaternion(),bs=new V3(),fr=(o,x,n)=>o.setFromRotationMatrix(Mb.makeBasis(x,n,bs.crossVectors(x,n))),KG={L:new V3(-.03,-.80,.70),R:new V3(.03,-.80,.70)}/* кончики когтей в осях кисти */,RS={};
function reach(A,H,s,T,k,ry,w){let R=RS[s];if(!R){const e=KG[s],n=new V3().crossVectors(H.position,e).normalize();R=RS[s]={b:H.position.clone(),la:H.position.length(),lb:e.length(),a:new THREE.Quaternion(),h:new THREE.Quaternion()};fr(R.a,dA.copy(R.b).normalize(),n).invert();fr(R.h,dB.copy(e).normalize(),n).invert()}
  A.getWorldPosition(pa);const sc=A.getWorldScale(S_).x,la=R.la*sc,lb=R.lb*sc,L_=la+lb;dd.copy(T).sub(pa);let r=dd.length();const r0=r,m=Math.abs(la-lb)*1.05,h=L_*.05;dd.divideScalar(r||1);if(r>L_-h)r=L_-h*Math.exp(-(r-L_+h)/h);else if(r<m+h)r=m+h*Math.exp(-(m+h-r)/h);
  const sn=Math.sin(ry),cs=Math.cos(ry);dA.set(cs*k*.22+sn*.95,-.22,-sn*k*.22+cs*.95).normalize();qP.setFromUnitVectors(dA,dd);pe.set(cs*k*.80,-.60,-sn*k*.80);pe.addScaledVector(dA,-dA.dot(pe)).applyQuaternion(qP);pe.addScaledVector(dd,-pe.dot(dd)).normalize();
  const co=clamp((la*la+r*r-lb*lb)/(2*la*r),-1,1);dA.copy(dd).multiplyScalar(co).addScaledVector(pe,Math.sqrt(1-co*co));dB.copy(dd).multiplyScalar(r).addScaledVector(dA,-la).normalize();nn.crossVectors(pe,dd).normalize();
  fr(qA,dA,nn).multiply(R.a);fr(qB,dB,nn).multiply(R.h);qB.premultiply(Q.copy(qA).invert());qA.premultiply(A.parent.getWorldQuaternion(qP).invert());A.quaternion.slerp(qA,w);H.quaternion.slerp(qB,w)}
const bz=(a,b,c,k,o)=>{const q=1-k;return o.set(a.x*q*q+2*b.x*q*k+c.x*k*k,a.y*q*q+2*b.y*q*k+c.y*k*k,a.z*q*q+2*b.z*q*k+c.z*k*k)},b0=new V3(),b1=new V3(),b2=new V3(),T_=new V3(),gy=(x,z)=>base(clamp(z,S0+5,S1-5),clamp(x-cx(z),-90,90));
function lapy(z,B){const t=tN;if(t===null||ww<=0||tu===null)return;const un=z.scale.y/4.02,ry=z.rotation.y,sn=Math.sin(ry),cs=Math.cos(ry),x=z.position,W=(a,b,c,o)=>o.set(x.x+(cs*a+sn*c)*un,x.y+b*un,x.z+(cs*c-sn*a)*un);
  // хвост: в замахе прижат, от удара по нему бежит волна
  for(let i=0;i<5;i++){const T=B['tail'+(i+1)],e=t-.02-i*.06,v=e>0?Math.sin(e*12.5)*Math.exp(-e*4.2)*(1-Math.exp(-e*16)):0;T.rotation.x+=ww*((i?.05:-.10)*sst(-.80,-.36,t)*(1-sst(-.20,.12,t))+(.13+.05*i)*(v>0?v:v*.35));T.rotation.y+=ww*(tt?ts:0)*.10*v}
  if(tt===2)return;z.updateMatrixWorld(true);const u0=x.x-cx(x.z);
  for(const s of['L','R']){const k=s==='L'?1:-1;if(tt===1&&k!==ts)continue;const A=B['arm'+s],H=B['hand'+s],C=TP[s];b0.copy(KG[s]).applyMatrix4(H.matrixWorld);
    if(t<=0){/* место касания едет за ним, пока лапа в воздухе; в касании встаёт намертво */const lx=tt?clamp(-u0/un,k>0?.30:-.98,k>0?.98:-.30):k*.58+clamp(-u0/un,-.22,.22);W(lx,0,tt?1.33:1.24,C);C.x+=vz.x*lf;C.z=Math.min(C.z+vz.z*lf,car.pos.z+car.v.z*lf-12);C.y=gy(C.x,C.z)+.02*un}
    let w=1;if(t<-SL){w=sst(-.96,-.70,t);bz(b0,W(k*1.35,2.1,1.05,b1),W(k*.95,3.62+.12*sst(-.40,-SL,t),-.10,b2),io((t+.93)/.53),T_)}
    else if(t<0)bz(W(k*.95,3.74,-.10,b1),W(k*1.05,2.70,2.70,b2),C,((t+SL)/SL)**1.6,T_);
    else if(t<.20)T_.copy(C).y-=.05*un*sst(0,SQ,t);
    else{w=1-sst(.62,.98,t);b2.copy(C).y-=.05*un;bz(b2,W(k*1.08,1.7,1.35,b1),b0,io((t-.20)/.66),T_)}
    reach(A,H,s,T_,k,ry,w*ww)}}
// ---- касание: лёд из-под лапы, звезда трещин вокруг неё и дорожка от неё к дороге. Всё в тот же кадр
let star=null,bits=null,bt=9;const NB=40,NRY=18,NPT=8,BB=[];
function boomB(bx,sm,cm){bits=new THREE.InstancedMesh(bx,sm,NB);bits.castShadow=false;for(let i=0;i<NB;i++){bits.setColorAt(i,C_.setRGB(1,1,1));bits.setMatrixAt(i,Zr);BB.push({})}add(bits);
  const I=[];for(let j=0;j<NPT-1;j++)for(let r=0;r<NRY;r++)for(let e=0;e<4;e++){const k=(r*NPT+j)*5+e;I.push(k,k+5,k+1,k+1,k+5,k+6)}star=mk(new Float32Array(NRY*NPT*15),new Float32Array(NRY*NPT*20),I,cm,2)}
function boom(q){const z=DEMO._.zil,un=z.scale.y/4.02,B=z.userData.bones,pts=[];if(tu===null||tt===2){const j=tu===null?ts:fj?-1:1;pts.push(B[j<0?'toeR':'toeL'].getWorldPosition(new V3()).add(p_.set(Math.sin(z.rotation.y),0,Math.cos(z.rotation.y)).multiplyScalar(.32*un)))}else for(const s of['L','R'])if(!tt||(s==='L')===(ts>0))pts.push(TP[s]);
  q.z0=clamp(Math.max(...pts.map(p=>p.z)),q.s-q.lo,q.s+q.a-8);bt=0;let r=0,b=0;const fk=tt===2?1.45:1/* нога тяжелее лапы */;const V=[],Kc=[],ray=(x,z_,n,f)=>{const L_=[];for(let j=0;j<NPT;j++){const[a,c,w,g]=f(j/(NPT-1),j);L_.push([a-q.s,c,w,g])}ribbon(V,Kc,[],L_,q);r++};
  for(const p of pts){const u=p.x-cx(p.z),m=(NRY-pts.length)/pts.length|0;for(let i=0;i<m;i++){const a=(i+.7*hash(i,q.i+3))/m*6.283,l=un*(.50+.75*hash(i,q.i+9)),c=Math.cos(a),s=Math.sin(a);ray(0,0,0,f=>{const w=.10*un*noise(f*4+i*3,q.i+i)*f;return[p.z+c*l*f-s*w,u+s*l*f+c*w,un*.050*(1-f*.93),(1-f)*1.1]})}
    /* дорожка к той трещине, что бежит у машины */const u1=u>0?3.7:-4.3,dz=un*(1.3+.02*Math.abs(u-u1));ray(0,0,0,f=>[p.z+dz*f,lerp(u,u1,io(f))+(f>0&&f<1?.07*un*noise(f*6,q.i+5):0),un*.044*(1-.80*f),1.1-.5*f]);
    const N=NB/pts.length|0;for(let i=0;i<N;i++,b++){const o=BB[b],a=i<(tt?10:7)?(i+RND()*.75)/(tt?10:7)*6.283:RND()*6.283,up=i>=(tt?10:7);o.k=up;o.a=a;o.s=un*fk*(up?.03+.07*RND()*RND():.05+.09*RND()*(.5+RND()));const d=un*(up?.10+.2*RND():.27+.20*RND());o.x=p.x+Math.sin(a)*d;o.z=p.z+Math.cos(a)*d;o.y=gy(o.x,o.z);const v=un*(.35+.75*RND());o.vx=Math.sin(a)*v+vz.x*.25;o.vz=Math.cos(a)*v+vz.z*.25;o.vy=un*(.8+1.3*RND());o.w=4+RND()*7;o.t=.45+.5*RND()}
    const y=gy(p.x,p.z);for(let i=0;i<84;i++){const a=RND()*6.283,k=.3+RND()*.7,c=Math.sin(a),e=Math.cos(a),ice=i%2,g=2.4+RND()*1.4;/* вдали от фар частицы темнеют, поэтому ярче */emit(p.x+c*un*.28*k,y+.5,p.z+e*un*.28*k,c*un*(ice?.75:1.05)*k+vz.x*.2,ice?un*fk*(.5+1.2*RND()):2+RND()*un*.30*fk*fk,e*un*(ice?.75:1.05)*k+vz.z*.2,...(ice?[g*.8,g*1.1,g*1.5,.95,un*(.014+.026*RND()),1.6,20,0]:[g*.95,g*1.05,g*1.25,.9,un*fk*(.10+.12*RND()),1.7,3,un*.18]))}}
  for(;b<NB;b++)BB[b].s=0;while(r<NRY)ray(0,0,0,()=>[pts[0].z,pts[0].x-cx(pts[0].z),0,0]);for(let i=1;i<V.length;i+=3)V[i]+=.10+L.add(V[i-1],V[i+1]);
  const g=star.geometry.attributes;g.position.array.set(V);g.color.array.set(Kc);g.position.needsUpdate=g.color.needsUpdate=true;star.visible=bits.visible=true;star.pz=pts[0].z;L._.pt=pts[0].clone();L._.star=star;boomS(0)}
// осколки: первые стоят гребнем вокруг вмятины, остальные летят и падают
function boomS(dt){if(!star||!star.visible)return;bt+=dt;const n=star.n;star.geometry.setDrawRange(0,Math.ceil(clamp(bt/.12+.2,0,1)*(NPT-1))*n/(NPT-1));star.material.color.setScalar(.22+1.9*Math.exp(-bt*.6));if(bt<2.4)for(let i=0;i<NB;i++){const o=BB[i];if(!o.s){bits.setMatrixAt(i,Zr);continue}
    if(!o.k){const k=io(bt/.10+.25);p_.set(o.x,o.y+o.s*(.30*k-.25),o.z);Q.setFromEuler(EU.set(-(.35+o.t*.75)*k,o.a+Math.PI+.5*(o.t-.7),.35*(i%3-1),'YXZ'));S_.set(o.s*1.2,o.s*.9,o.s)}
    else{const f=bt,y=o.y+o.vy*f-un_g*f*f,g=1-sst(1.5,2.3,f);if(y<o.y+o.s*.1&&f>.1){if(!o.l){o.l=f;o.X=o.x+o.vx*f;o.Z=o.z+o.vz*f}p_.set(o.X,gy(o.X,o.Z)+o.s*.05,o.Z);Q.setFromEuler(EU.set(o.w*o.l,o.a,o.w*o.l*.6))}else{o.l=0;p_.set(o.x+o.vx*f,y,o.z+o.vz*f);Q.setFromEuler(EU.set(o.w*f,o.a,o.w*f*.6))}S_.set(o.s*g*1.1,o.s*g*1.6,o.s*g)}
    M.compose(p_,Q,S_);bits.setMatrixAt(i,M);const c=(o.k?.55:.22)+.4*o.t*(o.k?1:.5);if(i%3===1)C_.setRGB(1.1,1.15,1.25);/* комья снега: их видно и в зеркале */else C_.setRGB((o.k?.52:.72)*c,(o.k?.74:.84)*c,c);bits.setColorAt(i,C_)}bits.instanceMatrix.needsUpdate=bits.instanceColor.needsUpdate=true;if(car.pos.z-star.pz>190||bt>9)star.visible=bits.visible=false}
const un_g=16;
function strike(q){q.st=1;q.t=0;q.sp=clamp(3*(car.speed+(NITRO.on?2:0))/Math.max(1,q.s+q.a-car.pos.z),1,1.4);/* летим на нитро: дорога встаёт быстрее, чтобы успеть её разглядеть */q.hit=0;L.n++;cool=1.1;const u=ps_u();q.m=q.side?(q.side>0?(u<0?1:-1):(u<0?1:-1)):1;/* край остаётся на другой стороне, у плиты вздымается наша */take_(q);prep(q);
  if(!said&&Math.abs(u)<9){said=1;say('Газу! Ломает дорогу','Прыгай через разлом',2.4)}
  for(const t of traffic.slice())if(!t.park&&!t.keep&&Math.abs(t.z-q.s)<26)take(t)}
function stepSite(q,dt,ps){q.t+=dt*(q.k<1?q.sp:1);const t=q.t;
  if(!q.hit&&t>WN){q.hit=1;q.st=2;q.g1.visible=q.sl.visible=true;q.g1.geometry.setDrawRange(0,0);boom(q);X.thud(1);sfx('crash',.45);if(!calm)shake=Math.min(.2,shake+.10)}
  if(q.hit){const f=clamp((t-WN)/CR,0,1),n=q.g1.n,nx=P[q.i+1],Lq=q.lo+q.a,i0=Math.floor(clamp((q.z0-q.s+q.lo)/Lq,0,1)*n/48)*48;/* из-под его лапы вперёд, мимо машины; у места в тот же миг, что и раньше */q.g1.geometry.setDrawRange(i0,Math.max(0,Math.floor(clamp((lerp(q.z0,q.s+q.a,f)-q.s+q.lo)/Lq,0,1)*n/48)*48-i0));q.g1.material.color.setScalar(.22+1.9*Math.exp(-(nx&&nx.hit&&nx.lo<112?nx.t-WN:t-WN)*.55));
    if(q.k<1){if(f<1&&RND()<dt*90){const s=lerp(q.z0,q.s+q.a,f);if(s>ps-6)puff(cx(s)+(RND()<.5?3.4:-4),G(s,0)+.1,s,3,1)}
      if(f>=1&&!q.up){q.up=1;X.thud(1);X.tone(74,30,.6,.30,240,'sine');NY.star(cx(q.s),G(q.s,0)+1,q.s,70,13,1.3,2)}
      if(f>=1){for(let i=0;i<4;i++)if(RND()<dt*60){const d=lerp(q.a,q.b,clamp((t-WN-CR)/.7,0,1))+(RND()-.5)*4;puff(cx(q.s+d)+(RND()-.5)*10,G(q.s+d,0)+.2,q.s+d,2,1.2,7)}
        if(t>=WN+CR+RI+.26){q.k=1;glow(q)}put(q);slabs(q)}}
    else{if(t<WN+CR+2.2)slabs(q);if(q.s>ps-4&&RND()<dt*34){const l=q.lip[RND()*q.lip.length|0],u=(RND()-.5)*10,s=q.s+l+.6;emit(cx(s)+u,G(s,u)+Math.max(0,F(q,l-.3,u*q.m)),s,(RND()-.5)*.8,1.4+RND()*2.4,(RND()-.5)*.8,.55,.95,1.5,.42,.35+RND()*.6,1.5,.5,1.6)}}
    if(q.g2.visible)q.g2.material.color.setScalar(.30+1.5*Math.exp(-(t-WN-CR-RI)*.40));
    if(Math.abs(ps-q.s)<34&&kick(q,dt))slabs(q)}
  const v=ps>q.s-150&&ps<q.s+230;q.sl.visible=q.g1.visible=v&&!!q.hit;/* именно да или нет: ноль для three.js значит «видно», и трещина лежала на дороге весь замах, до удара */q.g2.visible=v&&q.k>=1}
// плиты встали: свет ложится в изломы уже по новой высоте
function glow(q){const A=q.g2.geometry.attributes.position.array,l=q.L2;for(let i=0;i<l.length;i+=3){const u=l[i],d=l[i+1],s=q.s+d;A[i]=cx(s)+u*q.m;A[i+1]=G(s,u*q.m)+Math.max(F(q,d,u),F(q,d-.15,u))+.05;A[i+2]=s}q.g2.geometry.attributes.position.needsUpdate=true;q.g2.visible=true}
// сам полёт: ровно держим, мягко сажаем, как после волны. Руль не трогаем
function ride(dt,ps){const c=car,air=!c.wheels.some(w=>w.on),q=P.find(q=>q.st===2&&ps>q.s+q.a-2&&ps<q.s+q.b+46);if(!q){flyT=0;return}const d=ps-q.s;
  if(air){flyT+=dt;pk=Math.max(pk,flyT);EPIC.fly(.35);if(flyT>.18&&!q.jump){q.jump=1;thudless(c)}}
  else if(flyT>0){if(flyT>.35){q.fl=Math.max(q.fl||0,flyT);X.thud(.55);if(!calm)shake=Math.min(.12,shake+.05);puff(c.pos.x,c.pos.y-.4,c.pos.z,26,2.4,5);for(const w of c.wheels)puff(w.P.x,w.P.y+.05,w.P.z,3,.5,4)}flyT=0}
  // не долетел или съехал в провал: глухой удар, потеря хода, чуть прочности. Дно выводит наверх само
  if(q.gap&&!q.bad&&d>q.gap[0]+1&&d<q.gap[1]&&c.wheels.filter(w=>w.on&&F(q,w.P.z-q.s,(w.P.x-cx(w.P.z))*q.m)<-.38).length>1){q.bad=1;L.miss++;X.thud(.8);sfx('bump',.8);damage(Math.min(3,Math.max(0,c.hp-9)));const k=c.speed>9?.84:1;c.v.x*=k;c.v.z*=k;puff(c.pos.x,c.pos.y,c.pos.z,24,3,5);if(q.i&&!deep){deep=1;say('Ниже плинтуса','Зато дорогу видно в разрезе',1.8)}}}
const thudless=c=>{for(const w of c.wheels)puff(w.P.x,w.P.y+.05,w.P.z,3,.6,3)};
// динозавр бежит рядом и перемахивает разломы
function hop(){const r=DEMO._.Rx,x=DEMO._.rex;if(!r||!x||!x.visible||!/come|side|bite|leave|fed/.test(r.st))return;for(const q of P){if(q.st!==2)continue;const a=q.s+q.a-3,b=q.s+q.b+4,s=x.position.z;if(s<=a||s>=b)continue;const f=(s-a)/(b-a);x.position.y+=Math.sin(f*Math.PI)*2.7*K(q,0);x.rotation.x-=.20*Math.cos(f*Math.PI);return}}

function step(dt,play){if(!P.length)return;const D=DEMO,ps=car.pos.z;if(!D.on)return;
  // заранее, по нескольку рядов за кадр
  if(done<P.length&&ps>900){const q=P[done];prep(q,10);if(q.r>=q.nr)done++}
  const z=D._.zil;if(z&&!hook){hook=1;const u=z.userData,f=u.update;u.pre=(a,PX,dt,ph)=>pre(z,a,PX,dt,ph);u.update=(a,b)=>{f(a,b);lapy(z,u.bones)}}
  const live=EPIC.on&&(EPIC.st===3||EPIC.st===4)&&!EPIC.auto&&play&&!dead;cool-=dt;let sh=0,hot=0,sq=null,wt=9;tu=adv(dt);
  if(live){const v=Math.max(0,car.speed),S=P.find(q=>q.st===0&&q.s>ps);if(S){const c=EPIC._.cur,far=S.s-ps,ok=S.i===0?EPIC.t3>1.3:S.i===4?c&&c.k==='over'&&c.t>.12:S.i===5?ps>2462:true;
      const thr=clamp(v*3.6+8,60,112);if(far<v*2.1+8||S.i===3&&ps_u()<-9&&far<70)S.st=9;/* поздно или машина ещё в поле: это место остаётся целым */else if(ok&&cool<=0&&far<thr&&!(HELP.frozen>0))strike(S);else if((ok||S.i===5)&&!(HELP.frozen>0)){sq=S;wt=Math.max((far-thr)/Math.max(v,8),cool,S.i===5?(2462-ps)/Math.max(v,8):0)}}}
  plan(dt,sq,wt);
  for(const q of P)if(q.st===1||q.st===2){stepSite(q,dt,ps);const t=q.t;if(t<WN+.16){sh=Math.max(sh,sst(0,WN*.7,t));L.far=q.s-ps+6}else if(t<WN+.6)sh=Math.max(sh,1-sst(WN+.16,WN+.6,t));if(Math.abs(q.s-ps)<130)hot=1}
  boomS(dt);L.sh=sh;L.hot=hot;if(play)ride(dt,ps);if(hot)hop()}
L.mend=()=>{for(const q of P){if(q.sv&&(q.st===1||q.st===2)){q.k=1;put(q,1)}q.sv=null;q.st=0;q.t=q.k=q.hit=q.up=q.bad=q.jump=q.fl=0;q.g1.visible=q.g2.visible=q.sl.visible=false;for(const o of q.S)if(o.k===1)o.f=o.h=o.r=o.du=o.dz=0}tu=null;ww=wr=0;if(star)bits.visible=star.visible=false;L.sh=L.hot=said=cool=flyT=deep=L.n=L.miss=0};
{const b=POLE.build,p=POLE.step,r=POLE.reset;POLE.build=async s=>{await b(s);window.ZAST&&await ZAST.mig();build(s)};POLE.step=(dt,play)=>{p(dt,play);step(dt,play)};POLE.reset=s=>{r(s);L.mend()}}
L._={P,F,K,DEF,KY,get tu(){return tu},get tt(){return tt},TP,get pk(){return pk}};return L})();
