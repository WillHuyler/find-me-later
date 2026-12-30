const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0];
eval(src+`(async()=>{await until(()=>$('#tPick'));await sleep(60);const F=W.FML;
 F.r29Play(9);await sleep(30);for(let i=0;i<120;i++)api().step(.03);await sleep(80);fs.writeFileSync('snaps/route.png',$('#r2c').toPNG());
 F.mcPlay(5);await sleep(30);for(let i=0;i<300;i++){const M=api().MC();for(const nt of M.notes)if(!nt.h&&Math.abs(nt.t-M.t)<.02)api().hit(nt.lane);api().step(.01)}await sleep(80);fs.writeFileSync('snaps/concert.png',$('#mcc').toPNG());
 F.pokPlay(10);await sleep(30);for(let i=0;i<60;i++)api().step(.016,{r:true});await sleep(80);fs.writeFileSync('snaps/otter.png',$('#pkc').toPNG());
 F.pokPlay(24);await sleep(30);const P=api().PK();P.x=P.L.W-16;P.check=P.x;for(let i=0;i<40;i++)api().step(.016,{});await sleep(80);fs.writeFileSync('snaps/otterboss.png',$('#pkc').toPNG());
 F.bcPlay(1);await sleep(30);log('butter text',D.querySelector('#bcw').textContent.slice(0,200));process.exit(0)})()`);
