// Земля под полётом: ночная новогодняя Россия с воздуха. Деревня, река с рыбаками и катком, трасса, поезд, гаражи и дачи, панельный город, площадь, ТЭЦ, лес с просекой. window.POLZEM
// Кольца, трубы и правила полёта живут в poly.js, здесь только картинка и крыши (box). Координаты те же: u влево +, d вперёд от трамплина. Модели и вещества берём у игры, свой шейдер один: снег.
window.POLZEM=(()=>{
const Z={on:1},V=THREE.Vector3,M4=THREE.Matrix4,H_=Math.PI/2;
let sd_=77;const rn=()=>{sd_=(sd_*16807)%2147483647;return sd_/2147483647},pk=a=>a[rn()*a.length|0];
const COARSE=matchMedia('(pointer:coarse)').matches;
// ================= РЕЛЬЕФ: русло и железная дорога. Работает и для столкновений: poly.js пропускает через cut() свою высоту
const ICE=-8.7,RAIL=-5.7,riv=u=>645+26*Math.sin(u/70)+22*Math.sin(u/190+.5)-10.5,rail=u=>812+.16*u+9*Math.sin(u/120);
Z.cut=(h,u,d)=>{if(d<520||d>1010)return h;const a=Math.abs(u);let c=Math.abs(d-riv(u)),w=22+62*sst(245,430,a);if(c<w)h=lerp(h,ICE,1-sst(13,w,c));c=Math.abs(d-rail(u));w=12+58*sst(230,430,a);if(c<w)h=lerp(h,RAIL-.6,1-sst(6,w,c));return h};
let C,G,gl,HS,box,LM,D0,D1,DT,A1,A2,mat,gm,all=0;
const road=(()=>{let K=null;return d=>{if(!K){K=[[330,-5],[350,-5]];for(let q=425;q<=1010;q+=39)K.push([q,C.roadU(q)]);K.push([1045,-46],[1085,-45],[1128,-43],[1190,-32],[1255,-15],[1330,-13],[1385,6],[1440,34],[1500,66],[1560,128],[1640,250],[1700,330])}
  let i=0;while(i<K.length-2&&K[i+1][0]<d)i++;const[a,p]=K[i],[b,q]=K[i+1],m=j=>j<=0||j>=K.length-1?0:(K[j+1][1]-K[j-1][1])/(K[j+1][0]-K[j-1][0]),L=b-a,t=clamp((d-a)/L,0,1),t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*p+(t3-2*t2+t)*L*m(i)+(3*t2-2*t3)*q+(t3-t2)*L*m(i+1)}})();Z.road=road;
// настоящая земля под взлётом (A1) и посадкой (A2), дальше 190 м от дороги её нет
const real=(A,u,d)=>{const x=A.ax+A.s*d+A.c*u,z=clamp(A.az+A.c*d-A.s*u,S0,S1-2);return base(z,clamp(x-cx(z),-190,190))};
const g0=(u,d)=>gl(u,d)+7*sst(D1-70,D1,d)+8*(1-sst(D0,D0+45,d));
function H(u,d){const a=Math.abs(u),k1=1-sst(D0+15,D0+75,d),k2=sst(D1-100,D1-15,d),k=Math.max(k1,k2),rg=(48+42*noise(u*.0045+3,d*.0045))*sst(480,880,a);let h=k<1?g0(u,d):0;if(!k)return h+rg;
  const r=real(k1>0?A1:A2,u,d),out=r+(34+24*noise(u*.007,d*.007+7))*sst(285,430,a)-.6;let o=lerp(h,out,k),n=d<D0||d>D1?r-9:gl(u,d);if(d>=D0&&d<D0+75)n=lerp(n,d<346?r-1.6:r-.25,1-sst(348,392,d));if(d>=D0&&d<=D1)n=Math.min(n,lerp(n,r-1.2,k2));return lerp(n,o,sst(150,196,a))+rg}
Z.H=H;
// высота для того, что стоит сверху: у взлёта и посадки это настоящий снег
const top=(u,d)=>d<346&&Math.abs(u)<190?real(A1,u,d):d>1585&&Math.abs(u)<190?real(A2,u,d):H(u,d);
// ================= СБОРКИ НА МАТЕРИАЛЕ ОБОЧИНЫ (props.js, один шейдер на всё)
const mk=(n,f)=>{const g=PROPS.make('zem_'+n,'',f);for(const o of g.children)o.rotation.y=Math.PI;/* make отдаёт модель спиной вперёд */return g};
const KIT={
 // большая труба для подарков: её видно издалека, кирпич в красно-белую полоску
 truba:()=>mk('truba',k=>{k.m('brick',0xb84a34,.1);k.box(0,2.7,0,2.9,7.6,2.9,{b:0});for(let i=0;i<3;i++){k.m('plaster',i%2?0xc4202a:0xf4f1ea,0);k.box(0,1.5+i*1.55,0,3.02,.62,3.02,{b:0})}k.m('plaster',0xf4f1ea,0);k.box(0,6.2,0,3.7,.6,3.7,{b:.05});k.m('rubber',0x050505,0);k.box(0,6.515,0,2.1,.02,2.1,{b:0})}),
 // человек с руками отдельно: руками машет step
 man:(i,c,h,p)=>mk('man'+i,k=>{k.m('cloth',p,.1);for(const s of[-1,1])k.box(s*.12,.38,0,.19,.76,.24,{b:0});k.m('cloth',c,0);k.lathe([[.33,.66],[.31,1.0],[.22,1.42],[0,1.46]],7);k.m('cloth',0xf2f2f2,0);k.lathe([[.34,.64],[.35,.76],[.30,.78]],7);k.m('paint',0xd89a78,0);k.ball(0,1.6,.01,.15,7,5);k.m('cloth',h,0);k.lathe([[.175,1.62],[.17,1.75],[.09,1.86],[0,1.9]],7);k.m('cloth',0xffffff,0);k.ball(0,1.92,0,.06,5,4)}),
 arm:(i,c)=>mk('arm'+i,k=>{k.m('cloth',c,0);k.cyl([0,0,0],[0,.52,0],.075,.06,5,0);k.m('cloth',0xe9e2d0,0);k.ball(0,.58,0,.085,5,4)}),
 avto:(i,c)=>mk('avto'+i,k=>{k.m('paint',c,.3);k.box(0,.66,0,1.6,.56,3.9,{b:.06});k.m('glass',0x223040,.1);k.box(0,1.12,-.15,1.42,.42,1.9,{b:.08});k.m('paint',c,.2);k.box(0,1.36,-.15,1.36,.06,1.7,{b:0});k.m('rubber');for(const s of[-1,1])for(const z of[-1.2,1.2])k.cyl([s*.64,.33,z],[s*.82,.33,z],.33,.33,8,3)}),
 kolesa:()=>mk('kolesa',k=>{k.m('rubber');for(const z of[6.3,2.7,-3.2,-4.5,-5.8])for(const s of[-1,1])k.cyl([s*.78,.51,z],[s*1.18,.51,z],.51,.51,9,3)}),
 // электричка: вагон 19 м. Первый с красным носом и рогами
 vagon:h=>mk('vagon'+h,k=>{k.m('seam',0x1f6a4a,.25);k.box(0,1.75,0,3,1.5,19,{b:0});k.m('seam',0xe9e2cc,.15);k.box(0,3.1,0,3,1.3,19,{b:0});k.m('paint',0xb8242c,.1);k.box(0,2.46,0,3.04,.16,19.02,{b:0});k.m('galv',0x7d8488,.3);k.box(0,3.95,0,2.6,.42,18.6,{b:.1});k.m('rubber');k.box(0,.7,0,2.3,.6,17,{b:0});
   for(const s of[-1,1])k.at(s*1.51,0,0,s*H_,()=>{for(let i=0;i<9;i++){k.m('win'+(i*7+h)%3,0xffffff);k.art(null,(i-4)*1.95,3.12,.02,1.35,.92)}});
   if(h){k.m('glass',0x203040,.1);k.at(0,0,9.51,0,()=>k.box(0,3.15,0,2.5,.9,.06,{b:0}));k.m('paint',0xff1a14,0);k.ball(0,2.05,9.95,.62,10,7);k.m('grain',0x9a6a3a,0);for(const s of[-1,1]){k.pipe([[s*.6,3.9,8.7],[s*1.3,5.2,8.6],[s*1.5,6.5,8.8]],.11,5,5);k.pipe([[s*1.25,5.1,8.6],[s*2.1,5.6,8.7]],.08,5,2);k.pipe([[s*1.42,5.8,8.7],[s*2.0,6.5,8.8]],.07,5,2)}}}),
 most:()=>mk('most',k=>{k.m('conc',0xc9c6bd,.4);for(const z of[-14,0,14])for(const s of[-1,1])k.box(s*3.6,-2.6,z,1.1,4.4,1.6,{b:0});k.box(0,-.55,0,10.4,.7,54,{b:0});k.m('paint',0x2f6fae,.2);for(const s of[-1,1]){k.box(s*5.1,1.1,0,.16,.16,54,{b:0});k.box(s*5.1,.55,0,.1,.1,54,{b:0});for(let i=-9;i<=9;i++)k.box(s*5.1,.5,i*3,.12,1.2,.12,{b:0});
   for(const q of[-13,13]){const P=[...Array(9)].map((_,i)=>[s*5.1,.3+5.2*Math.sin(i/8*Math.PI),q-13+i*3.25]);for(let i=0;i<8;i++)k.cyl(P[i],P[i+1],.24,.24,5,0);for(let i=1;i<8;i++)k.box(s*5.1,P[i][1]/2,P[i][2],.1,P[i][1],.1,{b:0})}}}),
 palatka:()=>mk('palatka',k=>{k.m('cloth',0xe0662a,.1);k.lathe([[1.7,0],[1.55,1.1],[.25,2.3],[0,2.32]],6,{flat:1});k.m('cloth',0x2a4a78,.1);k.lathe([[1.75,0],[1.72,.35],[1.66,.36]],6,{flat:1})}),
 lunka:()=>mk('lunka',k=>{k.m('plank',0x7a5a3a);k.box(0,.22,-.7,.7,.4,.45,{b:0});k.m('rubber',0x05080c,0);k.lathe([[.34,.02],[0,.03]],9);k.m('grain',0xb08850,0);k.cyl([.1,.75,-.3],[0,1.15,.35],.02,.02,4,0)}),
 gradirnya:()=>mk('gradirnya',k=>{k.m('conc',0xc4c0b6,.55);k.lathe([[16,0],[13.4,9],[11,20],[10,29],[10.5,36],[11.4,42],[10.6,42.2],[9.4,30]],26);k.m('plaster',0xb82a30,.1);k.lathe([[11.02,38],[11.5,41.9]],26);k.lathe([[10.15,31.5],[10.55,35]],26)}),
 truba2:()=>mk('truba2',k=>{for(let i=0;i<9;i++){k.m('plaster',i%2?0xc02a30:0xf0ece4,.2);k.cyl([0,i*7,0],[0,i*7+7,0],3-i*.17,2.83-i*.17,12,i===8?2:0)}}),
 tec:()=>mk('tec',k=>{k.m('conc',0xb9b2a4,.6);k.box(0,8,0,20,16,52,{b:0});k.box(-14,5,6,10,10,36,{b:0});k.m('brick',0xffffff,.4);k.box(4,18.5,-10,12,5,24,{b:0});for(const s of[-1,1])k.at(s*10.03,0,0,s*H_,()=>{for(let i=0;i<12;i++)for(const y of[4.5,11]){k.m('win'+(i+(y>9?1:0))%3,0xffffff);k.art(null,(i-5.5)*4.1,y,.02,2.6,4.2)}});for(const s of[-1,1])k.at(0,0,s*26.03,s<0?Math.PI:0,()=>{for(let i=0;i<4;i++)for(const y of[4.5,11]){k.m('win'+i%3,0xffffff);k.art(null,(i-1.5)*4.4,y,.02,2.8,4.2)}});k.m('galv',0x9aa2a8,.2);for(const z of[-16,0,14])k.pipe([[-10,12,z],[-15,15,z],[-24,14,z-4],[-34,9,z-6]],.8,7,8)}),
 opora:()=>mk('opora',k=>{k.m('galv',0x8d959b,.2);const L=(a,b,r=.11)=>k.cyl(a,b,r,r,4,0);for(const x of[-1,1])for(const z of[-1,1])L([x*2.1,0,z*2.1],[x*.45,19,z*.45],.13);for(const y of[4,8.5,13,17]){const w=2.1-1.65*y/19,v=2.1-1.65*Math.min(19,y+4)/19;for(const s of[-1,1]){L([-w,y,s*w],[v,Math.min(19,y+4),s*v]);L([s*w,y,-w],[s*v,Math.min(19,y+4),v])}}L([0,19,0],[0,24,0],.2);for(const[y,w]of[[15.5,5.6],[19.5,4.2],[23,2.6]]){L([-w,y,0],[w,y,0],.13);L([-w,y,0],[0,y+1.3,0]);L([w,y,0],[0,y+1.3,0])}}),
 shlagbaum:()=>mk('shlagbaum',k=>{k.m('conc');k.box(0,.5,0,.5,1,.5,{b:0});for(let i=0;i<7;i++){k.m('plaster',i%2?0xc02028:0xf4f1ea,0);k.box(.6+i,1.15,0,1,.16,.12,{b:0})}k.m('paint',0x20242a);k.box(-.9,1.6,0,.14,3.2,.14,{b:0});k.box(-.9,2.9,-.1,1.1,.5,.2,{b:0})}),
 zabor:()=>mk('zabor',k=>{for(let i=0;i<5;i++){k.m('plank',[0x5f7a68,0x7a6248,0x5c6f86,0x7a6248,0x6c5a48][i],.4);k.box((i-2)*2.02,.55,0,1.96,1.1,.07,{b:0});k.m('plaster',0xf4f7fb,0);k.box((i-2)*2.02,1.16,0,2.02,.2,.34,{b:.05})}}),
 gorka:()=>mk('gorka',k=>{k.m('wood',0x9a7a55,.3);for(const s of[-1,1]){k.box(s*2.2,2.6,-9.5,.3,5.2,.3,{b:0});k.box(s*2.2,2.6,-12,.3,5.2,.3,{b:0})}k.box(0,5.2,-10.8,4.8,.3,3.4,{b:0});k.m('glass',0x9fd0ee,0);k.quad([-1.9,5.3,-9.2],[-1.9,.25,12],[1.9,.25,12],[1.9,5.3,-9.2]);k.m('paint',0xc4262c);for(const s of[-1,1])k.at(s*2.05,2.95,1.4,0,()=>k.box(0,0,0,.2,.7,21.9,{b:0}),.234)})};
// ================= РИСУНОК ЗЕМЛИ СВЕРХУ: одна картинка на середину полосы (±300 м) и вторая со светом. Справа на листе плитки дороги и рельсов
const TW=1792,GW=1536,TH=3072,UW=300;
function paint(){const S=COARSE?.5:1,E=S*.5,cv=(k)=>{const c=document.createElement('canvas');c.width=TW*k;c.height=TH*k;const x=c.getContext('2d');x.fillStyle=k===S?'#fff':'#000';x.fillRect(0,0,c.width,c.height);x.setTransform(GW/(2*UW)*k,0,0,TH/(D1-D0)*k,0,0);return x},m=cv(S),e=cv(E),X=u=>UW-u,Y=d=>D1-d;
  const line=(c,P,w,col,al=1)=>{c.globalAlpha=al;c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();P.forEach(([u,d],i)=>i?c.lineTo(X(u),Y(d)):c.moveTo(X(u),Y(d)));c.stroke();c.globalAlpha=1};
  const blob=(c,u,d,r,col,al=1,ry=r)=>{const q=c.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,`rgba(${col},${al})`);q.addColorStop(.45,`rgba(${col},${al*.42})`);q.addColorStop(1,`rgba(${col},0)`);c.save();c.translate(X(u),Y(d));c.scale(r,ry);c.fillStyle=q;c.fillRect(-1,-1,2,2);c.restore()};
  const rect=(c,u,d,w,l,col,al=1,a=0)=>{c.save();c.globalAlpha=al;c.translate(X(u),Y(d));c.rotate(a);c.fillStyle=col;c.fillRect(-w/2,-l/2,w,l);c.restore()},text=(c,s,u,d,h,col,al=1)=>{c.save();c.globalAlpha=al;c.fillStyle=col;c.font=`900 ${h}px "Arial Black",Arial,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(s,X(u),Y(d));c.restore()};
  Z.p={m,e,line,blob,rect,text,X,Y};
  // надувы и проталины: ровного белого листа нет нигде
  for(let i=0;i<930;i++){const u=(rn()*2-1)*294,d=lerp(D0,D1,rn()),r=6+rn()*26;blob(m,u,d,r,rn()<.6?'168,188,214':'205,214,228',.10+.22*rn(),r*(.3+rn()*.5))}
  for(let i=0;i<68;i++){let u=(rn()*2-1)*280,d=lerp(D0+20,D1-20,rn()),a=rn()*6.3,P=[];for(let j=0;j<14;j++){P.push([u,d]);a+=(rn()-.5)*.5;u+=Math.cos(a)*9;d+=Math.sin(a)*9}line(m,P,.5,'#8fa2be',.5);if(i%2)line(m,P.map(q=>[q[0]+1.3,q[1]]),.5,'#8fa2be',.5);else for(const q of P)blob(m,q[0]+rn()*3,q[1]+rn()*3,2.2,'140,158,186',.5)}
  return Z.p}
function flush(){const P=Z.p,S=P.m.canvas.width/TW,m=P.m,e=P.e;// края рисунка белые и тёмные: дальше их тянет до горизонта
  for(const[c,k,w,b]of[[m,S,'255,255,255',1],[e,S*.5,'0,0,0',1]]){c.setTransform(k,0,0,k,0,0);for(const[x0,x1]of[[0,46],[GW,GW-46]]){const g=c.createLinearGradient(x0,0,x1,0);g.addColorStop(0,`rgba(${w},1)`);g.addColorStop(.12,`rgba(${w},1)`);g.addColorStop(1,`rgba(${w},0)`);c.fillStyle=g;c.fillRect(Math.min(x0,x1),0,46,TH)}
    for(const[y0,y1]of[[0,60],[TH,TH-60]]){const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,`rgba(${w},1)`);g.addColorStop(.1,`rgba(${w},1)`);g.addColorStop(1,`rgba(${w},0)`);c.fillStyle=g;c.fillRect(0,Math.min(y0,y1),GW,60)}}
  m.setTransform(S,0,0,S,0,0);const T=(y,h,f)=>{m.save();m.translate(GW,y);m.beginPath();m.rect(0,0,256,h);m.clip();f(m);m.restore()};
  // шоссе 14 м поперёк, 24 вдоль: отвалы, накат, две колеи, разметка
  T(0,512,c=>{c.fillStyle='#e8edf4';c.fillRect(0,0,256,512);c.fillStyle='#6f7888';c.fillRect(44,0,168,512);for(let i=0;i<150;i++){c.fillStyle=rn()<.6?'rgba(226,234,245,.30)':'rgba(40,46,58,.14)';c.fillRect(44+rn()*168,rn()*512,3+rn()*9,20+rn()*110)}for(const x of[74,104,152,182]){c.fillStyle='rgba(42,48,60,.50)';c.fillRect(x-7,0,14,512)}c.fillStyle='#e9e4cf';for(let i=0;i<4;i++)c.fillRect(126,i*128+20,5,74);c.fillRect(50,0,4,512);c.fillRect(202,0,4,512);const g=c.createLinearGradient(28,0,50,0);g.addColorStop(0,'rgba(232,237,244,1)');g.addColorStop(1,'rgba(150,160,176,0)');c.fillStyle=g;c.fillRect(28,0,24,512);c.save();c.translate(256,0);c.scale(-1,1);c.fillStyle=g;c.fillRect(28,0,24,512);c.restore()});
  // рельсы: 7 м поперёк, 14 вдоль
  T(560,512,c=>{c.fillStyle='#dfe5ee';c.fillRect(0,0,256,512);c.fillStyle='#565a62';c.fillRect(34,0,188,512);for(let i=0;i<22;i++){c.fillStyle='#2e2a28';c.fillRect(58,i*23.3+4,140,11);c.fillStyle='rgba(230,236,245,.55)';c.fillRect(58,i*23.3+4,140,3)}for(const x of[92,158]){c.fillStyle='#1e2126';c.fillRect(x-4,0,12,512);c.fillStyle='#c9d4e2';c.fillRect(x-1,0,6,512)}});
  const t=x=>{const q=new THREE.CanvasTexture(x.canvas);q.encoding=THREE.sRGBEncoding;q.anisotropy=8;return q};return[t(m),t(e)]}
// ================= СЕТКА: вся земля до горизонта одним куском, поверх ленты дороги и рельсов
function ground(){const us=[];for(let u=0;u<=312;u+=8)us.push(u);us.push(328,348,372,400,432,470,520,600,700,810,940);const cu=[...us.slice(1).reverse().map(u=>-u),...us],ds=[];for(let d=-620;d<D0;d+=30)ds.push(d);for(let d=D0;d<D1;d+=6.7)ds.push(d);for(let d=D1;d<=2960;d+=30)ds.push(d);
  const P=[],UV=[],K=[],I=[],n=cu.length,L=D1-D0,uv=(u,d)=>UV.push(clamp((UW-u)/(2*UW)*GW,2,GW-2)/TW,clamp((d-D0)/L,.0008,.9992));
  ds.forEach((d,j)=>cu.forEach((u,i)=>{P.push(u,H(u,d),d);uv(u,d);const k=lerp(.80,1.04,.5+.5*noise(u*.02,d*.02))*lerp(1,.80,sst(200,520,Math.abs(u)));K.push(k,k,k);if(i<n-1&&j<ds.length-1){const a=j*n+i;I.push(a,a+n,a+1,a+1,a+n,a+n+1)}}));
  // лента: точки, полуширина, высота поверх, кусок листа [y, h] и сколько метров он вдоль
  const rib=(L_,hw,yf,[ty,th],per)=>{let s=0;for(let i=0;i<L_.length-1;i++){const p=L_[Math.max(0,i-1)],a=L_[i],b=L_[i+1],q=L_[Math.min(L_.length-1,i+2)],nr=(x,y)=>{const du=y[0]-x[0],dd=y[1]-x[1],l=Math.hypot(du,dd)||1;return[dd/l,-du/l]},na=nr(p,b),nb=nr(a,q),l=Math.hypot(b[0]-a[0],b[1]-a[1]);let f=(s/per)%1;const g=Math.min(1,f+l/per);s+=l;
      const o=P.length/3;for(const[c,N,v]of[[a,na,f],[b,nb,g]])for(const e of[-1.28,-1,0,1,1.28]){const u=c[0]+N[0]*hw*e,d=c[1]+N[1]*hw*e;P.push(u,yf(c[0],c[1],u,d)-(Math.abs(e)>1?1.1:0),d);UV.push((GW+128-clamp(e,-1,1)*122)/TW,1-(ty+4+v*(th-8))/TH);K.push(1,1,1)}
      for(let k=0;k<4;k++)I.push(o+k,o+k+5,o+k+1,o+k+1,o+k+5,o+k+6)}};
  const R=[];for(let d=344;d<=1690;d+=5)R.push([road(d),d]);rib(R,7,(u,d,x,y)=>Z.ry(d)-1.1*(1-sst(346,374,d+4*noise(x*.35,d*.2)))/* начало шоссе уходит под снег */,[0,512],24);const Q=[];for(let u=-450;u<=450;u+=6)Q.push([u,rail(u)]);rib(Q,3.4,(u,d)=>u>-400?RAIL+.35:0,[560,512],14);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));g.setIndex(I);g.computeVertexNormals();
  // ленты должны смотреть вверх, как бы ни шла дорога
  {const N=g.attributes.normal;for(let i=0;i<N.count;i++)if(i>=n*ds.length)N.setXYZ(i,0,1,0);else if(N.getY(i)<0)N.setXYZ(i,-N.getX(i),-N.getY(i),-N.getZ(i))}return g}
// высота полотна: мост над рекой ровный, у переезда вровень с рельсами
Z.ry=d=>{const u=road(d);let h=Math.max(H(u,d),H(u-5,d),H(u+5,d))+.32;if(d>1535&&u<200){const e=1.5-.6*sst(1575,1600,d);h=Math.max(h,real(A2,u-6,d)+e,real(A2,u+6,d)+e,real(A2,u,d+6)+e)}const c=Math.abs(d-riv(u));if(c<44)h=lerp(h,-5.5,1-sst(27,44,c));const r=Math.abs(d-rail(u));if(r<14)h=lerp(h,RAIL+.36,1-sst(3,14,r));return h};
function snowMat(tx,ex){const m=std({map:tx,emissive:0xffffff,emissiveMap:ex,vertexColors:true,roughness:1,snow:0,side:THREE.DoubleSide});m.onBeforeCompile=s=>{snowU(s);s.fragmentShader=GL+SNGL+s.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
   vec4 L_=snL_(vAirP.xz,0.);float mn_=min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b)),sn_=smoothstep(.10,.45,mn_),ic_=smoothstep(.05,.20,diffuseColor.b-diffuseColor.r);diffuseColor.rgb*=mix(vec3(.85+.3*L_.z),snC_(L_.z)*1.04,sn_);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.3,.5,.2))),ic_*uNt*uZs.x*.85);`)
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(1.,.34,ic_);')
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal+(viewMatrix*vec4(L_.x,0.,L_.y,0.)).xyz*sn_*(1.-.85*ic_));')
   .replace('#include <aomap_fragment>','#include <aomap_fragment>\nsnLit_(reflectedLight.directDiffuse,reflectedLight.indirectDiffuse,sn_,L_.z);')};return m}
