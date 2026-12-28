// Финал у границы области: последняя прямая, трамплин, лента, Дед Мороз. window.FINAL
// До ленты ведёт игрок. На ленте короткое кино: T идёт по настоящим секундам, пауза его держит, X или тап пропускают.
window.FINAL=(()=>{
const F={on:false,T:0,girl:0};
// трамплин: подъём A..LIP, спуск до FIN-1; STOP — где встаёт Кочка, HS,HU — куда он опускает варежку, DS — где стоит в кино, SC — рост там же, FAR — где стоит, пока едем
const A=FIN-17,LIP=FIN-6,HT=.95,STOP=FIN+40,SC=14,HS=STOP+9,HU=-3.4,DS=HS+8.6,FAR=FIN+130,PU=7.2,PALM=-.22,RY_=1.45,UC=2.6;
const up=new V3(0,1,0),a=new V3(),b=new V3(),q=new V3(),m4=new THREE.Matrix4(),pal=[[1,.25,.18],[1,.75,.2],[.3,1,.45],[.4,.7,1],[1,1,.9]];
let sc,G,fl_,ribs=[],hint,torn=0,said={},v0=0,cm=-1,tg=0,ts=0,end_=0,cut=0,moved=0,far=0,gy=0,trf=0,gt=0;
const once=(k,f)=>{if(!said[k]){said[k]=1;f()}},P_=(s,u,y,o)=>o.set(cx(s)+u,base(s,u)+y,s),TC_=()=>document.body.classList.contains('touch');

F.add=(z,u)=>{if(!NY.on||z<A)return 0;const w=1-sst(4.9,5.9,Math.abs(u));if(w<=0)return 0;const t=(z-A)/(LIP-A);return w*HT*(t<1?t*t*(1.6-.6*t):Math.max(0,1-(z-LIP)/5))};

// ================= ВЕЩИ
function build(s_){sc=s_;G=new THREE.Group();G.visible=false;sc.add(G);const S=NY.strand(),L=(a,b,g,d,p)=>S.line(a,b,g,d,p),at=(s,u,y)=>P_(s,u,y,new V3());
  // трамплин: снег с красными стрелками, сам чуть светится, чтобы ночью был виден издалека
  {const t=canvasTex(256,256,(x,w,h)=>{x.fillStyle='#c4cedb';x.fillRect(0,0,w,h);x.fillStyle='#b3161c';for(let i=0;i<2;i++){const y=i*128+20;x.beginPath();x.moveTo(22,y+66);x.lineTo(128,y);x.lineTo(234,y+66);x.lineTo(234,y+104);x.lineTo(128,y+38);x.lineTo(22,y+104);x.fill()}x.fillRect(0,0,9,h);x.fillRect(w-9,0,9,h)});
    const n=22,m=8,P=[],V=[],I=[];for(let i=0;i<=n;i++){const s=lerp(A,FIN-.8,i/n);for(let j=0;j<=m;j++){const u=lerp(-5.6,5.6,j/m);P.push(cx(s)+u,base(s,u)+F_(s,u)+.025,s);V.push(j/m,(s-A)/11);if(i<n&&j<m){const k=i*(m+1)+j;I.push(k,k+m+1,k+1,k+1,k+m+1,k+m+2)}}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(V,2));g.setIndex(I);g.computeVertexNormals();t.wrapT=THREE.RepeatWrapping;const o=new THREE.Mesh(g,std({map:t,roughness:.8,snow:0,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.07}));o.receiveShadow=true;G.add(o);
    for(const u of[-5.5,5.5])for(let s=A;s<LIP;s+=.8)S.dot(cx(s)+u,base(s,u)+F_(s,u)+.12,s,0)}
  // ворота: два карамельных столба, полотно, гирлянда по краю
  {const t=canvasTex(32,256,(x,w,h)=>{x.fillStyle='#f2efe8';x.fillRect(0,0,w,h);x.fillStyle='#c0161c';for(let i=-1;i<5;i++){x.beginPath();x.moveTo(0,i*64);x.lineTo(w,i*64+40);x.lineTo(w,i*64+72);x.lineTo(0,i*64+32);x.fill()}});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,2);
    const m=std({map:t,roughness:.45,snow:0,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.22}),g=new THREE.CylinderGeometry(.21,.25,8.6,14).translate(0,4.0,0),bl=new THREE.SphereGeometry(.42,16,12).translate(0,8.5,0),gm=std({color:0xd8961f,roughness:.25,metalness:.7,snow:0,emissive:0x6a3a06});
    for(const u of[-PU,PU]){for(const[x,y]of[[g,m],[bl,gm]]){const o=new THREE.Mesh(x,y);P_(FIN,u,0,o.position);o.castShadow=true;G.add(o)}for(let k=0;k<30;k++)S.dot(cx(FIN)+u+Math.cos(k*.8)*.30,base(FIN,u)+.5+k*.26,FIN+Math.sin(k*.8)*.30,0)}
    const FNT='"Sofia Sans Extra Condensed","Arial Narrow",sans-serif',cloth=(f)=>canvasTex(1024,160,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#b3161d');g.addColorStop(1,'#8c0f16');x.fillStyle=g;x.fillRect(0,0,w,h);x.strokeStyle='#f3d9a0';x.lineWidth=5;x.strokeRect(9,9,w-18,h-18);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff6e2';f(x,w,h)});
    const T1=cloth((x,w,h)=>{x.font='700 80px '+FNT;x.fillText('КОНЕЦ ОБЛАСТИ',w/2,h*.36,w-80);x.font='600 58px '+FNT;x.fillText('До конца страны '+num(ALL-KM)+' км',w/2,h*.77,w-80)}),T2=cloth((x,w,h)=>{x.font='700 104px '+FNT;x.fillText('С НОВЫМ ГОДОМ',w/2,h*.54,w-80)});
    const pg=new THREE.PlaneGeometry(PU*2-.6,2.1,24,1),p=pg.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.10*Math.sin(p.getX(i)*1.3));
    [[T1,Math.PI,-.03],[T2,0,.03]].forEach(([t,r,z])=>{const o=new THREE.Mesh(pg,new THREE.MeshBasicMaterial({map:t,color:0xd8d8d8}));P_(FIN,0,7.0,o.position);o.position.z+=z;o.rotation.y=r;G.add(o)});
    const y0=5.85,y1=8.12;for(const z of[-.16,.16]){const e=(u,y)=>{const v=at(FIN,u,y);v.y=base(FIN,0)+y;v.z+=z;return v};L(e(-PU+.3,y1),e(PU-.3,y1),0,.42,1);L(e(-PU+.3,y0),e(PU-.3,y0),.10,.42,1)}
    for(const u of[-PU,PU])L(at(FIN,u,8.3),at(FIN+20,Math.sign(u)*8.9,6.7),1.2,.7,1)}
  // стела светится сама: табличка поверх старой и лампочки по контуру
  {const g=new THREE.Group();P_(FIN+16,-13.5,0,g.position);g.rotation.y=roadYaw(FIN+16);G.add(g);const t=canvasTex(1024,292,(x,w,h)=>{const q=x.createLinearGradient(0,0,0,h);q.addColorStop(0,'#3f7cc4');q.addColorStop(1,'#2a5da6');x.fillStyle=q;x.fillRect(0,0,w,h);x.strokeStyle='#fff';x.lineWidth=9;x.strokeRect(13,13,w-26,h-26);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fffbef';x.font='700 128px "Sofia Sans Extra Condensed","Arial Narrow",sans-serif';x.fillText('ВЛАДИМИРСКАЯ',w/2,h*.34,w-90);x.fillText('ОБЛАСТЬ',w/2,h*.73,w-90)});
    const o=new THREE.Mesh(new THREE.PlaneGeometry(6.3,1.8),new THREE.MeshBasicMaterial({map:t}));o.position.set(1.25,3.1,-.20);o.rotation.y=Math.PI;g.add(o);g.updateMatrixWorld(true);
    const w=(x,y)=>new V3(x,y,-.32).applyMatrix4(g.matrixWorld),K=[[-2.0,2.1],[4.5,2.1],[4.5,4.12],[-2.0,4.12],[-2.0,2.1]];for(let i=0;i<4;i++)L(w(...K[i]),w(...K[i+1]),0,.34,0);L(w(-4.2,.7),w(-3.6,6.6),0,.34,1);L(w(-2.3,.7),w(-2.65,7.1),0,.34,1)}
  const pts=S.pts();G.add(pts);
  for(const[s,u,y,c,i]of[[FIN-3,0,6.2,[1,.72,.42],1.5],[FIN+11,-10.5,4.6,[.75,.86,1],2.6],[FIN-26,6.2,4.6,[1,.70,.40],2.4],[FIN-15,-6.2,4.6,[1,.70,.40],2.4],[FIN-40,-6.2,4.6,[1,.62,.40],2.0],[FIN+44,-3,6.5,[1,.78,.52],3.0]])LAMPS.push({x:cx(s)+u,y:base(s,u)+y,z:s,c,i,ny:1});
  // крупный снег для кино: светится сам, занимает объём от Кочки до Деда
  {const n=1500,g=new THREE.BufferGeometry(),v=new Float32Array(n*3);for(let i=0;i<n*3;i++)v[i]=Math.random();g.setAttribute('position',new THREE.BufferAttribute(v,3));fl_=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:U.t,k:{value:0},H:NY.GU.H,o:{value:P_(DS-22,0,0,new V3())}},
    vertexShader:'uniform float uT,k,H;uniform vec3 o;varying float a;void main(){vec3 B=vec3(56.,30.,60.);float h=fract(position.x*71.3+position.z*19.7);vec3 p=position*B;p.y=mod(p.y-uT*(1.6+h*1.5),B.y);p.x+=sin(uT*.9+h*40.)*.8-28.;p.z+=cos(uT*.7+h*70.)*.8-30.;p+=o;vec4 v=viewMatrix*vec4(p,1.);float d=max(.1,-v.z);a=k*smoothstep(1.5,5.,d)*(.45+.5*h);gl_Position=projectionMatrix*v;gl_PointSize=clamp((.05+.06*h)*H/d,1.5,14.);}',
    fragmentShader:'varying float a;void main(){float r=length(gl_PointCoord-.5)*2.,o=a*(1.-smoothstep(.2,1.,r));if(o<.01)discard;gl_FragColor=vec4(vec3(.82,.88,1.),o);}'}));fl_.frustumCulled=false;fl_.renderOrder=5;fl_.visible=false;G.add(fl_)}
  // лента: две половины, каждая — цепочка точек
  const rm=new THREE.MeshBasicMaterial({color:0xb00a14,fog:false,side:THREE.DoubleSide});for(const sd of[-1,1]){const n=14,g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array((n+1)*6),3).setUsage(THREE.DynamicDrawUsage));const I=[];for(let i=0;i<n;i++){const k=i*2;I.push(k,k+1,k+2,k+2,k+1,k+3)}g.setIndex(I);const o=new THREE.Mesh(g,rm);o.frustumCulled=false;G.add(o);ribs.push({sd,n,o,p:Array.from({length:n+1},()=>new V3()),w:Array.from({length:n+1},()=>new V3())})}
  const st=document.createElement('style');st.textContent=`body.fin :is(#top,#top button,#dash,#radio,#chase,#touch,#party,#phone){visibility:hidden!important}@media(max-width:660px) and (min-height:481px){html body.touch.fin #sub{bottom:calc(84px + var(--sb))!important}}@media(max-height:480px){html body.touch.fin #sub{bottom:calc(14px + var(--sb))!important}}/* последняя прямая: Дед впереди ровно посередине, команда уходит влево */@media(min-width:661px){html body.last:not(.epic,.clash) #msg{left:max(20px,3vw)!important;top:42%!important;transform:none!important;width:min(420px,30vw)!important;text-align:left!important}}@media(min-width:661px) and (max-height:480px){html body.touch.last:not(.epic,.clash) #msg{left:calc(16px + var(--sl))!important;top:calc(112px + var(--st))!important;width:230px!important}}#finx{position:fixed;right:calc(22px + var(--sr));bottom:calc(20px + var(--sb));padding:8px 14px;border-radius:8px;background:rgba(16,25,26,.6);color:var(--egg);font-size:15px;font-weight:600;pointer-events:none;opacity:0;transition:opacity .3s}#finx.on{opacity:.9}`;document.head.append(st);
  hint=document.createElement('div');hint.id='finx';$('pause').before(hint);tape(0)}
