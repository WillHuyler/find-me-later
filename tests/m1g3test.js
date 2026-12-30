const T=require('/home/user/gltest/tscene.js');T.renderer.toneMapping=T.THREE.ACESFilmicToneMapping;T.renderer.outputColorSpace=T.THREE.SRGBColorSpace;
const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0].replace("w.Element.prototype.scrollIntoView=function(){};","w.Element.prototype.scrollIntoView=function(){};for(const k of ['Uint8Array','Uint16Array','Uint32Array','Int8Array','Int16Array','Int32Array','Float32Array','Float64Array','Uint8ClampedArray','ArrayBuffer','DataView'])w[k]=global[k];w.FML_CCLIBS=()=>Promise.resolve([T.THREE,null]);w.FML_CCRENDER=()=>T.renderer;");const H=require('./m1h.js');let SN=0;if(process.env.REC){fs.rmSync('/tmp/m1rec',{recursive:true,force:true});fs.mkdirSync('/tmp/m1rec');let fn=0;setInterval(()=>{try{T.save('/tmp/m1rec/f'+String(fn++).padStart(4,'0')+'.png')}catch(e){}},70)}const snap=n=>T.save('m1g3_'+(SN++)+'_'+n+'.png');
eval(src+`(async()=>{await until(()=>$('#tPick'));await sleep(60);const F=W.FML;`+H+`
 F.m1Play({skipIntro:1});await sleep(30);await clear();await until(()=>D.getElementById('m1g3'),{max:4000,label:'m1g3'});await sleep(200);snap('lobby');
 // LOBBY: talk, umbrella (Kat), keypad
 api().walk('biscuit');await settle();await ans(0);await clear();log('invite',!!B().inv.invite,'cover',B().choices.cover);
 be('kat');api().walk('umb');await settle();await clear();log('code',!!B().inv.code);
 api().walk('keypad');await settle();await keypad('831');log('lift',!!B().flags.lift);api().go(5,0);log('path',JSON.stringify(B().ch[B().active].path),'active',B().active,'pos',B().ch.kat.x,B().ch.kat.y);await settle();log('after settle',B().ch.kat.x,B().ch.kat.y,B().ch.kat.through,B().ch.will.x,B().ch.will.y,'active',B().active);await run(1);log('ROOM',B().R.n,'caught',B().caught);await sleep(150);snap('room1');
 // BALLROOM: Kat waits, Will dances a showstopper, Kat picks the lock
 api().stay();be('will');await waitFor(()=>{const g=B().guards.find(g=>g.id==='pat');return g.i===3&&g.x<2.2});api().go(5,5);await settle();log('will at',B().ch.will.x,B().ch.will.y,'caught',B().caught);api().ctx();log('rhythm',!!B().rhythm);await sleep(120);snap('dance');
 for(let i=0;i<1200&&B().rhythm;i++){if(dlg()){await clear();continue}const R=B().rhythm;const k=Math.round(R.t/R.beat);if(k>=0&&k<R.n&&R.hits[k]==null&&Math.abs(R.t-k*R.beat)<.02)api().rhythmTap();api().step(.01)}
 await clear();log('showstopper',!!B().approach.showstop,'watch',B().guards.map(g=>g.watch.toFixed(1)).join(','));
 be('kat');api().walk('staff');await settle(600);log('kat at',B().ch.kat.x,B().ch.kat.y,'lift',!!B().lift,'caught',B().caught);await clear();
 for(let pin=0;pin<4&&B().lift;pin++){const L=B().lift;const p=L.pins[L.i];api().lift(true);for(let i=0;i<300&&p.h<(p.lo+p.hi)/2;i++)api().step(.01);api().lift(false);api().step(.01)}
 log('staff',!!B().flags.staff,'caught',B().caught);api().go(8,0);await settle();log('kat through',!!B().ch.kat.through,'active',B().active);api().go(8,0);await settle();await run(.6);log('ROOM',B().R.n,'caught',B().caught);await sleep(150);snap('room2');
 // CORRIDOR: Will takes the jacket and a tray, serves the corridor guard, cuts the power; Kat slips out
 api().stay();be('will');api().walk('hook');await settle();await clear();log('jacket',!!B().flags.jacket);api().walk('pass');await settle();await clear();log('tray',!!B().inv.tray);
 api().walk('fuse');let q=0;for(let i=0;i<40;i++){await settle(200);if(dlg()&&D.querySelectorAll('#engDlg .dc button').length){await ans(0);q++}if(!B().ch.will.path.length)break}
 log('will at',B().ch.will.x,B().ch.will.y,'questions',q,'caught',B().caught);await until(()=>D.querySelector('#mcard [data-w]'),{label:'wires'});for(const w of 'tbsp')click(D.querySelector('#mcard [data-w="'+w+'"]'));await sleep(3);await clear();log('power',!!B().flags.power);
 await run(1.5);if(dlg()&&D.querySelectorAll('#engDlg .dc button').length)await ans(0);be('kat');api().go(5,1);await settle(800);if(dlg()&&D.querySelectorAll('#engDlg .dc button').length)await ans(0);api().go(5,0);await settle();log('kat through',!!B().ch.kat.through,'caught',B().caught);
 for(let i=0;i<5&&B().room===2;i++){if(dlg()&&D.querySelectorAll('#engDlg .dc button').length)await ans(0);be('will');api().go(5,0);log('will try',i,B().ch.will.x.toFixed(1),B().ch.will.y.toFixed(1),'path',B().ch.will.path.length,'busy',B().ch.will.busy,'dance',B().ch.will.dance,'dlg',!!dlg(),'guards',B().guards.map(g=>g.id+'@'+g.x.toFixed(1)+','+g.y.toFixed(1)).join(' '));await settle(800);await run(.5)}log('ROOM',B().R.n,'caught',B().caught);await sleep(150);snap('room3');
 // VAULT: note, Will braces the wheel, Kat cracks 16 right, 62 left
 be('kat');api().walk('cdesk');await settle();await clear();be('will');api().walk('wheel');await settle();await clear();log('wheel',B().wheel.toFixed(1),'active',B().active);
 api().walk('dial');await settle();await clear();log('safe open',!!B().safe);const num=()=>((Math.round(B().safe.a)%100)+100)%100;
 api().safeTurn(1);for(let i=0;i<2000&&num()!==16;i++)api().step(.005);api().safeTurn(0);api().step(.005);log('at',num(),'contact',B().safe.contact);api().safeSet();
 api().safeTurn(-1);for(let i=0;i<4000&&num()!==62;i++)api().step(.005);api().safeTurn(0);api().step(.005);log('at',num(),'contact',B().safe&&B().safe.contact);api().safeSet();await sleep(5);
 await clear();log('reel',!!B().flags.reel);await clear();await ans(0);await clear();log('curator',!!B().flags.curator,B().choices.curator);
 api().walk('hatch');await settle();await run(.2);log('over',B().over,'cine',B().cine&&B().cine.kind);api().skip();await until(()=>$('#m1A'),{label:'results'});
 log('RESULT',D.querySelector('#mcard h2').textContent,'|',D.querySelector('#mcard div[style]').textContent.replace(/\\s+/g,' '));log('approach',JSON.stringify(B().approach));
 log('errors',errors.join('|')||'none');process.exit(0)})().catch(e=>{log('FAIL',e.stack);log(errors.join('|'));process.exit(1)})`);
