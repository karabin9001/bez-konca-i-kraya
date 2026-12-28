// Избы из Blender: сруб с крыльцом, дача с верандой, терем с балконом. Свет окон и гирлянд запечён. Вблизи подробные, дальше лёгкие. window.IZBA
window.IZBA=(()=>{
const I={list:[],near:58,gain:.8},S={a:[6.2,7.4,2.75,.92,.55],b:[7.2,7.6,2.62,.76,.55],c:[5.6,7,2.55,1.22,.8]},M={},v=new V3();
// порядок по улице: соседи и дома напротив разные; справа изба отражена, крыльцом всегда навстречу
I.pick=k=>'abcbacab'[k%8];
const bin=(s,T)=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new T(a.buffer)};
const geo=d=>{const g=new THREE.BufferGeometry(),p=bin(d.p,Int16Array),P=new Float32Array(p.length);for(let i=0;i<p.length;i++)P[i]=p[i]*12/32767;const uv=new THREE.BufferAttribute(bin(d.u,Uint16Array),2,true);
  g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(bin(d.m,Int8Array),3,true));g.setAttribute('uv',uv);g.setAttribute('uv2',uv);g.setIndex(new THREE.BufferAttribute(d.n>65535?bin(d.i,Uint32Array):bin(d.i,Uint16Array),1));return g};
// ореолы лампочек: по скатам фасада и вдоль карнизов
const bm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{k:{value:0},H:{value:700},t:U.t,fd:{value:.004}},
  vertexShader:'attribute vec3 c;attribute float f;uniform float H,t,k,fd;varying vec3 q;void main(){vec4 v=modelViewMatrix*vec4(position,1.);float d=-v.z;q=c*k*(.72+.28*sin(t*2.6+f))*exp(-d*d*fd*fd);gl_Position=projectionMatrix*v;gl_PointSize=clamp(.34*H/max(1.,d),3.4,34.);}',
  fragmentShader:'varying vec3 q;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(q*(exp(-r*r*14.)*1.5+.22*pow(max(0.,1.-r),2.)),1.);}'});
const bulbs=q=>{const[w,d,h,g,o]=S[q],e=.45+h,hr=e+w/2*g,x=w/2+o,z=-(d/2+o+.13),P=[],C=[],F=[],K=[[1,.16,.07],[1,.62,.16],[.12,1,.28],[.16,.40,1]];let i=0;const ln=(a,b,n)=>{for(let j=0;j<n;j++,i++){const t=(j+.5)/n;P.push(lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t));C.push(...K[q==='b'?1:i%4]);F.push(i*1.7)}};
  for(const s of[-1,1]){ln([0,hr-.25,z],[s*x,hr-.25-x*g,z],16);ln([s*(x+.05),e-o*g-.17,-d/2-o],[s*(x+.05),e-o*g-.17,d/2+o],20)}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('c',new THREE.Float32BufferAttribute(C,3));G.setAttribute('f',new THREE.Float32BufferAttribute(F,1));return G};
const kind=q=>{if(M[q])return M[q];const t=n=>TX['izba_'+q+'_'+n],D=IZBA_GEO[q],o={smoke:D.smoke},sn={normalMap:t('sn'),aoMap:t('so'),roughness:.93,emissive:0xffffff,emissiveMap:t('se'),snow:1};
  o.h=std({map:t('d'),normalMap:t('n'),aoMap:t('o'),roughnessMap:t('o'),roughness:1,metalness:0,emissive:0xffffff,emissiveMap:t('e'),snow:.45});o.s=std(sn);
  // издалека окно занимает пару точек, поэтому дальняя версия светит сильнее
  o.hf=std({map:t('d'),aoMap:t('o'),roughness:.9,metalness:0,emissive:0xffffff,emissiveMap:t('e'),snow:.45});o.b=bulbs(q);
  // сугроб вокруг дома к краю тает в снег поля
  o.r=std({...sn,transparent:true,depthWrite:false,vertexColors:true});for(const m of[o.s,o.r])m.color.setRGB(.62,.67,.74);for(const k of['h0','h1','s0','s1','r'])o['g'+k]=geo(D[k]);return M[q]=o};
I.make=(k,sd)=>{const q=I.pick(k),K=kind(q),g=new THREE.Group();g.name='izba';if(sd<0)g.scale.x=-1;const m=(n,mt)=>{const x=new THREE.Mesh(K['g'+n],mt);x.castShadow=x.receiveShadow=true;g.add(x);return x};
  const e={g,q,K,h:[m('h0',K.h),m('h1',K.hf)],s:[m('s0',K.s),m('s1',K.s)],r:null};e.h[0].visible=e.s[0].visible=false;const b=new THREE.Points(K.b,bm);b.renderOrder=6;g.add(b);e.b=b;I.list.push(e);return g};
// снег у стен держится за дом, дальше ложится по рельефу
I.settle=g=>{const e=I.list.find(e=>e.g===g);if(!e)return;const[w,d]=S[e.q],G=e.K.gr.clone(),p=G.attributes.position,C=new Float32Array(p.count*4);g.updateMatrixWorld(true);
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),a=Math.hypot(Math.max(0,Math.abs(x)-w/2),Math.max(0,Math.abs(z)-d/2));v.set(x,0,z).applyMatrix4(g.matrixWorld);const t=height(v.x,v.z)-g.position.y+.03;p.setY(i,p.getY(i)+lerp(Math.max(t,-.06),t,sst(.9,3.4,a)));C[i*4]=C[i*4+1]=C[i*4+2]=1;C[i*4+3]=1-sst(1.9,3.65,a)}
  G.setAttribute('color',new THREE.BufferAttribute(C,4));G.deleteAttribute('normal');G.computeVertexNormals();const m=new THREE.Mesh(G,e.K.r);m.receiveShadow=true;g.add(m);e.r=m;m.updateMatrixWorld(true)};
