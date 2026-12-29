// Меню демки: название, строка, «Поехали» и Кочка на весь экран. window.DEMKA
// Какое меню, решает скрипт в <head> (класс dm на <html>). Вид демки: ?mv=1 торпеда, ?mv=2 дорожный знак.
// У демки свой ящик сохранений: к имени в localStorage приписано _demo. Настройки испытателя лежат отдельно, их никто не читает и не трогает.
// Кнопка #start, строка #intro и панель #menu прежние: их текст меняет старый код (game.js, загрузка), здесь они только переставлены.
// Название игры живёт в одном месте: <title> в index.html. Отсюда его берут меню и заставка (intro.js).
window.DEMKA=(()=>{
const VID=1;// какой вид демки открывать сам: 1 торпеда, 2 дорожный знак
const H=document.documentElement,HC=H.classList,$=i=>document.getElementById(i),Q=new URLSearchParams(location.search),TCH=matchMedia('(pointer:coarse)').matches,RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const D={LINE:'До Владивостока 9100 километров,\nдо Нового года меньше'};
Object.defineProperty(D,'on',{get:()=>HC.contains('dm')});
D.mv=/^[12]$/.test(Q.get('mv')||'')?+Q.get('mv'):VID;HC.add('m'+D.mv);
D.key=k=>D.on?k+'_demo':k;
D.name=t=>{const[a,...b]=document.title.split(/ (?=и )/);return b.length?`${a} <${t}>${b.join(' ')}</${t}>`:a};
// в демке настройки только заводские: даже если в ящик что-то попало (клавиша, старая версия), при входе выбрасываем. Гараж, рекорды и звук остаются. Про звук в этом ящике ещё ничего нет: берём, как было в общем, кто играл без звука, тому и здесь тихо
D.clean=s=>{if(!D.on)return s;for(const k of['phys','grip','wx','tm','wx0','tm0','ny','story','krh','pct'])delete s[k];if(s.muted===undefined)try{const r=JSON.parse(localStorage.getItem('russia'));if(r&&typeof r.muted==='boolean')s.muted=r.muted}catch(e){}return s};

// ================= РАЗМЕТКА. Порядок в коде тот же, что для глаз и для Tab: название, строка, «Поехали», мелкое
const mk=h=>{const d=document.createElement('div');d.innerHTML=h;return d.firstElementChild},menu=$('menu'),pause=$('pause'),end=$('end'),h1=menu.querySelector('h1'),line=$('intro'),start=$('start');
h1.innerHTML=document.title.split(/ (?=и )/).map((t,i,a)=>`<span>${t}${i<a.length-1?' ':''}</span>`).join('');if(D.on)line.textContent=D.LINE;
const SND='<svg viewBox="0 0 20 20" aria-hidden="true"><path class="d" d="M3 7.500v5h3l4.500 3.500V4L6 7.500z"/><path class="w" d="M13.500 7.500a3.500 3.500 0 0 1 0 5M15.700 5a7 7 0 0 1 0 10"/><path class="x" d="M14 8l4 4M18 8l-4 4"/></svg><span></span>';
const box=mk(`<div id="dmm"><i class="pl"></i><div class="ds"><canvas aria-hidden="true"></canvas><p class="wt" role="status"></p><p class="vl"><span>Владивосток</span><b>9100 км</b></p></div><nav class="qt" aria-label="Ещё"><button type="button" class="kb" data-d="snd">${SND}</button><button type="button" class="kb" data-d="upr">Управление</button><button type="button" class="kb" data-d="gar" hidden>Гараж</button><button type="button" class="kb" data-d="kto">Кто сделал</button></nav></div>`),ds=box.querySelector('.ds');
menu.prepend(box);
// вторая кнопка, тише главной: сразу на свободную площадь, без сюжета и таймера. zv: какую из двух нажали последней, на ней и стоит «Поедем, как прогреется»
const PLO='Дрифт на площади',plo=mk(`<button type="button" class="kb plo" data-d="plo">${PLO}</button>`);box.querySelector('.qt').before(plo);let zv=start;start.addEventListener('click',()=>{zv=start},true);
const was=[h1,line,start].map(e=>{const m=document.createComment('');e.before(m);return[m,e]});
const place=()=>{line.style.fontSize='';if(D.on){box.prepend(h1);ds.append(line);ds.after(start)}else for(const[m,e]of was)m.after(e)};place();
pause.append(mk(`<div id="dmp" class="plst"><div class="gl"><h2>Пауза</h2><p>Владивосток подождёт</p></div><button type="button" class="kg" data-d="res">Продолжить</button><button type="button" class="kb" data-d="again0">Начать сначала</button><div class="two"><button type="button" class="kb" data-d="snd">${SND}</button><button type="button" class="kb" data-d="upr">Управление</button></div><div class="ln"><span id="dmpk">Если тормозит</span><button type="button" class="kb" data-d="pic"></button><span>Если крутит</span><button type="button" class="kb" data-d="drf"></button></div></div>`));
pause.lastChild.append(mk('<div class="vy"><button type="button" class="kb" data-d="hom3">Выйти в главное меню</button></div>'));/* внизу и за чертой: рядом с «Продолжить» её нажимали бы случайно */
end.append(mk(`<div id="dmf"><p id="dmk" hidden></p><button type="button" class="kg" data-d="again">Ещё раз</button><div class="two"><button type="button" class="kb" data-d="gar2">Гараж</button><button type="button" class="kb" data-d="home">Выйти в главное меню</button></div></div>`));
const sheet=mk('<div id="dms" hidden role="dialog" aria-modal="true" aria-labelledby="dmsh"><div class="plst"><h2 id="dmsh"></h2><div class="bd"></div><button type="button" class="kg" data-d="close">Понятно</button></div></div>');document.body.append(sheet);

// ================= УПРАВЛЕНИЕ: одна картинка. На компьютере клавиши там, где они на клавиатуре, на телефоне кнопки там, где они на экране
const F='font-family="Sofia Sans Extra Condensed,Arial Narrow,sans-serif"';
const DEF=`<defs><linearGradient id="dg0" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b4144"/><stop offset=".2" stop-color="#2a2e30"/><stop offset="1" stop-color="#17191b"/></linearGradient><linearGradient id="dg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f8f86"/><stop offset=".12" stop-color="#14524f"/><stop offset="1" stop-color="#0b3436"/></linearGradient><linearGradient id="dg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc48a"/><stop offset=".12" stop-color="#ff9a3d"/><stop offset="1" stop-color="#e8740f"/></linearGradient></defs>`;
const ROAD={KeyW:['W','газ',1],KeyA:['A','влево',1],KeyS:['S','тормоз',1],KeyD:['D','вправо',1],Up:['↑','газ',1],Left:['←','влево',1],Down:['↓','тормоз',1],Right:['→','вправо',1],Shift:['Shift','нитро',2],Space:['Пробел','занос',2],KeyG:['G','гудок',2],KeyX:['X','подарок',2]},
 SKY={KeyW:['W','газ',1],KeyA:['A','влево',1],KeyS:['S','тише',1],KeyD:['D','вправо',1],Up:['↑','нос вниз',1],Left:['←','крен',1],Down:['↓','нос вверх',1],Right:['→','крен',1],Shift:['Shift','форсаж',2],Space:['Пробел','мандарины',2],KeyE:['E','подарок',2]};
function klava(m){const U=62,G=6,R=[[['',1.5],'Q','W','E','R','T','Y',['',1]],[['',1.75],'A','S','D','F','G','H',['',.75]],[['Shift',2.25],'Z','X','C','V','B',['',1.25]],[['',1.25],['',1.25],['Space',5],['',1]]],A=[['Up',9.9,2],['Left',8.9,3],['Down',9.9,3],['Right',10.9,3]];let s='';
 const key=(id,x,y,w)=>{const k=m[id]||m['Key'+id],c=k?k[2]:0,X=x*U,Y=y*U,W=w*U-G,Hh=U-G,cx=X+W/2,t=c===2?'#241000':c?'#eafff8':'#fff',l=c===2?'#3d1c02':'#8ff0dc';s+=`<g${c?'':' opacity=".62"'}><rect x="${X}" y="${Y+3}" width="${W}" height="${Hh}" rx="8" fill="#060707"/><rect x="${X}" y="${Y}" width="${W}" height="${Hh-2}" rx="8" fill="url(#dg${c})"/>${k?`<text x="${cx}" y="${Y+25}" text-anchor="middle" ${F} font-weight="800" font-size="${k[0].length>1?21:26}" fill="${t}">${k[0]}</text><text x="${cx}" y="${Y+45}" text-anchor="middle" ${F} font-weight="600" font-size="${k[1].length>8?15:k[1].length>7?17:19}" fill="${l}">${k[1]}</text>`:/^[A-Z]$/.test(id)?`<text x="${cx}" y="${Y+35}" text-anchor="middle" ${F} font-weight="600" font-size="22" fill="#7d898c">${id}</text>`:''}</g>`};
 R.forEach((r,y)=>{let x=0;for(const k of r){const[id,w]=Array.isArray(k)?k:[k,1];key(id,x,y,w);x+=w}});for(const[id,x,y]of A)key(id,x,y,1);
 const say=Object.values(m).slice(0,4).map(k=>k[0]+' '+k[1]).concat(Object.values(m).slice(8).map(k=>k[0]+' '+k[1])).join(', ');return`<svg viewBox="-4 -4 ${11.9*U+2} ${4*U+4}" role="img" aria-label="Клавиши: ${say}">${DEF}${s}</svg>`}
function telefon(sky){const por=innerHeight>innerWidth,W=por?390:600,T=por?530:0,Hh=por?314:330,b=T+Hh;let s='';
 const c=(x,y,r,t,k,g)=>{s+=`<circle cx="${x}" cy="${b-y}" r="${r}" fill="${k?'url(#dg'+k+')':'rgba(255,255,255,.07)'}" stroke="rgba(255,255,255,.5)" stroke-width="1.5"/>`+(g?`<path d="${g===1?'M4 -9 -5 0 4 9':'M-4 -9 5 0 -4 9'}" transform="translate(${x} ${b-y})" fill="none" stroke="#eafff8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`:`<text x="${x}" y="${b-y+7}" text-anchor="middle" ${F} font-weight="800" font-size="22" fill="${k===2?'#241000':'#eafff8'}">${t}</text>`)};
 c(58,60,36,'',1,1);c(148,60,36,'',1,2);c(W-54,60,36,sky?'Выше':'Газ',1);c(W-142,58,34,sky?'Ниже':'Тормоз',1);c(W-142,146,34,sky?'Кидай':'Занос',2);if(!sky)c(W-54,146,34,'Гудок',2);
 if(por){c(W-62,240,36,sky?'Огонь':'Подарок',2);c(W-152,234,33,'Нитро',2)}else{c(W-54,236,34,'Нитро',2);sky?c(W-54,146,34,'Огонь',2):c(98,152,36,'Подарок',2)}
 if(!por){s+=`<rect x="${W-48}" y="16" width="32" height="32" rx="16" fill="rgba(255,255,255,.12)"/><path d="M${W-36} 26v12M${W-28} 26v12" stroke="#fff" stroke-width="4"/>`;s+=`<text x="${W/2}" y="104" text-anchor="middle" ${F} font-weight="600" font-size="24" fill="#8ff0dc">${sky?'стрелка дважды: бочка':'подарок: ещё и касанием экрана'}</text>`}
 return`<svg class="tl" viewBox="${-4} ${T-4} ${W+8} ${Hh+8}" role="img" aria-label="Кнопки на экране: слева стрелки, справа газ, тормоз, занос, гудок, нитро">${DEF}<path d="${por?`M0 ${T}V${b-44}Q0 ${b} 44 ${b}H${W-44}Q${W} ${b} ${W} ${b-44}V${T}`:`M44 0H${W-44}Q${W} 0 ${W} 44V${b-44}Q${W} ${b} ${W-44} ${b}H44Q0 ${b} 0 ${b-44}V44Q0 0 44 0Z`}" fill="#0a1416" stroke="#59656a" stroke-width="5"/>${s}</svg>`}
const upr=()=>{const sky=document.body.classList.contains('fly'),t=document.body.classList.contains('touch');
 return[sky?'Управление в полёте':'Управление',(t?telefon(sky):klava(sky?SKY:ROAD))+'<ul>'+(sky?t?['Лишнее не нажмётся: кнопка горит, когда нужна.']:['<b>Бочка:</b> держи ← или →, или нажми дважды.','<b>R</b> вернёт прямо к ленте. <b>I</b> перевернёт стрелки вверх и вниз.']:t?['<b>Занос:</b> держи «Газ» и стрелку, нажми «Занос».','<b>Нитро</b> копится, пока едешь боком и кидаешь подарки.','Кнопки загораются, когда нужны.']:['<b>Занос:</b> держи газ и руль, нажми пробел.','<b>Нитро</b> копится, пока едешь боком и кидаешь подарки.','Застрял: <b>R</b> вернёт на дорогу. Пауза: <b>P</b>.']).map(x=>`<li>${x}</li>`).join('')+'</ul>']};
let back=null;
const show=(t,h,c)=>{back=document.activeElement;$('dmsh').textContent=t;const b=sheet.querySelector('.bd');b.innerHTML=h;b.className='bd '+c;sheet.querySelector('.kg').textContent=c==='kto'?'Закрыть':'Понятно';sheet.hidden=false;menu.inert=pause.inert=true;b.scrollTop=0;sheet.querySelector('.kg').focus({preventScroll:true})},
 hide=()=>{if(sheet.hidden)return;sheet.hidden=true;menu.inert=pause.inert=false;if(back&&back.isConnected)back.focus({preventScroll:true});back=null};
sheet.addEventListener('click',e=>{if(e.target===sheet)hide()});
D.sheet={show,hide,get open(){return!sheet.hidden}};

// ================= КНОПКИ. Свои кнопки нажимают прежние: логика заезда, паузы и гаража остаётся в старом коде
const st=()=>typeof state==='undefined'?'load':state;
const QN=()=>{if(typeof AQ==='undefined')return'';if(window.VST&&(VST.on||VST.zhd))return VST.podpis();/* встроенная видеокарта, sheid.js */if(!LEGKO&&!AQ.hand)return'Картинка: сама';return'Картинка: '+['самая простая','попроще','полная'][AQ.want]};
// если тормозит, каждое нажатие делает легче, а с самой простой возвращает «сама»
const pic=()=>{if(LEGKO)$('bq').click();else if(!AQ.hand||AQ.want>1)setQ(1,true);else if(AQ.want)setQ(0,true);else $('bq').click()};
// лёгкий дрифт с помощником: для новичков, прятать его из демки нельзя (решено 26.12)
const DN=()=>'Дрифт: '+(store.drz===1?'лёгкий':'обычный'),drf=()=>{store.drz=store.drz===1?0:1;save();DRM.set(store.drz,1)};
const ACT={plo(){if(start.disabled)return;zv=plo;$('plz').click()},hom3(){$('hom3').click()},drf(){drf();paint()},snd(){act.KeyM()},upr(){show(...upr(),'upr')},kto(){show('Кто сделал','<p class="cred">'+$('dav').querySelector('.cred').innerHTML+'</p>','kto')},gar(){$('gar').click()},res(){$('resume').click()},again0(){$('restart').click()},pic(){pic();paint()},again(){$('again').click()},gar2(){$('gar2').click()},home(){$('hom2').click()},close:hide};
for(const r of[box,pause.lastChild,end.lastChild,sheet])r.addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(b){ACT[b.dataset.d]();if(b.dataset.d==='snd'&&e.detail)b.blur()}});
let te=0;/* когда открылись итоги; был поверх них финальный ролик — когда он кончился */{let z=false;new MutationObserver(()=>{const k=document.body.classList.contains('scene');if(z&&!k&&te)te=performance.now();z=k}).observe(document.body,{attributes:true,attributeFilter:['class']})}
function paint(){const m=typeof muted!=='undefined'&&muted;for(const b of document.querySelectorAll('[data-d=snd]')){b.classList.toggle('off',m);b.setAttribute('aria-pressed',!m);b.setAttribute('aria-label',m?'Звук выключен':'Звук включён');b.lastChild.textContent=m?'Без звука':'Звук'}
 const g=!!(window.PIT&&!PIT.locked());for(const b of document.querySelectorAll('[data-d^=gar]'))b.hidden=!g;box.classList.toggle('g',g);{/* у встроенной видеокарты кнопка меняет картинку в обе стороны, и «Если тормозит» обещало бы лишнее */const v=!!(window.VST&&(VST.on||VST.zhd));$('dmpk').textContent=v?'Картинка':'Если тормозит';pause.querySelector('[data-d=pic]').textContent=v?QN().replace('Картинка: ',''):QN()}if(typeof store!=='undefined')pause.querySelector('[data-d=drf]').textContent=DN();
 const k=$('nivag'),w=$('dmk');w.hidden=!k;if(k)w.textContent=k.textContent;te=end.hidden?0:te||performance.now();box.classList.toggle('bad',!!line.textContent&&line.textContent!==D.LINE);px=0;fit()}
