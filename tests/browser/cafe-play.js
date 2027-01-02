// Kat-amisu Café: plays whole shifts to the results screen with the real buttons' code, faster than real time, then leaves.
// Usage: node cafe-play.js [levels, default 1,7,8,15,40]   (serve the repo root on port 8765 first, or set FML_URL)
const {chromium}=require(process.env.PW_PLAYWRIGHT||'playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const levels=(process.argv[2]||'1,7,8,15,40').split(',').map(Number);let fails=0;const check=(ok,what,info)=>{console.log((ok?'PASS ':'FAIL ')+what+(info!==undefined?' :: '+JSON.stringify(info):''));if(!ok)fails++};
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await (await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true})).newPage();
 const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(process.env.FML_URL||'http://127.0.0.1:8765/index.html');await p.waitForFunction(()=>window.FML&&window.FML.cafPlay);await sleep(1200);
 await p.evaluate(()=>{const e=document.getElementById('obgIntro');if(e)e.remove();const S=window.FML.S;S.tut=S.tut||{};S.tut.cafe=1;S.tut.cafeGuide=1});
 for(const n of levels){await p.evaluate(n=>window.FML.cafPlay(n),n);await p.waitForSelector('#set3d');await sleep(1200);
  const r=await p.evaluate(async()=>{const a=window.FML.loop.api,C=a.CF();let k=0;while(!C.over&&k++<4000){a.tick(.1);
    for(let i=C.cust.length-1;i>=0;i--){const c=C.cust[i];if(c&&c.order.some((o,j)=>!c.got.includes(j)&&C.tray.includes(o)))a.serve(i)}if(C.over)break;
    const want=C.cust.flatMap(c=>c.order.filter((o,j)=>!c.got.includes(j)));if(C.bed&&C.noise>60)continue;
    C.stations.forEach((s,i)=>{const need=want.filter(x=>x===s.item).length,has=C.tray.filter(x=>x===s.item).length;if(s.burnt||(need>has&&C.tray.length<4&&(s.ready||s.prog<0)))a.station(i)});if(k%20===0)await new Promise(r=>setTimeout(r,30))}
   return {over:C.over,coins:C.coins,goal:C.goal,served:C.served,bed:C.bed}});
  await sleep(900);const title=await p.evaluate(()=>{const m=document.getElementById('modal');return m&&m.classList.contains('on')?(m.querySelector('h2')||{}).textContent:null});
  check(r.over&&(r.bed||r.coins>=r.goal)&&!!title,'level '+n+' plays through to a win and its results',{...r,title})}
 await p.evaluate(()=>window.FML.cafPlay(1));await sleep(600);await p.evaluate(()=>{const m=document.getElementById('modal');if(m)m.classList.remove('on')});await p.click('#cfB');await sleep(800);check(!(await p.$('#set3d')),'leaving removes the 3D room');check(!errs.length,'no page errors',errs);
 await b.close();console.log(fails?fails+' FAILED':'ALL PASS');process.exit(fails?1:0)})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
