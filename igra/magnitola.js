// Магнитола «Обочина»: карточка радио это съёмная панель начала 2000-х, а в салоне та же магнитола стоит на торпеде. window.MAGN
// Музыку, голоса и сроки показа не меняет. Слова кладёт в #rname и #rtext прежний код (game.js), здесь только вид: ящик, дисплей из точек, дельфин.
// Рисуется одним маленьким холстом 132 на 26 точек (длинной реплике 132 на 36), не чаще 18 раз в секунду (слабые устройства 8). Карточка спрятана, значит не рисуем.
window.MAGN=(()=>{
const M={st:'h',n:0,ms:0},$i=i=>document.getElementById(i),LK=typeof LEGKO!=='undefined'&&LEGKO,RM=matchMedia('(prefers-reduced-motion:reduce)').matches,F='"Sofia Sans Extra Condensed","Arial Narrow",sans-serif',TAU=6.2832;
const W=340,H=86,DW=132,DH=26,SW=100,SH=13,HT=106,DT=36;// панель и дисплей: одна точка дисплея это 2 точки экрана. HT, DT: панель для длинной реплики, на строку выше
let sd=11;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;// свой жребий: общий не трогаем
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;c.__keep=1;return c};
const RR=(g,x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()};
const LG=(g,x0,y0,x1,y1,...s)=>{const q=g.createLinearGradient(x0,y0,x1,y1);for(const[p,c]of s)q.addColorStop(p,c);return q};

// ================= ЯЩИК: потёртый пластик, щель, кнопки, марка, ценник, изолента. Один рисунок и для экрана, и для салона
const btn=(g,x,y,w,h,t)=>{RR(g,x,y,w,h,2);g.fillStyle=LG(g,0,y,0,y+h,[0,'#555c60'],[.2,'#373b3e'],[1,'#1b1d1f']);g.fill();g.lineWidth=.8;g.strokeStyle='#070808';g.stroke();g.fillStyle='#8ff0dc';g.font=`800 ${h*.95}px ${F}`;g.textAlign='center';g.textBaseline='middle';g.shadowColor='#2fe6c4';g.shadowBlur=6;g.fillText(t,x+w/2,y+h/2+.5);g.shadowBlur=0};
const sm=(g,t,x,y,s,c,al='left')=>{g.fillStyle=c;g.font=`600 ${s}px ${F}`;g.textAlign=al;g.textBaseline='middle';g.fillText(t,x,y)};
function knob(g,x,y,r,a,gl=1){if(gl){const q=g.createRadialGradient(x,y,r*.8,x,y,r*1.42);q.addColorStop(0,'rgba(60,240,210,.95)');q.addColorStop(.35,'rgba(40,200,190,.34)');q.addColorStop(1,'rgba(40,200,190,0)');g.fillStyle=q;g.beginPath();g.arc(x,y,r*1.42,0,7);g.fill()}if(a===null)return;
 g.fillStyle='#0a0b0c';g.beginPath();g.arc(x,y,r,0,7);g.fill();for(let i=0;i<40;i++){const b=i/40*TAU,l=.5+.5*Math.cos(b+2.2);g.strokeStyle=`rgba(${120+90*l|0},${126+90*l|0},${130+90*l|0},${.18+.5*l*l})`;g.lineWidth=.9;g.beginPath();g.moveTo(x+Math.cos(b)*r*.84,y+Math.sin(b)*r*.84);g.lineTo(x+Math.cos(b)*r*.98,y+Math.sin(b)*r*.98);g.stroke()}
 g.fillStyle=LG(g,x-r,y-r,x+r,y+r,[0,'#5d6569'],[.45,'#25292b'],[1,'#0e0f10']);g.beginPath();g.arc(x,y,r*.8,0,7);g.fill();g.fillStyle=LG(g,x-r*.6,y-r*.6,x+r*.6,y+r*.6,[0,'#17191b'],[1,'#42484b']);g.beginPath();g.arc(x,y,r*.62,0,7);g.fill();
 g.save();g.translate(x,y);g.rotate(a);g.fillStyle='#8ffbe4';g.shadowColor='#2fe6c4';g.shadowBlur=6;g.fillRect(-1,-r*.79,2,r*.32);g.restore()}
// изолента: матовая, со складками, концы рваные, второй виток внахлёст
const tape=(g,x,y,a,l,h)=>{g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(-l/2,-h/2);g.lineTo(l/2,-h/2);for(let i=1;i<6;i++)g.lineTo(l/2-(i%2?1.6:.2),-h/2+h*i/6);g.lineTo(l/2,h/2);g.lineTo(-l/2,h/2);for(let i=5;i>0;i--)g.lineTo(-l/2+(i%2?1.6:.2),-h/2+h*i/6);g.closePath();g.fillStyle=LG(g,0,-h/2,0,h/2,[0,'#3a68b0'],[.35,'#2b5299'],[1,'#1a3a74']);g.fill();g.clip();for(let i=0;i<4;i++){const q=-l/2+l*(i+.2+rn()*.6)/4,k=(rn()-.3)*5;g.lineWidth=.7;g.strokeStyle='rgba(4,12,34,.36)';g.beginPath();g.moveTo(q,-h/2);g.lineTo(q+k,h/2);g.stroke();g.strokeStyle='rgba(170,200,255,.2)';g.beginPath();g.moveTo(q+1,-h/2);g.lineTo(q+k+1,h/2);g.stroke()}g.fillStyle='rgba(4,10,28,.5)';g.fillRect(-l/2,h*.16,l,.8);g.fillStyle='rgba(170,200,255,.16)';g.fillRect(-l/2,h*.16+.8,l,.7);g.restore()};
function face(g,kn,ex=0){const H=86+ex;/* ex: насколько панель выше обычной */sd=11;g.clearRect(0,0,W,H);RR(g,.5,.5,W-1,H-1,9);g.fillStyle=LG(g,0,0,0,H,[0,'#4a5054'],[.05,'#313639'],[.45,'#212426'],[.9,'#151718'],[1,'#090a0a']);g.fill();g.save();g.clip();
 g.fillStyle=LG(g,0,0,W,H*2.2,[0,'rgba(255,255,255,0)'],[.18,'rgba(255,255,255,.07)'],[.24,'rgba(255,255,255,.015)'],[1,'rgba(0,0,0,0)']);g.fillRect(0,0,W,H);
 for(let i=0;i<3400;i++){g.fillStyle=rn()<.5?'rgba(255,255,255,.035)':'rgba(0,0,0,.10)';g.fillRect(rn()*W,rn()*H,.7,.7)}
 g.lineWidth=.5;for(let i=0;i<16;i++){const x=rn()*W,y=rn()*H,l=6+rn()*26,a=-.3+rn()*.6;g.strokeStyle=`rgba(235,240,240,${.05+rn()*.13})`;g.beginPath();g.moveTo(x,y);g.lineTo(x+l*Math.cos(a),y+l*Math.sin(a));g.stroke()}
 for(const[x,y,r]of[[4,H-4,7],[W-5,5,6],[60,H-2,5],[178,H-1,4]]){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(190,198,198,.34)');q.addColorStop(1,'rgba(190,198,198,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}/* углы вытерты: панель годами носили в кармане */g.restore();
 RR(g,1.4,1.4,W-2.8,H-2.8,8);g.lineWidth=1.1;g.strokeStyle=LG(g,0,0,0,H,[0,'rgba(255,255,255,.52)'],[.2,'rgba(255,255,255,.16)'],[1,'rgba(255,255,255,.05)']);g.stroke();RR(g,.5,.5,W-1,H-1,9);g.lineWidth=1;g.strokeStyle='#050606';g.stroke();
 g.strokeStyle='rgba(0,0,0,.7)';g.beginPath();g.moveTo(59.5,3);g.lineTo(59.5,H-3);g.stroke();g.strokeStyle='rgba(255,255,255,.12)';g.beginPath();g.moveTo(60.5,3);g.lineTo(60.5,H-3);g.stroke();
 RR(g,66,4.4,264,4.2,2);g.fillStyle='#020303';g.fill();g.strokeStyle='rgba(255,255,255,.2)';g.lineWidth=.6;g.beginPath();g.moveTo(68,8.9);g.lineTo(328,8.9);g.stroke();g.fillStyle=LG(g,150,0,240,0,[0,'#7d8f95'],[.4,'#d9b8e8'],[.6,'#9fe3d8'],[1,'#6c7a80']);g.fillRect(146,5.4,98,1);/* в щели застрял диск */
 RR(g,63,11,270,58+ex,5);g.fillStyle='#040506';g.fill();g.lineWidth=1;g.strokeStyle=LG(g,0,11,0,69+ex,[0,'rgba(0,0,0,.9)'],[.7,'rgba(255,255,255,.08)'],[1,'rgba(255,255,255,.36)']);g.stroke();
 for(let i=0;i<6;i++)btn(g,66+i*31,H-13,27.5,9,i+1);sm(g,'АНТИЯМА 40 с',253,H-8.2,8,'rgba(226,236,232,.72)');knob(g,31,37+ex/2,20,kn?-.7:null);g.fillStyle='#eef3f0';g.font='800 12.5px '+F;g.textAlign='center';g.textBaseline='middle';g.fillText('ОБОЧИНА',30.5,H-11.5);sm(g,'громк.',55,8.5,7,'rgba(226,236,232,.6)','right');
 g.save();g.translate(317,H-7);g.rotate(-.1);g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=4;g.shadowOffsetY=1;g.fillStyle='#f6e27a';g.fillRect(-15,-5.5,30,11);g.shadowColor='transparent';g.fillStyle='#8a1a12';g.font='800 9.5px '+F;g.textAlign='center';g.fillText('350 р.',0,.6);g.restore();
 g.save();RR(g,.5,.5,W-1,H-1,9);g.clip();tape(g,9.5,4.5,-.84,46,8);tape(g,5,5.5,-.70,40,8.5);g.restore()/* синяя изолента: без неё не играет */}

// ================= ТОЧКИ: цифры, полоски, звери
const D5={0:[14,17,17,17,17,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,6,8,16,31],3:[14,17,1,6,1,17,14],4:[2,6,10,18,31,2,2],5:[31,16,30,1,1,17,14],6:[6,8,16,30,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],9:[14,17,17,15,1,2,12]},
 D3={0:[7,5,5,5,7],1:[2,6,2,2,7],2:[7,1,7,4,7],3:[7,1,3,1,7],4:[5,5,7,1,1],5:[7,4,7,1,7],6:[7,4,7,5,7],7:[7,1,1,2,2],8:[7,5,7,5,7],9:[7,5,7,1,7]},
 CY='#5ff5dc',WH='#eafff8',AM='#ffb52e',RD='#ff5340',BL='#58bdff';
// число точками, k: во сколько раз крупнее. Возвращает, где кончилось
const num=(g,s,x,y,c,big,k=1)=>{const T=big?D5:D3,w=big?5:3,h=big?7:5;g.fillStyle=c;for(const q of String(s)){if(q===','){g.fillRect(x,y+(h-1)*k,k,2*k);x+=2*k;continue}if(q===':'){g.fillRect(x,y+k,k,k);g.fillRect(x,y+(h-2)*k,k,k);x+=2*k;continue}if(q===' '){x+=2*k;continue}const G=T[q];for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(G[j]>>(w-1-i)&1)g.fillRect(x+i*k,y+j*k,k,k);x+=(w+1)*k}return x-k};
// настоящая музыка: отвод от радио. Тихо или выключено: полоски ложатся спать
let an=null,fb=null;const lev=new Float32Array(16),pk=new Float32Array(16),nz=new Float32Array(16).fill(.2),vz=new Float32Array(16).fill(.6);/* nz, vz: тихо и громко у каждой полоски своё, поэтому пляшут все, а не только середина */
function hear(dt){const R_=RADIO._,x=R_.ctx;if(!an&&x&&R_.rad&&x.createAnalyser){an=x.createAnalyser();an.fftSize=LK?1024:2048;an.smoothingTimeConstant=.2;an.minDecibels=-88;an.maxDecibels=-18;an.r=Math.pow(10500*an.fftSize/x.sampleRate/2.4,1/16);R_.rad.connect(an);fb=new Uint8Array(an.frequencyBinCount)}
 const ok=an&&x.state==='running'&&!muted&&RADIO.on;if(ok)an.getByteFrequencyData(fb);let s=0;for(let i=0;i<16;i++){let v=0;if(ok){const a=Math.floor(2.4*Math.pow(an.r,i)),b=Math.max(a+1,Math.floor(2.4*Math.pow(an.r,i+1)));for(let k=a;k<b&&k<fb.length;k++)v=Math.max(v,fb[k]);v/=255;if(v>.05){vz[i]+=(v-vz[i])*(v>vz[i]?.5:Math.min(1,dt*.3));nz[i]+=(v-nz[i])*(v<nz[i]?.4:Math.min(1,dt*.35));v=clamp(.08+.92*(v-nz[i])/Math.max(.13,vz[i]-nz[i]),0,1)*Math.min(1,v*3)}else v=0}lev[i]+=(v-lev[i])*Math.min(1,dt*(v>lev[i]?26:9));pk[i]=Math.max(lev[i],pk[i]-dt*.7);s+=lev[i]}M.loud=s/16}
const eq=(g,x,y,h,n,w=1)=>{for(let i=0;i<n;i++){const v=lev[Math.floor(i*16/n)],k=Math.max(1,Math.round(v*h));for(let j=0;j<k;j++){const q=j/h;g.fillStyle=q>.78?RD:q>.52?AM:CY;g.fillRect(x+i*(w+1),y+h-1-j,w,1)}const p=Math.round(pk[Math.floor(i*16/n)]*h);if(p>k){g.fillStyle=WH;g.fillRect(x+i*(w+1),y+h-p,w,1)}}};
// звери: нарисованы кривыми, на точках выходят как в старом дисплее
const poly=(g,c,...p)=>{g.fillStyle=c;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.fill()};
const hat=(g,x,y,a)=>{g.save();g.translate(x,y);g.rotate(a);poly(g,'#ff4030',-3,0,3,0,-1.5,-6,-4.5,-5);g.fillStyle='#fff';g.fillRect(-3.6,-.6,7.2,1.8);g.fillRect(-6.2,-6,2.4,2.4);g.restore()};
const BEAST=[
 g=>{const c='#46b8ff';poly(g,'#2f93e6',4,.6,1,6.8,.4,.4);poly(g,c,-12,2.6,-18.6,1.6,-15.4,5,-15,10.6,-11,5);poly(g,c,.6,-6,-5.8,-11.6,-6.2,-4.4);g.fillStyle=c;g.beginPath();g.moveTo(-14,4.6);g.quadraticCurveTo(-8,-6.4,2,-7);g.quadraticCurveTo(8.6,-6.8,11,-2);g.lineTo(16.8,1);g.lineTo(16.2,2.8);g.lineTo(10,2.8);g.quadraticCurveTo(0,0,-6,1.6);g.quadraticCurveTo(-10,3,-12.6,5.6);g.fill();g.fillStyle='#d8fbff';g.beginPath();g.moveTo(15.6,2.2);g.lineTo(10,2.8);g.quadraticCurveTo(2,1.2,-4,1.2);g.quadraticCurveTo(3,-1.6,10.4,.8);g.fill();g.fillStyle='#021a22';g.fillRect(8,-2.8,2,2);g.save();g.translate(5.2,-6.4);g.scale(.86,.86);hat(g,0,0,.28);g.restore()},
 g=>{poly(g,'#ff5340',-13,-1,-12.4,4.6,12.6,4.6,13,.2,7.4,-1.2,4,-6.8,-10.4,-6.8,-11.6,-1);poly(g,'#07323a',-9,-1.4,-8.4,-5.4,-3.6,-5.4,-3.6,-1.4);poly(g,'#07323a',-2.2,-1.4,-2.2,-5.4,3.2,-5.4,5.6,-1.4);g.fillStyle='#fff';g.fillRect(-10,-8,13,1.4);g.fillStyle='#dfe9ec';for(const x of[-7.4,7.4]){g.beginPath();g.arc(x,4.8,3.1,0,7);g.fill()}g.fillStyle='#07181c';for(const x of[-7.4,7.4]){g.beginPath();g.arc(x,4.8,1.3,0,7);g.fill()}g.fillStyle='#ffe27a';g.fillRect(12,.6,2.6,2);g.fillStyle='rgba(255,226,122,.35)';g.fillRect(14.6,-.2,5,3.6)},
 g=>{g.fillStyle='#d99a52';g.beginPath();g.ellipse(-1.5,0,7,3.4,0,0,7);g.fill();poly(g,'#d99a52',3,-1,5.4,-7.4,8.6,-7,6.4,1);poly(g,'#d99a52',5.6,-8.6,11.4,-6.6,11,-4.8,6,-5.4);g.fillStyle='#ff4030';g.fillRect(10.6,-7.2,1.8,1.8);g.strokeStyle='#ffe0b0';g.lineWidth=1.1;g.beginPath();for(const s of[0,2.6]){g.moveTo(6.4-s,-8.4);g.lineTo(4.6-s,-13);g.moveTo(5.4-s,-10.8);g.lineTo(8-s,-13.4)}g.stroke();g.strokeStyle='#c98a44';g.lineWidth=1.5;g.beginPath();g.moveTo(4,2);g.lineTo(8.4,5.4);g.moveTo(3,2.4);g.lineTo(6,6.6);g.moveTo(-6.6,2);g.lineTo(-10.6,5.6);g.moveTo(-5.4,2.6);g.lineTo(-8.4,7);g.stroke();g.fillStyle='#fff';g.fillRect(-9.6,-2.6,2.4,2.2)}];
// заставка: прыжок через сугробы. x0, w: полоса дисплея, gy: снег, k: крупность. Каждый четвёртый прыжок ныряет не дельфин
const T_=3.3,JO=[0,0,1,0,0,0,2];
const hill=(x,t)=>1.6*Math.sin(x*.19+t*2.1)+1.1*Math.sin(x*.083-t*.9+1)+.7*Math.sin(x*.37+t*3.4);
function swim(g,t,x0,w,gy,k,am,top=0){/* top: выше этой строки ни снега, ни шапки, там часы */g.save();g.beginPath();g.rect(x0,top,w,DH);g.clip();const j=Math.floor(t/T_),p=(t/T_-j)*1.32-.16,b=BEAST[JO[j%JO.length]];// прыжок и нырок
 for(let i=0;i<7;i++){const s=(i*37.7+j*0)%w,y=top+(i*7.3+t*(3+i%3))%(gy-top);g.fillStyle=i%3?'rgba(234,255,248,.45)':'rgba(234,255,248,.8)';g.fillRect((x0+(s+t*-2+200)%w)|0,y|0,1,1)}/* снежок */
 const mx=x0+w*.5+(p-.5)*Math.min(w*.62,58),y=gy+4*k-Math.sin(clamp(p,-.1,1.1)*Math.PI)*am,a=(p-.5)*1.5;if(p>-.12&&p<1.12){g.save();g.translate(mx,y);g.rotate(JO[j%JO.length]?a*.6:a);g.scale(k,k);b(g);g.restore()}
 for(let x=0;x<w;x++){const h=gy-hill(x+x0,t*.5)*.7;g.fillStyle=WH;g.fillRect(x0+x,Math.round(h),1,1);g.fillStyle='rgba(70,150,190,.62)';g.fillRect(x0+x,Math.round(h)+1,1,DH)}
 for(const[c,q]of[[.0,p],[1,p-1]])if(q>-.04&&q<.2){const u=(q+.04)/.24,cx_=x0+w*.5+(c-.5)*Math.min(w*.62,58);for(let i=0;i<9;i++){const e=(i/8-.5)*2.4;g.fillStyle=i%2?WH:BL;g.fillRect(cx_+e*9*u|0,gy-2-(9*u-11*u*u)*(1-Math.abs(e)*.4)|0,1,1)}}g.restore()}
const pillar=(g,x,y,t)=>{for(let j=0;j<9;j++){g.fillStyle=(j>>1)%2?RD:WH;g.fillRect(x+3,y+j,2,1)}g.fillStyle=WH;g.fillRect(x+2,y,4,1);const k=(t*2.5|0)%3;g.fillStyle=CY;for(let r=0;r<2;r++)if(k>r){const d=2+r*2;g.fillRect(x+3-d,y+1+r,1,4-r);g.fillRect(x+4+d,y+1+r,1,4-r)}};// значок станции: верстовой столб вещает

// ================= ДИСПЛЕЙ
const lo=mk(DW,DT),L=lo.getContext('2d');let plates={},T=0,seek=0,mt=0,gl=0,dim=1,still=0,TL={},hop=9,hn=0,fx='101,7',flk=0,tall=0;const WHO={insp:'Инспектор',inspm:'Инспектор',par:'Парень на шестёрке',cop:'ДПС',megaphone:'ДПС'};
// длинное название не убегает по кругу, а стоит на каждом конце по две секунды. t сколько показываем, d сколько не влезло
const pp=(t,d)=>{const m=d/22,u=t%(4+2*m);return u<2?0:u<2+m?(u-2)*22:u<4+m?d:d-(u-4-m)*22};
// неподвижное: тёмное стекло с погашенными точками и решётка между точками
function plate(w,h,q){const id=w+'_'+h+'_'+q;if(plates[id])return plates[id];const b=mk(w*2*q,h*2*q),m=mk(w*2*q,h*2*q),g=b.getContext('2d'),e=m.getContext('2d');g.fillStyle=LG(g,0,0,0,b.height,[0,'#05303a'],[.5,'#042028'],[1,'#03151c']);g.fillRect(0,0,b.width,b.height);g.fillStyle='rgba(130,255,232,.055)';for(let i=0;i<w;i++)for(let j=0;j<h;j++)g.fillRect(i*2*q,j*2*q,1.4*q,1.4*q);
 e.fillStyle='rgba(2,14,18,.55)';for(let i=0;i<w;i++)e.fillRect((i*2+1.5)*q,0,.5*q,m.height);for(let j=0;j<h;j++)e.fillRect(0,(j*2+1.5)*q,m.width,.5*q);return plates[id]={b,m}}
// чистые буквы строкой заранее: по ходу только сдвигаем
function line(s,px,c,q){const u=mk(8,8).getContext('2d'),f=`600 ${px*q}px ${F}`;u.font=f;const w=Math.ceil(u.measureText(s).width)+12*q,r=mk(w,Math.ceil(px*1.3*q)),g=r.getContext('2d');g.font=f;g.textBaseline='middle';g.fillStyle=c;g.shadowColor='rgba(60,240,210,.8)';g.shadowBlur=5*q;g.fillText(s,6*q,r.height*.52);return{c:r,w:w/q,h:r.height/q}}
const bare=s=>s.replace(/^(«|Дискотека „)|[»“]$/g,'');
const clock=()=>{const b=(T*1.4|0)%2?':':' ';if(typeof NY!=='undefined'&&NY.on)return NY.fin?'00'+b+'00':'23'+b+'55';/* «и так весь день» */const d=new Date();return String(d.getHours()).padStart(2,'0')+b+String(d.getMinutes()).padStart(2,'0')};
// вид: o открыта, s полоска, b большой показ в салоне. g, w, h, q: куда и какой чёткости
function draw(g,vid,q,wd){const w=vid==='s'?SW:DW,h=vid==='s'?SH:vid==='o'&&tall?DT:DH,P=plate(w,h,q),C=g.canvas,t0=performance.now();L.clearRect(0,0,DW,DT);let hi=null;const l=last,nov=l.k==='song'&&T-l.at<3/* без звука сменили песню: три секунды её название */,full=vid==='o'&&R0.dataset.n==='4';/* самой длинной реплике нужен весь дисплей */
 if(vid==='s'){if(seek>0)scan_(w,h);else if(muted){hi=nov?[bare(song),14,0]:['Тихо',30,0];slp(L,2,3);if(!nov)num(L,clock(),76,4,CY,0)}else{num(L,fx,3,4,WH,0);eq(L,SW-14,2,9,6);if(!RM&&hop<0)swim(L,-hop*1.37+hn*T_,22,SW-38,10,.52,6);else hi=[bare(song),22,0]}}
 else if(seek>0)scan_(w,h);
 else if(muted&&(mt>0||vid==='b'&&!say3&&!nov)){slp(L,8,8,2);hi=['Тихо',40,30];num(L,clock(),108,2,CY,0)}
 else{const pes=vid==='b'?!say3:l.k==='song';if(!full)num(L,clock(),DW-20,1,CY,0);
  if(vid==='b'&&pes){num(L,fx,3,2,WH,1,2);L.fillStyle=AM;L.fillRect(57,2,1,14);if(muted)slp(L,84,7,1.8);else if(RM)eq(L,62,8,17,16,3);else{swim(L,T,60,DW-60,21,.8,8,7);eq(L,62,1,5,15)}hi=[bare(song),2,16,58]}
  else if(vid==='b'){/* в салоне слова на плашке внизу, а здесь кто говорит и полоски во всю ширь: дважды одно и то же не читаем */num(L,fx,3,2,WH,1,2);L.fillStyle=AM;L.fillRect(57,2,1,22);muted?slp(L,84,8,1.8):eq(L,63,8,17,16,3);hi=[l.k==='lyric'?bare(song):WHO[l.v]||'В эфире',2,16,58]}
  else if(pes){eq(L,DW-54,1,5,15);if(muted)slp(L,DW-26,11,1.6);else if(RM){pillar(L,DW-24,11,T);eq(L,DW-58,11,12,14)}else swim(L,T,82,DW-82,21,.8,8,7)}
  else if(!full)muted?slp(L,DW-34,1,.8):eq(L,DW-54,1,5,15);
  if(!pes&&!full&&/^(cop|insp|inspm|megaphone)$/.test(l.v)){{const a=(T*5|0)%2;L.fillStyle=a?RD:BL;L.fillRect(DW-64,2,3,3);L.fillStyle=a?BL:RD;L.fillRect(DW-60,2,3,3)}}}
 // помехи: строки разъехались, крупа
 if(gl>0){const k=Math.min(1,gl*3);for(let j=0;j<h;j+=1+(rn()*3|0)){const d=(rn()-.5)*14*k|0,n=1+(rn()*2|0);if(d)L.drawImage(lo,0,j,w,n,d,j,w,n)}for(let i=0;i<70*k;i++){L.fillStyle=rn()<.6?WH:rn()<.5?CY:AM;L.fillRect(rn()*w|0,rn()*h|0,1+(rn()*3|0),1)}}
 g.globalAlpha=1;g.globalCompositeOperation='source-over';g.drawImage(P.b,0,0);const ox=gl>0?(rn()-.5)*5*q*Math.min(1,gl*3):0;g.globalCompositeOperation='lighter';g.imageSmoothingEnabled=true;g.globalAlpha=(vid==='b'?.22:.6)*dim;g.drawImage(lo,0,0,w,h,ox-q,-q,C.width+2*q,C.height+2*q);g.imageSmoothingEnabled=false;g.globalAlpha=dim;g.drawImage(lo,0,0,w,h,ox,0,C.width,C.height);g.globalCompositeOperation='source-over';g.globalAlpha=1;if(vid!=='b')g.drawImage(P.m,0,0);
 // строка у каждого вида своя: полоска и дисплей в салоне рисуются по очереди и друг друга не сбивают
 if(hi&&hi[0]){const id=vid+q,s=hi[0]+(muted?1:0);let e=TL[id];if(!e||e.s!==s)e=TL[id]={s,t:T,l:line(hi[0],vid==='s'?16:hi[2]===16?20:26,muted?'#ffd9a8':'#eafff8',q)};const l=e.l,x=hi[1]*2,zw=vid==='s'?(muted&&!nov?90:SW*2-28-x-4):hi[3]?hi[3]*2-4:180,y=vid==='s'?(26-l.h)/2:hi[2]===16?28:hi[2]-14,d=l.w-10-zw;
  g.save();g.beginPath();g.rect((x-2)*q,0,(zw+4)*q,C.height);g.clip();g.globalAlpha=Math.max(.9,dim);if(d>1&&(RM||d<zw*.16))g.drawImage(l.c,(x-6)*q+ox,y*q,(zw+12)*q,l.c.height);/* чуть не влезло или без бега: строка просто поджимается */else g.drawImage(l.c,(x-6-(d>1?pp(T-e.t,d+1):0))*q+ox,y*q);g.restore()}
 M.ms+=(performance.now()-t0-M.ms)*.05;M.n++}
// поиск волны: шкала, стрелка бежит, цифры мелькают, находим всегда 101,7
function scan_(w,h){const k=1-clamp(seek/.95,0,1),e=1-Math.pow(1-k,3),v=lerp(87.5,101.7,Math.min(1,e*1.06))+(k<.8?(rn()-.5)*2.2:0),s=k>.86?'101,7':v.toFixed(1).replace('.',','),big=h>14;for(let i=0;i<=(w-8)/4;i++){L.fillStyle=i%5?'rgba(95,245,220,.5)':CY;const q=i%5?1:3;L.fillRect(4+i*4,h-1-q,1,q)}L.fillStyle=RD;const nx=6+(w-14)*(.04+.9*Math.min(1,e*1.02))|0;L.fillRect(nx,h-(big?9:6),2,big?8:5);const n=s.length>4?0:6;num(L,s,(big?36:30)+n,big?1:1,k>.86?WH:AM,1,big?2:1);for(let i=0;i<(1-k)*46;i++){L.fillStyle='rgba(234,255,248,.5)';L.fillRect(rn()*w|0,rn()*h|0,1,1)}}
// тихо: динамик перечёркнут и посапывает
function slp(g,x,y,k=1){g.fillStyle=AM;g.fillRect(x,y+2*k,2*k,3*k);poly(g,AM,x+2*k,y+2*k,x+5*k,y-.4*k,x+5*k,y+7.4*k,x+2*k,y+5*k);g.strokeStyle=RD;g.lineWidth=1.3*k;g.beginPath();g.moveTo(x-k,y-k);g.lineTo(x+8*k,y+8*k);g.stroke();const z=(T*1.2)%3|0;for(let i=0;i<=z&&k>1;i++){const a=x+20+i*0,b=0;g.fillStyle='rgba(95,245,220,.8)'}}
function wrap(u,s,w){const o=[''];for(const k of s.split(' ')){const n=o[o.length-1],t=n?n+' '+k:k;if(n&&u.measureText(t).width>w)o.push(k);else o[o.length-1]=t}return o}

// ================= ЭКРАН
let last={t:'',k:'',v:''},song='',cv=null,G=null,Q=1,R0=null,PT=null,KN=null,acc=0,seen=1,sc=0,ka=-40,TCH=false,nm='',kar=null,ps='';
const css=`
& #radio{width:${W}px;max-width:none;height:${H}px;padding:0;border-radius:9px;background:none;transition:opacity .35s}
& #radio .mgp{position:absolute;right:0;bottom:0;width:${W}px;height:${H}px;border-radius:9px;background:#1b1d1f 0 0/100% 100% no-repeat;box-shadow:0 3px 9px rgba(0,0,0,.5);transform-origin:100% 100%;transition:transform .26s cubic-bezier(.25,1.2,.45,1),opacity .18s;background-image:var(--p1)}
& #radio .mgk{position:absolute;left:11px;top:17px;width:40px;height:40px;background:0 0/100% 100% no-repeat;transition:transform .7s cubic-bezier(.3,.1,.2,1.15)}
& #radio .mgc{position:absolute;inset:auto;left:66px;top:14px;width:${DW*2}px;height:${DH*2}px;border-radius:3px}
& #radio .mgg{position:absolute;left:66px;top:14px;width:${DW*2}px;height:${DH*2}px;border-radius:3px;background:linear-gradient(102deg,rgba(255,255,255,.13) 0,rgba(255,255,255,.05) 21%,rgba(255,255,255,0) 21.6%);box-shadow:inset 0 1px 3px #000}
& #radio #rname{position:absolute;left:73px;top:15px;width:140px;font:600 12px/14px "Sofia Sans",sans-serif;color:#66efd8;white-space:nowrap;overflow:hidden}
& #radio .mgw{position:absolute;left:73px;top:29px;width:252px;height:36px;display:flex;align-items:center}
& #radio #rtext{display:block;margin:0;font:600 19px/17px ${F};letter-spacing:.15px;color:#effff9;text-shadow:0 0 5px rgba(60,240,210,.6)}& #radio #rtext::before{content:none!important}
& #radio.lyric #rtext{display:inline;color:transparent;text-shadow:none;background:linear-gradient(90deg,#ffb52e var(--p,0%),#ffe9cf var(--p,0%));-webkit-background-clip:text;background-clip:text;filter:drop-shadow(0 0 3px rgba(255,160,40,.5))}
& #radio.who #rname{color:#ffc38f}& #radio[data-g="1"] .mgw{width:154px}
/* длинная реплика: панель выше на строку, а буквы не мельчают. В четыре строки имя встаёт перед словами */
& #radio[data-h="1"]{height:${HT}px}& #radio[data-h="1"] .mgp{height:${HT}px;background-image:var(--p2)}& #radio[data-h="1"] .mgk{top:27px}& #radio[data-h="1"] :is(.mgc,.mgg){height:${DT*2}px}& #radio[data-h="1"] .mgw{height:56px}
& #radio[data-n="4"] #rname{visibility:hidden}& #radio[data-n="4"] #rtext{letter-spacing:0}& #radio.who[data-n="4"] #rtext::before{content:attr(data-w) ": "!important;color:#ffc38f}& #radio[data-n="4"] .mgw{top:15px;height:70px}
& #radio[data-sk="1"] :is(#rname,.mgw){opacity:0}
&:is(.r-z,.r-s) #radio{opacity:1;padding:0;background:none}
/* сказали и хватит: полоска дисплея в рамке */
& #radio .mgf{position:absolute;inset:0;border-radius:7px;background:linear-gradient(#4a5054,#26292b 14%,#131516);box-shadow:inset 0 1px 0 rgba(255,255,255,.34),0 0 0 1px #050606,0 2px 6px rgba(0,0,0,.45);opacity:0}
& #radio[data-mg=s]{width:204px;height:30px;border-radius:7px}& #radio[data-mg=s] :is(#rname,.mgw){visibility:hidden}& #radio[data-mg=s] .mgp{transform:scale(.6,.35);opacity:0}& #radio[data-mg=s] .mgf{opacity:1}
& #radio[data-mg=s] :is(.mgc,.mgg){left:2px;top:2px;width:${SW*2}px;height:${SH*2}px;border-radius:5px}
& #radio[data-mg=h]{opacity:0}
& #radio.mgx .mgc,& #radio .mgc.on{animation:mgon .3s}@keyframes mgon{0%{transform:scale(1,.06);filter:brightness(3)}55%{transform:scale(1,1.04);filter:brightness(1.7)}}
/* в салоне магнитола настоящая, а на экране остаются только слова */
& #radio[data-mg=c]{width:fit-content;max-width:${W}px;height:auto;bottom:calc(8px + var(--sb));padding:5px 11px 6px;background:linear-gradient(#063039,#03151c);border-radius:7px;box-shadow:inset 0 1px 3px #000,0 0 0 2px #22262a,0 0 0 3px #050606,0 2px 6px rgba(0,0,0,.45)}& #radio[data-mg=c] :is(.mgp,.mgf,.mgg,.mgc){display:none}& #radio[data-mg=c] #rname{display:none}& #radio[data-mg=c] .mgw{position:static;width:auto;height:auto}& #radio[data-mg=c] #rtext{font-size:18px!important;line-height:17px!important;letter-spacing:0;text-wrap:pretty}& #radio[data-mg=c][data-n="4"]{max-width:356px}& #radio[data-mg=c][data-n="4"] #rtext{font-size:17px!important;line-height:16px!important}& #radio.who[data-mg=c] #rtext::before{content:attr(data-w) ": "!important;color:#ffc38f}
@media(max-width:1180px){& #radio{zoom:.885}}
& #phone{bottom:calc(112px + var(--sb));transition:bottom .25s}&.mgh #phone{bottom:calc(132px + var(--sb))}/* видеозвонок встаёт над панелью: она выше прежней плашки */
@media(prefers-reduced-motion:reduce){& #radio :is(.mgp,.mgk){transition:none}& #radio .mgc{animation:none!important}}`;
// телефон: та же карточка тех же размеров, но в рамке и со стеклом, слева ручка, полоски под словами
const csst=`
& #radio{background:linear-gradient(rgba(6,48,57,.86),rgba(3,21,28,.9));box-shadow:inset 0 0 0 1px rgba(150,255,235,.20),inset 0 2px 4px rgba(0,0,0,.6),0 0 0 1px #2a3033,0 0 0 2px #060707;border-radius:6px;isolation:isolate}
& #radio p{color:#effff9;text-shadow:0 0 5px rgba(60,240,210,.55)}& #radio.lyric p{color:#ffd9a8}& #radio.who p::before{color:#ffc38f}& #radio p::before{color:#66efd8}
& #radio .mgc{position:absolute;inset:auto 0 0 0;width:100%;height:5px;z-index:-1;opacity:.6;border-radius:0 0 5px 5px}
& #radio .mgk{position:absolute;left:-9px;top:50%;width:16px;height:16px;margin-top:-8px;border-radius:50%;background:radial-gradient(circle at 40% 34%,#5d6569 0,#25292b 46%,#101213 62%,#0a0b0c);box-shadow:0 0 0 1px #050606,0 0 6px 1px rgba(60,240,210,.75);transition:transform .7s cubic-bezier(.3,.1,.2,1.15)}& #radio .mgk::after{content:"";position:absolute;left:7px;top:1px;width:2px;height:5px;border-radius:1px;background:#8ffbe4}
/* дворы, телефон стоя: в счёте три строки, под ним «Крутилки» и множитель. Карточка встаёт ниже их всех, «До курантов» видно */
@media(max-width:480px) and (orientation:portrait){&:has(:is(#party.fest,#krb):not([hidden])) :is(#note,#radio){top:calc(218px + var(--st))!important}}
@media(prefers-reduced-motion:reduce){& #radio .mgk{transition:none}}`;
function dom(){TCH=document.body.classList.contains('touch');R0=$i('radio');PT=$i('rtext');const s=document.createElement('style');s.textContent=(TCH?csst:css).replace(/&/g,TCH?':is(#_#_#_,body.touch)':':is(#_#_#_#_,body:not(.touch))');document.head.append(s);cv=document.createElement('canvas');cv.className='mgc';cv.setAttribute('aria-hidden','true');
 const el=c=>{const d=document.createElement('div');d.className=c;d.setAttribute('aria-hidden','true');return d};KN=el('mgk');
 if(TCH){cv.width=96;cv.height=4;G=cv.getContext('2d');KN.style.transform='rotate(-40deg)';R0.append(cv,KN);return}
 PT.before(Object.assign(document.createElement('div'),{className:'mgw'}));PT.previousSibling.append(PT);const p=el('mgp');p.append(KN);R0.prepend(el('mgf'),p,cv,el('mgg'));R0.dataset.mg='h';sizeC('o')}
const sizeC=v=>{Q=LK?1:Math.min(2,Math.max(1,Math.ceil(devicePixelRatio||1)));const w=(v==='s'?SW:DW)*2*Q,h=(v==='s'?SH:tall?DT:DH)*2*Q;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}G=cv.getContext('2d')};
// пластик рисуется один раз, в меню, когда шрифты уже здесь
let atl=null,atx=null;function art(){const k=2,pic=ex=>{const a=mk(W*k,(H+ex)*k),g=a.getContext('2d');g.scale(k,k);face(g,false,ex);return a};if(!TCH){const b=mk(80,80),u=b.getContext('2d'),f=(c,n,e)=>c.toBlob(z=>{const s=URL.createObjectURL(z);(M.im=M.im||{})[n]=Object.assign(new Image(),{src:s});/* держим под рукой: высокая панель встаёт без пустого кадра */e.style.setProperty(n,`url(${s})`);c.width=c.height=1});u.scale(2,2);knob(u,20,20,20,0,0);f(pic(0),'--p1',R0);f(pic(HT-H),'--p2',R0);f(b,'background-image',KN);KN.style.transform='rotate(-40deg)'}if(atl){skin(atl.getContext('2d'));atx.needsUpdate=true}}
// размер букв: коротко, значит крупно; длинное ложится в две строки; не влезло крупно, значит панель выше и строк три или четыре. Мельче 17 точек почти не бывает
const mu=mk(8,8).getContext('2d');
function fit(t,sg,who){const w=sg?144:242,m=innerWidth<=1180?1:0,L=(z,s,w)=>{mu.font=`600 ${z}px ${F}`;return wrap(mu,s,w).length};/* m: в узком окне панель уменьшена, буквам нужен запас */
 let n=1,z=sg?22:27;for(;z>22&&L(z,t,w)>1;)z--;if(z<=22&&L(z,t,w)>1){n=2;while(z>(sg?14:19+m)&&L(z,t,w)>2)z--;if(!sg&&L(z,t,w)>2){n=3;z=21;while(z>18+m&&L(z,t,w)>3)z--;if(L(z,t,w)>3){n=4;z=20;while(z>13&&L(z,(who?who+': ':'')+t,w+6)>4)z--}}}
 const h=n>2?1:0;R0.dataset.n=n;R0.dataset.g=sg?1:0;R0.dataset.h=h;PT.style.font=`600 ${z}px/${n===4?Math.min(17.5,z*.95):n>1?Math.min(18,z*.92):z*1.1}px ${F}`;M.fz=z;if(h!==tall){tall=h;if(M.st==='o'){sizeC('o');draw(G,'o',Q)}}}
// слова песни: сколько спето. Ноты строки известны, гласные в словах тоже
function kara(x){kar=null;ps='';const t=last.t;if(!x||!x.times||!x.dur){PT.style.setProperty('--p','0%');return}mu.font=PT.style.font;const full=mu.measureText(t).width||1,at=[0];for(let i=0;i<t.length;i++)if(/[аеёиоуыэюя]/i.test(t[i]))at.push(mu.measureText(t.slice(0,i+1)).width/full);at[at.length-1]=1;kar={x,at,d:RADIO._.cur};PT.style.setProperty('--p','0%')}
function karS(){if(!kar||!kar.d)return;if(muted){if(ps!=='0%'){ps='0%';PT.style.setProperty('--p',ps)}return}const n=RADIO._.ctx.currentTime-kar.d.t0,T=kar.x.times;let i=0;while(i<T.length&&T[i]<=n)i++;const b=i<T.length?T[i]:kar.x.t+kar.x.dur,a=i?T[i-1]:b,f=i?clamp((n-a)/Math.max(.05,Math.min(b-a,.5)),0,1):0,k=T.length?clamp((i-1+f)/T.length,0,1)*(kar.at.length-1):0,j=Math.floor(k),p=lerp(kar.at[j],kar.at[Math.min(j+1,kar.at.length-1)],k-j),s=(p*100).toFixed(1)+'%';if(s!==ps)PT.style.setProperty('--p',ps=s)}
// из RADIO.onText: что показали и какого рода
M.on=(t,k,x)=>{last={t,k,v:x&&x.voice||'',at:T};if(k==='song'){song=t;if(seek>.25)seek=Math.max(seek,.25)}if(!R0||TCH)return;fit(t,k==='song',x&&{insp:1,inspm:1,par:1,cop:1}[x.voice]?WHO[x.voice]:'');k==='lyric'?kara(x):kar=null};
M.seek=()=>{if(!R0||muted)return;seek=.95;ka+=95;if(KN)KN.style.transform=`rotate(${ka}deg)`};M.hit=k=>{gl=Math.max(gl,.18+.3*k)};
const show=v=>{if(v===M.st)return;M.st=v;R0.dataset.mg=v;if(v==='o'||v==='s'){sizeC(v);cv.classList.remove('on');void 0;requestAnimationFrame(()=>cv.classList.add('on'));acc=1}};
let lsh=0,lq=0,gc=0;/* помехи не чаще раза в пять секунд: в погоне трясёт всё время */const knock=k=>{if(gc>(k>.75?2.5:0))return;gc=5;M.hit(k)};
function step(dt){if(!R0||M.off)return;/* off: для замера, без магнитолы *//* дисплей живёт по настоящим часам: в замедлении музыка-то играет */dt=Math.min(ORB.r||dt||0,.1);if(state==='pause')return;T+=dt;flk+=((gl>0?1:0)-flk)*Math.min(1,dt*7);const B=document.body.classList,cab=camMode===2&&(state==='play'||state==='pause')&&!INTRO.on,txt=PT.textContent;
 if(seek>0)seek-=dt;if(mt>0)mt-=dt;if(gl>0)gl-=dt;{const d=shake-lsh;lsh=shake;gc-=dt;if(d>.055)knock(clamp(d*5,0,1));if(QUAKE.v<-.7&&lq>=-.7)knock(.6);lq=QUAKE.v}
 still=car.speed<1&&car.speed>-1?still+dt:0;{const w=1-.16*WX.nt-(still>4?.14*WX.nt:0);dim+=(w-dim)*Math.min(1,dt*1.5)}
 if(TCH){if(!B.contains('k-rad')&&!cab)return;acc+=dt;if(acc<(LK?.125:.07))return;hear(acc);if(B.contains('k-rad')){G.clearRect(0,0,96,4);eq(G,0,0,4,32,2)}say3=B.contains('k-rad')&&last.k!=='song'&&txt===last.t;if(cab)in3();acc=0;return}
 /* слова кончились, и прежний код вернул название: это не новость, второй раз панель не открываем */
 const back=txt===song&&last.k!=='song',open=txt&&!back&&!(muted&&last.k==='song'&&T-last.at>3)/* звук выключен: название мелькнуло, и снова «Тихо» */&&!B.contains('r-s')&&!B.contains('r-z'),w=open||seek>0||mt>0?cab&&!(seek>0||mt>0)?'c':cab?'s':'o':song||muted?'s':'h';
 B.toggle('mgh',!!tall&&w==='o');const sk=seek>0||mt>0&&muted?'1':'0';if(R0.dataset.sk!==sk)R0.dataset.sk=sk;M.open=open;say3=open&&last.k!=='song';show(cab&&open&&last.k==='song'?'s':w);
 if(M.st==='s'&&!muted){hop-=dt;if(hop<-2.4){hop=M.loud>.03?14:6;hn++}}else hop=Math.max(hop,8);acc+=dt;const f=LK?.125:M.st==='s'&&!cab?.075:.055;if(acc<f)return;const a=acc;acc=0;hear(a);
 if((sc-=a)<0){sc=.45;const c=getComputedStyle(R0);seen=c.visibility!=='hidden'&&!R0.hidden}if(seen){if(kar&&open)karS();if(M.st==='o'||M.st==='s')draw(G,M.st,Q)}if(cab)in3()}

// ================= САЛОН: ящик на торпеде справа от руля. Два вызова рисования: ящик и дисплей
let d3=null,dg=null,dt3=null,uM={value:0};const P3=[.060,.558,.405];
function skin(g){g.save();g.setTransform(512/W,0,0,512/W,0,0);face(g,true);g.restore();const y=136;g.fillStyle='#1b1d1f';g.fillRect(0,y,512,120);for(let i=0;i<900;i++){g.fillStyle=rn()<.5?'rgba(255,255,255,.04)':'rgba(0,0,0,.14)';g.fillRect(rn()*256,y+rn()*120,1.5,1.5)}g.fillStyle=LG(g,256,0,384,0,[0,'#3a4043'],[.5,'#7d8588'],[1,'#454c4f']);g.fillRect(256,y,128,60);/* изолента: тёмная, мятая, края залоснились */g.fillStyle=LG(g,384,0,512,0,[0,'#0a1322'],[.14,'#182b48'],[.5,'#13233d'],[.86,'#1a2f4e'],[1,'#09111f']);g.fillRect(384,y,128,60);g.save();g.beginPath();g.rect(384,y,128,60);g.clip();for(let i=0;i<13;i++){const v=y+i*4.8+rn()*3,k=(rn()-.4)*13;g.lineWidth=1+rn()*1.6;g.strokeStyle='rgba(3,8,24,.55)';g.beginPath();g.moveTo(384,v);g.lineTo(512,v+k);g.stroke();g.lineWidth=.8;g.strokeStyle='rgba(120,160,225,.28)';g.beginPath();g.moveTo(384,v+1.6);g.lineTo(512,v+k+1.6);g.stroke()}g.restore();
 const q=g.createRadialGradient(320,y+90,4,320,y+90,28);q.addColorStop(0,'#4a5054');q.addColorStop(.7,'#1c1f21');q.addColorStop(1,'#0c0d0e');g.fillStyle=q;g.fillRect(256,y+60,128,60)}
function cabin3(){const g=new THREE.Group(),w=.180,h=w*H/W,dp=.055,out=[],put=(geo,uv,m)=>{const p=geo.index?geo.toNonIndexed():geo;if(uv){const u=p.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,uv[0]+(uv[2]-uv[0])*u.getX(i),uv[1]+(uv[3]-uv[1])*u.getY(i))}if(m)p.applyMatrix4(m);out.push(p)},X=(x,y,z,rx=0,ry=0,rz=0)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(1,1,1)),
  PL=[.02,.02,.48,.44],ME=[.51,.25,.74,.46],TA=[.76,.25,.99,.46],KB=[.52,.01,.73,.22],B3=(a,b,c,uv,m)=>put(new THREE.BoxGeometry(a,b,c),uv,m);
 // лицо с фаской
 {const s=new THREE.Shape(),r=.0048,a=w/2,b=h/2;s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);const e=new THREE.ExtrudeGeometry(s,{depth:.012,bevelEnabled:true,bevelThickness:.002,bevelSize:.0018,bevelSegments:2,curveSegments:3}).toNonIndexed(),p=e.attributes.position,n=e.attributes.normal,u=e.attributes.uv;e.clearGroups();for(let i=0;i<p.count;i++){if(n.getZ(i)>.5)u.setXY(i,clamp((p.getX(i)+a)/w,.002,.998),1-(1-clamp((p.getY(i)+b)/h,.004,.996))*(512/W*H/256));else u.setXY(i,.1+p.getX(i),.2+p.getY(i))}put(e,null,X(0,0,-.012))}
 B3(w*.95,h*.9,dp,PL,X(0,0,-.012-dp/2));// корпус
 B3(w*1.06,.0022,.05,ME,X(0,-h/2-.0032,-.026));for(const s of[-1,1])B3(.0022,h*.86,.024,ME,X(s*(w/2+.0042),-.004,-.024));// скоба из жести
 for(const[x,l]of[[-1,.004],[1,.017]])put(new THREE.CylinderGeometry(.0016,.0016,l,6),ME,X(x*(w/2+.0052+l/2),.003,-.022,0,0,Math.PI/2)),put(new THREE.CylinderGeometry(.0042,.0042,.0018,8),ME,X(x*(w/2+.0052+l),.003,-.022,0,0,Math.PI/2));/* один саморез длиннее других: какой был */
 put(new THREE.CylinderGeometry(.0098,.0104,.011,20,1),KB,X((31/W-.5)*w,(.5-37/H)*h,.0052,Math.PI/2));B3(.0012,.0062,.0008,[.45,.93,.451,.931],X((31/W-.5)*w-.0035,(.5-37/H)*h+.0052,.0112,0,0,.6));// ручка
 B3(.0015,h*1.03,.07,TA,X(-w/2-.0024,0,-.035));B3(.0078,h+.0074,.0011,TA,X(-w*.5+.0020,0,.0026,0,0,.05));B3(.0042,h+.0058,.0011,TA,X(-w*.5+.0038,-.0004,.0032,0,0,-.045));B3(.0085,.0012,.05,TA,X(-w*.5+.0022,h/2+.0032,-.022));// синяя изолента в обхват
 atl=mk(512,256);skin(atl.getContext('2d'));atx=new THREE.CanvasTexture(atl);atx.encoding=THREE.sRGBEncoding;atx.anisotropy=4;const I=car.M.int,m=new THREE.MeshStandardMaterial({map:atx,roughness:.55,metalness:0,emissive:0xffffff,emissiveMap:atx,emissiveIntensity:.24});m.onBeforeCompile=I.onBeforeCompile;m.customProgramCacheKey=()=>'cab';M.mat=m;
 let n=0;for(const q of out)n+=q.attributes.position.count;const G3=new THREE.BufferGeometry();for(const[k,s]of[['position',3],['normal',3],['uv',2]]){const a=new Float32Array(n*s);let o=0;for(const q of out){a.set(q.attributes[k].array,o);o+=q.attributes[k].array.length}G3.setAttribute(k,new THREE.BufferAttribute(a,s))}const body=new THREE.Mesh(G3,m);body.castShadow=false;body.receiveShadow=true;g.add(body);
 d3=mk(DW*2,DH*2);dg=d3.getContext('2d');dt3=new THREE.CanvasTexture(d3);dt3.encoding=THREE.sRGBEncoding;dt3.generateMipmaps=false;dt3.minFilter=THREE.LinearFilter;const dm=new THREE.MeshBasicMaterial({map:dt3,fog:false});M.dm=dm;const dv=new THREE.Mesh(new THREE.PlaneGeometry(w*DW*2/W,h*DH*2/H),dm);dv.position.set(((66+DW)/W-.5)*w,(.5-(14+DH)/H)*h,.0027);g.add(dv);
 g.position.set(...P3);g.rotation.set(0,0,0);g.quaternion.setFromEuler(new THREE.Euler(-.20,Math.PI-.26,0,'YXZ'));car.g.add(g);M.g=g;d3.getContext('2d').fillStyle='#04222a';dg.fillRect(0,0,d3.width,d3.height)}
