/* ================= PILLOW FORT 3D: plush cushions, a wooden bed frame and drifting feathers ================= */
let PFR=null;
async function pfgStart(){if(S.m3gfx==='2d'||(TEST&&!window.FML_CCLIBS)||!PF)return;const my=PF;let THREE;try{[THREE]=await ccLibs()}catch(e){return}if(PF!==my||PF.stop)return;
 let cv=$('pfg');if(!cv){cv=document.createElement('canvas');cv.id='pfg';cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none;display:block';$('stageWrap').insertBefore(cv,$('pfc'))}cv.style.display='block';
 if(!PFR&&window.FML_CCRENDER)PFR=window.FML_CCRENDER(THREE);if(!PFR){try{PFR=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});PFR.toneMapping=THREE.ACESFilmicToneMapping;PFR.outputColorSpace=THREE.SRGBColorSpace}catch(e){cv.style.display='none';return}}
 try{PF.g3=pfgBuild(THREE)}catch(e){if(TEST)throw e;PF.g3=null;cv.style.display='none'}}
function pfgBuild(THREE){const scene=new THREE.Scene();const cam=new THREE.OrthographicCamera(0,360,520,0,-3000,3000);cam.position.z=1500;
 const R=REGIONS[7]||REGIONS[0];const bgc=document.createElement('canvas');bgc.width=360;bgc.height=640;let bgTex=null;try{const bx=bgc.getContext('2d');if(bx){drawBackdrop(bx,R,360,640,1,0);bgTex=new THREE.CanvasTexture(bgc);bgTex.colorSpace=THREE.SRGBColorSpace}}catch(e){}
 const bg=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:bgTex,color:bgTex?'#ffffff':'#3a2550',depthWrite:false}));bg.position.z=-1400;scene.add(bg);
 try{const pm=new THREE.PMREMGenerator(PFR);const es=new THREE.Scene();es.background=new THREE.Color('#5a3a7a');const mk=(c,x,y,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(6,4),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(3),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m)};mk('#fff2dc',-4,6,6);mk('#ffb3d6',6,-2,4);scene.environment=pm.fromScene(es,.04).texture;pm.dispose()}catch(e){}
 scene.add(new THREE.HemisphereLight('#fff6ee','#4a2d66',scene.environment?.7:1.4));const key=new THREE.DirectionalLight('#fff0dc',2.6);key.position.set(-700,800,420);scene.add(key);const fill=new THREE.DirectionalLight('#ffb3d6',.8);fill.position.set(600,-500,300);scene.add(fill);
 // one plush cushion shape: puffy in the middle, pinched at the seams
 const pg=new THREE.BoxGeometry(.94,.94,.55,10,10,4);{const p=pg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/.47,y=p.getY(i)/.47,z=p.getZ(i);const f=(1-Math.pow(Math.abs(x),4))*(1-Math.pow(Math.abs(y),4));p.setZ(i,z*(.12+.88*Math.max(0,f)));const r=1+.05*Math.max(0,f);p.setX(i,p.getX(i)*r);p.setY(i,p.getY(i)*r)}pg.computeVertexNormals()}
 const btnG=new THREE.SphereGeometry(.07,12,8);
 const fabric=c=>new THREE.MeshPhysicalMaterial({color:c,roughness:.78,sheen:1,sheenRoughness:.45,sheenColor:new THREE.Color(c).lerp(new THREE.Color('#ffffff'),.6)});
 const cols=[...new Set(PFP.map(p=>p.c).concat(['#8a7aa0']))];const MAX=PFW*PFH;
 const inst={},btns={};cols.forEach(c=>{const m=new THREE.InstancedMesh(pg,fabric(c),MAX);m.count=0;m.frustumCulled=false;scene.add(m);inst[c]=m;const b=new THREE.InstancedMesh(btnG,new THREE.MeshStandardMaterial({color:new THREE.Color(c).lerp(new THREE.Color('#ffffff'),.5),roughness:.4}),MAX);b.count=0;b.frustumCulled=false;scene.add(b);btns[c]=b});
 const ghostM=new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.18,depthWrite:false});const ghost=new THREE.InstancedMesh(pg,ghostM,8);ghost.frustumCulled=false;scene.add(ghost);
 // the bed: a wooden frame with a quilted mattress floor
 const woodTex=null;const woodM=new THREE.MeshPhysicalMaterial({color:'#9a5f34',roughness:.42,clearcoat:.8,clearcoatRoughness:.15,sheen:.3,sheenColor:new THREE.Color('#ffcf9a')});
 const quiltTex=null;const bedM=new THREE.MeshPhysicalMaterial({color:'#4a3270',roughness:.9,sheen:.8,sheenColor:new THREE.Color('#c9aaf0')});
 let bed=null,frame=null,post=null,key2='';
 // feathers for cleared rows
 const fG=new THREE.PlaneGeometry(1,.32);fG.translate(.5,0,0);const fM=new THREE.MeshStandardMaterial({color:'#ffffff',side:THREE.DoubleSide,roughness:.9,transparent:true});const FN=160;const feathers=new THREE.InstancedMesh(fG,fM,FN);feathers.frustumCulled=false;feathers.count=FN;scene.add(feathers);const fd=[];let fi=0;
 const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e3=new THREE.Euler(),v3=new THREE.Vector3(),s3=new THREE.Vector3();
 function layout(){const {W,H,cs,bx,by}=PF;const k=W+'x'+H+':'+cs;if(k===key2)return;key2=k;PFR.setPixelRatio(Math.min(2,window.devicePixelRatio||1));PFR.setSize(W,H,false);cam.left=0;cam.right=W;cam.top=H;cam.bottom=0;cam.updateProjectionMatrix();bg.scale.set(W,H,1);bg.position.set(W/2,H/2,-1400);
  [bed,frame,post].forEach(o=>{if(o){scene.remove(o);o.traverse(m=>{if(m.isMesh&&m.geometry)m.geometry.dispose()})}});const bw=cs*PFW,bh=cs*PFH,cx=bx+bw/2,cy=H-(by+bh/2);
  bed=new THREE.Mesh(new THREE.BoxGeometry(bw,bh,cs*.3),bedM);bed.position.set(cx,cy,-cs*.45);scene.add(bed);
  const o=cs*.32;frame=new THREE.Group();const fb=(w,h,x,y)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,cs*.7,1,1,1),woodM);m.position.set(x,y,0);frame.add(m)};fb(o,bh+o,cx-bw/2-o/2,cy-o/2);fb(o,bh+o,cx+bw/2+o/2,cy-o/2);fb(bw+o*2,o,cx,cy-bh/2-o/2);frame.position.z=-cs*.2;frame.geometry={dispose(){}};frame.traverse(m=>{if(m.isMesh){const g=m.geometry;frame.userData.g=(frame.userData.g||[]).concat(g)}});scene.add(frame);
  const pgp=new THREE.CylinderGeometry(cs*.22,cs*.26,cs*.6,16);post=new THREE.Group();[-1,1].forEach(sd=>{const p=new THREE.Mesh(pgp,woodM);p.position.set(cx+sd*(bw/2+o*.5),cy-bh/2-o*.4,cs*.1);p.rotation.x=Math.PI/2;post.add(p);const knob=new THREE.Mesh(new THREE.SphereGeometry(cs*.24,16,12),woodM);knob.position.set(cx+sd*(bw/2+o*.5),cy-bh/2-o*.4,cs*.45);post.add(knob)});post.geometry={dispose(){}};scene.add(post)}
 function put(m,b,i,x,y,cs,z,s){m4.compose(v3.set(x,y,z),q.identity(),s3.set(cs*s,cs*s,cs*s));m.setMatrixAt(i,m4);m4.compose(v3.set(x,y,z+cs*.29*s),q,s3.set(cs,cs,cs*.6));b.setMatrixAt(i,m4)}
 function render(now){if(!PF||PF.g3!==api)return;layout();const {H,cs,bx,by}=PF;const dt=PF.dt||.016;const X=x=>bx+(x+.5)*cs,Y=y=>H-(by+(y+.5)*cs);
  cols.forEach(c=>{inst[c].count=0;btns[c].count=0});
  const add=(c,x,y,z,s)=>{const m=inst[c]||inst['#8a7aa0'],b=btns[c]||btns['#8a7aa0'];const i=m.count++;b.count++;put(m,b,i,X(x),Y(y),cs,z,s)};
  for(let y=0;y<PFH;y++)for(let x=0;x<PFW;x++){const v=PF.g[y][x];if(v)add(v,x,y,0,1)}
  ghost.count=0;if(PF.cur&&!PF.over){const cu=PF.cur;let gy=cu.y;while(pfFits(cu.cells,cu.x,gy+1))gy++;cu.cells.forEach(([x,y])=>{if(gy+y>=0&&gy!==cu.y){m4.compose(v3.set(X(cu.x+x),Y(gy+y),0),q.identity(),s3.set(cs,cs,cs*.6));ghost.setMatrixAt(ghost.count++,m4)}});
   const bob=1+.03*Math.sin(now/150);cu.cells.forEach(([x,y])=>{if(cu.y+y>=0)add(PFP[cu.t].c,cu.x+x,cu.y+y,cs*.12,bob)})}
  cols.forEach(c=>{inst[c].instanceMatrix.needsUpdate=true;btns[c].instanceMatrix.needsUpdate=true});ghost.instanceMatrix.needsUpdate=true;
  // feathers from cleared rows
  if(PF.cleared&&PF.cleared.length){PF.cleared.forEach(yy=>{for(let k=0;k<14;k++){fd[fi]={x:X(Math.random()*PFW-.5),y:Y(yy),z:cs,vx:(Math.random()-.5)*cs*6,vy:cs*(2+Math.random()*3),r:Math.random()*6,vr:(Math.random()-.5)*6,t:0,life:1.6+Math.random()};fi=(fi+1)%FN}});PF.cleared=[]}
  for(let i=0;i<FN;i++){const f=fd[i];if(!f||f.t>f.life){m4.makeScale(0,0,0);feathers.setMatrixAt(i,m4);continue}f.t+=dt;f.vy-=cs*4*dt;f.vx*=.98;f.vy=Math.max(f.vy,-cs*1.5);f.x+=f.vx*dt+Math.sin(f.t*5+i)*cs*.04;f.y+=f.vy*dt;f.r+=f.vr*dt;const s=cs*.55*(1-Math.max(0,f.t-f.life+.4)/.4);m4.compose(v3.set(f.x,f.y,f.z),q.setFromEuler(e3.set(Math.sin(f.t*3)*.6,0,f.r)),s3.set(s,s,s));feathers.setMatrixAt(i,m4)}feathers.instanceMatrix.needsUpdate=true;
  PFR.render(scene,cam)}
 const api={render,dispose:()=>{scene.traverse(o=>{if(o.geometry&&o.geometry.dispose)o.geometry.dispose();if(o.material&&o.material.dispose)o.material.dispose()});[bgTex,woodTex,quiltTex].forEach(t=>t&&t.dispose())}};return api}
