/* ================= ORANGE BEACH GAMES KIT: one shared cast, lighting and materials for every 3D scene =================
   kitChar(THREE,who)        -> a Group: a toy-like character with a real face (eyes that blink, brows, mouth, cheeks)
   kitAnim(ch,dt)            -> runs its idle, walk, happy, surprised and worried animation; set ch.userData.k.state
   kitFace(ch,expr)          -> 'neutral' | 'happy' | 'surprised' | 'worried' | 'focused'
   kitStage(THREE,R,scene,o) -> soft key light with shadows, fill, sky light, fog and a generated environment map
   kitBlob(THREE,r)          -> a soft round shadow to put under small things
   All shapes are made here in code. No outside models, so there is nothing to license. */
const KIT_CAST={
 will:{kind:'person',skin:'#f0c4a0',hair:'#5a3a22',style:'short',shirt:'#2f6fd6',pants:'#2b3550',shoes:'#3a2a20',beard:true},
 kat:{kind:'person',skin:'#f6d0b4',hair:'#c46a3a',style:'long',shirt:'#ff5f9e',pants:'#3b2f63',shoes:'#ffffff'},
 molly:{kind:'person',skin:'#f8d6bd',hair:'#e8b860',style:'pony',shirt:'#9b6bff',pants:'#ff8fc2',shoes:'#ff5f9e',small:true},
 doc:{kind:'person',skin:'#e2b48e',hair:'#d8d8d8',style:'bald',shirt:'#ffffff',pants:'#4a4a5a',shoes:'#222',glasses:true,coat:true},
 pinch:{kind:'person',skin:'#f2cfb0',hair:'#1a1a1a',style:'slick',shirt:'#1c1a24',pants:'#1c1a24',shoes:'#111',moustache:true,bow:true},
 curator:{kind:'person',skin:'#b77a50',hair:'#2a1a12',style:'bun',shirt:'#3a7a6a',pants:'#2a2a33',shoes:'#222',glasses:true},
 michael:{kind:'person',skin:'#d8a07a',hair:'#2a1a12',style:'curly',shirt:'#36c75a',pants:'#2b3550',shoes:'#333'},
 crier:{kind:'person',skin:'#f0c4a0',hair:'#8a5a32',style:'short',shirt:'#c0392b',pants:'#2a2a33',shoes:'#222',hat:'#2a1a12'},
 pirate:{kind:'person',skin:'#e0aa80',hair:'#1a1a1a',style:'long',shirt:'#f4efe4',pants:'#2a2a33',shoes:'#222',hat:'#1a1a1a',beard:true},
 otter:{kind:'otter',fur:'#8a5a36',belly:'#e8c9a0',crown:true},
 cow:{kind:'cow',fur:'#b5622e',belly:'#e8b080'},
 dog:{kind:'dog',fur:'#8a4a22',belly:'#c98a5a'},
 crab:{kind:'crab',fur:'#f2e2c4'},
 rabbit:{kind:'rabbit',fur:'#d9cbbd',belly:'#f6efe8'}
};
function kitMat(THREE,c,o){return new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.62,metalness:0},o||{}))}
function kitBlob(THREE,r){if(!kitBlob.tex){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');const g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(0,0,0,.42)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);kitBlob.tex=new THREE.CanvasTexture(c)}
 const m=new THREE.Mesh(new THREE.PlaneGeometry(r*2,r*2),new THREE.MeshBasicMaterial({map:kitBlob.tex,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.005;m.renderOrder=-1;return m}
function kitStage(THREE,R,scene,o){o=o||{};const out={};
 if(R){R.toneMapping=THREE.ACESFilmicToneMapping;R.outputColorSpace=THREE.SRGBColorSpace;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;
  try{if(THREE.RoomEnvironment&&!R.userData)R.userData={};const key='kitEnv';if(THREE.RoomEnvironment){if(!R.userData[key]){const pm=new THREE.PMREMGenerator(R);R.userData[key]=pm.fromScene(new THREE.RoomEnvironment(),.04).texture;pm.dispose()}scene.environment=R.userData[key];scene.environmentIntensity=o.env!=null?o.env:.55}}catch(e){}}
 if(o.bg)scene.background=new THREE.Color(o.bg);if(o.fog)scene.fog=new THREE.Fog(o.fog[0],o.fog[1],o.fog[2]);
 const hemi=new THREE.HemisphereLight(o.sky||'#fff4e6',o.ground||'#6a4a3a',o.hemi!=null?o.hemi:.55);scene.add(hemi);
 const key=new THREE.DirectionalLight(o.key||'#ffe6c4',o.keyI!=null?o.keyI:2.2);key.position.set(...(o.keyPos||[4,7,5]));key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.0004;key.shadow.normalBias=.02;key.shadow.radius=4;
 const b=o.box||8;Object.assign(key.shadow.camera,{left:-b,right:b,top:b,bottom:-b,near:.5,far:30});scene.add(key);if(o.target){key.target.position.set(...o.target);scene.add(key.target)}
 const fill=new THREE.DirectionalLight(o.fill||'#c8d8ff',o.fillI!=null?o.fillI:.45);fill.position.set(-5,3,4);scene.add(fill);
 const rim=new THREE.DirectionalLight(o.rim||'#ffd2e6',o.rimI!=null?o.rimI:.6);rim.position.set(-2,4,-6);scene.add(rim);
 Object.assign(out,{hemi,key,fill,rim});return out}
/* ---- faces ---- */
function kitEyes(THREE,g,o){const white=kitMat(THREE,'#ffffff',{roughness:.25}),iris=kitMat(THREE,o.iris||'#3a2a1e',{roughness:.3}),hi=new THREE.MeshBasicMaterial({color:'#ffffff'}),lid=kitMat(THREE,o.lid||o.skin);
 const eyes=[];[-1,1].forEach(s=>{const e=new THREE.Group();const w=new THREE.Mesh(new THREE.SphereGeometry(o.r,20,14),white);w.scale.set(.85,1.05,.6);const ir=new THREE.Mesh(new THREE.SphereGeometry(o.r*.62,16,12),iris);ir.position.z=o.r*.36;ir.scale.set(.85,1,.5);const h=new THREE.Mesh(new THREE.SphereGeometry(o.r*.17,8,6),hi);h.position.set(o.r*.2,o.r*.25,o.r*.62);
  const l=new THREE.Mesh(new THREE.SphereGeometry(o.r*1.08,18,10,0,Math.PI*2,0,Math.PI/2),lid);l.scale.set(.9,1,.62);l.rotation.x=-.2;l.scale.y=.05;e.add(w,ir,h,l);e.position.set(s*o.dx,o.y,o.z);e.userData={iris:ir,hi:h,lid:l};g.add(e);eyes.push(e)});return eyes}
function kitMouth(THREE,g,o){const m=new THREE.Group();const dark=kitMat(THREE,'#5a1e26',{roughness:.5});const lineM=kitMat(THREE,o.line||'#5a2a22',{roughness:.5});
 const smile=new THREE.Mesh(new THREE.TorusGeometry(o.w,o.w*.16,6,18,Math.PI),lineM);smile.rotation.z=Math.PI;
 const open=new THREE.Mesh(new THREE.SphereGeometry(o.w*.55,14,10),dark);open.scale.set(1,1.2,.35);open.visible=false;
 const grin=new THREE.Mesh(new THREE.CircleGeometry(o.w*1.05,18,Math.PI,Math.PI),dark);grin.visible=false;const tongue=new THREE.Mesh(new THREE.CircleGeometry(o.w*.5,12,Math.PI,Math.PI),kitMat(THREE,'#ff7a8a'));tongue.position.set(0,-o.w*.45,.002);grin.add(tongue);
 m.add(smile,open,grin);m.position.set(0,o.y,o.z);g.add(m);return {g:m,smile,open,grin}}
function kitBrows(THREE,g,o){const M=kitMat(THREE,o.c);return [-1,1].map(s=>{const b=new THREE.Mesh(new THREE.CapsuleGeometry(o.t,o.len,4,8),M);b.rotation.z=Math.PI/2;b.position.set(s*o.dx,o.y,o.z);b.userData.s=s;g.add(b);return b})}
function kitCheeks(THREE,g,o){const M=new THREE.MeshBasicMaterial({color:'#ff8aa8',transparent:true,opacity:.42,depthWrite:false});return [-1,1].map(s=>{const c=new THREE.Mesh(new THREE.CircleGeometry(o.r,16),M);c.position.set(s*o.dx,o.y,o.z);c.rotation.y=s*.5;g.add(c);return c})}
/* ---- people ---- */
function kitPerson(THREE,p){const root=new THREE.Group(),body=new THREE.Group();root.add(body);const S=p.small?.82:1;body.scale.setScalar(S);
 const skin=kitMat(THREE,p.skin,{roughness:.55}),shirt=kitMat(THREE,p.shirt,{roughness:.75}),pants=kitMat(THREE,p.pants,{roughness:.8}),shoe=kitMat(THREE,p.shoes,{roughness:.5}),hairM=kitMat(THREE,p.hair,{roughness:.7});
 const legs=[-1,1].map(s=>{const hip=new THREE.Group();hip.position.set(s*.11,.46,0);const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.075,.26,4,10),pants);leg.position.y=-.2;const sh=new THREE.Mesh(new THREE.SphereGeometry(.1,14,10),shoe);sh.scale.set(1,.62,1.45);sh.position.set(0,-.4,.04);hip.add(leg,sh);body.add(hip);return hip});
 const pts=[[0,0],[.2,.02],[.25,.12],[.25,.3],[.22,.44],[.15,.52],[0,.55]].map(([x,y])=>new THREE.Vector2(x,y));const torso=new THREE.Mesh(new THREE.LatheGeometry(pts,24),shirt);torso.position.y=.42;body.add(torso);
 if(p.coat){const coat=new THREE.Mesh(new THREE.LatheGeometry([[0,-.06],[.27,-.04],[.27,.3],[.23,.46],[0,.5]].map(([x,y])=>new THREE.Vector2(x,y)),24,-.9,Math.PI*2-1.8),kitMat(THREE,'#f4f4f4'));coat.rotation.y=Math.PI;coat.position.y=.42;body.add(coat)}
 if(p.bow){const bw=new THREE.Mesh(new THREE.TorusKnotGeometry(.03,.012,24,4,2,3),kitMat(THREE,'#e0335c'));bw.position.set(0,.93,.17);body.add(bw)}
 const arms=[-1,1].map(s=>{const sh=new THREE.Group();sh.position.set(s*.27,.86,0);const a=new THREE.Mesh(new THREE.CapsuleGeometry(.062,.24,4,10),shirt);a.position.y=-.16;const h=new THREE.Mesh(new THREE.SphereGeometry(.07,12,10),skin);h.position.y=-.33;sh.add(a,h);sh.rotation.z=s*.12;body.add(sh);return sh});
 const head=new THREE.Group();head.position.y=1.18;body.add(head);const neck=new THREE.Mesh(new THREE.CylinderGeometry(.07,.08,.1,12),skin);neck.position.y=1.0;body.add(neck);
 const skull=new THREE.Mesh(new THREE.SphereGeometry(.3,28,20),skin);skull.scale.set(1,.98,.94);head.add(skull);
 [-1,1].forEach(s=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.06,10,8),skin);e.scale.set(.5,1,.8);e.position.set(s*.3,-.02,0);head.add(e)});
 const nose=new THREE.Mesh(new THREE.SphereGeometry(.035,10,8),kitMat(THREE,p.skin,{roughness:.5}));nose.position.set(0,-.04,.285);head.add(nose);
 const eyes=kitEyes(THREE,head,{r:.068,dx:.115,y:.03,z:.262,skin:p.skin,iris:p.iris});
 const brows=kitBrows(THREE,head,{c:p.style==='bald'?'#9a9a9a':p.hair,t:.015,len:.06,dx:.115,y:.135,z:.282});
 const mouth=kitMouth(THREE,head,{w:.05,y:-.12,z:.272});const cheeks=kitCheeks(THREE,head,{r:.045,dx:.17,y:-.06,z:.252});
 kitHair(THREE,head,p,hairM);
 if(p.glasses){const gm=kitMat(THREE,'#2a2a2e',{roughness:.3,metalness:.4});[-1,1].forEach(s=>{const r=new THREE.Mesh(new THREE.TorusGeometry(.07,.01,6,20),gm);r.position.set(s*.11,.04,.3);head.add(r)});const br=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.08,6),gm);br.rotation.z=Math.PI/2;br.position.set(0,.05,.31);head.add(br)}
 if(p.beard){const bd=new THREE.Mesh(new THREE.TorusGeometry(.2,.055,8,24,Math.PI*1.1),hairM);bd.rotation.set(-.15,0,Math.PI+(-.05*Math.PI));bd.position.set(0,-.08,.06);bd.scale.set(1.15,1,1.25);head.add(bd)}
 if(p.moustache){const mu=new THREE.Mesh(new THREE.TorusGeometry(.05,.016,6,14,Math.PI),hairM);mu.position.set(0,-.08,.285);head.add(mu)}
 if(p.hat){const hm=kitMat(THREE,p.hat);const br=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.03,24),hm);br.position.y=.24;const tp=new THREE.Mesh(new THREE.CylinderGeometry(.24,.27,.24,20),hm);tp.position.y=.37;head.add(br,tp)}
 root.userData.k={kind:'person',body,head,arms,legs,eyes,brows,mouth,cheeks,state:'idle',t:Math.random()*10,blink:2+Math.random()*3,expr:'neutral',S,height:1.5*S};return root}
