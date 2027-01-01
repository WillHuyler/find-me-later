/* ================= LAST CALL 3D: real cocktail glasses sliding down a polished bar ================= */
let PRR=null;
async function pourG3Start(){if(S.m3gfx==='2d'||(TEST&&!window.FML_CCLIBS))return null;let THREE;try{[THREE]=await ccLibs()}catch(e){return null}
 let cv=$('prg');if(!cv){cv=document.createElement('canvas');cv.id='prg';cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:block';$('stageWrap').insertBefore(cv,STAGE)}cv.style.display='block';
 if(!PRR&&window.FML_CCRENDER)PRR=window.FML_CCRENDER(THREE);if(!PRR){try{PRR=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});PRR.toneMapping=THREE.ACESFilmicToneMapping;PRR.outputColorSpace=THREE.SRGBColorSpace}catch(e){cv.style.display='none';return null}}
 try{return pourG3Build(THREE)}catch(e){if(TEST)throw e;cv.style.display='none';return null}}
function pourG3Build(THREE){const scene=new THREE.Scene();scene.background=new THREE.Color('#0c2e34');const cam=new THREE.OrthographicCamera(0,360,0,-480,-2000,2000);cam.position.z=1000;
 try{const pm=new THREE.PMREMGenerator(PRR);const es=new THREE.Scene();es.background=new THREE.Color('#123a40');[['#ffe6c0',-4,6,6],['#ff7cb6',6,2,4],['#7fe8dc',0,-6,5]].forEach(([c,x,y,z])=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(5,4),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(3),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m)});scene.environment=pm.fromScene(es,.04).texture;pm.dispose()}catch(e){}
 scene.add(new THREE.HemisphereLight('#fff2e0','#0a2226',scene.environment?.5:1.2));const key=new THREE.DirectionalLight('#fff0dc',2.2);key.position.set(-200,250,600);scene.add(key);const pink=new THREE.PointLight('#ff7cb6',1.6,0,0);pink.position.set(340,-40,200);scene.add(pink);
 // back wall tiles, bar lanes of polished walnut with brass rails, and the counter where the next drink waits
 // a tiled lounge wall in two glazes, so it shimmers a little as the lights move
 const tileG=new THREE.BoxGeometry(34,34,6);const tileMs=['#11464e','#0f3f47','#14525a'].map(c=>new THREE.MeshPhysicalMaterial({color:c,roughness:.35,clearcoat:.6,clearcoatRoughness:.2}));const tiles=[];for(let y=0;y<16;y++)for(let x=0;x<12;x++)tiles.push([x,y]);
 tileMs.forEach((m,k)=>{const list=tiles.filter(([x,y])=>((x*7+y*13)%3)===k);const im=new THREE.InstancedMesh(tileG,m,list.length);const m4=new THREE.Matrix4();list.forEach(([x,y],i)=>{m4.makeTranslation(16+x*36,-(16+y*36),-80);im.setMatrixAt(i,m4)});scene.add(im)});
 // a pink neon sign across the top
 const neonT=(()=>{const c=document.createElement('canvas');c.width=512;c.height=64;const x=c.getContext('2d');if(x){x.font='700 40px Fredoka, sans-serif';x.textAlign='center';x.textBaseline='middle';x.shadowColor='#ff4fa0';x.shadowBlur=18;x.fillStyle='#ffd6ec';x.fillText('THE BLACK FLAMINGO',256,34);x.shadowBlur=6;x.fillText('THE BLACK FLAMINGO',256,34)}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t})();
 const neon=new THREE.Mesh(new THREE.PlaneGeometry(300,37.5),new THREE.MeshBasicMaterial({map:neonT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));neon.position.set(180,-20,-40);scene.add(neon);

 // walnut with a drawn grain and a darker centre runner, so each lane reads as a real bar top
 const grainT=(()=>{const c=document.createElement('canvas');c.width=128;c.height=512;const x=c.getContext('2d');if(x){x.fillStyle='#6b3a24';x.fillRect(0,0,128,512);for(let i=0;i<70;i++){const xx=Math.random()*128,w=.6+Math.random()*2.2;x.strokeStyle=`rgba(${40+Math.random()*30|0},${18+Math.random()*12|0},8,${.18+Math.random()*.3})`;x.lineWidth=w;x.beginPath();x.moveTo(xx,0);for(let y=0;y<=512;y+=16)x.lineTo(xx+Math.sin(y*.02+i)*3+Math.sin(y*.005+i*2)*6,y);x.stroke()}const g=x.createLinearGradient(0,0,128,0);g.addColorStop(0,'rgba(0,0,0,.35)');g.addColorStop(.12,'rgba(0,0,0,0)');g.addColorStop(.38,'rgba(0,0,0,0)');g.addColorStop(.42,'rgba(20,8,4,.35)');g.addColorStop(.58,'rgba(20,8,4,.35)');g.addColorStop(.62,'rgba(0,0,0,0)');g.addColorStop(.88,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.35)');x.fillStyle=g;x.fillRect(0,0,128,512)}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapT=THREE.RepeatWrapping;return t})();
 const walnut=new THREE.MeshPhysicalMaterial({color:'#ffffff',map:grainT,roughness:.28,clearcoat:1,clearcoatRoughness:.06});const brass=new THREE.MeshPhysicalMaterial({color:'#e0b040',metalness:1,roughness:.22});
 const LX=i=>52+i*64;const lanes=[];let cap=6,laneH=0;
 // bottles on the counter: a little back bar of its own
 const bottleM=['#2f7f4f','#7a2a3a','#c08a2a','#3a4f8f'].map(c=>new THREE.MeshPhysicalMaterial({color:c,roughness:.08,clearcoat:1,transmission:0,transparent:true,opacity:.9}));const bottleG=new THREE.LatheGeometry([[0,0],[9,0],[9,26],[4,34],[3.5,46],[4.2,46]].map(([x,y])=>new THREE.Vector2(x,y)),20);
 [[112,0],[128,1],[240,2],[254,3]].forEach(([x,k])=>{const b=new THREE.Mesh(bottleG,bottleM[k]);b.position.set(x,-410,-4);b.scale.setScalar(.8);b.rotation.x=.25;scene.add(b)});
 const counter=new THREE.Mesh(new THREE.BoxGeometry(380,96,30),new THREE.MeshPhysicalMaterial({color:'#3a2650',roughness:.35,clearcoat:.8}));counter.position.set(180,-432,-20);scene.add(counter);const lip=new THREE.Mesh(new THREE.BoxGeometry(380,8,34),brass);lip.position.set(180,-384,-18);scene.add(lip);
 // glasses: tumbler, martini and highball, each with its drink inside
 const glassM=new THREE.MeshPhysicalMaterial({color:'#ffffff',roughness:.05,metalness:0,transparent:true,opacity:.28,clearcoat:1,side:THREE.DoubleSide,depthWrite:false});
 const shape=k=>{const pts=k===1?[[0,-14],[10,-14],[12,8],[14,8]]:k===2?[[0,-14],[1.5,-14],[1.5,-1],[16,12],[17,12]]:[[0,-16],[11,-16],[11,14],[12,14]];return pts.map(([x,y])=>new THREE.Vector2(x,y))};
 const GL={1:new THREE.LatheGeometry(shape(1),28),2:new THREE.LatheGeometry(shape(2),28),0:new THREE.LatheGeometry(shape(0),28)};
 const liq=k=>k===1?new THREE.CylinderGeometry(10.4,9,15,24):k===2?new THREE.ConeGeometry(14,11,24,1,false):new THREE.CylinderGeometry(10,10,22,24);
 const LQ={1:liq(1),2:(()=>{const g=liq(2);g.rotateX(Math.PI);g.translate(0,5.5,0);return g})(),0:liq(0)};LQ[1].translate(0,-5,0);LQ[0].translate(0,-4,0);
 const stemG=new THREE.CylinderGeometry(9,9,1.5,24);const cherryG=new THREE.SphereGeometry(3.6,14,10);
 const liqM={};const lm=t=>{if(!liqM[t]){const d=DRINKS[t];liqM[t]=new THREE.MeshPhysicalMaterial({color:d.c,roughness:.1,clearcoat:1,emissive:new THREE.Color(d.c).multiplyScalar(t===6?.05:.25),transparent:true,opacity:.92})}return liqM[t]};
 function makeGlass(t){const k=t%3,g=new THREE.Group();const gl=new THREE.Mesh(GL[k],glassM);g.add(gl);const l=new THREE.Mesh(LQ[k],lm(t));g.add(l);if(k===2){const base=new THREE.Mesh(stemG,glassM);base.position.y=-14;g.add(base)}
  if(t>=5){const c=new THREE.Mesh(cherryG,new THREE.MeshPhysicalMaterial({color:t===6?'#ff4f9a':'#e0335c',roughness:.15,clearcoat:1}));c.position.set(8,k===2?13:k===1?9:15,0);g.add(c)}
  if(t===8){const sp=new THREE.PointLight('#ffc23c',1.2,80,2);g.add(sp)}g.rotation.x=.45;g.scale.setScalar(1.45);g.userData.t=t;return g}
 let state=null,laneMeshes=[],curM=null,nxtM=null,anims=[],key2='',raf=0,alive=true;
 function buildLanes(c){lanes.forEach(o=>scene.remove(o));lanes.length=0;cap=c;laneH=c*52+20;for(let i=0;i<5;i++){const g=new THREE.Group();const top=new THREE.Mesh(new THREE.BoxGeometry(56,laneH,14),walnut);top.material.map.repeat.set(1,laneH/300);top.position.set(LX(i),-(40+laneH/2),-30);g.add(top);[-1,1].forEach(sd=>{const r=new THREE.Mesh(new THREE.CylinderGeometry(2.4,2.4,laneH,10),brass);r.position.set(LX(i)+sd*28,-(40+laneH/2),-20);g.add(r)});scene.add(g);lanes.push(g)}}
 const slot=(i,j)=>new THREE.Vector3(LX(i),-(76+j*52),10);
 function update(s,c){if(c!==cap||!lanes.length)buildLanes(c);const prev=state;state={lanes:s.lanes.map(l=>l.slice()),cur:s.cur,nxt:s.nxt};
  // rebuild lane glasses; animate the lane that just changed
  laneMeshes.forEach(row=>row.forEach(m=>scene.remove(m)));laneMeshes=state.lanes.map((ln,i)=>ln.map((t,j)=>{const m=makeGlass(t);m.position.copy(slot(i,j));scene.add(m);return m}));
  if(prev){state.lanes.forEach((ln,i)=>{const pl=prev.lanes[i];if(ln.length!==pl.length||ln.some((t,j)=>t!==pl[j])){const m=laneMeshes[i][ln.length-1];if(m){const to=m.position.clone();const merged=ln.length<=pl.length;anims.push({m,from:new THREE.Vector3(180,-432,10),to,t:0,merged})}}})}
  if(curM)scene.remove(curM);curM=makeGlass(state.cur);curM.position.set(180,-426,20);curM.scale.setScalar(1.8);scene.add(curM);
  if(nxtM)scene.remove(nxtM);nxtM=makeGlass(state.nxt);nxtM.position.set(300,-436,20);nxtM.scale.setScalar(1.1);scene.add(nxtM)}
 let pinch=null;try{pinch=kitChar(THREE,'crab');pinch.scale.setScalar(66);pinch.position.set(54,-450,40);pinch.rotation.x=.35;scene.add(pinch)}catch(e){pinch=null}
 const hiM=new THREE.MeshBasicMaterial({color:'#ffc23c',transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});const hiMesh=new THREE.Mesh(new THREE.PlaneGeometry(64,10),hiM);hiMesh.visible=false;scene.add(hiMesh);let hiLane=-1;
 function hint(i){hiLane=i==null?-1:i;hiMesh.visible=hiLane>=0;if(hiLane>=0){hiMesh.geometry.dispose();hiMesh.geometry=new THREE.PlaneGeometry(60,laneH);hiMesh.position.set(LX(hiLane),-(40+laneH/2),-8)}}
 function react(kind){if(!pinch)return;pinch.userData.k.state=kind;pinch.userData.until=performance.now()+1400}
 const ringG=new THREE.RingGeometry(16,22,36);const rings=[];
 function layout(){const W=STAGE.clientWidth||$('stageWrap').clientWidth||360,H=STAGE.clientHeight||$('stageWrap').clientHeight||520;const k=W+'x'+H;if(k===key2)return;key2=k;PRR.setPixelRatio(Math.min(2,window.devicePixelRatio||1));PRR.setSize(W,H,false);const sc=Math.min(W/360,H/480),ox=(W-360*sc)/2,oy=(H-480*sc)/2;cam.left=-ox/sc;cam.right=(W-ox)/sc;cam.top=oy/sc;cam.bottom=-(H-oy)/sc;cam.updateProjectionMatrix()}
 let last=performance.now();
 function frame(now){if(!alive)return;raf=requestAnimationFrame(frame);if(mode!=='pour'){stop();return}layout();const dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now;const tt=now/1000;
  for(let i=anims.length-1;i>=0;i--){const a=anims[i];a.t+=dt;const k=Math.min(1,a.t/.32);const e=1-Math.pow(1-k,3);a.m.position.lerpVectors(a.from,a.to,e);a.m.rotation.z=Math.sin(k*Math.PI)*.15;if(k>=1){a.m.rotation.z=0;if(a.merged){const r=new THREE.Mesh(ringG,new THREE.MeshBasicMaterial({color:'#ffc23c',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));r.position.copy(a.to);r.position.z=40;scene.add(r);rings.push({r,t:0})}anims.splice(i,1)}}
  for(let i=rings.length-1;i>=0;i--){const r=rings[i];r.t+=dt;r.r.scale.setScalar(1+r.t*4);r.r.material.opacity=Math.max(0,1-r.t*2.5);if(r.t>.4){scene.remove(r.r);r.r.material.dispose();rings.splice(i,1)}}
  if(curM)curM.rotation.y=Math.sin(tt*1.5)*.3;pink.intensity=1.4+Math.sin(tt*2)*.35;
  if(pinch){if(pinch.userData.until&&now>pinch.userData.until){pinch.userData.k.state='idle';pinch.userData.until=0}kitAnim(pinch,dt)}if(hiMesh.visible)hiM.opacity=.07+.06*Math.sin(tt*5);neon.material.opacity=.92+.08*Math.sin(tt*7)*Math.sin(tt*2.3);
  PRR.render(scene,cam)}
 function stop(){alive=false;cancelAnimationFrame(raf);const c=$('prg');if(c)c.style.display='none';scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material.dispose)o.material.dispose()})}
 raf=requestAnimationFrame(frame);return {update,stop,hint,react,get alive(){return alive}}}
function pourG3Svg(lanes,cur,nxt){const LX=i=>52+i*64;let g='';for(let i=0;i<5;i++){g+=`<g data-hot="l${i}"><rect x="${LX(i)-28}" y="40" width="56" height="${CAP*52+20}" fill="#000" fill-opacity="0.001"/>${lanes[i].map((t,j)=>`<text x="${LX(i)}" y="${76+j*52+28}" text-anchor="middle" font-size="11" fill="#fff" font-weight="700" style="paint-order:stroke;stroke:#2b1a3d;stroke-width:3px">${t}</text>`).join('')}</g>`}
 g+=`<text x="180" y="474" text-anchor="middle" font-size="12" fill="#fff" style="paint-order:stroke;stroke:#2b1a3d;stroke-width:3px">${esc(DRINKS[cur].n)}</text><text x="300" y="404" text-anchor="middle" font-size="11" fill="#e7d8ff">next</text>`;STAGE.innerHTML=g;point(null)}
