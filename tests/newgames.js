const fs=require('fs');let src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0];src=src.replace("function shot(name){const cv=$('#m3c');","function shot(name,sel='#m3c'){const cv=$(sel);");
eval(src+`(async()=>{await until(()=>$('#tPick'));
 W.FML.shPlay(1);await sleep(400);const a=api();let s=a.SH();log('shoot wave',s.wave,'foes',s.foes.length,'lives',s.lives);
 // steer
 const cv=$('#shc');cv.dispatchEvent(new W.MouseEvent('pointerdown',{clientX:100,clientY:500,bubbles:true}));await sleep(300);log('ship x',Math.round(s.px),'shots',s.pb.length,'score',s.score);
 await sleep(1500);log('after 1.5s score',s.score,'alive',s.foes.filter(f=>f.alive).length);fs.writeFileSync('snaps/shoot1.png',cv.toPNG());
 a.clear();await until(()=>$('#sN'),{label:'shoot win'});log('wave1 won, saved',W.FML.S.arcade.shoot);click($('#sN'));await sleep(200);
 s=api().SH();for(let i=0;i<6;i++){s.hurt=0;s.shield=0;api().hit()}await until(()=>$('#sA'),{label:'shoot lose'});log('lose modal ok');click($('#sA'));await sleep(100);
 W.FML.shPlay(5);await sleep(500);s=api().SH();log('boss',s.boss,s.bossHP);fs.writeFileSync('snaps/shoot5.png',$('#shc').toPNG());api().clear();await until(()=>$('#sN'));log('boss beaten');
 // Will & Kat Solitaire opens on the shared card table (full play is checked in tests/browser/solitaire-play-to-win.js)
 W.FML.solPlay(7);await sleep(900);const cards=D.querySelectorAll('#scw .ck');
 log('cards',cards.length,'ERRORS',errors.join('\\n')||'none');process.exit(0)})().catch(e=>{log('FAIL',e.stack);log(errors.join('|'));process.exit(1)})`);
