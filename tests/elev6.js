const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0];
eval(src+`(async()=>{await until(()=>W.FML&&W.FML.S);const F=W.FML;const S=F.S;
 S.ch1.beat=3;S.started=Date.now();F.title();await sleep(150);log('title buttons',[...D.querySelectorAll('#panel button')].slice(0,3).map(b=>b.id+':'+b.textContent.replace(/\\s+/g,' ')).join(' | '));
 F.GREG.flamingo.start(1);await sleep(400);const A=F.loop.api;const M=A.M();M.flags.invite=1;M.inv.code=1;M.flags.lift=1;M.stay=false;
 const e=M.R.exit;M.ch.kat.x=e.x;M.ch.kat.y=e.y+2;M.ch.kat.path=[];F.m1Panel?F.m1Panel():0;A.step(1/30);await sleep(50);log('context label near open elevator',$('#m1U')&&$('#m1U').textContent);
 click($('#m1U'));for(let i=0;i<600&&M.room===0;i++)A.step(1/30);await sleep(500);log('after Take the elevator: room',A.M().room,'mode',F.mode);
 // rooms 1-3 open exits reachable by the context button too
 for(const r of [1,2]){const M2=A.M();Object.keys(M2.R.exit?{[M2.R.exit.flag]:1}:{}).forEach(k=>M2.flags[k]=1);const ex=M2.R.exit;log('room',r,'exit flag',ex&&ex.flag)}
 log('errors',errors.join('|')||'none');process.exit(0)})().catch(e=>{log('FAIL',e.stack);process.exit(1)})`);
