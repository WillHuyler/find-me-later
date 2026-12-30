const T=require('/home/user/gltest/tscene.js');T.renderer.toneMapping=T.THREE.ACESFilmicToneMapping;T.renderer.outputColorSpace=T.THREE.SRGBColorSpace;T.renderer.shadowMap.enabled=true;
const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0].replace("w.Element.prototype.scrollIntoView=function(){};","w.Element.prototype.scrollIntoView=function(){};for(const k of ['Uint8Array','Uint16Array','Uint32Array','Int8Array','Int16Array','Int32Array','Float32Array','Float64Array','Uint8ClampedArray','ArrayBuffer','DataView'])w[k]=global[k];w.FML_CCLIBS=()=>Promise.resolve([T.THREE,null]);w.FML_CCRENDER=()=>T.renderer;const gb=w.Element.prototype.getBoundingClientRect;w.Element.prototype.getBoundingClientRect=function(){if(this.id==='stageWrap')return {left:0,top:0,width:VW,height:VH};return gb.call(this)};");
const LV=+(process.argv[4]||1),TEAM=process.argv[5]==='team',SHOTS=process.argv[6]||'';
eval(src+`(async()=>{await until(()=>W.FML&&W.FML.GREG);const F=W.FML;F.S.tut.fishing=1;if(TEAM){F.coopStart('fishing',LV);await sleep(50);D.getElementById('coGo').click()}else F.GREG.fishing.start(LV);await until(()=>F.loop&&F.loop.api&&F.loop.api.game,{max:5000});await sleep(60);const A=F.loop.api,g=A.game(),G=g.G;
 // a real press on the cast button
 {const B=D.getElementById('fiB');const ev=t=>{const e=new W.Event(t,{bubbles:true});e.pointerId=2;B.dispatchEvent(e)};ev('pointerdown');log('press phase',G.phase);ev('pointerup')}
 let f=0,shot=0,hold=false,snaps=0,slacks=0,missed=0,bites=0,shotAt={};
 while(!G.over&&f<60*230){f++;const P=G.phase;
  if(P==='drill'){g.input('press')}
  if(P==='aim'){g.input('aim',(Math.sin(f*.01))*.4);g.input('press');hold=true}
  if(P==='charge'&&G.power>.65){hold=false;g.input('release')}
  if(P==='wait'&&G.bite>0&&G.bite<.6){g.input('press');bites++}
  if(P==='fight'){if(G.tension<.6)hold=true;else if(G.tension>.78)hold=false}
  if(P==='land'&&TEAM&&G.netWin<1.2)g.land();
  const n0=G.events.length;g.update(1/60,{hold});for(const e of G.events.slice(n0)){if(e.type==='snap')snaps++;if(e.type==='slack')slacks++;if(e.type==='missed')missed++}
  if(f%20===0)g.render();
  if(SHOTS){for(const ph of ['charge','wait','fight','show']){if(P===ph&&!shotAt[ph]&&(ph!=='wait'||G.waitT>1.5)&&(ph!=='fight'||G.tension>.4)){shotAt[ph]=1;g.render();T.save('fi_'+SHOTS+'_'+ph+'.png')}}}}
 log('spot',LV,'team',TEAM,'fish',G.catch.length,'lb',G.total.toFixed(1),'snaps',snaps,'slack',slacks,'missed',missed,'over',G.over,'species',G.catch.map(c=>c.sp).join(','));
 await sleep(1300);const m=D.querySelector('#modal.on h2');log('end modal',m?m.textContent:'none','journal',Object.keys(F.S.arc.fishing.caught).length,'coins',F.S.arc.fishing.coins);F.arcadeHome();await sleep(40);log('cleanup',!D.getElementById('ccw'));log('errors',errors.join('|')||'none');process.exit(0)})().catch(e=>{log('FAIL',e.stack);process.exit(1)})`);
