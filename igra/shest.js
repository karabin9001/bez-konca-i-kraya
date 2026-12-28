// Советский седан из Blender: четыре шестёрки и машина ДПС для дворов (scan/shest.js, scan/shest_*.jpg; исходники w14/m33_shest/blend). window.SHEST
// Один материал и одна программа на всех: краску, затенение и грязь несут вершины. Дальше DIST метров кузов и колёса рисует облегчённая сетка.
window.SHEST=typeof SCAN==='undefined'||!SCAN.shest?null:(()=>{
const D=SCAN.shest,T={D,DIST:typeof LEGKO!=='undefined'&&LEGKO?15:24},c_=new THREE.Color(),lin=h=>(c_.set(h).convertSRGBToLinear(),[c_.r,c_.g,c_.b]),PI=Math.PI;
const bin=(s,C)=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new C(a.buffer)},bk={};
const part=(L,n)=>{const k=L+n;if(bk[k]!==undefined)return bk[k];const d=D.m[L][n];return bk[k]=d?{p:bin(d.p,Int16Array),n:bin(d.n,Int8Array),u:bin(d.u,Uint16Array),a:bin(d.a,Uint8Array),i:bin(d.i,Uint16Array)}:null};
// картинки грузятся сами и уходят в видеокарту по одной ещё в меню
const TX_={};for(const m of'dno'){const t=TX_[m]=new THREE.Texture();if(m==='d')t.encoding=THREE.sRGBEncoding;t.anisotropy=m==='o'?1:8;const c=document.createElement('canvas');c.width=c.height=2;const x=c.getContext('2d');x.fillStyle=m==='d'?'#8a8a8c':m==='n'?'#8080ff':'#ff8000';x.fillRect(0,0,2,2);t.image=c;t.needsUpdate=true;
  const im=new Image(),ok=()=>{t.image=im;t.needsUpdate=true;t.up_=1};im.src=`scan/${typeof LEGKO!=='undefined'&&LEGKO?'m/':''}shest_${m}.jpg`;im.decode?im.decode().then(ok,()=>{im.onload=ok}):im.onload=ok}
let tr=0;const send=()=>{const R=window.GAME&&GAME.R,t=R&&Object.values(TX_).find(t=>t.up_===1);if(t){t.up_=2;R.initTexture(t)}if(++tr<240&&Object.values(TX_).some(t=>t.up_!==2))setTimeout(send,200)};setTimeout(send,500);
let M=null;T.mat=()=>{if(M)return M;M=std({snow:'(.92*smoothstep(.94-vK.y,1.34-vK.y,fb(vL.xz*4.3+2.4*fb(vL.xz*2.1+7.))*.62+fb(vL.xz*23.)*.38+.08*smoothstep(1.35,.9,abs(vL.z))))',map:TX_.d,normalMap:TX_.n,roughnessMap:TX_.o,metalnessMap:TX_.o,roughness:1,metalness:1,side:THREE.DoubleSide});
  M.onBeforeCompile=s=>{const ko=window.KORMA;if(ko)s.uniforms.uKq=ko.U.uKq;s.vertexShader='attribute vec4 aC,aK;varying vec4 vC,vK;varying vec3 vL;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvC=aC;vK=aK;vL=position;');
    // aC: краска и затенение; aK: x сколько липнет грязи, y держится ли снег сверху (на тёплом капоте клочьями, в салоне нет). Снизу грязь с дороги, поверх неё корка снега: у порогов, за колёсами, на корме
    s.fragmentShader='varying vec4 vC,vK;varying vec3 vL;\n'+(ko?'uniform float uKq;\n':'')+GL+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      diffuseColor.rgb*=vC.rgb;if(!gl_FrontFacing)diffuseColor.rgb=vec3(.03);
      vec2 q0=vL.zy+vL.x*vec2(.37,.21);float n1=fb(q0*3.1+3.),n2=fb(q0*17.+vL.xz*5.),dA=min(length(vL.zy-vec2(${D.ax[0]},.30)),length(vL.zy-vec2(${D.ax[1]},.30)))-.36;
      float n3=fb(q0*53.),lw=1.-smoothstep(.12,.52,vL.y),sp=exp(-max(dA,0.)*7.)*step(vL.y,.75),bk=1.-smoothstep(.0,.30,vL.z+2.02),e=lw*.8+sp*.30+bk*.20+(n1-.5)*.8+(n2-.5)*.5;
      float dm=smoothstep(.38,1.0,e)*vK.x*.9,sn=max(smoothstep(-.01,.05,.175+.09*n1+.11*sp*n1+.02*bk${ko?'+uKq*uSn*.62*(vn(vL.xy*vec2(5.,6.)+9.)*.75+n1*.35)*smoothstep(-1.80,-1.93,vL.z)':''}/* корма: korma.js */-vL.y+(n2-.5)*.12+(n3-.5)*.05),smoothstep(.66,.76,n3*.6+n2*.4+.05*sp)*(1.-smoothstep(.22,.62,vL.y))*.55)*vK.x;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.19,.18),(.04+.09*n1+.10*lw)*vK.x);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.105,.092,.078)*(.65+.8*n2),dm);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.50,.55,.63)*(.8+.35*n2),sn);
      diffuseColor.rgb*=mix(1.,vC.a,.55);`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.88,max(dm,sn));').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor*=1.-max(dm,sn);')
      .replace('#include <aomap_fragment>','#include <aomap_fragment>\nreflectedLight.indirectDiffuse*=vC.a;reflectedLight.indirectSpecular*=vC.a;reflectedLight.directSpecular=min(reflectedLight.directSpecular,vec3(1.1));')};
  M.customProgramCacheKey=()=>'shest';return M};
// собрать сетку из кусков: [имя, цвет, грязь 0..1, зеркало, снег сверху 0..1]; zk сжимает по длине
const W_=[1,1,1];
const glue=(L,list,zk=1)=>{let nv=0,ni=0;const Q=list.map(([n,c,d=1,mx,h=1])=>[part(L,n),c==null?W_:lin(c),d,mx,h]).filter(q=>q[0]);for(const q of Q){nv+=q[0].a.length;ni+=q[0].i.length}
  const P=new Float32Array(nv*3),N=new Float32Array(nv*3),U_=new Float32Array(nv*2),C=new Uint16Array(nv*4),K=new Uint8Array(nv*4),I=nv<65536?new Uint16Array(ni):new Uint32Array(ni);let o=0,e=0;
  for(const[d,c,dk,mx,h]of Q){const n=d.a.length,s=mx?-1:1;for(let i=0;i<n;i++){const q=o+i;P[q*3]=d.p[i*3]/D.k*s;P[q*3+1]=d.p[i*3+1]/D.k;P[q*3+2]=d.p[i*3+2]/D.k*zk;N[q*3]=d.n[i*3]/127*s;N[q*3+1]=d.n[i*3+1]/127;N[q*3+2]=d.n[i*3+2]/127;U_[q*2]=d.u[i*2]/65535;U_[q*2+1]=d.u[i*2+1]/65535;for(let j=0;j<3;j++)C[q*4+j]=c[j]*65535;C[q*4+3]=d.a[i]*257;K[q*4]=dk*255;K[q*4+1]=h*255}
    for(let i=0;i<d.i.length;i+=3){I[e++]=d.i[i]+o;I[e++]=d.i[i+(mx?2:1)]+o;I[e++]=d.i[i+(mx?1:2)]+o}o+=n}
  const g=new THREE.BufferGeometry(),A=(k,v,q,f)=>g.setAttribute(k,new THREE.BufferAttribute(v,q,f));A('position',P,3);A('normal',N,3);A('uv',U_,2);A('aC',C,4,true);A('aK',K,4,true);g.setIndex(new THREE.BufferAttribute(I,1));return g};
// 0 вишнёвая, 1 белая с чёрными капотом и багажником, 2 зелёная с багажником на крыше и полосой БОКОМ, 3 охра с дверью в грунтовке и жалюзи, 4 ДПС. h шапка, c куртка
const GR=0x6c7072,SET=[{p:0x7d0c17,w:'star',h:1,hc:0x33363a,c:0x24262b},{p:0xe6e8e4,w:'steel',h:0,c:0x3a5a7a,hood:0x141518,trunk:0x141518,add:[['lip',null],['tow',0xd01818]]},{p:0x17803c,w:'star',h:2,hc:0xb8302a,c:0x5a2a28,add:[['rack',null,.2],['rackt',null,.2],['rackb',0xd8441c,.2],['strip',null,0]]},{p:0xd98a16,w:'steel',h:3,hc:0x6a6256,c:0x6a6256,door:GR,trunk:0xc47c14,add:[['louv',null,.3,0,.35]]},
  {p:0xe9edf0,w:'steel',h:4,hc:0x1d2a3f,c:0x1d2a3f,zk:.95,cop:1,add:[['dps',0xe9edf0,.6],['band',0x1746ad,.6],['bar',null,.1],['barR',0x8a0d0a,0],['barB',0x0c2f9c,0],['mir',null,.2,1]]}];
const bodyG=(L,v)=>{const s=SET[v],P=s.p,X=[['shell',P],['roof',s.roof||P,.3],['hood',s.hood||P,.6,0,s.hood?.44:.52],['trunk',s.trunk||P,.8,0,s.hood?.5:.8],['door1L',s.door||P],['door1R',P],['fend1L',P],['fend1R',P],['trim',null,.8,0,.6],['in',null,0,0,0],['snowc',null,0],['mir',null,.3],['pl'+v,null,.5],...(s.add||[])];
  for(const mx of s.cop?[0,1]:[0]){const m=mx?'p':'m';X.push([m+'c',s.c,0,mx,0],[m+'s',null,0,mx,0],['hat'+s.h,s.hc,0,mx,0]);if(s.h===2)X.push(['hat2p',null,0,mx,0]);if(s.h===4)X.push(['hat4b',null,0,mx,0])}return glue(L,X,s.zk)};
const memo={},get=(k,f)=>memo[k]||(memo[k]=f());
const wheelG=(L,k,mx,x)=>glue(L,[['w_'+k+(L==='far'?'_f':''),null,0,mx,.3]]).translate(x,0,0);
const merge2=(a,b)=>{const g=new THREE.BufferGeometry(),na=a.attributes.position.count;for(const k in a.attributes){const p=a.attributes[k],q=b.attributes[k],v=new p.array.constructor(p.array.length+q.array.length);v.set(p.array);v.set(q.array,p.array.length);g.setAttribute(k,new THREE.BufferAttribute(v,p.itemSize,p.normalized))}const i=a.index.array,j=b.index.array,w=new Uint16Array(i.length+j.length);w.set(i);for(let t=0;t<j.length;t++)w[i.length+t]=j[t]+na;g.setIndex(new THREE.BufferAttribute(w,1));return g};
// набор для AUTO.make: v 0..3 шестёрки, 4 ДПС. lamps строит огни (autos.js)
T.kit=(v,lamps,GC)=>{const s=SET[v],zk=s.zk||1,S=[1,-1],d=LAMP(D,zk),both=(k,x)=>get('ax'+k+x,()=>['near','far'].map(L=>merge2(wheelG(L,k,0,x),wheelG(L,k,1,-x)))),one=k=>get('fr'+k,()=>['near','far'].map(L=>S.map(q=>wheelG(L,k,q<0,0)))),A=both(s.w,.690),F=one(s.w),gl=k=>glue('near',[['glass',null]],zk);
  const K={geo:bodyG('near',v),far:bodyG('far',v),dist:T.DIST,mat:T.mat(),wmat:T.mat(),glass:gl(),R:D.R,axles:[[0,D.ax[1]*zk,A[0],undefined,A[1]]],front:{x:.700,z:D.ax[0]*zk,geo:F[0],far:F[1],camb:s.cop?0:.105},
    lights:lamps(S.flatMap(q=>[...D.lamp.map(l=>['head',.150,.150,q*l[0],l[1],l[2]*zk,0,1]),['tail',.104,.165,q*.556,d.ty,d.tz,PI]])),brake:lamps(S.map(q=>['brake',.200,.170,q*.508,d.ty,d.tz-.001,PI])),
    bl:S.map(q=>lamps([['amber',.098,.050,q*D.ind[0],D.ind[1],D.ind[2]*zk],['amber',.088,.170,q*.660,d.ty,d.tz-.001,PI],['amber',.056,.030,q*(D.rep[0]+.001),D.rep[1],D.rep[2]*zk,q*PI/2]]))};
  if(s.cop){const[bx,by,bz]=D.bar,bars=(k,q)=>{const g=new THREE.BoxGeometry(.385,.095,.215).translate(q*bx,by,bz*zk),c=new Float32Array(72);for(let i=0;i<24;i++)c.set(GC[k],i*3);g.setAttribute('color',new THREE.BufferAttribute(c,3));return g};K.siren={geo:[bars('red',1),bars('blue',-1)],z:bz*zk,light:false};K.bcy=1.55}
  return K};
const LAMP=(D,zk)=>({ty:(D.tl[1]+D.tl[3])/2,tz:D.tl[4]*zk});
return T})();
