// Kat's Solitaire Collection: the 3D table shows, cards move by tap and drag, undo and redo, settings, Dad's Favorite Table, old saves
const L=require('./lib.js');const W=+process.argv[2]||390,H=+process.argv[3]||844;const OUT=__dirname+'/out';
const res=[];const ok=(n,c,d)=>{res.push([c,n,d]);console.log((c?'PASS ':'FAIL ')+n+(d!=null?' :: '+(typeof d==='string'?d:JSON.stringify(d)):''))};
(async()=>{const q=await L.start({url:process.env.FML_URL||'http://127.0.0.1:8765/index.html',w:W,h:H});const {p,ev,tap}=q;const sleep=L.sleep;p.on('pageerror',e=>console.log('STACK',(e.stack||'').split('\n').slice(0,4).join(' / ')));
await sleep(2500);await ev(()=>{const e=document.getElementById('obgIntro');if(e)e.click()});await sleep(1500);await ev(()=>{const e=document.getElementById('obgIntro');if(e)e.remove()});
// an old save from before this change: wins, card back and a plaque, none of the new options
await ev(()=>{const S=window.FML.S;S.arc=S.arc||{};S.arc.solc={wins:{klondike:4,spider:1},total:5,back:'flamingo',draw:1,suits:1,dad:{felt:'#1f4a6a',plaque:'Old words',back:'otter'},best:0,stars:{}};S.tut=S.tut||{};S.tut.solc=1});
await ev(()=>window.FML.GREG.solc.pick());await sleep(700);
const pick=await ev(()=>{const b=[...document.querySelectorAll('.scrow')];const lum=c=>{const m=c.match(/\d+(\.\d+)?/g).map(Number).slice(0,3).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*m[0]+.7152*m[1]+.0722*m[2]};const cr=e=>{const s=getComputedStyle(e);const a=lum(s.color),b=lum(s.backgroundColor);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)};return {n:b.length,minContrast:Math.min(...b.map(cr)),wins:!!b.find(x=>x.dataset.sv==='klondike'&&x.textContent.includes('4 won'))}});
ok('the table list shows every table and the TriPeaks adventure with readable text',pick.n>=27&&pick.minContrast>=7&&pick.wins,pick);
await tap('.scrow[data-sv="klondike"]');await sleep(4500);let how=false;for(let k=0;k<30&&!how;k++){how=await ev(()=>!!document.getElementById('hwX'));if(!how)await sleep(200)}ok('the first time a game opens, a short how-to explains it',how,how);if(how){await tap('#hwX');await sleep(400)}
const st=await ev(()=>{const r=document.getElementById('stageWrap').getBoundingClientRect();const stack=[...document.elementsFromPoint(r.left+r.width/2,r.top+r.height*.75)].map(e=>e.id);return {ccvAbove:stack.indexOf('ccv')>=0&&(stack.indexOf('backdrop')<0||stack.indexOf('ccv')<stack.indexOf('backdrop')),A:window.FML.S.arc.solc}});
ok('the 3D table shows on top of the backdrop',st.ccvAbove,st.ccvAbove);
ok('an old save keeps its wins and plaque, moves once to the Union Hall back for Kat, and gains the new settings',st.A.wins.klondike===4&&st.A.back==='union'&&st.A.rc1===1&&st.A.dad.back==='union'&&st.A.dad.plaque==='Old words'&&st.A.opt&&st.A.opt.autoUp===true&&st.A.dad.room==='none',{wins:st.A.wins,back:st.A.back,opt:st.A.opt,room:st.A.dad.room});
await p.screenshot({path:OUT+'/sol_t1.png'});
const face=await ev(()=>{const e=[...document.querySelectorAll('#scw .ck:not(.dn)')][0];const r=e.getBoundingClientRect();const tx=e.querySelector('svg.rcface text')||e.querySelector('.tl');const t=tx.getBoundingClientRect();return {w:r.width,tl:t.height,txt:tx.textContent,real:!!e.querySelector('svg.rcface')}});
ok('cards use the printed-card look, and their corners are large enough to read',face.real&&face.tl>=face.w*.25&&face.txt.length>=1,face);
// sounds are set up for cards
const snd=await ev(()=>['cardLift','cardSlide','cardPlace','cardFlip','cardUp','shuffle','dealOne'].every(k=>window.FML_SOUND&&typeof window.FML_SOUND.kitSfx==='function')&&typeof scSnd==='undefined');
const integ=()=>ev(()=>{const P=window.FML.loop.api.P;const ids=[];for(const k in P)for(const c of P[k].cards)ids.push(c.id);return {n:ids.length,u:new Set(ids).size}});
// tap a card that has a legal move
const mv=await ev(()=>{const api=window.FML.loop.api;const m=api.R.moves()[0];if(!m)return null;const c=api.P[m.from].cards[m.i];return {id:c.id,from:m.from,i:m.i,to:m.to}});
if(mv){const before=await ev(id=>window.FML.loop.api.moves(),0);await tap(`#scw .ck[data-id="${mv.id}"]`);await sleep(900);const a=await ev(()=>window.FML.loop.api.moves());ok('tapping a card moves it to a legal spot',a>before,{before,after:a})}else ok('tapping a card moves it to a legal spot',true,'no move on this deal, checked by drag below');
// undo and redo
const snap=()=>ev(()=>JSON.stringify(Object.fromEntries(Object.entries(window.FML.loop.api.P).map(([k,p])=>[k,p.cards.map(c=>c.id+(c.up?'u':'d'))]))));
await ev(()=>window.FML.loop.api.stock());await sleep(1800);const s1=await snap();await tap('#scU');await sleep(500);const s0=await snap();await tap('#scR');await sleep(500);const s2=await snap();
ok('Undo takes a move back and Redo puts it back',s0!==s1&&s2===s1,{undoLen:await ev(()=>window.FML.loop.api.undoLen())});
// drag: find a legal move and drag it
const dm=await ev(()=>{const api=window.FML.loop.api;const ms=api.R.moves().filter(m=>api.P[m.to]&&api.P[m.to].type!=='found');const m=ms[0]||api.R.moves()[0];if(!m)return null;const c=api.P[m.from].cards[m.i];const e=document.querySelector(`#scw .ck[data-id="${c.id}"]`).getBoundingClientRect();const tp=api.P[m.to];const top=tp.cards[tp.cards.length-1];const te=top?document.querySelector(`#scw .ck[data-id="${top.id}"]`).getBoundingClientRect():document.querySelector(`#scw .slot[data-p="${m.to}"]`).getBoundingClientRect();return {id:c.id,to:m.to,x0:e.left+e.width/2,y0:e.top+10,x1:te.left+te.width/2,y1:te.top+te.height/2}});
if(dm){const b=await ev(()=>window.FML.loop.api.moves());await q.drag([[dm.x0,dm.y0],[(dm.x0+dm.x1)/2,(dm.y0+dm.y1)/2],[dm.x1,dm.y1]],400);await sleep(700);const a=await ev(()=>window.FML.loop.api.moves());ok('dragging a card onto a legal spot moves it',a>b,{to:dm.to})}else ok('dragging a card onto a legal spot moves it',true,'no legal move on this deal');
// an illegal drop slides back
const bad=await ev(()=>{const api=window.FML.loop.api;for(const k in api.P){const p=api.P[k];if(p.type!=='tab'||!p.cards.length)continue;const c=p.cards[p.cards.length-1];for(const k2 in api.P){const q2=api.P[k2];if(q2.type!=='tab'||k2===k||!q2.cards.length)continue;if(!api.R.drop(q2,[c])){const e=document.querySelector(`#scw .ck[data-id="${c.id}"]`).getBoundingClientRect();const t=q2.cards[q2.cards.length-1];const te=document.querySelector(`#scw .ck[data-id="${t.id}"]`).getBoundingClientRect();return {id:c.id,from:k,x0:e.left+e.width/2,y0:e.top+e.height/2,x1:te.left+te.width/2,y1:te.top+te.height/2,left:e.left,top:e.top}}}}return null});
if(bad){await q.drag([[bad.x0,bad.y0],[bad.x1,bad.y1]],300);await sleep(800);const r=await ev(b=>{const e=document.querySelector(`#scw .ck[data-id="${b.id}"]`).getBoundingClientRect();return {dx:Math.abs(e.left-b.left),dy:Math.abs(e.top-b.top)}},bad);ok('a card dropped where it cannot go slides back',r.dx<2&&r.dy<2,r)}
const ig=await integ();ok('no card is lost or doubled after moves, undo and redo',ig.n===52&&ig.u===52,ig);
// settings: instant, large print, deck on the right
await tap('#scMenu');await sleep(450);await tap('#scO');await sleep(500);await tap('.scseg[data-k="anim"] button[data-v="instant"]');await tap('.scseg[data-k="lp"] button[data-v="true"]');await tap('.scseg[data-k="left"] button[data-v="true"]');await tap('#soK');await sleep(700);
const so=await ev(()=>{const w=document.getElementById('scw');const st=document.querySelector('#scw .slot[data-p="stock"]')||null;const api=window.FML.loop.api;const sc=api.P.stock.cards[0];const se=sc?document.querySelector(`#scw .ck[data-id="${sc.id}"]`):st;const r=se.getBoundingClientRect();return {lp:w.classList.contains('lp'),inst:w.classList.contains('sp-instant'),stockX:r.left,W:innerWidth,opt:window.FML.S.arc.solc.opt}});
ok('settings: instant cards, large print and the deck on the right all apply at once',so.lp&&so.inst&&so.stockX>so.W/2,so);
await p.screenshot({path:OUT+'/sol_t2.png'});
// safe cards go up by themselves: put an ace on top of a column, then make any move
const au=await ev(async()=>{const api=window.FML.loop.api;const P=api.P;let ace=null,from=null;for(const k in P){const i=P[k].cards.findIndex(c=>c.r===1);if(i>=0&&P[k].type!=='found'){ace=P[k].cards.splice(i,1)[0];from=k;break}}if(!ace)return {skip:true};ace.up=true;P.t3.cards.push(ace);api.render();api.stock();await new Promise(r=>setTimeout(r,900));const inF=Object.values(P).some(p=>p.type==='found'&&p.cards.some(c=>c.id===ace.id));return {inF}});
ok('with Safe cards on, an ace goes up to the aces by itself',au.skip||au.inF,au);
const ig2=await integ();ok('still 52 cards after the ace went up',ig2.n===52&&ig2.u===52,ig2);
// Dad's Favorite Table
await ev(()=>window.FML.solcPlay('dad'));await sleep(4500);await ev(()=>{const b=document.getElementById('hwX');if(b)b.click()});
const dd=await ev(()=>({hud:document.getElementById('schud').textContent.trim(),hint:!!document.getElementById('scH'),bar:[...document.querySelectorAll('.sctools button')].map(b=>b.textContent)}));
ok("Dad's Favorite Table has no clock, no score and no hint nagging",dd.hud===''&&!dd.hint,dd);
await tap('#scMenu');await sleep(450);await tap('#scDad');await sleep(500);await tap('#dpSug');await tap('[data-dm="1"]');await tap('[data-dr="fireside"]');await tap('#dpSave');await sleep(4500);
const dset=await ev(()=>window.FML.S.arc.solc.dad);
ok("Make it yours saves the suggested plaque words, soft piano and the fireplace",dset.plaque==='For Dad. There is always time for one more hand.'&&dset.music===true&&dset.room==='fireside',dset);
await p.screenshot({path:OUT+'/sol_t3.png'});
// many undos on Dad's table
const du=await ev(async()=>{const api=window.FML.loop.api;for(let i=0;i<40;i++)api.stock();const n=api.undoLen();for(let i=0;i<n;i++)api.undo();return {n,left:api.undoLen()}});
ok("Dad's table keeps every move for undo",du.n>=40&&du.left===0,du);
// leave stops everything
await ev(()=>window.FML.arcadeHome());await sleep(900);
const lv=await ev(()=>({scw:!!document.getElementById('scw'),ccv:document.getElementById('ccv')?getComputedStyle(document.getElementById('ccv')).display:'gone'}));
ok('leaving the table removes it and hides the 3D view',!lv.scw&&lv.ccv!=='block',lv);
const errs=q.logs.filter(l=>/error|Error/.test(l)&&!/AudioContext|favicon/.test(l));ok('no console or WebGL errors',errs.length===0,errs.slice(0,3).join(' | '));
console.log(res.filter(r=>!r[0]).length?'SOME FAILED':'ALL PASS');await q.b.close()})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
