/* ================= flow helpers ================= */
let hotHandler=null,loop=null;
function pause(ms){const t=sceneToken;return new Promise(r=>setTimeout(()=>{if(t===sceneToken)r()},ms*TS))}
function alive(t){return t===sceneToken}
function stopLoop(){if(loop){loop.stop=true;try{loop.cleanup&&loop.cleanup()}catch(e){}loop=null}if(typeof ccReleaseRenderers==='function')setTimeout(ccReleaseRenderers,0)}
let hotTouchT=0;STAGE.addEventListener('pointerup',e=>{if(e.pointerType!=='touch')return;const h=e.target.closest&&e.target.closest('[data-hot]');if(h&&hotHandler){hotTouchT=Date.now();hotHandler(h.dataset.hot,h,e)}});STAGE.addEventListener('click',e=>{if(Date.now()-hotTouchT<700)return;const h=e.target.closest('[data-hot]');if(h&&hotHandler){hotHandler(h.dataset.hot,h,e)}});
const SCENE_OVERLAYS=['set3d','tpg3','m1g3','s3w','acw','ccw','pickw','mapw','solw','brainw','opw','paw','cafew','bcw','pauseOv'];
// one scene at a time: whatever the last scene left on screen is put away before the next one starts
function clearScene(){try{document.querySelectorAll('#stageWrap canvas').forEach(c=>{c.style.display='none'});SCENE_OVERLAYS.forEach(id=>{const e=document.getElementById(id);if(e&&id!=='pauseOv')e.remove();else if(e)e.classList.remove('on')});const d=document.getElementById('engDlg');if(d)d.classList.remove('on');if(typeof STAGE!=='undefined'&&STAGE)STAGE.style.visibility='visible'}catch(e){}}
function leave(){speaker=null;goal(null);if(typeof enter==='function')enter();sceneToken++;stopLoop();hotHandler=null;setHint(null);tapResolver=null;point(null);closeModal();clearScene()}
// an open menu takes the keyboard too, so keys never reach the game underneath
window.addEventListener('keydown',e=>{const m=document.getElementById('modal');if(m&&m.classList.contains('on')&&e.key!=='Escape'&&!(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))){e.stopImmediatePropagation()}},true);
function mood(sel,cls,ms=1200){const e=STAGE.querySelector(sel);if(!e)return;e.classList.add(cls);setTimeout(()=>e.classList.remove(cls),ms*TS)}
let hintLevel=0;
function hints(list){hintLevel=0;setHint(()=>{const h=list[Math.min(hintLevel,list.length-1)];hintLevel++;modal(`<div class="kick">Hint ${Math.min(hintLevel,list.length)} of ${list.length}</div><h2>A little help</h2><p>${h}</p><button class="btn g" id="mOk">Got it</button>`);$('mOk').onclick=closeModal})}
function firstTime(k){if(S.tut[k])return false;S.tut[k]=1;save();return true}

