// Кочка: сборка, физика, поломки и груз на крыше. Локальные оси: +z вперёд, +y вверх, +x влево. Ноль — центр масс.
const V3=THREE.Vector3, GRAV=9.81;
// меняются в гараже (garage.js): радиус колеса, ход подвески, жёсткость, масса, стабилизатор
let WR=.36, DROOP=-.28, KS=23000, MASS=1200, ARB=9000;
const WH=[[.71,1.12],[-.71,1.12],[.71,-1.08],[-.71,-1.08]];
const PAINTS=[['Красная',0xa3190f],['Белая',0xc9ccc4],['Синяя',0x1c4a78],['Охра',0xb8791f]];

const car={pos:new V3(),q:new THREE.Quaternion(),v:new V3(),w:new V3(),wheels:WH.map(([x,z])=>({x,z,w:0,c:.1,rot:0,slip:0,on:false,mud:0,sink:0,water:0,P:new V3()})),
  steer:0,gear:1,rpm:900,shiftT:0,lock:false,low:false,thr:0,brk:0,hand:0,rev:false,load:0,acc:0,dirt:0,belly:0,speed:0,hp:100,dv:0,near:[],traf:[]};
// мощность против настоящей, сцепление на сухом и мокром
const TN={pow:1.75,dry:.98,wet:.80,off:.55,snow:.58};
// hole — урон от ям, front — урон спереди, hold — шанс удержать вещь на крыше, seen — откуда встречный замечает, light — фары, bog — как вязнет на обочине
const TX_={hole:1,front:1,hold:0,seen:95,light:1,bog:1};
// аркадная езда: зацеп по выбору игрока, руль отвечает сразу, занос держится сам. Дорогу за водителя не ищет
const GRIP=[{n:'Мало',s:0,d:0},{n:'Средне',s:.28,d:.12},{n:'Много',s:.52,d:.26}];car.grip=1;car.inp=0;car.dr=0;car.beta=0;
// пресеты физики, клавиша F. ks, arb, dmp: пружины, стабилизатор, амортизаторы; roll, pit: как кузов валится от поворота и тормозов;
// hb: ручник, м/с² поперёк хода; brk: тормоза; scr: занос съедает скорость выше vd; yaw: резвость в заносе; ang: предельный угол; push: тяга боком; kick: рывок кормы от ручника
const PHYS=[
 {n:'Прежняя',t:'Как было до этого',ks:1,arb:1,dmp:1,reb:1.35,ret:.35,roll:0,pit:0,hb:0,brk:0,scr:0,vd:12,yaw:1,ang:.98,push:1,kick:0,up:1},
 {n:'Живая',t:'Кренится, клюёт, хватает тормозами',ks:.74,arb:.40,dmp:.80,reb:1.7,ret:.15,roll:.85,pit:.55,hb:3.6,brk:3.2,scr:.42,vd:12,yaw:1.12,ang:1.05,push:2.6,kick:1.1,up:.55,flip:1},
 {n:'Дедова',t:'Диван на рессорах',ks:.52,arb:.18,dmp:.60,reb:1.25,ret:.2,roll:1.0,pit:.8,hb:2.8,brk:2.4,scr:.36,vd:12,yaw:1.18,ang:1.12,push:2.4,kick:1.3,up:.5,flip:1},
 // дальше свои модели (поле m, функции под arcade): боковую силу и вращение считают они, колёса дают только тягу, тормоза и подвеску. На малом ходу и задом везёт arcade, для него те же поля, что выше.
 // gl: сцепление, доля g; fst: прибавка на скорости; pk: увод на пике шины, рад; sg: сколько силы остаётся за пиком; rec: сколько хода возвращается из бокового скольжения; hb, brk: торможение, м/с²
 // ff: доля силы, которую передние колёса дают сразу от руля, не дожидаясь увода кузова
 // hr: сколько боковой силы остаётся заду под ручником; hy: толчок кормы от ручника, рад/с²; wt: перенос веса, bal: доля тормозов спереди; po: как газ отпускает корму; ys, y0: защита от разворота
 // rg, yr, ya, rl: быстрота носа, предел его разгона, запаздывание силы; bz: сгребает снег; gr: сколько ждём перекладку, с; hs: сколько резина скользкая после заноса, с
 // tg, ts, mx: угол заноса, добавка от руля, предел, рад; rot: жёсткость угла, 1/с; dg: сцепление в заносе, доля g; ls: потеря хода в заносе, м/с²
 {n:'Цепкая',t:'Как по рельсам, занос короткий',m:mAng,ks:1.42,arb:1.3,dmp:1.6,reb:1.9,ret:.15,roll:.62,pit:.35,hb:3,brk:4.4,scr:0,vd:12,yaw:1,ang:.61,push:1.5,kick:0,up:1,
  gl:1.25,fst:.70,pk:.096,sg:.70,ov:.92,rg:13,yr:22,ff:.70,po:0,rec:.85,tg:.314,ts:.105,mx:.61,rot:5.4,dg:1.35,ls:1.6,gr:0,hs:0},
 {n:'Раллийная',t:'Тормозни в повороте, корма поедет',m:mAxl,ks:1.1,arb:.6,dmp:1.15,reb:1.7,ret:.15,roll:.65,pit:.6,hb:3.2,brk:2.6,scr:0,vd:12,yaw:1.1,ang:.87,push:2.4,kick:1.2,up:.8,
  gl:1.18,fst:.80,pk:.1745,rg:1.12,wt:.22,bal:.69,hr:.18,hy:2.4,rec:.6,po:.58,ys:60,y0:.03},
 {n:'Дрифтовая',t:'Дёрнул ручник, и едешь боком',m:mAng,ks:.95,arb:.45,dmp:.95,reb:1.6,ret:.15,roll:.70,pit:.5,hb:2,brk:2.6,scr:0,vd:12,yaw:1.2,ang:.87,push:3,kick:0,up:.6,
  gl:1.18,fst:.80,pk:.14,sg:.90,ov:.85,rg:8,yr:15,ff:.32,po:.9,rec:.9,tg:.524,ts:.175,mx:.873,rot:4.4,dg:1.15,ls:.3,gr:.4,hs:1.4},
 {n:'Тяжёлая',t:'Нос уже там, туша ещё едет',m:mMas,ks:.83,arb:.42,dmp:.95,reb:1.6,ret:.2,roll:.74,pit:1.1,hb:3,brk:1.4,scr:0,vd:12,yaw:.95,ang:.8,push:1.5,kick:.4,up:.7,
  gl:1.25,fst:.84,pk:.18,rg:5.5,ya:12,rl:.10,ff:.40,bz:.35,rec:.62,gr:0,tg:.384,ts:.14,mx:.785,rot:2.6,ls:.5}];
let PH=PHYS[1];
// под какую массу и пружину настроен амортизатор: у поднятой и тяжёлой сборки он жёстче заводского
let DMK=1;
const RAT=[3.67,2.1,1.36,1,.82];

// легендарная краска (neon.js): переливы текут от носа к корме, рёбра кузова горят ярче, под музыку бежит полоса. pm.r и bl — где на кузове краска
// ночью Кочку видно: свой мягкий свет только у её материалов, мир вокруг не светлеет. Сила и цвета в lamps.js: uNv — ночь, фары, стоп, салон; uNf — куда смотрит нос
// заполняющий от снега и неба, рисующий сверху из-за плеча камеры, горизонт в лаке, холодный контур. Тёмной краске достаётся больше, а что уже освещено, почти не меняется
const NIV_GL=`if(uNv.x>.002){vec3 V_=normalize((vec4(geometry.viewDir,0.)*viewMatrix).xyz),D_=material.diffuseColor,X_=vec3(viewMatrix[0].x,viewMatrix[1].x,viewMatrix[2].x);float v_=clamp(dot(wN_,V_),0.,1.),l_=dot(D_,vec3(.3,.5,.2)),w_=pow(clamp(dot(wN_,normalize(V_*.55+X_*.42+vec3(0.,.72,0.)))*.5+.5,0.,1.),2.);
 vec3 A_=mix(vec3(.130,.140,.165),vec3(.125,.150,.205),wN_.y*.5+.5)+vec3(.480,.480,.510)*w_+vec3(.20,.155,.09)*uNv.y*max(dot(wN_,uNf),0.)*(.75-.45*wN_.y)+vec3(.20,.012,.006)*uNv.z*max(-dot(wN_,uNf),0.)*(.6-.6*wN_.y);
 vec3 R_=reflect(-V_,wN_),E_=mix(vec3(.050,.060,.080),mix(vec3(.300,.345,.430),vec3(.020,.028,.050),smoothstep(.10,.55,R_.y)),smoothstep(-.30,.06,R_.y));float g_=1.-material.specularRoughness,f_=pow(1.-v_,4.);
 vec3 S_=E_*(material.specularColor*(.55+.9*g_)+(.045+.42*f_)*g_*g_),C_=vec3(.150,.185,.255)*pow(1.-v_,3.)*(.35+.65*g_)*(.20+.80*smoothstep(-.30,.55,wN_.y));
 float a_=1.;
#ifdef USE_AOMAP
 a_=mix(1.,ambientOcclusion,.75);
#endif
 float b_=dot(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse+reflectedLight.directSpecular+reflectedLight.indirectSpecular+totalEmissiveRadiance,vec3(.3,.5,.2));float k_=uNv.x*a_/(1.+9.*b_);
 reflectedLight.indirectDiffuse+=D_*A_*(2.5/(1.+l_*12.))*k_;reflectedLight.indirectSpecular+=(S_/(1.+4.*S_)+C_)*(1.-uNv.w)*k_;}`;
