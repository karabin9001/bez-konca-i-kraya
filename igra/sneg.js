// Снегурочка: пассажирка в люке. window.SNEG.make() → THREE.Group ростом ~1.7 с кокошником, стоит на y=0, лицом в +z.
// userData: update(dt,{mode:'dance'|'wave'|'cheer'|'sit',beat,seat}), uni {haze,hz,key,kc,amb,glow} как у Мороза, hand(out) → мировая точка правой варежки,
// roof: высота крыши в своих единицах (null = нет), коса ложится на неё и не проваливается; seat: высота сиденья для 'sit'.
// Нужны base.js и sculpt.js. Свет сцены не используется: всё считает свой шейдер, выход линейный HDR, альфа 1.
// Тело построено в Blender: сетка и текстуры в scan/sneg.js, исходники w14/m33_sneg/blend/sneg. Прежняя сборка кодом (build) остаётся: берётся, если scan/sneg.js не загрузился, и по ключу ?people=old.
(()=>{'use strict';
const PI=Math.PI,{sin,cos,abs,min,max,hypot,floor,atan2,sqrt}=Math,V3=THREE.Vector3;
const HIP=.83,BELT=.15,TH=.38,SH=.38,ANK=.08,UA=.225,FA=.262,SX=.150,SY=.272,NK=.345,HS=1.10,TALL=1.7; // длины костей
const BL=.56,BN=8; // длина косы и число звеньев
let GEO=null,ms=0;
const wob=(x,y,z)=>(sin(x+1.7*sin(y*.8+z*.6))+sin(y*1.13+1.5*sin(z*.9+x*.5)+2.1)+sin(z*1.21+1.6*sin(x*.7-y*.6)+4.2))/3;

// ================= СЕТКИ (строятся один раз)
// шубка от пояса до пят: радиус с фалдами, y от таза
const HEM=-.735,PR=[[.17,.136,.122],[.12,.143,.131],[.03,.176,.168],[-.10,.214,.203],[-.30,.262,.248],[-.52,.314,.296],[-.75,.378,.356]];
function prof(y,k){let i=0;while(i<PR.length-2&&y<PR[i+1][0])i++;const A=PR[i],B=PR[i+1];return lerp(A[k],B[k],clamp((A[0]-y)/(A[0]-B[0]),-.2,1.2))}
function skirtP(a,y,o,v){const pf=k=>(prof(y-.045,k)+prof(y-.015,k)+prof(y+.015,k)+prof(y+.045,k))/4,f=sst(.05,-.70,y);
  const r=1+f*(.052*cos(a*8+.5*sin(a*2+1))+.020*sin(a*5+1.3)),rx=pf(1)*r+o,rz=pf(2)*r+o;return v.set(sin(a)*rx,y,cos(a)*rz)}
// поверхность f(u,v,out) с нормалями и слоями меха; mat — вещество SCULPT.mt, T(u,v) — развёртка для росписи
function surf(nu,nv,f,m,sh=0,flip=1,T=null){const P=[],N=[],C=[],K=[],U=[],ix=[],p=new V3(),a=new V3(),b=new V3(),q=new V3(),O=new Float64Array(7),e=.002;
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const u=i/nu,v=j/nv;f(u,v,p);f(u+e,v,a);f(u-e,v,q);a.sub(q);f(u,v+e,b);f(u,v-e,q);b.sub(q);a.cross(b).normalize().multiplyScalar(flip);
    O[0]=m.c[0];O[1]=m.c[1];O[2]=m.c[2];O[3]=m.r;O[4]=m.l;O[5]=m.q;if(m.f)m.f(p.x,p.y,p.z,O);P.push(p.x,p.y,p.z);N.push(a.x,a.y,a.z);C.push(O[0],O[1],O[2]);K.push(O[3],O[4],O[5],0);U.push(...(T?T(u,v):[0,0]))}
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const c=i*(nv+1)+j,d=c+nv+1;flip>0?ix.push(c,d,c+1,c+1,d,d+1):ix.push(c,c+1,d,c+1,d+1,d)}
  const n=P.length/3,Q=ix.length;for(let s=1;s<=sh;s++){const h=s/sh;for(let i=0;i<n;i++){const l=abs(K[i*4+1])*h;for(let k=0;k<3;k++){P.push(P[i*3+k]+N[i*3+k]*l);N.push(N[i*3+k]);C.push(C[i*3+k])}K.push(K[i*4],K[i*4+1],K[i*4+2],l);U.push(0,0)}for(let t=0;t<Q;t++)ix.push(ix[t]+s*n)}
  const g=new THREE.BufferGeometry(),A=(k,w,z)=>g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(w),z));A('position',P,3);A('normal',N,3);A('color',C,3);A('aK',K,4);A('uv',U,2);g.setIndex(ix);return g}
// кокошник: край над опушкой по углу a, точка щитка
const KA=1.36,ktop=a=>{const t=min(1,abs(a)/KA);return .108*Math.pow(1-Math.pow(t,2.4),.62)+.030*Math.exp(-t*t*22)+.004};
const kpt=(a,h,d,p)=>p.set(sin(a)*(.099+h*.34+d),.190+.014*cos(a)+h,cos(a)*(.111-h*.10+d)-.010);

function build(){if(GEO)return GEO;const t0=performance.now(),{mt,shape,mesh,join,dress}=SCULPT,L=h=>mt(h).c;
  const mix=(o,c,t)=>{for(let i=0;i<3;i++)o[i]+=(c[i]-o[i])*t},mul=(o,n)=>{o[0]*=n;o[1]*=n;o[2]*=n};
  const BLU=mt('#4aa0e4',.7,0,1,(x,y,z,o)=>mul(o,1+.06*wob(x*14,y*11,z*13))); // q=1 — сукно с вышивкой и блёстками
  const FUR=mt('#e3e8ee',.95,.015,0),SIL=mt('#cfdcea',.25),MIT=mt('#e6eef6',.9,0,.5),BOOT=mt('#dfe6ee',.7),RIB=mt('#2f7fd6',.35);
  // волосы: длина с минусом — признак пряди
  const HR=(kx,ky,kz)=>mt('#dfb56e',.5,-.002,0,(x,y,z,o)=>mul(o,1+.20*sin(x*kx+z*kz+2.2*sin(y*ky))+.12*sin(x*kx*2.3-z*kz*1.7+y*ky)));
  const lump=k=>(x,y,z)=>.004*wob(x*k,y*k,z*k),HAIR=HR(210,14,170);
  // огонёк: r>4 — признак, дробная часть — фаза мерцания
  const IC=['#ffffff','#8fd0ff','#ffe2a8'],lamp=(i,p,r)=>[dress(new THREE.SphereGeometry(r,7,5),mt(IC[i%3],5+(i*.381966)%1)),p.x,p.y,p.z];
  const pearl=(p,r)=>[dress(new THREE.SphereGeometry(r,7,5),mt('#eef3f8',.18)),p.x,p.y,p.z];
  const G={},v=new V3(),w3=new V3();
  // --- корпус, начало у пояса
  {const s=shape();s.disp=(x,y,z)=>.0028*wob(x*24,y*30,z*24)*sst(-.02,.05,y);
    s.ell([0,.01,0],[.137,.11,.122],BLU,0).ell([0,.150,.010],[.150,.135,.130],BLU,.07).ell([0,.185,.040],[.132,.082,.106],BLU,.07).cap([-.112,.274,-.010],[.112,.274,-.010],.060,.060,BLU,.05).cap([0,.27,0],[0,.35,.0],.065,.052,BLU,.05);
    // пышный воротник, планка донизу
    const c=shape();c.disp=lump(58);c.ring([0,.326,.004],.096,.098,.043,FUR,0,[.24,0,0]).two('cap',[.062,.285,.080],[.018,.232,.128],.036,.028,FUR,.03);const Z=[.142,.150,.148,.140,.130,.121];for(let i=0;i<5;i++)c.cap([0,.235-i*.05,Z[i]-.004],[0,.185-i*.05,Z[i+1]-.004],.021,.021,FUR,.012);
    const b=[surf(44,7,(u,w,p)=>{const a=u*2*PI,h=(w-.5)*.056,k=.012*sqrt(max(0,1-Math.pow(abs(w-.5)*2,4)));return p.set(sin(a)*(.139+k),h+.006,cos(a)*(.125+k))},mt('#dfe8f2',.4,0,0,(x,y,z,o)=>{const a=atan2(x,z),q=abs(((a*20/2/PI)%1+1)%1-.5);if(abs(y-.006)>.019||abs(abs(y-.006)-(.5-q)*.026)<.004)mix(o,L('#2f7fd6'),1)}))];
    const bu=shape();bu.ell([0,.006,.139],[.030,.030,.012],SIL,0);b.push(mesh(bu,[-.034,-.03,.125,.034,.04,.153],.0075,{ao:0}),[dress(new THREE.SphereGeometry(.013,10,7),mt('#4db4ff',.08)),0,.006,.150]);
    for(let i=0;i<4;i++)b.push(pearl(v.set(0,.200-i*.044,[.176,.177,.170,.160][i]),.0095));
    G.torso=join([mesh(s,[-.18,-.10,-.14,.18,.42,.16],.021,{ao:.045}),mesh(c,[-.15,-.03,-.15,.15,.40,.19],.0175,{ao:.032,shells:3}),...b])}
  // --- шубка, начало у таза
  {const A=L('#2566c4'),dn=mt('#4aa0e4',.7,0,1,(x,y,z,o)=>{const a=atan2(x,z),f=sst(.02,-.6,y);mix(o,A,.62*sst(-.15,-.72,y));mul(o,(1-.30*f*(.5-.5*cos(a*8+.5*sin(a*2+1))))*(1+.05*wob(x*12,y*9,z*12)))});
    const l=[surf(104,24,(u,w,p)=>skirtP(u*2*PI,lerp(.165,HEM+.01,w),0,p),dn,0,-1)],c=new V3();
    l.push(surf(104,9,(u,w,p)=>{const a=u*2*PI,t=w*2*PI,k=1+.10*wob(sin(a)*17,t*1.2+3,cos(a)*17);skirtP(a,HEM,0,c);const n=cos(t)*.034*k;return p.set(c.x+sin(a)*n,HEM+sin(t)*.050*k,c.z+cos(a)*n)},FUR,3,1));
    l.push(surf(44,8,(u,w,p)=>{const y=lerp(.12,HEM+.02,u),t=(w-.5)*2,X=t*lerp(.022,.034,u);skirtP(X/.25,y,0,p);p.z+=.020*sqrt(max(0,1-t*t*.98))-.004+.003*wob(X*60,y*60,1);return p},FUR,3,1));
    G.skirt=join(l)}
  // --- голова: единицы живой головы, потом масштаб HS. Глаза, губы и брови рисует шейдер (q=.3 — кожа лица)
  {const SK=mt('#f3c2a6',.5,0,.3);
    const s=shape();s.ell([0,.150,-.008],[.076,.088,.088],SK,0).ell([0,.110,.020],[.0625,.070,.070],SK,.04).ell([0,.050,.058],[.017,.016,.020],SK,.045).two('ell',[.037,.097,.060],[.022,.020,.023],SK,.026)
     .ell([.0345,.1290,.110],[.022,.014,.018],null,.020).cut().ell([-.0345,.1290,.110],[.022,.014,.018],null,.020).cut().two('ell',[.0335,.1265,.0735],[.0205,.0175,.0180],SK,.005)
     .cap([0,.130,.085],[0,.112,.0930],.0045,.0050,SK,.014).ell([0,.1085,.0955],[.0066,.0056,.0064],SK,.010).ell([0,.0700,.0850],[.018,.0085,.0090],SK,.010).cap([0,-.05,-.012],[0,.06,-.006],.040,.041,SK,.03);
    const f=shape();f.disp=(x,y,z)=>.0012*sin(atan2(x,z)*46+3*sin(y*30))+.0007*wob(x*80,y*30,z*80);
    // прямой пробор из-под опушки, пряди вдоль щёк, волосы собраны к затылку
    f.two('cap',[.008,.188,.082],[.052,.172,.066],.0125,.0150,HAIR,.006).two('cap',[.052,.172,.066],[.077,.118,.030],.0150,.0170,HAIR,.012).two('cap',[.077,.118,.030],[.066,.050,-.020],.0165,.0190,HAIR,.014).two('cap',[.066,.050,-.020],[.020,.030,-.072],.020,.028,HAIR,.02)
     .ell([0,.112,-.040],[.085,.100,.064],HAIR,.012).ell([0,.125,-.006],[.0835,.070,.052],HAIR,.012).two('cap',[.074,.150,.010],[.074,.060,-.015],.018,.020,HAIR,.02).cap([0,.05,-.072],[0,.018,-.092],.040,.034,HAIR,.03);
    // выбившиеся завитки у висков
    f.two('cap',[.070,.120,.052],[.076,.080,.046],.0052,.0046,HAIR,.004).two('cap',[.076,.080,.046],[.069,.054,.052],.0046,.0032,HAIR,.004);
    const h=shape();h.disp=(x,y,z)=>.0014*wob(x*34,y*30,z*34);h.ell([0,.202,-.012],[.096,.092,.106],BLU,0).box([0,.10,0],[.2,.082,.2],.002,null,0).cut();
    const r=shape();r.disp=lump(62);r.ring([0,.186,-.006],.092,.103,.0235,FUR,0,[-.16,0,0]);
    const l=[mesh(s,[-.09,-.06,-.10,.09,.20,.125],[x=>abs(x)<.06?.0060:.012,y=>y>.03&&y<.17?.0060:.013,z=>z>.05?.0060:.018],{ao:.012}),mesh(f,[-.11,-.03,-.135,.11,.225,.105],[.0095,.0105,.0105],{ao:.02}),mesh(h,[-.11,.165,-.13,.11,.305,.105],.016,{ao:0}),mesh(r,[-.13,.14,-.145,.13,.235,.135],.0150,{ao:.025,shells:3})];
    // щиток кокошника: лицо и изнанка, серебряный валик, жемчуг и огоньки по краю
    const kf=mt('#3f93df',.45,0,.7),T=(u,w)=>{const a=(u*2-1)*KA;return[.5+a*.115,.02+ktop(a)*w]};
    for(const k of[1,-1])l.push(surf(48,8,(u,w,p)=>{const a=(u*2-1)*KA;return kpt(a,ktop(a)*w,k*.0045,p)},kf,0,k,T));
    l.push(surf(64,6,(u,w,p)=>{const a=(clamp(u,0,1)*2-1)*KA,t=w*2*PI,h=ktop(a);kpt(a,h,0,p);kpt(a+.01,ktop(a+.01),0,v);v.sub(p).normalize();w3.set(sin(a),0,cos(a));const X=.0062*cos(t),Y=.0062*sin(t);p.addScaledVector(w3,X);p.x+=-v.y*Y;p.y+=hypot(v.x,v.z)*Y;return p},SIL,0,1));
    for(let i=0;i<=22;i++){const a=(i/22*2-1)*KA*.985;kpt(a,ktop(a)+.0075,.0,v);l.push(i&1?lamp(i>>1,v,.0068):pearl(v,.0074))}
    kpt(0,.066,.007,v);l.push([dress(new THREE.OctahedronGeometry(.0135,1),mt('#5cc0ff',.06)),v.x,v.y,v.z]);
    for(let i=-5;i<=5;i++){const a=i*.16;v.set(sin(a)*.106,.1845-.005*(i&1)+.013*cos(a),cos(a)*.121-.006);l.push(pearl(v,.0052))}
    // серёжки
    for(const k of[-1,1])l.push([dress(new THREE.SphereGeometry(.0070,8,6),mt('#6cc6ff',.08)),k*.080,.062,.030],[dress(new THREE.SphereGeometry(.0042,6,5),SIL),k*.080,.073,.029]);
    G.head=join(l);G.head.scale(HS,HS,HS)}
  // --- коса: растёт вниз по прямой, гнёт её шейдер по звеньям. Доли внахлёст, как в настоящей
  {const s=shape(),H=mt('#dfb56e',.5,-.002,0,(x,y,z,o)=>mul(o,1+.22*sin(x*250+y*150*(x>0?1:-1))+.12*sin(z*260+y*60))),n=17,y1=-BL+.115;s.disp=(x,y,z)=>.0011*sin(x*330+y*190*(x>0?1:-1)+z*120);
    for(let i=0;i<n;i++){const f=i/(n-1),y=lerp(-.004,y1,f),w=lerp(.052,.033,f),k=i&1?1:-1;for(const q of[-1,1])s.cap([k*w*.60,y+.024,q*w*.12],[-k*w*.16,y-.020,q*w*.34],w*.56,w*.42,H,.0022)}
    s.cap([0,y1-.012,0],[0,y1-.065,0],.013,.027,H,.006).cap([0,y1-.065,0],[.004,-BL-.012,0],.027,.004,H,.02);
    const l=[mesh(s,[-.06,-BL-.02,-.05,.06,.05,.05],[.0072,.0085,.0072],{ao:.020})],b=shape();
    // бант
    b.cap([0,y1-.004,0],[0,y1-.020,0],.0165,.0165,RIB,0);for(const k of[-1,1])b.ell([k*.036,y1-.006,-.016],[.040,.026,.013],RIB,.006,[0,0,k*.38]).ell([k*.036,y1-.006,-.030],[.016,.008,.012],null,.006,[0,0,k*.38]).cut().cap([k*.008,y1-.02,-.018],[k*.036,y1-.092,-.022],.0095,.0150,RIB,.006);
    b.ell([0,y1-.010,-.022],[.012,.013,.012],SIL,.003);l.push(mesh(b,[-.075,y1-.108,-.045,.075,y1+.022,.022],.0082,{ao:.015}));
    for(let i=0;i<4;i++){const f=(i+.7)/4.6;l.push(lamp(i,v.set((i&1?1:-1)*.006,lerp(0,y1,f),-lerp(.040,.026,f)),.0070))}
    G.braid=join(l)}
  // --- рука: плечо и предплечье с варежкой
  {const s=shape(),fd=(x,y,z)=>.0034*wob(x*30,y*48,z*30);s.disp=fd;s.ell([0,-.010,0],[.066,.074,.070],BLU,0).cap([0,-.03,0],[0,-UA,0],.061,.055,BLU,.03);G.up=mesh(s,[-.085,-.30,-.085,.085,.085,.085],.0205,{ao:.02});
    const f=shape();f.disp=(x,y,z)=>y>-.16?fd(x,y,z):.0010*wob(x*60,y*60,z*60);f.cap([0,0,0],[0,-.150,0],.056,.061,BLU,0).cap([0,-.16,0],[0,-.215,0],.031,.035,MIT,0).ell([0,-.262,.003],[.036,.064,.050],MIT,.025).ell([0,-.300,.004],[.032,.040,.043],MIT,.02).cap([0,-.232,.036],[-.008,-.272,.072],.0195,.0175,MIT,.013);
    const c=shape();c.disp=lump(60);c.ring([0,-.172,0],.049,.049,.030,FUR,0);
    G.fore=join([mesh(f,[-.075,-.35,-.075,.075,.07,.10],[.0155,y=>y<-.18?.0118:.021,.0155],{ao:.02}),mesh(c,[-.09,-.21,-.09,.09,-.13,.09],.0138,{ao:.025,shells:3})])}
  // --- нога: из-под шубки видны только сапожки
  {const s=shape();s.cap([0,.02,0],[0,-SH+.03,0],.056,.046,BOOT,0);G.sh=mesh(s,[-.07,-.42,-.07,.07,.09,.07],.024,{ao:0});
    const f=shape();f.cap([0,.05,-.004],[0,-.010,-.002],.048,.047,BOOT,0).ell([0,-.026,.070],[.040,.034,.088],BOOT,.035).box([0,-.066,.040],[.040,.014,.108],.012,mt('#6f8fb4',.6),.004).ring([0,.060,-.002],.044,.044,.020,FUR,.008);G.ft=mesh(f,[-.07,-.085,-.08,.07,.09,.165],[.0145,.0125,.016],{ao:.02})}
  for(const k in G)G[k].computeBoundingSphere();ms=performance.now()-t0;return GEO=G}

