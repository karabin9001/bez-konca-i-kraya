// Обработка кадра: HDR-сцена → затенение углублений и туман → свечение → капли, цвет → сглаживание.
// q: 2 — полная картинка, 1 — средняя, 0 — простая. Дорога пишет в альфу 4+зеркальность, по ней считаем отражения.
const post={q:2,drops:1,mistY:0,ease:false};
{
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const DEP=`uniform sampler2D tD;uniform mat4 iP;uniform vec2 px;
vec3 vp(vec2 p){p=(floor(p/px+.25)+.5)*px;float d=texture2D(tD,p).x;vec4 q=iP*vec4(vec3(p,d)*2.-1.,1.);return q.xyz/q.w;}`;
const quadScene=new THREE.Scene(),quadCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2));quad.frustumCulled=false;quadScene.add(quad);
const VR='uniform mat4 iP,cW;varying vec2 v;varying vec3 wr;void main(){v=uv;vec4 q=iP*vec4(position.xy,1.,1.);q.xyz/=-q.z;wr=mat3(cW)*q.xyz;gl_Position=vec4(position.xy,0.,1.);}'; // луч из глаза в мир, по глубине он даёт дальность и высоту точки почти даром
const mk=(fs,u,vs)=>new THREE.ShaderMaterial({vertexShader:vs||VS,fragmentShader:'precision highp sampler2D;varying vec2 v;\n'+fs,uniforms:u,depthTest:false,depthWrite:false,toneMapped:false});
const U1=v=>({value:v}),V2=()=>U1(new THREE.Vector2()),HF={type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,stencilBuffer:false};
let S,A,B,BL=[],L,W=0,H=0;
const depU={tD:U1(null),iP:U1(new THREE.Matrix4()),px:V2()};
// затенение в альфе, рассеянный свет фар и туман в rgb. Телефону вдвое меньше проб: следом идёт размытие, зерна не видно
const SV=window.SVET&&SVET.on?SVET:null;/* свет в воздухе, svet.js */const LG_=typeof LEGKO!=='undefined'&&LEGKO,NA=LG_?7:14,NF=LG_?6:12,NR_=LG_?10:17;
post.blik=ZIMA.blik;const BK_=ZIMA.ogni;/* полосы от огней на снегу: x сила на дороге, y длина в метрах, z сила на льду. Ручки в zima.js */
const mA_=(NA,NF,NR_)=>mk(GL+DEP+(SV?`\n#define svNS ${NF<12?8:12}\n`+SV.gl:'')+`uniform sampler2D tG;uniform float snw;uniform vec3 gK;uniform mat4 cW,pM;uniform sampler2D tS;uniform vec3 eye,hl,hd,fc;uniform float t,hi,my,pr,mist;uniform vec2 hr;
void main(){float D=texture2D(tD,v).x;vec3 P=vp(v);float far=step(.99999,D),dist=length(P);
 vec3 a=vp(v+vec2(px.x,0.)),b=vp(v-vec2(px.x,0.)),c=vp(v+vec2(0.,px.y)),d=vp(v-vec2(0.,px.y));
 vec3 dx=abs(a.z-P.z)<abs(b.z-P.z)?a-P:P-b,dy=abs(c.z-P.z)<abs(d.z-P.z)?c-P:P-d;vec3 N=normalize(cross(dx,dy));
 float n0=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),oc=0.;
 if(far<.5&&dist<60.){float R=.85,sr=min(R*pr/-P.z,.22);for(int i=0;i<${NA};i++){float f=(float(i)+.5)/${NA}.,an=(f*5.+n0)*6.2832;vec2 o=vec2(cos(an)*hr.y/hr.x,sin(an))*sr*f;vec3 q=vp(v+o)-P;float l=length(q)+1e-4;oc+=max(0.,dot(N,q)/l-.09)*max(0.,1.-l*l/(R*R*1.6));}oc*=smoothstep(.9,2.,dist);}
 float ao=pow(clamp(1.-oc/${NA}.*2.9,0.,1.),1.25);ao=mix(1.,ao,exp(-dist*.028));
 vec3 wd=normalize((cW*vec4(P,0.)).xyz);float len=min(far>.5?46.:dist,46.),st=len/${NF}.;vec3 s=vec3(0.);
 float mk=0.;for(int i=0;i<${NF};i++){vec3 p=eye+wd*st*(float(i)+n0);float g=exp(-max(p.y-my,0.)*.85);/* клочья тумана крупнее шага: узор считаем через раз */if(mod(float(i),2.)<.5)mk=smoothstep(.35,.8,fb(p.xz*.11+vec2(t*.05,t*.02)));float m=mk*g;
  s+=fc*m*mist*st;vec3 q=p-hl;float l=length(q);float cn=smoothstep(.80,.985,dot(q/l,hd));s+=vec3(1.,.84,.6)*cn*hi*st*(.35+1.3*m)/(1.+.10*l*l)*smoothstep(0.,.6,l);}
 // мокрый асфальт и лёд: луч по экрану, там, где он попал, отражение вместо цвета дымки
 float rm=texture2D(tS,v).a-4.;if(rm>${LG_?'.03':'mix(.03,.16,snw)'}&&rm<1.&&far<.5&&dist<80.){vec3 up=vec3(cW[0].y,cW[1].y,cW[2].y),r=reflect(P/dist,up);float l=.22+dist*.012,k0=l;l*=1.+n0*.3;for(int i=0;i<${NR_};i++){vec3 q=P+up*.03+r*l;vec4 c=pM*vec4(q,1.);vec2 w=c.xy/c.w*.5+.5;if(w.x<0.||w.x>1.||w.y>1.)break;float z=vp(w).z,e=z-q.z;
   // тёмное отражаем вполсилы: крона в луже читалась как яма
   if(e>0.&&e<.35+l*.32){vec3 g=min(texture2D(tS,w).rgb,vec3(3.));vec3 k=max((g-fc)*rm*smoothstep(0.,.08,min(w.x,1.-w.x))*smoothstep(1.,.9,w.y)*smoothstep(80.,45.,dist),texture2D(tS,v).rgb*-.8);if(k.g<0.)k*=.45;s+=k;break;}l*=${NR_>16?'1.32':'1.6'};}}
 ${LG_?'':`// огни на укатанном снегу: мягкие полосы, вытянутые к нам. Берём готовое размытое свечение и идём вверх по экрану: что светит над этой точкой и под нужным углом, то в ней и блестит
 if(max(gK.x,gK.z)*snw>.02&&rm>.012&&rm<1.&&far<.5&&dist<95.){vec3 up=vec3(cW[0].y,cW[1].y,cW[2].y),V=-P/dist;float ic=smoothstep(.09,.19,rm/pow(1.-clamp(dot(V,up),0.,.75),3.)),gl=gK.y*mix(1.,3.,ic);vec4 c=pM*vec4(P+reflect(-V,up)*90.,1.);vec2 dw=(c.xy/c.w*.5+.5-v)*1.35;vec3 z_=vec3(0.);float m2=mix(.085,.020,smoothstep(.08,.40,rm));
  for(int i=0;i<${NR_>16?10:6};i++){vec2 w=v+dw*(float(i)+n0)/${NR_>16?10:6}.;if(w.y>1.)break;vec3 g=max(texture2D(tG,w).rgb-.055,0.);if(max(g.r,max(g.g,g.b))<.01)continue;vec3 q=vp(w)-P;vec3 h=normalize(V+normalize(q));float ch=dot(h,up);z_+=g*exp(-(1.-ch*ch)/(ch*ch*m2))*smoothstep(.15,.55,dot(q,up))*smoothstep(1.,.88,w.y)*smoothstep(.5,.36,abs(w.x-.5))/(1.+dot(q,q)/(gl*gl*.5));/* у краёв экрана гаснет плавно: огонь за кадром не виден, и полоса от него не должна выскакивать */}
  float fr=pow(1.-clamp(dot(V,up),0.,.75),3.);z_*=rm/fr*(.20+.80*fr)*snw*length(dw*vec2(hr.x/hr.y,1.))*mix(gK.x,gK.z,ic);z_/=1.+2.6*max(z_.r,max(z_.g,z_.b));z_*=mix(1.,.45,smoothstep(.16,.34,rm))/* в канавке колеи огни лежали густой краской */;s+=mix(vec3(dot(z_,vec3(.3,.59,.11))),z_,.78);}`}
${SV?'s+=sv_(eye,wd,far>.5?4e3:dist,t);if(svK.w>0.){vec3 r_=svR_(eye,wd,far>.5?60.:dist,n0)*pow(.5+.5*dot(wd,svD),5.);s+=r_/(1.+1.6*max(0.,max(r_.r,max(r_.g,r_.b))-.35));/* потолок: против солнца указатели читаются */}':''}
 gl_FragColor=vec4(s,ao);}`,{...depU,...(SV?SV.u:{}),tG:U1(null),snw:U.snow,gK:BK_,pM:U1(new THREE.Matrix4()),tS:U1(null),cW:U1(new THREE.Matrix4()),eye:U1(new THREE.Vector3()),hl:U1(new THREE.Vector3()),hd:U1(new THREE.Vector3()),fc:U1(new THREE.Color()),t:U.t,hi:U1(0),my:U1(0),pr:U1(1),mist:U1(.03),hr:V2()}),mA=mA_(NA,NF,NR_);let mA2=null;
