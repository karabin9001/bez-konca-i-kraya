// Живые фигуры: собаки, инспектор ДПС, бабушка, прохожие, корова. Лепка из полей расстояний, один общий материал.
// SCULPT.dog(0..3) .cop() .babushka(0..2) .man(0..2) .cow() → THREE.Group, userData.update(dt,{mode,...}); SCULPT.mesh — сеточник; SCULPT.warm() — собрать всё заранее.
(()=>{'use strict';
const T0=performance.now(),PI=Math.PI,{sin,cos,abs,min,max,sqrt,hypot,floor}=Math;
let spent=0;
// ---------- вещество: линейный цвет, шероховатость, мех (длина в метрах, минус = растёт вниз), ткань 0..1
const col=new THREE.Color(),lin=h=>{col.set(h).convertSRGBToLinear();return[col.r,col.g,col.b]};
const mt=(h,rough=.9,fur=0,cloth=0,f=null)=>({c:lin(h),r:rough,l:fur,q:cloth,f,np:0}),np=m=>({...m,np:1}); // np — без росписи из атласа
// дешёвый гладкий шум на синусах, около -1..1
const wob=(x,y,z)=>(sin(x+1.7*sin(y*.8+z*.6))+sin(y*1.13+1.5*sin(z*.9+x*.5)+2.1)+sin(z*1.21+1.6*sin(x*.7-y*.6)+4.2))/3;

// ---------- фигура: список тел. k — радиус плавного слияния
function shape(){const L=[];
  const add=(t,m,k,o)=>{const q={t,m,k:k||0,op:0,ax:0,ay:0,az:0,bx:0,by:0,bz:0,r1:0,r2:0,bb:1,rot:null,sx:1,sy:1,sz:1,...o};L.push(q);return S};
  const rotM=(r,s)=>{if(!r)return null;const e=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(r[0],r[1]*s,r[2]*s)).elements;return[e[0],e[1],e[2],e[4],e[5],e[6],e[8],e[9],e[10]]};
  const S={list:L,disp:null,
    // конус со скруглёнными концами
    cap(a,b,r1,r2,m,k,o){return add(0,m,k,{ax:a[0],ay:a[1],az:a[2],bx:b[0]-a[0],by:b[1]-a[1],bz:b[2]-a[2],r1,r2,bb:(b[0]-a[0])**2+(b[1]-a[1])**2+(b[2]-a[2])**2||1e-9,...o})},
    // эллипсоид: центр, полуоси, поворот
    ell(c,r,m,k,rot,o){return add(1,m,k,{ax:c[0],ay:c[1],az:c[2],sx:r[0],sy:r[1],sz:r[2],rot:rotM(rot,1),...o})},
    // ящик: центр, полуразмеры, скругление
    box(c,h,rd,m,k,rot,o){return add(2,m,k,{ax:c[0],ay:c[1],az:c[2],sx:h[0]-rd,sy:h[1]-rd,sz:h[2]-rd,r1:rd,rot:rotM(rot,1),...o})},
    // кольцо вокруг вертикали: полуоси кольца sx,sz и толщина
    ring(c,rx,rz,r,m,k,rot,o){return add(3,m,k,{ax:c[0],ay:c[1],az:c[2],sx:rx,sz:rz,r1:r,rot:rotM(rot,1),...o})},
    // те же тела парой слева и справа
    two(t,...a){const n=L.length;S[t](...a);const q=L[n],i=t==='cap'?-1:t==='ring'?5:t==='ell'?4:5,r=i<0?null:a[i];L.push({...q,ax:-q.ax,bx:-q.bx,rot:rotM(r,-1)});return S},
    cut(){L[L.length-1].op=1;return S}};return S}
function pd(q,x,y,z){x-=q.ax;y-=q.ay;z-=q.az;
  if(q.t===0){let h=(x*q.bx+y*q.by+z*q.bz)/q.bb;h=h<0?0:h>1?1:h;x-=q.bx*h;y-=q.by*h;z-=q.bz*h;return sqrt(x*x+y*y+z*z)-(q.r1+(q.r2-q.r1)*h)}
  const r=q.rot;if(r){const X=x*r[0]+y*r[1]+z*r[2],Y=x*r[3]+y*r[4]+z*r[5];z=x*r[6]+y*r[7]+z*r[8];x=X;y=Y}
  if(q.t===1){const a=x/q.sx,b=y/q.sy,c=z/q.sz,k0=sqrt(a*a+b*b+c*c),e=a/q.sx,f=b/q.sy,g=c/q.sz,k1=sqrt(e*e+f*f+g*g);return k1<1e-6?-min(q.sx,q.sy,q.sz):k0*(k0-1)/k1}
  if(q.t===2){const a=abs(x)-q.sx,b=abs(y)-q.sy,c=abs(z)-q.sz,A=a>0?a:0,B=b>0?b:0,C=c>0?c:0;return sqrt(A*A+B*B+C*C)+min(max(a,b,c),0)-q.r1}
  const s=sqrt((x/q.sx)**2+(z/q.sz)**2)||1e-6,d=(s-1)*sqrt(x*x+z*z)/s;return sqrt(d*d+y*y)-q.r1}
function dist(L,x,y,z,disp){let d=1e3;for(let i=0;i<L.length;i++){const q=L[i],e=pd(q,x,y,z),k=q.k;
    if(q.op){const h=k>0?max(k-abs(d+e),0)/k:0;d=max(d,-e)+h*h*k*.25}else{const h=k>0?max(k-abs(d-e),0)/k:0;d=min(d,e)-h*h*k*.25}}
  return disp?d+disp(x,y,z):d}
const O=new Float64Array(7),Q=new Float64Array(7);
function matAt(L,x,y,z){let d=1e3;for(let i=0;i<L.length;i++){const q=L[i],m=q.m;let e=pd(q,x,y,z);const k=q.k;if(q.op)e=-e;
    if(m){const w=q.op?clamp(.5+(e-d)/.004,0,1):clamp(.5+.5*(d-e)/(k*.3+1e-4),0,1);
      if(w>0){Q[0]=m.c[0];Q[1]=m.c[1];Q[2]=m.c[2];Q[3]=m.r;Q[4]=m.l;Q[5]=m.q;Q[6]=m.np;if(m.f)m.f(x,y,z,Q);for(let j=0;j<7;j++)O[j]+=(Q[j]-O[j])*(i?w:1)}}
    const h=k>0?max(k-abs(d-e),0)/k:0;d=q.op?max(d,e)+h*h*k*.25:min(d,e)-h*h*k*.25}}

/* SCULPT.mesh(sdf, bounds, res, opts) — сеточник «surface nets».
   sdf    — shape() со списком тел (sdf.disp — добавка к расстоянию: складки, лохмы) ИЛИ функция (x,y,z)→расстояние;
   bounds — [x0,y0,z0,x1,y1,z1] вокруг тела (полторы ячейки запаса добавятся сами);
   res    — шаг сетки в метрах: число или [по x, по y, по z], каждый шаг может быть функцией координаты (мельче у лица);
   opts   — {mat: вещество, если sdf — функция; uv: {R: участок атласа, f:(x,y,z,o)=>{o[0]=X;o[1]=Y}}; shells: число слоёв меха; ao: длина щупа затенения; raw: вернуть массивы}.
   Для Годзиллы: res .4–.6 м, ao ~1.5. Тонкие детали должны быть толще шага. Выход: position, normal, uv, color, aK. */
function mesh(S,B,res,o={}){const t0=performance.now(),fn=typeof S==='function',list=fn?[]:S.list,disp=fn?S:S.disp,D=fn?(L,x,y,z)=>S(x,y,z):(L,x,y,z)=>dist(L,x,y,z,disp);
  const ax=i=>{const h=Array.isArray(res)?res[i]:res,H=c=>typeof h==='function'?h(c):h,a=[];let c=B[i]-H(B[i])*1.6;const e=B[i+3]+H(B[i+3])*1.6;a.push(c);while(c<e){c+=H(c);a.push(c)}return Float64Array.from(a)};
  const X=ax(0),Y=ax(1),Z=ax(2),nx=X.length,ny=Y.length,nz=Z.length,F=new Float32Array(nx*ny*nz).fill(1),N=5,BL=[],bx=Math.ceil(nx/N),by=Math.ceil(ny/N),bz=Math.ceil(nz/N);
  let km=0;for(const q of list)km=max(km,q.k);const ext=(o.ao||.035)*.5+.012;
  for(let c=0;c<bz;c++)for(let b=0;b<by;b++)for(let a=0;a<bx;a++){const i0=a*N,j0=b*N,k0=c*N,i1=min(i0+N,nx-1),j1=min(j0+N,ny-1),k1=min(k0+N,nz-1);
    const cx=(X[i0]+X[i1])/2,cy=(Y[j0]+Y[j1])/2,cz=(Z[k0]+Z[k1])/2,R=hypot(X[i1]-X[i0],Y[j1]-Y[j0],Z[k1]-Z[k0])/2+ext;let L=null,fill=1;
    if(!fn){L=[];let any=0;for(const q of list){const e=pd(q,cx,cy,cz);if(e<R*1.25+q.k+(q.op?0:km*.3)){L.push(q);if(!q.op)any=1}}
      if(!any)L=null;else{const d=dist(L,cx,cy,cz,null);if(d>R*1.7+km*.3)L=null;else if(d<-R*1.7-.02){L=null;fill=-1}}}else{const d=S(cx,cy,cz);if(abs(d)<R*1.8)L=list;else fill=d<0?-1:1}
    BL.push(L);const I=min(i0+N,nx),J=min(j0+N,ny),K=min(k0+N,nz);
    if(L||fill<0)for(let k=k0;k<K;k++)for(let j=j0;j<J;j++)for(let i=i0;i<I;i++)F[i+nx*(j+ny*k)]=L?D(L,X[i],Y[j],Z[k]):-1}
  const P=[],Nn=[],C=[],K4=[],UV=[],ix=[],id=new Int32Array(nx*ny*nz).fill(-1),sy=nx,sz=nx*ny,CO=[0,1,sy,sy+1,sz,sz+1,sz+sy,sz+sy+1],uo=[0,0];
  const ED=[0,1,2,3,4,5,6,7,0,2,1,3,4,6,5,7,0,4,1,5,2,6,3,7],g=[0,0,0],aol=o.ao||.035,M0=o.mat||mt('#888');
  const grad=(L,x,y,z,e)=>{const a=D(L,x+e,y-e,z-e),b=D(L,x-e,y-e,z+e),c=D(L,x-e,y+e,z-e),d=D(L,x+e,y+e,z+e);g[0]=a-b-c+d;g[1]=-a-b+c+d;g[2]=-a+b-c+d;const l=hypot(g[0],g[1],g[2])||1;g[0]/=l;g[1]/=l;g[2]/=l;return l/(4*e)};
  for(let bi=0;bi<BL.length;bi++){const L=BL[bi];if(!L)continue;const a=bi%bx,b=floor(bi/bx)%by,c=floor(bi/bx/by);
    for(let k=c*N;k<min(c*N+N,nz-1);k++)for(let j=b*N;j<min(b*N+N,ny-1);j++)for(let i=a*N;i<min(a*N+N,nx-1);i++){const n=i+sy*j+sz*k;let m=0;for(let q=0;q<8;q++)if(F[n+CO[q]]<0)m|=1<<q;if(!m||m===255)continue;
      let x=0,y=0,z=0,w=0;for(let e=0;e<24;e+=2){const p=ED[e],q=ED[e+1];if((m>>p&1)===(m>>q&1))continue;const u=F[n+CO[p]],v=F[n+CO[q]],t=u/(u-v),f=e<8?0:e<16?1:2;x+=(p&1)+(f===0?t:0);y+=(p>>1&1)+(f===1?t:0);z+=(p>>2&1)+(f===2?t:0);w++}
      const hx=X[i+1]-X[i],hy=Y[j+1]-Y[j],hz=Z[k+1]-Z[k];x=X[i]+x/w*hx;y=Y[j]+y/w*hy;z=Z[k]+z/w*hz;
      const h=min(hx,hy,hz),d=D(L,x,y,z);let s=grad(L,x,y,z,h*.35);const mv=clamp(d/max(s,.4),-h*.5,h*.5);x-=g[0]*mv;y-=g[1]*mv;z-=g[2]*mv;grad(L,x,y,z,h*.35);
      id[n]=P.length/3;P.push(x,y,z);Nn.push(g[0],g[1],g[2]);
      const ao=aol>0?clamp((D(L,x+g[0]*aol,y+g[1]*aol,z+g[2]*aol)-D(L,x,y,z))/aol,0,1)*.62+.38:1;
      if(fn){O[0]=M0.c[0];O[1]=M0.c[1];O[2]=M0.c[2];O[3]=M0.r;O[4]=M0.l;O[5]=M0.q;if(M0.f)M0.f(x,y,z,O)}else matAt(L,x,y,z);
      C.push(O[0]*ao,O[1]*ao,O[2]*ao);K4.push(O[3],O[4],O[5],fn?0:-O[6]);
      if(o.uv){o.uv.f(x,y,z,uo);UV.push(uo[0],uo[1])}else UV.push(0,0)}}
  const quad=(a,b,c,d,s)=>{if(a<0||b<0||c<0||d<0)return;if(!s){const t=b;b=d;d=t}const q=(u,v)=>(P[u*3]-P[v*3])**2+(P[u*3+1]-P[v*3+1])**2+(P[u*3+2]-P[v*3+2])**2;if(q(a,c)<=q(b,d))ix.push(a,b,c,a,c,d);else ix.push(b,c,d,b,d,a)};
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const n=i+sy*j+sz*k;if(id[n]<0&&F[n]===1)continue;const s=F[n]<0;
    if(s!==F[n+1]<0)quad(id[n],id[n-sy],id[n-sy-sz],id[n-sz],s);if(s!==F[n+sy]<0)quad(id[n],id[n-sz],id[n-sz-1],id[n-1],s);if(s!==F[n+sz]<0)quad(id[n],id[n-1],id[n-1-sy],id[n-sy],s)}
  finish(P,Nn,C,K4,UV,ix,o);spent+=performance.now()-t0;return geo(P,Nn,C,K4,UV,ix)}
