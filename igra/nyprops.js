// Новогодний реквизит: ёлка на площадь, ёлка на багажник, снеговики, подарки, мандарин, колпак и костюм Снегурочки для инспектора.
// NYP.bigTree() .smallTree(tied) .snowman(0..2) .gift(0..2) .mandarin{geo,mat} .hat() .maiden(cop)→{set(on)} .head(человек)→голова .warm()
(()=>{'use strict';
const {sin,cos,abs,min,max,hypot,PI,exp,sqrt}=Math,V3=THREE.Vector3;
let spent=0,depth=0;const C={},once=(k,f)=>{if(C[k])return C[k];const t=performance.now();depth++;C[k]=f();depth--;if(!depth)spent+=performance.now()-t;return C[k]};
const _c=new THREE.Color(),lin=h=>{_c.set(h).convertSRGBToLinear();return[_c.r,_c.g,_c.b]};
const rng=s=>()=>(s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296; // свой счётчик: общий rnd() трогать нельзя, от него зависит мир
const mesh=(g,m)=>{const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;return o};
// сборщик: сетки three.js с цветом и фазой мигания в одну
function pack(){const P=[],N=[],U2=[],K=[],F=[],ix=[],v=new V3(),nm=new THREE.Matrix3(),I=new THREE.Matrix4(),o={
  add(g,m,c,ph=0){m=m||I;nm.getNormalMatrix(m);const b=P.length/3,A=g.attributes,n=A.position.count,fc=typeof c==='function';for(let i=0;i<n;i++){v.fromBufferAttribute(A.position,i);const q=fc?c(v):c;K.push(q[0],q[1],q[2]);v.applyMatrix4(m);P.push(v.x,v.y,v.z);v.fromBufferAttribute(A.normal,i).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);if(A.uv)U2.push(A.uv.getX(i),A.uv.getY(i));else U2.push(0,0);F.push(ph)}
    if(g.index)for(const i of g.index.array)ix.push(i+b);else for(let i=0;i<n;i++)ix.push(i+b);return o},
  geo(ph){const g=new THREE.BufferGeometry(),A=(n,a,z)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,z));A('position',P,3);A('normal',N,3);A('uv',U2,2);A('color',K,3);if(ph)A('aP',F,1);g.setIndex(ix);g.computeBoundingSphere();return g}};return o}
const M4=(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),new V3(sx,sy,sz));
const UP=new V3(0,1,0),stick=(a,b,r0,r1,s=6)=>{const d=new V3().subVectors(b,a),L=d.length(),g=new THREE.CylinderGeometry(r1,r0,L,s,1);g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(UP,d.normalize())));g.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);return g};

