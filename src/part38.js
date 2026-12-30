/* ================= THE BLACK FLAMINGO · Mission 1 (Definitive): The Missing Dance — data and core systems ================= */
const M1W=11,M1H=15;
const M1ROOMS=[
 {n:'The Lobby',floor:'marble',song:'noir',amb:'rain',map:['#####E#####','#.........#','#.........#','#.........#','#.........#','#.........#','#.........#','#.........#','#.........#','#.........#','#.........#','#.........#','#.........#','#.........#','####RR#####'],
  start:{kat:[4,13],will:[6,13]},lights:[[5,3,4.6,'s'],[1.5,6,2.6,'w'],[9.5,6,2.6,'w'],[5,10,3.4,'s'],[8,2.2,2.6,'bar'],[5,14,2.4,'rain']],
  objs:[{id:'desk1',k:'desk',x:1,y:4,solid:1},{id:'desk2',k:'desk',x:2,y:4,solid:1,act:'bell'},{id:'biscuit',k:'biscuit',x:2,y:3,solid:1,act:'biscuit',npc:1},
   {id:'bar1',k:'bar',x:7,y:4,solid:1},{id:'bar2',k:'bar',x:8,y:4,solid:1},{id:'bar3',k:'bar',x:9,y:4,solid:1},{id:'pinch',k:'pinch',x:8,y:3,solid:1,act:'pinch',npc:1},
   {id:'cow',k:'cowguest',x:9,y:6,solid:1,act:'cow',npc:1},{id:'fl1',k:'flamingo',x:3,y:8,solid:1,act:'flamingos',npc:1},{id:'fl2',k:'flamingo',x:4,y:8,solid:1,act:'flamingos',npc:1,flip:1},
   {id:'coat',k:'coatcheck',x:9,y:10,solid:1,tall:1},{id:'umb',k:'umbrella',x:9,y:11,solid:1,act:'umbrella'},{id:'lost',k:'lostfound',x:9,y:12,solid:1,act:'lost'},
   {id:'otterp',k:'portrait',x:0,y:7,solid:1,act:'otterportrait',wall:1},{id:'keypad',k:'keypad',x:6,y:0,solid:1,act:'keypad',wall:1},
   {id:'pl1',k:'palm',x:1,y:1,solid:1,tall:1},{id:'pl2',k:'palm',x:9,y:1,solid:1,tall:1},{id:'pl3',k:'palm',x:1,y:13,solid:1,tall:1},{id:'pl4',k:'palm',x:9,y:13,solid:1,tall:1},
   {id:'sofa',k:'sofa',x:1,y:10,solid:1},{id:'chair',k:'armchair',x:1,y:11,solid:1},{id:'rope1',k:'rope',x:3,y:1,solid:1},{id:'rope2',k:'rope',x:7,y:1,solid:1}],
  guards:[],exit:{x:5,y:0,flag:'lift'}},
 {n:'The Ballroom',floor:'parquet',song:'ballroom',amb:'crowd',map:['########E##','#.........#','#.........#','#.........#','#..*****..#','#..*****..#','#..*****..#','#.........#','#.........#','#.........#','#.........#','#.........#','#.........#','#.........#','###########'],
  start:{kat:[4,13],will:[6,13]},lights:[[5,5,4.8,'chand'],[2,9.5,3,'chand'],[8,9.5,3,'chand'],[2,1.6,2.6,'band'],[8,1.6,2.2,'s']],
  objs:[{id:'band1',k:'otterband',x:1,y:1,solid:1,tall:1,inst:'trumpet',act:'band'},{id:'band2',k:'otterband',x:2,y:1,solid:1,tall:1,inst:'bass',act:'band'},{id:'band3',k:'otterband',x:3,y:1,solid:1,tall:1,inst:'drums',act:'band'},
   {id:'t1',k:'table',x:1,y:8,solid:1,guests:['dach']},{id:'t2',k:'table',x:9,y:8,solid:1,act:'ticket'},{id:'t3',k:'table',x:1,y:11,solid:1,guests:['cow']},{id:'t4',k:'table',x:6,y:11,solid:1,guests:['flam']},
   {id:'piano',k:'piano',x:9,y:12,solid:1,tall:1,act:'piano'},{id:'cart',k:'cart',x:6,y:10,solid:1,tall:1,cart:1,act:'cart',dyn:1},{id:'staff',k:'staffdoor',x:8,y:0,solid:0,act:'lock',wall:1,dyn:1}],
  guards:[{id:'door',path:[[8,3]],ang:-Math.PI/2,range:4.2,name:'the door guard'},{id:'pat',path:[[2,9],[8,9],[8,7],[2,7]],range:3.6,name:'the floor guard'}],
  dancers:[{a:'flam',b:'flam',cx:4,cy:5},{a:'cow',b:'dach',cx:6,cy:5}],exit:{x:8,y:0,flag:'staff'}},
 {n:'The Service Corridor',floor:'service',song:'noir',amb:'hum',map:['#####E#####','#.........#','#.........#','#.LL...LL.#','#.........#','#.........#','#.LL...LL.#','#.........#','#.........#','#.LL...LL.#','#.........#','#.........#','#.........#','#.........#','###########'],
  start:{kat:[4,13],will:[6,13]},lights:[[5,1.8,2.8,'bulb'],[5,7.5,2.8,'bulb'],[5,12,3,'bulb'],[9,12,2,'kitchen']],
  objs:[{id:'hook',k:'hook',x:1,y:13,solid:1,act:'jacket',dyn:1},{id:'pass',k:'kitchenpass',x:9,y:12,solid:1,act:'tray'},{id:'trolley',k:'trolley',x:1,y:10,solid:1,act:'katamisu',dyn:1},{id:'laundry',k:'laundry',x:5,y:11,solid:1,tall:1,cart:2,act:'laundry',dyn:1},
   {id:'fuse',k:'fuse',x:9,y:1,solid:1,act:'fuse',dyn:1},{id:'pipe',k:'pipe',x:0,y:7,solid:1,wall:1}],
  lockers:1,guards:[{id:'cam',cam:1,path:[[5,5]],ang:-Math.PI/2,sweep:1.15,range:5.5,name:'the camera'},{id:'pat2',path:[[1,8],[9,8]],range:3.2,name:'the corridor guard'},{id:'door2',path:[[5,2]],ang:Math.PI/2,range:3.6,name:'the service door guard'}],exit:{x:5,y:0,flag:'power'}},
 {n:"The Curator's Vault",floor:'vault',song:'vault',amb:'hum',map:['###########','#.........#','#.........#','#.........#','#.........#','#.........#','#.........#','#.........#','#.........#','#.........#','#.........#','#.........#','#.........#','#.........#','###########'],
  start:{kat:[4,13],will:[6,13]},lights:[[5,2.6,3.6,'s'],[2,8,2.4,'lamp'],[3,5,1.6,'case'],[7,5,1.6,'case'],[8,12,2.2,'sub']],
  objs:[{id:'safe',k:'safe',x:5,y:1,solid:1,tall:1,dyn:1},{id:'wheel',k:'wheel',x:4,y:2,solid:1,act:'wheel',dyn:1},{id:'dial',k:'dial',x:6,y:2,solid:1,act:'dial',dyn:1},
   {id:'case1',k:'case',x:3,y:5,solid:1,tall:1,act:'frames'},{id:'case2',k:'case',x:7,y:5,solid:1,tall:1,act:'frames'},{id:'cdesk',k:'cdesk',x:2,y:8,solid:1,act:'desk'},{id:'cport',k:'cportrait',x:0,y:4,solid:1,act:'cportrait',wall:1,dyn:1},
   {id:'hatch',k:'hatch',x:8,y:12,solid:0,act:'hatch',dyn:1}],
  guards:[{id:'vg',path:[[2,10],[8,10],[8,7],[5,7],[2,7]],range:3.4,name:'the vault guard',slow:1}],exit:null}];
