// Дома во дворах: панельки на общем материале панелек с трассы, снег, гирлянды, ларьки, зрители у катка, знак над аркой. window.DDOM
// Только картинка: стены, в которые стучится Кочка, стоят в dvor.js и от этого файла не зависят. Всё склеено: дом это одна сетка.
window.DDOM=(()=>{
const S=2048,AT=1024,R=s=>{let a=(s*2654435761)>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}},mk=()=>({p:[],n:[],t:[],c:[],a:[]}),HEAVY='"Druk Wide Cyr","Arial Black",Impact,sans-serif';
let G=null,D=null,Y=()=>0,crowd=[],atlas=null;
// место стены: середина низа, куда смотрит (в осях плана: q наружу или p наружу). f(вправо, вверх, наружу)
const wall=(q,p,y,nq,np)=>{const rq=np,rp=-nq,f=(a,h,d=0)=>[q+rq*a+nq*d,y+h,p+rp*a+np*d];f.n=[nq,0,np];f.r=[rq,0,rp];return f};
const turned=(q,p,y,ang)=>wall(q,p,y,Math.sin(ang),Math.cos(ang));
function quad(o,a,b,c,d,n,uv,k){const x=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]),y=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]),z=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),V=[a,b,c,d],T=uv?[[uv[0],uv[3]],[uv[2],uv[3]],[uv[2],uv[1]],[uv[0],uv[1]]]:null;
  for(const i of x*n[0]+y*n[1]+z*n[2]>=0?[0,1,2,0,2,3]:[0,2,1,0,3,2]){o.p.push(...V[i]);o.n.push(...n);T?o.t.push(T[i][0]/k,1-T[i][1]/k):o.t.push(0,0)}}
const UP=[0,1,0],DN=[0,-1,0],neg=v=>v.map(x=>-x);
// коробка в осях стены: от a0 до a1, от h0 до h1, наружу от d0 до d1. s: какие грани (f перед, t верх, l r бока, b низ, k зад)
function box(o,f,a0,a1,h0,h1,d0,d1,uv,k,s='ftlr'){for(const c of s){if(c==='f')quad(o,f(a0,h0,d1),f(a1,h0,d1),f(a1,h1,d1),f(a0,h1,d1),f.n,uv,k);if(c==='k')quad(o,f(a1,h0,d0),f(a0,h0,d0),f(a0,h1,d0),f(a1,h1,d0),neg(f.n),uv,k);if(c==='t')quad(o,f(a0,h1,d1),f(a1,h1,d1),f(a1,h1,d0),f(a0,h1,d0),UP,uv,k);if(c==='b')quad(o,f(a0,h0,d1),f(a1,h0,d1),f(a1,h0,d0),f(a0,h0,d0),DN,uv,k);if(c==='l')quad(o,f(a0,h0,d0),f(a0,h0,d1),f(a0,h1,d1),f(a0,h1,d0),neg(f.r),uv,k);if(c==='r')quad(o,f(a1,h0,d1),f(a1,h0,d0),f(a1,h1,d0),f(a1,h1,d1),f.r,uv,k)}}
const mesh_=(o,m,sh=true)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(o.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(o.t,2));if(o.c.length)g.setAttribute('color',new THREE.Float32BufferAttribute(o.c,3));if(o.a.length)g.setAttribute('aP',new THREE.Float32BufferAttribute(o.a,1));g.computeBoundingSphere();const x=new THREE.Mesh(g,m);x.castShadow=sh;x.receiveShadow=sh;return x};