const F_=(s,u)=>{const n=NY.on;NY.on=true;const y=F.add(s,u);NY.on=n;return y};
// лента: пока цела, чуть дрожит; порвалась — концы летят за машиной и падают
function tape(dt){for(const r of ribs){const N=r.n,L=PU/N;if(!torn)for(let i=0;i<=N;i++){const u=r.sd*PU*(1-i/N),k=1-u*u/PU/PU;P_(FIN,0,0,r.p[i]);r.p[i].x+=u;r.p[i].y+=RY_-.12*k+.02*Math.sin(U.t.value*5+u*2);r.p[i].z+=.05*k*Math.sin(U.t.value*3.1+u);r.w[i].copy(r.p[i])}
  else if(torn<9&&dt>0){for(let i=1;i<=N;i++){const p=r.p[i],w=r.w[i];q.copy(p);p.x+=(p.x-w.x)*.985;p.y+=(p.y-w.y)*.985-6*dt*dt;p.z+=(p.z-w.z)*.985;w.copy(q)}
    for(let k=0;k<6;k++)for(let i=0;i<N;i++){const p=r.p[i],w=r.p[i+1];q.copy(w).sub(p);const d=q.length()||1e-4,e=(d-L)/d;if(e<0)continue;if(i){p.addScaledVector(q,e*.5);w.addScaledVector(q,-e*.5)}else w.addScaledVector(q,-e)}
    for(let i=1;i<=N;i++){const p=r.p[i],y=base(p.z,p.x-cx(p.z))+.06;if(p.y<y){p.y=y;r.w[i].lerp(p,.6)}}}
  const o=r.o.geometry.attributes.position,A_=o.array;for(let i=0;i<=N;i++){const p=r.p[i],k=i*6,f=torn?.17*Math.cos(i*.33+torn*3*(i/N)):.17,h=torn?.17*Math.sin(i*.33+torn*3*(i/N)):0;A_[k]=p.x+h;A_[k+1]=p.y+f;A_[k+2]=p.z;A_[k+3]=p.x-h;A_[k+4]=p.y-f;A_[k+5]=p.z}o.needsUpdate=true}if(torn)torn+=dt}
