// Ступень «встроенная видеокарта». window.VST. Решаем до сборки шейдеров, чтобы собирать сразу дешёвые программы: у Intel UHD на полных уходило 20 нс на точку экрана, кадр не влезал ни на какой чёткости.
// V.on: 1 дешёвые шейдеры. Сильных (GeForce, Radeon RX, Arc, Apple) не трогаем никогда, по имени. Старые встроенные Intel узнаём по имени, остальных меряем короткой пробой. Телефон (LEGKO) живёт по-своему.
// ?vst=1 включить силой, ?vst=0 запретить. Память: localStorage.niva_vst {r имя, v 0|1, pk игрок сам выбрал, nz сколько раз возвращались}
window.THREE&&window.ZAST&&ZAST.tx&&ZAST.tx();
window.VST=(()=>{
const V={on:0,ten:0/* дальше скольких метров куски леса не отдают тень, 0 как у всех */,imya:'',pochemu:'',ms:0,est:0/* эта видеокарта из слабых: кнопка в паузе предлагает обе картинки */},LS='niva_vst';
V.mem=()=>{try{return JSON.parse(localStorage.getItem(LS)||'null')||{}}catch(e){return{}}};
// записать решение для следующего запуска
V.zap=o=>{try{localStorage.setItem(LS,JSON.stringify({...V.mem(),r:V.imya,...o}))}catch(e){}};
// кнопка «Картинка» в паузе. Шейдеры собраны при загрузке, поэтому выбор действует со следующего запуска, и подпись так и говорит
V.zhd=0;V.knopka=()=>{V.zhd=V.zhd?0:1;V.zap(V.zhd?{v:V.on?0:1,pk:1}:{v:V.on,pk:0});const b=document.getElementById('bq');if(b)b.textContent=V.podpis()};
V.podpis=()=>V.zhd?'Картинка: '+(V.on?'полная':'простая')+', со следующего запуска':V.on?'Картинка: простая, для встроенной видеокарты':'';
if(typeof LEGKO!=='undefined'&&LEGKO||!window.THREE||/[?&]sheid=0\b/.test(location.search))return V;
const SIL=/nvidia|geforce|quadro|\b[rg]tx\b|tesla|radeon.{0,6} (rx|pro|vii)\b|firepro|\barc\b|apple/i,SLAB=/\bu?hd graphics(?! 7\d\d\b)|swiftshader|basic render|llvmpipe|software/i,BEZ=/\buhd graphics(?! \d)/i/* без номера: от старых до вчетверо быстрее */;
let g=null,X=null;try{const c=document.createElement('canvas');c.width=c.height=16;g=c.getContext('webgl2',{antialias:false,depth:false,powerPreference:'high-performance'});X=g&&g.getExtension('WEBGL_debug_renderer_info');V.imya=g?String(g.getParameter(X?X.UNMASKED_RENDERER_WEBGL:g.RENDERER)):''}catch(e){}
// проба: считаем то же, что шейдер земли, на 512x512. Лучшая из попыток: видеокарта просыпается не сразу
V.proba=()=>{if(!g)return 0;const sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);return x},p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,'#version 300 es\nvoid main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0.,1.);}'));g.attachShader(p,sh(g.FRAGMENT_SHADER,'#version 300 es\nprecision highp float;uniform int n;out vec4 o;void main(){vec4 a=gl_FragCoord.xyxy*.013;for(int i=0;i<n;i++)a=fract(a*a.yzwx+a.wxyz*.731+.19)*1.7;o=a;}'));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))return 0;
 const T=g.createTexture(),F=g.createFramebuffer(),px=new Uint8Array(4);g.bindTexture(g.TEXTURE_2D,T);g.texStorage2D(g.TEXTURE_2D,1,g.RGBA8,512,512);g.bindFramebuffer(g.FRAMEBUFFER,F);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,T,0);g.viewport(0,0,512,512);g.useProgram(p);g.uniform1i(g.getUniformLocation(p,'n'),200);
 const f=()=>{const a=performance.now();g.drawArrays(g.TRIANGLES,0,3);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,px);return performance.now()-a};f();let b=1e9;const t0=performance.now();for(let i=0;i<8&&performance.now()-t0<160;i++)b=Math.min(b,f());return+b.toFixed(2)};
// Решение на следующий запуск по самой езде. Игрок выбрал сам или выбор в адресе: не вмешиваемся.
// Выход: полная чёткость, шестьдесят кадров и ждём видеокарту меньше 7 мс (полная картинка вдвое дороже, она ещё влезет в кадр), и так полторы минуты езды. Вернулись один раз из обычной — больше не прыгаем (nz).
// Вход: видеокарта не из сильных, обычная картинка на самой простой ступени полминуты держит меньше 28 кадров, и ждём именно видеокарту
// Ждём ли видеокарту, судим по середине пяти последних замеров: один случайный (рядом работала другая программа) не должен обнулять счёт
V.lg=V.tj=0;V.zh=[];V.sled=(raw,m,dno,verh)=>{if(V.pr||V.pk||V.zhd||V.res||!V.myag)return;const w=window.AQ_ZH||0,Z=V.zh;if(w&&w!==V.zp){V.zp=w;Z.push(w);if(Z.length>5)Z.shift()}const w5=Z.length?Z.slice().sort((a,b)=>a-b)[Z.length>>1]:0;
 if(V.on){V.lg=verh&&m<.0185&&w5>0&&w5<.007?V.lg+raw:Math.max(0,V.lg-raw*(verh&&m<.0185?1:3)/* кадр лёгкий, а ждали дольше: снимаем поровну, иначе две помехи съедали минуту езды */);if(V.lg>90&&(V.mem().nz||0)<1){V.res=1;V.zap({v:0})}}
 else{V.tj=dno&&m>.036&&w>.02?V.tj+raw:Math.max(0,V.tj-raw);if(V.tj>30){V.res=1;V.zap({v:1,nz:(V.mem().nz||0)+1})}}};