const mB=mk(DEP+`uniform sampler2D t0;uniform vec2 d;void main(){float z=vp(v).z;vec4 s=vec4(0.);float w=0.;for(int i=-3;i<=3;i++){vec2 q=v+d*float(i);float g=exp(-float(i*i)*.16)/(1.+abs(vp(q).z-z)*5./(1.-z*.06));s+=texture2D(t0,q)*g;w+=g;}gl_FragColor=s/w;}`,{...depU,t0:U1(null),d:V2()});
const mDn=mk('uniform sampler2D t0;uniform vec2 p;uniform float th;void main(){vec3 c=(texture2D(t0,v+p).rgb+texture2D(t0,v-p).rgb+texture2D(t0,v+vec2(p.x,-p.y)).rgb+texture2D(t0,v+vec2(-p.x,p.y)).rgb)*.25;if(th>0.){c=min(c,vec3(12.));float l=max(c.r,max(c.g,c.b));c*=smoothstep(th*.6,th*1.8,l);}gl_FragColor=vec4(c,1.);}',{t0:U1(null),p:V2(),th:U1(0)});
const mUp=mk('uniform sampler2D t0;uniform vec2 p;void main(){vec3 c=texture2D(t0,v).rgb*4.;for(int x=-1;x<=1;x+=2)for(int y=-1;y<=1;y+=2)c+=texture2D(t0,v+p*vec2(float(x),float(y))).rgb*2.;c+=texture2D(t0,v+vec2(p.x*2.,0.)).rgb+texture2D(t0,v-vec2(p.x*2.,0.)).rgb+texture2D(t0,v+vec2(0.,p.y*2.)).rgb+texture2D(t0,v-vec2(0.,p.y*2.)).rgb;gl_FragColor=vec4(c/16.*.85,1.);}',{t0:U1(null),p:V2()});mUp.blending=THREE.AdditiveBlending;mUp.transparent=true;
const mC=mk(GL+CABIN+WET+PURGA.gl+`uniform vec3 eyeL;uniform sampler2D tS,tA,tB,tD;uniform float ao,bl,t,dr,asp,ex,cool,cab,sat,ctr,nt,skK,airK,my;uniform vec2 zp;uniform vec3 airC;varying vec3 wr;uniform mat4 iP,cW;
float inside(){vec4 q=iP*vec4(vec3(v,texture2D(tD,v).x)*2.-1.,1.);return cabin((cW*vec4(q.xyz/q.w,1.)).xyz);}
// луч из глаза водителя через стекло: капли сидят на самом стекле, щётки их стирают
vec3 pane(){vec4 q=iP*vec4(vec3(v,texture2D(tD,v).x)*2.-1.,1.);vec3 P=(cabM*vec4((cW*vec4(q.xyz/q.w,1.)).xyz,1.)).xyz,d=P-eyeL;float L=length(d);d/=L;
 vec2 p_=vec2(0.);float g_=99.,f_=0.,k=dot(GC-eyeL,GN)/dot(d,GN);if(k>0.){vec3 h=eyeL+d*k;vec2 p=vec2(h.x,dot(h-GC,GU));k+=bow(p)/dot(d,GN);h=eyeL+d*k;p=vec2(h.x,dot(h-GC,GU));if(abs(p.x)<.67&&p.y>-.21&&p.y<.36){if(L<=k+.10)return vec3(0.);p_=p;g_=wAge(p);f_=1.;}}
 if(f_<.5){k=(sign(d.x)*.735-eyeL.x)/d.x;vec3 h=eyeL+d*k;if(k>0.&&h.y>.24&&h.y<1.&&h.z>-1.45&&h.z<.45){if(L<=k+.08)return vec3(0.);p_=h.zy;f_=1.;}
 if(f_<.5){if(d.z>=0.)return vec3(0.);k=(-1.62-eyeL.z)/d.z;h=eyeL+d*k;if(L<=k+.2||abs(h.x)>=.6)return vec3(0.);p_=h.xy;}}return wetGlass(p_,g_,t);}
vec3 aces(vec3 c){c*=ex/.6;c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;vec3 a=c*(c+.0245786)-.000090537,b=c*(.983729*c+.4329510)+.238081;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.);}
vec3 drop(vec2 p,float sc,float sp){p*=sc;vec2 c=floor(p);float r=h2(c),T=t*sp+r*17.,k=floor(T),f=fract(T);vec2 o=vec2(h2(c+k),h2(c+k+9.))*.5+.25;float on=step(.84,h2(c+k*1.7+3.));vec2 d=(fract(p)-o)*vec2(1.,.8);d+=(vec2(vn(p*5.+c),vn(p*5.+c+9.))-.5)*.05;float R=(.05+.10*h2(c+k+21.))*smoothstep(0.,.05,f)*(1.-smoothstep(.55,1.,f));float l=length(d);float m=on*smoothstep(R,R*.35,l);return vec3(d/max(R,.01)*m,m);}
void main(){vec2 u=v;vec3 dd=vec3(0.);if(dr>0.&&cab>.5){if(inside()<.5){dd=pane()*min(dr,1.);u+=dd.xy*vec2(-.10/asp,.10);if(texture2D(tD,u).x<min(.91,texture2D(tD,v).x-.004))u=v;}}else if(dr>0.){vec2 q=vec2(v.x*asp,v.y);dd=drop(q,7.,.11)+drop(q+3.1,15.,.17)*.8;u-=dd.xy*.035*dr;}
 vec3 c=texture2D(tS,u).rgb;vec4 a=texture2D(tA,u);c*=mix(1.,a.a,ao);c=max(c+a.rgb*ao,vec3(0.));vec3 b=texture2D(tB,u).rgb;c+=b*bl;
 if(cab>.5){float e=dot(dd.xy,dd.xy);c*=1.-.30*dd.z*smoothstep(.35,1.1,e);c+=c*dd.z*.35*smoothstep(.3,.9,dd.y);}else c=mix(c,c*1.06+b*.15,dd.z*.5*dr);
 // воздух слоями: чем дальше и ниже, тем больше синевы. Макушки и великаны остаются ясными, огни сквозь воздух не гаснут
 float sk=0.;if(airK>0.){float D=texture2D(tD,u).x,wl=length(wr),up=wr.y/wl,z=zp.y/(D*2.-1.+zp.x),e=max(c.r,max(c.g,c.b));sk=step(.99999,D);
  float k=mix((1.-exp(-max(z*wl-14.,0.)*airK))*exp(-max(cW[3].y+wr.y*z-my-3.,0.)*.085),exp(-max(up,0.)*8.),sk);c*=mix(1.,mix(1.,skK,smoothstep(-.02,.18,up)),sk);c=mix(c,airC,k*.80*(1.-.75*smoothstep(.30,1.1,e)));c=kray_(c,cW[3].xyz,wr/wl,mix(z*wl,1e4,sk),sk);}
 if(cool>0.)c/=1.+cool*.30*max(dot(c,vec3(.2126,.7152,.0722))-.55,0.);
 c=aces(c);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat);
 // снежный день: у снега появляются синие тени и чистый белый
 if(cool>0.&&sk<.5){float m=max(c.r,max(c.g,c.b))+1e-4,cl=smoothstep(-.06,.10,(c.b-c.r)/m)*(1.-smoothstep(.15,.4,1.-min(c.r,min(c.g,c.b))/m))*cool;c*=1.-cl*.24*smoothstep(.12,.30,l)*(1.-smoothstep(.42,.72,l))+cl*.07*smoothstep(.6,.85,l);c*=mix(vec3(1.),vec3(.93,.99,1.05),cl*(1.-smoothstep(.45,.75,l)));}
 // ночь: снег без света уходит в глубокую синеву, освещённый поднимается к белому. Тёплое (Кочка, избы, вывески) не темнеет
 if(nt>0.){float m=max(c.r,max(c.g,c.b))+1e-4,cl=smoothstep(-.02,.30,(c.b-c.r)/m)*nt;c*=1.+nt*(.08*smoothstep(.16,.60,l)+.16*exp(-l*70.))-cl*.17*smoothstep(.012,.07,l)*(1.-smoothstep(.13,.36,l));c*=mix(vec3(1.),vec3(.89,1.,1.08),cl*(1.-smoothstep(.25,.6,l)));c=mix(c,vec3(dot(c,vec3(.2126,.7152,.0722))),nt*.45*smoothstep(.35,.85,l)*(1.-smoothstep(.30,.60,1.-min(c.r,min(c.g,c.b))/m)));c=mix(c,1.-.35*exp(-(c-.65)/.35),step(.65,c));}
 c*=mix(vec3(.90,1.0,1.07),mix(vec3(1.05,1.0,.94),vec3(.985,1.,1.03),cool),smoothstep(.02,.55,l));c=mix(c,c*c*(3.-2.*c),ctr);
 vec2 w=(v-.5)*vec2(min(asp,1.3),1.);c*=1.-smoothstep(.28,.95,length(w))*.5;
 c=mix(12.92*c,1.055*pow(max(c,vec3(0.)),vec3(.41667))-.055,step(.0031308,c));gl_FragColor=vec4(c,dot(c,vec3(.299,.587,.114)));}`,
 {tS:U1(null),tA:U1(null),tB:U1(null),ao:U1(1),bl:U1(.5),t:U.t,dr:U1(1),asp:U1(1),tD:U1(null),cab:U1(0),iP:depU.iP,cW:U1(new THREE.Matrix4()),cabM:U.cabM,eyeL:U1(new THREE.Vector3()),uWip:U.wip,uPre:U.pre,ex:U1(1.02),sat:U1(1),ctr:U1(.45),cool:U1(0),nt:U1(0),skK:U1(1),airK:U1(0),my:U1(0),zp:V2(),airC:U1(new THREE.Color()),...PURGA.u},VR);
