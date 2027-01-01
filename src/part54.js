/* ================= SOLITAIRE 3D: a lamp-lit felt table with real cards, drawn under the tap targets ================= */
function solSuitPath(x,s,cx,cy,r){x.beginPath();
 if(s===0){x.moveTo(cx,cy+r*.95);x.bezierCurveTo(cx-r*1.25,cy+r*.1,cx-r*1.05,cy-r*.95,cx,cy-r*.45);x.bezierCurveTo(cx+r*1.05,cy-r*.95,cx+r*1.25,cy+r*.1,cx,cy+r*.95)}
 else if(s===1){x.moveTo(cx,cy-r);x.lineTo(cx+r*.72,cy);x.lineTo(cx,cy+r);x.lineTo(cx-r*.72,cy)}
 else if(s===2){[[0,-.48],[-.5,.08],[.5,.08]].forEach(([a,b])=>{x.moveTo(cx+a*r+r*.42,cy+b*r);x.arc(cx+a*r,cy+b*r,r*.42,0,7)});x.moveTo(cx-r*.12,cy+r*.1);x.lineTo(cx+r*.12,cy+r*.1);x.lineTo(cx+r*.3,cy+r*.95);x.lineTo(cx-r*.3,cy+r*.95)}
 else{x.moveTo(cx,cy-r*.95);x.bezierCurveTo(cx-r*1.25,cy-r*.1,cx-r*1.05,cy+r*.75,cx,cy+r*.3);x.bezierCurveTo(cx+r*1.05,cy+r*.75,cx+r*1.25,cy-r*.1,cx,cy-r*.95);x.moveTo(cx-r*.1,cy+r*.2);x.lineTo(cx+r*.1,cy+r*.2);x.lineTo(cx+r*.32,cy+r*.95);x.lineTo(cx-r*.32,cy+r*.95)}
 x.closePath();x.fill()}
function solRR(x,w,h,r){x.beginPath();x.moveTo(r,0);x.lineTo(w-r,0);x.quadraticCurveTo(w,0,w,r);x.lineTo(w,h-r);x.quadraticCurveTo(w,h,w-r,h);x.lineTo(r,h);x.quadraticCurveTo(0,h,0,h-r);x.lineTo(0,r);x.quadraticCurveTo(0,0,r,0);x.closePath()}
function solFaceCanvas(c){const W=256,H=360,cv=document.createElement('canvas');cv.width=W;cv.height=H;if(typeof rcFaceSVG==='function'){rcPaintCanvas(cv,rcFaceSVG(c.r,'HDCS'[c.s],{name:FACE[c.r],paper:true}))}const x=cv.getContext('2d');const red=c.s<2,col=red?'#c8213f':'#1f1530';
 solRR(x,W,H,22);x.save();x.clip();const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#fffdf7');g.addColorStop(1,'#f1e9dc');x.fillStyle=g;x.fillRect(0,0,W,H);
 for(let k=0;k<220;k++){x.fillStyle='rgba(120,90,60,.035)';x.fillRect(Math.random()*W,Math.random()*H,2,2)}
 x.strokeStyle='rgba(176,138,60,.55)';x.lineWidth=3;solRR2(x,10,10,W-20,H-20,14);x.stroke();
 const corner=()=>{x.fillStyle=col;x.font='700 50px Georgia, serif';x.textAlign='center';x.textBaseline='top';x.fillText(RK[c.r],36,20);solSuitPath(x,c.s,36,98,20)};
 corner();x.save();x.translate(W,H);x.rotate(Math.PI);corner();x.restore();
 const nm=FACE[c.r];
 if(nm){// a gold-framed portrait medallion with the name
  x.save();x.translate(W/2,H/2);const rg=x.createRadialGradient(0,-20,10,0,0,86);rg.addColorStop(0,red?'#ffe3ea':'#ece6ff');rg.addColorStop(1,red?'#f6b9c8':'#c9bdf0');x.fillStyle=rg;x.beginPath();x.ellipse(0,0,76,96,0,0,7);x.fill();
  x.lineWidth=7;const gg=x.createLinearGradient(-80,-90,80,90);gg.addColorStop(0,'#f7d77a');gg.addColorStop(.5,'#b7862b');gg.addColorStop(1,'#f3cf6a');x.strokeStyle=gg;x.stroke();
  x.fillStyle=col;solSuitPath(x,c.s,0,-28,34);x.fillStyle='#2b1a3d';x.font='700 30px Georgia, serif';x.textAlign='center';x.textBaseline='middle';x.fillText(nm,0,38);x.restore()}
 else{// pips in the classic layout
  const P={2:[[0,-1],[0,1]],3:[[0,-1],[0,0],[0,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]],7:[[-1,-1],[1,-1],[0,-.5],[-1,0],[1,0],[-1,1],[1,1]],8:[[-1,-1],[1,-1],[0,-.5],[-1,0],[1,0],[0,.5],[-1,1],[1,1]],9:[[-1,-1],[1,-1],[-1,-.33],[1,-.33],[0,0],[-1,.33],[1,.33],[-1,1],[1,1]],10:[[-1,-1],[1,-1],[0,-.66],[-1,-.33],[1,-.33],[-1,.33],[1,.33],[0,.66],[-1,1],[1,1]]}[c.r]||[[0,0]];
  x.fillStyle=col;P.forEach(([a,b])=>{x.save();x.translate(W/2+a*52,H/2+b*96);if(b>0)x.rotate(Math.PI);solSuitPath(x,c.s,0,0,c.r>8?21:24);x.restore()})}
 x.restore();return cv}
