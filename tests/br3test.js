const T=require('/home/user/gltest/tscene.js');
T.renderer.toneMapping=T.THREE.ACESFilmicToneMapping;T.renderer.outputColorSpace=T.THREE.SRGBColorSpace;
const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0]
 .replace("w.Element.prototype.scrollIntoView=function(){};","w.Element.prototype.scrollIntoView=function(){};for(const k of ['Uint8Array','Uint16Array','Uint32Array','Int8Array','Int16Array','Int32Array','Float32Array','Float64Array','Uint8ClampedArray','ArrayBuffer','DataView'])w[k]=global[k];w.FML_CCLIBS=()=>Promise.resolve([T.THREE,null]);w.FML_CCRENDER=()=>T.renderer;const gb=w.Element.prototype.getBoundingClientRect;w.Element.prototype.getBoundingClientRect=function(){if(this.id==='stageWrap'||this.id==='set3d')return {left:0,top:0,width:VW,height:VH};return gb.call(this)};");
eval(src+`(async()=>{await until(()=>W.FML&&W.FML.GREG);
 W.FML.GREG.brain.start(4);await until(()=>W.FML.loop&&W.FML.loop.api&&W.FML.loop.api.BR&&D.getElementById('set3d'),{max:4000,label:'set'});const ba=W.FML.loop.api;await sleep(500);T.save('br_start.png');
 log('3d set',!!D.getElementById('set3d'),'host on3d',D.getElementById('brainw').classList.contains('on3d'));
 const q0=ba.BR().qs[0];const wrong=q0.opts.map(o=>String(o.id!=null?o.id:o.t)).find(v=>v!==q0.ans);await ba.answer(wrong);log('wrong answer counted',ba.BR().miss===1);
 for(let i=0;i<5;i++){const q=ba.BR().qs[ba.BR().i];const b=[...D.querySelectorAll('#brainw .opts button')].find(x=>x.dataset.v===q.ans);click(b);await sleep(700);if(i===2)T.save('br_mid.png');if(D.getElementById('bA'))break}
 await sleep(400);T.save('br_end.png');log('win modal',!!D.getElementById('bA'));
 click(D.getElementById('bP'));await sleep(100);log('after leave set3d',!!D.getElementById('set3d'),'brainw',!!D.getElementById('brainw'));
 log('errors',errors.join('|')||'none');process.exit(0)})().catch(e=>{log('FAIL',e.stack);log(errors.join('|'));process.exit(1)})`);