const confetti=(s,u,y,n,v)=>{P_(s,u,y,a);for(let i=0;i<n;i++){const c=pal[RND()*5|0];emit(a.x+(RND()-.5)*2,a.y+RND(),a.z,(RND()-.5)*v,1+RND()*v*.6,(RND()-.3)*v,c[0]*2.6,c[1]*2.6,c[2]*2.6,.95,.09+RND()*.10,2.8,2.2,.02)}};
function tear(){torn=1e-3;const v=car.v;for(const r of ribs)for(let i=1;i<=r.n;i++){const k=(i/r.n)**2;r.w[i].copy(r.p[i]);r.w[i].z-=v.z*.018*k;r.w[i].y-=(.02+.03*RND())*k;r.w[i].x-=r.sd*.05*k}
  confetti(FIN+.5,0,1.2,70,8);confetti(FIN,-PU,7.8,34,7);confetti(FIN,PU,7.8,34,7);for(const u of[-PU,PU]){P_(FIN,u,9,a);NY.star(a.x,a.y,a.z,60,11,1.5,3)}NY.fire(8);NY.pop(1,.75,.4,1);sfx('chimes',1);sfx('jingle',1);if(!calm)shake=Math.min(.12,shake+.05)}

// ================= ДЕД. ny.js спрашивает, где ему стоять: до леса маяк в шестистах метрах, у границы стоит на месте
const fix={L:new V3(),R:new V3(),S:new V3(0,1,0),w:0,open:1,hang:.8,pal:{z:new V3(0,1,0),y:new V3(.62,0,-.78),w:0}/* ладонь с внучкой: наклон к нам и пальцы вбок, иначе снизу её закрывают пальцы */},POSE={mode:'cine',beat:0,fix,pose(P){const k=gy,s=Math.sin(POSE.beat*Math.PI*.5);
  // 0 стоит, 1 согнулся к самой дороге
  P[1]=-.045-.36*k;P[2]=-.06*k;P[3]=.42*k;P[5]=.02*s*(1-k);P[6]=.66*k;P[8]=.03*s;P[9]=.06+.10*k;P[11]=-.05+.05*s;P[12]=.20;P[14]=.10*k;P[17]=-.20;P[19]=-.10*k;P[22]=.38;P[23]=.10;P[24]=.24}},FM={s:FAR,sc:35,face:0,st:null};