function solRR2(x,l,t,w,h,r){x.beginPath();x.moveTo(l+r,t);x.lineTo(l+w-r,t);x.quadraticCurveTo(l+w,t,l+w,t+r);x.lineTo(l+w,t+h-r);x.quadraticCurveTo(l+w,t+h,l+w-r,t+h);x.lineTo(l+r,t+h);x.quadraticCurveTo(l,t+h,l,t+h-r);x.lineTo(l,t+r);x.quadraticCurveTo(l,t,l+r,t);x.closePath()}
function solBackCanvas(){const W=256,H=360,cv=document.createElement('canvas');cv.width=W;cv.height=H;if(typeof rcUnionSVG==='function'){rcPaintCanvas(cv,rcUnionSVG(true))}const x=cv.getContext('2d');solRR(x,W,H,22);x.save();x.clip();
 const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#6b2fae');g.addColorStop(1,'#2f1157');x.fillStyle=g;x.fillRect(0,0,W,H);
 x.strokeStyle='rgba(255,194,60,.22)';x.lineWidth=2;for(let k=-H;k<W+H;k+=18){x.beginPath();x.moveTo(k,0);x.lineTo(k+H,H);x.stroke();x.beginPath();x.moveTo(k,H);x.lineTo(k+H,0);x.stroke()}
 x.lineWidth=8;x.strokeStyle='#f2c45a';solRR2(x,12,12,W-24,H-24,16);x.stroke();x.lineWidth=2;solRR2(x,24,24,W-48,H-48,10);x.stroke();
 x.fillStyle='rgba(20,6,40,.6)';x.beginPath();x.arc(W/2,H/2,56,0,7);x.fill();x.lineWidth=4;x.strokeStyle='#f2c45a';x.stroke();
 x.fillStyle='#ff8cc0';x.font='700 40px Georgia, serif';x.textAlign='center';x.textBaseline='middle';x.fillText('W&K',W/2,H/2-6);x.fillStyle='#f2c45a';x.font='700 18px Georgia, serif';x.fillText('831',W/2,H/2+28);x.restore();return cv}
