// Внешний вид «Кочка»: живой лак и стёкла, снег и грязь по местам, рисунок фар, огоньки, верёвки, антенна, качка кузова. window.VID
// Всё только для глаз: физика, руль и колёса не тронуты. На простой картинке (post.q 0) машина рисуется по-старому.
// Врезки в car.js: fx — в конце dirty(), cab — в обивке салона, множитель (1.-uVq) у снега на краске. Остальное здесь: buildCar, syncCar, ambience, dent, mend обёрнуты.
window.VID=VANI?(()=>{
const u4=(a=0,b=0,c=0,d=0)=>({value:new THREE.Vector4(a,b,c,d)}),cl=()=>({value:new THREE.Color(0,0,0)});
// uVq: включено ли; uVs: снег внизу, плёнка на корме, налёт сверху, снег в протекторе; uVe: иней, приборы, лампочка номера, зима;
// uVt: деревья слева и справа, гирлянды, дома; uVr: середина дороги x, наклон, земля y, z машины; uVz: столбы с гирляндой впереди и позади; цвета: горизонт, зенит, снег, лес
const F={uVq:{value:0},uVs:u4(),uVe:u4(),uVt:u4(),uVr:u4(),uVz:{value:new THREE.Vector2(1e4,-1e4)},uVh:cl(),uVk:cl(),uVg:cl(),uVf:cl(),uVd:{value:null},uVn:{value:new THREE.Vector3()},uVm:u4()};// uVn: ночь, размытие вращением, укатанная дорога под нами
const V={on:true,U:F},S={lo:.12,re:.08,tp:.5,wh:.35,roof:.7,hood:.6,fz:.6};V.S=S;
const has=n=>n==='paint'||n==='glass'||n==='acc'||n==='chrome';

// ================= ШЕЙДЕР
const PARS='uniform float uVq;uniform vec4 uVs,uVe,uVt,uVr;uniform vec2 uVz;uniform vec3 uVh,uVk,uVg,uVf,uVn;\n';
// что видно в лаке: небо, снег, лес и дома по обочинам, нити гирлянд. Луч бьёт в стену леса и в плоскость столбов, поэтому отражения бегут по кузову вместе с дорогой
const REFL=PARS+`
vec3 vBul(vec2 d,float i,float r){vec3 c=.5+.5*cos(6.2832*(i*.23+vec3(0.,.36,.68)));return c*c*exp(-dot(d,d)/(r*r));}
// нить лампочек: чем мутнее отражение, тем тусклее; когда лампочки сливаются, остаётся ровная тёплая полоса, а не радуга
vec3 vStr(float k,float sp,float y,float q,float o){vec3 b=vBul(vec2((fract(k)-.5)*sp,y),floor(k)+o,q),a=vec3(.44,.37,.30)*exp(-y*y/(q*q))*min(1.,q*1.4/sp);float n=min(1.,.15/q);return mix(b,a,smoothstep(.30,.55,q/sp))*n*sqrt(n)*6.;}
vec3 vGrd(vec3 P,vec3 R,float b){float t=min(max(P.y-uVr.z,.05)/max(-R.y,.012),70.);vec3 h=P+R*t;float u=h.x-uVr.x-(h.z-uVr.w)*uVr.y,a=abs(u),f=exp(-t*.035),k=smoothstep(4.8,6.4,a);
 vec3 g=uVg*mix(1.,.55+.85*vn(vec2(h.x*.9,h.z*.42)),f)*(1.+.35*k);g*=1.-.80*uVn.z*f*(1.-k)*(1.-smoothstep(.12,.38+b,abs(abs(a-1.88)-.74)));return g+vec3(.62,.33,.12)*uVt.w*f*k*smoothstep(.45,.85,vn(vec2(h.z*.21,7.+sign(u))));}
vec3 vRefl(vec3 P,vec3 R,float b){vec3 c=mix(uVh,uVk,smoothstep(.0,.5+.35*uVn.x,R.y));float gk=smoothstep(-.04-b,.03+b,R.y);if(gk<1.)c=mix(vGrd(P,R,b),c,gk);
 float xc=P.x-uVr.x-(P.z-uVr.w)*uVr.y,sx=R.x<0.?-1.:1.,ax=max(abs(R.x),.02),t=min((11.-sx*xc)/ax,140.);vec3 h=P+R*t;float tr=sx>0.?uVt.x:uVt.y,fd=exp(-t*.016);
 float yy=h.y-uVr.z;if(yy>-.3&&yy<13.&&tr*fd>.02){float n=vn(vec2(h.z*.34+sx*31.,2.)),m=vn(vec2(h.z*1.7,5.+h.y*.35)),H=uVr.z+3.6+7.*n;
 c=mix(c,uVf*(.45+1.1*m),tr*fd*smoothstep(H+.6+b*6.,H-.8-b*6.,h.y)*smoothstep(-.2,.5,yy));}
 if(uVt.w>.01&&abs(yy-1.75)<1.4){vec2 q=vec2(fract(h.z/7.3+sx*.21)*7.3-3.6,yy-1.75);vec2 a=abs(q)-vec2(.62,.62);float w=1.-smoothstep(-.25,.30+b*2.,max(a.x,a.y));w*=.6+.4*smoothstep(.02,.12,abs(q.x));c+=vec3(3.0,1.5,.48)*w*uVt.w*fd*step(.35,h2(vec2(floor(h.z/7.3+sx*.21),3.+sx)));}
 if(uVt.z>.01&&R.y>.02){float r=.13+b;
  float t2=(8.9-sx*xc)/ax;if(t2>0.&&t2<70.){vec3 g=P+R*t2;float s=fract((g.z-uVz.y)/60.),y=uVr.z+6.6-6.4*s*(1.-s),k=g.z/.75;c+=vStr(k,.75,g.y-y,r+t2*.012,0.)*uVt.z*exp(-t2*.03);}
  float t3=((R.z>0.?uVz.x:uVz.y)-P.z)/(abs(R.z)<.02?.02:R.z);if(t3>0.&&t3<60.){vec3 g=P+R*t3;float w=(g.x-uVr.x-(g.z-uVr.w)*uVr.y+8.9)/17.8;if(w>0.&&w<1.){float y=uVr.z+6.9-4.*w*(1.-w),k=w*34.;c+=vStr(k,.52,g.y-y,r+t3*.012,2.)*uVt.z*exp(-t3*.03);}}}
 return c;}
// огни: фонари и чужие фары из общего списка uLp, ровно те же, что светят на снег. Свою фару перед носом пропускаем
vec3 vLmp(vec3 P,vec3 R,float b){vec3 o=vec3(0.);float K=mix(520.,26.,b);for(int i=0;i<10;i++){if(float(i)>=uLn)break;vec3 d=uLp[i].xyz-P;float q=dot(d,d),t=uLd[i].w;d*=inversesqrt(q);float c=dot(R,d)-1.;if(c<-.22)continue;float a=uLp[i].w*(t>.5&&t<1.5?smoothstep(18.,34.,q)*smoothstep(.0,.8,dot(-d,uLd[i].xyz))*1.5:smoothstep(3.,9.,q));
 o+=uLc[i]*a*(6.*(1.-.9*b)*exp(c*K)+.10*exp(c*26.));}return min(o,vec3(mix(2.0,.7,b)));}
`;
// где оседает: пороги и низ дверей, арки, шлейф за колёсами
const ZONE=`float vZone(vec3 p){float a=p.z-1.12,b=p.z+1.08,h=p.y,z=smoothstep(.15,-.20,h)*.85,r=min(length(vec2(a,h+.18)),length(vec2(b,h+.18)));z=max(z,smoothstep(.60,.42,r)*.95*smoothstep(.30,.12,h))*(1.-smoothstep(1.36,1.46,p.z));
 float ta=.20+.30*(a+.3),tb=.25+.18*(b+.3);z=max(z,smoothstep(ta+.10,ta-.18,h)*step(a,-.28)*smoothstep(-1.15,-.5,a));return max(z,smoothstep(tb+.12,tb-.16,h)*step(b,-.28));}
vec3 vBump(vec3 n,float H,vec3 vp){vec3 x=dFdx(vp),y=dFdy(vp),r=cross(y,n),q=cross(n,x);float e=dot(x,r);vec3 g=sign(e)*(dFdx(H)*r+dFdy(H)*q);vec3 o=abs(e)*n-g;float l=dot(o,o);return l>1e-20&&abs(e)>1e-12?o*inversesqrt(l):n;}
`;
const SNW='vec3(.62,.67,.74)';
// снег на кузове: комья внизу, пыль на корме, тонкий налёт сверху. vs_ помнит, сколько его, чтобы лак под ним не блестел
const LOW=(k)=>`float vs_=0.;if(uVq>.5){vec3 n_=normalize(vN);float vd_=length(vViewPosition),z_=vZone(vL),dn_=dn;vec2 w_=vL.zy+vec2(vL.x*3.,0.);if(abs(n_.z)>max(.4,abs(n_.x)*.6)){w_=vL.xy;dn_=vn(w_*vec2(9.,13.))*.42+vn(w_*vec2(31.,37.)+9.)*.36+vn(w_*83.)*.22;}float g_=(dn_-.5)*.62;if(z_>.03&&uVs.x>.05)g_+=(vn(w_*46.)-.5)*.20;else z_=0.;
 float c_=smoothstep(.60,.76,z_*(.44+.56*uVs.x)+g_)*smoothstep(0.,.10,uVs.x)*(1.-.75*smoothstep(.5,.9,n_.y)),e_=c_;
 float r_=smoothstep(-1.55,-1.72,vL.z)*smoothstep(.15,-.35,n_.z);r_*=uVs.y*(.04+.96*smoothstep(.46,-.12,vL.y+(dn_-.5)*.55));vs_=max(c_*.96,r_*(.30+.50*dn_));${window.KORMA?KORMA.low:''}
 ${k==='paint'?`if(n_.y>.72&&uVs.z>.02){float st_=vn(vec2(vL.x*17.+3.,vL.z*2.1))*.6+vn(vec2(vL.x*47.,vL.z*4.7))*.4;vs_=max(vs_,smoothstep(.72,.95,n_.y)*(1.-smoothstep(.735,.765,abs(vL.x)))*uVs.z*smoothstep(.28,.72,st_)*.62);}`:''}
 vec3 s_=mix(${SNW},vec3(.27,.255,.24),clamp((1.-uVe.w)+.55*smoothstep(.02,-.22,vL.y)*(1.-dn),0.,.8));diffuseColor.rgb=mix(diffuseColor.rgb,s_,vs_);roughnessFactor=mix(roughnessFactor,.92,vs_);metalnessFactor*=1.-vs_;totalEmissiveRadiance*=1.-vs_;
 normal=normalize(mix(normal,geometryNormal,vs_*.85));if(vd_<9.&&z_>0.)normal=vBump(normal,e_*(.010+.012*g_)*(1.-.55*smoothstep(.5,.7,abs(n_.z)))*(1.-smoothstep(4.,9.,vd_))*(1.-smoothstep(.02,.10,length(fwidth(n_))))*smoothstep(.0,.08,abs(abs(n_.z)-max(.4,abs(n_.x)*.6))),-vViewPosition);${window.KORMA?KORMA.low2:''}}`;
const COAT=`if(uVq>.5){vec3 v_=normalize((vec4(geometry.viewDir,0.)*viewMatrix).xyz),g_=normalize((vec4(normalize(vNormal),0.)*viewMatrix).xyz);if(dot(g_,v_)<0.)g_=-g_;g_=normalize(dot(wN_,wN_)>.25?mix(g_,wN_,.4):g_);
 vec3 p_=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz,r_=reflect(-v_,g_);float nv_=clamp(dot(g_,v_),0.,1.);`;
const CO={
 paint:COAT+`float m_=max(pm.r,bl)*(1.-dm)*(1.-vs_),b_=.80*uFin.x+.10*uFin.y,f_=(mix(.065,.115,uVn.x)+.60*pow(1.-nv_,4.6))*m_*(1.-.72*uFin.x)*(1.-.45*uRg);
  reflectedLight.indirectSpecular*=1.-.65*m_;reflectedLight.indirectDiffuse*=1.-.45*f_;vec3 e_=min(max(vRefl(p_,r_,b_*.5)+vLmp(p_,r_,b_),0.),12.);f_=min(max(f_,0.),1.);reflectedLight.indirectSpecular+=e_*f_*(1.-uNv.w)+e_*diffuse*uFin.y*m_*.55;}\n`,
 x:COAT+`float k_=1.-material.specularRoughness;reflectedLight.indirectSpecular+=min(max(vRefl(p_,r_,.25)+vLmp(p_,r_,.45)*.6,0.),12.)*material.specularColor*k_*(1.-vs_)*(1.-uNv.w);}\n`,
 // стекло: отражение кладём поверх уже готового цвета, см. конец шейдера
 glass:'vec3 vG_=vec3(0.);\n'+COAT+`float f_=(.055+.80*pow(1.-nv_,3.6))*(1.-vf_)*(1.-dm)*(1.-uCab);float k_=flmK(vL);f_*=1.+k_*(uVm.y>1.5?1.6:.5);if(f_>.004)vG_=min(max(vRefl(p_,r_,.0)+vLmp(p_,r_,0.),0.),12.)*f_;if(k_>.01&&uVm.y>1.5&&uCab<.5){vec3 h_=.5+.5*cos(6.2832*(nv_*1.15+.18*p_.y+vec3(.62,.30,.02)));vG_=vG_*mix(vec3(1.),.25+h_*1.2,.7*k_)+h_*h_*(uVh*.050+uVk*.035+.002)*k_;}}\n`};
// иней: от резинки внутрь, перьями; на лобовом сектор дворников чистый, вокруг него тонкая корка
const FROST=`float vf_=0.;if(uVq>.5){vec2 q_;float d_=1.;if(ws){q_=vec2(vL.x,dot(vL-GC,GU));d_=texture2D(uVd,(q_+vec2(.72,.27))/vec2(1.44,.66)).g;}else if(vL.z<-1.4){q_=vL.xy;d_=texture2D(uVd,(q_+vec2(.54,-.54))/vec2(1.08,.37)).b;}else if(vL.z<1.){q_=vL.zy;d_=texture2D(uVd,(q_+vec2(1.35,-.54))/vec2(1.75,.42)).r;}
 if(vL.z<1.){d_*=.16;float a_=vn(q_*31.),b_=abs(vn(q_*vec2(83.,64.)+a_*3.)-.5)*2.,n_=a_*.6+b_*.4;vf_=1.-smoothstep(.15,1.,max(d_-.012,0.)/((.030+.17*a_*a_+.05*b_)*uVe.x+.0005));vf_*=.45+.45*b_;
 if(ws)vf_=fan(q_)?vf_*.10:max(vf_,.17*uVe.x*smoothstep(.25,.75,n_));vf_*=smoothstep(0.,.25,uVe.x)*mix(1.,.45,uCab);}
 diffuseColor.rgb=mix(diffuseColor.rgb*.55,${SNW},vf_);roughnessFactor=mix(roughnessFactor,.9,vf_);}`;
const DEEP='\nif(uVq>.5){float a_=gl_FragColor.a,l_=dot(vG_,vec3(.33)),b_=clamp(max(a_+.13*(1.-uCab),vf_*.80)+l_*.35,0.,.97);gl_FragColor.rgb=(gl_FragColor.rgb*max(a_,max(vf_*.80,.10*(1.-uCab)))*(1.-.3*(1.-uCab)*(1.-vf_))+vG_)/max(b_,.02);gl_FragColor.a=b_;}\n}';
// плёнка с пит-стопа: uVm x докуда докатили, y какая (1 чёрная, 2 хамелеон), z есть ли. Борта катят от носа к корме, лобовое и заднее поперёк; фары не трогаем
const FLMK='uniform vec4 uVm;\nfloat flmK(vec3 p){if(uVm.z<.5||p.y<.5)return 0.;float q=abs(p.x)>.56&&p.z<.5&&p.z>-1.42?(.42-p.z)/1.78:(p.x+.68)/1.36;vec3 o=abs(p.x)>.56&&p.z<.5&&p.z>-1.42?vec3(sign(p.x),.3,0.):p.z<0.?vec3(0.,.3,-1.):vec3(0.,.6,.8);/* дальнее стекло сквозь ближнее не красим */return (1.-smoothstep(uVm.x*1.1-.05,uVm.x*1.1-.03,q))*max(uCab,step(0.,dot(nM*o,vViewPosition)));}\n';
// фонарь: лампа сидит в глубине за рифлёным стеклом и смещается, когда обходишь машину
const LENS=`if(uVq>.5&&vL.z<-1.7){vec3 v_=normalize(vViewPosition);float s_=vL.x<0.?-1.:1.;vec2 q_=vec2(abs(vL.x)-(abs(vL.x)>.51?.579:.452),vL.y-.195)-vec2(dot(v_,normalize(nM*vec3(1.,0.,0.)))*s_,dot(v_,normalize(nM*vec3(0.,1.,0.))))*.030;
 float r_=length(q_)/.056,c_=exp(-r_*r_*4.5),g_=.5+.5*cos(r_*19.);totalEmissiveRadiance*=.20+3.0*c_+.42*g_*smoothstep(1.25,.3,r_);totalEmissiveRadiance+=totalEmissiveRadiance.r*vec3(0.,.16,.05)*c_;}`;
// шина: снег набит между зубьями и пылит по боковине
const TYRE=`if(uVq>.5){float r_=length(vL.yz),n_=vn(vL.zy*21.+vL.x*9.),g_;
#ifdef USE_MAP
 g_=smoothstep(.322,.336,r_)*(1.-smoothstep(.020,.034,dot(texelColor.rgb,vec3(.33))));
#else
 g_=smoothstep(.352,.368,r_)*(1.-smoothstep(.380,.394,r_))*(1.-.75*smoothstep(.55,.85,abs(normalize(vN).x)));
#endif
 float k_=vn(vL.zy*64.+vL.x*17.);float s_=clamp(g_*smoothstep(1.10-uVs.w,1.45-uVs.w,n_*.75+k_*.25+.35)+uVs.w*(.10+.16*k_)*smoothstep(.25,.35,r_)*smoothstep(.15,.85,n_),0.,.92);s_=mix(s_,uVs.w*(.10*smoothstep(.25,.35,r_)+.30*smoothstep(.325,.345,r_)*g_),uVn.y);n_=mix(n_,.5,uVn.y);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.30,.29,.28),${SNW},uVe.w*(.45+.55*n_)),s_);roughnessFactor=mix(roughnessFactor,.92,s_);metalnessFactor*=1.-s_;}`;
// лампочки номера: два тёплых пятна сверху и отсвет на металле вокруг
const PLATE='if(uVq>.5){float b_=smoothstep(.2,-.2,dot(wN_,uNf));vec2 q_=vec2(abs(vL.x)-.125,vL.y-.0525);totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.86,.62)*uVe.z*b_*(.10+1.05*exp(-q_.x*q_.x*95.+q_.y*20.));diffuseColor.rgb*=1.-.0*b_;}\n';
const FILM=`if(uVq>.5){float b_=smoothstep(.2,-.2,dot(normalize(vN),vec3(0.,0.,1.))),a_=mix(uVs.x*.8,uVs.y,b_);a_*=.72*smoothstep(.95-.55*a_,1.25-.55*a_,vn(vL.xy*vec2(26.,34.))*.55+vn(vL.xy*95.)*.35+.45*smoothstep(.055,-.055,vL.y));diffuseColor.rgb=mix(diffuseColor.rgb,${SNW}*mix(.55,1.,uVe.w),a_);roughnessFactor=mix(roughnessFactor,.92,a_);}`;
const GLOW='if(uVq>.5&&vL.z<-1.55){vec3 q_=(vL-vec3(0.,.262,-1.80))*vec3(3.1,6.5,4.);totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.80,.52)*uVe.z*.55*exp(-dot(q_,q_));}\n';
V.fx=(s,kind,m)=>{let n=kind==='x'?'':kind;if(!n)for(const k of['acc','chas','chrome','plate'])if(car.M&&car.M[k]===m)n=k;Object.assign(s.uniforms,F);const kr=window.KORMA&&/^(paint|acc|chas|red|plate|glass)$/.test(n)?KORMA:null;/* снег на корме: korma.js */if(kr)kr.fx(s);
  let f=s.fragmentShader;const R=(a,b)=>{f=f.replace(a,()=>b)},E='#include <emissivemap_fragment>',O='vec3 outgoingLight =',low=n==='paint'||n==='acc'||n==='chas';
  R('void main() {',(has(n)?REFL:PARS)+(low?ZONE:'')+(n==='glass'?'uniform sampler2D uVd;\n'+FLMK:'')+(n==='red'?'uniform highp mat3 normalMatrix;\n#define nM normalMatrix\n':'')+(kr?kr.nm(n)+kr.PARS:'')+'void main() {');
  // прежняя земляная грязь: зимой это серая каша, и лежит она там же, где снег, а не по всему борту
  R('vec3(.115,.074,.040)','mix(vec3(.115,.074,.040),vec3(.135,.118,.102),uVq*uVe.w)');if(low)R('float dh=1.-smoothstep(-.25,.95,vL.y);','float dh=1.-smoothstep(-.25,.95,vL.y);dh=mix(dh,vZone(vL)*1.35-.62,uVq);');
  if(has(n))R('indirectSpecular+=(S_/(1.+4.*S_)+C_)','indirectSpecular+=(S_/(1.+4.*S_)*(1.-uVq)+C_*(1.-.35*uVq))');
  if(low){R(E,LOW(n)+'\n'+(n==='paint'?GLOW:'')+E);R('#include <aomap_fragment>','zn_=max(zn_,vs_*uVe.w);\n#include <aomap_fragment>')}if(n==='chrome')R(E,'float vs_=0.;\n'+E);if(n==='plate')R(E,FILM+(kr?kr.plate:'')+'\n'+E);if(n==='w')R(E,TYRE+'\n'+E);if(n==='glass')R(E,(kr?FROST.replace('diffuseColor.rgb=mix(diffuseColor.rgb*.55',()=>kr.glass+'\n diffuseColor.rgb=mix(diffuseColor.rgb*.55'):FROST)+'\n'+E);if(n==='red')R('totalEmissiveRadiance*=rd;','totalEmissiveRadiance*=rd;\n'+LENS+(kr?kr.red:''));
  if(n==='paint'||n==='glass')R(O,CO[n]+O);if(n==='acc'||n==='chrome')R(O,CO.x+O);if(n==='plate')R(O,PLATE+O);if(n==='glass'){/* с плёнкой дверные стёкла подняты доверху; высунулся, само опустится */R('uWn.x:uWn.y)','uWn.x-(uVm.z>.5?.66*smoothstep(0.,.12,uVm.x)*(1.-smoothstep(.02,.3,uWn.x)):0.):uWn.y-(uVm.z>.5?1.11*smoothstep(0.,.12,uVm.x)*(1.-smoothstep(.46,.75,uWn.y)):0.))');R('if(!ws){float tn=uTn*(1.-.45*uCab);','{float tn=ws?0.:uTn*(1.-.45*uCab),fk_=flmK(vL);tn=mix(tn,ws?mix(.74,.02,uCab):mix(.86,.20,uCab),fk_);');f=f.replace(/}\s*$/,()=>DEEP)}
  s.fragmentShader=f};
// ключ программы: одинаковые материалы с разной вставкой не должны делить шейдер
V.key=(kind,m)=>{if(kind!=='x')return'|v';for(const k of['acc','chas','chrome','plate'])if(car.M&&car.M[k]===m)return'|v'+k;return'|v'};
// салон: зелёный огонёк приборов на щитке и торпедо
V.cab=s=>{s.uniforms.uVe=F.uVe;s.vertexShader='varying vec3 vC;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvC=position;');s.fragmentShader='varying vec3 vC;uniform vec4 uVe;\n'+s.fragmentShader.replace('#include <aomap_fragment>','#include <aomap_fragment>\n{vec3 q_=vC-vec3(.411,.47,.38);float g_=exp(-dot(q_,q_)*30.)+.16*exp(-dot(q_,q_)*7.);totalEmissiveRadiance+=(diffuseColor.rgb+.035)*vec3(.34,1.,.62)*g_*uVe.y;}')};