// ================= ВЕЩЕСТВА
const M={
 // хвоя: как в лесу, плюс отсвет гирлянды в aG
 get fir(){return once('mfir',()=>{const m=std({map:TX.fir,normalMap:TX.fir_n,normalScale:new THREE.Vector2(.8,.8),alphaTest:.40,snow:.34,side:THREE.DoubleSide,vertexColors:true,roughness:.7}),q={alphaTest:1,normalMap:1};sway(q,.0008,2048);m.color.setRGB(.80,1.0,.80);
  m.onBeforeCompile=s=>{q.onBeforeCompile(s);s.vertexShader='attribute vec4 aG;varying vec4 vG;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvG=aG;');s.uniforms.uTg=U.t;
   s.fragmentShader='uniform float uTg;varying vec4 vG;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vG.rgb*(diffuseColor.rgb*1.9+.014)*(.8+.2*sin(uTg*1.3+vG.a*6.283));')};m.customProgramCacheKey=()=>'nyfir';return m})},
 get plain(){return once('mpl',()=>std({vertexColors:true,roughness:.8,snow:.8}))},
 get snow(){return once('msn',()=>{const m=std({color:0xc6ced8,roughness:.92,snow:.5});m.onBeforeCompile=s=>{s.vertexShader='varying vec3 vQ;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=position;');s.fragmentShader='varying vec3 vQ;\n'+GL+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=.84+.2*fb(vQ.xz*2.+vQ.y);').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{float H=fb(vQ.xz*5.+vQ.y*3.)*.03;normal=perturbNormalArb(-vViewPosition,normal,vec2(dFdx(H),dFdy(H)),faceDirection);}').replace('#include <normalmap_pars_fragment>','#include <normalmap_pars_fragment>\nvec3 perturbNormalArb(vec3 p,vec3 n,vec2 d,float f){vec3 a=dFdx(p),b=dFdy(p),r=cross(b,n),q=cross(n,a);float e=dot(a,r)*f;return normalize(abs(e)*n-sign(e)*(d.x*r+d.y*q));}')};m.customProgramCacheKey=()=>'nysnow';return m})},
 // лампочки: яркость выше единицы, чтобы светились; фаза в aP
 get bulb(){return once('mbu',()=>{const m=new THREE.MeshBasicMaterial({vertexColors:true});m.onBeforeCompile=s=>{s.uniforms.uT=U.t;s.vertexShader='uniform float uT;attribute float aP;varying float vB;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  {float a=.5+.5*sin(uT*(1.5+fract(aP*7.31)*1.4)+aP*6.283),w=.5+.5*sin(position.y*1.5-uT*2.2);vB=mix(.7,4.2,mix(a*a,w,.5+.5*sin(uT*.35)));}`);s.fragmentShader='varying float vB;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=vB;diffuseColor.rgb+=vec3(.05)*vB;')};m.customProgramCacheKey=()=>'nybulb';return m})},
 // стекло шаров: в нём отражаются огоньки
 get glass(){return once('mgl',()=>{const m=std({vertexColors:true,roughness:.16,metalness:.55,snow:.25});m.onBeforeCompile=s=>{s.uniforms.uT=U.t;s.fragmentShader='uniform float uT;\n'+GL+s.fragmentShader.replace('#include <lights_fragment_begin>',`#include <lights_fragment_begin>
  {vec3 r=reflect(-normalize(vViewPosition),normal);vec2 g=vec2(atan(r.x,r.z+.001)*1.6,r.y*3.),c=floor(g);float h=h2(c+11.);float d=length(fract(g)-.5-.25*vec2(h-.5,h2(c+3.)-.5));vec3 k=h<.33?vec3(1.,.55,.2):h<.6?vec3(1.,.2,.12):h<.8?vec3(.2,.5,1.):vec3(.3,1.,.35);
  totalEmissiveRadiance+=(k*(.55+.45*sin(uT*2.+h*40.))*smoothstep(.34,.06,d)*step(.5,h2(c+29.))*.6+.07*vColor)*mix(vec3(1.),vColor*2.,.5);}`)};m.customProgramCacheKey=()=>'nyglass';return m})},
 get tinsel(){return once('mti',()=>{const t=canvasTex(256,128,(c,w,h)=>{const r=rng(5);c.lineCap='round';for(let i=0;i<150;i++){const x=r()*w,l=(.35+.6*r())*h*.5,s=r()<.5?-1:1,k=90+r()*165|0;c.strokeStyle=`rgb(${k},${k},${k})`;c.lineWidth=2+r()*1.8;for(const e of[-w,0,w]){c.beginPath();c.moveTo(x+e,h/2);c.lineTo(x+e+(r()-.5)*26,h/2+s*l);c.stroke()}}c.fillStyle='#777';c.fillRect(0,h/2-3,w,6)});t.wrapS=THREE.RepeatWrapping;
  return std({map:t,alphaTest:.3,side:THREE.DoubleSide,vertexColors:true,roughness:.3,metalness:.55,snow:.3,emissive:0x0d0a05})})},
 get star(){return once('mst',()=>{const m=std({vertexColors:true,roughness:.25,metalness:.3,snow:.1});m.onBeforeCompile=s=>{s.uniforms.uT=U.t;s.fragmentShader='uniform float uT;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor*(3.0+.6*sin(uT*1.6));')};m.customProgramCacheKey=()=>'nystar';return m})}};

// ================= ВЕТКИ
// ветка из двух скрещённых карточек атласа; o — начало, az/pi — куда смотрит, len — длина, fx(p) гнёт точку
function twig(b,G,o,az,pi,rep,len,sh,up=.55,fx,roll=0){const R=SCAN.fir.reps[rep],s=len/R.r[0][1],X=new V3(cos(pi)*cos(az),sin(pi),cos(pi)*sin(az)),Z=new V3().crossVectors(X,UP).normalize(),Y=new V3().crossVectors(Z,X);if(roll){Z.applyAxisAngle(X,roll);Y.applyAxisAngle(X,roll)}const p=new V3();
  for(let side=0;side<2;side++){const r=R.r[side],q=r.slice(4),n=side?3:3,m=side?1:2;b.grid(n,m,(f,w)=>{const lx=lerp(r[0],r[1],f),v=lerp(r[3],r[2],w),bi=min(3.999,f*4),i=bi|0,B=k=>rep===8?0:lerp(R.b[i][k],R.b[i+1][k],bi-i);let ly,lz;if(side){ly=v;lz=B(3)}else{lz=-v;ly=w<.5?lerp(B(0),B(1),w*2):lerp(B(1),B(2),w*2-1)}
    p.copy(o).addScaledVector(X,lx*s).addScaledVector(Y,ly*s).addScaledVector(Z,lz*s);if(fx)fx(p);const h=hypot(p.x,p.z)||1;let nx=p.x/h*(1-up)+Z.x*lz*s*.5,nz=p.z/h*(1-up)+Z.z*lz*s*.5;const l=1/hypot(nx,up,nz);G.push(0,0,0,0);
    return[p.x,p.y,p.z,nx*l,up*l,nz*l,q[0]+q[2]*f,1-(q[1]+q[3]*w),sh*lerp(.40,1.1,Math.pow(f,.8))]})}
  return o.clone().addScaledVector(X,len*.93)}
const firG=(b,G)=>{const g=b.geo();g.setAttribute('aG',new THREE.Float32BufferAttribute(G,4));g.computeBoundingSphere();return g};

// ================= БОЛЬШАЯ ЁЛКА
const PAL=[[1,.50,.13],[1,.08,.04],[.10,.95,.16],[.10,.30,1],[1,.62,.22]],Y0=.95,Y1=14.15;
const Rt=y=>{const t=clamp((y-Y0)/(Y1-Y0),0,1);return 3.42*Math.pow(1-t,.88)+.10};
function big(){return once('big',()=>{const lo=p=>{if(p.y<.62)p.y=.62-(.62-p.y)*.15},r=rng(2027),b=builder(),G=[],tips=[];
  // ярусы: юбка внахлёст, ниже — длиннее и ниже свисают
  let y=Y0+.12,row=0;while(y<Y1-.12){const R=Rt(y),t=(y-Y0)/(Y1-Y0),tier=.93+.05*sin(row*2.1),n=max(5,Math.round(2*PI*R/lerp(.60,.36,t)*(row<2?1.35:1))),L=lerp(1.55,.62,t);
    for(let i=0;i<n;i++){const az=(i+row*.5+(r()-.5)*.7)/n*2*PI,rr=R*tier*(.86+.18*r()*r()+(i%4===0?.05:0)),len=min(L*(.8+.35*r()),rr*.98),pi=lerp(-.36,.42,t*t)+(r()-.5)*.22,r0=max(.02,rr-len*cos(pi)),o=new V3(cos(az)*r0,y-sin(pi)*len*.9+(r()-.5)*.18,sin(az)*r0);
      const rep=[2,3,2,1,4,0,2][r()*7|0],tip=twig(b,G,o,az+(r()-.5)*.35,pi,rep,len,(.72+.42*r())*lerp(.85,1.1,t),.42+.25*r(),lo,(r()-.5)*.9);tips.push([tip,az,t])}
    // тёмная густая подбивка
    const k=max(3,Math.round(n*.5));for(let i=0;i<k;i++){const az=(i+r())/k*2*PI,len=min(1.5,R*.8+.1),r0=max(0,R*.80-len);twig(b,G,new V3(cos(az)*r0,y+len*.25,sin(az)*r0),az,-.35+(r()-.5)*.3,8,len,.52,.5,null,r()*3)}
    y+=lerp(.40,.26,t);row++}
  for(let i=0;i<9;i++)twig(b,G,new V3(0,Y1-.62+i*.03,0),i*2.4,1.05+(i%3)*.16,i%3?2:1,.62,1,.5);
  // гирлянда: лампы на концах веток по спирали; свет от них ложится на хвою
  const P=pack(),oc=new THREE.IcosahedronGeometry(1,0),bl=[],wire=[];oc.computeVertexNormals();
  const TURN=13;for(let i=0,a=0;a<TURN*2*PI;i++){const f=a/(TURN*2*PI),yy=lerp(Y1-.35,Y0+.42,Math.pow(f,.80)),R=Rt(yy)*.945+.02,s=.10*sin(a*7.3)-.06*abs(sin(a*3)),p=new V3(cos(a)*R,yy+s,sin(a)*R);wire.push(p);const c=PAL[(i*3+(i/7|0))%5],ph=r();bl.push([p,c]);P.add(oc,M4(p.x,p.y,p.z,0,a,0,.052,.068,.052),c,ph);a+=.36/max(R,.55)}
  // отсвет по вершинам, лампы разложены по высоте
  const bin=[];for(const e of bl)for(let k=-1;k<2;k++){const i=(e[0].y/.6|0)+k;(bin[i]=bin[i]||[]).push(e)}
  const g=firG(b,G),A=g.attributes.position,Q=g.attributes.aG;for(let i=0;i<A.count;i++){const X=A.getX(i),Y=A.getY(i),Z=A.getZ(i);let q=0,w=0,e=0;for(const[p,c]of bin[Y/.6|0]||[]){const d=(p.x-X)**2+(p.y-Y)**2+(p.z-Z)**2;if(d>.8)continue;const k=.42*(1-d/.8)**2/(.10+d*3);q+=c[0]*k;w+=c[1]*k;e+=c[2]*k}Q.setXYZW(i,min(q,2.6),min(w,2.6),min(e,2.6),(Y*.13)%1)}
  // шары
  const O=pack(),sp=new THREE.SphereGeometry(1,11,7),cp=new THREE.CylinderGeometry(.22,.26,.26,5,1,true),BC=['#c4121c','#d79a1e','#1d4fb8','#c9d2dc','#c4121c','#1c8a4a'].map(lin),gold=lin('#c9a04a');let nb=0;
  for(const[p,az,t]of tips){if(r()>lerp(.19,.34,t)||p.y>Y1-.5||p.y<1.45)continue;const s=lerp(.175,.085,t)*(.8+.4*r()),R=min(hypot(p.x,p.z)+.02,3.5-s),c=BC[r()*6|0],x=cos(az)*R,z=sin(az)*R,yy=p.y-s*1.25;
    O.add(sp,M4(x,yy,z,0,0,0,s),c).add(cp,M4(x,yy+s*1.06,z,0,0,0,s),gold);nb++}
  // мишура: три скрещённые ленты с бахромой
  const T=builder(),tc=[[.62,.36,.08],[.50,.55,.62]];const N=260;for(let w=0;w<2;w++){const pt=f=>{const a=-(f*4.5*2*PI+w*PI+.6),yy=lerp(Y1-.8,Y0+.75,Math.pow(f,.82)),q=abs(sin(a*3.5)),R=Rt(yy)*(.90+.06*(1-q));return new V3(cos(a)*R,yy+.16-.30*q*min(1,R),sin(a)*R)};
    for(let k=0;k<3;k++)T.grid(N,1,(f,v)=>{const p=pt(f),d=pt(min(1,f+.002)).sub(pt(max(0,f-.002))).normalize(),n=new V3(p.x,0,p.z).normalize(),u=new V3().crossVectors(d,n).normalize(),e=k*PI/3,s=(v-.5)*.19,q=u.clone().multiplyScalar(cos(e)).addScaledVector(n,sin(e));return[p.x+q.x*s,p.y+q.y*s,p.z+q.z*s,n.x*.8,.5,n.z*.8,f*110,v,w]})}
  const tg=T.geo();{const c=tg.attributes.color;for(let i=0;i<c.count;i++){const w=tc[c.getX(i)|0];c.setXYZ(i,...w)}tg.computeBoundingSphere()}
  // ствол, тёмная сердцевина, оградка
  const S=pack(),br=lin('#4a3728');S.add(new THREE.CylinderGeometry(.03,.23,14.2,10),M4(0,7.1,0),br).add(new THREE.ConeGeometry(1.75,12.2,14,1,true),M4(0,7.3,0),[.006,.011,.006]);
  const wh=lin('#d6dbe0'),bu=lin('#2c5f9e'),pk=new THREE.BoxGeometry(.075,.50,.028),tp=new THREE.ConeGeometry(.053,.07,4).rotateY(PI/4),NP=72;for(let i=0;i<NP;i++){const a=i/NP*2*PI,x=cos(a)*3.70,z=sin(a)*3.70,big=i%9===0;if(big){S.add(new THREE.BoxGeometry(.10,.74,.10),M4(x,.37,z,0,-a+PI/2),bu).add(new THREE.SphereGeometry(.068,8,6),M4(x,.79,z),wh)}else S.add(pk,M4(x,.36,z,0,-a+PI/2),i&1?wh:bu).add(tp,M4(x,.643,z,0,-a+PI/2,0,1,1,.38),i&1?wh:bu)}
  for(const h of[.24,.50])S.add(new THREE.TorusGeometry(3.672,.020,5,72).rotateX(PI/2),M4(0,h,0),wh);
  // сугроб
  const D=builder();D.grid(9,40,(f,u)=>{const a=-u*2*PI,q=f*3.62,x=cos(a)*q,z=sin(a)*q,h=e=>.50*(1-sst(.35,1,e))+.05,n=(noise(x*1.1+9,z*1.1)*.10+noise(x*3,z*3+5)*.03)*(1-f*f*f);return[x,f>=1?0:h(f)+n,z,cos(a)*.3*f,1,sin(a)*.3*f,0,0,1]});const dg=D.geo();dg.computeVertexNormals();
  {const n=dg.attributes.normal;for(let i=0;i<=9;i++){const a=i*41,b2=a+40;for(const k of['X','Y','Z']){const v=n['get'+k](a)+n['get'+k](b2);n['set'+k](a,v);n['set'+k](b2,v)}}for(let i=0;i<41;i++)n.setXYZ(i,0,1,0)}
  return{fir:g,bulbs:P.geo(1),balls:O.geo(),tinsel:tg,wood:S.geo(),snow:dg,star:starGeo(),nb,nl:bl.length}})}
// звезда: рубиновые грани, золотая кромка
function starGeo(){const P=pack(),pt=(i,R)=>{const a=PI/2+i*PI/5,q=i&1?R*.40:R;return[cos(a)*q,sin(a)*q]};const tri=(l,c)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(l,3));g.computeVertexNormals();P.add(g,null,c)};
  for(let i=0;i<10;i++){const a=pt(i,.70),b=pt(i+1,.70),A=pt(i,.84),B=pt(i+1,.84),k=i&1?.62:1;for(const s of[1,-1]){const o=[0,0,.19*s],p=[...a,.045*s],q=[...b,.045*s],F=[...A,.03*s],E=[...B,.03*s],W=(...t)=>(s>0?t:[...t].reverse()).flat();tri(W(o,p,q),[.36*k,.004*k,.004*k]);tri([...W(p,F,E),...W(p,E,q)],[.62,.27,.035])}
    tri([...A,.03,...A,-.03,...B,-.03,...A,.03,...B,-.03,...B,.03],[.5,.22,.03])}
  P.add(new THREE.CylinderGeometry(.05,.09,.55,8),M4(0,-.55,0),[.25,.13,.03]);return P.geo()}
