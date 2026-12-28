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