const nivL=s=>{s.uniforms.uNv=car.fin.uNv;s.uniforms.uNf=car.fin.uNf;s.fragmentShader='uniform vec4 uNv;uniform vec3 uNf;\n'+s.fragmentShader.replace('#include <aomap_fragment>','#include <aomap_fragment>\n'+NIV_GL)};
// двойник чужого материала для вещей на Кочке: тот же вид плюс её свет, сам предмет на обочине прежний
const nivM=q=>{const m=q.clone(),k=q.customProgramCacheKey()+'|nv';m.onBeforeCompile=(s,r)=>{q.onBeforeCompile(s,r);nivL(s)};m.customProgramCacheKey=()=>k;MATS.push(m);
  // вещь может лечь на крышу посреди езды: шейдер собираем первым же кадром, точкой внутри кузова, потом точка гаснет
  const z=new THREE.Float32BufferAttribute(new Float32Array(9),3),w=new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position',z).setAttribute('color',z),m);w.frustumCulled=false;w.onAfterRender=()=>{w.visible=false};car.g.add(w);return m};
const NEON_GL=`{float r_=uRg*smoothstep(-.25,.25,uRv-(1.9-vL.z))*max(max(pm.r,bl),.85*smoothstep(.012,.06,dot(tx.rgb,vec3(.33))));if(r_>.002){vec3 n_=normalize(vN);float d_=length(vViewPosition);
 float e_=clamp(length(fwidth(n_))/max(length(fwidth(vL)),1e-4)*.035,0.,1.)*(1.-smoothstep(9.,22.,d_)),f_=pow(1.-clamp(abs(dot(normalize(vViewPosition),normal)),0.,1.),2.2);
 float h_=vL.z*.17+vL.y*.22+abs(vL.x)*.10-uRt*.16+.10*sin(vL.z*2.3+vL.y*3.1-uRt*.9),b_=exp(-14.*pow(fract((vL.z+2.)/4.2+uRt*.42)-.5,2.)*4.),w_=exp(-16.*pow(uRv-(1.9-vL.z),2.));
 vec3 c_=rgbN(h_);totalEmissiveRadiance+=c_*r_*(1.-.15*dm)*((.30+.16*uRb)+1.15*e_+.95*f_+.42*b_)+vec3(1.4)*w_*r_;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.10+c_*.05,r_*.9);roughnessFactor=mix(roughnessFactor,.16,r_*(1.-dm));}}`;
// кузов, салон и колёса: своя модель (scan/vani.js); багажник, лебёдка и номера свои
// срез выхлопной трубы новой Кочки в осях машины: отсюда идут дым, цедра и нитро. У прежней машины точки прежние, их передаёт тот, кто дымит
const EXH=VANI?{x:-.5,y:-.17,z:-1.99}:null,exhAt=(o,x,y,z)=>{(EXH?o.set(EXH.x,EXH.y,EXH.z):o.set(x,y,z)).applyQuaternion(car.q).add(car.pos);if(EXH){/* кузов подняли лифтом или пит-стопом, а физика о том не знает: берём сдвиг прошлого кадра */const g=car.g.position,u=U.car.value;o.x+=clamp(g.x-u.x,-1,1);o.y+=clamp(g.y-U.carY.value,-1,1);o.z+=clamp(g.z-u.y,-1,1)}return o};
// струя из среза: v назад по трубе, w разброс, k доля хода машины. Возвращает скорость для emit
const _ev=new V3(),exhV=(v,w,k)=>_ev.set((RND()-.5)*w,(RND()-.5)*w,-v).applyQuaternion(car.q).addScaledVector(car.v,k);
// заводской загнутый хвост трубы снимаем с сетки: он один связный кусок, ищем по его концу
function noTail(g){const p=g.attributes.position.array,I=g.index.array,n=p.length/3,P=Array.from({length:n},(_,i)=>i),f=i=>{while(P[i]!==i)i=P[i]=P[P[i]];return i},H=new Map();let e=0,m=9;for(let i=0;i<n;i++){const x=p[i*3],y=p[i*3+1],z=p[i*3+2],k=Math.round(x*2e3)+'|'+Math.round(y*2e3)+'|'+Math.round(z*2e3),d=Math.hypot(x+.44,y+.112,z+1.775);if(H.has(k))P[f(i)]=f(H.get(k));else H.set(k,i);if(d<m){m=d;e=i}}for(let i=0;i<I.length;i+=3){P[f(I[i])]=f(I[i+1]);P[f(I[i+1])]=f(I[i+2])}const t=f(e),J=I.filter(i=>f(i)!==t);if(m<.03&&I.length-J.length<1500)g.setIndex(new THREE.BufferAttribute(J,1));return g}
function buildCar(scene){
  const yt=1.045,B={},CG={};let cg=null;const add=(m,g)=>{const D=cg?(CG[cg]=CG[cg]||{}):B;(D[m]=D[m]||[]).push(g);return g};
  const box=(m,w,h,d,x,y,z,rx=0,ry=0,rz=0)=>add(m,new THREE.BoxGeometry(w,h,d).rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z));
  const cylz=(m,r,h,x,y,z,r2=r)=>add(m,new THREE.CylinderGeometry(r,r2,h,22).rotateX(Math.PI/2).translate(x,y,z));
  const bar=(x0,y0,z0,x1,y1,z1,r=.011)=>{const a=new V3(x0,y0,z0),b=new V3(x1,y1,z1),d=b.clone().sub(a),g=new THREE.CylinderGeometry(r,r,d.length(),8);g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),d.normalize())));const m=a.add(b).multiplyScalar(.5);add('black',g.translate(m.x,m.y,m.z))};
  // багажник из труб
  const z0=-1.42,z1=.02,X=.56,y0=yt+.11,y1=yt+.22;
  for(const y of[y0,y1]){bar(-X,y,z0,X,y,z0);bar(-X,y,z1,X,y,z1);for(const x of[-X,X])bar(x,y,z0,x,y,z1)}
  for(let i=1;i<8;i++){const z=lerp(z0,z1,i/8);bar(-X,y0,z,X,y0,z,.008)}for(const x of[-.2,.2])bar(x,y0,z0,x,y0,z1,.008);
  for(const x of[-X,X])for(const z of[z0,-.94,-.46,z1]){bar(x,y0,z,x,y1,z);if(z!==z1&&z!==z0)bar(x,y0,z,x*1.03,yt-.03,z,.012)}for(const x of[-X,X])for(const z of[z0+.12,z1-.12])bar(x,y0,z,x*1.03,yt-.03,z,.012);
  // канистра
  cg='can';
  {const r=new THREE.Shape(),w=.17,h=.2,c=.045;r.moveTo(-w+c,-h);r.lineTo(w-c,-h);r.quadraticCurveTo(w,-h,w,-h+c);r.lineTo(w,h-c*2);r.lineTo(w-c*2,h);r.lineTo(-w+c,h);r.quadraticCurveTo(-w,h,-w,h-c);r.lineTo(-w,-h+c);r.quadraticCurveTo(-w,-h,-w+c,-h);
   add('can',new THREE.ExtrudeGeometry(r,{depth:.11,bevelEnabled:true,bevelSize:.012,bevelThickness:.016,bevelSegments:3,curveSegments:5}).translate(-.36,y0+.225,-.24));for(const a of[.86,-.86])for(const z of[-.262,-.108])box('can',.4,.022,.012,-.36,y0+.21,z,0,0,a);
   for(const x of[-.43,-.36,-.29])box('can',.014,.05,.09,x,y0+.455,-.185);box('can',.16,.014,.09,-.36,y0+.482,-.185);add('can',new THREE.CylinderGeometry(.03,.03,.05,12).translate(-.225,y0+.44,-.185))}
  // ящик с яблоками: рейки
  cg='crate';
  for(const y of[.045,.125,.205]){for(const z of[-1.33,-.93])box('crate',.52,.066,.014,-.28,y0+y,z);for(const x of[-.54,-.02])box('crate',.014,.066,.4,x,y0+y,-1.13)}for(let i=0;i<5;i++)box('crate',.098,.012,.41,-.49+i*.105,y0+.246,-1.13);for(const x of[-.525,-.035])for(const z of[-1.315,-.945])box('crate',.026,.24,.026,x,y0+.12,z);
  for(let i=0;i<26;i++){const a=i%6,b=(i/6)|0;add('apple',new THREE.SphereGeometry(.043,9,7).translate(-.49+a*.083+rnd()*.02,y0+.07+(b>3?.08:0)+rnd()*.10,-1.29+(b%4)*.098+rnd()*.02))}
  // чемодан с ремнями
  cg='case';{const r=new THREE.Shape(),w=.26,h=.17,c=.04;r.moveTo(-w+c,-h);r.lineTo(w-c,-h);r.quadraticCurveTo(w,-h,w,-h+c);r.lineTo(w,h-c);r.quadraticCurveTo(w,h,w-c,h);r.lineTo(-w+c,h);r.quadraticCurveTo(-w,h,-w,h-c);r.lineTo(-w,-h+c);r.quadraticCurveTo(-w,-h,-w+c,-h);
   add('case',new THREE.ExtrudeGeometry(r,{depth:.13,bevelEnabled:true,bevelSize:.012,bevelThickness:.02,bevelSegments:3,curveSegments:5}).rotateX(-Math.PI/2).translate(.24,y0+.03,-.22));for(const x of[.10,.38])box('black',.035,.012,.37,x,y0+.186,-.22);box('chrome',.05,.03,.02,.10,y0+.11,-.03);box('chrome',.05,.03,.02,.38,y0+.11,-.03);box('black',.14,.022,.03,.24,y0+.11,-.022)}
  cg=null;
  // фары на багажнике, лебёдка; штатные фары и огни в lamps.js
  cg='roof';/* отдельной группой car.roof: до люстры их нет, см. lamps.js */for(const x of[-.39,-.13,.13,.39]){cylz('black',.07,.065,x,y1+.075,z1+.03,.045);cylz('chrome',.073,.012,x,y1+.075,z1+.064);cylz('lamp',.062,.01,x,y1+.075,z1+.068);bar(x,y1,z1,x,y1+.03,z1+.02,.008)}cg=null;
  const wy=VANI?-.115:-.075,wz=VANI?1.68:1.735;add('chrome',new THREE.CylinderGeometry(.035,.035,.2,16).rotateZ(Math.PI/2).translate(0,wy,wz));for(const x of[-.13,.13])box('black',.07,.1,.1,x,wy,wz);box('chrome',.05,.03,.05,0,wy-.015,wz+.055);

  // выхлоп: от банки над мостом к правому углу, дальше сорок сантиметров прямо, на конце насадка с толстой кромкой и чёрным нутром
  if(EXH){const{x,y,z}=EXH,C=(r,h,q)=>new THREE.CylinderGeometry(r,q||r,h,18,1,true).rotateX(Math.PI/2),V=(...a)=>new V3(...a);add('black',new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-.24,-.192,-.6),V(-.265,-.14,-.8),V(-.285,-.066,-1.04),V(-.33,-.08,-1.32),V(-.455,-.15,-1.55),V(x,y,-1.68),V(x,y,z+.2)]),30,.026,10));
   add('chrome',C(.042,.26).translate(x,y,z+.13));add('chrome',C(.042,.02,.027).translate(x,y,z+.27));add('chrome',new THREE.RingGeometry(.033,.042,18).rotateY(Math.PI).translate(x,y,z));{const q=C(.033,.1).scale(-1,1,1);q.computeVertexNormals();add('black',q.translate(x,y,z+.05))}add('black',new THREE.CircleGeometry(.034,18).rotateY(Math.PI).translate(x,y,z+.07));box('black',.012,.11,.03,x,y+.08,z+.3)}
  const T=(k,o={})=>std({snow:/int|shell/.test(k)?0:k==='body'?'(.72-.60*uRg)'+(VANI?'*(1.-smoothstep(.735,.765,abs(vL.x)))*(1.-smoothstep(.565,.60,abs(vL.x))*smoothstep(-1.45,-1.37,vL.z)*(1.-smoothstep(.08,.16,vL.z))*step(.88,vL.y))'+(window.VID?'*(1.-uVq)':''):'')+(window.NAKL?NAKL.SNOW:''):VANI&&k==='acc'?'.5*step(1.45,abs(vL.z))':VANI&&k==='chas'?0:.5,map:TX['niva_'+k+'_d'],normalMap:TX['niva_'+k+'_n'],normalScale:new THREE.Vector2(1,-1),roughnessMap:TX['niva_'+k+'_o'],metalnessMap:TX['niva_'+k+'_o'],aoMap:TX['niva_'+k+'_o'],roughness:1,metalness:1,side:THREE.DoubleSide,...o});
  const wood=canvasTex(128,128,(c,w,h)=>{c.fillStyle='#8f7048';c.fillRect(0,0,w,h);for(let i=0;i<90;i++){c.fillStyle=`rgba(${i%3?60:190},${i%3?40:150},${i%3?20:100},${.05+rnd()*.14})`;c.fillRect(0,rnd()*h,w,1+rnd()*3)}});
  const M={paint:T('body',{color:PAINTS[0][1]}),acc:T('acc'),red:T('acc',{emissive:0xff0a02,emissiveIntensity:.5}),chas:T('chas'),wheel:T('chas',VANI?{snow:'.5*(1.-smoothstep(.215,.225,length(vL.yz)))'}:{}),int:T('int'),shell:T('shell',VANI?{normalScale:new THREE.Vector2(.45,-.45),side:THREE.FrontSide}:{}),
    glass:std({map:TX.niva_glass_d,normalMap:TX.niva_glass_n,normalScale:new THREE.Vector2(1,-1),roughness:.07,metalness:0,transparent:true,depthWrite:false,side:THREE.DoubleSide}),mir:std({snow:0,...(VANI?{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-8}:{}),color:0xd8dcdc,roughness:.06,metalness:1}),
    black:std({color:0x15171a,roughness:.5,metalness:.3}),chrome:std({color:0xb9bdbd,roughness:.25,metalness:.9}),can:std({color:0x3f4a2c,roughness:.45}),crate:std({map:wood,roughness:.8}),apple:std({color:0xb3261a,roughness:.35}),case:std({color:0x6b3a22,roughness:.5}),lamp:new THREE.MeshStandardMaterial({color:0x999988,emissive:0xfff0cf,emissiveIntensity:1.3,roughness:.2})};
  const uM={value:TX.niva_body_m};car.fin={uDc:{value:null},uFin:{value:new THREE.Vector2()},uTn:{value:0},uDr:{value:0},uWn:{value:new THREE.Vector2()},uCb:{value:new THREE.Color(0,0,0)},uRg:{value:0},uRt:{value:0},uRb:{value:0},uRv:{value:9},uNv:{value:new THREE.Vector4()},uNf:{value:new V3(0,0,1)},...(window.NAKL?NAKL.fin():{})};
  // грязь поверх всего; краска красится по маске, стоп-сигналы светятся только красным стеклом
  const dirty=(m,amt,kind)=>{m.onBeforeCompile=s=>{s.uniforms.uD=U.dirt;s.uniforms.uM=uM;Object.assign(s.uniforms,car.fin);const wt=kind==='glass'||kind==='paint';if(wt){s.uniforms.uWip=U.wip;s.uniforms.uPre=U.pre;s.uniforms.uT=U.t;s.uniforms.uCab=U.inCab}s.vertexShader='varying vec3 vL,vN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvL=position;vN=normal;');
    let f=s.fragmentShader;
    // наклейки лежат в uDc тремя рядами: правый борт, левый борт, вид сверху
    f=f.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directSpecular=min(reflectedLight.directSpecular,vec3(.7));');if(kind==='paint')f=f.replace('#include <map_fragment>','vec4 tx=mapTexelToLinear(texture2D(map,vUv));vec2 pm=texture2D(uM,vUv).rg;float pl=pm.g*255./128.;'+(window.NAKL?NAKL.MAP:'vec3 aN=abs(normalize(vN));vec2 du=vec2((vL.z+1.95)/3.75,0.);float dk=0.;if(aN.y>.62&&vL.y>.2){du.y=clamp((vL.x+.85)/1.7,.004,.996)/3.;dk=1.;}else if(aN.x>.45){float hy=clamp((vL.y+.32)/.94,.004,.996)/3.;if(vL.x<0.)du.y=.66667+hy;else{du.x=1.-du.x;du.y=.33333+hy;}dk=1.;}vec4 dc=texture2D(uDc,du);dc.rgb*=dc.rgb;')+'float bl=smoothstep(.004,.03,tx.b-tx.r)*(1.-pm.r),bx=uDr*step(.45,aN.x)*smoothstep(-.52,-.48,vL.z)*(1.-smoothstep(.66,.70,vL.z))*smoothstep(-.24,-.18,vL.y)*(1.-smoothstep(.30,.33,vL.y)),lm=clamp(sqrt(dot(tx.rgb,vec3(.33)))*1.9,.35+.4*bx,1.);bl=max(bl,bx*(1.-pm.r)*.94);'+(VANI?'bl=texture2D(uM,vUv).b;lm=pow(pl,2.2);':'')+'dc.a*=dk;diffuseColor.rgb=mix(tx.rgb,mix(diffuse,dc.rgb,dc.a)*pow(pl,2.2),pm.r);diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuse,dc.rgb,dc.a)*lm,bl*max(uDr,dc.a));'+(window.NAKL?NAKL.TEN:'')+(VANI?'pm.r=max(pm.r,bl*uDr);':''));
    if(kind==='paint')f=f.replace('#include <emissivemap_fragment>',NEON_GL+'\n#include <emissivemap_fragment>');
    if(kind==='red')f=f.replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=rd;');
    if(kind==='glass')f=f.replace('#include <dithering_fragment>','#include <dithering_fragment>\nfloat fr=pow(clamp(1.-abs(dot(normalize(vViewPosition),normal)),0.,1.),3.);gl_FragColor.a=clamp(.16+.62*fr+dm*.8+dr.z*.10+dot(reflectedLight.directSpecular+reflectedLight.indirectSpecular,vec3(.6)),0.,.96);if(!ws){float tn=uTn*(1.-.45*uCab);gl_FragColor.a=max(gl_FragColor.a,tn);gl_FragColor.rgb*=1.-.8*tn;}');
    if(kind==='glass')f=f.replace('void main() {','uniform vec2 uWn;\nvoid main() {\n if(abs(vL.x)>'+(VANI?'.58':'.66')+'&&abs(vL.z+.03)<.45&&vL.y>.655-.40*(vL.x<0.?uWn.x:uWn.y))discard; // дверные стёкла опускаются: x у пассажира, y у водителя\n');
    if(wt)f=f.replace('#include <normal_fragment_maps>',kind==='glass'?`#include <normal_fragment_maps>
      vec3 dr=vec3(0.);if(uCab<.5){vec3 q=vL-GC;float vd=length(vViewPosition),fd=1.-smoothstep(3.5,7.,vd);vec2 p;vec3 X=vec3(1.,0.,0.),Yy=vec3(0.,1.,0.);if(ws){p=vec2(vL.x,dot(q,GU));Yy=GU;}else if(abs(vL.x)>${VANI?'.58':'.66'}&&vL.z<1.){p=vL.zy;X=vec3(0.,0.,1.);}else p=vL.xy;
       if(fd>0.){dr=wetGlass(p,ws?wAge(p):99.,uT)*fd;vec3 e=nM*(X*dr.x+Yy*dr.y);normal=normalize(normal+e*.75);}}`:`#include <normal_fragment_maps>
      float bd=0.;{float vd=length(vViewPosition),fd=1.-smoothstep(3.,6.5,vd);if(fd>0.){vec3 n=normalize(vN),a=abs(n);vec2 p;vec3 X=vec3(1.,0.,0.),Yy=vec3(0.,1.,0.);bool up=a.y>.6;if(up){p=vL.xz;Yy=vec3(0.,0.,1.);}else if(a.x>a.z){p=vL.zy;X=vec3(0.,0.,1.);}else p=vL.xy;
       vec3 w=bead(p,up?46.:60.,up?2.:4.,up?.62:.42,9.,uT*.6)+bead(p,105.,8.,.5,9.,uT*.5)*.7;if(!up){vec3 r=trail(p,.055,5.,.40,9.,uT*.8);w=mix(w,r,step(.01,r.z));}w*=fd*(1.-.75*dm);bd=w.z;normal=normalize(normal+nM*(X*w.x+Yy*w.y)*.55);}}`)
     .replace('#include <lights_physical_fragment>',kind==='glass'?'roughnessFactor=mix(roughnessFactor,.04,dr.z);\n#include <lights_physical_fragment>':'roughnessFactor=mix(roughnessFactor,.06,bd);diffuseColor.rgb*=1.-.22*bd;\n#include <lights_physical_fragment>');
    s.fragmentShader=(kind==='paint'?'uniform float uRg,uRt,uRb,uRv;\nvec3 rgbN(float h){vec3 c=.5+.5*cos(6.28318*(h+vec3(0.,.333,.667)));c*=c;return c/(.35+.65*dot(c,vec3(.45,.85,.35)));}\n':'')+'varying vec3 vL,vN;uniform float uD,uTn,uDr;uniform vec2 uFin;uniform sampler2D uM,uDc;\n'+GL+(kind==='paint'&&window.NAKL?NAKL.PARS:'')+(wt?'uniform float uT,uCab;uniform highp mat3 normalMatrix;\n#define nM normalMatrix\n'+WET:'')+f.replace('#include <color_fragment>',`#include <color_fragment>
     ${kind==='red'?'float rd=smoothstep(.12,.35,diffuseColor.r-max(diffuseColor.g,diffuseColor.b)*1.6);':''}
     float dn=fb(vL.zy*5.+vL.x*3.)*.6+fb(vL.zy*19.+vL.x*7.)*.4;float dh=${kind==='w'?'.8':'1.-smoothstep(-.25,.95,vL.y)'};
     ${wt?'float rs=vn(vec2((abs(vN.x)>abs(vN.z)?vL.z:vL.x)*34.,vL.y*1.6+3.));dn+=(rs-.5)*.34*(1.-smoothstep(.5,.8,abs(vN.y)));':''}
     ${kind==='w'?'diffuseColor.rgb=mix(diffuseColor.rgb,min(diffuseColor.rgb,vec3('+(VANI?'.055':'.028')+')),smoothstep(.235,.25,length(vL.yz)));':''}
     float dm=smoothstep(.62,.80,dn*.75+dh*.5+uD*.5-.2)*${amt};${kind==='glass'?'bool ws=vL.z>.12&&vL.z<.7&&abs(dot(vL-GC,GN))<.07;if(ws&&fan(vec2(vL.x,dot(vL-GC,GU))))dm*=.12;':''}diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.115,.074,.040)*(.7+.6*dn),dm);`)
     .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.62,dm);').replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>\nmetalnessFactor*=1.-dm;${kind==='paint'?'roughnessFactor=mix(roughnessFactor,roughnessFactor*.72,pm.r*(1.-dm));metalnessFactor*=1.-.85*pm.r;roughnessFactor=mix(roughnessFactor,.80,uFin.x*pm.r*(1.-dm));roughnessFactor=mix(roughnessFactor,.27,uFin.y*pm.r*(1.-dm));metalnessFactor=mix(metalnessFactor,.62,uFin.y*pm.r*(1.-dm));'+(window.NAKL?NAKL.PLE:''):''}`);nivL(s);window.VID&&VID.fx(s,kind,m);window.NAKL&&NAKL.fx(s,kind)};m.customProgramCacheKey=()=>'n'+kind+amt+(window.VID?VID.key(kind,m):'')+(window.NAKL?'|n':'')};
  dirty(M.paint,'.96','paint');dirty(M.red,'.6','red');dirty(M.glass,'.5','glass');dirty(M.wheel,'.92','w');for(const k of['acc','chas','black','chrome','can','crate','case'])dirty(M[k],'.9','x');for(const k of['mir','apple'])M[k].onBeforeCompile=nivL;
  // в салон не светят задние фонари; сам он чуть светлее, иначе в пасмурный день не видно ничего
  const cabin=m=>{m.onBeforeCompile=s=>{s.uniforms.uCb=car.fin.uCb;s.fragmentShader='uniform vec3 uCb;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=uCb*(.30+diffuseColor.rgb*3.);').replace('#include <lights_fragment_begin>',THREE.ShaderChunk.lights_fragment_begin.replace('( NUM_POINT_LIGHTS > 0 )','( 0 > 1 )').replace('( NUM_SPOT_LIGHTS > 0 )','( 0 > 1 )')).replace('#include <aomap_fragment>','#include <aomap_fragment>\nreflectedLight.indirectDiffuse*=2.6;'+(VANI?'{float cl=max(reflectedLight.directDiffuse.r+reflectedLight.indirectDiffuse.r,reflectedLight.directDiffuse.g+reflectedLight.indirectDiffuse.g);cl=cl>.34?(.34+(cl-.34)*.16)/cl:1.;reflectedLight.directDiffuse*=cl;reflectedLight.indirectDiffuse*=cl;reflectedLight.directSpecular*=.4;}':''));window.VID&&VID.cab(s)};m.customProgramCacheKey=()=>'cab';m.aoMapIntensity=.7};M.int.emissive=new THREE.Color(.030,.040,.022);M.int.emissiveIntensity=0;M.int.emissiveMap=TX.niva_int_d;cabin(M.int);cabin(M.shell);
  const g=new THREE.Group(),mesh=(geo,m,sh=true)=>{const o=new THREE.Mesh(geo,m);o.castShadow=sh;o.receiveShadow=true;return o};
  for(const k in B)g.add(mesh(merge(B[k]),M[k]));car.roof=new THREE.Group();for(const k in CG.roof)car.roof.add(mesh(merge(CG.roof[k]),M[k]));g.add(car.roof);
  // то, что умеет отваливаться: ось предмета в его середине
  car.cargo=[];const loose=(name,title,geos)=>{const o=new THREE.Group(),bb=new THREE.Box3();for(const[q]of geos){q.computeBoundingBox();bb.union(q.boundingBox)}const m=bb.getCenter(new V3());for(const[q,mt]of geos)o.add(mesh(q.translate(-m.x,-m.y,-m.z),mt));o.position.copy(m);o.userData={name,title,home:m.clone(),hq:o.quaternion.clone()};g.add(o);car.cargo.push(o);return o};
  for(const[k,t]of[['crate','ящик с яблоками'],['can','канистра'],['case','чемодан']])loose(k,t,Object.keys(CG[k]).map(m=>[merge(CG[k][m]),M[m]]));
  car.dent=[];for(const[k,m]of[['body','paint'],['acc','acc'],['tail','red'],['chas','chas'],['int','int'],['shell','shell'],['mir','mir']]){const q=mesh(EXH&&k==='chas'?noTail(nivaGeo(k)):nivaGeo(k),M[m],k==='body'||k==='chas'||k==='acc');g.add(q);if(k==='acc')car.accM=q;if(k==='body'||k==='acc'||k==='tail'||k==='mir')car.dent.push({g:q.geometry,p0:q.geometry.attributes.position.array.slice()})}
  const gl=mesh(nivaGeo('glass'),M.glass,false);gl.renderOrder=3;g.add(gl);
  car.sw=mesh(nivaGeo('steer'),M.int,false);car.sw.position.set(...SCAN.niva.piv.steer);g.add(car.sw);car.ax=mesh(nivaGeo('axle'),M.chas);g.add(car.ax);
  // дворники: ось подобрана так, чтобы щётка шла по изгибу стекла
  {const at=(x,b)=>{const d=.0303-.1319*x*x-.0221*b-.0262*b*b;return new V3(x,WGL.c[1]+b*WGL.u[1]+d*WGL.n[1],WGL.c[2]+b*WGL.u[2]+d*WGL.n[2])};
   car.wip=WGL.p.map(([x,b],i)=>{const m=mesh(nivaGeo('wip'+i),M.acc,false),P=at(x,b),e=a=>at(x+Math.cos(a)*.6,b+Math.sin(a)*.6).sub(P);m.position.set(...SCAN.niva.piv['wip'+i]);m.axis=new V3().crossVectors(e(WGL.a0-WGL.am),e(WGL.a0)).normalize();g.add(m);return m})}
  // номера
  const drawPlate=(c,w,h,num,reg)=>{c.fillStyle='#e6e6e0';c.fillRect(0,0,w,h);c.strokeStyle='#111';c.lineWidth=4;c.strokeRect(4,4,w-8,h-8);c.fillStyle='#111';c.font='800 46px "Sofia Sans Extra Condensed","Arial Narrow",sans-serif';c.textAlign='center';c.fillText(num,95,48,168);c.font='800 34px "Sofia Sans Extra Condensed","Arial Narrow",sans-serif';c.fillText(reg,218,40,56);c.fillRect(184,6,3,52)},pl=canvasTex(256,64,(c,w,h)=>drawPlate(c,w,h,'К 031 ОТ','50'));
  car.setPlate=(num,reg)=>{const i=pl.image;drawPlate(i.getContext('2d'),i.width,i.height,num,reg);pl.needsUpdate=true};
  const pm=std({map:pl,roughness:.5,emissive:0xffe2b8,emissiveMap:pl,emissiveIntensity:0});dirty(pm,'.7','x');M.plate=pm;const pg=new THREE.PlaneGeometry(.46,.105),p1=mesh(pg,pm,false);p1.position.set(...(VANI?[0,-.008,1.807]:[.40,-.02,1.705]));const p2=mesh(pg,pm,false);p2.position.set(0,VANI?.198:.194,VANI?-1.8135:-1.822);p2.rotation.set(VANI?0:-.087,Math.PI,0,'YXZ');g.add(p1,p2);
  // колёса и запаска
  const wl=nivaGeo('wheelL'),wr=nivaGeo('wheelR'),sp=mesh(wl,M.wheel),so=new THREE.Group();sp.rotation.z=Math.PI/2;sp.scale.set(1,.94,.94);so.add(sp);so.position.set(.2,y0+.11,-1.02);so.userData={name:'spare',title:'запаска',home:so.position.clone(),hq:so.quaternion.clone()};g.add(so);car.cargo.push(so);
  car.vis=car.wheels.map((w,i)=>{const h=new THREE.Group(),s=mesh(i%2?wr:wl,M.wheel);h.add(s);h.spin=h.stock=s;g.add(h);return h});
  // свет
  const L=new THREE.SpotLight(0xffe6bd,3.2,70,.62,.7,.9);L.position.set(0,.45,1.86);L.target.position.set(0,-1.2,14);g.add(L,L.target);L.shadow.mapSize.set(1024,1024);L.shadow.camera.near=.8;L.shadow.bias=-.0025;L.shadow.radius=3;
  const rl=new THREE.PointLight(0xff2010,.5,6,2);rl.position.set(0,.25,-2.4);g.add(rl);
  const bg=new THREE.ConeGeometry(1.9,8.5,20,1,true).translate(0,-4.25,0).rotateX(-Math.PI/2),bm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{k:{value:.1}},
    vertexShader:'varying float f;varying vec3 n,v;void main(){f=position.z/8.5;vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}',fragmentShader:'uniform float k;varying float f;varying vec3 n,v;void main(){float e=abs(dot(normalize(n),normalize(v)));gl_FragColor=vec4(vec3(1.,.86,.62)*1.8*k*pow(1.-f,1.7)*e*e,1.);}'});
  car.beams=[-.571,.571].map(x=>{const b=new THREE.Mesh(bg,bm);b.position.set(x,.183,1.68);b.rotation.x=.07;b.renderOrder=4;g.add(b);return b});
  Object.assign(car,{g,M,L,rl,bm,lights:true});scene.add(g);
}