// ================= МАТЕРИАЛ
const VS=`attribute vec3 color;attribute vec4 aK;varying vec3 vC,vO,vN,vW;varying vec4 vK;varying vec2 vU;
uniform float kind,pelY,seat,rf;uniform vec4 lgL,lgR,sw;uniform vec3 bn[${BN+1}],bx[${BN+1}];
// подол идёт за ногами: перед поднимается вместе с бедром, зад висит, у земли и на сиденье ткань ложится
vec3 dfm(vec3 p){
 if(kind==1.){float d=max(0.,-.02-p.y);if(d<=0.)return p;float s=smoothstep(-.16,.16,p.x),f=mix(smoothstep(-.14,.15,p.z),smoothstep(-.80,.45,p.z/(length(p.xz)+1e-4)),seat),tk=seat*(1.-f)*smoothstep(0.,.15,d);d*=1.-.66*tk;p.xz*=1.-.42*tk;float k=smoothstep(0.,.19,d);
  vec4 g=mix(lgR,lgL,s);vec2 F=vec2(g.x>0.?g.x:g.x*.35,0.),B=vec2(g.x<0.?g.x:g.x*.18,0.);F.y=max(g.y,F.x*mix(.30,.04,seat));B.y=min(g.y,B.x*.5);vec2 a=mix(B,F,f);a*=mix(.62,1.,seat);a.x*=k;a.y=mix(a.x,a.y,k);
  float l1=min(d,.38),l2=d-l1,t=smoothstep(.30,.46,d),an=mix(a.x,a.y,t);vec3 q;q.x=p.x+g.z*d*k*smoothstep(0.,.22,abs(p.x));
  q.y=-.02-cos(a.x)*l1-cos(a.y)*l2;q.z=sin(a.x)*l1+sin(a.y)*l2;q.y+=sin(an)*p.z;q.z+=cos(an)*p.z;
  float h=d*d*1.8;q.xz+=sw.xy*h;q.xz*=1.+sw.z*h;q.y+=abs(sw.z)*h*.16;float c=cos(sw.w*h),e=sin(sw.w*h);q.xz=mat2(c,-e,e,c)*q.xz;
  float fl=mix(.03,pelY-.115,seat*(1.-f)),y=q.y+pelY-fl,o=.02*log(1.+exp(-y/.02));q.y+=o;q.xz+=normalize(q.xz+1e-4)*o*mix(.55,.12,seat);float w_=1.-smoothstep(rf-.10,rf+.05,q.y+pelY);q.xz*=1.-.62*w_;q.z-=.30*w_;return q;}
 if(kind==5.){float t=clamp(-p.y/${BL.toFixed(3)},0.,1.)*${BN}.,i=min(floor(t),${BN-1}.),u=t-i;int a=int(i);vec3 A,B,C,D,X,Y;
  for(int j=0;j<${BN};j++)if(j==a){B=bn[j];C=bn[j+1];A=j>0?bn[j-1]:2.*B-C;D=j<${BN-1}?bn[j+2]:2.*C-B;X=mix(bx[j],bx[j+1],u);}
  vec3 q=.5*(2.*B+(C-A)*u+(2.*A-5.*B+4.*C-D)*u*u+(3.*B-A-3.*C+D)*u*u*u),T=.5*((C-A)+2.*(2.*A-5.*B+4.*C-D)*u+3.*(3.*B-A-3.*C+D)*u*u);T=normalize(T);X=normalize(X-T*dot(X,T));Y=cross(X,-T);
  float ex=p.y>0.?p.y:min(0.,p.y+${BL.toFixed(3)});return q-T*ex+X*p.x+Y*p.z;}
 return p;}
void main(){vO=position;vC=color;vK=aK;vU=uv;vec3 p=position,n=normal;if(kind==1.||kind==5.){vec3 a=normalize(abs(n.y)<.9?cross(vec3(0,1,0),n):cross(vec3(1,0,0),n)),b=cross(n,a);vec3 q=dfm(p);n=normalize(cross(dfm(p+a*.004)-q,dfm(p+b*.004)-q));p=q;}
 vN=mat3(modelMatrix)*n;vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FS=`varying vec3 vC,vO,vN,vW;varying vec4 vK;varying vec2 vU;uniform float kind,hz,glow,cab,time,baseY,iS;uniform vec3 haze,key,kc,amb,fw;uniform vec4 fc,dA,dB;
