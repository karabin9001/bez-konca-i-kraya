// «Бабушкин шиномонтаж» у пит-стопов: гараж с открытыми воротами и светом внутри. Модель своя, из Blender (scan/masterskaya.js, _d краска, _e свет; исходники w14/lyudi/blend/mast.py). window.MAST
// Одна сетка и один материал на три пит-стопа: разные только краска стен, вывеска, ценники и мелочь (часть 1 занавески, 2 лёд, 3 обрезки моста). Стоит за забором и в стороне: проезд прежний.
window.MAST=typeof SCAN==='undefined'||!SCAN.masterskaya?null:(()=>{
const D=SCAN.masterskaya,T={},TXM={},V=[];let sd=17;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;// свой жребий, общий RND не трогаем
const bin=(s,C)=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new C(a.buffer)};
for(const m of'de'){const t=TXM[m]=new THREE.Texture();t.encoding=THREE.sRGBEncoding;t.anisotropy=4;const c=document.createElement('canvas');c.width=c.height=2;const x=c.getContext('2d');x.fillStyle=m==='d'?'#6b6258':'#120a04';x.fillRect(0,0,2,2);t.image=c;t.needsUpdate=true;
  const im=new Image(),ok=()=>{t.image=im;t.needsUpdate=true;t.up_=1};im.src=`scan/${typeof LEGKO!=='undefined'&&LEGKO?'m/':''}masterskaya_${m}.jpg`;im.decode?im.decode().then(ok,()=>{im.onload=ok}):im.onload=ok}
let tr=0;const send=()=>{const R=window.GAME&&GAME.R,t=R&&Object.values(TXM).find(t=>t.up_===1);if(t){t.up_=2;R.initTexture(t)}if(++tr<240&&Object.values(TXM).some(t=>t.up_!==2))setTimeout(send,200)};setTimeout(send,540);

// стены, наличники, ворота
const TON=[null,['#6fc2ae','#fff6e4','#c8473c'],['#8fc4f2','#eef7ff','#5c97d6'],['#f0bd45','#4a4a4c','#a9adb2']];
const TXT=[null,
 {bg:'#a3171c',fg:'#fff3dc',ed:'#ffd27a',n:'БАБУШКИН ШИНОМОНТАЖ',h:'ЦЕНЫ КАК ДЛЯ ВНУКА',l:[['Подкачать','40'],['Подковать','400'],['Пожалеть','2 пирожка'],['Поругать','бесплатно']],c:['ЧАЙ ДАРОМ','жалобы по 100']},
 {bg:'#123f78',fg:'#eaf6ff',ed:'#9fd4ff',n:'ТЕХОСМОТР ПОСОХОМ',h:'ПРЕЙСКУРАНТ МОРОЗА',l:[['Заморозить','сразу'],['Разморозить','к маю'],['Талон','на слово'],['Снеговику','даром']],c:['ЧАЙ СО ЛЬДОМ','другого нет']},
 {bg:'#d98a12',fg:'#17130c',ed:'#17130c',n:'МОСТА НЕТ, ЛИФТ ЕСТЬ',h:'ЗАПЧАСТИ С МОСТА',l:[['Болт','90'],['Лифт вверх','500'],['Лифт вниз','сам'],['Сам мост','уточняйте']],c:['ЧАЙ ИЗ КАСКИ','каску вернуть']}];
const FN='"Sofia Sans Extra Condensed","Arial Narrow",Arial,sans-serif';
// лист 768х512: сверху вывеска 768х118, слева ценник 460х394, справа листок на столе 300х140
const PX=typeof LEGKO!=='undefined'&&LEGKO?.625:1;/* телефону лист поменьше */const sheet=o=>canvasTex(768*PX,512*PX,g=>{g.scale(PX,PX);const F=(s,x,y,px,w,c,al='center')=>{g.font=`900 ${px}px ${FN}`;g.textAlign=al;g.textBaseline='middle';g.fillStyle=c;const k=Math.min(1,w/g.measureText(s).width);g.save();g.translate(x,y);g.scale(k,1);g.fillText(s,0,0);g.restore()};
  g.fillStyle=o.bg;g.fillRect(0,0,768,118);g.strokeStyle=o.ed;g.lineWidth=6;g.strokeRect(6,6,756,106);F(o.n,384,63,96,716,o.fg);
  g.fillStyle='#fbf3df';g.fillRect(0,118,460,394);g.fillStyle=o.bg;g.fillRect(0,118,460,78);F(o.h,230,160,62,430,o.fg);o.l.forEach(([a,b],i)=>{const y=234+i*76;F(a,18,y,60,b.length>8?200:270,'#1d1a16','left');F(b,442,y,60,b.length>8?212:150,'#b3151b','right');g.fillStyle='#cdbf9c';g.fillRect(14,y+36,432,3)});
  g.fillStyle='#fffaf0';g.fillRect(464,118,304,144);F(o.c[0],616,165,62,280,'#b3151b');F(o.c[1],616,222,48,280,'#1d1a16')});
const pl=(w,h,x0,y0,x1,y1)=>{const g=new THREE.PlaneGeometry(w,h),u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,lerp(x0,x1,u.getX(i))/768,1-lerp(y1,y0,u.getY(i))/512);return g};
let G0=null,MT=null;
function geo(k){if(!G0){const p=bin(D.p,Int16Array),m=bin(D.m,Int8Array),P=new Float32Array(D.n*3),Q=new Int8Array(D.n*4);for(let i=0;i<D.n;i++)for(let c=0;c<3;c++){P[i*3+c]=p[i*3+c]/D.k;Q[i*4+c]=m[i*3+c]}G0={p:new THREE.BufferAttribute(P,3),m:new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(Q,4),3,0,true),u:new THREE.BufferAttribute(bin(D.u,Uint16Array),2,true),t:bin(D.t,Uint8Array),i:bin(D.i,Uint16Array)}}
  const g=new THREE.BufferGeometry(),c=new Uint8Array(D.n*3),C=TON[k].map(h=>new THREE.Color(h).convertSRGBToLinear());for(let i=0;i<D.n;i++){const t=G0.t[i];if(t){const q=C[t-1];c[i*3]=q.r*255;c[i*3+1]=q.g*255;c[i*3+2]=q.b*255}else c[i*3]=c[i*3+1]=c[i*3+2]=255}
  g.setAttribute('position',G0.p);g.setAttribute('normal',G0.m);g.setAttribute('uv',G0.u);g.setAttribute('color',new THREE.BufferAttribute(c,3,true));const n=D.c,o=[0,n[0],n[0]+n[1],n[0]+n[1]+n[2]][k],I=new Uint16Array(n[0]+n[k]);I.set(G0.i.subarray(0,n[0]));I.set(G0.i.subarray(o,o+n[k]),n[0]);g.setIndex(new THREE.BufferAttribute(I,1));g.boundingSphere=new THREE.Sphere(new V3(0,1.8,-1.8),6.4);g.boundingBox=new THREE.Box3(new V3(-5.6,-.9,-6),new V3(5.2,5.6,3));return g}
