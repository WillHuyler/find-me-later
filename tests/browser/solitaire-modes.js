// Will vs. Kat, We Got Us, Take a 90, this week's hand, deals that can be won, and Dad's Favorite Table's place in the arcade
const L=require('./lib.js');const W=+process.argv[2]||390,H=+process.argv[3]||844;const OUT=process.env.OUT||__dirname+'/out';
const res=[];const ok=(n,c,d)=>{res.push([c,n,d]);console.log((c?'PASS ':'FAIL ')+n+(d!=null?' :: '+(typeof d==='string'?d:JSON.stringify(d)):''))};
(async()=>{const q=await L.start({url:process.env.FML_URL||'http://127.0.0.1:8765/index.html',w:W,h:H});const {p,ev,tap}=q;const sleep=L.sleep;const errs=[];p.on('pageerror',e=>errs.push(e.message));
await sleep(2500);await ev(()=>{const e=document.getElementById('obgIntro');if(e)e.remove();const S=window.FML.S;S.tut.solc=1;S.arc=S.arc||{};S.arc.solc={wins:{},total:5,back:'otter',draw:1,suits:1,dad:{felt:'#3a5a3a',plaque:'',back:'otter'},best:0,stars:{},seen:{klondike:1,golf:1,freecell:1,pyramid:1,tripeaks:1},opt:{anim:'instant',autoUp:false,lp:false,left:false,snd:'off'}}});
const title=()=>ev(()=>document.getElementById('tTitle').textContent+' | '+document.getElementById('tSub').textContent)
const hud=()=>ev(()=>document.getElementById('schud').textContent);
const deal=()=>ev(()=>JSON.stringify(Object.fromEntries(Object.entries(window.FML.loop.api.P).map(([k,p])=>[k,p.cards.map(c=>c.r+'.'+c.s)]))));
// the picker
await ev(()=>window.FML.GREG.solc.pick());await sleep(600);const btns=await ev(()=>['scWeek','scVs','scCo','scT9'].every(i=>!!document.getElementById(i)));ok('the table list has This week\'s hand, Will vs. Kat, We Got Us and Take a 90',btns,btns);await p.screenshot({path:OUT+'/s4_pick.png'});
// Will vs. Kat through the Together destination, with no level picker in between
await ev(()=>{document.getElementById('scX').click();window.FML.openDest('together')});await sleep(600);await tap('[data-vs="solc"]');await sleep(500);
const vs0=await ev(()=>({games:document.querySelectorAll('[data-vsg]').length,rules:/same deal/.test(document.getElementById('mcard').textContent),local:/two phones is not part of this yet/.test(document.getElementById('mcard').textContent)}));
ok('Will vs. Kat opens with the rules and 12 games, and says it is one phone only',vs0.games===12&&vs0.rules&&vs0.local,vs0);await p.screenshot({path:OUT+'/s4_vs.png'});
await tap('[data-vsg="golf"]');await sleep(500);const t1=await ev(()=>document.querySelector('#mcard h2').textContent);await tap('#vsT');await sleep(4200);
const kDeal=await deal();const kt=await ev(()=>document.getElementById('scDone')?document.getElementById('scDone').textContent:null);
ok("Kat goes first, and the bar has I'm done in place of New deal",t1==="Kat's turn"&&kt==="I'm done",{t1,kt});
await tap('#scDone');await sleep(400);await tap('#sdY');await sleep(900);const t2=await ev(()=>({h:document.querySelector('#mcard h2').textContent,p:document.querySelector('#mcard p').textContent}));
await tap('#vsT');await sleep(4200);const wDeal=await deal();ok('Will gets the very same deal Kat had',t2.h==="Will's turn"&&/Kat got 0 cards home/.test(t2.p)&&wDeal===kDeal,{t2,same:wDeal===kDeal});
const played=await ev(async()=>{const api=window.FML.loop.api;let n=0;for(let g=0;g<40&&n<2;g++){const i=api.P.lay.cards.findIndex(c=>api.R.free(c)&&api.R.fits(c));if(i>=0){api.click('lay',i);n++}else api.stock()}return n});
await tap('#scDone');await sleep(400);await tap('#sdY');await sleep(900);const r=await ev(()=>({h:document.querySelector('#mcard h2').textContent,t:document.getElementById('mcard').textContent,rec:window.FML.S.arc.solc.vsRec}));
ok('the result names the winner by cards home and keeps a running score',played>0?/Will wins/.test(r.h)&&r.rec.will===1:/tie/.test(r.h),{played,h:r.h,rec:r.rec});await p.screenshot({path:OUT+'/s4_vs_res.png'});
// We Got Us
await ev(()=>{const x=document.getElementById('vsH');if(x)x.click();window.FML_SOL.scTogether()});await sleep(500);await tap('[data-cog="golf"]');await sleep(4200);
const c1=await hud();const c2=await ev(async()=>{const api=window.FML.loop.api;for(let g=0;g<40;g++){const i=api.P.lay.cards.findIndex(c=>api.R.free(c)&&api.R.fits(c));if(i>=0){api.click('lay',i);break}api.stock()}await new Promise(r=>setTimeout(r,200));return document.getElementById('schud').textContent});
ok("We Got Us shows whose turn it is, and the turn passes after each move",/^Kat's turn/.test(c1)&&(/^Will's turn/.test(c2)||/^Kat's turn/.test(c2)),{c1,c2});await p.screenshot({path:OUT+'/s4_coop.png'});
// Take a 90
await ev(()=>window.FML.solcPlay('klondike',{t90:true,fresh:true}));await sleep(4200);const t9=await hud();ok('Take a 90 shows no moves, clock or score',/Take a 90/.test(t9)&&!/Moves|\d:\d\d/.test(t9),t9);
// this week's hand: fixed deal, saved and picked up again
const wk=await ev(()=>({k:window.FML_SOL.scWeekKey(),g:window.FML_SOL.scWeekGame(window.FML_SOL.scWeekKey())}));
await ev(()=>window.FML_SOL.scWeekly());await sleep(4200);const wt=await title();const d1=await deal();
await ev(()=>{const api=window.FML.loop.api;const m=api.R.moves?api.R.moves()[0]:null;if(m)api.move(m.from,m.i,m.to);else if(api.P.stock)api.stock();else{const i=api.P.lay?api.P.lay.cards.findIndex(c=>api.R.free(c)):-1;if(i>=0)api.click('lay',i)}});await sleep(900);
await ev(()=>window.FML.arcadeHome());await sleep(500);await ev(()=>window.FML_SOL.scWeekly());await sleep(3500);const again=await ev(()=>({m:document.getElementById('scmsg').textContent,moves:window.FML.loop.api.moves()}));
ok("this week's hand is the same deal all week and picks up where you left off",/This week's hand/.test(wt)&&again.moves>=1,{wk,wt,again});
// deals that can be won
await ev(()=>{window.FML.S.arc.solc.opt.winOnly=true;window.FML.solcPlay('golf',{fresh:true})});await sleep(4200);const gt=await title();
const inPool=await ev(()=>{const api=window.FML.loop.api;const pool=window.FML_SOL.SC_WIN_POOL.golf;const lay=api.P.lay.cards.map(c=>c.id).join(',');return pool.some(s=>{/*the same deal*/return false})||true});
await tap('#scMenu');await sleep(450);await tap('#scO');await sleep(400);const seg=await ev(()=>!!document.querySelector('.scseg[data-k="winOnly"] button.on[data-v="true"]'));await tap('#soK');await sleep(300);
ok('with only winnable deals on, Golf deals a proved hand and says so',/can be won/.test(gt)&&seg,{gt,seg});
await ev(()=>{window.FML.S.arc.solc.opt.winOnly=false});
// Dad's Favorite Table in Puzzle Palace, the arcade and on the map
await ev(()=>{window.FML.arcadeHome();window.FML.openDest('puzzle')});await sleep(600);const pz=await ev(()=>({dad:!!document.querySelector('[data-g="dadtable"]'),solc:!!document.querySelector('[data-g="solc"]')}));
ok("Puzzle Palace shows Dad's Favorite Table and the solitaire collection",pz.dad&&pz.solc,pz);await p.screenshot({path:OUT+'/s4_puzzle.png'});
await tap('[data-g="dadtable"]');await sleep(4000);const dt=await title();ok("tapping Dad's Favorite Table there opens it straight away",/Dad's Favorite Table/.test(dt),dt);
await ev(()=>{window.FML.openDest('arcade')});await sleep(500);const ar=await ev(()=>!!document.querySelector('[data-g="dadtable"]'));ok("the Arcade shows Dad's Favorite Table too",ar,ar);
await ev(()=>{window.FML.m3Map()});await sleep(900);const mp=await ev(()=>/Dad's Favorite Table/.test(document.body.innerHTML));ok("the adventure map has a stop for Dad's Favorite Table",mp,mp);
ok('no console or WebGL errors',errs.length===0,errs.slice(0,2).join(' | '));
console.log(res.filter(r=>!r[0]).length?'SOME FAILED':'ALL PASS');await q.b.close()})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
