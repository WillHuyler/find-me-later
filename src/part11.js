/* ================= CHAPTER 4: THE KINGDOM OF RIDICULOUSNESS ================= */
function ridicBG(o={}){return `${DEFS}<rect width="360" height="480" fill="#c9b3ff"/><circle cx="60" cy="70" r="26" fill="#fff6c8"/><g opacity=".7" fill="#fff">${[[100,60],[250,40],[300,110]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="34" ry="12"/>`).join('')}</g>
 <g transform="translate(180 220)"><path d="M-120 40v-90l20-30 20 30v-20l20-40 20 40v-30l20-50 20 50v30l20-40 20 40v20l20-30 20 30v90Z" fill="#ff9cc8" stroke="#c4246a" stroke-width="4"/>${[-100,-40,40,100].map(x=>`<path d="M${x}-60v-30" stroke="#5b2a8c" stroke-width="3"/><path d="M${x}-90l16 6-16 6Z" fill="#ffc23c"/>`).join('')}<path d="M-20 40v-40a20 20 0 0 1 40 0v40Z" fill="#7a2a5a"/><circle cx="-60" cy="-10" r="8" fill="#bfe9f5"/><circle cx="60" cy="-10" r="8" fill="#bfe9f5"/></g>
 <rect y="260" width="360" height="220" fill="#9ad27a"/>${o.extra||''}`}
function otterFig(x,y,s=1,crown){return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cy="-24" rx="18" ry="24" fill="#8a5a36"/><ellipse cy="-16" rx="10" ry="12" fill="#e0bf96"/><circle cy="-50" r="14" fill="#8a5a36"/><ellipse cy="-46" rx="8" ry="6" fill="#e0bf96"/><circle cx="-5" cy="-53" r="2" fill="#111"/><circle cx="5" cy="-53" r="2" fill="#111"/><ellipse cy="-48" rx="3" ry="2" fill="#111"/>${crown?'<path d="M-10-62l3-10 4 6 3-8 3 8 4-6 3 10Z" fill="#ffc23c"/>':''}</g>`}
function cowFig(x,y,s=1,bell){return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cy="-20" rx="30" ry="20" fill="#c46a2e"/><ellipse cx="24" cy="-30" rx="14" ry="12" fill="#c46a2e"/><path d="M14-40q-6-10 0-16M34-40q6-10 0-16" stroke="#f3ead8" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M16-38q8-8 16 0" fill="#e08a4a"/><ellipse cx="28" cy="-24" rx="7" ry="5" fill="#f0b48a"/>${bell?'<path d="M18-12h10l2 10h-14Z" fill="#ffc23c"/>':''}<rect x="-20" y="-4" width="6" height="12" fill="#7a3a1a"/><rect x="12" y="-4" width="6" height="12" fill="#7a3a1a"/></g>`}
async function ridArrive(){
  setTitle('Chapter 4','The Kingdom of Ridiculousness');playMusic('home');
  await curtain('Chapter 4','The Kingdom of Ridiculousness','Where the laws of physics yield to comedic timing',1700);
  stage(ridicBG({extra:cowFig(70,420,1.1,true)+otterFig(290,420,1.2,true)+chibi('will',{x:150,y:450,s:.9,outfit:'casual'})+chibi('kat',{x:210,y:450,s:.9,outfit:'casual'})}));
  await talk([['narr','A pink castle. A purple sky. A highland cow in a velvet cape, ringing a bell.'],['narr','HEAR YE. HEAR YE. HEAR YE. (The cow says it three times because it is a very thorough cow.)'],['will','I have never felt more at home.'],['narr','A small otter in a crown waddles forward. It is Her Serene Highness, Princess Otter.'],['kat','The portrait from the Black Flamingo lobby!'],['will','The Royal Court in Exile is back from exile!']]);
  egg('crier');
  await talk([['narr','The Princess squeaks. The cow translates: "The clam dispute has been settled. The Court has returned. But a terrible thing has happened."'],['narr','"The Curator has taken a memory from the Royal Vault. The first time Kat laughed so hard she cried."'],['kat','Oh no. That one is good.'],['will','That one is ELITE. I worked very hard for that one.'],['narr','"To open the Vault, the Court requires three royal traditions: a Royal Laugh, a Royal Ballet, and a Royal Rabbit Count."'],['kat','Of course it does.']]);
}
const BITS=[{id:'otter',t:'An otter impression',w:1,k:'Accurate. Disturbingly accurate.'},{id:'parking',t:'Interpretive dance about parking',w:2,k:'Is that the parking garage? With four levels and no soul?'},{id:'chicken',t:'A rubber chicken',w:1,k:'Classic. Respectable.'},{id:'accent',t:'His French chef accent',w:2,k:'The chef has returned. Unfortunately.'},{id:'doxie',t:'A dachshund costume',w:2,k:'Why do you own that?'},{id:'terrapin',t:'The Terrapin Lecture, again',w:3,k:'Not Gerald again.'}];
async function ridLaugh(){
  setTitle('The Kingdom of Ridiculousness','Operation: Make Kat Laugh');playMusic('spy');
  let meter=0,used=new Set(),busy=false;const NEED=5;
  const draw=(extra='')=>stage(ridicBG({extra:`<rect x="20" y="290" width="320" height="16" rx="8" fill="rgba(0,0,0,.25)"/><rect x="20" y="290" width="${Math.min(1,meter/NEED)*320}" height="16" rx="8" fill="#ff4f9a"/><text x="180" y="326" text-anchor="middle" font-size="13" fill="#2b1a3d" font-weight="700">LAUGH METER</text>`+chibi('will',{x:130,y:450,s:1,outfit:'casual',cls:busy?'hop':''})+chibi('kat',{x:240,y:450,s:1,outfit:'casual',cls:meter>=NEED?'happy':''})+extra}));
  draw();
  await talk([['narr','The Royal Laugh. The Court gathers. The cow rings the bell.'],['will','Operation: Make Kat Laugh. I have trained my entire life for this.'],['kat','I am going to be very hard to crack.'],['will','That is what makes it an operation.']]);
  egg('makelaugh');
  goal('Fill the laugh meter');
  hints(['Pick Will\'s bits one at a time. The sillier the bit, the more the meter fills.','Bits Kat has never seen before land harder. Save the Terrapin Lecture for the finale.']);
  await new Promise(done=>{const ui=()=>{panel(`<div class="hintline">Pick Will's next bit.</div><div class="grid2" style="margin:0">${BITS.map(b=>`<button class="btn ${used.has(b.id)?'n':'w'}" data-b="${b.id}" ${used.has(b.id)?'disabled style="opacity:.5"':''}>${esc(b.t)}</button>`).join('')}</div>`);PANEL.querySelectorAll('[data-b]:not([disabled])').forEach(x=>x.onclick=()=>go(x.dataset.b))};
    const go=async id=>{if(busy)return;busy=true;const b=BITS.find(x=>x.id===id);used.add(id);meter+=b.w+(used.size===1?0:1);sfx.pop();draw();
      await say('kat',b.k);if(meter>=NEED){busy=false;loop=null;done();return}await say('narr',pick(['Kat\'s mouth twitches. Just a little.','A tiny snort. Possibly a sneeze. Will claims it.','She is holding it together. Barely.']));busy=false;draw();ui()};
    loop={stop:false,api:{go,state:()=>({meter,used:[...used]})}};ui()});
  setHint(null);sfx.win();confetti(40);
  await talk([['narr','And then it happens. Kat laughs. Really laughs. The kind where you have to sit down.'],['kat','Stop. Stop! I cannot breathe!'],['will','OPERATION SUCCESSFUL.'],['narr','The Princess applauds with tiny paws. The cow rings the bell eleven times.']]);
  moment('laugh');await fade();
}
async function ridBallet(){
  setTitle('The Kingdom of Ridiculousness','The Royal Ballet');playMusic('couch');
  stage(`${DEFS}<rect width="360" height="480" fill="#2b1a3d"/><path d="M0 0h360v40Q180 70 0 40Z" fill="#c4246a"/><rect y="320" width="360" height="160" fill="#8a5a36"/><circle cx="180" cy="130" r="10" fill="none" stroke="#fff" stroke-width="4"/><circle id="rRing" cx="180" cy="130" r="60" fill="none" stroke="#ffc23c" stroke-width="5"/>${otterFig(60,330,.8,true)}${cowFig(300,330,.7)}`+chibi('will',{x:150,y:320,s:1,outfit:'casual'})+chibi('kat',{x:230,y:320,s:1,outfit:'casual'}));
  await talk([['narr','The Royal Ballet. A spotlight. An orchestra of ghost crabs, all playing tiny violins.'],['will','I have prepared a morning ballet.'],['kat','It is evening.'],['will','My enthusiasm transcends time. Tap Step! when the gold ring shrinks onto the white circle.']]);
  egg('ballet');egg('crab');
  goal('Step on the beat');
  const hits=await rhythm(8,'Tap Step! when the gold ring meets the white circle.');
  S.balletBest=Math.max(S.balletBest||0,hits);save();sfx.win();
  await talk(hits>=6?[['narr','A flawless performance. The crabs weep into their violins.'],['kat','That was genuinely beautiful.'],['will','I know. I KNOW.']]:hits>=3?[['narr','A performance with tremendous heart and approximately half the steps.'],['kat','Your enthusiasm greatly exceeded your technique. Five stars.']]:[['narr','Will spun the wrong way, twice, and finished in a split he did not plan.'],['kat','I have never loved anything more.'],['will','I may need help getting up.']]);
  moment('ballet');await fade();
}
async function ridRabbits(){
  setTitle('The Kingdom of Ridiculousness','The Royal Rabbit Count');playMusic('home');
  const bg=ridicBG({extra:[[40,330],[300,350],[170,400]].map(([x,y],i)=>`<g transform="translate(${x} ${y})"><circle r="30" fill="#6aaa4a"/><circle cx="20" cy="-10" r="22" fill="#5a9a3a"/></g>`).join('')+cowFig(250,450,.8)+`<g transform="translate(100 210)"><rect x="-20" y="-40" width="40" height="40" fill="#1a1226"/><rect x="-28" y="-6" width="56" height="6" fill="#1a1226"/></g>`+chibi('kat',{x:60,y:470,s:.7,outfit:'casual'})+chibi('will',{x:110,y:470,s:.7,outfit:'casual'})});
  const rab=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><ellipse rx="9" ry="8" fill="#fff"/><ellipse cx="-4" cy="-13" rx="3" ry="8" fill="#fff"/><ellipse cx="4" cy="-13" rx="3" ry="8" fill="#fff"/><circle cx="-3" cy="-1" r="1.4" fill="#111"/><circle cx="3" cy="-1" r="1.4" fill="#111"/></g>`;
  const spots=[[52,318],[318,338],[180,384],[100,176],[300,108],[205,150],[268,262]];
  const items=spots.map(([x,y],i)=>({id:'r'+i,label:'Rabbit '+(i+1),svg:rab(x,y,i===3?.8:1)}));
  stage(bg);
  await talk([['narr','The final tradition. Somewhere in the royal garden, seven rabbits are hiding. They are very good at it.'],['will','Rabbits. My nemesis. My friends. My nemesis-friends.'],['kat','Look in the bushes, the hat on the castle wall, and the clouds.'],['will','Rabbits cannot live in clouds.'],['kat','This kingdom does not care about your rules.']]);
  goal('Count all seven rabbits');
  hints(['Three rabbits are in the bushes. One is in the top hat. One is in the clouds. Two are near the castle.']);
  await findThings(bg,items,'Find all seven rabbits.',async it=>{if(it.id==='r4')await say('will','A rabbit in a cloud. I take it all back.');if(it.id==='r3')await say('kat','In the hat. There are always rabbits in the hat.')});
  setHint(null);egg('rabbit');
  await talk([['narr','Seven rabbits, counted. They line up in a row and bow.'],['will','I would die for every one of them.']]);
  moment('rabbits');await fade();
}
async function ridCoronation(){
  setTitle('The Kingdom of Ridiculousness','The Coronation');playMusic('museum');
  stage(`${DEFS}<rect width="360" height="480" fill="#5b2a6e"/><path d="M0 0h360v50Q180 90 0 50Z" fill="#c4246a"/><rect x="110" y="170" width="140" height="120" rx="20" fill="#ff5f9e"/><rect x="120" y="140" width="120" height="50" rx="18" fill="#ff86b8"/><rect y="320" width="360" height="160" fill="#3a1a4a"/>`+otterFig(60,340,.9,true)+cowFig(300,340,.8,true)+chibi('kat',{x:180,y:300,s:1,outfit:'casual'})+`<g transform="translate(180 192)"><path d="M-16 0l4-16 7 8 5-14 5 14 7-8 4 16Z" fill="#ffc23c" stroke="#c98c00"/></g>`+chibi('will',{x:240,y:440,s:.9,outfit:'casual'})+curatorFig(110,470,.8));
  await talk([['narr','The Royal Vault opens. And on the royal couch, for it is a royal couch, the Court has a crown waiting.'],['narr','HEAR YE. By ancient tradition, the one who laughed, watched the ballet, and counted the rabbits is hereby crowned...'],['narr','...THE QUEEN OF THE COUCH.'],['kat','I accept. Obviously.'],['will','And me?'],['narr','The cow consults a scroll. "Will is appointed Royal Wildcard. Duties: unknown. Enthusiasm: mandatory."'],['will','That is the greatest title I have ever held.']]);
  egg('queen');
  await talk([['narr','From the back of the hall comes a sound nobody has heard before. A dry, rusty, astonished sound.'],['narr','The Curator is laughing.'],['curator','A cow. In a cape. Reading a scroll. I... I do not know why that is funny. It simply is.'],['kat','Welcome to the Kingdom.'],['curator','I have something of yours.']]);
  await talk([['narr','He holds up a jar. Inside: a kitchen, a joke, and Kat laughing until she cried.'],['curator','I tried to measure this one. Every time I looked at it, I laughed too. It ruined my catalogue.'],['curator','I think, perhaps, I have been collecting the wrong things.'],['will','You could stay for cake.'],['curator','Not yet. There are more doors. A city of builders. A cinema. A ship among the stars. A family theater.'],['curator','But I will see you there. And, for the record... still?'],['kat','Still.'],['will','Always.']]);
  moment('coronation');
  await chapterEnd('ridic','Chapter 4 complete','The Kingdom of Ridiculousness','Kat is the Queen of the Couch, Will is Royal Wildcard, and the Curator laughed for the very first time. The Royal Court Archive is open in the Museum of Us.',{title:'HER MAJESTY OF THE COUCH',tag:'One laugh. One ballet. Seven rabbits. A queen.',kat:'gold',will:'sequins'});
}
WORLDDEF.ridic={n:'The Kingdom of Ridiculousness',beats:[ridArrive,ridLaugh,ridBallet,ridRabbits,ridCoronation],names:['Arrival','Operation: Make Kat Laugh','The Royal Ballet','The Royal Rabbit Count','The Coronation']};
