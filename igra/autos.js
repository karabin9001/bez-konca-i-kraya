// Машины потока: AUTO.make(kind, variant). Геометрия и материалы общие у всех копий, огни — отдельные сетки поверх (видимость).
// Легковушка, газелька, фура, автобус, трактор — свои; ДПС — «Кочка» (своя).
{
const PI=Math.PI,V3=THREE.Vector3,V2=THREE.Vector2;
const rng=s=>()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};
const _c=new THREE.Color(),LC={},lin=h=>LC[h]||(LC[h]=(_c.set(h).convertSRGBToLinear(),[_c.r,_c.g,_c.b]));
const arr=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
const nrm=v=>{const l=Math.hypot(v[0],v[1],v[2]);if(l<1e-12){v[0]=v[2]=0;v[1]=1;return v}v[0]/=l;v[1]/=l;v[2]/=l;return v},crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
// скругление кромки: 0 на краю, r вглубь
const fil=(d,r)=>d>=r?r:r*Math.sqrt(Math.max(0,1-(1-d/r)*(1-d/r)));

// ---------- виды поверхностей: цвет, шероховатость, металл, краска?, пачкается?
const MT={paint:[0xffffff,.30,0,1,1],white:[0xffffff,.42,0,0,1],tarp:[0xffffff,.62,0,0,1],chrome:[0xc4c8c8,.2,.95,0,.55],alu:[0x9a9d9e,.42,.8,0,.8],black:[0x1b1c1e,.58,0,0,.8],rubber:[0x141414,.86,0,0,.7],
  steel:[0x35373a,.62,.45,0,1],dark:[0x0b0b0c,.95,0,0,.3],seat:[0x3a322b,.95,0,0,0],lens:[0xffffff,.12,0,0,.5],skin:[0xb98567,.7,0,0,0],cloth:[0xffffff,.95,0,0,0],load:[0xffffff,.95,0,0,.25],rust:[0x5a3522,.9,.1,0,1],nickel:[0xc9cdcd,.22,.58,0,.4]};

// ---------- сборщик: вершины с цветом и свойствами; sx=-1 зеркалит на правый борт
function Bld(A){const p=[],n=[],u=[],c=[],q=[],ix=[],W=A?A.white:[.5,.5];let S=MT.black,col=lin(S[0]),sx=1,M=null,NM=null;const tv=new V3();
  const o={sx:()=>sx,as(m,n,s){M=m;NM=n;sx=s},
    m(k,hex,rough){S=MT[k];col=lin(hex===undefined?S[0]:hex);if(rough!==undefined)S=[0,rough,S[2],S[3],S[4]];return o},
    at(x,y,z,rx=0,ry=0,rz=0,f){const m=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)).setPosition(x,y,z),a=M,b=NM;M=a?a.clone().multiply(m):m;NM=new THREE.Matrix3().getNormalMatrix(M);f(o);M=a;NM=b;return o},
    both(f){f(1);sx=-1;f(-1);sx=1;return o},right(f){sx=-1;f(-1);sx=1;return o},
    v(P,N,a,b){if(M){tv.set(P[0],P[1],P[2]).applyMatrix4(M);P=[tv.x,tv.y,tv.z];tv.set(N[0],N[1],N[2]).applyMatrix3(NM).normalize();N=[tv.x,tv.y,tv.z]}
      p.push(P[0]*sx,P[1],P[2]);n.push(N[0]*sx,N[1],N[2]);u.push(a,b);c.push(col[0],col[1],col[2]);q.push(S[1],S[2],S[3],S[4]);return p.length/3-1},
    tri(a,b,d,f){if((sx<0)!==!!f)ix.push(a,d,b);else ix.push(a,b,d)},
    // готовая геометрия three.js; R — кусок атласа под её uv
    add(g,R){const P=g.attributes.position,N=g.attributes.normal,T=g.attributes.uv,b=p.length/3;for(let i=0;i<P.count;i++){const t=R?R.at(T.getX(i),T.getY(i)):W;o.v([P.getX(i),P.getY(i),P.getZ(i)],[N.getX(i),N.getY(i),N.getZ(i)],t[0],t[1])}
      if(g.index)for(let i=0;i<g.index.count;i+=3)o.tri(b+g.index.getX(i),b+g.index.getX(i+1),b+g.index.getX(i+2));else for(let i=0;i<P.count;i+=3)o.tri(b+i,b+i+1,b+i+2);return o},
    box(w,h,d,x,y,z,rx=0,ry=0,rz=0,R){return o.add(new THREE.BoxGeometry(w,h,d).applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)).setPosition(x,y,z)),R)},
    // брусок с фаской
    rb(w,h,d,r,x,y,z,rx=0,ry=0,rz=0,R){if(!R){const s=[w/2,h/2,d/2],P=[],N=[],I=[],id={},K=(a,sg,t)=>{const k=a+'|'+sg.join();return id[k]};const T=(a,b,c)=>{const u=[0,1,2].map(i=>P[b*3+i]-P[a*3+i]),v=[0,1,2].map(i=>P[c*3+i]-P[a*3+i]),n=crs(u,v),q=[0,1,2].map(i=>N[a*3+i]+N[b*3+i]+N[c*3+i]);n[0]*q[0]+n[1]*q[1]+n[2]*q[2]<0?I.push(a,c,b):I.push(a,b,c)};
      for(let a=0;a<3;a++)for(const i of[1,-1])for(const j of[1,-1])for(const k of[1,-1]){const g=[i,j,k];id[a+'|'+g.join()]=P.length/3;for(let e=0;e<3;e++){P.push(g[e]*(s[e]-(e===a?0:r)));N.push(e===a?g[e]:0)}}
      for(let a=0;a<3;a++){const b=(a+1)%3,c=(a+2)%3;for(const i of[1,-1]){const V=(p,q)=>{const g=[0,0,0];g[a]=i;g[b]=p;g[c]=q;return K(a,g)};T(V(1,1),V(-1,1),V(-1,-1));T(V(1,1),V(-1,-1),V(1,-1));for(const j of[1,-1]){const E=(f,q)=>{const g=[0,0,0];g[a]=i;g[b]=j;g[c]=q;return K(f,g)};T(E(a,1),E(a,-1),E(b,-1));T(E(a,1),E(b,-1),E(b,1))}}}
      for(const i of[1,-1])for(const j of[1,-1])for(const k of[1,-1])T(K(0,[i,j,k]),K(1,[i,j,k]),K(2,[i,j,k]));
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(48),2));g.setIndex(I);return o.add(g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)).setPosition(x,y,z)))}
      const g=new THREE.BoxGeometry(w,h,d,3,3,3),P=g.attributes.position,N=g.attributes.normal,s=[w/2,h/2,d/2];for(let i=0;i<P.count;i++){const a=[P.getX(i),P.getY(i),P.getZ(i)],k=a.map((v,j)=>Math.sign(v)*(s[j]-r)),e=a.map((v,j)=>Math.abs(v)>s[j]*.7?Math.sign(v):0),l=Math.hypot(...e)||1;P.setXYZ(i,k[0]+e[0]/l*r,k[1]+e[1]/l*r,k[2]+e[2]/l*r);N.setXYZ(i,e[0]/l,e[1]/l,e[2]/l)}
      return o.add(g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)).setPosition(x,y,z)),R)},
    cyl(r,r2,h,ax,x,y,z,s=12,open=false){const g=new THREE.CylinderGeometry(r,r2,h,s,1,open);if(ax==='x')g.rotateZ(-PI/2);if(ax==='z')g.rotateX(PI/2);return o.add(g.translate(x,y,z))},
    sph(rx,ry,rz,x,y,z,s=10,t1=PI){return o.add(new THREE.SphereGeometry(1,s,Math.max(4,s*.7*t1/PI|0),0,PI*2,0,t1).scale(rx,ry,rz).translate(x,y,z))},
    pl(w,h,x,y,z,ry,R,rx=0){return o.add(new THREE.PlaneGeometry(w,h).rotateX(rx).rotateY(ry).translate(x,y,z),R)},
    bar(a,b,r=.012,s=6){const A=new V3(...a),B=new V3(...b),d=B.clone().sub(A),g=new THREE.CylinderGeometry(r,r,d.length(),s);g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),d.clone().normalize())));A.add(B).multiplyScalar(.5);return o.add(g.translate(A.x,A.y,A.z))},
    tube(P,r,s=6,k=1){const C=new THREE.CatmullRomCurve3(P.map(a=>new V3(...a)),false,'centripetal');return o.add(new THREE.TubeGeometry(C,(P.length-1)*k,r,s,false))},
    frame(w,h,t,d,x,y,z){for(const e of[1,-1]){o.box(w,t,d,x,y+e*(h-t)/2,z);o.box(t,h-2*t,d,x+e*(w-t)/2,y,z)}return o},
    // лоскут f(u,v); out — куда смотреть
    patch(us,vs,f,out,uv,jit){const b=p.length/3,K=vs.length,e=1e-3,ua=us[0],ub=us[us.length-1],va=vs[0],vb=vs[K-1],lo=(a,b)=>Math.min(a,b),hi=(a,b)=>Math.max(a,b),cl=(v,a,b)=>clamp(v,lo(a,b),hi(a,b));
      const N=(i,j)=>{const x=us[i],y=vs[j];return nrm(crs(sub(f(cl(x+e,ua,ub),y),f(cl(x-e,ua,ub),y)),sub(f(x,cl(y+e,va,vb)),f(x,cl(y-e,va,vb)))))};
      const w=N(us.length>>1,K>>1),fl=w[0]*out[0]+w[1]*out[1]+w[2]*out[2]<0;
      us.forEach((x,i)=>vs.forEach((y,j)=>{const P=f(x,y),m=N(i,j),t=uv?uv(P,x,y,sx):W;o.v(P,fl?m.map(v=>-v):m,t[0],t[1])}));
      for(let i=0;i<us.length-1;i++)for(let j=0;j<K-1;j++){const a=b+i*K+j;o.tri(a,a+K,a+1,fl);o.tri(a+1,a+K,a+K+1,fl)}return o},
    // обшивка: столбцы {u,lo,hi} и общие уровни y, поэтому складки ровные, а арки гладкие
    skin(cs,ys,f,out,uv){const b=p.length/3,K=ys.length,e=2e-3,N=(x,y)=>nrm(crs(sub(f(x+e,y),f(x-e,y)),sub(f(x,y+e),f(x,y-e)))),m0=cs[cs.length>>1],w=N(m0.u,ys[K>>1]),fl=w[0]*out[0]+w[1]*out[1]+w[2]*out[2]<0;
      for(const k of cs)for(const Y of ys){const y=clamp(Y,k.lo,k.hi),P=f(k.u,y),m=N(k.u,y),t=uv?uv(P,k.u,y,sx):W;o.v(P,fl?m.map(v=>-v):m,t[0],t[1])}
      for(let i=0;i<cs.length-1;i++)for(let j=0;j<K-1;j++){const a=b+i*K+j,A=cs[i],B=cs[i+1],h=(k)=>clamp(ys[j+1],k.lo,k.hi)-clamp(ys[j],k.lo,k.hi);if(h(A)+h(B)<1e-5)continue;o.tri(a,a+K,a+1,fl);o.tri(a+1,a+K,a+K+1,fl)}return o},
    // плоская деталь с окнами: контур и дыры в (p,q), f кладёт на кузов. O: out, uv, max — дробление, dep — глубина проёма, trim:[ширина,высота,материал,цвет], glass — сборщик стекла
    panel(ct,holes,f,O){const e=1e-3,cw=(a,w)=>THREE.ShapeUtils.isClockWise(a)===w?a:a.slice().reverse(),C=cw(ct.map(a=>new V2(...a)),false),H=holes.map(h=>cw(h.map(a=>new V2(...a)),true));
      const N=(x,y)=>nrm(crs(sub(f(x+e,y),f(x-e,y)),sub(f(x,y+e),f(x,y-e)))),mid=ct.reduce((a,b)=>[a[0]+b[0]/ct.length,a[1]+b[1]/ct.length],[0,0]),w=N(...mid),fl=w[0]*O.out[0]+w[1]*O.out[1]+w[2]*O.out[2]<0,nn=(x,y)=>{const m=N(x,y);return fl?m.map(v=>-v):m};
      const fill=(B,C,H,dp)=>{const pts=[...C,...H.flat()],T=THREE.ShapeUtils.triangulateShape(C,H),K=new Map(),V=a=>{const k=a.x.toFixed(4)+','+a.y.toFixed(4);let i=K.get(k);if(i===undefined){const P=f(a.x,a.y),m=nn(a.x,a.y),t=O.uv&&B===o?O.uv(P,a.x,a.y,sx):W;i=B.v([P[0]-m[0]*dp,P[1]-m[1]*dp,P[2]-m[2]*dp],m,t[0],t[1]);K.set(k,i)}return i};
        const go=(a,b,c,n)=>{const L=[a.distanceTo(b),b.distanceTo(c),c.distanceTo(a)],i=L.indexOf(Math.max(...L));if(O.max&&L[i]>O.max&&n<9){const[x,y,z]=i===0?[a,b,c]:i===1?[b,c,a]:[c,a,b],h=x.clone().add(y).multiplyScalar(.5);go(x,h,z,n+1);go(h,y,z,n+1)}else B.tri(V(a),V(b),V(c),fl)};
        for(const t of T)go(pts[t[0]],pts[t[1]],pts[t[2]],0)};
      if(!O.only)fill(o,C,H,0);const sS=S,sC=col;
      H.forEach(h=>{const L=h.length,cn=h.reduce((a,b)=>[a[0]+b.x/L,a[1]+b.y/L],[0,0]),off=(i,w)=>{const a=h[(i+L-1)%L],b=h[(i+1)%L],q=h[i];let x=b.y-a.y,y=a.x-b.x;const l=Math.hypot(x,y)||1;x/=l;y/=l;if(x*(q.x-cn[0])+y*(q.y-cn[1])<0){x=-x;y=-y}return[q.x+x*w,q.y+y*w]};
        const ringS=(w0,d0,w1,d1,k0,k1)=>{const b=p.length/3;for(let i=0;i<=L;i++){const A=off(i%L,w0),B=off(i%L,w1),pa=f(...A),pb=f(...B),na=nn(...A),nb=nn(...B),P=pa.map((v,j)=>v+na[j]*d0),Q=pb.map((v,j)=>v+nb[j]*d1),out=nrm(sub(f(...off(i%L,.01)),f(...off(i%L,0)))),m=(k)=>nrm(na.map((v,j)=>v*k[0]+out[j]*k[1]));o.v(P,m(k0),W[0],W[1]);o.v(Q,m(k1),W[0],W[1])}
          const a0=[p[b*3],p[b*3+1],p[b*3+2]],a1=[p[b*3+3],p[b*3+4],p[b*3+5]],a2=[p[b*3+6],p[b*3+7],p[b*3+8]],g=crs(sub(a1,a0),sub(a2,a0)),s=g[0]*n[b*3]+g[1]*n[b*3+1]+g[2]*n[b*3+2];for(let i=0;i<L;i++){const a=b+i*2;if(s>0){ix.push(a,a+1,a+2,a+2,a+1,a+3)}else ix.push(a,a+2,a+1,a+2,a+3,a+1)}};
        const T=O.trim||[.012,.004,'rubber'];o.m('rubber');ringS(0,.001,-.001,-(O.dep||.02),[0,-1],[0,-1]);o.m(T[2],T[3]);ringS(T[0],0,T[0]*.45,T[1],[.4,1],[1,.1]);ringS(T[0]*.45,T[1],-.002,.001,[1,-.1],[.4,-1]);
        if(O.glass){O.glass.as(M,NM,sx);fill(O.glass,cw(h,false),[],(O.dep||.02)*.55);O.glass.as(null,null,1)}});S=sS;col=sC;return o},
    // тело вращения вокруг x: профиль [r,x], s — наружу влево/вправо
    lathe(P,seg,s,uv,x0=0){const L=[0],k=P.length;for(let i=1;i<k;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));for(let i=0;i<k-1;i++){const dr=P[i+1][0]-P[i][0],dx=P[i+1][1]-P[i][1],l=Math.hypot(dr,dx)||1,sn=j=>{const f=(a,b)=>{const r=b[0]-a[0],x=b[1]-a[1],h=Math.hypot(r,x)||1;return[-x/h,r/h]},me=[-dx/l,dr/l];const o=j===i?(i?f(P[i-1],P[i]):me):(i+2<k?f(P[i+1],P[i+2]):me);return me[0]*o[0]+me[1]*o[1]>.6?[me[0]+o[0],me[1]+o[1]]:me},n0=sn(i),n1=sn(i+1),b=p.length/3;
        for(let g=0;g<=seg;g++){const a=g/seg*PI*2,C=Math.cos(a),D=Math.sin(a);[[P[i],n0,L[i]],[P[i+1],n1,L[i+1]]].forEach(([q,m,t])=>{const T=uv?uv(g/seg,t/L[k-1]):W;o.v([x0+q[1]*s,q[0]*C,q[0]*D],nrm([-m[1]*s,-m[0]*C,-m[0]*D]),T[0],T[1])})}
        for(let g=0;g<seg;g++){const a=b+g*2;o.tri(a,a+2,a+1,s>0);o.tri(a+1,a+2,a+3,s>0)}}return o},
    tris:()=>ix.length/3,
    geo(){const g=new THREE.BufferGeometry(),F=(k,a,z)=>g.setAttribute(k,new THREE.Float32BufferAttribute(a,z));F('position',p,3);F('normal',n,3);F('uv',u,2);F('color',c,3);F('aP',q,4);g.setIndex(ix);g.computeBoundingSphere();return g}};return o}
// скругление углов многоугольника
const rnd2=(P,r,s=4)=>P.flatMap((b,i)=>{const a=P[(i+P.length-1)%P.length],c=P[(i+1)%P.length],k=Array.isArray(r)?r[i]:r,la=Math.hypot(a[0]-b[0],a[1]-b[1]),lc=Math.hypot(c[0]-b[0],c[1]-b[1]),d=Math.min(k,la*.48,lc*.48),A=[b[0]+(a[0]-b[0])/la*d,b[1]+(a[1]-b[1])/la*d],C=[b[0]+(c[0]-b[0])/lc*d,b[1]+(c[1]-b[1])/lc*d];return arr(0,1,s).map(t=>[(1-t)*(1-t)*A[0]+2*t*(1-t)*b[0]+t*t*C[0],(1-t)*(1-t)*A[1]+2*t*(1-t)*b[1]+t*t*C[1]])});
const rect=(a,b,c,d,r,s)=>rnd2([[a,b],[c,b],[c,d],[a,d]],r,s);
// столбцы обшивки с вырезами арок {u,y,R,top}
function cols(us,lo,hi,arcs,N=12){const o=us.filter(u=>!arcs.some(a=>Math.abs(u-a.u)<a.R+.004)).map(u=>({u,lo:lo(u),hi:hi(u)}));for(const a of arcs){const k=(u,l)=>o.push({u,lo:l,hi:hi(u)});k(a.u-a.R,lo(a.u-a.R));for(let i=0;i<=N;i++){const t=PI*i/N;k(a.u-a.R*Math.cos(t),Math.min(a.y+a.R*Math.sin(t),a.top||9))}k(a.u+a.R,lo(a.u+a.R))}return o.sort((a,b)=>a.u-b.u)}
// арка: отбортовка и тёмная ниша
function arch(B,a,X,inn,N=12){const pt=t=>[a.u-a.R*Math.cos(t),Math.min(a.y+a.R*Math.sin(t),a.top||9)],P=arr(0,PI,N).map(t=>{const[z,y]=pt(t);return[X(y,z)-.004,y,z]});B.m('paint').tube([[P[0][0],P[0][1]-.05,P[0][2]],...P,[P[N][0],P[N][1]-.05,P[N][2]]],.010,5);
  B.m('dark').patch(arr(0,PI,N),[0,1],(t,v)=>{const[z,y]=pt(t),k=1+.03*v;return[lerp(X(y,z)-.008,inn,v),a.y+(y-a.y)*k,a.u+(z-a.u)*k]},[0,-1,0]);B.patch([-1,1],[-.1,1],(s,v)=>[inn,a.y+v*a.R*1.05,a.u+s*a.R*1.05],[1,0,0])}

