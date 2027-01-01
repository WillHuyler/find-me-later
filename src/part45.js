/* ================= PROTECT THE BUBBLE 3D: rebuilt shooter (fixed timestep, pooled, telegraphed) ================= */
let SH3R=null,SH3=null;
const SH3_COLS=['#ff8a3d','#2ec4b6','#ff5d8f','#ffd23f','#9b72ff','#6bcb77'];
const SH3_CSS=`#s3w{position:absolute;inset:0;z-index:6;pointer-events:none;color:#fff;font-family:Fredoka,sans-serif;user-select:none;-webkit-user-select:none}
#s3w .hud{position:absolute;left:8px;right:8px;top:8px;display:flex;justify-content:space-between;gap:6px}
#s3w .pill{background:rgba(8,10,30,.55);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);border:1.5px solid rgba(255,255,255,.3);border-radius:14px;padding:5px 10px;font-weight:700;font-size:15px;text-align:center;min-width:60px}
#s3w .pill small{display:block;font-size:10px;font-weight:600;opacity:.8;letter-spacing:.04em}
#s3w .ban{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);font-weight:800;font-size:30px;text-shadow:0 4px 0 #3b1d6b,0 0 18px #ff8a3d;opacity:0;transition:opacity .35s;white-space:nowrap}
#s3w .bossbar{position:absolute;left:14%;right:14%;top:56px;height:10px;border-radius:8px;background:rgba(255,255,255,.18);overflow:hidden;display:none}#s3w .bossbar i{display:block;height:100%;background:linear-gradient(90deg,#ff5d8f,#ffb347);width:100%}
#s3w .pw{position:absolute;left:50%;bottom:calc(14px + env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;gap:6px}#s3w .pw span{background:rgba(8,10,30,.6);border-radius:10px;padding:3px 8px;font-weight:700;font-size:12px}
#s3w .tip{position:absolute;left:50%;bottom:22%;transform:translateX(-50%);background:rgba(8,10,30,.7);border-radius:12px;padding:7px 12px;font-weight:600;font-size:14px;white-space:nowrap;transition:opacity .6s}
#s3v{position:absolute;inset:0;width:100%;height:100%;z-index:1;display:block;touch-action:none}`;
// field: x in [-8,8], y in [0,24] (up the screen). Player ships live near y=2.5
function sh3Wave(n){const endless=n>10;const k=endless?10+(n-10)*.6:n;const boss=!endless&&n%5===0;const s={n,boss,foes:[],bossHP:0,bossMax:0};
 if(boss){s.bossHP=s.bossMax=Math.round(60+n*9)}else{const rows=Math.min(5,2+Math.ceil(k/2)),cols=Math.min(8,6+Math.floor(k/4)),types=['list','laptop','clock','mail','mail'];
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const t=types[r+(5-rows)]||'mail';s.foes.push({t,r,c,hp:{mail:1,clock:1,laptop:2,list:3}[t],alive:true,x:0,y:0,dive:null,warn:0,cd:2+Math.random()*4})}}
 return s}
