// Метель: падающий снег слоями, пелена и порывы, позёмка, снежная пыль из-под машин и пурга по краям карты. window.PURGA
// PURGA.k — сила пурги по краям, одно число: 0 нет, 1 как задумано. Полёт может поставить своё. Своя случайность, общую (rnd, RND) не трогаем.
window.PURGA=(()=>{
const P={k:1,edge:0,gust:0,wind:new THREE.Vector3(1,0,.2)},V1=v=>({value:v}),V3_=(...a)=>new THREE.Vector3(...a);let sd=20261226;const rn=()=>{sd=(Math.imul(sd,1103515245)+12345)>>>0;return(sd>>>8)/16777216};

// --- края: полоска вдоль дороги, шаг 4 м: ось, высота земли у края, где пурга начинается сбоку, и сила у концов карты
const KZ=-220,KS=4,KN=1400;
// отступ начала пурги от дороги: дома и последний ряд деревьев стоят перед ней и тают только подошвой
const WD={city:88,wood:66,dacha:76,dps:72,field:108,market:78,street:104},wide=s=>{let a=0;for(let i=-3;i<=3;i++)a+=WD[land(s+i*22)];return a/7};
let T1,T2;const tex=()=>{if(T1)return;const h=THREE.DataUtils.toHalfFloat,A=new Uint16Array(KN*4);for(let i=0;i<KN;i++){const s=KZ+i*KS,q=clamp(s,S0,S1-1),y=(base(q,-150)+base(q,150))*.5;A.set([h(cx(s)),h(y),h(wide(s)),h(Math.max(1-sst(S0,S0+70,s),sst(S1-90,S1-4,s)))],i*4)}
  T1=new THREE.DataTexture(A,KN,1,THREE.RGBAFormat,THREE.HalfFloatType);T1.minFilter=T1.magFilter=THREE.LinearFilter;T1.needsUpdate=true;
  // клочья: мягкий шум без шва, x — крупный, y — рваный, z — вытянут по ветру
  const N=128,D=new Uint8Array(N*N*4),L=[],lat=(P_,Q,k)=>{const a=new Float32Array(P_*Q);for(let i=0;i<a.length;i++)a[i]=rn();return(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);const X=((i%P_)+P_)%P_,Y=((j%Q)+Q)%Q,X1=(X+1)%P_,Y1=(Y+1)%Q;return(a[Y*P_+X]*(1-f)+a[Y*P_+X1]*f)*(1-g)+(a[Y1*P_+X]*(1-f)+a[Y1*P_+X1]*f)*g}},
   a=lat(4,4),b=lat(9,9),c=lat(19,19),d=lat(41,41),e=lat(4,14),f=lat(9,33),g=lat(19,70);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=i/N,y=j/N,w=a(x*4,y*4),k=(j*N+i)*4;D[k]=255*clamp(.55*w+.3*b(x*9,y*9)+.15*c(x*19,y*19),0,1);D[k+1]=255*clamp(.35*b(x*9+w*2,y*9)+.35*c(x*19,y*19+w*2)+.3*d(x*41,y*41),0,1);D[k+2]=255*clamp(.5*e(x*4+w,y*14+w*3)+.32*f(x*9,y*33+w*5)+.18*g(x*19,y*70),0,1);D[k+3]=255}
  T2=new THREE.DataTexture(D,N,N,THREE.RGBAFormat);T2.wrapS=T2.wrapT=THREE.RepeatWrapping;T2.magFilter=THREE.LinearFilter;T2.minFilter=THREE.LinearMipmapLinearFilter;T2.generateMipmaps=true;T2.needsUpdate=true};

