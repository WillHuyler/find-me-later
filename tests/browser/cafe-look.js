// Kat-amisu Café: opens shifts at phone size, takes pictures, and reports downloads, draw calls and triangles.
// Usage: node cafe-look.js <outDir> [levels, default 1,15,8]   (serve the repo root on port 8765 first, or set FML_URL)
const {chromium}=require(process.env.PW_PLAYWRIGHT||'playwright');
const out=process.argv[2]||__dirname+'/out',levels=(process.argv[3]||'1,15,8').split(',').map(Number),DPR=+(process.env.DPR||2);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{require('fs').mkdirSync(out,{recursive:true});
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:DPR,hasTouch:true,isMobile:true});const p=await ctx.newPage();
 const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 let bytes=0,files=[],on=false;p.on('response',async r=>{if(!on||!r.url().startsWith('http'))return;try{const n=(await r.body()).length;bytes+=n;files.push([new URL(r.url()).pathname,n])}catch(e){}});
 await p.goto(process.env.FML_URL||'http://127.0.0.1:8765/index.html');await p.waitForFunction(()=>window.FML&&window.FML.cafPlay);await sleep(1500);
 await p.evaluate(()=>{const e=document.getElementById('obgIntro');if(e)e.remove();const S=window.FML.S;S.tut=S.tut||{};S.tut.cafe=1;S.tut.cafeGuide=1;
  for(const K of [WebGL2RenderingContext]){for(const f of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){const o=K.prototype[f];K.prototype[f]=function(...a){window.__d=(window.__d||0)+1;const n=f.startsWith('drawE')?a[1]:a[2];const inst=f==='drawElementsInstanced'?a[4]:f==='drawArraysInstanced'?a[3]:1;if(a[0]===4)window.__t=(window.__t||0)+n/3*inst;return o.apply(this,a)}}}
  const raf=requestAnimationFrame;(function f(){window.__f=(window.__f||0)+1;raf(f)})()});
 on=true;
 for(const n of levels){await p.evaluate(n=>window.FML.cafPlay(n),n);await p.waitForSelector('#set3d',{timeout:20000});await sleep(1500);
  await p.evaluate(n=>{const C=window.FML.loop.api.CF();if(!C.bed){C.cust=[['Princess Otter',['coffee','coffee']],['Doc',['coffee']],['A highland cow',['coffee']]].slice(0,n<5?2:3).map(([name,order],i)=>({id:i+1,name,order:n>=15?[['katamisu','coffee'],['pancake'],['pie','eggs']][i]:order,got:[],pat:60,max:60}))}C.stations.forEach((s,i)=>{window.FML.loop.api.station(i)})},n);
  await sleep(2200);const d=await p.evaluate(async()=>{const a=[window.__d,window.__t,window.__f];await new Promise(r=>setTimeout(r,2000));const k=Math.max(1,window.__f-a[2]);return {draws:Math.round((window.__d-a[0])/k),tris:Math.round((window.__t-a[1])/k),frames:k}});
  await p.screenshot({path:`${out}/cafe-level-${n}.png`});console.log('level',n,JSON.stringify(d))}
 console.log('downloaded after opening the café:',(bytes/1e6).toFixed(2),'MB in',files.length,'files',files.sort((a,b)=>b[1]-a[1]).slice(0,4).map(f=>f.join(' ')).join(', '));
 console.log(bytes<5e6?'PASS under 5 MB':'FAIL over 5 MB');console.log('errors',errs.length?errs.slice(0,5):'none');await b.close();process.exit(errs.length||bytes>=5e6?1:0)})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
