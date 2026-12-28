// Погоня по стене дома: дорога впереди провалилась, сугроб заносит Кочку на девятиэтажку, дальше едем по окнам. window.WALL
// Физика та же (stepCar), только развёрнутая: X — вбок по поверхности (влево +), Z — вдоль дороги, Y — от поверхности. Из этой же сетки строятся сугробы, поэтому картинка и колёса не расходятся.
window.WALL=(()=>{
const W={in:0,k:0,hold:null,off:0,time:0,best:0,mand:0,st:0,col:-1};
const XF=-22.5,R0=4,SA=2248,B=2306,C=2404,D=2472,G0=2226,G1=2492,XL=6,XR=-34,DX=.5,NX=Math.round((XL-XR)/DX)+1,NZ=G1-G0+1,ZI=2242,ZO=2472,BZ0=2254,BZ1=2459,YB=1.2,FH=2.8,YT=YB+3+FH*9,LIFT=1.9,PI2=Math.PI/2;
const sm5=t=>{t=clamp(t,0,1);return t*t*t*(t*(6*t-15)+10)};
const pP=new Float32Array(NX*NZ*3),pT=new Float32Array(NX*NZ*3),pL=new Float32Array(NX*NZ*3),pN=new Float32Array(NX*NZ*3),pA=new Float32Array(NX*NZ);
// насколько поднялся сугроб: 0 дорога, 1 стена
const kz=s=>s<(B+C)/2?sm5((s-SA)/(B-SA)):sm5((D-10-s)/(D-10-C)),xg=s=>lerp(cx(s)+10,XF+R0,s<(B+C)/2?sm5((s-SA-4)/(B-SA+2)):sm5((D-14-s)/(D-8-C)));
function grid(){const v=(o,k,x,y,z)=>{o[k]=x;o[k+1]=y;o[k+2]=z};
  for(let i=0;i<NZ;i++){const s=G0+i,ph=kz(s)*PI2,x0=xg(s),y0=prof(s);let x=x0,y=y0,a=0;
    for(let j=0;j<NX;j++){const X=XL-j*DX,k=i*NX+j;if(X>=0){v(pP,k*3,x0+X,y0,s);pA[k]=0;continue}
      // дуга до уклона, прямой откос, у самого дома вторая дуга в стену
      for(let q=0;q<5;q++){const l=DX/5,room=x-XF;if(a<ph)a=Math.min(ph,a+l/R0);if(room<=3*(1-Math.sin(a))+.001)a=Math.min(PI2,a+l/3*1.15);x=Math.max(XF,x-Math.cos(a)*l);y+=Math.sin(a)*l}
      v(pP,k*3,x,y,s);pA[k]=a}}
  const t=new V3(),l=new V3(),n=new V3(),g=(i,j,o)=>o.fromArray(pP,(clamp(i,0,NZ-1)*NX+clamp(j,0,NX-1))*3),a=new V3(),b=new V3();
  for(let i=0;i<NZ;i++)for(let j=0;j<NX;j++){g(i+1,j,a);g(i-1,j,b);t.subVectors(a,b).normalize();g(i,j-1,a);g(i,j+1,b);l.subVectors(a,b).normalize();n.crossVectors(t,l).normalize();l.crossVectors(n,t).normalize();const k=(i*NX+j)*3;t.toArray(pT,k);l.toArray(pL,k);n.toArray(pN,k)}}
// кадр поверхности в точке
const fr=()=>({P:new V3(),T:new V3(),L:new V3(),N:new V3(),q:new THREE.Quaternion(),a:0}),M4=new THREE.Matrix4();
function frame(X,s,o){const f=clamp(s-G0,0,NZ-1.001),e=clamp((XL-X)/DX,0,NX-1.001),i=f|0,j=e|0,u=f-i,w=e-j,k=i*NX+j,a=(1-u)*(1-w),b=(1-u)*w,c=u*(1-w),d=u*w,m=(A,v)=>v.set(...[0,1,2].map(q=>A[k*3+q]*a+A[k*3+3+q]*b+A[(k+NX)*3+q]*c+A[(k+NX)*3+3+q]*d));
  m(pP,o.P);m(pT,o.T).normalize();m(pN,o.N);o.N.addScaledVector(o.T,-o.N.dot(o.T)).normalize();o.L.crossVectors(o.N,o.T);o.a=pA[k]*a+pA[k+1]*b+pA[k+NX]*c+pA[k+NX+1]*d;
  const ds=s-(G0+f);if(ds)o.P.addScaledVector(o.T,ds);const dx=X-(XL-e*DX);if(dx)o.P.addScaledVector(o.L,dx);o.q.setFromRotationMatrix(M4.makeBasis(o.L,o.N,o.T));return o}
// высота снега над гладкой поверхностью: у краёв это обычная земля, дальше укатанный снег, на стене швы плит
const lift=(X,s)=>s>ZO?0:LIFT*Math.pow(sst(2434,2471,s),1.25)*(1-sst(-4,-.5,X));
function hv(X,s){const f=clamp(s-G0,0,NZ-1.001)|0,j=clamp((XL-X)/DX,0,NX-1)|0,a=pA[f*NX+j],k=(s>ZO?0:sst(ZI,ZI+9,s))*(1-sst(-2,-.4,X));let g=0;
  if(k<1){const v=W.v;W.v=0;W.nd=1;g=height(xg(s)+X,s)-prof(s);W.nd=0;W.v=v}if(k<=0)return g;const w=sst(1.2,1.5,a),z=(s-BZ0)%3.2,sn=.05+noise(s*.35,X*.4)*.05+noise(s*1.1,X*1.2)*.018,pl=-.014*Math.exp(-Math.pow((z<1.6?z:z-3.2)/.10,2));
  return lerp(g,lerp(sn,pl,w)+lift(X,s),k)}
W.h=(x,z)=>hv(x,z);
// обычный мир видит сугробы и провал как рельеф
const TMP=new V3();function row(x,s){const i=clamp(Math.round(s-G0),0,NZ-1)*NX,x0=pP[(i)*3];let lo=0,hi=NX-1;while(hi-lo>1){const m=lo+hi>>1;if(pP[(i+m)*3]>x)lo=m;else hi=m}return i+lo}
W.add=(x,z)=>{if(!DEMO.on||z<ZI||z>ZO)return 0;const g=xg(z)-x;if(g>.4){if(W.nd)return 0;const k=row(x,z),y=pP[k*3+1],b=base(z,x-cx(z));if(pA[k]>1.35)return Math.min(6,y-b);return Math.max(0,y-b+.05*sst(ZI,ZI+9,z)+lift(-g,z))}return W.col>-1?-pit(x,z)*drop(z):0};

// ================= ПРОВАЛ
const PD=4.4;function pit(x,z){const u=x-cx(z),a=Math.abs(u)+.7*noise(z*.45,u>0?3:9);if(a>8.4||z<2262||z>2456)return 0;return PD*(1-sst(6.0,8.0,a))*sst(2262,2278,z)*(1-sst(2426,2455,z))*(.88+.12*noise(z*.3,u*.5))}
const drop=z=>sst(0,1,(W.col*150-(z-2262))/38);let holes=[];
function buildPit(){for(const c of chunks){if(c.s0+CH<2262||c.s0>2456)continue;const g=c.mesh.geometry,P=g.attributes.position.array,l=[];for(let i=0;i<P.length/3;i++){const x=P[i*3],z=P[i*3+2],d=pit(x,z);if(d<.02)continue;const e=.4,dx=(pit(x+e,z)-pit(x-e,z))/(2*e),dz=(pit(x,z+e)-pit(x,z-e))/(2*e),n=1/Math.hypot(dx,1,dz);l.push([i,P[i*3+1],d,dx*n,n,dz*n])}
    holes.push({c,l,P0:P.slice(),N0:g.attributes.normal.array.slice(),H0:g.attributes.hol.array.slice(),k:-1})}}
function putPit(){for(const h of holes){const z=h.c.s0+CH/2,a=drop(z-CH/2),b=drop(z+CH/2),k=W.col<0?0:a+b;if(k===h.k)continue;h.k=k;const g=h.c.mesh.geometry,P=g.attributes.position.array,N=g.attributes.normal.array,H=g.attributes.hol.array;
    for(const[i,y,d,nx,ny,nz]of h.l){const q=W.col<0?0:drop(P[i*3+2]);P[i*3+1]=y-d*q;H[i]=lerp(h.H0[i],1,q*sst(.1,.9,d));N[i*3]=lerp(h.N0[i*3],nx,q);N[i*3+1]=lerp(h.N0[i*3+1],ny,q);N[i*3+2]=lerp(h.N0[i*3+2],nz,q)}
    g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=g.attributes.hol.needsUpdate=true}}

// ================= ДОМ
const UF={uZ:{value:new THREE.Vector4(BZ0,YB,0,0)},uW:{value:new THREE.Vector4(-1e5,0,0,0)},uH:{value:[0,1,2].map(()=>new THREE.Vector4(0,0,-9,0))},uC:{value:new V3()},tK:{value:null},cabM:U.cabM,uT:U.t};
// тень под машиной: одна и та же вставка для снега и стены
const UND='{vec3 l=(cabM*vec4(fW,1.)).xyz;float s=(1.-smoothstep(.55,1.25,abs(l.x)))*(1.-smoothstep(1.35,2.3,abs(l.z)))*(1.-smoothstep(-.2,.2,l.y))*smoothstep(-2.6,-.75,l.y);diffuseColor.rgb*=1.-.72*s;}';
// материалы фасада и снега, украшения: wall_vid.js
let sc,GH,GR,trk,trkD;const all=[];
const add=(g,m,p,o={})=>{const q=new THREE.Mesh(g,m);q.castShadow=!!o.sh;q.receiveShadow=true;q.frustumCulled=false;if(o.ord)q.renderOrder=o.ord;p.add(q);return q};
const box=(w,h,d,x,y,z)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z);
const F0=fr(),F1=fr(),F2=fr();
// докуда вверх лежит снег: сначала во всю ширину, потом сходит на полосу под стеной
const contact=s=>{let j=0;const i=clamp(Math.round(s-G0),0,NZ-1)*NX;while(j<NX-1&&pP[(i+j)*3]>XF+.02)j++;return-(XL-j*DX)};
const top=s=>{const m=s<2360?s:4720-s,c=contact(s)+.4,w=lerp(21,c,sst(2247,2262,m));return lerp(w,R0*PI2-.6+1.1*noise(s*.33,4)+.5*noise(s*1.3,9),sst(2306,2318,m))};
function build(scene){sc=scene;grid();clear();buildPit();GH=new THREE.Group();GR=new THREE.Group();GH.visible=GR.visible=false;sc.add(GH,GR);
  // стена
  {trkD=new Uint8Array(128*4);trk=new THREE.DataTexture(trkD,128,1,THREE.RGBAFormat);trk.magFilter=THREE.LinearFilter;trk.minFilter=THREE.LinearFilter;trk.needsUpdate=true;UF.tK.value=trk;
    const L=BZ1-BZ0,H=YT-YB+1;add(new THREE.PlaneGeometry(L,H).rotateY(PI2).translate(XF,YB+H/2,(BZ0+BZ1)/2),WALLV.facade(UF,UND,B),GH,{sh:1})}
  const E_={frame,hv,top,xg,fr,pit,UND,GH,GR,XF,YB,YT,FH,BZ0,BZ1,ZI,ZO,ice:std({color:0xffffff,vertexColors:true,roughness:.34,snow:0,emissive:0x3a6a90,emissiveIntensity:.22})};W.E=E_;WALLV.house(E_);WALLV.snow(E_);
  things();
  // дом твёрдый и для обычной езды
  for(let x=XF-1;x>XF-13;x-=2)for(const z of[BZ0+.8,BZ1-.8])solids.push({x,z,r:1.2,k:'wall',ny:1});for(let z=BZ0;z<BZ1;z+=2.2)solids.push({x:XF-11.4,z,r:1.3,k:'wall',ny:1});prime=2}
let prime=0;
// убрать с пятна дома деревья, траву, столбы и нити гирлянд
function clear(){const bad=(x,z)=>z>2238&&z<2480&&x<cx(z)-5.8&&x>XF-15||z>=2480&&z<2570&&x<cx(z)-6.2&&x>cx(z)-(z<2530?24:15),M=new THREE.Matrix4(),O=new THREE.Matrix4().makeScale(0,0,0);
  for(const c of chunks){if(c.s0+CH<2236||c.s0>2570)continue;for(const m of c.inst||[]){let ch=0;for(let i=0;i<m.count;i++){m.getMatrixAt(i,M);if(bad(M.elements[12],M.elements[14])){m.setMatrixAt(i,O);ch=1}}if(ch)m.instanceMatrix.needsUpdate=true}
    for(const o of(c.props||[]).slice())if(o.position&&bad(o.position.x,o.position.z)&&o.position.z>1){o.parent&&o.parent.remove(o);c.props.splice(c.props.indexOf(o),1)}}
  let n=0;const post=t=>t.k==='post'&&t.ny&&t.z>2262&&t.z<2470;for(const t of solids)if(!bad(t.x,t.z)&&!(post(t)&&t.x<cx(t.z)))solids[n++]=t;solids.length=n;
  const cut=(x,z)=>z>2262&&z<2476&&x<cx(z)+8.6||z>2222&&z<2518&&x<cx(z)-8.4;
  scene.traverse(o=>{const g=o.geometry;if(o.isPoints&&o.material.uniforms===NY.GU||o.isLineSegments&&o.parent&&o.material.isLineBasicMaterial){const p=g.attributes.position,a=p.array;for(let i=0;i<p.count;i++)if(cut(a[i*3],a[i*3+2])&&a[i*3+2]>0)a[i*3+1]=-900;p.needsUpdate=true}
    else if(o.isInstancedMesh&&o.material&&!o.lod){let ch=0;for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);const x=M.elements[12],z=M.elements[14];if(z>2262&&z<2476&&x<cx(z)-8&&x>cx(z)-9.6&&M.elements[5]>.9){o.setMatrixAt(i,O);ch=1}}if(ch)o.instanceMatrix.needsUpdate=true}});
  for(const l of LAMPS)if(l.ny&&l.z>2262&&l.z<2476&&Math.abs(l.x-cx(l.z))<1){l.x=XF+7;l.y=YB+20;l.c=[1,.70,.42];l.i=3.4}}