/* ================= CHAPTER 1: THE BLACK FLAMINGO ================= */
async function prologue(){
  setTitle('Prologue','The Porch Light');playMusic('home');
  stage(porchBG()+chibi('will',{x:110,y:300,s:.95})+chibi('kat',{x:170,y:300,s:.95}));
  await curtain('Prologue','The Porch Light','A Tuesday. Nothing planned.',1500);
  await talk([['will','Okay. Hear me out. What if tonight we do absolutely nothing?'],['kat','Bold. Ambitious. I love it.'],['will','I have been training for this my whole life.'],['narr','Knock. Knock. Knock.'],['narr','Something slides under the front door.']]);
  stage(porchBG()+chibi('will',{x:110,y:300,s:.95,cls:'scared'})+chibi('kat',{x:170,y:300,s:.95})+`<g data-hot="env" class="bob"><rect x="270" y="318" width="44" height="30" rx="3" fill="#fff6e0" stroke="#2b1a3d" stroke-width="2"/><path d="M270 320l22 15 22-15" stroke="#c9a227" stroke-width="2" fill="none"/><circle cx="292" cy="336" r="7" fill="#1a1020"/></g>${tag(278,372,'Tap the letter','env')}`);
  panel(`<div class="hintline">Something just arrived. Tap the letter by the door.</div>`);
  await new Promise(res=>{hotHandler=id=>{if(id==='env'){hotHandler=null;sfx.pop();res()}};requestAnimationFrame(()=>point(hotEl('env')))});
  point(null);egg('envelope');
  modal(`<div class="kick">An invitation</div><svg viewBox="0 0 240 150" style="width:100%;max-width:300px"><rect x="4" y="4" width="232" height="142" rx="8" fill="#1a1226" stroke="#c9a227" stroke-width="3"/><path d="M120 58q-22 0-20-15 4-11 22-6 15 4 12 15-3 6-14 6Z" fill="none" stroke="#ff4f9a" stroke-width="3"/><path d="M132 40q11-13 2-24" stroke="#ff4f9a" stroke-width="3" fill="none"/><text x="120" y="88" text-anchor="middle" font-size="17" fill="#ffc23c" font-weight="700" letter-spacing="2">THE BLACK FLAMINGO</text><text x="120" y="108" text-anchor="middle" font-size="11" fill="#fff">Every era. Every adventure.</text><text x="120" y="130" text-anchor="middle" font-size="15" fill="#ff9cc8" font-style="italic">Find me later.</text></svg><p>On the back, in gold ink: <b>Room 1662.</b> And under that: <i>three words, eight letters, one meaning.</i></p><button class="btn g" id="mOk">Keep reading</button>`);
  await new Promise(r=>$('mOk').onclick=()=>{closeModal();r()});
  await talk([['will','A mysterious invitation. On a Tuesday. This is the greatest night of my life.'],['kat','You said that about the parking spot.'],['will','And I stand by it. That spot was a miracle.'],['kat','"Find me later." Later when? Later where?']]);
  stage(porchBG({doorGlow:true})+chibi('will',{x:110,y:300,s:.95,cls:'happy'})+chibi('kat',{x:170,y:300,s:.95})+tag(293,100,'The door is glowing','door'));
  await talk([['narr','The front door hums. Light spills around its edges, gold and pink.'],['kat','That door was not doing that this morning.'],['will','Do we... go through the glowing door?'],['kat','We absolutely go through the glowing door.']]);
  moment('invite');sfx.door();await fade();
}
async function wardrobe(){
  setTitle('Chapter 1','The Black Flamingo');playMusic('spy');
  await curtain('Chapter 1','The Black Flamingo','A hotel that exists outside of time',1700);
  const draw=()=>stage(`${DEFS}<rect width="360" height="480" fill="#2d1d3f"/><rect x="30" y="30" width="300" height="330" rx="150" fill="#1a1226" stroke="url(#gGold)" stroke-width="4"/><text x="180" y="78" text-anchor="middle" font-size="14" fill="#ffc23c" letter-spacing="3" font-weight="700">THE WARDROBE</text><text x="180" y="98" text-anchor="middle" font-size="12" fill="#e7d8ff">Dress code: 1946</text><rect x="0" y="380" width="360" height="100" fill="url(#pCheck)"/>${chibi('will',{x:130,y:380,s:1.2,outfit:S.outfit.will||'casual'})}${chibi('kat',{x:230,y:380,s:1.2,outfit:S.outfit.kat||'casual'})}`);
  draw();
  await talk([['narr','A wardrobe the size of a ballroom. Every outfit ever made, pressed and waiting.'],['will','The note says the dress code is 1946.'],['kat','Then I am choosing first.']]);
  const kOpts=[{t:'Turquoise silk',v:'turquoise',c:'t'},{t:'Midnight velvet',v:'midnight',c:'n'},{t:'Flamingo pink',v:'flamingo',c:'p'},{t:'Liquid gold',v:'gold',c:'y'}];
  S.outfit.kat=await choose('Kat, pick your gown',kOpts);save();draw();mood('[data-who="kat"]','happy',1500);
  if(S.outfit.kat==='turquoise'){egg('turquoise');await say('will','Turquoise. Obviously. Correct.')}
  else await say('will',pick(['Okay, wow. I need to sit down for a second.','The other guests are going to be so jealous of me.']));
  await say('kat','Your turn. Choose wisely.');
  S.outfit.will=await choose('Will, pick your look',[{t:'Classic black tuxedo',v:'tux',c:'n'},{t:'White dinner jacket',v:'white',c:'w'},{t:'Midnight blue',v:'midnight',c:'t'},{t:'Gold sequins',s:'There is no such thing as too much',v:'sequins',c:'y'}]);save();draw();mood('[data-who="will"]','hop',1500);
  if(S.outfit.will==='sequins'){egg('sequins');await talk([['kat','Will. It is a spy mission.'],['will','Exactly. Nobody will suspect the man who looks like a disco ball.'],['kat','...That is unfortunately a good point.']])}
  else if(S.outfit.will==='white')await talk([['kat','Very dashing. Very "I own a yacht I have never sailed."'],['will','I will learn to sail. For you.']]);
  else await talk([['kat','Okay, secret agent. I see you.'],['will','I see you seeing me. This is going great.']]);
  moment('dressed',`Kat in ${({turquoise:'turquoise silk',midnight:'midnight velvet',flamingo:'flamingo pink',gold:'liquid gold'})[S.outfit.kat]}. Will in ${({tux:'a classic tuxedo',white:'a white dinner jacket',midnight:'midnight blue',sequins:'gold sequins (bold)'})[S.outfit.will]}.`);
  await fade();
}
async function lobby(){
  setTitle('The Black Flamingo','The Lobby');playMusic('spy');
  let neon=0,rabbitTaps=0,busy=false,explored=0;const o={neon:'STILL?'};
  const draw=()=>stage(lobbyBG(o)+chibi('will',{x:200,y:400,s:.9,outfit:S.outfit.will})+chibi('kat',{x:250,y:400,s:.9,outfit:S.outfit.kat}));
  draw();
  await talk([['concierge','Welcome, welcome, to the Black Flamingo. Checkout is at noon. Which noon is up to you.'],['will','Is the concierge... a dachshund in a little hat?'],['concierge','I am undercover. Please lower your voice.'],['concierge','We have a problem. Someone is collecting our guests\' memories. Small ones. Breakfasts. Car rides. Jokes nobody else understands.'],['concierge','He calls himself the Curator. He says they are worthless. And this morning, he took one of yours.'],['kat','Which one?'],['concierge','A Tuesday. Breakfast. Eggs over medium.'],['will','Not. The. Eggs.'],['kat','We are getting the eggs back.'],['concierge','His vault is upstairs, in Room 1662. Have a look around first. This lobby has a great many secrets.']]);
  goal('Explore the lobby, then take the elevator');
  const explore=()=>{panel(`<div class="hintline">Explore the lobby. Tap anything that looks interesting.</div><button class="btn g" id="goEl" style="width:100%">Take the elevator</button>`);$('goEl').onclick=()=>hotHandler('elevator');};
  explore();setTimeout(()=>{if(hotHandler)point(hotEl(explored?'elevator':'still'))},TEST?0:600);
  await new Promise(done=>{
    hotHandler=async(id)=>{if(busy)return;busy=true;point(null);
      try{
      if(id==='still'){neon=(neon+1)%3;o.neon=['STILL?','STILL!','ALWAYS!!'][neon];const t=STAGE.querySelector('#neonTxt');if(t)t.textContent=o.neon;sfx.beep();if(neon===2){egg('still');await say('kat','The sign knows.')}}
      else if(id==='otter'){egg('otter');await talk([['concierge','Her Serene Highness, Princess Otter. Head of the Royal Court in Exile.'],['will','Why is the court in exile?'],['concierge','A dispute over a clam. We do not speak of it.']])}
      else if(id==='cow'){sfx.moo();egg('cow');await talk([['narr','Moooooo.'],['kat','Did the painting just moo?'],['will','It is a Highland cow. They are known for their opinions.']])}
      else if(id==='flamingo'){egg('flamingo');mood('#flam','wig',600);await say('will','I swear that flamingo was standing on its other leg a second ago.')}
      else if(id==='rabbit'){rabbitTaps++;sfx.tap();mood('[data-hot="rabbit"]','wig',500);if(rabbitTaps>=3&&!o.rabbit){o.rabbit=true;draw();egg('rabbit');await talk([['will','RABBITS.'],['kat','There are always rabbits.']])}else if(rabbitTaps<3)await say('narr',rabbitTaps===1?'The top hat wobbles.':'The top hat wobbles harder. Something in there is giggling.')}
      else if(id==='nowork'){egg('nowork');await talk([['kat','"No Working Today." I would like to live behind this door.'],['concierge','Not yet, madam. But remember it. It leads somewhere very nice.']])}
      else if(id==='desk'||id==='dogs'){await say('concierge',pick(['Room 1662. Top floor. The floor that is not there.','I am a very good boy, but I am working right now.','The elevator likes a code. Read your invitation again.']))}
      else if(id==='elevator'){hotHandler=null;done();return}
      explored++;
      }finally{busy=false}
      if(hotHandler){explore();if(explored===2)point(hotEl('elevator'))}
    };
  });
  sfx.door();await fade();
}
async function elevator(){
  setTitle('The Black Flamingo','The Elevator');
  let code='',busy=false;
  const draw=(needle)=>stage(elevatorBG({needle})+chibi('will',{x:140,y:440,s:.8,outfit:S.outfit.will})+chibi('kat',{x:220,y:440,s:.8,outfit:S.outfit.kat}));
  draw();
  await talk([['narr','The elevator has no buttons. Just a dial, a keypad, and a sign.'],['will','"Room 1662 is on the floor that isn\'t there." Love that. Very normal.'],['kat','Your invitation. On the back. "Three words, eight letters, one meaning."']]);
  goal('Find the code for the floor that isn\'t there');
  hints(['Look at the back of the invitation: <b>three words, eight letters, one meaning</b>.','Think of three words Will says to Kat all the time. Count the letters.','"I love you." That is 8 letters, 3 words, 1 meaning. Type <b>831</b>.']);
  if(S.relaxed)await say('kat','Relaxed mode tip: think of three words, and count the letters. Eight, three, one.');
  let rerender=null;
  hotHandler=async id=>{if(id==='docs'&&!busy){busy=true;egg('docs');await talk([['kat',"\"Inspected to Doc's Standards. (Barely.)\""],['will','Doc does not give out "barely" lightly. This elevator should be proud.']]);busy=false;if(rerender)rerender()}};
  const floors=['That is the floor for accountants.','That is the Mezzanine of Unread Emails.','That floor is just one very long hallway.','That is the Floor of Mild Regret. Nobody gets off there.'];
  await new Promise(done=>{
    const keys=['1','2','3','⌫','4','5','6','0','7','8','9','GO'];
    const render=()=>{panel(`<div style="display:flex;flex-direction:column;gap:8px"><div style="background:#1a1226;color:#ffc23c;border-radius:16px;text-align:center;font-size:30px;letter-spacing:8px;min-height:52px;line-height:52px;font-weight:700" id="disp" aria-live="polite">${code||'<span style="opacity:.35;letter-spacing:2px;font-size:20px">enter a code</span>'}</div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:7px">${keys.map(k=>`<button class="btn ${k==='GO'?'g':k==='⌫'?'n':'w'}" style="min-height:50px;padding:0" data-k="${k}" aria-label="${k==='⌫'?'Delete':k==='GO'?'Go':k}">${k}</button>`).join('')}</div></div>`);
      PANEL.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>press(b.dataset.k))};rerender=render;
    const press=async k=>{if(busy)return;if(k==='⌫'){code=code.slice(0,-1);sfx.tap();render();return}
      if(k!=='GO'){if(code.length<4){code+=k;sfx.beep();render()}return}
      busy=true;const c=code;code='';
      try{
      if(c==='831'){egg('c831');draw(52);sfx.win();await talk([['narr','The needle swings past 9 and keeps going. Ding.'],['will','Did you just solve that in four seconds?'],['kat','Three. You were talking.']]);egg('precise');moment('code');hotHandler=null;done();return}
      if(c==='1662'){egg('r1662');await say('sign','That is the room, not the floor. Romantic, though.')}
      else if(c==='90'){egg('take90');mood('#stage','shake',500);await talk([['narr','The whole elevator turns ninety degrees. Then turns back.'],['will','Take a 90!'],['kat','Please do not make that a thing.'],['will','It is already a thing.']])}
      else if(c===''){await say('kat','Type a code first, then press GO.')}
      else{S.fails.codes++;save();sfx.oops();await say('sign',floors[(S.fails.codes-1)%floors.length]+' Try again.');if(S.fails.codes===2)await say('kat','Three words. Eight letters. Think about what you say to me every single day.')}
      }finally{busy=false}
      render()};
    render();
  });
  setHint(null);await fade();
}
async function bar(){
  setTitle('The Black Flamingo','The Flamingo Bar');
  let fill=null,poured=[],busy=false,readK=false,readW=false;
  const ORDER=['tonic','pecan','moon','cherry'];
  const draw=()=>stage(barBG({fill})+chibi('will',{x:230,y:460,s:.85,outfit:S.outfit.will})+chibi('kat',{x:300,y:460,s:.85,outfit:S.outfit.kat}));
  draw();egg('crab');
  await talk([['crab','Bienvenue to the Flamingo Bar. I am Monsieur Pinch. I serve sideways.'],['crab','You want the Curator? His people only open the vault for guests holding a Secret Cocktail.'],['will','We would like one Secret Cocktail, please.'],['crab','Ah, but I do not make it. You do. The recipe was torn in half years ago.'],['kat','Let me guess. I have one half.'],['will','And I have the other! We are a recipe!']]);
  goal('Mix the Secret Cocktail');
  hints(['Tap <b>Kat\'s half</b> and <b>Will\'s half</b>. One says what goes in. The other says the order.','Start with the sea, then something sweet, then the moon, and the red goes on top.','Pour: <b>Turquoise Tonic</b>, <b>Pecan Syrup</b>, <b>Moonlight</b>, then <b>One Cherry</b>. Skip the butter.']);
  const readUI=()=>panel(`<div class="hintline">Read both halves of the recipe.</div><div class="row"><button class="btn t" id="rk">${readK?'✓ ':''}Kat's half</button><button class="btn p" id="rw">${readW?'✓ ':''}Will's half</button></div>`);
  readUI();
  await new Promise(done=>{const chk=()=>{if(readK&&readW)done();else readUI(),bind()};
    const bind=()=>{$('rk').onclick=async()=>{await talk([['kat','My half says: "Turquoise Tonic. Moonlight. Pecan Syrup. One Cherry."'],['kat','No order. Just ingredients. Typical.']]);readK=true;chk()};
      $('rw').onclick=async()=>{await talk([['will','Mine is a poem! "Start with the sea, then something sweet. Pour the moon, and the red goes on top."'],['will','I would like it known that I read that with feeling.']]);readW=true;chk()}};bind()});
  const potUI=()=>panel(`<div class="hintline">Tap the bottles to pour, in the right order.</div><div style="display:flex;gap:6px;justify-content:center;margin-bottom:8px">${[0,1,2,3].map(i=>{const b=BOTTLES.find(x=>x.id===poured[i]);return `<div style="width:62px;height:46px;border-radius:12px;background:${b?b.c:'#ffffff22'};border:2px dashed ${b?'#fff':'#ffffff55'};display:grid;place-items:center;font-size:12px;color:${b&&b.id!=='moon'?'#fff':'#2b1a3d'};line-height:1.05;text-align:center">${b?esc(b.n.split(' ')[0]):i+1}</div>`}).join('')}</div><div class="row"><button class="btn n" id="redo">Start over</button><button class="btn t" id="reread">Read the recipe</button></div>`);
  potUI();if(firstTime('bottle'))requestAnimationFrame(()=>point(hotEl('b_tonic')));
  const bindPot=()=>{$('redo').onclick=()=>{poured=[];fill=null;draw();potUI();bindPot()};$('reread').onclick=()=>modal(`<div class="kick">The recipe</div><h2>Secret Cocktail</h2><p><b>Kat's half:</b> Turquoise Tonic, Moonlight, Pecan Syrup, One Cherry.</p><p><b>Will's half:</b> "Start with the sea, then something sweet. Pour the moon, and the red goes on top."</p><button class="btn g" id="mOk">Back to the bar</button>`)&&($('mOk').onclick=closeModal)};
  bindPot();
  await new Promise(done=>{hotHandler=async id=>{if(busy)return;point(null);
    if(id==='menu'){busy=true;egg('katamisu');await talk([['kat','"Kat-amisu." Is that dessert named after me?'],['crab','Madame, the dessert has always been named after you. You simply had not arrived yet.']]);busy=false;potUI();bindPot();return}
    if(id==='crab'){busy=true;await say('crab',pick(['I am a ghost crab. I am not dead. It is just the name.','Pour carefully. I have one cloth and it is my favorite.']));busy=false;potUI();bindPot();return}
    if(!id.startsWith('b_'))return;const b=id.slice(2);
    if(b==='butter'){busy=true;egg('butter');await talk([['crab','Non! Butter is NOT a cocktail ingredient.'],['crab','That is exactly how the Butter Accords began. Not to be confused with the Peachy Accords, which we do not discuss.']]);busy=false;potUI();bindPot();return}
    if(b==='pickle'){busy=true;await say('kat','Will. No.');busy=false;potUI();bindPot();return}
    if(poured.includes(b))return;
    poured.push(b);sfx.pop();fill=BOTTLES.find(x=>x.id===b).c;draw();potUI();bindPot();
    if(poured.length===4){busy=true;
      if(poured.every((p,i)=>p===ORDER[i])){hotHandler=null;await pause(300);busy=false;done();return}
      S.fails.drinks++;save();sfx.fizz();fill='#9b59b6';draw();await say('crab',pick(['It fizzes. It is purple. It is not the Secret Cocktail. Again!','Hmm. That is a drink called Regret. Try again.']));poured=[];fill=null;draw();potUI();bindPot();busy=false}
  }});
  setHint(null);fill='#1fc8b8';draw();
  let shakes=0;const need=8;
  await new Promise(done=>{const ui=()=>{panel(`<div class="hintline">Now shake it! Tap the button ${need} times.</div><div style="height:14px;border-radius:7px;background:#ffffff22;overflow:hidden;margin-bottom:8px"><div style="height:100%;width:${shakes/need*100}%;background:linear-gradient(90deg,#1fc8b8,#ffc23c);transition:width .15s"></div></div><button class="btn y" id="shk" style="width:100%">Shake!</button>`);
    $('shk').onclick=()=>{shakes++;sfx.shake();mood('#glass','wig',300);if(shakes>=need){done();return}ui()}};ui()});
  sfx.win();
  await talk([['narr','The drink glows turquoise, then gold, then a color that has no name yet.'],['crab','Magnifique. You may enter the ballroom. The vault is on the far side.'],['crab','But beware. The Curator\'s Collectors are watching. Only couples who are dancing go unnoticed.'],['will','So the plan is: dance.'],['kat','The plan is always dance.']]);
  moment('cocktail');await fade();
}
