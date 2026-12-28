// Секрет: три лампочки с дедовой гирлянды спрятаны в стороне от дороги. Нашёл все, и Кочка загорается насовсем. window.RGB
// Найденное помнится между заездами (store.rgb, биты 1, 2, 4). Работает только в новогодней поездке.
window.RGB=(()=>{
// s, смещение от дороги (или от оси тропы), наклон
const T={SPOT:[{s:556,u:()=>fieldR(556)+4.6,a:.5},{s:4034,u:()=>15.5,a:-.7}/* стояла за снежным бортом площади, к ней было не подъехать */,{s:4538.6,u:()=>TRL.c(4538)-8.2,a:.9}],on:false,show:0,L:[]};
let sc,bm,dm,glow,sees=[0,0,0],hinted=[0,0,0];const v=new V3(),q=new THREE.Quaternion();
const LINE=[['Это же с дедушкиной гирлянды! Их три таких было.'],['Вторая! Осталась одна. И она точно не у дороги.'],['Все три! Ой. Кажется, мы светимся.']],HINT=['Там в поле что-то красное светится.','За площадью что-то зелёное. Или показалось.','А ручей-то синий. Это нормально?'];
RADIO.keys&&RADIO.keys('rgb',[...LINE.flat(),...HINT],'sneg');
// лампочка-миньон в рост ребёнка: цоколь, стекло, хвост провода
function bulbG(){const g=[];for(let i=0;i<=18;i++){const t=i/18,r=t<.12?.17+t*.5:.34*Math.pow(Math.sin(Math.PI*Math.min(1,.18+t*.82)),.72)*(1-.18*t);g.push(new THREE.Vector2(Math.max(.002,i===18?0:r),t*1.12))}return new THREE.LatheGeometry(g,22)}
function capG(){const p=[[0,-.40],[.09,-.40],[.12,-.35],[.17,-.33]];for(let i=0;i<5;i++)p.push([.185,-.31+i*.062],[.165,-.28+i*.062]);p.push([.19,.02],[.17,.05]);const g=new THREE.LatheGeometry(p.map(a=>new THREE.Vector2(...a)),18),w=new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0,-.38,0],[.1,-.62,.1],[.45,-.55,.3],[.9,-.72,.1],[1.5,-.66,.35]].map(a=>new V3(...a))),20,.022,5);return merge([g,w])}
T.build=scene=>{sc=scene;const B=bulbG(),D=capG();dm=std({color:0x8a7a4a,roughness:.35,metalness:.8,snow:.3,side:THREE.DoubleSide});
  T.L=T.SPOT.map((p,i)=>{const c=NEON.C[i],g=new THREE.Group(),m=new THREE.ShaderMaterial({uniforms:{c:{value:new THREE.Color(...c)},t:U.t,p:{value:i*2.1}},vertexShader:'varying vec3 n,e;varying float y;void main(){y=position.y;vec4 v=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-v.xyz;gl_Position=projectionMatrix*v;}',
     fragmentShader:'uniform vec3 c;uniform float t,p;varying vec3 n,e;varying float y;void main(){float f=abs(dot(normalize(n),normalize(e))),w=.85+.15*sin(t*2.2+p);gl_FragColor=vec4((c*(.75+1.5*f*f)+vec3(.55)*pow(f,7.)*smoothstep(1.,.3,y))*w,1.);}'}),b=new THREE.Mesh(B,m),d=new THREE.Mesh(D,dm);d.castShadow=true;g.add(b,d);
    const u=p.u(),x=cx(p.s)+u;let y=base(p.s,u);if(i===2)y=TRIAL.wy;g.position.set(x,y+.55,p.s);g.rotation.set(.35,p.a*4,p.a);g.scale.setScalar(1.75);sc.add(g);
    const h=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([0,.6,0],3)),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{c:m.uniforms.c,t:U.t,H:{value:700},fd:{value:.004}},vertexShader:'uniform float H,fd,t;varying float k;void main(){vec4 v=modelViewMatrix*vec4(position,1.);float d=length(v.xyz);k=exp(-d*fd*.7)*(.85+.15*sin(t*2.2));v.xyz*=1.-min(.6/d,.5);gl_Position=projectionMatrix*v;gl_PointSize=clamp(5.2*H/d,9.,520.);}',fragmentShader:'uniform vec3 c;varying float k;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*k*(.9*exp(-r*r*11.)+.2*pow(max(0.,1.-r),2.)),1.);}'}));h.renderOrder=5;h.frustumCulled=false;g.add(h);
    const l={x,y:y+3.2,z:p.s,c,i:4.6,ny:1,off:true};LAMPS.push(l);return{g,h,l,x,y,s:p.s,i}});T.reset()};
T.reset=()=>{T.on=DEMO.on;T.show=0;T.t=0;hinted=[0,0,0];if(NEON.rv<9)NEON.rv=9;for(const e of T.L){e.live=T.on&&!(NEON.found&1<<e.i);e.g.visible=false;e.l.off=true}};
const sneg=t=>RADIO.say(t,'sneg');
function take(e){e.live=false;e.g.visible=false;e.l.off=true;store.rgb=NEON.found|1<<e.i;save();const n=NEON.count(),c=NEON.C[e.i];NEON.flash(e.i);sfx('chimes',.9);window.NITRO&&NITRO.add&&NITRO.add(.5);
  for(let i=0;i<70;i++){const a=RND()*6.283,k=2+RND()*5,w=RND()*.5;emit(e.x,e.y+.6,e.s,Math.cos(a)*k+car.v.x*.4,1.5+RND()*5,Math.sin(a)*k+car.v.z*.4,(c[0]+w)*2.4,(c[1]+w)*2.4,(c[2]+w)*2.4,.9,.05+RND()*.09,1.3+RND(),i%3?5:1.2,0)}
  if(n<3){const N=NEON.NAMES[e.i];say(N[0].toUpperCase()+N.slice(1)+' лампочка',n===1?'С дедовой гирлянды. Таких было три':'Осталась одна',3.2);sneg(LINE[n-1][0])}else legend()}