// ================= ЧТО ВИСИТ НА ДОМЕ
const OB=[],DB=[];let balc,cano,dish,icy,mand,gift,wash=[],bowl,rag,ragT=0,deb,debI=0,fly=[];
const MX=new THREE.Matrix4(),QX=new THREE.Quaternion(),EX=new THREE.Euler(),SX=new V3(),PX=new V3(),CL=new THREE.Color(),ZERO=new THREE.Matrix4().makeScale(0,0,0);
const setM=(m,i,x,y,z,k=1,rx=0,ry=0,rz=0)=>{MX.compose(PX.set(x,y,z),QX.setFromEuler(EX.set(rx,ry,rz)),SX.setScalar(k));m.setMatrixAt(i,MX);m.instanceMatrix.needsUpdate=true};
const fy=f=>YB+3+FH*f,bz=b=>BZ0+3.2*b+1.6;// f — этаж с нуля, b — окно
// ворота: где стоят балконы (окно, этажи). Между ними свободно не меньше трёх этажей
const GATE=[[21,[0,1,6,7,8]],[22,[1,7]],[29,[3,4,5,8]],[30,[4]],[37,[0,1,2,7,8]],[38,[2,7]],[45,[4,5,6]],[46,[0,5]]],DISH=[[25,3.3],[26,6.2],[33,1.4],[34,6.6],[41,4.3],[42,1.6],[48,2.6],[49,6.4],[17,5.3],[18,2.2]],WASH=[[25,4.5],[33,5.2],[41,3.4],[49,4.4]],CANO=[20,28,36,44];
// дорожка мандаринов ведёт в свободные места
const PATH=[[2306,3],[2318,3.6],[2331,2.7],[2344,1.6],[2352,1.7],[2371,3.7],[2383,3.5],[2398,2.0],[2410,2.6]],pathY=z=>{let i=0;while(i<PATH.length-2&&PATH[i+1][0]<z)i++;return lerp(PATH[i][1],PATH[i+1][1],sst(PATH[i][0],PATH[i+1][0],z))};
const inst=(g,m,n,p=GR)=>{const o=new THREE.InstancedMesh(g,m,n);o.frustumCulled=false;o.castShadow=true;o.receiveShadow=true;p.add(o);return o};
function things(){
  // балкон
  {let n=0;for(const[,f]of GATE)n+=f.length;balc=WALLV.rows(['bal0','bal1','bal2','bal3','bal4','bal5'],n,GR,[]);balc.instanceColor={array:[]};let i=0;for(const[b,f]of GATE)for(const q of f){balc.instanceColor.array.push(...[[.05,.13,.30],[.31,.05,.03],[.55,.53,.46],[.05,.20,.09],[.28,.26,.22],[.52,.34,.04]][i%6]);OB.push({t:'balc',i,z:bz(b),y:fy(q)+.25,hz:1.5,hy:.65});i++}}
  // козырьки подъездов: с них подбрасывает
  {cano=inst(WALLV.mod('kozyrek'),WALLV.mat(),CANO.length);CANO.forEach((b,i)=>OB.push({t:'cano',i,z:bz(b)+1.6,y:YB+4.7,hz:1.8,hy:.2}))}
  {dish=inst(WALLV.mod('tarelka'),WALLV.mat(),DISH.length);DISH.forEach(([b,f],i)=>OB.push({t:'dish',i,z:bz(b)+1.6,y:fy(f),hz:.45,hy:.45}))}
  // сосульки гроздьями под подоконниками
  {icy=WALLV.rows(['sos0','sos1'],70,GR,[],W.E.ice);let i=0;for(let b=16;b<50&&i<70;b++)for(const f of[(b*5)%9,(b*5+4)%9]){if(GATE.some(g=>g[0]===b)||b%8===4||i>=70)continue;OB.push({t:'icy',i,z:bz(b),y:fy(f)+.42,hz:.8,hy:.35});i++}for(;i<70;i++)icy.setMatrixAt(i,ZERO)}
  // мандарины в рост колеса и подарок
  {const z=[];for(let s=2309;s<2408;s+=3.3){if(((s-2309)/3.3|0)%6===5)continue;z.push(s)}mand=inst(WALLV.mand(),std({vertexColors:true,roughness:.42,snow:0,emissive:0xff3a00,emissiveIntensity:.20}),z.length);z.forEach((s,i)=>OB.push({t:'mand',i,z:s,y:fy(pathY(s))+.6,hz:.5,hy:.75}))}
  {gift=NYP.gift(0);gift.scale.setScalar(1.9);GR.add(gift);OB.push({t:'gift',z:bz(37)+.3,y:fy(5.6),hz:.7,hy:.8})}
  // верёвки с бельём
  {const t=canvasTex(1024,256,(c)=>{const T=256;const S=[()=>{c.fillStyle='#e8e6dc';c.beginPath();c.moveTo(60,10);c.lineTo(196,10);c.lineTo(250,70);c.lineTo(214,98);c.lineTo(194,78);c.lineTo(194,246);c.lineTo(62,246);c.lineTo(62,78);c.lineTo(42,98);c.lineTo(6,70);c.fill();c.fillStyle='#3a6fb5';for(let i=0;i<6;i++)c.fillRect(62,60+i*32,132,13)},()=>{c.fillStyle='#d23b34';c.beginPath();c.moveTo(56,8);c.lineTo(200,8);c.lineTo(214,250);c.lineTo(150,250);c.lineTo(128,92);c.lineTo(106,250);c.lineTo(42,250);c.fill();c.fillStyle='#fff';c.fillRect(56,8,144,16)},()=>{c.fillStyle='#f2efe6';c.fillRect(14,8,228,236);c.fillStyle='#d5555a';for(let i=0;i<5;i++)for(let j=0;j<5;j++){c.beginPath();c.arc(40+i*44,34+j*46,11,0,7);c.fill()}},()=>{for(const x of[22,140]){c.fillStyle='#3a8f55';c.beginPath();c.moveTo(x+18,8);c.lineTo(x+72,8);c.lineTo(x+72,150);c.lineTo(x+100,200);c.lineTo(x+66,236);c.lineTo(x+18,176);c.fill();c.fillStyle='#fff';c.fillRect(x+18,8,54,18);c.fillRect(x+18,52,54,12)}}];S.forEach((f,i)=>{c.save();c.translate(i*T,0);f();c.restore()})});
   const m=std({map:t,alphaTest:.5,side:THREE.DoubleSide,roughness:.9,snow:0,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.05});m.onBeforeCompile=s=>{s.uniforms.uT=U.t;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{float d=1.-fract(uv.y);transformed.x+=d*d*.22*sin(uT*3.+position.z*2.)+d*.10;transformed.z+=d*d*.10*sin(uT*2.3+position.z);}')};m.customProgramCacheKey=()=>'wallW';W.cloth=m;
   const tile=(i,w,h)=>{const g=new THREE.PlaneGeometry(w,h,2,5),u=g.attributes.uv;for(let k=0;k<u.count;k++){u.setX(k,(i+.02+u.getX(k)*.96)/4);u.setY(k,.002+u.getY(k)*.996)}return g.translate(0,-h/2,0).rotateY(PI2)};W.tile=tile;
   WASH.forEach(([b,f],i)=>{const g=[];for(let k=0;k<6;k++)g.push(tile((k*3+i)%4,1.05,1.15).translate(.95,-.02,(k-2.5)*1.15));const o=new THREE.Group();const c=new THREE.Mesh(merge(g),m);c.castShadow=true;c.frustumCulled=false;const r=new THREE.Mesh(merge([box(.03,.03,7.4,.95,0,0),box(1,.05,.05,.5,0,3.7),box(1,.05,.05,.5,0,-3.7)]),std({color:0x2b2d30,roughness:.8}));r.frustumCulled=false;o.add(c,r);o.position.set(XF,fy(f)+.7,bz(b));GR.add(o);wash.push({o,c});OB.push({t:'wash',i,z:bz(b),y:fy(f)+.1,hz:3.4,hy:.75})});
   for(let i=0;i<6;i++){const q=new THREE.Mesh(tile(i%4,1.0,1.1),m);q.visible=false;q.frustumCulled=false;GR.add(q);fly.push({m:q,t:0,v:new V3(),w:new V3()})}
   rag=new THREE.Mesh(new THREE.PlaneGeometry(1.1,1.3,2,5),m);{const u=rag.geometry.attributes.uv;for(let k=0;k<u.count;k++)u.setX(k,(1+.02+u.getX(k)*.96)/4)}rag.geometry.translate(0,-.65,0).rotateX(PI2*.93);rag.position.set(.05,1.13,.35);rag.visible=false}
  // тазик оливье
  {const pr=[];for(let i=0;i<=8;i++){const a=i/8*PI2;pr.push(new THREE.Vector2(.02+Math.sin(a)*.46,.30-Math.cos(a)*.30))}const g=new THREE.Group(),b=new THREE.Mesh(new THREE.LatheGeometry(pr,18),std({color:0xe9edf0,roughness:.3,side:THREE.DoubleSide,snow:0,emissive:0x8899aa,emissiveIntensity:.25})),t=canvasTex(128,128,(c)=>{c.fillStyle='#e9e2b0';c.fillRect(0,0,128,128);for(let i=0;i<150;i++){c.fillStyle=['#6fae3f','#e8743b','#f3b6a6','#fbf6dc'][i%4];c.fillRect((i*47)%124,(i*83)%124,9,8)}}),f=new THREE.Mesh(new THREE.SphereGeometry(.44,16,8,0,6.2832,0,1.2).scale(1,.5,1).translate(0,.22,0),std({map:t,roughness:.7,snow:0,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.2}));g.add(b,f);g.visible=false;g.scale.setScalar(1.35);GR.add(g);bowl={g,on:0,t:0,v:0}}
  // обломки: одна сетка на всё
  deb=inst(WALLV.mod('oskol'),std({color:0xffffff,roughness:.9,snow:0}),56);for(let i=0;i<56;i++){DB.push({t:0,p:new V3(),v:new V3(),r:new V3(),w:new V3(),s:new V3()});deb.setMatrixAt(i,ZERO);deb.setColorAt(i,CL.setRGB(.4,.4,.4))}
  // глыбы асфальта в провале и лампочки по кромке сугроба
  slab=inst(WALLV.mod('plita'),std({vertexColors:true,roughness:.9}),107);for(let i=0;i<107;i++)slab.setColorAt(i,CL.setScalar(i<96?1.1:3.2));SL.length=0;for(let i=0;i<96;i++){const h=(k)=>hash(i*7+k,k*13+5),s=2268+h(1)*176,e=i%3?1:-1,u=i<40?e*(5.4+h(2)*2.2):(h(2)*2-1)*4.8;SL.push({s,x:cx(s)+u,rx:(h(3)-.5)*(i<40?.9:.55),ry:h(4)*3,rz:(h(5)-.5)*(i<40?1.1:.6)-(i<40?e*.4:0),w:1.6+h(6)*(i<40?2.2:3.4),d:1.8+h(7)*3.2,k:h(8)})}
  for(let i=0;i<11;i++){const h=(k)=>hash(i*5+k,k*11+2),s=2271+h(1)*9+(i%7)*1.6+(i>6?8:0);SL.push({s,x:cx(s)+7.6-i%7*1.15-(i>6?1.5:0),rx:-1.0-h(2)*.45,ry:(h(3)-.5)*.7,rz:(h(4)-.5)*.5,w:1.7+h(5)*1.4,d:4.4+h(6)*3.4,k:h(7),up:.6+h(8)*.9})}
  paw()}
let slab;const SL=[];
function putSlabs(){SL.forEach((o,i)=>{const q=W.col<0?0:drop(o.s);if(q<=0){slab.setMatrixAt(i,ZERO);return}const g=base(o.s,o.x-cx(o.s))-(o.up?0:pit(o.x,o.s)*q);MX.compose(PX.set(o.x,g+.35*o.k-.1+(o.up||0)*q,o.s),QX.setFromEuler(EX.set(o.rx*q,o.ry,o.rz*q)),SX.set(o.w,.34,o.d));slab.setMatrixAt(i,MX)});slab.instanceMatrix.needsUpdate=true}
function chunk_(x,y,z,s,col,v,up=3){const d=DB[debI=(debI+1)%DB.length];d.t=2.6;d.p.set(x,y,z);d.v.set((RND()*.8+.35)*v,up*(RND()-.3),car.v.z*.55+(RND()-.5)*v);d.r.set(RND()*6,RND()*6,RND()*6);d.w.set((RND()-.5)*14,(RND()-.5)*14,(RND()-.5)*14);d.s.set(s*(.10+RND()*.25),s*(.25+RND()*.4),s*(.3+RND()*.6));deb.setColorAt(debI,CL.setRGB(...col));if(deb.instanceColor)deb.instanceColor.needsUpdate=true}
function stepDeb(dt){let n=0;DB.forEach((d,i)=>{if(d.t<=0)return;n=1;d.t-=dt;d.v.y-=9.8*dt;d.p.addScaledVector(d.v,dt);if(d.p.y<YB){d.p.y=YB;d.v.multiplyScalar(.5);d.v.y=Math.abs(d.v.y)*.3;d.w.multiplyScalar(.6)}d.r.addScaledVector(d.w,dt);if(d.t<=0){deb.setMatrixAt(i,ZERO);return}MX.compose(d.p,QX.setFromEuler(EX.set(d.r.x,d.r.y,d.r.z)),SX.copy(d.s).multiplyScalar(clamp((d.p.distanceTo(cam.position)-1.5)/6,.05,1)));deb.setMatrixAt(i,MX)});if(n)deb.instanceMatrix.needsUpdate=true;
  for(const f of fly){if(f.t<=0)continue;f.t-=dt;f.v.y-=2.2*dt;f.v.multiplyScalar(Math.exp(-dt*.7));f.m.position.addScaledVector(f.v,dt);f.m.rotation.x+=f.w.x*dt;f.m.rotation.y+=f.w.y*dt;f.m.rotation.z+=f.w.z*dt;/* у самой камеры съёживается: не закрывает Кочку */f.m.scale.setScalar(clamp((f.m.position.distanceTo(cam.position)-3)/5,.02,1));if(f.t<=0)f.m.visible=false}
  if(ragT>0){ragT-=dt;rag.rotation.x=.10*Math.sin(U.t.value*19)+.04;if(ragT<=0){rag.visible=false;const f=fly[0];f.t=2.5;f.m.visible=true;f.m.position.copy(car.pos).add(PX.set(.4,.8,-1));f.v.set(3,3,car.v.z*.4);f.w.set(4,3,2)}}}
function put(o){const a=o.off;if(o.t==='balc')a?balc.setMatrixAt(o.i,ZERO):setM(balc,o.i,XF,o.y-.25,o.z);else if(o.t==='cano')setM(cano,o.i,XF,o.y,o.z);else if(o.t==='dish')a?dish.setMatrixAt(o.i,ZERO):setM(dish,o.i,XF,o.y,o.z,1,0,-.5,.3);else if(o.t==='icy')a?icy.setMatrixAt(o.i,ZERO):setM(icy,o.i,XF,o.y,o.z,1.15);else if(o.t==='mand')a?mand.setMatrixAt(o.i,ZERO):setM(mand,o.i,XF+.62,o.y,o.z,6.5);else if(o.t==='wash')wash[o.i].c.visible=!a;else if(o.t==='gift'){gift.visible=!a;gift.position.set(XF+.5,o.y,o.z)}
  if(a)for(const m of[balc,dish,icy,mand])m.instanceMatrix.needsUpdate=true}

// ================= ЛАПА СТАРОГО ГОДА
let hand,arm_,PW={st:0,t:0,z:0,y:0,n:0};
function paw(){const sk=std({color:0x55667c,roughness:.6,snow:.25});sk.onBeforeCompile=s=>{s.uniforms.uC=UF.uC;s.vertexShader='varying vec3 fP;varying vec3 wQ;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfP=(modelMatrix*vec4(position,1.)).xyz-(modelMatrix*vec4(0.,0.,0.,1.)).xyz;wQ=(modelMatrix*vec4(position,1.)).xyz;');
   s.fragmentShader='varying vec3 fP;varying vec3 wQ;uniform vec3 uC;\n'+GL+s.fragmentShader.replace('#include <color_fragment>',`{/* просвет к машине: рука не закрывает Кочку */vec3 e_=uC-cameraPosition,w_=wQ-cameraPosition;float D_=length(e_);e_/=D_;float t_=dot(w_,e_),r_=length(w_-e_*t_),k_=max(smoothstep(2.6,1.5,r_*D_/max(t_,.5))*step(t_,D_+.4),smoothstep(5.5,3.,length(w_)));if(k_>fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))))-.002+step(k_,.001))discard;}
   {vec3 g=fP*1.5;vec2 p=vec2(g.z+g.x*.6,g.y+g.x*.5),c=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 e=vec2(float(x),float(y)),o=vec2(h2(c+e),h2(c+e+17.));float d=length(e+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}float w=smoothstep(.02,.22,b-a);diffuseColor.rgb*=mix(.06,1.,w)*(.55+.8*h2(c));diffuseColor.rgb+=vec3(.05,.08,.13)*smoothstep(.45,.05,a)*w;}`)};sk.customProgramCacheKey=()=>'wallP';const cl=std({color:0xd9d2be,roughness:.4,snow:0,emissive:0x554a38,emissiveIntensity:.25}),A=[],C=[];A.push(new THREE.SphereGeometry(1.5,16,12).scale(1.05,.62,1.15),new THREE.SphereGeometry(1.15,14,10).scale(1,.8,1).translate(0,.55,-1.0));
  // четыре пальца: две фаланги и коготь, ладонь смотрит вниз (-y)
  for(let i=0;i<4;i++){const a=i===3?1.9:(i-1)*.46,s=Math.sin(a),c=Math.cos(a),L=i===3?.75:1,seg=(r0,r1,p,q)=>{const d=new V3().subVectors(q,p),g=new THREE.CylinderGeometry(r1,r0,d.length(),9).translate(0,d.length()/2,0);g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),d.clone().normalize())));return g.translate(p.x,p.y,p.z)},p0=new V3(s*.9,.05,c*.9),p1=new V3(s*(1+1.5*L),.75,c*(1+1.5*L)),p2=new V3(s*(1+2.5*L),-.15,c*(1+2.5*L)),p3=new V3(s*(1+2.95*L),-1.45,c*(1+2.95*L));A.push(seg(.62,.5,p0,p1),seg(.5,.38,p1,p2),new THREE.SphereGeometry(.56,9,7).translate(p1.x,p1.y,p1.z),new THREE.SphereGeometry(.42,9,7).translate(p2.x,p2.y,p2.z));C.push(seg(.34,.03,p2,p3))}
  hand=new THREE.Group();hand.add(new THREE.Mesh(merge(A),sk),new THREE.Mesh(merge(C),cl));arm_=new THREE.Group();
  // рука: плечо толще, у запястья тоньше, по верху шипы
  const g=[new THREE.CylinderGeometry(.9,1,1,14,6).translate(0,.5,0).rotateX(PI2)];const u=new THREE.Mesh(merge(g),sk);arm_.add(u);arm_.b=new THREE.Mesh(u.geometry,sk);arm_.a=u;arm_.add(arm_.b);const j=new THREE.Mesh(new THREE.SphereGeometry(1,14,10),sk),j2=new THREE.Mesh(j.geometry,sk);arm_.j=j;arm_.w=j2;arm_.add(j,j2);if(DINO.paw)DINO.paw(hand,arm_,UF.uC);for(const o of[hand,arm_]){o.visible=false;o.traverse(m=>{m.frustumCulled=false;m.castShadow=true});GR.add(o)}}
