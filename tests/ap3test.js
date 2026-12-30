const T=require('/home/user/gltest/tscene.js');T.renderer.toneMapping=T.THREE.ACESFilmicToneMapping;T.renderer.outputColorSpace=T.THREE.SRGBColorSpace;T.renderer.shadowMap.enabled=true;
const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0].replace("w.Element.prototype.scrollIntoView=function(){};","w.Element.prototype.scrollIntoView=function(){};for(const k of ['Uint8Array','Uint16Array','Uint32Array','Int8Array','Int16Array','Int32Array','Float32Array','Float64Array','Uint8ClampedArray','ArrayBuffer','DataView'])w[k]=global[k];w.FML_CCLIBS=()=>Promise.resolve([T.THREE,null]);w.FML_CCRENDER=()=>T.renderer;const gb=w.Element.prototype.getBoundingClientRect;w.Element.prototype.getBoundingClientRect=function(){if(this.id==='stageWrap')return {left:0,top:0,width:VW,height:VH};return gb.call(this)};");
eval(src+`(async()=>{await until(()=>W.FML&&W.FML.GREG);const F=W.FML;F.S.tut.park=1;F.GREG.park.start(1);await until(()=>F.loop&&F.loop.api&&F.loop.api.game,{max:5000});await sleep(60);const A=F.loop.api,g=A.game(),P=A.P();P.money=20000;
 // a real tap places a path at the gate
 g.render();{const [px,py]=g.project(.5,0,6.5);const z=D.getElementById('apZ');const ev=t=>{const e=new W.Event(t,{bubbles:true});e.clientX=px;e.clientY=py;e.pointerId=5;z.dispatchEvent(e)};ev('pointerdown');ev('pointerup');log('tap built',JSON.stringify(P.tiles))}
 for(let z=13;z>=2;z--)A.place(7,z,'path');for(let x=1;x<13;x++)A.place(x,8,'path');
 const R=(x,z,k)=>{const r=A.place(x,z,k);if(r!=='ok')log('place',x,z,k,r)};R(6,9,'food');R(8,9,'wheel');R(6,7,'carousel');R(8,7,'otter');R(6,11,'club');R(8,11,'resto');R(6,4,'drop');R(8,4,'staff');R(5,8,'tree');R(9,8,'flowers');R(6,12,'bench');
 R(1,2,'station');R(2,8,'tree');
 const add=p=>{const r=g.addPiece(p);if(!r.ok)log('piece',p,r.why)};['S','S','U','U','U','S','D','D','D','R','S','S','O','S','R'].forEach(add);
 // check track continuity
 const pts=(W.FML.apSamples||null);
 const fin=g.autoFinish();log('auto finish',JSON.stringify(fin),'track',P.track.join(''));
 const t=g.test();log('test run ok',t.ok,'stall',t.stall,'maxV',t.maxV&&t.maxV.toFixed(1),'drops',t.drops,'loops',t.loops,'exc',t.exc,'int',t.int);
 for(let i=0;i<300;i++)A.step(1/30);g.rig.dist=17;g.rig.tz=1;g.rig.yaw=.5;A.step(.01);T.save('ap_park.png');g.rig.dist=9;g.rig.tx=-3;g.rig.tz=-2;g.rig.yaw=-.6;A.step(.01);T.save('ap_close.png');
 D.getElementById('apRide').click();log('riding',g.G.riding);let laps=0;for(let i=0;i<60*40&&laps<1;i++){g.update(1/60);for(const e of g.G.events.splice(0))if(e.type==='lap')laps++;if(i===150||i===420)g.render(),T.save('ap_ride'+i+'.png')}log('ride lap done',laps);const st=D.getElementById('apStop');st&&st.click();
 log('money',P.money,'guests',P.guests,'goals',Object.keys(P.goals).join(','),'income/min',Math.round(g.income()*20));
 F.arcadeHome();await sleep(40);F.GREG.park.start(1);await until(()=>F.loop&&F.loop.api&&F.loop.api.game,{max:5000});await sleep(40);log('reloaded track',F.loop.api.P().track.length,'test still ok',F.loop.api.game().test().ok);F.arcadeHome();await sleep(30);
 log('errors',errors.join('|')||'none');process.exit(0)})().catch(e=>{log('FAIL',e.stack);process.exit(1)})`);