// развёртка в атлас, шов по кругу и слои меха
function finish(P,Nn,C,K4,UV,ix,o){const R=o.uv&&o.uv.R;const dup=(v,du)=>{const n=P.length/3;for(let i=0;i<3;i++){P.push(P[v*3+i]);Nn.push(Nn[v*3+i]);C.push(C[v*3+i])}for(let i=0;i<4;i++)K4.push(K4[v*4+i]);UV.push(UV[v*2]+du,UV[v*2+1]);return n};
  if(R&&R.per){const mp=new Map();for(let t=0;t<ix.length;t+=3){const m=max(UV[ix[t]*2],UV[ix[t+1]*2],UV[ix[t+2]*2]);for(let e=0;e<3;e++){const v=ix[t+e];if(m-UV[v*2]>R.per/2){if(!mp.has(v))mp.set(v,dup(v,R.per));ix[t+e]=mp.get(v)}}}}
  for(let i=0;i<UV.length;i+=2)if(R){const e=R.w>300?2:1;UV[i]=(R.x+clamp((UV[i]-R.X0)/(R.X1-R.X0)*R.w,e,R.w-e))/AT;UV[i+1]=1-(R.y+clamp((R.Y1-UV[i+1])/(R.Y1-R.Y0)*R.h,e,R.h-e))/AT}else{UV[i]=UV[i+1]=.0005}
  if(o.shells){const n=P.length/3,T=ix.length;for(let s=1;s<=o.shells;s++){const f=s/o.shells;for(let v=0;v<n;v++){const l=abs(K4[v*4+1]),w=l*f;P.push(P[v*3]+Nn[v*3]*w,P[v*3+1]+Nn[v*3+1]*w-l*f*f*.35,P[v*3+2]+Nn[v*3+2]*w-l*f*f*.25);
        for(let i=0;i<3;i++){Nn.push(Nn[v*3+i]);C.push(C[v*3+i]*(1+.16*f))}K4.push(K4[v*4],K4[v*4+1],K4[v*4+2],w);UV.push(UV[v*2],UV[v*2+1])}
      for(let t=0;t<T;t+=3){const a=ix[t],b=ix[t+1],c=ix[t+2];if(min(abs(K4[a*4+1]),abs(K4[b*4+1]),abs(K4[c*4+1]))>.0025)ix.push(a+s*n,b+s*n,c+s*n)}}}}
function geo(P,Nn,C,K4,UV,ix){const G=new THREE.BufferGeometry(),A=(n,a,z)=>G.setAttribute(n,new THREE.BufferAttribute(new Float32Array(a),z));A('position',P,3);A('normal',Nn,3);A('uv',UV,2);A('color',C,3);A('aK',K4,4);G.setIndex(new THREE.BufferAttribute(new Uint16Array(ix),1));G.computeBoundingSphere();return G}
// склейка своих сеток: [сетка, x,y,z, rx,ry,rz]
function join(l){const P=[],N=[],C=[],K=[],U2=[],ix=[],v=new THREE.Vector3();for(const e of l){const[g,x=0,y=0,z=0,a=0,b=0,c=0]=Array.isArray(e)?e:[e],m=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(a,b,c)).setPosition(x,y,z),n0=P.length/3,A=g.attributes,n=A.position.count;
    for(let i=0;i<n;i++){v.fromBufferAttribute(A.position,i).applyMatrix4(m);P.push(v.x,v.y,v.z);v.fromBufferAttribute(A.normal,i).transformDirection(m);N.push(v.x,v.y,v.z)}
    for(const q of A.color.array)C.push(q);for(const q of A.aK.array)K.push(q);for(const q of A.uv.array)U2.push(q);for(const i of g.index.array)ix.push(i+n0)}
  return geo(P,N,C,K,U2,ix)}
// обычную сетку three.js одеть в наше вещество; r — участок атласа под её развёртку
function dress(g,m,r){if(!g.index){const n=g.attributes.position.count;g.setIndex([...Array(n).keys()])}const n=g.attributes.position.count,C=[],K=[],U2=[],p=g.attributes.position;for(let i=0;i<n;i++){Q[0]=m.c[0];Q[1]=m.c[1];Q[2]=m.c[2];Q[3]=m.r;Q[4]=0;Q[5]=m.q;if(m.f)m.f(p.getX(i),p.getY(i),p.getZ(i),Q);C.push(Q[0],Q[1],Q[2]);K.push(Q[3],0,Q[5],0);
    if(r){const u=g.attributes.uv.getX(i),v=g.attributes.uv.getY(i);U2.push((r.x+1+u*(r.w-2))/AT,1-(r.y+1+(1-v)*(r.h-2))/AT)}else U2.push(.0005,.0005)}
  return geo(p.array,g.attributes.normal.array,C,K,U2,g.index.array)}
// тело вращения: [[радиус, y, вещество отрезка вверх от точки]...]; fx(p) гнёт точки; r — участок атласа
function lathe(pr,seg,fx,r){const R=pr.length,V=[],N=[],v=new THREE.Vector3();for(const[q,y]of pr)for(let j=0;j<=seg;j++){const a=j/seg*2*PI;v.set(sin(a)*q,y,cos(a)*q);if(fx)fx(v,a);V.push(v.x,v.y,v.z);N.push(0,0,0)}
  const at=(i,j)=>i*(seg+1)+j,A=new THREE.Vector3(),B2=new THREE.Vector3(),acc=(a,b,c)=>{A.set(V[b*3]-V[a*3],V[b*3+1]-V[a*3+1],V[b*3+2]-V[a*3+2]);B2.set(V[c*3]-V[a*3],V[c*3+1]-V[a*3+1],V[c*3+2]-V[a*3+2]);A.cross(B2);for(const q of[a,b,c]){N[q*3]+=A.x;N[q*3+1]+=A.y;N[q*3+2]+=A.z}};
  const same=i=>pr[i][0]===pr[i+1][0]&&pr[i][1]===pr[i+1][1];for(let i=0;i<R-1;i++)if(!same(i))for(let j=0;j<seg;j++){acc(at(i,j),at(i,j+1),at(i+1,j+1));acc(at(i,j),at(i+1,j+1),at(i+1,j))}
  for(let i=0;i<R;i++)for(let q=0;q<3;q++){const a=at(i,0)*3+q,b=at(i,seg)*3+q,s=N[a]+N[b];N[a]=N[b]=s}
  const P=[],Nn=[],C=[],K=[],U2=[],ix=[];for(let i=0;i<R-1;i++){if(same(i))continue;const m=pr[i][2]||pr[0][2],b=P.length/3;for(let e=0;e<2;e++)for(let j=0;j<=seg;j++){const q=at(i+e,j)*3;P.push(V[q],V[q+1],V[q+2]);const l=hypot(N[q],N[q+1],N[q+2])||1;Nn.push(N[q]/l,N[q+1]/l,N[q+2]/l);
      Q[0]=m.c[0];Q[1]=m.c[1];Q[2]=m.c[2];if(m.f)m.f(V[q],V[q+1],V[q+2],Q);C.push(Q[0],Q[1],Q[2]);K.push(m.r,0,m.q,0);if(r&&!m.no)U2.push((r.x+2+j/seg*(r.w-4))/AT,1-(r.y+2+(1-(i+e)/(R-1))*(r.h-4))/AT);else U2.push(.0005,.0005)}
    for(let j=0;j<seg;j++)ix.push(b+j,b+j+1,b+seg+2+j,b+j,b+seg+2+j,b+seg+1+j)}
  return geo(P,Nn,C,K,U2,ix)}

// ---------- атлас: роспись одежды и лиц поверх цвета вершин, прозрачное = цвет вершины
const AT=2048,reg=(x,y,w,h,X0,X1,Y0,Y1,per)=>({x,y,w,h,X0,X1,Y0,Y1,per});
const TA=.19,TB=.14,tor=(x,y)=>reg(x,y,1024,512,-TA*PI/2,TA*(PI*1.5+.45),-.16,.62,TA*2*PI);
const RG={vest:tor(0,0),coat:tor(1024,0),tel:tor(0,512),jac:tor(1024,512),
  f:[0,1,2,3,4,5,6].map(i=>i<5?reg(i*384,1024,384,384,-.175,.175,-.02,.24):reg((i-5)*384,1408,384,384,-.175,.175,-.02,.24)),
  s:[0,1,2].map(i=>reg(768+i*384,1408,384,384,-.1*PI,.1*(PI+.4),-.12,.3,.2*PI)),
  sign:reg(0,1796,512,248,0,1,0,1),wick:reg(520,1796,256,120,0,1,0,1),sig2:reg(520,1920,250,124,0,1,0,1),badge:reg(784,1796,124,124,0,1,0,1),shev:reg(912,1796,124,124,0,1,0,1),rain:null};