F.moroz=ps=>{FM.st=F.on?POSE:null;FM.sc=F.on?SC:35;FM.s=F.on?DS:FAR;FM.face=F.on?1:sst(FIN-330,FIN-200,ps);return FM};
let fore=null;const mitt=o=>{const M=NY.mor;if(M.userData.palm){M.updateMatrixWorld(true);return M.userData.palm(o)}if(!fore)M.traverse(n=>{if(!fore&&Math.abs(n.position.x-.212)<.004&&Math.abs(n.position.y-.415)<.004&&n.children.length)fore=n.children.find(c=>Math.abs(c.position.y+.26)<.004)});if(!fore)return P_(HS,HU,1,o);fore.updateWorldMatrix(true,false);return o.set(0,-.36,.0).applyMatrix4(fore.matrixWorld)};
function ded_(dt){const T=F.T,on=F.girl===2,l=on?sst(.15,1.7,T-tg):0;gy=sst(1.2,3.2,T)*(1-.50*l);const M=NY.mor;
  // варежка: сперва к дороге, потом с внучкой к бороде
  P_(HS,HU,.75,a);M.updateMatrixWorld();b.set(.32,.80,.60).applyMatrix4(M.matrixWorld);fix.pal.w=l*.9;fix.pal.z.set(.10*l,1,.50*l).normalize();fix.L.lerpVectors(a,b,l);fix.L.y+=Math.sin(T*1.7)*.12*l;b.set(-.50,.42,.34).applyMatrix4(M.matrixWorld);fix.R.copy(b);fix.S.set(.10,1,.05).normalize();fix.w=sst(1.2,2.8,T)}