// звук могли сменить клавишей, итоги и пауза открываются сами, ошибки загрузки пишет старый код
{const o=new MutationObserver(paint);o.observe($('bsnd'),{childList:true});o.observe(line,{childList:true});for(const e of[menu,pause,end])o.observe(e,{attributes:true,attributeFilter:['hidden']});o.observe($('bq'),{childList:true})}

// ================= КЛАВИШИ. Этот файл первый, поэтому и слушатель первый
const hod=(c,w)=>{const L=[...w.querySelectorAll('button')].filter(b=>b.offsetParent&&!b.disabled),a=L.includes(document.activeElement)?document.activeElement:w===box?start:null;if(!a)return L[0].focus();const v=/Up|Down/.test(c),z=/Up|Left/.test(c)?-1:1,r=b=>{const q=b.getBoundingClientRect();return v?[q.top+q.height/2,q.left,q.right]:[q.left+q.width/2,q.top,q.bottom]},[y,l,p]=r(a);let t=null,m=1e9;
 for(const b of L){const[Y,B,P]=r(b),d=(Y-y)*z,o=Math.max(0,B-p,l-P),k=d+(o&&400+o*3)+Math.abs(B+P-l-p)*.1;/* сперва те, что напротив */if(b!==a&&d>4&&k<m){m=k;t=b}}if(t)t.focus()};