const v1=new V3(),v2=new V3(),v3=new V3(),v4=new V3();
const limb=(m,a,b,r0,r1)=>{m.position.copy(a);m.lookAt(b);m.scale.set(r0,r0,Math.max(.1,a.distanceTo(b)))};
const tone=(...a)=>DEMO._.tone(...a),jolt=k=>{if(!calm)shake=Math.min(.24,shake+k)};
// настоящая правая рука в мире: плечо, локоть, запястье, кисть. Отсюда вытянутая рука начинает удар и сюда возвращается, поэтому подмены не видно. FA куда смотрит предплечье в осях кости (как в DINO.paw)
const RL={S:new V3(),E:new V3(),W:new V3(),H:new V3(),q:new THREE.Quaternion(),un:1},FA=new V3(.07,-.30,.50).normalize(),QF=(()=>{const S=new V3().crossVectors(FA,new V3(0,1,0)).normalize(),U=new V3().crossVectors(S,FA).normalize();return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3().crossVectors(U,FA),U,FA))})();
function real(z,B){B.armR.scale.setScalar(1);B.handR.updateWorldMatrix(true,false);B.armR.getWorldPosition(RL.S);B.handR.getWorldPosition(RL.E);B.handR.getWorldQuaternion(RL.q);const m=B.handR.matrixWorld.elements;RL.un=Math.hypot(m[0],m[1],m[2]);RL.W.copy(FA).applyQuaternion(RL.q);RL.H.copy(RL.E).addScaledVector(RL.W,.62*RL.un);RL.W.multiplyScalar(.50*RL.un).add(RL.E);RL.q.multiply(QF)}
// удар: красное кольцо чуть ниже машины, туда же лапа. Сполз, попало; удержал, она осталась позади
const WARN=1.3;function swipe(){const i=PW.n%3;PW.n++;PW.i=i;PW.st=1;PW.t=PW.T=0;PW.hit=0;const v=Math.max(9,car.speed);PW.z=car.pos.z+v*WARN-1;PW.y=clamp(car.pos.y-5.2+(RND()-.5)*.8,YB+2.6,YT-6);UF.uH.value[i].set(PW.z,PW.y,-1,1);tone(90,46,1.1,.20,300,'sine',6)}
function stepPaw(dt){UF.uC.value.copy(car.pos);for(const h of UF.uH.value)if(h.w>0&&h.z>=0)h.z+=dt;const p=PW,on=p.st>0;hand.visible=arm_.visible=on;if(!on){ruka();return}p.t+=dt;p.T+=dt;const h=UF.uH.value[p.i],z=DEMO._.zil,B=z.userData.bones;
  if(p.st===1){const v=Math.max(6,car.speed),left=WARN-p.t;p.z+=clamp(car.pos.z+v*left-1-p.z,-dt*7,dt*9);h.set(p.z,p.y,-1+clamp(p.t/WARN,0,1)*.999,1);if(p.t>=WARN){p.st=2;p.t=0;h.z=.001;strike();h.y=PK.H.y;if(W.wall<=.6)h.w=0}}
  else if(p.st===2&&p.t>.55){p.st=3;p.t=0}else if(p.st===3&&p.t>.9){p.st=0}
  // весь удар по часам p.T: опустил лапу впереди и показал ладонь, отвёл, шлёпнул, прилип, снял и вернул. Тело ведёт плечо к дому, рука едет от настоящего плеча
  const T=p.T=p.st===1?p.t:p.st===2?WARN+p.t:p.st===3?WARN+.55+p.t:9,lv_=z.visible&&B.armR;korpus(B,T,lv_);v1.set(XF+17,YB+43,car.pos.z);if(lv_){real(z,B);v1.copy(RL.S)}else{RL.un=22.9;RL.S.copy(v1);RL.E.set(XF+22,YB+34,car.pos.z+12);RL.W.set(XF+21,YB+30,car.pos.z+20);RL.H.set(XF+21,YB+29,car.pos.z+23);RL.q.identity()}v1.x=Math.max(v1.x,XF+7);
  const c=car.pos,up=sm5(T/UP_),ck=sst(UP_,CK_,T),tr=sst(UP_-.1,CK_,T)*.16*Math.sin(T*47),ta=clamp((T-CK_)/(WARN-CK_),0,1),f=Math.pow(ta,1.9),bs=clamp((T-WARN-.30)/1.13,0,1),back=p.st===1?0:(1-Math.pow(1-bs,2.2))*sst(-.01,.13,bs),q=p.st===1?up:1-back,H=PK.H,fp=PK.f,bx=Math.max(XF,c.x-.8);
  // r: на сколько ладонь ниже машины по поверхности; наклон пальцев назад такой, чтобы кончики не доставали до колёс
  if(p.st===1){const y=Math.max(YB+2.4,p.y-2.45),r=lerp(8.3,c.y-y,sst(1.2,1.5,F0.a));p.X=(W.in?W.pv.x:c.x-xg(c.z))+r;p.a=Math.acos(clamp((r-1.3)/6,.35,.98))}frame(p.X,p.z,fp);H.copy(fp.P).addScaledVector(fp.N,.8-(p.st===2?.30*Math.exp(-p.t*16):0));
  const U_=PK.U.set(bx+9.6+2.4*ck+tr,Math.max(YB+5.5,c.y-2)+1.2*ck,c.z+18+1.5*ck-tr);
  if(p.st===1){if(T<CK_)bz_(hand.position,RL.H,PK.C.set(XF+24,c.y+4,c.z+31),U_,up);else{/* вдоль стены доезжает раньше, к стене последним */const e=sst(0,.8,ta),D=PK.C.subVectors(H,U_),n=D.dot(fp.N);hand.position.copy(U_).addScaledVector(D,e).addScaledVector(fp.N,n*(Math.pow(ta,4)-e)).addScaledVector(fp.L,lerp(3.4,1.6,W.wall)*sst(0,.6,ta)*(1-sst(.8,1,ta)))}}else bz_(hand.position,H,PK.C.set(bx+21,H.y,c.z+2),RL.H,back);
  // ладонь смотрит туда, куда ударит, когти вверх; к стене ложится плашмя
  kist(PK.qu,v4.subVectors(U_,H).normalize(),PX.set(-.28,.94,.12));kist(PK.qh,fp.N,PX.copy(fp.L).multiplyScalar(-Math.cos(p.a)).addScaledVector(fp.T,-Math.sin(p.a)));const wk=p.st===1?sst(0,.92,T/UP_):sst(.05,1,back);if(p.st===1){if(T<=dt+1e-4)PK.lr.copy(RL.q),PK.lu.copy(RL.q);ryad(RL.q,PK.lr);ryad(PK.qu,PK.lu);povo(hand.quaternion.copy(RL.q),PK.qu,wk).slerp(PK.qh,sst(0,.8,ta))}else{if(!wk)PK.lr.copy(PK.qh);povo(hand.quaternion.copy(PK.qh),ryad(RL.q,PK.lr),wk)}
  const sz=RL.un/10,sc_=p.st===1?lerp(lerp(sz,1.9,up),1.35,sst(0,.8,ta)):lerp(1.35,sz,back),fl_=p.st===2?Math.exp(-p.t*13)*Math.cos(p.t*24):0;hand.scale.set(sc_*(1+.13*fl_),sc_*(1-.24*fl_),sc_*(1+.10*fl_));
  // запястье сидит в кисти, локоть держится снаружи: рука не ложится поперёк дороги
  v4.set(0,.06,-1.2*sc_).applyQuaternion(hand.quaternion).add(hand.position);{const x=XF+1.5;if(v4.x<x)v4.x=lerp(v4.x,x,sst(0,.5,q))}const el=TMP;{v3.subVectors(RL.E,RL.W);v2.set(11.5,-5,6);if(p.st===1)v2.lerp(PX.set(15,-1,5),f),v3.lerp(v2,up);else v3.lerp(PX.set(15,-1,5),q);el.copy(v4).add(v3);{const y=YB+2.3;if(el.y<y)el.y=lerp(el.y,y,sst(0,.12,q))}}
  const r_=(a,b)=>lerp(RL.un*a,b,q);limb(arm_.a,v1,el,r_(.175,2.9));limb(arm_.b,el,v4,r_(.114,1.5));arm_.j.position.copy(el);arm_.j.scale.setScalar(r_(.10,2.6));arm_.w.position.copy(v4);arm_.w.scale.setScalar(r_(.075,1.5));if(B.armR&&z.visible){B.armR.scale.setScalar(.02);p.sm=1}}