// ================= СНЕГУРОЧКА: из машины на варежку
function girl0(){const g=DEMO._.ded;if(DEMO.on){if(g.parent!==car.g)return}F.girl=1;ts=F.T;if(DEMO.on){car.g.updateMatrixWorld(true);a.set(-1.5,0,.1).applyMatrix4(car.g.matrixWorld)}else a.copy(g.position);
  sc.add(g);RIDE.reset();const u=g.userData;u.grabK=0;u.roof=null;u.wind=1;u.uni.cab.value=0;g.scale.setScalar(1.12);g.visible=true;a.y=height(a.x,a.z);g.position.copy(a);g.rotation.set(0,0,0);F.g0=a.clone();DEMO.sack.visible=false;sfx('jingle',.8);if(DEMO.on)for(let i=0;i<16;i++)emit(a.x+(RND()-.5)*1.4,a.y+.1,a.z+(RND()-.5)*1.4,(RND()-.5)*2,1+RND()*1.5,(RND()-.5)*2,.8,.86,.94,.4,.2,.9,2,1.4)}
function girl(dt){const g=DEMO._.ded,B=RADIO.beat,bt=gt=B!=null?B:gt+dt*2;if(!F.girl)return;let mode='wave';
  if(F.girl===1){mitt(b);b.z-=1.35;b.y=height(b.x,b.z);a.copy(F.g0);const D=Math.hypot(b.x-a.x,b.z-a.z),k=Math.min(1,(F.T-ts)*6/Math.max(1,D)),y=Math.atan2(b.x-a.x,b.z-a.z);g.position.lerpVectors(a,b,k);const j=sst(.86,1,k);g.position.y=lerp(height(g.position.x,g.position.z),mitt(q).y-.35,j);g.rotation.y=y;mode=k<.86?'run':'cheer';if(k<.86&&RND()<dt*26)emit(g.position.x,g.position.y+.08,g.position.z,(RND()-.5)*1.4,.8+RND(),(RND()-.5)*1.4,.8,.86,.94,.3,.16,.7,2,1.4);if(k>=1){F.girl=2;tg=F.T;sfx('jingle',1)}}
  else{const l=sst(.15,1.7,F.T-tg);/* сперва держится за варежку спереди, потом стоит на ней */mitt(b);g.position.copy(b);g.position.y+=lerp(-.35,NY.mor.userData.palm?PALM:SC*.048,l);g.position.z-=(NY.mor.userData.palm?.35:1.35)*(1-l);const w=sst(.9,1.5,F.T-tg);g.rotation.y=lerp(g.rotation.y,w>.5?Math.PI:0,1-Math.exp(-dt*5));mode=w>.5?'wave':'cheer'}
  g.userData.update(dt,{mode,beat:bt});DEMO._.feed(g.userData)}
