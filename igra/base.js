// Общая основа: математика, шейдерные вставки, материалы, сборщики сеток, загрузка сканов.
// Лево по ходу = +x, вперёд = +z, вверх = +y. Метры.
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
const sst=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
let seed=7; const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const hash=(x,y)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296};
function noise(x,y){const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);
  return lerp(lerp(hash(i,j),hash(i+1,j),f),lerp(hash(i,j+1),hash(i+1,j+1),f),g)*2-1}

// --- шейдерные вставки
const GL=`
float h2(vec2 p){p=mod(p,vec2(4096.));p=fract(p*vec2(.1031,.1030)+.137);p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
${SHEID.vn}
float fb(vec2 p){return vn(p)*.55+vn(p*2.3+7.)*.3+vn(p*5.1+3.)*.15;}
vec2 rip(vec2 p,float t){vec2 o=vec2(0.);for(int k=0;k<2;k++){vec2 q=p*(k==0?2.1:3.4)+float(k)*17.;vec2 c=floor(q);
 float r=h2(c+float(k));float T=t*(1.1+r*.6)+r*9.;vec2 e=vec2(h2(c+floor(T)),h2(c+floor(T)+5.))*.5+.25;vec2 d=fract(q)-e;float l=length(d),a=fract(T);
 float w=sin((l-a*.42)*46.)*smoothstep(.09,.0,abs(l-a*.42))*(1.-a);o+=d/max(l,.001)*w;}return o;}
`;
const U={q:{value:2},eye:{value:new THREE.Vector4(0,0,-5,0)},t:{value:0},dirt:{value:0},wind:{value:0},car:{value:new THREE.Vector4(0,-999,0,1)},carY:{value:0},cabM:{value:new THREE.Matrix4()},wip:{value:new THREE.Vector4(0,1.9,0,0)},pre:{value:99},inCab:{value:0},snow:{value:0},fall:{value:0},lv:{value:1},ln:{value:0},nt:{value:0},au:{value:0},gr:{value:new THREE.Vector4()},gt:{value:0},
 lp:{value:Array.from({length:10},()=>new THREE.Vector4())},ld:{value:Array.from({length:10},()=>new THREE.Vector4())},lc:{value:Array.from({length:10},()=>new THREE.Vector3())}};