let M1=null;
const M1DISC={cocktail:'The Turquoise, off menu',umbrella:'Will opened an umbrella indoors',pants:'Eating pants in the lost and found',otter:'The Royal Court in Exile portrait',cow:'A highland cow at the bar',password:'Peachy, always peachy',butter:'Butter Council inspectors',subline:'We are here to land a submarine',ticket:'A golden ticket under a tablecloth',crab:'A ghost crab under the piano',concert:'A morning concert, at night',firstdance:'Your first dance, on their floor',showstopper:'A showstopper solo',crash:'A champagne catastrophe',tinyfix:'One tiny fix',katamisu:'Kat-amisu, worth the risk',station:'Which station? Champagne.',laundry:'Smuggled in a laundry cart',accords:'The Butter Accords, signed',still:'Still! Always!! inside the safe',portraitkey:'The key behind the Curator',ghost:'Never spotted'};
function m1Play(opts={}){leave();mode='flamingo';setTitle('The Black Flamingo','Mission 1: The Missing Dance');m3Canvas(false);
  let cv=$('m1c');if(!cv){cv=document.createElement('canvas');cv.id='m1c';cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:1;touch-action:none;display:block';$('stageWrap').appendChild(cv);
   cv.addEventListener('pointerdown',e=>{if(!M1||M1.over)return;const r=cv.getBoundingClientRect();m1Pointer(e.clientX-r.left,e.clientY-r.top,'down')});
   cv.addEventListener('pointermove',e=>{if(!M1||M1.over||!M1.drag)return;const r=cv.getBoundingClientRect();m1Pointer(e.clientX-r.left,e.clientY-r.top,'move')});
   addEventListener('pointerup',()=>{if(M1){M1.drag=null;if(M1.lift)M1.lift.hold=false}})}cv.style.display='block';STAGE.style.visibility='hidden';
  cv.style.display='block';STAGE.style.visibility='hidden';
  M1={room:0,inv:{},flags:{},disc:{},caught:0,time:0,over:false,stop:false,last:0,fx:ENG.FX(),cam:ENG.Cam(),active:'kat',stay:false,choices:{},approach:{},barks:[],float:[],cine:null,noise:[],objState:{},spotT:0,seed:Date.now()%9973};
  const kd=e=>{if(!M1||M1.over)return;if(ENG.Dialog.open()){if(e.key===' '||e.key==='Enter'){document.querySelector('#engDlg').click();e.preventDefault()}return}if(M1.cine){if(e.key===' '||e.key==='Escape')m1SkipCine();return}if($('modal').classList.contains('on'))return;
   if(M1.lift&&(e.key===' '||e.key==='Enter')){M1.lift.hold=true;e.preventDefault();return}if(M1.safe){if(e.key==='ArrowLeft'||e.key==='a')M1.safe.turn=-1;if(e.key==='ArrowRight'||e.key==='d')M1.safe.turn=1;if(e.key===' ')m1SafeSet();if(e.key==='Escape')m1SafeClose();e.preventDefault();return}if(M1.rhythm&&(e.key===' '||e.key==='Enter')){m1RhythmTap();e.preventDefault();return}
   const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],a:[-1,0],d:[1,0],w:[0,-1],s:[0,1]}[e.key];if(d){m1Step(d);e.preventDefault()}if(e.key===' '||e.key==='Enter'){m1Context();e.preventDefault()}if(e.key==='Tab'||e.key==='q'){m1Switch();e.preventDefault()}if(e.key==='f')m1ToggleStay()};
  const ku=e=>{if(!M1)return;if(M1.lift&&(e.key===' '||e.key==='Enter'))M1.lift.hold=false;if(M1.safe&&['ArrowLeft','ArrowRight','a','d'].includes(e.key))M1.safe.turn=0};
  addEventListener('keydown',kd);addEventListener('keyup',ku);
  loop={stop:false,cleanup:()=>{if(M1)M1.stop=true;if(M1G3)M1G3.dispose();removeEventListener('keydown',kd);removeEventListener('keyup',ku);ENG.Audio.stopAll();ENG.Dialog.hide();const c=$('m1c');if(c)c.style.display='none';STAGE.style.visibility='visible';if(typeof playMusic==='function')playMusic(null)},api:m1Api()};
  playMusic(null);m1Enter(0);requestAnimationFrame(m1Loop);m1G3Start();
  if(!opts.skipIntro&&!TEST)m1Opening();else m1Panel()}