function bigTree(){const g=big(),o=new THREE.Group();o.name='ny_bigTree';o.add(mesh(g.fir,M.fir),mesh(g.wood,M.plain),mesh(g.balls,M.glass),mesh(g.snow,M.snow));
  const t=mesh(g.tinsel,M.tinsel),b=mesh(g.bulbs,M.bulb),s=mesh(g.star,M.star);t.castShadow=b.castShadow=b.receiveShadow=false;s.position.y=14.62;o.add(t,b,s);o.userData={kind:'tree',r:3.78,h:15.46,light:{y:4.5,c:[1,.66,.34]}};return o}

// ================= ЁЛКА ДОМОЙ
function small(tied){return once('small'+tied,()=>{const r=rng(tied?91:37),b=builder(),G=[],H=tied?2:1.62,W=pack(),P=pack(),br=lin('#5b422c'),cut=lin('#c9a26a'),tie=[.34,.74,1.14,1.52];
  const env=y=>{let e=.335*sst(.12,.42,y)*(1-.80*sst(1.0,2.05,y))+.045;for(const t of tie)e*=1-.24*exp(-(((y-t)/.055)**2));return e};
  const fx=tied?p=>{const h=hypot(p.x,p.z)||1e-4,e=env(p.y),k=e*Math.tanh(h/e*1.35)/h;p.x*=k;p.z*=k}:p=>{if(p.y<.09)p.y=.09-(.09-p.y)*.1};
  if(tied)for(let i=0;i<46;i++)twig(b,G,new V3(0,.12+i*.031,0),i*2.4,.9,8,.34,.5,.12,fx,r()*3);if(tied)for(let i=0;i<150;i++){const f=i/150,az=i*2.4+r()*.4,yy=.16+f*1.38,len=.52*(1-.35*f)*(.85+.3*r());twig(b,G,new V3(cos(az)*.05,yy,sin(az)*.05),az,lerp(.86,1.25,f)+(r()-.5)*.15,[2,3,1,2,0][i%5],len,.62+.45*r(),.12,fx,(r()-.5)*1.4)}
  else{for(let i=0;i<112;i++){const f=Math.pow(i/112,.86),az=i*2.4+(r()-.5)*.5,yy=.30+f*1.08,len=lerp(.60,.16,f)*(.85+.28*r());twig(b,G,new V3(cos(az)*.015,yy,sin(az)*.015),az,lerp(.02,.62,f)+(r()-.5)*.24,[2,1,3,2,0][i%5],len,.7+.45*r(),.40,fx,(r()-.5)*.9)}
    for(let i=0;i<40;i++){const f=i/40,az=i*2.4+1;twig(b,G,new V3(0,.34+f*.9,0),az,-.05+f*.4,8,lerp(.34,.12,f),.55,.4,fx,r()*3)}}
  for(let i=0;i<4;i++)twig(b,G,new V3(0,H-(tied?.42:.32),0),i*1.6,1.42,i&1?2:1,tied?.42:.33,1.05,.35,null,i);
  W.add(new THREE.CylinderGeometry(.008,.036,H-.05,8),M4(0,(H-.05)/2+(tied?0:.03),0),br);W.add(new THREE.CircleGeometry(.036,10).rotateX(PI/2),M4(0,tied?-.001:.03,0),cut);
  if(!tied){const wd=lin('#a8814f');W.add(new THREE.BoxGeometry(.58,.045,.065),M4(0,.0225,0,0,.4),wd).add(new THREE.BoxGeometry(.58,.045,.065),M4(0,.062,0,0,.4+PI/2),wd);for(let i=0;i<4;i++){const a=i*PI/2-.4+.0;W.add(new THREE.BoxGeometry(.16,.03,.03),M4(cos(a)*.075,.135,sin(a)*.075,0,-a,-.95),wd)}}
  else{// верёвка: витки и продольный хвост, на ней лампочки
    const VP=[];{const a=b.geo().attributes.position;for(let i=0;i<a.count;i++)VP.push([a.getY(i),hypot(a.getX(i),a.getZ(i))])}const rad=y=>{const l=VP.filter(e=>abs(e[0]-y)<.05).map(e=>e[1]).sort((x,z)=>x-z);return l[l.length*.80|0]||.1};const rp=lin('#94773f'),oc=new THREE.IcosahedronGeometry(1,1);for(const t of tie)for(let k=0;k<3;k++){const e=rad(t);W.add(new THREE.TorusGeometry(e,.0075,5,26).rotateX(PI/2),M4(0,t+(k-1)*.017,0,.05*(k-1),0,.06*(r()-.5)),rp)}
    const N=44,pt=i=>{const f=i/N,y=lerp(.26,1.66,f),a=1.0+f*9,e=rad(y)+.012;return new V3(cos(a)*e,y,sin(a)*e)};for(let i=0;i<N;i++)W.add(stick(pt(i),pt(i+1),.0035,.0035,4),null,[.01,.03,.015]);for(let i=0;i<=N;i+=3){const p=pt(i);P.add(oc,M4(p.x*1.05,p.y,p.z*1.05,0,0,0,.015,.020,.015),PAL[(i/3)%5],r())}}
  const g={fir:firG(b,G),wood:W.geo(),bulbs:tied?P.geo(1):null};if(tied){let lo=9;const a=g.fir.attributes.position;for(let i=0;i<a.count;i++)lo=min(lo,a.getZ(i));for(const k in g){g[k].rotateX(-PI/2);g[k].translate(0,-lo,1);g[k].computeBoundingSphere()}}return g})}
