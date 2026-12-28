// Экран комбо и кнопка «Подарок». Число подряд, множитель, полоска до следующей ступени, титр «СУПЕР-РЕЙВ». window.COMBO
window.COMBO=(()=>{
const C={},NM=['Разогрев','Рейв','Большой рейв','Супер-рейв'];let el,n,x,b,nm,big,rim,gift,last='',bt=0,lg='',toast='',tt=0;
const css=`#combo{position:fixed;right:calc(24px + var(--sr));top:calc(86px + var(--st));width:176px;padding:10px 14px 12px;border-radius:12px;background:rgba(10,16,20,.74);pointer-events:none;z-index:2;--c:#8fd3ff}
#combo>div{display:flex;align-items:baseline;justify-content:space-between;font-family:"Sofia Sans Extra Condensed","Arial Narrow",sans-serif;font-weight:800;line-height:.9;font-variant-numeric:tabular-nums}#combo b{font-size:62px}#combo u{text-decoration:none;font-size:40px;color:var(--c)}
#combo i{display:block;height:7px;margin:8px 0 6px;border-radius:4px;background:rgba(255,255,255,.16);overflow:hidden}#combo i::after{content:"";display:block;height:100%;width:100%;background:var(--c);transform:scaleX(var(--k,0));transform-origin:0 0;transition:transform .12s}
#combo span{font-size:14px;font-weight:600;color:var(--c);display:block;line-height:1.2}#combo[data-t="1"]{--c:#7ff09a}#combo[data-t="2"]{--c:#ffc64d}#combo[data-t="3"]{--c:#ff6fd0}
#combo.up{animation:cup .34s}#combo.down{animation:cdn .4s;--c:#ff6a4d}@keyframes cup{35%{transform:scale(var(--up,1.16))}}@keyframes cdn{20%{transform:translateX(-9px)}50%{transform:translateX(8px)}80%{transform:translateX(-4px)}}
#supt{position:fixed;left:0;right:0;width:fit-content;margin:0 auto;top:19%;text-align:center;pointer-events:none;z-index:3;opacity:0;font:800 clamp(58px,11vw,150px)/.86 "Sofia Sans Extra Condensed","Arial Narrow",sans-serif;color:#fff;-webkit-text-stroke:.018em #ff3fae;text-shadow:0 0 .10em #ff3fae,0 .04em 0 #8d1167,0 0 .5em rgba(255,40,170,.7)}#supt.on{animation:sin 1.9s cubic-bezier(.2,1.3,.4,1) both}@keyframes sin{0%{opacity:0;transform:scale(1.9)}14%{opacity:1;transform:scale(1)}78%{opacity:1;transform:scale(1.03)}100%{opacity:0;transform:scale(.9) translateY(-.3em)}}
#srim{position:fixed;inset:0;pointer-events:none;opacity:0;z-index:1;box-shadow:inset 0 0 90px 10px rgba(255,50,175,.55)}
body.super #msg{visibility:hidden}
#tgift{right:calc(16px + var(--sr));bottom:calc(196px + var(--sb));width:92px!important;height:92px!important;background:rgba(150,24,40,.82)!important;line-height:1.1}#tgift svg{width:34px!important;height:34px!important;margin-bottom:2px!important}#tgift.go{background:#ffc23d!important;color:#241400;box-shadow:0 0 0 4px rgba(255,214,110,.5),0 0 26px rgba(255,176,40,.7)}#tgift.no{animation:cdn .3s}body.tgi #tgift{box-shadow:0 0 0 5px #ffcf66,0 0 30px #ffb52e;animation:tgo .4s infinite alternate}body.notes #tgift{visibility:hidden}
body.teach.touch #tgift{z-index:7}
@media(max-width:1000px){#combo{top:calc(120px + var(--st))}}
@media(min-width:661px) and (min-height:481px){body.touch #combo{top:calc(232px + var(--st))}}
@media(max-width:660px) and (min-height:481px){#combo{--up:1.03;left:16px;right:16px;top:calc(160px + var(--st));width:auto;display:grid;grid-template-columns:auto 1fr;gap:0 16px;align-items:center;padding:8px 14px}#combo>div{grid-row:1/3;gap:14px}#combo b{font-size:46px;min-width:1.2em}#combo u{font-size:32px}#combo i{margin:4px 0 2px;align-self:end}#combo span{align-self:start}body.notes #radio{visibility:hidden}#supt{top:max(31%,calc(228px + var(--st)))}body.notes #msg{top:calc(246px + var(--st))}}
@media(max-height:480px){body.super #radio,body.notes :is(#blow,#block){visibility:hidden}#combo{--up:1.05;right:calc(16px + var(--sr));top:calc(66px + var(--st));width:132px;padding:7px 11px 8px}#combo b{font-size:44px}#combo u{font-size:30px}#combo i{margin:5px 0 4px;height:6px}#combo span{font-size:13px}#supt{top:24%}#tgift{right:auto;left:calc(52px + var(--sl));bottom:calc(108px + var(--sb));width:84px!important;height:84px!important}}
#end{justify-content:safe center}@media(max-height:760px) and (min-height:481px){#end{gap:8px;padding-top:14px;padding-bottom:12px}#end #far{font-size:70px}#end #res{gap:0 20px}#end #res .big{font-size:26px}}
@media(prefers-reduced-motion:reduce){#combo.up,#combo.down,#tgift.no,body.tgi #tgift{animation:none}#supt.on{animation:sinc 1.9s both}@keyframes sinc{0%,100%{opacity:0}20%,80%{opacity:1}}}`;
{const s=document.createElement('style');s.textContent=css;document.head.append(s);el=document.createElement('div');el.id='combo';el.hidden=true;el.innerHTML='<div><b>0</b><u>×1</u></div><i></i><span></span>';[n,x]=el.firstChild.children;b=el.children[1];nm=el.children[2];
 big=document.createElement('div');big.id='supt';big.textContent='СУПЕР-РЕЙВ';rim=document.createElement('div');rim.id='srim';
 const at=document.getElementById('msg');at.before(rim,el,big);
 gift=document.createElement('button');gift.id='tgift';gift.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7C9 7 7 6 7 4.500S10 2.500 12 7c2-4.500 5-4 5-2.500S15 7 12 7"/></svg><span>Подарок</span>';document.getElementById('touch').append(gift);
 gift.onpointerdown=e=>{e.preventDefault();if(state==='play')DEMO.toss()};gift.hidden=true}
const kick=(e,c)=>{e.classList.remove('up','down','on','no');void e.offsetWidth;e.classList.add(c)};
C.show=v=>{el.hidden=!v;last='';if(!v){big.classList.remove('on');rim.style.opacity=0;document.body.classList.remove('super');bt=0}};
// число, ступень, сколько пройдено до следующей
C.set=(c,t,k)=>{const q=c+'|'+t;if(q===last)return;last=q;n.textContent=c;x.textContent='×'+(t+1);el.dataset.t=t;el.style.setProperty('--k',k.toFixed(3));nm.textContent=NM[t]};
C.up=()=>kick(el,'up');C.down=()=>kick(el,'down');
C.title=()=>{kick(big,'on');bt=1.9;document.body.classList.add('super')};
C.step=(dt,k,pu)=>{if(bt>0&&(bt-=dt)<=0)document.body.classList.remove('super');const o=k<.02?0:k*(calm?.28:.22+.5*pu);rim.style.opacity=o.toFixed(2)};
// кнопка подарка: золотая, когда есть кому, стрелка показывает сторону
C.gift=(on,side)=>{const q=on+'|'+side;if(q===lg)return;lg=q;gift.hidden=!on;gift.classList.toggle('go',!!side);gift.lastChild.textContent=side>0?'◀ Кидай':side<0?'Кидай ▶':'Подарок'};
C.no=()=>kick(gift,'no');
return C})();
