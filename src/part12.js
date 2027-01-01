/* ================= shared helpers for later worlds ================= */
function addMoments(o){Object.assign(MOMENTS,o);for(const k in o)if(!MORDER.includes(k))MORDER.push(k)}
function addEggs(o){Object.assign(EGGS,o)}
// generic three-lane dodge game. o:{dur,speed,lanes,y,bg(off),obj(o,x),player(x,inv),good,bad:[],goodLabel,quips,goalText}
async function laneGame(o){
  const LANES=o.lanes||[110,180,250],dur=S.relaxed?o.dur-2:o.dur,speed=S.relaxed?o.speed*.75:o.speed;let lane=1,x=LANES[1],tm=0,objs=[],spawnT=0,inv=0,got=0,bumps=0,streak=0,quip=o.intro;
  const sim={tick(dt){tm+=dt;spawnT-=dt;inv=Math.max(0,inv-dt);x+=(LANES[lane]-x)*Math.min(1,dt*14);
    if(spawnT<=0&&tm<dur-2){spawnT=S.relaxed?1.1:.9;const free=Math.floor(Math.random()*3);for(let l=0;l<3;l++){if(l!==free&&Math.random()<.5)objs.push({l,y:-30,k:pick(o.bad)})}if(Math.random()<.8)objs.push({l:free,y:-60,k:'good'})}
    objs.forEach(b=>b.y+=speed*dt);objs=objs.filter(b=>{if(b.y>520)return false;if(b.l===lane&&Math.abs(b.y-o.y)<30){if(b.k==='good'){got++;streak++;sfx.coin();floatText(streak>=3?`Combo x${streak}!`:'+1',LANES[lane],o.y-50,streak>=3?'#ffc23c':null);return false}if(inv<=0){streak=0;bumps++;inv=.9;sfx.bonk();mood('#stage','shake',350);quip=pick(o.quips);return false}}return true});return tm>=dur},
    left:()=>{lane=Math.max(0,lane-1);sfx.tap()},right:()=>{lane=Math.min(2,lane+1);sfx.tap()}};
  const draw=()=>{const off=(tm*speed)%60;let g=o.bg(off,tm);objs.forEach(b=>g+=`<g transform="translate(${LANES[b.l]} ${b.y})">${o.obj(b.k)}</g>`);g+=`<g opacity="${inv>0&&Math.floor(inv*10)%2?'.45':'1'}" transform="translate(${x} ${o.y})">${o.player}</g><g transform="translate(180 22)"><rect x="-64" y="-14" width="128" height="26" rx="13" fill="rgba(0,0,0,.4)"/><text y="5" text-anchor="middle" font-size="14" fill="#fff" font-weight="700">${Math.max(0,Math.ceil(dur-tm))}s to go</text></g>`;stage(g)};
  goal(o.goalText);
  panel(`<div class="hintline" id="quip">${esc(quip)}</div><div class="row"><button class="btn t" id="lb" aria-label="Steer left" style="min-height:70px;font-size:28px">◀</button><div style="flex:.7;display:grid;place-items:center;color:#fff;text-align:center;line-height:1.1"><div style="font-size:30px;font-weight:700" id="fr">0</div><div style="font-size:13px">${esc(o.goodLabel)}</div></div><button class="btn t" id="rb" aria-label="Steer right" style="min-height:70px;font-size:28px">▶</button></div>`);
  $('lb').onclick=sim.left;$('rb').onclick=sim.right;
  const kh=e=>{if(e.key==='ArrowLeft'){e.preventDefault();sim.left()}if(e.key==='ArrowRight'){e.preventDefault();sim.right()}};window.addEventListener('keydown',kh);
  let sx=null;const ts=e=>{sx=e.clientX};const te=e=>{if(sx===null)return;const d=e.clientX-sx;if(Math.abs(d)>24)(d<0?sim.left:sim.right)();else{const r=STAGE.getBoundingClientRect();(e.clientX<r.left+r.width/2?sim.left:sim.right)()}sx=null};
  STAGE.addEventListener('pointerdown',ts);STAGE.addEventListener('pointerup',te);const tok=sceneToken;
  await new Promise(res=>{const L={stop:false,sim,cleanup:()=>{window.removeEventListener('keydown',kh);STAGE.removeEventListener('pointerdown',ts);STAGE.removeEventListener('pointerup',te)}};loop=L;let last=null,lq='';
    const fr=now=>{if(L.stop||!alive(tok))return;if(last===null)last=now;const dt=TEST?.05:Math.max(0,Math.min(.05,(now-last)/1000));last=now;const fin=sim.tick(dt);draw();const f=$('fr');if(f)f.textContent=got;const q=$('quip');if(q&&quip!==lq){q.textContent=quip;lq=quip}if(fin){res();return}requestAnimationFrame(fr)};requestAnimationFrame(fr)});
  loop&&loop.cleanup&&loop.cleanup();loop=null;goal(null);return {got,bumps}}
