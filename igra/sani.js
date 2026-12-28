// Дед Мороз на обочине: сломанные сани, мешок, стол, указатель цели, летящие подарки.
// SANI.sleigh() .sack()→userData.fill(k) .table() .target()→userData.set(state,t) .box(0..2) .warm()
(()=>{'use strict';
const {sin,cos,abs,min,max,hypot,PI,sqrt,atan2}=Math,V3=THREE.Vector3,V=(x,y,z)=>new V3(x,y,z),S=SCULPT;
let spent=0,depth=0;const C={},once=(k,f)=>{if(C[k])return C[k];const t=performance.now();depth++;C[k]=f();depth--;if(!depth)spent+=performance.now()-t;return C[k]};
const rng=s=>()=>(s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296;
const mesh=(g,m,sh=true)=>{const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=sh;return o};
const M4=(x,y,z,rx=0,ry=0,rz=0,s=1,sy=s,sz=s)=>new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),V(s,sy,sz));
// вещество: цвет, шероховатость, своё свечение; own — снег сверху не ложится
const mt=(h,r=.6,glow=0,f=null)=>S.mt(h,r,0,glow,f),own=(h,r=.9,f=null)=>S.mt(h,r,1,0,f),D=(g,m)=>S.dress(g,m);
const mat=(k,nv)=>once('m'+k+(nv?'n':''),()=>{const m=std({vertexColors:true,roughness:1,side:THREE.DoubleSide,snow:`(vK.y>.5?0.:${k.toFixed(2)})`});m.shadowSide=THREE.FrontSide;
  m.onBeforeCompile=s=>{s.vertexShader='attribute vec4 aK;varying vec4 vK;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvK=aK;');
    s.fragmentShader='varying vec4 vK;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=vK.x;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor*vK.z;');if(nv)nivL(s)};m.customProgramCacheKey=()=>nv?'saniN':'sani';return m});
const tube=(p,r,n,m,s=6,closed=false)=>D(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p,closed,'centripetal'),n,r,s,closed),m);
const rod=(a,b,r0,r1,m,s=6)=>{const d=b.clone().sub(a),L=d.length(),g=new THREE.CylinderGeometry(r1,r0,L,s,1);g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize())));g.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);return D(g,m)};
// несколько сеток с одинаковыми полями в одну: [сетка, матрица]
function glue(l){const o={position:[],normal:[],uv:[],color:[]},ix=[],v=V(0,0,0),nm=new THREE.Matrix3();for(const[g,m]of l){const b=o.position.length/3,A=g.attributes,n=A.position.count;nm.getNormalMatrix(m);
    for(let i=0;i<n;i++){v.fromBufferAttribute(A.position,i).applyMatrix4(m);o.position.push(v.x,v.y,v.z);v.fromBufferAttribute(A.normal,i).applyMatrix3(nm).normalize();o.normal.push(v.x,v.y,v.z)}
    for(const q of A.uv.array)o.uv.push(q);if(A.color)for(const q of A.color.array)o.color.push(q);else for(let i=0;i<n*3;i++)o.color.push(1);
    if(g.index)for(const i of g.index.array)ix.push(i+b);else for(let i=0;i<n;i++)ix.push(i+b)}
  const g=new THREE.BufferGeometry();for(const k in o)g.setAttribute(k,new THREE.Float32BufferAttribute(o[k],k==='uv'?2:3));g.setIndex(ix);g.computeBoundingSphere();return g}
const giftG=v=>NYP.gift(v).children[0].geometry,giftMat=()=>NYP.gift(0).children[0].material;
const gifts=l=>glue(l.map(([v,...a])=>[giftG(v),M4(...a)]));
const PAL=['#ffb050','#ff3a24','#48e05a','#4a86ff','#ffc860'];

