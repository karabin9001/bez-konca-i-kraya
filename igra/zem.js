// Лёгкая земля и лес: рисуем меньше, вид и физика те же. window.ZEM
// Вершины земли не трогаем никогда: их двигают ямы, разломы и погоня, с них же snow.js снимает колею. Меняется только список треугольников.
// 1. Земля. У каждого куска кроме полного списка есть три редких: где ровно, треугольники крупные, где яма, бугор или кромка, мелкие. Крайние ряды куска всегда полные, поэтому щелей между соседями нет.
window.ZEM=(()=>{
const LG=typeof LEGKO!=='undefined'&&LEGKO,Z={on:1,left:-1,ms:0,made:0,TH:[1,3.5,10],SR:[1,3,5],D:[24,70,160]},B=8;
// допуски первой ступени: высота, м; наклон; яма и укатанность; метры от оси (по ним шейдер рисует колею); дальше втрое и ввосьмеро грубее
const TY=.012,TN=.025,TH_=.08,TU=.07,TC=.2;
// плитка 8 на 8 клеток делится пополам по длинной стороне: список делений по ступеням, от мелких к крупным. Числа: a, b — концы длинной стороны, c — прямой угол, m — её середина, l, r — середины у половинок
const LV=[];{const go=(ar,ac,br,bc,cr,cc,k)=>{const mr=(ar+br)/2,mc=(ac+bc)/2;if(mr!==Math.floor(mr)||mc!==Math.floor(mc))return;const h=(x)=>x===Math.floor(x);let l=[(ar+cr)/2,(ac+cc)/2],r=[(br+cr)/2,(bc+cc)/2];if(!h(l[0])||!h(l[1]))l=r=null;(LV[k]=LV[k]||[]).push([ar,ac,br,bc,cr,cc,mr,mc,...(l?[...l,...r]:[-1,0,0,0])]);go(cr,cc,ar,ac,mr,mc,k+1);go(br,bc,cr,cc,mr,mc,k+1)};go(0,0,B,B,B,0,0);go(B,B,0,0,0,B,0)}
let E=new Float32Array(0);
// насколько картинка изменится, если середину m выбросить: сравниваем её с плоскостью треугольника a, b, c
function errs(o,sr=1){const{nc,nr,J}=o,g=o.m.geometry.attributes,P=g.position.array,N=g.normal.array,H=g.hol.array,V=g.us.array,C=g.color.array,bc=Math.ceil(J/B),nh=(nr-1)/sr,br=nh/B,W=bc*B+1,ns=nc*sr;if(E.length<W*nr)E=new Float32Array(W*nr);E.fill(0,0,W*(nh+1));for(let j=0;j<W;j++)E[j]=E[nh*W+j]=1e9;
  for(let k=LV.length-1;k>=0;k--)for(let y=0;y<br;y++)for(let x=0;x<bc;x++)for(const t of LV[k]){const R=y*B,Q=x*B,im=(R+t[6])*W+Q+t[7];let e=E[im];if(e>1e8)continue;
     if(t[8]>=0)e=Math.max(e,E[(R+t[8])*W+Q+t[9]],E[(R+t[10])*W+Q+t[11]]);
     if(e<9){const cl=q=>q>J?J:q,mj=Q+t[7];if(mj<J||Q+t[1]===Q+t[3]&&mj-B<J){const a=(R+t[0])*ns+cl(Q+t[1]),b=(R+t[2])*ns+cl(Q+t[3]),c=(R+t[4])*ns+cl(Q+t[5]),m=(R+t[6])*ns+cl(mj),X=P[c*3],Y=P[c*3+2],ax=P[a*3]-X,az=P[a*3+2]-Y,bx=P[b*3]-X,bz=P[b*3+2]-Y,mx=P[m*3]-X,mz=P[m*3+2]-Y,d=ax*bz-bx*az;
       if(Math.abs(d)>1e-7){const u=(mx*bz-bx*mz)/d,v=(ax*mz-mx*az)/d,w=1-u-v,U_=V[m*2],K=1/(1+Math.max(0,Math.abs(U_>200?U_-300:U_)-12)/40)/* в сторону от дороги и смотрят издалека */,f=(A,z,i,T)=>{const q=Math.abs(A[m*z+i]-A[a*z+i]*u-A[b*z+i]*v-A[c*z+i]*w)/T*K;if(q>e)e=q};f(P,3,1,TY);f(N,3,0,TN);f(N,3,2,TN);f(H,1,0,TH_);f(V,2,0,TU);f(V,2,1,.5);f(C,3,0,TC);f(C,3,1,TC)}}}
     E[im]=e}
  return{W,bc,br,ns}}
function cut(o,q,th){const{nc,J}=o,{W,bc,br,ns}=q,I=[],go=(ar,ac,br_,bc_,cr,cc)=>{const mr=ar+br_>>1,mc=ac+bc_>>1;if(Math.abs(ar-cr)+Math.abs(ac-cc)>1&&E[mr*W+mc]>th){go(cr,cc,ar,ac,mr,mc);go(br_,bc_,cr,cc,mr,mc);return}const x=ac>J?J:ac,y=bc_>J?J:bc_,z=cc>J?J:cc;if(x===y&&y===z)return;I.push(ar*ns+x,cr*ns+z,br_*ns+y)};
  for(let y=0;y<br;y++)for(let x=0;x<bc;x++){const R=y*B,Q=x*B;go(R,Q,R+B,Q+B,R+B,Q);go(R+B,Q+B,R,Q,R,Q+B)}
  return new THREE.BufferAttribute(nc*o.nr>65535?new Uint32Array(I):new Uint16Array(I),1)}

// --- списки кусков: считаем по одному, впереди дороги сначала. Пока не готово, рисуется полный
const rec=new WeakMap();let QU=null,fr=0;
// номер правки вершин: сдвинули землю — редкие списки устарели, рисуем полный, через секунду покоя считаем заново
const mk=(c,m,nc,nr)=>{const g=m.geometry,ix=g.index,a=ix.array;let J=0;for(let i=0;i<nc*6&&i<a.length;i+=6){if(a[i]>=nc)break;J++}const w=nc>200&&nr===NR,r={c,m,g,nc,nr,J,ix,n:J*(nr-1)*6,s0:c.s0,L:[null,null,null],v:g.attributes.position.version,sv:-1,st:0,k:0,SR:(nr-1)%120===0?[1,3,5]:(nr-1)%80===0?[1,2,5]:[1,1,1],TH:w?[1.8,5,14]:[1,3.5,10],w};rec.set(m,r);m.onBeforeRender=before;return r};
function list(){QU=[];for(const c of chunks){QU.push(mk(c,c.mesh,c.mesh.geometry.attributes.position.count/NR,NR));if(c.dv)QU.push(mk(c,c.dv.m,c.dv.nc,c.dv.nr))}Z.left=QU.length*3;shadeAll()}
const need=r=>{const v=r.g.attributes.position.version;if(v!==r.v){r.v=v;r.st=fr;r.L[0]=r.L[1]=r.L[2]=null}return r.L[2]&&r.L[1]&&r.L[0]?-1:fr-r.st<60&&r.st?-1:r.L[2]?r.L[1]?0:1:2};
// ms: сколько можно потратить в этом кадре. Самый крупный кусок (лес) — до десяти миллисекунд на быстром Маке, поэтому в дороге делаем по одной ступени раз в несколько кадров
function work(ms){const z=cam.position.z,t0=performance.now();do{let b=null,bd=1e9,bk=0,left=0;for(const r of QU){const k=need(r);if(k<0)continue;left++;const m=r.s0+20-z,d=m<-60?2e4-m:Math.abs(m);if(d<bd){bd=d;b=r;bk=k}}Z.left=left+SQ.length;if((!b||bd>300)&&SQ.length){let i=0;if(ms<1)while(i<SQ.length&&(SQ[i][1].index?SQ[i][1].index.count:SQ[i][1].attributes.position.count)>15e3)i++;if(i>=SQ.length){if(!b){Z.left=0;break}}else{const[o,g]=SQ.splice(i,1)[0];SI.set(g,solid(o,g));Z.sn=(Z.sn||0)+1;continue}}if(!b)break;b.L[bk]=cut(b,errs(b,b.SR[bk]),b.TH[bk]);Z.made++}while(performance.now()-t0<ms);Z.ms+=performance.now()-t0}
// какие ряды видит камера: если вся её пирамида смотрит вперёд, земля и деревья за спиной не нужны. [от, до] по дороге
let sC=null,sF=-1;const sp=[-1e9,1e9];
function span(cm){if(sC===cm&&sF===fr)return sp;sC=cm;sF=fr;sp[0]=-1e9;sp[1]=1e9;if(!cm.isPerspectiveCamera)return sp;const e=cm.matrixWorld.elements,p=cm.projectionMatrix.elements,x=1/p[0],y=1/p[5];let a=1,b=-1;for(const i of[-1,1])for(const j of[-1,1]){const q=e[2]*x*i+e[6]*y*j-e[10];a=Math.min(a,q);b=Math.max(b,q)}if(a>.01)sp[0]=e[14];else if(b<-.01)sp[1]=e[14];return sp}
function before(R,s,cm){const r=rec.get(this);if(!r||r.k||!Z.on)return;const q=span(cm),h=CH/(r.nr-1),i0=clamp(Math.floor((q[0]-r.s0)/h)-1,0,r.nr-2),i1=clamp(Math.ceil((q[1]-r.s0)/h)+1,i0+1,r.nr-1);r.g.setDrawRange(i0*r.J*6,(i1-i0)*r.J*6)}
// выбор ступени на кадр: d — метров до куска. Зовёт lodChunk
Z.ground=(c,d)=>{if(!QU)return false;pick(c.mesh,c,d);if(c.dv)pick(c.dv.m,c,d);return Z.on||!c.lg};
function pick(m,c,d){const r=rec.get(m);if(!r)return;if(r.g!==m.geometry){/* кусок получил новую сетку */const i=QU.indexOf(r);QU[i]=mk(c,m,m.geometry.attributes.position.count/r.nr,r.nr);return}need(r);const D=r.w?DW:Z.D;let k=!Z.on||d<D[0]?0:d<D[1]?1:d<D[2]?2:3;if(k&&!r.L[k-1])k=0;{const q=car.pos.z-r.s0;if(q>-4&&q<CH+4)k=window.VST&&VST.on&&r.L[0]?1:0}/* под колёсами всегда полная сетка, та же, что была */r.k=k;const ix=k?r.L[k-1]:r.ix;if(r.g.index!==ix)r.g.index=ix;r.g.setDrawRange(0,k?ix.count:r.n)}
const DW=Z.DW=[14,46,110];if(window.VST&&VST.on){/* встроенная видеокарта: полную сетку не рисуем и под колёсами, разница с первой ступенью до двух сантиметров */Z.D=[-1,40,110];DW[0]=-1;DW[1]=30;DW[2]=80}

// --- деревья. Дальним хватает половины треугольников: лист берёзы без изгиба, ствол пятигранный, травинка из одного-двух кусков. Вершины те же, список короче
const attr=I=>new THREE.BufferAttribute(new Uint16Array(I),1);
Z.leaf=g=>{const I=[];for(let b=0;b<g.attributes.position.count;b+=6)I.push(b,b+4,b+1,b+1,b+4,b+5);g.userData.far=attr(I);return g};
Z.birch=g=>{const I=[],q=(b,n,i,i2,C)=>{for(let k=0;k<C.length-1;k++){const a=b+i*n+C[k],a1=b+i*n+C[k+1],e=b+i2*n+C[k],e1=b+i2*n+C[k+1];I.push(a,e,a1,a1,e,e1)}};for(let i=0;i<7;i++)q(0,10,i,i+1,[0,2,4,6,8,9]);for(let b=80;b+14<g.attributes.position.count;b+=15)q(b,5,0,2,[0,1,3,4]);g.userData.far=attr(I);return g};
Z.grass=g=>{const f=R=>{const I=[];for(let b=0;b<g.attributes.position.count;b+=8)for(let k=0;k<R.length-1;k++){const a=b+R[k]*2,e=b+R[k+1]*2;I.push(a,e,a+1,a+1,e,e+1)}return attr(I)};g.userData.mid=f([0,2,3]);g.userData.far=f([0,3]);return g};
// камера смотрит вперёд: деревья ближнего куска, что остались за спиной, в кадр не идут. Они разложены от дальних к ближним, поэтому хватает укоротить счёт
{const P=THREE.InstancedMesh.prototype;P.onBeforeRender=function(R,s,cm){const z=this.zs;if(z===undefined||!Z.on||!QU)return;if(z===null){const A=this.instanceMatrix.array,n=this.full,q=new Float32Array(n);let ok=n>2;for(let i=0;i<n;i++){q[i]=A[i*16+14];if(i&&q[i]>q[i-1]+.01)ok=false}this.zs=ok?q:undefined;return}
  if(this.count!==this.full||this.full!==z.length)return;const a=span(cm)[0]-5;if(z[z.length-1]>=a)return;let n=z.length;while(n&&z[n-1]<a)n--;this.count=n;this.cut_=1};
 P.onAfterRender=function(){if(this.cut_){this.cut_=0;this.count=this.full}}}

// --- тени деревьев: вместо сорока пачек по кускам одна на породу, и в ней только те, чья тень попадает в карту теней и в кадр. Дальняя ветка тоньше клетки карты, поэтому тень снимаем с простых сеток
let T_=null,tB=null,sunX=1e9,sunZ=0,camX=0,camZ=0,dirX=0,dirY=0,dirZ=0,ver=-1,flag=-1;const M4=new THREE.Matrix4(),FR=new THREE.Frustum(),v3=new THREE.Vector3();
Z.trees=(scene,F)=>{/* F: список [сетка, материал] в порядке пород */T_=F.map(([g0,m],i)=>{const g=new THREE.BufferGeometry();g.index=g0.userData.far||g0.index;g.attributes=g0.attributes;g.groups=g0.groups;g0.boundingBox||g0.computeBoundingBox();const b=g0.boundingBox,o=new THREE.InstancedMesh(g,m,320);o.setColorAt(0,new THREE.Color(1,1,1));/* цвет не нужен, но без него three.js собрал бы лишние шейдеры */o.count=0;o.lod='ten';o.frustumCulled=o.castShadow=true;o.receiveShadow=false;if(m.alphaTest)o.customDepthMaterial=m.userData.dm;o.h=b.max.y;o.r=Math.max(b.max.x,-b.min.x,b.max.z,-b.min.z);g.bx={ten};scene.add(o);return o})};
// зовёт отсечение (world.js): в обычный кадр пачка не идёт, в карту теней идёт
function ten(f,o){if(!Z.on||!sun.shadow._frustum||f!==sun.shadow._frustum)return false;if(o===T_[0])gather();return o.count>0}
function gather(){const c=cam.position,t=sun.target.position,e=cam.matrixWorld.elements;let v=0,fl=0;tB=[];for(const k of chunks)if(k.sh&&k.group.visible){fl=fl*31+k.q+1|0;for(const m of k.inst||[])if(m.tt>=0&&m.lod!=='hi'){tB.push(m);v+=m.instanceMatrix.version*7+m.full}}
  if(v===ver&&fl===flag&&Math.abs(t.x-sunX)+Math.abs(t.z-sunZ)<1.2&&Math.abs(c.x-camX)+Math.abs(c.z-camZ)<1.2&&Math.abs(e[8]-dirX)+Math.abs(e[9]-dirY)+Math.abs(e[10]-dirZ)<.05)return;
  ver=v;flag=fl;sunX=t.x;sunZ=t.z;camX=c.x;camZ=c.z;dirX=e[8];dirY=e[9];dirZ=e[10];Z.gt=(Z.gt||0)+1;for(const o of T_)o.count=0;
  const S=sun.shadow.camera,q=S.matrixWorldInverse.elements,H=S.right,all=window.MIRROR&&MIRROR.k>0;FR.setFromProjectionMatrix(M4.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));const lx=SUND.x/SUND.y,lz=SUND.z/SUND.y;
  for(const m of tB){const o=T_[m.tt],A=m.instanceMatrix.array,B=o.instanceMatrix.array;for(let i=0;i<m.full&&o.count<320;i++){const j=i*16,k=Math.hypot(A[j+4],A[j+5],A[j+6]);if(k<.01)continue;const x=A[j+12],y=A[j+13],z=A[j+14],h=o.h*k,r=o.r*k+2;
     // сама ёлка в квадрате карты теней?
     const a=q[0]*x+q[4]*y+q[8]*z+q[12],a1=a+q[4]*h,b=q[1]*x+q[5]*y+q[9]*z+q[13],b1=b+q[5]*h;if(Math.min(a,a1)>H+r||Math.max(a,a1)<-H-r||Math.min(b,b1)>H+r||Math.max(b,b1)<-H-r)continue;
     // видно ли её или её тень: ствол и полоса тени по земле, с запасом на поворот камеры
     if(!all){let out=0;const d=Math.hypot(x-c.x,z-c.z),R=r+2+d*.06;for(let n=0;n<4&&!out;n++){const p=FR.planes[n];if(p.normal.x*x+p.normal.y*y+p.normal.z*z+p.constant<-R&&p.normal.x*x+p.normal.y*(y+h)+p.normal.z*z+p.constant<-R&&p.normal.x*(x-lx*h)+p.normal.y*(y-2)+p.normal.z*(z-lz*h)+p.constant<-R)out=1}if(out)continue}
     B.set(A.subarray(j,j+16),o.count*16);o.count++}}
  for(const o of T_)if(o.count){o.instanceMatrix.updateRange.count=o.count*16;o.instanceMatrix.needsUpdate=true}}
Z.shade=()=>!!T_&&Z.on;

// --- тень от всего остального: клетка карты теней четыре сантиметра, а избу, снеговика и Кочку туда рисовали целиком, до тридцати тысяч треугольников. Вершины, что попали в одну клетку и смотрят в одну сторону, сливаем: тень та же, список втрое-впятеро короче. В кадре предмет прежний
const SI=new WeakMap(),SQ=[],CELL=LG?.08:.042;let hk=0;
const plain=(o,g,m)=>m.isMeshDepthMaterial===true&&!m.alphaTest&&!m.map&&!o.customDepthMaterial&&!o.isSkinnedMesh&&!m.morphTargets&&g.drawRange.count===Infinity&&g.attributes.normal;
function solid(o,g){const P=g.attributes.position,N=g.attributes.normal,ix=g.index,n=ix?ix.count:P.count;let k=o.matrixWorld.getMaxScaleOnAxis();if(o.isInstancedMesh){const A=o.instanceMatrix.array;let q=0;for(let i=0;i<A.length&&i<640;i+=16)q=Math.max(q,Math.hypot(A[i],A[i+1],A[i+2]));k*=q||1}if(!(k>0)||!(P.array instanceof Float32Array)||N.isInterleavedBufferAttribute)return 0;
  const c=CELL/k,M=new Map(),R=new Uint32Array(P.count),B=[],p=P.array,q=N.array,u=N.normalized?q instanceof Int8Array?1/127:1/32767:1,lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<p.length;i++){const a=i%3;if(p[i]<lo[a])lo[a]=p[i];if(p[i]>hi[a])hi[a]=p[i]}const ny=Math.ceil((hi[1]-lo[1])/c)+1,nz=Math.ceil((hi[2]-lo[2])/c)+1;if((hi[0]-lo[0])/c*ny*nz>3e14)return 0;for(let i=0;i<P.count;i++){const x=(p[i*3]-lo[0])/c,y=(p[i*3+1]-lo[1])/c,z=(p[i*3+2]-lo[2])/c,X=Math.floor(x),Y=Math.floor(y),W=Math.floor(z),e=(Math.round(q[i*3]*u)+1)*9+(Math.round(q[i*3+1]*u)+1)*3+Math.round(q[i*3+2]*u)+1,h=((X*ny+Y)*nz+W)*27+e,d=(x-X-.5)**2+(y-Y-.5)**2+(z-W-.5)**2;let v=M.get(h);if(v===undefined){M.set(h,v=B.length);B.push([i,d])}else if(d<B[v][1]-1e-6)B[v]=[i,d];R[i]=v}
  const I=[];for(let i=0;i<n;i+=3){const a=R[ix?ix.array[i]:i],b=R[ix?ix.array[i+1]:i+1],d=R[ix?ix.array[i+2]:i+2];if(a!==b&&b!==d&&a!==d)I.push(B[a][0],B[b][0],B[d][0])}if(I.length>n*.7)return 0;return{i:new THREE.BufferAttribute(P.count>65535?new Uint32Array(I):new Uint16Array(I),1),v:P.version}}
