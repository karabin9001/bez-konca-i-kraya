// «Кочка-самолёт»: крылья на багажнике, хвост на пятой двери, винт с мотором на капоте. Модель и картинки из Blender (scan/krylo.js, scan/krylo_*.jpg; исходники w13/model/blend). window.KRYLO
// Одна сетка на 32 кости в осях машины: x влево, y вверх, z вперёд. poly.js отдаёт раскрытие, обороты и руки на руле, остальное считается тут.
// Сложены: шесть досок стопкой между крышей и полом багажника (снизу хвост, над ним правое и левое крыло, консоли загнуты внутрь). Раскрытие: доски выезжают в стороны, поднимаются к косынкам, консоли и хвост откидываются по очереди.
// take({wing,prop,blade,beam}) прячет серую заготовку; step(dt,k,s,show,fly,to) каждый кадр: to куда раскрываться, 0 или 1, ход свой; без to поза ставится сразу по k (0..1, больше 1 это упругий перехлёст), s.spin обороты, s.ix и s.iy отклонения -1..1.
window.KRYLO=typeof SCAN==='undefined'||!SCAN.krylo?null:(()=>{
const K=SCAN.krylo,T={g:null,k:0,spin:0,on:0,lamp:1/* гирлянда и концевые: 0..1 */,hide:0/* 1 прячет всё */},B={},BN=[...K.bones,['gus',[0,1.165,0]],['bar',[0,1.087,0]],['dvr',[0,.6,0]],['blA',[0,.77,2.1]],['blB',[0,.67,2.1]]],N=BN.map(b=>b[0]),PV={};for(const[n,p]of BN)PV[n]=new V3(...p);
let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647; // свой жребий: общий RND не трогаем, чтобы дорога не менялась
let G,ms=[],pts,disc,ez=0,a0=0,vL=0,wv=0,mv=0,drop=0,md=0,ls=0,rev=0,prime=0,ex=0,ey=0,puff=0,fl=0,u_=0,ot=9,pw=0;
const bin=(s,C)=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new C(a.buffer)};
// ================= КАРТИНКИ: грузятся сами, не пришла картинка, значит просто ровный цвет. В видеокарту уходят по одной ещё в меню
const TXK={};for(const a of'ab')for(const m of'dno'){const t=TXK[a+m]=new THREE.Texture();if(m==='d')t.encoding=THREE.sRGBEncoding;t.anisotropy=m==='o'?1:8;const c=document.createElement('canvas');c.width=c.height=2;const x=c.getContext('2d');x.fillStyle=m==='d'?'#8a4a34':m==='n'?'#8080ff':'#ff8c00';x.fillRect(0,0,2,2);t.image=c;t.needsUpdate=true;
  const im=new Image(),ok_=()=>{t.image=im;t.needsUpdate=true;t.up_=1},ok=()=>window.PLAV&&PLAV.later?PLAV.later(t,ok_):ok_()/* телефону картинка нужна только к концу дороги, см. plavno.js */;im.src=`scan/${typeof LEGKO!=='undefined'&&LEGKO?'m/':''}krylo_${a}_${m}.jpg?v=31`;im.decode?im.decode().then(ok,()=>{im.onload=ok}):im.onload=ok}
let tr=0;const send=()=>{const R=window.GAME&&GAME.R,t=R&&Object.values(TXK).find(t=>t.up_===1);if(t){t.up_=2;R.initTexture(t)}if(++tr<240&&Object.values(TXK).some(t=>t.up_!==2))setTimeout(send,200)};setTimeout(send,300);

// ================= СБОРКА
function build(){G=new THREE.Group();G.visible=false;car.g.add(G);
  for(const n of N){const b=B[n]=new THREE.Bone();b.name=n;b.position.copy(PV[n]);b.scale.setScalar(1)}
  const root=new THREE.Group();G.add(root);const kid=(p,c)=>{B[c].position.sub(PV[p]);B[p].add(B[c])};for(const n of N)root.add(B[n]);for(const e of'LR'){kid('in'+e,'out'+e);kid('out'+e,'ail'+e)}kid('fin','rud');kid('stab','elev');kid('mnt','prop');kid('prop','bld');kid('bld','blA');kid('bld','blB');for(const n of N)B[n].h=B[n].position.clone();
  // кости лепили вокруг своих точек, поэтому привязка у всех единичная
  const sk=new THREE.Skeleton(N.map(n=>B[n]),N.map(()=>new THREE.Matrix4()));
  for(const a of'ab'){const d=K[a],P=bin(d.p,Int16Array),n=P.length/3,J=bin(d.j,Uint8Array),A=bin(d.a,Uint8Array),j=new Uint8Array(n*4),w=new Uint8Array(n*4),bs=N.indexOf('base'),bl=N.indexOf('bld'),V=Float32Array.from(P,v=>v/K.k),own=(i,n)=>{j[i*4]=N.indexOf(n);V[i*3+1]-=PV[n].y-(n[0]==='b'&&n[1]==='l'?PV.bld.y:0)},c=new Uint8Array(n*3),g=new THREE.BufferGeometry(),S=(k,v,q,f)=>g.setAttribute(k,new THREE.BufferAttribute(v,q,f));for(let i=0;i<n;i++){j[i*4]=J[i];if(J[i]===bs){/* косынки, поперечины и петли хвоста складываются отдельно от подножки */const y=V[i*3+1],z=V[i*3+2];if(y>1.07&&z>-1.2)own(i,y<1.212&&(Math.abs(z+.62)<.022||Math.abs(z+1.10)<.022)?'bar':'gus');else if(y>.4&&z<-1.4)own(i,'dvr')}/* лопасти складываются порознь */if(J[i]===bl)own(i,V[i*3+1]>0?'blA':'blB');w[i*4]=255;c[i*3]=c[i*3+1]=c[i*3+2]=A[i]}
    S('position',V,3);S('normal',Float32Array.from(bin(d.n,Int8Array),v=>v/127),3);S('uv',Float32Array.from(bin(d.u,Uint16Array),v=>v/65535),2);S('color',c,3,true);S('skinIndex',j,4);S('skinWeight',w,4,true);g.setIndex(new THREE.BufferAttribute(bin(d.i,Uint16Array),1));
    const m=std({snow:0,skinning:true,vertexColors:true,map:TXK[a+'d'],normalMap:TXK[a+'n'],roughnessMap:TXK[a+'o'],metalnessMap:TXK[a+'o'],roughness:1,metalness:1});m.onBeforeCompile=s=>{nivL(s);s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directSpecular=min(reflectedLight.directSpecular,vec3(.7));')};
    const o=new THREE.SkinnedMesh(g,m);o.frustumCulled=false;o.castShadow=o.receiveShadow=true;G.add(o);o.bind(sk,new THREE.Matrix4());ms.push(o)}
  // огни: одна россыпь точек, места берут у костей
  {const C=[[1,.16,.06],[1,.62,.10],[.12,1,.25],[.22,.5,1],[1,.05,.03],[.05,1,.22],[1,.95,.85]],n=K.glow.length,c=[],h=[];for(const[,,k,big]of K.glow){c.push(...C[k]);h.push(c.length*.37%6.283,big)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('c',new THREE.Float32BufferAttribute(c,3));g.setAttribute('h',new THREE.Float32BufferAttribute(h,2));
   pts=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{H:{value:700},t:U.t,k:{value:0}},vertexShader:'attribute vec3 c;attribute vec2 h;uniform float H,t,k;varying vec3 q;void main(){vec4 v=modelViewMatrix*vec4(position,1.);float d=max(.6,-v.z),b=h.y,w=mix(.55+.45*smoothstep(-.5,.5,sin(t*3.4+h.x)),.30+1.1*smoothstep(.55,.9,sin(t*5.2)),b);q=c*w*k;v.xyz*=1.-.05/d;gl_Position=projectionMatrix*v;gl_PointSize=k<=.01?0.:clamp(mix(.15,.46,b)*H/d,2.,90.);}',fragmentShader:'varying vec3 q;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;gl_FragColor=vec4(q*(exp(-r*r*16.)*1.7+.30*pow(1.-r,2.))+vec3(.5)*dot(q,vec3(.33))*exp(-r*r*40.),1.);}'}));pts.frustumCulled=false;pts.renderOrder=5;G.add(pts)}
  // винт на оборотах: круг с двумя тенями лопастей и кольцами от крашеных концов
  {const cv=canvasTex(256,256,(x,w)=>{x.clearRect(0,0,w,w);const im=x.createImageData(w,w);for(let j=0;j<w;j++)for(let i=0;i<w;i++){const X=(i-127.5)/126,Y=(j-127.5)/126,r=Math.hypot(X,Y),a=Math.atan2(Y,X),k=(j*w+i)*4;if(r>1||r<.09)continue;const g=Math.pow(Math.abs(Math.cos(a+r*.5)),10),t=r>.87&&r<.94,l=r>.80&&!t,c=t?[205,40,30]:l?[226,222,210]:[168,124,80];im.data[k]=c[0];im.data[k+1]=c[1];im.data[k+2]=c[2];im.data[k+3]=255*((t?.24:l?.20:.13)+.30*g*(1-r*.4))*Math.min(1,(1-r)*22)}x.putImageData(im,0,0)});
   disc=new THREE.Mesh(new THREE.CircleGeometry(.725,40),new THREE.MeshBasicMaterial({map:cv,transparent:true,depthWrite:false,side:THREE.DoubleSide}));disc.renderOrder=4;disc.visible=false;G.add(disc)}}
