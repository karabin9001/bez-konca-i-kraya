// Супер-рейв на нотах: лазеры из-за деревьев, столбы света по обочинам, коровы и собаки пляшут, снег и гирлянды дышат в долю. window.SUPER
// NOTES просит вход (ask) и выход (off); само включение ждёт доли b, той же, где вступает верхний слой музыки. k — видимая сила 0..1.
window.SUPER=(()=>{
const S={k:0,st:0,b:0,pu:0},LN=24,LG=26,EN=52,EG=3.4,CN=6,CG=17,DN=6;// st: 0 нет, 1 ждём долю, 2 идёт, 3 гаснет
const COL=[[.1,.9,1],[1,.12,.75],[.25,1,.3],[1,.55,.08]].map(c=>new THREE.Color(...c)),cc=new THREE.Color(1,.2,.6),m4=new THREE.Matrix4(),a4=new THREE.Matrix4(),p4=new V3(),s4=new V3(),q4=new THREE.Quaternion(),e4=new THREE.Euler(0,0,0,'YXZ');
let sc,las,eq,cow,dog,ej=null,fb=0;const all=[];
const U_={nb:{value:0},k:{value:0},pu:{value:0},fd:{value:.004}};
// фигура одним куском: части с их позами запекаем в одну сетку, пляшет она целиком
const bake=g=>{g.updateMatrixWorld(true);const L=[];g.traverse(o=>{if(o.isMesh)L.push(o.geometry.clone().applyMatrix4(o.matrixWorld))});return SCULPT.join(L)};
S.build=scene=>{sc=scene;const add=o=>{o.frustumCulled=false;o.visible=false;sc.add(o);all.push(o);return o};
  {const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);for(const[n,z]of[['o',3],['d',3],['c',3]]){const a=new THREE.InstancedBufferAttribute(new Float32Array(LN*z),z);a.usage=THREE.DynamicDrawUsage;g.setAttribute(n,a)}g.instanceCount=LN;
    las=add(new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:U_,
      vertexShader:'attribute vec3 o,d,c;uniform float k,fd;varying vec2 q;varying vec3 w;void main(){q=position.xy;vec3 P=o+d*q.y,V=cameraPosition-P;float D=length(V);P+=normalize(cross(d,V))*q.x*max(.13,D*.0026);w=c*k*exp(-D*fd*.6);gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}',
      fragmentShader:'uniform float pu;varying vec2 q;varying vec3 w;void main(){float e=exp(-q.x*q.x*9.),g=exp(-q.x*q.x*2.2)*.25;gl_FragColor=vec4((w*(e+g)+vec3(.5)*e*e*dot(w,vec3(.3)))*(1.-q.y)*(.45+.55*pu),1.);}'})));las.renderOrder=5}
  // столбы: высота по доле, зажжённые деления снизу вверх
  {const b=new THREE.BoxGeometry(.62,1,.62).translate(0,.5,0),g=new THREE.InstancedBufferGeometry();g.index=b.index;g.attributes.position=b.attributes.position;g.setAttribute('o',new THREE.InstancedBufferAttribute(new Float32Array(EN*4),4));g.instanceCount=EN;
    eq=add(new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,uniforms:U_,vertexShader:'attribute vec4 o;uniform float k,nb,fd;varying float y,h,fo;varying vec3 a;void main(){float n=floor(nb*2.),t=fract(nb*2.);float A=abs(sin(o.w*1.73+n*2.31)),B=abs(sin(o.w*1.73+(n+1.)*2.31));h=(.7+4.2*mix(A,B,smoothstep(0.,.8,t)))*k;y=position.y*5.;vec3 P=vec3(position.x,y*min(1.,k*2.),position.z)+o.xyz;a=abs(position);vec4 v=viewMatrix*vec4(P,1.);fo=exp(-length(v.xyz)*fd*.7);gl_Position=projectionMatrix*v;}',
      fragmentShader:'uniform float k,pu;varying float y,h,fo;varying vec3 a;void main(){float s=smoothstep(.16,.24,fract(y*2.)),on=step(floor(y*2.)*.5,h);vec3 c=mix(vec3(.05,.75,1.),vec3(1.,.10,.62),smoothstep(.4,3.4,y));c=mix(c,vec3(1.,.72,.15),smoothstep(3.6,4.4,y));gl_FragColor=vec4(c*on*(.75+.75*pu)*s*fo,.9*on*s*k*fo);}'})));eq.renderOrder=1}
  {const g=SCULPT.cow();g.userData.update(0);const hd=g.children[1];if(hd)hd.rotation.x=1.0;const H=(q,x,y,z,a)=>[q,x,y,z,a||0,0,0],hat=SCULPT.join([bake(g),H(SCULPT.dress(new THREE.ConeGeometry(.13,.34,12),SCULPT.mt('#c21a1a',.8)),0,1.36,1.10,1.0),H(SCULPT.dress(new THREE.SphereGeometry(.055,10,8),SCULPT.mt('#f2efe8',.9)),0,1.45,1.25),H(SCULPT.dress(new THREE.TorusGeometry(.125,.035,8,16),SCULPT.mt('#f2efe8',.9)),0,1.28,.98,2.57)]);
    const inst=(g,n)=>{const m=add(new THREE.InstancedMesh(g,SCULPT.material,n));for(let i=0;i<n;i++)m.setMatrixAt(i,m4.makeScale(0,0,0)),m.setColorAt(i,cc.setRGB(2.6,2.5,2.7));return m};cow=inst(hat,CN);dog=inst(SCULPT.join([bake(SCULPT.dog(0))]),DN)}};
