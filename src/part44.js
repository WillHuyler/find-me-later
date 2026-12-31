/* ===== 1662 ARROW CUBE: puzzle generator and solver (pure logic) ===== */
const AC_DIRS=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
function acRng(seed){let s=(seed>>>0)||1;return ()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}}
// a path is a list of cells; it leaves the cube by sliding rigidly in direction d
function acSweepClear(N,occ,cells,d,selfId){for(const c of cells){let x=c[0]+d[0],y=c[1]+d[1],z=c[2]+d[2];while(x>=0&&y>=0&&z>=0&&x<N&&y<N&&z<N){const o=occ[(x*N+y)*N+z];if(o>=0&&o!==selfId)return false;x+=d[0];y+=d[1];z+=d[2]}}return true}
function acGen(N,seed,opt){opt=opt||{};const R=acRng(seed);const occ=new Int16Array(N*N*N).fill(-1);const paths=[];const minL=opt.minL||2,maxL=opt.maxL||Math.min(6,N+1);
  const idx=(x,y,z)=>(x*N+y)*N+z;const inb=(x,y,z)=>x>=0&&y>=0&&z>=0&&x<N&&y<N&&z<N;
  let fails=0;const target=opt.fill||.78;
  while(fails<900){const filled=paths.reduce((a,p)=>a+p.cells.length,0);if(filled>=target*N*N*N)break;
    // pick an exit direction and an empty head cell, then grow the path backwards so its last segment points out
    const d=AC_DIRS[Math.floor(R()*6)];const free=[];for(let x=0;x<N;x++)for(let y=0;y<N;y++)for(let z=0;z<N;z++)if(occ[idx(x,y,z)]<0)free.push([x,y,z]);if(!free.length)break;
    const head=free[Math.floor(R()*free.length)];const L=minL+Math.floor(R()*(maxL-minL+1));const cells=[head];const used=new Set([head.join()]);
    // first step back is opposite the exit so the arrow reads as straight at its tip
    let cur=head,prevDir=[-d[0],-d[1],-d[2]],ok=true;
    for(let k=1;k<L;k++){let opts=k===1?[prevDir]:AC_DIRS.filter(q=>!(q[0]===-prevDir[0]&&q[1]===-prevDir[1]&&q[2]===-prevDir[2]));
      // keep turns readable: prefer continuing straight, allow turns that are not along the exit axis
      opts=opts.filter(q=>!(q[0]===d[0]&&q[1]===d[1]&&q[2]===d[2]));const sh=opts.slice().sort(()=>R()-.5);if(k>1&&R()<.5)sh.unshift(prevDir);
      let moved=false;for(const q of sh){const n=[cur[0]+q[0],cur[1]+q[1],cur[2]+q[2]];if(!inb(...n)||occ[idx(...n)]>=0||used.has(n.join()))continue;cells.push(n);used.add(n.join());cur=n;prevDir=q;moved=true;break}
      if(!moved){if(cells.length<minL)ok=false;break}}
    if(!ok){fails++;continue}
    const id=paths.length;// insertion rule: its exit sweep must be clear of everything placed so far
    if(!acSweepClear(N,occ,cells,d,id)){fails++;continue}
    // the path itself must not lie inside its own sweep (no cell directly "ahead" of another of its cells blocks nothing, but keep shapes sane)
    cells.forEach(c=>occ[idx(...c)]=id);paths.push({id,cells:cells.slice().reverse(),d,color:id});fails=0}
  return {N,paths,seed}}
// removing a free piece never blocks another, so greedy removal decides solvability exactly
function acSolve(P){const N=P.N;const occ=new Int16Array(N*N*N).fill(-1);P.paths.forEach(p=>p.cells.forEach(c=>occ[(c[0]*N+c[1])*N+c[2]]=p.id));const left=new Set(P.paths.map(p=>p.id));const order=[];let prog=true;
  while(left.size&&prog){prog=false;for(const id of [...left]){const p=P.paths[id];if(acSweepClear(N,occ,p.cells,p.d,id)){p.cells.forEach(c=>occ[(c[0]*N+c[1])*N+c[2]]=-1);left.delete(id);order.push(id);prog=true}}}
  return {ok:left.size===0,order}}