// ---------- одна картинка на всё своё: знак, кирпич, ларьки, оценки
const C={sign:[0,0,1024,256],brick:[0,256,256,512],gate:[256,256,512,512],tube:[512,256,640,512],wht:[640,256,832,384],door:[640,384,832,512],conc:[836,260,1020,508],arch:[0,512,512,720],k0:[512,512,768,768],k1:[768,512,1024,768],side:[512,768,640,896],kot:[0,720,512,816],lit:[646,774,698,826],blu:[710,774,762,826],drk:[774,774,826,826],s0:[0,816,128,944],s1:[128,816,256,944],s2:[256,816,384,944],s3:[384,816,512,944],elka:[840,772,1016,948]};
function paint(c,lit){const r=R(77),F=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)},T=(s,x,y,sz,k,w,f=HEAVY,al='center')=>{c.font=sz+'px '+f;c.textAlign=al;c.textBaseline='middle';c.fillStyle=k;c.fillText(s,x,y,w)},HAND='bold 1px "Segoe Print","Comic Sans MS",cursive';F(0,0,AT,AT,lit?'#000':'#777');
  // знак над аркой: одно слово и стрелка вниз
  F(0,0,1024,256,lit?'#06101c':'#0c2036');c.strokeStyle='#ffc21f';c.lineWidth=12;c.strokeRect(14,14,996,228);T('СРЕЗКА',368,102,124,'#ffd44a',640);T('сразу на площадь',368,196,46,'#ffffff',620);
  c.fillStyle='#ffd44a';c.beginPath();for(const[i,[x,y]]of[[790,40],[910,40],[910,128],[968,128],[850,226],[732,128],[790,128]].entries())i?c.lineTo(x,y):c.moveTo(x,y);c.fill();
  // кирпич котельной: окно и ворота
  const br=(x,y,w,h,a,b)=>{F(x,y,w,h,b);for(let j=0;j*7<h;j++)for(let i=-1;i*18<w;i++){const u=x+i*18+(j&1?9:0),l=Math.max(x,u+1),q=Math.min(x+w,u+18);if(q<=l)continue;const k=.8+r()*.35;F(l,y+j*7+1,q-l,6,`rgb(${a.map(v=>v*k|0)})`)}};
  if(!lit){br(0,256,256,256,[128,72,56],'#6b625c');br(256,256,256,256,[128,72,56],'#6b625c');br(640,256,192,128,[176,172,164],'#8b8880');br(640,384,192,128,[176,172,164],'#8b8880')}
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){const on=i<3;F(52+i*39,310+j*34,35,30,lit?on?'#e08a2c':'#000':on?'#ffb560':'#2a3036')}if(!lit)F(44,414,168,10,'#cfcdc6');
  F(296,318,176,194,lit?'#000':'#3f5a4c');if(!lit){for(let i=1;i<6;i++)F(296+i*29,318,3,194,'#31483d');F(382,318,5,194,'#1f2c26')}F(356,284,56,20,lit?'#ffcf7a':'#ffe9b8');
  for(let i=0;i<4;i++)F(512,256+i*64,128,64,lit?'#000':i&1?'#e9e6df':'#b8352b');
  if(!lit){F(688,404,92,108,'#55616a');F(732,404,3,108,'#38424a')}F(700,420,68,46,lit?'#3a3000':'#ffd23a');T('НЕ ВЛЕЗАЙ',734,434,13,lit?'#000':'#111',62);T('там ёлка',734,452,13,lit?'#000':'#111',60);
  if(!lit){F(832,256,192,256,'#8d8b86');for(let i=0;i<260;i++)F(832+r()*190,256+r()*254,2+r()*9,2+r()*5,r()<.5?'rgba(255,255,255,.06)':'rgba(0,0,0,.07)');
   F(0,512,512,208,'#8f8a80');for(let i=0;i<500;i++)F(r()*508,512+r()*204,2+r()*14,2+r()*6,r()<.5?'rgba(255,255,255,.05)':'rgba(0,0,0,.07)');F(0,512,512,60,'#a9b6a4');F(0,572,512,3,'#6f7a6c')}
  c.save();c.translate(250,628);c.rotate(-.05);c.font='bold 44px "Marker Felt","Comic Sans MS",cursive';c.textAlign='center';c.fillStyle=lit?'#000':'#2d4f86';c.fillText('Тут был Дед Мороз',0,0,440);c.font='bold 28px "Marker Felt","Comic Sans MS",cursive';c.fillStyle=lit?'#000':'#8a3030';c.fillText('и ещё будет',110,46,200);c.restore();
  // ларьки: вывеска, светлое окно, товар
  for(const[x,a,b,k,g]of[[512,'ПИРОЖКИ','с чем есть','#b3342a',0],[768,'ЧАЙ','горячий, почти','#1f6a5a',1]]){F(x,512,256,256,lit?'#000':k);F(x+8,520,240,70,lit?'#0a0a0a':g?'#0f3a32':'#5a1712');T(a,x+128,546,40,lit?'#ffcf6a':'#c9a050',224);T(b,x+128,576,19,lit?'#ffe9b0':'#b8aa8a',210,'"Arial",sans-serif');
   F(x+20,604,216,92,lit?'#ffc66e':'#ffe0a4');F(x+20,650,216,4,lit?'#7a4a18':'#8a6034');for(let i=0;i<8;i++){const u=x+34+i*26;if(g){F(u,630,15,20,['#e8f0f4','#c23b3b','#3f77b0'][i%3]);F(u+15,634,4,11,'#ccd');F(u-1,668,18,26,['#d9a441','#e8f0f4'][i&1])}else{c.fillStyle=['#a85f22','#c37a30','#8f4d1c'][i%3];for(const y of[642,688]){c.beginPath();c.ellipse(u+8,y,12,8,0,0,7);c.fill()}}}
   c.fillStyle=lit?'#7a4a20':'#5a4634';c.beginPath();c.arc(x+190,634,14,0,7);c.fill();F(x+172,648,36,40,lit?'#8a3a30':g?'#7b3f6d':'#3f5f8a');F(x+14,696,228,10,lit?'#5a4020':'#e8e2d2')}
  F(512,768,128,128,lit?'#000':'#8f2f27');if(!lit)for(let i=0;i<8;i++)F(512+i*16,768,3,128,'rgba(0,0,0,.18)');
  F(0,720,512,96,lit?'#000':'#1c2b33');T('КОТЕЛЬНАЯ',256,750,46,lit?'#ffcf6a':'#c9a050',480);T('греем двор и немного космос',256,792,29,lit?'#e8dcc0':'#a9a18c',480,'"Arial",sans-serif');
  F(640,768,64,64,lit?'#ffc873':'#ffdf9e');F(704,768,64,64,lit?'#8ec2ff':'#bcd9ff');F(768,768,64,64,lit?'#000':'#3a3f45');
  ['6,0','6,0','5,9','ЕЩЁ'].forEach((s,i)=>{F(i*128,816,128,128,lit?'#4a4a46':'#fbfaf4');c.strokeStyle=lit?'#000':'#c0392b';c.lineWidth=8;c.strokeRect(i*128+6,822,116,116);T(s,i*128+64,882,i<3?52:36,lit?'#000':'#1b2430',100)});
  // ёлка в окне первого этажа
  F(836,768,184,184,lit?'#ffc873':'#ffdf9e');c.fillStyle=lit?'#0c3a1c':'#1d5a34';for(const[y,w,h]of[[790,34,50],[822,50,56],[862,66,62]]){c.beginPath();c.moveTo(928,y);c.lineTo(928+w,y+h);c.lineTo(928-w,y+h);c.fill()}for(let i=0;i<14;i++){c.fillStyle=['#ff5a4a','#ffe14a','#6ad0ff'][i%3];c.beginPath();const y=816+i*7.5;c.arc(928+Math.sin(i*2.4)*(y-790)*.38,y,5,0,7);c.fill()}}
