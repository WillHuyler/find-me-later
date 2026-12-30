const fs=require('fs');let src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0];
eval(src+`(async()=>{await until(()=>$('#tPick'));click($('#tPick'));await until(()=>$('#pickw .dest'));
 log('picker',[...D.querySelectorAll('#pickw [data-pg]')].map(b=>b.dataset.pg).join(','),'stories',D.querySelectorAll('#pickw [data-st]').length);
 // brain: check all levels generate valid answers
 let bad=0;for(let L=1;L<=24;L++){const r=W.FML.brainRng(L*101+7);for(let i=0;i<5;i++){const q=W.FML.brainQ(L,i,r);const vals=q.opts.map(o=>o.id!=null?o.id:o.t);if(!vals.includes(q.ans)||new Set(vals).size!==vals.length||vals.length!==4){bad++;log('BAD',L,i,q.k,JSON.stringify(vals),q.ans)}}}log('brain bad',bad);
 W.FML.openDest('puzzle');click(await until(()=>D.querySelector('#mcard [data-g="brain"]')));click(await until(()=>D.querySelector('[data-pk="5"]')));await sleep(30);
 for(let i=0;i<5;i++){const q=api().BR().qs[api().BR().i];if(i===0){const wrong=q.opts.map(o=>o.id!=null?o.id:o.t).find(v=>v!==q.ans);await api().answer(wrong)}await api().answer(q.ans);await sleep(20)}
 await until(()=>$('#bN'),{label:'brain win'});log('brain level 5 stars',JSON.stringify(W.FML.S.arcade.brain));fs.writeFileSync('snaps/brain.html',D.querySelector('#mcard').textContent);click($('#bN'));await sleep(30);log('brain next',D.querySelector('#tSub').textContent);
 // pillow fort
 W.FML.pfPlay(1);await sleep(50);let P=api().PF();log('pf goal',P.goal,'cur',P.cur.t);
 // construct: fill bottom row except where piece lands
 for(let x=0;x<10;x++)P.g[17][x]=x===0?null:'#fff';P.cur={t:0,cells:[[0,0]],x:0,y:0};api().drop();log('rows after drop',P.rows,'bottom empty',P.g[17].every(v=>!v));
 api().move(1);api().turn();let k=0;while(!P.over&&!P.won&&k++<400){api().drop()}log('pf ended',P.over?'over':'won','rows',P.rows);await until(()=>$('#pA'),{label:'pf modal'});fs.writeFileSync('snaps/pf.png',$('#pfc').toPNG());click($('#pA'));await sleep(40);
 P=api().PF();P.rows=P.goal-1;for(let x=1;x<10;x++)P.g[17][x]='#fff';P.g[17][0]=null;P.cur={t:0,cells:[[0,0]],x:0,y:0};api().drop();await until(()=>$('#pN'),{label:'pf win'});log('pf won, saved',W.FML.S.arcade.stack);click($('#pN'));await sleep(30);log('pf next',D.querySelector('#tSub').textContent,'junk rows L2',0);
 W.FML.pfPlay(9);await sleep(40);P=api().PF();log('L9 junk cells',P.g.flat().filter(v=>v==='#8a7aa0').length);fs.writeFileSync('snaps/pf9.png',$('#pfc').toPNG());
 // map
 W.FML.m3Map();await sleep(30);log('map games',[...D.querySelectorAll('#mapw [data-g]')].map(b=>b.dataset.g).join(','),'stories',D.querySelectorAll('#mapw [data-s]').length,'levels',D.querySelectorAll('#mapw [data-n]').length);
 click(D.querySelector('#mapw [data-g="shoot"]'));await until(()=>D.querySelector('[data-pk="1"]'));click(D.querySelector('[data-pk="1"]'));await sleep(50);log('map->shoot',W.FML.mode);
 log('ERRORS',errors.join('\\n')||'none');process.exit(0)})().catch(e=>{log('FAIL',e.stack);log(errors.join('|'));process.exit(1)})`);
