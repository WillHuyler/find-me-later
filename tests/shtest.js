const T=require('/home/user/gltest/tscene.js');T.renderer.toneMapping=T.THREE.ACESFilmicToneMapping;T.renderer.outputColorSpace=T.THREE.SRGBColorSpace;
const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0]
 .replace("w.Element.prototype.scrollIntoView=function(){};","w.Element.prototype.scrollIntoView=function(){};for(const k of ['Uint8Array','Uint16Array','Uint32Array','Int8Array','Int16Array','Int32Array','Float32Array','Float64Array','Uint8ClampedArray','ArrayBuffer','DataView'])w[k]=global[k];w.FML_CCLIBS=()=>Promise.resolve([T.THREE,null]);w.FML_CCRENDER=()=>T.renderer;const gb=w.Element.prototype.getBoundingClientRect;w.Element.prototype.getBoundingClientRect=function(){if(this.id==='stageWrap'||this.id==='s3v')return {left:0,top:0,width:VW,height:VH};return gb.call(this)};");
eval(src+`const pe=(el,type,x,y,id)=>{const e=new W.MouseEvent(type,{bubbles:true,clientX:x,clientY:y});Object.defineProperty(e,'pointerId',{value:id||1});el.dispatchEvent(e)};
(async()=>{await until(()=>W.FML&&W.FML.GREG);const G0=W.FML.GREG.shoot;log('levels',G0.levels);
 G0.start(1);await until(()=>W.FML.SH3,{max:4000,label:'sh3'});await sleep(500);T.save('sh_w1.png');const st=W.FML.loop.api.SH();const P=W.FML.SH3.players;log('wave',st.wave,'foes',st.foes.length,'lives',st.lives);
 // relative drag moves the ship the same way the finger moves
 const cv=D.getElementById('s3v');const x0=P[0].x;pe(cv,'pointerdown',200,500);pe(cv,'pointermove',260,500);pe(cv,'pointerup',260,500);log('drag right moved ship right',P[0].x>x0+1);
 await sleep(1500);log('score after 1.5s of auto-fire',st.score);T.save('sh_fight.png');
 const l=st.lives;W.FML.loop.api.hit();log('hit costs a life',st.lives===l-1);W.FML.loop.api.hit();log('no double hit during blink',st.lives===l-1);
 W.FML.loop.api.clear();await until(()=>$('#sN'),{label:'win'});log('wave 1 cleared, saved',W.FML.S.arcade.shoot);click($('#sN'));await until(()=>W.FML.SH3&&W.FML.SH3.st.wave===2);
 await sleep(200);const s2=W.FML.loop.api.SH();for(let i=0;i<6;i++){W.FML.SH3.players[0].inv=0;s2.shield=0;W.FML.loop.api.hit()}log('lives now',s2.lives,'over',s2.over,'won',s2.won);await until(()=>$('#sA'),{label:'lose'});log('lose screen ok');click($('#sA'));await sleep(200);
 G0.start(5);await until(()=>W.FML.SH3&&W.FML.SH3.st.wave===5);await sleep(1200);const s5=W.FML.loop.api.SH();log('boss wave',s5.boss,'hp',s5.bossHP);T.save('sh_boss.png');W.FML.loop.api.clear();await until(()=>$('#sN'),{label:'boss beaten'});log('boss beaten');click($('#sP'));
 W.FML.coopStart('shoot',2);click($('#coGo'));await until(()=>W.FML.SH3&&W.FML.SH3.players.length===2,{label:'coop'});await sleep(900);T.save('sh_coop.png');log('two ships',W.FML.SH3.players.length);
 // a right-half drag moves the second ship only
 const a0=W.FML.SH3.players[0].x,b0=W.FML.SH3.players[1].x;pe(cv,'pointerdown',300,500,5);pe(cv,'pointermove',260,500,5);pe(cv,'pointerup',260,500,5);log('right thumb flies ship 2 only',W.FML.SH3.players[1].x<b0-.5&&Math.abs(W.FML.SH3.players[0].x-a0)<.01);
 G0.start(11);await until(()=>W.FML.SH3&&W.FML.SH3.st.wave===11);await sleep(300);log('endless foes',W.FML.loop.api.SH().foes.length);
 click($('#s3Q'));await sleep(40);log('after leave overlay',!!D.getElementById('s3w'),'canvas',D.getElementById('s3v').style.display);
 log('errors',errors.join('|')||'none');process.exit(0)})().catch(e=>{log('FAIL',e.stack);log(errors.join('|'));process.exit(1)})`);
