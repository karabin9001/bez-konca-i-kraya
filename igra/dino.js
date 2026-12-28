// Тираннозавр (лепка SCULPT) и Старый год: ледяной ящер из Blender, сетка и картинки в scan/god.js (GOD_GEO), строится w14/m33_god/blend/all.sh. Одна сетка на зверя, кости (SkinnedMesh), ноги считаются от следа: стопа в опоре стоит на земле.
// DINO.rex() 4.3×9 м → userData.update(dt,{mode:'run'|'stand'|'roar'|'catch'|'dance',speed,beat}) .mouth(v3) .hat(on) .gift(on)
// DINO.paw(hand,arm,uC) та же правая рука отдельно, для лапы у дома (wall.js)
// DINO.zilla() высота 1 → userData.update(dt,{mode:'walk'|'fire'|'dance',speed,beat}) .eyes(a,b) .mouth(v3) .glow(0..1); DINO.warm()
(()=>{'use strict';
const {sin,cos,abs,min,max,sqrt,hypot,exp,floor,PI,atan2,acos}=Math,V3=THREE.Vector3,TAU=2*PI;
let spent=0,depth=0;const G={},once=(k,f)=>{if(G[k])return G[k];const t=performance.now();depth++;G[k]=f();depth--;if(!depth)spent+=performance.now()-t;return G[k]};
const _c=new THREE.Color(),lin=h=>{_c.set(h).convertSRGBToLinear();return[_c.r,_c.g,_c.b]},mt=(...a)=>SCULPT.mt(...a),frac=x=>x-floor(x),mixc=(o,c,t)=>{for(let i=0;i<3;i++)o[i]+=(c[i]-o[i])*t};
const wob=(x,y,z)=>(sin(x+1.7*sin(y*.8+z*.6))+sin(y*1.13+1.5*sin(z*.9+x*.5)+2.1)+sin(z*1.21+1.6*sin(x*.7-y*.6)+4.2))/3;
// вырез пары тел: cut() из SCULPT режет только одно, последнее
const cut2=s=>{const n=s.list.length;s.list[n-1].op=s.list[n-2].op=1;return s},shp=()=>{const s=SCULPT.shape();s.cut2=()=>cut2(s);return s};
// вещество: mt(цвет, шероховатость, свечение, сила чешуи, роспись)

// ================= ШКУРА
// плитка: R — чешуя, G — складки, B — пятна
const scales=()=>once('scales',()=>{const N=256,n=15,s0=k=>{const v=sin(k*127.1+3.7)*43758.5453;return v-floor(v)},px=[],py=[];for(let i=0;i<n*n;i++){px.push(s0(i));py.push(s0(i+999))}
  const per=(u,v,q,s)=>{const x=u*q,y=v*q,i=floor(x),j=floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);const h=(a,b)=>s0(((a%q)+q)%q+(((b%q)+q)%q)*57+s);return lerp(lerp(h(i,j),h(i+1,j),f),lerp(h(i,j+1),h(i+1,j+1),f),g)};
  const c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),im=x.createImageData(N,N),D=im.data;
  for(let b=0;b<N;b++)for(let a=0;a<N;a++){const u=a/N*n,v=b/N*n,i=floor(u),j=floor(v);let d1=9,d2=9;for(let q=-1;q<2;q++)for(let p=-1;p<2;p++){const k=((i+p+n)%n)+((j+q+n)%n)*n,dx=i+p+.15+px[k]*.7-u,dy=j+q+.15+py[k]*.7-v,d=sqrt(dx*dx+dy*dy);if(d<d1){d2=d1;d1=d}else if(d<d2)d2=d}
    const o=(a+b*N)*4,U=a/N,V=b/N,w=per(U+.04*per(U,V,5,3),V,9,1)*.6+per(U,V,19,2)*.4;D[o]=255*sst(.02,.42,d2-d1);D[o+1]=255*(1-2*abs(w-.5))**2;D[o+2]=255*(per(U,V,4,5)*.55+per(U,V,11,6)*.45);D[o+3]=255}
  x.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t});
const GLOW={value:1},FIRE={value:.1}; // свечение ящера; пасть отдельно: разгорается перед огнём
// f1,f2 — частота чешуи и складок, h1,h2 — их глубина в метрах мира, far — доля обычного тумана
const hide=(k,{f1,f2,h1,h2,far,frost})=>once('m'+k,()=>{const m=std({vertexColors:true,roughness:1,skinning:true,snow:'0.',frost});m.name='dino_'+k;
  m.onBeforeCompile=s=>{s.uniforms.tQ={value:scales()};s.uniforms.uG=far?GLOW:{value:1};s.uniforms.uTd=U.t;s.uniforms.uF=FIRE;
    s.vertexShader='attribute vec4 aK;varying vec4 vK;varying vec3 vO,vM;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvK=aK;vO=position;vM=normal;');
    s.fragmentShader=`uniform sampler2D tQ;uniform float uG,uTd,uF;varying vec4 vK;varying vec3 vO,vM;
vec3 tri3(vec3 p,vec3 n){vec3 w=pow(abs(n),vec3(4.));w/=w.x+w.y+w.z;return texture2D(tQ,p.zy).rgb*w.x+texture2D(tQ,p.xz+.31).rgb*w.y+texture2D(tQ,p.xy+.57).rgb*w.z;}
vec3 bmp_(vec3 p,vec3 n,vec2 d){vec3 a=dFdx(p),b=dFdy(p),r=cross(b,n),q=cross(n,a);float e=dot(a,r);return normalize(abs(e)*n-sign(e)*(d.x*r+d.y*q));}
`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec3 nO=normalize(vM),q1=tri3(vO*${f1},nO),q2=tri3(vO*${f2}+.17,nO);float sk=vK.z;
  diffuseColor.rgb*=mix(1.,(.50+.62*q1.r)*(.72+.56*q2.b)*(1.-.42*q2.g*q2.g),sk);`)
     .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(vK.x+sk*(.22-.30*q1.r+.25*(q2.b-.5)),.05,1.);')
     .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  {float px_=length(fwidth(vO));float H=sk*(q1.r*${h1}*smoothstep(${far?'.05,.012':'.022,.005'},px_)-q2.g*q2.g*${h2}*smoothstep(${far?'.12,.03':'.07,.015'},px_));normal=bmp_(-vViewPosition,normal,vec2(dFdx(H),dFdy(H)));}`)
     // мокрая кромка на просвет, чтобы силуэт не тонул в ночи
     .replace('#include <aomap_fragment>',`#include <aomap_fragment>\n{float e=1.-abs(dot(normalize(vViewPosition),geometryNormal));reflectedLight.indirectDiffuse*=1.+sk*${far?'.3':'.8'};reflectedLight.indirectDiffuse+=(diffuseColor.rgb*.5+.014)*e*e*e*sk*${far?'.9':'1.3'};}`)
     .replace('#include <emissivemap_fragment>',far?'#include <emissivemap_fragment>':'#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor*vK.y;');
    if(far)s.fragmentShader=s.fragmentShader.replace('#include <fog_fragment>',`{float fq=1.-exp(-fogDensity*fogDensity*fogDepth*fogDepth*${far});gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,fq);
  float er=1.-abs(dot(normalize(vViewPosition),normal));gl_FragColor.rgb+=vec3(.020,.034,.060)*er*er*sk*(1.-fq*.5);float pu=.86+.14*sin(uTd*2.1+vO.y*3.);gl_FragColor.rgb+=mix(vec3(.30,.62,1.),vec3(.85,.95,1.),clamp(vK.y*.5,0.,1.))*vK.y*mix(uG,uF,smoothstep(0.,.10,-vK.w))*pu*(1.-fq*.55);}`)};
  m.customProgramCacheKey=()=>'dino_'+k;return m});

// ================= СБОРКА: куски в одну сетку с весами костей
// bn — [кость, a, b, радиус]: вес падает с удалением от кости
function pack(BN,B0){const P=[],N=[],C=[],K=[],I=[],W=[],ix=[],E=BN.map(q=>[B0[q[0]].i,...q.slice(1)]);
  const wt=(x,y,z,L,soft)=>{const d=[];let m=1e9;for(const[b,a,c,r]of L){const X=c[0]-a[0],Y=c[1]-a[1],Z=c[2]-a[2],h=clamp(((x-a[0])*X+(y-a[1])*Y+(z-a[2])*Z)/(X*X+Y*Y+Z*Z),0,1),e=hypot(x-a[0]-X*h,y-a[1]-Y*h,z-a[2]-Z*h)-r,sd=a[0]*x<0?abs(x)*1.5:0;d.push([b,e+sd]);m=min(m,e+sd)}
    const w=new Map();for(const[b,e]of d){const v=exp(-(e-m)/soft);if(v>.02&&v>(w.get(b)||0))w.set(b,v)}const q=[...w].sort((a,b)=>b[1]-a[1]).slice(0,4);let s=0;for(const e of q)s+=e[1];for(let i=0;i<4;i++){I.push(q[i]?q[i][0]:0);W.push(q[i]?q[i][1]/s:0)}};
  const o={add(g,bones,soft=.12,gl=0){const n0=P.length/3,A=g.attributes,n=A.position.count,one=typeof bones==='string'?B0[bones].i:-1,fx=typeof bones==='function'?bones:null,L=Array.isArray(bones)?E.filter((_,i)=>bones.includes(BN[i][0])):E;
      for(const v of A.position.array)P.push(v);for(const v of A.normal.array)N.push(v);for(const v of A.color.array)C.push(v);const k=A.aK.array;for(let i=0;i<n;i++)K.push(k[i*4],gl?(typeof gl==='function'?gl(P[(n0+i)*3],P[(n0+i)*3+1],P[(n0+i)*3+2]):gl):k[i*4+1],k[i*4+2],k[i*4+3]);
      for(let i=0;i<n;i++){const j=(n0+i)*3;if(one>=0){I.push(one,0,0,0);W.push(1,0,0,0)}else if(fx){const q=fx(P[j],P[j+1],P[j+2]);I.push(B0[q[0]].i,B0[q[1]].i,0,0);W.push(1-q[2],q[2],0,0)}else wt(P[j],P[j+1],P[j+2],L,soft)}
      for(const i of g.index.array)ix.push(i+n0);return o},
    geo(R){const g=new THREE.BufferGeometry(),A=(n,a,z)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,z));A('position',P,3);A('normal',N,3);A('color',C,3);A('aK',K,4);A('skinWeight',W,4);g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(I,4));g.setIndex(P.length/3>65535?new THREE.Uint32BufferAttribute(ix,1):new THREE.Uint16BufferAttribute(ix,1));g.computeBoundingSphere();g.boundingSphere.radius*=R;g.computeBoundingBox();return g}};return o}