function material(){const m=canvasTex(AT,AT,c=>paint(c,0)),E=canvasTex(AT/2,AT/2,c=>{c.scale(.5,.5);paint(c,1)});m.anisotropy=8;return atlas=std({map:m,emissiveMap:E,emissive:0xffffff,emissiveIntensity:1,roughness:.86})}

// ---------- лампочки
const COL=[[1,.22,.12],[1,.66,.14],[.2,.85,.3],[.25,.5,1],[1,.3,.75]],GOLD=[[1,.7,.25]],ICE_=[[.45,.75,1],[.95,.97,1]];let bulb=0;
const OC=(()=>{const g=new THREE.OctahedronGeometry(1,0),a=(g.index?g.toNonIndexed():g).attributes;return[a.position.array,a.normal.array]})();
function lamp(o,v,K,s=.085){const c=K[bulb%K.length],f=(bulb++*.37)%1;for(let i=0;i<OC[0].length;i+=3){o.p.push(v[0]+OC[0][i]*s,v[1]+OC[0][i+1]*s,v[2]+OC[0][i+2]*s);o.n.push(OC[1][i],OC[1][i+1],OC[1][i+2]);o.t.push(0,0);o.c.push(...c);o.a.push(f)}}
const line=(o,a,b,st,sag,K,s)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),n=Math.max(2,Math.round(l/st));for(let i=0;i<=n;i++){const t=i/n;lamp(o,[lerp(a[0],b[0],t),lerp(a[1],b[1],t)-sag*4*t*(1-t),lerp(a[2],b[2],t)],K,s)}};
const bulbMat=()=>{let m=null;NYP.bigTree().traverse(o=>{if(!m&&o.isMesh&&o.geometry.attributes.aP)m=o.material});return m||new THREE.MeshBasicMaterial({vertexColors:true})};

