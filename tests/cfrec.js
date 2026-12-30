const T=require('/home/user/gltest/tscene.js');
T.renderer.toneMapping=T.THREE.ACESFilmicToneMapping;T.renderer.outputColorSpace=T.THREE.SRGBColorSpace;
const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0]
 .replace("w.Element.prototype.scrollIntoView=function(){};","w.Element.prototype.scrollIntoView=function(){};for(const k of ['Uint8Array','Uint16Array','Uint32Array','Int8Array','Int16Array','Int32Array','Float32Array','Float64Array','Uint8ClampedArray','ArrayBuffer','DataView'])w[k]=global[k];w.FML_CCLIBS=()=>Promise.resolve([T.THREE,null]);w.FML_CCRENDER=()=>T.renderer;const gb=w.Element.prototype.getBoundingClientRect;w.Element.prototype.getBoundingClientRect=function(){if(this.id==='stageWrap'||this.id==='set3d')return {left:0,top:0,width:VW,height:VH};return gb.call(this)};");
eval(src+`(async()=>{await until(()=>W.FML&&W.FML.GREG);const F=W.FML;F.S.tut.cafe=1;fs.rmSync('cfframes',{recursive:true,force:true});fs.mkdirSync('cfframes');let f=0;const snap=async(n)=>{for(let i=0;i<n;i++){await sleep(34);T.save('cfframes/f'+String(f++).padStart(4,'0')+'.png')}};
 for(const lv of [18]) {F.GREG.cafe.start(lv);await until(()=>D.getElementById('set3d')&&F.loop.api.CF,{max:4000,label:'set'});const ca=F.loop.api;const CF=ca.CF();await sleep(200);let k=0,shot=0;
  while(!CF.over&&k++<3000){ca.tick(.1);
   // serve anyone we can
   CF.cust.forEach((c,i)=>{const need=c.order.filter((o,j)=>!c.got.includes(j));if(need.some(o=>CF.tray.includes(o)))ca.serve(i)});
   const want=[];CF.cust.forEach(c=>c.order.forEach((o,j)=>{if(!c.got.includes(j))want.push(o)}));
   CF.stations.forEach((s,i)=>{const inTray=CF.tray.filter(x=>x===s.item).length,need=want.filter(x=>x===s.item).length;if(s.burnt){ca.station(i);return}if(need>inTray&&CF.tray.length<4){if(s.ready||W.FML.loop&&s.prog<0&&false)ca.station(i);else if(s.prog<0)ca.station(i);else if(s.ready)ca.station(i)}});
   if(CF.bed)CF.noise=Math.max(0,CF.noise-2);
   if(k<300)await snap(1);else break}
  await sleep(150);log('level',lv,'coins',CF.coins,'goal',CF.goal,'served',CF.served,'modal',D.querySelector('#mcard h2')&&D.querySelector('#mcard h2').textContent,'set3d got',W.FML&&1);if(D.getElementById('modal').classList.contains('on')){const b=[...D.querySelectorAll('#mcard button')].pop();click(b);await sleep(60)}}
 F.arcadeHome();await sleep(100);log('after leave',!!D.getElementById('set3d'));log('errors',errors.join('|')||'none');process.exit(0)})().catch(e=>{log('FAIL',e.stack);log(errors.join('|'));process.exit(1)})`);