function acFreeNow(P,removed){const N=P.N;const occ=new Int16Array(N*N*N).fill(-1);P.paths.forEach(p=>{if(!removed.has(p.id))p.cells.forEach(c=>occ[(c[0]*N+c[1])*N+c[2]]=p.id)});return P.paths.filter(p=>!removed.has(p.id)&&acSweepClear(N,occ,p.cells,p.d,p.id)).map(p=>p.id)}
function acBlocker(P,removed,id){const N=P.N;const occ=new Int16Array(N*N*N).fill(-1);P.paths.forEach(p=>{if(!removed.has(p.id))p.cells.forEach(c=>occ[(c[0]*N+c[1])*N+c[2]]=p.id)});const p=P.paths[id];for(const c of p.cells){let x=c[0]+p.d[0],y=c[1]+p.d[1],z=c[2]+p.d[2];while(x>=0&&y>=0&&z>=0&&x<N&&y<N&&z<N){const o=occ[(x*N+y)*N+z];if(o>=0&&o!==id)return o;x+=p.d[0];y+=p.d[1];z+=p.d[2]}}return -1}
// depth: how many removal rounds the puzzle needs, a fair difficulty measure
function acDepth(P){const N=P.N;const removed=new Set();let rounds=0;while(removed.size<P.paths.length){const f=acFreeNow(P,removed);if(!f.length)return -1;f.forEach(i=>removed.add(i));rounds++}return rounds}
const AC_LV=[];{const plan=[[3,3],[3,4],[3,5],[4,4],[4,5],[4,5],[4,6],[4,6],[4,6],[5,5],[5,6],[5,6],[5,7],[5,7],[5,8],[5,8],[6,6],[6,7],[6,7],[6,8],[6,8],[6,8],[6,9],[6,9]];plan.forEach(([N,depth],i)=>AC_LV.push({N,depth,seed:1662+i*831}))}
function acLevel(n){const L=AC_LV[Math.max(0,Math.min(AC_LV.length-1,n-1))];// search seeds until the puzzle is solvable and deep enough
  let best=null;for(let k=0;k<60;k++){const P=acGen(L.N,L.seed+k*97,{fill:.8});const s=acSolve(P);if(!s.ok)continue;const dp=acDepth(P);P.depth=dp;if(!best||Math.abs(dp-L.depth)<Math.abs(best.depth-L.depth))best=P;if(dp>=L.depth)break}return best}