// лес: плечо опрокидывания, добавка крена от поворота, насколько отпускаем выравнивание
const TIP={arm:.85,low:.2,roll:1.9,up:.8},_tp=new V3();
const _wx=new V3(),_f=new V3(),_t=new V3(),_a=new V3(),_b=new V3(),_c=new V3(),_n=new V3(),_r=new V3(),_vp=new V3(),_fw=new V3(),_sd=new V3(),_up=new V3(),_iq=new THREE.Quaternion(),_dq=new THREE.Quaternion();
const force=(F,r)=>{_f.add(F);_t.add(_a.crossVectors(r,F))};
const velAt=r=>_vp.crossVectors(car.w,r).add(car.v);
function normalAt(x,z,o,e=.28){const a=height(x-e,z)-height(x+e,z),b=height(x,z-e)-height(x,z+e);return o.set(a,2*e,b).normalize()}
// точки касания кузова: x,y,z
const HULL=[[.45,-.33,.55],[-.45,-.33,.55],[.45,-.33,-.5],[-.45,-.33,-.5],[0,-.34,1.12],[0,-.34,-1.08],[.7,-.08,1.72],[-.7,-.08,1.72],[.7,-.08,-1.9],[-.7,-.08,-1.9],[.8,.42,.7],[-.8,.42,.7],[.8,.42,-1.7],[-.8,.42,-1.7],[.62,1.12,.1],[-.62,1.12,.1],[.62,1.12,-1.5],[-.62,1.12,-1.5]];
const SWA=new V3(0,.5736,-.8192);
const INER=[1650,1750,620];

