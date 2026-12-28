// Полёт: трюки и очки за них, белые следы с концов крыльев, метель у края карты, снежное облако перед планированием. window.POLTR
// Правила полёта в poly.js. Здесь только смотрим, что машина делает, и рисуем. Своих случайных чисел у дороги не берём.
window.POLTR=(()=>{
const T={n:0},L_=POLET._,S=POLET.s,NP=64,LIFE=1.7,TIP=[3.49,1.30,-.74];
let seed=31;const rn=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
let G,rib,W=[],el,lay,sno,lb=0,wx=0,tt=0,cd={},ra=0,rs=0,rn_=0,rq=0,la=0,lq=0,lf=0,ln=0,iv=0,ivd=0,rf=0,br=0,ck=0,bmp=9,dq=9,lastS=0;
const a=new V3(),b=new V3(),c=new V3(),d=new V3();

// ================= ПОСТРОЙКА
T.build=g=>{G=g;const st=document.createElement('style');st.textContent=`#ptr{position:fixed;left:50%;bottom:7%;transform:translateX(-50%);text-align:center;pointer-events:none;opacity:0;white-space:nowrap;font:800 46px/1 "Sofia Sans Extra Condensed","Arial Narrow",sans-serif;color:#ffd873;text-shadow:0 0 4px #000b,0 3px 14px #000}#ptr small{display:block;font:600 17px/1.3 "Sofia Sans",sans-serif;color:#fff}#ptr i{font-style:normal;color:#fff;margin-left:12px}#ptr.on{opacity:1;animation:ptrin .28s cubic-bezier(.2,1.5,.4,1)}#ptr.off{opacity:0;transition:opacity .35s}@keyframes ptrin{from{transform:translateX(-50%) scale(.6)}}body:has(#pause:not([hidden])) #ptr,body:not(.fly) :is(#ptr,#psno){visibility:hidden}body:has(#sub.on) #ptr{bottom:17%}
#plc{position:fixed;inset:0;pointer-events:none;overflow:hidden;opacity:0;background:#8fa4c4}#plc i{position:absolute;inset:-60%;background-size:46% 46%;will-change:transform}#psno{position:fixed;inset:0;pointer-events:none;opacity:0;background:radial-gradient(ellipse at 50% 50%,rgba(196,212,236,.10) 20%,rgba(196,212,236,.85) 100%)}
@media(max-width:660px){#ptr{bottom:auto;top:62%;font-size:32px}#ptr small{font-size:15px}.ptr{display:none}}@media(max-height:480px){#ptr{left:60%;bottom:4%;top:auto;font-size:28px}body:has(#sub.on) #ptr{bottom:15%}}@media(prefers-reduced-motion:reduce){#ptr.on{animation:none}}`;document.head.append(st);
  el=document.createElement('div');el.id='ptr';sno=document.createElement('div');sno.id='psno';lay=document.createElement('div');lay.id='plc';lay.innerHTML='<i></i><i></i>';$('pause').before(sno,el,lay);
  // облако: мягкие клубы на плитке без швов
  {const n=512,cv=document.createElement('canvas');cv.width=cv.height=n;const x=cv.getContext('2d');for(let i=0;i<120;i++){const u=rn()*n,v=rn()*n,r=36+rn()*110,k=rn();for(const du of[-n,0,n])for(const dv of[-n,0,n]){if(u+du+r<0||u+du-r>n||v+dv+r<0||v+dv-r>n)continue;const q=x.createRadialGradient(u+du,v+dv,0,u+du,v+dv,r),w=k<.45?'226,235,250':k<.7?'255,255,255':'112,134,170';q.addColorStop(0,`rgba(${w},.30)`);q.addColorStop(1,`rgba(${w},0)`);x.fillStyle=q;x.fillRect(u+du-r,v+dv-r,2*r,2*r)}}const s=cv.toDataURL('image/png');for(const i of lay.children)i.style.backgroundImage=`url(${s})`}
  // следы: две ленты одной сеткой, вещество то же, что у колец, новой программы не нужно
  const g1=new THREE.BufferGeometry(),n=NP*2*2,I=[];for(let w=0;w<2;w++)for(let i=0;i<NP-1;i++){const k=(w*NP+i)*2;I.push(k,k+1,k+2,k+1,k+3,k+2)}g1.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3).setUsage(THREE.DynamicDrawUsage));g1.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*3),3).setUsage(THREE.DynamicDrawUsage));g1.setIndex(I);
  rib=new THREE.Mesh(g1,new THREE.MeshBasicMaterial({color:0xffffff,fog:false,vertexColors:true,side:THREE.DoubleSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));rib.frustumCulled=false;rib.renderOrder=5;G.add(rib);for(let w=0;w<2;w++)W.push([...Array(NP)].map(()=>({p:new V3(),a:0,t:9})));T.rib=rib};
