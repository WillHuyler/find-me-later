const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0];
const NC=require('@napi-rs/canvas');
eval(src+`(async()=>{await until(()=>$('#tPick'));await sleep(60);const F=W.FML;
 for(const [w,o] of [['kat','turquoise'],['will','tux'],['will','white']]){const im=new NC.Image();im.src=fs.readFileSync('snaps/spr_'+w+o+'.png');try{Object.defineProperty(im,'complete',{value:true});}catch(e){}try{Object.defineProperty(im,'naturalWidth',{value:im.width});}catch(e){}F.BFSPR[w+o]=im}
 const B=()=>api().BF();F.bfPlay();await sleep(30);if($('#bfOk'))click($('#bfOk'));
 const shot=async(n)=>{for(let i=0;i<3;i++)api().step(.02);await sleep(80);fs.writeFileSync('snaps/bf_'+n+'.png',$('#bfc').toPNG())};
 B().ch.kat.x=4;B().ch.kat.y=8;B().ch.will.x=5;B().ch.will.y=8;await shot('lobby');
 api().enter(1);B().ch.will.x=5;B().ch.will.y=5;api().sw&&0;B().active='will';api().act();B().ch.kat.x=8;B().ch.kat.y=7;for(let i=0;i<40;i++)api().step(.02);await shot('ballroom');
 api().enter(2);B().flags.jacket=1;B().ch.will.x=6;B().ch.will.y=6;B().ch.kat.x=1;B().ch.kat.y=13;for(let i=0;i<60;i++)api().step(.02);await shot('corridor');
 api().enter(3);B().curatorOn=1;B().ch.kat.x=6;B().ch.kat.y=3;B().ch.will.x=4;B().ch.will.y=3;await shot('vault');
 process.exit(0)})().catch(e=>{log('FAIL',e.stack);process.exit(1)})`);