// ---------- атлас: рисуем в метрах сразу цвет и рельеф
function Atlas(w,h,paint){const mk=(W,H)=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,W,H);return g},c=mk(w,h),b=mk(w/2,h/2),A={w,h,white:[1-3/w,3/h],R:{}};
  // кусок: пиксели x,y,w,h; метры слева-снизу и справа-сверху
  A.reg=(n,x,y,W,H,u0,v0,u1,v1)=>{const kx=W/(u1-u0),ky=H/(v1-v0);const R=A.R[n]={uv:(a,q)=>[(x+(clamp(a,Math.min(u0,u1),Math.max(u0,u1))-u0)*kx)/w,1-(y+H-(clamp(q,v0,v1)-v0)*ky)/h],at:(s,t)=>[(x+1+s*(W-2))/w,1-(y+1+(1-t)*(H-2))/h]};
    const on=f=>{for(const[g,k,z]of[[c,1,0],[b,.5,1]]){g.save();g.beginPath();g.rect(x*k,y*k,W*k,H*k);g.clip();g.setTransform(kx*k,0,0,-ky*k,(x-u0*kx)*k,(y+H+v0*ky)*k);g.lineJoin='round';f(g,z);g.restore()}};
    const path=(g,P,cl)=>{g.beginPath();P.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));if(cl)g.closePath()};
    R.on=on;R.px=1/Math.abs(kx);
    R.fill=(P,col,bump)=>{on((g,z)=>{if(z&&bump===undefined)return;g.fillStyle=z?bump:col;path(g,P,1);g.fill()});return R};
    R.rect=(a,q,W,H,col,bump)=>R.fill([[a,q],[a+W,q],[a+W,q+H],[a,q+H]],col,bump);
    R.line=(P,wd,col,bump,cl)=>{on((g,z)=>{if(z&&!bump)return;g.lineWidth=wd*(z?1.6:1);g.strokeStyle=z?bump:col;path(g,P,cl);g.stroke()});return R};
    // щель между панелями: мягкая тень и тёмная линия
    R.seam=(P,cl,wd=.006)=>{R.line(P,wd*5,'rgba(20,18,16,.10)',0,cl);R.line(P,wd*2.4,'rgba(20,18,16,.18)',0,cl);return R.line(P,wd,'rgba(8,8,9,.92)','#222',cl)};
    R.text=(s,a,q,size,col,font='800',al='center',ang=0,maxW)=>{on((g,z)=>{if(z)return;g.translate(a,q);g.scale(Math.sign(kx),-1);g.rotate(ang);const k=size/100;g.scale(k,k);g.fillStyle=col;g.textAlign=al;g.textBaseline='middle';g.font=font.replace(/^(\S+ ?\S*)$/,'$1 100px "Arial Narrow","Helvetica Neue",Arial,sans-serif');g.fillText(s,0,0,maxW?maxW/k:undefined)});return R};
    R.grad=(a0,q0,a1,q1,st)=>{on((g,z)=>{if(z)return;const G=g.createLinearGradient(a0,q0,a1,q1);st.forEach(([t,k])=>G.addColorStop(t,k));g.fillStyle=G;g.fillRect(Math.min(u0,u1),v0,Math.abs(u1-u0),v1-v0)});return R};return R};
  paint(A);const T=(g,s)=>{const t=new THREE.CanvasTexture(g.canvas);if(s)t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t};A.map=T(c,1);A.bump=T(b,0);return A}
// общие мелочи: фары, фонари, номера
function common(A,x,y,plate='К 402 ОТ',rg='50'){const r=(n,dx,dy,w,h,u=1,v=1)=>A.reg(n,x+dx,y+dy,w,h,0,0,u,v);
  const lens=(R,round)=>R.on((g,z)=>{if(z)return;const G=g.createRadialGradient(.5,.52,.03,.5,.5,.72);G.addColorStop(0,'#f4f2e6');G.addColorStop(.16,'#6d6f6c');G.addColorStop(.34,'#d9dcda');G.addColorStop(.62,'#8b908f');G.addColorStop(1,'#3b3d3e');g.fillStyle=G;g.fillRect(0,0,1,1);for(let i=1;i<14;i++){g.fillStyle=i%2?'rgba(255,255,255,.17)':'rgba(20,24,28,.20)';g.fillRect(i/14,0,.022,1)}g.fillStyle='rgba(255,255,255,.35)';g.fillRect(.5-.10,.46,.2,.08)});
  lens(r('headR',0,0,150,104));lens(r('headC',154,0,104,104),1);
  r('red',262,0,48,48).on((g,z)=>{if(z)return;g.fillStyle='#8c0c0a';g.fillRect(0,0,1,1);for(let i=0;i<6;i++){g.fillStyle='rgba(255,90,70,.25)';g.fillRect(0,i/6,1,.05)}});
  r('amber',262,52,48,48).on((g,z)=>{if(z)return;g.fillStyle='#c9650e';g.fillRect(0,0,1,1);for(let i=0;i<6;i++){g.fillStyle='rgba(255,220,130,.3)';g.fillRect(i/6,0,.05,1)}});
  // задний фонарь: поворот, габарит, задний ход; 0 — у центра машины
  r('tail',314,0,220,104).on((g,z)=>{if(z)return;g.fillStyle='#7f0b0a';g.fillRect(0,0,1,1);g.fillStyle='#c4600f';g.fillRect(.74,0,.26,1);g.fillStyle='#c9ccc8';g.fillRect(0,.06,.2,.88);for(let i=0;i<9;i++){g.fillStyle='rgba(255,255,255,.12)';g.fillRect(0,i/9,1,.03)}g.fillStyle='rgba(10,5,5,.75)';for(const q of[.21,.47,.735])g.fillRect(q,0,.014,1);g.strokeStyle='#111';g.lineWidth=.05;g.strokeRect(0,0,1,1)});
  const pt=(R,s,w)=>R.on((g,z)=>{if(z)return;g.fillStyle='#dcdcd4';g.fillRect(0,0,w,.112);g.strokeStyle='#15151a';g.lineWidth=.004;g.strokeRect(.004,.004,w-.008,.104);g.fillRect(.385,.004,.003,.1)});
  const p=r('plate',538,0,300,64,.52,.112);pt(p,0,.52);p.text(plate,.195,.052,.096,'#15151a').text(rg,.452,.068,.066,'#15151a').text('RUS',.44,.022,.026,'#15151a').rect(.386,.006,.004,.1,'#15151a');
  r('mesh',538,68,200,36,2,.36).on((g,z)=>{g.fillStyle=z?'#000':'#0c0c0d';g.fillRect(0,0,2,.4);g.strokeStyle=z?'#fff':'#4a4c4e';g.lineWidth=.02;for(let i=0;i<26;i++){g.beginPath();g.moveTo(i*.08,0);g.lineTo(i*.08,.4);g.stroke()}for(let i=0;i<5;i++){g.beginPath();g.moveTo(0,i*.09);g.lineTo(2,i*.09);g.stroke()}})}
function wood(R,w,h,base,s=5){const r=rng(s);R.on((g,z)=>{if(z)return;g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<120;i++){const y=r()*h,d=r();g.strokeStyle=d>.4?`rgba(40,20,8,${.06+r()*.16})`:`rgba(255,215,160,${.04+r()*.1})`;g.lineWidth=.002+r()*.008;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(w*.3,y+(r()-.5)*.05,w*.6,y+(r()-.5)*.05,w,y);g.stroke()}})}

// ---------- материалы
const GRN='float h=uK.z<0.?.42:1.-smoothstep(.10,uK.z,vL.y);';
// ar: передняя ось z, задняя z, высота, радиус арки; k: грязь, ржавчина, высота грязи, задний край z
function body(color,A,ar,k,lit){const m=std({color,roughness:1,metalness:1,side:THREE.DoubleSide,vertexColors:true,map:A.map,bumpMap:A.bump,bumpScale:A.bs||.006}),ua={value:new THREE.Vector4(...ar)},uk={value:new THREE.Vector4(...k)};
  m.onBeforeCompile=s=>{s.uniforms.uA=ua;s.uniforms.uK=uk;s.vertexShader='attribute vec4 aP;varying vec4 vP;varying vec3 vL;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=aP;vL=position;');const ko=window.KORMA;/* снег на заду: korma.js */if(ko)ko.auto(s);
    s.fragmentShader='varying vec4 vP;varying vec3 vL;uniform vec4 uA,uK;\n'+GL+s.fragmentShader.replace('vec4 diffuseColor = vec4( diffuse, opacity );','vec4 diffuseColor=vec4(mix(vec3(1.),diffuse,step(.5,vP.z)),opacity);').replace('#include <color_fragment>',`#include <color_fragment>
     if(!gl_FrontFacing&&vP.z>.5)diffuseColor.rgb=vec3(.035,.034,.032);
     vec2 q0=vL.zy+vL.x*vec2(.37,.21);float n1=fb(q0*3.1+3.),n2=fb(q0*17.+vL.xz*5.),st=vn(vec2((vL.z+vL.x*1.3)*31.,vL.y*1.1));
     ${GRN}
     float dA=min(length(vL.zy-uA.xz),length(vL.zy-uA.yz))-uA.w,sp=exp(-max(dA,0.)*6.),bk=uK.z<0.?0.:1.-smoothstep(.0,.25,vL.z-uK.w);
     float e=h*.85+sp*.32+bk*.22+(n1-.5)*.75+(n2-.5)*.5+(st-.5)*.22*(1.-h)+uK.x;
     float dm=smoothstep(.35,1.05,e)*vP.w*.93,film=(.07+.13*n1+.10*h)*vP.w;
     float rs=0.;if(vP.z>.5&&uK.y>0.){float ed=max(exp(-max(dA,0.)*16.),1.-smoothstep(.0,.20,vL.y-uA.z*.92));float rn=fb(q0*8.+9.)*.7+fb(q0*34.)*.3;rs=smoothstep(.60,.70,rn*.78+ed*.30*uK.y)*step(.02,ed)+smoothstep(.755,.79,fb(q0*5.+31.)*.6+fb(q0*41.)*.4)*uK.y*.8;rs=clamp(rs,0.,1.);
       diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.075,.028,.012),vec3(.21,.075,.025),n2),rs);}
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.23,.20,.165),film);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.112,.088,.064)*(.65+.8*n2),dm);${ko?ko.autoC:''}`)
     .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nif(abs(vP.w-.25)<.02)normal*=faceDirection;').replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(mix(vP.x+film*.6,.8,rs),.86,dm);'+(ko?'roughnessFactor=mix(roughnessFactor,.92,ks_);':'')).replace('#include <metalnessmap_fragment>','float metalnessFactor=vP.y*(1.-dm)*(1.-rs)'+(ko?'*(1.-ks_)':'')+';');lit&&lit(s)};
  m.customProgramCacheKey=()=>lit?'autoFest':'autoBody';return m}
const once={};const get=(k,f)=>once[k]||(once[k]=f());
const glassM=()=>get('glass',()=>{const m=std({color:0x11191a,roughness:.10,metalness:0,transparent:true,depthWrite:false});m.onBeforeCompile=s=>{s.vertexShader='varying vec3 vL;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvL=position;');
    s.fragmentShader='varying vec3 vL;\n'+GL+s.fragmentShader.replace('#include <color_fragment>','vec2 q0=vL.zy+vL.x*vec2(.6,.2);float du=smoothstep(.45,.95,fb(q0*4.)*.8+fb(q0*21.)*.3)*.20;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.23,.2,.165),du*2.);').replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness+du;')
     .replace('#include <dithering_fragment>','#include <dithering_fragment>\nfloat fr=pow(clamp(1.-abs(dot(normalize(vViewPosition),normal)),0.,1.),3.);gl_FragColor.a=clamp(.46+.5*fr+du+dot(reflectedLight.directSpecular+reflectedLight.indirectSpecular,vec3(.7)),0.,.97);')};m.customProgramCacheKey=()=>'autoGlass';return m});
// огни: цвет ярче единицы, мигают сами по U.t
const glow=(bl=0)=>get('glow'+bl,()=>{const m=new THREE.MeshBasicMaterial({vertexColors:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});m.onBeforeCompile=s=>{s.uniforms.uT=U.t;s.vertexShader='varying vec2 vQ;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=uv;');s.fragmentShader='uniform float uT;varying vec2 vQ;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>\n${bl?`if(fract(uT*1.45+${bl===2?'.37':'0.'})>.52)discard;`:''}vec2 e=vQ-.5;diffuseColor.rgb*=.30+1.1*exp(-dot(e,e)*9.);`)};m.customProgramCacheKey=()=>'autoGlow'+bl;return m});
const GC={head:[7,6.2,4.6],tail:[.95,.035,.02],brake:[3.6,.05,.03],amber:[6,2.0,.10],red:[9,.25,.12],blue:[.25,.9,11]};
// сетка огней: прямоугольники и круги [вид, ширина, высота, x,y,z, ry, круг?]
function lamps(L){const p=[],u=[],c=[],ix=[];for(const[k,w,h,x,y,z,ry=0,rd=0]of L){const g=(rd?new THREE.CircleGeometry(.5,16).scale(w,h,1):new THREE.PlaneGeometry(w,h)).rotateY(ry).translate(x,y,z),b=p.length/3,P=g.attributes.position,T=g.attributes.uv;for(let i=0;i<P.count;i++){p.push(P.getX(i),P.getY(i),P.getZ(i));u.push(T.getX(i),T.getY(i));c.push(...GC[k])}for(const i of g.index.array)ix.push(b+i)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);return g}
const blobM=()=>get('blob',()=>new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,color:0x050504,alphaMap:canvasTex(128,128,(g,w,h)=>{const d=g.createImageData(w,h);for(let i=0;i<w*h;i++){const x=Math.abs((i%w)/w*2-1),y=Math.abs(((i/w)|0)/h*2-1),a=1-sst(.35,1,x),b=1-sst(.55,1,y);d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=a*b*165;d.data[i*4+3]=255}g.putImageData(d,0,0)},false)}));

// ---------- колёса: покрышка с протектором, штампованный диск
const wheelA=()=>get('wA',()=>{const A=Atlas(1024,512,A=>{const r=rng(77);
    A.reg('tread',0,0,1024,200,0,0,1,1).on((g,z)=>{g.fillStyle=z?'#fff':'#8d8d8d';g.fillRect(0,0,1,1);g.strokeStyle=z?'#000':'#161616';g.lineWidth=.012;for(const y of[.2,.4,.6,.8]){g.lineWidth=.035;g.beginPath();g.moveTo(0,y);g.lineTo(1,y);g.stroke()}for(let i=0;i<64;i++)for(let k=0;k<5;k++){g.lineWidth=.0035;g.beginPath();g.moveTo(i/64+k*.004,k*.2);g.lineTo(i/64+.007+k*.004,k*.2+.2);g.stroke()}});
    A.reg('side',0,204,1024,160,0,0,1,1).on((g,z)=>{g.fillStyle=z?'#999':'#9a9a9a';g.fillRect(0,0,1,1);for(const[y,h]of[[.12,.03],[.3,.02],[.72,.04],[.9,.03]]){g.fillStyle=z?'#fff':'#c4c4c4';g.fillRect(0,y,1,h)}for(let i=0;i<150;i++){g.fillStyle=z?'#fff':'#bdbdbd';if((i/18|0)%3!==1)g.fillRect(i/150,.42,.0028+.0025*r(),.17)}for(let i=0;i<120;i++){g.fillStyle=z?'#fff':'#777';g.fillRect(i/120,.92,.004,.08)}});
    // грунтозацепы трактора
    A.reg('lug',0,368,1024,100,0,0,1,1).on((g,z)=>{g.fillStyle='#fff';g.fillRect(0,0,1,1)})});A.map.wrapS=A.bump.wrapS=THREE.RepeatWrapping;return A});
const wheelM=()=>get('wM',()=>{const A=wheelA();const m=body(0xffffff,A,[999,999,0,0],[.02,0,-1,0]);return m});
// k: car — легковой с колпаком, truck — грузовой, tract — тракторный
function wheel(B,x,s,R,w,rr,k,cl,seg=18){const h=w/2,A=wheelA().R,uvT=(a,t)=>A.tread.uv(a%1.0001,t),uvS=(a,t)=>A.side.uv(a%1.0001,t),e=R-rr;
  B.m('rubber',0x3a3a3b,.88);B.lathe([[R-e*.16,-h*.98],[R-e*.02,-h*.84],[R,-h*.6],[R,h*.6],[R-e*.02,h*.84],[R-e*.16,h*.98]],seg,s,uvT,x);B.lathe([[R-e*.16,h*.98],[R-e*.5,h*1.04],[rr+e*.12,h*.93],[rr,h*.80]],seg,s,uvS,x);B.lathe([[rr,-h*.8],[R-e*.16,-h*.98]],seg,s,uvS,x);
  if(k==='tract'){B.m('rubber',0x2c2b2a,.9);const N=R>.6?18:16;for(let i=0;i<N*2;i++){const a=i/N/2*PI*2,q=i%2?1:-1,L=w*.60;B.at(0,0,0,a,0,0,b=>b.box(L,R*.055,R*.05,x+q*w*.23,R+R*.004,0,0,q*.62,q*-.10))}}
  if(k==='bare')return;const p=cl;if(k==='truck'){B.m('white',p,.5).lathe([[rr,h*.80],[rr+.012,h*.86],[rr-.012,h*.85],[rr-.035,h*.55],[rr-.045,-h*.1],[rr*.70,h*.02],[rr*.60,h*.42],[rr*.36,h*.46]],seg,s,null,x);B.m('steel',0x4a4b4d).lathe([[rr*.36,h*.46],[rr*.34,h*.86],[rr*.26,h*.95],[0,h*.97]],14,s,null,x);
      B.m('dark');for(let i=0;i<10;i++){const a=i/10*PI*2;B.at(0,0,0,a,0,0,b=>b.add(new THREE.CircleGeometry(rr*.085,8).rotateY(s*PI/2).translate(x+s*(h*.245+.004),rr*.65,0)))}B.m('steel',0x5b5b5a);for(let i=0;i<10;i++){const a=(i+.5)/10*PI*2;B.at(0,0,0,a,0,0,b=>b.box(.035,.028,.028,x+s*(h*.45+.012),rr*.50,0,.5))}}
  else if(k==='tract'){B.m('white',p,.5).lathe([[rr,h*.80],[rr+.02,h*.86],[rr-.015,h*.82],[rr-.04,h*.45],[rr*.80,h*.30],[rr*.55,h*.10],[rr*.34,h*.12]],seg,s,null,x);B.m('steel').lathe([[rr*.34,h*.12],[rr*.32,h*.62],[rr*.2,h*.7],[0,h*.7]],12,s,null,x);B.m('steel',0x6b6b69);for(let i=0;i<8;i++){const a=i/8*PI*2;B.at(0,0,0,a,0,0,b=>b.cyl(.018,.018,.04,'x',x+s*(h*.13+.01),rr*.46,0,6))}}
  else{B.m('white',p,.45).lathe([[rr,h*.80],[rr+.010,h*.88],[rr-.010,h*.87],[rr-.022,h*.62],[rr-.03,h*.30],[rr*.80,h*.34],[rr*.70,h*.55],[rr*.42,h*.60]],seg,s,null,x);B.m('chrome',0xa7abab,.34).lathe([[rr*.42,h*.60],[rr*.40,h*.74],[rr*.27,h*.86],[0,h*.90]],16,s,null,x);B.m('dark');for(let i=0;i<12;i++){const a=i/12*PI*2;B.at(0,0,0,a,0,0,b=>b.box(.006,rr*.10,rr*.17,x+s*(h*.46+.004),rr*.755,0,0,0,s*.62))}}
  B.m('dark').add(new THREE.CircleGeometry(rr*.9,12).rotateY(-s*PI/2).translate(x-s*h*.3,0,0))}
const axle=(tr,R,w,rr,k,cl,dual,seg)=>{const B=Bld(wheelA());for(const s of[1,-1]){wheel(B,s*tr,s,R,w,rr,k,cl,seg);if(dual){const t=tr-w-.04;B.m('rubber',0x3a3a3b,.88).lathe([[rr,-w*.4],[R-.02,-w*.48],[R,-w*.3],[R,w*.3],[R-.02,w*.48],[rr,w*.4]],12,s,null,s*t)}}return B.geo()};

