/* Red Roof — interactive 3D sandwich-panel hero.
   Geometry is generated in code (not a fixed GLB) so thickness, panel type and core update live.
   Needs THREE r128 and GSAP 3 loaded before this file. */
(function(){
'use strict';
const root=document.getElementById('hx');
if(!root)return;
const $=s=>root.querySelector(s);
const cvs=$('#hxCanvas'),svg=$('#hxLines'),labBox=$('#hxLabels'),fb=$('#hxFallback');
const RM=matchMedia('(prefers-reduced-motion: reduce)');
function fail(){root.classList.add('nogl');if(fb)fb.hidden=false}
if(!window.THREE||!window.gsap){fail();return}
const THREE=window.THREE,gsap=window.gsap;
let R3;try{R3=new THREE.WebGLRenderer({canvas:cvs,antialias:true,alpha:true,preserveDrawingBuffer:false,powerPreference:'high-performance'})}catch(e){fail();return}
if(!R3.getContext()){fail();return}

/* ---------------- data (only the specifications given by Red Roof) ---------------- */
const RAL=[["9003","#ECECE7"],["9002","#D7D5CB"],["9010","#F1ECE1"],["7004","#9B9B9B"],["7040","#9DA1AA"],["7016","#383E42"],["9005","#151618"],["3005","#5E2129"],["3009","#642424"],["3020","#BB1E10"],["3011","#781F19"],["1019","#A48F7A"],["7024","#474A50"]];
const TH=[50,75,100];
const TXT={
 uz:{type:"Panel turi",roof:"Tom",wall:"Devor",core:"Izolyatsiya",basalt:"Bazalt",eps:"EPS",th:"Qalinligi",col:"Rang",hint:"Panel ustiga kursorni olib boring",hintT:"Qatlamlarni ko'rish uchun panelga teging",open:"Qatlamlarni ko'rsatish",close:"Panelni yig'ish",mm:"mm",
  rowsCol:"Rang",rowsProf:"Profil",profRoof:"Trapetsiyasimon qovurg'ali",profWall:"Tekis",rowsTh:"Qalinligi",rowsDen:"Zichligi",rowsType:"Panel",tRoof:"Tom paneli",tWall:"Devor paneli",
  c:[["Tashqi metall qoplama","Profillangan, ruxlangan va polimer bilan qoplangan po‘lat tunuka. Tashqi muhit ta’siridan himoyalaydi."],
     ["Yopishtiruvchi qatlam","Metall qoplama va izolyatsiya materialini biriktiradi."],
     ["Bazalt izolyatsiyasi","Issiqlik va tovush izolyatsiyasini ta’minlaydi."],
     ["Ichki metall qoplama","Panelning ichki himoya yuzasi."],
     ["Biriktiruvchi qulf","Panellarni bir-biriga ulash uchun mo‘ljallangan maxsus profil."]],
  epsC:["EPS izolyatsiyasi","Penoplast (kengaytirilgan polistirol) plitalari — issiqlik izolyatsiyasini ta’minlaydi."]},
 ru:{type:"Тип панели",roof:"Кровля",wall:"Стена",core:"Утеплитель",basalt:"Базальт",eps:"EPS",th:"Толщина",col:"Цвет",hint:"Наведите курсор на панель",hintT:"Коснитесь панели, чтобы увидеть слои",open:"Показать слои",close:"Собрать панель",mm:"мм",
  rowsCol:"Цвет",rowsProf:"Профиль",profRoof:"Трапециевидные рёбра",profWall:"Гладкий",rowsTh:"Толщина",rowsDen:"Плотность",rowsType:"Панель",tRoof:"Кровельная панель",tWall:"Стеновая панель",
  c:[["Наружная металлическая обшивка","Профилированный оцинкованный стальной лист с полимерным покрытием. Защищает от воздействия внешней среды."],
     ["Клеевой слой","Соединяет металлическую обшивку с утеплителем."],
     ["Базальтовый утеплитель","Обеспечивает тепло- и звукоизоляцию."],
     ["Внутренняя металлическая обшивка","Внутренняя защитная поверхность панели."],
     ["Соединительный замок","Специальный профиль для соединения панелей между собой."]],
  epsC:["Утеплитель EPS","Плиты пенополистирола — обеспечивают теплоизоляцию."]},
 en:{type:"Panel type",roof:"Roof",wall:"Wall",core:"Insulation",basalt:"Basalt",eps:"EPS",th:"Thickness",col:"Colour",hint:"Move the cursor over the panel",hintT:"Tap the panel to see its layers",open:"Show the layers",close:"Assemble the panel",mm:"mm",
  rowsCol:"Colour",rowsProf:"Profile",profRoof:"Trapezoidal ribs",profWall:"Flat",rowsTh:"Thickness",rowsDen:"Density",rowsType:"Panel",tRoof:"Roof panel",tWall:"Wall panel",
  c:[["Outer metal skin","Profiled, galvanised and polymer-coated steel sheet. Protects against the outside environment."],
     ["Adhesive layer","Bonds the metal skin to the insulation."],
     ["Basalt insulation","Provides thermal and acoustic insulation."],
     ["Inner metal skin","The panel's inner protective surface."],
     ["Interlocking joint","A special profile for joining panels to each other."]],
  epsC:["EPS insulation","Expanded polystyrene boards — provide thermal insulation."]}};
const lang=()=>TXT[document.documentElement.lang]?document.documentElement.lang:'uz';
const st={roof:1,core:0,th:2,col:9,open:0,hover:-1,sel:-1};

/* ---------------- textures ---------------- */
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function cv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')]}
const ANI=R3.capabilities.getMaxAnisotropy();
function tex(c,srgb){const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANI;if(srgb)t.encoding=THREE.sRGBEncoding;return t}
// basalt mineral wool seen from the side: dense fibres running across the panel thickness, lamella joints
function basaltSide(){const N=1024,[c,g]=cv(N,N),R=rng(3);g.fillStyle='#b19a5d';g.fillRect(0,0,N,N);
 for(let i=0;i<420;i++){g.fillStyle=R()<.5?'rgba(120,100,52,.10)':'rgba(222,204,146,.12)';g.beginPath();g.ellipse(R()*N,R()*N,12+R()*40,40+R()*140,(R()-.5)*.5,0,7);g.fill()}
 const cols=['#6e5d2f','#8f7a42','#a68f53','#c6b27a','#ddcd97','#7d6b38','#b7a267'];
 for(let i=0;i<26000;i++){const x=R()*N,y=R()*N,l=8+R()*46,a=Math.PI/2+(R()-.5)*.75;g.strokeStyle=cols[(R()*cols.length)|0];g.globalAlpha=.18+R()*.5;g.lineWidth=.4+R()*1.2;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a+.5)*l*.5+(R()-.5)*5,y+Math.sin(a)*l*.5,x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}
 g.globalAlpha=1;for(let x=0;x<N;x+=N/4){g.fillStyle='rgba(70,58,28,.35)';g.fillRect(x,0,2,N);g.fillStyle='rgba(235,220,170,.18)';g.fillRect(x+2,0,1,N)}
 for(let i=0;i<30000;i++){g.fillStyle=R()<.5?'rgba(0,0,0,.07)':'rgba(255,255,255,.07)';g.fillRect(R()*N,R()*N,1,1)}return c}
// basalt seen from the face (fibre ends)
function basaltFace(){const N=1024,[c,g]=cv(N,N),R=rng(9);g.fillStyle='#ae975a';g.fillRect(0,0,N,N);
 const cols=['#6e5d2f','#94804a','#c6b27a','#ddcd97','#85723e'];
 for(let i=0;i<34000;i++){const x=R()*N,y=R()*N,l=2+R()*9,a=R()*7;g.strokeStyle=cols[(R()*cols.length)|0];g.globalAlpha=.25+R()*.5;g.lineWidth=.5+R();g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}
 g.globalAlpha=1;for(let y=0;y<N;y+=N/4){g.fillStyle='rgba(70,58,28,.3)';g.fillRect(0,y,N,2)}return c}
function epsTex(){const N=1024,[c,g]=cv(N,N),R=rng(11);g.fillStyle='#eae9e3';g.fillRect(0,0,N,N);
 for(let y=-10;y<N+14;y+=13)for(let x=-10;x<N+14;x+=13){const px=x+(R()-.5)*7+((y/13|0)%2)*6,py=y+(R()-.5)*7,r=5.5+R()*3.4,l=232+R()*20|0;
  g.fillStyle=`rgb(${l},${l},${l-5})`;g.beginPath();g.arc(px,py,r,0,7);g.fill();g.strokeStyle='rgba(120,116,100,.25)';g.lineWidth=1;g.stroke();g.fillStyle='rgba(255,255,255,.6)';g.beginPath();g.arc(px-r*.3,py-r*.3,r*.35,0,7);g.fill()}
 return c}
// micro-profile for steel skins (bump): fine lines along the panel length
function microBump(){const N=512,[c,g]=cv(N,N);g.fillStyle='#808080';g.fillRect(0,0,N,N);for(let i=0;i<N;i+=16){g.fillStyle='#6a6a6a';g.fillRect(i,0,3,N);g.fillStyle='#959595';g.fillRect(i+3,0,2,N)}return c}
const TXS={bS:tex(basaltSide(),1),bF:tex(basaltFace(),1),eps:tex(epsTex(),1),micro:tex(microBump(),0)};

/* ---------------- renderer / scene / studio light ---------------- */
R3.outputEncoding=THREE.sRGBEncoding;R3.toneMapping=THREE.ACESFilmicToneMapping;R3.toneMappingExposure=.9;
R3.shadowMap.enabled=true;R3.shadowMap.type=THREE.PCFSoftShadowMap;R3.setClearColor(0,0);
const scene=new THREE.Scene();
{ // studio environment: dark room with soft boxes, so steel and coatings get believable reflections
 const es=new THREE.Scene();es.background=new THREE.Color('#0d0e10');
 const box=(w,h,c,i,p,r)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),side:THREE.DoubleSide}));m.position.set(...p);m.lookAt(0,0,0);if(r)m.rotateZ(r);es.add(m)};
 box(8,3,'#ffffff',1.5,[0,6,3]);box(2,6,'#fff4e8',1.6,[-6,2,2]);box(2,6,'#e8efff',1.2,[6,2,-1]);box(5,1,'#ff3a2a',1.3,[0,1,-6]);box(12,12,'#1a1b1f',1,[0,-6,0]);
 const pm=new THREE.PMREMGenerator(R3);scene.environment=pm.fromScene(es,.04).texture;pm.dispose()}
