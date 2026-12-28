// Кнопки и надписи на телефоне и планшете: середина экрана свободна. window.PULT
// На компьютере с мышью только вид: блок ПК ниже, кнопки и логика прежние, PULT там null.
// Все правила начинаются с «&»: это body.touch с заведомо большим весом, поэтому они сильнее прежних. Центры кнопок езды те же, что были: палец привык. Картинка меньше, область нажатия 84 и больше.
window.PULT=(()=>{
const B=document.body.classList;
/* ================= КОМПЬЮТЕР. Порядок на экране: команда посередине, счёт над ней у самого края, приборы слева снизу, голос и радио внизу, кнопки тихие справа сверху */
if(!B.contains('touch')){
const ic=d=>`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20' fill='none' stroke='%23000' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E${d}%3C/svg%3E")`,p=d=>`%3Cpath d='${d}'/%3E`,c=(x,y,r)=>`%3Ccircle cx='${x}' cy='${y}' r='${r}'/%3E`;
const pk=`
/* ---- верхний ряд: значок и клавиша. Название под мышью; включённая пониженная и блокировка подписаны и оранжевые */
& #top{top:calc(12px + var(--st));gap:4px;align-items:flex-start}& #top::before{content:"";position:fixed;z-index:-1;left:0;top:0;width:280px;height:130px;background:radial-gradient(farthest-side at 0 0,rgba(10,16,20,.72) 30%,rgba(10,16,20,0));pointer-events:none}& #left{font-size:34px;text-shadow:var(--tsh)}& #left small{font-size:var(--t1);opacity:1}
& #top button{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:5px;min-width:32px;min-height:32px;padding:0 8px;border-radius:var(--r2);font-size:0;line-height:1;background:var(--plq);transition:background .15s}
& #top button::before{content:"";flex:none;width:17px;height:17px;background:currentColor;-webkit-mask:var(--i) center/contain no-repeat;mask:var(--i) center/contain no-repeat}
& #top kbd{margin:0;padding:0;font-size:12.5px;line-height:1;color:var(--ink)}
& #blow{--i:${ic(p('M10 3v14M4 11l6 6 6-6'))}}& #block{--i:${ic(c(4.5,10,2.6)+c(15.5,10,2.6)+p('M7.1 10h5.8M10 7v6'))}}& #bcam{--i:${ic(p('M2.500 6.500h3.500l1.500-2.500h5l1.500 2.500h3.500v9.500h-15z')+c(10,11,2.8))}}& #brad{--i:${ic(p('M8 15V4.500l8-1.800v10.500')+c(5.7,15,2.3)+c(13.700,13.200,2.3))}}& #bres{--i:${ic(p('M3 7.500h9a4.500 4.500 0 0 1 0 9H7M6.500 3.500l-4 4 4 4'))}}& #bsnd{--i:${ic(p('M3 7.500v5h3l4.500 3.500V4L6 7.500zM13.500 7.500a3.500 3.500 0 0 1 0 5M15.700 5a7 7 0 0 1 0 10'))}}& #bsnd.off{--i:${ic(p('M3 7.500v5h3l4.500 3.500V4L6 7.500zM14 8l4 4M18 8l-4 4'))}}& #bpause{--i:${ic(p('M6.500 4v12M8 4v12M12 4v12M13.500 4v12'))}}
& #top:hover button,& #top button:focus-visible{background:var(--pl)}& #top button:hover{background:var(--btn)}& #top button.on{background:var(--hot);color:#10191a}&:not(.offr):has(#party[hidden]) #top button.on{font-size:14px}/* в лесу и при счёте посередине слово не влезает: там горит оранжевый значок, а в лесу ещё и панель */& #top button.on kbd{color:#10191a}
/* первый съезд в поле: Q и E раскрываются с названиями, пока висит объяснение */&.qe #top :is(#blow,#block){font-size:14px;padding:0 7px;background:rgba(196,96,14,.94);animation:qep .42s 6 alternate}@keyframes qep{to{transform:scale(1.07)}}@media(prefers-reduced-motion:reduce){&.qe #top :is(#blow,#block){animation:none}}@media(max-width:1240px){&.qe #top :is(#blow,#block){font-size:0}}/* в узком окне названия наехали бы на счёт: горят только значок и буква */
& #top button:is(:hover,:focus-visible)::after{content:attr(data-n);position:absolute;top:calc(100% + 6px);right:0;padding:5px 9px 6px;border-radius:var(--r1);background:rgba(12,20,21,.9);color:var(--ink);font-size:var(--t1);line-height:1.2;white-space:nowrap;pointer-events:none}
&.fly #top :is(#blow,#block){display:none}
/* пауза: приборы уходят, наверху остаётся то, что на паузе работает */
&:has(#pause:not([hidden])) :is(#dash,#left,#radio,#sub,#party,#chase,#note,#sq,#finx),&:has(#pause:not([hidden])) #top button:not(#bsnd){visibility:hidden}&:has(#pause:not([hidden])) #top #bsnd{font-size:var(--t2);min-height:40px;padding:0 13px;background:var(--btn)}
/* ---- слева снизу: стрелка скорости и одна плашка с полосками */
& #dash{gap:0;left:calc(14px + var(--sl));bottom:calc(12px + var(--sb))}& #dial{position:relative;z-index:1;width:144px;height:144px}& #dial text{font-size:10px}
& #hpbox{width:214px;margin:0 0 9px -20px;padding:9px 14px 12px 32px;border-radius:var(--r2);background:var(--plq);text-shadow:none}& #hpbox b,& #nit b{font-size:14px;line-height:1.3}& #hp,& #nit>i{height:7px;margin-top:4px;border-radius:4px;background:rgba(255,255,255,.18);box-shadow:none}& #nit{margin-top:7px}& #nit b em{font-size:var(--t1)}& #azsf{margin-top:4px;font-size:14px}
& #drm{margin:0 0 6px;padding:0;background:none;color:var(--gold);font-size:14px;line-height:1.3}& #drm:not(.on){display:none}& #drm b{margin-left:6px;padding:0;background:none;color:var(--ink);opacity:.86;font-size:var(--t1)}
& #krb{left:calc(14px + var(--sl));bottom:calc(164px + var(--sb));min-height:32px;padding:4px 11px;border-radius:var(--r2);background:var(--plq);color:var(--ink);font-size:14px;box-shadow:none}& #krb:hover{background:var(--btn)}& #krb kbd{padding:0;background:none;color:var(--gold);font-size:var(--t1)}
/* ---- радио: сказал и убрался, от песни остаётся строка с названием */
& #radio{right:calc(16px + var(--sr));bottom:calc(16px + var(--sb));width:fit-content;max-width:340px;padding:8px 13px 9px;border-radius:var(--r2);background:var(--pl);font-size:var(--t2);transition:opacity .35s}& #radio span{font-size:var(--t1)}& #radio p{margin:0;min-height:0}
& #radio:has(#rtext:empty),&.r-z #radio{opacity:0}&.r-s #radio{padding:6px 11px 7px;background:var(--plq);font-size:14px}&.r-s #radio span{display:none}&.r-s #radio p::before{content:"♪ ";color:var(--gold)}
/* ---- слева сверху: шутки; плашка ДПС */
& #note{top:calc(80px + var(--st));padding:7px 12px 8px;border-radius:var(--r2);background:var(--plq);font-size:var(--t2)}& #dvd{border-radius:var(--r2)}
/* ---- справа: комбо, множитель заноса с прибором на одной плашке */
& #combo{right:calc(16px + var(--sr));top:calc(56px + var(--st));padding:9px 13px 10px;border-radius:var(--r2);background:var(--pl)}& #combo b{font-size:54px}& #combo u{font-size:34px}
& #sq{right:calc(28px + var(--sr));transition:opacity .3s}&.din #sq{opacity:.16}& #sq p::before{display:none}& #sq::before{content:"";position:absolute;right:-12px;top:-9px;width:120px;height:149px;border-radius:var(--r3);background:rgba(16,25,26,.5);opacity:0;transition:opacity .25s}& #sq.on::before{opacity:1}& #sq.dr::before{width:274px;opacity:1}& #sq p b{font-size:80px;line-height:.95}& #sq>div{top:150px;right:-12px;width:fit-content;max-width:340px;padding:4px 12px 6px;border-radius:var(--r2);background:var(--pl);font-size:28px}& #sq>div.big{font-size:36px}
& #dvs{top:66%;padding:7px 12px 8px;border-radius:var(--r2);background:var(--pl);color:var(--gold);font-size:22px}& #dvs i{width:12px;height:12px;border-color:var(--gold);border-width:0 0 4px 4px}&.krut #dvs.r{right:calc(346px + var(--sr))}&.krut #sq{right:calc(364px + var(--sr))}&.krut #top :is(.opt,#bres){display:none}&.krut #party{left:calc(50% - 90px)}
& #phone{width:272px;padding:0 7px 8px;border-radius:var(--r3)}& #finx{border-radius:var(--r2);background:var(--plq)}
/* ---- разговор и кнопка «дальше»: одни и те же, внизу справа; подпись голоса на ответы не ложится */
& #talk{padding:16px 18px 18px;border-radius:var(--r3)}& #talk h3{font-size:var(--t2);color:var(--egg)}&:has(#talk:not([hidden])) #sub{visibility:hidden}
& :is(#intr button,#zav button,#pit .k,#stskip){min-height:40px;padding:8px 14px;border-radius:var(--r2);background:var(--pl);font-size:var(--t2)}& #stskip{top:auto;bottom:calc(20px + var(--sb));right:calc(16px + var(--sr))}& #pit .k{right:calc(16px + var(--sr));bottom:calc(28px + var(--sb))}
& #pit li,& #pit li b{font-size:17px}& #pit :is(li,.c p,.n s){border-radius:var(--r2)}& #pit .o{border-radius:var(--r3)}& #azs .t,& #azs .o{border-radius:var(--r3)}& #krut{border-radius:var(--r3)}& #krut .g i s{font-size:12px;text-shadow:0 0 3px #000,0 0 2px #000}& #krut .g i u[style*="255, 74, 61"]+s{color:#1c0604;text-shadow:none}& #plq,& #byg i,& #ptm,& #bya{border-radius:var(--r2)}
&.teach #party{visibility:hidden}
/* ---- панели: всё на тёмном, подпись слева, выбор справа */
& :is(#menu,#pause,#end,#garage){width:min(556px,100%);background:linear-gradient(90deg,rgba(12,20,21,.94) 95%,rgba(12,20,21,0))}& .panel button{border-radius:var(--r2)}& .panel .row{gap:var(--g)}
& .panel .row :is(.alt,button:not(.go)){min-height:40px;padding:7px 13px;font-size:var(--t2)}& .panel .row small{max-width:none;font-size:var(--t1)}& .panel .go{min-height:52px}
& :is(#menu #wxbox,#pause){--lw:70px}& #pause .trk{display:block}& #menu #wxbox{gap:5px}& :is(#menu #wxbox,#pause) legend{float:left;width:var(--lw);margin:7px 0 0;padding:0;font-size:14px;font-weight:600;color:var(--dim)}& :is(#menu #wxbox,#pause) :is(.seg,.trk>div,.trk>p),& #dr2t{margin-left:calc(var(--lw) + 4px)}& .fs{border:0;margin:0;padding:0}
& :is(#menu #wxbox,#pause) .seg{gap:5px}& :is(#menu #wxbox,#pause) :is(.seg,.trk) button{min-height:32px;padding:4px 10px;font-size:14px}& #pause .trk ul{clear:both}& #pause .trk .tip{display:none}
& #dr2t{margin-top:4px;font-size:14px;line-height:1.3;color:var(--dim)}& #bq{align-self:flex-start;min-height:36px;padding:5px 13px;font-size:14px}& #pause .keys{max-width:46ch;font-size:14px;line-height:1.4;color:var(--dim)}
& details summary{width:fit-content;padding:3px 0;font-size:14px;font-weight:600;color:var(--dim);cursor:pointer}& details summary:hover{color:var(--ink)}& details summary:focus-visible{outline:3px solid var(--hot);outline-offset:2px;border-radius:4px}& details dl{margin-top:4px}& #menu p:not(.cred){max-width:44ch;line-height:1.4}& #menu .cred{font-size:12.5px;opacity:1;color:var(--dim)}
& #garage #gstat{padding-right:24px}& #gbody button{border-radius:var(--r2)}
@media(max-height:830px){& #menu h1{font-size:44px;text-wrap:balance}& #menu{gap:8px;padding-top:calc(12px + var(--st));padding-bottom:calc(10px + var(--sb))}& #menu .go{min-height:48px}}
/* раскрыли «Клавиши» или «Кто сделал» на низком экране: список встаёт на место настроек */@media(max-height:1249px){& #menu:has(details[open]) #wxbox{display:none}& #menu{justify-content:safe center}}
/* ---- широкий экран: счёт, панель леса и погоня встают к самому верху, под ними сразу команда. Небо и дорога свободны */
@media(min-width:1181px) and (min-height:481px){
 & :is(#party,#chase,#offr){top:calc(12px + var(--st))}& :is(#party,#chase){padding:7px 14px 8px;border-radius:var(--r2);font-size:var(--t2)}& #party{background:var(--pl)}& #party.fest{gap:18px}& #party.fest span:first-child{min-width:15em}& #party.fest span:last-child{font-size:var(--t1);font-weight:500;color:var(--dim)}
 & #offr{height:54px;gap:12px;padding:0 13px 0 10px;border-radius:var(--r2);background:var(--pl)}& #offr .l span{color:var(--dim);background:rgba(255,255,255,.08)}& #offr .l span.on{color:#1c1206;background:var(--hot)}& #offr .w small{font-size:var(--t1)}
 &:not(.epic,.clash) #msg{top:calc(64px + var(--st))}&:is(.offr,:has(#party.fest:not([hidden]))):not(.epic,.clash) #msg{top:calc(76px + var(--st))}& #msg b.big{font-size:var(--t5)}& #msg span{font-size:17px}
 & #byg{top:calc(60px + var(--st))}&:has(#byg.on):not(.epic,.clash) #msg{top:calc(108px + var(--st))}
 & #sub{left:calc(388px + var(--sl));right:calc(372px + var(--sr));bottom:calc(16px + var(--sb));padding:9px 16px 10px;border-radius:var(--r2);background:var(--pl);font-size:var(--t3)}
 & #phone{bottom:calc(92px + var(--sb))}
}
/* большой монитор: то же самое, но крупнее. Метки в небе и зеркало ставит код по точкам, их не трогаем */
@media(min-width:1600px) and (min-height:860px){& :is(#top,#dash,#krb,#radio,#sub,#note,#party,#chase,#offr,#combo,#sq,#phone,#talk,#menu,#pause,#end,#garage),&:not(.clash,.zavm) #msg{zoom:1.15}&.mir #party,&.mir:not(.clash,.zavm) #msg{zoom:1}}
@media(max-width:1180px){& #radio{max-width:300px}}
@media(max-width:1000px){& :is(#blow,#block){position:relative;top:auto;right:auto}}
@media(max-width:620px){& #top .opt{display:none}}
&:has(#chase:not([hidden])) #party:not(.fest){visibility:hidden}/* одно место на двоих: пока гонятся, видна погоня */
/* ---- круг 38: погоня. Зеркало, счёт и команда одним узким столбиком правее середины: слева виден Дед Мороз, под столбиком дорога с трещиной */
@media(min-width:661px) and (min-height:481px) and (orientation:landscape){
 &.mir :is(#party,#chase){left:calc(50% + var(--mx,0px))!important;top:calc(var(--mt,14px) + var(--mh,109px) + 5px)!important;transform:translateX(-50%)!important;padding:4px 10px 5px;font-size:13px;gap:10px}
 &.mir:not(.epic,.clash,.zavm) #msg{left:calc(50% + var(--mx,0px))!important;top:calc(var(--mt,14px) + var(--mh,109px) + 37px)!important;width:330px}&.mir:not(.clash,.zavm) #msg span{font-size:16px;line-height:1.35}
}
@media(min-width:1600px) and (min-height:860px){&.mir :is(#party,#chase){zoom:1;font-size:16px;padding:5px 13px 6px}&.mir:not(.epic,.clash,.zavm) #msg{top:calc(var(--mt,14px) + var(--mh,109px) + 44px)!important;width:440px}&.mir:not(.epic,.clash,.zavm) #msg b.big{font-size:46px}&.mir:not(.clash,.zavm) #msg span{font-size:19px}}
/* ---- круг 38: глазами новичка. «Бензин кончился» не закрывает Деда и цены; урок броска стоит справа, а не на лице Снегурочки; в шиномонтаже название над вывеской, а не на капоте */
@media(min-width:900px) and (min-height:481px) and (orientation:landscape){& #azs.w.u .t{left:calc(20px + var(--sl));top:calc(74px + var(--st));transform:none;text-align:left;min-width:0;padding:9px 20px 13px}& #azs.w.u .t b{font-size:50px}&.tgi #teach{padding-left:56vw}&.fly:not(.epic,.clash,.zavm) #msg{left:25%!important}/* в полёте Дед прямо по курсу */& #pit .h{top:max(calc(80px + var(--st)),11vh)}}
@media(prefers-reduced-motion:reduce){& :is(#top button,#radio,#sq::before){transition:none}}`;
{const s=document.createElement('style');s.textContent=pk.replace(/&/g,':is(#_#_#_,body:not(.touch))');document.head.append(s)}
// звук выключен: значок перечёркнут, имя под мышью то же, что у кнопки
{const b=$('bsnd'),f=()=>{const t=b.textContent;b.dataset.n=t+', M';b.classList.toggle('off',/выкл/.test(t))};f();new MutationObserver(f).observe(b,{childList:true})}
// радио: прочитали, и плашка свернулась в название песни, а сказанное погасло
{let t='',k=0,r='';const st=v=>{if(v!==r){r&&B.remove(r);r=v;v&&B.add(v)}},m=MSG.step;MSG.step=dt=>{m(dt);if(state!=='play')return;const x=$('rtext').textContent;if(x!==t){t=x;k=x?clamp(2.5+x.length/12,4,10):0;st('')}else if(k>0&&(k-=ORB.r||dt)<=0)st(/^(«|Дискотека „)/.test(x)?'r-s':'r-z')}}
if(innerHeight>=1250)$('dkl').open=true}
if(!B.contains('touch'))return null;$('dav').open=true;
const css=`
/* ---- кнопки езды */
& #touch button{opacity:1;background:rgba(16,25,26,.20);border:1.5px solid rgba(255,255,255,.34);color:#fff;font-size:12.5px;line-height:1;text-shadow:0 0 3px #000,0 1px 4px #000c;transition:opacity .22s,background .12s,border-color .12s}
& #touch button::after{content:"";position:absolute;inset:var(--hz,-14px);border-radius:50%}
& #touch button.zh{background:rgba(243,246,241,.42)!important;border-color:#fff}
&:not(.notes) :is(#tl,#tr){width:62px;height:62px;bottom:calc(27px + var(--sb))}&:not(.notes) #tl{left:calc(23px + var(--sl))}&:not(.notes) #tr{left:calc(111px + var(--sl))}
& #touch :is(#tl,#tr) svg{width:26px;height:26px;filter:drop-shadow(0 0 2px #000)}
& #touch #tg{width:62px;height:62px;right:calc(23px + var(--sr));bottom:calc(27px + var(--sb));background:rgba(214,108,20,.34)!important;border-color:rgba(255,190,130,.6)}& #touch #tg.zh{background:rgba(255,139,43,.82)!important}
& #touch #tb{width:56px;height:56px;right:calc(114px + var(--sr));bottom:calc(30px + var(--sb));--hz:-16px}
& #touch #tdr{width:52px;height:52px;right:calc(116px + var(--sr));bottom:calc(120px + var(--sb));--hz:-17px}
& #touch #thorn{width:52px;height:52px;right:calc(28px + var(--sr));bottom:calc(120px + var(--sb));--hz:-17px}
& #touch #tnit{width:54px;height:54px;right:calc(129px + var(--sr))!important;bottom:calc(211px + var(--sb));padding:4px;border:0;--hz:-14px;background:conic-gradient(#6cc4ff var(--c,100%),rgba(16,25,26,.3) 0)}& #touch #tnit span{width:46px;height:46px;font-size:12px;background:rgba(14,32,42,.5)}& #touch #tnit.zh span,& #touch #tnit.burn span{background:var(--hot)}
& #touch #tgift{width:64px!important;height:64px!important;right:calc(30px + var(--sr));bottom:calc(210px + var(--sb));font-size:12px;--hz:-12px}& #touch #tgift svg{width:25px!important;height:25px!important;margin-bottom:1px!important}& #touch #tgift.win{font-size:11.5px;background:rgba(196,96,14,.6)!important}
& #touch #tfi{width:64px;height:64px;right:calc(22px + var(--sr));bottom:calc(202px + var(--sb));background:rgba(206,104,14,.5)!important}& #touch #tfi.zh{background:rgba(255,139,43,.85)!important}
&.fly #touch #tdr{background:rgba(196,40,46,.55)}/* в небе «Нитро» слева от «Огня»: там же, где на дороге стоя, наезда нет */html &.fly #touch #tnit{right:calc(112px + var(--sr))!important;bottom:calc(207px + var(--sb));--hz:-9px}&.fly #touch #tdr.go{background:#1f9a42}
& #touch #tgift:is(.go,.win.hold){color:#241400;text-shadow:none}
/* то, что сейчас не нужно, гаснет, а место за ним остаётся */
&:not(.k-nit,.fly) #touch #tnit,&:not(.k-gu,.tg,.azsg) #touch #thorn,&:not(.k-dr,.td,.fly) #touch #tdr,& #touch #tgift:not(.go,.win),& #touch #tgift.win.off{opacity:0;pointer-events:none}
/* урок: нужная кнопка яркая */
&.tg #touch #thorn,&.azsg #touch #thorn,&.td #touch :is(#tg,#tl){background:rgba(196,130,14,.85)!important}
/* ноты: стрелки прежнего размера и на прежнем месте, остальное не мешает дорожкам */
&.notes #touch :is(#tl,#tr){background:rgba(16,25,26,.5);--hz:-6px}&.notes #touch :is(#tb,#tg,#tdr){opacity:0}
/* ---- наверху: пауза и «ещё» */
& #top{top:calc(8px + var(--st));left:calc(14px + var(--sl));right:calc(14px + var(--sr));gap:11px;align-items:flex-start}
& #top :is(#bpause,#bmore){position:relative;flex:none;width:36px;height:36px;min-height:0;padding:0;border-radius:50%;font-size:0;background:rgba(16,25,26,.34) center/18px no-repeat;border:1px solid rgba(255,255,255,.22)}
& #top :is(#bpause,#bmore)::after{content:"";position:absolute;inset:-6px -5px}
& #bpause{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 18 18'%3E%3Cpath d='M4 3h3.500v12H4zM10.500 3H14v12h-3.500z' fill='%23fff'/%3E%3C/svg%3E")!important}
& #bmore{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 18 18' fill='%23fff'%3E%3Ccircle cx='3' cy='9' r='1.900'/%3E%3Ccircle cx='9' cy='9' r='1.900'/%3E%3Ccircle cx='15' cy='9' r='1.900'/%3E%3C/svg%3E")!important;visibility:inherit!important}&.more #top #bmore{background-color:rgba(255,139,43,.85)}
&:has(#talk:not([hidden])) #top #bmore{visibility:hidden!important}
&.more #top{z-index:8}& #tmore{position:fixed;top:calc(4px + var(--st));right:calc(106px + var(--sr));display:grid;grid-template-columns:repeat(3,104px);gap:6px;padding:6px;border-radius:14px;pointer-events:none}&.more #tmore{background:rgba(12,20,21,.86);pointer-events:auto}
& #tmore button{position:relative!important;inset:auto!important;display:block!important;visibility:hidden!important;opacity:0;min-height:44px;margin:0;padding:4px 6px;font-size:14px;line-height:1.1;background:#2b3a3b;transition:opacity .15s}&.more #tmore button{visibility:visible!important;opacity:1}& #tmore button.on{background:var(--hot)}&.fly #tmore :is(#blow,#block){display:none!important}
/* застрял: «На дорогу», а когда просят, и «Пониженная» с «Блокировкой» стоят отдельно */
&:not(.more).k-res #tmore #bres,&:not(.more).k-low #tmore #blow,&:not(.more).k-lock #tmore #block{visibility:visible!important;opacity:1;position:fixed!important;pointer-events:auto;top:calc(58px + var(--st))!important;right:calc(14px + var(--sr) + var(--kx,0px))!important;width:104px;min-height:38px;border-radius:19px;font-size:13.5px;background:rgba(196,96,14,.88)}
&:not(.more) #tmore button::after{content:"";position:absolute;inset:-5px -3px}&:not(.more) #tmore :is(#blow,#block):not(.on){background:rgba(16,25,26,.72)}
&.k-res #blow,&.k-lock:not(.k-res) #blow{--kx:110px}&.k-res #block{--kx:110px}&.k-res.k-lock #blow{--kx:220px}
/* ---- слева сверху: километры, скорость, Кочка, подарки, под ними шутки и радио */
& #left{font-size:24px;text-shadow:0 0 3px #000,0 1px 6px #000}& #left small{font-size:11px;line-height:1.25}
& #party{left:calc(14px + var(--sl))!important;top:calc(50px + var(--st))!important;right:auto;transform:none!important;width:max-content;max-width:210px;padding:3px 8px 4px;border-radius:7px;font-size:12.5px;line-height:1.3;display:flex;flex-wrap:wrap;gap:0 10px;justify-content:flex-start;background:rgba(16,25,26,.42)}& #party[hidden]{display:none}/* крупное «Фуры встали поперёк» висит ещё миг после ролика */&.zavm #party{visibility:hidden}& #party.fest{max-width:230px}& #party.fest span:first-child{min-width:0;white-space:pre-line}
& #chase{left:calc(14px + var(--sl))!important;right:auto!important;top:calc(50px + var(--st))!important;transform:none!important;font-size:14px;padding:4px 10px}
& :is(#note,#radio){left:calc(14px + var(--sl))!important;right:auto!important;top:calc(96px + var(--st))!important;bottom:auto!important;transform:none!important;width:max-content!important;max-width:206px!important;padding:5px 9px 6px;border-radius:8px;font-size:12.5px;line-height:1.28;text-align:left;background:rgba(16,25,26,.46)}
&:has(#party[hidden]) :is(#note,#radio){top:calc(54px + var(--st))!important}&.epic :is(#note,#radio){top:calc(54px + var(--st))!important}
& #radio span{display:none}& #radio p{margin:0;min-height:0}& #radio p::before{content:"♪ ";color:var(--egg)}& #radio.who p::before{content:attr(data-w) ": "}& #radio{transition:opacity .4s,visibility 0s .4s}&:is(.cmd,.nt,.azs) #radio{transition:none}&:not(.k-rad) #radio{opacity:0}
/* ---- команда: в небе посередине, ниже 90 точек не спускается */
&:not(.clash,.zavm) #msg{left:50%!important;right:auto!important;top:calc(8px + var(--st))!important;transform:translateX(-50%)!important;width:min(330px,calc(100vw - 440px))!important;text-align:center!important}
&:not(.clash,.zavm) #msg b.big{font-size:25px}&:not(.clash,.zavm) #msg span{font-size:13.5px;line-height:1.22;margin-top:1px}&:not(.clash,.zavm) #msg span:not(:empty){width:fit-content;max-width:100%;margin:2px auto 0;padding:1px 8px 2px;border-radius:6px;background:rgba(10,16,20,.42)}
&.offin #msg.on{animation:none!important}&.offin:not(.clash) #msg b.big{font-size:36px}
/* зеркало занимает небо: команда уходит влево под счёт */
&:is(.mir,.epic,.last):not(.clash,.zavm) #msg{left:calc(14px + var(--sl))!important;top:calc(96px + var(--st))!important;transform:none!important;width:206px!important;text-align:left!important}&.epic:not(.clash) #msg{top:calc(54px + var(--st))!important}&:is(.mir,.epic,.last):not(.clash) #msg span:not(:empty){margin-left:0}
& #mir span{left:-20px;right:-76px;bottom:auto;top:calc(100% + 3px);font-size:11px}
/* ---- леса, площадь, ноты */
& #offr{left:calc(14px + var(--sl))!important;top:calc(50px + var(--st))!important;transform:none!important;height:40px;gap:8px;padding:0 9px 0 6px;border-radius:9px;background:rgba(16,25,26,.5)}& #offr .g{gap:2px}& #offr .g b{font-size:17px;min-width:1.35em}& #offr .g svg{width:28px}& #offr .dg{width:22px}& #offr .l{gap:2px}& #offr .l span{font-size:10.5px;padding:2px 4px}& #offr .w{min-width:94px;font-size:12px;line-height:1.1}& #offr .w small{font-size:11px}& #offr .w i{height:4px;margin:2px 0}
&.offr :is(#note,#radio){top:calc(98px + var(--st))!important}
& #sq{right:auto;left:calc(14px + var(--sl));top:calc(110px + var(--st));transform:scale(.44);transform-origin:0 0;text-align:left}& #sq :is(p,u),& #sq>div{right:auto;left:0}& #sq p b,& #sq u i{transform-origin:0 50%}& #sq svg{right:auto;left:138px}&:has(#sq:is(.on,.dr):not([hidden])) :is(#note,#radio){top:calc(182px + var(--st))!important}
& #combo{left:auto;right:calc(14px + var(--sr));top:calc(54px + var(--st));width:116px;display:block;padding:5px 9px 6px}& #combo[hidden]{display:none}& #combo b{font-size:32px;min-width:0}& #combo u{font-size:23px}& #combo i{height:4px;margin:3px 0}& #combo span{font-size:12px}& #supt{top:calc(50px + var(--st));font-size:clamp(38px,7vw,60px)}
/* ---- видео от деда: маленькое, справа, крестик поверх */
& #phone{top:calc(54px + var(--st));bottom:auto;right:calc(14px + var(--sr));width:118px;padding:3px;border-width:1px;border-radius:10px}& #phone p{position:absolute;right:0;top:0;z-index:1;padding:0;font-size:0}& #phone p span{display:none}& #phone button{width:44px;height:44px;min-height:0;padding:0;font-size:0;background:none}& #phone button::before{content:"×";display:block;width:22px;height:22px;margin:3px 3px 0 auto;border-radius:50%;background:rgba(10,16,18,.72);font:600 17px/21px system-ui,sans-serif;color:#fff}
&.notes #phone{right:calc(140px + var(--sr))}&:is(.k-res,.k-low,.k-lock) #phone{top:calc(104px + var(--st))}
/* ---- голос: одной узкой строкой у нижнего края, между руками */
& #sub{left:calc(184px + var(--sl))!important;right:calc(184px + var(--sr))!important;bottom:calc(8px + var(--sb))!important;max-width:460px;padding:4px 11px 5px;border-radius:8px;font-size:13.5px;line-height:1.28;background:rgba(16,25,26,.56)}&:has(#end:not([hidden])) #sub{visibility:hidden}
/* ---- приборы */
& #dash{left:calc(108px + var(--sl))!important;top:calc(9px + var(--st));bottom:auto!important;display:block}& #dial{display:none}& #hpbox{width:92px;padding:0;position:static;line-height:1.2}& #spd{display:block;font-size:13px;font-weight:600;font-variant-numeric:tabular-nums}& #hp{height:4px;margin:3px 0 2px}& #hpt{display:block;font-size:11px;white-space:nowrap;transition:opacity .4s}&:not(.k-hp) #hpt{opacity:0}
& #azsf{position:static;margin:0;font-size:11px;line-height:13px;white-space:nowrap}/* бензин встаёт на место слов о машине: ниже он лежал на строке подарков */&:has(#azsf:is(.on,.ok)) #hpt{display:none}& #drm{position:fixed;left:auto;right:calc(100px + var(--sr));bottom:calc(184px + var(--sb));margin:0;width:auto;padding:2px 9px 3px;font-size:12px;opacity:0}& #drm.on{opacity:.9}& #drm::after{content:"";position:absolute;inset:-10px}
/* ---- урок и заправка: тоже в небе */
& #teach{padding-top:calc(10px + var(--st))}& #teach b{font-size:28px}& #teach p{margin:4px 12px 6px;font-size:14.5px}& #teach i{font-size:34px}
& #azs.w:not(.u,.v) .t,& #azs.h:not(.w) .t{left:calc(14px + var(--sl))!important;top:calc(54px + var(--st))!important;bottom:auto!important;transform:none!important;width:218px!important;min-width:0;max-width:none;padding:8px 12px 10px!important;border-width:2px;text-align:left;background:rgba(10,17,20,.72)}& #azs.w:not(.u,.v) .t b,& #azs.h:not(.w) .t b{font-size:28px}& #azs.w:not(.u,.v) .t span,& #azs.h:not(.w) .t span{font-size:13.5px;text-wrap:pretty}& #azs.w:not(.u,.v) .g,& #azs.h:not(.w) .g{justify-content:flex-start;font-size:15px;line-height:1.2;margin-top:5px;white-space:normal}
& #azs .r{border-width:3px}
/* схватка: просьба кинуть уходит с Деда под правую руку, тап куда угодно работает как раньше */
& #clash p{left:auto;right:calc(26px + var(--sr));bottom:calc(var(--lb) + 14px);transform:none;font-size:clamp(28px,7.4vh,60px);gap:8px;animation:none}& #clash p button{font-size:clamp(34px,8vh,64px)}& #clash p small{font-size:14px}
/* пит-стоп: строки мельче, машину видно */
& #pit .h::before{display:none}& #pit li,& #pit li b{font-size:14px}& #pit li{padding:3px 9px 4px;background:rgba(16,25,26,.6)}& #pit ul{margin-top:8px;gap:5px}& #pit .h small{font-size:13px}& #pit .c p{font-size:14.5px;margin-bottom:6px;padding:2px 10px 3px;background:rgba(16,25,26,.55)}& #pit .o{min-height:50px;padding:4px 10px;font-size:16px;border-width:2px;background:rgba(16,25,26,.66)}& #pit .o i{width:46px;height:30px;line-height:30px;font-size:17px}& #pit .k{font-size:14px;background:rgba(16,25,26,.5)}
& #talk{padding:11px 14px 13px;background:rgba(12,20,21,.82)}& #talk p{font-size:16.5px;margin:2px 0 9px}& #talk button{font-size:15.5px;padding:6px 12px}
& #azs.w.v .o{min-height:78px;font-size:23px;background:rgba(16,25,26,.74)}& #azs.w.v .o.on{background:rgba(58,43,16,.84)}
/* ---- меню, пауза, итоги: настройки спрятаны под кнопку, машина видна */
&:not(.nastr) :is(#menu #wxbox,#menu .cred,#pause fieldset,#pause #bq){display:none}& #menu .cred{position:static;background:none;padding:0;font-size:11.5px}
&:has(#pause:not([hidden])) :is(#top,#dash,#touch,#radio,#party,#chase,#phone,#sub,#note){visibility:hidden}
&:is(:has(#pause:not([hidden])),:has(#end:not([hidden])),:has(#menu:not([hidden]))):not(.more) #tmore button{visibility:hidden!important}&.more #phone{opacity:0!important;pointer-events:none}
& .bset{background:#2b3a3b;min-height:44px;font-size:15px;align-self:flex-start}
@media(max-width:620px) and (min-height:481px){
 & #tmore{right:calc(8px + var(--sr));top:calc(50px + var(--st));grid-template-columns:repeat(3,1fr);width:calc(100vw - 16px)}
 & #touch #tgift{right:calc(30px + var(--sr))}& #touch #tnit{bottom:calc(196px + var(--sb));--hz:-11px}& #drm{right:calc(12px + var(--sr));bottom:calc(181px + var(--sb))}& #drm::after{inset:-10px -8px -6px}
 &:not(.clash,.zavm) #msg,&:is(.mir,.epic,.last):not(.clash,.zavm) #msg{left:50%!important;top:calc(98px + var(--st))!important;transform:translateX(-50%)!important;width:min(340px,92vw)!important;text-align:center!important}&:is(.mir,.epic,.last):not(.clash) #msg span:not(:empty){margin-left:auto}
 & #sub,&.fin #sub{left:12px!important;right:12px!important;bottom:calc(106px + var(--sb))!important;max-width:min(330px,calc(100vw - 24px))}&:not(.fin):has(#touch:not([hidden])) #sub{bottom:auto!important;top:calc(152px + var(--st))}
 &:has(#phone:not([hidden])):not(.clash,.zavm,.notes,.mir) #msg,&:has(#party.fest:not([hidden])):not(.clash,.zavm) #msg{top:calc(118px + var(--st))!important}&:has(#phone:not([hidden])):not(.fin) #sub{top:calc(172px + var(--st))!important}& #phone{width:104px}
 & #combo{right:auto;left:calc(14px + var(--sl));top:calc(100px + var(--st))}&.notes #note{top:calc(182px + var(--st))!important}&.notes:not(.clash) #msg{left:auto!important;right:calc(14px + var(--sr))!important;transform:none!important;width:220px!important;text-align:right!important}&.notes #msg span:not(:empty){margin-right:0!important}&.notes #phone{right:calc(14px + var(--sr))}
 &.notes:has(#phone:not([hidden])) #msg{top:calc(140px + var(--st))!important}
 &:not(.more).k-res #tmore #bres,&:not(.more).k-low #tmore #blow,&:not(.more).k-lock #tmore #block{top:auto!important;right:auto!important;left:calc(14px + var(--sl))!important;bottom:calc(112px + var(--ky,0px) + var(--sb))!important}&.k-res #blow,&.k-lock:not(.k-res) #blow{--ky:46px}&.k-res #block{--ky:46px}&.k-res.k-lock #blow{--ky:92px}&:is(.k-res,.k-low,.k-lock) #phone{top:calc(54px + var(--st))}
 & #teach{padding-top:calc(130px + var(--st))}& #sq{top:calc(168px + var(--st))}
 &.mir #party{top:calc(112px + var(--st))!important}&.mir:not(.clash,.zavm) #msg{top:calc(154px + var(--st))!important}&.mir :is(#note,#radio){top:calc(154px + var(--st))!important}&.mir #sub{top:calc(208px + var(--st))!important}
 & #clash p{right:0;left:0;bottom:calc(var(--lb) + 10px);font-size:34px}& #clash p button{font-size:42px}
 &.teach:not(.fin):has(#touch:not([hidden])) #sub{top:calc(228px + var(--st))!important}& #supt{left:130px;right:14px;top:calc(118px + var(--st))}&.more :is(#party,#chase,#note,#radio,#msg,#offr,#sq,#combo,#mir,#sub){opacity:0!important}
 & #azs.w:not(.u,.v) .t,& #azs.h:not(.w) .t{width:calc(100vw - 28px)!important;top:calc(92px + var(--st))!important}
}
/* Safari с панелями, экран стоя короче: нитро вплотную к подарку, а не на колесе Кочки */
@media(max-width:620px) and (min-height:481px) and (max-height:760px){& #touch #tnit{right:calc(94px + var(--sr))!important;bottom:calc(190px + var(--sb));--hz:-5px}& #touch #tgift{right:calc(18px + var(--sr));--hz:-8px}& #drm{right:calc(12px + var(--sr));bottom:calc(250px + var(--sb))}}
@media(max-height:480px){
 & #touch #tnit{right:calc(27px + var(--sr))!important}& #touch #tgift{right:auto;left:calc(62px + var(--sl));bottom:calc(118px + var(--sb))}
 & #phone{right:calc(92px + var(--sr))}&.notes #phone{right:calc(140px + var(--sr))}
 & #menu,& #end,& #pause{width:min(400px,56vw)}& .panel .go{min-height:46px;font-size:18px}& .panel .row .alt,& .panel .row button{min-height:44px!important;font-size:14.5px;padding:5px 12px}& #menu p:not(.cred){font-size:15px;line-height:1.35}& #menu h1{font-size:34px}& #talk{width:min(700px,94vw)}& #talk button{font-size:14.5px;padding:5px 10px}& #end #again{bottom:calc(82px + var(--sb))}
}
@media(max-height:480px){&.offr.offin:not(.clash) #msg{left:calc(50% + 62px)!important}&.offr.offin:not(.clash) #msg b.big{font-size:30px}}
@media(max-height:389px){& #touch #tgift{bottom:calc(108px + var(--sb));--hz:-5px}&.offr :is(#note,#radio){max-width:290px!important}&:is(.k-res,.k-low,.k-lock) #touch #tnit{opacity:0;pointer-events:none}& #touch #tnit{width:54px;height:54px;bottom:calc(208px + var(--sb))}& #touch #tnit span{width:46px;height:46px;font-size:12px}}
@media(max-width:740px) and (max-height:480px){&:not(.clash,.zavm,.mir,.epic,.last) #msg{width:240px!important;left:calc(50% + 44px)!important}&:not(.clash,.zavm) #msg b.big{font-size:23px}& #tmore{grid-template-columns:repeat(3,96px)}& #azs .r i{right:auto;left:50%;top:100%;transform:translate(-50%,6px)}}
/* планшет: места больше, буквы крупнее, спидометр остаётся */
@media(min-width:621px) and (min-height:481px){
 & #left{font-size:30px}& #left small{font-size:12.5px}& #party{top:calc(62px + var(--st))!important;font-size:14px;max-width:270px}& #party.fest{max-width:300px}& #chase{top:calc(62px + var(--st))!important;font-size:16px}
 & :is(#note,#radio){top:calc(116px + var(--st))!important;font-size:14px;max-width:270px!important}&:has(#party[hidden]) :is(#note,#radio){top:calc(66px + var(--st))!important}
 &:not(.clash,.zavm) #msg{width:min(420px,calc(100vw - 420px))!important}&:not(.clash,.zavm) #msg b.big{font-size:34px}&:not(.clash,.zavm) #msg span{font-size:16px}&:is(.mir,.epic,.last):not(.clash,.zavm) #msg{top:calc(116px + var(--st))!important;width:270px!important}
 & #dash{left:calc(16px + var(--sl))!important;top:auto;bottom:calc(108px + var(--sb))!important;display:flex;align-items:flex-end;gap:8px}& #dial{display:block;width:92px;height:92px;opacity:.86}& #spd{display:none}& #hpbox{width:110px;padding-bottom:6px}& #hpt{font-size:13px}
 & #offr{top:calc(62px + var(--st))!important;height:48px;gap:11px}& #offr .g svg{width:34px}& #offr .dg{width:27px}& #offr .g b{font-size:20px}& #offr .w{font-size:13.5px;min-width:112px}& #offr .w small{font-size:12px}& #offr .l span{font-size:11.5px}&.offr :is(#note,#radio){top:calc(120px + var(--st))!important}
 & #sq{top:calc(124px + var(--st));transform:scale(.62)}&:has(#sq:is(.on,.dr):not([hidden])) :is(#note,#radio){top:calc(226px + var(--st))!important}
 & #combo{width:150px;top:calc(60px + var(--st))}& #combo b{font-size:42px}& #combo u{font-size:29px}
 & #phone{width:176px;top:calc(60px + var(--st))}&.notes #phone{right:calc(176px + var(--sr))}
 & #sub{font-size:16px;bottom:calc(14px + var(--sb))!important}
 & #teach{padding-top:calc(14px + var(--st))}& #teach b{font-size:42px}& #teach p{font-size:18px}
 & #azs.w:not(.u,.v) .t,& #azs.h:not(.w) .t{width:310px!important;top:calc(70px + var(--st))!important;padding:14px 18px 16px!important}& #azs.w:not(.u,.v) .t b,& #azs.h:not(.w) .t b{font-size:42px}& #azs.w:not(.u,.v) .t span,& #azs.h:not(.w) .t span{font-size:16px}& #azs.w:not(.u,.v) .g,& #azs.h:not(.w) .g{font-size:19px}
 & #touch button{font-size:13.5px}
}
@media(min-width:621px) and (max-width:900px) and (min-height:481px){& #party.fest{max-width:184px}&:is(.k-res,.k-low,.k-lock):not(.clash,.zavm,.mir,.epic,.last) #msg{width:calc(100vw - 460px)!important}&:not(.more):is(.k-res,.k-low,.k-lock) #tmore :is(#bres,#blow,#block){top:calc(96px + var(--st))!important}& #offr{top:calc(92px + var(--st))!important}&.offr :is(#note,#radio){top:calc(150px + var(--st))!important}&:has(#party.fest:not([hidden])):not(:has(#sq.on:not([hidden]))) :is(#note,#radio){top:calc(150px + var(--st))!important}& #sq{top:calc(142px + var(--st))}&:is(.k-res,.k-low,.k-lock) #phone{top:calc(144px + var(--st))}}
/* ---- дворы и полёт: лягут сверху при слиянии, без них правила спят */
& #dvd{font-size:20px;gap:7px;padding:3px 9px 4px}& #dvd i{width:66px;height:16px;font-size:11.5px;line-height:16px}& #dvd s{width:24px;height:12px;margin-right:-2px}
@media(max-height:480px){& #dvd{top:calc(108px + var(--st));left:calc(14px + var(--sl))}&:has(#dvd:not([hidden])) :is(#note,#radio){top:calc(140px + var(--st))!important;left:calc(14px + var(--sl))!important}& #pla{top:47%}}
@media(min-width:621px) and (min-height:481px){& #dvd{top:calc(126px + var(--st));left:calc(14px + var(--sl))}&:has(#dvd:not([hidden])) :is(#note,#radio){top:calc(160px + var(--st))!important}}
& #bya{font-size:17px;padding:5px 9px;gap:6px}& #bya.hot{font-size:23px}& #bya svg{width:18px;height:18px}&.more #byg{opacity:0!important}
@media(max-width:620px) and (min-height:481px) and (max-height:760px){& #bya{margin-top:-44px}& #pla{top:26%!important}& #ptr{top:63%!important}}
@media(max-width:620px) and (min-height:481px){& #pla{top:32%}& #ptr{top:71%}&:has(#party.fest:not([hidden])):not(.fin) #sub,&:has(#dvd:not([hidden])):not(.fin) #sub{top:calc(256px + var(--st))!important}}
/* ---- круг 37: читаемо на снегу, тише настройки, ничего поверх ответов */
/* под подписью кнопки плотнее, к краю прозрачно: дорогу видно, белое по снегу читается */
& #touch :is(#tb,#tdr,#thorn):not(.zh){background:radial-gradient(circle,rgba(16,25,26,.66) 34%,rgba(16,25,26,.30) 72%)}& #touch #tg:not(.zh){background:radial-gradient(circle,rgba(138,62,6,.86) 30%,rgba(196,96,14,.40) 74%)!important}&.fly #touch #tdr:not(.go,.zh){background:radial-gradient(circle,rgba(150,24,30,.86) 32%,rgba(196,40,46,.42) 74%)}& #touch :is(#tb,#tg,#tdr,#thorn){font-size:13px}& #touch #tgift.win:not(.hold,.off){font-size:12px;background:radial-gradient(circle,rgba(138,62,6,.88) 40%,rgba(196,96,14,.5) 76%)!important}&:not(.more).k-res #tmore #bres,&:not(.more).k-low #tmore #blow,&:not(.more).k-lock #tmore #block{background:rgba(160,72,6,.95)}
& #left small,& #hpt{font-size:12px}& #azsf{font-size:12px}& #mir span{font-size:12px}
& :is(#note,#radio){font-size:13px;background:var(--plq)}& #party{font-size:13px;background:var(--plq)}& #offr{background:var(--pl)}& #offr .l span{font-size:12px;padding:1px 4px;color:var(--dim)}& #offr .l span.on{color:#1c1206}& #offr .w small{font-size:12px}& #sub{background:var(--pl)}
&:not(.clash,.zavm) #msg span:not(:empty){background:var(--plq)}
/* «Крутилки» и характер дрифта: настройка, а не действие, оранжевое остаётся газу и подаркам */
& #krb{background:var(--plq);color:var(--ink);box-shadow:none;border:1px solid rgba(255,255,255,.22)}& #krb::after{content:"";position:absolute;inset:-5px}& #krut .g i{height:14px}& #krut .g i s{font-size:12px;line-height:14px;text-shadow:0 0 3px #000,0 0 2px #000}& #krut .g em small{font-size:12px}& #krut .g i u[style*="255, 74, 61"]+s{color:#1c0604;text-shadow:none}& #krb.on{background:var(--hot);color:#1c1206}& #drm{background:var(--plq);color:var(--gold);border-radius:var(--r2)}
/* пока идёт серия, её счёт и так крупно ниже: строка «Рекорд идёт» с тем же числом ждёт конца */
&:has(#sq.on:not([hidden])) #party.fest span:last-child:not(:first-child){display:none}
& #sq>div{width:max-content;max-width:340px;padding:4px 14px 8px;border-radius:16px;background:var(--pl)}& #top::before{content:"";position:fixed;z-index:-1;left:0;top:0;width:280px;height:96px;background:radial-gradient(farthest-side at 0 0,rgba(10,16,20,.7) 40%,rgba(10,16,20,0));pointer-events:none}
&:has(#talk:not([hidden])) #sub,&.krut #dvs.l{visibility:hidden}& #talk{padding-bottom:12px;background:rgba(12,20,21,.9)}& #talk button{min-height:44px;border-radius:var(--r2)}
/* меню, пауза, итоги */
@media(max-width:620px) and (min-height:481px){& #end{background:linear-gradient(0deg,rgba(12,20,21,.96) 44%,rgba(12,20,21,.84) 66%,rgba(12,20,21,.66) 88%,rgba(12,20,21,.36));text-shadow:0 1px 4px rgba(0,0,0,.75)}& #end button{text-shadow:none}}
& .panel button{border-radius:var(--r2)}& #menu h1{text-wrap:balance}& .panel .row small{max-width:none;font-size:12px}& details summary,&:not(.nastr) #dav{display:none}& #menu .cred{font-size:12px;opacity:1}
& .fs{border:0;margin:0;padding:0}& :is(#menu #wxbox,#pause) legend{float:left;width:66px;margin:12px 0 0;padding:0;font-size:14px;color:var(--dim)}& :is(#menu #wxbox,#pause) :is(.seg,.trk>div,.trk>p),& #dr2t{margin-left:70px}& #dr2t{margin-top:4px;font-size:13px;line-height:1.3}& #pause .trk .tip{display:none}& #pause .trk ul{clear:both}& :is(#menu #wxbox,#pause) :is(.seg,.trk) button{min-height:44px;font-size:14px;padding:5px 11px}& #bq{align-self:flex-start;font-size:14px}
@media(min-width:621px),(max-height:480px){& :is(#menu,#pause,#end){background:linear-gradient(90deg,rgba(12,20,21,.94) 84%,rgba(12,20,21,0))}}@media(max-width:620px) and (min-height:481px){& #dvd{left:calc(50% + 26px)}}
@media(max-height:480px){&.offr:not(.offin,.clash,.mir,.epic,.last) #msg{left:calc(50% + 46px)!important;width:min(300px,calc(100vw - 460px))!important}}
/* в лесу шутка и радио всегда под панелью приборов, даже когда счёт спрятан */
@media(max-height:480px),(max-width:620px){&.offr:has(#offr) :is(#note,#radio){top:calc(98px + var(--st))!important}}
& #touch :is(#tl,#tr):not(.zh){background:radial-gradient(circle,rgba(16,25,26,.5) 24%,rgba(16,25,26,.2) 72%)}&.notes #touch :is(#tl,#tr):not(.zh){background:rgba(16,25,26,.5)}
@media(max-height:480px){& #dash{left:calc(112px + var(--sl))!important}& #garage{width:min(460px,60vw);background:linear-gradient(90deg,rgba(12,20,21,.94) 88%,rgba(12,20,21,0));padding-right:44px}& #end .row small{display:none}& #end #res{gap:2px 16px}& :is(#menu,#pause,#end){width:min(430px,58vw)}}
/* ---- круг 38: слово на доме читается целиком, плашки и «Нитро» на эти секунды почти прозрачные */
& :is(#party,#dvd,#sq,#dvs){transition:opacity .25s}&.din :is(#party,#dvd,#sq,#dvs,#note,#radio,#krb){opacity:.1!important}&.din #touch :is(#tnit,#tgift):not(.zh,.burn){opacity:.16}
/* «Бензин кончился»: слева, Деда и цены на заправке видно */@media(max-height:480px) and (orientation:landscape){& #azs.w.u .t{left:calc(14px + var(--sl));top:calc(54px + var(--st));transform:none;text-align:left;padding:5px 14px 8px}& #azs.w.u .t b{font-size:30px}}
/* указатель «Шестёрки»: слева не ложится на шутку, справа не ложится на Кочку */@media(max-height:480px) and (orientation:landscape){& #dvs.l{top:calc(100% - 128px)}& #dvs.r{top:calc(148px + var(--st));right:calc(100px + var(--sr))}}
/* погоня ДПС и счёт подарков стоят на одном месте: пока гонятся, видна только погоня */&:has(#chase:not([hidden])) #party:not(.fest){visibility:hidden}
@media(prefers-reduced-motion:reduce){& #touch button,& #radio,& #tmore button{transition:none}}`;
{const s=document.createElement('style');s.textContent=css.replace(/&/g,':is(#_#_#_,body.touch)');document.head.append(s)}
const top_=$('top'),more=document.createElement('button'),box=document.createElement('div'),spd=document.createElement('span');
more.id='bmore';more.type='button';more.textContent='Ещё';more.setAttribute('aria-label','Ещё кнопки');more.setAttribute('aria-expanded','false');$('bpause').setAttribute('aria-label','Пауза');
box.id='tmore';for(const i of['bcam','brad','bsnd','blow','block','bres'])box.append($(i));$('bpause').before(box,more);
spd.id='spd';$('hpbox').prepend(spd);
// раскрыть и свернуть. Второй палец: щелчка браузер не даёт, поэтому по касанию
let open=0,left=0;const set=v=>{open=v?1:0;left=v?4:0;B.toggle('more',!!v);more.setAttribute('aria-expanded',!!v)};
more.onpointerdown=e=>{e.preventDefault();e.stopPropagation();if(state==='play'||open)set(!open)};more.onclick=e=>{if(!e.detail&&state==='play')set(!open)};
box.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(b)left=2.6});
// «На дорогу»: сворачиваем после дела, а не по нажатию, иначе кнопка гаснет под пальцем и щелчка нет
box.addEventListener('click',e=>{if(open&&e.target.closest('#bres'))left=.15});
// касание мимо сворачивает и больше ничего не делает; кнопки езды работают как всегда
addEventListener('pointerdown',e=>{if(!open||box.contains(e.target)||e.target===more)return;set(0);if(e.target===$('c')){e.stopPropagation();e.preventDefault()}},true);
for(const n of['blur','visibilitychange'])(n==='blur'?window:document).addEventListener(n,()=>set(0));
// нажатая кнопка ярче; считаем пальцы сами, :active при preventDefault молчит
const F=new Map();$('touch').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(b){F.set(e.pointerId,b);b.classList.add('zh')}},true);
const up=e=>{const b=F.get(e.pointerId);if(!b)return;F.delete(e.pointerId);if(![...F.values()].includes(b))b.classList.remove('zh')};for(const n of['pointerup','pointercancel'])addEventListener(n,up,true);addEventListener('blur',()=>{for(const b of F.values())b.classList.remove('zh');F.clear()});
// настройки в меню и на паузе
for(const p of['menu','pause']){const b=document.createElement('button');b.type='button';b.className='bset';b.textContent='Настройки';b.onclick=()=>{const v=B.toggle('nastr');for(const q of document.querySelectorAll('.bset'))q.textContent=v?'Скрыть настройки':'Настройки';if(v)b.scrollIntoView({block:'start'})};(p==='menu'?$('start'):$('restart')).parentNode.append(b)}
// ---- что сейчас нужно
const on={},cl=(k,v)=>{v=!!v;if(on[k]!==v){on[k]=v;B.toggle(k,v)}};let zas=0,ok_=0,lo=0,lk=0,ra=0,rt='',st='',n=0,hp=0,sg=-1;
const P={get open(){return open},set,_:on};
P.step=dt=>{dt=clamp(dt||0,0,.1);if(open&&(state==='play'?(left-=dt)<=0:state!=='pause'||!$('pause').hidden))set(0);if(state==='menu'||state==='end'){zas=lo=lk=ra=0;rt=$('rtext').textContent;cl('k-res',0);cl('k-low',0);cl('k-lock',0)}
 if(state!=='play'||(n+=dt)<.1)return;const q=n;n=0;const c=car,v=Math.abs(c.speed),free=!dead&&!INTRO.on&&!EPIC.auto&&!NOTES.on&&!TEACH.on&&!(window.CLASH&&CLASH.on)&&!(window.PIT&&PIT.on)&&!(window.AZS&&AZS.on)&&!(DEMO.on&&DEMO.st<1)&&!(window.POLET&&POLET.on);
 cl('k-nit',NITRO.on||NITRO.charge>=.03&&NITRO.ok()&&v>2);
 cl('k-dr',hold.d||!NOTES.on&&!dead&&v>(on['k-dr']?3:5));
 cl('k-gu',!NOTES.on&&!dead&&(!DEMO.on||HELP.n>0&&DEMO.st>0&&DEMO.st<3||hornT>0||EPIC.on&&EPIC.st===6||dogs.some(d=>d.g&&d.g.visible&&Math.abs(d.g.position.z-c.pos.z)<45)));
 // застрял: газ или задний ход нажаты, а машина стоит; легла на бок считаем сразу
 const lay=_up.set(0,1,0).applyQuaternion(c.q).y<.3;if(!free)zas=ok_=0;else if(v<.6&&(c.thr>.3||lay)){zas+=q;ok_=0}else if(v>2.5&&(ok_+=q)>1)zas=0;cl('k-res',free&&(zas>2.4||stuckT>2.2||window.TRIAL&&TRIAL.rh>0));
 // просят включить: кнопка сама выходит из-под «ещё»
 const m=$('msg'),t=m.classList.contains('on')?m.textContent:'';if(/пониженн/i.test(t)&&!c.low)lo=6;if(/блокировк/i.test(t)&&!c.lock)lk=6;lo=c.low&&lo>1.2?1.2:lo-q;lk=c.lock&&lk>1.2?1.2:lk-q;cl('k-low',free&&lo>0);cl('k-lock',free&&lk>0);
 // радио: показали и убрали
 const r=$('rtext').textContent;if(r!==rt){rt=r;ra=r?clamp(1.5+r.length/13,3.5,9):0}else if(!B.contains('nt')&&!B.contains('cmd'))ra-=q;cl('k-rad',ra>0);
 cl('k-hp',c.hp<=92);const k=Math.round(DRM.k>0?DRM.nd:v*3.6)/* в дрифт-режиме, как и большой спидометр, по колёсам */;if(k!==sg){sg=k;spd.textContent=k+' км/ч'}};
const ms=MSG.step;MSG.step=dt=>{ms(dt);P.step(ORB.r||dt)};
return P})();