// ---------- стена панельки: секции по восемь окон, балконы, подъезды, снег на подоконниках
function facade(o,sn,bl,f,len,H,fl,r,q){const n=Math.round(len/3.2),bw=len/n,g0=3,fh=(H-g0)/fl;
  for(let i=0;i<n;i+=8){const m=Math.min(8,n-i),b0=(r()*(9-m))|0,f0=(r()*(17-fl))|0,a0=-len/2+i*bw,a1=a0+m*bw;quad(o,f(a0,g0),f(a1,g0),f(a1,H),f(a0,H),f.n,[b0*128+1,f0*112+1,(b0+m)*128-1,(f0+fl)*112-1],S);
   for(let j=0;j<m;j++){const b=b0+j,x=a0+j*bw,dr=b===4&&q.door,t=b===4&&!dr?3:b;quad(o,f(x,0),f(x+bw,0),f(x+bw,g0),f(x,g0),f.n,[t*128+1,1802,t*128+127,1918],S);if(q.far)continue;
    if(dr){/* козырёк, снег на нём, лампа над дверью и ёлка в соседнем окне */const c=x+bw/2;box(o,f,c-1.7,c+1.7,2.62,2.84,0,1.8,[1540,1340,1700,1360],S,'ftlrb');for(const s of[-1,1])box(o,f,c+s*1.5-.07,c+s*1.5+.07,0,2.62,1.55,1.69,[1540,1340,1560,1360],S,'flr');box(sn,f,c-1.76,c+1.76,2.84,3.08,0,1.88);box(q.at,f,c-.22,c+.22,2.38,2.6,.3,.62,C.lit,AT,'fblr');for(let k=0;k<6;k++)lamp(bl,f(c-1.6+k*.64,2.72,1.86),COL,.07);if(j+1<m||i+m<n)quad(q.at,f(x+bw+.65,.98,.03),f(x+bw+2.55,.98,.03),f(x+bw+2.55,2.33,.03),f(x+bw+.65,2.33,.03),f.n,C.elka,AT);continue}
    box(sn,f,x+bw*.18,x+bw*.82,1.02,1.12,0,.17,null,1,'ft')}
   if(q.far)continue;
   for(let j=0;j<m;j++){const b=b0+j,x=a0+j*bw;if((b===1||b===6)&&!q.flat)for(let k=0;k<fl;k++){const c=(r()*16)|0,u=1024+(c&3)*256,t=(c>>2)*224,op=c%5===4,y=g0+k*fh,h=op?1.18:fh-.06,yt=op?t+126:t+2,A=x+.05,B=x+bw-.05,d=1.15;box(o,f,A,B,y,y+h,0,d,[u+2,yt,u+254,t+222],S,!k||op?'flrb':'flr');
      if(op||k===fl-1){box(sn,f,A-.04,B+.04,y+h,y+h+(op?.1:.24),op?d-.2:0,d+.06)}else if(r()<.7)box(sn,f,A,B,y+1.2,y+1.29,d,d+.09,null,1,'ft');
      if(r()<.2)for(let e=0;e<9;e++)lamp(bl,f(lerp(A,B,e/8),y+1.05+(e&1?-.22:.05),d+.07),e%2&&r()<.02?GOLD:r()<.5?COL:GOLD,.075)}
    else for(let k=0;k<fl;k++){const w=b===4?[42,86,84]:b===3||b===7?[34,90,80]:[26,102,80];if(b===1||b===6)continue;const y=g0+k*fh+(112-w[2])/112*fh;box(sn,f,x+w[0]/128*bw-.05,x+w[1]/128*bw+.05,y,y+.1,0,.17,null,1,'ft')}}
  }}
function panel(b,k){const o=mk(),{sn,bl,at}=k,r=R(b.p0*7+b.q0*3+900|0),y=b.y+.45,H=b.h,fl=Math.round((H-3)/3),L_=b.p1-b.p0,W_=b.q1-b.q0,p=(b.p0+b.p1)/2,q=(b.q0+b.q1)/2,s=b.side;
  for(const e of[-1,1])facade(o,sn,bl,wall(e>0?b.q1:b.q0,p,y,e,0),L_,H,fl,r,{at,door:e===s,far:b.back&&e!==s,flat:0});
  for(const e of[-1,1]){const f=wall(q,e>0?b.p1:b.p0,y,0,e);if(b.in===e){/* щека арки: внизу стена с надписью, выше прячется в доме */quad(at,f(-W_/2,0),f(W_/2,0),f(W_/2,5.2),f(-W_/2,5.2),f.n,e>0?C.arch:C.conc,AT);continue}
   for(let a=0;a<fl;a+=8){const n=Math.min(8,fl-a),h=(H-3)/fl;quad(o,f(-W_/2,3+a*h),f(W_/2,3+a*h),f(W_/2,3+(a+n)*h),f(-W_/2,3+(a+n)*h),f.n,[1026,898+(8-n)*112,1502,1790],S)}quad(o,f(-W_/2,0),f(W_/2,0),f(W_/2,3),f(-W_/2,3),f.n,[2,1802,380,1918],S)}
  roof(o,sn,bl,b,y+H,r,k);return o}
