const T=require('/home/user/gltest/tscene.js');T.renderer.toneMapping=T.THREE.ACESFilmicToneMapping;T.renderer.outputColorSpace=T.THREE.SRGBColorSpace;
const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0]
 .replace("w.Element.prototype.scrollIntoView=function(){};","w.Element.prototype.scrollIntoView=function(){};for(const k of ['Uint8Array','Uint16Array','Uint32Array','Int8Array','Int16Array','Int32Array','Float32Array','Float64Array','Uint8ClampedArray','ArrayBuffer','DataView'])w[k]=global[k];w.FML_CCLIBS=()=>Promise.resolve([T.THREE,null]);w.FML_CCRENDER=()=>T.renderer;");
const lv=+(process.argv[4]||9);
eval(src+`(async()=>{await until(()=>W.FML&&W.FML.GREG);const F=W.FML;F.S.tut.sub=1;F.GREG.sub.start(${lv});await until(()=>F.loop&&F.loop.api&&F.loop.api.SB&&F.loop.api.SB().g3,{max:6000,label:'3d'});const A=F.loop.api,P=A.SB();await sleep(400);T.save('sbg1.png');
 for(let i=0;i<40;i++)A.step(1/30,{r:true,u:i%3==0});await sleep(200);T.save('sbg2.png');log('sub',Math.round(P.x),Math.round(P.y),'over',P.over);
 log('errors',errors.join('|')||'none');process.exit(0)})().catch(e=>{log('FAIL',e.stack);process.exit(1)})`);