function hook(R){hk=1;const rb=R.renderBufferDirect;R.renderBufferDirect=function(cm,sc,g,m,o,gr){if(m.isMeshDepthMaterial&&Z.on&&o.ml!==undefined&&g.attributes.cut&&window.SNOW){/* плитка снега: дальше девяти метров от камеры тень колеи снимаем через узел */const I=SNOW._.ix,i=g.index,c=g.boundingSphere.center;if(i===I[0]&&Math.abs(c.x-cam.position.x)+Math.abs(c.z-cam.position.z)>12){g.index=I[1];try{rb.call(this,cm,sc,g,m,o,gr)}finally{g.index=i}return}}
   if(!m.isMeshDepthMaterial||!Z.on||gr||!g.attributes.position||(g.index?g.index.count:g.attributes.position.count)<2400||!plain(o,g,m))return rb.call(this,cm,sc,g,m,o,gr);const q=SI.get(g);if(q===undefined){SI.set(g,null);SQ.push([o,g]);Z.left=Z.left||1}
   if(!q||q.v!==g.attributes.position.version)return rb.call(this,cm,sc,g,m,o,gr);const i=g.index;g.index=q.i;try{rb.call(this,cm,sc,g,m,o,gr)}finally{g.index=i}}}
const shadeAll=()=>{const add=o=>{if(o.isMesh&&o.castShadow&&!Array.isArray(o.material)&&!o.material.alphaTest&&o.geometry&&!SI.has(o.geometry)){const g=o.geometry,P=g.attributes.position;if(!P||(g.index?g.index.count:P.count)<2400||!plain(o,g,{isMeshDepthMaterial:true}))return;SI.set(g,null);SQ.push([o,g])}};scene.traverse(add);if(window.DEMO)for(const g of[DEMO.sack,DEMO._&&DEMO._.ded])if(g)g.traverse(add)};

