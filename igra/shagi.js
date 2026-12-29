// Шаги Старого года: готовый файл muz/shagi.m4a («наст и лёд», выбран Иваном 29.12.2026; посчитан своим кодом, w14/shagi57/v/a.py), чужих записей нет. Восемь шагов по 1,5 с: 0..3 левая лапа, 4..7 правая. window.SHAGI
window.SHAGI=(()=>{
const Y={n:0,last:[-1,-1]},SL=1.5;let raw=null,buf=null,busy=0;
fetch('muz/shagi.m4a').then(r=>r.ok?r.arrayBuffer():null).then(b=>{raw=b&&b.byteLength?b:null}).catch(()=>{});
// раскрываем заранее, в стороне от кадра
Y.warm=()=>{if(buf||busy||!raw||!A)return;busy=1;A.x.decodeAudioData(raw.slice(0)).then(b=>{buf=b;raw=null},()=>{raw=null})};
// k сила 0..1, d метров до машины, u вбок от машины по x (плюс слева), side 1 левая лапа, -1 правая. false: файла нет, пусть бухает по-старому
Y.go=(k=1,d=30,u=0,side=1)=>{if(!A||muted)return true;if(!buf){Y.warm();return false}const x=A.x,t=x.currentTime,f=side>0?0:1;let i=Math.random()*3|0;if(i>=Y.last[f])i++;if(Y.last[f]<0)i=i&3;Y.last[f]=i;
  const s=x.createBufferSource(),b=x.createBiquadFilter(),g=x.createGain(),far=clamp((d-25)/110,0,1);s.buffer=buf;s.playbackRate.value=.95+Math.random()*.09;
  /* издалека остаётся гул, вблизи слышен наст */b.type='lowpass';b.Q.value=.3;b.frequency.value=5200*Math.pow(.11,far);g.gain.value=Y.G*k*(1-.35*far)*(.93+Math.random()*.14);s.connect(b);b.connect(g);
  let e=g;if(x.createStereoPanner){e=x.createStereoPanner();e.pan.value=clamp(-u/60-side*.10,-.6,.6);g.connect(e)}e.connect(A.out);s.start(t,(f*4+i)*SL,SL-.02);Y.n++;return true};
/* громкость подобрана в записи погони: шаг слышен на маленькой колонке и всегда тише прежнего */Y.G=1.2;return Y})();