// ================= САНИ
// обвод борта: z вперёд, y вверх; сани стоят на полозьях ровно, на бок их кладём в конце
const RE=[[-1.02,.42],[-1.19,.64],[-1.29,.92],[-1.34,1.18],[-1.30,1.38]],TE=[[-1.30,1.38],[-1.10,1.33],[-.84,1.08],[-.48,.86],[-.04,.79],[.36,.86],[.70,1.05],[.94,1.23],[1.14,1.27]],FE=[[1.14,1.27],[1.19,1.08],[1.12,.82],[.98,.58],[.76,.42]];
const cur=(a,n)=>new THREE.CatmullRomCurve3(a.map(e=>V(0,e[1],e[0])),false,'centripetal').getPoints(n);
const wd=y=>.42+.137*(y-.42)/.95,RX=.55;
const paint=()=>once('paint',()=>{const K=1024/2.9,px=z=>(z+1.45)*K,py=y=>512-(y-.33)*K;
  const draw=(c,b)=>{const r=rng(4),RD=b?'#808080':'#a50f18',GD=b?'#f4f4f4':'#e0a838',GL=b?'#ffffff':'#ffd980',DK=b?'#404040':'#5e070d';c.fillStyle=RD;c.fillRect(0,0,1024,1024);c.lineCap=c.lineJoin='round';
    // доски и прожилки под лаком
    for(let i=0;i<420;i++){const x=r()*1024,y=r()*1024,l=40+r()*160;c.strokeStyle=b?`rgba(${r()<.5?60:190},${120},120,.10)`:r()<.5?'rgba(50,0,4,.16)':'rgba(255,90,70,.07)';c.lineWidth=1+r()*2;c.beginPath();c.moveTo(x,y);c.lineTo(x+l,y+(r()-.5)*5);c.stroke()}
    c.strokeStyle=DK;c.lineWidth=3;for(let y=64;y<1024;y+=82){c.beginPath();c.moveTo(0,y);c.lineTo(1024,y);c.stroke()}
    // завиток: спираль, сужается к середине; листья по дороге
    const curl=(x,y,R,a0,d,T=1.6,w=13)=>{for(const[o,st,k]of[[3,DK,1.25],[0,GD,1],[-1.5,GL,.32]]){c.strokeStyle=st;let p=null;for(let i=0;i<=46;i++){const f=i/46,a=a0+d*f*T*2*PI,q=R*(1-f*.86),X=x+cos(a)*q+o,Y=y+sin(a)*q+o;if(p){c.lineWidth=max(1.5,w*k*(1-f*.6));c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(X,Y);c.stroke()}p=[X,Y]}}c.fillStyle=GD;c.beginPath();c.arc(x,y,w*.8,0,7);c.fill()};
    const leaf=(x,y,a,l,w=.3)=>{c.save();c.translate(x,y);c.rotate(a);for(const[o,st]of[[3,DK],[0,GD]]){c.fillStyle=st;c.beginPath();c.moveTo(o,o);c.quadraticCurveTo(l*.45+o,-l*w+o,l+o,o);c.quadraticCurveTo(l*.45+o,l*w+o,o,o);c.fill()}c.strokeStyle=b?'#909090':'#8a5a12';c.lineWidth=2;c.beginPath();c.moveTo(l*.12,0);c.lineTo(l*.85,0);c.stroke();c.restore()};
    const star=(x,y,R)=>{for(const[o,st]of[[3,DK],[0,GD]]){c.fillStyle=st;c.beginPath();for(let i=0;i<16;i++){const q=i&1?R*.42:R,a=i*PI/8;c.lineTo(x+o+cos(a)*q,y+o+sin(a)*q)}c.fill()}c.fillStyle=RD;c.beginPath();c.arc(x,y,R*.25,0,7);c.fill();c.fillStyle=GL;c.beginPath();c.arc(x,y,R*.13,0,7);c.fill()};
    // борт
    c.save();c.beginPath();for(const l of[cur(RE,12),cur(TE,30),cur(FE,12)])for(const p of l)c.lineTo(px(p.z),py(p.y));c.closePath();c.clip();for(const[w,s]of[[74,GD],[58,DK],[54,RD]]){c.strokeStyle=s;c.lineWidth=w;c.stroke()}c.restore();
    star(px(-.02),py(.615),40);for(const d of[-1,1]){curl(px(-.02+d*.36),py(.625),44,d>0?PI:0,d,1.5,11);leaf(px(-.02+d*.16),py(.615),d>0?0:PI,52)}
    curl(px(-.86),py(.80),88,PI*.35,1,1.8,15);curl(px(-1.10),py(1.13),44,PI*.6,-1,1.5,11);leaf(px(-.72),py(.93),-.25,66);leaf(px(-.98),py(.56),.15,70);leaf(px(-1.03),py(.98),-1.9,46);
    curl(px(.80),py(.80),72,PI*.65,-1,1.7,14);curl(px(1.0),py(1.10),36,PI*.4,1,1.4,9);leaf(px(.62),py(.90),PI+.3,60);leaf(px(.88),py(.56),PI-.1,50);
    // спинка (0..512) и передок (512..1024)
    for(const X of[256,768]){c.lineWidth=16;c.strokeStyle=GD;c.strokeRect(X-222,566,444,412);c.lineWidth=4;c.strokeStyle=DK;c.strokeRect(X-211,577,422,390);star(X,770,74);for(const e of[-1,1]){curl(X+e*138,690,62,e>0?PI:0,e,1.6,14);curl(X+e*138,866,62,e>0?PI:0,-e,1.6,14);leaf(X+e*60,668,e>0?-.5:PI+.5,54);leaf(X+e*60,880,e>0?.5:PI-.5,54)}}};
  return std({map:canvasTex(1024,1024,c=>draw(c,0)),bumpMap:canvasTex(1024,1024,c=>draw(c,1),false),bumpScale:.012,roughness:.40,side:THREE.DoubleSide,snow:.55})});
