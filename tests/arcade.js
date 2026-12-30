const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0];
eval(src+`(async()=>{await until(()=>$('#tPick'));log('title btn',$('#tPick').textContent);click($('#tPick'));await until(()=>$('#pickw .dest'));
 log('modes',[...D.querySelectorAll('[data-mode]')].map(b=>b.textContent).join('|'));log('dests',[...D.querySelectorAll('[data-dest]')].map(b=>b.dataset.dest).join(','));log('quick',[...D.querySelectorAll('#pickw .q')].map(b=>b.textContent).join(' | '));
 for(const d of ['puzzle','arcade','adv','fort','together']){click(D.querySelector('[data-dest="'+d+'"]'));await until(()=>$('#dX'));log(d,':',[...D.querySelectorAll('#mcard [data-g],#mcard [data-st],#mcard [data-vs]')].map(b=>b.dataset.g||('st'+b.dataset.st)||('vs:'+b.dataset.vs)).join(','));click($('#dX'));await sleep(10)}
 // favorite + launch from dest
 click(D.querySelector('[data-dest="puzzle"]'));await until(()=>$('#dX'));click(D.querySelector('#mcard .fav[data-f="brain"]'));log('fav',JSON.stringify(W.FML.S.arc.fav));click(D.querySelector('#mcard [data-g="brain"]'));click(await until(()=>D.querySelector('[data-pk="3"]')));await sleep(40);log('launched',W.FML.mode,'last',JSON.stringify(W.FML.S.arc.last));
 W.FML.pickGame();await until(()=>$('#aCont'));log('continue label',$('#aCont').textContent,'fav row',!!D.querySelector('.chipg'));click($('#aCont'));await sleep(40);log('continue ->',W.FML.mode,D.querySelector('#tSub').textContent);
 W.FML.pickGame();await until(()=>$('#aDaily'));const dp=W.FML.dailyPick();log('daily',JSON.stringify(dp),$('#aDaily').textContent);click($('#aDaily'));await sleep(60);log('daily ->',W.FML.mode);
 W.FML.pickGame();await until(()=>$('#aSurp'));click($('#aSurp'));await sleep(80);log('surprise ->',W.FML.mode);
 // versus on match level 1
 W.FML.vsStart('match',1);click(await until(()=>$('#vsGo')));
 async function playOut(){await until(()=>$('#mGo'));click($('#mGo'));await sleep(20);while(true){const G=api().G3();if(G.over)break;if(G.busy){await sleep(5);continue}const m=bestMove(G.st);if(!m){await sleep(10);continue}await api().swap(m[0],m[1])}}
 await playOut();click(await until(()=>$('#vsGo'),{label:'kat turn'}));log('kat turn shown');await playOut();await until(()=>$('#vsR'),{label:'vs results'});log('vs result',D.querySelector('#mcard h2').textContent,JSON.stringify(W.FML.S.arc.vs));click($('#vsH'));
 // coop
 W.FML.coopStart('match',2);click(await until(()=>$('#coGo')));await until(()=>$('#mGo'));click($('#mGo'));await sleep(20);{const G=api().G3();const m=bestMove(G.st);await api().swap(m[0],m[1]);log('coop banner',G.ann&&G.ann.text)}
 // take a 90
 W.FML.arcadeHome();await until(()=>$('#aT90'));click($('#aT90'));log('mode',W.FML.S.playMode,'relaxed',W.FML.S.relaxed);W.FML.m3Play(3);await until(()=>$('#mGo'));click($('#mGo'));await sleep(20);{const G=api().G3();G.st.moves=1;const m=bestMove(G.st);await api().swap(m[0],m[1]);await sleep(60);log('t90 no lose modal',!$('#lMap'),'moves',G.st.moves)}
 W.FML.shPlay(1);await sleep(80);{const s=api().SH();const l=s.lives;s.hurt=0;api().hit();log('t90 shooter lives kept',s.lives===l)}
 W.FML.arcadeHome();await until(()=>$('#aStats'));click($('#aStats'));await until(()=>$('#stX'));log('stats rows',D.querySelectorAll('#mcard tr').length);click($('#stX'));
 click(D.querySelector('[data-dest="museum"]'));await until(()=>$('#muG'));click($('#muG'));await sleep(40);log('museum mode',W.FML.mode);
 log('ERRORS',errors.join('\\n')||'none');process.exit(0)})().catch(e=>{log('FAIL',e.stack);log(errors.join('|'));process.exit(1)})`);
