const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
const errors=[];const vc=new VirtualConsole();vc.on('jsdomError',e=>{if(!/Could not load (link|img|image)|fonts.googleapis|Not implemented: HTMLMediaElement|stylesheet/i.test(e.message))errors.push('jsdomError '+e.message)});vc.on('error',e=>errors.push('console.error '+e));
function make(store){const dom=new JSDOM(html,{url:'https://example.org/',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){w.FML_TEST=true;if(store)for(const k in store)w.localStorage.setItem(k,store[k]);w.Element.prototype.animate=function(){return {onfinish:null}};w.addEventListener('error',e=>errors.push('window error '+e.message))}});return dom}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let dom=make(),W=dom.window,D=W.document;
const $=s=>D.querySelector(s);
const log=(...a)=>console.log(...a);
function click(el){if(!el)throw new Error('no element to click');el.dispatchEvent(new W.MouseEvent('click',{bubbles:true}))}
async function until(cond,{talk=true,max=4000,label=''}={}){for(let i=0;i<max;i++){const r=cond();if(r)return r;if(talk&&$('#talk'))click($('#talk'));await sleep(5)}throw new Error('timeout waiting: '+label+' | mode='+W.FML.mode+' panel='+($('#panel').textContent.slice(0,160)))}
const btn=t=>[...D.querySelectorAll('#panel button, #modal.on #mcard button, #modal.on #mcard a')].find(b=>b.textContent.includes(t));
const hot=id=>D.querySelector(`#stage [data-hot="${id}"]`);
async function choose(t){const b=await until(()=>btn(t),{label:'choice '+t});click(b)}
async function hotTap(id){const h=await until(()=>hot(id),{label:'hot '+id});click(h);await sleep(15)}
async function key(k){click(await until(()=>D.querySelector(`[data-k="${k}"]`),{label:'key '+k}))}
async function code(c){for(const ch of c)await key(ch);await key('GO');await sleep(10)}
const S=()=>W.FML.S;
const IMG={};for(const n of ['kat','will','us'])IMG[n]='data:image/jpeg;base64,'+fs.readFileSync((require('path').join(__dirname,'..','img')+'/')+n+'.jpg').toString('base64');
fs.mkdirSync(require('path').join(__dirname,'snaps'),{recursive:true});
function snap(name){let x=D.querySelector('#stage').outerHTML.replace('<svg id="stage"','<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="360" height="480" id="stage"');x=x.replace(/href="img\/(\w+)\.jpg"/g,(m,n)=>'href="'+IMG[n]+'"');fs.writeFileSync((require('path').join(__dirname,'snaps')+'/')+name+'.svg',x)}
(async()=>{
 // TITLE
 await until(()=>$('#tGo'),{label:'title'});log('title ok:',$('#tGo').textContent);snap('01title');click($('#tGo'));
 // PROLOGUE
 await until(()=>hot('env'),{label:'env'});snap('02porch');await hotTap('env');await until(()=>$('#modal.on #mOk'),{label:'invite modal'});click($('#modal.on #mOk'));
 await until(()=>btn('Turquoise silk'),{label:'gown'});log('prologue ok, beat',S().ch1.beat,'moments',Object.keys(S().moments));
 await choose('Turquoise silk');await choose('Gold sequins');await sleep(30);snap('03wardrobe');
 // LOBBY
 await until(()=>$('#goEl'),{label:'lobby explore'});log('lobby reached; outfits',JSON.stringify(S().outfit));
 for(const id of ['still','still','still','otter','cow','flamingo','rabbit','rabbit','rabbit','nowork','desk']){await until(()=>$('#goEl'),{label:'explore '+id});await hotTap(id)}
 await until(()=>$('#goEl'),{label:'explore again'});log('lobby eggs',Object.keys(S().eggs).join(','));
 snap('04lobby');click($('#goEl'));
 // ELEVATOR
 await until(()=>D.querySelector('[data-k="GO"]'),{label:'keypad'});
 snap('05elevator');await code('123');await until(()=>D.querySelector('[data-k="GO"]'),{label:'keypad2'});await code('1662');await until(()=>D.querySelector('[data-k="GO"]'),{label:'keypad3'});
 await code('90');await until(()=>D.querySelector('[data-k="GO"]'),{label:'keypad4'});
 // hint check
 click($('#bHint'));log('hint shows:',!!$('#modal.on #mOk')&&$('#mcard').textContent.slice(0,60));click($('#modal.on #mOk'));
 await hotTap('docs');await until(()=>D.querySelector('[data-k="GO"]'),{label:'keypad after docs'});await code('831');
 // BAR
 await until(()=>$('#rk'),{label:'bar read'});log('elevator ok, codes failed',S().fails.codes,'beat',S().ch1.beat);
 click($('#rk'));await until(()=>$('#rw'),{label:'rw'});click($('#rw'));
 await until(()=>$('#redo'),{label:'pour ui'});
 snap('06bar');await hotTap('menu');await until(()=>$('#redo'),{label:'after menu'});
 await hotTap('b_butter');await until(()=>$('#redo'),{label:'after butter'});
 for(const b of ['pecan','tonic','moon','cherry']){await until(()=>$('#redo'),{label:'p'});await hotTap('b_'+b)}
 await until(()=>$('#redo'),{label:'after wrong'});log('drinks failed',S().fails.drinks);
 for(const b of ['tonic','pecan','moon','cherry']){await until(()=>$('#redo'),{label:'p2'});await hotTap('b_'+b)}
 for(let i=0;i<8;i++){click(await until(()=>$('#shk'),{label:'shake'}));await sleep(3)}
 // BALLROOM
 await until(()=>D.querySelector('[data-m="u"]'),{label:'ballroom'});log('bar ok, beat',S().ch1.beat);
 const mv=async m=>{click(await until(()=>D.querySelector(`[data-m="${m}"]`),{label:'move '+m}));await sleep(8)};
 const sel=async s=>{click(await until(()=>D.querySelector(`[data-s="${s}"]`),{label:'sel '+s}));await sleep(5)};
 snap('07ballroom');await mv('u');await mv('u');await until(()=>D.querySelector('[data-m="u"]'),{label:'after caught'});
 log('caught count',S().fails.caught,'state',JSON.stringify(W.FML.loop&&W.FML.loop.api.state()));
 // BFS-derived solution: both:l both:r both:u both:r both:u both:u both:u both:u both:u both:d both:l both:u kat:u
 const sol='both:l both:r both:u both:r both:u both:u both:u both:u both:u both:d both:l both:u kat:u'.split(' ');
 for(const s of sol){const [w,d]=s.split(':');await until(()=>D.querySelector('[data-m]'),{label:'pad for '+s});await sel(w);await mv(d);log('  step',s,JSON.stringify(W.FML.loop&&W.FML.loop.api&&W.FML.loop.api.state()))}
 // VAULT
 await until(()=>btn('Because it was ours'),{label:'vault choice'});log('ballroom ok; moments',Object.keys(S().moments).length);
 snap('08vault');await choose('Because it was ours');
 // SUBMARINE
 await until(()=>$('#lb'),{label:'sub'});log('sub started');await sleep(2500);snap('09sub');
 let steer=0;await until(()=>{steer++;if(steer%40===0&&$('#lb'))click(Math.random()<.5?$('#lb'):$('#rb'));return $('#land')},{talk:true,max:20000,label:'landing'});
 log('sub done: frags',S().frags,'bumps',S().fails.bumps);
 await sleep(200);snap('10landing');click($('#land'));
 // BREAKFAST
 await until(()=>$('#flip'),{label:'flip'});await sleep(200);snap('11kitchen');
 // early flip -> runny
 click($('#flip'));await until(()=>$('#flip'),{label:'flip again'});
 await until(()=>{const L=W.FML.loop;if(L&&L.peek){const p=L.peek();if(p.done>=p.lo+3&&p.done<=p.hi-3){click($('#flip'));return true}}return false},{talk:true,max:8000,label:'flip zone'});
 // FINALE
 await until(()=>$('#modal.on #mOk'),{label:'poster'});log('poster:',$('#mcard').textContent.slice(0,80));click($('#modal.on #mOk'));
 await until(()=>btn('Go home to the Porch Light'),{label:'chapter end'});click(btn('Go home to the Porch Light'));
 await until(()=>$('#hDoors'),{label:'hub',max:6000});log('HUB reached. done=',S().ch1.done,'landing',S().landing);
 // hub: doors
 snap('12hub');click($('#hDoors'));await until(()=>D.querySelector('[data-w="culinary"]'),{label:'doors'});snap('13doors');
 for(const w of []){}
 await until(()=>D.querySelector('[data-w="nowork"]'),{label:'secret door visible'});log('doors ok; eggs',Object.keys(S().eggs).length);
 click(D.querySelector('[data-w="nowork"]'));
 // couch
 await until(()=>$('#cUp'),{label:'couch'});
 await hotTap('katc');await hotTap('katc');await hotTap('katc');snap('14couch');
 await until(()=>S().moments.couch,{talk:false,max:3000,label:'couch moment'});
 await until(()=>hot('bubble')||S().eggs.bubble,{talk:false,max:3000,label:'bubble'}).catch(()=>null);if(hot('bubble'))click(hot('bubble'));
 click($('#cUp'));await until(()=>$('#hDoors'),{label:'hub2'});
 // records
 await hotTap('record');await choose('Turquoise Tuesday');await choose('Morning Concert');await until(()=>btn('Back to the Porch Light'),{label:'rec end'});click(btn('Back to the Porch Light'));
 await until(()=>$('#hDoors'),{label:'hub3'});
 // dogs + kitchen
 await hotTap('dogs');await until(()=>$('#hDoors'),{label:'hub4'});await hotTap('dogs');await until(()=>$('#hDoors'),{label:'hub5'});await hotTap('dogs');await until(()=>$('#hDoors'),{label:'hub6'});
 await hotTap('kitchen');await until(()=>{const L=W.FML.loop;if(L&&L.peek&&$('#flip')){const p=L.peek();if(p.done>=p.lo+3&&p.done<=p.hi-3){click($('#flip'));return true}}return false},{max:8000,label:'kitchen flip'});
 await until(()=>$('#hDoors'),{label:'hub7'});
 // GAME ROOM
 click(await until(()=>$('#hGames'),{label:'hGames'}));await until(()=>D.querySelector('[data-c="fix"]'),{label:'game room'});snap('16gameroom');
 click(D.querySelector('[data-c="roll"]'));await until(()=>D.querySelector('[data-c="roll"]'),{label:'locked roll msg'});log('roll locked ok, arcade',JSON.stringify(S().arcade));
 const E=require('./fix.js');
 for(let lv=0;lv<3;lv++){
  if(lv===0){click(D.querySelector('[data-c="fix"]'))}
  await until(()=>W.FML.loop&&W.FML.loop.api&&W.FML.loop.api.tap&&$('#fU'),{label:'fix level '+lv});if(lv===1)snap('17fix');
  const L=W.FML.FIXLV[lv];
  // tap a covered screw if any
  const s0=E.fixInit(L,5);const cov=L.screws.findIndex((_,i)=>E.covered(L,s0,i));if(cov>=0){W.FML.loop.api.tap(cov);await sleep(5)}
  // hint
  click($('#bHint'));if($('#modal.on #mOk'))click($('#modal.on #mOk'));
  // solve from current state with node solver
  const memo=new Set();const key=s=>s.gone.map(b=>b?1:0).join('')+'|'+[...s.tray].sort()+'|'+s.next+'|'+s.act.map(b=>b?b.c+b.n:'-');
  const dfs=s=>{if(E.fixWon(s))return [];const k=key(s);if(memo.has(k))return null;memo.add(k);for(let i=0;i<L.screws.length;i++)if(E.fixCan(L,s,i)){const r=dfs(E.fixMove(L,s,i));if(r)return [i,...r]}return null};
  const sol=dfs(E.fixInit(L,5));
  for(const i of sol){await until(()=>W.FML.loop&&W.FML.loop.api&&W.FML.loop.api.tap,{label:'tap'});W.FML.loop.api.tap(i);await sleep(3)}
  const nextBtn=lv<2?'Next level':'Play Flamingo Roll';await until(()=>btn(nextBtn),{label:'fix win '+lv});click(btn(nextBtn));
 }
 log('fix done, arcade',JSON.stringify(S().arcade),'moment fixall',!!S().moments.fixall);
 for(let rd=0;rd<3;rd++){
  await until(()=>W.FML.loop&&W.FML.loop.api&&W.FML.loop.api.roll&&$('#rGo'),{label:'roll round '+rd});if(rd===0){click($('#rGo'));await sleep(50);click($('#rGo'));await sleep(80);snap('18roll')}
  for(let b=0;b<9;b++){const st=W.FML.loop&&W.FML.loop.api&&W.FML.loop.api.state&&W.FML.loop.api.state();if(!st||st.phase!=='aim'&&st.phase!=='power'){await sleep(20);if(!W.FML.loop||!W.FML.loop.api.roll)break}
   if(W.FML.mode!=='roll'||btn('Next round')||btn('Play Last Call'))break;await W.FML.loop.api.roll(180,0.51);await sleep(20)}
  const nb=rd<2?'Next round':'Play Last Call';await until(()=>btn(nb),{label:'roll win '+rd});click(btn(nb));
 }
 log('roll done, arcade',JSON.stringify(S().arcade));
 const CAP=6;const place=(lanes,li,d)=>W.FML.pourPlace(lanes,li,d);
 for(let lv=0;lv<3;lv++){
  await until(()=>W.FML.loop&&W.FML.loop.api&&W.FML.loop.api.send&&D.querySelector('[data-l]'),{label:'pour '+lv});
  for(let m=0;m<600;m++){const L=W.FML.loop;if(!L||!L.api||!L.api.send)break;const st=L.api.state();const lanes=st.lanes,cur=st.cur;let bs=-1e9,bi=-1;
   for(let i=0;i<5;i++){const r=place(lanes,i,cur);if(!r)continue;const ln=lanes[i];let sc=r.merges*10+r.made;if(!r.merges){const last=ln[ln.length-1];if(last===undefined)sc=2;else if(last>cur)sc=5-(last-cur)*.5-ln.length*.3;else sc=-10-ln.length}if(sc>bs){bs=sc;bi=i}}
   if(bi<0)break;await L.api.send(bi);if(m===10&&lv===1)snap('19pour');await sleep(1);if(W.FML.loop!==L)break}
  const nb=lv<2?'Next level':'Back to the Game Room';await until(()=>btn(nb)||btn('Try again'),{label:'pour end '+lv});
  if(btn('Try again')){log('pour lost at level',lv);lv--;click(btn('Try again'));continue}click(btn(nb));
 }
 log('pour done, arcade',JSON.stringify(S().arcade),'pourall',!!S().moments.pourall);
 await until(()=>D.querySelector('[data-c="pour"]'),{label:'game room end'});click($('#gB'));await until(()=>$('#hDoors'),{label:'hub after games'});
 // museum
 click($('#hMus'));await until(()=>D.querySelector('[data-r="posters"]'),{label:'museum'});
 snap('15museum');const open=[...D.querySelectorAll('[data-r]')].filter(b=>b.classList.contains('open')).map(b=>b.dataset.r);log('museum open rooms',open.join(','));
 for(const r of ['posters','timeline','jokes','wardrobe','failed','ordinary','music','original','road']){click(D.querySelector(`[data-r="${r}"]`));await sleep(5);if(!$('#modal.on #mOk'))throw new Error('room '+r+' no modal');click($('#modal.on #mOk'))}
 click($('#bAlbum'));log('album cards',D.querySelectorAll('#mcard .mcard').length);click($('#modal.on #mOk'));
 click($('#bSet'));D.querySelector('.sw[data-k="relaxed"]').click();log('relaxed now',S().relaxed);click($('#modal.on #mOk'));
 log('moments',Object.keys(S().moments).length,'of',Object.keys(W.FML.MOMENTS).length,'eggs',Object.keys(S().eggs).length,'of',Object.keys(W.FML.EGGS).length);
 log('missing moments',Object.keys(W.FML.MOMENTS).filter(k=>!S().moments[k]).join(','));log('missing eggs',Object.keys(W.FML.EGGS).filter(k=>!S().eggs[k]).join(','));
 // persistence: reload
 const store={};for(let i=0;i<W.localStorage.length;i++){const k=W.localStorage.key(i);store[k]=W.localStorage.getItem(k)}
 dom.window.close();dom=make(store);W=dom.window;D=W.document;
 await until(()=>$('#tGo'),{label:'reload title'});log('after reload title button:',$('#tGo').textContent,'moments',Object.keys(S().moments).length);
 // checkpoint: mid-chapter continue
 const st2=JSON.parse(store['fml.adventures.v2']);st2.ch1={beat:5,done:false};dom.window.close();dom=make({'fml.adventures.v2':JSON.stringify(st2)});W=dom.window;D=W.document;
 await until(()=>$('#tGo'),{label:'cp title'});log('checkpoint title:',$('#tGo').textContent);click($('#tGo'));await until(()=>D.querySelector('[data-m="u"]'),{label:'resume ballroom'});log('resumed at ballroom ok');
 // home mid chapter
 click($('#bHome'));await until(()=>$('#hY'),{talk:false,label:'break modal'});click($('#hY'));await until(()=>$('#tGo'),{talk:false,label:'back title'});
 await sleep(100);
 log('ERRORS',errors.length?errors:'none');process.exit(errors.length?1:0);
})().catch(e=>{console.log('FAIL',e.message);console.log('ERRORS',errors);process.exit(2)});
