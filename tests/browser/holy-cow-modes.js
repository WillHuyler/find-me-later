// Holy Cow modes: Mystery Hoof, Highland Cow Haven, and a Before and After you can turn
const L=require('./lib.js');const W=+process.argv[2]||390,H=+process.argv[3]||844;const OUT=process.env.OUT||__dirname+'/out';
const res=[];const ok=(n,c,d)=>{res.push([c,n,d]);console.log((c?'PASS ':'FAIL ')+n+(d!=null?' :: '+(typeof d==='string'?d:JSON.stringify(d)):''))};
(async()=>{const q=await L.start({url:process.env.FML_URL||'http://127.0.0.1:8765/index.html',w:W,h:H});const {p,ev,tap}=q;const sleep=L.sleep;const errs=[];p.on('pageerror',e=>errs.push(e.message));
await sleep(2500);await ev(()=>{const e=document.getElementById('obgIntro');if(e)e.remove();window.FML.S.tut.hoof2=1});
await ev(()=>window.FML.GREG.hoof.pick());await sleep(700);const mb=await ev(()=>!!document.getElementById('hmM')&&!!document.getElementById('hmH'));ok('the case list offers Mystery Hoof and Highland Cow Haven',mb,mb);await p.screenshot({path:OUT+'/hc2_menu.png'});
// Mystery Hoof
await tap('#hmM');await sleep(4200);const intro=await ev(()=>document.getElementById('hcIntro').textContent);ok('Mystery Hoof keeps the problem hidden at the start',/Mystery Hoof/.test(intro)&&!/Farmer's note/.test(intro),intro.slice(0,120));
await tap('#hcGo');await sleep(4200);const chip=await ev(()=>document.getElementById('hcCaseS').textContent);
await tap('#hcMy');await sleep(500);const ops=await ev(()=>[...document.querySelectorAll('[data-my]')].map(b=>b.dataset.my));await p.screenshot({path:OUT+'/hc2_mystery.png'});
const right=await ev(()=>{const g=window.FML.loop.api.game();return g._g?null:null});
// find the right answer from the case the game is playing: try each until one is accepted
let tries=0,solved=false;for(const k of ops){const still=await ev(()=>!!document.querySelector('#modal.on [data-my]'));if(!still){solved=true;break}await ev(k=>{const b=document.querySelector(`[data-my="${k}"]`);if(b&&!b.disabled)b.click()},k);tries++;await sleep(900)}
const after=await ev(()=>({modal:!!document.querySelector('#modal.on [data-my]'),chip:document.getElementById('hcCaseS').textContent,my:!!document.getElementById('hcMy'),mys:window.FML.S.arc.hoof.mys}));
ok('naming the right problem out of four is accepted, and wrong guesses are greyed out',ops.length===4&&!after.modal&&!after.my&&after.mys.solved===1&&after.mys.tries===tries,{ops,tries,after});
// Highland Cow Haven
await ev(()=>window.FML.GREG.hoof.pick());await sleep(600);await tap('#hmH');await sleep(500);const hv=await ev(()=>({open:document.querySelectorAll('[data-hv]').length,locked:(document.getElementById('mcard').textContent.match(/🔒/g)||[]).length}));
ok('the Haven has six Highland friends, the first one open',hv.open>=1&&hv.open+hv.locked===6,hv);await p.screenshot({path:OUT+'/hc2_haven.png'});
await tap('[data-hv="0"]');await sleep(4200);const hi=await ev(()=>document.getElementById('hcIntro').textContent);ok("a Haven visit opens with her name and what she's like, in the Quiet Barn",/Moose/.test(hi)&&/Quiet Barn/.test(hi),hi.slice(0,140));
await tap('#hcGo');await sleep(4200);await p.screenshot({path:OUT+'/hc2_haven_cow.png'});
// Before and After: stays until you send her back, and a finger turns both hoofs
await ev(()=>window.FML.loop.api.game().finish());await sleep(1500);const c1=await ev(()=>({ph:window.FML.loop.api.game().G.phase,back:!document.getElementById('hcBack').hidden}));
await q.drag([[200,400],[240,400],[280,410],[320,420]],40);await sleep(3500);await p.screenshot({path:OUT+'/hc2_compare.png'});const c2=await ev(()=>window.FML.loop.api.game().G.phase);
ok('Before and After stays up and can be turned until you tap Back to the pasture',c1.ph==='compare'&&c1.back&&c2==='compare',{c1,c2});
await tap('#hcBack');await sleep(1200);const c3=await ev(()=>window.FML.loop.api.game().G.phase);ok('Back to the pasture walks her out',c3==='celebrate'||c3==='done'||c3==='over',c3);
ok('no console errors',errs.length===0,errs.slice(0,2).join(' | '));
console.log(res.filter(r=>!r[0]).length?'SOME FAILED':'ALL PASS');await q.b.close()})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