// полоз: z,y
const RN=[[-1.34,.12],[-1.20,.045],[-.95,.03],[-.2,.03],[.5,.03],[.86,.07],[1.14,.22],[1.31,.44],[1.30,.66],[1.16,.76],[1.04,.68],[1.07,.58],[1.14,.60]];
function sleighG(){return once('sleigh',()=>{const GO=mt('#d99a2b',.30,.05),GD=mt('#b97c1e',.35,.03),RD=mt('#7c0c13',.8),VE=mt('#5a0a10',.95),WO=mt('#4d2c17',.7),PW=mt('#dcb27a',.85),L=[],G=[];
  // борта: снаружи резьба, внутри бархат, по краю золотой валик
  const out=[...cur(RE,12),...cur(TE,34).slice(1),...cur(FE,12).slice(1)],sh=new THREE.Shape(out.map(p=>new THREE.Vector2(p.z,p.y))),K=1/2.9,pan=[];
  for(const s of[-1,1])for(const o of[.022,-.022]){const g=new THREE.ShapeGeometry(sh),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++){const z=p.getX(i),y=p.getY(i);u.setXY(i,(z+1.45)*K,.5+(y-.33)*K);p.setXYZ(i,s*(wd(y)+o),y,z)}const ix=g.index.array;if(s*o>0)for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}g.computeVertexNormals();if(o>0)pan.push([g,new THREE.Matrix4()]);else L.push(D(g,VE))}
  const vol=(x,z,y,R,a0,d,T=1.5)=>{const p=[];for(let i=0;i<=26;i++){const f=i/26,a=a0+d*f*T*2*PI,q=R*(1-.80*f);p.push(V(x,y+sin(a)*q,z+cos(a)*q))}L.push(tube(p,.027,40,GO,7));L.push([D(new THREE.SphereGeometry(.040,8,6),GO),x,y,z])};
  for(const s of[-1,1]){L.push(tube(out.filter((_,i)=>i%2===0).map(p=>V(s*wd(p.y),p.y,p.z)),.036,110,GO,7,true));vol(s*wd(1.36),-1.30,1.28,.105,PI*.5,1);vol(s*wd(1.27),1.20,1.19,.095,PI*.6,-1)}
  // спинка с гребнем и передок
  const cross=(E,n,bul,crest,u0)=>{const P=cur(E,n);for(const o of[0,1]){const b=builder();b.grid(n,14,(f,w)=>{const p=P[Math.round(f*n)],q=w*2-1,k=1-q*q;return[q*wd(p.y),p.y+crest*k*k*f*f*f,p.z+bul*(k*(.4+.6*f))-Math.sign(bul)*o*.035,0,0,1,u0+w*.5,f*.5,1]});const g=b.geo();g.computeVertexNormals();if(o)L.push(D(g,VE));else pan.push([g,new THREE.Matrix4()])}
    const e=P[n],t=[];for(let i=0;i<=14;i++){const q=i/7-1,k=1-q*q;t.push(V(q*wd(e.y),e.y+crest*k*k,e.z+bul*k-Math.sign(bul)*.017))}L.push(tube(t,.036,28,GO,7));return t};
  const top=cross(RE,12,-.07,.20,0);cross([...FE].reverse(),12,.06,.07,.5);L.push([D(new THREE.IcosahedronGeometry(.062,1),mt('#d0141c',.25,.25)),0,1.63,-1.37]);
  // дно, сиденье, перекладины, стойки
  L.push([D(new THREE.BoxGeometry(.84,.05,1.80),WO),0,.42,-.12],[D(new THREE.BoxGeometry(.84,.26,.05),RD),0,.56,-.42],[D(new THREE.BoxGeometry(.84,.04,.62),RD),0,.69,-.73]);
  const zs=[-.72,0,.60];for(const z of zs){L.push(rod(V(-.47,.37,z),V(RX,.37,z),.026,.026,WO));for(const e of[-1,1]){const q=z+e*.13;L.push(tube([V(RX,.03,q+e*.05),V(RX+.012,.14,q-e*.01),V(RX-.03,.27,q+e*.03),V(.45,.42,z+e*.02)],.022,10,GO,6))}
    L.push([D(new THREE.SphereGeometry(.045,8,6),GO),RX,.37,z],rod(V(-.45,.42,z),V(-.52,.25,z+.03),.024,.021,GD),[D(new THREE.ConeGeometry(.021,.085,5),PW),-.545,.205,z+.04,PI,0,-.35])}
  // целый полоз и растяжка к передку
  const run=RN.map(e=>V(RX,e[1],e[0]));L.push(tube(run,.038,72,GO,8),rod(V(RX,.64,1.30),V(.46,.72,1.06),.018,.018,GO));
  // лампочки по борту, на упавшей стороне часть погасла
  {const T=cur(TE,34),oc=new THREE.IcosahedronGeometry(.026,1);for(const s of[-1,1])for(let i=2;i<34;i+=2){const p=T[i],c=PAL[(i/2+(s>0?2:0))%5],off=s<0&&(i%3===1);L.push([D(oc,mt(off?'#2a2422':c,.4,off?0:3.2)),s*(wd(p.y)+.034),p.y+.022,p.z])}const Q=cur(RE,12);for(const s of[-1,1])for(let i=1;i<12;i+=2)L.push([D(oc,mt(PAL[(i>>1)%5],.4,3.2)),s*(wd(Q[i].y)+.02),Q[i].y,Q[i].z-.036])}
  let g=S.join(L);
  // мех: подушка, валик по гребню, плед через борт
  const F=S.mt('#c9ccce',.95,.034,0,(x,y,z,o)=>{const n=1+.10*noise(x*40,y*40+z*30);o[0]*=n;o[1]*=n;o[2]*=n}),f=S.shape();f.box([0,.745,-.73],[.40,.062,.30],.055,F,0);
  for(let i=1;i<14;i++){const a=top[i-1],b=top[i];if(i>1&&i<14)f.cap([a.x,a.y+.02,a.z+.045],[b.x,b.y+.02,b.z+.045],.052,.052,F,.02)}
  f.box([.435,.83,-.56],[.030,.10,.20],.028,F,.09,[.38,0,-.12]).box([.490,.915,-.55],[.070,.030,.20],.028,F,.05,[.38,0,-.1]).box([.560,.745,-.56],[.028,.19,.20],.026,F,.05,[.38,0,-.13]);
  const fur=S.mesh(f,[-.56,.62,-1.46,.68,1.70,-.10],.046,{ao:.06,shells:4});
  // завал: целый полоз остаётся опорой, низ левого борта ложится в снег, нос чуть клюёт
  const TL=new THREE.Matrix4().makeTranslation(RX,0,0).multiply(new THREE.Matrix4().makeRotationZ(.44)).multiply(new THREE.Matrix4().makeRotationX(.028)).multiply(new THREE.Matrix4().makeTranslation(-RX,-.015,0));
  const pg=glue(pan);pg.applyMatrix4(TL);g.applyMatrix4(TL);fur.applyMatrix4(TL);
  // отломанный полоз: передняя часть с завитком лежит, хвост рядом
  const brk=(a,m)=>{const c=[tube(a.map(e=>V(0,e[1],e[0])),.038,60,GO,8)],e=a[0],n=a[1],d=V(0,e[1]-n[1],e[0]-n[0]).normalize();c.push(D(new THREE.SphereGeometry(.037,7,5).translate(0,e[1],e[0]),PW));for(let i=0;i<5;i++){const q=i*1.257,o=V(cos(q)*.02,e[1]+sin(q)*.02,e[0]);c.push(rod(o,o.clone().addScaledVector(d,.07+.035*(i%3)),.014,.002,PW,4))}const j=S.join(c);j.applyMatrix4(m);return j};
  G.push(brk(RN.slice(3).map((e,i)=>i?e:[-.05,.03]),M4(-1.02,.035,.62,0,-.62,1.15)),brk([[-.55,.03],[-.8,.03],[-1.05,.03],[-1.20,.045],[-1.34,.12]],M4(-1.05,.03,-1.05,0,.9,1.3)));
  // сломанная стойка на снегу
  G.push(rod(V(-1.02,.05,.42),V(-.78,.07,.70),.022,.022,GO),rod(V(-.78,.07,.70),V(-.72,.08,.77),.02,.002,PW,4));
  // знак аварийной остановки: смотрит назад, на дорогу
  const tri=(R,r)=>{const q=(k,p)=>[0,1,2].map(i=>new THREE.Vector2(sin(i*2*PI/3)*k,cos(i*2*PI/3)*k)),s=new THREE.Shape(q(R));s.holes.push(new THREE.Path(q(r)));return new THREE.ExtrudeGeometry(s,{depth:.016,bevelEnabled:false})},SG=[D(tri(.36,.235),mt('#d60c06',.45,.75)),[D(tri(.235,.185),mt('#8f887a',.5)),0,0,.002]],IR=mt('#8b9298',.4);
  SG.push(rod(V(0,-.17,.012),V(-.02,-.24,.17),.010,.010,IR),rod(V(0,-.17,.0),V(-.02,-.24,-.15),.010,.010,IR),[D(new THREE.BoxGeometry(.60,.02,.03),IR),0,-.19,.008]);{const j=S.join(SG);j.applyMatrix4(M4(1.0,.245,-3.05,-.08,.06,.0));G.push(j)}
  // борозда от борта и вал снега перед ним
  const SN=own('#cfd6de',.95),IC=own('#8c9bad',.6),q=S.shape(),pth=z=>-.50+.18*sin((z+1)*.9)*(z<-1?1:0);let p0=-3.5;for(let z=-3.1;z<1.0;z+=.4){const h=.12+.88*sst(-3.3,-1.7,z),x0=pth(p0),x1=pth(z);for(const s of[-1,1])q.cap([x0+s*.17,-.01,p0],[x1+s*.17,-.01,z],.075*h,.085*h,SN,.05);p0=z}
  q.ell([-.62,.0,.98],[.34,.20,.26],SN,.08).ell([-.80,.0,.3],[.22,.13,.5],SN,.08).ell([.55,-.01,1.0],[.16,.09,.22],SN,.06);q.disp=(x,y,z)=>.018*noise(x*9+3,z*9+y*7)+.010*noise(x*23,y*21+z*23);{const e=S.mesh(q,[-1.15,-.03,-3.6,.8,.26,1.3],[.05,.045,.06],{ao:.08});e.soft=1;G.push(e)}
  {const b=builder();b.grid(12,2,(f,w)=>{const z=lerp(-3.45,-.9,f);return[pth(z)+(w-.5)*.27*sst(0,.4,f),.016,z,0,1,0,0,0,1]});const e=D(b.geo(),IC);e.soft=1;G.push(e)}
  const gl=[[0,-1.30,.0,-.30,0,.5,0,.72],[2,-1.62,.215,-1.02,0,.2,PI/2,.76],[1,-1.02,.0,-1.62,0,1.0,0,.62],[0,1.12,.155,.35,-PI/2,.5,0,.62]];
  // куски для посадки на землю: [сколько вершин, x, z] — твёрдое едет целиком, снег (null) по точкам
  const pc=G.map(e=>{const p=e.attributes.position,n=p.count;if(e.soft)return[n,null];let x=0,z=0;for(let i=0;i<n;i++){x+=p.getX(i);z+=p.getZ(i)}return[n,x/n,z/n]});
  return{pan:pg,part:g,fur,lie:S.join(G),pc,gift:gifts(gl),gc:gl.map(e=>[giftG(e[0]).attributes.position.count,e[1],e[3]])}})}
