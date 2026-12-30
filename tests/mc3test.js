const T=require('/home/user/gltest/tscene.js');
T.renderer.toneMapping=T.THREE.ACESFilmicToneMapping;T.renderer.outputColorSpace=T.THREE.SRGBColorSpace;
const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0]
 .replace("w.Element.prototype.scrollIntoView=function(){};","w.Element.prototype.scrollIntoView=function(){};for(const k of ['Uint8Array','Uint16Array','Uint32Array','Int8Array','Int16Array','Int32Array','Float32Array','Float64Array','Uint8ClampedArray','ArrayBuffer','DataView'])w[k]=global[k];w.FML_CCLIBS=()=>Promise.resolve([T.THREE,null]);w.FML_CCRENDER=()=>T.renderer;const gb=w.Element.prototype.getBoundingClientRect;w.Element.prototype.getBoundingClientRect=function(){if(this.id==='stageWrap'||this.id==='mcg3')return {left:0,top:0,width:VW,height:VH};return gb.call(this)};");
eval(src+`(async()=>{await until(()=>W.FML&&W.FML.GREG);
 W.FML.GREG.concert.start(8);await until(()=>W.FML.loop&&W.FML.loop.api&&W.FML.loop.api.MC&&W.FML.loop.api.MC().g3,{max:4000,label:'g3'});const ma=W.FML.loop.api;const MC=ma.MC();await sleep(300);T.save('mc_a.png');
 let k=0,shots=0;while(!MC.over&&k++<4000){ma.step(.02);for(const nt of MC.notes){if(!nt.h&&Math.abs(nt.t-MC.t)<.015&&Math.random()<.92)ma.hit(nt.lane)}if(k%200===0&&shots<3){await sleep(60);T.save('mc_'+(shots++)+'.png')}if(k%10===0)await sleep(1)}
 await until(()=>D.getElementById('mA'),{max:4000,label:'end'});log('perfect',MC.perfect,'good',MC.good,'miss',MC.miss,'end',D.querySelector('#mcard h2').textContent);
 // touch thirds still hit lanes
 click(D.getElementById('mA'));await until(()=>W.FML.loop.api.MC().g3,{max:4000});const M2=W.FML.loop.api.MC();log('restart ok',!M2.over);
 click(D.getElementById('mcB'));await sleep(100);log('after leave',!!D.getElementById('mcg3'));log('errors',errors.join('|')||'none');process.exit(0)})().catch(e=>{log('FAIL',e.stack);log(errors.join('|'));process.exit(1)})`);