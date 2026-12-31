const T=require('./gl/tscene.js');T.renderer.toneMapping=T.THREE.ACESFilmicToneMapping;T.renderer.outputColorSpace=T.THREE.SRGBColorSpace;
const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0]
 .replace("w.Element.prototype.scrollIntoView=function(){};","w.Element.prototype.scrollIntoView=function(){};for(const k of ['Uint8Array','Uint16Array','Uint32Array','Int8Array','Int16Array','Int32Array','Float32Array','Float64Array','Uint8ClampedArray','ArrayBuffer','DataView'])w[k]=global[k];w.FML_CCLIBS=()=>Promise.resolve([T.THREE,null]);w.FML_CCRENDER=()=>T.renderer;");
eval(src+`(async()=>{await until(()=>W.FML&&W.FML.GREG);const F=W.FML;F.S.tut.pb=1;F.GREG.pinball.start(3);await until(()=>F.loop&&F.loop.api&&F.loop.api.PB&&F.loop.api.PB().g3,{max:6000,label:'3d'});const A=F.loop.api,P=A.PB();await sleep(300);T.save('pbg1.png');
 A.launch();for(let i=0;i<120;i++){A.step(1/60);if(i%30===0){P.fl.L.on=!P.fl.L.on;P.fl.R.on=!P.fl.R.on}}P.T.bump[0].hit=.3;await sleep(150);T.save('pbg2.png');log('balls',P.balls.length,'score',P.score);
 log('errors',errors.join('|')||'none');process.exit(0)})().catch(e=>{log('FAIL',e.stack);process.exit(1)})`);
