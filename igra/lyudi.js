// Прохожие: восемь живых людей у дороги вместо прежних тёмных фигур. Модели свои, из Blender (scan/lyudi.js, scan/lyudi_*.jpg; исходники w14/lyudi/blend). window.LYUDI
// Один материал и один лист картинок на всех, человек рисуется одним вызовом. make(имя,{sign}) → Group с прежним userData.update(dt,{mode,t}); режимы stand, wave, hitch, fist, sit.
// dal дальнобойщик с термосом, bab бабушка в пуховом платке, zap заправщик, ded дед с ёлкой, ryb рыбак, mas бабушка-мастер, par рыжий парень, sid бабушка с чаем (сидит).
window.MAN_=(n,f,o)=>window.LYUDI?LYUDI.make(n,o):f();// нет файла модели: встанет прежняя лепка
window.LYUDI=typeof SCAN==='undefined'||!SCAN.lyudi?null:(()=>{
const D=SCAN.lyudi,T={},GEO={},TXL={},PI=Math.PI,sin=Math.sin,cos=Math.cos;
let sd=29;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;// свой жребий: общий RND не трогаем, чтобы дорога не менялась
const bin=(s,C)=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new C(a.buffer)};
for(const m of'dn'){const t=TXL[m]=new THREE.Texture();if(m==='d')t.encoding=THREE.sRGBEncoding;t.anisotropy=4;const c=document.createElement('canvas');c.width=c.height=2;const x=c.getContext('2d');x.fillStyle=m==='d'?'#6b5f58':'#8080ff';x.fillRect(0,0,2,2);t.image=c;t.needsUpdate=true;
  const im=new Image(),ok=()=>{t.image=im;t.needsUpdate=true;t.up_=1};im.src=`scan/${typeof LEGKO!=='undefined'&&LEGKO?'m/':''}lyudi_${m}.jpg`;im.decode?im.decode().then(ok,()=>{im.onload=ok}):im.onload=ok}
let tr=0;const send=()=>{const R=window.GAME&&GAME.R,t=R&&Object.values(TXL).find(t=>t.up_===1);if(t){t.up_=2;R.initTexture(t)}if(++tr<240&&Object.values(TXL).some(t=>t.up_!==2))setTimeout(send,200)};setTimeout(send,420);
// свет: на снегу человек против фонаря превращался в силуэт. Добавлен слабый свет от зрителя и холодный отсвет снега снизу
const lit=s=>{s.uniforms.uLv=U.lv;s.fragmentShader='uniform float uLv;\n'+s.fragmentShader.replace('#include <aomap_fragment>',`{float f_=max(dot(geometry.normal,geometry.viewDir),0.),k_=smoothstep(60.,8.,length(vViewPosition));vec3 u_=(viewMatrix*vec4(0.,1.,0.,0.)).xyz;reflectedLight.indirectDiffuse+=diffuseColor.rgb*(vec3(.92,.96,1.06)*(.05+.17*f_)*(.6+.4*k_)+vec3(.05,.065,.09)*(.5-.5*dot(geometry.normal,u_)))*mix(1.,1.7,smoothstep(.2,1.,uLv));/* под фарами вплотную краски не выгорают */float m_=max(reflectedLight.directDiffuse.r,max(reflectedLight.directDiffuse.g,reflectedLight.directDiffuse.b))/.27;reflectedLight.directDiffuse/=sqrt(1.+m_*m_);}\n#include <aomap_fragment>`)};
const mk=o=>{const m=std({snow:.30,map:TXL.d,normalMap:TXL.n,roughness:.88,metalness:0,...o});m.onBeforeCompile=lit;m.customProgramCacheKey=()=>'lyudi'+!!o.skinning;return m};
let MS=null,MI=null;T.mat=()=>MI||(MI=mk({}));const mat=()=>MS||(MS=mk({skinning:true}));

function geo(n){if(GEO[n])return GEO[n];const d=D.m[n],p=bin(d.p,Int16Array),m=bin(d.m,Int8Array),u=bin(d.u,Uint16Array),j=bin(d.j,Uint8Array),N=d.n,P=new Float32Array(N*3),J=new Uint8Array(N*4),W=new Uint8Array(N*4),Q=new Int8Array(N*4);for(let i=0;i<N;i++){for(let c=0;c<3;c++){P[i*3+c]=p[i*3+c]/D.k;Q[i*4+c]=m[i*3+c]}J[i*4]=j[i*3];J[i*4+1]=j[i*3+1];const w=j[i*3+2];W[i*4]=255-w;W[i*4+1]=w}
  const g=new THREE.BufferGeometry(),A=(k,v,q,f)=>g.setAttribute(k,new THREE.BufferAttribute(v,q,f));A('position',P,3);g.setAttribute('normal',new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(Q,4),3,0,true));A('uv',u,2,true);A('skinIndex',J,4);A('skinWeight',W,4,true);g.setIndex(new THREE.BufferAttribute(bin(d.i,Uint16Array),1));g.boundingSphere=new THREE.Sphere(new V3(0,.95,0),1.35);g.boundingBox=new THREE.Box3(new V3(-.9,-.1,-.7),new V3(.9,2.1,.7));return GEO[n]=g}