addEventListener('keydown',e=>{const c=e.code,s=st();
 if(!sheet.hidden){if(c==='KeyM')return;e.stopImmediatePropagation();if(c==='Escape'||c==='KeyP'&&s==='pause'){e.preventDefault();hide()}else if(c==='Tab'){const L=[...sheet.querySelectorAll('a,button')],i=L.indexOf(document.activeElement);e.preventDefault();L[(i+(e.shiftKey?-1:1)+L.length)%L.length].focus()}return}
 if(e.metaKey||e.altKey)return;const m=!menu.hidden&&s!=='play';
 if(!D.on)return;
 if((m||s==='pause'&&!pause.hidden)&&/^Arrow/.test(c)&&!e.ctrlKey){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)hod(c,s==='pause'?$('dmp'):box);return}
 if(s==='pause'&&!pause.hidden&&/^(Numpad)?Enter$/.test(c)&&document.activeElement===pause){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)ACT.res();return}/* никого не выбрали: «Продолжить» */
 // зацеп, физика, характер дрифта и самолёта, крутилки: в демке их нет
 if(s==='play'&&/^Key[TFK]$/.test(c))return e.stopImmediatePropagation();
 // итоги: Enter и пробел это «Ещё раз». Секунду ждём, чтобы не проскочить их клавишей, которую жали в дороге
 if(s==='end'&&document.body.classList.contains('scene')){te=performance.now();return}/* финальный ролик поверх итогов: Enter пропускает его, а не начинает новую поездку */
 if(s==='end'&&te&&!e.ctrlKey&&/^(Enter|NumpadEnter|Space)$/.test(c)){const b=e.target&&e.target.closest?e.target.closest('button,a'):null;if(b&&b.offsetParent&&end.contains(b))return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&performance.now()-te>2000)ACT.again();return}
 if(m&&!e.ctrlKey&&/^(Enter|NumpadEnter|Space)$/.test(c)){const b=e.target&&e.target.closest?e.target.closest('button,a'):null;if(b&&b!==start&&b.offsetParent)return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&!start.disabled)start.click()}},true);

// ================= ПОДСКАЗКА НОВИЧКУ: вступление кончилось, а машина стоит. Большая клавиша, как у первого подарка (teach.js), только время не останавливаем. Один раз газанул — больше не нужна
{let g=null,n=0;const iv=setInterval(()=>{const s=st();if(s==='load'||s==='pause')return void(g&&(g.hidden=true));const go=s==='play'&&D.on&&!document.hidden&&!INTRO.on&&!dead&&!EPIC.auto&&!(window.POLET&&POLET.on);
  if(!go){n=0;if(g)g.hidden=true}else if(car.thr>.15||Math.abs(car.speed)>2){clearInterval(iv);if(g)g.remove();document.body.classList.remove('gaz')}
  else if((n+=.2)>2.4&&!TEACH.on&&!$('msg').classList.contains('on')){if(!g){const t=document.body.classList.contains('touch');g=mk(`<div id="dmg" hidden role="status"><b>Дави на газ</b>${t?'<p>Кнопка справа внизу, руль слева</p>'/* большую клавишу на телефоне примут за кнопку: светится сама «Газ» */:'<p>Руль: A и D. Стрелки тоже подходят</p><kbd>W</kbd>'}</div>`);document.body.append(g)}g.hidden=false}else if(g)g.hidden=true;document.body.classList.toggle('gaz',!!g&&!g.hidden)},200)}

// ================= F2: другое меню со своими настройками, без перезагрузки (она на слабом компьютере минутная)
D.flip=()=>{const q0=store.q;HC.toggle('dm');try{localStorage.setItem('niva_menu',D.on?'demo':'vse')}catch(e){}place();sync(q0);paint()};
function sync(q0){let s={};try{s=JSON.parse(localStorage.getItem(D.key('russia'))||'{}')}catch(e){}if(!s||typeof s!=='object')s={};store=D.clean(s);
 wxSet();setGrip([0,1,2].includes(store.grip)?store.grip:1);setPhys(PHYS[store.phys]?store.phys:1);DRM.set(DRM._.SET[store.drz]?store.drz:0,1);if(window.KRUT)KRUT.sync();STORY.sync();POLET.sync();TRACKS.sync();
 // машина: сборка из этого ящика или дедова. Пока примеряем, ничего не пишем: иначе гараж открылся бы сам
 {const f=GARAGE.onChange,t=store.tune||(store.paint&&{paint:'#'+PAINTS[store.paint][1].toString(16).padStart(6,'0')})||{},d={...GARAGE.dflt(),...t},o=GARAGE.own;if(Object.keys(d).some(k=>d[k]!==o[k])){GARAGE.onChange=null;try{GARAGE.set(d)}finally{GARAGE.onChange=f}}}
 if(store.q!==q0){if(store.q!==undefined){AQ.hand=1;setQ(store.q)}else{AQ.hand=0;AQ.set(AQ.auto);if(!LEGKO&&AQ.bn&&AQ.bn<AQ.L.length)AQ.go(AQ.bn);AQ.age=0}}
 ORB.z=ORB.zt=clamp(+store.cz||1,.55,2.4);store.muted=muted;/* звук один на оба меню: нажал тишину, тихо везде */save();intro();segs();snapWeather(MENU_S);$('best').textContent='';showBest();if(window.PIT)PIT.doors()}

// ================= КАМЕРА МЕНЮ: Кочка целиком в свободном месте между названием и кнопками. Старый код спрашивает view() каждый кадр
let vw=null;const V={d:6.6,x:0,y:0,a:.72,w:.22};
function fit(){vw=null}
D.view=()=>{if(!D.on||menu.hidden)return null;const id=innerWidth+'x'+innerHeight;if(vw===id)return V;vw=id;const W=innerWidth,Hh=innerHeight,r=e=>e.getBoundingClientRect(),por=Hh>W,t=r(h1),b=r(box.querySelector('.pl')),q=r(start);let x0=0,x1=W,y0,y1;
 if(D.mv===2&&!por){x0=b.right;y0=0;y1=Hh}else if(D.mv===2){y0=b.bottom;y1=q.top}else{y0=t.bottom;y1=b.top}
 const w=Math.max(80,x1-x0),h=Math.max(60,y1-y0),T=.7677;/* 2*tg(21°): высота кадра на метр */V.a=por?.42:.72;V.w=por?.12:.2;
 V.d=clamp(Math.max((por?2.35:2.55)*Hh/(h*T),(por?3.55:4.9)*Hh/(w*T)),5.7,11);V.x=W/2-(x0+x1)/2-(por?.045*W:0);V.y=Hh/2-(y0+y1)/2-(D.mv===2&&!por?.02*Hh:.012*Hh);return V};