function solFeltCanvas(W,H){const cv=document.createElement('canvas');const s=Math.min(2,1024/Math.max(W,H));cv.width=Math.round(W*s);cv.height=Math.round(H*s);const x=cv.getContext('2d');const w=cv.width,h=cv.height;
 const g=x.createRadialGradient(w/2,h*.32,10,w/2,h*.45,Math.max(w,h)*.85);g.addColorStop(0,'#13573a');g.addColorStop(.55,'#0a3b27');g.addColorStop(1,'#03150d');x.fillStyle=g;x.fillRect(0,0,w,h);
 for(let k=0;k<w*h/18;k++){x.fillStyle=Math.random()<.5?'rgba(255,255,255,.025)':'rgba(0,0,0,.05)';x.fillRect(Math.random()*w,Math.random()*h,1.5,1.5)}
 x.strokeStyle='rgba(242,196,90,.35)';x.lineWidth=2*s;x.strokeRect(6*s,6*s,w-12*s,h-12*s);x.lineWidth=1*s;x.strokeRect(11*s,11*s,w-22*s,h-22*s);
 x.fillStyle='rgba(242,196,90,.08)';x.font=`700 ${Math.round(Math.min(w,h)*.09)}px Georgia, serif`;x.textAlign='center';x.textBaseline='middle';x.fillText('Will & Kat',w/2,h*.78);x.font=`600 ${Math.round(Math.min(w,h)*.04)}px Georgia, serif`;x.fillText('Still? Still. Always.',w/2,h*.78+Math.min(w,h)*.08);return cv}
async function solG3Start(){if(S.m3gfx==='2d')return;if(TEST&&!window.FML_CCLIBS)return;const w=$('solw');if(!w)return;const tok=sceneToken;let THREE;try{[THREE]=await ccLibs()}catch(e){return}if(tok!==sceneToken||mode!=='sol'||!$('solw'))return;
 try{SOL.g3=solG3Build(THREE)}catch(e){if(TEST)throw e;SOL.g3=null}}