// ================= КОСТИ: 0 земля, 1 таз, 2 грудь, 3 голова, 4-5 левая рука, 6-7 правая, 8-9 стопы
const PAR=[-1,0,1,2,2,4,2,6,0,0];
function rig(n){const b=D.m[n].b,B=b.map(()=>new THREE.Bone());PAR.forEach((p,i)=>{const q=p<0?[0,0,0]:b[p];B[i].position.set(b[i][0]-q[0],b[i][1]-q[1],b[i][2]-q[2]);B[i].o=B[i].position.clone();if(p>=0)B[p].add(B[i])});B[4].rotation.order=B[6].rotation.order='ZXY';B[5].rotation.order=B[7].rotation.order='YXZ';return B}
// рука: вперёд, в сторону, поворот, сгиб локтя, предплечье внутрь
const arm=(B,l,p)=>{const s=l?1:-1,a=B[l?4:6],e=B[l?5:7];a.rotation.set(-p[0],-s*p[2],s*p[1]);e.rotation.set(-p[3],-s*p[4],0)};
const HOLD={// левая, правая в покое; чем машет
 dal:[[.42,-.24,0,1.50,.42],[.10,-.22,0,1.28,.16],0],bab:[[.04,-.12,0,.22,.1],[.42,-.30,0,1.42,1.0],0],zap:[[-.42,.34,0,1.32,1.25],[.12,-.16,0,1.05,.05],1],ded:[[.10,-.16,0,.45,.35],[.34,-.18,0,1.95,.05],1],
 ryb:[[.42,.02,0,1.15,.05],[.42,.02,0,1.15,.05],0],mas:[[-.42,.34,0,1.32,1.25],[.18,-.16,0,1.45,.06],0],par:[[.36,-.24,0,1.36,.92],[.36,-.24,0,1.30,.92],0],sid:[[.30,-.26,0,1.10,.85],[.30,-.26,0,1.45,.35],1]};
const UP=[.15,2.15,0,.55,0],FIST=[1.75,.05,0,1.05,.1],ROAD=[.35,1.05,0,.12,0],SIGN=[.42,-.22,0,1.30,.42],SIP=[.78,-.10,0,2.05,.62],WIDE=[.62,.28,0,1.0,-.25],A=[0,0,0,0,0],Bq=[0,0,0,0,0],mixA=(o,p,q,k)=>{for(let i=0;i<5;i++)o[i]=p[i]+(q[i]-p[i])*k;return o};
const v=new V3(),w=new V3(),q=new THREE.Quaternion(),bump=(t,p,a,b)=>{const x=t%p;return sst(0,.5,x-a)*(1-sst(0,.5,x-b))};
// табличка попутчика: одна картинка на всех
let SG=null;const board=()=>{if(!SG){const t=canvasTex(512,160,(g,W,H)=>{g.fillStyle='#b08a5a';g.fillRect(0,0,W,H);g.fillStyle='rgba(70,44,20,.25)';for(let i=0;i<26;i++)g.fillRect(0,i*6.3,W,1.3);g.fillStyle='#1c1712';g.textAlign='center';g.textBaseline='middle';g.font='900 104px "Sofia Sans Extra Condensed","Arial Narrow",Arial,sans-serif';const k=Math.min(1,470/g.measureText('ВЛАДИВОСТОК').width);g.translate(W/2,H/2+4);g.rotate(-.02);g.scale(k,1);g.fillText('ВЛАДИВОСТОК',0,0)});SG=[new THREE.BoxGeometry(.66,.21,.012),std({map:t,roughness:.9,snow:0,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.10})]}const o=new THREE.Mesh(...SG);o.castShadow=true;return o};

