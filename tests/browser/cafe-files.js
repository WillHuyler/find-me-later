// Kat-amisu Café: checks that the real textures and props load, and that the café still plays when they don't.
// Usage: node cafe-files.js   (serve the repo root on port 8765 first, or set FML_URL)
const {chromium}=require(process.env.PW_PLAYWRIGHT||'playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const URL0=process.env.FML_URL||'http://127.0.0.1:8765/index.html';let fails=0;const check=(ok,what,info)=>{console.log((ok?'PASS ':'FAIL ')+what+(info?' :: '+JSON.stringify(info):''));if(!ok)fails++};
async function run(b,block){const p=await (await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{window.__fmlProbe=1});if(block)await p.route(block,r=>r.abort());
 await p.goto(URL0);await p.waitForFunction(()=>window.FML&&window.FML.cafPlay);await sleep(1200);
 await p.evaluate(()=>{const e=document.getElementById('obgIntro');if(e)e.remove();const S=window.FML.S;S.tut=S.tut||{};S.tut.cafe=1;S.tut.cafeGuide=1;window.FML.cafPlay(15)});await p.waitForSelector('#set3d');await sleep(6000);
 const r=await p.evaluate(()=>{const W=window.__set3d;return {dressed:W&&W.dressed,calls:W&&W.R.info.render.calls}});
 // play one order through the buttons: cook coffee, pick it up, serve the first customer who wants it
 const play=await p.evaluate(async()=>{const api=window.FML.loop.api,C=api.CF();C.cust=[{id:1,name:'Doc',order:['coffee'],got:[],pat:60,max:60}];const i=C.stations.findIndex(s=>s.item==='coffee');if(i<0)return 'no coffee station';api.station(i);for(let k=0;k<200&&!C.stations[i].ready;k++)api.tick(.05);api.station(i);const before=C.coins;api.serve(0);return C.coins>before?'served':'not served'});
 await p.close();return {...r,play,errs}}
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const a=await run(b,null);const parts=['floor-parquet','wall-plaster','wall-tile','counter-marble','counter-wood','window','table','chair','cup','pastry','plant'];
 check(parts.every(k=>a.dressed&&a.dressed[k]==='ok'),'every café texture, the window view and every prop loads',a.dressed);
 check(a.calls<200,'level 15 draws under 200 times a frame',{calls:a.calls});check(a.play==='served','an order can be cooked and served',a.play);check(!a.errs.length,'no page errors',a.errs);
 const c=await run(b,/assets\/cafe\/|three-extras/);
 check(parts.every(k=>c.dressed&&c.dressed[k]==='kept'),'with every file blocked, each part keeps its drawn look',c.dressed);
 check(c.play==='served','with every file blocked, the café still plays',c.play);check(!c.errs.length,'with every file blocked, no page errors',c.errs);
 await b.close();console.log(fails?fails+' FAILED':'ALL PASS');process.exit(fails?1:0)})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
