/* ---------- ballroom (turn-based stealth, model tested by solver) ---------- */
const LV={w:5,h:7,exit:[2,0],start:{will:[1,6],kat:[3,6]},
 dance:(x,y)=>x>=1&&x<=3&&y>=2&&y<=4,block:(x,y)=>(y===0&&x!==2)||(x===0&&y===2)||(x===4&&y===5),
 guards:[{kind:'walk',path:[[0,1,'r'],[1,1,'r'],[2,1,'r'],[3,1,'r'],[4,1,'l'],[3,1,'l'],[2,1,'l'],[1,1,'l']],range:1},
  {kind:'turn',pos:[4,3],dirs:['l','d','l','u'],range:3},{kind:'turn',pos:[0,4],dirs:['u','r','d','r'],range:3}]};
const DIR={l:[-1,0],r:[1,0],u:[0,-1],d:[0,1]};
function guardAt(g,t){if(g.kind==='walk'){const p=g.path[t%g.path.length];return {x:p[0],y:p[1],f:p[2]}}return {x:g.pos[0],y:g.pos[1],f:g.dirs[t%g.dirs.length]}}
function sight(g,t){const s=guardAt(g,t),[dx,dy]=DIR[s.f],out=[];let x=s.x,y=s.y;for(let i=0;i<g.range;i++){x+=dx;y+=dy;if(x<0||y<0||x>=LV.w||y>=LV.h||LV.block(x,y))break;out.push([x,y])}return out}
function dancing(st){const w=st.will,k=st.kat;if(!w||!k)return false;return LV.dance(...w)&&LV.dance(...k)&&Math.abs(w[0]-k[0])+Math.abs(w[1]-k[1])===1}
function seenBy(st,t){if(dancing(st))return null;for(const g of LV.guards){const sl=sight(g,t);for(const who of ['will','kat']){const p=st[who];if(p&&sl.some(q=>q[0]===p[0]&&q[1]===p[1]))return who}}return null}
function occupied(st,t,x,y,self){if(x<0||y<0||x>=LV.w||y>=LV.h||LV.block(x,y))return true;for(const g of LV.guards){const s=guardAt(g,t);if(s.x===x&&s.y===y)return true}for(const who of ['will','kat']){if(who===self)continue;const p=st[who];if(p&&p[0]===x&&p[1]===y)return true}return false}
function stealthStep(st,t,who,dir){st={will:st.will&&[...st.will],kat:st.kat&&[...st.kat]};let moved=false;
 if(who!=='wait'){const movers=who==='both'?['will','kat']:[who];const [dx,dy]=DIR[dir];
  movers.sort((a,b)=>{const pa=st[a],pb=st[b];if(!pa||!pb)return 0;return (pb[0]*dx+pb[1]*dy)-(pa[0]*dx+pa[1]*dy)});
  for(const m of movers){const p=st[m];if(!p)continue;const nx=p[0]+dx,ny=p[1]+dy;if(!occupied(st,t,nx,ny,m)){st[m]=[nx,ny];moved=true}}
  if(!moved)return {st,t,result:'blocked'};
  for(const m of ['will','kat']){const p=st[m];if(p&&p[0]===LV.exit[0]&&p[1]===LV.exit[1])st[m]=null}}
 let s=seenBy(st,t);if(s)return {st,t,result:'seen',by:s};
 t=t+1;for(const g of LV.guards){const q=guardAt(g,t);for(const m of ['will','kat']){const p=st[m];if(p&&p[0]===q.x&&p[1]===q.y)return {st,t,result:'seen',by:m}}}
 s=seenBy(st,t);if(s)return {st,t,result:'seen',by:s};
 if(!st.will&&!st.kat)return {st,t,result:'win'};return {st,t,result:'ok'}}
