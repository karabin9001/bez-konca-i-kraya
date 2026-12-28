// Обклейки. window.NAKL: двигатель (атлас, плёнка в шейдере, накатка на пит-стопе) и рисунки «Пламя» и «Хохлома». Договор для других рисунков: w14/nakl40/DVIZHOK.md
// Рисунок живёт сразу в видеокарте: рисуем по одному полю за кадр на маленьком холсте и досылаем в атлас, поэтому кадр не дёргается. Готовых атласов два-три, пит-стоп берёт заранее нарисованный.
window.NAKL=(()=>{
const N={R:[],ink:'#e9e6da',paint:'#a3190f',pp:'#a3190f|0',dver:'#8e1c17',inkD:'#e9e6da',on:0,ms:0,max:0},LOW=N.low=typeof LEGKO!=='undefined'&&LEGKO,A=438,SZ=LOW?(typeof LGN!=='undefined'&&LGN?512:1024):2048,SM=SZ>>1;
// поле, борт, угол поля x0 y0, размер, место в атласе, лежит ли на боку. Всё в сантиметрах
const FL=[['side',0,8,-40,356,124,1,1,0],['side',1,8,-40,356,124,1,127,0],['top',0,44,0,320,170,1,253,0],['front',0,1,2,168,72,359,1,1],['back',0,3,-40,164,114,323,253,1]];

// ================= ПОМОЩНИКИ РИСУНКА
let q_=7;const seed=k=>{q_=k};N.rnd=()=>(q_=q_*16807%2147483647)/2147483647;
const lum=p=>parseInt(p.slice(1,3),16)*.3+parseInt(p.slice(3,5),16)*.6+parseInt(p.slice(5),16)*.1,FONT='"Sofia Sans Extra Condensed","Arial Narrow",sans-serif';
N.M=(f,g=.59,h=.5)=>`rgb(${f*255|0},${g*255|0},${Math.round(h*256)})`;
N.text=(g,m,t,x,y,cm,col,font,w=800)=>{g.save();g.translate(x,y);g.scale(m?-.1:.1,.1);g.font=`${w} ${cm*10}px ${font||FONT}`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;g.fillText(t,0,0);g.restore()};
N.cara=(g,x1,y1,x2,y2,s=.35)=>{const a=Math.atan2(y2-y1,x2-x1),c=-Math.sin(a)*s/2,d=Math.cos(a)*s/2,mx=x1+(x2-x1)*.35+c*2,my=y1+(y2-y1)*.35+d*2;g.save();g.globalCompositeOperation='destination-out';g.beginPath();g.moveTo(x1,y1);g.quadraticCurveTo(mx+c,my+d,x2,y2);g.quadraticCurveTo(mx-c,my-d,x1,y1);g.fill();g.restore()};
N.ugol=(g,x,y,a,s,back='#c9ccc8')=>{g.save();g.translate(x,y);g.rotate(a);const w=s*.86;g.globalCompositeOperation='destination-out';g.beginPath();g.moveTo(-1.5,-.6);g.lineTo(s,-w);g.quadraticCurveTo(s*.92,0,s*1.02,w);g.lineTo(-1.5,.6);g.fill();g.globalCompositeOperation='source-over';
  g.fillStyle='rgba(0,0,0,.42)';g.beginPath();g.moveTo(s,-w);g.quadraticCurveTo(s*1.9,-w*.1,s*1.75,w*.45);g.quadraticCurveTo(s*1.35,w*.95,s*1.02,w);g.fill();
  const G=g.createLinearGradient(s*.9,0,s*1.7,0);G.addColorStop(0,'#83867f');G.addColorStop(.28,'#f1f2ec');G.addColorStop(.6,back);G.addColorStop(1,'#a4a7a1');g.fillStyle=G;g.beginPath();g.moveTo(s,-w);g.quadraticCurveTo(s*1.62,-w*.18,s*1.58,w*.12);g.quadraticCurveTo(s*1.3,w*.62,s*1.02,w);g.quadraticCurveTo(s*.92,0,s,-w);g.fill();g.restore()};
N.puz=(g,x,y,r)=>{g.save();g.globalCompositeOperation='lighter';const G=g.createRadialGradient(x-r*.1,y-r*.1,0,x,y,r);G.addColorStop(0,'rgb(0,20,95)');G.addColorStop(.55,'rgb(0,14,66)');G.addColorStop(1,'rgb(0,0,0)');g.fillStyle=G;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.restore()};
// общий износ: царапины там, где их ставит жизнь
const wear=(g,f)=>{if(f==='side'){for(const[a,b,c,d]of[[166,20,184,22.5],[167,22,178,23.6],[262,46,271,43],[126,58,133,54],[236,66,215,69]])N.cara(g,a,b,c,d,.34);g.save();g.globalCompositeOperation='destination-out';g.beginPath();for(let i=0;i<26;i++){const x=134+N.rnd()*128,y=71+N.rnd()*11,r=.12+N.rnd()*.32;g.moveTo(x+r,y);g.arc(x,y,r,0,7)}g.fill();g.restore()}
  if(f==='back'){N.cara(g,99,24,112,26.5,.34);N.cara(g,70,27,60,25,.3)}if(f==='top'){N.cara(g,300,52,319,49,.36);N.cara(g,306,55,317,53.5,.28)}},
 wearM=(g,f)=>{if(f==='side')for(const[x,y,r]of[[214,41,1.5],[217.5,43,1],[131,22,1.3],[255,33,1.2]])N.puz(g,x,y,r);if(f==='back')for(const[x,y,r]of[[118,24,1.3],[121,25.6,.8]])N.puz(g,x,y,r);if(f==='top')for(const[x,y,r]of[[322,121,1.6],[326,124,1]])N.puz(g,x,y,r)};
/* p: цвет кузова и через черту, в цвет ли дверь с багажником: с разборки они красные, буквам на них нужна своя краска */const env=p=>{const[a,d]=p.split('|'),k=c=>lum(c)>120?'#17191c':'#e9e6da';N.pp=p;N.paint=a;N.ink=k(a);N.dver=d==='0'?'#8e1c17':a;N.inkD=k(N.dver)},idx={side:1,top:2,front:3,back:4};
function field(g,n,f,m,mat){const r=N.R[n];if(!r)return;seed(7+n*131+idx[f]*977);g.save();if(!mat){r[f]&&r[f](g,m);g.restore();g.save();seed(99+idx[f]);wear(g,f)}else{g.fillStyle='rgb(0,150,128)';g.fillRect(-10,-50,400,240);r.mat&&r.mat(g,f,m);g.restore();g.save();wearM(g,f)}g.restore()}
// плоский лист со всеми полями: для мастеров и проверки
N.list=(n,k=2,mat)=>{env(N.pp);const c=document.createElement('canvas');c.width=377*k;c.height=(134*3+172)*k|0;const g=c.getContext('2d');g.fillStyle=N.paint;g.fillRect(0,0,c.width,c.height);const L=[['side',0,1,40,0],['side',1,1,174,0],['top',0,1,270,0],['front',0,1,441,0],['back',0,190,481,0]];for(const[f,m,x,y]of L){g.save();g.setTransform(k,0,0,k,x*k,y*k);const w=f==='side'||f==='top'?375:170,t=f==='side'||f==='back'?-40:0,h=f==='top'?170:94;g.beginPath();g.rect(0,t,w,h-t);g.clip();field(g,n,f,m,mat);g.restore()}return c};
// вид сбоку для кнопки: кузов силуэтом, рисунок поверх
N.icon=(n,w=132,h=56)=>{const c=document.createElement('canvas');c.width=w*2;c.height=h*2;const g=c.getContext('2d'),k=Math.min(w*2/372,h*2/144);g.setTransform(k,0,0,k,w-187*k,h+ -22*k);const P=new Path2D('M10 34 L18 12 L44 -38 Q50 -44 62 -45 L205 -45 Q213 -44 218 -39 L250 10 L262 9 L340 13 Q358 16 361 24 L361 62 L344 62 A37 37 0 0 0 270 74 L268 83 L128 83 L125 74 A37 37 0 0 0 51 66 L20 66 L18 40 Z');
  g.save();g.clip(P);g.fillStyle=N.paint;g.fillRect(0,-50,380,150);seed(7+n*131+977);N.R[n]&&N.R[n].side(g,0);g.fillStyle='rgba(0,0,0,.16)';g.fillRect(0,62,380,30);g.restore();g.fillStyle='#1b2127';g.fill(new Path2D('M63 4 L73 -30 Q76 -34 84 -34 L140 -34 L143 -30 L143 7 L68 7 Z M151 -34 L200 -34 L212 -26 L232 7 L151 7 Z'));g.fillStyle='#101214';for(const x of[88,307]){g.beginPath();g.arc(x,73,34,0,7);g.fill()}g.fillStyle='#9a9c9a';for(const x of[88,307]){g.beginPath();g.arc(x,73,19,0,7);g.fill()}g.fillStyle='#22262a';g.fillRect(6,54,38,10);g.fillRect(340,54,32,10);return c};

// ================= АТЛАСЫ: {key,n,c,m}, рисуем по полю за кадр
const SL=[],MAXS=LOW?2:3;let job=null,want={n:0,p:N.pp,key:''},shown=null,pre=[],cv=null,src=null,age=0;
const F=()=>car.fin,keyOf=(n,p)=>N.R[n]?n+(N.R[n].kr?p:''):'',ren=()=>window.GAME&&GAME.R;
const tex=(s,pm)=>{const t=new THREE.DataTexture(null,s,s,THREE.RGBAFormat);t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;t.anisotropy=LOW?2:8;t.premultiplyAlpha=pm;t.flipY=false;t.unpackAlignment=4;t.needsUpdate=true;return t};
function piece(s,n,i,mat){const R=ren(),k=(mat?SM:SZ)/A,[f,m,x0,y0,w,h,ax,ay,r]=FL[i],W=r?h:w,H=r?w:h,X=Math.max(0,Math.floor((ax-1)*k)),Y=Math.max(0,Math.floor((ay-1)*k)),S=mat?SM:SZ,pw=Math.min(S-X,Math.ceil((W+2)*k)),ph=Math.min(S-Y,Math.ceil((H+2)*k));
  if(!cv){cv=document.createElement('canvas');cv.__keep=1;src={image:cv}}cv.width=pw;cv.height=ph;const g=cv.getContext('2d');g.setTransform(k,0,0,k,-X,-Y);if(r)g.transform(0,1,1,0,ax-y0,ay-x0);else g.translate(ax-x0,ay-y0);g.beginPath();g.rect(x0-1,y0-1,w+2,h+2);g.clip();field(g,n,f,m,mat);
  const t=mat?s.m:s.c;t.generateMipmaps=i===FL.length-1;R.copyTextureToTexture({x:X,y:Y},src,t);t.generateMipmaps=false}
const slot=now=>{const keep=s=>s===shown||s.key&&(s.key===want.key||pre.some(n=>keyOf(n,want.p)===s.key));let s=SL.find(s=>!s.key)||SL.filter(s=>!keep(s)).sort((a,b)=>a.t-b.t)[0];if(!s&&SL.length<MAXS){s={key:'',t:0,c:tex(SZ,true),m:tex(SM,false)};SL.push(s)}/* просят сейчас, а всё занято запасом для пит-стопа: запас подвинется */if(!s&&now)s=SL.filter(s=>s!==shown).sort((a,b)=>a.t-b.t)[0];return s};
function begin(n,p){const s=slot(keyOf(n,p)===want.key);if(!s)return false;s.key='';job={s,n,p,key:keyOf(n,p),i:0};return true}
function stepJob(){const a=performance.now(),j=job,o=N.pp;env(j.p);piece(j.s,j.n,j.i>>1,j.i&1);env(o);if(++j.i>=FL.length*2){j.s.key=j.key;j.s.n=j.n;j.s.t=++age;job=null}const d=performance.now()-a;N.ms+=d;N.max=Math.max(N.max,d)}
const find=k=>SL.find(s=>s.key&&s.key===k);
// цвет кузова под сплошной плёнкой. Красная дедова (GARAGE BASE) это рисунок как задуман: чёрный лак у хохломы, красный ковёр. Любая другая краска встаёт на место фона
const kras=n=>{const f=F(),q=N.R[n]&&N.R[n].fon,p=want.p.split('|')[0],h=(c,i)=>parseInt(c.slice(1+i*2,3+i*2),16)/255;if(!f.uNp)return;if(!q||p==='#a3190f'){f.uNp.value.w=0;return}f.uNp.value.set(h(p,0),h(p,1),h(p,2),q[1]);f.uNb.value.set(h(q[0],0),h(q[0],1),h(q[0],2),q[2]&&lum(p)>120?1:0)};
// поставить готовый
let roll=0,rT=0;function put(s){const f=F(),was=shown;shown=s;s.t=++age;f.uDc.value=s.c;f.uDm.value=s.m;f.uNk.value.x=1;N.on=s.n;kras(s.n);if(window.PIT&&PIT.on&&(!was||was.n!==s.n)){roll=1e-4;rT=1.5;f.uNk.value.y=5}else if(!roll)f.uNk.value.y=1000}
// номер и цвет кузова. Готового нет: рисуем по полю за кадр, прежний рисунок пока на месте
N.set=(n,p,d)=>{p+=d?'|1':'|0';want={n,p,key:keyOf(n,p)};env(p);if(!want.key){shown=null;N.on=0;roll=0;if(car.fin.uNk){F().uNk.value.x=0;F().uNk.value.y=1000}return}const s=find(want.key);if(s){s!==shown?put(s):kras(s.n);return}if(job&&job.key!==want.key)job=null};
N.fresh=()=>{for(const s of SL)s.key='';job=null};// шрифты догрузились: рисуем заново
/* видеокарту отобрали и вернули (телефон уходил в другое приложение, ноутбук спал): атласы живут только в ней, поэтому рисуем нужный сразу, остальные по полю за кадр. Иначе машина чёрная до конца заезда */
N.back=()=>{N.fresh();if(!want.key||!car.fin||!car.fin.uNk||!begin(want.n,want.p))return;while(job)stepJob();const s=find(want.key);if(s)put(s)};let ear=0;
N.pre=a=>{pre=a||[]};N.ready=n=>!!find(keyOf(n,want.p));N.busy=()=>!!job;N.slots=SL;
N.nakat=(t=1.5)=>{roll=1e-4;rT=t};
let fr=0,RL=null,wr=0;N.tick=()=>{const dt=state==='pause'?0:clamp(typeof ORB==='object'&&ORB.r||0,0,.1);/* на остановке игра почти стоит, а катят в настоящем времени */if(!ren()||!car.fin||!car.fin.uNk)return;if(!ear){ear=1;ren().domElement.addEventListener('webglcontextrestored',N.back)/* после three: он первым поднимает своё */}fr++;if(!job){if(want.key&&!find(want.key))begin(want.n,want.p);else for(const n of pre)if(keyOf(n,want.p)&&!find(keyOf(n,want.p))){begin(n,want.p);break}}
  if(job&&(job.key===want.key||fr%(state==='play'?6:2)===0))stepJob()
  const s=want.key&&find(want.key);if(s&&s!==shown)put(s);
  const u=F().uNk.value;if(roll){roll=Math.min(1,roll+dt/rT);const e=roll<.5?2*roll*roll:1-2*(1-roll)*(1-roll);u.y=4+366*e;if(RL)for(const o of RL){o.visible=!(window.PIT&&PIT.on&&PIT._.short);/* бегом бабушки не выходят, и рулону одному висеть незачем */o.scale.setScalar(1);o.position.z=(u.y-193)/100;o.rotation.y=u.y*.22}if(typeof emit==='function'&&roll<1&&fr%2){const z=(u.y-195)/100,sd=fr&2?1:-1;_nv.set(sd*.84,.1+N.rnd()*.4,z).applyQuaternion(car.q).add(car.pos);emit(_nv.x,_nv.y,_nv.z,(N.rnd()-.5)*.8,.4+N.rnd(),(N.rnd()-.5)*.8,.9,.95,1,.7,.012+N.rnd()*.02,.5,3,.1)}if(roll>=1){roll=0;u.y=1000}}
  if(!roll&&RL&&(RL[0].visible||wr<6)){const v=wr<6&&fr>2;if(v)wr++;/* шейдер рулона собирается пылинкой ещё в меню */for(const o of RL){o.visible=v;o.scale.setScalar(v?.002:1);if(v)o.position.z=0}}
  u.w=typeof WX==='object'?1-clamp(WX.dark||0,0,1):0;/* днём плёнка сама не светится и белое чуть темнее, иначе солнце выжигает надписи */u.z+=((shown?1:0)-u.z)*Math.min(1,dt*2.5)};
const _nv=new THREE.Vector3();N.rolling=()=>roll;
// бабушки с пит-стопа: пока ставят колёса, подходят к корме, по выбору катят плёнку вдоль бортов к носу и возвращаются к забору
N.baba=(m,h)=>{const g=m.g;if(!PIT.on)m.nk=0;if(!m.nh)m.nh=[g.position.x,g.position.z,g.rotation.y,0,0];const H=m.nh,on=PIT.on===1&&PIT._.stock&&!PIT.edut/* дорогу переходят, когда машины проехали */&&!PIT._.short/* второй раз всё бегом и камера близко: катится само, бабушки машут от забора */,sd=m.u>0?1:-1,a=H[3];H[3]=clamp(a+(on?h/(PIT.byli?1.75:2.9)/* пропускали машину: догоняют */:-h/3.4),0,1);if(!H[3]&&!a){if(H[4]){H[4]=0;g.position.set(H[0],base(H[1],m.u),H[1]);g.rotation.y=H[2]}return}
 const c=car,u=c.fin.uNk.value,want=on?(roll?(u.y-233)/100:N.on&&PIT._.pick[1]?1.62:-2.3):H[4]||-2;H[4]=roll?want:(H[4]||-2)+clamp(want-(H[4]||-2),-h*3,h*3);const k=H[3]*H[3]*(3-2*H[3]),x=sd*1.36,s=Math.sin(c.yaw),q=Math.cos(c.yaw);if(on||H[5]===undefined){H[5]=c.pos.x+x*q+H[4]*s;H[6]=c.pos.z-x*s+H[4]*q}
 const X=lerp(H[0],H[5],k),Z=lerp(H[1],H[6],k),mv=roll||k>.001&&k<.999?1:0;H[7]=(H[7]||0)+h*11;g.position.set(X,base(Z,X-cx(Z))+Math.abs(Math.sin(H[7]))*.05*mv,Z);m.nk=roll?k:Math.max(0,(m.nk||0)-h*3);g.rotation.y=lerp(H[2],c.yaw-sd*lerp(1.5708,.84,m.nk),k)};
// руки поверх обычной позы: обе ладони на рулоне, верхняя и нижняя, корпус чуть вперёд, голова глядит на плёнку
N.ruki=m=>{const k=m.nk||0,B=m.g.userData.bones;if(k<.01||!B)return;const w=.10*Math.sin(m.nh[7]*.9),P=[[1.28+w,-.10,0,.30,.34],[1.02-w,-.10,0,.42,.34]];for(const l of[1,0]){const s=l?1:-1,a=B[l?4:6],e=B[l?5:7],q=P[l?0:1];a.rotation.set(lerp(a.rotation.x,-q[0],k),lerp(a.rotation.y,-s*q[2],k),lerp(a.rotation.z,s*q[1],k));e.rotation.set(lerp(e.rotation.x,-q[3],k),lerp(e.rotation.y,-s*q[4],k),0)}B[2].rotation.x+=.20*k;B[3].rotation.set(lerp(B[3].rotation.x,.12,k),lerp(B[3].rotation.y,0,k),0)};
// значок выбора: настоящий рисунок на боку Кочки
const IC={};N.znak=(e,n)=>{const k=n+N.pp;if(n&&!IC[k]&&N.R[n])IC[k]='url('+N.icon(n,104,42).toDataURL()+')';if(!e)return;const s=e.style;s.width=n?'104px':'';s.flex=n?'0 1 104px':'';/* узкая кнопка: ужимается значок, а не слово */s.height=n?'42px':'';s.background=n?'center/contain no-repeat '+IC[k]:''};

// ================= ШЕЙДЕР. uNk: x есть ли плёнка, y докуда докатили (см от хвоста), z сколько снега растаяло, w насколько светло
N.fin=()=>({uDm:{value:null},uNk:{value:new THREE.Vector4(0,1000,0,0)},uNp:{value:new THREE.Vector4()},uNb:{value:new THREE.Vector4()}});
N.PARS=`uniform sampler2D uDm;uniform vec4 uNk,uNp,uNb;
vec4 nkG(sampler2D t,vec2 c,vec2 x,vec2 y){
#if __VERSION__ >= 300
 return textureGrad(t,c/438.,x/438.,y/438.);
#else
 return texture2D(t,c/438.);
#endif
}
#define NKA(w,c,x,y) if(w>.004){dc+=w*nkG(uDc,c,x,y);nkM+=w*nkG(uDm,c,x,y).rgb;if(nkV<7.)nkS+=w*nkG(uDc,c-nkD,x,y).a;}
// где на капоте и крыше ещё лежит снег, когда машина оклеена: у капота только по краям, на крыше посередине под вещами
float nkE(vec3 p){float n=vn(p.xz*7.)*.6+vn(p.xz*19.+3.)*.4,h=min(.80-abs(p.x),min(p.z-.56,1.70-p.z)),r=min(.66-abs(p.x),min(p.z+1.46,.22-p.z));return p.z>.4?1.-smoothstep(.03,.10,h-(n-.35)*.12):smoothstep(.14,.24,r+(n-.5)*.10);}
`;
// вместо старой развёртки в три ряда: четыре прямые проекции с мягким стыком
// uNp, uNb: машину перекрасили, и фон рисунка становится цветом кузова, а узор остаётся. uNp: краска и порог (больше нуля: фон тёмный; меньше: фон красный, складки и ворс сохраняем). uNb: родной фон и менять ли на него светлый узор, белое на белом не видно
N.MAP=`vec3 aN=abs(normalize(vN));float dk=1.,nkS=0.,nkV=length(vViewPosition),nkR=0.;vec4 dc=vec4(0.);vec3 nkM=vec3(0.);if(uNk.x>.5){
 vec3 q=vec3((vL.z+1.95)*100.,(.62-vL.y)*100.,vL.x*100.),X=dFdx(q),Y=dFdy(q);
 float t=smoothstep(.56,.68,aN.y)*smoothstep(.33,.39,vL.y)*smoothstep(-1.62,-1.50,vL.z)*max(smoothstep(.45,.58,vL.z),smoothstep(.78,.90,vL.y)),e=smoothstep(-.07,.07,aN.z-aN.x);t=max(t,e*step(-1.25,vL.z)*step(vL.z,1.25)*step(.33,vL.y));float f=(1.-t)*e*step(1.25,vL.z),b=(1.-t)*e*step(vL.z,-1.25),s=1.-t-f-b;
 vec2 nkD=vec2(0.,.45);NKA(s,vec2(clamp(q.x,8.,364.)-7.,clamp(q.y,-40.,84.)+(vL.x<0.?41.:167.)),X.xy,Y.xy)
 NKA(t,vec2(clamp(q.x,44.,364.)-43.,clamp(85.-q.z,0.,170.)+253.),vec2(X.x,-X.z),vec2(Y.x,-Y.z))
 nkD=vec2(.45,0.);NKA(f,vec2(clamp(q.y,2.,74.)+357.,clamp(q.z+85.,1.,169.)),X.yz,Y.yz)
 NKA(b,vec2(clamp(q.y,-40.,74.)+363.,clamp(85.-q.z,3.,167.)+250.),vec2(X.y,-X.z),vec2(Y.y,-Y.z))
 float g=uNk.y-q.x+.8*sin(q.y*.23)+.5*sin(q.z*.31+q.y*.11),v=smoothstep(0.,.5,g);nkR=v*exp(-max(g,0.)*.16)*step(uNk.y,900.);dc*=v;nkS=nkS*v+(1.-v)*exp(-max(-g,0.)*.22)*step(uNk.y,900.);
 dc.rgb/=max(dc.a,.004);
 if(uNp.w!=0.){float mx=max(dc.r,max(dc.g,dc.b)),mn=min(dc.r,min(dc.g,dc.b)),k=uNp.w>0.?1.-smoothstep(uNp.w,uNp.w*1.6,mx):smoothstep(.50,.66,(dc.r-max(dc.g,dc.b))/max(dc.r,.02));dc.rgb=mix(mix(dc.rgb,uNb.rgb*mx,uNb.w*smoothstep(.45,.65,mn)),uNp.rgb*(uNp.w>0.?1.:min(mx/uNb.r,1.3)),k);}
 nkS=clamp(nkS-dc.a,0.,1.)*(1.-smoothstep(4.,7.,nkV));
 float ug=b*(1.-smoothstep(7.2,8.0,length(q.zy-vec2(-46.,19.))));tx.rgb=mix(tx.rgb,vec3(.27,.012,.009),ug);pm.r=max(pm.r,ug*max(uDr,dc.a));pl=mix(pl,.94,ug);}
 dc.rgb*=dc.rgb;dc.rgb*=1.-.45*uNk.w*smoothstep(.12,.85,dc.g);dc.rgb=mix(dc.rgb,vec3(.80,.84,.86),nkR*.62);`;
// тень от края плёнки на краске рядом
N.TEN='diffuseColor.rgb*=1.-.45*nkS*pm.r;';
N.PLE='float nkA=dc.a*max(pm.r,bl)*(1.-dm);roughnessFactor=mix(roughnessFactor,mix(mix(.70,.15,nkM.g),.80,uFin.x*.8),nkA);metalnessFactor=mix(metalnessFactor,nkM.r*.55,nkA);totalEmissiveRadiance+=dc.rgb*nkA*(.035+.13*dc.g+.02*nkM.r)*(1.-.9*uNk.w);';
// край плёнки, пузырьки: высота в метрах, честный наклон нормали
N.fx=(s,kind)=>{if(kind!=='paint')return;let f=s.fragmentShader,bad='';const R=(a,b)=>{if(!f.includes(a))bad+=a.slice(0,30)+'; ';f=f.replace(a,()=>b)};
  R('#include <clearcoat_normal_fragment_begin>',`if(uNk.x>.5&&nkV<8.){float H=(dc.a*.0011+(nkM.b-.502)*.006*dc.a+nkR*.012)*(1.-smoothstep(3.,8.,nkV));vec3 p=-vViewPosition,x=dFdx(p),y=dFdy(p),r=cross(y,normal),q=cross(normal,x);float e=dot(x,r);vec3 g=sign(e)*(dFdx(H)*r+dFdy(H)*q),o=abs(e)*normal-g;float l=dot(o,o);if(l>1e-20&&abs(e)>1e-12)normal=o*inversesqrt(l);}
  #include <clearcoat_normal_fragment_begin>`);
  if(window.VID){R('uVs.z*smoothstep(.28,.72,st_)*.62','uVs.z*smoothstep(.28,.72,st_)*.62*mix(1.,nkE(vL),uNk.z)');R('+e_*diffuse*uFin.y*m_*.55;','*mix(1.,.35+1.05*nkM.g,nkA)+e_*(diffuse*uFin.y*.55*(1.-nkA)+dc.rgb*(nkM.r*2.2)*nkA)*m_;')}
  if(f.includes('vec3 c_=rgbN(h_);'))R('vec3 c_=rgbN(h_);','vec3 c_=rgbN(h_);{float q_=dot(dc.rgb,vec3(.35,.55,.25));c_*=mix(vec3(1.),.045+.55*q_+1.15*dc.rgb,nkA);e_*=1.-.7*nkA;b_*=1.-.5*nkA;}');
  s.fragmentShader=f;if(bad)N.bad=bad};
N.SNOW='*mix(1.,nkE(vL),uNk.z)';

// ================= ШАПКА СНЕГА (vani_vid.js): у оклеенной машины на капоте остаётся кромка
{const b=buildCar;buildCar=(...a)=>{const r=b(...a);let c=null;car.g.traverse(o=>{if(o.name==='vid_cap')c=o});if(c){const m=c.material,k=new THREE.MeshStandardMaterial({color:m.color.clone(),roughness:m.roughness,metalness:m.metalness});k.envMapIntensity=m.envMapIntensity;MATS.push(k);k.onBeforeCompile=(s,r)=>{m.onBeforeCompile(s,r);s.uniforms.uNk=car.fin.uNk;s.vertexShader='uniform vec4 uNk;\n'+NZ+s.vertexShader.replace('vT=T_*','T_*=mix(1.,nkE(position),uNk.z);vT=T_*')};k.customProgramCacheKey=()=>'vcapn';c.material=k}{const f=ambience;ambience=dt=>{f(dt);N.tick()}}{const g=new THREE.CylinderGeometry(.075,.075,.90,18),w=std({map:canvasTex(128,128,(g,w,h)=>{g.fillStyle='#d9d6c8';g.fillRect(0,0,w,h);g.strokeStyle='#7fa3b8';g.lineWidth=2;for(let i=0;i<=8;i++){g.beginPath();g.moveTo(i*16,0);g.lineTo(i*16,h);g.moveTo(0,i*16);g.lineTo(w,i*16);g.stroke()}g.fillStyle='#b8321f';for(const y of[24,88])for(let i=0;i<4;i++){g.beginPath();g.moveTo(i*32+4,y+16);g.lineTo(i*32+16,y);g.lineTo(i*32+28,y+16);g.fill()}}),roughness:.6,snow:0}),q=new THREE.CylinderGeometry(.03,.03,1.12,10),e=std({color:0x8a6a42,roughness:.8,snow:0});RL=[-1,1].map(x=>{const o=new THREE.Mesh(g,w);o.add(new THREE.Mesh(q,e));o.position.set(x*.915,.20,0);o.visible=false;o.name='nk_rulon';car.g.add(o);return o})}return r}}
const NZ='float nkh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float vn_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(nkh(i),nkh(i+vec2(1.,0.)),f.x),mix(nkh(i+vec2(0.,1.)),nkh(i+vec2(1.,1.)),f.x),f.y);}\n'+N.PARS.slice(N.PARS.indexOf('float nkE')).replace(/vn\(/g,'vn_(')+'\n';

// ================= РИСУНКИ
N.R[0]=null;
N.R[1]={n:'Полосы',kr:1,side(g,m){g.fillStyle=N.ink;g.fillRect(0,64.6,375,7.3);g.fillRect(0,74.2,375,2.6);N.text(g,m,'80',203,47,44,N.ink)},top(g){g.fillStyle=N.ink;g.fillRect(0,51.8,375,25.2);g.fillRect(0,93,375,25.2)}};
N.R[2]={n:'Камуфляж',side(g){kam(g,375,-40,94,60)},top(g){kam(g,375,0,170,70)},front(g){kam(g,170,0,94,22)},back(g){kam(g,170,-40,94,26)}};
N.R[5]={n:'«Не ДПС»',side(g,m){g.fillStyle='#1c3f8f';g.fillRect(0,41,375,23);N.text(g,m,'НЕ ДПС',203,53,22,'#f4f4ee')},top(g){g.fillStyle='#1c3f8f';g.fillRect(0,12,375,13);g.fillRect(0,145,375,13)}};
const kam=(g,w,y0,y1,n)=>{const C=['#2c3320','#6b6a45','#1a1d17','#857a55'],r=N.rnd;for(let i=0;i<n;i++){g.fillStyle=C[i%4];g.beginPath();const x=r()*w,y=y0+r()*(y1-y0),R=8+r()*17;for(let k=0;k<=9;k++){const a=k/9*6.283,p=R*(.55+r()*.6);g[k?'lineTo':'moveTo'](x+Math.cos(a)*p*1.5,y+Math.sin(a)*p*.8)}g.fill()}};
// --- кисть: мазок с нажимом, от тонкого носика к толстой середине и снова в волос
const TA=6.2832,cos=Math.cos,sin=Math.sin,bz=(a,b,c,t)=>(1-t)*(1-t)*a+2*(1-t)*t*b+t*t*c;
function maz(g,x0,y0,cx_,cy_,x1,y1,w,k=.38,n=LOW?6:10){const L=[],R=[];for(let i=0;i<=n;i++){const t=i/n,x=bz(x0,cx_,x1,t),y=bz(y0,cy_,y1,t),dx=(1-t)*(cx_-x0)+t*(x1-cx_),dy=(1-t)*(cy_-y0)+t*(y1-cy_),l=Math.hypot(dx,dy)||1,u=t<k?sin(t/k*1.5708):Math.pow(1-(t-k)/(1-k),.85),q=w*.5*(.08+.92*u)*(i===n?.05:1);L.push([x-dy/l*q,y+dx/l*q]);R.push([x+dy/l*q,y-dx/l*q])}g.moveTo(...L[0]);for(let i=1;i<=n;i++)g.lineTo(...L[i]);for(let i=n;i>=0;i--)g.lineTo(...R[i]);g.closePath()}
const krug=(g,x,y,r)=>{g.moveTo(x+r,y);g.arc(x,y,r,0,TA)},fil=(g,c,f)=>{g.fillStyle=c;g.beginPath();f();g.fill()},lin=(g,c,w,f)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();f();g.stroke()};
// плавная линия через точки: шаги [x,y,угол]
const lent=(P,n=10)=>{const o=[];for(let i=0;i<P.length-1;i++){const a=P[i-1]||P[i],b=P[i],c=P[i+1],d=P[i+2]||c;for(let k=0;k<n;k++){const t=k/n,h=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);o.push([h(0),h(1)])}}o.push(P[P.length-1].slice());o.forEach((p,i)=>{const a=o[Math.max(0,i-1)],b=o[Math.min(o.length-1,i+1)];p[2]=Math.atan2(b[1]-a[1],b[0]-a[0])});return o};
const tolst=(g,o,w0,w1)=>{const n=o.length-1,q=i=>.5*(w0+(w1-w0)*i/n)*(i===n?.1:1);g.moveTo(o[0][0],o[0][1]);for(let i=0;i<=n;i++)g.lineTo(o[i][0]-sin(o[i][2])*q(i),o[i][1]+cos(o[i][2])*q(i));for(let i=n;i>=0;i--)g.lineTo(o[i][0]+sin(o[i][2])*q(i),o[i][1]-cos(o[i][2])*q(i));g.closePath()};

// ================= ХОХЛОМА: чёрный лак, сусальное золото, киноварь. Одни и те же мазки рисуют и цвет, и карту фольги: меняется только палитра
const KH={au:'#eba42a',au2:'#ffdc7e',au3:'#9c5c10',kr:'#d3210e',kr2:'#ff5a30',kr3:'#7c0d07',ch:'#120d0c',ze:'#5d7f26',be:'#fff0cf'},M_=N.M,KM={au:M_(1,.80,.54),au2:M_(.9,.9,.56),au3:M_(.7,.7,.52),kr:M_(0,.95,.53),kr2:M_(0,1,.55),kr3:M_(0,.9,.51),ch:M_(0,.93,.5),ze:M_(.3,.85,.52),be:M_(.1,1,.56)};
function hohloma(g,f,m,C){const r=N.rnd,oc=[],zan=(x,y,q)=>oc.push([x,y,q]),svob=(x,y,q)=>{for(const o of oc)if((o[0]-x)**2+(o[1]-y)**2<(o[2]+q)**2)return false;return true};
 // травка-осочка: пучок изогнутых лезвий
 const trav=(x,y,a,l,n,c,b=r()<.5?-1:1)=>fil(g,c,()=>{for(let i=0;i<n;i++){const A=a-b*(i-(n-1)*.35)*.52,q=l*[1,.80,.60,.44,.34][i],B=A+b*1.05;maz(g,x,y,x+cos(A)*q*.60,y+sin(A)*q*.60,x+cos(A)*q*.60+cos(B)*q*.52,y+sin(A)*q*.60+sin(B)*q*.52,l*.19,.42)}});
 // завиток: стебель сворачивается улиткой, на конце капля
 const zav=(x,y,a,R,s,w,c)=>{const o=[],X=x-sin(a)*s*R,Y=y+cos(a)*s*R,a0=Math.atan2(y-Y,x-X);for(let i=0;i<=22;i++){const t=i/22,q=R*(1-.68*t),b=a0+s*t*5.0;o.push([X+cos(b)*q,Y+sin(b)*q,b+s*1.57])}fil(g,c,()=>tolst(g,o,w,w*.45));const e=o[22];fil(g,c,()=>krug(g,e[0],e[1],w*.62))};
 const yagoda=(x,y,q)=>{fil(g,C.kr3,()=>krug(g,x,y,q));fil(g,C.kr,()=>krug(g,x-q*.08,y-q*.10,q*.86));fil(g,C.kr2,()=>krug(g,x-q*.26,y-q*.30,q*.40));fil(g,C.be,()=>krug(g,x-q*.34,y-q*.40,q*.15));fil(g,C.ch,()=>krug(g,x+q*.30,y+q*.38,q*.17));zan(x,y,q)};
 const list=(x,y,a,l,c,v,k=1)=>{g.save();g.translate(x,y);g.rotate(a);const P=()=>{g.moveTo(0,0);for(const s of[-1,1]){if(s>0)g.moveTo(l,0);const q=(X,Y,x1,y1,x2,y2)=>g.bezierCurveTo(X*l,Y*l*s*k,x1*l,y1*l*s*k,x2*l,y2*l*s*k);if(s<0){q(.02,.20,.10,.36,.26,.36);q(.34,.36,.37,.30,.38,.25);q(.46,.36,.60,.32,.63,.19);q(.74,.24,.88,.12,1,0)}else{q(.88,.12,.74,.24,.63,.19);q(.60,.32,.46,.36,.38,.25);q(.37,.30,.34,.36,.26,.36);q(.10,.36,.02,.20,0,0)}}};fil(g,c,P);
  fil(g,v,()=>{maz(g,.02*l,0,.5*l,.03*l,.92*l,0,l*.055,.2);for(const[t,e]of[[.16,.22],[.34,.24],[.54,.17]])for(const s of[-1,1])maz(g,t*l,0,(t+.10)*l,s*e*.5*l*k,(t+.17)*l,s*e*l*k,l*.05,.25)});lin(g,v,l*.022,P);g.restore();zan(x+cos(a)*l*.5,y+sin(a)*l*.5,l*.36)};
 const pero=(x,y,a,l,c)=>{fil(g,c,()=>{maz(g,x,y,x+cos(a)*l*.5-sin(a)*l*.05,y+sin(a)*l*.5+cos(a)*l*.05,x+cos(a)*l,y+sin(a)*l,l*.05,.2);for(let i=1;i<6;i++){const t=.12+i*.15,q=l*.36*(1-.10*i);for(const s of[-1,1]){const A=a+s*.85,X=x+cos(a)*l*t,Y=y+sin(a)*l*t;maz(g,X,Y,X+cos(A-s*.15)*q*.6,Y+sin(A-s*.15)*q*.6,X+cos(A-s*.35)*q,Y+sin(A-s*.35)*q,l*.115,.5)}}});zan(x+cos(a)*l*.5,y+sin(a)*l*.5,l*.34)};
 const klub=(x,y,a,s)=>{g.save();g.translate(x,y);g.rotate(a-1.5708);const P=k=>{g.moveTo(0,s*k);g.bezierCurveTo(-s*.42*k,s*.72*k,-s*.72*k,s*.10*k,-s*.50*k,-s*.34*k);g.quadraticCurveTo(-s*.22*k,-s*.62*k,0,-s*.42*k);g.quadraticCurveTo(s*.22*k,-s*.62*k,s*.50*k,-s*.34*k);g.bezierCurveTo(s*.72*k,s*.10*k,s*.42*k,s*.72*k,0,s*k)};fil(g,C.kr3,()=>P(1));g.translate(-s*.04,-s*.05);fil(g,C.kr,()=>P(.90));fil(g,C.kr2,()=>g.ellipse(-s*.20,-s*.14,s*.16,s*.26,.35,0,TA));
  fil(g,C.au2,()=>{for(let j=0;j<4;j++)for(let i=0;i<4-j;i++){const X=(i-(3-j)/2)*s*.27,Y=-s*.20+j*s*.26;g.moveTo(X+s*.05,Y);g.ellipse(X,Y,s*.05,s*.085,0,0,TA)}});fil(g,C.au,()=>{for(const e of[-1.15,-.55,0,.55,1.15])maz(g,0,-s*.38,sin(e)*s*.35,-s*.62-cos(e)*s*.05,sin(e)*s*.72,-s*.40-cos(e)*s*.12,s*.20,.45)});g.restore();zan(x+cos(a)*s*.2,y+sin(a)*s*.2,s*.8)};
 // рябина: гроздь на вилочках и перистый лист
 const ryab=(x,y,a,s,n=3)=>{const L=[];for(let j=0;j<n+1;j++){const k=n+1-Math.abs(j-(n-1)/2)|0;for(let i=0;i<k;i++)L.push([s*(1.5+j*1.55),(i-(k-1)/2)*s*1.75+(j%2?.2:-.2)*s])}lin(g,C.au,s*.24,()=>{for(const[u,v]of L){g.moveTo(x,y);g.quadraticCurveTo(x+cos(a)*u*.45,y+sin(a)*u*.45,x+cos(a)*u-sin(a)*v,y+sin(a)*u+cos(a)*v)}});for(const[u,v]of L)yagoda(x+cos(a)*u-sin(a)*v,y+sin(a)*u+cos(a)*v,s*.94)};
 const cvet=(x,y,R,c=C.kr,o=C.au)=>{for(const[n,q,w,cc,a0]of[[9,1,.62,o,0],[9,.90,.46,c,0],[9,.56,.30,o,.35],[9,.48,.20,c,.35]])fil(g,cc,()=>{for(let i=0;i<n;i++){const a=a0+i/n*TA;g.moveTo(x,y);const X=x+cos(a)*R*q,Y=y+sin(a)*R*q,b=R*w*.55;g.quadraticCurveTo(x+cos(a)*R*q*.6-sin(a)*b,y+sin(a)*R*q*.6+cos(a)*b,X-sin(a)*b*.55,Y+cos(a)*b*.55);g.quadraticCurveTo(X+cos(a)*R*.12,Y+sin(a)*R*.12,X+sin(a)*b*.55,Y-cos(a)*b*.55);g.quadraticCurveTo(x+cos(a)*R*q*.6+sin(a)*b,y+sin(a)*R*q*.6-cos(a)*b,x,y)}});fil(g,C.ch,()=>krug(g,x,y,R*.23));fil(g,C.au,()=>krug(g,x,y,R*.18));fil(g,C.kr,()=>krug(g,x,y,R*.09));zan(x,y,R*1.05)};
 // ветка: толстый криуль, по нему через один листья, ягоды и завитки
 const loza=(P,w,step,o={})=>{const L=lent(P,12);fil(g,C.au,()=>tolst(g,L,w,w*.5));let d=0,k=o.k||0;for(let i=1;i<L.length;i++){d+=Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]);zan(L[i][0],L[i][1],w*.5);if(d<step)continue;d=0;const[x,y,a]=L[i],s=k%2?1:-1,z=o.s||1;k++;const q=k%5;if(q===1)list(x,y,a+s*.95,12*z,C.kr,C.au);else if(q===2)zav(x,y,a,3.3*z,s,1.1*z,C.au);else if(q===3){lin(g,C.au,.5*z,()=>{g.moveTo(x,y);g.lineTo(x+cos(a+s)*4.2*z,y+sin(a+s)*4.2*z)});const X=x+cos(a+s)*5.8*z,Y=y+sin(a+s)*5.8*z;yagoda(X,Y,2.1*z);yagoda(X+cos(a)*3.6*z,Y+sin(a)*3.6*z,1.7*z);yagoda(X-cos(a)*3.3*z,Y-sin(a)*3.3*z,1.6*z)}else if(q===4)list(x,y,a+s*.8,10.5*z,C.au,C.kr3);else pero(x,y,a+s*.9,12*z,C.au)}return L};
 // чем занять пустое: травка и ягодка, гуще не бывает
 const gust=(x0,y0,x1,y1,n,ok,z=1)=>{for(const[Q,N_]of[[4.4,.25],[3.0,.35],[2.0,.5]]){const k=(LOW?n*.5:n)*N_|0;for(let i=0;i<k;i++){const x=x0+r()*(x1-x0),y=y0+r()*(y1-y0),q=(Q+r()*.7)*z,t=r(),a=r()*TA;if(ok&&!ok(x,y,q)||!svob(x,y,q))continue;zan(x,y,q*.80);if(t<.17){yagoda(x,y,q*.46);trav(x-cos(a)*q*.2,y-sin(a)*q*.2,a,q*1.15,2,C.au)}else if(t<.40){zav(x-cos(a)*q*.8,y-sin(a)*q*.8,a+.5,q*.62,1,q*.30,t<.27?C.kr:C.au);trav(x-cos(a)*q*.8,y-sin(a)*q*.8,a-.7,q*1.1,2,C.au,1)}else trav(x-cos(a)*q*.85,y-sin(a)*q*.85,a,q*1.75,q>2.6*z?4:3,t<.56?C.kr:t<.90?C.au:C.au2)}}};
 const busy=(P,q,c=C.kr)=>{for(const[x,y]of P){fil(g,C.au,()=>krug(g,x,y,q*1.35));fil(g,c,()=>krug(g,x,y,q));fil(g,C.au2,()=>krug(g,x-q*.3,y-q*.3,q*.3))}};
 // кайма: две золотые нити, между ними киноварь с листиками; along: точки ленты
 const kaima=(L,h,st)=>{fil(g,C.kr,()=>tolst(g,L.map(p=>p.slice()),h,h));for(const s of[-1,1])lin(g,C.au,h*.13,()=>L.forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0]-sin(p[2])*h*.5*s,p[1]+cos(p[2])*h*.5*s)));let d=st*.5,k=0;for(let i=1;i<L.length;i++){const p=L[i],q=L[i-1],l=Math.hypot(p[0]-q[0],p[1]-q[1]);let u=st-d;d+=l;if(d<st)continue;d=0;const x=p[0],y=p[1],a=p[2];if(k++%2)fil(g,C.au,()=>{for(const s of[-1,1])maz(g,x-cos(a)*st*.42,y-sin(a)*st*.42,x-sin(a)*h*.34*s,y+cos(a)*h*.34*s,x+cos(a)*st*.45,y+sin(a)*st*.45,h*.2,.5)});else{fil(g,C.ch,()=>krug(g,x,y,h*.27));fil(g,C.au2,()=>krug(g,x,y,h*.17))}}};
 // жар-птица, клюв к носу
 const ptica=(x,y,s)=>{g.save();g.translate(x,y);g.scale(s,s);
  const T=[[-52,-15,-26,-22,C.au,C.kr],[-60,-3,-32,-9,C.kr,C.au],[-63,9,-36,3,C.au,C.kr],[-57,19,-32,14,C.kr,C.au],[-46,25,-26,20,C.au,C.kr]];for(const[X,Y,u,v,c,d]of T){fil(g,c,()=>{maz(g,-9,3,u,v,X,Y,5.2,.62)});lin(g,d,.7,()=>{g.moveTo(-14,3.4);g.quadraticCurveTo(u,v,X+4,Y-(Y>3?.6:-.4))});const a=Math.atan2(Y-v,X-u);fil(g,c,()=>{for(const e of[-.9,-.45,.45,.9])maz(g,X-cos(a)*3,Y-sin(a)*3,X+cos(a+e)*4,Y+sin(a+e)*4,X+cos(a+e*.7)*8.5,Y+sin(a+e*.7)*8.5,1.7,.5)});fil(g,C.au2,()=>krug(g,X,Y,3.3));fil(g,C.kr,()=>krug(g,X,Y,2.3));fil(g,C.ch,()=>krug(g,X,Y,1.1))}
  const B=()=>{g.moveTo(-15,3);g.bezierCurveTo(-9,-8,1,-10.5,7,-10);g.bezierCurveTo(11,-10,11.5,-14,12.5,-17.5);g.bezierCurveTo(13.5,-22.5,21,-23,22,-17.5);g.bezierCurveTo(22.5,-12,20,-4,15.5,2);g.bezierCurveTo(9,11.5,-6,12,-15,3)};
  // лапы мазками, позади тела
  fil(g,C.kr,()=>{for(const X of[1,7]){maz(g,X-1,7,X+2.6,10,X+.6,15.4,2.6,.25);maz(g,X+.4,14.6,X+3,14.4,X+6,17,1.5,.3);maz(g,X+.4,14.6,X+1.4,16.6,X+2.6,18.4,1.3,.3);maz(g,X+.6,14.6,X-1.6,15,X-3.6,17,1.3,.3)}});
  // контур живой: снизу и сзади толще, на груди почти нет
  g.save();g.translate(-.7,.9);g.scale(1.035,1.05);fil(g,C.kr3,B);g.restore();fil(g,C.au,B);
  // светлая грудь и тень по брюху
  fil(g,C.au2,()=>{maz(g,20.6,-15,21.6,-5,13,4,4.6,.45);maz(g,13,3.4,8,8.6,0,8.6,2.4,.4)});fil(g,C.au3,()=>{maz(g,-12,3.4,-4,9.8,8,7.6,1.6,.5);maz(g,-9,4.6,-3,8,3,7,1,.5)});
  // клюв, щека, глаз с красным ободком
  fil(g,C.kr,()=>{g.moveTo(21.2,-19.6);g.quadraticCurveTo(26.4,-19.4,29,-15.2);g.quadraticCurveTo(25,-15.8,21.6,-16.6)});fil(g,C.kr3,()=>{g.moveTo(21.6,-16.5);g.quadraticCurveTo(24.4,-15.8,26.4,-14.6);g.quadraticCurveTo(23.4,-13.8,21.4,-14.6)});fil(g,C.kr,()=>maz(g,15,-13.4,18.6,-11.6,21,-14.6,1.7,.5));fil(g,C.kr,()=>krug(g,17.6,-18.2,2));fil(g,C.be,()=>krug(g,17.7,-18.2,1.45));fil(g,C.ch,()=>krug(g,18,-18.2,.95));fil(g,C.be,()=>krug(g,18.3,-18.6,.34));
  // хохолок: перья с глазками
  for(const[a,l]of[[-2.55,10],[-2.1,12],[-1.65,11]]){const X=16+cos(a)*(l+3),Y=-20.5+sin(a)*l;fil(g,C.au,()=>maz(g,15.6,-20.6,14.6,-25,X,Y,1.7,.3));fil(g,C.kr,()=>g.ellipse(X,Y,2.1,1.5,a,0,TA));fil(g,C.au2,()=>krug(g,X+.2,Y-.2,.7))}
  // шея: пёрышки мазками, сверху мельче
  fil(g,C.kr,()=>{for(let j=0;j<5;j++)for(let i=0;i<4;i++){const X=13.6-j*1.7+i*2.5,Y=-12+j*3.0+i*.7;if(X>20.4-j*.9||X<9-j*1.6)continue;maz(g,X+.9,Y-1.5,X+.5,Y+.4,X-1.5,Y+1.3,1.5,.55)}});
  // крыло веером: маховые, второй ряд и кроющие, у каждого пера тёмный край и светлая жила
  const per=(n,a0,a1,l0,l1,w,x0,y0,c)=>{for(let i=0;i<n;i++){const t=i/(n-1),a=a0+(a1-a0)*t,l=l0+(l1-l0)*sin(t*2.6+.3),X=x0+cos(a)*l,Y=y0+sin(a)*l,mx=x0+cos(a+.32)*l*.6,my=y0+sin(a+.32)*l*.6;fil(g,C.kr3,()=>maz(g,x0,y0,mx,my,X-.3,Y-.5,w*1.28,.62));fil(g,c[i%c.length],()=>maz(g,x0,y0,mx,my,X,Y,w,.62));fil(g,c[(i+1)%c.length],()=>{maz(g,x0+(X-x0)*.35,y0+(Y-y0)*.35,x0+cos(a+.26)*l*.66,y0+sin(a+.26)*l*.66,x0+(X-x0)*.93,y0+(Y-y0)*.93,w*.20,.5);for(const e of[-.10,.12])maz(g,x0+cos(a+.22+e*.3)*l*.52,y0+sin(a+.22+e*.3)*l*.52,x0+cos(a+.2+e)*l*.62,y0+sin(a+.2+e)*l*.62,x0+cos(a+.12+e)*l*.76,y0+sin(a+.12+e)*l*.76,w*.13,.4)})}};
  per(6,-2.72,-1.42,26,33,6.4,4,-1,[C.kr,C.au]);per(5,-2.78,-1.55,15,21,5,4.4,0,[C.au2,C.kr2]);per(4,-2.86,-1.75,8,12.5,4.2,5,1,[C.kr,C.au]);
  // плечо: капля с завитком
  fil(g,C.kr3,()=>maz(g,-4.6,3.4,5,4.6,10.6,-3.4,7.4,.62));fil(g,C.au,()=>maz(g,-4,2.8,5,3.8,10,-3.4,6,.62));zav(7.6,-1.2,2.7,2.3,-1,.8,C.kr);
g.restore();zan(x+4*s,y-4*s,17*s);zan(x-2*s,y-20*s,12*s);for(const[u,v,q]of[[-22,0,12],[-38,2,14],[-54,-8,9],[-58,8,11],[-46,20,9],[17,-19,8]])zan(x+u*s,y+v*s,q*s)};

 if(f==='side'){// лак до самой крыши, чтобы машина была цельной
  fil(g,C.ch,()=>g.rect(-6,-47,390,146));
  // стойки: золотая травка вверх от пояса
  for(const[P,k]of[[[[24,8],[31,-6],[36,-20],[50,-32],[64,-37.6]],1],[[[146.6,9],[147.4,-6],[146.4,-20],[148,-33]],2],[[[246,8],[236,-5],[226,-18],[216,-30],[206,-36]],3]])loza(P,1.5,6.5,{s:k===2?.55:.68,k});for(let x=70;x<204;x+=5.4)busy([[x,-37.6]],.75);
  gust(14,-34,60,8,300,(x,y,q)=>x>24-y*.62+q&&x<58-Math.max(0,y+30)*.05&&!(x>40-q&&x<57+q&&y>-27-q&&y<3+q),.62);
  gust(200,-40,262,8,160,(x,y,q)=>x>214-y*.0+(y+36)*.92-q*.2&&x<266+y*.0,.6);
  // арки: золотой обод, киноварная кайма, ещё нить
  const du=(x,y,R,a0,a1,n=40)=>{const o=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;o.push([x+cos(a)*R,y+sin(a)*R,a+1.57])}return o};
  for(const[x,a0,a1]of[[88,3.25,6.24],[307,3.18,6.10]]){kaima(du(x,73,44.6,a0,a1),4.6,3.4);for(const o of du(x,73,44.6,a0,a1,24))zan(o[0],o[1],3.4)}
  // порог и пояс
  kaima(lent([[131,76],[198,76.4],[266,76]],24),6.4,4.6);for(let x=128;x<270;x+=6)zan(x,76,4);
  {const L=lent([[-3,12],[90,12.4],[180,12],[262,12.2]],30);kaima(L,3.6,3.2);for(let x=0;x<264;x+=4)zan(x,12,2.6)}
  {const L=lent([[262,10.6],[300,12.4],[340,15],[368,18]],20);lin(g,C.au,.7,()=>L.forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0],p[1])))}
  // дверь: птица и вокруг неё ветка
  ptica(208,45,1.0);loza([[136,68],[141,54],[138,38],[146,26],[160,21],[176,19]],2.2,10,{s:1});loza([[266,68],[252,69],[236,66],[222,69],[205,66]],1.9,9,{s:.86,k:2});loza([[262,60],[256,44],[258,30],[250,21],[236,19]],1.9,9.5,{s:.9,k:3});klub(243,33,1.9,6.6);klub(252,54,1.3,5.8);klub(178,63,2.2,5.6);
  // корма и над задней аркой
  cvet(27,40,11.5);loza([[42,54],[40,38],[44,26],[60,21],[84,22],[108,21],[128,26],[136,33]],2.1,9.5,{s:1.0,k:1});loza([[12,62],[14,54],[22,57]],1.3,7,{s:.6});klub(14,24,1.7,5.6);ryab(28,19,.6,1.7);
  // крыло и бок капота
  loza([[262,24],[280,20],[300,22],[322,19],[344,24],[356,33]],2,9,{s:.86,k:2});loza([[352,64],[355,50],[350,38]],1.6,8,{s:.7,k:1});cvet(351,29,5.4);ryab(349,47,1.5,1.5,2);
  const ar=(x,y,q)=>y>11+q&&y<83&&Math.hypot(x-88,y-73)>48+q&&Math.hypot(x-307,y-73)>48+q;gust(8,12,364,72,1500,ar);gust(8,12,364,72,1500,ar,.66)}
 if(f==='top'){// крыша: кайма по кругу; серёдку всё равно держат вещи и снег
  fil(g,C.ch,()=>g.rect(36,-3,232,176));const K=lent([[62,40],[130,40],[200,40]],20);kaima([[62,41.5,0],[202,41.5,0]].reduce((o,p,i,a)=>i?lent(a.map(q=>[q[0],q[1]]),50):o,[]),3.2,3);kaima(lent([[62,128.5],[202,128.5]],50),3.2,3);kaima(lent([[62.5,41],[62.5,129]],40),3.2,3);kaima(lent([[201,41],[201,129]],40),3.2,3);for(let x=44;x<222;x+=3){zan(x,41.5,2.4);zan(x,128.5,2.4)}for(let y=20;y<150;y+=3){zan(62.5,y,2.4);zan(201,y,2.4)}
  loza([[66,31],[88,34],[112,29],[136,34],[160,29],[184,33],[206,29]],1.8,9,{s:.72});loza([[66,139],[88,136],[112,141],[136,136],[160,141],[184,137],[206,141]],1.8,9,{s:.72,k:1});loza([[54,38],[50,58],[56,78],[50,98],[55,118],[51,134]],1.8,9,{s:.8,k:2});klub(53,85,3.14,6);
  gust(42,20,220,150,1400,(x,y,q)=>x<60-q||x>204+q||y<38-q||y>132+q,.8);gust(68,46,196,124,500,null,1.5);gust(222,6,262,164,260,null,.8);
  // капот: рама, медальон, куст растёт от решётки к стеклу
  fil(g,C.ch,()=>g.rect(256,-2,112,174));const X=v=>v,R_=[[273,13],[273,157],[349,157],[349,13],[273,13]];for(let i=0;i<4;i++)kaima(lent([R_[i],R_[i+1]],40),4.2,3.8);for(const[a,b]of[[273,13],[273,157],[349,157],[349,13]]){fil(g,C.ch,()=>krug(g,a,b,5));cvet(a,b,5.4)}for(let i=0;i<4;i++)for(let k=0;k<=30;k++)zan(R_[i][0]+(R_[i+1][0]-R_[i][0])*k/30,R_[i][1]+(R_[i+1][1]-R_[i][1])*k/30,3);
  const el_=(q,n=80)=>{const o=[];for(let i=0;i<=n;i++){const a=i/n*TA;o.push([311+cos(a)*31*q,85+sin(a)*45*q,Math.atan2(cos(a)*45,-sin(a)*31)])}return o};fil(g,C.kr3,()=>g.ellipse(311,85,31,45,0,0,TA));fil(g,C.kr,()=>g.ellipse(311,85,28.5,42.5,0,0,TA));kaima(el_(1),4.6,4);
  const oc2=oc.splice(0);for(const o of el_(1,40))zan(o[0],o[1],3.6);const par=h=>{h(1);g.save();g.translate(0,170);g.scale(1,-1);h(-1);g.restore()};
  par(()=>{fil(g,C.au,()=>tolst(g,lent([[336,84],[326,79],[318,68],[320,56],[312,50]],10),2,1));list(326,77,-1.0,11,C.au,C.kr3);list(319,66,-2.3,12,C.ch,C.au);zav(321,57,-1.6,4,-1,1.2,C.au);klub(302,62,2.9,9.4);pero(312,52,-2.2,10,C.au);list(294,63,-2.5,9,C.ch,C.au);yagoda(296,72,2.4);yagoda(292,76.6,2);yagoda(299.6,76.4,1.9);trav(337,76,-1.9,8,5,C.au)});
  fil(g,C.au,()=>maz(g,340,85,322,86,306,85,2.6,.3));cvet(309,85,13.5,C.ch,C.au);trav(291,85,3.14,10,5,C.au);klub(334,85,0,0.01);gust(284,46,338,84,900,(x,y,q)=>((x-311)/27)**2+((y-85)/40)**2<1-.03*q,.95);const n0=oc.length;for(let i=0;i<n0;i++)oc.push([oc[i][0],170-oc[i][1],oc[i][2]]);gust(284,86,338,124,900,(x,y,q)=>((x-311)/27)**2+((y-85)/40)**2<1-.03*q,.95);oc.push(...oc2);zan(311,85,34);zan(311,66,30);zan(311,104,30);
  par(()=>{loza([[340,40],[326,33],[310,36],[296,30],[282,24]],1.9,9,{s:.86,k:1});ryab(283,46,1.9,1.9);klub(341,57,-2.6,6.2);list(300,28,-1.3,10,C.kr,C.au);cvet(320,24,6.4)});{const L=oc.slice(oc2.length);for(const o of L)oc.push([o[0],170-o[1],o[2]])}
  gust(277,17,345,153,1500,null,.8);gust(258,2,268,168,300,null,.8);gust(353,4,364,166,300,null,.8);gust(270,2,350,8,160,null,.8);gust(270,162,350,168,160,null,.8)}
 if(f==='front'){fil(g,C.ch,()=>g.rect(-2,-2,174,98));kaima(lent([[0,20],[85,19.4],[170,20]],50),3.4,3.4);for(let x=0;x<170;x+=3)zan(x,20,2.4);for(let i=0;i<9;i++)trav(12+i*18.2,29,-1.57+(i%2?.5:-.5),7,3,i%2?C.au:C.kr);kaima(lent([[0,57],[170,57]],50),2.6,3);gust(2,8,168,17,260,null,.7);gust(2,60,168,74,260,null,.8)}
 if(f==='back'){fil(g,C.ch,()=>g.rect(-3,-45,176,142));
  // рамка вокруг стекла и двери
  kaima(lent([[14,33.5],[85,33],[156,33.5]],60),3.2,3.4);for(let x=10;x<160;x+=3)zan(x,33,2.4);for(let i=0;i<=26;i++){const x=30+i*4.23;busy([[x,-33.5]],.9);zan(x,-33.5,1.6)}
  // ягодный куст: из середины в стороны, крайние ветки лезут по стойкам до крыши
  const par=h=>{h();g.save();g.translate(170,0);g.scale(-1,1);h();g.restore()};
  par(()=>{loza([[80,31],[66,24],[52,20],[38,22],[26,18],[19,6],[17,-8],[21,-22],[26,-34]],2.5,9.4,{s:1.0,k:1});fil(g,C.au,()=>maz(g,82,31,74,14,60,11,2.2,.3));klub(62,15,1.9,8.2);klub(43,13,1.4,7.4);ryab(29,24,1.2,1.7,2);klub(12,20,1.6,6.4);klub(13,-14,1.5,5.4);list(74,25,-2.6,10,C.kr,C.au);yagoda(52,27.4,2.3);yagoda(56.6,28.4,1.8);cvet(9,43,7)});
  {const n0=oc.length;for(let i=0;i<n0;i++)oc.push([170-oc[i][0],oc[i][1],oc[i][2]])}zan(85,18.5,13);
  gust(3,-38,167,74,2200,(x,y,q)=>!(x>32&&x<138&&y>-31&&y<9)&&!(y>35&&y<49&&x>20&&x<150),.82)}}