function m1Api(){return {M:()=>M1,step:dt=>m1Update(dt),go:(x,y)=>m1Goto(x,y),walk:id=>{const o=m1Obj(id);m1WalkTo(o.x,o.y,true,()=>m1Use(id))},use:id=>m1Use(id),sw:()=>m1Switch(),stay:()=>m1ToggleStay(),ctx:()=>m1Context(),enter:i=>m1Enter(i),lift:b=>{if(M1.lift)M1.lift.hold=b},safeTurn:v=>{if(M1.safe)M1.safe.turn=v},safeSet:()=>m1SafeSet(),rhythmTap:()=>m1RhythmTap(),dir:d=>m1Step(d),push:d=>m1Push(m1Obj('cart')||m1Obj('laundry'),d),skip:()=>m1SkipCine()}}
function m1Obj(id){return M1.objs.find(o=>o.id===id)}
function m1Enter(i){const R=M1ROOMS[i];M1.room=i;M1.R=R;M1.objs=R.objs.map(o=>Object.assign({},o,M1.objState[o.id]||{}));
  M1.guards=R.guards.map((g,i)=>({...g,x:g.path[0][0],y:g.path[0][1],i:0,wait:0,ang:g.ang!=null?g.ang:0,home:{x:g.path[0][0],y:g.path[0][1],ang:g.ang!=null?g.ang:0},sus:0,state:g.path.length>1?'patrol':'post',watch:0,t:(i*1.7+M1.room)%5,path2:null,look:0,prox:0,barkT:4+((i*3+M1.room)%6)}));
  M1.ch={kat:m1NewCh(R.start.kat),will:m1NewCh(R.start.will)};M1.dancers=(R.dancers||[]).map((d,k)=>({...d,t:k*1.7,x:d.cx,y:d.cy}));M1.lift=null;M1.safe=null;M1.rhythm=null;M1.couple=0;M1.cartV=null;M1.float=[];M1.noise=[];M1.wheel=0;M1.watchAll=0;M1.roomT=0;M1.bgKey=null;
  M1.cam.tx=M1.cam.x=M1W/2;M1.cam.ty=M1.cam.y=M1H/2;M1.cam.tz=M1.cam.z=1;
  ENG.Audio.stopAll();ENG.Audio.ambience(R.amb,true);ENG.Audio.playSong(R.song);setTitle('The Black Flamingo',`Mission 1 · ${R.n}`);m1Objective();m1Panel()}
function m1NewCh(p){return {x:p[0],y:p[1],path:[],face:1,phase:0,walk:0,busy:0,expr:'smile',dance:'',through:0,hidden:0,then:null}}
function m1Objective(){const f=M1.flags,r=M1.room,inv=M1.inv;M1.goal=r===0?(!f.invite?'Get on the guest list at the front desk':!inv.code?'Find tonight\'s elevator code':!f.lift?'Enter the code beside the elevator':'Take the elevator up, together'):
  r===1?(!f.staff?'Open the staff door at the top right':'Through the staff door, together'):
  r===2?(!f.power?'Cut the power at the fuse box, top right':'Into the vault while the guards check the fuse box'):
  (!f.reel?'Open the Curator\'s safe':!f.curator?'Face the Curator':'Down the hatch to the submarine')}