const cam=new THREE.PerspectiveCamera(30,1,.05,50);
const key=new THREE.SpotLight(0xfff1e2,1.6,0,Math.PI/6,.6,1.2);key.position.set(2.6,4.2,3.2);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.0002;key.shadow.radius=4;scene.add(key,key.target);
const rim=new THREE.DirectionalLight(0xff2a1c,1.4);rim.position.set(-3,1.2,-3.5);scene.add(rim);
const fill=new THREE.DirectionalLight(0xbfd2ff,.45);fill.position.set(-3,2,3);scene.add(fill);
scene.add(new THREE.HemisphereLight(0x9aa3b3,0x101114,.35));
const floor=new THREE.Mesh(new THREE.PlaneGeometry(12,12),new THREE.ShadowMaterial({opacity:.42}));floor.rotation.x=-Math.PI/2;floor.position.y=-.32;floor.receiveShadow=true;scene.add(floor);

/* ---------------- panel model ---------------- */
const pivot=new THREE.Group();scene.add(pivot);
let P=null,parts=[],meshes=[],disp=[];
const W=1.0,LEN=1.35,SK=.0018,AD=.0035,RIB=.04;   // m; skin / adhesive drawn slightly thicker than real so they read on screen
const lin=h=>new THREE.Color(h).convertSRGBToLinear();
function steel(hex,bump){return new THREE.MeshPhysicalMaterial({color:lin(hex),metalness:.3,roughness:.36,clearcoat:.8,clearcoatRoughness:.16,envMapIntensity:.75,bumpMap:bump?TXS.micro:null,bumpScale:.002})}
function coreMats(core,t){
 const side=(u,v)=>{const m=new THREE.MeshStandardMaterial({map:(core?TXS.eps:TXS.bS).clone(),roughness:.95,metalness:0,envMapIntensity:.35,bumpMap:(core?TXS.eps:TXS.bS).clone(),bumpScale:core?.0008:.0016});[m.map,m.bumpMap].forEach(x=>{x.needsUpdate=true;x.repeat.set(u/(core?.22:.3),v/(core?.22:.3))});return m};
 const face=(u,v)=>{const m=new THREE.MeshStandardMaterial({map:(core?TXS.eps:TXS.bF).clone(),roughness:.95,envMapIntensity:.3});m.map.needsUpdate=true;m.map.repeat.set(u/(core?.22:.3),v/(core?.22:.3));return m};
 return [side(LEN,t),side(LEN,t),face(W,LEN),face(W,LEN),side(W,t),side(W,t)]}
