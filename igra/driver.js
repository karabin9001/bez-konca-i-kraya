// Водитель: кудрявый парень в круглых очках, рыжий пуховик, наушники на шее. Сидит слева, руки на руле, тело качает на кочках и в поворотах. window.DRIVER
// Вид из Blender: scan/geroi.js, см. НОВЫЙ ВИД ниже; самая первая грубая лепка (build) осталась запасной.
// DRIVER.make() → THREE.Group в осях машины; DRIVER.step(dt) зовёт syncCar. Лепка из sculpt.js, материал тот же, что у Снегурочки: свет считает шейдер.
window.DRIVER=(()=>{'use strict';
const PI=Math.PI,{sin,cos,abs,min,max}=Math,D={e:0};
const P0=[.395,.235,-.105],NK=.445,SX=.168,SY=.385,UA=.24,FA=.255; // таз в машине, длины костей
const WC=new V3(.411,.4692,.3024),WX_=new V3(-1,0,0),WY=new V3(0,.8192,.5736),WR_=.196; // руль: центр, право, верх, радиус обода
let GEO=null,A=null;
function build(){if(GEO)return GEO;const{mt,shape,mesh,join,dress}=SCULPT,wob=(x,y,z)=>(sin(x+1.7*sin(y*.8+z*.6))+sin(y*1.13+1.5*sin(z*.9+x*.5)+2.1)+sin(z*1.21+1.6*sin(x*.7-y*.6)+4.2))/3,mul=(o,k)=>{o[0]*=k;o[1]*=k;o[2]*=k},set=(o,c,t=1)=>{for(let i=0;i<3;i++)o[i]+=(c[i]-o[i])*t};
  const COAT=mt('#8a5a34',.85,0,0,(x,y,z,o)=>mul(o,1+.13*wob(x*21,y*17,z*19))),FUR=mt('#d8c7a6',.95,.014,0),HATF=mt('#8c7a68',.95,.015,0,(x,y,z,o)=>mul(o,1+.16*wob(x*50,y*50,z*50))),HAT=mt('#4d3a2c',.7),NAVY=mt('#1d3a6e').c;
  const TEL=mt('#e6e9ec',.9,0,0,(x,y,z,o)=>set(o,NAVY,sst(-.25,.25,sin(y*2*PI/.034)))),RED=mt('#d0523c').c,SH=mt('#7d6455').c;
  const SKIN=mt('#d79c7c',.5,0,0,(x,y,z,o)=>{set(o,RED,.62*sst(.030,.006,Math.hypot(x,(y-.096)*1.1,z-.100))+.34*sst(.030,.008,Math.hypot(abs(x)-.043,y-.088)));set(o,SH,.45*sst(.078,.045,y)*sst(.0,.03,z))});
  const HAIR=mt('#5e4632',.6,-.002,0,(x,y,z,o)=>mul(o,1+.3*sin(x*260+y*90))),GLV=mt('#d0a03c',.95,0,0,(x,y,z,o)=>mul(o,1+.22*sin(y*420)+.10*sin(x*300+z*300))),TR=mt('#39465e',.9),VAL=mt('#6f7175',.95),K=mt('#2a211b',.7);
  const lump=k=>(x,y,z)=>.0035*wob(x*k,y*k,z*k),G={};
  // корпус от таза: тулуп нараспашку, под ним тельняшка
  {const s=shape();s.disp=(x,y,z)=>.0050*wob(x*23,y*29,z*23)*sst(.10,.05,z)*sst(.01,.05,abs(x)+max(0,.02-y));s.ell([0,0,0],[.158,.115,.130],COAT,0).ell([0,.14,.012],[.170,.155,.136],COAT,.06).ell([0,.295,0],[.178,.135,.122],COAT,.07).cap([-.142,.385,-.012],[.142,.385,-.012],.062,.062,COAT,.05).ell([0,.215,.058],[.078,.190,.096],TEL,.004).cap([0,.40,0],[0,.455,.004],.054,.050,SKIN,.01);
    const f=shape();f.disp=lump(60);f.ring([0,.425,-.012],.074,.068,.030,FUR,0,[.30,0,0]).two('cap',[.068,.400,.060],[.072,.25,.128],.024,.022,FUR,.02).two('cap',[.072,.25,.128],[.052,.03,.132],.022,.022,FUR,.02).cap([-.15,-.055,.03],[.15,-.055,.03],.03,.03,FUR,.02);
    const c=v=>abs(v)<.10?.0095:.021;G.torso=join([mesh(s,[-.26,-.13,-.16,.26,.47,.18],[c,.0092,z=>z>.03?.0095:.021],{ao:.04}),mesh(f,[-.19,-.10,-.12,.19,.48,.18],.0165,{ao:.03,shells:3})])}
  // голова от основания шеи
  {const s=shape();s.ell([0,.118,0],[.073,.090,.087],SKIN,0).ell([0,.062,.020],[.060,.056,.064],SKIN,.03).ell([0,.034,.058],[.026,.018,.020],SKIN,.02).two('ell',[.040,.087,.062],[.023,.020,.021],SKIN,.02).cap([-.034,.144,.074],[.034,.144,.074],.0125,.0125,SKIN,.02).two('ell',[.031,.122,.090],[.017,.012,.013],null,.010).cut().cap([0,.130,.086],[0,.097,.106],.0095,.0170,SKIN,.012).cap([0,-.03,-.008],[0,.05,-.004],.052,.050,SKIN,.03)
     .cap([-.016,.049,.080],[.016,.049,.080],.0075,.0075,mt('#7a2a22',.5),.003).two('cap',[.004,.073,.096],[.030,.066,.088],.0135,.0125,HAIR,.006).two('cap',[.030,.066,.088],[.055,.052,.062],.0125,.0045,HAIR,.006).two('cap',[.012,.146,.090],[.050,.150,.070],.0080,.0058,HAIR,.003).ell([0,.09,-.045],[.076,.066,.056],HAIR,.01);
    const h=shape();h.ell([0,.206,-.008],[.094,.066,.104],HAT,0).cap([-.03,.262,-.01],[.03,.262,-.01],.012,.012,HAT,.03);const f=shape();f.disp=lump(60);f.ring([0,.166,-.010],.084,.092,.0285,HATF,0,[-.08,0,0]).ell([0,.198,.078],[.070,.040,.024],HATF,.012,[-.22,0,0]).two('ell',[.050,.194,.066],[.030,.036,.024],HATF,.02);
    const e=(x,y,z,o)=>{};const eye=()=>dress(new THREE.SphereGeometry(.0150,18,14),mt('#e9ebea',.12,0,0,(x,y,z,o)=>{const r=Math.hypot(x,y);if(z>0&&r<.0078)set(o,mt('#3d6b8a').c);if(z>0&&r<.0042)set(o,[.004,.004,.006])}));
    G.head=join([mesh(s,[-.10,-.07,-.12,.10,.20,.13],[x=>abs(x)<.06?.0066:.012,y=>y>.03&&y<.165?.0062:.013,z=>z>.05?.0062:.018],{ao:.014}),mesh(h,[-.11,.13,-.13,.11,.29,.12],.017,{ao:0}),mesh(f,[-.13,.11,-.14,.13,.26,.13],.0155,{ao:.025,shells:3}),[eye(),.030,.1215,.0725,0,.10,0],[eye(),-.030,.1215,.0725,0,-.10,0]])}
  // ухо шапки: висит от петли вниз, завязка болтается
  {const s=shape();s.disp=lump(55);s.ell([0,-.050,0],[.020,.066,.050],HATF,0).cap([0,-.10,0],[.002,-.175,.004],.0055,.0045,K,.004).ell([.002,-.180,.004],[.009,.010,.009],K,.002);G.flap=mesh(s,[-.03,-.2,-.06,.03,.03,.06],.0125,{ao:.02,shells:2})}
  {const s=shape();s.disp=lump(34);s.ell([0,-.008,0],[.072,.076,.074],COAT,0).cap([0,-.03,0],[0,-UA,0],.064,.056,COAT,.03);G.up=mesh(s,[-.09,-.31,-.09,.09,.09,.09],.0205,{ao:.02});
    const f=shape();f.disp=(x,y,z)=>y>-.16?.0035*wob(x*34,y*50,z*34):.0010*wob(x*70,y*70,z*70);f.cap([0,0,0],[0,-.160,0],.056,.054,COAT,0).cap([0,-.18,0],[0,-.225,0],.034,.033,GLV,0).ell([0,-.248,.002],[.033,.040,.042],GLV,.018);for(const z of[-.030,-.010,.011,.031])f.cap([.010,-.278,z],[-.022,-.288,z],.0125,.0122,GLV,.004).cap([-.022,-.288,z],[-.036,-.262,z],.0122,.0110,GLV,.004);f.cap([.004,-.236,.040],[-.030,-.262,.052],.0140,.0125,GLV,.010);
    const c=shape();c.disp=lump(60);c.ring([0,-.170,0],.047,.047,.030,FUR,0);G.fore=join([mesh(f,[-.07,-.31,-.075,.07,.07,.08],[.0135,y=>y<-.19?.0092:.021,.0105],{ao:.018}),mesh(c,[-.09,-.21,-.09,.09,-.13,.09],.0140,{ao:.025,shells:3})])}
  {const s=shape();s.disp=lump(30);s.two('cap',[.085,-.01,.02],[.165,.045,.36],.082,.066,TR,0).two('cap',[.165,.045,.36],[.115,-.23,.60],.064,.052,TR,.02).two('cap',[.120,-.21,.58],[.115,-.29,.64],.062,.058,VAL,.01).two('ell',[.115,-.30,.70],[.050,.044,.085],VAL,.03);G.legs=mesh(s,[-.25,-.37,-.10,.25,.14,.81],.026,{ao:.04})}
  for(const k in G)G[k].computeBoundingSphere();return GEO=G}

function make(){const G=NW?null:build(),R=new THREE.Group(),c3=(r,g,b)=>({value:new THREE.Color(r,g,b)});R.name='driver';R.position.set(...P0);
  const uni={haze:c3(.42,.48,.5),hz:{value:0},key:{value:new V3(.5,.6,.6)},kc:c3(1,1,.9),amb:c3(.34,.39,.45),glow:{value:0},cab:{value:0},time:U.t,baseY:{value:0},iS:{value:1/1.25},fw:{value:new V3(0,0,1)}},m=NW?null:SNEG.mat(uni);
  const part=(g,p,mir)=>{const o=NW?new THREE.Object3D():new THREE.Mesh(g,m);if(mir)o.scale.x=-1;o.frustumCulled=false;p.add(o);return o},node=(p,x=0,y=0,z=0,o='YXZ')=>{const n=new THREE.Object3D();n.position.set(x,y,z);n.rotation.order=o;p.add(n);return n};
  const tor=node(R),neck=node(tor,0,NK,0),legs=part(G&&G.legs,R),body=part(G&&G.torso,tor),head=part(G&&G.head,neck),fl=[1,-1].map(s=>{const n=node(neck,s*.092,.166,-.012,'ZXY');part(G&&G.flap,n,s<0);return n});
  const arm=s=>{const u=node(tor,s*SX,SY,-.012),f=node(u,0,-UA);part(G&&G.up,u,s<0);part(G&&G.fore,f,s<0);return{s,u,f,o:u.position}};return{R,uni,m,tor,neck,body,head,legs,fl,arms:[arm(1),arm(-1)],
    g:[0,0],hd:[2.85,.32],rg:[9,9],r0:[0,0],lift:[0,0],s:{roll:sp(),pit:sp(),y:sp(),hy:sp(),hp:sp(),hr:sp(),f0:sp(),f1:sp(),e:sp(),tw:sp()},v:new V3(),t:0,hit:0,back:0,bt:3,pk:5,gl:4,gd:0,slide:0,beat:0}}
const sp=()=>({x:0,v:0}),spr=(s,t,k,c,dt)=>{const n=Math.ceil(dt/.008);for(let i=0;i<n;i++){s.v+=((t-s.x)*k-s.v*c)*dt/n;s.x+=s.v*dt/n}return s.x};
// двухзвенная рука: цель T и сторона локтя в осях корпуса
const d=new V3(),pp=new V3(),E=new V3(),X=new V3(),Y=new V3(),Z=new V3(),m4=new THREE.Matrix4(),mi=new THREE.Matrix4(),T=new V3(),W=new V3(),pole=new V3(),a1=new V3(),q1=new THREE.Quaternion();
function ik(l,T,pole){d.copy(T).sub(l.o);let r=d.length();d.divideScalar(r||1);r=clamp(r,.08,(UA+FA)*.998);pp.copy(pole).addScaledVector(d,-pole.dot(d)).normalize();const ca=clamp((UA*UA+r*r-FA*FA)/(2*UA*r),-1,1),al=Math.acos(ca),be=PI-Math.acos(clamp((UA*UA+FA*FA-r*r)/(2*UA*FA),-1,1));
  E.copy(d).multiplyScalar(cos(al)).addScaledVector(pp,sin(al));X.crossVectors(d,pp);Y.copy(E).negate();Z.crossVectors(X,Y);l.u.quaternion.setFromRotationMatrix(m4.makeBasis(X,Y,Z));l.f.rotation.x=-be}
const rim=(a,o,k=0)=>o.copy(WC).addScaledVector(WX_,cos(a)*(WR_-k*.03)).addScaledVector(WY,sin(a)*(WR_-k*.03)).addScaledVector(SWA,.012+k*.07);

// ================= НОВЫЙ ВИД: модель из Blender (scan/geroi.js, исходники в w14/vod48/blend). Кости и движения прежние, поверх них одна сетка с суставами.
// Не загрузился файл или в адресе ?people=old — работает прежняя сборка выше.
const NW=(()=>{const G_=window.GEROI_GEO;if(!G_||/[?&]people=old/.test(location.search))return null;
  const bin=(s,T)=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new T(a.buffer)};
  const TX={},N={ok:0,hand:[0,0],ey:[0,0],lid:0,m:[0,0,0,0,0,0]};for(const k of['d','n','o']){const t=TX[k]=new THREE.Texture();t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=k==='o'?1:4;const im=new Image();im.onload=()=>{t.image=im;t.needsUpdate=true;N.ok++};im.src=G_.tex[k]}
  const HJ=[0,.150,-.012],HP=[.078,.413,.056],EY=[.0325,.1365,.0500],K1=[.027,-.028,0],K2=.0475,NJ=20; // кудри, наушник, глаз: те же числа, что в blend/parts.py
  // правая рука, наушник, глаз и веко — отражение левых: сустав+1; у таза и головы отражение остаётся в своём суставе
  let geo=null;function build(){if(geo)return geo;const n=G_.n,p=bin(G_.p,Int16Array),m=bin(G_.m,Int8Array),u=bin(G_.u,Uint16Array),j=bin(G_.j,Uint8Array),a=bin(G_.a,Int8Array),I=bin(G_.i,Uint16Array),r=new Int32Array(n).fill(-1);let c=n;for(let i=0;i<n;i++)if(j[i*4+3])r[i]=c++;
    const P=new Float32Array(c*3),Q=new Int8Array(c*4),V=new Uint16Array(c*2),J=new Uint8Array(c*4),M=[0,1,2,3].map(()=>new Int8Array(c*4));
    for(let i=0;i<n;i++)for(let k=0;k<2;k++){const q=k?r[i]:i;if(q<0)continue;const s=k?-1:1,X=j[i*4+2]===5||j[i*4+2]===10;/* пряди и блик мимики не знают, в их числах тень, оттенок и место на дужке */for(let e=0;e<3;e++){const f=e?1:s;P[q*3+e]=f*p[i*3+e]/16000;Q[q*4+e]=f*m[i*3+e];for(let h=0;h<4;h++)M[h][q*4+e]=X?0:f*a[i*12+h*3+e]}if(X){M[0][q*4+3]=a[i*12];M[1][q*4+3]=a[i*12+3]}V[q*2]=u[i*2];V[q*2+1]=u[i*2+1];J[q*4]=j[i*4]+(j[i*4]>1?k:0);J[q*4+1]=j[i*4+1];J[q*4+2]=j[i*4+2]}
    const ix=[],add=(a,b)=>{for(let i=a;i<b;i++)ix.push(I[i]);for(let i=a;i<b;i+=3)if(r[I[i]]>=0)ix.push(r[I[i]],r[I[i+2]],r[I[i+1]])};add(0,G_.na);const na=ix.length;add(G_.na,I.length);
    const g=new THREE.BufferGeometry(),A=(k,a,z,f)=>g.setAttribute(k,new THREE.BufferAttribute(a,z,f));A('position',P,3);A('normal',Q,4,true);A('uv',V,2,true);A('aJ',J,4,false);M.forEach((a,i)=>A('aM'+i,a,4,true));g.setIndex(ix);g.userData.na=na;return geo=g}
  // точка лежит в осях сустава, поворот плавно идёт от одной кости к другой: локти и пальцы не сплющиваются
  const VS_=`attribute vec4 aJ,aM0,aM1,aM2,aM3;varying vec3 vN,vW;varying vec2 vU;varying float vC,vA;uniform vec4 oR;uniform vec2 fd;uniform vec4 qA[${NJ}],qB[${NJ}],fc;uniform vec3 pJ[${NJ}];
vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void main(){int j=int(aJ.x+.5);float w=aJ.y/255.;vU=uv;float lo=step(31.5,aJ.z);vC=aJ.z-32.*lo+(aJ.z<.5&&j>5&&j<12?.3:0.)+(aJ.z>4.5&&aJ.z<5.5?.36*aM1.w:0.)/* у пряди свой оттенок */;vA=aM0.w;vec2 fe=mix(fc.zw,fd,lo);/* ниже скул каналы лба работают на губы */vec3 p=position+(aM0.xyz*fc.x+aM1.xyz*fc.y+aM2.xyz*fe.x+aM3.xyz*fe.y)*${(127/6000).toFixed(6)};if(aJ.z>6.5&&aJ.z<7.5)p.y+=.0058*(1.-smoothstep(-.42,-.20,fc.x));/* губы почти сомкнуты: зубы спрятаны за верхней */
 vec4 a=qA[j],b=qB[j];if(dot(a,b)<0.)b=-b;vec4 q=normalize(mix(a,b,w));p=qr(q,p)+pJ[j];if(j==0||oR.w<.3&&(j==2||j==4)){float e=max(p.x+oR.x-.63,0.);p.x-=(e-.06*(1.-exp(-e/.06)))*(1.-smoothstep(.600,.668,p.y+oR.y));}
 if(j==1||j==12||j==13){float k=j==1?.012:.019,s=1.-smoothstep(.12,.30,oR.w),x=p.x+oR.x,o=mix(.80,.645,smoothstep(.50,.80,oR.w)),e=max(p.y+oR.y-mix(.968,.918,smoothstep(.545,.592,x)),0.);p.y-=(e-k*(1.-exp(-e/k)))*(1.-smoothstep(o,o+.035,x));if(j>1)k=.034+.012*fract(aJ.y*.137);e=max(p.x+oR.x-(j==1?.578:.555),0.);p.x-=s*(e-k*(1.-exp(-e/k)));} // на кочках кудри приминаются о потолок, в крутом повороте о стойку, а не лезут сквозь них; высовывается в окно — макушка проходит под кромкой крыши (низ её .918, снаружи она кончается на .645) и распрямляется уже за ней
 // слои не слипаются: всё, что ниже окна, поджимается внутрь двери: низ пуховика и локоть на крутом повороте
 vN=mat3(modelMatrix)*qr(q,normal);vec4 W=modelMatrix*vec4(p,1.);vW=W.xyz;gl_Position=projectionMatrix*viewMatrix*W;}`;
  // свет тот же, что у прежнего материала (SNEG.mat): солнце, небо, отсвет дороги, луна, плафон, дымка
  const FS_=`varying vec3 vN,vW;varying vec2 vU;varying float vC,vA;uniform vec2 ht;uniform sampler2D tD,tN,tO;uniform float hz,glow,cab,time,baseY,iS;uniform vec3 haze,key,kc,amb,fw;
void main(){
 float cl=floor(vC+.5);vec3 N=normalize(vN),V=normalize(cameraPosition-vW);float front=gl_FrontFacing||dot(N,V)>.15?1.:0.;if(front<.5)N=-N;/* вывернутые крошки на складках не считаем изнанкой */float hh=clamp((vW.y-baseY)*iS,0.,1.3);
 vec3 c=texture2D(tD,vU).rgb,o_=texture2D(tO,vU).rgb;c*=c*(c*.3053+.6822)+.0125;
 vec3 m=texture2D(tN,vU).xyz;float mk=1.-m.z;/* полость рта; у прядей, бровей и зубов вырез между волосками */m.xy=m.xy*2.-1.;m.z=sqrt(max(0.,1.-dot(m.xy,m.xy)));vec3 p0=dFdx(vW),p1=dFdy(vW);vec2 u0=dFdx(vU),u1=dFdy(vU);vec3 a=cross(p1,N),b=cross(N,p0),T=a*u0.x+b*u1.x,B=a*u0.y+b*u1.y;float d=max(dot(T,T),dot(B,B));if(front>.5&&d>0.)N=normalize((T*m.x+B*m.y)*inversesqrt(d)+N*m.z);
  if((cl==5.||cl==2.||cl==7.)&&mk>.5)discard;
  // стёкол нет, есть узкая дужка света у верхнего края: видна, когда смотришь почти навстречу, и сжимается к середине
  if(cl>9.5){float g=dot(normalize(vN),normalize(V+vec3(0.,.30,0.)-.34*normalize(cross(vec3(0.,1.,0.),V))));if(vA>smoothstep(.80,.93,g))discard;gl_FragColor=vec4(vec3(.86,.91,.96)*(kc*.30+amb*.42+glow*vec3(.52,.50,.50)+cab*vec3(.34,.30,.26)),1.);return;}
 float ao=o_.x,ro=clamp(o_.y,.05,1.),fur=cl==1.?1.:cl==2.?.55:cl==5.?.45:cl==4.?.30:0.,skin=cl==0.?1.:0.,eye=cl==6.?1.:0.;
 // кожа одного вида со Снегурочкой: мягкое затенение и тот же свет; на кистях затенение оставляем, чтобы читались складки пальцев
 if(skin>.5)c*=vC<.15?vec3(.95,.92,.90):vec3(.92,.89,.88);if(skin>.5)ao=mix(ao,1.,vC>.15?.12:.38);else ao=mix(ao,1.,.20*fur);if(cl==5.){ao*=1.-.68*vA;{float g=min(max(glow,cab),1.);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,mix(1.,.76,g))*mix(vec3(1.08,1.05,1.02),vec3(.97,1.,1.03),g)*(1.+.42*(vC-5.));}/* русые, а не рыжие даже под тёплыми фарами */}if(cl==2.){float g=min(max(glow,cab),1.);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,mix(1.,.84,g));}if(cl==5.){float y=dot(vU,ht),q=dot(vU,vec2(-ht.y,ht.x))*2600.+1.3*sin(y*95.),t=1.-smoothstep(.7,2.2,fwidth(q));c*=1.+t*(.055*sin(q)+.045*sin(q*2.37+2.*sin(y*60.)));}
 vec3 L=normalize(key);float nl=dot(N,L),nv=max(dot(N,V),0.),w=.30+.35*fur+.30*skin;vec3 df=vec3(mix(max(nl,0.),pow(nl*.5+.5,2.),w));if(skin>.5)df=mix(vec3(max(nl,0.)),pow(vec3(nl*.5+.5),vec3(1.35,2.1,2.5)),.62);
 vec3 I=kc*df*mix(1.,ao,.5)+amb*(.80+.36*N.y)*ao;
 if(eye>.5)I=mix(I,vec3(dot(I,vec3(.42,.46,.12)))*vec3(1.03,1.,.96),.8*(1.-min(max(glow,cab),1.)));/* белок в тени не голубеет от неба */
 vec3 gd=normalize(fw*.85-vec3(0.,.42,0.));if(skin>.5)gd=normalize(fw*.80+.36*cross(fw,vec3(0.,1.,0.))-vec3(0.,.02,0.));/* чуть сбоку: виден нос и скулы, а не ровный блин */float gn=dot(N,gd);I+=glow*mix(1.,.76,skin)*mix(vec3(1.,.60,.32),vec3(1.,.70,.56),cl==5.?.8:skin)*(.95*pow(gn*.5+.5,2.+.8*skin)+.45*max(gn,0.))*mix(1.05,.66,smoothstep(.05,1.,hh))*mix(1.,ao,.75);
 vec3 bd=normalize(vec3(0.,.8,0.)-fw*.75);float bl=dot(N,bd);I+=glow*vec3(.40,.60,1.)*.42*pow(max(bl*.5+.5,0.),2.)*mix(1.,ao,.6);
 if(cab>0.)I+=cab*mix(vec3(1.,.64,.33),vec3(.78,.54,.38),skin)*(.30+.70*pow(clamp(dot(N,normalize(vec3(0.,1.,0.)+fw*.30))*.5+.5,0.,1.),1.6)+1.*max(0.,-dot(N,fw))+.55*pow(max(0.,dot(N,normalize(fw-vec3(0.,.35,0.)))),1.5))*mix(1.,ao,.75);/* и отсвет приборов спереди снизу: лицо читается через стекло */
 float fr=pow(1.-nv,3.)*(cl==5.?.35:1.);vec3 o=c*I;o+=skin*c*vec3(.30,.05,.02)*(1.-nv)*(kc*.35+glow*.25)*ao;
 o+=fr*(amb*.55+kc*.10*smoothstep(-.4,.6,nl)+glow*vec3(.13,.20,.34))*(.35+.65*fur)*front*(1.-.6*skin)*ao*mix(vec3(1.),c*1.5+.2,.6);
 float sp=mix(260.,6.,sqrt(ro)),ks=mix(.5,.03,ro)*(1.-.7*fur);vec3 H=normalize(L+V),H2=normalize(gd+V),H3=normalize(bd+V);
 o+=ks*ao*(kc*pow(max(dot(N,H),0.),sp)*step(0.,nl)+glow*(vec3(1.,.62,.34)*.6*pow(max(dot(N,H2),0.),sp)+vec3(.5,.7,1.)*.45*pow(max(dot(N,H3),0.),sp)));
 // волосы: блик тянется поперёк волосков, как на настоящих
 if(cl==5.){vec3 Ht=normalize(T*ht.x+B*ht.y+N*(.28+.5*m.x));float a1=dot(Ht,H),a2=dot(Ht,H2),a3=dot(Ht,H3);vec3 sc=c*1.6+.05;o+=ao*sc*(kc*(.22*pow(max(1.-a1*a1,0.),40.)+.10*pow(max(1.-a1*a1,0.),9.))*smoothstep(-.3,.5,nl)+glow*(vec3(1.,.66,.40)*.20*pow(max(1.-a2*a2,0.),22.)+vec3(.5,.7,1.)*.24*pow(max(1.-a3*a3,0.),14.))+cab*vec3(1.,.70,.42)*.10*pow(max(1.-a1*a1,0.),10.));}
  if(skin>.5){o*=mix(1.,.27,mk);float x=max(o.r,max(o.g,o.b)),k=max(x-.55,0.);o*=(x-k+k/(1.+2.6*k))/max(x,.001);/* кожу сжимаем целиком, а не по цветам: под фарами она не желтеет */}else{vec3 k=max(o-.70,0.);o=min(o,vec3(.70))+k/(1.+1.7*k);} // яркое солнце и фары не выбеливают мех и руки, так же у Снегурочки
 // живой блик в глазу: окно сверху сбоку от зрителя, виден при любом свете
 if(eye>.5){vec3 X=normalize(cross(vec3(0.,1.,0.),V)),h=normalize(V+.42*vec3(0.,1.,0.)-.30*X);float g=smoothstep(.9915,.9955,dot(normalize(vN),h));o+=g*(kc*.30+amb*.35+glow*.38+cab*.25);}
 if(front<.5)o*=cl==5.?.62:.35;float f=1.-pow(max(1.-hz,0.),1.+5.5*exp(-hh*5.5));gl_FragColor=vec4(min(mix(o,haze,clamp(f,0.,1.)),vec3(4.)),1.);}`;
  const QU=()=>new THREE.Quaternion(),qA=[],qB=[],pJ=[];for(let i=0;i<NJ;i++){qA.push(new THREE.Vector4(0,0,0,1));qB.push(new THREE.Vector4(0,0,0,1));pJ.push(new V3())}
  const fd=new THREE.Vector2(),cn=new V3(),qT=QU(),qN=QU(),qU=QU(),qF=QU(),qH=QU(),q1=QU(),q2=QU(),t1=new V3(),t2=new V3(),pN=new V3(),e1=new THREE.Euler(),fc=new THREE.Vector4(),AX=new V3(1,0,0),AY=new V3(0,1,0),AZ=new V3(0,0,1);
  const J=(i,a,b,p)=>{qA[i].set(a.x,a.y,a.z,a.w);qB[i].set(b.x,b.y,b.z,b.w);pJ[i].copy(p)};
  N.make=uni=>{const m=new THREE.ShaderMaterial({vertexShader:VS_,fragmentShader:FS_,uniforms:{...uni,tD:{value:TX.d},tN:{value:TX.n},tO:{value:TX.o},qA:{value:qA},qB:{value:qB},pJ:{value:pJ},fc:{value:fc},fd:{value:fd},ht:{value:new THREE.Vector2(...(G_.ht||[0,1]))},oR:{value:N.oR=new THREE.Vector4()}},fog:false,lights:false,toneMapped:false,side:THREE.DoubleSide,extensions:{derivatives:true}}),o=new THREE.Mesh(build(),m);o.name='geroi';o.frustumCulled=false;return N.o=o};
  // кости → суставы. W: точки обода для кистей в осях машины, k: насколько кисть держит руль
  N.pose=(a,grip)=>{N.oR.set(a.R.position.x,a.R.position.y,a.R.position.z,a.s.e.x);qT.copy(a.tor.quaternion);J(0,q1.identity(),qT,t1.set(0,0,0));qN.copy(qT).multiply(a.neck.quaternion);pN.copy(a.neck.position).applyQuaternion(qT);J(1,qT,qN,pN);
    a.arms.forEach((l,i)=>{const g=l.s;qU.copy(qT).multiply(l.u.quaternion);qF.copy(qU).multiply(l.f.quaternion);t1.copy(l.u.position).applyQuaternion(qT);J(2+i,qU,qU,t1);t1.add(t2.set(0,-UA,0).applyQuaternion(qU));J(4+i,qU,qF,t1);t1.add(t2.set(0,-FA,0).applyQuaternion(qF));/* рука коротка на сантиметр-другой: кисть дотягивается до обода, рукав остаётся */t2.copy(grip[i].p).sub(a.R.position).sub(t1);if(grip[i].on)t1.add(t2.clampLength(0,.045));
      // кисть ложится вдоль обода: доворот вокруг предплечья и небольшой наклон
      const r=grip[i];/* r.v: жест «ну а завтра?», ладонь поворачивается кверху */q1.copy(a.R.quaternion).multiply(qF).conjugate();t2.copy(r.t).applyQuaternion(q1);let tw=Math.atan2(t2.x,t2.z);if(tw>PI/2)tw-=PI,t2.negate();else if(tw<-PI/2)tw+=PI,t2.negate();let ti=-Math.asin(clamp(t2.y,-1,1));const h=N.hand;h[i]=h[i]||{w:0,t:0,c:1};h[i].w+=(clamp(tw,-1.1,1.1)*r.k-2.1*(r.v||0)-h[i].w)*r.f;h[i].t+=(clamp(ti,-.45,.45)*r.k+.25*(r.v||0)-h[i].t)*r.f;h[i].c+=(r.k-h[i].c)*r.f;
      qH.copy(qF).multiply(q1.setFromAxisAngle(AY,h[i].w)).multiply(q2.setFromAxisAngle(AX,h[i].t));J(6+i,qF,qH,t1);t1.add(t2.set(g*K1[0],K1[1],0).applyQuaternion(qH));const c=h[i].c;q2.copy(qH).multiply(q1.setFromAxisAngle(AZ,-g*lerp(.42,1.42,c)));J(8+i,qH,q2,t1);t1.add(t2.set(0,-K2,0).applyQuaternion(q2));q1.setFromAxisAngle(AZ,-g*lerp(.45,1.50,c));qH.copy(q2).multiply(q1);J(10+i,q2,qH,t1);
      // кудри пружинят вокруг макушки, глаз, веко; наушник уступает место подбородку
      q1.copy(qN).multiply(a.fl[i].quaternion);J(12+i,qN,q1,t1.set(HJ[0],HJ[1]+(N.hop||0),HJ[2]).applyQuaternion(qN).add(pN));cn.set(0,-.004,.088).applyQuaternion(a.neck.quaternion);cn.y+=NK;{const x=cn.x-g*HP[0],z=cn.z-HP[2],k=Math.exp(-(x*x+z*z)/.0030)*max(0,HP[1]+.044-cn.y);J(18+i,qT,qT,t1.set(g*(HP[0]+k*.25),HP[1]-k,HP[2]).applyQuaternion(qT))}t1.set(g*EY[0],EY[1],EY[2]).applyQuaternion(qN).add(pN);q1.copy(qN).multiply(q2.setFromEuler(e1.set(N.ey[1],N.ey[0],0,'YXZ')));J(14+i,q1,q1,t1);q1.copy(qN).multiply(q2.setFromAxisAngle(AX,N.lid));J(16+i,q1,q1,t1)});fc.set(N.m[0],N.m[1],N.m[2],N.m[3]);fd.set(N.m[4],N.m[5])};N.vek=l=>l<.38?lerp(-.60,-.325,l/.38):lerp(-.325,.42,(l-.38)/.62);/* .38 обычный взгляд: веко прикрывает верх радужки */
  // лицо: взгляд, моргание, испуг, радость, злость, речь. m: рот, улыбка, брови вверх, хмурость
  const S={bl:2,b:0,sac:0,gx:0,gy:0,joy:0,fear:0,got:0,x:[0,0,0,0,.2,0,0]};N.S=S;
  // РЕЧЬ. Запись говорит, когда рот открыт и насколько (громкость каждые 10 мс), слова говорят, какой он: а широко, и в улыбку, о и у трубочкой, на м б п губы смыкаются.
  // Записи нет или она ещё грузится дольше 0,35 с: тот же рот ровным ходом по слогам. sp: раскрытие, улыбка, трубочка, сила голоса, вопрос к концу
  const FV={а:[1,.08,0],я:[.94,.24,0],о:[.78,-.25,.75],ё:[.74,-.20,.70],у:[.44,-.35,1],ю:[.44,-.30,.95],э:[.72,.26,0],е:[.62,.46,0],и:[.42,.72,0],ы:[.46,.44,0]};
  const R={k:null,s:null,w:null,c:null,a:[],i:0,u:0,t0:0,sl:0,sp:[0,0,0,0,0]};N.R=R;
  const slog=t=>{const a=[];let e=0;for(const c of t.toLowerCase()){let v=FV[c],d=1;if(!v){if(/[мбп]/.test(c))v=[0,0,.15],d=.75;else if(/[вф]/.test(c))v=[.10,.05,0],d=.6;else if(/[шжчщ]/.test(c))v=[.22,-.10,.55],d=.6;else if(/[.,!?:]/.test(c))v=[0,0,0,1],d=1.2;else if(/[а-я]/.test(c))v=[.30,.10,0],d=.42;else continue}a.push({v,e:e+=d})}for(const q of a)q.e/=e;return a};
  const gromko=b=>{const d=b.getChannelData(0),h=Math.floor(b.sampleRate/100),n=d.length;let pk=0;for(let i=0;i<n;i+=3)pk=max(pk,abs(d[i]));let a=0;while(a<n&&abs(d[a])<pk*.05)a++;const o=max(0,a-Math.floor(.06*b.sampleRate)),m=Math.floor((n-o)/h),w=new Float32Array(m),c=new Float32Array(m);for(let i=0;i<m;i++){let q=0;for(let j=o+i*h,z=j+h;j<z;j+=2)q+=d[j]*d[j];w[i]=Math.sqrt(q*2/h)}
    const t=[...w].sort((x,y)=>x-y)[Math.floor(m*.92)]||1;let z=0;for(let i=0;i<m;i++){w[i]=min(1,w[i]/t);z+=w[i]>.10?1:0;c[i]=z}for(let i=0;i<m;i++)c[i]/=z||1;R.w=w;R.c=c};
  N.rech=(k,q,dt)=>{const o=R.sp;let e=0,v=null;if(!k){R.k=null}else{
      if(R.k!==k){R.k=k;R.s=R.w=null;R.i=0;R.u=0;R.a=slog(q&&q[2]||'а о э и');R.q=/\?/.test(q&&q[2])?1:0}
      const s=k.src&&k.src.s;if(s&&s.buffer&&R.s!==s){R.s=s;R.t0=s.context.currentTime;gromko(s.buffer)}
      if(R.w){const i=Math.floor((R.s.context.currentTime-R.t0)*100);if(i>=0&&i<R.w.length){e=R.w[i];R.u=R.c[i]}}else if(k.t>.35){R.u=clamp((k.t-.35)/max(.6,k.T-1.45),0,1);e=R.u<1?.85:0}
      if(e>.07){let i=R.a.findIndex(x=>x.e>=R.u);if(i<0)i=R.a.length-1;v=R.a[i]&&R.a[i].v;if(v&&v[3]&&!R.w)e=0}else e=0}
    R.sl+=(e-R.sl)*(1-Math.exp(-dt*5));o[0]=v?v[0]*Math.pow(e,.6):0;o[1]=v?v[1]:0;o[2]=v?v[2]*min(1,e*1.6):0;o[3]=R.sl;o[4]=k&&R.q?sst(.45,1,R.u):0;return o};
  N.face=(a,dt,q)=>{const to=(i,v,k)=>S.x[i]+=(v-S.x[i])*(1-Math.exp(-dt*k)),dm=window.DEMO&&DEMO.on;
    if(dm&&DEMO.got>S.got)S.joy=1.6;S.got=dm?DEMO.got:0;S.joy=max(0,S.joy-dt);if(q.fin)S.joy=max(S.joy,.4);const near=q.z&&q.play&&q.z.gap<30?sst(30,10,q.z.gap):0;if(a.hit>.4)S.fear=max(S.fear,.8);S.fear=max(0,S.fear-dt);const fear=q.broke?0:max(near*.7,min(1,S.fear*1.6),q.air?.8:0,q.back?.62:0),joy=min(1,S.joy*2.5)*(1-.6*fear),st=window.STORY&&(STORY._.cur||STORY._.sc),sk=st&&st.k&&st.k.who==='me'&&!st.k.dead?st.k:null,sp=N.rech(sk,sk&&(st.q?st.q[st.i]:st.S&&st.S.L[st.i]),dt),talk=sk?1:0,calm_=(1-fear)*(q.broke?0:q.chase?.3:1);
    // молчит: рот закрыт, полуулыбка с усмешкой на одну сторону
    if(talk){to(0,-.45+sp[0]*1.24+fear*.12*min(1,sp[0]*3),32);to(1,.14*calm_+sp[1]*.62+joy*.45-fear*.2,18);to(5,sp[2]*.85,22)}else{to(0,max(fear*.75,joy*.30)-.45*(1-max(fear,joy*.8)),12);to(1,joy*1+q.e*.25-fear*.35-(q.broke?.4:0)+.26*calm_*(1-joy),8);to(5,0,12)}to(6,.48*calm_*(1-joy)*(talk?.45:1),7);
    to(2,max(fear*1.,joy*.55,q.e*.35,talk*(max(0,sp[3]-.30)*.85+sp[4]*.55)),9);to(3,q.chase?.75*(1-fear):q.broke?-.9:fear>.3?-.75:joy>.3?-.35:talk?-.15-.25*sp[4]:.05,7);N.kiv+=((talk?(sp[3]-.42)*.11-.05*sp[4]:0)-N.kiv)*(1-Math.exp(-dt*7));
    // взгляд: короткие скачки, глаза идут раньше головы
    S.sac-=dt;if(S.sac<0){S.sac=.7+2.2*RND();const w=RND();S.gx=w<.45?0:(RND()-.5)*(w>.85?.75:.35);S.gy=w<.45?0:(RND()-.5)*.20;if(abs(S.gx)>.25&&S.b<=0&&RND()<.5)S.b=.15}
    const k=1-Math.exp(-dt*34);N.ey[0]+=(clamp(S.gx*(1-fear*.6)+q.dy*.55,-.52,.52)-N.ey[0])*k;N.ey[1]+=(clamp(S.gy-q.hp*.6,-.22,.24)-N.ey[1])*k;
    S.bl-=dt;if(S.bl<0){S.bl=1.7+2.8*RND();S.b=.15}S.b=max(0,S.b-dt);const b=S.b>0?sin(PI*(1-S.b/.15)):0;to(4,clamp(.38-.38*fear+.10*joy+(q.chase?.12:0)+(q.broke?.15:0)+N.ey[1]*.8,0,.6),14);N.lid=N.vek(max(b,S.x[4]));for(let i=0;i<4;i++)N.m[i]=S.x[i];N.m[4]=S.x[5];N.m[5]=S.x[6]};N.kiv=0;/* кивок в такт речи */
  return N})();

const GR=[0,1].map(()=>({t:new V3(),p:new V3(),on:0,k:1,f:1}));
D.make=()=>{if(A)return A.R;A=make();if(NW){A.nw=NW.make(A.uni);A.R.add(A.nw);NW.pose(A,GR)}car.g.add(A.R);return A.R};D.nw=NW;
D.light=(uni,out)=>{const on=car.lights&&car.hp>0&&!dead?1:.25,n=WX.nt,k=lerp(lerp(.80,.42,n),1,out);uni.haze.value.copy(scene.fog.color);uni.hz.value=0;uni.key.value.copy(SUND);uni.kc.value.copy(sun.color).multiplyScalar(sun.intensity*.5*k);uni.amb.value.copy(hemi.color).multiplyScalar(hemi.intensity*lerp(lerp(2.6,.85,n),1.7,out));uni.glow.value=n*lerp(.55*on,1,out);uni.cab.value=n*on*1.05*(1-.75*out)};
let wheel=0,tp=0;
D.step=()=>{if(!window.SNEG||typeof scene==='undefined'||!scene||!car.g||!GARAGE.cfg)return;if(!A)D.make();const c=car,a=A,dt=clamp(U.t.value-tp,0,.1);tp=U.t.value;const cab=camMode===2&&(state==='play'||state==='pause');
  a.body.visible=a.neck.visible=a.legs.visible=!cab;if(a.nw){a.nw.visible=NW.ok>2;/* из кабины видны только руки */a.nw.geometry.setDrawRange(0,cab?a.nw.geometry.userData.na:Infinity)}D.light(a.uni,a.s.e.x);if(cab){a.uni.cab.value*=.35;a.uni.glow.value*=.5}a.uni.fw.value.copy(_fw);a.uni.baseY.value=c.pos.y-.05;if(!dt)return;a.t+=dt;const t=a.t,play=state==='play',v=c.speed;
  // ускорения машины: скачок скорости за кадр — это удар
  a1.copy(c.v).sub(a.v);a.v.copy(c.v);const jump=a1.length();if(jump>14)a1.set(0,0,0);q1.copy(c.q).conjugate();a1.applyQuaternion(q1);if(jump>1.5&&jump<14){a.hit=.7;a.s.pit.v+=clamp(a1.z*-1.1,-5,5);a.s.roll.v+=clamp(a1.x*1.1,-5,5);a.s.hp.v+=5}
  a1.divideScalar(max(dt,.008)).clampLength(0,30);a.hit=max(0,a.hit-dt);const s=a.s,lat=play?clamp(window.WALL&&WALL.in?v*WALL.wv.y-9.8*WALL.gx():v*c.w.y,-11,11):0,be=c.beta||0,st=c.steer,dm=window.DEMO&&DEMO.on,z=dm&&DEMO.st===2?DEMO._.Z:null,b=RADIO.beat;a.beat=b!=null?b:a.beat+dt*1.8;const nod=.5-.5*cos(a.beat*2*PI);
  // когда высунуться: погоня, занос в любую сторону
  a.slide=play&&!dead&&Math.abs(be)*Math.min(1,c.dr*2)>.34&&v>5?min(1,a.slide+dt*4):max(0,a.slide-dt*1.6);a.bt-=dt;if(z&&play&&!dead){if(z.t<1.2)a.back=max(a.back,.3);else if(a.bt<0&&!NOTES.on){a.bt=5+4*RND();a.back=z.gap<34?1.3:.9}}a.back=max(0,a.back-dt);
  // а в спокойной езде иногда высовывается посмотреть, что там дальше
  a.pk-=dt;if(a.pk<-2.2||!play||v<7||abs(st)>.2)a.pk=a.pk<0||a.pk>9?7+5*RND():max(a.pk,1);
  const back=a.back>0&&play,ew=cab||dead?0:back||a.slide>.6||dm&&play&&a.pk<0?1:0;if(cab)s.e.x=s.e.v=0;if(window.PIT&&(PIT.on===4||PIT.on===3&&PIT.dark())){a.back=0;s.e.v=0;s.e.x*=Math.exp(-ORB.r*7)}/* клеят стёкла: сел ровно, стекло поднял. Время на остановке почти стоит, поэтому по настоящему */const e=clamp(spr(s.e,ew,95,17,dt),0,1.06);D.e=e;
  a.gl-=dt;if(a.gl<0){a.gl=5+5*RND();a.gd=.95}a.gd=max(0,a.gd-dt);
  // корпус
  const roll=spr(s.roll,clamp(clamp(lat*.022,-.24,.24)+(D.sw||0),-.34,.34),120,13,dt),pit=spr(s.pit,clamp(clamp(-a1.z*.012,-.12,.14)+(D.nod||0),-.16,.18),110,13,dt),y=spr(s.y,clamp(-a1.y*.0016,-.03,.03),190,13,dt),tw=spr(s.tw,back?.75:clamp(st*.5,-.2,.2),70,14,dt),broke=dead&&car.hp<=0&&!NY.fin,ds=broke?.3:0;
  a.R.position.set(P0[0]+.19*e,P0[1]-(cab?.24:0)+y+.17*e-.045*sin(PI*min(1,e))/* пригнулся под кромку крыши */+.004*nod,P0[2]+(cab?.105:0));a.tor.rotation.set(-.12+pit+.30*e*(back?.4:1)+.62*ds+.018*nod,tw,roll-.62*e);
  // голова: куда едет, туда и смотрит
  let hy=clamp(-be*.95+st*1.2,-1,1),hp=.02+.09*nod,hr=-roll*.7+.46*e;if(window.ZAV&&ZAV.look){hy=ZAV.look;hp+=ZAV.hp;hr+=ZAV.hr}else if(back){hy=1.15;hp=NW?-.26:.05}else if(state==='talk'){hy=-.95;hp=0}else if(state!=='play'){hy=.42+.35*sin(t*.31);hp=.02+.04*nod}else if(a.gd>0&&abs(hy)<.25&&dm&&DEMO.st>0)hy=-.85;if(a.hit>0){hp+=.30;hr+=.16*sin(t*31)*a.hit}if(broke){/* машина встала, а водитель живой: сидит и качает головой */hy=.30*sin(t*2.6);hp=.20;hr=.05}if(NW)hp+=NW.kiv;
  a.neck.rotation.set(.10-pit*.6+spr(s.hp,hp,130,13,dt)-.10,spr(s.hy,hy,85,14,dt),spr(s.hr,hr,100,13,dt));
  // кудри пружинят на кочках и в поворотах, на ветру летят назад (у запасной лепки это уши шапки)
  const wind=e*clamp(v/16,0,1);if(NW){const fz=spr(s.f0,clamp(-roll*.55-a1.x*.004,-.14,.14),230,8,dt),fx=spr(s.f1,clamp(a1.y*.0035+a1.z*.004+.03*nod-wind*.20+(calm?0:wind*.05*sin(t*21)+wind*.03*sin(t*33)),-.24,.16),230,8,dt);NW.hop=clamp(-a1.y*.00016,-.004,.004);a.fl.forEach((n,i)=>n.rotation.set(clamp(fx*(i?.9:1.1),-.26,.18),0,clamp(fz*(i?1.1:.9),-.2,.2)))}else a.fl.forEach((n,i)=>{const k=i?-1:1,f=i?s.f1:s.f0,base=.62+.5*wind+(calm?0:wind*.30*sin(t*23+i*2)),x=spr(f,base-k*roll*1.4+a1.y*.012+.16*nod,160,9,dt);n.rotation.set(-wind*.7,0,k*clamp(x,.05,1.75))});
  // руки: держат обод и перехватываются, когда он ушёл слишком далеко
  const wa=clamp(st*(1+abs(v)*.05),-.62,.62)*7,dw=wa-wheel;wheel=wa;const H0=cab?[2.2,.94]:[lerp(2.85,2.95,e),lerp(.32,2.15,e)];if(cab!==a.cb){a.cb=cab;a.hd=[...H0];a.rg=[9,9]}a.R.updateMatrix();a.tor.updateMatrix();mi.copy(a.R.matrix).multiply(a.tor.matrix).invert();
  for(let i=0;i<2;i++){const l=a.arms[i];if(a.rg[i]<1){a.rg[i]+=dt/.17;const k=sst(0,1,a.rg[i]);a.hd[i]=lerp(a.r0[i],a.r1?a.r1[i]:H0[i],k);a.lift[i]=sin(PI*min(1,a.rg[i]))}else{a.hd[i]+=dw;a.lift[i]=0;const o=a.hd[i]-H0[i];if(abs(o)>.62&&a.rg[1-i]>=1||abs(o)>1.5){a.r1=a.r1||[0,0];a.r0[i]=clamp(a.hd[i],H0[i]-1.4,H0[i]+1.4);a.r1[i]=H0[i]-Math.sign(o)*(abs(dw)>.004?.42:0);a.rg[i]=0}}
    rim(a.hd[i],W,a.lift[i]);if(i===1&&window.ZAV&&ZAV.arm>.01)W.lerp(a1.set(-.06,.74,.44),ZAV.arm);if(i===0&&e>.01)W.lerp(a1.set(.86,.665,.30),clamp(e,0,1));if(ds)W.y-=.03;GR[i].p.copy(W);GR[i].on=1;T.copy(W).applyMatrix4(mi);pole.set(l.s*(i?.75:1.0),i?-.55:lerp(-.55,.75,clamp(e,0,1)),-.25);ik(l,T,pole)}
  if(a.nw){for(let i=0;i<2;i++){const g=GR[i],h=a.hd[i];g.t.copy(WX_).multiplyScalar(-sin(h)).addScaledVector(WY,cos(h));g.k=(1-a.lift[i]*.75)*(i?1-(window.ZAV?ZAV.arm:0)*.95:1-e*.8);g.v=i&&window.ZAV?ZAV.arm:0;g.f=1-Math.exp(-dt*24)}
    NW.face(a,dt,{play,e,back,broke,z,nod:play?nod:0,hp,dy:hy-a.s.hy.x,chase:play&&dps.st==='chase',air:play&&(POLE.air>.25||TRIAL.air>.25),fin:NY.fin&&!broke});NW.pose(a,GR)}
  car.fin.uWn.value.y=max(.45,e)};
D.gap=()=>{if(!A)return[];car.g.updateMatrixWorld(true);return A.arms.map((l,i)=>car.g.worldToLocal(l.f.localToWorld(new V3(0,-FA,0))).distanceTo(rim(A.hd[i],new V3())))};
return D})();
