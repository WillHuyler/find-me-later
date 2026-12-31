/* ===== TWIST & TUMBLE: puzzle generator and solver ===== */
const TW_DIRS=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
function twRng(seed){let s=(seed>>>0)||1;return()=>{s^=s<<13;s>>>=0;s^=s>>17;s^=s<<5;s>>>=0;return s/4294967296}}
// shapes: which cells of a bounding box belong to the sculpture
function twShape(kind,N,H){const cells=[];const W=N;H=H||N;
 for(let x=0;x<W;x++)for(let y=0;y<H;y++)for(let z=0;z<W;z++){let ok=true;const cx=x-(W-1)/2,cz=z-(W-1)/2;
  if(kind==='pyramid'){const r=(W-1)/2-y;ok=Math.abs(cx)<=r+.01&&Math.abs(cz)<=r+.01}
  else if(kind==='cross'){const t=Math.floor(W/3);ok=(Math.abs(cx)<=(t-1)/2+.01+((W%3===0)?0:0))||(Math.abs(cz)<=(t-1)/2+.01)||(y>=Math.floor(H/3)&&y<H-Math.floor(H/3));if(W<5)ok=Math.abs(cx)<1||Math.abs(cz)<1||y===Math.floor(H/2)}
  else if(kind==='ring'){ok=!(Math.abs(cx)<(W-1)/2-.6&&Math.abs(cz)<(W-1)/2-.6)||y===0}
  else if(kind==='stairs'){ok=y<=Math.floor((x+1)*H/W)}
  if(ok)cells.push([x,y,z])}
 return {W,H,cells}}
function twKey(N,H,x,y,z){return (x*H+y)*N+z}
function twSweepClear(P,occ,cells,d,id){const N=P.W,H=P.H;for(const c of cells){let x=c[0]+d[0],y=c[1]+d[1],z=c[2]+d[2];while(x>=0&&y>=0&&z>=0&&x<N&&y<H&&z<N){const o=occ[twKey(N,H,x,y,z)];if(o>=0&&o!==id)return false;x+=d[0];y+=d[1];z+=d[2]}}return true}
// build in reverse removal order: each block goes in only when its way out is clear, so the order backwards always solves it
function twGen(opt){const R=twRng(opt.seed);const S=twShape(opt.shape||'cube',opt.N,opt.H);const N=S.W,H=S.H;const P={W:N,H,blocks:[],seed:opt.seed,shape:opt.shape||'cube'};
 const occ=new Int16Array(N*H*N).fill(-1);const inShape=new Set(S.cells.map(c=>c.join()));
 // innermost first, with some shuffle, so the sculpture fills completely
 const depth=c=>Math.min(c[0],N-1-c[0],c[1],H-1-c[1],c[2],N-1-c[2]);
 const order=S.cells.map(c=>({c,k:depth(c)*10+R()*(opt.mix||6)})).sort((a,b)=>b.k-a.k).map(o=>o.c);
 const bars=opt.bars||0;
 for(const c of order){if(occ[twKey(N,H,...c)]>=0)continue;const id=P.blocks.length;
  // maybe a two-cell bar
  let cells=[c];if(R()<bars){const nb=TW_DIRS.map(d=>[c[0]+d[0],c[1]+d[1],c[2]+d[2]]).filter(q=>inShape.has(q.join())&&occ[twKey(N,H,...q)]<0);if(nb.length)cells=[c,nb[Math.floor(R()*nb.length)]]}
  const dirs=TW_DIRS.slice().sort(()=>R()-.5);let placed=false;
  for(const d of dirs){if(cells.length===2){const ax=[0,1,2].find(i=>cells[0][i]!==cells[1][i]);if(d[ax]===0&&R()<.5)continue}
   if(twSweepClear(P,occ,cells,d,id)){cells.forEach(q=>occ[twKey(N,H,...q)]=id);P.blocks.push({id,cells,d});placed=true;break}}
  if(!placed&&cells.length===2){cells=[c];for(const d of dirs){if(twSweepClear(P,occ,cells,d,id)){occ[twKey(N,H,...c)]=id;P.blocks.push({id,cells,d});placed=true;break}}}
 }
 return P}
