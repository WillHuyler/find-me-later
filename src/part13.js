/* ================= CHAPTER 6: THE CINEMA MULTIVERSE ================= */
addMoments({marathon:{t:'Movie Marathon',c:'Three films, one bucket of popcorn, far too many feelings.',i:'film'},premiere:{t:'Rescued from the Premiere',c:'The robot loved the dog so much. She was there with the blanket.',i:'heart'},
 ourposter:{t:'Our Own Movie Poster',c:'Starring Kat and Will. Directed by Kat and Will. In theaters never.',i:'film'},movienight:{t:'Movie Night',c:'The night he cried at the credits and she pretended not to notice.',i:'star'}});
addEggs({popcorn:{t:'The popcorn diplomacy',c:'Butter on the left half only. The Accords apply here too.'},credits:{t:'Staying for the credits',c:'Will reads every name. Every single one.'}});
const FILMS=[{id:'spy',n:'Midnight Protocol',g:'Espionage',c:'#2b1a3d'},{id:'hero',n:'Captain Velocity and the Paper Moon',g:'Superhero adventure',c:'#ff4f9a'},{id:'disaster',n:'The Day the Lake Froze Upward',g:'Absurd disaster',c:'#5f8cff'},
 {id:'scifi',n:'Starlight Ferry',g:'Science fiction',c:'#1fc8b8'},{id:'romcom',n:'The Bakers\' Duel',g:'Romantic comedy',c:'#ffc23c'}];
function cinemaBG(o={}){return `${DEFS}<rect width="360" height="480" fill="#1a0f1e"/><path d="M0 0h70Q58 140 76 330H0Z M360 0h-70Q302 140 284 330H360Z" fill="#a01c45"/><path d="M18 0Q12 160 22 330M40 0Q34 160 46 330M342 0Q348 160 338 330M320 0Q326 160 314 330" stroke="#7a1235" stroke-width="5" fill="none"/>
 <rect x="80" y="40" width="200" height="${o.big?190:140}" rx="6" fill="${o.screen||'#e8f4ff'}"/>${o.screenArt||''}<polygon points="180,0 160,0 80,40 280,40 200,0" fill="url(#gBeam)" opacity=".6"/>
 ${[0,1,2].map(r=>`<g transform="translate(0 ${330+r*44})">${[...Array(7)].map((_,i)=>`<rect x="${20+i*48}" y="0" width="40" height="34" rx="8" fill="#7a1235"/>`).join('')}</g>`).join('')}${o.extra||''}`}