N.R[4]={n:'Хохлома',fon:['#120d0c',.14],side(g,m){hohloma(g,'side',m,KH);N.ugol(g,143.6,66.5,-.75,6.5,'#d9dbd6')},top(g){hohloma(g,'top',0,KH);N.ugol(g,351,161,-2.5,7)},front(g){hohloma(g,'front',0,KH)},back(g){hohloma(g,'back',0,KH);N.ugol(g,150.5,31.5,-2.45,6)},mat(g,f,m){hohloma(g,f,m,KM)}};

// ================= ПЛАМЯ: аэрограф, как на старых хот-родах: большие языки с острыми кончиками
const RAMP=[[0,[26,58,190]],[.10,[88,14,58]],[.24,[158,14,22]],[.44,[236,66,10]],[.64,[255,138,12]],[.82,[255,212,48]],[1,[255,250,214]]],ramp=(v,a=1)=>{v=Math.max(0,Math.min(1,v));let i=1;while(RAMP[i][0]<v)i++;const[p,A]=RAMP[i-1],[q,B]=RAMP[i],t=(v-p)/(q-p);return`rgba(${A.map((c,k)=>Math.round(c+(B[k]-c)*t)).join()},${a})`};
const obv=(g,o,k,d)=>{const q=i=>i===o.length-1?Math.max(0,d)*.4:Math.max(.02,o[i][3]*k+d);g.moveTo(o[0][0]-sin(o[0][2])*q(0),o[0][1]+cos(o[0][2])*q(0));for(let i=1;i<o.length;i++)g.lineTo(o[i][0]-sin(o[i][2])*q(i),o[i][1]+cos(o[i][2])*q(i));for(let i=o.length-1;i>=0;i--)g.lineTo(o[i][0]+sin(o[i][2])*q(i),o[i][1]-cos(o[i][2])*q(i));g.closePath()};
const iskr=(g,n,x0,y0,x1,y1,a,k=1)=>{for(let i=0;i<n;i++){const x=x0+N.rnd()*(x1-x0),y=y0+N.rnd()*(y1-y0),l=(1.2+N.rnd()*N.rnd()*7)*k,A=a+(N.rnd()-.5)*.7,v=.45+N.rnd()*.55;fil(g,ramp(v*.6,.55),()=>maz(g,x,y,x+cos(A)*l*.8,y+sin(A)*l*.8,x+cos(A+.2)*l*1.7,y+sin(A+.2)*l*1.7,1.15*k,.3));fil(g,ramp(v),()=>krug(g,x,y,(.32+N.rnd()*.4)*k))}};
const PL='#ffe27a',PI=3.1416;
// язык костра: корень x,y; насколько вверх от «назад»; длина; ширина; изгиб; куда загнут кончик; K: корень тоже острый, язычок сам по себе. Пузатый у корня, острый на конце
const kost=(x,y,th,l,w,b,h=0,K=0)=>{const a=PI+th,o=[],n=LOW?14:24;for(let i=0;i<=n;i++){const t=i/n,q=sin(t*4.2)*b*(1-.25*t)+h*t*t*t,X=l*t;o.push([x+cos(a)*X-sin(a)*q,y+sin(a)*X+cos(a)*q,0,w*.5*Math.pow(1-t,.86)*(.60+.40*sin(Math.min(1,t*1.5+.28)*3.1416))*(K?Math.min(1,.04+sin(Math.min(1,t/.34)*1.5708)):1)])}o.forEach((p,i)=>{const A=o[Math.max(0,i-1)],B=o[Math.min(n,i+1)];p[2]=Math.atan2(B[1]-A[1],B[0]-A[0])});return o};
// слой костра: языки сливаются в одно тело, как у аэрографа: цвет бежит от корня к кончику, по краю тонкая нить и темнее. Без нити это жар внутри
const kosl=(g,L,heat,line,cool=.6)=>{const O=L.map(p=>kost(...p));if(line){fil(g,line,()=>{for(const o of O)obv(g,o,1,1.15)});fil(g,'#12060c',()=>{for(const o of O)obv(g,o,1,.62)})}const S=LOW?[[1,.62],[.84,.86],[.64,1]]:line?[[1,.50],[.94,.66],[.87,.80],[.78,.90],[.66,.97],[.50,1.03]]:[[1,.78],[.88,.84],[.76,.90],[.64,.95],[.52,1],[.38,1.04]];
  for(const[k,e]of S)for(const o of O){const z=o[o.length-1],G=g.createLinearGradient(o[0][0],o[0][1],z[0],z[1]);for(let i=0;i<=6;i++){const t=i/6;G.addColorStop(t,ramp(heat*e*(1-cool*Math.pow(t,.85)),line?1:t>.6?Math.max(0,1-(t-.6)/.36):1))}g.fillStyle=G;g.beginPath();obv(g,o,k,0);g.fill()}};