// крыша: снежная шапка со свесами разной длины, будка лифта, антенны
function roof(o,sn,bl,b,y,r,k){const p=(b.p0+b.p1)/2,q=(b.q0+b.q1)/2,L_=b.p1-b.p0,W_=b.q1-b.q0,P0=b.in===-1?0:.18,P1=b.in===1?0:.18;for(const e of[-1,1]){const f=wall(q,p,y,e,0),n=Math.max(3,Math.round(L_/2.4)),d=W_/2+.2;let h=.12+r()*.3;for(let i=0;i<n;i++){const g=.08+r()*r()*.7,a=-L_/2+L_*i/n,c=a+L_/n;quad(sn,f(a,-h,d),f(c,-g,d),f(c,.32,d),f(a,.32,d),f.n);quad(sn,f(a,-h,d),f(c,-g,d),f(c,-g+.02,d-.2),f(a,-h+.02,d-.2),DN);h=g}quad(sn,f(-L_/2,.32,d),f(L_/2,.32,d),f(L_/2,.5,0),f(-L_/2,.5,0),UP);const t=wall(q,e>0?b.p1:b.p0,y,0,e);if(b.in!==e)quad(sn,t(-d,-.15,.15),t(d,-.15,.15),t(d,.4,.15),t(-d,.4,.15),t.n)}
  if(L_>16)for(let i=0;i<Math.max(1,Math.round(L_/26));i++){const f=wall(q,b.p0+L_*(i+.5)/Math.max(1,Math.round(L_/26)),y,b.side,0);box(o,f,-2.2,2.2,.2,2.7,-2.2,2.2,[1030,900,1100,990],S,'fklr');box(sn,f,-2.35,2.35,2.7,3.05,-2.35,2.35,null,1,'ftklrb');box(at_(k),f,2.9,2.96,.3,3.6,0,.06,C.drk,AT,'fklr');for(const h of[2.4,2.9,3.4])box(at_(k),f,2.4,3.46,h,h+.04,0,.04,C.drk,AT,'fkt')}}
const at_=k=>k.at;

