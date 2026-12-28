// Рык Старого года: готовый файл muz/ryk.m4a (посчитан своим кодом, w11/ryk/tests/gen.js), чужих записей нет. Верх срезан, шипеть нечему. window.RYK
window.RYK=(()=>{
const Y={n:0};let raw=null,buf=null,busy=0;
if(/^https?:$/.test(location.protocol))fetch('muz/ryk.m4a').then(r=>r.ok?r.arrayBuffer():null).then(b=>{raw=b}).catch(()=>{});
// раскрываем заранее, в стороне от кадра
Y.warm=()=>{if(buf||busy||!raw||!A)return;busy=1;A.x.decodeAudioData(raw.slice(0)).then(b=>{buf=b;raw=null},()=>{raw=null})};
// k громкость, rate ниже единицы — зверь крупнее, dark 0..1 — издалека, глуше. false: файла нет, пусть рычит по-старому
Y.go=(k=1,rate=1,dark=0)=>{if(!A||muted)return true;if(!buf){Y.warm();return false}const x=A.x,s=x.createBufferSource(),b=x.createBiquadFilter(),g=x.createGain();s.buffer=buf;s.playbackRate.value=rate;b.type='lowpass';b.Q.value=.3;b.frequency.value=lerp(3200,1100,dark);g.gain.value=.6*k;s.connect(b);b.connect(g);g.connect(A.out);s.start();Y.n++;return true};
return Y})();
