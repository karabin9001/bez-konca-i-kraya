// Подарок Деду в схватке: Дед прижат и просит, над раскрытой рукавицей горит бант, одна кнопка кидает. window.DUELO
// Сцену ведёт clash.js, здесь бант, сама коробка и строчка в итогах. Подарок для Деда свой: общий счёт из 15 и мешок этот бросок не трогает.
window.DUELO=(()=>{
const D={all:0},SZ=6.4;let X=null,bow=null,box=null,pt=0;const a=new V3(),h=new V3(),tcolor=new THREE.Color();
// коробка в рост великана: светится сама, иначе ночью за триста метров её не видно
function boxG(col,rib){const L=[],put=(g,k)=>{g=g.index?g.toNonIndexed():g;const n=g.attributes.normal,m=n.count,w=new Float32Array(m*3);tcolor.set(k).convertSRGBToLinear();for(let i=0;i<m;i++){const q=.62+.22*Math.abs(n.getZ(i))+.30*Math.max(0,n.getY(i));w.set([tcolor.r*q,tcolor.g*q,tcolor.b*q],i*3)}g.setAttribute('color',new THREE.BufferAttribute(w,3));L.push(g)};
  put(new THREE.BoxGeometry(1,.9,1),col);put(new THREE.BoxGeometry(.2,.92,1.02),rib);put(new THREE.BoxGeometry(1.02,.92,.2),rib);for(const s of[-1,1])put(new THREE.TorusGeometry(.2,.07,6,12).scale(1,.72,1).rotateZ(s*.5).translate(s*.2,.62,0),rib);put(new THREE.SphereGeometry(.11,8,6).translate(0,.52,0),rib);
  const o=merge(L),w=new Float32Array(o.attributes.position.count*3);let k=0;for(const g of L){w.set(g.attributes.color.array,k);k+=g.attributes.color.array.length}o.setAttribute('color',new THREE.BufferAttribute(w,3));return o}
D.build=ctx=>{X=ctx;bow=X.add(SANI.target());bow.traverse(o=>{o.frustumCulled=false});box=D.gift=X.add(new THREE.Mesh(boxG('#d8202a','#ffd257'),new THREE.MeshBasicMaterial({vertexColors:true,fog:false})))};
D.reset=()=>{if(bow)bow.visible=box.visible=false};
// бант у ладони, пока Дед ждёт; потом коробка летит из окна, растёт до великаньей, прыгает на посох и взрывается ударом
D.step=dt=>{if(!X)return;const C=CLASH,T=C.T-C.TA;if(!C.on||T<0||dead){D.reset();return}pt+=dt?C.dt:0;const u=NY.mor.userData,w=!C.thr;u.palm(h);bow.visible=w&&C.M>.12||C.thr&&T<.6;if(bow.visible){const cd=cam.position.distanceTo(h);bow.position.copy(h);bow.position.y+=5.5;bow.rotation.y=Math.atan2(cam.position.x-h.x,cam.position.z-h.z);bow.scale.setScalar(clamp(cd/9,3,9));bow.userData.set(w?1:2,w?C.M:T)}
  box.visible=!w&&T<C.HF;if(!box.visible)return;const m=box;
  if(T<C.FLY){const k=T/C.FLY,e=k*(.55+.45*k);m.position.lerpVectors(C.from,h,e);m.position.y+=Math.sin(e*Math.PI)*C.from.distanceTo(h)*.10;m.scale.setScalar(lerp(.42,SZ,Math.pow(e,1.25)));m.rotation.set(T*5,T*4,T*2);for(let i=0;i<2;i++)emit(m.position.x,m.position.y,m.position.z,(RND()-.5)*9,(RND()-.5)*9,(RND()-.5)*9,1.6,1,.35,.9,.10+m.scale.x*.10,.7,1,.2)}
  else{const e=sst(C.FLY+.10,C.FLY+.52,T);u.tip.getWorldPosition(a);m.position.lerpVectors(h,a,e);m.position.y+=Math.sin(e*Math.PI)*9+(1-e)*2.5;m.scale.setScalar(SZ*lerp(1,1.25,e));m.rotation.set(.25,pt*3,.15+e*pt*5);if(e>.9)for(let i=0;i<3;i++)emit(m.position.x+(RND()-.5)*6,m.position.y+(RND()-.5)*6,m.position.z+(RND()-.5)*6,(RND()-.5)*8,(RND()-.5)*8,(RND()-.5)*8,...(i?[1.5,1.0,.35]:[.6,.85,1.3]),.9,.9+RND()*1.4,1,1,1)}};
{const t=DEMO.toss;DEMO.toss=()=>CLASH.on?CLASH.toss():t()}
D.rows=()=>D.all?[['Подарок Деду',D.all>1?'кинул сам':'кинула Снегурочка']]:[];
{const q=POLE.rows;POLE.rows=()=>[...D.rows(),...q()]}
return D})();