// снег на крыше и стопках, внутри гаража сухо
const mat=()=>MT||(MT=std({map:TXM.d,emissiveMap:TXM.e,emissive:0xffffff,emissiveIntensity:1,vertexColors:true,roughness:.86,metalness:0,snow:'(abs(vAirP.x)<3.2&&vAirP.z<.35&&vAirP.y<4.2||abs(vAirP.x)<.7&&vAirP.z<1.4&&vAirP.y<.2?0.:.95)'}));

// k пит-стоп; кто: гости и хозяйка. Группа стоит началом на пороге, лицом +z
T.make=k=>{const g=new THREE.Group(),m=new THREE.Mesh(geo(k),mat());m.castShadow=m.receiveShadow=true;m.name='masterskaya';g.add(m);const t=sheet(TXT[k]),b=new THREE.Mesh(merge([pl(4.7,.72,0,0,768,118).translate(0,3.60,.80),pl(1.40,1.20,0,118,460,512).rotateY(.18).translate(-4.544,1.62,.316),pl(.92,.43,464,118,768,262).translate(3.62,.50,2.765)]),std({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.42,roughness:.8,snow:0}));g.add(b);
  const L=[];// на подъёмнике: корова, снеговик, лебедь из покрышки
  const put=(o,x,y,z,ry,s=1)=>{o.position.set(x,y,z);o.rotation.y=ry;o.scale.setScalar(s);g.add(o);return o};
  if(k===1)L.push(put(SCULPT.cow(),0,1.0,-2.2,.75,.85));else if(k===2)put(NYP.snowman(1),0,1.0,-2.2,.1,.85);else put(PROPS.swan(),0,1.02,-2.0,2.0,1.6);
  const who=(n,x,z,ry,md)=>{const q=MAN_(n,()=>SCULPT.babushka(1));put(q,x,0,z,ry);const o={g:q,who:1,an:{mode:md,t:x*3+9,speed:0}};L.push(o);return o};
  if(k===1)who('sid',2.62,2.75,.05,'sit');else who('mas',1.15,1.05,-.1,'wave');if(k===3)who('ryb',-1.2,1.5,.35,'stand');
  const s={k,g,L:L.map(o=>o.g?o:{g:o,an:{mode:'stand',t:2,speed:0}}),a:0,b:0};V[k]=s;return g};