let n3=0,say3=false;function in3(){if(!d3)return;draw(dg,'b',1);dt3.needsUpdate=true;M.dm.color.setScalar(.94-.16*WX.nt);n3++}
// пятно от дисплея на торпеде: добавка в шейдер обивки, лампы не прибавилось
if(window.VID&&VID.cab){const f=VID.cab;VID.cab=s=>{f(s);s.uniforms.uMg=uM;s.fragmentShader='uniform float uMg;\n'+s.fragmentShader.replace('#include <aomap_fragment>',`#include <aomap_fragment>\n{vec3 m_=(vC-vec3(${P3[0]-.02},${P3[1]-.035},${P3[2]-.05}))*vec3(1.,1.5,1.5);totalEmissiveRadiance+=(diffuseColor.rgb+.03)*vec3(.16,.95,.80)*exp(-dot(m_,m_)*75.)*uMg;}`)}}
// ================= ЗАПУСК: вместе с машиной, ещё в меню
{const f=buildCar;buildCar=s=>{f(s);try{dom();cabin3();art();if(document.fonts)Promise.all([document.fonts.load('800 12px '+F),document.fonts.load('600 12px '+F)]).then(()=>{if(R0)art();TL={};if(!TCH){plate(SW,SH,Q);plate(DW,DH,Q);plate(DW,DT,Q)}plate(DW,DH,1);in3()});
 const m=MSG.step;MSG.step=dt=>{m(dt);step(dt);uM.value=(.7+1.6*WX.nt)*(muted?.7:1)*dim*(1-.4*flk)/* тряхнуло: свет один раз плавно просел, а не задрожал */};
 const n=RADIO.next;RADIO.next=()=>{n();M.seek()};const u=RADIO.mute;let was=muted;RADIO.mute=b=>{u(b);if(!!b!==was){was=!!b;mt=1.5;seek=0;acc=1;last.at=-9}}}catch(e){console.error('магнитола',e)}}}
M._={draw,face,get cv(){return cv},get lev(){return lev},get last(){return last},get song(){return song},get seek(){return seek},get gl(){return gl},get dim(){return dim},get an(){return an},get n3(){return n3},get seen(){return seen},hop(v){hop=v},get flk(){return flk},get T(){return T}};
return M})();