// ================= ФАРЫ: два тёплых ядра, чёткая граница, правый край задран. Прожектор в сцене один, наш, поэтому правим сам расчёт
{const C=THREE.ShaderChunk,a='directLight.color = spotLight.color;';C.lights_pars_begin=C.lights_pars_begin.replace(a,()=>`{vec3 f_=-spotLight.direction,u_=viewMatrix[1].xyz,s_=normalize(cross(u_,f_)),w_=cross(f_,s_),p_=-directLight.direction;float x_=dot(p_,s_),y_=dot(p_,w_);
 float c_=exp(-pow((abs(x_)-.115)*8.5,2.)-pow((y_-.045)*11.,2.)),d_=abs(x_)-.40-.35*max(0.,y_+.05),e_=smoothstep(.035,-.025,d_),r_=exp(-pow(d_*30.,2.)),h_=y_-.150-max(0.,-x_-.02)*.24,t_=1.-.40*smoothstep(-.012,.03,h_);
 directLight.color=spotLight.color*mix(vec3(.90,.98,1.12),vec3(1.05,.98,.84),clamp(c_*1.4+.25*e_,0.,1.))*(.20+.50*e_+.46*c_+.16*r_)*t_*(1.-.50*smoothstep(-.02,-.22,y_));}`)}