// заготовка poly.js остаётся в коде запасной: файла набора нет, значит летим на серых досках
T.take=({wing,prop,blade,beam})=>{for(const w of wing){car.g.remove(w.o);w.o=new THREE.Object3D()}prop.remove(blade);prop.remove(beam);build()};

// ================= ПОЗА
const q0=new THREE.Quaternion(),q1=new THREE.Quaternion(),X=new V3(1,0,0),Y=new V3(0,1,0),Z=new V3(0,0,1),a=new V3(),b=new V3(),d=new V3(),m=new THREE.Matrix4(),AX=new V3(0,K.AB[1][0]-K.AB[0][0],K.AB[1][1]-K.AB[0][1]).normalize();
const TOP_=[1.03,-.060],SY=.085/* во сколько раз сплющены доски в стопке */,YW=[1.1225,1.0965]/* этаж левого и правого крыла */,qF=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().set(0,0,-1,0, 1,0,0,0, 0,-1,0,0, 0,0,0,1)),qI=new THREE.Quaternion();
function link(i,p,q,w,l=1){const A=B['s'+i+'a'],C=B['s'+i+'b'];d.subVectors(q,p).normalize();A.position.copy(p);A.quaternion.setFromUnitVectors(Y,d);d.negate();C.position.copy(q);C.quaternion.setFromUnitVectors(Y,d);A.scale.set(w,l,w);C.scale.set(w,l,w)}
function pose(k,s,fly){const u=clamp(k,0,1),ov=k>1?k-1:0,W=(a,b)=>sst(a,b,u),t=U.t.value,sh=fly&&!calm?1:0;
  // крыло: доска лежит под полом багажника поперёк крыши, выезжает вбок, поднимается к косынке, потом откидывается консоль. Правое чуть позже левого
  for(const e of[1,-1]){const L=e>0?'L':'R',I=B['in'+L],O=B['out'+L],g=e>0?0:.07,x=W(.03+g,.38+g),y=W(.32+g,.50+g),f=W(.44+g,.86+g),c=W(.40+g,.90),dh=.075+ov*.55+(fly?(s.ld||0)*.055:0)+sh*(.010*Math.sin(t*11+e)+.006*Math.sin(t*17.3));
    I.quaternion.setFromAxisAngle(Z,e*dh*y);I.position.set(e*lerp(-.555,.72,x),lerp(YW[e>0?0:1],K.Y0,y)+vL,-.86);I.scale.set(lerp(.79,1,W(.08+g,.38+g)),lerp(SY,1,y),1);
    O.quaternion.setFromAxisAngle(Z,e*(Math.PI*(1-f)+(ov*.5+sh*.008*Math.sin(t*13+e*2))*(f>.99?1:0)));
    B['ail'+L].quaternion.setFromAxisAngle(X,f*(e*ex*.60+sh*.02*Math.sin(t*19+e)));
    // подкосы едут под крылом, потом нижний конец щёлкает в ухо подножки
    I.updateMatrix();for(let j=0;j<2;j++){const z=j?-.29:.24,p=K.str[(e>0?0:2)+j][0];b.set(e*lerp(1.34,TOP_[0],c),TOP_[1],z).applyMatrix4(I.matrix);a.set(e*.10,TOP_[1],z).applyMatrix4(I.matrix);d.set(p[0],p[1]+vL,p[2]);a.lerp(d,c);link((e>0?0:2)+j,a,b,lerp(.22,1,y))}}
  // хвост: стабилизатор и киль выезжают назад из-под крыльев; стабилизатор опускается к двери и раздвигается, киль встаёт
  const F=B.fin,S=B.stab,r=W(.62,.94),c=W(.46,.82),f=W(.40,.78),o=W(.30,.60);
  F.quaternion.copy(qF).slerp(qI,f);if(ov)F.quaternion.setFromAxisAngle(AX,-ov*.3);F.position.set(lerp(-.055,0,f),lerp(1.083,F.h.y,f)+.10*Math.sin(f*Math.PI)+vL,lerp(lerp(-.21,-1.66,W(.10,.42)),F.h.z,f)-.10*Math.sin(f*Math.PI));F.scale.set(lerp(.12,1,f),1,1);
  B.rud.quaternion.setFromAxisAngle(Y,3.1*(1-r)-r*ez*.50);B.rud.position.copy(B.rud.h);B.rud.position.x=-.036*(1-r);
  S.quaternion.setFromAxisAngle(X,-ov*.4);S.position.set(0,lerp(1.071,S.h.y,W(.28,.54))+vL,lerp(lerp(-.935,-2.02,W(0,.33)),S.h.z,W(.40,.58)));S.scale.set(lerp(.54,1,o),lerp(.12,1,o),1);B.elev.quaternion.setFromAxisAngle(X,Math.PI*(1-c)+c*(ey*.46+sh*.015*Math.sin(t*15)));
  // упоры стабилизатора лежат на бампере под номером
  S.updateMatrix();for(let j=0;j<2;j++){const e=j?-1:1,p=K.str[4+j][0],q=W(.52,.86);b.set(e*.62,-.055,-.288).applyMatrix4(S.matrix);d.set(e*.03,p[1]+.01+vL,p[2]);b.lerpVectors(d.clone(),b,q);a.set(p[0],p[1]+vL,p[2]);link(4+j,a,b,lerp(.7,1,q))}
  // косынки у багажника поднимаются первыми, поперечины лежат под стопкой
  {const q=W(0,.22),z=W(.30,.50);B.gus.scale.set(1,lerp(.22,1,q),1);B.gus.position.y=PV.gus.y+vL;B.bar.scale.set(lerp(.86,1,z),lerp(.16,1,z),1);B.bar.position.y=lerp(1.060,PV.bar.y,z)+vL;B.dvr.scale.setScalar(u>.12?1:1e-5);B.dvr.position.y=PV.dvr.y+vL/* петли хвоста сняты с двери, пока он в стопке */}
  B.base.position.y=vL;if(!wv)for(const n of['base','inL','inR','fin','stab','s0a','s0b','s1a','s1b','s2a','s2b','s3a','s3b','s4a','s4b','s5a','s5b','gus','bar','dvr'])B[n].scale.setScalar(1e-5);else B.base.scale.setScalar(1);
  // лопасти: на ходу сложены назад вдоль капота, с оборотами распахиваются
  for(const n of['blA','blB']){const e=n==='blA'?1:-1,q=sst(0,1,pw);B[n].rotation.x=-e*1.50*(1-q);B[n].position.y=e*lerp(.105,.05,q)}
  // мотор: на оборотах мелко трясётся
  const M=B.mnt,j=calm?0:Math.min(1,T.spin/30);M.position.copy(M.h);M.position.y+=drop+.0022*j*Math.sin(t*61);M.rotation.set(drop*.35,0,.004*j*Math.sin(t*47));M.scale.setScalar(mv?1:1e-5)}
