const T=require('/home/user/gltest/tscene.js');T.renderer.toneMapping=T.THREE.ACESFilmicToneMapping;T.renderer.outputColorSpace=T.THREE.SRGBColorSpace;
const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0]
 .replace("w.Element.prototype.scrollIntoView=function(){};","w.Element.prototype.scrollIntoView=function(){};for(const k of ['Uint8Array','Uint16Array','Uint32Array','Int8Array','Int16Array','Int32Array','Float32Array','Float64Array','Uint8ClampedArray','ArrayBuffer','DataView'])w[k]=global[k];w.FML_CCLIBS=()=>Promise.resolve([T.THREE,null]);w.FML_CCRENDER=()=>T.renderer;");
eval(src+`(async()=>{await until(()=>W.FML&&W.FML.GREG);const F=W.FML;F.GREG.stack.start(6);await until(()=>F.loop.api.PF&&F.loop.api.PF().g3,{max:5000,label:'3d'});const A=F.loop.api,P=A.PF();
 for(let i=0;i<5;i++){A.move(i%2?3:-3);A.turn();A.drop();await sleep(30)}await sleep(500);T.save('pfg1.png');
 // fill a row to trigger feathers
 for(let x=0;x<9;x++)P.g[17][x]='#ff4f9a';P.cur.cells=[[0,0]];P.cur.x=9;A.drop();await sleep(250);T.save('pfg2.png');log('rows',P.rows,'3d',!!P.g3);
 click($('#pfX'));await sleep(50);log('after leave',D.getElementById('pfg').style.display);log('errors',errors.join('|')||'none');process.exit(0)})().catch(e=>{log('FAIL',e.stack);process.exit(1)})`);
