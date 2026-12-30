// City Chaos inside the real game page: local Three.js + headless WebGL in place of the CDN and the phone's GPU
const T=require('/home/user/gltest/tscene.js');const CANNON=require('/home/user/gltest/node_modules/cannon-es');
T.renderer.toneMapping=T.THREE.ACESFilmicToneMapping;T.renderer.outputColorSpace=T.THREE.SRGBColorSpace;T.renderer.shadowMap.enabled=true;
const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0]
 .replace("w.Element.prototype.scrollIntoView=function(){};","w.Element.prototype.scrollIntoView=function(){};for(const k of ['Uint8Array','Uint16Array','Uint32Array','Int8Array','Int16Array','Int32Array','Float32Array','Float64Array','Uint8ClampedArray','ArrayBuffer','DataView'])w[k]=global[k];w.FML_CCLIBS=()=>Promise.resolve([T.THREE,CANNON]);w.FML_CCRENDER=()=>T.renderer;const gb=w.Element.prototype.getBoundingClientRect;w.Element.prototype.getBoundingClientRect=function(){if(this.id==='stageWrap')return {left:0,top:0,width:VW,height:VH};return gb.call(this)};");
const pe0=(W,el,type,x,y)=>{const e=new W.MouseEvent(type,{bubbles:true,clientX:x,clientY:y});Object.defineProperty(e,'pointerId',{value:1});el.dispatchEvent(e)};
eval(src+`const pe=(el,t,x,y)=>pe0(W,el,t,x,y);(async()=>{await until(()=>W.FML&&W.FML.GREG);const G0=W.FML.GREG.city;log('registered',!!G0,'levels',G0.levels);
 G0.start(1);await until(()=>D.getElementById('ccS'),{max:4000,label:'hud'});await sleep(450);log('hud up, first-time how-to shown',!!D.querySelector('#modal.on'));
 if(D.getElementById('ccOk'))click(D.getElementById('ccOk'));await sleep(60);T.save('ccg_start.png');
 const pad=D.getElementById('ccZ1'),X=D.getElementById('ccX1'),J=D.getElementById('ccJ1');
 // walk right with the pad
 pe(pad,'pointerdown',0,0);pe(pad,'pointermove',60,0);await sleep(1600);T.save('ccg_walk.png');
 for(let i=0;i<5;i++){pe(X,'pointerdown',0,0);pe(X,'pointerup',0,0);await sleep(260)}
 pe(pad,'pointerup',0,0);log('context button says',J.textContent);pe(J,'pointerdown',0,0);pe(J,'pointerup',0,0);await sleep(200);log('after Climb tap mode',W.FML_CC&&0||'?');pe(pad,'pointerdown',0,0);pe(pad,'pointermove',0,-60);await sleep(1500);T.save('ccg_climb.png');log('button while climbing',J.textContent);pe(pad,'pointerup',0,0);
 for(let i=0;i<4;i++){pe(X,'pointerdown',0,0);pe(X,'pointerup',0,0);await sleep(260)}
 const s=D.getElementById('ccS').textContent,b=D.getElementById('ccB').textContent,t=D.getElementById('ccT').textContent;log('hud score',s,'| buildings',b,'| time',t,'| popups seen',D.querySelectorAll('#ccw .pop').length>=0);
 // a menu blocks the game: open How to play and check the clock stops
 click(D.getElementById('ccHow'));const t1=D.getElementById('ccT').textContent;await sleep(1200);log('clock paused under menu',D.getElementById('ccT').textContent===t1);click(D.getElementById('ccOk'));
 // leaving cleans up
 click(D.getElementById('ccQuit'));await sleep(50);log('after leave: overlay',!!D.getElementById('ccw'),'canvas shown',D.getElementById('ccv')&&D.getElementById('ccv').style.display);
 // team mode
 W.FML.coopStart('city',1);click(D.getElementById('coGo'));await until(()=>D.getElementById('ccP2'),{label:'team'});log('team pads',!!D.getElementById('ccP1'),!!D.getElementById('ccP2'));await sleep(600);T.save('ccg_team.png');
 click(D.getElementById('ccQuit'));await sleep(30);
 log('errors',errors.join('|')||'none');process.exit(0)})().catch(e=>{log('FAIL',e.stack);log(errors.join('|'));process.exit(1)})`);