function kitHair(THREE,head,p,M){const add=(geo,pos,sc,rot)=>{const m=new THREE.Mesh(geo,M);m.position.set(...pos);if(sc)m.scale.set(...sc);if(rot)m.rotation.set(...rot);head.add(m);return m};
 if(p.style==='bald'){add(new THREE.SphereGeometry(.31,20,10,0,Math.PI*2,Math.PI*.42,Math.PI*.22),[0,0,0]);return}
 const cap=add(new THREE.SphereGeometry(.315,28,16,0,Math.PI*2,0,Math.PI*.52),[0,.015,-.01],[1.02,1,1]);
 if(p.style==='slick'){cap.scale.set(1.02,.9,1);return}
 // a fringe so the face reads
 add(new THREE.SphereGeometry(.2,16,10,0,Math.PI,0,Math.PI/2),[0,.205,.13],[1.3,.42,.75],[-.35,0,0]);
 if(p.style==='long'){add(new THREE.CapsuleGeometry(.24,.32,6,14),[0,-.22,-.1],[1.12,1,.55]);[-1,1].forEach(s=>add(new THREE.CapsuleGeometry(.07,.32,4,10),[s*.25,-.2,.06]))}
 if(p.style==='pony'){add(new THREE.SphereGeometry(.12,14,10),[0,.12,-.3]);add(new THREE.CapsuleGeometry(.08,.3,4,10),[0,-.1,-.36],null,[.3,0,0]);add(new THREE.TorusGeometry(.05,.02,6,14),[0,.06,-.33]).material=kitMat(THREE,'#ff5f9e')}
 if(p.style==='bun'){add(new THREE.SphereGeometry(.13,14,10),[0,.3,-.12])}
 if(p.style==='curly'){for(let i=0;i<14;i++){const a=i/14*Math.PI*2;add(new THREE.SphereGeometry(.09,10,8),[Math.cos(a)*.27,.12+Math.sin(i*1.7)*.05,Math.sin(a)*.25-.02])}}}
