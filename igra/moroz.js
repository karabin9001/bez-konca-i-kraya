// Дед Мороз-великан: пляшет на горизонте. window.MOROZ.make() → THREE.Group ростом ~1.9, стоит на y=0, лицом в +z.
// userData: update(dt,{mode:'dance'|'wave'|'cheer',beat}), uni {haze,hz,key,kc,amb,glow}, stomp, tip.
// Тело построено в Blender: сетка и текстуры в scan/ded.js, исходники в w14/m33_ded/blend. Нужен base.js.
// Свет и туман сцены не используются: всё считает свой шейдер, выход линейный HDR.
(()=>{'use strict';
const PI=Math.PI,{sin,cos,abs,min,max,hypot,floor,atan2}=Math,V3=THREE.Vector3;
const HIP=.80,BELT=.12,TH=.36,SH=.36,ANK=.08,UA=.26,FA=.31,SX=.212,SY=.415,WR=.205; // длины костей
let GEO=null,ms=0;const GO=new V3(0,-.100,.030);/* хват в осях запястья: посох лежит на ладони, пальцы вокруг */

// ================= СЕТКА И ТЕКСТУРЫ из Blender (один раз)
const D_=window.DED_GEO,bin=(s,T)=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new T(a.buffer)};
// картинки раскрываются, пока грузится остальное; на телефоне вдвое мельче
// в видеокарту картинки уходят по одной ещё в меню, чтобы первый показ не дёрнул кадр
const send=()=>{const R=window.GAME&&GAME.R,q=['d','n','o'].map(k=>TX_[k]).filter(t=>!t.up_),t=R&&q.find(t=>t.image);if(t){t.up_=1;R.initTexture(t);q.pop()}if(q.length&&(send.n=(send.n||0)+1)<240)setTimeout(send,250)};
const TX_={},SM=matchMedia('(pointer:coarse)').matches;
for(const k of['d','n','o']){const t=TX_[k]=new THREE.Texture();t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=k==='o'?1:4;const im=new Image(),ok=()=>{let p=im;if(SM&&k!=='o'){p=document.createElement('canvas');p.width=im.width/2;p.height=im.height/2;p.getContext('2d').drawImage(im,0,0,p.width,p.height)}t.image=p;t.needsUpdate=true;TX_.n_=(TX_.n_||0)+1};im.src=D_.tex[k];/* раскрываем заранее, вне кадра */im.decode?im.decode().then(ok,ok):im.onload=ok}
setTimeout(send,250);
// aJ: сустав, вес второй кости, вещество, метка; правая рука и нога — отражение левой (сустав+1)
function build(){if(GEO)return GEO;const t0=performance.now(),n=D_.n,p=bin(D_.p,Int16Array),m=bin(D_.m,Int8Array),u=bin(D_.u,Uint16Array),j=bin(D_.j,Uint8Array),e=bin(D_.e,Uint8Array),x=bin(D_.x,Uint8Array),I=bin(D_.i,Uint16Array),r=new Int32Array(n).fill(-1);let c=n;for(let i=0;i<n;i++)if(x[i])r[i]=c++;
  const P=new Float32Array(c*3),N=new Int8Array(c*4),U_=new Uint16Array(c*2),J=new Uint8Array(c*4),E=new Uint8Array(c*4);
  for(let i=0;i<n;i++)for(let k=0;k<2;k++){const q=k?r[i]:i;if(q<0)continue;const s=k?-1:1;P[q*3]=s*p[i*3]/16000;P[q*3+1]=p[i*3+1]/16000;P[q*3+2]=p[i*3+2]/16000;N[q*4]=s*m[i*3];N[q*4+1]=m[i*3+1];N[q*4+2]=m[i*3+2];U_[q*2]=u[i*2];U_[q*2+1]=u[i*2+1];for(let a=0;a<4;a++)J[q*4+a]=j[i*4+a];J[q*4]+=k;for(let a=0;a<3;a++)E[q*4+a]=e[i*3+a]}
  const ix=Array.from(I);for(let i=0;i<I.length;i+=3)if(x[I[i]])ix.push(r[I[i]],r[I[i+2]],r[I[i+1]]);
  const g=new THREE.BufferGeometry(),A=(k,a,z,f)=>g.setAttribute(k,new THREE.BufferAttribute(a,z,f));A('position',P,3);A('normal',N,4,true);A('uv',U_,2,true);A('aJ',J,4,false);A('aE',E,4,true);g.setIndex(new THREE.BufferAttribute(c>65535?new Uint32Array(ix):new Uint16Array(ix),1));g.computeBoundingSphere();ms=performance.now()-t0;return GEO=g}

// ================= МАТЕРИАЛ
// Суставы: точка лежит в осях сустава, поворот плавно переходит от одной кости к другой. Локоть и колено не сплющиваются, ткань не рвётся.
// 0 пояс (таз-грудь), 1 шея-борода, 2-3 глаза, 4-5 веки, 6-7 локти, 8-9 кисти, 10-11 колени, 12-13 щиколотки, 14 посох
const NJ=15;
const VS=`attribute vec4 aJ,aE;varying vec3 vE,vN,vW;varying vec2 vU,vK;
uniform float pelY;uniform vec4 lgL,lgR,sw,qA[${NJ}],qB[${NJ}];uniform vec3 pJ[${NJ}];uniform vec2 bd,grip;
vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
// подол просторный: пока колено внутри, ткань не шевелится. Дальше подол следует за ногами: перед поднимается вместе с бедром, зад висит, у земли ткань ложится
vec3 dfm(vec3 p){float d=max(0.,-.02-p.y);if(d<=0.)return p;float s=smoothstep(-.17,.17,p.x),f=smoothstep(-.14,.16,p.z),k=smoothstep(0.,.19,d);
  vec4 g=mix(lgR,lgL,s);g.xy*=smoothstep(vec2(.12),vec2(g.x>0.?.85:.5,g.y>0.?.85:.5),abs(g.xy));vec2 F=vec2(g.x>0.?g.x:g.x*.35,0.),B=vec2(g.x<0.?g.x*1.18:g.x*.18,0.);F.y=max(g.y,F.x*.30);B.y=max(min(g.y,B.x*.5),-.95);vec2 a=mix(B,F,f);a.x*=k;a.y=mix(a.x,a.y,k);
  float l1=min(d,.36),l2=d-l1,t=smoothstep(.28,.44,d),an=mix(a.x,a.y,t);vec3 q;float wx=d*k*smoothstep(0.,.25,abs(p.x));q.x=p.x+g.z*wx*1.08;
  q.y=-.02-cos(a.x)*l1-cos(a.y)*l2;q.z=sin(a.x)*l1+sin(a.y)*l2;float ar=p.z<0.?an*.5:an;q.y+=sin(ar)*p.z;q.z+=cos(ar)*p.z;if(g.z*p.x>0.)q.y+=wx*1.15*(1.-sqrt(1.-min(g.z*g.z,.9)));
  float h=d*d*2.5;q.xz+=sw.xy*h;q.xz*=1.+sw.z*h;q.y+=abs(sw.z)*h*.16;float c=cos(sw.w*h),e=sin(sw.w*h);q.xz=mat2(c,-e,e,c)*q.xz;
  float y=q.y+pelY-.03,o=.02*log(1.+exp(-y/.02));q.y+=o;q.xz+=normalize(q.xz+1e-4)*o*.55;return q;}
// меховая планка едет по середине полотна и не растягивается вместе с ним, когда ноги врозь
void bnd(inout vec3 p,inout vec3 n,float t){vec3 c=vec3(0.,p.y,p.z-t),m=dfm(c);c.y=max(c.y,-.5);vec3 T=dfm(c+vec3(.02,0.,0.))-dfm(c-vec3(.02,0.,0.)),U=dfm(c+vec3(0.,.02,0.))-dfm(c-vec3(0.,.02,0.));vec3 N=normalize(cross(T,U));U=normalize(U);T=cross(U,N);p=m+T*p.x+N*t;n=T*n.x+U*n.y+N*n.z;}
void main(){vec3 p=position,n=normal;int j=int(aJ.x+.5);float w=aJ.y/255.;vU=uv;vK=vec2(aJ.z,aJ.w/255.);vE=aE.rgb*aE.rgb;
 if(j==0){vec3 a=normalize(abs(n.y)<.9?cross(vec3(0,1,0),n):cross(vec3(1,0,0),n)),b=cross(n,a);if(aJ.z>7.5&&aJ.z<8.5){vec3 r=n*.0168;p=dfm(p-r)+r;}else if(aJ.z==1.&&aJ.w>0.){if(p.y<.01)bnd(p,n,(aJ.w-1.)/254.*.14-.06);}else if(p.y<.01){vec3 q=dfm(p);n=normalize(cross(dfm(p+a*.004)-q,dfm(p+b*.004)-q));p=q;}p.y-=${BELT.toFixed(2)};}
 else if(j==1&&w>0.){float d=max(0.,.02-p.y),h=d*d*3.4;vec2 o=bd*h;float lo=length(o),m=d*.30,t=m*tanh(lo/max(m,1e-4));p.xz+=o*(t/max(lo,1e-5));p.y+=d-sqrt(max(d*d-t*t,0.));}
 else if(j==4||j==5)vK.y=1.;/* веко: тень на нём запечена при открытом глазе, закрытое без метки чёрное */
 else if(j==8||j==9){// две кисти: раскрытая сжимается до полукулака, дальше её сменяет настоящий кулак; видна одна
  float g=j==8?grip.x:grip.y;if((vK.y>.5)!=(g>.62))p=vec3(0.);else if(vK.y<.5){float s=max(0.,-.118-p.y)*min(1.,vK.y*2.125),R=.150/(.16+1.75*g),a=min(s,.150)/R,r=R-p.z,e=max(0.,s-.150),c=cos(a),d=sin(a);if(s>0.){p=vec3(p.x*(1.-.10*g*s/.15),p.y+s-d*r-c*e,R-c*r+d*e);n=vec3(n.x,c*n.y+d*n.z,c*n.z-d*n.y);}}}
 vec4 a=qA[j],b=qB[j];if(dot(a,b)<0.)b=-b;vec4 q=normalize(mix(a,b,w));p=qr(q,p)+pJ[j];n=qr(q,n);
 vN=mat3(modelMatrix)*n;vec4 W=modelMatrix*vec4(p,1.);vW=W.xyz;gl_Position=projectionMatrix*viewMatrix*W;}`;
const FS=`varying vec3 vE,vN,vW;varying vec2 vU,vK;uniform sampler2D tD,tN,tO;uniform float hz,glow,time,baseY,iS;uniform vec3 haze,key,kc,amb,tipW,fw;
void main(){float cl=floor(vK.x+.5);vec3 N=normalize(vN),V=normalize(cameraPosition-vW);float front=gl_FrontFacing?1.:0.;if(front<.5)N=-N;float hh=clamp((vW.y-baseY)*iS,0.,1.3);
 vec3 c,o_=vec3(1.,.5,0.),E=vec3(0.);bool tx=cl<7.5||cl==9.;
 if(tx){c=texture2D(tD,vU).rgb;c*=c*(c*.3053+.6822)+.0125;o_=texture2D(tO,vU).rgb;
  vec3 m=texture2D(tN,vU).xyz*2.-1.,p0=dFdx(vW),p1=dFdy(vW);vec2 u0=dFdx(vU),u1=dFdy(vU);vec3 a=cross(p1,N),b=cross(N,p0),T=a*u0.x+b*u1.x,B=a*u0.y+b*u1.y;float d=max(dot(T,T),dot(B,B));if(front>.5&&d>0.)N=normalize((T*m.x+B*m.y)*inversesqrt(d)+N*m.z);}
 else{c=vE;o_=cl==8.?vec3(1.,.3,0.):cl==10.?vec3(1.,.10,0.):vec3(.8,.6,0.);}
 if(cl==3.&&vK.y>.9)o_.x=max(o_.x,.68);float ao=o_.x,ro=clamp(o_.y,.05,1.),me=o_.z;float fur=cl==1.?1.:cl==2.?.75:cl==5.?.45:cl==0.?.25:0.;
 vec3 L=normalize(key);float nl=dot(N,L),nv=max(dot(N,V),0.),wr=.30+.35*fur;vec3 df=vec3(mix(max(nl,0.),pow(nl*.5+.5,2.),wr));
 if(cl==3.)df=mix(vec3(max(nl,0.)),pow(vec3(nl*.5+.5),vec3(1.5,2.1,2.4)),.6);
 vec3 I=kc*df*mix(1.,ao,.55)+amb*(.74+.36*N.y)*ao;
 // ночь: тёплая подсветка снизу от трассы и холодная от посоха
 vec3 gd=normalize(fw*.85-vec3(0.,.55,0.));float gn=dot(N,gd);I+=glow*vec3(1.,.60,.32)*(.95*pow(gn*.5+.5,2.)+.60*max(gn,0.))*mix(1.12,.88,smoothstep(.05,1.,hh))*mix(1.,ao,.8);
 vec3 td=(tipW-vW)*iS*1.9;float tq=dot(td,td);td/=sqrt(tq)+1e-4;I+=glow*vec3(.62,.76,.95)*1.6/(1.+tq*5.)*(max(dot(N,td),0.)*.8+.2)*ao;
 float fr=pow(1.-nv,3.);
 // лампочки: свет гирлянды на сукне и мехе вокруг
 float ph=vK.y,tw=.45+.55*smoothstep(-.2,.7,sin(time*(2.2+ph*2.)+ph*40.));
 if(cl<1.5)I+=vE*(.05+1.9*glow)*(.88+.12*sin(time*3.1+vW.y*iS*9.));
 vec3 o=c*(1.-me*.6)*I;
 o+=fr*(amb*.50+kc*.10*smoothstep(-.4,.6,nl)+glow*vec3(.10,.15,.26))*(.22+.65*fur)*front*ao*mix(vec3(1.),c*1.4+.25,.7);
 vec3 H=normalize(L+V),H2=normalize(gd+V),H3=normalize(td+V);float sp=mix(420.,5.,sqrt(ro)),ks=mix(.60,.02,ro)*(cl==0.||cl==1.||cl==6.?.35:1.)+me*.9;vec3 sc=mix(vec3(1.),c*2.2,me);
 o+=ks*sc*ao*(kc*pow(max(dot(N,H),0.),sp)*step(0.,nl)+glow*(vec3(1.,.62,.34)*.55*pow(max(dot(N,H2),0.),sp)+vec3(.7,.85,1.)*.9/(1.+tq*4.)*pow(max(dot(N,H3),0.),sp)));
 if(me>.05)o+=me*c*(amb*.9+glow*vec3(.30,.26,.24))*(.35+.65*fr+.35*max(0.,reflect(-V,N).y));
 if(cl==4.)o+=c*(kc*.10+amb*.15+glow*.12);
 if(cl==8.){float core=.55+.45*nv;E=(c*c*(.16+7.5*tw*glow)+(c+.12)*glow*tw*1.1)*core;o=c*(.35*I+.05);}
 else if(cl==10.)E=c*glow*(.35+.5*tw);
 else if(cl==9.){E=(c*c*(.30+(1.30+.15*sin(time*4.))*min(glow,1.4))*(.55+.75*nv)+vec3(.10,.24,.50)*fr*glow)*(1.-me);o*=mix(.6,1.5,me);o+=me*c*glow*.55*nv;}
 if(front<.5)o*=.35;
 o+=E;float f=1.-pow(max(1.-hz,0.),1.+5.5*exp(-hh*5.5));o=mix(o,haze,clamp(f,0.,1.)*(cl>7.5?.75:1.));gl_FragColor=vec4(o,1.);}`;
const HV=`varying vec2 v;void main(){v=position.xy;vec4 m=modelViewMatrix*vec4(0.,0.,0.,1.);m.xy+=position.xy*length(modelMatrix[0].xyz);gl_Position=projectionMatrix*m;}`;
const HF=`varying vec2 v;uniform float glow,hz,time;void main(){float r=length(v)/.55,a=atan(v.x,v.y);float g=exp(-r*7.)*.9+exp(-r*2.8)*.16;g+=exp(-r*5.)*pow(abs(cos(a*3.)),40.)*.7;g*=smoothstep(1.,.6,r)*(.92+.08*sin(time*5.));gl_FragColor=vec4(mix(vec3(1.,.80,.50),vec3(.50,.76,1.),smoothstep(.02,.30,r))*g*(.06+1.5*glow)*(1.-hz*.7),1.);}`;

// ================= ПОЗА: набор чисел, смешивается линейно
const N_=46,GL=37,GR=40,PN=43,PX=0,PR_=3,CH=6,HD=9,FL=12,FR=17,HL=22,HR=25,SG=28,SD=31,FREE=34,HOLD=35,RY=36;
const set=(p,i,...a)=>{for(let k=0;k<a.length;k++)p[i+k]=a[k]};
const S=x=>sin(x*PI),hump=(u,p=1.5)=>u<=0||u>=1?0:sin(PI*Math.pow(u,p)); // быстрое опускание — топот
const fr=x=>x-floor(x),sq=(b,k=.65)=>sst(-k,k,S(b)); // мягкий меандр с периодом 2 доли
function base(p,b){p.fill(0);const k=.5-.5*cos(b*2*PI);set(p,PX,0,-.045+.022*k,0);set(p,FL,.145,0,.02,0,.35);set(p,FR,-.145,0,.02,0,-.35);set(p,HL,.36,.02,.16);set(p,HR,-.36,.10,.22);set(p,SG,-.52,.95,.20);set(p,SD,-.04,1,.04);set(p,GL,.20,0,.10,.20,0,.10,-1,0,-.10)}/* кисти: сжатие, наклон вбок, сгиб; PN куда смотрит ладонь (левая, у правой зеркально) */
const D=[
 // 0. качает бёдрами, рука машет над головой, посох ходит вверх-вниз
 (p,b,q)=>{const s=S(b),c=abs(S(b));set(p,PX,.085*s,-.075+.045*c,0);set(p,PR_,0,.12*s,-.17*s);set(p,CH,.02,.10*s,.24*s);set(p,HD,.03+.05*cos(b*2*PI),-.12*s,-.16*s);
  p[FL+1]=.055*max(0,-s);p[FL+3]=.35*max(0,-s);p[FR+1]=.055*max(0,s);p[FR+3]=.35*max(0,s);set(p,HL,.40+.17*s,.87-.10*max(0,s)-.02*max(0,-s),.10);set(p,HR,-.40+.04*s,.24+.17*c,.24);set(p,SD,.16*s,1,.06);/* кисть догоняет руку */set(p,GL,.10,.34*cos(b*PI),-.08+.10*s);set(p,PN,-.12,0,1)},
 // 1. присядка: посох воткнут рядом, руки то сложены, то в стороны
 (p,b,q)=>{const e=sq(b+.18),k=.5-.5*cos(b*2*PI),t=S(b+.18);set(p,PX,.03*t,-.375+.085*k,-.05);set(p,PR_,.10,.10*t,0);set(p,CH,.02,-.16*t,.05*t);set(p,HD,-.10+.06*k,.10*t,.10*t);
  const kick=(i,s,e)=>{const h=sin(PI*e)*.05;set(p,i,s*lerp(.075,.30,e),lerp(0,.19,e)+h,lerp(-.03,.56,e),lerp(0,-.75,e),s*.25)};kick(FL,1,e);kick(FR,-1,1-e);
  const w=sst(3.3,4.1,q)*sst(8.9,8,q),o=w*(.72+.28*k);set(p,HL,lerp(-.085,.62,o),lerp(.285,.52-.10*k,o),lerp(.395,.08,o));set(p,HR,lerp(.085,-.62,o),lerp(.215,.52-.10*k,o),lerp(.375,.08,o));set(p,SG,-.80,.95,-.10);p[FREE]=1;p[GL]=p[GR]=lerp(.50,.06,o);p[GL+2]=p[GR+2]=lerp(.35,-.25,o);set(p,PN,lerp(-.3,-.1,o),lerp(-1,.25,o),lerp(-.5,1,o))},
 // 2. твист: всё ниже и снова вверх
 (p,b,q)=>{const s=S(b),d=.5-.5*cos(q*PI/4),k=abs(cos(b*PI));set(p,PX,-.03*s,-.09-.17*d+.02*k,-.02-.05*d);set(p,PR_,.06+.10*d,.55*s,.05*s);set(p,CH,.04,-.80*s,-.08*s);set(p,HD,-.08*d,.30*s,.12*S(b/2));
  set(p,FL,.15,.012,.03,.12,.20+.55*s);set(p,FR,-.15,.012,.03,.12,-.20+.55*s);set(p,HL,.30,.17+.10*s,.33+.10*s);set(p,HR,-.32,.17-.10*s,.33-.10*s);set(p,SD,.30*s,1,.22);set(p,GL,1,.15*s,.10*S(b*2));set(p,PN,-1,-.25,-.2)},
 // 3. посох колесом перед собой, марш с притопом
 (p,b,q)=>{const u=fr(b/2)*2,l=hump(u),r=hump(u-1),a=6*PI*sst(.9,7.6,q);set(p,PX,.045*(r-l),-.055+.02*max(l,r),0);set(p,PR_,-.03,0,.06*(l-r));set(p,CH,-.05,.14,-.05*(l-r));set(p,HD,.02,-.10,.10*S(b/2));
  set(p,FL,.145,.25*l,.02+.17*l,.25*l,.30);set(p,FR,-.145,.25*r,.02+.17*r,.25*r,-.30);set(p,HL,.275,.03,.06);const w=sst(.2,1,q);set(p,HR,-.30,lerp(.24,.33,w),lerp(.26,.48,w));set(p,SD,-sin(a),cos(a),.10);set(p,GL,1,0,.35);set(p,PN,-.6,-.2,-1)},
 // 4. вертушка с руками вразлёт, потом дробь ногами
 (p,b,q)=>{const t=sst(.9,5.1,q),sp=sst(.6,1.4,q)*sst(5.5,4.8,q),z=1-sp,u=fr(b/2)*2,l=hump(u),r=hump(u-1);let a=4*PI*t;a=atan2(sin(a),cos(a));p[RY]=a;const A=lerp(.24,.08,sp);
  set(p,PX,.04*(r-l)*z,-.06+.03*max(l,r),0);set(p,PR_,0,0,.05*(l-r));set(p,CH,-.04,0,-.08*(l-r)*z);set(p,HD,-.05*sp+.06*max(l,r)*z,.0,.12*(l-r)*z);
  set(p,FL,lerp(.145,.10,sp),A*l,.02+.12*l*z,.2*l,.3);set(p,FR,lerp(-.145,-.10,sp),A*r,.02+.12*r*z,.2*r,-.3);set(p,HL,lerp(.30,.63,sp),lerp(.03,.50,sp),.08);set(p,HR,lerp(-.38,-.62,sp),lerp(.22+.10*max(l,r),.46,sp),lerp(.22,.10,sp));set(p,SD,-.20*sp,1,0);p[GL]=lerp(1,.06,sst(.1,.5,sp));p[GL+2]=lerp(.35,-.12,sp);set(p,PN,lerp(-.6,-.1,sp),lerp(-.2,.1,sp),lerp(-1,1,sp))},
 // 5. приставные шаги и хлопки: перед собой, потом над головой
 (p,b,q)=>{const s=S(b/2),o=Math.pow(abs(S(b)),.75),up=sst(3.4,4.3,q)*sst(9,8.1,q),h=max(0,S(b));set(p,PX,.15*s,-.09+.05*o,0);set(p,PR_,.02,.10*s,-.05*s);set(p,CH,.03-.08*up,.10*s,.10*s);set(p,HD,-.04-.10*up,.0,.17*s);
  const st=cos(b*PI/2);const g=abs(st);set(p,FL,.155+.06*s,.075*max(0,-S(b/2))*g*2,.03,.2*max(0,-s),.35);set(p,FR,-.155+.06*s,.075*max(0,S(b/2))*g*2,.03,.2*max(0,s),-.35);
  const x=lerp(.050,lerp(.36,.44,up),o);set(p,HL,x,lerp(.27,.94-.10*o,up),lerp(.42-.10*o,.17-.05*o,up));set(p,HR,-x,lerp(.27,.94-.10*o,up),lerp(.42-.10*o,.17-.05*o,up));set(p,SG,-.86,.95,-.12);p[FREE]=1;p[GL]=p[GR]=.05;p[GL+2]=p[GR+2]=-.16*o;set(p,PN,-1,0,.10+.55*o)}];
const A_=new Float32Array(N_),B_=new Float32Array(N_);
const mixP=(o,a,b,t)=>{for(let i=0;i<N_;i++)o[i]=a[i]+(b[i]-a[i])*t};
function dance(P,b){const n=floor(b/8),q=b-n*8,w=sst(0,1.1,q),m=D.length,i=((n%m)+m)%m;base(P,b);D[i](P,b,q);if(w>=1)return;
  base(A_,b);D[(i+m-1)%m](A_,b,q+8);B_.set(P);mixP(P,A_,B_,w);
  // ступни переставляются по очереди, а не скользят
  for(const[f,t]of[[FL,sst(0,.5,q)],[FR,sst(.5,1.05,q)]]){for(let k=0;k<5;k++)P[f+k]=lerp(A_[f+k],B_[f+k],t);if(hypot(A_[f]-B_[f],A_[f+2]-B_[f+2])>.02)P[f+1]+=.05*sin(PI*t)}}
function wave(P,b){base(P,b);const s=S(b),t=S(b/2);set(P,PX,.05+.03*t,-.05+.03*abs(s),0);set(P,PR_,0,-.05,-.07-.04*t);set(P,CH,-.03,-.10,-.04+.10*s*.6);set(P,HD,-.02+.04*cos(b*2*PI),.0,-.12+.08*t);
  const a=.42+.62*s;set(P,HL,SX+sin(a)*.545,SY+cos(a)*.545,.10);P[FR+1]=.03*max(0,s);P[FR+3]=.25*max(0,s);P[FREE]=1;P[HOLD]=1;set(P,GL,.07,.42*cos(b*PI),-.10);set(P,PN,-.10,0,1)}
function gate(P,b){base(P,b);const t=S(b/2),c=abs(S(b));set(P,PX,.02*t,-.10+.02*c,0);set(P,PR_,0,0,-.04*t);set(P,CH,0,.05*t,.08*t);set(P,HD,.10,0,-.08*t);set(P,FL,.235,0,.02,0,.12);set(P,FR,-.235,0,.02,0,-.12);set(P,HL,.52,.72+.10*c,.08);set(P,HR,-.52,.34+.10*c,.10);set(P,SD,-.05,1,0);set(P,GL,.06,0,-.15);set(P,PN,-.15,0,1)}
function cheer(P,b){base(P,b);const u=fr(b/2)*2,a=u<1.1?u/1.1:0,j=a>0&&a<1?4*a*(1-a):0,c=u>=1.1?sin(PI*(u-1.1)/.9):0,y=.30*j;set(P,PX,0,-.04-.17*c+y,-.02*c);set(P,PR_,.10*c,0,0);set(P,CH,.12*c-.10*j,.0,.08*S(b/2));set(P,HD,-.14*j+.05*c,0,.12*S(b/2));
  set(P,FL,.16+.10*j,y*.95,.02-.05*j,.35*j,.35);set(P,FR,-.16-.10*j,y*.95,.02-.05*j,.35*j,-.35);const c2=c*c,h=lerp(.93,.62,c2)/* руки догоняют тело: разгон и остановка мягкие */,x=.38+.06*sin(b*2*PI);set(P,HL,x,h,.12);set(P,HR,-x,h-.02,.14);set(P,SD,.10*S(b)+.45*(1-c2),1,.02);set(P,GL,lerp(.06,1,sst(.15,.6,c2)),.18*sin(b*2*PI),-.12*(1-c2));set(P,PN,-.25,0,1)}

// позы битвы (epic.js): идёт, бросает снежок (b 0..1), держит луч, перешагивает дорогу (b 0..1), бьёт посохом (b 0..1)
const STRIDE=.96; // сколько своих единиц он проходит вбок за один перешаг
const EXT={/* помощь по гудку (help.js): b 0..0,5 отвернулся, замахнулся и подпрыгнул, 0,5 удар посохом в землю, дальше держит */posoh(P,b){base(P,0);const w=sst(0,.40,b),f=sst(.42,.50,b),z=sst(.80,1,b),u=w*(1-f),d=f*(1-z);P[RY]=-.85*u;set(P,PX,.05*u,-.05+.10*u-.24*d,-.03*u+.06*d);set(P,PR_,-.10*u+.16*d,-.10*u,0);set(P,CH,-.24*u+.26*d,-.35*u+.22*d,.10*u);set(P,HD,-.20*u-.10*d,.45*u,0);set(P,FL,.20+.06*d,.13*u,.02,.3*u,.25);set(P,FR,-.20-.06*d,.13*u,.02,.3*u,-.25);set(P,HL,lerp(.40,.34,f),lerp(lerp(.10,.90,w),lerp(.40,.05,z),f),lerp(.10,lerp(.46,.12,z),f));set(P,HR,-.36+.04*u,lerp(lerp(.24,.86,w),lerp(.12,.24,z),f),lerp(.20,.36,d));set(P,SD,-.22*u,1,-.30*u+.10*d);set(P,GL,.07,0,-.2);set(P,PN,-.2,0,1)},cine(P,b,st){base(P,b);st.pose(P)},/* схватка (clash.js): поза приходит готовой */walk(P,b){base(P,b);const f=(i,s,q)=>{q=fr(q);const st=q<.58,k=st?q/.58:(q-.58)/.42;set(P,i,s*.13,st?0:.17*sin(PI*k)*sst(0,.35,k),st?lerp(.24,-.20,k):-.20+.44*k*k*(3-2*k)-.319*k*(1-k)*(1-2*k),st?0:.5*sin(PI*k)**2,s*.18)},s=S(b);f(FL,1,b/2);f(FR,-1,b/2+.5);set(P,PX,.05*s,-.07+.03*abs(s),0);set(P,PR_,.05,.10*s,-.05*s);set(P,CH,.06,-.16*s,.05*s);set(P,HD,.04,.05*s,0);set(P,HL,.33,.05,.16-.22*s);set(P,HR,-.60,.20+.05*abs(s),.06+.08*s);/* рука с посохом в стороне: идёт спиной к нам, спереди её не видно */set(P,SD,-.05,1,.10-.18*s);set(P,GL,1,0,.10)},
 throw(P,b){base(P,0);const w=sst(0,.42,b),f=sst(.42,.62,b),z=sst(.75,1,b);set(P,PX,0,-.10-.05*w*(1-f),-.06*w+.12*f*(1-z));set(P,PR_,-.08*w+.20*f*(1-z),.30*w-.50*f*(1-z),0);set(P,CH,-.12*w+.26*f*(1-z),.45*w-.85*f*(1-z),0);set(P,FL,.20,0,.10,0,.2);set(P,FR,-.20,0,-.08,0,-.3);set(P,HL,lerp(lerp(.36,.46,w),.02,f),lerp(lerp(.02,.80,w),.34,f),lerp(lerp(.16,-.24,w),.60,f));set(P,HR,-.44,.20,.10);set(P,SD,-.10,1,-.05);set(P,GL,lerp(.55,.08,f),0,lerp(-.45*w,.40,f));set(P,PN,lerp(-1,-.2,w),0,lerp(0,1,w))},
 duel(P,b){base(P,b);const j=.012*sin(b*23)+.008*sin(b*37);set(P,PX,0,-.13+j,.05);set(P,PR_,.10,-.12,0);set(P,CH,.12+j,-.10,.03*S(b/2));set(P,HD,-.12,.06,0);set(P,FL,.225,0,.16,0,.2);set(P,FR,-.225,0,-.14,0,-.3);set(P,HL,.12,.30+j,.34);set(P,HR,-.16,.36+j,.46);set(P,SD,.10+j,.34,1)},
 side(P,b){base(P,b);const B=STRIDE*sst(0,1,b),r=sst(0,.55,b),l=sst(.45,1,b),h=(a,c)=>{const k=clamp((b-a)/(c-a),0,1);return sin(PI*k)};set(P,PX,0,-.10-.05*h(.3,.7),0);set(P,PR_,0,0,.10*h(0,.5)-.08*h(.5,1));set(P,CH,.06,0,.06*h(0,.6));set(P,FR,-(.235+STRIDE*r-B),.30*h(0,.55),.02,.2*h(0,.55),-.12);set(P,FL,-(-.235+STRIDE*l-B),.24*h(.45,1),.02,.2*h(.45,1),.12);set(P,HL,.52,.50,.10);set(P,HR,-.20,.36,.44);set(P,SD,.55,.30,.8)},
 bat(P,b){base(P,0);const w=sst(0,.34,b),f=sst(.36,.60,b),y=lerp(.75*w,-1.0,f);set(P,PX,lerp(.06*w,-.10,f),-.12,0);set(P,PR_,.04,lerp(.35*w,-.45,f),0);set(P,CH,.08,y,.06);set(P,HD,.08,-y*.4,0);set(P,FL,.235,0,.02,0,.12);set(P,FR,-.235,0,.02,0,-.12);set(P,HR,lerp(.06,-.34,f),.26,lerp(.46,.40,f));set(P,HL,lerp(.18,-.16,f),.24,lerp(.40,.46,f));const a=lerp(lerp(.5,1.15,w),-1.45,f);set(P,SD,sin(a),lerp(.30,-.30,f*(1-sst(.7,1,b))),cos(a))}};

// ================= СБОРКА
function make(){const R=new THREE.Group(),root=new THREE.Group();R.add(root);R.name='moroz';
  const c3=(r,g,b)=>({value:new THREE.Color(r,g,b)});
  const uni={haze:c3(.42,.48,.50),hz:{value:.25},key:{value:new V3(.5,.6,.6)},kc:c3(1.15,1.05,.90),amb:c3(.34,.39,.45),glow:{value:0},
    time:{value:0},baseY:{value:0},iS:{value:1/1.9},tipW:{value:new V3()},fw:{value:new V3(0,0,1)},pelY:{value:HIP},lgL:{value:new THREE.Vector4()},lgR:{value:new THREE.Vector4()},sw:{value:new THREE.Vector4()},bd:{value:new THREE.Vector2()},grip:{value:new THREE.Vector2(.12,.12)},tD:{value:TX_.d},tN:{value:TX_.n},tO:{value:TX_.o}};
  const jn=()=>({value:Array.from({length:NJ},()=>new THREE.Vector4(0,0,0,1))}),JA=jn(),JB=jn(),JP={value:Array.from({length:NJ},()=>new V3())};uni.qA=JA;uni.qB=JB;uni.pJ=JP;
  // тело — одна сетка: детали сидят на костях в шейдере, поэтому весь Дед рисуется за один вызов
  const body=new THREE.Mesh(build(),new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS,uniforms:uni,fog:false,lights:false,toneMapped:false,side:THREE.DoubleSide,extensions:{derivatives:true}}));body.frustumCulled=false;R.add(body);
  const node=(par,x=0,y=0,z=0)=>{const o=new THREE.Object3D();o.position.set(x,y,z);par.add(o);return o};
  const hips=node(root,0,HIP),chest=node(hips,0,BELT),neck=node(chest,0,.515,.012);hips.rotation.order=chest.rotation.order='YXZ';
  const beard=node(neck,0,.018,.088),eyes=[1,-1].map(s=>({e:node(neck,s*.049,.176,.090),l:node(neck,s*.049,.176,.090)}));
  const arm=s=>{const u=node(chest,s*SX,SY,-.008),f=node(u,0,-UA);const h=node(f,0,-WR,0);return{u,f,h,s,o:u.position,a:UA,b:WR,k:1,mn:.20,sg:0,ty:0,el:0}};
  const leg=s=>{const u=node(root),f=node(u,0,-TH),t=node(root);t.rotation.order='YXZ';return{u,f,t,s,o:u.position,a:TH,b:SH,k:-1}};
  const AL=arm(1),AR=arm(-1),LL=leg(1),LR=leg(-1),staff=node(root);const tip=node(staff,0,.92);
  const halo=new THREE.Mesh(new THREE.PlaneGeometry(1.1,1.1),new THREE.ShaderMaterial({vertexShader:HV,fragmentShader:HF,uniforms:uni,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false}));halo.frustumCulled=false;halo.renderOrder=3;tip.add(halo);
  // суставы для шейдера: [кость A, кость B]; начало сустава — кость B (или A, если B нет)
  const JN=[[hips,chest],[neck,beard],[eyes[0].e],[eyes[1].e],[eyes[0].l],[eyes[1].l],[AL.u,AL.f],[AR.u,AR.f],[AL.f,AL.h],[AR.f,AR.h],[LL.u,LL.f],[LR.u,LR.f],[LL.f,LL.t],[LR.f,LR.t],[staff]],jm=new THREE.Matrix4(),ji=new THREE.Matrix4(),jq=new THREE.Quaternion();
  const joints=()=>{ji.copy(R.matrixWorld).invert();for(let i=0;i<NJ;i++){const[a,b]=JN[i];jm.multiplyMatrices(ji,(b||a).matrixWorld);jq.setFromRotationMatrix(jm);JB.value[i].copy(jq);JP.value[i].setFromMatrixPosition(jm);if(b){jm.multiplyMatrices(ji,a.matrixWorld);jq.setFromRotationMatrix(jm)}JA.value[i].copy(jq)}};
  // КИСТЬ. Ось сгиба в запястье, внутри манжеты. На посохе ось кулака ложится вдоль древка, без него ладонь смотрит туда, куда просит поза; запястье не выворачивается дальше живого
  const hd=new V3(),hq=new THREE.Quaternion(),hz_=new THREE.Quaternion(),hr_=new THREE.Quaternion(),AX=new V3(0,1,0),AZ=new V3(0,0,1),AR_=new V3(1,0,0),jc=new THREE.Quaternion(),pN=new V3(),pW=new V3();
  const grip_=(l,o)=>{o.copy(GO).applyQuaternion(l.h.quaternion);o.y+=l.h.position.y;o.applyQuaternion(l.f.quaternion);o.y+=l.f.position.y;return o.applyQuaternion(l.u.quaternion).add(l.o)};/* где середина хвата, в осях груди */
  const lim=(q,m)=>{hd.copy(AX).applyQuaternion(q);const a=Math.acos(clamp(hd.y,-1,1));if(a>m){hd.cross(AX);if(hd.lengthSq()>1e-8)q.premultiply(hr_.setFromAxisAngle(hd.normalize(),a-m))}return q};
  // H: g сжатие, al вдоль посоха, n куда ладонь, wz вбок, wx сгиб, up ладонь к небу (вес), N упор ладонью (вес nw)
  const want=(l,H)=>{hq.multiplyQuaternions(l.u.quaternion,l.f.quaternion);hz_.copy(hq).invert();hd.copy(H.n).applyQuaternion(hz_);const w=min(1,hypot(hd.x,hd.z)*1.6);hr_.setFromAxisAngle(AX,clamp(atan2(hd.x,hd.z),-2.2,2.2)*w).multiply(jq.setFromAxisAngle(AZ,H.wz*l.s)).multiply(jq.setFromAxisAngle(AR_,H.wx));H.q.copy(hr_);
    if(H.up>.01||H.nw>.01){jc.multiplyQuaternions(hips.quaternion,chest.quaternion);if(H.up>.01){pY.set(0,1,0).applyQuaternion(hq).applyQuaternion(jc);pY.y=0;if(pY.lengthSq()<.02)pY.set(0,0,1);pZ.set(0,1,0);if(H.pal){/* ладонь подносят зрителю: чуть наклонена к нему, пальцы вбок */pZ.copy(H.pal.z);pY.normalize().lerp(H.pal.y,H.pal.w)}pY.addScaledVector(pZ,-pY.dot(pZ)/pZ.lengthSq())}else{R.getWorldQuaternion(jq).multiply(root.quaternion).invert();pZ.copy(H.N).applyQuaternion(jq);pY.set(0,-1,0).addScaledVector(pZ,pZ.y)}pY.normalize();pX.crossVectors(pY,pZ).normalize();pZ.crossVectors(pX,pY);jq.setFromRotationMatrix(pm.makeBasis(pX,pY,pZ));H.q.slerp(jc.multiply(hq).invert().multiply(jq),max(H.up,H.nw))}
    if(H.al>.01){hd.copy(sd).applyQuaternion(jq.multiplyQuaternions(hips.quaternion,chest.quaternion).multiply(hq).invert());if(!l.sg){l.sg=hd.x*l.s<-.3?-l.s:l.s;l.nw_=1}/* большой палец к навершию; перехват только когда предплечье уже не довернуть *//* доворот едет за посохом; когда предплечье почти вдоль древка, угол теряет смысл и кулак ждёт, а не крутится. Перехват на ходу убран: кулак переворачивался за пять кадров */{const t=-atan2(hd.z*l.sg,hd.x*l.sg),r=t-l.ty;const e_=r-2*PI*Math.round(r/2/PI);if(l.nw_){l.ty+=e_;l.tv=0}else{const n=max(1,Math.ceil(l.dt_/.012)),h=l.dt_/n,g=sst(.12,.55,hypot(hd.x,hd.z));let y=0;for(let i=0;i<n;i++){l.tv+=((e_-y)*900*g-60*l.tv)*h;y+=l.tv*h}l.ty+=y}l.nw_=0}const y=Math.asin(clamp(hd.y*l.sg,-1,1));jq.setFromAxisAngle(AX,l.ty||0).multiply(hr_.setFromAxisAngle(AZ,clamp(y,-1.0,1.0)));H.q.slerp(jq,H.al)}else l.sg=0;
    return lim(H.q,1.05)};
  const pm=new THREE.Matrix4(),pX=new V3(),pY=new V3(),pZ=new V3(0,1,0);
  // рука целиком: сперва плечо и локоть, потом кисть, потом локоть ещё раз, чтобы хват остался ровно в точке
  /* Куда смотрит локоть. Одно направление на все позы («вбок, вниз, назад») совпадало с самой рукой, когда она шла в сторону, и плечо переворачивалось на пол-оборота за кадр. Теперь оно задано для руки, вытянутой вперёд, и поворачивается вместе с ней: внизу локоть назад, в сторону вниз, вверху вбок. Слепое место одно, за спиной сверху */const pF=new V3(),pE=new V3(),pq=new THREE.Quaternion(),polE=(l,T,o)=>{pF.set(l.s*.22,-.22,.95).normalize();pE.copy(T).sub(l.o).normalize();pq.setFromUnitVectors(pF,pE);o.set(l.s*.72,-.69,.05);return o.addScaledVector(pF,-pF.dot(o)).applyQuaternion(pq)};
  const reach=(l,T,pole,n)=>{for(let i=0;i<n;i++){pW.copy(GO).applyQuaternion(l.h.quaternion).applyQuaternion(l.f.quaternion).applyQuaternion(l.u.quaternion);pN.copy(T).sub(pW);ik(l,pN,pole)}};
  // рука на посохе разворачивает локоть так, чтобы предплечье шло поперёк древка: вдоль него кулак не сожмёшь
  const sC=new V3(),eD=new V3(),e1=new V3(),e2=new V3();
  const elbow=(l,T,pole,al,dt,cut)=>{let f=0;if(al>.3){sC.copy(sd).applyQuaternion(jq.multiplyQuaternions(hips.quaternion,chest.quaternion).invert());pW.copy(GO).applyQuaternion(l.h.quaternion).applyQuaternion(l.f.quaternion).applyQuaternion(l.u.quaternion);pN.copy(T).sub(pW);eD.copy(pN).sub(l.o);const r=clamp(eD.length(),l.mn,(l.a+l.b)*.998);eD.normalize();e1.copy(pole).addScaledVector(eD,-pole.dot(eD)).normalize();e2.crossVectors(eD,e1);const ca=clamp((l.a*l.a+r*r-l.b*l.b)/(2*l.a*r),-1,1),sa=Math.sqrt(1-ca*ca);let bc=9,b0=0,ci=[];
      const cost=a=>{pX.copy(eD).multiplyScalar(r-l.a*ca).addScaledVector(e1,-l.a*sa*cos(a)).addScaledVector(e2,-l.a*sa*sin(a)).multiplyScalar(1/l.b);const k=max(0,abs(pX.dot(sC))-.45);return k*k*4+a*a*.12+(a-(l.el||0))**2*.03};for(let i=-6;i<=6;i++){const c=ci[i+6]=cost(i*.17);if(c<bc){bc=c;b0=i}}f=b0*.17;if(abs(b0)<6){const l_=ci[b0+5],r_=ci[b0+7],q=l_+r_-2*bc;if(q>1e-9)f+=.17*clamp((l_-r_)/(2*q),-.5,.5)}/* между пробами, без ступенек */f*=al}
    if(cut){l.el=f;l.ev=0}else{const n=max(1,Math.ceil(dt/.012)),h=dt/n;l.el=l.el||0;l.ev=l.ev||0;for(let i=0;i<n;i++){l.ev+=((f-l.el)*144-24*l.ev)*h;l.el+=l.ev*h}}if(abs(l.el)>.002)pole.applyAxisAngle(eD.copy(T).sub(l.o).normalize(),l.el)};
  const round_=(l,T)=>{const r=hypot(T.x-l.o.x,T.y-l.o.y,T.z-l.o.z);if(r<.34){const q=(.34-r)*.62;T.x+=l.s*q*.55;T.z+=q}}/* сверху вниз рука идёт дугой перед плечом, а не сквозь него */;
  const armTo=(l,T,pole,H,k,dt,cut)=>{l.dt_=dt;if(cut)l.sg=0;const e=cut?1:1-Math.exp(-dt*(16+30*H.al));elbow(l,T,pole,H.al,dt,cut);reach(l,T,pole,3);want(l,H);{const a=l.h.quaternion.angleTo(H.q);l.h.quaternion.slerp(H.q,cut?1:min(e,a>1e-4?(16+16*H.al)*dt/a:1))}if(cut){reach(l,T,pole,3);l.h.quaternion.copy(want(l,H))}reach(l,T,pole,4);const v=uni.grip.value;v[k]+=(H.g-v[k])*e};
  const HL_={g:.2,al:0,n:new V3(),wz:0,wx:0,up:0,nw:0,N:new V3(),q:new THREE.Quaternion()},HR_={g:.2,al:0,n:new V3(),wz:0,wx:0,up:0,nw:0,N:new V3(),q:new THREE.Quaternion()};
  // взгляд и моргание
  let gx=0,gy=0,bk=2,sq_=0;const gaze=(dt,m,cut)=>{const C=typeof cam!=='undefined'&&cam&&cam.position;let x=0,y=-.05;if(C&&m!=='cine'&&m!=='duel'&&m!=='throw'){hd.copy(C);neck.worldToLocal(hd);hd.y-=.176;if(hd.z>0){x=clamp(atan2(hd.x,hd.z),-.42,.42);y=clamp(atan2(hd.y,hypot(hd.x,hd.z)),-.30,.22)}}const e=cut?1:1-Math.exp(-dt*9);gx+=(x-gx)*e;gy+=(y-gy)*e;if((bk-=dt)<-.16)bk=1.6+3.2*fr(uni.time.value*7.13);const sm=m==='cheer'||m==='wave'?.22:.05;sq_+=(sm-sq_)*e;const c=bk<0?sin(PI*clamp(-bk/.16,0,1)):0;
    for(const q of eyes){q.e.rotation.set(-gy,gx,0,'YXZ');q.l.rotation.set(max(sq_-gy*.35,c*.80),0,0)}};
  // двухзвенная кость: цель T и направление сгиба pole в пространстве родителя
  const d=new V3(),pp=new V3(),E=new V3(),X=new V3(),Y=new V3(),Z=new V3(),m4=new THREE.Matrix4(),T=new V3(),pole=new V3();
  const ik=(l,T,pole)=>{d.copy(T).sub(l.o);let r=d.length();const r0=r;d.divideScalar(r||1);/* у вытянутой и у сложенной руки угол подходит к пределу мягко, остаток добирает растяжка до 5%: раньше локоть и колено щёлкали */{const L=(l.a+l.b)*.9985,s=L*.06,q=.04,m=l.mn||abs(l.a-l.b)+.03;if(r>L-s)r=L-s*Math.exp(-(r-L+s)/s);else if(r<m+q)r=m+q*Math.exp(-(m+q-r)/q)}const k=1+.05*Math.tanh((r0/r-1)/.05);l.f.position.y=-l.a*k;if(l.h)l.h.position.y=-l.b*k;pp.copy(pole).addScaledVector(d,-pole.dot(d)).normalize();
    const ca=clamp((l.a*l.a+r*r-l.b*l.b)/(2*l.a*r),-1,1),al=Math.acos(ca),be=PI-Math.acos(clamp((l.a*l.a+l.b*l.b-r*r)/(2*l.a*l.b),-1,1));
    E.copy(d).multiplyScalar(cos(al)).addScaledVector(pp,sin(al));X.crossVectors(d,pp).multiplyScalar(l.k);Y.copy(E).negate();Z.crossVectors(X,Y);m4.makeBasis(X,Y,Z);l.u.quaternion.setFromRotationMatrix(m4);l.f.rotation.x=-be*l.k};
  const P=new Float32Array(N_),Q=new Float32Array(N_),O=new Float32Array(N_),O0=new Float32Array(N_),Qv=new Float32Array(N_)/* с какой скоростью шла прежняя поза */;const sq1=new THREE.Quaternion();let yp_=NaN,first=1,mode='',bl=1,own=0,sd0=0,fT=[0,0],pv=null,ry0=0,sy=0;
  const spr=()=>({x:0,v:0}),step=(s,t,k,c,dt)=>{s.v+=((t-s.x)*k-s.v*c)*dt;s.x+=s.v*dt;return s.x},sp=[spr(),spr(),spr(),spr(),spr(),spr()],hv=new V3(),hw=new V3(),ql=new THREE.Quaternion(),sd=new V3(),up=new V3(0,1,0),inv=new THREE.Matrix4(),fx=new THREE.Matrix4();
  const u=R.userData;u.uni=uni;u.tip=tip;u.stomp=false;u.kind='moroz';u.lh=o=>AL.h.localToWorld(o.copy(GO));/* левая варежка в мире */u.palm=o=>AL.h.localToWorld(o.set(0,-.128,.034));/* середина левой ладони */
  u.update=(dt,st)=>{if(st&&st.hold)return;/* позу этого кадра поставят позже (clash.js) */dt=clamp(dt||0,0,.1);const m=st&&st.mode||'dance';own+=dt*124/60;const b=st&&st.beat!==undefined?st.beat:own,hop=!first&&m===mode&&!EXT[m]&&abs(b-own)>.6;/* счёт перескочил (сменилась песня, пропустили сцену): это тоже переход, а не рывок */if(st&&st.beat!==undefined)own=b;uni.time.value+=dt;
    if(m!==mode||hop){if(!first){Q.set(O);bl=0;for(let i=0;i<N_;i++){const v=sd0>0?(O[i]-O0[i])/sd0:0;Qv[i]=i===FREE||i===HOLD?0:i===RY?clamp((O[i]-O0[i]-2*PI*Math.round((O[i]-O0[i])/2/PI))/(sd0||1),-6,6):clamp(v,-5,5)}yp_=NaN}mode=m}if(st&&st.cut)bl=1;
    (EXT[m]||(m==='gate'?gate:m==='wave'?wave:m==='cheer'?cheer:dance))(P,b,st);if(st&&st.over)st.over(P);
    O0.set(O);sd0=dt;if(bl<1){bl=min(1,bl+dt/(st&&st.bl||.55));const w=sst(0,1,bl),q_=Math.exp(-dt*9);/* прежнее движение не замирает, а гаснет */for(let i=0;i<N_;i++){Q[i]+=Qv[i]*dt;Qv[i]*=q_}if(yp_!==yp_){yp_=P[RY];Q[RY]+=2*PI*Math.round((yp_-Q[RY])/2/PI)}else yp_=P[RY]+2*PI*Math.round((yp_-P[RY])/2/PI);P[RY]=yp_;mixP(O,Q,P,w)}else O.set(P);
    // таз, грудь, голова
    root.rotation.y=O[RY];hips.position.set(O[PX],HIP+O[PX+1],O[PX+2]);hips.rotation.set(O[PR_],O[PR_+1],O[PR_+2]);chest.rotation.set(O[CH],O[CH+1],O[CH+2]);neck.rotation.set(O[HD],O[HD+1],O[HD+2]);
    hips.updateMatrix();chest.updateMatrix();
    // ноги: ступня стоит там, где сказано, колено гнётся вперёд и чуть наружу
    let hit=false;for(const[l,i,j]of[[LL,FL,0],[LR,FR,1]]){l.o.set(l.s*.105,-.02,0).applyMatrix4(hips.matrix);const pt=O[i+3],yw=O[i+4];
      T.set(O[i],O[i+1]+ANK+max(0,pt)*.05+max(0,-pt)*.03,O[i+2]);d.copy(T).sub(l.o);const mx=(TH+SH)*1.045;if(d.length()>mx){d.setLength(mx);T.copy(l.o).add(d)}
      pole.set(sin(yw)*.9,0,cos(yw)).applyAxisAngle(up,O[PR_+1]*.5);ik(l,T,pole);l.t.position.copy(T);l.t.rotation.set(pt,yw,0);
      // топот: ступня была высоко и коснулась земли
      const y=O[i+1];fT[j]=max(fT[j],y);if(y<.02){if(fT[j]>.17&&dt>0)hit=true;fT[j]=0}
      // углы для подола в пространстве таза
      ql.copy(hips.quaternion).invert();E.set(0,-1,0).applyQuaternion(l.u.quaternion).applyQuaternion(ql);const g=j?uni.lgR.value:uni.lgL.value;const a1=atan2(E.z,max(.05,-E.y));const sx=E.x;
      E.set(0,-1,0).applyQuaternion(l.f.quaternion).applyQuaternion(l.u.quaternion).applyQuaternion(ql);const a2=atan2(E.z,max(.05,-E.y));g.set(a1,a2,clamp(sx,-.8,.8)*.9,0)}
    u.stomp=hit;uni.pelY.value=hips.position.y;
    // посох: в руке или воткнут; рука может держать воткнутый
    const X_=st&&st.fix;inv.multiplyMatrices(hips.matrix,chest.matrix);if(X_){/* руки и посох по точкам в мире */R.updateWorldMatrix(true,false);root.updateMatrix();fx.multiplyMatrices(R.matrixWorld,root.matrix).multiply(inv).invert()}const fre=O[FREE],hold=O[HOLD];sd.set(O[SD],O[SD+1],O[SD+2]).normalize();hw.set(O[SG],O[SG+1],O[SG+2]);if(X_){R.getWorldQuaternion(ql).invert();hv.copy(X_.S).applyQuaternion(ql);sd.lerp(hv,X_.w).normalize()}
    const cut_=!!first||!!(st&&st.cut&&!st.soft),on_=X_?X_.w:0;if(!X_&&!cut_&&dt>0){/* посох поворачивается, а не перескакивает через себя */hd.set(0,1,0).applyQuaternion(staff.quaternion);const a=hd.angleTo(sd),m_=dt*15.7;if(a>m_){sq1.setFromUnitVectors(hd,sd);sd.copy(hd).applyQuaternion(hq.identity().slerp(sq1,m_/a))}}const hd_=st&&st.hdt!==undefined?st.hdt:dt;/* в схватке время тянется, кисти живут по настоящему */
    HL_.g=lerp(O[GL],X_&&X_.lg!==undefined?X_.lg:X_&&X_.open?.06:on_,on_);HL_.al=X_?on_*(X_.al!==undefined?X_.al:1)*(1-(X_.open||0)):0;HL_.wz=O[GL+1];HL_.wx=O[GL+2];HL_.n.set(O[PN],O[PN+1],O[PN+2]);HL_.up=X_&&X_.open?on_*X_.open:0;HL_.pal=X_&&X_.pal;HL_.nw=X_&&X_.pw?X_.pw*(1-(X_.open||0)):0;if(HL_.nw)HL_.N.copy(X_.N);if(X_&&X_.n)HL_.n.lerp(X_.n,on_);if(X_&&X_.wx!==undefined)HL_.wx=lerp(HL_.wx,X_.wx,on_);
    const rg=max(1-fre,hold,on_);HR_.g=lerp(O[GR],1,rg);HR_.al=rg;HR_.wz=O[GR+1];HR_.wx=O[GR+2];HR_.n.set(-O[PN],O[PN+1],O[PN+2]);
    T.set(O[HL],O[HL+1],O[HL+2]);if(X_)T.lerp(hv.copy(X_.L).applyMatrix4(fx),X_.w);set(O,HL,T.x,T.y,T.z);/* где рука на самом деле: отсюда начнётся следующий переход */if(!X_)round_(AL,T);polE(AL,T,pole);if(X_&&X_.pole)pole.lerp(X_.pole,on_);armTo(AL,T,pole,HL_,'x',hd_,cut_);T.set(O[HR],O[HR+1],O[HR+2]);
    if(hold>0){hv.copy(hw).applyMatrix4(m4.copy(inv).invert());T.lerp(hv,hold)}if(X_)T.lerp(hv.copy(X_.R).applyMatrix4(fx),X_.w);if(!(hold>0))set(O,HR,T.x,T.y,T.z);if(X_)set(O,SD,sd.x,sd.y,sd.z);if(!X_&&!(hold>0))round_(AR,T);polE(AR,T,pole);armTo(AR,T,pole,HR_,'y',hd_,cut_);
    // где на самом деле оказалась варежка
    grip_(AR,hv).applyMatrix4(inv);
    staff.position.copy(hv).lerp(hw,fre);const bt=staff.position.y-.98*sd.y;if(!X_&&bt<0&&sd.y>.3)staff.position.addScaledVector(sd,-bt/sd.y);if(cut_||dt===0)staff.quaternion.setFromUnitVectors(up,sd);else{hd.set(0,1,0).applyQuaternion(staff.quaternion);staff.quaternion.premultiply(sq1.setFromUnitVectors(hd,sd)).normalize();if(sd.y>.2)staff.quaternion.slerp(sq1.setFromUnitVectors(up,sd),1-Math.exp(-hd_*2.5*sd.y))}
    // инерция бороды и подола
    hv.set(0,.52,.1).applyMatrix4(inv);const h0=hips.position;if(!pv||dt===0){if(!pv)pv=[hv.x,hv.y,hv.z,h0.x,h0.y,h0.z];if(first)for(const s of sp)s.x=s.v=0}
    if(dt>0){const k=1/dt,vx=(hv.x-pv[0])*k,vy=(hv.y-pv[1])*k,vz=(hv.z-pv[2])*k,hx=(h0.x-pv[3])*k,hy=(h0.y-pv[4])*k,hz=(h0.z-pv[5])*k;let w=O[RY]-ry0;w-=2*PI*Math.round(w/2/PI);w*=k;pv=[hv.x,hv.y,hv.z,h0.x,h0.y,h0.z];
      const n=Math.ceil(dt/.012),e=dt/n;for(let i=0;i<n;i++){step(sp[0],clamp(-vx*.62-w*.05,-.7,.7),130,9,e);step(sp[1],clamp(-vz*.8+abs(w)*.03+max(0,-vy)*.45,-.15,.9),130,9,e);step(sp[2],clamp(-hx*.26,-.28,.28),90,8,e);step(sp[3],clamp(-hz*.3,-.28,.28),90,8,e);step(sp[4],clamp(abs(w)*.075+max(0,-hy)*.22,0,.75),70,10,e);step(sp[5],clamp(-w*.10,-.6,.6),70,9,e)}}
    ry0=O[RY];const hg=st&&st.fix&&st.fix.hang?max(0,O[PR_]+O[CH]+O[HD]-.45)*st.fix.hang:0;/* глубокий поклон: борода свисает, а не ложится доской на грудь */beard.rotation.set(-hg-(O[HD]<0?max(O[HD],-.12)*.95+min(0,O[HD]+.12)*.45/* запрокинул голову: борода идёт за подбородком, а не встаёт на лицо */:O[HD]*.75)-O[CH]*(O[CH]<0?.10:.35),-O[HD+1]*.75,-O[HD+2]*.8-O[CH+2]*.4);{const hb=clamp(-O[HD]-min(0,O[CH])*.5-.08,0,.7);/* голова запрокинута: кончик бороды тянет вниз, к груди, а удар не задирает её на лицо */uni.bd.value.set(sp[0].x,min(max(-.12,sp[1].x)-hb*1.1,.9-.75*sst(.02,.22,hb)))};uni.sw.value.set(sp[2].x,sp[3].x,sp[4].x,sp[5].x);
    gaze(dt,m,cut_);
    first=0;R.updateWorldMatrix(true,true);joints();const e=R.matrixWorld.elements,sc=hypot(e[4],e[5],e[6])||1;uni.baseY.value=e[13];uni.iS.value=1/(1.9*sc);uni.fw.value.set(e[8],e[9],e[10]).normalize();uni.tipW.value.setFromMatrixPosition(tip.matrixWorld)};
  u.update(0,{mode:'dance',beat:0});return R}
window.MOROZ={STRIDE,make,tex:TX_,get ms(){return ms}};
})();