// ---------- люди за стеклом
function man(B,x,y,z,r,o={}){const s=o.s||1,cl=o.c||[0x2f3a4a,0x4d3a2c,0x39433a,0x5a2a28,0x24262b,0x6a6256][r()*6|0];B.at(x,y,z,0,(o.ry||0)+(r()-.5)*.35,0,b=>{b.m('cloth',cl).sph(.215*s,.33*s,.145*s,0,.26*s,0,8);b.sph(.20*s,.10*s,.11*s,0,.46*s,0,7);b.m('skin').cyl(.05*s,.055*s,.1*s,'y',0,.57*s,.01,5);b.sph(.085*s,.115*s,.10*s,0,.69*s,.015,8);b.box(.022*s,.04*s,.03*s,0,.685*s,.115*s);
    const h=o.h===undefined?r()*4|0:o.h;if(h===0)b.m('cloth',0x2b2119).sph(.093*s,.10*s,.108*s,0,.725*s,-.012,8,PI*.62);else if(h===1){b.m('cloth',0x33363a).sph(.105*s,.06*s,.115*s,0,.755*s,.0,8,PI*.6);b.box(.12*s,.012,.08*s,0,.765*s,.11*s,.12)}else if(h===2)b.m('cloth',[0x7a2f2a,0x2f4a6b][r()*2|0]).sph(.1*s,.115*s,.112*s,0,.725*s,-.005,8,PI*.6);else b.m('cloth',0x9a9184).sph(.092*s,.09*s,.105*s,0,.73*s,-.015,8,PI*.6);
    if(o.drive){b.m('cloth',cl);for(const e of[1,-1]){b.bar([e*.2*s,.42*s,.02],[e*.23*s,.2*s,.2],.045,6);b.bar([e*.23*s,.2*s,.2],[e*.14*s,.27*s,.42],.036,6)}}})}
const seat=(B,x,y,z,w=.5,h=.6,c=0x3a322b)=>{B.m('seat',c).rb(w,.14,.48,.05,x,y,z);B.rb(w,h,.12,.045,x,y+h*.45,z-.25,-.16)};
const swheel=(B,x,y,z,r,t)=>B.m('black').add(new THREE.TorusGeometry(r,.014,4,14).rotateX(t).translate(x,y,z));

// ================= легковая: классика с хромом =================
const S0={ZF:1.98,ZR:-1.98,belt:.925,ax:[1.36,-1.064]};
const sHi=z=>z>.72?lerp(.925,.872,(z-.72)/1.26):z<-1.25?lerp(.925,.90,(-1.25-z)/.73):.925;
const sX=(y,z)=>{const c=.04,d=Math.min(S0.ZF-z,z-S0.ZR);return .802-.10*Math.max(0,y-.70)-(y<.52?(.52-y)*(.52-y)*.55:0)+.006*Math.exp(-Math.pow((y-.735)/.012,2))-.050*sst(.7,2.0,z)-.045*sst(-.9,-2.0,z)-(d<c?c-Math.sqrt(Math.max(0,c*c-(c-d)*(c-d))):0)};
const sedanA=()=>get('sedA',()=>Atlas(2048,1024,A=>{const s=A.reg('side',0,0,2048,650,-2.08,.16,2.08,1.48);
    s.grad(0,.16,0,.5,[[0,'#8f8b88'],[1,'#ffffff']]);
    const d1=[[.60,.93],[.615,.70],[.60,.42],[.585,.285],[-.265,.285],[-.265,.93]],d2=[[-.265,.285],[-.665,.285],[-.675,.40],[-.73,.52],[-.80,.61],[-.93,.70],[-.985,.80],[-.975,.93]];s.seam(d1).seam(d2).seam([[-2,.262],[2,.262]]).seam([[.76,.93],[.775,.66]],0,.004).seam([[-.265,.93],[-.262,1.39]],0,.005);
    s.line([[-1.9,.735],[1.94,.735]],.012,'rgba(0,0,0,.16)');s.line([[-1.92,.50],[1.94,.50]],.02,'rgba(0,0,0,.10)','#888');
    // замки
    s.rect(.0,.0,.0,.0,'#000');for(const x of[-.16,-.88])s.rect(x-.075,.795,.15,.045,'rgba(0,0,0,.55)','#444');s.on((g,z)=>{g.strokeStyle=z?'#333':'rgba(0,0,0,.7)';g.lineWidth=.005;g.beginPath();g.arc(-1.42,.78,.075,0,7);g.stroke()});
    const t=A.reg('top',0,654,1000,366,-2.08,-.85,2.08,.85);t.seam([[.80,-.70],[1.93,-.675],[1.955,-.62],[1.955,.62],[1.93,.675],[.80,.70],[.80,-.70]]).seam([[-1.30,-.66],[-1.95,-.64],[-1.95,.64],[-1.30,.66],[-1.30,-.66]]);
    for(const e of[1,-1])t.line([[.86,e*.36],[1.93,e*.33]],.02,'rgba(0,0,0,.12)','#999');
    const f=A.reg('front',1010,654,480,200,-.85,.20,.85,.95);f.seam([[-.7,.46],[.7,.46]]);const r=A.reg('rear',1500,654,480,200,-.85,.20,.85,.95);r.seam([[-.62,.93],[-.62,.52],[.62,.52],[.62,.93]]).rect(-.05,.56,.1,.03,'rgba(0,0,0,.6)');
    common(A,1010,860);wood(A.reg('wood',1850,860,150,104,0,0,1,.6),1,.6,'#6b3f22');A.reg('sack',1850,968,100,50,0,0,1,.5).on((g,z)=>{const r=rng(3);g.fillStyle=z?'#999':'#a08a62';g.fillRect(0,0,1,.5);for(let i=0;i<50;i++){g.fillStyle=`rgba(${z?'255,255,255':'60,45,25'},${.1+r()*.2})`;g.fillRect(i/50,0,.008,.5);g.fillRect(0,i/100,1,.004)}})}));
function sedanGeo(rack){const A=sedanA(),R=A.R,B=Bld(A),G=Bld(),{ZF,ZR}=S0,r=rng(11);const uvS=P=>R.side.uv(P[2],P[1]),uvT=P=>R.top.uv(P[2],P[0]);
  const ar=S0.ax.map((u,i)=>({u,y:.30,R:.365,top:i?.60:.655})),us=[...[0,.006,.018,.04].flatMap(d=>[ZR+d,ZF-d]),...arr(-1.8,1.8,8)],ys=[.2,.30,.42,.52,.70,.722,.735,.748,.80,.93];
  const cs=cols(us,z=>.235+(Math.abs(z)>1.7?.06:0),sHi,ar);
  B.both(()=>{B.m('paint').skin(cs,ys,(z,y)=>[sX(y,z),y,z],[1,0,0],uvS);for(const a of ar)arch(B,a,sX,.42);
    // боковина крыши с окнами
    const f=(z,y)=>[lerp(.748,.590,(y-.90)/.485),y,z],tr=[.014,.006,'chrome'];
    B.m('paint').panel(rnd2([[.80,.90],[.80,.925],[.255,1.385],[-.93,1.385],[-1.29,.925],[-1.29,.90]],[0,.02,.05,.06,.02,0]),[rnd2([[.655,.965],[.185,1.350],[-.225,1.350],[-.225,.965]],[.025,.03,.03,.03]),rnd2([[-.305,.965],[-.305,1.350],[-.76,1.350],[-.955,1.10],[-.985,.965]],[.03,.03,.05,.08,.03])],f,{out:[1,0,0],uv:uvS,trim:tr,glass:G});
    B.m('black').at(0,0,0,0,0,0,b=>{b.bar([f(.40,.965)[0]+.002,.965,.40],[f(.40,1.17)[0]+.002,1.175,.40],.011,5)});
    B.m('chrome').tube([[.752,.930,.74],[.754,.934,.2],[.754,.934,-1.24]],.007,5);// подоконная полоса
    B.m('chrome',0x9fa3a3).tube([[.735,.965,.80],[.60,1.385,.275],[.592,1.402,.2],[.592,1.402,-.90],[.61,1.375,-.965],[.735,.955,-1.315]],.010,5,3);
    // молдинг, ручки, зеркало
    B.m('black').rb(.018,.034,3.46*.29,.006,sX(.585,.18)+.004,.585,.18);B.rb(.018,.034,.37,.006,sX(.585,-.49)+.004,.585,-.49);
    for(const z of[-.16,-.88]){B.m('chrome').rb(.022,.022,.135,.008,sX(.82,z)+.022,.825,z);B.rb(.02,.03,.03,.006,sX(.82,z)+.01,.82,z+.055)}
    B.m('chrome').bar([.735,.945,.60],[.80,.985,.60],.008);B.m('black').rb(.155,.10,.05,.018,.862,1.005,.60);B.m('chrome',0xaab4bb,.05).pl(.13,.078,.862,1.005,.572,PI);
    // брызговики
    for(const a of S0.ax)B.m('rubber').box(.17,.20,.008,.68,.22,a-.375,.1);
    // задний фонарь, передний поворотник
    B.m('black').rb(.40,.170,.03,.01,.52,.735,ZR-.004);B.m('lens').add(new THREE.PlaneGeometry(.375,.148).rotateY(PI).translate(.52,.735,ZR-.021),{at:(s,t)=>R.tail.at(1-s,t)});B.m('chrome').frame(.40,.17,.012,.016,.52,.735,ZR-.02);
    B.m('chrome').frame(.225,.180,.012,.03,.505,.735,ZF+.012);B.m('lens').add(new THREE.PlaneGeometry(.205,.158).translate(.505,.735,ZF+.018),R.headR);
    B.rb(.085,.158,.05,.012,.672,.735,ZF-.004,0,.12,0,R.amber);
    B.m('black').rb(.05,.10,.10,.012,.73,.455,ZF+.055);B.rb(.05,.10,.10,.012,.73,.455,ZR-.055)});
  // торцы
  const fc=(z,d,uv)=>B.m('paint').patch([-1,-.8,-.4,0,.4,.8,1],[.30,.38,.46,.6,.8,sHi(z)],(t,y)=>[t*sX(y,z),y,z+d*.012*(1-t*t)],[0,0,d],uv);fc(ZF,1,P=>R.front.uv(P[0],P[1]));fc(ZR,-1,P=>R.rear.uv(P[0],P[1]));
  // капот и багажник
  const tt=[-1,-.99,-.97,-.94,-.85,-.55,-.45,-.40,0,.40,.45,.55,.85,.94,.97,.99,1],deck=(z0,z1,k0,k1,bu)=>{const zs=[...(k0?[0,.004,.012,.025]:[0]).map(d=>z0+d),...arr(z0+.05,z1-.05,5),...(k1?[.025,.012,.004,0]:[0]).map(d=>z1-d)];
    B.m('paint').patch(tt,zs,(t,z)=>{const X=sX(sHi(z),clamp(z,ZR+.04,ZF-.04)),d=(1-Math.abs(t))*X;return[t*X,sHi(z)+Math.min(fil(d,.03),k0?fil(z-z0,.03):9,k1?fil(z1-z,.03):9)-.002+(k0?sst(z0,z0+.12,z):1)*(k1?sst(z1,z1-.12,z):1)*.014*(1-t*t)+bu*(1-sst(.42,.47,Math.abs(t)))*sst(z1,z1-.12,z),z]},[0,1,0],uvT)};
  deck(.70,ZF,0,1,.014);deck(ZR,-1.20,1,0,.006);
  // лобовое и заднее стекло: рамка и дуга
  const ws=(z0,z1,y0,y1,x0,x1,d,trim)=>{const f=(x,q)=>{const b=1-Math.pow(x/.75,2);return[x,lerp(y0,y1,q),lerp(z0,z1,q)+d*.045*b]};B.m('paint').panel(rnd2([[-x0,0],[x0,0],[x1,1],[-x1,1]],.001,1),[rnd2([[-x0+.045,.07],[x0-.045,.07],[x1-.045,.93],[-x1+.045,.93]],.05,5)],f,{out:[0,.5,d],max:.24,trim:[.020,.009,'rubber'],glass:G,dep:.018})};
  ws(.80,.235,.915,1.386,.745,.588,1);ws(-1.30,-.92,.915,1.386,.745,.588,-1);
  // крыша
  const zz=[-.965,-.96,-.945,-.915,-.6,-.35,-.1,.18,.240,.260,.265];B.m('paint').patch(tt,zz,(t,z)=>{const d=(1-Math.abs(t))*.592;return[t*.592,1.374+Math.min(fil(d,.044),fil(z+.965,.044),fil(.265-z,.044))+.026*(1-t*t),z+(z>.2?.050*(1-t*t):z<-.9?-.050*(1-t*t):0)]},[0,1,0],P=>R.side.uv(0,1.45));
  // морда: чёрная решётка с хромом
  B.m('dark').rb(1.44,.185,.03,.01,0,.735,ZF+.0);B.m('lens').add(new THREE.PlaneGeometry(.74,.150).translate(0,.735,ZF+.0165),R.mesh);B.m('chrome').frame(.78,.180,.013,.032,0,.735,ZF+.014);for(let i=0;i<6;i++)B.m(i%2?'black':'chrome').box(.75,.008,.012,0,.673+i*.025,ZF+.024);for(const x of[-.19,.19])B.m('chrome').box(.012,.155,.014,x,.735,ZF+.026);
  // бамперы, номера
  for(const[z,d]of[[ZF+.075,1],[ZR-.075,-1]]){B.m('chrome',0x9da1a1,.42).patch(arr(-1,1,14),arr(-1,1,8),(t,a)=>[t*.79,.455+a*.055,z+d*(.035*Math.cos(a*1.5)-.05*Math.pow(Math.abs(t),6)-.02*t*t)],[0,0,d]);B.m('black').rb(1.40,.028,.02,.008,0,.455,z+d*.036);for(const x of[-.42,.42])B.m('black').rb(.06,.12,.05,.012,x,.455,z+d*.030);B.m('steel').box(1.3,.07,.05,0,.455,z-d*.035)}
  B.m('white').pl(.52,.112,0,.355,ZF+.062,0,R.plate);B.pl(.52,.112,0,.625,ZR-.026,PI,R.plate);B.m('chrome').rb(.12,.03,.04,.008,0,.70,ZR-.02);
  // низ, выхлоп, салон
  B.m('dark').box(1.35,.10,3.7,0,.27,0);B.m('steel').cyl(.02,.02,.25,'z',.42,.24,ZR+.02,8);B.box(.5,.08,.5,0,.24,.9);B.m('steel').bar([-.62,.30,S0.ax[1]],[.62,.30,S0.ax[1]],.04,8);
  B.m('dark',0x161412).rb(1.36,.16,.30,.04,0,.88,.64);B.box(1.36,.03,.40,0,.915,-1.12);for(const s of[1,-1]){seat(B,s*.34,.56,-.02,.48,.60);B.m('seat').rb(.22,.14,.07,.03,s*.34,1.13,-.30,-.1)}seat(B,0,.58,-.80,1.2,.56);swheel(B,.34,.90,.36,.18,-.45);man(B,.34,.60,-.10,r,{drive:1,h:1,s:.93});
  B.m('black').bar([.45,.945,.80],[.05,.985,.80],.006);B.bar([-.10,.945,.80],[-.5,.985,.80],.006);B.m('black').rb(1.3,.02,.10,.006,0,.915,.80);B.m('black').bar([-.68,.90,.92],[-.70,1.42,.72],.005,4);
  let hg=1.45;if(rack){const y=1.47;B.m('steel',0x5a5c5d);for(const x of[-.56,.56])B.bar([x,y+.03,-1.02],[x,y+.03,.32],.011);for(const z of arr(-1.02,.32,5))B.bar([-.56,y+.03,z],[.56,y+.03,z],.010);for(const x of[-.565,.565])for(const z of[-.85,-.35,.15])B.bar([x,y+.03,z],[x*1.06,y-.06,z],.009);
    // шкаф на спине, дверцы кверху
    B.m('white',0xffffff,.45).rb(.62,.40,1.72,.012,.20,y+.25,-.38,0,.04,0,R.wood);B.m('dark',0x20140c).box(.006,.004,1.66,.20,y+.452,-.38,0,.04);B.m('chrome',0x9a8250).box(.012,.014,.10,.16,y+.456,-.2);B.box(.012,.014,.10,.24,y+.456,-.2);for(const x of[-.05,.45])for(const z of[-1.255])B.m('white',0x5a3218).cyl(.018,.026,.12,'z',x,y+.12+.2*(x>0),z,8);
    // мешки с картошкой и стул вверх ногами
    const sk=(x,yy,z,a)=>B.at(x,yy,z,0,a,0,b=>{b.m('load').patch(arr(0,PI*2,14),arr(0,1,7),(p,v)=>{const w=Math.pow(Math.sin(PI*clamp(v*.93+.035,0,1)),.42),q=1+.07*Math.sin(p*3+v*9+x*9)+.05*Math.sin(v*17+p*5);return[Math.cos(p)*.17*w*q,Math.sin(p)*.12*w*q,(v-.5)*.66]},[-1,0,0],(P,p,v)=>R.sack.at(p/6.29,v))});sk(-.32,y+.15,-.05,.06);sk(-.33,y+.15,-.70,-.08);sk(-.30,y+.37,-.36,.12);
    B.m('white',0x7d4a26,.5);B.at(.22,y+.47,.12,0,.25,0,b=>{b.rb(.40,.035,.40,.012,0,0,0);for(const x of[-.17,.17])for(const z of[-.17,.17])b.bar([x,0,z],[x*1.15,.42,z*1.15],.015);b.bar([-.18,.2,.18],[.18,.2,.18],.009)});
    B.m('load',0xb7a883);for(const z of[-1.0,-.45,.02])B.tube([[.60,y,z],[.545,y+.40,z],[.50,y+.468,z],[.20,y+.472,z+.02],[-.12,y+.47,z],[-.36,y+.49,z-.02],[-.52,y+.25,z],[-.59,y,z]],.008,5,2);hg=1.98}
  const T=[];for(const s of[1,-1])T.push(s);
  return{geo:B.geo(),glass:G.geo(),axles:S0.ax.map(z=>[.690,z]),wg:()=>axle(.672,.298,.165,.172,'car',0x9c9f9f),R:.298,len:4.13,wid:1.62,hgt:hg,
    lights:lamps(T.flatMap(s=>[['head',.19,.145,s*.505,.735,ZF+.023],['tail',.09,.12,s*.462,.735,ZR-.026,PI]])),brake:lamps(T.map(s=>['brake',.095,.135,s*.555,.735,ZR-.027,PI])),bl:[1,-1].map(s=>lamps([['amber',.075,.14,s*.674,.735,ZF+.026,s*.12],['amber',.09,.135,s*.664,.735,ZR-.027,PI]]))}}

// ================= общий выпуск =================
const VAR={sedan:6,gazel:3,truck:7,bus:2,tractor:2,dps:2,six:4},KIT={};
const SEDP=[0xb9a88a,0x4a0f14,0x1f4470,0xc9cac4,0x2d4a35,0x8a8f7a];
KIT.sedan=v=>({...get('sedG'+(v===5),()=>sedanGeo(v===5)),mat:body(SEDP[v],sedanA(),[1.36,-1.064,.30,.365],[[.0,.6,.62,-2.05],[.02,.8,.62,-2.05],[-.02,.5,.6,-2.05],[.05,1,.65,-2.05],[0,.7,.6,-2.05],[.04,1,.62,-2.05]][v]),mass:1050});
// ================= шестёрки дрифт-бригады: кузов, колёса и водители из Blender (shest.js) =================
// 0 вишнёвая, 1 белая с чёрным капотом, 2 зелёная с полосой БОКОМ, 3 охра с дверью в грунтовке. Размеры тела столкновений прежние
KIT.six=v=>window.SHEST?{...SHEST.kit(v,lamps,GC),len:4.17,wid:1.61,hgt:1.40,mass:1030}:KIT.sedan(v);
// ---------- кузов по кольцу: скруглённый прямоугольник в плане, s от середины морды к середине кормы (s<0 — зеркально)
const ring=(hl,hw,rf,rr,zc=0)=>{const a=hw-rf,b=a+rf*PI/2,c=b+2*hl-rf-rr,d=c+rr*PI/2,e=d+hw-rr;
  const pos=(q,o)=>{const s=Math.abs(q);let x,z,nx=0,nz=0;if(s<a){x=s;z=hl;nz=1}else if(s<b){const t=(s-a)/rf;nx=Math.sin(t);nz=Math.cos(t);x=a+rf*nx;z=hl-rf+rf*nz}else if(s<c){x=hw;z=hl-rf-(s-b);nx=1}else if(s<d){const t=(s-c)/rr;nx=Math.cos(t);nz=-Math.sin(t);x=hw-rr+rr*nx;z=-hl+rr+rr*nz}else{x=hw-rr-(s-d);z=-hl;nz=-1}return[(x-nx*o)*(q<0?-1:1),z-nz*o+zc]};
  const brk=(st=.5)=>[...arr(0,a,2),...arr(a,b,7).slice(1),...arr(b,c,Math.ceil((c-b)/st)).slice(1),...arr(c,d,rr>.15?7:4).slice(1),...arr(d,e,2).slice(1)];return{a,b,c,d,e,pos,brk,s:z=>b+hl-rf-(z-zc),z:s=>zc+hl-rf-(s-b)}};