function ribShape(width,thick,withLapRib){ // trapezoid profile of the outer roof skin (x across, y up)
 const pts=[],p=.2,h=RIB;let x=-width/2;pts.push([x,0]);
 while(x<width/2-1e-6){const q=[[.055,0],[.078,h],[.122,h],[.145,0],[.2,0]];for(const [dx,dy] of q){const xx=Math.min(width/2,x+dx);pts.push([xx,dy])}x+=p}
 if(withLapRib){const e=width/2;pts.push([e+.023,h],[e+.06,h],[e+.06,h-.012])}
 const s=new THREE.Shape();s.moveTo(pts[0][0],pts[0][1]);pts.forEach(q=>s.lineTo(q[0],q[1]));
 for(let i=pts.length-1;i>=0;i--)s.lineTo(pts[i][0],pts[i][1]-thick);return s}
function extrude(shape,len){const g=new THREE.ExtrudeGeometry(shape,{depth:len,bevelEnabled:false,curveSegments:1});g.translate(0,0,-len/2);return g}
function build(){
 if(P){pivot.remove(P);disp.forEach(d=>d.dispose&&d.dispose());disp=[]}
 P=new THREE.Group();pivot.add(P);parts=[];meshes=[];
 const t=TH[st.th]/1000,hex=RAL[st.col][1],roof=!!st.roof;
 const add=(m,ci,grp)=>{m.castShadow=m.receiveShadow=true;m.userData.ci=ci;grp.add(m);meshes.push(m);disp.push(m.geometry);[].concat(m.material).forEach(x=>{disp.push(x);if(x.map)disp.push(x.map)})};
 const mk=(ci,base,dir)=>{const g=new THREE.Group();g.userData={ci,base:base.clone(),dir:dir.clone()};g.position.copy(base);P.add(g);parts[ci]=parts[ci]||[];parts[ci].push(g);return g};
 // 4 inner skin
 const g4=mk(3,new THREE.Vector3(0,SK/2,0),new THREE.Vector3(0,-1,0));
 add(new THREE.Mesh(new THREE.BoxGeometry(W,SK,LEN),steel('#D7D5CB',1)),3,g4);
 // 2 adhesive (two films: under and over the core) — one component
 const adM=()=>new THREE.MeshPhysicalMaterial({color:lin('#e6c25e'),roughness:.18,metalness:0,clearcoat:1,transparent:true,opacity:.62,envMapIntensity:1});
 const y1=SK+AD/2,yc=SK+AD+t/2,y2=SK+AD+t+AD/2,y3=SK+2*AD+t;
 const g2a=mk(1,new THREE.Vector3(0,y1,0),new THREE.Vector3(0,-.5,0));add(new THREE.Mesh(new THREE.BoxGeometry(W*.995,AD,LEN*.995),adM()),1,g2a);
 const g2b=mk(1,new THREE.Vector3(0,y2,0),new THREE.Vector3(0,.5,0));add(new THREE.Mesh(new THREE.BoxGeometry(W*.995,AD,LEN*.995),adM()),1,g2b);
 // 3 insulation core with groove on the left edge
 const g3=mk(2,new THREE.Vector3(0,yc,0),new THREE.Vector3(0,0,0));
 add(new THREE.Mesh(new THREE.BoxGeometry(W,t,LEN),coreMats(st.core,t)),2,g3);
 const grooveH=t*.36,grooveD=.018;const gm=new THREE.MeshStandardMaterial({color:'#2a2418',roughness:1});
 const gr=new THREE.Mesh(new THREE.BoxGeometry(grooveD,grooveH,LEN*1.001),gm);gr.position.set(-W/2+grooveD/2-.0005,0,0);add(gr,2,g3);
 // 1 outer skin
 const g1=mk(0,new THREE.Vector3(0,y3,0),new THREE.Vector3(0,1,0));
 if(roof){const m=new THREE.Mesh(extrude(ribShape(W,SK,true),LEN),steel(hex,0));m.position.y=SK;add(m,0,g1)}
 else{const m=new THREE.Mesh(new THREE.BoxGeometry(W,SK,LEN),steel(hex,1));m.position.y=SK/2;add(m,0,g1)}
 // 5 interlocking joint: steel-wrapped tongue on the right edge, exploded sideways
 const g5=mk(4,new THREE.Vector3(W/2,yc,0),new THREE.Vector3(1,0,0));
 const tg=new THREE.Mesh(new THREE.BoxGeometry(grooveD-.002,grooveH-.004,LEN),coreMats(st.core,grooveH)[0]);tg.position.x=(grooveD-.002)/2;tg.material=[...coreMats(st.core,grooveH)];add(tg,4,g5);
 const wrap=steel('#cfd2d4',0);
 [[grooveD,SK,0,grooveH/2+SK/2],[grooveD,SK,0,-grooveH/2-SK/2],[SK,grooveH+2*SK,grooveD/2,0]].forEach(([w,h,ox,oy])=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,LEN),wrap);m.position.set(grooveD/2+ox,oy,0);add(m,4,g5)});
 const seal=new THREE.Mesh(new THREE.BoxGeometry(.006,.006,LEN),new THREE.MeshStandardMaterial({color:'#1b1b1d',roughness:.7}));seal.position.set(.003,grooveH/2+.006,0);add(seal,4,g5);
 // centre the stack and remember materials
 const H=y3+(roof?RIB+SK:SK);P.position.y=-H/2;floor.position.y=-H/2-.22;
 meshes.forEach(m=>{[].concat(m.material).forEach(x=>{x.userData.o={op:x.opacity,tr:x.transparent,em:x.emissive?x.emissive.clone():null}})});
 anchorsDirty=true;applyHighlight();setExplode(EX.v,true);
}
/* exploded offsets (m) per component */
const OFF=[.30,.16,0,.26,.24];
const EX={v:0},PER=[{v:0},{v:0},{v:0},{v:0},{v:0}];
function setExplode(_,force){if(!P)return;P.children.forEach(g=>{const u=g.userData;if(!u.dir)return;const k=PER[u.ci].v*OFF[u.ci]*(u.ci===1?(u.dir.y>0?1:1):1);g.position.copy(u.base).addScaledVector(u.dir,u.ci===1?k*1.15:k)});}

