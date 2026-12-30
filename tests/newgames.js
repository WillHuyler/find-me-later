const fs=require('fs');let src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0];src=src.replace("function shot(name){const cv=$('#m3c');","function shot(name,sel='#m3c'){const cv=$(sel);");
eval(src+`(async()=>{await until(()=>$('#tPick'));
 W.FML.shPlay(1);await sleep(400);const a=api();let s=a.SH();log('shoot wave',s.wave,'foes',s.foes.length,'lives',s.lives);
 // steer
 const cv=$('#shc');cv.dispatchEvent(new W.MouseEvent('pointerdown',{clientX:100,clientY:500,bubbles:true}));await sleep(300);log('ship x',Math.round(s.px),'shots',s.pb.length,'score',s.score);
 await sleep(1500);log('after 1.5s score',s.score,'alive',s.foes.filter(f=>f.alive).length);fs.writeFileSync('snaps/shoot1.png',cv.toPNG());
 a.clear();await until(()=>$('#sN'),{label:'shoot win'});log('wave1 won, saved',W.FML.S.arcade.shoot);click($('#sN'));await sleep(200);
 s=api().SH();for(let i=0;i<6;i++){s.hurt=0;s.shield=0;api().hit()}await until(()=>$('#sA'),{label:'shoot lose'});log('lose modal ok');click($('#sA'));await sleep(100);
 W.FML.shPlay(5);await sleep(500);s=api().SH();log('boss',s.boss,s.bossHP);fs.writeFileSync('snaps/shoot5.png',$('#shc').toPNG());api().clear();await until(()=>$('#sN'));log('boss beaten');
 // solitaire
 let wins=0;for(let deal=1;deal<=6;deal++){W.FML.solPlay(deal);await sleep(20);const sa=api();let G=sa.SOL().G;let guard=0,stuck=0;
   while(!sa.SOL().over&&guard++<600){G=sa.SOL().G;const h=W.FML.solHint(G);if(!h)break;const before=JSON.stringify(G);
     if(h.where==='s'){sa.tap(null,'s');stuck++;if(stuck>3*(G.stock.length+G.waste.length+2))break}else{stuck=0;const id=h.where==='w'?G.waste[G.waste.length-1].id:G.t[h.idx][h.ci].id;sa.tap(id)}
     if(JSON.stringify(sa.SOL().G)===before&&h.where!=='s')break;
     G=sa.SOL().G;if(!G.stock.length&&!G.waste.length&&G.t.every(c=>c.every(x=>x.up))){sa.auto();break}}
   await sleep(30);const g=sa.SOL().G;const home=g.f.reduce((x,f)=>x+f.length,0);if(sa.SOL().over)wins++;log('deal',deal,'home',home,'moves',g.moves,sa.SOL().over?'WON':'');}
 log('sol wins',wins,'saved',JSON.stringify(W.FML.S.arcade.sol));
 // layout dump for visual
 W.FML.solPlay(7);await sleep(30);const cards=[...D.querySelectorAll('#solw .card')].map(e=>({l:parseFloat(e.style.left),t:parseFloat(e.style.top),w:parseFloat(e.style.width),h:parseFloat(e.style.height),up:e.classList.contains('up'),txt:e.textContent,z:+e.style.zIndex}));fs.writeFileSync('snaps/sol.json',JSON.stringify(cards));
 log('cards',cards.length,'ERRORS',errors.join('\\n')||'none');process.exit(0)})().catch(e=>{log('FAIL',e.stack);log(errors.join('|'));process.exit(1)})`);
