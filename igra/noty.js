// Пьесы для дорожек с нотами. Мелодию играет водитель: пойманный шар звучит, пропущенный оставляет дыру.
// Разделы у всех одни: C отсчёт, I вступление на колокольчиках, T тема, B подъём, K обрыв, D удар, F концовка, хвост звенит уже без нот.
// Мелодии стоят на долях и восьмых: рваных точек и шестнадцатых нет, шар всегда приходит вместе с басом.
window.NOTY=(()=>{
const {bars,chord,midi}=RADIO._,TOP=5600,TAIL=2,
 M3='bb5:1 a5:.5 bb5:.5 g5:1',H3='d6:1 c6:.5 d6:.5 bb5:1',C3='c6:1 bb5:.5 c6:.5 a5:1',A3='a5:1 g5:.5 a5:.5 f#5:1',
 DR='r:1 g5:.5 e5:.5 g5:1 f#5:1 | d#5:1 e5:1 d5:.5 d5:.5 d5:1 | c#5:.5 c#5:.5 c#5:1 c5:.5 c5:.5 c5:1 | b4:.5 e5:.5 c5:.5 e5:.5 b4:1 r:1',
 DO='r:1 g5:.5 e5:.5 g5:1 f#5:1 | d#5:1 e5:1 g5:.5 g5:.5 g5:1 | f#5:.5 f#5:.5 f#5:1 d#5:.5 d#5:.5 d#5:1 | f#5:.5 a5:.5 f#5:.5 d#5:.5 e5:1 r:1';
// ch: аккорд на такт, «F,C7» по половинам, «Gm/f» с другим басом. m: мелодия водителя, x: голос колокольчиков в сопровождении. N: долей в такте, st: чем качает, tn: тоника отсчёта
const GAV=1;// громкость «Аварийки», чтобы не громче соседних
const LIST=[
 // Л. Бекман, 1905. Четыре строчки куплета целиком, слог на долю
 {id:'yolochka',ru:'ёлочка',name:'«В лесу родилась ёлочка»',bpm:140,N:4,st:'rave',tn:77,SEC:[
  {k:'C',ch:'F F',m:`r:4 | r:3 c5:1`},
  {k:'I',ch:'F F F,C7 C',m:`a5:1 a5:1 g5:1 a5:1 | f5:1 c5:1 c5:1 c5:1 | a5:1 a5:1 bb5:1 g5:1 | c6:2 r:1 c5:1`},
  {k:'T',ch:'F F F,C7 C Bb F F,C7 F',m:`a5:1 a5:1 g5:1 a5:1 | f5:1 c5:1 c5:1 c5:1 | a5:1 a5:1 bb5:1 g5:1 | c6:2 r:1 c5:1 |
   d5:1 d5:1 bb5:1 bb5:1 | a5:1 g5:1 f5:1 c5:1 | a5:1 a5:1 g5:1 a5:1 | f5:2 r:2`},
  {k:'B',ch:'Bb F C7 C7',m:`d5:.5 d5:.5 d5:1 bb5:.5 bb5:.5 bb5:1 | a5:.5 a5:.5 g5:1 f5:1 c5:1 | e5:.5 e5:.5 g5:1 bb5:.5 bb5:.5 g5:1 | c6:.5 c6:.5 c6:.5 c6:.5 c6:1 r:1`},
  {k:'K',ch:'F C7',m:`a5:1 a5:1 g5:1 a5:1 | f5:2 r:1 c5:1`},
  {k:'D',ch:'F F/a F,C7 C Bb Dm F,C7 F',m:`a5:.5 a5:.5 a5:1 g5:1 a5:1 | f5:1 c5:1 c5:1 c5:1 | a5:.5 a5:.5 a5:1 bb5:1 g5:1 | c6:1 c6:.5 c6:.5 c6:1 c5:1 |
   d5:.5 d5:.5 d5:1 bb5:.5 bb5:.5 bb5:1 | a5:1 g5:1 f5:1 c5:1 | a5:.5 a5:.5 a5:1 g5:1 a5:1 | f5:1 f5:.5 f5:.5 f5:1 c5:1`},
  {k:'F',ch:'F,C7 F',m:`a5:1 a5:1 g5:1 a5:1 | f5:1 c6:1 f6:2`}]},
 // Дж. Пирпонт, 1857: куплет во вступлении и подъёме, припев с обеими концовками в теме и ударе
 {id:'jingle',ru:'бубенцы',name:'Jingle Bells, хардбас',bpm:148,N:4,st:'hard',tn:79,SEC:[
  {k:'C',ch:'G G',m:`r:4 | r:4`},
  {k:'I',ch:'G G G C',m:`d5:1 b5:1 a5:1 g5:1 | d5:3 d5:.5 d5:.5 | d5:1 b5:1 a5:1 g5:1 | e5:3 r:1`},
  {k:'T',ch:'G G G G C G A7 D7',m:`b5:1 b5:1 b5:2 | b5:1 b5:1 b5:2 | b5:1 d6:1 g5:1.5 a5:.5 | b5:3 r:1 |
   c6:1 c6:1 c6:1.5 c6:.5 | c6:1 b5:1 b5:1 b5:.5 b5:.5 | b5:1 a5:1 a5:1 b5:1 | a5:2 d6:2`},
  {k:'B',ch:'C D7 D7 D7',m:`e5:1 c6:1 b5:1 a5:1 | f#5:2 f#5:.5 f#5:.5 f#5:1 | d6:.5 d6:.5 d6:1 c6:1 a5:1 | d6:.5 d6:.5 d6:.5 d6:.5 d6:1 r:1`},
  {k:'K',ch:'G D7',m:`d5:1 b5:1 a5:1 g5:1 | d5:2 r:2`},
  {k:'D',ch:'G G G G C G D7 G',m:`b5:1 b5:1 b5:2 | b5:1 b5:1 b5:2 | b5:1 d6:1 g5:1.5 a5:.5 | b5:1 b5:.5 b5:.5 b5:1 r:1 |
   c6:1 c6:1 c6:1.5 c6:.5 | c6:1 b5:1 b5:1 b5:.5 b5:.5 | d6:1 d6:1 c6:1 a5:1 | g5:1 g5:.5 g5:.5 g5:1 r:1`},
  {k:'F',ch:'D7 G',m:`d6:1 d6:1 c6:1 a5:1 | g5:1 d6:1 g6:2`}]},
 // Н. Леонтович, 1916: четыре ноты по кругу на три доли, под ними шагает вниз бас. Подъём и секвенции свои
 {id:'shchedrik',ru:'щедрик',name:'«Щедрик», погоня',bpm:168,N:3,st:'waltz',tn:79,pair:1,SEC:[
  {k:'C',ch:'Gm Gm',m:`r:3 | r:3`},
  {k:'I',ch:'Gm Gm Gm Gm Gm Gm/f Eb Cm7',m:[M3,M3,M3,M3,M3,M3,M3,M3].join('|')},
  {k:'T',ch:'Gm Gm/f Eb Cm7 Gm Bb F D7',m:[M3,M3,M3,M3,H3,H3,C3,A3].join('|')},
  {k:'B',ch:'Gm C7 D7 Gm D7 Gm D7 D7',x:[M3,M3,A3,M3,A3,M3,A3,'r:3'].join('|'),m:`d5:2 d5:1 | e5:2 e5:1 | f#5:2 f#5:1 | g5:2 g5:1 | a5:1 a5:1 a5:1 | bb5:1 bb5:1 bb5:1 | c6:1 c6:1 c6:1 | d6:1 d6:1 r:1`},
  {k:'K',ch:'Gm Gm Eb D7',m:`g5:1 r:2 | ${M3} | ${M3} | a5:1 r:2`},
  {k:'D',ch:'Gm Gm/f Eb Cm7 Gm Bb F D7 Gm Bb Eb D7',m:[M3,M3,M3,M3,H3,H3,C3,A3,M3,H3,M3,'d6:1 c6:.5 a5:.5 f#5:1'].join('|')},
  {k:'F',ch:'Gm Gm',m:`${M3} | g5:1 d6:1 g6:1`}]},
 // П. Чайковский, 1892: первая фраза челесты, восьмая на долю. Ответ, приводящий домой, дописан
 {id:'drazhe',ru:'драже',name:'Танец феи Драже',bpm:140,N:4,st:'fairy',tn:76,ld:{I:3,T:3,K:3},SEC:[
  {k:'C',ch:'Em',m:`r:4`},
  {k:'I',ch:'Em Em,G/d A7/c#,Am/c Em/b,B7',m:DR},
  {k:'T',ch:'Em Em,G/d A7/c#,Am/c Em/b,B7 Em Em B7 B7,Em',m:DR+'|'+DO},
  {k:'B',ch:'Em Am B7 B7',m:`e5:.5 e5:.5 e5:1 g5:.5 g5:.5 g5:1 | a5:.5 a5:.5 a5:1 c6:.5 c6:.5 c6:1 | b5:1 a5:1 f#5:1 a5:1 | b5:.5 b5:.5 b5:.5 b5:.5 b5:1 r:1`},
  {k:'K',ch:'Em B7',m:`e6:1 b5:1 g5:1 e5:1 | d#5:2 r:2`},
  {k:'D',ch:'Em Em,G/d A7/c#,Am/c Em/b,B7 Em Em B7 B7,Em',m:DR+'|'+DO},
  {k:'F',ch:'Em,B7 Em',m:`g5:1 e5:1 f#5:1 d#5:1 | e5:1 b5:1 e6:2`}]},
 // своя: спрашивает тремя ударами на ля, отвечает тремя ударами на ре: «от-це-пись»
 {id:'staryi',ru:'старый',name:'«Старый год, отцепись»',bpm:132,N:4,st:'rave',tn:74,SEC:[
  {k:'C',ch:'Dm',m:`r:4`},
  {k:'I',ch:'Dm Gm A7 Dm',m:`a5:1 f5:1 a5:1 d5:1 | bb5:1 g5:1 bb5:2 | a5:1 g5:1 e5:1 c#5:1 | d5:1 d5:1 d5:2`},
  {k:'T',ch:'Dm Gm A7 Dm Dm Bb A7 Dm',m:`a5:1 f5:.5 g5:.5 a5:1 d5:1 | bb5:1 g5:.5 a5:.5 bb5:1 g5:1 | a5:1 g5:.5 f5:.5 e5:1 c#5:1 | a5:1 a5:1 a5:2 |
   a5:1 f5:.5 g5:.5 a5:1 d5:1 | bb5:1 a5:.5 bb5:.5 d6:1 bb5:1 | a5:1 g5:.5 f5:.5 e5:1 c#5:1 | d5:1 d5:1 d5:1 r:1`},
  {k:'B',ch:'Bb C A7 A7',m:`f5:1 f5:.5 g5:.5 f5:1 d5:1 | g5:1 g5:.5 a5:.5 g5:1 e5:1 | a5:.5 a5:.5 a5:1 c#6:.5 c#6:.5 c#6:1 | e6:.5 e6:.5 e6:.5 e6:.5 e6:1 r:1`},
  {k:'K',ch:'Dm A7',m:`d6:1 r:3 | a5:1 a5:1 a5:1 r:1`},
  {k:'D',ch:'Dm Dm Bb A7 Dm Dm Gm A7',m:`d6:1 a5:.5 a5:.5 d6:1 a5:1 | f6:1 e6:.5 d6:.5 a5:2 | d6:1 bb5:.5 bb5:.5 d6:1 bb5:1 | e6:1 d6:.5 c#6:.5 a5:2 |
   d6:1 a5:.5 a5:.5 d6:1 a5:1 | f6:1 e6:.5 d6:.5 a5:1 d6:1 | bb5:1 bb5:.5 a5:.5 g5:1 bb5:1 | a5:1 a5:1 a5:1 r:1`},
  {k:'F',ch:'Dm,A7 Dm',m:`f6:1 d6:1 e6:1 c#6:1 | d6:1 a5:1 d6:2`}]},
 // своя, секретная (открывают три гудка, notes.js): аварийка щёлкает туда-сюда через нижнее ре, верхняя нота с каждым тактом лезет выше. Мажор, ни одной чужой фразы
 {id:'avariyka',ru:'аварийка',name:'«Новогодняя аварийка»',secret:1,bpm:134,N:4,st:'disko',tn:74,g:GAV,SEC:[
  {k:'C',ch:'D',m:`r:4`},
  {k:'I',ch:'D Bm G A',m:`a5:1 d5:1 a5:1 d5:1 | b5:1 f#5:1 d5:2 | b5:1 d5:1 b5:1 d5:1 | c#6:1 b5:.5 c#6:.5 a5:1 r:1`},
  {k:'T',ch:'Bm G A D Bm G Em F#7',m:`b5:1 f#5:1 d5:.5 e5:.5 f#5:1 | g5:1 b5:1 d6:1 r:1 | a5:1 e5:1 c#5:.5 d5:.5 e5:1 | f#5:1 a5:1 a5:1 r:1 |
   b5:1 f#5:1 b5:.5 c#6:.5 d6:1 | d6:1 b5:1 g5:.5 g5:.5 b5:1 | b5:1 g5:1 e5:.5 f#5:.5 g5:1 | f#5:.5 f#5:.5 a#5:1 c#6:1 r:1`},
  {k:'B',ch:'G Em A7 A7',m:`b5:1 b5:1 d6:1 b5:1 | b5:1 g5:.5 g5:.5 b5:1 e6:1 | a5:.5 a5:.5 c#6:1 a5:.5 a5:.5 e6:1 | a5:.5 c#6:.5 e6:1 e6:1 r:1`},
  {k:'K',ch:'D A7',m:`a5:1 d5:1 a5:1 d5:1 | e6:1 c#6:1 a5:1 r:1`},
  {k:'D',ch:'D Bm G A D Bm Em,A D D Bm G,A D',m:`a5:1 d5:1 a5:1 d5:1 | b5:.5 b5:.5 d6:1 b5:1 f#5:1 | b5:1 d5:1 b5:1 d5:1 | a5:.5 b5:.5 c#6:1 e6:1 r:1 |
   d6:1 f#5:1 d6:1 f#5:1 | d6:.5 c#6:.5 b5:1 d6:1 f#5:1 | g5:.5 a5:.5 b5:1 a5:1 c#6:1 | d6:1 a5:.5 a5:.5 d6:1 r:1 |
   a5:1 d5:1 a5:1 d6:1 | b5:.5 b5:.5 d6:1 f#6:1 d6:1 | b5:.5 b5:.5 d6:1 c#6:1 e6:1 | d6:1 a5:.5 a5:.5 d6:1 r:1`},
  {k:'F',ch:'G,A D',m:`d6:1 b5:1 c#6:1 e6:1 | d6:1 a5:1 f#6:2`}]}];

// --- разбор: мелодия одной строкой, затем шары
const chd=s=>{const[a,b]=s.split('/'),c={...chord(a)};c.q=c.t[2];if(b){c.q=c.r;c.r=midi(b+'4')%12}return c};
function parse(P){const S=60/P.bpm,N=P.N,mel=[],sec=[],chart=[];let nb=0;
 for(const s of P.SEC){const M=bars(s.m),L=s.ch.split(' ').length;if(M.length!==L||M.some(q=>Math.abs(q.reduce((a,o)=>a+o.d,0)-N)>1e-6))throw Error('ноты: '+P.id+' '+s.k);sec.push({k:s.k,b:nb*N,n:L});M.forEach((q,i)=>{for(const o of q)if(o.m)mel.push({b:(nb+i)*N+o.b,m:o.m,d:o.d,k:s.k})});nb+=L}
 // pair: быстрая пара восьмых едет одним шаром, он стоит на доле
 for(const n of mel){const p=chart[chart.length-1];if(P.pair&&p&&n.b%1&&n.b-p.t<.51)p.nt.push(n);else chart.push({t:n.b,k:n.k,nt:[n]})}
 lanes(chart,S);return{P,S,N,mel,sec,chart,nb}}
// полосы: 0 левая, 2 правая. Вверх по мелодии значит вправо; тот же звук, та же полоса. Чаще трёх раз в секунду полоса не меняется, через полосу только с запасом времени
function lanes(C,S){const INF=1e9,ST=[],H=C.map(c=>c.nt[0].m).sort((a,b)=>a-b),lo=H[H.length*.1|0],hi=Math.max(lo+4,H[H.length*.9|0]),want=m=>Math.min(2,Math.max(0,(m-lo)/(hi-lo)*2));for(let l=0;l<3;l++)for(let r=0;r<3;r++)ST.push([l,r]);let f=ST.map(([l,r])=>r?INF:Math.abs(l-1)*.5);const back=[];
 for(let i=1;i<C.length;i++){const a=C[i-1].nt[C[i-1].nt.length-1].m,m=C[i].nt[0].m,g=(C[i].t-C[i-1].t)*S,far=g>=.8?2:g>=1/3?1:0,dm=Math.sign(m-a),q=ST.map(()=>INF),bk=ST.map(()=>0);
  ST.forEach(([l,r],si)=>{if(f[si]>=INF)return;ST.forEach(([w,z],ti)=>{const dl=w-l;if(Math.abs(dl)>far||z!==(dl?0:Math.min(2,r+1)))return;let c=dm===0?(dl?4:0):dl===0?1.1+(r===2?1.6:0):Math.sign(dl)===dm?(Math.abs(dl)>1&&Math.abs(m-a)<6?.9:0):6;if(dl&&!r&&g<.5)c+=.35;c+=Math.abs(w-want(m))*.3;if(f[si]+c<q[ti]){q[ti]=f[si]+c;bk[ti]=si}})});f=q;back.push(bk)}
 let t=f.indexOf(Math.min(...f));for(let i=C.length-1;i>=0;i--){C[i].l=ST[t][0];if(i)t=back[i-1][t]}}

// --- сопровождение. Имя@слой: 0 играет всегда, 1 и 2 подключает серия, 3 супер-рейв
const voice=pc=>pc.map(p=>54+(p-6+12)%12).sort((a,b)=>a-b),bass=p=>33+(p-9+12)%12;
function backing(P,S,N,CB){const ev=[],lt=L=>L.filter(k=>k<N),dk=P.st==='disko',add=(b,n,k,d,v,x)=>{if(dk&&/^(hey|ni|va)@/.test(n)){/* в «Аварийке» вместо толпы кричит синтезатор */const c=CB[b/N|0],q=voice(c[b%N<N/2?0:c.length-1].v);ev.push({t:b*S,n:'brass@'+n.slice(-1),k:q.map(m=>m+12),d:.3*S,v:v*.8,x});return}ev.push({t:b*S,n,k,d:d*S,v,x})},all=Array.from({length:N},(_,k)=>k),off=all.map(k=>k+.5),st=P.st,
 // супер-рейв: перебор шестнадцатыми, пружинный бас между ударами, барабанный скок, толпа кричит «Ни-ва»
 rave=(b,vk,i,br)=>{for(let k=0;k<N*4;k++)if(!br||k<N*4-5)add(b+k*.25,'saw@3',vk(k/4)[[0,1,2,1,2,0,1,2][(k+i*3)%8]]+24,.2,k%4===2?.30:.21);lt([.5,.75,1.5,1.75,2.5,2.75,3.5,3.75]).forEach((k,j)=>{if(!br||k<N-1)add(b+k,'donk@3',vk(k)[[0,0,2,1,0,2,1,2][j]]+12,.2,j%2?.42:.62)});for(const k of lt([.75,1.75,2.25,3.75]))add(b+k,'taiko@3',0,.3,.5);for(let k=0;k<N*2;k++)add(b+k*.5+.25,'sleigh@3',0,.2,.6);
  if(i%2&&!br){add(b+N-1.5,'ni@3',0,.3,.95);add(b+N-1,'va@3',0,.4,1.05)}},roll=(b,len,a,z,st)=>{for(let k=0;k*st<len-1e-6;k++)add(b+k*st,'snare@0',0,.2,a+(z-a)*k*st/len)};
 let B=0;for(const s of P.SEC){const L=s.ch.split(' ').length,X=s.x&&bars(s.x);for(let i=0;i<L;i++){const b=(B+i)*N,cs=CB[B+i],hf=k=>cs[k<N/2?0:cs.length-1],vk=k=>voice(hf(k).v),rk=k=>bass(hf(k).r),V=vk(0),r=rk(0),q=bass(hf(0).q),up=((hf(0).q-hf(0).r)%12+12)%12,z=i===L-1,E=N-1,
   // долгий аккорд меняется вместе с гармонией
   pad=(n,d,v)=>{if(cs.length>1){add(b,n,V,N/2-.05,v);if(d>N/2)add(b+N/2,n,vk(N-.1),d-N/2,v)}else add(b,n,V,d,v)},
   k4=(v,K=all)=>{for(const k of K)add(b+k,'rkick@0',0,.3,v)},clap=v=>{for(const k of N===3?[2]:[1,3])add(b+k,'rclap@0',0,.2,v)},sl=(v,n='sleigh@1')=>{for(let k=0;k<N*2;k++)add(b+k*.5,n,0,.2,k%2?v:v*.65)},
   // бас между ударами: у рейва пила, у хардбаса пружина, у феи щипки и гул
   ob=v=>{if(st==='fairy'){for(const k of all)k%2?add(b+k,'chop@0',vk(k),.3,.75):add(b+k,'pluck@0',rk(k)+12,.4,.9);add(b,'b808@0',r,1.5,.8);add(b+2,'b808@0',rk(2),1.2,.7);return}
    for(const k of all){if(dk){add(b+k+.5,'obass@0',rk(k)+(k%2?12:0),.4,v);add(b+k+.5,'donk@0',rk(k)+(k%2?24:12),.16,v*.55)}else if(st==='hard'){add(b+k+.5,'donk@0',rk(k)+12,.2,1.05);add(b+k+.5,'obass@0',rk(k),.36,v*.6)}else add(b+k+.5,'obass@0',rk(k)+(k===E?12:0),.42,v);if(k%2)add(b+k,'obass@1',rk(k)+12,.2,v*.35)}},
   stab=(K,v,l=1)=>{for(const k of K)add(b+k,'stab@'+l,vk(k),.2,v)},
   // реле аварийки: «тик» на долю, «так» между долями; синтезатор отвечает мелодии, когда она молчит
   rel=(v,n='bell@0')=>{for(const k of all){add(b+k,n,P.tn+12,.16,v);if(n!=='tok@0'||k%2)add(b+k+.5,n,P.tn+5,.16,v*.7)}},otv=v=>{for(const[k,d]of[[E,.22],[E+.5,.4]])add(b+k,'saw@0',vk(E).map(m=>m+12),d,v)};
  if(dk&&s.k!=='F')s.k==='K'?rel(.42,'tok@0'):rel(s.k==='I'||s.k==='C'?.5:.3);if(dk&&!z&&(s.k==='D'&&i%4===3||s.k==='T'&&(i===1||i===3)))otv(.8);
  if(X&&X[i])for(const o of X[i])if(o.m)add(b+o.b,'bell@0',o.m,.9,.75);
  if(s.k==='C'){sl(.6,'sleigh@0');if(!z){add(b,'taiko@0',0,.4,.6);add(b,'organ@0',V,N-.2,.35);for(const k of all)add(b+k,'bell@0',[V[2]+24,V[1]+24,V[0]+24,V[1]+24][k],1,.4)}else{for(const k of all){add(b+k,'taiko@0',0,.4,.5+k*.12);add(b+k,'tok@0',k<E?P.tn-5:P.tn,.4,.5+k*.08)}add(b+E,'hey@0',0,.3,.9);add(b+N-.5,'taiko@0',0,.4,.8);add(b+N-.9/S,'rev@0',0,1,.5)}}
  if(s.k==='I'){sl(.6,'sleigh@0');pad('organ@0',N-.1,.5);if(st==='fairy')for(const k of all)k%2?add(b+k,'chop@0',vk(k),.3,.8):add(b+k,'pluck@0',rk(k)+12,.4,.95);else add(b,'b808@0',r,N*.65,.5+.24*i/(L-1));add(b,'taiko@0',0,.4,.7);if(i)add(b+N-1.5,'taiko@0',0,.4,.5);if(i>=L/2&&!z&&(i-L/2)%2===0)clap(.4);if(z){roll(b+N-2,2,.15,.6,.25);add(b+E,'hey@0',0,.3,.7);add(b+N-.5,'hey@0',0,.3,.9);add(b+N-.9/S,'rev@0',0,1,.55)}}
  if(s.k==='T'){const h=i===L/2-1;if(!i)add(b,'imp@0',0,1,.8),add(b,'crash@0',0,1,.5);if(st==='fairy'){k4(.95,z?[0]:[0,2.5]);if(!z)add(b+2,'rclap@0',0,.2,.8)}else{k4(z?.95:.9,z?all.slice(0,-1):undefined);if(i>1)clap(.6)}ob(.8);sl(.55);for(const k of off)add(b+k,'ohat@1',0,.2,.5);stab(st==='hard'?lt([.5,2.5]):lt([1.5,3.5]),.5);pad('saw@2',N-.2,.22);
   if(h||z){for(const k of[E,E+.5])add(b+k,'taiko@0',0,.4,.8);add(b+E,'brass@2',vk(E),.3,.8);add(b+E+.5,'brass@2',vk(E),.3,.9)}if(i%2&&!z&&!h)add(b+N-.5,'hey@2',0,.3,.5);if(z)roll(b+E,1,.25,.6,.25)}
  if(s.k==='B'){const w=i*4/L|0;pad('saw@0',z?1.9:N-.1,.2+w*.05);if(!i)add(b,'rise@0',0,(L-1)*N-.6,.3);if(z)k4(.85,[0,.5,1,1.25,1.5,1.75]);else if(w<2){k4(.9);ob(.7)}else k4(.85,w<3?[...all,...off]:all);roll(b,z?2:N,.12+w*.13,.22+w*.15,[.5,.5,.25,.25][w]);sl(z?0:.5);if(!z&&i)clap(.5);if(z)add(b+2,'imp@0',0,1,.5),add(b+2,'glide@0',r,N-2.3,.5)}
  if(s.k==='K'){if(!i){add(b,'imp@0',0,1,1);add(b,'boom@0',0,.3,1);add(b,'stab@0',V,.35,.9);if(L<3){add(b+E,'taiko@0',0,.4,.6);add(b+N-.5,'taiko@0',0,.4,.8)}}else if(!z){add(b,'taiko@0',0,.4,.6);add(b,'b808@0',r,N*.6,.6);sl(.5,'sleigh@0')}else{add(b,'glide@0',r+5,N-1.1,.9);add(b+E,'hey@0',0,.3,1.1);add(b+N-.5,'hey@0',0,.3,1.2);add(b+N-.9/S,'rev@0',0,1,.6)}}
  if(s.k==='D'){const br=i%4===3;if(i%4===0){add(b,'imp@0',0,1,1);add(b,'crash@0',0,1,.6)}k4(1,br&&!z?all.slice(0,-1):z?[...all.slice(0,-1),N-1.5,E,N-.75,N-.5,N-.25]:undefined);for(const k of N===3?[2]:[1,3])if(!br||k<E){add(b+k,'snare@0',0,.2,.7);add(b+k,'rclap@0',0,.2,.95)}
   if(dk){for(const k of off)if(!br||k<E){add(b+k,'obass@0',rk(k)+(k%2>1?12:0),.4,1);add(b+k,'donk@0',rk(k)+(k%2>1?24:12),.18,.75)}if(!br)for(const[k,j]of[[.75,0],[1.75,1],[2.25,2],[2.75,1],[3.25,0],[3.75,2]])add(b+k,'saw@1',vk(k)[j]+24,.16,.2)}
   else if(st==='hard'){for(const k of off)if(!br||k<E){add(b+k,'donk@0',rk(k)+12,.2,1.25);add(b+k,'growl@0',rk(k),.36,.7)}if(!br)for(const[k,m]of i%2?[[1.75,7],[3.75,12]]:[[2.75,7],[3.75,-5]])add(b+k,'donk@1',r+12+m,.2,.7)}
   else for(const[k,d,m,v]of N===3?[[.5,.4,0,1],[1.5,.4,0,1],[2.5,.45,i%2?q-r:12,.9]]:i%2?[[.5,.4,0,1],[1.5,.4,0,1],[2.5,.45,0,1],[3.5,.4,up,.9]]:[[.5,.4,0,1],[1.5,.45,0,1],[2.5,.4,0,1],[2.75,.2,12,.6],[3.5,.45,q-r,.9]])if(!br||k<E)add(b+k,'growl@0',rk(k)+(cs.length>1?0:m),d,v);add(b,'b808@0',r,.9,.6,i%2?1:0);
   sl(.6);for(const k of off)add(b+k,'ohat@1',0,.2,.6);for(const k of lt([0,1.5,2.5]))if(!br||k<E)add(b+k,'stab@1',vk(k),.2,k?.55:.7);pad('saw@2',N-.2,.28);if(i%2&&!br)add(b+N-.5,'hey@2',0,.3,.7);if(br)for(const k of[...(z?[N-1.5,N-1.25]:[]),E,E+.25,E+.5,E+.75])add(b+k,'taiko@0',0,.4,.6+(k-N+1.5)*.16);if(br&&!z)add(b+E,'hey@0',0,.3,1);for(let k=0;k<N*2;k++)add(b+k*.5,'bell@2',vk(k/2)[[0,1,2,1][k%4]]+24,.5,.18)}
  if(s.k==='F'){if(!z){if(!i)add(b,'imp@0',0,1,.9),add(b,'crash@0',0,1,.6);k4(1);ob(.9);clap(.9);sl(.6);for(const k of all)add(b+k,'brass@0',vk(k),.35,.8);roll(b+N-2,2,.2,.7,.25)}
   else{for(const k of[0,1,2]){add(b+k,'rkick@0',0,.3,1);add(b+k,'brass@0',V,k===2?1.6:.35,1);add(b+k,'stab@0',V,.3,.8);add(b+k,'b808@0',r,k===2?3:.7,.9)}add(b+2,'imp@0',0,1,1);add(b+2,'crash@0',0,1,.8);add(b+2,'hey@0',0,.3,1.1)}}
  if('TBDF'.includes(s.k)&&!(s.k==='B'&&z)&&!(s.k==='F'&&z))rave(b,vk,i,s.k==='D'&&i%4===3)}B+=L}
 // хвост: гармония гаснет, колокольчики спускаются, бубенцы уходят
 const e=B*N,V=voice(CB[B][0].v);add(e,'organ@0',V,3.4,.4);add(e+4,'organ@0',V,2.6,.2);{const pc=V.map(m=>m%12);let m=P.tn+13;for(let k=0;k<7;k++){do m--;while(!pc.includes(m%12));add(e+k*.5,'bell@0',m,1.8,.5-k*.05)}}add(e+4,'bell@0',P.tn,3,.35);for(let k=0;k<12;k++)add(e+k*.5,'sleigh@0',0,.2,(k%2?.5:.3)*(1-k/12));
 ev.sort((a,b)=>a.t-b.t);return ev}

// --- оркестр: три слоя, заслонка и отдельный голос мелодии
const BK=.8,TB={I:0,K:0,C:0,T:1,B:1,D:2,F:2},LATE=.021;
const kitOf=(P,CB,N,mel)=>function(ctx,dest,beat,top){const Kit=RADIO._.Kit,G=ctx.createGain(),g=ctx.createGain(),f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=13000;f.Q.value=.6;f.connect(g);g.connect(G);G.gain.value=P.g||1;G.connect(dest);
 const sf=ctx.createBiquadFilter();sf.type='lowpass';sf.frequency.value=12000;sf.Q.value=1.1;sf.connect(f);const at=b=>CB[Math.min(CB.length-1,b/N|0)][0],busy=new Set(mel.map(n=>n.b));
 const L=[1,.25,0,0].map((v,i)=>{const a=ctx.createGain(),d=ctx.createGain();a.gain.value=v*BK;d.connect(a);a.connect(i===3?sf:f);return{a,d,k:Kit(ctx,d,beat,top)}}),lg=ctx.createGain();lg.gain.value=1;lg.connect(g);const ld=Kit(ctx,lg,beat,8200);
 for(const q of L)q.k.chop=(t,n,d,v)=>{for(const m of n)q.k.pluck(t,m+12,d,v*.55)};
 const K={g,kill(){for(const q of L)q.k.kill();ld.kill();g.disconnect();G.disconnect()},crash(...a){L[0].k.crash(...a)},
  energy(e){const t=ctx.currentTime;L[1].a.gain.setTargetAtTime((e>0?1:.25)*BK,t,.09);L[2].a.gain.setTargetAtTime((e>1?1:0)*BK,t,.12)},
  // супер-рейв с доли b (звуковое время T): дробь и подъезд баса, удар; уходит через закрытую заслонку и колокольчики вниз. arm: слой расписан заранее, пока немой
  arm:false,sup:false,rave(on,T,b,quick){const t=ctx.currentTime,p=L[3].a.gain,q=sf.frequency,c=at(b),k=L[0].k,st=beat/4;K.sup=!!on;p.cancelScheduledValues(t);q.cancelScheduledValues(t);
   if(on){K.arm=true;q.setValueAtTime(12000,t);p.setTargetAtTime(BK*2.4,T,.005);if(quick)return;for(let i=1;T-i*st>t+.02&&i<9;i++)k.snare(T-i*st,0,.2,.62/(1+i*.22));if(T-t>.3)k.glide(t+.04,bass(c.r)+12,T-t-.07,.5);k.imp(T,0,1,.75);k.hey(T,0,.3,1);k.crash(T,0,1,.35)}
   else{q.setTargetAtTime(420,t,Math.max(.05,(T-t)*.35));p.setTargetAtTime(0,T,.04);K.arm=false;if(quick)return;const V=voice(c.v);for(let i=0;i<4;i++)if(T-(3-i)*st>t+.01)k.bell(T-(3-i)*st,[V[2]+24,V[1]+24,V[0]+24,V[2]+12][i],.9,.55);k.taiko(T,0,.4,.7)}},
  // промах: сопровождение на полдоли проседает, как радио в тоннеле
  sag(){const t=ctx.currentTime,p=f.frequency;p.cancelScheduledValues(t);p.setTargetAtTime(750,t,.02);p.setTargetAtTime(13000,t+.16,.09)},
  // шар пойман: его ноты, тембр по разделу. 0 колокольчики, 1 щипок с пилой, 2 рейв, 3 челеста. Ровный колокольчик под пилой держит высоту: сама пила на верхних нотах плавает
  lead(t,m,d,v,k){const y=P.ld&&P.ld[k]!==undefined?P.ld[k]:TB[k];if(y===0){ld.bell(t,m,1.5,v*1.5);ld.bell(t,m+12,1.1,v*.8);ld.tok(t,m,d,v*.75)}
   else if(y===3){ld.bell(t,m+12,1.3,v*1.2);ld.bell(t,m,1.1,v*1.2);ld.tok(t,m,d,v*.75);ld.pno(t,m,Math.max(d,.3),v*.7)}
   else if(y===1){ld.tok(t,m,d,v*.95);ld.koto(t,m,Math.min(d,.5),v*.5);ld.lead(t,m,d*.88,v*1.35);ld.bell(t,m,Math.max(.4,d*1.3),v*.75);ld.bell(t,m+12,.6,v*.6)}
   else{ld.cow(t,m,Math.min(d,.35),v*.5);ld.lead(t,m,d*.9,v*1.35);ld.tok(t,m,d,v*.55);ld.bell(t,m,Math.max(.4,d*1.3),v*.8);ld.bell(t,m+12,.5,v*.45)}},
  // t: звуковое время доли шара. Успел: каждая нота ровно на своём месте. Опоздал: подхватываем тише на ближайшей восьмой, а если там уже стоит следующая нота, уступаем ей
  hit(t,n,v=1,z=-1e9){const t0=n.nt[0].b;let miss=null;for(const q of n.nt){const T=t+(q.b-t0)*beat;if(T>=z-LATE)K.lead(Math.max(T,z),q.m,q.d*beat,v*(q.b%1?.9:1),q.k);else miss=q}
   if(!miss)return;const h=t-t0*beat,e=Math.ceil((z-h)/beat*2-1e-6)/2;if(e-miss.b<1&&!busy.has(e))K.lead(h+e*beat,miss.m,Math.min(.5,Math.max(.25,miss.b+miss.d-e))*beat,v*.6,miss.k)}};
 for(const nm in L[0].k)if(typeof L[0].k[nm]==='function'&&nm!=='kill')L.forEach((q,i)=>{const h=q.k[nm];K[nm+'@'+i]=i===3?(...a)=>{if(K.arm)h(...a)}:/^(rkick|boom)$/.test(nm)?(t,...a)=>{h(t,...a);for(const o of L)if(o!==q){o.d.gain.setTargetAtTime(.45,t,.005);o.d.gain.setTargetAtTime(1,t+.08,.07)}}:h});
 return K};

const DONE={};
function make(P){if(DONE[P.id])return DONE[P.id];const{S,N,mel,sec,chart,nb}=parse(P),CB=[];for(const s of P.SEC)for(const c of s.ch.split(' '))CB.push(c.split(',').map(chd));const T0=CB[0];for(let i=0;i<TAIL+1;i++)CB.push(T0);
 const EV=backing(P,S,N,CB),LAST=chart[chart.length-1].t,mk=ev=>({id:'ny_noty',ev,cue:[{t:0,kind:'song',text:P.by?P.by+', '+P.name:P.name}],sec:sec.map(s=>({id:s.k,t:s.b*S})),mel:[],dur:(nb+TAIL)*N*S+(N<4?S*2:0),beat:S,N,top:TOP,wide:.75});
 // full: мелодия вписана в партитуру, для пробы без игры. miss(шар) оставляет дыру
 const full=(e=2,miss=()=>0)=>{const c=mk([...EV]);for(const n of chart)if(!miss(n))c.ev.push({t:n.t*S,n:'hit',k:n,d:1});c.ev.sort((a,b)=>a.t-b.t);c.e=e;return c};
 return DONE[P.id]={id:P.id,name:P.name,chart,sec,LAST,END:LAST+1.5,S,N,BPM:P.bpm,kit:kitOf(P,CB,N,mel),full,tune:mk(EV),bars:nb,mel}}
// pick: имя, русское имя или номер
const O={list:LIST.map(P=>P.secret?{id:P.id,name:P.name,by:P.by,secret:1}:{id:P.id,name:P.name}),pick(k){const n=LIST.length,i=typeof k==='number'?(k%n+n)%n:LIST.findIndex(P=>P.id===k||P.ru===k);return Object.assign(O,make(LIST[i<0?0:i]))}};
return O.pick(0)})();
