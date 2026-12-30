const T=require('/home/user/gltest/tscene.js');
T.renderer.toneMapping=T.THREE.ACESFilmicToneMapping;T.renderer.outputColorSpace=T.THREE.SRGBColorSpace;
const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0]
 .replace("w.Element.prototype.scrollIntoView=function(){};","w.Element.prototype.scrollIntoView=function(){};for(const k of ['Uint8Array','Uint16Array','Uint32Array','Int8Array','Int16Array','Int32Array','Float32Array','Float64Array','Uint8ClampedArray','ArrayBuffer','DataView'])w[k]=global[k];w.FML_CCLIBS=()=>Promise.resolve([T.THREE,null]);w.FML_CCRENDER=()=>T.renderer;const gb=w.Element.prototype.getBoundingClientRect;w.Element.prototype.getBoundingClientRect=function(){if(this.id==='stageWrap'||this.id==='acv')return {left:0,top:0,width:VW,height:VH};return gb.call(this)};");
eval(src+`const pe=(el,type,x,y,id)=>{const e=new W.MouseEvent(type,{bubbles:true,clientX:x,clientY:y});Object.defineProperty(e,'pointerId',{value:id||1});el.dispatchEvent(e)};
(async()=>{await until(()=>W.FML&&W.FML.GREG);fs.rmSync('acframes',{recursive:true,force:true});fs.mkdirSync('acframes');let f=0;const snap=async(n)=>{for(let i=0;i<n;i++){await sleep(34);T.save('acframes/f'+String(f++).padStart(4,'0')+'.png')}};
 W.FML.S.tut.arrow=1;W.FML.GREG.arrow.start(6);await until(()=>W.FML.ACG,{max:4000});const A=W.FML.ACG;await snap(30);
 const cv=D.getElementById('acv');pe(cv,'pointerdown',120,300,3);for(let k=0;k<20;k++){pe(cv,'pointermove',120+k*6,300+k*1.5,3);await snap(1)}pe(cv,'pointerup',240,330,3);
 const blocked=A.P.paths.find(p=>!W.FML.acFreeNow(A.P,A.removed).includes(p.id));if(blocked){A.tapPiece(blocked.id);await snap(14)}
 document_x=0;while(A.removed.size<A.P.paths.length){const fr=W.FML.acFreeNow(A.P,A.removed);if(!fr.length)break;A.tapPiece(fr[0]);await snap(7)}
 await snap(24);log('frames',f);process.exit(0)})().catch(e=>{log('FAIL',e.stack);process.exit(1)})`);