function twOcc(P,removed){const N=P.W,H=P.H;const occ=new Int16Array(N*H*N).fill(-1);P.blocks.forEach(b=>{if(!removed.has(b.id))b.cells.forEach(c=>occ[twKey(N,H,...c)]=b.id)});return occ}
function twFreeNow(P,removed){const occ=twOcc(P,removed);return P.blocks.filter(b=>!removed.has(b.id)&&twSweepClear(P,occ,b.cells,b.d,b.id)).map(b=>b.id)}
function twBlocker(P,removed,id){const occ=twOcc(P,removed);const b=P.blocks[id],N=P.W,H=P.H;for(const c of b.cells){let x=c[0]+b.d[0],y=c[1]+b.d[1],z=c[2]+b.d[2];while(x>=0&&y>=0&&z>=0&&x<N&&y<H&&z<N){const o=occ[twKey(N,H,x,y,z)];if(o>=0&&o!==id)return o;x+=b.d[0];y+=b.d[1];z+=b.d[2]}}return -1}
// greedy removal is exact here: taking a free block out never blocks another
function twSolve(P){const removed=new Set();let rounds=0;while(removed.size<P.blocks.length){const f=twFreeNow(P,removed);if(!f.length)return {ok:false,rounds};f.forEach(i=>removed.add(i));rounds++}return {ok:true,rounds}}
const TW_MATS=['wood','ceramic','glass','marble','metal'];
const TW_SHAPES=['cube','stairs','pyramid','cube','ring','cross'];
const TW_LV=[];for(let i=0;i<120;i++){const tier=Math.floor(i/24);const N=i<2?2+i:[3,3,4,4,5,5,6][Math.min(6,Math.floor(i/18))];const shape=i<4?'cube':TW_SHAPES[i%TW_SHAPES.length];const H=shape==='pyramid'?Math.ceil(N/2):shape==='stairs'?N:N;
 TW_LV.push({N,H,shape,mat:TW_MATS[Math.min(4,tier)],bars:i<10?0:Math.min(.35,.1+i*.003),mix:4+Math.min(14,i*.2),seed:1662+i*831})}
function twLevel(n){const L=TW_LV[Math.max(0,Math.min(TW_LV.length-1,n-1))];let best=null;for(let k=0;k<12;k++){const P=twGen({...L,seed:L.seed+k*97});const s=twSolve(P);if(!s.ok)continue;P.rounds=s.rounds;if(!best||P.rounds>best.rounds)best=P;if(k>=3)break}best.mat=L.mat;return best}
/* ===== TWIST & TUMBLE: 3D host ===== */
let TWR=null,TWG=null;
const TW_CSS=`#tww{position:absolute;inset:0;z-index:6;pointer-events:none;color:#fff;font-family:Fredoka,sans-serif;user-select:none;-webkit-user-select:none}
#tww .hud{position:absolute;left:8px;right:8px;top:8px;display:flex;gap:6px;justify-content:space-between}
#tww .pill{background:rgba(30,18,10,.5);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);border:1.5px solid rgba(255,255,255,.3);border-radius:14px;padding:5px 10px;font-weight:700;font-size:15px;text-align:center;min-width:62px}
#tww .pill small{display:block;font-size:10px;font-weight:600;opacity:.8;letter-spacing:.04em}
#tww .tools{position:absolute;left:0;right:0;bottom:calc(10px + env(safe-area-inset-bottom));display:flex;justify-content:center;gap:10px;pointer-events:auto}
#tww .tb{min-width:66px;height:52px;border-radius:16px;border:2px solid rgba(255,255,255,.75);background:rgba(30,18,10,.5);color:#fff;font:700 13px Fredoka,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px}
#tww .tb b{font-size:18px;line-height:1}#tww .tb.on{background:#ffc23c;color:#2b1a3d;border-color:#ffc23c}
#tww .msg{position:absolute;left:50%;top:60px;transform:translateX(-50%);background:rgba(30,18,10,.7);border-radius:12px;padding:6px 12px;font-weight:600;font-size:14px;white-space:nowrap;transition:opacity .4s}
#twv{position:absolute;inset:0;width:100%;height:100%;z-index:1;display:block;touch-action:none}`;
const TW_LOOK={wood:{n:'Polished wood',base:['#c98b4f','#a86a35','#d9a06a'],ink:'#4a2a12',rough:.42,metal:0,clear:.7,bg:['#2a1a10','#6b4426','#ffcf9a']},
 ceramic:{n:'Glazed ceramic',base:['#f4efe6','#e6f0f5','#f7e9e4'],ink:'#2850a8',rough:.18,metal:0,clear:1,bg:['#14273d','#3f6f8f','#ffd9b0']},
 glass:{n:'Sea glass',base:['#9fe3d6','#a9d4f2','#c9e9b8'],ink:'#0d4b5c',rough:.06,metal:0,clear:1,glass:1,bg:['#062a3a','#1b6f86','#ffe2b3']},
 marble:{n:'Marble',base:['#f2f0ec','#e8e3dc','#f6efe8'],ink:'#b58a2b',rough:.15,metal:0,clear:1,marble:1,bg:['#1d1b24','#4b4458','#f5c9a0']},
 metal:{n:'Brushed brass and steel',base:['#d8b56a','#c9ced6','#b9905a'],ink:'#262a30',rough:.32,metal:.9,clear:.3,brushed:1,bg:['#0e1422','#33415c','#ffbf86']}};