// изогнутый конус по точкам: зубы, когти, рога
function horn(pts,r,m,seg=6,rows=3){const c=pts.length===2?[pts[0],pts[0].map((v,i)=>(v+pts[1][i])/2),pts[1]]:pts,cv=new THREE.CatmullRomCurve3(c.map(e=>new V3(...e))),P=[],ix=[],p=new V3(),t=new V3(),a=new V3(),b=new V3();
  for(let i=0;i<=rows;i++){const f=i/rows;cv.getPoint(f,p);cv.getTangent(f,t);a.set(abs(t.x)>.9?0:1,0,abs(t.x)>.9?1:0);b.crossVectors(t,a).normalize();a.crossVectors(b,t);const q=r*max(.02,1-f**1.35);for(let j=0;j<seg;j++){const g=j/seg*TAU;P.push(p.x+(a.x*cos(g)+b.x*sin(g))*q,p.y+(a.y*cos(g)+b.y*sin(g))*q,p.z+(a.z*cos(g)+b.z*sin(g))*q)}}
  for(let i=0;i<rows;i++)for(let j=0;j<seg;j++){const k=(j+1)%seg,A=i*seg+j,B=i*seg+k;ix.push(A,B+seg,B,A,A+seg,B+seg)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(ix);g.computeVertexNormals();return SCULPT.dress(g,m)}
// кости: [имя, родитель, точка в позе лепки]
const bones=L=>{const o={};L.forEach(([n,p,x,y,z],i)=>o[n]={i,p,x,y,z});return o};
function skel(def,g,mat){const S=new THREE.SkinnedMesh(g,mat),B={},l=[];for(const n in def){const d=def[n],b=B[n]=new THREE.Bone(),p=d.p&&def[d.p];b.name=n;b.position.set(d.x-(p?p.x:0),d.y-(p?p.y:0),d.z-(p?p.z:0));(p?B[d.p]:S).add(b);l.push(b)}
  S.updateMatrixWorld(true);S.bind(new THREE.Skeleton(l));return{S,B}}

// ================= НОГА: бедро, голень, плюсна, пальцы. Угол psi — от отвеса вперёд
function legs(def,B){const H=def.pelvis,L=['L','R'].map(s=>{const t=def['thigh'+s],k=def['shin'+s],a=def['foot'+s],b=def['toe'+s],seg=(p,q)=>[hypot(q.y-p.y,q.z-p.z),atan2(q.z-p.z,p.y-q.y)];const[l1,a1]=seg(t,k),[l2,a2]=seg(k,a),[l3,a3]=seg(a,b);const T=B['thigh'+s];T.rotation.order='ZYX';
    return{T,K:B['shin'+s],A:B['foot'+s],F:B['toe'+s],o:new V3(t.x-H.x,t.y-H.y,t.z-H.z),l1,l2,l3,a1,a2,a3,by:b.y,h:new V3()}}),P=B.pelvis;P.rotation.order='YXZ';
  // стопа: x,y,z сустава пальцев, psi плюсны, наклон пальцев
  return(i,x,y,z,ps,toe)=>{const q=L[i],h=q.h.copy(q.o).applyEuler(P.rotation).add(P.position);q.T.position.copy(h);let dx=x-h.x,dy=h.y-y-q.by,rz=atan2(dx,dy),Y=hypot(dx,dy)-q.l3*cos(ps),Z=z-h.z-q.l3*sin(ps),d=hypot(Y,Z);const mx=(q.l1+q.l2)*.995;
    // не достаёт — распрямить плюсну к следу. Плавно и заранее: раньше поправка включалась ступенькой, и колено щёлкало
    const far=sst(.95,1.12,d/mx);if(far>0){ps+=(atan2(z-h.z,hypot(dx,dy))-ps)*far*.9;Y=hypot(dx,dy)-q.l3*cos(ps);Z=z-h.z-q.l3*sin(ps);d=hypot(Y,Z)}const rr=d/mx;if(rr>.94)d=mx*(1-.06*exp((.94-rr)/.06));d=max(d,abs(q.l1-q.l2)*1.05);
    const pd=atan2(Z,Y),A=pd+acos(clamp((q.l1*q.l1+d*d-q.l2*q.l2)/(2*q.l1*d),-1,1)),k=atan2(d*sin(pd)-q.l1*sin(A),d*cos(pd)-q.l1*cos(A));
    const r1=q.a1-A,r2=q.a2-k,r3=q.a3-ps;q.T.rotation.set(r1,0,rz);q.K.rotation.x=r2-r1;q.A.rotation.x=r3-r2;q.F.rotation.x=toe-r3;q.F.rotation.z=-rz;return rr}}
// шаг: ph 0..1, D — доля опоры, A — полразмаха; в опоре стопа едет назад ровно со скоростью зверя
const ST={z:0,y:0,p:0,t:0};
function gait(ph,D,A,up,p0){if(ph<D){const u=ph/D;ST.z=A*(1-2*u);ST.y=0;ST.p=lerp(p0,-.30,sst(.25,1,u));ST.t=0}
  else{const u=(ph-D)/(1-D),m=-min(2*(1-D)/D,4)*A,a=u*u*(3-2*u);ST.z=-A+2*A*a+m*(u*(1-u)*(1-u)+u*u*(u-1));ST.y=up*sin(PI*Math.pow(u,.85))**1.2;ST.p=u<.42?lerp(-.30,-1.15,sst(0,.42,u)):lerp(-1.15,p0,sst(.42,.95,u));ST.t=(sst(0,.18,u)*(1-sst(.55,.9,u))*1.0-.18*sst(.7,.88,u)*(1-sst(.9,1,u)))*min(1,up*2.5)}return ST}
// ================= ОПОРА. Стоящая стопа приколота к месту в мире, шаг считается от настоящего пути тела, а не от заявленной скорости: вперёд, вбок, назад и на месте стопы не едут
// step(dt, корень, метров в единице лепки, {v: м/с вперёд при появлении, sync: фаза от того, кто считает топот, gy: высота земли(x,z), one: 0..1 правая нога занесена, прыгает на левой}) → ph, w 0..1 идёт, F[левая, правая]: место в осях тела, плюсна, пальцы
function walker(D,SL,up,p0,nx0,nx1,nz){const F=[0,1].map(()=>({X:0,Z:0,sx:0,sz:0,sw:0,x:0,y:0,z:0,p:.4,t:0,g:0,g0:0}));let px=0,pz=0,k0=1,vx=0,vz=0,oy=0,rt=0,bo=0;
  const W={F,ph:.2,w:0,s:0,lat:0,yr:0,az:0,hit:0,/* касание: сила */on:0,step(dt,R,un,o){const X=R.position.x,Z=R.position.z,ry=R.rotation.y,c=cos(ry),s=sin(ry),mx=(X-px)/un,mz=(Z-pz)/un,gy=o.gy,one=o.one||0;W.hit=0;
    const G=(x,z)=>gy?clamp((gy(x,z)-R.position.y)/un+.012,-.14,.14):0;let mx_=mx,mz_=mz;/* тело отбросило за один кадр: стопы переезжают вместе с ним, поза и скорость не рвутся */if(W.on&&hypot(mx,mz)>max(.12,dt*9)){mx_=mz_=0;const e=ry-oy,ce=cos(e)*un/k0,se=sin(e)*un/k0;for(const f of F){for(const[a,b]of[['X','Z'],['sx','sz']]){const x=f[a]-px,z=f[b]-pz;f[a]=X+x*ce+z*se;f[b]=Z+z*ce-x*se}if(!f.sw)f.g=G(f.X,f.Z)}oy=ry;k0=un}let jump=!W.on||abs(un/k0-1)>.2;px=X;pz=Z;k0=un;
    if(jump){vx=s*(o.v||0)/un;vz=c*(o.v||0)/un;oy=ry;W.lat=W.yr=W.az=0}else if(dt>1e-4){const k=1-exp(-10*dt),v0=vx*s+vz*c;if(mx_||mz_||!mx&&!mz){vx+=(mx_/dt-vx)*k;vz+=(mz_/dt-vz)*k}const kk=1-exp(-5*dt);W.lat+=(vx*c-vz*s-W.lat)*kk;W.yr+=(atan2(sin(ry-oy),cos(ry-oy))/dt-W.yr)*kk;W.az+=(clamp((vx*s+vz*c-v0)/dt,-3,3)-W.az)*kk;oy=ry}
    const v=W.s=hypot(vx,vz),lx=v>1e-4?(vx*c-vz*s)/v:0,lz=v>1e-4?(vx*s+vz*c)/v:0;W.w=sst(0,.3,v);let ph=W.ph,rate=v/(SL*lerp(.45,1,sst(0,.55,v))),any=0,er=0,ov=0;
    const nX=i=>(i?-1:1)*lerp(nx0,nx1,W.w),loc=f=>{const a=(f.X-X)/un,b=(f.Z-Z)/un;f.x=a*c-b*s;f.z=a*s+b*c};
    // шаг на месте доводится до конца, а стоять можно только обеими ногами
    if(o.sync!=null&&v>.45)rate*=1+clamp((frac(o.sync-ph+.5)-.5)*2.4,-.3,.3);for(let i=0;i<2;i++){const f=F[i];loc(f);if(frac(ph+i*.5)>=D)any=1;else if(!(i&&one>.5)){er=max(er,hypot(f.x-nX(i),f.z-nz));ov=max(ov,-(f.x-nX(i))*lx-(f.z-nz)*lz)}}
    const rest=v<.03&&!any&&er<.14;if(!rest&&(any||v<.03))rate=max(rate,.62);if(rest)rate=0;rt=jump?rate:rt+(rate-rt)*(1-exp(-14*dt));rate=rt;const A=rest?0:D*v/(2*max(rate,.01));
    if(rest){const t=ph<.5?.115:.615;ph+=(t-ph)*(1-exp(-2*dt))}else{bo+=(min(.9,max(0,(ov-A*1.08)/.35))-bo)*(1-exp(-12*dt));ph+=rate*dt*(1+bo)}W.ph=ph=frac(ph);
    for(let i=0;i<2;i++){const f=F[i],q=frac(ph+i*.5),sw=q>=D,n=nX(i);if(jump){// встал на новое место сразу в позе шага
        const u=sw?(q-D)/(1-D):q/D,a=u*u*(3-2*u),e=sw?-A+2*A*a:A*(1-2*u),x=n+lx*e,z=nz+lz*e;f.X=X+(x*c+z*s)*un;f.Z=Z+(z*c-x*s)*un;f.sw=0;f.g=G(f.X,f.Z)}
      if(sw){if(!f.sw){f.sw=1;f.sx=f.X;f.sz=f.Z;f.g0=f.g}const u=(q-D)/(1-D),a=u*u*(3-2*u),rem=(1-q)/max(rate,.05)*v,x=n+lx*(A+rem),z=nz+lz*(A+rem),tx=X+(x*c+z*s)*un,tz=Z+(z*c-x*s)*un,h=clamp(.3+hypot(tx-f.sx,tz-f.sz)/un*.8,.3,1)*(i?1:lerp(1,.6,one));f.X=lerp(f.sx,tx,a);f.Z=lerp(f.sz,tz,a);{const gt=G(tx,tz);f.gt=f.n?f.gt+(gt-f.gt)*(1-exp(-12*dt)):gt;f.n=1}f.g=lerp(f.g0,f.gt,a);
        f.y=up*h*sin(PI*Math.pow(u,.88))**1.6;f.p=u<.42?lerp(-.30,-1.15,sst(0,.42,u)):lerp(-1.15,p0,sst(.42,.95,u));f.t=(sst(0,.34,u)*(1-sst(.5,.92,u))-.14*sst(.66,.86,u)*(1-sst(.86,1,u)))*h}
      else{if(f.sw){f.sw=0;W.hit=.35+.65*min(1,v/.8);f.n=0}f.g+=(G(f.X,f.Z)-f.g)*(1-exp(-14*dt));const u=q/D;f.y=0;f.p=lerp(p0,-.30,sst(.25,1,u));f.t=0}loc(f)}W.on=1;return W}};return W}
const LR=['L','R'],mir=(L)=>L.flatMap(q=>LR.map((s,i)=>{const e=q.map(v=>Array.isArray(v)?[i?-v[0]:v[0],v[1],v[2]]:v);e[0]=q[0]+s;return e}));

// ================= ТИРАННОЗАВР
const HK=1.24,HR=[0,3.72,2.36],RD=bones([['pelvis','',0,2.55,-.25],['chest','pelvis',0,2.62,.55],['neck1','chest',0,2.98,1.52],['neck2','neck1',0,3.42,1.98],['head','neck2',...HR],['jaw','head',0,HR[1]-.15,HR[2]+.12],
  ['tail1','pelvis',0,2.58,-1.05],['tail2','tail1',0,2.54,-1.95],['tail3','tail2',0,2.47,-2.85],['tail4','tail3',0,2.40,-3.70],['tail5','tail4',0,2.36,-4.50],
  ...LR.flatMap((s,i)=>{const k=i?-1:1;return[['thigh'+s,'',k*.42,2.42,-.22],['shin'+s,'thigh'+s,k*.47,1.62,.36],['foot'+s,'shin'+s,k*.42,.72,-.34],['toe'+s,'foot'+s,k*.42,.12,.02],['arm'+s,'chest',k*.42,2.32,1.40],['hand'+s,'arm'+s,k*.54,2.00,1.36]]})]);
const RB=[['pelvis',[0,2.6,-.75],[0,2.55,.2],.56],['chest',[0,2.6,.75],[0,2.75,1.35],.62],['neck1',[0,3.02,1.6],[0,3.36,1.92],.40],['neck2',[0,3.46,2.02],[0,3.66,2.26],.36],['head',[0,3.76,2.46],[0,3.74,3.5],.33],
  ['tail1',[0,2.57,-1.25],[0,2.54,-1.8],.40],['tail2',[0,2.53,-2.1],[0,2.48,-2.7],.27],['tail3',[0,2.46,-3.0],[0,2.41,-3.55],.18],['tail4',[0,2.39,-3.85],[0,2.36,-4.35],.11],['tail5',[0,2.36,-4.65],[0,2.38,-5.4],.05],
  ...mir([['thigh',[.44,2.28,-.12],[.47,1.72,.28],.33],['shin',[.47,1.54,.29],[.43,.82,-.26],.17],['foot',[.42,.64,-.29],[.42,.24,-.06],.12],['toe',[.42,.09,.10],[.42,.07,.4],.10],['arm',[.44,2.28,1.40],[.53,2.03,1.36],.09],['hand',[.54,1.98,1.38],[.50,1.90,1.62],.07]])];
function rexG(){return once('rex',()=>{const D=lin('#241f14'),L=lin('#a3957a'),R=lin('#5a3a24'),MO=mt('#7a3530',.32,0,.25),K=(ox,oy,oz,f)=>mt('#66593c',.56,0,1,(x,y,z,o)=>{const n=wob(x*2.2+1,y*2.0,z*2.3)*.5+wob(x*6,y*5,z*6)*.22,by=z>1.9?y-(z-1.9)*.4:y;
      mixc(o,D,sst(2.55,3.05,by+n*.35)*.62);const st=sin(z*5.6+1.3*wob(x*2,y*1.6,z*1.2)+abs(x)*1.5);mixc(o,D,sst(.25,.8,st)*sst(1.9,2.5,y+n*.2)*.75);mixc(o,R,sst(.2,.7,n)*.4);
      if(z<2.35&&z>-1.7)mixc(o,L,sst(2.42,1.98,by+n*.12-(z>.9?(z-.9)*.5:0))*sst(.62,.34,abs(x))*sst(1.5,1.75,y)*.85);if(z<-1)mixc(o,L,sst(2.45,2.3,y+(-1-z)*.02)*.5);mixc(o,D,sst(.7,.15,y)*.45);if(f)f(x,y,z,o)});
  const B=K(),s=shp();s.disp=(x,y,z)=>.014*wob(x*5,y*5,z*6)+.007*wob(x*13,y*12,z*14);
  // корпус, шея, хвост
  s.ell([0,2.64,1.02],[.60,.74,.82],B,0,[-.15,0,0]).ell([0,2.50,.30],[.53,.66,.90],B,.25).ell([0,2.62,-.48],[.48,.56,.78],B,.25).cap([0,3.04,1.0],[0,2.86,-1.15],.17,.13,B,.32)
   .cap([0,2.84,1.35],[0,3.34,1.95],.50,.40,B,.25).cap([0,3.34,1.95],[0,3.70,2.42],.40,.36,B,.15).cap([0,2.55,1.45],[0,3.18,2.0],.24,.17,B,.2)
   .cap([0,2.58,-.9],[0,2.53,-1.95],.42,.28,B,.25).cap([0,2.53,-1.95],[0,2.46,-2.95],.28,.18,B,.05).cap([0,2.46,-2.95],[0,2.38,-4.1],.18,.095,B,.04).cap([0,2.38,-4.1],[0,2.40,-5.45],.095,.035,B,.03)
   .two('ell',[.40,2.42,1.25],[.18,.32,.30],B,.15)
   // ноги
   .two('ell',[.42,2.20,-.10],[.28,.66,.56],B,.16,[-.42,0,0]).two('cap',[.45,2.08,.02],[.47,1.66,.32],.33,.215,B,.10).two('cap',[.47,1.62,.32],[.43,.78,-.30],.215,.13,B,.05).two('ell',[.46,1.34,-.02],[.165,.40,.23],B,.10,[.68,0,0]).two('cap',[.42,.76,-.32],[.42,.15,.0],.142,.128,B,.06);
  for(const[a,l]of[[-.46,.48],[0,.60],[.46,.48]])s.two('cap',[.42+sin(a)*.05,.115,.02],[.42+sin(a)*l,.078,.02+cos(a)*l],.108,.074,B,.05);s.two('cap',[.40,.15,-.06],[.36,.07,-.20],.05,.03,B,.03);
  // череп
  const at=(x,y,z)=>[x,y+HR[1],z+HR[2]],DK=K(0,0,0,(x,y,z,o)=>mixc(o,D,.55));
  s.ell(at(0,.10,.18),[.31,.29,.38],B,.12).two('ell',at(.19,-.03,.22),[.135,.22,.27],B,.10).cap(at(0,.10,.42),at(0,-.005,1.17),.245,.125,B,.10).box(at(0,-.02,.72),[.175,.11,.34],.09,B,.10).cap(at(0,.285,.42),at(0,.13,1.12),.05,.045,DK,.06).ell(at(0,.245,.62),[.05,.055,.07],DK,.04).ell(at(0,.205,.80),[.045,.05,.06],DK,.04).ell(at(0,.165,.96),[.04,.045,.05],DK,.04)
   .two('cap',at(.195,.275,.24),at(.185,.262,.50),.070,.050,DK,.07).two('ell',at(.195,.325,.32),[.045,.055,.085],DK,.06).two('ell',at(.275,.165,.40),[.080,.060,.088],mt('#120d08',.5,0,.4),.02).cut2().two('ell',at(.255,.07,.74),[.05,.075,.13],DK,.07).cut2().two('ell',at(.098,.075,1.19),[.034,.026,.042],mt('#0c0807',.5),.02).cut2()
   .two('cap',at(.170,-.095,.30),at(.092,-.10,1.15),.045,.038,B,.03).box(at(0,-.25,.80),[.6,.11,.68],.01,MO,.0).cut().ell(at(0,-.05,.75),[.10,.08,.50],mt('#4a1a1a',.35,0,.2),.03).cut();
  const p=pack(RB,RD),M=(b,r,o)=>SCULPT.mesh(s,b,r,o);
  const torso=['pelvis','chest','neck1','neck2','head','tail1','tail2','tail3','tail4','tail5','thighL','thighR','shinL','shinR','footL','footR'];
  p.add(M([-.72,.62,-5.5,.72,4.2,2.25],[.074,y=>y<1.5?.058:.078,z=>z<-2.8?.062:.084],{ao:.22}),torso,.12);
  p.add(M([-.76,-.03,-.55,.76,.60,.74],[.045,.045,.050],{ao:.10}),['shinL','shinR','footL','footR','toeL','toeR'],.05);
  p.add(M([-.42,2.95,2.26,.42,4.16,3.70],[.036,y=>y<3.4?.06:.036,.040],{ao:.09}),torso,.12);
  // челюсть: у шарнира тянется за черепом
  const j=SCULPT.shape(),J=K(0,0,0,(x,y,z,o)=>mixc(o,L,sst(3.52,3.42,y)*.45)),y0=HR[1]-.15,z0=HR[2]+.12;j.disp=(x,y,z)=>.006*wob(x*13,y*12,z*14);
  j.two('cap',[.175,y0-.10,z0-.04],[.060,y0-.070,z0+.94],.105,.062,J,0).cap([0,y0-.13,z0+.0],[0,y0-.09,z0+.96],.12,.085,J,.10).two('ell',[.19,y0-.02,z0+.02],[.10,.17,.17],J,.08).ell([0,y0-.12,z0+.95],[.12,.07,.09],J,.05).box([0,y0+.21,z0+.62],[.5,.21,.52],.01,MO,0).cut().ell([0,y0-.0,z0+.55],[.115,.075,.44],mt('#3c1414',.35,0,.2),.02).cut().ell([0,y0-.055,z0+.45],[.085,.055,.42],mt('#a0524c',.28,0,.35),.02);
  p.add(SCULPT.mesh(j,[-.34,y0-.30,z0-.22,.34,y0+.18,z0+1.10],[.036,.032,.042],{ao:.08}),(x,y,z)=>['head','jaw',sst(z0-.16,z0+.12,z-(y-y0)*.4)]);
  // глотка: тёмная складка между челюстями
  {const t=SCULPT.shape();t.ell([0,y0-.02,z0+.10],[.17,.17,.20],mt('#2c0d0c',.4,0,.3),0);p.add(SCULPT.mesh(t,[-.2,y0-.2,z0-.12,.2,y0+.2,z0+.32],.07,{ao:0}),(x,y,z)=>['head','jaw',sst(y0+.14,y0-.14,y)])}
  // зубы
  const TH=mt('#cfc3a0',.24,0,0,(x,y,z,o)=>{o[0]*=.96}),hw=t=>lerp(.178,.098,t**1.3);
  for(const k of[1,-1]){for(let i=0;i<12;i++){const t=i/11,z=HR[2]+.36+t*.86,l=[.07,.10,.13,.15,.125,.155,.13,.14,.10,.11,.08,.07][i],x=k*hw(t),y=HR[1]-.11;p.add(horn([[x,y+.03,z],[x*1.03,y-l*.5,z+.012],[x*.97,y-l,z-.022]],.030,TH,5,3),'head')}
    for(let i=0;i<10;i++){const t=i/9,z=z0+.24+t*.74,l=[.07,.09,.12,.10,.13,.11,.12,.10,.12,.09][i],x=k*(t>.92?.055:lerp(.150,.070,t));p.add(horn([[x,y0-.03,z],[x*1.04,y0+l*.45,z+.01],[x,y0+l,z-.018]],.026,TH,5,3),'jaw')}}
  for(const x of[-.038,.038])p.add(horn([[x,HR[1]-.08,HR[2]+1.245],[x,HR[1]-.14,HR[2]+1.262],[x,HR[1]-.175,HR[2]+1.245]],.022,TH,5,2),'head');
  // глаза: янтарь, щель зрачка
  const ey=mt('#e08a1c',.06,0,0,(x,y,z,o)=>{const r=hypot(x,y);if(z<0||r>.040)mixc(o,lin('#0b0705'),1);else if(abs(x)<.0085*(1-(y/.045)**2)+.002)mixc(o,lin('#050302'),1);else mixc(o,lin('#6a2a08'),sst(.022,.040,r))}),eg=SCULPT.dress(new THREE.SphereGeometry(.058,14,12),ey);
  for(const k of[1,-1])p.add(SCULPT.join([[eg,k*.232,HR[1]+.172,HR[2]+.405,-.05,k*1.08,0]]),'head',0,(x,y,z)=>.5);
  // когти ног
  const CL=mt('#15110d',.25,0,0);for(const[i,b]of LR.entries()){const k=i?-1:1;for(const[a,l]of[[-.46,.48],[0,.60],[.46,.48]]){const x=k*.42+k*sin(a)*l,z=.02+cos(a)*l,dx=k*sin(a),dz=cos(a);p.add(horn([[x-dx*.03,.075,z-dz*.03],[x+dx*.09,.085,z+dz*.09],[x+dx*.19,.012,z+dz*.19]],.052,CL,6,4),'toe'+b)}}
  // лапки
  for(const[i,b]of LR.entries()){const k=i?-1:1,a=SCULPT.shape();a.cap([k*.40,2.36,1.42],[k*.53,2.02,1.35],.125,.078,B,0).cap([k*.53,2.02,1.35],[k*.50,1.90,1.60],.076,.052,B,.03).ell([k*.50,1.89,1.64],[.055,.05,.07],B,.03);const f=[[k*.055,.0],[-k*.045,-.01]];for(const[x,y]of f)a.cap([k*.50+x*.5,1.885,1.66],[k*.50+x,1.85+y,1.76],.034,.026,B,.02);
    p.add(SCULPT.mesh(a,[k>0?.26:-.67,1.76,1.22,k>0?.67:-.26,2.5,1.82],.037,{ao:.05}),['chest','arm'+b,'hand'+b],.05);for(const[x,y]of f)p.add(horn([[k*.50+x,1.855+y,1.75],[k*.50+x*1.15,1.85+y,1.83],[k*.50+x*1.1,1.77+y,1.88]],.026,CL,5,3),'hand'+b)}
  return p.geo(1.25)})}
const rexM=()=>hide('rex',{f1:'2.7',f2:'.60',h1:'.0052',h2:'.020',far:0,frost:'vK.z*smoothstep(.42,.93,normalize(vM).y+(q1.r-.5)*.30+(q2.b-.5)*.7)*smoothstep(1.9,2.7,vO.y)*.62'});
const PN=['y','x','pi','ya','ro','cp','cy','cr','n1','n1y','n2','n2y','h','hy','hr','jaw','tp','ty','ta','ap','ae','aw','lL','lR','z'],PX={};PN.forEach((k,i)=>PX[k]=i);const NP=PN.length;
// смесь режимов: у каждого своя поза, веса плавно перетекают
// песня сменилась, и такт прыгнул: танец догоняет новый такт плавно (цикл танца 4 такта)
function tact(){let p=null,o=0,k=9;const e=()=>k>3?0:(1+7*k)*exp(-7*k);return(x,dt)=>{if(p!==null&&abs(x-p)>.5){o=p+o*e()-x;o-=4*Math.round(o/4);k=0}k+=dt;p=x;return x+o*e()}}
function mixer(ms,rate){const W=new Float64Array(ms.length),V=new Float64Array(ms.length),T=new Float64Array(ms.length),Q=new Float64Array(NP),A=new Float64Array(NP),L=new Float64Array(NP),O=new Float64Array(NP);let cur=-1,oT=9;W[0]=1;return{W,T,Q,A,step(dt,m,f){let c=ms.indexOf(m),re=0;if(c<0)c=0;if(c!==cur){if(cur>=0&&W[c]>.02)re=1;/* поза ещё не отзвучала, а её запускают снова: разницу гасим */T[c]=0;cur=c}let s=0;const K=rate*1.9;for(let i=0;i<W.length;i++){T[i]+=dt;const g=i===c?1:0,x=W[i]-g,e=exp(-K*dt),j=(V[i]+K*x)*dt;/* разгон и торможение, а не толчок */W[i]=clamp(g+(x+j)*e,0,1);V[i]=(V[i]-K*j)*e;if(W[i]<.002&&i!==c)W[i]=V[i]=0;s+=W[i]}
    A.fill(0);for(let i=0;i<W.length;i++)if(W[i]){Q.fill(0);f(i,T[i],Q);const w=W[i]/s;for(let j=0;j<NP;j++)A[j]+=Q[j]*w}oT+=dt;if(re){oT=0;for(let j=0;j<NP;j++)O[j]=L[j]-A[j]}if(oT<1){const k=(1+9*oT)*exp(-9*oT);for(let j=0;j<NP;j++)A[j]+=O[j]*k}L.set(A);return A}}}
const pose=(B,A,def,tail,arms)=>{const p=B.pelvis;p.position.set(A[PX.x],def.pelvis.y+A[PX.y],def.pelvis.z+A[PX.z]);p.rotation.set(A[PX.pi],A[PX.ya],A[PX.ro]);B.chest.rotation.set(A[PX.cp],A[PX.cy],A[PX.cr]);B.neck1.rotation.set(A[PX.n1],A[PX.n1y],0);B.neck2.rotation.set(A[PX.n2],A[PX.n2y],0);B.head.rotation.set(A[PX.h],A[PX.hy],A[PX.hr]);B.jaw.rotation.x=A[PX.jaw]};
const RM=['stand','run','roar','catch','dance'];
function rex(){const g=rexG(),{S,B}=skel(RD,g,rexM()),R=new THREE.Group(),leg=legs(RD,B),mx=mixer(RM,6.5),tk=tact();S.castShadow=S.receiveShadow=true;R.add(S);R.name='rex';
  const TL=[1,2,3,4,5].map(i=>B['tail'+i]),AR=LR.map(s=>B['arm'+s]),HN=LR.map(s=>B['hand'+s]);B.head.scale.setScalar(HK);let t=0,ph=0,v=0,vs=0,b=0,hat=null,gf=null,hold=0,seen=0,xo=0,zo=0,yo=0,ox=0,vx=0,vn=1,oy=0,wy=0;const mo=new V3(0,-.16,.98);
  const F=(m,T,q)=>{const r=sst(2,15,vs),w=sst(.1,2,vs),c2=cos(TAU*2*(ph-.12)),c1=cos(TAU*(ph-.12));
    // основа: дыхание и осадка на бегу
    const br=sin(t*1.7);q[PX.y]=lerp(.02+.012*br,-.16-.10*r,w)-(.03+.07*r)*c2*w;q[PX.pi]=lerp(-.02,.03+.07*r,w)+.02*c2*r;q[PX.ya]=.07*c1*w;q[PX.ro]=.045*c1*w;q[PX.x]=-.05*c1*w*(1-r*.5);q[PX.cy]=-.10*c1*w;q[PX.cr]=-.03*c1*w;q[PX.cp]=.008*br+.05*r;
    q[PX.n1]=.02*br*(1-w)+.20*w+.20*r+.03*c2*w;q[PX.n2]=.10*w+.18*r;q[PX.h]=-.10*w-.40*r-.05*c2*w;q[PX.jaw]=.05+.025*br+.16*r+.04*r*c2;q[PX.tp]=lerp(.012*br,-.015-.02*r,w)+.018*c2*r;q[PX.ta]=lerp(.05,.085,w);q[PX.ap]=.05*br+.25*r;q[PX.ae]=-.2*r;q[PX.aw]=.10*w;
    if(m===0){q[PX.n1y]=.16*sin(t*.43)*sst(0,1,T);q[PX.hy]=.28*sin(t*.43-.4)+.05*sin(t*1.9);q[PX.hr]=.07*sin(t*.61);q[PX.h]+=.04*sin(t*.9)}
    if(m===2){const a=sst(0,.45,T),k=sst(.25,.65,T),j=k*(.02*sin(t*47)+.015*sin(t*31));q[PX.pi]-=.13*a;q[PX.cp]-=.10*a;q[PX.n1]=-.05*a+j;q[PX.n2]=-.16*a;q[PX.h]=-.16*a+j;q[PX.hy]=.10*sin(t*3.1)*k;q[PX.hr]=j*2;q[PX.jaw]=.05+.93*k+j;q[PX.y]+=-.06*a;q[PX.tp]-=.03*a;q[PX.ta]=.09;q[PX.ap]=-.7*a+j*4;q[PX.ae]=-.5*a}
    if(m===3){// выпад с раскрытой пастью, щелчок, довольная трёпка
      const a=sst(0,.28,T)*(1-sst(.42,.75,T)),e=T-.55,k=sst(0,.15,e)*(1-sst(1.7,2.6,e)),sw=sin(e*14.5)*k,hp=sst(.6,1.1,T);q[PX.pi]-=.10*a-.02*hp;q[PX.n1]+=-.30*a-.10*hp;q[PX.n2]+=-.22*a-.06*hp;q[PX.h]+=-.24*a+.06*hp-.04*abs(sw);q[PX.z]=.20*a;q[PX.y]+=.06*a-.03*abs(sw);q[PX.jaw]=.05+.90*sst(.02,.26,T)*(1-sst(.36,.47,T))+.05*k*abs(sw);
      q[PX.n1y]=.14*sw;q[PX.n2y]=.20*sw;q[PX.hy]=.26*sw+.10*sin(t*2.2)*hp;q[PX.hr]=-.24*sw+.16*sin(t*2.6)*hp*(1-k);q[PX.cy]+=-.05*sw;q[PX.ta]=.07+.14*k;q[PX.ap]=-.5*k+.4*sw;q[PX.ae]=-.5*k}
    if(m===4){// раз — левая, два — правая; лапки качают, башка кивает
      const s=sin(PI*b),f=frac(b),p=exp(-f*5)*(1-exp(-f*40)),c=cos(PI*b),n=sin(PI*b*.5);q[PX.x]=-.17*s;q[PX.y]=-.17-.13*p+.05*abs(s);q[PX.pi]=-.07+.05*p;q[PX.ya]=.10*c;q[PX.ro]=.11*s;q[PX.cr]=-.10*s;q[PX.cy]=.14*c;q[PX.cp]=-.04;q[PX.n1]=-.14+.20*p;q[PX.n2]=-.08+.12*p;q[PX.n1y]=.18*c;q[PX.n2y]=.12*c;q[PX.h]=.02+.30*p;q[PX.hr]=.36*s;q[PX.hy]=-.22*c+.12*n;q[PX.jaw]=.14+.22*p;q[PX.ty]=.16*c;q[PX.ta]=.05;q[PX.tp]=.05*p-.01;q[PX.ap]=-.75-.65*s;q[PX.aw]=.5;q[PX.ae]=-.45-.35*p;q[PX.lL]=max(0,s)**1.3;q[PX.lR]=max(0,-s)**1.3}
    if(hold&&m!==2)q[PX.jaw]=m===3?max(q[PX.jaw],.40):.42};
  const u=R.userData;u.kind='rex';u.bones=B;u.update=(dt,st)=>{dt=min(dt||0,.1);t+=dt;const m=st&&st.mode||'stand';v=max(0,st&&st.speed!==undefined?st.speed:m==='run'?12:0);b=tk(st&&st.beat!==undefined?st.beat:t*2,dt);vs+=(v-vs)*(1-exp(-5*dt));
    // место и поворот приходят ступеньками (бросок вбок, конец броска): тело догоняет их мягко, за десятую секунды
    {const X=R.position.x,Z=R.position.z,y=R.rotation.y;if(dt>1e-4){const dy=atan2(sin(y-yo),cos(y-yo));if(!seen||hypot(X-xo,Z-zo)>dt*60+.5||abs(dy)>1){ox=vx=oy=wy=0;vn=1}else{const n=(X-xo)/dt;if(vn){vx=n;vn=0}vx+=(n-vx)*(1-exp(-9*dt));ox+=(vx-n)*dt;ox*=exp(-3*dt);oy-=dy;/* пружина без отскока */wy+=(-196*oy-28*wy)*dt/(1+28*dt+196*dt*dt);oy+=wy*dt}seen=1;xo=X;zo=Z;yo=y}S.rotation.y=oy;S.position.set(ox*cos(y),0,ox*sin(y))}
    // длина цикла и доля опоры по скорости; размах опоры не больше того, что достаёт нога
    const k=sst(1,14,v),SL=v<6?lerp(2.7,5.0,v/6):lerp(5.0,11.5,(v-6)/22),D=v<6?lerp(.62,.44,v/6):clamp(2.36/SL,.2,.44),A=SL*D/2,w=sst(.05,.8,v);ph=frac(ph+v*dt/SL);
    const a=mx.step(dt,m,F);pose(B,a,RD);const dn=mx.W[4],wt=sst(.1,2,vs);
    for(let i=0;i<2;i++){const s=i?-1:1,g=gait(frac(ph+i*.5),D,A*w,lerp(.28,.72,k)*w,.62),l=a[i?PX.lR:PX.lL];leg(i,s*lerp(.44+.08*dn,.24,w*(.4+.6*k)),g.y+l*.46,.06+g.z+l*.10,lerp(.62,g.p,w)-l*.75,g.t*w+l*.55)}
    for(let i=0;i<5;i++){const T=TL[i],f=(i+1)/5;T.rotation.x=a[PX.tp]*(1+f)+(i>2?-.03:0);T.rotation.y=a[PX.ty]*(.6+f*.6)*cos(i*.5)+a[PX.ta]*(sin(TAU*ph-i*.75)*wt+sin(t*1.15-i*.75)*(1-wt))*(.6+f)-(i?0:a[PX.ya]*1.6)}
    for(let i=0;i<2;i++){const s=i?-1:1,z=TAU*ph+i*PI,y=t*2+i*PI;AR[i].rotation.x=a[PX.ap]*(i?lerp(1,.35,dn):1)-(i?.9*dn:0)+a[PX.aw]*(sin(z)*wt+sin(y)*(1-wt));AR[i].rotation.z=s*.12*a[PX.aw];HN[i].rotation.x=a[PX.ae]+.5*a[PX.aw]*(sin(z-.6)*wt+sin(y-.6)*(1-wt))}};
  u.mouth=o=>{B.head.updateWorldMatrix(true,false);return o.copy(mo).applyMatrix4(B.head.matrixWorld)};
  u.hat=on=>{if(on&&!hat){hat=NYP.hat();hat.scale.set(3.5,3.5,3.3);hat.position.set(0,.335,.06);hat.rotation.set(-.10,.0,0);hat.castShadow=true;B.head.add(hat)}if(hat)hat.visible=!!on};
  u.gift=on=>{hold=on?1:0;if(on&&!gf){gf=NYP.gift(0);gf.scale.setScalar(.80);gf.position.set(0,-.455,.96);gf.rotation.set(.16,.10,0);B.head.add(gf)}if(gf)gf.visible=!!on};
  u.update(0,{mode:'stand'});return R}

// ================= СТАРЫЙ ГОД: ледяной ящер из Blender (scan/god.js: сетка, веса, картинки). Скелет прежний, шире стали только плечи и локти
// лепка в 4 единицы высоты, внутренняя группа ужимает до 1
const ZD=bones([['pelvis','',0,1.45,-.10],['chest','pelvis',0,1.95,-.02],['neck1','chest',0,2.66,.10],['neck2','neck1',0,2.92,.24],['head','neck2',0,3.10,.42],['jaw','head',0,2.90,.52],
  ['tail1','pelvis',0,1.18,-.62],['tail2','tail1',0,.78,-1.22],['tail3','tail2',0,.42,-1.90],['tail4','tail3',0,.22,-2.66],['tail5','tail4',0,.17,-3.40],
  ...LR.flatMap((s,i)=>{const k=i?-1:1;return[['thigh'+s,'',k*.46,1.36,-.06],['shin'+s,'thigh'+s,k*.60,.84,.30],['foot'+s,'shin'+s,k*.60,.34,-.12],['toe'+s,'foot'+s,k*.60,.11,.10],['arm'+s,'chest',k*.74,2.46,.06],['hand'+s,'arm'+s,k*1.02,1.88,.16]]})]);
const gbin=(k,T)=>{const b=atob(GOD_GEO[k]),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new T(a.buffer)};
function zillaG(){return once('zil',()=>{const D=GOD_GEO,g=new THREE.BufferGeometry(),p=gbin('p',Int16Array),P=new Float32Array(p.length),ord=Object.keys(ZD),j=gbin('j',Uint8Array),re=D.bones.map(n=>ord.indexOf(n)),A=(n,a,z,q)=>g.setAttribute(n,new THREE.BufferAttribute(a,z,q));
  for(let i=0;i<p.length;i++)P[i]=p[i]*D.s/32767;for(let i=0;i<j.length;i++)j[i]=re[j[i]];A('position',P,3);A('normal',gbin('n',Int8Array),3,true);A('uv',gbin('u',Uint16Array),2,true);A('aV',gbin('a',Uint8Array),4,true);A('skinIndex',j,4);A('skinWeight',gbin('w',Uint8Array),4,true);
  g.setIndex(new THREE.BufferAttribute(gbin('i',D.big?Uint32Array:Uint16Array),1));g.computeBoundingSphere();g.boundingSphere.radius*=1.35;g.computeBoundingBox();return g})}
// картинки лежат в god.js; на телефоне вдвое меньше
const gtex=(k,srgb)=>once('gt'+k,()=>{const t=new THREE.Texture(),im=new Image(),sm=matchMedia('(pointer:coarse)').matches;if(srgb)t.encoding=THREE.sRGBEncoding;t.anisotropy=8;im.onload=()=>{let c=im;if(sm){c=document.createElement('canvas');c.width=im.width/2;c.height=im.height/2;c.getContext('2d').drawImage(im,0,0,c.width,c.height)}t.image=c;t.needsUpdate=true};if(k==='t')t.wrapS=t.wrapT=THREE.RepeatWrapping;im.src='data:image/webp;base64,'+GOD_GEO.im[k];return t});
// aV: пасть, затенение, иней/блеск льда, оттенок. Картинка m: затенение, грубость, свечение (корень)
const zillaM=uC=>once(uC?'mzilp':'mzil',()=>{const tQ=gtex('t'),tM=gtex('m');const m=std({map:gtex('d',1),normalMap:gtex('n'),roughness:1,skinning:!uC,snow:'0.',frost:'.34*smoothstep(.60,1.05,normalize(vM).y+(gq.g-.5)*1.5)*(1.-vV.x)'});m.name='dino_zilla';
  m.onBeforeCompile=s=>{s.uniforms.tQ={value:tQ};s.uniforms.tM={value:tM};s.uniforms.uG=GLOW;s.uniforms.uTd=U.t;s.uniforms.uF=FIRE;
    s.vertexShader='attribute vec4 aV;varying vec4 vV;varying vec3 vO,vM;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvV=aV;vO=position;vM=normal;');
    s.fragmentShader=`uniform sampler2D tQ,tM;uniform float uG,uTd,uF;varying vec4 vV;varying vec3 vO,vM;
vec3 tri3(vec3 p,vec3 n){vec3 w=pow(abs(n),vec3(4.));w/=w.x+w.y+w.z;return texture2D(tQ,p.zy).rgb*w.x+texture2D(tQ,p.xz+.31).rgb*w.y+texture2D(tQ,p.xy+.57).rgb*w.z;}
vec3 bmp_(vec3 p,vec3 n,vec2 d){vec3 a=dFdx(p),b=dFdy(p),r=cross(b,n),q=cross(n,a);float e=dot(a,r);return normalize(abs(e)*n-sign(e)*(d.x*r+d.y*q));}
`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec3 mk=texture2D(tM,vUv).rgb,gq=tri3(vO*2.2,normalize(vM));mk.b*=mk.b;float ao_=mk.r*vV.y,nr_=smoothstep(.0085,.0014,length(fwidth(vO)))*(1.-vV.x)*step(.2188,vUv.y)*(1.-.92*vV.z);mk.b=mix(mk.b,smoothstep(.16,.70,mk.b)*1.7,nr_);ao_=mix(ao_,1.,.45*nr_);
  diffuseColor.rgb*=(.80+.40*vV.w)*mix(1.,.50+1.35*gq.g,nr_);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.60,.68,.76),min(1.,gq.b*nr_*.62));float fu_=step(.094,vUv.y)*(1.-step(.2188,vUv.y));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.50,.60,.70),fu_*smoothstep(.5,1.1,vV.z)*.42);`)
     .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(mk.g+nr_*((.5-gq.g)*.5+gq.b*.3),mix(.06,.24,step(.2188,vUv.y)),1.);')
     // вблизи поверх запечённого рельефа мелкая крошка льда
     .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  {float H=nr_*gq.r*.021*length(fwidth(vViewPosition))/max(length(fwidth(vO)),1e-7);normal=bmp_(-vViewPosition,normal,vec2(dFdx(H),dFdy(H)));}`)
     .replace('#include <emissivemap_fragment>','{float st_=1.-step(.2188,vUv.y);totalEmissiveRadiance=mix(totalEmissiveRadiance,vec3(dot(totalEmissiveRadiance,vec3(.35,.45,.35))),.62*st_)*(.12+min(3.4*diffuseColor.rgb,vec3(1.1)))*ao_*(.42+.95*clamp(.30+normal.y*.62-normal.x*.34,0.,1.))/* ночной подсвет лепит форму, а не заливает ровно */*mix(1.,.74*ao_,st_);}')
     // кромка на просвет, чтобы силуэт не тонул в ночи
     .replace('#include <aomap_fragment>',`#include <aomap_fragment>\n{float e=1.-abs(dot(normalize(vViewPosition),geometryNormal));reflectedLight.indirectDiffuse*=(2.3+1.2*nr_)*ao_;reflectedLight.indirectSpecular*=ao_;reflectedLight.directDiffuse*=.55+.45*ao_;{vec3 d_=reflectedLight.directDiffuse;float l_=max(d_.r,max(d_.g,d_.b)),k_=max(l_-.34,0.);reflectedLight.directDiffuse=d_*((min(l_,.34)+k_/(1.+3.*k_))/max(l_,1e-4));}/* фара и луна в упор не выжигают морду добела */reflectedLight.indirectDiffuse+=(diffuseColor.rgb*.5+.014)*e*e*e*.8*ao_;}`)
     .replace('#include <fog_fragment>',`{float fq=1.-exp(-fogDensity*fogDensity*fogDepth*fogDepth*.30);gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,fq);
  float er=1.-abs(dot(normalize(vViewPosition),normal));gl_FragColor.rgb+=vec3(.020,.034,.060)*er*er*(1.-fq*.5)*ao_;float pu=.86+.14*sin(uTd*2.1+vO.y*3.),gk=mk.b*(vUv.y>.2188&&vV.x>.02?mix(uG*2.1,2.6*uF*mix(.55,1.,smoothstep(0.,.5,uF)),smoothstep(.1,.6,vV.x)):vV.x>.2?uG*mix(6.4,2.2,smoothstep(.012,.003,length(fwidth(vO)))):uG*2.1);gl_FragColor.rgb+=mix(vec3(.10,.58,.95),vec3(.80,.95,1.),smoothstep(.7,2.6,gk))*gk*pu*(1.-fq*.55);}`);
    if(uC){s.uniforms.uC=uC;s.vertexShader='attribute vec3 aO;varying vec3 wQ;\n'+s.vertexShader.replace('vO=position;','vO=aO;wQ=(modelMatrix*vec4(position,1.)).xyz;');s.fragmentShader='varying vec3 wQ;uniform vec3 uC;\n'+s.fragmentShader.replace('#include <color_fragment>',PAWCUT+'#include <color_fragment>')}};
  m.customProgramCacheKey=()=>uC?'god_paw':'god_ice';return m});
