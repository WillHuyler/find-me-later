/* ================= MATCH ADVENTURE 3D: the board, gems and effects drawn in real 3D under the 2D HUD ================= */
let M3R=null,M3T=null;
function m3gWanted(){return !(S.m3gfx==='2d')&&(!TEST||!!window.FML_CCLIBS)}
async function m3gStart(){if(!m3gWanted()||!G3)return;const myG=G3;let THREE;try{[THREE]=await ccLibs()}catch(e){return}if(G3!==myG||G3.stop)return;M3T=THREE;
 let cv=$('m3g');if(!cv){cv=document.createElement('canvas');cv.id='m3g';cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none;display:block';$('stageWrap').insertBefore(cv,$('m3c'))}cv.style.display='block';
 if(!M3R&&window.FML_CCRENDER)M3R=window.FML_CCRENDER(THREE);if(!M3R){try{M3R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:false,powerPreference:'high-performance'});M3R.toneMapping=THREE.ACESFilmicToneMapping;M3R.outputColorSpace=THREE.SRGBColorSpace}catch(e){cv.style.display='none';return}}
 try{G3.g3=m3gBuild(THREE)}catch(e){if(TEST)throw e;G3.g3=null;cv.style.display='none'}}
function m3gBuild(THREE){const st=G3.st,R=REGIONS[G3.def.region]||REGIONS[0];const scene=new THREE.Scene();const cam=new THREE.OrthographicCamera(0,360,520,0,-2000,2000);cam.position.z=1000;
 // backdrop: the region's painted backdrop, as a texture
 const bgc=document.createElement('canvas');bgc.width=360;bgc.height=640;let bgTex=null;try{const bx=bgc.getContext('2d');if(bx){drawBackdrop(bx,R,360,640,1,0);bgTex=new THREE.CanvasTexture(bgc);bgTex.colorSpace=THREE.SRGBColorSpace}}catch(e){}
 const bg=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:bgTex,color:bgTex?'#ffffff':R.c1,depthWrite:false}));bg.position.z=-900;scene.add(bg);
 // environment for reflections: a soft studio made of glowing panels
 try{const pm=new THREE.PMREMGenerator(M3R);const es=new THREE.Scene();es.background=new THREE.Color(R.c1);const mk=(c,w,h,x,y,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(3),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m)};mk('#ffffff',6,4,-4,6,6);mk(R.acc,8,3,6,-2,4);mk('#ffe0b0',4,4,0,-6,5);scene.environment=pm.fromScene(es,.04).texture;pm.dispose()}catch(e){}
 scene.add(new THREE.HemisphereLight('#ffffff','#5a3a7a',scene.environment?.6:1.3));const key=new THREE.DirectionalLight('#fff4e6',2.2);key.position.set(-300,500,900);scene.add(key);const rim=new THREE.DirectionalLight(R.acc,1.1);rim.position.set(400,-200,500);scene.add(rim);
 const root=new THREE.Group();scene.add(root);
 // board: one bevelled slab per open cell, then a lacquered frame
 const rrShape=(w,h,r)=>{const s=new THREE.Shape();s.moveTo(-w/2+r,-h/2);s.lineTo(w/2-r,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);s.lineTo(w/2,h/2-r);s.quadraticCurveTo(w/2,h/2,w/2-r,h/2);s.lineTo(-w/2+r,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);s.lineTo(-w/2,-h/2+r);s.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);return s};
 const tileG=new THREE.ExtrudeGeometry(rrShape(.94,.94,.18),{depth:.12,bevelEnabled:true,bevelThickness:.04,bevelSize:.035,bevelSegments:3,curveSegments:6});tileG.translate(0,0,-.2);
 const ta=new THREE.Color(R.c2).lerp(new THREE.Color('#ffffff'),.18),tb=new THREE.Color(R.c2).lerp(new THREE.Color('#000000'),.12);
 const tileM=[new THREE.MeshPhysicalMaterial({color:ta,roughness:.35,clearcoat:.6,clearcoatRoughness:.3,transparent:true,opacity:.82}),new THREE.MeshPhysicalMaterial({color:tb,roughness:.35,clearcoat:.6,clearcoatRoughness:.3,transparent:true,opacity:.82})];
 const tiles=new THREE.Group();root.add(tiles);const cells=[];for(let y=0;y<st.h;y++)for(let x=0;x<st.w;x++){if(!st.mask[y][x])continue;const m=new THREE.Mesh(tileG,tileM[(x+y)%2]);m.userData.c=[x,y];tiles.add(m);cells.push(m)}
 const frameM=new THREE.MeshPhysicalMaterial({color:R.acc,metalness:.55,roughness:.25,clearcoat:1,clearcoatRoughness:.08});let frame=null;
 // blockers
 const butterM=[null,new THREE.MeshPhysicalMaterial({color:'#fff0a0',roughness:.25,clearcoat:1,transparent:true,opacity:.92}),new THREE.MeshPhysicalMaterial({color:'#ffcf2a',roughness:.2,clearcoat:1,transparent:true,opacity:.95})];
 const crateM=[null,new THREE.MeshStandardMaterial({color:'#c0905a',roughness:.7}),new THREE.MeshStandardMaterial({color:'#8a5a2a',roughness:.75})];const syrupM=new THREE.MeshPhysicalMaterial({color:'#d98a1e',roughness:.08,clearcoat:1,transparent:true,opacity:.9});
 const slabG=new THREE.ExtrudeGeometry(rrShape(.86,.86,.16),{depth:.06,bevelEnabled:true,bevelThickness:.03,bevelSize:.03,bevelSegments:2});const crateG=new THREE.BoxGeometry(.84,.84,.5);const syrupG=new THREE.CylinderGeometry(.42,.44,.06,28);syrupG.rotateX(Math.PI/2);
 const blk=new Map();
 // gems: a distinct sculpted shape per colour, glossy and slightly translucent-looking
 const heart=(()=>{const s=new THREE.Shape();s.moveTo(0,-.42);s.bezierCurveTo(-.1,-.3,-.46,-.1,-.44,.14);s.bezierCurveTo(-.42,.36,-.18,.44,0,.26);s.bezierCurveTo(.18,.44,.42,.36,.44,.14);s.bezierCurveTo(.46,-.1,.1,-.3,0,-.42);return s})();
 const star=(()=>{const s=new THREE.Shape();for(let i=0;i<10;i++){const r=i%2?.2:.46,a=Math.PI/2+i*Math.PI/5;const X=Math.cos(a)*r,Y=Math.sin(a)*r;i?s.lineTo(X,Y):s.moveTo(X,Y)}s.closePath();return s})();
 const ex=(sh,d)=>{const g=new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelThickness:.09,bevelSize:.06,bevelSegments:4,curveSegments:16});g.center();return g};
 const GEO=[ex(heart,.18),new THREE.OctahedronGeometry(.42,0),ex(star,.16),new THREE.IcosahedronGeometry(.4,0),(()=>{const g=new THREE.CylinderGeometry(.34,.42,.3,8,1);g.rotateX(Math.PI/2);return g})(),(()=>{const g=new THREE.DodecahedronGeometry(.4,0);return g})()];
 GEO[1].scale(.85,1.1,.7);GEO[3].scale(1,1,.75);GEO[5].scale(1,1,.8);
 const gemM=M3COL.map(c=>new THREE.MeshPhysicalMaterial({color:c,roughness:.12,metalness:.05,clearcoat:1,clearcoatRoughness:.05,sheen:.4,sheenColor:new THREE.Color('#ffffff'),flatShading:false,emissive:new THREE.Color(c).multiplyScalar(.12)}));
 [1,3,5].forEach(i=>{gemM[i]=gemM[i].clone();gemM[i].flatShading=true});
 const stripeM=new THREE.MeshPhysicalMaterial({color:'#ffffff',roughness:.1,clearcoat:1,emissive:'#ffffff',emissiveIntensity:.35});const barG=new THREE.CapsuleGeometry(.05,.62,4,10);barG.rotateZ(Math.PI/2);
 const glowM=c=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false});const glowG=new THREE.SphereGeometry(.56,24,16);
 const discoG=new THREE.IcosahedronGeometry(.42,2).toNonIndexed();{const n=discoG.attributes.position.count,cc=new Float32Array(n*3);const pal=['#ff4f9a','#1fc8b8','#ffc23c','#9b6bff','#ffffff','#ffb020'].map(h=>new THREE.Color(h));for(let i=0;i<n;i+=3){const c=pal[(i/3*7)%pal.length|0];for(let j=0;j<3;j++){cc[(i+j)*3]=c.r;cc[(i+j)*3+1]=c.g;cc[(i+j)*3+2]=c.b}}discoG.setAttribute('color',new THREE.BufferAttribute(cc,3))}const discoM=new THREE.MeshPhysicalMaterial({vertexColors:true,metalness:.35,roughness:.15,flatShading:true,clearcoat:1,emissive:'#ffffff',emissiveIntensity:.08});
 const texCache={};const tex=(t,s)=>{const k=t+'_'+s;if(texCache[k])return texCache[k];const sp=sprite(t,s,256);if(!sp)return null;const tx=new THREE.CanvasTexture(sp);tx.colorSpace=THREE.SRGBColorSpace;texCache[k]=tx;return tx};
 const coinG=new THREE.CylinderGeometry(.44,.44,.14,40);coinG.rotateX(Math.PI/2);
 function makePiece(p){const g=new THREE.Group();g.userData.k=p.t+'_'+p.s;
  if(p.s==='i'||p.s==='f'){const tx=tex(p.t,p.s);const face=new THREE.MeshPhysicalMaterial({map:tx,transparent:true,roughness:.25,clearcoat:1,alphaTest:.05});const side=new THREE.MeshPhysicalMaterial({color:p.s==='f'?'#ff8cc0':'#c27a35',roughness:.3,clearcoat:1});const m=new THREE.Mesh(coinG,[side,face,side]);g.add(m);if(p.s==='f'){const gl=new THREE.Mesh(glowG,glowM('#ff8cc0'));gl.userData.glow=1;g.add(gl)}}
  else if(p.s==='d'){const m=new THREE.Mesh(discoG,discoM);m.userData.spin=1;g.add(m);const gl=new THREE.Mesh(glowG,glowM('#ffffff'));gl.userData.glow=1;g.add(gl)}
  else{const m=new THREE.Mesh(GEO[p.t%GEO.length],gemM[p.t%gemM.length]);m.userData.body=1;g.add(m);
   if(p.s==='h'||p.s==='v'){for(let k=-1;k<=1;k+=2){const r=new THREE.Mesh(barG,stripeM);if(p.s==='h'){r.position.set(0,k*.12,.24)}else{r.rotation.z=Math.PI/2;r.position.set(k*.12,0,.24)}g.add(r)}}
   if(p.s==='b'){const gl=new THREE.Mesh(glowG,glowM(M3COL[p.t]));gl.userData.glow=1;g.add(gl);const cage=new THREE.Mesh(new THREE.IcosahedronGeometry(.52,1),new THREE.MeshBasicMaterial({color:'#ffffff',wireframe:true,transparent:true,opacity:.55}));cage.userData.spin=1;g.add(cage)}}
  root.add(g);return g}
 const pieces=new Map();const dying=[];const fxRings=[];
 const ringG=new THREE.RingGeometry(.7,1,40);
 // particles (3D sparkles that follow the 2D burst list, which the 2D layer no longer draws)
 const PN=600;const soft=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');if(!x)return null;const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.4,'rgba(255,255,255,.6)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
 const PT=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:soft,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}),PN);PT.frustumCulled=false;PT.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(PN*3),3);PT.position.z=300;scene.add(PT);
 const m4=new THREE.Matrix4(),q0=new THREE.Quaternion(),v3=new THREE.Vector3(),s3=new THREE.Vector3(),col=new THREE.Color();let layoutKey='';
 function layout(){const {W,H,CS,BX,BY}=G3;const key=W+'x'+H+':'+CS;if(key===layoutKey)return;layoutKey=key;
  M3R.setPixelRatio(Math.min(2,window.devicePixelRatio||1));M3R.setSize(W,H,false);cam.left=0;cam.right=W;cam.top=H;cam.bottom=0;cam.updateProjectionMatrix();bg.scale.set(W,H,1);bg.position.set(W/2,H/2,-900);
  cells.forEach(m=>{const [x,y]=m.userData.c;m.position.set(BX+(x+.5)*CS,H-(BY+(y+.5)*CS),0);m.scale.set(CS,CS,CS)});
  if(frame){root.remove(frame);frame.geometry.dispose()}const fw=CS*st.w+CS*.5,fh=CS*st.h+CS*.5;const outer=rrShape(fw,fh,CS*.4),inner=rrShape(CS*st.w+CS*.08,CS*st.h+CS*.08,CS*.25);outer.holes.push(inner);const fg=new THREE.ExtrudeGeometry(outer,{depth:CS*.22,bevelEnabled:true,bevelThickness:CS*.08,bevelSize:CS*.07,bevelSegments:4,curveSegments:10});frame=new THREE.Mesh(fg,frameM);frame.position.set(BX+CS*st.w/2,H-(BY+CS*st.h/2),-CS*.25);root.add(frame);
  // a soft dark plate under the board so the gems read against any backdrop
  if(!root.userData.plate){const pl=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:'#140828',transparent:true,opacity:.45,depthWrite:false}));root.add(pl);root.userData.plate=pl}const pl=root.userData.plate;pl.scale.set(CS*st.w+CS*.3,CS*st.h+CS*.3,1);pl.position.set(BX+CS*st.w/2,H-(BY+CS*st.h/2),-CS*.5)}
 function render(now){if(!G3||G3.g3!==api)return;layout();const {W,H,CS,BX,BY,dt}=G3;const tt=now/1000;const toX=x=>BX+(x+.5)*CS,toY=y=>H-(BY+(y+.5)*CS);
  let sx=0,sy=0;if(G3.shake>0){sx=(Math.random()-.5)*G3.shake;sy=(Math.random()-.5)*G3.shake}root.position.set(sx,-sy,0);
  // blockers
  const seen=new Set();for(let y=0;y<st.h;y++)for(let x=0;x<st.w;x++){if(!st.mask[y][x])continue;const b=st.butter[y][x],k=st.crate[y][x],sy2=st.syrup[y][x];const want=sy2?'s':k?'c'+k:b?'b'+b:'';const id=x+','+y;let o=blk.get(id);if(o&&o.userData.w!==want){root.remove(o);blk.delete(id);o=null;if(want===''||1){fxRings.push({x,y,col:'#ffe08a',t:0})}}
   if(!o&&want){o=want==='s'?new THREE.Mesh(syrupG,syrupM):want[0]==='c'?new THREE.Mesh(crateG,crateM[+want[1]]):new THREE.Mesh(slabG,butterM[+want[1]]);o.userData.w=want;root.add(o);blk.set(id,o)}
   if(o){seen.add(id);o.position.set(toX(x),toY(y),want[0]==='c'?CS*.05:want==='s'?-CS*.02:-CS*.12);o.scale.set(CS,CS,CS);if(want[0]==='b'){o.position.z=-CS*.06}}}
  for(const [id,o] of blk)if(!seen.has(id)){root.remove(o);blk.delete(id)}
  // pieces
  const live=new Set();const sel=G3.sel,hint=G3.hint;
  for(let y=0;y<st.h;y++)for(let x=0;x<st.w;x++){const p=st.g[y][x];if(!p)continue;live.add(p.id);let m=pieces.get(p.id);const k=p.t+'_'+p.s;if(m&&m.userData.k!==k){root.remove(m);m=null}if(!m){m=makePiece(p);pieces.set(p.id,m)}
   const v=vOf(p);let sc=v.sc,z=CS*.15;if(hint&&((hint[0][0]===x&&hint[0][1]===y)||(hint[1][0]===x&&hint[1][1]===y))){sc*=1+Math.sin(now/120)*.08;z+=CS*.1}
   if(sel&&sel[0]===x&&sel[1]===y){sc*=1.15;z+=CS*.35}
   let px=toX(v.x),py=toY(v.y);if(G3.bad&&((G3.bad.a[0]===x&&G3.bad.a[1]===y)||(G3.bad.b[0]===x&&G3.bad.b[1]===y))){const kk=G3.bad.t/.4;if(kk<1)px+=Math.sin(kk*30)*CS*.07*(1-kk)}
   const sq=v.sq?v.sq*.25:0;m.position.set(px,py,z);m.scale.set(CS*sc*(1+sq),CS*sc*(1-sq),CS*sc);
   const idle=(typeof RM3==='function'&&RM3())?0:1;m.rotation.y=(sel&&sel[0]===x&&sel[1]===y)?tt*3:Math.sin(tt*1.3+p.id*1.7)*.35*idle;m.rotation.x=-.25+Math.sin(tt*1.1+p.id)*.08*idle;
   m.children.forEach(c=>{if(c.userData.spin)c.rotation.y+=dt*1.6;if(c.userData.glow){c.material.opacity=.22+.15*Math.sin(now/200);c.scale.setScalar(1+.06*Math.sin(now/240))}});
   m.traverse(c=>{if(c.material&&!c.userData.glow){c.material.transparent=v.a<1||c.material.transparent;if(Array.isArray(c.material))c.material.forEach(mm=>mm.opacity=mm.alphaTest?1:v.a);else if(c.material.opacity!==undefined&&!c.material.wireframe)c.material.opacity=c.material===syrupM?.9:v.a}})}
  for(const [id,m] of pieces)if(!live.has(id)){// a removed gem bursts outward in 3D
   dying.push({m,t:0});pieces.delete(id)}
  for(let i=dying.length-1;i>=0;i--){const d=dying[i];d.t+=dt;const k=d.t/.28;if(k>=1){root.remove(d.m);dying.splice(i,1);continue}d.m.scale.multiplyScalar(1+dt*3.5);d.m.rotation.z+=dt*8;d.m.position.z+=dt*CS*3;d.m.traverse(c=>{if(c.material&&!Array.isArray(c.material)){c.material=c.material.clone();c.material.transparent=true;c.material.opacity=1-k}})}
  // rings for blocker breaks
  for(let i=fxRings.length-1;i>=0;i--){const r=fxRings[i];if(!r.m){r.m=new THREE.Mesh(ringG,new THREE.MeshBasicMaterial({color:r.col,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));r.m.position.set(toX(r.x),toY(r.y),CS);root.add(r.m)}r.t+=dt;r.m.scale.setScalar(CS*(.5+r.t*2.5));r.m.material.opacity=Math.max(0,.9-r.t*2.4);if(r.t>.4){root.remove(r.m);r.m.material.dispose();fxRings.splice(i,1)}}
  // 2D particles become additive 3D sparkles
  for(let i=0;i<PN;i++){const p=G3.parts[i];if(!p){m4.makeScale(0,0,0);PT.setMatrixAt(i,m4);continue}const a=1-p.t/p.life;const s=p.sz*3*a+2;m4.compose(v3.set(p.x+sx,H-p.y-sy,0),q0,s3.set(s,s,1));PT.setMatrixAt(i,m4);col.set(p.col).multiplyScalar(Math.max(0,a)*1.2);PT.setColorAt(i,col)}PT.instanceMatrix.needsUpdate=true;PT.instanceColor.needsUpdate=true;
  M3R.render(scene,cam)}
 const api={render,scene,dispose:()=>{scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose&&m.dispose())}});Object.values(texCache).forEach(t=>t.dispose());if(bgTex)bgTex.dispose()}};return api}
