const T=require('/home/user/gltest/tscene.js');
T.renderer.toneMapping=T.THREE.ACESFilmicToneMapping;T.renderer.outputColorSpace=T.THREE.SRGBColorSpace;
const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0]
 .replace("w.Element.prototype.scrollIntoView=function(){};","w.Element.prototype.scrollIntoView=function(){};for(const k of ['Uint8Array','Uint16Array','Uint32Array','Int8Array','Int16Array','Int32Array','Float32Array','Float64Array','Uint8ClampedArray','ArrayBuffer','DataView'])w[k]=global[k];w.FML_CCLIBS=()=>Promise.resolve([T.THREE,null]);w.FML_CCRENDER=()=>T.renderer;const gb=w.Element.prototype.getBoundingClientRect;w.Element.prototype.getBoundingClientRect=function(){if(this.id==='stageWrap'||this.id==='solw'||this.id==='solg3')return {left:0,top:0,width:VW,height:VH};return gb.call(this)};");
eval(src+`(async()=>{await until(()=>W.FML&&W.FML.GREG);W.FML.S.tut.sol=1;
 fs.rmSync('slframes',{recursive:true,force:true});fs.mkdirSync('slframes');let f=0;const snap=async(n)=>{for(let i=0;i<n;i++){await sleep(34);T.save('slframes/f'+String(f++).padStart(4,'0')+'.png')}};W.FML.solPlay(3);await until(()=>W.FML.loop&&W.FML.loop.api&&W.FML.loop.api.SOL().g3,{max:4000,label:'g3'});const sa=W.FML.loop.api;await sleep(400);T.save('sl_start.png');
 const w=D.getElementById('solw');log('3d on',w.classList.contains('g3'),'canvas',!!D.getElementById('solg3'),'cards meshes',Object.keys(sa.SOL().g3.cards).length);
 // a real click on an invisible card element still plays
 let G=sa.SOL().G;let h=W.FML.solHint(G);let tries=0;while(h&&h.where==='s'&&tries++<30){sa.tap(null,'s');G=sa.SOL().G;h=W.FML.solHint(G)}
 if(h){const id=h.where==='w'?G.waste[G.waste.length-1].id:G.t[h.idx][h.ci].id;const m0=G.moves;const el=w.querySelector('.card[data-id="'+id+'"]');click(el);await sleep(300);log('dom tap moved a card',sa.SOL().G.moves>m0)}
 // a bad tap shakes
 const fd=sa.SOL().G.t.find(c=>c.length&&!c[c.length-1].up);
 let guard=0,stuck=0,shot=0;while(!sa.SOL().over&&guard++<600){G=sa.SOL().G;h=W.FML.solHint(G);if(!h)break;const before=JSON.stringify(G);
  if(h.where==='s'){sa.tap(null,'s');stuck++;if(stuck>3*(G.stock.length+G.waste.length+2))break}else{stuck=0;const id=h.where==='w'?G.waste[G.waste.length-1].id:G.t[h.idx][h.ci].id;sa.tap(id)}
  if(guard<70)await snap(3);
  if(JSON.stringify(sa.SOL().G)===before&&h.where!=='s')break;G=sa.SOL().G;if(!G.stock.length&&!G.waste.length&&G.t.every(c=>c.every(x=>x.up))){await sleep(200);T.save('sl_late.png');sa.auto();await snap(20);break}}
 await sleep(300);const g=sa.SOL().G;log('home',g.f.reduce((x,f)=>x+f.length,0),'over',sa.SOL().over);T.save('sl_end.png');
 if(D.getElementById('soP'))click(D.getElementById('soP'));await sleep(100);W.FML.arcadeHome();await sleep(100);log('after leave canvas',!!D.getElementById('solg3'),'solw',!!D.getElementById('solw'));
 log('errors',errors.join('|')||'none');process.exit(0)})().catch(e=>{log('FAIL',e.stack);log(errors.join('|'));process.exit(1)})`);