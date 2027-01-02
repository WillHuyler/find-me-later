// rooms, card art, the angled view, dark and high-contrast cards, drag distance and screen-reader names: the hand never resets
const L=require('./lib.js');const W=+process.argv[2]||390,H=+process.argv[3]||844;const OUT=__dirname+'/out';
const res=[];const ok=(n,c,d)=>{res.push([c,n,d]);console.log((c?'PASS ':'FAIL ')+n+(d!=null?' :: '+(typeof d==='string'?d:JSON.stringify(d)):''))};
(async()=>{const q=await L.start({url:process.env.FML_URL||'http://127.0.0.1:8765/index.html',w:W,h:H});const {p,ev,tap}=q;const sleep=L.sleep;const errs=[];p.on('pageerror',e=>errs.push(e.message));
await sleep(2500);await ev(()=>{const e=document.getElementById('obgIntro');if(e)e.remove();const S=window.FML.S;S.tut.solc=1;S.arc=S.arc||{};S.arc.solc={wins:{},total:5,back:'otter',draw:1,suits:1,dad:{felt:'#3a5a3a',plaque:'',back:'otter'},best:0,stars:{},opt:{anim:'instant',autoUp:false,lp:false,left:false,snd:'off'},seen:{klondike:1}}});
await ev(()=>window.FML.solcPlay('klondike',{fresh:true}));await sleep(4000);
await ev(()=>{const api=window.FML.loop.api;api.stock();api.stock();api.stock()});await sleep(400);
const snap=()=>ev(()=>JSON.stringify(Object.fromEntries(Object.entries(window.FML.loop.api.P).map(([k,p])=>[k,p.cards.map(c=>c.id+(c.up?'u':'d'))]))));const s0=await snap();const m0=await ev(()=>window.FML.loop.api.moves());
await tap('#scMenu');await sleep(450);await tap('#scO');await sleep(500);const rooms=await ev(()=>document.querySelectorAll('.scrooms button').length);ok('the settings sheet offers 13 rooms, the Legacy Room first',rooms===13,rooms);
await tap('.scrooms button[data-v="aquarium"]');await sleep(1200);await tap('.scseg[data-k="look"] button[data-v="dark"]');await tap('.scseg[data-k="view"] button[data-v="angled"]');await tap('.scseg[data-k="touch"] button[data-v="long"]');await tap('#soK');await sleep(900);
const a1=await ev(()=>({room:window.FML.loop.api.room(),dk:document.getElementById('scw').classList.contains('dk'),tilt:document.getElementById('scw').classList.contains('tilt'),opt:window.FML.S.arc.solc.opt,moves:window.FML.loop.api.moves()}));const s1=await snap();
ok('changing the room, the card look and the view keeps the hand exactly as it was',a1.room==='aquarium'&&a1.dk&&a1.tilt&&a1.opt.touch==='long'&&s1===s0&&a1.moves===m0,{room:a1.room,dk:a1.dk,tilt:a1.tilt,same:s1===s0});
await p.screenshot({path:OUT+'/s2_room.png'});
await tap('#scMenu');await sleep(450);await tap('#scDecks');await sleep(500);const arts=await ev(()=>({n:document.querySelectorAll('[data-art]').length,locked:document.querySelectorAll('[data-art]:disabled').length}));ok('the Cards sheet shows 12 art sets, some still to unlock',arts.n===12&&arts.locked>0,arts);
await tap('[data-art="beach"]');await sleep(500);await tap('#artX');await sleep(500);const s2=await snap();const a2=await ev(()=>({cls:document.getElementById('scw').className,art:window.FML.S.arc.solc.art}));
ok('picking new card art redraws the cards and keeps the hand',a2.art==='beach'&&/art-beach/.test(a2.cls)&&s2===s0,a2);
// screen reader names: face-up cards say what they are, face-down ones do not give themselves away
const ar=await ev(()=>{const api=window.FML.loop.api;const cards=[];for(const k in api.P)for(const c of api.P[k].cards)cards.push(c);const up=cards.find(c=>c.up),dn=cards.find(c=>!c.up);const eu=document.querySelector(`#scw .ck[data-id="${up.id}"]`),ed=document.querySelector(`#scw .ck[data-id="${dn.id}"]`);return {up:eu.getAttribute('aria-label'),r:up.r,s:up.s,dn:ed.getAttribute('aria-label'),hidden:ed.querySelector('.fa').getAttribute('aria-hidden')}});
ok('face-up cards are named for screen readers, face-down cards stay hidden',/ of (spades|hearts|diamonds|clubs)$/.test(ar.up)&&ar.dn==='Face-down card'&&ar.hidden==='true',ar);
// high contrast
await ev(()=>{window.FML.S.arc.solc.opt.look='contrast';window.FML.loop.api.relayout()});await sleep(300);const hc=await ev(()=>document.getElementById('scw').classList.contains('hc'));ok('high contrast cards switch on',hc,hc);
// master volume in the arcade settings
await ev(()=>window.FML.arcadeHome());await sleep(700);const mv=await ev(()=>{try{window.FML.openSettings&&window.FML.openSettings()}catch(e){}return !!document.querySelector('[data-v="master"]')});ok('the sound settings include a master volume',mv,mv);
ok('no console or WebGL errors',errs.length===0,errs.slice(0,2).join(' | '));
console.log(res.filter(r=>!r[0]).length?'SOME FAILED':'ALL PASS');await q.b.close()})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
