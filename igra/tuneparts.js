// Тюнинг Кочки: силовые бамперы, шноркель, расширители арок, люстра, экспедиционный багажник, два комплекта колёс.
// TUNEPARTS.make(car.M) → {bumper,snorkel,flares,lampbar,rack,wheels:{mud:{L,R},alloy:{L,R}}}. Всё собирается один раз и кэшируется.
// Группы стоят в осях машины: car.g.add(part). Колесо: ось вдоль x через ноль, L смотрит наружу в +x; на вторую ось — L.clone() (геометрия общая).
const TUNEPARTS=(()=>{
  const V=(x,y,z)=>new THREE.Vector3(x,y,z),PI=Math.PI,mix=(a,b,t)=>a+(b-a)*t,cl=(x,a,b)=>Math.max(a,Math.min(b,x));

  // --- сеточник -----------------------------------------------------------------------------------
  const tris=a=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(a),3));return g};
  // нормали: грани с изломом меньше deg сглажены, большая грань весит больше — фаска читается как скругление
  function soft(g,deg=50){if(g.index)g=g.toNonIndexed();const p=g.attributes.position.array,n=p.length/9,K=Math.cos(deg*PI/180),keep=[];
    for(let i=0;i<n;i++){const o=i*9,ax=p[o+3]-p[o],ay=p[o+4]-p[o+1],az=p[o+5]-p[o+2],bx=p[o+6]-p[o],by=p[o+7]-p[o+1],bz=p[o+8]-p[o+2],x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx,l=Math.hypot(x,y,z);if(l>1e-10)keep.push([o,x,y,z,x/l,y/l,z/l])}
    const P=new Float32Array(keep.length*9),N=new Float32Array(keep.length*9),H=new Map(),key=o=>Math.round(p[o]*2e4)+'_'+Math.round(p[o+1]*2e4)+'_'+Math.round(p[o+2]*2e4);
    for(const f of keep)for(let k=0;k<3;k++){const q=key(f[0]+k*3);let a=H.get(q);if(!a)H.set(q,a=[]);a.push(f)}
    keep.forEach((f,i)=>{for(let k=0;k<3;k++){let x=0,y=0,z=0;for(const e of H.get(key(f[0]+k*3)))if(e[4]*f[4]+e[5]*f[5]+e[6]*f[6]>K){x+=e[1];y+=e[2];z+=e[3]}const l=Math.hypot(x,y,z)||1,o=i*9+k*3;for(let c=0;c<3;c++)P[o+c]=p[f[0]+k*3+c];N[o]=x/l;N[o+1]=y/l;N[o+2]=z/l}});
    const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.BufferAttribute(P,3));r.setAttribute('normal',new THREE.BufferAttribute(N,3));return r}
  // замкнутая сетка смотрит наружу: знак объёма
  const out=a=>{let v=0;for(let i=0;i<a.length;i+=9)v+=a[i]*(a[i+4]*a[i+8]-a[i+5]*a[i+7])-a[i+1]*(a[i+3]*a[i+8]-a[i+5]*a[i+6])+a[i+2]*(a[i+3]*a[i+7]-a[i+4]*a[i+6]);if(v<0)for(let i=0;i<a.length;i+=9)for(let c=0;c<3;c++){const t=a[i+3+c];a[i+3+c]=a[i+6+c];a[i+6+c]=t}return a};
  const uv=(g,s=3)=>{const p=g.attributes.position.array,n=g.attributes.normal.array,m=p.length/3,u=new Float32Array(m*2);for(let i=0;i<m;i++){const j=i-i%3;let a=0,b=0,c=0;for(let k=0;k<3;k++){a+=n[(j+k)*3];b+=n[(j+k)*3+1];c+=n[(j+k)*3+2]}a=Math.abs(a);b=Math.abs(b);c=Math.abs(c);const x=p[i*3],y=p[i*3+1],z=p[i*3+2];u[i*2]=(a>b&&a>c?z:x)*s;u[i*2+1]=(b>a&&b>c?z:y)*s}g.setAttribute('uv',new THREE.BufferAttribute(u,2));return g};
  const at=(g,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);if(rz)g.rotateZ(rz);return g.translate(x,y,z)};
  const mir=g=>{const r=g.clone();for(const k of['position','normal']){const a=r.attributes[k].array;for(let i=0;i<a.length;i+=9){for(let c=0;c<3;c++){const t=a[i+3+c];a[i+3+c]=a[i+6+c];a[i+6+c]=t}for(let c=0;c<9;c+=3)a[i+c]*=-1}}if(r.attributes.uv){r.deleteAttribute('uv');uv(r)}return r};
  // сечения rings — массивы точек одной длины; концы закрыты
  function loft(rings,deg=50,caps=true,open=false){const a=[],T=(p,q,r)=>a.push(p.x,p.y,p.z,q.x,q.y,q.z,r.x,r.y,r.z),n=rings[0].length;
    for(let i=0;i+1<rings.length;i++)for(let j=0;j<(open?n-1:n);j++){const k=(j+1)%n,A=rings[i][j],B=rings[i][k],C=rings[i+1][k],D=rings[i+1][j];T(A,B,C);T(A,C,D)}
    if(caps)for(const[r,s]of[[rings[0],1],[rings[rings.length-1],0]]){const c=V(0,0,0);for(const p of r)c.addScaledVector(p,1/n);for(let j=0;j<n;j++)s?T(c,r[(j+1)%n],r[j]):T(c,r[j],r[(j+1)%n])}
    return soft(tris(out(a)),deg)}
  // брусок с фаской
  function box(w,h,d,c=.004){if(!c)return soft(new THREE.BoxGeometry(w,h,d),30);const S=[w/2,h/2,d/2],a=[];c=Math.min(c,S[0]*.9,S[1]*.9,S[2]*.9);const P=(s,f)=>{const v=[0,0,0];for(let i=0;i<3;i++)v[i]=s[i]*(i===f?S[i]:S[i]-c);return v},T=(p,q,r)=>{const m=[0,1,2].map(i=>p[i]+q[i]+r[i]),n=[(q[1]-p[1])*(r[2]-p[2])-(q[2]-p[2])*(r[1]-p[1]),(q[2]-p[2])*(r[0]-p[0])-(q[0]-p[0])*(r[2]-p[2]),(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])];n[0]*m[0]+n[1]*m[1]+n[2]*m[2]>0?a.push(...p,...q,...r):a.push(...p,...r,...q)},Q=(p,q,r,s)=>{T(p,q,r);T(p,r,s)};
    for(let f=0;f<3;f++){const u=(f+1)%3,v=(f+2)%3,s=(i,j,k)=>{const t=[0,0,0];t[f]=i;t[u]=j;t[v]=k;return t};
      for(const i of[-1,1]){Q(P(s(i,-1,-1),f),P(s(i,1,-1),f),P(s(i,1,1),f),P(s(i,-1,1),f));for(const j of[-1,1])Q(P(s(i,j,-1),f),P(s(i,j,1),f),P(s(i,j,1),u),P(s(i,j,-1),u))}}
    for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1])T(P([x,y,z],0),P([x,y,z],1),P([x,y,z],2));return soft(tris(a),50)}
  // тело вращения вокруг оси x: профиль [x,r]; рост x — поверхность смотрит от оси, убывание — к оси
  function rev(pr,seg=24,deg=40){const a=[],P=(i,j)=>{const t=(j%seg)/seg*2*PI;return[pr[i][0],pr[i][1]*Math.cos(t),pr[i][1]*Math.sin(t)]};for(let i=0;i+1<pr.length;i++)for(let j=0;j<seg;j++){const A=P(i,j),B=P(i,j+1),C=P(i+1,j+1),D=P(i+1,j);if(pr[i][1]>1e-6)a.push(...A,...B,...C);if(pr[i+1][1]>1e-6)a.push(...A,...C,...D)}return soft(tris(a),deg)}
  // труба по ломаной со скруглёнными гибами
  function pipe(pts,r,o={}){const{f=.05,n=5,seg=10,closed=false}=o,L=pts.map(p=>V(...p)),c=[],m=L.length;
    for(let i=0;i<m;i++){if(!closed&&(i===0||i===m-1)){c.push(L[i]);continue}const p=L[(i+m-1)%m],q=L[i],s=L[(i+1)%m],a=p.clone().sub(q),b=s.clone().sub(q),k=Math.min(f,a.length()*.48,b.length()*.48);a.setLength(k).add(q);b.setLength(k).add(q);for(let j=0;j<=n;j++){const t=j/n;c.push(a.clone().multiplyScalar((1-t)*(1-t)).addScaledVector(q,2*t*(1-t)).addScaledVector(b,t*t))}}
    if(closed)c.push(c[0].clone());const R=[];let u=null;const N=c.length;for(let i=0;i<N;i++){const t=c[Math.min(i+1,N-1)].clone().sub(c[Math.max(i-1,0)]);if(closed&&(i===0||i===N-1))t.copy(c[1]).sub(c[N-2]);t.normalize();if(!u)u=Math.abs(t.y)<.9?V(0,1,0):V(1,0,0);u.addScaledVector(t,-u.dot(t)).normalize();const w=V(0,0,0).crossVectors(t,u),ring=(k,d)=>{const a=[];for(let j=0;j<seg;j++){const A=j/seg*2*PI;a.push(c[i].clone().addScaledVector(t,d).addScaledVector(u,Math.cos(A)*r*k).addScaledVector(w,Math.sin(A)*r*k))}return a};
      if(!closed&&i===0)R.push(ring(.7,-r*.3));R.push(ring(1,0));if(!closed&&i===N-1)R.push(ring(.7,r*.3))}return loft(R,55,!closed)}
  // листовая деталь: контур и отверстия в плоскости xy, толщина по z
  function sheet(sh,d,b=.0015,cs=6){return soft(new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:1,curveSegments:cs}).translate(0,0,-d/2),50)}
  const poly=(...p)=>{const s=new THREE.Shape();p.forEach((q,i)=>i?s.lineTo(...q):s.moveTo(...q));s.closePath();return s};
  const rrect=(P,x,y,w,h,r)=>{w/=2;h/=2;P.moveTo(x-w+r,y-h);P.lineTo(x+w-r,y-h);P.absarc(x+w-r,y-h+r,r,-PI/2,0);P.lineTo(x+w,y+h-r);P.absarc(x+w-r,y+h-r,r,0,PI/2);P.lineTo(x-w+r,y+h);P.absarc(x-w+r,y+h-r,r,PI/2,PI);P.lineTo(x-w,y-h+r);P.absarc(x-w+r,y-h+r,r,PI,PI*1.5);return P};
  const hole=(s,x,y,r)=>{const h=new THREE.Path();h.absarc(x,y,r,0,2*PI,true);s.holes.push(h)};
  // из оси x в направление d
  const aim=(g,p,d)=>{g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(1,0,0),V(...d).normalize())));return g.translate(...p)};
  // круг и скруглённый прямоугольник точками без повтора: ровные отверстия без зазубрины на стыке
  const ring=(x,y,r,n)=>[...Array(n)].map((_,i)=>[x+Math.cos(i/n*2*PI)*r,y+Math.sin(i/n*2*PI)*r]),rr=(x,y,w,h,q,n=3)=>{const a=[];for(let k=0;k<4;k++){const cx=x+(k===0||k===3?1:-1)*(w/2-q),cy=y+(k<2?1:-1)*(h/2-q);for(let i=0;i<=n;i++){const t=(k+i/n)*PI/2;a.push([cx+Math.cos(t)*q,cy+Math.sin(t)*q])}}return a},cut=(s,p)=>{const h=new THREE.Path();p.slice().reverse().forEach((q,i)=>i?h.lineTo(...q):h.moveTo(...q));s.holes.push(h);return s};
  // сварной валик вокруг трубы радиуса r, ось y
  const weld=(x,y,z,r)=>at(rev([[-.002,r+.0065],[.002,r+.0060],[.0055,r+.0035],[.0085,r-.001]],14,60),x,y,z,0,0,PI/2);
  const nut=(r,h)=>rev([[0,r],[h*.8,r],[h,r*.8],[h,0]],6,35),bolt=(r=.009,w=true)=>w?[rev([[0,r*1.8],[r*.32,r*1.6],[r*.32,r*.8]],7),nut(r,r*1.15).translate(r*.3,0,0)]:[nut(r,r)];

  // --- материалы ----------------------------------------------------------------------------------
  let MT=null;
  function mats(M){if(MT)return MT;let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
    const rep=t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;return t},D=(m,k='black')=>{const s=M[k];if(s){m.onBeforeCompile=s.onBeforeCompile;m.customProgramCacheKey=s.customProgramCacheKey}return m},
      // на колесе грязь лежит ровно по кругу, а не по высоте кузова
      DW=m=>{const s=M.black;if(s){m.onBeforeCompile=q=>{s.onBeforeCompile(q);q.fragmentShader=q.fragmentShader.replace('1.-smoothstep(-.25,.95,vL.y)','.8')};m.customProgramCacheKey=()=>'tpw'+s.customProgramCacheKey()}return m};
    // порошковая краска: мелкая шагрень, потёртости, царапины
    const pc=rep(canvasTex(512,512,(c,w,h)=>{const I=c.createImageData(w,h);for(let i=0;i<w*h;i++){const v=158+rn()*46;I.data[i*4]=I.data[i*4+1]=I.data[i*4+2]=v;I.data[i*4+3]=255}c.putImageData(I,0,0);c.globalAlpha=.5;c.drawImage(c.canvas,1,1);c.globalAlpha=1;
      for(let i=0;i<60;i++){const x=rn()*w,y=rn()*h,r=20+rn()*70,g=c.createRadialGradient(x,y,0,x,y,r),d=rn()<.5;g.addColorStop(0,d?'rgba(235,235,235,.28)':'rgba(105,105,105,.28)');g.addColorStop(1,d?'rgba(235,235,235,0)':'rgba(105,105,105,0)');c.fillStyle=g;c.fillRect(0,0,w,h)}
      for(let i=0;i<70;i++){c.strokeStyle=`rgba(${rn()<.6?'90,90,90':'240,240,240'},${.15+rn()*.35})`;c.lineWidth=.6+rn();const x=rn()*w,y=rn()*h,a=rn()*6.3,l=8+rn()*60;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);c.stroke()}},false));
    const wood=rep(canvasTex(128,256,(c,w,h)=>{c.fillStyle='#a07a4a';c.fillRect(0,0,w,h);for(let i=0;i<150;i++){c.fillStyle=`rgba(${i%3?70:205},${i%3?44:165},${i%3?20:110},${.04+rn()*.14})`;c.fillRect(rn()*w,0,1+rn()*2.5,h)}for(let i=0;i<40;i++){c.fillStyle=`rgba(40,28,16,${.05+rn()*.12})`;c.fillRect(rn()*w,rn()*h,4+rn()*18,10+rn()*50)}}));
    // сэнд-трак: грязь вокруг отверстий и у зацепов; штык лопаты: старая краска, внизу стёртый до металла край
    const trk=canvasTex(1024,256,(c,w,h)=>{c.fillStyle='#a9aba8';c.fillRect(0,0,w,h);const X=z=>(z/1.14+.5)*w,Y=y=>(.5-y/.265)*h,blot=(x,y,r,a)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(74,56,36,${a})`);g.addColorStop(1,'rgba(74,56,36,0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)};
      for(let i=0;i<130;i++)blot(rn()*w,Math.pow(rn(),.6)*h,14+rn()*46,.10+rn()*.22);for(let i=0;i<10;i++)for(let j=0;j<3;j++)for(let k=0;k<5;k++)blot(X(-.495+i*.110)+(rn()-.5)*76,Y(-.080+j*.080)+20+rn()*14,12+rn()*16,.16+rn()*.22);for(let i=0;i<9;i++)for(const s of[-1,1]){c.fillStyle='rgba(58,44,30,.5)';c.fillRect(X(-.440+i*.110)+s*8-2.5,Y(.110),5,Y(-.110)-Y(.110))}
      for(let i=0;i<120;i++){c.strokeStyle=`rgba(${rn()<.5?'225,226,222':'60,58,54'},${.12+rn()*.25})`;c.lineWidth=.7+rn();const x=rn()*w,y=rn()*h;c.beginPath();c.moveTo(x,y);c.lineTo(x+(rn()-.5)*90,y+(rn()-.5)*16);c.stroke()}});
    const spd=canvasTex(256,256,(c,w,h)=>{c.fillStyle='#4b4f4c';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){const u=x/w*2-1,v=y/h,e=v-.70+.42*u*u+(rn()-.5)*.07+.035*Math.sin(x*.11)*Math.sin(x*.043+1);if(e>0){c.fillStyle=`rgba(176,176,170,${Math.min(.9,e*4)})`;c.fillRect(x,y,2,2)}}
      for(let i=0;i<60;i++){const x=rn()*w,y=rn()*h*.75,q=5+rn()*24,g=c.createRadialGradient(x,y,0,x,y,q);g.addColorStop(0,`rgba(${rn()<.5?'96,62,36':'70,54,38'},${.2+rn()*.4})`);g.addColorStop(1,'rgba(80,56,36,0)');c.fillStyle=g;c.fillRect(x-q,y-q,q*2,q*2)}for(let i=0;i<110;i++){c.strokeStyle=`rgba(${rn()<.6?'190,190,184':'40,38,34'},${.12+rn()*.3})`;c.lineWidth=.5+rn();const x=rn()*w,y=rn()*h,l=10+rn()*50;c.beginPath();c.moveTo(x,y);c.lineTo(x+(rn()-.5)*10,y+l);c.stroke()}});
    // номер общий с кузовом (M.plate), чтобы меняться вместе с ним; свой рисуем, только если общего нет
    const plate=()=>canvasTex(256,64,(c,w,h)=>{c.fillStyle='#e6e6e0';c.fillRect(0,0,w,h);c.strokeStyle='#111';c.lineWidth=4;c.strokeRect(4,4,w-8,h-8);c.fillStyle='#111';c.font='800 46px "Sofia Sans Extra Condensed","Arial Narrow",sans-serif';c.textAlign='center';c.fillText('К 031 ОТ',104,48);c.font='800 34px "Sofia Sans Extra Condensed","Arial Narrow",sans-serif';c.fillText('50',218,40);c.fillRect(184,6,3,52)});
    return MT={
      steel:D(std({color:0x1d1f21,roughness:.72,metalness:.45,roughnessMap:pc,bumpMap:pc,bumpScale:.0011})),
      rubber:D(std({color:0x141516,roughness:1,metalness:0,roughnessMap:pc,bumpMap:pc,bumpScale:.0009})),
      zinc:D(std({color:0xa3a5a4,roughness:.55,metalness:.85,roughnessMap:pc})),
      red:D(std({color:0x8e1b10,roughness:.62,metalness:.1,roughnessMap:pc})),
      alu:D(std({color:0x8d9192,roughness:.62,metalness:.88,roughnessMap:pc,bumpMap:pc,bumpScale:.0008})),
      wood:D(std({map:wood,roughness:.75})),
      plate:M.plate||D(std({map:plate(),roughness:.5})),
      track:D(std({map:trk,color:0x9a9d9c,roughness:.80,metalness:.45,bumpMap:pc,bumpScale:.0006})),
      blade:D(std({map:spd,roughness:.58,metalness:.55,bumpMap:pc,bumpScale:.0007})),
      oxide:D(std({color:0x431a13,roughness:.86,metalness:.15,roughnessMap:pc,bumpMap:pc,bumpScale:.0012})),
      drum:DW(std({color:0x211e1c,roughness:.9,metalness:.35,roughnessMap:pc})),
      refl:D(std({color:0xa80c08,roughness:.18,metalness:.1,emissive:0x300000,emissiveIntensity:.4})),
      lamp:M.lamp,
      tyre:D(std({color:0x161718,roughness:1,metalness:0,roughnessMap:pc,bumpMap:pc,bumpScale:.0009}),'wheel'),
      // литые буквы на боковине: рисуются тем же шейдером, что доски (карта без прозрачности), новой программы нет
      let:D(std({map:canvasTex(1024,128,(c,w,h)=>{c.fillStyle='#1b1c1e';c.fillRect(0,0,w,h);for(let i=0;i<900;i++){c.fillStyle=`rgba(${rn()<.5?'60,62,66':'8,8,9'},${.10+rn()*.2})`;c.fillRect(rn()*w,rn()*h,2+rn()*10,1+rn()*2)}
        c.fillStyle='#0c0d0e';c.fillRect(0,4,w,3);c.fillRect(0,h-8,w,3);c.textBaseline='middle';c.lineJoin='round';const T=(t,x,y,f,col,W)=>{c.save();c.translate(x,y);c.scale(1,1.3);c.font=f;const k=W/c.measureText(t).width;c.scale(k,1);c.lineWidth=7;c.strokeStyle='#08090a';c.strokeText(t,0,0);c.fillStyle=col;c.fillText(t,0,0);c.restore()};
        T('ДЕДУШКИНА',26,66,'900 74px "Arial Black",Arial,sans-serif','#cfc8b8',560);T('ОБОЧИНА',650,46,'900 42px "Arial Black",Arial,sans-serif','#c08a2a',330);T('БЕЗ КРАЯ 4×4',650,92,'700 30px "DIN Condensed","Arial Narrow",Arial,sans-serif','#cfc8b8',330);
        for(let i=0;i<260;i++){c.fillStyle=`rgba(27,28,30,${.3+rn()*.5})`;c.fillRect(rn()*w,rn()*h,1+rn()*5,1+rn()*4)}for(let i=0;i<70;i++){const x=rn()*w,y=rn()*h,q=5+rn()*22,g=c.createRadialGradient(x,y,0,x,y,q);g.addColorStop(0,`rgba(176,190,208,${.15+rn()*.4})`);g.addColorStop(1,'rgba(176,190,208,0)');c.fillStyle=g;c.fillRect(x-q,y-q,q*2,q*2)}}),roughness:.85,snow:0,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4})),
      rim:DW(std({color:0x363a3d,roughness:.5,metalness:.6,roughnessMap:pc,bumpMap:pc,bumpScale:.0006})),
      cast:DW(std({color:0xd3d6d8,roughness:.24,metalness:.95})),
      disc:DW(std({color:0x8b8d8e,roughness:.42,metalness:.9})),
      dark:D(std({color:0x0b0c0d,roughness:.85,metalness:.2}))}}

  // склад деталей: материал → геометрии, в конце по одному мешу на материал
  function kit(){const B={};const K={
    a(m,...gs){for(const g of gs.flat()){if(!g.attributes.uv)uv(g);(B[m]=B[m]||[]).push(g)}return K},
    lr(m,...gs){gs=gs.flat();K.a(m,gs);return K.a(m,gs.map(mir))},
    b(p,d,r=.009,w=true,m='zinc'){return K.a(m,bolt(r,w).map(g=>aim(g,p,d)))},
    done(o=new THREE.Group()){for(const k in B){const m=new THREE.Mesh(merge(B[k]),MT[k]);m.receiveShadow=true;m.castShadow=k!=='zinc';/* болты в карте теней не видны, а треугольников в них до пятнадцати тысяч */m.name='tp_'+k;o.add(m)}return o}};return K}

  // --- бамперы ------------------------------------------------------------------------------------
  // короб из гнутого листа вдоль плана; st: [наружный x,z, внутренний x,z, верх, низ, ширина подсечки]: у кузова полка подогнута вниз на dy
  function shell(st,und=.075,c=.011,ym=-.095,dy=0){const R=[];for(const s of st){const[ox,oz,ix,iz,yt,yb,f=0]=s,dx=ix-ox,dz=iz-oz,l=Math.hypot(dx,dz),q=(d,y)=>V(ox+dx/l*d,y,oz+dz/l*d),m=Math.max(yb+.018,ym);
      const u=Math.min(und,(m-yb)*.95);R.push([q(l,yt-dy),...(dy?[q(l-f,yt-dy),q(l-f-.018,yt)]:[]),q(c*2.4,yt),q(c*.8,yt-c*.45),q(0,yt-c*1.7),q(0,m+c*.8),q(c*.2,m),q(u,yb+c*.5),q(u+c,yb),q(l,yb)])}return R}
  function bumper(){const K=kit(),yT=.078;
    // передний: половина плана, затем зеркало
    const h=[[.63,1.895,.60,1.655,yT,-.195,.106],[.648,1.8925,.612,1.655,yT,-.193,.106],[.664,1.884,.622,1.653,yT,-.19,.104],[.838,1.738,.735,1.625,yT,-.12,.036],[.854,1.720,.745,1.615,yT,-.113,.034],[.862,1.697,.752,1.60,yT,-.108,.030],[.868,1.560,.775,1.555,yT,-.088,.024],[.868,1.512,.79,1.508,yT,-.085,.022]];
    K.a('steel',loft(shell([...h.map(s=>[-s[0],s[1],-s[2],...s.slice(3)]).reverse(),...h],.075,.011,-.095,.0185)));
    // верхняя накладка-полка с рёбрами и лист с прорезями справа
    const sl=rrect(new THREE.Shape(),0,0,.44,.125,.012);for(const x of[-.145,0,.145]){const q=new THREE.Path();q.moveTo(x-.062,-.03);q.lineTo(x+.034,-.03);q.lineTo(x+.062,.03);q.lineTo(x-.034,.03);q.closePath();sl.holes.push(q)}
    K.a('steel',at(sheet(sl,.007,.002),-.40,-.013,1.900));K.a('dark',at(box(.40,.075,.002,.0005),-.40,-.013,1.8965));
    for(const x of[-.605,-.195])for(const y of[-.058,.032])K.b([x,y,1.904],[0,0,1],.0065);
    // номер на своей площадке
    K.a('steel',at(box(.476,.120,.008,.002),.395,-.013,1.898));{const p=new THREE.PlaneGeometry(.46,.105).toNonIndexed();K.a('plate',p.translate(.395,-.013,1.9035))}for(const x of[.21,.58])K.b([x,-.052,1.9035],[0,0,1],.0045,false);
    // лебёдка: окно, рамка, ролики, трос и крюк
    K.a('dark',at(box(.22,.095,.006,.001),0,-.02,1.896));for(const s of[-1,1]){K.a('zinc',at(box(.30,.012,.034,.003),0,-.02+s*.058,1.910),at(rev([[-.103,.011],[-.100,.013],[.100,.013],[.103,.011]],12),0,-.02+s*.034,1.918),at(rev([[-.049,.011],[-.046,.013],[.046,.013],[.049,.011]],12),s*.108,-.02,1.914,0,0,PI/2),at(box(.012,.128,.034,.003),s*.144,-.02,1.910));for(const y of[-.078,.038])K.b([s*.128,y+(y>0?.007:-.007),1.918],[0,y>0?1:-1,0],.007,false)}
    K.a('zinc',pipe([[0,-.02,1.88],[.006,-.02,1.935],[.045,-.026,1.948],[.07,-.03,1.950]],.0055,{f:.02,n:3,seg:6}));
    K.a('red',pipe([[.066,-.03,1.952],[.10,-.03,1.956],[.132,-.034,1.956],[.142,-.058,1.955],[.122,-.075,1.954],[.102,-.066,1.953]],.0085,{f:.02,n:3,seg:8}),at(rev([[-.006,.006],[-.006,.015],[.006,.015],[.006,.006],[-.006,.006]],14),.068,-.03,1.951,0,PI/2));
    // буксирные проушины со скобами
    for(const x of[-.52,.52]){const e=poly([-.07,-.035],[.03,-.040],[.048,-.022],[.048,.016],[.03,.034],[-.07,.040]);hole(e,.018,-.003,.0135);K.a('steel',at(sheet(e,.018,.002,5),x,-.128,1.905,0,-PI/2,0));K.a('steel',at(box(.075,.10,.010,.002),x,-.130,1.866,-.62));
      K.a('red',pipe([[x-.027,-.131,1.923],[x-.029,-.160,1.931],[x-.034,-.195,1.941],[x,-.224,1.949],[x+.034,-.195,1.941],[x+.029,-.160,1.931],[x+.027,-.131,1.923]],.0095,{f:.028,n:3,seg:8}));K.a('zinc',at(rev([[-.044,0],[-.044,.013],[-.036,.014],[-.034,.0095],[.034,.0095],[.036,.0125],[.046,.0125],[.046,0]],8),x,-.131,1.923))}
    // защита снизу
    {const s=poly([-.36,0],[.36,0],[.33,.39],[-.33,.39]);for(const x of[-.2,-.07,.07,.2])s.holes.push(rrect(new THREE.Path(),x,.2,.03,.17,.0149));K.a('alu',at(sheet(s,.005,.0015,3),0,-.192,1.80,-PI/2-.125));for(const x of[-.3,.3])K.b([x,-.201,1.762],[0,-1,.1],.009)}
    // кенгурятник: средняя рама, перекладина, дуги вокруг фар
    const Z=y=>1.835-.115*(y-.08);const P=(x,y,d=0)=>[x,y,Z(y)+d];
    K.a('steel',pipe([P(-.375,.075),P(-.36,.515),P(.36,.515),P(.375,.075)],.0235,{f:.085,n:5,seg:12}),pipe([P(-.366,.315),P(.366,.315)],.0165,{seg:12}));
    for(const x of[-.12,.12])K.a('steel',pipe([P(x,.315),P(x,.515)],.0125,{seg:10}),pipe([P(x*1.35,.075),P(x,.315)],.0125,{seg:10}));
    K.lr('steel',pipe([P(.367,.310),P(.725,.310,-.045),[.765,.075,1.735]],.0185,{f:.085,n:5,seg:10}));
    for(const[x,z]of[[.375,1.836],[.765,1.735]]){K.lr('steel',at(box(.092,.009,.085,.0025),x,.0815,z));for(const s of[-1,1])for(const q of[-.03,.03])for(const m of[-1,1])K.b([m*(x+s*.034),.086,z+q],[0,1,0],.006,false);K.lr('steel',at(sheet(poly([0,0],[.055,0],[.012,.075],[0,.075]),.006,.001),x-(x>.5?-.014:.014),.084,z,0,x>.5?0:PI,0))}
    // тонкие стойки: пятка на двух болтах; сварные валики у всех опор
    for(const x of[-.162,.162]){K.a('steel',at(box(.082,.007,.044,.002),x,.0812,Z(.08)),weld(x,.0845,Z(.0845),.0125));for(const s of[-1,1])K.b([x+s*.030,.0846,Z(.08)],[0,1,0],.0052,false)}
    K.lr('steel',weld(.3752,.0855,Z(.0855),.0235),weld(.765,.0855,1.735,.0185));
    // сварные швы у стыков труб
    for(const x of[-.366,.366])K.a('steel',at(rev([[-.010,.0165],[-.004,.021],[.004,.021],[.010,.0165]],12),x-Math.sign(x)*.021,.315,Z(.315)));

    // задний: короб, полка из рифлёнки, фаркоп, проушины, катафоты
    const r=[[.62,-1.985,.60,-1.80,.108,-.09],[.638,-1.982,.61,-1.80,.108,-.09],[.654,-1.973,.62,-1.80,.108,-.09],[.816,-1.872,.71,-1.76,.108,-.076],[.832,-1.855,.72,-1.75,.108,-.073],[.838,-1.832,.725,-1.74,.108,-.070],[.838,-1.70,.755,-1.70,.108,-.066],[.832,-1.640,.76,-1.645,.106,-.060]];
    K.a('steel',loft(shell([...r.map(s=>[-s[0],s[1],-s[2],...s.slice(3)]).reverse(),...r],.05,.011,-.045)));
    K.a('alu',at(box(1.16,.004,.095,.0015),0,.1095,-1.918));for(let i=0;i<29;i++)for(let j=0;j<3;j++)K.a('alu',at(box(.024,.003,.006,0),-.56+i*.040,.1125,-1.948+j*.030,0,(i+j)%2?PI/4:-PI/4));for(const x of[-.56,0,.56])K.b([x,.1115,-1.925],[0,1,0],.006,false);
    K.a('steel',at(box(.075,.075,.09,.006),0,-.055,-1.995),at(box(.12,.12,.012,.003),0,-.04,-1.986),at(box(.055,.018,.13,.004),0,-.085,-2.06));K.a('dark',at(box(.052,.052,.004,.001),0,-.055,-2.0405));K.a('zinc',at(rev([[0,0],[0,.017],[.008,.017],[.010,.013],[.024,.012],[.030,.018],[.040,.0238],[.050,.025],[.060,.0225],[.069,.015],[.073,0]],14),0,-.078,-2.098,0,0,PI/2));K.b([.038,-.055,-2.015],[1,0,0],.008);
    for(const x of[-.42,.42]){const e=poly([-.06,-.035],[.025,-.030],[.040,-.014],[.040,.014],[.025,.030],[-.06,.035]);hole(e,.014,0,.0125);K.a('steel',at(sheet(e,.018,.002,5),x,-.03,-2.0,0,PI/2,0),at(box(.07,.10,.010,.002),x,-.025,-1.988));K.a('red',pipe([[x-.025,-.03,-2.014],[x-.027,-.06,-2.018],[x-.031,-.092,-2.022],[x,-.118,-2.025],[x+.031,-.092,-2.022],[x+.027,-.06,-2.018],[x+.025,-.03,-2.014]],.0085,{f:.026,n:3,seg:8}));K.a('zinc',at(rev([[-.040,0],[-.040,.012],[-.033,.012],[-.031,.0085],[.031,.0085],[.033,.011],[.041,.011],[.041,0]],8),x,-.03,-2.014))}
    for(const x of[-.23,.23])for(const y of[-.02,.055])K.b([x,y,-1.985],[0,0,-1],.0085);
    for(const x of[-.57,.57]){K.a('refl',at(rev([[0,0],[.004,.018],[.004,.024],[-.004,.026]].reverse(),14),x,.028,-1.988,0,PI/2));K.a('zinc',at(rev([[-.004,.030],[.004,.030],[.006,.027],[.004,.0245]],14),x,.028,-1.986,0,PI/2))}
    return K.done()}

  // --- шноркель -----------------------------------------------------------------------------------
  // сверхэллипс a×b вокруг точки, направление t, «наружу» o
  const sq=(p,t,o,a,b,n=16,e=.5)=>{const w=o.clone().addScaledVector(t,-o.dot(t)).normalize(),u=V(0,0,0).crossVectors(t,w),r=[];for(let i=0;i<n;i++){const A=i/n*2*PI,c=Math.cos(A),s=Math.sin(A);r.push(p.clone().addScaledVector(w,Math.sign(c)*Math.pow(Math.abs(c),e)*a).addScaledVector(u,Math.sign(s)*Math.pow(Math.abs(s),e)*b))}return r};
  function snorkel(){const K=kit(),O=V(-1,.12,.25).normalize();
    const pt=[[-.814,.408,.985,.006,.022],[-.822,.409,.945,.015,.038],[-.832,.413,.86,.027,.048],[-.835,.426,.76,.033,.053],[-.820,.462,.670,.033,.049],[-.788,.520,.600,.031,.043],[-.757,.600,.528,.029,.039],[-.736,.700,.441,.028,.037],[-.718,.800,.355,.028,.036],[-.700,.900,.272,.028,.036],[-.682,.985,.200,.028,.036],[-.673,1.050,.158,.029,.037],[-.672,1.110,.145,.030,.038]];
    const cv=new THREE.CatmullRomCurve3(pt.map(p=>V(p[0],p[1],p[2]))),R=[],n=20,fr=u=>{const q=u*(pt.length-1),i=Math.min(pt.length-2,q|0),k=q-i;return{p:cv.getPoint(u),t:cv.getTangent(u).normalize(),a:mix(pt[i][3],pt[i+1][3],k),b:mix(pt[i][4],pt[i+1][4],k)}};
    for(let i=0;i<=n;i++){const f=fr(i/n);R.push(sq(f.p,f.t,O,f.a,f.b))}K.a('rubber',loft(R,60));
    // бобышка с фланцем на крыле
    const fl=rrect(new THREE.Shape(),0,0,.36,.118,.030);K.a('rubber',at(sheet(fl,.008,.003,5),-.8095,.412,.835,0,-PI/2+.012,0));for(const[y,z]of[[.362,.70],[.362,.835],[.362,.985],[.458,.985]])K.b([-.8155,y,z],[-1,0,0],.0065);
    // хомуты на стойке
    for(const u of[.60,.80]){const f=fr(u);K.a('steel',loft([-.013,-.011,.011,.013].map((d,i)=>sq(f.p.clone().addScaledVector(f.t,d),f.t,O,f.a+(i%3?.0045:.002),f.b+(i%3?.0045:.002))),50));const w=O.clone().addScaledVector(f.t,-O.dot(f.t)).normalize(),s=V(0,0,0).crossVectors(f.t,w);for(const e of[-1,1]){const q=f.p.clone().addScaledVector(s,e*(f.b+.014)).addScaledVector(w,-f.a*.55);K.a('steel',aim(box(.007,.026,.026,.002),q.toArray(),w.toArray()));K.b(q.addScaledVector(w,.004).toArray(),w.toArray(),.005,false)}}
    // муфта с двумя стяжками и заборник раструбом вперёд
    const yv=V(0,1,0),col=(y,a,b)=>sq(V(-.672,y,.145),yv,V(-1,0,0),a,b);K.a('rubber',loft([[1.090,.032,.040],[1.093,.036,.044],[1.137,.036,.044],[1.140,.033,.041],[1.155,.033,.041]].map(q=>col(...q)),50));for(const y of[1.102,1.128]){K.a('zinc',loft([[y-.0045,.0365,.0445],[y-.0035,.0385,.0465],[y+.0035,.0385,.0465],[y+.0045,.0365,.0445]].map(q=>col(...q)),50),at(box(.012,.012,.020,.002),-.713,y,.145))}
    const zv=V(0,0,1),hd=(z,a,b,y=1.212)=>sq(V(-.672,y,z),zv,V(-1,0,0),a,b,20,.42);K.a('rubber',loft([[.072,.024,.034],[.076,.034,.045],[.092,.042,.054],[.14,.047,.059],[.205,.052,.065],[.212,.056,.069],[.236,.057,.070],[.241,.054,.067],[.241,.049,.062],[.236,.047,.060],[.200,.045,.057]].map(q=>hd(...q)),50));
    K.a('dark',at(box(.085,.108,.002,.0005),-.672,1.212,.2015));for(let i=-3;i<=3;i++)K.a('rubber',at(box(.098,.0045,.020,.0015),-.672,1.212+i*.0155,.226,.35));for(const x of[-.0165,.0165])K.a('rubber',at(box(.0045,.118,.014,.0012),-.672+x,1.212,.222));
    K.b([-.728,1.205,.150],[-1,0,0],.005,false);
    return K.done()}

  // --- расширители арок: кромки арок сняты лучами с кузова через каждые 10° ---------------------------
  const ARC=[{z:1.13,y:-.055,a0:21,a1:188,e:[.360,.356,.352,.352,.352,.348,.344,.344,.340,.340,.340,.340,.344,.344,.348,.352,.364,.372,.380,.392],x:[.752,.784,.806,.822,.830,.834,.835,.835,.835,.835,.835,.835,.835,.834,.831,.824,.814,.800,.781,.757],b:[.791,.811,.797,.798,.802,.806,.809,.808,.809,.806,.810,.810,.810,.808,.805,.802,.795,.781,.754,.720]},
    {z:-1.075,y:-.14,a0:3,a1:171,e:[.399,.395,.391,.391,.387,.387,.387,.383,.379,.379,.383,.383,.387,.387,.391,.395,.407,.416,.42],x:[.758,.786,.805,.819,.829,.835,.839,.841,.841,.841,.842,.840,.838,.834,.826,.813,.791,.768,.75],b:[.743,.773,.796,.805,.815,.819,.819,.821,.822,.823,.820,.821,.819,.819,.814,.806,.787,.768,.75]}];
  function flares(){const K=kit();for(const A of ARC){const g=(t,d)=>{const q=cl(d/10,0,t.length-1.001),i=q|0,k=q-i,s=j=>t[cl(j,0,t.length-1)];return .5*(2*s(i)+(s(i+1)-s(i-1))*k+(2*s(i-1)-5*s(i)+4*s(i+1)-s(i+2))*k*k+(3*s(i)-s(i-1)-3*s(i+1)+s(i+2))*k*k*k)},R=[],n=22;
      const P=(d,r,x)=>{const t=d*PI/180;return V(x,A.y+r*Math.sin(t),A.z+r*Math.cos(t))};
      for(let i=0;i<=n;i++){const d=mix(A.a0,A.a1,i/n),e=g(A.e,d),x=g(A.x,d),b=Math.min(g(A.b,d),x-.012),k=Math.sin(PI*cl(i/n,.0,1)),p=mix(.62,1,Math.pow(k,.45));
        // от кромки арки наружу; снизу жёлоб, чтобы шашки грязевого колеса ходили под губой; спинка лежит на кузове
        R.push([P(d,e+.006,x-.004),P(d,e-.007,x-.003),P(d,e-.010,x+.004),P(d,e+.010,x+.010*p),P(d,e+.021,x+.024*p),P(d,e+.016,x+.043*p),P(d,e-.004,x+.050*p),P(d,e-.011,x+.055*p),P(d,e-.008,x+.062*p),P(d,e+.003,x+.068*p),P(d,e+.016,x+.067*p),P(d,e+.034,x+.056*p),P(d,e+.050,x+.030*p),P(d,e+.056,b+.018),P(d,e+.062,b+.0125),P(d,e+.088,b+.0115),P(d,e+.092,b+.008),P(d,e+.093,b-.006),P(d,e+.052,b-.002)])}
      K.lr('rubber',loft(R,48));
      for(let i=0;i<8;i++){const d=mix(A.a0+4,A.a1-4,i/7),e=g(A.e,d),x=Math.min(g(A.b,d),g(A.x,d)-.012)+.0115,p=P(d,e+.075,x);for(const s of[-1,1])K.b([s*p.x,p.y,p.z],[s,0,0],.0068)}}
    return K.done()}

  // --- люстра -------------------------------------------------------------------------------------
  function lampbar(){const K=kit(),W=1.06,y=1.158,z=.165,H=.082;
    // корпус: профиль с рёбрами радиатора сзади
    const pr=[[.036,-.038],[.030,-.041],[-.012,-.041],[-.018,-.038]];for(let i=0;i<7;i++){const q=-.034+i*.0113;pr.push([-.018,q-.0022],[-.036,q-.0015],[-.036,q+.0015],[-.018,q+.0022])}pr.push([-.018,.038],[-.012,.041],[.030,.041],[.036,.038]);
    K.a('steel',loft([-W/2,W/2].map(x=>pr.map(p=>V(x,y+p[1],z+p[0]))),30));
    for(const s of[-1,1])K.a('steel',at(box(.012,H+.010,.084,.004),s*(W/2+.005),y,z)),[[-.028,.024],[.028,-.024]].forEach(q=>K.b([s*(W/2+.011),y+q[0],z+q[1]],[s,0,0],.004,false,'zinc'));
    // рамка стекла, отражатели и диоды: две строки
    for(const s of[-1,1])K.a('steel',at(box(W,.008,.010,.002),0,y+s*.0355,z+.0385));K.a('dark',at(box(W-.004,.064,.002,.0005),0,y,z+.0365));
    const N=26,p=(W-.02)/N;for(let i=0;i<=N;i++)K.a('zinc',at(box(.0032,.062,.007,0),-W/2+.01+i*p,y,z+.0395));K.a('zinc',at(box(W-.01,.0036,.007,.001),0,y,z+.0395));
    for(let i=0;i<N;i++)for(const s of[-1,1])K.a('lamp',at(rev([[0,.0135],[.0030,.0110],[.0044,0]],7,60),-W/2+.01+(i+.5)*p,y+s*.0162,z+.0375,0,-PI/2));
    // лапы на крышу, гайки-барашки, провод
    for(const s of[-1,1]){const x=s*.47;K.a('rubber',at(box(.062,.010,.090,.003),x,1.0435+.004,z-.045,.13));K.a('steel',at(box(.058,.007,.084,.002),x,1.055,z-.045,.13),at(box(.007,.078,.050,.002),x-.0225,1.088,z-.034),at(box(.007,.078,.050,.002),x+.0225,1.088,z-.034),at(box(.052,.012,.030,.002),x,1.119,z-.012));for(const d of[-.014,.016])K.b([x,1.0595,z-.050+d],[0,1,0],.006);K.b([x-.026*1,1.108,z-.026],[-1,0,0],.0065);K.b([x+.026*1,1.108,z-.026],[1,0,0],.0065)}
    K.a('rubber',pipe([[.30,y-.01,z-.034],[.30,y-.02,z-.075],[.33,1.072,z-.105],[.36,1.066,.034],[.36,1.148,.021]],.0042,{f:.03,n:3,seg:5}));
    return K.done()}

  // --- экспедиционный багажник ---------------------------------------------------------------------
  function rack(){const K=kit(),X=.580,Y=1.395,z0=-1.447,z1=-.035,yo=1.265,yb=1.155;
    // верхний поручень буквой П, спереди сходит на старую трубу; сзади средняя перекладина
    K.a('steel',pipe([[-X,yo+.012,z1+.045],[-X,Y,z1-.10],[-X,Y,z0],[X,Y,z0],[X,Y,z1-.10],[X,yo+.012,z1+.045]],.0135,{f:.07,n:5,seg:10}),pipe([[-X,1.335,-.105],[-X,1.335,z0],[X,1.335,z0],[X,1.335,-.105]],.0075,{f:.05,n:4,seg:7}));
    const up=(x,z,nx,nz)=>{K.a('steel',pipe([[x,yb-.012,z],[x,Y,z]],.0095,{seg:6}));for(const y of[yb,yo]){K.a('zinc',at(box(nx?.036:.030,.026,nx?.030:.036,0),x-nx*.006,y,z-nz*.006));K.b([x+nx*.010,y,z+nz*.010],[nx,0,nz],.0062,false)}};
    for(const s of[-1,1])for(const z of[-1.33,-1.0,-.67,-.34])up(s*X,z,s,0);for(const x of[-.38,0,.38])up(x,z0,0,-1);
    // косынки по углам
    for(const s of[-1,1])K.a('steel',pipe([[s*X,yo,-1.33],[s*X,Y,-1.0]],.0065,{seg:7}),pipe([[s*X,Y,-.67],[s*X,yo,-.34]],.0065,{seg:7}));

    // справа (x<0): реечный домкрат, под ним лопата
    {const x=-.632,y=1.350,a=-1.36,b=-.16,s=rrect(new THREE.Shape(),0,0,b-a,.032,.003);for(let i=0;i<14;i++)hole(s,-.565+i*.0869,0,.0072);K.a('steel',at(sheet(s,.008,.001,3),x,y,(a+b)/2,0,PI/2,0));for(const q of[-1,1])K.a('steel',at(box(.020,.0055,b-a,.0015),x,y+q*.0155,(a+b)/2));
      // пята, каретка с подхватом, верхний зажим, рычаг
      {const c=.016,w=.040,h=.055,q=[[-w+c,-h],[w-c,-h],[w,-h+c],[w,h-c],[w-c,h],[-w+c,h],[-w,h-c],[-w,-h+c]];K.a('oxide',at(sheet(cut(poly(...q),ring(0,-.034,.007,10)),.005,.0015,2),x+.004,y,a-.002),at(box(.030,.052,.035,.004),x,y,a+.016));
        // отбортовка по краю, два ребра и гнездо стойки
        K.a('oxide',loft([...q,q[0]].map(([u,v])=>[[1,.001],[1,-.0075],[.90,-.0075],[.86,.001]].map(([k,z])=>V(x+.004+u*k,y+v*k,a-.0035+z))),40,false),...[-.021,.021].map(o=>at(box(.007,.092,.006,.0025),x+.004+o,y,a-.0060)),at(rev([[0,.016],[.006,.015],[.0075,.012],[.004,.010],[.004,0]],12,40),x+.004,y+.012,a-.0035,0,PI/2))}
      K.a('red',at(box(.044,.060,.150,.007),x,y+.004,-.62),at(box(.034,.078,.040,.006),x,y+.012,-.575),at(box(.034,.078,.034,.006),x,y+.012,-.672),at(box(.050,.105,.022,.005),x-.004,y+.030,-.728),at(box(.028,.040,.080,.005),x-.030,y+.010,-.525));
      for(const z of[-.575,-.622,-.672])K.b([x-.022,y+.006,z],[-1,0,0],.0085);
      K.a('zinc',pipe([[x-.034,y+.012,-.545],[x-.036,y+.013,.02+a+1.24]],.0115,{seg:12}),pipe([[x-.022,y+.035,-.68],[x-.026,y+.042,-.625],[x-.022,y+.035,-.57]],.004,{f:.02,seg:6}));K.a('red',at(box(.036,.058,.040,.005),x,y,b-.03),at(box(.022,.030,.048,.004),x-.028,y+.012,b-.03));K.a('rubber',at(rev([[-.055,0],[-.055,.0145],[-.050,.0155],[.050,.0155],[.055,.0145],[.055,0]],14),x-.036,y+.013,-.20,0,PI/2));
      for(const z of[-.93,-.40]){K.a('steel',at(box(.055,.020,.032,.003),x+.030,y,z),at(box(.007,.075,.036,.002),x-.013,y,z));K.a('zinc',at(rev([[0,.008],[.018,.008],[.020,.018],[.028,.018],[.030,.013],[.030,0]],12),x-.016,y,z,0,PI))}}
    {const x=-.626,y=1.240;// черенок с набалдашником, тулейка, штык
      const h=[];for(const[z,r]of[[-.03,.006],[-.036,.017],[-.055,.0215],[-.08,.020],[-.105,.0165],[-.45,.0165],[-.90,.0175],[-1.02,.017]]){const q=[];for(let j=0;j<12;j++){const t=j/12*2*PI;q.push(V(x+Math.cos(t)*r,y+Math.sin(t)*r,z))}h.push(q)}K.a('wood',loft(h,50));
      // штык: вогнут к наблюдателю, плечи отогнуты, тулейка переходит в выдавленное ребро; лист 4,5 мм
      const x0=-.612,z0=-1.050,L=.262,W=.084,ss=t=>{t=cl(t,0,1);return t*t*(3-2*t)},U=[-1,-.94,-.80,-.62,-.44,-.30,-.20,-.10,0,.10,.20,.30,.44,.62,.80,.94,1],D=[0,.012,.03,.055,.09,.16,.26,.38,.50,.60,.70,.78,.85,.91,.955,.985,1],
        g=(u,v,o)=>{const t=cl((v-.52)/.48,0,1),w=W*(v<.52?mix(.93,1,v/.52):Math.pow(Math.max(0,1-t*t),.56)),y1=u*w/W,rib=.027*(1-ss(v/.66))*Math.exp(-Math.pow(u*w/(W*mix(.24,.10,cl(v/.66,0,1))),2)),sh=.012*(1-ss(v/.075))*ss((Math.abs(u)-.24)/.16);
          return V(x0-.004*Math.sin(v*PI)-.022*y1*y1-rib-sh+o,y+u*w,z0-v*L-.014*(1-v)*u*u)},a=[],q=(...p)=>{for(const i of[0,1,2,0,2,3])a.push(p[i].x,p[i].y,p[i].z)},nu=U.length-1,nv=D.length-1,th=.0045;
      for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const f=o=>[g(U[i],D[j],o),g(U[i+1],D[j],o),g(U[i+1],D[j+1],o),g(U[i],D[j+1],o)];q(...f(0));q(...f(th).reverse())}
      for(let j=0;j<nv;j++)for(const e of[-1,1]){const p=[g(e,D[j],0),g(e,D[j],th),g(e,D[j+1],th),g(e,D[j+1],0)];q(...(e<0?p.reverse():p).reverse())}for(let i=0;i<nu;i++)q(g(U[i],0,0),g(U[i],0,th),g(U[i+1],0,th),g(U[i+1],0,0));
      {const m=soft(tris(out(a)),42),p=m.attributes.position.array,n=p.length/3,uvs=new Float32Array(n*2);for(let i=0;i<n;i++){uvs[i*2]=(p[i*3+1]-y)/W*.5+.5;uvs[i*2+1]=1-(z0-p[i*3+2])/(L+.014)}m.setAttribute('uv',new THREE.BufferAttribute(uvs,2));K.a('blade',m)}
      // тулейка: круглая на черенке, к листу сплющена и утоплена в ребро
      const t=[];for(const[z,r,k,o]of[[-.925,.0185,1,0],[-.930,.0197,1,0],[-1.015,.0192,1,0],[-1.045,.0190,.86,.001],[-1.075,.0185,.62,.004],[-1.105,.0165,.40,.008],[-1.130,.0120,.20,.013]]){const c=[];for(let j=0;j<16;j++){const A=j/16*2*PI;c.push(V(x+o+Math.cos(A)*r*k,y+Math.sin(A)*r,z))}t.push(c)}{const m=loft(t,55),p=m.attributes.position.array,n=p.length/3,u=new Float32Array(n*2);for(let i=0;i<n;i++){u[i*2]=.5+(p[i*3+1]-y)*4;u[i*2+1]=1-(-.92-p[i*3+2])*1.2}m.setAttribute('uv',new THREE.BufferAttribute(u,2));K.a('blade',m)}K.b([x-.0185,y,-.965],[-1,0,0],.004,false);
      for(const z of[-.84,-.22]){K.a('rubber',at(rev([[-.014,.0185],[-.012,.0235],[.012,.0235],[.014,.0185]],14),x,y,z,0,PI/2),at(box(.030,.030,.026,.004),x+.026,y,z))}}

    // слева (x>0): два алюминиевых сэнд-трака в стопке
    {const L=1.14,Hh=.265,yc=1.292,zc=-.735,tk=g=>{const p=g.attributes.position.array,n=p.length/3,u=new Float32Array(n*2);for(let i=0;i<n;i++){u[i*2]=(p[i*3+2]-zc)/L+.5;u[i*2+1]=(p[i*3+1]-yc)/Hh+.5}g.setAttribute('uv',new THREE.BufferAttribute(u,2));K.a('track',g)};
      for(const[k,x]of[[0,.611],[1,.630]]){const s=poly(...rr(0,0,L,Hh,.022,4)),F=x+.00225;for(let i=0;i<10;i++)for(let j=0;j<3;j++){const u=-.495+i*.110,v=-.080+j*.080;cut(s,k?rr(u,v,.072,.042,.019,3):rr(u,v,.077,.047,.021,2));
          // отбортованное отверстие
          if(k){const R=[[0,-.001],[.0005,.0040],[.0030,.0045],[.0075,-.001]].map(([o,h])=>rr(u,v,.072+2*o,.042+2*o,.019+o,3).map(q=>V(F+h,yc+q[1],zc+q[0])));const a=[],n=R[0].length;for(let e=0;e<3;e++)for(let m=0;m<n;m++){const w=(m+1)%n,A=R[e][m],B=R[e][w],C=R[e+1][w],E=R[e+1][m];for(const p of[A,B,C,A,C,E])a.push(p.x,p.y,p.z)}
            // наружу = вбок от листа
            {const p=a;let S=0;for(let i=0;i<p.length;i+=9)S+=(p[i+4]-p[i+1])*(p[i+8]-p[i+2])-(p[i+5]-p[i+2])*(p[i+7]-p[i+1]);if(S<0)for(let i=0;i<p.length;i+=9)for(let c=0;c<3;c++){const t=p[i+3+c];p[i+3+c]=p[i+6+c];p[i+6+c]=t}tk(soft(tris(p),50))}}}
        tk(at(sheet(s,.0045,0,1),x,yc,zc,0,-PI/2,0));
        // борта и поперечные зацепы высотой 9 мм
        for(const q of[-1,1])tk(at(box(.014,.0045,L-.05,.0015),x-.0045,yc+q*(Hh/2-.002),zc));if(k)for(let i=0;i<9;i++)tk(loft([[-.112,-.002,.0085],[-.106,.0090,.0048],[.106,.0090,.0048],[.112,-.002,.0085]].map(([v,h,w],m)=>{const W=m%3?.0075:.0065,z=zc-.440+i*.110;return[V(F-.002,yc+v*(m%3?1.02:1),z-W),V(F+h,yc+v,z-w*(m%3?1:.75)),V(F+h,yc+v,z+w*(m%3?1:.75)),V(F-.002,yc+v*(m%3?1.02:1),z+W)]}),35))}
      for(const z of[-1.065,-.405]){K.a('steel',at(box(.034,.022,.030,.003),.592,yc+.040,z));K.a('steel',at(box(.007,.110,.030,.002),.6455,yc+.040,z));K.a('zinc',at(rev([[0,.010],[.010,.010],[.011,.006],[.022,.006]],12),.6485,yc+.040,z));K.a('oxide',at(rev([[0,0],[0,.012],[.004,.019],[.014,.020],[.018,.015],[.019,0]],6,30),.658,yc+.040,z))}}

    // пятки под стойки штатного багажника: резина, лапа по наклону крыши, стакан со швом, два болта; высоты сняты лучами с крыши
    for(const[z,y,sx,sz]of[[-1.30,1.0125,.38,.21],[-.94,1.0398,.31,.03],[-.46,1.0466,.34,0],[-.10,1.0398,.33,-.035]]){const X=.5740,T=g=>at(g,X,y,z,-sz,0,-sx),B=[];for(const s of[-1,1])for(const b of[rev([[0,.0095],[.0015,.0085],[.0015,.005]],7),nut(.0055,.0075)])B.push(T(aim(b,[0,.0095,s*.026],[0,1,0])));
      K.lr('rubber',T(at(box(.050,.010,.080,.003),0,.001,0)));K.lr('steel',T(at(box(.044,.005,.073,.0018),0,.0075,0)),at(rev([[-.012,.0165],[.016,.0165],[.0185,.0150],[.0190,.0115]],14,40),X-.0015,y+.017,z,0,0,PI/2+.12),at(rev([[0,.0225],[.003,.0215],[.007,.0165]],14,60),X,y+.0085,z,0,0,PI/2-sx));K.lr('zinc',B)}
    return K.done()}

  // --- колёса -------------------------------------------------------------------------------------
  const both=f=>{const L=new THREE.Group(),R=new THREE.Group();f.done(L);for(const m of L.children){const c=m.clone();c.rotation.y=PI;R.add(c)}return{L,R}};
  // шашка протектора: контур [дуга, x], радиусы подошвы и верха
  function lug(p,r0,rt,ch=.0035){const n=p.length,cx=p.reduce((s,q)=>s+q[0],0)/n,cy=p.reduce((s,q)=>s+q[1],0)/n,W=(u,x,r)=>V(x,r*Math.sin(u/.4),r*Math.cos(u/.4)),ring=(d,r)=>p.map(q=>{const a=q[0]-cx,b=q[1]-cy,l=Math.hypot(a,b),k=(l+d)/l;return W(cx+a*k,cy+b*k,typeof r==='function'?r(cy+b*k):r)});
    const A=ring(.003,r0),B=ring(0,x=>rt(x)-ch),C=ring(-ch*1.1,rt),c=W(cx,cy,rt(cy)),a=[],T=(...q)=>{for(const v of q)a.push(v.x,v.y,v.z)};for(let j=0;j<n;j++){const k=(j+1)%n;T(A[j],A[k],B[k]);T(A[j],B[k],B[j]);T(B[j],B[k],C[k]);T(B[j],C[k],C[j]);T(C[j],C[k],c)}
    // наружу = от оси
    const m=a.length-9,e=V(a[m+3]-a[m],a[m+4]-a[m+1],a[m+5]-a[m+2]),f=V(a[m+6]-a[m],a[m+7]-a[m+1],a[m+8]-a[m+2]);if(V(0,0,0).crossVectors(e,f).dot(V(0,c.y,c.z))<0)for(let i=0;i<a.length;i+=9)for(let q=0;q<3;q++){const t=a[i+3+q];a[i+3+q]=a[i+6+q];a[i+6+q]=t}return soft(tris(a),50)}
  function mud(){const K=kit();
    // каркас
    K.a('tyre',rev([[-.080,.200],[-.104,.216],[-.1205,.285],[-.110,.350],[-.094,.366],[.094,.366],[.110,.352],[.118,.328],[.1205,.300],[.119,.279],[.1215,.275],[.1200,.262],[.112,.236],[.1035,.216],[.094,.206],[.080,.200]],32,40));
    // грунтовый рисунок: 15 шагов, по две зубастые шашки в центре и чередующиеся плечевые
    const N=15,S=2*PI*.4/N,top=x=>.400-.011*Math.pow(Math.abs(x)/.105,3),M=S*.5;
    for(let i=0;i<N;i++)for(const s of[-1,1]){const u=(i+(s>0?0:.5))*S,q=(...p)=>p.map(([a,b])=>[u+a*s,b*s]);
      K.a('tyre',lug(q([-.050,.006],[-.020,-.012],[.006,.004],[.040,.006],[.046,.026],[.022,.047],[-.010,.040],[-.040,.049]),.366,top));
      for(const k of[0,1]){const w=k?.024:.029,x1=k?.114:.108;K.a('tyre',lug(q([k*M+.018-w,.058],[k*M+.018+w*.3,.052],[k*M+.018+w,.062],[k*M+.020+w,x1],[k*M+.020-w,x1]),.352,top));
        if(s<0)continue;// боковой грунтозацеп стекает по плечу
        const t0=(u+(k*M+.020)*s)/.4,R=[],h=k?.012:.010;for(const[r,x,d,j]of[[.386,.098,0,1],[.378,.110,h*.7,1],[.360,.1165,h*.8,.96],[k?.330:.342,.1205,h*.75,.86],[k?.318:.334,.1200,0,.78]]){const a=w*.92*j/.4,P=(e,dd,aa)=>{const rr=r+(dd>0?.0015:0);return V(s*(x+dd),rr*Math.sin(t0+aa*e),rr*Math.cos(t0+aa*e))};R.push([P(-1,-.004,a),P(-.84,d,a),P(.84,d,a),P(1,-.004,a)])}
        K.a('tyre',loft(R,50,false,true))}}
    {const p=[[.1203,.3180],[.1218,.3060],[.1223,.2970],[.1209,.2795]],a=[],u=[],n=48,P=(i,j)=>[p[i][0],p[i][1]*Math.cos(j/n*2*PI),p[i][1]*Math.sin(j/n*2*PI)];for(let i=0;i<3;i++)for(let j=0;j<n;j++){const k=j%12,U=[1-k/12,1-(k+1)/12],V_=[1-i/3,1-(i+1)/3];a.push(...P(i,j),...P(i,j+1),...P(i+1,j+1),...P(i,j),...P(i+1,j+1),...P(i+1,j));u.push(U[0],V_[0],U[1],V_[0],U[1],V_[1],U[0],V_[0],U[1],V_[1],U[0],V_[1])}const g=soft(tris(a),60);g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(u),2));K.a('let',g)}
    // стальной обод: кольцо бэдлока, полка, диск с восемью окнами
    K.a('zinc',rev([[.092,.1865],[.107,.1875],[.1115,.192],[.1115,.217],[.107,.2225],[.096,.223]].reverse(),48,35));K.a('rim',rev([[-.058,.1815],[.054,.1815],[.066,.1925],[.090,.1945],[.092,.1865]].reverse(),48,35),rev([[-.092,.223],[-.104,.216],[-.102,.208],[-.080,.192],[-.066,.180]].reverse(),24,40));
    {const s=poly(...ring(0,0,.1825,48));for(let i=0;i<8;i++){const a=(i+.5)*PI/4;cut(s,ring(Math.cos(a)*.134,Math.sin(a)*.134,.0265,18))}K.a('rim',at(sheet(s,.007,.0035,5),.030,0,0,0,PI/2));
     K.a('rim',rev([[.030,.103],[.036,.100],[.046,.092],[.050,.086],[.050,.050],[.046,.046],[.046,.040]],36,35));}
    for(let i=0;i<18;i++){const a=i*PI/9;K.b([.1115,Math.sin(a)*.2055,Math.cos(a)*.2055],[1,0,0],.0072,false)}
    for(let i=0;i<5;i++){const a=i*PI*.4;K.a('zinc',at(rev([[.048,.0150],[.053,.0105],[.066,.0105],[.069,.0085],[.069,0]],6,35),0,Math.cos(a)*.0698,Math.sin(a)*.0698))}
    // хаб с переключателем, ниппель, барабан
    K.a('zinc',rev([[.044,.045],[.056,.045],[.058,.041],[.078,.040],[.081,.037],[.081,.026],[.078,.024],[.078,0]],24,35));K.a('rim',rev([[.077,.023],[.084,.021],[.084,0]],20),at(box(.008,.034,.008,.002),.087,0,0));K.a('zinc',aim(rev([[0,.004],[.020,.004],[.021,.005],[.030,.005],[.031,0]],8),[.066,.172,.03],[1,-.35,0]));
    // чугунный барабан с рёбрами и тёмный щит за ним
    K.a('drum',rev([[-.060,.176],[-.046,.176],[-.044,.168],[-.038,.168],[-.036,.176],[-.030,.176],[-.028,.168],[-.022,.168],[-.020,.174],[-.014,.174],[-.008,.166],[-.004,.158],[-.004,.118],[.000,.112],[.000,.05]],26,35));K.a('dark',rev([[-.066,.181],[-.070,0]].reverse(),24));
    return both(K)}
  function alloy(){const K=kit(),pr=[[.080,.250],[.092,.262],[.0985,.266],[.1040,.276],[.1085,.290],[.1100,.296],[.1100,.300],[.1080,.303],[.1075,.314],[.1035,.328],[.0965,.337],[.0880,.3415]],gr=[[.0480,.3438],[.0455,.3360],[.0375,.3360],[.0350,.3447],[.0050,.345],[.0040,.3370]];
    const h=[...pr,...gr];K.a('tyre',rev([...h,...h.slice().reverse().map(p=>[-p[0],p[1]]).filter(p=>p[1]>.33||[.25,.276,.3].includes(p[1]))].reverse(),64,35));
    // поперечные ламели: тонкие тёмные канавки в плечах
    for(let i=0;i<24;i++)for(const s of[-1,1]){const a=(i+(s>0?0:.5))*PI/12;K.a('dark',at(box(.036,.0030,.0034,0),s*.072,.3418,0,0,s*.35,-s*.055).rotateX(a))}
    // обод
    K.a('cast',rev([[-.050,.2360],[.0100,.2360],[.0700,.2455],[.0850,.2510],[.0920,.2580],[.0985,.2610],[.1015,.2660],[.1010,.2720],[.0985,.2745],[.0900,.2735]].reverse(),64,38),rev([[-.092,.274],[-.098,.270],[-.088,.254],[-.050,.236]].reverse(),28,38));
    // пять сдвоенных спиц: сечение — трапеция с валиком, к ободу и ступице расширяются
    // корень уходит под фланец ступицы, конец — под губу обода; ширина откладывается по дуге, последние 20 % — галтель в обод
    const xf=t=>mix(.0520,.0985,Math.pow(t,2.1))-.0065*Math.sin(t*PI),TT=[0,.08,.18,.32,.48,.64,.76,.84,.90,.94,.97,1];for(let k=0;k<5;k++)for(const s of[-1,1]){const A=k*PI*.4,R=TT.map(t=>{const r=mix(.070,.2645,t),e=Math.pow(cl((t-.72)/.26,0,1),2.4),b=Math.pow(cl(1-t/.18,0,1),2),l=s*mix(.0215,.0490,Math.pow(t,1.1)),w=mix(.0160,.0148,t)+.0170*e+.0030*b,x=xf(t),d=mix(.030,.022,t)+.006*e,P=(q,o)=>{const a=A+(l+q*w)/r;return V(x-o,r*Math.cos(a),r*Math.sin(a))};
        return[P(-.52,0),P(0,-.0006),P(.52,0),P(.80,.0014),P(.95,.0045),P(1,.0090),P(.82,d),P(-.82,d),P(-1,.0090),P(-.95,.0045),P(-.80,.0014)]});K.a('cast',loft(R,50))}
    // ступица, колодцы под гайки, колпачок
    K.a('cast',rev([[.010,.080],[.044,.086],[.0530,.0850],[.0575,.0800],[.0580,.0370],[.0550,.0340],[.0550,.030]],40,40));for(let i=0;i<5;i++){const a=(i+.5)*PI*.4,y=Math.cos(a)*.0585,z=Math.sin(a)*.0585;K.a('dark',at(rev([[.0580,.0150],[.0586,.0140],[.0586,0]],12),0,y,z));K.a('disc',at(rev([[.0560,.0098],[.0660,.0098],[.0695,.0070],[.0695,0]],6,35),0,y,z))}
    K.a('cast',rev([[.0540,.0320],[.0620,.0315],[.0650,.0290],[.0655,.0250],[.0640,.0235]],32,40));K.a('dark',rev([[.0645,.0240],[.0658,.0225],[.0662,0]],18));{const s=new THREE.Shape();s.absellipse(0,0,.0130,.0165,0,2*PI);const q=new THREE.Path();q.absellipse(0,0,.0095,.0130,0,2*PI);s.holes.push(q);K.a('cast',at(sheet(s,.0014,0,7),.0670,0,0,0,PI/2),at(box(.0014,.0205,.0030,0),.0670,0,0,.35))}
    K.a('dark',aim(rev([[0,.004],[.018,.004],[.026,.0046],[.028,0]],8),[.078,.243,0],[1,-.5,0]));
    // тормозной диск с прорезями и колоколом (суппорта нет: он крутился бы вместе с колесом)
    K.a('disc',rev([[-.030,.080],[-.030,.158],[-.0285,.160],[-.0205,.160],[-.019,.158],[-.019,.085],[.002,.082]],48,35));K.a('dark',rev([[-.0262,.1605],[-.0232,.1605]],48),rev([[-.050,.237],[-.055,0]].reverse(),24),rev([[-.049,.238],[-.049,.070]],24));for(let i=0;i<12;i++)K.a('dark',at(box(.0012,.052,.0035,0),-.0189,.121,0,.55).rotateX(i*PI/6));
    return both(K)}

  let C=null;
  return{make(M){if(C)return C;mats(M);return C={bumper:bumper(),snorkel:snorkel(),flares:flares(),lampbar:lampbar(),rack:rack(),wheels:{mud:mud(),alloy:alloy()}}}}
})();
