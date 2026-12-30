const T=require('/home/user/gltest/tscene.js');T.renderer.toneMapping=T.THREE.ACESFilmicToneMapping;T.renderer.outputColorSpace=T.THREE.SRGBColorSpace;T.renderer.shadowMap.enabled=true;
const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0].replace("w.Element.prototype.scrollIntoView=function(){};","w.Element.prototype.scrollIntoView=function(){};for(const k of ['Uint8Array','Uint16Array','Uint32Array','Int8Array','Int16Array','Int32Array','Float32Array','Float64Array','Uint8ClampedArray','ArrayBuffer','DataView'])w[k]=global[k];w.FML_CCLIBS=()=>Promise.resolve([T.THREE,null]);w.FML_CCRENDER=()=>T.renderer;const gb=w.Element.prototype.getBoundingClientRect;w.Element.prototype.getBoundingClientRect=function(){if(this.id==='stageWrap')return {left:0,top:0,width:VW,height:VH};return gb.call(this)};");
const LV=+(process.argv[4]||1),TEAM=process.argv[5]==='team',SHOTS=process.argv[6]||'';
eval(src+`(async()=>{await until(()=>W.FML&&W.FML.GREG);const F=W.FML;F.S.tut.uprising=1;if(process.env.UPSTART){F.S.arc=F.S.arc||{};F.S.arc.uprising={stars:{},best:0,coins:0,start:+process.env.UPSTART}}if(TEAM){F.coopStart('uprising',LV);await sleep(50);D.getElementById('coGo').click()}else F.GREG.uprising.start(LV);await until(()=>F.loop&&F.loop.api&&F.loop.api.game,{max:5000});await sleep(60);const g=F.loop.api.game();const G=g.G;

 let f=0,shot=0;
 while(!G.over&&f<60*200){f++;const i1={},gi={};
  // look ahead at the course through the game's own item list
  const its=g.__items||[];
  let tx=G.x;
  const ahead=W.__upItems.filter(it=>!it.done&&G.z-it.z>-1&&G.z-it.z<9).sort((a,b)=>b.z-a.z);
  for(const it of ahead){const dz=G.z-it.z;if(it.t==='gate'){const val=op=>op[0]==='+'?G.count+op[1]:op[0]==='-'?G.count-op[1]:op[0]==='×'?G.count*op[1]:G.count/op[1];tx=val(it.ops[0])>=val(it.ops[1])?-1.6:1.6;break}if(it.t==='pit'){tx=-it.side*1.6;if(dz<1.5&&dz>0)gi.jump=true;break}if((it.t==='bar'||it.t==='saw')&&dz<2.8&&dz>.8){gi.jump=true}if(it.t==='geese'&&dz<3&&G.count<it.alive+5)gi.rally=true}


  i1.tx=tx;if(TEAM){g.update(1/60,[i1,gi])}else{Object.assign(i1,gi);g.update(1/60,[i1,{}])}
  if(f%10===0)g.render();if(SHOTS&&f%180===0&&shot<14){shot++;g.render();T.save('up_'+SHOTS+shot+'.png')}}
 log('level',LV,'team',TEAM,'won',G.won,'count',G.count,'coins',G.coins,'phase',G.phase,'stairs',G.stairs,'boss',G.bossHp,'score',G.score,'sec',Math.round(f/60));
 await sleep(1300);const m=D.querySelector('#modal.on h2');log('end modal',m?m.textContent:'none');F.arcadeHome();await sleep(40);log('cleanup',!D.getElementById('ccw'));log('errors',errors.join('|')||'none');process.exit(0)})().catch(e=>{log('FAIL',e.stack);process.exit(1)})`);
