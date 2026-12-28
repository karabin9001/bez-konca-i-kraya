// Небо новогодней ночи и даль. window.DAL
// 1. Сияние, звёзды и лес на горизонте рисует шейдер неба (world.js), здесь только его сила: в погоне тише, к финалу и в полёте ярче, за Дедом слабее.
// 2. Даль одним вызовом и огни дали одним вызовом: деревни, город, ЛЭП с красными огнями, вышка, поезд, дым, редкий салют. Земли там нет, всё стоит в дымке за полем.
// 3. Находки у дороги: каждая одной сеткой. Твёрдое только то, что видно. Задетый снеговик рассыпается.
window.DAL=(()=>{
const D={au:0,k:1,met:.36},Q=new THREE.Quaternion(),v1=new V3(),v2=new V3(),LG=typeof LEGKO!=='undefined'&&LEGKO;let sd=381;const rn=()=>{sd=(Math.imul(sd,1103515245)+12345)>>>0;return(sd>>>8)/16777216};
let far_,ogni,U_,sal={t:-14,n:0},train={on:0,t:18},cm,finds=[],men=[];

// --- картинка дали: рисуем сами. Тёмное: силуэт, светлое горит
const AT={pyl:[0,0,.125,.5],tow:[.125,0,.1875,.5],wire:[.1875,0,.25,.5],hut:[.25,0,1,.125],city:[.25,.125,1,.375],loco:[.25,.375,.4375,.4375],wag:[.4375,.375,.625,.4375],mist:[.625,.375,1,.5]};
function atlas(){return canvasTex(1024,512,(g,w,h)=>{g.clearRect(0,0,w,h);const S='rgb(20,27,42)',L=(a,b,c,d,k=3)=>{g.lineWidth=k;g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()};g.strokeStyle=g.fillStyle=S;g.lineCap='round';
  // опора ЛЭП: ёлочкой, три плеча
  for(const s of[-1,1]){L(64+s*30,254,64+s*7,60,5);L(64+s*7,60,64,8,4);for(const[y,q]of[[52,40],[88,54],[124,40]]){L(64,y,64+s*q,y+5,4);L(64+s*3,y-14,64+s*q,y+5,3);L(64+s*q,y+5,64+s*q,y+15,2)}}
  for(let i=0;i<8;i++){const a=70+i*24,b=a+24,x=y=>7+(y-60)*23/194;L(64-x(a),a,64+x(b),b,2.6);L(64+x(a),a,64-x(b),b,2.6)}
  // вышка на растяжках
  L(152,255,158,4,3);L(168,255,162,4,3);for(let i=0;i<20;i++)L(152+i*.3,250-i*12,168-i*.3,238-i*12,1.6);for(const y of[70,120])for(const s of[-1,1])L(160+s*5,y,160+s*13,y+4,4);
  // провод с провисом
  for(const y of[0,40]){g.lineWidth=5;g.beginPath();g.moveTo(188,8+y);g.quadraticCurveTo(224,150+y,260,8+y);g.stroke()}g.clearRect(256,0,8,256);
  // деревня: крыши, ёлки, церковь
  let x=258;while(x<1016){const q=rn();if(q<.55){const W=20+rn()*22,H=9+rn()*6;g.fillStyle=S;g.fillRect(x,64-H,W,H);g.beginPath();g.moveTo(x-4,64-H);g.lineTo(x+W/2,64-H-11-rn()*6);g.lineTo(x+W+4,64-H);g.fill();g.fillRect(x+W*.72,64-H-14,4,10);for(let i=0;i<2+W/16;i++)if(rn()<.8){g.fillStyle=rn()<.8?'#ffc56a':'#ffe9b8';g.fillRect(x+4+i*9,64-H+3,4,4)}x+=W+6+rn()*12}else{const n=1+rn()*3;g.fillStyle=S;for(let i=0;i<n;i++){const H=18+rn()*26;g.beginPath();g.moveTo(x-7,64);g.lineTo(x,64-H);g.lineTo(x+7,64);g.fill();x+=9}x+=5}}
  g.fillStyle=S;g.fillRect(600,30,26,34);g.fillRect(606,18,14,14);g.beginPath();g.arc(613,16,8,0,7);g.fill();g.fillRect(612,0,2,10);
  // город: панельки, труба, кран
  x=258;while(x<1008){const W=18+rn()*40,H=26+rn()*78;g.fillStyle=rn()<.5?S:'rgb(26,34,52)';g.fillRect(x,192-H,W,H);for(let a=x+3;a<x+W-4;a+=6)for(let b=192-H+4;b<186;b+=7)if(rn()<.42){g.fillStyle=['#ffc873','#ffd998','#fff0cf','#ffb25a','#bcd8ff'][rn()*4.4|0];g.fillRect(a,b,3,3.4)}x+=W+(rn()<.3?10:2)}
  g.fillStyle=S;g.fillRect(440,74,8,118);g.fillRect(770,70,5,122);g.fillRect(740,74,66,4);g.fillRect(906,84,9,108);
  // поезд
  const T=(a,W,lo)=>{g.fillStyle='rgb(34,30,40)';g.beginPath();g.roundRect(a+1,199,W-2,21,4);g.fill();g.fillRect(a+8,219,W-16,4);if(lo){g.fillStyle='#fff3cf';g.fillRect(a+W-12,202,9,6)}for(let i=0;i<(lo?3:9);i++){g.fillStyle=rn()<.86?'#ffcf72':'rgb(60,48,40)';g.fillRect(a+9+i*(W-18)/9,204,(W-18)/9-4.5,7)}};T(256,192,1);T(448,192,0)})}

// --- сетка дали. c — где стоит, o — вынос угла в метрах (вбок и вверх), k: 0 лицом к нам, 1 как поставлен (провода), 2 дым, 3 поезд
function buildFar(sc){const C=[],O=[],V=[],K=[],I=[],P=[],E=[],Z=[],H=[];
  const quad=(p,o,r,k,ph=0,al=1)=>{const b=C.length/3;for(let i=0;i<4;i++){const q=p.length===4?p[i]:p[0];C.push(q[0],q[1],q[2]);O.push(o[i][0],o[i][1]);V.push(i%3?r[2]:r[0],1-(i<2?r[3]:r[1]));K.push(k,ph,al)}I.push(b,b+1,b+2,b,b+2,b+3)},
   box=(w,h,y=0)=>[[-w/2,y],[w/2,y],[w/2,y+h],[-w/2,y+h]],fire=(x,y,z,c,s,t,ph=rn()*6.28)=>{P.push(x,y,z);E.push(...c);Z.push(s);H.push(t,ph)};
  const gy=(s,u)=>prof(clamp(s,S0,S1-10))+5+Math.abs(u)*.012,WR=[1,.60,.24],WY=[1,.78,.42],RD=[1,.05,.02];
  // ЛЭП слева за полем, красные огни через одну
  {let a=null;for(let s=-60,i=0;s<S1+700;s+=165,i++){const u=300+46*Math.sin(s*.0011),x=cx(clamp(s,S0,S1))*.4+u,y=gy(s,u)-3;quad([[x,y,s]],box(30,58),AT.pyl,0);if(i%2)fire(x,y+58,s,RD,5,1);if(a)for(const q of[-11,11]){const h=48;quad([[a[0]+q,a[1]+h-15,a[2]],[x+q,y+h-15,s],[x+q,y+h,s],[a[0]+q,a[1]+h,a[2]]],box(0,0),AT.wire,1)}a=[x,y,s]}}
  // вышки: три огня по мачте
  for(const[s,u]of[[1250,-430],[3420,-360],[5350,360]]){const x=cx(clamp(s,S0,S1))+u,y=gy(s,u)-4;quad([[x,y,s]],box(24,104),AT.tow,0);for(let i=0;i<3;i++)fire(x,y+34+i*34,s,RD,6,1,i*.5)}
  // деревни
  const smoke=(x,y,s)=>quad([[x,y,s]],box(20,52),[rn(),0,1,1],2,rn()*9);
  for(const[s,u,n]of[[520,-330,12],[1180,360,14],[2080,-300,12],[2520,390,16],[2980,-330,15],[3560,300,14],[4120,-420,12],[4760,330,14],[5420,-260,14]]){const x=cx(clamp(s,S0,S1))+u,y=gy(s,u)-2;quad([[x,y,s]],box(170,17,-1),[.25+rn()*.3,0,.70+rn()*.3,.125],0);quad([[x*1.02+30,y+3,s+90]],box(150,15,-1),[.25+rn()*.3,0,.70+rn()*.3,.125],0);
    for(let i=0;i<n;i++)fire(x+(rn()-.5)*150,y+3+rn()*9,s+(rn()-.5)*150,rn()<.75?WR:WY,2.2+rn()*1.6,0);for(let i=0;i<3;i++)smoke(x+(rn()-.5)*120,y+9,s+(rn()-.5)*110)}
  // города: два в стороне, один за границей
  for(const[s,u,w]of[[2650,-760,330],[4250,720,320],[5820,-210,300],[5860,300,340],[-820,120,420]]){const x=cx(clamp(s,S0,S1))+u,y=gy(s,u)-6;quad([[x,y,s]],box(w,w*.235,-4),AT.city,0);quad([[x+w*.45,y,s+130]],box(w*.8,w*.19,-4),[1,.125,.25,.375],0);for(let i=0;i<26;i++)fire(x+(rn()-.5)*w,y+4+rn()*w*.14,s+(rn()-.5)*90,[WR,WY,WY,[.65,.82,1]][rn()*4|0],3,0);fire(x-w*.12,y+w*.17,s,RD,5,1);fire(x+w*.19,y+w*.16,s,RD,5,1)}
  // поезд: тепловоз и девять вагонов, длина вагона 40 м: вдали настоящий сливается в нитку
  for(let i=0;i<10;i++)quad([[0,0,-i*41]],[[-20,0],[20,0],[20,10],[-20,10]],i?AT.wag:AT.loco,3);
  const g=new THREE.BufferGeometry(),A=(n,a,z)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,z));A('position',C,3);A('o',O,2);A('uv',V,2);A('k',K,3);g.setIndex(I);
  U_={uT:U.t,at:{value:atlas()},kn:{value:PURGA._.T2},H:{value:700},fc:{value:new THREE.Color()},ny:{value:0},tr:{value:new THREE.Vector4(0,-999,0,1)},sl:{value:new THREE.Vector4(0,-999,0,-1)},sc:{value:new V3(1,1,1)},dm:{value:1}};
  far_=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:U_,
   vertexShader:`attribute vec2 o;attribute vec3 k;uniform vec4 tr;varying vec2 q;varying vec3 w;varying float f;void main(){q=uv;w=k;vec3 p=position;if(k.x>2.5)p=vec3(tr.x,tr.y+o.y,tr.z+(p.z+o.x)*tr.w);else if(k.x!=1.){vec2 e=normalize(p.xz-cameraPosition.xz);p+=vec3(-e.y*o.x,o.y,e.x*o.x);}
    float L=length(p-cameraPosition);f=(1.-smoothstep(930.,1130.,L))*smoothstep(150.,230.,L);gl_Position=f<=0.?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(p,1.);}`,
   fragmentShader:`uniform sampler2D at,kn;uniform vec3 fc;uniform float uT,ny,dm;varying vec2 q;varying vec3 w;varying float f;void main(){float a=f*ny;vec3 c;
    if(w.x>1.5&&w.x<2.5){float y=q.y,x=(q.x-.5+.16*sin(y*4.+w.y+uT*.25)*y)/(.07+.36*y),n=texture2D(kn,vec2(q.x*.35+w.y,y*.45-uT*.022)).y;a*=smoothstep(1.,.1,abs(x))*smoothstep(0.,.06,y)*(1.-smoothstep(.45,1.,y))*smoothstep(.22,.62,n)*.62;c=vec3(.046,.062,.092);}
    else{vec4 t=texture2D(at,q);a*=t.a;t.rgb*=t.rgb;float l=smoothstep(.10,.34,t.r);c=mix(vec3(.0036,.0060,.0125),t.rgb*1.7*dm,l);}
    if(a<.004)discard;gl_FragColor=vec4(c,a);}`}));
  const G=new THREE.BufferGeometry(),B=(n,a,z)=>G.setAttribute(n,new THREE.Float32BufferAttribute(a,z));for(let i=0;i<60;i++){const a=rn()*6.283,y=rn()*2-1,r=Math.sqrt(1-y*y),k=.80+.20*rn(),f=rn()*6.28;for(let j=0;j<4;j++){/* искра и три её следа позади */const q=[1,.55,.30,.16][j];P.push(Math.cos(a)*r*k,y*k,Math.sin(a)*r*k);E.push(q,q,q);Z.push(3.4-j*.5);H.push(2+j,f)}}
  B('position',P,3);B('c',E,3);B('z',Z,1);B('t',H,2);
  ogni=new THREE.Points(G,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,uniforms:U_,
   vertexShader:`attribute vec3 c;attribute float z;attribute vec2 t;uniform float H,uT,ny,dm;uniform vec4 sl;uniform vec3 sc;varying vec3 q;void main(){vec3 p=position;float a=ny;q=c;
    if(t.x>1.5){float T=sl.w-(t.x-2.)*.085;q=c*mix(vec3(1.,.95,.85),sc,smoothstep(0.,.22,T));p=sl.xyz+p*52.*(1.-exp(-T*2.6))-vec3(0.,5.*T*T,0.);a*=T<0.?0.:smoothstep(0.,.04,T)*(1.-smoothstep(1.0,2.3,T))*(.65+.35*sin(uT*21.+t.y))*1.1;}
    else if(t.x>.5)a*=.12+1.1*smoothstep(.0,.5,sin(uT*1.7+t.y*.4));else a*=1.5*dm*(.86+.14*sin(uT*(1.1+t.y*.3)+t.y*9.));
    vec4 v=viewMatrix*vec4(p,1.);float d=length(v.xyz),s=z*H/max(d,1.);a*=(1.-smoothstep(960.,1140.,d))*smoothstep(110.,190.,d);float g=max(s,3.4);a*=mix(1.,s/g,.6);q*=a;gl_Position=a<.004?vec4(2.,2.,2.,1.):projectionMatrix*v;gl_PointSize=min(g,22.)*1.7;}`,
   fragmentShader:'varying vec3 q;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(q*(smoothstep(.62,.30,r)*1.25+.20*exp(-r*r*4.)*(1.-smoothstep(.8,1.,r))),1.);}'}));
  for(const o of[far_,ogni]){o.frustumCulled=false;o.matrixAutoUpdate=false;o.visible=false;sc.add(o)}far_.renderOrder=-3;ogni.renderOrder=-2;far_.name='dal';ogni.name='dal_ogni'}

