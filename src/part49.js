/* ================= FLAMINGO ROLL 3D: a real perspective skee-ball lane in the Black Flamingo arcade ================= */
let RLR=null;
async function rollG3Start(){if(S.m3gfx==='2d'||(TEST&&!window.FML_CCLIBS))return null;let THREE;try{[THREE]=await ccLibs()}catch(e){return null}
 let cv=$('rlg');if(!cv){cv=document.createElement('canvas');cv.id='rlg';cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:block';$('stageWrap').insertBefore(cv,STAGE)}cv.style.display='block';
 if(!RLR&&window.FML_CCRENDER)RLR=window.FML_CCRENDER(THREE);if(!RLR){try{RLR=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});RLR.toneMapping=THREE.ACESFilmicToneMapping;RLR.outputColorSpace=THREE.SRGBColorSpace;RLR.shadowMap.enabled=true}catch(e){cv.style.display='none';return null}}
 try{return rollG3Build(THREE)}catch(e){if(TEST)throw e;cv.style.display='none';return null}}
function rollG3Build(THREE){const scene=new THREE.Scene();scene.background=new THREE.Color('#120a1c');scene.fog=new THREE.Fog('#120a1c',14,34);const cam=new THREE.PerspectiveCamera(50,1,.1,100);cam.position.set(0,3.1,4.2);cam.lookAt(0,.6,-7);
 try{const pm=new THREE.PMREMGenerator(RLR);const es=new THREE.Scene();es.background=new THREE.Color('#1a0f28');[['#ff4f9a',-6,3,-4],['#1fc8b8',6,3,-4],['#ffe0b0',0,8,4]].forEach(([c,x,y,z])=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(5,3),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(3),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m)});scene.environment=pm.fromScene(es,.04).texture;pm.dispose()}catch(e){}
 scene.add(new THREE.HemisphereLight('#ffe8f4','#1a0c26',scene.environment?.35:.9));const spot=new THREE.SpotLight('#fff0dc',60,30,Math.PI/5,.5,1.4);spot.position.set(0,7,-2);spot.target.position.set(0,0,-7);scene.add(spot,spot.target);
 const neonP=new THREE.PointLight('#ff4f9a',8,14,2);neonP.position.set(-3,2.5,-9);const neonT=new THREE.PointLight('#1fc8b8',8,14,2);neonT.position.set(3,2.5,-9);scene.add(neonP,neonT);const front=new THREE.DirectionalLight('#ffe6f2',1.4);front.position.set(0,4,6);scene.add(front);
 // floor and back wall
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(40,40),new THREE.MeshPhysicalMaterial({color:'#2a1530',roughness:.35,clearcoat:.6}));floor.rotation.x=-Math.PI/2;floor.position.y=-.01;scene.add(floor);
 const wall=new THREE.Mesh(new THREE.PlaneGeometry(40,14),new THREE.MeshStandardMaterial({color:'#2b1430',roughness:.9}));wall.position.set(0,5,-13);scene.add(wall);
 // neon flamingo sign on the wall
 const neon=c=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(2.2)});const tube=(pts,c,r=.06)=>{const curve=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)));return new THREE.Mesh(new THREE.TubeGeometry(curve,60,r,8,false),neon(c))};
 const sign=new THREE.Group();sign.add(tube([[-.6,0,0],[-.3,.5,0],[.2,.6,0],[.5,.3,0],[.3,0,0],[-.2,-.1,0],[-.6,0,0]],'#ff4f9a'));sign.add(tube([[.4,.5,0],[.6,1.2,0],[.8,1.6,0],[1,1.5,0]],'#ff4f9a',.05));sign.add(tube([[0,-.1,0],[0,-.9,0]],'#ff4f9a',.04));sign.add(tube([[.1,-.1,0],[.25,-.9,0]],'#ff4f9a',.04));sign.position.set(-3.4,5.3,-12.9);scene.add(sign);
 // lane: glossy maple with brass rails, ramp at the end
 const maple=new THREE.MeshPhysicalMaterial({color:'#e9b26b',roughness:.22,clearcoat:1,clearcoatRoughness:.08});const brass=new THREE.MeshPhysicalMaterial({color:'#e0b040',metalness:1,roughness:.22});const dark=new THREE.MeshStandardMaterial({color:'#2b1a3d',roughness:.6});
 const LW=6.6,LL=8;const lane=new THREE.Mesh(new THREE.BoxGeometry(LW,.12,LL),maple);lane.position.set(0,.06,-LL/2);lane.receiveShadow=true;scene.add(lane);
 const stripe=new THREE.Mesh(new THREE.PlaneGeometry(.05,LL),new THREE.MeshBasicMaterial({color:'#c98a4a'}));stripe.rotation.x=-Math.PI/2;stripe.position.set(0,.125,-LL/2);scene.add(stripe);
 [-1,1].forEach(sd=>{const r=new THREE.Mesh(new THREE.BoxGeometry(.25,.5,LL+3.5),brass);r.position.set(sd*(LW/2+.12),.25,-LL/2-1.6);scene.add(r);const cab=new THREE.Mesh(new THREE.BoxGeometry(.6,1,LL+3.5),dark);cab.position.set(sd*(LW/2+.55),.5,-LL/2-1.6);scene.add(cab)});
 const ramp=new THREE.Mesh(new THREE.BoxGeometry(LW,.1,1.2),maple);ramp.position.set(0,.3,-LL-.5);ramp.rotation.x=.45;scene.add(ramp);
 // target board: a tilted deck with neon rings and pockets, matching the game's scoring map
 const T0=new THREE.Vector3(0,.7,-LL-1.1);const tilt=-.9;const board=new THREE.Group();board.position.copy(T0);board.rotation.x=tilt;scene.add(board);
 const deck=new THREE.Mesh(new THREE.BoxGeometry(7,4.65,.15),new THREE.MeshPhysicalMaterial({color:'#2b1a3d',roughness:.4,clearcoat:.6}));deck.position.set(0,2.325,-.08);board.add(deck);
  const s2b=(x,y)=>[(x-180)/40,(210-y)/40];// svg target coords to board-local (x right, y up the deck)
 const ringCol={50:'#ff4f9a',30:'#1fc8b8',20:'#ffc23c'};
 HOLES.slice().reverse().forEach(h=>{const [bx,by]=s2b(h.x,h.y);if(h.r>20){const r=new THREE.Mesh(new THREE.TorusGeometry(h.r/40,.07,10,64),new THREE.MeshPhysicalMaterial({color:ringCol[h.v],emissive:new THREE.Color(ringCol[h.v]),emissiveIntensity:.9,roughness:.3}));r.position.set(bx,by,.04);board.add(r)}
  else{const cup=new THREE.Mesh(new THREE.CylinderGeometry(h.r/40,h.r/40*.8,.5,28,1,true),new THREE.MeshStandardMaterial({color:'#050308',side:THREE.DoubleSide}));cup.rotation.x=Math.PI/2;cup.position.set(bx,by,-.2);board.add(cup);const hole=new THREE.Mesh(new THREE.CircleGeometry(h.r/40,28),new THREE.MeshBasicMaterial({color:'#000000'}));hole.position.set(bx,by,.005);board.add(hole);const rim=new THREE.Mesh(new THREE.TorusGeometry(h.r/40,.035,8,40),brass);rim.position.set(bx,by,.03);board.add(rim);
   if(h.n){const glow=new THREE.Mesh(new THREE.TorusGeometry(h.r/40+.08,.03,8,40),neon('#ffc23c'));glow.position.set(bx,by,.04);board.add(glow)}}});
 const bf=new THREE.Mesh(new THREE.BoxGeometry(7.3,.25,.35),brass);bf.position.set(0,4.7,0);board.add(bf);[-1,1].forEach(sd=>{const s=new THREE.Mesh(new THREE.BoxGeometry(.25,4.9,.35),brass);s.position.set(sd*3.6,2.35,0);board.add(s)});
 // aim arrow and power bar on the lane
 const arrowM=new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false});const aimLine=new THREE.Mesh(new THREE.PlaneGeometry(.06,1),arrowM);aimLine.rotation.x=-Math.PI/2;scene.add(aimLine);
 const head=new THREE.Mesh(new THREE.CircleGeometry(.22,3),arrowM);head.rotation.x=-Math.PI/2;head.rotation.z=Math.PI/2;scene.add(head);
 const powM=new THREE.MeshBasicMaterial({color:'#ffc23c',transparent:true,opacity:.6,blending:THREE.AdditiveBlending,depthWrite:false});const powBar=new THREE.Mesh(new THREE.PlaneGeometry(.35,1),powM);powBar.rotation.x=-Math.PI/2;scene.add(powBar);
 // the ball: pink resin with a flamingo swirl
 const ball=new THREE.Mesh(new THREE.SphereGeometry(.32,40,28),new THREE.MeshPhysicalMaterial({color:'#ff7cb6',roughness:.12,clearcoat:1,clearcoatRoughness:.05,sheen:.5,sheenColor:new THREE.Color('#ffffff')}));ball.castShadow=true;scene.add(ball);
 const shadow=new THREE.Mesh(new THREE.CircleGeometry(.34,24),new THREE.MeshBasicMaterial({color:'#000',transparent:true,opacity:.35,depthWrite:false}));shadow.rotation.x=-Math.PI/2;scene.add(shadow);
 const sparks=[];const sparkG=new THREE.SphereGeometry(.05,6,4);
 const laneX=x=>(x-180)/40;const boardPt=(x,y)=>{const [bx,by]=s2b(x,y);const v=new THREE.Vector3(bx,by,.33);return board.localToWorld(v)};
 let st={aim:180,phase:'aim',pow:0,ball:null},lastScoreAt=0,landed=null,raf=0,alive=true,key2='';
 function layout(){const W=STAGE.clientWidth||$('stageWrap').clientWidth||360,H=STAGE.clientHeight||$('stageWrap').clientHeight||520;const k=W+'x'+H;if(k===key2)return;key2=k;RLR.setPixelRatio(Math.min(2,window.devicePixelRatio||1));RLR.setSize(W,H,false);cam.aspect=W/H;cam.fov=W/H<.7?62:50;cam.updateProjectionMatrix()}
 function update(o){if(o.ball&&!st.ball){landed=null}if(!o.ball&&st.ball){const b=st.ball;const p=b.y<=210?boardPt(b.x,b.y):new THREE.Vector3(laneX(b.x),.4,-(440-b.y)/230*LL);for(let i=0;i<26;i++){const m=new THREE.Mesh(sparkG,neon(['#ffc23c','#ff4f9a','#1fc8b8'][i%3]));m.position.copy(p);scene.add(m);sparks.push({m,v:new THREE.Vector3((Math.random()-.5)*4,Math.random()*4+1,(Math.random()-.5)*4),t:0})}landed=p.clone()}st=o}
 function frame(now){if(!alive)return;raf=requestAnimationFrame(frame);if(mode!=='roll'){stop();return}layout();const tt=now/1000;
  const aimX=laneX(st.aim);const showAim=st.phase==='aim'||st.phase==='power';aimLine.visible=head.visible=showAim;powBar.visible=st.phase==='power';
  if(showAim){const len=st.phase==='aim'?5:Math.max(.2,st.pow*7);aimLine.scale.y=len;aimLine.position.set(aimX,.13,-1.5-len/2);head.position.set(aimX,.131,-1.5-len-.1);arrowM.opacity=st.phase==='aim'?.5+.3*Math.sin(tt*8):.9}
  if(st.phase==='power'){powBar.scale.y=Math.max(.05,st.pow*7);powBar.position.set(aimX,.128,-1.5-st.pow*3.5);powM.color.setHSL(.15-.15*st.pow,1,.55)}
  // ball: on the lane until the svg path crosses into the target area, then hops up the ramp onto the deck
  const b=st.ball;let p;if(b){if(b.y>210){p=new THREE.Vector3(laneX(b.x),.44,-(440-b.y)/230*LL);ball.rotation.x-=.25}else{const k=(210-b.y)/180;const q=boardPt(b.x,b.y);const lip=new THREE.Vector3(laneX(b.x),.44,-LL);p=lip.lerp(q,Math.min(1,k*1.4));p.y+=Math.sin(Math.min(1,k*1.4)*Math.PI)*1.1;ball.rotation.x-=.35}}
  else if(landed){p=landed}else{p=new THREE.Vector3(aimX,.44,-1.1)}
  ball.position.copy(p);shadow.visible=!b||b.y>210;shadow.position.set(p.x,.13,p.z);
  for(let i=sparks.length-1;i>=0;i--){const s=sparks[i];s.t+=.016;s.v.y-=9.8*.016;s.m.position.addScaledVector(s.v,.016);s.m.scale.setScalar(Math.max(.01,1-s.t));if(s.t>1){scene.remove(s.m);s.m.material.dispose();sparks.splice(i,1)}}
  neonP.intensity=7+Math.sin(tt*3)*1.5;neonT.intensity=7+Math.cos(tt*2.6)*1.5;
  RLR.render(scene,cam)}
 function stop(){alive=false;cancelAnimationFrame(raf);const c=$('rlg');if(c)c.style.display='none';scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material.dispose)o.material.dispose()})}
 raf=requestAnimationFrame(frame);return {update,stop,get alive(){return alive}}}