// ---------- всё вместе
function build(sc,d,A){G=new THREE.Group();D=d;const{W,BOX,B,AR,AP,AH}=A,h=(p,q)=>{const m=W(p,q);return d.h(m.x,m.z)},k={sn:mk(),bl:mk(),at:mk()},{sn,bl,at}=k,o0=W(0,0),a0=W(0,1);G.position.set(o0.x,0,o0.z);G.rotation.y=Math.atan2(o0.z-a0.z,a0.x-o0.x);bulb=0;
  const V={'дом с аркой':[2,1],'пятиэтажка у выезда':[1,1],'девятиэтажка':[0,-1,1],'дом у катка':[1,-1,1],'пятиэтажка у въезда':[0,1]},E={0:mk(),1:mk(),2:mk()};PROPS.panelBlock(3,1,0);const own=[];
  for(const b of BOX){b.y=h((b.p0+b.p1)/2,(b.q0+b.q1)/2)-.5;const v=V[b.b.n];if(!v)continue;b.side=v[1];b.back=v[2];if(b.b.arch)b.in=b.p0>AP?-1:1;own.push([panel(b,k),v[0]])}
  // стена над аркой со знаком, свод, огни по краю проёма
  {const y=h(AP,AR.q)-.05,w=AR.arch[1],H=AR.h,r=R(5),o=own[0][0];for(const e of[-1,1]){const f=wall(e>0?AR.q+AR.d/2:AR.q-AR.d/2,AP,y,e,0),fh=(H-3)/8,n=3,bw=w*2/n;quad(o,f(-w,AH),f(w,AH),f(w,3+fh),f(-w,3+fh),f.n,[1540,1100,1900,1118],S);for(let i=0;i<n;i++){const b=[3,7,0][i],a=-w+i*bw;quad(o,f(a,3+fh),f(a+bw,3+fh),f(a+bw,H),f(a,H),f.n,[b*128+1,3*112+1,b*128+127,10*112-1],S);for(let q=1;q<8;q++)if(e<0||q>1){const u=b===0?[26,102]:[34,90],s=3+q*fh+.286*fh;box(sn,f,a+u[0]/128*bw-.05,a+u[1]/128*bw+.05,s,s+.1,0,.17,null,1,'ft')}}
    for(const s of[-1,1])line(bl,f(s*(w+.12),.3,.12),f(s*(w+.12),AH+.15,.12),.42,0,GOLD,.1);line(bl,f(-w-.1,AH+.18,.12),f(w+.1,AH+.18,.12),.42,0,GOLD,.1);
    if(e>0){box(at,f,-4.9,4.9,AH+.55,AH+3,0,1.32,C.drk,AT,'tlrb');quad(at,f(-4.9,AH+.55,1.32),f(4.9,AH+.55,1.32),f(4.9,AH+3,1.32),f(-4.9,AH+3,1.32),f.n,C.sign,AT);box(sn,f,-5,5,AH+3,AH+3.2,.0,1.4)}}
   quad(at,[AR.q-AR.d/2,y+AH,AP-w],[AR.q+AR.d/2,y+AH,AP-w],[AR.q+AR.d/2,y+AH,AP+w],[AR.q-AR.d/2,y+AH,AP+w],DN,C.conc,AT);roof(o,sn,bl,{p0:AP-w,p1:AP+w,q0:AR.q-AR.d/2,q1:AR.q+AR.d/2,side:1,in:0},y+H,r,k)}
  for(const[o,v]of own)G.add(mesh_(o,PROPS.mats['panel'+v]));
  // УРА окнами на девятиэтажке: соседи договорились, один почти
  {const b=B.find(x=>x.n==='девятиэтажка'),f=wall(b.q-b.d/2,b.p-8,h(b.p,b.q)-.05,-1,0),fh=(b.h-3)/8,GL_=[['101','101','111','001','110'],['111','101','111','100','100'],['111','101','111','101','101']];GL_.forEach((g,i)=>g.forEach((s,j)=>[...s].forEach((c,m)=>{if(c==='0')return;const x=(i*4+m-5)*2.1,y=3+(6.4-j)*fh;quad(at,f(x-.8,y+.55,1.26),f(x+.8,y+.55,1.26),f(x+.8,y+2.45,1.26),f(x-.8,y+2.45,1.26),f.n,i===2&&j===4&&m===2?C.blu:C.lit,AT)})))}
  // котельная: кирпич, ворота, вывеска, труба с гирляндой
  for(const b of BOX)if(b.b.k==='kotel'||b.b.k==='box'){const K=b.b.k==='kotel',L_=b.p1-b.p0,W_=b.q1-b.q0,p=(b.p0+b.p1)/2,q=(b.q0+b.q1)/2,y=b.y+.45;for(let e=0;e<4;e++){const s=e&1?1:-1,f=e<2?wall(s>0?b.q1:b.q0,p,y,s,0):wall(q,s>0?b.p1:b.p0,y,0,s),l=e<2?L_:W_,n=Math.max(1,Math.round(l/(K?4.4:4.5)));for(let i=0;i<n;i++){const a=-l/2+l*i/n,c=a+l/n,g=i===(n>>1)&&e<2,H=K?4.4:b.h;quad(at,f(a,0),f(c,0),f(c,H),f(a,H),f.n,K?g?C.gate:C.brick:g?C.door:C.wht,AT);if(K){quad(at,f(a,H),f(c,H),f(c,b.h),f(a,b.h),f.n,[2,440,254,510],AT);if(!g)box(sn,f,a+.7,c-.7,1.62,1.74,0,.16,null,1,'ft')}}
     if(K&&e<2){quad(at,f(-4.4,5.3,.12),f(4.4,5.3,.12),f(4.4,6.95,.12),f(-4.4,6.95,.12),f.n,C.kot,AT);box(sn,f,-4.5,4.5,6.95,7.1,0,.22);line(bl,f(-l/2,b.h-.15,.2),f(l/2,b.h-.15,.2),.8,0,COL,.09)}
     if(!K&&e<2)line(bl,f(-l/2,b.h-.2,.25),f(l/2,b.h-.2,.25),.6,.0,ICE_,.08)}
    roof(at,sn,bl,{...b,side:1,in:0,p0:b.p0,p1:Math.min(b.p1,b.p0+L_)},y+b.h,R(b.p0+300|0),{at:mk()})}
  {const t=B.find(b=>b.tube).tube,y=h(t[0],t[1]),n=10,pt=(i,v)=>{const a=i/n*6.2832,s=lerp(1.35,.95,v/t[2]);return[t[1]+Math.sin(a)*s,y+v,t[0]+Math.cos(a)*s]};for(let i=0;i<n;i++)for(let j=0;j<4;j++){const v=t[2]*j/4,w=t[2]*(j+1)/4,a=(i+.5)/n*6.2832,c=C.tube;quad(at,pt(i,v),pt(i+1,v),pt(i+1,w),pt(i,w),[Math.sin(a),0,Math.cos(a)],[c[0]+4,c[1]+64*(1-(j&1)*0)+(j&1?0:0)-(j&1?64:0)+2,c[2]-4,c[1]+64*(j&1?1:2)-2],AT)}
   for(let i=0;i<72;i++){const v=9+i*.23,a=i*.42,s=lerp(1.35,.95,v/t[2])+.12;lamp(bl,[t[1]+Math.sin(a)*s,y+v,t[0]+Math.cos(a)*s],COL,.11)}}
  // гаражи с трассы: длинный ряд и два ряда спинами
  {const L_=[];for(const b of BOX)if(b.b.k==='garage'){const W_=b.q1-b.q0,n=Math.round((b.p1-b.p0)/3.36),p=(b.p0+b.p1)/2,q=(b.q0+b.q1)/2;for(const s of W_>8?[-1,1]:[-1]){const g=PROPS.garages(n,s>0?1:0);g.position.set(q+(W_>8?s*(W_/2-2.8):0),b.y+.45,p);g.rotation.y=s*Math.PI/2;L_.push(g);const f=wall(s>0?b.q1:b.q0,p,b.y+.45,s,0);line(bl,f(-(b.p1-b.p0)/2,2.42,.2),f((b.p1-b.p0)/2,2.42,.2),.7,0,COL,.08)}
     const f=wall(q,p,b.y+.45,1,0),l=(b.p1-b.p0)/2;box(sn,f,-l-.05,l+.05,2.32,2.62,-W_/2-.02,W_/2+.02,null,1,'ftklr')}
   for(const g of L_)g.updateMatrixWorld(true);const g=PROPS.bake(L_);for(const m of [...g.children]){m.frustumCulled=true;G.add(m)}}
  // гирлянды через двор
  {const e=(p,q,y)=>[q,h(p,q)+y,p];line(bl,e(20,50.2,14),e(7,82.4,2.9),.75,1.6,COL,.1);line(bl,e(-22,50.2,13),e(-9,82.4,2.9),.75,1.6,COL,.1);line(bl,e(-56,83.6,4),e(-58,56.3,10),.75,1.2,GOLD,.1)}
  // ларьки у катка
  [[-28,126,C.k0],[-21.6,122,C.k1]].forEach(([p,q0,u],i)=>{const q=edge(p,q0,5),y=h(p,q)+.02,f=turned(q,p,y,Math.atan2(84-q,-19-p)),w=1.5;quad(at,f(-w,0,1.1),f(w,0,1.1),f(w,2.9,1.1),f(-w,2.9,1.1),f.n,u,AT);box(at,f,-w,w,0,2.9,-1.1,1.1,C.side,AT,'klr');box(at,f,-w-.05,w+.05,1.0,1.08,1.1,1.45,C.wht,AT,'ftlrb');box(sn,f,-w-.2,w+.2,2.9,3.22,-1.3,1.5,null,1,'ftklrb');line(bl,f(-w-.2,2.92,1.55),f(w+.2,2.92,1.55),.32,0,COL,.075)});
  G.add(mesh_(at,material()));{const m=std({color:0xc6ced8,roughness:.92,snow:.5});G.add(mesh_(sn,m))}G.add(mesh_(bl,bulbMat(),false));
  people(h);sc.add(G);d.mat=atlas;return G}