function solG3Build(THREE){const w=$('solw');let cv=document.createElement('canvas');cv.id='solg3';cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:block';w.insertBefore(cv,w.firstChild);w.classList.add('g3');
 if(!$('solg3css')){const st=document.createElement('style');st.id='solg3css';st.textContent='#solw.g3{background:#062519}#solw.g3:before{display:none}#solw.g3 .card{opacity:0;box-shadow:none;transition:none}#solw.g3 .slot{border-color:rgba(242,196,90,.38);color:rgba(242,196,90,.45)}';document.head.appendChild(st)}
 const R=window.FML_CCRENDER?window.FML_CCRENDER(THREE):new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:false});if(!window.FML_CCRENDER){R.toneMapping=THREE.ACESFilmicToneMapping;R.outputColorSpace=THREE.SRGBColorSpace}R.setPixelRatio(Math.min(2,window.devicePixelRatio||1));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;
 const scene=new THREE.Scene();let W=0,H=0;const cam=new THREE.OrthographicCamera(0,1,0,-1,-2000,2000);cam.position.set(0,0,800);
 scene.add(new THREE.HemisphereLight('#fff6e8','#203828',.4));const lamp=new THREE.DirectionalLight('#ffe8c4',1.7);lamp.castShadow=true;lamp.shadow.mapSize.set(2048,2048);lamp.shadow.radius=4;lamp.shadow.bias=-.0004;scene.add(lamp);scene.add(lamp.target);
 const fill=new THREE.DirectionalLight('#c9dcff',.35);fill.position.set(1,1,1);scene.add(fill);
 let felt=null,feltTex=null;
 const bcv=solBackCanvas();const backTex=new THREE.CanvasTexture(bcv);bcv.__tex=backTex;backTex.colorSpace=THREE.SRGBColorSpace;backTex.anisotropy=4;
 const plane=new THREE.PlaneGeometry(1,1);const cards={};
 const mk=c=>{const fcv=solFaceCanvas(c);const tex=new THREE.CanvasTexture(fcv);fcv.__tex=tex;tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
   const fm=new THREE.MeshStandardMaterial({map:tex,roughness:.45,metalness:0,alphaTest:.5}),bm=new THREE.MeshStandardMaterial({map:backTex,roughness:.4,metalness:.05,alphaTest:.5});fm.color.setScalar(1.12);
   const g=new THREE.Group();const f=new THREE.Mesh(plane,fm);f.position.z=.3;f.castShadow=true;f.receiveShadow=true;const b=new THREE.Mesh(plane,bm);b.rotation.y=Math.PI;b.position.z=-.3;b.castShadow=true;g.add(f,b);
   const inner=new THREE.Group();inner.add(g);scene.add(inner);return {c,inner,g,fm,bm,tex,x:null,y:0,z:0,up:c.up,flip:c.up?0:Math.PI}};
 const layout=()=>{const r=w.getBoundingClientRect();const nW=Math.max(50,r.width),nH=Math.max(50,r.height);if(nW===W&&nH===H)return;W=nW;H=nH;R.setSize(W,H,false);cam.left=0;cam.right=W;cam.top=0;cam.bottom=-H;cam.updateProjectionMatrix();
  if(felt){scene.remove(felt);felt.geometry.dispose();felt.material.dispose();feltTex.dispose()}feltTex=new THREE.CanvasTexture(solFeltCanvas(W,H));feltTex.colorSpace=THREE.SRGBColorSpace;felt=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.MeshStandardMaterial({map:feltTex,roughness:1}));felt.position.set(W/2,-H/2,0);felt.receiveShadow=true;scene.add(felt);
  lamp.position.set(W*.35,-H*.15,700);lamp.target.position.set(W/2,-H/2,0);const sc=lamp.shadow.camera;const m=Math.max(W,H);Object.assign(sc,{left:-m,right:m,top:m,bottom:-m,near:1,far:2000});sc.updateProjectionMatrix()};
 let raf=0,last=performance.now(),dead=false;
 const step=now=>{if(dead)return;if(mode!=='sol'||!$('solw')){api.dispose();return}raf=requestAnimationFrame(step);const dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now;layout();
  const pos=SOL.pos||{},cw=SOL.cw||48,ch=SOL.ch||68;const k=1-Math.exp(-dt*(TEST?400:16));const seen={};
  for(const id in pos){const p=pos[id];seen[id]=1;let e=cards[id];if(!e)e=cards[id]=mk(p.c);e.c=p.c;
   const tx=p.x+cw/2,ty=-(p.y+ch/2),tz=2+(p.z%100)*.7;if(e.x===null){e.x=tx;e.y=ty;e.z=tz}
   const dx=tx-e.x,dy=ty-e.y;const far=Math.hypot(dx,dy);e.x+=dx*k;e.y+=dy*k;e.z+=(tz+(far>3?Math.min(26,far*.25):0)-e.z)*k;
   const want=p.c.up?0:Math.PI;e.flip+=(want-e.flip)*(1-Math.exp(-dt*(TEST?400:14)));
   let sx=0;if(SOL.no&&SOL.no.id===+id){const t=(now-SOL.no.t)/300;if(t<1)sx=Math.sin(t*Math.PI*4)*6*(1-t);else SOL.no=null}
   e.inner.position.set(e.x+sx,e.y,e.z+Math.sin(Math.min(1,Math.abs(want-e.flip)/Math.PI)*Math.PI)*ch*.25);e.g.rotation.y=e.flip;e.inner.scale.set(cw,ch,1);e.inner.visible=true;
   const glow=SOL.hint===+id?.25+.2*Math.sin(now/160):0;e.fm.emissive.setRGB(glow,glow*.8,glow*.2);e.bm.emissive.setRGB(glow,glow*.8,glow*.2)}
  for(const id in cards)if(!seen[id])cards[id].inner.visible=false;
  R.render(scene,cam)};
 const api={render:()=>{},dispose:()=>{if(dead)return;dead=true;cancelAnimationFrame(raf);for(const id in cards){const e=cards[id];e.fm.dispose();e.bm.dispose();e.tex.dispose()}plane.dispose();backTex.dispose();if(felt){felt.geometry.dispose();felt.material.dispose();feltTex.dispose()}const c=$('solg3');if(c)c.remove();const ww=$('solw');if(ww)ww.classList.remove('g3')},cards,step:n=>step(n)};
 layout();raf=requestAnimationFrame(step);return api}