// запасной старт с площади: Снегурочки в машине нет, она ждёт у дороги
function wait_(){const g=DEMO._.ded;if(DEMO.on||g.parent===sc)return;sc.add(g);P_(STOP+5,-3.4,0,g.position);g.rotation.set(0,Math.PI,0);g.scale.setScalar(1.12);g.visible=true;g.userData.grabK=0;g.userData.roof=null;g.userData.uni.cab.value=0;far=1}

// салют над самым Дедом: обычный рвётся за лесом, в кадр снизу не попадает
let skT=0;function sky_(dt){if((skT-=dt)>0||F.T>40)return;skT=.32+RND()*.4;const sd=RND()<.5?-1:1;P_(DS+45+RND()*60,sd*(16+RND()*46),40+RND()*30,a);NY.star(a.x,a.y,a.z,70,17,1.7,2);const c=pal[RND()*5|0];NY.pop(c[0],c[1],c[2],.35)}

// ================= КИНО
F.go=()=>{if(F.on)return true;F.on=true;F.T=0;F.girl=0;end_=0;EPIC.auto=true;v0=clamp(car.speed,16,23);cm=camMode;camMode=0;yaw=pitch=0;const c=car;c.rev=false;c.low=c.lock=false;gears();if(c.pos.y>height(c.pos.x,c.pos.z)+.2)c.v.y=Math.max(c.v.y,2.3);
  for(const t of traffic.slice())if(!t.keep&&!t.park&&t.z>FIN-20&&t.z<FIN+120)take(t);if(dps.st==='chase'){dps.st='lost';dps.t.g.userData.siren(false,0);RADIO.setSiren(0,1);$('chase').hidden=true}
  if(q.set(0,1,0).applyQuaternion(c.q).y<.6){placeCar(FIN-1,clamp(ps_u(),-4,4));c.v.set(0,0,v0)}NY.end();tear();document.body.classList.add('fin','epic');hint.textContent=TC_()?'Тап: дальше':'Enter: дальше';say('С Новым годом!','Старый остался за лентой',2.4);return true};
// машину ведут за руку: скорость по расстоянию до места, в конце полуразворот боком
function drive(dt){const c=car,s=c.pos.z,D=STOP-s,y=roadYaw(s),fx=Math.sin(y),fz=Math.cos(y),u=ps_u(),al=c.v.x*fx+c.v.z*fz,air=s<FIN+12;let w=air?v0:Math.min(23,Math.sqrt(20*Math.max(0,D-.1))+.25);if(D<.12)w=0;
  const v=al+(w-al)*Math.min(1,dt*(air?5:14)),lt=clamp((UC-u)*1.3,-4,4)*clamp(v/6,0,1);c.v.x=v*fx+lt*fz;c.v.z=v*fz-lt*fx;const Y=y-.75*sst(17,2,D),e=Math.atan2(Math.sin(Y-c.yaw),Math.cos(Y-c.yaw));c.w.y=clamp(e*6,-2.6,2.6);
  c.thr=0;c.brk=air?0:1;c.hand=D<12?1:0;c.inp=0;c.steer+=clamp((air||w===0?0:.35*sst(17,8,D))-c.steer,-dt*2,dt*2);if(w===0){c.v.x=c.v.z=0}
  if(!air&&al>3&&RND()<dt*70){const r=c.wheels[2+(RND()*2|0)].P;emit(r.x,r.y+.1,r.z,(RND()-.5)*3+c.v.z*.15,1+RND()*2.2,c.v.z*.35,.82,.88,.96,.5,.3,1.1,3,1.8)}}