// ступень «встроенная видеокарта» (VST, sheid.js): тон, насыщенность и ночь считаем один раз в табличку 32x32x32, кадр берёт готовый цвет. Капель, салона и затенения на этой ступени нет и так
let mV=null,mT=null,tT=null;if(window.VST&&VST.on){const F=mC.fragmentShader,g0=F.indexOf(' if(cool>0.)c/='),g1=F.indexOf(' vec2 w=(v-.5)'),ac=F.slice(F.indexOf('vec3 aces('),F.indexOf('vec3 drop('));
 tT=new THREE.WebGLRenderTarget(1024,32,HF);
 mT=mk('uniform float ex,cool,sat,ctr,nt;'+ac+'void main(){vec2 q=floor(gl_FragCoord.xy);vec3 e=vec3(mod(q.x,32.),q.y,floor(q.x/32.))/31.;e*=e;vec3 c=.35*e/max(1.-e,.02);float sk=0.;'+F.slice(g0,g1)+'c=mix(12.92*c,1.055*pow(max(c,vec3(0.)),vec3(.41667))-.055,step(.0031308,c));gl_FragColor=vec4(c,1.);}',mC.uniforms);
 mV=mk(PURGA.gl+`uniform highp sampler2D tS,tB,tD,tT;uniform float bl,asp,skK,airK,my;uniform vec2 zp;uniform vec3 airC;uniform mat4 cW;varying vec3 wr;
void main(){vec3 c=texture2D(tS,v).rgb+texture2D(tB,v).rgb*bl;
 if(airK>0.){float D=texture2D(tD,v).x,rl=inversesqrt(dot(wr,wr)),up=wr.y*rl,L=1e4,k,sk=0.;if(D>=.99999){sk=1.;k=exp(-max(up,0.)*8.);c*=mix(1.,skK,smoothstep(-.02,.18,up));}else{float z=zp.y/(D*2.-1.+zp.x),b=exp(-max(cW[3].y+wr.y*z-my-3.,0.)*.085);L=z/rl;k=b-b*exp(-max(L-14.,0.)*airK);}
  c=mix(c,airC,k*(.80-.60*smoothstep(.30,1.1,max(c.r,max(c.g,c.b)))));if(kP.x>0.||kP.w>.01)c=kray_(c,cW[3].xyz,wr*rl,L,sk);}
 c=max(c,vec3(0.));c=sqrt(c/(c+.35))*31.;float s=min(floor(c.b),30.);vec2 u=(vec2(c.r+s*32.,c.g)+.5)*vec2(1./1024.,1./32.);c=mix(texture2D(tT,u).rgb,texture2D(tT,u+vec2(1./32.,0.)).rgb,c.b-s);
 vec2 w=(v-.5)*vec2(min(asp,1.3),1.);c*=1.-.24*smoothstep(.28,.95,length(w));gl_FragColor=vec4(c,dot(c,vec3(.299,.587,.114)));}`,{...mC.uniforms,tT:U1(tT.texture)},VR)}
