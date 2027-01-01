// The Legacy Card Room: it opens Klondike in the Macmillan Legacy Room with the Legacy deck, cards play, Continue comes back
const L=require('./lib.js');const W=+process.argv[2]||390,H=+process.argv[3]||844;const OUT=__dirname+'/out';
const res=[];const ok=(n,c,d)=>{res.push([c,n,d]);console.log((c?'PASS ':'FAIL ')+n+(d!=null?' :: '+(typeof d==='string'?d:JSON.stringify(d)):''))};
(async()=>{const q=await L.start({url:process.env.FML_URL||'http://127.0.0.1:8765/index.html',w:W,h:H});const {p,ev,tap}=q;const sleep=L.sleep;const errs=[];p.on('pageerror',e=>errs.push(e.message));
await sleep(2500);await ev(()=>{const e=document.getElementById('obgIntro');if(e)e.remove();const S=window.FML.S;S.tut=S.tut||{};S.tut.solc=1});
await ev(()=>window.FML.GREG.solc.pick());await sleep(900);
ok('the table list starts with The Legacy Card Room',await ev(()=>{const b=document.querySelector('#scList .scrow');return !!b&&b.id==='scLegB'&&/Legacy Card Room/.test(b.textContent)}));
await tap('#scLegB');await sleep(3500);for(let k=0;k<3;k++){await ev(()=>{const md=document.getElementById('modal');if(md&&md.classList.contains('on')){const b=[...md.querySelectorAll('button')].pop();if(b)b.click()}});await sleep(500)}
const st=await ev(()=>({room:window.FML.loop.api.room(),aged:document.getElementById('scw').classList.contains('aged'),n:document.querySelectorAll('#scw .ck').length,back:getComputedStyle(document.querySelector('#scw .ck.dn .ba')).backgroundImage.slice(0,40),real:!!document.querySelector('#scw .ck:not(.dn) svg.rcface')}));
ok('Klondike opens in the Macmillan Legacy Room with all 52 cards',st.room==='legacy'&&st.n===52,st);
ok('the Legacy deck is used: maroon back and aged ivory faces',st.aged&&/svg/.test(st.back)&&st.real,st);
await p.screenshot({path:OUT+'/legacy_room.png'});
const before=await ev(()=>window.FML.loop.api.moves());await ev(()=>window.FML.loop.api.stock());await sleep(900);const after=await ev(()=>window.FML.loop.api.moves());
ok('drawing from the stock counts as a move',after>before,{before,after});
await ev(()=>window.FML.GREG.solc.pick());await sleep(900);
ok('after a game is started, the Legacy Card Room offers Continue',await ev(()=>/Continue/.test(document.getElementById('scLegB').textContent)));
ok('no page errors',errs.length===0,errs.slice(0,3));
console.log(res.filter(r=>!r[0]).length?'SOME FAILED':'ALL PASS');await q.b.close()})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