function lights(){const p=pts.geometry.attributes.position,k=T.lamp*sst(.55,1,T.k)*(wv?1:0)*(ls>0?+(Math.sin(ls*55)>-.2):1);pts.visible=k>.01;pts.material.uniforms.k.value=k*lerp(.55,1,WX.nt);if(!pts.visible)return;pts.material.uniforms.H.value=pt.mesh.material.uniforms.H.value;
  const Mx={};K.glow.forEach(([n,q],i)=>{let x=Mx[n];if(!x){const o=B[n];o.updateMatrix();x=Mx[n]=new THREE.Matrix4().copy(o.matrix);if(o.parent.isBone){o.parent.updateMatrix();x.premultiply(o.parent.matrix)}}a.set(q[0]-0,q[1],q[2]);a.x-=PV[n].x;a.y-=PV[n].y;a.z-=PV[n].z;a.applyMatrix4(x);p.setXYZ(i,a.x,a.y,a.z)});p.needsUpdate=true}

// ================= ПИТ-СТОП 3: крылья прилетают вместе с багажником, винт с мотором садится на капот, когда камера обошла к носу
const at=(x,y,z)=>a.set(x,y+(window.AZS&&AZS.up||0),z).applyQuaternion(car.q).add(car.pos);
function pit(){const I=PIT._;if(PIT.on!==3){if(md){md=0;vL=drop=0}return false}const t=I.t,E=I.ev,R=E.find(e=>e.k==='rack'),tc=E.length?E[E.length-1].b:.5,t0=tc+(I.short?.20:.55),F=.30,out=t>I.te-.62;
  if(R){wv=R.s>0?1:0;vL=R.s===1&&GARAGE.P?GARAGE.P.rack.position.y:0}else{wv=t>tc?1:0;vL=0}
  if(md<2)md=1;mv=t>=t0||out?1:0;const u=out?1:clamp((t-t0)/F,0,1);drop=(1-u*u)*1.7;
  if(md===1&&u>=1){md=2;rev=26;puff=1.1;I.S.v-=1.15;I.S.q+=.7;sfx('clunk',.95);sfx('bump',.7);if(DEMO._.tone){DEMO._.tone(1240,1210,.55,.07,4200,'sine');DEMO._.tone(120,50,.26,.34,300,'sine');DEMO._.tone(46,120,.9,.20,520,'sawtooth',15)}/* камеру не трясём: тряска берёт числа из общей случайности и сдвигает лес */for(let q=0;q<34;q++){at((rn()-.5)*.6,.60,1.2+(rn()-.5)*.7);emit(a.x,a.y,a.z,(rn()-.5)*6,.6+rn()*3,(rn()-.5)*6,2.6,1.5,.45,1,.022+rn()*.035,.5+rn()*.5,9,.02)}}
  return true}

