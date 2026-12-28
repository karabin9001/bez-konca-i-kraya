// Щиток «Кочка»: приборы слева внизу той же породы, что магнитола «Обочина». Литой пластик, циферблат с крупным числом, экран с Кочкой, манометр нитро, схема передач. window.SPID
// Завод сделал шкалу до 160. Дальше хозяин дописал сам, на малярном скотче. Манометр нитро тоже поставил сам: чужой, хромированный, торчит над панелью. На скотче подписан и режим дрифта.
// На экране сама Кочка точками, сбоку: что отвалилось, то погасло, чемоданы держатся до последнего. В небе вместо неё канистра.
// Пластик рисуется на холсте один раз (и ещё раз, если сменился размер или вид). Каждый кадр двигается только стрелка. Цифры, слова и машинка меняются, когда меняется значение.
// ВАЖНО про кадры: всё, что поворачивается (стрелка, её тень, стрелка нитро), это SVG без will-change, а не холст. Холст всегда едет отдельным слоем; стоит слою повернуться, и видеопроцесс каждый кадр пересобирает всю картинку и ждёт 4–9 мс: терялся каждый третий кадр. Неподвижные холсты безвредны.
// Игра зовёт SPID.set({v,gear,hp,nit,burn,fuel,cab}) из hud(). Чего в вызове нет, то не трогаем: слова о машине, пометку нитро, дрифт и бензин пишут прежние файлы в свои прежние места (#hpt, #nit em, #drm, #azsf).
window.SPID=(()=>{
const S={ms:0,n:0/* сколько стоил последний рисунок и сколько раз рисовали */},$i=i=>document.getElementById(i),B=()=>document.body.classList,RM=matchMedia('(prefers-reduced-motion:reduce)').matches,F='"Sofia Sans Extra Condensed","Arial Narrow",sans-serif',G=Math.PI/180,cl=(x,a,b)=>x<a?a:x>b?b:x;
const W=340,H=136,P=12;// щиток и запас под тень
const A0=160,AK=11/9,VP=183.5;// угол нуля, градусов на 1 км/ч, упор стрелки. Размах 220: низ круга свободен под число
const TE='#8ff0dc',WH='#f0fff9',GL='#2fe6c4',CR='#ece0b4',CY='#5ff5dc',AM='#ffb52e',RD='#ff6a4d';
let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;// свой жребий: общий не трогаем
const el=(c,t='i',p)=>{const d=document.createElement(t);d.className=c;d.setAttribute('aria-hidden','true');if(p)p.append(d);return d};
const LG=(g,x0,y0,x1,y1,...s)=>{const q=g.createLinearGradient(x0,y0,x1,y1);for(const[p,c]of s)q.addColorStop(p,c);return q};
const RG=(g,x,y,a,b,...s)=>{const q=g.createRadialGradient(x,y,a,x,y,b);for(const[p,c]of s)q.addColorStop(p,c);return q};
const RR=(g,x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()};
const O=(g,x,y,r,a=0,b=7)=>{g.beginPath();g.arc(x,y,r,a,b)};
let K=1;// точек экрана в одной точке рисунка
const lit=(g,c,b,f)=>{g.shadowColor=c;g.shadowBlur=b*K;f();g.shadowBlur=0};
const tx=(g,t,x,y,s,c,w=800,al='center')=>{g.fillStyle=c;g.font=`${w} ${s}px ${F}`;g.textAlign=al;g.textBaseline='alphabetic';g.fillText(t,x,y+s*.335)};// y: середина цифр

// ================= ПЛАСТИК: тень, зерно, царапины, вытертые углы, фаска
function plast(g,pa,w,h,sc=14){g.save();g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=8*K;g.shadowOffsetY=3*K;g.fillStyle='#17191b';pa();g.fill();g.restore();
 g.save();pa();g.clip();g.fillStyle=LG(g,0,0,0,h,[0,'#4d5357'],[.10,'#363b3e'],[.5,'#232628'],[.92,'#15171a'],[1,'#090a0a']);g.fillRect(-2,-2,w+4,h+4);
 g.fillStyle=LG(g,0,0,w,h*1.5,[0,'rgba(255,255,255,0)'],[.42,'rgba(255,255,255,.05)'],[.5,'rgba(255,255,255,.012)'],[1,'rgba(0,0,0,0)']);g.fillRect(0,0,w,h);
 for(let i=w*h*.13|0;i--;){g.fillStyle=rn()<.5?'rgba(255,255,255,.045)':'rgba(0,0,0,.13)';g.fillRect(rn()*w,rn()*h,.8,.8)}
 g.lineWidth=.5;for(let i=0;i<sc;i++){const x=rn()*w,y=rn()*h,l=6+rn()*24,a=-.3+rn()*.6;g.strokeStyle=`rgba(235,240,240,${.05+rn()*.12})`;g.beginPath();g.moveTo(x,y);g.lineTo(x+l*Math.cos(a),y+l*Math.sin(a));g.stroke()}
 for(const[x,y,r]of[[w-4,4,7],[w-3,h-3,8],[w*.62,h,5]]){g.fillStyle=RG(g,x,y,0,r,[0,'rgba(190,198,198,.34)'],[1,'rgba(190,198,198,0)']);g.fillRect(x-r,y-r,2*r,2*r)}
 pa();g.lineWidth=3.6;g.strokeStyle=LG(g,0,0,0,h,[0,'rgba(255,255,255,.42)'],[.3,'rgba(255,255,255,.16)'],[1,'rgba(255,255,255,.05)']);g.stroke();g.restore();pa();g.lineWidth=1.1;g.strokeStyle='#050606';g.stroke()}
// утопленное окно под стеклом
function okno(g,x,y,w,h,r,c0,c1){RR(g,x-1.6,y-1.6,w+3.2,h+3.2,r+1.6);g.fillStyle=LG(g,0,y-2,0,y+h+2,[0,'#050606'],[.6,'#0d0e0f'],[1,'#5a6165']);g.fill();RR(g,x,y,w,h,r);g.fillStyle=LG(g,0,y,0,y+h,[0,c0],[1,c1]);g.fill()}
function disp(g,x,y,w,h){okno(g,x,y,w,h,3.5,'#063039','#03151c');g.save();RR(g,x,y,w,h,3.5);g.clip();g.fillStyle='rgba(0,8,10,.34)';for(let i=x;i<x+w;i+=2)g.fillRect(i,y,.6,h);for(let i=y;i<y+h;i+=2)g.fillRect(x,i,w,.6);g.fillStyle=LG(g,0,y,0,y+5,[0,'rgba(0,0,0,.6)'],[1,'rgba(0,0,0,0)']);g.fillRect(x,y,w,5);g.fillStyle='rgba(255,255,255,.055)';g.beginPath();g.moveTo(x,y);g.lineTo(x+w*.24,y);g.lineTo(x+w*.17,y+h);g.lineTo(x,y+h);g.fill();g.restore()}
const vint=(g,x,y,a)=>{g.fillStyle='rgba(0,0,0,.55)';O(g,x,y+.5,3.7);g.fill();g.fillStyle=LG(g,x-3,y-3,x+3,y+3,[0,'#aab3b5'],[.5,'#5e666a'],[1,'#2b3032']);O(g,x,y,3);g.fill();g.strokeStyle='#0c0d0e';g.lineWidth=.9;g.beginPath();g.moveTo(x-Math.cos(a)*2.3,y-Math.sin(a)*2.3);g.lineTo(x+Math.cos(a)*2.3,y+Math.sin(a)*2.3);g.stroke()};
// малярный скотч: рваные концы, складка
const sko=(g,x,y,a,l,h)=>{g.save();g.translate(x,y);g.rotate(a);const pa=()=>{g.beginPath();g.moveTo(-l/2,-h/2);g.lineTo(l/2,-h/2);for(let i=1;i<6;i++)g.lineTo(l/2-(i%2?1.5:.1),-h/2+h*i/6);g.lineTo(l/2,h/2);g.lineTo(-l/2,h/2);for(let i=5;i>0;i--)g.lineTo(-l/2+(i%2?1.5:.1),-h/2+h*i/6);g.closePath()};g.shadowColor='rgba(0,0,0,.7)';g.shadowBlur=3*K;g.shadowOffsetY=1*K;g.fillStyle=LG(g,0,-h/2,0,h/2,[0,'#f7edc6'],[.5,CR],[1,'#d6c78f']);pa();g.fill();g.shadowColor='transparent';pa();g.clip();g.strokeStyle='rgba(120,96,40,.22)';g.lineWidth=.6;for(let i=0;i<4;i++){const q=-l/2+l*(i+.3+rn()*.5)/4;g.beginPath();g.moveTo(q,-h/2);g.lineTo(q+1.5,h/2);g.stroke()}g.restore()};
// от руки, шариковой ручкой
const ruka=(g,x,y,a,k,c)=>{g.save();g.translate(x,y);g.rotate(a);g.scale(k,k);g.strokeStyle=c;g.lineWidth=1.75;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(-8.4,-2.4);g.lineTo(-6.1,-4.9);g.lineTo(-6.5,4.8);
 g.moveTo(1.6,-3.6);g.bezierCurveTo(-.4,-6,-3.6,-4.2,-2.4,-1.8);g.bezierCurveTo(-1.4,0,1.7,.4,1.5,2.8);g.bezierCurveTo(1.2,5.6,-3.4,5.3,-3.1,2.4);g.bezierCurveTo(-2.8,0,1.4,-.8,1.6,-3.6);
 g.moveTo(6.9,-4.5);g.bezierCurveTo(3.4,-5,3.2,4.6,5.9,4.8);g.bezierCurveTo(8.9,5,9.5,-3.4,6.4,-4.7);g.stroke();g.restore()};

// ================= ЦИФЕРБЛАТ. Цифры стоят снаружи рисок, стрелка кончается на рисках: ничего не режет
// R: козырёк, st: через сколько подписи, sm: маленький (планшет)
function krug(g,x,y,R,st,sm){const f=R-(sm?5.4:8.4),z=sm?12.5:13.5,t1=sm?24.5:37.6,t0=t1-(sm?6.5:9),n=t1+13;
 g.fillStyle=LG(g,x-R*.7,y-R*.7,x+R*.7,y+R*.7,[0,'#727b7f'],[.28,'#3a4043'],[.6,'#1f2224'],[1,'#0f1112']);O(g,x,y,R-1);g.fill();for(let i=R*30|0;i--;){const a=rn()*6.3,r=f+2+rn()*(R-f-3);g.fillStyle=rn()<.5?'rgba(255,255,255,.05)':'rgba(0,0,0,.14)';g.fillRect(x+Math.cos(a)*r,y+Math.sin(a)*r,.8,.8)}
 g.fillStyle=LG(g,x-R*.7,y-R*.7,x+R*.7,y+R*.7,[0,'#030404'],[.5,'#0b0c0d'],[1,'#6b7478']);O(g,x,y,f+(sm?2.4:3.6));g.fill();
 g.fillStyle=LG(g,0,y-f,0,y+f,[0,'#1a6660'],[.5,'#36a096'],[1,'#54cbbd']);O(g,x,y,f+(sm?1.4:2.4));g.fill();/* бирюзовый ободок, как у приборов в салоне */
 g.fillStyle='#04090b';O(g,x,y,f);g.fill();g.save();O(g,x,y,f);g.clip();g.fillStyle=RG(g,x,y,t0*.55,f,[0,'rgba(20,112,112,0)'],[.55,'rgba(20,112,112,.15)'],[.86,'rgba(26,140,138,.28)'],[1,'rgba(46,205,194,.46)']);g.fillRect(x-f,y-f,2*f,2*f);g.fillStyle=LG(g,0,y-f,0,y-f+12,[0,'rgba(0,0,0,.62)'],[1,'rgba(0,0,0,0)']);g.fillRect(x-f,y-f,2*f,12);g.restore();
 for(let v=0;v<=160;v+=10){const a=(A0+v*AK)*G,b=v%20?t1-4.6:t0,c=Math.cos(a),s=Math.sin(a);g.strokeStyle=v%20?'rgba(200,236,228,.75)':WH;g.lineWidth=v%20?1.2:sm?2:2.4;g.beginPath();g.moveTo(x+c*b,y+s*b);g.lineTo(x+c*t1,y+s*t1);g.stroke()}
 for(let v=0;v<=160;v+=st){const a=(A0+v*AK)*G;const c=Math.cos(a),s=Math.sin(a);g.font=`800 ${z}px ${F}`;const r=t1+(sm?2:2.6)+Math.abs(c)*g.measureText(v).width/2+Math.abs(s)*z*.345;/* просвет до риски у всех одинаковый, хоть 0, хоть 160 */lit(g,'rgba(47,230,196,.8)',3,()=>tx(g,v,x+c*r,y+s*r,z,WH))}
 // после 160 дописано от руки
 const a=(A0+180*AK)*G,c=Math.cos(a),s=Math.sin(a);g.strokeStyle=CR;g.lineCap='round';g.lineWidth=sm?1.6:2.2;g.beginPath();g.moveTo(x+c*(t0+1),y+s*(t0-.6));g.lineTo(x+c*(t1+.6)+.6,y+s*(t1+.6)-.6);g.stroke();g.lineCap='butt';if(!sm){sko(g,x+c*n+2.6,y+s*n+.6,-.13,27,15.5);ruka(g,x+c*n+2.4,y+s*n+.6,-.15,1.06,'#1b3c97')}return{f,n,t0,t1}}
// окошко счётчика: чёрный барабан. Без перегородок: число стоит посередине, хоть 7, хоть 87, хоть 187
function barab(g,x,y,w,h){okno(g,x,y,w,h,2.5,'#101314','#0b0d0e');g.fillStyle=LG(g,0,y,0,y+h,[0,'#050607'],[.28,'#23282a'],[.5,'#2f3538'],[.74,'#1f2426'],[1,'#040505']);g.fillRect(x+.5,y,w-1,h)}
// рычаг: схема передач, как на ручке. Включённая горит плашкой
const GP={1:[-1,-1],2:[-1,1],3:[0,-1],4:[0,1],5:[1,-1],R:[1,1]};
function rych(g,x,y,dx,dy,fs=13){g.strokeStyle='rgba(190,206,202,.62)';g.lineWidth=1.1;g.beginPath();g.moveTo(x-dx,y);g.lineTo(x+dx,y);for(let i=-1;i<2;i++){g.moveTo(x+i*dx,y-dy+7);g.lineTo(x+i*dx,y+dy-7)}g.stroke();for(const k in GP)tx(g,k,x+GP[k][0]*dx,y+GP[k][1]*dy,fs,'#b9c8c4',600)}

// ================= КОЧКА ТОЧКАМИ, едет вправо. Буква: кусок. Порядок в TER: как теряем, число: при какой целости отваливается
const TER={a:86/* передний бампер */,b:76/* крыло, фара живёт с ним */,c:66/* задний бампер */,d:56/* дверь */,e:47/* капот */,f:37/* заднее колесо */,g:27/* заднее крыло */,h:18/* крыша и стойки */,i:8/* переднее колесо */,j:0/* чемоданы: едут до последнего */},KUS=Object.keys(TER);
const MB=['         jjjjj','        jjjjjjj jjjjj','        jjjjjjj jjjjj jjjj','      h  h  h  h  h  h  h','     hhhhhhhhhhhhhhhhhhhh','    hh       hh        hhh','    h        hh         hhh','   hh        hh          hhh','  hhhhhhhhhhhhhhhhhhhhhhhhhhh eeeee','                            eeeeeeeee',' ggggggggggg dddddddddddd bbbbbbbbbbb',' ggggggggggg d  ddddddddd bbbbbbbbb**',' gggg        dddddddddddd bb      b**',' ggg  fffff  dddddddddddd b iiiii bbb',' ggg fffffff dddddddddddd  iiiiiii bb','ccc  ff   ff dddddddddddd  ii   ii aaa','ccc  ff f ff               ii i ii aaa','     ff   ff               ii   ii','     fffffff               iiiiiii','      fffff                 iiiii'];
const MM=['      jjjj jjj jj','      jjjj jjj jj','     hhhhhhhhhhhhhh','    hh    h      hh','   hh     h       hh','   hhhhhhhhhhhhhhhhhh eeeee','                     eeeeee',' gggggggg ddddddddd',' gggggggg d ddddddd bbbbbb*',' gg       ddddddddd b    b*',' g  ffff  ddddddddd  iiii b','cc ff  ff ddddddddd ii  iiaa','   ff  ff           ii  ii','    ffff             iiii'];
const kar=(M,s,d)=>{const o={};M.forEach((r,j)=>[...r].forEach((c,i)=>{if(c===' ')return;const k=c==='*'?'b':c;(o[k]=o[k]||[]).push([i*s,j*s,d,c==='*'])}));return o};
const NIV={f:{M:kar(MB,3,2.4),w:38*3,h:20*3,s:3,d:2.4},c:{M:kar(MM,2,1.7),w:28*2,h:14*2,s:2,d:1.7}};
const nivu=(g,L,on,c,gh)=>{for(const k of on)for(const[x,y,d,f]of L.M[k]||[]){g.fillStyle=f&&!gh?'#fff3cf':c;g.fillRect(x,y,d,d)}};
// канистра и деления: сколько бензина осталось в небе. Те же точки
const KAN={f:[12,20,8,2,3],c:[8,14,8]};// в салоне места мало: деление не двумя точками, а чертой в 3, шаг 5, все восемь влезают
function bak(g,L,id,n,c){const[kw,kh,N_,bw,st]=KAN[id],s=L.s,d=L.d,p=(i,j)=>g.fillRect(i*s,j*s,d,d),y0=id==='f'?4:2;for(let q=0;q<N_;q++){g.fillStyle=q<n?c:'rgba(120,240,222,.13)';for(let j=y0+3;j<kh;j++)if(!bw)g.fillRect(19+q*5,j*s,3,d);else for(let i=0;i<bw;i++)p(kw+2+q*st+i,j)}
 g.fillStyle=c;
 for(let j=y0;j<kh;j++)for(let i=0;i<kw;i++){const a=(j-y0-2)/(kh-y0-3)*(kw-3)+1,x=j>y0+1&&j<kh-1&&i>0&&i<kw-1&&(Math.abs(i-a)<.75||Math.abs(i-(kw-1-a))<.75);if(j===y0&&(i<1||i>kw-2)||x)continue;p(i,j)}for(let i=1;i<kw/2;i++)p(i,y0-2);p(2,y0-1);p(Math.ceil(kw/2)-1,y0-1)}

// ================= ВИДЫ: f компьютер, c из-за руля, t планшет, p телефон
const V={f:{w:W,h:H,cx:68,cy:68,R:68},c:{w:252,h:60},t:{w:98,h:98,cx:49,cy:49,R:49}};
const kont=(g,w=W,h=H)=>{const f=11,cy=36-f,dx=Math.sqrt((68+f)**2-(68-cy)**2);g.beginPath();g.moveTo(68,h);g.arc(68,68,67.5,90*G,Math.atan2(cy-68,dx));g.arc(68+dx,cy,f,Math.atan2(68-cy,-dx),90*G,true);g.arcTo(w,36,w,h,9);g.arcTo(w,h,68,h,9);g.closePath()};
const EX=141,EY=43,EW=128,EH=87,MX=305,MY=34,GX=305,GY=110,CW=17.5;// экран, манометр, схема передач, ширина цифры
const podsk=new Path2D('M14 150L45 150A14.03 14.03 0 0 0 57.15 142.98L67.53 125.02A34.03 34.03 0 0 1 126.47 125.02L136.85 142.98A14.03 14.03 0 0 0 149 150L186 150A10 10 0 0 1 186 170L149 170A34.03 34.03 0 0 1 119.53 152.98L109.15 135.02A14.03 14.03 0 0 0 84.85 135.02L74.47 152.98A34.03 34.03 0 0 1 45 170L14 170A10 10 0 0 1 14 150Z M91 59A40 40 0 0 1 171 59A40 40 0 0 1 91 59Z M108.5 59A22.5 22.5 0 0 0 153.5 59A22.5 22.5 0 0 0 108.5 59Z M121.5 59A9.5 9.5 0 0 1 140.5 59A9.5 9.5 0 0 1 121.5 59Z M38 35.25L73 35.25A7.25 7.25 0 0 1 73 49.75L38 49.75A7.25 7.25 0 0 1 38 35.25Z M24 65.75L70 65.75A7.25 7.25 0 0 1 70 80.25L24 80.25A7.25 7.25 0 0 1 24 65.75Z'),vani=(g,x,y,s)=>{const k=s*.0069;g.save();g.translate(x+s*.17,y-s*.3);g.scale(k,k);g.translate(-100,-94.5);g.fillStyle='rgba(226,190,70,.58)';g.fill(podsk);g.restore()};// тихо, внизу слева от числа: стрелка туда не доходит, марка читается на любой скорости
const RIS={
 f(g){plast(g,()=>kont(g),W,H);krug(g,68,68,68,20,0);vani(g,28.5,100.5,11.5);barab(g,68-CW*1.5,84,CW*3,28);tx(g,'км/ч',68,120.4,12.5,'#d8efe8',600);
  disp(g,EX,EY,EW,EH);g.fillStyle='rgba(143,240,220,.2)';g.fillRect(EX+6,EY+65.5,EW-12,1);
  // манометр: чужой, хромированный, торчит над панелью
  g.save();g.shadowColor='rgba(0,0,0,.75)';g.shadowBlur=6*K;g.shadowOffsetY=2.5*K;g.fillStyle='#0b0c0d';O(g,MX,MY,28);g.fill();g.restore();g.fillStyle=LG(g,MX-20,MY-20,MX+20,MY+20,[0,'#f4f8f8'],[.3,'#9aa4a7'],[.52,'#4e575b'],[.75,'#aab4b7'],[1,'#5b6468']);O(g,MX,MY,27.4);g.fill();g.fillStyle='#0a0c0d';O(g,MX,MY,24.8);g.fill();g.fillStyle='#04090c';O(g,MX,MY,24.2);g.fill();
  knop(g,MX-28,68,56,19);rych(g,GX,GY,15.5,11,14);vint(g,133,128,2.2)},
 c(g){const w=V.c.w,h=V.c.h;plast(g,()=>RR(g,.5,.5,w-1,h-1,8),w,h,8);barab(g,8,7,CW*3,31);tx(g,'км/ч',8+CW*1.5,48.6,12.5,'#d8efe8',600);rych(g,83.5,30,12.5,12.5,13.5);disp(g,106,6,139,48)},
 t(g){g.save();g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=7*K;g.shadowOffsetY=2*K;g.fillStyle='#17191b';O(g,49,49,48);g.fill();g.restore();krug(g,49,49,49,40,1);barab(g,28.75,58.5,40.5,21.5);tx(g,'км/ч',49,86,11.5,'#d8efe8',600)}};
const knop=(g,x,y,w,h)=>{RR(g,x-1.4,y-1.4,w+2.8,h+2.8,4);g.fillStyle='#060707';g.fill();RR(g,x,y,w,h,3);g.fillStyle=LG(g,0,y,0,y+h,[0,'#5c6468'],[.16,'#3d4346'],[.6,'#292d30'],[1,'#17191b']);g.fill();g.fillStyle='rgba(255,255,255,.16)';g.fillRect(x+2.5,y+.8,w-5,.8)};
// поверх стрелок: втулки и блик стекла
const VER={f(g){vtul(g,68,68,9);blik(g,68,68,59)},t(g){vtul(g,49,49,6);blik(g,49,49,43)}};
const vtul=(g,x,y,r)=>{g.fillStyle='rgba(0,0,0,.55)';O(g,x+.6,y+1.8,r+.8);g.fill();g.fillStyle=LG(g,x-r,y-r,x+r,y+r,[0,'#8a9498'],[.4,'#33393c'],[1,'#0c0d0e']);O(g,x,y,r);g.fill();g.fillStyle=LG(g,x-r,y-r,x+r,y+r,[0,'#15181a'],[1,'#454c50']);O(g,x,y,r*.66);g.fill()};
const blik=(g,x,y,r)=>{g.save();O(g,x,y,r);g.clip();g.fillStyle=LG(g,x-r,y-r,x+r*.2,y+r*.2,[0,'rgba(255,255,255,.17)'],[.55,'rgba(255,255,255,.045)'],[1,'rgba(255,255,255,0)']);g.beginPath();g.moveTo(x-r,y+r*.3);g.quadraticCurveTo(x-r*.35,y-r*.45,x+r*.55,y-r);g.lineTo(x-r,y-r);g.fill();g.restore()};
const sv=(c,p,h)=>{const d=document.createElement('div');d.innerHTML=`<svg class="${c}" aria-hidden="true">${h}</svg>`;const e=d.firstChild;p.append(e);return e};// поворачиваемое только так
const ig=(e,l,q,c)=>{const w=l+2;e.setAttribute('viewBox',`${-w} -5 ${2*w} 10`);e.style.width=2*w+'px';e.style.height='10px';e.innerHTML=(c?'':'<linearGradient id="spig" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="-2.4" y2="2.4"><stop stop-color="#ffc27a"/><stop offset=".4" stop-color="#ff8f30"/><stop offset="1" stop-color="#e2660c"/></linearGradient>')+`<path fill="${c||'url(#spig)'}" d="M${-q}-2.7 ${l-2}-1.45 ${l} 0 ${l-2} 1.45 ${-q} 2.7Z"/>`};// стрелка: лёжа, вправо
const MEM={willReadFrequently:true};// рисуем процессором: холсты мелкие и почти не меняются, видеокарте лучше не мешать
const pic=(c,w,h,f,ox=0,oy=0)=>{const g=c.getContext('2d',MEM);c.width=Math.round(w*K);c.height=Math.round(h*K);c.style.width=w+'px';c.style.height=h+'px';g.setTransform(c.width/w,0,0,c.height/h,0,0);g.translate(ox,oy);f(g);return c};

// ================= РАЗМЕТКА. Имена прежние: dial, gear, hpbox, hp, hpt. #nit, #drm, #azsf, #spd добавляют в #hpbox их хозяева
let dash,dial,box,N={},mode='',cellS=[],nitE=null;
function dom(){dash=$i('dash');box=$i('hpbox');const o=$i('dial');dial=document.createElement('div');dial.id='dial';dial.setAttribute('aria-hidden','true');o.replaceWith(dial);
 N.art=el('vna','canvas',dial);N.win=el('vnw','div',dial);for(let i=0;i<3;i++){cellS.push({e:el('vnl','span',N.win),n:-9})}
 N.sh=sv('vnh',dial,'');N.ne=sv('vnn',dial,'');N.ne.id='needle';N.ver=el('vnt','canvas',dial);N.ca=el('vni','canvas',dial);N.cb=el('vni','canvas',dial);N.gear=el('vng','b',dial);N.gear.id='gear';
 const s=document.createElement('style');s.textContent=css.replace(/&/g,':is(#_#_#_#_,body:not(.touch))')+cst.replace(/&/g,':is(#_#_#_#_,body.touch)');document.head.append(s)}
// манометр живёт внутри #nit: его классы burn, low, full, no ставит nitro.js, вид следует за ними
function nitro(){const n=$i('nit');if(!n)return;nitE=n;const m=N.mn=el('vnm','div',n);N.mb=el('vmb','canvas',m);N.mo=el('vmo','canvas',m);N.mc=sv('vmc',m,`<path fill="#070d11" d="M${-MR} 0A${MR} ${MR} 0 0 1 ${MR} 0Z"/><path fill="#1a2a32" d="M-22.2 0A22.2 22.2 0 0 1 22.2 0H13.8A13.8 13.8 0 0 0-13.8 0Z"/><path fill="${WH}" d="M-23-1.3H-4V1.3H-23Z"/>`);N.mc.setAttribute('viewBox',`${-MR} ${-MR} ${2*MR} ${2*MR}`);N.mt=el('vmt','canvas',n);if(mode)mano()}
const MR=24;function mano(){if(!N.mn||mode!=='f')return;const w=MR*2,du=(g,a,b)=>{g.lineWidth=8.4;g.strokeStyle=LG(g,-20,0,20,0,[0,a],[1,b]);O(g,0,0,18,Math.PI,2*Math.PI);g.stroke()};
 pic(N.mb,w,MR,g=>du(g,'#2f8fe0','#8fd6ff'),MR,MR);pic(N.mo,w,MR,g=>du(g,'#ff7a1c','#ffc25a'),MR,MR);
 pic(N.mt,w,w,g=>{for(let i=0;i<=4;i++){const a=(180+45*i)*G;g.strokeStyle=i%2?'#04090c':WH;g.lineWidth=i%2?1.4:1.6;g.beginPath();g.moveTo(Math.cos(a)*22.6,Math.sin(a)*22.6);g.lineTo(Math.cos(a)*(i%2?13.4:18.4),Math.sin(a)*(i%2?13.4:18.4));g.stroke()}g.fillStyle='#04090c';O(g,0,0,MR,0,Math.PI);g.fill();vtul(g,0,0,4.2);tx(g,'Нитро',0,12.4,14,WH);blik(g,0,0,MR)},MR,MR)}
function art(){const v=V[mode];if(!v)return;const z=parseFloat(getComputedStyle(dash).zoom)||1;K=cl((devicePixelRatio||1)*z,1,3);S.n++;const t=performance.now();sd=7;pic(N.art,v.w+2*P,v.h+2*P,g=>RIS[mode](g),P,P);
 if(v.R){const l=mode==='f'?38:25,q=mode==='f'?9:3;ig(N.ne,l,q);ig(N.sh,l,q,'rgba(0,0,0,.5)');pic(N.ver,v.w,v.h,VER[mode])}
 mano();zz='';niva();S.ms=performance.now()-t}
// машинка: горит всё, что выше своего порога; самое слабое мигает. Отвалилось: трижды моргнуло и погасло. Перерисовка только при перемене
const ST={hp:100,fuel:null,was:101};let zz='',mre=[];
function niva(){const L=NIV[mode];if(!L)return;const hp=ST.hp,fu=ST.fuel,x=fu!==null?fu:hp/100,lv=x<(fu!==null?.15:.3)?2:x<(fu!==null?.35:.62)?1:0,col=[CY,AM,RD][lv],n=fu!==null?Math.ceil(x*KAN[mode][2]-.02):0,on=[],bl=[];
 if(hp>ST.was)mre=[];for(const k of KUS){const t=TER[k];if(hp>t)(hp<=t+6&&k!=='j'?bl:on).push(k);else if(!RM&&ST.was>t&&ST.was<=100&&fu===null&&!mre.includes(k)&&k!=='j')mre.push(k)}ST.was=hp;
 const id=mode+K+(fu!==null?'f'+n+lv:'h'+on+'|'+bl+'|'+mre+lv);if(id===zz)return;zz=id;S.z=(S.z||0)+1;if(dash.dataset.z!==''+lv)dash.dataset.z=lv;
 const lit_=(g,f)=>{g.shadowColor=col;g.shadowBlur=2.6*K;f();g.shadowBlur=0},w=L.w+8,h=L.h+8,q=fu!==null?[]:mre.length?mre:bl;
 pic(N.ca,w,h,g=>{if(fu!==null)return lit_(g,()=>bak(g,L,mode,n,col));nivu(g,L,KUS,'rgba(120,240,222,.13)',1);lit_(g,()=>nivu(g,L,q===mre?on.concat(bl):on,col))/* пока один кусок отваливается, соседний слабый просто горит, мигать начнёт потом */},4,4);
 pic(N.cb,w,h,g=>{if(q.length)lit_(g,()=>nivu(g,L,q,q===mre?AM:col))},4,4);N.cb.className='vni'+(q.length?q===mre?' die':' bl':'')}

// ================= СТИЛИ
const lcd='color:#effff9;text-shadow:0 0 5px rgba(60,240,210,.55)';
const css=`
& #dash{display:block;width:${W}px;height:${H}px;left:calc(16px + var(--sl));bottom:calc(16px + var(--sb));gap:0;contain:layout style}& #dash[hidden]{display:none}
& #dial{position:absolute;inset:0;z-index:0;width:auto;height:auto;opacity:1}& #dial>*{position:absolute}
& #hpbox{position:static;width:auto;margin:0;padding:0;background:none;text-shadow:none}& #hp{display:none}
& .vna{left:-${P}px;top:-${P}px}& .vnt{left:0;top:0}
& .vnw{left:${68-CW*1.5}px;top:84px;width:${CW*3}px;height:28px;overflow:hidden;display:flex;justify-content:center}& .vnl{flex:none;width:${CW}px;text-align:center;font:800 37px/28px ${F};color:#fffdf2}& .vnl:empty{display:none}
& .vnn,& .vnh{left:68px;top:68px;margin:-5px 0 0 -40px;transform-origin:40px 5px}& .vnh{margin-top:-2.6px;opacity:.8}
& .vni{left:${EX+7-4}px;top:${EY+3-4}px}& .bl{animation:spbl 1.1s infinite}& .die{animation:spdie .62s forwards}@keyframes spbl{0%,55%{opacity:1}60%,96%{opacity:.06}}@keyframes spdie{0%,20%,42%,64%{opacity:1}10%,31%,53%,100%{opacity:0}}
& .vng{left:${GX}px;top:${GY}px;width:14px;height:17px;margin:-8.5px 0 0 -7px;border-radius:3px;background:#8ff0dc;box-shadow:0 0 6px rgba(47,230,196,.7);font:800 15.5px/17.6px ${F};color:#04211d;text-align:center}& #dash.fu .vng{visibility:hidden}
& :is(#hpt,#azsf,#nit em){position:absolute;left:${EX}px;top:${EY+65.5}px;width:${EW}px;height:21px;margin:0;padding:0;font:600 16.5px/21.5px ${F};letter-spacing:.1px;text-align:center;white-space:nowrap;${lcd};animation:none}
& #azsf{display:none}& #azsf:is(.on,.ok){display:block;color:#ffc861}& #azsf.on{animation:spmi .9s steps(1) infinite}& #hpbox:has(#azsf:is(.on,.ok)) #hpt,& #hpbox:has(#nit em.on) :is(#hpt,#azsf){visibility:hidden}
& #dash[data-z="1"] #hpt{color:#ffcf7a;text-shadow:0 0 5px rgba(255,170,40,.5)}& #dash[data-z="2"] #hpt{color:#ff9f86;text-shadow:0 0 5px rgba(255,90,50,.55)}
& #nit{position:static;margin:0;opacity:1}& #nit b{display:block;font-size:0;line-height:0}& #nit>i{display:none}
& #nit em{color:#a9deff;opacity:0;transition:opacity .15s}& #nit em.on{opacity:1}& #nit em::before{content:"Нитро: "}
& #nit kbd{position:absolute;left:${MX-28}px;top:68px;width:56px;height:19px;font-size:0;text-align:center;opacity:1;border-radius:3px;box-shadow:inset 0 0 0 1px rgba(143,240,220,.34);color:#a5f6e4;text-shadow:0 0 6px rgba(47,230,196,.9)}& #nit kbd::after{content:"Shift";display:block;font:800 15px/19.5px ${F};letter-spacing:.3px}
& #nit.low kbd{color:#ffc861;text-shadow:none;background:#0b0d0e;box-shadow:inset 0 2px 4px #000}& #nit.low kbd::after{content:"пусто"}& #nit.burn kbd{color:#2a1202;background:linear-gradient(#ff9d3e,#ffb865);text-shadow:none;box-shadow:inset 0 2px 3px rgba(80,20,0,.6),0 0 8px rgba(255,139,43,.6)}& #nit.burn kbd::after{content:"горит";line-height:21px}
& .vnm{position:absolute;left:${MX-MR}px;top:${MY-MR+2}px;width:${MR*2}px;height:${MR}px;overflow:hidden;border-radius:${MR}px ${MR}px 0 0}& .vnm>*{position:absolute;left:0;top:0}& .vmc{width:${MR*2}px;height:${MR*2}px}& .vmo{opacity:0}& #nit.burn .vmo{opacity:1;animation:spog .14s infinite alternate steps(2)}@keyframes spog{to{opacity:.72}}& .vmt{position:absolute;left:${MX-MR}px;top:${MY-MR+2}px}
&.notes :is(.vnm,.vmt){opacity:.4}
& #nit.full>.vnm{animation:spfu .7s 2}& #nit.full kbd{animation:spfk .7s 2}& #nit.no kbd{animation:spno .28s}
@keyframes spfu{50%{background:#bfe9ff}}@keyframes spfk{50%{background:#8ff0dc;color:#04211d;text-shadow:none}}@keyframes spno{25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}@keyframes spmi{60%{opacity:.35}}
/* малярный скотч с подписью режима. Длинная подпись складывается в две строки */
& #drm{position:absolute;display:block;left:138px;bottom:${H-39}px;width:max-content;max-width:137px;margin:0;padding:1px 7px 2px 9px;box-sizing:border-box;font:800 16px/18px ${F};letter-spacing:.1px;white-space:normal;text-wrap:balance;color:#22305c;text-shadow:none;background:linear-gradient(90deg,rgba(120,96,40,0) 22%,rgba(120,96,40,.2) 22.5%,rgba(120,96,40,0) 24%,rgba(120,96,40,0) 71%,rgba(120,96,40,.16) 71.5%,rgba(120,96,40,0) 73%),linear-gradient(#f7edc6,${CR} 50%,#d9cb96 90%,#a89a64);border-radius:0;transform:rotate(-1.1deg);clip-path:polygon(0 0,100% 0,calc(100% - 2px) 20%,100% 36%,calc(100% - 2px) 54%,100% 72%,calc(100% - 2px) 88%,100% 100%,0 100%,2px 84%,0 66%,2px 48%,0 30%,2px 14%);transition:opacity .3s}& #drm:not(.on){display:none}
& #drm b{margin-left:5px;padding:0 5px;border-radius:3px;background:#22305c;color:#fbf3d2;font:800 14px/16px ${F};opacity:1;display:inline-block}
/* из-за руля: щиток уже есть в машине, на экране остаётся узкая планка */
& #dash.cab{width:${V.c.w}px;height:${V.c.h}px;bottom:calc(8px + var(--sb))}& #dash.cab :is(.vnn,.vnh,.vnt,.vnm,.vmt){display:none}
& #dash.cab .vnw{left:8px;top:7px;height:31px}& #dash.cab .vnl{font:800 38px/31px ${F}}& #dash.cab .vng{left:83.5px;top:30px}
& #dash.cab .vni{left:107px;top:20.5px}
& #dash.cab :is(#hpt,#azsf,#nit em){left:106px;top:6px;width:139px;height:18px;font-size:16px;line-height:19px}
& #dash.cab #nit>i{display:block;position:absolute;left:173px;top:26.5px;width:68px;height:8px;margin:0;border-radius:0;background:rgba(120,240,222,.16);animation:none;-webkit-mask:repeating-linear-gradient(90deg,#000 0 5px,#0000 5px 7px);mask:repeating-linear-gradient(90deg,#000 0 5px,#0000 5px 7px)}& #dash.cab #nit>i>i{background:#6cc4ff}& #dash.cab #nit.burn>i>i{background:#ff9a3c}
& #dash.cab #nit b::before{content:"Нитро";position:absolute;left:173px;top:37.5px;font:600 14.5px/15px ${F};${lcd}}
& #dash.cab #nit kbd{left:206px;top:37.5px;width:35px;height:14px;border-radius:2.5px;text-shadow:none}& #dash.cab #nit kbd::after{font-size:13.5px;line-height:14.5px;letter-spacing:0}& #dash.cab #nit.low kbd{background:none;box-shadow:none}
& #krb{left:calc(16px + var(--sl))}&:has(#dash.cab) #krb{bottom:calc(100px + var(--sb))}/* в салоне щиток ниже, и кнопка опускается к нему */
& #dash.cab #drm{left:10px;bottom:${V.c.h-1.5}px;max-width:none;white-space:nowrap}
@media(max-width:1180px){& #dash:not(.cab){bottom:calc(14px + var(--sb))}}/* магнитола в узком окне мельче и стоит на 14 */
@media(prefers-reduced-motion:reduce){& :is(#azsf,.vnm,.vmo,#nit kbd,.die){animation:none!important}& .bl{animation:none;opacity:.45}& .die{opacity:0}}`;
// телефон и планшет
const cst=`
& :is(#hpbox,#dial)>:is(.vnm,.vmt){display:none}& #dial>*{position:absolute}
& :is(.vni,.vng){display:none}
& #hpbox{background:linear-gradient(rgba(6,48,57,.9),rgba(3,21,28,.92));box-shadow:inset 0 2px 4px rgba(0,0,0,.6),0 0 0 1px #2a3033,0 0 0 2px #060707;border-radius:6px;text-shadow:none;display:flex;flex-direction:column}& :is(#hp,#nit){order:1}/* строка бензина встаёт на место слов о машине, над полоской */
& #spd{font:800 19px/18px ${F};letter-spacing:.2px;${lcd}}& :is(#hpt,#azsf){font:600 14px/14px ${F};${lcd}}& #azsf:is(.on,.ok){color:#ffc861}
& #hp{background:#16262e;box-shadow:none;border-radius:2px}& #hp i{background:#8ff0dc}& #hp i.mid{background:#ffb52e}& #hp i.low{background:#ff6a48}
@media(max-width:620px),(max-height:480px){& #dial{display:none}& #hpbox{width:max-content;min-width:88px;padding:1px 7px 3px;margin:-4px 0 0 4px/* слева слова «до Владивостока», снизу карточка событий: рамка их не касается */}& #spd{font-size:18px;line-height:16px}& #hp{height:4px;margin:1px 0 0}& #hpt{margin-top:0;overflow:visible}&:not(.k-hp) #hpt{display:none}& :is(#hpt,#azsf){font-size:13.5px;line-height:13px}}
@media(min-width:621px) and (min-height:481px){& #dash{gap:0;align-items:center}& #dial{position:relative;width:98px;height:98px;flex:none;opacity:1;z-index:1}& .vna{left:-${P}px;top:-${P}px}& .vnt{left:0;top:0}
 & .vnw{left:28.75px;top:58.5px;width:40.5px;height:21.5px;overflow:hidden;display:flex;justify-content:center}& .vnl{flex:none;width:13.5px;text-align:center;font:800 28px/21.5px ${F};color:#fffdf2}& .vnl:empty{display:none}
 & .vnn,& .vnh{left:49px;top:49px;margin:-5px 0 0 -27px;transform-origin:27px 5px}& .vnh{margin-top:-3px;opacity:.8}
 & #hpbox{width:140px;margin-left:-8px;padding:6px 9px 8px 16px}& :is(#hpt,#azsf){display:block;font-size:16px;line-height:17px;white-space:nowrap;opacity:1!important}& #azsf:not(.on,.ok){display:none}& #hp{height:5px;margin:5px 0 0}&:has(#azsf:is(.on,.ok)) #hpt{display:none}
 & #drm{color:#22305c;background:linear-gradient(#f7edc6,${CR} 50%,#d9cb96);border-radius:0;font:800 15px/19px ${F}}}`;

// ================= КАЖДЫЙ КАДР
let tch=0,gt=0;const mera=()=>{tch=B().contains('touch')||!gt&&matchMedia('(pointer:coarse)').matches/* класс touch ставит game.js один раз, а он грузится позже. Пошла игра (gt), верим только классу: у ноутбука-планшета палец может появиться посреди езды */?innerWidth>620&&innerHeight>480?'t':'p':0},vid=c=>tch||(c?'c':'f');// окно спрашиваем при смене размера, а не каждый кадр
let azs=null,lu=false,lv=-1,tv=0,la=1e9,ln=-1,lg='',lc=null;const GD={f:[15.5,11],c:[12.5,12.5]};
function razm(c){const m=vid(c);if(m===mode)return;mode=m;dash.classList.toggle('cab',m==='c');mre=[];if(m!=='p')art();lv=-1;la=1e9;ln=-1;lg='';for(const q of cellS)q.n=-9}
const chislo=v=>{const s=[v>99?Math.floor(v/100)%10:-1,v>9?Math.floor(v/10)%10:-1,v%10];for(let i=0;i<3;i++){const c=cellS[i];if(c.n!==s[i]){c.n=s[i];c.e.textContent=s[i]<0?'':s[i]}}};// пустая клетка пропадает, и число само встаёт под ось
S.set=o=>{if(!gt){gt=1;if(!dash)dom();mera()}if(!nitE)nitro();if(o.cab!==undefined)lc=!!o.cab;razm(lc);
 if(mode==='p')return S;
 if(o.v!==undefined){const v=Math.abs(o.v)||0,t=performance.now();if(lv<0||(Math.abs(v-lv)>.62||v<.5&&lv)&&t-tv>95){tv=t;lv=Math.round(v);chislo(lv)}/* на границе двух чисел не мигает, меняется не чаще десяти раз в секунду: иначе в разгоне его не прочесть */
  if(mode!=='c'){let a=A0+Math.min(v,VP)*AK;if(v>VP&&!RM)a-=.9*Math.abs(Math.sin(t*.031))*Math.min(1,(v-VP)/3)/* упёрлась и дрожит */;if(Math.abs(a-la)>.06){la=a;const q=`rotate(${a.toFixed(2)}deg)`;N.ne.style.transform=q;N.sh.style.transform=q}}}
 if(mode==='t')return S;
 if(o.gear!==undefined&&o.gear!==lg){lg=o.gear;const p=GP[lg]||GP[1],d=GD[mode];N.gear.textContent=lg;N.gear.style.transform=`translate(${p[0]*d[0]}px,${p[1]*d[1]}px)`}
 let z=0;if('fuel'in o){if(!azs)azs=$i('azsf');const f=typeof o.fuel==='number'?cl(o.fuel,0,1):azs&&azs.className?cl(parseInt(azs.textContent.replace(/\D+/g,''))/45||0,0,1)/* на заправке та же канистра, наливается вместе со строкой azs.js */:null;const u=typeof o.fuel==='number';if(u!==lu){lu=u;dash.classList.toggle('fu',u)}/* в небе передачи ни к чему: плашка гаснет */if(f!==ST.fuel){ST.fuel=f;z=1}}if(o.hp!==undefined&&o.hp!==ST.hp){ST.hp=o.hp;z=1}if(z)niva();
 if(o.nit!==undefined&&N.mc&&mode==='f'){const n=cl(o.nit,0,1);if(Math.abs(n-ln)>.004||n!==ln&&(n===0||n===1)){ln=n;N.mc.style.transform=`rotate(${(180*n).toFixed(1)}deg)`}}
 return S};
S.redraw=()=>{if(dash&&mode&&mode!=='p')art()};// шрифты пришли, размер окна сменился
{let t=0;addEventListener('resize',()=>{clearTimeout(t);t=setTimeout(()=>{if(!dash)return;mera();const m=mode;razm(lc);if(m===mode)S.redraw()},160)});let r=0;document.addEventListener('contextrestored',e=>{if(dash&&dash.contains(e.target)){clearTimeout(r);r=setTimeout(S.redraw,150)}},true);/* видеокарта сбросилась, и холсты опустели: рисуем заново */const dp=()=>matchMedia(`(resolution:${devicePixelRatio}dppx)`).addEventListener('change',()=>{S.redraw();dp()},{once:true});try{dp()}catch{}/* окно перетащили на экран другой плотности */document.addEventListener('animationend',e=>{if(e.animationName==='spdie'&&mre.length){mre=[];niva()}});document.fonts&&Promise.all([`600 14px ${F}`,`800 14px ${F}`].map(f=>document.fonts.load(f,'0км/ч'))).then(()=>S.redraw()).catch(()=>{});if($i('dash')){dom();mera();razm(false)}/* собрать и нарисовать загодя, в меню, а не в первом кадре езды */}
S._={get mode(){return mode},N,ST,W,H};
return S})();