/* ---------- grid ---------- */
function m1Cell(x,y){return M1.R.map[y]&&M1.R.map[y][x]}
function m1Solid(x,y,ignore,forGuard){const R=M1.R;if(x<0||y<0||x>=M1W||y>=M1H)return true;const c=R.map[y][x];if(c==='#'||c==='R')return true;if(c==='E')return !(R.exit&&M1.flags[R.exit.flag]);if(R.lockers&&c==='L')return true;
  if(M1.objs.some(o=>o.solid&&o!==ignore&&Math.round(o.x)===x&&Math.round(o.y)===y))return true;if(!forGuard&&M1.guards.some(g=>!g.cam&&Math.round(g.x)===x&&Math.round(g.y)===y))return true;return false}
function m1Tall(x,y){const c=m1Cell(x,y);if(c==='#'||c==='L'||c==='E'||c==='R')return true;return M1.objs.some(o=>o.tall&&Math.round(o.x)===x&&Math.round(o.y)===y)}
function m1Path(sx,sy,tx,ty,adj){return ENG.Grid.path(M1W,M1H,sx,sy,tx,ty,(x,y)=>m1Solid(x,y),adj)||ENG.Grid.path(M1W,M1H,sx,sy,tx,ty,(x,y)=>m1Solid(x,y,null,true),adj)}
function m1GuardAt(x,y){return M1.guards.some(g=>!g.cam&&Math.round(g.x)===x&&Math.round(g.y)===y)}
/* ---------- input ---------- */
function m1Geom(){const cv=$('m1c');const W=cv.clientWidth||360,H=cv.clientHeight||520;const top=58;const T=Math.floor(Math.min(W/M1W,(H-top-6)/M1H));return {W,H,T,ox:Math.floor((W-T*M1W)/2),oy:top+Math.floor((H-top-T*M1H)/2)}}
function m1Pointer(px,py,kind){if(M1.cine){if(kind==='down')m1SkipCine();return}if(ENG.Dialog.open()||$('modal').classList.contains('on'))return;const G=m1Geom();
  if(M1.safe){m1SafePointer(px,py,kind,G);return}if(M1.lift){if(kind==='down')M1.lift.hold=true;return}if(M1.rhythm){if(kind==='down')m1RhythmTap();return}if(kind!=='down')return;
  const x=Math.floor((px-G.ox)/G.T),y=Math.floor((py-G.oy)/G.T);if(x<0||y<0||x>=M1W||y>=M1H)return;
  const o=M1.objs.find(o=>Math.round(o.x)===x&&Math.round(o.y)===y&&o.act);if(o){m1WalkTo(Math.round(o.x),Math.round(o.y),true,()=>m1Use(o.id));M1.marker={x,y,t:0,obj:1};return}
  const g=M1.guards.find(g=>!g.cam&&Math.round(g.x)===x&&Math.round(g.y)===y);if(g&&M1.active==='will'&&M1.inv.tray){m1WalkTo(x,y,true,()=>m1Serve(g));return}
  const R=M1.R;if(R.exit&&x===R.exit.x&&y===R.exit.y&&!M1.flags[R.exit.flag]){m1WalkTo(x,y,true,()=>m1Float(M1.ch[M1.active],m1LockedMsg()));return}
  M1.marker={x,y,t:0};m1Goto(x,y)}
function m1LockedMsg(){return ['The elevator needs tonight\'s code','Locked. Kat could pick this.','Magnetic lock. It needs power to stay shut.',''][M1.room]}
function m1Goto(x,y){m1WalkTo(x,y,false)}
function m1Blocked(who){return M1.safe||M1.rhythm||(who==='will'&&M1.wheel>0)||M1.couple>0}
function m1WalkTo(x,y,adj,then){const c=M1.ch[M1.active];if(c.hidden||m1Blocked(M1.active))return;if(M1.lift)m1LiftCancel();if(c.busy||c.dance){c.busy=0;c.dance='';c.expr='smile'}const sx=Math.round(c.x),sy=Math.round(c.y);if(adj&&Math.abs(sx-x)+Math.abs(sy-y)===1){c.path=[];then&&then();return}
  const p=m1Path(sx,sy,x,y,adj);if(!p){ENG.Audio.sfx.hmm();m1Float(c,'Can\'t get there');return}c.path=p;c.then=then||null}
function m1Step(d){const c=M1.ch[M1.active];if(m1Blocked(M1.active)||M1.lift)return;if(c.busy||c.dance){c.busy=0;c.dance=''}if(c.hidden){m1Unhide();return}if(c.path.length>1)return;const nx=Math.round(c.x)+d[0],ny=Math.round(c.y)+d[1];const o=M1.objs.find(o=>Math.round(o.x)===nx&&Math.round(o.y)===ny);
  if(o&&o.cart&&M1.active==='will'){m1Push(o,d);return}if(!m1Solid(nx,ny))c.path=[[nx,ny]];else if(o&&o.act)m1Use(o.id);else if(M1.R.exit&&nx===M1.R.exit.x&&ny===M1.R.exit.y)m1Float(c,m1LockedMsg())}