const SK_=()=>window.SNOW?SNOW.k:0;
function stepCar(dt){
  if(window.FLIP&&FLIP.hold(dt))return;
  const c=car,wd=window.FLIP?FLIP.w:0,slo=window.FLIP?FLIP.s:0;/* лес на скорости: машина валкая, см. flip.js */DMK=Math.sqrt(MASS/1200)*(DROOP<-.3?1.15:1);DMK=Math.sqrt(MASS/1200)*(DROOP<-.3?1.15:1);_f.set(0,-MASS*GRAV,0);_t.set(0,0,0);
  _fw.set(0,0,1).applyQuaternion(c.q);_up.set(0,1,0).applyQuaternion(c.q);
  const vf=c.speed=c.v.dot(_fw);
  // коробка
  const base_=3.9*(c.low?2.135:1.2)*.9;let ratio=(c.rev?3.53:RAT[c.gear-1])*base_;
  const rv=Math.max(Math.abs(vf),DRM.gv)/WR*9.55;
  const kd=window.FLIP&&c.thr>.8?FLIP.k*sst(.05,.12,_fw.y):0; // в лесу в гору на полном газу коробка держит первую: «с разгона» так с разгона
  if(c.shiftT>0)c.shiftT-=dt;else if(!c.rev){if(c.gear<(c.low?SK_()>.3?2:3:5)&&rv*RAT[c.gear-1]*base_>4100+1500*kd){c.gear++;c.shiftT=.32}else if(c.gear>1&&(rv*RAT[c.gear-2]*base_<(2700+2300*kd)||c.low&&c.gear>3&&rv*RAT[c.gear-2]*base_<5400)){c.gear--;c.shiftT=.2}}
  const dm=DRM.pre(dt),md=!(dm&&dm.w===1)&&modelOn();if(!md&&(dm||c.rev||!(c.thr>.3&&c.inp*c.dd>.2&&Math.abs(c.beta)>.15)))c.dd=c.dx=c.hs=c.lf=c.lq=0;/* встал, дал назад, выехал на площадь: старый занос забыт, иначе он вернётся сам на 4 м/с */let wa=0;for(const w of c.wheels)wa+=w.w/4;if(dm)wa=(c.wheels[2].w+c.wheels[3].w)/2;
  const target=Math.max(850+c.thr*900,Math.abs(wa)*ratio*9.55);c.rpm+=(target-c.rpm)*Math.min(1,dt*14);
  const n=c.rpm,tq=n>5700?0:(85+44*Math.sin(clamp((n-700)/5200,0,1)*2.6))*(1-sst(5000,5700,n))*TN.pow*1.2*(c.hp>0?lerp(.62,1,sst(0,30,c.hp)):0);
  let T=c.shiftT>0?0:tq*c.thr*ratio*(c.rev?-1:1)*(c.low?1-SK_()*sst(6.5,10,Math.abs(vf)):1);c.load=c.thr;
  const eb=c.thr<.05?.9*ratio:0; // торможение двигателем
  const I=1.3+.1*ratio*ratio/4;
  let a0=0;
  // без блокировки дифференциалы отдают тягу тому колесу, что буксует, остальным достаётся меньше
  let muA=0,onN=0;const gr=GRIP[c.grip],ga=lerp(gr.d,gr.s,WX.snow);let sl=0;for(const w of c.wheels)sl=Math.max(sl,w.slip||0);c.open=c.lock?1:lerp(1,.42+(window.FLIP?.24*FLIP.k*sst(2.5,5,Math.abs(c.speed)):0),sst(2.5,9,sl));
  const SN=window.SNOW,sk=SN?SN.k:0;// в глубоком снегу колесо и днище считает snow.js
  c.wheels.forEach((w,i)=>{
    const L=_r.set(w.x,DROOP,w.z).applyQuaternion(c.q),r=w.r||(w.r=new V3());r.copy(L);const px=c.pos.x+r.x,py=c.pos.y+r.y,pz=c.pos.z+r.z;
    const vq=velAt(r),dx_=_fw.x/(Math.hypot(_fw.x,_fw.z)||1),dz_=_fw.z/(Math.hypot(_fw.x,_fw.z)||1),sq=SN?SN.wheel(w,i,px,py,pz,dt,vq.x*dx_+vq.z*dz_,vq.x*dz_-vq.z*dx_):null;
    const g=sq?sq.g:Math.max(height(px,pz),height(px+_fw.x*.2,pz+_fw.z*.2)-.055,height(px-_fw.x*.2,pz-_fw.z*.2)-.055);
    let pen=(g+WR-py)/Math.max(.35,_up.y);w.on=pen>0;const cc=clamp(pen,0,.36);w.c+=(cc-w.c)*(cc>w.c?1:Math.min(1,dt*18));
    let Tw=T/4*((w.slip||0)>2.5?1:c.open),Cb=eb/4+(c.brk*1500)+(c.hand&&i>1?(c.thr>.4?0:1100):0);Tw=sk?lerp(LAUNCH.tw(w,i,dt,I,Tw),Tw*(c.low?1-.85*sst(.9,3.6,w.slip||0):1),sk):/* пониженная тянет внатяг, без пробуксовки */LAUNCH.tw(w,i,dt,I,Tw);if(dm)Tw=lerp(Tw,i>1?dm.tw(w):0,dm.w); // дрифт-режим: тянет только зад
   
    const u=px-cx(pz),a=Math.abs(u);w.off=offroad(u,pz);w.hole=a<EDGE?holeAt(pz,u):0;w.P.set(px,g,pz);
    if(!w.on||_up.y<.2){w.w=(w.w+dt/I*Tw)/(1+dt/I*Cb);w.slip=Math.abs(w.w*WR-vf)*.3;w.F=0;return}
    if(sq)_n.set(sq.nx,sq.ny,sq.nz);else normalAt(px,pz,_n);r.y-=WR-w.c*.5;
    const vp=velAt(r).clone();const vn=vp.dot(_n);
    // амортизатор: сжимается мягко, на отбое держит крепко; отбойник удар съедает, а не возвращает, как батут
    let N=KS*PH.ks*cc-(vn<0?2600*PH.dmp:3000*PH.reb)*DMK*vn;if(pen>.24)N+=(Math.min(pen,.5)-.24)*150000*(vn>0?PH.ret:1);N=clamp(N,0,32000);
    // стабилизатор
    const o=c.wheels[i^1];N=Math.max(0,N+(w.c-o.c)*ARB*PH.arb);
    const st=i<2?sq?SN.steer():c.steer*(1-.75*c.dr):0,cs=Math.cos(st),sn=Math.sin(st);
    const dir=_b.set(sn,0,cs).applyQuaternion(c.q);dir.addScaledVector(_n,-dir.dot(_n)).normalize();const sd=_c.crossVectors(_n,dir);
    const vx=vp.dot(dir),vy=vp.dot(sd),wd_=window.FLIP&&FLIP.k>0,mu0=lerp(lerp(lerp(TN.dry,TN.wet,WX.wet),TN.off,w.off),TN.snow*(1+.12*w.off),WX.snow)+ga;let mu=sq?lerp(mu0,sq.mu,sst(.03,.14,w.D)*sq.k):mu0;if(wd_&&!(w.D>.05))mu*=1-.25*TRL.ice(pz,u);/* голый лёд */muA+=mu;onN++;
    const C=9000;let wn=(w.w+dt/I*(Tw+C*WR*vx))/(1+dt/I*(C*WR*WR+Cb));
    let Fx=C*(wn*WR-vx),Fy=-9000/(1+Math.abs(vx)*.3)*vy*2.4;if(md)Fy=(c.brk>.05||c.hand&&i>1)&&Fx*vx<0?Fx*vy/Math.max(Math.abs(vx),2)*sst(.2,.55,Math.abs(c.beta)):0;/* заторможенное колесо трёт против хода, а не против носа */const mx=dm?lerp(mu*N*(1-.6*c.dr*(1-c.brk)),(i<2?dm.mf:dm.mr)*N,dm.w):mu*N*(1-.6*c.dr*(1-c.brk)),mg=Math.hypot(Fx,Fy);
    if(mg>mx){Fx*=mx/mg;Fy*=mx/mg;wn=(w.w+dt/I*(Tw-WR*Fx))/(1+dt/I*Cb)}
    w.w=wn;w.slip=Math.abs(wn*WR-vx);w.lat=Math.abs(vy);w.F=N;
    const th=Math.tanh(vx/.25);if(sq){Fx+=sq.Fx;Fy+=sq.Fy}else Fx-=(.016+w.off*.05*TX_.bog)*N*th+w.off*30*TX_.bog*vx;if(dm){Fx*=1-dm.w;Fy*=1-dm.w}/* на площади путь ведёт driftmode.js, колёса только крутятся */if(wd||slo)_t.add(_a.crossVectors(_tp.copy(_up).multiplyScalar(TIP.low*slo-TIP.arm*wd),_vp.copy(_c).multiplyScalar(Fy)));if(md)_t.addScaledVector(_up,-.7*Fx*_a.crossVectors(r,_b).dot(_up));/* в своих моделях вращает модель, а не перекос тормозов слева и справа */
    _b.multiplyScalar(Fx).addScaledVector(_c,Fy).addScaledVector(_n,N);force(_b,r)});
  // блокировка межосевого: оси вращаются вместе; межколёсные чуть притёрты
  const W=c.wheels,av=(W[0].w+W[1].w+W[2].w+W[3].w)/4;
  if(c.lock&&!dm){const f=(W[0].w+W[1].w)/2,b=(W[2].w+W[3].w)/2,k=.9,mid=(f+b)/2;W[0].w+=(mid-f)*k;W[1].w+=(mid-f)*k;W[2].w+=(mid-b)*k;W[3].w+=(mid-b)*k;for(const w of W)w.w+=(av-w.w)*Math.min(1,dt*7)}
  // кузов о грунт
  c.belly=0;c.hit=0;
  HULL.forEach((h,i)=>{const r=_r.set(...h).applyQuaternion(c.q);const x=c.pos.x+r.x,y=c.pos.y+r.y,z=c.pos.z+r.z,g=SN?SN.hard(x,z):height(x,z),p=g-y;if(p<=0)return;
    const v=velAt(r),vn=v.y,soft=55000;
    const N=clamp(soft*p-(3500*vn),0,30000),vh=Math.hypot(v.x,v.z)+.001,f=Math.min(N*.45,vh*4000);
    if(i<6){c.belly+=N;h.p=p}if(i>5&&vn<-1.2)c.hit=Math.max(c.hit,-vn);
    force(_b.set(-v.x/vh*f,N,-v.z/vh*f),r)});
  if(SN&&_up.y>.15)SN.body(dt);
  if(onN>1&&_up.y>.3){if(dm)dm.hold();if(!dm||dm.w<1)(md?model:arcade)(dt,muA/onN,onN/4*(1-.72*sk),sk,wd);if(dm){dm.back();dm.post(dt,onN/4)}}else if(!(c.dr=Math.max(0,c.dr-dt)))c.dd=0;if(_up.y>-.2)upright(dt,Math.max(.6,onN/4)*(1-.62*sk*(SN?SN.uk:1)*(1-.55*slo)),1-TIP.up*wd);
  if(!dm&&sk<.5)LAUNCH.wag(dt);bumps(dt);
  const vv=c.v.length();_f.addScaledVector(c.v,-.50*vv);
  // сглаженное ускорение: по нему трясёт камеру
  _wx.copy(_f);a0=Math.hypot(_wx.x*.6,_wx.y,_wx.z*.6)/MASS;c.acc+=(a0-c.acc)*Math.min(1,dt*40);
  c.v.addScaledVector(_f,dt/MASS);
  _iq.copy(c.q).conjugate();const wl=_a.copy(c.w).applyQuaternion(_iq),tl=_t.applyQuaternion(_iq);
  wl.x+=tl.x/INER[0]*dt;wl.y+=tl.y/INER[1]*dt;wl.z+=tl.z/INER[2]*dt;wl.multiplyScalar(1-.35*dt);c.w.copy(wl.applyQuaternion(c.q)).clampLength(0,8);
  c.pos.addScaledVector(c.v,dt);
  const an=c.w.length();if(an>1e-6){_dq.setFromAxisAngle(_b.copy(c.w).divideScalar(an),an*dt);c.q.premultiply(_dq).normalize()}
  for(const w of W)w.rot+=w.w*dt}

