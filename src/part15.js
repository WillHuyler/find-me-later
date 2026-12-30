/* ================= CHAPTER 8: THE FAMILY ADVENTURE ================= */
addMoments({bookstore:{t:'The Bookstore',c:'A book for her, a book for him, and one to read out loud together.',i:'note'},play:{t:'Opening Night',c:'Everyone got a part. The cow got a standing ovation.',i:'film'},
 table:{t:'The Whole Table Full',c:'Every time the doorbell rang, someone pulled up another chair.',i:'home'},family:{t:'Room for Everyone',c:'Even the Curator got a seat. Especially the Curator.',i:'heart'}});
addEggs({script:{t:"Michael's script",c:'A play with a missing crown, a soup, and a very good ending.'},costumes:{t:"The girls' costume designs",c:'Glitter was involved. A great deal of glitter.'},cowpart:{t:'Will as the cow',c:'A dramatic town crier, at last, in a family production.'}});
const BOOKS={kat:['The Lighthouse Keeper\'s Recipe Box','A Field Guide to Quiet Mornings','The Secret History of Turquoise'],will:['Fifty Roadside Attractions You Must Stop At','The Complete Terrapin','How to Park (Volume One)'],us:['The Otter Who Lost Her Crown','Two Cups on the Porch','The Big Book of Ridiculous Questions']};
function theaterBG(o={}){return `${DEFS}<rect width="360" height="480" fill="#3a1a4a"/><path d="M20 60h320v260H20Z" fill="#ffe8c8"/>${o.set||''}<path d="M0 0h360v50Q180 80 0 50Z" fill="#ff7c8f"/><path d="M0 40h60Q50 180 66 330H0Z M360 40h-60Q310 180 294 330H360Z" fill="#e0335c"/><rect y="320" width="360" height="20" fill="#c9922a"/><rect y="340" width="360" height="140" fill="#5b2a6e"/>${o.extra||''}`}
async function famArrive(){
  setTitle('Chapter 8','The Family Adventure');playMusic('home');
  await curtain('Chapter 8','The Family Adventure','Everyone gets a part',1700);
  stage(theaterBG({set:`<text x="180" y="170" text-anchor="middle" font-size="20" fill="#c4246a" font-weight="700">THE PORCH LIGHT PLAYERS</text><text x="180" y="200" text-anchor="middle" font-size="14" fill="#5b2a6e">Opening night soon. Everyone is invited.</text>`,extra:chibi('will',{x:150,y:450,s:.95,outfit:'casual'})+chibi('kat',{x:215,y:450,s:.95,outfit:'casual'})}));
  await talk([['narr','A tiny theater with hand-painted scenery and a sign that says EVERYONE GETS A PART.'],['kat','This is the best door yet.'],['will','I can feel a role coming on. A big one.'],['narr','On the stage, a note in silver ink: "A long table, every seat taken, everyone talking at once. Catalogued. The Curator."'],['kat','He took the night the whole table was full.'],['will','Then we fill it again.']]);
}
async function famBooks(){
  setTitle('The Family Adventure','The Bookstore');playMusic('museum');
  stage(`${DEFS}<rect width="360" height="480" fill="#f6ecdc"/>${[0,1,2,3].map(r=>`<rect x="20" y="${60+r*60}" width="320" height="6" fill="#8a5a36"/>`+[...Array(14)].map((_,i)=>`<rect x="${26+i*22}" y="${22+r*60-(i%3)*4}" width="16" height="${38+(i%3)*4}" fill="${['#ff4f9a','#1fc8b8','#ffc23c','#9b6bff','#ff9a3c'][(i+r)%5]}"/>`).join('')).join('')}<rect y="320" width="360" height="160" fill="#c9922a"/>`+chibi('will',{x:130,y:460,s:.95,outfit:'casual'})+chibi('kat',{x:230,y:460,s:.95,outfit:'casual'}));
  await talk([['narr','A bookstore with a cat asleep on the poetry shelf and a ladder that rolls.'],['kat','Rule of the bookstore: you pick one for me, I pick one for you, and we pick one to read out loud.']]);
  goal('Pick three books');
  const k=await choose('Will picks a book for Kat',BOOKS.kat.map(b=>({t:b,v:b,c:'t'})));await say('kat',pick(['Oh, that is exactly what I wanted.','How did you know?']));
  const w=await choose('Kat picks a book for Will',BOOKS.will.map(b=>({t:b,v:b,c:'y'})));await say('will',w.includes('Park')?'Volume One implies there will be a Volume Two. I am ready.':pick(['YES. I am reading this in the car.','This is perfect. You are perfect.']));
  const u=await choose('One to read out loud, together',BOOKS.us.map(b=>({t:b,v:b,c:'p'})));await say('narr','They read the first chapter out loud in the corner, doing all the voices.');
  S.books={kat:k,will:w,us:u};save();moment('bookstore');goal(null);await fade();
}
async function famPlay(){
  setTitle('The Family Adventure','Opening Night');playMusic('spy');
  const ACTS=[{id:'a1',t:'Act 1: The crown goes missing'},{id:'a2',t:'Act 2: The great search'},{id:'a3',t:'Act 3: The crown was in the soup'}];
  const sets=['<g transform="translate(180 220)"><path d="M-30 0l8-30 12 16 10-26 10 26 12-16 8 30Z" fill="#ffc23c" stroke="#c98a00" stroke-width="3"/><text y="40" text-anchor="middle" font-size="14" fill="#5b2a6e">?!</text></g>','<g transform="translate(180 220)"><circle r="40" fill="none" stroke="#5b2a6e" stroke-width="6"/><path d="M28 28l30 30" stroke="#5b2a6e" stroke-width="8" stroke-linecap="round"/></g>','<g transform="translate(180 230)"><path d="M-50-10h100q0 50-50 50t-50-50Z" fill="#c4246a"/><path d="M-12-20l4-14 6 8 4-12 4 12 6-8 4 14Z" fill="#ffc23c"/></g>'];
  const draw=k=>stage(theaterBG({set:k?sets[k-1]:'<text x="180" y="200" text-anchor="middle" font-size="16" fill="#5b2a6e">(the curtain is about to rise)</text>',extra:otterFig(90,320,.9,k<3?false:true)+cowFig(280,320,.8,true)+chibi('kat',{x:180,y:460,s:.9,outfit:'casual'})}));
  await talk([['narr','Tonight\'s play: "The Otter Who Lost Her Crown," from a script by Michael, with scenery and costumes from the girls\' designs.'],['narr','There is glitter everywhere. Possibly forever.'],['kat','I am directing. Will is playing the cow.'],['will','I was born to play the cow.']]);
  egg('script');egg('costumes');egg('cowpart');goal('Put the acts in order');
  hints(['A story goes: something goes wrong, someone searches, and then it is found.']);
  await stepBuild(['a1','a2','a3'],ACTS.map(a=>({id:a.id,t:a.t,c:'w'})).reverse(),'Help Kat call the acts in order.',async(id,k)=>{await say('kat',k===0?'Hmm. We have to lose the crown before anyone can look for it.':'Not yet. They have not searched the soup yet.')},draw);
  setHint(null);sfx.win();confetti(70);
  await talk([['narr','The crown is found in the soup. The otter is crowned. The cow delivers the final line: "HEAR YE, HEAR YE, HEAR YE. Dinner is served."'],['narr','Standing ovation. Someone in the front row is crying. It is Will, and he is on stage.'],['kat','Everyone had a part. Everyone was wonderful.']]);
  moment('play');goal(null);await fade();
}
async function famDinner(){
  setTitle('The Family Adventure','Dinner for Everyone');playMusic('home');
  let chairs=2;const rings=5;let r=0;
  const draw=()=>{let g=`${DEFS}<rect width="360" height="480" fill="#ffe1b0"/><rect x="40" y="40" width="280" height="140" rx="8" fill="#bfe9f5" stroke="#fff" stroke-width="8"/><circle cx="280" cy="80" r="14" fill="#fff6c8"/><path d="M0 18Q90 40 180 20T360 22" stroke="#5b2a8c" stroke-width="2" fill="none"/>${[...Array(13)].map((_,i)=>`<circle class="twk" style="animation-delay:${(i*.27).toFixed(2)}s" cx="${i*30+6}" cy="${28+Math.sin(i*1.1)*8}" r="4" fill="${['#ffc23c','#ff7cb6','#7fe8dc'][i%3]}"/>`).join('')}
    <rect x="${180-chairs*24}" y="270" width="${chairs*48}" height="60" rx="10" fill="#a0602a"/><rect x="${180-chairs*24}" y="262" width="${chairs*48}" height="14" rx="6" fill="#fff6e0"/>`;
    for(let i=0;i<chairs;i++){const x=180-chairs*24+24+i*48;g+=`<g transform="translate(${x} 250)"><rect x="-14" y="-30" width="28" height="34" rx="6" fill="${['#ff4f9a','#1fc8b8','#ffc23c','#9b6bff','#ff9a3c','#7cc24a','#5f8cff','#e0335c'][i%8]}"/><ellipse cy="14" rx="12" ry="5" fill="#fff"/></g>`}
    g+=`<rect y="330" width="360" height="150" fill="#c98a4a"/>`+chibi('will',{x:110,y:460,s:.9,outfit:'casual'})+chibi('kat',{x:250,y:460,s:.9,outfit:'casual'});stage(g)};
  draw();
  await talk([['narr','After the play, back at the Porch Light. A table for two. And then the doorbell rings.'],['kat','Pull up a chair. Every time.'],['will','Every single time.']]);
  goal('Make room for everyone');
  await new Promise(done=>{const ring=async()=>{sfx.beep();panel(`<div class="hintline">Ding dong! ${esc(['The cast is here.','The neighbors smelled the cooking.','Friends from the bookstore.','Someone brought pecan pie.','The otters. In tiny bow ties.'][r])}</div><button class="btn y" id="chair" style="width:100%;min-height:64px">Pull up a chair</button>`);
      $('chair').onclick=()=>{chairs++;r++;sfx.pop();floatText('Welcome!',180,230,'#ffc23c');draw();if(r>=rings){loop=null;done();return}setTimeout(ring,TEST?5:600)}};
    loop={stop:false,api:{chair:()=>$('chair')&&$('chair').click()}};ring()});
  await talk([['narr','The table is full. Everyone is talking at once. Somebody is telling the soup story again.'],['will','This is it. This is the memory.']]);
  moment('table');goal(null);
  draw();await talk([['narr','The doorbell rings one more time.'],['narr','On the porch, holding a small pecan pie and looking unsure, stands the Curator.'],['curator','I was... in the area. Is there... is there a seat?']]);
  const c=await choose('What do Kat and Will do?',[{t:'Pull up one more chair',v:1,c:'g'}]);
  chairs++;draw();sfx.win();confetti(60);
  await talk([['kat','There is always a seat.'],['narr','The Curator sits. Someone passes him the potatoes. He holds the dish like it is the most valuable thing he has ever touched.'],['curator','I have collected the crown jewels of eleven empires. Nobody has ever passed me potatoes.'],['will','Welcome to the table.'],['narr','Quietly, he takes the last jar from his coat and sets it in the middle of the table. It is this table. It always was.']]);
  moment('family');
  await chapterEnd('family','Chapter 8 complete','The Family Adventure','A bookstore, opening night, and a table with room for everyone. Even the Curator. The Family Adventure Gallery is open in the Museum of Us.',{title:'EVERYONE GETS A PART',tag:'Even the cow. Especially the cow.',kat:'casual',will:'casual'});
}
WORLDDEF.family={n:'The Family Adventure',beats:[famArrive,famBooks,famPlay,famDinner],names:['Arrival','The Bookstore','Opening Night','Dinner for Everyone']};
