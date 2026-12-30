const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0];
eval(src+`(async()=>{await until(()=>W.FML&&W.FML.S);const F=W.FML;const S=F.S;S.ch1.beat=3;S.started=Date.now();F.title();await sleep(200);
 log('panel',[...D.querySelectorAll('#panel button')].map(b=>b.id+':'+b.textContent.replace(/\\s+/g,' ')).join(' | '));
 for(const id of [...D.querySelectorAll('#panel button')].map(b=>b.id).filter(Boolean)){F.title();await sleep(100);const b=D.getElementById(id);if(!b)continue;click(b);await sleep(300);log(id,'->',F.mode,(D.getElementById('modal').classList.contains('on')?'modal:'+D.getElementById('mcard').textContent.slice(0,60):''));if(D.getElementById('modal').classList.contains('on'))F.closeModal&&F.closeModal();}
 process.exit(0)})().catch(e=>{log('FAIL',e.stack);process.exit(1)})`);
