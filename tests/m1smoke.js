const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0];const H=require('./m1h.js');
eval(src+`(async()=>{await until(()=>$('#tPick'));await sleep(60);const F=W.FML;`+H+`
 F.m1Play({skipIntro:1});await sleep(30);await clear();log('room',B().R.n,'goal',B().goal,'guards',B().guards.length);
 for(let i=0;i<4;i++){api().enter(i);await sleep(5);await run(1);await sleep(60);fs.writeFileSync('snaps/m1_'+i+'.png',$('#m1c').toPNG());log('room',i,B().R.n,'perf ms',(B().perf||0).toFixed(1))}
 log('errors',errors.join('|')||'none');process.exit(0)})().catch(e=>{log('FAIL',e.stack);log(errors.join('|'));process.exit(1)})`);