// ================= СПИСКИ: огни, фонари, дым, люди, крыши
const DOT=[],LAMP=[],SMOKE=[],MEN=[],WARM=[1,.62,.25],COL=[1,.72,.38],PALT=[[1,.25,.15],[1,.75,.2],[.3,1,.4],[.4,.7,1]];
const dot=(u,y,d,c,z)=>DOT.push([u,y,d,c,z]),glow=(u,d,r,al,col='255,150,62',ry)=>Z.p.blob(Z.p.e,u,d,r,col,al,ry);
const lampAt=(u,d,h=7.4,o={})=>{const y=o.y??H(u,d);LAMP.push({u,y:y+h,d,c:o.c||[1,.62,.27],i:o.i||3});dot(u,y+h,d,o.c||COL,o.z||2.6);if(!o.dark)glow(u,d,o.r||13,o.al||.34)};
// гирлянда от точки к точке с провисом
const line=(a,b,sag=1,n=0,z=.7,c=0)=>{n=n||Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2],b[1]-a[1])/1.5);for(let i=0;i<=n;i++){const t=i/n;dot(lerp(a[0],b[0],t),lerp(a[1],b[1],t)-sag*4*t*(1-t),lerp(a[2],b[2],t),c||PALT[i%4],z)}};
// надпись точками: up — стоит стоймя (вывеска на крыше), иначе лежит на снегу
const sign=(s,u,d,h,px,col,z)=>{const y=top(u,d)+h,w=word(s,u,y,d,px,1,col,z);for(const e of[-.46,-.16,.16,.46])for(const b of[0,.5])WIRE.push([[u+w*e+b,y-h,d+.4],[u+w*e+b,y+px*9,d+.4]]);};
function word(s,u,y,d,px,up,col,z){const c=document.createElement('canvas'),h=11;c.width=s.length*11+8;c.height=14;const x=c.getContext('2d',{willReadFrequently:true});x.font='900 13px Arial';x.textBaseline='alphabetic';x.fillText(s,2,12);const w=x.measureText(s).width,D=x.getImageData(0,0,c.width,14).data;for(let j=0;j<14;j++)for(let i=0;i<c.width;i++)if(D[(j*c.width+i)*4+3]>118){const a=u-(i-2-w/2)*px,b=(12-j)*px*(up?1:2.3);if(up)dot(a,y+b,d,col,z);else for(const e of[b,b+px*1.15])dot(a,top(a,d+e)+.6,d+e,col,z)}return w*px}
const add=(g,u,y,d,r=0,s=1)=>{g.position.set(u,y,d);g.rotation.y=r;if(s!==1)g.scale.setScalar(s);g.traverse(o=>{o.castShadow=false});G.add(g);IT.push({g,d});return g},IT=[];
const man=(u,d,o={})=>MEN.push({u,d,y:o.y??H(u,d),a:o.a??rn()*6.28,v:rn()*4|0,w:o.w??1/* машет */,p:rn()*6,sit:o.sit||0,r:o.r||0,cu:u,cd:d,sp:o.sp||0,s:o.s||1.25});
const roof=(u,d,hw,hd,t)=>box.push([u,d,hw,hd,t]);
// изба: дальняя версия из izba.js, сетки и вещества общие
let bulbM=null;function izba(q,u,d,r,s=1,y=top(u,d)-.12,sy=s){const e=IZBA.list.find(e=>e.q===q),K=e.K,g=new THREE.Group();bulbM=bulbM||e.b.material;for(const[a,b]of[[K.gh1,K.hf],[K.gs1,K.s]]){const m=new THREE.Mesh(a,b);m.receiveShadow=true;g.add(m)}const b=new THREE.Points(K.b,bulbM);b.renderOrder=6;g.add(b);add(g,u,y,d,r,s);IT[IT.length-1].v=430;IT[IT.length-1].b=b;g.scale.y=sy;const c=Math.cos(r),t=Math.sin(r),L=(x,z)=>[u+(x*c+z*t)*s,d+(z*c-x*t)*s],[a1,b1]=L(0,-6.5),sm=L(K.smoke[0],K.smoke[2]);glow(a1,b1,10*s,.42);dot(a1,y+2.2*sy,b1,WARM,2.4);glow(u,d,11*s,.16);SMOKE.push({u:sm[0],y:y+K.smoke[1]*sy,d:sm[1],k:1});roof(u,d,Math.abs(c)*3.4*s+Math.abs(t)*4*s,Math.abs(t)*3.4*s+Math.abs(c)*4*s,y+5.6*sy);return L}
const poles=[],lampPole=(u,d,r)=>{const y=H(u,d);poles.push([u,y,d,r]);const x=u-Math.sin(r)*2.2,z=d-Math.cos(r)*2.2;lampAt(x,z,9.2,{y});};
// ================= МЕСТА ПО ХОДУ ПОЛЁТА
function places(){const p=Z.p,m=p.m;
  // --- дома с трубами для подарков: крупнее соседей, свет вокруг, полосатая труба точно там, где её ждёт poly.js
  let sd0=0,hi_=0;for(const[d,u,h,t]of HS){if(hi_++===6)sd0=sd_;/* новые дома своих случайных чисел у остальной земли не берут: деревня и город прежние */const big=h>9,y=gl(u,d)-1,tp=y+h+1+(big?0:1.2)+t;if(big){const g=PROPS.panelBlock(4,1,2);add(g,u,y+.95,d);glow(u,d-13,24,.5,'255,170,80',14);for(const s of[-1,1])line([u-13*s,y+h+1.6,d-6.4],[u+13*s,y+h+1.6,d-6.4],0,18,.8)
      for(let i=0;i<4;i++){dot(u-13,y+4+i*3.4,d-6.5,PALT[i],1.2);dot(u+13,y+4+i*3.4,d-6.5,PALT[3-i],1.2)}}
    else{izba('cab'[HS.findIndex(q=>q[0]===d)%3],u,d,0,1.62,y+.75,1.28);box.pop();glow(u,d-9,20,.55,'255,170,80');glow(u,d,24,.3,'255,170,80')}
    const c=KIT.truba();add(c,u,tp-6.5,d);SMOKE.push({u,y:tp+.4,d,k:.7,T:C.HS.findIndex(q=>q[0]===d)});for(let i=0;i<20;i++){const a=i/20*4,s=a|0,f=(a-s)*2-1,[x,z]=[[f,-1],[1,f],[-f,1],[-1,-f]][s];dot(u+x*1.95,tp-.35,d+z*1.95,PALT[i%4],1)}
    for(const s of[-1,1])man(u+s*(big?16:10.5),d-(big?9:8),{w:2,a:Math.PI,s:1.4})}if(sd0)sd_=sd0;
  // --- 0. под взлётом: поле у леса, огненная просьба на снегу и хутор
  sign('ДЕД, СЮДА!',74,262,17,.74,[.9,.44,.12],1.4);for(let i=0;i<7;i++)man(76+i*13,166+rn()*4,{y:top(76+i*13,168),w:2,a:Math.PI});
  izba('a',-112,232,-H_,1);izba('b',-134,262,-H_*.8,1);izba('c',-96,276,-2.2,1);{const g=PROPS.church(1);add(g,-172,top(-172,318)-.5,318,.5)}for(let i=0;i<5;i++)add(PROPS.hay(),-82-i*5,top(-82-i*5,204)-.1,204+(i%2)*4,i);
  // --- 1. деревня
  let k=0;const near=(u,d,r)=>HS.some(q=>Math.hypot(q[0]-d,q[1]-u)<r);for(let d=376;d<612;d+=21)for(const s of[1,-1]){const c=road(d),u=c+s*(17+rn()*2.5),q='abcbac'[k++%6];if(near(u,d,21)||Math.abs(d-riv(u))<34)continue;const r=Math.atan2(road(d+2)-road(d-2),4)+s*H_+(rn()-.5)*.14;izba(q,u,d,r);p.line(m,[[c+s*6,d-1],[u-s*4,d-1]],1.5,'#9aa3b4',.6);if(rn()<.8)man(c+s*8.5,d+5,{w:1,a:s>0?-H_:H_})
    for(const e of[-7.6,7.6])if(Math.abs(d+e+6-riv(u))>32)FEN.push([u-s*5.2,d+e+6,r]);}
  for(let i=0;i<6;i++){const d=392+i*35,c=road(d),u=c+48+6*Math.sin(i*2);if(Math.abs(d-riv(u))<40)continue;izba('bca'[i%3],u,d+8,H_+(rn()-.5)*.4);p.line(m,[[c+8,d-6],[c+30,d],[u-4,d+4]],2.2,'#a4adbd',.6)}
  for(let i=0;i<5;i++){const d=398+i*37,u=road(d)-50-7*Math.sin(i*1.7);if(near(u,d,24)||Math.abs(d-riv(u))<40)continue;izba('acb'[i%3],u,d,-H_+(rn()-.5)*.4);p.line(m,[[road(d)-8,d-6],[u+5,d]],2.2,'#a4adbd',.6)}
  {const g=PROPS.church(0),u=112,d=512,y=H(u,d)-.4;add(g,u,y,d,H_+.25);roof(u,d,6,14,y+15);glow(u,d,30,.5,'255,190,110');glow(u-13,d,16,.5);for(const[x,z]of[[-9,-15],[-9,15],[9,-15]])LAMP.push({u:u+x,y:y+7,d:d+z,c:[1,.74,.42],i:3.4});for(let i=0;i<9;i++)dot(u-9,y+3+i*.1,d-16+i*4,PALT[i%4],1.2);p.line(m,[[road(500)+7,500],[70,506],[u-8,d]],2.4,'#a4adbd',.7);for(let i=0;i<5;i++)man(u-13-i*3,d-4+i*2,{w:0})}
  for(let d=372;d<612;d+=30){const c=road(d),s=(d/30|0)%2?1:-1;lampPole(c+s*8.6,d,s*H_+0)}
  for(let d=384;d<600;d+=48){const c=road(d),a=H(c,d)+7;line([c-9.5,a,d],[c+9.5,a,d],1.3,14,.9)}
  // --- 2. река: лёд, каток, рыбаки и то, что под ними
  {const R=[];for(let u=-305;u<=305;u+=5)R.push([u,riv(u)]);p.line(m,R,34,'#c9d8ea',1);p.line(m,R,27,'#7f9fc4',1);p.line(m,R,20,'#6d92bc',.6);for(let i=0;i<104;i++){const u=(rn()*2-1)*285,d=riv(u)+(rn()-.5)*22,a=rn()*6.3;p.line(m,[[u,d],[u+Math.cos(a)*7,d+Math.sin(a)*4],[u+Math.cos(a)*13+3,d+Math.sin(a)*9]],.35,'#dbe8f6',.7)}for(let i=0;i<68;i++){const u=(rn()*2-1)*292,d=riv(u)+(rn()-.5)*24;p.blob(m,u,d,4+rn()*9,'240,245,252',.8,2+rn()*4)}
   // рыба подо льдом больше любой палатки
   const fu=-46,fd=riv(-46);m.save();m.translate(p.X(fu),p.Y(fd));m.rotate(-.28);m.fillStyle='rgba(22,44,78,.86)';m.beginPath();m.ellipse(0,0,17,5.2,0,0,7);m.fill();m.beginPath();m.moveTo(15,0);m.lineTo(25,-6);m.lineTo(22,0);m.lineTo(25,6);m.fill();m.beginPath();m.moveTo(-3,-4);m.lineTo(5,-9);m.lineTo(7,-3);m.fill();m.fillStyle='rgba(225,240,255,.95)';m.beginPath();m.arc(-11.5,-1.4,1.1,0,7);m.fill();m.strokeStyle='rgba(160,195,230,.6)';m.lineWidth=.5;for(let i=0;i<5;i++){m.beginPath();m.arc(-6+i*4,0,3.4,-1.1,1.1);m.stroke()}m.restore();
   for(let i=0;i<13;i++){const a=i/13*6.28,u=fu+Math.cos(a)*(19+rn()*3),d=fd+Math.sin(a)*(7+rn()*1.5)+4*Math.cos(a);add(KIT.lunka(),u,ICE+.06,d,-a+1);man(u+Math.sin(-a+1)*.7,d+.7*Math.cos(-a+1),{y:ICE-.32,sit:1,w:i%4===0?1:0,a:-a+1+Math.PI})}
   for(const[u,o]of[[-78,3],[-88,-4],[-22,8],[-98,4]]){add(KIT.palatka(),u,ICE+.05,riv(u)+o,rn()*6);dot(u,ICE+1,riv(u)+o,[1,.5,.16],2.2);glow(u,riv(u)+o,6,.45)}SMOKE.push({u:-78,y:ICE+2.4,d:riv(-78)+3,k:.6});
   // каток
   const ku=62,kd=riv(62);m.save();m.translate(p.X(ku),p.Y(kd));m.rotate(-Math.atan((riv(66)-riv(58))/8));m.fillStyle='#a9cdee';m.beginPath();m.ellipse(0,0,26,10.5,0,0,7);m.fill();m.strokeStyle='#f4f8ff';m.lineWidth=1.2;m.stroke();m.lineWidth=.3;m.strokeStyle='#eef6ff';for(let i=0;i<34;i++){m.beginPath();m.ellipse((rn()-.5)*8,(rn()-.5)*3,8+rn()*15,3+rn()*6,(rn()-.5)*.3,rn()*6,rn()*6+2);m.stroke()}m.restore();glow(ku,kd,34,.36,'150,200,255',17);
   for(let i=0;i<16;i++){const a=i/16*6.28,u=ku+Math.cos(a)*27.5,d=kd+Math.sin(a)*12+Math.cos(a)*6;dot(u,ICE+3.4,d,PALT[i%4],1.7);if(i%4===0)lampAt(u,d,6,{y:ICE,c:[.75,.88,1],dark:1})}Z.kat={u:ku,d:kd,n:[]};for(let i=0;i<22;i++){man(ku,kd,{y:ICE+.08,r:.45+.5*rn(),sp:(.28+rn()*.22),w:i%3?0:2});Z.kat.n.push(MEN[MEN.length-1])}
   const bu=road(645),b=KIT.most();{const dd=riv(bu);add(b,bu,-5.55,dd,Math.atan2(road(dd+4)-road(dd-4),8));roof(bu,dd,5.6,27,-5.2);for(const s of[-1,1])for(let i=0;i<=34;i++){const q=(i%17)/17,z=(i<17?-26:0)+q*26;dot(bu+s*5.1,-5+5.3*Math.sin(q*Math.PI),dd+z,COL,.9)}}}
  // --- 3. трасса: фуры встали хороводом вокруг ёлки
  {const u=44,d=736,y=H(u,d),R=19;p.blob(m,u,d,34,'120,130,150',.75);for(const r of[15,19,23]){m.globalAlpha=.35;m.strokeStyle='#4a5162';m.lineWidth=1;m.beginPath();m.arc(p.X(u),p.Y(d),r,0,7);m.stroke();m.globalAlpha=1}glow(u,d,34,.55);glow(u,d,16,.5,'255,120,60');p.line(m,[[road(730)+5,712],[0,716],[u-20,728]],6,'#8e97a8',.8);
   Z.elka(u,d,.72,.72,.72);for(let i=0;i<7;i++){const a=i/7*6.283+.2,x=u+Math.cos(a)*R,z=d+Math.sin(a)*R,r=Math.atan2(u-x,d-z);Z.fura([5,6,2,5,0,6,1][i],x,H(x,z)-.05,z,r);roof(x,z,5,5,H(x,z)+4);for(const e of[-.8,.8])dot(x+Math.sin(r)*8.1+Math.cos(r)*e,H(x,z)+1.1,z+Math.cos(r)*8.1-Math.sin(r)*e,[1,.9,.7],3);glow(x+Math.sin(r)*10,z+Math.cos(r)*10,6,.5,'255,225,170')}
   Z.horo=[];for(let i=0;i<14;i++){man(u,d,{y,r:7.4,p:i/14*6.283,sp:.35,w:3});MEN[MEN.length-1].p=i/14*6.283;Z.horo.push(MEN[MEN.length-1])}}
  for(let d=694;d<1030;d+=36){if(Math.abs(d-rail(road(d)))<14)continue;const s=(d/36|0)%2?1:-1;lampPole(road(d)+s*8.8,d,s*H_)}
  {const u=road(700)-17,d=704;add(PROPS.stall('shashlik'),u,H(u,d),d,-H_);SMOKE.push({u,y:H(u,d)+2.4,d,k:1.3});glow(u+4,d,10,.5);man(u+5,d+2,{w:1,a:H_});man(u+5,d-2,{w:0})}
  // --- 4. железная дорога: переезд и поезд
  {const Q=[];for(let u=-304;u<=304;u+=8)Q.push([u,rail(u)]);p.line(m,Q,13,'#b9c2d0',.8);const d0=rail(road(806)),u=road(d0);for(const s of[-1,1]){const g=add(KIT.shlagbaum(),u+s*6.2,-6,d0-s*8,s>0?0:Math.PI);dot(u+s*7.1,-3.1,d0-s*8.2,[1,.08,.04],2.6)}for(let u=-304;u<310;u+=38){const y=H(u,rail(u)+5);add(PROPS.pole('wood'),u,y,rail(u)+5.4,0)}
   Z.cars=[];for(let i=0;i<7;i++){const g=add(KIT.vagon(i?0:1),0,-40,0);IT.pop();const q=[0,-999,9,9,-99];box.push(q);Z.cars.push({g,q})}Z.stop=d0}
  // --- 5. гаражи и дачи
  {const row=(u,d0,d1,t)=>{for(let d=d0+8.5,i=0;d+8<=d1;d+=17.2,i++){const g=PROPS.garages(5,i%2+1),y=H(u,d);add(g,u,y-.1,d,t);roof(u,d,3.2,8.6,y+2.8)}};
   for(const[a,b]of[[866,922],[958,1013]]){for(let i=0;i<5;i++)p.blob(m,-31,lerp(a,b,i/4),17,'120,130,150',.55);for(let i=0;i<14;i++)p.line(m,[[-30+(rn()-.5)*9,a+rn()*10],[-30+(rn()-.5)*9,b-rn()*10]],.8,'#6b7384',.5);row(-20,a,b,H_);row(-42,a,b,-H_);lampAt(-31,(a+b)/2,6.5,{r:20,al:.4})}
   // мужики у костра
   {const u=-31,d=892;dot(u,H(u,d)+.8,d,[1,.42,.1],5);glow(u,d,9,.8,'255,120,40');SMOKE.push({u,y:H(u,d)+1,d,k:1.6});for(let i=0;i<7;i++){const a=i*.9;man(u+Math.cos(a)*2.6,d+Math.sin(a)*2.6,{a:-a-H_,w:i%2})}}
   let n=0;for(let u=36;u<=212;u+=22)for(let d=872;d<=1016;d+=29){if(HS.some(h=>Math.abs(h[1]-u)<17&&Math.abs(h[0]-d)<22)||u>124&&(u*7+d*3)%5<2)continue;const y=H(u,d),r=(n*7%4)*H_*.5;n++;p.rect(m,u,d,21,28,['#e4ebf4','#d6dfeb','#eef3f9'][n%3],.8);m.globalAlpha=.8;m.strokeStyle='#5d5348';m.lineWidth=.5;m.strokeRect(p.X(u)-10.4,p.Y(d)-13.9,20.8,27.8);m.globalAlpha=1;for(let i=0;i<5;i++)p.rect(m,u+6,d-10+i*3.4,6,1.5,'#9fabbf',.55);
     if(n%5!==3){add(PROPS.dacha(n%3),u-2,y-.15,d+4,r);IT[IT.length-1].v=430;roof(u-2,d+4,5,5,y+5.5);if(n%2){glow(u-2,d-2,9,.45);SMOKE.push({u:u-1,y:y+6.6,d:d+4,k:.5})}}else{add(PROPS.greenhouse(),u,y,d,H_*(n%2))}if(n%3===0)man(u+5,d-8,{w:1,a:Math.PI});if(n%4===1)line([u-9,y+3,d-10],[u+8,y+3.4,d-9],.7,12,.7)}
   for(const u of[25,47.5])p.line(m,[[u,860],[u,1030]],2.6,'#97a0b2',.8);p.line(m,[[road(1034)+6,1034],[224,1034]],3.4,'#8f98aa',.8)}
  shir();city();tec();les()}
