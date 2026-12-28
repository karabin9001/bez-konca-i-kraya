// Свои треки игрока: файлы с компьютера (IndexedDB, никуда не уходят) и папка music/ рядом с игрой. Играет их радио.
(()=>{if(!window.RADIO||!RADIO.own)return;
const EXT=/\.(mp3|m4a|aac|ogg|oga|opus|wav|webm|flac)$/i,PARTY=/финал|party/i,NEWY=/новогод/i,TAG=/\s*\([^()]*(финал|party|новогод)[^()]*\)/i,nameOf=f=>f.replace(EXT,'').normalize('NFC').trim()||'Без названия';
// темп, который счёт не берёт (бас восьмыми): выверен вручную
const KNOWN={'Дорога на Владивосток':{bpm:140,ph:.286,gain:.9,drop:13.57},'Бубенчик по капоту':{bpm:124,ph:.311},'На цыпочках шин':{bpm:90,ph:.055},'Печка на троечку':{bpm:145,ph:.011},'Боком-боком':{bpm:130,ph:.054}};
let mine=[],dirs=[],note='',busy=0,dbp=null,mem=0;const boxes=[];

// --- склад: запись {id,name,blob,meta}; нет IndexedDB (частное окно): держим до закрытия страницы
const db=()=>dbp=dbp||new Promise((ok,no)=>{const q=indexedDB.open('niva-tracks',1);q.onupgradeneeded=()=>q.result.createObjectStore('files',{keyPath:'id',autoIncrement:true});q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error);q.onblocked=()=>no(Error('занято'))});
const tx=async(mode,f)=>{const d=await db();return new Promise((ok,no)=>{const t=d.transaction('files',mode),r=f(t.objectStore('files'));t.oncomplete=()=>ok(r&&r.result);t.onerror=t.onabort=()=>no(t.error||r&&r.error||Error('хранилище'))})};

// --- темп: огибающая ударов, автокорреляция, потом точная частота и фаза по всей длине
function tempo(x,sr){const H=Math.round(sr/100),fr=sr/H,N=Math.floor(x.length/H);let s2=0;for(let i=0;i<x.length;i+=3)s2+=x[i]*x[i];const rms=Math.sqrt(s2*3/Math.max(1,x.length)),none={bpm:140,ph:0,conf:0,rms};if(N<fr*8||rms<1e-4)return none;
  const lo=new Float32Array(N),hi=new Float32Array(N),k=1-Math.exp(-6.2832*150/sr);let a=0,b=0;for(let i=0;i<N;i++){let L=0,U=0;for(let j=i*H;j<i*H+H;j++){a+=k*(x[j]-a);b+=k*(a-b);L+=b*b;const h=x[j]-a;U+=h*h}lo[i]=Math.log(1+300*L/H/(rms*rms));hi[i]=Math.log(1+30*U/H/(rms*rms))}
  const on=new Float32Array(N);let m=0;for(const[e,w]of[[lo,1],[hi,.5]]){let q=0;for(let i=2;i<N;i++)q+=Math.max(0,e[i]-e[i-2]);q=q/N||1;for(let i=2;i<N;i++)on[i-1]+=w*Math.max(0,e[i]-e[i-2])/q}
  for(let i=0;i<N;i++)m+=on[i]/N;for(let i=0;i<N;i++)on[i]=Math.max(0,on[i]-m*.6);
  const A=l=>{const i=Math.floor(l),f=l-i;let s=0,n=N-i-1;if(n<1)return 0;for(let j=0;j<n;j++)s+=on[j]*(on[j+i]*(1-f)+on[j+i+1]*f);return s/n};let e0=0;for(let i=0;i<N;i++)e0+=on[i]*on[i]/N;if(!e0)return none;
  let best=0,bp=0;for(let q=70;q<=190;q++){const l=60*fr/q,s=(A(l)+.6*A(2*l)+.4*A(4*l))*Math.exp(-.5*(Math.log2(q/140)/.55)**2);if(s>best)best=s,bp=q}
  const F=q=>{const w=6.283185307*q/60/fr,c=Math.cos(w),s=Math.sin(w);let u=1,v=0,re=0,im=0;for(let i=0;i<N;i++){re+=on[i]*u;im-=on[i]*v;const t=u*c-v*s;v=u*s+v*c;u=t}return[Math.hypot(re,im),Math.atan2(im,re)]};
  let sum=0;for(let i=0;i<N;i++)sum+=on[i];let top=[0,0],tq=bp;const st=Math.max(.01,6/(N/fr));for(let q=bp*.975;q<=bp*1.025;q+=st){const r=F(q);if(r[0]>top[0])top=r,tq=q}for(let q=tq-st,c=tq;q<=c+st;q+=st/8){const r=F(q);if(r[0]>top[0])top=r,tq=q}
  const conf=top[0]/sum,B=60/tq,ph=((-top[1]/6.283185307*B)%B+B)%B;return conf<.18?{...none,conf}:{bpm:tq,ph,conf,rms}}
// счёт темпа в отдельном потоке, чтобы на ходу не дёргался кадр; без Worker считаем здесь
const calc=(d,sr)=>new Promise(ok=>{let w,u;const end=r=>{if(w)w.terminate();URL.revokeObjectURL(u);ok(r||tempo(d,sr))};try{u=URL.createObjectURL(new Blob([tempo+';onmessage=e=>postMessage(tempo(...e.data))'],{type:'text/javascript'}));w=new Worker(u);w.onmessage=e=>end(e.data);w.onerror=e=>{e.preventDefault();end()};w.postMessage([d,sr])}catch(e){end()}});
// разбор файла: целиком, но в 11 кГц моно, и память сразу отдаём; очень большие не трогаем
async function measure(buf){if(buf.byteLength>9e7)return{bpm:140,ph:0,gain:.5};let b;try{b=await new OfflineAudioContext(1,1,11025).decodeAudioData(buf)}catch(e){if(e.name!=='NotSupportedError')throw e;b=await new OfflineAudioContext(1,1,22050).decodeAudioData(buf)}
  let d=b.getChannelData(0);if(b.numberOfChannels>1){const e=b.getChannelData(1);d=d.map((v,i)=>(v+e[i])/2)}const t=await calc(d,b.sampleRate);return{bpm:t.bpm,ph:t.ph,conf:t.conf,dur:b.duration,gain:Math.min(2.5,Math.max(.12,.17/Math.max(t.rms,.01)))}}

// --- трек для радио; prep считает темп и громкость один раз
function track(o){const nm=o.name.replace(TAG,'')||o.name,t={...o,...(o.key===undefined?KNOWN[o.kl||nm]:0),name:nm,party:PARTY.test(o.name),ny:NEWY.test(o.name),busy:0,async prep(){if(t.busy||t.bpm)return;t.busy=1;try{if(t.size>9e7)throw 0;Object.assign(t,await measure(await t.read()));if(t.keep)t.keep(t)}catch(e){t.bpm=140;t.ph=0}}};return t}
const fromRec=r=>track({id:'db:'+r.id,key:r.id,name:r.name,size:r.blob.size,url:URL.createObjectURL(r.blob),read:()=>r.blob.arrayBuffer(),...(r.meta||{}),keep:mem?null:t=>mine.includes(t)&&tx('readwrite',s=>s.put({...r,meta:{bpm:t.bpm,ph:t.ph,conf:t.conf,gain:t.gain,dur:t.dur}})).catch(()=>0)});
const tell=play=>{const L=[...(window.DEMKA&&DEMKA.on?[]:mine)/* свои треки испытателя в демку не идут */,...dirs];RADIO.own(L,play);paint();const f=[L.find(t=>!t.party),L.find(t=>t.party)];(async()=>{for(const t of f)if(t)await t.prep()})()};
const probe=url=>new Promise((ok,no)=>{const a=new Audio(),z=setTimeout(()=>no(Error('долго')),8000);a.preload='metadata';a.onloadedmetadata=()=>{clearTimeout(z);const d=a.duration;a.removeAttribute('src');a.load();ok(d)};a.onerror=()=>{clearTimeout(z);no(Error('формат'))};a.src=url});

async function add(files){files=[...files];if(!files.length)return[];busy=1;note='';paint();const ids=[],bad=[],full=[];
  for(const f of files){const name=nameOf(f.name),u=URL.createObjectURL(f);try{if(!EXT.test(f.name)&&!/^audio\//.test(f.type))throw 0;await probe(u)}catch(e){bad.push(name);continue}finally{URL.revokeObjectURL(u)}
    const r={name,blob:f,added:Date.now()};try{if(mem)throw 0;r.id=await tx('readwrite',s=>s.add(r))}catch(e){if(e&&/Quota/.test(e.name)){full.push(name);continue}r.id='m'+(++mem)}
    const t=fromRec(r);mine.push(t);ids.push(t.id)}
  busy=0;note=[bad.length&&'Не читается: '+bad.join(', '),full.length&&'Не хватило места: '+full.join(', '),mem&&ids.length&&'Браузер не даёт сохранить, треки проживут до закрытия страницы'].filter(Boolean).join('. ');
  tell(mine.filter(t=>ids.includes(t.id)&&!t.party).map(t=>t.id)[0]);return ids}
async function remove(id){const i=mine.findIndex(t=>t.id===id);if(i<0)return;const[t]=mine.splice(i,1);note='';tell();setTimeout(()=>URL.revokeObjectURL(t.url),500);if(typeof t.key==='number')await tx('readwrite',s=>s.delete(t.key)).catch(()=>0)}

// --- кнопка и список: в меню и на паузе
const css=document.createElement('style');css.textContent='.trk{display:grid;gap:6px;border:0;margin:0;padding:0}.trk legend{padding:0;font-weight:600;font-size:15px;margin-bottom:5px}.trk button{font-size:15px;padding:6px 12px;background:#2b3a3b;justify-self:start}.trk ul{list-style:none;margin:0;padding:2px 4px 2px 12px;background:rgba(16,25,26,.78);border-radius:8px;max-height:132px;overflow:auto;scrollbar-width:thin;scrollbar-color:#5b6b6a transparent;touch-action:pan-y}.trk li{display:flex;align-items:center;gap:8px;font-size:15px;line-height:1.3}.trk li span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.trk li small{color:var(--dim);font-size:13px;flex:none}.trk li button{background:none;color:var(--ink);font-size:14px;padding:4px 6px;min-height:34px;flex:none}.trk li button:hover{color:var(--hot)}.trk div{display:flex;align-items:center;gap:12px}.trk div button{flex:none}.trk p{margin:0;font-size:13px;line-height:1.35;color:var(--dim)}@media(max-height:830px){#menu .trk{display:block}#menu .trk legend{float:left;margin:8px 12px 0 0}#menu .trk ul{clear:both;max-height:70px;margin-bottom:6px}#menu .trk ul+div{clear:both}#menu .trk .tip{display:none}}';document.head.append(css);
const inp=document.createElement('input');inp.type='file';inp.multiple=true;inp.accept='.mp3,.m4a,.aac,.ogg,.oga,.opus,.wav,.webm,.flac,audio/*';inp.hidden=true;inp.onchange=()=>{const f=[...inp.files];inp.value='';add(f)};document.body.append(inp);
function paint(){for(const b of boxes){const E=(t,x)=>{const e=document.createElement(t);if(x)e.textContent=x;return e},ul=E('ul'),go=E('button',busy?'Загружаю…':'Добавить свои треки'),p=E('p',note||(mine.length+dirs.length?'':'Файлы остаются на этом компьютере. «Финал» в имени ставит трек на площадку.'));
    go.type='button';go.disabled=!!busy;go.onclick=()=>inp.click();for(const t of b.closest('#menu')?mine:[...mine,...dirs]){const li=E('li'),n=E('span',t.name);n.title=t.name;li.append(n);if(t.party)li.append(E('small','на площадку'));if(t.key!==undefined){const x=E('button','Убрать');x.type='button';x.setAttribute('aria-label','Убрать трек '+t.name);x.onclick=()=>remove(t.id);li.append(x)}else li.append(E('small','из папки'));ul.append(li)}
    const w=E('div');w.append(go,...(p.textContent?[p]:[]));p.className=note?'':'tip';go.title='Файлы остаются на этом компьютере. «Финал» в имени ставит трек на площадку.';b.replaceChildren(E('legend','Музыка'),...(ul.children.length?[ul]:[]),w)}}
for(const e of document.querySelectorAll('.trk'))boxes.push(e);

async function load(){try{mine=((await tx('readonly',s=>s.getAll()))||[]).filter(r=>r.blob).map(fromRec)}catch(e){mem=1;mine=[]}tell();
  try{const D_=(await RADIO.dir('music')).sort((a,b)=>a.name.localeCompare(b.name,'ru',{numeric:true})).map(f=>track({id:'dir:'+f.file,game:true,kl:f.kl,name:f.name,url:f.url,read:async()=>(await fetch(f.url)).arrayBuffer()})).sort((a,b)=>(b.drop?1:0)-(a.drop?1:0));/* песня демки первой: под неё сведено начало */for(const t of D_)if(t.drop)try{const r=await fetch(t.url);if(!r.ok)throw 0;t.url=URL.createObjectURL(await r.blob())}catch(e){t.drop=0}/* с места удара: простой сервер перемотку не умеет */dirs=D_}catch(e){dirs=[]}if(dirs.length)tell();return[...mine,...dirs]}
window.TRACKS={sync:()=>tell(),add,remove,tempo,measure,ready:null,get list(){return[...(window.DEMKA&&DEMKA.on?[]:mine),...dirs]}};TRACKS.ready=load();
})();