// общий кадр (post.js) зовёт kray_ после дымки: ro глаз, d луч, L дальность до точки, sk небо. Возвращает цвет с пургой
P.u={kT:V1(null),kN:V1(null),kP:V1(new THREE.Vector4(0,100,440,0)),kC:V1(new THREE.Color()),kW:V1(new THREE.Vector4()),kQ:V1(8),kM:V1(new THREE.Vector4())};
P.gl=`uniform sampler2D kT,kN;uniform vec4 kP,kW,kM;uniform vec3 kC;uniform float kQ;
vec3 kray_(vec3 c,vec3 ro,vec3 d,float L,float sk){if(kP.x<=0.&&kP.w<=.01)return c;// огни, салют и окна сквозь снег не гаснут: что ярче неба или снега, ложится поверх
 float mx=max(max(c.r,c.g),c.b*.72)+1e-4;vec3 ex=mix(c*max(1.-max(.26,kC.b*2.2)/mx,0.),max(c-kC*1.25-.012,0.),sk);c-=ex;/* у земли лишнее берём целым цветом: по каналам иней в метели становился сиреневым */
 // пелена: полосы летящего снега в воздухе, глушат даль на несколько процентов
 if(kP.w>.01&&L>18.){vec3 a=ro+d*34.,b=ro+d*95.;vec2 q=vec2(a.x+a.z,a.y*1.1),r=vec2(b.x*.8-b.z,b.y*1.1);float n=smoothstep(.42,.72,texture2D(kN,q*.013+kW.xy*.9).x)*smoothstep(18.,60.,L)*.45+smoothstep(.40,.72,texture2D(kN,r*.0075+kW.zy*.6+.37).x)*smoothstep(60.,150.,L)*.55;c=mix(c,kC*1.15,n*kP.w*exp(-max(d.y,0.)*5.));}
 if(kP.x<=0.||L<kP.y)return c+ex;
 // пурга: идём по лучу от места, где она может начаться
 float a=kP.y,b=min(L,a+400.),st=(b-a)/kQ,j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),T=1.,w=0.,m=0.;
 for(int i=0;i<10;i++){if(float(i)>=kQ)break;float t=a+st*(float(i)+j);vec3 p=ro+d*t;vec4 k=texture2D(kT,vec2((p.z+220.)/5600.,.5));float u=abs(p.x-k.x),h=p.y-k.y;
  vec4 n=texture2D(kN,vec2(p.z+p.x*.6,h*1.7)*.0062+kW.xy);float up=mix(5.,24.,smoothstep(.3,.75,n.x));
  float s=max(smoothstep(k.z,k.z+92.,u)+.6*smoothstep(170.,230.,u),k.w)+.34*smoothstep(kP.z*.33,kP.z*.92,t)*exp(-max(h,0.)*.05);
  s*=exp(-max(h-3.,0.)/up)*mix(1.,.45+1.1*n.y,smoothstep(-2.,9.,h))*.115;float o=exp(-s*st*kP.x);m+=T*(1.-o)*(n.z*.55+n.y*.35+.75*exp(-max(h,0.)*.11));w+=T*(1.-o);T*=o;}
 if(kM.w>0.&&sk<.5){vec3 q=ro+d*L-kM.xyz;w*=1.-.86*smoothstep(1.,.8,length(q.xz)/kM.w)*smoothstep(.0,.34,q.y/kM.w);}// великан стоит в метели по колено, сам виден целиком
 float g=1.;if(w>.02&&kW.w>.02){vec2 e=normalize(d.xz+1e-4);float y=d.y/max(length(d.xz),.15);vec3 p=ro+vec3(e.x,y,e.y)*105.,q=ro+vec3(e.x,y,e.y)*175.;// летящий снег на стене: два слоя клочьев, ближний быстрее
  float s1=texture2D(kN,vec2((p.x*.9+p.z)*.0105+p.y*.0130,p.y*.0095)+vec2(kW.x*2.2,kW.y*1.6)).z,s2=texture2D(kN,vec2((q.x*.8-q.z)*.0068-q.y*.0080,q.y*.0080)+vec2(kW.z*2.2,kW.y*1.2)+.37).x;g=1.+(.46*smoothstep(.34,.72,s1)+.34*smoothstep(.30,.72,s2)-.38)*exp(-max(d.y,0.)*3.)+.26*exp(-abs(d.y+.01)*10.);}
 return mix(c,kC*mix(1.,g*(.45+.95*m/max(w,.001)),kW.w),w)+ex*(1.-.35*w*w);}
`;

