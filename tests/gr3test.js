const T=require('/home/user/gltest/tscene.js');T.renderer.toneMapping=T.THREE.ACESFilmicToneMapping;T.renderer.outputColorSpace=T.THREE.SRGBColorSpace;T.renderer.shadowMap.enabled=true;
const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0].replace("w.Element.prototype.scrollIntoView=function(){};","w.Element.prototype.scrollIntoView=function(){};for(const k of ['Uint8Array','Uint16Array','Uint32Array','Int8Array','Int16Array','Int32Array','Float32Array','Float64Array','Uint8ClampedArray','ArrayBuffer','DataView'])w[k]=global[k];w.FML_CCLIBS=()=>Promise.resolve([T.THREE,null]);w.FML_CCRENDER=()=>T.renderer;const gb=w.Element.prototype.getBoundingClientRect;w.Element.prototype.getBoundingClientRect=function(){if(this.id==='stageWrap')return {left:0,top:0,width:VW,height:VH};return gb.call(this)};");
const LV=+(process.argv[4]||1),TEAM=process.argv[5]==='team',SHOTS=process.argv[6]||'';
eval(src+`(async()=>{await until(()=>W.FML&&W.FML.GREG);const F=W.FML;F.S.tut.gulf=1;if(TEAM){F.coopStart('gulf',LV);await sleep(50);D.getElementById('coGo').click()}else F.GREG.gulf.start(LV);await until(()=>F.loop&&F.loop.api&&F.loop.api.game,{max:5000});await sleep(60);const g=F.loop.api.game();const G=g.G,P=g.P;
 const lanes=[-3.9,-1.3,1.3,3.9];let f=0,shot=0;let tgtLane=1.3;
 while(!G.over&&f<60*260){f++;
  // threats ahead
  const thr=[];for(const c of g.cars){if(c.state==='dead')continue;const dz=P.z-c.z;if(dz>-2&&dz<40)thr.push({x:c.x,dz,w:c.mesh.userData.W,v:c.v})}for(const o of g.obs){if(o.kind==='oil')continue;const dz=P.z-o.z;if(dz>-2&&dz<34)thr.push({x:o.x,dz,w:o.kind==='crate'?-1:1.2,crate:o.kind==='crate'})}
  let best=tgtLane,bs=-1e9;for(const ln of lanes){let s=-Math.abs(ln-P.x)*.6;for(const t of thr){if(Math.abs(t.x-ln)<(t.crate?1.2:(t.w/2+1.3))){s+=t.crate?6:-(60-t.dz)}}if(ln===tgtLane)s+=3;if(s>bs){bs=s;best=ln}}tgtLane=best;
  const dx=tgtLane-P.x;const i1={x:Math.max(-1,Math.min(1,dx*1.5)),y:1};
  const close=thr.some(t=>!t.crate&&Math.abs(t.x-P.x)<(t.w/2+1)&&t.dz<10&&t.dz>0);if(close)i1.y=-1;
  const gi={ballHeld:true};for(const c of g.cars){if(c.kind==='ram'&&c.state!=='dead'){const dz=c.z-P.z;if(dz>3&&dz<18){gi.oil=true;if(dz<8)gi.smoke=true}}}
  if(TEAM)F.loop.api.game().update(1/60,[i1,gi]);else{Object.assign(i1,gi);g.update(1/60,[i1,{}])}
  if(f%10===0){g.render()}
  if(SHOTS&&f%150===0&&shot<14){shot++;g.render();T.save('gr_'+SHOTS+shot+'.png')}
 }
 log('level',LV,'team',TEAM,'won',G.won,'over',G.over,'dist',Math.round(G.dist),'hp',G.hp,'kills',G.kills,'score',Math.round(G.score),'time left',Math.round(G.time),'sec',Math.round(f/60));
 await sleep(1300);const m=D.querySelector('#modal.on h2');log('end modal',m?m.textContent:'none');F.arcadeHome();await sleep(40);log('cleanup',!D.getElementById('ccw'));log('errors',errors.join('|')||'none');process.exit(0)})().catch(e=>{log('FAIL',e.stack);process.exit(1)})`);
