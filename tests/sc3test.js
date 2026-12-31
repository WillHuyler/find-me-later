const T=require('./gl/tscene.js');T.renderer.toneMapping=T.THREE.ACESFilmicToneMapping;T.renderer.outputColorSpace=T.THREE.SRGBColorSpace;T.renderer.shadowMap.enabled=true;
const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0].replace("w.Element.prototype.scrollIntoView=function(){};","w.Element.prototype.scrollIntoView=function(){};for(const k of ['Uint8Array','Uint16Array','Uint32Array','Int8Array','Int16Array','Int32Array','Float32Array','Float64Array','Uint8ClampedArray','ArrayBuffer','DataView'])w[k]=global[k];w.FML_CCLIBS=()=>Promise.resolve([T.THREE,null]);w.FML_CCRENDER=()=>T.renderer;const gb=w.Element.prototype.getBoundingClientRect;w.Element.prototype.getBoundingClientRect=function(){if(this.id==='stageWrap')return {left:0,top:0,width:VW,height:VH};return gb.call(this)};");
eval(src+`(async()=>{await until(()=>W.FML&&W.FML.GREG);const F=W.FML;F.S.tut.solc=1;const out={};
 for(const v of ['klondike','spider','freecell','pyramid','tripeaks','golf','yukon','forty','canfield','dad']){F.solcPlay(v,{seed:777});await until(()=>F.loop&&F.loop.api&&F.loop.api.R,{max:5000});await sleep(80);const A=F.loop.api,R=A.R,P=A.P;
  const cards=[...D.querySelectorAll('#scw .ck')];const total=Object.values(P).reduce((a,p)=>a+p.cards.filter(c=>!c.gone).length,0);
  // make a move: use the hint logic
  let moved='none';const m0=A.moves();
  if(R.click){const h=R.hintPairs();if(h){const c=h[0];const pid=P.pyr&&P.pyr.cards.includes(c)?'pyr':P.lay&&P.lay.cards.includes(c)?'lay':'waste';const idx=P[pid].cards.indexOf(c);const el=D.querySelector('#scw .ck[data-id="'+c.id+'"]');const ev=t=>{const e=new W.Event(t,{bubbles:true});e.clientX=parseFloat(el.style.left)+5;e.clientY=parseFloat(el.style.top)+5;e.pointerId=3;el.dispatchEvent(e)};ev('pointerdown');ev('pointerup');moved=(A.moves()>m0||R.sel)?'tap ok':'tap no move'}else moved='no hint'}
  else{const ms=R.moves();if(ms.length){const m=ms[0];const c=P[m.from].cards[m.i];const el=D.querySelector('#scw .ck[data-id="'+c.id+'"]');const ev=t=>{const e=new W.Event(t,{bubbles:true});e.clientX=parseFloat(el.style.left)+5;e.clientY=parseFloat(el.style.top)+5;e.pointerId=3;el.dispatchEvent(e)};ev('pointerdown');ev('pointerup');moved=A.moves()>m0?'tap ok':'tap no move'}else moved='no legal move at start'}
  const before=A.moves();if(P.stock&&P.stock.cards.length){A.stock()}const stockOK=!P.stock||A.moves()>before;A.undo();const undoOK=A.moves()>=before;
  // export positions for a picture
  T.renderer.setSize(VW,VH,false);
  const shot=[...D.querySelectorAll('#scw .ck')].map(e=>({x:parseFloat(e.style.left),y:parseFloat(e.style.top),w:parseFloat(e.style.width),h:parseFloat(e.style.height),z:+e.style.zIndex,dn:e.classList.contains('dn'),red:e.classList.contains('red'),bl:e.classList.contains('blocked'),t:e.querySelector('.tl').textContent})).sort((a,b)=>a.z-b.z);
  const slots=[...D.querySelectorAll('#scw .slot')].map(e=>({x:parseFloat(e.style.left),y:parseFloat(e.style.top),w:parseFloat(e.style.width),h:parseFloat(e.style.height)}));
  // the table: render once
  for(let k=0;k<3;k++)await sleep(20);T.save('sc_'+v+'.png');out[v]={cards:shot,slots};
  log(v.padEnd(9),'cards shown',cards.length,'of',total,'move',moved,'stock',stockOK,'undo',undoOK);
  F.arcadeHome();await sleep(30)}
 fs.writeFileSync(require('path').join(__dirname,'sc_layout.json'),JSON.stringify(out));
 // a win: fill the foundations of klondike to check the end screen
 F.solcPlay('klondike',{seed:1});await until(()=>F.loop&&F.loop.api&&F.loop.api.R,{max:5000});await sleep(40);{const A=F.loop.api,P=A.P;const all=Object.values(P).flatMap(p=>p.cards);for(const p of Object.values(P))p.cards=[];for(let s=0;s<4;s++){P['f'+s].cards=all.filter(c=>c.s===s&&c.r<13).sort((a,b)=>a.r-b.r).map(c=>(c.up=true,c))}const ks=all.filter(c=>c.r===13);ks.forEach((c,i)=>{c.up=true;P['t'+i].cards=[c]});A.render();for(let i=0;i<4;i++)A.click('t'+i,0);await sleep(1800);const m=D.querySelector('#modal.on h2');log('win screen',m?m.textContent:'none','wins',JSON.stringify(F.S.arc.solc.wins))}
 F.closeModal&&F.closeModal();F.arcadeHome();await sleep(30);
 // Dad's table personal settings
 F.solcPlay('dad');await until(()=>F.loop&&F.loop.api&&F.loop.api.R,{max:5000});await sleep(40);D.getElementById('scDad').click();await sleep(30);D.getElementById('dpPl').value='Always one more game';D.querySelector('[data-fe="#1f4a6a"]').click();D.getElementById('dpSave').click();await until(()=>F.loop&&F.loop.api&&F.loop.api.R,{max:5000});await sleep(60);log('dad saved',JSON.stringify(F.S.arc.solc.dad),'hud empty',D.getElementById('schud').textContent==='','hint button',!!D.getElementById('scH'));T.save('sc_dad2.png');
 F.arcadeHome();await sleep(30);log('errors',errors.join('|')||'none');process.exit(0)})().catch(e=>{log('FAIL',e.stack);process.exit(1)})`);