const mF=mk(`uniform sampler2D t0,tD;uniform vec2 p;uniform float t;float r(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec4 M=texture2D(t0,v);float a=texture2D(t0,v+vec2(-p.x,-p.y)).a,b=texture2D(t0,v+vec2(p.x,-p.y)).a,c=texture2D(t0,v+vec2(-p.x,p.y)).a,d=texture2D(t0,v+p).a;
 float lo=min(M.a,min(min(a,b),min(c,d))),hi=max(M.a,max(max(a,b),max(c,d)));vec3 o=M.rgb;
 if(hi-lo>.04){vec2 e=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float k=max((a+b+c+d)*.03125,.0078);e=clamp(e/(min(abs(e.x),abs(e.y))+k),-8.,8.)*p;
 vec3 A=.5*(texture2D(t0,v+e*(1./3.-.5)).rgb+texture2D(t0,v+e*(2./3.-.5)).rgb),B=A*.5+.25*(texture2D(t0,v-e*.5).rgb+texture2D(t0,v+e*.5).rgb);float l=dot(B,vec3(.299,.587,.114));o=(l<lo||l>hi)?A:B;}
 // чуть резче вблизи, чтобы зерно снега и асфальта не мылилось; к двадцати пяти метрам сходит на нет, иначе вдали рябь
 else{float z=.15/max(1.-texture2D(tD,v).x,1e-6);o*=1.+clamp((M.a-(a+b+c+d)*.25)*.38,-.012,.012)*smoothstep(26.,7.,z)/max(M.a,.12);}
 o+=(r(v*917.+fract(t)*3.)-.5)*.028*(1.-.5*M.a);gl_FragColor=vec4(o,1.);}`,{t0:U1(null),p:V2(),t:U.t,tD:depU.tD});

