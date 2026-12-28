// Надписи двух видов: команда крупно по центру, остальное мелкой строкой в стороне от дороги. Голосам отдельный субтитр (voice.js). window.MSG
// Чужие вызовы say(заголовок, строка, секунды) не меняются: вид решают списки ниже. Новый текст со словом-приказом сам станет командой, прочий уйдёт в сторону.
window.MSG=(()=>{
const M={shown:0};
// 2: опасность и руль прямо сейчас, 1: подсказка, подождёт своей очереди
const CMD=[
 [2,/^(Перекрыли|Это Старый год|Офроад$|Дороги дальше нет|Едем по стене|Закопался|Упёрлась носом|Раскачай$|Лебёдка$|Села на брюхо|Держи X|Держи лебёдку|Фуры встали поперёк|Справа |Слева |Ещё объезд|Трамплин$|Кидается прошлым|Дорога пошла волной|Он сейчас наступит|Дед против Старого года|Деду нужны подарки|Газу|Старый год дышит|Полоса горит|Припекло|Динозавр (слева|справа)|Опять (он$|Старый год)|Ноты на дороге|Лови мелодию|Впереди (пост|мост)|Мост (закрыт|открыт)$|Парни на шест|Москва не отпускает|Застрял|Дорога не здесь$|Завяз|Легла отдохнуть|Не хватило разгона|Бензин кончился$|Дед зовёт на посадку$|Метель, поворачивай|Крутой подъём|Брёвна|Косогор|Мост заскрипел|(Налево|Направо|Развернись)$|Ручей уходит|Дед (починил|дунул|подкинул|заморозил))/],
 [1,/^(Круг за |Штраф: |Оторвался$|ДПС проснулась|ДПС: по машинам|Стрелки|◀ ▶ крен|Держи ← или →|Нажми ◀ дважды|W газ, S тише|F: другой характер|Самолёт: |Подвези Снегурочку|Поле$|Глубокий снег$|Двери распахнулись|Ёлочный базар|Полный заряд нитро|Деду можно погудеть|Пошёл снег|Улица Боковая|Дрифт-режим|Встал в круг|Попал в такт|Меняй сторону|Не идёт боком|Круг вокруг|Лесная тропа|Снова дорога|Куранты на той стороне|Праздник переехал|С новым счастьем|С Новым годом!|Легендарная Кочка)/]];
// похоже на приказ, но это шутка, счёт или итог
const NOTE=/^(Серия сгорела|Морковку|Зацеп: |Физика: |Дрифт: |Блокировка |Пониженная$|Повышенная$|Снова |Объехал|Проехал|Перелетел|Полёт|Нот: |Комбо|Попутный ветер|Подлатал|Подкинул|Заморозил|Снеговик|Рыбак|Лыжная секция|Сосед под снегом|Медведь|Крот|Дедова варежка)/;
// задания площади: строка под ними и есть «что делать»
const TASK=/^(держи|меняй|жми|крути|проедь|проезжай|попади|пройди)/i;
const IMP=/(^|[^а-яё])(жми(те)?|нажми|держи(те)?(сь)?|держитесь|кидай(те)?|кинь|бросай|гуди(те)?|гудни(те)?|погуди|уходи|уворачивайся|объезжай|объезд|сворачивай|поворачивай|вернись|возвращайся|тормози|остановись|газу|газуй|лови|собирай|зацепи|включи|выключи|отпусти|сдай|меняй|крути(сь)?|прыгай|перелетай|разгоняйся|разгонись|беги|осторожно|берегись|клавиша|кнопка|shift|пробел|левее|правее|влево|вправо)(?=[^а-яё]|$)/i;
const WHO=/^(Снегурочка|Дед Мороз|Инспектор|Лаптев)$/;
M.kind=(a,b='')=>{if(WHO.test(a))return'who';for(const[l,r]of CMD)if(r.test(a))return l>1?'cmd':'hint';if(/^Уехал с площади/.test(a))return/возвращайся/.test(b)?'hint':'note';if(NOTE.test(a))return'note';return IMP.test(a)||IMP.test(b)||TASK.test(b)?'hint':'note'};
// у команды остаётся только приказ, присказка уходит в сторону
const split=b=>{if(b.length<40||b.includes(':'))return[b,''];const S=b.split(/(?<=[.!?])\s+/),k=S.filter(s=>IMP.test(s)||/одна, через/.test(s));return k.length&&k.length<S.length?[k.join(' '),S.filter(s=>!k.includes(s)).join(' ').replace(/\.$/,'')]:[b,'']};

// --- крупная
let still=0,lv=0,bar=0,wait=null,pend=null,cur=null,q=[],el,clock=0,seen=new Map(),cc=0,nc=0,at=-1;const box=()=>$('msg'),on=()=>box().classList.contains('on');
const big=(a,b,t,l)=>{const m=box();m.firstChild.textContent=a;m.lastChild.textContent=b;m.classList.add('on');msgT=t;lv=l;at=clock};
const film=()=>window.CLASH&&(CLASH.on||document.body.classList.contains('clash'));
// --- мелкая: по одной, каждую успеваем прочитать, старьё не показываем
const need=n=>clamp(.5+(n.a.length+n.b.length)/14,1.8,4),ttl=4.5;
const note=(a,b='',t=0)=>{const k=a+'|'+b;if(b&&clock-(seen.get(k)??-99)<25)return;seen.set(k,clock);const n={a,b,t,w:0,k:0,at:clock};
 const i=q.findIndex(p=>p.a===a);/* один и тот же говорит дважды: оставляем последнее */if(i>=0)q.splice(i,1);q.push(n);if(q.length>2)q.shift()};
const draw=n=>{el.firstChild.textContent=n.a;el.lastChild.textContent=n.b};
M.note=note;M.has=t=>on()&&box().lastChild.textContent===t;
Object.defineProperty(M,'free',{get:()=>!on()||lv<2});/* команды нет: подсказку развилка может перебить */M.any=()=>on()||!!cur||!!($('sub')&&$('sub').classList.contains('on'));
M.say=(a,b='',t=3)=>{b=String(b??'');a=String(a);if(film()){big(a,b,t,2);bar=1;return}
 const k=M.kind(a,b);if(k==='who'){flush();pend={a,b,t};return}if(k==='note')return note(a,b,t);
 const l=k==='cmd'?2:1,[c,r]=split(b);{const n=clamp(.5+(a.length+c.length)/14,1.6,3.8);t=clamp(t,n,n+(document.body.classList.contains('touch')?0:.5))}/* четырнадцать знаков в секунду и полсекунды, чтобы заметить */if(r)note(r,'');if(l<lv&&on()&&msgT>.2||l<2&&!on()&&cur&&M.shown&&cur.k<1.8){/* подсказка ждёт, пока висит опасность или пока дочитают шутку */wait={a,b:c,t,w:0};return}wait=null;big(a,c,t,l)};
const flush=()=>{if(pend){note(pend.a,pend.b,pend.t);pend=null}};
// фразу сейчас скажут голосом: мелкой строкой её не повторяем. true: она и так стоит крупно
M.claim=t=>{if(pend&&pend.b===t)pend=null;for(const n of[...q,cur])if(n&&n.b===t){n.b='';if(n===cur&&el)draw(n)}return M.has(t)};
M.clear=()=>{q.length=0;cur=wait=pend=null;seen.clear();bar=lv=0;msgT=0;box().classList.remove('on');if(el)el.classList.remove('on')};
M.step=dt=>{if(!el){el=document.createElement('div');el.id='note';el.innerHTML='<b></b><span></span>';el.setAttribute('role','status');box().after(el)}if(state==='pause')return;/* на экране итогов дорожных надписей нет */if(state==='end'||state==='menu'){if(!still){still=1;M.clear();document.body.classList.remove('cmd','nt');cc=nc=M.shown=0/* метки «идёт команда» и «висит строка» жили до следующей поездки */}return}still=0;clock+=dt;flush();if((film()||document.body.classList.contains('scene'))&&(cur||q.length)){q.length=0;cur=null;/* шутка про телевизор после схватки уже не к месту */}
 if(msgT>0&&(msgT-=dt)<=0)box().classList.remove('on');if(bar&&!film()){bar=0;msgT=0;box().classList.remove('on')}if(!on()){lv=0;if(wait&&((wait.w+=dt)>1.8||!cur||cur.k>=1.8||!M.shown)){const w=wait;wait=null;if(w.w<4)big(w.a,w.b,w.t,1)}}else if(wait)wait.w+=dt;
 const D=document.body.classList,c=on()&&!bar;/* команда главнее: шутка молчит и ждёт; недочитанную вернём, пока свежая */
 const hush=c||bar||D.contains('teach')||D.contains('super');for(let i=q.length;i--;)if((q[i].w+=dt)>ttl)q.splice(i,1);
 if(cur){if(hush){cur.w+=dt;if(cur.k>=.7||cur.w>2.4)cur=null;else cur.k=Math.min(cur.k,.01)}else{cur.k+=dt;const n=need(cur);if(cur.k>(q.length||document.body.classList.contains('touch')?n:clamp(cur.t,n,4)))cur=null}}
 if(!cur&&!hush&&q.length){cur=q.shift();cur.w=0;draw(cur)}
 const s=!!cur&&!hush;el.classList.toggle('on',s);M.shown=s?1:0;if(c!==cc)D.toggle('cmd',cc=c);if(s!==nc)D.toggle('nt',nc=s)};
// новый заезд: старое убираем, а сказанное в самом сбросе («Подвези Снегурочку») оставляем
{const r=POLE.reset;POLE.reset=(...z)=>{const m=box(),k=on()&&at===clock&&at>0?[m.firstChild.textContent,m.lastChild.textContent,msgT,lv]:null;M.clear();if(k)big(...k);return r(...z)}}
M._={CMD,IMP,split,get q(){return q},get cur(){return cur}};return M})();