// внутри салона нет дождя, ни луж, ни капель на объективе
const CABIN='uniform mat4 cabM;float cabin(vec3 w){vec3 l=(cabM*vec4(w,1.)).xyz;return step(abs(l.x),.72)*step(-1.8,l.z)*step(l.z,.70-max(0.,l.y-.5)*1.1)*step(-.3,l.y)*step(l.y,1.04);}\n';
// вода на машине: капли, потёки и дворники. Координаты стекла — метры: x влево, y вверх по стеклу
const WGL={c:[0,.723,.4224],n:[0,.6235,.7818],u:[0,.7818,-.6235],p:[[.571,-.248],[.059,-.251]],a0:2.93,am:1.06};
const WET=`uniform vec4 uWip;uniform float uPre;
const vec3 GC=vec3(0.,.723,.4224),GN=vec3(0.,.6235,.7818),GU=vec3(0.,.7818,-.6235);
float bow(vec2 p){return .0303-.1319*p.x*p.x-.0221*p.y-.0262*p.y*p.y;}
float arc(vec2 q,float w){float r=length(q),h=(2.93-atan(q.y,q.x))/1.06;if(r<.18||r>.658||h<-.03||h>1.02)return w;float u=acos(1.-2.*clamp(h,.001,.999))/6.28318;float g=min(fract(uWip.x-u),fract(uWip.x+u))*uWip.y;return min(w,g<uWip.z?g+uWip.w:uWip.z+uWip.w+uPre+u*uWip.y);}
float wAge(vec2 p){return arc(p-vec2(.059,-.251),arc(p-vec2(.571,-.248),99.));}
bool fan(vec2 p){vec2 a=p-vec2(.571,-.248),b=p-vec2(.059,-.251);float h=(2.93-atan(a.y,a.x))/1.06,k=(2.93-atan(b.y,b.x))/1.06,r=length(a),s=length(b);return(r>.18&&r<.658&&h>0.&&h<1.)||(s>.18&&s<.658&&k>0.&&k<1.);}
vec3 bead(vec2 p,float sc,float sd,float den,float age,float t){p*=sc;vec2 c=floor(p);float h=h2(c+sd),T=t*(.03+.05*h)+h*31.,k=floor(T),f=fract(T),on=step(1.-den,h2(c+k*.37+sd+5.));
 vec2 o=vec2(h2(c+k+sd),h2(c+k+sd+9.))*.44+.28,d=fract(p)-o;d+=(vec2(vn(p*3.+sd),vn(p*3.+sd+7.))-.5)*.10;float R=(.10+.17*h2(c+k+sd+21.))*smoothstep(0.,.06,f)*(1.-smoothstep(.9,1.,f))*smoothstep(.08,.5+2.6*h,age);
 float l=length(d),m=on*(1.-smoothstep(R*.72,R+.004,l));return vec3(d/max(R,.02)*m,m);}
vec3 trail(vec2 p,float w,float sd,float den,float age,float t){float X=p.x/w,c=floor(X),h=h2(vec2(c,sd)),v=.05+.13*h,on=step(1.-den,h2(vec2(c,sd+floor(t*v*1.2+h*9.)+3.)))*smoothstep(.7,2.4,age);
 float hd=1.-fract(t*v*1.2+h*9.),Y=fract(p.y*1.2+h*5.),dy=Y-hd,wx=(vn(vec2(p.y*17.+h*40.,c))-.5)*.5,dx=fract(X)-.5-wx*.6;dy-=step(.5,dy);dy+=step(dy,-.5);
 float R=.17+.08*h,l=length(vec2(dx,dy*w*-0.+dy/(1.2*w)*.62)),m=1.-smoothstep(R*.7,R+.02,l);float tl=(1.-smoothstep(.03,.10,abs(dx)))*smoothstep(0.,.02,dy)*(1.-smoothstep(.05,.42,dy))*.55;
 return vec3(vec2(dx/R,dy/(1.2*w)/R)*m+vec2(dx*9.,0.)*tl*(1.-m),max(m,tl))*on;}
vec3 wetGlass(vec2 p,float age,float t){vec3 a=bead(p,27.,1.,.50,age,t)+bead(p,58.,7.,.68,age*1.4,t)*.85;vec3 b=trail(p,.042,3.,.42,age,t);return mix(a,b,step(.01,b.z));}
`;
// --- снег как поверхность: одна фактура на дорогу, обочину, поле, вал и отвалы. Печём при запуске, вдали её гасят мипы, поэтому ряби нет
// uS1 — рыхлый с комками, uS2 — надутый ветром (вытянут по x). xy — наклон, z — высота, w — комки
function snowTx(){if(TX.snw1)return;const N=matchMedia('(pointer:coarse)').matches?256:512,lat={},tn=(P,Q,sd,x,y)=>{/* таблицу ищем по номеру: склейка имени на каждую точку стоила треть секунды */let L=lat[sd];if(!L){L=lat[sd]=new Float32Array(P*Q);for(let j=0;j<Q;j++)for(let i=0;i<P;i++)L[j*P+i]=hash(i+sd*131,j+sd*71)}
   const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);const a=((i%P)+P)%P,b=(a+1)%P,c=((j%Q)+Q)%Q*P,d=((c/P+1)%Q)*P;return(L[c+a]*(1-f)+L[c+b]*f)*(1-g)+(L[d+a]*(1-f)+L[d+b]*f)*g},rg=v=>1-Math.abs(2*v-1);
  const bake=(H,K,rms)=>{const D=new Uint8Array(N*N*4),X=new Float32Array(N*N),Y=new Float32Array(N*N);let m=0,q=0,s=0;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i;X[k]=H[j*N+(i+N-1)%N]-H[j*N+(i+1)%N];Y[k]=H[((j+N-1)%N)*N+i]-H[((j+1)%N)*N+i];m+=H[k];q+=H[k]*H[k];s+=X[k]*X[k]+Y[k]*Y[k]}
    const n=N*N,sd=Math.sqrt(q/n-(m/n)**2),kx=rms/Math.sqrt(s/n);m/=n;for(let k=0;k<n;k++){D[k*4]=clamp(X[k]*kx*.5+.5,0,1)*255;D[k*4+1]=clamp(Y[k]*kx*.5+.5,0,1)*255;D[k*4+2]=clamp(.5+.2*(H[k]-m)/sd,0,1)*255;D[k*4+3]=K?clamp(K[k],0,1)*255:0}
    const t=new THREE.DataTexture(D,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t};
  const A=new Float32Array(N*N),B=new Float32Array(N*N),K=new Float32Array(N*N);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=i/N,y=j/N,k=j*N+i;A[k]=.34*rg(tn(5,5,1,x*5,y*5))+.24*rg(tn(11,11,2,x*11,y*11))+.17*tn(23,23,3,x*23,y*23)+.12*tn(47,47,4,x*47,y*47)+.085*tn(97,97,5,x*97,y*97)+.055*tn(211,211,6,x*211,y*211);
    const w=tn(4,4,7,x*4,y*4),v=tn(7,7,8,x*7,y*7),r=rg(tn(4,12,9,x*4+w*1.1,y*12+w*2.6+v)),e=rg(tn(9,29,10,x*9+v,y*29+w*4));B[k]=.52*r*r+.24*e*e+.13*tn(17,53,11,x*17,y*53)+.07*tn(41,97,12,x*41,y*97)+.04*tn(151,211,13,x*151,y*211)}
  // комки: мелочи много, крупных мало
  for(let n=0;n<460;n++){const h=q=>hash(n*7+q,911+q*13),r=(2.6+13*Math.pow(h(1),4.5))*N/512,x=h(2)*N,y=h(3)*N,an=h(4)*6.28,el=.65+.35*h(5),c=Math.cos(an),s=Math.sin(an),R=Math.ceil(r*1.25);for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const u=(i*c+j*s)/r,v=(j*c-i*s)/(r*el),d=Math.sqrt(u*u+v*v)*(1+.16*Math.sin(Math.atan2(v,u)*3+n)+.07*Math.sin(Math.atan2(v,u)*7+n*2));if(d>=1)continue;const k=((y+j|0)%N+N)%N*N+((x+i|0)%N+N)%N,z=Math.min(1,(1-d*d)*1.7);A[k]=Math.max(A[k],A[k]*.6+.26+(.010+.012*h(6))*512/N*r*z*(1+.25*u));K[k]=Math.max(K[k],Math.min(1,(1-d)*3.5)*(.45+.55*h(7)))}}
  TX.snw1=bake(A,K,.36);TX.snw2=bake(B,null,.34)}