// итоги: насколько отодвинуть кадр, чтобы Кочка стояла правее плашки. На телефоне лёжа плашка занимает полэкрана
D.wide=()=>innerWidth>760||D.on&&innerWidth>innerHeight;D.off=()=>-(D.on&&innerHeight<480?innerWidth*.25:Math.min(240,innerWidth*.17));
addEventListener('resize',fit);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{px=0;fit()});if(window.ResizeObserver){const o=new ResizeObserver(fit);o.observe(box);o.observe(h1);o.observe(start)}

// ================= ДИСПЛЕЙ: Кочка точками едет к полуночи и никак не доедет. Часы, как на магнитоле: «23:55», и так весь день
const MB=['         jjjjj','        jjjjjjj jjjjj','        jjjjjjj jjjjj jjjj','      h  h  h  h  h  h  h','     hhhhhhhhhhhhhhhhhhhh','    hh       hh        hhh','    h        hh         hhh','   hh        hh          hhh','  hhhhhhhhhhhhhhhhhhhhhhhhhhh eeeee','                            eeeeeeeee',' ggggggggggg dddddddddddd bbbbbbbbbbb',' ggggggggggg d  ddddddddd bbbbbbbbb**',' gggg        dddddddddddd bb      b**',' ggg  fffff  dddddddddddd b iiiii bbb',' ggg fffffff dddddddddddd  iiiiiii bb','ccc  ff   ff dddddddddddd  ii   ii aaa','ccc  ff f ff               ii i ii aaa','     ff   ff               ii   ii','     fffffff               iiiiiii','      fffff                 iiiii'],
 D5={0:[14,17,17,17,17,17,14],2:[14,17,1,6,8,16,31],3:[14,17,1,6,1,17,14],5:[31,16,30,1,1,17,14]};
let cv=box.querySelector('canvas'),es=ds,g=null,cw=0,ch=0,px=0,px0=0,tm=0;
// строка справа от Кочки ровно в две строчки: не влезла, буквы чуть меньше
function stro(){line.style.fontSize='';if(!D.on||D.mv!==1||box.classList.contains('bad'))return;const k=line.clientWidth/Math.max(1,line.scrollWidth);if(k<1)line.style.fontSize=(parseFloat(getComputedStyle(line).fontSize)*k*.985).toFixed(2)+'px'}
function screen(t){const R=cv.getBoundingClientRect(),q=Math.min(2,devicePixelRatio||1);if(!R.width)return;const w=Math.round(R.width*q),h=Math.round(R.height*q);if(cw!==w||ch!==h||!g){cw=cv.width=w;ch=cv.height=h;g=cv.getContext('2d');px=0}
 const s=Math.max(1,Math.min(Math.floor(h/25),Math.floor(w*.34/40)));/* одна точка */{const v=(51*s/q).toFixed(1)+'px';if(es.style.getPropertyValue('--cx')!==v)es.style.setProperty('--cx',v);if(px!==s||px0!==cw){px=s;px0=cw;if(es===ds)stro();else{es.style.setProperty('--rs',s/q+'px');es.style.setProperty('--gy',Math.floor(h/s)-4)}}}/* отсюда начинается строка */const N=Math.floor(w/s),M=Math.floor(h/s),dot=(x,y,c)=>{g.fillStyle=c;g.fillRect(x*s,y*s,s*.82,s*.82)};g.clearRect(0,0,w,h);
 const gy=M-4,CY='#5ff5dc',k=RM?0:t;
 // дорога: сплошная линия и разметка, бежит назад
 for(let x=2;x<N-2;x++){dot(x,gy,'rgba(95,245,220,.75)');if(((x+Math.floor(k*9))%9+9)%9<5)dot(x,gy+2,'rgba(95,245,220,.38)')}
 // Кочка: стоит слева, под ней бежит дорога; чемоданы на крыше подпрыгивают
 const nx=3,ny=gy-20,b=RM?0:(Math.floor(k*2.2)%5===0?1:0);MB.forEach((r,j)=>[...r].forEach((c,i)=>{if(c!==' ')dot(nx+i,ny+j-(c==='j'?b:0),c==='*'?'#fff3cf':c==='j'?'#ffb52e':CY)}));for(let i=0;i<8;i++)for(let j=-1;j<2;j++)if(Math.abs(j)*4<=i)dot(nx+39+i,ny+12+j,`rgba(255,243,207,${(.5-i*.05).toFixed(2)})`);
 // снежок точками
 for(let i=0;i<Math.floor(N/7);i++){const x=((i*37.7-k*(5+i%3*2))%N+N)%N,y=((i*7.3+k*(2.6+i%3))%(gy-1));dot(x|0,y|0,i%3?'rgba(234,255,248,.28)':'rgba(234,255,248,.6)')}
 // часы справа, у конца дороги
 let x=N-26,y=gy-9;for(const c of'23:55'){if(c===':'){if(RM||(k*1.4|0)%2){dot(x,y+2,'#ffb52e');dot(x,y+4,'#ffb52e')}x+=2;continue}const G=D5[c];for(let j=0;j<7;j++)for(let i=0;i<5;i++)if(G[j]>>(4-i)&1)dot(x+i,y+j,'#ffb52e');x+=6}}
// пока идёт загрузка, этот же дисплей рисует на щитке заставки (zastavka.js): ekran(холст, рамка), без них возвращается на свой
const cv0=cv;D.ekran=(c,e)=>{cv=c||cv0;es=e||ds;g=null;px=cw=0;screen(performance.now()/1000)};
const loop=t=>{if(es===ds&&(!D.on||D.mv!==1||menu.hidden)||document.hidden){setTimeout(()=>requestAnimationFrame(loop),400);return}if(t-tm>90){tm=t;screen(t/1000)}RM?setTimeout(()=>requestAnimationFrame(loop),1000):requestAnimationFrame(loop)};requestAnimationFrame(loop);