function sleigh(){const g=sleighG(),o=new THREE.Group(),b=new THREE.Group(),L=mesh(g.lie,mat(.5)),P=mesh(g.gift,giftMat());o.name='sani_sleigh';b.add(mesh(g.pan,paint()),mesh(g.part,mat(.5)),mesh(g.fur,S.material));o.add(b,L,P);const y0=[L,P].map(m=>m.geometry.attributes.position.array);let own_=0;
  // settle(height): один раз после расстановки — сани и мелочь садятся на склон, height(x,z) в мире
  o.userData={kind:'sleigh',r:1.5,h:1.75,sign:{x:1.0,z:-3.05},settle(H){if(!own_){own_=1;for(const m of[L,P])m.geometry=m.geometry.clone()}o.updateMatrixWorld();const v=V(0,0,0),h=(x,z)=>{v.set(x,0,z).applyMatrix4(o.matrixWorld);return H(v.x,v.z)-v.y},A=(h(RX,.7)+h(RX,-.8))/2,B=(h(-.5,.7)+h(-.5,-.8))/2,F=(h(0,.8)-h(0,-.9))/1.7;b.rotation.set(-Math.atan(F),0,Math.atan((A-B)/(RX+.5)));b.position.y=A-(A-B)/(RX+.5)*RX;
    [[L,g.pc],[P,g.gc]].forEach(([m,l],k)=>{const p=m.geometry.attributes.position;let i=0;for(const[n,x,z]of l){const d=x===null?0:h(x,z);for(let e=i+n;i<e;i++)p.setY(i,y0[k][i*3+1]+(x===null?h(p.getX(i),p.getZ(i)):d))}p.needsUpdate=true;m.geometry.computeBoundingSphere()})}};return o}

