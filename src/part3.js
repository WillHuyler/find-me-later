/* ================= UI ================= */
let hintFn=null,tapResolver=null,sceneToken=0,mode='title';
function setTitle(a,b){$('tTitle').textContent=a;$('tSub').textContent=b||'';goal(null)}
function stage(svg){STAGE.innerHTML=svg+`<g pointer-events="none">${shadowsFor(svg)}</g>`;point(null);if(speaker)markSpeaker(speaker)}
function shadowsFor(){return ''}
const AMBI={home:{bd:'linear-gradient(#ffcf9a,#c77a52)',glow:'rgba(255,214,140,.28)',mc:'#fff1c2',n:12,kind:'mote'},spy:{bd:'linear-gradient(#1a1226,#3a2252)',glow:'rgba(255,194,60,.2)',mc:'#ffd76a',n:14,kind:'mote'},
 sub:{bd:'linear-gradient(#0d6e8a,#062a45)',glow:'rgba(120,230,255,.2)',mc:'#dff8ff',n:14,kind:'bub'},couch:{bd:'linear-gradient(#5b2a6e,#2b1a3d)',glow:'rgba(255,170,200,.22)',mc:'#fff4a8',n:16,kind:'mote'},
 museum:{bd:'linear-gradient(#f6ecdc,#b8925a)',glow:'rgba(255,240,200,.25)',mc:'#ffffff',n:10,kind:'mote'}};
let ambiNow=null;
function ambience(th){const a=AMBI[th]||AMBI.home;if(ambiNow===th)return;ambiNow=th;const w=$('stageWrap');w.style.setProperty('--bd',a.bd);w.style.setProperty('--glow',a.glow);
  const m=$('motes');if(!m)return;m.innerHTML='';if(TEST)return;for(let i=0;i<a.n;i++){const d=document.createElement('div');d.className='mote'+(a.kind==='bub'?' bub':'');const sz=a.kind==='bub'?R(6,14):R(3,6);
    d.style.cssText=`left:${R(2,98)}%;top:${R(30,100)}%;width:${sz}px;height:${sz}px;--mc:${a.mc};--dx:${R(-40,40)|0}px;--dy:${-R(120,260)|0}px;animation-duration:${R(6,12).toFixed(1)}s;animation-delay:-${R(0,10).toFixed(1)}s`;m.appendChild(d)}}
