// Колеи и блеск снега. window.KOL: куски шейдера для земли (world.js), мягкие полосы огней на снегу (post.js) и свежий след за машинами.
// Живёт только на полной и средней картинке. На простой (post.q=0) дорога рисуется по-старому, на телефоне (LEGKO) этих кусков в шейдере нет совсем.
window.KOL=(()=>{
const LG=typeof LEGKO!=='undefined'&&LEGKO,K={tv:{value:1}/* поперечный рисунок шины: 1 стоим, на ходу слабее, иначе он мелькает */,lt:{value:new THREE.Vector3(0,1,0)}/* откуда главный свет: солнце или луна */,off:LG,kz:{value:0}/* наледь под буксующей шиной: 0 на простой картинке и телефоне */};
K.uni=s=>{if(LG)return;s.uniforms.uTv=K.tv;s.uniforms.uKl=K.lt};
K.c=(a,b)=>LG?b:a;/* новое на компьютере, старое на телефоне. От колеи там остаются только нулевые заготовки в world.js */
K.fn=LG?'':`uniform float uTv;uniform vec3 uKl;
// старая накатанная колея. x глубина 0..1, y бортик по краю, z наклон поперёк дороги, w место на ширине шины -1..1, плюс это +x мира
vec4 kol_(vec2 q,float fw){float s=q.x<0.?-1.:1.,a=abs(q.x)-1.88,n1=vn(vec2(q.y*.050,s*3.+47.)),n2=vn(vec2(q.y*.083,s*5.+23.)),x1=a+(n1-.5)*.30,x2=a+(n2-.5)*.72,e1=abs(x1)-.74,e2=abs(x2)-.70,a1=abs(e1),a2=abs(e2),k2=.80*smoothstep(.40,.56,n1*.5+n2*.5),
 h1=1.-smoothstep(.140-fw*.5,.205+fw*.8,a1),h2=(1.-smoothstep(.10-fw*.5,.155+fw*.8,a2))*k2,b1=smoothstep(.165,.25,a1)*(1.-smoothstep(.27,.50,a1)),b2=smoothstep(.12,.20,a2)*(1.-smoothstep(.21,.38,a2))*k2,w1=(a1-.176)/(.040+fw),w2=(a2-.130)/(.036+fw),
 g1=(exp(-w1*w1)-.40*smoothstep(.26,.32,a1)*(1.-smoothstep(.36,.50,a1)))*sign(e1)*sign(x1),g2=(exp(-w2*w2)-.40*smoothstep(.20,.25,a2)*(1.-smoothstep(.28,.38,a2)))*sign(e2)*sign(x2)*k2;
 return vec4(max(h1,h2),max(b1*(1.-h2),b2*(1.-h1)),(g1*(1.-h2)+g2*(1.-h1))*s,h1>=h2?e1*sign(x1)*s/.18:e2*sign(x2)*s/.135);}
// отпечаток зимней шины: ёлочка, по краю прямые шашки. x поперёк -1..1, y метры вдоль, f и g след пикселя вдоль и поперёк. Ответ: x гребешок снега из канавки, y его наклон вдоль
vec2 trd_(float x,float y,float f,float g){float ax=abs(x),ph=fract(y*7.5+min(ax,.60)*1.25+(x<0.?.5:0.)),u=abs(ph-.5)*2.,aa=clamp(f*13.,.12,1.),k=smoothstep(.085,.030,f)*uTv*(.35+.65*smoothstep(.0035,.0100,f))/* камера лежит у земли: ёлочка во весь передний план гаснет */,r=smoothstep(.58-aa*.5,.58+aa*.5,u),b=max(0.,1.-abs(u-.58)/(aa*.5+.08))*(ph<.5?-1.:1.);
 float c=max(1.-smoothstep(.05,.13+g,ax),.8*(1.-smoothstep(.03,.10+g,abs(ax-.60))))*smoothstep(.5,.12,g);r*=1.-smoothstep(.90,1.05,ax);return vec2(max(r*k,c*.75)+(1.-k)*.22,b*k*(1.-c));}
`;
// в шейдере земли, до счёта снега: колея в слякоть остаётся прежней, на лежалом снегу своя
K.pre=LG?'':`if(uQ>.5&&as*pf0>.002){kw_=as*pf0*smoothstep(.45,.95,uSn)*smoothstep(.035,.0,vH);if(kw_>.002){kd_=kol_(q,fw);rut*=1.-kw_;}}`;
// после счёта снега: цвет, наклон, наледь и гладкость
K.rut=LG?'':`if(uQ>.5&&as>.002&&uSn>.3){float kn_=smoothstep(.3,.95,uSn)*(1.-hl_);
 // утоптанное: ровное и гладкое; рыхлое посередине полосы и у обочины остаётся матовым
 ks_=as*kn_*clamp(pf0*smoothstep(.60,.22,abs(xr)+(nS-.5)*.55)+pz*(.30+.70*smoothstep(.36,.60,nS)),0.,1.)*(1.-lo_);
 diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.452,.460,.471)*(.93+.14*sc_.z),vec3(.440,.450,.463)*(.82+.36*sc_.z),max(uZd.z,pz)),ks_*.74*sn);nt.xy*=1.-.66*ks_;hS=mix(hS,.5,ks_*.55);
 if(kw_>.002&&(kd_.x>.003||kd_.y>.003)){float kx=kd_.x*kw_,kb=kd_.y*kw_*(.30+.70*smoothstep(.30,.60,L_.z+.25*L_.w)),fz=abs(J_[0].y)+abs(J_[1].y),ki=smoothstep(.40,.66,vn(q*vec2(1.3,.17)+5.)*.75+n1*.25);
  vec2 t_=fz<.085||fw<.091?trd_(kd_.w,q.y,fz,fw*5.5):vec2(.22,0.);/* дальше рисунок всё равно ровно такой, не считаем */
  // дно: прессованный снег, местами выкатан до тёмного льда; в канавках рисунка остался светлый снег
  vec3 kc=mix(vec3(.262,.288,.326),vec3(.098,.124,.164),ki)*(.80+.40*L_.z);kc+=vec3(.165,.171,.178)*t_.x*(1.-.66*ki)*(.55+.9*smoothstep(.35,.65,L_.z));kc*=1.-.42*smoothstep(.15,1.05,kd_.w*uKl.x*1.6);/* тень от стенки */
  diffuseColor.rgb=mix(diffuseColor.rgb,kc,kx*.94);nt.xy=mix(nt.xy,L_.xy*.22,kx);nt.y+=t_.y*.50*kx*(1.-.5*ki);hS=mix(hS,.42+.25*t_.x,kx);iz_=max(iz_,kx*(.22+.60*ki)*uZd.x);ks_*=1.-kx;
  // стенка в тени, бортик из рыхлого снега ловит свет
  {float kv=-kd_.z*uKl.x*1.5;diffuseColor.rgb*=1.+kw_*(max(kv,0.)*.38-max(-kv,0.)*.42-.20*smoothstep(.35,.95,abs(kd_.z)));}diffuseColor.rgb=mix(diffuseColor.rgb,snC_(.60+.45*L_.z)*vec3(1.03,1.02,1.),kb*.80);nt.xy=mix(nt.xy,L_.xy*1.7,kb);hS=mix(hS,.45+.5*L_.z,kb);
  nt.x-=kd_.z*1.05*kw_*smoothstep(75.,16.,vd);kl_=.42*kb-.20*kx;}
 gS_=as*sn*kn_*mix(uZd.x,1.,pz)*(.07+.20*ks_*(1.-.60*pz))*(.35+1.3*smoothstep(.30,.70,sc_.z*.65+nS*.35));/* блеск рвётся о бугорки */}`;
// свет: утоптанное серее рыхлого, на гладком длинный блик солнца или луны
K.lit=LG?'':`if(uQ>.5&&gS_>.001&&vH<.06){/* в яме блеска нет: она должна читаться */float kg=max(ks_,kd_.x*kw_);reflectedLight.indirectDiffuse*=mix(vec3(1.),vec3(1.24,1.05,.83),uNt*(1.-uZd.w)*(1.-uZs.x*.8)*max(kg,.35*as*sn)*(.85-.65*pz));
#if NUM_DIR_LIGHTS>0
 vec3 kn=normalize(vec3(wN_.x*.22,1.,wN_.z*.22)),kv=normalize((vec4(-vViewPosition,0.)*viewMatrix).xyz),kr=reflect(kv,kn),ke=normalize(vec3(kr.x,mix(kr.y,uKl.y,.72),kr.z));float kp=pow(max(dot(ke,uKl),0.),mix(38.,120.,iz_)),kq=reflectedLight.directDiffuse.g/max(diffuseColor.g*directionalLights[0].color.g*max(uKl.y,.12)*.32,1e-3);
 reflectedLight.directDiffuse+=directionalLights[0].color*kp*(gS_*.55+iz_*.50)*smoothstep(.35,.9,kq)*smoothstep(.06,.0,vH)*mix(.38,.24,uNt);
#endif
}`;
// дальняя наледь ловит цвет неба у горизонта
K.far=LG?'':`if(uQ>.5)rf_=max(rf_,(1.-und)*iz_*uSn*.42*pow(1.-nv,5.)*smoothstep(.06,.0,vH));`;
// следы кругами на площади
K.pl=LG?'':`if(tk_>.01){float kc=t_.x>t_.y?1.:0.;vec2 ke=kc>.5?e1:e2;vec2 kt=trd_(((kc>.5?f_.x:f_.y)-.72)/.16,atan(ke.y,ke.x)*(kc>.5?ra_:rb_),fw*1.4,fw*6.);kt_=kt.x*tk_;}`;
// --- свежий след: ленты за колёсами, умножаются на снег под ними, поэтому свет, тени и цветные отсветы у них общие с дорогой
const N=72,NC=8,NT=NC*2+4/* сначала задние колёса Кочки, потом передние, дальше чужие по две */,VN=NT*N*2;let mesh=null,PA,TA,ch=0;const T=[],own=new Array(NC).fill(null),PZ_=[];
const W4=new THREE.Vector3();
function wr(t,i,x,y,z,nx,nz,h,s){const k=(t.o+i%N)*2;for(let e=0;e<2;e++){const g=e?1:-1,a=(k+e)*3,b=(k+e)*4;PA[a]=x+nx*h*g;PA[a+1]=y;PA[a+2]=z+nz*h*g;TA[b]=g;TA[b+1]=t.d;TA[b+2]=s;TA[b+3]=x+nx*h*g-cx(z)}ch=1}
const sS=(t,i,s)=>{const b=(t.o+((i%N)+N)%N)*8;TA[b+2]=TA[b+6]=s};
// h половина ширины ленты вместе с бортиками, s сила 0..1, st шаг точек
function go(t,x,y,z,h,s,st){const dx=x-t.x,dz=z-t.z,l=Math.hypot(dx,dz);if(t.on&&l>4){stop(t)}if(!t.on){t.x=x;t.z=z;t.y=y;t.i=(t.i+1)%N;t.on=1;t.fr=1;wr(t,t.i,x,y,z,1,0,h,0);t.i=(t.i+1)%N;wr(t,t.i,x,y,z,1,0,h,0);guard(t,x,y,z,h);return}
 if(l<.04)return;const nx=dz/l,nz=-dx/l;if(t.fr){t.fr=0;wr(t,t.i-1+N,t.x,t.y,t.z,nx,nz,h,0)}const d0=t.d;t.d+=l;wr(t,t.i,x,y,z,nx,nz,h,s);if(l<st){t.d=d0;return}
 t.x=x;t.z=z;t.y=y;t.i=(t.i+1)%N;wr(t,t.i,x,y,z,nx,nz,h,s);guard(t,x,y,z,h)}
// за головой ленты её же хвост: разрыв и плавное начало
function guard(t,x,y,z,h){wr(t,t.i+1,x,y,z,1,0,h,0);sS(t,t.i+2,0);for(let k=3;k<12;k++){const b=(t.o+(t.i+k)%N)*8;const v=(k-2)/10;if(TA[b+2]>v)TA[b+2]=TA[b+6]=v}}
function stop(t){if(!t.on)return;sS(t,t.i,0);t.on=0;ch=1}
K.build=sc=>{if(LG||mesh)return;const g=new THREE.BufferGeometry(),I=[];PA=new Float32Array(VN*3);TA=new Float32Array(VN*4);for(let q=0;q<NT;q++){const o=q*N;T.push({o,i:0,d:0,x:0,y:0,z:0,on:0,fr:0});for(let i=0;i<N;i++){const a=(o+i)*2,b=(o+(i+1)%N)*2;I.push(a,b,a+1,a+1,b,b+1)}}
 for(const[n,a,z]of[['position',PA,3],['aT',TA,4]]){const b=new THREE.BufferAttribute(a,z);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,b)}g.setIndex(I);
 mesh=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,extensions:{derivatives:true},
  // кадр умножаем; в альфе у дороги лежит блеск, его не трогаем
  blending:THREE.CustomBlending,blendSrc:THREE.DstColorFactor,blendDst:THREE.ZeroFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,
  uniforms:{fd:{value:.004},sn:{value:0},uTv:K.tv,uKl:K.lt,li:{value:new THREE.Vector2()}},
  vertexShader:'attribute vec4 aT;varying vec4 vT;varying float vZ,vD;void main(){vT=aT;vZ=position.z;vec4 v=viewMatrix*vec4(position,1.);vD=length(v.xyz);gl_Position=projectionMatrix*v;}',
  fragmentShader:GL+K.fn+`uniform float fd,sn;uniform vec2 li;varying vec4 vT;varying float vZ,vD;void main(){float s=vT.z*sn;if(s<.01)discard;float x=vT.x,ax=abs(x),fx=fwidth(x),fz=fwidth(vT.y),pz=smoothstep(3881.,3891.,vZ)*(1.-smoothstep(4009.,4019.,vZ)),u=abs(vT.w),as=1.-smoothstep(5.2,5.8,u-18.*pz);
   vec4 k=u<5.6&&pz<.99?kol_(vec2(vT.w,vZ),fx*.15)*(1.-pz):vec4(0.);float in_=1.-smoothstep(.58-fx*.5,.68+fx,ax),bm=smoothstep(.62,.76,ax)*(1.-smoothstep(.80,1.,ax));vec2 t=trd_(x/.64,vT.y,fz,fx*1.5);float cr=vn(vec2(vT.w,vZ)*9.);t*=.50+.75*smoothstep(.22,.62,cr);
   // на старой тёмной колее свежий след светлее, на утоптанном снегу чуть темнее; рисунок чёткий
   float f=mix(.76,1.34,k.x)*(1.+mix(.42,.46,k.x)*t.x+t.y*.18);f*=1.-.20*in_*smoothstep(.25,.62,-x*li.x*1.5);f=mix(1.,f,in_);f+=bm*(.20+.24*sign(x)*li.x)*(.4+1.1*cr)*(1.-.4*k.y);f=mix(1.,f,s*as*exp(-vD*vD*fd*fd)*smoothstep(80.,45.,vD));gl_FragColor=vec4(vec3(f),1.);}`}));
 mesh.frustumCulled=false;mesh.renderOrder=.5;mesh.matrixAutoUpdate=false;sc.add(mesh);K.mesh=mesh};