async function sh3Play(n){n=Math.max(1,Math.min(11,n||1));leave();mode='shoot';const tok=sceneToken;const team=!!(COOP&&COOP.id==='shoot');const endless=n>10;
 setTitle('Protect the Bubble',endless?'Endless':`Wave ${n} of 10`);playMusic('sub');STAGE.style.visibility='hidden';
 if(!document.getElementById('s3ss')){const st=document.createElement('style');st.id='s3ss';st.textContent=SH3_CSS;document.head.appendChild(st)}
 let cv=$('s3v');if(!cv){cv=document.createElement('canvas');cv.id='s3v';$('stageWrap').appendChild(cv)}cv.style.display='block';
 const w=document.createElement('div');w.id='s3w';$('stageWrap').appendChild(w);w.innerHTML='<div class="tip">Launching…</div>';
 panel(`<div class="row"><button class="btn n" id="s3Q">Leave</button><button class="btn w" id="s3H">Hangar</button><button class="btn w" id="s3R">Restart</button></div>`);
 $('s3Q').onclick=()=>{ac();arcadeHome()};$('s3R').onclick=()=>sh3Play(n);$('s3H').onclick=()=>sh3Hangar(n);
 let THREE;try{[THREE]=await ccLibs()}catch(e){if(tok!==sceneToken)return;w.innerHTML=`<div class="tip" style="pointer-events:auto">The 3D version couldn't load. <button class="btn g" id="s3C">Play the classic version</button></div>`;$('s3C').onclick=()=>shPlay(n);return}
 if(tok!==sceneToken)return;
 if(!SH3R&&window.FML_CCRENDER)SH3R=window.FML_CCRENDER(THREE);if(!SH3R){SH3R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});SH3R.toneMapping=THREE.ACESFilmicToneMapping;SH3R.outputColorSpace=THREE.SRGBColorSpace}
 SH3R.setPixelRatio(Math.min(2,window.devicePixelRatio||1));const RM=!!(S.access&&S.access.motion);trackStart('shoot',n);
 // ---------- scene ----------
 const scene=new THREE.Scene();scene.fog=new THREE.FogExp2('#0b0620',.018);const cam=new THREE.PerspectiveCamera(52,1,.1,400);
 const sky=new THREE.Mesh(new THREE.SphereGeometry(200,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{t:{value:0}},
  vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float t;varying vec3 p;float h(vec3 q){return fract(sin(dot(q,vec3(12.9898,78.233,37.719)))*43758.5453);}float n(vec3 q){vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}void main(){vec3 q=p*3.;float c=n(q)*.5+n(q*2.1+t*.02)*.3+n(q*4.3)*.2;vec3 col=mix(vec3(.03,.02,.1),vec3(.25,.08,.35),smoothstep(.45,.85,c));col=mix(col,vec3(.05,.25,.4),smoothstep(.6,.95,n(q*1.7+5.))*.6);gl_FragColor=vec4(col,1.);}'}));scene.add(sky);
 {const g=new THREE.BufferGeometry(),N=900,pos=new Float32Array(N*3);for(let i=0;i<N;i++){pos[i*3]=(Math.random()-.5)*120;pos[i*3+1]=Math.random()*140-20;pos[i*3+2]=-20-Math.random()*90}g.setAttribute('position',new THREE.BufferAttribute(pos,3));var stars=new THREE.Points(g,new THREE.PointsMaterial({color:'#ffffff',size:.35,sizeAttenuation:true,transparent:true,opacity:.85,fog:false}));scene.add(stars)}
 try{const pm=new THREE.PMREMGenerator(SH3R);const es=new THREE.Scene();es.add(sky.clone());const k=new THREE.Mesh(new THREE.PlaneGeometry(40,14),new THREE.MeshBasicMaterial({color:new THREE.Color(4,3.4,3),side:THREE.DoubleSide}));k.position.set(-20,30,20);k.lookAt(0,0,0);es.add(k);scene.environment=pm.fromScene(es,.03).texture;pm.dispose()}catch(e){}
 scene.add(new THREE.HemisphereLight('#bcd6ff','#2a1040',scene.environment?.4:1.1));const key=new THREE.DirectionalLight('#fff0dc',2);key.position.set(-6,10,14);scene.add(key);
 // the bubble: their porch inside a glowing dome at the bottom of the field
 const home=new THREE.Group();home.position.set(0,-4.2,-1);scene.add(home);
 const dome=new THREE.Mesh(new THREE.SphereGeometry(6.5,48,24,0,Math.PI*2,0,Math.PI/2),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{hit:{value:0},t:{value:0}},
  vertexShader:'varying vec3 n;varying vec3 v;void main(){n=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);v=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform float hit,t;varying vec3 n;varying vec3 v;void main(){float f=pow(1.-abs(dot(n,v)),2.5);vec3 c=mix(vec3(.4,.85,1.),vec3(1.,.4,.5),hit);gl_FragColor=vec4(c,f*.75+.04+hit*.25);}'}));home.add(dome);
 const houseM=new THREE.MeshStandardMaterial({color:'#f2d7b6',roughness:.7}),roofM=new THREE.MeshStandardMaterial({color:'#7a3b2e',roughness:.6});const hb=new THREE.Mesh(new THREE.BoxGeometry(3.2,1.8,2),houseM);hb.position.y=.9;const rf=new THREE.Mesh(new THREE.ConeGeometry(2.6,1.4,4),roofM);rf.position.y=2.5;rf.rotation.y=Math.PI/4;home.add(hb,rf);
 const porchLight=new THREE.PointLight('#ffcf7a',6,9,2);porchLight.position.set(.9,1.3,1.3);home.add(porchLight);const bulb=new THREE.Mesh(new THREE.SphereGeometry(.14,12,8),new THREE.MeshBasicMaterial({color:'#ffe3a0'}));bulb.position.copy(porchLight.position);home.add(bulb);
 const win1=new THREE.Mesh(new THREE.PlaneGeometry(.7,.6),new THREE.MeshBasicMaterial({color:'#ffd27a'}));win1.position.set(-.8,1,1.01);home.add(win1);
 const ground=new THREE.Mesh(new THREE.CircleGeometry(6.5,48),new THREE.MeshStandardMaterial({color:'#2f5a3a',roughness:1}));ground.rotation.x=-Math.PI/2;home.add(ground);
 // ---------- ships ----------
 const shipCol=S.arc&&S.arc.shipCol!=null?S.arc.shipCol:0;
 function makeShip(col){const g=new THREE.Group();const hull=new THREE.MeshPhysicalMaterial({color:col,metalness:.6,roughness:.25,clearcoat:1,clearcoatRoughness:.1});const dark=new THREE.MeshStandardMaterial({color:'#1b1f33',metalness:.8,roughness:.3});const glass=new THREE.MeshPhysicalMaterial({color:'#9fe6ff',metalness:.1,roughness:.05,transparent:true,opacity:.8,clearcoat:1});
  const body=new THREE.Mesh(new THREE.ConeGeometry(.55,2.1,20),hull);body.rotation.x=0;body.position.y=.15;g.add(body);const cockpit=new THREE.Mesh(new THREE.SphereGeometry(.32,20,14),glass);cockpit.scale.set(1,1.4,1);cockpit.position.set(0,.25,.28);g.add(cockpit);
  [-1,1].forEach(sd=>{const wing=new THREE.Mesh(new THREE.BoxGeometry(1.1,.5,.12),hull);wing.position.set(sd*.75,-.45,0);wing.rotation.z=sd*-.35;g.add(wing);const pod=new THREE.Mesh(new THREE.CylinderGeometry(.14,.18,.8,14),dark);pod.position.set(sd*1.15,-.55,0);g.add(pod)});
  const flame=new THREE.Mesh(new THREE.ConeGeometry(.26,.9,14),new THREE.MeshBasicMaterial({color:'#7fe8ff',transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false}));flame.rotation.x=Math.PI;flame.position.y=-1.25;g.add(flame);g.userData.flame=flame;
  const shield=new THREE.Mesh(new THREE.SphereGeometry(1.35,24,16),new THREE.MeshBasicMaterial({color:'#ffe08a',transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));g.add(shield);g.userData.shield=shield;g.scale.setScalar(1.3);scene.add(g);return g}
 const players=[{x:team?-3:0,y:2.4,vx:0,ship:makeShip(SH3_COLS[shipCol]),fire:0,inv:0,alive:true}];if(team)players.push({x:3,y:2.4,vx:0,ship:makeShip(SH3_COLS[(shipCol+1)%SH3_COLS.length]),fire:0,inv:0,alive:true});
 // ---------- enemies: chores rendered as glossy 3D objects ----------
 function foeMesh(t){const g=new THREE.Group();const M=(c,o)=>new THREE.MeshPhysicalMaterial(Object.assign({color:c,roughness:.35,clearcoat:.8},o||{}));
  if(t==='mail'){const b=new THREE.Mesh(new THREE.BoxGeometry(1.3,.9,.18),M('#fbf7ef'));g.add(b);const flap=new THREE.Mesh(new THREE.ConeGeometry(.62,.5,4),M('#e9e2d4'));flap.rotation.set(Math.PI/2,Math.PI/4,0);flap.scale.set(1.45,1,.3);flap.position.set(0,.1,.1);g.add(flap);const dot=new THREE.Mesh(new THREE.SphereGeometry(.17,12,8),M('#e0335c',{emissive:'#600'}));dot.position.set(.55,.4,.12);g.add(dot)}
  else if(t==='clock'){const b=new THREE.Mesh(new THREE.CylinderGeometry(.6,.6,.35,24),M('#ffc23c',{metalness:.5}));b.rotation.x=Math.PI/2;g.add(b);const face=new THREE.Mesh(new THREE.CircleGeometry(.48,24),M('#fff8e0'));face.position.z=.18;g.add(face);[-1,1].forEach(sd=>{const bell=new THREE.Mesh(new THREE.SphereGeometry(.24,14,10,0,Math.PI*2,0,Math.PI/2),M('#e0335c',{metalness:.6}));bell.position.set(sd*.42,.55,0);bell.rotation.z=-sd*.5;g.add(bell)});const h=new THREE.Mesh(new THREE.BoxGeometry(.05,.32,.02),M('#2b1a3d'));h.position.set(0,.12,.2);g.add(h)}
  else if(t==='laptop'){const base=new THREE.Mesh(new THREE.BoxGeometry(1.4,.08,.9),M('#9aa4c8',{metalness:.8,roughness:.25}));base.position.y=-.35;g.add(base);const scr=new THREE.Mesh(new THREE.BoxGeometry(1.4,.95,.06),M('#2b2f45',{metalness:.7}));scr.position.set(0,.12,-.42);scr.rotation.x=-.25;g.add(scr);const disp=new THREE.Mesh(new THREE.PlaneGeometry(1.2,.75),new THREE.MeshBasicMaterial({color:'#7fe8dc'}));disp.position.set(0,.14,-.38);disp.rotation.x=-.25;g.add(disp);g.rotation.x=.9}
  else{const b=new THREE.Mesh(new THREE.BoxGeometry(1.05,1.35,.1),M('#c99a6b'));g.add(b);const paper=new THREE.Mesh(new THREE.BoxGeometry(.9,1.1,.02),M('#ffffff'));paper.position.z=.07;g.add(paper);const clip=new THREE.Mesh(new THREE.BoxGeometry(.5,.18,.12),M('#bfc6d6',{metalness:.9,roughness:.2}));clip.position.set(0,.66,.08);g.add(clip);for(let i=0;i<4;i++){const l=new THREE.Mesh(new THREE.BoxGeometry(.6,.05,.01),new THREE.MeshBasicMaterial({color:'#5b6b8c'}));l.position.set(.08,.3-i*.22,.09);g.add(l)}}
  g.scale.setScalar(1.2);g.traverse(o=>{if(o.isMesh){o.userData.base=o.material.emissive?o.material.emissive.clone():null}});scene.add(g);return g}
 // ---------- pools: bullets, enemy shots, particles ----------
 const softTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');if(!x)return null;const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.7)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);const t=new THREE.CanvasTexture(c);return t})();const PB=new THREE.InstancedMesh(new THREE.CapsuleGeometry(.09,.5,4,8),new THREE.MeshBasicMaterial({color:'#bff6ff'}),160);PB.frustumCulled=false;scene.add(PB);
 const EB=new THREE.InstancedMesh(new THREE.SphereGeometry(.2,12,8),new THREE.MeshBasicMaterial({color:'#ff5d8f'}),220);EB.frustumCulled=false;scene.add(EB);
 const ebGlow=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:'#ff7aa8',map:softTex,transparent:true,opacity:.7,blending:THREE.AdditiveBlending,depthWrite:false}),220);ebGlow.frustumCulled=false;scene.add(ebGlow);
 const PN=500;const PT=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:'#ffffff',map:softTex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}),PN);PT.frustumCulled=false;PT.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(PN*3),3);scene.add(PT);
 const rings=[];const ringG=new THREE.RingGeometry(.8,1,40);
 const pb=[],eb=[],parts=[],pickups=[];let pN=0;const m4=new THREE.Matrix4(),q0=new THREE.Quaternion(),v3=new THREE.Vector3(),s3=new THREE.Vector3(),col=new THREE.Color();
 const burst=(x,y,c,n,spd,size)=>{for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=spd*(.3+Math.random());parts[pN]={x,y,z:Math.random()*.5,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,life:.4+Math.random()*.5,s:size*(.5+Math.random()),c:new THREE.Color(c)};pN=(pN+1)%PN}};
 const ring=(x,y,c)=>{const m=new THREE.Mesh(ringG,new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.position.set(x,y,.2);scene.add(m);rings.push({m,t:0})};
 // ---------- state ----------
 const st={wave:n,score:0,lives:S.relaxed||S.playMode==='t90'?5:3,livesStart:S.relaxed?5:3,hurt:0,shield:0,triple:0,rapid:0,over:false,won:false,boss:false,bossHP:0,foes:[],t:0,shake:0,fdx:0,fdir:1,fy:0,banner:0};
 let W0=sh3Wave(n);Object.assign(st,{boss:W0.boss,bossHP:W0.bossHP,bossMax:W0.bossMax});st.foes=W0.foes.map(f=>Object.assign(f,{mesh:foeMesh(f.t)}));const placeFoes=()=>st.foes.forEach(f=>{const [gx,gy]=foeXY(f);f.x=gx;f.y=gy+9+f.r*1.2});
 let boss=null;if(st.boss){boss=new THREE.Group();const board=new THREE.Mesh(new THREE.BoxGeometry(5,6.5,.4),new THREE.MeshPhysicalMaterial({color:'#b5814e',roughness:.4,clearcoat:.6}));boss.add(board);const pap=new THREE.Mesh(new THREE.BoxGeometry(4.3,5.6,.06),new THREE.MeshStandardMaterial({color:'#fffdf6'}));pap.position.z=.23;boss.add(pap);const clip=new THREE.Mesh(new THREE.BoxGeometry(2.4,.8,.5),new THREE.MeshPhysicalMaterial({color:'#c9d1e3',metalness:1,roughness:.18}));clip.position.set(0,3.2,.2);boss.add(clip);
   const eyeM=new THREE.MeshBasicMaterial({color:'#ff3b6b'});[-1,1].forEach(sd=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.38,16,12),eyeM);e.position.set(sd*1.1,1.3,.35);boss.add(e)});for(let i=0;i<6;i++){const l=new THREE.Mesh(new THREE.BoxGeometry(3.2,.12,.02),new THREE.MeshBasicMaterial({color:'#7a86a8'}));l.position.set(0,.3-i*.55,.27);boss.add(l)}boss.position.set(0,19,0);scene.add(boss);boss.userData.eyes=eyeM}
 SH3={st,players};
 // ---------- HUD ----------
 w.innerHTML=`<div class="hud"><div class="pill" id="s3S">0<small>SCORE</small></div><div class="pill" id="s3W">${endless?'∞':n}<small>WAVE</small></div><div class="pill" id="s3L">${'♥'.repeat(Math.min(st.lives,6))}<small>LIVES</small></div></div><div class="bossbar" id="s3BB"><i id="s3BF"></i></div><div class="ban" id="s3Ban"></div><div class="pw" id="s3P"></div><div class="tip" id="s3T">${team?'Left thumb flies the orange ship, right thumb the teal one':'Drag anywhere to fly. You fire on your own.'}</div>`;
 const banner=t=>{const b=$('s3Ban');if(!b)return;b.textContent=t;b.style.opacity='1';clearTimeout(banner.k);banner.k=setTimeout(()=>{if($('s3Ban'))$('s3Ban').style.opacity='0'},1400)};banner(st.boss?"The Curator's Clipboard":endless?'Endless':`Wave ${n}`);setTimeout(()=>{if($('s3T'))$('s3T').style.opacity='0'},4200);
 // ---------- input: relative drag per thumb, keyboard, gamepad ----------
 const drags=new Map();const toWorld=dx=>dx*(16/Math.max(200,cv.clientWidth||360));
 cv.addEventListener('pointerdown',e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}const r=cv.getBoundingClientRect();const who=team&&e.clientX-r.left>r.width/2?1:0;drags.set(e.pointerId,{who,x:e.clientX,y:e.clientY})});
 cv.addEventListener('pointermove',e=>{const d=drags.get(e.pointerId);if(!d)return;e.preventDefault();const p=players[d.who];if(p){p.x+=toWorld(e.clientX-d.x)*1.15;p.y+=toWorld(-(e.clientY-d.y))*1.15}d.x=e.clientX;d.y=e.clientY});
 const pu=e=>drags.delete(e.pointerId);cv.addEventListener('pointerup',pu);cv.addEventListener('pointercancel',pu);cv.addEventListener('lostpointercapture',pu);
 const K={};const kd=e=>{if(document.getElementById('modal')?.classList.contains('on'))return;K[e.code]=e.type==='keydown';if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'].includes(e.code))e.preventDefault()};window.addEventListener('keydown',kd);window.addEventListener('keyup',kd);
 const sz=()=>{const r=$('stageWrap').getBoundingClientRect();const Wd=Math.max(50,r.width),Hd=Math.max(50,r.height);SH3R.setSize(Wd,Hd,false);cam.aspect=Wd/Hd;cam.updateProjectionMatrix();// fit the 16-wide field to the screen width
  const fovR=cam.fov*Math.PI/180;const needH=Math.max(26,16/cam.aspect);cam.position.set(0,9.5,needH/2/Math.tan(fovR/2)+1.5);cam.lookAt(0,11,0)};sz();window.addEventListener('resize',sz);
 // ---------- simulation (fixed 1/120 s steps) ----------
 const DT=1/120;let acc=0,last=performance.now(),raf=0,ended=false;
 const hurt=(p)=>{if(st.over||st.won)return;if(st.shield>0){st.shield=0;burst(p.x,p.y,'#ffe08a',24,7,.5);try{sfx.pop()}catch(e){}return}if(p.inv>0)return;if(S.playMode!=='t90')st.lives--;p.inv=2;st.hurt=1;st.shake=.8;burst(p.x,p.y,'#ff5d8f',36,9,.6);ring(p.x,p.y,'#ff5d8f');try{sfx.bonk()}catch(e){}if(typeof haptic==='function')haptic(60);if(st.lives<=0){st.over=true;finish(false)}};
 const foeXY=f=>{const live=st.foes.filter(q=>q.alive);const cols=Math.max(...st.foes.map(q=>q.c))+1;const gw=Math.min(14,cols*1.75);return [-gw/2+gw*(f.c+.5)/cols+st.fdx,20.5-f.r*1.7-st.fy]};
 placeFoes();const killFoe=(f,x,y)=>{f.alive=false;f.mesh.visible=false;const pts={mail:10,clock:15,laptop:25,list:30}[f.t];st.score+=pts*(f.dive?2:1);burst(x,y,{mail:'#ffffff',clock:'#ffc23c',laptop:'#7fe8dc',list:'#ffb07a'}[f.t],22,8,.45);ring(x,y,'#ffffff');try{sfx.pop()}catch(e){}if(Math.random()<.09){const k=['butter','pie','coffee'][Math.floor(Math.random()*3)];const pm=new THREE.Mesh(k==='butter'?new THREE.BoxGeometry(.8,.45,.45):k==='pie'?new THREE.CylinderGeometry(.45,.5,.25,20):new THREE.CylinderGeometry(.3,.25,.6,16),new THREE.MeshPhysicalMaterial({color:k==='butter'?'#ffe08a':k==='pie'?'#c98a4b':'#f5f5f5',roughness:.3,clearcoat:1,emissive:k==='butter'?'#554000':'#221100'}));pm.position.set(x,y,0);scene.add(pm);pickups.push({k,x,y,m:pm})}};
 function stepSim(){st.t+=DT;st.shield=Math.max(0,st.shield-DT);st.triple=Math.max(0,st.triple-DT);st.rapid=Math.max(0,st.rapid-DT);st.hurt=Math.max(0,st.hurt-DT*2);st.shake=Math.max(0,st.shake-DT*2);
  // players
  players.forEach((p,i)=>{let ax=0,ay=0;if(!team||i===0){ax+=(K.KeyD?1:0)-(K.KeyA?1:0);ay+=(K.KeyW?1:0)-(K.KeyS?1:0)}if(!team||i===1){ax+=(K.ArrowRight?1:0)-(K.ArrowLeft?1:0);ay+=(K.ArrowUp?1:0)-(K.ArrowDown?1:0)}
   try{const gp=navigator.getGamepads&&navigator.getGamepads()[i];if(gp){if(Math.abs(gp.axes[0])>.15)ax+=gp.axes[0];if(Math.abs(gp.axes[1])>.15)ay-=gp.axes[1]}}catch(e){}
   p.x+=ax*11*DT;p.y+=ay*9*DT;p.x=Math.max(-7.4,Math.min(7.4,p.x));p.y=Math.max(1.2,Math.min(9,p.y));p.inv=Math.max(0,p.inv-DT);
   p.fire-=DT;if(p.fire<=0&&!st.over&&!st.won){p.fire=st.rapid>0?.09:.16;const sp=st.triple>0?[-.18,0,.18]:[0];sp.forEach(a=>pb.push({x:p.x,y:p.y+1.1,vx:a*22,vy:26}))}});
  // player bullets
  for(let i=pb.length-1;i>=0;i--){const b=pb[i];b.x+=b.vx*DT;b.y+=b.vy*DT;let hit=false;
   if(boss&&st.bossHP>0&&Math.abs(b.x-boss.position.x)<2.5&&Math.abs(b.y-boss.position.y)<3.2){st.bossHP--;hit=true;burst(b.x,b.y,'#ffd23f',4,5,.25);st.score+=5;if(st.bossHP<=0){burst(boss.position.x,boss.position.y,'#ffb347',120,14,.8);ring(boss.position.x,boss.position.y,'#ffb347');st.shake=1.4;try{sfx.crash()}catch(e){}boss.visible=false}}
   if(!hit)for(const f of st.foes){if(!f.alive)continue;if(Math.abs(b.x-f.x)<.85&&Math.abs(b.y-f.y)<.8){hit=true;f.hp--;if(f.hp<=0)killFoe(f,f.x,f.y);else{f.flash=.12;burst(b.x,b.y,'#ffffff',4,5,.2)}break}}
   if(hit||b.y>26||Math.abs(b.x)>9)pb.splice(i,1)}
  // formation sway, dives and telegraphed shots
  const live=st.foes.filter(f=>f.alive);const k=n>10?10+(n-10)*.6:n;
  if(!st.boss){const sp=(1.1+k*.18)*(1+(1-live.length/Math.max(1,st.foes.length))*1.3)*(S.relaxed?.7:1);st.fdx+=st.fdir*sp*DT;const xs=live.filter(f=>!f.dive).map(f=>foeXY(f)[0]);if(xs.length&&(Math.max(...xs)>7.2||Math.min(...xs)<-7.2)){st.fdir*=-1;st.fy+=.35}
   for(const f of st.foes){if(!f.alive)continue;const [gx,gy]=foeXY(f);
    if(f.dive){f.dive.t+=DT/f.dive.dur;const u=f.dive.t;const P=f.dive.p;const a=1-u;f.x=a*a*a*P[0][0]+3*a*a*u*P[1][0]+3*a*u*u*P[2][0]+u*u*u*P[3][0];f.y=a*a*a*P[0][1]+3*a*a*u*P[1][1]+3*a*u*u*P[2][1]+u*u*u*P[3][1];if(u>=1){f.dive=null}}
    else{f.x+= (gx-f.x)*Math.min(1,DT*6);f.y+=(gy-f.y)*Math.min(1,DT*6)}
    if(f.y<1.4&&(f.dive||st.fy>12)){f.alive=false;f.mesh.visible=false;hurt(players[0]);continue}
    // pick divers from wave 3 on
    if(!f.dive&&k>=3&&Math.random()<DT*.025*(1+k*.15)&&live.filter(q=>q.dive).length<1+Math.floor(k/3)){const tgt=players[Math.floor(Math.random()*players.length)];f.dive={t:0,dur:2.6-k*.08,p:[[f.x,f.y],[f.x+(Math.random()-.5)*10,f.y-6],[tgt.x+(Math.random()-.5)*4,tgt.y+4],[tgt.x+(Math.random()-.5)*6,-2]]}}
    f.cd-=DT;if(f.cd<=0&&!f.warn){f.warn=.45}if(f.warn){f.warn-=DT;if(f.warn<=0){f.warn=0;f.cd=(S.relaxed?3.4:2.4)+Math.random()*3/(1+k*.15);const tg=players[Math.floor(Math.random()*players.length)];const ang=Math.atan2(tg.y-f.y,tg.x-f.x);const v=5+k*.35;eb.push({x:f.x,y:f.y-.5,vx:Math.cos(ang)*v*.6,vy:Math.sin(ang)*v})}}}
   if(!live.length&&!st.won&&!st.over){if(n>10){// endless: next formation
     const nw=sh3Wave(n+Math.floor(st.t/30)+1);st.foes.forEach(f=>scene.remove(f.mesh));st.foes=nw.foes.map(f=>Object.assign(f,{mesh:foeMesh(f.t)}));st.fy=0;st.fdx=0;placeFoes();banner('Another wave!')}else{st.won=true;finish(true)}}}
  else if(boss&&st.bossHP>0){const tb=st.t;boss.position.x=Math.sin(tb*(.5+n*.03))*5;boss.position.y=19+Math.sin(tb*1.3)*.6;st.bossCd=(st.bossCd||1.6)-DT;const eyes=boss.userData.eyes;const warn=st.bossCd<.5;eyes.color.set(warn?'#ffffff':'#ff3b6b');
   if(st.bossCd<=0){const ph=st.bossHP/st.bossMax;const pat=Math.floor(tb/4)%3;if(pat===0){for(let a=-3;a<=3;a++)eb.push({x:boss.position.x,y:boss.position.y-3,vx:a*1.6,vy:-7})}else if(pat===1){const tg=players[Math.floor(Math.random()*players.length)];for(let j=0;j<3;j++){const ang=Math.atan2(tg.y-boss.position.y,tg.x-boss.position.x)+(j-1)*.12;eb.push({x:boss.position.x,y:boss.position.y-3,vx:Math.cos(ang)*9,vy:Math.sin(ang)*9})}}else{for(let j=0;j<10;j++){const ang=-Math.PI/2+(j-4.5)*.22+Math.sin(tb)*.3;eb.push({x:boss.position.x,y:boss.position.y-3,vx:Math.cos(ang)*6,vy:Math.sin(ang)*6})}}st.bossCd=(S.relaxed?1.7:1.15)*(.7+ph*.5)}}
  else if(boss&&st.bossHP<=0&&!st.won){st.won=true;finish(true)}
  // enemy shots
  for(let i=eb.length-1;i>=0;i--){const b=eb[i];b.x+=b.vx*DT;b.y+=b.vy*DT;let gone=b.y<-1||Math.abs(b.x)>10||b.y>27;for(const p of players){if(Math.hypot(b.x-p.x,b.y-(p.y+.1))<.55){hurt(p);gone=true;break}}if(gone)eb.splice(i,1)}
  // divers ramming
  for(const f of st.foes){if(!f.alive||!f.dive)continue;for(const p of players)if(Math.hypot(f.x-p.x,f.y-p.y)<1){killFoe(f,f.x,f.y);hurt(p)}}
  // pickups
  for(let i=pickups.length-1;i>=0;i--){const u=pickups[i];u.y-=3.2*DT;u.m.position.set(u.x,u.y,0);u.m.rotation.y+=DT*3;u.m.rotation.x+=DT*2;let got=false;for(const p of players)if(Math.hypot(u.x-p.x,u.y-p.y)<1.2)got=true;if(got){if(u.k==='butter')st.shield=8;if(u.k==='pie')st.triple=9;if(u.k==='coffee')st.rapid=9;banner({butter:'Butter shield!',pie:'Pecan pie triple shot!',coffee:'Coffee rush!'}[u.k]);try{sfx.coin()}catch(e){}}if(got||u.y<-1){scene.remove(u.m);pickups.splice(i,1)}}
 }
 function finish(won){if(ended)return;ended=true;const score=st.score;setTimeout(()=>{if(mode!=='shoot'||SH3!==myState)return;arcEnd('shoot',n,score,won);if(won&&n<=10){S.arcade.shoot=Math.max(S.arcade.shoot|0,n)}S.arcade.shootBest=Math.max(S.arcade.shootBest|0,score);save();if(won){try{sfx.win()}catch(e){}if(typeof confetti==='function')confetti(50)}else{try{sfx.oops()}catch(e){}}
   if(VS&&VS.id==='shoot')return;const lastW=n>=10;modal(`<div class="kick">Protect the Bubble</div><h2>${won?(lastW?'The porch light is safe!':`Wave ${n} cleared!`):'The chores got through'}</h2><p>Score ${score}${S.arcade.shootBest===score&&score?' · new best':''}</p>${won&&lastW?'<p>Kat: "No emails. No alarms. Just us."<br>Will: "Protect the bubble."</p>':''}
    ${won&&n<10?`<button class="btn g" id="sN">Next wave (${n+1} of 10)</button>`:''}${won&&lastW?`<button class="btn g" id="sE">Endless mode</button>`:''}${!won?`<button class="btn g" id="sA">Try ${n>10?'endless':'wave '+n} again</button>`:''}<button class="btn n" style="background:#f0e8f9;color:#2b1a3d" id="sP">Back to the arcade</button>`);
   if($('sN'))$('sN').onclick=()=>{closeModal();sh3Play(n+1)};if($('sE'))$('sE').onclick=()=>{closeModal();sh3Play(11)};if($('sA'))$('sA').onclick=()=>{closeModal();sh3Play(n)};$('sP').onclick=()=>{closeModal();arcadeHome()}},won?900:700)}
 const myState=SH3;
 loop={stop:false,cleanup:()=>{cancelAnimationFrame(raf);window.removeEventListener('keydown',kd);window.removeEventListener('keyup',kd);window.removeEventListener('resize',sz);scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material.dispose)o.material.dispose()});SH3=null;const x=$('s3w');if(x)x.remove();const c=$('s3v');if(c)c.style.display='none'},
  api:{SH:()=>st,clear:()=>{st.foes.forEach(f=>{f.alive=false;f.mesh.visible=false});if(boss)st.bossHP=0},hit:()=>hurt(players[0])}};const myLoop=loop;
 // ---------- render ----------
 const step=now=>{if(myLoop.stop)return;raf=requestAnimationFrame(step);const dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now;if(document.getElementById('modal')?.classList.contains('on')||document.hidden)return;
  acc+=dt;let k=0;while(acc>=DT&&k<12){stepSim();acc-=DT;k++}
  const tt=now/1000;sky.material.uniforms.t.value=tt;dome.material.uniforms.hit.value=st.hurt;stars.position.y=-(tt*1.2%20);
  players.forEach((p,i)=>{p.ship.position.set(p.x,p.y,0);const lean=(p.x-(p.px==null?p.x:p.px))/Math.max(.001,dt);p.px=p.x;p.ship.rotation.y=THREE.MathUtils.lerp(p.ship.rotation.y,Math.max(-.6,Math.min(.6,-lean*.04)),.2);p.ship.visible=!(p.inv>0&&Math.floor(tt*14)%2===0);const fl=p.ship.userData.flame;fl.scale.setScalar(.85+Math.sin(tt*40+i)*.15);p.ship.userData.shield.material.opacity=st.shield>0?.25+.1*Math.sin(tt*8):0});
  st.foes.forEach(f=>{if(!f.alive)return;f.mesh.position.set(f.x,f.y,0);f.mesh.rotation.y=Math.sin(tt*2+f.c)*.3+(f.dive?tt*6:0);f.mesh.rotation.z=Math.sin(tt*3+f.r)*.12;const s=f.warn?1+Math.sin(tt*50)*.08:1;f.mesh.scale.setScalar(s*(f.flash>0?1.15:1));if(f.flash>0)f.flash-=dt;
   f.mesh.traverse(o=>{if(o.isMesh&&o.material.emissive){o.material.emissive.setRGB(f.warn?1:f.flash>0?.6:(o.userData.base?o.userData.base.r:0),f.warn?.25:f.flash>0?.6:(o.userData.base?o.userData.base.g:0),f.warn?.35:f.flash>0?.6:(o.userData.base?o.userData.base.b:0))}})});
  if(boss&&boss.visible){const bb=$('s3BB');if(bb){bb.style.display='block';$('s3BF').style.width=Math.max(0,st.bossHP/st.bossMax*100)+'%'}boss.rotation.z=Math.sin(tt*1.5)*.08}
  PB.count=pb.length;pb.forEach((b,i)=>{m4.makeTranslation(b.x,b.y,0);PB.setMatrixAt(i,m4)});PB.instanceMatrix.needsUpdate=true;
  EB.count=eb.length;ebGlow.count=eb.length;eb.forEach((b,i)=>{m4.makeTranslation(b.x,b.y,0);EB.setMatrixAt(i,m4);m4.compose(v3.set(b.x,b.y,0),cam.quaternion,s3.set(.9,.9,.9));ebGlow.setMatrixAt(i,m4)});EB.instanceMatrix.needsUpdate=true;ebGlow.instanceMatrix.needsUpdate=true;
  for(let i=0;i<PN;i++){const p=parts[i];if(!p||p.t>p.life){m4.makeScale(0,0,0);PT.setMatrixAt(i,m4);continue}p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.96;p.vy*=.96;const a=1-p.t/p.life;m4.compose(v3.set(p.x,p.y,p.z+.3),cam.quaternion,s3.set(p.s*a,p.s*a,1));PT.setMatrixAt(i,m4);col.copy(p.c).multiplyScalar(a);PT.setColorAt(i,col)}PT.instanceMatrix.needsUpdate=true;PT.instanceColor.needsUpdate=true;
  for(let i=rings.length-1;i>=0;i--){const r=rings[i];r.t+=dt;r.m.scale.setScalar(1+r.t*6);r.m.material.opacity=Math.max(0,.8-r.t*1.6);if(r.t>.5){scene.remove(r.m);r.m.material.dispose();rings.splice(i,1)}}
  porchLight.intensity=6+Math.sin(tt*2)*.6;
  const sh=RM?0:st.shake;cam.position.x=(Math.random()-.5)*sh*.4;
  $('s3S').firstChild.nodeValue=String(st.score);$('s3L').firstChild.nodeValue=st.lives>0?'♥'.repeat(Math.min(st.lives,6)):'–';
  const pw=[];if(st.shield>0)pw.push('🧈 Shield');if(st.triple>0)pw.push('🥧 Triple');if(st.rapid>0)pw.push('☕ Rush');$('s3P').innerHTML=pw.map(x=>`<span>${x}</span>`).join('');
  SH3R.render(scene,cam)};
 raf=requestAnimationFrame(step)}
function sh3Hangar(n){const cur=S.arc&&S.arc.shipCol!=null?S.arc.shipCol:0;modal(`<div class="kick">Hangar</div><h2>Pick your ship's paint</h2><div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin:10px 0">${SH3_COLS.map((c,i)=>`<button data-sc="${i}" aria-label="Paint ${i+1}" style="width:48px;height:48px;border-radius:50%;background:${c};border:${i===cur?'4px solid #2b1a3d':'2px solid #fff'}"></button>`).join('')}</div><button class="btn g" id="hgOk">Fly</button>`);
 document.querySelectorAll('[data-sc]').forEach(b=>b.onclick=()=>{arcInit();S.arc.shipCol=+b.dataset.sc;save();closeModal();sh3Play(n)});$('hgOk').onclick=()=>{closeModal();sh3Play(n)}}
// the arcade now launches the 3D rebuild; the classic 2D version stays as a fallback
{const g=GREG.shoot;if(g){g.start=n=>sh3Play(n);g.levels=11;g.s=()=>'3D space shooter · 10 waves and endless';g.pick=()=>numPicker('Pick a wave','Protect the Bubble (11 is endless)',11,n=>(S.arcade.shoot|0)>=n,n=>sh3Play(n))}}
COOPOK.push('shoot');