const UP_=.74,CK_=1.03,PK={f:fr(),U:new V3(),C:new V3(),H:new V3(),qu:new THREE.Quaternion(),qh:new THREE.Quaternion(),lr:new THREE.Quaternion(),lu:new THREE.Quaternion()},
// поворот кисти без перещёлка: slerp каждый кадр сам выбирает короткую дугу и на полпути перекидывал кисть на пол-оборота. Держим ту дугу, с которой начали
ryad=(q,l)=>{if(q.dot(l)<0)q.set(-q.x,-q.y,-q.z,-q.w);l.copy(q);return q},povo=(a,b,t)=>{const h=Math.acos(clamp(a.dot(b),-1,1)),s=Math.sin(h);if(t<=0||s<1e-3)return t>.5?a.copy(b):a;const i=Math.sin((1-t)*h)/s,j=Math.sin(t*h)/s;return a.set(a.x*i+b.x*j,a.y*i+b.y*j,a.z*i+b.z*j,a.w*i+b.w*j).normalize()},bz_=(o,a,b,c,t)=>{const u=1-t,i=u*u,j=2*u*t,k=t*t;return o.set(a.x*i+b.x*j+c.x*k,a.y*i+b.y*j+c.y*k,a.z*i+b.z*j+c.z*k)};
// кисть: by тыл, dz пальцы
const kX=new V3(),kZ=new V3(),kist=(o,by,dz)=>{kX.crossVectors(by,dz).normalize();kZ.crossVectors(kX,by);return o.setFromRotationMatrix(M4.makeBasis(kX,by,kZ))};
// тело: сперва чуть отшатнулся, потом присел и наклонился к дому, на ударе вложился плечом, проводил взглядом. Ложится поверх шага, который уже посчитан в этом кадре
function korpus(B,T,on){if(!on||!W.hold||!B.chest)return;const s=(a,b)=>sst(a,b,T),st=Math.pow(clamp((T-CK_+.07)/(WARN-CK_+.11),0,1),1.7),l=-.10*s(0,.20)*(1-s(.16,.44))+.66*s(.18,UP_)-.10*s(UP_,CK_)*(1-st)+.36*st+.07*Math.exp(-Math.pow((T-WARN-.09)/.06,2)),k=l*(1-s(WARN+.18,WARN+1.35)),tw=.24*s(.2,UP_)*(1-st)-.26*st*(1-s(WARN+.1,WARN+1.1));
  B.pelvis.rotation.z+=.30*k;B.pelvis.position.y-=.20*Math.max(0,k);B.pelvis.position.x-=.08*k;B.chest.rotation.z+=.50*k;B.chest.rotation.x+=.24*k;B.chest.rotation.y+=tw;B.neck1.rotation.z-=.22*k;B.neck1.rotation.y-=.22*k;B.head.rotation.y-=.40*k;B.head.rotation.x+=.22*k;B.jaw.rotation.x+=.34*st*(1-s(WARN+.15,WARN+.8));B.armL.rotation.z+=.55*k;B.armL.rotation.x-=.25*tw}
