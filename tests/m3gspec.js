const T=require('/home/user/gltest/tscene.js');T.renderer.toneMapping=T.THREE.ACESFilmicToneMapping;T.renderer.outputColorSpace=T.THREE.SRGBColorSpace;
const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0]
 .replace("w.Element.prototype.scrollIntoView=function(){};","w.Element.prototype.scrollIntoView=function(){};for(const k of ['Uint8Array','Uint16Array','Uint32Array','Int8Array','Int16Array','Int32Array','Float32Array','Float64Array','Uint8ClampedArray','ArrayBuffer','DataView'])w[k]=global[k];w.FML_CCLIBS=()=>Promise.resolve([T.THREE,null]);w.FML_CCRENDER=()=>T.renderer;");
const lv=+(process.argv[4]||1);
eval(src+`(async()=>{await until(()=>W.FML&&W.FML.S);const F=W.FML;
 // the 2D HUD canvas needs a real 2D context to be layered: use node-canvas for the composite shot
 F.m3Play(${lv});await until(()=>F.loop&&F.loop.api&&F.loop.api.G3&&F.loop.api.G3()&&F.loop.api.G3().g3,{max:5000,label:'3d on'});await sleep(300);{const g=F.loop.api.G3().st.g;g[0][0].s='h';g[0][1].s='v';g[0][2].s='b';g[0][3].s='d';g[0][4].s='f'}await sleep(600);T.save('m3g_lv${lv}.png');const G=F.loop.api.G3();log('3d active',!!G.g3,'pieces',G.st.g.flat().filter(Boolean).length);
 const mv=F.M3.findMove(G.st);log('move',JSON.stringify(mv));if(mv){await F.loop.api.swap(mv[0],mv[1]);await sleep(150);T.save('m3g_after${lv}.png')}
 await sleep(400);log('busy',G.busy,'over',G.over,'moves',G.st.moves);
 F.m3Map();await sleep(100);log('after leave canvas',D.getElementById('m3g').style.display);
 log('errors',errors.join('|')||'none');process.exit(0)})().catch(e=>{log('FAIL',e.stack);log(errors.join('|'));process.exit(1)})`);
