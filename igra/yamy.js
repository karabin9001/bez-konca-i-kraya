// Ямы с глубиной. window.YAMY
// Физика ям (HOLES, holeAt, potholes) живёт в world.js и game.js и тут не тронута: это только картинка.
// Клетки дороги вокруг ямы опускаем под землю и кладём на их место свою частую сетку: дорога до самого края, отвесный скол асфальта, дно.
// Край ямы на картинке = край физический (q около .93, глубина там только начинается), дно на пару сантиметров ниже опоры колеса.
window.YAMY=(()=>{
const LG=typeof LEGKO!=='undefined'&&LEGKO,SU=LG?2:3,SV=LG?2:3,FAR=LG?90:170,DJ=LG?1:2,DN=2.5,Y={n:0,v:0,ms:0,L:[],P:[]};
let r_=77;const R=()=>{r_=(r_*48271)%2147483647;return r_/2147483647};// свой счёт случайностей: чужой посадке леса не мешаем
const TT=1.1,near=(s,u)=>HB[Math.floor(s/8)]||[];
// сколько метров до края: внутри ямы больше нуля. h — самая глубокая тут яма
// скол ломаный: по кругу десяток прямых граней, а не волна
const facet=(h,a,b)=>{const F=h.fc||(h.fc=Array.from({length:8+h.id%5},(_,i)=>hash(h.id*37+i,11))),n=F.length,k=(Math.atan2(b,a)/6.28319+.5)*n,i=Math.floor(k),f=k-i,x=F[i%n];return x+(F[(i+1)%n]-x)*f-.5};
let H_=null;const rim=(s,u)=>{let m=-9;H_=null;for(const h of near(s,u)){const a=(s-h.s)/h.rs,b=(u-h.u)/h.ru;let q=a*a+b*b;if(q>6)continue;q=Math.sqrt(q)*(1+.2*noise(s*2.3+h.k,u*2.6));const e=(.93-q)*Math.sqrt(h.rs*h.ru)+.15*facet(h,a,b);if(e>m){m=e;H_=h}}
 return m<-1?m:m+.014*noise(s*9.7+3,u*9.7)+.014*noise(s*23,u*23+7)};
const dep=(s,u,e)=>{let d=0;for(const h of near(s,u)){const a=(s-h.s)/h.rs,b=(u-h.u)/h.ru;let q=a*a+b*b;if(q>1.6)continue;q=Math.sqrt(q)*(1+.2*noise(s*2.3+h.k,u*2.6));const g=(.93-q)*Math.sqrt(h.rs*h.ru)+.05;if(g>0)d=Math.max(d,(h.d*TT+.015)*(.56+.44*sst(.03,.34,g)))}
 return Math.max(d,.05)+(.013*noise(s*9,u*9)+.012*noise(s*4.1,u*4.1+5))*sst(.02,.14,e)};
const heave=(e,s,u)=>e<-.16?0:.020*Math.exp(-((e/.075)**2))*(.75+.7*noise(s*6,u*6+2));
// до края ямы по восьми сторонам света: из этого шейдер считает тень от фар и от луны
const rays=(s,u,k,A,o)=>{const w=[0,0];for(let i=0;i<8;i++){const an=i*Math.PI/4,dx=Math.cos(an),dz=Math.sin(an),ds=dz,du=dx-k*dz;let t=0;for(const h of near(s,u)){const p=(s-h.s)/h.rs,q=(u-h.u)/h.ru,x=ds/h.rs,y=du/h.ru,a=x*x+y*y,b=p*x+q*y,c=p*p+q*q-.93*.93;if(c>.25)continue;const D=b*b-a*c;if(D>0)t=Math.max(t,(-b+Math.sqrt(D))/a)}A[o+i]=Math.min(255,t/DN*255)}};

let mat=null;
function material(src){const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1});MATS.push(m);m.envMapIntensity=src.envMapIntensity;
 m.onBeforeCompile=(s,r)=>{src.onBeforeCompile(s,r);s.uniforms.uYh=HLU.hl;s.uniforms.uYs={value:SUND};
  s.vertexShader='attribute float yU;attribute vec4 yP,yA,yB,yK;varying vec4 vY,vYa,vYb;varying vec3 vYk;uniform float uSn;\n'+s.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
   float yl_=max(0.,mix(yP.z,yP.w,step(.5,uSn)))*.5*step(.2,yK.y)*step(yK.y,.9);objectNormal=normalize(mix(objectNormal,vec3(0.,1.,0.),smoothstep(-.012,.008,mix(yP.z,yP.w,step(.5,uSn))*.5)*step(.2,yK.y)*step(yK.y,.5)));`)
   .replace('vH=hol;vW=position;vS=us;','transformed.y+=yl_;vH=yK.x;vW=transformed;vS=vec2(yU,position.z);vY=yP*.5;vY.y-=yl_;vYa=yA;vYb=yB;vYk=vec3(yK.y*3.,yK.z,yK.w);');
  s.fragmentShader='varying vec4 vY,vYa,vYb;varying vec3 vYk;uniform vec3 uYh,uYs;float yAo=1.,yS_=1.,yD_=1.;\n'+SHEID.yama(s.fragmentShader).replace('void main() {',`
   float yk_(vec2 d){vec4 a=vec4(atan(d.y,d.x)*1.27324+12.)-vec4(0.,1.,2.,3.),b=max(1.-abs(fract(a*.125)*8.-4.),0.);a=max(1.-abs(fract(a*.125-.5)*8.-4.),0.);return(dot(vYa,b)+dot(vYb,a))*${DN.toFixed(1)};}/* вес каждой из восьми сторон сразу, без выбора по номеру */
   // тень от края: луч к свету уходит из ямы ниже дороги — значит, упёрся в борт
   float ysh_(vec3 l,float d){float L=max(length(l.xz),.05);return smoothstep(-.012,.024,yk_(l.xz/L)*l.y/L*.62-d+.006);}
   void main() {`)
   .replace('vec2 cd=vW.xz-uCar.xy;',YS+'\n      vec2 cd=vW.xz-uCar.xy;')
   .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nif(vYk.x>2.5)normal=normalize(cross(dFdx(-vViewPosition),dFdy(-vViewPosition)));')
   .replace('#include <lights_fragment_begin>',THREE.ShaderChunk.lights_fragment_begin.replace(/(getSpotDirectLightIrradiance\([^;]*;)/,'$1 directLight.color*=yS_;').replace(/(getDirectionalDirectLightIrradiance\([^;]*;)/,'$1 directLight.color*=yD_;'))
   .replace('#include <aomap_fragment>','#include <aomap_fragment>\nreflectedLight.indirectDiffuse*=yAo;reflectedLight.indirectSpecular*=yAo;')};
 m.customProgramCacheKey=()=>'yama';return m}
// что внутри: 1 дно, 2 скол. vY: x до края, y глубина, z вода, w лёд
const YS=`if(vYk.x>2.5){// крошка: комок снега, летом камень, либо кусок асфальта
       float ky=step(.5,vYk.z),tw=vn((vW.xy+vW.zy*1.7)*vec2(38.,46.));vec3 st=mix(vec3(.052,.052,.054),mix(vec3(.24,.225,.20),vec3(.46,.48,.51),uSn),ky)*(.62+.55*vYk.y)*(.75+.5*tw);
       st=mix(st,vec3(.45,.47,.50),uSn*(1.-ky)*.55*smoothstep(.55,.95,normalize((vec4(vNormal,0.)*viewMatrix).xyz).y)*smoothstep(.35,.6,tw));diffuseColor.rgb=st;nt=vec3((vec2(tw,n2)-.5)*.5,1.);sn=uSn*ky;ice=0.;iz_=0.;film=0.;trk=0.;}
      else if(vYk.x>.5){float wl=step(1.5,vYk.x),nr=smoothstep(26.,7.,vd),e=vY.x,d_=max(vY.y,0.);
       // щебень двух размеров в грязи
       vec2 pg=mat2(.86,.51,-.51,.86)*pf+(vec2(n1,n2)-.5)*vec2(.16,.11),g1=pg*13.,i1=floor(g1),f1=fract(g1)-.5-(vec2(h2t(i1),h2t(i1+7.))-.5)*.45,g2=pg*mat2(.6,.8,-.8,.6)*33.,i2=floor(g2),f2=fract(g2)-.5-(vec2(h2t(i2+3.),h2t(i2+9.))-.5)*.45;float rk=.20+.22*h2t(i1+5.),s1=smoothstep(rk,rk-.07,max(abs(f1.x+f1.y*(h2t(i1+8.)-.5)),abs(f1.y)*(.8+.5*h2t(i1+6.)))+length(f1)*.35+.20*(n2-.5))*step(.58,h2t(i1+3.)),s2=smoothstep(.40,.26,max(abs(f2.x+f2.y*.4),abs(f2.y-f2.x*.3))+.25*(n2-.5))*step(.42,h2t(i2+4.))*(1.-s1);
       vec3 c_=vec3(.040,.034,.028)*(.55+.9*n2);c_=mix(c_,vec3(.115,.108,.098)*(.35+1.1*h2t(i2+1.)),s2*.75*nr+.22*(1.-nr));c_=mix(c_,vec3(.150,.145,.138)*(.4+.9*h2t(i1+1.)),s1*nr);
       vec2 bn=f1*s1*2.6+f2*s2*2.2*nr+(vec2(n2,n1)-.5)*.5;
       // скол: сверху чёрный асфальт со срезанными камешками, под ним серая подушка
       float hw=vY.y,tw=vn(vec2((p.x+p.y)*23.,vW.y*60.)),tv=vn(vec2((p.x-p.y)*61.,vW.y*140.));vec3 as_=mix(vec3(.030,.030,.032),vec3(.17,.165,.155),smoothstep(.60,.78,tv)*nr)*(.6+.8*tw),un=vec3(.255,.235,.205)*(.45+.9*tw);vec3 w_=mix(as_,un,smoothstep(.030,.044,hw+(tw-.5)*.016));
       c_=mix(c_,w_,wl);bn=mix(bn,(vec2(tw,tv)-.5)*1.5*nr,wl);
       float sn_=0.,ic=0.,wa=0.;
       if(uSn>.002){// зимой: намело к бортам и между камней, посередине грязный лёд
        float up=mix(1.,smoothstep(.60,.80,tw)*.55,wl);sn_=smoothstep(.46,.68,vn(p*2.6+3.)*.55+n2*.30+smoothstep(.16,.02,e)*.16*(1.-wl)+vYk.y*.10-s1*.30*nr)*up*uSn*(.93-.13*wl);
        ic=smoothstep(.0,.006,vY.w-.012*n2-.010*n1)*uSn*(1.-wl);sn_*=1.-.86*ic*smoothstep(.72,.45,vn(p*3.3+40.));
        float ck=1.-smoothstep(0.,.020+fw,crk(p*1.9+vYk.y*9.));vec3 ice_=mix(vec3(.050,.066,.080),vec3(.150,.172,.185),n1*.7+n2*.3);ice_=mix(ice_,vec3(.42,.46,.50),ck*.55*nr);c_=mix(c_,ice_,ic);bn=mix(bn,(vec2(n1,n2)-.5)*.10,ic);
        vec4 Ly=snL_(vW.xz,1.);c_=mix(c_,snC_(Ly.z)*vec3(.50,.51,.53),sn_);bn=mix(bn,Ly.xy*.9,sn_);hS=mix(hS,Ly.z,sn_);}
       if(uSn<.998){wa=smoothstep(.0,.004,vY.z-.006*n2)*(1.-uSn)*(1.-wl);float sh=smoothstep(-.02,.0,vY.z)*(1.-uSn);c_*=1.-.45*sh;c_=mix(c_,vec3(.026,.021,.015),wa*.85);bn*=1.-wa;}
       /* издали дыра должна отличаться от колеи: нутро темнее, вокруг светлый валик */c_*=1.-smoothstep(9.,24.,vd)*mix(.35,.72,uSn);
       diffuseColor.rgb=c_;nt=vec3(bn,1.);sn=sn_;ice=sn_;iz_=ic*(1.-sn_);film=wa;trk=0.;damp*=.8;as=1.;
       yS_=ysh_(uYh-vW,d_);yD_=ysh_(uYs,d_);yAo=mix(1.,mix(.26,.52,smoothstep(0.,.45,e)),smoothstep(.0,.07,d_));}
      else if(vY.x>-.24){float e=-vY.x,nr=smoothstep(30.,9.,vd);
       // кромка: голый сколотый асфальт с крошкой, от него трещины; снег по краю сбит в грязную кашу
       float an=vn(p*4.7+9.),lip=1.-smoothstep(.035,.060,e+(n2-.5)*.06+(an-.5)*.11),ck=(1.-smoothstep(0.,.022+fw*1.5,crk(p*2.3+5.)))*smoothstep(.24,.05,e)*(1.-.7*sn);
       float ag=mix(.5,vn(pf*95.)*.6+vn(pf*47.+3.)*.4,nr);vec3 ed=vec3(.060,.060,.062)*(.5+1.0*ag);ed=mix(ed,vec3(.20,.19,.175),smoothstep(.66,.8,vn(pf*70.+4.))*nr*.6);
       float fr_=smoothstep(9.,24.,vd),ms=sn*smoothstep(.21,.05,e+(n2-.5)*.10+(an-.5)*.12)*(1.-lip)*(1.-fr_);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.67,.68),uSn*fr_*smoothstep(.24,.12,e)*.8);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.46,.44,.41)*(.7+.6*n2),ms*.85);nt.xy+=ms*(vec2(vn(p*17.),vn(p*17.+5.))-.5)*1.1*nr;
       diffuseColor.rgb*=1.-.7*ck;diffuseColor.rgb=mix(diffuseColor.rgb,ed,lip*.92);sn*=1.-lip;ice*=1.-lip;iz_*=1.-lip;film*=1.-.8*lip;nt.xy=mix(nt.xy,(vec2(ag,vn(pf*95.+31.))-.5)*.8*nr,lip);}`;

// --- сетка одного куска дороги. Клетка земли 1/3 на .2 м; J — столбец от -5.8, I — ряд от начала дороги
const JN=59,U0=-5.8,ROW=120,mark=new Map(),key=(I,J)=>I*64+J,cS=I=>S0+I/3,cU=J=>(J-29)*.2;
function marks(){for(const h of HOLES){if(h.s>TRA)continue;const a=Math.floor((h.s-h.rs*1.25-.1-S0)*3),b=Math.ceil((h.s+h.rs*1.25+.1-S0)*3),c=Math.floor((h.u-h.ru*1.25-.1)*5)+29,d=Math.ceil((h.u+h.ru*1.25+.1)*5)+29;
  for(let I=a;I<b;I++)for(let J=c;J<d;J++){let m=-9;for(let p=0;p<=2;p++)for(let q=0;q<=2;q++)m=Math.max(m,rim(cS(I)+p/6,cU(J)+q*.1));if(m<-.01)continue;
   for(let x=I-1;x<=I+1;x++)for(let y=J-DJ;y<=J+DJ;y++)if(y>=0&&y<JN-1&&x>=0){if(LG){const t=Math.floor(x/3)*3;for(let z=t;z<t+3;z++)mark.set(key(z,y),1)}/* вдали телефон берёт каждый третий ряд */else mark.set(key(x,y),1)}}}}
const has=(I,J)=>J>=0&&J<JN-1&&mark.has(key(I,J));
const SINK=.42;
// дорога без ям: высоты и наклоны в узлах клеток
let RH=new Map(),RN=new Map();const rh=(I,J)=>{const k=key(I,J);let v=RH.get(k);if(v===undefined){const s=cS(I),u=cU(J);RH.set(k,v=base(s,u)+(Math.abs(u)<EDGE+.3?holeAt(s,u):0))}return v},rn=(I,J)=>{const k=key(I,J);let v=RN.get(k);if(!v){const du=(rh(I,J+1)-rh(I,J-1))/.4,ds=(rh(I+1,J)-rh(I-1,J))*1.5,cd=cxd(cS(I)),nz=-(ds-cd*du),l=1/Math.hypot(du,1,nz);RN.set(k,v=[-du*l,l,nz*l])}return v};
function chunk(q,cells){const c=chunks[q],g=c.mesh.geometry,T=g.attributes.position.array,N=g.attributes.normal.array,W=g.attributes.hol.array,nc=T.length/3/NR;let j0=0;{const x0=cx(c.s0);while(j0<nc&&T[j0*3]-x0<U0-.01)j0++}
 // точка на том же треугольнике, что рисует земля
 const at=(I,J,f,w,o)=>{if(f+w<=1){const a=1-f-w,A=rh(I,J),B=rh(I+1,J),C=rh(I,J+1);o.y=A*a+B*f+C*w;const x=rn(I,J),y=rn(I+1,J),z=rn(I,J+1);for(let i=0;i<3;i++)o.n[i]=x[i]*a+y[i]*f+z[i]*w}else{const a=1-w,b=1-f,D=f+w-1,A=rh(I+1,J),B=rh(I,J+1),C=rh(I+1,J+1);o.y=A*a+B*b+C*D;const x=rn(I+1,J),y=rn(I,J+1),z=rn(I+1,J+1);for(let i=0;i<3;i++)o.n[i]=x[i]*a+y[i]*b+z[i]*D}return o};
 const P=[],Nn=[],U=[],PP=[],D8=[],K=[],Ix=[],id=new Map(),o={y:0,n:[0,1,0]},i16=v=>Math.max(-32767,Math.min(32767,Math.round(v*2*32767)));
 // kind: 0 дорога, 1 дно, 2 скол; bot — нижняя точка скола
 const put=(kk,I,J,f,w,e,kind,bot,s,u)=>{const k=kk*4+kind+bot;let n=id.get(k);if(n!==undefined)return n;n=P.length/3;id.set(k,n);at(I,J,f,w,o);let y=o.y,d=0,l=-.4,ic=-.4,nx=o.n[0],ny=o.n[1],nz=o.n[2],h=null,a8=[0,0,0,0,0,0,0,0];const cd=cxd(s);
  if(kind){rim(s,u);h=H_||near(s,u)[0];d=kind===2&&!bot?-heave(0,s,u):dep(s,u,e);nx=ny=nz=0;y-=d;rays(s,u,cd,a8,0);l=h.wy-y;ic=h.iy-y}else{const v=heave(e,s,u);y+=v;d=-v}
  P.push(cx(s)+u,y,s);Nn.push(nx,ny,nz);U.push(u);PP.push(i16(Math.max(-.49,Math.min(.49,e))),i16(d),i16(Math.max(-.4,l)),i16(Math.max(-.4,ic)));D8.push(...a8);K.push(0,kind*85,h?h.id*53%256:0,0);return n};
 const face=(a,b,c)=>{const q=a*3,w=b*3,r=c*3,x=P[w]-P[q],y=P[w+1]-P[q+1],z=P[w+2]-P[q+2],X=P[r]-P[q],Y_=P[r+1]-P[q+1],Z=P[r+2]-P[q+2],nx=y*Z-z*Y_,ny=z*X-x*Z,nz=x*Y_-y*X;for(const k of[q,w,r]){Nn[k]+=nx;Nn[k+1]+=ny;Nn[k+2]+=nz}};
 const L=(a,b,i,t)=>a[i]+(b[i]-a[i])*t;
 const tri=(A,B,C,I,J)=>{// вершина: [ключ,f,w,e,s,u]
  const V=[A,B,C],n=V.filter(v=>v[3]>0).length,G=(v,k,b=0)=>put(v[0],I,J,v[1],v[2],v[3],k,b,v[4],v[5]);if(!n||n===3){const k=n?1:0,x=G(A,k),y=G(B,k),z=G(C,k);Ix.push(x,y,z);if(k)face(x,y,z);return}
  let i=0;while((V[i][3]>0)!==(n===1))i++;const a=V[i],b=V[(i+1)%3],c=V[(i+2)%3],X=(p,q)=>{const lo=p[0]<q[0]?p:q,hi=lo===p?q:p,t=clamp(lo[3]/(lo[3]-hi[3]),.04,.96);const w=(hi[0]-lo[0])/256+8,z=Math.floor(w/1024);return[lo[0]+z*32+w-z*1024+1,L(lo,hi,1,t),L(lo,hi,2,t),0,L(lo,hi,4,t),L(lo,hi,5,t)]},x=X(a,b),y=X(a,c),ka=n===1?1:0,kb=1-ka;
  Ix.push(G(a,ka),G(x,ka),G(y,ka),G(x,kb),G(b,kb),G(y,kb),G(b,kb),G(c,kb),G(y,kb));
  const x0=G(x,2),y0=G(y,2),x1=G(x,2,1),y1=G(y,2,1);ka?Ix.push(x0,y1,x1,x0,y0,y1):Ix.push(x0,x1,y1,x0,y1,y0);{const n=Ix.length-15;if(ka)face(Ix[n],Ix[n+1],Ix[n+2]);else{face(Ix[n+3],Ix[n+4],Ix[n+5]);face(Ix[n+6],Ix[n+7],Ix[n+8])}for(let k=9;k<15;k+=3)face(Ix[n+k],Ix[n+k+1],Ix[n+k+2])}};
 for(const[I,J]of cells){let m=-9;for(let p=0;p<=2;p++)for(let r=0;r<=2;r++)m=Math.max(m,rim(cS(I)+p/6,cU(J)+r*.1));const su=m>-.16?SU:1,sv=m>-.16?SV:1,V=[];
  for(let p=0;p<=su;p++)for(let r=0;r<=sv;r++){const f=p/su,w=r/sv,s=cS(I)+f/3,u=cU(J)+w*.2;V.push([((I*6+p*6/su)*1024+J*6+r*6/sv)*256,f,w,rim(s,u),s,u])}
  for(let p=0;p<su;p++)for(let r=0;r<sv;r++){const a=V[p*(sv+1)+r],b=V[(p+1)*(sv+1)+r],c=V[p*(sv+1)+r+1],d=V[(p+1)*(sv+1)+r+1];tri(a,b,c,I,J);tri(c,b,d,I,J)}}
 {const v=new V3();for(const o of LM.get(q)||[]){const b=U.length;for(const c of LV){v.set(...c).applyMatrix4(o.m);P.push(o.x+v.x,o.y+v.y,o.z+v.z);Nn.push(v.x,v.y,v.z);U.push(o.u+v.x);PP.push(-16000,0,-16000,-16000);D8.push(0,0,0,0,0,0,0,0);K.push(0,255,o.r[2]*255,o.sn?255:0)}for(const i of LI)Ix.push(b+i)}}
 const N8=new Int8Array(U.length*4);for(let i=0;i<U.length;i++){const l=127/(Math.hypot(Nn[i*3],Nn[i*3+1],Nn[i*3+2])||1);for(let k=0;k<3;k++)N8[i*4+k]=Math.round(Nn[i*3+k]*l)}
 const G=new THREE.BufferGeometry(),A=(n,a,z,q)=>G.setAttribute(n,new THREE.BufferAttribute(a,z,!!q));A('position',new Float32Array(P),3);A('normal',N8,4,1);A('yU',new Float32Array(U),1);A('yP',new Int16Array(PP),4,1);const d8=new Uint8Array(D8),nv=U.length,a4=new Uint8Array(nv*4),b4=new Uint8Array(nv*4);for(let i=0;i<nv;i++)for(let k=0;k<4;k++){a4[i*4+k]=d8[i*8+k];b4[i*4+k]=d8[i*8+4+k]}A('yA',a4,4,1);A('yB',b4,4,1);A('yK',new Uint8Array(K),4,1);G.setIndex(new THREE.BufferAttribute(nv<65536?new Uint16Array(Ix):new Uint32Array(Ix),1));G.computeBoundingBox();G.bx=G.boundingBox.clone().expandByScalar(8);G.computeBoundingSphere();
 const M=new THREE.Mesh(G,mat);M.receiveShadow=true;M.renderOrder=1;M.name='yama';M.far=FAR;c.group.add(M);(c.props=c.props||[]).push(M);Y.v+=nv;Y.t=(Y.t||0)+Ix.length/3;
 return{c,j0,nc,M,T,W,ver:0,y0:null}}
// земля под заплаткой: без ямы, а внутри утоплена
let near_;
function sink(q){const c=chunks[q],g=c.mesh.geometry,T=g.attributes.position.array,N=g.attributes.normal.array,W=g.attributes.hol.array,nc=T.length/3/NR,I0=q*ROW,x0=cx(c.s0);let j0=0;while(j0<nc&&T[j0*3]-x0<U0-.01)j0++;
 for(const n of near_.get(q)){const I=Math.floor(n/64),J=n%64,i=I-I0,n4=[has(I,J),has(I-1,J),has(I,J-1),has(I-1,J-1)];const k=i*nc+j0+J,v=rn(I,J);T[k*3+1]=rh(I,J)-(n4.every(Boolean)?SINK:0);N.set(v,k*3);W[k]=0}}

// --- крошка асфальта и комья снега по краю. Летом комья — щебень
// лежат в той же сетке: отдельный материал ради них стоил кадру до миллисекунды
const LV=[],LI=[];{const g=new THREE.IcosahedronGeometry(1,0),p=g.attributes.position,m=new Map();for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(3)).join();if(!m.has(k)){m.set(k,LV.length);const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=.80+.40*hash(LV.length,77);LV.push([x*f,y*f*.85,z*f])}LI.push(m.get(k))}}
let LM;function lumps(){LM=new Map();
 for(const h of HOLES){if(h.s>TRA)continue;const n=LG?5:14;for(let i=0;i<n;i++){const a=R()*6.283,q=.97+R()*R()*.7,s=h.s+Math.cos(a)*h.rs*q,u=h.u+Math.sin(a)*h.ru*q,e=rim(s,u),w=R(),sn=R()<.55,k=sn?.016+.034*w*w:.014+.026*w*w,r1=R(),r2=R(),r3=R();if(e>-.03&&e<.05||Math.abs(u)>5.3)continue;
   const pl=!sn&&w>.7&&e<0?2.6:1,o={u,x:cx(s)+u,y:base(s,u)+holeAt(s,u)-(e>0?dep(s,u,e):0)+k*.3,z:s,r:[r1,r2,r3],sn,m:new THREE.Matrix4().compose(new V3(),new THREE.Quaternion().setFromEuler(new THREE.Euler((r2-.5)*.5,r1*6,(r3-.5)*.5)),new V3(k*pl*(1+.5*r1),k,k*pl*(1+.4*r2)*(pl>1?.7:1)))},Q=chunkAt(s).q;if(!LM.has(Q))LM.set(Q,[]);LM.get(Q).push(o)}}}

// --- народная разметка: пять ям кто-то уже обозначил. Колёсам не мешает: зацепил — легло
let TH=[];
function things(){const rag=std({color:0xc01418,roughness:.8,side:THREE.DoubleSide,snow:.12,emissive:0x5a0406,emissiveIntensity:.35}),wood=std({color:0x4a3626,roughness:.95,snow:.5});
 const add=(g,s,u,o={})=>{const c=chunkAt(s),b=new THREE.Group();b.add(g);b.position.set(cx(s)+u,base(s,o.lu||u)-(o.sink||0),s);b.rotation.y=roadYaw(s)+(o.ry||0);b.far=LG?80:140;c.group.add(b);(c.props=c.props||[]).push(b);b.updateMatrixWorld(true);TH.push({b,g,s,x:b.position.x,y:b.position.y,k:0,t:-1,dx:0,dz:1,ny:o.ny});return g};
 const branch=()=>{const L=[],cyl=(a,b,r0,r1)=>{const d=new V3().subVectors(b,a),g=new THREE.CylinderGeometry(r1,r0,d.length(),6,1);g.applyMatrix4(new THREE.Matrix4().compose(new V3().addVectors(a,b).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),d.normalize()),new V3(1,1,1)));L.push(g)},A=(x,y,z)=>new V3(x,y,z);
   cyl(A(0,-.1,0),A(.05,.55,.02),.024,.019);cyl(A(.05,.55,.02),A(.0,1.05,.05),.019,.013);cyl(A(0,1.05,.05),A(.09,1.45,.04),.013,.006);cyl(A(.05,.55,.02),A(-.30,.98,.10),.013,.005);cyl(A(.01,.95,.04),A(.27,1.28,-.04),.010,.004);cyl(A(-.12,.75,.06),A(-.18,1.05,-.06),.007,.003);cyl(A(.06,1.32,.04),A(-.06,1.55,.07),.006,.003);
   const g=new THREE.Group(),m=new THREE.Mesh(merge(L),wood);m.castShadow=true;g.add(m);
   const q=new THREE.PlaneGeometry(.42,.25,7,3).translate(.21,0,0),p=q.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setXYZ(i,x*.94,y*(1-.25*x/.42)-.35*x*x-(x>.4?.03*Math.sin(y*40):0),.045*Math.sin(x*17+y*6)*Math.min(1,x*5))}q.computeVertexNormals();const f=new THREE.Mesh(q,rag);f.position.set(.02,1.10,.05);f.rotation.y=.35;f.castShadow=true;g.add(f);g.flag=f;
   const kn=new THREE.Mesh(new THREE.SphereGeometry(.032,7,5),rag);kn.position.set(.01,1.10,.05);kn.scale.set(1,1.5,1);g.add(kn);g.rotation.z=.12;return g};
 // все на встречной половине: в своей полосе вещь до последнего закрыта самой Кочкой и её же сбивает
 {const h=HOLES[3];add(branch(),h.s,h.u+.42,{sink:h.d*.9,ry:.2})}
 {const h=HOLES[148];add(branch(),h.s,h.u+.42,{sink:h.d*.9,ry:-.5})}
 if(window.NYP&&NYP.smallTree){const h=HOLES[53],g=NYP.smallTree();g.scale.setScalar(.75);g.rotation.z=.10;add(g,h.s,h.u+.34,{sink:h.d+.02})}
 if(window.PROPS&&PROPS.cone){const h=HOLES[42],g=new THREE.Group(),c=PROPS.cone();c.scale.setScalar(1.25);g.add(c);g.rotation.set(.10,0,-.16);if(window.NYP&&NYP.hat){const s=NYP.hat();s.scale.setScalar(1.15);s.position.set(0,.80,0);s.rotation.set(0,.6,.12);g.add(s);g.hat=s}add(g,h.s-.1,h.u+.30,{sink:h.d-.03})}
 {// фанерка у обочины
  const T=canvasTex(LG?256:512,LG?160:320,(c,w,h)=>{if(LG){c.scale(.5,.5);w=512;h=320}c.fillStyle='#d9c79a';c.fillRect(0,0,w,h);for(let i=0;i<60;i++){c.strokeStyle=`rgba(110,78,34,${.05+.10*hash(i,3)})`;c.lineWidth=1+3*hash(i,5);const y=h*hash(i,7);c.beginPath();c.moveTo(0,y);c.bezierCurveTo(w*.3,y+14*(hash(i,9)-.5),w*.6,y-14*(hash(i,8)-.5),w,y+8*(hash(i,4)-.5));c.stroke()}c.fillStyle='#17120d';c.textAlign='center';c.textBaseline='middle';c.save();c.translate(w/2,102);c.rotate(-.025);c.font='900 172px "Arial Black",Impact,sans-serif';c.fillText('ЯМА',0,0,w-60);c.restore();c.save();c.translate(w/2,214);c.rotate(.012);c.font='800 62px Arial,sans-serif';c.fillText('дальше',0,0);c.fillText('без изменений',0,62,w-40);c.restore()}),
   bm=std({map:T,roughness:.85,snow:.35,emissive:0xffffff,emissiveMap:T,emissiveIntensity:.16}),g=new THREE.Group(),b=new THREE.Mesh(new THREE.BoxGeometry(1.5,.94,.03),[wood,wood,wood,wood,wood,bm]);b.position.set(0,1.42,0);b.castShadow=true;g.add(b);for(const x of[-.5,.5]){const p=new THREE.Mesh(new THREE.BoxGeometry(.06,2.7,.05),wood);p.position.set(x,.45,.035);p.castShadow=true;g.add(p)}g.rotation.z=-.035;add(g,751,-8.35,{ry:-.16,sink:-.10,lu:-6.9})/* за отбойником, доска над ним */}
}
function stepThings(dt){const c=car,v=Math.hypot(c.v.x,c.v.z);for(const q of TH){const d=q.s-c.pos.z;if(d>90||d<-40)continue;if(q.g.flag&&q.t<0)q.g.flag.rotation.y=.35+.22*Math.sin(U.t.value*3.1+q.s)+.10*Math.sin(U.t.value*7.7);if(q.g.hat)q.g.hat.visible=NY.on;
  if(q.t<0&&v>1.5&&Math.abs(d)<2.6&&Math.abs(c.pos.y-q.y)<2){const f=(q.x-c.pos.x)*c.v.z/v-d*c.v.x/v,l=(q.x-c.pos.x)*c.v.x/v+d*c.v.z/v;if(Math.abs(f)<1.02&&l<2.05&&l>-1.9){q.t=0;q.dx=c.v.x/v+f*.35;q.dz=c.v.z/v;q.v=Math.min(v,14);q.r=q.b.rotation.y;sfx('clunk',.35)}}
  if(q.t<0)for(const t of traffic)if(!t.park&&t.v>1.5&&Math.abs(t.z-q.s)<t.hl&&Math.abs(t.x-q.x)<t.hw){q.t=0;q.dx=Math.sin(t.yaw)+Math.sign(q.x-t.x)*.35;q.dz=Math.cos(t.yaw);q.v=Math.min(t.v,14);q.r=q.b.rotation.y;break}/* фура шире легковой: задела — тоже легло */
  if(q.t>=0&&q.t<1.2){q.t+=dt;const a=1.46*sst(0,.32,q.t),m=q.v*.16*sst(0,.7,q.t);TQ.setFromAxisAngle(TA.set(q.dz,0,-q.dx).normalize(),a);q.b.quaternion.setFromAxisAngle(UP_,q.r).premultiply(TQ);q.b.position.set(q.x+q.dx*m,q.y+.10*sst(0,.3,q.t)+Math.sin(Math.min(1,q.t/.6)*Math.PI)*.35,q.s+q.dz*m)}}}
// Свой снег (snow.js) перекрывает обочину плитками по 12 см и копирует высоты земли, а под заплатками она утоплена: край плитки проваливался, вдоль заплатки шли чёрные щели.
// Высоту плитке возвращаем, а под самой заплаткой её не рисуем: карта клеток, один бит на клетку, 128 КБ
let mTx=null,RW=null,D=null;function maskTex(){D=new Uint8Array(32*4096);RW=new Uint8Array(16384);for(const k of mark.keys()){const I=Math.floor(k/64),J=k%64;if(I>=16384)continue;RW[I]=RW[I+1]=1;D[(I%4096)*32+(I>>12)*8+(J>>3)]|=1<<(J&7)}mTx=new THREE.DataTexture(D,32,4096,THREE.LuminanceFormat);mTx.magFilter=mTx.minFilter=THREE.NearestFilter;mTx.generateMipmaps=false;mTx.needsUpdate=true}
function tileMat(){const m=window.SNOW&&SNOW.pw&&SNOW.pw[0]&&SNOW.pw[0].material;if(!m)return;const f=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{f(s,r);s.uniforms.uYm={value:mTx};s.fragmentShader='uniform sampler2D uYm;\n'+s.fragmentShader.replace('void main() {',`bool ym_(vec2 q){float J=floor(q.x*5.+29.),I=floor((q.y-(${S0.toFixed(2)}))*3.);if(J<0.||J>57.||I<0.)return false;float b=floor(texture2D(uYm,vec2((floor(I/4096.)*8.+floor(J/8.)+.5)/32.,(mod(I,4096.)+.5)/4096.)).r*255.+.5);return mod(floor(b/exp2(mod(J,8.))+.001),2.)>.5;}
void main() {
if(abs(vS.x)<5.8&&ym_(vS+vec2(.012))&&ym_(vS-vec2(.012)))discard;`)}}
const bit=(I,J)=>J<0||J>=JN-1||I<0?0:D[(I%4096)*32+(I>>12)*8+(J>>3)]>>(J&7)&1,low=(I,J)=>bit(I,J)&bit(I-1,J)&bit(I,J-1)&bit(I-1,J-1);
function tiles(){const A=window.SNOW&&SNOW._.live;if(!A||!RW)return;for(const t of A){if(!t.mesh||t.yk===t.mesh)continue;t.yk=t.mesh;const g=t.mesh.geometry.attributes.position,P=g.array;let ch=0;for(let j=0;j<65;j++){const z=P[j*195+2],a=(z-S0)*3,I=Math.floor(a+1e-4),f=a-I;if(!RW[I]||z>=TRA)continue;const x0=cx(z)+U0;for(let i=0;i<65;i++){const k=(j*65+i)*3,b=(P[k]-x0)*5;if(b<0||b>=JN-1)continue;const J=Math.floor(b),w=b-J,d=f+w<=1?low(I,J)*(1-f-w)+low(I+1,J)*f+low(I,J+1)*w:low(I+1,J)*(1-w)+low(I,J+1)*(1-f)+low(I+1,J+1)*(f+w-1);if(d){P[k+1]+=SINK*d;ch=1}}}if(ch)g.needsUpdate=true}}
const TQ=new THREE.Quaternion(),TA=new V3(),UP_=new V3(0,1,0);
function backThings(){for(const q of TH)if(q.t>=0){q.t=-1;q.b.position.set(q.x,q.y,q.s);q.b.quaternion.setFromAxisAngle(UP_,q.r)}}

Y.build=scene=>{const t=performance.now();for(const h of HOLES){// вода и лёд лежат ровно: уровень от самой низкой точки края
  let lo=1e9;for(let i=0;i<12;i++){const a=i*Math.PI/6,s=h.s+Math.cos(a)*h.rs*.93,u=h.u+Math.sin(a)*h.ru*.93;lo=Math.min(lo,base(s,u)+(Math.abs(u)<EDGE+.3?holeAt(s,u):0))}h.lo=lo}
 for(let n=0;n<3;n++)for(const h of HOLES)for(const k of HOLES)if(h!==k&&Math.abs(h.s-k.s)<h.rs+k.rs&&Math.abs(h.u-k.u)<h.ru+k.ru)h.lo=Math.min(h.lo,k.lo);
 for(const h of HOLES){const D=h.d*TT+.015;h.wy=h.lo-.018-.12*D;h.iy=h.lo-D*(h.id*7%10<6?.70:.98)}
 const T_=[t],L_=()=>T_.push(performance.now());mat=material(chunks[0].mesh.material);L_();marks();L_();const by=new Map();for(const k of mark.keys()){const I=Math.floor(k/64),q=Math.floor(I/ROW);if(!by.has(q))by.set(q,[]);by.get(q).push([I,k%64])}
 near_=new Map();{const seen=new Set();for(const k of mark.keys()){const I=Math.floor(k/64),J=k%64;for(let a=I-1;a<=I+2;a++)for(let b=J-1;b<=J+2;b++)if(b>=0&&b<JN)seen.add(key(a,b))}for(const k of seen){const I=Math.floor(k/64),q=Math.floor(I/ROW);for(const w of I%ROW?[q]:[q-1,q]){if(!near_.has(w))near_.set(w,[]);near_.get(w).push(k)}}/* крайний ряд общий у соседей */}
 maskTex();lumps();Y.P=[...by].filter(([q])=>chunks[q]).map(([q,L])=>chunk(q,L));L_();for(const q of near_.keys())if(chunks[q])sink(q);L_();
 // где дорога потом проваливается (дом, поединок), помним прежнюю высоту: заплатка едет за землёй
 for(const p of Y.P)if(p.c.s0>2180&&p.c.s0<3060){p.y0=new Float32Array(NR*JN);for(let i=0;i<NR;i++)for(let J=0;J<JN;J++)p.y0[i*JN+J]=p.T[(i*p.nc+p.j0+J)*3+1];p.py=p.M.geometry.attributes.position.array.slice();p.ver=p.c.mesh.geometry.attributes.position.version}
 RH=RN=near_=LM=null;L_();things();L_();Y.tt=T_.slice(1).map((x,i)=>Math.round(x-T_[i]));Y.n=HOLES.length;Y.ms=performance.now()-t};
// земля сдвинулась — сдвинуть и заплатку теми же треугольниками
function follow(p){const v=p.c.mesh.geometry.attributes.position.version;if(v===p.ver)return;p.ver=v;const g=p.M.geometry.attributes,X=g.position.array,U=g.yU.array,K=g.yK.array,n=U.length,T=p.T,W=p.W,y0=p.y0;
 for(let k=0;k<n;k++){const fi=clamp((X[k*3+2]-p.c.s0)*3,0,NR-1.001),fj=clamp((U[k]-U0)*5,0,JN-1.001),i=Math.floor(fi+1e-4),j=Math.floor(fj+1e-4),f=fi-i,w=fj-j,a=(i,j)=>T[(i*p.nc+p.j0+j)*3+1]-y0[i*JN+j],h=(i,j)=>W[i*p.nc+p.j0+j];let d,q;if(f+w<=1){d=a(i,j)*(1-f-w)+a(i+1,j)*f+a(i,j+1)*w;q=h(i,j)*(1-f-w)+h(i+1,j)*f+h(i,j+1)*w}else{d=a(i+1,j)*(1-w)+a(i,j+1)*(1-f)+a(i+1,j+1)*(f+w-1);q=h(i+1,j)*(1-w)+h(i,j+1)*(1-f)+h(i+1,j+1)*(f+w-1)}
  X[k*3+1]=p.py[k*3+1]+d;K[k*4]=clamp(q,0,1)*255}g.position.needsUpdate=g.yK.needsUpdate=true}
Y.step=dt=>{if(dt)stepThings(dt);tiles();for(const p of Y.P)if(p.y0&&Math.abs(p.c.s0+20-car.pos.z)<260)follow(p)};
{const b=buildTerrain;buildTerrain=async sc=>{await b(sc);window.ZAST&&await ZAST.mig();Y.build(sc)}}
{const b=POLE.build,p=POLE.step,r=POLE.reset;POLE.build=async q=>{await b(q);window.ZAST&&await ZAST.mig();tileMat()};POLE.step=(dt,play)=>{p(dt,play);Y.step(dt)};POLE.reset=q=>{r(q);backThings();Y.step(0)}}
Y._={TH,rim,dep,mark,has};return Y})();
