const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0];
eval(src+`(async()=>{await until(()=>$('#tPick'));click($('#tPick'));const pg=id=>click(D.querySelector('[data-pg="'+id+'"]'));await until(()=>D.querySelector('[data-pg="sol"]'));
 pg('shoot');click(await until(()=>D.querySelector('[data-pk="3"]')));await sleep(100);log('shoot',W.FML.mode,D.querySelector('#tSub').textContent);
 W.FML.pickGame();await sleep(20);pg('sol');click(await until(()=>D.querySelector('[data-pk="2"]')));await sleep(100);log('sol',W.FML.mode,D.querySelector('#tSub').textContent,D.querySelectorAll('#solw .card').length);
 W.FML.pickGame();await sleep(20);log('pickw after return',!!$('#pickw'),'solw gone',!$('#solw'));log('ERRORS',errors.join('|')||'none');process.exit(0)})().catch(e=>{log('FAIL',e.stack);process.exit(1)})`);
