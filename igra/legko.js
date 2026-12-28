// Облегчённая память для телефона и планшета. На компьютере не делает ничего.
// Айфон закрывал страницу: 460 МБ холстов с картинками, 640 МБ видеопамяти. Большие холсты уменьшаем сразу после рисования, а после загрузки в видеокарту отдаём: игра к ним не возвращается
const LEGKO=!/[?&]legko=0\b/.test(location.search)&&(matchMedia('(pointer:coarse)').matches||/[?&]legko=1\b/.test(location.search));
// прошлый раз страница умерла сама (Safari закрыл её, а не игрок) — на этот раз берём ещё вдвое легче. Ушёл в другое приложение или закрыл вкладку — не считается
let LGN=0;if(LEGKO)try{LGN=Math.min(2,+localStorage.niva_pal||0);const w=n=>{try{localStorage.niva_pal=n}catch(e){}};w(LGN+1);addEventListener('pagehide',()=>w(LGN));document.addEventListener('visibilitychange',()=>w(document.hidden?LGN:LGN+1))}catch(e){}
if(LEGKO&&window.THREE){const L=window.LGK={free:0,cut:0,bad:[],n:LGN},MAX=LGN?512:1024,Q=[],O=THREE.CanvasTexture;
  const cut=c=>{const w=c.width,h=c.height,m=Math.max(w,h);if(m<=MAX||c.__f)return;const k=MAX/m,W=Math.round(w*k),H=Math.round(h*k),t=document.createElement('canvas');t.width=W;t.height=H;const g=t.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(c,0,0,W,H);
    const x=c.getContext('2d');c.width=W;c.height=H;x.drawImage(t,0,0);x.scale(k,k);/* дорисуют позже в прежних координатах — ляжет куда надо */t.width=t.height=1;L.cut++};
  // рисуют и сразу делают текстуру; пока делают следующую, прошлые уже готовы. Ждём ещё две: атлас вывесок дополняют по ходу
  THREE.CanvasTexture=function(c,...a){const t=new O(c,...a);c.__n=(c.__n||0)+1;Q.push(c);while(Q.length>2)cut(Q.shift());return t};THREE.CanvasTexture.prototype=O.prototype;
  L.tail=()=>{while(Q.length)cut(Q.shift())};
  {const f=THREE.Texture.prototype.copy;THREE.Texture.prototype.copy=function(s){if(s.image&&s.image.getContext){if(s.image.__f)L.bad.push('копия');s.image.__keep=1}return f.call(this,s)}}
  // холст, который перерисовывают (наклейки гаража, цены на щите), оставляем: он успевает измениться или помечен keep
  const F=c=>{if(c.__keep||c.__f||!c.width)return;L.free+=c.width*c.height*4;c.__f=[c.width,c.height];c.width=c.height=1};
  for(const G of[window.WebGL2RenderingContext,window.WebGLRenderingContext])if(G){const f=G.prototype.texImage2D;G.prototype.texImage2D=function(...a){const r=f.apply(this,a),c=a.length===6&&a[5];if(c&&c.getContext&&c.width*c.height>=65536){if(c.__f)L.bad.push('пустой холст');c.__u=(c.__u||0)+1;if(c.__u>=(c.__n||1)&&!c.__t)c.__t=setTimeout(()=>F(c),4000)}return r}}}