// ДАЛЬНИЕ ИЗБЫ ОДНОЙ ПАЧКОЙ: три дома, прямой и зеркальный, поближе и подальше. Было по два вызова на каждую избу и ещё по одному на её лампочки
const PK=!(typeof LEGKO!=='undefined'&&LEGKO),FAR_=150,BL=[];let B_=null;const fw=new V3();
function pack(sn,bk){if(!B_){B_={};const S_=new THREE.Matrix4().makeScale(-1,1,1),L=I.list.filter(e=>e.g.parent);for(const e of L){e.g.updateMatrixWorld(true);e.mw=e.g.matrixWorld.clone();e.mi=e.mw.determinant()<0?1:0;if(e.mi)e.mw.premultiply(S_);for(const k of[0,1]){e.h[k].castShadow=e.s[k].castShadow=k===1;if(k){PLAV.sho.add(e.h[k]);PLAV.sho.add(e.s[k])}}}
    const thin=g=>{if(!g.boundingSphere)g.computeBoundingSphere();return PLAV.low(g,42)};for(const q in M){const K=M[q],G=[[K.gh1,K.gs1],null];for(const mi of[0,1]){const N=L.filter(e=>e.q===q&&e.mi===mi).length;if(!N)continue;if(!G[1])G[1]=[thin(K.gh1),thin(K.gs1)];for(const f of[0,1])B_[q+mi+f]=[K.hf,K.s].map((m,i)=>{const o=new THREE.InstancedMesh(G[f][i],m,N);o.name='izba';o.receiveShadow=true;o.frustumCulled=false;o.count=0;if(mi)o.scale.x=-1;scene_.add(o);return o})}}
    // лампочки: те же точки, сразу на своих местах в мире, по кускам улицы
    const Z=new Map();for(const e of L){const k=Math.floor(e.g.position.z/600);(Z.get(k)||Z.set(k,[]).get(k)).push(e)}for(const[k,A]of Z){const P=[],C=[],F=[];for(const e of A){const p=e.K.b.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(e.g.matrixWorld);P.push(v.x,v.y,v.z)}for(const x of e.K.b.attributes.c.array)C.push(x);for(const x of e.K.b.attributes.f.array)F.push(x);e.b.visible=false}
      const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('c',new THREE.Float32BufferAttribute(C,3));G.setAttribute('f',new THREE.Float32BufferAttribute(F,1));const o=new THREE.Points(G,bm);o.renderOrder=6;o.name='izba';scene_.add(o);BL.push({o,z:(k+.5)*600})}}
  for(const q of BL)q.o.visible=bk>.01&&Math.abs(q.z-cam.position.z)<760;cam.getWorldDirection(fw);const U_={};
  for(const e of I.list){if(!e.mw||!e.g.visible||!e.g.parent.visible)continue;const p=e.g.position,x=p.x-cam.position.x,z=p.z-cam.position.z,d=Math.hypot(x,p.y-cam.position.y,z);if(d<I.near||x*fw.x+z*fw.z<-14)continue;const k=e.q+e.mi+(d>FAR_?1:0),n=U_[k]=(U_[k]||0)+1;for(const o of B_[k]){const A=o.instanceMatrix.array,j=(n-1)*16;let ch=0;for(let i=0;i<16;i++)if(A[j+i]!==Math.fround(e.mw.elements[i])){A[j+i]=e.mw.elements[i];ch=1}if(ch)o.instanceMatrix.needsUpdate=true}}
  for(const k in B_)B_[k].forEach((o,i)=>{o.count=U_[k]||0;o.visible=o.count>0&&(!i||sn)})}
// окна горят вечером и ночью; снег лежит только зимой; из трубы идёт дым
I.step=dt=>{const k=lerp(.12,1,WX.nt)*I.gain,sn=WX.snow>.3;for(const q in M){for(const m of[M[q].h,M[q].s,M[q].r])m.emissiveIntensity=k;M[q].hf.emissiveIntensity=k*1.9}const bk=sst(.15,.6,WX.nt);bm.uniforms.k.value=bk*2.4;bm.uniforms.fd.value=scene_.fog.density;bm.uniforms.H.value=GAME.R.domElement.height/(2*Math.tan(cam.fov*Math.PI/360));
  if(PK)pack(sn,bk);
  for(const e of I.list){const d=e.g.position.distanceTo(cam.position),n=d<I.near;e.h[0].visible=n;if(PK){/* вблизи сама изба, тень от лёгкой копии; остальные рисует пачка */const t=d<112;e.h[1].visible=t;e.s[0].visible=sn&&n;e.s[1].visible=sn&&t}else{e.h[1].visible=!n;e.s[0].visible=sn&&n;e.s[1].visible=sn&&!n;e.b.visible=bk>.01}if(e.r)e.r.visible=sn&&d<150;
    if(d<150&&RND()<dt*5){v.set(...e.K.smoke).applyMatrix4(e.g.matrixWorld);const q=lerp(.60,1.5,WX.nt);emit(v.x,v.y,v.z,.35+RND()*.3,.9+RND()*.4,(RND()-.5)*.3,q,q*1.02,q*1.10,.20,.30,5.5,-.05,1.0)}}};
return I})();