// --- падающий снег: рядом редкие мягкие хлопья не в фокусе, дальше снежинки и комочки, за ними частая мелочь. Один проход
let fl,FN=0;
const W_=V3_(),vc=V3_(),lc=V3_(),fw=V3_();let ut=-1,wt=0,sl=1,air=0;
P.flakes=scene=>{tex();P.u.kT.value=T1;P.u.kN.value=T2;const C=window.LGK?[320,6000,6400]:[900,20000,15000],N=FN=C[0]+C[1]+C[2],b=new Float32Array(N*12),q=new Float32Array(N*16),I=new Uint32Array(N*6),ly=[];C.forEach((n,l)=>{for(let i=0;i<n;i++)ly.push([(i+rn())/n,l])});ly.sort((x,y)=>x[0]-y[0]);// слои вперемешку: на слабой картинке рисуем начало списка
  ly.forEach(([,l],i)=>{const x=rn(),y=rn(),z=rn(),h=rn();for(let k=0;k<4;k++){b.set([x,y,z],(i*4+k)*3);q.set([k&1?1:-1,k&2?1:-1,l,h],(i*4+k)*4)}I.set([i*4,i*4+1,i*4+2,i*4+2,i*4+1,i*4+3],i*6)});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(b,3));g.setAttribute('q',new THREE.BufferAttribute(q,4));g.setIndex(new THREE.BufferAttribute(I,1));
  fl=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:U.t,cabM:U.cabM,uLv:U.lv,uLn:U.ln,uLp:U.lp,uLd:U.ld,uLc:U.lc,H:V1(700),k:V1(0),cam:V1(V3_()),vc:V1(vc),wo:V1(W_),wv:V1(P.wind),fw:V1(fw),fx:V1(new THREE.Vector4(0,0,0,1)),nv:V1(new THREE.Vector4(cx(915.5),base(915.5,-5)+5.9,915.5,roadYaw(915.5)))},
   vertexShader:CABIN+`attribute vec4 q;uniform float uT,uLv,uLn,H,k;uniform vec4 uLp[10],uLd[10],fx,nv;uniform vec3 uLc[10],cam,vc,wo,wv,fw;varying vec4 vU,vC;varying vec3 vS;
   // свет фар и фонарей в точке: хлопок горит цветом лампы
   vec3 lit(vec3 w){vec3 o=vec3(0.);for(int i=0;i<10;i++){if(float(i)>=uLn)break;vec3 d=w-uLp[i].xyz;float q=dot(d,d),l=sqrt(q),c=dot(d,uLd[i].xyz)/max(l,.01),t=uLd[i].w,k=uLp[i].w;
     if(t>.5&&t<1.5)k*=smoothstep(.80,.985,c)*smoothstep(.4,5.,l)*.75/(1.+q*.0045);else k*=(t>1.5?1.:.35+.65*smoothstep(-.2,.6,c))*1.5/(1.+q*.055);o+=uLc[i]*k;}return min(o,vec3(3.4));}
   void main(){float L=q.z,h=q.w,h2=fract(h*57.31+position.x*13.7),h3=fract(h*91.7+position.z*37.3);vec3 B=L<.5?vec3(7.,5.,7.):L<1.5?vec3(27.,14.,27.):vec3(88.,30.,88.),o=cam+fw*B*vec3(.30,0.,.30);
    float on=step(h2,pow(k,.5)*(L<.5?.9:1.05)),fs=(L<.5?.8:1.0)+h*.9,wk=.75+.5*h3;
    vec3 p=position*B;p.y-=uT*fs;p+=wo*wk;p=mod(p-o+B*.5,B)-B*.5;vec3 e=abs(p)/B;float f=1.-smoothstep(.36,.5,max(e.x,max(e.y,e.z)));p+=o;
    // завихрения: соседние хлопья идут одной струёй, каждый ещё и сам порхает
    p+=(vec3(sin(p.z*.31+uT*.8),.35*sin(p.x*.43+uT*1.1),cos(p.x*.27+uT*.7))*fx.x+vec3(sin(uT*(1.6+h*2.)+h*40.),.3*sin(uT*2.3+h2*30.),cos(uT*(1.3+h2*2.)+h*70.))*.16)*(L<.5?.4:1.);
    // воздух обтекает машину: хлопья взлетают над капотом и стеклом
    if(fx.y>.01&&L<1.5){vec3 S=vec3(1.05,1.0,2.35),r=((cabM*vec4(p,1.)).xyz-vec3(0.,.22,0.))/S;float R=max(length(r),.05);if(R<3.){p+=(r*(pow(R*R*R+fx.y,.33333)/R-1.)*S)*mat3(cabM);}}
    // под навесом заправки снега нет, только у края задувает
    if(p.y<nv.y){vec2 w=p.xz-nv.xz;if(dot(w,w)<400.){float c=cos(nv.w),s=sin(nv.w);f*=1.-smoothstep(8.,6.4,abs(w.x*c-w.y*s+8.2))*smoothstep(7.2,5.6,abs(w.x*s+w.y*c));}}
    vec4 a=viewMatrix*vec4(p,1.);float d=-a.z,near=L<.5?.55:.9;
    f*=on*smoothstep(near,near+(L<.5?.5:1.4),d)*(1.-cabin(p));if(f<.004){gl_Position=vec4(2.,2.,2.,1.);return;}
    // штрих: где хлопок был долю секунды назад
    vec3 v=(wv*wk-vec3(0.,fs,0.))*fx.w-vc;vec4 z=viewMatrix*vec4(p-v*fx.z,1.);if(z.z>-.3)z=mix(a,z,clamp((a.z+.3)/(a.z-z.z),0.,1.));
    vec2 A=a.xy/d,Z=z.xy/-z.z,D=(Z-A)*H;float ln=length(D),mx=L<.5?150.:L<1.5?74.:26.;vec2 u=ln>.01?D/ln:vec2(1.,0.);
    float tr=(L<.5?.020+.022*h2:L<1.5?.026+.036*h3*h3:.045+.03*h3)*H/d,s=tr+(L<.5?H*.020*max(1.2/d-.25,0.):0.),mn=max(L<1.5?1.7:1.4,H*(L<1.5?.0023:.0018)),al=min(1.,pow(s/mn,1.5));s=clamp(s,mn,H*.055);ln=min(max(ln-s*.75,0.),mx);{float w_=ln/s;s=max(s*mix(1.,.62,smoothstep(.5,4.,w_)),min(s,mn));}/* пока сдвиг меньше самого хлопка, это хлопок, а не штрих */
    vec2 E=vec2(.5*(ln+s),.5*s)+.6,C=(A*H+u*ln*.5+u*q.x*E.x+vec2(-u.y,u.x)*q.y*E.y)/H;gl_Position=projectionMatrix*a;gl_Position.xy+=(C-A)*d*vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
    vU=vec4(q.xy*E/(.5*s),ln/s,s);float an=uT*(h-.5)*5.+h*40.,tm=uT*(1.5+h2*3.)+h*20.;vS=vec3(an,.35+.65*abs(cos(tm)),L<.5?-1.:h3);
    float sp=length(vc);al*=(L<.5?.58*mix(1.,.42,smoothstep(6.,24.,sp)):L<1.5?.92:.70)*pow(s/(s+ln),.32);
    vec3 br=vec3(.80,.85,.93)*(uLv*.93+.105)+lit(p)*(.75+.5*abs(sin(tm)))/(1.+max(0.,s-mn*2.)*.16)/(1.+.035*ln/s);vC=vec4(br,al*f);}`,
   fragmentShader:`varying vec4 vU,vC;varying vec3 vS;void main(){vec2 p=vU.xy;p.x=sign(p.x)*max(abs(p.x)-vU.z,0.);float st=smoothstep(1.4,.25,vU.z),a;
    if(vS.z<0.){float r=length(p);a=(1.-smoothstep(.45,1.,r))*(.75+.35*smoothstep(.35,.85,r));}
    else{float c=cos(vS.x),s=sin(vS.x);vec2 w=mat2(c,-s,s,c)*p;w.y/=mix(1.,vS.y,st);float r=length(w);
     // комочек: неровный край. Поближе видна звезда с шестью лучами
     a=1.-smoothstep(.30,1.,r*(1.+.22*st*sin(w.x*4.+vS.x)*sin(w.y*5.+2.)));float big=smoothstep(7.,12.,vU.w)*st*step(.45,vS.z);
     if(big>.01){float t=atan(w.y,w.x),k=abs(sin(t*3.))*r,y=abs(fract(r*3.2)-.5)*r;float g=max(1.-smoothstep(.05,.17,k),(1.-smoothstep(.06,.16,y*1.2))*smoothstep(.55,.2,k/max(r,.05))*smoothstep(.15,.4,r))*(1.-smoothstep(.8,1.,r));a=mix(a,max(g,.45*(1.-smoothstep(.0,.55,r))),big*.85);}}
    a=pow(clamp(a,0.,1.),max(1.,vC.r*1.25));// в луче фар хлопок ярче белого: без этого край пропадал и выходил прямоугольник
    a*=vC.a*(1.-.75*pow(min(abs(vU.x)/(vU.z+1.),1.),2.)*(1.-st));if(a<.006)discard;gl_FragColor=vec4(vC.rgb,a);}`}));
  fl.material.uniforms.H=flakes.material.uniforms.H;fl.frustumCulled=false;fl.renderOrder=5;fl.visible=false;scene.add(fl);return fl};