const dome=(B,rg,y0,o0,h,L,uv,n=2.6,zc=0)=>B.patch(rg.brk(.7),[0,.004,.015,.04,.08,.15,.3,.55,1],(s,t)=>{const p=rg.pos(s,o0),k=Math.pow(1-t,n);return[p[0]*(1-t),y0+h*Math.pow(1-k,1/n),lerp(p[1],clamp(p[1],zc-L,zc+L),t)]},[.3,1,0],uv);
const fender=(B,x0,x1,y,z,R,a0,a1,mt='black',c)=>{B.m(mt,c).patch(arr(a0,a1,12),[x0,x1],(a,x)=>[x,y+R*Math.sin(a),z+R*Math.cos(a)],[0,1,0]);B.patch(arr(a0,a1,12),[0,1],(a,v)=>[x1,y+(R-v*.045)*Math.sin(a),z+(R-v*.045)*Math.cos(a)],[1,0,0])};

// ================= газелька =================
const Z0={ZF:2.62,ZR:-2.66,ax:[1.74,-1.16]},gHi=z=>z>1.80?1.24-.20*Math.pow((z-1.80)/.82,1.25):1.24;
const gX=(y,z)=>{const df=Z0.ZF-z,dr=z-Z0.ZR,c=(d,r)=>d<r?r-Math.sqrt(Math.max(0,r*r-(r-d)*(r-d))):0;return .985-(y<.62?(.62-y)*(.62-y)*.45:0)-.03*Math.max(0,y-.95)-.085*sst(1.5,2.7,z)+.007*Math.exp(-Math.pow((y-.93)/.016,2))-c(df,.16)-c(dr,.05)};
const gU=(z,y)=>[gX(1.24,clamp(z,-2.5,1.8))-(y-1.24)*.105,y,z];
const gazA=v=>get('gazA'+v,()=>Atlas(2048,1536,A=>{const Y=['#ffffff'];for(const k of['L','R']){const l=k==='L',s=A.reg(k,0,l?0:540,1536,535,l?2.8:-2.8,.30,l?-2.8:2.8,2.25);s.grad(0,.3,0,.7,[[0,'#918d89'],[1,'#ffffff']]);
      s.seam([[1.60,1.22],[1.62,.95],[1.30,.70],[1.22,.46],[.32,.46],[.30,2.06],[1.02,2.06]]).seam([[-2.6,.43],[2.6,.43]]);s.line([[-2.62,.93],[2.3,.93]],.014,'rgba(0,0,0,.13)');s.rect(.36,1.05,.16,.055,'rgba(0,0,0,.6)','#444');
      if(!l){s.seam([[.24,2.02],[.24,.46],[-.62,.46],[-.70,.70],[-.86,.80],[-.86,2.02]],1);s.line([[-.9,1.20],[-2.45,1.20]],.03,'rgba(0,0,0,.55)','#333');s.rect(.02,1.05,.16,.055,'rgba(0,0,0,.6)','#444')}
      if(v!==1)for(const q of[[-.95,-1.70],[-1.80,-2.52],...(l?[[.15,-.85]]:[])])s.on((g,z)=>{g.strokeStyle=z?'#777':'rgba(0,0,0,.10)';g.lineWidth=.02;g.strokeRect(q[1],1.34,q[0]-q[1],.62)});
      if(v===1){s.fill([[-2.7,.80],[1.5,.80],[1.5,.90],[-2.7,.90]],'#23211f');for(let i=0;i<21;i++)s.fill([[-2.7+i*.2,.80],[-2.6+i*.2,.80],[-2.6+i*.2,.85],[-2.7+i*.2,.85]],'#fff').fill([[-2.6+i*.2,.85],[-2.5+i*.2,.85],[-2.5+i*.2,.90],[-2.6+i*.2,.90]],'#fff');s.text('МАРШРУТНОЕ ТАКСИ',l?-1.0:-1.62,1.05,.13,'#1a1816','800','center',0,1.4)}
      if(v===2){const c=-1.08;s.fill([[.2,1.30],[-2.55,1.30],[-2.55,2.03],[.2,2.03]],'#1d5fa8');s.text('ОКНА ЗА ДЕНЬ',c,1.76,.40,'#ffffff','900','center',0,2.55).text('утром дыра, вечером окно',c,1.43,.17,'#ffd84a','700','center',0,2.5);s.text('т. 8-900-ПОЗВОНИ-САМ',c+.1,1.08,.15,'#1d5fa8','800','center',0,2.3)}
      if(v===0){s.text('ГРУЗ МЕЛКИЙ, ДУША ШИРОКАЯ',-1.5,1.13,.10,'#8d2a20','700','center',0,1.9)}
      const r=rng(l?5:9);s.on((g,z)=>{if(z)return;for(let i=0;i<26;i++){g.strokeStyle=`rgba(40,36,32,${.10+r()*.2})`;g.lineWidth=.002+r()*.004;const x=-2.6+r()*4.6,y=.5+r()*.9;g.beginPath();g.moveTo(x,y);g.lineTo(x+(r()-.5)*.5,y+(r()-.5)*.04);g.stroke()}})}
    const r=A.reg('rear',1540,0,500,540,1.0,.30,-1.0,2.25);r.grad(0,.3,0,.7,[[0,'#918d89'],[1,'#fff']]).seam([[0,.46],[0,2.05]]).seam([[-.88,.46],[.88,.46],[.88,2.05],[-.88,2.05]],1);for(const e of[1,-1]){r.rect(e*.16-.03,.95,.06,.16,'rgba(0,0,0,.65)','#333');for(const y of[.6,1.1,1.8])r.rect(e*.9-.035,y,.07,.10,'rgba(0,0,0,.35)','#999')}
    if(v===2)r.text('ОКНА',.46,1.70,.30,'#1d5fa8','900','center',0,.75).text('ДВЕРИ',-.46,1.70,.30,'#1d5fa8','900','center',0,.75).text('и форточки',.46,1.44,.15,'#c23a22','700','center',0,.75).text('по дружбе',-.46,1.44,.15,'#c23a22','700','center',0,.75);if(v===0)r.text('помой меня',-.42,1.55,.17,'rgba(60,54,48,.75)','italic 500','center',-.08,.8);
    const f=A.reg('front',1540,545,500,200,-1,.40,1,1.2);f.seam([[-.72,1.02],[.72,1.02]]);
    const sg=A.reg('sign',1540,750,500,150,0,0,1.5,.45);sg.rect(0,0,1.5,.45,'#efe9d6').rect(.02,.02,.30,.41,'#b3201b').text('322',.17,.23,.24,'#fff','900').text('Балашиха - Ногинск',.91,.29,.20,'#17171a','800','center',0,1.12).text('через не хочу',.91,.10,.12,'#8d2a20','700');
    common(A,0,1100,['М 418 АХ','А 322 УЕ','О 777 КН'][v],['50','150','190'][v]);A.reg('sill',860,1100,60,60,0,0,1,1)}));
function gazGeo(v){const A=gazA(v),R=A.R,B=Bld(A),G=Bld(),{ZF,ZR}=Z0,r=rng(21+v),tx=v===1;const uS=(P,a,b,s)=>(s>0?R.L:R.R).uv(P[2],P[1]);
  const ar=Z0.ax.map((u,i)=>({u,y:.36,R:.43,top:i?.745:.785})),cs=cols([...[0,.004,.014,.03,.05].map(d=>ZR+d),...arr(-2.5,2.3,9),...[.16,.11,.07,.04,.018,.005,0].map(d=>ZF-d)],z=>.38,gHi,ar);
  B.both(sd=>{B.m('paint').skin(cs,[.3,.42,.52,.62,.85,.905,.93,.955,1.05,1.24],(z,y)=>[gX(y,z),y,z],[1,0,0],uS);for(const a of ar)arch(B,a,gX,.45);
    const win=[rnd2([[1.585,1.31],[1.00,1.965],[.40,1.965],[.40,1.31]],[.05,.06,.04,.04])];if(tx)for(const[a,b]of[[.16,-.74],[-.94,-1.66],[-1.80,-2.50]])win.push(rect(b,1.36,a,1.96,.07));
    B.m('paint').panel([[-2.61,1.228],[1.80,1.228],[1.02,2.08],[-2.61,2.08]],win,gU,{out:[1,0,0],uv:uS,trim:[.022,.006,'rubber'],glass:G});
    const xr=gU(-2.6,1.24)[0];B.m('paint').patch(arr(0,PI/2,4),[1.24,2.08],(a,y)=>[gU(-2.61,y)[0]-.05+.05*Math.cos(a),y,-2.61-.05*Math.sin(a)],[1,0,-1]);
    B.m('black').bar([gU(1.18,1.31)[0]+.002,1.31,1.18],[gU(1.18,1.75)[0]+.002,1.765,1.18],.012,5);
    B.m('black').rb(.024,.07,1.5,.008,gX(.70,.4)+.004,.70,.32);for(const z of tx?[.44]:[.44])B.rb(.03,.035,.14,.01,gX(1.08,z)+.012,1.078,z);
    B.m('black').rb(.10,.28,.17,.03,1.13,1.42,1.60);B.bar([.95,1.34,1.58],[1.12,1.36,1.60],.014);B.bar([.94,1.50,1.50],[1.12,1.50,1.60],.012);B.m('chrome',0xaab4bb,.05).pl(.08,.23,1.13,1.42,1.512,PI);
    for(const a of Z0.ax)B.m('rubber').box(.22,.30,.01,.82,.32,a-.46,.06);
    // фара с поворотником, задний фонарь столбиком
    B.m('black').rb(.42,.22,.06,.02,.655,.865,ZF-.028,0,.10);B.m('lens').rb(.27,.175,.05,.018,.585,.865,ZF-.005,0,.06,0,R.headR);B.rb(.10,.175,.05,.018,.785,.865,ZF-.028,0,.42,0,R.amber);
    B.m('black').rb(.125,.44,.03,.012,.895,.93,ZR-.004);B.m('lens').pl(.10,.18,.895,1.03,ZR-.021,PI,R.red);B.pl(.10,.11,.895,.88,ZR-.021,PI,R.amber);B.m('chrome',0xd6d8d6).pl(.10,.08,.895,.775,ZR-.021,PI);
    seat(B,sd*0+.48,.92,.80,.50,.66,0x33353a);if(tx||sd>0)man(B,.48,.98,.74,r,{drive:sd>0,s:1.02})});
  for(const[z,d,k]of[[ZF,1,'front'],[ZR,-1,'rear']])B.m('paint').patch(arr(-1,1,8),[.42,.55,.7,.85,.95,gHi(z)],(t,y)=>[t*gX(y,z),y,z+d*.03*(1-t*t)*(d>0?1:0)],[0,0,d],P=>R[k].uv(P[0],P[1]));
  const w=y=>gU(-2.6,y)[0]-.05;B.m('paint').panel([[-w(1.24),1.24],[w(1.24),1.24],[w(2.08),2.08],[-w(2.08),2.08]],v===0||tx?[rect(-.80,1.36,-.10,1.92,.07),rect(.10,1.36,.80,1.92,.07)]:[],(x,y)=>[x,y,ZR],{out:[0,0,-1],uv:P=>R.rear.uv(P[0],P[1]),glass:G,trim:[.022,.006,'rubber']});
  const tt=[-1,-.995,-.98,-.95,-.9,-.8,-.5,0,.5,.8,.9,.95,.98,.995,1];
  B.m('paint').patch(tt,[1.74,1.80,1.95,2.12,2.28,2.42,2.52,2.57,2.60,2.614,2.62],(t,z)=>{const X=gX(gHi(z),z),d=(1-Math.abs(t))*Math.max(X,.5);const f=Math.min(fil(d,.05),fil(ZF-z,.05));return[t*X,gHi(z)+f-.002+f/.05*(.05*(1-t*t)+.012*(1-sst(.50,.60,Math.abs(t)))),z+.03*(1-t*t)*sst(2.4,2.62,z)]},[0,1,0],P=>R.front.uv(P[0],1.15));
  B.m('paint').patch(tt,[ZR,ZR+.006,ZR+.025,ZR+.06,-2.3,...arr(-2.0,.6,9),.9,.98,1.02,1.045,1.05],(t,z)=>{const X=.898,d=(1-Math.abs(t))*X,f=Math.min(fil(d,.10),fil(z-ZR,.09),fil(1.05-z,.07));return[t*X,2.07+f+f/.1*(.045*(1-t*t)+(v===1?0:.006*Math.max(0,Math.sin(z*9))*(1-sst(.7,.85,Math.abs(t))))),z+.075*(1-t*t)*sst(.4,1.05,z)]},[0,1,0],P=>R.rear.uv(.45,1.3));
  // лобовое
  {const f=(x,q)=>[x,lerp(1.245,2.085,q),lerp(1.80,1.02,q)+.10*(1-Math.pow(x/.94,2))*lerp(.8,.8,q)];B.m('paint').panel([[-.945,0],[.945,0],[.895,1],[-.895,1]],[rnd2([[-.86,.06],[.86,.06],[.815,.93],[-.815,.93]],.09,5)],f,{out:[0,.4,1],max:.28,trim:[.026,.010,'rubber'],glass:G,dep:.02});B.m('black').patch(arr(-1,1,10),[0,1],(t,q)=>[t*.90,1.262-.004*q,1.79+q*.09+.09*(1-t*t)],[0,1,.2]);
    for(const x of[.45,-.30])B.bar([x,1.29,1.87],[x-.42,1.335,1.84],.008)}
  // решётка и бампер из пластика
  B.m('black').rb(.92,.20,.07,.03,0,.865,ZF+.012);B.m('lens').pl(.84,.14,0,.865,ZF+.049,0,R.mesh);B.m('alu').rb(.10,.05,.02,.01,0,.865,ZF+.055);
  {const br=ring(2.64,.93,.17,.05,-.02),e=br.b+.34;B.m('black',0x2b2c2e,.7).patch(arr(-e,e,26),arr(-1,1,6),(t,a)=>{const w=Math.min(1,(e-Math.abs(t))/.07),p=br.pos(t,.03-w*(.055+.05*Math.sqrt(Math.max(0,1-a*a*.98))));return[p[0],.54+a*.125,p[1]]},[0,0,1])}B.m('dark').box(.9,.07,.02,0,.50,ZF+.095);for(const x of[-.62,.62])B.m('lens').add(new THREE.CircleGeometry(.05,12).translate(x,.53,ZF+.104),R.headC);
  B.m('steel').rb(1.9,.13,.10,.02,0,.50,ZR-.06);B.m('black').rb(1.86,.03,.12,.01,0,.572,ZR-.06);B.m('white').pl(.52,.112,0,.50,ZR-.115,PI,R.plate);B.pl(.52,.112,0,.66,ZF+.118,0,R.plate);
  B.m('dark').box(1.5,.14,5.0,0,.42,0);B.m('steel').cyl(.10,.10,.7,'z',-.5,.34,-.3,10);B.bar([-.8,.36,Z0.ax[1]],[.8,.36,Z0.ax[1]],.055,8);B.cyl(.11,.11,.2,'z',0,.36,Z0.ax[1],10);
  B.m('dark',0x17171a).rb(1.72,.26,.42,.05,0,1.18,1.62);swheel(B,.48,1.24,1.25,.20,-.75);
  if(tx){B.m('white').box(1.10,.33,.012,-.15,2.02,.92);B.m('white').at(-.40,1.44,1.66,-.55,0,0,b=>b.pl(.78,.235,0,0,0,0,R.sign));B.both(()=>{for(const z of[-.25,-1.1,-2.0]){seat(B,.52,.92,z,.80,.60,0x5a4a35);for(const x of[.30,.70])if(r()<.72)man(B,x,.98,z-.05,r,{s:.98})}});
    B.right(()=>B.m('white').at(gU(-1.3,1.12)[0]+.009,1.13,.95,0,0,0,b=>b.add(new THREE.PlaneGeometry(.60,.18).rotateY(PI/2),{at:(s,t)=>R.sign.at(1-s,t)})))}
  else B.m('dark',0x4a4640).box(1.72,.9,.03,0,1.55,.22);// перегородка фургона
  const S=[1,-1];return{geo:B.geo(),glass:G.geo(),axles:Z0.ax.map(z=>[.83,z]),wg:()=>axle(.80,.34,.19,.20,'car',0xb9bcbc),R:.34,len:5.5,wid:2.08,hgt:2.22,lights:lamps(S.flatMap(s=>[['head',.22,.13,s*.585,.865,ZF+.024,s*.06],['tail',.085,.075,s*.895,1.075,ZR-.024,PI]])),brake:lamps(S.map(s=>['brake',.09,.085,s*.895,.99,ZR-.024,PI])),bl:S.map(s=>lamps([['amber',.085,.14,s*.796,.865,ZF-.002,s*.42],['amber',.09,.095,s*.895,.88,ZR-.024,PI]]))}}
KIT.gazel=v=>({...gazGeo(v),mat:body([0xc4c7c5,0xc78a10,0xc9cbc8][v],gazA(v),[1.74,-1.16,.36,.43],[[.04,.8,.95,-2.66],[-.02,.6,.8,-2.66],[-.02,.4,.8,-2.66]][v]),mass:2600});

// ================= фура =================
const TK={cz:6.55,ax:[6.30,2.70,-3.20,-4.50,-5.80],T0:-7.62,T1:5.08},cabR=ring(1.10,1.22,.22,.05,6.55),cOff=y=>y>1.92?.12*(y-1.92)/1.0:y<1.1?.02*(1.1-y):0;
const cabUV=R=>(P,s,y)=>R.cab.uv(Math.abs(s),y);
const AD=[['#1f4f86','ВЕЗУ ЧТО ДАЛИ','#d9a92b','а что дали, не сказали','#ffffff'],['#d9d6cc','ПЕЛЬМЕНИ ДАЛЬНЕГО СЛЕДОВАНИЯ','#a51f1a','варить не раньше Владивостока','#2d2d30'],['#2f6b45','НЕ ОБГОНЯЙ, САМ НЕ ЗНАЮ КУДА ЕДУ','#d6d3c8','ООО «Куда-нибудь»','#ffe07a'],['#7a2622','ТИХО: ВНУТРИ СПИТ ДИВАН','#d8c7a2','перевозка мебели и тайн','#ffffff'],null,
  ['#c20f14','ПРОСТО КВАС','#fffaf0','настоян на пробках и терпении','#ffd772'],['#c20f14','ПРОСТО КВАС','#fffaf0','одна кружка, и ты уже в валенках','#ffd772']];
// --- праздничные фуры «Просто квас» (варианты 5 и 6): рисунок борта, лампочки, подсветка
const FEST={uT:U.t,H:{value:700},nt:{value:1},fd:{value:.004}},fest=v=>v>4;
// надпись: каждая буква чуть пляшет, тёмная подложка и снежные шапки сверху
function festWord(g,t,x,y,h,w,o={}){g.save();g.translate(x,y);g.scale(1,-1);const k=h/100;g.scale(k,k);g.font='900 118px "Arial Black","Helvetica Neue",Arial,sans-serif';g.textAlign='left';g.textBaseline='alphabetic';const W=[...t].map(c=>c===' '?46:g.measureText(c).width-4),L=W.reduce((a,b)=>a+b,0),q=Math.min(1.25,w/k/L);g.scale(q,1);let X=-L/2;const P=[...t].map((c,i)=>{const p=[c,X+W[i]/2,((i*37)%5-2)*2.2,((i*53)%7-3)*.013,W[i]];X+=W[i];return p}).filter(p=>p[0]!==' ');g.lineJoin='round';
  const all=f=>{for(const[c,a,b,z,wd]of P){g.save();g.translate(a,b+42);g.rotate(z);f(c,-wd/2,wd);g.restore()}};
  all((c,a)=>{g.lineWidth=20;g.strokeStyle=g.fillStyle='#5b070b';g.strokeText(c,a+4,7);g.fillText(c,a+4,7)});all((c,a)=>{g.lineWidth=7;g.strokeStyle='#7d0b10';g.strokeText(c,a,0);g.fillStyle=o.col||'#fffaf0';g.fillText(c,a,0)});
  g.restore()}