// k — среднее сцепление под колёсами, q — доля колёс на земле
function arcade(dt,k,q,sk=0,wd=0){const c=car,l=Math.hypot(_fw.x,_fw.z)||1,fx=_fw.x/l,fz=_fw.z/l,sx=fz,sz=-fx,f=c.v.x*fx+c.v.z*fz,s=c.v.x*sx+c.v.z*sz,v=Math.hypot(f,s),sg=f<-.3?-1:1;
  const be=c.beta=v>1.5&&f>-1?Math.atan2(-s,f):0,ab=Math.abs(be),own=c.inp===null,fast=own?0:sst(13,28,v),aL=k*GRAV*1.12*(1+.5*fast);// на скорости держит дорогу крепче, чем по учебнику: иначе руль ватный
  const dr=!own&&f>-1&&(c.hand&&(Math.abs(c.inp)>.1||ab>.15)&&(v>3||c.thr>.4)||c.dr>.35&&c.thr>.3&&ab>(v<7?.12:.22)&&(be*c.inp>-.05||PH.flip&&(c.fl=(c.fl||0)+dt)<1.3&&plaza(c.pos.z)>.5));if(be*c.inp>.02)c.fl=0;c.dr+=clamp((dr?1:0)-c.dr,-dt*2.4,dt*7);const d=c.dr;
  // угловая скорость: в зацепе по сцеплению, в заносе резвее, но не дальше 55 градусов от хода
  let r;if(own)r=f*Math.tan(c.steer)/2.2;else{const g=c.inp*sg*Math.min(v*.42,aL*1.05/Math.max(v,5)+.06+.04*fast),room=be*c.inp>0?clamp((PH.ang-ab)/.3,-.25,1):1,vr=v>2?aL*Math.sin(be)/v:0,h=c.inp*(v<3.5?2.1:1.75)*PH.yaw*room+vr*(1-Math.max(0,room));r=lerp(g,h,d)}
  c.w.y+=(r-c.w.y)*(1-Math.exp(-dt*lerp(9,7,d)*q));
  // боковое скольжение гасим в пределах сцепления, скорость при этом сохраняем: машина едет туда, куда смотрит
  let ds=clamp(-s*(1-Math.exp(-dt*lerp(7,1.3,d))),-aL*dt*lerp(1,.95,d)*q,aL*dt*lerp(1,.95,d)*q),nf=f;if(c.brk<.3){const e=v*v-(s+ds)**2;if(e>0&&f>1)nf=f+(Math.sqrt(e)-f)*.82}
  nf+=d*c.thr*q*dt*PH.push*(4.6+5*clamp((7.5-v)/3,0,1))*clamp((13-v)/5,0,1);
  // тормоза и ручник хватают сразу, занос съедает лишнюю скорость: на площадь влетел и остался на ней
  let kv=1;if(v>.6&&!own){const g=Math.min(1,k/.85),dec=((c.hand?PH.hb*(.85+.6*ab):0)+c.brk*(f>0?PH.brk:0))*g+d*Math.max(0,v-PH.vd)*PH.scr*(.4+ab);kv=Math.max(0,1-dec*q*dt/v)}
  c.v.x+=sx*ds+fx*(nf-f);c.v.z+=sz*ds+fz*(nf-f);c.v.x*=kv;c.v.z*=kv;
  // вес машины: сцепление держит снизу, кузов уходит наружу поворота и клюёт носом
  {c.al=(c.al||0)+(clamp(ds/Math.max(dt,1e-3),-9,9)-(c.al||0))*Math.min(1,dt*6);c.af=(c.af||0)+(clamp((c.v.x*fx+c.v.z*fz-(c.f0||0))/Math.max(dt,1e-3),-12,12)-(c.af||0))*Math.min(1,dt*5);c.f0=c.v.x*fx+c.v.z*fz;const al=clamp(ds/Math.max(dt,1e-3),-9,9),af=clamp((nf*kv-f)/Math.max(dt,1e-3),-9,9);const rl=lerp(PH.roll,Math.max(PH.roll,.85)*TIP.roll,wd);c.w.x+=(-fx*al*rl+sx*-af*PH.pit)*dt*1.5*q;c.w.z+=(-fz*al*rl+sz*-af*PH.pit)*dt*1.5*q}
  // рывок ручника: корма срывается в сторону руля, нос приседает
  if(c.hand&&!c.hk&&v>4&&Math.abs(c.inp||0)>.1){c.w.y+=c.inp*.55*PH.kick;c.w.x+=sx*.25*PH.kick;c.w.z+=sz*.25*PH.kick}c.hk=c.hand;
}
// --- новые модели (пресеты с полем m). Числа и формулы взяты из открытого кода и пересчитаны под нашу машину, см. ПРЕСЕТЫ.md:
// угол заноса как цель, вход и выход, кривая шины с обрывом: ascii-racer, (c) 2026 Eiwe Lingefors, лицензия MIT
// шина на укатанном снегу (Magic Formula, пик 10°), сила от веса, тормоза 69/31: winter-driving, (c) 2026 Thomas Tartière, MIT
// две оси, перенос веса, ручник снимает сцепление с зада: carphysics2d, Mike Linkovich по работе Marco Monster, MIT
// скользкая резина после ручника: ArcadeCarPhysics, (c) 2018 Sergey Makeev, MIT; контрруль и защита от разворота: Godot Easy Vehicle Physics, (c) 2024 David Shoemaker, MIT
// кривая Тяжёлой 2x/(1+x²) с пиком 0.18 рад и сгребание снега: числа из статьи блога Mars Rally Championship, код свой. Тексты лицензий в ЛИЦЕНЗИИ.txt
// M_: общая кухня на один шаг. f, s: ход вперёд и вбок (влево +), be: нос левее хода, aL: предел сцепления; модель пишет ds, dl: добавка вбок и вдоль, px: добавка поперёк хода
const M_={dt:0,q:0,f:0,s:0,v:0,be:0,ab:0,aL:0,g:0,ds:0,dl:0,px:0,ls:0};
const modelOn=()=>{const c=car;if(!PH.m||c.inp===null||c.speed<1)return false;return c.v.x*c.v.x+c.v.z*c.v.z>16};
const toE=(a,b,k,dt)=>(b-a)*(1-Math.exp(-dt*k)),cut=(x,sg)=>x<=1?x:lerp(1,sg,clamp((x-1)/1.5,0,1)),MFB=Math.tan(Math.PI/2.6),mf=x=>Math.sin(1.3*Math.atan(MFB*x));
function model(dt,k,q){const c=car,m=M_,l=Math.hypot(_fw.x,_fw.z)||1,fx=_fw.x/l,fz=_fw.z/l,sx=fz,sz=-fx,f=c.v.x*fx+c.v.z*fz,s=c.v.x*sx+c.v.z*sz,v=Math.hypot(f,s)||1;
  m.dt=dt;m.q=q;m.f=f;m.s=s;m.v=v;m.be=c.beta=Math.atan2(-s,f);m.ab=Math.abs(m.be);m.aL=k*GRAV*PH.gl*(1+PH.fst*sst(13,28,v));m.k=k;m.g=c.inp||0;m.ds=m.dl=m.px=m.ls=0;PH.m(m);
  // боковая сила ход не съедает: возвращаем долю rec, на тормозах честно
  let nf=f+m.dl;if(c.brk<.3&&f>1){const e=v*v-(s+m.ds)**2;if(e>0)nf+=(Math.sqrt(e)-f)*PH.rec}
  const w=Math.min(1,k/.85),dec=((c.hand?PH.hb:0)+c.brk*PH.brk)*w+m.ls,kv=Math.max(0,1-dec*q*dt/v),ps=m.px/v;// px крутит вектор скорости, длину не меняет
  let ns=(s+m.ds)*kv,nn=nf*kv;{const a=nn,b=ns;nn=a-b*ps;ns=b+a*ps;const n=Math.hypot(a,b)/(Math.hypot(nn,ns)||1);nn*=n;ns*=n}
  c.v.x+=sx*(ns-s)+fx*(nn-f);c.v.z+=sz*(ns-s)+fz*(nn-f);
  // кузов: крен от боковой силы, клевок от разгона и тормозов
  const al=clamp((ns-s)/dt,-11,11),af=clamp((nn-f)/dt,-9,9);c.al=(c.al||0)+(al-(c.al||0))*Math.min(1,dt*6);c.af=(c.af||0)+(clamp((f-(c.f0||0))/dt,-12,12)-(c.af||0))*Math.min(1,dt*5);c.f0=f;
  c.w.x+=(fx*al*PH.roll+sx*-af*PH.pit)*dt*1.5*q;c.w.z+=(fz*al*PH.roll+sz*-af*PH.pit)*dt*1.5*q;
  if(c.hand&&!c.hk&&Math.abs(m.g)>.1&&PH.kick)c.w.y+=m.g*.55*PH.kick;c.hk=c.hand;c.fl=0}