// его настоящая правая рука на время удара спрятана: модель одна на всю игру, поэтому возвращаем всегда, чем бы удар ни кончился
const ruka=W.ruka=all=>{if(!PW.sm&&!all)return;PW.sm=0;const z=DEMO._.zil,b=z&&z.userData.bones;if(b&&b.armR)b.armR.scale.setScalar(1)};
function strike(){const p=PW,d=car.pos.z-p.z;const sn=W.wall<=.6,q=PK.H,k0=sn?1.5:1;sfx('crash',.7)/* стекло уже внутри удара, второе поверх шипело */;tone(62,30,.6,.42,240,'sine');if(A&&!muted)A.thump(150,.4,.5);jolt(.16);
  for(let i=0;i<26;i++){const a=RND()*6.283,r=1+RND()*2.6;emit(sn?q.x+Math.sin(a)*r:XF+.4,sn?q.y+.4:p.y+Math.sin(a)*r,p.z+Math.cos(a)*r,3+RND()*9,Math.sin(a)*6+2,Math.cos(a)*6+car.v.z*.3,.50*k0,.48*k0,.46*k0,.8,.18+RND()*.5,1.2,5,.7)}for(let i=0;i<12;i++)chunk_(sn?q.x:XF+.6,(sn?q.y+1.5:p.y)+(RND()-.5)*3,p.z+(RND()-.5)*3,.5,sn?[.75,.8,.88]:[.20,.19,.18],8,5);if(window.VID&&VID.A&&W.wall>.6&&Math.abs(d)<14){const k=(calm?.4:1)*(1-Math.abs(d)/18);VID.A.hv+=.34*k;VID.A.pv+=.30*k;VID.A.rv+=.30*k;VID.A.cv+=.55*k}
  if(W.wall>.6&&d<2.2&&d>-4&&Math.abs(car.pos.y-p.y)<2.9){W.vv.z*=.80;W.vv.y+=2.4;W.vv.x-=2.4;damage(7);say('Пощекотал','Красное кольцо: держись выше',2.2)}
  else if(W.wall>.6)for(let i=0;i<8;i++)emit(car.pos.x+1,car.pos.y+(RND()-.5)*2,car.pos.z-2,2+RND()*4,(RND()-.5)*4,car.v.z*.8,.6,.6,.62,.5,.2+RND()*.2,.9,3,.6)}