// вязаный узор, как на свитере: ромбы и ёлочки в клетку
function festKnit(g,x0,x1,y,c,col,bg){const M=['0001000','0011100','0111110','1110111','0111110','0011100','0001000'],N=['0001000','0011100','0001000','0111110','0011100','1111111','0001000'];if(bg){g.fillStyle=bg;g.fillRect(x0,y-c,x1-x0,c*9)}g.fillStyle=col;const n=Math.round((x1-x0)/(c*9)),st=(x1-x0)/n;for(let k=0;k<n;k++){const m=k%2?N:M;m.forEach((s,j)=>{for(let i=0;i<7;i++)if(s[i]==='1')g.fillRect(x0+k*st+(i+1)*c,y+(6-j)*c,c*.9,c*.9)})}}
// румяный дед с кружкой: круг, шапка набекрень, борода, кружка с пеной
function festDed(g,x,y,R,v){g.save();g.translate(x,y);g.lineJoin='round';const el=(a,b,p,q,c,r=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(a*R,b*R,p*R,q*R,r,0,7);g.fill()},pt=(P,c,w,s)=>{g.beginPath();P.forEach((q,i)=>q.length>2?g.bezierCurveTo(...q.map(e=>e*R)):i?g.lineTo(q[0]*R,q[1]*R):g.moveTo(q[0]*R,q[1]*R));if(c){g.closePath();g.fillStyle=c;g.fill()}if(w){g.lineWidth=w*R;g.strokeStyle=s;g.stroke()}};
  el(0,0,1.06,1.06,'#5b070b');el(0,0,1.01,1.01,'#ffd772');el(0,0,.93,.93,'#1d5a4a');for(let i=0;i<22;i++){const a=i*2.4,q=.25+.62*((i*29)%17)/17;el(Math.cos(a)*q,Math.sin(a)*q,.022,.022,'#e8f3ee')}
  g.save();g.beginPath();g.arc(0,0,.93*R,0,7);g.clip();pt([[-.95,-1.1],[-.95,-.55,-.6,-.42,-.35,-.40],[.35,-.40],[.6,-.42,.95,-.55,.95,-1.1]],'#1f4f9a');g.restore();
  // борода и усы
  pt([[-.50,.10],[-.72,-.35,-.42,-.95,0,-1.0],[.42,-.95,.72,-.35,.50,.10]],'#f6f3ec',.035,'#8d8578');for(const a of[-.36,-.18,0,.18,.36])pt([[a,-.28],[a*1.1,-.5,a*.6,-.6,a*.75,-.78]],0,.022,'#cfc7b8');
  // лицо
  pt([[-.44,.34],[-.50,-.02,-.30,-.24,0,-.24],[.30,-.24,.50,-.02,.44,.34]],'#f2b48c');el(-.29,.0,.14,.11,'#e2543f');el(.29,.0,.14,.11,'#e2543f');el(-.29,.03,.06,.04,'#f08a70');el(.29,.03,.06,.04,'#f08a70');
  for(const s of[-1,1]){pt([[s*.25,.13],[s*.21,.21,s*.13,.21,s*.09,.13]],0,.04,'#2a1a14');pt([[s*.30,.27],[s*.22,.35,s*.12,.33,s*.08,.28]],0,.06,'#f6f3ec')}
  pt([[0,-.06],[-.12,-.20,-.42,-.20,-.52,-.02],[-.44,-.30,-.14,-.34,0,-.20],[.14,-.34,.44,-.30,.52,-.02],[.42,-.20,.12,-.20,0,-.06]],'#ffffff',.022,'#a59c8c');pt([[-.09,-.27],[-.05,-.36,.05,-.36,.09,-.27]],'#8c1f1a');el(0,.03,.115,.10,'#d8402f');el(-.03,.06,.035,.028,'#f79c86');
  // шапка
  pt([[-.50,.40],[-.44,.95,.10,1.02,.42,.78],[.62,.66,.70,.45,.74,.28],[.60,.42,.52,.42,.48,.40]],'#d3151c',.03,'#7d0b10');for(let i=0;i<9;i++)el(-.46+i*.115,.37+.05*Math.sin(i*.8),.095,.085,'#fbf8f0');el(.76,.22,.12,.12,'#fbf8f0');
  // кружка в варежке
  const m=v?-1:1;g.scale(m,1);pt([[.38,-.30],[.36,-.80],[.80,-.80],[.78,-.30]],'#9a5a22',.03,'#4a2608');for(const a of[.47,.58,.69])pt([[a,-.33],[a,-.78]],0,.018,'#6d3c12');for(const b of[-.42,-.70])pt([[.37,b],[.79,b]],0,.045,'#c9a24a');pt([[.79,-.40],[1.0,-.38,1.0,-.72,.80,-.70]],0,.07,'#7a4517');for(const[a,b,q]of[[.42,-.26,.09],[.54,-.21,.11],[.67,-.22,.10],[.75,-.28,.08],[.48,-.30,.09],[.62,-.29,.10]])el(a,b,q,q,'#fff6df');pt([[.70,-.30],[.74,-.44],[.77,-.30]],'#fff6df');el(.42,-.58,.13,.16,'#2f8a5a',.2);el(.50,-.47,.06,.09,'#2f8a5a',-.5);g.restore()}
const trkA=v=>get('trkA'+v,()=>Atlas(2048,1024,A=>{const r=rng(40+v),a=AD[v],W=12.7;const s=A.reg('side',0,0,2048,440,0,1.18,W,3.95);
    if(a){s.rect(0,1.1,W,3,a[0]);if(v===1){s.rect(0,1.18,W,.42,'#a51f1a').rect(0,1.62,W,.05,'#a51f1a');s.text(a[1],W/2+.55,2.72,.92,a[2],'900','center',0,10.6).text(a[3],W/2+.55,2.02,.44,a[4],'italic 700');
        // пельмени с глазами
        s.on((g,z)=>{if(z)return;for(const[x,y,k,q]of[[.95,2.75,.62,.12],[.98,1.95,.42,-.2]]){g.save();g.translate(x,y);g.rotate(q);g.fillStyle='#efe2c0';g.strokeStyle='#8a6b3c';g.lineWidth=.03;g.beginPath();for(let i=0;i<=40;i++){const t=i/40*PI*2,R=k*(1+.035*Math.cos(t*13));g.lineTo(Math.cos(t)*R*1.05,Math.sin(t)*R*.72)}g.closePath();g.fill();g.stroke();g.fillStyle='#d8c08c';g.beginPath();g.ellipse(0,.04,k*.72,k*.46,0,0,7);g.fill();g.fillStyle='#f3e8cb';g.beginPath();g.ellipse(0,.07,k*.68,k*.42,0,0,7);g.fill();g.fillStyle='#222';for(const e of[-.2,.2]){g.beginPath();g.ellipse(e*k,.12*k,.05*k,.08*k,0,0,7);g.fill()}g.lineWidth=.035;g.strokeStyle='#222';g.beginPath();g.arc(0,.02*k,.22*k,PI*1.15,PI*1.85);g.stroke();g.restore()}})}
      else if(v===2)s.text('НЕ ОБГОНЯЙ,',W/2,3.30,.98,a[2],'900','center',0,8.2).text('САМ НЕ ЗНАЮ КУДА ЕДУ',W/2,2.42,.96,a[2],'900','center',0,11.6).text(a[3],W/2,1.76,.36,a[4],'italic 700');
      else if(fest(v)){s.on((g,z)=>{if(z)return;const f=v===6,X=f?W-1.75:1.75;festKnit(g,0,W,1.70,.036,'#fffaf0','#a50c11');g.fillStyle='#ffd772';g.fillRect(0,1.635,W,.028);g.fillRect(0,1.995,W,.028);festDed(g,X,2.76,1.03,f);festWord(g,a[1],f?5.35:W-5.35,3.13,1.14,8.9)});s.text(a[3],v===6?5.35:W-5.35,2.20,.38,a[4],'italic 800','center',0,9)}
      else s.text(a[1],W/2,2.80,1.42,a[2],'900','center',0,11.4).text(a[3],W/2,1.80,.56,a[4],'italic 700');
      // складки, стойки, ремни, выгоревшие и грязные места
      s.on((g,z)=>{for(let i=0;i<=8;i++){const x=i*W/8,G=g.createLinearGradient(x-.25,0,x+.25,0);G.addColorStop(0,'rgba(0,0,0,0)');G.addColorStop(.45,z?'rgba(0,0,0,.35)':'rgba(0,0,0,.16)');G.addColorStop(.55,z?'rgba(255,255,255,.3)':'rgba(255,255,255,.12)');G.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=G;g.fillRect(x-.25,1.1,.5,3)}
        for(let i=0;i<(fest(v)?0:150);i++){const x=r()*W,y=1.2+r()*2.6,h=.3+r()*1.2;g.strokeStyle=r()<.5?`rgba(0,0,0,${.03+r()*.07})`:`rgba(255,255,255,${.02+r()*.07})`;g.lineWidth=.015+r()*.06;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+(r()-.5)*.3,y+h*.5,x+(r()-.5)*.35,y+h);g.stroke()}
        if(!z)for(let i=0;i<(fest(v)?0:90);i++){const x=r()*W,h=.3+r()*1.7,G=g.createLinearGradient(0,3.95,0,3.95-h);G.addColorStop(0,'rgba(38,32,26,.32)');G.addColorStop(1,'rgba(38,32,26,0)');g.fillStyle=G;g.fillRect(x,3.95-h,.015+r()*.05,h)}
        for(let i=0;i<26;i++){const x=.24+i*(W-.48)/25;g.fillStyle=z?'#ccc':'#16171a';g.fillRect(x-.022,1.18,.044,.40);g.fillStyle=z?'#fff':'#9b9da0';g.fillRect(x-.035,1.34,.07,.07)}g.fillStyle=z?'#666':'rgba(0,0,0,.35)';g.fillRect(0,1.56,W,.018);
        if(!z&&!fest(v)){g.fillStyle='rgba(255,255,255,.10)';for(let i=0;i<5;i++)g.fillRect(r()*W,1.7+r()*1.6,.3+r()*.5,.2+r()*.3)}})}
    const b=A.reg('rear',0,446,430,470,1.25,1.12,-1.25,3.95);b.rect(-1.25,1.1,2.5,3,a?'#b9bbb8':'#555').seam([[0,1.2],[0,3.9]],0,.02);if(a){for(const e of[1,-1]){b.rect(Math.min(e*.06,e*1.16),1.24,1.10,2.6,fest(v)?'#8f0a0e':a[0]);for(const y of[1.4,2.1,2.9,3.6])b.rect(e*1.13-.09,y,.18,.07,'#5e6062','#fff');for(const x of[.15,1.0])b.rect(e*x-.017,1.2,.034,2.7,'#8f9294','#fff')}
      const T=[['ВЕЗУ','ЧТО','ДАЛИ'],['ПЕЛЬМЕНИ','СПЯТ','НЕ СИГНАЛЬ'],['НЕ ОБГОНЯЙ','САМ НЕ ЗНАЮ','КУДА ЕДУ'],['ТИХО','ДИВАН','СПИТ'],0,['НЕ СИГНАЛЬ','КВАС','ПРОСНЁТСЯ'],['НЕ ТРЯСИ','ПЕНКА','СБЕЖИТ']][v];T.forEach((q,i)=>b.text(q,0,3.42-i*.56,[.52,.44,.42,.56,0,.48,.52][v],a[2],'900','center',0,1.85));for(let i=0;i<10;i++)b.rect(-1.2+i*.24,1.14,.12,.07,'#b3201b').rect(-1.08+i*.24,1.14,.12,.07,'#e8e6de')}
    const c=A.reg('cab',440,446,700,520,0,.75,cabR.e,3.25);if(fest(v))c.rect(0,.75,cabR.e,2.6,a[0]).on((g,z)=>{if(!z){festKnit(g,0,cabR.e,1.42,.034,'#fffaf0',a[0]);g.fillStyle='#ffd772';g.fillRect(0,1.35,cabR.e,.022);g.fillRect(0,1.70,cabR.e,.022)}});if(!fest(v))c.grad(0,.75,0,1.2,[[0,'#8e8a86'],[1,'#fff']]);const z=q=>cabR.s(q);c.seam([[z(7.28),1.05],[z(7.24),1.9],[z(7.12),2.86],[z(6.0),2.86],[z(6.0),1.30],[z(6.30-.62),1.05]],0,.012).rect(z(6.18)-.09,1.72,.18,.06,'rgba(0,0,0,.65)','#444').seam([[0,1.86],[cabR.b,1.86]],0,.01);
    common(A,1150,446,['Т 340 РА','Е 812 КМ','У 009 НЕ','Х 551 ОМ','Р 228 УС','К 031 ВС','Д 312 ЕД'][v],['50','40','33','62','35','31','12'][v]);A.reg('end',1150,560,256,256,-1,-1,1,1).on((g,z)=>{const r=rng(8);g.fillStyle=z?'#999':'#b98d55';g.fillRect(-1,-1,2,2);if(!z){const G=g.createRadialGradient(0,0,.05,0,0,1);G.addColorStop(0,'#8d5a2c');G.addColorStop(.45,'#c39459');G.addColorStop(.88,'#d9b47c');G.addColorStop(.93,'#4d3520');G.addColorStop(1,'#33241a');g.fillStyle=G;g.fillRect(-1,-1,2,2)}for(let i=1;i<17;i++){g.strokeStyle=z?'#555':`rgba(80,45,18,${.2+r()*.3})`;g.lineWidth=.012+r()*.014;g.beginPath();g.ellipse(.03,.02,i*.052,i*.050,r(),0,7);g.stroke()}for(let i=0;i<5;i++){const t=r()*7;g.strokeStyle='rgba(35,20,10,.8)';g.lineWidth=.018;g.beginPath();g.moveTo(.03,.02);g.lineTo(Math.cos(t)*(.4+r()*.5),Math.sin(t)*(.4+r()*.5));g.stroke()}})
    if(fest(v))A.reg('sign',1410,740,600,240,-1,0,1,.8).rect(-1,0,2,.8,a[0]).on((g,z)=>{if(!z)festWord(g,'КВАС',0,.42,.62,1.7)});A.reg('wood',1410,560,256,128,0,0,2,1);wood(A.R.wood,2,1,'#6a5136',9);const w2=A.reg('warn',1410,692,256,40,0,0,2.4,.3);for(let i=0;i<9;i++)w2.fill([[i*.3-.1,0],[i*.3+.05,0],[i*.3+.2,.3],[i*.3+.05,.3]],i%1?'#fff':'#c0241c')}));