const clear=()=>{for(const w of W)for(const q of w){q.a=0;q.t=9}};
T.reset=()=>{if(!G)return;clear();cd={};ra=rs=rn_=rq=la=lq=lf=ln=iv=ivd=rf=br=ck=0;bmp=dq=9;lb=0;T.n=0;el.className='';lay.style.opacity=sno.style.opacity=0;lay.style.display='none'};
T.stop=()=>{el.className='';lay.style.opacity=sno.style.opacity=0;lay.style.display='none'};
T.jump=()=>{clear();ra=la=lf=iv=rf=br=0};
T.bump=()=>{bmp=0;ra=la=lf=rn_=ln=iv=rf=br=0};

// ================= НАДПИСЬ
T.show=(n,p,sub)=>{el.innerHTML='';el.append(n);if(p){const i=document.createElement('i');i.textContent='+'+p;el.append(i)}if(sub){const s=document.createElement('small');s.textContent=sub;el.append(s)}el.className='';void el.offsetWidth;el.className='on';lb=1.7};
const trick=(k,n,p,sub,wait=0)=>{if((cd[k]||0)>0)return false;cd[k]=wait;T.n++;POLET.trick(n,p,sub);return true};
T.dashed=()=>{dq=0;if(window.BOY&&POLET.T-BOY.dz<1)return;/* уже засчитано как «Бочкой мимо» */trick('dash','Быстрая бочка',50,'',2.5)};