// ================= ЕЗДА
W.pv=new V3();W.qv=new THREE.Quaternion();W.vv=new V3();W.wv=new V3();const lv=new V3(),lp=new V3(),qi=new THREE.Quaternion(),NONE=[];let camIn=0,roll=0;
function enter(){const c=car,z=c.pos.z;if(!DEMO.on||z<ZI||z>ZO-.5||HELP.fly>0||dead&&c.speed<1)return false;const X=c.pos.x-xg(z);if(X>.2||X<-top(z)-3)return false;frame(X,z,F0);let k=X;// точная точка на поверхности: по дуге она уходит вверх
  if(F0.a>.02){let b=1e9;for(let q=0;q>=XR;q-=.25){frame(q,z,F1);const d=(F1.P.x-c.pos.x)**2+(F1.P.y+.5-c.pos.y)**2;if(d<b){b=d;k=q}}if(b>9)return false;frame(k,z,F0)}
  const h=(c.pos.y-F0.P.y)/Math.max(.5,F0.N.y);if(h>2.4&&F0.a<.3||h<-1.5)return false;
  W.in=1;qi.copy(F0.q).conjugate();W.pv.set(k,F0.a<.05?h:hv(k,z)+.52,z);W.qv.copy(qi).multiply(c.q);W.vv.copy(c.v).applyQuaternion(qi);W.wv.copy(c.w).applyQuaternion(qi);lv.copy(c.v);lp.copy(c.pos);return true}
const yF=o=>Math.atan2(o.T.x,o.T.z);
function world(){const c=car;frame(W.pv.x,W.pv.z,F0);c.pos.copy(F0.P).addScaledVector(F0.N,W.pv.y);c.q.copy(F0.q).multiply(W.qv);c.v.copy(W.vv).applyQuaternion(F0.q);c.w.copy(W.wv).applyQuaternion(F0.q);lv.copy(c.v);lp.copy(c.pos);_fw.set(0,0,1).applyQuaternion(c.q);c.yaw=Math.atan2(_fw.x,_fw.z)}
let sim0,cam0,rul0,res0,eff0,hol0,said={},seen_=0,fell=0,tw=0,hr=0,hz=0,ht=0,puff=0,rideT=0,tNext=0;
function sim_(dt){const c=car;if(W.in&&lp.distanceToSquared(c.pos)>.3)W.in=0;/* машину переставили */if(!W.in&&!enter()){W.wall=0;return sim0(dt)}
  W.vv.add(v1.copy(c.v).sub(lv).applyQuaternion(qi.copy(F0.q).conjugate()));c.pos.copy(W.pv);c.q.copy(W.qv);c.v.copy(W.vv);c.w.copy(W.wv);
  const nr=c.near,tr=c.traf,sn=WX.snow;c.near=NONE;c.traf=NONE;nearT=0;const a=F0.a,w=W.wall=sst(.5,1.25,a);W.off=.12*(1-w);WX.snow=lerp(sn,Math.min(sn,.45),w);W.v=1;
  const n=Math.max(1,Math.ceil(dt*240)),h=dt/n;for(let i=0;i<n;i++)stepCar(h);
  W.v=0;WX.snow=sn;c.near=nr;c.traf=tr;forces(dt,a,w);W.pv.copy(c.pos);W.qv.copy(c.q);W.vv.copy(c.v);W.wv.copy(c.w);
  world();for(const o of c.wheels){const hz_=o.on?hv(o.P.x,o.P.z):0;frame(o.P.x,o.P.z,F1);o.gp=o.on?PX.set(o.x,DROOP+clamp(o.c,0,.3),o.z).applyQuaternion(c.q).add(c.pos).sub(F1.P).dot(F1.N)-hz_-WR:0;o.P.copy(F1.P).addScaledVector(F1.N,.02);o.hole=0}
  if(W.pv.z>ZO||W.pv.z<ZI-1||W.pv.x>1.2)W.in=0}
// всё, чего нет на дороге: тяжесть тянет вниз по фасаду, газ держит, край крыши не пускает выше
function forces(dt,a,w){const c=car,v=c.speed,s=c.pos.z,sa=Math.sin(a);if(a<.05&&s<SA+4)return;
  const on=c.wheels.some(q=>q.on),slow=1-sst(7,15,v),k=sst(.35,1.3,a);if(k>0&&s<C+10){// чуть сползает и клонит носом вниз: держать D
    c.pos.x+=k*(.75+4.3*slow)*dt;const y=k*(.030+.04*slow)*dt;QX.setFromAxisAngle(PX.set(0,1,0),y);c.q.premultiply(QX);const x=c.v.x,z=c.v.z,cs=Math.cos(y),sn=Math.sin(y);c.v.x=x*cs+z*sn;c.v.z=z*cs-x*sn}
  // скорость: на стене газ держит не меньше 75, быстрее ста не пускает
  if(on&&!dead){const up=sst(SA-2,SA+12,s)*(1-sst(D-4,D,s)),lo=21.5,hi=NITRO.on?29:25.5;if(c.thr>.3&&v<lo&&v>1.5)c.v.z+=Math.min(6.5,(lo-v)*2.2)*up*c.thr*dt;if(v>hi)c.v.z*=Math.exp(-dt*Math.min(1.4,(v-hi)*.5)*up)}
  const lim=-(R0*PI2+(YT-1.7-YB-R0-.2)),t=a>1.2?lim:-top(s)+1.2;if(c.pos.x<t){const d=t-c.pos.x;c.pos.x+=Math.min(d,dt*6);if(c.v.x<0){c.v.x*=Math.exp(-dt*14);if(w>.9&&RND()<dt*30)spark(3)}}
  // внизу снежный бруствер: в провал не выпустит, а на съезде выводит к дороге даже тех, кто сполз
  if(s>SA+6&&s<D){const e=s>C-14?lerp(-.4,-9.4,sst(C-14,D-18,s)):.2,d=c.pos.x-e;if(d>0){c.pos.x-=Math.min(d*2.4,9)*dt;if(c.v.x>0)c.v.x*=Math.exp(-dt*5);if(on&&RND()<dt*20)poof(1)}}
  // из дуги под стеной на улицу: пуф и дальше
  if(w>.7){W.time+=dt;rideT+=dt;fell=0}else if(rideT>.5&&s<C-6&&c.pos.x>-R0*PI2*.62&&!fell){fell=1;rideT=0;c.v.z*=.82;poof(30);sfx('clunk',.6);say('Сползли в сугроб','Ничего, мягко. Дальше по нему',2)}}
const poof=n=>{for(let i=0;i<n;i++)emit(car.pos.x+(RND()-.5)*2,car.pos.y-.2+RND(),car.pos.z+(RND()-.5)*3,(RND()-.3)*5,1+RND()*4,(RND()-.5)*4+car.v.z*.5,.62,.70,.80,.8,.3+RND()*.5,1.2,4,1)};
const spark=n=>{for(let i=0;i<n;i++){const w=car.wheels[(RND()*4)|0];emit(w.P.x+.05,w.P.y,w.P.z,.6+RND()*3.2,(RND()-.35)*3.4,car.v.z*(.25+.35*RND()),2.6,1.2+RND()*.6,.35,.95,.025+RND()*.03,.5,9,.0)}};
// свои следы, искры и снег из-под колёс: обычные лежат плашмя на земле
function eff_(dt){if(!(W.in&&W.wall>.35))return eff0(dt);const c=car,v=Math.abs(c.speed);if(W.wall>.9&&v>4){const st=Math.abs(c.inp||0);if(RND()<dt*(5+26*st+(NITRO.on?26:0)))spark(1+(st>.5?1:0));
    const i=Math.round(c.pos.z-B);if(i>=0&&i<128){for(let k=Math.max(0,i-1);k<=i;k++){trkD[k*4]=clamp(c.pos.y/40*255,0,255);trkD[k*4+1]=230}trk.needsUpdate=true}}
  for(const w of c.wheels){if(!w.on)continue;if(RND()<dt*v*.95)emit(w.P.x+.10,w.P.y+(RND()-.5)*.2,w.P.z-.2,1+RND()*2.2,(RND()-.5)*2-.4,c.v.z*(.35+RND()*.2),.66,.72,.82,.36,.12+RND()*.20,.9,3.2,.9)}}