// тень у ног: без неё на светлом снегу люди висели в воздухе. Ложится по склону, у ящика шире
let SH=null;const foot=k=>{if(!SH)SH=[new THREE.PlaneGeometry(1,1).rotateX(-PI/2),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,color:0x04060a,alphaMap:canvasTex(64,64,(g,W,H)=>{const q=g.createRadialGradient(32,32,2,32,32,31);q.addColorStop(0,'#fff');q.addColorStop(.3,'#cfcfcf');q.addColorStop(.62,'#4a4a4a');q.addColorStop(1,'#000');g.fillStyle='#000';g.fillRect(0,0,W,H);g.fillStyle=q;g.fillRect(0,0,W,H)},false)})];const o=new THREE.Mesh(...SH);o.scale.set(.95*k,1,.78*k);o.renderOrder=2;return o};
const UPY=new V3(0,1,0),lay=(o,g,e)=>{const x=e[12],z=e[14],h=height(x,z),f=Math.abs(e[13]-h)<.12;/* на полу заправки и на остановке ровно */v.set(f?height(x-.3,z)-height(x+.3,z):0,.6,f?height(x,z-.3)-height(x,z+.3):0).normalize();q.setFromUnitVectors(UPY,v);o.quaternion.copy(g.getWorldQuaternion(Q1)).invert().multiply(q).multiply(Q1);o.position.y=.02+(f?h-e[13]:0)};const Q1=new THREE.Quaternion();

// ящик из-под мандаринов: сидеть
let CR=null;const crate=()=>{if(!CR){const b=(a,h,d,x,y,z)=>new THREE.BoxGeometry(a,h,d).translate(x,y,z),L=[];for(const z of[-.17,.17])for(let i=0;i<3;i++)L.push(b(.48,.085,.02,0,.06+i*.115,z));for(const x of[-.23,.23]){for(let i=0;i<3;i++)L.push(b(.02,.085,.34,x,.06+i*.115,0));for(const z of[-.15,.15])L.push(b(.04,.34,.04,x*.93,.17,z))}for(let i=0;i<4;i++)L.push(b(.50,.02,.075,0,.345,-.135+i*.09));CR=[merge(L),std({color:0x9a7444,roughness:.9,snow:.4})]}const o=new THREE.Mesh(...CR);o.castShadow=o.receiveShadow=true;return o};
// поза: st режим, t своё время, L насколько повернулся к машине
function pose(B,n,m,t,ph,L,nod){const h=HOLD[n],sit=n==='sid',ln=h[2];
  // переминается: вес с ноги на ногу, иногда притопнет
  const s=sin(t*.9+ph),sh=sit?0:.030*s*(1.5-.5*s*s),st=sit?0:bump(t+ph*3,9.5,5,7.2),k=t*7.5,f=[Math.max(0,sin(k))*st*.055,Math.max(0,-sin(k))*st*.055],br=sin(t*1.9+ph);
  B[1].position.set(B[1].o.x+sh,B[1].o.y-.010*Math.abs(s)-.012*st*Math.abs(cos(k)),B[1].o.z);B[1].rotation.set(0,L*.10,sit?0:-sh*1.1);
  B[2].rotation.set(.02+.014*br+(sit?.05*sin(t*.5+ph):0),L*.26,sh*1.7+(sit?.02*sin(t*.7):0));B[2].scale.set(1+.006*br,1,1+.014*br);
  for(let i=0;i<2;i++){B[8+i].position.y=f[i];B[8+i].rotation.x=0}
  const idle=(1-Math.min(1,Math.abs(L)*2.2)),lk=sin(t*.37+ph*2)*sin(t*.23+ph);B[3].rotation.set(-.03+.03*sin(t*.8+ph)+nod,L*.64+.42*idle*lk,.05*sin(t*.61+ph));
  const l=mixA(A,h[0],h[0],0),r=mixA(Bq,h[1],h[1],0);
  // у каждого своё дело
  if(n==='dal'){const e=bump(t+ph,8.5,2,4.4);mixA(l,h[0],SIP,e);B[3].rotation.x-=.20*e*(1-Math.abs(L))}
  else if(n==='sid'){const e=bump(t+ph,9,2.2,4.4);mixA(r,h[1],SIP,e*.92)}
  else if(n==='ryb'&&m!=='sign'){const e=bump(t+ph,8,2.4,5.6);mixA(l,l,WIDE,e);mixA(r,r,WIDE,e);if(e>.02){l[1]+=.05*e*sin(t*9);r[1]+=.05*e*sin(t*9)}}
  else if(n==='par'){const e=.5+.5*sin(t*.7+ph);l[4]+=.05*sin(t*11)*e;r[4]-=.05*sin(t*11)*e;l[3]+=.05*sin(t*11)*e;r[3]-=.05*sin(t*11)*e}
  else if(n==='mas'){const e=bump(t+ph,6.5,2,3.6);r[0]+=.55*e;r[3]-=.35*e;r[0]+=.035*e*sin(t*46)}
  else if(n==='bab'){r[3]+=.05*sin(t*2.3)}else if(n==='ded'){l[0]+=.10*sin(t*.9+ph)}
  if(m==='sign'){mixA(l,SIGN,SIGN,0);mixA(r,SIGN,SIGN,0);l[0]=r[0]=.42+.05*sin(t*3)*bump(t,6,1,3.5)}
  if(m==='wave'){const e=.0+1*bump(t+ph,5.2,.3,3.6),o=ln?l:r;mixA(o,o,UP,e);o[1]+=.20*sin(t*8.5)*e;o[4]+=.25*sin(t*8.5)*e;B[2].rotation.z+=(ln?-1:1)*.05*e}
  else if(m==='fist'){const e=.35+.65*bump(t+ph,3.6,.2,2.6),o=ln?l:r;mixA(o,o,FIST,e);o[0]+=.16*sin(t*12)*e;o[3]+=.20*sin(t*12)*e;B[2].rotation.x+=.06*e}
  else if(m==='hitch'){const e=1,o=ln?l:r;mixA(o,o,ROAD,e);o[1]+=.10*sin(t*2.6);o[0]+=.06*sin(t*1.7)}
  arm(B,1,l);arm(B,0,r)}