/* ---- animals ---- */
function kitAnimal(THREE,p){const root=new THREE.Group(),body=new THREE.Group();root.add(body);const fur=kitMat(THREE,p.fur,{roughness:.85}),belly=kitMat(THREE,p.belly||p.fur,{roughness:.85}),dark=kitMat(THREE,'#2a1a14',{roughness:.4});
 const k={kind:p.kind,body,arms:[],legs:[],state:'idle',t:Math.random()*10,blink:2+Math.random()*3,expr:'neutral',S:1};const head=new THREE.Group();body.add(head);k.head=head;
 if(p.kind==='crab'){const shell=new THREE.Mesh(new THREE.SphereGeometry(.32,24,14),fur);shell.scale.set(1.25,.6,.9);shell.position.y=.3;body.add(shell);head.position.set(0,.42,.12);
  k.eyes=[-1,1].map(s=>{const st=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.18,8),fur);st.position.set(s*.12,.5,.18);body.add(st);const e=new THREE.Group();e.position.set(s*.12,.62,.2);const w=new THREE.Mesh(new THREE.SphereGeometry(.07,14,10),kitMat(THREE,'#111',{roughness:.2}));const h=new THREE.Mesh(new THREE.SphereGeometry(.02,8,6),new THREE.MeshBasicMaterial({color:'#fff'}));h.position.set(.02,.03,.06);const l=new THREE.Mesh(new THREE.SphereGeometry(.075,12,8,0,Math.PI*2,0,Math.PI/2),fur);l.scale.y=.05;e.add(w,h,l);e.userData={iris:w,hi:h,lid:l};body.add(e);return e});
  k.arms=[-1,1].map(s=>{const a=new THREE.Group();a.position.set(s*.36,.3,.1);const cl=new THREE.Mesh(new THREE.SphereGeometry(.12,14,10),fur);cl.scale.set(1,.7,.8);cl.position.set(s*.12,.05,.08);a.add(cl);body.add(a);return a});
  k.legs=[];for(let i=0;i<6;i++){const s=i<3?-1:1;const l=new THREE.Group();l.position.set(s*.3,.2,-.12+(i%3)*.12);const m=new THREE.Mesh(new THREE.CylinderGeometry(.02,.015,.24,6),fur);m.rotation.z=s*1;m.position.x=s*.08;l.add(m);body.add(l);k.legs.push(l)}
  k.mouth=kitMouth(THREE,body,{w:.05,y:.26,z:.3,line:'#7a3a2a'});k.brows=[];k.cheeks=kitCheeks(THREE,body,{r:.04,dx:.14,y:.28,z:.27});k.height=.8;root.userData.k=k;return root}
 // four-legged or standing animals share one recipe with different proportions
 const tall=p.kind==='otter'||p.kind==='rabbit';
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(tall?.24:.28,tall?.36:.5,8,16),fur);if(tall){torso.position.y=.55}else{torso.rotation.x=Math.PI/2;torso.position.y=.55}body.add(torso);
 const bel=new THREE.Mesh(new THREE.SphereGeometry(tall?.2:.24,18,12),belly);bel.scale.set(1,tall?1.4:.8,.6);bel.position.set(0,tall?.52:.45,tall?.14:.05);body.add(bel);
 head.position.set(0,tall?1.02:.82,tall?.02:.42);const skull=new THREE.Mesh(new THREE.SphereGeometry(p.kind==='cow'?.27:.25,24,18),fur);skull.scale.set(1,.95,p.kind==='dog'?1.05:.95);head.add(skull);
 const snoutR=p.kind==='cow'?.17:p.kind==='dog'?.12:.11;const snout=new THREE.Mesh(new THREE.SphereGeometry(snoutR,16,12),p.kind==='cow'?kitMat(THREE,'#f0b8a8'):belly);snout.scale.set(1.2,.85,p.kind==='dog'?1.4:.9);snout.position.set(0,-.08,.21);head.add(snout);
 const nose=new THREE.Mesh(new THREE.SphereGeometry(p.kind==='cow'?.03:.045,10,8),dark);if(p.kind==='cow'){[-1,1].forEach(s=>{const n=nose.clone();n.position.set(s*.06,-.06,.36);head.add(n)})}else{nose.scale.set(1.2,.8,1);nose.position.set(0,-.03,p.kind==='dog'?.38:.31);head.add(nose)}
 k.eyes=kitEyes(THREE,head,{r:.055,dx:.1,y:.06,z:.2,skin:p.fur,iris:'#1e140e'});k.brows=kitBrows(THREE,head,{c:p.kind==='cow'?'#7a3a18':'#3a2414',t:.013,len:.05,dx:.1,y:.15,z:.23});
 k.mouth=kitMouth(THREE,head,{w:.04,y:-.17,z:p.kind==='dog'?.3:.24,line:'#3a1a14'});k.cheeks=kitCheeks(THREE,head,{r:.04,dx:.16,y:-.04,z:.2});
 if(p.kind==='otter'){[-1,1].forEach(s=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.06,10,8),fur);e.position.set(s*.2,.16,-.02);head.add(e)});[-1,1].forEach(s=>{for(let i=0;i<3;i++){const w=new THREE.Mesh(new THREE.CylinderGeometry(.003,.003,.14,4),kitMat(THREE,'#f6efe4'));w.rotation.z=Math.PI/2+s*(i-1)*.18;w.position.set(s*.14,-.08,.27);head.add(w)}});
  const tail=new THREE.Mesh(new THREE.ConeGeometry(.1,.55,12),fur);tail.rotation.x=-1.2;tail.position.set(0,.22,-.3);body.add(tail);k.tail=tail;
  if(p.crown){const cr=new THREE.Mesh(new THREE.CylinderGeometry(.11,.13,.09,5,1,true),kitMat(THREE,'#ffcc4d',{metalness:.7,roughness:.25,side:THREE.DoubleSide}));cr.position.y=.27;head.add(cr)}}
 if(p.kind==='cow'){[-1,1].forEach(s=>{const h=new THREE.Mesh(new THREE.ConeGeometry(.04,.26,8),kitMat(THREE,'#f4ecd8'));h.position.set(s*.26,.2,-.02);h.rotation.z=-s*1.1;head.add(h);const e=new THREE.Mesh(new THREE.SphereGeometry(.08,10,8),fur);e.scale.set(1.4,.6,.6);e.position.set(s*.3,.05,-.02);head.add(e)});
  for(let i=0;i<9;i++){const f=new THREE.Mesh(new THREE.SphereGeometry(.09,8,6),fur);f.position.set((i%3-1)*.1,.22+Math.floor(i/3)*.03,.12-Math.floor(i/3)*.06);f.scale.set(1,.6,1);head.add(f)}}
 if(p.kind==='dog'){[-1,1].forEach(s=>{const e=new THREE.Mesh(new THREE.CapsuleGeometry(.07,.2,4,8),kitMat(THREE,'#5a2a12'));e.position.set(s*.24,-.02,-.02);e.rotation.z=s*.2;head.add(e)});const tail=new THREE.Mesh(new THREE.CapsuleGeometry(.03,.22,4,8),fur);tail.position.set(0,.68,-.5);tail.rotation.x=-.8;body.add(tail);k.tail=tail}
 if(p.kind==='rabbit'){[-1,1].forEach(s=>{const e=new THREE.Mesh(new THREE.CapsuleGeometry(.05,.32,4,8),fur);e.position.set(s*.09,.38,-.02);e.rotation.z=-s*.15;head.add(e)})}
 if(tall){k.arms=[-1,1].map(s=>{const a=new THREE.Group();a.position.set(s*.22,.75,.06);const m=new THREE.Mesh(new THREE.CapsuleGeometry(.05,.18,4,8),fur);m.position.y=-.12;a.add(m);a.rotation.z=s*.3;body.add(a);return a});k.legs=[-1,1].map(s=>{const l=new THREE.Group();l.position.set(s*.12,.25,0);const m=new THREE.Mesh(new THREE.SphereGeometry(.09,12,8),fur);m.scale.set(1,.6,1.4);m.position.set(0,-.2,.06);l.add(m);body.add(l);return l})}
 else{k.legs=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([s,f])=>{const l=new THREE.Group();l.position.set(s*.17,.4,f*.24);const m=new THREE.Mesh(new THREE.CapsuleGeometry(.07,p.kind==='dog'?.12:.24,4,8),fur);m.position.y=p.kind==='dog'?-.2:-.24;const hoof=new THREE.Mesh(new THREE.SphereGeometry(.075,10,8),p.kind==='cow'?dark:fur);hoof.position.y=p.kind==='dog'?-.32:-.4;hoof.scale.y=.6;l.add(m,hoof);body.add(l);return l});if(p.kind==='dog')body.position.y=-.12}
 k.height=tall?1.3:1.1;root.userData.k=k;return root}