// ================= СЕТКИ: шапки на крыше и капоте, края стёкол, верёвки, антенна
let sd=77;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;// свой жребий: общий не трогаем, иначе у дороги изменится случайность
const uC={value:new THREE.Vector2()},CAPS=[[-.60,.60,-1.38,.17,.86,.062],[-.70,.70,.60,1.645,.28,.048]];// x0,x1,z0,z1, ниже какого y не смотрим, толщина
function capGeo(){const g=car.dent[0].g,P=g.attributes.position.array,I=g.index.array,ST=.035,out={p:[],n:[],b:[],k:[],i:[]};
  CAPS.forEach(([x0,x1,z0,z1,yb,T],q)=>{const W=Math.round((x1-x0)/ST),H=Math.round((z1-z0)/ST),A=new Float32Array((W+1)*(H+1)).fill(-9),sx=(x1-x0)/W,sz=(z1-z0)/H;
    for(let t=0;t<I.length;t+=3){const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3;if(Math.max(P[a+1],P[b+1],P[c+1])<yb)continue;const ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],ny=uz*vx-ux*vz,nl=Math.hypot(uy*vz-uz*vy,ny,ux*vy-uy*vx);if(!nl||Math.abs(ny)/nl<.80)continue;
      const i0=Math.max(0,Math.ceil((Math.min(P[a],P[b],P[c])-x0)/sx)),i1=Math.min(W,Math.floor((Math.max(P[a],P[b],P[c])-x0)/sx)),j0=Math.max(0,Math.ceil((Math.min(P[a+2],P[b+2],P[c+2])-z0)/sz)),j1=Math.min(H,Math.floor((Math.max(P[a+2],P[b+2],P[c+2])-z0)/sz));
      for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const px=x0+i*sx-P[a],pz=z0+j*sz-P[a+2],d=ux*vz-uz*vx;if(Math.abs(d)<1e-12)continue;const r=(px*vz-pz*vx)/d,s=(ux*pz-uz*px)/d;if(r<-.02||s<-.02||r+s>1.02)continue;const y=P[a+1]+r*uy+s*vy,k=j*(W+1)+i;if(y>A[k])A[k]=y}}
    // водосток и петли дают дыры в сетке: зарастить, иначе край рвётся зубцами
    for(let q=0;q<6;q++){const B=A.slice();for(let j=0;j<=H;j++)for(let i=0;i<=W;i++){const k=j*(W+1)+i;if(B[k]>=yb)continue;let n=0,m=0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const u=i+a,v=j+b;if(u<0||v<0||u>W||v>H)continue;const y=B[v*(W+1)+u];if(y>=yb){n++;m+=y}}if(n>3)A[k]=m/n}}
    const at=(i,j)=>i<0||j<0||i>W||j>H?-9:A[j*(W+1)+i],D=new Float32Array(A.length);
    for(let j=0;j<=H;j++)for(let i=0;i<=W;i++){let d=.16;for(let b=-5;b<=5;b++)for(let a=-5;a<=5;a++)if(at(i+a,j+b)<yb)d=Math.min(d,Math.hypot(a*sx,b*sz));D[j*(W+1)+i]=at(i,j)<yb?0:d}
    const N=(x,z)=>noise(x*6.1+q*9,z*5.3)*.5+noise(x*17,z*15+q*4)*.28+.5,M=(i,j)=>{i=clamp(i,0,W);j=clamp(j,0,H);const e=clamp((D[j*(W+1)+i]-.03)/.10,0,1);return Math.sqrt(1-(1-e)*(1-e))},Y=(i,j)=>{const y=at(i,j);return y<yb?at(clamp(i,1,W-1),clamp(j,1,H-1)):y},HH=(i,j)=>Y(i,j)+T*M(i,j)*(.62+.6*N(x0+i*sx,z0+j*sz)),b0=out.p.length/3;
    const nr=f=>(i,j)=>{const a=f(i-1,j),b=f(i+1,j),c=f(i,j-1),d=f(i,j+1),m=f(i,j),x=-((b>-5?b:m)-(a>-5?a:m))/(2*sx),z=-((d>-5?d:m)-(c>-5?c:m))/(2*sz),l=Math.hypot(x,1,z);return[x/l,1/l,z/l]},n0=nr(Y),n1=nr(HH);
    for(let j=0;j<=H;j++)for(let i=0;i<=W;i++){const y=Y(i,j),x=x0+i*sx,z=z0+j*sz;out.p.push(x,y<-5?0:y,z);out.b.push(...n0(i,j));out.n.push(...n1(i,j));out.k.push(q,M(i,j),clamp(N(x,z),0,1.2))}
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){const a=j*(W+1)+i;if(D[a]<=0&&D[a+1]<=0&&D[a+W+1]<=0&&D[a+W+2]<=0)continue;if(at(i,j)<yb||at(i+1,j)<yb||at(i,j+1)<yb||at(i+1,j+1)<yb)continue;out.i.push(b0+a,b0+a+W+1,b0+a+1,b0+a+1,b0+a+W+1,b0+a+W+2)}});
  const o=new THREE.BufferGeometry(),B=(n,a)=>o.setAttribute(n,new THREE.Float32BufferAttribute(a,3));B('position',out.p);B('normal',out.n);B('aB',out.b);B('aK',out.k);o.setIndex(out.i);return o}