// ================= МЕШОК
function sackG(){return once('sack',()=>{const pl=(a,y)=>exp2((y-.50)/(y<.5?.17:.10))*(.6*sin(a*13+2*sin(a*2))+.4*sin(a*23+y*8)),RV=mt('#8c0a14',.9,0,(x,y,z,o)=>{const a=atan2(x,z),n=(1+.14*noise(x*17+y*9,z*17))*(1+.55*clamp(pl(a,y),-.9,.5))*(.62+.38*sst(0,.12,y));o[0]*=n;o[1]*=n;o[2]*=n}),DV=own('#26030a',1),GR=S.mt('#d9a032',.5),pr=[[0,.0],[.20,.0],[.285,.03],[.325,.09],[.338,.16],[.330,.24],[.305,.32],[.265,.39],[.215,.445],[.178,.482],[.168,.505],[.180,.53],[.212,.565],[.243,.60],[.262,.63]].map(e=>[...e,RV]);pr.push([.258,.645,RV],[.244,.640,DV],[.20,.575,DV],[.150,.51,DV],[0,.47,DV]);
  // углы коробок распирают ткань, у горла сборки
  const bump=[[.5,.17,.045],[2.3,.25,.05],[3.9,.13,.045],[5.3,.27,.04]],bag=S.lathe(pr,72,(v,a)=>{const y=v.y;if(y<.001)return;const n=exp2((y-.50)/.10),lo=sst(0,.06,y)*(1-sst(.62,.65,y)*.4);let k=1+(.35+.65*n)*.115*pl(a,y)+.028*sin(a*7+y*14)*lo;for(const[b,h,s]of bump){const d=abs(atan2(sin(a-b),cos(a-b)));k+=s*3.2*Math.exp(-((d/.26)**2)-(((y-h)/.075)**2))*.62}v.x*=k;v.z*=k*.94;v.y+=(y>.55?.018*sin(a*3+1)+.010*sin(a*13):0)});
  const rp=[];for(let k=0;k<2;k++){const p=[];for(let i=0;i<20;i++){const a=i/20*2*PI;p.push(V(sin(a)*.186,.498+k*.020+.006*sin(a*2+k),cos(a)*.177))}rp.push(tube(p,.0125,48,GR,6,true))}
  for(const[e,l]of[[-1,.20],[1,.15]]){const b=V(e*.075+.04,.50-l,.262);rp.push(tube([V(.03,.505,.185),V(.03+e*.03,.50,.225),V(b.x,.50-l*.5,.27),b.clone().add(V(0,.03,.045))],.0105,12,GR,6),[D(new THREE.ConeGeometry(.027,.085,8),GR),b.x,b.y,b.z+.045],[D(new THREE.SphereGeometry(.021,7,5),GR),b.x,b.y+.045,b.z+.045])}rp.push([D(new THREE.SphereGeometry(.024,8,6),GR),.03,.507,.196]);
  // леденец: полоски по длине крючка
  const wh=S.mt('#ece6e0',.3),cp=[V(0,-.24,0),V(0,.0,0),V(0,.11,0),V(.012,.165,0),V(.052,.198,0),V(.098,.180,0),V(.112,.130,0)],cv=new THREE.CatmullRomCurve3(cp,false,'centripetal'),cg=new THREE.TubeGeometry(cv,56,.0215,9),cd=D(cg,wh),cc=cd.attributes.color,rd=S.mt('#c8101a').c;for(let i=0;i<cc.count;i++){const r=i/10|0,j=i%10;if(((r/56*8.5+j/9)%1)<.45)cc.setXYZ(i,rd[0],rd[1],rd[2])}
  const g=[S.join([bag,...rp]),S.join([[cd,-.085,.70,.075,-.12,.35,.30]]),gifts([[1,.060,.605,.045,.08,.5,-.06,.38],[0,-.080,.575,-.070,-.12,.2,.13,.42],[2,.085,.60,-.090,-.22,.9,-.20,.36]])];return g})}
const exp2=x=>Math.exp(-x*x);
function sack(){const[a,b,c]=sackG(),o=new THREE.Group(),bag=mesh(a,mat(.30,1)),up=new THREE.Group();o.name='sani_sack';up.add(mesh(b,mat(.15,1)),mesh(c,once('giftN',()=>nivM(giftMat()))));o.add(bag,up);
  // мешок худеет и оседает, содержимое уходит в горло
  o.userData={kind:'sack',r:.34,h:.86,fill(k){k=clamp(k,0,1);const q=.60+.40*sqrt(k),y=.62+.38*k;bag.scale.set(q,y,q);up.visible=k>.02;const s=q*(.45+.55*k);up.scale.setScalar(s);up.position.y=.565*(y-s)-.03*(1-k)}};return o}