// --- длинные ряды на всю дорогу (карамельные столбы, вехи, мандарины): в видеокарту едут только те, что рядом и впереди. Игра пишет в свой полный список, на время кадра подставляем короткий. На телефоне это делает plavno.js
let RO=[],rI=0;
function rows(){RO=[];const go=o=>{if(o.name==='pachka'/* их каждый кадр собирает plavno.js */||o===car.g||window.POLET&&o===POLET._.G||window.BOY&&BOY._&&o===BOY._.H)return;if(o.isInstancedMesh&&!o.frustumCulled&&o.lod===undefined&&o.instanceMatrix.count>=2&&(o.material.isMeshStandardMaterial||o.material.isMeshBasicMaterial)){const g=o.geometry,n=(g.index?g.index.count:g.attributes.position.count)/3;if(n*o.instanceMatrix.count>2500)RO.push(o)}for(const c of o.children)go(c)};go(scene)}
const KR=new WeakMap();function near(o,z0,z1){const w=o.matrixWorld.elements;if(w[0]!==1||w[5]!==1||w[10]!==1)return null;const M=o.instanceMatrix,C=o.instanceColor;let k=KR.get(o);if(!k){k={m:new THREE.InstancedBufferAttribute(new Float32Array(M.count*16),16),c:null,v:-1,cv:-1,n:-1,z:1e9,a:0,cnt:0};k.m.setUsage(THREE.DynamicDrawUsage);KR.set(o,k)}if(C&&!k.c)k.c=new THREE.InstancedBufferAttribute(new Float32Array(M.count*3),3);
  if(k.v!==M.version||k.n!==o.count||C&&k.cv!==C.version||Math.abs(k.z-z0)>12||k.a!==z1-z0){k.v=M.version;k.n=o.count;k.cv=C?C.version:-1;k.z=z0;k.a=z1-z0;const A=M.array,B=k.m.array;let n=0,q0=1e9;for(let i=0;i<o.count;i++){const j=i*16,z=A[j+14]+w[14];if(z<z0-14||z>z1+14||A[j]===0&&A[j+5]===0&&A[j+10]===0&&A[j+1]===0&&A[j+2]===0)continue;for(let e=0;e<16;e++)B[n*16+e]=A[j+e];if(C)for(let e=0;e<3;e++)k.c.array[n*3+e]=C.array[i*3+e];q0=Math.min(q0,Math.abs(z-cam.position.z-15));n++}k.cnt=n;k.q=q0;if(n){k.m.updateRange.count=n*16;k.m.needsUpdate=true;if(C){k.c.updateRange.count=n*3;k.c.needsUpdate=true}}}
  const s=[o,M,C,o.count,o.visible,o.castShadow];if(k.q>130)o.castShadow=false;/* карта теней до них не достаёт */o.instanceMatrix=k.m;if(C)o.instanceColor=k.c;o.count=k.cnt;if(!k.cnt)o.visible=false;return s}

