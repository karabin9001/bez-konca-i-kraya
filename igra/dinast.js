// Слово на доме у катка: Кочка боком вылетает к катку мимо гаражей, дом впереди гасит окна и зажигает из них «ДИНАСТИЯ». Раз за круг. window.DINAST
// Только картинка: одна склеенная сетка окон и своя копия материала дома, чтобы гасли окна у него одного. Источников света нет.
window.DINAST=(()=>{
const FN={'Д':['01110','01010','01010','11111','10001'],'И':['1001','1001','1011','1101','1001'],'Н':['1001','1001','1111','1001','1001'],'А':['0110','1001','1111','1001','1001'],'С':['0111','1000','1000','1000','0111'],'Т':['11111','00100','00100','00100','00100'],'Я':['0111','1001','0111','0101','1001']},WORD='ДИНАСТИЯ',HP=-46,HQ=130,PX=1.52,FH=1.55,Y1=10.1;// Y1: низ верхнего ряда. Выше поднимать нельзя: вблизи слово уезжает под плашку очков, ниже ларьки
const S={k:0,st:0,n:0},WARM=[[1.05,.56,.13],[1.12,.64,.18],[1.0,.50,.10]],LIT=.05;let mesh=null,mat=null,src=null,cells=[],t=0,armed=true,far=0,warm=0,near=0,told=0,run=-1,cl_=false;
function build(G,d){const C=[];let x=0;[...WORD].forEach((c,i)=>{const g=FN[c];g.forEach((s,j)=>[...s].forEach((b,m)=>{if(b==='1')C.push([x+m,j,i])}));x+=g[0].length+1});const W=x-1,o=DVP.W(HP,HQ),y0=d.h(o.x,o.z)-.05,P=[],N=[],K=[],I=[];cells=[];
  // стена смотрит в −q, вправо по ней идёт +p. Окно: тёмная рама и четыре стекла, крест рамы остаётся тёмным
  const q=(a,b,h0,h1,z)=>{const i=P.length/3;for(const[u,v]of[[a,h0],[b,h0],[b,h1],[a,h1]]){P.push(HQ-z,v,HP+u);N.push(-1,0,0);K.push(.012,.013,.018)}I.push(i,i+1,i+2,i,i+2,i+3);return i};
  C.forEach(([m,j,l],n)=>{const a=(m-(W-1)/2)*PX,h=y0+Y1-j*FH,w=PX*.5,H=FH;q(a-w-.16,a+w+.16,h-.16,h+H+.16,1.22);const i0=P.length/3;for(const[u0,u1,v0,v1]of[[-w+.03,-.02,.03,1],[.02,w-.03,.03,1],[-w+.03,-.02,1.04,H-.03],[.02,w-.03,1.04,H-.03]])q(a+u0,a+u1,h+v0,h+v1,1.27);cells.push({i:i0,e:I.length,l,c:WARM[(n*7+l*3)%3],k:-1,d:(n*37%10)*.02})});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));g.setIndex(I);g.computeBoundingSphere();
  mesh=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,fog:false,toneMapped:false}));mesh.visible=false;G.add(mesh);
  // у этого дома своя копия панельного материала: остальные панельки не мигают
  src=PROPS.mats.panel1;mat=std({map:src.map,normalMap:src.normalMap,roughnessMap:src.roughnessMap,roughness:src.roughness,emissive:0xffffff,emissiveMap:src.emissiveMap});mat.color.copy(src.color);mat.emissiveIntensity=src.emissiveIntensity;for(const o of G.children)if(o.isMesh&&o.material===src){const c=o.geometry.boundingSphere.center;if(Math.abs(c.x-136)<8&&Math.abs(c.z-HP)<12)o.material=mat};warm=3}