// смаз от движения камеры: по глубине находим, где точка была кадром раньше. Работает, только пока post.mb>0 (рывки завязки)
const mM=mk(DEP+`uniform sampler2D t0;uniform mat4 pv;uniform float k;void main(){vec4 q=pv*vec4(vp(v),1.);vec2 d=q.w>.01?(v-(q.xy/q.w*.5+.5))*k:vec2(0.);d*=min(1.,.16/max(length(d),1e-4));float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec4 s=vec4(0.);for(int i=0;i<12;i++)s+=texture2D(t0,clamp(v+d*((float(i)+j)/12.-.5),0.,1.));gl_FragColor=s/12.;}`,{...depU,t0:U1(null),pv:U1(new THREE.Matrix4()),k:U1(0)});
// лёгкое затенение собрать заранее, в меню
post.warm=R=>{if(LG_||mA2||!B)return;mA2=mA_(8,7,11);const u=mA2.uniforms;u.tS.value=S.texture;pass(R,mA2,B);mM.uniforms.t0.value=L.texture;pass(R,mM,B)/* и смаз завязки */;if(post.smaz)SMAZ.warm(R,S,A)};
const VP=new THREE.Matrix4(),VQ=new THREE.Matrix4();let M_=null;post.mb=0;
const pass=(R,m,t)=>{quad.material=m;R.setRenderTarget(t);R.render(quadScene,quadCam)};
post._={mk,pass,HF,depU}; // для смаза дороги, smaz.js
post.resize=R=>{const s=R.getDrawingBufferSize(new THREE.Vector2());if(s.x===W&&s.y===H)return;W=s.x;H=s.y;for(const x of[S,A,B,L,M_,...BL])if(x){if(x.depthTexture)x.depthTexture.dispose();x.dispose()}
  const T=(w,h,o=HF)=>new THREE.WebGLRenderTarget(Math.max(2,w|0),Math.max(2,h|0),o);
  M_=null;S=T(W,H,{...HF,depthBuffer:true});S.depthTexture=new THREE.DepthTexture(W,H,THREE.UnsignedIntType);if(mV){/* вдвое легче память кадра: альфа (мокрая дорога) на простой картинке не нужна */const g=R.getContext(),o=R.getRenderTarget();R.setRenderTarget(S);const f=i=>{g.bindTexture(g.TEXTURE_2D,R.properties.get(S.texture).__webglTexture);g.texImage2D(g.TEXTURE_2D,0,i?g.RGBA16F:g.R11F_G11F_B10F,W,H,0,i?g.RGBA:g.RGB,g.HALF_FLOAT,null)};f(0);if(g.checkFramebufferStatus(g.FRAMEBUFFER)!==g.FRAMEBUFFER_COMPLETE)f(1);R.state.bindTexture(g.TEXTURE_2D,null);R.setRenderTarget(o)}
  A=T(W/2,H/2);B=T(W/2,H/2);L=T(W,H,{...HF,type:THREE.UnsignedByteType});
  BL=[1,2,3,4,5,6].map(i=>T(W/2**i,H/2**i))};