function m1Switch(){if(M1.over||M1.lift||M1.safe||M1.rhythm)return;const nxt=M1.active==='kat'?'will':'kat';if(M1.ch[nxt].through){m1Float(M1.ch[M1.active],(nxt==='kat'?'Kat':'Will')+' is waiting through the door');return}M1.active=nxt;M1.ch[nxt].then=null;ENG.Audio.sfx.whoosh();haptic(8);m1Panel()}
function m1ToggleStay(){M1.stay=!M1.stay;ENG.Audio.sfx.kiss();m1Float(M1.ch[M1.active==='kat'?'will':'kat'],M1.stay?'I\'ll wait here':'Right behind you');m1Panel()}
function m1Float(c,text,col){M1.float.push({x:c.x,y:c.y,t:0,text,col:col||'#fff6c8'})}
function m1Bark(g,text){M1.barks.push({g,text,t:0})}
function m1Adj(who){const c=M1.ch[who||M1.active];const x=Math.round(c.x),y=Math.round(c.y);return M1.objs.find(o=>o.act&&Math.abs(Math.round(o.x)-x)+Math.abs(Math.round(o.y)-y)<=1)}
function m1OnFloor(who){const c=M1.ch[who];return m1Cell(Math.round(c.x),Math.round(c.y))==='*'}
function m1ExitNear(){const R=M1.R,e=R&&R.exit;if(!e||!M1.flags[e.flag])return false;const c=M1.ch[M1.active];return Math.abs(Math.round(c.x)-e.x)+Math.abs(Math.round(c.y)-e.y)<=2}
function m1ContextLabel(){const a=M1.active,c=M1.ch[a];if(M1.lift)return 'Lift pin (hold)';if(c.hidden)return 'Climb out';if(m1ExitNear())return ['Take the elevator','Go through the door','Into the vault','Go'][M1.room]||'Go';if(M1.room===1&&m1OnFloor('kat')&&m1OnFloor('will')&&Math.hypot(M1.ch.kat.x-M1.ch.will.x,M1.ch.kat.y-M1.ch.will.y)<1.6)return 'Dance together';if(a==='will'&&m1OnFloor('will'))return 'Dance';
  if(a==='will'&&M1.inv.tray&&M1.guards.some(g=>!g.cam&&Math.hypot(g.x-c.x,g.y-c.y)<1.6))return 'Serve a drink';const o=m1Adj();if(o&&o.cart===1&&a==='will')return 'Push cart';if(o&&o.cart===2&&a==='kat')return 'Hide in cart';if(o&&o.cart===2&&a==='will')return 'Push cart';if(o)return 'Use';return 'Use'}
function m1Context(){const a=M1.active,c=M1.ch[a];if(M1.over)return;if(c.hidden){m1Unhide();return}const lab=m1ContextLabel();if(m1ExitNear()){const e=M1.R.exit;M1.marker={x:e.x,y:e.y,t:0};m1Goto(e.x,e.y);return}
  if(lab==='Dance together'){m1CoupleDance();return}if(lab==='Dance'){m1RhythmStart();return}if(lab==='Serve a drink'){m1Serve(M1.guards.filter(g=>!g.cam).sort((p,q)=>Math.hypot(p.x-c.x,p.y-c.y)-Math.hypot(q.x-c.x,q.y-c.y))[0]);return}
  const o=m1Adj();if(o){if(o.cart&&a==='will'){m1Push(o,[Math.sign(Math.round(o.x)-Math.round(c.x)),Math.sign(Math.round(o.y)-Math.round(c.y))]);return}m1Use(o.id);return}
  if(a==='kat'&&m1OnFloor('kat')){m1Say('Kat','Kat does not perform on command. Will, on the other hand, has been warming up since the car.','kat');return}m1Float(c,'Nothing to use here')}
/* ---------- carts: momentum, blocking, crashes, smuggling ---------- */
function m1Push(o,d){if(!o)return;const w=M1.ch.will;if(M1.active!=='will'){m1Float(M1.ch.kat,o.cart===1?'Too heavy in these heels':'Will should push');return}
  const nx=Math.round(o.x)+d[0],ny=Math.round(o.y)+d[1];if(m1Solid(nx,ny,o)){ENG.Audio.sfx.clunk();m1Float(o,'Bump');return}
  if(o.cart===1){o.vx=d[0]*6.5;o.vy=d[1]*6.5;o.moving=1;M1.approach.cart=1;ENG.Audio.sfx.roll(1);w.expr='focused';w.pose='push';w.poseT=.4;m1Float(w,'Heave!')}
  else{o.x=nx;o.y=ny;M1.objState[o.id]={x:nx,y:ny};if(M1.ch.kat.hidden===o.id){M1.ch.kat.x=nx;M1.ch.kat.y=ny}ENG.Audio.sfx.roll(.4);w.pose='push';w.poseT=.35;w.path=[[Math.round(w.x)+d[0],Math.round(w.y)+d[1]]];if(m1Solid(...w.path[0]))w.path=[]}}
