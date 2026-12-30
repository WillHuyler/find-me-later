const T=require('/home/user/gltest/tscene.js');T.renderer.toneMapping=T.THREE.ACESFilmicToneMapping;T.renderer.outputColorSpace=T.THREE.SRGBColorSpace;
const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0].replace("w.Element.prototype.scrollIntoView=function(){};","w.Element.prototype.scrollIntoView=function(){};for(const k of ['Uint8Array','Uint16Array','Uint32Array','Int8Array','Int16Array','Int32Array','Float32Array','Float64Array','Uint8ClampedArray','ArrayBuffer','DataView'])w[k]=global[k];w.FML_CCLIBS=()=>Promise.resolve([T.THREE,null]);w.FML_CCRENDER=()=>T.renderer;");const H=require('./m1h.js');let SN=0;const snap=n=>T.save('m1g3_'+(SN++)+'_'+n+'.png');
fs.rmSync('/tmp/m1rec',{recursive:true,force:true});fs.mkdirSync('/tmp/m1rec');let fn=0;const fr=()=>T.save('/tmp/m1rec/f'+String(fn++).padStart(4,'0')+'.png');
eval(src+`(async()=>{await until(()=>$('#tPick'));await sleep(60);const F=W.FML;`+H+`
 const film=async(n,dt=.033)=>{for(let i=0;i<n;i++){if(dlg()&&!D.querySelectorAll('#engDlg .dc button').length)await clear();api().step(dt);await sleep(25);fr()}};
 F.m1Play({skipIntro:1});await sleep(30);await clear();await until(()=>D.getElementById('m1g3'),{max:4000});await sleep(150);
 await film(10);api().walk('biscuit');await film(45);await clear();
 be('kat');api().go(7,6);await film(45);
 api().enter(1);await film(8);be('will');api().go(5,5);await film(40);
 api().enter(2);await film(8);api().go(5,9);await film(30);
 api().enter(3);await film(8);api().go(5,4);await film(35);
 log('frames',fn);process.exit(0)})().catch(e=>{log('FAIL',e.stack);process.exit(1)})`);