// занос с целью (Цепкая, Дрифтовая, Тяжёлая): ручник+руль дают сторону dd, машина тянется к углу tg+ts·руль; держат его ручник или газ с рулём внутрь; c.dr: вес заноса
const slide=m=>{const c=car,dt=m.dt;if(!c.hand)c.hu=0;
  if(!c.dd){if(c.hand&&!c.hu&&Math.abs(m.g)>=.35&&m.v>5.1){c.dd=Math.sign(m.g);c.hu=1;c.dg=0}}
  else{const i=m.g*c.dd;if(c.hand||c.thr>.3&&i>.2)c.dg=0;else c.dg=(c.dg||0)+dt;
    if(PH.gr&&c.thr>.3&&i<-.35){c.dd=-c.dd;c.dg=0}/* перекладка: руль в другую сторону под газом */else if(i<-.5||c.dg>(PH.gr||0)||m.ab>PH.mx+.52){c.dd=0;c.dx=.7}}
  if(c.dd)c.dr=Math.min(1,c.dr+dt*16);else if(c.dx>0){c.dx=m.ab<.035?0:c.dx-dt;c.dr=Math.min(c.dr,m.ab/.1745)}else c.dr=Math.max(0,c.dr-dt*2.4);
  return c.dd?clamp(PH.tg+PH.ts*Math.max(-1,m.g*c.dd),.087,PH.mx)*c.dd:0};
