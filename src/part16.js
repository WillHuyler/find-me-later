/* ================= THE ENDING + THE REST OF OUR STORY ================= */
addMoments({gallery:{t:'The Most Valuable Collection',c:'Not a diamond. Not an invention. A wall of ordinary moments.',i:'monocle'},finale:{t:'Still? Still. Always.',c:'Music playing. Two cups. The dogs comfortable. The couch available. No deadlines.',i:'home'}});
addEggs({still3:{t:'Still. Always.',c:'The last three words of the story, which is not the end of the story.'}});
const WORLD_IDS=['culinary','road','ridic','build','cinema','voyager','family'];
function allDone(){return S.ch1.done&&WORLD_IDS.every(k=>S.worlds&&S.worlds[k]&&S.worlds[k].done)}
function galleryBG(filled){let g=`${DEFS}<rect width="360" height="480" fill="#f6ecdc"/><rect y="350" width="360" height="130" fill="#8a6a2a"/>`;const F=[[70,110],[180,90],[290,110],[110,230],[250,230]];
  F.forEach(([x,y],i)=>{const m=filled[i];g+=`<g transform="translate(${x} ${y})"><rect x="-44" y="-50" width="88" height="96" fill="url(#gGold)"/><rect x="-36" y="-42" width="72" height="80" fill="${m?'#2b1a3d':'#e8dcc8'}"/>${m?`<g transform="translate(-24 -36) scale(1)">${ICONS[MOMENTS[m].i].replace('<svg viewBox="0 0 48 48">','<svg width="48" height="48" viewBox="0 0 48 48">')}</g><text y="30" text-anchor="middle" font-size="7.5" fill="#fff">${esc(MOMENTS[m].t.slice(0,20))}</text>`:'<text y="4" text-anchor="middle" font-size="9" fill="#8d7fa0">(empty)</text>'}</g>`});return g}
async function finGallery(){
  setTitle('The Final Door',"The Curator's Gallery");playMusic('museum');
  await curtain('The Final Door',"The Curator's Gallery",'Where everything was collected',1900);
  stage(galleryBG([])+curatorFig(180,470,.9)+chibi('will',{x:80,y:470,s:.85,outfit:'casual'})+chibi('kat',{x:280,y:470,s:.85,outfit:'casual'}));
  await talk([['narr','The Curator\'s Gallery. Miles of marble. The crown jewels of eleven empires. A clock that runs on starlight. The first idea anyone ever had.'],['narr','And in the center, five golden frames. All of them empty.'],['curator','I have returned every jar. I have nothing left to show you.'],['curator','For a very long time I believed value was wealth. Accomplishment. Power. Productivity.'],['curator','And then two people kept coming back for breakfast. And car rides. And a cow in a cape.'],['curator','Help me. What goes in the frames? What is actually worth keeping?']]);
}
async function finFrames(){
  setTitle('The Final Door','Five Empty Frames');playMusic('museum');
  const have=MORDER.filter(k=>S.moments[k]&&!['gallery','finale'].includes(k));const picked=[];
  const draw=()=>stage(galleryBG(picked)+curatorFig(180,470,.9));
  draw();goal('Choose five moments for the frames');
  await new Promise(done=>{const ui=()=>{panel(`<div class="hintline">Choose ${5-picked.length} more of your Shared Moments to hang in the frames.</div><div style="max-height:40vh;overflow:auto;display:flex;flex-direction:column;gap:6px">${have.map(k=>`<button class="btn ${picked.includes(k)?'g':'w'}" data-m="${k}" style="justify-content:flex-start;text-align:left;min-height:50px;font-size:16px">${picked.includes(k)?'✓ ':''}${esc(MOMENTS[k].t)}</button>`).join('')}</div>`);
      PANEL.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>tap(b.dataset.m))};
    const tap=k=>{const i=picked.indexOf(k);if(i>=0)picked.splice(i,1);else if(picked.length<5)picked.push(k);sfx.pop();draw();if(picked.length===5){loop=null;done();return}ui()};
    loop={stop:false,api:{tap,have:()=>have}};if(have.length<5){while(picked.length<Math.min(5,have.length))picked.push(have[picked.length]);done();return}ui()});
  S.frames=picked;save();sfx.win();confetti(80);goal(null);
  await talk([['narr','Five frames, filled. '+picked.map(k=>MOMENTS[k].t).join('. ')+'.'],['curator','...Oh.'],['curator','The most valuable artifact in existence is not a diamond. It is not a powerful invention, or a piece of ancient technology.'],['curator','It is a collection of seemingly ordinary moments.'],['narr','The laughter. The drives. The meals. The dancing. The conversations. The adventures.'],['narr','The time they made for one another.'],['curator','Thank you. I think I will start a new collection. Starting with breakfast.']]);
  egg('wegotus');moment('gallery');await fade();
}
async function finPorch(){
  setTitle('The Porch Light','Home');playMusic('couch');
  stage(porchBG({star:true,extra:`<g transform="translate(212 296)"><rect x="-8" y="-12" width="14" height="14" rx="3" fill="#fff"/><rect x="8" y="-12" width="14" height="14" rx="3" fill="#ffe8f3"/><path d="M-2-18q2-6 0-10M14-18q2-6 0-10" stroke="#fff" stroke-width="1.5" fill="none" opacity=".7" class="glow"/></g>`})+chibi('will',{x:118,y:300,s:.95,outfit:'casual',cls:'happy'})+chibi('kat',{x:160,y:300,s:.95,outfit:'casual',cls:'happy'}));
  await talk([['narr','They return to the Porch Light.'],['narr','There is music playing. Two cups are waiting. The dogs are comfortable. The couch is available.'],['narr','There are no deadlines.'],['narr','Kat and Will look at each other.'],['kat','Still?'],['will','Still.'],['kat','Always.']]);
  egg('still3');moment('finale');S.finaleDone=true;save();
  await curtain('','The game does not end.','',2200);
  modal(`<div class="kick">Unlocked</div><h2>The Rest of Our Story</h2><img class="photo" src="img/us.jpg" alt="Kat and Will"><p>An adventure mode with no ending. Pick something to do together, or let the Porch Light surprise you. Every evening you spend here goes into the story.</p><button class="btn g" id="mOk">Begin the rest of our story</button>`);await waitBtn('mOk');
  const w=wst('finale');w.done=true;w.beat=0;save();rest();
}
WORLDDEF.finale={n:"The Curator's Gallery",beats:[finGallery,finFrames,finPorch],names:["The Curator's Gallery",'Five Empty Frames','Home']};
/* ---------- The Rest of Our Story ---------- */
const IDEAS={what:['a quiet night in','a long drive with no plan','breakfast in bed','a dance in the kitchen','a picnic on the floor','a bookstore wander','a movie with the good blanket'],snack:['pecan pie','Kat-amisu','popcorn, butter on the left half','eggs over medium','barbecue','a second coffee'],music:['Turquoise Tuesday','Porch Light Waltz','Morning Concert','Flamingo Foxtrot','whatever Will is humming']};
const RESTACT=[{id:'couch',t:'A quiet night in',s:'The couch, the dogs, nothing to do',run:()=>couch(),returns:false},{id:'eggs',t:'Breakfast',s:'Eggs over medium, OtterWatch on duty',run:()=>breakfast(true)},
 {id:'drive',t:'A long drive',s:'Pick a lane, collect the songs',run:()=>drive(1)},{id:'dance',t:'A dance',s:'The Royal Ballet, any time',run:()=>ridBallet()},
 {id:'stars',t:'Watch the stars',s:'Draw Tuesday again',run:()=>voyGarden()},{id:'rabbits',t:'Go find the rabbits',s:'There are always rabbits',run:()=>ridRabbits()},{id:'arcade',t:'The Game Room',s:'Tiny fixes, rolls and drinks',run:()=>gameRoom(),returns:false}];
