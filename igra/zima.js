// Вид зимы: снег в полях и блеск дороги, все ручки в одном месте. window.ZIMA (имя SNEG занято Снегурочкой).
// Крутить можно на ходу, из консоли браузера: ZIMA.sneg.belo=.8, кадр меняется сразу, перезагрузка не нужна. ZIMA.bylo() вернёт прежний вид, ZIMA.nado() новый.
// Правим сам снег (base.js, world.js, kolei.js), а не картинку целиком: небо, машины, дома и огни эти ручки не трогают.
window.ZIMA=(()=>{
const Z={
 sneg:{
  belo:.70,    // 0 синий, как был; 1 белый под луной, холод остаётся только в тени
  kontrast:.42, // 1 как было; 0 ровный. Насколько ямка темнее и синее гребня
  relef:.45,    // 1 как было; 0 гладкий. Крутизна бугорков ночью
  den:.0},      // сколько от мягкости ямок (kontrast) оставить днём: 0 дневной снег с прежним рисунком
 doroga:{
  belo:.45,    // ночное полотно: 0 как снег в поле, 1 серое, совсем без синевы. Действует поверх sneg.belo
  smaz:.20,    // длина смаза на снежном полотне против асфальта: 1 как было, дорога тянется шёлком; 0 смаза нет
  smazOb:.45,  // то же на обочине и в поле у дороги
  blesk:.18,   // 1 как в круге 41; 0 совсем матовая. Гладкость укатанного снега и дна колей
  ogni:.25,    // сила полос от огней: 1 как в круге 41, 0 полос нет (и цены их нет)
  dlina:12,    // за сколько метров от огня полоса гаснет втрое
  pyatna:.30,  // 1 как было; 0 ровный цвет. Тёмные и светлые пятна укатанного снега: на ходу смаз тянет их в шёлк, и дорога кажется глянцевой
  led:.25,     // блеск наледи пятнами на трассе
  ogniLed:.8,  // те же полосы на настоящем льду и на площади, там они и длиннее втрое
  luzhi:.5}};   // лужи и мокрый блеск асфальта без дождя: 1 как было, .5 только большие и поменьше, 0 сухо. В дождь лужи всегда полные
const S=Z.sneg,D=Z.doroga,g=(f,w)=>({get value(){return f()},set value(v){w&&w(v)}}),a=new THREE.Vector4(),b=new THREE.Vector4(),c=new THREE.Vector3();
Z.u={uZs:g(()=>a.set(S.belo,1+(S.kontrast-1)*(S.den+(1-S.den)*U.nt.value),S.relef,D.luzhi)),uZd:g(()=>b.set(D.blesk,D.led,D.pyatna,D.belo)),
 // белый под луной: небо ночью синее, снег его отражает; здесь синеву гасим. Днём множитель равен единице
 uZw:g(()=>{const k=S.belo*U.nt.value;return c.set(1+.30*k,1+.09*k,1-.12*k)})};
const e=new THREE.Vector3();Z.ogni=g(()=>e.set(8*D.ogni,D.dlina,8*D.ogniLed));Z.blik=g(()=>8*D.ogni,v=>D.ogni=D.ogniLed=v/8);/* прежняя ручка post.blik.value тоже работает */
Z.uni=s=>{for(const k in Z.u)s.uniforms[k]=Z.u[k]};
Z.gl='\n#ifndef ZIMA_U\n#define ZIMA_U\nuniform vec4 uZs,uZd;uniform vec3 uZw;\n#endif\n';
const N=JSON.parse(JSON.stringify({sneg:S,doroga:D}));Z.nado=()=>{Object.assign(S,N.sneg);Object.assign(D,N.doroga)};
Z.bylo=()=>{Object.assign(S,{belo:0,kontrast:1,relef:1,den:1});Object.assign(D,{belo:0,smaz:1,smazOb:1,blesk:1,ogni:1,dlina:1e4,pyatna:1,led:1,ogniLed:1,luzhi:1})};
return Z})();