// tap the numbered stars in order
function connectStars(pts,bg,shapeName){return new Promise(done=>{let k=0;
  const draw=()=>{let g=bg;for(let i=1;i<k;i++)g+=`<line x1="${pts[i-1][0]}" y1="${pts[i-1][1]}" x2="${pts[i][0]}" y2="${pts[i][1]}" stroke="#ffe08a" stroke-width="3" filter="url(#fGlow)"/>`;
    if(k===pts.length)g+=`<line x1="${pts[k-1][0]}" y1="${pts[k-1][1]}" x2="${pts[0][0]}" y2="${pts[0][1]}" stroke="#ffe08a" stroke-width="3" filter="url(#fGlow)"/>`;
    pts.forEach(([x,y],i)=>g+=`<g data-hot="st${i}" transform="translate(${x} ${y})"><circle r="18" fill="transparent"/><path class="${i===k?'twk':''}" d="M0-9L2.5-2.5 9 0 2.5 2.5 0 9-2.5 2.5-9 0-2.5-2.5Z" fill="${i<k?'#ffe08a':'#fff'}" filter="url(#fGlow)"/><text y="22" text-anchor="middle" font-size="11" fill="#c9d4ff">${i+1}</text></g>`);stage(g)};
  draw();panel(`<div class="hintline">Tap the stars in order, 1 to ${pts.length}, to draw ${esc(shapeName)}.</div>`);
  const tap=i=>{if(i!==k){sfx.oops();return}k++;sfx.beep();draw();if(k===pts.length){sfx.win();hotHandler=null;loop=null;done()}};
  hotHandler=id=>{if(id.startsWith('st'))tap(+id.slice(2))};loop={stop:false,api:{tap,next:()=>k}}})}

/* ================= CHAPTER 5: THE BUILDERS' UNIVERSE ================= */
addMoments({beacon:{t:'Light the Beacon',c:'Two minds, one wiring diagram, zero sparks. Inspected to Doc\'s Standards.',i:'star'},invent:{t:'Inventions Nobody Asked For',c:'Built together, for no reason at all, which is the best reason.',i:'key'},
 nowork2:{t:'No Working Today',c:'They walked out the secret exit and had a picnic instead.',i:'couch'},builders:{t:'Two in the Morning',c:'The night they built something together and lost track of time.',i:'home'}});