float h3(vec3 p){p=fract(p*.3183+vec3(.71,.113,.419));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float ln(float d,float w){float a=fwidth(d)+1e-5;return clamp((w-d)/a+.5,0.,1.)*min(1.,w*2.5/a);}
float in_(float d){return clamp(d/(fwidth(d)+1e-6)+.5,0.,1.);} // внутри, если d>0
float flake(vec2 p,float w){float r=length(p),a=atan(p.y,p.x);a=abs(mod(a+.5236,1.0472)-.5236);vec2 q=r*vec2(cos(a),sin(a));float d=q.y+max(0.,q.x-1.);
 for(int i=0;i<2;i++){float o=i==0?.42:.70,l=i==0?.36:.24;vec2 e=q-vec2(o,0.);float t=clamp(dot(e,vec2(.5,.866)),0.,l);d=min(d,length(e-vec2(.5,.866)*t));}return ln(d,w)*step(r,1.3);}
float ktop(float a){float t=min(1.,abs(a)/${KA});return .108*pow(1.-pow(t,2.4),.62)+.030*exp(-t*t*22.)+.004;}
// серебряная вышивка, метры
float orn(){vec3 p=vO;float o=0.;
 if(kind==1.){float a=atan(p.x,p.z),r=length(p.xz),v=p.y+.595,u=a*14./6.28318,x=(fract(u)-.5)*r*.4488;o=flake(vec2(x,v)/.060,.085);
   float z=abs(fract(u*2.)-.5)*.045;o=max(o,ln(abs(v-.088-z),.0045));o=max(o,ln(length(vec2((fract(u*2.+.5)-.5)*r*.2244,v-.138)),.0080));o=max(o,ln(abs(v+.074),.0040));
   vec2 g=vec2(a*8./6.28318,(p.y+.415)/.155);g.x+=.5*mod(floor(g.y),2.);if(g.y>0.&&g.y<3.)o=max(o,flake((fract(g)-.5)*vec2(r*.7854,.155)/(.046-.006*floor(g.y)),.095));return o;}
 if(kind==2.){vec2 q=vec2(abs(p.x)-.088,p.y-.150);o=flake(q/(p.z>0.?.036:.044),.10);q=vec2(abs(p.x)-.070,p.y-.068);return max(o,flake(q/.022,.12));}
 if(kind==3.){float a=atan(p.x,p.z),u=a*6./6.28318;o=max(flake(vec2((fract(u)-.5)*.060,p.y+.082)/.025,.11),max(ln(abs(p.y+.046),.003),ln(abs(p.y+.118),.003)));return o;}
 if(kind==4.){float a=atan(p.x,p.z),u=a*4./6.28318;return flake(vec2((fract(u)-.5)*.095,p.y+.110)/.032,.10);}
 if(kind==6.){float a=atan(p.x,-p.z);return max(flake(vec2(a*.105,p.y-.262)/.034,.10),flake(vec2((abs(a)-1.0)*.105,p.y-.250)/.026,.10));}
 return 0.;}
float kok(){float x=vU.x-.5,h=vU.y-.02,a=x/.115,o=flake(vec2(x,h-.066)/.046,.075);o=max(o,flake(vec2(abs(x)-.074,h-.050)/.030,.095));o=max(o,flake(vec2(abs(x)-.122,h-.030)/.019,.11));
 o=max(o,ln(abs(h-ktop(a)+.013),.0021));float u=abs(fract(x/.0165)-.5);return max(o,ln(length(vec2((u)*.0165,h-.019)),.0034));}
// лицо: p в единицах живой головы. fc: улыбка, рот открыт, брови, моргание
vec3 face(vec3 c,vec3 P,out float wet,out float gl){vec2 p=P.xy;float X=abs(p.x);wet=0.;gl=0.;
 c=mix(c,vec3(.80,.16,.13),.42*smoothstep(.026,.004,length(vec2((X-.045),(p.y-.092)*1.25)))+.16*smoothstep(.012,.003,length(p-vec2(0.,.109)))*step(.09,P.z));
 c*=1.-.22*smoothstep(.026,.010,length(vec2((X-.034)*.8,(p.y-.136)*1.4)));c*=1.-.16*smoothstep(.004,.001,length(vec2((X-.0038)*1.,(p.y-.1045)*1.8)));
 // брови
 float t=(X-.034)/.021,yb=.1510+.0055*(1.-t*t)+fc.z*(-.0025+.0065*smoothstep(.6,-1.,t)),wb=.0027*(1.-.55*smoothstep(-.6,1.,t));c=mix(c,vec3(.17,.075,.028),.88*ln(abs(p.y-yb),wb)*in_(1.-abs(t)));
 // глаз: миндалина между двумя веками, наружный уголок выше
 float s=(X-.0338)/.0186,k=1.-s*s,ax=.0016*s,up=mix(.0118,-.0062,fc.w)*k*(1.+.10*s),lo=-.0082*k*(1.-.62*max(fc.x,0.)*.5);vec2 e=vec2(X-.0338,p.y-.1262-ax);
 float ins=in_(min(up-e.y,e.y-lo))*step(0.,k);
 vec3 w=vec3(.86,.88,.90)*(1.-.45*smoothstep(-.002,.0005,e.y-up+.003));vec2 q=vec2(p.x>0.?e.x:-e.x,e.y)-vec2(0.,.0012);float r=length(q);
 vec3 ir=mix(vec3(.10,.36,.72),vec3(.32,.66,.92),smoothstep(.002,-.006,q.y))*(.75+.35*n3(vec3(atan(q.y,abs(q.x))*7.,r*200.,1.)));w=mix(w,ir,ln(r,.0084));w=mix(w,vec3(.02,.06,.15),ln(abs(r-.0082),.0008));w=mix(w,vec3(.004,.005,.008),ln(r,.0042));
 w*=mix(1.,.55,smoothstep(-.0045,0.,e.y-up));gl=max(ln(length(q-vec2(.0030,.0036)),.0021),.6*ln(length(q+vec2(.0030,.0034)),.0011))*ins;w=mix(w,vec3(.95),gl);
 c=mix(c,w,ins);wet=ins;
 float la=in_(k+.10);c=mix(c,vec3(.020,.010,.008),la*ln(abs(e.y-up-.0006-.0010*max(s,0.)),.0014+.0010*smoothstep(-.6,1.,s)));
 vec2 wg=vec2(e.x-.0178,e.y-.0008-(e.x-.0178)*.75);c=mix(c,vec3(.020,.010,.008),ln(abs(wg.y),.0011)*in_(.0048-abs(wg.x-.0030)));
 c=mix(c,vec3(.30,.10,.07),.55*in_(k)*ln(abs(e.y-up-.0042),.0006)*(1.-fc.w));c=mix(c,vec3(.24,.08,.06),.55*in_(k)*ln(abs(e.y-lo),.0006));
 // рот
 float m=p.x/.0262,mk=1.-m*m,ym=.0672+.0078*fc.x*m*m,op=.0125*fc.y,lw=ym-op*mk*(1.+.25*mk),uL=ym+.0034*mk*(1.+.35*smoothstep(.0,.35,abs(m))),lL=lw-.0044*mk;
 float in1=in_(k<-9.?0.:mk*.01)*step(.07,P.z);float li=in_(min(uL-p.y,p.y-lL))*in1,mo=in_(min(ym-p.y,p.y-lw))*in1*step(.03,fc.y);
 vec3 lp=vec3(.62,.060,.085)*(1.+.35*smoothstep(.0,.0045,p.y-lL)*step(p.y,lw));c=mix(c,lp,li*.92);vec3 in2=mix(vec3(.16,.012,.018),vec3(.80,.80,.78),in_(p.y-ym+min(.0046,op*.55)));c=mix(c,in2,mo);
 c=mix(c,vec3(.20,.018,.026),in1*(1.-mo)*.85*ln(abs(p.y-ym),.0007));c=mix(c,vec3(.45,.12,.09),.5*smoothstep(.0040,.0010,length(vec2(X-.0278,p.y-.0678-.0078*fc.x)))*step(.06,P.z));
 return c;}
void main(){if(kind==1.&&dot(dA.xyz,vW)+dA.w>0.&&dot(dB.xyz,vW)+dB.w<0.)discard; // подол не лезет сквозь дверь
 vec3 N=normalize(vN),V=normalize(cameraPosition-vW),c=vC;float hh=clamp((vW.y-baseY)*iS,0.,1.3),front=gl_FrontFacing?1.:0.;if(front<.5)N=-N;
 float hair=step(vK.y,-.0008),fur=vK.y>0.?clamp(vK.y/.006,0.,1.):0.,skin=0.,wet=0.,gl=0.;vec3 E=vec3(0.);
 float px=length(fwidth(vO));
 // мех: слои с просветами, вдали сливаются
 float fn=.5;if(fur>.05){vec3 fp=vO*250.;float aa=clamp(1.6-px*200.,0.,1.);fn=mix(.5,n3(fp),aa);float f=vK.w/max(abs(vK.y),1e-4);if(f>.01){float q=mix(.5,n3(fp+7.),aa);if(q<.18+f*.62)discard;}c*=mix(1.,.80+.22*f+.30*(fn-.5),fur);}
 float sil=0.;if(vK.x>4.){float ph=fract(vK.x),tw=.45+.55*smoothstep(-.3,.7,sin(time*(1.8+ph*1.7)+ph*40.));E=vC*(.15+3.6*glow*tw);}
 else if(vK.z>.2&&front>.5){float o=0.;
  if(kind==6.&&vU.x>.01&&vU.y>.01){o=kok();c*=1.-.35*smoothstep(.03,.0,vU.y-.02);}
  else if(vK.z>.85)o=orn();
  else if(kind==6.&&vK.z<.4&&vO.z>.03&&hair<.5){c=face(c,vO/${HS.toFixed(2)},wet,gl);}
  else if(kind==3.&&vK.z>.45&&vK.z<.55)o=-flake(vec2(vO.z-.003,vO.y+.262)/.032,.12);
  if(o<0.)c=mix(c,vec3(.05,.22,.62),-o);else{c=mix(c,vec3(.80,.88,.96),o);sil=o;}
  if(kind==6.&&vK.z<.4)skin=1.;
  // блёстки: мелкие вблизи, крупные редкие видны и с дороги
  if(vK.z>.6){for(int i=0;i<2;i++){float S=i==0?46.:17.;vec3 g=vO*S,ce=floor(g);float h=h3(ce+float(i)*31.);if(h>.55){vec3 of=vec3(h3(ce+3.),h3(ce+5.),h3(ce+9.))*.5+.25;float d=length(g-ce-of)/S,rr=max(i==0?.0022:.0030,px*.42);
    float sp=pow(.5+.5*sin(dot(V,vec3(h,of.x,of.y)*60.-20.)+time*(1.+h)+h*90.),i==0?6.:10.);E+=vec3(.75,.90,1.)*sp*smoothstep(rr*1.5,rr*.5,d)*(dot(kc,vec3(.6))+glow*1.25)*(i==0?clamp(1.3-px*220.,0.,1.):1.);}}}
 }
 // прядь: тонкие нити вдоль роста
 if(hair>.5){float aa=clamp(1.5-px*220.,0.,1.),st=mix(.5,n3(vO*vec3(520.,34.,520.)+vec3(sin(vO.y*50.)*2.)),aa);c*=.72+.56*st;fn=st;}
 if(vK.x<4.){float b=hair>.5?fn*.0009:fur>.05?fn*.0022:vK.z>.4?(n3(vO*170.)*.0008+sil*.0012):0.;b*=clamp(1.5-px*150.,0.,1.);
  vec3 sx=dFdx(vW)*iS*${TALL},sy=dFdy(vW)*iS*${TALL},r1=cross(sy,N),r2=cross(N,sx);float dt=dot(sx,r1);vec3 g=sign(dt)*(dFdx(b)*r1+dFdy(b)*r2);N=normalize(abs(dt)*N-g+N*1e-12);}
 vec3 L=normalize(key);float nl=dot(N,L),nv=max(dot(N,V),0.),w=.30+.35*fur+.30*skin;float df=mix(max(nl,0.),pow(nl*.5+.5,2.),w);
 vec3 I=kc*df+amb*(.80+.36*N.y);
 // ночь: тёплый отсвет дороги спереди снизу, холодный свет луны сверху и сзади, чтобы спина читалась
 vec3 gd=normalize(fw*.85-vec3(0.,.42,0.));float gn=dot(N,gd);I+=glow*vec3(1.,.60,.32)*(.95*pow(gn*.5+.5,2.)+.45*max(gn,0.))*mix(1.05,.66,smoothstep(.05,1.,hh));
 vec3 bd=normalize(vec3(0.,.8,0.)-fw*.75);float bl=dot(N,bd);I+=glow*vec3(.40,.60,1.)*.42*pow(max(bl*.5+.5,0.),2.);
 // в салоне: плафон под крышей, тёплый свет ложится на шапки и плечи
 if(cab>0.)I+=cab*vec3(1.,.64,.33)*(.30+.70*pow(clamp(dot(N,normalize(vec3(0.,1.,0.)+fw*.30))*.5+.5,0.,1.),1.6)+1.*max(0.,-dot(N,fw)));
 float fr=pow(1.-nv,3.);vec3 o=c*I;if(skin>.5)o+=c*vec3(.30,.05,.02)*(1.-nv)*(kc*.35+glow*.25);
 o+=fr*(amb*.55+kc*.10*smoothstep(-.4,.6,nl)+glow*vec3(.13,.20,.34))*(.35+.65*fur)*front*(1.-.6*skin);
 float ro=clamp(vK.x,.05,1.);ro=mix(ro,.22,max(sil,wet));float sp=mix(260.,6.,sqrt(ro));vec3 H=normalize(L+V),H2=normalize(gd+V),H3=normalize(bd+V);float ks=mix(.5,.03,ro)*(hair>.5?0.:1.);
 if(vK.x<4.){vec3 s=kc*pow(max(dot(N,H),0.),sp)*step(0.,nl)+glow*(vec3(1.,.62,.34)*.6*pow(max(dot(N,H2),0.),sp)+vec3(.5,.7,1.)*.45*pow(max(dot(N,H3),0.),sp));o+=ks*s;
  // волосы: блик поперёк пряди
  if(hair>.5){vec3 T=normalize(vec3(0.,1.,0.)-N*N.y+1e-4);float a=1.-pow(dot(T,H),2.),b=1.-pow(dot(T,H2),2.),d=1.-pow(dot(T,H3),2.);o+=c*(.4+fn)*(kc*.55*pow(max(a,0.),24.)*smoothstep(-.2,.5,nl)+glow*(vec3(1.,.66,.40)*.40*pow(max(b,0.),20.)*max(gn,0.)+vec3(.55,.72,1.)*.42*pow(max(d,0.),16.)*max(bl,0.)));}}
 E+=gl*(kc*.25+glow*.30);if(front<.5)o*=.35;
 o+=E;float f=1.-pow(max(1.-hz,0.),1.+5.5*exp(-hh*5.5));o=mix(o,haze,clamp(f,0.,1.)*(vK.x>4.?.75:1.));gl_FragColor=vec4(min(o,vec3(4.)),1.);}`;


// ================= НОВОЕ ТЕЛО из Blender: одна сетка на шубу, одна на остальное; кости, позы и точки рук прежние
const SG=window.SNEG_GEO&&!/[?&]people=old/.test(location.search)?window.SNEG_GEO:null;
const EYE=[.0362,.1560,.0546],RE=.0262,YMO=.1080,HROOT=[0,.061,-.112],DY=-.014,SHN=3,NJ=8; // центр глаза, радиус, корень косы (от шеи), слои меха, суставы
const TX={};let GN=null;
if(SG){const SM=matchMedia('(pointer:coarse)').matches;for(const k of['d','n','o']){const t=TX[k]=new THREE.Texture();t.flipY=false;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;const im=new Image();im.onload=()=>{let p=im;if(SM&&k!=='d'){p=document.createElement('canvas');p.width=im.width/2;p.height=im.height/2;p.getContext('2d').drawImage(im,0,0,p.width,p.height)}t.image=p;t.needsUpdate=true;TX.n_=(TX.n_||0)+1};im.src=SG.tex[k]}}
function buildN(){if(GN)return GN;const t0=performance.now(),bin=(s,T)=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new T(a.buffer)};
  GN=SG.g.map(D=>{const n=D.n,p=bin(D.p,Int16Array),m=bin(D.m,Int8Array),j=bin(D.j,Uint8Array),f=bin(D.f,Int8Array),s=bin(D.s,Int8Array),q=bin(D.q,Int8Array),u=bin(D.u,Uint16Array),I=bin(D.i,Uint16Array);
    // мех: те же вершины ещё три раза, длину даёт шейдер
    const fv=[],mp=new Int32Array(n);for(let i=0;i<n;i++)if(f[i*4+3]>0){mp[i]=fv.length;fv.push(i)}const c=n+fv.length*SHN,P=new Float32Array(c*3),N=new Int8Array(c*4),J=new Uint8Array(c*4),F=new Int8Array(c*4),S=new Int8Array(c*4),Q=new Int8Array(c*4),U=new Uint16Array(c*2);
    const put=(o,i,h)=>{for(let k=0;k<3;k++){P[o*3+k]=p[i*3+k]/16000;N[o*4+k]=m[i*3+k];S[o*4+k]=s[i*3+k];Q[o*4+k]=q[i*3+k]}for(let k=0;k<4;k++){J[o*4+k]=j[i*4+k];F[o*4+k]=f[i*4+k]}S[o*4+3]=h;U[o*2]=u[i*2];U[o*2+1]=u[i*2+1]};
    for(let i=0;i<n;i++)put(i,i,0);const ix=Array.from(I);for(let h=1;h<=SHN;h++){const o=n+(h-1)*fv.length;fv.forEach((i,k)=>put(o+k,i,Math.round(127*h/SHN)));for(let t=0;t<I.length;t+=3)if(f[I[t]*4+3]>0)ix.push(o+mp[I[t]],o+mp[I[t+1]],o+mp[I[t+2]])}
    const g=new THREE.BufferGeometry(),A=(k,a,z,w)=>g.setAttribute(k,new THREE.BufferAttribute(a,z,w));A('position',P,3);A('normal',N,4,true);A('uv',U,2,true);A('aJ',J,4,false);A('aF',F,4,true);A('aS',S,4,true);A('aQ',Q,4,true);g.setIndex(new THREE.BufferAttribute(new Uint16Array(ix),1));g.boundingSphere=new THREE.Sphere(new V3(0,.9,0),1.6);return g});ms=performance.now()-t0;return GN}
// вещества: 0 сукно, 1 мех, 2 волосы, 3 кожа, 4 глаз, 5 варежка, 6 сапожок, 7 ресницы, 8 зубы, 9 пуговица, 10 лента, 27 бровь
// суставы: 0 пояс (таз и грудь), 1 голова, 2-3 глаза, 4-5 локти, 6-7 щиколотки, 8 коса
const VN=`attribute vec4 aJ,aF,aS,aQ;varying vec3 vO,vN,vW,vL;varying vec4 vK;varying vec2 vU;
uniform float kind,pelY,seat,rf;uniform vec4 lgL,lgR,sw,qA[${NJ}],qB[${NJ}],ex,bw;uniform vec3 pJ[${NJ}],bn[${BN+1}],bx[${BN+1}];uniform vec2 ld;uniform float lgv,vh;
vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
`+VS.slice(VS.indexOf('// подол идёт'),VS.indexOf(' if(kind==5.)'))+` return p;}
vec3 brd(vec3 p){`+VS.slice(VS.indexOf('float t=clamp(-p.y/'),VS.indexOf(' return p;}\nvoid main'))+`
void main(){vec3 p=position,n=normal;int j=int(aJ.x+.5);float w=aJ.y/255.,sh=(.18+.82*(1.-pow(1.-aS.w,1.6)))*.0254*max(aF.w,0.);vO=position;vU=uv;vK=vec4(aJ.z,aJ.w/255.,aS.w,max(aF.w,0.));vL=vec3(0.);
 if(j==0){vec3 a=normalize(abs(n.y)<.9?cross(vec3(0,1,0),n):cross(vec3(1,0,0),n)),b=cross(n,a);if(p.y<.0){vec3 q=dfm(p);n=normalize(cross(dfm(p+a*.004)-q,dfm(p+b*.004)-q));p=q;}p+=n*sh;p.y-=${BELT.toFixed(2)};}
 else if(j==8){vec3 a=normalize(abs(n.y)<.9?cross(vec3(0,1,0),n):cross(vec3(1,0,0),n)),b=cross(n,a),q=brd(p);n=normalize(cross(brd(p+a*.004)-q,brd(p+b*.004)-q));p=q;}
 else{if(j==1){float s=p.x<0.?-1.:1.;
   if(aF.x!=0.){float g=aF.x*(aF.x>0.?ld.x:ld.y),c=cos(g),d=sin(g);vec2 e=p.yz-vec2(${EYE[1]},${EYE[2]});p.yz=vec2(c*e.x-d*e.y,d*e.x+c*e.y)+vec2(${EYE[1]},${EYE[2]});n.yz=vec2(c*n.y-d*n.z,d*n.y+c*n.z);
     // закрытое веко: растянутая кромка красится в цвет кожи, ресницы выходят из-под неё наружу
     float cw=clamp(ld.x,0.,1.);vec3 ec=normalize(p-vec3(s*${EYE[0]},${EYE[1]},${EYE[2]}));if(aJ.z<6.5&&aF.x>0.){vK.w=smoothstep(.2,.9,cw)*smoothstep(.0,.25,aF.x);vL=ec;n=normalize(mix(n,ec,vK.w*.6));}}
   float m=smoothstep(-.012,.012,position.x),rs=aJ.z>6.5&&aJ.z<7.5?1.:0.;p+=aS.xyz*.0100*(rs>.5?.72*smoothstep(.18,.70,length((modelViewMatrix*vec4(0.,1.45,0.,1.)).xyz)/projectionMatrix[1][1])*(1.-clamp(ld.x,0.,1.))+.42*smoothstep(.0050,.0090,length(aS.xyz)*.01)*smoothstep(.20,.40,ld.x)*(1.-smoothstep(.50,.68,ld.x)):mix(ex.y,ex.x,m))/* посреди моргания крайние ресницы короче: иначе чёрная черта торчит за уголок. Ресницы издали короче и сливаются в мягкую линию, без точек */+aQ.xyz*.0100*(aJ.z>6.5&&aJ.z<7.5?2.*min(1.,ld.x*ld.x):ex.z);if(rs>.5)p.y-=.0070*length(aS.xyz)*smoothstep(.30,.52,ld.x)*(1.-smoothstep(.62,.95,ld.x));/* на полпути века ресницы смотрят прямо в камеру и сошлись бы в черту: чуть опускаем концы раньше */
   if(ex.w>0.&&aJ.z<3.5){vec3 e=(position-vec3(0.,${YMO},.085))/vec3(.031,.019,.040);float g=exp(-dot(e,e))*ex.w,u=min(1.,abs(position.x)*46.);p.x*=1.-.68*g;p.z+=.0105*g*(1.-.4*min(1.,position.x*position.x*2500.));p.y-=g*(.0092*u*u-.0036*(1.-u*u)*clamp((position.y-${YMO})*600.,-1.,1.));}else if(aJ.z>7.5&&aJ.z<8.5){float h=max(0.,ex.w);float z=(1.-smoothstep(-.42,-.28,ex.z));p.z-=.014*h+.0115*z;float y=smoothstep(.22,.55,h);vK.w=max(min(1.,y*2.2),z);p.y+=.0100*y+.0090*z-uv.y*min(.0024,max(0.,1.5*length((modelViewMatrix*vec4(0.,1.45,0.,1.)).xyz)/(projectionMatrix[1][1]*vh)-.0012));/* вдали полоска зубов не тоньше полутора точек */p.x*=1.-.3*h;}
   vec2 q=mix(bw.zw,bw.xy,m);p.y+=(1.-rs)*.0045*(aF.y*q.x+aF.z*q.y);p.x-=(1.-rs)*s*.0022*aF.y*max(-q.x,0.);}
  p+=n*sh;}
 if(j<8){vec4 a=qA[j],b=qB[j];if(dot(a,b)<0.)b=-b;vec4 q=normalize(mix(a,b,w));if(j==2||j==3)vL=qr(vec4(-qA[1].xyz,qA[1].w),qr(q,p));p=qr(q,p)*((j==6||j==7)?lgv:1.)+pJ[j];n=qr(q,n);
  if(j==2||j==3)vU=qr(vec4(-q.xyz,q.w),normalize(-(modelViewMatrix*vec4(p,1.)).xyz*mat3(modelViewMatrix))).xy;} // у глаза vU: взгляд камеры в его осях
 // место точки считаем от камеры (modelViewMatrix собрана на процессоре): в мировых координатах за 4 км дороги шаг точности полмиллиметра, и брови рвались о кожу. vW: от камеры, оси мира
 vN=mat3(modelMatrix)*n;vec3 W=(modelViewMatrix*vec4(p,1.)).xyz;vW=W*mat3(viewMatrix);if(j==1&&aJ.z>6.5&&aJ.z<7.5){vec3 e=-vW,o=vec3(0.);float z=length(e),k=length(modelMatrix[1].xyz),g=2.*z/(projectionMatrix[1][1]*vh);e/=z;
  if(aF.z<-.5){vec3 a=cross(normalize(vN),e);a/=max(length(a),.05);float h=abs(aF.y)*.0013*k,x=max(h,.62*g);o+=a*sign(aF.y)*(x-h);vK.y=0.;vK.z=2e-4;vK.w=pow(h/x,.6);vN=normalize(e+vec3(0.,.4,0.));}// подводка: кромка не тоньше точки экрана, иначе вдали она пунктиром
  else if(aF.z>0.||aF.y!=0.){vec3 a=cross(normalize(vN),e);a/=max(length(a),.05);float h=abs(aF.y)*.0013*k,x=max(h,max(.62*g,.0014*k*smoothstep(.0009,.0017,g/k))*min(1.,h*1e5));o+=a*sign(aF.y)*x;vK.y=sign(aF.y);vK.z=aF.z;vK.w=h>0.?min(1.,h/x):.25;vN=normalize(e+vec3(0.,.4,0.));}
  else{vK.y=0.;vK.w=1.;}
  o+=e*k*(.0006+.0042*smoothstep(.1,.7,ld.x));vW+=o;W+=mat3(viewMatrix)*o;} // ресницы чуть ближе к камере по лучу: на экране место то же, веко их не прячет. Ширину волоска ставим лицом к камере и не тоньше точки экрана, лишнее гасим цветом; издали соседние волоски сходятся в мягкую полоску, а не в ряд точек
 gl_Position=projectionMatrix*vec4(W,1.);}`;
const FN=`#define SHEY mix(.90,.30,clamp(glow,0.,1.))
varying vec3 vO,vN,vW,vL;varying vec4 vK;varying vec2 vU;uniform sampler2D tD,tN,tO;uniform float kind,hz,glow,cab,time,baseY,iS,pup,pao;uniform vec3 haze,key,kc,amb,fw;uniform vec4 dA,dB;uniform vec2 ld;
`+FS.slice(FS.indexOf('float h3(vec3 p)'),FS.indexOf('float ln('))+`float ln(float d,float w){float a=fwidth(d)+1e-6;return clamp((w-d)/a+.5,0.,1.);}
void main(){if(kind==1.&&dot(dA.xyz,vW+cameraPosition)+dA.w>0.&&dot(dB.xyz,vW+cameraPosition)+dB.w<0.)discard; // подол не лезет сквозь дверь
 float cl=floor(vK.x+.5),ao=vK.y;vec3 N=normalize(vN),V=normalize(-vW);float hh=clamp((vW.y+cameraPosition.y-baseY)*iS,0.,1.3),front=gl_FrontFacing||cl==7.||cl==3.&&dot(N,V)>0.?1.:0.;/* у кожи узкий треугольник при гримасе выворачивается: лицо или изнанка решает настоящая нормаль, иначе он светится чёрной чёрточкой */if(front<.5&&cl!=2.)N=-N;
 if(front<.5&&(cl==10.||cl==1.&&vK.z>.01))discard;float fur=cl==1.?1.:0.,hair=cl==2.?1.:0.,skin=cl==3.?1.:0.,cloth=cl==0.||cl==10.||cl==5.?1.:0.,sil=0.,ro=.8,fn=.5,mt=0.,lp=0.,zu=0.;vec3 c=vec3(.5),E=vec3(0.),St=vec3(0.),zs=vec3(0.);float px=length(fwidth(vO));
 vec3 p0=dFdx(vW),p1=dFdy(vW);float pz=1.41*length(p0-V*dot(V,p0))*length(dFdx(vO))/max(length(p0),1e-7);/* точка экрана на этом расстоянии, от наклона поверхности не зависит */
 if(cl==0.||cl==2.||cl==3.||cl==5.||cl==6.){c=texture2D(tD,vU,cl==3.?-1.6:0.).rgb;c*=c*(c*.3053+.6822)+.0125;vec3 o=texture2D(tO,vU).rgb;ao*=o.x;ro=o.y;if(skin>.5){lp=1.-smoothstep(.26,.40,ro);ao=mix(ao,1.,.30);ao=mix(ao,1.,vK.w*.7);if(vK.w>0.){float q=normalize(vL).y;c=mix(c,mix(vec3(.72,.38,.30),vec3(.79,.49,.395),smoothstep(-.30,.12,q)),vK.w*.62);}}
  vec3 m=texture2D(tN,vU).xyz*2.-1.;vec2 u0=dFdx(vU),u1=dFdy(vU);vec3 a=cross(p1,N),b=cross(N,p0),T=a*u0.x+b*u1.x,B=a*u0.y+b*u1.y;float d=max(dot(T,T),dot(B,B));if(skin>.5)m.xy*=(1.-vK.w)*mix(.55,1.,smoothstep(.064,.084,vO.y));if(hair>.5)St=T*${(SG&&SG.hs||[1,0])[0].toFixed(3)}+B*${(SG&&SG.hs||[1,0])[1].toFixed(3)};if(front>.5&&d>0.)N=normalize((T*m.x+B*m.y)*inversesqrt(d)+N*m.z);
  if(cl==0.||cl==5.){float f=o.z;sil=clamp((f-.5)/max(fwidth(f),.02)+.5,0.,1.)*step(.02,f);c=mix(c,vec3(.80,.88,.96),sil*.93);
   // искры на снежинках
   if(sil>.1){vec3 g=vO*60.,ce=floor(g);float h=h3(ce);vec3 of=vec3(h3(ce+3.),h3(ce+5.),h3(ce+9.))*.5+.25;float q=length(g-ce-of)/60.,r=max(.0022,px*.5);E+=vec3(.75,.90,1.)*sil*pow(.5+.5*sin(dot(V,vec3(h,of.x,of.y)*60.-20.)+time*(1.+h)+h*90.),8.)*smoothstep(r*1.5,r*.5,q)*(dot(kc,vec3(.4))+glow*1.1)*clamp(1.4-px*160.,0.,1.);}}}
 else if(cl==1.){// мех: ворсинки растут от основы, в глубине темнее, вдали сливаются
  vec3 fp=vO*vec3(430.,300.,430.);float aa=clamp(1.5-px*230.,0.,1.),big=n3(vO*62.+3.);fp+=(vec3(n3(vO*90.),n3(vO*90.+5.),n3(vO*90.+9.))-.5)*5.*vK.z;fn=mix(.5,n3(fp),aa);if(vK.z>.01&&fn<(mix(.30,.08+.56*vK.z,aa)-.12*(big-.5))*mix(.35+.45*vK.z,1.,smoothstep(.0,.55,abs(dot(N,V)))))discard;if(abs(dot(N,V))<vK.z*(-.10+1.05*n3(vO*vec3(190.,150.,190.))))discard;
  c=vec3(.80,.835,.885)*mix(mix(.94,.66,aa),1.05,vK.z)*(.90+.22*(big-.2))*(.92+.16*fn);ro=.95;N=normalize(N+(vec3(n3(fp+11.),n3(fp+17.),n3(fp+23.))-.5)*.75*aa);}
 else if(cl==4.){// глаз: радужка с лучиками, тень века сверху
  vec3 d=normalize(vO);{float z=sqrt(max(.2,1.-dot(vU,vU)));zs=vec3(vU/max(length(vU),1e-4),.42*(z-1.));d=normalize(d-vec3(vU,0.)*(.115/z)*smoothstep(.62,.30,length(d.xy)));}
  float r=length(d.xy)*${RE},k=.0130;c=vec3(.77,.76,.75);c=mix(c,vec3(.74,.46,.40),.36*smoothstep(.42,.95,abs(d.x)));vec3 ir=mix(vec3(.030,.105,.260),vec3(.105,.300,.560),smoothstep(.35*k,.9*k,r+.0022*(n3(vec3(atan(d.y,d.x)*7.,2.,1.))-.5)*2.));{vec2 q=d.xy/max(length(d.xy),1e-4);ir=mix(ir,vec3(.30,.44,.52),.50*smoothstep(.72*k,.50*k,r));ir*=.66+.42*n3(vec3(q*7.,r*160.))+.34*n3(vec3(q*17.,r*90.+7.));}ir*=1.+1.5*smoothstep(.3,-1.,d.y*${RE}/k);
  c=mix(c,ir,smoothstep(k+.0006,k-.0007,r));c=mix(c,vec3(.020,.045,.075),.85*smoothstep(.0011,0.,abs(r-k+.0004)));c=mix(c,vec3(.004,.005,.007),ln(length(d.xy+zs.xy*dot(d.xy,zs.xy)*zs.z)*${RE},pup));/* сбоку зрачок и блик сжимаются меньше, чем велит наклон глаза: иначе зрачок кошачий */vec3 h=normalize(vL);{float q=.40-.62*ld.x;ao=mix(.30,1.,smoothstep(q+.03,q-.42,h.y));}ao*=1.*(1.-.35*smoothstep(.55,.88,abs(h.x)));ro=.06;skin=.35;N=normalize(vN);}
 else if(cl==27.){float a=clamp(1.5-px*260.,0.,1.),a2=clamp(1.35-px*2100.,0.,1.),h=mix(.5,n3(vec3(vU.x*40.-vU.y*12.,vU.y*2.4,5.)),a),e=min(vU.y,1.-vU.y)*2.*smoothstep(-.06,.20,vU.x)*smoothstep(1.02,.80,vU.x);h=mix(.5,h*.55+.45*n3(vec3(vU.x*95.-vU.y*22.,vU.y*2.,9.)),a);if(a2>.02&&e+(h-.5)*1.25*a2<.17*a2)discard;c=mix(vec3(.62,.34,.21),vec3(.235,.112,.050)*(.62+.76*h),smoothstep(.02,.34,e+.40*(h-.5)+.18*a));ro=.75;}
 else if(cl==7.){float t=vK.z,k=vK.w*clamp((1.-abs(vK.y))/(fwidth(vK.y)+1e-4)+.45,0.,1.)*(1.-.75*t*smoothstep(.0011,.0022,px));ao=1.;c=mix(vec3(.034,.018,.012),vec3(.110,.055,.036),t*t);c=mix(vec3(.50,.27,.20),c,mix(1.,k,step(1e-4,t+abs(vK.y))));ro=.95;}/* ресница: у корня тёмная, к кончику каштановая, край размыт в цвет века */
 else if(cl==8.){if(vK.w>.86)discard;float x=abs(vO.x)/.0225;{float q=abs(vO.x),g=min(min(q,abs(q-.0080)),min(abs(q-.0145),abs(q-.0215)));c=vec3(.90,.90,.89)*(1.-.12*smoothstep(.0010,.0002,g));}zu=1.;/* нижний край сходит в тень за две точки, без зубцов; когда вся полоска тоньше трёх точек, тени нет, иначе она рассыпается на кубики */{float f=fwidth(vU.y)+1e-5;c=mix(vec3(.34,.105,.090),c,clamp((1.-vU.y)/f/clamp((.48/f-2.)*.8,.02,2.),0.,1.));}{float k=smoothstep(.0008,.0018,px);c=mix(c,vec3(.88,.68,.62),.86*k);N=normalize(mix(N,V,.7*k));ro=max(mix(.28,.92,k),.95*vK.w);}/* полоска зубов тоньше точки экрана: цвет сводим к губе, блик гасим, белых крапин нет */{float k=smoothstep(.0019,.0034,pz);c=mix(c,mix(vec3(.20,.045,.040),vec3(.44,.115,.095),k),vK.w*vK.w);ao=max(ao,.72)*(1.-.55*x*x)*(1.-.88*vK.w*(1.-.8*k));}} // на «у» и «о» зубы уходят вверх и в тень
 else if(cl==9.){c=vec3(.62,.72,.82);ro=.16;mt=1.;}
 else{c=vec3(.200,.520,.900);ro=.45;}
 /* издали тёмная изнанка губы рассыпалась бы чёрными точками: ведём её к цвету губы, свет на ней ровный. У верхней губы раньше: тень над зубами шла пунктиром */if(skin>.5&&px>.0004&&abs(vO.x)<.0235&&abs(vO.y-${YMO})<.018){float m=vO.x/.0216,k=max(smoothstep(.0011,.0028,pz),.55*smoothstep(.0004,.0010,pz)*smoothstep(-.0006,.0008,vO.y-${YMO}-.0031*m*m))*smoothstep(.0812,.0838,vO.z+.0135*m*m);c=max(c,vec3(.62,.205,.185)*k);ao=mix(ao,1.,.85*k);N=normalize(mix(N,V,.8*smoothstep(.0011,.0026,pz)*k));/* и нутро рта вдали не чёрное, а тёмно-красное: край зубов в одну точку не рвётся */k=smoothstep(.0019,.0034,pz)*(1.-smoothstep(1.,1.13,length(vec3(vO.x,vO.y-${YMO}+.001,vO.z-.064)/vec3(.0217,.0134,.0212))))*(1.-k);c=mix(c,vec3(.44,.115,.095),.8*k);ao=mix(ao,1.,.7*k);N=normalize(mix(N,V,.8*k));}
 vec3 L=normalize(key);float nl=dot(N,L),nv=max(hair>.5?abs(dot(N,V)):dot(N,V),0.),w=.30+.35*fur+.25*skin;vec3 df=vec3(mix(max(nl,0.),pow(nl*.5+.5,2.),w));if(cl==3.||cl==27.)df=mix(vec3(max(nl,0.)),pow(vec3(nl*.5+.5),vec3(1.45,1.95,2.25)),.62);
 vec3 am=mix(amb,vec3(dot(amb,vec3(.3333)))*vec3(1.06,.98,.94)*(1.+.25*zu),max(.75*skin,.85*zu));vec3 I=kc*df*mix(1.,ao,.55)+am*mix((.80+.36*N.y)*mix(vec3(1.),vec3(1.14,1.03,.86),hair),vec3(1.22,.99,.85)*(.98+.20*N.y),max(max(skin,.7*zu),step(26.5,cl)))*mix(ao,1.,.35*skin);
 // ночь: тёплый отсвет дороги спереди снизу, холодный свет луны сверху и сзади, чтобы спина читалась
 vec3 gd=normalize(fw*.85-vec3(0.,.42,0.));float gn=dot(N,gd);if(skin>.5)gd=normalize(fw*.85-vec3(0.,.10,0.)),gn=dot(N,gd);I+=glow*mix(1.,.86,max(skin,hair))*mix(vec3(1.,.60,.32),vec3(1.,.73,.55),max(skin,step(26.5,cl)))*(.95*pow(gn*.5+.5,mix(2.,1.45,skin))+.45*max(gn,0.))*mix(1.05,.66,smoothstep(.05,1.,hh))*mix(ao,1.,.25);
 vec3 bd=normalize(vec3(0.,.8,0.)-fw*.75);float bl=dot(N,bd);I+=glow*mix(mix(vec3(.40,.60,1.),vec3(.78,.72,.66),hair),vec3(.78,.60,.53),skin)*.42*pow(max(bl*.5+.5,0.),2.)*(cl==3.?ao*ao*mix(.42,1.15,1.-nv)*(1.-.85*lp):mix(ao,1.,.25));
 // в салоне: плафон под крышей, тёплый свет ложится на шапки и плечи
 if(cab>0.)I+=cab*vec3(1.,.64,.33)*(.30+.70*pow(clamp(dot(N,normalize(vec3(0.,1.,0.)+fw*.30))*.5+.5,0.,1.),1.6)+1.*max(0.,-dot(N,fw)))*ao;
 float fr=pow(1.-nv,3.);vec3 o=c*I;if(cl==3.)o*=mix(vec3(1.),vec3(1.42,1.02,.88),1.-ao),o+=c*vec3(.30,.05,.02)*(1.-nv)*(kc*.35+glow*.25)*ao;
 o+=fr*(amb*.55+kc*.10*smoothstep(-.4,.6,nl)+glow*vec3(.13,.20,.34))*(.30+.70*fur+(cl==0.?.45:0.))*front*(1.-.6*skin)*(cl==3.?smoothstep(.22,.42,ro)*(1.-.75*smoothstep(.068,.084,vO.z)):1.)*ao*mix(vec3(1.),c*1.5+.2,.6)*mix(vec3(1.),vec3(1.60,.92,.58),step(2.5,cl)*step(cl,3.5));
 ro=clamp(mix(ro,.30,sil*.7),.05,1.);float sp=mix(mix(300.,6.,sqrt(ro)),44.,lp);vec3 H=normalize(L+V),H2=normalize(gd+V),H3=normalize(bd+V);float ks=mix(.5,.03,ro)*(1.-hair)*(1.-.62*lp)*ao+mt*.7;
 o+=ks*(kc*pow(max(dot(N,H),0.),sp)*step(0.,nl)+glow*(vec3(1.,.62,.34)*(cl==4.?.10:.6)*pow(max(dot(N,H2),0.),sp)+mix(vec3(.5,.7,1.)*.45,vec3(.55,.40,.33)*.20*ao*ao,skin)*pow(max(dot(N,H3),0.),sp)));
 if(cl==3.){float g=(1.-smoothstep(.24,.42,ro))*(1.-.85*smoothstep(.40,.72,N.y)),q=max(dot(N,normalize(V+vec3(0.,.62,0.)+normalize(L)*.35)),0.);o+=(g*.36*pow(q,34.)+.030*pow(q,9.))*ao*(kc*.55+amb*.8+glow*vec3(.95,.80,.68)+cab*vec3(.5,.34,.2));}
 // волосы: два блика вдоль настоящего волоса, белый и медовый; подложка под прядями не блестит
 if(hair>.5&&ro<.8&&dot(St,St)>0.){vec3 T=normalize(St-N*dot(St,N)*.6),q=N*(n3(vO*vec3(260.,60.,260.))-.5)*.22;vec3 T1=normalize(T+N*.10+q),T2=normalize(T-N*.12+q);
#define KK(t,h,p) pow(max(1.-dot(t,h)*dot(t,h),0.),p)
  o+=ao*(kc*smoothstep(-.3,.5,nl)*(.12*KK(T1,H,60.)+c*.50*KK(T2,H,14.))+glow*(max(gn,0.)*vec3(1.,.74,.50)*(.08*KK(T1,H2,50.)+c*.48*KK(T2,H2,12.))+max(bl,0.)*vec3(.70,.80,1.)*(.08*KK(T1,H3,44.)+c*.50*KK(T2,H3,12.)))+cab*c*.22*KK(T2,normalize(V+vec3(0.,1.,0.)),12.));}
 // живой блеск глаза: огонёк держится у зрачка с одной стороны на обоих глазах, поэтому взгляд не гаснет ни с какой точки; второй, слабый, напротив
 if(cl==4.){vec3 d=normalize(vO);vec2 b=d.xy-vec2(.130,.165);b+=zs.xy*dot(b,zs.xy)*zs.z;float g=smoothstep(.112,.070,length(b*vec2(1.,.88)))+.30*smoothstep(.120,.040,length(d.xy-vec2(-.140,-.190)));E+=vec3(1.,.97,.92)*g*step(0.,d.z)*(dot(kc,vec3(.26))+dot(amb,vec3(.30))+glow*.50+cab*.3);}
 if(cl==3.){float l=dot(o,vec3(.45,.40,.15)),t=mix(.50,.36,clamp(glow,0.,1.)),k=max(l-t,0.);o*=(min(l,t)+k/(1.+1.5*k))/max(l,1e-4);} // лицо у фар: яркость прижимается целиком, поэтому румянец и форма не выцветают в белое
 float az=0.;if(cl==3.&&pao>0.){vec3 q=(vec3(abs(vO.x),vO.y,vO.z)-vec3(.0130,.1490,.0860))/vec3(.0100,.0170,.0270);az=min(pao,1.)*smoothstep(.9,2.,length(vW));vec3 r=(vec3(abs(vO.x),vO.y,vO.z)-vec3(.0170,.1660,.0800))/vec3(.0110,.0110,.0250);az*=exp(-dot(q,q))+.48*exp(-dot(r,r))+.80*(1.-smoothstep(.060,.078,vO.y))*smoothstep(-.02,.0,vO.z);}float sh=cl==3.&&pao>1.?(pao-1.)*smoothstep(.9,2.,length(vW))*(1.-smoothstep(.066,.088,vO.y))*(1.-smoothstep(.034,.062,vO.z))*smoothstep(.10,.75,abs(dot(normalize(vN),V))):0.;/* в салоне общее затенение кадра гасит середину шеи почти дочерна, края нет: возвращаем ей свет там же */if(cl==3.){vec3 q=(vec3(abs(vO.x),vO.y,vO.z)-vec3(.0110,.1620,.0790))/vec3(.0080,.0120,.0200);az+=.36*exp(-dot(q,q));} // серое пятнышко у переносицы, видное вполоборота. А ещё обработка кадра кладёт у переносицы грязную тень, если камера дальше метра: в самом конце осветляем кожу ровно там и настолько же
 if(front<.5)o*=mix(.35,.88,hair);{vec3 k=max(o-.70,0.);o=min(o,vec3(.70))+k/(1.+1.7*k);} // яркое солнце и фары не выбеливают мех, так же у водителя
 o*=1.+vec3(.54,.43,.46)*az+vec3(1.,1.06,1.10)*SHEY*sh;o+=E;float f=1.-pow(max(1.-hz,0.),1.+5.5*exp(-hh*5.5));o=mix(o,haze,clamp(f,0.,1.));gl_FragColor=vec4(min(o,vec3(4.)),1.);}`;

// ================= ПОЗА: набор чисел, смешивается линейно
const N_=33,PX=0,PR_=3,CH=6,HD=9,FL=12,FR=17,HL=22,HR=25,RY=28,SM=29,OP=30,BR=31,ST=32;
const set=(p,i,...a)=>{for(let k=0;k<a.length;k++)p[i+k]=a[k]};
const S=x=>sin(x*PI),hump=(u,p=1.5)=>u<=0||u>=1?0:sin(PI*Math.pow(u,p)),fr=x=>x-floor(x);
function base(p,b){p.fill(0);const k=.5-.5*cos(b*2*PI);set(p,PX,0,-.030+.020*k,0);set(p,FL,.085,0,.02,0,.25);set(p,FR,-.085,0,.02,0,-.25);set(p,HL,.178,.018,.085);set(p,HR,-.178,.018,.085);p[SM]=1;p[OP]=.35}
const steps=(P,b,A)=>{P[FL+1]=A*max(0,-S(b));P[FL+3]=.3*max(0,-S(b));P[FR+1]=A*max(0,S(b));P[FR+3]=.3*max(0,S(b))};
const D=[
 // 0. руки в боки: плечи играют, коса ходит маятником
 (p,b)=>{const s=S(b),c=abs(s);set(p,PX,.055*s,-.045+.035*c,0);set(p,PR_,0,.12*s,-.13*s);set(p,CH,-.02,.28*s,.20*s);set(p,HD,-.02+.05*cos(b*2*PI),-.24*s,-.20*s);steps(p,b,.05);
  set(p,HL,.178+.006*s,.018+.02*s,.085);set(p,HR,-.178+.006*s,.018-.02*s,.085)},
 // 1. платочек: одна рука на поясе, другая кружит над головой, в середине меняются
 (p,b,q)=>{const s=S(b),w=sst(3.6,4.4,q)*sst(9,8,q),a=b*PI;set(p,PX,.05*s,-.05+.03*abs(s),0);set(p,PR_,0,.10*s,-.10*s);set(p,CH,-.04,.18*s,.10*s+.08*(1-2*w));set(p,HD,-.08,.10*s,.14*s-.12*(1-2*w));steps(p,b,.05);p[OP]=.6;
  const X=.20+.09*sin(a),Y=.655+.045*cos(a),Z=.06+.07*cos(a);set(p,HR,lerp(-X,-.178,w),lerp(Y,.02,w),lerp(Z,.085,w));set(p,HL,lerp(.178,X,w),lerp(.02,Y,w),lerp(.085,Z,w))},
 // 2. кружение: руки вразлёт, шубка колоколом; потом два притопа с хлопком
 (p,b,q)=>{const t=sst(.7,5.2,q),sp=sst(.4,1.4,q)*sst(5.8,4.9,q),z=1-sp,u=fr(b/2)*2,l=hump(u),r=hump(u-1);let a=4*PI*t;p[RY]=atan2(sin(a),cos(a));set(p,PX,.03*(r-l)*z,-.035+.025*max(l,r)+.02*sp,0);set(p,CH,-.06*sp,0,-.08*(l-r)*z);set(p,HD,-.12*sp,.1*sp,.10*(l-r)*z);p[OP]=.35+.6*sp;
  set(p,FL,lerp(.085,.06,sp),.09*l,.02,.2*l,.25);set(p,FR,lerp(-.085,-.06,sp),.09*r,.02,.2*r,-.25);const o=Math.pow(abs(S(b)),.7),x=lerp(.028,.20,o);set(p,HL,lerp(x,.46,sp),lerp(.24+.05*o,.36,sp),lerp(.30,.05,sp));set(p,HR,lerp(-x,-.46,sp),lerp(.24+.05*o,.36,sp),lerp(.30,.05,sp))},
 // 3. лебёдушка: волна через обе руки
 (p,b)=>{const s=S(b/2),c=cos(b*PI/2),k=abs(S(b));set(p,PX,.07*s,-.045+.025*k,0);set(p,PR_,0,.06*s,-.08*s);set(p,CH,-.03,.10*s,.17*s);set(p,HD,-.04,-.22*s,-.18*s);steps(p,b,.045);
  set(p,HL,.43,.32+.17*s,.10+.07*c);set(p,HR,-.43,.32-.17*s,.10-.07*c)},
 // 4. хлопки: перед собой, потом над головой, с подскоком
 (p,b,q)=>{const s=S(b/2),o=Math.pow(abs(S(b)),.75),up=sst(3.4,4.3,q)*sst(9,8.1,q);set(p,PX,.08*s,-.055+.055*o,0);set(p,PR_,.02,.10*s,-.05*s);set(p,CH,.02-.08*up,.14*s,.10*s);set(p,HD,-.02-.10*up,-.05*s,.17*s);p[OP]=.4+.5*up;steps(p,b,.07);
  const x=lerp(.028,lerp(.23,.30,up),o);set(p,HL,x,lerp(.25,.665-.07*o,up),lerp(.31-.05*o,.10-.03*o,up));set(p,HR,-x,lerp(.25,.665-.07*o,up),lerp(.31-.05*o,.10-.03*o,up))},
 // 5. бойкая: рука в небо, рука к бедру, крест-накрест
 (p,b)=>{const s=S(b),d=s*sqrt(1.15/(s*s+.15)),k=abs(cos(b*PI));set(p,PX,-.05*d,-.055+.02*k,0);set(p,PR_,.03,.24*d,.07*d);set(p,CH,-.03,-.34*d,-.10*d);set(p,HD,-.10,.16*d,.10*d);p[OP]=.75;steps(p,b,.05);
  const u=.5+.5*d,v=1-u;set(p,HR,lerp(-.17,-.27,u),lerp(.02,.68,u),lerp(.20,.10,u)+.10*u*v*4);set(p,HL,lerp(.17,.27,v),lerp(.02,.68,v),lerp(.20,.10,v)+.10*u*v*4)}];
const A_=new Float32Array(N_),B_=new Float32Array(N_),mixP=(o,a,b,t)=>{for(let i=0;i<N_;i++)o[i]=a[i]+(b[i]-a[i])*t};
function dance(P,b){const n=floor(b/8),q=b-n*8,w=sst(0,1.1,q),m=D.length,i=((n%m)+m)%m;base(P,b);D[i](P,b,q);if(w>=1)return;base(A_,b);D[(i+m-1)%m](A_,b,q+8);B_.set(P);let r=B_[RY]-A_[RY];A_[RY]+=2*PI*Math.round(r/2/PI);mixP(P,A_,B_,w)}
function wave(P,b){base(P,b);const s=S(b),t=S(b/2);set(P,PX,.03+.02*t,-.035+.035*abs(s),0);set(P,PR_,0,-.05,-.05-.03*t);set(P,CH,-.03,-.08,-.05+.06*s);set(P,HD,-.05+.04*cos(b*2*PI),0,-.10+.07*t);const a=.34+.50*s;set(P,HL,SX+sin(a)*.44,SY+cos(a)*.44,.10);steps(P,b,.03);P[OP]=.8}
function cheer(P,b){base(P,b);const u=fr(b/2)*2,a=u<1.1?u/1.1:0,j=a>0&&a<1?4*a*(1-a):0,c=u>=1.1?sin(PI*(u-1.1)/.9):0,y=.16*j;set(P,PX,0,-.03-.11*c+y,0);set(P,PR_,.08*c,0,0);set(P,CH,.08*c-.08*j,.06*S(b),.08*S(b/2));set(P,HD,-.14*j,0,.12*S(b/2));
  set(P,FL,.09+.04*j,y*.95,.02-.10*j,.6*j,.25);set(P,FR,-.09-.04*j,y*.95,.02-.03*j,.4*j,-.25);const h=lerp(.70,.55,c),x=.25+.05*sin(b*2*PI);set(P,HL,x,h,.08);set(P,HR,-x,h+.01,.12);P[OP]=1}
// говорит стоя: st.act road — показывает вдоль дороги, warn — грозит пальцем, call — зовёт; st.t: секунды фразы
function say_(P,b,t,st){base(P,b);const q=st.t||0,w=sst(0,.28,q),s=sin(q*5.2),k=st.act;set(P,PX,.012*sin(q*2.1),-.022,0);set(P,CH,.02,.05*sin(q*1.7),0);set(P,HD,-.04+.05*sin(q*6.1)*w,.07*sin(q*2.3),.05*sin(q*3.1));P[OP]=.6;
  if(k==='road'){const a=sst(.1,.55,q),c=sst(1.5,2.0,q);set(P,HR,lerp(-.178,-.50,a)+.05*s*a,lerp(.018,.40,a)+.05*sin(q*7.4)*a,lerp(.085,.12,a));set(P,HL,lerp(.178,.40,c),lerp(.018,.30,c)+.04*s*c,lerp(.085,.20,c));P[CH+1]-=.16*a*(1-c);P[HD+1]-=.30*a*(1-c)}
  else if(k==='warn'){set(P,HR,lerp(-.178,-.36,w)-.05*s*w,lerp(.018,.50,w),lerp(.085,.20,w));P[CH]+=.10*w;P[HD]+=.05*w;P[HD+2]+=.07*s*w}
  else if(k==='call'){const a=.30+.42*sin(q*9);set(P,HR,lerp(-.178,-SX-sin(a)*.44,w),lerp(.018,SY+cos(a)*.42,w),.08)}}
// скучает: локоть на колене, щека на варежке, носок отстукивает, раз в 8 долей вздох
function sit(P,b,t,h){P.fill(0);const br=.5-.5*cos(t*1.5),q=(t/7)%1,sg=sst(0,.10,q)*sst(.32,.14,q),lk=sst(.50,.56,q)*sst(.84,.76,q);set(P,PX,0,h+.105-HIP,-.03);set(P,PR_,.06,0,.02);set(P,CH,.27-.05*sg,-.08,.07);set(P,HD,.02-.07*sg+.02*br,.04+.22*lk,.26-.08*lk);
  set(P,FL,.10,0,.40,0,.22);set(P,FR,-.10,0,.36,-.32*max(0,S(b))*(1-lk),-.16);set(P,HL,.03,.015,.27);set(P,HR,-.128,.385+.006*br,.075);P[SM]=-.55;P[OP]=.22*sg;P[BR]=1;P[ST]=1}

// --- в машине. ride: сидит справа от водителя и пляшет плечами; run: бежит к двери; out: сидит на дверце, ноги в салоне, левой держится за багажник
function ride(P,b,t,h){P.fill(0);const s=S(b),c=abs(s),n=floor(b/8),q=b-n*8,m=((n%3)+3)%3,w=sst(0,.8,q)*sst(8,7.2,q);set(P,PX,.022*s,h+.105-HIP+.012*c,-.02);set(P,PR_,-.13,.10*s,-.05*s);set(P,CH,-.02,.24*s,.15*s);set(P,HD,.10+.06*cos(b*2*PI),-.20*s,-.15*s);
  set(P,FL,.09,0,.40,.10*max(0,S(b)),.12);set(P,FR,-.09,0,.38,-.30*max(0,-S(b)),-.12);
  // кулачки перед собой, хлопки, пальчиком в потолок
  const o=Math.pow(abs(S(b/2)),.8),A=[[.17,.11+.09*s,.25,-.17,.11-.09*s,.25],[lerp(.028,.17,o),.21+.02*c,.27,-lerp(.028,.17,o),.21+.02*c,.27],[.16,.06,.26,-.20,.34+.05*c,.16]][m];for(let i=0;i<6;i++)P[HL+i]=lerp([.17,.09,.25,-.17,.09,.25][i],A[i],w);P[SM]=1;P[OP]=.35;P[ST]=1}
function run(P,b,t){P.fill(0);const a=t*17,s=sin(a),c=cos(a);set(P,PX,0,-.05+.05*abs(c),0);set(P,PR_,.10,.16*s,0);set(P,CH,.14,-.30*s,0);set(P,HD,-.16,.12*s,0);set(P,FL,.075,.20*max(0,c),.26*s,.55*max(0,-s),.05);set(P,FR,-.075,.20*max(0,-c),-.26*s,.55*max(0,s),-.05);
  set(P,HL,.22,.16-.05*s,.10-.20*s);set(P,HR,-.22,.16+.05*s,.10+.20*s);P[SM]=1;P[OP]=.7}
// st.turn: -1 смотрит вперёд по ходу, 1 назад; st.act: wave, up, fist, point; st.toss: 0..1 бросок, st.sd: сторона
function sill(P,b,t,h,st){P.fill(0);const s=S(b),c=abs(s),T=st.turn||0,k=st.toss;set(P,PX,0,h+.105-HIP+.018*c,-.02);set(P,PR_,-.13,.06*s,.05*s);set(P,CH,-.06,.55*T+.10*s,.10*s);set(P,HD,-.02+.05*cos(b*2*PI),.85*T-.08*s,-.10*s);set(P,FL,.09,0,.31,.10,.10);set(P,FR,-.09,0,.27,.10,-.10);
  const y=.05*sin(t*1.7);if(st.act==='up'){set(P,HR,-.30-.05*s,.66,.06);P[HD]=-.18}else if(st.act==='fist')set(P,HR,-.24,.50+.11*S(b*2),.22+.06*S(b*2));else if(st.act==='point')set(P,HR,-.30,.40+y,.30);else{const a=.30+.42*S(b);set(P,HR,-SX-sin(a)*.44,SY+cos(a)*.42,.08)}
  set(P,HL,.17,.30,.25);P[SM]=1;P[OP]=.75;P[ST]=1;
  if(k>=0&&k<1){const w=sst(0,.22,k)*sst(1,.62,k),f=sst(0,.30,k),L=st.sd>0,X=L?lerp(-.26,-.02,f):lerp(-.12,-.55,f),Y=L?lerp(.62,.40,f):lerp(.50,.30,f),Z=L?lerp(-.10,.44,f):lerp(.26,.02,f);P[HR]=lerp(P[HR],X,w);P[HR+1]=lerp(P[HR+1],Y,w);P[HR+2]=lerp(P[HR+2],Z,w);P[CH+1]+=w*(L?.35:-.45);P[CH]+=w*(L?.22:.02);P[HD+1]+=w*(L?.15:-.5)}}

// ================= СБОРКА
function make(){const nw=!!SG,G=nw?null:build(),R=new THREE.Group(),root=new THREE.Group();R.add(root);R.name='sneg';
  const c3=(r,g,b)=>({value:new THREE.Color(r,g,b)}),v4=()=>({value:new THREE.Vector4()}),arr=()=>({value:Array.from({length:BN+1},()=>new V3())});
  const uni={haze:c3(.42,.48,.50),hz:{value:0},key:{value:new V3(.5,.6,.6)},kc:c3(1.15,1.05,.90),amb:c3(.34,.39,.45),glow:{value:0},cab:{value:0},
    time:{value:0},baseY:{value:0},iS:{value:1/TALL},fw:{value:new V3(0,0,1)},pelY:{value:HIP},rf:{value:-9},seat:{value:0},fc:{value:new THREE.Vector4(1,0,0,0)},lgL:v4(),lgR:v4(),sw:v4(),dA:v4(),dB:v4(),bn:arr(),bx:arr()};
  // виды: 0 простой, 1 шубка, 2 корпус, 3 предплечье, 4 плечо, 5 коса, 6 голова
  const M=nw?[]:[0,1,2,3,4,5,6].map(kind=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS,uniforms:{...uni,kind:{value:kind}},fog:false,lights:false,toneMapped:false,side:kind===1?THREE.DoubleSide:THREE.FrontSide,extensions:{derivatives:true}}));
  const part=(g,k,par,mir)=>{if(nw)return null;const m=new THREE.Mesh(g,M[k]);if(mir)m.scale.x=-1;m.frustumCulled=false;par.add(m);return m},node=(par,x=0,y=0,z=0)=>{const o=new THREE.Object3D();o.position.set(x,y,z);par.add(o);return o};
  const hips=node(root,0,HIP),chest=node(hips,0,BELT),neck=node(chest,0,NK,.004);hips.rotation.order=chest.rotation.order='YXZ';
  if(!nw){part(G.skirt,1,hips);part(G.torso,2,chest);part(G.head,6,neck);part(G.braid,5,R)}
  const arm=s=>{const u=node(chest,s*SX,SY,-.008),f=node(u,0,-UA);if(!nw){part(G.up,4,u,s<0);part(G.fore,3,f,s<0)}return{u,f,s,o:u.position,a:UA,b:FA,k:1}};
  const leg=s=>{const u=node(root),f=node(u,0,-TH),t=node(root);if(!nw){part(G.sh,0,f,s<0);part(G.ft,0,t,s<0)}t.rotation.order='YXZ';return{u,f,t,s,o:u.position,a:TH,b:SH,k:-1}};
  const AL=arm(1),AR=arm(-1),LL=leg(1),LR=leg(-1);
  const q4=n=>({value:Array.from({length:n},()=>new THREE.Quaternion())});
  if(nw){Object.assign(uni,{tD:{value:TX.d},tN:{value:TX.n},tO:{value:TX.o},qA:q4(NJ),qB:q4(NJ),pJ:{value:Array.from({length:NJ},()=>new V3())},ex:{value:new THREE.Vector4(.4,.4,-.4,0)},bw:v4(),ld:{value:new THREE.Vector2()},pup:{value:.0060},pao:{value:1},lgv:{value:1},vh:{value:1080}});
    buildN().forEach((g,i)=>{const m=new THREE.Mesh(g,new THREE.ShaderMaterial({vertexShader:VN,fragmentShader:FN,uniforms:{...uni,kind:{value:i?0:1}},fog:false,lights:false,toneMapped:false,side:THREE.DoubleSide,extensions:{derivatives:true}}));m.frustumCulled=false;R.add(m)})}
  // двухзвенная кость: цель T и направление сгиба pole в пространстве родителя
  const d=new V3(),pp=new V3(),E=new V3(),X=new V3(),Y=new V3(),Z=new V3(),m4=new THREE.Matrix4(),T=new V3(),pole=new V3(),up=new V3(0,1,0),ql=new THREE.Quaternion(),gm=new THREE.Matrix4(),gv=new V3();
  const ik=(l,T,pole)=>{d.copy(T).sub(l.o);let r=d.length();d.divideScalar(r||1);r=clamp(r,abs(l.a-l.b)+.03,(l.a+l.b)*.9985);pp.copy(pole).addScaledVector(d,-pole.dot(d)).normalize();
    const ca=clamp((l.a*l.a+r*r-l.b*l.b)/(2*l.a*r),-1,1),al=Math.acos(ca),be=PI-Math.acos(clamp((l.a*l.a+l.b*l.b-r*r)/(2*l.a*l.b),-1,1));
    E.copy(d).multiplyScalar(cos(al)).addScaledVector(pp,sin(al));X.crossVectors(d,pp).multiplyScalar(l.k);Y.copy(E).negate();Z.crossVectors(X,Y);m4.makeBasis(X,Y,Z);l.u.quaternion.setFromRotationMatrix(m4);l.f.rotation.x=-be*l.k};
  const P=new Float32Array(N_),Q=new Float32Array(N_),O=new Float32Array(N_);let first=1,mode='',bl=1,bt=.55,own=0,pv=null,ry0=0,blink=2;
  const spr=()=>({x:0,v:0}),step=(s,t,k,c,dt)=>{s.v+=((t-s.x)*k-s.v*c)*dt;s.x+=s.v*dt},sp=[spr(),spr(),spr(),spr()];
  // ---- коса: цепочка точек в пространстве фигуры; чувствует пляс, ход машины и встречный ветер
  const N=uni.bn.value,BX=uni.bx.value,W=N.map(()=>new V3()),sg=BL/BN,wp=new V3(),wo=new V3(),wv=new V3(),wl=new V3(),ac=new V3(),F=new V3(),A0=new V3(),A1=new V3(),An=new V3(),D0=new V3(),C1=new V3(),C2=new V3(),C3_=new V3(),C4=new V3(),h1=new V3(),iq=new THREE.Quaternion();let bInit=0,left=0;
  // вытолкнуть точку из скруглённого конуса a→b
  const out=(p,a,b,r1,r2)=>{h1.copy(b).sub(a);const l=h1.lengthSq()||1,t=clamp(((p.x-a.x)*h1.x+(p.y-a.y)*h1.y+(p.z-a.z)*h1.z)/l,0,1),r=r1+(r2-r1)*t;h1.multiplyScalar(t).add(a);const x=p.x-h1.x,y=p.y-h1.y,z=p.z-h1.z,q=sqrt(x*x+y*y+z*z)||1e-6;if(q<r){const k=r/q;p.set(h1.x+x*k,h1.y+y*k,h1.z+z*k)}};
  const loc=(v,o,m)=>{v.applyMatrix4(o.matrix);for(let q=o.parent;q&&q!==R;q=q.parent)v.applyMatrix4(q.matrix);return v};
  function braid(dt,sc){if(nw){loc(A1.set(...HROOT),neck);loc(D0.set(0,HROOT[1]-.70,HROOT[2]-.42),neck)}else{loc(A1.set(0,.030*HS,-.092*HS),neck);loc(D0.set(0,.030*HS-.55,-.092*HS-.55),neck)}D0.sub(A1).normalize();
    loc(C1.set(0,.0,-.0),chest);loc(C2.set(0,.27,-.010),chest);loc(C3_.set(0,.325,.0),chest);loc(C4.set(0,-.02,0),hips);X.set(1,0,0).applyQuaternion(neck.quaternion).applyQuaternion(chest.quaternion).applyQuaternion(hips.quaternion).applyQuaternion(root.quaternion);
    const e=R.matrixWorld.elements;R.getWorldQuaternion(iq).invert();wp.set(e[4]*1.3+e[12],e[5]*1.3+e[13],e[6]*1.3+e[14]);
    if(!bInit){bInit=1;for(let i=0;i<=BN;i++){N[i].copy(A1).addScaledVector(up,-sg*i);N[i].z-=.05;W[i].copy(N[i])}wo.copy(wp);wv.set(0,0,0);A0.copy(A1)}
    if(dt>0){F.copy(wp).sub(wo).divideScalar(dt);wo.copy(wp);if(F.length()>70)F.copy(wv).multiplyScalar(0);ac.copy(F).sub(wv).divideScalar(max(dt,.05)).clampLength(0,14);wv.addScaledVector(ac,min(1,dt/.05)*.05);
      ac.applyQuaternion(iq);wl.copy(wv).applyQuaternion(iq);const v=wl.length(),wd=u.wind??1,gs=v*.16*wd,t=uni.time.value;F.set(0,-9.8,0).applyQuaternion(iq).addScaledVector(ac,-.85).addScaledVector(wl,-min(.55,v*.020)*wd);
      left=min(left+dt,.1);const h=1/120,n=floor(left/h);left-=n*h;const dmp=.978;
      for(let k=1;k<=n;k++){An.lerpVectors(A0,A1,k/n);
        for(let i=1;i<=BN;i++){const p=N[i],o=W[i],q=i/BN,x=p.x,y=p.y,z=p.z,w=t+k*h;p.x+=(x-o.x)*dmp+(F.x+gs*q*sin(w*7.3-i*.8)+gs*.5*sin(w*12.1-i*1.3))*h*h;p.y+=(y-o.y)*dmp+(F.y+gs*.6*q*sin(w*9.1-i*1.1+1.))*h*h;p.z+=(z-o.z)*dmp+F.z*h*h;o.set(x,y,z)}
        for(let j=0;j<5;j++){N[0].copy(An);h1.copy(An).addScaledVector(D0,sg);N[1].lerp(h1,.45);
          for(let i=0;i<BN;i++){const a=N[i],b=N[i+1];h1.copy(b).sub(a);const l=h1.length()||1e-6,c=(l-sg)/l;if(i){a.addScaledVector(h1,c*.5);b.addScaledVector(h1,-c*.5)}else b.addScaledVector(h1,-c)}
          for(let i=1;i<BN-1;i++){const a=N[i],b=N[i+2];h1.copy(b).sub(a);const l=h1.length()||1e-6,m=sg*1.72;if(l<m){const c=(l-m)/l*.35;a.addScaledVector(h1,c);b.addScaledVector(h1,-c)}}
          for(let i=1;i<=BN;i++){const p=N[i];if(nw){out(p,C4,C1,.208,.137);out(p,C1,C2,.137,.146);out(p,C3_,C3_,.156,.156)}else{out(p,C4,C1,.225,.165);out(p,C1,C2,.165,.160);out(p,C3_,C3_,.168,.168)}if(u.roof!=null&&p.y<u.roof+.035)p.y=u.roof+.035}}
        N[0].copy(An)}
      if(n)A0.copy(A1)}
    // поперечная ось косы переносится вдоль неё, чтобы не перекручивало
    BX[0].copy(X);for(let i=0;i<=BN;i++){h1.copy(N[min(BN,i+1)]).sub(N[max(0,i-1)]).normalize();if(i)BX[i].copy(BX[i-1]);BX[i].addScaledVector(h1,-BX[i].dot(h1)).normalize()}}
  // ---- кости → суставы шейдера, всё в осях фигуры
  const qh=new THREE.Quaternion(),qg=new THREE.Quaternion(),ge=new THREE.Euler(),QA=nw&&uni.qA.value,QB=nw&&uni.qB.value,PJ=nw&&uni.pJ.value;
  const gq=(o,q)=>{q.copy(o.quaternion);for(let p=o.parent;p&&p!==R;p=p.parent)q.premultiply(p.quaternion);return q};
  function skin(){for(const l of[AL,AR,LL,LR])for(const o of[l.u,l.f])o.updateMatrix();
    gq(hips,QA[0]);gq(chest,QB[0]);loc(PJ[0].set(0,0,0),chest);gq(neck,QA[1]);QB[1].copy(QA[1]);loc(PJ[1].set(0,DY,0),neck);
    for(const i of[0,1]){loc(PJ[2+i].set(i?-EYE[0]:EYE[0],EYE[1]+DY,EYE[2]),neck);qg.setFromEuler(ge.set(fc.gp,fc.gy+(i?.03:-.03),0,'YXZ'));QA[2+i].copy(QA[1]).multiply(qg);QB[2+i].copy(QA[2+i]);
      const l=i?AR:AL,k=i?LR:LL;gq(l.u,QA[4+i]);gq(l.f,QB[4+i]);loc(PJ[4+i].set(0,0,0),l.f);gq(k.f,QA[6+i]);gq(k.t,QB[6+i]);PJ[6+i].copy(k.t.position)}
    uni.lgv.value=u.roof==null?1:0}
  // ---- лицо: улыбка слева и справа, челюсть, брови, веки, взгляд. Значения плавно идут к цели настроения
  let cb=0;/* сидит в салоне: шею там давит общее затенение кадра */const fc={sl:.5,sr:.4,j:-.4,bil:0,bol:0,bir:0,bor:0,sq:0,wd:0,gp:0,gy:0,pu:0},TG={...fc};let sacT=0,sx=0,sy=0,slyT=2,sly=0,sq0=0;const rn=k=>fr(sin((uni.time.value+k)*127.1)*43758.5453);
  function face(dt,m,st,b){const T=TG,t=uni.time.value,k=clamp(st.toss??9,0,1),nod=.5-.5*cos(b*2*PI);
    // по умолчанию: лёгкая усмешка набок
    let mood=m==='sit'?'bored':m==='cheer'?'joy':m==='run'?'joy':m==='wave'?'warm':m==='ride'?'song':m==='out'?(k<1?'joy':st.act==='fist'?'angry':(st.turn||0)>.45?'alarm':st.act==='up'?'joy':'warm'):'song';
    if(u.mood)mood=u.mood;const S_=(sl,sr,j,bil,bol,bir,bor,sq,wd)=>{T.sl=sl;T.sr=sr;T.j=j;T.bil=bil;T.bol=bol;T.bir=bir;T.bor=bor;T.sq=sq;T.wd=wd;T.pu=0};
    if(mood==='bored')S_(.10,-.12,-.50,-.1,.0,.5,.9,.34,0);else if(mood==='joy')S_(1.28,1.22,.36+.12*nod,.7,.8,.7,.8,.30,0);else if(mood==='warm')S_(.92,.80,.10+.10*nod,.5,.6,.5,.7,.20,0);
    else if(mood==='angry')S_(-.25,.35,-.20,-1.1,-.2,-1.2,.1,.32,0);else if(mood==='alarm')S_(-.34,-.28,.30,1.15,.55,1.0,.75,0,.75);else S_(.98,.78,-.24+.34*nod*(.5+.5*sin(b*.39)),.3,.3,.4,.6,.18,0);
    // хитринка: раз в несколько секунд прищур, улыбка набок и бровь вверх
    slyT-=dt;if(slyT<0){sly=sly?0:1;slyT=sly?1.5+rn(1):4+5*rn(2)}if(sly&&/song|warm|bored/.test(mood)){T.sl+=.25;T.sr-=.25;T.j-=.20;T.bor+=.85;T.bir+=.75;T.bol-=.1;T.sq+=.16}
    // говорит под свою запись
    if(TK.t>0){const A=TK.a,x=(1-TK.t/TK.d)*A.length,i=min(A.length-1,floor(x)),f=x-i,q=A[i]||[0,0,0],p=A[i-1]||[0,0,0],n=A[i+1]||[0,0,1],k=sst(0,.42,f),o=lerp(p[0],q[0],k)*(1-(.22+.78*(q[2]||0))*(1-sst(0,.24,f)))*(1-(.22+.78*(n[2]||0))*sst(.78,1,f)),s=lerp(p[1],q[1],k),w=sst(.55,1,o)*(.6+.4*sin(i*2.3));
      T.j=-.44+1.06*o;T.pu=clamp(-s*1.75,0,1);{const h=(T.sl+T.sr)*.36*(1-.7*T.pu),a=(T.sl-T.sr)*.12,e=max(s,-.10)*.9;T.sl=h+a+e;T.sr=h-a+e;T.j-=.22*T.pu}/* в речи рот почти ровный: улыбка набок остаётся только намёком */T.bil+=.40*w;T.bir+=.40*w;T.bol+=.30*w;T.bor+=.45*w;T.sq+=.05*w}
    // взгляд: короткие скачки, изредка в сторону
    sacT-=dt;if(sacT<0){sacT=.5+2.2*rn(3);const f=rn(4)<.25?1:.35;sx=(rn(5)-.5)*.62*f;sy=(rn(6)-.55)*.26*f;if(rn(7)<.3)blink=min(blink,0)}
    T.gy=clamp(sx+(m==='out'?.32*(st.turn||0):0)+(m==='sit'?.16:0),-.42,.42);T.gp=clamp(-sy+(mood==='bored'?.10:0),-.2,.24);
    const e=dt>0?1-Math.exp(-dt*11):1,g=dt>0?1-Math.exp(-dt*38):1,v=TK.t>0?1-Math.exp(-dt*26):e;for(const i in fc)fc[i]+=(T[i]-fc[i])*(i==='gp'||i==='gy'?g:i==='j'||i==='pu'?v:e);
    uni.ex.value.set(fc.sl,fc.sr,clamp(lerp(-.58,fc.j,TK.t>0?1:sst(-.24,-.04,fc.j)),-.58,.95),clamp(fc.pu,0,1));uni.bw.value.set(fc.bil,fc.bol,fc.bir,fc.bor);const bk=uni.fc.value.w>.32||blink<0?sin(PI*clamp(-blink/.16,0,1)):0;uni.ld.value.set(max(bk*1.02,clamp(fc.sq*.46+fc.gp*.8-fc.wd*.30,-.22,.8)),max(bk,clamp(.04+fc.sq*.75+.20*max(0,fc.sl),0,.8)));uni.pup.value=.0060+.0006*uni.glow.value-.0006*fc.wd}
  const HC=new V3(),clear=(T,k)=>{gv.copy(T).sub(HC);const l=gv.length()||1e-6;if(l<.195)T.addScaledVector(gv,(.195-l)/l*k)};
  const u=R.userData;u.uni=uni;u.kind='sneg';u.face=fc;u.roof=null;u.seat=.36;u.bones={hips,chest,neck};
  u.hand=o=>{R.updateWorldMatrix(true,true);return(o||new V3()).set(0,-FA-.02,.01).applyMatrix4(AR.f.matrixWorld)};
  u.update=(dt,st)=>{dt=clamp(dt||0,0,.1);const m=st&&st.mode||'dance';own+=dt*2;const b=st&&isFinite(st.beat)&&st.beat!=null?+st.beat:own;own=b;uni.time.value+=dt;if(nw)TK.step(uni.time.value);
    if(m!==mode){if(!first){Q.set(O);bl=0;bt=/ride|out|run|say/.test(m)?.32:m==='cheer'?.28:m==='sit'||mode==='sit'?.8:.5}mode=m}
    if(m==='sit')sit(P,b,uni.time.value,st&&st.seat||u.seat);else if(m==='ride')ride(P,b,uni.time.value,st.seat);else if(m==='run')run(P,b,uni.time.value);else if(m==='say')say_(P,b,uni.time.value,st);else if(m==='out')sill(P,b,uni.time.value,st.seat,st);else(m==='wave'?wave:m==='cheer'?cheer:dance)(P,b);
    if(bl<1){bl=min(1,bl+dt/bt);const r=P[RY]-Q[RY];Q[RY]+=2*PI*Math.round(r/2/PI);mixP(O,Q,P,sst(0,1,bl))}else O.set(P);
    if(st&&st.tuck){const k=st.tuck;for(const i of[FL,FR]){O[i+1]-=.24*k;O[i+2]*=1-.45*k}} // лезет через окно: ноги под себя
    root.rotation.y=O[RY];hips.position.set(O[PX],HIP+O[PX+1],O[PX+2]);hips.rotation.set(O[PR_],O[PR_+1],O[PR_+2]);chest.rotation.set(O[CH],O[CH+1],O[CH+2]);neck.rotation.set(O[HD],O[HD+1],O[HD+2]);
    for(const o of[root,hips,chest,neck])o.updateMatrix();
    for(const[l,i,j]of[[LL,FL,0],[LR,FR,1]]){l.o.set(l.s*.080,-.02,0).applyMatrix4(hips.matrix);const pt=O[i+3],yw=O[i+4];
      T.set(O[i],O[i+1]+ANK+max(0,pt)*.05+max(0,-pt)*.03,O[i+2]);d.copy(T).sub(l.o);const mx=(TH+SH)*.998;if(d.length()>mx){d.setLength(mx);T.copy(l.o).add(d)}
      pole.set(sin(yw)*.9,0,cos(yw)).applyAxisAngle(up,O[PR_+1]*.5);pole.y=.6*O[ST];ik(l,T,pole);l.t.position.copy(T);l.t.rotation.set(pt,yw,0);
      ql.copy(hips.quaternion).invert();E.set(0,-1,0).applyQuaternion(l.u.quaternion).applyQuaternion(ql);const g=j?uni.lgR.value:uni.lgL.value,a1=atan2(E.z,max(.05,-E.y)),sx=E.x;
      E.set(0,-1,0).applyQuaternion(l.f.quaternion).applyQuaternion(l.u.quaternion).applyQuaternion(ql);g.set(a1,atan2(E.z,max(.05,-E.y)),clamp(sx,-.8,.8)*.6,0)}
    uni.pelY.value=hips.position.y;uni.rf.value=u.roof==null?-9:u.roof;for(const l of[LL,LR])l.u.visible=l.t.visible=u.roof==null;uni.seat.value=O[ST];
    // локти: наружу и назад, а сидя вниз, к колену
    const s1=O[ST];pole.set(1,-.45-1.2*s1,-.55+.8*s1);T.set(O[HL],O[HL+1],O[HL+2]);
    // держится: точка u.grab в осях родителя, u.grabK — насколько рука уже там
    if(u.grab&&u.grabK>0){R.updateMatrix();gm.copy(R.matrix).multiply(root.matrix).multiply(hips.matrix).multiply(chest.matrix).invert();T.lerp(gv.copy(u.grab).applyMatrix4(gm),u.grabK)}
    // варежка и манжета не входят в шапку: ближе .195 к её середине рука отодвигается
    if(nw){HC.set(0,.255+DY,-.01).applyMatrix4(neck.matrix);clear(T,1-(u.grab&&u.grabK||0))}
    ik(AL,T,pole);pole.set(-1+.7*s1,-.45-1.2*s1,-.55+.8*s1);T.set(O[HR],O[HR+1],O[HR+2]);if(nw)clear(T,1);ik(AR,T,pole);
    // инерция подола
    const h0=hips.position;if(!pv)pv=[h0.x,h0.y,h0.z];
    if(dt>0){const k=1/dt,hx=(h0.x-pv[0])*k,hy=(h0.y-pv[1])*k,hz=(h0.z-pv[2])*k;let w=O[RY]-ry0;w-=2*PI*Math.round(w/2/PI);w*=k;pv[0]=h0.x;pv[1]=h0.y;pv[2]=h0.z;const n=Math.ceil(dt/.012),e=dt/n;for(let i=0;i<n;i++){step(sp[0],clamp(-hx*.26,-.25,.25),90,8,e);step(sp[1],clamp(-hz*.3,-.25,.25),90,8,e);step(sp[2],clamp(abs(w)*.060+max(0,-hy)*.22,0,.55),70,10,e);step(sp[3],clamp(-w*.09,-.5,.5),70,9,e)}}
    ry0=O[RY];uni.sw.value.set(sp[0].x,sp[1].x,sp[2].x,sp[3].x);
    // лицо
    blink-=dt;if(blink<-.16)blink=1.6+2.8*fr(uni.time.value*7.31);const bk=blink<0?sin(PI*min(1,-blink/.16)):0;uni.fc.value.set(O[SM],O[OP],O[BR],max(bk,.30*O[BR]));
    if(nw){face(dt,m,st||{},b);skin();cb+=((m==='ride'?1:0)-cb)*(first?1:min(1,dt*5));uni.pao.value=typeof post!=='undefined'&&post.q>0?1+cb:0;uni.vh.value=window.GAME&&GAME.R?GAME.R.domElement.height:innerHeight}
    R.updateWorldMatrix(true,true);const e=R.matrixWorld.elements,sc=hypot(e[4],e[5],e[6])||1;uni.baseY.value=e[13];uni.iS.value=1/(TALL*sc);uni.fw.value.set(e[8],e[9],e[10]).normalize();braid(dt,sc);first=0};
  u.update(0,{mode:'dance',beat:0});return R}
// речь: запись началась, раскладываем фразу на гласные и водим губами, пока звучит
const TK={t:0,d:1,a:[],hook(){if(!window.RADIO||RADIO.onVoice&&RADIO.onVoice.sn)return;const f=RADIO.onVoice;RADIO.onVoice=(t,d,v)=>{if(d&&v==='sneg')TK.say(t,d);if(f)f(t,d,v)};RADIO.onVoice.sn=1},say(t,d){const V={а:[1,0],я:[.95,.05],о:[.72,-.35],ё:[.70,-.30],у:[.38,-.55],ю:[.36,-.50],э:[.7,.1],е:[.62,.15],и:[.38,.30],ы:[.42,.15]};let m=0;TK.a=[...t.toLowerCase()].flatMap(c=>{if(V[c]){const q=[...V[c],m];m=0;return[q]}if(/[мбп]/.test(c))m=1;else if(/[вф]/.test(c))m=max(m,.6);return/[.,!?]/.test(c)?[[0,.1,1]]:[]});if(TK.a.length){TK.t=TK.d=d}}};
{let last=0;TK.step=t=>{TK.hook();const d=clamp(t-last,0,.1);last=t;if(TK.t>0)TK.t-=d}}
// mat: тот же материал для других фигур, kind 0 — без росписи
const mat=(uni,kind=0)=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS,uniforms:{...uni,kind:{value:kind}},fog:false,lights:false,toneMapped:false,extensions:{derivatives:true}});
window.SNEG={make,mat,talk:TK.say,tex:TX,neo:!!SG,get ms(){return ms}};
})();