function truckGeo(v){const A=trkA(v),R=A.R,B=Bld(A),G=Bld(),lg=v===4,r=rng(60+v),cu=cabUV(R),ax=TK.ax,F=7.65;let bark=null;
  // кабина
  const a={u:cabR.s(ax[0]),y:.52,R:.63},cs=cols([...cabR.brk(.35),cabR.d+.01],()=>.80,()=>1.92,[a]);
  B.both(sd=>{const P=(s,y)=>{const p=cabR.pos(s,cOff(y));return[p[0],y,p[1]]};B.m('paint').skin(cs,[.80,.88,1.0,1.1,1.3,1.5,1.7,1.84,1.86,1.88,1.92],P,[1,0,0],cu);const X=(y)=>1.22-cOff(y);arch(B,{u:ax[0],y:.52,R:.63},X,.55);
    const S1=cabR.s(7.34),w=[rnd2([[cabR.s(7.17),1.98],[cabR.s(6.12),1.98],[cabR.s(6.12),2.70],[cabR.s(7.08),2.70]],.05)];B.m('paint').panel([[S1-.01,1.91],[cabR.c+.01,1.91],[cabR.c+.01,2.905],[S1-.01,2.905]],w,P,{out:[1,0,0],uv:cu,glass:G,trim:[.022,.008,'rubber'],max:.7});B.skin([...arr(cabR.c,cabR.d,3),cabR.e].map(u=>({u,lo:1.92,hi:2.90})),[1.92,2.90],P,[0,0,-1],cu);
    dome(B.m('paint'),cabR,2.90,cOff(2.90),.24,.75,cu,3,6.55);
    // подножки, зеркала, крылья, фары
    B.m('black').rb(.10,.34,.42,.02,1.14,.68,7.20);B.m('alu').box(.11,.02,.34,1.15,.72,7.20);B.box(.11,.02,.34,1.15,.55,7.20);
    B.m('black').rb(.09,.42,.24,.03,1.44,2.28,7.42);B.m('chrome',0xaab4bb,.05).pl(.20,.36,1.44,2.28,7.298,PI);B.m('black').bar([1.18,2.60,7.30],[1.43,2.54,7.42],.015);B.bar([1.20,2.0,7.32],[1.43,2.04,7.42],.015);
    B.m('black').rb(.44,.24,.09,.03,.88,.86,F-.02,0,.10);B.m('lens').rb(.29,.18,.05,.02,.83,.86,F+.02,0,.07,0,R.headR);B.rb(.10,.18,.05,.02,1.045,.86,F-.013,0,.35,0,R.amber);
    B.m('rubber').box(.34,.40,.012,1.0,.42,5.62,.05);
    // топливный бак слева, аккумуляторы справа
    if(sd>0){B.m('alu').rb(.52,.56,1.25,.12,.88,.72,4.55);for(const q of[4.15,4.95])B.m('steel').box(.54,.58,.05,.88,.72,q)}else{B.m('black').rb(.42,.45,.6,.03,.90,.75,4.85);B.m('steel').cyl(.15,.15,.8,'z',.92,.80,4.0,12)}
    fender(B,.62,1.24,.52,ax[1],.63,.25,PI-.12);B.m('rubber').box(.60,.50,.012,.93,.44,ax[1]-.72,.03);
    // прицеп: рама, отбойники, брызговики, боковая защита
    B.m('steel',0x3b3d40).rb(.10,.30,11.6,.02,.48,1.02,-1.5);for(const z of ax.slice(2))fender(B,.62,1.22,.52,z,.60,.55,PI-.55);B.m('rubber').box(.60,.52,.014,.93,.46,-6.52,.03);
    B.m('alu').rb(.03,.09,4.2,.01,1.19,.62,-.35);B.rb(.03,.09,4.2,.01,1.19,.88,-.35);for(const z of[1.5,-.3,-2.2])B.m('steel').box(.04,.60,.06,1.16,.88,z);
    B.m('steel').rb(.10,.62,.12,.02,.72,.75,1.95);B.rb(.24,.03,.24,.01,.72,.42,1.95);
    B.m('black').rb(.42,.15,.05,.015,.86,.62,TK.T0+.10);B.m('lens').add(new THREE.PlaneGeometry(.37,.115).rotateY(PI).translate(.86,.62,TK.T0+.072),{at:(s,t)=>R.tail.at(1-s,t)});
    for(let i=0;i<5;i++)B.m('lens').rb(.02,.045,.09,.006,1.255,1.17,4.6-i*2.7,0,0,0,R.amber)});
  // лобовое одним листом
  const S=cabR.s(7.34),W=(s,y)=>{const p=cabR.pos(s,cOff(y));return[p[0],y,p[1]]};B.m('paint').panel([[-S,1.91],[S,1.91],[S,2.90],[-S,2.90]],[rect(-1.13,1.97,1.13,2.72,.09)],W,{out:[0,0,1],uv:cu,max:.16,glass:G,trim:[.028,.010,'rubber'],dep:.02});
  for(const x of[-.5,.1,.7])B.m('black').bar([x,2.0,F+.012],[x-.5,2.05,F+.004],.009);
  B.m('dark',0x131416).patch(arr(-1.0,1.0,12),[0,.4,1],(s,t)=>{const p=cabR.pos(s,-.0-.13*t);return[p[0],2.80-.09*t+.02*Math.sin(t*3),p[1]]},[0,1,.5]);
  // решётка, бампер
  B.m('black').patch(arr(-.94,.94,8),arr(1.12,1.78,6),(s,y)=>{const p=cabR.pos(s,-.018-.012*Math.sin((y-1.12)/.66*PI));return[p[0],y,p[1]]},[0,0,1]);for(let i=0;i<5;i++)B.m(i===2?'alu':'steel').rb(1.80,.035,.03,.01,0,1.20+i*.125,F+.035);
  B.m(v%2||fest(v)?'white':'black',fest(v)?0xf1ece0:v%2?0xb9bbba:undefined).patch(arr(-1.62,1.62,20),arr(-1,1,6),(s,q)=>{const p=cabR.pos(s,-.045-.03*Math.sqrt(1-q*q*.95));return[p[0],.56+q*.17,p[1]]},[0,0,1]);B.m('dark').rb(1.1,.09,.02,.01,0,.53,F+.074);B.m('white').pl(.52,.112,0,.68,F+.082,0,R.plate);
  // обтекатель на крыше
  if(!lg){B.m('paint').patch(arr(-1,1,8),[0,.1,.25,.45,.7,.9,1],(t,q)=>[t*(1.02-.10*q),3.10+.80*Math.pow(q,.8),7.05-1.05*q-.28*t*t],[0,.6,1],fest(v)?(P,t,q)=>R.sign.at(clamp(.5+t*.5,0,1),q):P=>R.cab.uv(.2,1.5)).both(()=>B.patch([0,.1,.25,.45,.7,.9,1],[0,1],(q,w)=>[1.02-.10*q-.0*w,lerp(3.02,3.10+.80*Math.pow(q,.8),w),6.77-1.05*q],[1,0,0],P=>R.cab.uv(.2,fest(v)?2.4:1.5)));B.m('steel').bar([0,3.05,5.75],[0,3.8,5.75],.02)}else B.m('black').rb(1.5,.05,.05,.01,0,3.20,7.0);
  // салон
  B.m('dark',0x17171a).rb(2.1,.35,.40,.05,0,1.80,7.22);B.box(2.2,.05,2.0,0,1.35,6.55);B.m('dark',0x4a4238).box(2.2,1.3,.04,0,2.2,5.60);swheel(B,.60,1.98,6.95,.24,-1.0);for(const s of[1,-1])seat(B,s*.60,1.55,6.35,.52,.75,0x3b3040);man(B,.60,1.62,6.32,r,{drive:1,s:1.05,h:1});B.m('white',0xb9322a).box(.9,.10,.004,.1,2.66,7.42);
  // рама тягача и седло
  B.both(()=>B.m('steel').rb(.09,.26,5.0,.02,.42,.80,4.35));B.m('steel').rb(1.0,.10,.95,.03,0,1.02,2.85,.03);for(const z of ax)B.bar([-.95,.52,z],[.95,.52,z],.06,8);for(const z of ax.slice(1))B.cyl(.17,.17,.3,'z',0,.52,z,10);B.m('steel').rb(.7,.75,1.1,.08,0,.85,6.6);
  B.m('black').tube([[.2,1.2,5.42],[.25,.95,5.25],[.2,1.5,5.12]],.018,5,4);B.m('rust').tube([[-.2,1.2,5.42],[-.3,.98,5.25],[-.2,1.5,5.12]],.014,5,4);
  // задняя защита, фонари, номер
  const e=TK.T0;B.m('steel').rb(2.35,.12,.10,.02,0,.62,e+.18);B.m('white').add(new THREE.PlaneGeometry(1.2,.10).rotateY(PI).translate(0,.62,e+.125),R.warn);B.both(()=>B.m('steel').box(.08,.55,.08,.5,.88,e+.2));B.m('white').pl(.52,.112,0,.86,e+.05,PI,R.plate);
  if(!lg){const x0=1.25,y0=1.18,y1=3.95,L=12.7,u=(P,z,y,s)=>R.side.uv(s>0?TK.T1-z:z-e,y);
    B.both(()=>{B.m('tarp').patch(arr(e,TK.T1,48),[y0,y0+.15,2.1,3.0,3.75,3.92,y1],(z,y)=>{const f=(z-e)/L*8,k=Math.abs(Math.sin(PI*f)),q=(y-y0)/(y1-y0),c=y1-y;return[x0-.030*k*Math.sin(PI*Math.min(1,q*1.04))+.010*noise(z*2.3,y*1.2)-(c<.05?.05-Math.sqrt(Math.max(0,.0025-(.05-c)*(.05-c))):0),y,z]},[1,0,0],u);
      B.m('alu').rb(.05,.10,12.72,.015,1.245,1.16,(e+TK.T1)/2);B.rb(.07,2.75,.07,.015,1.225,2.55,e+.02);B.m('steel').rb(.05,2.70,.05,.012,1.24,2.55,TK.T1-.02);
      for(const x of[.15,1.0]){B.m('white',lg?0:AD[v][0]).bar([x,1.16,e-.03],[x,3.90,e-.03],.011,5);B.m('steel').rb(.05,.05,.20,.01,x+.05,1.55,e-.05,0,1.4);B.m('steel').box(.08,.05,.05,x,2.5,e-.03)}for(const y of[1.45,2.15,2.95,3.65])B.m('steel').rb(.17,.06,.03,.01,1.16,y,e-.025);
      B.m('lens').rb(.06,.05,.03,.01,1.10,3.93,e-.02,0,0,0,R.red)});
    B.m('white',undefined,fest(v)?.95:undefined).pl(2.44,2.78,0,2.545,e-.012,PI,{at:(s,t)=>R.rear.at(s,t)});B.m('white',0xa9aba8).pl(2.44,2.78,0,2.545,TK.T1+.01,0);B.m('alu').rb(2.5,.10,.08,.02,0,3.91,e);B.rb(2.5,.12,.08,.02,0,1.16,e);
    B.m('tarp',AD[v][0]).patch(arr(-1,1,8),arr(e,TK.T1,16),(t,z)=>[t*1.24,y1+.03-.05*(1-t*t)*Math.abs(Math.sin((z-e)/L*8*PI))-.03*Math.pow(Math.abs(t),8),z],[0,1,0]);B.m('steel').box(2.4,.06,12.6,0,1.20,(e+TK.T1)/2)}
  else{B.both(()=>{B.m('steel',0x7a3a22).rb(.12,.22,12.5,.02,.55,1.24,-1.3);for(const z of[4.3,2.2,-.6,-2.8,-5.2,-7.0]){B.rb(.10,1.95,.12,.02,1.17,2.25,z);B.m('steel',0x7a3a22).box(1.2,.14,.14,.6,1.36,z)}});B.m('steel',0x55585a).rb(2.4,1.9,.06,.02,0,2.3,4.95);for(let i=0;i<7;i++)B.m('steel').box(.05,1.8,.03,-1.05+i*.35,2.3,4.99);
    const K=Bld(),rows=[7,6,7,6,6,5,4];let y=1.57;rows.forEach((n,j)=>{const w=n*.302;for(let i=0;i<n;i++){const x=(i-(n-1)/2)*.306+(r()-.5)*.02,R0=.145+r()*.020,R1=R0*(.78+r()*.12),z0=-7.45+r()*.5,z1=4.55-r()*.7,yy=y+(r()-.5)*.015,o=r()*6,bd=(r()-.5)*.05,fl=r()<.5,ra=fl?R1:R0,rb=fl?R0:R1;
        K.patch(arr(0,PI*2,9),arr(0,1,5),(a,t)=>{const q=lerp(ra,rb,t)*(1+.04*Math.sin(a*3+o+t*5));return[x+Math.cos(a)*q+bd*Math.sin(PI*t),yy+Math.sin(a)*q,lerp(z0,z1,t)]},[-1,0,0],(P,a,t)=>[a/6.283+o,t*7+o]);
        for(const[z,q,d]of[[z0,ra,-1],[z1,rb,1]])B.m('white',[0xffffff,0xe3cfae,0xcbb594][r()*3|0],.85).add(new THREE.CircleGeometry(q*1.02,10).rotateY(d<0?PI:0).translate(x,yy,z+d*.002),{at:(s,t)=>R.end.uv(s*2-1,t*2-1)})}y+=.262});bark=K.geo();
    B.m('steel',0x8a8d8f);for(const z of[3.0,-1.7,-6.0])B.tube([[1.13,1.35,z],[1.10,2.9,z],[.75,3.36,z],[0,3.40,z],[-.75,3.36,z],[-1.10,2.9,z],[-1.13,1.35,z]],.012,5,3);B.m('white',0x8c1c18).box(.45,.45,.006,.4,1.75,-7.5)}
  const D=[1,-1],P=v===4;return{geo:B.geo(),glass:G.geo(),bark,axles:ax.map((z,i)=>[0,z]),R:.51,len:15.5,wid:2.6,hgt:lg?3.45:3.98,
    lights:lamps(D.flatMap(s=>[['head',.23,.13,s*.83,.86,F+.049,s*.07],['tail',.17,.085,s*.86,.62,e+.068,PI]])),brake:lamps(D.map(s=>['brake',.18,.095,s*.86,.62,e+.066,PI])),bl:D.map(s=>lamps([['amber',.085,.15,s*1.056,.86,F+.012,s*.35],['amber',.085,.10,s*.995,.62,e+.068,PI]]))}}
// лампочки: по контуру бортов, задней стенки, крыши кабины и обтекателя; ph — путь вдоль нити, по нему бежит волна
const festGeo=()=>get('festG',()=>{const p=[],h=[];const line=(P,st=.30,o=0)=>{const V=P.map(q=>new V3(...q)),L=[0];for(let i=1;i<V.length;i++)L.push(L[i-1]+V[i].distanceTo(V[i-1]));const T=L[L.length-1],n=Math.max(1,Math.round(T/st));for(let k=0,j=0;k<=n;k++){const d=T*k/n;while(j<V.length-2&&d>L[j+1])j++;const f=(d-L[j])/(L[j+1]-L[j]||1);p.push(lerp(V[j].x,V[j+1].x,f),lerp(V[j].y,V[j+1].y,f),lerp(V[j].z,V[j+1].z,f));h.push(o+d,(k*7919%97)/97)}return o+T};
  const e=TK.T0,f=TK.T1,F=(s,y,o=-.05)=>{const q=cabR.pos(s,cOff(y)+o);return[q[0],y,q[1]]};
  for(const s of[1,-1]){const x=s*1.305;line([[x,1.21,f],[x,1.21,e],[x,3.92,e],[x,3.92,f],[x,1.24,f]]);
    line([...arr(cabR.s(7.30),cabR.e-.12,8)].map(u=>{const q=F(u,1.22);return[q[0]*s,q[1],q[2]]}),.26);
    line([[s*1.05,3.04,6.80],[s*1.0,3.50,6.45],[s*.94,3.92,5.80]],.24)}
  const y=3.96;line([[-1.2,y,f+.05],[1.2,y,f+.05]],.3);line([[1.16,1.32,e-.09],[1.16,3.82,e-.09],[-1.16,3.82,e-.09],[-1.16,1.32,e-.09],[1.16,1.32,e-.09]],.28);
  const S=cabR.s(6.2);line(arr(-S,S,24).map(u=>F(u,2.955,-.03)),.24);line(arr(-.94,.94,8).map(u=>F(u,1.83,-.05)),.2);line([[-.94,3.93,5.98],[.94,3.93,5.98]],.24);
  for(const q of[[0,3,8],[0,4.2,2],[0,4.2,-4],[0,3,-8.2]]){p.push(...q);h.push(0,2)} // общее зарево: видно издали, вблизи гаснет
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('ph',new THREE.Float32BufferAttribute(h,2));g.computeBoundingSphere();return g});
const festM=()=>get('festM',()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:FEST,
  vertexShader:`attribute vec2 ph;uniform float H,uT,fd,nt;varying vec3 q;varying float k,vB;void main(){vec4 v=modelViewMatrix*vec4(position,1.);float d=max(1.,-v.z),s=(ph.y>1.5?9.:.42)*H/d,L=length(v.xyz);
    float w=.42+.58*smoothstep(-.35,.75,sin(uT*4.2-ph.x*1.55));w*=.86+.14*sin(uT*(5.+ph.y*6.)+ph.y*40.);
    k=ph.y>1.5?.34*smoothstep(30.,95.,L):min(1.,s/2.4);q=mix(vec3(1.,.56,.17),vec3(1.,.70,.32),min(ph.y,1.))*w*exp(-L*fd*.62)*mix(.7,1.,nt);gl_Position=projectionMatrix*v;gl_PointSize=L>520.||k<.002?0.:clamp(s,3.,ph.y>1.5?160.:64.);vB=ph.y>1.5?1.:0.;}`,
  fragmentShader:'uniform float nt;varying vec3 q;varying float k,vB;void main(){float r=length(gl_PointCoord-.5)*2.;float o=smoothstep(.30,.17,r)*(1.-vB),g=exp(-r*r*mix(7.,4.5,vB))*(1.-smoothstep(.7,1.,r))*mix(.08,mix(.34,1.,vB),nt);gl_FragColor=vec4((q*(o*1.9+g)+vec3(.35)*o*q.r)*k,o*k*.9);}'}));