// --- сила сияния и ход дали. Зовёт общий кадр после камеры
const SC=[[.35,1,.45],[1,.30,.24],[1,.78,.30],[.45,.66,1],[1,.42,.85]];let ut=-1,seen=0;
D.step=()=>{const u=sky.material.uniforms;if(!far_)return;if(!u.kn.value)u.kn.value=PURGA._.T2;const t=U.t.value,dt=ut<0?0:clamp(t-ut,0,.1),z=cam.position.z,fly=!!(window.POLET&&POLET.on),ps=car.pos.z;ut=t;
  const ny=NY.on?sst(.72,1,WX.nt)*(1-WX.mist)*(1-WX.rain):0,play=state!=='menu'&&state!=='load';u.ny.value=ny;u.qq.value=post.q>0&&!(LG&&post.q<2)?1:0;
  const H=R_()/(2*Math.tan(cam.fov*Math.PI/360));u.pxs.value=1/H;U_.H.value=H;
  // тихо в меню и на старте, в погоне почти гаснет, после неё возвращается и растёт до самого финала; в полёте во всю силу
  const ch=DEMO.on&&play?near01(ps,1800,2925,60):0,w=fly?1.12:lerp(lerp(.80,.22,ch),1.18,sst(3850,4850,ps)),br=.86+.14*Math.sin(t*.11)+.06*Math.sin(t*.29+1);D.au+=(w*br*D.k-D.au)*(dt?Math.min(1,dt*.7):0);if(!D.au||D.snap){D.au=w*br*D.k;D.snap=0}u.au.value=D.au*(calm?.8:1);U.au.value=ny*Math.min(1,D.au)*(calm?.8:1);
  {const m=NY.mor,q=u.dd.value;if(m&&m.visible){v1.copy(m.position);v1.y+=m.scale.x*.72;v1.sub(cam.position).normalize().applyQuaternion(Q.copy(sky.quaternion).invert());q.set(v1.x,v1.y,v1.z,.62)}else q.w=0}
  {/* стена метели по краям карты вполсилы, пока едем по дороге: за ней теперь есть на что смотреть. Подъехал к краю, она прежняя */const K=PURGA.u.kP.value;if(ny>.01&&!fly)K.x*=lerp(1,lerp(D.met,1,PURGA.edge),ny)}
  const on=ny>.01&&!fly&&!INTRO_();far_.visible=ogni.visible=on;for(const f of finds)f.o.visible=NY.on&&!fly&&Math.abs(f.z-z)<(LG||!post.q?170:300);if(NY.on&&mat_){/* днём снеговики не слепят, без снега на земле лампы скромнее */mat_.color.setScalar(lerp(.62,1,WX.nt));for(const l of lm)l.i=l.i0*lerp(.42,1,WX.snow)}if(NY.on&&state==='play'&&!fly){knock();hop(dt)}if(!on)return;
  U_.ny.value=ny*lerp(1,.75,ch);U_.dm.value=lerp(1,.45,ch);
  // поезд: то обгоняет, то навстречу, между ними полминуты тишины
  const T=train,tr=U_.tr.value;if(!T.on){T.t-=dt;if(T.t<0){T.on=1;T.d=T.d===1?-1:1;T.s=T.d>0?z-120:z+1150;T.v=T.d>0?46:30}else tr.y=-9999}if(T.on){T.s+=T.v*T.d*dt;const s=clamp(T.s,S0,S1);tr.set(cx(s)*.3-395,prof(s)+9,T.s,T.d);if(T.d>0?T.s>z+1560:T.s<z-420){T.on=0;T.t=26+rn()*22}}
  // салют: три залпа над деревней впереди, потом долго ничего. В погоне не стреляют
  const S=sal,q=U_.sl.value;if(S.t>=0||S.n){S.t+=dt;if(S.t>2.35){if(S.n>0){S.n--;S.t=-.25-rn()*.5;q.x=S.x+(rn()-.5)*90;q.y=S.y+(rn()-.5)*34;q.z=S.z+(rn()-.5)*60;U_.sc.value.set(...SC[rn()*5|0])}else{S.t=-(20+rn()*26);S.n=0}}}else if((S.t+=dt)>=0){if(ch>.05||ps>3090&&ps<3864&&rn()<.6)S.t=-12;else{const sg=rn()<.5?-1:1;S.x=cx(clamp(z,S0,S1))+sg*(330+rn()*160);S.y=prof(clamp(z+600,S0,S1))+105;S.z=z+620+rn()*120;q.set(S.x,S.y,S.z,0);S.n=2+(rn()*2|0);U_.sc.value.set(...SC[rn()*5|0])}}q.w=S.t>2.35?-1:S.t};