// третья лампочка: время почти стоит, камера обходит машину, свет бежит от фар к корме
function legend(){T.show=.001;aim();NEON.rv=0;NEON.k=1;NEON.want=1;GARAGE.set({neon:1});for(const w of[...car.wheels])w.slip=0;NY.fire(7);NY.cheer(5);sfx('jingle',1);say('Легендарная Кочка','Светится вся. Теперь она твоя, стоит в гараже',4.2);sneg(LINE[2][0]);RADIO.event&&RADIO.event('party')}
const LEN=3.4,rad=()=>innerHeight>innerWidth?8.2:5.9,ang=k=>(car.yaw||0)+T.a*lerp(T.a0+T.a1,T.a0,k*k*(3-2*k));
// облёт выбираем там, где стволы и столбы не закрывают машину
function aim(){let best=1e9;const d=rad(),c=car;const O=[...c.near,...TRIAL._.K.filter(q=>q.on&&Math.abs(q.z-c.pos.z)<12).map(q=>({x:q.x,z:q.z,r:.4}))];for(const a0 of[.6,.35,.95,1.4])for(const a1 of[1.5,1,.5])for(const sd of[1,-1]){T.a=sd;T.a0=a0;T.a1=a1;let n=a0<.7?0:(a0-.6)*1.5;n+=(1.5-a1)*.8;for(let i=0;i<=12;i++){const a=ang(i/12),X=Math.sin(a),Z=Math.cos(a);for(const t of O){const x=t.x-c.pos.x,z=t.z-c.pos.z,l=x*X+z*Z;if(l>1.5&&l<d+.7&&Math.abs(x*Z-z*X)<t.r+.35+l*.12)n+=l>d-1?3:1.4}n+=Math.max(0,height(c.pos.x+X*d,c.pos.z+Z*d)-c.pos.y-.6)*.8}if(n<best){best=n;T.b=[sd,a0,a1]}}[T.a,T.a0,T.a1]=T.b;T.sc=best}
T.slow=dt=>{if(!T.show)return 1;if(state!=='play'){return 1}T.show+=dt;NEON.rv=clamp((T.show-.25)*2.1,0,5);if(T.show>LEN||dead){T.show=0;NEON.rv=9;camA=null;dragT=9;return 1}return calm?.35:lerp(.07,1,sst(LEN-.35,LEN,T.show))};
T.shot=dt=>{if(!T.show||calm||state!=='play'&&state!=='pause')return false;const c=car,k=T.show/LEN,a=ang(k),d=rad();v.set(c.pos.x+Math.sin(a)*d,0,c.pos.z+Math.cos(a)*d);v.y=Math.max(c.pos.y+.55,height(v.x,v.z)+.45);cam.position.copy(v);cam.up.set(0,1,0);v.copy(c.pos);v.y+=innerHeight>innerWidth?.5:.28;cam.lookAt(v);cam.fov=innerHeight>innerWidth?56:44;cam.updateProjectionMatrix();camA=null;return true};
T.step=(dt,play)=>{const ps=car.pos.z,H=pt.mesh.material.uniforms.H.value;for(const e of T.L){const d=e.s-ps,near=e.live&&T.on&&Math.abs(d)<190;e.g.visible=near;e.l.off=!near;if(!near)continue;e.h.material.uniforms.H.value=H;e.h.material.uniforms.fd.value=sc.fog.density;
    if(e.i===2){const a=U.t.value;e.g.position.y=e.y+.5+.04*Math.sin(a*1.7);e.g.rotation.z=.9+.05*Math.sin(a*1.3)}
    if(!play||dead)continue;v.set(e.x,e.y+.6,e.s).sub(car.pos).applyQuaternion(q.copy(car.q).conjugate());if(Math.abs(v.x)<1.75&&Math.abs(v.z)<2.9&&Math.abs(v.y)<2.4){take(e);continue}
    // подсказывает, только если охота уже началась
    if(NEON.found&&!hinted[e.i]&&d>-4&&d<38&&!NOTES.on&&!TEACH.on&&msgT<=0){hinted[e.i]=1;say('Снегурочка',HINT[e.i],2.4);sneg(HINT[e.i])}}};
T.rows=()=>T.on&&NEON.found?[['Лампочек с гирлянды',NEON.count()+' из 3']]:[];
{const b=POLE.build,r=POLE.reset,p=POLE.step,w0=POLE.rows,h=EPIC.shot,w=TEACH.slow;POLE.build=async s=>{await b(s);window.ZAST&&await ZAST.mig();T.build(s)};POLE.reset=s=>{r(s);T.reset()};POLE.step=(dt,p_)=>{p(dt,p_);T.step(dt,p_)};POLE.rows=()=>[...w0(),...T.rows()];EPIC.shot=dt=>T.shot(dt)||h(dt);TEACH.slow=dt=>Math.min(w(dt),T.slow(dt))}
return T})();
