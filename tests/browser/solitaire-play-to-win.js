// Will & Kat Solitaire on the shared table, hints that lead to a win, the Finish button, the win moment, the out-of-moves card, turning the phone and the download size
const L=require('./lib.js');const fs=require('fs'),path=require('path');const res=[];const ok=(n,c,d)=>{res.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(d!=null?' :: '+JSON.stringify(d):''))};
(async()=>{const q=await L.start({url:process.env.FML_URL||'http://127.0.0.1:8765/index.html',w:390,h:844});const {p,ev,tap}=q;const sleep=L.sleep;let bytes={};p.on('response',r=>{const u=new URL(r.url());if(/\/assets\/(cards|cafe)\//.test(u.pathname)){const f=path.join(__dirname,'../..',u.pathname);if(fs.existsSync(f))bytes[u.pathname]=fs.statSync(f).size}});
await sleep(1500);await ev(()=>{const e=document.getElementById('obgIntro');if(e)e.remove();const S=window.FML.S;S.tut=S.tut||{};S.tut.solc=1;S.arc=S.arc||{};S.arc.solc={wins:{},total:0,back:'union',draw:1,suits:1,best:0,stars:{},rc1:1,opt:{anim:'instant'},seen:Object.fromEntries(window.FML_SOL.SC_V.map(v=>[v.id,1]))}});
const wait=async(f,ms)=>{const t=Date.now();while(Date.now()-t<ms){if(await ev(f))return true;await sleep(100)}return false};
const open=()=>wait(()=>window.FML.loop&&window.FML.loop.api&&!!document.getElementById('scH'),9000);
// Will & Kat: opens on the shared table with all 52 cards
await ev(()=>window.FML.solPlay(2,1));await open();await sleep(900);
const wk=await ev(()=>{const P=window.FML.loop.api.P;const ids=Object.values(P).flatMap(p=>p.cards.map(c=>c.id));return {n:new Set(ids).size,up:Object.values(P).filter(x=>x.type==='found').reduce((a,x)=>a+x.cards.length,0),t:[0,1,2,3,4,5,6].map(i=>P['t'+i].cards.length),home:document.getElementById('schud').textContent,title:document.body.innerText.includes('Will & Kat Solitaire')}});
ok('Will & Kat Solitaire deals all 52 cards on the shared table',wk.n===52&&wk.up+wk.t.reduce((a,b)=>a+b,0)===28&&wk.title,wk);
// play by asking the solver from each position, the way Hint does, until Finish appears
const play=()=>ev(async()=>{const X=window.FML_SOL,api=window.FML.loop.api;const line=X.scFindWin(api.R,{ms:9000});if(!line)return {line:null};let n=0;for(const m of line){if(document.getElementById('scA'))break;if(m.stock)api.stock();else{const c=api.P[m.from].cards[m.i];if(!c)break;const el=()=>document.querySelector(`#scw .ck[data-id="${c.id}"]`);if(!api.R.pick(api.P[m.from],m.i)||!api.R.drop(api.P[m.to],api.R.pick(api.P[m.from],m.i)))break;api.move(m.from,m.i,m.to)}n++;await new Promise(r=>setTimeout(r,12))}return {line:line.length,n}});
let fin=false;const log=[];for(let k=0;k<8&&!fin;k++){const r=await play();log.push(r);fin=await wait(()=>!!document.getElementById('scA')||!!document.getElementById('soP'),1200);if(!r.line)break}
ok('following the hints leads to the Finish button',fin,log);
if(await ev(()=>!!document.getElementById('scA'))){await q.shot('sol_finish');await tap('#scA')}
ok('the win shows and the deal is saved as won',await wait(()=>!!document.getElementById('soP'),15000)&&await ev(()=>!!(window.FML.S.arcade.sol&&(window.FML.S.arcade.sol.done||window.FML.S.arcade.sol)[2])),await ev(()=>window.FML.S.arcade.sol));
// hint in the collection: highlights a card and says what to do
await ev(()=>{const b=document.getElementById('soP');document.querySelectorAll('.modal,#modal').forEach(()=>{});window.FML.S.arc.solc.opt.anim='gentle';window.FML.solcPlay('klondike',{seed:777})});await sleep(600);await open();await sleep(2200);await ev(()=>{const m=document.getElementById('modalX');if(m)m.click()});
await tap('#scH');await sleep(300);const h=await ev(()=>({t:document.getElementById('scmsg').textContent,mv:window.FML.loop.api.moves()}));ok('Hint says which card goes where and does not use a move',/\w{3}/.test(h.t)&&h.mv===0,h);
await q.shot('sol_hint');
// out of moves: the card offers a way on
const st=await ev(async()=>{const api=window.FML.loop.api,P=api.P;const all=Object.values(P).flatMap(x=>x.cards);for(const k in P)P[k].cards=[];const c=(r,s)=>{const x=all.find(y=>y.r===r&&y.s===s);x.up=true;return x};[[13,0],[12,3],[10,0],[8,0],[6,0],[4,0],[2,0]].forEach(([r,s],i)=>P['t'+i].cards=[c(r,s)]);api.render();return Object.keys(api).join()});
await ev(()=>{const api=window.FML.loop.api;api.P.stock.cards=[];api.P.waste.cards=[];api.stock()});const stuck=await wait(()=>!!document.getElementById('skU'),2500);ok('when no useful move is left, a card says so and offers Undo or a new deal',stuck,st);if(stuck)await q.shot('sol_stuck');
// turning the phone keeps every card on screen
await ev(()=>window.FML.solcPlay('spider',{seed:5}));await sleep(600);await open();await sleep(1200);for(const [w,hh] of [[844,390],[390,844]]){await p.setViewportSize({width:w,height:hh});await sleep(1300);const off=await ev(()=>{const s=document.getElementById('stageWrap').getBoundingClientRect();return [...document.querySelectorAll('#scw .ck')].filter(e=>{const r=e.getBoundingClientRect();return r.left<s.left-2||r.right>s.right+2||r.bottom>s.bottom+2||r.top<s.top-2}).length});ok(`turned to ${w} by ${hh}, every card stays on the table`,off===0,off)}
// every room, for the props and the download size
for(const r of ['dad','beach','flamingo','porch','highland','library','lake','fort']){await ev(r=>{window.FML.S.arc.solc.room=r;window.FML.solcPlay('klondike',{seed:3})},r);await sleep(1500)}
const mb=Object.values(bytes).reduce((a,b)=>a+b,0)/1048576;ok('all the table pictures and props together are under 5 MB',mb>.3&&mb<5,{mb:+mb.toFixed(2),files:Object.keys(bytes).length});
const errs=q.logs.filter(l=>/error|404/i.test(l)&&!/AudioContext|favicon/.test(l));ok('no errors on the page',!errs.length,errs.slice(0,3));
console.log(res.every(Boolean)?'ALL PASS':'SOME FAILED');await q.b.close()})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