V.POROG=9;/* мс пробы. Замер: UHD 630 10,6–15,3 (частота гуляет), Apple M3 Max 1,4–1,9. Берём только то, что почти так же медленно */
const n=V.imya.replace(/\((r|tm)\)/gi,''),q=/[?&]vst=([01])/.exec(location.search),m=V.mem(),mine=m.r===V.imya,put=(on,w)=>{V.on=on;V.pochemu=w};
if(q)put(+q[1],'адрес');else if(!g||!n)put(0,'нет имени');else if(SIL.test(n))put(0,'сильная');
else{V.est=1;if(mine&&m.v!==undefined)put(+m.v,m.pk?'выбрал игрок':'память');
 else if(SLAB.test(n)&&!BEZ.test(n)&&!/similar/i.test(n))put(1,'имя');
 else{V.ms=V.proba();put(V.ms>V.POROG?1:0,'проба');V.zap({v:V.on,ms:V.ms})}if(!V.on&&V.pochemu!=='выбрал игрок'&&V.pochemu!=='память')V.est=0}
if(V.on)V.ten=44;if(q&&+q[1])V.est=1;V.pr=!!q;V.pk=mine&&!!m.pk;V.myag=!!g&&!!n&&!SIL.test(n);
if(g){const L=!/[?&]proba=1\b/.test(location.search)&&g.getExtension('WEBGL_lose_context');if(L)L.loseContext()}
return V})();
// Быстрая сборка шейдеров. window.SHEID. Стоит сразу после legko.js, до base.js.
// Windows собирает шейдер через HLSL, и время там почти прямо по числу команд (около 0,45 мс на команду, у земли до 1 мс).
// Поэтому тут те же вычисления записаны короче: шум из готовой таблицы, отражение неба одной выборкой на ступень, тень строками по четыре.
// Картинка та же. Телефон (LEGKO) остаётся на прежних текстах целиком.
window.SHEID=(()=>{
const LG=typeof LEGKO!=='undefined'&&LEGKO,off=/[?&]sheid=0\b/.test(location.search),OLD=LG||off,C=THREE.ShaderChunk,S={old:OLD,n:0};
// --- шум земли. Раньше vn считал четыре случайных числа на каждый вызов (до ста вызовов в одном шейдере земли). Теперь числа один раз нарисованы в таблицу 4096x4096 той же формулой h2, а сглаживает видеокарта
const VN='float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}\nfloat h2t(vec2 p){return h2(p);}';
S.vn=OLD?VN:'uniform highp sampler2D uNz;float vn(vec2 p){vec2 f=fract(p);p-=f;f=f*f*(3.-2.*f);return textureLod(uNz,p*(1./4096.)+(f*(1./4096.)+.5/4096.),0.).r;}\n/* случайное число целой клетки: ровно h2(p), только из таблицы */float h2t(vec2 p){return texelFetch(uNz,ivec2(p)&4095,0).r;}';
// --- объёмный шум снега на вещах: восемь углов четвёрками, две октавы одним циклом (число повторов видеокарта узнаёт на ходу, иначе сборщик развернёт цикл обратно)
S.sv=OLD?`float sv_(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(sh_(i),sh_(i+vec3(1,0,0)),f.x),mix(sh_(i+vec3(0,1,0)),sh_(i+vec3(1,1,0)),f.x),f.y),mix(mix(sh_(i+vec3(0,0,1)),sh_(i+vec3(1,0,1)),f.x),mix(sh_(i+vec3(0,1,1)),sh_(i+vec3(1,1,1)),f.x),f.y),f.z);}
float sv2_(vec3 p,float a,float u,float b,float v){return sv_(p*a)*u+sv_(p*b)*v;}`:
`float sv_(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);const vec3 c=vec3(.71,.113,.419);vec3 a=fract(i*.3183+c)*17.,b=fract((i+1.)*.3183+c)*17.;vec4 x=vec4(a.x,b.x,a.x,b.x),y=vec4(a.yy,b.yy),q=x*y,h=fract(q*a.z*(x+y+a.z)),g=fract(q*b.z*(x+y+b.z));h=mix(vec4(h.xz,g.xz),vec4(h.yw,g.yw),f.x);h.xy=mix(h.xz,h.yw,f.y);return mix(h.x,h.y,f.z);}
float sv2_(vec3 p,float a,float u,float b,float v){float r=0.;int n=uLn<-1.?3:2;for(int i=0;i<n;i++){r+=sv_(p*a)*u;a=b;u=v;}return r;}`;
// --- лишнее, которого в этом месте не бывает: сборщик выкидывает и не тратит время
// у ям: vH пишет yamy.js байтом 0..1 (глубина ямы и сдвинутый снег), ниже нуля не бывает; лесной тропы (us.x за 200) там нет, на площади ям нет
S.pz=f=>f.replace(/float pz=smoothstep\([^;]*?,(?=ed=)/,'const float pz=0.;float ');
S.yama=f=>{if(OLD)return f;if(!HOLES.some(h=>h.s>PZ0-12&&h.s<PZ1+12))f=S.pz(f);return f.split('if(vH<-.01){').join('if(false){').split('if(q.x>200.){').join('if(false){')};
// земля под своим снегом (snow.js) лежит только в лесу за площадью
S.les=f=>OLD||TRE-CH<PZ1+8?f:S.pz(f);
// снег «на вещах» у материала, который красит себя сам и снега не держит (snow:0): кусок всё равно умножался на ноль
S.svoi=(f,k)=>!OLD&&!!f&&k===0;
if(OLD)return S;

const zam=(n,a,b)=>{const t=C[n],r=t.replace(a,()=>b);if(r===t)console.warn('sheid: не нашлось место в '+n);else S.n++;C[n]=r};
// --- отражение неба. Карта заранее переведена из RGBE в числа с половинной точностью, поэтому вместо четырёх выборок с раскодировкой одна
zam('cube_uv_reflection_fragment',/(vec4 textureCubeUV\([\s\S]*?\n\t\})(?=\s*#endif\s*$)/,`
#if __VERSION__<300
	${(C.cube_uv_reflection_fragment.match(/vec4 textureCubeUV\([\s\S]*?\n\t\}(?=\s*#endif\s*$)/)||[''])[0]}
#else/* сам three.js размывает карту старым GLSL, ему прежнее */
	vec4 textureCubeUV(sampler2D envMap,vec3 d,float roughness){vec3 a=abs(d);bool x=a.x>a.z&&a.x>a.y,z=!(a.x>a.z)&&a.z>a.y;
		vec2 u=.5*(x?vec2(d.x>0.?d.z:-d.z,d.y)/a.x:z?vec2(d.z>0.?-d.x:d.x,d.y)/a.z:vec2(-d.x,d.y>0.?-d.z:d.z)/a.y)+.5;float g=x?0.:z?2.:1.,w=(x?d.x:z?d.z:d.y)>0.?0.:1.,mip=clamp(roughnessToMip(roughness),m0,cubeUV_maxMipLevel);
		vec2 m=floor(mip)+vec2(0.,1.),l=max(4.-m,0.);m=max(m,4.);vec2 s=exp2(m),X=(u.x*(s-1.)+.5+g*s+3.*max(vec2(0.),256.-2.*s))*(1./768.),Y=(u.y*(s-1.)+.5+w*s+l*32.+512.*step(m,vec2(7.5)))*(1./768.);
		return vec4(mix(textureLod(envMap,vec2(X.x,Y.x),0.).rgb,textureLod(envMap,vec2(X.y,Y.y),0.).rgb,fract(mip)),1.);}
#endif`);
// --- мягкий край тени: те же 16 точек, но строками. Ветка на 4 точки (shadowRadius<0) та же, что вставлял plavno.js; он своё место тут уже не находит и ничего не меняет
zam('shadowmap_pars_fragment',/shadow = \(\s*texture2DCompare\( shadowMap, uv, shadowCoord\.z \)[\s\S]*?\) \* \( 1\.0 \/ 9\.0 \);/,`{vec4 z=vec4(shadowCoord.z),x=uv.x+vec4(-dx,0.,dx,2.*dx),y=uv.y+vec4(-dy,0.,dy,2.*dy);
#define tn_(j) step(z,vec4(unpackRGBAToDepth(textureLod(shadowMap,vec2(x.x,y.j),0.)),unpackRGBAToDepth(textureLod(shadowMap,vec2(x.y,y.j),0.)),unpackRGBAToDepth(textureLod(shadowMap,vec2(x.z,y.j),0.)),unpackRGBAToDepth(textureLod(shadowMap,vec2(x.w,y.j),0.))))
			if(shadowRadius<0.){vec4 c=step(z,vec4(unpackRGBAToDepth(textureLod(shadowMap,vec2(x.y,y.y),0.)),unpackRGBAToDepth(textureLod(shadowMap,vec2(x.z,y.y),0.)),unpackRGBAToDepth(textureLod(shadowMap,vec2(x.y,y.z),0.)),unpackRGBAToDepth(textureLod(shadowMap,vec2(x.z,y.z),0.))));c.xy=mix(c.xz,c.yw,f.x);shadow=mix(c.x,c.y,f.y);}
			else{vec4 w=vec4(1.-f.x,1.,1.,f.x);shadow=dot(vec4(dot(tn_(x),w),dot(tn_(y),w),dot(tn_(z),w),dot(tn_(w),w)),vec4(1.-f.y,1.,1.,f.y))*(1./9.);}}`);
// --- лампы-точки одним циклом вместо трёх копий; до кого свет не достаёт, те пропускаем (прибавляли ноль). LightProbe в игре нет, там всегда ноль
zam('lights_fragment_begin',/#pragma unroll_loop_start\s*for \( int i = 0; i < NUM_POINT_LIGHTS; i \+\+ \) \{([\s\S]*?)\}\s*#pragma unroll_loop_end/,'for(int i_=0;i_<NUM_POINT_LIGHTS;i_++){pointLight=pointLights[i_];getPointDirectLightIrradiance(pointLight,geometry,directLight);if(directLight.visible)RE_Direct(directLight,geometry,material,reflectedLight);}');
zam('lights_fragment_begin','irradiance += getLightProbeIrradiance( lightProbe, geometry );','');

// ================= СТУПЕНЬ «ВСТРОЕННАЯ ВИДЕОКАРТА» (VST.on). Те же места для вставок, внутри короче. Имена переменных прежние: на них опираются вставки соседних файлов.
if(VST.on){S.vst=1;
// свет неба без карты: карта с полной шероховатостью почти ровно ложится на эту формулу (подогнано по SCAN.env, ошибка 6%)
S.nebo='vec3 nebo_(vec3 n){float a=max(0.,dot(n,vec3(-.1405,.8680,.1896))+.3718);return vec3(.983,1.,1.027)*(.074+a*a);}\n';
C.envmap_physical_pars_fragment=C.envmap_physical_pars_fragment.replace('vec3 getLightProbeIndirectIrradiance',S.nebo+'\tvec3 getLightProbeIndirectIrradiance');
C.lights_physical_pars_fragment=`struct PhysicalMaterial{vec3 diffuseColor;float specularRoughness;vec3 specularColor;};
void RE_Direct_Physical(const in IncidentLight l,const in GeometricContext g,const in PhysicalMaterial m,inout ReflectedLight r){vec3 e=saturate(dot(g.normal,l.direction))*l.color;r.directDiffuse+=e*m.diffuseColor;
	if(m.specularRoughness<.78){vec3 h=normalize(l.direction+g.viewDir);float n=saturate(dot(g.normal,h)),k=saturate(dot(l.direction,h)),a=m.specularRoughness*m.specularRoughness,d=n*n*(a*a-1.)+1.;r.directSpecular+=e*m.specularColor*(a*a/(4.*d*d*max(.1,k*k)*(a+.5)));}}
void RE_IndirectDiffuse_Physical(const in vec3 e,const in GeometricContext g,const in PhysicalMaterial m,inout ReflectedLight r){r.indirectDiffuse+=e*RECIPROCAL_PI*m.diffuseColor;}
void RE_IndirectSpecular_Physical(const in vec3 radiance,const in vec3 e,const in vec3 c,const in GeometricContext g,const in PhysicalMaterial m,inout ReflectedLight r){r.indirectDiffuse+=e*(.96*RECIPROCAL_PI)*m.diffuseColor;
	if(m.specularRoughness<.78){vec4 q=m.specularRoughness*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);float a=min(q.x*q.x,exp2(-9.28*saturate(dot(g.normal,g.viewDir))))*q.x+q.y;r.indirectSpecular+=radiance*(m.specularColor*(-1.04*a+q.z)+1.04*a+q.w);}else r.indirectSpecular+=radiance*m.specularColor;}
float computeSpecularOcclusion(const in float n,const in float a,const in float r){return saturate(pow(n+a,exp2(-16.*r-1.))-1.+a);}
#define RE_Direct RE_Direct_Physical
#define RE_IndirectDiffuse RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular RE_IndirectSpecular_Physical
`;
C.lights_physical_fragment=`PhysicalMaterial material;material.diffuseColor=diffuseColor.rgb*(1.-metalnessFactor);material.specularRoughness=clamp(roughnessFactor,.0525,1.);material.specularColor=mix(vec3(DEFAULT_SPECULAR_COEFFICIENT),diffuseColor.rgb,metalnessFactor);`;
C.lights_physical_pars_fragment='#define DEFAULT_SPECULAR_COEFFICIENT 0.04\n'+C.lights_physical_pars_fragment;
// мигалки и стоп-сигналы: пока не горят, не считаем; бликов от них нет
C.lights_fragment_begin=`GeometricContext geometry;geometry.position=-vViewPosition;geometry.normal=normal;geometry.viewDir=(isOrthographic)?vec3(0,0,1):normalize(vViewPosition);IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	for(int i_=0;i_<NUM_POINT_LIGHTS;i_++){vec3 c_=pointLights[i_].color;if(c_.r+c_.b<=0.)continue;vec3 d_=pointLights[i_].position-geometry.position;float q_=dot(d_,d_),f_=pointLights[i_].distance;f_=max(0.,1.-q_/(f_*f_));if(f_>0.)reflectedLight.directDiffuse+=c_*material.diffuseColor*(f_*f_*f_*max(0.,dot(normal,d_)*inversesqrt(q_)));}
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	if(spotLights[0].color.r>0.){SpotLight spotLight=spotLights[0];getSpotDirectLightIrradiance(spotLight,geometry,directLight);if(directLight.visible)RE_Direct(directLight,geometry,material,reflectedLight);}
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	{DirectionalLight directionalLight=directionalLights[0];getDirectionalDirectLightIrradiance(directionalLight,geometry,directLight);
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	if(receiveShadow&&dot(normal,directLight.direction)>0.)directLight.color*=ten1_(vDirectionalShadowCoord[0].xyz);
	#endif
	RE_Direct(directLight,geometry,material,reflectedLight);}
#endif
vec3 iblIrradiance=vec3(0.),irradiance=getAmbientLightIrradiance(ambientLightColor);
#if ( NUM_HEMI_LIGHTS > 0 )
	irradiance+=getHemisphereLightIrradiance(hemisphereLights[0],geometry);
#endif
vec3 radiance=vec3(0.),clearcoatRadiance=vec3(0.);`;
// матовому хватает света неба, карту отражений читает только гладкое (стёкла, краска, лёд)
C.lights_fragment_maps=`
#if defined( USE_ENVMAP ) && defined( STANDARD )
	radiance=nebo_(inverseTransformDirection(normal,viewMatrix))*envMapIntensity;iblIrradiance+=radiance*PI;
	if(material.specularRoughness<.55)radiance=getLightProbeIndirectRadiance(geometry.viewDir,normal,material.specularRoughness,maxMipLevel);
#endif
`;
// тень: четыре точки, без веток и перевода в координаты экрана (камера тени прямая)
zam('shadowmap_pars_fragment',/float getShadow\(/,`float ten1_(vec3 p){vec2 b=directionalLightShadows[0].shadowMapSize,u=p.xy*b+.5,f=fract(u);vec4 x=vec4(u-f-.5,u-f+.5)/b.xyxy;vec2 e=abs(p.xy-.5);if(max(e.x,e.y)>.495)return 1.;p.z+=directionalLightShadows[0].shadowBias;const vec4 k=vec4(1./(256.*256.*256.),1./(256.*256.),1./256.,1.)*(255./256.);
		vec4 c=step(vec4(p.z),vec4(dot(textureLod(directionalShadowMap[0],x.xy,0.),k),dot(textureLod(directionalShadowMap[0],x.zy,0.),k),dot(textureLod(directionalShadowMap[0],x.xw,0.),k),dot(textureLod(directionalShadowMap[0],x.zw,0.),k)));c.xy=mix(c.xz,c.yw,f.x);return mix(c.x,c.y,f.y);}
	float getShadow(`);
// фары: граница, два ядра и потолок у стен прежние, цвет середины один
{const a='void getSpotDirectLightIrradiance',t=C.lights_pars_begin,i=t.indexOf(a),j=t.indexOf('#endif',i);C.lights_pars_begin=t.slice(0,i)+a+`(const in SpotLight s,const in GeometricContext g,out IncidentLight l){vec3 d=s.position-g.position;float L=length(d);d/=L;l.direction=d;l.color=vec3(0.);l.visible=false;float k=dot(d,s.direction);
		if(k>s.coneCos&&L<s.distance){vec3 u=viewMatrix[1].xyz,r=normalize(cross(u,-s.direction)),w=cross(-s.direction,r);float x=-dot(d,r),y=-dot(d,w),c=exp(-72.*(abs(x)-.115)*(abs(x)-.115)-121.*(y-.045)*(y-.045)),e=smoothstep(.035,-.025,abs(x)-.40-.35*max(0.,y+.05));
		float z=max(0.,1.-L/s.distance),n=dot(g.normal,u);z*=(.20+.50*e+.46*c)*(1.-.40*smoothstep(-.012,.03,y-.150-max(0.,-x-.02)*.24))*(1.-.50*smoothstep(-.02,-.22,y))*smoothstep(s.coneCos,s.penumbraCos,k);
		l.color=s.color*vec3(1.02,.98,.89)*z;float m=max(l.color.r,l.color.g)/mix(
#ifdef ALPHATEST
		3.4
#else
		.88
#endif
		,5.+.44*L,smoothstep(.55,.95,n));l.color*=inversesqrt(sqrt(1.+m*m*m*m));l.visible=true;}}
`+t.slice(j)}
}

// --- таблица шума и пересчёт карты отражений: рисуем один раз, как только появилась видеокарта
const rt=(w,h,o)=>{const r=new THREE.WebGLRenderTarget(w,h,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,type:THREE.HalfFloatType,generateMipmaps:false,depthBuffer:false,...o});r.texture.clone=function(){return this};return r};
const NT=rt(4096,4096,{format:THREE.RedFormat,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping}),NZ={value:NT.texture};S.noise=NT;
for(const k in THREE.ShaderLib)THREE.ShaderLib[k].uniforms.uNz=NZ;
{const sv=THREE.Material.prototype.setValues;THREE.Material.prototype.setValues=function(v){sv.call(this,v);if(this.type==='ShaderMaterial'&&this.fragmentShader&&this.fragmentShader.includes('uNz'))this.uniforms.uNz=NZ}}
function draw(R,T,fs,u){const o=R.getRenderTarget(),s=new THREE.Scene(),m=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:u||{},vertexShader:'void main(){gl_Position=vec4(position.xy*2.,0.,1.);}',fragmentShader:'precision highp float;precision highp sampler2D;\n'+fs}),q=new THREE.Mesh(new THREE.PlaneGeometry(1,1),m);q.frustumCulled=false;s.add(q);const a=R.shadowMap.enabled;R.shadowMap.enabled=false;R.setRenderTarget(T);R.render(s,new THREE.Camera());R.setRenderTarget(o);R.shadowMap.enabled=a;m.dispose();q.geometry.dispose()}
S.init=R=>{if(S.on)return;S.on=1;draw(R,NT,'float h2(vec2 p){p=mod(p,vec2(4096.));p=fract(p*vec2(.1031,.1030)+.137);p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}void main(){gl_FragColor=vec4(h2(floor(gl_FragCoord.xy)),0.,0.,1.);}')};
{const P=THREE.PMREMGenerator.prototype,f=P.fromEquirectangular;P.fromEquirectangular=function(e){const R=this._renderer;S.init(R);const a=f.call(this,e);if(a.texture.encoding!==THREE.RGBEEncoding)return a;const b=rt(a.width,a.height,{format:THREE.RGBAFormat});
  draw(R,b,'uniform sampler2D t;void main(){vec4 c=texelFetch(t,ivec2(gl_FragCoord.xy),0);gl_FragColor=vec4(c.rgb*exp2(c.a*255.-128.),1.);}',{t:{value:a.texture}});b.texture.mapping=THREE.CubeUVReflectionMapping;b.texture.encoding=THREE.LinearEncoding;S.env0=a;return b}}
return S})();
// Номера костей лежат целыми числами. Windows не умеет подать их шейдеру дробными и собирала такой вершинный шейдер второй раз, прямо посреди кадра (Снегурочка 1,4 с, Дед Мороз 0,8). Кладём сразу дробными, числа те же
if(/Windows/.test(navigator.userAgent)&&!(typeof LEGKO!=='undefined'&&LEGKO)||VST.on){const f=THREE.BufferGeometry.prototype.setAttribute;THREE.BufferGeometry.prototype.setAttribute=function(k,a){if((k==='skinIndex'||k==='aJ')&&a&&a.isBufferAttribute&&!a.isInstancedBufferAttribute&&!a.normalized&&a.array&&!(a.array instanceof Float32Array))a=new THREE.BufferAttribute(Float32Array.from(a.array),a.itemSize);return f.call(this,k,a)}}
// Ступень «встроенная видеокарта», продолжение: правка готового текста перед самой сборкой. Краску, пургу и лесной снег собирают по кускам семь файлов, а дорогие места видно только в готовом тексте.
if(VST.on&&window.WebGL2RenderingContext)(V=>{
const P=WebGL2RenderingContext.prototype,ss=P.shaderSource;V.net=[];/* что не нашлось: смотрит проверка */
// кусок целиком, от начала до закрывающей скобки
const kus=(t,h,b)=>{const i=t.indexOf(h);if(i<0){V.net.push(h.slice(0,40));return t}let j=t.indexOf('{',i),k=1;while(k&&++j<t.length){const c=t[j];if(c==='{')k++;else if(c==='}')k--}return t.slice(0,i)+b+t.slice(j+1)},
 zam=(t,a,b)=>{if(!t.includes(a)){V.net.push(a.slice(0,40));return t}return t.replace(a,()=>b)};
// Зимняя ночь, снег лежит: весь новогодний выпуск идёт так. Числа погоды пишем в шейдер земли сразу, сборщик считает их один раз. Выбрал игрок другую погоду — земля пересобирается с живыми числами
V.zn=!!(window.WebGL2RenderingContext);
let raz=0;V.zima=()=>{if(!raz&&state==='play'){raz=1;setTimeout(()=>{/* не внутри кадра: zem.js после кадра возвращает castShadow на место *//* мелочь пачками (кучки, пни, прутья) тени не даёт: в лесу на неё уходила треть карты теней */scene.traverse(o=>{if(!o.isInstancedMesh||!o.castShadow||o.lod!==undefined||o.material.alphaTest)return;const g=o.geometry;if((g.index?g.index.count:g.attributes.position.count)/3*o.instanceMatrix.count>15e3){o.castShadow=false;V.bt=(V.bt||0)+1}});for(const w of car.g.children)w.traverse(o=>{if(/^tp_(rim|steel|rubber|drum|zinc)/.test(o.name)||o.parent&&/^tp_(rim|steel|rubber|drum|zinc)/.test(o.parent.name))o.castShadow=false})},0)}
 const z=U.snow.value>.995&&U.nt.value>.995&&U.rain.value<.001;if(z===V.zn){V.zt=0;return}if(!V.zt){V.zt=performance.now();return}if(performance.now()-V.zt<400)return;V.zt=0;V.zn=z;V.smen=(V.smen||0)+1;scene.traverse(o=>{for(const m of Array.isArray(o.material)?o.material:[o.material])if(m&&m.isMeshStandardMaterial&&(m.zemlya||/^(yama|snow[A-Z])/.test(m.customProgramCacheKey()))&&m.defines.ZN_!==+z){m.defines.ZN_=+z;m.needsUpdate=true}})};
const zima=t=>{const n=U.nt.value;U.nt.value=1;const z=ZIMA.u.uZs.value.toArray(),d=ZIMA.u.uZd.value.toArray();U.nt.value=n;const v=a=>'vec4('+a.map(x=>x.toFixed(4)).join()+')';
 t=zam(t,'uniform vec4 uZs,uZd;uniform vec3 uZw;','const vec4 uZs='+v(z)+',uZd='+v(d)+';uniform vec3 uZw;');t=zam(t,'uniform float uSn,uLn;','const float uSn=1.;uniform float uLn;');t=zam(t,'uniform float uNt,uAu;','const float uNt=1.;uniform float uAu;');t=zam(t,'uWet,uRn,uGt;','uWet,uGt;const float uRn=0.;');for(const[h,b]of SNEG)t=kus(t,h,b);
 t=kus(t,'if(uNt*as*uZd.w>.01){','reflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse,vec3(dot(reflectedLight.indirectDiffuse,vec3(.25,.55,.20)))*vec3(1.015,.985,1.01),uZd.w*as*.8);');
 // блик на снегу считаем только там, где лёд или вода
 return t.split('RE_Direct(directLight,geometry,material,reflectedLight);').join('if(iz_+film>.02)RE_Direct(directLight,geometry,material,reflectedLight);else reflectedLight.directDiffuse+=directLight.color*max(0.,dot(normal,directLight.direction))*material.diffuseColor;')};
// свет на снегу земли: та же правка цвета, что у полной (base.js snMax_, snLit_), но ручки зимы уже перемножены
const SNEG=[['vec3 snMax_(',`vec3 snMax_(vec3 d,float al,float h,float k){float e=max(d.r,max(d.g,d.b))/max(al,.05),x=e*1.087;x*=x;return d*mix(1.,(1.+((clamp(h,.28,.8)-.5)*1.3-.035)*smoothstep(.15,1.,e))*inversesqrt(sqrt(1.+x*x)),k);}`],
 ['void snLit_(',`void snLit_(inout vec3 d,inout vec3 i,float k,float h){float g=1.-clamp((d.r-d.b)/(d.r+1e-4)*3.3,0.,1.)*clamp(d.g/(i.g+d.g+1e-4)*1.7,0.,1.);d=mix(d,vec3(dot(d,vec3(.25,.6,.15))),.42*k*clamp((d.b-d.r)/(d.b+1e-4)*1.7,0.,1.));
 i=mix(i,vec3(dot(i,vec3(.25,.55,.20)))*vec3(1.015,.985,1.01),.30*k*g)*mix(vec3(1.),mix(vec3(1.),uZw,g*.9)*mix(vec3(.833,.973,1.156),vec3(1.258,1.321,1.343),smoothstep(.2,.74,h))*mix(vec3(1.),vec3(.928,1.045,1.007),uAu),k);vec3 t=d+i;d.g+=max(0.,min(t.r,t.b)-t.g)*.85*k;}`]];
// пурга вдали: три шага вместо четырёх, клочья одной выборкой на луч, пелена в воздухе не считается
const PURG=`vec3 kray_(vec3 c,vec3 ro,vec3 d,float L,float sk){if(kP.x<=0.||L<kP.y)return c;
 float mx=max(max(c.r,c.g),c.b*.72)+1e-4;vec3 ex=mix(c*max(1.-max(.26,kC.b*2.2)/mx,0.),max(c-kC*1.25-.012,0.),sk);c-=ex;
 vec3 e=ro+d*145.;vec4 n=texture2D(kN,vec2(e.z+e.x*.6,(e.y-ro.y+3.)*1.7)*.0062+kW.xy);float a=kP.y,st=(min(L,a+400.)-a)*.33333,j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),T=1.,w=0.,m=0.,up=1./mix(5.,24.,smoothstep(.3,.75,n.x)),q=n.z*.55+n.y*.35;
 for(int i=0;i<3;i++){float t=a+st*(float(i)+j);vec3 p=ro+d*t;vec4 k=textureLod(kT,vec2((p.z+220.)/5600.,.5),0.);float u=abs(p.x-k.x),h=p.y-k.y,g=exp(-max(h,0.)*.08);
  float s=(max(smoothstep(k.z,k.z+92.,u)+.6*smoothstep(170.,230.,u),k.w)+.34*smoothstep(kP.z*.33,kP.z*.92,t)*g)*exp(-max(h-3.,0.)*up)*mix(1.,.45+1.1*n.y,smoothstep(-2.,9.,h))*.115,o=T*(1.-exp(-s*st*kP.x));m+=o*(q+.75*g);w+=o;T-=o;}
 if(kM.w>0.&&sk<.5){vec3 q=ro+d*L-kM.xyz;w*=1.-.86*smoothstep(1.,.8,length(q.xz)/kM.w)*smoothstep(.0,.34,q.y/kM.w);}
 float g=1.;if(w>.02&&kW.w>.02)g=1.+(.75*smoothstep(.34,.72,texture2D(kN,vec2((e.x*.9+e.z)*.0085+e.y*.0110,e.y*.0085)+vec2(kW.x*2.2,kW.y*1.6)).z)-.36)*exp(-max(d.y,0.)*3.)+.26*exp(-abs(d.y+.01)*10.);
 return mix(c,kC*mix(1.,g*(.45+.95*m/max(w,.001)),kW.w),w)+ex*(1.-.35*w*w);}`;
// отражения в лаке: небо, лес стеной, снег, тёплые окна и ближняя нить гирлянды. Без шума и второй нити
const OTR=`vec3 vRefl(vec3 P,vec3 R,float b){vec3 c=mix(uVh,uVk,smoothstep(.0,.5+.35*uVn.x,R.y));
 float xc=P.x-uVr.x-(P.z-uVr.w)*uVr.y,sx=R.x<0.?-1.:1.,ax=max(abs(R.x),.02),t=min((11.-sx*xc)/ax,140.),yy=P.y+R.y*t-uVr.z,fd=exp(-t*.016);
 c=mix(c,uVf,(sx>0.?uVt.x:uVt.y)*fd*smoothstep(7.5+b*6.,6.-b*6.,yy));
 if(uVt.w>.01&&abs(yy-1.75)<1.4){float z=(P.z+R.z*t)/7.3+sx*.21;vec2 a=abs(vec2(fract(z)*7.3-3.6,yy-1.75))-.62;c+=vec3(3.0,1.5,.48)*.85*(1.-smoothstep(-.25,.30+b*2.,max(a.x,a.y)))*uVt.w*fd*step(.35,h2(vec2(floor(z),3.+sx)));}
 c=mix(uVg*1.12,c,smoothstep(-.04-b,.03+b,R.y));
 if(uVt.z>.01&&R.y>.02){float t2=(8.9-sx*xc)/ax;if(t2>0.&&t2<70.){vec3 g=P+R*t2;float s=fract((g.z-uVz.y)/60.);c+=vStr(g.z/.75,.75,g.y-uVr.z-6.6+6.4*s*(1.-s),.13+b+t2*.012,0.)*uVt.z*exp(-t2*.03);}}
 return c;}`;
const LAK=[ ['if(vd_<9.&&z_>0.)normal=vBump(','if(false)normal=vBump('],['dn_=vn(w_*vec2(9.,13.))*.42+vn(w_*vec2(31.,37.)+9.)*.36+vn(w_*83.)*.22;','dn_=vn(w_*vec2(13.,17.));'],['if(vd_<6.5&&kc_.x>0.)','if(false)']];
V.tekst=t=>{if(!t.includes('gl_FragColor')&&!t.includes('kray_('))return t;const n=V.net.length;
 if(t.includes('#define ZEMLYA_')&&V.zn)t=zima(t);
 if(t.includes('float tc_=smoothstep(.015,.07,abs(vCt.x))')){/* своя колея в лесу: без зерна на стенках */t=zam(t,'vec4 Lb_=snL_(vW.xz,1.);','vec4 Lb_=vec4((f_.xy*2.-1.)*.8,f_.z,f_.w);');t=kus(t,'{float wn_=vn(','');t=zam(t,'vec2 cr_=vec2(vn(p*13.),vn(p*13.+5.))-.5+(vec2(vn(p*29.),vn(p*29.+5.))-.5)*.6;','vec2 cr_=(f_.xy-.5)*1.4;')}
 if(t.includes('vec3 kray_('))t=kus(t,'vec3 kray_(',PURG);
 if(t.includes('vec3 vRefl('))t=kus(t,'vec3 vRefl(',OTR).replace('for(int i=0;i<10;i++){if(float(i)>=uLn)break;vec3 d=uLp[i].xyz-P;','for(int i=1;i<4;i++){if(float(i)>=uLn)break;vec3 d=uLp[i].xyz-P;');/* нулевая — своя фара */
 if(t.includes('float nkA=dc.a*max(pm.r,bl)')){t=kus(t,'if(fd>0.){vec3 n=','');t=kus(t,'if(uNk.x>.5&&nkV<8.){float H','')}
 t=t.replace('float dn=fb(vL.zy*5.+vL.x*3.)*.6+fb(vL.zy*19.+vL.x*7.)*.4;','float dn=vn(vL.zy*7.+vL.x*3.)*.55+vn(vL.zy*31.+vL.x*7.)*.45;');
 if(t.includes('float vs_=0.;if(uVq>.5)'))for(const[a,b]of LAK)if(t.includes(a))t=t.replace(a,()=>b);
 return t};
// Одна программа на штуку и на пачку. Пачка (InstancedMesh) и одиночный предмет той же краски просили две программы, разница в них одна строчка, а Windows собирала обе целиком (27 лишних). Теперь текст один, с матрицей штуки; одиночному предмету видеокарта подставляет единичную: у выключенного атрибута она берёт постоянное число.
// Не трогаем тех, кто сам спрашивает про пачку (листва), скелеты и лица
const IM_=/\binstanceMatrix\b/g,UI_=/\bUSE_INSTANCING\b/g,sk_=(t,r)=>(t.match(r)||[]).length,CK=['defaultnormal_vertex','project_vertex','worldpos_vertex'].map(k=>THREE.ShaderChunk[k]).map(t=>[t,sk_(t,IM_),sk_(t,UI_)]),VT='#define VERTEX_TEXTURES\n',PV=new WeakMap(),SV=new WeakMap(),CV=new WeakSet();
const odna=t=>{if(!t.includes('gl_Position')||!t.includes(VT)||/#define (USE_SKINNING|USE_MORPHTARGETS)\b/.test(t))return 0;const own=t.includes('#define USE_INSTANCING\n');let m=1,u=1+own;for(const[c,a,b]of CK)if(t.includes(c)){m+=a;u+=b}/* три места самого three.js и объявление; больше — значит, краска спрашивает сама */return m>1&&sk_(t,IM_)===m&&sk_(t,UI_)===u?1+own:0};
V.ved=t=>odna(t)===1?t.replace(VT,()=>'#define USE_INSTANCING\n'+VT):t;
P.shaderSource=function(s,t){const k=odna(t);if(k)SV.set(s,1);ss.call(this,s,V.tekst(k===1?V.ved(t):t))};
{const at=P.attachShader,li=P.linkProgram;P.attachShader=function(p,s){if(SV.has(s))PV.set(p,1);at.call(this,p,s)};P.linkProgram=function(p){if(PV.has(p)){this.bindAttribLocation(p,12,'instanceMatrix');if(!CV.has(this)){CV.add(this);for(let i=0;i<4;i++)this.vertexAttrib4f(12+i,+(i===0),+(i===1),+(i===2),+(i===3))}}li.call(this,p)}}
Object.defineProperty(THREE.Object3D.prototype,'instanceMatrix',{value:{},writable:true,configurable:true});/* three.js ищет по нему буфер, не находит и оставляет постоянное число */
// Подогрев. Пока процессор готовит кадр (6–9 мс), видеокарта Intel стоит, и драйвер считает, что ей нечего делать: сбрасывает частоту вдвое. Замер на UHD 630: 580 МГц вместо 1300, 25 кадров вместо 47 на той же картинке.
// Поэтому в начале кадра даём ей пустой счёт, короче нашей работы процессора: он ложится в простой и кадр не удлиняет. Тем же счётом меряем частоту: не помогло за пять секунд — выключаем. Кадр и так лёгкий (60) — тоже.
const T=V.tp={on:0,js:7,raw:.03,s:0,s0:0,best:1e9,blok:0,k:1,t:0,n:0,leg:0,byl:0,can:/intel/i.test(V.imya)};let Q=null,X=null,sc=null,rt=null,mt=null,cm=null;
const schet=(u,z)=>{const g=R.getContext();if(!sc){X=g.getExtension('EXT_disjoint_timer_query_webgl2');mt=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{n:{value:200}},vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform int n;void main(){vec4 a=gl_FragCoord.xyxy*.013;for(int i=0;i<n;i++)a=fract(a*a.yzwx+a.wxyz*.731+.19)*1.7;gl_FragColor=a;}'});const m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),mt);m.frustumCulled=false;sc=new THREE.Scene();sc.add(m);cm=new THREE.Camera();rt=new THREE.WebGLRenderTarget(256,256,{depthBuffer:false})}
 z=z&&X&&!Q;const e=R.shadowMap.enabled,o=R.getRenderTarget();mt.uniforms.n.value=200*u;R.shadowMap.enabled=false;let q=null;if(z){q=g.createQuery();g.beginQuery(X.TIME_ELAPSED_EXT,q)}R.setRenderTarget(rt);R.render(sc,cm);R.setRenderTarget(o);if(q){g.endQuery(X.TIME_ELAPSED_EXT);Q={q,u,on:T.on}}R.shadowMap.enabled=e;g.flush()};
V.tepl=raw=>{if(!T.can||raw>.5)return;const a=performance.now(),g=R.getContext();Promise.resolve().then(()=>{T.js+=(Math.min(30,performance.now()-a)-T.js)*.05});T.raw+=(raw-T.raw)*.05;T.t+=raw;T.n++;
 if(Q&&g.getQueryParameter(Q.q,g.QUERY_RESULT_AVAILABLE)){const v=g.getQueryParameter(Q.q,g.QUERY_RESULT)/1e6/Q.u;if(!g.getParameter(X.GPU_DISJOINT_EXT)&&v>.02&&Q.on===T.on){T.s=T.s?T.s+(v-T.s)*.3:v;T.best=Math.min(T.best,v)}g.deleteQuery(Q.q);Q=null}
 if(!T.on){if(T.n%20===0)schet(1,1);if(T.t>1.5&&T.raw>.0185&&a>T.blok&&(!T.byl||sc&&!X||T.s>T.best*1.12)){T.on=T.byl=1;T.s0=T.s;T.s=T.t=T.leg=0}return}
 schet(Math.max(1,Math.min(5,Math.round(T.js/2.2))),T.n%12===0);
 if(X&&T.s0&&T.t>5&&T.s){if(T.s>T.s0*.93){T.on=0;if(T.s0>T.best*1.12){T.blok=a+6e4*T.k;T.k=Math.min(8,T.k*2)}T.t=T.s=0;return}T.s0=0/* помогло */}
 T.leg=T.raw<.0172?T.leg+raw:0;if(T.leg>8)T.on=T.t=T.s=0};
})(VST);