let near_=0;const RT=()=>innerHeight>innerWidth,C=new V3(),K_=new V3();let fv=50;
function shot(dt){if(state!=='play'&&state!=='pause'&&state!=='end')return false;const c=car,p=RT();camMode=0;cam.up.set(0,1,0);
  if(c.pos.z<FIN+7.5&&!end_){// навстречу: снизу, с обочины за лентой
    P_(FIN+11.5,4.7,.9,cam.position);C.copy(c.pos);C.y+=.55;C.z+=1;cam.lookAt(C);fv=p?66:46;cut=1;F.sh=1}
  else{const k=end_?1:sst(STOP-26,STOP-1,c.pos.z),s=lerp(c.pos.z-8.6,STOP-(p?13:9.4),k);P_(s,lerp(ps_u()*.6+.5,p?.2:.9,k),lerp(2.5,1.25,k),a);a.x+=.35*Math.sin(F.T*.35)*k;b.set(cx(DS)+lerp(0,p?-.8:-1.9,k),base(DS,0)+lerp(11,p?8.5:7.7,k),DS-6*k);
    // внучка на варежке: камера подходит ближе, к итогам возвращается к Кочке
    const n=end_||F.girl<2?0:sst(.3,2.2,F.T-tg);near_+=(n-near_)*(end_?1-Math.exp(-dt*3):1);if(near_>.001){mitt(q);P_(HS-(p?12.5:10.5),HU+3.6,6.2,C);a.lerp(C,near_);C.copy(q);C.y+=4.2;/* варежка теперь ниже, кадр прежний */C.x+=1.0;C.z+=2;b.lerp(C,near_)}
    if(cut){cut=0;cam.position.copy(a);K_.copy(b)}else{const r=1-Math.exp(-dt*7);cam.position.lerp(a,r);K_.lerp(b,r)}cam.position.y=Math.max(cam.position.y,height(cam.position.x,cam.position.z)+.5);cam.lookAt(K_);fv+=(lerp(p?82:64,p?66:50,near_)-fv)*(F.sh===1?1:Math.min(1,dt*3));F.sh=2}
  if(shake>.003&&!calm){cam.position.x+=(RND()-.5)*shake*.5;cam.position.y+=(RND()-.5)*shake*.5}shake*=Math.exp(-dt*7);
  if(state==='end'&&DEMKA.wide())cam.setViewOffset(innerWidth,innerHeight,DEMKA.off(),0,innerWidth,innerHeight);else if(cam.view&&cam.view.enabled)cam.clearViewOffset();cam.fov=fv;cam.updateProjectionMatrix();camA=null;return true}
const slow=dt=>{if(F.on&&(state==='play'||state==='end'))F.T+=dt;return F.on&&!end_&&car.pos.z<FIN+10?(calm?.6:.34):1};
// последние слова: внучка, дед, водитель. Дальше только итоги
function talk(){const T=F.T,V=KINO.final();if(T>2.3)once('g',()=>{DEMO.on?say('Снегурочка','Дедушка!',1.4):say('Гости приехали','Дед Мороз пересчитал. Все',1.8);if(DEMO.on)RADIO.say('Дедушка!','sneg')});
  if(V)return;/* девять тысяч и мешок скажут в ролике */
  if(T>3.5)once('m',()=>{const t='До Владивостока ещё девять тысяч!';say('Дед Мороз',t,2.2);RADIO.say(t,'moroz')});
  if(T>5.5)once('d',()=>{const n=DEMO.got;DEMO.on&&n>=12&&!DEMO.skazal('demo6')&&!DEMO.skazal('demo6b')?STORY.line(n<DEMO.all?'demo6b':'demo6','До Владивостока не доехал. Зато '+(n<DEMO.all?'почти ':'')+'всех собрал.'):DEMO.on?STORY.line('demo7','До Владивостока не доехал. Зато внучку довёз.'):STORY.line('demo8','До Владивостока не доехал. Зато до праздника доехал.')})}