const festPts=()=>{const o=new THREE.Points(festGeo(),festM());o.renderOrder=4;return o};
// борт светится от своих лампочек: теплее у кромок, слабее в середине
const festLit=s=>{s.uniforms.uFn=FEST.nt;s.fragmentShader='uniform float uFn;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
  {float t_=step(vL.z,5.15),a_=t_>.5?min(min(abs(vL.y-1.21),abs(vL.y-3.92)),min(abs(vL.z+7.62),abs(vL.z-5.08))):min(abs(vL.y-2.95),abs(vL.y-1.22)),o_=t_>.5?max(step(1.14,abs(vL.x)),step(vL.z,-7.55)):1.;
  float g_=(.30+.95*.10/(.10+a_*a_))*o_*smoothstep(.80,1.05,vL.y);totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.67,.37)*g_*uFn*(t_<.5?.34:vL.z>-7.55?.46:.30);}`)};
const barkM=()=>get('bark',()=>std({map:TX.bark_d,normalMap:TX.bark_n,color:0xc9b8a4,roughness:.92}));
KIT.truck=v=>{const k=truckGeo(v),f=get('tw0',()=>axle(1.05,.51,.29,.29,'truck',0xa9acad,0,18)),d=get('tw1',()=>axle(1.08,.51,.27,.29,'truck',0x9b9d9e,1,18));k.axles.forEach((a,i)=>a[2]=i===1?d:f);if(k.bark)k.extra=[()=>mesh(k.bark,barkM(),1)];if(fest(v))k.extra=[festPts];
  return{...k,mat:body([0xb4b7b5,0xa82a1f,0x2a5fa0,0xc98f1a,0xb9562a,0xffffff,0xffffff][v],trkA(v),[6.30,2.70,.52,.62],[[.0,.35,2.3,-7.6],[-.05,.3,2.1,-7.6],[.03,.5,2.4,-7.6],[0,.4,2.2,-7.6],[.10,.9,2.4,-7.6],[-.22,0,2.1,-7.6],[-.22,0,2.1,-7.6]][v],fest(v)&&festLit),mass:v===4?34000:22000}};

// ================= автобус =================
const bR=ring(3.52,1.20,.42,.40),bAx=[2.30,-1.28],bO=y=>y>1.38?.085*(y-1.38)/.85:y<.75?.10*(.75-y)*(.75-y):0;
const busA=v=>get('busA'+v,()=>Atlas(2048,1024,A=>{const w=A.reg('wall',0,0,2048,600,0,.38,bR.e,3.0),C=v?['#c3b793','#7d231b']:['#c4b994','#1f4a76'],Z=z=>bR.s(z);w.rect(0,0,10,3.2,C[0]);w.rect(0,.38,10,.50,C[1]).rect(0,1.12,10,.16,C[1]).line([[0,1.31],[10,1.31]],.014,'#b9b6a8','#fff').line([[0,1.10],[10,1.10]],.014,'#b9b6a8','#fff').line([[0,.89],[10,.89]],.012,'rgba(0,0,0,.4)','#555');
    w.fill([[0,.38],[bR.b,.38],[bR.b+.6,.88],[bR.b,1.12],[0,1.0]],C[1]);
    for(const z of[1.70,.85,0,-.85,-2.05,-2.85])w.seam([[Z(z),.42],[Z(z),1.32]],0,.007);w.on((g,z)=>{const r=rng(5+v);for(let i=0;i<170;i++){const x=bR.b+r()*6,y=.5+(r()*8|0)*.1;g.fillStyle=z?'#fff':'rgba(0,0,0,.25)';}for(const q of[1.70,.85,0,-.85,-2.05,-2.85])for(let i=0;i<14;i++){g.fillStyle=z?'#fff':'rgba(0,0,0,.35)';g.fillRect(Z(q)+.03,.45+i*.062,.012,.012)}if(!z)for(let i=0;i<60;i++){const x=r()*10,h=.1+r()*.5;g.fillStyle='rgba(60,45,30,.07)';g.fillRect(x,1.36-h,.01+r()*.03,h)}});
    w.seam([[bR.d+.08,.60],[bR.e,.60]]).seam([[bR.d+.08,.60],[bR.d+.08,1.30]]);
    const s=A.reg('sign',0,610,700,120,0,0,1.6,.27);s.rect(0,0,1.6,.27,'#efe8d2').text('ДО КОНЦА НЕ ЕДЕТ',.8,.135,.20,'#9b1f18','900','center',0,1.5);common(A,1100,610,v?'АС 814':'ЕЕ 207',v?'50':'150');A.reg('door',0,740,200,260,0,0,.8,1.05)}));
function busGeo(v){const A=busA(v),R=A.R,B=Bld(A),G=Bld(),r=rng(90+v),W=(s,y)=>{const p=bR.pos(s,bO(y));return[p[0],y,p[1]]},uw=(P,s,y)=>R.wall.uv(Math.abs(s),y),Z=bR.s,ar=bAx.map(z=>({u:Z(z),y:.46,R:.58})),X=()=>1.20;
  const cs=cols([...bR.brk(.4)],()=>.46,()=>1.38,ar);
  B.both(sd=>{B.m('white',0xffffff,.36).skin(cs,[.46,.52,.60,.75,.89,1.1,1.2,1.31,1.38],W,[1,0,0],uw);bAx.forEach(z=>arch(B.m('white'),{u:z,y:.46,R:.58},(y)=>1.20-bO(y),.55));
    B.m('white',0xffffff,.36);const O={out:[1,0,0],uv:uw,glass:G,trim:[.030,.010,'rubber'],max:.9,dep:.025},T=2.24,s0=.0;
    // морда: половина лобового, заходящая за угол
    B.panel([[0,1.37],[bR.b+.09,1.37],[bR.b+.09,T+.008],[0,T+.008]],[rnd2([[.035,1.44],[bR.a+.52,1.44],[bR.a+.50,2.15],[.035,2.15]],[.04,.12,.14,.04])],W,{...O,out:[.4,0,1],max:.30});
    const zs=[[2.98,2.36],[2.24,1.50],[1.38,.64],[.52,-.22],[-.34,-1.08],[-1.20,-1.94],[-2.06,-2.72]],dr=sd<0,ho=[];zs.forEach(([a,b],i)=>{if(!(dr&&i===2))ho.push(rect(Z(a),1.47,Z(b),2.13,.09));else ho.push(rect(Z(1.34),1.42,Z(.68),2.10,.03))});
    B.panel([[bR.b+.08,1.37],[bR.c+.01,1.37],[bR.c+.01,T+.008],[bR.b+.08,T+.008]],ho,W,O);
    for(const[i,[a,b]]of zs.entries())if(!(dr&&i===2)&&i)B.m('black').bar([W(Z(a),1.94)[0]-.004,1.94,a-.02],[W(Z(b),1.94)[0]-.004,1.94,b+.02],.010,5);
    B.m('white',0xffffff,.36).panel([[bR.c,1.37],[bR.e,1.37],[bR.e,T+.008],[bR.c,T+.008]],[rnd2([[bR.d-.12,1.50],[bR.e-.05,1.50],[bR.e-.05,2.10],[bR.d-.08,2.10]],[.12,.05,.05,.12])],W,{...O,out:[0,0,-1],max:.30});
    B.m('white',0xffffff,.40);dome(B,bR,T,bO(T),.50,2.45,(P,s,t)=>R.wall.uv(3,2.6),2.25);
    // водосток над окнами
    B.m('white',0xb9ae90).tube(bR.brk(1.0).map(s=>{const p=bR.pos(s,bO(T)-.022);return[p[0],T+.02,p[1]]}),.013,5,1);
    // фары, поворотники, фонари
    B.m('chrome').cyl(.135,.125,.06,'z',.80,.80,3.505,18);B.m('lens').sph(.108,.108,.05,.80,.80,3.525,14);B.add(new THREE.CircleGeometry(.108,18).translate(.80,.80,3.577),R.headC);B.rb(.10,.075,.05,.02,.88,1.03,3.475,0,.35,0,R.amber);
    B.m('black').rb(.13,.36,.05,.02,.90,1.02,-3.485,0,-.35);B.m('lens').at(.908,1.02,-3.515,0,PI-.35,0,b=>{b.pl(.10,.17,0,.08,0,0,R.red);b.pl(.10,.13,0,-.09,0,0,R.amber)});
    B.m('black').bar([1.10,2.12,3.30],[1.36,2.06,3.50],.013);B.bar([1.36,2.06,3.50],[1.36,1.60,3.50],.013);B.rb(.17,.32,.05,.025,1.36,1.80,3.52);B.m('chrome',0xaab4bb,.05).pl(.13,.27,1.36,1.80,3.493,PI);
    for(const z of bAx)B.m('rubber').box(.36,.34,.012,.98,.36,z-.62,.05);B.m('black').bar([.42,1.46,3.56],[.62,1.98,3.52],.009);
    // бампер в хвосте и на морде
    for(const[a,b,y]of[[0,bR.a+.62,.52],[bR.d-.55,bR.e,.52]])B.m('chrome',0xa4a6a4,.36).patch(arr(a,b,10),arr(-1,1,6),(s,q)=>{const p=bR.pos(s,-.05-.03*Math.sqrt(1-q*q*.95));return[p[0],y+q*.075,p[1]]},[.3,0,a?-1:1]);
    // пассажиры и сиденья
    for(const z of[1.3,.5,-.3,-1.1,-1.9,-2.7]){if(dr&&z>1)continue;seat(B,.68,1.00,z,.86,.62,0x5a3b28);for(const x of[.47,.88])if(r()<.62)man(B,x,1.06,z-.04,r)}});
  // дверь-гармошка справа
  B.right(()=>{const a=Z(1.42),b=Z(.60);B.m('white',0xffffff,.36);B.panel([[a,.50],[b,.50],[b,2.20],[a,2.20]],[rect(a+.05,.62,a+.375,2.10,.05),rect(b-.375,.62,b-.05,2.10,.05)],(s,y)=>{const p=bR.pos(s,bO(y)-.013);return[p[0],y,p[1]]},{out:[1,0,0],uv:(P,s,y)=>R.wall.uv(3.2,y<.89?.7:1.0),glass:G,trim:[.02,.006,'rubber']});B.m('dark').bar([1.218,.52,1.01],[1.16,2.18,1.01],.010,4);B.m('dark').box(.02,1.7,.02,1.205,1.36,1.43,0,0,.05);B.box(.02,1.7,.02,1.205,1.36,.59,0,0,.05)});
  // решётка, табличка, номер
  B.m('dark').rb(.92,.34,.03,.02,0,.86,3.52);for(let i=0;i<7;i++)B.m('chrome',0xa9aba8,.35).rb(.94,.022,.03,.008,0,.72+i*.047,3.545);B.m('white').pl(1.10,.185,0,1.21,3.528,0,R.sign);B.pl(.52,.112,0,.52,3.62,0,R.plate);B.pl(.52,.112,0,.76,-3.53,PI,R.plate);
  B.m('dark').box(1.9,.16,6.4,0,.50,0);B.box(2.2,.04,6.6,0,.80,0);B.m('steel').cyl(.035,.035,.4,'z',-.5,.36,-3.5,8);for(const z of bAx)B.bar([-.9,.46,z],[.9,.46,z],.055,8);B.cyl(.17,.17,.3,'z',0,.46,bAx[1],10);
  B.m('dark',0x232323).rb(2.0,.28,.42,.08,0,1.30,3.10);B.m('dark',0x4d4233).rb(.60,.50,1.0,.10,0,1.10,2.7);seat(B,.62,1.10,2.45,.5,.6);man(B,.62,1.16,2.42,r,{drive:1,h:1});swheel(B,.62,1.52,2.82,.23,-1.0);for(const y of[2.0])for(const x of[-.45,.45])B.m('alu').bar([x,y,-3.0],[x,y,2.2],.014);
  B.m('white',0xc9bd9c);for(const z of[1.1,-1.2])B.rb(.55,.07,.55,.025,0,2.745,z);
  const D=[1,-1];return{geo:B.geo(),glass:G.geo(),axles:[[0,bAx[0],get('bw0',()=>axle(1.0,.46,.25,.27,'truck',0xa9a99f,0,18))],[0,bAx[1],get('bw1',()=>axle(1.04,.46,.24,.27,'truck',0xa9a99f,1,18))]],R:.46,len:7.2,wid:2.5,hgt:2.80,lights:lamps(D.flatMap(s=>[['head',.19,.19,s*.80,.80,3.581,0,1],['tail',.08,.07,s*.911,1.145,-3.522,PI-s*.35]])),brake:lamps(D.map(s=>['brake',.09,.10,s*.911,1.055,-3.522,PI-s*.35])),bl:D.map(s=>lamps([['amber',.085,.06,s*.890,1.03,3.503,s*.35],['amber',.085,.11,s*.911,.93,-3.522,PI-s*.35]]))}}
KIT.bus=v=>({...busGeo(v),mat:body(0xffffff,busA(v),[2.30,-1.28,.46,.58],[[.0,.6,1.0,-3.52],[.06,.9,1.1,-3.52]][v]),mass:6500});

// ================= трактор с прицепом =================
const trcA=v=>get('trcA'+v,()=>Atlas(1024,1024,A=>{const r=rng(31);common(A,0,0,'5012 ОВ','50');
    const s=A.reg('hood',0,756,640,250,0,1.0,1.75,1.62);s.seam([[.12,1.06],[1.30,1.06],[1.30,1.50],[.12,1.50]],1);for(let i=0;i<9;i++)s.rect(.95+i*.032,1.14,.016,.28,'rgba(0,0,0,.8)','#111');s.rect(0,1.52,1.75,.035,'#d8d8d0');s.text('ТРУЖЕНИК',.66,1.24,.12,'#15191d','800');
    A.reg('bed',650,110,370,120,0,0,4,.6).on((g,z)=>{g.fillStyle='#fff';g.fillRect(0,0,4,.6);for(let i=0;i<=4;i++){g.fillStyle=z?'#444':'rgba(0,0,0,.35)';g.fillRect(i,0,.03,.6)}for(let i=0;i<40;i++){g.strokeStyle='rgba(60,30,15,.3)';g.lineWidth=.01;const x=r()*4,y=r()*.6;g.beginPath();g.moveTo(x,y);g.lineTo(x+(r()-.5)*.6,y+(r()-.5)*.1);g.stroke()}});wood(A.reg('wood',650,240,256,128,0,0,2,1),2,1,'#6a5136',4)}));
function tractorGeo(v){const A=trcA(v),R=A.R,B=Bld(A),G=Bld(),r=rng(130+v),T=2.30,fr=3.80,rr=1.45,C0=v?0x2c5f8e:0x1d4f8c;
  B.at(0,0,T,0,0,0,B=>{const Hw=.33;
    // капот: гнутый кожух, морда
    B.m('paint').patch([0,.12,.25,.38,.44,.47,.5,.53,.56,.62,.75,.88,1],[.22,.6,1.0,1.4,1.72,1.86,1.93,1.955],(q,z)=>{const a=(q-.5)*2,k=Math.sign(a)*Math.pow(Math.abs(a),1),w=Hw-.05*sst(1.6,1.96,z)-.02*sst(.9,.2,z),e=Math.abs(a),h=1.60-.03*sst(.6,1.95,z)-.05*sst(1.8,1.96,z);const t=PI/2*(1-clamp(e/.5,0,1)),yb=1.02;return e<.5?[Math.sign(a)*w*Math.pow(Math.cos(t),.5),h-.14+.14*Math.pow(Math.sin(t),.62),z]:[Math.sign(a)*w,lerp(h-.14,yb,(e-.5)*2),z]},[0,1,0],(P,q,z,s)=>R.hood.uv(P[0]>0?1.95-z:z-.22,P[1]));
    B.m('dark').box(.54,.52,.03,0,1.28,1.945);B.m('lens').pl(.44,.40,0,1.27,1.962,0,R.mesh);B.m('paint').frame(.56,.54,.05,.05,0,1.285,1.955);for(let i=0;i<6;i++)B.m('steel').box(.44,.012,.02,0,1.12+i*.062,1.97);
    B.both(()=>{B.m('black').cyl(.095,.07,.10,'z',.42,1.42,1.80,14);B.m('lens').add(new THREE.CircleGeometry(.088,16).translate(.42,1.42,1.853),R.headC);B.m('steel').bar([.30,1.36,1.74],[.42,1.38,1.76],.018)});
    // мотор, картер, трансмиссия
    B.m('steel',0x3d4144,.6).rb(.44,.42,1.15,.04,0,.86,.95);for(let i=0;i<4;i++)B.both(()=>B.m('steel',0x4a4c4c).rb(.10,.24,.17,.03,.22,.92,.55+i*.22));B.right(()=>{B.m('rust').rb(.09,.09,.95,.03,.27,1.05,.90)});B.m('steel',0x8a7b22).cyl(.06,.06,.18,'y',.30,.85,.40,10);B.m('steel').cyl(.07,.07,.24,'z',.32,.70,.95,10);B.m('rubber').cyl(.13,.13,.03,'z',0,1.0,1.58,14);
    B.m('steel',C0).rb(.46,.52,1.20,.06,0,.82,-.40);B.m('steel').rb(.62,.42,.45,.08,0,.80,-.86);B.bar([-.62,.78,-.85],[.62,.78,-.85],.11,10);
    // передняя балка, груза, рулевая
    B.m('steel',C0).rb(.36,.30,.62,.04,0,.72,1.66);B.m('steel').rb(1.16,.11,.13,.03,0,.50,1.50);B.both(()=>{B.m('steel').rb(.09,.30,.10,.02,.53,.55,1.50);B.bar([.50,.60,1.34],[.18,.66,.95],.016)});for(let i=0;i<5;i++)B.m('steel',0x55585a).rb(.08,.30,.24,.02,-.2+i*.10,.80,2.02);
    // выхлоп с глушителем справа
    B.right(()=>{B.m('rust').cyl(.028,.028,.5,'y',.20,1.75,.80,8);B.cyl(.065,.065,.50,'y',.20,2.05,.80,12);B.cyl(.026,.026,.45,'y',.20,2.50,.80,8);B.at(.20,2.73,.80,.6,0,0,b=>b.cyl(.03,.03,.10,'y',0,0,0,8))});B.m('black').cyl(.035,.035,.35,'y',.16,1.74,1.25,8);B.sph(.075,.06,.075,.16,1.95,1.25,10);
    // кабина: каркас с большими стёклами
    const x0=.66,y0=1.12,y1=2.36,zF=.20,zB=-1.15,tl=y=>.03*(y-y0),O={trim:[.018,.007,'rubber'],glass:G,dep:.02};
    B.both(()=>{B.m('paint').panel([[zB,y0],[zF,y0],[zF-.04,y1],[zB+.02,y1]],[rnd2([[zB+.72,y0+.06],[zF-.06,y0+.06],[zF-.09,y1-.06],[zB+.72,y1-.06]],.06),rnd2([[zB+.07,1.62],[zB+.64,1.62],[zB+.64,y1-.06],[zB+.08,y1-.06]],.06)],(z,y)=>[x0-tl(y),y,z],{...O,out:[1,0,0]});B.m('black').rb(.03,.10,.03,.01,x0+.02,1.45,-.36);B.m('black').rb(.11,.17,.03,.015,x0+.24,2.12,.14);B.bar([x0-.02,2.24,.14],[x0+.24,2.20,.14],.01);
      B.m('steel').box(.30,.03,.26,x0+.04,.62,-.02);B.box(.30,.03,.26,x0+.02,.90,-.05);B.box(.02,.55,.03,x0+.16,.88,.08)});
    B.m('paint').panel([[-x0,y0],[x0,y0],[x0-tl(y1),y1],[-x0+tl(y1),y1]],[rnd2([[-x0+.06,1.62],[-.02,1.62],[-.02,y1-.07],[-x0+.09,y1-.07]],.05),rnd2([[.02,1.62],[x0-.06,1.62],[x0-.09,y1-.07],[.02,y1-.07]],.05)],(x,y)=>[x,y,zF-.04*(y-y0)/(y1-y0)],{...O,out:[0,0,1]});
    B.m('paint').panel([[-x0,y0],[x0,y0],[x0-tl(y1),y1],[-x0+tl(y1),y1]],[rnd2([[-x0+.09,1.50],[x0-.09,1.50],[x0-.11,y1-.07],[-x0+.11,y1-.07]],.07)],(x,y)=>[x,y,zB+.02*(y-y0)/(y1-y0)],{...O,out:[0,0,-1]});
    const tt=[-1,-.98,-.93,-.85,-.5,0,.5,.85,.93,.98,1];B.m('white',v?0xb9bab2:0xc6c4b6,.45).patch(tt,[-1.30,-1.29,-1.26,-1.2,-.8,-.4,0,.26,.32,.35,.36],(t,z)=>{const f=Math.min(fil((1-Math.abs(t))*.72,.09),fil(z+1.30,.09),fil(.36-z,.09));return[t*.72,2.36+f+f/.09*.05*(1-t*t),z]},[0,1,0]);B.m('white',0x8b8a80).box(1.42,.02,1.64,0,2.355,-.47);B.both(()=>B.m('lens').cyl(.05,.05,.04,'z',.5,2.30,.24,10));B.m('lens').at(0,2.55,-.6,0,0,0,b=>{b.m('steel').cyl(.05,.06,.05,'y',0,0,0,10);b.m('lens',0xff8a20).cyl(.05,.055,.12,'y',0,.08,0,10)});
    // крылья над задними колёсами
    B.both(()=>{fender(B,.52,.98,.78,-.85,.90,.45,PI-.35,'paint');B.m('paint').patch(arr(.45,PI-.35,12),[.30,1],(a,k)=>[.53,.78+.90*k*Math.sin(a),-.85+.90*k*Math.cos(a)],[1,0,0]);B.m('black').rb(.09,.09,.04,.01,.88,1.46,-1.52);B.m('lens').pl(.07,.07,.88,1.46,-1.543,PI,R.red)});
    B.m('dark',0x1b1b1c).rb(1.0,.34,.18,.04,0,1.32,.06);seat(B,0,1.18,-.62,.5,.5);man(B,0,1.24,-.62,r,{drive:1,h:1,c:0x3f4438});swheel(B,0,1.56,-.18,.20,-1.0);
    B.m('steel').rb(.12,.08,.9,.02,0,.52,-1.45);B.both(()=>B.bar([.30,.60,-.95],[.36,.50,-1.65],.03,6));B.m('white').pl(.30,.10,-.35,1.32,-1.165,PI,R.plate)});
  // прицеп
  const bz0=-4.10,bz1=-.10,bw=1.05,by=1.02,bh=.55,BC=v?0x3f5a3a:0x8a4a22;B.m('steel').bar([0,.52,.45],[.40,.72,-.35],.04,7);B.bar([0,.52,.45],[-.40,.72,-.35],.04,7);B.both(()=>B.m('steel').rb(.09,.16,3.9,.02,.42,.88,-2.1));for(const z of[-.95,-3.25]){B.bar([-.85,.46,z],[.85,.46,z],.05,8);B.both(()=>B.m('steel').rb(.10,.20,.9,.03,.48,.70,z))}B.m('steel').rb(1.1,.06,1.1,.02,0,.76,-.95);
  B.m('white',BC,.6).box(bw*2-.06,.06,3.96,0,by,-2.1);
  B.both(()=>{B.m('white',BC,.6).patch(arr(bz0,bz1,18),[by-.03,by+.02,by+.27,by+.50,by+bh],(z,y)=>{const f=(z-bz0)/4*4%1;return[bw+(f>.06&&f<.94?-.022:0)+.012*noise(z*3,y*4),y,z]},[1,0,0],P=>R.bed.uv(P[2]-bz0,P[1]-by));B.rb(.05,.05,4.04,.012,bw+.005,by+bh,-2.1);for(let i=0;i<5;i++)B.m('white',BC,.6).rb(.06,bh+.06,.07,.012,bw+.012,by+bh/2,bz0+.03+i*.985);
    B.m('rubber').box(.26,.34,.01,.86,.62,-3.9,.05);B.m('black').rb(.24,.11,.04,.012,.82,.88,bz0-.04);B.m('lens').add(new THREE.PlaneGeometry(.21,.085).rotateY(PI).translate(.82,.88,bz0-.062),{at:(s,t)=>R.tail.at(1-s,t)})});
  for(const[z,d]of[[bz0,-1],[bz1,1]]){B.m('white',BC,.6).rb(bw*2,bh+.04,.045,.012,0,by+bh/2,z);for(const x of[-.7,0,.7])B.rb(.06,bh,.03,.01,x,by+bh/2,z+d*.03)}B.m('white',0xc9b21a).box(.36,.32,.004,-.35,by+.28,bz0-.05);B.m('white',0xb3201b).box(.30,.05,.006,-.35,by+.28,bz0-.052);
  // груз: копна или куча, лохматый край
  const top=v?.70:1.50,se=(a,n)=>{const c=Math.cos(a),d=Math.sin(a);return[Math.sign(c)*Math.pow(Math.abs(c),2/n),Math.sign(d)*Math.pow(Math.abs(d),2/n)]};
  const LP=(a,t)=>{t=Math.min(t,.995);const[q,w]=se(a,v?3.4:4.6),k=v?Math.pow(1-t,.75):t<.55?1+.20*Math.sin(PI*Math.min(1,t/.62))*.8:(1+.20*.8*Math.sin(PI*t/.62*.999))*Math.pow(Math.max(0,1-Math.pow((t-.55)/.45,2.3)),.6),h=v?Math.pow(t,.8):t<.55?t*1.25:lerp(.6875,1,1-Math.pow(1-(t-.55)/.45,1.8)),x=q*(bw-.045)*k,z=w*1.95*(1+(k-1)*(k>1?.45:1)),n=.07*noise(x*2.6+9,z*2.1+h*3)+.035*noise(x*7+h*5,z*8),f=sst(0,.12,t);return[x*(1+n*1.3*f),by+bh-.05+top*h+(.10*noise(x*1.7,z*1.2+4)+n)*f*1.2,-2.1+z*(1+n*.5*f)]};
  const L=Bld();L.patch(arr(0,PI*2,48),v?arr(0,1,12):[0,.06,.13,.21,.3,.4,.5,.58,.66,.74,.82,.89,.95,1],LP,[-1,.2,0],(P,a,t)=>v||t>.74?[P[0]*.8,P[2]*.8]:[a*1.27+.5,P[1]*.8]);
  if(!v)for(let i=0;i<900;i++){const a=r()*PI*2,b=.03+.95*Math.pow(r(),.8),P=LP(a,b),l=.10+r()*.20,t=r()*PI*2,up=(r()-.55)*.9,d=[Math.cos(t)*l,up*l*.7,Math.sin(t)*l],c=[0xb59a55,0x8d7336,0xd2b974,0x6e5a2a][r()*4|0];B.m('load',c);const k=.004+r()*.004,n=nrm([P[0]*.5,1,(P[2]+2.1)*.2]);const i0=B.v([P[0]-k,P[1]+.005,P[2]],n,...A.white),i1=B.v([P[0]+k,P[1]+.005,P[2]+k],n,...A.white),i2=B.v([P[0]+d[0],P[1]+d[1]+.02,P[2]+d[2]],n,...A.white);B.tri(i0,i1,i2)}
  else{for(let i=0;i<260;i++){const a=r()*PI*2,b=.05+r()*.9,P=LP(a,b),l=.06+r()*.12,t=r()*PI*2;B.m('load',[0x9b8143,0x6b5428][r()*2|0]);const i0=B.v([P[0]-.004,P[1],P[2]],[0,1,0],...A.white),i1=B.v([P[0]+.004,P[1],P[2]+.004],[0,1,0],...A.white),i2=B.v([P[0]+Math.cos(t)*l,P[1]+.03,P[2]+Math.sin(t)*l],[0,1,0],...A.white);B.tri(i0,i1,i2)}B.m('white',0x7d5a34,.8).bar([.3,1.9,-1.4],[.75,2.75,-1.1],.017,6);B.m('steel',0x5d5a55,.85).rb(.24,.03,.30,.008,.23,1.80,-1.45,1.0)}
  if(!v){B.m('load',0xa59a78);for(const z of[-1.2,-3.0]){const P=[];for(let i=0;i<=14;i++){let bs=null,bd=9;const y=by+bh+.05+top*1.02*Math.sin(PI*i/14),sd=i<7?1:i>7?-1:0;for(let t=0;t<=1;t+=.05)for(let a=0;a<6.28;a+=.06){const q=LP(a,t),e=Math.abs(q[2]-z)*2+Math.abs(q[1]-y)+(sd&&Math.sign(q[0])!==sd?2:0)+(i===7?Math.abs(q[0]):0);if(e<bd){bd=e;bs=q}}P.push([bs[0]*1.015,bs[1]+.02,z])}B.tube(P,.011,5,1)}}
  const D=[1,-1],w1=get('tcw1',()=>axle(.72,.78,.40,.48,'tract',0xb5542a,0,24)),w0=get('tcw0',()=>axle(.66,.47,.24,.27,'tract',0xb5542a,0,22)),w2=get('tcw2',()=>axle(.86,.44,.22,.25,'truck',0x8f8f88,0,18));
  return{geo:B.geo(),load:L.geo(),glass:G.geo(),axles:[[0,fr,w0,.47],[0,rr,w1,.78],[0,-.95,w2,.44],[0,-3.25,w2,.44]],R:.78,len:8.6,wid:2.35,hgt:v?2.85:3.05,lights:lamps(D.flatMap(s=>[['head',.15,.15,s*.42,1.42,T+1.857,0,1],['tail',.09,.065,s*.82,.88,bz0-.065,PI],['tail',.06,.06,s*.88,1.46,T-1.546,PI]])),brake:lamps(D.map(s=>['brake',.10,.075,s*.82,.88,bz0-.067,PI])),bl:D.map(s=>lamps([['amber',.05,.07,s*.895,.88,bz0-.065,PI],['amber',.05,.05,s*.42,1.42,T+1.858]])),C0}}
const loadM=v=>get('load'+v,()=>{const r=rng(31),mk=z=>canvasTex(512,512,(g,w)=>{const r=rng(31);g.fillStyle=z?'#666':v?'#3a2616':'#7d6330';g.fillRect(0,0,w,w);for(let i=0;i<(v?2600:7500);i++){const x=r()*w,y=r()*w,a=r()*PI,l=(.03+r()*(v?.05:.13))*w,k=r(),b=(r()-.5)*9;g.strokeStyle=z?`rgba(${k>.5?'255,255,255':'0,0,0'},.35)`:v?(k<.5?'rgba(20,12,6,.6)':k<.85?'rgba(92,62,34,.6)':'rgba(168,134,70,.7)'):(k<.32?'rgba(58,42,16,.6)':k<.75?'rgba(170,140,72,.7)':'rgba(222,196,124,.75)');g.lineWidth=1+r()*1.5;for(const X of[0,w,-w])for(const Y of[0,w,-w]){if(Math.abs(x+X-w/2)>w*.6||Math.abs(y+Y-w/2)>w*.6)continue;g.beginPath();g.moveTo(x+X-Math.cos(a)*l/2,y+Y-Math.sin(a)*l/2);g.quadraticCurveTo(x+X+b,y+Y+b,x+X+Math.cos(a)*l/2,y+Y+Math.sin(a)*l/2);g.stroke()}}},!z),m=mk(0),b=mk(1);for(const t of[m,b])t.wrapS=t.wrapT=THREE.RepeatWrapping;return std({map:m,bumpMap:b,bumpScale:.02,roughness:.96})});
KIT.tractor=v=>{const k=tractorGeo(v);return{...k,extra:[()=>mesh(k.load,loadM(v),1)],mat:body(k.C0,trcA(v),[1.45,99,.70,.80],[.0,.45,1.3,-4.1]),mass:6200}};

// ================= ДПС: кузов Кочки, белая краска и синие полосы прямо в шейдере =================
const dpsA=()=>get('dpsA',()=>Atlas(1024,256,A=>{common(A,0,0,'','');A.R.plate.rect(0,0,.52,.112,'#1c4fa0').text('А 1202',.195,.054,.09,'#fff').text('50',.452,.056,.066,'#fff').rect(.385,.004,.003,.1,'#fff')}));
const decal=()=>get('decal',()=>canvasTex(1024,1024,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);const B='#123f94',F='"Arial Narrow","Helvetica Neue",Arial,sans-serif',t=(s,x,y,k,m,c=B)=>{g.font=`900 ${k}px ${F}`;g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y,m)};
    // борт 1024x384: 3.6 на 1.35 м, морда слева
    g.fillStyle=B;g.fillRect(0,196,1024,40);g.fillRect(0,243,1024,8);g.fillStyle='#fff';g.fillRect(392,150,250,150);t('ДПС',517,222,150,235);
    // капот 512x512 и корма
    g.fillStyle=B;g.fillRect(0,420,512,20);g.fillRect(0,780,512,20);t('ДПС',256,620,230,400);
    g.fillStyle=B;g.fillRect(512,560,512,34);g.fillRect(512,600,512,7);if(VANI)for(const x of[640]){g.fillStyle='#fff';g.fillRect(x-66,520,132,120);t('ДПС',x,590,70,104)}else{g.fillStyle='#fff';g.fillRect(676,520,184,120);t('ДПС',768,590,78,140)}}));
function dpsMats(){const T=(k,o={})=>std({map:TX['niva_'+k+'_d'],normalMap:TX['niva_'+k+'_n'],normalScale:new V2(1,-1),roughnessMap:TX['niva_'+k+'_o'],metalnessMap:TX['niva_'+k+'_o'],aoMap:TX['niva_'+k+'_o'],roughness:1,metalness:1,side:THREE.DoubleSide,...o});
  const M={paint:T('body',{color:0xb9bdbc}),acc:T('acc'),chas:T('chas'),int:T('int'),shell:T('shell'),tyre:T('chas',{normalScale:new V2(.35,-.35)}),red:T('acc',{emissive:0xff0a02,emissiveIntensity:3.4,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),glass:std({map:TX.niva_glass_d,normalMap:TX.niva_glass_n,normalScale:new V2(1,-1),roughness:.07,metalness:0,transparent:true,depthWrite:false,side:THREE.DoubleSide})};
  const uM={value:TX.niva_body_m},uD={value:decal()};const dirt=(m,k)=>{m.onBeforeCompile=s=>{s.uniforms.uM=uM;s.uniforms.uDc=uD;s.vertexShader='varying vec3 vL,vO;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvL=position;vO=normal;');let f=s.fragmentShader;
      if(k==='paint')f=f.replace('#include <map_fragment>',`vec4 tx=mapTexelToLinear(texture2D(map,vUv));vec2 pm=texture2D(uM,vUv).rg;float pl=pm.g*255./128.;vec3 dc=vec3(1.),aO=abs(normalize(vO));
        if(aO.x>.55)dc=texture2D(uDc,vec2(clamp((vL.x>0.?1.72-vL.z:vL.z+1.88)/3.6,.001,.999),1.-clamp((1.10-vL.y)/1.35,0.,.999)*.375)).rgb;
        else if(aO.y>.6&&vL.z>.62&&vL.y<.75)dc=texture2D(uDc,vec2(clamp(.25+vL.x/1.5*.5,.002,.498),1.-.39-clamp((vL.z-.62)/1.08,.0,.96)*.46)).rgb;
        else if(vO.z<-.5&&vL.y<.62)dc=texture2D(uDc,vec2(clamp(.75-vL.x/1.5*.5,.502,.998),1.-.5-clamp((.62-vL.y)/.75,0.,.99)*.25)).rgb;
        ${VANI?'pm.r=max(pm.r,texture2D(uM,vUv).b);':`float bl=smoothstep(.0,.02,tx.b-tx.r*1.05);pl=mix(pl,.80+dot(tx.rgb,vec3(1.1)),bl*(1.-pm.r));pm.r=max(pm.r,bl);pm.r=max(pm.r,.7*smoothstep(.10,.2,tx.g)*step(vL.z,1.5));float rg=max(step(.6,aO.x)*step(abs(vL.z-.04),.51),step(vO.z,-.5)*step(abs(vL.x),.60)*step(.0,vL.y))*step(vL.y,.47)*step(-.135,vL.y)*step(.65,abs(vL.x)+step(vO.z,-.5));pl=mix(pl,.90+.12*fb(vL.zy*6.),rg*(1.-.4*step(tx.g,.012)));pm.r=max(pm.r,rg);`}diffuseColor.rgb=mix(tx.rgb,diffuse*dc*dc*pow(min(pl,1.15),2.2),pm.r);`);
      if(k==='red')f=f.replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=smoothstep(.12,.35,diffuseColor.r-max(diffuseColor.g,diffuseColor.b)*1.6);');
      if(k==='glass')f=f.replace('#include <dithering_fragment>','#include <dithering_fragment>\nfloat fr=pow(clamp(1.-abs(dot(normalize(vViewPosition),normal)),0.,1.),3.);gl_FragColor.a=clamp(.30+.55*fr+dm*.5+dot(reflectedLight.directSpecular+reflectedLight.indirectSpecular,vec3(.6)),0.,.96);');
      s.fragmentShader='varying vec3 vL,vO;uniform sampler2D uM,uDc;\n'+GL+f.replace('#include <color_fragment>',`#include <color_fragment>\n${k==='tyre'?'float rt=smoothstep(.235,.25,length(vL.yz));diffuseColor.rgb=mix(diffuseColor.rgb,min(diffuseColor.rgb,vec3(.028)),rt);':''}float n1=fb(vL.zy*4.+vL.x*3.),n2=fb(vL.zy*19.+vL.x*7.);float dm=smoothstep(.55,1.15,${k==='tyre'?'.45':`(1.-smoothstep(-.30,${k==='x'?'.5':'.42'},vL.y))`}*.75+(n1-.5)*.7+(n2-.5)*.4)*.9;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.112,.088,.064)*(.65+.8*n2),dm);`)
        .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.8,dm);').replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>\nmetalnessFactor*=1.-dm;${k==='paint'?'roughnessFactor=mix(roughnessFactor,roughnessFactor*.72,pm.r*(1.-dm));metalnessFactor*=1.-.85*pm.r;':''}`);window.KORMA&&/^(paint|x|red)$/.test(k)&&KORMA.dps(s)};m.customProgramCacheKey=()=>'dps'+k;return m};
  dirt(M.paint,'paint');dirt(M.red,'red');dirt(M.glass,'glass');dirt(M.acc,'x');dirt(M.chas,'x');dirt(M.tyre,'tyre');return M}
