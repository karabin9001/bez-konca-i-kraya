// Гараж: внешность и железо. Железо меняет числа физики в car.js (WR, DROOP, KS, MASS, ARB, TN, TX_).
const GARAGE={};
// в функции, а не в блоке: из блока имена вроде show протекают наружу и подменяют чужие
(()=>{
const el=i=>document.getElementById(i);
const COLORS=[['Красная','#a3190f'],['Белая','#b4b7b0'],['Синяя','#1c4a78'],['Охра','#b8791f'],['Хаки','#4a5230'],['Чёрная','#15171b'],['Баклажан','#4a1840'],['Мятная','#7fb59a']];
// d — прибавки: pow — мощность, dry/wet/off — сцепление, hole — урон от ям, front — удар спереди, mass — кг, hold — удержание груза
const OPT={
 finish:{t:'Краска',o:[['Глянец'],['Матовая'],['Металлик']]},
 door:{t:'Дверь и багажник',o:[['С разборки'],['В цвет']]},
 decal:{t:'Наклейки',o:[['Без наклеек'],['Полосы'],['Камуфляж'],['Пламя'],['Хохлома'],['«Не ДПС»'],...(window.NAKL?NAKL.R.slice(6).map(r=>[r.n]):[])]},
 tint:{t:'Тонировка',o:[['Нет'],['Лёгкая'],['Глухая']]},
 neon:{t:'Свечение',o:[['Как у людей'],['Легендарное']]},
 susp:{t:'Подвеска',o:[['Заводская','Как в 1980-м'],['Лифт','Ямы вдвое мягче, но валится в поворотах',{hole:.5,droop:-.09,ks:.92,arb:.45,off:.04}],['Занижение','Цепче в поворотах, каждая яма больнее',{hole:1.5,droop:.09,ks:1.5,arb:1.6,dry:.07,wet:.05,off:-.08,bog:1.4}]]},
 wheels:{t:'Колёса',o:[['Штатные','Едут, и ладно'],['Зубастые','По обочине и полю, на асфальте скользят',{wr:.40,off:.22,bog:.45,dry:-.07,wet:-.05,snow:.09,hole:.85,mass:30}],['Литые','Цепкие на асфальте, на обочине беспомощны',{wr:.345,dry:.07,wet:.03,off:-.12,snow:-.07,bog:1.7,hole:1.2,mass:-10}]]},
 bumper:{t:'Бампер',o:[['Заводской','Тонкий, зато родной'],['Силовой','Удар спереди почти вдвое слабее, плюс 90 кг',{front:.55,mass:90}]]},
 snorkel:{t:'Шноркель',o:[['Нет','Дышит как может'],['Есть','Мотор дышит глубже и тянет сильнее',{pow:.09,mass:6}]]},
 lampbar:{t:'Люстра',o:[['Нет','Встречные замечают поздно'],['Есть','Встречные раньше жмутся к обочине',{seen:155,light:1.35,mass:8}]]},
 rack:{t:'Багажник',o:[['Обычный','Держит, что привязано'],['Экспедиционный','Вещи теряются вдвое реже, плюс 50 кг',{hold:.5,mass:50}]]}};
const LOOK=['finish','door','decal','tint','neon'],IRON=['susp','wheels','bumper','snorkel','lampbar','rack'];
const BASE={paint:'#a3190f',num:'К 031 ОТ',reg:'50',finish:0,door:0,decal:0,tint:0,neon:0,susp:0,wheels:0,bumper:0,snorkel:0,lampbar:0,rack:0};
const SETS=[['Дедушкина',{}],
 ['Болотная',{paint:'#4a5230',num:'О 777 ЙЙ',reg:'50',finish:1,door:1,decal:2,susp:1,wheels:1,bumper:1,snorkel:1,lampbar:1,rack:1}],
 ['На низком',{paint:'#4a1840',num:'К 001 ОТ',reg:'99',finish:2,door:1,decal:3,tint:2,susp:2,wheels:2}],
 ['Почти ДПС',{paint:'#b4b7b0',num:'А 000 АА',reg:'77',door:1,decal:5,lampbar:1,bumper:1}],
 ['Расписная',{paint:'#15171b',num:'У 123 ЗР',reg:'52',door:1,decal:4,wheels:2}],
 ['Легендарная',{paint:'#15171b',num:'Р 777 ГБ',reg:'25',finish:2,door:1,neon:1,wheels:2,lampbar:1}],
 ['Бабушкин ковёр',{paint:'#a3190f',num:'К 080 ВР',reg:'37',finish:1,door:1,decal:6}],
 ['В свитере',{paint:'#a3190f',num:'О 031 ЛЬ',reg:'35',finish:1,door:1,decal:7,susp:2,wheels:2}],
 ['Раллийная',{paint:'#1c4a78',num:'Р 080 АЛ',reg:'125',door:1,decal:8,susp:1,wheels:1,bumper:1,snorkel:1,lampbar:1}]];
let cfg={...BASE},P=null,ready=false,run=null,now=null,lkP='',lkD='';/* run: что навесили пит-стопы, живёт до конца заезда и в store не пишется */const eff=()=>now=run?{...cfg,...run}:cfg;
const W0={WR,DROOP,KS,MASS,ARB,pow:TN.pow,dry:TN.dry,wet:TN.wet,off:TN.off,snow:TN.snow};
const clean=c=>{const o={...BASE};if(!c||typeof c!=='object')return o;for(const k in OPT)if(Number.isInteger(c[k])&&OPT[k].o[c[k]])o[k]=c[k];if(!NEON.open)o.neon=0;if(/^#[0-9a-f]{6}$/i.test(c.paint))o.paint=c.paint;if(typeof c.num==='string')o.num=c.num.slice(0,9);if(typeof c.reg==='string')o.reg=c.reg.replace(/\D/g,'').slice(0,3);return o};

// --- физика
function physics(c){const s={wr:W0.WR,droop:0,ks:1,mass:0,arb:1,pow:0,dry:0,wet:0,off:0,snow:0,hole:1,front:1,hold:0,seen:95,light:1,bog:1};
  for(const k of IRON){const d=OPT[k].o[c[k]][2]||{};for(const q in d){if(q==='hole'||q==='front'||q==='ks'||q==='arb'||q==='light'||q==='bog')s[q]*=d[q];else if(q==='wr'||q==='hold'||q==='seen')s[q]=d[q];else s[q]+=d[q]}}if(c.motor)s.pow+=.06;/* пит-стоп: мотор бодрее, только на заезд */return s}
// заниженная: кузов лежит на брюхе только на вид (driftmode.js), а ход и мягкость под ним как у лифта: на кочках колёса не отрываются от снега. LK 0..1 идёт за занижением.
// Своя подвеска из гаража (лифт или занижение) остаётся как есть. Поставили лифт у моста: числа те же, перехода нет
let LK=0,SP=null;const soft_=()=>{const[s,u]=SP,k=u?0:LK,l=OPT.susp.o[1][2];DROOP=W0.DROOP+s.droop+l.droop*k;KS=W0.KS*s.ks*(1+(l.ks*.9-1)*k)/* .9: лифтованная тяжелее на бампер и багажник, а прижимать колёса должно так же */;ARB=W0.ARB*s.arb*(1+(l.arb-1)*k)};
GARAGE.soft=k=>{if(k===LK)return;LK=k;if(!SP||SP[1])return;const D=DROOP,g=1/KS;soft_();car.pos.y+=D-DROOP-MASS*GRAV/4*(1/KS-g)/PH.ks/* колёса как стояли на дороге, так и стоят */};
function setPhysics(c){const s=physics(c);SP=[s,c.susp|0];WR=s.wr;DROOP=W0.DROOP+s.droop;KS=W0.KS*s.ks;MASS=W0.MASS+s.mass;ARB=W0.ARB*s.arb;Object.assign(TN,{pow:W0.pow*(1+s.pow),dry:W0.dry+s.dry,wet:W0.wet+s.wet,off:W0.off+s.off,snow:W0.snow+s.snow});Object.assign(TX_,{hole:s.hole,front:s.front,hold:s.hold,seen:s.seen,light:s.light,bog:s.bog});soft_()}

// --- наклейки: холст 1024×768, ряды по 256: правый борт, левый борт, сверху (перёд справа)
let dc,dt;
function decals(c){if(window.NAKL)return NAKL.set(c.decal,c.paint,c.door);if(!dc){dc=document.createElement('canvas');dc.width=1024;dc.height=768;dc.__keep=1;dt=new THREE.CanvasTexture(dc);dt.minFilter=THREE.LinearFilter;dt.generateMipmaps=false;dt.anisotropy=4;car.fin.uDc.value=dt}
  const g=dc.getContext('2d');g.clearRect(0,0,1024,768);const n=c.decal,L=parseInt(c.paint.slice(1,3),16)*.3+parseInt(c.paint.slice(3,5),16)*.6+parseInt(c.paint.slice(5),16)*.1,ink=L>120?'#17191c':'#e9e6da';let q=7;const r=()=>{q=(q*16807)%2147483647;return q/2147483647};
  // x всегда к передку: левый борт в шейдере уже отражён, поэтому рисунок для него переворачиваем, а буквы нет
  const side=f=>{for(const m of[0,1]){g.save();g.beginPath();g.rect(0,m*256,1024,253);g.clip();g.translate(m?1024:0,m*256);g.scale(m?-1:1,1);f(m);g.restore()}},top=f=>{g.save();g.beginPath();g.rect(0,515,1024,250);g.clip();g.translate(0,512);f();g.restore()},
   text=(t,x,y,px,col)=>{for(const m of[0,1]){g.save();g.translate(m?1024-x:x,m*256+y);g.fillStyle=col;g.textAlign='center';g.font=`800 ${px}px "Sofia Sans Extra Condensed","Arial Narrow",sans-serif`;g.fillText(t,0,0);g.restore()}};
  if(n===1){top(()=>{g.fillStyle=ink;g.fillRect(0,78,1024,38);g.fillRect(0,140,1024,38)});side(()=>{g.fillStyle=ink;g.fillRect(0,176,1024,20);g.fillRect(0,202,1024,7)});text('80',555,166,120,ink)}
  if(n===2){const C=['#2c3320','#6b6a45','#1a1d17','#857a55'],b=()=>{for(let i=0;i<70;i++){g.fillStyle=C[i%4];g.beginPath();const x=r()*1024,y=r()*256,R=22+r()*46;for(let k=0;k<=9;k++){const a=k/9*6.283,p=R*(.55+r()*.6);g[k?'lineTo':'moveTo'](x+Math.cos(a)*p*1.5,y+Math.sin(a)*p*.8)}g.fill()}};side(b);top(b)}
  if(n===3){const fl=(y0,h,dir)=>{for(const[k,col]of[[1,'#b3210c'],[.78,'#f07a12'],[.5,'#ffd23c']]){g.fillStyle=col;g.beginPath();g.moveTo(1024,y0-h*k);for(let i=0;i<7;i++){const x=1000-i*62*k-40,l=(260-i*18)*k,y=y0+(i%2?-1:1)*h*k*.42*(1-i*.08);g.quadraticCurveTo(x-20,y0-h*k*(1-i*.12)*.9*(i%2?1:.2),x-l*.8,y);g.quadraticCurveTo(x-60*k,y0+h*k*.1,x-50*k,y0+(i%2?h:-h)*k*(1-i*.13)*.55)}g.quadraticCurveTo(800,y0+h*k,1024,y0+h*k);g.fill()}};
   side(()=>fl(140,74));top(()=>{fl(70,56);fl(186,56)})}
  if(n===4){const leaf=(x,y,a,l,col)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=col;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.4,-l*.32,l,0);g.quadraticCurveTo(l*.4,l*.12,0,0);g.fill();g.restore()},berry=(x,y,R)=>{g.fillStyle='#b81a10';g.beginPath();g.arc(x,y,R,0,7);g.fill();g.fillStyle='#e8b23a';for(let i=0;i<5;i++){g.beginPath();g.arc(x+Math.cos(i*1.26)*R*.45,y+Math.sin(i*1.26)*R*.45,R*.1,0,7);g.fill()}},
    vine=()=>{const Y=x=>128+Math.sin(x*.0123)*52;g.strokeStyle='#d99a24';g.lineWidth=6;g.beginPath();for(let x=0;x<=1024;x+=8)g[x?'lineTo':'moveTo'](x,Y(x));g.stroke();for(let x=20;x<1024;x+=34){const s=(x/34|0)%2?1:-1,a=Math.atan(Math.cos(x*.0123)*.64);leaf(x,Y(x),a+s*.9,44+r()*22,(x/34|0)%3?'#d99a24':'#b81a10');leaf(x+12,Y(x),a-s*.7,28+r()*14,'#e8b23a')}for(let i=0;i<8;i++){const x=64+i*128,y=Y(x)+(i%2?-58:58);g.strokeStyle='#d99a24';g.lineWidth=3;g.beginPath();g.moveTo(x-26,Y(x-26));g.quadraticCurveTo(x-20,y,x,y);g.stroke();berry(x,y,17);berry(x+28,y+(i%2?12:-12),12);berry(x-24,y+(i%2?-8:8),11)}};
   side(vine);top(vine)}
  if(n===5){side(()=>{g.fillStyle='#1c3f8f';g.fillRect(0,112,1024,62)});top(()=>{g.fillStyle='#1c3f8f';g.fillRect(0,18,1024,20);g.fillRect(0,218,1024,20)});text('НЕ ДПС',555,163,62,'#f4f4ee')}
  dt.needsUpdate=true}

// --- вид
function setLook(c){const p=new THREE.Color(c.paint).convertSRGBToLinear();car.M.paint.color.copy(p);car.fin.uFin.value.set(c.finish===1?1:0,c.finish===2?1:0);car.fin.uTn.value=[0,.45,VANI?.96:.88][c.tint];/* плёнка с пит-стопа ложится поверх своей тонировки и снимается без следа */if(window.VID&&VID.kind)VID.kind(c.film|0);else if(c.film)car.fin.uTn.value=.88;car.fin.uDr.value=c.door;NEON.set(c.neon);{const a=c.num+'|'+c.reg,b=c.decal+c.paint+c.door;if(a!==lkP){lkP=a;car.setPlate(c.num,c.reg)}if(b!==lkD){lkD=b;decals(c)}}/* холсты перерисовываем, только когда рисунок другой */
  if(!P&&typeof TUNEPARTS!=='undefined'){P=TUNEPARTS.make(car.M);for(const k of['bumper','snorkel','flares','lampbar','rack'])if(P[k])car.g.add(P[k]);
   for(const k of['mud','alloy'])P.wheels[k].set=[0,1,2,3].map(i=>{const s=i%2?P.wheels[k].R:P.wheels[k].L,o=i<2?s:s.clone();return o})}
  {const n=SCAN.niva.geo.acc.bp;if(n)car.accM.geometry.setDrawRange(0,c.bumper?n:Infinity)}/* силовой бампер вместо заводского */
  if(P){for(const k of['bumper','snorkel','lampbar','rack'])if(P[k])P[k].visible=!!c[k];if(P.flares)P.flares.visible=c.susp===1||c.wheels===1;
   const w=[null,'mud','alloy'][c.wheels];car.vis.forEach((h,i)=>{const n=w?P.wheels[w].set[i]:h.stock;if(h.spin!==n){h.remove(h.spin);h.add(n);h.spin=n}})}}

// --- экран
const stats=c=>{const s=physics(c);return[['Разгон',(1+s.pow)*W0.MASS/(W0.MASS+s.mass),.84,1.14],['Асфальт',W0.dry+s.dry+(s.arb-1)*.05,.86,1.12],['Обочина',(W0.off+s.off)/Math.sqrt(s.bog),.2,1.3],['Ямы',1/s.hole,.5,2.4],['Удары',1/s.front,.7,2]].map(([n,v,a,b])=>[n,clamp((v-a)/(b-a),.06,1)])};
function build(){const seg=k=>`<fieldset><legend>${OPT[k].t}</legend><div class="seg">${OPT[k].o.map((o,i)=>`<button type="button" data-k="${k}" data-i="${i}">${o[0]}</button>`).join('')}</div>${IRON.includes(k)?`<p class="fx" id="fx-${k}"></p>`:''}</fieldset>`;
  el('gbody').innerHTML=`<fieldset><legend>Готовые сборки</legend><div class="seg">${SETS.map((s,i)=>`<button type="button" data-set="${i}"${s[1].neon?' class="leg"':''}>${s[0]}</button>`).join('')}</div><p class="fx" id="legt"></p></fieldset>
  <h3>Железо</h3>${IRON.map(seg).join('')}<h3>Внешность</h3><fieldset><legend>Цвет</legend><div class="row">${COLORS.map(p=>`<button type="button" class="sw" data-c="${p[1]}" aria-label="${p[0]}" title="${p[0]}" style="background:${p[1]}"></button>`).join('')}<label class="sw any" title="Свой цвет"><input type="color" id="gcol" aria-label="Свой цвет"></label></div></fieldset>${LOOK.map(seg).join('')}
  <fieldset><legend>Номер</legend><div class="row"><input id="gnum" maxlength="9" aria-label="Номер" autocomplete="off" spellcheck="false"><input id="greg" maxlength="3" inputmode="numeric" aria-label="Регион" autocomplete="off"></div></fieldset>`;
  el('gbody').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.set){if(SETS[d.set][1].neon&&!NEON.open)return NEON.ask();set({...BASE,...SETS[d.set][1]})}else if(d.c)set({paint:d.c});else if(d.k)set({[d.k]:+d.i})};
  el('gcol').oninput=e=>set({paint:e.target.value});el('gnum').oninput=e=>set({num:e.target.value.toUpperCase()});el('greg').oninput=e=>set({reg:e.target.value.replace(/\D/g,'')})}