// шейдеры собираются в первом кадре заезда
S.prime=v=>{if(avG)avG.visible=!!v;for(const o of all)o.visible=v;U_.k.value=0;if(v)for(const o of[cow,dog]){o.setMatrixAt(0,m4.makeScale(.001,.001,.001).setPosition(car.pos));o.instanceMatrix.needsUpdate=true}};
S.reset=()=>{S.av(0);S.k=S.st=S.pu=0;ej=null;U_.k.value=0;for(const o of all)o.visible=false};
S.ask=b=>{S.k0=S.k;S.st=1;S.b=b};S.off=b=>{if(!S.st)return;S.st=S.st===1?0:3;S.b=b};
S.step=(dt,nb,pulse,ps)=>{if(!S.st&&S.k<=0)return;
  if(S.st===1&&nb>=S.b){S.st=2;S.k=1;fb=Math.floor(nb/NOTY.N);NY.fire(6);NY.cheer(3);if(!calm){NY.pop(1,.5,.85,.75);shake=Math.min(.14,shake+.12)}}
  else if(S.st===3&&nb>=S.b){S.k=Math.max(0,S.k-dt*2.2);if(!S.k){S.st=0;for(const o of all)o.visible=false;return}}
  else if(S.st===1)S.k=Math.max(Math.min(.22,S.k+dt*.35),S.k0-=dt*1.7);
  const k=S.k,j0=Math.floor(nb),f=nb-j0,ph=calm?nb*.12:j0+sst(0,.5,f);S.pu=pulse;U_.nb.value=calm?Math.floor(nb/2)*.5:nb;U_.k.value=k;U_.pu.value=pulse;U_.fd.value=sc.fog.density;if(!las.visible)for(const o of all)o.visible=true;
  const B=NOTY.N,tk=Math.floor(nb/B);cc.copy(COL[tk&3]).lerp(COL[tk+1&3],sst(B-.8,B,nb-tk*B));
  // лазеры веером: всегда вверх и через дорогу высоко над шарами
  {const A=las.geometry.attributes,r=Math.floor(ps/LG)+1;for(let i=0;i<LN;i++){const j=r+(i>>2),sd=i&1?1:-1,b=i>>1&1,s=Math.min(j*LG,S1-5),u=sd*15,el=.88+.30*Math.sin(ph*1.571+j*.9+b*2.1)+b*.12,az=.75*Math.sin(ph*.785+j*1.7+b*1.3),L=70;A.o.setXYZ(i,cx(s)+u,base(s,u)+1.2,s);A.d.setXYZ(i,-sd*Math.cos(el)*Math.cos(az)*L,Math.sin(el)*L,Math.cos(el)*Math.sin(az)*L);const c=COL[(j+b+(j0>>1))&3];A.c.setXYZ(i,c.r,c.g,c.b)}A.o.needsUpdate=A.d.needsUpdate=A.c.needsUpdate=true}
  {const j=Math.floor(ps/EG);if(j!==ej){ej=j;const A=eq.geometry.attributes.o;for(let i=0;i<EN;i++){const q=j+(i>>1)+1,sd=i&1?1:-1,s=Math.min(q*EG,S1-5),u=sd*10.6;A.setXYZW(i,cx(s)+u,base(s,u)-.05,s,q%97)}A.needsUpdate=true}}
  // коровы встали на задние ноги, собаки крутят сальто через такт
  const hop=calm?.06:.42*Math.abs(Math.sin(nb*Math.PI)),g=sst(0,.7,k);
  for(let i=0;i<CN;i++){const q=Math.floor((ps+4)/CG)+(i>>1),sd=i&1?1:-1,s=Math.min(q*CG+(i&1?8:3),S1-5),u=sd*7.7,w=calm?0:Math.sin(nb*Math.PI*.5+q);e4.set(0,Math.PI-sd*.45+w*.35+roadYaw(s),w*.16);m4.compose(p4.set(cx(s)+u,base(s,u)+hop,s),q4.setFromEuler(e4),s4.setScalar(1.18*g));a4.makeRotationX(-1.32+(calm?0:.13*Math.cos(nb*Math.PI*2)));m4.multiply(a4).multiply(a4.makeTranslation(0,0,.68));cow.setMatrixAt(i,m4)}
  for(let i=0;i<DN;i++){const q=Math.floor((ps+4)/CG)+(i>>1),sd=i&1?1:-1,s=Math.min(q*CG+(i&1?0:11.5),S1-5),u=sd*7.2,t=((nb+i)%B+B)%B,fl=!calm&&t<1?t:0;e4.set(-fl*6.283,Math.PI-sd*.7+roadYaw(s),0);m4.compose(p4.set(cx(s)+u,base(s,u)+(fl?1.5*Math.sin(fl*Math.PI):hop*.6)+(fl?.35:0),s),q4.setFromEuler(e4),s4.setScalar(1.5*g));if(fl)m4.multiply(a4.makeTranslation(0,-.35,0));dog.setMatrixAt(i,m4)}
  cow.instanceMatrix.needsUpdate=dog.instanceMatrix.needsUpdate=true;
  // беззвучный салют через такт: треск на каждую долю быстро надоел бы
  if(S.st===2&&tk!==fb){fb=tk;const sd=fb&1?1:-1;NY.star(cx(Math.min(ps+150,S1))+sd*(26+RND()*26),car.pos.y+34+RND()*20,ps+150+RND()*40,170,30,1.5,3)}};