// встречи на стене
const NOTE={balc:[['Минус балкон','Там всё равно только лыжи'],['Простите, лыжи','Вам их тоже никто не вернёт'],['Ещё балкон','Перепланировка без согласования']],wash:[['Сняли бельё','Уже сухое'],['Стирка удалась','Чьи-то штаны едут с нами']],dish:[['Минус тарелка','Плюс живое общение']],bowl:[['Оливье с доставкой','Ложку не положили']],cano:[['Козырёк как трамплин','Дворник видел, дворник молчит']]},cnt={};
const note=t=>{const n=cnt[t]=(cnt[t]||0)+1,l=NOTE[t];if(n<=l.length&&(msgT<1.6||t!=='dish'))say(...l[n-1],1.9)};
function meet(){const c=car,z=c.pos.z,y=c.pos.y;for(const o of OB){if(o.off||Math.abs(o.z-z)>o.hz+1.95||Math.abs(o.y-y)>o.hy+(o.t==='mand'?1.0:.82))continue;if(o.t==='cano'){if(o.z<z-.5||o.h)continue;o.h=1;W.vv.y=Math.max(W.vv.y,3.6);W.vv.x-=1.2;note('cano');sfx('clunk',.8);jolt(.06);for(let i=0;i<16;i++)emit(XF+1.6,o.y+.3,o.z+(RND()-.5)*3,1+RND()*3,RND()*3,c.v.z*.5,.62,.70,.80,.8,.2+RND()*.3,1,5,.6);continue}
    o.off=1;put(o);
    if(o.t==='mand'){W.mand++;NY.mand=(NY.mand||0)+1;NITRO.add(.022);HRUST.mand(1);for(let i=0;i<5;i++)emit(XF+.6,o.y,o.z,1+RND()*2,(RND()-.5)*3,c.v.z*.7,1.2,.42,.05,.9,.05+RND()*.05,.6,6,0);continue}
    if(o.t==='icy'){tone(1500+RND()*900,1200,.10,.03,2800,'sine');for(let i=0;i<9;i++)emit(XF+.2,o.y-.2,o.z+(RND()-.5)*1.3,1+RND()*4,-RND()*2,c.v.z*(.4+RND()*.4),.62,.80,1,.92,.04+RND()*.05,.9,9.8,0);continue}
    if(o.t==='gift'){c.hp=Math.min(100,c.hp+14);hpUI();NITRO.add(.5,'подарок');say('Подарок с пятого этажа','Прочность +14, нитро с горкой',2.2);sfx('chimes',.5);NY.star(c.pos.x+1,o.y,o.z,50,9,1.1,2);continue}
    if(o.t==='balc'){W.vv.z*=.87;W.vv.y=Math.max(W.vv.y,2.3);W.wv.z+=(RND()-.5)*1.2;damage(3);sfx('crash',.6);jolt(.10);const k=balc.instanceColor.array,q=[k[o.i*3],k[o.i*3+1],k[o.i*3+2]];for(let i=0;i<13;i++)chunk_(XF+.5+RND()*.6,o.y+(RND()-.5),o.z+(RND()-.5)*2.6,.5,i%3?q:[.20,.19,.18],6,5);poof(10);note('balc');continue}
    if(o.t==='dish'){sfx('clunk',.7);for(let i=0;i<4;i++)chunk_(XF+.9,o.y,o.z,.5,[.55,.57,.6],7,5);note('dish');continue}
    if(o.t==='wash'){sfx('clunk',.25);tone(260,120,.25,.10,700,'triangle');for(let i=1;i<6;i++){const f=fly[i];f.t=2.4;f.m.visible=true;f.m.position.set(XF+1.2,o.y+(RND()-.5)*.8,c.pos.z+1.5-i*.6);f.v.set(2+RND()*4,1+RND()*3,c.v.z*(.45+RND()*.3));f.w.set(RND()*7-3,RND()*7-3,RND()*7-3)}if(rag.parent!==c.g)c.g.add(rag);rag.visible=true;ragT=2.3;note('wash')}}
}
function stepBowl(dt){const b=bowl,c=car;if(!b.on)return;b.t+=dt;b.v+=dt*7;b.g.position.y-=b.v*dt;b.g.position.x=XF+.9+Math.sin(b.t*2)*.2;b.g.rotation.z=-b.t*1.1;b.g.rotation.x=b.t*.7;
  if(W.wall>.6&&Math.abs(b.g.position.y-c.pos.y)<1.25&&Math.abs(b.g.position.z-c.pos.z)<2.3){b.on=0;b.g.visible=false;damage(1);sfx('clunk',.8);const E=[[.85,.80,.50],[.30,.60,.16],[.90,.42,.14],[.95,.68,.62]];for(let i=0;i<44;i++)emit(c.pos.x+.8,c.pos.y+(RND()-.5)*1.6,c.pos.z+.6+(RND()-.5)*2,1+RND()*4,(RND()-.4)*4,c.v.z*(.55+.35*RND()),...E[i%4],1,.06+RND()*.12,1.2,8,0);note('bowl')}
  else if(b.g.position.y<YB+1){b.on=0;b.g.visible=false;for(let i=0;i<20;i++)emit(b.g.position.x,YB+.6,b.g.position.z,(RND()-.5)*5,2+RND()*3,(RND()-.5)*5,.85,.80,.50,1,.07+RND()*.08,.9,9.8,0)}}
function throwBowl(){const b=bowl,c=car,T=1.25,z=c.pos.z+Math.max(10,c.speed)*T;if(z>C-4)return;b.on=1;b.t=0;b.v=.6;const y=c.pos.y+(RND()<.5?1.1:-.4)+.6*T+3.5*T*T;if(y>YT-.5){b.on=0;return}b.g.position.set(XF+.9,y,z);b.g.visible=true;b.g.rotation.set(0,0,0)}

// ================= КУЗОВ И КОЛЁСА НА СТЕНЕ: только вид, физика не знает
let gv=0,sm_=0,zp_=0;const GL_=new V3(),GQ=new THREE.Quaternion();
// сколько тяжести приходится вбок в осях машины: + в левый борт
W.gx=()=>gv;
function telo(dt){const c=car,on=W.in?1:0;GL_.set(0,-1,0).applyQuaternion(GQ.copy(c.q).conjugate());gv+=((on?GL_.x*sst(.25,1.1,F0.a):0)-gv)*(1-Math.exp(-dt*6));const A=window.VID&&VID.A;if(!A)return;const k=calm?.4:1;
  if(Math.abs(gv)>.01){A.rv-=.036*gv*72*dt*k;A.cv-=.060*gv*121*dt*k;A.avx+=.24*gv*225*dt}
  // швы плит через 3,2 м: перед и зад по очереди
  if(on&&W.wall>.9&&c.speed>6){for(const[q,s]of[[1.12,-1],[-1.08,1]]){const a=Math.floor((zp_+q-BZ0)/3.2),b=Math.floor((c.pos.z+q-BZ0)/3.2);if(a!==b&&c.wheels.some(w=>w.on&&w.z*q>0)){A.hv+=.13*k;A.pv+=s*.12*k;A.cw+=s*.10*k;A.avz-=.5*k}}}zp_=c.pos.z}
// ступицы: кузов стоит как стоял, а колесо доезжает до снега или плиты под ним
function hubs(){const c=car;if(!W.in&&sm_<.001)return;const dt=clamp(U.t.value-(hubs.t||0),0,.05);hubs.t=U.t.value;sm_+=((W.in?1:0)-sm_)*(1-Math.exp(-dt*10));let r=[];c.wheels.forEach((w,i)=>{const g=W.in&&w.on&&w.gp!==undefined?clamp(w.gp,-.10,.10):0;w.gs=(w.gs||0)+(g-(w.gs||0))*(1-Math.exp(-dt*16));r[i]=w.gs*sm_;c.vis[i].position.y-=r[i]});c.ax.position.y-=(r[2]+r[3])/2;c.ax.rotation.z+=Math.atan2(r[3]-r[2],1.42)}

