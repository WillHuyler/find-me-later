const T=require('/home/user/gltest/tscene.js');T.renderer.toneMapping=T.THREE.ACESFilmicToneMapping;T.renderer.outputColorSpace=T.THREE.SRGBColorSpace;T.renderer.shadowMap.enabled=true;
const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0].replace("w.Element.prototype.scrollIntoView=function(){};","w.Element.prototype.scrollIntoView=function(){};for(const k of ['Uint8Array','Uint16Array','Uint32Array','Int8Array','Int16Array','Int32Array','Float32Array','Float64Array','Uint8ClampedArray','ArrayBuffer','DataView'])w[k]=global[k];w.FML_CCLIBS=()=>Promise.resolve([T.THREE,null]);w.FML_CCRENDER=()=>T.renderer;const gb=w.Element.prototype.getBoundingClientRect;w.Element.prototype.getBoundingClientRect=function(){if(this.id==='stageWrap')return {left:0,top:0,width:VW,height:VH};return gb.call(this)};");
const REC=process.env.REC;if(REC){fs.rmSync('/tmp/lfrec',{recursive:true,force:true});fs.mkdirSync('/tmp/lfrec')}let fn=0;
eval(src+`(async()=>{await until(()=>W.FML&&W.FML.GREG);const F=W.FML;F.S.tut.farm=1;const api=()=>F.loop.api;const $=q=>D.querySelector(q);
 const drive=async(tx,tz,max=900,pi=0,film=0)=>{for(let i=0;i<max;i++){const g=api().game();const p=g.players[pi];const dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz);if(d<.35)return true;const inp={x:dx/d,y:-dz/d};api().step(1/30,pi===0?inp:{x:0,y:0},pi===1?inp:{x:0,y:0});if(film&&i%film===0&&REC){T.save('/tmp/lfrec/f'+String(fn++).padStart(4,'0')+'.png')}if(i%40===0)await sleep(1)}return false};
 F.GREG.farm.start(1);await until(()=>F.loop&&F.loop.api&&F.loop.api.game,{max:5000,label:'farm'});await sleep(200);let g=api().game();api().step(.016);T.save('lf_start.png');
 // walk into the west field and mow rows
 await drive(-4,-2,600,0,REC?2:0);for(const [x,z] of [[-4,-12],[-6,-12],[-6,-2],[-8,-2],[-8,-12]]){await drive(x,z,600,0,REC?2:0)}
 g=api().game();log('cut',g.G.cut,'load',g.players[0].load,'cap',g.players[0].cap);T.save('lf_mow.png');
 await drive(11.4,3.4,900,0,REC?2:0);for(let i=0;i<120;i++){api().step(1/30);if(REC&&i%2===0)T.save('/tmp/lfrec/f'+String(fn++).padStart(4,'0')+'.png')}g=api().game();log('after unload coins',g.G.coins,'load',g.players[0].load,'bed',g.G.bed,'delivered',g.G.delivered);T.save('lf_unload.png');
 // keep farming until the truck goes
 let rounds=0;while(!(g.G.orders>0)&&rounds++<6){for(const [x,z] of [[-10,-12],[-10,-2],[-12,-2],[-12,-12],[-3,-12],[-3,-2]]){await drive(x,z,600)}await drive(11.4,3.4,900);for(let i=0;i<90;i++)api().step(1/30);g=api().game()}
 for(let i=0;i<40;i++)api().step(1/30);T.save('lf_truck.png');log('orders',g.G.orders,'coins',g.G.coins,'eggs on ground?',1);
 // run out the clock
 g.G.time=.01;api().step(1/30);await until(()=>$('#lfN')||$('#lfR'),{label:'end modal'});log('end',$('#mcard h2').textContent,'bank',F.S.arc.farm.bank);
 // shop: buy the tractor and the north field
 F.S.arc.farm.bank=600;click($('#lfS'));await sleep(30);[...D.querySelectorAll('#mcard [data-u]')].forEach(b=>{if(b.dataset.u==='tractor'||b.dataset.u==='field'||b.dataset.u==='scythe')click(b)});await sleep(20);for(let k=0;k<3;k++){const b=D.querySelector('#mcard [data-u="scythe"]');if(b&&!b.disabled)click(b);await sleep(10)}log('ups',JSON.stringify(F.S.arc.farm.up),'bank',F.S.arc.farm.bank);click($('#lfShopOk'));await until(()=>F.loop&&F.loop.api&&F.loop.api.game&&F.loop.api.game()!==g,{max:5000});await sleep(150);g=api().game();
 api().step(1/30,{x:0,y:0,tractor:true});log('tractor on',g.players[0].tractor,'cap',g.players[0].cap);for(const [x,z] of [[4,-2],[4,-12],[8,-12],[8,-2],[11,-2],[11,-12]]){await drive(x,z,700,0,REC?2:0)}log('tractor cut',g.G.cut,'load',g.players[0].load);T.save('lf_tractor.png');
 F.arcadeHome();await sleep(60);
 // two players
 F.startCoop&&0;W.FML.S.tut.farm=1;
 log('after leave',!!D.getElementById('ccw'));log('errors',errors.join('|')||'none');process.exit(0)})().catch(e=>{log('FAIL',e.stack);log(errors.join('|'));process.exit(1)})`);