/* ---------------- labels + leader lines ---------------- */
const NS='http://www.w3.org/2000/svg';const lines=[],dots=[],labs=[];
for(let i=0;i<5;i++){const p=document.createElementNS(NS,'path');p.setAttribute('class','hx-ln');svg.appendChild(p);lines.push(p);
 const d=document.createElementNS(NS,'circle');d.setAttribute('r','4');d.setAttribute('class','hx-dot');svg.appendChild(d);dots.push(d);
 const b=document.createElement('button');b.type='button';b.className='hx-lab';b.dataset.ci=i;b.innerHTML='<i></i><span class="n"></span><span class="d"></span><dl></dl>';labBox.appendChild(b);labs.push(b)}
function labelText(){const L=TXT[lang()];
 labs.forEach((b,i)=>{let [n,d]=L.c[i];if(i===2&&st.core===1)[n,d]=L.epsC;b.querySelector('i').textContent=i+1;b.querySelector('.n').textContent=n;b.querySelector('.d').textContent=d;
  const rows=[];if(i===0){rows.push([L.rowsCol,'RAL '+RAL[st.col][0]]);if(st.roof)rows.push([L.rowsProf,L.profRoof])}
  if(i===2){rows.push([L.rowsTh,TH[st.th]+' '+L.mm]);if(st.core===0)rows.push([L.rowsDen,'100 kg/m³'])}
  if(i===4)rows.push([L.rowsType,st.roof?L.tRoof:L.tWall]);
  b.querySelector('dl').innerHTML=rows.map(([a,v])=>`<div><dt>${a}</dt><dd>${v}</dd></div>`).join('');
  b.setAttribute('aria-label',n+'. '+d)})}