T.names=Object.keys(D.m);
T.make=(n,o={})=>{const g=new THREE.Group(),B=rig(n),m=new THREE.SkinnedMesh(geo(n),mat()),ph=o.ph===undefined?T.cnt*1.7%6.28:o.ph;T.cnt++;m.castShadow=m.receiveShadow=true;m.name='lyudi_'+n;m.add(B[0]);const I=D.m[n].b.map((b,i)=>new THREE.Matrix4().makeTranslation(...(i?b.map(x=>-x):[0,0,0])));m.bind(new THREE.Skeleton(B,I),new THREE.Matrix4());g.add(m);
  if(o.sign){const s=board();s.position.set(0,-.10+.02,.36);s.rotation.x=-.14;B[2].add(s)}
  if(n==='sid'&&!o.nobox){const s=crate();s.rotation.y=ph;g.add(s)}
  const ft=o.nobox?null:foot(n==='sid'?1.5:1);if(ft)g.add(ft);let fx=1e9,fz=0;
  let L=0,nx=rn()*3,tm=0;const u=g.userData;u.kind=n==='bab'||n==='sid'||n==='mas'?'babushka':'man';u.lyudi=n;u.bones=B;u.sitting=n==='sid';
  u.update=(dt,a)=>{dt=Math.min(dt||0,.1);tm+=dt;const e=g.matrixWorld.elements,dx=car.pos.x-e[12],dz=car.pos.z-e[14],d=Math.hypot(dx,dz);let y=0;if(ft&&Math.abs(e[12]-fx)+Math.abs(e[14]-fz)>.04){fx=e[12];fz=e[14];lay(ft,g,e)}
    // провожает Кочку взглядом
    if(d<48&&d>1){const a=Math.atan2(dx,dz)-Math.atan2(e[8],e[10]);y=Math.atan2(sin(a),cos(a));y=Math.abs(y)>2.3?0:clamp(y,-1.15,1.15)*sst(48,36,d)}L+=(y-L)*(1-Math.exp(-dt*5));
    pose(B,n,o.sign?'sign':a&&a.mode||'stand',tm,ph,L,d<14?.04*sin(tm*3):0);
    // пар изо рта, у чашки свой парок
    if((nx-=dt)<0&&g.visible){nx=2.4+rn()*1.6;const c=Math.hypot(cam.position.x-e[12],cam.position.z-e[14]);if(c<34){const f=.62/Math.max(.34,U.lv.value),k=n==='dal'||n==='sid';v.set(0,.075,.19).applyMatrix4(B[3].matrixWorld);w.set(0,.12,.55).applyQuaternion(B[3].getWorldQuaternion(q));for(let i=0;i<3;i++)emit(v.x+w.x*i*.05,v.y+i*.012,v.z+w.z*i*.05,w.x*(.7+.4*rn()),.10+.10*rn(),w.z*(.7+.4*rn()),.80*f,.86*f,.95*f,.13,.045+.02*i,.9+.3*rn(),-.12,.32);
      if(k){v.set(0,-.27,.06).applyMatrix4(B[n==='dal'?5:7].matrixWorld);emit(v.x,v.y+.09,v.z,0,.28,0,.82*f,.85*f,.92*f,.16,.04,1.2,-.15,.22)}}}};
  B[0].updateMatrixWorld(true);pose(B,n,o.sign?'sign':'stand',ph,ph,0,0);return g};T.cnt=0;