// one atlas per material: 4 arrow turns, "points at you", "points away", in 3 columns x 2 rows
function twAtlas(look){const S=256,c=document.createElement('canvas');c.width=S*3;c.height=S*2;const x=c.getContext('2d');
 const cell=(i,draw)=>{const cx=(i%3)*S,cy=Math.floor(i/3)*S;x.save();x.translate(cx,cy);
  // material surface
  x.fillStyle='#ffffff';x.fillRect(0,0,S,S);
  if(look===TW_LOOK.wood){for(let k=0;k<26;k++){x.strokeStyle=`rgba(90,50,20,${.08+.1*Math.random()})`;x.lineWidth=1+Math.random()*3;x.beginPath();const y0=Math.random()*S;for(let u=0;u<=S;u+=8)x.lineTo(u,y0+Math.sin(u/40+k)*6+Math.sin(u/13)*2);x.stroke()}}
  if(look.marble){for(let k=0;k<5;k++){x.strokeStyle=`rgba(120,110,120,${.15+.15*Math.random()})`;x.lineWidth=.8+Math.random()*1.8;x.beginPath();let px=Math.random()*S,py=0;x.moveTo(px,py);while(py<S){px+=(Math.random()-.5)*40;py+=12+Math.random()*16;x.lineTo(px,py)}x.stroke()}}
  if(look.brushed){for(let k=0;k<120;k++){x.strokeStyle=`rgba(${Math.random()<.5?255:0},${Math.random()<.5?255:0},255,.05)`;x.lineWidth=1;const y=Math.random()*S;x.beginPath();x.moveTo(0,y);x.lineTo(S,y+Math.random()*2);x.stroke()}}
  if(look===TW_LOOK.ceramic){for(let k=0;k<160;k++){x.fillStyle='rgba(60,60,80,.06)';x.fillRect(Math.random()*S,Math.random()*S,2,2)}}
  // inset bevel
  const g=x.createLinearGradient(0,0,S,S);g.addColorStop(0,'rgba(255,255,255,.35)');g.addColorStop(.5,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(0,0,0,.22)');x.fillStyle=g;x.fillRect(0,0,S,S);
  x.strokeStyle='rgba(0,0,0,.18)';x.lineWidth=10;x.strokeRect(5,5,S-10,S-10);
  x.translate(S/2,S/2);x.fillStyle=look.ink;x.strokeStyle=look.ink;draw();x.restore()};
 const arrow=a=>()=>{x.rotate(a);x.beginPath();x.moveTo(78,0);x.lineTo(14,-58);x.lineTo(14,-24);x.lineTo(-72,-24);x.lineTo(-72,24);x.lineTo(14,24);x.lineTo(14,58);x.closePath();x.shadowColor='rgba(0,0,0,.35)';x.shadowBlur=6;x.fill()};
 [0,-Math.PI/2,Math.PI,Math.PI/2].forEach((a,i)=>cell(i,arrow(a)));
 cell(4,()=>{x.beginPath();x.arc(0,0,52,0,7);x.lineWidth=16;x.stroke();x.beginPath();x.arc(0,0,20,0,7);x.fill()});
 cell(5,()=>{x.globalAlpha=.55;x.lineWidth=14;x.lineCap='round';x.beginPath();x.moveTo(-38,-38);x.lineTo(38,38);x.moveTo(38,-38);x.lineTo(-38,38);x.stroke()});
 return c}
// rounded box with face groups like BoxGeometry, so each face can carry its own glyph
function twRoundBox(THREE,w,h,d,r){const g=new THREE.BoxGeometry(w,h,d,5,5,5);const p=g.attributes.position,n=g.attributes.normal,v=new THREE.Vector3(),q=new THREE.Vector3();const hx=w/2-r,hy=h/2-r,hz=d/2-r;
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);q.set(Math.max(-hx,Math.min(hx,v.x)),Math.max(-hy,Math.min(hy,v.y)),Math.max(-hz,Math.min(hz,v.z)));const o=v.clone().sub(q);if(o.lengthSq()<1e-9)o.fromBufferAttribute(n,i);o.normalize();n.setXYZ(i,o.x,o.y,o.z);p.setXYZ(i,q.x+o.x*r,q.y+o.y*r,q.z+o.z*r)}return g}
async function twistPlay(lv,endless){lv=Math.max(1,Math.min(TW_LV.length,lv||1));leave();mode='twist';const tok=sceneToken;const vsTurn=VS&&VS.id==='twist'?VS.turn:null;
 setTitle('Twist & Tumble',vsTurn?(vsTurn==='will'?"Will's turn":"Kat's turn"):endless?'Endless':'Puzzle '+lv);STAGE.style.visibility='hidden';
 if(!document.getElementById('twss')){const st=document.createElement('style');st.id='twss';st.textContent=TW_CSS;document.head.appendChild(st)}
 let cv=$('twv');if(!cv){cv=document.createElement('canvas');cv.id='twv';$('stageWrap').appendChild(cv)}cv.style.display='block';
 const w=document.createElement('div');w.id='tww';$('stageWrap').appendChild(w);w.innerHTML=`<div class="msg">Setting out the puzzle…</div>`;
 S.arc=S.arc||{};S.arc.twist=S.arc.twist||{stars:{},best:0,endless:0,relax:0};const relax=!!S.arc.twist.relax&&!vsTurn;
 panel(`<div class="row"><button class="btn n" id="twQuit">Leave</button><button class="btn w" id="twHow">How to play</button><button class="btn ${relax?'g':'w'}" id="twRelax">Relaxed: ${relax?'on':'off'}</button></div>`);$('twQuit').onclick=()=>{ac();arcadeHome()};$('twHow').onclick=()=>twistHowTo();$('twRelax').onclick=()=>{S.arc.twist.relax=relax?0:1;save();twistPlay(lv,endless)};
 let THREE;try{[THREE]=await ccLibs()}catch(e){if(tok!==sceneToken)return;w.innerHTML=`<div class="msg" style="pointer-events:auto">The 3D puzzle couldn't load. <button class="btn g" id="twRetry">Try again</button></div>`;$('twRetry').onclick=()=>twistPlay(lv,endless);return}
 if(tok!==sceneToken)return;
 if(!TWR&&window.FML_CCRENDER)TWR=window.FML_CCRENDER(THREE);if(!TWR){TWR=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});TWR.toneMapping=THREE.ACESFilmicToneMapping;TWR.outputColorSpace=THREE.SRGBColorSpace}
 TWR.setPixelRatio(Math.min(2,window.devicePixelRatio||1));TWR.shadowMap.enabled=true;
 let P;if(endless){const k=Math.floor(Math.random()*1e9);const N=3+Math.floor(Math.random()*3);const sh=TW_SHAPES[Math.floor(Math.random()*TW_SHAPES.length)];P=twGen({N,H:sh==='pyramid'?Math.ceil(N/2):N,shape:sh,seed:k,bars:.25,mix:12});P.mat=TW_MATS[Math.floor(Math.random()*TW_MATS.length)];if(!twSolve(P).ok)return twistPlay(lv,true)}else P=twLevel(lv);
 const look=TW_LOOK[P.mat]||TW_LOOK.wood;const N=P.W,H=P.H;const SZ=Math.max(N,H);trackStart('twist',lv);
 // ---- scene ----
 const scene=new THREE.Scene();const cam=new THREE.PerspectiveCamera(38,1,.1,200);let dist=SZ*3+3.5;
 const sky=new THREE.Mesh(new THREE.SphereGeometry(80,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{a:{value:new THREE.Color(look.bg[0])},b:{value:new THREE.Color(look.bg[1])},c:{value:new THREE.Color(look.bg[2])}},vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 a,b,c;varying vec3 p;void main(){float h=p.y;vec3 col=mix(b,a,smoothstep(0.,.8,h));col=mix(col,c,smoothstep(.0,-.6,h)*.6);gl_FragColor=vec4(col,1.);}'}));scene.add(sky);
 try{const pm=new THREE.PMREMGenerator(TWR);const es=new THREE.Scene();es.add(sky.clone());const k1=new THREE.Mesh(new THREE.PlaneGeometry(30,10),new THREE.MeshBasicMaterial({color:new THREE.Color(6,5.6,5),side:THREE.DoubleSide}));k1.position.set(-14,18,10);k1.lookAt(0,0,0);es.add(k1);const k2=new THREE.Mesh(new THREE.PlaneGeometry(20,8),new THREE.MeshBasicMaterial({color:new THREE.Color(1.2,2.2,3),side:THREE.DoubleSide}));k2.position.set(16,6,-8);k2.lookAt(0,0,0);es.add(k2);scene.environment=pm.fromScene(es,.03).texture;pm.dispose()}catch(e){}
 scene.add(new THREE.HemisphereLight('#fff4e6','#3a2a30',scene.environment?.4:1.1));const key=new THREE.DirectionalLight('#fff0dc',2.3);key.position.set(-6,11,8);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-SZ*1.4,right:SZ*1.4,top:SZ*1.4,bottom:-SZ*1.4,near:1,far:44});key.shadow.bias=-.0005;scene.add(key);
 const rim=new THREE.DirectionalLight(look.bg[2],.9);rim.position.set(7,3,-8);scene.add(rim);
 // turntable pedestal
 const ped=new THREE.Mesh(new THREE.CylinderGeometry(SZ*.75,SZ*.82,.4,72),new THREE.MeshPhysicalMaterial({color:'#2a1f1a',roughness:.3,metalness:.3,clearcoat:1}));ped.position.y=-H/2-1.1;ped.receiveShadow=true;scene.add(ped);
 const felt=new THREE.Mesh(new THREE.CylinderGeometry(SZ*.68,SZ*.68,.06,72),new THREE.MeshStandardMaterial({color:'#5b2a3a',roughness:.95}));felt.position.y=ped.position.y+.22;felt.receiveShadow=true;scene.add(felt);
 const G=new THREE.Group();scene.add(G);const ox=(N-1)/2,oy=(H-1)/2;const C=c=>new THREE.Vector3(c[0]-ox,c[1]-oy,c[2]-ox);
 // ---- blocks: one mesh each, glyphs from one atlas, a tint per block ----
 const atlas=new THREE.CanvasTexture(twAtlas(look));atlas.colorSpace=THREE.SRGBColorSpace;atlas.anisotropy=4;
 const baseMat=new THREE.MeshPhysicalMaterial({map:atlas,vertexColors:true,roughness:look.rough,metalness:look.metal,clearcoat:look.clear,clearcoatRoughness:.12,transparent:!!look.glass,opacity:look.glass?.82:1,ior:1.45});
 // which world direction +u and +v point on each BoxGeometry face
 const FACE=(()=>{const g=new THREE.BoxGeometry(1,1,1);const p=g.attributes.position,uv=g.attributes.uv;const out=[];for(let f=0;f<6;f++){const i0=f*4;const P0=new THREE.Vector3().fromBufferAttribute(p,i0),P1=new THREE.Vector3().fromBufferAttribute(p,i0+1),P2=new THREE.Vector3().fromBufferAttribute(p,i0+2);const u0=uv.getX(i0),v0=uv.getY(i0),u1=uv.getX(i0+1),v1=uv.getY(i0+1),u2=uv.getX(i0+2),v2=uv.getY(i0+2);
   const d1=P1.clone().sub(P0),d2=P2.clone().sub(P0);const du1=u1-u0,dv1=v1-v0,du2=u2-u0,dv2=v2-v0;const det=du1*dv2-du2*dv1;const U=d1.clone().multiplyScalar(dv2).sub(d2.clone().multiplyScalar(dv1)).divideScalar(det),V=d2.clone().multiplyScalar(du1).sub(d1.clone().multiplyScalar(du2)).divideScalar(det);
   const nrm=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]][f];out.push({n:nrm,U:[Math.round(U.x),Math.round(U.y),Math.round(U.z)],V:[Math.round(V.x),Math.round(V.y),Math.round(V.z)]})}g.dispose();return out})();
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 const glyph=(f,d)=>{const F=FACE[f];const nd=dot(F.n,d);if(nd>0)return 4;if(nd<0)return 5;const u=dot(F.U,d),v=dot(F.V,d);return u>0?0:v>0?1:u<0?2:3};
 const geoCache={};const blockGeo=(b)=>{const L=b.cells.length===2?[0,1,2].find(i=>b.cells[0][i]!==b.cells[1][i]):-1;const key=L+':'+b.d.join();if(geoCache[key])return geoCache[key];
   const s=.9,l=L<0?s:1.9;const g=twRoundBox(THREE,L===0?l:s,L===1?l:s,L===2?l:s,.09);const uv=g.attributes.uv;const per=uv.count/6;
   for(let f=0;f<6;f++){const k=glyph(f,b.d);const cu=(k%3)/3,cv2=1-(Math.floor(k/3)+1)/2;for(let i=f*per;i<(f+1)*per;i++){uv.setXY(i,cu+uv.getX(i)/3,cv2+uv.getY(i)/2)}}
   uv.needsUpdate=true;geoCache[key]=g;return g};
 const pieces=P.blocks.map(b=>{const g=blockGeo(b).clone();const tone=new THREE.Color(look.base[(b.id*7+b.cells[0][1])%look.base.length]);const hsl={};tone.getHSL(hsl);tone.setHSL(hsl.h,hsl.s,Math.min(1,hsl.l*(0.94+((b.id*37)%10)/80)));
   const col=new Float32Array(g.attributes.position.count*3);for(let i=0;i<col.length;i+=3){col[i]=tone.r;col[i+1]=tone.g;col[i+2]=tone.b}g.setAttribute('color',new THREE.BufferAttribute(col,3));
   const m=new THREE.Mesh(g,baseMat);const c0=C(b.cells[0]);if(b.cells.length===2)c0.add(C(b.cells[1])).multiplyScalar(.5);m.position.copy(c0);m.castShadow=true;m.receiveShadow=true;m.userData.pid=b.id;G.add(m);
   return {b,m,home:c0.clone(),state:'in',t:0,d:new THREE.Vector3(...b.d),own:null}});
 const glow=pc=>{if(!pc.own){pc.own=baseMat.clone();pc.m.material=pc.own}return pc.own};const unglow=pc=>{if(pc.own){pc.m.material=baseMat;pc.own.dispose();pc.own=null}};
 // sparkle burst when a block slides free
 const SPK=60,spG=new THREE.BufferGeometry(),spP=new Float32Array(SPK*3),spV=[];spG.setAttribute('position',new THREE.BufferAttribute(spP,3));for(let i=0;i<SPK;i++){spV.push({v:new THREE.Vector3(),life:0});spP[i*3+1]=999}
 const spM=new THREE.PointsMaterial({color:'#ffe9a8',size:.12,transparent:true,opacity:.9,depthWrite:false,blending:THREE.AdditiveBlending});const spark=new THREE.Points(spG,spM);spark.frustumCulled=false;G.add(spark);let spI=0;
 const burst=(p,d)=>{for(let k=0;k<10;k++){const s=spV[spI];s.life=.6;s.v.set((Math.random()-.5)*3,(Math.random()-.5)*3,(Math.random()-.5)*3).addScaledVector(d,2.5);spP[spI*3]=p.x;spP[spI*3+1]=p.y;spP[spI*3+2]=p.z;spI=(spI+1)%SPK}};
 G.quaternion.setFromEuler(new THREE.Euler(.45,-.7,0));
 // ---- HUD ----
 w.innerHTML=`<div class="hud"><div class="pill" id="twL">${P.blocks.length}<small>BLOCKS LEFT</small></div><div class="pill" id="twM">0<small>MOVES</small></div><div class="pill" id="twT"${relax?' style="visibility:hidden"':''}>0:00<small>TIME</small></div></div><div class="msg" id="twMsg">${look.n}. Drag to turn it. Tap a block whose arrow has a clear way out.</div>
  <div class="tools"><button class="tb" id="twU"><b>↶</b>Undo</button><button class="tb" id="twH"><b>💡</b>Hint</button><button class="tb" id="twR"><b>⟲</b>Reset view</button></div>`;
 const removed=new Set(),hist=[];let moves=0,bumps=0,t0=performance.now(),done=false,hintId=-1;
 const say=(t)=>{const m=$('twMsg');if(m){m.textContent=t;m.style.opacity='1';clearTimeout(say.k);say.k=setTimeout(()=>{if($('twMsg'))$('twMsg').style.opacity='0'},2600)}};setTimeout(()=>{const m=$('twMsg');if(m&&!moves)m.style.opacity='0'},5500);
 // ---- input: drag to turn, pinch to zoom, tap to slide ----
 const ray=new THREE.Raycaster(),ptr=new THREE.Vector2();const touches=new Map();let dragId=null,lx=0,ly=0,moved=0,pinch0=0,dist0=dist;
 const pick=(x,y)=>{const r=cv.getBoundingClientRect();ptr.set(((x-r.left)/r.width)*2-1,-((y-r.top)/r.height)*2+1);ray.setFromCamera(ptr,cam);const objs=pieces.filter(pc=>pc.state==='in'||pc.state==='bump').map(pc=>pc.m);const hit=ray.intersectObjects(objs,false);if(hit.length)tapPiece(hit[0].object.userData.pid)};
 function tapPiece(id){if(done||id==null)return;const pc=pieces[id];if(!pc||pc.state!=='in')return;const free=twFreeNow(P,removed).includes(id);
  if(free){removed.add(id);hist.push(id);moves++;pc.state='out';pc.t=0;unglow(pc);burst(pc.home,pc.d);try{sfx.whoosh()}catch(e){}if(typeof haptic==='function')haptic(12);if(hintId===id)hintId=-1;
   if(removed.size===P.blocks.length)setTimeout(()=>twWin(),900)}
  else{if(!relax)bumps++;pc.state='bump';pc.t=0;try{sfx.bonk()}catch(e){}if(typeof haptic==='function')haptic(30);const b=twBlocker(P,removed,id);if(b>=0)pieces[b].flash=1;say('Blocked. The glowing block is in the way.')}}
 cv.addEventListener('pointerdown',e=>{e.preventDefault();touches.set(e.pointerId,[e.clientX,e.clientY]);try{cv.setPointerCapture(e.pointerId)}catch(_){}if(touches.size===1){dragId=e.pointerId;lx=e.clientX;ly=e.clientY;moved=0}else if(touches.size===2){const [a,b]=[...touches.values()];pinch0=Math.hypot(a[0]-b[0],a[1]-b[1]);dist0=dist;dragId=null}});
 cv.addEventListener('pointermove',e=>{if(!touches.has(e.pointerId))return;touches.set(e.pointerId,[e.clientX,e.clientY]);if(touches.size===2){const [a,b]=[...touches.values()];const d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch0>0)dist=Math.max(SZ*1.7+2,Math.min(SZ*5+6,dist0*pinch0/d));return}
   if(e.pointerId!==dragId)return;const dx=e.clientX-lx,dy=e.clientY-ly;lx=e.clientX;ly=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);const qy=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),dx*.009),qx=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),dy*.009);G.quaternion.premultiply(qy).premultiply(qx)});
 const up=e=>{if(!touches.has(e.pointerId))return;touches.delete(e.pointerId);if(e.pointerId===dragId&&moved<9&&e.type==='pointerup')pick(e.clientX,e.clientY);if(e.pointerId===dragId)dragId=null;if(touches.size<2)pinch0=0};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 cv.addEventListener('wheel',e=>{e.preventDefault();dist=Math.max(SZ*1.7+2,Math.min(SZ*5+6,dist*(1+Math.sign(e.deltaY)*.08)))},{passive:false});
 $('twU').onclick=()=>{if(!hist.length||done)return;const id=hist.pop();removed.delete(id);const pc=pieces[id];pc.state='back';pc.t=0;pc.m.visible=true;moves++;try{sfx.tap()}catch(e){}};
 $('twH').onclick=()=>{const f=twFreeNow(P,removed);if(!f.length)return;hintId=f[Math.floor(Math.random()*f.length)];say('This one can slide out');try{sfx.spark&&sfx.spark()}catch(e){}};
 $('twR').onclick=()=>{G.quaternion.setFromEuler(new THREE.Euler(.45,-.7,0));dist=SZ*3+3.5};
 const sz=()=>{const r=$('stageWrap').getBoundingClientRect();const W=Math.max(50,r.width),Hh=Math.max(50,r.height);TWR.setSize(W,Hh,false);cam.aspect=W/Hh;cam.updateProjectionMatrix()};sz();window.addEventListener('resize',sz);
 const RM=!!(S.access&&S.access.motion);let raf=0,last=performance.now();
 loop={stop:false,cleanup:()=>{cancelAnimationFrame(raf);window.removeEventListener('resize',sz);scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material.dispose)o.material.dispose()});Object.values(geoCache).forEach(g=>g.dispose());atlas.dispose();TWG=null;const x=$('tww');if(x)x.remove();const c=$('twv');if(c)c.style.display='none'}};const myLoop=loop;TWG={P,removed,pieces,tapPiece,G,cam,relax};
 if(!S.tut.twist){S.tut.twist=1;save();setTimeout(()=>{if(loop===myLoop)twistHowTo(true)},300)}
 function twWin(){if(done)return;done=true;const secs=Math.round((performance.now()-t0)/1000);const score=relax?1000:Math.max(100,10000-secs*12-bumps*80);const stars=bumps<=1?3:bumps<=4?2:1;
  const A=S.arc.twist;if(!endless&&!relax&&stars>(A.stars[lv]||0))A.stars[lv]=stars;if(!endless&&relax&&!A.stars[lv])A.stars[lv]=1;if(endless)A.endless++;save();try{sfx.win()}catch(e){}
  arcEnd('twist',lv,score,true);if(VS&&VS.id==='twist')return;
  const next=!endless&&lv<TW_LV.length;modal(`<div class="kick">Puzzle cleared</div><h2>${relax?'All tidied away':['','Nicely done','Smooth moves','Flawless'][stars]}</h2>${relax?'':`<p style="font-size:28px;margin:4px 0">${'★'.repeat(stars)}${'☆'.repeat(3-stars)}</p>`}<p>${P.blocks.length} blocks${relax?'':` in ${Math.floor(secs/60)}:${String(secs%60).padStart(2,'0')} · ${bumps} blocked taps`}</p>
   ${next?`<button class="btn g" id="twN">Next puzzle</button>`:`<button class="btn g" id="twE">Another endless puzzle</button>`}<button class="btn w" id="twA">Play again</button><button class="btn n" id="twB">Back to the arcade</button>`);
  if($('twN'))$('twN').onclick=()=>{closeModal();twistPlay(lv+1)};if($('twE'))$('twE').onclick=()=>{closeModal();twistPlay(lv,true)};$('twA').onclick=()=>{closeModal();twistPlay(lv,endless)};$('twB').onclick=()=>{closeModal();arcadeHome()}}
 const step=now=>{if(myLoop.stop)return;raf=requestAnimationFrame(step);const dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now;if(document.getElementById('modal')?.classList.contains('on'))return;
  if(!done&&!relax){const s=Math.floor((now-t0)/1000);$('twT').firstChild.nodeValue=Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
  $('twL').firstChild.nodeValue=String(P.blocks.length-removed.size);$('twM').firstChild.nodeValue=String(moves);
  for(const pc of pieces){
   if(pc.state==='out'){pc.t+=dt;const k=pc.t/.5;pc.m.position.copy(pc.home).addScaledVector(pc.d,k<1?k*k*SZ*.7:SZ*.7+(k-1)*SZ*3);pc.m.rotation.set(0,0,0);const sc=k>1?Math.max(0,1-(k-1)*1.6):1;pc.m.scale.setScalar(sc);if(k>1.6){pc.state='gone';pc.m.visible=false}}
   else if(pc.state==='back'){pc.t+=dt;const k=Math.min(1,pc.t/.35);pc.m.scale.setScalar(1);pc.m.position.copy(pc.home).addScaledVector(pc.d,(1-k)*(1-k)*SZ*.8);if(k>=1){pc.state='in';pc.m.position.copy(pc.home)}}
   else if(pc.state==='bump'){pc.t+=dt;const k=pc.t/.32;pc.m.position.copy(pc.home).addScaledVector(pc.d,Math.sin(Math.min(1,k)*Math.PI)*.2);glow(pc).emissive.setRGB(Math.max(0,.6-k*.6),0,0);if(k>=1){pc.state='in';pc.m.position.copy(pc.home);unglow(pc)}}
   if(pc.flash>0&&pc.state==='in'){pc.flash=Math.max(0,pc.flash-dt*1.4);glow(pc).emissive.setRGB(pc.flash*.9,pc.flash*.55,0);if(pc.flash===0)unglow(pc)}
   if(hintId===pc.b.id&&pc.state==='in'){const g=.3+.3*Math.sin(now/180);glow(pc).emissive.setRGB(g,g*.85,g*.3)}else if(pc.state==='in'&&!pc.flash&&pc.own&&hintId!==pc.b.id)unglow(pc)}
  for(let i=0;i<SPK;i++){const s=spV[i];if(s.life>0){s.life-=dt;spP[i*3]+=s.v.x*dt;spP[i*3+1]+=s.v.y*dt;spP[i*3+2]+=s.v.z*dt;if(s.life<=0)spP[i*3+1]=999}}spG.attributes.position.needsUpdate=true;
  if(!RM&&!dragId&&!done&&moves===0)G.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),dt*.12));
  cam.position.set(0,dist*.12,dist);cam.lookAt(0,0,0);TWR.render(scene,cam)};
 raf=requestAnimationFrame(step)}