// ================= ШАГ
// ход раскрытия: на обрыве выскакивают за 0,28 с, в погоне раскладываются по очереди за 0,85 с, убираются за 0,45 с
const move=(dt,to,fly)=>{if(!dt){u_=to;ot=9;return u_}if(to){if(u_<1){u_=Math.min(1,u_+dt/(fly?.40:TRIAL.st===1?.28:.85));if(u_>=1){ot=0;latch(0)}}}else if(u_>0){u_=Math.max(0,u_-dt/.45);if(!u_)latch(1)}ot+=dt;return u_+(u_>=1&&ot<1.2?.15*Math.exp(-ot*6)*Math.sin(ot*15):0)};
// щелчок замков; когда стопка захлопнулась, из-под багажника выбивает снег
const latch=sh=>{if(!G.visible)return;sfx('clunk',sh?.9:.6);if(sh)for(let i=0;i<26;i++){const e=i&1?1:-1;a.set(e*.60,1.11,-.1-rn()*1.3).applyQuaternion(car.q).add(car.pos);b.set(e*(1+rn()*2.2),.5+rn()*1.4,0).applyQuaternion(car.q).addScaledVector(car.v,.8);emit(a.x,a.y,a.z,b.x,b.y,b.z,.62,.68,.78,.7,.05+rn()*.09,.5+rn()*.4,4,.2)}};
T.step=(dt,k,s,show,fly,to)=>{if(!G)return;const ny=NY.on,menu=state==='menu';if(to!==undefined)k=move(dt,to,fly);
  // шейдеры собираются в меню: набор на миг рисуется пылинкой внутри машины
  if(menu&&ny&&prime<8){prime++;wv=mv=1;vL=drop=0;pose(1,s,0);G.visible=true;G.scale.setScalar(.002);pts.visible=disc.visible=true;pts.material.uniforms.k.value=.02;return}if(prime&&prime<99){prime=99;G.scale.setScalar(1)}
  const p=ny&&!menu&&window.PIT&&pit();if(!p){wv=mv=1;vL=drop=0}G.visible=!!(p?wv||mv:show&&ny&&!menu)&&!T.hide;if(!G.visible){T.k=T.spin=rev=puff=0;return}
  const pk=T.k;T.k=k;if(pk<.55&&k>=.55)ls=.5;ls=Math.max(0,ls-dt);
  const r=p?Math.min(.05,1/60):dt;rev=rev>.2?rev*Math.exp(-r*1.5):0;T.spin=Math.max(s.spin||0,rev);a0=(a0+T.spin*r)%6.2832;{const g=T.spin>1.5||fly||(to===undefined?k>.05:to>0)?1:0;pw=dt?clamp(pw+(g?dt/.22:-dt/.55),0,1):g;if(!g){const q=Math.round((a0-Math.PI/2)/Math.PI)*Math.PI+Math.PI/2;a0+=(q-a0)*(dt?1-Math.exp(-dt*7):1)}}puff-=r;if(p&&puff>0&&rn()<.5){at(-.33,.80,1.66);emit(a.x,a.y,a.z,(rn()-.5)*.6-.4,.8+rn()*.6,(rn()-.5)*.6,.16,.16,.17,.6,.10+rn()*.10,1.1,-.5,1.6)}
  const e=1-Math.exp(-dt*14);ex+=((fly?clamp(s.ea||0,-1,1):0)-ex)*e;ez+=((fly?clamp(s.iz||0,-1,1):0)-ez)*e;ey+=((fly?clamp(s.iy||0,-1,1):0)-ey)*e;
  pose(k,s,fly);const fast=T.spin>=30;B.prop.rotation.z=a0;B.bld.scale.setScalar(fast?1e-5:1);disc.visible=fast&&mv>0;if(fast){fl=(fl+dt*3.1)%6.2832;disc.position.set(0,PV.prop.y,PV.prop.z);disc.rotation.z=fl;disc.material.color.setScalar(lerp(1,.42,WX.nt))}lights()};
T._={B,ms,get G(){return G},get wv(){return wv},get mv(){return mv},get drop(){return drop}};return T})();