function kitChar(THREE,who){const p=typeof who==='string'?(KIT_CAST[who]||KIT_CAST.will):who;const ch=p.kind==='person'?kitPerson(THREE,p):kitAnimal(THREE,p);ch.traverse(o=>{if(o.isMesh){o.castShadow=true}});ch.userData.who=typeof who==='string'?who:'custom';return ch}
function kitFace(ch,expr){const k=ch.userData.k;if(!k)return;k.expr=expr;const M=k.mouth;if(M){M.smile.visible=expr==='neutral'||expr==='focused'||expr==='worried';M.open.visible=expr==='surprised';M.grin.visible=expr==='happy';M.smile.rotation.z=expr==='worried'?0:Math.PI;M.smile.scale.setScalar(expr==='focused'?.6:1)}
 (k.brows||[]).forEach(b=>{const s=b.userData.s;b.rotation.z=Math.PI/2+(expr==='worried'?-s*.35:expr==='focused'?s*.3:expr==='happy'?-s*.1:0);b.position.y=(b.userData.y0=b.userData.y0||b.position.y)+(expr==='surprised'?.04:expr==='happy'?.015:0)});
 (k.cheeks||[]).forEach(c=>c.material.opacity=expr==='happy'?.7:.38)}
/* one step of animation; dt in seconds. States: idle, walk, happy, surprised, worried */
function kitAnim(ch,dt){const k=ch.userData.k;if(!k)return;k.t+=dt;const t=k.t,st=k.state;const B=k.body;
 if(st!==k.last){k.last=st;k.st=0;kitFace(ch,st==='happy'?'happy':st==='surprised'?'surprised':st==='worried'?'worried':k.face||'neutral')}k.st=(k.st||0)+dt;
 // blinking
 k.blink-=dt;const bl=k.blink<0?Math.max(0,1-Math.abs(k.blink+.07)/.07):0;if(k.blink<-.14)k.blink=1.8+Math.random()*3.5;(k.eyes||[]).forEach(e=>{const l=e.userData.lid;l.scale.y=Math.max(.05,bl*1.05+(st==='worried'?.25:0)+(k.expr==='focused'?.35:0))});
 // looking around a little
 const look=Math.sin(t*.7)*.25+Math.sin(t*1.9)*.1;(k.eyes||[]).forEach(e=>{e.userData.iris.position.x=look*.02;e.userData.hi.position.x=.012+look*.02});
 const breathe=1+Math.sin(t*2.2)*.018;B.scale.y=(k.S||1)*breathe;B.position.y=0;B.rotation.set(0,0,0);if(k.head)k.head.rotation.set(Math.sin(t*.9)*.05,look*.4,Math.sin(t*.6)*.04);
 const swingA=(i,a)=>{if(k.arms[i])k.arms[i].rotation.x=a},swingL=(i,a)=>{if(k.legs[i])k.legs[i].rotation.x=a};
 k.arms.forEach((a,i)=>{a.rotation.x=Math.sin(t*2.2+i)*.04;if(k.kind==='person')a.rotation.z=(i?1:-1)*.12});k.legs.forEach(l=>l.rotation.x=0);
 if(k.tail)k.tail.rotation.z=Math.sin(t*(k.kind==='dog'?9:2))*(k.kind==='dog'?.5:.15);
 if(st==='walk'){const w=t*8;B.position.y=Math.abs(Math.sin(w))*.04;k.legs.forEach((l,i)=>l.rotation.x=Math.sin(w+(i%2?Math.PI:0)+(i>1?Math.PI:0))*.55);k.arms.forEach((a,i)=>a.rotation.x=Math.sin(w+(i?0:Math.PI))*.5);B.rotation.z=Math.sin(w)*.03}
 if(st==='happy'){const h=Math.abs(Math.sin(t*7));B.position.y=h*.14;k.arms.forEach((a,i)=>{a.rotation.z=(i?1:-1)*(2.3+Math.sin(t*7)*.25);a.rotation.x=0});if(k.head)k.head.rotation.z=Math.sin(t*7)*.08}
 if(st==='surprised'){const s=Math.min(1,k.st*6);B.position.y=Math.sin(Math.min(Math.PI,k.st*9))*.1;B.rotation.x=-.12*s;k.arms.forEach((a,i)=>{a.rotation.z=(i?1:-1)*(.12+1.2*s)})}
 if(st==='worried'){B.rotation.z=Math.sin(t*5)*.05;k.arms.forEach((a,i)=>{a.rotation.x=-.6;a.rotation.z=(i?-1:1)*.35})}}
window.FML_KIT={kitChar,kitAnim,kitFace,kitStage,kitBlob,KIT_CAST};