const tmpV=new THREE.Vector3();let anchorsDirty=true;
function anchorOf(ci){ // a point on the visible front-right edge of each component, in world space
 const g=parts[ci]&&parts[ci][ci===1?1:0];if(!g)return null;const t=TH[st.th]/1000;
 const lp={0:[W*.18,st.roof?RIB*.6:SK,LEN*.38],1:[W*.38,0,LEN*.497],2:[W*.12,0,LEN*.5],3:[W*.3,0,LEN*.5],4:[.012,0,LEN*.42]}[ci];
 tmpV.set(...lp);g.localToWorld(tmpV);return tmpV.clone()}
function layoutLabels(){const w=cvs.clientWidth,h=cvs.clientHeight,show=PER.some(p=>p.v>.02);
 if(!show){labs.forEach(b=>b.classList.remove('on'));lines.forEach(l=>l.setAttribute('d',''));dots.forEach(d=>d.setAttribute('r','0'));return}
 const compact=w<640,items=[];
 for(let i=0;i<5;i++){const a=anchorOf(i);if(!a)continue;a.project(cam);items.push({i,x:(a.x+1)/2*w,y:(1-a.y)/2*h,k:PER[i].v})}
 // right column for the upper components, left column for the lower ones; spread to avoid overlaps
 const colR=compact?items:items.filter(o=>[0,1,2].includes(o.i)),colL=compact?[]:items.filter(o=>[3,4].includes(o.i));
 const place=(arr,side)=>{arr.sort((a,b)=>a.y-b.y);let lastB=-1e9;
  arr.forEach(o=>{const b=labs[o.i];const bh=b.offsetHeight||40;let y=Math.max(o.y,lastB+8+bh/2);y=Math.max(y,bh/2+52);o.ly=y;lastB=y+bh/2;o.bh=bh});
  const over=lastB-(h-6);if(over>0)arr.forEach(o=>o.ly-=over);
  arr.forEach(o=>{const b=labs[o.i],bh=o.bh;
   const bw=b.offsetWidth||200;o.lx=compact?w-bw-6:side==='r'?Math.min(w-bw-14,Math.max(o.x+70,w*.62)):Math.max(14,Math.min(o.x-70-bw,w*.38-bw));
   b.style.transform=`translate(${o.lx}px,${o.ly-bh/2}px)`;b.classList.add('on');b.style.opacity=Math.min(1,o.k*1.6);
   const ex=side==='r'?o.lx:o.lx+bw,elbow=side==='r'?ex-26:ex+26;
   lines[o.i].setAttribute('d',`M${o.x.toFixed(1)} ${o.y.toFixed(1)} L${elbow.toFixed(1)} ${o.ly.toFixed(1)} L${ex.toFixed(1)} ${o.ly.toFixed(1)}`);
   const len=Math.hypot(elbow-o.x,o.ly-o.y)+26;lines[o.i].style.strokeDasharray=len;lines[o.i].style.strokeDashoffset=len*(1-Math.min(1,o.k*1.25));
   dots[o.i].setAttribute('cx',o.x);dots[o.i].setAttribute('cy',o.y);dots[o.i].setAttribute('r',3.5*Math.min(1,o.k*2));
   lines[o.i].classList.toggle('act',st.hover===o.i);dots[o.i].classList.toggle('act',st.hover===o.i)})};
 place(colR,'r');place(colL,'l')}

