/* ================= WORLDS: shared engine ================= */
const WORLDDEF={};
function wst(id){if(!S.worlds)S.worlds={};return S.worlds[id]||(S.worlds[id]={beat:0,done:false})}
async function runWorld(id,from){leave();mode='world';curWorld=id;const W=WORLDDEF[id],tok=sceneToken;
  for(let i=from;i<W.beats.length;i++){if(!alive(tok))return;wst(id).beat=i;save();await W.beats[i]();if(!alive(tok))return}
  if(alive(tok)){const w=wst(id);w.done=true;w.beat=0;save();if(returnTo==='map'){returnTo=null;m3Map()}else hub()}}
let curWorld=null;
function waitBtn(id){return new Promise(r=>$(id).onclick=()=>{closeModal();r()})}
async function chapterEnd(id,kick,title,text,poster){
  if(poster&&!S.posters.some(x=>x.ch===id)){poster.ch=id;poster.at=Date.now();S.posters.push(poster);save()}
  const p=S.posters.find(x=>x.ch===id);
  if(p){modal(`<div class="kick">Museum of Us · new exhibit</div><h2>Another ridiculous poster</h2>${posterSVG(p)}<button class="btn g" id="mOk">Hang it up</button>`);await waitBtn('mOk')}
  confetti(80);sfx.win();
  modal(`<div class="kick">${esc(kick)}</div><h2>${esc(title)}</h2><img class="photo" src="img/us.jpg" alt="Kat and Will"><p>${esc(text)}</p><button class="btn g" id="mOk">Home to the Porch Light</button>`);await waitBtn('mOk');
}
// hidden object: items [{id,label,svg}] drawn on bg; resolves when all found
function findThings(bg,items,msg,onFind){return new Promise(done=>{const found=new Set();
  const draw=()=>stage(bg+items.map(it=>found.has(it.id)?(it.after||''):`<g data-hot="f_${it.id}">${it.svg}</g>`).join(''));
  const ui=(m)=>panel(`<div class="hintline">${esc(m||msg)}</div><div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center">${items.map(it=>`<span style="padding:6px 12px;border-radius:14px;font-size:15px;background:${found.has(it.id)?'#36c75a':'#ffffff22'};color:#fff">${found.has(it.id)?'✓ ':''}${esc(it.label)}</span>`).join('')}</div>`);
  draw();ui();let busy=false;
  const find=async id=>{if(busy||found.has(id))return;const it=items.find(x=>x.id===id);if(!it)return;busy=true;found.add(id);sfx.coin();draw();floatText('Found it!',180,200,'#ffc23c');if(onFind)await onFind(it);busy=false;if(found.size===items.length){hotHandler=null;done();return}ui(`Found: ${it.label}!`)};
  hotHandler=id=>{if(id.startsWith('f_'))find(id.slice(2))};loop={stop:false,api:{find,items:()=>items.map(i=>i.id)}}})}
// call-and-repeat: rounds of arrow sequences
function callPlays(rounds,names,showWho){return new Promise(done=>{const tok=sceneToken;let r=0,seq=[],pos=0,showing=false;const D4=['u','r','d','l'];
  const AR={u:'M12 4l8 10H4Z',d:'M12 20l8-10H4Z',l:'M4 12l10-8v16Z',r:'M20 12l-10-8v16Z'};
  const ui=(m,lit)=>{panel(`<div class="hintline">${m}</div><div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px">${D4.map(d=>`<button class="btn ${lit===d?'y':'w'}" data-p="${d}" style="min-height:58px"><svg viewBox="0 0 24 24" width="22" height="22"><path d="${AR[d]}" fill="#2b1a3d"/></svg> ${esc(names[d])}</button>`).join('')}</div>`);
    PANEL.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>press(b.dataset.p))};
  const show=async()=>{showing=true;seq=[];for(let i=0;i<rounds[r];i++)seq.push(pick(D4));pos=0;ui(`${showWho} calls play ${r+1} of ${rounds.length}. Watch...`);await pause(500);
    for(const d of seq){if(!alive(tok))return;ui(`${showWho} calls: ${names[d]}!`,d);sfx.beep();await pause(650);ui('...');await pause(180)}
    showing=false;ui(`Your turn. Repeat all ${seq.length} moves.`)};
  const press=async d=>{if(showing)return;sfx.tap();if(d!==seq[pos]){S.fails.fumbles=(S.fails.fumbles||0)+1;save();sfx.oops();ui('Fumble! Run that play back.');await pause(700);pos=0;show();return}
    pos++;if(pos>=seq.length){sfx.win();r++;if(r>=rounds.length){loop=null;done();return}ui('Touchdown! Next play...');await pause(700);show()}else ui(`${pos} of ${seq.length}...`)};
  loop={stop:false,api:{seq:()=>({seq,showing,pos,r}),press}};show()})}