// --- позёмка: змейки по земле, рисует сама земля (world.js). xy — сдвиг ветром, z — сила
P.pz=V1(new THREE.Vector4());
P.snake=`if(uPz.z>.01&&vd<95.){const mat2 W_=mat2(.82,.57,-.57,.82);vec2 g_=W_*(vW.xz)-vec2(uPz.x,0.);g_.y+=sin(g_.x*.23+uPz.w)*.55+sin(g_.x*.61-uPz.w*1.7)*.22;float a_=texture2D(uKn,g_*vec2(.036,.118)).z,b_=texture2D(uKn,(g_+vec2(uPz.x*.35,3.))*vec2(.021,.071)+.41).z,z_=smoothstep(.50,.68,a_*.6+b_*.4)*smoothstep(.36,.66,vn(g_*vec2(.045,.07)+9.))*smoothstep(95.,35.,vd)*uPz.z*(1.-.8*hl_);diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.13*uPz.z*smoothstep(95.,35.,vd)*as),vec3(.98,1.01,1.07),z_*mix(.42,.68,as));iz_*=1.-z_;nt.xy*=1.-.6*z_;}`;

// --- пыль из-под колёс и за фурами: низкие клубы, которые тянет ветром
let em=0;function dust(dt){const c=car,v=Math.abs(c.speed),k=sst(.15,.5,WX.snow)*(calm?.5:1);if(k<.05||dt<=0||!NY.on)return;const w=P.wind,B=1+.9*WX.nt;
  if(v>9&&c.wheels.some(q=>q.on)&&!dead&&state==='play'){em+=dt*Math.min(v,32)*1.3*k*(post.q?1:.5);const s=Math.sin(c.yaw),q=Math.cos(c.yaw);while(em>1){em--;const a=rn()<.5?-1:1,b=.55+rn()*.45;emit(c.pos.x-s*(1.9+rn()*.6)+q*a*b,c.pos.y-.42+rn()*.12,c.pos.z-q*(1.9+rn()*.6)-s*a*b,c.v.x*.34+w.x*.6+q*a*.7,.25+rn()*.5,c.v.z*.34+w.z*.6-s*a*.7,.74*B,.79*B,.87*B,.15+.07*rn(),.42,1.1+rn()*.6,.25,1.9)}}
  for(const t of traffic){if(t.park||!t.g.visible||Math.abs(t.v||0)<7||Math.abs(t.z-c.pos.z)>95)continue;const big=t.hl>3.2,f=dt*(big?34:11)*k*(post.q?1:.5);if(rn()>f)continue;const s=Math.sin(t.yaw),q=Math.cos(t.yaw),a=(rn()*2-1)*t.hw,L=t.hl*(big&&rn()<.4?.2:1);
    emit(t.x-s*L+q*a,t.g.position.y+.15+rn()*(big?.5:.2),t.z-q*L-s*a,(t.vx||0)*.42+w.x*.7,.35+rn()*(big?1.1:.4),(t.vz||0)*.42+w.z*.7,.74*B,.79*B,.87*B,big?.24:.15,big?.8:.4,big?1.9:1.2,.15,big?2.6:1.7)}}

