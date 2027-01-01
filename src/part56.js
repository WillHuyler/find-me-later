/* ================= ICE CREAM 3D: a parlour counter, a chrome soft-serve machine and a glass sundae cup ================= */
async function icG3Start(){if(S.m3gfx==='2d')return;if(TEST&&!window.FML_CCLIBS)return;const tok=sceneToken;let THREE;try{[THREE]=await ccLibs()}catch(e){return}if(tok!==sceneToken||mode!=='icecream'||!IC)return;try{IC.g3=icG3Build(THREE)}catch(e){if(TEST)throw e;IC.g3=null}}
function icG3Build(THREE){const wrap=$('stageWrap');let cv=$('icg3');if(!cv){cv=document.createElement('canvas');cv.id='icg3';wrap.insertBefore(cv,$('icc'))}cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none;display:block';
 const R=window.FML_CCRENDER?window.FML_CCRENDER(THREE):new THREE.WebGLRenderer({canvas:cv,antialias:true});if(!window.FML_CCRENDER){R.toneMapping=THREE.ACESFilmicToneMapping;R.outputColorSpace=THREE.SRGBColorSpace}R.setPixelRatio(Math.min(2,window.devicePixelRatio||1));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;
 const scene=new THREE.Scene();scene.background=new THREE.Color('#f4b8d0');const cam=new THREE.PerspectiveCamera(40,1,.1,100);
 try{const pm=new THREE.PMREMGenerator(R);const es=new THREE.Scene();es.background=new THREE.Color('#ffd6e8');const k=new THREE.Mesh(new THREE.PlaneGeometry(20,6),new THREE.MeshBasicMaterial({color:new THREE.Color(5,5,5),side:THREE.DoubleSide}));k.position.set(0,10,6);k.lookAt(0,0,0);es.add(k);const k2=new THREE.Mesh(new THREE.PlaneGeometry(10,6),new THREE.MeshBasicMaterial({color:new THREE.Color(2.5,3,4),side:THREE.DoubleSide}));k2.position.set(-8,3,2);k2.lookAt(0,0,0);es.add(k2);scene.environment=pm.fromScene(es,.03).texture;pm.dispose()}catch(e){}
 scene.environmentIntensity=.5;scene.add(new THREE.HemisphereLight('#fff4f8','#c06a90',.45));const key=new THREE.DirectionalLight('#fff1e0',1.8);key.position.set(-3,6,5);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-5,right:5,top:6,bottom:-3,near:1,far:20});key.shadow.bias=-.0006;scene.add(key);
 const tex=(w,h,d)=>{const c=document.createElement('canvas');c.width=w;c.height=h;d(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};
 // parlour wall with candy stripes and a tiled counter
 const wallT=tex(256,256,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=i%2?'#fde3ee':'#ff8fbd';x.fillRect(i*32,0,32,h)}x.fillStyle='rgba(255,255,255,.35)';for(let k=0;k<30;k++){x.beginPath();x.arc(Math.random()*w,Math.random()*h,2+Math.random()*3,0,7);x.fill()}});wallT.wrapS=wallT.wrapT=THREE.RepeatWrapping;wallT.repeat.set(5,2);
 const wall=new THREE.Mesh(new THREE.PlaneGeometry(14,9),new THREE.MeshStandardMaterial({map:wallT,roughness:.8}));wall.position.set(0,3.5,-2.2);wall.receiveShadow=true;scene.add(wall);
 const awnT=tex(256,64,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=i%2?'#ffffff':'#ff7cb6';x.fillRect(i*32,0,32,h)}x.fillStyle='rgba(0,0,0,.08)';x.fillRect(0,h-6,w,6)});awnT.wrapS=THREE.RepeatWrapping;awnT.repeat.set(4,1);
 const awn=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,14,24,1,true,0,Math.PI),new THREE.MeshStandardMaterial({map:awnT,roughness:.7,side:THREE.DoubleSide}));awn.rotation.z=Math.PI/2;awn.position.set(0,6.4,-1.7);scene.add(awn);
 const tileT=tex(256,256,(x,w,h)=>{x.fillStyle='#f7f3ff';x.fillRect(0,0,w,h);x.fillStyle='#b9a7e8';for(let i=0;i<8;i++)for(let j=0;j<8;j++)if((i+j)%2)x.fillRect(i*32,j*32,32,32)});tileT.wrapS=tileT.wrapT=THREE.RepeatWrapping;tileT.repeat.set(8,3);
 const counter=new THREE.Mesh(new THREE.BoxGeometry(14,.25,4),new THREE.MeshPhysicalMaterial({color:'#e889b0',roughness:.45,clearcoat:.4,clearcoatRoughness:.3}));counter.position.set(0,-.12,0);counter.receiveShadow=true;scene.add(counter);
 const front=new THREE.Mesh(new THREE.PlaneGeometry(14,3),new THREE.MeshStandardMaterial({map:tileT,roughness:.5}));front.position.set(0,-1.75,2);scene.add(front);
 // a walnut wainscot, two shelves of topping jars and stacked cones, and a chalkboard of flavours
 const wood=new THREE.MeshStandardMaterial({color:'#7a4a2e',roughness:.6});const wain=new THREE.Mesh(new THREE.PlaneGeometry(14,1.6),wood);wain.position.set(0,.8,-2.18);scene.add(wain);const capR=new THREE.Mesh(new THREE.BoxGeometry(14,.12,.12),wood);capR.position.set(0,1.62,-2.12);scene.add(capR);
 const jarCols=['#ff5f8a','#7fd0ff','#ffd35a','#9ad07a','#b48cff','#ff9a4a'];const jarG=new THREE.CylinderGeometry(.22,.22,.5,20);const lidG=new THREE.CylinderGeometry(.24,.24,.08,20);const jarGlass=new THREE.MeshPhysicalMaterial({color:'#ffffff',roughness:.05,transparent:true,opacity:.35,clearcoat:1});const lidM=new THREE.MeshStandardMaterial({color:'#e8c45a',metalness:.6,roughness:.3});
 [-2.35,2.35].forEach((sx,si)=>{const sh=new THREE.Mesh(new THREE.BoxGeometry(1.9,.1,.5),wood);sh.position.set(sx,2.55,-1.95);sh.castShadow=true;scene.add(sh);
  for(let k=0;k<3;k++){const x=sx-.6+k*.6;const fill=new THREE.Mesh(new THREE.CylinderGeometry(.19,.19,.36,16),new THREE.MeshStandardMaterial({color:jarCols[(si*3+k)%6],roughness:.8}));fill.position.set(x,2.8,-1.95);scene.add(fill);const j=new THREE.Mesh(jarG,jarGlass);j.position.set(x,2.85,-1.95);scene.add(j);const l=new THREE.Mesh(lidG,lidM);l.position.set(x,3.13,-1.95);scene.add(l)}});
 const coneM=new THREE.MeshStandardMaterial({color:'#d9a05a',roughness:.85});for(let k=0;k<4;k++){const c=new THREE.Mesh(new THREE.ConeGeometry(.2,.6,14,1,true),coneM);c.rotation.x=Math.PI;c.position.set(-3.1,.45+k*.09,-.9);scene.add(c)}
 // a regular at the counter, who reacts when the order is served
 let fan=null;try{fan=kitChar(THREE,'will');fan.scale.setScalar(1.3);fan.position.set(-2.05,-.55,-1.45);fan.rotation.y=.4;scene.add(fan)}catch(e){fan=null}
 // the chrome soft-serve machine
 const chrome=new THREE.MeshPhysicalMaterial({color:'#eef1f6',metalness:.7,roughness:.22,clearcoat:1});const M=new THREE.Group();
 const body=new THREE.Mesh(new THREE.BoxGeometry(2.4,1.4,1.4),chrome);body.position.set(0,4.9,-.6);body.castShadow=true;M.add(body);
 const capL=new THREE.Mesh(new THREE.CylinderGeometry(.7,.7,2.4,32),chrome);capL.rotation.z=Math.PI/2;capL.position.set(0,5.6,-.6);M.add(capL);
 const panelT=tex(512,160,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#ff8cc4');g.addColorStop(1,'#e0559c');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='#fff';x.font='700 56px Fredoka, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('SOFT SERVE 3000',w/2,h/2)});
 const oldT=tex(512,160,(x,w,h)=>{x.fillStyle='#7c818c';x.fillRect(0,0,w,h);x.fillStyle='#f4efe6';x.font='700 58px Georgia, serif';x.textAlign='center';x.textBaseline='middle';x.fillText('OLD RELIABLE',w/2,h/2)});
 const panel=new THREE.Mesh(new THREE.PlaneGeometry(2.1,.66),new THREE.MeshStandardMaterial({map:IC.sand?oldT:panelT,roughness:.35,emissive:'#ffffff',emissiveIntensity:.08,emissiveMap:IC.sand?oldT:panelT}));panel.position.set(0,4.85,.11);M.add(panel);
 const neck=new THREE.Mesh(new THREE.CylinderGeometry(.22,.3,.6,24),chrome);neck.position.set(0,3.95,0);M.add(neck);
 const nozzle=new THREE.Mesh(new THREE.ConeGeometry(.2,.4,10),chrome);nozzle.rotation.x=Math.PI;nozzle.position.set(0,3.5,0);M.add(nozzle);
 const lever=new THREE.Mesh(new THREE.BoxGeometry(.12,.7,.12),new THREE.MeshPhysicalMaterial({color:'#ff4f9a',roughness:.3,clearcoat:1}));lever.position.set(.55,4.1,.15);lever.geometry.translate(0,-.35,0);lever.position.y=4.45;M.add(lever);
 const leverKnob=new THREE.Mesh(new THREE.SphereGeometry(.14,16,12),lever.material);leverKnob.position.set(0,-.72,0);lever.add(leverKnob);
 [-.9,.9].forEach(x=>{const leg=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,.6,16),chrome);leg.position.set(x,4.05,-.9);M.add(leg)});
 if(IC.sand){chrome.color.set('#a9adb5');chrome.roughness=.45}
 scene.add(M);
 // glass sundae cup on a little foot
 const glass=new THREE.MeshPhysicalMaterial({color:'#dff2ff',roughness:.05,metalness:0,transparent:true,opacity:.16,clearcoat:1,depthWrite:false,side:THREE.DoubleSide});
 const CUPH=2.6,CUPB=.55,cupR=.88;const cup=new THREE.Mesh(new THREE.CylinderGeometry(cupR+.08,cupR-.04,CUPH,48,1,true),glass);cup.position.set(0,CUPB+CUPH/2,0);cup.renderOrder=3;scene.add(cup);
 const rim=new THREE.Mesh(new THREE.TorusGeometry(cupR+.08,.035,10,64),new THREE.MeshPhysicalMaterial({color:'#ffffff',roughness:.05,transparent:true,opacity:.6}));rim.rotation.x=Math.PI/2;rim.position.y=CUPB+CUPH;scene.add(rim);
 const foot=new THREE.Mesh(new THREE.CylinderGeometry(.6,.75,.12,40),new THREE.MeshPhysicalMaterial({color:'#ffffff',roughness:.05,transparent:true,opacity:.5,clearcoat:1}));foot.position.y=.06;foot.castShadow=true;scene.add(foot);
 const stem=new THREE.Mesh(new THREE.CylinderGeometry(.16,.22,.42,24),foot.material);stem.position.y=.33;scene.add(stem);
 const base=new THREE.Mesh(new THREE.CylinderGeometry(cupR-.04,cupR-.04,.04,48),foot.material);base.position.y=CUPB;scene.add(base);
 // the ice cream itself: one glossy cylinder per layer, a swirl on top
 const creamM=f=>new THREE.MeshPhysicalMaterial({color:FLAV[f].c,roughness:.42,clearcoat:.6,clearcoatRoughness:.4,sheen:.5});const mats={};Object.keys(FLAV).forEach(f=>mats[f]=creamM(f));
 const layerG=new THREE.CylinderGeometry(cupR-.06,cupR-.1,1,40);const layers=[];
 const swirlG=(()=>{const g=new THREE.Group();for(let i=0;i<4;i++){const t=new THREE.Mesh(new THREE.TorusGeometry(.62-i*.15,.17-i*.02,14,40),mats.vanilla);t.rotation.x=Math.PI/2;t.position.y=.1+i*.2;t.castShadow=true;g.add(t)}const tip=new THREE.Mesh(new THREE.ConeGeometry(.16,.32,16),mats.vanilla);tip.position.y=.95;g.add(tip);return g})();scene.add(swirlG);swirlG.visible=false;
 const stream=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,1,16),mats.cherry);scene.add(stream);stream.visible=false;
 // target bands for the order
 const bands=[];(IC.order||[]).reduce((acc,o)=>{const top=acc+o.amt;const b=new THREE.Mesh(new THREE.TorusGeometry(cupR+.14,.025,8,64),new THREE.MeshBasicMaterial({color:o.f==='vanilla'?'#c9a46a':FLAV[o.f].c}));b.rotation.x=Math.PI/2;b.position.y=CUPB+top/100*CUPH;scene.add(b);bands.push(b);return top},0);
 // drips and sputter puffs
 const dripG=new THREE.SphereGeometry(.08,10,8);const drips=[];const puffs=[];const puffM=new THREE.MeshStandardMaterial({color:'#ffffff',transparent:true,opacity:.7,roughness:1});const puffG=new THREE.SphereGeometry(.22,12,10);
 let W=0,H=0;const layout=()=>{const r=wrap.getBoundingClientRect();const nW=Math.max(50,r.width),nH=Math.max(50,r.height);if(nW===W&&nH===H)return;W=nW;H=nH;R.setSize(W,H,false);cam.aspect=W/H;cam.fov=H/W>1.5?52:40;cam.updateProjectionMatrix()};
 let lastDrip=0;
 const api={render:now=>{layout();const t=now/1000;const dtk=Math.min(.05,(now-(api._last||now))/1000);api._last=now;if(fan){if(fan.userData.until&&now>fan.userData.until){fan.userData.k.state='idle';fan.userData.until=0}kitAnim(fan,dtk)}
   // layers
   let h=0;IC.layers.forEach((l,i)=>{let m=layers[i];if(!m){m=new THREE.Mesh(layerG,mats[l.f]);m.castShadow=true;m.receiveShadow=true;scene.add(m);layers[i]=m}m.material=mats[l.f];const hh=Math.max(.001,l.amt/100*CUPH);m.scale.y=hh;m.position.y=CUPB+h+hh/2;m.visible=true;h+=hh});for(let i=IC.layers.length;i<layers.length;i++)layers[i].visible=false;
   const top=IC.layers[IC.layers.length-1];swirlG.visible=!!top&&h>.12;if(top){swirlG.position.y=CUPB+h-.05;swirlG.children.forEach(c=>c.material=mats[top.f]);swirlG.rotation.y=t*.4}
   const pouring=IC.pour&&!(IC.sput>.5)&&!IC.done;stream.visible=pouring;if(pouring){stream.material=mats[IC.cur];const y0=3.35,y1=CUPB+h+(swirlG.visible?.8:0);stream.scale.y=Math.max(.05,y0-y1);stream.position.y=(y0+y1)/2;stream.scale.x=stream.scale.z=.9+Math.sin(t*30)*.1}
   lever.rotation.x=pouring?-.5:0;
   // machine shakes and puffs when it sputters
   if(IC.sput>0){M.position.x=Math.sin(t*60)*.03;if(Math.random()<.2){const p=new THREE.Mesh(puffG,puffM);p.position.set((Math.random()-.5)*1.6,5.8,-.4);p.userData.t=0;scene.add(p);puffs.push(p)}}else M.position.x=0;
   for(let i=puffs.length-1;i>=0;i--){const p=puffs[i];p.userData.t+=.016;p.position.y+=.02;p.scale.setScalar(1+p.userData.t*2);if(p.userData.t>1){scene.remove(p);puffs.splice(i,1)}}
   // drips from an overheated pour
   while(lastDrip<IC.drip.length){const d=IC.drip[lastDrip];const s=new THREE.Mesh(dripG,mats[d.f]);s.position.set((d.x-.5)*cupR*1.8,CUPB+CUPH,cupR*.95);s.userData.v=0;scene.add(s);drips.push(s);lastDrip++}if(lastDrip>IC.drip.length)lastDrip=IC.drip.length;
   for(let i=drips.length-1;i>=0;i--){const s=drips[i];s.userData.v+=.004;s.position.y-=s.userData.v;if(s.position.y<.05){s.scale.set(1.6,.3,1.6);s.position.y=.02;if((s.userData.k=(s.userData.k||0)+1)>60){scene.remove(s);drips.splice(i,1)}}}
   bands.forEach((b,i)=>{b.material.opacity=1});
   cam.position.set(Math.sin(t*.2)*.15,3.3,8.6);cam.lookAt(0,2.4,0);R.render(scene,cam)},
  react:(kind,ms)=>{if(fan){fan.userData.k.state=kind;fan.userData.until=performance.now()+(ms||1800)}},dispose:()=>{scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){[].concat(o.material).forEach(m=>{if(m.map)m.map.dispose();m.dispose()})}});const c=$('icg3');if(c)c.remove()},scene,layers};
 return api}