// pick steps in order from options; card = correct ids
function stepBuild(card,opts,msg,onWrong,drawStage){return new Promise(done=>{let k=0;
  const ui=(m)=>{panel(`<div class="hintline">${esc(m||msg)} <b>(${k} of ${card.length})</b></div><div class="grid2" style="margin:0">${opts.map(o=>`<button class="btn ${o.c||'w'}" data-o="${o.id}">${esc(o.t)}${o.s?`<small>${esc(o.s)}</small>`:''}</button>`).join('')}</div>`);PANEL.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>press(b.dataset.o))};
  const press=async id=>{if(id===card[k]){k++;sfx.pop();drawStage(k);if(k>=card.length){loop=null;done();return}ui()}else{sfx.oops();await onWrong(id,k);ui()}};
  loop={stop:false,api:{press,next:()=>card[k]}};drawStage(0);ui()})}
// rhythm: tap when the ring meets the circle
function rhythm(n,msg){return new Promise(done=>{const tok=sceneToken;let i=0,hits=0,ph=0,beatLen=S.relaxed?1.5:1.15,lastT=null,tapped=false;
  const ring=()=>{const k=ph/beatLen;return 60-50*k};
  const draw=()=>{const r=Math.max(10,ring());const el=STAGE.querySelector('#rRing');if(el)el.setAttribute('r',r)};
  panel(`<div class="hintline" id="rhm">${esc(msg)}</div><div class="row" style="color:#fff;text-align:center"><div><b id="rhH" style="font-size:28px">0</b><div style="font-size:13px">on the beat</div></div><div><b id="rhI" style="font-size:28px">0/${n}</b><div style="font-size:13px">steps</div></div></div><button class="btn p" id="rhT" style="width:100%;min-height:64px;margin-top:6px">Step!</button>`);
  const tap=()=>{if(tapped)return;tapped=true;const off=Math.abs(ring()-10);const good=off<(S.relaxed?16:11);if(good){hits++;sfx.coin()}else sfx.tap();const m=$('rhm');if(m)m.textContent=good?pick(['Perfect!','Graceful!','The crowd gasps!']):pick(['Enthusiastic!','Bold choice!','Technically a step!']);const h=$('rhH');if(h)h.textContent=hits;
    STAGE.querySelectorAll('.chibi[data-who="will"]').forEach(e=>{e.classList.add('hop');setTimeout(()=>e.classList.remove('hop'),300)})};
  $('rhT').onclick=tap;
  const L={stop:false,api:{hitNow:()=>{ph=beatLen-.001;tapped=false;tap()},state:()=>({i,hits})}};loop=L;
  const fr=now=>{if(L.stop||!alive(tok))return;if(lastT===null)lastT=now;const dt=TEST?.08:Math.min(.05,(now-lastT)/1000);lastT=now;ph+=dt;
    if(ph>=beatLen+.25){ph=0;i++;tapped=false;sfx.beep();const e=$('rhI');if(e)e.textContent=i+'/'+n;if(i>=n){loop=null;done(hits);return}}draw();requestAnimationFrame(fr)};requestAnimationFrame(fr)})}