async function cinArrive(){
  setTitle('Chapter 6','The Cinema Multiverse');playMusic('spy');
  await curtain('Chapter 6','The Cinema Multiverse','Every film ever imagined. Tonight only.',1700);
  stage(cinemaBG({screen:'#2b1a3d',screenArt:`<text x="180" y="100" text-anchor="middle" font-size="16" fill="#ffc23c" font-weight="700" class="flick">NOW SHOWING</text><text x="180" y="124" text-anchor="middle" font-size="12" fill="#fff">Every film. Every ending.</text>`,extra:chibi('will',{x:150,y:470,s:.9,outfit:'casual'})+chibi('kat',{x:210,y:470,s:.9,outfit:'casual'})}));
  await talk([['narr','A grand old picture palace. Velvet curtains. A projector that hums like it remembers every film it ever showed.'],['will','Popcorn. Immediately. This is an emergency.'],['kat','Butter on the left half only.'],['will','The Accords apply here too.']]);
  egg('popcorn');
  await talk([['narr','On the ticket booth, a small card in silver ink: "Movie night. A man weeping at the credits. Catalogued. The Curator."'],['kat','He took movie night.'],['will','Which one? I cry at a lot of credits.'],['kat','The one with the little robot.'],['will','...I am not ready to talk about the little robot.']]);
}
async function cinMarathon(){
  setTitle('The Cinema Multiverse','The Marathon');playMusic('spy');const seen=[];
  goal('Watch three films');
  while(seen.length<3){const f=await choose(`Pick film ${seen.length+1} of 3`,FILMS.filter(x=>!seen.includes(x.id)).map(x=>({t:x.n,s:x.g,v:x.id,c:'w'})));seen.push(f);const F=FILMS.find(x=>x.id===f);
    stage(cinemaBG({screen:F.c,screenArt:`<text x="180" y="110" text-anchor="middle" font-size="${F.n.length>22?11:14}" fill="#fff" font-weight="700">${esc(F.n.toUpperCase())}</text>`,extra:chibi('will',{x:150,y:470,s:.9,outfit:'casual'})+chibi('kat',{x:210,y:470,s:.9,outfit:'casual'})}));
    if(f==='spy'){await say('narr','A spy in a white coat crosses a rooftop. A searchlight sweeps. The audience holds its breath.');const c=await choose('Quick! Which way should the spy go?',[{t:'Jump to the next roof',v:1,c:'p'},{t:'Hide behind the chimney',v:2,c:'t'}]);await say('will',c===1?'HE MADE IT. I KNEW HE WOULD MAKE IT.':'Clever. Very clever. I would have jumped, and I would have fallen.')}
    if(f==='hero'){await say('narr','Captain Velocity holds up a moon made of folded paper to stop a tidal wave. It is very moving.');await say('will','Kat. Kat. He folded the MOON.');await say('kat','I see it. I am right here.')}
    if(f==='disaster'){await say('narr','A lake freezes upward into a tower of ice. A small town must decide what to do.');const c=await choose('What would you do?',[{t:'Ice skate up it',v:1,c:'t'},{t:'Open a cocoa stand',v:2,c:'y'}]);await say('kat',c===2?'Cocoa stand. Correct. Disasters are a business opportunity.':'Up the ice tower. Bold. Will would already be halfway up.')}
    if(f==='scifi'){await say('narr','Two strangers share a ferry between planets and talk all the way across a nebula.');await say('kat','This is just us on a long drive.');await say('will','We should sue.')}
    if(f==='romcom'){await say('narr','Two rival bakers are forced to share one oven. They fall in love over a disputed croissant.');const c=await choose('Who should win the bake-off?',[{t:'Both of them',v:1,c:'p'},{t:'The croissant',v:2,c:'y'}]);await say('will',c===1?'BOTH OF THEM. I am crying a little. It is the butter.':'The croissant. A bold, correct choice.')}}
  S.films=seen;save();moment('marathon');await fade();
}
async function cinPremiere(){
  setTitle('The Cinema Multiverse','The Premiere');playMusic('couch');
  const draw=(c='')=>stage(cinemaBG({screen:'#ffe8c8',screenArt:`<g transform="translate(150 120)"><rect x="-14" y="-30" width="28" height="30" rx="4" fill="#9aa3bd"/><circle cx="-5" cy="-18" r="3" fill="#1fc8b8"/><circle cx="5" cy="-18" r="3" fill="#1fc8b8"/><rect x="-10" y="0" width="20" height="16" fill="#9aa3bd"/></g><g transform="translate(210 140)"><ellipse rx="16" ry="8" fill="#a0522d"/><ellipse cx="14" cy="-6" rx="7" ry="6" fill="#a0522d"/></g><path d="M178 100s-6-4-6-8a3 3 0 0 1 6-1.5 3 3 0 0 1 6 1.5c0 4-6 8-6 8Z" fill="#ff4f9a"/>`,extra:chibi('will',{x:150,y:470,s:.9,outfit:'casual',cls:c})+chibi('kat',{x:210,y:470,s:.9,outfit:'casual'})}));
  draw();
  await talk([['narr','The final film: the world premiere of "Rust and Biscuit," the story of a small robot and a very old dog.'],['will','I have heard it is a light comedy.'],['narr','It is not a light comedy.'],['narr','The robot carries the dog to see the ocean one last time. The dog wags once. The music swells.'],['will','I am fine. I am completely fine.'],['narr','Will is not fine.']]);
  draw('scared');egg('movies');goal('Rescue Will from the premiere');
  const c=await choose('Kat to the rescue. What does she bring?',[{t:'The emergency blanket',v:'blanket',c:'t'},{t:'All of the popcorn',v:'popcorn',c:'y'},{t:'Just a hug',v:'hug',c:'p'}]);
  await say('kat',c==='blanket'?'Here. Blanket. I always bring the blanket for robot movies.':c==='popcorn'?'Here. All of it. Including the unbuttered half.':'Come here.');
  await talk([['will','The dog SAW the OCEAN.'],['kat','I know. I know. It was a good ocean.'],['will','We are getting a robot. And another dog.'],['kat','We are getting you a tissue.']]);
  S.rescue=c;save();moment('premiere');goal(null);await fade();
}
async function cinPoster(){
  setTitle('The Cinema Multiverse','The Poster Studio');playMusic('museum');
  stage(cinemaBG({screen:'#2b1a3d',screenArt:`<text x="180" y="110" text-anchor="middle" font-size="14" fill="#ffc23c" font-weight="700">THE POSTER STUDIO</text>`,extra:chibi('will',{x:150,y:470,s:.9,outfit:'casual'})+chibi('kat',{x:210,y:470,s:.9,outfit:'casual'})}));
  await talk([['narr','Behind the screen: the poster studio, where every film gets its poster.'],['will','We need one. About us.'],['kat','Something dignified.'],['will','Absolutely not.']]);
  goal('Make your own movie poster');
  const t=await choose('Pick a title',[{t:'THE PARKING SPOT',v:'THE PARKING SPOT',c:'w'},{t:'PROTECT THE BUBBLE',v:'PROTECT THE BUBBLE',c:'w'},{t:'EGGS OVER MEDIUM',v:'EGGS OVER MEDIUM',c:'w'},{t:'STILL? ALWAYS.',v:'STILL? ALWAYS.',c:'w'}]);
  const g=await choose('Pick a tagline',[{t:'This summer, one man will try to park.',v:'This summer, one man will try to park.',c:'t'},{t:'Nobody does nothing like they do nothing.',v:'Nobody does nothing like they do nothing.',c:'p'},{t:'Some love stories have butter.',v:'Some love stories have butter.',c:'y'}]);
  const ok=pick(['turquoise','flamingo','gold','midnight']),ow=pick(['tux','white','midnight','sequins']);
  const p={title:t,tag:g,kat:S.outfit.kat||ok,will:S.outfit.will||ow,ch:'cinema-own',at:Date.now()};S.posters=S.posters.filter(x=>x.ch!=='cinema-own');S.posters.push(p);save();
  modal(`<div class="kick">Your poster</div><h2>${esc(t)}</h2>${posterSVG(p)}<p>Hung in the Gallery of Ridiculous Movie Posters.</p><button class="btn g" id="mOk">Perfect</button>`);await waitBtn('mOk');
  moment('ourposter');goal(null);await fade();
}
async function cinEnd(){
  setTitle('The Cinema Multiverse','The Credits');playMusic('couch');
  stage(cinemaBG({screen:'#120b1c',screenArt:[0,1,2,3,4,5].map(i=>`<text x="180" y="${70+i*18}" text-anchor="middle" font-size="10" fill="#c9d4ff">${['Directed by Kat & Will','Starring Kat & Will','Popcorn by Will','Blanket by Kat','Robot by a very good robot','No dogs were harmed'][i]}</text>`).join(''),extra:curatorFig(320,470,.8)+chibi('will',{x:150,y:470,s:.9,outfit:'casual'})+chibi('kat',{x:210,y:470,s:.9,outfit:'casual'})}));
  await talk([['narr','Everyone else has left. Will is reading every name in the credits, out loud.'],['kat','He always stays for the credits.'],['narr','In the back row, the Curator is still sitting there too.'],['curator','I watched the robot film. I have watched it eleven times now. I cannot stop.'],['will','The dog SAW the ocean.'],['curator','The dog saw the ocean.']]);
  egg('credits');
  await talk([['curator','Here. Your movie night. A man weeping at the credits while his wife pretends not to notice and holds his hand.'],['kat','I was noticing. I always notice.'],['curator','I know. That is the part I could not catalogue.'],['narr','He hands over the jar and walks out, dabbing his monocle with a handkerchief.']]);
  moment('movienight');
  await chapterEnd('cinema','Chapter 6 complete','The Cinema Multiverse','Three films, one devastating premiere, and a poster of your own. Your poster hangs in the museum next to the others.',{title:'THE ROBOT MOVIE',tag:'He was fine. He was completely fine.',kat:'casual',will:'casual'});
}
WORLDDEF.cinema={n:'The Cinema Multiverse',beats:[cinArrive,cinMarathon,cinPremiere,cinPoster,cinEnd],names:['Arrival','The Marathon','The Premiere','The Poster Studio','The Credits']};
