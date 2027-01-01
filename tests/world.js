const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
const errors=[];const vc=new VirtualConsole();vc.on('jsdomError',e=>{if(!/Could not load|fonts.googleapis|Not implemented|stylesheet/i.test(e.message))errors.push('jsdomError '+e.message)});vc.on('error',e=>errors.push('console.error '+e));
const IMG={};for(const n of ['kat','will','us'])IMG[n]='data:image/jpeg;base64,'+fs.readFileSync((require('path').join(__dirname,'..','img')+'/')+n+'.jpg').toString('base64');
fs.mkdirSync('snaps',{recursive:true});
const ALLW=process.argv[2]==='finale'?{culinary:{beat:0,done:true},road:{beat:0,done:true},ridic:{beat:0,done:true},build:{beat:0,done:true},cinema:{beat:0,done:true},voyager:{beat:0,done:true},family:{beat:0,done:true}}:{};
const MOM=process.argv[2]==='finale'?{eggs:{at:1},couch:{at:2},longdrive:{at:3},laugh:{at:4},table:{at:5},stargaze:{at:6}}:{};
const store={'fml.adventures.v2':JSON.stringify({v:2,ch1:{beat:0,done:true},worlds:ALLW,outfit:{kat:'turquoise',will:'tux'},moments:MOM,eggs:{},tut:{hub:1}})};
const dom=new JSDOM(html,{url:'https://example.org/',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){w.FML_TEST=true;for(const k in store)w.localStorage.setItem(k,store[k]);w.Element.prototype.animate=function(){return {onfinish:null}};w.addEventListener('error',e=>errors.push('window error '+e.message))}});
const W=dom.window,D=W.document,$=s=>D.querySelector(s),sleep=ms=>new Promise(r=>setTimeout(r,ms)),log=(...a)=>console.log(...a);
function click(el){if(!el)throw new Error('no element');el.dispatchEvent(new W.MouseEvent('click',{bubbles:true}))}
async function until(c,{talk=true,max=6000,label=''}={}){for(let i=0;i<max;i++){const r=c();if(r)return r;if(talk&&$('#talk'))click($('#talk'));if($('#modal.on #mOk')&&talk)click($('#modal.on #mOk'));await sleep(5)}throw new Error('timeout '+label+' mode='+W.FML.mode+' panel='+$('#panel').textContent.slice(0,150))}
const btn=t=>[...D.querySelectorAll('#panel button, #modal.on #mcard button')].find(b=>b.textContent.includes(t));
const hot=id=>D.querySelector(`#stage [data-hot="${id}"]`);
const S=()=>W.FML.S,api=()=>W.FML.loop&&W.FML.loop.api;
function snap(name){let x=$('#stage').outerHTML.replace('<svg id="stage"','<svg xmlns="http://www.w3.org/2000/svg" width="360" height="480" id="stage"');x=x.replace(/href="img\/(\w+)\.jpg"/g,(m,n)=>'href="'+IMG[n]+'"');fs.writeFileSync('snaps/'+name+'.svg',x)}
async function openDoor(w){await until(()=>$('#hDoors'),{label:'hub'});click($('#hDoors'));click(await until(()=>D.querySelector(`[data-w="${w}"]`),{label:'door '+w}))}
const WORLD=process.argv[2]||'culinary';
const T={};
T.culinary=async()=>{
 await until(()=>api()&&api().seat,{label:'council'});snap('c1council');
 await until(()=>$('#cOk'),{label:'cOk'});click(hot('peach'));await sleep(20);
 api().seat('P','top');api().seat('S','right');api().seat('W','bottom');api().seat('U','left');await until(()=>!$('#talk')&&$('#cOk'),{label:'cOk2'});api().check();await sleep(20);
 await until(()=>!$('#talk')&&$('#cOk')&&api()&&api().seat,{label:'after wrong'});
 api().seat('S','top');api().seat('W','right');api().seat('P','left');api().seat('U','bottom');await until(()=>$('#cOk'),{label:'cOk3'});api().check();
 log('council ok, seats fails',S().fails.seats);
 await until(()=>api()&&api().seq,{label:'market'});snap('c2market');
 let wrong=false;
 await until(()=>{const a=api();if(!a||!a.seq)return W.FML.mode==='world'&&hot('f_pants');const st=a.seq();if(!st.showing&&st.seq.length){if(!wrong&&st.r===0&&st.pos===0){wrong=true;a.press(st.seq[0]==='u'?'d':'u');return false}a.press(st.seq[st.pos])}return false},{max:20000,label:'pants scene'});
 log('market ok, fumbles',S().fails.fumbles);snap('c3pants');
 for(const id of ['pants','dish','dog','pie']){await until(()=>!$('#talk')&&api()&&api().find&&hot('f_'+id),{label:'find '+id,talk:false,max:200}).catch(async()=>{await until(()=>!$('#talk')&&api()&&api().find&&hot('f_'+id),{label:'find2 '+id})});api().find(id);await sleep(10)}
 await until(()=>api()&&api().press&&api().next,{label:'cook'});
 api().press('pickle');await until(()=>api()&&api().next&&D.querySelector('[data-o]'),{label:'p1'});api().press('cocoa');
 for(let i=0;i<5;i++){await until(()=>api()&&api().next,{label:'cook step'});api().press(api().next());await sleep(10);if(i===2)snap('c4cook')}
 await until(()=>btn('Because we made it together'),{label:'feast'});snap('c5feast');click(btn('Because we made it together'));
 await until(()=>btn('Home to the Porch Light'),{label:'end'});click(btn('Home to the Porch Light'));
 await until(()=>$('#hDoors'),{label:'hub'});log('culinary done',JSON.stringify(S().worlds));
};
async function driveThrough(){await until(()=>{if(api()&&api().sim&&Math.random()<.02)(Math.random()<.5?api().sim.left:api().sim.right)();return [...D.querySelectorAll('.choices .q')].some(q=>q.textContent.includes('where do we stop'))||$('#land')||btn('Home to the Porch Light')},{max:20000,label:'after drive'})}
T.road=async()=>{
 await until(()=>btn('Both of Us, Shuffled'),{label:'playlist'});snap('r0start');click(btn('Both of Us, Shuffled'));
 await until(()=>btn('Dot'),{label:'leg1'});click(btn('Dot'));await driveThrough();snap('r1drive');
 await until(()=>btn('Museum of Peculiar'),{label:'leg2'});click(btn('Museum of Peculiar'));await until(()=>btn('Brackish'),{label:'quiz'});snap('r2museum');click(btn('Brackish'));await driveThrough();
 await until(()=>btn('Shortcut'),{label:'leg3'});click(btn('Shortcut'));
 await until(()=>$('#land'),{label:'park'});await sleep(150);snap('r3park');click($('#land'));
 await until(()=>btn('Home to the Porch Light'),{label:'end'});click(btn('Home to the Porch Light'));
 await until(()=>$('#hDoors'),{label:'hub'});log('road done',JSON.stringify(S().road),JSON.stringify(S().worlds));
 // replay with other branches
 await openDoor('road');await until(()=>btn('Play it again'),{label:'replay'});click(btn('Play it again'));
 await until(()=>btn('Wildcard'),{label:'pl2'});click(btn('Wildcard'));await until(()=>btn('Largest Pecan'),{label:'l1b'});click(btn('Largest Pecan'));await until(()=>btn('screaming'),{label:'pose'});click(btn('screaming'));await driveThrough();
 await until(()=>btn('Smokestack'),{label:'l2b'});click(btn('Smokestack'));await until(()=>btn('Regret spicy'),{label:'sauce'});click(btn('Regret spicy'));await driveThrough();
 await until(()=>btn('Scenic'),{label:'l3b'});click(btn('Scenic'));await until(()=>$('#land'),{label:'park2'});click($('#land'));
 await until(()=>btn('Home to the Porch Light'),{label:'end2'});click(btn('Home to the Porch Light'));await until(()=>$('#hDoors'),{label:'hub2'});log('road replay ok',JSON.stringify(S().road));
};
T.ridic=async()=>{
 await until(()=>api()&&api().go,{label:'laugh'});snap('k1laugh');
 for(const b of ['chicken','otter','terrapin','accent','doxie','parking']){await until(()=>!$('#talk')&&api()&&api().go&&D.querySelector(`[data-b="${b}"]`),{label:'bit '+b,max:300}).catch(()=>null);if(!api()||!api().go)break;api().go(b);await sleep(10)}
 await until(()=>api()&&api().hitNow,{label:'ballet'});snap('k2ballet');
 for(let i=0;i<20;i++){if(!api()||!api().hitNow)break;if(i%2===0)api().hitNow();await sleep(40)}
 await until(()=>api()&&api().find,{label:'rabbits'});snap('k3rabbits');
 for(let i=0;i<7;i++){await until(()=>!$('#talk')&&api()&&api().find&&hot('f_r'+i),{label:'rab '+i,talk:false,max:200}).catch(async()=>{await until(()=>!$('#talk')&&api()&&api().find&&hot('f_r'+i),{label:'rab2 '+i})});api().find('r'+i);await sleep(10)}
 await until(()=>btn('Home to the Porch Light'),{label:'end',max:9000});snap('k4crown');click(btn('Home to the Porch Light'));
 await until(()=>$('#hDoors'),{label:'hub'});log('ridic done',JSON.stringify(S().worlds),'ballet',S().balletBest);
};
T.build=async()=>{
 await until(()=>api()&&api().rot,{label:'beacon'});snap('b1beacon');
 const st=api().state();for(let i=0;i<st.length;i++){if(!st[i].path)continue;for(let r=0;r<4;r++){const a=api();if(!a||!a.rot)break;if(a.state()[i].t===st[i].need)break;a.rot(i);await sleep(2)}}
 for(let r=0;r<3;r++){await until(()=>btn('a teapot'),{label:'partA'});click(btn('a teapot'));await sleep(20);const bb=await until(()=>btn('a disco ball'),{label:'partB'});if(r===1)snap('b2invent');click(bb);await sleep(20)}
 await until(()=>btn('One tiny fix'),{label:'limit'});snap('b3limit');click(btn('One tiny fix'));await sleep(20);click(await until(()=>btn('NO WORKING TODAY door'),{label:'door'}));
 await until(()=>btn('Home to the Porch Light'),{label:'end'});snap('b4end');click(btn('Home to the Porch Light'));
 await until(()=>$('#hDoors'),{label:'hub'});log('build done',JSON.stringify(S().worlds.build),'fixes',S().tinyfixes,'inv',S().inventions.length);
};
async function pickBtn(t,label){await sleep(20);const b=await until(()=>btn(t),{label});click(b);await sleep(20)}
T.cinema=async()=>{
 await pickBtn('Midnight Protocol','f1');await pickBtn('Jump to the next roof','spy');snap('m1');
 await pickBtn('The Day the Lake','f2');await pickBtn('cocoa stand','dis');
 await pickBtn('Bakers','f3');await pickBtn('Both of them','rom');
 await pickBtn('emergency blanket','rescue');snap('m2');
 await pickBtn('EGGS OVER MEDIUM','title');await pickBtn('butter','tag');
 await until(()=>btn('Home to the Porch Light'),{label:'end'});snap('m3');click(btn('Home to the Porch Light'));
 await until(()=>$('#hDoors'),{label:'hub'});log('cinema done',JSON.stringify(S().worlds.cinema),S().films,S().posters.map(p=>p.title));
};
T.voyager=async()=>{
 let sn=0;await until(()=>{const a=api();if(a&&a.sim){if(!sn++)snap('v1');if(Math.random()<.02)a.sim.left()}if(a&&a.hitNow){if(sn<1000){snap('v2');sn=1000}if(Math.random()<.1)a.hitNow()}return a&&a.tap&&a.next},{max:30000,label:'stars'});snap('v3');api().tap(5);
 for(let i=0;i<12;i++){await until(()=>api()&&api().tap,{label:'star '+i});api().tap(api().next());await sleep(3)}
 click(await until(()=>$('#vGo'),{label:'watch'}));
 await until(()=>btn('Home to the Porch Light'),{label:'end'});snap('v4');click(btn('Home to the Porch Light'));
 await until(()=>$('#hDoors'),{label:'hub'});log('voyager done',JSON.stringify(S().worlds.voyager),'stardust',S().stardust);
};
T.family=async()=>{
 await pickBtn('Quiet Mornings','b1');await pickBtn('Terrapin','b2');await pickBtn('Two Cups','b3');snap('f1');
 await until(()=>api()&&api().press,{label:'play'});api().press('a3');await until(()=>!$('#talk')&&api()&&api().next,{label:'p'});
 for(let i=0;i<3;i++){await until(()=>!$('#talk')&&api()&&api().next,{label:'act'});api().press(api().next());await sleep(10)}
 for(let i=0;i<5;i++){click(await until(()=>$('#chair'),{label:'chair '+i}));await sleep(20)}
 snap('f2');await pickBtn('Pull up one more chair','cur');
 await until(()=>btn('Home to the Porch Light'),{label:'end'});snap('f3');click(btn('Home to the Porch Light'));
 await until(()=>$('#hDoors'),{label:'hub'});log('family done',JSON.stringify(S().worlds.family),JSON.stringify(S().books));
};
T.finale=async()=>{
 await until(()=>api()&&api().tap&&api().have,{label:'frames'});snap('z1');const h=api().have();for(let i=0;i<5;i++){api().tap(h[i]);await sleep(5)}
 await until(()=>$('#rSur'),{label:'rest',max:9000});snap('z2');log('finale done',S().finaleDone,S().frames);
 click(D.querySelector('[data-a="eggs"]'));
 await until(()=>{const L=W.FML.loop;if(L&&L.peek&&$('#flip')){const p=L.peek();if(p.done>=p.lo+3&&p.done<=p.hi-3){click($('#flip'));return true}}return false},{max:9000,label:'rest eggs'});
 await until(()=>$('#rSur'),{label:'back to rest'});log('journal',JSON.stringify(S().journal.map(j=>j.what)));
 click($('#rHome'));await until(()=>$('#hRest'),{label:'hub rest btn'});
};
(async()=>{
 await until(()=>$('#tGo'),{label:'title'});click($('#tGo'));
 await openDoor(WORLD);
 await T[WORLD]();
 // museum room
 click($('#hMus'));await until(()=>D.querySelector('[data-r]'),{label:'museum'});
 const open=[...D.querySelectorAll('[data-r].open')].map(b=>b.dataset.r);log('open rooms',open.join(','));
 for(const r of open){click(D.querySelector(`[data-r="${r}"]`));if(!$('#modal.on'))throw new Error('room '+r);click($('#modal.on #mOk'))}
 click($('#muBack'));await openDoor(WORLD);await until(()=>btn('Not now'),{label:'replay prompt'});click(btn('Not now'));
 // mid-chapter resume: set beat 2 and restart
 const st=W.FML.wst(WORLD);log('replay prompt ok; moments',Object.keys(S().moments).join(','));log('eggs',Object.keys(S().eggs).join(','));
 log('missing moments',Object.keys(W.FML.MOMENTS).filter(k=>!S().moments[k]).join(','));
 log('ERRORS',errors.length?errors:'none');process.exit(errors.length?1:0)})().catch(e=>{console.log('FAIL',e.message,e.stack.split('\n').slice(1,4).join(' | '));console.log(errors);process.exit(2)});