// ================= СТОЛ
const TY=.76,TW=2.4,TD=.9;
function tableG(){return once('table',()=>{const r=rng(12),b=builder(),X=TW/2,Z=TD/2,OV=.30;
  // скатерть: за краем стола ткань падает волнами, углы свисают ниже
  b.grid(40,92,(f,w)=>{const u=lerp(-X-OV,X+OV,w),v=lerp(-Z-OV,Z+OV,f),x=clamp(u,-X,X),z=clamp(v,-Z,Z),du=u-x,dv=v-z,e=hypot(du,dv),t=e?1/e:0,s=(abs(du)>abs(dv)?v:u)*11+abs(du)*3,q=sst(0,.18,e),c=min(abs(du),abs(dv))/OV,o=.022*sst(0,.03,e)+q*(.030+.028*sin(s)+.012*sin(s*2.3+1))+c*.035;return[x+du*t*o,TY+.004-max(0,e-.012)*(1-.10*c)+.0015*sin(u*23)*sin(v*19)*(1-q),z+dv*t*o,0,1,0,u/.24,v/.24,1]});
  const cl=b.geo();cl.computeVertexNormals();{const n=cl.attributes.normal;if(n.getY(20*93+46)<0){const ix=cl.index.array;for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}cl.computeVertexNormals()}}
  const L=[],WH=mt('#d9dcdc',.25),BL=mt('#2f5fae',.3),WO=mt('#6b4526',.75),put=(l,x,z,ry=0,s=1,y=TY+.006)=>{const j=S.join(l);j.applyMatrix4(M4(x,y,z,0,ry,0,s));L.push(j)};
  L.push([D(new THREE.BoxGeometry(TW-.02,.035,TD-.02),WO),0,TY-.022,0]);for(const x of[-1,1])for(const z of[-1,1])L.push([D(new THREE.BoxGeometry(.065,TY-.03,.065),WO),x*(X-.10),(TY-.03)/2,z*(Z-.09)]);for(const z of[-1,1])L.push([D(new THREE.BoxGeometry(TW-.2,.08,.03),WO),0,TY-.09,z*(Z-.09)]);for(const x of[-1,1])L.push([D(new THREE.BoxGeometry(.03,.05,TD-.2),WO),x*(X-.10),.22,0]);
  // тарелка с синей каймой
  const plate=R=>S.lathe([[0,.012,WH],[R*.62,.012,WH],[R*.90,.026,BL],[R*.95,.029,WH],[R,.031,WH],[R*.98,.024,WH],[R*.6,.0,WH],[0,0,WH]].reverse(),28);
  // --- оливье: хрустальная чаша, горка кубиков в майонезе
  {const GLS=mt('#6f8796',.12,.03),MY=mt('#b8a866',.7),l=[S.lathe([[0,.0,GLS],[.09,.0,GLS],[.085,.018,GLS],[.12,.045,GLS],[.175,.105,GLS],[.19,.15,GLS],[.182,.15,GLS],[.165,.115,GLS]],24,(v,a)=>{const k=1+(v.y>.03?.020*Math.sign(sin(a*12)):0);v.x*=k;v.z*=k}),S.lathe([[.172,.128,MY],[.15,.160,MY],[.10,.195,MY],[.045,.213,MY],[0,.216,MY]],20,(v,a)=>{v.y+=.008*sin(a*5+v.x*40)})],cs=['#c9b45e','#d2c284','#d9600c','#2c7d1a','#c8605c','#cfc496','#2c7d1a','#d9600c'].map(h=>mt(h,.6)),bx=new THREE.BoxGeometry(.026,.026,.026),sp=new THREE.SphereGeometry(.014,6,5);
    for(let i=0;i<120;i++){const q=sqrt((i+.5)/120)*.165,a=i*2.4,y=.217-.09*Math.pow(q/.17,1.9),k=r()*8|0;l.push([D(k===3||k===6?sp:bx,cs[k]),cos(a)*q,y+.004,sin(a)*q,r()*3,r()*3,r()*3])}const GN=mt('#2c7d1e',.8);for(let i=0;i<7;i++){const a=i*.9;l.push(rod(V(0,.222,0),V(cos(a)*.055,.262+.012*(i%3),sin(a)*.055),.004,.008,GN,4))}
    l.push(rod(V(.06,.19,.04),V(.24,.30,.12),.007,.009,mt('#b8bec2',.2)));put(l,.02,.10,.3,1.12)}
  // --- большой пирог с решёткой
  {const CR=mt('#b8651d',.55,.02,(x,y,z,o)=>{const k=.82+.34*noise(x*26,z*26+y*20);o[0]*=k;o[1]*=k*k;o[2]*=k*k}),CL=mt('#d98a34',.45,.02),JM=mt('#8c0f1c',.2,.03),R=.20,l=[plate(.26),S.lathe([[0,.014,CR],[R*.9,.014,CR],[R,.05,CR],[R+.012,.072,CR],[R-.004,.086,CR],[R-.03,.074,CR],[R-.035,.066,JM],[0,.070,JM]],56,(v,a)=>{if(v.y>.045&&hypot(v.x,v.z)>R-.02){const k=1+.026*sin(a*14);v.x*=k;v.z*=k}})];
    for(let i=-2;i<=2;i++)for(const s of[0,1]){const o=i*.066,h=sqrt((R-.022)**2-o*o)*2,g=new THREE.BoxGeometry(h,.014,.028,8,1,1);l.push([D(g,CL),s?o:0,.074+s*.007,s?0:o,0,s?PI/2:0,0])}put(l,-.52,-.05,.4,1.05)}
  // --- пирожки горкой
  {const CR=mt('#b8661c',.75,.01,(x,y,z,o)=>{const k=clamp(.72+y*9,.6,1.15);o[0]*=k;o[1]*=k*k;o[2]*=k*k}),g=new THREE.SphereGeometry(1,14,9);g.scale(.078,.036,.042);{const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);if(p.getY(i)>.028&&abs(z)<.012)p.setY(i,p.getY(i)-.006);p.setZ(i,z*(1-.25*(x/.078)**2))}g.computeVertexNormals()}const pi=D(g,CR),l=[plate(.23)];
    for(const[x,y,z,a]of[[-.10,.05,-.07,.3],[.02,.05,-.10,-.2],[.12,.05,-.03,1.2],[.09,.05,.08,.5],[-.03,.05,.10,-.1],[-.13,.05,.04,1.4],[0,.05,0,.7],[-.05,.108,-.03,.9],[.06,.108,-.02,-.3],[.0,.108,.06,.2],[.01,.160,.0,.6]])l.push([pi,x,y,z,0,a,0]);put(l,-.98,.12,0,1.06)}
  // --- блины стопкой, масло и мёд
  {const BC=mt('#dca050',.5,.02,(x,y,z,o)=>{const h=hypot(x,z),k=h>.150?.62:.86+.30*noise(x*34+7,z*34+y*60);o[0]*=k;o[1]*=k*k;o[2]*=k*k*k}),HO=mt('#c4700c',.08,.06),l=[plate(.24)];
    for(let i=0;i<13;i++){const R=.168+.012*sin(i*2.7),y=.014+i*.0105,s=i*1.7;l.push([S.lathe([[R*.98,0,BC],[R,.004,BC],[R*.985,.0085,BC],[R*.8,.010,BC],[0,.011,BC]],26,(v,a)=>{const h=hypot(v.x,v.z)/R;v.y+=h>.8?.0045*sin(a*4+s)-(i>9?.006*(h-.8)*5:0):0}),.008*sin(i*4.1),y,.008*cos(i*3.3)])}
    const ty=.014+12*.0105+.012;l.push([S.lathe([[.115,-.002,HO],[.108,.005,HO],[.0,.007,HO]],26,(v,a)=>{const k=1+.16*sin(a*5+1)+.1*sin(a*3);v.x*=k;v.z*=k}),0,ty,0],[D(new THREE.BoxGeometry(.060,.026,.052),mt('#f2d256',.4,.04)),.005,ty+.017,0,0,.5,.04]);for(const a of[.6,2.1,3.6,4.9]){const c=cos(a),n=sin(a),e=ty-.062-.028*sin(a*7);l.push(tube([V(c*.09,ty,n*.09),V(c*.15,ty+.001,n*.15),V(c*.179,ty-.016,n*.179),V(c*.184,e,n*.184)],.0115,10,HO,8),[D(new THREE.SphereGeometry(.0155,8,6),HO),c*.184,e,n*.184])}put(l,.52,.08,.2,1.06)}
  // --- икра в вазочке между блинами и мандаринами
  {const RC=mt('#e8380c',.12,.12),l=[S.lathe([[0,0,WH],[.045,0,WH],[.04,.012,WH],[.07,.045,WH],[.074,.055,WH],[.064,.052,WH],[0,.05,WH]],18)],s=new THREE.IcosahedronGeometry(.0125,1);for(let i=0;i<46;i++){const q=sqrt((i+.5)/46)*.06;l.push([D(s,RC),cos(i*2.4)*q,.070-q*q*5,sin(i*2.4)*q])}put(l,.27,-.27,0,1.15)}
  // --- шампанское: без надписей
  {const GN=mt('#12351b',.10,.02),FO=mt('#d9a52e',.25,.06),LB=mt('#e4dcc4',.6),l=[S.lathe([[0,.004,GN],[.040,.0,GN],[.047,.008,GN],[.047,.045,LB],[.0475,.045,LB],[.0475,.052,FO],[.0475,.056,LB],[.0475,.122,FO],[.0475,.128,GN],[.047,.128,GN],[.047,.165,GN],[.041,.200,GN],[.026,.232,FO],[.019,.255,FO],[.0165,.300,FO],[.0205,.303,FO],[.0205,.318,FO],[.017,.322,FO],[.022,.338,FO],[.019,.352,FO],[0,.356,FO]],22)];put(l,.17,-.22,0,1.22);}
  // --- стаканы: налито, стекло отдельной сеткой
  const gl=[],GS=[[-.74,-.27,0],[-.24,.30,1],[-.22,-.29,0],[.26,.32,0],[.80,-.27,1],[.74,.33,0]],LQ=[mt('#d98a10',.12,.14),mt('#a5101e',.12,.18)];for(const[x,z,k]of GS){L.push([S.lathe([[0,.012,LQ[k]],[.031,.012,LQ[k]],[.037,.085,LQ[k]],[0,.085,LQ[k]]],10),x,TY+.006,z]);const g=S.lathe([[0,.003,WH],[.032,0,WH],[.035,.05,WH],[.044,.128,WH],[.0415,.128,WH],[.0345,.014,WH]],10);g.translate(x,TY+.006,z);gl.push([g,new THREE.Matrix4()])}
  // --- мандарины пирамидой в миске и пара на скатерти
  put([S.lathe([[0,0,WH],[.07,0,WH],[.075,.012,WH],[.15,.05,BL],[.158,.058,WH],[.148,.056,WH],[.07,.02,WH],[0,.018,WH]],26)],1.0,.02,0,1.06);
  const mg=NYP.mandarin.geo,ml=[];const mn=(x,y,z)=>ml.push([mg,M4(x,TY+.006+y,z,(r()-.5)*.5,r()*6,(r()-.5)*.5,.68)]);for(let i=0;i<6;i++)mn(1.0+cos(i*PI/3)*.098,.075,.02+sin(i*PI/3)*.098);mn(1.0,.070,.02);for(let i=0;i<3;i++)mn(1.0+cos(i*2.09+.5)*.055,.142,.02+sin(i*2.09+.5)*.055);mn(1.0,.205,.02);mn(.79,.038,-.06);mn(.30,.038,.20);
  return{cl,food:S.join(L),glass:glue(gl),man:glue(ml)}})}
