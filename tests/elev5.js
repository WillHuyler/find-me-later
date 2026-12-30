const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0];
eval(src+`(async()=>{await until(()=>W.FML&&W.FML.S);const F=W.FML;const S=F.S;S.ch1.beat=3;S.started=Date.now();F.title();await sleep(200);click($('#tGo'));
 for(let i=0;i<10;i++){await sleep(150);log(i,'mode',F.mode,'panel:',[...D.querySelectorAll('#panel button')].map(b=>(b.id||'')+':'+b.textContent.replace(/\\s+/g,' ').slice(0,30)).join(' | ')||D.getElementById('panel').textContent.slice(0,60),'talk on',!!(D.getElementById('talk')&&D.getElementById('talk').classList.contains('on')))}
 process.exit(0)})().catch(e=>{log('FAIL',e.stack);process.exit(1)})`);
