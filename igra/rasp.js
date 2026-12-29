// Распаковка сеток. Модели в scan/*.js лежат не отдельными числами, а отличиями от предсказания: сосед через ребро подсказывает точку, нормаль и место на картинке,
// остаток сжат таблицами частот (rANS). Числа выходят те же до бита, поменялся только порядок точек и треугольников; где порядок важен (Старый год, стёкла), он прежний.
// Пакует w14/bystro57/instr/upak.mjs. RASP(дерево, строка): у сеток появляются прежние поля p, n, u, i…, разбор всего файла при первом обращении. RASP.bin(поле, вид) вместо прежнего bin: понимает и старую запись base64.
window.RASP=(()=>{
// ядро целиком живёт и на странице, и в отдельном потоке: пока едут картинки, поток разбирает модели, и страница этого не ждёт (на i3-10100 весь разбор занимает .7 с)
const yadro=()=>{
const NC=170,cC=36,cJ=39,cS=40,cSI=41,cF=42,cNF=43,cN=47,cUF=74,cU2=80,cU=81,cUA=96,cUR=101,cU1=106,cG=111,cA=136,cO=165;
const b64=s=>{const b=atob(s),n=b.length,a=new Uint8Array(n);for(let i=0;i<n;i++)a[i]=b.charCodeAt(i);return a};
const VID={h:Int16Array,H:Uint16Array,b:Int8Array,B:Uint8Array};
// чтение: x состояние, W слова, таблицы одним куском по 4096 на каждую
function chit(B){let p=0,x=0,w=0,nt=0;const no=new Int16Array(NC),FR=new Int32Array(NC*256),CU=new Int32Array(NC*256),q0=[];
 for(let c=0;c<NC;c++){const n=B[p++];if(!n)continue;no[c]=nt++;let s=0;const o=c*256;for(let i=0;i<n;i++){let f=B[p++];if(f>127)f=(f&127)<<8|B[p++];FR[o+i]=f;CU[o+i]=s;s+=f}q0.push([c,n])}
 if(p&1)p++;const T=new Uint8Array(nt*4096);for(const[c,n]of q0){const o=c*256,t=no[c]*4096;for(let i=0;i<n;i++)if(FR[o+i])T.fill(i,t+CU[o+i],t+CU[o+i]+FR[o+i])}
 const nw=(B.length-p)>>1,W=new Uint16Array(nw);for(let i=0;i<nw;i++)W[i]=B[p+i*2]|B[p+i*2+1]<<8;x=W[w++]<<16|W[w++];
 const sym=c=>{const s=x&4095,v=T[no[c]*4096+s],o=c*256+v;x=FR[o]*(x>>12)+s-CU[o];if(x<16384)x=x<<16|W[w++];return v};
 const bits=n=>{if(n>12){const l=bits(12);return l+bits(n-12)*4096}const v=x&(1<<n)-1;x>>=n;if(x<16384)x=x<<16|W[w++];return v};
 const u=c=>{const s=sym(c);if(s<4)return s;const k=(s-4>>1)+1;/* сколько бит в хвосте */return(2|s&1)*(1<<k)+bits(k)};
 return{sym,u,res:c=>{const z=u(c);return z&1?-(z+1>>1):z>>1},end:()=>w>=nw-1&&x===16384}}
const rnd=x=>Math.floor(x+.5),mg=r=>{if(r<0)r=-r;return r===0?0:r<4?1:r<32?2:3},lim=v=>v<-32768?-32768:v>65535?65535:v;
// одна сетка. h: [точек, треугольников, вид нормали 0|1|2, есть ли развёртка, группы, порядок], Z: сколько чисел в каждом прочем поле
function setka(E,h,Z){const{sym,u,res}=E,[nv,nt,vn_,uv_,g,exact]=h,S=vn_===2?32767:127,M=nt*3;
 const PP=new Int32Array(nv*3),Q=new Int32Array(M),V=new Int32Array(M),op=new Uint8Array(M),oh=new Int32Array(nv).fill(-1),ih=new Int32Array(nv).fill(-1),on=new Int32Array(M),in_=new Int32Array(M),vh=new Int32Array(nv).fill(-1),vn=new Int32Array(nv),vp=new Int32Array(nv),st=new Int32Array(M+3),
  NN=new(vn_===2?Int16Array:Int8Array)(nv*3),UU=new Int32Array(nv*2),AA=Z.map(z=>new Uint8Array(nv*z)),NZ=Z.length;
 let cp=0,cv=0,ct=0,sp=0,ps=0,pf=0,pu=0,dens=0,g0=0,g1=0,g2=0,ux=0,uy=0;
 const pos=(x,y,z,c)=>{const q=cp++,o=q*3;let r=res(c),l=mg(r);PP[o]=(x+r)<<16>>16;r=res(c+4+l);l=mg(r);PP[o+1]=(y+r)<<16>>16;PP[o+2]=(z+res(c+8+l))<<16>>16;return q};
 const link=e=>{const a=Q[e],b=Q[e%3===2?e-2:e+1];for(let q=oh[b];q>=0;q=on[q])if(op[q]&&Q[q%3===2?q-2:q+1]===a){op[q]=0;return}op[e]=1;on[e]=oh[a];oh[a]=e;in_[e]=ih[b];ih[b]=e;st[sp++]=e};
 const geo=t=>{const a=Q[t]*3,b=Q[t+1]*3,c=Q[t+2]*3,ax=PP[a],ay=PP[a+1],az=PP[a+2],x1=PP[b]-ax,y1=PP[b+1]-ay,z1=PP[b+2]-az,x2=PP[c]-ax,y2=PP[c+1]-ay,z2=PP[c+2]-az,x=y1*z2-z1*y2,y=z1*x2-x1*z2,z=x1*y2-y1*x2,l=Math.sqrt(x*x+y*y+z*z);if(l>0){const k=S/l;g0=rnd(x*k);g1=rnd(y*k);g2=rnd(z*k)}else{g0=g1=0;g2=S}};
 const nrm=(q,x,y,z,c)=>{const ax=x<0?-x:x,ay=y<0?-y:y,az=z<0?-z:z,o=q*3,m=ax>=ay&&ax>=az?0:ay>=az?1:2,a=m===0?1:0,b=m===2?1:2,r1=res(c),r2=res(c+1+mg(r1)),A=(a?y:x)+r1,B=(b===1?y:z)+r2,w=S*S-A*A-B*B,p=m===0?x:m===1?y:z,h=(p<0?-1:1)*(w>0?rnd(Math.sqrt(w)):0);NN[o+a]=A;NN[o+b]=B;NN[o+m]=h+res(c+5+mg((r1<0?-r1:r1)+(r2<0?-r2:r2)))};
 const conf=(a,b,c,va,vb,sg)=>{a*=3;b*=3;c*=3;const ax=PP[a],ay=PP[a+1],az=PP[a+2],ex=PP[b]-ax,ey=PP[b+1]-ay,ez=PP[b+2]-az,fx=PP[c]-ax,fy=PP[c+1]-ay,fz=PP[c+2]-az,e2=ex*ex+ey*ey+ez*ez,U=UU[va*2],Y=UU[va*2+1],du=UU[vb*2]-U,dv=UU[vb*2+1]-Y;if(!(e2>0)){ux=U;uy=Y;return}
  const s=(ex*fx+ey*fy+ez*fz)/e2,h2=(fx*fx+fy*fy+fz*fz)/e2-s*s,h=(h2>0?Math.sqrt(h2):0)*sg;ux=rnd(U+s*du-h*dv);uy=rnd(Y+s*dv+h*du)};
 const uvr=(q,x,y,c)=>{const r=res(c);UU[q*2]=uv_===2?(lim(x)+r)<<16>>16:lim(x)+r&65535;const r2=res(c+1+mg(r));UU[q*2+1]=uv_===2?(lim(y)+r2)<<16>>16:lim(y)+r2&65535};
 const vert=(t,e,go)=>{const q=cv++,c=t*3+e,p=Q[c];V[c]=q;vp[q]=p;const v1=e===0?-1:V[t*3],v2=e===2?V[t*3+1]:-1,old=vh[p];
  if(vn_){let x=g0,y=g1,z=g2,f=0,a=0,b=0,d=0,has=1;if(old>=0){a=NN[old*3];b=NN[old*3+1];d=NN[old*3+2]}else if(v2>=0){a=NN[v1*3]+NN[v2*3];b=NN[v1*3+1]+NN[v2*3+1];d=NN[v1*3+2]+NN[v2*3+2];const l=Math.sqrt(a*a+b*b+d*d);if(l>0){const k=S/l;a=rnd(a*k);b=rnd(b*k);d=rnd(d*k)}else{a=x;b=y;d=z}}else if(v1>=0){a=NN[v1*3];b=NN[v1*3+1];d=NN[v1*3+2]}else has=0;
   if(has){f=sym(cNF+pf*2+(old>=0?1:0));pf=f;if(f){x=a;y=b;z=d}}nrm(q,x,y,z,cN+(f?old>=0?9:18:0))}
  if(uv_){if(v2>=0){const b=sym(cUF+pu+(go>=0?3:0));pu=b;if(b===2){const o=V[go%3?go-1:go+2];ux=UU[v1*2]+UU[v2*2]-UU[o*2];uy=UU[v1*2+1]+UU[v2*2+1]-UU[o*2+1]}else conf(Q[t*3],Q[t*3+1],p,v1,v2,b?-1:1);uvr(q,ux,uy,cU+b*5)}
   else if(v1>=0){const a=Q[t*3]*3,o=p*3,dx=PP[o]-PP[a],dy=PP[o+1]-PP[a+1],dz=PP[o+2]-PP[a+2],l=Math.sqrt(dx*dx+dy*dy+dz*dz),d=rnd(l*dens),U=UU[v1*2],Y=UU[v1*2+1],b=sym(cU2);uvr(q,U+(b===1?d:b===2?-d:0),Y+(b===3?d:b===4?-d:0),b?cUA:cUR);const du=UU[q*2]-U,dv=UU[q*2+1]-Y;if(l>0)dens=Math.sqrt(du*du+dv*dv)/l}
   else{const w=old>=0?old:q-1;uvr(q,w<0?0:UU[w*2],w<0?0:UU[w*2+1],cU1)}}
  if(NZ){const rf=old>=0?old:v1>=0?v1:q-1;for(let j=0;j<NZ;j++){const z=Z[j],D=AA[j],c=cA+j*5,o=q*z,r=rf*z;if(sym(c+(old>=0?1:0))){if(rf>=0)for(let k=0;k<z;k++)D[o+k]=D[r+k]}else for(let k=0;k<z;k++)D[o+k]=(rf<0?0:D[r+k])+res(c+2+(k>2?2:k))}}
  vn[q]=old;vh[p]=q;return q};
 const corner=(t,e,ref,go)=>{const c=t*3+e,s=sym(cC+e);if(s===0){V[c]=ref;return}if(s===1){vert(t,e,go);return}let n=u(cJ),q=vh[Q[c]];while(n--)q=vn[q];V[c]=q};
 for(const ge of g){sp=0;while(ct<ge){let e=-1;while(sp){const q=st[--sp];if(op[q]){e=q;break}}
   if(e<0){const T=ct*3;ct++;let nk=0;for(let k=0;k<3;k++)if(sym(cS))Q[T+k]=cp-1-u(cSI);else{const r=k?Q[T+k-1]:cp-1;nk|=1<<k;Q[T+k]=r<0?pos(0,0,0,0):pos(PP[r*3],PP[r*3+1],PP[r*3+2],k?12:0)}
    geo(T);for(let k=0;k<3;k++)if(nk>>k&1&&vh[Q[T+k]]<0)vert(ct-1,k,-1);else corner(ct-1,k,-1,-1);link(T);link(T+1);link(T+2);ps=1;continue}
   op[e]=0;const en=e%3===2?e-2:e+1,ep=e%3?e-1:e+2,a=Q[e],b=Q[en];let L=ih[a];while(L>=0&&(!op[L]||Q[L]===b))L=in_[L];let R=oh[b];while(R>=0&&(!op[R]||Q[R%3===2?R-2:R+1]===a))R=on[R];const lc=L<0?-1:Q[L],R1=R<0?-1:R%3===2?R-2:R+1,rc=R<0?-1:Q[R1],s=sym(cG+((lc>=0?1:0)+(rc>=0?2:0)+(lc>=0&&lc===rc?1:0))*5+ps);
   ps=s;if(!s)continue;const T=ct*3;ct++;Q[T]=b;Q[T+1]=a;let ref=-1;if(s===1){const o=Q[ep]*3,i=a*3,j=b*3;Q[T+2]=pos(PP[i]+PP[j]-PP[o],PP[i+1]+PP[j+1]-PP[o+1],PP[i+2]+PP[j+2]-PP[o+2],24)}
   else if(s===2){Q[T+2]=lc;ref=V[L]}else if(s===3){Q[T+2]=rc;ref=V[R1]}else{const c=cp-1-u(cF);Q[T+2]=c;ref=vh[c]}
   geo(T);corner(ct-1,0,V[en],-1);corner(ct-1,1,V[e],-1);const go=V[T]===V[en]&&V[T+1]===V[e]?e:-1;if(s===1)vert(ct-1,2,go);else corner(ct-1,2,ref,go);link(T+1);link(T+2)}}
 // точки без треугольников (кость или запас) и прежний порядок, где он нужен
 while(cv<nv){const q=cv++,w=cp-1;vp[q]=pos(PP[w*3],PP[w*3+1],PP[w*3+2],12);g0=NN[q*3-3];g1=NN[q*3-2];g2=NN[q*3-1];if(vn_)nrm(q,g0,g1,g2,cN+18);if(uv_)uvr(q,UU[q*2-2],UU[q*2-1],cU1);for(let j=0;j<NZ;j++){const z=Z[j],D=AA[j];for(let k=0;k<z;k++)D[q*z+k]=D[q*z-z+k]+res(cA+j*5+2+(k>2?2:k))}}
 let X=null,Y=null;if(exact){X=new Int32Array(nv);let l=-1;for(let i=0;i<nv;i++)X[i]=l=l+1+res(cO);Y=new Int32Array(M);l=-1;for(let t=0;t<nt;t++){l=l+1+res(cO+1);const r=sym(cO+2);for(let k=0;k<3;k++)Y[l*3+k]=V[t*3+(k+3-r)%3]}for(let i=0;i<M;i++)Y[i]=X[Y[i]]}
 const f=(D,z,C)=>{const o=new C(nv*z);if(X)for(let i=0;i<nv;i++)for(let k=0;k<z;k++)o[X[i]*z+k]=D[i*z+k];else o.set(D);return o},P=new Int16Array(nv*3);for(let i=0;i<nv;i++){const o=(X?X[i]:i)*3,p=vp[i]*3;P[o]=PP[p];P[o+1]=PP[p+1];P[o+2]=PP[p+2]}
 return{P,N:vn_?f(NN,3,NN.constructor):null,U:uv_?f(UU,2,uv_===2?Int16Array:Uint16Array):null,A:AA.map((D,j)=>f(D,Z[j],Uint8Array)),I:new(nv>65535?Uint32Array:Uint16Array)(Y||V)}}
// картинка числами (отражения неба): сосед слева, сверху и наискосок
function kart(E,w,h){const D=new Uint8Array(w*h*4),s=w*4;for(let i=0;i<D.length;i++){const k=i&3,a=i%s>=4?D[i-4]:i>=s?D[i-s]:0,b=i>=s?D[i-s]:a,c=i>=s&&i%s>=4?D[i-s-4]:b,mn=a<b?a:b,mx=a<b?b:a;const p=c>=mx?mn:c<=mn?mx:a+b-c,g=Math.abs(a-c)+Math.abs(b-c);D[i]=p+E.res(k*4+(g<2?0:g<8?1:g<24?2:3))}return D}
// весь файл разом. J: на каждую сетку [шапка, сколько чисел в прочих полях, их вид], у неба ['env', ширина, высота]. Отдаёт массивы полей по порядку $f
return{b64,razb:(J,s)=>{const E=chit(b64(s)),o=J.map(([h,Z,V])=>{if(h==='env')return[kart(E,Z,V)];const r=setka(E,h,Z);return[r.P,r.N,r.U,r.I,...r.A.map((a,i)=>V[i]?new VID[V[i]](a.buffer):a)]});if(!E.end())throw Error('файл модели испорчен');return o}}};
const{b64,razb}=yadro();
// поток. Не завёлся или не успел: разбираем здесь, при первом обращении
const W=new Map();let wk=null,nw=0,zh=[];try{const u=URL.createObjectURL(new Blob(['const Y=('+yadro+')();onmessage=e=>{const[n,J,s]=e.data;let o=null,t=performance.now();try{o=Y.razb(J,s)}catch(x){}postMessage([n,o,performance.now()-t],o?o.flat().filter(Boolean).map(a=>a.buffer):[])}'],{type:'text/javascript'}));wk=new Worker(u);
 wk.onmessage=e=>{const[n,o,t]=e.data,f=W.get(n);W.delete(n);if(f&&o)f(o);R.wms+=t;if(!W.size)gotov()};wk.onerror=()=>{wk=null;W.clear();gotov()}}catch(e){wk=null}
const gotov=()=>{for(const f of zh)f();zh=[]};
const R=(tree,s)=>{const L=[],pol=o=>{s=null;L.forEach(([x,h,F],i)=>{(h==='env'?[['d']]:F).forEach((f,j)=>{if(f)Object.defineProperty(x,f[0],{value:o[i][j],enumerable:true,writable:true,configurable:true})})});R.n++},J=()=>L.map(([o,h,F])=>h==='env'?['env',o.w,o.h]:[h,F.slice(4).map(f=>f[1]),F.slice(4).map(f=>f[2]||'')]),
 open=()=>{if(!s)return;const t=performance.now();pol(razb(J(),s));R.ms+=performance.now()-t};
 // "$": [точек, треугольников, вид нормали, развёртка, группы, порядок], "$f": имена полей [точки, нормали, развёртка, индексы, прочие [имя, чисел, вид]]
 const go=o=>{if(!o||typeof o!=='object')return;const h=o.$;if(h){const F=o.$f;delete o.$;delete o.$f;L.push([o,h,F]);for(const n of h==='env'?['d']:F.filter(Boolean).map(f=>f[0]))Object.defineProperty(o,n,{get(){open();return o[n]},set(v){open();o[n]=v},enumerable:true,configurable:true})}else for(const k in o)go(o[k])};
 go(tree);if(wk){const n=++nw;W.set(n,o=>{if(s)pol(o)});wk.postMessage([n,J(),s])}return tree};
R.ms=R.wms=R.n=0;/* мс на странице, мс в потоке, разобрано файлов */
// ждём поток, но не дольше трёх секунд
R.vse=async()=>{if(W.size&&wk)await new Promise(r=>{zh.push(r);setTimeout(r,3e3)});if(wk&&!W.size){wk.terminate();wk=null}};
R.bin=(s,C)=>{if(typeof s==='string'){const a=b64(s);return new C(a.buffer)}return new C(s.buffer.slice(s.byteOffset,s.byteOffset+s.byteLength))};
return R})();