function m1CartUpdate(o,dt){if(!o.moving)return;const sp=Math.hypot(o.vx,o.vy);const nx=o.x+o.vx*dt,ny=o.y+o.vy*dt;const tx=Math.round(nx+Math.sign(o.vx)*.45),ty=Math.round(ny+Math.sign(o.vy)*.45);
  const hitG=M1.guards.find(g=>!g.cam&&Math.abs(g.x-nx)<.8&&Math.abs(g.y-ny)<.8);const blocked=(tx!==Math.round(o.x)||ty!==Math.round(o.y))&&(m1Solid(tx,ty,o,true)||M1.ch.kat.x===tx&&M1.ch.kat.y===ty||Math.round(M1.ch.will.x)===tx&&Math.round(M1.ch.will.y)===ty);
  if(blocked||hitG){o.x=Math.round(o.x);o.y=Math.round(o.y);o.moving=0;if(sp>2.4){m1Crash(o,hitG)}else ENG.Audio.sfx.clunk();o.vx=o.vy=0;M1.objState[o.id]={x:o.x,y:o.y};return}
  o.x=nx;o.y=ny;const f=Math.max(0,sp-2.6*dt);if(f<.6){o.x=Math.round(o.x);o.y=Math.round(o.y);o.moving=0;o.vx=o.vy=0;M1.objState[o.id]={x:o.x,y:o.y};ENG.Audio.sfx.clink();return}o.vx*=f/sp;o.vy*=f/sp;if(Math.random()<dt*6)ENG.Audio.sfx.roll(f/5);o.rattle=(o.rattle||0)+dt*sp}
function m1Crash(o,g){M1.disc.crash=1;M1.approach.crash=1;ENG.Audio.sfx.crash();haptic(50);M1.cam.shake=.35;const G=m1Geom();
  M1.fx.burst(26,i=>({x:(o.x+.5)*G.T,y:(o.y+.3)*G.T,vx:(Math.random()-.5)*220,vy:-Math.random()*200,g:600,life:1.2,r:2+Math.random()*2,col:['#e9f3ff','#ffe9a0','#c9f0d0'][i%3],shape:'rect',spin:9,floor:(o.y+.9)*G.T}));
  M1.fx.burst(18,()=>({x:(o.x+.5)*G.T,y:(o.y+.3)*G.T,vx:(Math.random()-.5)*80,vy:-60-Math.random()*60,life:1.4,r:2.5,col:'rgba(255,250,210,.9)',grow:1.2,drag:1.5}));
  o.broken=(o.broken||0)+1;M1.noise.push({x:o.x,y:o.y,r:9.5,t:0});m1Float(o,'CRASH','#ffb0b0');if(g){g.state='investigate';g.target={x:o.x,y:o.y};g.look=4;m1Bark(g,'My shoes! Who parks a cart like that?')}}
function m1HideIn(o){const k=M1.ch.kat;if(k.hidden){m1Unhide();return}k.hidden=o.id;k.x=o.x;k.y=o.y;k.path=[];M1.approach.laundry=1;ENG.Audio.sfx.whoosh();m1Float(o,'Kat hops in','#ffd6e8');M1.active='will';if(M1.flags.jacket){M1.disc.laundry=1}m1Panel();if(!S.tut.m1laundry){S.tut.m1laundry=1;save();m1Say('Kat','"Push me past them, waiter. Gently. I am cargo now."','kat')}}
function m1Unhide(){const k=M1.ch.kat;const o=m1Obj(k.hidden);if(!o){k.hidden=0;return}const spots=[[0,1],[1,0],[-1,0],[0,-1]].map(([dx,dy])=>[Math.round(o.x)+dx,Math.round(o.y)+dy]).filter(([x,y])=>!m1Solid(x,y));if(!spots.length){m1Float(o,'No room to climb out');return}k.x=spots[0][0];k.y=spots[0][1];k.hidden=0;ENG.Audio.sfx.whoosh();m1Float(k,'Out she pops');m1Panel()}
/* ---------- disguise and serving ---------- */
function m1Serve(g){if(!g)return;const w=M1.ch.will;if(!M1.flags.jacket||!M1.inv.tray){m1Float(w,'Will needs the waiter look and a tray');return}g.state='drinking';g.watch=0;g.drinkT=10;g.sus=0;delete M1.inv.tray;M1.approach.serve=1;ENG.Audio.sfx.clink();m1Bark(g,['Oh, how thoughtful.','Is this the good champagne?','I am not supposed to... well, one sip.'][Math.floor(Math.random()*3)]);w.carry=null;m1Panel()}
async function m1Question(g){if(M1.qOpen)return;M1.qOpen=1;const k=await ENG.Dialog.say(g.name[0].toUpperCase()+g.name.slice(1),'"Haven\'t seen you back here before. Which station?"',{who:m1GuardPortrait,choices:['"Champagne. Obviously."','"The submarine station."','"I am the new head of tiny fixes."']});M1.qOpen=0;
  if(k===0){M1.disc.station=1;g.sus=0;g.prox=-6;m1Bark(g,'Carry on, then.')}else if(k===2){M1.disc.tinyfix=1;g.sus=0;g.prox=-4;m1Bark(g,'Ah. Godspeed.')}else{g.sus=1.2}}
/* ---------- couple dance (blend in) ---------- */
function m1CoupleDance(){M1.couple=7;M1.approach.couple=1;['kat','will'].forEach(w=>{const c=M1.ch[w];c.path=[];c.dance=w==='will'?'lead':'twirl';c.busy=7;c.expr='happy'});M1.ch.kat.face=-1;M1.ch.will.face=1;ENG.Audio.sfx.heart();M1.guards.forEach(g=>{if(!g.cam&&g.state!=='drinking'){g.watch=11;g.sus=0}});if(!M1.disc.firstdance){M1.disc.firstdance=1;egg('m1firstdance')}m1Float(M1.ch.will,'Their first dance, on his floor','#ff7cb6');
  const G=m1Geom();M1.fx.burst(14,()=>({x:(M1.ch.kat.x+.5)*G.T,y:(M1.ch.kat.y)*G.T,vx:(Math.random()-.5)*60,vy:-40-Math.random()*50,life:1.6,r:4,col:'#ff7cb6',shape:'note'}))}