function smallTree(tied){const g=small(!!tied),o=new THREE.Group();o.name='ny_smallTree';o.add(mesh(g.fir,tied?once('mfirN',()=>nivM(M.fir)):M.fir),mesh(g.wood,tied?once('mplN',()=>nivM(M.plain)):M.plain));if(g.bulbs){const b=mesh(g.bulbs,M.bulb);b.castShadow=b.receiveShadow=false;o.add(b)}o.userData={kind:'fir',r:tied?.35:.6,h:tied?.68:1.62};return o}

// ================= СНЕГОВИК
const smt=(...a)=>SCULPT.mt(...a);
const batonG=()=>once('bat',()=>{const w=smt('#dcdbd2',.42),k=smt('#101113',.45),pr=[[0,-.14,k],[.02,-.13,k],[.017,.02,k],[.025,.025,k],[.025,.04,k]];for(let i=0;i<6;i++)pr.push([.022,.04+i*.075,i&1?k:w],[.022,.115+i*.075,i&1?k:w]);pr.push([.018,.50,k],[0,.505,k]);return SCULPT.lathe(pr,12)});
function snowG(v){return once('snm'+v,()=>{const S=SCULPT,r=rng(11+v*7),SN=smt('#c3ccd6',.92,0,.18,(x,y,z,o)=>{const d=clamp((.16-y)*4+.25*noise(x*14,z*14+y*9),0,1)*.35;o[0]*=1-d*.5;o[1]*=1-d*.55;o[2]*=1-d*.6}),CO=smt('#101012',.7),CA=smt('#d9601a',.6),WD=smt('#4b3626',.9),L=[];
  const s=S.shape();s.ell([0,.36,0],[.43,.38,.42],SN,0).ell([0,.94,.0],[.31,.285,.30],SN,.05).ell([0,1.36,.01],[.215,.205,.21],SN,.04).ell([0,.015,0],[.44,.075,.42],SN,.10);s.disp=(x,y,z)=>.010*noise(x*9+3,z*9+y*7)+.006*noise(x*21,y*21+z*13);L.push(S.mesh(s,[-.47,-.02,-.45,.47,1.6,.45],.046,{ao:.10}));
  // лицо, пуговицы, морковь
  const ball=(x,y,z,q,m)=>L.push([S.dress(new THREE.SphereGeometry(q,9,7),m),x,y,z]);for(const e of[-1,1])ball(e*.075,1.415,.196,.023,CO);for(let i=-2;i<=2;i++)ball(i*.034,1.262+.009*i*i,.196-.004*i*i,.012,CO);for(let i=0;i<3;i++)ball(0,1.06-i*.12,.262+[-.0,.032,.022][i],.022,CO);
  L.push([S.lathe([[0,-.03,CA],[.030,-.02,CA],[.029,.03,CA],[.025,.05,smt('#b84e12',.7)],[.0245,.055,CA],[.017,.12,CA],[.006,.19,CA],[0,.195,CA]],10),0,1.355,.20,PI/2+(v===1?.18:-.06),0,0]);
  // руки-ветки
  const arm=(a,b,w)=>{const m=a.clone().lerp(b,.55);m.y+=.02;const D=(p,q,r0,r1)=>L.push(S.dress(stick(p,q,r0,r1,6),WD));D(a,m,.016,.013);D(m,b,.013,.009);if(w)for(const k of[-1,0,1]){const d=b.clone().sub(a).normalize();D(b,b.clone().addScaledVector(d,.09).add(new V3(k*.02,.055*k+.02,.03*k)),.007,.003)}};
  const lh=new V3(.66,v===1?.86:1.20,.10),rh=new V3(-.60,v===2?1.24:1.10,.20);arm(new V3(.24,1.0,.03),lh,1);arm(new V3(-.24,1.0,.03),rh,1);
  const scarf=(c1,c2)=>{const A=smt(c1,.95,0,1,(x,y,z,o)=>{const a=Math.atan2(x,z),k=sin(a*9+.6)>.2||(y<1.1&&sin(y*52)>.2);if(k){const q=lin(c2);o[0]=q[0];o[1]=q[1];o[2]=q[2]}}),q=S.shape();q.ring([0,1.19,.005],.195,.195,.042,A,0,[.08,0,.05]).box([.10,1.05,.262],[.045,.15,.018],.015,A,.03,[.10,.3,.12]);L.push(S.mesh(q,[-.27,.85,-.27,.27,1.27,.32],.022,{ao:.04}))};
  if(v===0){scarf('#a3201f','#e0dccd');const Z=smt('#8d9699',.38,0,.35),I=smt('#3c4144',.6);L.push([S.lathe([[0,.27,Z],[.135,.27,Z],[.142,.262,Z],[.142,.255,Z],[.188,.02,Z],[.196,.014,Z],[.196,.002,Z],[.186,.0,I],[.14,.22,I],[0,.225,I]].reverse(),22),0,1.485,-.01,-.10,0,.13]);L.push([S.dress(new THREE.TorusGeometry(.19,.006,5,22,PI),smt('#6b7275',.4)),-.0,1.50,.03,PI/2-.5,0,.13])}
  if(v===1){scarf('#2c5a37','#d8c9a0');const F=smt('#5d4a38',.95,.022,0,(x,y,z,o)=>{const n=1+.25*noise(x*30,y*30+z*17);o[0]*=n;o[1]*=n;o[2]*=n}),K=smt('#4a4d3a',.9,0,.9),q=S.shape();q.ell([0,1.54,-.02],[.198,.135,.195],K,0).ring([0,1.505,-.015],.197,.197,.043,F,.02,[-.16,0,0]).box([0,1.585,.175],[.12,.055,.022],.02,F,.02,[-.18,0,0]).box([.225,1.37,-.02],[.026,.13,.075],.022,F,.03,[0,0,.16]).box([-.245,1.42,-.02],[.026,.12,.07],.022,F,.03,[0,0,-.75]);L.push(S.mesh(q,[-.36,1.2,-.27,.32,1.68,.27],.028,{ao:.05,shells:4}));L.push([S.dress(new THREE.CylinderGeometry(.024,.024,.008,5).rotateX(PI/2),smt('#b3191d',.4)),0,1.595,.219,-.18,0,0]);
    // метла
    const a=new V3(.70,.04,.16),t=new V3(.64,1.42,.07);L.push(S.dress(stick(a.clone().lerp(t,.25),t,.014,.013,7),smt('#9a7a4c',.8)));for(let i=0;i<34;i++){const f=i*2.4,q=.09*sqrt(i/34),b0=a.clone().lerp(t,.38);L.push(S.dress(stick(b0.add(new V3(cos(f)*.016,0,sin(f)*.016)),new V3(a.x+cos(f)*q,.02+.03*r(),a.z+sin(f)*q),.004,.003,4),smt(i%3?'#6d4f2e':'#8a6a3e',.95)))}}
  if(v===2){// свой инспектор: фуражка, жилет, жезл
    const cap=capOf(S.cop());if(cap)L.push([cap.geometry.clone().scale(2.25,2.1,1.98),0,1.505,-.025,-.20,0,.09]);
    const LM=smt('#a3c414',.85,0,.6),RF=smt('#c9cfd0',.3),q=S.shape();q.ell([0,.94,0],[.327,.300,.317],smt('#a3c414',.85,0,.6,(x,y,z,o)=>{if(abs(y-.90)<.030){const t=lin('#cfd5d6');o[0]=t[0];o[1]=t[1];o[2]=t[2]}else if(abs(y-.90)<.044){const t=lin('#d9711c');o[0]=t[0];o[1]=t[1];o[2]=t[2]}}),0).box([0,1.25,0],[.5,.115,.5],.01,LM,0).cut().box([0,.67,0],[.5,.105,.5],.01,LM,0).cut().box([0,1.05,.34],[.045,.40,.2],.01,LM,0).cut();L.push(S.mesh(q,[-.35,.74,-.34,.35,1.16,.34],[.028,.0135,.028],{ao:.05}));
    L.push([batonG(),rh.x-.02,rh.y+.03,rh.z+.03,.25,0,.35]);for(const e of[-1,1])L.push(S.dress(stick(new V3(e*.040,1.440,.208),new V3(e*.112,1.462,.186),.011,.008,5),CO))}
  return S.join(L)})}