let gl0,fx=1,inS=0;
post.render=(R,scene,cam,o)=>{
  if(!gl0){gl0=R.getContext();const f=gl0.blendFunc.bind(gl0);gl0.blendFunc=(a,b)=>a===770&&b===1?gl0.blendFuncSeparate(770,1,0,1):f(a,b);const h=gl0.blendFuncSeparate.bind(gl0);gl0.blendColor(0,0,0,4);gl0.blendFuncSeparate=(a,b,c,d)=>h(a,b,inS&&c===1&&d===771?32771:c,d)/* пыль, хлопья и дымка гасят блеск дороги ровно на свою густоту: раньше сквозь клуб он пропадал пятном */} // огни и лучи фар не портят зеркальность дороги в альфе
  post.resize(R);fx=post.ease?fx+clamp((post.q>0?1:0)-fx,-.025,.025):post.q>0?1:0;const mid=fx>0;/* сама сменилась ступень: тени и свечение входят и уходят плавно */cam.updateMatrixWorld();
  R.setRenderTarget(S);R.clear();inS=LG_?0:1;R.state.setBlending(THREE.MultiplyBlending);R.render(scene,cam);inS=0;R.state.setBlending(THREE.MultiplyBlending);/* сбросить память three.js о смешивании */
  depU.tD.value=S.depthTexture;depU.iP.value.copy(cam.projectionMatrixInverse);depU.px.value.set(1/W,1/H);
  const ac=R.autoClear;
  if(mid){const MA=post.lo&&!LG_?mA2||(mA2=mA_(8,7,11)):mA,u=MA.uniforms;u.cW.value.copy(cam.matrixWorld);u.pM.value.copy(cam.projectionMatrix);u.tS.value=S.texture;u.tG.value=BL[2].texture;u.eye.value.copy(cam.position);u.hl.value.copy(o.hl);u.hd.value.copy(o.hd);u.hi.value=o.hi;u.fc.value.copy(scene.fog.color);u.my.value=o.y;u.mist.value=o.mist;u.pr.value=cam.projectionMatrix.elements[5]*.5;u.hr.value.set(W,H);if(SV)SV.step(cam,o,R);
    pass(R,MA,A);mB.uniforms.t0.value=A.texture;mB.uniforms.d.value.set(2/W,0);pass(R,mB,B);mB.uniforms.t0.value=B.texture;mB.uniforms.d.value.set(0,2/H);pass(R,mB,A);
}
  // свечение: на простой картинке всего три прохода, сразу с четверти кадра: огни не голые, а стоит почти ничего
  {const C=mid?BL:[BL[1],BL[3]],n=C.length;let src=S;for(let i=0;i<n;i++){const k=mid?.5:1;mDn.uniforms.t0.value=src.texture;mDn.uniforms.p.value.set(k/src.width,k/src.height);mDn.uniforms.th.value=i?0:.95;pass(R,mDn,C[i]);src=C[i]}
    R.autoClear=false;for(let i=n-1;i>0;i--){mUp.uniforms.t0.value=C[i].texture;mUp.uniforms.p.value.set(1/C[i].width,1/C[i].height);pass(R,mUp,C[i-1])}R.autoClear=ac}
  const c=mC.uniforms;c.sat.value=o.sat??1;c.cool.value=o.cool||0;c.ex.value=o.ex??1.02;c.ctr.value=o.ctr??.45;c.tS.value=S.texture;c.tA.value=A.texture;c.tB.value=BL[mid?0:1].texture;c.ao.value=fx;c.bl.value=mid?.34:.42;c.nt.value=o.nt||0;c.skK.value=o.sky??1;c.airK.value=(o.airK||0)+(1-fx)*(o.mist||0)*.11;/* туман без объёма: добираем дымкой */c.my.value=o.y;if(o.air)c.airC.value.copy(o.air);{const e=cam.projectionMatrix.elements;c.zp.value.set(e[10],e[14])}c.dr.value=mid?post.drops:0;c.asp.value=W/H;c.tD.value=S.depthTexture;c.cab.value=post.cab?1:0;c.cW.value.copy(cam.matrixWorld);c.eyeL.value.copy(cam.position).applyMatrix4(U.cabM.value);
  if(post.smaz){const z=mid&&post.q>0?post.smaz(R,cam,S,A,fx):post.smaz.free();if(z){c.tS.value=z;c.ao.value=0}} // смаз дороги: в z кадр уже вместе с тенями и туманом
  if(mV&&VST.zima)VST.zima();if(mV&&!mid&&!post.cab){pass(R,mT,tT);pass(R,mV,L)}else pass(R,mC,L);let F_=L;VQ.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
  if(post.mb>0&&mid){if(!M_)M_=new THREE.WebGLRenderTarget(W,H,{...HF,type:THREE.UnsignedByteType});const u=mM.uniforms;u.t0.value=L.texture;u.pv.value.multiplyMatrices(VP,cam.matrixWorld);u.k.value=post.mb;pass(R,mM,M_);F_=M_}else if(post.mb<0&&M_){M_.dispose();M_=null}VP.copy(VQ);
  mF.uniforms.t0.value=F_.texture;mF.uniforms.p.value.set(1/W,1/H);pass(R,mF,null)};
}