// во дворах и на посту (вариант 1) седан с полосами, на дороге прежняя машина
KIT.dps=v=>{if(v===1&&window.SHEST)return{...SHEST.kit(4,lamps,GC),len:3.75,wid:1.70,hgt:1.80,mass:1250};const k=dpsKit();return{...k,siren:{...k.siren,light:v===0}}};
const dpsKit=()=>get('dpsKit',()=>{const M=dpsMats(),up=g=>{g.translate(0,.51,0);return g},mg=l=>{const g=merge(l);g.setAttribute('uv2',g.attributes.uv);return g},P=SCAN.niva.piv,ng=nivaGeo,A=dpsA(),R=A.R,B=Bld(A),r=rng(200);
  const thin=(g,q,uvq)=>{const P=g.attributes.position,T=g.attributes.uv,N=g.attributes.normal,K=new Map(),mp=new Uint32Array(P.count),o=[];for(let i=0;i<P.count;i++){const k=[Math.round(P.getX(i)/q),Math.round(P.getY(i)/q),Math.round(P.getZ(i)/q),Math.floor(T.getX(i)*uvq),Math.floor(T.getY(i)*uvq),N.getX(i)>0,N.getY(i)>0,N.getZ(i)>0].join();if(!K.has(k))K.set(k,i);mp[i]=K.get(k)}
    for(let i=0;i<g.index.count;i+=3){const a=mp[g.index.getX(i)],b=mp[g.index.getX(i+1)],c=mp[g.index.getX(i+2)];if(a!==b&&b!==c&&a!==c)o.push(a,b,c)}g.setIndex(o);return g};
  const steer=ng('steer').translate(...P.steer),acc=mg([VANI?ng('acc'):thin(ng('acc'),.017,24),ng('tail'),]),ch=mg([thin(ng('chas'),.075,6),thin(ng('axle'),.03,10).translate(0,-.15,-1.08)]);
  // балка: основание, колпаки, лапы; номера, экипаж
  const y=1.60,z=-.28;B.m('chrome',0xaab4bb,.05).add(ng('mir').translate(0,.51,0));B.m('black').rb(1.16,.05,.26,.02,0,y+.055,z);for(const s of[1,-1]){B.rb(.05,.07,.20,.015,s*.52,y+.01,z);B.m('lens',s>0?0x7a0f0c:0x0d2a8a,.1).rb(.40,.115,.23,.045,s*.355,y+.135,z);B.m('chrome').rb(.40,.012,.24,.005,s*.355,y+.083,z)}B.m('white',0xcfd2d0,.4).rb(.28,.11,.22,.03,0,y+.132,z);B.m('dark').box(.18,.05,.006,0,y+.135,z+.112);
  for(const e of[.571,-.571])B.m('lens').add(new THREE.CircleGeometry(.074,18).translate(e*(VANI?.986:1),.693,VANI?1.632:1.657),R.headC);B.m('white').pl(.46,.105,.0,VANI?.502:.49,VANI?1.812:1.722,0,R.plate);B.at(0,VANI?.708:.704,VANI?-1.819:-1.828,VANI?0:.087,0,0,b=>b.pl(.46,.105,0,0,0,PI,R.plate));man(B,.38,.60,-.22,r,{drive:1,h:1,c:0x1d2a3f,s:.95});man(B,-.38,.60,-.24,r,{h:1,c:0x1d2a3f,s:.98});B.m('black').tube([[-.5,1.56,-1.35],[-.5,1.95,-1.42],[-.5,2.3,-1.52]],.006,5,3);
  const wg=mg([ng('wheelL').translate(.71,0,0),ng('wheelR').translate(-.71,0,0)]),m0=(g,m,s,ro)=>()=>{const o=mesh(g,m,s,ro);o.position.y=.51;return o},ig=mg([thin(ng('int'),.06,6),thin(steer,.03,10)]),sh=thin(ng('shell'),.05,8),gl=ng('glass'),bd=thin(ng('body'),.008,90),tl=ng('tail');
  const S=[1,-1],bars=(k,s)=>{const g=new THREE.BoxGeometry(.38,.10,.215).translate(s*.355,y+.135,z),c=new Float32Array(72);for(let i=0;i<24;i++)c.set(GC[k],i*3);g.setAttribute('color',new THREE.BufferAttribute(c,3));return g};
  return{geo:B.geo(),mat:body(0xffffff,A,[99,99,.36,.4],[-.1,0,.6,-9]),extra:[m0(bd,M.paint,1),m0(acc,M.acc,1),m0(ch,M.chas,1),m0(ig,M.int),m0(sh,M.shell),m0(gl,M.glass,0,3)],axles:[[0,1.12,wg],[0,-1.08,wg]],wmat:M.tyre,R:.36,len:3.75,wid:1.70,hgt:1.80,mass:1250,brakeM:M.red,
    lights:lamps(S.map(s=>['head',.135,.135,s*(VANI?.563:.571),.693,VANI?1.637:1.662,0,1])),brake:tl.translate(0,.51,0),bl:S.map(s=>lamps([['amber',.10,.05,s*(VANI?.558:.571),VANI?.864:.86,VANI?1.680:1.66],['amber',.05,.08,s*.62,.71,-1.87,PI]])),siren:{geo:[bars('red',1),bars('blue',-1)],z}}});
function mesh(g,m,sh,ro){const o=new THREE.Mesh(g,m);o.castShadow=!!sh;o.receiveShadow=!!sh;if(ro)o.renderOrder=ro;return o}
function make(kind,variant=0){const v=((variant|0)%VAR[kind]+VAR[kind])%VAR[kind],K=get('kit_'+kind+v,()=>{const k=KIT[kind](v);if(k.wg)k.wgeo=get('wg_'+kind,k.wg);return k}),g=new THREE.Group(),wheels=[];g.name='auto_'+kind;
  // near и облегчённая сетка: переключает сама three.js по расстоянию до камеры
  const lod=(a,b,m)=>{if(!b)return mesh(a,m,1);const l=new THREE.LOD(),f=mesh(b,m,1);l.addLevel(mesh(a,m,1),0);l.addLevel(f,K.dist);f.visible=false;return l};
  if(K.geo)g.add(lod(K.geo,K.far,K.mat));if(K.glass)g.add(mesh(K.glass,glassM(),0,3));for(const e of K.extra||[])g.add(e());
  K.axles.forEach(a=>{const w=lod(a[2]||K.wgeo,a[4],K.wmat||wheelM());w.position.set(0,a[3]||K.R,a[1]);g.add(w);wheels.push(w)});
  // управляемые колёса: левое и правое на своих шкворнях, крутятся внутри
  const F=K.front,kp=F?[1,-1].map((s,i)=>{const k=new THREE.Group(),w=lod(F.geo[i],F.far&&F.far[i],K.wmat||wheelM());w.rotation.order='ZYX';w.rotation.z=s*(F.camb||0);/* развал: домиком внутрь */k.position.set(s*F.x,K.R,F.z);k.add(w);g.add(k);wheels.splice(i,0,w);return k}):null;
  // тень под днищем и гуще под колёсами
  const b=mesh(get('blob_'+kind,()=>{const q=(w,l,x,z)=>new THREE.PlaneGeometry(w,l).rotateX(-PI/2).translate(x,0,z);return merge([q(K.wid*1.16,K.len*1.03,0,0),...K.axles.flatMap(a=>{const G=a[2]||K.wgeo;G.computeBoundingBox();return[1,-1].map(s=>q(.46,(a[3]||K.R)*2.0,s*(G.boundingBox.max.x-.14),a[1]))}),...(F?[1,-1].map(s=>q(.46,K.R*2,s*F.x,F.z)):[])])}),blobM(),0,-1);b.position.y=.012;g.add(b);
  const sw=(geo,m)=>{const o=mesh(geo,m,0);o.visible=false;g.add(o);return o},n=(make.n=(make.n||0)+1)%2+1,li=sw(K.lights,glow()),br=sw(K.brake,K.brakeM||glow()),bL=sw(K.bl[0],glow(n)),bR=sw(K.bl[1],glow(n)),sr=K.siren?K.siren.geo.map(q=>sw(q,glow())):null;let pl=null;if(sr&&K.siren.light){pl=new THREE.PointLight(0xff2010,0,14,2);pl.position.set(0,K.hgt+.12,K.siren.z);g.add(pl)}if(sr)(window.MIGA=window.MIGA||[]).push(g);
  g.userData={kind,variant:v,bcy:K.bcy,len:K.len,wid:K.wid,hgt:K.hgt,mass:K.mass,wheels,wheelR:K.R,
    brake(on){br.visible=!!on},blink(m){bL.visible=m===-1||m===2;bR.visible=m===1||m===2},lights(on){li.visible=!!on},
    siren(on,t=0){if(!sr)return;const p=on?(t*2.1)%1:9,f=(p*8|0)%2===0,r=p<.5&&f,b=p>=.5&&p<1&&f;g.userData.sir=p;/* фаза мигалки для svet.js */sr[0].visible=r;sr[1].visible=b;if(pl){pl.intensity=r||b?1.5:0;if(r)pl.color.setRGB(1,.06,.03);else if(b)pl.color.setRGB(.05,.16,1)}}};
  // руль: + влево, как rotation.y у самой машины
  if(kp)g.userData.steer=a=>{kp[0].rotation.y=kp[1].rotation.y=a};
  return g}
window.AUTO={make,fest:FEST,kinds:Object.keys(VAR),variants:VAR};
}