const FEN=[];
// --- по бокам широкой карты: хутора у леса, ферма, турбаза, рыбаки подальше. Стоит всё на ровном, до холмов
function shir(){const p=Z.p,m=p.m,ok=(u,d,r)=>!HS.some(q=>Math.hypot(q[0]-d,q[1]-u)<r)&&Math.abs(d-riv(u))>38&&Math.abs(d-rail(u))>24,put=(q,u,d,r)=>{if(!ok(u,d,20))return;izba(q,u,d,r);if(rn()<.6)man(u+Math.sin(r)*9,d+Math.cos(r)*9,{w:1})};
  // дорожки к домам с трубой: видно, что там живут
  for(const[d,u]of HS.slice(0,6))if(d<700){const c=road(d);p.line(m,[[c+Math.sign(u-c)*7,d-7],[lerp(c,u,.5),d-10],[u,d-13]],3,'#98a2b4',.75);for(const[a,b,r]of[[25,6,-H_],[-24,10,H_],[14,30,-2.4]])put('acb'[(a+50)%3],u+a,d+b,r)}
  for(const[u0,d0,n]of[[200,440,5],[-196,508,5],[212,566,3],[-214,404,3],[-206,930,4],[-196,712,3],[206,742,4]])for(let i=0;i<n;i++){const s=i%2?1:-1,u=u0+s*12+3*Math.sin(i*3),d=d0+(i>>1)*24;put('abc'[i%3],u,d,s>0?H_:-H_);if(!i){glow(u0,d0+14,30,.4);lampAt(u0,d0+12,7,{r:20,al:.4});p.line(m,[[u0,d0-16],[u0,d0+n*12+6]],4,'#98a2b4',.7)}}
  p.line(m,[[road(455)+7,455],[120,470],[200,424]],2.6,'#98a2b4',.65);p.line(m,[[road(505)-7,505],[-110,520],[-196,492]],2.6,'#98a2b4',.65);p.line(m,[[road(930)-7,930],[-120,944],[-206,914]],2.6,'#98a2b4',.65);p.line(m,[[62,730],[130,742],[206,726]],2.6,'#98a2b4',.65);
  for(let i=0;i<9;i++)if(ok(-150-i*6,752+(i%3)*7,12))add(PROPS.hay(),-150-i*6,H(-150-i*6,752+(i%3)*7)-.1,752+(i%3)*7,i);
  for(const[u,o]of[[-150,4],[-176,-5],[-232,3],[150,4],[196,-3],[236,5]]){add(KIT.palatka(),u,ICE+.05,riv(u)+o,rn()*6);dot(u,ICE+1,riv(u)+o,[1,.5,.16],2.2);glow(u,riv(u)+o,6,.45);add(KIT.lunka(),u+5,ICE+.06,riv(u)+o+2,rn()*6);man(u+5.7,riv(u)+o+2.6,{y:ICE-.32,sit:1,w:0})}}