function snowman(v=0){v=((v|0)%3+3)%3;const o=new THREE.Group();o.name='ny_snowman';o.add(mesh(snowG(v),SCULPT.material));o.userData={kind:'snowman',r:.45,h:1.75};return o}

// ================= ПОДАРОК
const giftM=()=>once('mgi',()=>std({roughness:.42,snow:.7,map:canvasTex(768,256,(c)=>{const B=[['#b3161d','#e8c46a'],['#1c4f9c','#dfe8f2'],['#1d6b3a','#e6433c']],r=rng(3);B.forEach(([a,b],i)=>{c.save();c.translate(i*256,0);c.beginPath();c.rect(0,0,256,256);c.clip();c.fillStyle=a;c.fillRect(0,0,256,256);c.strokeStyle=c.fillStyle=b;
    if(i===0)for(let y=0;y<6;y++)for(let x=0;x<6;x++){c.beginPath();const X=x*43+(y&1)*21+6,Y=y*43+18;for(let k=0;k<10;k++){const q=k&1?4:10,a=k*PI/5-PI/2;c.lineTo(X+cos(a)*q,Y+sin(a)*q)}c.fill()}
    if(i===1)for(let y=0;y<4;y++)for(let x=0;x<4;x++){const X=x*64+(y&1)*32+16,Y=y*64+30,q=x+y&1?20:13;c.lineWidth=2.4;for(let k=0;k<6;k++){const a=k*PI/3,e=cos(a),f=sin(a);c.beginPath();c.moveTo(X,Y);c.lineTo(X+e*q,Y+f*q);for(const s of[-1,1]){c.moveTo(X+e*q*.6,Y+f*q*.6);c.lineTo(X+cos(a+s*.5)*q*.95,Y+sin(a+s*.5)*q*.95)}c.stroke()}}
    if(i===2){c.lineWidth=9;for(let k=-6;k<12;k++){c.strokeStyle=k&1?'#e9e4d6':'#c22a26';c.beginPath();c.moveTo(k*36,0);c.lineTo(k*36+110,256);c.stroke()}}
    // залом бумаги и полоса чистого цвета ленты внизу
    c.fillStyle=['#e2b03c','#dfe6ee','#c61f24'][i];c.fillRect(0,236,256,20);c.restore()})})}));
function giftG(v){return once('gift'+v,()=>{const P=pack(),W=[.50,.44,.56][v],H=[.40,.50,.30][v],D=[.50,.44,.42][v],one=[1,1,1],uv=(g,f)=>{const a=g.attributes.uv;for(let i=0;i<a.count;i++)a.setXY(i,(v+.02+a.getX(i)*.96)/3,f?.035:.10+a.getY(i)*.88);return g};
  const bx=new THREE.BoxGeometry(W,H,D,5,5,5),p=bx.attributes.position,n=bx.attributes.normal,q=new V3(),c=new V3();for(let i=0;i<p.count;i++){q.fromBufferAttribute(p,i);const e=.014;c.set(clamp(q.x,-W/2+e,W/2-e),clamp(q.y,-H/2+e,H/2-e),clamp(q.z,-D/2+e,D/2-e));const d=q.clone().sub(c),k=hypot(d.x>e*.9||d.x<-e*.9?1:0,abs(d.y)>e*.9?1:0,abs(d.z)>e*.9?1:0);if(k>1){d.normalize();q.copy(c).addScaledVector(d,e);p.setXYZ(i,q.x,q.y,q.z);const m=new V3().fromBufferAttribute(n,i).lerp(d,.6).normalize();n.setXYZ(i,m.x,m.y,m.z)}}
  P.add(uv(bx),M4(0,H/2,0),one);const rb=(x,y,z)=>uv(new THREE.BoxGeometry(x,y,z),1);P.add(rb(.055,H+.008,D+.008),M4(0,H/2,0),one).add(rb(W+.008,H+.007,.055),M4(0,H/2,0),one);
  // бант: петли и хвосты
  const lp=(az,sz,tilt)=>{const b=builder();b.grid(14,1,(f,w)=>{const a=f*2*PI,x=(1-cos(a))*.5*sz,y=sin(a)*sz*.36*(1-.35*cos(a)),q=(w-.5)*.055*(.45+.55*sin(f*PI));return[x,y,q,0,1,0,.5,0,1]});const g=b.geo();g.computeVertexNormals();P.add(uv(g,1),M4(0,H+.022,0,0,az,tilt),one)};
  for(let i=0;i<6;i++)lp(i*PI/3+.3,.15,.30);for(let i=0;i<4;i++)lp(i*PI/2,.105,.85);P.add(uv(new THREE.SphereGeometry(.026,10,6),1),M4(0,H+.045,0),one);
  for(const a of[.9,3.7]){const b=builder();b.grid(5,1,(f,w)=>[f*.20,.004+.03*sin(f*PI)*(1-f)+.012*sin(f*9),(w-.5)*.05,0,1,0,.5,0,1]);const g=b.geo();g.computeVertexNormals();P.add(uv(g,1),M4(0,H+.008,0,0,a),one)}
  return P.geo()})}