const snowU=s=>{snowTx();ZIMA.uni(s);s.uniforms.uS1={value:TX.snw1};s.uniforms.uS2={value:TX.snw2};s.uniforms.uQ=U.q;s.uniforms.uNt=U.nt;s.uniforms.uAu=U.au};
const SNGL0=/* рядом нужен GL */ZIMA.gl+`uniform sampler2D uS1,uS2;uniform float uQ,uNt,uAu;
vec4 sS_(sampler2D t,vec2 u){vec4 a=texture2D(t,u);a.xy=a.xy*2.-1.;return a;}
// рыхлый слой в точке w, метры: b=0 целина, b=1 вал и отвал (комья вместо надувов)
vec4 snL_(vec2 w,float b){const mat2 A=mat2(.115,.071,-.071,.115),B=mat2(.103,-.036,.036,.103),C=mat2(.027,.021,-.021,.027);vec4 f=sS_(uS1,w*.61),v=sS_(uS2,B*w),m=vec4(0.,0.,.5,0.),l=m;if(uQ>.5){m=sS_(uS1,A*w);m.xy=m.xy*A*7.4;l=sS_(uS2,C*w);l.xy=l.xy*C*29.;}v.xy=v.xy*B*9.2;
 return vec4(f.xy*mix(.42,.80,b)+m.xy*mix(.26,.62,b)+(v.xy*.62+l.xy*.34)*(1.-.8*b),mix(f.z*.26+m.z*.16+v.z*.36+l.z*.22,f.z*.5+m.z*.5,b),f.w);}
// цвет: во впадине холоднее и темнее, на гребне почти белый
// ручки uZs, uZw: zima.js
vec3 snC_(float h){vec3 c=mix(mix(vec3(.630,.652,.683),vec3(.475,.515,.580),uZs.y),mix(vec3(.690,.710,.736),vec3(.695,.720,.752),uZs.y),smoothstep(.22,.78,h));return mix(c,vec3(dot(c,vec3(.3,.5,.2))),uZs.x*.35);}
// вал грейдера: a — метры от оси дороги, снизу у полотна грязный. Одна окраска у ленты (weather.js) и у продавленной плитки (snow.js)
vec3 snB_(vec4 L,float a,vec2 w){vec3 c=snC_(L.z)+vec3(.11)*L.w*smoothstep(.4,.7,L.w);return mix(c,vec3(.44,.435,.43)*(.75+.5*L.z),.24*smoothstep(6.25,5.65,a+(vn(w*1.7)-.5)*.6)*smoothstep(.25,.65,vn(w*.55+7.)*.65+L.z*.35));}
// искры: точка ростом в пиксель-полтора, привязана к месту; гаснет и загорается только от смены угла, сама не мигает
float gl1_(vec2 w,mat2 J,vec3 V,float z){vec2 c=floor(w/z);float h=h2(c+41.);if(h<.87)return 0.;vec2 r=vec2(h2(c),h2(c+17.)),d=w-(c+.3+.4*r)*z;
 float D=J[0].x*J[1].y-J[0].y*J[1].x;vec2 s=vec2(J[1].y*d.x-J[1].x*d.y,J[0].x*d.y-J[0].y*d.x)/(abs(D)>1e-9?D:1e-9);float k=sin(h*911.+dot(V,vec3(r.x-.5,.3,r.y-.5))*13.);k=max(k,0.);return exp(-dot(s,s)*.85)*k*k;}
// ночью белое пятно от фар не сливается: свет мягко упирается в потолок, а бугорки возвращаем сверху. al — сколько отражает снег, h — высота бугорка
vec3 snMax_(vec3 d,float al,float h,float k){float e=max(d.r,max(d.g,d.b))/max(al,.05),x=e/.92;x*=x;return d*mix(vec3(1.),(1.+((clamp(h,.28,.8)-.5)*mix(vec3(1.05,1.,.90),vec3(1.75,1.5,1.1),uZs.y)-.06*(1.-uZs.y))*smoothstep(.15,1.,e))/sqrt(sqrt(1.+x*x)),k*uNt);}
// свет в снегу: прямой чуть теплеет, рассеянный во впадинах уходит в синеву
void snLit_(inout vec3 d,inout vec3 i,float k,float h){float m=max(d.r,max(d.g,d.b));d*=mix(vec3(1.),mix(vec3(1.),vec3(1.05,1.,.91),smoothstep(.03,.30,m)),k);i*=mix(vec3(1.),mix(mix(vec3(.96,.975,1.),vec3(.76,.83,.95),uZs.y),mix(vec3(1.02,1.02,1.015),vec3(1.09,1.08,1.06),uZs.y),smoothstep(.2,.75,h)),k);if(uNt>.01){float g_=1.-smoothstep(.0,.3,(d.r-d.b)/(d.r+1e-4))*smoothstep(.0,.6,d.g/(i.g+d.g+1e-4)),w_=mix(.40,1.,smoothstep(.0,.35,d.g/(i.g+1e-4)))*g_;/* белим то, что под луной: тень остаётся холодной, а у тёплых ламп снег и так не синий */d=mix(d,vec3(dot(d,vec3(.25,.6,.15))),uZs.x*.6*k*uNt*smoothstep(.0,.6,(d.b-d.r)/(d.b+1e-4)));i=mix(i,vec3(dot(i,vec3(.25,.55,.20)))*vec3(1.015,.985,1.01),uZs.x*.43*k*uNt*g_);i*=mix(vec3(1.),uZw,k*w_)*mix(vec3(1.),mix(mix(vec3(1.09,1.17,1.24),vec3(.76,.92,1.10),uZs.y),mix(vec3(1.17,1.23,1.27),vec3(1.24,1.31,1.34),uZs.y),smoothstep(.28,.72,h)),k*uNt)*mix(vec3(1.),mix(vec3(.90,1.08,1.),vec3(.94,1.03,1.01),uZs.x),k*uAu);vec3 t=d+i;d.g+=max(0.,min(t.r,t.b)-t.g)*.85*k*uNt;}}
// сколько света даёт искра: от фар и луны, а в тени чуть-чуть
vec3 snS_(vec3 d,vec3 i){return min(d*9.+i*2.5,vec3(1.7))*(1.+uNt*(.5+3.*smoothstep(.12,.0,d.r)));}
vec3 snT_(vec2 w){return 1.+.38*uNt*cos(w.x*9.+w.y*5.3+vec3(0.,2.1,4.2));}
float snG_(vec2 w,mat2 J,vec3 V,float vd){float l=log2(max(vd,1.5)),z=.030*exp2(floor(l)),f=smoothstep(.2,.8,fract(l));return(gl1_(w,J,V,z)*(1.-f)+gl1_(w,J,V,z*2.)*f)*smoothstep(34.,12.,vd);}
`;
const SNGL=VST.on?SNGL0.replace('uniform float uQ,uNt,uAu;','uniform float uNt,uAu;\n#define uQ 0.\n'):SNGL0;/* на дешёвой ступени картинка всегда простая: сборщик выкидывает лишнее сразу */
// любая куча снега целиком: фактура, свет, искры. a — GLSL: метры от оси дороги для грязи у полотна, 9. — чистая. Берёт место из vAirP (std с snow:0)
const snowSkin=(s,a='9.')=>{snowU(s);s.fragmentShader=GL+SNGL+s.fragmentShader.replace('#include <color_fragment>','vec4 L_=snL_(vAirP.xz,1.);mat2 J_=mat2(dFdx(vAirP.xz),dFdy(vAirP.xz));diffuseColor.rgb=snB_(L_,'+a+',vAirP.xz);').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal+(viewMatrix*vec4(L_.x,0.,L_.y,0.)).xyz);')
     // гребень вала просвечивает по краю
     .replace('#include <aomap_fragment>',`#include <aomap_fragment>\n{float vd=length(vViewPosition),e_=1.-clamp(dot(geometry.viewDir,geometry.normal),0.,1.);reflectedLight.directDiffuse=snMax_(reflectedLight.directDiffuse,dot(diffuseColor.rgb,vec3(.333)),L_.z,1.);snLit_(reflectedLight.directDiffuse,reflectedLight.indirectDiffuse,1.,L_.z);reflectedLight.directDiffuse*=1.+.35*e_*e_*e_;if(vd<34.&&uQ>.5)reflectedLight.directDiffuse+=snS_(reflectedLight.directDiffuse,reflectedLight.indirectDiffuse)*snG_(vAirP.xz,J_,geometry.viewDir,vd)*snT_(vAirP.xz);}`)};
