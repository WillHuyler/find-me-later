const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0];
eval(src+`(async()=>{await until(()=>$('#tPick'));await sleep(60);const F=W.FML;const B=()=>api().BF();
 const run=async(sec)=>{for(let i=0;i<sec*50;i++){if(D.querySelector('#modal.on #bfOk')){click($('#bfOk'));await sleep(2)}if(D.querySelector('#modal.on'))break;api().step(.02)}};
 const settle=async(max=600)=>{for(let i=0;i<max;i++){const b=B();if(D.querySelector('#modal.on #bfOk')&&!D.querySelector('#mcard [data-c]')){click($('#bfOk'));await sleep(2)}if(D.querySelector('#modal.on'))return;if(!b.ch.kat.path.length&&!b.ch.will.path.length&&!b.ch[b.active].then)return;api().step(.02)}};
 const modalBtn=async(sel)=>{await until(()=>D.querySelector('#modal.on')&&D.querySelector('#mcard '+sel),{label:sel});click(D.querySelector('#mcard '+sel));await sleep(5)};
 const ok=async()=>{if(D.querySelector('#modal.on #bfOk')){click($('#bfOk'));await sleep(5)}};
 const keypad=async(code)=>{for(const d of code)click(D.querySelector('#mcard [data-k="'+d+'"]'));click(D.querySelector('#mcard [data-k="OK"]'));await sleep(5)};
 F.bfPlay();await sleep(30);await ok();log('room',B().R.n,'goal',B().goal);
 // Lobby
 api().walk('biscuit');await settle();await modalBtn('[data-c="0"]');await ok();log('invite',!!B().inv.invite);
 if(B().active!=='kat')api().sw();api().walk('umb');await settle();await ok();log('matchbook',!!B().inv.matchbook);
 api().walk('pinch');await settle();await modalBtn('[data-c="0"]');await ok();
 api().walk('keypad');await settle();await until(()=>D.querySelector('#mcard [data-k]'));await keypad('831');log('lift',!!B().flags.lift);
 api().go(5,0);await settle();await run(1);log('room now',B().R.n,'caught',B().caught);
 // Ballroom: Will dances, Kat picks lock. Kat stays at bottom first.
 api().stay();api().sw();log('active',B().active);for(let i=0;i<2000;i++){const g=B().guards[1];if(g.y<=6.5&&g.x<1.5)break;api().step(.02)}api().go(5,5);await settle();await run(.2);log('will at',B().ch.will.x,B().ch.will.y,'guards',B().guards.map(g=>g.sus.toFixed(2)).join(','));
 api().act();log('dance',B().dance.toFixed(1),'g0 watch',B().guards[0].watch.toFixed(1));api().go(7,2);await settle(300);api().sw();
 api().walk('lock');await settle(400);log('kat at',B().ch.kat.x,B().ch.kat.y,'caught',B().caught,'pick',B().pick.toFixed(2));await run(2.6);log('staff',!!B().flags.staff,'caught',B().caught);
 api().go(8,0);await settle(300);log('kat through',!!B().ch.kat.through,'active',B().active,'dance left',B().dance.toFixed(1));
 api().go(8,0);await settle(800);await run(.5);if(D.querySelector('#modal.on #bfR')){log('CAUGHT',B().lastBy);click($('#bfR'))}log('room now',B().R.n,'caught',B().caught);
 // Corridor: Will takes jacket, Kat stays, Will to fuse
 if(!B().stay)api().stay();if(B().active!=='will')api().sw();api().walk('hook');await settle();await ok();log('jacket',!!B().flags.jacket);
 api().walk('fuse');log('fuse path',B().ch.will.path.length,'modal',!!D.querySelector('#modal.on'),D.querySelector('#mcard').textContent.slice(0,80));await settle(1000);log('will at',B().ch.will.x.toFixed(1),B().ch.will.y.toFixed(1),'caught',B().caught);await until(()=>D.querySelector('#mcard [data-w]'),{label:'wires'});for(const w of 'tbsp')click(D.querySelector('#mcard [data-w="'+w+'"]'));await sleep(5);await ok();log('power',!!B().flags.power);
 api().sw();api().stay();for(let i=0;i<6&&B().room===2;i++){api().go(5,1);await settle(800);api().go(5,0);await settle(400);await run(1);if(D.querySelector('#modal.on #bfR')){click($('#bfR'));log('caught in corridor, retry')}}
 log('room now',B().R.n,'caught',B().caught);
 // Vault
 api().walk('cdesk');await settle();await ok();if(B().active!=='will')api().sw();api().walk('wheel');await settle();log('wheel',B().wheel.toFixed(1),'active',B().active);
 api().walk('dial');await settle();await until(()=>D.querySelector('#mcard [data-k]'));await keypad('1662');await ok();log('reel',!!B().flags.reel);await sleep(30);await modalBtn('[data-c="2"]');await ok();log('curator',!!B().flags.curator);
 api().walk('hatch');await settle();await until(()=>$('#bfA'),{label:'finish'});log('finish',D.querySelector('#mcard h2').textContent,'|',D.querySelector('#mcard div[style]').textContent.replace(/\\s+/g,' ').slice(0,200));
 log('errors',errors.join('|')||'none');process.exit(0)})().catch(e=>{log('FAIL',e.stack);log(errors.join('|'));process.exit(1)})`);
