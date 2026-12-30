const T=require('/home/user/gltest/tscene.js');
T.renderer.toneMapping=T.THREE.ACESFilmicToneMapping;T.renderer.outputColorSpace=T.THREE.SRGBColorSpace;
const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0]
 .replace("w.Element.prototype.scrollIntoView=function(){};","w.Element.prototype.scrollIntoView=function(){};for(const k of ['Uint8Array','Uint16Array','Uint32Array','Int8Array','Int16Array','Int32Array','Float32Array','Float64Array','Uint8ClampedArray','ArrayBuffer','DataView'])w[k]=global[k];w.FML_CCLIBS=()=>Promise.resolve([T.THREE,null]);w.FML_CCRENDER=()=>T.renderer;const gb=w.Element.prototype.getBoundingClientRect;w.Element.prototype.getBoundingClientRect=function(){if(this.id==='stageWrap'||this.id==='acv')return {left:0,top:0,width:VW,height:VH};return gb.call(this)};");
eval(src+`const pe=(el,type,x,y,id)=>{const e=new W.MouseEvent(type,{bubbles:true,clientX:x,clientY:y});Object.defineProperty(e,'pointerId',{value:id||1});el.dispatchEvent(e)};
(async()=>{await until(()=>W.FML&&W.FML.GREG);const G0=W.FML.GREG.arrow;log('registered',!!G0,'levels',G0.levels);
 for(const lv of [1,9,20]){G0.start(lv);await until(()=>W.FML.ACG,{max:4000,label:'cube'});await sleep(400);if(D.getElementById('acOk'))click(D.getElementById('acOk'));await sleep(80);T.save('ac_L'+lv+'.png');const A=W.FML.ACG;log('level',lv,'N',A.P.N,'arrows',A.P.paths.length);
  if(lv===1){// tap a blocked arrow, then a free one through the real touch path
   const free=new Set(W.FML.acFreeNow(A.P,A.removed));const blocked=A.P.paths.find(p=>!free.has(p.id));if(blocked){A.tapPiece(blocked.id);await sleep(150);log('blocked tap leaves it in place',!A.removed.has(blocked.id));}
   // find screen position of a free arrow's head and tap the canvas there
   const fid=[...free][0];const pc=A.pieces[fid];const v=new T.THREE.Vector3();pc.grp.children[pc.grp.children.length-1].getWorldPosition(v);v.project(A.cam);const sx=(v.x*.5+.5)*VW,sy=(-v.y*.5+.5)*VH;const cv=D.getElementById('acv');pe(cv,'pointerdown',sx,sy);pe(cv,'pointerup',sx,sy);await sleep(150);log('touch tap on a free arrow removed something',A.removed.size>0);
   // drag rotates
   const q0=A.G.quaternion.clone();pe(cv,'pointerdown',100,300,2);pe(cv,'pointermove',180,330,2);pe(cv,'pointerup',180,330,2);log('drag turned the cube',!A.G.quaternion.equals(q0));await sleep(300);T.save('ac_mid.png')}
  // solve it the way a player would: keep tapping free arrows
  let guard=0;while(A.removed.size<A.P.paths.length&&guard++<500){const f=W.FML.acFreeNow(A.P,A.removed);if(!f.length)break;A.tapPiece(f[0]);await sleep(5)}
  await until(()=>D.getElementById('acA'),{max:4000,label:'win '+lv});log('cleared',lv,'win screen',D.querySelector('#mcard h2').textContent);click(D.getElementById('acA'));await sleep(50)}
 click(D.getElementById('acQuit'));await sleep(40);log('after leave overlay',!!D.getElementById('acw'),'canvas',D.getElementById('acv').style.display);
 log('errors',errors.join('|')||'none');process.exit(0)})().catch(e=>{log('FAIL',e.stack);log(errors.join('|'));process.exit(1)})`);