const R_=()=>GAME_().domElement.height,GAME_=()=>D.R||(D.R=window.GAME?GAME.R:{domElement:{height:720}}),INTRO_=()=>false;
D.reset=()=>{D.snap=1;ut=-1;train.on=0;train.t=6+rn()*10;sal.t=-8-rn()*8;sal.n=0;U_&&(U_.tr.value.y=-9999,U_.sl.value.w=-1);for(const m of men)if(!m.on)raise(m);if(cat&&(cat.X||cat.Z)){shift(0,0,0);cat.t=1}};
D._={sal,train,get U(){return U_},finds,men,get far(){return far_},get ogni(){return ogni}};

// ================= НАХОДКИ
let mat_,tx_,cat=null;const lm=[];const CL={'мор':[0,0,512,96],'мел':[0,96,512,64],'ост':[0,160,192,192],'тв':[192,160,256,192],'рад':[0,352,512,80],'рыб':[0,432,256,80],'про':[256,432,256,80],'эф':[448,160,64,32],'бел':[470,300,20,20]},rect=n=>{const[a,b,w,h]=CL[n];return[a/512,1-(b+h)/512,(a+w)/512,1-b/512]};
const signs=()=>canvasTex(512,512,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);const F='"Sofia Sans Extra Condensed","Arial Narrow",sans-serif',T=(n,bg,c,L)=>{const[x,y,W,H]=CL[n];g.fillStyle=bg;g.fillRect(x,y,W,H);g.textAlign='center';g.textBaseline='middle';for(const[t,px,yy,col]of L){g.fillStyle=col||c;g.font='800 '+px+'px '+F;g.fillText(t,x+W/2,y+yy,W-14)}};
  T('мор','#c5202a','#fff6e0',[['МОРОЖЕНОЕ',88,52]]);T('мел','#fff3d6','#7a1a1a',[['горячее закончилось',50,34]]);T('ост','#f3c21a','#16181c',[['А',96,48],['№ 31',50,112],['до января, без остановок',26,160]]);
  T('рад','#16283f','#ffd97a',[['РАДИО «ОБОЧИНА»',54,27],['студия. Стучите лопатой',34,62,'#d9e6f5']]);T('рыб','#e9e2cf','#1d3a52',[['РЫБА НА ОБЕДЕ',48,26],['клёв с 2-го числа',32,58]]);T('про','#f5f2ea','#a01218',[['ПРОДАМ',46,24],['не бита, не крашена, не машина',26,58,'#22262c']]);T('эф','#d01018','#fff',[['В ЭФИРЕ',24,17]]);
  // телевизор: ёлка и без пяти
  {const[x,y,W,H]=CL['тв'],q=g.createLinearGradient(0,y,0,y+H);q.addColorStop(0,'#17317a');q.addColorStop(1,'#4b7fd6');g.fillStyle=q;g.fillRect(x,y,W,H);g.fillStyle='#e8f1ff';for(let i=0;i<40;i++)g.fillRect(x+rn()*W,y+rn()*H,3,3);g.fillStyle='#1c7a3c';for(let i=0;i<3;i++){g.beginPath();g.moveTo(x+62,y+26+i*34);g.lineTo(x+30-i*6,y+84+i*34);g.lineTo(x+94+i*6,y+84+i*34);g.fill()}g.fillStyle='#ffd24a';g.beginPath();g.arc(x+62,y+26,9,0,7);g.fill();g.fillStyle='#fff';g.font='800 84px '+F;g.textAlign='center';g.fillText('23:55',x+172,y+62);g.font='800 30px '+F;g.fillText('и так весь день',x+172,y+104)}});