let TEX=null,BMP=null;
const rg=(s=>()=>(s=(s*1664525+1013904223)>>>0)/4294967296)(77);
function paint(){const cv=(n)=>{const c=document.createElement('canvas');c.width=c.height=n;return c},A=cv(AT),B=cv(AT/2),c=A.getContext('2d'),b=B.getContext('2d');b.fillStyle='#808080';b.fillRect(0,0,AT/2,AT/2);
  const on=(R,f)=>{for(const[g,s]of[[c,1],[b,.5]]){g.save();g.setTransform(1,0,0,1,0,0);g.beginPath();g.rect(R.x*s,R.y*s,R.w*s,R.h*s);g.clip();const kx=R.w*s/(R.X1-R.X0),ky=R.h*s/(R.Y1-R.Y0);g.setTransform(kx,0,0,-ky,R.x*s-R.X0*kx,R.y*s+R.Y1*ky);g.lineCap=g.lineJoin='round'}f(c,b);c.restore();b.restore()};
  const ln=(g,st,w,...p)=>{g.strokeStyle=st;g.lineWidth=w;g.beginPath();g.moveTo(p[0],p[1]);if(p.length===6)g.quadraticCurveTo(p[2],p[3],p[4],p[5]);else for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()};
  const blob=(g,x,y,rx,ry,s,a)=>{g.save();g.translate(x,y);g.scale(rx,ry);const q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,`rgba(${s},${a})`);q.addColorStop(.5,`rgba(${s},${a*.6})`);q.addColorStop(1,`rgba(${s},0)`);g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore()};
  const txt=(g,s,x,y,h,st,font='bold 100px "PT Sans Narrow","Arial Narrow",Arial,sans-serif',wd)=>{g.save();g.translate(x,y);g.scale(h/72,-h/72);g.font=font;g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle=st;if(wd){const w=g.measureText(s).width;g.scale(wd/h*72/w,1)}g.fillText(s,0,0);g.restore()};
  const circ=(g,x,y,r,st)=>{g.fillStyle=st;g.beginPath();g.arc(x,y,r,0,7);g.fill()},BK=TA*PI;
  // пятна и грязь по ткани
  const dirt=(g,R,n,a)=>{for(let i=0;i<n;i++){const y=R.Y0+rg()*rg()*(R.Y1-R.Y0);blob(g,R.X0+rg()*(R.X1-R.X0),y,.02+rg()*.06,.015+rg()*.05,rg()<.7?'38,32,24':'92,84,72',a*rg())}};
  // --- жилет ДПС
  on(RG.vest,(c,b)=>{const lime=(g,st)=>{g.fillStyle=st;g.fillRect(-1,.015,3,.285);g.fillRect(-1,.455,3,.105);for(const X of[0,BK]){g.beginPath();g.moveTo(X-.25,.29);g.quadraticCurveTo(X-.205,.36,X-.205,.47);g.lineTo(X+.205,.47);g.quadraticCurveTo(X+.205,.36,X+.25,.29);g.fill()}g.save();g.globalCompositeOperation=g===c?'destination-out':'source-over';g.fillStyle=g===c?'#000':'#808080';g.fillRect(-1,.548,3,.1);g.beginPath();g.moveTo(-.075,.57);g.lineTo(0,.40);g.lineTo(.075,.57);g.fill();g.restore()};
    lime(c,'#93ad1a');lime(b,'#8c8c8c');
    c.globalCompositeOperation='source-atop';for(let i=0;i<44;i++){const X=rg()*1.5-.35,Y=.03+rg()*.48;blob(c,X,Y,.05,.012+rg()*.03,rg()<.5?'60,84,6':'200,216,80',.20)}c.globalCompositeOperation='source-over';
    const tape=(x,y,w,h)=>{c.save();c.globalCompositeOperation='source-atop';c.fillStyle='#d9711c';c.fillRect(x-.006,y-.006,w+.012,h+.012);c.fillStyle='#9da19f';c.fillRect(x,y,w,h);c.strokeStyle='rgba(120,126,126,.55)';c.lineWidth=.0012;c.beginPath();const n=w>h?w:h;for(let i=0;i<n/.009;i++){if(w>h){c.moveTo(x+i*.009,y);c.lineTo(x+i*.009+h*.5,y+h)}else{c.moveTo(x,y+i*.009);c.lineTo(x+w,y+i*.009+w*.5)}}c.stroke();c.restore();b.fillStyle='#a4a4a4';b.fillRect(x,y,w,h)};
    for(const X of[0,BK])for(const s of[-1,1])tape(X+s*.128-.02,.24,.04,.32);tape(-1,.075,3,.045);tape(-1,.195,3,.045);
    // молния, карман, шевроны ДПС
    for(const g of[c,b]){ln(g,g===c?'#39421a':'#404040',.006,0,.015,0,.41);ln(g,g===c?'rgba(60,70,10,.8)':'#5a5a5a',.003,.03,.185,.03,.132,.098,.132,.098,.185,.03,.185)}
    const pl=(X,Y,w,h)=>{c.fillStyle='#1c2b52';c.fillRect(X-w/2,Y,w,h);txt(c,'ДПС',X,Y+h*.17,h*.66,'#eef1ec',undefined,w*.82);b.fillStyle='#a0a0a0';b.fillRect(X-w/2,Y,w,h)};pl(BK,.29,.20,.105);pl(.062,.315,.085,.042);
    // рация и значок
    c.fillStyle='#17191b';c.fillRect(-.088,.30,.034,.065);c.fillRect(-.084,.36,.006,.045);b.fillStyle='#e0e0e0';b.fillRect(-.088,.30,.034,.065);c.fillStyle='#3a4046';c.fillRect(-.083,.335,.024,.022);
    for(const X of[0,BK])for(let i=0;i<9;i++){const x=X+(rg()-.5)*.3,y=.05+rg()*.4;ln(b,'rgba(40,40,40,.35)',.01,x,y,x+.03,y+.02*(rg()-.5),x+.08,y+.05*(rg()-.5))}dirt(c,RG.vest,26,.28);
    c.fillStyle='#0c0d10';c.fillRect(-1,-.045,3,.04);b.fillStyle='#b4b4b4';b.fillRect(-1,-.045,3,.04);c.fillStyle='#b8a562';c.fillRect(-.03,-.047,.06,.044);c.fillStyle='#141414';c.fillRect(-.02,-.037,.04,.024)});
  // --- ткань со стёжкой: ромбы (пальто бабушки) и столбики (телогрейка)
  on(RG.coat,(c,b)=>{for(let i=-30;i<60;i++)for(const s of[-1,1]){const X=i*.055;ln(c,'rgba(0,0,0,.33)',.0035,X,-.2,X+s*.86,.66);ln(b,'#303030',.012,X,-.2,X+s*.86,.66);ln(b,'#181818',.004,X,-.2,X+s*.86,.66)}
    ln(c,'rgba(0,0,0,.55)',.005,.03,-.2,.03,.6);ln(b,'#202020',.008,.03,-.2,.03,.6);for(let i=0;i<5;i++){circ(c,0,.46-i*.115,.0135,'#1d1512');circ(c,-.002,.463-i*.115,.009,'#5b4335');circ(b,0,.46-i*.115,.013,'#fff')}
    for(const s of[-1,1])for(const g of[c,b])ln(g,g===c?'rgba(0,0,0,.6)':'#202020',.006,s*.07,.06,s*.15,.075);dirt(c,RG.coat,30,.3)});
  on(RG.tel,(c,b)=>{for(let i=-9;i<30;i++){const X=i*.042+.02;ln(c,'rgba(0,0,0,.35)',.004,X,-.2,X+.004,.2,X,.66);ln(b,'#404040',.016,X,-.2,X,.66);ln(b,'#141414',.004,X,-.2,X,.66)}
    for(let i=0;i<260;i++){const X=rg()*1.5-.4,Y=rg()*.8-.18;ln(b,rg()<.5?'rgba(210,210,210,.28)':'rgba(40,40,40,.28)',.004,X,Y,X+(rg()-.5)*.03,Y+.01)}
    ln(c,'rgba(0,0,0,.6)',.005,.032,-.2,.032,.6);ln(b,'#101010',.007,.032,-.2,.032,.6);for(let i=0;i<5;i++){circ(c,0,.47-i*.12,.011,'#15161a');circ(c,-.002,.472-i*.12,.007,'#4c4f52');circ(b,0,.47-i*.12,.012,'#fff')}
    for(const s of[-1,1]){c.fillStyle='rgba(0,0,0,.18)';c.fillRect(s*.11-.055,.0,.11,.12);for(const g of[c,b])ln(g,g===c?'rgba(10,10,10,.65)':'#181818',.005,s*.11-.055,.12,s*.11-.055,0,s*.11+.055,0,s*.11+.055,.12,s*.11-.055,.12)}
    c.fillStyle='#4d4a38';c.fillRect(BK-.07,.12,.07,.06);ln(c,'#a99f7a',.002,BK-.07,.12,BK,.12,BK,.18,BK-.07,.18,BK-.07,.12);dirt(c,RG.tel,46,.4)});
  // --- куртка на молнии с карманами
  on(RG.jac,(c,b)=>{for(const g of[c,b]){const d=g===c?'rgba(0,0,0,.55)':'#1c1c1c';ln(g,d,.007,0,-.2,0,.6);for(const y of[.31,-.03])ln(g,g===c?'rgba(0,0,0,.35)':'#303030',.004,-1,y,2,y);for(const s of[-1,1]){ln(g,d,.005,s*.05,.42,s*.135,.42,s*.135,.33,s*.05,.33,s*.05,.42);ln(g,d,.005,s*.05,.395,s*.135,.395);ln(g,d,.007,s*.07,.14,s*.135,.04)}}
    ln(c,'#a8a396',.0018,0,-.2,0,.6);for(let i=0;i<50;i++){const x=rg()*1.5-.4,y=rg()*.7-.15;ln(b,rg()<.5?'rgba(220,220,220,.3)':'rgba(30,30,30,.35)',.012,x,y,x+.04,y+.03*(rg()-.5),x+.09,y+.06*(rg()-.5))}dirt(c,RG.jac,40,.35)});
  // --- лица
  FACES.forEach((F,i)=>on(RG.f[i],(c,b)=>face(c,b,F,{ln,blob,circ})));
  // --- платки: цветы по кайме и полю
  const SC=[['#7d1c20',['#bfa283','#b97626','#b8b2a4'],'#2f5a35'],['#1f4366',['#b9b3a6','#a8484e','#b48d3c'],'#4f8a5c'],['#a89f8a',['#a8343a','#c2722c','#4a5f9a'],'#5a7a45']];
  RG.s.forEach((R,i)=>on(R,(c,b)=>{const[bg,fl,lf]=SC[i];c.fillStyle=bg;c.fillRect(-1,-1,3,3);const per=R.per,fw=(x,y,r,k)=>{for(const X of[x-per,x,x+per]){for(let j=0;j<3;j++){const a=k+j*2.1+.5;c.fillStyle=lf;c.beginPath();c.ellipse(X+cos(a)*r*1.35,y+sin(a)*r*1.35,r*.75,r*.27,a,0,7);c.fill()}for(let j=0;j<6;j++){const a=k+j*PI/3;circ(c,X+cos(a)*r*.62,y+sin(a)*r*.62,r*.44,fl[floor(k*7)%3])}for(let j=0;j<6;j++){const a=k+j*PI/3;circ(c,X+cos(a)*r*.36,y+sin(a)*r*.36,r*.2,'rgba(90,20,20,.35)')}circ(c,X,y,r*.26,'#e4b23c')}};
    for(let y=0;y<9;y++)for(let x=0;x<10;x++){const k=hash(x+i*31,y+5);fw((x+(y&1)*.5+(k-.5)*.3)*per/10-.3,-.1+y*.048+(hash(y,x)-.5)*.012,.0105+.0085*k,k*6)}
    for(let j=0;j<26;j++)ln(b,rg()<.5?'rgba(235,235,235,.4)':'rgba(20,20,20,.4)',.008,rg()*.8-.4,rg()*.4-.1,rg()*.8-.4,rg()*.4-.1);dirt(c,R,14,.2)}));
  // --- картонка, лукошко, кокарда, шеврон
  on(RG.sign,(c,b)=>{c.fillStyle='#a07c50';c.fillRect(0,0,1,1);for(let i=0;i<90;i++){c.fillStyle=`rgba(${rg()<.5?'70,48,24':'206,174,126'},${.05+rg()*.08})`;c.fillRect(0,rg(),1,.004+rg()*.02)}for(let i=0;i<10;i++)blob(c,rg(),rg(),.1+rg()*.15,.1+rg()*.2,'66,44,22',.3);
    ln(c,'rgba(60,40,20,.5)',.006,.52,0,.515,1);ln(b,'#303030',.012,.52,0,.515,1);c.save();c.translate(.5,.56);c.rotate(.012);txt(c,'ВЛАДИВОСТОК',0,-.12,.30,'#15131a','bold 100px "Marker Felt","Comic Sans MS",Arial',.9);c.restore();
    c.save();c.scale(.5,1);txt(c,'хоть докуда-нибудь',1,.13,.15,'#8c1d1a','bold 100px "Marker Felt","Comic Sans MS",Arial',1.05);c.restore();ln(c,'#15131a',.02,.07,.375,.93,.365)});
  on(RG.wick,(c,b)=>{c.fillStyle='#4a2f17';c.fillRect(0,0,1,1);for(let y=0;y<8;y++)for(let x=0;x<33;x++){const u=(x+(y&1)*.5)/32,v=y/8+.0625;c.fillStyle=['#a9793f','#8d6130','#bb8d50'][floor(rg()*3)];c.beginPath();c.ellipse(u,v,.0145,.056,0,0,7);c.fill();b.fillStyle='#e8e8e8';b.beginPath();b.ellipse(u,v,.012,.045,0,0,7);b.fill()}});
  on(RG.badge,(c,b)=>{c.fillStyle='#94762f';c.beginPath();for(let i=0;i<32;i++){const r=i&1?.36:.49,a=i*PI/16;c.lineTo(.5+cos(a)*r,.5+sin(a)*r)}c.fill();circ(c,.5,.5,.27,'#8d6a22');circ(c,.5,.5,.2,'#a31f22');circ(c,.5,.5,.1,'#e0c878')});
  on(RG.shev,(c,b)=>{c.fillStyle='#8f1d22';c.beginPath();c.moveTo(.05,.95);c.lineTo(.95,.95);c.lineTo(.95,.4);c.quadraticCurveTo(.9,.12,.5,.03);c.quadraticCurveTo(.1,.12,.05,.4);c.fill();c.fillStyle='#1c2b52';c.beginPath();c.moveTo(.12,.88);c.lineTo(.88,.88);c.lineTo(.88,.42);c.quadraticCurveTo(.82,.18,.5,.1);c.quadraticCurveTo(.18,.18,.12,.42);c.fill();txt(c,'ДПС',.5,.62,.17,'#e8dfc0',undefined,.62);circ(c,.5,.38,.14,'#c9a545')});
  TEX=new THREE.CanvasTexture(A);TEX.premultiplyAlpha=true;TEX.anisotropy=8;BMP=new THREE.CanvasTexture(B);BMP.anisotropy=4}
// лицо: метры, X — дуга от носа влево по лицу (+x), Y — высота от основания головы
const FACES=[{b:'#3a2a1d',iris:'#5d7f92',bw:.0085,st:.30,red:.34,old:.35},{b:'#8f8a84',iris:'#5c86a8',bw:.0045,st:0,red:.42,old:1,lip:'150,72,66'},{b:'#7d6a58',iris:'#6c6236',bw:.0045,st:0,red:.36,old:.9,lip:'150,72,66'},
  {b:'#4a3320',iris:'#4f7a86',bw:.007,st:.5,red:.2,old:0},{b:'#4b4038',iris:'#51626c',bw:.009,st:.95,red:.42,old:.6},{b:'#9b958c',iris:'#58788c',bw:.0095,st:.2,red:.36,old:.85}];
function face(c,b,F,{ln,blob,circ}){const sh='74,30,18';
  blob(c,0,.16,.12,.05,'255,214,180',.10);for(const s of[-1,1]){blob(c,s*.047,.086,.034,.028,'168,56,50',F.red*.62);blob(c,s*.032,.127,.027,.019,sh,.42);blob(c,s*.018,.128,.012,.02,sh,.3);blob(c,s*.012,.077,.009,.007,sh,.5)}
  blob(c,0,.092,.021,.02,'172,54,48',F.red*.75);blob(c,0,.044,.034,.006,sh,.3);
  if(F.st){for(let i=0;i<1500;i++){const X=(rg()-.5)*.17,Y=.012+rg()*.085,f=abs(X)<.022&&Y>.066?0:sst(.1,.06,Y-abs(X)*.55);if(rg()<f*F.st){c.fillStyle='rgba(38,34,32,.5)';c.fillRect(X,Y,.0009,.0016)}}for(const s of[-1,0,1])blob(c,s*.045,.04,.045,.035,'60,54,52',.28*F.st)}
  // рот
  ln(c,`rgba(${F.lip||'146,72,60'},.75)`,.0085,-.021,.0555,0,.0515,.021,.0555);ln(c,'rgba(52,16,14,.9)',.0024,-.026,.058,0,.0525,.026,.058);ln(b,'#202020',.004,-.026,.058,0,.0525,.026,.058);
  for(const s of[-1,1]){const x=s*.032,y=.1255;
    // белок, радужка, зрачок, блик
    c.fillStyle='#d9cfc2';c.beginPath();c.moveTo(x-.0155,y-.0005);c.quadraticCurveTo(x-.002,y+.0125,x+.0155,y+.001);c.quadraticCurveTo(x,y-.0095,x-.0155,y-.0005);c.fill();c.save();c.clip();circ(c,x,y+.0008,.0066,'#1f2529');circ(c,x,y+.0008,.0056,F.iris);circ(c,x,y+.0008,.0029,'#07080a');circ(c,x+.0022,y+.003,.0013,'#ffffff');blob(c,x,y+.0075,.018,.0055,'30,14,10',.75);c.restore();
    ln(c,'rgba(34,16,12,.95)',.0026,x-.016,y-.0008,x-.001,y+.0128,x+.0165,y+.0005);ln(c,'rgba(120,56,44,.7)',.0013,x-.015,y-.001,x,y-.0098,x+.0155,y);ln(c,'rgba(100,44,32,.5)',.0016,x-.016,y+.005,x,y+.0165,x+.0175,y+.004);ln(b,'#303030',.003,x-.016,y+.005,x,y+.0165,x+.0175,y+.004);
    // бровь волосками
    for(let i=0;i<70;i++){const t=rg(),X=s*lerp(.011,.056,t),Y=.1475+.007*sin(t*2.6)-.003*t+(rg()-.5)*F.bw*(1.15-.6*t);ln(c,F.b,.0013,X,Y,X+s*.007,Y+.0025*(1-t*1.8))}blob(c,s*.032,.150,.027,F.bw,'40,26,16',F.bw>.006?.4:.15);
    // складки
    const o=F.old;ln(c,`rgba(104,42,30,${.12+.18*o})`,.0034,s*.0195,.086,s*.034,.077,s*.0385,.055);ln(b,`rgba(40,40,40,${.3+.5*o})`,.005,s*.0195,.086,s*.034,.077,s*.0385,.055);
    ln(c,`rgba(110,48,40,${.12+.2*o})`,.0024,s*.018,.116,s*.03,.107,s*.043,.113);
    if(o>.3)for(let i=0;i<4;i++){const p=[s*.052,.126-i*.003,s*.060,.127-i*.006,s*.069,.133-i*.010];ln(c,`rgba(110,50,36,${.20*o})`,.0015,...p);ln(b,'rgba(70,70,70,.5)',.003,...p)}}
  if(F.old>.3)for(let i=0;i<3;i++){const p=[-.045+i*.004,.172+i*.010,0,.176+i*.011,.046-i*.005,.171+i*.010];ln(c,`rgba(110,50,36,${.22*F.old})`,.002,...p);ln(b,'rgba(70,70,70,.6)',.005,...p)}
  for(let i=0;i<240;i++)blob(c,(rg()-.5)*.3,rg()*.24-.01,.004+rg()*.007,.004+rg()*.007,rg()<.55?'140,56,40':'250,214,180',.10)}