/* ---------------- highlight ---------------- */
const RED=new THREE.Color('#ff2a1c');
function applyHighlight(){const h=st.hover;meshes.forEach(m=>{const mine=m.userData.ci===h;[].concat(m.material).forEach(x=>{const o=x.userData.o;if(!o)return;
  if(h<0){x.transparent=o.tr;x.opacity=o.op;if(x.emissive&&o.em)x.emissive.copy(o.em)}
  else if(mine){x.transparent=o.tr;x.opacity=o.op;if(x.emissive&&o.em)x.emissive.copy(o.em)}
  else{x.transparent=true;x.opacity=Math.min(o.op,.2);if(x.emissive&&o.em)x.emissive.copy(o.em)}
  x.depthWrite=!(x.transparent&&x.opacity<.5);x.needsUpdate=true})});
 labs.forEach((b,i)=>b.classList.toggle('act',i===h))}
function setHover(i){if(st.hover===i)return;st.hover=i;applyHighlight()}

/* ---------------- explode / assemble (GSAP) ---------------- */
let tl=null;
function explode(on){on=on?1:0;if(st.open===on)return;st.open=on;root.classList.toggle('open',!!on);
 const fast=RM.matches;if(tl)tl.kill();tl=gsap.timeline();
 const order=on?[0,4,1,3,2]:[2,3,1,4,0];
 order.forEach((ci,k)=>tl.to(PER[ci],{v:on,duration:fast?0:(on?1.05:.8),ease:on?'expo.out':'power3.inOut',onUpdate:setExplode},fast?0:k*(on?.07:.04)));
 tl.to(view,{zoom:on?.84:1,duration:fast?0:1.1,ease:'power2.out'},0);
 if(!on)setHover(-1);
 $('#hxToggle').textContent=on?TXT[lang()].close:TXT[lang()].open;$('#hxToggle').setAttribute('aria-pressed',!!on)}

