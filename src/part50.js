/* ================= LAST CALL 3D: real cocktail glasses sliding down a polished bar ================= */
let PRR=null;
async function pourG3Start(){if(S.m3gfx==='2d'||(TEST&&!window.FML_CCLIBS))return null;let THREE;try{[THREE]=await ccLibs()}catch(e){return null}
 let cv=$('prg');if(!cv){cv=document.createElement('canvas');cv.id='prg';cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:block';$('stageWrap').insertBefore(cv,STAGE)}cv.style.display='block';
 if(!PRR&&window.FML_CCRENDER)PRR=window.FML_CCRENDER(THREE);if(!PRR){try{PRR=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});PRR.toneMapping=THREE.ACESFilmicToneMapping;PRR.outputColorSpace=THREE.SRGBColorSpace}catch(e){cv.style.display='none';return null}}
 try{return pourG3Build(THREE)}catch(e){if(TEST)throw e;cv.style.display='none';return null}}
function pourG3Build(THREE){const scene=new THREE.Scene();scene.background=new THREE.Color('#0c2e34');const cam=new THREE.OrthographicCamera(0,360,0,-480,-2000,2000);cam.position.z=1000;
 try{const pm=new THREE.PMREMGenerator(PRR);const es=new THREE.Scene();es.background=new THREE.Color('#123a40');[['#ffe6c0',-4,6,6],['#ff7cb6',6,2,4],['#7fe8dc',0,-6,5]].forEach(([c,x,y,z])=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(5,4),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(3),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m)});scene.environment=pm.fromScene(es,.04).texture;pm.dispose()}catch(e){}
 scene.add(new THREE.HemisphereLight('#fff2e0','#0a2226',scene.environment?.5:1.2));const key=new THREE.DirectionalLight('#fff0dc',2.2);key.position.set(-200,250,600);scene.add(key);const pink=new THREE.PointLight('#ff7cb6',2.5,0,0);pink.position.set(340,-40,200);scene.add(pink);
 // back wall tiles, bar lanes of polished walnut with brass rails, and the counter where the next drink waits
 const tileM=new THREE.MeshStandardMaterial({color:'#11464e',roughness:.55});const tileG=new THREE.BoxGeometry(34,34,6);for(let y=0;y<16;y++)for(let x=0;x<12;x++){const t=new THREE.Mesh(tileG,tileM);t.position.set(16+x*36,-(16+y*36),-80);scene.add(t)}
 const walnut=new THREE.MeshPhysicalMaterial({color:'#5a3020',roughness:.25,clearcoat:1,clearcoatRoughness:.08});const brass=new THREE.MeshPhysicalMaterial({color:'#e0b040',metalness:1,roughness:.22});
 const LX=i=>52+i*64;const lanes=[];let cap=6,laneH=0;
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
 function buildLanes(c){lanes.forEach(o=>scene.remove(o));lanes.length=0;cap=c;laneH=c*52+20;for(let i=0;i<5;i++){const g=new THREE.Group();const top=new THREE.Mesh(new THREE.BoxGeometry(56,laneH,14),walnut);top.position.set(LX(i),-(40+laneH/2),-30);g.add(top);[-1,1].forEach(sd=>{const r=new THREE.Mesh(new THREE.CylinderGeometry(2.4,2.4,laneH,10),brass);r.position.set(LX(i)+sd*28,-(40+laneH/2),-20);g.add(r)});scene.add(g);lanes.push(g)}}
 const slot=(i,j)=>new THREE.Vector3(LX(i),-(76+j*52),10);
 function update(s,c){if(c!==cap||!lanes.length)buildLanes(c);const prev=state;state={lanes:s.lanes.map(l=>l.slice()),cur:s.cur,nxt:s.nxt};
  // rebuild lane glasses; animate the lane that just changed
  laneMeshes.forEach(row=>row.forEach(m=>scene.remove(m)));laneMeshes=state.lanes.map((ln,i)=>ln.map((t,j)=>{const m=makeGlass(t);m.position.copy(slot(i,j));scene.add(m);return m}));
  if(prev){state.lanes.forEach((ln,i)=>{const pl=prev.lanes[i];if(ln.length!==pl.length||ln.some((t,j)=>t!==pl[j])){const m=laneMeshes[i][ln.length-1];if(m){const to=m.position.clone();const merged=ln.length<=pl.length;anims.push({m,from:new THREE.Vector3(180,-432,10),to,t:0,merged})}}})}
  if(curM)scene.remove(curM);curM=makeGlass(state.cur);curM.position.set(180,-426,20);curM.scale.setScalar(1.8);scene.add(curM);
  if(nxtM)scene.remove(nxtM);nxtM=makeGlass(state.nxt);nxtM.position.set(300,-436,20);nxtM.scale.setScalar(1.1);scene.add(nxtM)}
 const ringG=new THREE.RingGeometry(16,22,36);const rings=[];
 function layout(){const W=STAGE.clientWidth||$('stageWrap').clientWidth||360,H=STAGE.clientHeight||$('stageWrap').clientHeight||520;const k=W+'x'+H;if(k===key2)return;key2=k;PRR.setPixelRatio(Math.min(2,window.devicePixelRatio||1));PRR.setSize(W,H,false);const sc=Math.min(W/360,H/480),ox=(W-360*sc)/2,oy=(H-480*sc)/2;cam.left=-ox/sc;cam.right=(W-ox)/sc;cam.top=oy/sc;cam.bottom=-(H-oy)/sc;cam.updateProjectionMatrix()}
 let last=performance.now();
 function frame(now){if(!alive)return;raf=requestAnimationFrame(frame);if(mode!=='pour'){stop();return}layout();const dt=Math.min(.05,(now-last)/1000);last=now;const tt=now/1000;
  for(let i=anims.length-1;i>=0;i--){const a=anims[i];a.t+=dt;const k=Math.min(1,a.t/.32);const e=1-Math.pow(1-k,3);a.m.position.lerpVectors(a.from,a.to,e);a.m.rotation.z=Math.sin(k*Math.PI)*.15;if(k>=1){a.m.rotation.z=0;if(a.merged){const r=new THREE.Mesh(ringG,new THREE.MeshBasicMaterial({color:'#ffc23c',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));r.position.copy(a.to);r.position.z=40;scene.add(r);rings.push({r,t:0})}anims.splice(i,1)}}
  for(let i=rings.length-1;i>=0;i--){const r=rings[i];r.t+=dt;r.r.scale.setScalar(1+r.t*4);r.r.material.opacity=Math.max(0,1-r.t*2.5);if(r.t>.4){scene.remove(r.r);r.r.material.dispose();rings.splice(i,1)}}
  if(curM)curM.rotation.y=Math.sin(tt*1.5)*.3;pink.intensity=2.2+Math.sin(tt*2)*.5;
  PRR.render(scene,cam)}
 function stop(){alive=false;cancelAnimationFrame(raf);const c=$('prg');if(c)c.style.display='none';scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material.dispose)o.material.dispose()})}
 raf=requestAnimationFrame(frame);return {update,stop,get alive(){return alive}}}
function pourG3Svg(lanes,cur,nxt){const LX=i=>52+i*64;let g='';for(let i=0;i<5;i++){g+=`<g data-hot="l${i}"><rect x="${LX(i)-28}" y="40" width="56" height="${CAP*52+20}" fill="#000" fill-opacity="0.001"/>${lanes[i].map((t,j)=>`<text x="${LX(i)}" y="${76+j*52+28}" text-anchor="middle" font-size="11" fill="#fff" font-weight="700" style="paint-order:stroke;stroke:#2b1a3d;stroke-width:3px">${t}</text>`).join('')}</g>`}
 g+=`<text x="180" y="474" text-anchor="middle" font-size="12" fill="#fff" style="paint-order:stroke;stroke:#2b1a3d;stroke-width:3px">${esc(DRINKS[cur].n)}</text><text x="300" y="404" text-anchor="middle" font-size="11" fill="#e7d8ff">next</text>`;STAGE.innerHTML=g;point(null)}
