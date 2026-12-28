// Снег на корме: за дорогу зад обрастает комьями, пылью и валиком на бампере. window.KORMA
// Один рисунок на весь зад (KORMA.tex, 512x256, метры в осях машины): R — порог, с какого количества снега точка покрыта, GB — уклон порога (им наклоняем нормаль комка), A — рваная пыль.
// Количество s одно на всех: 0 чисто, .2 лёгкая пыль, 1 зад облеплен. Картинку кладут шейдеры кузова (врезки в vani_vid.js), объём — сетки на бампере и запаске.
// Только для глаз и только на полной и средней картинке: на простой s уходит в ноль, на телефоне файла как будто нет.
window.KORMA=window.VID&&!(typeof LEGKO!=='undefined'&&LEGKO)?(()=>{
const X0=-.92,Y0=-.34,WX_=1.84,HY=1.28,TW=512,TH=256,GM=22;
const K={uM:{value:new THREE.Matrix3()},s:.12,sp:.55,k:0,on:1,ms:0},U_={uKt:{value:null},uKr:{value:new THREE.Vector4()},uKb:{value:[0,1,2].map(()=>new THREE.Vector4(0,0,.1,0))},uKq:{value:0}};K.U=U_;
// ================= РИСУНОК
let sd=4711;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;// свой жребий, общий не трогаем
const LT=new Float32Array(65536);for(let i=0;i<65536;i++)LT[i]=rn();
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);const a=i&255,b=(i+1)&255,c=(j&255)<<8,d=((j+1)&255)<<8,p=LT[a+c],q=LT[a+d];return p+(LT[b+c]-p)*f+((q+(LT[b+d]-q)*f)-(p+(LT[b+c]-p)*f))*g};
const KY=[[-.34,.16],[-.20,.20],[-.01,.24],[.03,.30],[.08,.22],[.105,.30],[.14,.48],[.20,.60],[.27,.62],[.34,.74],[.42,.92],[.52,1.08],[.62,1.3],[.94,1.6]],base=y=>{for(let i=1;i<KY.length;i++)if(y<KY[i][0]){const a=KY[i-1],b=KY[i];return lerp(a[1],b[1],clamp((y-a[0])/(b[0]-a[0]),0,1))}return 1.6};
const led=(x,y,w,y0,k)=>x<w&&y>y0-.004?k*Math.exp(-Math.max(0,y-y0)/.013)*sst(w,w-.03,x):0;
// порог в точке зада. Низ и углы обрастают раньше, у фонарей тепло, на полочках (ручка, значок, рамка стекла) лежит холмиком
function tf(x,y){const a=Math.abs(x),n1=vn(x*6.1+40,y*7.7+9)*.62+vn(x*13+7,y*15+70)*.38,n2=vn(x*29+3,y*33+20)*.6+vn(x*61+90,y*67+5)*.4,n3=Math.abs(vn(x*17+61,y*23+44)-.5)*2;let t=base(y)+(n1-.5)*.98+(n2-.5)*.52+.22*(1-sst(0,.22,n3))*sst(-.05,.12,y)/* трещины: комья не сплошной лист */-.12*sst(.50,.80,a)*sst(.62,.30,y);
  if(y>.10&&y<.32){const dx=Math.max(0,Math.abs(a-.4715)-.182),dy=Math.max(0,Math.abs(y-.195)-.062),d=Math.hypot(dx,dy);t+=.42*Math.exp(-d/.016);if(d===0)t=Math.max(t,.60+.5*sst(.145,.185,y)*sst(.19,.14,Math.abs(a-.4715))+(n1-.5)*.8+(n2-.5)*.3)}// фонарь
  if(a<.245&&y>.136&&y<.262)t=lerp(1.75,.62+(n1-.5)*.7+(n2-.5)*.36,Math.max(sst(.163,.146,y),sst(.216,.240,a)*sst(.215,.165,y)));// номер: снег только на рамке, снизу и по нижним углам, буквы греет лампочка
  t+=.30*sst(1.3,.72,Math.hypot(x/.078,(y-.434)/.056)+(n2-.5)*.35);/* значок: колесо и кочка, без таблички */if(a<.066&&y>.329&&y<.370)t+=.25;t-=/* на значке снег не лежит */led(a,y,.070,.369,.50)+led(a,y,.170,.280,.42);
  if(y>.548&&y<.915&&a<.535){const e=(n1-.5)*.62+(n2-.5)*.30,q=(cx_,cy,k)=>Math.hypot(a-cx_,(y-cy)*1.25)*k;t=Math.min(.50+q(.50,.560,2.5),.80+Math.max(0,y-.572)*10,.86+q(.42,.905,4.2))+e}// стекло: углы и нижняя кромка
  return t}
