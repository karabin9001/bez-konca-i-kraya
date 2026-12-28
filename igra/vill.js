// Тёплая деревня: ночью в старых домах горят окна, на снегу под ними лежит свет. window.VILL
window.VILL=(()=>{
const V={k:1};let pm=null;
V.init=()=>{if(!window.PROPS)return;
  pm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-8,uniforms:{k:{value:0},fd:{value:.004}},
    vertexShader:'attribute float a;varying float q,d;void main(){q=a;vec4 v=modelViewMatrix*vec4(position,1.);d=-v.z;gl_Position=projectionMatrix*v;}',
    fragmentShader:'uniform float k,fd;varying float q,d;void main(){gl_FragColor=vec4(vec3(1.,.50,.17)*(q*q*k*exp(-d*d*fd*fd)),1.);}'});
  for(const c of chunks)for(const g of c.props||[])if(/^(dacha|izba)/.test(g.name))pool(c,g);flush()};
// тридцать три лужицы шли тридцатью тремя вызовами: складываем соседние в общие сетки, рисуются те же треугольники
const BK=new Map(),PL=[];function flush(){for(const[k,L]of BK){const P=[],A=[],I=[];for(const[p,a,i]of L){const b=A.length;for(const x of p)P.push(x);for(const x of a)A.push(x);for(const x of i)I.push(x+b)}const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('a',new THREE.Float32BufferAttribute(A,1));G.setIndex(I);const o=new THREE.Mesh(G,pm);o.name='poolLight';o.renderOrder=1;scene_.add(o);PL.push({o,z:(k+.5)*160})}pm.side=THREE.DoubleSide;BK.clear()}
// пятно света лежит по рельефу перед окнами, к дороге от дома
function pool(c,g){const s=g.position.z,u=g.position.x-cx(s),sd=Math.sign(u),P=[],A=[],I=[],nx=14,nz=12;
  for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){const a=i/nx*2-1,b=j/nz,z=s+a*8.5,uu=u-sd*(3.2+b*11),e=Math.max(0,1-Math.hypot(a*(1.15-.25*b),Math.max(0,b-.12)/.88));P.push(cx(z)+uu,height(cx(z)+uu,z)+.17,z);A.push(e*(.86+.14*Math.cos(a*9)))}
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const a=i*(nz+1)+j,b=a+nz+1;I.push(a,a+1,b,b,a+1,b+1)}
  const k=Math.floor(s/160);(BK.get(k)||BK.set(k,[]).get(k)).push([P,A,I])}
V.step=()=>{if(!pm)return;const n=sst(.12,.7,WX.nt)*V.k;PROPS.winG.value=n*1.5;pm.uniforms.k.value=n*lerp(.08,.85,WX.snow);pm.uniforms.fd.value=scene_.fog.density;const z=cam.position.z;for(const q of PL)q.o.visible=n>.002&&Math.abs(q.z-z)<530};
return V})();