N.R[3]={n:'Пламя',fon:['#1b0a10',.33],side(g){const G=g.createLinearGradient(375,40,0,20);G.addColorStop(0,'#120b10');G.addColorStop(.55,'#1b0a10');G.addColorStop(1,'#380a11');g.fillStyle=G;g.fillRect(-5,-46,390,142);
  // зарево за языками, чтобы между ними не было голой черноты
  const Z=g.createLinearGradient(0,86,0,6);Z.addColorStop(0,'rgba(190,34,10,.62)');Z.addColorStop(.6,'rgba(120,14,16,.30)');Z.addColorStop(1,'rgba(90,10,18,0)');g.fillStyle=Z;g.fillRect(-5,0,390,96);
  iskr(g,60,12,-36,62,8,PI/2+PI+.4,1);iskr(g,60,60,-40,215,-33,PI,.8);iskr(g,40,14,8,240,30,PI+.3,1);
  // дальний ряд: высокие, вишнёвые, кончики у самых окон
  kosl(g,[[384,32,.02,184,46,-5,8],[336,84,.36,172,60,-9,18],[262,100,.44,180,62,8,16],[186,100,.52,170,58,-9,18],[112,76,.46,128,50,-7,16],[84,70,.08,98,34,5,10],[44,98,.70,80,34,-4,8]],.42,null,.62);
  // главный ряд: одно тело огня от решётки до кормы, корни прячутся в арках и под порогом
  kosl(g,[[388,24,.0,156,34,-6,9],/* вверх по стойкам до крыши */[304,84,.89,152,38,-6,6],[68,62,1.36,106,30,4,-5],[38,98,1.40,124,27,-4,5],[388,50,.12,84,32,3,9],[330,80,.34,150,54,-8,18],[286,98,.52,120,42,6,12],[242,98,.46,150,52,8,14],[196,98,.60,104,40,-6,12],[158,98,.50,128,46,-8,16],[108,72,.50,106,44,-6,14],[92,70,.76,66,30,4,8],[84,66,.12,90,30,-4,9],[36,98,.74,66,30,-3,8]],.80,'#7f9dff',.62);
  // жар внутри: белое у арок, порога и решётки, мягко уходит в рыжее
  kosl(g,[[392,25,.0,104,19,-5,5],[390,50,.12,54,18,-2,5],[326,80,.36,104,34,-6,11],[284,98,.52,84,26,4,7],[238,98,.48,106,33,6,9],[194,98,.60,72,24,-4,7],[154,98,.52,90,29,-6,10],[104,72,.52,72,27,-4,8],[84,66,.13,58,17,-2,5],[34,98,.75,46,18,-2,5]],1,null,.36);
  iskr(g,34,60,12,250,58,PI+.4,.8);N.ugol(g,243.4,66.5,-2.35,6.5)},
 top(g){const G=g.createLinearGradient(362,0,262,0);G.addColorStop(0,'rgba(12,9,14,1)');G.addColorStop(1,'#160a10');g.fillStyle='#1b0a10';g.fillRect(36,-3,220,176);g.fillStyle=G;g.fillRect(250,-3,122,176);const K=g.createLinearGradient(222,0,50,0);K.addColorStop(0,'#160a10');K.addColorStop(1,'#380a11');g.fillStyle=K;g.fillRect(36,-3,188,176);
  // капот: тело огня по всей кромке, языки к стеклу разной длины
  const A=[],B=[],C=[];for(let i=0;i<8;i++){const y=8+i*22,z=i%2?1:-1;A.push([376,y+10,0,122+((i*37)%5)*5,34,z*7,z*-6]);B.push([376,y,0,86+((i*53)%7)*6,31,-z*6,z*7]);C.push([378,y+(i%3-1)*2,0,54+((i*29)%6)*6,20,-z*5,z*5])}
  kosl(g,A,.42,null,.6);kosl(g,B,.80,'#7f9dff',.62);kosl(g,C,1,null,.36);
  // крыша: занимается от лобового стекла, по краям длиннее
  const D=[],E=[],H=[];for(const[y,l]of[[16,176],[34,130],[56,96],[80,112],[104,90],[126,132],[152,178]]){const z=y%4?1:-1;D.push([232,y,0,l,30,z*6,z*7]);E.push([230,y+(y<85?5:-5),0,l*.68,28,-z*6,z*6]);H.push([228,y+(y<85?4:-4),0,l*.36,17,z*3,z*3])}
  kosl(g,D,.42,null,.6);kosl(g,E,.78,'#7f9dff',.62);kosl(g,H,.98,null,.4);iskr(g,60,46,20,130,150,PI,.9);N.ugol(g,272,12,.6,6)},
 front(g){g.fillStyle='#150a0f';g.fillRect(-2,-2,174,98);const A=[],B=[],D=[];for(let i=0;i<10;i++){const x=4+i*18,z=i%2?1:-1;A.push([x,40,PI/2,40+(i*31%4)*3,26,z*4,z*4]);B.push([x+6,42,PI/2,30+(i*17%5)*2,17,-z*3,z*3]);D.push([x+3,84,PI/2,34,24,z*3,z*3])}kosl(g,A,.82,'#7f9dff',.5);kosl(g,B,1,null,.36);kosl(g,D,.84,'#7f9dff',.5)},
 back(g){const G=g.createLinearGradient(0,20,0,-42);G.addColorStop(0,'#1a0a10');G.addColorStop(.5,'#280a11');G.addColorStop(1,'#380a11');g.fillStyle=G;g.fillRect(-3,-45,176,142);iskr(g,80,3,-39,30,8,-PI/2,1);iskr(g,80,140,-39,167,8,-PI/2,1);iskr(g,40,30,8,140,26,-PI/2,.8);
  // костёр от бампера вверх: по краям языки лезут по стойкам до крыши
  const A=[],B=[],C=[];for(let i=0;i<8;i++){const x=3+i*23.4,e=Math.abs(i-3.5)/3.5,z=i%2?1:-1;A.push([x+11,80,PI/2,84+36*e*e+(i*37%5)*3,36,z*8,-z*7]);B.push([x,78,PI/2,74+46*e*e+(i*53%7)*2,35,-z*7,z*8]);C.push([x+(i%3-1)*3,76,PI/2,58+34*e*e+(i*29%6)*2,25,-z*5,z*5])}
  kosl(g,A,.42,null,.6);kosl(g,B,.88,'#7f9dff',.55);kosl(g,C,1.04,null,.30);N.ugol(g,20.5,31,-.65,5.5)},
 mat(g,f){g.fillStyle=N.M(0,.86);g.fillRect(-10,-50,400,240)}};
return N})();
