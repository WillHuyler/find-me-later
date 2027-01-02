// the solitaire adventure: 12 chapters, every hand proved winnable, chapter list and album, and real-tap play of a TriPeaks-layout, a Golf and a Pyramid hand
const L=require('./lib.js');const W=+process.argv[2]||390,H=+process.argv[3]||844;const OUT=process.env.OUT||__dirname+'/out';
const res=[];const ok=(n,c,d)=>{res.push([c,n,d]);console.log((c?'PASS ':'FAIL ')+n+(d!=null?' :: '+(typeof d==='string'?d:JSON.stringify(d)):''))};
(async()=>{const q=await L.start({url:process.env.FML_URL||'http://127.0.0.1:8765/index.html',w:W,h:H});const {p,ev,tap}=q;const sleep=L.sleep;const errs=[];p.on('pageerror',e=>errs.push(e.message));
await sleep(2500);await ev(()=>{const e=document.getElementById('obgIntro');if(e)e.remove();const S=window.FML.S;S.tut.solc=1;S.arc=S.arc||{};S.arc.solc=S.arc.solc||{wins:{},total:5,back:'otter',draw:1,suits:1,dad:{felt:'#3a5a3a',plaque:'',back:'otter'},best:0,stars:{},seen:{}};S.arc.solc.opt={anim:'instant',autoUp:false,lp:false,left:false,snd:'off'}});
if(!process.env.SKIPPROOF){const proof=await ev(()=>{const out=[];const F=window.FML_SOL;F.SC_CAMP.forEach((ch,ci)=>ch.deals.forEach((d,lv)=>{const r=F.scCampSolve(ch,lv,ch.g==='pyramid'?1.5e6:8e5);const best=ch.g==='pyramid'?r.passes:r.left;if(!(r.win&&r.complete&&best===d[1]))out.push([ch.id,lv,d,r.win,r.complete,best])}));return {n:F.SC_CAMP.reduce((a,c)=>a+c.deals.length,0),bad:out,ids:F.SC_CAMP.map(c=>c.id+':'+c.deals.length)}});
 ok('all 240 hands in 12 chapters are proved winnable, with star goals inside what each hand allows',proof.n===240&&proof.bad.length===0,proof.bad.length?proof.bad.slice(0,4):proof.ids)}

await ev(()=>window.FML.GREG.solc.pick());await sleep(600);await tap('#scCampB');await sleep(900);
const map=await ev(()=>({n:document.querySelectorAll('[data-chap]').length,open:document.querySelectorAll('[data-chap]:not(:disabled)').length,h2:document.querySelector('#mcard h2').textContent}));
ok('the adventure opens on a list of 12 chapters with only the first one open',map.n===12&&map.open===1,map);await p.screenshot({path:OUT+'/c2_map_new.png'});
// clear 10 hands in chapter 1 and chapter 2 opens
await ev(()=>{const C=window.FML_SOL.scCampStore('beach');for(let i=0;i<10;i++)C.stars[i]=2;window.FML.S.arc.solc.camp.beach=C;document.getElementById('sccX').click();window.FML_SOL.scCampMap()});await sleep(500);
const m2=await ev(()=>document.querySelectorAll('[data-chap]:not(:disabled)').length);ok('clearing 10 hands in a chapter opens the next one',m2===2,m2);
// open everything and paint every picture in full for the contact sheet
await ev(()=>{const F=window.FML_SOL;F.SC_CAMP.forEach(ch=>{const C=F.scCampStore(ch.id);for(let i=0;i<20;i++)C.stars[i]=3});document.getElementById('sccX').click();F.scCampMap()});await sleep(700);
const m3=await ev(()=>document.querySelectorAll('[data-chap]:not(:disabled)').length);ok('with hands cleared, all 12 chapters open',m3===12,m3);await p.screenshot({path:OUT+'/c2_map_all.png'});
for(let i=0;i<12;i++){await ev(i=>{document.getElementById('sccX')&&document.getElementById('sccX').click();window.FML_SOL.scCamp(i)},i);await sleep(350);const el=await p.$('#sccArt');await el.screenshot({path:OUT+`/c2_art_${i}.png`})}
await ev(()=>{document.getElementById('sccX').click();window.FML_SOL.scAlbum()});await sleep(500);const al=await ev(()=>({cards:document.querySelectorAll('.sccal .mc:not(.off)').length,t:document.querySelector('.sccal').textContent.slice(0,120)}));
ok('the memory album shows a memory for every finished chapter',al.cards===12,al);await p.screenshot({path:OUT+'/c2_album.png'});
// reset progress, then play real hands with taps
await ev(()=>{window.FML.S.arc.solc.camp={};document.getElementById('sccX').click()});
const playLine=async(ci,lv)=>{await ev(([ci,lv])=>{const F=window.FML_SOL;const ch=F.SC_CAMP[ci];for(let k=0;k<ci;k++){const C=F.scCampStore(F.SC_CAMP[k].id);for(let i=0;i<10;i++)C.stars[i]=C.stars[i]||1}window.FML.solcPlay(ch.g,{camp:{ch:ci,lv}})},[ci,lv]);await sleep(4500);
 const info=await ev(([ci,lv])=>{const F=window.FML_SOL;const ch=F.SC_CAMP[ci];const r=F.scCampSolve(ch,lv,1.5e6);return {g:ch.g,path:r.path,hud:document.getElementById('schud').textContent}},[ci,lv]);let taps=0;
 for(const st of info.path){let sel=null;if(info.g==='pyramid'){const [a,i]=st;if(a==='d'){sel=await ev(()=>{const s=window.FML.loop.api.P.stock.cards;return s.length?'#scw .ck[data-id="'+s[s.length-1].id+'"]':'#scw .slot[data-p="stock"]'})}else if(a==='w'){sel=await ev(()=>{const w=window.FML.loop.api.P.waste.cards;return '#scw .ck[data-id="'+w[w.length-1].id+'"]'})}else sel=await ev(i=>'#scw .ck[data-id="'+window.FML.loop.api.P.pyr.cards[i].id+'"]',i)}
  else if(st<0)sel=await ev(()=>{const s=window.FML.loop.api.P.stock.cards;return '#scw .ck[data-id="'+s[s.length-1].id+'"]'});else sel=await ev(i=>'#scw .ck[data-id="'+window.FML.loop.api.P.lay.cards[i].id+'"]',st);
  await tap(sel,{wait:70});taps++}
 for(let k=0;k<70&&!(await ev(()=>!!document.getElementById('scwR')&&document.getElementById('modal').classList.contains('on')));k++)await sleep(120);await sleep(500);return {hud:info.hud,taps,h2:await ev(()=>document.querySelector('#mcard h2')&&document.querySelector('#mcard h2').textContent),stars:await ev(id=>window.FML_SOL.scCampStore(id).stars,await ev(ci=>window.FML_SOL.SC_CAMP[ci].id,ci))}};
const gHeart=await playLine(2,0);ok('a heart-layout TriPeaks hand, played with taps, is won with three stars',gHeart.stars[0]===3&&/perfect/i.test(gHeart.h2||''),gHeart);await p.screenshot({path:OUT+'/c2_heart_win.png'});
await ev(()=>document.getElementById('scwR').click());await sleep(4200);await p.screenshot({path:OUT+'/c2_heart.png'});
const gGolf=await playLine(1,0);ok('a Golf hand, played with taps, is won with three stars',gGolf.stars[0]===3&&/perfect/i.test(gGolf.h2||''),gGolf);
await ev(()=>document.getElementById('scwR').click());await sleep(4200);await p.screenshot({path:OUT+'/c2_golf.png'});
const gPyr=await playLine(3,0);ok('a Pyramid hand, played with taps, is won with three stars and the pass count in the hand bar',gPyr.stars[0]===3&&/perfect/i.test(gPyr.h2||'')&&/Pass 1 of 3/.test(gPyr.hud),gPyr);
await ev(()=>document.getElementById('scwR').click());await sleep(4200);await p.screenshot({path:OUT+'/c2_pyr.png'});
// 1662 in Pyramid shows the next card in the deck, once
const pk=await ev(async()=>{const api=window.FML.loop.api;const t=api.P.stock.cards[api.P.stock.cards.length-1];document.getElementById('scP').click();await new Promise(r=>setTimeout(r,200));const m1=document.getElementById('scmsg').textContent;document.getElementById('scP').click();await new Promise(r=>setTimeout(r,200));return {m1,m2:document.getElementById('scmsg').textContent,r:t.r}});
ok('in Pyramid, 1662 names the next card in the deck, once a hand',/Next card in the deck/.test(pk.m1)&&/One peek/.test(pk.m2),pk);
// Take a 90
await tap('#scMenu');await sleep(450);await tap('#sc90');await sleep(400);const t90=await ev(()=>document.querySelector('#mcard h2').textContent);await sleep(400);await tap('#s90');await sleep(500);const back90=await ev(()=>!document.getElementById('modal').classList.contains('on'));ok('Take a 90 pauses with a calm screen and goes back to the hand',/wait/.test(t90)&&back90,{t90,back90});
// Pyramid: the deck can be turned over twice, then it stops
const turns=await ev(async()=>{const api=window.FML.loop.api;for(let g=0;g<100;g++)api.stock();await new Promise(r=>setTimeout(r,400));const before=api.P.stock.cards.length+'/'+api.P.waste.cards.length;api.stock();return {passes:api.R.passes,stock:api.P.stock.cards.length,before,after:api.P.stock.cards.length+'/'+api.P.waste.cards.length,msg:document.getElementById('scmsg').textContent}});
ok('in Pyramid the deck turns over twice and then stops',turns.passes===2&&turns.stock===0&&turns.before===turns.after,turns);
ok('no console or WebGL errors',errs.length===0,errs.slice(0,2).join(' | '));
console.log(res.filter(r=>!r[0]).length?'SOME FAILED':'ALL PASS');await q.b.close()})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