// ================= ВИД. «u» это точка кадра 1280 на 720, на большом экране она растёт. «&» сильнее всех прежних правил
const nz=(()=>{const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d');let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<1500;i++){g.fillStyle=r()<.5?'rgba(255,255,255,.05)':'rgba(0,0,0,.16)';g.fillRect(r()*96,r()*96,1,1)}return c.toDataURL()})();
const SNOW=`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 500 30' preserveAspectRatio='none'%3E%3Cpath d='M2 24C6 10 22 8 40 10 62 2 96 0 130 5 170 0 214 6 250 4 292-1 336 7 380 4 420 0 462 5 478 10 490 10 497 16 498 25 488 31 476 23 462 25 440 31 424 22 400 24 372 30 352 23 322 25 296 29 280 22 252 25 220 31 200 23 172 25 146 29 126 22 98 25 74 30 58 23 40 26 24 30 8 32 2 24Z' fill='%23eef4fb'/%3E%3Cpath d='M4 25C20 31 32 27 40 26 58 23 74 30 98 25 126 22 146 29 172 25 200 23 220 31 252 25 280 22 296 29 322 25 352 23 372 30 400 24 424 22 440 31 462 25 476 23 488 31 497 25 490 18 470 19 452 20 420 16 392 19 350 18 310 21 260 18 210 20 160 17 110 20 60 18 20 19 4 25Z' fill='%23a9bfdc'/%3E%3C/svg%3E")`;
const css=`
:root{--u:clamp(.82px,min(calc(100vw/1280),calc(100vh/720)),1.9px);--xc:"Sofia Sans Extra Condensed",zzz,zzz2,"Arial Narrow",sans-serif;/* zzz: запасная буква тех же пропорций, описана в zast.css */--ice:#8ff0dc}
html:not(.dm) :is(#dmm,#dmp,#dmf){display:none!important}#dmf2{font-size:13px!important;color:var(--dim)}body.touch #dmf2{display:none}
/* ---- общие вещи: пластик щитка, стекло дисплея, чёрная клавиша, оранжевая клавиша */
.plst,html.m1 #dmm .pl{background:var(--nz),linear-gradient(180deg,#4d5357,#363b3e 10%,#26292b 52%,#15171a 94%,#0b0c0d);border-radius:16px;box-shadow:inset 0 1.5px 0 rgba(255,255,255,.42),inset 0 0 0 1.5px rgba(255,255,255,.1),0 0 0 1.5px #050606,0 14px 40px rgba(0,0,0,.6)}
& .gl,&.m1 #dmm .ds{border-radius:7px;background:repeating-linear-gradient(0deg,rgba(0,8,10,.34) 0 .7px,#0000 .7px 2px),repeating-linear-gradient(90deg,rgba(0,8,10,.34) 0 .7px,#0000 .7px 2px),linear-gradient(180deg,#02191d,#07363f 14%,#042830 60%,#03171e);box-shadow:inset 0 0 0 1px #020303,0 0 0 2px #0c0e0f,0 1.5px 0 2px rgba(255,255,255,.28)}
& .kb{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:46px;padding:4px 16px 6px;border-radius:8px;background:linear-gradient(180deg,#5a6266,#3c4245 16%,#25282a 88%,#1a1c1e);box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 0 0 1.5px #060707,0 3px 0 1px #060707;color:var(--ice);font:600 21px/1 var(--xc);letter-spacing:.012em;text-shadow:0 0 9px rgba(47,230,196,.5);touch-action:manipulation}
& .kb:hover{background:linear-gradient(180deg,#6b7478,#4a5154 16%,#303437 88%,#222527);color:#d9fff6}& .kb:active{transform:translateY(2px);box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 0 0 1.5px #060707,0 1px 0 1px #060707}
& .kb svg{flex:none;width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}& .kb .x,& .kb.off .w{display:none}& .kb.off .x{display:inline}& .kb.off{color:#b9c4c1;text-shadow:none}
& .kg{display:inline-flex;align-items:center;justify-content:center;min-height:60px;padding:2px 26px 6px;border-radius:11px;background:linear-gradient(180deg,#ffc58c,#ff9e47 9%,#ff8b2b 46%,#ec7612);box-shadow:inset 0 1.5px 0 rgba(255,255,255,.65),inset 0 -3px 5px rgba(120,46,0,.35),0 0 0 2px #0a0705,0 5px 0 1px #7a3503,0 0 34px rgba(255,139,43,.34);color:#241000;font:800 36px/1 var(--xc);text-shadow:0 1px 0 rgba(255,226,190,.55);touch-action:manipulation}
& .kg:hover{background:linear-gradient(180deg,#ffd5aa,#ffb063 9%,#ff9a41 46%,#f58220)}& .kg:active{transform:translateY(4px);box-shadow:inset 0 1.5px 0 rgba(255,255,255,.5),inset 0 -2px 4px rgba(120,46,0,.35),0 0 0 2px #0a0705,0 1px 0 1px #7a3503,0 0 26px rgba(255,139,43,.34)}
& :is(.kb,.kg):focus-visible,& #dmm #start:focus-visible,& #dms a:focus-visible{outline:3px solid #fff;outline-offset:4px}
& .two{display:grid;grid-template-columns:1fr 1fr;gap:10px}& [hidden]{display:none!important}
/* ---- меню: панели нет, сцена на весь экран, сквозь пустое место можно крутить камеру */
& #menu{position:fixed;inset:0;width:100%;max-width:none;padding:0;margin:0;overflow:hidden;background:none;pointer-events:none;display:block;zoom:1}
& #menu>:not(#dmm){display:none!important}
& #dmm{position:absolute;inset:0;z-index:0;display:grid;padding:calc(24u + var(--st)) calc(28u + var(--sr)) calc(36u + var(--sb)) calc(28u + var(--sl))}& #dmm :is(button,a){pointer-events:auto}& #dmm .pl{z-index:-1}
& #dmm h1{margin:0;font:800 104u/.92 var(--xc);letter-spacing:-.004em;color:#fff;text-wrap:balance}& #dmm h1 span{display:inline-block;white-space:pre-wrap}& #dmm #intro{margin:0;max-width:none}
& #dmm #start{border:0;margin:0;min-height:0;align-self:stretch;touch-action:manipulation;cursor:pointer}& #dmm #start:disabled{cursor:default}
& #dmm .qt{display:flex}
/* ==== вид 1: торпеда. Название в небе, внизу щиток с дисплеем и кнопкой пуска */
&.m1 #dmm{grid-template:auto 1fr 102u auto/1fr 500u 226u 1fr;column-gap:16u;row-gap:0}&.m1 #menu::before{content:"";position:absolute;left:0;right:0;top:0;height:210u;background:radial-gradient(ellipse 62% 100% at 50% 0,rgba(4,9,20,.72),rgba(4,9,20,0))}
&.m1 #dmm h1{grid-area:1/1/2/5;justify-self:center;text-align:center;text-shadow:0 2u 14u rgba(3,8,18,.7)}
&.m1 #dmm .pl{grid-area:3/2/5/4;margin:-16u -18u -16u -18u;border-radius:18u}
&.m1 #dmm .ds{grid-area:3/2/4/3;position:relative;overflow:hidden}&.m1 #dmm canvas{position:absolute;inset:0;width:100%;height:100%}&.m1 #dmm .vl{display:none}
&.m1 #dmm #intro{position:absolute;left:var(--cx,170u);right:10u;top:9u;white-space:pre;font:600 24u/1.14 var(--xc);letter-spacing:.008em;color:#eafff8;text-shadow:0 0 8px rgba(47,230,196,.75);text-align:left}
&.m1 #dmm #start{grid-area:3/3/5/4;font:800 64u/1 var(--xc);padding:0 0 8u;border-radius:13u;color:#241000;text-shadow:0 1px 0 rgba(255,226,190,.55);background:linear-gradient(180deg,#ffc58c,#ff9e47 7%,#ff8b2b 46%,#ec7612);box-shadow:inset 0 1.500u 0 rgba(255,255,255,.65),inset 0 -4u 7u rgba(120,46,0,.35),0 0 0 2u #0a0705,0 6u 0 1u #7a3503,0 0 44u rgba(255,139,43,.42);margin-bottom:5u}&.m1 #dmm #start:hover{background:linear-gradient(180deg,#ffd5aa,#ffb063 7%,#ff9a41 46%,#f58220)}&.m1 #dmm #start:active{transform:translateY(5u);box-shadow:inset 0 1.500u 0 rgba(255,255,255,.5),inset 0 -3u 5u rgba(120,46,0,.35),0 0 0 2u #0a0705,0 1u 0 1u #7a3503,0 0 34u rgba(255,139,43,.42)}
&.m1 #dmm .qt{grid-area:4/2/5/3;gap:9u;margin-top:12u}&.m1 #dmm .qt .kb svg,&.m2 #dmm .qt .kb svg{width:.95em;height:.95em}&.m1 #dmm .qt .kb{flex:1 1 auto;min-height:38u;padding:2u 10u 4u;font-size:21u;border-radius:7u}
&.m1 #dmm #start:disabled{background:linear-gradient(180deg,#4a3a2c,#3a2b1f 14%,#2b2019 80%,#201812);color:#ffb878;text-shadow:none;font:600 26u/1.15 var(--xc);box-shadow:inset 0 1px 0 rgba(255,255,255,.2),0 0 0 2px #0a0705,0 5px 0 1px #17100a;padding:0 14u 4u;opacity:1}
&.m1 #dmm.bad canvas{opacity:.18}&.m1 #dmm.bad #intro{left:12u;white-space:normal;font-size:21u}
/* ждём, пока прогреется: отсчёт вместо строки, кнопка утоплена */
& #dmm .wt{display:none;margin:0;max-width:none}& #dmm.zhd .wt{display:block}&.m1 #dmm.zhd #intro{visibility:hidden}&.m1 #dmm .wt{position:absolute;left:var(--cx,170u);right:8u;top:8u;white-space:nowrap;font:800 31u/1.06 var(--xc);color:#eafff8;text-shadow:0 0 8px rgba(47,230,196,.75);font-variant-numeric:tabular-nums}&.m2 #dmm.zhd .vl{display:none}&.m2 #dmm .wt{font:600 42u/1 var(--xc);color:#fff}
& #dmm.zhd #start.on{font:800 33u/1.02 var(--xc);padding:0 14u 4u;text-wrap:balance}&.m1 #dmm.zhd #start.on{color:#ffc48a;text-shadow:0 0 12px rgba(255,139,43,.6);background:linear-gradient(180deg,#4a3322,#3a2718 14%,#2b1c12 80%,#20150d);transform:translateY(5u);box-shadow:inset 0 1px 0 rgba(255,255,255,.2),inset 0 0 26u rgba(255,139,43,.28),0 0 0 2u #0a0705,0 1u 0 1u #17100a}
/* ==== вид 2: дорожный знак на двух столбах, под ним временный оранжевый щит и белые таблички */
&.m2 #dmm{grid-template:auto auto 98u auto 1fr/500u 1fr;column-gap:0;padding-top:calc(74u + var(--st));padding-left:calc(56u + var(--sl))}
&.m2 #dmm .pl{grid-area:1/1/3/2;position:relative;border-radius:16u;background:linear-gradient(168deg,#2269b8,#114f9c 48%,#0d3f80);box-shadow:inset 0 0 0 5u #114f9c,inset 0 0 0 8.500u #f1f6fa,0 0 0 1.5px #0a2a55,0 12u 34u rgba(2,8,20,.55)}
&.m2 #dmm .pl::before{content:"";position:absolute;left:-1.500%;right:-1.500%;top:-19u;height:30u;background:${SNOW} center/100% 100% no-repeat;filter:drop-shadow(0 2px 3px rgba(4,16,40,.35))}
&.m2 #dmm .pl::after{content:"";position:absolute;z-index:-1;left:0;right:0;top:100%;height:100vh;background:linear-gradient(90deg,#3d474c,#aeb9be 36%,#66737a 62%,#2c3438) 15% 0/15u 100% no-repeat,linear-gradient(90deg,#3d474c,#aeb9be 36%,#66737a 62%,#2c3438) 85% 0/15u 100% no-repeat}
&.m2 #dmm h1{grid-area:1/1;padding:32u 34u 16u;font-size:82u;line-height:.94}
&.m2 #dmm .ds{grid-area:2/1;margin:0 34u 26u;padding-top:12u;border-top:3.500u solid #f1f6fa}&.m2 #dmm canvas{display:none}&.m2 #dmm .vl{display:flex;justify-content:space-between;align-items:baseline;margin:0;max-width:none;font:600 42u/1 var(--xc);color:#fff}&.m2 #dmm .vl b{font-weight:600}
&.m2 #dmm #intro{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);font-size:20u}&.m2 #dmm.bad .vl{display:none}&.m2 #dmm.bad #intro{position:static;width:auto;height:auto;clip-path:none;font:600 24u/1.15 var(--xc);color:#fff}
&.m2 #dmm #start{grid-area:3/1;margin-top:0;transform:none;font:800 66u/1 var(--xc);padding:0 0 9u;border-radius:14u;color:#17100a;text-shadow:none;background:linear-gradient(170deg,#ffb04a,#ff9a24 50%,#f08410);box-shadow:inset 0 0 0 5u #ff9a24,inset 0 0 0 8.500u #17100a,0 0 0 1.5px #6b3604,0 10u 26u rgba(2,8,20,.5)}
&.m2 #dmm #start:hover{background:linear-gradient(170deg,#ffc06e,#ffab45 50%,#ff9527);box-shadow:inset 0 0 0 5u #ffab45,inset 0 0 0 8.500u #17100a,0 0 0 1.5px #6b3604,0 10u 26u rgba(2,8,20,.5)}&.m2 #dmm #start:active{transform:translateY(3px)}
&.m2 #dmm #start:disabled{font:600 32u/1.1 var(--xc);color:#17100a;background:#c9a06a;box-shadow:inset 0 0 0 5u #c9a06a,inset 0 0 0 8.500u #4b3a24,0 0 0 1.5px #4b3a24;opacity:1}
&.m2 #dmm .ds{margin-bottom:26u}&.m2 #dmm .pl{margin-bottom:0}&.m2 #dmm{row-gap:0}&.m2 #dmm #start{margin-top:16u;margin-bottom:-16u}
&.m2 #dmm .qt{grid-area:4/1;gap:12u;margin-top:30u}&.m2 #dmm .qt .kb{flex:1 1 auto;min-height:44u;padding:2u 10u 4u;border-radius:7u;background:#eef2f2;color:#14191b;text-shadow:none;box-shadow:inset 0 0 0 3u #eef2f2,inset 0 0 0 5u #14191b,0 6u 16u rgba(2,8,20,.45);font-size:23u}
&.m2 #dmm .qt .kb:hover{background:#fff;box-shadow:inset 0 0 0 3u #fff,inset 0 0 0 5u #14191b,0 6u 16u rgba(2,8,20,.45)}&.m2 #dmm .qt .kb.off{color:#5b6569}
/* ---- пауза: та же торпеда посередине */
& #pause{position:fixed;inset:0;width:100%;max-width:none;padding:12px;display:grid;grid-template-columns:minmax(0,1fr);place-items:center;align-content:safe center;overflow:auto;background:rgba(4,9,12,.5);zoom:1}& #pause>:not(#dmp){display:none!important}
& #dmp{display:grid;gap:14px;width:min(100%,430px);padding:18px}& #dmp .gl{padding:10px 16px 13px}& #dmp h2{font:800 46px/1 var(--xc);color:#eafff8;text-shadow:0 0 12px rgba(47,230,196,.7)}& #dmp .gl p{margin:2px 0 0;max-width:none;font:600 23px/1.1 var(--xc);color:var(--ice)}
& #dmp .ln{display:grid;grid-template-columns:auto 1fr;align-items:center;gap:12px;padding-top:2px}& #dmp .ln span{font:600 20px/1 var(--xc);color:#c9d3d0}
&:has(#pause:not([hidden])) #top{visibility:hidden}&:has(#pause:not([hidden])) #top button{visibility:hidden!important}
/* ---- итоги: торпеда слева, Кочка справа */
& #end{left:calc(22px + var(--sl));top:calc(22px + var(--st));bottom:auto;width:min(470px,38vw);max-height:calc(100% - 44px - var(--st) - var(--sb));padding:20px;gap:12px;justify-content:flex-start;zoom:1;background:var(--nz),linear-gradient(180deg,#4d5357,#363b3e 10%,#26292b 52%,#15171a 94%,#0b0c0d);border-radius:16px;box-shadow:inset 0 1.5px 0 rgba(255,255,255,.42),inset 0 0 0 1.5px rgba(255,255,255,.1),0 0 0 1.5px #050606,0 14px 40px rgba(0,0,0,.6)}
& #end>:not(#verdict,#far,#say,#res,#cont,#dmf){display:none!important}& #end #verdict{font-size:44px;line-height:.95;color:#fff;text-wrap:balance}
& #end #far{margin:0;padding:8px 16px 11px;border-radius:7px;font:800 76px/.92 var(--xc);color:#eafff8;text-shadow:0 0 14px rgba(47,230,196,.7);background:repeating-linear-gradient(0deg,rgba(0,8,10,.34) 0 .7px,#0000 .7px 2px),repeating-linear-gradient(90deg,rgba(0,8,10,.34) 0 .7px,#0000 .7px 2px),linear-gradient(180deg,#02191d,#07363f 14%,#042830 60%,#03171e);box-shadow:inset 0 0 0 1px #020303,0 0 0 2px #0c0e0f,0 1.5px 0 2px rgba(255,255,255,.28)}& #end #far small{font:600 22px/1.1 var(--xc);color:var(--ice);margin-top:2px}
& #end #say{max-width:none;font-size:16px;line-height:1.35;color:#dfe6e3}& #end #cont{position:static;max-width:none;padding:0;background:none;color:var(--gold);font-size:16px}
& #end #res{grid-template-columns:repeat(3,1fr);gap:8px 14px;justify-content:stretch;padding-top:2px}& #end #res>span,& #end #res>div:nth-of-type(n+7){display:none}& #end #res br{display:none}& #end #res div span{display:block;font:400 14px/1.2 "Sofia Sans",sans-serif;color:#c3cec8}& #end #res .big{font-size:29px;line-height:1.05}
& #dmf{display:grid;gap:13px;margin-top:4px}& #dmk{justify-self:start;margin:0;max-width:none;padding:5px 14px 7px;font:600 22px/1.05 var(--xc);color:#1b3c97;background:linear-gradient(180deg,#f7edc6,#ece0b4 50%,#d6c78f);transform:rotate(-1.2deg);box-shadow:0 2px 6px rgba(0,0,0,.5);clip-path:polygon(0 0,100% 0,99% 20%,100% 40%,99% 60%,100% 80%,99.200% 100%,.6% 100%,0 80%,1% 60%,0 40%,.8% 20%)}& #dmf .two:has([data-d=gar2][hidden]){grid-template-columns:1fr}
/* ---- листок поверх: управление и авторы */
#dms{position:fixed;inset:0;z-index:40;display:grid;place-items:center;padding:12px;background:rgba(3,8,11,.66)}#dms .plst{display:flex;flex-direction:column;gap:14px;max-width:min(840px,100%);max-height:100%;padding:18px 22px 22px}#dms .plst:has(.upr){width:min(840px,100%)}#dms h2{font:800 42px/1 var(--xc);color:#fff}#dms .bd{flex:1;min-height:0;overflow:auto;scrollbar-width:thin;scrollbar-color:#5b6b6a transparent;touch-action:pan-y}
#dms svg{display:block;width:100%;height:auto}#dms ul{list-style:none;display:grid;gap:3px;margin:14px 0 0;padding:0;font-size:17px;line-height:1.4;color:#dfe6e3}#dms ul b{color:#fff;font-weight:600}#dms .kg{align-self:flex-start;min-width:190px}#dms .kto{user-select:text;-webkit-user-select:text}#dms .cred{margin:0;max-width:62ch;font-size:16px;line-height:1.55;color:#dfe6e3;opacity:1}#dms .cred a{color:var(--ice)}
/* ---- «Дави на газ»: вид как у #teach */
& #dmg{position:fixed;inset:0;z-index:6;pointer-events:none;display:flex;flex-direction:column;align-items:center;padding-top:max(21vh,calc(96px + var(--st)));color:#fff;text-align:center;animation:dmg .3s}@keyframes dmg{from{opacity:0}}
& #dmg b{font:800 clamp(30px,5.4vw,62px)/1 var(--xc);text-shadow:0 2px 14px rgba(0,0,0,.8)}& #dmg p{margin:8px 16px 16px;max-width:none;font-size:clamp(16px,1.8vw,21px);font-weight:600;text-shadow:0 1px 3px #000,0 0 10px rgba(0,0,0,.9)}
& #dmg kbd{display:block;margin:0;min-width:1.5em;padding:.16em .42em .22em;border-radius:14px;background:#f4ead6;color:#17130c;font:800 clamp(42px,6.6vw,78px)/1 var(--xc);box-shadow:0 9px 0 #a88f63,0 16px 40px rgba(0,0,0,.6);animation:tkey .62s infinite}& body.gaz #tg{box-shadow:0 0 0 4px #ffcf66,0 0 26px #ffb52e;animation:tgo .5s infinite alternate}
@media(prefers-reduced-motion:reduce){& #dmg,& #dmg kbd,& body.gaz #tg{animation:none}}
/* ---- чего в демке нет: крутилки, плашка с характером дрифта */
& :is(#krb,#krut,#drm){display:none!important}
@media(prefers-reduced-motion:no-preference){& :is(.kb,.kg,#start){transition:transform .06s,background .15s}}
/* ==== телефон стоя и узкое окно */
@media(max-width:620px) and (min-height:481px){:root{--u:1px}
 &.m1 #dmm{grid-template:auto 1fr 96px auto auto/1fr;padding:calc(34px + var(--st)) calc(20px + var(--sr)) calc(22px + var(--sb)) calc(20px + var(--sl))}&.m1 #dmm h1{grid-area:1/1;font-size:clamp(48px,16.200vw,92px)}&.m1 #dmm .pl{grid-area:3/1/6/2;margin:-12px -10px}&.m1 #dmm .ds{grid-area:3/1}&.m1 #dmm #intro{top:10px;font-size:clamp(16px,5vw,20px)}
 &.m1 #dmm #start{grid-area:4/1;min-height:78px;margin-top:13px;font-size:52px}&.m1 #dmm.zhd #start.on{font-size:31px}&.m1 #dmm .wt{top:9px;right:4px;font-size:clamp(19px,6vw,25px)}&.m1 #dmm #start:disabled{font-size:26px}&.m1 #dmm .qt{grid-area:5/1;gap:8px;margin-top:15px;flex-wrap:wrap}&.m1 #dmm .qt .kb{min-height:48px;padding:3px 8px 5px;font-size:20px}
 &.m2 #dmm{grid-template:auto auto 1fr 84px auto/1fr;padding:calc(34px + var(--st)) calc(16px + var(--sr)) calc(18px + var(--sb)) calc(16px + var(--sl))}&.m2 #dmm h1{font-size:clamp(42px,13.200vw,58px);padding:24px 24px 12px}&.m2 #dmm .ds{margin:0 24px 20px;padding-top:9px}&.m2 #dmm .vl{font-size:33px}&.m2 #dmm .pl::after{display:none}
 &.m2 #dmm #start{grid-area:4/1;margin:0;font-size:54px}&.m2 #dmm .qt{grid-area:5/1;gap:8px;margin-top:12px;flex-wrap:wrap}&.m2 #dmm .qt .kb{min-height:48px;font-size:21px;padding:3px 8px 5px}
 & #end{left:10px;right:10px;top:auto;bottom:calc(10px + var(--sb));width:auto;max-height:calc(74% - var(--sb));padding:15px;gap:9px;text-shadow:none}& #end #verdict{font-size:36px}& #end #far{font-size:56px}& #end #far small{font-size:19px}& #end #say{font-size:15px}& #end #res .big{font-size:25px}& #end #res div span{font-size:13px}
 #dms .plst{padding:15px 15px 18px;width:100%}#dms h2{font-size:36px}#dms .upr .tl{max-height:52vh}#dms ul{font-size:16px}}
/* ==== телефон лёжа */
@media(max-height:480px){:root{--u:1px}
 &.m1 #dmm{grid-template:auto 1fr 60px auto/1fr minmax(0,390px) 168px 1fr;column-gap:12px;padding:calc(12px + var(--st)) calc(14px + var(--sr)) calc(18px + var(--sb)) calc(14px + var(--sl))}&.m1 #dmm h1{font-size:clamp(40px,13.500vh,54px);line-height:1}&.m1 #dmm .pl{margin:-10px -12px}&.m1 #dmm #start{font-size:46px;padding-bottom:6px}&.m1 #dmm.zhd #start.on{font-size:26px}&.m1 #dmm .wt{top:4px;right:4px;font-size:23px}&.m1 #dmm #start:disabled{font-size:22px}
 &.m1 #dmm #intro{top:5px;right:6px;font-size:20px;line-height:1.05}&.m1 #dmm.bad #intro{font-size:15px}&.m1 #dmm .qt{gap:7px;margin-top:9px}&.m1 #dmm .qt .kb{min-height:44px;padding:2px 7px 4px;font-size:18px;gap:5px}
 &.m2 #dmm{grid-template:auto auto 66px auto 1fr/min(360px,46vw) 1fr;padding-top:calc(26px + var(--st));padding-left:calc(18px + var(--sl))}&.m2 #dmm h1{font-size:clamp(34px,11vh,42px);padding:16px 20px 8px}&.m2 #dmm .ds{margin:0 20px 14px;padding-top:6px;border-width:2.500px}&.m2 #dmm .vl{font-size:26px}&.m2 #dmm .pl{box-shadow:inset 0 0 0 3px #114f9c,inset 0 0 0 5px #f1f6fa,0 8px 20px rgba(2,8,20,.5)}&.m2 #dmm .pl::before{top:-13px;height:20px}&.m2 #dmm .pl::after{background-size:10px 100%,10px 100%}
 &.m2 #dmm #start{margin:8px 0 -8px;font-size:44px;padding-bottom:6px}&.m2 #dmm #start:disabled{font-size:24px}&.m2 #dmm .qt{gap:7px;margin-top:16px}&.m2 #dmm .qt .kb{min-height:44px;font-size:18px;padding:2px 7px 4px;gap:5px}
 & #dmp{width:min(100%,640px);grid-template-columns:1fr 1fr;gap:11px 14px;padding:14px}& #dmp .gl{grid-row:1/3;display:flex;flex-direction:column;justify-content:center}& #dmp .kg{min-height:56px}& #dmp .ln{gap:9px}
 & #end{left:calc(10px + var(--sl));top:calc(8px + var(--st));width:min(430px,52vw);max-height:calc(100% - 16px - var(--st) - var(--sb));padding:12px 14px;gap:7px}& #end #verdict{font-size:29px}& #end #far{font-size:42px;padding:4px 12px 6px}& #end #far small{display:inline;font-size:17px;margin-left:10px}& #end #say{font-size:14px;line-height:1.25}& #end #res{gap:3px 12px}& #end #res .big{font-size:21px}& #end #res div span{font-size:12.5px;line-height:1.1}
 & #dmf{grid-template-columns:auto 1fr;gap:9px 12px}& #dmk{grid-column:1/-1;font-size:18px;padding:3px 12px 5px}& #dmf .kg{min-height:50px;font-size:30px;padding:0 20px 4px}& #dmf .kb{padding:3px 10px 5px;font-size:19px}
 #dms{padding:8px}#dms .plst{gap:9px;padding:12px 16px 15px}#dms h2{font-size:28px}#dms .upr{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:16px;align-items:center}#dms .upr ul{margin:0;font-size:15.5px}#dms .kg{min-height:46px;font-size:27px}#dms .kto{overflow:auto}}
@media(max-height:480px) and (max-width:700px){& #end{width:min(400px,60vw);gap:5px;padding:10px 12px}& #end #verdict{font-size:25px}& #end #far{font-size:34px;padding:3px 10px 5px}& #end #far small{font-size:15px;margin-left:8px}& #end #say{font-size:13px}& #end #res .big{font-size:19px}& #dmk{font-size:17px;padding:2px 10px 4px}& #dmf{gap:7px 10px}& #dmf :is(.kg,.kb){min-height:46px}&.m1 #dmm{grid-template-columns:0 minmax(0,1fr) 140px 0}&.m1 #dmm .qt .kb{font-size:16px;padding:2px 5px 4px}&.m2 #dmm{grid-template-columns:min(320px,50vw) 1fr}}
/* планшет: пальцу мельче 44 нельзя */
@media(min-width:621px) and (min-height:481px){body.touch #dmm .qt .kb{min-height:max(46px,40u)!important}}
/* ---- вторая кнопка: щиток, дисплей и картинка на своих местах, «Поехали» отдаёт ей нижнюю полоску. Те же места на заставке: #zdcss в index.html */
&.m1 #dmm #start{grid-area:3/3/4/4}&.m1 #dmm .plo{grid-area:4/3;margin-top:12u;min-height:38u;padding:2u 8u 4u;font-size:24u;border-radius:7u;white-space:nowrap;color:#eafff8}&.m1 #dmm .plo.on{font-size:21u;color:#ffc48a;text-shadow:0 0 12px rgba(255,139,43,.6);background:linear-gradient(180deg,#4a3322,#3a2718 14%,#2b1c12 80%,#20150d);transform:translateY(2px);box-shadow:inset 0 1px 0 rgba(255,255,255,.2),inset 0 0 14px rgba(255,139,43,.28),0 0 0 1.5px #060707,0 1px 0 1px #060707}
& #dmm #start:disabled+.plo,& #dmm.bad .plo{visibility:hidden}
&.m2 #dmm #start{margin-right:184u}&.m2 #dmm .plo{grid-area:3/1;justify-self:end;width:172u;margin:16u 0 -16u;padding:2u 12u 6u;font:800 33u/.98 var(--xc);border-radius:14u;background:#eef2f2;color:#14191b;text-shadow:none;box-shadow:inset 0 0 0 5u #eef2f2,inset 0 0 0 8.500u #14191b,0 10u 26u rgba(2,8,20,.5)}&.m2 #dmm .plo:hover{background:#fff}&.m2 #dmm .plo.on{font-size:25u;background:#c9d0d0}
@media(min-width:621px) and (min-height:481px){&.m1 #dmm #start{margin-bottom:17u}&.m1 #dmm .plo{margin-top:0;min-height:50u;font-size:27u;border-radius:9u}&.m1 #dmm .plo.on{font-size:21u}body.touch #dmm .plo{min-height:max(46px,40u)!important}}/* выше ряда «Звук», «Управление»: это другая игра, а не настройка */
@media(max-width:620px) and (min-height:481px){&.m1 #dmm #start{grid-area:4/1;margin-right:calc(38% + 10px)}&.m1 #dmm .plo{grid-area:4/1;justify-self:end;width:38%;margin:13px 0 5px;min-height:73px;padding:2px 10px 6px;font-size:25px;line-height:1;border-radius:11px;white-space:normal;text-wrap:balance}&.m1 #dmm .plo.on{font-size:21px}&.m2 #dmm #start{margin-right:calc(36% + 10px)}&.m2 #dmm .plo{grid-area:4/1;width:36%;margin:0;font-size:25px}&.m2 #dmm .plo.on{font-size:20px}}
@media(max-height:480px){&.m1 #dmm .plo{margin-top:9px;min-height:44px;padding:2px 6px 5px;font-size:22px}&.m1 #dmm .plo.on{font-size:18px}&.m2 #dmm #start{margin-right:132px}&.m2 #dmm .plo{width:124px;margin:8px 0 -8px;font-size:22px}&.m2 #dmm .plo.on{font-size:18px}}
@media(max-height:480px) and (max-width:700px){&.m1 #dmm .plo{font-size:19px}&.m1 #dmm .plo.on{font-size:15px}}
/* ---- «Выйти в главное меню»: на паузе последняя и за чертой, лёжа под «Звуком», а не под «Продолжить» */
&:has(#pause:not([hidden])) #supt{visibility:hidden}/* розовый «СУПЕР-РЕЙВ» ложился на «Продолжить» */
& #dmp .vy{display:grid;padding-top:14px;border-top:1.5px solid rgba(0,0,0,.55);box-shadow:inset 0 1px 0 rgba(255,255,255,.12)}
@media(max-height:480px){& #dmp .ln{grid-area:3/2/5/3}& #dmp .two{grid-area:3/1}& #dmp .vy{grid-area:4/1;padding-top:11px}& #dmf .two{grid-template-columns:auto 1fr}}
/* большой экран: пауза, итоги и листок растут вместе с меню */
@media(min-width:1600px) and (min-height:860px){& #dmp,& #end,#dms .plst{zoom:1.3}& #end{max-height:calc(77% - 30px)}}
`;
{const s=document.createElement('style');s.textContent=css.replace(/&/g,':is(#_#_#_#_#_,html.dm)').replace(/(-?\d*\.?\d+)u\b/g,(_,n)=>`calc(var(--u)*${n})`);document.head.append(s);H.style.setProperty('--nz',`url(${nz})`)}
addEventListener('DOMContentLoaded',()=>{/* knopki.js кладёт «Настройки» рядом с «Поехали»: возвращаем её в ряд полного меню */const b=menu.querySelector('.bset');if(b&&box.contains(b))$('gar').parentNode.append(b);paint()});
// нажали «Поехали», пока собирается остальное: zastavka.js присылает «ещё примерно 12 секунд», пустое снимает
D.zhdi=t=>{const w=box.querySelector('.wt'),z=!!t;box.classList.toggle('zhd',z);for(const[b,q]of[[start,'Поехали'],[plo,PLO]]){const on=z&&b===zv,x=on?'Поедем, как прогреется':q;if(b.textContent!==x)b.textContent=x;b.classList.toggle('on',on)}if(z&&w.textContent!==t)w.textContent=t;if(!z)w.textContent=''};
D._={fit,V,paint,box};return D})();
if(window.ZAST&&ZAST.stik)ZAST.stik();// меню расставлено: заставка встаёт точно поверх него
