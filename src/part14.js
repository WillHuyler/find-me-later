/* ================= CHAPTER 7: THE VOYAGER ================= */
addMoments({asteroids:{t:'Through the Asteroids',c:'She navigated. He steered. Nobody hit anything important.',i:'star'},zerog:{t:'Anti-Gravity Dance',c:'Dancing where up and down are just suggestions.',i:'dance'},
 constellation:{t:'Our Constellation',c:'They drew a flamingo in the stars and named it after a Tuesday.',i:'star'},stargaze:{t:'Watching the Universe',c:'Nothing to steer. Nothing to solve. Just the stars and each other.',i:'heart'}});
addEggs({rockethorse2:{t:'Rocket Horse, the sequel',c:'The Voyager\'s shuttle has a horse on the front too. Of course it does.'},garden:{t:'The impossible garden',c:'Roses that grow toward whoever is laughing.'}});
function spaceBG(o={}){let g=`${DEFS}<rect width="360" height="480" fill="#0b0d26"/><circle cx="270" cy="110" r="90" fill="#7b4fd6" opacity=".18" filter="url(#fGlow)"/><circle cx="80" cy="300" r="70" fill="#1fc8b8" opacity=".12" filter="url(#fGlow)"/>`;
  for(let i=0;i<46;i++)g+=`<circle class="${i%3?'':'twk'}" style="animation-delay:${(i*.17).toFixed(2)}s" cx="${(i*71)%355+3}" cy="${(i*43)%470+5}" r="${i%5?1:1.8}" fill="#fff"/>`;
  return g+`<circle cx="300" cy="80" r="26" fill="#ff9a7a"/><ellipse cx="300" cy="80" rx="40" ry="8" fill="none" stroke="#ffd36b" stroke-width="3"/>${o.extra||''}`}
