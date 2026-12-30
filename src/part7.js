/* ================= THE PORCH LIGHT (hub) ================= */
let dogTaps=0;
async function hub(first){
  leave();mode='hub';setTitle('The Porch Light','Home, in every timeline');playMusic('home');
  const tok=sceneToken;
  const draw=()=>stage(porchBG({star:true})+chibi('will',{x:110,y:300,s:.95,outfit:'casual'})+chibi('kat',{x:170,y:300,s:.95,outfit:'casual'})+
    tag(134,206,'Couch','couch')+tag(293,108,'Doors','door')+tag(212,30,'Museum','museum')+tag(101,30,'Window','window')+
    `<g data-hot="record" transform="translate(300 420)"><rect x="-34" y="-14" width="68" height="30" rx="6" fill="#8a5a36"/><ellipse cx="-6" cy="-14" rx="22" ry="7" fill="#1a1226"/><circle cx="-6" cy="-14" r="4" fill="#ff4f9a"/><path d="M18-24l-8 12" stroke="#c9a227" stroke-width="3"/></g>${tag(300,452,'Music','record')}`+
    `<g data-hot="kitchen" transform="translate(60 420)"><rect x="-30" y="-28" width="60" height="44" rx="8" fill="#fff6e0" stroke="#c9922a" stroke-width="3"/><ellipse cx="0" cy="-6" rx="18" ry="6" fill="#2b2b33"/><ellipse cx="0" cy="-8" rx="9" ry="5" fill="#fff"/><circle cy="-8" r="3.5" fill="#ffb21c"/></g>${tag(60,452,'Kitchen','kitchen')}`+
    `<g data-hot="album" transform="translate(180 420)"><rect x="-26" y="-22" width="52" height="36" rx="5" fill="#ff4f9a"/><rect x="-22" y="-18" width="44" height="28" rx="3" fill="#fff"/><path d="M0 4s-8-5-8-10a4 4 0 0 1 8-2 4 4 0 0 1 8 2c0 5-8 10-8 10Z" fill="#ff4f9a"/></g>${tag(180,452,'Moments','album')}`);
  draw();
  const WL=[...WORLD_IDS,'finale'];const nextW=WL.find(k=>!(S.worlds&&S.worlds[k]&&S.worlds[k].done)&&(k!=='finale'||allDone()));const newW=WORLD_IDS.filter(k=>!(S.worlds&&S.worlds[k]&&S.worlds[k].done)).length+(allDone()&&!S.finaleDone?1:0);
  const nextG=CABS.find(c=>c.open()&&!({fix:S.arcade.fix>=FIXLV.length,roll:S.arcade.roll>=ROLLN,pour:S.arcade.pour>=POURT.length})[c.id]);
  const BADGE=n=>n?`<span style="position:absolute;top:5px;right:6px;min-width:24px;height:24px;border-radius:12px;background:#ffc23c;color:#2b1a3d;font-size:13px;display:grid;place-items:center;border:2px solid #fff;text-shadow:none">${n}</span>`:'';
  panel(`<div class="hintline">${nextW?`Next adventure: <b>${esc(WORLDDEF[nextW].n)}</b>, through the Doors.`:(S.finaleDone?'The story does not end. Try The Rest of Our Story.':'Every chapter is complete. The couch is available.')}</div><div class="grid2" style="margin:0 0 8px"><button class="btn g" id="hPlay" style="min-height:62px">Play<small>Level ${Math.min(S.m3.max,M3COUNT)}</small></button><button class="btn y" id="hPick" style="min-height:62px">The Arcade<small>Every game</small></button></div><div class="grid2" style="margin:0"><button class="btn p" id="hDoors">Doors${BADGE(newW)}</button><button class="btn y" id="hMus">Museum</button><button class="btn t" id="hCouch">Couch</button><button class="btn g" id="hGames">Game Room${BADGE(nextG?1:0)}</button>${S.finaleDone?'<button class="btn p" id="hRest" style="grid-column:1/-1">The Rest of Our Story</button>':''}</div>`);if($('hRest'))$('hRest').onclick=()=>rest();
  if(nextW)goal(`Next: ${WORLDDEF[nextW].n}`);
  $('hPlay').onclick=()=>m3Map();$('hPick').onclick=()=>pickGame();$('hDoors').onclick=()=>doors();$('hMus').onclick=()=>museum();$('hCouch').onclick=()=>couch();$('hGames').onclick=()=>gameRoom();
  let busy=false;
  hotHandler=async(id,el)=>{if(busy)return;point(null);
    if(id==='door')return doors();if(id==='museum')return museum();if(id==='couch')return couch();if(id==='album')return album();if(id==='record')return records();
    if(id==='kitchen'){if(!S.moments.eggs){busy=true;await say('kat','The kitchen. Something is missing here...');busy=false;return hub()}return (async()=>{leave();mode='kitchen';await breakfast(true);hub()})()}
    busy=true;
    if(id==='dogs'){dogTaps++;sfx.woof();const r=el.getBoundingClientRect();hearts(r.left+r.width/2,r.top);if(dogTaps>=3)moment('dogs');await say('narr',pick(['One dog sighs the sigh of a creature with no responsibilities.','A tail thumps twice. That means "continue petting."','The small one rolls over. This is a demand.']))}
    else if(id==='window')await say('narr',pick(['The sky is the color of a peach. Not a word about the Peachy Accords.','A star blinks, as if it knows something.','Somewhere out there, a highland cow is having a great day.']));
    else if(id==='lamp')await say('will','This lamp has seen things. Mostly us on the couch.');
    busy=false;
    if(alive(tok))hub()};
  if(first&&!S.tut.hub){S.tut.hub=1;save();busy=true;await talk([['kat','Home. Our Porch Light exists in every timeline. Every door leads back here.'],['will','The museum frame on the wall is new. And there is a whole hallway of doors behind the front door.'],['kat','And the couch. Never forget the couch.']]);busy=false;if(alive(tok)){hub();setTimeout(()=>point(hotEl('door')),50)}}
}
const WORLDS=[
 {id:'flamingo',n:'The Black Flamingo',s:'1940s spy hotel',c:'#ff4f9a',open:true},
 {id:'culinary',n:'The Culinary Kingdom',s:'Closed: the Butter Council is in session.',c:'#ffc23c',egg:'pecan',line:['concierge','National Pecan Pie Day is observed here daily, by royal decree. The Butter Council will reopen the gates soon.']},
 {id:'road',n:'The Great American Road Trip',s:'Will is still choosing the playlist.',c:'#1fc8b8',line:['will','Okay, I have narrowed it down to four hundred songs.']},
 {id:'ridic',n:'The Kingdom of Ridiculousness',s:'The otters are rehearsing.',c:'#b388ff',line:['otter','The royal procession is not ready. One otter has lost his tiny trumpet.']},
 {id:'build',n:"The Builders' Universe",s:'One tiny fix in progress.',c:'#7cc24a',egg:'tinyfix',line:['kat','One tiny fix. Five minutes.'],line2:['narr','Four hours later. "Sorry, you have reached your AI usage limit. Please try again later."'],egg2:'ailimit'},
 {id:'cinema',n:'The Cinema Multiverse',s:'Will is recovering from a movie ending.',c:'#ff7c8f',egg:'movies',line:['will','I am FINE. I am completely fine. The robot just loved the dog so much.'],line2:['kat','Come here. I have you.']},
 {id:'voyager',n:'The Voyager',s:'Fueling up among the stars.',c:'#5f8cff',line:['narr','Through the porthole: a quiet galaxy, waiting for two people and a very good playlist.']},
 {id:'family',n:'The Family Adventure',s:'Rehearsals in progress. Everyone gets a part.',c:'#ff9a3c',line:['narr','A tiny theater. Hand-painted scenery. A sign that says "Opening night soon. Everyone is invited."']},
 {id:'finale',n:"The Curator's Gallery",s:'Opens when every other door is complete',c:'#c9a227'},
 {id:'nowork',n:'No Working Today',s:'A secret exit. Somewhere much better.',c:'#2b1a3d',secret:true}
];
function doorSVG(w,i){return `<svg viewBox="0 0 60 80" style="width:54px;height:72px;flex:none"><rect x="4" y="4" width="52" height="74" rx="26" ry="20" fill="${w.c}" stroke="#2b1a3d" stroke-width="3"/><rect x="12" y="16" width="36" height="54" rx="16" fill="#ffffff33"/>${w.open?'<circle cx="44" cy="46" r="3.5" fill="#fff"/>':`<g transform="translate(30 44) scale(.5)">${ICONS.lock.replace('<svg viewBox="0 0 48 48">','<g transform="translate(-24 -24)">').replace('</svg>','</g>')}</g>`}</svg>`}
async function doors(){
  leave();mode='doors';setTitle('The Hallway of Doors','Every door is another adventure');playMusic('spy');
  stage(`${DEFS}<rect width="360" height="480" fill="url(#gDeco)"/><rect y="330" width="360" height="150" fill="url(#pCheck)"/>${WORLDS.slice(0,7).map((w,i)=>{const x=22+i*46,y=150+(i%2)*14;return `<g data-hot="w_${w.id}" transform="translate(${x} ${y})"><rect x="0" y="0" width="40" height="120" rx="20" fill="${w.c}" stroke="url(#gGold)" stroke-width="3"/><rect x="6" y="14" width="28" height="90" rx="14" fill="#ffffff2a"/><circle cx="31" cy="66" r="3" fill="#fff"/></g>`}).join('')}<text x="180" y="80" text-anchor="middle" font-size="16" fill="#ffc23c" letter-spacing="3" font-weight="700">THE BLACK FLAMINGO</text><text x="180" y="104" text-anchor="middle" font-size="13" fill="#e7d8ff">Pick a door. Most are still being built.</text>`);
  const showNW=!!S.eggs.nowork;
  const wsub=w=>{const d=WORLDDEF[w.id];if(!d)return null;if(!S.ch1.done)return 'Finish Chapter 1 to open this door';if(w.id==='finale'&&!allDone())return `Finish every chapter to open (${WORLD_IDS.filter(k=>S.worlds&&S.worlds[k]&&S.worlds[k].done).length} of ${WORLD_IDS.length} done)`;const st=wst(w.id);return st.done?'Replay this chapter':st.beat>0?'Continue · '+d.names[st.beat]:'New chapter: tap to begin'};
  panel(`<div style="max-height:46vh;overflow:auto;display:flex;flex-direction:column;gap:8px">${WORLDS.filter(w=>!w.secret||showNW).map((w,i)=>`<button class="btn w" data-w="${w.id}" style="justify-content:flex-start;text-align:left;gap:12px;min-height:76px">${doorSVG(Object.assign({},w,{open:w.open||(WORLDDEF[w.id]&&S.ch1.done&&(w.id!=='finale'||allDone()))}),i)}<span style="flex:1">${esc(w.n)}<small style="color:${w.open||(WORLDDEF[w.id]&&S.ch1.done)?'#1f8a38':'#6d5d80'}">${w.id==='flamingo'?(S.ch1.done?'Replay Chapter 1':'Chapter 1'):esc(wsub(w)||w.s)}</small></span></button>`).join('')}<button class="btn n" id="dBack">Back to the Porch Light</button></div>`);
  $('dBack').onclick=()=>hub();
  const go=async id=>{const w=WORLDS.find(x=>x.id===id);if(!w)return;sfx.door();
    if(w.id==='flamingo'){const ok=await choose('Replay the Black Flamingo from the beginning? Your moments and jokes stay safe.',[{t:'Play it again',v:1,c:'g'},{t:'Not now',v:0,c:'n'}]);if(ok){S.ch1.beat=0;save();runCh1(0)}else doors();return}
    if(w.secret){return couch(true)}
    if(WORLDDEF[w.id]){if(!S.ch1.done){await say('narr','This door opens once you finish the Black Flamingo.');return doors()}if(w.id==='finale'&&!allDone()){await say('curator','Not yet. Finish every other door first. I will be waiting.');return doors()}const st=wst(w.id);if(st.done){const ok=await choose(`Replay ${WORLDDEF[w.id].n} from the beginning? Your moments stay safe.`,[{t:'Play it again',v:1,c:'g'},{t:'Not now',v:0,c:'n'}]);if(!ok)return doors();st.beat=0;save()}return runWorld(w.id,st.beat||0)}
    if(w.egg)egg(w.egg);await say(w.line[0],w.line[1]);if(w.line2)await say(w.line2[0],w.line2[1]);if(w.egg2)egg(w.egg2);
    await say('narr',`${w.n} is coming in a future chapter.`);doors()};
  PANEL.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>go(b.dataset.w));
  hotHandler=id=>{if(id.startsWith('w_'))go(id.slice(2))};
}
/* ---------- couch: The No Objectives Mission ---------- */
async function couch(fromSecret){
  leave();mode='couch';setTitle(fromSecret?'No Working Today':'The Couch Protocol','Nothing to do. Nothing to earn.');playMusic('couch');
  const tok=sceneToken;let tm=0,bubble=null,katTaps=0,lean=false,crowned=!!S.eggs.queen,shown=0;
  const EV=[['narr','One dog sighs, deeply, the sigh of a creature with no responsibilities.'],['will','This is nice.'],['kat','It is.'],['narr','The light outside goes from peach to lavender.'],['narr','A shooting star. Nobody makes a wish. Nobody needs one.'],['will','Should we do something?'],['kat','We are doing something.'],['narr','Two cups, still warm.'],['narr','Somewhere far away, the Curator is busy. Here, nobody is.']];
  const draw=()=>stage(porchBG({star:true,extra:`<g transform="translate(250 200)" class="glow"><text font-size="12" fill="#2b1a3d" opacity=".7">♪</text></g>`})+
    `<rect width="360" height="480" fill="#3a1a63" opacity=".18"/>`+chibi('will',{x:118,y:300,s:.95,outfit:'casual'})+`<g data-hot="katc">${chibi('kat',{x:lean?150:166,y:300,s:.95,outfit:'casual'})}</g>`+
    (crowned?`<g transform="translate(${lean?150:166} 196)"><path d="M-14 0l3-12 6 6 5-10 5 10 6-6 3 12Z" fill="#ffc23c" stroke="#c98c00"/></g>`:'')+
    `<g transform="translate(212 296)"><rect x="-8" y="-12" width="14" height="14" rx="3" fill="#fff"/><rect x="8" y="-12" width="14" height="14" rx="3" fill="#ffe8f3"/></g>`+
    (bubble?`<g data-hot="bubble" class="bob" transform="translate(${bubble.x} ${bubble.y})"><circle r="30" fill="#bfe9f5" opacity=".85" stroke="#fff" stroke-width="3"/><rect x="-12" y="-18" width="24" height="34" rx="5" fill="#2b1a3d"/><rect x="-9" y="-13" width="18" height="22" fill="#ff4f9a"/><text y="34" text-anchor="middle" font-size="11" fill="#fff" font-weight="700">ping!</text></g>`:''));
  draw();
  panel(`<div class="talk narr"><div class="tx" id="cline">No objectives. Nothing to solve. Stay as long as you like.</div></div><button class="btn n" id="cUp" style="width:100%;margin-top:8px">Get up (eventually)</button>`);
  $('cUp').onclick=()=>hub();
  hotHandler=(id,el)=>{if(id==='bubble'){bubble=null;sfx.pop();egg('bubble');const c=$('cline');if(c)c.textContent='A notification tried to get in. Protect the bubble.';draw()}
    else if(id==='katc'){katTaps++;const r=el.getBoundingClientRect();hearts(r.left+r.width/2,r.top+20);if(katTaps>=3&&!crowned){crowned=true;egg('queen');const c=$('cline');if(c)c.textContent='Will crowns Kat with a throw pillow. The Queen of the Couch. Long may she reign.';draw()}}
    else if(id==='dogs'){sfx.woof()}};
  const L={stop:false,tick:null};loop=L;
  L.tick=(dt)=>{tm+=dt;const i=Math.floor(tm/7);if(i>shown&&i<=EV.length){shown=i;const e=EV[i-1];const c=$('cline');if(c)c.textContent=(e[0]==='narr'?'':(e[0]==='kat'?'Kat: ':'Will: '))+e[1];if(i===2){lean=true;draw()}}
    if(!bubble&&tm>12&&Math.floor(tm)%17===0&&!S.eggs.bubble){bubble={x:R(200,300),y:R(90,150)};draw()}
    if(tm>=18&&!S.moments.couch){moment('couch');S.couch++;save()}};
  const iv=setInterval(()=>{if(L.stop||!alive(tok)){clearInterval(iv);return}L.tick(TEST?5:1)},TEST?5:1000);
}
/* ---------- record player ---------- */
const SONGS=[{n:'Turquoise Tuesday',m:[72,76,79,83,81,79,76,74],w:'triangle'},{n:'Flamingo Foxtrot',m:[67,71,74,71,69,72,76,72],w:'square'},{n:'Porch Light Waltz',m:[60,64,67,72,71,67,64,62],w:'sine'},{n:'Morning Concert',m:[72,72,79,79,81,81,79,0],w:'triangle'}];
function playSong(s){if(!S.sfx&&!S.music)return;s.m.forEach((n,i)=>{if(n)tone(mf(n),.4,s.w,.06,i*.28);if(i%2===0)tone(mf(n-12),.5,'sine',.04,i*.28)})}
async function records(){
  leave();mode='records';setTitle('The Record Player','Choose a song for each other');playMusic(null);
  const draw=(dance)=>stage(porchBG({star:true})+chibi('will',{x:130,y:440,s:1,outfit:'casual',cls:dance?'hop':''})+chibi('kat',{x:230,y:440,s:1,outfit:'casual',cls:dance?'hop':''})+`<g transform="translate(180 190)"><ellipse rx="70" ry="22" fill="#1a1226"/><circle r="8" fill="#ff4f9a"/><path d="M60-40l-30 30" stroke="#c9a227" stroke-width="5"/></g>`);
  draw();
  const kat=await choose('Will picks a song for Kat',SONGS.map((s,i)=>({t:s.n,v:i,c:['t','p','y','w'][i]})));playSong(SONGS[kat]);draw(true);await say('kat',pick(['Oh, this one. Good choice.','You know me too well.']));
  const will=await choose('Kat picks a song for Will',SONGS.map((s,i)=>({t:s.n,v:i,c:['t','p','y','w'][i]})));playSong(SONGS[will]);draw(true);
  if(will===3){egg('concert');await talk([['will','A morning concert! Ladies and gentlemen, one night only, or one morning only, I have a hairbrush microphone!'],['kat','The audience of one would like to request the second verse.']])}
  else await say('will',pick(['Yes. YES. This is my song now.','I am going to dance to this badly and you cannot stop me.']));
  S.songs.push({forKat:SONGS[kat].n,forWill:SONGS[will].n,at:Date.now()});save();moment('song');
  const again=await choose('',[{t:'Play another',v:1,c:'g'},{t:'Back to the Porch Light',v:0,c:'n'}]);again?records():hub();
}
/* ---------- album ---------- */
function album(){
  const got=MORDER.filter(k=>S.moments[k]);
  const card=k=>{const m=MOMENTS[k],s=S.moments[k];return `<div class="mcard"><div class="ic">${ICONS[m.i]}</div><div><b>${esc(m.t)}</b><span>${esc((s&&s.c)||m.c)}</span></div></div>`};
  modal(`<div class="kick">Shared Moments</div><h2>Our collection</h2><p>Not a score. Just the things worth keeping.</p>${got.length?got.map(card).join(''):'<p><b>Nothing here yet.</b> It fills up as you play.</p>'}${got.length<MORDER.length?`<div class="mcard locked"><div class="ic">${ICONS.heart}</div><div><b>More to come</b><span>There is always room for another one.</span></div></div>`:''}<button class="btn g" id="mOk">Close</button>`);
  $('mOk').onclick=closeModal;
}
/* ---------- museum ---------- */
const ROOMS=[
 {id:'posters',n:'Ridiculous Movie Posters',i:'film',open:()=>S.posters.length>0},
 {id:'timeline',n:'Timeline of Shared Adventures',i:'star',open:()=>Object.keys(S.moments).length>0},
 {id:'jokes',n:'Private Jokes',i:'mask',open:()=>Object.keys(S.eggs).length>0},
 {id:'wardrobe',n:'The Wardrobe',i:'dress',open:()=>!!S.outfit.kat},
 {id:'failed',n:'Spectacularly Failed Plans',i:'anchor',open:()=>S.ch1.done},
 {id:'ordinary',n:'The Beautiful, Ordinary Days',i:'couch',open:()=>!!(S.moments.couch||S.songs.length||S.moments.eggs)},
 {id:'music',n:'The Music Collection',i:'note',open:()=>S.songs.length>0},
 {id:'original',n:'The Original Black Flamingo',i:'heart',open:()=>true},
 {id:'journal',n:'The Rest of Our Story',i:'heart',open:()=>!!S.finaleDone,soon:'Opens after the final door'},
 {id:'frames',n:'The Five Frames',i:'monocle',open:()=>!!(S.frames&&S.frames.length),soon:'Opens after the final door'},
 {id:'arcade',n:'Arcade Hall of Fame',i:'star',open:()=>S.arcade.fix>0||S.arcade.rollBest>0},
 {id:'road',n:'Road Trip Map',i:'anchor',open:()=>!!(S.worlds&&S.worlds.road&&S.worlds.road.done),soon:'Opens when you finish the Road Trip'},
 {id:'tickets',n:'Royal Court Archive',i:'crown',open:()=>!!(S.worlds&&S.worlds.ridic&&S.worlds.ridic.done),soon:'Opens when you finish the Kingdom of Ridiculousness'},
 {id:'culinary',n:'Culinary Hall of Fame',i:'egg',open:()=>!!(S.worlds&&S.worlds.culinary&&S.worlds.culinary.done),soon:'Opens when you finish the Culinary Kingdom'},
 {id:'minds',n:'Two Creative Minds',i:'key',open:()=>!!(S.worlds&&S.worlds.build&&S.worlds.build.done),soon:"Opens when you finish the Builders' Universe"},
 {id:'family',n:'Family Adventure Gallery',i:'home',open:()=>!!(S.worlds&&S.worlds.family&&S.worlds.family.done),soon:'Opens when you finish the Family Adventure'},
 {id:'dreams',n:'Observatory of Shared Dreams',i:'star',open:()=>!!(S.worlds&&S.worlds.voyager&&S.worlds.voyager.done),soon:'Opens when you finish the Voyager'}
];
function museum(){
  leave();mode='museum';setTitle('The Museum of Us','East Wing: now open');playMusic('museum');
  stage(`${DEFS}<rect width="360" height="480" fill="#f6ecdc"/><rect y="360" width="360" height="120" fill="#c9922a"/><path d="M0 360h360" stroke="#8a6a2a" stroke-width="4"/>${[0,1,2].map(i=>`<g transform="translate(${60+i*120} 150)"><rect x="-44" y="-60" width="88" height="110" fill="url(#gGold)"/><rect x="-36" y="-52" width="72" height="94" fill="${['#2b1a3d','#1fc8b8','#ff7cb6'][i]}"/></g>`).join('')}${S.posters[0]?`<g transform="translate(26 97) scale(.34)">${posterSVG(S.posters[0]).replace('class="poster"','width="200" height="300"')}</g>`:''}<g transform="translate(180 150)"><image href="img/us.jpg" x="-36" y="-52" width="72" height="94" preserveAspectRatio="xMidYMid slice"/></g><text x="180" y="270" text-anchor="middle" font-size="18" fill="#2b1a3d" font-weight="700">THE MUSEUM OF US</text><text x="180" y="292" text-anchor="middle" font-size="13" fill="#5d4b72">It grows every time you play.</text>${chibi('will',{x:140,y:430,s:.9,outfit:'casual'})}${chibi('kat',{x:220,y:430,s:.9,outfit:'casual'})}`);
  panel(`<div style="max-height:48vh;overflow:auto"><div class="grid2" style="margin-top:0">${ROOMS.map(r=>{const o=r.open();return `<button class="room ${o?'open':''}" data-r="${r.id}" ${o?'':'aria-disabled="true"'}>${ICONS[o?r.i:'lock']}<span>${esc(r.n)}</span><small>${o?'Open':esc(r.soon||'Fills as you play')}</small></button>`}).join('')}</div><button class="btn n" id="muBack" style="width:100%">Back to the Porch Light</button></div>`);
  $('muBack').onclick=()=>hub();
  PANEL.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>room(b.dataset.r));
}
function room(id){const r=ROOMS.find(x=>x.id===id);if(!r.open()){modal(`<div class="kick">Coming soon</div><h2>${esc(r.n)}</h2><p>${esc(r.soon||'This room fills as you play.')}</p><button class="btn g" id="mOk">Okay</button>`);$('mOk').onclick=closeModal;return}
  let body='';const fmt=ts=>new Date(ts).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'});
  if(id==='posters')body=S.posters.map(p=>posterSVG(p)).join('');
  if(id==='timeline')body=MORDER.filter(k=>S.moments[k]).sort((a,b)=>S.moments[a].at-S.moments[b].at).map(k=>`<div class="mcard"><div class="ic">${ICONS[MOMENTS[k].i]}</div><div><b>${esc(MOMENTS[k].t)}</b><span>${fmt(S.moments[k].at)}</span></div></div>`).join('');
  if(id==='jokes'){const ks=Object.keys(EGGS).filter(k=>S.eggs[k]);body=`<p>${ks.length} found so far. Plenty are still hiding.</p>`+ks.map(k=>`<div class="mcard"><div class="ic">${ICONS.star}</div><div><b>${esc(EGGS[k].t)}</b><span>${esc(EGGS[k].c)}</span></div></div>`).join('')}
  if(id==='wardrobe')body=`<svg viewBox="0 0 200 150" style="width:100%;max-width:300px">${chibi('will',{x:70,y:140,s:1,outfit:S.outfit.will||'tux'})}${chibi('kat',{x:130,y:140,s:1,outfit:S.outfit.kat||'turquoise'})}</svg><p>Worn to the Black Flamingo, 1946.</p>`;
  if(id==='failed'){const f=S.fails;body=`<div class="mcard"><div class="ic">${ICONS.key}</div><div><b>Wrong elevator floors</b><span>${f.codes} (including, possibly, the floor for accountants)</span></div></div><div class="mcard"><div class="ic">${ICONS.glass}</div><div><b>Drinks called Regret</b><span>${f.drinks} purple, fizzy mistakes</span></div></div><div class="mcard"><div class="ic">${ICONS.dance}</div><div><b>Spotted in the ballroom</b><span>${f.caught} times. Never while dancing.</span></div></div><div class="mcard"><div class="ic">${ICONS.sub}</div><div><b>Submarine bumps</b><span>${f.bumps} total. The horse is fine.</span></div></div><div class="mcard"><div class="ic">${ICONS.egg}</div><div><b>Eggs sacrificed</b><span>${f.eggs}. OtterWatch has filed a report.</span></div></div>`}
  if(id==='ordinary')body=`<div class="mcard"><div class="ic">${ICONS.couch}</div><div><b>Couch afternoons</b><span>${S.moments.couch?'At least one, and that is the point.':'Not yet. The couch is available.'}</span></div></div><div class="mcard"><div class="ic">${ICONS.egg}</div><div><b>Breakfasts</b><span>${S.moments.eggs?'One Tuesday, eggs over medium. Recovered.':'One went missing.'}</span></div></div><div class="mcard"><div class="ic">${ICONS.note}</div><div><b>Songs chosen for each other</b><span>${S.songs.length}</span></div></div>`;
  if(id==='music')body=S.songs.slice(-8).reverse().map(s=>`<div class="mcard"><div class="ic">${ICONS.note}</div><div><b>For Kat: ${esc(s.forKat)}</b><span>For Will: ${esc(s.forWill)}</span></div></div>`).join('');
  if(id==='arcade'){const A=S.arcade;body=`<div class="mcard"><div class="ic">${ICONS.key}</div><div><b>One Tiny Fix</b><span>${A.fix} of ${FIXLV.length} levels fixed</span></div></div><div class="mcard"><div class="ic">${ICONS.star}</div><div><b>Flamingo Roll</b><span>${A.roll} of 3 rounds · best score ${A.rollBest} · ${A.tickets} Flamingo tickets</span></div></div><div class="mcard"><div class="ic">${ICONS.glass}</div><div><b>Last Call at the Flamingo</b><span>${A.pour} of 3 levels${A.pourBest?' · best drink: '+esc(DRINKS[A.pourBest].n):''}</span></div></div>`}
  if(id==='culinary')body=[['egg','Eggs over medium','Recovered from the Curator, Chapter 1'],['crown','The Butter Accords','Renewed. Waffles by the syrup.'],['heart','The first Kat-amisu','Dip, cream, dip, cream, cocoa. Recovered at the Royal Feast.'],['star','Pecan pie','Kept on the wardrobe, for emergencies'],['glass','The Secret Cocktail','Turquoise Tonic, Pecan Syrup, Moonlight, One Cherry']].map(x=>`<div class="mcard"><div class="ic">${ICONS[x[0]]}</div><div><b>${esc(x[1])}</b><span>${esc(x[2])}</span></div></div>`).join('');
  if(id==='road'){const r=S.road||{};const N={pecan:"The World's Largest Pecan",diner:"Dot's Diner",bbq:'Smokestack Barbecue',museum:'The Museum of Peculiar Things',overlook:'The Scenic Overlook',shortcut:"Will's Shortcut (cows)"};body=`<svg viewBox="0 0 300 120" style="width:100%"><path d="M20 90 Q80 20 140 70 T280 30" stroke="#ff4f9a" stroke-width="5" fill="none" stroke-dasharray="10 8"/>${[[20,90],[100,45],[170,75],[280,30]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="9" fill="${i===3?'#e0335c':'#1fc8b8'}" stroke="#fff" stroke-width="3"/>`).join('')}</svg>`+[['note','Playlist',r.playlist],['star','Stop 1',N[r.leg1]],['star','Stop 2',N[r.leg2]],['star','Stop 3',N[r.leg3]],['home','Destination','Closed for the season. Best trip ever.'],['anchor','Parking',{perfect:'Perfect, in one go',good:'Mostly in the spot',rough:'Technically parked'}[r.park]]].filter(x=>x[2]).map(x=>`<div class="mcard"><div class="ic">${ICONS[x[0]]}</div><div><b>${esc(x[1])}</b><span>${esc(x[2])}</span></div></div>`).join('')}
  if(id==='tickets')body=[['crown','Her Majesty, the Queen of the Couch','Kat. Crowned by ancient tradition.'],['star','Royal Wildcard','Will. Duties unknown. Enthusiasm mandatory.'],['dance','The Royal Ballet',`${S.balletBest||0} of 8 steps on the beat`],['paw','Seven rabbits','Counted. One lived in a cloud.'],['heart','Princess Otter','Head of the Royal Court, back from exile']].map(x=>`<div class="mcard"><div class="ic">${ICONS[x[0]]}</div><div><b>${esc(x[1])}</b><span>${esc(x[2])}</span></div></div>`).join('');
  if(id==='minds')body=[['star','The Beacon','Lit. Wiring inspected to Doc\'s Standards.'],...(S.inventions||[]).map(x=>['key','Invention',x]),['couch','The secret exit',`One tiny fix attempted ${S.tinyfixes||0} times before the picnic`]].map(x=>`<div class="mcard"><div class="ic">${ICONS[x[0]]}</div><div><b>${esc(x[1])}</b><span>${esc(x[2])}</span></div></div>`).join('');
  if(id==='dreams')body=`<svg viewBox="0 0 300 200" style="width:100%;background:#0b0d26;border-radius:14px">${[[90,150],[110,115],[130,80],[155,60],[180,68],[176,92],[150,95],[143,128],[165,150],[185,185],[150,195],[115,182]].map((p,i,a)=>`<line x1="${p[0]}" y1="${p[1]}" x2="${a[(i+1)%a.length][0]}" y2="${a[(i+1)%a.length][1]}" stroke="#ffe08a" stroke-width="2"/><circle cx="${p[0]}" cy="${p[1]}" r="3" fill="#fff"/>`).join('')}</svg><p>The constellation Tuesday, drawn by Kat and Will.</p><div class="mcard"><div class="ic">${ICONS.star}</div><div><b>Stardust collected</b><span>${S.stardust||0} handfuls</span></div></div>`;
  if(id==='family'){const b=S.books||{};body=[['note','For Kat',b.kat],['note','For Will',b.will],['note','Read out loud together',b.us],['film','Opening night',"The Otter Who Lost Her Crown, from Michael's script, with the girls' designs"],['home','The table','Every seat full, and one more for the Curator']].filter(x=>x[2]).map(x=>`<div class="mcard"><div class="ic">${ICONS[x[0]]}</div><div><b>${esc(x[1])}</b><span>${esc(x[2])}</span></div></div>`).join('')}
  if(id==='journal')body=(S.journal||[]).length?(S.journal||[]).slice(-20).reverse().map(j=>`<div class="mcard"><div class="ic">${ICONS.heart}</div><div><b>${esc(j.what)}</b><span>${fmt(j.at)} · ${esc(j.idea)}</span></div></div>`).join(''):'<p>No evenings yet. The story is waiting.</p>';
  if(id==='frames')body=(S.frames||[]).map(k=>`<div class="mcard"><div class="ic">${ICONS[MOMENTS[k].i]}</div><div><b>${esc(MOMENTS[k].t)}</b><span>${esc((S.moments[k]&&S.moments[k].c)||MOMENTS[k].c)}</span></div></div>`).join('')+'<p>Chosen for the Curator\'s empty frames. The most valuable collection in existence.</p>';
  if(id==='original')body=`<p>The very first version of the Black Flamingo: the pull-the-pin puzzle club you started on December 5. It still works.</p><a class="btn y" href="classic.html" style="text-decoration:none">Open the original club</a>`;
  modal(`<div class="kick">Museum of Us</div><h2>${esc(r.n)}</h2>${body}<button class="btn g" id="mOk">Back to the museum</button>`);$('mOk').onclick=closeModal}
/* ---------- settings ---------- */
function settings(){const sw=(k,t,s)=>`<div class="tog"><div>${t}<small>${s}</small></div><button class="sw ${S[k]?'on':''}" data-k="${k}" role="switch" aria-checked="${!!S[k]}" aria-label="${t}"></button></div>`;
  modal(`<div class="kick">Settings</div><h2>Make it yours</h2>${sw('relaxed','Relaxed mode','Gentler puzzles, slower submarine, no starting over.')}${sw('music','Music','Original background tunes.')}${sw('sfx','Sound effects','Taps, pops and otters.')}${sw('big','Bigger text','Easier to read on a small phone.')}
   <h3>Chapter 1</h3><button class="btn t" id="sReplay">Replay the Black Flamingo</button><button class="btn n" style="background:#f0e8f9;color:#2b1a3d" id="sReset">Start completely fresh</button><button class="btn g" id="mOk">Done</button>`);
  $('mcard').querySelectorAll('.sw').forEach(b=>b.onclick=()=>{const k=b.dataset.k;S[k]=!S[k];save();b.classList.toggle('on',S[k]);b.setAttribute('aria-checked',S[k]);if(k==='big')document.body.classList.toggle('big',S.big);if(k==='music')playMusic(S.music?(musicTheme||'home'):null)});
  $('sReplay').onclick=()=>{closeModal();S.ch1.beat=0;save();runCh1(0)};
  $('sReset').onclick=()=>{const c=$('mcard');c.innerHTML=`<h2>Start fresh?</h2><p>This clears every moment, joke, poster and outfit on this device. It cannot be undone.</p><button class="btn p" id="rYes">Yes, clear everything</button><button class="btn g" id="rNo">Keep my progress</button>`;$('rYes').onclick=()=>{S=BLANK();save();closeModal();title()};$('rNo').onclick=closeModal};
  $('mOk').onclick=closeModal}
/* ---------- title ---------- */
function title(){leave();mode='title';setTitle('Find Me Later','The Adventures of Us');playMusic('home');
  stage(`${DEFS}<rect width="360" height="480" fill="url(#gDeco)"/><g opacity=".45" stroke="url(#gGold)" stroke-width="2" fill="none"><path d="M180 0v120M140 0l40 120 40-120M90 0l90 120 90-120M30 20l150 100 150-100"/></g>
   <g transform="translate(180 170)"><g class="spin">${[...Array(16)].map((_,i)=>`<path d="M0 0L${(Math.cos(i/16*6.283)*260).toFixed(1)} ${(Math.sin(i/16*6.283)*260).toFixed(1)}L${(Math.cos((i+.4)/16*6.283)*260).toFixed(1)} ${(Math.sin((i+.4)/16*6.283)*260).toFixed(1)}Z" fill="#ffc23c" opacity=".07"/>`).join('')}</g></g>
   ${[[40,60],[320,90],[60,250],[300,250],[30,140],[330,180],[110,40],[250,30]].map(([x,y],i)=>`<path class="twk" style="animation-delay:${i*.35}s" transform="translate(${x} ${y})" d="M0-8L2-2 8 0 2 2 0 8-2 2-8 0-2-2Z" fill="#fff6c8"/>`).join('')}
   <circle cx="180" cy="170" r="100" fill="#ffc23c" opacity=".25" filter="url(#fGlow)" class="glow"/><circle cx="180" cy="170" r="92" fill="url(#gGold)"/><circle cx="180" cy="170" r="84" fill="#1a1226"/><clipPath id="cpUs"><circle cx="180" cy="170" r="80"/></clipPath><image href="img/us.jpg" x="100" y="90" width="160" height="160" clip-path="url(#cpUs)" preserveAspectRatio="xMidYMid slice"/>
   <g transform="translate(180 300)"><text text-anchor="middle" font-size="40" font-weight="700" fill="#ff4f9a" opacity=".6" filter="url(#fGlow)" class="flick">Find Me Later</text><text text-anchor="middle" font-size="40" font-weight="700" fill="#fff" letter-spacing="1">Find Me Later</text><text y="30" text-anchor="middle" font-size="18" fill="#ffc23c" letter-spacing="3" font-weight="700">THE ADVENTURES OF US</text><text y="58" text-anchor="middle" font-size="15" fill="#e7d8ff">Every era. Every adventure. Always us.</text></g>
   <g transform="translate(80 470)" class="bob">${chibi('will',{s:.75,outfit:'tux'})}</g><g transform="translate(280 470)" class="bob" style="animation-delay:-1.2s">${chibi('kat',{s:.75,outfit:'turquoise'})}</g>`);
  const mid=S.ch1.beat>0&&!S.ch1.done;
  const tPlayB=`<button class="btn ${mid?'w':'g'}" id="tPlay">Match Adventure<small>Puzzle level ${Math.min(S.m3.max,M3COUNT)} of ${M3COUNT}</small></button>`;const tGoB=S.ch1.done?`<button class="btn p" id="tGo">The Porch Light</button>`:mid?`<button class="btn g" id="tGo">Continue the story<small>The Black Flamingo · ${esc(BEATNAMES[S.ch1.beat])}</small></button>`:`<button class="btn p" id="tGo">Read the story<small>Chapter 1: The Black Flamingo</small></button>`;
  panel(`<div class="choices">${mid?tGoB+tPlayB:tPlayB}<button class="btn y" id="tPick">The Forever Arcade<small>Every game, every story</small></button>${mid?'':tGoB}<div class="row"><button class="btn ${S.relaxed?'t':'n'}" id="tRel">${S.relaxed?'✓ Relaxed mode':'Relaxed mode'}</button><button class="btn n" id="tSet">Settings</button></div></div>`);
  $('tGo').onclick=()=>{ac();S.started=S.started||Date.now();save();S.ch1.done?hub():runCh1(S.ch1.beat||0)};
  const fsEl=document.documentElement,canFS=!!(document.fullscreenEnabled||document.webkitFullscreenEnabled)&&!(window.matchMedia&&matchMedia('(display-mode: standalone)').matches);if(canFS){const fb=document.createElement('button');fb.className='btn n';fb.id='tFull';fb.textContent='Play full screen';fb.style.cssText='background:#f0e8f9;color:#2b1a3d';PANEL.querySelector('.choices').appendChild(fb);fb.onclick=()=>{ac();try{const r=(fsEl.requestFullscreen||fsEl.webkitRequestFullscreen).call(fsEl);if(r&&r.catch)r.catch(()=>toast('Full screen','Not available on this device'))}catch(e){toast('Full screen','Not available on this device')}}}
  {const sb=document.createElement('button');sb.className='btn n';sb.id='tShare';sb.textContent='Copy the link for Kat';sb.style.cssText='background:#f0e8f9;color:#2b1a3d';PANEL.querySelector('.choices').appendChild(sb);sb.onclick=async()=>{ac();const u='https://claude.ai/artifact/GhZDCHV73PsW4METEzLk4v';try{await navigator.clipboard.writeText(u);toast('Copied','Paste it in a message to Kat')}catch(e){toast('Game link',u)}}}
  $('tPick').onclick=()=>{ac();pickGame()};
  $('tPlay').onclick=()=>{ac();m3Map();if(S.m3.max===1&&!S.m3.stars[1])m3Play(1)};
  $('tRel').onclick=()=>{S.relaxed=!S.relaxed;save();title()};$('tSet').onclick=settings;
  point($('tPlay'));
}
$('bHome').onclick=()=>{ac();if(mode==='title')return;if(mode==='m3'){m3Map();return}if(['shoot','sol','brain','stack','terra','op','peachy','sub','pinball','cafe','icecream','faire','route','butter','concert','otter','flamingo'].includes(mode)){pickGame();return}if(mode==='map'||mode==='pick'){title();return}if(mode==='world'){const b=modal(`<h2>Take a break?</h2><p>Your place in this chapter is saved. Open its door again to carry on.</p><button class="btn g" id="hY">Go home to the Porch Light</button><button class="btn n" style="background:#f0e8f9;color:#2b1a3d" id="hN">Keep playing</button>`);$('hY').onclick=()=>{closeModal();hub()};$('hN').onclick=closeModal;return}
  if(mode==='ch1'){const b=modal(`<h2>Take a break?</h2><p>Your place in Chapter 1 is saved. You can pick up right where you left off.</p><button class="btn g" id="hY">Go to the title screen</button><button class="btn n" style="background:#f0e8f9;color:#2b1a3d" id="hN">Keep playing</button>`);$('hY').onclick=()=>{closeModal();title()};$('hN').onclick=closeModal;return}
  if(S.ch1.done)hub();else title()};
$('bHint').onclick=()=>{if(hintFn)hintFn()};$('bAlbum').onclick=album;$('bSet').onclick=settings;
document.addEventListener('pointerdown',()=>{ac();if(S.music&&musicTheme&&!musicTimer)playMusic(musicTheme)},{once:true});
/*PART8*//*PART9*/
window.FML={get S(){return S},get mode(){return mode},get loop(){return loop},m3Panel:()=>m3Panel(),LV,stealthStep,seenBy,dancing,title,hub,doors,museum,couch,records,album,settings,runCh1,runWorld,wst,rest,allDone,m3Play,m3Map,M3,m3Level,pickGame,arcadeHome,openDest,vsStart,coopStart,solcPlay,dailyPick,GREG,shPlay,solPlay,solDeal,solHint,brainPlay,pfPlay,terraPlay,opPlay,paPlay,subPlay,opPuzzle,TERRA,brainQ,brainRng,MOMENTS,EGGS,gameRoom,tinyFix,flamingoRoll,lastCall,pourPlace,FIXLV,get ACG(){return ACG},arrowPlay,acFreeNow,acSolve,acLevel,get TWG(){return TWG},twistPlay,twFreeNow,twSolve,twLevel,sh3Play,get SH3(){return SH3}};
const H=window.claude&&window.claude.hot;
const start=d=>{if(d&&d.S&&d.S.v===2){S=Object.assign(BLANK(),d.S);document.body.classList.toggle('big',!!S.big)}title();if(!TEST)try{obgIntro()}catch(e){}};
if(H&&H.snapshot)try{H.snapshot(()=>({S}))}catch(e){}
if(H&&H.ready)H.ready(start);else start();
})();
</script>
</body>
</html>