/* ===== 1662 ARROW CUBE: 3D host ===== */
let ACR=null,ACG=null;
const AC_PAL=['#ff6b6b','#ffb347','#ffd93d','#6bcb77','#4d96ff','#9b72ff','#ff7eb6','#2ec4b6','#f4a261','#e76f51','#90be6d','#43aa8b'];
const AC_CSS=`#acw{position:absolute;inset:0;z-index:6;pointer-events:none;color:#fff;font-family:Fredoka,sans-serif;user-select:none;-webkit-user-select:none}
#acw .hud{position:absolute;left:8px;right:8px;top:8px;display:flex;gap:6px;justify-content:space-between}
#acw .pill{background:rgba(10,20,40,.55);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);border:1.5px solid rgba(255,255,255,.3);border-radius:14px;padding:5px 10px;font-weight:700;font-size:15px;text-align:center;min-width:62px}
#acw .pill small{display:block;font-size:10px;font-weight:600;opacity:.8;letter-spacing:.04em}
#acw .tools{position:absolute;left:0;right:0;bottom:calc(10px + env(safe-area-inset-bottom));display:flex;justify-content:center;gap:10px;pointer-events:auto}
#acw .tb{min-width:66px;height:52px;border-radius:16px;border:2px solid rgba(255,255,255,.75);background:rgba(10,20,40,.55);color:#fff;font:700 13px Fredoka,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px}
#acw .tb b{font-size:18px;line-height:1}#acw .tb.on{background:#ffc23c;color:#2b1a3d;border-color:#ffc23c}
#acw .msg{position:absolute;left:50%;top:60px;transform:translateX(-50%);background:rgba(10,20,40,.7);border-radius:12px;padding:6px 12px;font-weight:600;font-size:14px;white-space:nowrap;transition:opacity .4s}
#acv{position:absolute;inset:0;width:100%;height:100%;z-index:1;display:block;touch-action:none}`;
async function arrowPlay(lv,endless){lv=Math.max(1,Math.min(AC_LV.length,lv||1));leave();mode='arrow';const tok=sceneToken;const vsTurn=VS&&VS.id==='arrow'?VS.turn:null;
 setTitle('The 1662 Arrow Cube',vsTurn?(vsTurn==='will'?"Will's turn":"Kat's turn"):endless?'Endless':'Puzzle '+lv);STAGE.style.visibility='hidden';
 if(!document.getElementById('acss')){const st=document.createElement('style');st.id='acss';st.textContent=AC_CSS;document.head.appendChild(st)}
 let cv=$('acv');if(!cv){cv=document.createElement('canvas');cv.id='acv';$('stageWrap').appendChild(cv)}cv.style.display='block';
 const w=document.createElement('div');w.id='acw';$('stageWrap').appendChild(w);w.innerHTML=`<div class="msg">Loading the cube…</div>`;
 panel(`<div class="row"><button class="btn n" id="acQuit">Leave</button><button class="btn w" id="acHow">How to play</button></div>`);$('acQuit').onclick=()=>{ac();arcadeHome()};$('acHow').onclick=()=>acHowTo();
 let THREE;try{[THREE]=await ccLibs()}catch(e){if(tok!==sceneToken)return;w.innerHTML=`<div class="msg" style="pointer-events:auto">The 3D cube couldn't load. <button class="btn g" id="acRetry">Try again</button></div>`;$('acRetry').onclick=()=>arrowPlay(lv,endless);return}
 if(tok!==sceneToken)return;
 if(!ACR&&window.FML_CCRENDER)ACR=window.FML_CCRENDER(THREE);if(!ACR){ACR=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});ACR.toneMapping=THREE.ACESFilmicToneMapping;ACR.outputColorSpace=THREE.SRGBColorSpace}
 ACR.setPixelRatio(Math.min(2,window.devicePixelRatio||1));ACR.shadowMap.enabled=true;
 const P=endless?acGen(4+Math.floor(Math.random()*3),Math.floor(Math.random()*1e9),{fill:.8}):acLevel(lv);if(endless&&!acSolve(P).ok)return arrowPlay(lv,true);
 const N=P.N;trackStart('arrow',lv);
 // ---- scene ----
 const scene=new THREE.Scene();const cam=new THREE.PerspectiveCamera(38,1,.1,200);let dist=N*3.1+3;
 const sky=new THREE.Mesh(new THREE.SphereGeometry(80,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{a:{value:new THREE.Color('#0d2440')},b:{value:new THREE.Color('#1f5f73')},c:{value:new THREE.Color('#ffb98a')}},vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 a,b,c;varying vec3 p;void main(){float h=p.y;vec3 col=mix(b,a,smoothstep(0.,.8,h));col=mix(col,c,smoothstep(.0,-.6,h)*.6);gl_FragColor=vec4(col,1.);}'}));scene.add(sky);
 try{const pm=new THREE.PMREMGenerator(ACR);const es=new THREE.Scene();es.add(sky.clone());const k1=new THREE.Mesh(new THREE.PlaneGeometry(30,10),new THREE.MeshBasicMaterial({color:new THREE.Color(6,5.6,5),side:THREE.DoubleSide}));k1.position.set(-14,18,10);k1.lookAt(0,0,0);es.add(k1);const k2=new THREE.Mesh(new THREE.PlaneGeometry(20,8),new THREE.MeshBasicMaterial({color:new THREE.Color(1.2,2.2,3),side:THREE.DoubleSide}));k2.position.set(16,6,-8);k2.lookAt(0,0,0);es.add(k2);scene.environment=pm.fromScene(es,.03).texture;pm.dispose()}catch(e){}
 scene.add(new THREE.HemisphereLight('#dff4ff','#3a2a40',scene.environment?.35:1));const key=new THREE.DirectionalLight('#fff2e0',2.2);key.position.set(-6,10,8);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-N*1.4,right:N*1.4,top:N*1.4,bottom:-N*1.4,near:1,far:40});key.shadow.bias=-.0005;scene.add(key);
 const ped=new THREE.Mesh(new THREE.CylinderGeometry(N*.62,N*.7,.35,64),new THREE.MeshPhysicalMaterial({color:'#1b2a3f',roughness:.25,metalness:.6,clearcoat:1}));ped.position.y=-N/2-1.3;ped.receiveShadow=true;scene.add(ped);
 const G=new THREE.Group();scene.add(G);const off=(N-1)/2;const C=c=>new THREE.Vector3(c[0]-off,c[1]-off,c[2]-off);
 // glass frame showing the cube's edges
 const frame=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(N,N,N)),new THREE.LineBasicMaterial({color:'#bfe9ff',transparent:true,opacity:.35}));G.add(frame);
 // ---- path meshes ----
 const segG=new THREE.CylinderGeometry(.17,.17,1,20,1),jointG=new THREE.SphereGeometry(.17,20,14),headG=new THREE.ConeGeometry(.33,.5,24),tailG=new THREE.SphereGeometry(.21,20,14);headG.translate(0,.25,0);
 const pieces=P.paths.map(p=>{const grp=new THREE.Group();const col=new THREE.Color(AC_PAL[p.id%AC_PAL.length]);const m=new THREE.MeshPhysicalMaterial({color:col,roughness:.28,metalness:.05,clearcoat:1,clearcoatRoughness:.15,emissive:new THREE.Color('#000000'),transparent:true,opacity:1});
   const pts=p.cells.map(C);pts.forEach((v,i)=>{const j=new THREE.Mesh(i===0?tailG:jointG,m);j.position.copy(v);grp.add(j);if(i>0){const a=pts[i-1],len=a.distanceTo(v);const s=new THREE.Mesh(segG,m);s.scale.y=len;s.position.copy(a).add(v).multiplyScalar(.5);s.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().sub(a).normalize());grp.add(s)}});
   const d=new THREE.Vector3(...p.d);const h=new THREE.Mesh(headG,m);h.position.copy(pts[pts.length-1]).addScaledVector(d,.18);h.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d);grp.add(h);
   grp.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.userData.pid=p.id}});G.add(grp);return {p,grp,m,state:'in',t:0,d}});
 // a golden otter egg hidden in one empty cell
 const occ=new Set();P.paths.forEach(p=>p.cells.forEach(c=>occ.add(c.join())));const empties=[];for(let x=0;x<N;x++)for(let y=0;y<N;y++)for(let z=0;z<N;z++)if(!occ.has([x,y,z].join()))empties.push([x,y,z]);
 const eggCell=empties.length?empties.sort((a,b)=>(Math.abs(a[0]-off)+Math.abs(a[1]-off)+Math.abs(a[2]-off))-(Math.abs(b[0]-off)+Math.abs(b[1]-off)+Math.abs(b[2]-off)))[0]:null;let egg=null;
 if(eggCell){egg=new THREE.Mesh(new THREE.SphereGeometry(.24,24,18),new THREE.MeshPhysicalMaterial({color:'#ffcf4a',metalness:1,roughness:.18,clearcoat:1,emissive:'#5a3a00',emissiveIntensity:.4}));egg.scale.set(1,1.3,1);egg.position.copy(C(eggCell));egg.userData.egg=1;G.add(egg)}
 G.quaternion.setFromEuler(new THREE.Euler(.5,-.65,0));
 // ---- HUD ----
 w.innerHTML=`<div class="hud"><div class="pill" id="acL">${P.paths.length}<small>ARROWS LEFT</small></div><div class="pill" id="acM">0<small>MOVES</small></div><div class="pill" id="acT">0:00<small>TIME</small></div></div><div class="msg" id="acMsg">Drag to turn the cube. Tap an arrow that has a clear path out.</div>
  <div class="tools"><button class="tb" id="acU"><b>↶</b>Undo</button><button class="tb" id="acX"><b>◎</b>X-ray</button><button class="tb" id="acH"><b>💡</b>Hint</button><button class="tb" id="acR"><b>⟲</b>Reset view</button></div>`;
 const removed=new Set(),hist=[];let moves=0,bumps=0,t0=performance.now(),xray=false,done=false,eggGot=false,hintId=-1;
 const say=(t)=>{const m=$('acMsg');if(m){m.textContent=t;m.style.opacity='1';clearTimeout(say.k);say.k=setTimeout(()=>{if($('acMsg'))$('acMsg').style.opacity='0'},2600)}};setTimeout(()=>{const m=$('acMsg');if(m&&!moves)m.style.opacity='0'},5000);
 const setX=()=>{pieces.forEach(pc=>{if(pc.state==='in'){pc.m.opacity=xray?.32:1;pc.m.depthWrite=!xray}});$('acX').classList.toggle('on',xray)};
 // ---- input: drag to rotate, pinch to zoom, tap to pick ----
 const ray=new THREE.Raycaster(),ptr=new THREE.Vector2();const touches=new Map();let dragId=null,lx=0,ly=0,moved=0,pinch0=0,dist0=dist;
 const pick=(x,y)=>{const r=cv.getBoundingClientRect();ptr.set(((x-r.left)/r.width)*2-1,-((y-r.top)/r.height)*2+1);ray.setFromCamera(ptr,cam);const objs=[];pieces.forEach(pc=>{if(pc.state==='in')pc.grp.traverse(o=>{if(o.isMesh)objs.push(o)})});if(egg&&!eggGot)objs.push(egg);const hit=ray.intersectObjects(objs,false);
   if(!hit.length)return;if(xray){// in x-ray, prefer the nearest arrow that is free
     const f=new Set(acFreeNow(P,removed));const fh=hit.find(h=>h.object.userData.pid!=null&&f.has(h.object.userData.pid));if(fh)return tapPiece(fh.object.userData.pid)}
   const h=hit[0].object;if(h.userData.egg){if(h.userData.egg&&isOpen(eggCell)){eggGot=true;try{sfx.coin()}catch(e){}say('Golden otter egg found!');egg.userData.fly=0}else say('Clear the arrows around the golden egg to grab it');return}
   tapPiece(h.userData.pid)};
 const isOpen=c=>{// the egg can be taken once a clear line to the outside exists
   for(const d of AC_DIRS){let x=c[0]+d[0],y=c[1]+d[1],z=c[2]+d[2],ok=true;const left=new Set();P.paths.forEach(p=>{if(!removed.has(p.id))p.cells.forEach(q=>left.add(q.join()))});while(x>=0&&y>=0&&z>=0&&x<N&&y<N&&z<N){if(left.has([x,y,z].join())){ok=false;break}x+=d[0];y+=d[1];z+=d[2]}if(ok)return true}return false};
 function tapPiece(id){if(done||id==null)return;const pc=pieces[id];if(pc.state!=='in')return;const free=acFreeNow(P,removed).includes(id);
  if(free){removed.add(id);hist.push(id);moves++;pc.state='out';pc.t=0;try{sfx.whoosh()}catch(e){}if(typeof haptic==='function')haptic(12);if(hintId===id)hintId=-1;
   if(removed.size===P.paths.length)setTimeout(()=>acWin(),900)}
  else{bumps++;pc.state='bump';pc.t=0;try{sfx.bonk()}catch(e){}if(typeof haptic==='function')haptic(30);const b=acBlocker(P,removed,id);if(b>=0){pieces[b].flash=1}say('Blocked. Something is in its way.')}}
 cv.addEventListener('pointerdown',e=>{e.preventDefault();touches.set(e.pointerId,[e.clientX,e.clientY]);try{cv.setPointerCapture(e.pointerId)}catch(_){}if(touches.size===1){dragId=e.pointerId;lx=e.clientX;ly=e.clientY;moved=0}else if(touches.size===2){const [a,b]=[...touches.values()];pinch0=Math.hypot(a[0]-b[0],a[1]-b[1]);dist0=dist;dragId=null}});
 cv.addEventListener('pointermove',e=>{if(!touches.has(e.pointerId))return;touches.set(e.pointerId,[e.clientX,e.clientY]);if(touches.size===2){const [a,b]=[...touches.values()];const d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch0>0)dist=Math.max(N*1.6+2,Math.min(N*5+6,dist0*pinch0/d));return}
   if(e.pointerId!==dragId)return;const dx=e.clientX-lx,dy=e.clientY-ly;lx=e.clientX;ly=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);const qy=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),dx*.009),qx=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),dy*.009);G.quaternion.premultiply(qy).premultiply(qx)});
 const up=e=>{if(!touches.has(e.pointerId))return;touches.delete(e.pointerId);if(e.pointerId===dragId&&moved<9&&e.type==='pointerup')pick(e.clientX,e.clientY);if(e.pointerId===dragId)dragId=null;if(touches.size<2)pinch0=0};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 cv.addEventListener('wheel',e=>{e.preventDefault();dist=Math.max(N*1.6+2,Math.min(N*5+6,dist*(1+Math.sign(e.deltaY)*.08)))},{passive:false});
 $('acU').onclick=()=>{if(!hist.length||done)return;const id=hist.pop();removed.delete(id);const pc=pieces[id];pc.state='back';pc.t=0;moves++;try{sfx.tap()}catch(e){}};
 $('acX').onclick=()=>{xray=!xray;setX()};
 $('acH').onclick=()=>{const f=acFreeNow(P,removed);if(!f.length)return;hintId=f[Math.floor(Math.random()*f.length)];say('This one has a clear path out');try{sfx.spark&&sfx.spark()}catch(e){}};
 $('acR').onclick=()=>{G.quaternion.setFromEuler(new THREE.Euler(.5,-.65,0));dist=N*3.1+3};
 const sz=()=>{const r=$('stageWrap').getBoundingClientRect();const W=Math.max(50,r.width),H=Math.max(50,r.height);ACR.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix()};sz();window.addEventListener('resize',sz);
 const RM=!!(S.access&&S.access.motion);let raf=0,last=performance.now();
 loop={stop:false,cleanup:()=>{cancelAnimationFrame(raf);window.removeEventListener('resize',sz);scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material.dispose)o.material.dispose()});ACG=null;const x=$('acw');if(x)x.remove();const c=$('acv');if(c)c.style.display='none'}};const myLoop=loop;ACG={P,removed,pieces,tapPiece,G,cam};
 if(!S.tut.arrow){S.tut.arrow=1;save();setTimeout(()=>{if(loop===myLoop)acHowTo(true)},300)}
 function acWin(){if(done)return;done=true;const secs=Math.round((performance.now()-t0)/1000);const score=Math.max(100,10000-secs*15-bumps*80);const stars=bumps<=1?3:bumps<=4?2:1;
  S.arc.arrow=S.arc.arrow||{stars:{},eggs:0,best:0,endless:0};if(!endless&&stars>(S.arc.arrow.stars[lv]||0))S.arc.arrow.stars[lv]=stars;if(eggGot)S.arc.arrow.eggs++;if(endless)S.arc.arrow.endless++;save();try{sfx.win()}catch(e){}
  arcEnd('arrow',lv,score,true);if(VS&&VS.id==='arrow')return;
  const next=!endless&&lv<AC_LV.length;modal(`<div class="kick">Cube cleared</div><h2>${['','Nicely done','Great untangling','Flawless'][stars]}</h2><p style="font-size:28px;margin:4px 0">${'★'.repeat(stars)}${'☆'.repeat(3-stars)}</p><p>${P.paths.length} arrows in ${Math.floor(secs/60)}:${String(secs%60).padStart(2,'0')} · ${bumps} blocked taps${eggGot?' · golden otter egg found':''}</p>
   ${next?`<button class="btn g" id="acN">Next puzzle</button>`:`<button class="btn g" id="acE">Another endless cube</button>`}<button class="btn w" id="acA">Play again</button><button class="btn n" id="acB">Back to the arcade</button>`);
  if($('acN'))$('acN').onclick=()=>{closeModal();arrowPlay(lv+1)};if($('acE'))$('acE').onclick=()=>{closeModal();arrowPlay(lv,true)};$('acA').onclick=()=>{closeModal();arrowPlay(lv,endless)};$('acB').onclick=()=>{closeModal();arcadeHome()}}
 const step=now=>{if(myLoop.stop)return;raf=requestAnimationFrame(step);const dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now;if(document.getElementById('modal')?.classList.contains('on'))return;
  if(!done){const s=Math.floor((now-t0)/1000);$('acT').firstChild.nodeValue=Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
  $('acL').firstChild.nodeValue=String(P.paths.length-removed.size);$('acM').firstChild.nodeValue=String(moves);
  for(const pc of pieces){const loc=pc.d.clone().applyQuaternion(new THREE.Quaternion());
   if(pc.state==='out'){pc.t+=dt;const k=pc.t/.55;pc.grp.position.copy(pc.d).multiplyScalar(k<1?k*k*(N*.6):N*.6+(k-1)*N*3);pc.m.opacity=Math.max(0,1-Math.max(0,k-.8)*2);if(k>1.4){pc.state='gone';pc.grp.visible=false}}
   else if(pc.state==='back'){pc.grp.visible=true;pc.t+=dt;const k=Math.min(1,pc.t/.35);pc.grp.position.copy(pc.d).multiplyScalar((1-k)*(1-k)*N*.8);pc.m.opacity=k*(xray?.32:1);if(k>=1){pc.state='in';pc.grp.position.set(0,0,0)}}
   else if(pc.state==='bump'){pc.t+=dt;const k=pc.t/.32;pc.grp.position.copy(pc.d).multiplyScalar(Math.sin(Math.min(1,k)*Math.PI)*.22);pc.m.emissive.setRGB(Math.max(0,.6-k*.6),0,0);if(k>=1){pc.state='in';pc.grp.position.set(0,0,0);pc.m.emissive.setRGB(0,0,0)}}
   if(pc.flash>0){pc.flash=Math.max(0,pc.flash-dt*1.6);pc.m.emissive.setRGB(pc.flash*.9,pc.flash*.5,0)}
   if(hintId===pc.p.id&&pc.state==='in'){const g=.35+.35*Math.sin(now/180);pc.m.emissive.setRGB(g,g*.85,g*.3)}else if(pc.state==='in'&&!pc.flash)pc.m.emissive.setRGB(0,0,0)}
  if(egg){if(egg.userData.fly!=null){egg.userData.fly+=dt;egg.position.y+=dt*4;egg.rotation.y+=dt*8;egg.scale.multiplyScalar(1-dt*.6);if(egg.userData.fly>1.2){G.remove(egg);egg=null}}else{egg.rotation.y+=dt*1.2}}
  if(!RM&&!dragId&&!done&&moves===0)G.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),dt*.12));
  cam.position.set(0,dist*.12,dist);cam.lookAt(0,0,0);ACR.render(scene,cam)};
 raf=requestAnimationFrame(step)}