// --- 6. панельный город: дворы, вывеска на крыше, окна загораются, когда подлетаешь
const WINQ=[],BL=[[76,1064,0,9,2],[62,1110,0,5,2],[110,1122,1,9,2],[62,1154,0,5,2],[103,1196,1,9,3],[74,1262,0,9,2],[114,1294,1,5,2],[64,1318,0,5,2],[-86,1062,0,9,2],[-74,1106,1,5,2],[-112,1122,1,9,3],[-80,1166,0,5,2],[-64,1214,0,9,2],[-158,1256,1,5,2],[-60,1262,0,5,2],[-66,1312,0,9,2],[-110,1322,1,9,2],[146,1090,1,9,2],[150,1240,0,9,2],[-152,1080,1,9,3],[-196,1186,0,9,2],[-154,1312,1,9,2],[196,1072,1,9,2],[204,1152,1,5,2],[198,1300,1,9,2],[238,1112,1,5,2],[232,1196,0,9,2],[-200,1112,1,5,2],[-236,1072,0,9,2],[-248,1150,1,9,2],[-206,1256,0,5,2],[-240,1310,1,9,2]];
function city(){const p=Z.p,m=p.m;for(let i=0;i<72;i++){const u=(rn()*2-1)*225,d=1045+rn()*295;p.blob(m,u,d,12+rn()*20,'150,160,180',.4)}
  const way=(P,w=4.6)=>{p.line(m,P,w+1.6,'#c4ccd9',.9);p.line(m,P,w,'#747d8f',.95)};
  for(const d of[1086,1134,1240,1290]){way([[road(d)+(6),d],[60,d],[216,d]]);way([[road(d)-6,d],[-60,d],[-222,d]]);for(const u of[36,92,178,-62,-98,-178]){if(Math.hypot(u-46,d-1210)<34||Math.abs(u-road(d))<14)continue;lampPole(u,d+4,Math.PI)}}way([[88,1050],[88,1324]]);way([[-92,1050],[-92,1340]]);way([[180,1050],[180,1336]]);way([[-180,1050],[-180,1336]]);
  BL.forEach(([u,d,r,f,n],i)=>{let y=1e9;const w=12.8*n,a=r?7.4:w,b=r?w:7.4;for(const x of[-1,0,1])for(const z of[-1,0,1])y=Math.min(y,H(u+x*a,d+z*b));y-=.3;add(PROPS.panelBlock(f,n,i%3),u,y,d,r?(u>0?H_:-H_):0);const h=3+f*2.8+.7;roof(u,d,a,b,y+h);p.rect(m,u,d-(r?0:11),r?30:2*a+4,r?2*b+4:9,'#8a93a5',.55);glow(u-(r?Math.sign(u)*11:0),d-(r?0:11),r?13:w*1.05,.34,'255,160,75',r?w*1.05:13);
    // окна, которые зажжёт step
    for(const s of[-1,1])for(let q=0;q<f;q++)for(let j=0;j<8*n;j++){const e=j%8;if(e===1||e===4||e===6||rn()>.34)continue;const x=-w+3.2*(j+.5),c=pk([[1,.60,.24],[1,.74,.40],[1,.52,.18],[.72,.82,1],[1,.66,.30]]),k=.75+rn()*.7;WINQ.push({t:d-(r?w:7)-235+rn()*215,u,y:y+3+q*2.8+1.5,d,r:r?(u>0?H_:-H_):0,x,s,c:c.map(v=>v*k)})}
    // машины во дворе и дети
    for(let j=0;j<n*2;j++){const x=u+(r?-Math.sign(u)*10:(j-n+.5)*9),z=d+(r?(j-n+.5)*9:-10.5);if(Math.hypot(x-46,z-1210)<31||HS.some(q=>Math.abs(q[1]-x)<17&&Math.abs(q[0]-z)<11))continue;AV.push([x,z,r?H_:0,j+i])}if(i%2)for(let j=0;j<3;j++)man(u+(rn()-.5)*w,d-13-rn()*3,{w:j?1:0,a:Math.PI})});
  {const b=BL[12],y=H(b[0],b[1])+29.6;word('СЛАВА ОЛИВЬЕ',b[0],y,b[1]-6.6,.52,1,[1,.16,.10],1.15);const c=BL[5];word('С НОВЫМ ГОДОМ',c[0],H(c[0],c[1])+29.6,c[1]-6.6,.46,1,[1,.75,.25],1.05)}
  for(let d=1048;d<1350;d+=34){const c=road(d),s=(d/34|0)%2?1:-1;if(HS.some(q=>Math.abs(q[0]-d)<9&&Math.abs(q[1]-c-s*9)<15))continue;lampPole(c+s*8.8,d,s*H_);const y=H(c,d)+7.4;line([c-9.4,y,d+12],[c+9.4,y,d+12],1.2,13,1)}
  // площадь: ёлка там же, где её ждут столкновения, следы от заноса и три шестёрки боком
  const[td,tu,th,tr]=C.TREE_,ty=gl(tu,td);p.blob(m,tu,td,44,'128,138,158',.9);p.blob(m,tu,td,38,'120,130,152',.9);for(let i=0;i<46;i++){m.globalAlpha=.28+.4*rn();m.strokeStyle='#3b4252';m.lineWidth=.45+rn()*.4;m.beginPath();const a=rn()*6.28,r=14+rn()*11,q=i%4?0:9;m.arc(p.X(tu)+Math.cos(a)*q,p.Y(td)+Math.sin(a)*q,r,a,a+2+rn()*4);m.stroke();m.globalAlpha=1}
  Z.elka(tu,td,2.62,1.94,2.62);glow(tu,td,40,.5,'255,150,80');glow(tu,td,17,.5,'255,110,60');for(let i=0;i<30;i++){const a=i/30*6.283;dot(tu+Math.cos(a)*29.5,ty+4.2,td+Math.sin(a)*29.5,PALT[i%4],1.5)}for(let i=0;i<4;i++){const a=i*H_+.78;lampAt(tu+Math.cos(a)*29,td+Math.sin(a)*29,7,{dark:1,i:4});for(let j=0;j<14;j++)dot(lerp(tu+Math.cos(a)*29,tu,j/20),lerp(ty+7,ty+18,j/20),lerp(td+Math.sin(a)*29,td,j/20),PALT[j%4],.9)}
  for(let i=0;i<34;i++){const a=rn()*6.283,r=28+rn()*4;man(tu+Math.cos(a)*r,td+Math.sin(a)*r,{a:Math.atan2(-Math.cos(a),-Math.sin(a)),w:rn()<.6?2:1})}
  Z.dr=[];for(let i=0;i<3;i++){const g=newCar('six',i+1).g;g.visible=true;add(g,tu,ty,td);IT.pop();for(const c of g.children)if(c.material&&c.material.transparent)c.visible=false;Z.dr.push(g)}}