// ================= ЧТО ОН ДЕЛАЕТ
const BN=['Бочка','Двойная бочка','Тройная бочка'],BS=['','Снегурочка просит не останавливаться','Мандарины перемешаны'];
function look(dt){for(const k in cd)cd[k]-=dt;bmp+=dt;dq+=dt;if(S.cl||bmp<.8)return;
  // бочка: крен в одну сторону на полный круг
  if(S.ds<=0&&Math.abs(S.wr)>.9){const s=Math.sign(S.wr);if(s!==rs){rs=s;ra=0;rn_=0}rq=0;ra+=Math.abs(S.wr)*dt;if(ra>6.2){ra-=6.2832;rn_++;rn_<4?POLET.trick(BN[rn_-1],rn_*100,BS[rn_-1]):rn_%3===1?POLET.trick('Бочка ×'+rn_,20,rn_<8?'Горизонт просит пощады':'Вестибулярный аппарат уволился'):0}}
  else if((rq+=dt)>.45){ra=0;rn_=0}
  // петля: нос прошёл верх, спину и низ
  if(Math.abs(S.wp)>.4&&(la===0||Math.sign(S.wp)===Math.sign(la))){la+=S.wp*dt;lq=0;lf|=(S.n.y>.72?1:0)|(S.n.y<-.72?2:0)|(S.t.y<-.6?4:0);if(Math.abs(la)>5.5&&lf===7){const o=la<0;la=0;lf=0;ln++;POLET.trick(o?'Петля наизнанку':ln>1?'Петля ×'+ln:'Мёртвая петля',o?400:ln>3?40:250,o?'Такого в инструкции нет':ln>1?'':'Все живы')}}
  else if((lq+=dt)>.5){la=0;lf=0;if(lq>1.5)ln=0}
  // вниз головой
  if(S.t.y<-.72&&Math.abs(S.wr)<.9&&Math.abs(S.wp)<.5){iv+=dt;if(iv>1.9&&!ivd){ivd=1;trick('inv','Вниз головой',150,'Дед Мороз держит шапку',4)}}else if(S.t.y>-.3){iv=0;ivd=0}
  // дома, крыши, мост, провода
  ck+=dt;if(ck<.06)return;const h=ck;ck=0;const sn=Math.sin(S.hv),cs=Math.cos(S.hv);let l=99,r=99,on=0;
  if(S.v>16)for(const q of L_.box){const x=q[0]-S.u,z=q[1]-S.d;if(Math.abs(x)>45||Math.abs(z)>45||Math.min(q[2],q[3])<2.6)continue;const k=x*sn+z*cs,w=x*cs-z*sn,hs=Math.abs(cs)*q[2]+Math.abs(sn)*q[3],hk=Math.abs(sn)*q[2]+Math.abs(cs)*q[3];if(Math.abs(k)>hk+1)continue;if(q[4]>S.y+1.2){if(w>hs)l=Math.min(l,w-hs);else if(w<-hs)r=Math.min(r,-w-hs)}else if(Math.abs(w)<hs&&S.y-q[4]<3.6)on=1}
  if(l+r<24&&l<14&&r<14)trick('gap',l+r<11?'Впритирку':'Между домами',l+r<11?300:200,l+r<11?'Соседи машут из окон':'',5);
  if(on)rf+=h;else{if(rf>.1)trick('roof','У самой крыши',120,'Антенну не задели',4);rf=0}
  const Z=window.POLZEM;if(Z&&Z.road&&Z._.riv){const bu=T.bu??(T.bu=Z.road(645)),bd=T.bd??(T.bd=Z._.riv(bu)),q=T.ba??(T.ba=Math.atan2(Z.road(bd+4)-Z.road(bd-4),8)),x=S.u-bu,z=S.d-bd,k=x*Math.sin(q)+z*Math.cos(q),w=x*Math.cos(q)-z*Math.sin(q);if(Math.abs(w)<4.9&&Math.abs(k)<27&&S.y<.3&&S.y>-5){br+=h*S.v;if(br>9){br=-99;trick('most','Сквозь мост',300,'Там так никто не ездил',8)}}else if(Math.abs(k)>40)br=0;
    if(S.d>1455&&S.d<2090&&Math.abs(Math.abs(S.u)-78-8*Math.sin(S.d*.01))<5&&S.y<Z._.top(S.u,S.d)+13.5)trick('wire','Под проводами',150,'Свет в деревне не моргнул',9)}}