/* ---------- guards: patrol, post, investigate, distraction, suspicion ---------- */
function m1GuardUpdate(g,dt){g.t+=dt;g.barkT-=dt;const relax=S.relaxed||S.playMode==='t90';
  if(g.cam){if(M1.flags.power){g.off=1;return}g.ang=g.home.ang+Math.sin(g.t*.7)*g.sweep;m1Detect(g,dt,relax);return}
  if(g.state==='dark'){g.darkT-=dt;g.ang+=Math.sin(g.t*3)*dt;if(g.darkT<=0){g.state='investigate';g.target={x:9,y:2};g.look=8;g.path2=null;m1Bark(g,'Check the fuse box!')}m1Detect(g,dt,relax);return}
  if(g.state==='drinking'){g.drinkT-=dt;g.ang+=ENG.Grid.angDiff(g.home.ang+Math.PI,g.ang)*Math.min(1,dt*4);if(g.drinkT<=0){g.state=g.path.length>1?'patrol':'return';m1Bark(g,'Back to work.')}return}
  if(g.watch>0){g.watch-=dt;const w=M1.ch.will;g.ang+=ENG.Grid.angDiff(Math.atan2(w.y-g.y,w.x-g.x),g.ang)*Math.min(1,dt*6);if(g.watch<=0&&g.state!=='patrol')g.state=g.path.length>1?'patrol':'return';if(g.barkT<0){g.barkT=5;m1Bark(g,['Now that is dancing.','Is he... good?','Bravo!','I could never.'][Math.floor(Math.random()*4)])}return}
  const sp=(g.slow?1:1.3)*(relax?.75:1)*dt;
  const moveTo=(tx,ty)=>{const dx=tx-g.x,dy=ty-g.y,dd=Math.hypot(dx,dy);if(dd<.02)return true;g.ang+=ENG.Grid.angDiff(Math.atan2(dy,dx),g.ang)*Math.min(1,dt*7);if(dd<=sp){g.x=tx;g.y=ty;return true}const nx=g.x+dx/dd*sp,ny=g.y+dy/dd*sp;const block=['kat','will'].some(w=>!M1.ch[w].through&&!M1.ch[w].hidden&&Math.hypot(M1.ch[w].x-nx,M1.ch[w].y-ny)<.7)||M1.objs.some(o=>o.cart&&Math.hypot(o.x-nx,o.y-ny)<.7);if(!block){g.x=nx;g.y=ny}return false};
  if(g.state==='investigate'||g.state==='return'){const goal=g.state==='investigate'?g.target:g.home;if(!g.path2||g.path2.goal!==goal){const p=ENG.Grid.path(M1W,M1H,Math.round(g.x),Math.round(g.y),Math.round(goal.x),Math.round(goal.y),(x,y)=>m1Solid(x,y,null,true)&&!(x===Math.round(goal.x)&&y===Math.round(goal.y)),g.state==='investigate'&&m1Solid(Math.round(goal.x),Math.round(goal.y),null,true));g.path2=p||[];g.path2.goal=goal}
   if(g.path2.length&&g.state==='investigate'&&Math.hypot(goal.x-g.x,goal.y-g.y)<1.3)g.path2.length=0;
   if(g.path2.length){const bx=g.x,by=g.y;if(moveTo(...g.path2[0]))g.path2.shift();if(Math.abs(g.x-bx)+Math.abs(g.y-by)<1e-4){g.stuck=(g.stuck||0)+dt;if(g.stuck>1.2){g.stuck=0;g.path2.length=0}}else g.stuck=0}else{if(g.state==='investigate'){g.look-=dt;g.ang+=dt*1.6;if(g.look<=0){g.state='return';g.path2=null;m1Bark(g,['Must have been the band.','Nothing. Odd.','Hmph.'][Math.floor(Math.random()*3)])}}else{g.ang+=ENG.Grid.angDiff(g.home.ang,g.ang)*Math.min(1,dt*4);if(Math.abs(ENG.Grid.angDiff(g.home.ang,g.ang))<.05){g.state=g.path.length>1?'patrol':'post';g.path2=null}}}}
  else if(g.state==='patrol'){if(g.wait>0){g.wait-=dt;g.ang+=Math.sin(g.t*2)*dt*.8}else{const n=g.path.length;const [tx,ty]=g.path[(g.i+1)%n];const bx=g.x,by=g.y;if(moveTo(tx,ty)){g.i=(g.i+1)%n;g.wait=.8;g.stuck=0}else if(Math.abs(g.x-bx)+Math.abs(g.y-by)<1e-4){g.stuck=(g.stuck||0)+dt;if(g.stuck>1.2){g.stuck=0;const last=g.i;g.path=g.path.slice().reverse();g.i=(n-1-last-1+n)%n;g.wait=.5;m1Bark(g,M1.objs.some(o=>o.cart&&Math.hypot(o.x-g.x,o.y-g.y)<1.3)?'Who parked this cart here?':'Excuse me.')}}else g.stuck=0}}
  else{g.ang+=ENG.Grid.angDiff(g.home.ang+Math.sin(g.t*.5)*.35,g.ang)*Math.min(1,dt*2)}
  for(const n of M1.noise){if(n.heard&&n.heard.includes(g))continue;if(Math.hypot(n.x-g.x,n.y-g.y)<=n.r){n.heard=(n.heard||[]).concat(g);if(g.state!=='investigate'){g.state='investigate';g.target={x:n.x,y:n.y};g.look=3.5;g.path2=null;m1Bark(g,'What was that?')}}}
  if(g.barkT<0&&g.state!=='investigate'){g.barkT=9+Math.random()*8;const L=M1.room===1?['Lovely band tonight.','The Curator hates dancing. Odd for a ballroom.','Who keeps leaving the champagne cart out?']:M1.room===2?['These lockers smell like old soup.','Why is there tiramisu back here?','The camera is watching. Always watching.']:['Do not touch the frames. He counts them.','Why would anyone steal a dance?'];m1Bark(g,L[Math.floor(Math.random()*L.length)])}
  m1Detect(g,dt,relax)}