// ---------- зрители у катка: две кучки, подпрыгивают по очереди; когда Кочка идёт боком, поднимают оценки
// издалека хватает грубой сетки: точки в одной клетке (3 см) сливаются, треугольников остаётся в несколько раз меньше
function coarse(m,c=.03){const g=m.geometry,P=g.attributes.position,n=P.count,M=new Map(),id=new Int32Array(n),K=[];for(let i=0;i<n;i++){const k=Math.round(P.getX(i)/c)+','+Math.round(P.getY(i)/c)+','+Math.round(P.getZ(i)/c);let v=M.get(k);if(v===undefined){v=K.length;M.set(k,v);K.push(i)}id[i]=v}const I=[];for(let i=0;i<n;i+=3){const a=id[i],b=id[i+1],d=id[i+2];if(a!==b&&b!==d&&a!==d)I.push(a,b,d)}
  const o=new THREE.BufferGeometry();for(const k in g.attributes){const A=g.attributes[k],z=A.itemSize,T=new A.array.constructor(K.length*z);K.forEach((s,i)=>{for(let j=0;j<z;j++)T[i*z+j]=A.array[s*z+j]});o.setAttribute(k,new THREE.BufferAttribute(T,z,A.normalized))}o.setIndex(I);o.computeBoundingSphere();m.geometry=o}
const GT={},get_=(k,f)=>GT[k]||(GT[k]=f()),LO=[.50,.02,0,1.32,.10],HI=[2.35,.16,0,.50,.02],hv=new THREE.Vector3(),hw=new THREE.Vector3();
function hold(x,dt){for(const o of x.L){const u=o.m.userData,B=u.bones;u.update(dt,{mode:o.b?'stand':'wave'});if(!o.b)continue;const k=sst(0,1,clamp(x.k*1.15-o.j*.07,0,1)),w=.06*Math.sin(x.t*7+o.j*2)*k;
  for(const l of[1,0]){const s=l?1:-1,a=B[l?4:6],e=B[l?5:7],q=i=>lerp(LO[i],HI[i],k);a.rotation.set(-q(0)-w,0,s*q(1));e.rotation.set(-q(3),-s*q(4),0)}
  // ладони в осях человека: по цепочке костей, без пересчёта всей сцены
  hv.set(0,0,0);for(const e of[B[5],B[7]]){hw.set(0,-.27,.04);for(let b=e;b&&b.isBone;b=b.parent){b.updateMatrix();hw.applyMatrix4(b.matrix)}hv.addScaledVector(hw,.5)}o.b.position.set(hv.x,hv.y+lerp(.12,.27,k),hv.z+.06);o.b.rotation.set(-.12*(1-k)+w,0,w*.7)}}