let cap=null,ant=null,bead=null,guy=null,aG=null,aB0=null,aP=null;const top_=(x,z)=>{const g=car.dent[0].g,P=g.attributes.position.array,I=g.index.array;let m=-9;for(let t=0;t<I.length;t+=3){const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3,ux=P[b]-P[a],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vz=P[c+2]-P[a+2],d=ux*vz-uz*vx;if(Math.abs(d)<1e-10)continue;const px=x-P[a],pz=z-P[a+2],r=(px*vz-pz*vx)/d,s=(ux*pz-uz*px)/d;if(r<0||s<0||r+s>1)continue;m=Math.max(m,P[a+1]+r*(P[b+1]-P[a+1])+s*(P[c+1]-P[a+1]))}return m};
// расстояние до края каждого стекла, метры до 16 см: r боковые, g лобовое, b заднее
function edgeTex(g){const P=g.attributes.position.array,I=g.index.array,id=[],K=new Map();for(let i=0;i<P.length;i+=3){const k=Math.round(P[i]*1500)+'_'+Math.round(P[i+1]*1500)+'_'+Math.round(P[i+2]*1500);if(!K.has(k))K.set(k,i/3);id.push(K.get(k))}
  const E=new Map();for(let t=0;t<I.length;t+=3)for(let k=0;k<3;k++){const a=id[I[t+k]],b=id[I[t+(k+1)%3]];if(a===b)continue;const q=a<b?a+'_'+b:b+'_'+a;E.set(q,(E.get(q)||0)+1)}
  const L=[[],[],[]],uv=(i,c)=>{const x=P[i*3],y=P[i*3+1],z=P[i*3+2];return c===0?[z+1.35,y-.54]:c===1?[x+.72,(y-WGL.c[1])*WGL.u[1]+(z-WGL.c[2])*WGL.u[2]+.27]:[x+.54,y-.54]};
  for(const[q,n]of E){if(n!==1)continue;const[a,b]=q.split('_').map(Number),z=P[a*3+2],y=P[a*3+1],x=P[a*3];if(z>1)continue;const w=Math.abs((y-WGL.c[1])*WGL.n[1]+(z-WGL.c[2])*WGL.n[2])<.09&&z>.12,c=w&&Math.abs(x)<.70?1:z<-1.4&&Math.abs(x)<.56?2:0;if(c===0&&x<0)continue;L[c].push([...uv(a,c),...uv(b,c)])}
  const W=128,H=64,D=new Uint8Array(W*H*4),SZ=[[1.75,.42],[1.44,.66],[1.08,.37]];for(let c=0;c<3;c++)for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=(i+.5)/W*SZ[c][0],y=(j+.5)/H*SZ[c][1];let m=.16*.16;for(const[a,b,e,f]of L[c]){const dx=e-a,dy=f-b,t=clamp(((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1),0,1),q=(x-a-dx*t)**2+(y-b-dy*t)**2;if(q<m)m=q}D[(j*W+i)*4+c]=Math.sqrt(m)/.16*255}
  const t=new THREE.DataTexture(D,W,H,THREE.RGBAFormat);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;V.edges=L.map(l=>l.length);return t}