function enter(){const s=STAGE;s.classList.remove('enter');void s.getBoundingClientRect();s.classList.add('enter');setTimeout(()=>s.classList.remove('enter'),750)}
let speaker=null;
function markSpeaker(w){speaker=w;STAGE.querySelectorAll('.chibi').forEach(c=>{const me=c.dataset.who;c.classList.toggle('talking',me===w);c.classList.toggle('dim',(w==='kat'||w==='will')&&(me==='kat'||me==='will')&&me!==w)})}
function goal(t){const g=$('goal');if(!g)return;if(!t){g.classList.add('hide');return}g.textContent=t;g.classList.remove('hide')}
let idleT=null;function idleNudge(){clearTimeout(idleT);STAGE.classList.remove('nudge');idleT=setTimeout(()=>{if(hotHandler&&!tapResolver)STAGE.classList.add('nudge')},7000)}
document.addEventListener('pointerdown',e=>{idleNudge();if(TEST)return;const fx=$('fx');const cols=['#ffc23c','#ff4f9a','#1fc8b8','#fff'];for(let i=0;i<7;i++){const d=document.createElement('div');d.className='spark';d.style.background=pick(cols);d.style.left=(e.clientX-4)+'px';d.style.top=(e.clientY-4)+'px';fx.appendChild(d);
  const a=Math.random()*Math.PI*2,r=R(18,42);d.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${Math.cos(a)*r}px,${Math.sin(a)*r}px) scale(.2)`,opacity:0}],{duration:R(380,600),easing:'cubic-bezier(.2,.8,.4,1)'}).onfinish=()=>d.remove()}
  if(e.target.closest('button,[data-hot]')){try{navigator.vibrate&&navigator.vibrate(8)}catch(_){}}},true);
function floatText(t,sx,sy,col){if(TEST)return;const m=STAGE.getScreenCTM();if(!m)return;const p=STAGE.createSVGPoint();p.x=sx;p.y=sy;const q=p.matrixTransform(m);const d=document.createElement('div');d.className='ftxt';d.textContent=t;if(col)d.style.color=col;d.style.left=q.x+'px';d.style.top=q.y+'px';$('fx').appendChild(d);
  d.animate([{transform:'translate(-50%,-50%) scale(.5)',opacity:0},{transform:'translate(-50%,-90%) scale(1.15)',opacity:1,offset:.25},{transform:'translate(-50%,-220%) scale(1)',opacity:0}],{duration:900,easing:'ease-out'}).onfinish=()=>d.remove()}
function panel(html){PANEL.innerHTML=html;fitPanel();return PANEL}
/* at most four buttons in a row along the bottom; the rest go into a More menu (the buttons are moved, not copied, so their handlers still work) */
function fitPanel(){const rows=[...PANEL.querySelectorAll('.row')];rows.forEach(r=>{const bs=[...r.children].filter(b=>b.tagName==='BUTTON'&&!b.classList.contains('m3b')&&b.style.display!=='none');if(bs.length<=4||r.querySelector('.m3b'))return;
  const extra=bs.slice(3);const more=document.createElement('button');more.className='btn w pmore';more.type='button';more.innerHTML='More <span aria-hidden="true">▾</span>';more.setAttribute('aria-expanded','false');
  const sheet=document.createElement('div');sheet.className='psheet';sheet.setAttribute('role','menu');extra.forEach(b=>{b.setAttribute('role','menuitem');sheet.appendChild(b)});r.appendChild(more);PANEL.appendChild(sheet);
  const close=()=>{sheet.classList.remove('on');more.setAttribute('aria-expanded','false')};more.onclick=e=>{e.stopPropagation();const on=!sheet.classList.contains('on');sheet.classList.toggle('on',on);more.setAttribute('aria-expanded',String(on))};
  sheet.addEventListener('click',()=>setTimeout(close,0));document.addEventListener('pointerdown',e=>{if(!sheet.contains(e.target)&&e.target!==more)close()},{capture:true})})}
function setHint(fn){hintFn=fn;$('bHint').classList.toggle('hide',!fn)}
function point(el){const h=$('hand');if(!el){h.classList.remove('on');return}const r=el.getBoundingClientRect();if(!r.width&&!r.height){h.classList.remove('on');return}h.style.left=(r.left+r.width*.55)+'px';h.style.top=(r.top+r.height*.55)+'px';h.classList.add('on')}
function hotEl(id){return STAGE.querySelector(`[data-hot="${id}"]`)}
function avatarHTML(w){const d=WHO[w];if(!d)return '';return d.img?`<div class="av" style="background-image:url('${d.img}')"></div>`:`<div class="av">${d.svg}</div>`}
const MORE=`<svg class="more" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" stroke="#ff4f9a" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
// say: show a line, resolve on tap
function say(who,text){return new Promise(res=>{
  const narr=who==='narr';const d=WHO[who]||{n:''};
  markSpeaker(who);
  panel(`<div class="talk${narr?' narr':''}" id="talk" role="button" tabindex="0" aria-label="Continue">${narr?'':avatarHTML(who)}<div style="flex:1"><div class="who">${esc(d.n)}</div><div class="tx" id="tx"></div></div>${MORE}${talkLeft>1?`<button class="skip" id="skipB" aria-label="Skip this conversation">Skip ▸▸</button>`:''}</div>`);
  const tx=$('tx'),full=text;let i=0,done=false,timer=null;
  const finish=()=>{done=true;clearInterval(timer);tx.textContent=full};
  if(TEST||skipping)finish();else{timer=setInterval(()=>{i+=2;if(i>=full.length)finish();else{tx.textContent=full.slice(0,i);if(i%6===0&&S.sfx&&who!=='narr')tone(who==='kat'?880:who==='will'?520:680,.03,'sine',.012)}},16)}
  const go=()=>{if(!done){finish();return}sfx.tap();tapResolver=null;markSpeaker(null);res()};
  tapResolver=go;$('talk').addEventListener('click',go);
  const sb=$('skipB');if(sb)sb.addEventListener('click',e=>{e.stopPropagation();skipping=true;finish();go()});
  if(skipping){setTimeout(go,0)}
})}
let talkLeft=0,skipping=false;
async function talk(lines){skipping=false;for(let i=0;i<lines.length;i++){talkLeft=lines.length-i;await say(lines[i][0],lines[i][1])}talkLeft=0;skipping=false}
function choose(q,opts){skipping=false;markSpeaker(null);return new Promise(res=>{
  panel(`<div class="choices">${q?`<div class="q">${esc(q)}</div>`:''}${opts.map((o,i)=>`<button class="btn ${o.c||'w'}" data-i="${i}">${o.html||esc(o.t)}${o.s?`<small>${esc(o.s)}</small>`:''}</button>`).join('')}</div>`);
  PANEL.querySelectorAll('button[data-i]').forEach(b=>b.onclick=()=>{sfx.tap();res(opts[+b.dataset.i].v!==undefined?opts[+b.dataset.i].v:+b.dataset.i)});
})}
function toast(kind,text,icon){$('toastK').textContent=kind;$('toastT').textContent=text;$('toastIc').innerHTML=ICONS[icon]||ICONS.heart;const t=$('toast');t.classList.add('on');clearTimeout(toast.tm);toast.tm=setTimeout(()=>t.classList.remove('on'),2600*Math.max(TS,.01))}
function modal(html,cls){$('mcard').innerHTML=html;$('modal').classList.add('on');point(null);return $('mcard')}
function closeModal(){$('modal').classList.remove('on')}
$('modal').addEventListener('click',e=>{if(e.target.id==='modal')closeModal()});
async function curtain(kick,title,sub,ms=1900){$('ct').innerHTML=`${kick?`<b>${esc(kick)}</b>`:''}<span>${esc(title)}</span>${sub?`<small>${esc(sub)}</small>`:''}`;$('curtain').classList.add('on');await wait(ms);$('curtain').classList.remove('on');enter();await wait(350)}
async function fade(){ $('ct').innerHTML='';$('curtain').classList.add('on');await wait(380);$('curtain').classList.remove('on');enter()}
function confetti(n=60){if(TEST)return;const fx=$('fx'),cols=['#ff4f9a','#1fc8b8','#ffc23c','#8a45ff','#fff'];
  for(let i=0;i<n;i++){const d=document.createElement('div');d.className='conf';d.style.background=pick(cols);const x=R(10,90);d.style.left=x+'vw';d.style.top='-20px';fx.appendChild(d);
    d.animate([{transform:'translate(0,0) rotate(0)'},{transform:`translate(${R(-60,60)}px,${R(70,105)}vh) rotate(${R(200,900)}deg)`}],{duration:R(1400,2600),easing:'cubic-bezier(.2,.6,.4,1)'}).onfinish=()=>d.remove()}}
function hearts(x,y){if(TEST)return;const fx=$('fx');for(let i=0;i<6;i++){const d=document.createElement('div');d.innerHTML=ICONS.heart;d.style.cssText=`position:absolute;left:${x-12}px;top:${y-12}px;width:24px;height:24px`;fx.appendChild(d);
  d.animate([{transform:'translate(0,0) scale(.6)',opacity:1},{transform:`translate(${R(-50,50)}px,${R(-110,-60)}px) scale(1.1)`,opacity:0}],{duration:1100,easing:'ease-out'}).onfinish=()=>d.remove()}}
document.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&tapResolver&&!$('modal').classList.contains('on')){e.preventDefault();tapResolver()}});