// --- 7. ТЭЦ и ледяная горка
function tec(){const p=Z.p,m=p.m,TU=150;for(let i=0;i<34;i++)p.blob(m,TU+66+rn()*76,1372+rn()*84,14+rn()*16,'120,128,144',.42);for(let i=0;i<26;i++)p.blob(m,TU+70+rn()*70,1370+rn()*90,5+rn()*10,'70,74,84',.35);
  for(const[u,d]of[[TU+100,1384],[TU+122,1430]]){const y=H(u,d)-1;add(KIT.gradirnya(),u,y,d);roof(u,d,12.5,12.5,y+42);SMOKE.push({u,y:y+42,d,k:3,big:1});glow(u,d-16,22,.5,'255,150,70');for(let i=0;i<14;i++){const a=i/14*6.283;dot(u+Math.cos(a)*11.6,y+42.2,d+Math.sin(a)*11.6,i%2?[1,.2,.1]:[1,.8,.4],1.5)}}
  for(const[u,d]of[[TU+54,1392],[TU+62,1448]]){const y=H(u,d)-.6;add(KIT.truba2(),u,y,d);roof(u,d,3,3,y+63);SMOKE.push({u,y:y+63.5,d,k:1.6,big:.6});for(const h of[63.5,42])for(const a of[0,2.1,4.2])dot(u+Math.cos(a)*2.4,y+h,d+Math.sin(a)*2.4,[1,.08,.04],3.2)}
  {const u=TU+80,d=1418,y=H(u,d)-.3;add(KIT.tec(),u,y,d,0);roof(u,d,10,26,y+17);roof(u+14,d-6,6,18,y+11);glow(u-15,d,16,.6,'255,160,70',34);for(let i=0;i<4;i++)lampAt(u-14,d-24+i*16,8,{al:.4});word('ТЕПЛО ЕСТЬ',u-1,y+21.5,d-22.2,.27,1,[1,.42,.12],.7)}
  // горка: едут на ватрушках
  {const u=-64,d=1404,y=H(u,d);add(KIT.gorka(),u,y,d,Math.PI,1.7);p.line(m,[[u,1386],[u-1,1340+16]],9,'#a9cdee',.9);glow(u,1386,24,.5,'150,200,255',30);for(const s of[-1,1])for(let i=0;i<9;i++)dot(u+s*7,H(u,1360+i*6)+2,1360+i*6,PALT[i%4],1.3);Z.gor={u,y,d,n:[]};for(let i=0;i<6;i++){man(u,d,{w:2,sit:1});Z.gor.n.push(MEN[MEN.length-1])}for(let i=0;i<14;i++)man(u+(rn()-.5)*26,1352+rn()*18+(i%2?52:0),{w:i%2})}}