function acHowTo(first){modal(`<div class="kick">The 1662 Arrow Cube</div><h2>Untangle the cube</h2>
 <div style="display:grid;grid-template-columns:44px 1fr;gap:8px 10px;align-items:center;text-align:left;font-size:15px;margin:6px 0 10px">
 <b style="font-size:26px;text-align:center">👆</b><span>Drag to turn the cube. Pinch to zoom.</span>
 <b style="font-size:26px;text-align:center">➡️</b><span>Each path slides out the way its arrow points. Tap one with nothing in front of it.</span>
 <b style="font-size:26px;text-align:center">🧩</b><span>Every path you remove frees others. Clear them all.</span>
 <b style="font-size:26px;text-align:center">◎</b><span>X-ray lets you see inside. A golden otter egg hides in every cube.</span></div>
 <button class="btn g" id="acOk">${first?"Let's untangle":'Back to the cube'}</button>`);$('acOk').onclick=closeModal}
regGame({id:'arrow',n:'The 1662 Arrow Cube',dest:'puzzle',c:'#4d96ff',levels:AC_LV.length,s:()=>`3D arrow paths · ${AC_LV.length} puzzles and endless`,start:lv=>arrowPlay(lv),pick:()=>numPicker('Pick a puzzle','The 1662 Arrow Cube',AC_LV.length,n=>!!(S.arc&&S.arc.arrow&&S.arc.arrow.stars[n]),lv=>arrowPlay(lv))});
VSOK.push('arrow');