const MATS=[]; // у этих материалов яркость отражений меняется к вечеру
// блик солнца не выжигает кадр
THREE.ShaderChunk.lights_fragment_end+='\nreflectedLight.directSpecular=min(reflectedLight.directSpecular,vec3(\n#ifdef ALPHATEST\n.03\n#else\n.7\n#endif\n));\n';
// фары: у стенок и бортов потолок освещённости, фактура остаётся; дорога и дальний свет почти не меняются
THREE.ShaderChunk.lights_pars_begin=THREE.ShaderChunk.lights_pars_begin.replace('directLight.color *= spotEffect * punctualLightIntensityToIrradianceFactor( lightDistance, spotLight.distance, spotLight.decay );',`directLight.color*=punctualLightIntensityToIrradianceFactor(lightDistance,spotLight.distance,spotLight.decay);{float u_=dot(geometry.normal,viewMatrix[1].xyz),x_=max(directLight.color.r,max(directLight.color.g,directLight.color.b))/mix(
#ifdef ALPHATEST
3.4
#else
.88
#endif
,5.+.44*lightDistance,smoothstep(.55,.95,u_));x_*=x_;directLight.color*=spotEffect/sqrt(sqrt(1.+x_*x_));}`);
// снег ложится на всё, что смотрит вверх; фонари и чужие фары светят на всё. snow — сколько снега держит материал (0 — нисколько), можно выражением GLSL
const AIRP=ZIMA.gl+`uniform float uSn,uLn;uniform vec4 uLp[10],uLd[10];uniform vec3 uLc[10];varying vec3 vAirP;
float sh_(vec3 p){p=fract(p*.3183+vec3(.71,.113,.419));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
${SHEID.sv}
vec3 lamps_(vec3 w,vec3 n,float al){vec3 o=vec3(0.);float kc=mix(
#ifdef ALPHATEST
1.5-.7*uSn
#else
(.46-.06*uSn)*mix(1.9,1.,smoothstep(.08,.30,al))
#endif
,clamp(.72/al,1.05,8.),smoothstep(.55,.95,n.y));for(int i=0;i<10;i++){if(float(i)>=uLn)break;vec3 d=uLp[i].xyz-w;float q=dot(d,d),l=sqrt(q);d/=l;float c=dot(-d,uLd[i].xyz),t=uLd[i].w;
 float k=uLp[i].w;if(t>.5&&t<1.5){float r=1./(1.+q*.05);k*=1.6/(1.+q*.012)*smoothstep(.4,3.,l);float x=k/kc;x*=x;k*=smoothstep(mix(.72,.36,r),mix(.985,.94,r),c)/sqrt(sqrt(1.+x*x));}else k*=t>1.5?1./(1.+q*.35):smoothstep(.10,.75,c)*1.7/(1.+q*.0085);o+=uLc[i]*k*(max(dot(n,d),0.)*.88+.12);}return o;}
`;
const GLNT=`// отблеск фонарей и чужих фар на льду: вытянут к нам
vec3 lampG_(vec3 w,vec3 n,vec3 v){vec3 o=vec3(0.);n=normalize(vec3(n.x*.35,n.y,n.z*.35));vec3 r=reflect(v,n);for(int i=0;i<10;i++){if(float(i)>=uLn)break;vec3 d=uLp[i].xyz-w;float q=dot(d,d);d/=sqrt(q);float t=uLd[i].w;vec3 e=normalize(vec3(r.x,mix(r.y,d.y,.75),r.z));float s=pow(max(dot(e,d),0.),90.)*pow(1.-max(-dot(v,n),0.),2.);if(t>.5&&t<1.5)s*=smoothstep(.2,.9,dot(-d,uLd[i].xyz));o+=uLc[i]*min(uLp[i].w,3.)*s/(1.+q*.004);}return min(o*.5,vec3(.6));}
`;
// ступень «встроенная видеокарта» (VST, sheid.js): тот же снег на вещах без зерна и те же лампы короче
const AIRP_V=ZIMA.gl+`uniform float uSn,uLn;uniform vec4 uLp[10],uLd[10];uniform vec3 uLc[10];varying vec3 vAirP;
${SHEID.sv}
vec3 lamps_(vec3 w,vec3 n,float al){vec3 o=vec3(0.);float up=smoothstep(.55,.95,n.y),kc=mix(
#ifdef ALPHATEST
1.5-.7*uSn
#else
(.46-.06*uSn)*mix(1.9,1.,smoothstep(.08,.30,al))
#endif
,clamp(.72/al,1.05,8.),up);for(int i=0;i<5;i++){if(float(i)>=uLn)break;vec3 d=uLp[i].xyz-w;float q=dot(d,d),l=inversesqrt(q),t=uLd[i].w,k=uLp[i].w;d*=l;float c=dot(-d,uLd[i].xyz);
 if(t>.5&&t<1.5){float r=1./(1.+q*.05);k*=1.6/(1.+q*.012)*smoothstep(.4,3.,q*l);float x=k/kc;x*=x;k*=smoothstep(mix(.72,.36,r),mix(.985,.94,r),c)*inversesqrt(sqrt(1.+x*x));}else k*=t>1.5?1./(1.+q*.35):smoothstep(.10,.75,c)*1.7/(1.+q*.0085);o+=uLc[i]*k*(max(dot(n,d),0.)*.88+.12);}return o;}
`;
// лампы по вершинам: у дешёвой ступени четыре лампы в каждой точке стоили 4 мс кадра. Листва (alphaTest) получает по вершинам весь свет: её точки перекрывают друг друга по много раз
function airFx_(s,snow,frost,own,m){const L=(a,b)=>{s.fragmentShader=s.fragmentShader.replace(a,b)},at=!!(m&&m.alphaTest>0),sw=at&&s.fragmentShader.includes('uniform vec4 uEy;');s.uniforms.uSn=U.snow;s.uniforms.uLn=U.ln;ZIMA.uni(s);s.uniforms.uLp=U.lp;s.uniforms.uLd=U.ld;s.uniforms.uLc=U.lc;
  s.vertexShader=(at?'#define ALPHATEST\n'+AIRP_V:AIRP_V.replace('uniform float uSn,uLn;','uniform float uLn;').replace(/\buSn\b/g,'1.')).replace('varying vec3 vAirP;','varying vec3 vAirP,vLm;').replace('uniform float uSn,uLn;',/uniform float [^;]*\buSn\b/.test(s.vertexShader)?'uniform float uLn;':'uniform float uSn,uLn;')+s.vertexShader.replace('#include <fog_vertex>',`#include <fog_vertex>\nvAirP=position;vLm=vec3(0.);{vec3 nV_=normalize(transformedNormal),wV_=(vec4(nV_,0.)*viewMatrix).xyz,pV_=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;${(at&&!sw||m&&m.transparent)&&m.side===THREE.DoubleSide?'if(dot(nV_,vViewPosition)<0.){nV_=-nV_;wV_=-wV_;}':''}if(uLn>.5)vLm=lamps_(pV_,wV_,.25);${at?`vSw=wV_;vSI=ambientLightColor+nebo_(wV_)*envMapIntensity*.96;
#if NUM_HEMI_LIGHTS>0
 vSI+=mix(hemisphereLights[0].groundColor,hemisphereLights[0].skyColor,.5*dot(nV_,hemisphereLights[0].direction)+.5);
#endif
 vSD=vLm;
#if NUM_POINT_LIGHTS>0
 for(int i_=0;i_<NUM_POINT_LIGHTS;i_++){vec3 c_=pointLights[i_].color;if(c_.r+c_.b<=0.)continue;vec3 d_=pointLights[i_].position+vViewPosition;float q_=dot(d_,d_),f_=pointLights[i_].distance;f_=max(0.,1.-q_/(f_*f_));vSD+=c_*(f_*f_*f_*max(0.,dot(nV_,d_)*inversesqrt(q_)));}
#endif
#if NUM_SPOT_LIGHTS>0
 if(spotLights[0].color.r>0.){GeometricContext g_;g_.position=-vViewPosition;g_.normal=nV_;g_.viewDir=vec3(0.,0.,1.);IncidentLight l_;SpotLight s_=spotLights[0];getSpotDirectLightIrradiance(s_,g_,l_);if(l_.visible)vSD+=l_.color*max(0.,dot(nV_,l_.direction));}
#endif
#if NUM_DIR_LIGHTS>0
 {vec3 d_=directionalLights[0].direction;float k_=max(0.,dot(nV_,d_));
#if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
 {vec3 q_=vDirectionalShadowCoord[0].xyz;vec2 e_=abs(q_.xy-.5);if(receiveShadow&&max(e_.x,e_.y)<.495)k_*=step(q_.z+directionalLightShadows[0].shadowBias,dot(textureLod(directionalShadowMap[0],q_.xy,0.),vec4(1./(256.*256.*256.),1./(256.*256.),1./256.,1.)*(255./256.)));}
#endif
 ${sw?'float b_=max(0.,dot(normalize(-vViewPosition),d_));b_*=b_;k_+=b_*(.10+.34*b_*b_)*(1.-.75*uSn);':''}vSD+=directionalLights[0].color*k_;}
#endif
 // свет на снегу: синева уходит, как в точке у остальных вещей. Снег почти белый, поэтому цвет вещи тут не нужен
 {const vec3 c_=vec3(.65,.69,.74);vec3 d_=vSD*c_,i_=vSI*c_;i_*=mix(vec3(1.),uZw,(1.-smoothstep(.0,.5,(d_.r-d_.b)/(d_.r+1e-4)))*d_.g/(i_.g+d_.g+1e-4));d_=mix(d_,vec3(dot(d_,vec3(.25,.6,.15))),min(1.,(uZw.x-1.)*2.)*smoothstep(.0,.6,(d_.b-d_.r)/(d_.b+1e-4)));vSI+=vSD;vSD=(d_+i_)/c_;}
`:''}}`);
  if(at){const V='varying vec3 vSw,vSD,vSI;\n';s.vertexShader=s.vertexShader.replace('void main() {','float punctualLightIntensityToIrradianceFactor(const in float a,const in float b,const in float c){return 0.;}\n#include <lights_pars_begin>\nuniform highp sampler2D directionalShadowMap[1];uniform float envMapIntensity;\n'+SHEID.nebo+V+'void main() {');s.fragmentShader=V+s.fragmentShader;
   L('#include <normal_fragment_maps>','');L('#include <lights_fragment_begin>','GeometricContext geometry;geometry.position=-vViewPosition;geometry.normal=normal;geometry.viewDir=vec3(0.,0.,1.);vec3 iblIrradiance=vec3(0.),irradiance=vec3(0.),radiance=vec3(0.),clearcoatRadiance=vec3(0.);reflectedLight.directDiffuse=mix(vSI,vSD,zn_)*material.diffuseColor;');L('#include <lights_fragment_maps>','');L('#include <lights_fragment_end>','');/* vSI весь свет, vSD он же на снегу */
   if(sw)s.fragmentShader=s.fragmentShader.replace(/\n#if NUM_DIR_LIGHTS>0\n\{float b_=[^]*?#endif\n/,'\n')}
  const nk=typeof snow==='number'&&(snow>0||!frost)&&!own;if(nk)s.uniforms.uSk={value:+snow.toFixed(2)};s.fragmentShader=(nk?'uniform float uSk;':'')+AIRP_V.slice(0,AIRP_V.indexOf('vec3 lamps_('))+'varying vec3 vLm;\n'+s.fragmentShader;
  L('#include <lights_physical_fragment>',`vec3 wN_=${at?'vSw':'normalize((vec4(normal,0.)*viewMatrix).xyz)'};float zn_=0.;${snow===0&&!nk?'':`if(uSn>.002${nk?'&&uSk>0.':''}){float sn_=smoothstep(.40,.80,wN_.y)*uSn*${nk?'uSk':'('+snow+')'};${frost?`sn_=max(sn_,uSn*(${frost}));`:''}vec3 c_=mix(vec3(.678,.711,.754),vec3(.626,.667,.728),uZs.y);diffuseColor.rgb=mix(diffuseColor.rgb,mix(c_,vec3(dot(c_,vec3(.3,.5,.2))),uZs.x*.5),sn_);zn_=sn_;roughnessFactor=mix(roughnessFactor,.93,sn_);metalnessFactor*=1.-sn_;}`}\n#include <lights_physical_fragment>`);
  if(!at)L('#include <aomap_fragment>','reflectedLight.directDiffuse+=vLm*material.diffuseColor;'+'if(zn_>.01){vec3 d_=reflectedLight.directDiffuse;reflectedLight.indirectDiffuse*=mix(vec3(1.),uZw,zn_*(1.-smoothstep(.0,.5,(d_.r-d_.b)/(d_.r+1e-4))*d_.g/(reflectedLight.indirectDiffuse.g+d_.g+1e-4)));reflectedLight.directDiffuse=mix(d_,vec3(dot(d_,vec3(.25,.6,.15))),zn_*min(1.,(uZw.x-1.)*2.)*smoothstep(.0,.6,(d_.b-d_.r)/(d_.b+1e-4)));}\n#include <aomap_fragment>')}
function airFx(s,snow,frost,own,m){if(VST.on&&!s.uniforms.uSn)return airFx_(s,snow,frost,own,m);if(s.uniforms.uSn)return;/* материал мог взять чужую вставку, где снег уже есть */const L=(a,b)=>{s.fragmentShader=s.fragmentShader.replace(a,b)};s.uniforms.uSn=U.snow;s.uniforms.uLn=U.ln;ZIMA.uni(s);s.uniforms.uLp=U.lp;s.uniforms.uLd=U.ld;s.uniforms.uLc=U.lc;
  s.vertexShader='varying vec3 vAirP;\n'+s.vertexShader.replace('#include <fog_vertex>','#include <fog_vertex>\nvAirP=position;');const nk=typeof snow==='number'&&(snow>0||!frost)&&!own/* sheid.js */;if(nk)s.uniforms.uSk={value:+snow.toFixed(2)};s.fragmentShader=(nk?'uniform float uSk;':'')+AIRP+s.fragmentShader;
  L('#include <lights_physical_fragment>',`vec3 wN_=normalize((vec4(normal,0.)*viewMatrix).xyz);float zn_=0.;${snow===0&&!nk?'':`if(uSn>.002${nk?'&&uSk>0.':''}){float sk_=${nk?'uSk':snow};float sn_=0.;if(wN_.y>.97)sn_=1.;else if(wN_.y>.18){\n#ifdef ALPHATEST\nsn_=smoothstep(.40,.80,wN_.y);\n#else\nsn_=smoothstep(.40,.80,wN_.y+(sv2_(vAirP,7.,.8,23.,.2)-.5)*.34);\n#endif\n}sn_*=uSn*sk_;${frost?`sn_=max(sn_,uSn*(${frost}));`:''}{float h_=.55,f_=smoothstep(42.,20.,length(vViewPosition));\n#ifndef ALPHATEST\nif(sn_>.05&&f_>0.)h_=mix(h_,sv2_(vAirP,3.1,.55,17.,.45),f_);\n#endif\nvec3 c_=mix(mix(vec3(.63,.66,.70),vec3(.50,.55,.635),uZs.y),vec3(.71,.745,.79),smoothstep(.2,.8,h_));diffuseColor.rgb=mix(diffuseColor.rgb,mix(c_,vec3(dot(c_,vec3(.3,.5,.2))),uZs.x*.5),sn_);}zn_=sn_;roughnessFactor=mix(roughnessFactor,.93,sn_);metalnessFactor*=1.-sn_;}`}\n#include <lights_physical_fragment>`);
  L('#include <aomap_fragment>','if(uLn>.5)reflectedLight.directDiffuse+=lamps_(cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz,wN_,dot(diffuseColor.rgb,vec3(.33))+.02)*material.diffuseColor;if(zn_>.01){vec3 d_=reflectedLight.directDiffuse;/* у тёплых ламп снег и так не синий */reflectedLight.indirectDiffuse*=mix(vec3(1.),uZw,zn_*(1.-smoothstep(.0,.5,(d_.r-d_.b)/(d_.r+1e-4))*d_.g/(reflectedLight.indirectDiffuse.g+d_.g+1e-4)));reflectedLight.directDiffuse=mix(d_,vec3(dot(d_,vec3(.25,.6,.15))),zn_*min(1.,(uZw.x-1.)*2.)*smoothstep(.0,.6,(d_.b-d_.r)/(d_.b+1e-4)))*(1.-.10*(1.-uZs.y)*zn_*smoothstep(.2,.8,d_.g));/* под фарами шапка не белее, чем была */}\n#include <aomap_fragment>')}
const std=o=>{const{snow,frost,...p}=o,k=snow===undefined?(o.transparent?0:.92):snow,m=new THREE.MeshStandardMaterial(p);if(o.color!==undefined)m.color.convertSRGBToLinear();MATS.push(m);
  let f=null,key=null;const run=(s,r)=>{if(f)f(s,r);airFx(s,k,frost,SHEID.svoi(f,k),m)},ck=()=>(key?key():f?f.ck?f.ck():f.toString():'')+'|a'+(typeof k==='number'&&(k>0||!frost)&&!SHEID.svoi(f,k)?'N':k)+(frost||'');run.ck=ck;/* толщина снега числом — uniform, а не свой шейдер на каждое число: лишние шейдеры в кадре стоили лесу рывка в 3 мс */
  Object.defineProperty(m,'onBeforeCompile',{get:()=>run,set:v=>{f=v}});Object.defineProperty(m,'customProgramCacheKey',{get:()=>ck,set:v=>{key=v}});return m};

function canvasTex(w,h,f,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(srgb)t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t}

function merge(list){let n=0;list=list.map(g=>g.index?g.toNonIndexed():g);for(const g of list)n+=g.attributes.position.count;
  const o=new THREE.BufferGeometry();for(const[k,z]of[['position',3],['normal',3],['uv',2]]){const a=new Float32Array(n*z);let p=0;for(const g of list){const q=g.attributes[k];if(q)a.set(q.array.subarray(0,q.count*z),p);p+=g.attributes.position.count*z}o.setAttribute(k,new THREE.BufferAttribute(a,z))}return o}

// листва: без переворота нормалей с изнанки и с сохранением густоты вдали
function sway(m,amp,size){const cut=!!m.alphaTest;m.onBeforeCompile=s=>{s.uniforms.uT=U.t;s.uniforms.uAm={value:amp};s.uniforms.uEy=U.eye;s.vertexShader='uniform float uT,uAm;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  #ifdef USE_INSTANCING
  float ph=instanceMatrix[3].x*.7+instanceMatrix[3].z*.4;transformed.x+=sin(uT*1.3+ph)*uAm*position.y*position.y;transformed.z+=cos(uT*1.05+ph+position.y*.4)*uAm*.7*position.y*position.y;
  ${cut?'transformed.y+=sin(uT*2.3+ph+position.x*1.7+position.z*1.3)*.012*length(position.xz);':''}
  #endif`);
  if(cut)s.fragmentShader=s.fragmentShader.replace('#include <alphatest_fragment>',`{vec2 dx=dFdx(vUv)*${size}.,dy=dFdy(vUv)*${size}.;float lod=max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy))));diffuseColor.a*=1.+lod*${size>1500?'.2':'.28'};}\n#include <alphatest_fragment>\ndiffuseColor.a=min(diffuseColor.a,1.);\nif(uEy.w>.01){vec3 p_=-vViewPosition;float t_=dot(p_,uEy.xyz)/dot(uEy.xyz,uEy.xyz);if(t_<.8&&(1.-smoothstep(.9,1.7,length(p_-uEy.xyz*clamp(t_,0.,1.))))*uEy.w>fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))))discard;}`).replace('void main() {','uniform vec4 uEy;/* где машина глазами камеры: ветка между ними в лесу тает, а не закрывает Кочку */\nvoid main() {')
   .replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;float faceDirection=dot(normal,cross(dFdx(vViewPosition),dFdy(vViewPosition)))<0.?-1.:1.;').replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=.12;').replace('#include <lights_fragment_maps>','#include <lights_fragment_maps>\n#ifdef RE_IndirectSpecular\nradiance*=.08;\n#endif\n')
   // листва против солнца светится насквозь
   .replace('#include <aomap_fragment>','\n#if NUM_DIR_LIGHTS>0\n{float b_=max(0.,dot(-geometry.viewDir,directionalLights[0].direction));b_*=b_;reflectedLight.directDiffuse+=directionalLights[0].color*diffuseColor.rgb*b_*(.10+.34*b_*b_)*(1.-.75*uSn);}\n#endif\n#include <aomap_fragment>')};m.customProgramCacheKey=()=>'sway_'+size+cut+!!m.normalMap;return m}
// сборщик сетки из «карточек» и трубок
function builder(){const p=[],n=[],u=[],c=[],ix=[];const o={v(x,y,z,nx,ny,nz,a,b,k){p.push(x,y,z);n.push(nx,ny,nz);u.push(a,b);c.push(k,k,k);return p.length/3-1},
  grid(R,C,f){const b=p.length/3;for(let i=0;i<=R;i++)for(let j=0;j<=C;j++)o.v(...f(i/R,j/C));for(let i=0;i<R;i++)for(let j=0;j<C;j++){const a=b+i*(C+1)+j;ix.push(a,a+C+1,a+1,a+1,a+C+1,a+C+2)}},
  tube(P,r0,r1,seg,vr,k0=1){const N=P.length-1;o.grid(N,seg,(f,g)=>{const i=Math.min(N-1,Math.floor(f*N+1e-6)),d=new THREE.Vector3().subVectors(P[i+1],P[i]).normalize(),e=new THREE.Vector3(Math.abs(d.x)<.9?1:0,0,Math.abs(d.x)<.9?0:1).cross(d).normalize(),h=new THREE.Vector3().crossVectors(d,e),q=P[Math.round(f*N)],a=-g*6.2832,r=lerp(r0,r1,f),x=e.x*Math.cos(a)+h.x*Math.sin(a),y=e.y*Math.cos(a)+h.y*Math.sin(a),z=e.z*Math.cos(a)+h.z*Math.sin(a);return[q.x+x*r,q.y+y*r,q.z+z*r,x,y,z,g*vr[0],f*vr[1],k0]})},
  geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);return g}};return o}
// ёлка из запечённых веток: расположение веток взято с настоящего дерева
function firGeo(t,hi){const F=SCAN.fir,b=builder(),T=F.trees[t],K=1.35,H=T.t[T.t.length-1][1],R1=F.reps.slice(0,8),up=new THREE.Vector3(0,1,0),X=new THREE.Vector3(),Y=new THREE.Vector3(),Z=new THREE.Vector3();
  const card=(r,q,o,s,side,bend,sh)=>{const n=hi?(side?3:4):1,m=hi&&!side?2:1;b.grid(n,m,(f,w)=>{const lx=lerp(r[0],r[1],f),v=lerp(r[3],r[2],w),bi=Math.min(3.999,f*4),i=bi|0,B=k=>lerp(bend[i][k],bend[i+1][k],bi-i);let ly,lz;if(side){ly=v;lz=B(3)}else{lz=-v;ly=w<.5?lerp(B(0),B(1),w*2):lerp(B(1),B(2),w*2-1)}
      const p=P=>o[P]*1+(X['xyz'[P]]*lx+Y['xyz'[P]]*ly+Z['xyz'[P]]*lz)*s,x=p(0)*K,y=p(1)*K,z=p(2)*K,h=Math.hypot(x,z)||1,nx=x/h*.55+Z.x*lz*.8,nz=z/h*.55+Z.z*lz*.8,ny=.8,l=1/Math.hypot(nx,ny,nz);
      return[x,y,z,nx*l,ny*l,nz*l,q[0]+q[2]*f,1-(q[1]+q[3]*w),sh(f,y/K/H)]})};
  T.b.forEach(([x,y,z,az,pi,L],j)=>{const s2=R1.map((r,i)=>[Math.abs(r.L-L),i]).sort((a,c)=>a[0]-c[0]),r=R1[s2[j%2][1]],s=clamp(L/r.L,.55,1.7);
    X.set(Math.cos(pi)*Math.cos(az),Math.sin(pi),Math.cos(pi)*Math.sin(az));Z.crossVectors(X,up).normalize();Y.crossVectors(Z,X);const sh=(f,h)=>lerp(.42,1.12,Math.pow(f,.75))*lerp(.78,1.12,h);
    card(r.r[0],r.r[0].slice(4),[x,y,z],s,0,r.b,sh);card(r.r[1],r.r[1].slice(4),[x,y,z],s,1,r.b,sh)});
  const r=F.reps[8],e=T.t[T.t.length-1],s=.85;for(let i=0;i<2;i++){X.set(0,1,0);Y.set(i?0:1,0,i?1:0);Z.set(i?1:0,0,i?0:1);card(r.r[i],r.r[i].slice(4),[e[0],H-1,e[2]],s,1,r.b.map(q=>[0,0,0,0]),()=>1.1)}
  return b.geo()}
function firTrunk(t){const T=SCAN.fir.trees[t].t,b=builder(),K=1.35;b.tube(T.map((p,i)=>new THREE.Vector3(p[0]*K,p[1]*K-(i?0:.4),p[2]*K)),.135,.016,9,[1.2,7]);return b.geo()}
function birchGeo(){const t=builder(),l=builder(),P=[];let x=0,z=0;for(let i=0;i<=7;i++){P.push(new THREE.Vector3(x,-.2+i*1.62,z));x+=(rnd()-.5)*.22;z+=(rnd()-.5)*.22}
  t.tube(P,.15,.03,9,[1,5]);const at=y=>{const f=clamp((y+.2)/1.62,0,6.99),i=f|0;return new THREE.Vector3().lerpVectors(P[i],P[i+1],f-i)};
  for(let i=0;i<34;i++){const f=i/33,y=lerp(3,10.9,f),o=at(y),a=i*2.4+rnd(),L=(.6+2.0*Math.pow(Math.max(0,Math.sin(Math.min(1,f*.80+.2)*3.1416)),.8))*(.7+rnd()*.5),up=lerp(.55,1.1,f),e=new THREE.Vector3(o.x+Math.cos(a)*L*.8,y+L*up*.7,o.z+Math.sin(a)*L*.8),m=new THREE.Vector3().lerpVectors(o,e,.5);m.y+=.08*L;
    t.tube([o,m,e],lerp(.045,.018,f),.006,4,[.2,.4],.25);
    for(let q=0;q<9;q++){const s=.20+q*.105,c=new THREE.Vector3().lerpVectors(o,e,s),b=a+(rnd()-.5)*2.4,z=lerp(.98,.62,f)*(.7+rnd()*.55),kk=.7+rnd()*.5,ca=Math.cos(b),sa=Math.sin(b),tl=(rnd()-.5)*2.2,dr=.25+rnd()*1.0;
      l.grid(2,1,(t,w)=>{const d=t*z,h=(w-.58)*z;const nx=ca*.45,nz=sa*.45,k=1/Math.hypot(nx,.85,nz);return[c.x+ca*d-sa*h*Math.sin(tl),c.y+h*Math.cos(tl)-dr*d*t,c.z+sa*d+ca*h*Math.sin(tl),nx*k,.85*k,nz*k,t,w,(.6+.45*t)*kk*lerp(.55,1.05,s)]})}}
  return[t.geo(),l.geo()]}
function grassGeo(dry){const b=builder(),R=SCAN.blades.filter(r=>r[3]-r[1]>r[2]-r[0]&&r[3]-r[1]>250);
  for(let i=0;i<15;i++){const r=R[(rnd()*R.length)|0],a=rnd()*6.28,h=(.22+rnd()*.4),w=h*(r[2]-r[0])/(r[3]-r[1])*1.15,rr=rnd()*.13,X=Math.cos(a)*rr,Z=Math.sin(a)*rr,ln=(.15+rnd()*.75)*h,f=a+(rnd()-.5)*1.2,ca=Math.cos(f),sa=Math.sin(f);
    b.grid(3,1,(t,s)=>{const e=(s-.5)*w,d=ln*t*t;return[X+ca*d-sa*e,h*t*(1-.28*t*ln/h),Z+sa*d+ca*e,ca*.2,.97,sa*.2,lerp(r[0],r[2],s)/1024,1-lerp(r[3],r[1],t)/1024,.35+.7*t]})}return b.geo()}
function scanGeo(n){const d=SCAN.geo[n],B=k=>RASP.bin(d[k],Uint8Array).buffer,P=new Int16Array(B('p')),N=new Int8Array(B('n')),T=new Uint16Array(B('u')),g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(P,v=>v/32767*d.s),3));g.setAttribute('normal',new THREE.BufferAttribute(Float32Array.from(N,v=>v/127),3));g.setAttribute('uv',new THREE.BufferAttribute(Float32Array.from(T,v=>v/65535),2));
  g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(P.length).fill(1),3));g.setIndex(new THREE.BufferAttribute(new Uint16Array(B('i')),1));return g}