const ds=(x,y)=>sst(.34,.74,vn(x*10+5,y*8+33)*.55+vn(x*27+60,y*24+2)*.45)*(.45+.55*vn(x*120,y*110+8));
K.tf=tf;
function bake(){const t0=performance.now(),W=TW,H=TH,T=new Float32Array(W*H),D=new Uint8Array(W*H*4),dx=WX_/W,dy=HY/H;for(let j=0;j<H;j++)for(let i=0;i<W;i++)T[j*W+i]=tf(X0+(i+.5)*dx,Y0+(j+.5)*dy);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i,o=k*4,gx=(T[j*W+Math.min(W-1,i+1)]-T[j*W+Math.max(0,i-1)])/(2*dx),gy=(T[Math.min(H-1,j+1)*W+i]-T[Math.max(0,j-1)*W+i])/(2*dy),l=Math.hypot(gx,gy),m=l>GM?GM/l:1;D[o]=clamp(T[k]/1.6,0,1)*255;D[o+1]=(.5+.5*gx*m/GM)*255;D[o+2]=(.5+.5*gy*m/GM)*255;D[o+3]=ds(X0+(i+.5)*dx,Y0+(j+.5)*dy)*255}
  const t=new THREE.DataTexture(D,W,H,THREE.RGBAFormat);t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;K.ms+=performance.now()-t0;return t}
// ================= ШЕЙДЕР. uKr: x сколько снега, y горят ли фонари сзади, z снег или мокрая каша, w насколько придержать белое под лампами; uKb: где ком отвалился (x, y, радиус, насколько голо)
K.PARS=`uniform sampler2D uKt;uniform vec4 uKr,uKb[3];
#if __VERSION__ >= 300
#define krG textureGrad
#else
#define krG(t,u,x,y) texture2D(t,u)
#endif
// x порог, yz уклон порога на метр, w пыль
vec4 krT(vec2 p,vec2 x,vec2 y){const vec2 q=vec2(${(1/WX_).toFixed(5)},${(1/HY).toFixed(5)});vec4 k=krG(uKt,clamp((p-vec2(${X0},${Y0}))*q,.012,.988),x*q,y*q);k.x*=1.6;k.yz=(k.yz-.5)*${2*GM}.;
 for(int i=0;i<3;i++)k.x+=uKb[i].w*(1.-smoothstep(.62,1.,length((p-uKb[i].xy)*vec2(1.,1.35))/uKb[i].z+(k.w-.5)*.35));return k;}
// x ком, y пыль, z кромка кома, w насколько глубоко
vec4 krC(vec4 k,vec2 p,float w){float q=uKr.x-k.x,e=.016+length(k.yz)*w*.8,c=smoothstep(-e,e,q),f=smoothstep(.40+.34*uKr.x,-.06,p.y)*smoothstep(0.,.32,uKr.x);return vec4(c,f*k.w*(.72-.12*uKr.x)*(1.-c),smoothstep(-e,.02,q)*(1.-smoothstep(.05,.17,q)),clamp(q*2.2,0.,1.));}
// крупинки, только вблизи: тот же рисунок мелко
vec4 krD(vec2 p,vec2 x,vec2 y){vec4 k=krG(uKt,p*vec2(3.7,5.3),x*vec2(3.7,5.3),y*vec2(3.7,5.3));k.yz=(k.yz-.5)*2.;return k;}
vec3 krR(vec2 p){vec2 l=max(abs(vec2(abs(p.x)-.4715,p.y-.195))-vec2(.165,.045),0.);return vec3(1.,.045,.022)*exp(-dot(l,l)*330.)*uKr.y;}
#define KR_W max(length(dFdx(vL.xy)),length(dFdy(vL.xy)))
`;
const NM='uniform highp mat3 normalMatrix;\n#define nM normalMatrix\n';
K.nm=n=>n==='acc'||n==='chas'||n==='plate'?NM:'';
// кузов, бампер, рама. Первая врезка меняет старую плёнку на комья, вторая наклоняет нормаль
K.low=`float kw_=0.;vec4 kk_=vec4(0.),kc_=vec4(0.);if(uKr.x>.001){vec2 kx_=dFdx(vL.xy),ky_=dFdy(vL.xy);kw_=max(smoothstep(-1.36,-1.46,vL.z)*smoothstep(-.02,-.24,n_.z),smoothstep(.45,.7,n_.y)*step(vL.y,.42)*smoothstep(-1.70,-1.76,vL.z));vec2 p_=vL.xy;float d_=0.;
 // угол кузова: на борт снег заходит зеркально и рвано сходит на нет
 if(abs(n_.x)>.55&&vL.z<-1.40){float b_=smoothstep(.55,.75,abs(n_.x));d_=max(vL.z+1.80,0.)*b_;p_.x-=sign(p_.x)*d_;kx_.x+=dFdx(vL.z)*b_;ky_.x+=dFdy(vL.z)*b_;kw_=max(kw_,b_*smoothstep(-1.40,-1.52,vL.z));}
 if(kw_>.004){kk_=krT(p_,kx_,ky_);kk_.x+=d_*2.4;kc_=krC(kk_,p_,max(length(kx_),length(ky_)));kc_.y*=1.-.9*smoothstep(.55,.75,abs(n_.x));/* на борту без пыли */vs_=mix(vs_,max(kc_.x*.97,kc_.y),kw_);z_*=1.-kw_;diffuseColor.rgb*=1.-kw_*(1.-kc_.x)*.45*smoothstep(-.13,.0,uKr.x-kk_.x)*clamp(.35-kk_.z*.10,0.,1.);}}`;
