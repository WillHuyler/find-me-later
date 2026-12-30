const T=require('/home/user/gltest/tscene.js');T.renderer.toneMapping=T.THREE.ACESFilmicToneMapping;T.renderer.outputColorSpace=T.THREE.SRGBColorSpace;T.renderer.shadowMap.enabled=true;
const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0].replace("w.Element.prototype.scrollIntoView=function(){};","w.Element.prototype.scrollIntoView=function(){};for(const k of ['Uint8Array','Uint16Array','Uint32Array','Int8Array','Int16Array','Int32Array','Float32Array','Float64Array','Uint8ClampedArray','ArrayBuffer','DataView'])w[k]=global[k];w.FML_CCLIBS=()=>Promise.resolve([T.THREE,null]);w.FML_CCRENDER=()=>T.renderer;const gb=w.Element.prototype.getBoundingClientRect;w.Element.prototype.getBoundingClientRect=function(){if(this.id==='stageWrap')return {left:0,top:0,width:VW,height:VH};return gb.call(this)};");
const SH=process.argv[4]||'';const N=+(process.argv[5]||9);
eval(src+`(async()=>{await until(()=>W.FML&&W.FML.GREG);const F=W.FML;F.S.tut.pearls=1;F.GREG.pearls.start(1);await until(()=>F.loop&&F.loop.api&&F.loop.api.game,{max:5000});await sleep(60);const A=F.loop.api,g=A.game(),G=g.G,P=F.S.arc.pearls;
 const st=n=>{for(let i=0;i<n;i++)A.step(1/30)};st(40);if(SH)T.save('pe_'+SH+'_basket.png');
 const Tt=D.getElementById('peT');const ev=(t,x,y)=>{const e=new W.Event(t,{bubbles:true});e.pointerId=7;e.clientX=x;e.clientY=y;Tt.dispatchEvent(e)};
 P.sand+=400;let opened=0;
 for(let k=0;k<N;k++){if(!P.basket.length){D.getElementById('peBuy').click();await sleep(20);const b=D.querySelector('[data-pb="'+['rainbow','black','golden','lavender'][k%4]+'"]');b&&b.click();await sleep(20);D.getElementById('pmX')&&D.getElementById('pmX').click()}
  // real tap on an oyster in the basket
  st(20);let picked=null;for(let tries=0;tries<6&&G.phase==='basket';tries++){const o=g.project?null:null;}
  const before=P.basket.length;// find first oyster screen position via the basket children
  const cands=[];for(let x=40;x<390&&G.phase==='basket';x+=25)for(let y=200;y<620&&G.phase==='basket';y+=25){ev('pointerdown',x,y);ev('pointerup',x,y)}
  if(G.phase==='basket'){log('pick failed basket',P.basket.length,'view',G.view);break}st(30);if(SH&&k===0)T.save('pe_'+SH+'_board.png');
  // wiggle along the seam
  let n=0;while(G.phase==='shuck'&&n<200){n++;const a=Math.PI*.15+((n%17)/16)*Math.PI*.7;const p=g.project(Math.cos(a)*.95,.02,Math.sin(a)*1.2,G.oy);if(n===1)ev('pointerdown',p[0],p[1]);ev('pointermove',p[0]+(n%2?8:-8),p[1])}ev('pointerup',0,0);st(30);
  if(SH&&k===0)T.save('pe_'+SH+'_open.png');
  n=0;const c=()=>g.project(0,0,.1,G.oy);let cc=c();ev('pointerdown',cc[0],cc[1]);while(G.phase==='search'&&n<200){n++;cc=c();ev('pointermove',cc[0]+Math.cos(n)*30,cc[1]+Math.sin(n)*20)}ev('pointerup',0,0);st(45);
  if(SH&&k===0)T.save('pe_'+SH+'_reveal.png');
  const card=(D.querySelector('.pecard')||{}).textContent||'';
  D.getElementById('peB').click();st(10);
  while(G.phase==='polish'){const pm=G.pearlObjs[G.cur];const cp=g.project(pm.position.x,pm.position.y,pm.position.z);ev('pointerdown',cp[0]+60,cp[1]);for(let a=0;a<6.28*6;a+=.3)ev('pointermove',cp[0]+Math.cos(a)*60,cp[1]+Math.sin(a)*60);ev('pointerup',0,0);st(3);if(SH&&k===0&&G.cur===0)T.save('pe_'+SH+'_polish.png');D.getElementById('peB').click();st(3)}
  opened++;log('oyster',k+1,G.oyType,'->',card.slice(0,80));D.getElementById('peB').click();st(10)}
 log('opened',opened,'pearls',P.pearls.length,'831',P.pearls.some(p=>p.col==='p831'),'eggs',['pearl831','pearl1662','pearlflamingo','pearltwins'].filter(k=>F.S.eggs[k]).join(','),'luster',P.pearls.map(p=>p.lus).join(''));
 // design a necklace
 D.getElementById('peJew').click();await sleep(20);const boxes=[...D.querySelectorAll('[data-p]')].slice(0,4);for(const b of boxes){b.checked=true;b.onchange();await sleep(5)}const go=D.getElementById('pdGo');go&&go.click();await sleep(30);log('jewels',P.jewels.length,P.jewels[0]&&P.jewels[0].kind,'for',P.jewels[0]&&P.jewels[0].for);st(40);if(SH)T.save('pe_'+SH+'_jewel.png');D.getElementById('pdOk')&&D.getElementById('pdOk').click();st(5);
 D.getElementById('peShop').click();st(60);if(SH)T.save('pe_'+SH+'_shelf.png');
 F.arcadeHome();await sleep(40);log('cleanup',!D.getElementById('ccw'));F.GREG.pearls.start(1);await until(()=>F.loop&&F.loop.api&&F.loop.api.game,{max:5000});log('reload pearls',F.S.arc.pearls.pearls.length,'jewels',F.S.arc.pearls.jewels.length);F.arcadeHome();log('errors',errors.join('|')||'none');process.exit(0)})().catch(e=>{log('FAIL',e.stack);process.exit(1)})`);