function m1Sees(g,c){const dx=c.x-g.x,dy=c.y-g.y,d=Math.hypot(dx,dy);const range=g.range*(M1.flags.power&&!g.cam?.55:1);if(d<1.25&&!g.cam)return d;if(d>range)return 0;const half=g.cam?.42:.62;if(Math.abs(ENG.Grid.angDiff(Math.atan2(dy,dx),g.ang))>half)return 0;return ENG.Grid.los(g.x,g.y,c.x,c.y,m1Tall)?d:0}
function m1Detect(g,dt,relax){let seen=null,dist=0;for(const w of ['kat','will']){const c=M1.ch[w];if(c.through||c.hidden)continue;if(M1.room===1&&m1OnFloor(w))continue;if(w==='will'&&c.dance==='swing')continue;
   if(w==='will'&&M1.flags.jacket){const d=Math.hypot(c.x-g.x,c.y-g.y);if(!g.cam&&d<1.6&&m1Sees(g,c)){g.prox+=dt;if(g.prox>2.6){g.prox=0;m1Question(g)}}continue}
   const d=m1Sees(g,c);if(d){seen=w;dist=d;break}}
  const rate=((relax?.8:1.25)+(seen?Math.max(0,(g.range-dist))*.35:0))*(M1.flags.power&&M1.room===2?.6:1);g.sus=seen?g.sus+dt*rate:Math.max(0,g.sus-dt*.6);
  if(seen&&g.sus>.45&&g.state!=='investigate'&&!g.cam){g.state='investigate';g.target={x:M1.ch[seen].x,y:M1.ch[seen].y};g.look=2.5;g.path2=null;m1Bark(g,'Hm? Who is there?');ENG.Audio.sfx.hmm()}
  if(g.sus>=1){g.sus=0;m1Caught(g,seen)}}
async function m1Caught(g,who){if(M1.over||M1.caughtOpen)return;M1.caught++;M1.caughtOpen=1;M1.lastBy=(g.id||'')+' saw '+who+' at '+(who?M1.ch[who].x.toFixed(1)+','+M1.ch[who].y.toFixed(1):'')+' g@'+g.x.toFixed(1)+','+g.y.toFixed(1)+' st '+g.state;ENG.Audio.sfx.alert();ENG.Audio.intensity(2);haptic(70);M1.cam.shake=.5;
  const L=[['"Excuse me. Are you on the list?"','Kat: "We are the list." It did not work.'],['"The party is that way, madam."','A very polite escort back to the doorway.'],['"Sir. Sir. Sir."','Will tries a confident wave. It is not enough.'],['"Hold it right there."','Back to the start of the room. The guards are not angry, just disappointed.']][M1.caught%4];
  await ENG.Dialog.say((g.name||'a guard').replace(/^the /,'The '),`${L[0]} ${L[1]}`,{who:m1GuardPortrait});M1.caughtOpen=0;const st=M1.objState;M1.objState={};const r=M1.room;const keepFlags=Object.assign({},M1.flags);m1Enter(r);M1.objState=st;M1.objs=M1.R.objs.map(o=>Object.assign({},o,st[o.id]&&!o.cart?st[o.id]:{}));M1.flags=keepFlags;ENG.Audio.intensity(0)}
/* ---------- exits ---------- */
function m1Exit(who){const ow=who==='kat'?'will':'kat',o=M1.ch[ow];if(!o.through&&!o.hidden&&Math.hypot(o.x-M1.ch[who].x,o.y-M1.ch[who].y)>1.6){const wasFollowing=!M1.stay;M1.ch[who].through=1;M1.ch[who].path=[];M1.active=ow;M1.stay=false;if(wasFollowing&&!o.busy&&!o.dance){const e=M1.R.exit;const p=m1Path(Math.round(o.x),Math.round(o.y),e.x,e.y,false);if(p)o.path=p}ENG.Audio.sfx.door();m1Float(o,(who==='kat'?'Kat':'Will')+' is through. Your turn, '+(ow==='kat'?'Kat':'Will')+'.','#7dff9a');m1Panel();return}
  if(o.hidden){o.hidden=0}ENG.Audio.sfx.door();M1.objState={};M1.fade=1;const n=M1.room+1;if(TEST)m1Enter(n);else setTimeout(()=>{if(M1&&!M1.over)m1Enter(n)},350)}