// --- загрузка сканов
// машина: своя модель «Кочка» (scan/vani.js, vani_*).
const VANI=typeof SCAN!=='undefined'&&!SCAN.niva&&!!SCAN.vani;if(VANI)SCAN.niva=SCAN.vani;
const TX={},TEXF=[['leaf_d','jpg',1,1],['leaf_n','jpg',0,1],['bark_d','jpg',1,1],['bark_n','jpg',0,1],['birchbark','jpg',1,1],['rock_d','jpg',1],['rock_n','jpg'],['fir','webp',1],['fir_n','jpg'],['sky','jpg',1],['birch','webp',1],['grass','webp',1],['fern','webp',1],
  ...['body','acc','chas','int','shell'].flatMap(k=>[['niva_'+k+'_d','jpg',1],['niva_'+k+'_n','jpg'],['niva_'+k+'_o','jpg']]),['niva_body_m','jpg'],['niva_glass_d','webp',1],['niva_glass_n','jpg'],
  ...['a','b','c'].flatMap(k=>[['d',1],['n'],['o'],['e',1],['sn'],['so'],['se',1]].map(([n,c])=>['izba_'+k+'_'+n,'jpg',c]))];
// ждём только то, что видно в меню; остальное догружает kart.js. Прелая листва нужна, лишь когда нет снега: в полном меню (?menu=vse) погоду выбирают, поэтому там ждём и её
async function loadScans(prog){let done=0;const im=n=>n.replace('niva_',VANI?'vani_':'niva_'),leto=!document.documentElement.classList.contains('dm'),sr=n=>KART.nach(im(n))||n.startsWith('niva')||leto&&n.startsWith('leaf'),N=TEXF.filter(f=>sr(f[0])).length;
  KART.mini();await Promise.all(TEXF.map(async([n,ext,srgb,rep])=>{const t=new THREE.Texture()/* телефону картинки помельче лежат готовыми в scan/m */;if(srgb&&!/^(mud|leaf)_d/.test(n))t.encoding=THREE.sRGBEncoding;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;if(/^(rock|stump|niva|log|twig)/.test(n))t.flipY=false;if(n==='fern')t.flipY=false;t.anisotropy=8;TX[n]=t;
    if(!sr(n)){KART.pozd(t,n,n.startsWith('leaf')?{kogda:KART.kogda}:{});return}t.image=await KART.im(im(n),ext);t.needsUpdate=true;prog(++done/N)}));await RASP.vse();await KART.dalshe()}

function nivaGeo(k){const d=SCAN.niva.geo[k],B=q=>RASP.bin(d[q],Uint8Array).buffer,F=(q,m)=>Float32Array.from(new Int16Array(B(q)),v=>v/32767*m),g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(F('p',d.s),3));g.setAttribute('normal',new THREE.BufferAttribute(F('n',1),3));const u=new THREE.BufferAttribute(F('u',d.us),2);g.setAttribute('uv',u);g.setAttribute('uv2',u);g.setIndex(new THREE.BufferAttribute(new Uint16Array(B('i')),1));return g}
