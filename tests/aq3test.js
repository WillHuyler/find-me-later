const T=require('/home/user/gltest/tscene.js');T.renderer.toneMapping=T.THREE.ACESFilmicToneMapping;T.renderer.outputColorSpace=T.THREE.SRGBColorSpace;T.renderer.shadowMap.enabled=true;
const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0].replace("w.Element.prototype.scrollIntoView=function(){};","w.Element.prototype.scrollIntoView=function(){};for(const k of ['Uint8Array','Uint16Array','Uint32Array','Int8Array','Int16Array','Int32Array','Float32Array','Float64Array','Uint8ClampedArray','ArrayBuffer','DataView'])w[k]=global[k];w.FML_CCLIBS=()=>Promise.resolve([T.THREE,null]);w.FML_CCRENDER=()=>T.renderer;const gb=w.Element.prototype.getBoundingClientRect;w.Element.prototype.getBoundingClientRect=function(){if(this.id==='stageWrap')return {left:0,top:0,width:VW,height:VH};return gb.call(this)};");
const LV=+(process.argv[4]||1),SH=process.argv[5]||'';
eval(src+`(async()=>{await until(()=>W.FML&&W.FML.GREG);const F=W.FML;F.S.tut.aquarium=1;F.S.arc=F.S.arc||{};F.S.arc.fishing={caught:{bluegill:1,bass:3,redfish:5},coins:0,gear:{rod:0,reel:0,line:0,lure:0},stars:{},best:{},retreat:{}};F.GREG.aquarium.start(LV);await until(()=>F.loop&&F.loop.api&&F.loop.api.game,{max:5000});await sleep(60);const A=F.loop.api,g=A.game(),G=g.G;log('fish',g.fish.length,'decor',Object.keys(g.decor).join(','));
 for(let i=0;i<60;i++)A.step(1/30);
 // a real tap on the water
 const Tt=D.getElementById('aqT');const tp=(x,y)=>{for(const t of ['pointerdown','pointerup']){const e=new W.Event(t,{bubbles:true});e.pointerId=3;e.clientX=x;e.clientY=y;Tt.dispatchEvent(e)}};
 tp(195,120);let fl=0;for(let i=0;i<200;i++){A.step(1/30)}log('after tap feed, eaten',G.eaten,'shells',F.S.arc.aquarium.shells);
 for(let k=0;k<6;k++){D.getElementById('aqFeed').click();for(let i=0;i<180;i++)A.step(1/30)}log('fed total',G.st.fed,'eaten',G.eaten);
 // tap a fish
 const o=g.fish[0];const p=g.project(o.x,o.y,o.z);tp(p[0],p[1]);A.step(1/30);log('card',(D.querySelector('.aqcard')||{}).textContent||'none');
 // visitor appears in test mode after 6s
 let vis=false;for(let i=0;i<4000&&!vis;i++){A.step(1/30);if(G.visit)vis=true}log('visitor',vis);if(vis){for(let i=0;i<90;i++)A.step(1/30);const vp=g.project(0,0,0);}
 if(SH){A.step(1/30);T.save('aq_'+SH+'.png')}
 // shop: buy a fish and decor, welcome a lake friend
 D.getElementById('aqShop').click();await sleep(30);const af=D.querySelector('[data-af]:not([data-af="tetra"]):not([data-af="clown"])');const before=g.fish.length;F.S.arc.aquarium.shells+=500;D.getElementById('asX').click();D.getElementById('aqShop').click();await sleep(30);D.querySelector('[data-ad="chest"]')&&D.querySelector('[data-ad="chest"]').click();await sleep(200);await until(()=>F.loop.api.game&&F.loop.api.game()!==g,{max:3000});
 const g2=F.loop.api.game();log('chest placed',!!g2.decor.chest);await sleep(100);const al=D.querySelector('[data-al]');log('lake friend offered',!!al);if(al){al.click();await sleep(200)}const g3=F.loop.api.game();log('fish now',g3.fish.length,'lake goal',F.S.arc.aquarium.st.lake);D.getElementById('asX')&&D.getElementById('asX').click();
 for(let i=0;i<10;i++)F.loop.api.step(1/30);const c=g3.decor.chest.position;const cp=g3.project(c.x,c.y+.2,c.z);const T2=D.getElementById('aqT');for(const t of ['pointerdown','pointerup']){const e=new W.Event(t,{bubbles:true});e.pointerId=4;e.clientX=cp[0];e.clientY=cp[1];T2.dispatchEvent(e)}F.loop.api.step(1/30);log('chest opened',F.S.arc.aquarium.st.chest,'egg',!!F.S.eggs.aq831);
 log('goals',Object.keys(F.S.arc.aquarium.goals).join(','));
 F.arcadeHome();await sleep(40);log('cleanup',!D.getElementById('ccw'));F.GREG.aquarium.start(LV);await until(()=>F.loop&&F.loop.api&&F.loop.api.game,{max:5000});log('reload fish',F.loop.api.game().fish.length,'decor',Object.keys(F.loop.api.game().decor).join(','));F.arcadeHome();
 log('errors',errors.join('|')||'none');process.exit(0)})().catch(e=>{log('FAIL',e.stack);process.exit(1)})`);
