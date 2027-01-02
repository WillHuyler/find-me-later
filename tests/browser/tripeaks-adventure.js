// TriPeaks adventure, chapter one: every hand can be won, stars, the sunset picture, Trust Me, the 1662 peek, the no-moves message
const L=require('./lib.js');const W=+process.argv[2]||390,H=+process.argv[3]||844;const OUT=__dirname+'/out';
const res=[];const ok=(n,c,d)=>{res.push([c,n,d]);console.log((c?'PASS ':'FAIL ')+n+(d!=null?' :: '+(typeof d==='string'?d:JSON.stringify(d)):''))};
(async()=>{const q=await L.start({url:process.env.FML_URL||'http://127.0.0.1:8765/index.html',w:W,h:H});const {p,ev,tap}=q;const sleep=L.sleep;p.on('pageerror',e=>console.log('STACK',(e.stack||'').split('\n').slice(0,3).join(' / ')));
await sleep(2500);await ev(()=>{const e=document.getElementById('obgIntro');if(e)e.click()});await sleep(1500);await ev(()=>{const e=document.getElementById('obgIntro');if(e)e.remove();window.FML.S.tut.solc=1});
// every hand in the chapter is proved winnable by the solver, with the same best deck count the goals use
const proof=await ev(()=>window.FML_SOL.SC_CAMP[0].deals.map(([seed,left])=>{const r=window.FML_SOL.scTPSolve(seed,6e5);return {seed,ok:r.win&&r.complete&&r.left===left,left:r.left}}));
ok('all 20 hands in chapter one are proved winnable, with the star goals inside what is possible',proof.length===20&&proof.every(x=>x.ok),proof.filter(x=>!x.ok));
await ev(()=>window.FML.GREG.solc.pick());await sleep(600);await tap('#scCampB');await sleep(700);await tap('[data-chap="0"]');await sleep(700);
const ch=await ev(()=>({n:document.querySelectorAll('[data-cl]').length,art:!!document.getElementById('sccArt'),next:document.querySelector('[data-cl].next')&&document.querySelector('[data-cl].next').dataset.cl}));
ok('the chapter screen shows 20 hands, the sunset picture and where to start',ch.n===20&&ch.art&&ch.next==='0',ch);
await p.screenshot({path:OUT+'/camp_ch.png'});
await tap('#sccGo');await sleep(4500);
const hud=await ev(()=>document.getElementById('schud').textContent);ok('hand 1 opens with the deck count, streak and the three-star goal',/Deck 23/.test(hud)&&/★★★ at 15\+ left/.test(hud),hud);
await p.screenshot({path:OUT+'/camp_h1.png'});
// Trust Me shows a move
const hint=await ev(async()=>{document.getElementById('scH').click();await new Promise(r=>setTimeout(r,150));return document.querySelectorAll('#scw .ck.hint').length});
ok('Trust Me points at a card you can play',hint>=1,hint);
// play the solver's line with real taps on the cards and the deck
const path=await ev(()=>window.FML_SOL.scTPSolve(window.FML_SOL.SC_CAMP[0].deals[0][0],6e5).path);
let tapped=0;for(const step of path){if(step<0){const sid=await ev(()=>{const s=window.FML.loop.api.P.stock.cards;return s[s.length-1].id});await tap(`#scw .ck[data-id="${sid}"]`,{wait:60})}else{const cid=await ev(i=>window.FML.loop.api.P.lay.cards[i].id,step);await tap(`#scw .ck[data-id="${cid}"]`,{wait:60})}tapped++}
for(let k=0;k<70&&!(await ev(()=>!!document.getElementById('scwR')));k++)await sleep(120);await sleep(500);
const win=await ev(()=>({h2:document.querySelector('#mcard h2')&&document.querySelector('#mcard h2').textContent,stars:window.FML.S.arc.solc.camp.beach.stars,art:!!document.getElementById('sccArt2')}));
ok('playing the winning line by tapping cards clears the peaks and earns three stars',win.stars[0]===3&&/perfect clear/i.test(win.h2||'')&&win.art,{taps:tapped,win});
await p.screenshot({path:OUT+'/camp_win.png'});
// next hand, peek at one hidden card
await tap('#scwN');await sleep(4500);
const pk=await ev(async()=>{const api=window.FML.loop.api;const c=api.P.lay.cards.find(c=>!c.up);const e=document.querySelector(`#scw .ck[data-id="${c.id}"]`);document.getElementById('scP').click();const r=e.getBoundingClientRect();return {id:c.id,x:r.left+r.width/2,y:r.top+r.height*.25}});
await q.tapXY(pk.x,pk.y);await sleep(300);const shown=await ev(id=>!document.querySelector(`#scw .ck[data-id="${id}"]`).classList.contains('dn'),pk.id);await sleep(1800);const back=await ev(id=>document.querySelector(`#scw .ck[data-id="${id}"]`).classList.contains('dn'),pk.id);
const again=await ev(async()=>{document.getElementById('scP').click();await new Promise(r=>setTimeout(r,200));return document.getElementById('scmsg').textContent});
ok('1662 shows one hidden card for a moment, then turns it back, once per hand',shown&&back&&/One peek/.test(again),{shown,back,again});
// run out of moves: draw the whole deck without playing
const st=await ev(async()=>{const api=window.FML.loop.api;for(let g=0;g<200;g++){const f=api.P.lay.cards.findIndex(c=>api.R.free(c)&&api.R.fits(c));if(f>=0&&Math.random()<.5)api.click('lay',f);else if(api.P.stock.cards.length)api.stock();else if(f>=0)api.click('lay',f);else break}await new Promise(r=>setTimeout(r,1400));const fits=api.P.lay.cards.some(c=>api.R.free(c)&&api.R.fits(c));return {fits,h2:document.getElementById('modal').classList.contains('on')&&document.querySelector('#mcard h2').textContent}});
ok('when the deck is empty and nothing fits, a kind No moves left offers Undo',st.h2==='No moves left',st);
if(!st.fits){const u0=await ev(()=>window.FML.loop.api.undoLen());await tap('#scfU');await sleep(600);const u=await ev(()=>window.FML.loop.api.undoLen());ok('Undo from that message takes a move back',u===u0-1,{u0,u})}
// saved progress shows on the chapter screen
await ev(()=>window.FML_SOL.scCamp(0));await sleep(600);
const prog=await ev(()=>({t:document.querySelector('#mcard p').textContent,b1:document.querySelector('[data-cl="0"] small').textContent}));
ok('the chapter screen remembers the three stars',/3 of 60 stars/.test(prog.t)&&prog.b1==='★★★',prog);
const errs=q.logs.filter(l=>/error|Error/.test(l)&&!/AudioContext|favicon/.test(l));ok('no console or WebGL errors',errs.length===0,errs.slice(0,3).join(' | '));
console.log(res.filter(r=>!r[0]).length?'SOME FAILED':'ALL PASS');await q.b.close()})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