/* ================= Shared Moments + Easter eggs ================= */
const MOMENTS={
 invite:{t:'The Invitation',c:'A black wax flamingo on a Tuesday night. "Find me later."',i:'letter'},
 dressed:{t:'Dressed for Trouble',c:'1946 dress code. Nailed it.',i:'dress'},
 code:{t:'Three Words, Eight Letters',c:'She solved it in three seconds. He was still talking.',i:'key'},
 cocktail:{t:'The Secret Cocktail',c:'Two halves of one recipe. Obviously.',i:'glass'},
 dance:{t:'Hidden in Plain Sight',c:'The safest place in the ballroom was right next to each other.',i:'dance'},
 curator:{t:'Meet the Curator',c:'He collects everything. He understands nothing. Yet.',i:'monocle'},
 sub:{t:'Rocket Horse, Full Speed',c:'A brass submarine, a borrowed memory, and one very loud co-pilot.',i:'sub'},
 landing:{t:'Landing Submarines',c:'Kat took the controls. Of course she did.',i:'anchor'},
 eggs:{t:'Eggs Over Medium',c:'One Tuesday breakfast. Worth more than eleven empires.',i:'egg'},
 home:{t:'Back to the Porch Light',c:'Every adventure ends up here, and that is the best part.',i:'home'},
 couch:{t:'Absolutely Nothing, Together',c:'No plans. No goals. Two cups and the dogs. Perfect.',i:'couch'},
 song:{t:'A Song for You',c:'He picked one for her. She picked one for him. Both were right.',i:'note'},
 dogs:{t:'Dog Pile',c:'Both dogs, both laps, zero chance of getting up.',i:'paw'},
 kitchen:{t:'Breakfast for Her Majesty',c:'Cooked under the watchful eyes of OtterWatch Command.',i:'egg'},
 accords:{t:'The Butter Accords',c:'Four seats, three rules, one very precise diplomat.',i:'crown'},
 playbook:{t:'The Food-Retrieval Playbook',c:'She called the plays. He ran them. He also bought a trophy.',i:'star'},
 pants:{t:'The Eating Pants',c:'Found on the wardrobe, crown and all, just in time for the feast.',i:'dress'},
 katamisu2:{t:'Kat-amisu, Made Together',c:'Dip, cream, dip, cream, cocoa. A dessert team.',i:'heart'},
 feast:{t:'The Royal Feast',c:'Pancakes beside waffles, and a Curator who asked for seconds.',i:'egg'},
 roadstart:{t:'The Open Road',c:'A turquoise convertible, a playlist, and no plan at all.',i:'note'},
 anticipate:{t:'Anticipating Each Other',c:'He ordered her eggs before she said a word. Over medium.',i:'egg'},
 sunset:{t:'The Scenic Overlook',c:'Nobody said anything for a while. Nobody needed to.',i:'heart'},
 cowfield:{t:'The Best Wrong Turn',c:'Surrounded by very fluffy, very judgmental cows.',i:'paw'},
 longdrive:{t:'The Long Drive',c:'Nine hours to a closed sign. Worth every mile.',i:'home'},
 laugh:{t:'Operation: Make Kat Laugh',c:'The kind of laugh where you have to sit down. Operation successful.',i:'star'},
 ballet:{t:'The Royal Ballet',c:'Enthusiasm greatly exceeded technique. Five stars.',i:'dance'},
 rabbits:{t:'The Royal Rabbit Count',c:'Seven rabbits, counted. One was in a cloud.',i:'paw'},
 coronation:{t:'The Queen of the Couch, Crowned',c:'And the Curator laughed for the very first time.',i:'crown'},
 fixall:{t:'One Tiny Fix (Actually Not Tiny)',c:'Every plank, every screw, every toolbox. Ninety minutes well spent.',i:'key'},
 rollall:{t:'Flamingo Roll Champions',c:'Nine balls, three rounds, one very loud victory dance.',i:'star'},
 pourall:{t:'Last Call',c:'They beat the whole Game Room, then went to bed. Still. Always.',i:'glass'}
};
const MORDER=Object.keys(MOMENTS);
const EGGS={
 envelope:{t:'Find me later',c:'The very first words of the adventure, sealed in black wax.'},
 otter:{t:'Princess Otter',c:'Her Serene Highness, painted in oils, Royal Court in Exile.'},
 cow:{t:'The Highland Cow',c:'A dignified portrait that moos when admired.'},
 rabbit:{t:'Rabbits',c:'Tap the top hat enough times and the rabbits stop pretending.'},
 still:{t:'Still? Still! Always!!',c:'The neon sign in the lobby has opinions.'},
 nowork:{t:'No Working Today',c:'A door that leads somewhere much better than work.'},
 flamingo:{t:'Flamingos',c:'The lobby flamingo switches legs when nobody is looking.'},
 c831:{t:'831',c:'Three words, eight letters, one meaning.'},
 r1662:{t:'1662',c:'"That is the room, not the floor. Romantic, though."'},
 take90:{t:'Take a 90',c:'The elevator turned ninety degrees. Will made it a thing.'},
 docs:{t:"Doc's Standards",c:'The elevator passed inspection. Barely. Doc was very clear.'},
 butter:{t:'The Butter Accords',c:'Butter is not a cocktail ingredient. That is how the Accords began.'},
 katamisu:{t:'Kat-amisu',c:'The only dessert on the menu that is also a person.'},
 turquoise:{t:'Turquoise',c:'The obvious choice. The correct choice.'},
 sequins:{t:"Will's excessive enthusiasm",c:'He chose the sequins. He regrets nothing.'},
 crab:{t:'Ghost crabs',c:'Monsieur Pinch, bartender, sideways specialist.'},
 rocket:{t:'Rocket Horse',c:'A submarine with a horse on the front. Naturally.'},
 precise:{t:"Kat's devastatingly precise responses",c:'"Three. You were talking."'},
 wegotus:{t:'We got us',c:'Said in a vault, under pressure, and meant completely.'},
 queen:{t:'The Queen of the Couch',c:'Crowned with a throw pillow. Reigns indefinitely.'},
 bubble:{t:'Protect the bubble',c:'Notifications may knock. Nobody has to answer.'},
 concert:{t:'Morning concerts',c:'Will, a hairbrush microphone, and an audience of one.'},
 tinyfix:{t:'One tiny fix',c:'It will only take five minutes. (It will take all evening.)'},
 ailimit:{t:'The AI usage limit crisis',c:'Please try again in 4 hours. Kat would like a word.'},
 movies:{t:'Dramatic movie reactions',c:'Will is fine. Will is completely fine. Will needs a minute.'},
 pecan:{t:'National Pecan Pie Day',c:'Observed daily in the Culinary Kingdom, by royal decree.'},
 otterwatch:{t:'OtterWatch',c:'A crack team of otters who monitor breakfast at all times.'},
 landing:{t:'Landing submarines',c:'Harder than parking. Not by much.'},
 crisis:{t:'A five-star diplomatic crisis involving butter',c:'The Golden Butter Dish was under the bed.'},
 peachy:{t:'The Peachy Accords',c:'Not on today\'s agenda. Not on any agenda.'},
 playbook:{t:'The football food-retrieval playbook',c:'Twelve years in the making. Written last Tuesday.'},
 pants:{t:'The mysterious eating pants',c:'Stretchy, royal, and essential to any feast.'},
 dachshund:{t:'Dachshunds',c:'Sir Biscuit, on loan, technically on duty.'},
 pickles:{t:'Will and the pickles',c:'They have discussed the pickles.'},
 navigation:{t:'Terrible navigation decisions',c:'Left at the big tree. Or the medium tree.'},
 pecanbig:{t:"The World's Largest Pecan",c:'A plaque that just says "Why not?"'},
 terrapin:{t:'The Terrapin Lecture',c:'A turtle of nuance. There is always a quiz.'},
 shortcut:{t:"Will's shortcut",c:'It led to cows. It was perfect.'},
 crier:{t:'The dramatic town crier',c:'A highland cow in a cape who says everything three times.'},
 makelaugh:{t:'Operation: Make Kat Laugh',c:'He trained his entire life for this.'},
 ballet:{t:'Morning ballet',c:'Performed in the evening. Enthusiasm transcends time.'},
 hole831:{t:'831 in the middle',c:'The center hole of Flamingo Roll. The arcade knows.'},
 katamartini:{t:'The Kat-amisu Martini',c:'The fanciest drink at the bar. Nobody makes one by accident.'}
};
function moment(id,cap){if(S.moments[id])return false;S.moments[id]={at:Date.now(),c:cap||null};save();sfx.moment();confetti(36);toast('Shared Moment',MOMENTS[id].t,MOMENTS[id].i);return true}
function egg(id){if(S.eggs[id])return false;S.eggs[id]=Date.now();save();setTimeout(()=>{sfx.egg();toast('Private joke found',EGGS[id].t,'star')},S.moments&&$('toast').classList.contains('on')?1400*TS:0);return true}