const AN=9,AL=.78,EX=[];// EX: новые детали, на простой картинке спрятаны
function build(){if(!car.dent||!car.dent.length)return;const M=car.M,g=car.g;let glass=null;g.traverse(o=>{if(o.material===M.glass)glass=o});F.uVd.value=edgeTex(glass.geometry);
  const m=std({color:0xd3d9e2,roughness:.93,snow:0});m.onBeforeCompile=s=>{s.uniforms.uC=uC;s.vertexShader='attribute vec3 aB,aK;uniform vec2 uC;varying float vT;\n'+s.vertexShader.replace('#include <beginnormal_vertex>','float T_=aK.x<.5?uC.x:uC.y,k_=clamp(T_/.045,0.,1.);vec3 objectNormal=normalize(mix(aB,normal,k_));').replace('#include <begin_vertex>','#include <begin_vertex>\nvT=T_*aK.y*(.62+.6*aK.z)-.016*(1.-k_)*(1.-aK.z);transformed.y+=max(vT,0.)+.003;');
    s.fragmentShader='varying float vT;\n'+s.fragmentShader.replace('void main() {','void main() {\nif(vT<.0032)discard;').replace('#include <aomap_fragment>','zn_=1.;\n#include <aomap_fragment>').replace('#include <emissivemap_fragment>','diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.695),uZs.x*.5);\n#include <emissivemap_fragment>');nivL(s)};m.customProgramCacheKey=()=>'vcap';
  cap=new THREE.Mesh(capGeo(),m);cap.castShadow=false;cap.receiveShadow=true;cap.name='vid_cap';g.add(cap);
  // верёвки: обвязка вещей едет вместе с вещью, четыре растяжки держат мешок
  const hemp=nivM(std({color:0x9c7c4a,roughness:.95,snow:.55})),dark=M.black,tube=(p,r,c)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(q=>new V3(...q)),c,'centripetal'),c?26:10,r,5,c),loop=(a,b,ax,at,r=.0075)=>{const c=.012,p=[];for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]])for(const[e,f]of[[i*(a-(i*j<0?c:0)),j*(b-(i*j<0?0:c))],[i*(a-(i*j<0?0:c)),j*(b-(i*j<0?c:0))]])p.push(ax==='x'?[at,f,e]:ax==='z'?[e,f,at]:[e,at,f]);return tube(p,r,true)};
  for(const o of car.cargo){const n=o.userData.name,bb=new THREE.Box3();for(const c of o.children)if(c.geometry){c.geometry.computeBoundingBox();bb.union(c.geometry.boundingBox)}const h=bb.getSize(new V3()).multiplyScalar(.5),L=[],e=.010;
    if(n==='crate'){for(const k of[-.48,.46])L.push(loop(h.z+e,h.y+e,'x',k*h.x));L.push(loop(h.x+e,h.y+e,'z',.06*h.z));for(const k of[-.48,.46])L.push(new THREE.SphereGeometry(.017,8,6).translate(k*h.x,h.y+e+.004,.06*h.z));L.push(tube([[.46*h.x,h.y+e,.06*h.z],[.52*h.x,h.y+.035,.16*h.z],[.62*h.x,h.y+.018,.34*h.z],[.66*h.x,h.y+.012,.52*h.z]],.0065,false))}
    if(n==='can'){L.push(loop(h.x+e,h.z+e,'y',-.10*h.y));L.push(loop(h.x+e,h.z+e,'y',-.22*h.y));L.push(new THREE.SphereGeometry(.016,8,6).translate(.2*h.x,-.16*h.y,h.z+e))}
    if(n==='spare'){const q=[];for(let i=0;i<4;i++){const a=i*Math.PI/2+.6;q.push(loop(.085,.125,'x',0,.0085).rotateY(0).translate(0,0,.255).rotateY(a))}L.push(...q)}
    if(L.length){const x=new THREE.Mesh(merge(L),hemp);x.name='vid_rope';o.add(x);EX.push(x)}}
  {const c=new THREE.CylinderGeometry(.0075,.0075,1,6);guy=new THREE.InstancedMesh(c,nivM(std({color:0x9c7c4a,roughness:.95,snow:0})),4);guy.frustumCulled=false;guy.visible=false;g.add(guy)}
  // антенна на левом крыле: хлыст гнётся на каждой кочке, на конце красный помпон
  {const y=top_(.66,.60);aP=new V3(.66,(y>0?y:.44)-.004,.60);aG=new THREE.CylinderGeometry(1,1,1,6,AN,true);const p=aG.attributes.position;aB0=p.array.slice();for(let i=0;i<p.count;i++){const t=p.getY(i)+.5,r=lerp(.0052,.0024,t);aB0[i*3]=p.getX(i)*r;aB0[i*3+1]=t;aB0[i*3+2]=p.getZ(i)*r}ant=new THREE.Mesh(aG,dark);ant.frustumCulled=false;ant.position.copy(aP);g.add(ant);
   const b=new THREE.Mesh(merge([new THREE.CylinderGeometry(.016,.021,.022,10),new THREE.CylinderGeometry(.008,.012,.05,8).translate(0,.03,0)]),dark);b.position.copy(aP);g.add(b);EX.push(b);bead=new THREE.Mesh(new THREE.SphereGeometry(.024,10,8),M.apple);g.add(bead);EX.push(ant,bead)}
  filmGeo(g);if(window.KORMA)KORMA.build();
  // обёртки: снег от удара, чистка на остановке, свет после общего
  {const f=dent;dent=(x,z,nx,nz,dv)=>{f(x,z,nx,nz,dv);V.hit(dv)}}{const f=mend;mend=()=>{f();if(window.PIT&&PIT.on||window.AZS&&AZS.on)V.clean()}}{const f=ambience;ambience=dt=>{f(dt);light()}}}