// сборщик: деталь, матрица, цвет, свечение (меньше нуля лёд), кусок картинки
function kit(s0,u0,a0=0){const ca_=Math.cos(a0),sa_=Math.sin(a0),P=[],N=[],T=[],C=[],E=[],o0=new V3(cx(s0)+u0,base(s0,u0),s0),M=new THREE.Matrix4(),e=new THREE.Euler(),m3=new THREE.Matrix3(),p=new V3(),B=rect('бел'),bw=(B[0]+B[2])/2,bh=(B[1]+B[3])/2;
  const k={o0,n:()=>P.length/3,
   add(g,x,y,z,o={}){g=g.index?g.toNonIndexed():g;const{c=[.8,.8,.8],e:em=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1,r=null}=o;M.compose(p.set(x*ca_+z*sa_,y,z*ca_-x*sa_).clone(),Q.setFromEuler(e.set(rx,ry+a0,rz,'YXZ')),new V3(sx,sy,sz));m3.getNormalMatrix(M);const a=g.attributes,b=r&&rect(r);for(let i=0;i<a.position.count;i++){p.fromBufferAttribute(a.position,i).applyMatrix4(M);P.push(p.x,p.y,p.z);p.fromBufferAttribute(a.normal,i).applyMatrix3(m3).normalize();N.push(p.x,p.y,p.z);b?T.push(lerp(b[0],b[2],a.uv.getX(i)),lerp(b[1],b[3],a.uv.getY(i))):T.push(bw,bh);C.push(c[0],c[1],c[2]);E.push(em)}return k},
   // земля под точкой: s вперёд, u вбок от середины находки, в мировых осях
   at:(x,z)=>[o0.x+x*ca_+z*sa_,o0.z+z*ca_-x*sa_],gy:(x,z)=>{const[X,Z]=k.at(x,z);return base(Z,X-cx(Z))-o0.y},
   done(name){const g=new THREE.BufferGeometry();for(const[n,a,z]of[['position',P,3],['normal',N,3],['uv',T,2],['color',C,3],['em',E,1]])g.setAttribute(n,new THREE.Float32BufferAttribute(a,z));const o=new THREE.Mesh(g,mat_);o.position.copy(o0);o.name='nahodka';o.castShadow=!LG;o.receiveShadow=true;g.computeBoundingSphere();return o}};return k}
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d),cyl=(a,b,h,n=8)=>new THREE.CylinderGeometry(a,b,h,n),pl=(w,h)=>new THREE.PlaneGeometry(w,h),SN=[.72,.77,.84];let ball,bal2;
const lump=(r,n,m,k,q)=>{const g=new THREE.SphereGeometry(r,n,m),p=g.attributes.position;for(let i=0;i<p.count;i++){v1.fromBufferAttribute(p,i);const f=1+k*noise(v1.x*2.6/r+q,v1.z*2.2/r+v1.y*1.9/r);p.setXYZ(i,v1.x*f,v1.y*f,v1.z*f)}g.computeVertexNormals();return g};
// снеговик: h рост, ry куда смотрит, hat 0 ведро, 1 ушанка, 2 колпак; o: sit, arm (руки вперёд)
function man(k,x,z,h,ry,hat=0,o={}){const y=k.gy(x,z)-.05+(o.y||0),a=k.n(),s=h/1.75,f=(g,X,Y,Z,q)=>{const c=Math.cos(ry),w=Math.sin(ry);k.add(g,x+(X*c+Z*w)*s,y+Y*s,z+(Z*c-X*w)*s,{...q,ry:ry+(q.ry||0),sx:(q.sx||1)*s,sy:(q.sy||1)*s,sz:(q.sz||1)*s})};
  f(ball,0,.42,0,{c:SN,sx:.50,sy:.46,sz:.50});f(ball,0,1.02,0,{c:SN,sx:.37,sy:.35,sz:.37,ry:1});f(ball,0,1.48,0,{c:SN,sx:.26,sy:.25,sz:.26,ry:2});
  f(cyl(.003,.042,.30,6),0,1.47,.36,{c:[.85,.24,.03],rx:Math.PI/2});for(const q of[-1,1]){f(bal2,q*.09,1.55,.225,{c:[.012,.012,.014],sx:.03,sy:.03,sz:.02});const A=o.arm?1:0;f(cyl(.016,.026,.62,5),q*(A?.30:.52),A?1.12:1.16,A?.34:0,{c:[.09,.055,.03],rz:A?0:-q*1.05,rx:A?1.35:0})}
  for(let i=0;i<3;i++)f(bal2,0,.90+i*.13,.335-.03*Math.abs(i-1),{c:[.02,.02,.022],sx:.032,sy:.032,sz:.02});
  const sc=o.sc||[.55,.03,.03];f(new THREE.TorusGeometry(.235,.055,6,12),0,1.27,0,{c:sc,rx:Math.PI/2});f(box(.10,.40,.04),.13,1.05,.33,{c:sc,rz:.12});
  if(hat===0)f(cyl(.15,.21,.30,12),.02,1.80,0,{c:[.30,.36,.42],rz:-.12});else if(hat===1){f(cyl(.235,.25,.17,12),0,1.69,0,{c:[.12,.075,.045]});f(ball,0,1.76,0,{c:[.10,.06,.035],sx:.21,sy:.12,sz:.21});for(const q of[-1,1])f(ball,q*.245,1.50,0,{c:[.12,.075,.045],sx:.05,sy:.15,sz:.10})}else{f(cyl(.01,.23,.42,12),0,1.88,0,{c:[.60,.03,.03],rz:.14});f(new THREE.TorusGeometry(.225,.05,6,12),0,1.67,0,{c:[.85,.85,.85],rx:Math.PI/2});f(bal2,-.03,2.10,0,{c:[.9,.9,.9],sx:.06,sy:.06,sz:.06})}
  const q=k.at(x,z);return{x:q[0],z:q[1],r:.42*s,a,b:k.n(),on:1}}