/* ================= poster ================= */
function posterData(){const o=S.outfit,f=S.fails;let title='EGGS OVER MIDNIGHT',tag='One hotel outside time. One breakfast on the line.';
  if(o.will==='sequins'){title='SEQUINS AT MIDNIGHT';tag='He wore the sequins. The ballroom never recovered.'}
  else if(f.bumps>=5){title='BONK';tag='A submarine story. Mostly about walls.'}
  else if(f.caught>=2){title='SPOTTED (AGAIN)';tag='They were very bad at hiding. Very good at dancing.'}
  else if(S.landing==='perfect'){title='SHE LANDED IT';tag='He talked. She parked a submarine.'}
  return {title,tag,kat:S.outfit.kat||'turquoise',will:S.outfit.will||'tux',at:Date.now()}}
function posterSVG(p){const kc=OUT.kat[p.kat]||'#1fc8b8';return `<svg viewBox="0 0 200 300" class="poster" role="img" aria-label="Movie poster: ${esc(p.title)}"><defs><linearGradient id="pg${p.at}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a0f2e"/><stop offset="1" stop-color="#5b2a8c"/></linearGradient></defs>
  <rect width="200" height="300" fill="url(#pg${p.at})"/><circle cx="100" cy="118" r="70" fill="${kc}" opacity=".35"/><g transform="translate(100 112)"><path d="M-20 30Q-52 30-48 0Q-40-26 0-14Q36-2 28 22Q22 36-20 30Z" fill="none" stroke="#ff4f9a" stroke-width="5"/><path d="M24-6Q46-38 24-58" stroke="#ff4f9a" stroke-width="5" fill="none"/><circle cx="26" cy="-62" r="7" fill="#ff4f9a"/></g>
  ${chibi('will',{x:72,y:208,s:.82,outfit:p.will})}${chibi('kat',{x:128,y:208,s:.82,outfit:p.kat})}
  <text x="100" y="30" text-anchor="middle" font-size="9" fill="#ffc23c" letter-spacing="3" font-weight="700">KAT &amp; WILL IN</text>
  <text x="100" y="242" text-anchor="middle" font-size="${p.title.length>14?19:24}" fill="#fff" font-weight="700" letter-spacing="1">${esc(p.title)}</text>
  <text x="100" y="258" text-anchor="middle" font-size="7.5" fill="#e7d8ff">${esc(p.tag)}</text>
  <text x="100" y="282" text-anchor="middle" font-size="6.5" fill="#ffffffaa" letter-spacing="1">A BLACK FLAMINGO PICTURE · IN THEATERS NEVER</text></svg>`}
