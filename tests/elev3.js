const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0];
eval(src+`(async()=>{await until(()=>W.FML&&W.FML.S);const F=W.FML;F.GREG.flamingo.start(1);await sleep(500);const A=F.loop.api;const M=A.M();log('room',M.room,'exit',JSON.stringify(M.R.exit));
 M.flags.invite=1;M.inv.code=1;M.flags.lift=1;M.stay=false;A.go(M.R.exit.x,M.R.exit.y);for(let i=0;i<600&&M.room===0;i++)A.step(1/30);log('after walking in: room',M.room,'mode',F.mode,'active',M.active,'kat through',M.ch.kat.through,'will through',M.ch.will.through);
 for(let i=0;i<900&&M.room===0;i++)A.step(1/30);log('later: room',M.room,'mode',F.mode);await sleep(600);log('final mode',F.mode,'room',A.M()&&A.M().room);process.exit(0)})().catch(e=>{log('FAIL',e.stack);process.exit(1)})`);