// после погоды: снег и воздух берут цвет такта. Свет дышит раз в долю, это два раза в секунду, не чаще
S.light=()=>{const k=S.k*WX.nt;if(k<.01)return;hemi.intensity+=k*(.10+.20*S.pu);hemi.color.lerp(cc,k*.42);sc.fog.color.lerp(cc,k*(.018+.022*S.pu))};
// аварийка Кочки: четыре оранжевых фонаря и мягкое пятно вокруг. Источников света нет, только картинка. window.SUPER.av(горит)
let avG=null,avO=0;const AVP=[[.56,.27,1.83],[-.56,.27,1.83],[.385,.075,-2.02],[-.385,.075,-2.02]];
S.avBuild=()=>{avG=new THREE.Group();const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,1,32,32,31);q.addColorStop(0,'#ffe2a0');q.addColorStop(.14,'#ff9a1e');q.addColorStop(.4,'#7a3204');q.addColorStop(.7,'#221000');q.addColorStop(1,'#000');g.fillStyle=q;g.fillRect(0,0,64,64);
  const m=new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false,toneMapped:false});for(const[x,y,z]of AVP){const s=new THREE.Sprite(m);s.position.set(x,y,z);s.scale.setScalar(z>0?.95:1.1);s.renderOrder=6;avG.add(s)}avG.visible=false;car.g.add(avG)};
S.av=on=>{if(!avG)return;on=!!on;if(on!==avO){avO=on;avG.visible=on}};
S._={all,get av(){return avG}};return S})();