function collectorFig(x,y,f){const flip=f==='l'?-1:1;return `<g transform="translate(${x} ${y})"><g transform="scale(${flip*.42} .42)"><rect x="-10" y="-16" width="8" height="16" rx="3" fill="#2a2140"/><rect x="2" y="-16" width="8" height="16" rx="3" fill="#2a2140"/><path d="M-20-14Q-22-42-12-46H12Q22-42 20-14Z" fill="#6d6880"/><rect x="-26" y="-42" width="8" height="24" rx="4" fill="#6d6880"/><rect x="18" y="-42" width="8" height="24" rx="4" fill="#6d6880"/><path d="M22-20l26-40" stroke="#c9a227" stroke-width="3"/><ellipse cx="52" cy="-66" rx="12" ry="9" fill="#ffffff55" stroke="#fff" stroke-width="2"/><circle cy="-65" r="24" fill="#e6b08a"/><path d="M-30-80h60l-4 6h-52Z" fill="#3d3850"/><path d="M-18-80Q-18-100 0-100Q18-100 18-80Z" fill="#3d3850"/><rect x="-19" y="-71" width="15" height="8" rx="3" fill="#111"/><rect x="4" y="-71" width="15" height="8" rx="3" fill="#111"/></g></g>`}
async function ballroom(){
  setTitle('The Black Flamingo','The Ballroom');playMusic('spy');
  const X0=30,Y0=34,TL=60;let st={will:[...LV.start.will],kat:[...LV.start.kat]},t=0,sel='both',busy=false;
  const cx=x=>X0+x*TL+TL/2,cy=y=>Y0+y*TL+TL/2;
  const draw=()=>{let g=`${DEFS}<rect width="360" height="480" fill="#1a1226"/><rect x="${X0-6}" y="${Y0-6}" width="${LV.w*TL+12}" height="${LV.h*TL+12}" rx="10" fill="url(#gGold)"/>`;
    for(let y=0;y<LV.h;y++)for(let x=0;x<LV.w;x++){const bl=LV.block(x,y),ex=x===LV.exit[0]&&y===LV.exit[1],dz=LV.dance(x,y);
      g+=`<rect x="${X0+x*TL}" y="${Y0+y*TL}" width="${TL}" height="${TL}" fill="${bl?'#2d1d3f':ex?'#1fc8b8':dz?((x+y)%2?'#ffc23c':'#2b1a3d'):((x+y)%2?'#4b2b6e':'#3d2259')}" stroke="#00000033"/>`;
      if(bl&&y>0)g+=`<g transform="translate(${cx(x)} ${cy(y)})"><ellipse rx="22" ry="12" fill="#fff" opacity=".9"/><rect x="-3" y="0" width="6" height="20" fill="#c9a227"/><circle cx="-8" cy="-8" r="5" fill="#ff7cb6"/></g>`;
      if(ex)g+=`<text x="${cx(x)}" y="${cy(y)+6}" text-anchor="middle" font-size="15" font-weight="700" fill="#fff">VAULT</text>`}
    g+=`<text x="${cx(2)}" y="${Y0+2*TL-6}" text-anchor="middle" font-size="11" fill="#ffc23c" font-weight="700">DANCE FLOOR</text>`;
    LV.guards.forEach(gd=>{sight(gd,t+1).forEach(([x,y])=>g+=`<rect x="${X0+x*TL+4}" y="${Y0+y*TL+4}" width="${TL-8}" height="${TL-8}" rx="8" fill="none" stroke="#ff6a6a" stroke-width="2.5" stroke-dasharray="6 5"/>`);
      sight(gd,t).forEach(([x,y])=>g+=`<rect x="${X0+x*TL}" y="${Y0+y*TL}" width="${TL}" height="${TL}" fill="#ff4f6a" opacity=".38"/>`)});
    LV.guards.forEach(gd=>{const s=guardAt(gd,t);g+=collectorFig(cx(s.x),cy(s.y)+24,s.f);const [dx,dy]=DIR[s.f];g+=`<path d="M${cx(s.x)+dx*20} ${cy(s.y)+dy*20}l${-dy*6-dx*0} ${dx*6}l${dx*10} ${dy*10}l${dy*6} ${-dx*6}Z" fill="#ff4f6a"/>`});
    const dz=dancing(st);
    ['will','kat'].forEach(w=>{const p=st[w];if(!p)return;const on=sel==='both'||sel===w;g+=`${on?`<circle cx="${cx(p[0])}" cy="${cy(p[1])+20}" rx="22" r="20" fill="none" stroke="#fff" stroke-width="3" opacity=".8"/>`:''}${chibi(w,{x:cx(p[0]),y:cy(p[1])+26,s:.48,outfit:S.outfit[w],cls:dz?'hop':''})}`});
    if(dz){const w=st.will,k=st.kat;g+=`<g transform="translate(${(cx(w[0])+cx(k[0]))/2} ${(cy(w[1])+cy(k[1]))/2-30})" class="bob"><path d="M0 8s-12-7-12-15a6 6 0 0 1 12-3 6 6 0 0 1 12 3c0 8-12 15-12 15Z" fill="#ff4f9a"/></g>`}
    stage(g)};
  const ARW={u:'M12 5l7 9H5Z',d:'M12 19l7-9H5Z',l:'M5 12l9-7v14Z',r:'M19 12l-9-7v14Z'};
  const ui=(msg)=>{const dz=dancing(st);panel(`<div class="hintline">${msg||(dz?'Dancing together. The Collectors cannot see you.':'Reach the VAULT door. Red squares are watched. Dashed ones are watched next.')}</div><div class="pad"><div class="who3"><button data-s="both" class="${sel==='both'?'on':''}">Together</button><button data-s="kat" class="${sel==='kat'?'on':''}" ${st.kat?'':'disabled'}>Kat</button><button data-s="will" class="${sel==='will'?'on':''}" ${st.will?'':'disabled'}>Will</button></div><div class="dpad"><button data-m="wait" aria-label="Wait one turn" style="font-size:14px;font-weight:700">Wait</button><button data-m="u" aria-label="Up"><svg viewBox="0 0 24 24"><path d="${ARW.u}" fill="#2b1a3d"/></svg></button><span></span><button data-m="l" aria-label="Left"><svg viewBox="0 0 24 24"><path d="${ARW.l}" fill="#2b1a3d"/></svg></button><button data-m="d" aria-label="Down"><svg viewBox="0 0 24 24"><path d="${ARW.d}" fill="#2b1a3d"/></svg></button><button data-m="r" aria-label="Right"><svg viewBox="0 0 24 24"><path d="${ARW.r}" fill="#2b1a3d"/></svg></button></div></div>`);
    PANEL.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{sel=b.dataset.s;sfx.tap();draw();ui()});PANEL.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>move(b.dataset.m))};
  draw();
  await talk([['narr','The ballroom. Gold and black, a band playing something slow, and three Collectors in grey with butterfly nets.'],['kat','Red squares are where they are looking right now. Dashed squares are where they will look next.'],['will','And if we are dancing together on the gold floor, we are invisible.'],['kat','Then stay close to me.'],['will','That has never once been a problem.']]);
  goal('Reach the vault without being spotted');
  hints(['Moving <b>Together</b> keeps you side by side. On the gold dance floor, side by side means invisible.','The Collector by the vault door walks back and forth. Use <b>Wait</b> on the dance floor until he walks away.','Go up the middle together onto the dance floor, wait until the top Collector is facing away, then step up to the VAULT one at a time.']);
  let doneRes;const finished=new Promise(r=>doneRes=r);
  const move=async(m)=>{if(busy)return;const who=m==='wait'?'wait':(sel==='both'&&!(st.will&&st.kat))?(st.will?'will':'kat'):sel;const r=stealthStep(st,t,who,m==='wait'?'u':m);
    if(r.result==='blocked'){sfx.oops();ui('That way is blocked.');return}
    point(null);sfx.tap();
    if(r.result==='seen'){busy=true;st=r.st;t=r.t;draw();sfx.oops();S.fails.caught++;save();
      await talk([['collector','Pardon me. Have you seen a memory? About this big? Smells like breakfast?'],r.by==='will'?['will',pick(['I am a waiter. This is a waiter costume. I am waiting.','No sir. I have never seen breakfast in my life.'])]:['kat',pick(['Never heard of breakfast.','I think it went that way.'])]]);
      if(!S.relaxed){await say('narr','You slip back into the crowd and start again from the doors.');st={will:[...LV.start.will],kat:[...LV.start.kat]};t=0;sel='both'}
      else{await say('narr','Relaxed mode: the Collector shrugs and wanders off.');t++}
      busy=false;draw();ui();return}
    st=r.st;t=r.t;
    if(!st.will&&sel==='will')sel='kat';if(!st.kat&&sel==='kat')sel='will';if((!st.will||!st.kat)&&sel==='both')sel=st.will?'will':'kat';
    draw();
    if(r.result==='win'){busy=true;sfx.win();doneRes();return}
    if((!st.will)!==(!st.kat)&&!this_said){this_said=true;busy=true;await say(st.will?'kat':'will',st.will?'I am in. Your turn. Time it right.':'I made it! Come on, you can do this!');busy=false}
    ui()};
  let this_said=false;
  window.addEventListener('keydown',kh);function kh(e){if(mode!=='ch1'||!document.querySelector('.dpad'))return;const k={ArrowUp:'u',ArrowDown:'d',ArrowLeft:'l',ArrowRight:'r',w:'wait',W:'wait'}[e.key];if(k){e.preventDefault();move(k)}}
  ui();if(firstTime('dpad'))requestAnimationFrame(()=>point(PANEL.querySelector('[data-m="u"]')));
  loop={stop:false,api:{state:()=>({st,t}),move},cleanup:()=>window.removeEventListener('keydown',kh)};
  await finished;window.removeEventListener('keydown',kh);setHint(null);
  await talk([['kat','We are through.'],['will','We should dance in more vaults.']]);moment('dance');await fade();
}
async function vault(){
  setTitle('The Black Flamingo','Room 1662');playMusic('museum');
  const draw=(c='')=>stage(vaultBG()+curatorFig(180,430,1.05,c)+`<g transform="translate(228 330)" class="bob"><rect x="-12" y="-34" width="24" height="34" rx="6" fill="#ffffff33" stroke="#fff" stroke-width="2"/><circle cy="-16" r="8" fill="#ffb21c" class="glow"/></g>`+chibi('will',{x:60,y:450,s:.85,outfit:S.outfit.will})+chibi('kat',{x:110,y:450,s:.85,outfit:S.outfit.kat}));
  draw();
  await talk([['narr','Room 1662. A round steel vault, lined with glowing jars. Every jar is somebody\'s small, perfect moment.'],['curator','Ah. The owners of the eggs.'],['curator','I have the crown jewels of eleven empires. A clock that runs on starlight. The first idea anyone ever had.'],['curator','And you came all this way for... a Tuesday breakfast. Market value: zero.'],['kat','He made those eggs for me while doing a terrible French chef impression.'],['will','It was a GOOD impression.'],['kat','It was not.'],['curator','Then why would anyone want it back?']]);
  const r=await choose('What does Kat say?',[{t:'"Because it was ours."',v:'ours',c:'t'},{t:'"You would not understand."',v:'nope',c:'n'},{t:'"Because he burned the first two."',v:'burn',c:'p'}]);S.kreply=r;save();
  if(r==='ours')await talk([['kat','Because it was ours. That is the whole value.'],['curator','Ours. Hm. That is not a currency I recognize.']]);
  else if(r==='nope')await talk([['kat','You would not understand. Not yet.'],['curator','Yet? I understand everything. I have a catalogue.']]);
  else await talk([['kat','Because he burned the first two, and served me the third like it was a Michelin star.'],['will','In my defense, the first two were practice eggs.'],['curator','You value... the failures, too? Extraordinary.']]);
  draw('wig');
  await talk([['curator','Very well. Take it. If you can catch it.'],['narr','He taps the jar. It zips into a brass pipe and disappears, down toward the hotel lagoon.'],['curator','Oh, and the vault is about to flood. You will never make it out of here.'],['kat','We got us.']]);
  egg('wegotus');moment('curator');
  await talk([['curator','"We got us." Curious. I will be adding that to my notes.'],['curator','There are other doors in this hotel. And I have other memories. Find me later.'],['narr','He bows, steps backward into a painting, and is gone.'],['will','Okay, I hate that he said our line.'],['kat','There is a submarine behind that hatch.'],['will','THERE IS A WHAT.']]);
  await fade();
}
async function submarine(){
  setTitle('The Black Flamingo','The Lagoon');playMusic('sub');egg('rocket');
  stage(`${DEFS}<rect width="360" height="480" fill="url(#gSea)"/><g transform="translate(180 260) scale(3)">${subSVG()}</g>`);
  await talk([['narr','A brass two-seater submarine named the Rocket Horse. There is a horse on the front. It is wearing goggles.'],['will','I have never loved anything more. Except you. And those eggs.'],['kat','I will navigate. You steer.'],['will','Copy that, Captain.']]);
  const LANES=[90,180,270],dur=S.relaxed?24:26,speed=S.relaxed?150:210;
  let streak=0,lane=1,x=LANES[1],tm=0,objs=[],spawnT=0,inv=0,frags=0,bumps=0,quip='Collect the glowing breakfast bits. Dodge everything else.';
  const sim={tick(dt){tm+=dt;spawnT-=dt;inv=Math.max(0,inv-dt);x+=(LANES[lane]-x)*Math.min(1,dt*14);
      if(spawnT<=0&&tm<dur-2.5){spawnT=S.relaxed?1.1:.85;const free=Math.floor(Math.random()*3);for(let l=0;l<3;l++){if(l===free)continue;if(Math.random()<.55)objs.push({l,y:-30,k:pick(['coral','jelly','anchor','eel'])})}if(Math.random()<.8)objs.push({l:free,y:-60,k:'frag'})}
      objs.forEach(o=>o.y+=speed*dt);
      objs=objs.filter(o=>{if(o.y>520)return false;if(o.l===lane&&Math.abs(o.y-392)<30){if(o.k==='frag'){frags++;streak++;sfx.coin();floatText(streak>=3?`Combo x${streak}!`:'+1',LANES[lane],350,streak>=3?'#ffc23c':null);return false}if(inv<=0){streak=0;bumps++;mood('#stage','shake',350);inv=.9;sfx.bonk();quip=pick(['Bonk! That coral came out of nowhere.','Are jellyfish allowed to be that rude?','I meant to do that. That was a scouting bump.','The horse is fine. The horse is a professional.','Small bump! Tiny! Barely a bump!']);return false}}return true});
      return tm>=dur},
    get done(){return tm>=dur},lane:i=>{lane=Math.max(0,Math.min(2,i))},left:()=>{lane=Math.max(0,lane-1);sfx.tap()},right:()=>{lane=Math.min(2,lane+1);sfx.tap()},stats:()=>({frags,bumps,tm})};
  const draw=()=>{const off=(tm*speed)%60;let g=`${DEFS}<rect width="360" height="480" fill="url(#gSea)"/>`;
    for(let i=-1;i<9;i++){g+=`<path d="M0 ${i*60+off}h28M332 ${i*60+off}h28" stroke="#5fd3e8" stroke-width="4" opacity=".35"/>`}
    g+=`<rect x="0" y="0" width="34" height="480" fill="#04324a"/><rect x="326" y="0" width="34" height="480" fill="#04324a"/><path d="M135 0v480M225 0v480" stroke="#ffffff14" stroke-width="2" stroke-dasharray="10 14"/>`;
    objs.forEach(o=>{const ox=LANES[o.l];if(o.k==='frag')g+=`<g transform="translate(${ox} ${o.y})"><circle r="16" fill="#ffb21c" opacity=".3" class="glow"/><ellipse rx="12" ry="9" fill="#fff"/><circle r="5" fill="#ffb21c"/></g>`;
      else if(o.k==='coral')g+=`<g transform="translate(${ox} ${o.y})"><path d="M-18 18q0-20 6-26M0 18q0-30 2-36M16 18q2-16-4-28" stroke="#ff7c8f" stroke-width="7" fill="none" stroke-linecap="round"/></g>`;
      else if(o.k==='jelly')g+=`<g transform="translate(${ox} ${o.y})"><path d="M-18 0a18 16 0 0 1 36 0Z" fill="#d7a6ff"/><path d="M-12 0q-4 10 0 20M0 0q4 12 0 22M12 0q-4 10 0 20" stroke="#d7a6ff" stroke-width="3" fill="none"/><circle cx="-6" cy="-6" r="2" fill="#2b1a3d"/><circle cx="6" cy="-6" r="2" fill="#2b1a3d"/></g>`;
      else if(o.k==='anchor')g+=`<g transform="translate(${ox} ${o.y})"><path d="M0-22v40M-16 8q16 20 32 0M-8-14h16" stroke="#9aa3bd" stroke-width="6" fill="none" stroke-linecap="round"/></g>`;
      else g+=`<g transform="translate(${ox} ${o.y})"><path d="M-24 0q12-14 24 0t24 0" stroke="#4fe08a" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="22" cy="-3" r="2.5" fill="#111"/></g>`});
    g+=`<g transform="translate(${x} 392)" opacity="${inv>0&&Math.floor(inv*10)%2?'.45':'1'}"><g transform="rotate(-90) scale(1.25)">${subSVG()}</g></g>`;
    g+=`<g transform="translate(180 22)"><rect x="-64" y="-14" width="128" height="26" rx="13" fill="#00000055"/><text y="5" text-anchor="middle" font-size="14" fill="#fff" font-weight="700">${Math.max(0,Math.ceil(dur-tm))}s to the dock</text></g>`;
    stage(g)};
  const ui=()=>panel(`<div class="hintline" id="quip">${esc(quip)}</div><div class="row"><button class="btn t" id="lb" aria-label="Steer left" style="min-height:70px;font-size:28px">◀</button><div style="flex:.7;display:grid;place-items:center;color:#fff;text-align:center;line-height:1.1"><div style="font-size:30px;font-weight:700" id="fr">${frags}</div><div style="font-size:13px">breakfast bits</div></div><button class="btn t" id="rb" aria-label="Steer right" style="min-height:70px;font-size:28px">▶</button></div>`);
  await talk([['kat','Tap left and right to steer. Or swipe. Or use the arrow keys, if you are fancy.']]);
  goal('Catch the breakfast bits, dodge the rest');ui();$('lb').onclick=sim.left;$('rb').onclick=sim.right;
  let sx=null;const ts=e=>{sx=(e.touches?e.touches[0]:e).clientX};const te=e=>{if(sx===null)return;const ex=(e.changedTouches?e.changedTouches[0]:e).clientX,d=ex-sx;if(Math.abs(d)>24)(d<0?sim.left:sim.right)();else{const r=STAGE.getBoundingClientRect();(ex<r.left+r.width/2?sim.left:sim.right)()}sx=null};
  STAGE.addEventListener('pointerdown',ts);STAGE.addEventListener('pointerup',te);
  const kh=e=>{if(e.key==='ArrowLeft'){e.preventDefault();sim.left()}if(e.key==='ArrowRight'){e.preventDefault();sim.right()}};window.addEventListener('keydown',kh);
  const tok=sceneToken;
  await new Promise(res=>{const L={stop:false,sim,cleanup:()=>{STAGE.removeEventListener('pointerdown',ts);STAGE.removeEventListener('pointerup',te);window.removeEventListener('keydown',kh)}};loop=L;let last=null,lastQ='';
    const fr=now=>{if(L.stop||!alive(tok))return;if(last===null)last=now;let dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now;if(TEST)dt=.05;const fin=sim.tick(dt);draw();
      const f=$('fr');if(f)f.textContent=frags;const q=$('quip');if(q&&quip!==lastQ){q.textContent=quip;lastQ=quip}
      if(fin){res();return}requestAnimationFrame(fr)};requestAnimationFrame(fr)});
  STAGE.removeEventListener('pointerdown',ts);STAGE.removeEventListener('pointerup',te);window.removeEventListener('keydown',kh);loop=null;
  S.fails.bumps+=bumps;S.frags=Math.max(S.frags,frags);save();
  await talk([['narr',`The jar bobs up ahead, glowing like a tiny sunrise. You collected ${frags} breakfast bits${bumps?`, and bumped into ${bumps} things`:', without a single bump'}.`],bumps>=4?['kat','We hit everything in this lagoon.']:['kat','Smooth. I am impressed.'],['will',bumps>=4?'We made friends with everything in this lagoon.':'The horse and I are one.']]);
  moment('sub');await landing();
}
function subSVG(){return `<ellipse cx="0" cy="0" rx="26" ry="13" fill="#ffc23c" stroke="#c98c00" stroke-width="2"/><rect x="-8" y="-22" width="16" height="12" rx="3" fill="#ffc23c" stroke="#c98c00" stroke-width="2"/><circle cx="-9" cy="0" r="5" fill="#bfe9f5" stroke="#c98c00" stroke-width="1.5"/><circle cx="7" cy="0" r="5" fill="#bfe9f5" stroke="#c98c00" stroke-width="1.5"/><path d="M-26 0l-9-8v16Z" fill="#ff4f9a"/><g transform="translate(24 -4)"><path d="M0 0q8-14 14-6q2 6-4 8l-10 2Z" fill="#a0522d"/><path d="M6-10l4-6 2 6" fill="#6b3218"/><circle cx="10" cy="-6" r="3" fill="#bfe9f5" stroke="#333" stroke-width="1"/></g>`}
async function landing(){
  setTitle('The Black Flamingo','Landing');
  await talk([['will','Okay. Parking. I have a complicated history with parking.'],['kat','Move over. I am landing this submarine.']]);
  let tm=0,x=180,landed=false;const sp=S.relaxed?1.3:1.9;
  const draw=()=>stage(`${DEFS}<rect width="360" height="480" fill="url(#gSea)"/><rect x="0" y="360" width="360" height="120" fill="#7a5a36"/><path d="M0 360h360" stroke="#5a3e22" stroke-width="5"/><rect x="150" y="346" width="60" height="16" fill="#ffc23c"/><text x="180" y="400" text-anchor="middle" font-size="16" fill="#fff" font-weight="700">LAND HERE</text><path d="M180 300v40" stroke="#ffffff55" stroke-width="3" stroke-dasharray="6 6"/><g transform="translate(${x} 320) scale(1.6)">${subSVG()}</g>`);
  panel(`<div class="hintline">Tap when the Rocket Horse is right over the yellow dock.</div><button class="btn y" id="land" style="width:100%;min-height:68px">Land it, Kat!</button>`);
  if(firstTime('land'))point($('land'));
  const tok=sceneToken;
  const q=await new Promise(res=>{const L={stop:false,press:null};loop=L;let last=null;
    const press=()=>{if(landed)return;landed=true;const d=Math.abs(x-180),k=S.relaxed?1.8:1;res(d<18*k?'perfect':d<50*k?'good':'rough')};L.press=press;$('land').onclick=press;
    const fr=now=>{if(L.stop||!alive(tok)||landed)return;if(last===null)last=now;const dt=TEST?.05:Math.max(0,Math.min(.05,(now-last)/1000));last=now;tm+=dt;x=180+125*Math.sin(tm*sp);draw();requestAnimationFrame(fr)};requestAnimationFrame(fr)});
  loop=null;point(null);x=q==='perfect'?180:q==='good'?(x>180?200:160):x;draw();S.landing=q;save();sfx.win();egg('landing');
  if(q==='perfect')await talk([['narr','Clunk. Dead center.'],['will','Textbook. Absolutely textbook. I am going to tell everyone about this.'],['kat','You are going to tell everyone you watched.']]);
  else if(q==='good')await talk([['narr','Clunk. Close enough to count.'],['kat','Graceful. Mostly.'],['will','More graceful than my parallel parking, and I have a poster about that.']]);
  else await talk([['narr','CLUNK. The Rocket Horse is technically on the dock. Diagonally.'],['will','We are... technically parked.'],['kat','Technically is the best kind of parked.']]);
  moment('landing',q==='perfect'?'Dead center. Textbook.':q==='good'?'Close enough to count.':'Technically parked. Diagonally.');
  await fade();
}
async function breakfast(final){
  setTitle(final?'The Porch Light':'The Black Flamingo',final?'The Kitchen':'The Recovered Memory');playMusic('home');
  egg('otterwatch');
  let done=0,flipped=false,busy=false;const rate=S.relaxed?13:18,lo=S.relaxed?48:55,hi=S.relaxed?80:75;
  const eggSVG=()=>{const c=done<lo?'#ffb21c':done<=hi?'#ffa500':'#e6c37a';const wc=done<20?'#ffffffcc':'#fff';return `<g transform="translate(0 -4)"><path d="M-34 0q-4-18 18-20q16-10 30 0q22 0 20 16q4 16-22 18q-20 8-34-2q-16-2-12-12Z" fill="${wc}"/><circle cx="2" cy="-4" r="11" fill="${c}"/><circle cx="-2" cy="-8" r="3" fill="#fff" opacity=".6"/></g>`};
  const draw=(extra='')=>stage(kitchenBG({egg:eggSVG(),extra:extra+chibi('will',{x:84,y:470,s:.9,outfit:final?'casual':S.outfit.will})+chibi('kat',{x:300,y:470,s:.9,outfit:final?'casual':S.outfit.kat})}));
  draw();
  if(!final)await talk([['narr','The jar opens. The memory unfolds around you: a warm kitchen, early light, a pan already hot.'],['narr','A Tuesday. Breakfast. Eggs over medium.'],['otter','OtterWatch Command, online. We monitor all breakfasts in this household.'],['will','We have otters now?'],['kat','We have always had otters. Make my eggs.']]);
  else await talk([['otter','OtterWatch Command, back on duty. Breakfast for Her Majesty is a go.'],['kat','Over medium, please.'],['will','Oui, madame. Your chef is honored.']]);
  goal('Flip the egg at exactly medium');
  hints(['Watch the bar fill up. Tap <b>Flip!</b> while the marker is inside the gold MEDIUM zone.','Too early is runny. Too late is over-hard. The gold zone is just right.']);
  const ui=(m)=>{panel(`<div class="hintline" id="eq">${m||'Tap Flip! when the marker is in the gold zone.'}</div><div style="position:relative;height:30px;border-radius:15px;background:#ffffff22;overflow:hidden;margin-bottom:10px"><div style="position:absolute;left:${lo}%;width:${hi-lo}%;top:0;bottom:0;background:#ffc23c"></div><div style="position:absolute;left:${lo}%;width:${hi-lo}%;top:6px;text-align:center;font-size:13px;font-weight:700;color:#2b1a3d">MEDIUM</div><div id="mk" style="position:absolute;top:0;bottom:0;width:6px;margin-left:-3px;background:#fff;box-shadow:0 0 0 2px #2b1a3d;left:0"></div></div><button class="btn p" id="flip" style="width:100%;min-height:64px">Flip!</button>`);$('flip').onclick=()=>L.flip()};
  const tok=sceneToken;const L={stop:false};loop=L;
  const result=await new Promise(res=>{
    L.flip=async()=>{if(busy||flipped)return;flipped=true;busy=true;
      if(done>=lo&&done<=hi){sfx.win();draw();floatText('PERFECT!',180,200,'#ffc23c');confetti(30);busy=false;res(true);return}
      S.fails.eggs++;save();sfx.oops();await say('otter',done<lo?'Abort! Abort! Runny egg detected. Deploying a fresh egg.':'Egg is over-hard. OtterWatch is disappointed but not surprised. Fresh egg incoming.');
      done=0;flipped=false;busy=false;ui();draw();run()};
    L.peek=()=>({done,lo,hi});L.set=v=>{done=v};
    let last=null;const run=()=>{last=null;requestAnimationFrame(fr)};
    const fr=now=>{if(L.stop||!alive(tok)||flipped)return;if(last===null)last=now;const dt=TEST?.05:Math.max(0,Math.min(.05,(now-last)/1000));last=now;done+=rate*dt;
      if(done>=100){done=100;flipped=true;(async()=>{busy=true;sfx.oops();S.fails.eggs++;save();await say('otter','The egg went over-hard while you were admiring it. Fresh egg incoming.');done=0;flipped=false;busy=false;ui();draw();run()})();return}
      const mk=$('mk');if(mk)mk.style.left=done+'%';if(Math.floor(done)%6===0)draw();requestAnimationFrame(fr)};
    ui();if(firstTime('flip'))point($('flip'));run()});
  loop=null;point(null);setHint(null);
  draw(`<g transform="translate(180 200)" class="bob"><text text-anchor="middle" font-size="18" font-weight="700" fill="#2b1a3d">PERFECT</text></g>`);
  if(!final){await talk([['otter','Egg is GO. Repeat, egg is GO. Over medium confirmed.'],['kat','Eggs over medium. Correct.'],['will','Merci, merci. The chef bows.'],['kat','The chef should stop doing the accent.'],['will','The chef will not.']]);moment('eggs')}
  else{await talk([['kat','Perfect again.'],['will','Breakfast for Her Majesty, served.']]);moment('kitchen')}
  await fade();
}
async function finale(){
  setTitle('The Porch Light','Home');playMusic('home');
  stage(porchBG({star:true})+chibi('will',{x:110,y:300,s:.95,outfit:'casual',cls:'happy'})+chibi('kat',{x:170,y:300,s:.95,outfit:'casual',cls:'happy'}));
  await talk([['narr','The glowing door lets you out exactly where you started. The Porch Light. Same Tuesday. Same couch.'],['will','Did we just do a whole spy mission and get home in time for nothing?'],['kat','We did. And I want my nothing now.'],['will','Still?'],['kat','Still.']]);
  stage(`${DEFS}<rect width="360" height="480" fill="#1a1e2c"/>${curatorFig(180,420,1.1)}<rect x="40" y="60" width="280" height="200" rx="6" fill="url(#gGold)"/><rect x="52" y="72" width="256" height="176" fill="#2a3044"/><text x="180" y="168" text-anchor="middle" font-size="15" fill="#9aa3bd">(an empty frame)</text>`);
  await talk([['narr','Somewhere outside of time, the Curator stands in front of an empty frame.'],['curator','Eggs. Over medium. Why can I not stop thinking about it?'],['curator','No matter. There are other doors. Other memories. And they will come for every one of them.'],['curator','...I am almost looking forward to it.']]);
  const p=posterData();if(!S.posters.some(x=>x.ch===1)){p.ch=1;S.posters.push(p)}save();
  modal(`<div class="kick">Museum of Us · new exhibit</div><h2>A ridiculous movie poster</h2>${posterSVG(S.posters.find(x=>x.ch===1)||p)}<p>Every adventure makes a poster. This one now hangs in the Museum of Us.</p><button class="btn g" id="mOk">Wonderful</button>`);
  await new Promise(r=>$('mOk').onclick=()=>{closeModal();r()});
  S.ch1.done=true;S.ch1.beat=0;save();moment('home');
  confetti(80);
  modal(`<div class="kick">Chapter 1 complete</div><h2>The Black Flamingo</h2><img class="photo" src="img/us.jpg" alt="Kat and Will"><p>The eggs are home. The Porch Light is open, the Museum of Us has its first wing, and there is a whole hallway of new doors to explore.</p><button class="btn g" id="mOk">Go home to the Porch Light</button>`);
  await new Promise(r=>$('mOk').onclick=()=>{closeModal();r()});
}
const CH1=[prologue,wardrobe,lobby,elevator,bar,ballroom,vault,submarine,breakfast,finale];
const BEATNAMES=['Prologue','The Wardrobe','The Lobby','The Elevator','The Flamingo Bar','The Ballroom','Room 1662','The Lagoon','The Recovered Memory','Home'];
async function runCh1(from){leave();mode='ch1';const tok=sceneToken;
  for(let i=from;i<CH1.length;i++){if(!alive(tok))return;S.ch1.beat=i;save();await CH1[i]();if(!alive(tok))return}
  if(alive(tok)){if(returnTo==='map'){returnTo=null;m3Map()}else hub(true)}}