// ---------- общий материал
let MAT=null;
function material(){if(MAT)return MAT;const t0=performance.now();paint();const m=MAT=std({vertexColors:true,roughness:1,bumpMap:BMP,bumpScale:.011});m.name='sculpt';
  m.onBeforeCompile=s=>{s.uniforms.tA={value:TEX};s.vertexShader='attribute vec4 aK;varying vec4 vK;varying vec3 vO,vM;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvK=aK;vO=position-normal*max(aK.w,0.);vM=normal;');
    s.fragmentShader='uniform sampler2D tA;varying vec4 vK;varying vec3 vO,vM;\n'+GL+`
float tri(vec3 p,vec3 n,vec3 f){vec3 w=pow(abs(n),vec3(4.));w/=w.x+w.y+w.z;return vn(p.zy*f.zy)*w.x+vn(p.xz*f.xz+31.)*w.y+vn(p.xy*f.xy+57.)*w.z;}
`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec3 nO=normalize(vM);float fl=abs(vK.y),fur=smoothstep(.001,.004,fl),px=length(fwidth(vO));
  // прядь: частая поперёк, редкая вдоль роста шерсти
  vec3 pw=vO+(vec3(vn(vO.zy*23.),vn(vO.xz*21.+5.),vn(vO.xy*22.+9.))-.5)*.014;vec3 ff=vK.y>0.?vec3(430.,430.,40.):vec3(430.,40.,430.);
  float st=tri(pw,nO,ff),st2=tri(pw+3.,nO,ff*.37),far=smoothstep(.0008,.0035,px);
  if(vK.w>0.0002){float h=vK.w/max(fl,.001);if(mix(st*.72+st2*.28,.5,far*.55)<.28+.40*h)discard;}
  float fs=mix(st*.55+st2*.45,.5,far*.8);
  diffuseColor.rgb*=mix(1.,.45+1.1*fs,fur);
  // ткань: пятна, потёртость, нитка
  float cl=vK.z*(1.-fur),bl=tri(vO+7.,nO,vec3(13.)),th=mix(tri(vO,nO,vec3(420.)),.5,smoothstep(.0006,.0022,px));
  diffuseColor.rgb*=mix(1.,.72+.56*(bl*.65+th*.35),cl);
  vec4 at=texture2D(tA,vUv);if(at.a>.004){vec3 q=at.rgb/at.a;q=mix(q/12.92,pow((q+.055)/1.055,vec3(2.4)),step(.04045,q));float a=clamp(at.a,0.,1.)*clamp(1.+vK.w,0.,1.);float aoV=clamp(dot(vColor,vec3(1.))*4.,.55,1.);diffuseColor.rgb=mix(diffuseColor.rgb,q*mix(1.,.86+.28*th,.6)*mix(1.,aoV,.5),a);}`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(vK.x,.05,1.);')
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  {float H=(fs-.5)*fur*.0065+(th-.5)*cl*.0012+(tri(vO+2.,nO,vec3(46.))-.5)*cl*.0032;normal=perturbNormalArb(-vViewPosition,normal,vec2(dFdx(H),dFdy(H)),faceDirection);}`)
    .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=mix(1.,.35,max(fur,cl));')
    // пушок на просвет по краю
    .replace('#include <aomap_fragment>','#include <aomap_fragment>\n{float e=1.-abs(dot(normalize(vViewPosition),geometryNormal));reflectedLight.indirectDiffuse+=diffuseColor.rgb*e*e*e*(fur*.55+cl*.22);}')};
  m.customProgramCacheKey=()=>'sculpt1';spent+=performance.now()-t0;return m}
const G={},once=(k,f)=>G[k]||(G[k]=f());
const part=(g,par,x,y,z,mir)=>{const m=new THREE.Mesh(g,material());m.position.set(x,y,z);if(mir)m.scale.x=-1;m.castShadow=m.receiveShadow=true;par.add(m);return m};
const damp=(a,b,r,dt)=>a+(b-a)*(1-Math.exp(-r*dt));

// ================= СОБАКИ
const dogs=[
 {fur:.011,ear:0,tail:1,base:'#75492a',dark:'#4a2c18',light:'#a3845f',f(x,y,z,o,p){const n=wob(x*19,y*17,z*15)*.03,b=sst(.36,.30,y+n-.02*sst(0,.3,z)),k=sst(.47,.56,y+n);mixc(o,p.D,k*.7);mixc(o,p.L,b*.85)}},
 {fur:.008,ear:1,tail:0,base:'#17130f',dark:'#0b0a09',light:'#8d5426',f(x,y,z,o,p){const n=wob(x*21,y*19,z*17)*.02;mixc(o,p.L,sst(.19,.12,y+n));mixc(o,p.L,sst(.33,.36,z+n)*sst(.45,.37,y+n)*.8)}},
 {fur:.027,ear:0,tail:0,shag:1,base:'#6d665c',dark:'#38342f',light:'#a49b8b',f(x,y,z,o,p){const n=wob(x*17,y*15,z*13);mixc(o,p.D,sst(-.1,.7,n+(y-.45)*3)*.75);mixc(o,p.L,sst(.1,.8,-n+(.34-y)*2)*.6)}},
 {fur:.009,ear:1,tail:1,flop:1,base:'#8f8778',dark:'#2a1d14',light:'#a39b8d',f(x,y,z,o,p){const n=wob(x*11+3,y*10,z*10.5+1.2)+.35*wob(x*31,y*33,z*29);mixc(o,p.D,sst(.27,.36,n)*sst(.16,.22,y));mixc(o,p.G,sst(.24,.05,y)*.45)}}];
function mixc(o,c,t){o[0]+=(c[0]-o[0])*t;o[1]+=(c[1]-o[1])*t;o[2]+=(c[2]-o[2])*t}
const HP=[0,.555,.315]; // основание головы в мире (поза стоя)
function dogGeo(v){return once('dog'+v,()=>{const d=dogs[v],p={D:lin(d.dark),L:lin(d.light),G:lin('#6b5a45')},F=d.fur,sh=d.shag||0,sl=3;
  const fur=(ox,oy,oz,l,ex)=>mt(d.base,.92,l,0,(x,y,z,o)=>{d.f(x+ox,y+oy,z+oz,o,p);if(ex)ex(x,y,z,o);mixc(o,p.G,sst(.075,.0,y+oy)*.5)});
  const lump=sh?(x,y,z)=>.010*wob(x*46,y*26,z*46)+.006*wob(x*80,y*50,z*85):(x,y,z)=>.0022*wob(x*40,y*34,z*30);
  // туловище с шеей, начало в (0,.42,0)
  const B=fur(0,.42,0,F),s=shape();s.disp=lump;
  s.ell([0,-.015,.155],[.088,.128,.150],B,0,[.12,0,0]).ell([0,.012,.0],[.082,.098,.19],B,.07,[-.08,0,0]).ell([0,.022,-.185],[.078,.092,.105],B,.07).cap([0,.05,.20],[0,.135,.305],.078,.058,B,.07).cap([0,-.05,.235],[0,.08,.315],.06,.05,B,.05)
   .cap([0,.082,.12],[0,.076,-.15],.035,.04,B,.06).two('ell',[.062,.0,-.185],[.040,.10,.082],B,.05,[.15,0,0]).two('ell',[.062,.0,.165],[.036,.105,.068],B,.05,[-.12,0,0]).ell([0,-.045,-.02],[.05,.05,.12],B,.05);
  let body=mesh(s,[-.15,-.19,-.33,.15,.24,.40],[.0245,.0245,.029],{shells:2+sh});
  if(v===0||v===3){const c=mt(v?'#23406b':'#6e1c18',.6,0,.5),t=new THREE.TorusGeometry(1,.085,6,26).scale(.080,.098,.16).rotateX(-.68);t.computeVertexNormals();body=join([body,[dress(t,c),0,.088,.274],[dress(new THREE.CylinderGeometry(.014,.014,.003,12).rotateX(PI/2+.2),mt('#8f8450',.3)),0,.012,.352]])}
  // голова: начало — затылок
  const nose=mt('#0d0b0b',.32),skin=mt('#2a1a16',.7),fc=(x,y,z,o)=>{const n=wob(x*50,y*50,z*50)*.006;
    if(v===0){mixc(o,p.L,sst(.085,.125,z+n)*sst(.05,.02,y+n)*.9);mixc(o,p.D,sst(.15,.18,z)*.5)}if(v===1){mixc(o,lin('#17130f'),1);mixc(o,p.L,sst(.075,.10,z+n)*sst(.03,.012,y+n));mixc(o,p.L,sst(.013,.009,hypot(abs(x)-.024,y-.068,(z-.072)*.6)))}
    if(v===2){mixc(o,p.L,sst(.08,.13,z+n)*.75)}if(v===3){mixc(o,lin('#8f8778'),1);const e=sst(.030,.022,hypot(x-.036,y-.045,(z-.06)*.55)+n)+sst(-.2,.2,wob(x*30+1,y*20,z*22)-sst(.0,.07,z)*1.6);mixc(o,p.D,min(1,e))}};
  const HM=fur(HP[0],HP[1],HP[2],F*.75,fc),HS=fur(HP[0],HP[1],HP[2],.0032,fc),h=shape();if(sh)h.disp=(x,y,z)=>.004*wob(x*70,y*60,z*70)*sst(.17,.12,z);
  h.ell([0,.034,.038],[.056,.050,.064],HM,0).cap([0,-.01,-.03],[0,.02,.02],.052,.05,HM,.04).cap([0,.018,.085],[0,.010,.158],.034,.0215,HS,.035).two('ell',[.036,.012,.055],[.026,.030,.036],HM,.025).two('cap',[.017,.006,.13],[.012,.006,.166],.0155,.012,HS,.014)
   .two('ell',[.022,.060,.076],[.016,.010,.016],HM,.016).two('ell',[.0295,.0435,.094],[.0125,.0105,.012],skin,.004).cut().ell([0,.0235,.176],[.0145,.0115,.0115],nose,.004);
  if(sh)h.two('cap',[.014,.072,.070],[.040,.064,.080],.010,.008,HM,.014).two('cap',[.016,-.004,.15],[.022,-.020,.140],.011,.007,HM,.012);
  const hd=mesh(h,[-.082,-.075,-.095,.082,.10,.20],[x=>abs(x)<.045?.0088:.0155,.0098,z=>z>.07?.0088:.0165],{shells:1,ao:.02});
  const eye=mt('#1d0f07',.07,0,0,(x,y,z,o)=>{if(z<.0050)mixc(o,z<.0025?lin('#0b0806'):lin('#4a2810'),1)}),eg=dress(new THREE.SphereGeometry(.0098,10,8).rotateX(PI/2),eye);
  const head=join([hd,...[1,-1].map(s=>[eg,s*.0285,.0425,.0885,0,s*.35,0])]);
  // челюсть с языком: ось у щёк; второй вариант — язык наружу
  const jaw=k=>{const j=shape(),J=fur(HP[0],HP[1]-.01,HP[2]+.05,.003,(x,y,z,o)=>{fc(x,y-.012,z+.05,o);mixc(o,lin('#3a1a18'),sst(-.002,.004,y)*.9)}),tn=mt('#b0525a',.38);j.cap([0,-.014,0],[0,-.013,.098],.0185,.0125,J,0);
    if(sh)j.cap([0,-.020,.030],[0,-.030,.094],.018,.020,fur(0,.5,.4,F*.6),.014);
    if(k)j.ell([0,.001,.075],[.013,.006,.045],tn,.004).ell([.007,-.014,.120],[.0145,.026,.0068],tn,.012,[.25,0,.15]).ell([.010,-.036,.124],[.0145,.022,.0065],tn,.012,[-.1,0,.1]);else j.ell([0,.001,.055],[.0115,.0055,.048],tn,.004);
    return mesh(j,[-.036,-.075,-.035,.04,.02,.15],[.0075,.007,.009],{ao:.012})};
  // уши парой: стоячие с надломом или висячие
  const E=fur(0,.61,.33,.0045,(x,y,z,o)=>{if(v!==3)mixc(o,p.D,.55);else mixc(o,p.D,.9);if(v===1)mixc(o,lin('#17130f'),.8)}),IN=mt('#7a4a3c',.8),e=shape();
  if(d.ear===1&&!d.flop)e.two('cap',[.036,.0,0],[.050,.066,-.004],.0195,.005,E,0).two('ell',[.043,.026,.017],[.011,.026,.009],IN,.005,[-.05,0,-.2]).cut();
  else if(d.flop||sh)e.two('cap',[.044,.0,0],[.068,-.004,.004],.012,.013,E,0).two('ell',[.074,-.034,.010],[.0085,.040,.023],E,.012,[0,0,.18]);
  else e.two('cap',[.036,.0,0],[.050,.040,.0],.019,.013,E,0).two('ell',[.055,.040,.020],[.017,.0085,.026],E,.010,[.55,.35,0]);
  const ears=mesh(e,[-.105,-.088,-.045,.105,.085,.06],[.0085,.0085,.0082],{shells:1,ao:.02});
  // хвост от крупа
  const W=fur(0,.5,-.27,F*1.6,(x,y,z,o)=>{if(v===0)mixc(o,p.L,sst(.02,-.04,y-abs(z+.05)*.2)*.0+sst(.055,.02,hypot(y-.10,z+.03))*.7);if(v===3)mixc(o,lin('#8f8778'),sst(.05,.1,y))}),t=shape();t.disp=lump;let q=null;
  if(d.tail){const N=9,c=[0,.095,-.035],R=.062;for(let i=0;i<=N;i++){const a=-2.0+i/N*4.4,n=[i*.0035,c[1]+R*sin(a)*(1-.03*i),c[2]-R*cos(a)*(1-.03*i)];if(!i)t.cap([0,0,.03],n,.030,.026,W,0);else t.cap(q,n,lerp(.026,.02,i/N),lerp(.026,.018,i/N),W,.012);q=n}}
  else t.cap([0,0,.03],[0,.01,-.06],.030,.024,W,0).cap([0,.01,-.06],[0,-.02,-.16],.024+sh*.008,.022+sh*.01,W,.02).cap([0,-.02,-.16],[0,.005,-.25],.022+sh*.01,.008,W,.02);
  const tail=mesh(t,[-.06,-.09,-.29,.09,.21,.07],.0185,{shells:2});
  // лапы: перед — плечо и предплечье, зад — бедро и голень со скакательным суставом
  const leg=(oy,oz)=>fur(.08,oy,oz,F*.7),low=(oy,oz)=>fur(.08,oy,oz,F*.42),toe=(s,x,y,z,M)=>{s.ell([x,y,z],[.0235,.0165,.031],M,.018);for(const i of[-1.5,-.5,.5,1.5])s.cap([x+i*.0105,y-.003,z+.014],[x+i*.0115,y-.005,z+.029],.0085,.0075,M,.004);for(const i of[-1.5,-.5,.5,1.5])s.cap([x+i*.0115,y-.006,z+.036],[x+i*.0115,y-.010,z+.041],.0035,.002,nose,.002)};
  const fu=shape();fu.ell([0,-.035,.01],[.031,.080,.050],leg(.40,.19),0,[-.2,0,0]).cap([0,-.05,0],[0,-.165,-.022],.036,.0255,leg(.40,.19),.03);
  const fl=shape(),fm=low(.235,.17);fl.cap([0,0,0],[0,-.125,.012],.0255+sh*.005,.0165+sh*.006,fm,0).cap([0,-.125,.012],[0,-.200,.016],.0165+sh*.005,.0165+sh*.004,fm,.012);toe(fl,0,-.217,.03,fm);
  const hu=shape();hu.ell([0,-.04,.012],[.036,.102,.066],leg(.43,-.19),0,[-.35,0,0]).cap([0,-.06,.02],[0,-.17,.052],.044,.030,leg(.43,-.19),.03);
  const hl=shape(),hm=low(.26,-.14);hl.cap([0,0,0],[0,-.115,-.098],.030,.017+sh*.005,hm,0).cap([0,-.115,-.098],[0,-.225,-.082],.0165+sh*.004,.0155+sh*.004,hm,.012);toe(hl,0,-.243,-.066,hm);if(sh)for(const s of[fu,fl,hu,hl])s.disp=(x,y,z)=>.005*wob(x*60,y*34,z*60);
  const lh=[.0135,y=>y<-.19?.0098:.021,.0135];
  return{body,head,jaw:jaw(0),jawT:jaw(1),ears,tail,fu:mesh(fu,[-.06,-.23,-.075,.06,.075,.085],.0205,{shells:2}),fl:mesh(fl,[-.05,-.25,-.045,.05,.045,.09],lh,{shells:1,ao:.02}),hu:mesh(hu,[-.07,-.23,-.085,.07,.09,.12],.0215,{shells:2}),hl:mesh(hl,[-.05,-.275,-.14,.05,.045,.05],lh,{shells:1,ao:.02}),ear:d.ear===1&&!d.flop?[.066,.02]:d.flop||sh?[.066,.018]:[.066,.018]}})}