// --- кадр
let wN=0;const pr=post.render;post.render=(R,sc,cm,o)=>{if(!Z.on)return pr(R,sc,cm,o);fr++;if(!QU)list();if(!hk)hook(R);const fly=window.POLET&&POLET.on,S=[],calm=state!=='play';
  if(!fly&&(calm||fr>=wN)&&Z.left!==0&&!(window.PLAV&&PLAV.hush)){const t0=performance.now();work(calm?8:0);wN=fr+3+Math.ceil((performance.now()-t0)*2)/* на слабом ноутбуке список считается дольше, значит и реже */}else if(fr%30===0&&!fly&&QU.some(r=>need(r)>=0))Z.left=1;
  let mo=null;if(!fly&&!LG){if(--rI<0){rI=300;rows()}const e=cm.matrixWorld.elements,f=e[10]<.3/* смотрим вперёд */,b=e[10]>-.3,z=cm.position.z;for(const q of RO)if(q.visible&&q.parent){const s=near(q,z-(b?470:50),z+(f?470:50));if(s)S.push(s)}}
  // дальше края видимости: рисуется, хотя в кадр попасть не может
  if(!fly&&NY.mor&&NY.mor.visible&&NY.mor.position.distanceTo(cm.position)>cm.far+NY.mor.scale.y*8){mo=NY.mor;mo.visible=false}
  try{pr(R,sc,cm,o)}finally{if(mo)mo.visible=true;for(const s of S){s[0].instanceMatrix=s[1];if(s[2])s[0].instanceColor=s[2];s[0].count=s[3];s[0].visible=s[4];s[0].castShadow=s[5]}}};
// под роликами кадра нет, а время есть: зовёт game.js
Z.idle=ms=>{if(QU&&Z.on&&Z.left!==0)work(ms)};
Z._={errs,cut,LV,rec,get QU(){return QU},get T(){return T_},get RO(){return RO},SI,SQ,solid,span,work,list};
return Z})();
