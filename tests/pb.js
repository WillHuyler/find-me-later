const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0];
eval(src+`(async()=>{await until(()=>$('#tPick'));await sleep(50);const F=W.FML;log('has',typeof F.pbPlay,Object.keys(F).length,errors.slice(0,3).join('|'));F.pbPlay(1);await sleep(50);const P=()=>api().PB();
 api().launch();let maxUp=999,steps=0,bumps=0;for(let i=0;i<60*40&&!P().over;i++){const p=P();if(p.waiting)api().launch();const b=p.balls[0];
   if(b){maxUp=Math.min(maxUp,b.y);const near=b.y>470&&b.vy>0;p.fl.L.on=near&&b.x<180;p.fl.R.on=near&&b.x>=180}api().step(1/60);steps++}
 log('top reached y',Math.round(maxUp),'score',P().score,'bumps',P().bumps,'balls left',P().ballsLeft,'over',P().over,'steps',steps);fs.writeFileSync('snaps/pb.png',$('#pbc').toPNG());
 log('ERRORS',errors.join('|')||'none');process.exit(0)})().catch(e=>{log('FAIL',e.stack);process.exit(1)})`);
