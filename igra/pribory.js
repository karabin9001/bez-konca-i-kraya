// Живые приборы на торпеде: слева тахометр, справа спидометр. window.PRIB
// Прежние циферблаты вместе со стрелками запечены в картинку салона, поэтому сверху лежат два своих круга: одна сетка, один вызов рисования.
// Циферблат рисуется один раз холстом. Стрелки, их тень и колпачок считает шейдер по двум углам, каждый кадр в видеокарту уходит один uniform. Торпеду, руль и руки не трогаем.
// Спидометр ходит за той же величиной, что и прибор на экране (game.js hud), тахометр за car.rpm: по нему же поёт мотор.
window.PRIB=(()=>{
const LK=typeof LEGKO!=='undefined'&&!!LEGKO,RM=matchMedia('(prefers-reduced-motion:reduce)').matches,F='"Sofia Sans Extra Condensed","Arial Narrow",sans-serif',TAU=Math.PI*2;
const SW=Math.PI*5/6,VM=200,NM=7;// шкалы от -150 до 150 градусов: 0..200 км/ч, 0..7 тысяч. На такой шкале первые 130 км/ч видны между рукавами
const VE=220,NE=7.15;// упоры: за двумястами стрелка ложится на «ой», прямо вниз
const P={v:0,n:0,a:[0,0],lit:0,frames:0,m:null,mat:null},uP={value:new THREE.Vector4(-SW,-SW,0,0)};
const va=v=>-SW+2*SW*v/VM,na=n=>-SW+2*SW*n/NM;

// ================= ЦИФЕРБЛАТЫ: единица это радиус круга, угол от верха по часовой
let cv=null,tx=null;const Q=LK?256:512,K=.98;
const at=(a,r)=>[Math.sin(a)*r,-Math.cos(a)*r];
function face(g,i){const cr='#f7f1dc',rd='#f0341c',U=Q/2*K;g.save();g.beginPath();g.rect(i*Q,0,Q,Q);g.clip();g.translate((i+.5)*Q,Q/2);g.scale(U,U);
 const tick=(a,r,l,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(...at(a,r));g.lineTo(...at(a,r-l));g.stroke()},
  // буквы рисуем крупно и уменьшаем: у холста мелкий кегль дрожит
  t=(s,x,y,z,c,w=800)=>{g.save();g.translate(x,y);g.scale(.01,.01);g.font=`${w} ${z*100}px ${F}`;g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle=c;g.fillText(s,0,z*34);g.restore()};
 {const q=g.createRadialGradient(0,-.1,.1,0,0,1.02);q.addColorStop(0,'#17171a');q.addColorStop(.75,'#101012');q.addColorStop(1,'#070708');g.fillStyle=q;g.fillRect(-1.1,-1.1,2.2,2.2)}
 g.lineCap='butt';
 if(!i){// тахометр
  g.strokeStyle=rd;g.lineWidth=.055;g.beginPath();g.arc(0,0,.945,na(5.5)-Math.PI/2,na(7)-Math.PI/2);g.stroke();
  for(let k=0;k<=14;k++){const b=!(k%2),a=na(k/2),r=k>=11;tick(a,.965,b?.15:.09,b?.044:.026,r?rd:cr);if(b)t(k/2,...at(a,.63),.36,r?rd:cr)}
  flake(g,0,-.29,.135);t('×1000',0,.37,.23,cr)}
 else{const st=LK?40:20;// на телефоне цифр вдвое меньше, зато крупные
  for(let v=0;v<=VM;v+=10){const b=!(v%20);tick(va(v),.965,b?.15:.09,b?.044:.026,cr)}
  for(let v=0;v<=VM;v+=st){const z=LK?.36:v>99?.27:.30;t(v,...at(va(v),LK?.61:v>99?.645:.655),z,cr)}
  g.strokeStyle=rd;g.lineWidth=.055;g.beginPath();g.arc(0,0,.945,va(204)-Math.PI/2,va(VE+5)-Math.PI/2);g.stroke();t('ой',...at(va(VE),.72),.24,rd);
  vani(g,0,LK?-.25:-.28,LK?.15:.18);t('км/ч',0,.37,.23,cr)}
 g.restore()}
function flake(g,x,y,r){g.save();g.translate(x,y);g.strokeStyle='#4aa0f0';g.lineWidth=r*.2;g.lineCap='round';for(let i=0;i<6;i++){g.rotate(TAU/6);g.beginPath();g.moveTo(0,0);g.lineTo(0,-r);for(const[f,l]of[[.52,.36]])for(const s of[-1,1]){g.moveTo(0,-r*f);g.lineTo(s*r*l*.8,-r*(f+l*.7))}g.stroke()}g.restore()}
// «Кочка» на санном полозе: те же штрихи, что на кузове и в прежней картинке салона
const podsk=new Path2D('M14 150L45 150A14.03 14.03 0 0 0 57.15 142.98L67.53 125.02A34.03 34.03 0 0 1 126.47 125.02L136.85 142.98A14.03 14.03 0 0 0 149 150L186 150A10 10 0 0 1 186 170L149 170A34.03 34.03 0 0 1 119.53 152.98L109.15 135.02A14.03 14.03 0 0 0 84.85 135.02L74.47 152.98A34.03 34.03 0 0 1 45 170L14 170A10 10 0 0 1 14 150Z M91 59A40 40 0 0 1 171 59A40 40 0 0 1 91 59Z M108.5 59A22.5 22.5 0 0 0 153.5 59A22.5 22.5 0 0 0 108.5 59Z M121.5 59A9.5 9.5 0 0 1 140.5 59A9.5 9.5 0 0 1 121.5 59Z M38 35.25L73 35.25A7.25 7.25 0 0 1 73 49.75L38 49.75A7.25 7.25 0 0 1 38 35.25Z M24 65.75L70 65.75A7.25 7.25 0 0 1 70 80.25L24 80.25A7.25 7.25 0 0 1 24 65.75Z');
function vani(g,x,y,h){const k=h*1.75/151;g.save();g.translate(x,y);g.scale(k,k);g.translate(-100,-94.5);g.fillStyle='#ffb52e';g.fill(podsk);g.restore()}
function art(){const g=cv.getContext('2d');g.setTransform(1,0,0,1,0,0);face(g,0);face(g,1);if(tx)tx.needsUpdate=true}

// ================= СЕТКА: два круга на месте прежних. Оси щитка взяты из файла, которым собран салон (w10/vani/blend/salon_int.py, TD)
function geo(){const O=[.411,.4905,.4085],D=.052,R=.0440,H=.0027,N=56,p=[],n=[],u=[],ix=[];for(let i=0;i<2;i++){const c=i?D:-D,b=p.length/3,put=(x,y)=>{p.push(O[0]-c-x*R,O[1]+.958*y*R+.287*H,O[2]+.287*y*R-.958*H);n.push(0,.287,-.958);u.push((i+.5+.5*K*x)/2,.5+.5*K*y)};put(0,0);for(let k=0;k<N;k++){const a=k/N*TAU;put(Math.cos(a),Math.sin(a));ix.push(b,b+1+k,b+1+(k+1)%N)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);return g}

// ================= ШЕЙДЕР: свет как у всей обивки (car.js cabin), сверху стрелки и подсветка
const MAP=`
float pK=step(.5,vUv.x);vec2 pP=(vec2(fract(vUv.x*2.),vUv.y)*2.-1.)/${K};vec2 pX=dFdx(vUv),pY=dFdy(vUv);float pw=.5*(length(dFdx(pP))+length(dFdy(pP)))+1e-5;
// четыре пробы внутри точки экрана на уровень резче: цифры в девять точек высотой не расплываются
vec4 pT=mapTexelToLinear((texture2D(map,vUv+pX*.125+pY*.375,-1.)+texture2D(map,vUv-pX*.125-pY*.375,-1.)+texture2D(map,vUv+pX*.375-pY*.125,-1.)+texture2D(map,vUv-pX*.375+pY*.125,-1.))*.25);
float pA=mix(uPr.x,uPr.y,pK),pr=length(pP);vec2 pD=vec2(sin(pA),cos(pA));
float pN=pNd(pP,pD,pw,0.),pS=pNd(pP-vec2(.030,-.045),pD,pw,.03),pC=clamp((.125-pr)/pw+.5,0.,1.);
vec3 pB=pT.rgb*(1.-.62*pS)*(1.-.85*uPr.w);/* ночью буквы светятся сами, от салона почти ничего не берут: иначе они белые */
diffuseColor.rgb=mix(mix(pB,vec3(1.,.155,.012),pN),vec3(.012)+.05*smoothstep(.02,.11,pP.y)*smoothstep(.13,.09,pr),pC);`;
const GLOW=`
{float m_=max(pT.r,max(pT.g,pT.b)),s_=(m_-min(pT.r,min(pT.g,pT.b)))/(m_+.001);
vec3 g_=mix(vec3(.10,.92,.70)*m_,pT.rgb*1.2,smoothstep(.35,.65,s_))*smoothstep(.012,.06,m_)*(1.-.62*pS)+vec3(.012,.085,.070)*smoothstep(.62,1.,pr);
g_=mix(mix(g_,vec3(.95,.115,.008),pN),vec3(0.),pC);
totalEmissiveRadiance=pE+g_*uPr.z;}
vec3 outgoingLight = `;
function mat(){const I=car.M.int,m=new THREE.MeshStandardMaterial({map:tx,roughness:.8,metalness:0});m.extensions={derivatives:true};
 m.onBeforeCompile=s=>{I.onBeforeCompile(s);s.uniforms.uPr=uP;s.fragmentShader=`uniform vec4 uPr;
// стрелка: клин от оси к концу с коротким хвостом; w размывает край (тень), тоньше точки экрана не бывает
float pNd(vec2 p,vec2 d,float x,float w){float a=dot(p,d),c=abs(dot(p,vec2(d.y,-d.x))),h=max(mix(.050,.020,clamp(a/.86,0.,1.)),.55*x),e=x+w;return clamp((h-c)/e+.5,0.,1.)*clamp((.88-a)/e+.5,0.,1.)*clamp((a+.26)/e+.5,0.,1.);}
`+s.fragmentShader.replace('#include <map_fragment>',MAP).replace('#include <lights_physical_fragment>','vec3 pE=totalEmissiveRadiance;\n#include <lights_physical_fragment>').replace('vec3 outgoingLight = ',GLOW)};
 m.customProgramCacheKey=()=>'prib';return m}

// ================= ХОД СТРЕЛОК: пружина с лёгким перелётом, упоры, дрожь мотора. «Меньше движения»: без перелёта и без дрожи
const W=[0,0],V=[0,0],KS=[260,150],KD=RM?[33,25]:[21,18.5],MX=[NE*1000,VE];let ls=0,T=0;
function step(dt){const c=car;if(!P.m||state==='pause')return;P.m.visible=cam.position.distanceToSquared(c.pos)<20;/* в обычной погоне за машиной приборов не видно, и вызова нет */
 const live=c.hp>0&&(!dead||NY.fin)&&!INTRO.cold,to0=live?c.rpm:0,to1=Math.min(DRM.k>0&&state==='play'?DRM.nd:Math.abs(c.speed)*3.6,VE+20);T+=dt;
 // кочка: стрелки вздрагивают вместе с кузовом
 if(!RM){const d=shake-ls;ls=shake;if(d>.03){const k=Math.min(d,.25);V[1]+=(c.w.x>0?1:-1)*900*k;V[0]+=6000*k}}
 for(let t=Math.min(dt,.1);t>1e-5;t-=.008){const q=Math.min(t,.008);for(let i=0;i<2;i++){V[i]+=(((i?to1:to0)-W[i])*KS[i]-V[i]*KD[i])*q;W[i]+=V[i]*q;if(W[i]<0){W[i]=0;V[i]*=-.2}else if(W[i]>MX[i]){W[i]=MX[i];V[i]*=-.25}}}
 let n=W[0],v=W[1];if(live&&!RM){const f=Math.max(0,1-n/4200),s=Math.sin(T*47)*.6+Math.sin(T*71+1.3)*.4;n+=s*(6+18*f)+Math.sin(T*5.3)*16*f;v+=v<1.5?Math.abs(s)*.55:s*.35}
 P.v=v;P.n=n;const z=c.lights&&live?sst(.28,.85,WX.nt):0;P.lit+=(z-P.lit)*Math.min(1,dt*4);uP.value.set(na(Math.max(0,n)/1000),va(v),P.lit*.55,P.lit);P.a[0]=uP.value.x;P.a[1]=uP.value.y;P.frames++}

// ================= ЗАПУСК: вместе с машиной, ещё в меню
function build(){cv=document.createElement('canvas');cv.width=2*Q;cv.height=Q;cv.__keep=1;/* телефон не отдаёт этот холст: после потери видеокарты картинка берётся отсюда */art();tx=new THREE.CanvasTexture(cv);tx.encoding=THREE.sRGBEncoding;tx.anisotropy=8;P.mat=mat();const m=new THREE.Mesh(geo(),P.mat);m.name='pribory';m.castShadow=false;m.receiveShadow=true;car.g.add(m);P.m=m;
 if(document.fonts)Promise.all([document.fonts.load('800 24px '+F),document.fonts.load('600 24px '+F)]).then(art).catch(()=>{});
 R.domElement.addEventListener('webglcontextrestored',art);/* после three: своё он поднял, холст мог пропасть вместе с видеокартой, рисуем заново */
 const s=MSG.step;MSG.step=dt=>{s(dt);step(dt)}}
if(VANI){const f=buildCar;buildCar=s=>{f(s);try{build()}catch(e){console.error('приборы',e)}}}
P._={art,step,get cv(){return cv},get tx(){return tx},uP,va,na,W,V};
return P})();