// нужное вращение в заносе: ведём нос за дугой, угол тянем к цели, дальше предела сразу назад
const spinTo=(m,a,tg)=>{let e=tg-m.be;if(m.ab>PH.mx&&m.be*e>0)e=0;return a/m.v+clamp(PH.rot*(car.dd?1:1.5)*e-(m.ab>PH.mx?Math.sign(m.be)*3*PH.rot*(m.ab-PH.mx):0),-3.2,3.2)};
// Цепкая и Дрифтовая: руль задаёт увод, увод даёт силу, сила гнёт путь. За пиком сцепление падает до sg; газ в повороте отпускает корму (po); после заноса резина ещё hs секунд скользкая
function mAng(m){const c=car,dt=m.dt,tg=slide(m),d=c.dr;if(PH.hs&&c.dd)c.hs=PH.hs;else c.hs=Math.max(0,(c.hs||0)-dt);
  let H=PH.hs?c.hs/PH.hs:0;H=H*H*H*(H*(H*6-15)+10);const aL=m.aL*lerp(1,.62,H),x=Math.atan2(Math.abs(m.s),Math.max(m.f,2))/PH.pk,P=m.g*aL*PH.ff*(1-d),F=aL*(1-PH.ff)*cut(x,PH.sg)*(m.s>0?-1:1);
  const po=PH.po*c.thr*(1-.55*sst(12,34,m.v)),bw=m.g*PH.pk*(PH.ov+po*Math.abs(m.g)),g0=clamp((F+P)/m.v+PH.rg*(bw-m.be),-m.v*.42,m.v*.42),gr=m.g*m.be>=0&&Math.abs(m.g)<.5&&m.ab>.015&&g0*m.be<0?g0*.3:g0/* руль отпустили: путь догоняет нос, а не нос возвращается */,aD=c.dd?c.dd*Math.min(m.v*m.v*.13,m.k*GRAV*PH.dg*(1+PH.fst*.5*sst(13,28,m.v))):0;
  const r=lerp(gr,spinTo(m,aD,tg),d);c.w.y+=toE(c.w.y,r,PH.yr,dt)*m.q;
  m.ds=clamp(F*dt*m.q*(1-d),-Math.abs(m.s),Math.abs(m.s));m.px=(aD*d+P)*dt*m.q;if(!c.dd&&d>0)m.ds+=toE(m.s,0,2.2,dt)*m.q*d;
  m.ls=PH.ls*d;m.dl=c.dd?c.thr*PH.push*dt*m.q*clamp((15-m.v)/5,0,1):0}
// Раллийная: две оси, у каждой свой увод и своя сила по кривой укатанного снега. Вращение никто не задаёт: оно выходит из разницы сил
function mAxl(m){const c=car,W=c.wheels,dt=m.dt,lf=1.12,lr=1.08,L=lf+lr,v=m.v,w=c.w.y,i=m.g*m.be;c.dd=c.hu=0;
  // вес: газ грузит зад, сброс и тормоз грузят перед; перегруженная шина держит чуть хуже
  c.lq=(c.lq||0)+(c.thr*2.5-(c.thr<.05?2.5:0)-c.brk*8-(c.lq||0))*Math.min(1,dt*5);const t=PH.wt*c.lq/GRAV,nf=lr/L-t,nr=lf/L+t,mu=n=>n*(1-.1*(n-.5)/.5),qf=W[0].on&&W[1].on?1:W[0].on||W[1].on?.9:0,qr=W[2].on&&W[3].on?1:W[2].on||W[3].on?.9:0;
  // тормоз и ручник отбирают боковую силу у своей оси
  const b=c.brk*.62,ef=Math.sqrt(1-Math.min(.8,b*PH.bal*1.25)**2),er=Math.sqrt(1-Math.min(.8,b*(1-PH.bal)*1.25)**2)*(c.hand?PH.hr:1)*(1-PH.po*c.thr*c.dr*(i>0?.3+.7*Math.abs(m.g):.3));
  // колёса: полный руль ставит перед на пик шины; без руля и наружу они смотрят по ходу, внутрь заноса не помогают
  const st=clamp(m.g*(PH.pk+L*m.aL/Math.max(49,v*v))-m.be*sst(.10,.24,m.ab)*(i>0?(1-Math.abs(m.g))*.9:.9),-.75,.75);
  const sl=(y)=>Math.atan2(-y,Math.max(m.f,2)),af=clamp(sl(m.s+w*lf)+st,-1.4,1.4),ar=sl(m.s-w*lr);
  const Ff=m.aL*mu(nf)*ef*qf*mf(af/PH.pk),Fr=m.aL*PH.rg*mu(nr)*er*qr*mf(ar/PH.pk),cs=Math.cos(st);
  c.w.y+=MASS*(Ff*cs*lf-Fr*lr)/INER[1]*dt;m.ds=(Ff*cs+Fr)*dt;m.dl=-Ff*Math.sin(st)*dt*.5;
  // от разворота: гасим только то вращение, что быстрее самой дуги; дальше 34° ещё и тянем назад
  if(c.hand&&m.ab<.45)c.w.y+=m.g*PH.hy*dt*qr;/* ручник подталкивает корму */const D=1-Math.cos(m.be),sb=Math.sign(m.be),ex=c.w.y*sb-Math.abs(Ff*cs+Fr)*Math.cos(m.be)/v+2*Math.max(0,m.ab-.6);if(D>PH.y0&&ex>0)c.w.y-=sb*Math.min(ex,(D-PH.y0)*PH.ys*Math.min(1,ex)*dt)
  c.dr=clamp(c.dr+clamp(sst(.13,.27,m.ab)-c.dr,-dt*2.4,dt*6),0,1);if(c.dr>.2)m.dl+=c.thr*PH.push*dt*m.q*clamp((14-v)/5,0,1)}
// Тяжёлая: нос слушается сразу, а масса едет дальше. Вращение с инерцией (предел ya), сила копится с запаздыванием rl и растёт с уводом; глубоко боком сгребает снег (bz) и теряет ход
function mMas(m){const c=car,dt=m.dt,tg=slide(m),d=c.dr,x=Math.min(1.5,Math.atan2(Math.abs(m.s),Math.max(m.f,2))/PH.pk),of=(c.wheels[0].off+c.wheels[1].off)/2,bz=1+PH.bz*lerp(.4,1,of)*sst(.19,.59,m.ab);
  const P=m.g*m.aL*PH.ff*(1-d),F0=m.aL*(1-PH.ff*(1-d))*2*x/(1+x*x)*bz*(m.s>0?-1:1);{const a=c.lf||0;c.lf=a*F0<0?0:a+(F0-a)*Math.min(1,dt/(Math.abs(F0)>Math.abs(a)?PH.rl:.02))}const F=c.lf;
  const gr=clamp((F+P)/m.v+PH.rg*(m.g*PH.pk*.92-m.be),-m.v*.42,m.v*.42),r=lerp(gr,spinTo(m,F,tg),d);
  c.w.y+=clamp(9*(r-c.w.y),-PH.ya,PH.ya)*dt*m.q;m.ds=clamp(F*dt*m.q,-Math.abs(m.s),Math.abs(m.s));m.px=P*dt*m.q;m.ls=(PH.ls+2*(bz-1))*d;if(c.dd)m.dl=c.thr*PH.push*dt*m.q*clamp((13-m.v)/5,0,1)}
// не даём лечь на бок
function upright(dt,q,h=1){const c=car,l=Math.hypot(_fw.x,_fw.z)||1,fx=_fw.x/l,fz=_fw.z/l;_a.set(0,1,0);_b.crossVectors(_up,_a);const t=sst(.10,.45,_b.length())*PH.up;c.w.addScaledVector(_b,dt*26*t*q*h);const rl=c.w.x*fx+c.w.z*fz,m=rl*(1-Math.exp(-dt*(1+5*t)*q*h));c.w.x-=fx*m;c.w.z-=fz*m;
  // кивки вдоль машины тоже гаснут, пока колёса на земле
  const pr=c.w.x*fz-c.w.z*fx,e=pr*(1-Math.exp(-dt*1.3*q));c.w.x-=fz*e;c.w.z+=fx*e}
function placeCar(s,u=-LANE){const c=car;let h=-1e9;const x=cx(s)+u;for(const[a,b]of WH)h=Math.max(h,height(x+a,s+b));
  c.pos.set(x,h+WR-DROOP-.08,s);c.q.setFromAxisAngle(new V3(0,1,0),Math.atan(cxd(s)));c.v.set(0,0,0);c.w.set(0,0,0);c.gear=1;c.rev=false;c.steer=0;c.inp=c.dr=c.beta=c.dd=c.dx=c.hs=c.lf=c.lq=0;c.acc=0;for(const w of c.wheels){w.w=0;w.c=.1}LAUNCH.reset()}
// дворники: x — фаза хода, y — период, z — сколько работают, w — сколько стоят
car.wipe=true;
function wipers(dt){car.tap=false;const w=U.wip.value;if(w.w>0||w.z===0){if(car.wipe){U.pre.value=Math.min(99,w.w+(w.z?0:99));w.w=0;w.z=1e-3}else{w.w+=dt;return}}
  w.z+=dt;const o=w.x,n=o+dt/w.y;car.tap=(o<.5&&n>=.5)||n>=1;if(n>=1&&!car.wipe){w.x=0;w.w=1e-3}else w.x=n%1}
function syncCar(){const c=car;c.g.position.copy(c.pos);c.g.quaternion.copy(c.q);_fw.set(0,0,1).applyQuaternion(c.q);{const l=Math.hypot(_fw.x,_fw.z)||1;U.car.value.set(c.pos.x,c.pos.z,_fw.x/l,_fw.z/l);U.carY.value=c.pos.y;c.g.updateMatrix();U.cabM.value.copy(c.g.matrix).invert()}
  c.vis.forEach((h,i)=>{const w=c.wheels[i];h.position.set(w.x,DROOP+clamp(w.c,0,.3),w.z);h.rotation.y=i<2?clamp(c.steer*(1+Math.abs(c.speed)*.05),-.62,.62):0;h.spin.rotation.x=w.rot});
  const a=c.vis[2].position.y,b=c.vis[3].position.y;c.ax.position.set(0,(a+b)/2,-1.08);c.ax.rotation.z=Math.atan2(a-b,1.42);c.sw.quaternion.setFromAxisAngle(SWA,clamp(c.steer*(1+Math.abs(c.speed)*.05),-.62,.62)*7);for(const m of c.wip)m.quaternion.setFromAxisAngle(m.axis,-WGL.am*(.5-.5*Math.cos(U.wip.value.x*6.28318)));
  if(window.DRIVER)DRIVER.step();if(window.LAMPS_)LAMPS_.step();if(window.NEON)NEON.step();
}