// --- 8. лес: просека с фонариками до самой посадки, база лесника, огненный привет сбоку
function les(){const p=Z.p,m=p.m;const P=[];for(let d=1440;d<=1660;d+=10)P.push([ks(d),d]);p.line(m,P,11,'#dfe7f1',1);p.line(m,P,3,'#a7b1c2',.7);for(let d=1470;d<1600;d+=22)for(const s of[-1,1]){const u=ks(d)+s*11;dot(u,H(u,d)+2.4,d,COL,2.4);glow(u,d,8,.42)}
  for(const s of[-1,1]){let q=null;for(let d=1452;d<2180;d+=62){const u=s*(78+8*Math.sin(d*.01)),y=top(u,d)-.3;add(KIT.opora(),u,y,d,0);dot(u,y+24.5,d,[1,.08,.04],2.4);if(d<1590)roof(u,d,1.5,1.5,y+22);if(q)for(const[h,w]of[[15.5,5.6],[15.5,-5.6],[19.5,4.2],[19.5,-4.2]])WIRE.push([[q[0]+w,q[1]+h,q[2]],[u+w,y+h,d]]);q=[u,y,d]}}
  for(const[u,d,r,q]of[[122,1716,H_,'c'],[140,1742,H_*.8,'a'],[118,1768,H_*1.1,'b'],[-126,1652,-H_,'a'],[-142,1680,-H_,'b']])izba(q,u,d,r);{const u=104,d=1740;dot(u,top(u,d)+1,d,[1,.42,.1],6);SMOKE.push({u,y:top(u,d)+1,d,k:1.8});for(let i=0;i<8;i++){const a=i*.785;man(u+Math.cos(a)*3.4,d+Math.sin(a)*3.4,{y:top(u,d),a:-a-H_,w:i%2?2:1})}}
  sign('УЖЕ ЖДУТ',-58,1800,27,.62,[1,.48,.13],1.45);sign('ПРАВИЛЬНО ЛЕТИШЬ',66,1925,27,.5,[.30,.64,.80],1.05);for(let i=0;i<6;i++)man(-160+i*13,1814,{y:top(-160+i*13,1814),w:2,a:Math.PI});
  for(const[u,d]of[[-118,1960],[-134,1990],[128,2010]])izba(pk(['a','b','c']),u,d,u>0?H_:-H_)}