const lamp=(k,x,y,z,c,i)=>{const q=k.at(x,z);const l={x:q[0],y:k.o0.y+y,z:q[1],c,i,i0:i,ny:1};LAMPS.push(l);lm.push(l)},hard=(k,x,z,r)=>{const q=k.at(x,z);solids.push({x:q[0],z:q[1],r,k:'post',ny:1})};
function put_(sc,k,M,z){const o=k.done();for(const m of M){m.o=o;men.push(m)}sc.add(o);finds.push({o,z});return o}

function buildFinds(sc){ball=lump(1,14,10,.05,3);bal2=new THREE.SphereGeometry(1,7,5);tx_=signs();mat_=std({map:tx_,vertexColors:true,roughness:.86,snow:'(vEm<-.5?0.:vEm>.01?.12:.5)'});mat_.onBeforeCompile=s=>{s.vertexShader='attribute float em;varying float vEm;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvEm=em;');
   s.fragmentShader='varying float vEm;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nif(vEm<-.5)roughnessFactor=.14;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*max(vEm,0.);')};mat_.customProgramCacheKey=()=>'nahodka';
  // лицом к дороге: справа (u<0) дорога в стороне +x
  const face=sd=>-sd*Math.PI/2;
  // 1. студия радио «Обочина» в сугробе: окошко, антенна с огоньком, дверь. Далеко в поле, за погоней
  {const s=3058,u=23,k=kit(s,u,-.55),f=face(1),g=k.gy(0,0);k.add(lump(1,22,12,.16,8),0,g-.3,0,{c:SN,sx:3.6,sy:2.7,sz:4.4});k.add(box(.12,.9,1.3),-3.02,g+1.15,1.0,{c:[1,.66,.28],e:.80,rz:-.12});for(const q of[-.62,0,.62])k.add(box(.16,1.0,.07),-3.06,g+1.15,1.0+q,{c:[.20,.12,.07],rz:-.12});k.add(box(.2,1.75,.95),-3.12,g+.75,-.75,{c:[.16,.22,.30],rz:-.06});k.add(bal2,-3.27,g+.8,-.42,{c:[.8,.6,.2],sx:.05,sy:.05,sz:.05});
   k.add(pl(4.2,.67),-3.02,g+2.22,.1,{c:[1,1,1],e:.55,ry:f,rx:0,r:'рад'});k.add(pl(.7,.35),-3.26,g+1.86,-.75,{c:[1,1,1],e:1.3,ry:f,r:'эф'});
   k.add(cyl(.04,.07,8.4,6),.4,g+6.2,0,{c:[.42,.08,.06]});for(let i=0;i<5;i++)k.add(cyl(.018,.018,1.9-i*.26,4),.4,g+6.4+i*.85,0,{c:[.55,.57,.6],rx:Math.PI/2});for(const q of[-1,1])k.add(cyl(.01,.01,7.6,3),.4,g+5.2,q*1.9,{c:[.3,.3,.32],rx:-q*.56});k.add(bal2,.4,g+10.5,0,{c:[1,.06,.03],e:3.5,sx:.14,sy:.14,sz:.14});
   k.add(cyl(.16,.16,.9,8),1.2,g+2.5,-1.6,{c:[.25,.12,.09]});const M=[man(k,-4.6,3.4,1.7,f-.2,2,{sc:[.04,.20,.45]})];put_(sc,k,M,s);hard(k,-.6,0,3.0);lamp(k,-4.2,g+2.4,.8,[1,.66,.34],1.5);}
  // 2. остановка: снеговик с чемоданом и маленький ждут тридцать первый
  {const s=3160,u=-13.6,k=kit(s,u),f=face(-1),g=k.gy(-.6,0),B=[.20,.36,.44];k.add(box(2.1,.14,4.6),-.6,g+2.52,0,{c:[.52,.54,.56]});k.add(box(.12,2.5,4.4),-1.5,g+1.25,0,{c:B});for(const q of[-1,1])k.add(box(1.7,2.5,.12),-.72,g+1.25,q*2.16,{c:[.74,.70,.60]});k.add(box(.42,.10,3.2),-1.15,g+.55,0,{c:[.36,.20,.10]});for(const q of[-1,1])k.add(box(.3,.5,.14),-1.15,g+.25,q*1.3,{c:[.3,.3,.32]});for(let i=0;i<5;i++)k.add(box(.03,.34,.34),-1.42,g+1.75,-1.5+i*.75,{c:[[.75,.10,.08],[.85,.62,.10],[.10,.40,.62]][i%3],rx:Math.PI/4});
   const p=k.gy(1.4,3.0);k.add(cyl(.045,.045,2.9,6),1.4,p+1.4,3.0,{c:[.5,.52,.54]});k.add(pl(1.2,1.2),1.45,p+2.6,2.98,{c:[1,1,1],e:.42,ry:Math.PI-.35,r:'ост'});k.add(pl(1.2,1.2),1.45,p+2.6,3.02,{c:[.4,.4,.42],ry:-.35});
   const M=[man(k,.9,.5,1.85,f-.9,1,{sc:[.10,.28,.12]}),man(k,.8,-1.0,1.05,f-.7,2,{sc:[.7,.42,.05]})];{const y=k.gy(1.1,1.35);k.add(box(.30,.52,.78),1.1,y+.28,1.45,{c:[.30,.13,.06],ry:.2});k.add(new THREE.TorusGeometry(.10,.02,5,8),1.1,y+.56,1.45,{c:[.1,.05,.03],ry:Math.PI/2+.2});k.add(box(.32,.06,.80),1.1,y+.42,1.45,{c:[.55,.38,.12],ry:.2})}
   put_(sc,k,M,s);hard(k,-1.3,-1.7,.5);hard(k,-1.3,0,.5);hard(k,-1.3,1.7,.5);for(const q of[-1,1])for(const x of[-.72,-.42,-.12])hard(k,x,q*2.16,.18);hard(k,1.4,3.0,.12);lamp(k,-.5,g+2.35,0,[1,.80,.52],1.8)}
  // 3. замёрзший ручей: снеговик-рыбак, лунки, кот ждёт. Лёд лежит на земле, под колёсами ничего не меняет
  {const s=3243,u=22,k=kit(s,u),V=[],n=36,I=[],c=.055,Lm=X=>3.2*Math.sin(X*.16)+1.1*Math.sin(X*.43+1),Lw=X=>(2.5+.9*Math.sin(X*.31+2))*sst(-10.4,-5,X)*(1-sst(8,14.2,X))+.05;const g=new THREE.BufferGeometry(),NN=[],UV=[];for(let i=0;i<=n;i++){const X=-10+i*.675,mid=Lm(X),w=Lw(X);for(let j=0;j<=6;j++){const zz=mid+(j/3-1)*w,e=Math.abs(j/3-1);V.push(X,k.gy(X,zz)+c-(e>.99?.10:0),zz);NN.push(0,1,0);UV.push(0,0)}}
   for(let i=0;i<n;i++)for(let j=0;j<6;j++){const a=i*7+j;I.push(a,a+1,a+7,a+1,a+8,a+7)}g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(NN,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);k.add(g,0,0,0,{c:[.15,.26,.34],e:-1});
   // снежный борт по берегу
   {const V=[],I=[],m=60,A=[[-.42,-.03],[-.12,.055],[.30,.10],[.85,.06],[1.75,-.16]];for(const q of[-1,1])for(let i=0;i<=m;i++){const X=-10.2+i*24.8/m,z0=Lm(X)+q*(Lw(X)+.22*noise(X*1.1+4,q*5)),f=.85+.45*noise(X*1.7,q*7+z0*.6),b=V.length/3;for(const[d,h]of A){const Z=z0+q*d*f;V.push(X,k.gy(X,Z)+c+h*f+(h>0?.05*noise(X*2.7+d*3,Z*2.3):0),Z)}if(i<m)for(let j=0;j<4;j++){const a=b+j,e=a+5;q>0?I.push(a,a+1,e,a+1,e+1,e):I.push(a,e,a+1,a+1,e,e+1)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(V.length/3*2),2));g.setIndex(I);g.computeVertexNormals();k.add(g,0,0,0,{c:SN})}
   // трава и кусты сквозь лёд не растут
   for(const h of chunks)if(Math.abs(h.s0+CH/2-s)<CH/2+16)for(const t of h.inst||[])if(t.lod==='thin'||t.lod==='near2'){const B=t.instanceMatrix.array;let f=0;for(let i=0;i<B.length;i+=16){const x=B[i+12]-k.o0.x,z=B[i+14]-k.o0.z;if(x>-10.6&&x<14.6&&Math.abs(z-Lm(x))<Lw(x)+(t.lod==='thin'?.3:.7)){B.fill(0,i,i+12);f=1}}if(f)t.instanceMatrix.needsUpdate=true}
   const X=-4.5,Zc=3.2*Math.sin(X*.16)+1.1*Math.sin(X*.43+1),y=k.gy(X,Zc)+c;for(const[a,b]of[[0,0],[2.6,1.0],[4.6,3.1]]){k.add(cyl(.30,.30,.03,12),X+a,k.gy(X+a,Zc+b)+c+.02,Zc+b,{c:[.006,.012,.02],e:-1});k.add(new THREE.TorusGeometry(.34,.07,5,12),X+a,k.gy(X+a,Zc+b)+c+.03,Zc+b,{c:SN,rx:Math.PI/2})}
   const M=[man(k,X+.2,Zc-1.55,1.55,.0,1,{arm:1,y:.12,sc:[.05,.22,.42]})];k.add(cyl(.012,.02,1.7,5),X+.15,y+1.25,Zc-.55,{c:[.35,.22,.10],rx:1.05});k.add(cyl(.004,.004,1.55,3),X+.12,y+.85,Zc+.16,{c:[.6,.6,.62]});M[0].b=k.n();/* удочка рассыпается вместе с рыбаком */k.add(box(.55,.36,.42),X+.2,y+.16,Zc-1.85,{c:[.10,.24,.16]});
   // кот
   {const q=[.62,.27,.06],a=X+1.35,b=Zc-.25,n0=k.n();k.add(ball,a,y+.24,b,{c:q,sx:.17,sy:.24,sz:.22});k.add(bal2,a-.12,y+.56,b+.06,{c:q,sx:.14,sy:.13,sz:.14});for(const e of[-1,1])k.add(cyl(.002,.045,.10,4),a-.14,y+.70,b+.06+e*.075,{c:q});k.add(cyl(.03,.02,.5,5),a+.28,y+.14,b-.05,{c:q,rz:1.1});cat={a:n0,b:k.n(),x0:k.o0.x+a,z0:k.o0.z+b,X:0,Y:0,Z:0,t:1}}
   k.add(cyl(.17,.13,.30,10),X-1.1,y+.15,Zc-1.0,{c:[.42,.44,.47]});k.add(bal2,X-1.1,y+.36,Zc-1.0,{c:[.45,.5,.52],sx:.06,sy:.18,sz:.12,rz:.3});
   const p=k.gy(-9.6,-3.4);for(const q of[-.55,.55])k.add(cyl(.035,.035,1.5,5),-9.6-q*.479,p+.7,-3.4+q*.878,{c:[.24,.15,.08]});k.add(pl(1.75,.55),-9.66,p+1.25,-3.43,{c:[1,1,1],e:.30,ry:-Math.PI/2-.5+.0,r:'рыб'});k.add(pl(1.75,.55),-9.645,p+1.25,-3.42,{c:[.35,.24,.14],ry:Math.PI/2-.5});
   cat.o=put_(sc,k,M,s);hard(k,X+.2,Zc-1.85,.30);for(const q of[-.55,.55])hard(k,-9.6-q*.479,-3.4+q*.878,.10);lamp(k,X+.9,y+1.9,Zc-1.2,[1,.70,.38],1.3)}
  // 4. ларёк с мороженым и очередь: четверо по росту, последний совсем маленький
  {const s=3337,u=-16.2,k=kit(s,u,.62),f=face(-1),g=k.gy(0,0);k.add(box(2.2,2.5,2.9),-.4,g+1.2,0,{c:[.12,.34,.52]});k.add(box(2.7,.18,3.4),-.3,g+2.52,0,{c:[.70,.72,.74]});k.add(box(.08,1.05,1.9),.72,g+1.55,0,{c:[1,.70,.36],e:.62});for(const q of[-.95,-.32,.32,.95])k.add(box(.12,1.1,.06),.74,g+1.55,q,{c:[.8,.82,.84]});k.add(box(.55,.07,2.2),.98,g+.98,0,{c:[.72,.74,.76]});
   k.add(pl(4.0,.75),1.12,g+3.02,0,{c:[1,1,1],e:.75,ry:f,r:'мор'});k.add(pl(4.0,.75),1.10,g+3.02,0,{c:[.3,.05,.05],ry:-f});k.add(pl(2.2,.28),.77,g+.68,0,{c:[1,1,1],e:.40,ry:f,r:'мел'});for(let i=0;i<4;i++)k.add(box(.62,.05,.42),.98,g+2.36,-.99+i*.66,{c:i%2?[.85,.85,.82]:[.62,.05,.06],rz:-.32,sz:1.5});
   // рожок на крыше
   k.add(cyl(.02,.34,.95,10),-.5,g+3.15,.9,{c:[.62,.36,.12],rz:Math.PI});k.add(ball,-.5,g+3.80,.9,{c:[.88,.80,.70],sx:.40,sy:.36,sz:.40});k.add(ball,-.5,g+4.18,.9,{c:[.80,.42,.46],sx:.30,sy:.28,sz:.30});
   const M=[man(k,2.0,.5,1.85,-f,0,{arm:1}),man(k,2.7,2.05,1.70,-f+.75,1,{sc:[.08,.26,.40]}),man(k,3.1,3.55,1.45,Math.PI+.1,2,{sc:[.62,.44,.06]}),man(k,3.3,4.75,.95,Math.PI,0,{sc:[.12,.34,.14]})];
   put_(sc,k,M,s);hard(k,-.4,-.8,1.05);hard(k,-.4,.8,1.05);lamp(k,2.4,g+2.7,.8,[1,.72,.42],2.0)}
  // 5. диван и телевизор посреди поля: снеговики досматривают старый год. Экран к дороге, зрители спиной
  {const s=3424,u=20,k=kit(s,u,.80),g=k.gy(0,-1.2),W=[.42,.10,.09];k.add(box(2.7,.42,1.0),0,g+.34,-1.2,{c:W});k.add(box(2.7,.62,.30),0,g+.74,-1.76,{c:W,rx:.10});for(const q of[-1,1])k.add(box(.28,.40,1.05),q*1.42,g+.62,-1.2,{c:[.36,.08,.075]});
   const y=k.gy(0,2.6);k.add(box(1.9,.80,.70),0,y+.40,2.75,{c:[.26,.14,.07]});k.add(box(2.3,1.65,.62),0,y+1.62,2.80,{c:[.05,.045,.05]});k.add(pl(2.06,1.46),0,y+1.64,2.47,{c:[1,1,1],e:1.35,ry:Math.PI,r:'тв'});for(const q of[-1,1])k.add(cyl(.014,.014,1.2,4),q*.32,y+3.0,2.8,{c:[.6,.62,.65],rz:-q*.55});
   k.add(new THREE.PlaneGeometry(3.6,3.2).rotateX(-Math.PI/2),0,k.gy(0,.6)+.08,.6,{c:[.34,.05,.06]});k.add(new THREE.PlaneGeometry(3.0,2.6).rotateX(-Math.PI/2),0,k.gy(0,.6)+.095,.6,{c:[.62,.42,.20]});
   // торшер и столик с мандаринами
   const t=k.gy(-2.2,-1.4),m=k.gy(1.5,.5);k.add(cyl(.03,.03,1.75,6),-2.2,t+.87,-1.4,{c:[.4,.3,.12]});k.add(cyl(.20,.36,.42,12),-2.2,t+1.86,-1.4,{c:[1,.60,.26],e:1.5});k.add(cyl(.36,.36,.05,12),1.5,m+.52,.5,{c:[.38,.22,.10]});k.add(cyl(.04,.06,.5,6),1.5,m+.26,.5,{c:[.30,.17,.08]});for(let i=0;i<5;i++)k.add(bal2,1.5+.14*Math.cos(i*1.3),m+.60+(i===4?.09:0),.5+.14*Math.sin(i*1.3),{c:[.95,.32,.02],sx:.075,sy:.07,sz:.075});
   const M=[man(k,-.62,-1.0,1.5,0,2,{y:.36,arm:1}),man(k,.62,-1.0,1.35,0,1,{y:.36,sc:[.05,.22,.42]})];put_(sc,k,M,s);hard(k,-.8,-1.5,.6);hard(k,.8,-1.5,.6);hard(k,-2.2,-1.4,.16);hard(k,1.5,.5,.34);hard(k,0,2.8,1.0);lamp(k,-2.0,t+2.1,-1.7,[1,.62,.30],1.6);lamp(k,0,y+1.5,1.0,[.40,.58,1],1.5)}
  // 6. снежная «машина» на продажу: слеплена с Кочки, вместо фар мандарины
  {const s=3513,u=17.4,k=kit(s,u),g=k.gy(0,0),b=(w,h,d,x,y,z,o={})=>{const q=box(w,h,d,1,1,1),p=q.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)*(1+.05*noise(i*3.1,2)),p.getY(i)*(1+.05*noise(i*1.7,5)),p.getZ(i)*(1+.02*noise(i*2.3,9)));q.computeVertexNormals();k.add(q,x,g+y,z,{c:SN,...o})};
   b(1.62,.62,3.7,0,.74,0);b(1.40,.62,1.9,0,1.30,.25);b(1.74,.16,3.86,0,.44,0,{c:[.60,.65,.72]});b(1.30,.42,.04,0,1.32,-.73,{c:[.16,.19,.24],rx:-.20});for(const q of[-1,1]){b(.04,.38,1.5,q*.71,1.33,.28,{c:[.16,.19,.24]});for(const z of[-1.15,1.15])k.add(cyl(.33,.33,.22,12),q*.76,g+.33,z,{c:[.60,.65,.72],rz:Math.PI/2});k.add(bal2,q*.58,g+.80,-1.86,{c:[1,.36,.03],e:.55,sx:.13,sy:.13,sz:.09})}k.add(cyl(.005,.06,.42,6),0,g+.72,-2.02,{c:[.85,.24,.03],rx:-Math.PI/2});
   for(const q of[-.4,.4])k.add(cyl(.03,.03,.7,5),q,g+1.92,.2,{c:[.24,.15,.08]});k.add(pl(1.7,.53),0,g+2.35,.17,{c:[1,1,1],e:.42,ry:Math.PI+.30,r:'про'});k.add(pl(1.7,.53),0,g+2.35,.19,{c:[.35,.24,.14],ry:.30});
   const M=[man(k,-2.1,-1.0,1.7,Math.PI+.5,1,{sc:[.62,.44,.06]})];put_(sc,k,M,s);hard(k,0,-1.0,.85);hard(k,0,1.0,.85);lamp(k,-1.6,g+2.8,-1.8,[1,.76,.48],1.2)}}