function dog(v=0){v=((v|0)%4+4)%4;const g=dogGeo(v),R=new THREE.Group(),b=part(g.body,R,0,.42,0),h=part(g.head,b,HP[0],HP[1]-.42,HP[2]),j=part(g.jaw,h,0,-.01,.05),e=part(g.ears,h,0,g.ear[0],g.ear[1]),t=part(g.tail,b,0,.075,-.265);
  const L=[];for(const f of[1,0])for(const s of[1,-1]){const u=part(f?g.fu:g.hu,b,s*(f?.064:.066),f?-.02:.01,f?.17:-.20,s<0),l=part(f?g.fl:g.hl,u,0,f?-.165:-.17,f?-.022:.052);L.push([u,l,f,s])}
  const P=new Float32Array(16),Tg=new Float32Array(16);let cyc=v*.37,T=v*1.7,tm=0,mode='',first=1; // P: 0-7 суставы, 8 тангаж, 9 y, 10 z, 11 голова x, 12 голова y, 13 пасть, 14 уши, 15 хвост
  R.userData.kind='dog';R.userData.update=(dt,st)=>{dt=min(dt||0,.1);const m=st&&st.mode||'stand',sp=st&&st.speed!==undefined?st.speed:m==='run'?9:m==='trot'?2.6:0;if(m!==mode){mode=m;tm=0}tm+=dt;T+=dt;const G2=Tg;G2.fill(0);let rate=12,tw=sin(T*7)*.35,roll=0;
    const br=sin(T*2.6)*.012;
    if(m==='run'){cyc+=dt*clamp(sp/2.4,2.1,4.3);const w=cyc*2*PI,A=clamp(.62+sp*.03,.6,.92);for(let i=0;i<4;i++){const f=L[i][2],p=w+(f?0:PI*.92)+(L[i][3]>0?.35:-.25);G2[i*2]=-sin(p)*A+(f?-.05:-.12);const k=max(0,cos(p));G2[i*2+1]=f?k*1.45:k*1.15-.32*max(0,-cos(p))+.05}
      G2[8]=.17*sin(w-.5);G2[9]=.035*sin(w+1.2)+.0;G2[11]=-.24*sin(w-.7)+.12;G2[13]=.28+.08*sin(w);G2[14]=-.75+.3*sin(w*1+1)+.12*sin(T*31);G2[15]=-.25+.25*sin(w+1);tw=.15*sin(w*.5);rate=40}
    else if(m==='trot'){cyc+=dt*clamp(sp/1.15,1.2,3);const w=cyc*2*PI;for(let i=0;i<4;i++){const f=L[i][2],p=w+((i===0||i===3)?0:PI);G2[i*2]=-sin(p)*.42;G2[i*2+1]=max(0,cos(p))*(f?.95:.6)}G2[9]=.012*cos(w*2);G2[8]=.02*sin(w*2);G2[11]=.05*sin(w*2+1);G2[13]=.18;G2[14]=.12*sin(w*2);roll=.03*sin(w);rate=30}
    else if(m==='leap'){const p=clamp(st.t!==undefined?st.t:tm/.7,0,1);G2[8]=lerp(-.62,.42,p);G2[9]=.03;for(let i=0;i<4;i++){const f=L[i][2];G2[i*2]=f?lerp(-1.25,-.75,p):lerp(.95,-.2,p);G2[i*2+1]=f?lerp(.9,.1,sst(0,.5,p)):lerp(-.35,.7,p)}G2[11]=lerp(.2,-.35,p);G2[13]=.35;G2[14]=-.7;G2[15]=.35;rate=22}
    else if(m==='sit'){G2[8]=-.80;G2[9]=-.215;G2[10]=.03;for(let i=0;i<4;i++){const f=L[i][2];G2[i*2]=f?.70:-.58;G2[i*2+1]=f?.12:1.45}const w=clamp(sp/14,0,1.4);G2[11]=.72+.05*sin(T*1.3)+br;G2[12]=.35*sin(T*.45)*sin(T*.21);G2[13]=.30+.05*sin(T*11);G2[14]=-(.15+.55*w)+(.03+.22*w)*sin(T*(13+9*w))+.07*w*sin(T*41);G2[15]=-.5;tw=.5*sin(T*5);rate=8}
    else{if(m==='bark'){const p=T*2.3%1,k=p<.32?sin(p/.32*PI):0;G2[13]=.75*k;G2[11]=-.18-.22*k;G2[8]=-.05*k;G2[10]=.018*k;G2[0]=G2[2]=.05*k-.10;G2[14]=.22*k;G2[15]=.55;tw=.16*sin(T*13);rate=30}else{G2[11]=.04*sin(T*.8)+br;G2[12]=.4*sin(T*.5)*sin(T*.23+1);G2[13]=.10+.05*sin(T*9);G2[14]=.05*sin(T*1.7)+(T%4.1<.12?-.3:0)}G2[1]+=.03;G2[3]+=.03;G2[9]+=br*.3}
    if(first){P.set(G2);first=0}else for(let i=0;i<16;i++)P[i]=damp(P[i],G2[i],rate,dt);
    for(let i=0;i<4;i++){L[i][0].rotation.x=P[i*2];L[i][1].rotation.x=P[i*2+1]}
    b.rotation.x=P[8];b.rotation.z=roll;b.position.y=.42+P[9]+br*.15;b.position.z=P[10];h.rotation.x=P[11];h.rotation.y=P[12];j.rotation.x=P[13];const gt=m==='sit'||m==='run'?g.jawT:g.jaw;if(j.geometry!==gt)j.geometry=gt;e.rotation.x=P[14];t.rotation.x=P[15];t.rotation.y=tw};
  R.userData.update(0,{mode:'stand'});return R}

// ================= ЛЮДИ
// Кости: 0-3 левая рука (вперёд/назад, скрутка, вбок, локоть), 4-7 правая, 8-10 левая нога (бедро, вбок, колено), 11-13 правая, 14-16 корпус, 17-19 голова, 20 подъём
const SK='#9c7868',PV=.93;
const skin=h=>mt(h||SK,.62,0,0,(x,y,z,o)=>{const n=1+.09*wob(x*70,y*60,z*70);o[0]*=n;o[1]*=n*.99;o[2]*=n*.98});
const cloth=(h,r=.92,q=1,g=0)=>{const d=lin('#57483a');return mt(h,r,0,q,(x,y,z,o)=>{const n=1+.13*wob(x*13,y*11,z*12);o[0]*=n;o[1]*=n;o[2]*=n;if(g)mixc(o,d,sst(g,g-.16,y+.02*wob(x*40,3,z*40))*.55)})};
const fold=(a,f)=>(x,y,z)=>a*wob(x*f,y*f*1.7+x*f*.5,z*f);
const FUV=i=>({R:RG.f[i],f:(x,y,z,o)=>{o[0]=Math.atan2(x,z+.02)*.1;o[1]=y}});
const TUV=R=>({R,f:(x,y,z,o)=>{let a=Math.atan2(x/TA,z/TB);if(a<-PI/2)a+=2*PI;o[0]=a*TA;o[1]=y}});
// голова: f — номер лица, more(s,K) добавляет усы, волосы, шапку
function headGeo(key,f,sk,more,o={}){return once('h'+key,()=>{const s=shape(),K=skin(sk),w=o.w||1;
  s.ell([0,.152,-.008],[.075,.097,.094],K,0).ell([0,.088,.022],[.062*w,.072,.070],K,.04).two('ell',[.040*w,.052,.018],[.026,.030,.045],K,.03).ell([0,.026,.068],[.027,.019,.021],K,.028).two('ell',[.040*w,.092,.064],[.023*w,.021,.021],K,.022)
   .cap([-.034,.1465,.082],[.034,.1465,.082],.0115,.0115,K,.022).two('ell',[.032,.126,.093],[.0175,.0115,.013],null,.012).cut().two('ell',[.032,.1255,.0735],[.0145,.0125,.0125],K,.006)
   .cap([0,.138,.092],[0,.098,.111],.0085,(o.nose||.0135),K,.012).two('ell',[.0125,.090,.101],[.0085,.0075,.010],K,.008).cap([-.017,.0575,.0905],[.017,.0575,.0905],.0085,.0085,K,.012).cap([-.013,.0475,.0885],[.013,.0475,.0885],.008,.008,K,.008)
   .two('ell',[.077,.115,-.004],[.0095,.030,.018],K,.008,[-.15,.35,0]).cap([0,-.05,-.012],[0,.07,-.008],.054*(o.neck||1),.054,K,.03);
  if(more)more(s,K);if(o.disp)s.disp=o.disp;const g=mesh(s,o.b||[-.125,-.075,-.135,.125,.275,.145],[x=>abs(x)<.055?.0088:.0165,y=>y>.035&&y<.16?.0088:.0155,z=>z>.055?.0088:.019],{uv:FUV(f),ao:.018});return o.add?join([g,...o.add()]):g})}
const strand=h=>np(mt(h,.8,-.004,0,(x,y,z,o)=>{const n=1+.25*wob(x*160,y*60,z*130);o[0]*=n;o[1]*=n;o[2]*=n}));
// рукава и кисти. pose: 'rel' расслаблена, 'fist' кулак, 'thumb' большой палец вверх
const upper=(key,m,r=.060)=>once('u'+key,()=>{const s=shape();s.disp=fold(.0042,42);s.ell([-.004,-.012,0],[r+.004,r+.012,r+.006],m,0).cap([0,-.03,0],[0,-.285,-.004],r,r*.84,m,.03);return mesh(s,[-.095,-.36,-.09,.09,.09,.09],.0245)});
const fore=(key,m,pose,sk,o={})=>once('a'+key+pose,()=>{const s=shape(),K=o.glove||skin(sk),r=o.r||.050;s.disp=(x,y,z)=>y>-.23?.0036*wob(x*44,y*75,z*44):0;
  s.cap([0,0,0],[0,-.225,.004],r,r*.80,m,0).ring([0,-.232,.004],r*.66,r*.70,.0095,o.cuff||m,.006).cap([0,-.20,.004],[0,-.27,.004],.024,.026,K,0);
  s.box([0,-.298,.006],[.0155,.044,.040],.014,K,.018);
  const Z=[-.026,-.009,.009,.026];
  if(pose==='rel')Z.forEach((z,i)=>{const l=[.062,.075,.08,.07][i];s.cap([0,-.335,z*.98+.006],[-.010,-.335-l*.55,z+.006],.0098,.0092,K,.005).cap([-.010,-.335-l*.55,z+.006],[-.026,-.335-l,z*.92+.006],.0092,.0078,K,.004)});
  else Z.forEach(z=>s.cap([0,-.333,z+.006],[-.036,-.345,z+.006],.0112,.0108,K,.005).cap([-.036,-.345,z+.006],[-.044,-.312,z+.006],.0108,.010,K,.004));
  if(pose==='rel')s.cap([-.004,-.272,.036],[-.016,-.312,.060],.0128,.0108,K,.012).cap([-.016,-.312,.060],[-.022,-.345,.062],.0108,.009,K,.004);
  else if(pose==='thumb')s.cap([-.006,-.285,.036],[-.012,-.300,.066],.0130,.0112,K,.012).cap([-.012,-.300,.066],[-.010,-.296,.102],.0112,.0092,K,.004);
  else s.cap([-.006,-.280,.036],[-.030,-.302,.052],.0130,.0112,K,.012).cap([-.030,-.302,.052],[-.050,-.318,.034],.0112,.0095,K,.004);
  const g=mesh(s,[-.075,-.435,-.075,.07,.07,.12],[.0138,y=>y<-.245?.0112:.024,.0112],{ao:.02});return g});