// --- ход: ветер с порывами, скорость камеры, цвет и начало пурги. Зовёт ambience() после камеры
P.step=()=>{if(fl){fl.visible=NY.on&&flakes.visible;if(NY.on)flakes.visible=false}/* осенний выпуск остаётся со своими снежинками и без метели */const t=U.t.value,dt=ut<0?0:clamp(t-ut,0,.1),p=cam.position,z=p.z,sn=WX.fall,pl=calm?0:1;ut=t;
  const fly=!!(window.POLET&&POLET.on);if(fly)air=Math.min(1,air+dt/1.1);else if(air>0)air=Math.max(0,air-dt/1.6);/* в полёте карта своя и метель у края тоже своя (poly_tr.js): дорожная пурга закрывала городки */const gr=1-air*air*(3-2*air);
  const u=p.x-cx(z),ed=gr*Math.max(sst(48,128,Math.abs(u)),1-sst(S0+20,S0+90,z),sst(S1-110,S1-30,z));P.edge=ed;P.air=air;
  if(dt>0){wt+=dt;const a=Math.sin(wt*.37)+Math.sin(wt*.83+1.3)*.7+Math.sin(wt*1.71+.4)*.35,g=pl*sst(.15,1.7,a);P.gust=g;P.wind.set(1.0+3.4*g+2.2*ed,0,.25+1.5*g*Math.sin(wt*.21+2));W_.addScaledVector(P.wind,dt);
    const rd=Math.max(dt,ORB.r||0);sl=dt/rd;/* в замедлении время снега медленное, а камера летит по настоящим часам: иначе хлопья тянулись в дождь */vc.subVectors(p,lc).divideScalar(rd);if(vc.length()>70)vc.set(0,0,0)/* склейка, а не полёт */;lc.copy(p);dust(dt)}
  const kw=P.u.kW.value,o=.004*W_.x;kw.set(-o*1.6,wt*.012,o*1.1,WX.snow*(.4+.6*WX.nt)/* клочья только у снега, без него край просто в дымке */);
  P.pz.value.set(W_.x*2.1+wt*2.6,0,(NY.on?1:0)*sst(.12,.55,WX.snow)*(.42+.58*P.gust)*Math.min(1,.45+sn)*(calm?.55:1),wt*.55);
  // цвет один на землю, туман и небо: чуть светлее горизонта
  const C=P.u.kC.value,nt=WX.nt,sw=WX.snow;C.copy(scene_.fog.color).multiplyScalar(1+.10*sw);C2.setRGB(.047,.071,.114);C.lerp(C2,nt*sw);C2.setRGB(.017,.024,.042);C.lerp(C2,nt*(1-sw));if(NY.flash>.02)C.multiplyScalar(1+.35*NY.flash);
  const K=P.u.kP.value,F=post.q>1?440:post.q?340:240;K.x=(NY.on?P.k*gr:0)*lerp(.34,1,sw)*(1-.9*WX.mist)*(1-.45*WX.rain);K.z=F;K.w=(NY.on?sn:0)*(.35+.65*gr)*(.20+.30*P.gust)*(calm?.6:1);
  K.y=Math.max(4,Math.min(wide(z)-Math.abs(u)-6,z-S0-74,S1-94-z,F*.32));P.u.kQ.value=post.q>1?9:post.q?7:5;
  {const m=NY.mor,M=P.u.kM.value;if(m&&m.visible)M.set(m.position.x,Math.max(m.position.y,base(clamp(m.position.z,S0,S1-10),0)),m.position.z,m.scale.x);else M.w=0}
  if(!fl||!fl.visible)return;const q=fl.material.uniforms;q.k.value=clamp(sn*(1+1.1*ed),0,1);q.cam.value.copy(p);cam.getWorldDirection(fw);fw.y=0;
  q.fx.value.set((calm?.35:.6)+.7*P.gust,.9*sst(3,13,Math.abs(car.speed)),calm?.004:.019,sl);fl.geometry.setDrawRange(0,Math.floor(FN*(post.q>1?1:post.q?.7:VST.on?.28:.42))*6)};
P._={get T1(){return T1},get T2(){return T2},wide,get fl(){return fl},vc,W_,set wt(v){wt=v},get wt(){return wt}};return P})();