K.low2=`if(kw_>.004){if(vd_<6.5&&kc_.x>0.){vec4 g_4=krD(vL.xy,dFdx(vL.xy),dFdy(vL.xy));float n_4=smoothstep(6.5,3.5,vd_);kk_.yz+=g_4.yz*9.*n_4;diffuseColor.rgb*=1.+kw_*kc_.x*n_4*(g_4.w-.5)*.22;}diffuseColor.rgb*=(1.+kw_*kc_.x*(.42*kc_.w-.22+.10*(kk_.w-.5)))*(1.-uKr.w*max(kc_.x,kc_.y)*kw_);vec3 X_=nM*vec3(1.,0.,0.),Y_=nM*vec3(0.,1.,0.);normal=normalize(normal+(X_*kk_.y*(1.-smoothstep(.55,.75,abs(normalize(vN).x)))+Y_*kk_.z)*(.026+.066*kc_.z)*kc_.x*kw_);totalEmissiveRadiance+=krR(vL.xy)*vs_*kw_*.55;}`;
K.red=`if(uKr.x>.001&&vL.z<-1.7){vec4 k_=krT(vL.xy,dFdx(vL.xy),dFdy(vL.xy)),c_=krC(k_,vL.xy,KR_W);float a_=max(c_.x*.90,c_.y*.7);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.67,.74)*(1.-uKr.w),a_);roughnessFactor=mix(roughnessFactor,.92,a_);metalnessFactor*=1.-a_;totalEmissiveRadiance=totalEmissiveRadiance*(1.-.80*a_)+vec3(1.,.05,.025)*uKr.y*.9*a_;normal=normalize(normal+(nM*vec3(k_.yz,0.))*(.02+.07*c_.z)*c_.x);}`;
// задний номер лежит в своих осях и повёрнут лицом назад
K.plate=`if(uKr.x>.001){float b_=smoothstep(.2,-.2,dot(normalize((vec4(normal,0.)*viewMatrix).xyz),uNf));if(b_>.01){vec2 p_=vec2(-vL.x,vL.y+.198);vec4 k_=krT(p_,dFdx(p_),dFdy(p_)),c_=krC(k_,p_,KR_W);float a_=max(c_.x*.93,c_.y*.55)*b_;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.67,.74)*(1.-uKr.w)*(.86+.3*c_.w),a_);roughnessFactor=mix(roughnessFactor,.92,a_);normal=normalize(normal+(nM*vec3(-k_.y,k_.z,0.))*(.02+.07*c_.z)*c_.x*b_);}}`;
K.glass=`if(uKr.x>.001&&vL.z<-1.4){vec4 k_=krT(vL.xy,dFdx(vL.xy),dFdy(vL.xy)),c_=krC(k_,vL.xy,KR_W);float f_=smoothstep(.42,-.10,k_.x-uKr.x)*k_.w*.40*(1.-c_.x);vf_=max(vf_,max(c_.x*.96,f_)*(1.-.45*uCab));}`;
K.fx=s=>Object.assign(s.uniforms,U_);
// чужие машины: тот же приём попроще. Поток считает комья по шуму от высоты колеса, свои огни и фургоны с надписями почти чистые
const UD={uKt:U_.uKt,uKr:{value:new THREE.Vector4()},uKb:{value:[0,1,2].map(()=>new THREE.Vector4(0,0,.1,0))}};K.UD=UD;
K.auto=s=>{s.uniforms.uKq=U_.uKq;s.vertexShader='varying float vO;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=normal.z;');s.fragmentShader='varying float vO;uniform float uKq;\n'+s.fragmentShader};
K.autoC=`float ks_=0.;if(uKq*uSn>.05&&vO<-.2&&uK.z>0.){float H_=uA.z*2.2,a_=fb(vL.xy*vec2(3.1,4.2)+uA.y*3.),b_=vn(vL.xy*vec2(17.,21.)),d_=vn(vL.xy*47.),t_=(H_-vL.y)/H_*1.15+(a_-.5)*1.5+(b_-.5)*.62+(d_-.5)*.18;
     float c_=smoothstep(.20,.30,t_),f_=smoothstep(uA.z*7.,uA.z*1.2,vL.y)*(.25+.75*smoothstep(.25,.75,a_*.6+b_*.4))*.42*(.5+.5*d_);ks_=max(c_*.96,f_)*smoothstep(-.2,-.5,vO)*smoothstep(.18,.8,vP.w)*uKq*smoothstep(.05,.6,uSn)*(1.-.80*step(abs(vP.x-.42),.01)*step(vP.z,.5)*step(abs(vL.x),.27))/* номер */;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.60,.65,.72)*(.80+.30*smoothstep(.2,.8,t_)+.16*(d_-.5)),ks_);}`;