// ================= ПЛЁНКА: ракель с рулоном едут по бортам, содранная улетает. Две детали на машину, видны только на пит-стопе
let rk=null,sh_=null,sT=9;function filmGeo(g){const or=std({color:0xd8641a,roughness:.55,snow:0}),dk=new THREE.MeshBasicMaterial({color:0x050608,transparent:true,opacity:.86,side:THREE.DoubleSide,depthWrite:false});
  rk=new THREE.Group();sh_=new THREE.Group();for(const e of[-1,1]){const a=new THREE.Group();a.add(new THREE.Mesh(merge([new THREE.BoxGeometry(.018,.30,.055),new THREE.BoxGeometry(.05,.07,.05).translate(.035,0,-.01),new THREE.CylinderGeometry(.017,.017,.22,8).rotateZ(1.25).translate(.13,.035,-.01)]),or));const r=new THREE.Mesh(new THREE.CylinderGeometry(.034,.034,.38,10).translate(.03,0,-.075),M_K());a.add(r);a.rotation.z=.30;a.userData.e=e;a.scale.x=1;const w=new THREE.Group();w.scale.x=e;w.add(a);rk.add(w);
   const q=new THREE.PlaneGeometry(1.7,.34,14,1),p=q.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,.16*Math.sin(x*2.6+.6)+.10*x*x)}q.rotateY(Math.PI/2);const s=new THREE.Mesh(q,dk);s.userData.e=e;s.renderOrder=5;s.frustumCulled=false;sh_.add(s)}
  rk.visible=sh_.visible=false;g.add(rk,sh_)}
const M_K=()=>car.M.black;
V.kind=k=>{const m=F.uVm.value;m.y=k||m.y;m.z=k?1:0;if(k)m.x=1;else if(rk)rk.visible=false};
// p: 0..1 докуда докатили (0 чистое стекло), fly: плёнку сорвали; -1 и потом 1 в меню: собрать шейдеры пылинкой
V.film=(p,fly)=>{if(!rk)return;const m=F.uVm.value;if(p<0){rk.visible=sh_.visible=true;rk.scale.setScalar(.002);sh_.scale.setScalar(.002);return}if(rk.scale.x<.5){rk.scale.setScalar(1);sh_.scale.setScalar(1);rk.visible=sh_.visible=false;return}
  if(fly){sT=0;sh_.visible=true;rk.visible=false;return}m.x=p;const z=.42-1.78*p;rk.visible=p>.01&&p<.985&&window.PIT&&PIT._.ev.some(e=>e.k==='film'&&e.s===1);for(const w of rk.children){const a=w.children[0];a.position.set(.695,.735+.03*Math.sin(p*22),z);a.rotation.x=.10*Math.sin(p*22)}};