const thigh=(key,m,r=.088)=>once('t'+key,()=>{const s=shape();s.disp=fold(.0048,32);s.cap([0,.0,0],[-.004,-.43,.006],r,r*.70,m,0).ell([0,-.02,-.02],[r,.10,r*1.05],m,.05);return mesh(s,[-.12,-.52,-.13,.12,.12,.12],.028)});
// голень: kind 'shoe' — брюки и ботинок, 'boot' — сапог до колена, 'felt' — валенок
const shin=(key,m,kind,bm)=>once('s'+key,()=>{const s=shape();const b=bm,sole=mt('#1b1916',.9);
  if(kind==='felt')s.cap([0,.05,0],[0,-.32,0],.060,.055,b,0).ell([0,-.375,.04],[.053,.050,.105],b,.05).ell([0,-.372,-.01],[.05,.055,.055],b,.04).box([0,-.408,.035],[.052,.012,.115],.011,mt('#26211d',.6),.008);
  else{const w=kind==='boot';s.cap([0,0,0],[0,-.35,-.006],.0625,w?.052:.054,m,0);if(w)s.cap([0,-.10,-.002],[0,-.36,-.004],.060,.047,b,.006).ring([0,-.09,-.002],.058,.060,.0075,b,.006);
    s.ell([0,-.395,-.012],[.040,.042,.050],b,.03).ell([0,-.408,.062],[.044,.032,.088],b,.045).box([0,-.434,.040],[.046,.011,.112],.010,sole,.006).box([0,-.436,-.036],[.040,.014,.034],.008,sole,.004);
    if(!w)s.ring([0,-.355,-.002],.050,.056,.013,m,.012)}
  s.disp=(x,y,z)=>y>-.35?.0045*wob(x*36,y*62,z*36):0;return mesh(s,[-.09,-.475,-.10,.09,.09,.18],[.0195,y=>y<-.35?.0135:.028,.0205],{ao:.03})});
// корпус, начало у таза
function torso(key,R,f,o={}){return once('b'+key,()=>{const s=shape();f(s);return(o.post||(g=>g))(mesh(s,o.b||[-.27,-.19,-.24,.27,.66,.27],o.h||.0265,{uv:R?TUV(R):null,ao:.045}))})}
function rig(c){const R=new THREE.Group(),y0=c.y0||PV,b=part(c.torso,R,0,y0,0),h=part(c.head,b,0,.575,.012),A=[],Lg=[],sx=c.sx||.186,sy=c.sy||.468;
  for(const s of[1,-1]){const u=part(c.up,b,s*sx,sy,-.008,s<0),f=part(c.hand[s>0?0:1],u,0,-.28,-.004);u.rotation.order='ZXY';A.push(u,f)}
  if(c.th)for(const s of[1,-1]){const u=part(c.th,R,s*.092,y0-.015,0,s<0),l=part(c.sh,u,-.004,-.43,.006);Lg.push(u,l)}
  h.scale.setScalar(1.06);const J={R,b,h,A,Lg,y0,P:new Float32Array(21),G:new Float32Array(21),T:0,tm:0,mode:'',first:1,rate:10};
  J.arm=(i,x,y,z,e)=>{const g=J.G,k=i*4;g[k]=x;g[k+1]=y;g[k+2]=z;g[k+3]=e};
  J.begin=(dt,m)=>{if(m!==J.mode){J.mode=m;J.tm=0}J.tm+=dt;J.T+=dt;J.G.fill(0);J.rate=10};
  J.end=dt=>{const P=J.P,G2=J.G;if(J.first){P.set(G2);J.first=0}else for(let i=0;i<21;i++)P[i]=damp(P[i],G2[i],J.rate,dt);
    for(let i=0;i<2;i++){const s=i?-1:1,u=A[i*2];u.rotation.set(P[i*4],P[i*4+1]*s,P[i*4+2]*s);A[i*2+1].rotation.x=P[i*4+3];if(Lg.length){Lg[i*2].rotation.set(P[8+i*3],0,P[9+i*3]*s);Lg[i*2+1].rotation.x=P[10+i*3]}}
    b.rotation.set(P[14],P[15],P[16]);h.rotation.set(P[17],P[18],P[19]);b.position.y=y0+P[20];if(Lg.length)Lg[0].position.y=Lg[2].position.y=y0-.015+P[20]};
  return J}
// спокойная стойка: дыхание, переступание, взгляд
function idle(J,k=1){const T=J.T,g=J.G,b=sin(T*1.7);J.arm(0,.04+.015*b,0,.13,-.22);J.arm(1,.03-.012*b,0,.13,-.25);g[8]=-.02;g[9]=.05;g[10]=.04;g[11]=.0;g[12]=.05;g[13]=.02;g[14]=.012*b;g[16]=.018*sin(T*.6);g[17]=.02*sin(T*.9);g[18]=k*.35*sin(T*.37)*sin(T*.19+1);g[20]=.002*b}
const blab=(J,g)=>{const T=J.T;g[17]+=.05*sin(T*7.3)*(.5+.5*sin(T*1.3))+.03;g[19]+=.05*sin(T*1.9);g[18]+=.12*sin(T*1.1)};

// --- инспектор
function capGeo(){return once('cap',()=>{const N=mt('#141d33',.85,0,.7),L=mt('#3f7fae',.8,0,.6),W=mt('#97a9b5',.7),K=mt('#0a0b0d',.22),D=mt('#0b0f1a',.95);
  const bend=p=>{const f=p.z>0?p.z/.12:0;p.z*=1.17;const u=sst(.05,.12,p.y);p.y+=u*(.030*f*f-.006);p.z+=u*.010};
  const cr=lathe([[.0825,.0,L],[.0840,.030,L],[.0845,.0335,W],[.0850,.0365,N],[.0850,.0365,N],[.098,.055,N],[.120,.075,N],[.1285,.083,W],[.1300,.0865,N],[.1285,.0905,N],[.115,.0945,N],[.060,.0915,N],[.0,.090,N]],30,bend);
  const under=lathe([[.0,.0,D],[.0825,.0,D]],30,p=>{p.z*=1.17;p.y+=.012});
  // козырёк: верх, край, низ
  const P=[],n=16,q=3,vz=(i,j,b)=>{const a=lerp(-1.18,1.18,i/n),t=j/q,e=cos(a*1.27)*.052*t,r=.0835+e;return[sin(a)*r,.006-.030*t*t*1.0-e*.35-(b?.004:0)+.004*(1-t),cos(a)*r*1.17]};const pos=[],ix=[];
  for(const b of[0,1])for(let i=0;i<=n;i++)for(let j=0;j<=q;j++)pos.push(...vz(i,j,b));const at=(b,i,j)=>b*(n+1)*(q+1)+i*(q+1)+j;for(let i=0;i<n;i++){for(let j=0;j<q;j++){ix.push(at(0,i,j),at(0,i,j+1),at(0,i+1,j+1),at(0,i,j),at(0,i+1,j+1),at(0,i+1,j));ix.push(at(1,i,j),at(1,i+1,j+1),at(1,i,j+1),at(1,i,j),at(1,i+1,j),at(1,i+1,j+1))}ix.push(at(0,i,q),at(1,i,q),at(1,i+1,q),at(0,i,q),at(1,i+1,q),at(0,i+1,q))}
  const vg=new THREE.BufferGeometry();vg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));vg.setIndex(ix);vg.computeVertexNormals();
  const bd=dress(new THREE.SphereGeometry(.0165,12,6,0,2*PI,0,PI/2).scale(1,.35,1).rotateX(PI/2),mt('#8f7230',.45));const pu=bd.attributes.uv,pp=bd.attributes.position;for(let i=0;i<pu.count;i++)pu.setXY(i,(RG.badge.x+62+pp.getX(i)/.0165*60)/AT,1-(RG.badge.y+62-pp.getY(i)/.0165*60)/AT);
  const cord=lathe([[.0,-.0018],[.0032,0,mt('#b59a4c',.5)],[0,.0018]].map(e=>[e[0],e[1],mt('#b59a4c',.5)]),3);
  const cords=[];for(let i=0;i<=16;i++){const a=lerp(-1.2,1.2,i/16);cords.push([cord,sin(a)*.0862,.009,cos(a)*.0862*1.17])}
  return join([cr,under,dress(vg,K),[bd,0,.054,.1165,-.35,0,0],...cords])})}
const baton=()=>once('baton',()=>{const w=mt('#c9c8c0',.42),k=mt('#101113',.45),pr=[[0,-.075,k],[.010,-.075,k],[.0165,-.068,k],[.0135,-.055,k],[.0135,.050,k],[.0185,.056,k],[.0185,.064,k],[.0160,.066,w]];for(let i=0;i<6;i++){const y=.066+i*.062,m=i&1?k:w;pr.push([.0160,y,m],[.0160,y+.062,m])}pr.push([.0160,.438,k],[.0130,.446,k],[0,.449,k]);
  const st=lathe([[.0335,-.0022,k],[.0355,0,k],[.0335,.0022,k],[.0315,0,k],[.0335,-.0022,k]],14);return join([[lathe(pr,14),0,0,0,PI/2,0,0],[st,0,-.034,-.072,0,0,PI/2]])});
function cop(){const N=cloth('#18223a',.88,.9),TR=cloth('#161f35',.9,.9,-.32),BT=mt('#0d0d0f',.33,0,.15);
  const to=torso('cop',RG.vest,s=>{const S2=cloth('#18223a');s.disp=(x,y,z)=>{const a=abs(x),v=sst(.0,.022,y)*sst(.552,.535,y)*sst(.205,.180,a);return .0035*wob(x*27,y*40,z*27)-.0115*v};
    s.ell([0,.005,-.004],[.162,.115,.126],TR,0).box([0,.005,.0],[.165,.075,.128],.07,S2,.03).ell([0,.145,.040],[.170,.165,.150],S2,.08).ell([0,.35,.0],[.176,.170,.127],S2,.09).cap([-.150,.470,-.008],[.150,.470,-.008],.058,.058,S2,.05).two('cap',[.02,.545,-.012],[.13,.490,-.010],.045,.045,S2,.04)
     .ring([0,.560,.006],.060,.062,.0155,S2,.010,[.18,0,0]).cap([0,.52,.0],[0,.62,.008],.054,.054,np(skin('#97705e')),.0).ell([0,.545,.055],[.016,.020,.014],mt('#0f1626',.6),.004)});
  const hd=headGeo('cop',0,'#97705e',(s,K)=>{const M=strand('#4a3320'),H=strand('#3a2c20');s.two('cap',[.003,.0715,.103],[.030,.0635,.0895],.0118,.0095,M,.005).two('cap',[.030,.0635,.0895],[.046,.0505,.0735],.0095,.0045,M,.006)
     .ell([0,.160,-.022],[.0785,.080,.092],H,.004).ell([0,.036,.045],[.048,.026,.042],K,.03)},{w:1.13,nose:.0155,neck:1.12});
  const J=rig({torso:to,head:hd,up:once('copu',()=>{const g=upper('cop0',N,.063),q=new THREE.PlaneGeometry(.07,.08,4,4),p=q.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,-x*x*8)}q.computeVertexNormals();return join([g,[dress(q,mt('#18223a'),RG.shev),.0655,-.125,0,0,PI/2,0]])}),hand:[fore('cop',N,'fist','#97705e'),fore('cop',N,'fist','#97705e')],th:thigh('cop',cloth('#161f35',.9,.9),.094),sh:shin('cop',TR,'shoe',BT),sx:.194,sy:.462});
  const cp=part(capGeo(),J.h,0,.186,.0),bt=part(baton(),J.A[3],-.026,-.322,.006),hands=[fore('cop',N,'rel','#97705e'),J.A[1].geometry],u=J.R.userData;cp.rotation.x=.05;let fly=0,vy=0,vx=0,vz=0;u.kind='cop';u.hit=false;
  const put=()=>{J.h.add(cp);cp.position.set(0,.186,0);cp.rotation.set(.05,0,0);cp.scale.set(1,1,1);fly=0};
  // hit: касание машины — один кадр userData.hit=true, раз в 1.15 с; рука бьёт вперёд на высоте ~1 м
  u.update=(dt,st)=>{dt=min(dt||0,.1);const m=st&&st.mode||'stand',was=J.mode;J.begin(dt,m);if(was!==m&&fly&&m!=='angry')put();const t=st&&st.t!==undefined?st.t:J.tm,T=J.T,g=J.G;idle(J);let bx=0,open=1;u.hit=false;J.arm(1,-.12,0,.16,-.95);bx=.55;
    if(m==='wave'){J.arm(1,-.18+.06*sin(t*7),1.35,1.38+.05*sin(t*7),-1.42);bx=-t*8.5;J.arm(0,-1.15+.08*sin(t*3.5),0,.22,-.55);g[14]=-.03;g[16]=-.05+.02*sin(t*7);g[18]=0;g[17]=.02;J.rate=14}
    else if(m==='point'){J.arm(1,-1.05,-.35,.62,-.18);bx=1.35;J.arm(0,.12,-.5,.42,-1.35);g[18]=-.25;g[15]=-.12}
    else if(m==='talk'){const a=sin(T*2.3),b=sin(T*3.1+1);J.arm(0,-.45-.18*a,-.35,.18,-1.25-.25*b);J.arm(1,-.05,0,.2,-.5);bx=.2;blab(J,g);g[14]=.03}
    else if(m==='salute'){J.arm(0,-.62,1.05,1.02,-2.28);J.arm(1,.0,0,.1,-.12);bx=.1;g[14]=-.045;g[18]=0;g[17]=-.03}
    else if(m==='hit'){const p=t/1.15%1,q=p<.45?sst(0,.45,p):p<.56?1-sst(.45,.56,p):0;J.arm(1,lerp(-.80,-1.9,q),0,.10,lerp(-.42,-1.55,q));bx=lerp(1.25,.15,q);g[14]=lerp(.16,-.06,q);g[17]=.12;J.arm(0,.1,-.5,.42,-1.35);J.rate=34;const op=(t-dt)/1.15%1;u.hit=dt>0&&((op<.56&&p>=.56)||(op>p&&p>=.56))}
    else if(m==='run'){const w=t*10.5;for(let i=0;i<2;i++){const s=sin(w+i*PI),c=cos(w+i*PI);J.arm(i,s*.85-.1,0,.16,-1.5);g[8+i*3]=-s*.0-(sin(w+i*PI+PI))*.80-.15;g[10+i*3]=.35+.95*max(0,cos(w+i*PI+PI))}bx=.9;g[14]=.16;g[15]=.12*sin(w);g[17]=-.10;g[18]=0;g[20]=.03*abs(cos(w))-.03;J.rate=30}
    else if(m==='angry'){open=0;const p=t;if(p<.38){J.arm(0,-1.2,.9,.55,-2.15);g[17]=.1}else if(p<.62){J.arm(0,-.35,0,.35,-.2);g[14]=.22;g[17]=.22;J.rate=22;if(!fly){J.R.updateWorldMatrix(true,true);J.R.attach(cp);fly=1;vx=.55;vy=1.1;vz=1.5}}else{const f=sin(t*15);J.arm(0,-1.45+.22*f,0,-.25,-1.35-.18*f);J.arm(1,-.25+.12*f,0,.45,-.75);bx=.6+.3*f;g[14]=.10+.02*f;g[17]=.04*f;g[18]=.12*sin(t*3);g[20]=.012*abs(sin(t*7.5));J.rate=22}
      if(p>=.62&&!fly){J.R.updateWorldMatrix(true,true);J.R.attach(cp);fly=1;vx=.55;vy=.6;vz=1.5}
      if(fly===1){vy-=9.8*dt;cp.position.x+=vx*dt;cp.position.y+=vy*dt;cp.position.z+=vz*dt;cp.rotation.x+=5.2*dt;cp.rotation.z+=2*dt;if(cp.position.y<.10&&vy<0){if(vy<-1.6){vy*=-.32;vx*=.5;vz*=.5;cp.position.y=.10}else{fly=2;cp.position.y=.095}}}if(fly===2){cp.rotation.x=damp(cp.rotation.x,2*PI*Math.round((cp.rotation.x-PI)/2/PI)+PI,14,dt);cp.rotation.z=damp(cp.rotation.z,.10,14,dt)}}
    if(J.A[1].geometry!==hands[open?0:1])J.A[1].geometry=hands[open?0:1];J.end(dt);if(m==='wave')bt.rotation.x=bx%(2*PI);else bt.rotation.x=dt?damp(bt.rotation.x,bx,J.rate,dt):bx};
  u.update(0,{mode:'stand'});return J.R}