const clothM=()=>once('cloth',()=>{const t=canvasTex(128,128,c=>{c.fillStyle='#bdb6ab';c.fillRect(0,0,128,128);c.fillStyle='rgba(158,8,16,.72)';c.fillRect(0,0,64,128);c.fillRect(0,0,128,64);c.strokeStyle='rgba(255,255,255,.10)';c.lineWidth=1;for(let i=0;i<128;i+=4){c.beginPath();c.moveTo(0,i);c.lineTo(128,i);c.moveTo(i,0);c.lineTo(i,128);c.stroke()}});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;const m=std({map:t,roughness:.92,side:THREE.DoubleSide,snow:.10});m.shadowSide=THREE.FrontSide;return m});
const glassM=()=>once('glass',()=>std({color:0x9fb4c0,transparent:true,opacity:.20,roughness:.08,side:THREE.DoubleSide,depthWrite:false}));
function table(){const g=tableG(),o=new THREE.Group(),gl=mesh(g.glass,glassM(),false);o.name='sani_table';o.add(mesh(g.cl,clothM()),mesh(g.food,mat(.08)),mesh(g.man,NYP.mandarin.mat),gl);o.userData={kind:'table',hx:TW/2,hz:TD/2,h:TY};return o}

// ================= УКАЗАТЕЛЬ ЦЕЛИ
// подарок-стрелка: бант, коробка, широкое остриё вниз. Ноль — на кончике острия
function targetG(){return once('target',()=>{const lit=(l,k)=>{const g=glue(l),n=g.attributes.normal,c=g.attributes.color;for(let i=0;i<n.count;i++){const q=k*(.58+.30*abs(n.getZ(i))+.16*n.getY(i));c.setXYZ(i,q,q,q)}return g},I=new THREE.Matrix4(),bx=(x,y,z,X,Y,Z)=>[new THREE.BoxGeometry(x,y,z),M4(X,Y,Z)];
  const tip=new THREE.ConeGeometry(.50,.44,4,1).rotateY(PI/4).toNonIndexed();tip.computeVertexNormals();tip.rotateX(PI);
  const loop=s=>{const p=new THREE.Shape();p.moveTo(0,0);p.bezierCurveTo(s*.10,.30,s*.46,.34,s*.46,.12);p.bezierCurveTo(s*.46,-.06,s*.16,-.06,0,0);const h=new THREE.Path();h.moveTo(s*.13,.07);h.bezierCurveTo(s*.20,.19,s*.36,.21,s*.36,.11);h.bezierCurveTo(s*.36,.03,s*.22,.03,s*.13,.07);p.holes.push(h);return lit([[new THREE.ExtrudeGeometry(p,{depth:.13,bevelEnabled:false,curveSegments:9}).translate(0,0,-.065),I]],1.25)};
  const sp=[],r=rng(9);for(let i=0;i<22;i++){const a=i*2.4,y=1-2*(i+.5)/22,q=sqrt(1-y*y),R=.55+.45*r(),s=.035+.045*r();sp.push([i&1?new THREE.OctahedronGeometry(s):new THREE.BoxGeometry(s*2,s*.5,s),M4(cos(a)*q*R,y*R,sin(a)*q*R,r()*3,r()*3,r()*3)])}
  return[lit([[tip,I]],1),lit([bx(.42,.38,.42,0,0,0)],.62),lit([bx(.10,.386,.426,0,0,0),bx(.426,.386,.10,0,0,0)],1.35),loop(1),loop(-1),lit([[new THREE.SphereGeometry(.075,10,7),I]],1.35),lit(sp,1.2)]})}