function gift(v=0){v=((v|0)%3+3)%3;const m=giftM();m.side=THREE.DoubleSide;m.shadowSide=THREE.FrontSide;const o=new THREE.Group();o.name='ny_gift';o.add(mesh(giftG(v),m));o.userData={kind:'gift',r:.35,h:.5};return o}

// ================= МАНДАРИН
const mandarin={get geo(){return once('mang',()=>{const P=pack(),g=new THREE.SphereGeometry(.07,11,7),or=[.80,.185,.004],ps=g.attributes.position;for(let i=0;i<ps.count;i++){const x=ps.getX(i),y=ps.getY(i),z=ps.getZ(i),q=hypot(x,z)/.07;ps.setY(i,y*.80-(y>0?.013*exp(-q*q*7):-.006*exp(-q*q*7)))}g.computeVertexNormals();{const n=g.attributes.normal;for(let j=0;j<=7;j++){const a=j*12,b=a+11;for(const k of['X','Y','Z']){const v=n['get'+k](a)+n['get'+k](b);n['set'+k](a,v);n['set'+k](b,v)}}}
  P.add(g,null,v=>{const k=.9+.2*noise(v.x*60,v.z*60+v.y*40);return v.y>.036&&hypot(v.x,v.z)<.012?[.10,.13,.02]:[or[0]*k,or[1]*k,or[2]]});
  P.add(new THREE.CylinderGeometry(.003,.004,.022,4,1,true),M4(0,.052,0,0,0,.2),lin('#5a5a22'));
  for(const[a,l]of[[.4,.075],[2.7,.05]]){const b=builder();b.grid(3,2,(f,w)=>[.004+f*l,.052+.022*sin(f*2.4)+abs(w-.5)*.012,(w-.5)*l*.62*sin(PI*min(1,f*.93+.05)),0,1,0,0,0,1]);const q=b.geo();q.computeVertexNormals();P.add(q,M4(0,0,0,0,a),v=>v.z*v.z<1e-7?lin('#3f7a22'):lin('#1f5216'))}
  return P.geo()})},get mat(){return once('manm',()=>{const m=std({vertexColors:true,roughness:.46,snow:.15,side:THREE.DoubleSide});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*.10;')};m.customProgramCacheKey=()=>'nyman';return m})}};

// ================= КОЛПАК. Начало как у фуражки: голова.add(hat), position.y=.186
const FUR=()=>smt('#c6c9cb',.95,.010,0,(x,y,z,o)=>{const n=1+.10*noise(x*90,y*90+z*50);o[0]*=n;o[1]*=n;o[2]*=n});
function hatG(){return once('hat',()=>{const s=SCULPT.shape(),RD=smt('#a80f17',.85,0,.7),F=FUR();s.ell([0,.008,-.002],[.0865,.075,.100],RD,0).box([0,-.105,0],[.2,.10,.2],.005,RD,0,[-.17,0,0]).cut().cap([0,.05,-.006],[.012,.125,-.022],.066,.044,RD,.03).cap([.012,.125,-.022],[.060,.172,-.045],.044,.028,RD,.02).cap([.060,.172,-.045],[.112,.135,-.050],.028,.017,RD,.012).cap([.112,.135,-.050],[.130,.075,-.045],.017,.011,RD,.01).ring([0,.006,.0],.0850,.1000,.0205,F,.004,[-.17,0,0]).ell([.132,.055,-.044],[.027,.027,.027],F,.002);
  s.disp=(x,y,z)=>y>.03?.0035*sin(y*95+x*60+2*sin(z*30)):0;const g=SCULPT.mesh(s,[-.12,-.075,-.14,.18,.22,.14],[.0145,.0135,.0145],{ao:.025,shells:5});g.translate(0,-.017,0);g.computeBoundingSphere();return g})}
const hat=()=>{const o=mesh(hatG(),SCULPT.material);o.name='ny_hat';return o};

// ================= СНЕГУРОЧКА
// части фигуры по устройству rig(): корпус — первый ребёнок, в нём голова (масштаб 1.06) и плечи
const partsOf=g=>{const b=g.children[0],h=b.children.find(o=>abs(o.scale.x-1.06)<1e-3),up=b.children.filter(o=>o!==h&&o.isMesh&&o.rotation.order==='ZXY'),th=g.children.filter(o=>o!==b&&o.isMesh&&o.children.length&&abs(abs(o.position.x)-.092)<1e-3);return{b,h,up,th}};
const head=g=>partsOf(g).h,capOf=g=>{const h=head(g);return h&&h.children.find(o=>o.isMesh&&abs(o.position.y-.186)<1e-3)||null};
// участки своей росписи, в единицах 2048 — так их ждёт SCULPT
const reg=(y,h,x=0,w=2048)=>({x,y,w,h,X0:0,X1:1,Y0:0,Y1:1}),RT={...reg(0,900),per:1},RS=reg(900,900),RA=reg(1800,248,0,1024),RK=reg(1800,248,1024,1024);
const coatM=()=>once('mco',()=>{const px=1024,draw=(c,bump)=>{const r=rng(8),k=.5,BL=bump?'#707070':'#5d9fd6',SV=bump?'#b8b8b8':'#eef4f8',WH=bump?'#909090':'#e6e9ec';c.fillStyle=BL;c.fillRect(0,0,px,px);c.lineCap='round';
    if(!bump)for(let i=0;i<900;i++){c.fillStyle=r()<.5?'rgba(30,80,150,.05)':'rgba(200,230,255,.05)';c.beginPath();c.arc(r()*px,r()*900,8+r()*30,0,7);c.fill()}
    const flake=(x,y,R,kx=1)=>{c.save();c.translate(x,y);c.scale(kx,1);c.strokeStyle=c.fillStyle=SV;c.lineWidth=max(1.3,R*.085);for(let i=0;i<6;i++){c.rotate(PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,R);for(const q of[.45,.72])for(const s of[-1,1]){c.moveTo(0,R*q);c.lineTo(s*R*.24,R*(q+.2))}c.stroke()}c.beginPath();c.arc(0,0,R*.13,0,7);c.fill();c.restore()};
    const fluff=(x,y,w,h)=>{c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.fillStyle=WH;c.fillRect(x,y,w,h);for(let i=0;i<w*h*.05;i++){const X=x+r()*w,Y=y+r()*h,a=r()*6.3,g=bump?(r()<.5?'60,60,60':'230,230,230'):(r()<.5?'160,172,186':'255,255,255');c.strokeStyle=`rgba(${g},.5)`;c.lineWidth=1.1;c.beginPath();c.moveTo(X,Y);c.lineTo(X+cos(a)*6,Y+sin(a)*6);c.stroke()}c.restore()};
    const curl=(x,y,s,R)=>{c.fillStyle=SV;const d=(X,Y,q)=>{c.beginPath();c.moveTo(X,Y-q);c.lineTo(X+q*.72,Y);c.lineTo(X,Y+q);c.lineTo(X-q*.72,Y);c.fill()};x+=s*R*.4;y-=R*.4;d(x,y,R*.62);c.fillStyle=BL;d(x,y,R*.3);c.fillStyle=SV;d(x+s*R*.85,y,R*.24);d(x,y-R*1.25,R*.2)};
    // корпус: перед на u=.25
    const fx=px*.25;for(let y=0;y<5;y++)for(let x=0;x<12;x++){const X=(x+(y&1)*.5)*px/12,d=abs(X-fx);if(d<70)continue;flake(X,46+y*88,y%2?15:21)}
    for(let y=20;y<450;y+=38)for(const s of[-1,1])curl(fx+s*32,y+20,s,11);fluff(fx-24,0,48,450);if(!bump)for(let i=0;i<5;i++){c.fillStyle='#b9c6d0';c.beginPath();c.arc(fx+1,60+i*82,9,0,7);c.fill();c.fillStyle='#f6fbff';c.beginPath();c.arc(fx-2,57+i*82,4,0,7);c.fill()}
    // подол: перед на u=.5
    const g=px*.5;for(let y=0;y<3;y++)for(let x=0;x<14;x++){const X=(x+(y&1)*.5)*px/14;if(abs(X-g)<56)continue;flake(X,480+y*74,y%2?17:12)}
    for(let x=0;x<16;x++){const X=(x+.5)*px/16;flake(X,738,30);curl(X-px/32,762,1,12);curl(X-px/32,762,-1,12)}c.strokeStyle=SV;c.lineWidth=5;for(const y of[694,786]){c.beginPath();c.moveTo(0,y);c.lineTo(px,y);c.stroke()}
    for(let y=470;y<690;y+=38)for(const s of[-1,1])curl(g+s*30,y+16,s,10);fluff(g-22,450,44,350);fluff(0,806,px,94);
    // рукав
    for(let i=0;i<7;i++)flake(36+i*73,i&1?940:985,15);
    // кокошник
    c.fillStyle=bump?'#808080':'#4a8ccb';c.fillRect(512,900,512,124);const K=512+256;for(let i=-5;i<=5;i++)if(i){flake(K+i*46,985-22*cos(i*.3),17-abs(i))}flake(K,936,27);for(const s of[-1,1])for(let i=0;i<6;i++)curl(K+s*(20+i*40),1008,s,13);c.strokeStyle=SV;c.lineWidth=6;c.beginPath();c.moveTo(512,1019);c.lineTo(1024,1019);c.stroke()};
  const map=canvasTex(px,px,c=>draw(c,0)),bm=canvasTex(px,px,c=>draw(c,1),false);map.anisotropy=8;return std({map,bumpMap:bm,bumpScale:.004,roughness:.78,snow:.6,morphTargets:true,side:THREE.DoubleSide})});
// пальто: корпус — те же тела, что у инспектора, на полтора сантиметра шире
function coatG(){return once('coat',()=>{const S=SCULPT,B=smt('#5d9fd6'),s=S.shape(),d=.016,q=(a)=>a.map(v=>v+d);
  s.ell([0,.005,-.004],q([.162,.115,.126]),B,0).box([0,.005,0],q([.165,.075,.128]),.08,B,.03).ell([0,.145,.040],q([.170,.165,.150]),B,.08).ell([0,.35,0],q([.176,.170,.127]),B,.09).cap([-.150,.470,-.008],[.150,.470,-.008],.058+d,.058+d,B,.05).two('cap',[.02,.545,-.012],[.13,.490,-.010],.045+d,.045+d,B,.04);
  return S.mesh(s,[-.29,.045,-.24,.29,.64,.27],.0265,{ao:.045,uv:{R:RT,f:(x,y,z,o)=>{let a=Math.atan2(x/.19,z/.14)/(2*PI)+.25;if(a<0)a+=1;o[0]=a;o[1]=clamp((y+.10)/.72,0,1)}}})})}
const HY=-.53,HT=.085;
function skirtG(){return once('skirt',()=>{const n=56,m=20,P=[],Uv=[],ix=[],prof=t=>[lerp(.190,.330,Math.pow(t,1.25))+.012*sin(t*PI),lerp(.174,.315,Math.pow(t,1.15))];
  const f=(i,j)=>{const a=j/n*2*PI-PI;let t=i/m,y,ex=0;if(i<=m-5)t=i/(m-5)*.90;else{const e=(i-m+5)/5;t=.90+.10*min(1,e*1.25);ex=.020*sin(PI*min(1,e))+(e>=1?-.02:0);if(e>.8)t=1}y=lerp(HT,HY,t);const[rx,rz]=prof(t),w=1+.040*t*t*sin(a*10)+.02*t*sin(a*4+1)+.13*sin(2*a)**2*sst(0,.12,t)*(1-sst(.3,.8,t))+.05*sst(0,.12,t)*(1-sst(.25,.6,t));const fr=abs(a)<.14?.008:0;
    return[sin(a)*(rx*w+ex+fr),y+(t>.9?.006*sin(a*23):0),cos(a)*(rz*w+ex+fr)+.012+.012*(1-t)]};
  for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){P.push(...f(i,j));const v=i<=m-5?i/(m-5)*.79:.79+(i-m+5)/5*.21;Uv.push(j/n,1-(900+v*(900-4)+2)/2048)}
  const at=(i,j)=>i*(n+1)+j;for(let i=0;i<m;i++)for(let j=0;j<n;j++)ix.push(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j),at(i+1,j+1),at(i,j+1));
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(Uv,2));g.setIndex(ix);g.computeVertexNormals();{const N=g.attributes.normal;for(let i=0;i<=m;i++){const a=at(i,0),b=at(i,n);for(const k of['X','Y','Z']){const v=N['get'+k](a)+N['get'+k](b);N['set'+k](a,v);N['set'+k](b,v)}}}
  // четыре формы: левая/правая нога вперёд/назад — колено толкает подол
  g.morphTargetsRelative=true;const mo=[];for(const s of[1,-1])for(const fw of[1,-1]){const A=new Float32Array(P.length);for(let v=0;v<P.length;v+=3){const x=P[v],y=P[v+1],z=P[v+2],t=clamp((-.02-y)/.50,0,1),w=sst(-.16,.10,x*s),k=sst(-.15,.10,z*fw);A[v+2]=fw*w*k*(fw>0?.43*Math.pow(t,.55):.38*Math.pow(t,.85));A[v+1]=w*k*.10*t*t;A[v]=s*w*sst(.02,.14,x*s)*k*.085*Math.sqrt(t)*(1-.6*t)}mo.push(new THREE.Float32BufferAttribute(A,3))}
  g.morphAttributes.position=mo;g.computeBoundingSphere();g.boundingSphere.radius+=.4;return g})}
const sleeveU=()=>once('slu',()=>SCULPT.lathe([[0,.082],[.040,.074],[.066,.045],[.079,0],[.080,-.06],[.076,-.18],[.071,-.27],[.066,-.315]].map(e=>[e[0],e[1],smt('#ffffff')]).reverse(),18,p=>{p.x-=.003},RA));
const sleeveF=()=>once('slf',()=>SCULPT.lathe([[.040,.055],[.060,.03],[.066,0],[.064,-.10],[.069,-.205]].map(e=>[e[0],e[1],smt('#ffffff')]).reverse(),18,null,RA));
const cuffG=()=>once('cuf',()=>{const s=SCULPT.shape();s.ring([0,-.208,.002],.056,.056,.0195,FUR(),0);return SCULPT.mesh(s,[-.085,-.24,-.085,.085,-.175,.085],.0165,{ao:.02,shells:4})});
// воротник, пояс, коса — всё, что сидит на корпусе
function trimG(){return once('trim',()=>{const S=SCULPT,F=FUR(),s=S.shape();s.ring([0,.553,.012],.088,.090,.030,F,0,[.26,0,0]);const col=S.mesh(s,[-.14,.48,-.13,.14,.63,.16],.021,{ao:.03,shells:4});
  const bl=S.shape(),SV=smt('#d5dee6',.35,0,.2);bl.ring([0,.055,.017],.194,.187,.015,SV,0).box([0,.055,.206],[.030,.024,.010],.007,smt('#8fb9dd',.25),.003);const belt=S.mesh(bl,[-.21,.02,-.17,.21,.09,.22],[.018,.0095,.018],{ao:.02});
  // коса: доли внахлёст слева и справа, поверх плеча на живот
  const H=smt('#b08a4a',.62,-.002,0,(x,y,z,o)=>{const n=1+.28*sin(y*330+x*210)*.6+.12*sin(z*280);o[0]*=n;o[1]*=n;o[2]*=n}),cv=new THREE.CatmullRomCurve3([[.035,.655,-.075],[.085,.605,-.070],[.118,.578,-.010],[.122,.545,.070],[.112,.470,.128],[.104,.370,.168],[.100,.260,.205],[.098,.150,.224],[.100,.040,.236],[.104,-.06,.250]].map(e=>new V3(...e))),b=S.shape(),N=27,sd=new V3(),nr=new V3();
  for(let i=0;i<N;i++){const f=i/(N-1),p=cv.getPoint(f),t=cv.getTangent(f),k=i&1?1:-1,w=lerp(.034,.022,f);nr.set(.25,.35,1).addScaledVector(t,-nr.dot(t)).normalize();sd.crossVectors(t,nr).normalize();const a=p.clone().addScaledVector(sd,k*w*.62).addScaledVector(t,-.020),c=p.clone().addScaledVector(sd,-k*w*.10).addScaledVector(t,.022);b.cap(a.toArray(),c.toArray(),w*.66,w*.50,H,.0025)}
  const e=cv.getPoint(1),BW=smt('#e8eff5',.4,0,.4);b.ring([e.x,e.y+.004,e.z],.012,.012,.010,BW,.002).two('ell',[0,0,0],[.001,.001,.001],BW,0);b.list.length-=2;for(const k of[-1,1])b.ell([e.x+k*.034,e.y+.012,e.z+.014],[.032,.019,.010],BW,.004,[0,0,k*.35]);b.cap([e.x,e.y-.01,e.z],[e.x+.004,e.y-.085,e.z+.004],.019,.004,H,.004);
  const br=S.mesh(b,[.02,-.18,-.13,.19,.70,.27],[.0095,.0105,.0105],{ao:.022});return S.join([col,belt,br])})}
// кокошник: гнутый щиток, жемчуг по краю, меховая опушка, волосы на висках
const ctop=a=>{const t=abs(a)/1.42;return .118*Math.pow(1-Math.pow(t,2.6),.55)+.034*exp(-t*t*22)+.006},cpt=(a,h,d)=>new V3(sin(a)*(.0915+h*.62-d),h,cos(a)*(.0915+h*.10-d)*1.12-.004-h*.10);
function crownG(){return once('crown',()=>{const n=40,q=6,A=1.42,top=ctop,pt=(a,f,b)=>cpt(a,top(a)*f,b?.006:0),b=builder();
  for(const s of[0,1])b.grid(n,q,(i,j)=>{const a=(s?-1:1)*(i*2-1)*A,p=pt(a,j,s);return[p.x,p.y,p.z,0,0,1,(1024+512+a/A*500)/2048,1-(2040-232*(top(a)*j/.19))/2048,1]});const g=b.geo();g.computeVertexNormals();return g})}
function crownT(){return once('crownT',()=>{const S=SCULPT,F=FUR(),n=44,A=1.42,top=ctop,L=[],PR=smt('#f3f6f8',.18),pe=S.dress(new THREE.SphereGeometry(.0058,7,5),PR);
  for(let i=0;i<=n;i++){const a=(i/n*2-1)*A,p=cpt(a,top(a)+.001,.003);L.push([pe,p.x,p.y,p.z])}
  for(let i=-6;i<=6;i++){const a=i*.115;L.push([pe,sin(a)*.099,-.012-.008*cos(i*PI),cos(a)*.099*1.12+.002])}
  const s=S.shape(),H=smt('#b08a4a',.62,-.002,0,(x,y,z,o)=>{const n=1+.24*sin(x*190+z*230+y*40);o[0]*=n;o[1]*=n;o[2]*=n}),CB=smt('#5d9fd6',.8,0,.5);s.ell([0,.0,-.017],[.0925,.086,.113],CB,0).ring([0,.000,.0],.0875,.1005,.0125,F,.003,[.04,0,0]).two('cap',[.074,-.02,.036],[.084,-.085,.010],.0145,.011,H,.004).two('cap',[.084,-.085,.010],[.062,-.140,-.045],.0135,.013,H,.006).ell([0,-.058,-.062],[.086,.092,.062],H,.012);
  L.push(S.mesh(s,[-.125,-.19,-.14,.125,.10,.135],[.0135,.0125,.0140],{ao:.02,shells:4}));return S.join(L)})}
function maiden(cop){const{b,h,up,th}=partsOf(cop),cap=capOf(cop),CM=coatM(),SM=SCULPT.material,own=[],put=(par,g,m,y=0)=>{const o=mesh(g,m);o.position.y=y;par.add(o);own.push(o);return o};
  put(b,coatG(),CM);const sk=put(b,skirtG(),CM);put(b,trimG(),SM);put(h,crownG(),CM,.190);put(h,crownT(),SM,.190);
  for(const u of up){put(u,sleeveU(),CM);const f=u.children[0];put(f,sleeveF(),CM);put(f,cuffG(),SM)}
  // подол идёт за коленями
  let on=false;const U0=cop.userData.update,fit=()=>{const I=sk.morphTargetInfluences,p=b.rotation.x;for(let i=0;i<2;i++){const t=th[i];if(!t)continue;const a=t.rotation.x-p;I[i*2]=clamp(-sin(a)*1.05,0,1.1);I[i*2+1]=clamp(sin(a)*1.05+max(0,t.children[0].rotation.x-.5)*.25,0,1.1)}};
  if(U0)cop.userData.update=(dt,st)=>{const r=U0(dt,st);if(on){fit();if(cap)cap.visible=false}return r};
  const api={set(v){on=!!v;for(const o of own)o.visible=on;if(cap)cap.visible=!on;if(on)fit();return api},get on(){return on},parts:own};return api.set(true)}

const warm=()=>{const r={},T=(k,f)=>{const t=performance.now();f();r[k]=Math.round(performance.now()-t)};T('bigTree',bigTree);T('small',()=>smallTree());T('tied',()=>smallTree(true));for(let v=0;v<3;v++){T('snowman'+v,()=>snowman(v));T('gift'+v,()=>gift(v))}T('mandarin',()=>[mandarin.geo,mandarin.mat]);T('hat',hat);T('maiden',()=>{coatM();coatG();skirtG();sleeveU();sleeveF();cuffG();trimG();crownG();crownT()});return r};
window.NYP={bigTree,smallTree,snowman,gift,mandarin,hat,maiden,head,warm,get ms(){return spent}};
})();