function show(){for(const b of el('gbody').querySelectorAll('button')){const d=b.dataset;b.setAttribute('aria-pressed',d.set?Object.entries({...BASE,...SETS[d.set][1]}).every(([k,v])=>cfg[k]===v):d.c?cfg.paint===d.c:cfg[d.k]===+d.i)}
  NEON.ui();for(const k of IRON)el('fx-'+k).textContent=OPT[k].o[cfg[k]][1];const a=document.activeElement;if(a!==el('gnum'))el('gnum').value=cfg.num;if(a!==el('greg'))el('greg').value=cfg.reg;el('gcol').value=cfg.paint;
  el('gstat').innerHTML=stats(cfg).map(([n,v],i)=>`<div><span>${n}</span><i><b style="width:${(v*100).toFixed(0)}%"></b><u style="left:${(stats(BASE)[i][1]*100).toFixed(0)}%"></u></i></div>`).join('')}
function set(d){const old=cfg;cfg=clean({...cfg,...d});setPhysics(eff());setLook(eff());if(IRON.some(k=>old[k]!==cfg[k])&&GARAGE.onIron)GARAGE.onIron();show();if(ready&&GARAGE.onChange)GARAGE.onChange(cfg)}
/* геттеры через defineProperties: Object.assign снял бы с них одну застывшую копию */Object.defineProperties(GARAGE,{cfg:{get:()=>now||cfg},own:{get:()=>cfg},P:{get:()=>P}});Object.assign(GARAGE,{iron:IRON,dflt:()=>clean({}),fit(r){run=r&&Object.keys(r).length?{...r}:null;setPhysics(eff());setLook(eff())},set,sets:SETS,physics,init(c){build();set(clean(c));ready=true;if(document.fonts)document.fonts.ready.then(()=>{const c=eff();car.setPlate(c.num,c.reg);window.NAKL&&NAKL.fresh();decals(c)})}});
})();