// --- бабушка
const BB=[{coat:'#4e2b33',skirt:'#2c2a33',scarf:0,face:1,sit:1},{coat:'#2f4238',skirt:'#3a2b2b',scarf:1,face:2,sit:0},{coat:'#39435c',skirt:'#40342c',scarf:2,face:1,sit:1}];
function babushka(v=0){v=((v|0)%3+3)%3;const c=BB[v],C=cloth(c.coat,.93,.9),SKR=np(cloth(c.skirt,.95,1)),fl=mt('#5b5650',.97,.004,1,(x,y,z,o)=>{const n=1+.2*wob(x*30,y*24,z*30);o[0]*=n;o[1]*=n;o[2]*=n;mixc(o,lin('#3f3222'),sst(-.30,-.40,y)*.6)});
  const to=sit=>torso('bab'+v+sit,RG.coat,s=>{s.disp=(x,y,z)=>.0045*wob(x*24,y*20,z*24)+(y<.0?.006*sin(Math.atan2(x,z)*13+y*9)*sst(.0,-.12,y):0);
    s.ell([0,.13,.018],[.180,.165,.158],C,0).ell([0,.33,.004],[.166,.150,.130],C,.09).ell([0,.27,.062],[.135,.070,.095],C,.06).cap([-.128,.445,-.010],[.128,.445,-.010],.057,.057,C,.05).two('cap',[.02,.525,-.012],[.12,.47,-.012],.042,.042,C,.04);
    if(sit){s.ell([0,.0,-.02],[.198,.105,.160],C,.05).two('cap',[.085,-.005,.05],[.105,-.010,.37],.098,.090,SKR,.03).box([0,-.02,.20],[.13,.055,.20],.05,SKR,.05).two('cap',[.105,-.02,.385],[.105,-.24,.402],.088,.094,SKR,.05).box([0,-.12,.40],[.12,.13,.05],.045,SKR,.05)}
    else s.cap([0,.05,0],[0,-.14,.0],.172,.186,C,.06).cap([0,-.16,0],[0,-.52,.0],.165,.182,SKR,.012).box([0,-.80,0],[.3,.24,.3],.01,null,.012).cut();
    s.ring([0,.535,.0],.064,.064,.022,np(cloth('#6b5a4c',.95,1)),.012,[.15,0,0]).cap([0,.5,0],[0,.60,.008],.05,.05,np(skin('#987568')),0)},{b:sit?[-.27,-.36,-.24,.27,.62,.52]:[-.25,-.64,-.26,.25,.62,.26],h:.029});
  const hd=headGeo('bab'+c.face,c.face,'#987568',(s,K)=>{s.two('ell',[.032,.180,.052],[.044,.022,.036],strand('#77726b'),.004,[.3,.3,-.35])},{w:1.08,nose:.0155,b:[-.125,-.065,-.12,.125,.262,.145]});
  const sc=once('sc'+v,()=>{const s=shape(),M=mt('#8f1f24',.85,0,.5);s.disp=(x,y,z)=>.003*wob(x*50,y*36,z*50)+.002*sin(y*120+x*60)*sst(.09,.02,y);
    s.ell([0,.150,-.014],[.0925,.114,.110],M,0).ell([0,.062,-.006],[.082,.075,.082],M,.05).cap([0,.0,-.02],[0,.05,-.02],.076,.080,M,.05).ell([0,.0,-.085],[.095,.085,.030],M,.05,[.28,0,0]).ell([0,.112,.105],[.0615,.0835,.075],M,.014).cut()
     .cap([-.045,.024,.060],[0,.004,.086],.014,.017,M,.012).cap([.045,.024,.060],[0,.004,.086],.014,.017,M,.012).ell([0,.0,.092],[.018,.016,.014],M,.006).cap([.004,-.004,.094],[.034,-.056,.108],.012,.019,M,.008).cap([-.004,-.004,.094],[-.030,-.062,.106],.012,.018,M,.008);
    return mesh(s,[-.125,-.12,-.165,.125,.285,.14],[.0165,.0165,.0145],{uv:{R:RG.s[c.scarf],f:(x,y,z,o)=>{o[0]=Math.atan2(x,z)*.1;o[1]=y}},ao:.02})});
  const J=rig({torso:to(c.sit),head:hd,up:upper('bab'+v,C,.060),hand:[fore('bab'+v,C,'rel','#93705f'),fore('bab'+v,C,'rel','#93705f')],y0:c.sit?.53:.86,sx:.170,sy:.438}),fist=fore('bab'+v,C,'fist','#93705f'),rel=J.A[3].geometry;part(sc,J.h,0,0,0);J.h.position.set(0,.545,.012);
  const sh=shin('bab',SKR,'felt',fl),Lg=[1,-1].map(s=>part(sh,J.R,s*(c.sit?.105:.085),.418,c.sit?.385:.02,s<0));
  if(c.sit)part(once('stool',()=>{const w=mt('#7b5c3c',.85,0,.7),d=mt('#5d4128',.88,0,.7),l=[[lathe([[0,.0,w],[.158,.0,w],[.172,.008,w],[.172,.030,w],[.160,.038,w],[0,.038,w]],20),0,.405,-.02]];for(let i=0;i<4;i++){const a=PI/4+i*PI/2;l.push([lathe([[0,0,d],[.014,0,d],[.020,.25,d],[.017,.41,d]],8),sin(a)*.150,0,cos(a)*.150-.02,-cos(a)*.10,0,sin(a)*.10])}for(let i=0;i<4;i++){const a=i*PI/2;l.push([lathe([[0,-.10,d],[.0105,-.10,d],[.0105,.10,d],[0,.10,d]],6),sin(a)*.098,.15+.03*(i&1),cos(a)*.098-.02,i&1?PI/2:0,0,i&1?0:PI/2])}return join(l)}),J.R,0,0,0);
  J.R.userData.kind='babushka';J.R.userData.sitting=!!c.sit;
  J.R.userData.update=(dt,st)=>{dt=min(dt||0,.1);const m=st&&st.mode||'sit';J.begin(dt,m);const T=J.T,t=st&&st.t!==undefined?st.t:J.tm,g=J.G;idle(J);let f=0;
    if(c.sit){J.arm(0,-.58,-.55,.12,-.92);J.arm(1,-.52,-.62,.12,-.95)}else{J.arm(0,-.42,-.75,.10,-1.18);J.arm(1,-.36,-.80,.10,-1.10)}g[14]=.06+.012*sin(T*1.6);g[17]=.02+.03*sin(T*.7);
    if(m==='wave'){J.arm(1,-.35,1.3,1.62+.05*sin(t*8),-1.15+.35*sin(t*8));g[16]=-.05;g[17]=-.05;g[18]=0;J.rate=16}
    else if(m==='fist'){const s=sin(t*13);J.arm(1,-1.35+.22*s,0,-.28,-1.3-.2*s);g[14]=.13+.02*s;g[17]=.03*s-.05;g[18]=.06*sin(t*4);f=1;J.rate=20}
    const G2=f?fist:rel;if(J.A[3].geometry!==G2)J.A[3].geometry=G2;J.end(dt)};
  J.R.userData.update(0,{mode:'sit'});return J.R}