function sheet(){if(!sh_||!sh_.visible||rk.scale.x<.5)return;const d=ORB.r||0;sT+=state==='pause'?0:Math.min(d,.05);if(sT>1.3||state==='menu'){sh_.visible=false;return}const t=sT;for(const s of sh_.children){const e=s.userData.e;s.position.set(e*(.74+1.0*t+.5*t*t),.74+1.5*t-.55*t*t,-.45-2.0*t-.7*t*t);s.rotation.set(t*3.1,e*(.25+t*1.7),e*(.3+t*2.3));s.scale.set(1,1-.35*Math.min(1,t),1-.45*Math.min(1,t*1.2))}}
// гирлянды вешают уже после машины, поэтому собираем их, когда список фонарей вырос
const GZ_=[];let gn=-1;const garl=()=>{if(LAMPS.length===gn)return;gn=LAMPS.length;GZ_.length=0;for(const l of LAMPS)if(l.ny&&l.z>0&&Math.abs(l.x-cx(l.z))<1&&l.y-height(l.x,l.z)>4.5)GZ_.push(l)};

// ================= СНЕГ КОПИТСЯ И СХОДИТ
V.clean=()=>{S.lo=S.re=S.tp=S.wh=S.roof=S.hood=0;S.fz=.35;car.dirt=.02;window.KORMA&&KORMA.clean()};
V.start=()=>{Object.assign(S,{lo:.30,re:.18,tp:.45,wh:.35,roof:.75,hood:.62,fz:.62});if(WX.snow<.3)S.lo=S.re=S.tp=S.wh=S.roof=S.hood=S.fz=0;A.vy=A.rl=A.rv=A.pt=A.pv=A.hv=A.hy=0;run=NY.run;window.KORMA&&KORMA.start()};
const puff=(n,z0,z1,y,k)=>{const c=car;for(let i=0;i<n;i++){_q.set((rn()-.5)*1.1,y+rn()*.05,lerp(z0,z1,rn())).applyQuaternion(c.q).add(c.pos);emit(_q.x,_q.y,_q.z,c.v.x*.75+(rn()-.5)*2.2,.6+rn()*1.6*k,c.v.z*.75+(rn()-.5)*2.2,.74,.79,.86,.55,.05+.09*rn()*k,.9,7,.5)}};
V.hit=dv=>{const k=clamp((dv-.8)/6,0,1);if(!k)return;if(F.uVq.value>.5){if(S.roof>.12)puff(6+14*k|0,-1.3,.1,1.06,k);if(S.hood>.12)puff(5+12*k|0,.7,1.6,.48,k)}S.roof*=1-.75*k;S.hood*=1-.95*k;S.lo*=1-.65*k;S.re*=1-.4*k;S.wh*=1-.4*k;A.hv-=.10*k;window.KORMA&&KORMA.hit(k)};
let run=-1,bt=0,dc=0;const _q=new V3();
function snow(dt){const c=car,v=Math.abs(c.speed),W=c.wheels,sn=WX.snow;let lo=0,on=0;for(const w of W){lo+=clamp((w.D||0)/.16,0,1)/4+w.off*.12;on+=w.on?.25:0}lo=Math.min(1,lo);window.KORMA&&KORMA.step(dt,lo,on,clamp(v/12,0,1.6)*on);
  const go=(k,r,cap)=>{if(S[k]<cap)S[k]=Math.min(cap,S[k]+dt*r)},off=(k,r)=>{S[k]=Math.max(0,S[k]-dt*r)},q=clamp(v/12,0,1.6)*on;
  if(sn>.3){go('lo',q*(.010+.085*lo),lerp(.50,1,lo));go('re',q*(.016+.05*lo),lerp(.62,1,lo));go('wh',q*(.10+.4*lo),lerp(.55,1,lo));const f=(.006+.012*WX.fall)*(1-sst(10,17,v))+.02*lo*q;go('roof',f,1);go('hood',f*.8,.9);go('tp',.03*(1-sst(12,20,v))+.02*lo,.8);go('fz',.004,.8);
    off('lo',.012*sst(19,27,v)*(1-lo));off('wh',.10*sst(15,26,v)*(1-lo));off('roof',.016*sst(15,26,v));off('hood',.004+.030*sst(12,24,v));off('tp',.012*sst(14,24,v))
    if(F.uVq.value>.5&&v>17&&(bt+=dt)>.10&&state==='play'&&!calm){bt=0;if(S.roof>.15)puff(1,-1.35,-1.1,1.09,.6);if(S.hood>.2)puff(1,.65,.9,.47,.4)}}
  else for(const k of['lo','re','tp','wh','roof','hood','fz'])off(k,.05+.1*WX.rain)}

// ================= КАЧКА: кузов едет на своих пружинах, колёса возвращаем ровно туда, где их поставила физика
const A=V.A={vy:0,ay:0,rl:0,rv:0,pt:0,pv:0,hy:0,hv:0,ax:0,az:0,avx:0,avz:0,cr:0,cv:0,cp:0,cw:0,vx:0,vz:0,gx:0,gz:0},Q=new THREE.Quaternion(),Qi=new THREE.Quaternion(),q0=new THREE.Quaternion(),Eu=new THREE.Euler(),PV=new V3(0,-.12,0),tv=new V3(),M4=new THREE.Matrix4(),v0=new V3(),v1=new V3(),yy=new V3(0,1,0),sv=[];
const spr=(p,v,t,w,z,dt)=>{A[v]+=((t-A[p])*w*w-2*z*w*A[v])*dt;A[p]+=A[v]*dt};
function sway(dt){const c=car,n=Math.max(1,Math.ceil(dt/.009)),h=dt/n,k=calm?.4:1,fl=(state==='play'&&!NOTES.on?1:0)*k;let on=0;for(const w of c.wheels)on+=w.on?.25:0;
  // ускорение в осях машины: им раскачиваем груз и антенну
  _q.set(c.v.x-A.vx,c.v.y-A.vy,c.v.z-A.vz).divideScalar(Math.max(dt,.004));A.vx=c.v.x;A.vy=c.v.y;A.vz=c.v.z;if(_q.lengthSq()>4e4)_q.set(0,0,0);_q.applyQuaternion(q0.copy(c.q).conjugate());const e=1-Math.exp(-dt*14);A.gx+=(clamp(_q.x,-12,12)-A.gx)*e;A.gz+=(clamp(_q.z,-12,12)-A.gz)*e;A.ay+=(clamp(_q.y,-30,30)-A.ay)*(1-Math.exp(-dt*30));
  const cab=camMode===2?0:1,r=clamp((c.al||0)*.0034,-.030,.030)*on*fl,p=clamp(-(c.af||0)*.0026,-.018,.026)*on*fl,y=clamp(-A.ay*.0011,-.022,.022)*fl;
  for(let i=0;i<n;i++){spr('rl','rv',r,8.5,.30,h);spr('pt','pv',p,9.5,.32,h);spr('hy','hv',y,13,.22,h);
    spr('ax','avx',clamp(-A.gx*.020-A.rv*.10,-.30,.30),15,.07,h);spr('az','avz',clamp(-A.gz*.016-.0045*Math.max(0,c.speed)+(A.ay*.004),-.32,.20),14,.07,h);
    spr('cr','cv',clamp(A.gx*.0052,-.05,.05)*fl,11,.16,h);spr('cp','cw',clamp(-A.gz*.0040+A.ay*.0010,-.04,.04)*fl,12,.16,h)}
  A.rl=clamp(A.rl,-.05,.05);A.pt=clamp(A.pt,-.045,.045);A.hy=clamp(A.hy,-.035,.035);
  Q.setFromEuler(Eu.set(A.pt*cab,0,A.rl*cab));tv.copy(PV).applyQuaternion(Q).negate().add(PV);tv.y+=A.hy*cab}