// застывшая фигура выше отметки y0: лица в окнах фур, кассирша
T.still=(n,y0,f)=>{const G=geo(n),B=rig(n),b=D.m[n].b;pose(B,n,'stand',0,0,0,0);if(f)f((l,p)=>arm(B,l,p),B);B[0].updateMatrixWorld(true);const M=B.map((x,i)=>x.matrixWorld.clone().multiply(new THREE.Matrix4().makeTranslation(...(i?b[i].map(x=>-x):[0,0,0])))),p=G.attributes.position,m=G.attributes.normal,J=G.attributes.skinIndex.array,W=G.attributes.skinWeight.array,P=[],Q=[],X=[],R=[],mp=new Map(),I=G.index.array,uv=G.attributes.uv.array,c=new V3(),d=new V3();
  const N=p.count,H=new Float32Array(N*3),K=new Float32Array(N*3);for(let i=0;i<N;i++){v.fromBufferAttribute(p,i);w.set(m.getX(i),m.getY(i),m.getZ(i)).divideScalar(127);const k=W[i*4+1]/255;c.copy(v).applyMatrix4(M[J[i*4]]).multiplyScalar(1-k);d.copy(v).applyMatrix4(M[J[i*4+1]]);c.addScaledVector(d,k);H.set([c.x,c.y,c.z],i*3);c.copy(w).transformDirection(M[J[i*4]]).multiplyScalar(1-k);d.copy(w).transformDirection(M[J[i*4+1]]);c.addScaledVector(d,k).normalize();K.set([c.x,c.y,c.z],i*3)}
  for(let i=0;i<I.length;i+=3){if((H[I[i]*3+1]+H[I[i+1]*3+1]+H[I[i+2]*3+1])/3<y0)continue;for(let e=0;e<3;e++){const a=I[i+e];let z=mp.get(a);if(z===undefined){z=P.length/3;mp.set(a,z);P.push(H[a*3],H[a*3+1],H[a*3+2]);Q.push(K[a*3],K[a*3+1],K[a*3+2]);X.push(uv[a*2]/65535,uv[a*2+1]/65535)}R.push(z)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Q,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(X,2));g.setIndex(R);return g};
// меню: пылинка у бампера, чтобы шейдеры людей собрались заранее, а не посреди дороги
let PR=null;T.prime=v=>{if(v&&!PR){PR=T.make('zap');T.cnt--;const o=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),T.mat(),1);o.setMatrixAt(0,new THREE.Matrix4());o.frustumCulled=false;PR.add(o);PR.children[0].frustumCulled=false;PR.scale.setScalar(.002);car.g.add(PR)}else if(!v&&PR){car.g.remove(PR);PR=null}};
T._={TXL,GEO,HOLD,get mat(){return mat()}};return T})();