const ks=d=>8*Math.sin(d*.02),WIRE=[],AV=[];
// ================= ЛЕС: у пути ёлки объёмные, дальше картинки с тех же ёлок
function forest(){const F=TRL.fir,imp=[],TR=window.PLAV&&PLAV.trees;/* телефон: дальние ёлки всех пород одним вызовом, отдельных картинок у него нет */if(!TR)for(const c of chunks){for(const m of c.inst||[])if(m.lod==='imp'&&m.instanceColor&&m.geometry.userData.tile){const i=Math.round(m.geometry.userData.tile[0]*6);imp[i]=imp[i]||m}if(imp.filter(Boolean).length>5)break}
  const near=[],far=[],HB_=new Map(),key=(u,d)=>(Math.floor(u/20)+40)*1000+Math.floor(d/20);for(const b of box)for(let u=b[0]-b[2]-6;u<=b[0]+b[2]+26;u+=20)for(let d=b[1]-b[3]-6;d<=b[1]+b[3]+26;d+=20){const k=key(Math.min(u,b[0]+b[2]+6),Math.min(d,b[1]+b[3]+6));(HB_.get(k)||HB_.set(k,[]).get(k)).push(b)}
  const free=(u,d,g=4)=>!(HB_.get(key(u,d))||[]).some(q=>Math.abs(q[0]-u)<q[2]+g&&Math.abs(q[1]-d)<q[3]+g)&&!SPOT.some(q=>Math.hypot(q[0]-u,q[1]-d)<q[2]);
  const dens=(u,d)=>{const a=Math.abs(u);if(d<346||d>1590){if(a<64)return 0;if(a>170&&a<206)return .85;return a<190?.10+.9*sst(-.05,.35,noise(u*.02,d*.02+3)):.55+.4*noise(u*.012,d*.012)}
    if(Math.abs(u-road(d))<13||Math.abs(d-riv(u))<19+40*sst(255,400,a)||Math.abs(d-rail(u))<9)return 0;const n=noise(u*.017+4,d*.017),w=sst(225,290,a)*(.42+.6*n);
    if(d<392)return a<150?.95:.6;if(d<620)return Math.max(w,(u>road(d)+66&&!(u>90&&u<134&&d>488&&d<536)||u<road(d)-68)?.5+.5*n:.07);if(d<690)return Math.max(w,n>.05?.6:.12);if(d<850)return Math.max(w,n>.02?.75:.07);if(d<1040)return Math.max(w,u>22&&u<222?.05:u<road(d)-18?.55+.4*n:.04);if(d<1345)return Math.max(w*.8,.045,a>182?.16+.5*n:0);if(d<1462)return Math.max(w,a<20?0:u<-88||u>112&&u<200||u>292?.8:.05);return Math.abs(u-ks(d))<15?0:.95};
  const put=(u,d,b)=>{const g=.72+rn()*.42,k=.72+rn()*.6,bi=rn()<b,t={u,y:top(u,d)-.4,d,k,a:rn()*6.28,v:rn()*3|0,b:bi,c:bi?[1.1*g,1.0*g,.55*g]:[g,g,g*.94]};(d>330&&d<1610&&Math.abs(u)<150&&!bi?near:far).push(t)};
  const N=COARSE?.6:1;for(let d=-120;d<2560;d+=6.4)for(let i=0;i<23*N;i++){const u=(rn()*2-1)*300,z=d+rn()*6.4,q=dens(u,z);if(rn()<q*.62&&free(u,z))put(u,z,z>1040&&z<1345?.8:.25+.3*noise(u*.02,z*.02))}
  for(let i=0;i<5200*N;i++){const s=rn()<.5?-1:1,a=292+400*Math.pow(rn(),1.35),u=s*a,d=lerp(-420,2850,rn());if(noise(u*.011+4,d*.011)>-.12&&(d<346||d>1590||Math.abs(d-riv(u))>52&&Math.abs(d-rail(u))>38))put(u,d,.3)}
  Z.nt=[near.length,far.length];const MX=new M4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),c=new THREE.Color();
  const inst=(g0_,mt,L,rot)=>{if(!L.length)return null;const g=new THREE.BufferGeometry();g.index=g0_.index;g.attributes=g0_.attributes;g.groups=g0_.groups;g.userData=g0_.userData;const b=new THREE.Box3(),v=new V();const o=new THREE.InstancedMesh(g,mt,L.length);L.forEach((t,i)=>{MX.compose(v.set(t.u,t.y,t.d),Q.setFromEuler(E.set(0,rot?t.a:0,0)),new V(t.k,t.k,t.k));o.setMatrixAt(i,MX);if(t.c)o.setColorAt(i,c.setRGB(...t.c));b.expandByPoint(v)});b.expandByScalar(15);g.boundingSphere=b.getBoundingSphere(new THREE.Sphere());g.boundingBox=b;o.frustumCulled=true;/* в three r128 у рядов он выключен, а размер мы только что посчитали */o.castShadow=false;o.receiveShadow=true;G.add(o);return o};Z.inst=inst;
  const by=(L,f)=>[0,1,2].map(v=>L.filter(t=>t.v===v&&f(t)));
  for(let d=330;d<1610;d+=64){const L=near.filter(t=>t.d>=d&&t.d<d+64),T=by(L,()=>1),e={d:d+32,hi:[],lo:[]};T.forEach((q,v)=>{e.hi.push(inst(F.g[v],F.m,q,1),inst(F.tg[v],F.tm,q,1));if(!TR)e.lo.push(inst(imp[v].geometry,imp[v].material,q))});if(TR)e.lo.push(TR(L.map(t=>({...t,n:t.v})),G));e.hi=e.hi.filter(Boolean);e.lo=e.lo.filter(Boolean);LOD.push(e)}
  for(let d=-440;d<2880;d+=208){const L=far.filter(t=>t.d>=d&&t.d<d+208);if(TR){const o=TR(L.map(t=>({...t,n:t.v+3*t.b})),G);if(o)IT.push({g:o,d:d+104,r:104});continue}for(const b of[0,1])by(L,t=>+t.b===b).forEach((q,v)=>{const o=inst(imp[v+b*3].geometry,imp[v+b*3].material,q);if(o)IT.push({g:o,d:d+104,r:104})})}}
const LOD=[],SPOT=[[44,736,36],[46,1210,36],[-31,892,9],[104,1740,12],[-64,1370,20],[-64,1400,16],[112,512,20],...[0,1,2,3,4].map(i=>[62+i*28,186,24]),...[0,1,2,3,4].map(i=>[-72-i*27,1840,25]),...[0,1,2,3,4,5].map(i=>[66+i*21,1916,20])];
// ================= СБОРКА
let tr=[],body={},elkaG=null,menM=[],win=null,sal=null,winT=[];
Z.elka=(u,d,x,y,z)=>{const g=NYP.bigTree();add(g,u,H(u,d)-.1,d);g.scale.set(x,y,z)};
// фура: настоящий кузов из autos.js, колёса попроще, стекла и огни точками
const furaG=v=>{const s=body[v]||(body[v]=newCar('truck',v).g),g=new THREE.Group();const b=s.children[0];g.add(new THREE.Mesh(b.geometry,b.material));const f=s.children.find(o=>o.isPoints);if(f){const o=new THREE.Points(f.geometry,f.material);o.renderOrder=4;g.add(o)}const k=KIT.kolesa();g.add(k);return g};
Z.fura=(v,u,y,d,r)=>add(furaG(v),u,y,d,r);
Z.build=c=>{C=c;({G,gl,HS,box,LM,D0,D1,DT}=c);const keep=k=>{c.pin(k);const W=c.W;return{ax:W.ax,az:W.az,s:W.s,c:W.c}};A1=keep(1);A2=keep(2);c.pin(1);
  paint();places();forest();
  for(const[u,d]of box.slice(0,0))glow(u,d,1,0);
  const[tx,ex]=flush();gm=snowMat(tx,ex);const o=new THREE.Mesh(ground(),gm);o.frustumCulled=false;o.receiveShadow=true;G.add(o);Z.ground=o;Z.p=null;
  // повторяющееся: столбы, заборы, машины. Одна сетка, много копий
  const many=(g,L)=>{const mm=g.children.filter(o=>o.isMesh&&o.material===PROPS.mats.uber);for(const q of mm)Z.inst(q.geometry,q.material,L.map(([u,y,d,a,k=1])=>({u,y,d,a,k})),1)};
  many(PROPS.pole('lamp'),poles);many(KIT.zabor(),FEN.map(([u,d,r])=>[u,H(u,d)-.15,d,r]));[0xb02a2a,0x2f5f8f,0xd8d4c6].forEach((q,i)=>many(KIT.avto(i,q),AV.filter(a=>a[3]%3===i).map(([u,d,r])=>[u,H(u,d)+.05,d,r])));
  // провода
  {const P=[];for(const[a,b]of WIRE)for(let i=0;i<6;i++)for(const t of[i/6,(i+1)/6])P.push(lerp(a[0],b[0],t),lerp(a[1],b[1],t)-9*t*(1-t),lerp(a[2],b[2],t));const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));const l=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0x0b0d0e}));l.frustumCulled=false;G.add(l)}
  // люди: четыре пальто, руки отдельной сеткой
  [[0xb32632,0x2a5a8a,0x2b2f3a],[0x2d5f9a,0xc02a30,0x3a3230],[0xd9a02c,0x2f6b46,0x26303f],[0x3d7a4e,0xe0dccf,0x4a3a2c]].forEach(([c1,h,q],i)=>{const L=MEN.filter(t=>t.v===i),g=KIT.man(i,c1,h,q).children[0],a=KIT.arm(i,c1).children[0],B=new THREE.InstancedMesh(g.geometry,g.material,L.length),A=new THREE.InstancedMesh(a.geometry,a.material,L.length*2);for(const o of[B,A]){o.frustumCulled=false;o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);G.add(o)}menM.push({L,A,B})});
  // окна, которые загораются по дороге
  {WINQ.sort((a,b)=>a.t-b.t);const P=[],K=[],v=new V();for(const w of WINQ){const c1=Math.cos(w.r),s=Math.sin(w.r),q=(x,y)=>{const z=w.s*6.27;P.push(w.u+x*c1+z*s,w.y+y,w.d+z*c1-x*s);K.push(...w.c)};const x0=w.x-.86,x1=w.x+.86,L=w.s>0?[[x0,-.62],[x1,-.62],[x1,.62],[x0,-.62],[x1,.62],[x0,.62]]:[[x1,-.62],[x0,-.62],[x0,.62],[x1,-.62],[x0,.62],[x1,.62]];for(const[x,y]of L)q(x,y)}winT=WINQ.map(w=>w.t);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));win=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true}));win.frustumCulled=false;G.add(win);WINQ.length=0}
  // огни на дальних холмах: деревни до самого горизонта
  for(let i=0;i<54;i++){const s=i%2?-1:1,u=s*(335+rn()*430),d=lerp(-380,2700,(i+rn())/54),n=6+rn()*16|0;for(let j=0;j<n;j++){const x=u+(rn()-.5)*70,z=d+(rn()-.5)*46;dot(x,H(x,z)+1.5+rn()*3,z,rn()<.8?WARM:pk(PALT),2.2+rn()*1.6)}}for(const[u,d]of[[420,700],[-470,1180],[390,1900],[-430,240]]){const y=H(u,d);for(let j=0;j<7;j++)dot(u,y+6+j*9,d,[1,.07,.04],j===6?5:3)}
  Z.dots=c.dots(DOT);G.add(Z.dots);Z.n=DOT.length;DOT.length=0;
  // едущие фуры
  {const T=[];for(let i=0;i<10;i++){const g=furaG([5,2,6,0,5,1,6,3,2,5][i]);g.traverse(o=>{o.castShadow=false});G.add(g);tr.push({g,s:i%2?1:-1,d:380+i*52,v:13});T.push([0,-90,0,[1,.9,.7],3.4],[0,-90,0,[1,.9,.7],3.4],[0,-90,0,[.5,.4,.26],15],[0,-90,0,[1,.08,.04],2.6])}for(let i=0;i<4;i++)T.push([0,-90,0,[1,.86,.6],3.2]);T.push([0,-90,0,[1,.10,.05],5]);Z.L=c.dots(T);G.add(Z.L)}
  // салюты вдали
  sal=c.dots(Array.from({length:SN*SK},()=>[0,-900,0,[0,0,0],6]));sal.r=Array.from({length:SK},(_,i)=>({t:-1-i*1.3}));G.add(sal);
  for(const q of LAMP)q.ny=1;Z.stat=()=>({ёлки:Z.nt,люди:MEN.length,огни:Z.n,дома:IT.length,окна:winT.length,дым:SMOKE.length,фонари:LAMP.length,крыши:box.length});Z.all(true);return Z};
