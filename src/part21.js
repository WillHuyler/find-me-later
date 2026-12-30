/* ================= DOC'S STANDARDS: original brain teasers ================= */
const BRN=24,BRQ=5;
const BSH=['circle','square','triangle','star','heart','diamond'],BCOL=['#ff4f9a','#1fc8b8','#ffc23c','#7b4fd6','#36c75a','#ff7a3c'];
function shapeSVG(sh,col,n=1,size=54){const one=(cx,cy,r)=>{if(sh==='circle')return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${col}"/>`;if(sh==='square')return `<rect x="${cx-r}" y="${cy-r}" width="${2*r}" height="${2*r}" rx="${r*.2}" fill="${col}"/>`;if(sh==='triangle')return `<path d="M${cx} ${cy-r}L${cx+r} ${cy+r*.8}H${cx-r}Z" fill="${col}"/>`;
  if(sh==='diamond')return `<path d="M${cx} ${cy-r}L${cx+r} ${cy}L${cx} ${cy+r}L${cx-r} ${cy}Z" fill="${col}"/>`;if(sh==='heart')return `<path d="M${cx} ${cy+r*.9}C${cx-r*1.3} ${cy},${cx-r} ${cy-r},${cx} ${cy-r*.35}C${cx+r} ${cy-r},${cx+r*1.3} ${cy},${cx} ${cy+r*.9}Z" fill="${col}"/>`;
  let p='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;p+=(i?'L':'M')+(cx+Math.cos(a)*q).toFixed(1)+' '+(cy+Math.sin(a)*q).toFixed(1)}return `<path d="${p}Z" fill="${col}"/>`};
  const pos=n===1?[[27,27]]:n===2?[[16,27],[38,27]]:n===3?[[27,15],[15,38],[39,38]]:[[16,16],[38,16],[16,38],[38,38]];const r=n===1?18:11;return `<svg viewBox="0 0 54 54" width="${size}" height="${size}">${pos.map(([x,y])=>one(x,y,r)).join('')}</svg>`}
const RIDDLES=[
 ['Will makes eggs over medium every 2 days. Kat makes pancakes every 3 days. Both cooked today. In how many days do they both cook again?','6',['5','6','8','12']],
 ['Three dachshunds sit in a row. Biscuit is left of Pickle. Waffle is right of Pickle. Who is in the middle?','Pickle',['Biscuit','Pickle','Waffle','Nobody']],
 ['The Butter Council has 12 seats. Half are salted. A third of the rest are whipped. How many seats are neither?','4',['2','3','4','6']],
 ['A pecan pie has 8 slices. Will eats 3 and Kat eats 2. Will cuts each slice that is left in half. How many pieces are there now?','6',['3','5','6','10']],
 ['Song 1 on the road trip playlist is 3 minutes. Each next song is 1 minute longer. How long are the first 4 songs together?','18 minutes',['12 minutes','15 minutes','18 minutes','24 minutes']],
 ['All otters at court are royal. Princess is an otter at court. Which must be true?','Princess is royal',['Princess is royal','Every royal is an otter','Princess is not royal','Some otters are not royal']],
 ['The toaster is newer than the car. The car is newer than the couch. Which is oldest?','The couch',['The toaster','The car','The couch','Can\'t tell']],
 ['They drive 60 miles an hour for 2 and a half hours. How far do they go?','150 miles',['120 miles','130 miles','150 miles','180 miles']],
 ['What comes next: Monday, Wednesday, Friday, ...?','Sunday',['Saturday','Sunday','Monday','Tuesday']],
 ['A highland cow, a ghost crab and a flamingo stand in line. The crab is not first. The flamingo is last. Who is first?','The cow',['The cow','The crab','The flamingo','Can\'t tell']],
 ['Will\'s clock gains 2 minutes every hour. He sets it right at noon. What does it show at 6 PM?','6:12',['6:02','6:06','6:12','6:20']],
 ['Write 831 backwards, then take away 100. What do you get?','38',['38','138','731','28']],
 ['Kat reads 20 pages a night. Her book has 150 pages. On which night does she finish?','Night 8',['Night 7','Night 8','Night 15','Night 20']],
 ['Will has twice as many movie posters as Kat. Together they have 18. How many does Kat have?','6',['6','9','12','8']],
 ['Every rabbit in the garden is brown or white. 7 are brown. There are 12 rabbits. How many are white?','5',['4','5','7','19']],
 ['A ghost crab walks 3 steps forward and 1 step back each turn. After 4 turns, how far forward is it?','8 steps',['4 steps','8 steps','12 steps','16 steps']],
 ['If it takes 5 minutes to fix one tiny thing, how long do 3 tiny things take, if they really are tiny?','15 minutes',['5 minutes','8 minutes','15 minutes','90 minutes']],
 ['Which word does not belong: couch, chair, stool, toaster?','toaster',['couch','chair','stool','toaster']],
 ['Kat is facing north. She turns right, then right again. Which way is she facing?','South',['East','South','West','North']],
 ['A dozen eggs, minus a half dozen, plus three. How many eggs?','9',['6','9','12','15']],
 ['Cinema seats go A1 to A10, then B1 to B10. Which seat is the 14th?','B4',['A14','B3','B4','C4']],
 ['The porch light turns on at 6 PM and off 5 hours later. When does it turn off?','11 PM',['10 PM','11 PM','12 AM','1 AM']],
 ['Which number is the odd one out: 2, 4, 6, 9, 10?','9',['4','6','9','10']],
 ['Will says "Still?" Kat always answers "Still." What does Will say next?','Always',['Always','Maybe','Later','Never']]];
function brainRng(seed){let s=seed*2654435761%2147483647||7;return ()=>(s=s*16807%2147483647)/2147483647}
function brainQ(level,i,rnd){const pick=a=>a[Math.floor(rnd()*a.length)];const shuf=a=>{a=a.slice();for(let k=a.length-1;k>0;k--){const j=Math.floor(rnd()*(k+1));[a[k],a[j]]=[a[j],a[k]]}return a};
  const kinds=level<3?['seq','odd','seq','odd','riddle']:['seq','odd','grid','riddle','seq'];const kind=kinds[i%kinds.length];
  if(kind==='riddle'){const r=RIDDLES[((level-1)*2+Math.floor(i/4))%RIDDLES.length];return {k:'riddle',q:r[0],opts:shuf(r[2]).map(t=>({t})),ans:r[1]}}
  if(kind==='seq'){const tier=Math.min(5,Math.floor(level/4));const types=['add','add','mul','alt','sq','fib','grow'].slice(0,3+tier);const t=pick(types);let a=[],ans;
    if(t==='add'){const s=2+Math.floor(rnd()*9),d=2+Math.floor(rnd()*(4+level));for(let k=0;k<5;k++)a.push(s+d*k);ans=s+d*5}
    else if(t==='mul'){const s=1+Math.floor(rnd()*3),m=level>8?3:2;for(let k=0;k<5;k++)a.push(s*m**k);ans=s*m**5}
    else if(t==='alt'){const s=10+Math.floor(rnd()*10),u=3+Math.floor(rnd()*5),dn=1+Math.floor(rnd()*2);let v=s;for(let k=0;k<6;k++){a.push(v);v+=k%2?-dn:u}ans=a.pop()}
    else if(t==='sq'){const s=1+Math.floor(rnd()*4);for(let k=0;k<5;k++)a.push((s+k)**2);ans=(s+5)**2}
    else if(t==='fib'){let x=1+Math.floor(rnd()*3),y=x+1+Math.floor(rnd()*3);a=[x,y];for(let k=0;k<3;k++){a.push(a[a.length-1]+a[a.length-2])}ans=a[a.length-1]+a[a.length-2]}
    else{const s=1+Math.floor(rnd()*5);let v=s;for(let k=0;k<5;k++){a.push(v);v+=k+1}ans=v}
    const ds=new Set([ans]);const cands=[ans+1,ans-1,ans+2,ans-2,ans+a[1]-a[0],ans*2,ans+10,ans-3].filter(x=>x>0&&x!==ans);for(const c of cands){if(ds.size>=4)break;ds.add(c)}
    return {k:'seq',q:'What number comes next?',seq:a,opts:shuf([...ds]).map(v=>({t:String(v)})),ans:String(ans)}}
  if(kind==='odd'){const mode=level<6?'shape':pick(['shape','color','count']);let items=[],odd;
    if(mode==='shape'){const [s1,s2]=shuf(BSH);const cols=shuf(BCOL);odd=Math.floor(rnd()*4);items=[0,1,2,3].map(k=>({sh:k===odd?s2:s1,c:cols[k],n:1}))}
    else if(mode==='color'){const [c1,c2]=shuf(BCOL);const shs=shuf(BSH);odd=Math.floor(rnd()*4);items=[0,1,2,3].map(k=>({sh:shs[k],c:k===odd?c2:c1,n:1}))}
    else{const sh=pick(BSH);const cols=shuf(BCOL);odd=Math.floor(rnd()*4);const evens=shuf([2,4,2,4]);items=[0,1,2,3].map(k=>({sh,c:cols[k],n:k===odd?pick([1,3]):evens[k]}))}
    return {k:'odd',q:mode==='count'?'Which one is the odd one out? Count carefully.':'Which one is the odd one out?',opts:items.map((it,k)=>({svg:shapeSVG(it.sh,it.c,it.n,64),id:String(k)})),ans:String(odd)}}
  // grid: Latin squares of shape and color, last cell missing
  const shs=shuf(BSH).slice(0,3),cols=shuf(BCOL).slice(0,3);const p1=shuf([0,1,2]),p2=shuf([0,1,2]);const S=(r,c)=>shs[p1[(r+c)%3]],C=(r,c)=>cols[p2[(r+2*c)%3]];
  const cells=[];for(let r=0;r<3;r++)for(let c=0;c<3;c++)cells.push(r===2&&c===2?null:{sh:S(r,c),c:C(r,c)});const right={sh:S(2,2),c:C(2,2)};
  const wrong=[{sh:S(2,2),c:cols.find(x=>x!==right.c)},{sh:shs.find(x=>x!==right.sh),c:right.c},{sh:shs.find(x=>x!==right.sh&&x!==S(2,1)),c:cols.find(x=>x!==right.c&&x!==C(2,1))}];
  const opts=shuf([right,...wrong].map((o,k)=>({svg:shapeSVG(o.sh,o.c,1,60),id:String(k)})));
  return {k:'grid',q:'Each row and each column has every shape and every color once. Which one fills the empty square?',cells,opts,ans:'0'}}
let BR=null;
function brainPlay(level){leave();mode='brain';setTitle("Doc's Standards",`Brain teasers · level ${level} of ${BRN}`);playMusic('museum');m3Canvas(false);
  const rnd=brainRng(level*101+7);BR={level,i:0,miss:0,qs:[...Array(BRQ)].map((_,i)=>brainQ(level,i,rnd)),lock:false};
  const w=document.createElement('div');w.id='brainw';$('stageWrap').appendChild(w);
  loop={stop:false,cleanup:()=>{if(SET3D)SET3D.dispose();const x=$('brainw');if(x)x.remove()},api:{BR:()=>BR,answer:v=>brainAns(v)}};
  if(!$('braincss')){const st=document.createElement('style');st.id='braincss';st.textContent=`#brainw{position:absolute;inset:0;z-index:3;overflow-y:auto;padding:14px;background:linear-gradient(#1b2445,#3a2a7a);color:#fff}
   #brainw .prog{display:flex;gap:6px;margin-bottom:12px}#brainw .prog i{flex:1;height:8px;border-radius:4px;background:rgba(255,255,255,.2)}#brainw .prog i.d{background:#36c75a}#brainw .prog i.x{background:#ffc23c}
   #brainw .q{font-size:20px;line-height:1.3;margin:6px 0 14px}#brainw .seq{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}#brainw .seq b{background:#fff;color:#2b1a3d;border-radius:12px;padding:8px 12px;font-size:22px}#brainw .seq b.m{background:#ffc23c}
   #brainw .grid{display:grid;grid-template-columns:repeat(3,64px);gap:6px;justify-content:center;margin-bottom:14px}#brainw .grid div{width:64px;height:64px;background:rgba(255,255,255,.92);border-radius:12px;display:flex;align-items:center;justify-content:center}#brainw .grid div.m{background:#ffc23c;font-size:30px;color:#2b1a3d}
   #brainw .opts{display:grid;grid-template-columns:1fr 1fr;gap:10px}#brainw .opts button{min-height:64px;border-radius:16px;border:3px solid #fff;background:#fff;color:#2b1a3d;font:700 18px Fredoka,sans-serif;display:flex;align-items:center;justify-content:center;padding:6px}
   #brainw .opts button.ok{background:#36c75a;color:#fff}#brainw .opts button.bad{background:#e0335c;color:#fff;opacity:.7}#brainw .doc{font-size:14px;color:#cfe8ff;margin-top:12px}#brainw.on3d{background:transparent;padding-top:10px}#brainw.on3d .q{background:rgba(30,18,10,.72);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);border:1.5px solid rgba(255,214,140,.45);border-radius:16px;padding:12px 14px}#brainw.on3d .seq,#brainw.on3d .grid{background:rgba(30,18,10,.55);border-radius:16px;padding:10px}#brainw.on3d .doc{background:rgba(30,18,10,.6);border-radius:10px;padding:4px 10px;display:inline-block}#brainw.on3d .opts button{box-shadow:0 6px 0 rgba(90,50,20,.55),0 10px 18px rgba(0,0,0,.35);border-color:#f4d9a0;background:linear-gradient(#fffaf0,#f1e3c6)}#brainw.on3d .prog i{background:rgba(255,230,180,.3)}`;document.head.appendChild(st)}
  panel(`<div class="hintline">Tap the answer. Doc keeps the standards high, but there is no timer.</div><div class="row"><button class="btn w" id="brH">Hint</button><button class="btn n" id="brB">Pick a game</button></div>`);
  $('brH').onclick=()=>{const q=BR.qs[BR.i];const btns=[...$('brainw').querySelectorAll('.opts button:not(.bad)')].filter(b=>b.dataset.v!==q.ans);if(btns.length>1){btns[0].classList.add('bad');btns[0].disabled=true;sfx.tap()}};$('brB').onclick=()=>pickGame();
  brainDraw();set3dStart('study','brainw')}
function brainDraw(){const q=BR.qs[BR.i];const w=$('brainw');if(!w)return;
  let mid='';if(q.k==='seq')mid=`<div class="seq">${q.seq.map(v=>`<b>${v}</b>`).join('')}<b class="m">?</b></div>`;if(q.k==='grid')mid=`<div class="grid">${q.cells.map(c=>c?`<div>${shapeSVG(c.sh,c.c,1,48)}</div>`:`<div class="m">?</div>`).join('')}</div>`;
  w.innerHTML=`<div class="prog">${BR.qs.map((_,k)=>`<i class="${k<BR.i?'d':k===BR.i?'x':''}"></i>`).join('')}</div><div class="q">${esc(q.q)}</div>${mid}<div class="opts">${q.opts.map(o=>`<button data-v="${esc(o.id!=null?o.id:o.t)}">${o.svg||esc(o.t)}</button>`).join('')}</div><div class="doc">Puzzle ${BR.i+1} of ${BRQ}${BR.miss?` · ${BR.miss} wrong so far`:''}</div>`;
  w.querySelectorAll('.opts button').forEach(b=>b.onclick=()=>brainAns(b.dataset.v))}
async function brainAns(v){if(BR.lock)return;const q=BR.qs[BR.i];const btn=[...$('brainw').querySelectorAll('.opts button')].find(b=>b.dataset.v===v);
  if(v!==q.ans){BR.miss++;sfx.oops();if(SET3D)SET3D.miss();if(btn){btn.classList.add('bad');btn.disabled=true}return}
  BR.lock=true;if(btn)btn.classList.add('ok');sfx.coin();if(SET3D)SET3D.reward();await m3wait(550);BR.lock=false;BR.i++;if(BR.i<BRQ){brainDraw();return}
  const stars=BR.miss===0?3:BR.miss<=2?2:1;arcEnd('brain',BR.level,Math.max(0,500-BR.miss*100),true);S.arcade.brain=S.arcade.brain||{};S.arcade.brain[BR.level]=Math.max(S.arcade.brain[BR.level]||0,stars);save();sfx.win();confetti(40);
  const n=BR.level;const lines=['Doc says: "Up to standard."','Kat: "Obviously."','Will: "I knew three of those."','Doc says: "Exemplary. Do not let it go to your head."'];
  modal(`<div class="kick">Doc's Standards</div><h2>Level ${n} solved!</h2><div style="font-size:48px;color:#ffc23c">${'★'.repeat(stars)}<span style="color:#e2d7ee">${'★'.repeat(3-stars)}</span></div><p>${esc(lines[n%lines.length])}</p>${n<BRN?`<button class="btn g" id="bN">Next level (${n+1})</button>`:''}<button class="btn w" id="bA">Play this level again</button><button class="btn n" style="background:#f0e8f9;color:#2b1a3d" id="bP">Pick a game</button>`);
  if($('bN'))$('bN').onclick=()=>{closeModal();brainPlay(n+1)};$('bA').onclick=()=>{closeModal();brainPlay(n)};$('bP').onclick=()=>{closeModal();pickGame()}}