function restIdea(){return `Tonight: ${pick(IDEAS.what)}, ${pick(IDEAS.snack)}, and ${pick(IDEAS.music)}.`}
function rest(){leave();mode='rest';setTitle('The Rest of Our Story','No ending. Just more of us.');playMusic('couch');
  stage(porchBG({star:true,extra:`<g transform="translate(180 120)" class="bob"><rect x="-120" y="-30" width="240" height="60" rx="14" fill="rgba(43,26,61,.85)" stroke="#ffc23c" stroke-width="2"/><text y="-6" text-anchor="middle" font-size="13" fill="#ffc23c" font-weight="700">THE REST OF OUR STORY</text><text y="14" text-anchor="middle" font-size="11" fill="#fff">${(S.journal||[]).length} evenings so far</text></g>`})+chibi('will',{x:118,y:300,s:.95,outfit:'casual'})+chibi('kat',{x:160,y:300,s:.95,outfit:'casual'}));
  const idea=restIdea();
  panel(`<div class="hintline">${esc(idea)}</div><div style="max-height:44vh;overflow:auto;display:flex;flex-direction:column;gap:8px"><button class="btn p" id="rSur">Surprise us</button>${RESTACT.map(a=>`<button class="btn w" data-a="${a.id}" style="justify-content:flex-start;text-align:left">${esc(a.t)}<small style="color:#6d5d80">${esc(a.s)}</small></button>`).join('')}<button class="btn n" id="rHome">Back to the Porch Light</button></div>`);
  const go=async id=>{const a=RESTACT.find(x=>x.id===id);S.journal=S.journal||[];S.journal.push({at:Date.now(),what:a.t,idea});if(S.journal.length>200)S.journal.shift();save();
    leave();mode='rest';const tok=sceneToken;await a.run();if(a.returns!==false&&alive(tok))rest()};
  PANEL.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>go(b.dataset.a));$('rSur').onclick=()=>go(pick(RESTACT).id);$('rHome').onclick=()=>hub();
}