K.reset=()=>{if(!mesh)return;for(const t of T){t.on=0;t.d=0}TA.fill(0);own.fill(null);mesh.geometry.attributes.aT.needsUpdate=true};
K.step=()=>{const c=car,v=Math.abs(c.speed);K.tv.value=1-.72*sst(5,19,v);K.lt.value.copy(SUND);if(!mesh)return;const on=post.q>0&&WX.snow>.45;K.kz.value=post.q>0?WX.snow:0;mesh.visible=on;if(!on){for(const t of T)stop(t);return}
 const u=mesh.material.uniforms;u.fd.value=scene.fog.density;u.sn.value=sst(.45,.95,WX.snow);u.li.value.x=clamp(SUND.x*1.4,-1,1);/* лента идёт почти вдоль z: её правый край смотрит туда же, куда ось x */ch=0;
 // Кочка: задние колёса всегда, передние только в заносе, иначе рисунки лягут друг на друга
 {const a=v>2?Math.abs(Math.sin(Math.atan2(c.v.x,c.v.z)-(c.yaw||0))):0;c.wheels.forEach((w,i)=>{const t=T[(i+2)%4];if(!w.on||w.off>.4||(i<2&&a<.07)){stop(t);return}go(t,w.P.x,w.P.y+.012,w.P.z,.150,(i<2?.7:1)*(1-.7*sst(1.2,3.5,Math.abs(w.lat||0))),.55)})}
 // чужие машины: восемь ближних
 const z=c.pos.z;for(let i=0;i<NC;i++){const t=own[i];if(t&&(!t.on||!t.g.visible||Math.abs(t.z-z)>105)){stop(T[4+i*2]);stop(T[5+i*2]);own[i]=null}}
 for(const t of traffic){if(!t.g.visible||t.park||Math.abs(t.z-z)>90||Math.abs(t.v||0)<1)continue;let i=own.indexOf(t);if(i<0){i=own.indexOf(null);if(i<0)continue;own[i]=t}const uu=Math.abs(t.x-cx(t.z)),ok=uu<5.4||plaza(t.z)>.9&&uu<22;
  const big=t.kind==='truck'||t.kind==='bus'||t.kind==='tractor',w=t.hw*(big?.80:.84),h=big?.215:.150;for(let e=0;e<2;e++){const q=T[4+i*2+e];if(!ok){stop(q);continue}W4.set(e?w:-w,.012,-t.hl*(t.dir&&big?.62:.56)).applyQuaternion(t.g.quaternion).add(t.g.position);go(q,W4.x,W4.y,W4.z,h,t.free||t.path?.6:1,.95)}}
 let m=2;for(let q=2;q<NT;q++)if(T[q].d>0&&Math.abs(T[q].z-z)<140)m=q+1;mesh.geometry.setDrawRange(0,m*N*6);
 if(ch){mesh.geometry.attributes.position.needsUpdate=true;mesh.geometry.attributes.aT.needsUpdate=true}};
return K})();
