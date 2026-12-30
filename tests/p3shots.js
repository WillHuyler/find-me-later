const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0];
eval(src+`(async()=>{await until(()=>$('#tPick'));await sleep(60);const F=W.FML;F.icPlay(7);await sleep(30);const I=api().IC();I.cur='cherry';I.pour=true;for(let i=0;i<40;i++)api().step(.05);await sleep(60);fs.writeFileSync('snaps/ic.png',$('#icc').toPNG());
 F.rfPlay(6);await sleep(40);for(let i=0;i<30;i++)api().step(.1);await sleep(60);fs.writeFileSync('snaps/rf.png',$('#rfc').toPNG());process.exit(0)})()`);