const SN=64,SK=6;
// всё видно сразу: для прогрева в меню и для карты сверху
Z.all=v=>{all=v?1:0;if(v){for(const q of IT){q.g.visible=true;if(q.b)q.b.visible=true}for(const e of LOD)for(const o of[...e.hi,...e.lo])o.visible=true}};
// ================= КАДР
const m1=new M4(),m2=new M4(),q_=new THREE.Quaternion(),e_=new THREE.Euler(),pv=new V(),sv=new V(),VISF=620;let T=0,sm=0,wp=-1;
Z.reset=()=>{T=0;wp=-1;for(const r of sal.r)r.t=-1-rn()*3;tr.forEach((t,i)=>{t.d=380+i*52;t.v=13})};
// как далеко рисуем вперёд и назад вдоль полёта: куда смотрит камера, там полная дальность
let va=620,vb=70;
Z.step=(dt,S)=>{const c=C,d0=S.d,cf_=S.cf??1,ka=clamp(.62+.6*cf_,.10,1),kb=clamp(.62-.6*cf_,.10,1);va=VISF*ka;vb=VISF*kb;const V_=k=>k>0?ka:kb;if(T===0){Z.all(false);Z.reset()}T+=dt;const slow=calm?.6:1;if(bulbM){bulbM.uniforms.k.value=2.4;bulbM.uniforms.H.value=LM[0].uniforms.H.value;bulbM.uniforms.fd.value=scene.fog.density}if(window.AUTO&&AUTO.fest)AUTO.fest.H.value=LM[0].uniforms.H.value;
  if(!all){for(const q of IT){const v=q.v||VISF,k=q.d-d0;q.g.visible=k>-Math.max(70,v*kb)-(q.r||0)&&k<Math.max(70,v*ka)+(q.r||0);if(q.b)q.b.visible=Math.abs(k)<260}for(const e of LOD){const k=e.d-d0,on=k>-Math.max(60,vb)&&k<Math.max(60,va),hi=on&&Math.abs(k)<(post.q>1?150:post.q?105:60)*Math.max(.45,V_(k));for(const o of e.hi)o.visible=hi;for(const o of e.lo)o.visible=on&&!hi}}
  // окна
  {let n=wp<0?0:wp;while(n<winT.length&&winT[n]<d0)n++;if(n!==wp){wp=n;win.geometry.setDrawRange(0,n*6)}}
  // поезд ползёт так, чтобы пройти под Кочкой
  const L=Z.L.geometry.attributes.position,ut=d0<430?-128:-128+(T-(Z.t0=Z.t0&&Z.t0<T?Z.t0:T))*9.5;if(d0<430)Z.t0=0;let uh=ut+60;Z.cars.forEach((w,i)=>{const u=uh-i*19.8,z=rail(u),r=Math.atan2(1,(rail(u+2)-rail(u-2))/4);w.g.position.set(u,RAIL+.3,z);w.g.rotation.y=r;w.g.visible=all||d0>300-250*ka&&d0<900+500*kb;w.q[0]=u;w.q[1]=z;w.q[2]=10;w.q[3]=3.4;w.q[4]=RAIL+4.6});
  {const z=rail(uh+10.3);L.setXYZ(40,uh+9.7,RAIL+3,z-1);L.setXYZ(41,uh+9.7,RAIL+3,z+1);L.setXYZ(44,uh+10.9,RAIL+2.4,z);const b=uh-6*19.8-9.8;L.setXYZ(42,b,RAIL+2.2,rail(b)-1);L.setXYZ(43,b,RAIL+2.2,rail(b)+1)}
  // фуры: у переезда ждут поезд
  const ur=road(Z.stop),busy=uh+30>ur&&uh-150<ur&&d0>430;tr.forEach((t,i)=>{let g=99;const ahead=(Z.stop-t.s*13-t.d)*t.s;if(busy&&ahead>-2&&ahead<70)g=ahead;for(const o of tr)if(o!==t&&o.s===t.s){const k=(o.d-t.d)*t.s-19;if(k>-10&&k<g)g=k}t.v+=(clamp(g*.6,0,13)-t.v)*(1-Math.exp(-dt*2.5));t.d+=t.s*t.v*dt;const b0=60+440*clamp(.4-cf_,0,1);if(t.d>d0+560-b0)t.d-=560;if(t.d<d0-b0)t.d+=560;const on=t.d>352&&t.d<1660,z=t.d,r=Math.atan2(road(z+3)-road(z-3),6)+(t.s>0?0:Math.PI),u=road(z)-t.s*2.3,y=Z.ry(z)+.03;t.g.visible=on;if(on){t.g.position.set(u,y,z);t.g.rotation.y=r;t.g.rotation.x=-(Z.ry(z+4)-Z.ry(z-4))/8*t.s}const f=Math.sin(r),q=Math.cos(r),h=on?y:-90;L.setXYZ(i*4,u+f*7.8+q*.8,h+1,z+q*7.8-f*.8);L.setXYZ(i*4+1,u+f*7.8-q*.8,h+1,z+q*7.8+f*.8);L.setXYZ(i*4+2,u+f*15,h+.5,z+q*15);L.setXYZ(i*4+3,u-f*7.6,h+1.2,z-q*7.6)});L.needsUpdate=true;
  // люди: далёкие стоят, близкие машут; каток и хоровод ходят по кругу, на горке съезжают
  for(const{L,A,B}of menM){let nb=0,na=0;for(const t of L){const dz=t.d-d0;if(!all&&(dz<-Math.max(50,260*kb)||dz>Math.max(50,260*ka)))continue;let u=t.u,d=t.d,y=t.y,a=t.a;
      if(t.r){const q=t.p+T*t.sp*slow*(t.w===3?1:t.v%2?1:.8);if(t.w===3){u=t.cu+Math.cos(q)*t.r;d=t.cd+Math.sin(q)*t.r;a=Math.atan2(-Math.cos(q),-Math.sin(q))}else{u=t.cu+Math.cos(q)*24*t.r;d=t.cd+Math.sin(q)*9.5*t.r+Math.cos(q)*24*t.r*.28;a=Math.atan2(-Math.sin(q)*24,Math.cos(q)*9.5)}}
      const gi=Z.gor.n.indexOf(t);if(gi>=0){const q=(T*.16*slow+gi/6)%1,z=Z.gor.d+16-q*66;d=z;y=q<.55?lerp(Z.gor.y+8.6,Z.gor.y,q/.55):H(u,z);a=Math.PI;u=Z.gor.u+Math.sin(gi*2.4)*1.6}
      const s=t.s,hop_=t.w===2&&!t.sit&&!calm?Math.abs(Math.sin(T*5+t.p))*.22:0;m1.compose(pv.set(u,y+hop_,d),q_.setFromEuler(e_.set(0,a,0)),sv.set(s,s*(t.sit?.74:1),s));B.setMatrixAt(nb++,m1);
      for(const e of[-1,1]){const w=t.sit&&t.w<2?2.2:t.w===3?1.75:t.w===2||t.w===1&&e>0?.55+.42*Math.sin(T*7*slow+t.p):2.75;m2.compose(pv.set(e*.25,1.32,0),q_.setFromEuler(e_.set(t.sit&&t.w<2?.9:0,0,-e*w)),sv.set(1,1,1));m2.premultiply(m1);A.setMatrixAt(na++,m2)}}
    B.count=nb;A.count=na;B.instanceMatrix.needsUpdate=A.instanceMatrix.needsUpdate=true}
  // шестёрки боком вокруг ёлки
  {const[td,tu]=C.TREE_,on=d0>1210-VISF&&d0<1290+500*kb,y=gl(tu,td)+.05;Z.dr.forEach((g,i)=>{g.visible=all||on;const a=T*.62*slow+i*2.09,R=18+i*1.6;g.position.set(tu+Math.cos(a)*R,y,td+Math.sin(a)*R);g.rotation.y=Math.atan2(-Math.sin(a),Math.cos(a))+.62;if(on&&Math.abs(td-d0)<170&&rn()<dt*9)puff(g.position.x+Math.cos(a)*1.5,y+.3,g.position.z+Math.sin(a)*1.5,.55,.5,1.4,2.2,0)})}
  // дым: только у тех, кто рядом
  sm+=dt;if(sm>.05){const h=sm;sm=0;for(const s of SMOKE){const k=s.d-d0;if(k<-Math.max(30,(s.big?430:185)*kb)||k>Math.max(30,(s.big?430:185)*ka))continue;const pr=s.T!==undefined&&C.pipe[s.T]&&C.pipe[s.T].st===2;if(s.big){if(rn()<h*5)puff(s.u+(rn()-.5)*8*s.big,s.y,s.d+(rn()-.5)*8*s.big,.95,7*s.big,7,3*s.big,3.4,null,.34)}else if(rn()<h*4.2*s.k){const c=pr?pk(PALT):null;puff(s.u,s.y,s.d,1.25,.6,4.6,1.25,1.1,c,.42)}}}
  C_f=cf_;salut(dt,d0)};
const puff=(u,y,d,q,size,life,gr,vy,c,al=.22)=>emit(C.wx(u,d),y,C.wz(u,d),.4+rn()*.3,vy+rn()*.4,(rn()-.5)*.3,c?c[0]*1.5:q,c?c[1]*1.5:q*1.02,c?c[2]*1.5:q*1.1,al,size,life,-.05,gr);
// салют: шесть залпов по кругу, далеко сбоку и впереди
let C_f=1;function salut(dt,d0){const g=sal.geometry.attributes,p=g.position,q=g.c;sal.r.forEach((r,i)=>{r.t+=dt;if(r.t<0)return;if(!r.on){r.on=1;const s=rn()<.5?-1:1;r.u=s*(230+rn()*230);r.d=d0+(C_f<-.3?-1:1)*(300+rn()*260);r.y=H(r.u,r.d)+48+rn()*46;r.c=pk(PALT);r.v=[];for(let j=0;j<SN;j++){const a=rn()*6.283,k=rn()*2-1,w=Math.sqrt(1-k*k),v=(18+rn()*9)*(calm?.7:1);r.v.push(Math.cos(a)*w*v,k*v,Math.sin(a)*w*v)}}
   const e=r.t/2.3,k=(1-Math.exp(-r.t*1.9))/1.9,b=e<1?(1-e*e)*(calm?1.1:2.4):0;for(let j=0;j<SN;j++){const n=i*SN+j;p.setXYZ(n,r.u+r.v[j*3]*k*1.7,r.y+r.v[j*3+1]*k*1.7-2.4*r.t*r.t,r.d+r.v[j*3+2]*k*1.7);q.setXYZ(n,r.c[0]*b,r.c[1]*b,r.c[2]*b)}if(e>=1){r.t=-(calm?3:1)-rn()*3;r.on=0}});p.needsUpdate=q.needsUpdate=true}
// ================= СВЕТ: ближние фонари светят по-настоящему, как на дороге
{const ls=stepLights;stepLights=dt=>{if(!window.POLET||!POLET.on||!C)return ls(dt);const n=LAMPS.length,d=POLET.s.d;for(const l of LAMP)if(Math.abs(l.d-d)<100){l.x=C.wx(l.u,l.d);l.z=C.wz(l.u,l.d);LAMPS.push(l)}ls(dt);LAMPS.length=n}}
Z._={box:()=>box,MEN,LAMP,SMOKE,LOD,IT,riv,rail,top};
return Z})();