function shipInterior(o={}){return spaceBG()+`<path d="M0 0h360v480H0Z M180 210m-150 0a150 130 0 1 0 300 0a150 130 0 1 0-300 0" fill="#2a3060" fill-rule="evenodd"/><circle cx="180" cy="210" r="150" fill="none" stroke="#9fc0ff" stroke-width="8" transform="scale(1 .866) translate(0 32)"/><rect y="360" width="360" height="120" fill="#3a4580"/><path d="M0 370h360" stroke="#9fc0ff" stroke-width="3"/>${o.extra||''}`}
async function voyArrive(){
  setTitle('Chapter 7','The Voyager');playMusic('couch');
  await curtain('Chapter 7','The Voyager','A luxurious ship among beautiful galaxies',1700);
  stage(shipInterior({extra:chibi('will',{x:150,y:440,s:.95,outfit:'white'})+chibi('kat',{x:215,y:440,s:.95,outfit:'midnight'})}));
  await talk([['narr','The door opens onto the bridge of the Voyager, a starship with velvet seats and a window as big as the sky.'],['will','A spaceship. With cup holders.'],['kat','Look at the window, Will.'],['narr','Galaxies. Swirls of pink and teal and gold, turning slowly, as if they have all the time in the world.'],['narr','On the captain\'s chair, a note in silver ink: "Two people watching the stars for the first time together. Catalogued. The Curator."'],['kat','He took that one too.'],['will','Then we fly to the Observatory at the edge of the galaxy and get it back.']]);
  egg('rockethorse2');
}
async function voyAsteroids(){
  setTitle('The Voyager','The Asteroid Belt');playMusic('sub');
  await talk([['kat','Asteroid belt ahead. I navigate, you steer.'],['will','Copy that, Captain. Engaging maximum enthusiasm.']]);
  const r=await laneGame({dur:16,speed:200,y:400,intro:'Collect the stardust. Dodge the asteroids.',goodLabel:'stardust',goalText:'Fly through the asteroid belt',
    bg:(off)=>{let g=`${DEFS}<rect width="360" height="480" fill="#0b0d26"/>`;for(let i=0;i<40;i++)g+=`<circle cx="${(i*71)%355}" cy="${((i*43)+off*3)%480}" r="${i%4?1:2}" fill="#fff" opacity=".8"/>`;return g},
    obj:k=>k==='good'?`<circle r="16" fill="#ffe08a" opacity=".35" filter="url(#fGlow)"/><path d="M0-9L2.5-2.5 9 0 2.5 2.5 0 9-2.5 2.5-9 0-2.5-2.5Z" fill="#fff6c8"/>`:k==='comet'?`<path d="M0 16L-8-14 0-6 8-14Z" fill="#7fe8dc"/><circle cy="12" r="8" fill="#e8fbff"/>`:`<path d="M-18 0q-2-14 12-18q16-2 22 10q6 14-8 22q-18 6-26-14Z" fill="#8a7a6a" stroke="#5a4a3a" stroke-width="2"/><circle cx="-4" cy="-2" r="4" fill="#6a5a4a"/>`,
    bad:['rock','rock','comet'],player:`<g transform="scale(1.1)"><path d="M0-30L14 10H-14Z" fill="#e8ecff" stroke="#9fc0ff" stroke-width="2"/><circle cy="-6" r="6" fill="#1fc8b8"/><path d="M-14 10l-8 10h10ZM14 10l8 10h-10Z" fill="#ff4f9a"/><path d="M-6 12q6 16 12 0" fill="#ffc23c" class="flick"/></g>`,
    quips:['Bump! That asteroid had it coming.','Tiny dent! The ship is fine. The ship is luxurious.','I meant to bounce off that one.']});
  S.stardust=r.got;save();
  await talk([['narr',`Through the belt with ${r.got} handfuls of stardust.`],['kat',r.bumps>3?'We hit a few rocks.':'Smooth flying.'],['will','The rocks hit us. Legally.']]);
  moment('asteroids');await fade();
}
async function voyDance(){
  setTitle('The Voyager','The Zero-G Ballroom');playMusic('couch');
  stage(spaceBG({extra:`<circle cx="180" cy="130" r="10" fill="none" stroke="#fff" stroke-width="4"/><circle id="rRing" cx="180" cy="130" r="60" fill="none" stroke="#ffc23c" stroke-width="5"/><g class="bob">${chibi('will',{x:150,y:360,s:1,outfit:'white'})}</g><g class="bob" style="animation-delay:-1s">${chibi('kat',{x:220,y:340,s:1,outfit:'midnight'})}</g>`}));
  await talk([['narr','The ballroom has no floor. The gravity has been switched off for the evening.'],['will','Shall we?'],['kat','We shall float.']]);
  goal('Dance on the beat (floating optional)');
  const h=await rhythm(8,'Tap Step! as the gold ring meets the white circle.');
  await talk(h>=5?[['narr','They spin slowly, two people and the whole universe turning with them.'],['kat','That was perfect.']]:[['narr','Will spins upside down and stays that way for most of the song.'],['will','I am choosing to believe this is a new style.'],['kat','It is a lovely style.']]);
  moment('zerog');goal(null);await fade();
}
async function voyGarden(){
  setTitle('The Voyager','The Observatory');playMusic('museum');
  await talk([['narr','The Observatory at the edge of the galaxy, with an impossible garden of glowing roses around a great glass dome.'],['narr','The roses turn toward Kat whenever she laughs.'],['will','Even the flowers know.']]);
  egg('garden');goal('Draw your constellation');
  const pts=[[110,250],[140,200],[170,150],[205,120],[240,130],[235,165],[200,170],[190,215],[220,250],[250,300],[200,320],[150,300]];
  await connectStars(pts,spaceBG(),'a flamingo');
  await talk([['narr','A flamingo, drawn in starlight, standing on one leg across the whole sky.'],['kat','What should we call it?'],['will','Tuesday.'],['kat','...Tuesday. Perfect.']]);
  moment('constellation');goal(null);await fade();
}
async function voyEnd(){
  setTitle('The Voyager','Watching the Universe');playMusic('couch');
  stage(spaceBG({extra:`<rect y="380" width="360" height="100" fill="#2a3060"/><rect x="100" y="350" width="160" height="40" rx="14" fill="#ff86b8"/>${chibi('will',{x:150,y:380,s:.8,outfit:'white'})}${chibi('kat',{x:210,y:380,s:.8,outfit:'midnight'})}`}));
  goal('Nothing to do. Just watch.');
  panel(`<div class="talk narr"><div class="tx" id="vline">No mission here. Just the stars. Tap Continue whenever you are ready.</div></div><button class="btn n" id="vGo" style="width:100%;margin-top:8px">Continue</button>`);
  const tok=sceneToken;const lines=['A comet drifts by, in no hurry at all.','Kat leans her head on Will\'s shoulder.','A galaxy turns, the way it has for a billion years.','Nobody says anything. Nobody needs to.'];let i=0;
  const iv=setInterval(()=>{if(!alive(tok)){clearInterval(iv);return}const v=$('vline');if(v&&i<lines.length)v.textContent=lines[i++]},TEST?5:4000);
  await new Promise(r=>$('vGo').onclick=()=>{clearInterval(iv);r()});goal(null);moment('stargaze');
  stage(spaceBG({extra:`<rect y="380" width="360" height="100" fill="#2a3060"/><rect x="100" y="350" width="160" height="40" rx="14" fill="#ff86b8"/>${chibi('will',{x:150,y:380,s:.8,outfit:'white'})}${chibi('kat',{x:210,y:380,s:.8,outfit:'midnight'})}`+curatorFig(305,460,.8)}));
  await talk([['curator','I have been watching you watch the stars. For quite some time.'],['curator','You did not do anything. And yet it was the most precious thing on this ship.'],['kat','That is the secret.'],['curator','I am beginning to suspect there is no secret. Only time, spent on someone.'],['narr','He hands over the last jar from the Voyager. Inside: a dark backyard, a blanket, two people pointing at the same star.'],['curator','There is one more door I have not shown you. And then, I think, we should talk.']]);
  await chapterEnd('voyager','Chapter 7 complete','The Voyager','Through the asteroids, a floating dance, a flamingo in the stars, and a long quiet look at the universe. The Observatory of Shared Dreams is open in the Museum of Us.',{title:'TUESDAY',tag:'They named a constellation. It is a flamingo. It is perfect.',kat:'midnight',will:'white'});
}
WORLDDEF.voyager={n:'The Voyager',beats:[voyArrive,voyAsteroids,voyDance,voyGarden,voyEnd],names:['Arrival','The Asteroid Belt','The Zero-G Ballroom','The Observatory','Watching the Universe']};