function settle(){end_=1;const c=car;if(c.pos.z<STOP-.6||Math.abs(c.pos.z-STOP)>3){placeCar(STOP,UC);c.yaw=roadYaw(STOP)-.75;c.q.setFromAxisAngle(up,c.yaw)}c.v.set(0,0,0);c.w.set(0,0,0);if(F.girl<2){if(!F.girl)girl0();if(F.girl){F.girl=2;tg=F.T-3}}F.T=Math.max(F.T,6);cut=1}
F.skip=()=>{if(!F.on||state!=='play'||F.T<2)return false;said.g=said.m=said.d=1;settle();done();return true};
function done(){end_=1;hint.classList.remove('on');document.body.classList.remove('epic','fin');EPIC.auto=false;$('msg').classList.remove('on');msgT=0;finish('border')}

let last_=false;
function step(dt,play){{const l=NY.on&&play&&!F.on&&!dead&&car.pos.z>TRB+6&&car.pos.z<FIN;if(l!==last_)document.body.classList.toggle('last',last_=l)}if(!NY.on){G.visible=false;return}const c=car,s=c.pos.z;G.visible=Math.abs(s-FIN)<520;if(!G.visible)return;tape(state==='pause'?0:dt);
  if(play&&!dead){if(s>FIN-480&&!moved&&!PARTY.on){moved=1;DEMO.toEnd();wait_()}
    if(!F.on){if(!(window.POGON&&DEMO.on)&&s>TRB+6&&s<FIN-40&&(msgT<=.3||s>TRB+44))once('n',()=>{NITRO.add(1);say('Последняя прямая',TC_()?'Держи «Нитро», беречь больше незачем':'Держи Shift! Беречь нитро больше незачем',3.2)});
      if(s>LIP&&trf<=LIP&&trf>LIP-4&&Math.abs(ps_u())<5&&c.speed>6){c.v.y=Math.max(c.v.y,2.5);sfx('jingle',.5)}trf=s}}
  if(far&&!F.girl&&!DEMO.on&&DEMO._.ded.parent===sc){const g=DEMO._.ded;gt=RADIO.beat!=null?RADIO.beat:gt+dt*2;g.userData.update(dt,{mode:'wave',beat:gt});DEMO._.feed(g.userData)}
  if(!F.on||state==='pause')return;NY.flash=Math.min(NY.flash,.45);fl_.visible=true;fl_.material.uniforms.k.value=sst(.8,2.6,F.T);sky_(dt);ded_(dt);if(play){talk();hint.classList.toggle('on',F.T>1.4);if(!F.girl&&(s>STOP-1.4||F.T>5.2))girl0()}girl(dt);
  if(play&&(KINO.final()&&F.girl===2&&F.T-tg>1.9&&(!VOX_.busy||F.T-tg>2.6)||F.T>8.6&&!VOX_.busy||F.T>9.8))done()}
function reset(){if(!G)return;F.on=false;F.T=0;F.girl=0;F.sh=0;said={};torn=0;moved=0;far=0;tg=ts=0;gy=0;trf=0;end_=0;cut=1;near_=0;skT=1.2;fl_.visible=false;fix.w=0;EPIC.auto=false;if(cm>=0){camMode=cm;cm=-1}if(!DEMO.on){const g=DEMO._.ded;if(g.parent===sc)sc.remove(g)}document.body.classList.remove('fin','epic');if(hint)hint.classList.remove('on');if(ribs.length)tape(0);if(cam&&cam.view&&cam.view.enabled)cam.clearViewOffset()}

// подключение через соседей
{const B=POLE.build,R=POLE.reset,p=POLE.step,h=EPIC.shot,d=EPIC.drive,w=TEACH.slow,o=DEMO.soft,t=DEMO.toss;POLE.build=async x=>{await B(x);window.ZAST&&await ZAST.mig();build(x)};POLE.reset=x=>{R(x);reset()};POLE.step=(dt,play)=>{p(dt,play);step(dt,play)};EPIC.shot=dt=>F.on?shot(dt):h(dt);EPIC.drive=dt=>F.on?drive(dt):d(dt);TEACH.slow=dt=>Math.min(w(dt),slow(dt));DEMO.soft=k=>F.on?0:o(k);DEMO.toss=()=>F.on?F.skip():t()}
F._={STOP,DS,mitt,get torn(){return torn},get said(){return said},get ribs(){return ribs}};
return F})();