// ================= СЛЕДЫ
function trails(dt){tt+=dt;const st=S.cl?0:S.ds>0?1:clamp(Math.max((Math.abs(S.ld)-.62)*1.7,(Math.abs(S.wr)-1.7)*.7,(S.v-49)*.05),0,1);lastS+=(st-lastS)*(1-Math.exp(-dt*(st>lastS?14:5)));const g=rib.geometry.attributes,p=g.position,q=g.color;let any=0;
  d.copy(cam.position);{const X=d.x-L_.W.ax,Z=d.z-L_.W.az;d.set(X*L_.W.c-Z*L_.W.s,d.y,X*L_.W.s+Z*L_.W.c)}/* глаз в осях полёта */
  for(let w=0;w<2;w++){const Q=W[w];a.set(w?-TIP[0]:TIP[0],TIP[1],TIP[2]).applyQuaternion(S.q);a.x+=S.u;a.y+=S.y;a.z+=S.d;if(Q[1].t>8||a.distanceToSquared(Q[1].p)>1.3){const o=Q.pop();o.p.copy(a);o.t=0;o.a=lastS;Q.unshift(o);if(Q[1].t>8)Q[1].p.copy(a)}Q[0].p.copy(a);Q[0].a=lastS;Q[0].t=0;
    for(let i=0;i<NP;i++){const o=Q[i];if(i)o.t+=dt;const k=(w*NP+i)*2,n=Q[Math.min(NP-1,i+1)],m=Q[Math.max(0,i-1)],al=o.t>LIFE?0:o.a*(1-o.t/LIFE)*Math.min(1,i*.5+.2)*(calm?.4:.55)*sst(2.5,13,o.p.distanceTo(d));if(al>.004)any=1;b.subVectors(m.p,n.p);c.subVectors(o.p,d);b.cross(c);const L=b.length();if(L>1e-5)b.multiplyScalar((.03+.085*o.t)/L);else b.set(0,0,0);p.setXYZ(k,o.p.x+b.x,o.p.y+b.y,o.p.z+b.z);p.setXYZ(k+1,o.p.x-b.x,o.p.y-b.y,o.p.z-b.z);q.setXYZ(k,al*.86,al*.93,al);q.setXYZ(k+1,al*.86,al*.93,al)}}
  rib.visible=!!any;p.needsUpdate=q.needsUpdate=true}

// ================= МЕТЕЛЬ, ПОЗЁМКА, ОБЛАКО
function storm(dt){const e=S.out||S.cl?0:S.ed;if(Math.abs(e-wx)>.004||e!==wx&&!e){wx=e;sno.style.opacity=(e*(calm?.5:.72)).toFixed(3)}const W_=L_.W,cp=cam.position;
  if(e>.05){/* летит навстречу: из-за края внутрь */let x=-Math.sign(S.u)*sst(L_.UE[0],L_.UE[1],Math.abs(S.u)),z=S.d<300?1-sst(70,185,S.d):-sst(L_.DF_[0],L_.DF_[1],S.d);const l=Math.hypot(x,z)||1;x/=l;z/=l;const vx=(W_.s*z+W_.c*x)*34,vz=(W_.c*z-W_.s*x)*34;for(let i=dt*170*e*(calm?.4:1);i>0;i--)if(i>1||rn()<i)emit(cp.x-vx*.5+(rn()-.5)*34,cp.y+(rn()-.5)*20,cp.z-vz*.5+(rn()-.5)*34,vx,(rn()-.5)*5,vz,.86,.92,1,.55,.10+rn()*.35,.95,.1,.9)}
  const h=S.y-L_.gnd(S.u,S.d);if(h<6&&S.v>18)for(let i=dt*46*(1-h/6);i>0;i--)if(i>1||rn()<i)emit(car.pos.x+(rn()-.5)*5,car.pos.y-h+.3,car.pos.z+(rn()-.5)*5,car.v.x*.35+(rn()-.5)*6,1.5+rn()*3,car.v.z*.35+(rn()-.5)*6,.70,.78,.90,.34,.4,1.1,1.2,2.6)}
// k плотность облака, t сколько уже ныряем
T.cloud=(k,t)=>{lay.style.display=k>.002?'':'none';lay.style.opacity=k.toFixed(3);const c=lay.children,s=calm?1:1+t*.55;c[0].style.transform=`scale(${s.toFixed(3)}) translate(${(-t*3).toFixed(2)}%,${(t*2).toFixed(2)}%)`;c[1].style.transform=`scale(${(s*1.7).toFixed(3)}) translate(${(t*5).toFixed(2)}%,${(-t*4).toFixed(2)}%) rotate(40deg)`};

T.step=dt=>{if(!G)return;look(dt);trails(dt);storm(dt);if(lb>0&&(lb-=dt)<=0)el.className='off'};
T._={get W(){return W},get ra(){return ra},get rn(){return rn_}};
return T})();
