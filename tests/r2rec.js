const T=require('/home/user/gltest/tscene.js');
T.renderer.toneMapping=T.THREE.ACESFilmicToneMapping;T.renderer.outputColorSpace=T.THREE.SRGBColorSpace;
const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0]
 .replace("w.Element.prototype.scrollIntoView=function(){};","w.Element.prototype.scrollIntoView=function(){};for(const k of ['Uint8Array','Uint16Array','Uint32Array','Int8Array','Int16Array','Int32Array','Float32Array','Float64Array','Uint8ClampedArray','ArrayBuffer','DataView'])w[k]=global[k];w.FML_CCLIBS=()=>Promise.resolve([T.THREE,null]);w.FML_CCRENDER=()=>T.renderer;const gb=w.Element.prototype.getBoundingClientRect;w.Element.prototype.getBoundingClientRect=function(){if(this.id==='stageWrap'||this.id==='r2g3')return {left:0,top:0,width:VW,height:VH};return gb.call(this)};");
eval(src+`(async()=>{await until(()=>W.FML&&W.FML.GREG);fs.rmSync('r2frames',{recursive:true,force:true});fs.mkdirSync('r2frames');let f=0;const snap=async(n)=>{for(let i=0;i<n;i++){await sleep(34);T.save('r2frames/f'+String(f++).padStart(4,'0')+'.png')}};
 for(const lv of [7]){W.FML.GREG.route.start(lv);await until(()=>W.FML.loop&&W.FML.loop.api&&W.FML.loop.api.R2&&W.FML.loop.api.R2().g3,{max:4000,label:'g3'});const ra=W.FML.loop.api;const R2=ra.R2();await sleep(250);
  let k=0,shot=0;while(!R2.over&&k++<6000){if(R2.detour){ra.choose(true);await sleep(20)}ra.step(.03);
   const cy=(R2.H||520)-110;const need=W.FML.loop.api.R2()&&Object.keys(R2.order).filter(f=>(R2.got[f]|0)<R2.order[f]);
   const score=[0,0,0];for(const o of R2.objs){if(o.hit)continue;const d=cy-o.y;if(d<0||d>260)continue;const l=Math.round(o.lane);if(o.k==='cone'||o.k==='car')score[l]-=10;if(o.k==='food'&&need.includes(o.f))score[l]+=4}
   let best=R2.lane;for(const l of [R2.lane,0,1,2])if(score[l]>score[best])best=l;if(best!==R2.lane)ra.lane(Math.sign(best-R2.lane));
   if(k>40&&k<400&&k%2===0)await snap(1);if(k%20===0)await sleep(1)}
  await until(()=>D.getElementById('rA'),{max:4000,label:'end '+lv});log('route',lv,R2.weather,'hits',R2.hits,'got',JSON.stringify(R2.got),'end',D.querySelector('#mcard h2').textContent);click(D.getElementById('rP'));await sleep(80)}
 log('after leave',!!D.getElementById('r2g3'));log('errors',errors.join('|')||'none');process.exit(0)})().catch(e=>{log('FAIL',e.stack);log(errors.join('|'));process.exit(1)})`);