// Кочка ДПС: кузов тот же, поэтому и рисунок тот же, что у нашей
K.dps=s=>{Object.assign(s.uniforms,UD);let f=s.fragmentShader;f=f.replace('void main() {',()=>NM+K.PARS+'void main() {').replace('#include <emissivemap_fragment>',()=>`#include <emissivemap_fragment>
if(uKr.x>.001&&vL.z<-1.40){vec4 k_=krT(vL.xy,dFdx(vL.xy),dFdy(vL.xy)),c_=krC(k_,vL.xy,KR_W);float w_=smoothstep(-.02,-.24,normalize(vO).z),a_=max(c_.x*.97,c_.y)*w_;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.67,.74)*(.80+.40*c_.w),a_);roughnessFactor=mix(roughnessFactor,.92,a_);metalnessFactor*=1.-a_;totalEmissiveRadiance*=1.-.8*a_;normal=normalize(normal+(nM*vec3(k_.yz,0.))*(.026+.066*c_.z)*c_.x*w_);}`);s.fragmentShader=f};
// ================= ОБЪЁМ: валик на бампере и шапка на запаске. aB нормаль железа, aK: порог, толщина, жребий
let mat=null,bump=[null,null],bmp=null,cap=null;
function snowM(){const m=std({color:0xd3d9e2,roughness:.94,snow:0,side:THREE.DoubleSide});m.onBeforeCompile=s=>{Object.assign(s.uniforms,U_,{uKs:K.uS=K.uS||{value:0}});
   s.vertexShader='attribute vec3 aB,aK;uniform vec4 uKr,uKb[3];uniform float uKs;varying vec4 vT;varying float vH;\n'+s.vertexShader.replace('#include <beginnormal_vertex>',`float t_=aK.x;if(t_<8.){for(int i=0;i<3;i++)t_+=uKb[i].w*(1.-smoothstep(.62,1.,length((position.xy-uKb[i].xy)*vec2(1.,1.35))/uKb[i].z));t_=uKr.x-t_;}else t_=uKs*1.3-(t_-8.);
    float h_=clamp(t_/.42,0.,1.);h_*=2.-h_;vec3 objectNormal=normalize(mix(aB,normal,min(1.,h_*1.4)));`).replace('#include <begin_vertex>','vec3 transformed=position+aB*(h_*aK.y+.0015);vT=vec4(position,t_);vH=h_*aK.y;');
   s.fragmentShader='varying vec4 vT;varying float vH;uniform sampler2D uKt;uniform vec4 uKr;\n'+s.fragmentShader.replace('void main() {','void main() {\nvec2 q_=vT.z<-1.6?vec2(vT.x*.93+.03,vT.y+(vT.z+1.90)*1.1+.13):vT.xz*vec2(1.3,.9)+vec2(0.,.30);vec4 k_=texture2D(uKt,(q_-vec2('+X0+','+Y0+'))/vec2('+WX_+','+HY+'));if(vT.w<.004||vH<.0045+(vT.z<-1.6?.010:.022)*(k_.r-.25))discard;').replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    {diffuseColor.rgb*=1.-uKr.w*(vT.z<-1.6?1.:1.2)/* шапка на запаске ближе к лампе */;vec2 g_=(k_.gb-.5)*44.;float v_4=length(vViewPosition);if(v_4<6.5){vec4 d_4=texture2D(uKt,q_*vec2(3.7,5.3));float n_4=smoothstep(6.5,3.5,v_4);g_+=(d_4.gb-.5)*20.*n_4;diffuseColor.rgb*=1.+n_4*(d_4.a-.5)*.24;}vec3 X_=(viewMatrix*vec4(kM[0],0.)).xyz,Y_=(viewMatrix*vec4(kM[1],0.)).xyz;normal=normalize(normal+(X_*g_.x+Y_*g_.y)*(vT.z<-1.6?.036:.022));diffuseColor.rgb*=vT.z<-1.6?.80+.34*smoothstep(.004,.030,vH)-.22*(k_.r-.35):.84+.24*smoothstep(.004,.04,vH);}
    if(vT.z<-1.6){float d_=smoothstep(.02,-.10,vT.y);diffuseColor.rgb*=mix(vec3(1.),vec3(.72,.71,.70),d_*.6);vec2 l_=max(abs(vec2(abs(vT.x)-.4715,vT.y-.195))-vec2(.165,.045),0.);totalEmissiveRadiance+=vec3(1.,.045,.022)*exp(-dot(l_,l_)*170.)*uKr.y*.38;}`);s.uniforms.kM=K.uM;s.fragmentShader='uniform mat3 kM;\n'+s.fragmentShader;nivL(s)};m.customProgramCacheKey=()=>'vkor';return m}
// сетка по точкам: P(i,j) точка железа, N(i,j) его нормаль, A(i,j) [порог, толщина]
function shell(nx,ny,P,N,A,ring){let fl=0;const p=[],b=[],k=[],n=[],I=[],at=(i,j)=>{i=ring?(i+nx)%nx:clamp(i,0,nx-1);j=clamp(j,0,ny-1);const a=P(i,j),q=N(i,j),h=A(i,j)[1];return[a[0]+q[0]*h,a[1]+q[1]*h,a[2]+q[2]*h]};
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=P(i,j),q=N(i,j),e=A(i,j);p.push(...a);b.push(...q);k.push(e[0],e[1],0);const u0=at(i-1,j),u1=at(i+1,j),v0=at(i,j-1),v1=at(i,j+1),u=[u1[0]-u0[0],u1[1]-u0[1],u1[2]-u0[2]],v=[v1[0]-v0[0],v1[1]-v0[1],v1[2]-v0[2]];let x=u[1]*v[2]-u[2]*v[1],y=u[2]*v[0]-u[0]*v[2],z=u[0]*v[1]-u[1]*v[0],l=Math.hypot(x,y,z)||1;if(x*q[0]+y*q[1]+z*q[2]<0){l=-l;fl--}else fl++;n.push(x/l,y/l,z/l)}
  for(let j=0;j<ny-1;j++)for(let i=0;i<(ring?nx:nx-1);i++){const a=j*nx+i,c=j*nx+(i+1)%nx;fl<0?I.push(a,a+nx,c,c,a+nx,c+nx):I.push(a,c,a+nx,c,c+nx,a+nx)}
  const g=new THREE.BufferGeometry();for(const[q,a]of[['position',p],['normal',n],['aB',b],['aK',k]])g.setAttribute(q,new THREE.Float32BufferAttribute(a,3));g.setIndex(I);return g}
// форма бампера снимается с того железа, что стоит на машине: сверху высота, сзади глубина
function roll(L){const HX=.86,NX_=76,sx=2*HX/(NX_-1),ys=[],TY=new Float32Array(NX_).fill(-9),YB=-.03,YT=.135,NY_=34,sy=(YT-YB)/(NY_-1),ZM=new Float32Array(NX_*NY_).fill(9);
  for(const g of L){const P=g.attributes.position.array,I=g.index?g.index.array:null,n=I?I.length:P.length/3;for(let t=0;t<n;t+=3){const a=(I?I[t]:t)*3,b=(I?I[t+1]:t+1)*3,c=(I?I[t+2]:t+2)*3;if(Math.min(P[a+2],P[b+2],P[c+2])>-1.62||Math.max(P[a+1],P[b+1],P[c+1])>YT||Math.max(P[a+1],P[b+1],P[c+1])<YB)continue;
    const x0=P[a],y0=P[a+1],ux=P[b]-x0,uy=P[b+1]-y0,vx=P[c]-x0,vy=P[c+1]-y0,d=ux*vy-uy*vx;if(Math.abs(d)<1e-10)continue;const i0=Math.max(0,Math.ceil((Math.min(x0,P[b],P[c])+HX)/sx)),i1=Math.min(NX_-1,Math.floor((Math.max(x0,P[b],P[c])+HX)/sx)),j0=Math.max(0,Math.ceil((Math.min(y0,P[b+1],P[c+1])-YB)/sy)),j1=Math.min(NY_-1,Math.floor((Math.max(y0,P[b+1],P[c+1])-YB)/sy));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const px=-HX+i*sx-x0,py=YB+j*sy-y0,r=(px*vy-py*vx)/d,s=(ux*py-uy*px)/d;if(r<-.01||s<-.01||r+s>1.01)continue;const z=P[a+2]+r*(P[b+2]-P[a+2])+s*(P[c+2]-P[a+2]),k=j*NX_+i;if(z<ZM[k])ZM[k]=z}}}
  const lo=new Int16Array(NX_),hi=new Int16Array(NX_);for(let i=0;i<NX_;i++){let a=-1,b=-1;for(let j=0;j<NY_;j++)if(ZM[j*NX_+i]<-1.60){if(a<0)a=j;b=j}lo[i]=a;hi[i]=b}
  // дырки и отдельные болты сглаживаем по соседям
  const zy=(i,j)=>{i=clamp(i,0,NX_-1);const a=lo[i];if(a<0)return-1.7;let s=0,w=0;for(let q=-2;q<=2;q++){const u=clamp(i+q,0,NX_-1);if(lo[u]<0)continue;for(let e=-1;e<=1;e++){const z=ZM[clamp(j+e,lo[u],hi[u])*NX_+u];if(z<0){s+=z;w++}}}return w?s/w:-1.7};
  const Vn=13,IN=.075,prof=[];for(let i=0;i<NX_;i++){const x=-HX+i*sx,a=lo[i],b=hi[i],R=[];const yt=b<0?.05:YB+b*sy,yb=a<0?0:YB+a*sy;for(let v=0;v<Vn;v++){let P,N;if(v<5){const e=v/4,z=lerp(zy(i,b)+IN,zy(i,b)+.004,e);P=[x,yt+.001,z];N=[0,1-.25*e*e,-.15-.75*e*e*e]}else if(v<11){const e=(v-4)/6,y=lerp(yt,yb,e);P=[x,y,zy(i,clamp(Math.round((y-YB)/sy),a,b))];N=[0,.55*(1-e)*(1-e)-.45*e*e*e,-1]}else{const e=(v-10)/2;P=[x,yb-.002,zy(i,a)+.03*e];N=[0,-1,-.5*(1-e)]}
      const s=Math.sign(x)*sst(.74,.86,Math.abs(x))*.8;N[0]=s;const l=Math.hypot(...N);R.push([P,N.map(q=>q/l)])}prof.push(R)}
  const A=(i,v)=>{const x=-HX+i*sx,R=prof[i][v][0],m=vn(x*10.5+3,v*.45+11)*.50+vn(x*24+50,v*.85+4)*.34+vn(x*49+9,v*1.3+60)*.16,e=sst(.862,.80,Math.abs(x))*(lo[i]<0?0:1),H=v<5?lerp(.052,.040,v/4)*(v?1:.3):v<11?lerp(.030,.018,(v-4)/6):.026*(v<Vn-1?1:0);
    return[(v<5?.24+(vn(x*7.3+20,3)-.5)*.46:tf(x,R[1]))+(m<.36?.16:0),e*H*Math.max(0,(m-.27)*2.0)]};
  return shell(NX_,Vn,(i,v)=>prof[i][v][0],(i,v)=>prof[i][v][1],A)}
// запаска: снег в чаше диска и на боковине, края неровные
function tyre(){const NS=36,NR=9,R0=.335,Pt=(i,j)=>{const a=i/NS*6.2832,r=.015+j/(NR-1)*(R0-.015),y=r<.17?.045+.02*sst(.05,.17,r):lerp(.066,.100,sst(.17,.22,r))-.022*sst(.29,.335,r);return[Math.cos(a)*r,y,Math.sin(a)*r]},Nn=(i,j)=>{const a=i/NS*6.2832,e=j/(NR-1),o=.75*sst(.80,1,e),l=Math.hypot(1,o);return[Math.cos(a)*o/l,1/l,Math.sin(a)*o/l]};
  return shell(NS,NR,Pt,Nn,(i,j)=>{const P=Pt(i,j),r=Math.hypot(P[0],P[2]),m=vn(P[0]*9+31,P[2]*9+17)*.6+vn(P[0]*21+5,P[2]*21+80)*.4;const w=vn(P[0]*6+71,P[2]*6+9),e=sst(.340,.285,r+(w-.5)*.10);return[8+.08+.40*sst(.18,.33,r)*(.3+1.1*w)+.25*(m-.5),e*(.024+.095*Math.max(0,m-.12)+.045*sst(.20,.05,r))]},true)}
function which(){const P=typeof GARAGE!=='undefined'&&GARAGE.P;return P&&P.bumper&&P.bumper.visible&&P.bumper.scale.x>.5?1:0}
function make(w){let L;if(w){L=[];GARAGE.P.bumper.traverse(o=>{if(o.isMesh&&o.name!=='tp_red'&&o.name!=='tp_plate')L.push(o.geometry)})}else L=[car.accM.geometry];const g=roll(L),o=new THREE.Mesh(g,mat);o.name='korma_val';o.receiveShadow=true;o.frustumCulled=false;car.g.add(o);
  car.dent.push({g,p0:g.attributes.position.array.slice()});/* вмятина на корме мнёт и валик, ремонт выправляет обоих */return o}
K.build=()=>{const t0=performance.now();U_.uKt.value=bake();mat=snowM();bump[0]=make(0);const so=car.cargo.find(o=>o.userData.name==='spare');if(so){cap=new THREE.Mesh(tyre(),mat);cap.name='korma_shapka';cap.receiveShadow=true;so.add(cap)}K.ms=performance.now()-t0};
// ================= КОПИТСЯ И СХОДИТ. Зовёт vani_vid.js
const _p=new V3();let air=0,vy=0,bi=0,wrap=0;const B=U_.uKb.value;
K.start=()=>{K.s=WX.snow<.3?0:.20+.50*clamp((car.pos.z-1200)/1200,0,1)/* «ещё раз» посреди погони: корма уже облеплена */;K.sp=WX.snow<.3?0:.62;for(const b of B)b.w=0;air=0};
K.clean=()=>{K.s=K.sp=0;for(const b of B)b.w=0};
// сколько снега на порогах и за колёсами: обрастают вместе с кормой
K.lo=l=>lerp(l,Math.max(l,.30+.62*K.s),K.k*(K.s>.02?1:0));
// ком отвалился: место голое, крупная крошка летит следом
function drop(x,y,r,n,k){if(K.s<.18)return;const b=B[bi=(bi+1)%3];b.set(x,y,r,.75);const c=car;if(post.q>0)for(let i=0;i<n;i++){_p.set(x+(rn()-.5)*r*1.6,y+(rn()-.5)*r,-1.92-rn()*.08).applyQuaternion(c.q).add(c.pos);const f=.55+.35*rn(),w=(.74+.14*rn())*lerp(1,2.0,WX.nt);emit(_p.x,_p.y,_p.z,c.v.x*f+(rn()-.5)*2.0,(.4+rn()*1.8)*k,c.v.z*f+(rn()-.5)*2.0,w,w*1.07,w*1.16,.95,.014+.045*rn()*rn(),1.1,9.8,0)}
  if(post.q>0&&WX.snow>.4&&window.KUCHA&&KUCHA.kom&&!(window.WALL&&WALL.v))for(let i=0,m=Math.round((2+3*k)*(calm?.5:1));i<m;i++){_p.set(x+(rn()-.5)*r*1.5,y-.02,-2.02).applyQuaternion(c.q).add(c.pos);const f=.45+.35*rn();KUCHA.kom(rn,_p.x,_p.y,_p.z,c.v.x*f+(rn()-.5)*1.4,.2+rn()*1.1,c.v.z*f+(rn()-.5)*1.4,.026+.050*rn()*(.5+r*2))}}
let ht=-9;K.hit=k=>{const t=U.t.value;if(!(k>0)||!K.k||t<ht+.5&&t>=ht)return;ht=t;/* скрежет о борт это один удар */if(K.s>.3)K.s=Math.max(.3,K.s*(1-.26*k));K.sp*=1-.45*k;const n=k>.55?3:k>.22?2:1;for(let i=0;i<n;i++)drop((rn()-.5)*1.4,.02+rn()*.30,.10+.16*rn()*(.5+k),8+16*k|0,.7+k)};
K.step=(dt,lo,on,q)=>{const c=car,sn=WX.snow;if(sn>.3){{const m=lerp(.86,.93,lo);/* потолок: красного на задней стенке остаётся больше половины */if(K.s<m)K.s=Math.min(m,K.s+dt*q*(.0088+.030*lo))}K.sp+=((.55+.45*WX.fall)-K.sp)*Math.min(1,dt*.03)}else{const r=.05+.1*WX.rain;K.s=Math.max(0,K.s-dt*r);K.sp=Math.max(0,K.sp-dt*r)}
  for(const b of B)if(b.w>0)b.w=Math.max(0,b.w-dt*(.035+.05*lo)*Math.min(1,q));
  // прыжок: в воздухе снег держится, на приземлении сыплется
  if(on<.01){air+=dt;vy=Math.min(vy,c.v.y)}else{if(air>.22&&-vy>2)K.hit(clamp((-vy-1.5)/9,.12,.7));air=vy=0}
  if(!wrap&&window.SNOW&&SNOW.burst){wrap=1;const f=SNOW.burst;SNOW.burst=(x,y,z,n,v)=>{f(x,y,z,n,v);const p=car.pos;if(WX.snow>.3&&Math.hypot(x-p.x,z-p.z)<4)K.s=Math.max(K.s,Math.min(.93,K.s+Math.min(.10,n*.0011)))}}/* пробил сугроб: часть осталась на корме */};
// сколько ламп светит прямо в корму: ярче обычного уличного фонаря снег на ней придерживаем (uKr.w), краску не трогаем
K.E0=.6;function bel(){const c=car,s=Math.sin(c.yaw||0),q=Math.cos(c.yaw||0),x=c.pos.x-s*2.1,y=c.pos.y+.3,z=c.pos.z-q*2.1;let E=0;for(let i=0;i<U.ln.value;i++){const p=U.lp.value[i],l=U.ld.value[i];if(l.w>.5&&l.w<1.5)continue;const dx=p.x-x,dy=p.y-y,dz=p.z-z,Q=dx*dx+dy*dy+dz*dz;E+=p.w*1.5/(1+Q*.055)*clamp(.55-(dx*s+dz*q)/Math.sqrt(Q+.01),.2,1)}return K.E=E,E>K.E0?1-K.E0/E:0}
let t0=0;K.draw=()=>{const t=U.t.value,dt=clamp(t-t0,0,.05);t0=t;const q=K.on&&post.q>0?1:0;K.k=q>K.k?Math.min(q,K.k+(dt||.016)*2):Math.max(q,K.k-(dt||.016)*2);U_.uKq.value=K.k;
  const c=car,on=c.lights&&c.hp>0&&!dead?1:0,br=(c.brk>.4||c.rev)&&state==='play'?1:0;UD.uKr.value.set(.58/* буквы ДПС и номер читаются */*K.k*sst(.3,.8,WX.snow),0,0,0);U_.uKr.value.set(K.s*K.k,on*(.10+.34*WX.nt)+br*.55,WX.snow,K.k?bel():0);if(K.uS)K.uS.value=K.sp*K.k;
  if(!mat)return;K.uM.value.setFromMatrix4(c.g.matrixWorld);const w=which();if(!bump[1]&&(w||state==='menu'&&typeof GARAGE!=='undefined'&&GARAGE.P&&GARAGE.P.bumper)){const t=performance.now();bump[1]=make(1);K.ms+=performance.now()-t}/* валик силового бампера готовим ещё в меню */const v=K.s*K.k>.02;for(let i=0;i<2;i++)if(bump[i])bump[i].visible=v&&i===w;if(cap)cap.visible=K.sp*K.k>.04};
return K})():null;
