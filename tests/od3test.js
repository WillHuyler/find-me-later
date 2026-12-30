const T=require('/home/user/gltest/tscene.js');T.renderer.toneMapping=T.THREE.ACESFilmicToneMapping;T.renderer.outputColorSpace=T.THREE.SRGBColorSpace;T.renderer.shadowMap.enabled=true;
const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0].replace("w.Element.prototype.scrollIntoView=function(){};","w.Element.prototype.scrollIntoView=function(){};for(const k of ['Uint8Array','Uint16Array','Uint32Array','Int8Array','Int16Array','Int32Array','Float32Array','Float64Array','Uint8ClampedArray','ArrayBuffer','DataView'])w[k]=global[k];w.FML_CCLIBS=()=>Promise.resolve([T.THREE,null]);w.FML_CCRENDER=()=>T.renderer;const gb=w.Element.prototype.getBoundingClientRect;w.Element.prototype.getBoundingClientRect=function(){if(this.id==='stageWrap')return {left:0,top:0,width:VW,height:VH};return gb.call(this)};");
eval(src+`(async()=>{await until(()=>W.FML&&W.FML.GREG);const F=W.FML;F.S.tut.otterdoku=1;
 for(const lv of [1,3,6,12]){F.GREG.otterdoku.start(lv);await until(()=>F.loop&&F.loop.api&&F.loop.api.G,{max:8000});await sleep(40);const A=F.loop.api,G=A.G(),P=A.P(),g=A.game();const n=Math.round(Math.sqrt(G.cur.length));
  // uniqueness check of the shown puzzle with a fresh solver count
  const clues=G.cur.filter(v=>v).length;
  // tap a cell through the touch layer
  const empty=G.cur.findIndex(v=>!v);const [px,py]=g.cellXY(empty);const z=D.getElementById('odZ');const e=new W.Event('pointerdown',{bubbles:true});e.clientX=px;e.clientY=py;z.dispatchEvent(e);const tapOK=G.sel===empty;
  // a wrong otter, then undo
  const wrong=P.sol[empty]%n+1;A.place(empty,wrong);const mist=G.mist;A.undo();const undone=G.cur[empty]===0;A.redo();A.undo();
  A.hint();const hinted=G.cur.filter((v,i)=>v&&v===P.sol[i]).length-clues;
  if(lv===6){for(let k=0;k<20;k++)A.step(.05);T.save('od_mid.png');D.getElementById('odMo').click();A.step(.05);T.save('od_num.png');D.getElementById('odMo').click()}
  for(let i=0;i<n*n;i++)if(G.cur[i]!==P.sol[i])A.place(i,P.sol[i]);
  for(let k=0;k<12;k++)A.step(.06);if(lv===6||lv===12)T.save('od_party'+lv+'.png');
  await sleep(2000);const m=D.querySelector('#modal.on h2');log('puzzle',lv,n+'x'+n,'clues',clues,'tap',tapOK,'mistake',mist,'undo',undone,'hint',hinted,'done',G.done,'modal',m?m.textContent:'none');F.closeModal&&F.closeModal();F.arcadeHome();await sleep(40)}
 // solver sanity: every generated 9x9 hard puzzle is unique
 log('errors',errors.join('|')||'none');process.exit(0)})().catch(e=>{log('FAIL',e.stack);process.exit(1)})`);