/* ================= CHAPTER 2: THE CULINARY KINGDOM ================= */
function kingdomBG(o={}){return `${DEFS}<rect width="360" height="480" fill="#ffd9a8"/><circle cx="290" cy="70" r="34" fill="#fff3c4"/>
 <g transform="translate(180 250)"><rect x="-110" y="-110" width="220" height="120" rx="10" fill="#e9b26b" stroke="#a8693e" stroke-width="4"/>${[-110,-40,40,110].map(x=>`<g transform="translate(${x} -120)"><rect x="-22" y="-60" width="44" height="80" rx="8" fill="#f2c68a" stroke="#a8693e" stroke-width="4"/><ellipse cy="-62" rx="26" ry="14" fill="#d9944a" stroke="#a8693e" stroke-width="4"/><path d="M0-76v-26" stroke="#5b2a8c" stroke-width="3"/><path d="M0-102l18 6-18 6Z" fill="#ff4f9a"/></g>`).join('')}<path d="M-26 10v-50a26 26 0 0 1 52 0v50Z" fill="#7a4a24"/><path d="M-90-70q20-12 40 0M50-70q20-12 40 0" stroke="#fff6c8" stroke-width="5" fill="none" stroke-linecap="round"/></g>
 <rect y="270" width="360" height="40" fill="#ffe27a"/><path d="M0 290q30-8 60 0t60 0 60 0 60 0 60 0 60 0" stroke="#f5c542" stroke-width="3" fill="none"/><rect y="310" width="360" height="170" fill="#c8e6a0"/>${o.extra||''}`}
function councilBG(o={}){return `${DEFS}<rect width="360" height="480" fill="#5b2a6e"/><rect y="0" width="360" height="40" fill="#3a1a4a"/>${[40,180,320].map(x=>`<rect x="${x-14}" y="40" width="28" height="200" fill="#ffd36b" opacity=".25"/>`).join('')}
 <rect x="292" y="60" width="44" height="70" rx="6" fill="#bfe9f5" stroke="#fff" stroke-width="3"/><text x="314" y="146" text-anchor="middle" font-size="9" fill="#fff">window</text>
 <g transform="translate(320 250)"><path d="M-14 20h28l-6-40h-16Z" fill="#c98a4a"/><ellipse cy="-20" rx="16" ry="6" fill="#a0602a"/><path d="M0-26q-10-24 0-36q10 12 0 36" fill="#c98a4a" opacity=".7"/><text y="40" text-anchor="middle" font-size="9" fill="#fff">syrup fountain</text></g>
 <rect y="360" width="360" height="120" fill="#3a1a4a"/>${o.extra||''}`}
const SEATS={top:[180,110],right:[262,200],bottom:[180,290],left:[98,200]};
const DELEG={P:{n:'The Pancake Party',c:'#f2c68a',s:'pancake'},W:{n:'The Waffle Union',c:'#e0a040',s:'waffle'},S:{n:'Lady Salted',c:'#fff3a8',s:'butter'},U:{n:'Lord Unsalted',c:'#fffbe0',s:'butter'}};
function delegSVG(k,x,y){const d=DELEG[k];const face=`<circle cx="-6" cy="-2" r="2.4" fill="#2b1a3d"/><circle cx="6" cy="-2" r="2.4" fill="#2b1a3d"/><path d="M-5 6q5 4 10 0" stroke="#2b1a3d" stroke-width="2" fill="none"/>`;
  const body=d.s==='pancake'?`<ellipse rx="24" ry="14" fill="${d.c}" stroke="#a8693e" stroke-width="3"/><ellipse cy="-6" rx="14" ry="4" fill="#ffe27a"/>`:d.s==='waffle'?`<rect x="-22" y="-18" width="44" height="36" rx="6" fill="${d.c}" stroke="#a8693e" stroke-width="3"/><path d="M-11-18v36M0-18v36M11-18v36M-22-6h44M-22 6h44" stroke="#a8693e" stroke-width="2"/>`:`<rect x="-20" y="-16" width="40" height="32" rx="5" fill="${d.c}" stroke="#d9b84a" stroke-width="3"/>${k==='S'?'<path d="M-12-22l4-8 4 6 4-6 4 8" fill="#ffc23c"/>':'<rect x="-12" y="-26" width="24" height="8" rx="2" fill="#2b1a3d"/>'}`;
  return `<g transform="translate(${x} ${y})">${body}${face}</g>`}