// просвет к машине, как был в wall.js: рука не закрывает Кочку
const PAWCUT=`{vec3 e_=uC-cameraPosition,w_=wQ-cameraPosition;float D_=length(e_);e_/=D_;float t_=dot(w_,e_),r_=length(w_-e_*t_),k_=max(smoothstep(2.6,1.5,r_*D_/max(t_,.5))*step(t_,D_+.4),smoothstep(5.5,3.,length(w_)));if(k_>fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))))-.002+step(k_,.001))discard;}
`;
// лапа у дома (wall.js): правая рука той же модели тремя кусками. Кисть: пальцы по +z, тыл по +y; плечо и предплечье: 0..1 по z
function paw(hand,arm,uC){const g=zillaG(),K=['position','normal','uv','aV'],P=g.attributes.position,NO=g.attributes.normal,UV=g.attributes.uv,AV=g.attributes.aV,SI=g.attributes.skinIndex,SW=g.attributes.skinWeight,ord=Object.keys(ZD),iA=ord.indexOf('armR'),iH=ord.indexOf('handR'),V=a=>new V3(...a),m=zillaM(uC);
  const wt=(v,b)=>{let s=0;for(let k=0;k<4;k++)if(SI.array[v*4+k]===b)s+=SW.array[v*4+k]/255;return s};
  const E=new V3(-1.02,1.88,.16),SH=new V3(-.74,2.46,.06),F=new V3(.07,-.30,.50).normalize(),S=new V3().crossVectors(F,new V3(0,1,0)).normalize(),U=new V3().crossVectors(S,F).normalize(),A=E.clone().sub(SH),La=A.length();A.normalize();const Sa=new V3().crossVectors(A,new V3(0,0,1)).normalize(),Ua=new V3().crossVectors(Sa,A).normalize(),p=new V3(),n=new V3();
  // в осях (вбок, тыл, вдоль) тройка правая: x=U×z
  const cut=(use,O,X,Y,Z,map,ks)=>{const ix=[],mp=new Map(),I=g.index.array;for(let i=0;i<I.length;i+=3)if((ks||I[i]<LK)&&use(I[i])&&use(I[i+1])&&use(I[i+2]))for(let k=0;k<3;k++){const v=I[i+k];if(!mp.has(v))mp.set(v,mp.size);ix.push(mp.get(v))}
    const N=mp.size,a={position:new Float32Array(N*3),normal:new Float32Array(N*3),uv:new Float32Array(N*2),aV:new Float32Array(N*4),aO:new Float32Array(N*3)};for(const[v,j]of mp){p.fromBufferAttribute(P,v);p.toArray(a.aO,j*3);p.sub(O);const q=map(p.dot(X),p.dot(Y),p.dot(Z));a.position.set(q.slice(0,3),j*3);n.fromBufferAttribute(NO,v);if(NO.array instanceof Int8Array)n.divideScalar(127);n.normalize();
      // нормаль под растяжение куска
      a.normal.set(new V3(n.dot(X)/q[3],n.dot(Y)/q[3],n.dot(Z)/q[4]).normalize().toArray(),j*3);for(let k=0;k<2;k++)a.uv[j*2+k]=UV.array[v*2+k]/65535;for(let k=0;k<4;k++)a.aV[j*4+k]=AV.array[v*4+k]/255}
    const G=new THREE.BufferGeometry();for(const k in a)G.setAttribute(k,new THREE.BufferAttribute(a[k],k==='uv'?2:k==='aV'?4:3));G.setIndex(ix);return G};
  // рука у дома вытянута, кожа тянется вместе с ней, а пряди сажаются заново в своём размере: rk,L масштаб куска в мире, S рост пряди, sp шаг
  const LK=GOD_GEO.lk[0],SK=GOD_GEO.lk[1]/* точек в клоке */,NK=(P.count-LK)/SK|0,fur_=(G,rk,L,S,sp,ok)=>{const gp=G.attributes.position,ga=G.attributes.aV,ix=G.index.array,W_=[rk,rk,L],w=(v,o)=>o.set(gp.getX(v)*rk,gp.getY(v)*rk,gp.getZ(v)*L),a=new V3(),b=new V3(),c=new V3(),e=new V3(),h=new V3(),C=[],T=[];let sum=0,sd=7;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
    for(let i=0;i<ix.length;i+=3){w(ix[i],a);w(ix[i+1],b);w(ix[i+2],c);sum+=e.subVectors(b,a).cross(h.subVectors(c,a)).length();T.push(sum)}
    for(let n=0;n<5200;n++){const r=rnd()*sum;let lo=0,hi=T.length-1;while(lo<hi){const m=lo+hi>>1;T[m]<r?lo=m+1:hi=m}const i=lo*3;let u=rnd(),v=rnd();if(u+v>1){u=1-u;v=1-v}w(ix[i],a);w(ix[i+1],b);w(ix[i+2],c);const nn=e.subVectors(b,a).cross(h.subVectors(c,a)).normalize().clone(),q=(1-u-v)*ga.getZ(ix[i])+u*ga.getZ(ix[i+1])+v*ga.getZ(ix[i+2]),o=a.clone().multiplyScalar(1-u-v).addScaledVector(b,u).addScaledVector(c,v);if(!ok(o.z/L,q)||C.some(k=>k.o.distanceToSquared(o)<sp*sp))continue;C.push({o,n:nn})}
    const N0=gp.count,N=C.length*SK,A={position:3,normal:3,uv:2,aV:4,aO:3},B={};for(const k in A){B[k]=new Float32Array((N0+N)*A[k]);B[k].set(G.attributes[k].array)}for(let i=0;i<N0;i++){B.aO[i*3]=gp.getX(i)*rk/S;B.aO[i*3+1]=gp.getY(i)*rk/S;B.aO[i*3+2]=gp.getZ(i)*L/S}
    const I2=Array.from(ix),tri=[];for(let i=0,I=g.index.array;i<I.length;i+=3)if(I[i]>=LK&&I[i]<LK+SK)tri.push(I[i]-LK,I[i+1]-LK,I[i+2]-LK);const M=new THREE.Matrix4(),R=new THREE.Matrix4(),z=new V3(),x=new V3(),y=new V3();
    C.forEach((k,m)=>{const s=LK+(rnd()*NK*.95|0)*SK,at=N0+m*SK;a.fromBufferAttribute(P,s);b.fromBufferAttribute(P,s+2);const r0=a.clone().add(b).multiplyScalar(.5);x.subVectors(b,a).normalize();a.fromBufferAttribute(P,s+4);b.fromBufferAttribute(P,s+6);z.addVectors(a,b).multiplyScalar(.5).sub(r0).normalize();y.crossVectors(x,z).normalize();z.crossVectors(y,x);M.makeBasis(x,y,z).transpose();
      const up=.30+.25*rnd();z.set((rnd()-.5)*.5,(rnd()-.5)*.5,1);z.addScaledVector(k.n,-z.dot(k.n)).normalize().multiplyScalar(Math.cos(up)).addScaledVector(k.n,Math.sin(up));y.copy(k.n).addScaledVector(z,-k.n.dot(z)).normalize();x.crossVectors(z,y);R.makeBasis(x,y,z).multiply(M);const S1=S*(.85+.35*rnd());
      for(let j=0;j<SK;j++){const v=s+j,w1=at+j;p.fromBufferAttribute(P,v).sub(r0).applyMatrix4(R).multiplyScalar(S1).add(k.o).addScaledVector(k.n,-.02*S);n.fromBufferAttribute(NO,v).normalize().applyMatrix4(R);for(let t=0;t<3;t++){const c_=t?t>1?'z':'y':'x';B.position[w1*3+t]=p[c_]/W_[t];B.aO[w1*3+t]=p[c_]/S;n[c_]*=W_[t]}n.normalize().toArray(B.normal,w1*3);B.uv[w1*2]=UV.array[v*2]/65535;B.uv[w1*2+1]=UV.array[v*2+1]/65535;for(let t=0;t<4;t++)B.aV[w1*4+t]=AV.array[v*4+t]/255}for(const t of tri)I2.push(at+t)});
    const Q=new THREE.BufferGeometry();for(const k in A)Q.setAttribute(k,new THREE.BufferAttribute(B[k],A[k]));Q.setIndex(I2);return Q};
  const f=v=>p.fromBufferAttribute(P,v).sub(E).dot(F),X=new V3().crossVectors(U,F),Xa=new V3().crossVectors(Ua,A),k=10;
  const gh=cut(v=>wt(v,iH)>.5&&f(v)>.40,E,X,U,F,(x,y,z)=>[x*k,y*k,(z-.62)*k,k,k],1);
  const gf=fur_(cut(v=>wt(v,iH)>.45&&f(v)<.56,E,X,U,F,(x,y,z)=>[x*8.8,y*8.8,z/.50,8.8,2]),1.45,17.7,11,1.1,(z,q)=>q>.45&&z<.86);
  const gu=fur_(cut(v=>wt(v,iA)>.40,SH,Xa,Ua,A,(x,y,z)=>{const t=z/La,r=7.6-2.6*min(1,max(0,t));return[x*r,y*r,t,r,1/La]}),2.7,44,18,2.0,(z,q)=>q>.45||z<.45);
  // шары локтя и запястья берут кожу с одного треугольника тыла кисти
  const ih=gh.index.array,uh=gh.attributes.uv.array,ph=gh.attributes.position.array;let bt=0,bs=-1;for(let i=0;i<ih.length;i+=3){const v=ih[i];if(uh[v*2+1]<.23||uh[ih[i+1]*2+1]<.23||uh[ih[i+2]*2+1]<.23)continue;const s=ph[v*3+1]-abs(ph[v*3])-abs(ph[v*3+2]+.6);if(s>bs||bt===0&&i===0){bs=s;bt=i}}
  const ball=new THREE.SphereGeometry(1,16,12),bp=ball.attributes.position,bu=ball.attributes.uv,av=new Float32Array(bp.count*4),ao=new Float32Array(bp.count*3);for(let i=0;i<bp.count;i++){const c=.2+.25*bu.getX(i),d=.2+.25*bu.getY(i),t=[1-c-d,c,d];let x=0,y=0;for(let q=0;q<3;q++){x+=uh[ih[bt+q]*2]*t[q];y+=uh[ih[bt+q]*2+1]*t[q]}bu.setXY(i,x,y);av.set([0,.5,0,.1],i*4);ao.set([bp.getX(i)*.2,bp.getY(i)*.2,bp.getZ(i)*.2],i*3)}ball.setAttribute('aV',new THREE.BufferAttribute(av,4));ball.setAttribute('aO',new THREE.BufferAttribute(ao,3));
  m.emissive.setRGB(.10,.16,.26);m.emissiveIntensity=.12;while(hand.children.length)hand.remove(hand.children[0]);const h=new THREE.Mesh(gh,m);h.frustumCulled=false;h.castShadow=true;hand.add(h);
  arm.a.geometry=gu;arm.b.geometry=gf;arm.j.geometry=ball;arm.w.geometry=ball.clone().scale(.72,.72,.72);for(const o of[arm.a,arm.b,arm.j,arm.w])o.material=m}
