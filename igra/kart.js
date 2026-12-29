// Картинки игры: что нужно в меню, едет сразу, рядом со скриптами и вторым соединением; остальное догружается по дороге, с запасом до места. window.KART
// Почему второе соединение: GitHub отдаёт всё одной струёй со своим потолком скорости. Запрос без кук (credentials:'omit') браузер шлёт отдельным соединением, и потолков становится два.
// Поздняя картинка: до неё вещь носит миниатюру из scan/mini.webp (64 точки), потом настоящая кладётся в видеокарту полосами, по одной за кадр, и подменяется целиком. Раскрывает её браузер в стороне от игры.
// Телефон (LEGKO) берёт прежние файлы из scan/m. Архив с диска (file://, pak.js) ждёт все картинки до меню, как раньше: сети там нет, а чтение с диска дёргало бы езду.
// TAB и MINI пишет w14/bystro57/instr/kart_press.py: имя, вид файла (w webp, j jpg) большой и телефонной, вес обеих в КБ
window.KART=(()=>{
const TAB=`bark_d wj 183 222,bark_n wj 323 152,birch ww 348 348,birchbark wj 40 73,boy_a_d wj 153 280,boy_a_n jj 185 68,boy_a_o jj 46 46,boy_b_d jj 423 233,boy_b_n jj 168 34,boy_b_o wj 9 10,ded_d ww 413 246,ded_n ww 697 318,ded_o ww 107 107,dom_panno ww 811 203,dom_zhil ww 283 142,fern ww 86 86,fir ww 833 442,fir_n wj 203 135,geroi_d ww 105 105,geroi_n ww 186 186,geroi_o ww 24 24,god_d ww 252 191,god_m ww 84 51,god_n ww 599 308,god_t ww 13 11,grass ww 82 82,izba_a_d wj 520 296,izba_a_e wj 297 68,izba_a_n wj 74 36,izba_a_o wj 165 117,izba_a_se wj 63 107,izba_a_sn jj 104 42,izba_a_so wj 145 63,izba_b_d wj 433 286,izba_b_e wj 380 85,izba_b_n wj 60 32,izba_b_o wj 153 109,izba_b_se wj 61 108,izba_b_sn jj 105 40,izba_b_so wj 136 57,izba_c_d wj 545 301,izba_c_e wj 323 74,izba_c_n wj 86 38,izba_c_o wj 157 113,izba_c_se wj 67 115,izba_c_sn jj 120 47,izba_c_so wj 159 62,koleso_d wj 252 86,koleso_n jj 276 60,koleso_o jj 54 14,krylo_a_d wj 148 272,krylo_a_n jj 142 47,krylo_a_o jj 58 58,krylo_b_d jj 222 222,krylo_b_n jj 151 45,krylo_b_o jj 36 36,leaf_d jj 1649 616,leaf_n jj 3167 287,lyudi_d wj 891 537,lyudi_n jj 467 125,masterskaya_d wj 607 375,masterskaya_e wj 125 87,rock_d wj 148 186,rock_n wj 179 85,shest_d wj 63 51,shest_n jj 167 45,shest_o wj 43 34,sky wj 27 66,sneg_d ww 144 144,sneg_n ww 198 50,sneg_o ww 94 34,vani_acc_d wj 98 190,vani_acc_n jj 641 81,vani_acc_o jj 292 119,vani_body_d wj 133 129,vani_body_m wj 219 73,vani_body_n jj 425 139,vani_body_o jj 174 73,vani_chas_d wj 102 143,vani_chas_n jj 235 88,vani_chas_o jj 195 122,vani_glass_d ww 41 41,vani_glass_n jj 5 5,vani_int_d wj 125 178,vani_int_n jj 241 86,vani_int_o jj 74 74,vani_shell_d wj 54 92,vani_shell_n jj 129 50,vani_shell_o jj 47 47,mini ww 41 41`;
const MINI=`boy_a_d boy_a_o boy_b_d boy_b_o ded_d ded_o dom_panno dom_zhil god_d god_m izba_a_d izba_a_e izba_a_o izba_a_se izba_a_so izba_b_d izba_b_e izba_b_o izba_b_se izba_b_so izba_c_d izba_c_e izba_c_o izba_c_se izba_c_so koleso_d koleso_o krylo_a_d krylo_a_o krylo_b_d krylo_b_o leaf_d lyudi_d masterskaya_d masterskaya_e shest_d shest_o sneg_d sneg_o`;
const NET=/^https?:/.test(location.href),D=new Map(TAB.split(',').map(s=>{const[n,x,a,b]=s.split(' ');return[n,{x,a:+a,b:+b}]})),now=()=>performance.now(),L={n:0,mb:0,max:0,ms:0,bad:[]};
const NACH=/^(bark|birch|birchbark|rock|fir|sky|grass|fern|vani|geroi)(_|$)/,LETO=!document.documentElement.classList.contains('dm'),nach=n=>NACH.test(n)||LETO&&/^leaf_/.test(n);// видно в меню и на первых метрах. Полное меню (?menu=vse) ждёт и прелую листву, см. loadScans
const lg=()=>typeof LEGKO!=='undefined'?LEGKO:!/[?&]legko=0\b/.test(location.search)&&(matchMedia('(pointer:coarse)').matches||/[?&]legko=1\b/.test(location.search));
const url=(n,x)=>{const m=lg(),d=D.get(n);return`scan/${m?'m/':''}${n}.${d?d.x[m?1:0]==='w'?'webp':'jpg':x||'jpg'}`},ves=n=>{const d=D.get(n);return d?(lg()?d.b:d.a)*1e3:1e5};
// S: сколько байтов начальных картинок приехало и сколько всего; по ним считает заставка
const S={by:0,vs:0},B=new Map(),VP=new Set(),TIH=2e4;let dv=0;/* файлы в пути и когда пришёл последний байт любого из них */const jd=ms=>new Promise(r=>setTimeout(r,ms));
function blob(n,x){let p=B.get(n);if(p)return p;const st=nach(n)&&NET,w=ves(n);if(st)S.vs+=w;
  p=(async()=>{for(let k=0;;k++){let g=0;const put=v=>{if(st)S.by+=v-g;g=v},f={t:0,ac:NET&&window.AbortController?new AbortController():null};try{if(k)await jd(700*k);f.t=now();if(f.ac)VP.add(f);const r=await fetch(url(n,x),NET?{credentials:'omit',...f.ac&&{signal:f.ac.signal}}:undefined);if(!r.ok)throw Error(r.status);let b;
    dv=now();if(NET&&r.body&&r.body.getReader){const q=r.body.getReader(),c=[];let s=0;for(;;){const{done,value}=await q.read();if(done)break;dv=now();c.push(value);s+=value.length;put(Math.min(s,w))}b=new Blob(c,{type:r.headers.get('content-type')||''})}else{VP.delete(f);/* байтов тут не видно, срок не ставим */b=await r.blob()}
    if(!b.size)throw Error('пусто');put(w);return b}catch(e){put(0);if(k>=3||f.no&&!st/* замолчала поздняя: место в очереди другим, к этой вернёмся */){B.delete(n);if(st)S.vs-=w;throw Error('Не загрузился '+url(n,x))}}finally{VP.delete(f)}}})();p.catch(()=>{});B.set(n,p);return p}
// сервер принял запрос и замолчал: ни один файл не получил ни байта за TIH мс. Рвём и просим заново, иначе три таких держали бы всю очередь до конца поездки. Один молчит, а другие едут — ждём: на медленной сети файл просто стоит в очереди. Пока едут скрипты, тоже ждём: они могли занять всю дорогу
const molch=()=>{const t=now();if(document.readyState!=='complete')dv=t;for(const f of VP)if(t-Math.max(f.t,dv)>TIH){f.no=1;L.tih=(L.tih||0)+1;f.ac.abort()}};
// обычная картинка, как прежде: ждёт, пока браузер её прочтёт
const img=b=>new Promise((ok,no)=>{const im=new Image(),u=URL.createObjectURL(b);im.onload=()=>{URL.revokeObjectURL(u);ok(im)};im.onerror=()=>{URL.revokeObjectURL(u);no(Error('картинка не читается'))};im.src=u});
const im=(n,x)=>blob(n,x).then(img).catch(e=>{B.delete(n);throw/^Не загрузился/.test(e.message)?e:Error('Не загрузился '+url(n,x))});
// --- миниатюры
const MN=MINI.split(' '),HO=[];let atl=null;const mini=async()=>{/* сборка мира её не ждёт: приедет — дорисуем */for(let i=1;i<4&&!atl;i++)try{atl=await im('mini','webp')}catch(e){await jd(5e3*i)}for(const q of HO)ris(q)};
function ris(q){const i=MN.indexOf(q.n);if(!atl||i<0||q.st>1)return;q.c.getContext('2d').drawImage(atl,i%8*64,(i>>3)*64,64,64,0,0,64,64);q.t.needsUpdate=true}
// --- поздние. mesto: [откуда, докуда] по дороге она видна; без места нужна в последнюю очередь
const M={ded:[0,9e3],sneg:[0,9e3],lyudi:[200,9e3],izba_a:[500,1400],izba_b:[500,1400],izba_c:[500,9e3],masterskaya:[700,4100],koleso:[700,4100],god:[1200,9e3],dom:[1700,2700],shest:[2500,4200],krylo:[3900,9e3],boy:[3900,9e3]},VES={d:0,e:20,zhil:0,panno:30,o:60,n:80,se:90,so:110,sn:120};
const pozd=(t,n,o={})=>{const c=document.createElement('canvas'),x=c.getContext('2d');c.width=c.height=64;x.fillStyle=o.c||(/_s?n$/.test(n)?'#8080ff':/_s?o$/.test(n)?'#ffa000':/_s?e$/.test(n)?'#120a04':'#6b6258');x.fillRect(0,0,64,64);t.image=c;t.needsUpdate=true;
  const q={t,n,c,o,st:0,m:M[n]||M[n.replace(/_[a-z]+$/,'')]||M[n.split('_')[0]]||[5e3,9e3],w:VES[n.split('_').pop()]||0};HO.push(q);ris(q);if(ok_)vzat();return t};
let ok_=0,ed=0,vse_=null;const Z=()=>{try{return state==='play'||state==='dead'?car.pos.z:0}catch(e){return 0}};
const srok=q=>{const z=Z(),d=z<q.m[0]?q.m[0]-z:z>q.m[1]?2e4+z-q.m[1]:0;return d+q.w};
// по три файла в пути; ближние вперёд, очередь пересчитывается каждый раз
function vzat(){while(ed<3){let b=null,s=1e9;for(const q of HO)if(!q.st&&(!q.o.kogda||q.go||(q.go=q.o.kogda()))&&(!q.jd||now()>q.jd)){const k=srok(q);if(k<s){s=k;b=q}}if(!b)break;b.st=1;ed++;
  blob(b.n).then(img).then(i=>{b.im=i;b.st=2;L.n++;L.mb+=Math.round(ves(b.n)/1e3)},e=>{/* сеть пропала: попробуем ещё, пока вещь ходит в миниатюре */B.delete(b.n);b.st=0;b.jd=now()+5e3*(b.k=(b.k||0)+1);if(L.bad.length<9)L.bad.push(b.n)}).then(()=>{ed--;if(b.st===2)gotov(b);vzat()})}}
function gotov(q){const zh=()=>{q.t.image=q.im;q.t.needsUpdate=true;q.t.up_=1;q.st=4};if(q.o.later&&lg()&&window.PLAV&&PLAV.later)return PLAV.later(q.t,zh)/* телефону крылья и бой нужны только к концу дороги, см. plavno.js */;q.zh=zh;OC.push(q);tik()}
// --- в видеокарту полосами. Одна полоса 2048×256 это 2 МБ за кадр; сетку уменьшенных копий делаем отдельным кадром
const OC=[];let raf=0,cur=null,sl=0,tih=0,R0=null;const tik=()=>{if(!raf)raf=requestAnimationFrame(kadr)};
// раскрывает браузер в стороне; ориентация и прозрачность как у three.js
const raskr=q=>{q.bz=1;blob(q.n).then(b=>createImageBitmap(b,{imageOrientation:q.t.flipY?'flipY':'none',premultiplyAlpha:'none',colorSpaceConversion:'none'})).then(b=>{q.b=b;tik()},()=>{OC.splice(OC.indexOf(q),1);B.delete(q.n);q.zh();tik()})};
// кладём раскрытое: не больше mb мегабайт и ms миллисекунд. Раскрываем на компьютере до четырёх вперёд
function klad(R,mb,ms){if(!sl){sl=1;R.domElement.addEventListener('webglcontextrestored',()=>{for(const q of OC)q.g=null})/* видеокарта забыла всё: начинаем полосы сначала */}const t0=now(),n=lg()?1:4;
  try{for(let i=0;i<n&&i<OC.length;i++)if(!OC[i].bz)raskr(OC[i]);while(mb>0&&now()-t0<ms){cur=OC.find(q=>q.b);if(!cur)break;mb-=polosa(R,cur)}}catch(e){const i=OC.indexOf(cur);if(i>=0)OC.splice(i,1);console.warn('KART',e);if(cur)cur.zh()}
  const d=now()-t0;L.ms+=d;L.max=Math.max(L.max,+d.toFixed(1))}
function kadr(){raf=0;if(!OC.length)return;const R=R0||window.GAME&&GAME.R;if(!R||now()<tih||R.getContext().isContextLost()){setTimeout(tik,300);return}klad(R,menu()?8:2,1e9);if(OC.some(q=>q.b)||OC.length&&!OC[0].bz)tik()}
// заставка (zastavka.js) зовёт в передышках сборки мира: что уже приехало, лежит в видеокарте до отъезда, и в первые секунды езды досылать нечего. tolk отвечает, сколько ещё ждёт
const tolk=(R,ms)=>{R0=R;if(OC.length&&now()>=tih&&!R.getContext().isContextLost())klad(R,1e9,ms);return OC.length},tiho=ms=>{tih=ms?now()+ms:0;if(!ms)tik()};// tiho: идёт замер видеокарты, не мешаем
const menu=()=>{try{return state!=='play'}catch(e){return true}};
function polosa(R,q){const g=R.getContext(),T=g.TEXTURE_2D,b=q.b,w=b.width,h=b.height,t=q.t;if(!g.texStorage2D)throw Error('нет WebGL2');
  if(!q.g){q.g=g.createTexture();q.y=0;R.state.bindTexture(T,q.g);g.texStorage2D(T,Math.floor(Math.log2(Math.max(w,h)))+1,g.RGBA8,w,h);const W={[THREE.RepeatWrapping]:g.REPEAT,[THREE.ClampToEdgeWrapping]:g.CLAMP_TO_EDGE,[THREE.MirroredRepeatWrapping]:g.MIRRORED_REPEAT};
    g.texParameteri(T,g.TEXTURE_WRAP_S,W[t.wrapS]);g.texParameteri(T,g.TEXTURE_WRAP_T,W[t.wrapT]);g.texParameteri(T,g.TEXTURE_MAG_FILTER,g.LINEAR);g.texParameteri(T,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);const X=g.getExtension('EXT_texture_filter_anisotropic');if(X&&t.anisotropy>1)g.texParameterf(T,X.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(t.anisotropy,R.capabilities.getMaxAnisotropy()))}
  else R.state.bindTexture(T,q.g);
  if(q.y<h){const n=Math.min(h-q.y,Math.max(64,Math.floor(524288/w)));g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);g.pixelStorei(g.UNPACK_ALIGNMENT,4);g.pixelStorei(g.UNPACK_SKIP_ROWS,q.y);g.texSubImage2D(T,0,0,q.y,w,n,g.RGBA,g.UNSIGNED_BYTE,b);g.pixelStorei(g.UNPACK_SKIP_ROWS,0);q.y+=n;return w*n*4/1048576}
  // всё приехало: уменьшенные копии и подмена. Прежняя миниатюра больше не нужна
  g.generateMipmap(T);if(!L.pr){L.pr=1;const e=g.getError();if(e){g.deleteTexture(q.g);throw Error('gl '+e)}}
  const p=R.properties.get(t);if(p.__webglInit!==undefined&&p.__webglTexture)g.deleteTexture(p.__webglTexture);p.__webglInit=true;p.__webglTexture=q.g;t.image=q.im;t.version++;p.__version=t.version;t.up_=2;b.close&&b.close();q.b=null;B.delete(q.n);q.st=4;OC.splice(OC.indexOf(q),1);if(q.o.ok)q.o.ok();return 4}
// снег лежит на всей дороге, и прелой листвы под ним не видно вовсе: эти 5 МБ нужны только в другую погоду
const kogda=()=>{try{return(state==='menu'||state==='play')&&U.snow.value<.995}catch(e){return false}};setInterval(()=>{molch();if(ok_)vzat()},700);
const dalshe=()=>{ok_=1;vzat();return NET?0:vse_||(vse_=(async()=>{for(;;){const q=HO.filter(q=>q.st<2&&!q.o.kogda&&(q.k||0)<2);if(!q.length)return;await jd(60)}})())};
// начальные просим немедленно, не дожидаясь ни three.js, ни остальных скриптов
if(NET){for(const n of D.keys())if(nach(n)||n==='mini')blob(n)}
return{im,blob,pozd,mini,dalshe,kogda,tolk,tiho,S,log:L,HO,url,nach}})();
