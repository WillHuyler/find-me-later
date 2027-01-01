// Holy Cow: the hoof gets the screen, the menu behind a button, six volume sliders, barn music that fades back under the tools
const L=require('./lib.js');const W=+process.argv[2]||390,H=+process.argv[3]||844;const OUT=process.env.OUT||__dirname+'/out';
const res=[];const ok=(n,c,d)=>{res.push([c,n,d]);console.log((c?'PASS ':'FAIL ')+n+(d!=null?' :: '+(typeof d==='string'?d:JSON.stringify(d)):''))};
(async()=>{const q=await L.start({url:process.env.FML_URL||'http://127.0.0.1:8765/index.html',w:W,h:H});const {p,ev,tap}=q;const sleep=L.sleep;const errs=[];p.on('pageerror',e=>errs.push(e.message));
await sleep(2500);await ev(()=>{const e=document.getElementById('obgIntro');if(e)e.remove();const S=window.FML.S;S.tut.hoof2=1;S.music=true;S.sfx=true});
await ev(()=>window.FML.GREG.hoof.pick());await sleep(700);await tap('#modal [data-c="0"], #modal .hcl button');await sleep(300);
const started=await ev(async()=>{if(window.FML.mode!=='hoof'){const b=[...document.querySelectorAll('#modal button')].find(b=>/^1\./.test(b.textContent.trim()));if(b)b.click()}await new Promise(r=>setTimeout(r,4000));return window.FML.mode});
const area=await ev(()=>{const sw=document.getElementById('stageWrap').getBoundingClientRect();const pn=document.getElementById('panel');return {stage:Math.round(sw.height),win:innerHeight,panel:getComputedStyle(pn).display,full:document.getElementById('app').classList.contains('hcfull')}});
ok('the hoof gets the whole screen: the menu bar is tucked away',started==='hoof'&&area.panel==='none'&&area.full&&area.stage>=area.win*.82,area);
await tap('#hcGo');await sleep(3800);await p.screenshot({path:OUT+'/hc1_work.png'});
const mus=await ev(()=>({mus:window.FML_SOUND&&window.FML_SOUND.KITA?true:false}));
// the menu button
await tap('#hcMenuB');await sleep(400);const m=await ev(()=>['hcmC','hcmQ','hcmD','hcmU','hcmS','hcmH','hcmL','hcmX'].filter(i=>document.getElementById(i)).length);ok('the ☰ button opens the game menu with every choice that was in the bar',m===8,m);
await tap('#hcmS');await sleep(400);const sl=await ev(()=>({n:document.querySelectorAll('[data-vol]').length,q:!!document.getElementById('hcQM'),hp:!!document.getElementById('hcHP')}));
ok('Sound has six sliders, music in the Quiet Barn, and a headphone setting',sl.n===6&&sl.q&&sl.hp,sl);await p.screenshot({path:OUT+'/hc1_sound.png'});
const vol=await ev(async()=>{const r=document.querySelector('[data-vol="tools"]');r.value=40;r.dispatchEvent(new Event('input'));await new Promise(r=>setTimeout(r,100));return window.FML.S.arc.hoof.vol.tools});ok('moving a slider saves that volume',vol===.4,vol);
await tap('#hcSX');await sleep(300);
// brushing: the tool sound plays and the music steps back
await ev(()=>{const b=document.querySelector('#hcTray .hct[data-t="brush"]');if(b)b.click()});await sleep(300);
const d0=await ev(()=>window.FML.loop.api.game().G.stats.dirt);
const path=[];for(let y=230;y<600;y+=10){path.push([60,y]);path.push([330,y+5])}
const mid=async()=>{await q.touch('touchStart',[path[0]]);for(let i=1;i<path.length;i++){await q.touch('touchMove',[path[i]]);await sleep(14);if(i===20)q._duck=await ev(()=>window.FML.FML_HCA?0:0)}await q.touch('touchEnd',[])};
await q.touch('touchStart',[path[0]]);let ducked=null;for(let i=1;i<path.length;i++){await q.touch('touchMove',[path[i]]);await sleep(14);if(i===30)ducked=await ev(()=>{try{return window.FML_HC.HCA.duckV}catch(e){return 'n/a'}})}await q.touch('touchEnd',[]);
for(let k=0;k<3;k++)await q.drag(path,14);await sleep(500);const d1=await ev(()=>window.FML.loop.api.game().G.stats.dirt);
ok('brushing takes the mud off in a few passes',d1<d0*.5,{d0,d1:+d1.toFixed(3)});
ok('the music steps back while the brush is on the hoof',ducked===.35,ducked);
await sleep(1800);const undk=await ev(()=>window.FML_HC.HCA.duckV);ok('and comes back when the finger lifts',undk===1,undk);
await p.screenshot({path:OUT+'/hc1_brushed.png'});
// leaving puts the menu bar back and stops the music
await ev(()=>window.FML.arcadeHome());await sleep(700);const back=await ev(()=>({full:document.getElementById('app').classList.contains('hcfull'),mus:window.FML_HC.HCA.mus}));ok('leaving brings the menu bar back and stops the barn music',!back.full&&!back.mus,back);
ok('no console errors',errs.length===0,errs.slice(0,2).join(' | '));
console.log(res.filter(r=>!r[0]).length?'SOME FAILED':'ALL PASS');await q.b.close()})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