function zilla(){const g=zillaG(),{S,B}=skel(ZD,g,zillaM()),R=new THREE.Group(),I=new THREE.Group(),leg=legs(ZD,B),mx=mixer(['walk','fire','dance'],3),tk=tact();S.castShadow=S.receiveShadow=false;I.scale.setScalar(ZK);I.add(S);R.add(I);R.name='zilla';
  const TL=[1,2,3,4,5].map(i=>B['tail'+i]),AR=LR.map(s=>B['arm'+s]),HN=LR.map(s=>B['hand'+s]),E=[1,-1].map(k=>new V3(k*.180,.030,.385)),mo=new V3(0,-.30,.62),wk=walker(.62,1.55,.30,.40*.75,.62,.50,.12);let t=0,ph=.2,v=0,vs=0,b=0,tl=0,tv=0,dip=0,dv=0,imp=0;
  const F=(m,T,q)=>{const w=wg,c1=cos(TAU*(ph-.2)),c2=cos(TAU*2*(ph-.2)),br=sin(t*.9);q[PX.y]=-.05-.035*c2*w+.008*br;q[PX.x]=-.13*c1*w;q[PX.ro]=.07*c1*w;q[PX.ya]=.10*sin(TAU*ph)*w;q[PX.pi]=.05*w;q[PX.cy]=-.15*sin(TAU*ph)*w;q[PX.cr]=-.09*c1*w;q[PX.cp]=.03+.012*br;q[PX.n1]=.02*br;q[PX.h]=.05-.03*c2*w;q[PX.hy]=.10*sin(t*.37);q[PX.jaw]=.07+.02*br;q[PX.ta]=.10;q[PX.ap]=-.10;q[PX.aw]=.16*w+.03;q[PX.ae]=-.15;
    if(m===1){const a=sst(0,.7,T)*(1-sst(.9,1.25,T)),k=sst(.95,1.3,T),j=.010*sin(t*41)*k;q[PX.cp]=-.16*a+.20*k;q[PX.n1]=-.22*a+.10*k+j;q[PX.n2]=-.20*a+.05*k;q[PX.h]=-.18*a-.02*k+j;q[PX.jaw]=.12+.10*a+.60*k+j;q[PX.hy]=.22*sin(T*.8)*k;q[PX.y]-=.05*k;q[PX.ap]=.35*a-.75*k;q[PX.aw]*=.3;q[PX.ae]=-.45*k;q[PX.tp]=.03*k}
    if(m===2){const s=sin(PI*b),f=frac(b),p=exp(-f*4.5)*(1-exp(-f*40)),c=cos(PI*b);q[PX.x]=-.20*s;q[PX.y]=-.08-.08*p;q[PX.ro]=.12*s;q[PX.ya]=.14*c;q[PX.cr]=-.16*s;q[PX.cy]=.22*c;q[PX.cp]=.08*p;q[PX.n1y]=.12*c;q[PX.h]=.05+.24*p;q[PX.hr]=.30*s;q[PX.jaw]=.12+.25*p;q[PX.ty]=.24*c;q[PX.ta]=.03;q[PX.ap]=-1.5-.7*s;q[PX.ae]=-.5;q[PX.lL]=max(0,s)**1.3;q[PX.lR]=max(0,-s)**1.3}};
  let wg=0;const u=R.userData;u.kind='zilla';u.bones=B;/* хозяин сцены ставит u.foot={sync,gy,one}: стопы приколоты к земле (epic.js) */u.foot=null;u.phase=x=>{ph=x;wk.on=0};u.update=(dt,st)=>{dt=min(dt||0,.1);t+=dt;const m=st&&st.mode||'walk',sc=max(R.scale.y*ZK,1e-6);v=max(0,st&&st.speed!==undefined?st.speed:m==='walk'?R.scale.y*.07:0)/sc;b=tk(st&&st.beat!==undefined?st.beat:t*1.6,dt);FIRE.value+=((m==='fire'&&mx.T[1]>.8?2.4:m==='fire'?.9:.06)-FIRE.value)*(1-exp(-5*dt));
    const D=.62,SL=1.55,A=SL*D/2,fo=u.foot;let w,tg=0;
    if(fo){fo.v=v*sc;wk.ph=ph;wk.step(dt,R,sc,fo);ph=wk.ph;w=wg=wk.w;vs=wk.s;/* вес: тело чуть проседает на касании, хвост отстаёт от поворота и хода вбок */imp+=wk.hit;tg=clamp(wk.lat*.16+wk.yr*.35,-.3,.3)}
    else{if(wk.on){wk.on=0;vs=v}vs+=(v-vs)*(1-exp(-7*dt));w=wg=sst(0,.12,vs);ph=frac(ph+v*dt/SL);imp=0}
    for(let n=dt>.02?2:1,h=dt/n;n--;){const f=imp*(1-exp(-26*h));imp-=f;dv+=(-150*dip-15*dv)*h-.75*f;dip+=dv*h;tv+=((tg-tl)*30-tv*11)*h;tl+=tv*h}
    const a=mx.step(dt,m,F),dn=mx.W[2];if(fo){a[PX.y]+=dip;a[PX.pi]+=clamp(wk.az*.035,-.06,.06);a[PX.ro]-=clamp(wk.lat*.05,-.05,.05)}if(u.pre)u.pre(a,PX,dt,ph);/* удар по дороге (lom.js): таз и грудь до ног, иначе ноги отрываются от тела */pose(B,a,ZD);
    for(let i=0;i<2;i++){const s=i?-1:1,l=a[i?PX.lR:PX.lL];if(fo){const q=wk.F[i],k=i?fo.one||0:0;leg(i,lerp(q.x,s*.62,k),lerp(q.y+q.g,0,k)+l*.26,lerp(q.z,.12,k)+l*.06,lerp(lerp(.40,q.p*.75,w),.40,k)-l*.4,lerp(q.t*.6,0,k)+l*.35)}
      else{const g=gait(frac(ph+i*.5),D,A*w,.30*w,.40);leg(i,s*lerp(.62,.50,w),g.y+l*.26,.12+g.z+l*.06,lerp(.40,g.p*.75,w)-l*.4,g.t*.6*w+l*.35)}}
    // хвост волочится: первые звенья гасят качку таза
    for(let i=0;i<5;i++){const T=TL[i];T.rotation.x=(i?0:-a[PX.pi]-a[PX.y]*.25)+a[PX.tp]*(i<2?-1:.6);T.rotation.y=a[PX.ty]*(.5+i*.18)*cos(i*.45)+a[PX.ta]*(sin(TAU*ph-i*.8)*w+sin(t*.6-i*.8)*(1-w))*(.7+i*.3)-(i?0:a[PX.ya])+tl*(.5+i*.2)}
    for(let i=0;i<2;i++){const s=i?-1:1,z=TAU*ph+i*PI,y=t*.8+i*PI;AR[i].rotation.y=HN[i].rotation.y=HN[i].rotation.z=0;/* схватка крутит руки по точкам и бросает: остаток поворота уводил лапу сквозь морду */AR[i].rotation.x=lerp(a[PX.ap],-1.5+.7*sin(PI*b)*s*-1,dn)+a[PX.aw]*(sin(z)*w+sin(y)*(1-w));AR[i].rotation.z=s*(.07+.25*dn+.22*mx.W[1]);HN[i].rotation.x=a[PX.ae]+.50*(1-dn)*(1-mx.W[1])+.3*a[PX.aw]*(sin(z-.7)*w+sin(y-.7)*(1-w))}};
  u.eyes=(p,q)=>{B.head.updateWorldMatrix(true,false);p.copy(E[0]).applyMatrix4(B.head.matrixWorld);q.copy(E[1]).applyMatrix4(B.head.matrixWorld)};
  u.mouth=o=>{B.head.updateWorldMatrix(true,false);return o.copy(mo).applyMatrix4(B.head.matrixWorld)};
  u.glow=k=>{GLOW.value=clamp(k,0,1)*1.6};u.glow(.6);u.update(0,{mode:'walk'});return R}
const ZK=1/4.02;

const warm=()=>{const r={},T=(k,f)=>{const t=performance.now();f();r[k]=Math.round(performance.now()-t)};T('шкура',()=>{scales();rexM();zillaM()});T('rex',rexG);T('zilla',zillaG);if(window.NYP)T('колпак и коробка',()=>{NYP.hat();NYP.gift(0)});return r};
window.DINO={rex,zilla,paw,warm,get ms(){return spent}};
})();