/* ---------------- camera, rotation from cursor ---------------- */
const view={zoom:1,rx:0,ry:0,tx:0,ty:0};
function frame(){const w=cvs.clientWidth,h=cvs.clientHeight;if(!w||!h)return;R3.setPixelRatio(Math.min(2,window.devicePixelRatio||1));R3.setSize(w,h,false);cam.aspect=w/h;
 const narrow=w/h<1.1;cam.fov=narrow?40:30;cam.updateProjectionMatrix()}
const ro=new ResizeObserver(frame);ro.observe(cvs);frame();
const hero=root.closest('section')||root;
hero.addEventListener('pointermove',e=>{if(RM.matches||e.pointerType==='touch')return;const r=hero.getBoundingClientRect();view.tx=((e.clientX-r.left)/r.width-.5);view.ty=((e.clientY-r.top)/r.height-.5)});
hero.addEventListener('pointerleave',()=>{view.tx=0;view.ty=0});

/* ---------------- picking ---------------- */
const ray=new THREE.Raycaster(),mv=new THREE.Vector2();
function pick(e){const r=cvs.getBoundingClientRect();mv.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(mv,cam);
 const hit=ray.intersectObjects(meshes,false).find(h=>{const ms=[].concat(h.object.material);return ms.some(x=>x.opacity>.3)})||ray.intersectObjects(meshes,false)[0];return hit?hit.object.userData.ci:-1}
let leaveT=0;
cvs.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const ci=pick(e);cvs.style.cursor=ci>=0?'pointer':'';if(ci>=0){clearTimeout(leaveT);explode(1);if(st.open)setHover(ci)}else if(st.open&&st.sel<0)setHover(-1)});
root.addEventListener('pointerleave',e=>{if(e.pointerType==='touch')return;clearTimeout(leaveT);leaveT=setTimeout(()=>{st.sel=-1;explode(0)},260)});
root.addEventListener('pointerenter',()=>clearTimeout(leaveT));
cvs.addEventListener('click',e=>{const ci=pick(e);if(ci<0){if(e.pointerType==='touch'||matchMedia('(hover:none)').matches)explode(0);return}
 if(!st.open){explode(1);return}st.sel=ci;setHover(ci)});