// --- мужики: 0 автостопщик, 1 курит у машины, 2 грибник
function man(v=0){v=((v|0)%3+3)%3;const JK=[cloth('#7a3f1f',.86,.8),cloth('#3f4238',.95,1),cloth('#48492f',.9,.9)][v],TR=[cloth('#2b3a52',.93,1,-.30),cloth('#2d2b2a',.95,1,-.25),cloth('#36372c',.95,1,-.25)][v],BT=[cloth('#4a3524',.8,.6,-.38),mt('#1a1613',.45,0,.25),mt('#26301f',.34,0,.1)][v],sk=['#9e7a68','#97705d','#9a7563'][v];
  const to=torso('man'+v,[RG.jac,RG.tel,RG.jac][v],s=>{s.disp=(x,y,z)=>.0055*wob(x*25,y*34,z*25)+(v===1?.0025*sin(Math.atan2(x/TA,z/TB)*TA/.042*2*PI):0);
    s.ell([0,.0,-.004],[.148,.115,.112],TR,0).box([0,.02,0],[.160,.10+(v===2?.07:0),.120],.07,JK,.02).ell([0,.15,.018],[.158,.160,.130],JK,.07).ell([0,.35,0],[.166,.165,.118],JK,.09).cap([-.142,.468,-.008],[.142,.468,-.008],.056,.056,JK,.05).two('cap',[.02,.540,-.012],[.13,.488,-.010],.042,.042,JK,.04).cap([0,.5,0],[0,.62,.008],.05,.05,np(skin(sk)),0);
    if(v===0){const P=np(cloth('#39503f',.9,.9)),D=np(mt('#1b1d1c',.7,0,.5));s.box([0,.30,-.205],[.135,.215,.085],.055,P,.004).box([0,.20,-.295],[.095,.085,.030],.025,P,.012).cap([-.12,.565,-.19],[.12,.565,-.19],.058,.058,np(cloth('#6f6a58')),.004).two('cap',[.098,.510,-.07],[.098,.485,.085],.017,.017,D,0).two('cap',[.098,.485,.085],[.115,.26,.118],.017,.015,D,.006).ring([0,.545,.0],.066,.066,.024,np(cloth('#76693a')),.01,[.2,0,0])}
    if(v===1)s.ring([0,.548,.004],.061,.063,.018,np(cloth('#4f4b40')),.008,[.2,0,0]);
    if(v===2)s.ell([0,.52,-.085],[.095,.060,.050],JK,.03,[.5,0,0]).ring([0,.545,.0],.066,.068,.018,JK,.012,[.25,0,0])},{b:v===0?[-.27,-.19,-.37,.27,.67,.2]:[-.25,-.21,-.19,.25,.66,.2],h:v===0?.0285:.0265,
    post:v===0?g=>{const E=mt('#8a6b45',.9,0,.5),sg=dress(new THREE.BoxGeometry(.56,.27,.006),E),u=sg.attributes.uv,p=sg.attributes.position,n=sg.attributes.normal,r=RG.sign;for(let i=0;i<p.count;i++)if(n.getZ(i)>.5)u.setXY(i,(r.x+3+(p.getX(i)/.56+.5)*(r.w-6))/AT,1-(r.y+3+(.5-p.getY(i)/.27)*(r.h-6))/AT);return join([g,[sg,.055,.245,.262,-.12,0,.035]])}:null});
  const hd=headGeo('man'+v,3+v,sk,(s,K)=>{
    if(v===0){const H=strand('#4a3320'),W=np(cloth('#5f2824',.95,1)),W2=np(cloth('#8b8472',.95,1));s.ell([0,.030,.050],[.050,.030,.046],H,.008).two('cap',[.058,.095,.018],[.045,.040,.045],.013,.017,H,.010).two('cap',[.004,.0705,.0985],[.034,.050,.080],.0085,.009,H,.006).ell([0,.105,-.045],[.079,.070,.070],H,.006)
      .ell([0,.180,-.012],[.0855,.088,.104],W,.004).ring([0,.166,-.006],.078,.094,.0145,W2,.004,[-.10,0,0])}
    if(v===1){const H=strand('#4b4038'),W=np(cloth('#35373a',.95,1));s.ell([0,.118,-.040],[.079,.070,.072],H,.006).two('cap',[.004,.0705,.103],[.034,.0605,.0865],.0085,.0055,H,.005).ell([0,.216,.0],[.104,.042,.120],W,.004,[.16,0,0]).ell([0,.184,.0],[.084,.034,.103],W,.02,[.08,0,0]).ell([0,.177,.122],[.068,.0100,.052],W,.008,[.26,0,0]).ell([0,.257,.0],[.011,.007,.011],W,.004)}
    if(v===2){const H=strand('#8f8980'),W=np(cloth('#5b573f',.93,1));s.ell([0,.028,.052],[.052,.034,.048],H,.008).cap([0,.018,.075],[0,-.022,.085],.030,.018,H,.02).two('cap',[.058,.100,.018],[.044,.040,.046],.012,.019,H,.012).two('cap',[.004,.0705,.1015],[.036,.054,.083],.0105,.009,H,.006).ell([0,.110,-.045],[.080,.070,.070],H,.006)
      .cap([0,.185,-.006],[0,.205,-.010],.090,.074,W,.004).ell([0,.198,-.008],[.084,.066,.103],W,.02).ell([0,.168,-.002],[.128,.0125,.150],W,.018,[.12,0,0]).ell([0,.268,-.01],[.022,.010,.060],W,.03).cut()}},{nose:v===1?.0155:.0135,w:v===1?1.05:1,disp:v===2?(x,y,z)=>y>.13?.0032*wob(x*48,y*50,z*44)+(y<.185?.010*sin(Math.atan2(x,z)*3+1)*sst(.095,.13,hypot(x,z)):0):0:v===1?(x,y,z)=>y>.19?.003*wob(x*45,y*40,z*45):0:null,b:v===2?[-.155,-.075,-.18,.155,.28,.175]:[-.125,-.075,-.135,.125,v?.27:.29,.175]});
  const r=v===0?['fist','thumb']:v===1?['rel','rel']:['fist','rel'],K=r.map(p=>fore('man'+v,JK,p,sk)),J=rig({torso:to,head:hd,up:upper('man'+v,JK,v===1?.062:.058),hand:K,th:thigh('man'+v,cloth(['#2b3a52','#2d2b2a','#36372c'][v],.94,1),.082),sh:shin('man'+v,TR,v?'boot':'shoe',BT)}),u=J.R.userData;u.kind='man';
  let cg=null,bk=null;if(v===1)cg=part(once('cig',()=>{const a=mt('#d5cfc2',.8),e=mt('#ff5a14',.6);e.c=[2.6,.42,.05];return join([[lathe([[0,-.03,mt('#a3692f',.8)],[.0048,-.03,mt('#a3692f',.8)],[.0048,-.004,a],[.0048,.044,mt('#6b6762',.95)],[.0046,.052,e],[0,.056,e]],7),0,0,0,PI/2,0,0]])}),J.A[3],-.022,-.392,.022);
  if(v===2)bk=part(once('bask',()=>{const w=mt('#8d6130',.85,0,.3),c1=mt('#6e3b1c',.42),c2=mt('#a8541e',.45),c3=mt('#8a6a3c',.6),st=mt('#c9bda4',.8),l=[[lathe([[0,0,w],[.105,0,w],[.122,.03,w],[.140,.08,w],[.150,.130,w],[.150,.130,w],[.140,.130,w],[.128,.085,w],[0,.080,w]],22,null,RG.wick),0,-.40,0],[lathe([[.150,-.009,w],[.159,0,w],[.150,.009,w],[.141,0,w],[.150,-.009,w]],22),0,-.268,0]];
      const hn=[];for(let i=0;i<=12;i++)hn.push(new THREE.Vector3(cos(i/12*PI)*.148,-.268+sin(i/12*PI)*.270,0));l.push(dress(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hn),18,.0095,6),w));
      const cap=(m,k)=>lathe([[0,-.052*k,st],[.013*k,-.050*k,st],[.0105*k,-.012*k,st],[.0105*k,-.004*k,st],[.034*k,-.007*k,m],[.039*k,.002*k,m],[.031*k,.017*k,m],[.014*k,.025*k,m],[0,.0265*k,m]],11);[[c1,1.25,-.05,.03,.3,.2],[c2,1.05,.05,.05,.5,-.4],[c3,1.0,.0,-.06,-.6,0],[c1,.95,.07,-.035,-.3,-.6],[c2,1.15,-.075,-.045,-.4,.5],[c1,.8,.008,.004,.1,0],[c3,.75,-.01,.088,.9,.1]].forEach(([m,k,x,z,a,b],i)=>l.push([cap(m,k),x,-.262+.012*(i%3),z,a,i,b]));return join(l)}),J.A[1],-.024,-.330,.006);
  u.update=(dt,st)=>{dt=min(dt||0,.1);const m=st&&st.mode||'stand';J.begin(dt,m);const T=J.T,t=st&&st.t!==undefined?st.t:J.tm,g=J.G;idle(J);
    if(v===0){J.arm(0,-.22,-.30,.06,-1.08)}
    if(v===1){const p=T%7,q=sst(.2,1.0,p)*(1-sst(2.4,3.2,p));J.arm(1,lerp(-.08,-.84,q),lerp(0,-.46,q),lerp(.14,.20,q),lerp(-.42,-2.20,q));J.arm(0,.12,-.35,.30,-.62);g[17]+=.06*q-.12*sst(3.2,3.7,p)*(1-sst(4.6,5.2,p));g[8]=-.12;g[10]=.14;g[9]=.10}
    if(v===2){J.arm(0,-.10+.02*sin(T*1.4),0,.24,-.35)}
    if(m==='wave'){J.arm(1,-.3,1.3,1.75+.06*sin(t*8.5),-1.0+.38*sin(t*8.5));g[16]=-.05;g[18]=0;J.rate=16}
    if(m==='hitch'){J.arm(1,-.55+.05*sin(t*2.6),.0,.72+.03*sin(t*2.6),-.72);g[18]=-.15+.1*sin(t*.6);g[16]=-.03}
    J.end(dt);if(bk)bk.rotation.x=-(J.P[0]+J.P[3]+J.P[14])+.05*sin(T*1.4)};
  u.update(0,{mode:v===0?'hitch':'stand'});return J.R}

// ================= КОРОВА
function cow(){const g=once('cow',()=>{const D=lin('#17120f'),mud=lin('#4a3b29'),W='#8f887c',pk=mt('#b07a6c',.6),hf=mt('#231d18',.6),hr=mt('#a39a83',.45);
  const H=(ox,oy,oz,f)=>mt(W,.85,.0045,0,(x,y,z,o)=>{x+=ox;y+=oy;z+=oz;const n=wob(x*4.1+1,y*3.6+.5,z*3.3+2.1)+.12*wob(x*17,y*17,z*17);mixc(o,D,sst(.02,.09,n)*sst(.45,.62,y));if(f)f(x-ox,y-oy,z-oz,o);mixc(o,mud,sst(.75,.25,y+.1*wob(x*9,y*5,z*9))*.55)});
  const B=H(0,0,0),s=shape();s.disp=(x,y,z)=>.006*wob(x*9,y*8,z*10)-.006*sst(.1,.35,z)*0;
  s.ell([0,.95,.42],[.25,.34,.36],B,0).ell([0,.93,-.05],[.33,.36,.55],B,.2).box([0,1.05,-.58],[.25,.24,.26],.14,B,.2).cap([0,1.27,.45],[0,1.24,-.70],.07,.09,B,.12).cap([0,1.08,.62],[0,1.24,.98],.19,.135,B,.15).cap([0,.80,.70],[0,1.12,.95],.09,.07,B,.12).two('ell',[.23,1.17,-.52],[.06,.06,.09],B,.10).two('ell',[.20,.95,.48],[.09,.24,.17],B,.12)
   .ell([0,.60,-.46],[.155,.125,.18],pk,.07);for(const x of[.065,-.065])for(const z of[-.40,-.53])s.cap([x,.51,z],[x*1.1,.435,z],.022,.015,pk,.015);
  for(const S1 of[1,-1]){const x=S1*.165,d=S1>0?.05:-.04;s.cap([x,.80,.50+d],[x,.44,.52+d],.105,.058,B,.08).cap([x,.44,.52+d],[x,.13,.50+d],.056,.040,B,.03).cap([x,.13,.50+d],[x,.07,.53+d],.047,.05,B,.02).cap([x,.055,.53+d],[x,.028,.545+d],.052,.062,hf,.01);
    s.ell([S1*.17,.84,-.60-d],[.105,.24,.18],B,.1).cap([x,.72,-.62-d],[x,.50,-.74-d],.095,.056,B,.06).cap([x,.50,-.74-d],[x,.13,-.70-d],.054,.040,B,.03).cap([x,.13,-.70-d],[x,.07,-.67-d],.046,.05,B,.02).cap([x,.055,-.67-d],[x,.028,-.655-d],.052,.062,hf,.01)}
  const body=mesh(s,[-.42,-.06,-1.0,.42,1.44,1.16],[.040,y=>y<.55?.032:.044,.042],{ao:.10});
  // голова: начало у затылка (0,1.25,1.0)
  const F=H(0,1.25,1.0,(x,y,z,o)=>{mixc(o,D,.96);mixc(o,lin(W),sst(.045,.030,abs(x)+.012*wob(x*30,y*20,z*20))*sst(.03,.10,z))}),mz=mt('#8d6a60',.42),h=shape();
  h.cap([0,.02,.02],[0,-.055,.17],.108,.095,F,0).cap([0,-.055,.17],[0,-.20,.36],.092,.066,F,.05).ell([0,-.212,.385],[.078,.056,.060],mz,.03).two('ell',[.042,-.198,.437],[.014,.011,.012],mt('#1a100e',.7),.01).cut().two('ell',[.078,.0,.115],[.030,.026,.036],F,.03).cap([-.045,.105,.0],[.045,.105,.0],.040,.040,F,.05).cap([0,-.02,-.16],[0,.0,.0],.115,.10,F,.06)
   .two('cap',[.095,.055,-.01],[.17,.045,-.025],.026,.034,F,.02).two('ell',[.215,.030,-.03],[.075,.040,.018],F,.03,[.3,.2,-.25]).two('cap',[.062,.115,-.005],[.125,.155,.0],.024,.019,hr,.008).two('cap',[.125,.155,0],[.145,.215,.02],.019,.007,hr,.01);
  const hd=mesh(h,[-.32,-.30,-.24,.32,.26,.47],[.0215,.0205,.0215],{ao:.04}),eg=dress(new THREE.SphereGeometry(.021,10,8),mt('#0d0705',.08));
  const jw=shape();jw.cap([0,-.02,0],[0,-.030,.235],.050,.040,F,0).ell([0,-.020,.265],[.052,.030,.045],mz,.03);
  const tl=shape();tl.cap([0,0,0],[0,-.12,-.075],.032,.024,B,0).cap([0,-.12,-.075],[0,-.62,-.085],.022,.013,B,.03).ell([0,-.72,-.085],[.034,.11,.034],mt('#1d1713',.95,-.01),.03);
  return{body,head:join([hd,[eg,.098,.004,.128],[eg,-.098,.004,.128]]),jaw:mesh(jw,[-.08,-.10,-.08,.08,.06,.33],.019,{ao:.03}),tail:mesh(tl,[-.07,-.88,-.16,.07,.07,.07],.0195,{ao:.03}),bell:null}});
  const R=new THREE.Group(),b=part(g.body,R,0,0,0),h=part(g.head,R,0,1.25,1.0),j=part(g.jaw,h,0,-.100,.12),t=part(g.tail,R,0,1.25,-.83);j.rotation.x=.62;let T=1;R.userData.kind='cow';
  R.userData.update=dt=>{T+=min(dt||0,.1);const c=T*5.2,p=T%11<8.5?1:0;j.position.x=.016*sin(c)*p;j.position.y=-.100-.010*(1+cos(c))*p;j.rotation.x=.62+.05*(1+cos(c))*p;h.rotation.y=.22*sin(T*.31)*sin(T*.17);h.rotation.x=.05*sin(T*.4)+.02*sin(c)*p;h.rotation.z=.02*sin(c+.6)*p;t.rotation.z=.32*sin(T*1.5)*sin(T*.37);t.rotation.x=.05+.05*sin(T*1.1);b.scale.x=1+.006*sin(T*1.4)};R.userData.update(0);return R}

// собрать всё заранее на экране загрузки; список вида ['dog0','cop'] ограничивает набор
function warm(only){const L={dog0:()=>dog(0),dog1:()=>dog(1),dog2:()=>dog(2),dog3:()=>dog(3),cop,bab0:()=>babushka(0),bab1:()=>babushka(1),bab2:()=>babushka(2),man0:()=>man(0),man1:()=>man(1),man2:()=>man(2),cow},t0=performance.now(),r={};if(window.LYUDI)delete L.bab0,delete L.bab1,delete L.bab2;/* бабушки теперь из lyudi.js */material();r.атлас=performance.now()-t0;for(const k in L)if(!only||only.includes(k)){const a=performance.now();L[k]();r[k]=performance.now()-a}r.всего=performance.now()-t0;for(const k in r)r[k]=Math.round(r[k]);console.log('SCULPT',r);return r}
window.SCULPT={dog,cop,babushka,man,cow,mesh,shape,mt,join,lathe,dress,warm,get material(){return material()},get ms(){return spent}};
})();
