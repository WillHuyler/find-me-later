const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0];const H=require('./m1h.js');
eval(src+`(async()=>{await until(()=>$('#tPick'));await sleep(60);const F=W.FML;`+H+`
 const shot=async(n)=>{await sleep(70);fs.writeFileSync('snaps/m1s_'+n+'.png',$('#m1c').toPNG())};
 F.m1Play({skipIntro:1});await sleep(30);await clear();
 B().cine={kind:'open',t:6.5,len:13};B().cam.tletter=1;B().cam.letter=1;await shot('open');B().cine=null;B().cam.tletter=0;B().cam.letter=0;
 api().enter(1);await sleep(3);B().ch.will.x=5;B().ch.will.y=5;B().ch.kat.x=8;B().ch.kat.y=1;be('will');api().ctx();await clear();for(let i=0;i<60;i++)api().step(.02);await shot('dance');
 for(let i=0;i<400&&B().rhythm;i++)api().step(.02);await clear();be('kat');api().use('staff');await clear();const L=B().lift;L.pins[0].set=true;L.pins[1].set=true;L.i=2;L.pins[2].h=L.pins[2].lo+.02;for(let i=0;i<20;i++)api().step(.02);await shot('lock');
 api().enter(1);await sleep(3);B().ch.kat.x=5;B().ch.kat.y=5;B().ch.will.x=6;B().ch.will.y=5;B().active='will';api().ctx();await clear();for(let i=0;i<40;i++)api().step(.02);await shot('couple');
 api().enter(2);await sleep(3);B().flags.jacket=1;B().inv.tray=1;B().ch.will.carry='tray';B().ch.will.x=8;B().ch.will.y=4;for(let i=0;i<30;i++)api().step(.02);await shot('corridor');
 B().flags.power=1;B().bgKey=null;for(let i=0;i<30;i++)api().step(.02);await shot('dark');
 api().enter(3);await sleep(3);B().guards.forEach(g=>g.watch=999);B().wheel=10;B().ch.will.x=4;B().ch.will.y=3;B().ch.kat.x=6;B().ch.kat.y=3;B().active='kat';api().use('dial');await clear();api().safeTurn(1);for(let i=0;i<120;i++)api().step(.01);api().safeTurn(0);await shot('safe');
 F.m1Play({skipIntro:1});await sleep(10);await clear();B().cine={kind:'close',t:10,len:14};B().result={secs:90};B().cam.letter=1;await shot('close');B().cine.t=3;await shot('close2');
 log('errors',errors.join('|')||'none');process.exit(0)})().catch(e=>{log('FAIL',e.stack);log(errors.join('|'));process.exit(1)})`);