addEggs({overwatch:{t:'Overwatch',c:'A very tall tower that keeps an eye on everything, gently.'},obsdeck:{t:'The Observation Deck',c:'The best view in the city. Bring snacks.'},beaconegg:{t:'Beacon',c:'It lights up when two people agree on something.'}});
function cityBG(o={}){return `${DEFS}<rect width="360" height="480" fill="#1b2445"/><rect width="360" height="300" fill="url(#gDusk)" opacity=".55"/>${[...Array(20)].map((_,i)=>`<circle class="twk" style="animation-delay:${(i*.21).toFixed(2)}s" cx="${(i*53)%350+5}" cy="${(i*37)%120+10}" r="1.6" fill="#fff"/>`).join('')}
 <g data-hot="overwatch"><rect x="40" y="90" width="34" height="220" fill="#3a4a7a"/><circle cx="57" cy="86" r="14" fill="#7fe8dc" class="glow"/><text x="57" y="326" text-anchor="middle" font-size="9" fill="#c9d4ff">OVERWATCH</text></g>
 <g data-hot="obsdeck"><path d="M240 310V150h80v160Z" fill="#4b3b8a"/><rect x="226" y="140" width="108" height="14" rx="4" fill="#ffc23c"/><text x="280" y="326" text-anchor="middle" font-size="9" fill="#c9d4ff">OBSERVATION DECK</text></g>
 <path d="M90 310l40-170 40 170Z" fill="#5f8cff"/><path d="M130 140l-14 60h28Z" fill="#9fc0ff"/><g data-hot="beaconegg"><circle cx="130" cy="134" r="${o.beacon?14:7}" fill="${o.beacon?'#fff6c8':'#555'}" ${o.beacon?'filter="url(#fGlow)" class="glow"':''}/></g>
 <g transform="translate(190 250)"><rect x="-14" y="-60" width="28" height="120" fill="#8a5a36"/><circle cx="0" cy="-66" r="16" fill="${o.porch?'#ffc23c':'#6b5a4a'}" ${o.porch?'filter="url(#fGlow)"':''}/><text y="76" text-anchor="middle" font-size="9" fill="#c9d4ff">PORCH LIGHT</text></g>
 <g transform="translate(330 262)">${otterFig(0,40,.6)}<text y="56" text-anchor="middle" font-size="8" fill="#c9d4ff">OTTERWATCH</text></g>
 <rect y="310" width="360" height="170" fill="#2a3060"/><path d="M0 330h360M0 380h360M0 440h360" stroke="#5f8cff" stroke-width="1" opacity=".4"/>${o.extra||''}`}
async function bldArrive(){
  setTitle('Chapter 5',"The Builders' Universe");playMusic('museum');
  await curtain('Chapter 5',"The Builders' Universe",'A city built from two creative minds',1700);
  stage(cityBG({extra:chibi('will',{x:150,y:440,s:.95,outfit:'casual'})+chibi('kat',{x:220,y:440,s:.95,outfit:'casual'})}));
  await talk([['narr','A city of impossible buildings. Towers that lean on purpose. Bridges made of ideas. Everything hums softly, like it is thinking.'],['kat','I know this place. Overwatch. The Observation Deck. The Beacon. That is the Porch Light, right in the middle.'],['will','And otters on watch duty. Naturally.'],['narr','Every light in the city is dark. On the Beacon, a note in silver ink: "Two in the morning, building something together. Catalogued. The Curator."'],['will','He took the night we built something until 2 a.m.'],['kat','Then we turn the city back on and take it back.']]);
  egg('obsdeck');
}
// rotate-tile wiring puzzle
const ROT=m=>((m<<1)|(m>>3))&15;const DIRB={N:1,E:2,S:4,W:8};
function wireMake(){const path=[[0,0],[1,0],[1,1],[1,2],[2,2],[2,1],[3,1],[3,2],[3,3]];const W=4,H=4;const T=[];
  const dirTo=(a,b)=>b[0]>a[0]?'E':b[0]<a[0]?'W':b[1]>a[1]?'S':'N';const opp={N:'S',S:'N',E:'W',W:'E'};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)T.push({x,y,t:0,need:null,path:false});
  path.forEach((p,i)=>{const c=T[p[1]*W+p[0]];let m=0;m|=DIRB[i===0?'W':opp[dirTo(path[i-1],p)]];m|=DIRB[i===path.length-1?'E':dirTo(p,path[i+1])];c.need=m;c.t=m;c.path=true});
  T.forEach(c=>{if(!c.path){c.t=pick([5,3,6,10,5,12])}const r=1+Math.floor(Math.random()*3);for(let i=0;i<r;i++)c.t=ROT(c.t)});
  return {T,W,H}}