async function culArrive(){
  setTitle('Chapter 2','The Culinary Kingdom');playMusic('home');
  await curtain('Chapter 2','The Culinary Kingdom','Where breakfast is a matter of state',1700);
  stage(kingdomBG({extra:chibi('will',{x:130,y:440,s:.95,outfit:'casual'})+chibi('kat',{x:220,y:440,s:.95,outfit:'casual'})+`<g transform="translate(60 380)">${AV.otter.replace('<svg viewBox="-40 -40 80 80">','<g transform="scale(.7)">').replace('</svg>','</g>').replace('<rect x="-40" y="-40" width="80" height="80" fill="#cdebc0"/>','')}</g>`}));
  await talk([['narr','A kingdom built of bread. Towers of brioche. A moat of melted butter. Somewhere, a pie is cooling on a windowsill the size of a house.'],['will','I think I have died and gone to brunch.'],['otter','OtterWatch Command, royal division. Welcome. You have arrived in the middle of a five-star diplomatic crisis.'],['kat','About what?'],['otter','Butter.']]);
  egg('crisis');
  await talk([['otter','The Golden Butter Dish has vanished. The Butter Council blames the Pancake Party. The Pancake Party blames the Waffle Union. The Waffle Union blames the syrup.'],['otter','And the Curator was seen leaving the Royal Pantry with a jar. It glowed. It smelled of cocoa.'],['kat','The first Kat-amisu.'],['will','He took the FIRST Kat-amisu? The one I made with a fork because we could not find the whisk?'],['kat','We are getting it back.'],['otter','The Pantry only opens for a Royal Feast, and there is no feast until the Council agrees on where everyone sits.'],['kat','Seating charts. My natural habitat.']]);
}
async function culCouncil(){
  setTitle('The Culinary Kingdom','The Butter Council');playMusic('spy');
  const placed={top:null,right:null,bottom:null,left:null};let held=null,busy=false;
  const draw=()=>{let g=councilBG();g+=`<ellipse cx="180" cy="200" rx="70" ry="56" fill="#a0602a" stroke="#6b3a14" stroke-width="5"/><ellipse cx="180" cy="196" rx="34" ry="20" fill="#ffc23c" stroke="#c98a00" stroke-width="3"/>`;
    for(const k in SEATS){const [x,y]=SEATS[k];g+=`<g data-hot="seat_${k}"><circle cx="${x}" cy="${y}" r="30" fill="${placed[k]?'#ffffff22':'#ffffff33'}" stroke="#fff" stroke-width="3" stroke-dasharray="${placed[k]?'0':'6 5'}"/>${placed[k]?delegSVG(placed[k],x,y):`<text x="${x}" y="${y+5}" text-anchor="middle" font-size="12" fill="#fff">${k}</text>`}</g>`}
    g+=`<g data-hot="peach" transform="translate(40 330)"><circle r="16" fill="#ffb07a"/><path d="M0-16q6-8 12-6" stroke="#4a8a2a" stroke-width="3" fill="none"/><circle cx="-5" cy="-2" r="1.8" fill="#2b1a3d"/><circle cx="5" cy="-2" r="1.8" fill="#2b1a3d"/></g>`;
    stage(g)};
  const ui=(m)=>{const tray=Object.keys(DELEG).filter(k=>!Object.values(placed).includes(k));
    panel(`<div class="hintline">${esc(m||'Tap a delegate, then tap a seat. Tap a seated delegate to stand them up.')}</div><div class="grid2" style="margin:0 0 8px">${tray.map(k=>`<button class="btn ${held===k?'y':'w'}" data-d="${k}" style="min-height:50px;font-size:16px">${esc(DELEG[k].n)}</button>`).join('')}</div><div class="row"><button class="btn t" id="cClues">Read the rules</button><button class="btn g" id="cOk" ${tray.length?'disabled style="opacity:.5"':''}>Seat the Council</button></div>`);
    PANEL.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{held=b.dataset.d;sfx.tap();ui()});$('cClues').onclick=clues;$('cOk').onclick=check};
  const clues=()=>{modal(`<div class="kick">Rules of the Butter Accords</div><h2>Who sits where</h2><p>1. Lady Salted presides from the <b>top</b> seat.</p><p>2. The Pancake Party and the Waffle Union will <b>not</b> sit side by side.</p><p>3. The Waffle Union insists on the seat by the <b>syrup fountain</b>, on the right.</p><button class="btn g" id="mOk">Got it</button>`);$('mOk').onclick=closeModal};
  const check=async()=>{if(busy)return;busy=true;const p=placed;let err=null;
    if(p.top!=='S')err='Lady Salted clears her throat. "I preside from the TOP, darling."';
    else if(p.right!=='W')err='The Waffle Union folds its arms. "We were promised the syrup fountain."';
    else if(!((p.left==='P'&&p.right==='W')||(p.left==='W'&&p.right==='P')))err='The Pancake Party and the Waffle Union are elbowing each other. They cannot sit side by side.';
    if(err){S.fails.seats=(S.fails.seats||0)+1;save();sfx.oops();await say('narr',err);busy=false;draw();ui();return}
    busy=false;hotHandler=null;loop=null;res()};
  let res;const fin=new Promise(r=>res=r);
  draw();
  await talk([['narr','The Council chamber. A round table, four empty seats, and four very proud breakfast delegates.'],['kat','Three rules. Four seats. Give me ninety seconds.'],['will','Take a ninety! I mean, take your time.']]);
  goal('Seat the Butter Council');
  hints(['Read the rules. Lady Salted goes on top. The Waffle Union goes on the right, by the syrup fountain.','If Pancake and Waffle cannot sit side by side, they must sit across from each other.','Top: Lady Salted. Right: Waffle Union. Left: Pancake Party. Bottom: Lord Unsalted.']);
  ui();clues();
  hotHandler=async id=>{if(busy)return;if(id==='peach'){busy=true;egg('peachy');await talk([['narr','A peach rolls up to the table, hopefully.'],['kat','The Peachy Accords are not on today\'s agenda.'],['will','We do not discuss the Peachy Accords.']]);busy=false;ui();return}
    if(!id.startsWith('seat_'))return;const s=id.slice(5);if(placed[s]&&!held){placed[s]=null;sfx.tap();draw();ui();return}if(!held)return;for(const k in placed)if(placed[k]===held)placed[k]=null;placed[s]=held;held=null;sfx.pop();draw();ui()};
  loop={stop:false,api:{seat:(d,s)=>{held=d;hotHandler('seat_'+s)},check:()=>check()}};
  await fin;sfx.win();egg('butter');
  await talk([['narr','Everyone sits. Nobody elbows anybody. Somewhere, a trumpet made of a breadstick plays a fanfare.'],['narr','Lady Salted signs. Lord Unsalted signs. The Waffle Union signs in syrup, which is unhelpful but heartfelt.'],['will','The Butter Accords, renewed. You are a diplomatic genius.'],['kat','I put the waffles by the syrup. It was not hard.'],['otter','The Council declares a Royal Feast tonight! The Pantry will open. Someone must fetch the ingredients from the Royal Market.'],['will','Did somebody say fetch? I have a playbook for this.']]);
  moment('accords');await fade();
}
async function culMarket(){
  setTitle('The Culinary Kingdom','The Royal Market');playMusic('sub');
  const bg=`${DEFS}<rect width="360" height="480" fill="#ffe1b0"/>${[0,1,2].map(i=>`<g transform="translate(${60+i*120} 150)"><path d="M-50-40h100l-10-30h-80Z" fill="${['#ff4f9a','#1fc8b8','#ffc23c'][i]}"/><path d="M-50-40q12 12 25 0t25 0 25 0 25 0" fill="${['#ff4f9a','#1fc8b8','#ffc23c'][i]}"/><rect x="-46" y="-30" width="92" height="70" fill="#c98a4a"/><text y="10" text-anchor="middle" font-size="12" fill="#fff" font-weight="700">${['MASCARPONE','LADYFINGERS','COCOA'][i]}</text></g>`).join('')}<rect y="300" width="360" height="180" fill="#9ad27a"/><path d="M60 300v180M120 300v180M180 300v180M240 300v180M300 300v180" stroke="#fff" stroke-width="3" opacity=".7"/>`;
  stage(bg+chibi('will',{x:150,y:430,s:1,outfit:'casual'})+chibi('kat',{x:260,y:430,s:1,outfit:'casual'}));
  await talk([['will','Behold. The Football Food-Retrieval Playbook. Twelve years in the making.'],['kat','You wrote it last Tuesday.'],['will','Twelve years of PREPARATION. You call the plays, I run them. Mascarpone, ladyfingers, cocoa. We go stall by stall.'],['kat','Fine. Watch my calls, then do exactly what I said.']]);
  egg('playbook');
  goal('Repeat Kat\'s plays to fetch the ingredients');
  hints(['Watch the buttons light up in order, then press them in the same order.','Say the moves out loud as Kat calls them. It really helps.']);
  await callPlays(S.relaxed?[3,3,4]:[3,4,5],{u:'Go long',r:'Spin right',d:'Dive',l:'Juke left'},'Kat');
  setHint(null);
  await talk([['narr','Will returns with mascarpone, ladyfingers, cocoa, and, somehow, a small trophy.'],['will','The market gave me a trophy.'],['kat','You bought that trophy.'],['will','I EARNED the right to buy that trophy.']]);
  moment('playbook');await fade();
}
async function culPants(){
  setTitle('The Culinary Kingdom','The Royal Guest Room');playMusic('home');
  const bg=`${DEFS}<rect width="360" height="480" fill="#f2d6ff"/><rect y="330" width="360" height="150" fill="#b388ff"/><rect x="30" y="230" width="140" height="80" rx="10" fill="#ff86b8"/><rect x="30" y="210" width="140" height="30" rx="10" fill="#ffb0d0"/><rect x="200" y="120" width="130" height="200" rx="6" fill="#8a5a36"/><rect x="208" y="130" width="54" height="180" fill="#a8693e"/><rect x="268" y="130" width="54" height="180" fill="#a8693e"/><rect x="40" y="60" width="110" height="90" rx="6" fill="#bfe9f5" stroke="#fff" stroke-width="6"/>${chibi('kat',{x:110,y:440,s:.9,outfit:'casual'})}${chibi('will',{x:170,y:440,s:.9,outfit:'casual'})}`;
  stage(bg);
  await talk([['kat','We cannot attend a Royal Feast without one very important thing.'],['will','The eating pants.'],['kat','The eating pants.'],['otter','The eating pants were last seen in this room. So was the Golden Butter Dish. And a dachshund, who is technically on duty.']]);
  goal('Find the eating pants (and three other things)');
  hints(['Look under the bed, inside the wardrobe and out the window.','The pants are stretchy and have a tiny crown on the waistband.']);
  const items=[
   {id:'pants',label:'The eating pants',svg:`<g transform="translate(250 300)"><path d="M-14-26h28l4 30h-12l-6-18-6 18h-12Z" fill="#5f8cff" stroke="#2b1a3d" stroke-width="2"/><path d="M-6-30l3-5 3 4 3-4 3 5" fill="#ffc23c"/></g>`},
   {id:'dish',label:'Golden Butter Dish',svg:`<g transform="translate(96 318)"><ellipse rx="22" ry="7" fill="#ffc23c" stroke="#c98a00" stroke-width="2"/><rect x="-12" y="-12" width="24" height="10" rx="3" fill="#fff3a8"/></g>`},
   {id:'dog',label:'An undercover dachshund',svg:`<g transform="translate(150 106)"><ellipse rx="16" ry="7" fill="#a0522d"/><ellipse cx="14" cy="-5" rx="7" ry="6" fill="#a0522d"/><circle cx="17" cy="-7" r="1.6" fill="#111"/><rect x="-6" y="-12" width="14" height="6" rx="2" fill="#111"/></g>`},
   {id:'pie',label:'A pecan pie',svg:`<g transform="translate(300 106)"><path d="M-18 0h36l-4 8h-28Z" fill="#c98a4a"/><ellipse rx="18" ry="6" fill="#7a3e12"/><circle cx="-6" cy="-1" r="2" fill="#c98a4a"/><circle cx="5" cy="1" r="2" fill="#c98a4a"/></g>`}];
  await findThings(bg,items,'Find all four things hidden in the room.',async it=>{
    if(it.id==='pants'){egg('pants');await say('will','THE EATING PANTS. With the little crown! I have missed you, old friends.')}
    if(it.id==='dish')await say('kat','The Golden Butter Dish was under the bed the whole time. The crisis is over.');
    if(it.id==='dog'){egg('dachshund');await say('concierge','Sir Biscuit, on loan from the Black Flamingo. I was guarding the window. Please continue.')}
    if(it.id==='pie'){egg('pecan');await say('will','A pecan pie. On the wardrobe. For emergencies, presumably.')}});
  moment('pants');await fade();
}
async function culCook(){
  setTitle('The Culinary Kingdom','The Royal Kitchen');playMusic('home');
  const LAY={dip:{c:'#d9a15e',h:16,t:'Ladyfingers'},cream:{c:'#fff6e0',h:14,t:'Cream'},cocoa:{c:'#5a2e12',h:6,t:'Cocoa'}};
  const card=['dip','cream','dip','cream','cocoa'];
  const drawStage=k=>{let y=372,g=kitchenBG({egg:''})+`<g transform="translate(180 0)"><rect x="-70" y="${y-2}" width="140" height="10" rx="4" fill="#bfe9f5" stroke="#fff" stroke-width="2"/>`;
    for(let i=0;i<k;i++){const L=LAY[card[i]];y-=L.h;g+=`<rect x="-64" y="${y}" width="128" height="${L.h}" rx="4" fill="${L.c}" stroke="#00000022"/>`;if(card[i]==='dip')g+=[-48,-16,16,48].map(x=>`<ellipse cx="${x}" cy="${y+L.h/2}" rx="14" ry="5" fill="#c08040"/>`).join('')}
    g+=`<rect x="-70" y="${y-6}" width="6" height="${378-y+6}" fill="#ffffff55"/><rect x="64" y="${y-6}" width="6" height="${378-y+6}" fill="#ffffff55"/></g>`+chibi('will',{x:70,y:470,s:.85,outfit:'casual'})+chibi('kat',{x:300,y:470,s:.85,outfit:'casual'});stage(g)};
  drawStage(0);
  await talk([['otter','OtterWatch Command, kitchen division. The Royal Feast needs one dessert. The most important dessert.'],['kat','Kat-amisu. My recipe card says: dip, cream, dip, cream, cocoa.'],['will','I dip the ladyfingers. You do the cream. We are a dessert team.'],['kat','We have always been a dessert team.']]);
  goal('Build the Kat-amisu, layer by layer');
  hints(['Follow the card from the bottom up: dip, cream, dip, cream, cocoa.']);
  await stepBuild(card,[{id:'dip',t:'Will dips ladyfingers',c:'y'},{id:'cream',t:'Kat spreads the cream',c:'w'},{id:'cocoa',t:'Kat dusts cocoa',c:'p'},{id:'pickle',t:'Add pickles',s:'Will has an idea',c:'n'}],'Build the Kat-amisu, layer by layer.',
    async(id,k)=>{if(id==='pickle'){egg('pickles');await say('kat','Will. We have discussed the pickles.')}else await say('kat',id==='cocoa'?'Cocoa goes on top, at the very end.':'Not yet. Check the card: dip, cream, dip, cream, cocoa.')},drawStage);
  setHint(null);sfx.win();
  await talk([['narr','It is perfect. It is tall. It wobbles exactly the right amount.'],['will','It is the most beautiful thing I have ever seen. Except you. And it.'],['kat','Except me and it.']]);
  moment('katamisu2');await fade();
}
async function culFeast(){
  setTitle('The Culinary Kingdom','The Royal Feast');playMusic('museum');
  stage(councilBG({extra:`<rect x="30" y="240" width="300" height="90" rx="10" fill="#a0602a"/><rect x="30" y="232" width="300" height="16" rx="6" fill="#fff6e0"/><g transform="translate(180 228)"><rect x="-30" y="-36" width="60" height="36" rx="4" fill="#d9a15e"/><rect x="-30" y="-12" width="60" height="6" fill="#fff6e0"/><rect x="-30" y="-26" width="60" height="5" fill="#fff6e0"/><rect x="-30" y="-38" width="60" height="4" fill="#5a2e12"/></g>${delegSVG('S',80,212)}${delegSVG('W',280,212)}${curatorFig(320,470,.8)}`+chibi('will',{x:120,y:470,s:.9,outfit:'casual'})+chibi('kat',{x:190,y:470,s:.9,outfit:'casual'})}));
  await talk([['narr','The Royal Feast. Pancakes beside waffles. Salted beside unsalted. The Golden Butter Dish in the middle, gleaming.'],['narr','And at the end of the table, uninvited, a tall man in grey with a pocket-watch monocle.'],['curator','I came for the dessert. Purely for the catalogue.'],['kat','Sit down. Have some.'],['narr','The Curator takes one bite. Then another. Then he sets down his fork very carefully.'],['curator','It is... soft. And slightly lopsided. Somebody made this with a fork, did they not?'],['will','We could not find the whisk.'],['curator','Then why does it taste like it matters?']]);
  const r=await choose('What does Kat say?',[{t:'"Because we made it together."',v:'together',c:'t'},{t:'"Because he burned the first batch."',v:'burn',c:'p'},{t:'"Because it is ours."',v:'ours',c:'y'}]);
  await say('kat',r==='together'?'Because we made it together. That is the secret ingredient. It is always the secret ingredient.':r==='burn'?'Because he burned the first batch, and tried again, and kept trying until it was right.':'Because it is ours. You keep asking about the value. That is the value.');
  await talk([['curator','Hm.'],['narr','He takes a small glowing jar from his coat and sets it beside the dessert. It smells of cocoa and a kitchen at midnight.'],['curator','The first Kat-amisu. I find I no longer want it in a jar. It seems to want to be... eaten.'],['curator','I will see you at the next door. Do not let the waffles sit near the pancakes.'],['narr','He bows, and steps backward into a painting of a pie.'],['will','He is getting soft.'],['kat','He is getting it.']]);
  moment('feast');
  await chapterEnd('culinary','Chapter 2 complete','The Culinary Kingdom','The Butter Accords are renewed, the eating pants are found, and the first Kat-amisu is home. The Culinary Hall of Fame is open in the Museum of Us.',{title:'THE BUTTER ACCORDS',tag:'One kingdom. Four seats. Zero elbows.',kat:'casual',will:'casual'});
}
WORLDDEF.culinary={n:'The Culinary Kingdom',beats:[culArrive,culCouncil,culMarket,culPants,culCook,culFeast],names:['Arrival','The Butter Council','The Royal Market','The Royal Guest Room','The Royal Kitchen','The Royal Feast']};