function pose(){const c=car,g=c.g;q0.copy(g.quaternion);g.position.add(v0.copy(tv).applyQuaternion(q0));g.quaternion.multiply(Q);Qi.copy(Q).conjugate();sv.length=0;
  for(const h of[...c.vis,c.ax]){sv.push([h,h.rotation.x,h.rotation.y,h.rotation.z]);h.position.sub(tv).applyQuaternion(Qi);h.quaternion.premultiply(Qi)}
  g.updateMatrix();U.cabM.value.copy(g.matrix).invert();if(camMode===2)ant.visible=bead.visible=false;
  // груз качается вокруг дна, мешок чуть сильнее. Пустое место и летящие вещи не трогаем
  const a=A.cr,b=A.cp;for(let i=0;i<c.cargo.length;i++){const o=c.cargo[i];if(o.parent!==g||PIT.on)continue;const k=[.7,1.25,.8,.55][i]||.7,u=o.userData;o.quaternion.setFromEuler(Eu.set(b*k,0,a*k)).multiply(u.hq);o.position.set(u.home.x-a*k*.10,u.home.y,u.home.z+b*k*.10)}
  const s=DEMO.sack;if(s){const vis=s.visible&&s.parent===g&&V.on;if(s.parent===g){s.rotation.x=b*1.7;s.rotation.z=a*1.7}guy.visible=vis;if(vis){const z=s.children[0].scale.y*s.scale.y,y=.50*z;v0.set(-a*1.7*y,y,b*1.7*y).add(s.position);const R=GARAGE.P&&GARAGE.P.rack&&GARAGE.P.rack.visible?.64:.56;
    for(let i=0;i<4;i++){const sx=i%2?1:-1,sz=i>1?1:-1;v1.set(sx*R,1.262,clamp(s.position.z+sz*.62,-1.40,.0));Eu.set(0,0,0);tv2.subVectors(v1,v0);const L=tv2.length(),w=.10*s.children[0].scale.x;v2.copy(v0);v2.x+=tv2.x/L*w;v2.z+=tv2.z/L*w;tv2.subVectors(v1,v2);const l=tv2.length();q0.setFromUnitVectors(yy,tv2.divideScalar(l));guy.setMatrixAt(i,M4.compose(v2.add(v1).multiplyScalar(.5),q0,sc.set(1,l,1)))}guy.instanceMatrix.needsUpdate=true}}
  // хлыст антенны
  {const p=aG.attributes.position,P=p.array,X=A.ax,Z=A.az-.10;for(let i=0;i<P.length;i+=3){const t=aB0[i+1],q=t*t*AL*.9;P[i]=aB0[i]+X*q+.0022*Math.sin(U.t.value*41+t*5)*t*clamp(Math.abs(c.speed)/20,0,1);P[i+1]=AL*t*(1-.35*(X*X+Z*Z)*t);P[i+2]=aB0[i+2]+Z*q}p.needsUpdate=true;const q=AL*.9;bead.position.set(aP.x+X*q,aP.y+AL*(1-.35*(X*X+Z*Z))+.012,aP.z+Z*q)}}
const v2=new V3(),tv2=new V3(),sc=new V3();
let t0=0;
function step(){const c=car,dt=clamp(U.t.value-t0,0,.05);t0=U.t.value;const q=V.on&&(post.q>0||!(typeof LEGKO!=='undefined'&&LEGKO))?1:0;/* на компьютере краска Кочки одна на всех ступенях: иначе на простой машина белела */F.uVq.value=q;if(NY.run!==run)V.start();if(dt&&state==='play'&&!(window.PIT&&PIT.hold))snow(dt);
  // на простой картинке всё по-старому: прежний снег из общей вставки, без шапок, верёвок и качки
  uC.value.set(CAPS[0][5]*sst(.04,1,S.roof),CAPS[1][5]*sst(.04,1,S.hood));cap.visible=q>0&&(S.roof>.05||S.hood>.05);
  sheet();window.KORMA&&KORMA.draw();for(const o of EX)o.visible=q>0;if(q){if(dt)sway(dt);pose()}else guy.visible=false}
{const f=buildCar;buildCar=s=>{f(s);build()}}{const f=syncCar;syncCar=()=>{for(const[h,x,y,z]of sv)h.rotation.set(x,y,z);sv.length=0;f();if(cap)step()}}

// ================= СВЕТ И ОКРУЖЕНИЕ: раз в кадр
const mix=(o,a,b,k)=>o.value.setRGB(lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k));
function light(){const c=car,z=c.pos.z,x=cx(z),nt=WX.nt,on=c.lights&&c.hp>0&&!dead?1:0,sk=sky.material.uniforms;if(!F.uVq.value)return;
  F.uVs.value.set(window.KORMA?KORMA.lo(S.lo):S.lo,S.re,S.tp,S.wh);F.uVe.value.set(S.fz,on*(.10+.55*nt)*(camMode===2?.26:1),on*sst(.25,.8,nt),WX.snow);
  // днём небо берём как есть, ночью отражения подсвечены: чёрное небо в чёрном лаке ничего не показывает
  const h=sk.a.value,b=sk.b.value;mix(F.uVh,[h.r*1.05,h.g*1.05,h.b*1.05],[.19,.25,.38],nt);mix(F.uVk,[b.r*.9,b.g*.9,b.b*.9],[.012,.020,.045],nt);const g=lerp(.12,.40,WX.snow);mix(F.uVg,[g*.95,g,g*1.05],[.085,.105,.155],nt);const f=lerp(.03,.13,WX.snow);mix(F.uVf,[f*.92,f,f*1.06],[.012,.018,.032],nt);
  const wd=land(z),pz=z>PZ0-6&&z<PZ1+6?0:1,tr=(u)=>(1-Math.max(flatK(z,u),poleK(z,u)))*pz*(wd==='dacha'?.55:wd==='field'?.45:1),e=.06;F.uVt.value.x+=(tr(11)-F.uVt.value.x)*e;F.uVt.value.y+=(tr(-11)-F.uVt.value.y)*e;
  garl();let a=1e4,d=-1e4,G=0;if(NY.on)for(const l of GZ_){if(l.z>z){if(l.z<a&&l.z-z<62){a=l.z;if(!l.off)G=1}}else if(z-l.z<62&&l.z>d){d=l.z;if(!l.off)G=1}}F.uVz.value.set(a,d);const ok=G&&!(DEMO._&&DEMO.dark&&z<DEMO.dark.value)?1:0;F.uVt.value.z+=(ok*nt-F.uVt.value.z)*.08;F.uVt.value.w+=((wd==='dacha'||wd==='street'?1:0)*nt-F.uVt.value.w)*.05;
  F.uVr.value.set(x,cxd(z),height(c.pos.x,z),z);F.uVn.value.set(nt,sst(4,13,Math.abs(c.speed)),z<4190&&Math.abs(c.pos.x-x)<7&&WX.snow>.2?1:0);
  // габариты тоже красят снег за кормой, не только стоп-сигнал
  if(on&&nt>.3)c.rl.intensity=Math.max(c.rl.intensity,.02*nt)}
return V})():null;