// задел снеговика: рассыпался. Вершины уходят под землю, сетка та же
const move=(m,dy)=>{const a=m.o.geometry.attributes.position;for(let i=m.a;i<m.b;i++)a.setY(i,a.getY(i)+dy);a.updateRange.offset=0;a.updateRange.count=-1;a.needsUpdate=true},raise=m=>{m.on=1;move(m,60)};
// кот под колёса не попадёт: едешь на него, он отпрыгивает вбок и ждёт дальше
function hop(dt){const q=cat,c=car.pos;if(!q||Math.abs(c.z-q.z0)>40)return;const x=q.x0+q.X,z=q.z0+q.Z,dx=x-c.x,dz=z-c.z,L=Math.hypot(dx,dz);let X=q.X,Y=q.Y,Z=q.Z;
  if(q.t>=1){if(L>6)return;const f=v2.set(0,0,1).applyQuaternion(car.q),V=f.x*car.v.x+f.z*car.v.z;if(Math.abs(V)<.6)return;if(V<0)f.negate();const w=f.x*dz-f.z*dx,l=f.x*dx+f.z*dz,s=w>0?1:-1;if(Math.abs(w)>1.9||l<-2.6||l>5.4)return;q.fx=X;q.fz=Z;q.fy=Y;q.tx=X-f.z*s*3.6+dx/L*1.2;q.tz=Z+f.x*s*3.6+dz/L*1.2;const X1=q.x0+q.tx,Z1=q.z0+q.tz;q.ty=base(Z1,X1-cx(Z1))-base(q.z0,q.x0-cx(q.z0));q.t=0}
  const t=q.t=Math.min(1,q.t+dt*2.2);X=lerp(q.fx,q.tx,t);Z=lerp(q.fz,q.tz,t);Y=lerp(q.fy,q.ty,t)+3.2*t*(1-t);shift(X,Y,Z)}
