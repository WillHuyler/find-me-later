const T=require('/home/user/gltest/tscene.js');T.renderer.toneMapping=T.THREE.ACESFilmicToneMapping;T.renderer.outputColorSpace=T.THREE.SRGBColorSpace;T.renderer.shadowMap.enabled=true;
const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0].replace("w.Element.prototype.scrollIntoView=function(){};","w.Element.prototype.scrollIntoView=function(){};for(const k of ['Uint8Array','Uint16Array','Uint32Array','Int8Array','Int16Array','Int32Array','Float32Array','Float64Array','Uint8ClampedArray','ArrayBuffer','DataView'])w[k]=global[k];w.FML_CCLIBS=()=>Promise.resolve([T.THREE,null]);w.FML_CCRENDER=()=>T.renderer;const gb=w.Element.prototype.getBoundingClientRect;w.Element.prototype.getBoundingClientRect=function(){if(this.id==='stageWrap')return {left:0,top:0,width:VW,height:VH};return gb.call(this)};");
eval(src+`(async()=>{await until(()=>W.FML&&W.FML.GREG);const F=W.FML;F.S.tut.town=1;const api=()=>F.loop.api;const $=q=>D.querySelector(q);
 F.GREG.town.start(1);await until(()=>F.loop&&F.loop.api&&F.loop.api.game,{max:5000});await sleep(80);const g=api().game();const TT=api().T();api().step(1/60);
 // a real tap: build a road with the touch layer
 {const [px,py]=g.project(-.5,0,.5);const z=$('#twZ');const ev=(t)=>{const e=new W.Event(t,{bubbles:true});e.clientX=px;e.clientY=py;e.pointerId=3;z.dispatchEvent(e)};ev('pointerdown');ev('pointerup');log('tap built',JSON.stringify(TT.tiles),'coins',TT.coins)}
 TT.coins=5000;const P=(x,z,k)=>{const r=api().place(x,z,k);if(r!=='ok')log('place',x,z,k,r)};
 for(let x=0;x<12;x++){P(x,6,'road')}for(let z=0;z<12;z++)if(z!==6)P(5,z,'road');
 [[0,5],[1,5],[2,5],[3,5],[0,7],[1,7],[2,7],[3,7],[6,3],[6,4],[4,3],[4,4],[4,8],[4,9],[6,8],[6,9],[4,10],[6,10],[4,1],[6,1],[4,2],[6,2],[4,0],[6,0]].forEach(([x,z])=>P(x,z,'house'));
 P(4,5,'cafe');P(6,5,'shop');P(4,7,'home');P(6,7,'club');P(7,5,'aqua');P(7,7,'wheel');P(8,5,'museum');P(8,7,'farm');P(9,5,'shop');P(9,7,'cafe');P(10,5,'park');P(11,5,'park');P(10,7,'flowers');P(11,7,'tree');P(3,12,'pier');P(7,12,'pier');for(let x=0;x<12;x++){P(x,11,'tree')}P(2,2,'park');P(9,2,'park');P(9,9,'flowers');
 for(let i=0;i<240;i++)api().step(1/30);log('pop',F.S.town&&1,'tiles',Object.keys(TT.tiles).length,'goals',Object.keys(TT.goals).join(','),'coins',TT.coins);
 g.rig.dist=17;g.rig.tz=2;g.G.day=.25;api().step(.01);T.save('tw_day.png');g.rig.yaw=.7;g.rig.dist=11;g.rig.tx=1;g.rig.tz=1;api().step(.01);T.save('tw_close.png');g.G.day=.75;g.rig.yaw=0;g.rig.dist=15;api().step(.01);T.save('tw_night.png');
 // drag pans the camera
 {const z=$('#twZ');const tx0=g.rig.tx;const ev=(t,x,y)=>{const e=new W.Event(t,{bubbles:true});e.clientX=x;e.clientY=y;e.pointerId=4;z.dispatchEvent(e)};ev('pointerdown',200,300);ev('pointermove',230,300);ev('pointermove',280,300);ev('pointerup',280,300);log('pan moved',(g.rig.tx-tx0).toFixed(2))}
 F.arcadeHome();await sleep(50);log('saved tiles',Object.keys(F.S.town.tiles).length,'after leave',!!D.getElementById('ccw'));
 F.GREG.town.start(1);await until(()=>F.loop&&F.loop.api&&F.loop.api.game,{max:5000});await sleep(60);log('reloaded tiles',Object.keys(api().T().tiles).length);F.arcadeHome();await sleep(30);
 log('errors',errors.join('|')||'none');process.exit(0)})().catch(e=>{log('FAIL',e.stack);process.exit(1)})`);