const POS=[[0,.22,0],[0,.60,0],[0,.60,0],[0,.80,0],[0,.80,0],[0,.83,0],[0,.60,0]],FLY=[[0,-1.6,.6],[0,.3,-.9],[0,.9,.9],[2.2,1.5,.3],[-2.2,1.5,-.3],[0,2.5,0],[0,0,0]];
const halo=()=>{const m=new THREE.ShaderMaterial({uniforms:{c:{value:new THREE.Color()},k:{value:0},z:{value:1}},vertexShader:'uniform float z;varying vec2 v;void main(){v=uv*2.-1.;float s=length(modelMatrix[1].xyz);vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);p.xy+=position.xy*z*s;p.z-=.4*s;gl_Position=projectionMatrix*p;}',
  fragmentShader:'uniform vec3 c;uniform float k;varying vec2 v;void main(){float r=length(v),g=max(0.,1.-r);gl_FragColor=vec4(c*k*(g*g*g*.9+.35*smoothstep(.16,.0,abs(r-.62))*g),1.);}',transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});return m};
const TC=[[.80,.045,.03],[1.55,.72,.045],[.07,1.25,.16],[.20,.21,.23]].map(c=>new THREE.Color(...c));
function target(){const G=targetG(),o=new THREE.Group(),b=new THREE.Group(),M=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,fog:false}),H=halo(),P=G.map(g=>mesh(g,M,false)),h=new THREE.Mesh(once('hq',()=>new THREE.PlaneGeometry(2,2)),H),sp=P[6];o.name='sani_target';
  P.forEach((m,i)=>{m.position.set(...POS[i]);b.add(m)});h.position.y=.6;h.frustumCulled=false;b.add(h);o.add(b);
  const U0={kind:'target',h:1.1,floor:2,set(st,t){st=st|0;t=max(0,t||0);let y=0,ex=0,al=1,k=.35,ro=.45*sin(t*1.3),z=1.25,s=1,rx=0;const c=TC[st]||TC[0];M.color.copy(c);
    if(st===0){y=.05*sin(t*2.2);M.color.multiplyScalar(.85+.15*sin(t*2.2));k=.22}
    else if(st===1){const p=.5+.5*sin(t*9);M.color.multiplyScalar(.75+.55*p);s=1+.13*p+.35*Math.exp(-t*7);y=.10*abs(sin(t*4.5));k=.14+.14*p;z=1.35+.25*p;ro=.35*sin(t*2.6)}
    else if(st===2){ex=min(1,t/.7);al=1-ex*ex;k=.5*(1-ex);z=1.3+2.2*sqrt(ex);M.color.multiplyScalar(1.5-.7*ex);ro=0}
    else{const f=U0.floor,T=sqrt(2*f/9.8),q=min(1,t/T);y=-f*q*q;rx=1.35*q;M.color.lerpColors(TC[0],c,min(1,t*4));k=.2*(1-q);al=1-sst(T+.08,T+.34,t);ro=.3*sin(t*3)}
    o.visible=al>.002;M.opacity=al;M.depthWrite=st!==2;H.uniforms.c.value.copy(st===3?TC[3]:c);H.uniforms.k.value=k;H.uniforms.z.value=z;b.scale.setScalar(s);b.position.y=y;b.rotation.set(rx,ro,rx*.35);sp.visible=st===2;
    const e=1-(1-ex)*(1-ex);for(let i=0;i<7;i++){const p=POS[i],f=FLY[i],m=P[i];m.position.set(p[0]+f[0]*e*.55,p[1]+f[1]*e*.55-ex*ex*.5,p[2]+f[2]*e*.55);if(i<6){m.scale.setScalar(1-.75*ex);m.rotation.set(f[1]*ex*1.6,f[0]*ex,f[0]*ex*-1.3)}else m.scale.setScalar(.35+1.5*e)}}};
  o.userData=U0;U0.set(0,0);return o}

// ================= ЛЕТЯЩИЙ ПОДАРОК. Ноль — в середине коробки, чтобы кувыркался вокруг себя
const boxM=()=>once('boxM',()=>{const t=giftMat().map,m=std({map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:.42,roughness:.40,snow:.08,side:THREE.DoubleSide});m.shadowSide=THREE.FrontSide;return m});
const boxG=v=>once('box'+v,()=>{const g=giftG(v);g.computeBoundingBox();const H=[.40,.50,.30][v],k=.42/[.50,.50,.56][v];return glue([[g,M4(0,-H/2*k,0,0,0,0,k)]])});
function box(v=0){v=((v|0)%3+3)%3;const o=new THREE.Group();o.name='sani_box';o.add(mesh(boxG(v),boxM()));o.userData={kind:'box',r:.24,h:.42*[.8,1,.54][v]};return o}

const warm=()=>{const r={},T=(k,f)=>{const t=performance.now();f();r[k]=Math.round(performance.now()-t)};T('подарки',()=>[0,1,2].map(box));T('sleigh',()=>sleigh());T('sack',()=>sack());T('table',()=>table());T('target',()=>target());return r};
window.SANI={sleigh,sack,table,target,box,warm,get ms(){return spent}};
})();