const shift=(X,Y,Z)=>{const q=cat,a=q.o.geometry.attributes.position;for(let i=q.a;i<q.b;i++)a.setXYZ(i,a.getX(i)+X-q.X,a.getY(i)+Y-q.Y,a.getZ(i)+Z-q.Z);q.X=X;q.Y=Y;q.Z=Z;a.needsUpdate=true};
function knock(){const c=car,v=Math.abs(c.speed);if(v<1.5||Math.abs(ps_u())<9)return;for(const m of men)if(m.on&&Math.abs(m.z-c.pos.z)<3){v2.set(m.x-c.pos.x,0,m.z-c.pos.z).applyQuaternion(Q.copy(c.q).invert());if(Math.abs(v2.x)>.8+m.r||Math.abs(v2.z)>1.85+m.r||c.pos.y>m.o.position.y+3)continue;m.on=0;move(m,-60);NY.snowmen++;for(let i=0;i<40;i++)emit(m.x+(rn()-.5)*.7,c.pos.y+rn()*1.3-.3,m.z+(rn()-.5)*.7,(rn()-.5)*6+c.v.x*.4,1+rn()*3.6,(rn()-.5)*6+c.v.z*.4,.80,.86,.93,.8,.10+rn()*.22,1.2,6,.6);sfx('bump',.7);if(!calm)shake=Math.min(.3,shake+.06)}}
D.build=sc=>{buildFar(sc);buildFinds(sc);const b=begin;begin=(...x)=>{const r=b(...x);D.reset();return r}};
{const b0=NY.build;NY.build=sc=>{b0(sc);D.build(sc)};const p0=PURGA.step;PURGA.step=()=>{p0();D.step()}}
return D})();