labBox.addEventListener('pointerover',e=>{const b=e.target.closest('.hx-lab');if(b)setHover(+b.dataset.ci)});
labBox.addEventListener('focusin',e=>{const b=e.target.closest('.hx-lab');if(b)setHover(+b.dataset.ci)});
labBox.addEventListener('click',e=>{const b=e.target.closest('.hx-lab');if(b){st.sel=+b.dataset.ci;setHover(st.sel)}});
$('#hxToggle').addEventListener('click',()=>explode(!st.open));
root.addEventListener('keydown',e=>{if(e.key==='Escape')explode(0)});

/* ---------------- controls ---------------- */
const ctl=$('#hxCtl');
function seg(k,opts){return `<div class="hx-seg" role="group" data-k="${k}">${opts.map((o,i)=>`<button type="button" data-v="${i}" aria-pressed="${st[k]===i}">${o}</button>`).join('')}</div>`}
function renderCtl(){const L=TXT[lang()];
 ctl.innerHTML=`<div class="hx-g"><span>${L.type}</span>${seg('roof',[L.wall,L.roof])}</div><div class="hx-g"><span>${L.core}</span>${seg('core',[L.basalt,L.eps])}</div><div class="hx-g"><span>${L.th}, ${L.mm}</span>${seg('th',TH.map(String))}</div>`+
 `<div class="hx-g hx-col"><span>${L.col} <b>RAL ${RAL[st.col][0]}</b></span><div class="hx-sw" role="group">${RAL.map((r,i)=>`<button type="button" data-k="col" data-v="${i}" style="background:${r[1]}" aria-label="RAL ${r[0]}" title="RAL ${r[0]}" aria-pressed="${st.col===i}"></button>`).join('')}</div></div>`;
 $('#hxHint').textContent=matchMedia('(hover:none)').matches?L.hintT:L.hint;$('#hxToggle').textContent=st.open?L.close:L.open;labelText()}
ctl.addEventListener('click',e=>{const b=e.target.closest('button[data-v]');if(!b)return;const k=b.dataset.k||b.parentElement.dataset.k;st[k]=+b.dataset.v;
 renderCtl();if(k==='col'){meshes.forEach(m=>{if(m.userData.ci===0)[].concat(m.material).forEach(x=>x.color.copy(lin(RAL[st.col][1])))});}else{build();if(!RM.matches)gsap.fromTo(pivot.scale,{x:.97,y:.97,z:.97},{x:1,y:1,z:1,duration:.6,ease:'back.out(2)'})}});
new MutationObserver(renderCtl).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});

/* ---------------- loop (paused when off screen) ---------------- */
let vis=true,raf=0;const clock=new THREE.Clock();
new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis&&!raf)raf=requestAnimationFrame(loop)}).observe(root);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&vis&&!raf)raf=requestAnimationFrame(loop)});
function loop(){raf=0;if(!vis||document.hidden)return;const dt=Math.min(.05,clock.getDelta()),tt=clock.elapsedTime;
 const idle=RM.matches?0:Math.sin(tt*.35)*.06;
 view.ry+=((view.tx*.55+idle)-view.ry)*Math.min(1,dt*3.2);view.rx+=((view.ty*.22)-view.rx)*Math.min(1,dt*3.2);
 pivot.rotation.set(.0+view.rx,-.62+view.ry,0);const cmp=cvs.clientWidth<640;pivot.position.x+=(((cmp&&st.open)?-.34:0)-pivot.position.x)*Math.min(1,dt*4);
 const d=3.05/view.zoom*(cam.fov>35?(cmp?1.02:1.18):1);cam.position.set(d*.06,d*.52,d*.86);cam.lookAt(0,-.02,0);
 R3.render(scene,cam);layoutLabels();raf=requestAnimationFrame(loop)}
renderCtl();build();root.classList.add('ready');raf=requestAnimationFrame(loop);
window.__hx={st,explode,setHover,build,PER,view,setExplode,render:()=>{pivot.rotation.set(view.rx,-.62+view.ry,0);const cmp=cvs.clientWidth<640;pivot.position.x=(cmp&&st.open)?-.34:0;const d=3.05/view.zoom*(cam.fov>35?(cmp?1.02:1.18):1);cam.position.set(d*.06,d*.52,d*.86);cam.lookAt(0,-.02,0);R3.render(scene,cam);layoutLabels()}};
})();
