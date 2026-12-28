// Катсцены новогодней демки: три ролика в окошке телефона на ходу и два на весь экран. Файлы в video/, показывает их story.js. window.KINO
// Выключаются вместе с сюжетом в меню, пропуск Enter или кнопкой. Нет файла: всё идёт как раньше.
window.KINO=(()=>{
// a..b: где можно начать; дольше b не ждём, иначе ролик налезет на следующее событие. До c ждём, пока погаснет крупная надпись и договорят голоса, дальше ролик важнее. Мелкая строка слева ему не мешает.
// p: после какого пит-стопа
const W=[{n:'ny_ded1',t:'Видео от деда',a:14,c:24,b:60}/* ny_fury снят с деревни: шесть секунд закрывал телефоном гостей; вернуть строкой {n:'ny_fury',t:'Дальнобой, прямой эфир',a:1106,b:1235} */,{n:'ny_most',t:'Новости области',a:4036,c:4060,b:4180,p:3}];
const S=STORY,F=S._.files.video,K={seen:new Set(),shown:[]},page=new Set();let q=[],fin=0,ep=0,tl=null,was=null,tries=0;
{const c=document.createElement('style');c.textContent=`#scene:is(.ny_god,.ny_final) i{display:none}
@media(max-height:480px){body.touch:has(#phone:not([hidden])) #msg{left:calc(148px + var(--sl))!important;right:calc(332px + var(--sr));width:auto!important;transform:none!important}}
@media(max-height:480px) and (max-width:740px){body.touch:has(#phone:not([hidden])) #msg{right:calc(142px + var(--sr))}}
@media(max-width:620px) and (min-height:481px){#phone p span{display:none}#phone p{justify-content:flex-end}body.touch #phone{bottom:calc(358px + var(--sb))}}`;document.head.append(c)}// надпись и окошко на телефоне рядом, а не друг на друге
// soft: мягкие края. cue: на какой секунде ролика начинается игра; там в нём сильный удар, и на него ложится первая доля погони. lead: за сколько до этого готовить музыку
S.SCENES.ny_god={v:'ny_god_vod',L:[],soft:1,cue:9.26,lead:1.05};S.SCENES.ny_final={v:'ny_final_vod',L:[],soft:1};
const ok=n=>DEMO.on&&S.enabled&&!!F[n],win=()=>S._.vm==='win';
/* доедет ли игра до ролика в финале: тогда сцена у ленты короче и без тех же слов */K.final=()=>!fin&&ok('ny_final_vod');
/* вышли в главное меню: следующая поездка целиком, с роликом «Это кто сзади?» */K.snova=()=>page.clear();K.reset=()=>{K.seen.clear();K.shown.length=0;q=[];fin=ep=tries=0;was=null};
// реплика водителя обрывала бы ролик: ждёт, пока он кончится
const line=S.line;S.line=(k,t)=>{if(k==='demo5'&&K.shown.includes('ny_god'))return;/* эти слова только что прозвучали в ролике */if(win()){if(q.length<2)q.push([k,t])}else line(k,t)};
// ролик ждёт своей очереди: ведущий новую речь не заводит (voice.js)
const has=w=>ok(w.n)||!!w.p&&NY.on&&S.enabled&&!!F[w.n]/* мост есть и в поездке «Сразу на площадь» */;
Object.defineProperty(K,'wait',{get:()=>W.some(w=>car.pos.z>w.a&&car.pos.z<w.b&&!K.seen.has(w.n)&&has(w))});
const news=play=>{const z=car.pos.z;/* заранее в элемент: без этого на медленном диске ролик не успевал начаться */if(z<44&&ok('ny_ded1'))S.pre('ny_ded1');if(NY.on&&z>3900&&z<4180)S.pre('ny_most');if(!play||dead)return;
  /* не успел загрузиться: ещё попытка, пока есть место */if(was&&!win()){if(S._.log.at(-1)==='видео не пошло: '+was&&tries++<3){K.seen.delete(was);K.shown.pop()}was=null}
  for(const w of W)if(z>w.a&&z<w.b&&!K.seen.has(w.n)&&has(w)&&!win()&&!INTRO.on&&!TEACH.on&&!DEMO.now&&dps.st!=='chase'&&!(w.p&&(PIT.on||!PIT._.done[w.p]&&z<4142))&&(z>w.c||!$('msg').classList.contains('on')&&!$('sub').classList.contains('on')&&!VOX_.busy&&!RADIO.speaking)){K.seen.add(w.n);if(RADIO.speaking==='dj')RADIO.hush();if(S.win(w.n)){was=w.n;K.shown.push(w.n);(tl=tl||document.querySelector('#phone p span')).textContent=w.t}}};
K.step=play=>{news(play);if(!DEMO.on)return;if(!RADIO.on&&play&&!S._.sc&&(EPIC.st!==2||dead))RADIO.quiet(true);/* ролик не вышел: музыку вернуть */const z=car.pos.z;if(q.length&&!win()&&play)line(...q.shift());if(!play||dead)return;
  if(z>1500&&z<A0_&&!page.has('ny_god')&&ok('ny_god_vod'))S.pre('ny_god_vod');if(z>4780)S.pre('ny_final_vod');
  // «Это кто сзади?»: вместо оглядки, один раз за открытие страницы; дальше остаётся короткая оглядка в игре
  if(EPIC.st===2){if(!ep){ep=1;if(ok('ny_god_vod')&&!page.has('ny_god')){page.add('ny_god');K.shown.push('ny_god');S.scene('ny_god').then(r=>{/* сорвался на первом кадре: останется оглядка в игре */if(!r.skipped&&!(S._.V.currentTime>.8))page.delete('ny_god');/* не загрузился: покажем в другой раз */if(r.ok&&EPIC.st===2&&(r.skipped||S._.V.currentTime>.8))EPIC.cut()})}}}else ep=0};
// погоня заиграла бы на миг до ролика: сначала увести музыку, а погоню включит стык
const A0_=1790,mood=RADIO.mood;RADIO.mood=m=>{if(m==='chase'&&DEMO.on&&DEMO.st===2&&EPIC.st<2&&ok('ny_god_vod')&&!page.has('ny_god')&&car.pos.z>1600&&car.pos.z<1900&&state==='play')RADIO.quiet(false);mood(m)};
// пауза посреди ролика: после неё радио не щёлкает и не заговаривает поверх, его вернёт стык
const pw=RADIO.power;RADIO.power=b=>{const c=S._.sc;if(b&&c&&c.S.soft&&c.full)return;pw(b)};
// после финиша: короткая сцена, потом итоги
// finish живёт в game.js, он грузится позже
addEventListener('DOMContentLoaded',()=>{const end=finish;finish=k=>{end(k);if(!fin&&NY.fin&&k!=='party'&&k!=='caught'&&ok('ny_final_vod')){fin=1;K.shown.push('ny_final');S.scene('ny_final')}}});
{const r=POLE.reset,p=POLE.step;POLE.reset=s=>{r(s);K.reset()};POLE.step=(dt,play)=>{p(dt,play);K.step(play)}}
return K})();