function wireLit(P){const {T,W,H}=P;const lit=new Set();const st=T[0];if(!(st.t&8))return {lit,done:false};const q=[0];lit.add(0);let done=false;
  while(q.length){const i=q.shift(),c=T[i];if(i===W*H-1&&(c.t&2))done=true;[[1,0,-1,4],[2,1,0,8],[4,0,1,1],[8,-1,0,2]].forEach(([b,dx,dy,ob])=>{if(!(c.t&b))return;const nx=c.x+dx,ny=c.y+dy;if(nx<0||ny<0||nx>=W||ny>=H)return;const j=ny*W+nx;if(lit.has(j))return;if(T[j].t&ob){lit.add(j);q.push(j)}})}return {lit,done}}
async function bldBeacon(){
  setTitle("The Builders' Universe",'Light the Beacon');playMusic('museum');const P=wireMake();let busy=false;
  const X0=60,Y0=110,TS2=60;
  const draw=()=>{const {lit,done}=wireLit(P);let g=`${DEFS}<rect width="360" height="480" fill="#1b2445"/><rect x="${X0-10}" y="${Y0-10}" width="${TS2*4+20}" height="${TS2*4+20}" rx="14" fill="#2a3060" stroke="#5f8cff" stroke-width="3"/>
    <g transform="translate(${X0-34} ${Y0+30})"><rect x="-16" y="-18" width="32" height="36" rx="6" fill="#ffc23c"/><text y="5" text-anchor="middle" font-size="16" fill="#2b1a3d">⚡</text></g><path d="M${X0-18} ${Y0+30}H${X0}" stroke="${lit.size?'#ffe08a':'#5a6390'}" stroke-width="6"/>
    <g transform="translate(${X0+TS2*4+34} ${Y0+TS2*3+30})"><circle r="18" fill="${done?'#fff6c8':'#3a4a7a'}" ${done?'filter="url(#fGlow)"':''} stroke="#9fc0ff" stroke-width="3"/><text y="34" text-anchor="middle" font-size="10" fill="#c9d4ff">BEACON</text></g><path d="M${X0+TS2*4} ${Y0+TS2*3+30}H${X0+TS2*4+16}" stroke="${done?'#ffe08a':'#5a6390'}" stroke-width="6"/>`;
    P.T.forEach((c,i)=>{const cx=X0+c.x*TS2+TS2/2,cy=Y0+c.y*TS2+TS2/2,on=lit.has(i),col=on?'#ffe08a':'#8a94c4';g+=`<g data-hot="w${i}"><rect x="${cx-27}" y="${cy-27}" width="54" height="54" rx="10" fill="${on?'#3a4a8a':'#232a52'}"/>`;
      [[1,0,-1],[2,1,0],[4,0,1],[8,-1,0]].forEach(([b,dx,dy])=>{if(c.t&b)g+=`<path d="M${cx} ${cy}L${cx+dx*27} ${cy+dy*27}" stroke="${col}" stroke-width="9" stroke-linecap="round" ${on?'filter="url(#fGlow)"':''}/>`});g+=`<circle cx="${cx}" cy="${cy}" r="6" fill="${col}"/></g>`});
    g+=`<text x="180" y="400" text-anchor="middle" font-size="11" fill="#c9d4ff">Wiring inspected to Doc's Standards</text>`;stage(g);return done};
  draw();
  await talk([['narr','The Beacon\'s wiring panel. Sixteen tiles, all turned the wrong way.'],['kat','Tap a tile to turn it. Connect the power on the left to the Beacon on the bottom right.'],['will','I will hold the flashlight. I am an excellent flashlight holder.']]);
  goal('Connect the power to the Beacon');egg('docs');
  hints(['Tap a tile to turn it a quarter turn. Lit tiles glow gold.','Follow the glow from the power source and turn the next tile until it joins up.','The path goes right, down twice, right, up, right, then down to the Beacon.']);
  panel(`<div class="hintline">Tap tiles to rotate them. Gold means power is flowing.</div>`);
  await new Promise(done=>{const rot=i=>{if(busy)return;P.T[i].t=ROT(P.T[i].t);sfx.tap();if(draw()){busy=true;hotHandler=null;loop=null;done()}};
    hotHandler=id=>{if(id.startsWith('w'))rot(+id.slice(1))};loop={stop:false,api:{rot,state:()=>P.T.map(c=>({t:c.t,need:c.need,path:c.path}))}}});
  setHint(null);sfx.win();confetti(40);egg('beaconegg');
  stage(cityBG({beacon:true,extra:chibi('will',{x:150,y:440,s:.95,outfit:'casual',cls:'happy'})+chibi('kat',{x:220,y:440,s:.95,outfit:'casual',cls:'happy'})}));
  await talk([['narr','The Beacon blazes. One by one, the towers of the city light up.'],['will','You did that.'],['kat','We did that. You held the flashlight beautifully.']]);
  moment('beacon');await fade();
}
const PARTS_A=['a rocket','a teapot','a flamingo','a telescope'],PARTS_B=['a disco ball','a butter churn','an otter-sized hammock','a porch swing'];
async function bldInvent(){
  setTitle("The Builders' Universe",'The Workshop');playMusic('home');
  stage(`${DEFS}<rect width="360" height="480" fill="#3d2a1e"/><rect y="320" width="360" height="160" fill="#5a3e22"/><rect x="40" y="250" width="280" height="20" rx="4" fill="#c98a4a"/><g transform="translate(180 210)" class="bob"><circle r="40" fill="#ffc23c" opacity=".2" filter="url(#fGlow)"/><text y="10" text-anchor="middle" font-size="36">?</text></g>`+chibi('will',{x:110,y:450,s:.95,outfit:'casual'})+chibi('kat',{x:250,y:450,s:.95,outfit:'casual'}));
  await talk([['kat','A workshop. Every tool ever. I pick a part, you pick a part, and we see what happens.'],['will','This is the most romantic sentence anyone has ever said.']]);
  goal('Invent three things together');
  const made=[];
  for(let r=0;r<3;r++){const a=await choose(`Invention ${r+1} of 3. Kat picks a part.`,PARTS_A.map(p=>({t:p,v:p,c:'t'})));const b=await choose('Will picks a part.',PARTS_B.map(p=>({t:p,v:p,c:'y'})));
    const fx=pick(['plays a slow song and gently spins','makes tea at exactly the right temperature','launches straight up, then politely comes back down','glows turquoise whenever someone says "still"','rocks back and forth and refuses to work on weekends']);made.push(`${a} + ${b}`);sfx.win();
    await talk([['narr',`${a[0].toUpperCase()+a.slice(1)}, attached to ${b}. It ${fx}.`],r===2?['kat','That one is going in the museum.']:['will',pick(['Patent pending.','I would buy this. I would buy ten.'])]])}
  S.inventions=made;save();moment('invent');await fade();
}
async function bldLimit(){
  setTitle("The Builders' Universe",'The Crisis');playMusic('spy');let fixes=0;
  const draw=(t)=>stage(`${DEFS}<rect width="360" height="480" fill="#1b2445"/><rect x="40" y="70" width="280" height="170" rx="14" fill="#0e1330" stroke="#5f8cff" stroke-width="4"/><text x="180" y="130" text-anchor="middle" font-size="16" fill="#ff7c8f" font-weight="700">USAGE LIMIT REACHED</text><text x="180" y="158" text-anchor="middle" font-size="12" fill="#c9d4ff">Please try again in 4 hours.</text><text x="180" y="210" text-anchor="middle" font-size="26" fill="#ffc23c" font-weight="700">${t}</text>
   <g transform="translate(300 300)"><rect x="-26" y="-50" width="52" height="80" rx="4" fill="#5b4a6e" stroke="url(#gGold)" stroke-width="2"/><rect x="-20" y="-38" width="40" height="18" fill="#fff6e0"/><text y="-30" text-anchor="middle" font-size="6" fill="#2b1a3d" font-weight="700">NO WORKING</text><text y="-23" text-anchor="middle" font-size="6" fill="#2b1a3d" font-weight="700">TODAY</text></g>`+chibi('will',{x:110,y:450,s:.95,outfit:'casual'})+chibi('kat',{x:190,y:450,s:.95,outfit:'casual',cls:'scared'}));
  draw('9:00 PM');
  await talk([['narr','The city\'s great assistant flickers. A message appears across every screen in the Builders\' Universe.'],['kat','No. No no no. I reached my usage limit. In the middle of the city.'],['will','The AI usage limit crisis. It is here.'],['kat','I just need one tiny fix. Five minutes.'],['narr','In the corner, a small door glows. It says NO WORKING TODAY.']]);
  egg('ailimit');goal('Decide how to spend the evening');
  const times=['9:00 PM','11:30 PM','1:45 AM'];
  while(true){const c=await choose(`It is ${times[Math.min(fixes,2)]}. What now?`,[{t:'One tiny fix',s:'Five minutes, tops',v:'fix',c:'n'},{t:'Take the NO WORKING TODAY door',v:'door',c:'p'}]);
    if(c==='door')break;fixes++;egg('tinyfix');draw(times[Math.min(fixes,2)]);mood('#stage','shake',300);
    await say(fixes===1?'will':'kat',fixes===1?'It has been two and a half hours.':fixes===2?'Okay. It is nearly two in the morning. This is the night he catalogued, isn\'t it?':'...We are doing it again.');
    if(fixes>=3){await say('will','Door. Now. I am carrying you.');break}}
  S.tinyfixes=fixes;save();goal(null);
  stage(cityBG({beacon:true,porch:true,extra:`<rect x="226" y="140" width="108" height="14" rx="4" fill="#ffc23c"/><g transform="translate(280 130)"><rect x="-30" y="-6" width="60" height="6" fill="#ff86b8"/>${chibi('will',{x:-14,y:0,s:.4,outfit:'casual'})}${chibi('kat',{x:14,y:0,s:.4,outfit:'casual'})}</g>`}));
  await talk([['narr','The NO WORKING TODAY door opens onto the Observation Deck. A blanket. A basket. The whole glowing city below.'],['kat','A picnic. On the Observation Deck.'],['will','The best view in the city, and nothing to fix.']]);
  egg('nowork');moment('nowork2');await fade();
}
async function bldEnd(){
  setTitle("The Builders' Universe",'The Observation Deck');playMusic('couch');
  stage(cityBG({beacon:true,porch:true,extra:curatorFig(300,450,.85)+chibi('will',{x:130,y:450,s:.9,outfit:'casual'})+chibi('kat',{x:190,y:450,s:.9,outfit:'casual'})}));
  await talk([['curator','You turned on an entire city. Then you left it to have a sandwich.'],['kat','It was a very good sandwich.'],['curator','I do not understand you. You build magnificent things and then walk away from them.'],['will','We did not walk away. We just stopped working. The building was the fun part. Doing it together.'],['curator','Two in the morning. Building together. I kept it in a jar and it kept... humming.'],['narr','He hands the jar to Kat. Inside: two people at a kitchen table, laptops open, laughing at something on a screen.'],['curator','Perhaps the jar was never the point.'],['kat','Now you are getting it.']]);
  moment('builders');
  await chapterEnd('build','Chapter 5 complete',"The Builders' Universe",`The Beacon is lit, ${(S.inventions||[]).length} inventions are in the workshop, and you took the secret exit. Two Creative Minds is open in the Museum of Us.`,{title:S.tinyfixes>=2?'ONE TINY FIX':'NO WORKING TODAY',tag:S.tinyfixes>=2?'It took five minutes. And four hours.':'They built a city. Then they had a picnic.',kat:'casual',will:'casual'});
}
WORLDDEF.build={n:"The Builders' Universe",beats:[bldArrive,bldBeacon,bldInvent,bldLimit,bldEnd],names:['Arrival','Light the Beacon','The Workshop','The Crisis','The Observation Deck']};