// --- удары: деревья, столбы, стены, машины. Точки обвода кузова в плане
const RIM=[[.8,1.74],[0,1.8],[-.8,1.74],[-.8,.6],[-.8,-.6],[-.8,-1.86],[0,-1.9],[.8,-1.86],[.8,-.6],[.8,.6]],WALLS=[];
const HITS=[];// за кадр: {dv,x,z,nx,nz,what}
function impulse(px,pz,nx,nz,vn,im2,e,what){ // n смотрит от машины к препятствию; vn>0 — сближение
  const c=car,rx=px-c.pos.x,rz=pz-c.pos.z,rn=rz*nx-rx*nz,k=1/MASS+rn*rn/INER[1]+im2,J=(1+e)*vn/k;
  c.v.x-=J/MASS*nx;c.v.z-=J/MASS*nz;c.w.y-=rn*J/INER[1];
  // трение вдоль борта
  const tx=-nz,tz=nx,vt=(c.v.x+c.w.y*rz)*tx+(c.v.z-c.w.y*rx)*tz,jt=clamp(vt*MASS*.3,-J*.25,J*.25);c.v.x-=jt/MASS*tx;c.v.z-=jt/MASS*tz;
  const dv=J/MASS;if(dv>.6)HITS.push({dv,x:px,z:pz,nx,nz,what});return J}
function bumps(dt){const c=car,cs=Math.cos(c.yaw=Math.atan2(_fw.x,_fw.z)),sn=Math.sin(c.yaw);
  for(const t of c.near){const dx=t.x-c.pos.x,dz=t.z-c.pos.z,lx=dx*cs-dz*sn,lz=dx*sn+dz*cs,qx=clamp(lx,-.8,.8),qz=clamp(lz,-1.9,1.76);let ex=lx-qx,ez=lz-qz,d=Math.hypot(ex,ez);if(d>=t.r)continue;c.touch=.3;
    if(d<1e-3){ex=0;ez=lz>0?1:-1;d=1}else{ex/=d;ez/=d}const nx=ex*cs+ez*sn,nz=-ex*sn+ez*cs,px=c.pos.x+qx*cs+qz*sn,pz=c.pos.z-qx*sn+qz*cs,vn=(c.v.x+c.w.y*(pz-c.pos.z))*nx+(c.v.z-c.w.y*(px-c.pos.x))*nz;
    if(vn>0)impulse(px,pz,nx,nz,vn,0,.12,t.k||'tree');const p=(t.r-d%1)*.4;c.pos.x-=nx*Math.max(0,p)*.5;c.pos.z-=nz*Math.max(0,p)*.5}
  // стены вдоль дороги: заборы, край болота
  // side: с какой стороны стены машина; от внешней границы всегда толкает внутрь
  const u=c.pos.x-cx(c.pos.z);if(window.DVOR&&DVOR.open)DVOR.bumps(c,cs,sn);if(Math.abs(u)>5)for(const w of WALLS){if(window.DVOR&&DVOR.pass(w))continue;if(c.pos.z<w[0]||c.pos.z>w[1]||Math.sign(u)!==w[2])continue;const side=w[3]<50&&Math.abs(u)>w[3]?-1:1,nx=w[2]*side;let mx=0;
    for(const[x,z]of RIM){const px=c.pos.x+x*cs+z*sn,pz=c.pos.z-x*sn+z*cs,d=((px-cx(pz))*w[2]-w[3])*side;if(d<=0)continue;c.touch=.3;mx=Math.max(mx,d);const vn=(c.v.x+c.w.y*(pz-c.pos.z))*nx;if(vn>0)impulse(px,pz,nx,0,vn,0,.1,'wall')}if(mx)c.pos.x-=nx*Math.min(.03,mx*.5)}
  // позади старта дорога перегорожена
  if(c.pos.z<-110){if(c.v.z<0)impulse(c.pos.x,c.pos.z-1.8,0,-1,-c.v.z,0,.1,'wall');c.pos.z+=Math.min(.03,-110-c.pos.z)}
  // другие машины: прямоугольник против прямоугольника
  for(const t of c.traf){const dx=c.pos.x-t.x,dz=c.pos.z-t.z,R=t.hl+2.4;if(dx*dx+dz*dz>R*R||HELP.over(t))continue;const tc=Math.cos(t.yaw),ts=Math.sin(t.yaw);let bp=0,bx,bz,bnx,bnz;
    for(const[x,z]of RIM){const px=c.pos.x+x*cs+z*sn,pz=c.pos.z-x*sn+z*cs,ax=px-t.x,az=pz-t.z,lx=ax*tc-az*ts,lz=ax*ts+az*tc,ox=t.hw-Math.abs(lx),oz=t.hl-Math.abs(lz);if(ox<=0||oz<=0)continue;
      // грань, через которую вошли: по относительной скорости
      const p=Math.min(ox,oz);if(p<=bp)continue;const sx=Math.sign(lx)||1,sz=Math.sign(lz)||1,rvz=(c.v.x-t.vx)*ts+(c.v.z-t.vz)*tc,rvx=(c.v.x-t.vx)*tc-(c.v.z-t.vz)*ts;const tz=-rvz*sz>0?oz/(-rvz*sz):9,tx=-rvx*sx>0?ox/(-rvx*sx):9;let nx,nz;if(tz<tx||(tz===tx&&oz<ox)){nx=-sz*ts;nz=-sz*tc}else{nx=-sx*tc;nz=sx*ts}bp=p;bx=px;bz=pz;bnx=nx;bnz=nz}
    if(!bp)for(const[x,z]of[[t.hw,t.hl],[-t.hw,t.hl],[t.hw,-t.hl],[-t.hw,-t.hl]]){const px=t.x+x*tc+z*ts,pz=t.z-x*ts+z*tc,ax=px-c.pos.x,az=pz-c.pos.z,lx=ax*cs-az*sn,lz=ax*sn+az*cs,ox=.8-Math.abs(lx),oz=1.8-Math.abs(lz);if(ox<=0||oz<=0)continue;const p=Math.min(ox,oz);if(p<=bp)continue;const sx=Math.sign(lx)||1,sz=Math.sign(lz)||1;let nx,nz;if(oz<ox){nx=sz*sn;nz=sz*cs}else{nx=sx*cs;nz=-sx*sn}bp=p;bx=px;bz=pz;bnx=nx;bnz=nz}
    if(!bp)continue;c.touch=.3;const rx=bx-t.x,rz=bz-t.z,vn=(c.v.x+c.w.y*(bz-c.pos.z)-t.vx-t.w*rz)*bnx+(c.v.z-c.w.y*(bx-c.pos.x)-t.vz+t.w*rx)*bnz,rn=rz*bnx-rx*bnz,I=t.m*(t.hl*t.hl+t.hw*t.hw)/3;
    if(vn>0){const J=impulse(bx,bz,bnx,bnz,vn,1/t.m+rn*rn/I,.15,t);t.vx+=J/t.m*bnx;t.vz+=J/t.m*bnz;t.w+=rn*J/I;t.kick=Math.max(t.kick||0,J/t.m);t.by=1}
    const s=Math.min(bp,.25)*t.m/(t.m+MASS)*.5;c.pos.x-=bnx*s;c.pos.z-=bnz*s}}
// вмятина: точки кузова рядом с ударом уходят внутрь
const _dp=new V3(),_dn=new V3();
function dent(x,z,nx,nz,dv){const c=car,k=clamp(dv*.022,.02,.30),R=clamp(.38+dv*.03,.4,.95);_dn.set(nx,0,nz).applyQuaternion(_iq.copy(c.q).conjugate());_dp.set(x-c.pos.x,0,z-c.pos.z).applyQuaternion(_iq);const cy=.12+Math.random()*.2;
  for(const d of c.dent){const p=d.g.attributes.position.array;for(let i=0;i<p.length;i+=3){const a=p[i]-_dp.x,b=(p[i+1]-cy)*.8,e=p[i+2]-_dp.z,q=a*a+b*b+e*e;if(q>R*R)continue;const f=1-q/(R*R),n=.55+.75*noise(p[i]*7+p[i+1]*5,p[i+2]*7-p[i+1]*6),m=k*f*f*Math.max(.1,n),ox=p[i]-d.p0[i],oz=p[i+2]-d.p0[i+2];if(ox*ox+oz*oz>.10)continue;p[i]-=_dn.x*m;p[i+1]-=m*.25*n;p[i+2]-=_dn.z*m;if(VANI&&Math.abs(d.p0[i])>.55&&d.p0[i+2]>-.62&&d.p0[i+2]<.55)p[i]=clamp(p[i],d.p0[i]-.062,d.p0[i]+.062)/* двери мнутся только до обивки, иначе сквозь них торчат ручки и сиденье */}d.g.attributes.position.needsUpdate=true}}
function mend(){for(const d of car.dent){d.g.attributes.position.array.set(d.p0);d.g.attributes.position.needsUpdate=true}}
// --- что отвалилось, летит и катится по дороге
const debris=[];
function dropCargo(kick=1){const left=car.cargo.filter(o=>o.parent===car.g);if(!left.length)return null;const o=left[(Math.random()*left.length)|0];car.g.updateMatrixWorld();car.g.parent.attach(o);const s=Math.random()<.5?-1:1;_sd.set(s*(1.2+Math.random()*1.6)*kick,2.6+Math.random()*1.4,-1.5-Math.random()*2).applyQuaternion(car.q);
  debris.push({o,v:car.v.clone().multiplyScalar(.86).add(_sd),w:new V3(3+Math.random()*6,Math.random()*4-2,s*4),t:0});return o.userData.title}
function stepDebris(dt){for(let i=debris.length-1;i>=0;i--){const d=debris[i],p=d.o.position;d.t+=dt;d.v.y-=9.8*dt;p.addScaledVector(d.v,dt);const h=height(p.x,p.z)+.13;if(p.y<h){p.y=h;if(d.v.y<-1.2){d.v.y*=-.38;d.w.multiplyScalar(.7)}else d.v.y=0;const f=Math.exp(-dt*(d.o.userData.name==='spare'?.5:2.4));d.v.x*=f;d.v.z*=f;d.w.multiplyScalar(Math.exp(-dt*2))}
  const a=d.w.length();if(a>.05)d.o.quaternion.premultiply(_dq.setFromAxisAngle(_b.copy(d.w).divideScalar(a),a*dt));if(d.t>14)debris.splice(i,1)}}
function restoreCargo(){debris.length=0;for(const o of car.cargo){car.g.add(o);o.position.copy(o.userData.home);o.quaternion.copy(o.userData.hq);o.scale.set(1,1,1);o.visible=true}}
