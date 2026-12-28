// Свет в воздухе: мигалки, гирлянды, фонари, посох и встречные фары светят в морозный воздух, в лесу между стволами стоят столбы солнца или луны,
// в деревне от окон на снегу у дороги лежат тёплые пятна. window.SVET. Работает только при post.q>0 и не на телефоне: там стоимость ноль.
// Воздух считает проход mA_ в post.js. Свет источника вдоль луча берём готовой формулой, а не шагами: поэтому без зерна и дёшево.
window.SVET=(()=>{
const S={k:1,on:!(typeof LEGKO!=='undefined'&&LEGKO)},N=6,V4=THREE.Vector4,arr=()=>({value:Array.from({length:N},()=>new V4())});
// A: место и дальность ореола; E: полуось нити и провис (меньше нуля — фонарь, светит вниз); C: цвет и мягкость сердцевины
const u=S.u={svN:{value:0},svA:arr(),svE:arr(),svC:arr(),svS:{value:null},svM:{value:new THREE.Matrix4()},svK:{value:new V4()},svD:{value:new THREE.Vector3(0,1,0)}};
S.gl=`uniform float svN;uniform vec4 svA[${N}],svE[${N}],svC[${N}],svK;uniform vec3 svD;uniform sampler2D svS;uniform mat4 svM;
vec3 sv_(vec3 o,vec3 d,float D,float t){vec3 s=vec3(0.),g=vec3(0.);float ws=0.;for(int i=0;i<${N};i++){if(float(i)>=svN)break;vec3 w=svA[i].xyz-o,E=svE[i].xyz;float R=svA[i].w,k=svE[i].w,b=dot(w,d);vec3 q=w-d*b;
  if(k>0.){vec3 e=E-d*dot(E,d);float a=clamp(-dot(e,q)/max(dot(e,e),.01),-1.,1.);w+=E*a;w.y-=k*(1.-a*a);b=dot(w,d);q=w-d*b;}
  float h2=dot(q,q),f=1.-h2/(R*R);if(f<=0.)continue;float r=svC[i].w,h=sqrt(h2+r*r),I=(atan((D-b)/h)+atan(b/h))/h*f*f*f;vec3 p=d*clamp(b,0.,D);
  if(k<0.){vec3 c=p-w;I*=.22+.95*smoothstep(.30,.92,-c.y/(length(c)+.05));}
  vec3 c=svC[i].rgb*I;s+=c;float l=c.r+c.g+c.b;g+=(o+p)*l;ws+=l;}
 // клубы снежной пыли: узор привязан к месту, а не к экрану
 if(ws>.004){g/=ws;s*=.70+.60*fb(vec2(g.x+g.y*.6,g.z-g.y*.5)*.30+vec2(t*.16,-t*.06));}return s;}
// столбы света: сколько воздуха вдоль луча видит солнце. Карта теней та же, что у сцены. Ближе одиннадцати метров почти не копим: своя машина остаётся яркой
vec3 svR_(vec3 o,vec3 d,float D,float n){float L=min(D,34.),st=L/float(svNS),a=0.,W=0.;vec3 X=normalize(vec3(-svD.z,0.,svD.x)),Y=cross(svD,X);for(int i=0;i<svNS;i++){float l=st*(float(i)+n);vec3 p=o+d*l,q=(svM*vec4(p,1.)).xyz;vec2 e=smoothstep(0.,.06,q.xy)*smoothstep(1.,.94,q.xy);
  float z=dot(texture2D(svS,q.xy),vec4(5.93718141e-8,1.51991844e-5,.00389099121,.99609375));float g=e.x*e.y*st*exp(-l*.045)*smoothstep(1.,11.,l);W+=g;/* просветы между макушками: узор стоит поперёк света, поэтому тянется столбом */if(q.z-.002<z)a+=g*smoothstep(.44,.74,vn(vec2(dot(p,X),dot(p,Y))*vec2(.40,.24)));}/* открытое место дало бы ровную муть: полный свет приглушаем, а столбы между тенями остаются */float m=a/max(W,.01);return svK.rgb*W*m*m*2.6/(1.+2.2*m*m);}
`;
const P=[];let n=0;const o3=new THREE.Vector3(),fw=new THREE.Vector3(),M_=()=>({s:0,a:new Array(12).fill(0)});
let cx_=0,cy_=0,cz_=0,tn_=1.2,id_=null;/* чей свет: по нему место в шестёрке держится за источником */
// кандидат: место, дальность ореола R, полуось и провис, цвет, мягкость r, с какого расстояния не нужен
function add(x,y,z,R,ex,ey,ez,k,r,g,b,q,far,im=1){const lz=ez*ez>100?clamp((cz_-z)/ez,-1,1):0/* длинная нить: расстояние до ближнего её места */,dx=x+ex*lz-cx_,dy=y-cy_,dz=z+ez*lz-cz_,d=Math.hypot(dx,dy,dz);if(d>far)return;const L=R+Math.hypot(ex,ey,ez)*.6,v=dx*fw.x+dy*fw.y+dz*fw.z;if(v<-L)return;
  // у самой камеры ореол не заливает кадр, за спиной и вдали гаснет заранее
  const f=(1-sst(far*.62,far,d))*(lz?1-lz*Math.sign(ez*fw.z)*.5-.5>.02?sst(0,.2,.5-.5*lz*Math.sign(ez*fw.z)):0:sst(-L,L*.35,v))*lerp(.35,1,sst(R*.5,R*2,d));if(f<.004)return;/* вне кадра по сторонам места не занимает; оценка сходит на нет плавно */const ed=1-sst(0,7,Math.sqrt(Math.max(0,d*d-v*v))-L-Math.abs(ex)*.4-Math.max(v,0)*tn_);if(ed<=0)return;const c=P[n]||(P[n]=M_()),a=c.a;c.id=id_;n++;a[0]=x;a[1]=y;a[2]=z;a[3]=R;a[4]=ex;a[5]=ey;a[6]=ez;a[7]=k;a[8]=r*f;a[9]=g*f;a[10]=b*f;a[11]=q;c.s=(r+g+b)*f*R/(6+d)/q*ed*im}
// мигалки: красный и синий в такт балке на крыше, но мягкой волной, без чёрных провалов
function flash(g,on,p){if(!on||!g.visible)return;id_=g;const e=g.matrixWorld.elements,u=g.userData,h=u.hgt||1.75,x=e[12]+e[4]*h,y=e[13]+e[5]*h+.1,z=e[14]+e[6]*h,a=calm?.45:.18+.82*Math.abs(Math.sin(p*6.2832)),d=Math.hypot(x-car.pos.x,z-car.pos.z),k=a*lerp(.30,1,sst(5,26,d))*air*lerp(.35,1,on_)*.55;
  p<.5?add(x,y,z,8.5,0,0,0,0,k,k*.05,k*.03,.55,230):add(x,y,z,8.5,0,0,0,0,k*.05,k*.20,k*1.15,.55,230)}
let on_=0,air=0,hit=0,hk=0;const GIR=new Map(),GY=new Map();
const HW_=[1,.86,.66];
S.gather=()=>{n=0;const T=U.t.value;on_=sst(.2,.6,WX.nt);const wet=Math.max(WX.fall,WX.mist,WX.rain*.6);air=(.42+.58*sst(0,.45,wet))*S.k;const nyx=NY.on,dk=NY.on?NY.GU.gz.value:-1e9;
  if(on_>.02){const k0=on_*air,z0=cz_;
    for(const l of LAMPS){if(l.off||l.nev||l.y===0||Math.abs(l.z-z0)>150)continue;
      let g=GIR.get(l);if(g===undefined){g=l.nt_&&l.i===2.2&&Math.abs(l.x-cx(l.z))<.01?1:l.fire?2:l.y-height(l.x,l.z)<3.4?3:l.ny&&Math.hypot(l.x-cx(l.z)+9.4,l.z-PZC[0])<8?5/* огни самой ёлки: у неё свой ореол */:4;GIR.set(l,g)}id_=l;
      if(g===1){if(l.z<dk&&!(l.z>NY.GU.lit.value.x&&l.z<NY.GU.lit.value.y))continue;const k=k0*.066*(1+NOTES.glow*.8)*lerp(.26,1,sst(12,58,Math.abs(l.z-z0))),w=l.z>PZ1&&l.z<PZ1+40?12.4:8.9;let y=GY.get(l);if(y===undefined)GY.set(l,y=(base(l.z,w)+base(l.z,-w))/2+6.75)/* концы нити висят над кюветами, ниже середины дороги */;add(l.x,y,l.z,3.9,w,0,0,1,k*lerp(l.c[0],1,.5),k*lerp(l.c[1],.52,.7),k*lerp(l.c[2],.14,.8),.8,170)}
      else if(g===5)continue;else if(g===2){const f=calm?.8:.86+.14*Math.sin(T*9+Math.sin(T*5)*2),k=k0*.10*f;add(l.x,l.y+.2,l.z,5,0,.5,0,.001,k,k*.42,k*.10,.6,120)}
      else{const c=l.c||HL_,i=(l.i||3)*(g===3?.028:.046)*k0;g===3?add(l.x,l.y,l.z,3.2,0,0,0,0,c[0]*i,c[1]*i,c[2]*i,.42,75):add(l.x,l.y,l.z,l.i&&l.i<2.5?5.5:8.5,0,0,0,-1,c[0]*i,c[1]*i,c[2]*i,.5,130,.6)}}
    if(nyx){id_=PZC;const s=PZC[0],x=cx(s)-9.4;if(s>dk)add(x,base(s,-9.4)+4.4,s,8,0,3.6,0,.001,k0*.16,k0*.090,k0*.034,2.4,170)/* ёлка на площади */}}
  if(nyx&&on_>.02)for(const q of NY.niti||[]){const[a,b,sg]=q;id_=q;if(a.z<dk||Math.min(a.z,b.z)>cz_+130||Math.max(a.z,b.z)<cz_-20)continue;const k=on_*air*(sg?.040:.044)*lerp(.55,1,sst(8,40,Math.abs((a.z+b.z)/2-cz_)))*(1+NOTES.glow*.8);add((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,3.4,(b.x-a.x)/2,(b.y-a.y)/2,(b.z-a.z)/2,sg||1.6,k,k*.54,k*.17,.62,120,sg?1.6:1)}
  const low=Math.max(on_,WX.mist*.7,WX.rain*.35,WX.fall*.45);
  if(low>.02)for(const t of traffic){id_=t;if(t.park&&!t.lit||!t.g.visible||Math.abs(t.z-cz_)>120)continue;const s=Math.sin(t.yaw),q=Math.cos(t.yaw),dx=cx_-t.x,dz=cz_-t.z,d=Math.hypot(dx,dz)||1,f=(dx*s+dz*q)/d;if(f<.05)continue;const L=t.hl+.15,k=low*air*.060*sst(.05,.9,f)*lerp(.16,1,sst(7,30,d))/* рядом свои блики фар и так яркие */,w=t.hw*.62;add(t.x+s*L,t.g.position.y+.75,t.z+q*L,3.8,q*w,0,-s*w,.001,k*HW_[0],k*HW_[1],k*HW_[2],.5,120)}
  for(const g of window.MIGA||[]){const p=g.userData.sir;if(p>=0&&p<1&&g.parent&&g.parent.visible)flash(g,1,p)}
  // посох Деда: он за полкилометра и ростом с дом, поэтому ореол и дальность от роста
  hit=Math.max(hit*Math.exp(-dt_*3.2),hk);hk=0;const m=nyx&&NY.mor;id_=m;if(m&&m.visible){const h=m.scale.y,p=m.userData.uni.tipW.value,d=Math.hypot(p.x-cx_,p.y-cy_,p.z-cz_),R=h*(.50+.30*hit),k=(.24+1.8*hit)*lerp(.30,1,WX.nt)*S.k*(calm?.8:.9+.1*Math.sin(T*1.7))*sst(h*.35,h*1.6,d);add(p.x,p.y,p.z,R,0,0,0,0,k*.34*h*.02,k*.66*h*.02,k*1.05*h*.02,h*.030,2600)}};
let HL_=[1,.52,.16],dt_=0,lt=0,wp_=0;
// в кадр идут шесть самых заметных. Место держится за источником: новый разгорается за четверть секунды, уступивший за столько же гаснет, поэтому ничего не мигает
const SL=Array.from({length:N},()=>({id:null,v:0,p:null,t:0}));let rt_=0;
function slots(mx){const t=performance.now(),d=(t-rt_)/1000,far=Math.hypot(cx_-SL.x,cy_-SL.y,cz_-SL.z)>12;rt_=t;SL.x=cx_;SL.y=cy_;SL.z=cz_;const snap=d>.3||far;
  for(const q of SL){q.p=null;q.t=0;if(snap)q.id=null}for(let i=0;i<n;i++)for(const q of SL)if(q.id===P[i].id&&q.id){q.p=P[i];P[i].s*=1.35;break}for(const q of SL)if(!q.p)q.id=null;
  for(let i=0;i<Math.min(n,mx);i++){let b=i;for(let j=i+1;j<n;j++)if(P[j].s>P[b].s)b=j;const c=P[b];P[b]=P[i];P[i]=c;let q=SL.find(q=>q.id===c.id);if(!q){q=SL.find(q=>!q.id);if(q){q.id=c.id;q.p=c;q.v=0}}if(q)q.t=1}
  let m=0;for(const q of SL){if(!q.id)continue;q.v=snap?1:clamp(q.v+(q.t?d:-d)*4,0,1);if(!q.t&&q.v<=0){q.id=null;continue}const a=q.p.a,f=q.v*q.v*(3-2*q.v);u.svA.value[m].set(a[0],a[1],a[2],a[3]);u.svE.value[m].set(a[4],a[5],a[6],a[7]);u.svC.value[m].set(a[8]*f,a[9]*f,a[10]*f,a[11]);m++}u.svN.value=m}
S.step=(cam,o,R)=>{u.svN.value=0;u.svK.value.w=0;if(!S.on||!S.k||typeof WX==='undefined'||typeof traffic==='undefined'||!window.NY)return;if(!wp_){wp_=1;const p=NY.pop;NY.pop=(r,g,b,k)=>{p(r,g,b,k);if(b>=r)S.pulse(k)}/* вспышка чуда: посох ударил */}const T=U.t.value;dt_=clamp(T-lt,0,9);lt=T;cam.getWorldDirection(fw);const e=cam.matrixWorld.elements;cx_=e[12];cy_=e[13];cz_=e[14];tn_=Math.tan(cam.fov*.00873)*Math.hypot(1,cam.aspect);S.gather();slots(post.lo?4:N);rays(o)};
// столбы: только в лесу, где есть чему заслонять; в чистом поле была бы ровная муть
function rays(o){const s=typeof sun!=='undefined'&&sun&&sun.shadow;if(!s||!s.map||!sun.castShadow||!R_on())return;const z=cz_,w=wood(z)*(1-sst(10,24,cy_-height(cx_,cz_)));if(w<.01)return;const q=sun.intensity*w*S.k*lerp(1,.6,WX.mist);
  u.svS.value=s.map.texture;u.svM.value.copy(s.matrix);u.svD.value.copy(SUND);const k=q*lerp(.092*(1+1.1*WX.snow*lerp(.2,1,sst(.14,.25,SUND.y))),.100,WX.nt)*lerp(.4,1,sst(.05,.25,SUND.y));if(k<.0002)return;u.svK.value.set(sun.color.r*k,sun.color.g*k,sun.color.b*k,1)}
const R_on=()=>S.rays!==false,wood=S.wood=z=>Math.max(sst(4288,4330,z)*(1-sst(4742,4778,z)),0);
// --- тёплые пятна на снегу в деревне: от окон до самой дороги и под гирляндой на заборе. Ламп не добавляет: это наклейка по рельефу, свет в ней считан заранее
let pm=null,PL=null;
function lay(BK,s0,u0,sd,W,D,nx,nz,kd,sd2){const z0=Math.floor(s0/160),B=BK.get(z0)||BK.set(z0,{P:[],A:[],I:[]}).get(z0),b=B.P.length/3;
  for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){const a=(i/nx-.5)*W,v=j/nz,z=s0+a,x=cx(z)+sd*(u0-v*D);B.P.push(x,height(x,z)+.06,z);B.A.push(a,v,kd,sd2)}
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const a=b+i*(nz+1)+j,c=a+nz+1;B.I.push(a,a+1,c,c,a+1,c+1)}}
function bake(){PL=[];pm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-8,extensions:{derivatives:true},uniforms:{k:{value:0},g:{value:0},gz:{value:-1e9}},
  vertexShader:'attribute vec4 a;varying vec4 q;varying vec3 w;varying float d;void main(){q=a;w=position;vec4 v=modelViewMatrix*vec4(position,1.);d=-v.z;gl_Position=projectionMatrix*v;}',
  // q: вдоль дороги в метрах, поперёк 0 у дома и 1 у дороги, вид пятна (0 окна, 1 гирлянда), номер дома
  fragmentShader:`uniform float k,g,gz;varying vec4 q;varying vec3 w;varying float d;float h(vec2 p){return fract(sin(dot(p,vec2(12.7,78.3)))*4375.5);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
void main(){float n=.62+.38*vn(w.xz*vec2(1.7,1.3))+.30*(vn(w.xz*5.1)-.5),v=q.y;vec3 c;if(q.z<.5){float s=0.;for(int i=0;i<3;i++){float e=fract(q.w*(1.7+float(i)*2.3)),o=(float(i)-1.)*2.5+(e-.5)*.7,r=.62+v*1.15,x=(q.x-o*(1.+v*.55))/r;s+=(.55+.45*e)*exp(-x*x*x*x)*(.80+.20*smoothstep(.02,.16+.2*v,abs(x)));}
  c=vec3(1.,.51,.12)*s*smoothstep(0.,.10,v)*pow(1.-v,1.25)*k;}
 else{float m=q.x*.85+q.w*7.;vec3 l=.5+.5*cos(vec3(0.,2.1,4.2)+m*1.9+vn(vec2(m,3.))*4.);c=mix(vec3(1.,.55,.14),l*vec3(1.,.62,.60),.36)*exp(-v*3.6)*(1.-v)*g*step(gz,w.z);}
 /* на гребне и у обочины пятно видно с ребра: там оно сходилось в рыжий кант */float e_=abs(dot(normalize(cross(dFdx(w),dFdy(w))),normalize(cameraPosition-w)));gl_FragColor=vec4(c*n*smoothstep(.03,.15,e_)*(1.-smoothstep(150.,240.,d)),0.);}`});
  const BK=new Map();let i=0;for(const c of chunks)for(const o of c.props||[])if(/^(dacha|izba)/.test(o.name)){const s=o.position.z,u=o.position.x-cx(s),a=Math.abs(u);if(a<19||a>36)continue;const f=Math.min(a-9,15);lay(BK,s,f,Math.sign(u),15,f-5.9,15,11,0,++i*.37%1)}
  for(const[a,b,sd,u]of WALLS){if(u>20||u<8||b-a<8)continue;for(let s=a;s<b-.5;s+=16){const e=Math.min(s+16,b);lay(BK,(s+e)/2,u-.12,sd,e-s,5,Math.ceil((e-s)/1.6),5,1,(s-a)/16*1.94)}}
  for(const[k,B]of BK){const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(B.P,3));G.setAttribute('a',new THREE.Float32BufferAttribute(B.A,4));G.setIndex(B.I);const o=new THREE.Mesh(G,pm);o.name='svetPyatna';o.renderOrder=2;o.visible=false;scene_.add(o);PL.push({o,z:(k+.5)*160})}
  /* один раз нарисовать невидимым при загрузке: шейдер соберётся заранее */const f=PL[0];if(f){f.o.frustumCulled=false;f.o.onAfterRender=()=>{f.o.frustumCulled=f.ok=true;f.o.onAfterRender=()=>{}}}}
S.pool=()=>{if(!S.on)return;if(!PL){if(!window.PROPS||typeof scene_==='undefined'||!scene_)return;bake()}const q=post.q>0&&S.k>0,n=sst(.12,.7,WX.nt)*S.k;pm.uniforms.k.value=n*lerp(.07,S.kw,WX.snow);pm.uniforms.g.value=n*(NY.on?lerp(.05,S.kg,WX.snow)*(1+NOTES.glow*.6):0);pm.uniforms.gz.value=NY.on?NY.GU.gz.value:-1e9;const z=cam.position.z;for(const p of PL)p.o.visible=q&&(n>.002&&Math.abs(p.z-z)<330||p===PL[0]&&!p.ok)};S.kw=.44;S.kg=.34;
S.pulse=k=>{hk=Math.max(hk,k)};
S.dbg=()=>({n:u.svN.value,c:n,k:+u.svK.value.w,s:P.slice(0,u.svN.value).map(p=>[p.a[3],p.a[2]|0,+p.s.toFixed(4)].join(':'))});
return S})();