function people(h){const k0=(p,q)=>{const m=DVP.W(p,q);return D.top(m.x,m.z)-.05};const L_=[[[1,'m',-48.8,96,0],[1,'b',-50.4,96,3],[2,'m',-52.1,96,1]],[[2,'b',-33.2,127,2],[1,'m',-34.6,127,-1],[0,'b',-24.6,124,-1]]];
  // живые люди из lyudi.js держат табличку двумя руками: она всегда посередине между ладонями. Нет их файла, встаёт прежняя лепка
  if(window.LYUDI){const NM=[['dal','bab','zap'],['mas','ryb','par']],gb=s=>get_('t'+s,()=>{const o=mk(),f=turned(0,0,0,0);box(o,f,-.29,.29,-.29,.29,0,.025,C['s'+s],AT,'f');box(o,f,-.29,.29,-.29,.29,0,.025,C.wht,AT,'ktlrb');return mesh_(o,atlas,false).geometry});
   crowd=L_.map((l,i)=>{const g=new THREE.Group(),L=[];l.forEach(([v,k,p,q9,s],j)=>{const q=edge(p,q9,3.5+(s===3?-.25:0)),m=LYUDI.make(NM[i][j]),y=k0(p,q);m.position.set(q,y+.03,p);m.rotation.y=q<110?Math.atan2(104-q,-24-p):Math.atan2(98-q,-26-p);let b=null;if(s>=0){b=new THREE.Mesh(gb(s),atlas);m.add(b)}g.add(m);L.push({m,b,j})});G.add(g);return{g,L,k:0,t:i*1.7,ph:i}});for(const x of crowd){hold(x,.02);hold(x,.02)}return}
  crowd=L_.map((l,i)=>{const g=new THREE.Group(),A=[],o=mk();for(const[v,k,p,q9,s]of l){const q=edge(p,q9,3.5+(s===3?-.25:0));const m=k==='m'?SCULPT.man(v):SCULPT.babushka(v),y=k0(p,q),a=q<110?Math.atan2(104-q,-24-p):Math.atan2(98-q,-26-p);m.position.set(q,y,p);m.rotation.y=a;for(let j=0;j<40;j++)m.userData.update(1/30,{mode:s<0?'wave':'stand',speed:0});A.push(m);if(s>=0){const f=turned(q,p,y,a);box(o,f,-.36,.36,1.92,2.64,.2,.24,C['s'+s],AT,'f');box(o,f,-.36,.36,1.92,2.64,.2,.24,C.wht,AT,'k');box(o,f,-.02,.02,.95,1.95,.2,.23,C.drk,AT,'fk')}}
   for(const m of A)m.traverse(x=>{if(x.isMesh&&x.geometry.index)x.geometry=x.geometry.toNonIndexed()});const b=PROPS.bake(A);for(const m of b.children){coarse(m);m.castShadow=false;m.receiveShadow=false}g.add(b);const c=mesh_(o,atlas,false);g.add(c);c.position.y=-.98;G.add(g);return{g,c,k:0,t:i*1.7}})}
// подвинуть к полосе, пока до чистого места не останется e метров
function edge(p,q,e){const s=q<110?.1:-.1;for(let i=0;i<120;i++){const m=DVP.W(p,q);if(D.e(m.x,m.z)<=e)break;q+=s}return q}
function step(dt){if(!G||!G.parent||!crowd.length)return;const c=car,o=DVP.L(c.pos.x,c.pos.z),near=o.q>84&&o.p<0&&o.p>-86,b=near&&Math.abs(c.beta||0)>.22&&c.speed>3?1:0;for(const x of crowd){if(x.L){/* живые: шевелятся, пока игрок рядом */const w=x.g.children[0].position,v=G.visible&&o.q>40&&Math.hypot(w.x-o.q,w.z-o.p)<95;x.g.visible=v;if(!v)continue;x.k+=(b-x.k)*Math.min(1,dt*(b?7:1.4));x.t+=dt*(1+x.k*1.6);x.g.position.y=Math.abs(Math.sin(x.t*4))*.16*x.k;hold(x,dt);continue}if(!near){if(x.k){x.k=0;x.g.position.y=0;x.c.position.y=-.98}continue}x.k+=(b-x.k)*Math.min(1,dt*(b?7:1.4));x.t+=dt*(1+x.k*1.6);x.g.position.y=Math.abs(Math.sin(x.t*4))*(.03+.2*x.k);x.c.position.y=-.98+1.3*x.k}}
return{build,step,get _(){return{G,crowd,atlas}}}})();