const v=new V3();
// хозяева стоят на снегу, а не на уровне порога
T.ground=k=>{const s=V[k];if(!s)return;s.g.updateWorldMatrix(true,false);const e=s.g.matrixWorld.elements;for(const o of s.L)if(o.who){v.set(o.g.position.x,0,o.g.position.z).applyMatrix4(s.g.matrixWorld);o.g.position.y=height(v.x,v.z)-e[13]}};
// пар от самовара, дым из трубы, хозяева
T.step=(k,dt)=>{const s=V[k];if(!s)return;const g=s.g,e=g.matrixWorld.elements,d=Math.hypot(cam.position.x-e[12],cam.position.z-e[14]);if(d>130)return;for(const o of s.L){o.an.t+=dt;o.g.userData.update&&o.g.userData.update(dt,o.an)}
  const f=.62/Math.max(.34,U.lv.value);if((s.a-=dt)<0&&d<55){s.a=.28;v.set(3.58,1.72,2.3).applyMatrix4(g.matrixWorld);emit(v.x,v.y,v.z,(rn()-.5)*.2,.55+.3*rn(),(rn()-.5)*.2,.80*f,.85*f,.94*f,.15,.06,1.5,-.2,.32)}
  if((s.b-=dt)<0){s.b=.42;v.set(-2.2,4.85,-3.4).applyMatrix4(g.matrixWorld);emit(v.x,v.y,v.z,.25+.3*rn(),1.0+.4*rn(),(rn()-.5)*.3,.42*f,.44*f,.50*f,.22,.16,3.2,-.10,.55)}};
// прячет деревья, траву и забор на месте мастерской, возвращает их, когда она уехала
T.clear=(o,on)=>{if(o.on===on)return;o.on=on;const O=new THREE.Matrix4().makeScale(0,0,0);if(!on){for(const h of o.hid||[])if(h.s)h.s.x=h.x;else if(h.m){h.m.setMatrixAt(h.i,h.M);h.m.instanceMatrix.needsUpdate=true}else h.p.add(h.o);o.hid=[];return}
  o.hid=[];const g=o.g;g.updateWorldMatrix(true,false);const I=g.matrixWorld.clone().invert(),N=new THREE.Matrix4(),z0=g.matrixWorld.elements[14],bad=(x,y,z)=>{v.set(x,g.matrixWorld.elements[13],z).applyMatrix4(I);return Math.abs(v.x)<6.8&&v.z>-6.6&&v.z<3.2},way=(x,z)=>{v.set(x,g.matrixWorld.elements[13],z).applyMatrix4(I);return Math.abs(v.x)<5.2&&v.z>=3.2&&v.z<12.5&&Math.abs(x-cx(z))>7.4};/* перед воротами чисто: ни забора, ни ёлок */
  for(const q of chunks){if(q.s0+CH<z0-16||q.s0>z0+16)continue;for(const m of q.inst||[]){let c=0;for(let i=0;i<m.count;i++){m.getMatrixAt(i,N);const e=N.elements;if(Math.abs(e[14]-z0)<16&&e[0]**2+e[1]**2+e[2]**2>1e-6&&(bad(e[12],0,e[14])||way(e[12],e[14]))){o.hid.push({m,i,M:N.clone()});m.setMatrixAt(i,O);c=1}}if(c)m.instanceMatrix.needsUpdate=true}
    for(const p of[...q.props||[]])if(p.position&&Math.abs(p.position.z-z0)<12&&p.parent&&bad(p.position.x,0,p.position.z)){o.hid.push({o:p,p:p.parent});p.parent.remove(p)}}
  for(const s of solids)if(Math.abs(s.z-z0)<16&&!s.ny&&s.k!=='post'&&way(s.x,s.z)){o.hid.push({s,x:s.x});s.x+=5e4}car.near.length=0};
T._={V,TXM,TXT,get mat(){return mat()}};return T})();