// яркость букв: k окна от 0 до 1
function paint(f){const A=mesh.geometry.attributes.color,a=A.array;let ch=0;for(const c of cells){const k=f(c);if(Math.abs(k-c.k)<.004)continue;c.k=k;ch=1;for(let v=c.i;v<c.i+16;v++)for(let j=0;j<3;j++)a[v*3+j]=.012+c.c[j]*k}if(ch)A.needsUpdate=true}
// рамы появляются и уходят по буквам, чтобы слово не проступало чёрным заранее: от буквы a до буквы b
const cut=(a,b)=>{let i=0,j=0;for(const c of cells){if(c.l<a)i=c.e;if(c.l<b)j=c.e}mesh.geometry.setDrawRange(i,Math.max(0,j-i))};
const sees=()=>{const c=car,o=DVP.L(c.pos.x,c.pos.z),a=HP-o.p,b=HQ-o.q,l=Math.hypot(a,b);S.d=l;if(o.q<58||l<24||l>92||b/l<.62)return false;/* с другой стороны двора буквы сплющены, там не зажигаем: раз за круг *//* нос или ход смотрят на дом: в заносе они врозь */const w=DVP.W(HP,HQ),y=Math.atan2(w.x-c.pos.x,w.z-c.pos.z),v=Math.atan2(c.v.x,c.v.z);return Math.cos(y-c.yaw)>.72||Math.cos(y-v)>.72};
// окна дома гаснут, стена уходит в тень: днём сильнее, иначе жёлтое на жёлтом не прочесть
const shade=()=>{mat.emissiveIntensity=src.emissiveIntensity*(1-.97*S.k);mat.color.copy(src.color).multiplyScalar(1-S.k*lerp(.68,.35,WX.nt))};
S.step=dt=>{if(!mesh)return;if(run!==NY.run){run=NY.run;S.st=0;S.k=0;armed=true;told=0;if(cl_)document.body.classList.toggle('din',cl_=false);mesh.visible=warm>0}
  shade();if(warm>0){/* первый показ заранее, пока дом далеко: без рывка на круге */if(mesh.parent.visible)warm--;mesh.visible=warm>0;if(!warm)mesh.scale.setScalar(1);else mesh.scale.setScalar(.001);return}
  const on=window.DVOR&&DVOR.on,see=on&&sees();if(S.st===0){if(!see){far+=dt;if(far>2.5)armed=true;near=0;return}far=0;if(!armed)return;const c=car;near+=dt*(Math.abs(c.beta||0)>.22&&c.speed>4?1:.3)/* боком сразу, прямо чуть погодя */;if(near<.12)return;S.st=1;t=0;armed=false;S.n++;mesh.visible=true;paint(()=>0);cut(0,0)}
  t+=dt;{const b=S.st>0&&S.st<3&&see;if(b!==cl_)document.body.classList.toggle('din',cl_=b)}
  if(S.st===1){/* окна погасли, буквы загораются слева направо */S.k=Math.min(1,t/.3);cut(0,Math.floor((t-.18)/LIT)+1);paint(c=>sst(0,.10,t-.22-c.l*LIT-c.d));if(t>.22+8*LIT+.35){S.st=2;t=0}}
  else if(S.st===2){if(t>12||t>4.4&&!see){S.st=3;t=0;if(!told&&msgT<=0){told=1;say('Династия','Дед, внучка и Кочка',2.6)}/* подпись после слова: раньше ложилась на первые буквы */}}
  else if(S.st===3){S.k=1-sst(.5,1.3,t);cut(Math.max(0,Math.floor((t-.12)/.11)),8);paint(c=>1-sst(0,.12,t-c.l*.11));if(t>1.35){S.st=S.k=0;mesh.visible=false;far=0}}};
{const b=DDOM.build,s=DDOM.step;DDOM.build=(sc,d,A)=>{const G=b(sc,d,A);build(G,d);return G};DDOM.step=dt=>{s(dt);S.step(dt)}}
S._={get mesh(){return mesh},get mat(){return mat},get cells(){return cells},sees,paint,get armed(){return armed},show(k){mesh.visible=k>0;S.k=k;S.st=k?2:0;t=0;cut(0,8);paint(()=>k);shade()}};
return S})();