// ================= ХОД СЦЕНЫ
const live=()=>DEMO.on&&DEMO.st>=1&&DEMO.st<3;
function step(dt,play){if(!bowl)return;const c=car,z=c.pos.z,ny=NY.on;const nearH=z>1960&&z<2620||state==='menu'&&prime>0;GH.visible=ny&&z>1930&&z<2640;GR.visible=DEMO.on&&z>1930&&z<2640;if(prime&&state==='play'){prime--;GH.visible=ny;GR.visible=DEMO.on;hand.visible=arm_.visible=bowl.g.visible=true}else if(prime===0&&!PW.st)hand.visible=arm_.visible=false;if(!nearH){W.hold=null;W.k=0;ruka();return}
  if(z>1980&&z<ZO&&DEMO.on)for(const t of traffic.slice())if(!t.park&&!t.keep&&t.z>2190&&t.z<2570&&(Math.abs(t.z-z)>105||W.col>-1&&t.z>2238&&t.z<2470))take(t);
  UF.uW.value.set(z,c.pos.y,W.wall>.5?1:UF.uW.value.z*Math.exp(-dt*.6),ring);if(ring>0&&play)ring=ring>3?0:ring+dt;
  const cu=EPIC.on&&EPIC._.cur;
  // дорога проваливается от его топота
  if(W.col<0&&DEMO.on&&play&&z>2060&&z<ZI&&(cu&&cu.k==='over'&&cu.t>2.45||z>2186)){W.col=0;sfx('crash',.9);tone(58,26,1.8,.42,220,'sine');QUAKE.hit(1);if(A&&!muted)A.thump(120,.5,.9);DEMO._.roar(.7);say('Дороги дальше нет',TC()?'Прямо в сугроб! Держи газ':'Прямо в сугроб! Держи W',3.2)}
  if(W.col>-1&&W.col<1.4){const a=W.col;W.col=Math.min(1.4,W.col+dt/1.5);putPit();putSlabs();const s=2262+W.col*150;for(let i=0;i<4;i++)if(s<2470&&RND()<dt*50){const q=s-RND()*20,u=(RND()-.5)*15;emit(cx(q)+u,prof(q)+.5,q,(RND()-.5)*5,4+RND()*8,(RND()-.5)*5,.50,.56,.66,.8,1+RND()*2.2,1.9,4,2.4)}if((a*6|0)!==(W.col*6|0)&&W.col<1.1)tone(74-10*W.col,34,.5,.26,240,'sine')}
  if(W.col>.3&&play&&z<2282&&RND()<dt*26){const q=2278+RND()*22,u=RND()*9-1;emit(cx(q)+u,prof(q)-1,q,(RND()-.5)*2,3+RND()*5,(RND()-.5)*2,.42,.47,.56,.55,1.2+RND()*1.8,2.2,1.2,2.4)}
  // Старый год: перешагнул нас, встал слева и идёт рядом
  const ride=z>2168&&z<2500&&EPIC.on&&EPIC.st===4&&W.col>-1;if(ride||W.hold&&EPIC.st===4&&z<2540){if(!W.hold){hr=EPIC._.zs-z;hz=0;ht=0}ht+=dt;const go=z<2386,tr=go?hr<-14&&hz<26?-36:z<2280?20:9+5*Math.sin(ht*.9):-58,side=z<2300?28:21,tz=go?hr<-14||hr>5||hz>14?side:hz:hr>-24?21:0;/* до дома отходит левее: провал и сугроб видно с дороги; обходит сбоку, сквозь камеру нога не идёт */hr+=clamp(tr-hr,-dt*30,dt*22);hz+=clamp(tz-hz,-dt*13,dt*13);W.hold=[hr,hz,go?.2:1]}else W.hold=null;
  if(play&&!dead){if(W.in&&W.wall>.15){if(!said.on){said.on=1;tNext=1.8;say('Едем по стене',TC()?'Влево вниз, вправо вверх':'A вниз, D вверх',2.6);NY.cheer&&NY.cheer(2)}
      if(z<C-6&&(tNext-=dt)<0&&!PW.st){if(PW.n<4&&seen_%2===0)swipe();else if(!bowl.on)throwBowl();seen_++;tNext=PW.st?1.55:.7}}
    if(W.in)meet();
    if(said.on&&!said.off&&z>ZO){said.off=1;if(rideT>3){NITRO.add(.5,'по стене');W.best=Math.max(W.best,W.time);/* дальше кульминация: шутка про техосмотр не нужна */}}}
  // заехал в сам провал: топот выбрасывает обратно на снег
  if(play&&!dead&&!W.in&&W.col>1&&z>2392&&z<2440&&Math.abs(c.pos.x-cx(z))<8.4&&c.pos.y<prof(z)-1.4&&c.v.y<3){c.v.y=12.5;c.v.z=Math.max(c.v.z,17);c.w.multiplyScalar(.2);fl=2.2;sfx('crash',.6);QUAKE.hit(.8);poof(40);tone(66,30,.7,.4,240,'sine');say('Подкинуло','Он топнул, и дорога сдала вас обратно',2)}
  if(z>ZO&&z<ZO+50&&fl>0){fl-=dt;if(!c.wheels.some(w=>w.on)){// полёт со второго сугроба: ровно, носом вперёд
      _up.set(0,1,0).applyQuaternion(c.q);v1.crossVectors(_up,v2.set(0,1,0));c.w.addScaledVector(v1,dt*16);c.w.multiplyScalar(Math.exp(-dt*3.4));if(c.v.y<-4.6)c.v.y=-4.6;air_=1}else if(air_){air_=0;fl=.3;poof(26);jolt(.07);tone(70,36,.4,.3,240,'sine')}}else if(W.in&&z>ZO-12){fl=2.2;air_=0}
  telo(dt);stepPaw(dt);stepBowl(dt);stepDeb(dt);WALLV.step(dt,W,F0,play,W.E);gift.rotation.y+=dt*1.4;W.k=W.in?sst(.1,1,F0.a):W.k*Math.exp(-dt*4)}
let fl=0,air_=0,ring=0;
// посигналил с фасада: дом отвечает окнами
const honk=()=>{if(!(W.in&&W.wall>.3))return false;if(ring<=0){ring=.02;NY.cheer&&NY.cheer(1.5);[784,988,1175].forEach((f,i)=>setTimeout(()=>state==='play'&&tone(f,f,.3,.05,2600,'sine'),180+i*110));if(!said.honk){said.honk=1;say('Дом ответил','Из всех окон: и вас с наступающим',2)}}return true};
// ================= КАМЕРА: обычная, только в развёрнутом мире; горизонт заваливаем не до конца
const cs_=new V3(),qs_=new THREE.Quaternion();
function cam_(dt){const c=car;if(!W.in||INTRO.on||EPIC.auto||state!=='play'&&state!=='pause'){if(camIn){camIn=0;if(camA!==null){camA+=yF(F0);camY+=F0.P.y}}cam0(dt);if(roll>.002&&state==='play'&&camMode!==2){roll*=Math.exp(-dt*3);cam.rotateZ(-roll)}else roll=0;return}
  if(!camIn){camIn=1;if(camA!==null){camA-=yF(F0);camY-=F0.P.y}}
  cs_.copy(c.pos);qs_.copy(c.q);c.pos.copy(W.pv);c.q.copy(W.qv);W.v=1;cam0(dt);W.v=0;c.pos.copy(cs_);c.q.copy(qs_);
  if(camMode===2){frame(cam.position.x,cam.position.z,F1);cam.position.copy(F1.P).addScaledVector(F1.N,W.pv.y+(VANI?PX.set(.375,.765,-.085):PX.set(.40,.76,-.10)).applyQuaternion(W.qv).y);cam.quaternion.premultiply(F1.q);return}
  const w=sst(.15,1.4,F0.a);v3.copy(cam.position);v3.y+=.25*w;v3.x-=.5*w;v4.set(cv.x+.2*w,cv.y,cv.z);frame(v3.x,v3.z,F1);cam.position.copy(F1.P).addScaledVector(F1.N,v3.y);const vy=cv.y-EPIC.up*.72*w;frame(v4.x,v4.z,F2);v4.copy(F2.P).addScaledVector(F2.N,vy);
  const want=(F1.a*.45+F0.a*.55)*(calm?.40:.66);roll+=(want-roll)*(1-Math.exp(-dt*(calm?3:7)));cam.up.set(Math.sin(roll),Math.cos(roll),0);cam.lookAt(v4);cam.up.set(0,1,0)}
function rul_(dt){if(W.in&&F0.a>.4){hintT=Math.max(hintT,.5);stuckT=0}rul0(dt)}
function res_(){if(dead||EPIC.auto||INTRO.on||!DEMO.on||car.pos.z<ZI-6||car.pos.z>ZO+4)return res0();HELP.fly=0;W.in=0;W.wall=0;roll=0;placeCar(SA-34,-1.88);car.v.set(cxd(SA-34)*12,0,12);stuckT=0;camA=null;rideT=0;fell=0;PW.st=0;if(car.hp>12)damage(3);/* R не добивает */{const Z=DEMO._.Z;if(Z&&DEMO.st===2){Z.z=Math.min(Z.z,car.pos.z-60);Z.gap=car.pos.z-Z.z;Z.hit=Math.max(Z.hit,2.5)}/* погоня откатывается вместе с нами, иначе он тут же хватает гостя */}say('Снова перед домом','Разгон короткий, газу',1.8)}
function reset(){if(!bowl)return;ruka(1);W.in=W.k=W.wall=W.v=W.time=W.best=W.mand=0;W.col=-1;W.hold=null;said={};for(const k in cnt)delete cnt[k];rideT=fell=seen_=fl=ragT=ring=0;roll=0;camIn=0;PW.st=PW.n=0;bowl.on=0;bowl.g.visible=hand.visible=arm_.visible=rag.visible=false;for(const h of UF.uH.value)h.set(0,0,-9,0);UF.uW.value.set(-1e5,0,0,0);trkD.fill(0);trk.needsUpdate=true;for(const o of OB){o.off=o.h=0;put(o)}for(const m of[balc,dish,icy,mand,cano])m.instanceMatrix.needsUpdate=true;for(const f of fly){f.t=0;f.m.visible=false}DB.forEach((d,i)=>{d.t=0;deb.setMatrixAt(i,ZERO)});deb.instanceMatrix.needsUpdate=true;WALLV.reset();putPit();putSlabs()}
// подключение: сборка вместе с объездами, обёртки над игрой ставим тогда же, к этому времени всё объявлено
{const b=POLE.build,r=POLE.reset,s=POLE.step,rw=POLE.rows,nr=EPIC.near,hk=HELP.honk,cs=CLASH.start;
 CLASH.start=(...x)=>{ruka(1);return cs(...x)};/* поединок: обе руки на месте */
 POLE.build=async sc=>{await b(sc);window.ZAST&&await ZAST.mig();build(sc);sim0=window.sim;cam0=window.camera;rul0=window.rules;res0=window.reset;eff0=window.effects;hol0=window.holeAt;{const f=syncCar;syncCar=()=>{f();hubs()}}window.sim=sim_;window.camera=cam_;window.rules=rul_;window.reset=res_;window.effects=eff_;window.holeAt=(s,u)=>W.v?0:hol0(s,u)};
 POLE.reset=q=>{r(q);reset()};POLE.step=(dt,play)=>{s(dt,play);step(dt,play)};
 POLE.rows=()=>[...rw(),...(W.time>1?[['По стене дома',W.time.toFixed(1).replace('.',',')+' с']]:[])];
 EPIC.near=()=>!(W.hold&&car.pos.z>2170&&!(car.pos.z>2440&&!W.in&&W.hold[0]<-18)/* дом позади, Старый год снова сзади: зеркало успевает до самого большого разлома */)&&nr();HELP.honk=()=>honk()||hk()}
W._={get lapa(){return{hand,arm:arm_,RL}},frame,pathY,F0,OB,PW,kz,xg,top,get roll(){return roll},get rideT(){return rideT}};
return W})();