function twistHowTo(first){modal(`<div class="kick">Twist & Tumble</div><h2>Take it apart, one block at a time</h2>
 <div style="display:grid;grid-template-columns:44px 1fr;gap:8px 10px;align-items:center;text-align:left;font-size:15px;margin:6px 0 10px">
 <b style="font-size:26px;text-align:center">👆</b><span>Drag to turn the sculpture. Pinch to zoom.</span>
 <b style="font-size:26px;text-align:center">➡️</b><span>Each block slides the way its arrow points. A circle means it slides toward you.</span>
 <b style="font-size:26px;text-align:center">✨</b><span>Tap a block with nothing in its way. Clear them all.</span>
 <b style="font-size:26px;text-align:center">🌿</b><span>Relaxed mode turns off the clock and stars.</span></div>
 <button class="btn g" id="twOk">${first?"Let's play":'Back to the puzzle'}</button>`);$('twOk').onclick=closeModal}
regGame({id:'twist',n:'Twist & Tumble',dest:'puzzle',c:'#c98b4f',levels:TW_LV.length,s:()=>`3D block puzzles · ${TW_LV.length} puzzles and endless`,start:lv=>twistPlay(lv),pick:()=>numPicker('Pick a puzzle','Twist & Tumble',TW_LV.length,n=>!!(S.arc&&S.arc.twist&&S.arc.twist.stars[n]),lv=>twistPlay(lv))});
VSOK.push('twist');
