/* ================= WILL & KAT SOLITAIRE (Klondike, tap to move) ================= */
const SOLSEEDS=[3,11,27,30,34,49,51,58,59,63,65,68,69,79,81,89,94,98,104,105,107,110,112,117,123,128,143,144,148,150];const SOLN=SOLSEEDS.length;const SUITS=['♥','♦','♣','♠'];const RK=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'];const FACE={1:'Otter',11:'Doxie',12:'Kat',13:'Will'};
function solDeal(seed,draw){let s=seed*9301+49297;const rnd=()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648};const d=[];for(let su=0;su<4;su++)for(let r=1;r<=13;r++)d.push({id:su*13+r,s:su,r,up:false});for(let i=d.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[d[i],d[j]]=[d[j],d[i]]}
  const t=[[],[],[],[],[],[],[]];let k=0;for(let i=0;i<7;i++)for(let j=i;j<7;j++){const c=d[k++];if(j===i)c.up=true;t[j].push(c)}t.forEach(col=>col[col.length-1].up=true);return {t,stock:d.slice(k),waste:[],f:[[],[],[],[]],draw,moves:0}}
const red=c=>c.s<2;
function canF(G,c,fi){const f=G.f[fi];return f.length?(f[f.length-1].s===c.s&&f[f.length-1].r===c.r-1):(c.r===1)}
function canT(G,c,ti){const col=G.t[ti];if(!col.length)return c.r===13;const top=col[col.length-1];return top.up&&red(top)!==red(c)&&top.r===c.r+1}
function solFind(G,where,idx,ci){// returns a move or null
  let card,stack;if(where==='w'){card=G.waste[G.waste.length-1];stack=[card]}else if(where==='f'){const f=G.f[idx];card=f[f.length-1];stack=[card]}else{const col=G.t[idx];card=col[ci];if(!card||!card.up)return null;stack=col.slice(ci)}
  if(!card)return null;
  if(stack.length===1&&where!=='f'){for(let fi=0;fi<4;fi++)if(canF(G,card,fi))return {to:'f',ti:fi}}
  const order=[0,1,2,3,4,5,6].sort((a,b)=>(G.t[b].length?1:0)-(G.t[a].length?1:0));
  for(const ti of order){if(where==='t'&&ti===idx)continue;if(canT(G,card,ti)){if(!G.t[ti].length&&where==='t'&&ci===0)continue;return {to:'t',ti}}}
  return null}
function solApply(G,where,idx,ci,mv){let stack;if(where==='w')stack=[G.waste.pop()];else if(where==='f')stack=[G.f[idx].pop()];else stack=G.t[idx].splice(ci);
  if(mv.to==='f')G.f[mv.ti].push(...stack);else G.t[mv.ti].push(...stack);if(where==='t'&&G.t[idx].length)G.t[idx][G.t[idx].length-1].up=true;G.moves++}
function solDraw(G){if(!G.stock.length){if(!G.waste.length)return false;G.stock=G.waste.reverse().map(c=>(c.up=false,c));G.waste=[];G.moves++;return true}const n=Math.min(G.draw,G.stock.length);for(let i=0;i<n;i++){const c=G.stock.pop();c.up=true;G.waste.push(c)}G.moves++;return true}
function solWon(G){return G.f.every(f=>f.length===13)}
function solHint(G){const wt=G.waste[G.waste.length-1];
  if(wt)for(let fi=0;fi<4;fi++)if(canF(G,wt,fi))return {where:'w'};
  for(let i=0;i<7;i++){const col=G.t[i];if(!col.length)continue;const c=col[col.length-1];for(let fi=0;fi<4;fi++)if(canF(G,c,fi))return {where:'t',idx:i,ci:col.length-1}}
  for(let i=0;i<7;i++){const col=G.t[i];const ci=col.findIndex(c=>c.up);if(ci<0)continue;const useful=ci>0||col[ci].r!==13;if(!useful)continue;const mv=solFind(G,'t',i,ci);if(mv&&mv.to==='t')return {where:'t',idx:i,ci}}
  if(wt){const mv=solFind(G,'w');if(mv)return {where:'w'}}
  return G.stock.length||G.waste.length?{where:'s'}:null}
let SOL=null;
function cardHTML(c){if(!c.up)return '';if(typeof rcFaceSVG==='function')return rcFaceSVG(c.r,'HDCS'[c.s],{name:FACE[c.r]});const col=red(c)?'#e0335c':'#2b1a3d';const f=FACE[c.r];return `<b style="color:${col}">${RK[c.r]}<i>${SUITS[c.s]}</i></b><em style="color:${col}">${f?`<span class="fc">${f}</span>`:''}${SUITS[c.s]}</em>`}
function solRender(anim){const w=$('solw');if(!w)return;const W=w.clientWidth||360,H=w.clientHeight||520;const gap=Math.max(3,Math.round(W/90));const cw=Math.floor((W-gap*8)/7),ch=Math.round(cw*1.42);const G=SOL.G;const X=i=>gap+i*(cw+gap),topY=gap+4;
  const pos={};G.stock.forEach((c,i)=>pos[c.id]={x:X(0),y:topY-Math.min(i,6)*.4,z:i,c});
  const ws=G.waste;ws.forEach((c,i)=>{const k=ws.length-1-i,fan=G.draw>1?Math.max(0,2-k):0;pos[c.id]={x:X(1)+fan*cw*.28,y:topY,z:100+i,c}});
  G.f.forEach((f,fi)=>f.forEach((c,i)=>pos[c.id]={x:X(3+fi),y:topY,z:200+i,c}));
  const ty=topY+ch+gap*3;G.t.forEach((col,ti)=>{const avail=H-ty-ch-6;let du=ch*.17,uu=ch*.3;const nd=col.filter(c=>!c.up).length,nu=col.length-nd;const need=nd*du+Math.max(0,nu-1)*uu;if(need>avail&&need>0){const k=avail/need;du*=k;uu*=k}let y=ty;col.forEach((c,i)=>{pos[c.id]={x:X(ti),y,z:300+i,c,ti,ci:i};y+=c.up?uu:du})});
  let html='';for(let i=0;i<7;i++){if(i===2)continue;const isF=i>=3;html+=`<div class="slot" data-slot="${i<2?(i?'w':'s'):'f'+(i-3)}" style="left:${X(i)}px;top:${topY}px;width:${cw}px;height:${ch}px">${i===0?(G.stock.length?'':'<span>↻</span>'):isF?'<span>A</span>':''}</div>`}
  for(let i=0;i<7;i++)html+=`<div class="slot" data-slot="t${i}" style="left:${X(i)}px;top:${ty}px;width:${cw}px;height:${ch}px"><span>K</span></div>`;
  let layer=w.querySelector('.slots');if(!layer){w.innerHTML=`<div class="slots"></div><div class="cards"></div>`;layer=w.querySelector('.slots')}layer.innerHTML=html;
  const cl=w.querySelector('.cards');const have={};cl.querySelectorAll('.card').forEach(e=>have[e.dataset.id]=e);
  for(const id in pos){const p=pos[id];let e=have[id];if(!e){e=document.createElement('div');e.className='card';e.dataset.id=id;cl.appendChild(e)}delete have[id];const rc=typeof rcFaceSVG==='function';if(rc&&!document.documentElement.style.getPropertyValue('--rc-union')){rcCSS();document.documentElement.style.setProperty('--rc-union',rcUnionCSS())}e.className='card'+(p.c.up?' up':' down')+(rc?(p.c.up?' rcpaper':' rcb'):'')+(SOL.hint===+id?' hint':'');const key=p.c.up?'u':'d';if(e.dataset.k!==key){e.dataset.k=key;e.innerHTML=cardHTML(p.c)}
    e.style.cssText=`left:${p.x}px;top:${p.y}px;width:${cw}px;height:${ch}px;z-index:${p.z};font-size:${Math.max(11,cw*.3)}px`}
  for(const id in have)have[id].remove();
  SOL.pos=pos;SOL.cw=cw;SOL.ch=ch;const fd=G.f.reduce((a,f)=>a+f.length,0);const st=$('solst');if(st)st.textContent=`Deal ${SOL.deal} · ${G.draw===1?'Draw 1':'Draw 3'} · ${fd}/52 home · ${G.moves} moves`}
function solTap(id,slot){const G=SOL.G;if(SOL.over)return;SOL.hint=null;
  if(slot==='s'||(id!=null&&G.stock.some(c=>c.id===id))){SOL.undo.push(JSON.stringify(G));if(!solDraw(G))SOL.undo.pop();else sfx.tap();solRender();return}
  if(id==null)return;const p=SOL.pos[id];if(!p)return;let where,idx,ci;
  if(G.waste.length&&G.waste[G.waste.length-1].id===id)where='w';else if(p.ti!=null){where='t';idx=p.ti;ci=p.ci}else{const fi=G.f.findIndex(f=>f.length&&f[f.length-1].id===id);if(fi<0){sfx.oops();return}where='f';idx=fi}
  const mv=solFind(G,where,idx,ci);if(!mv){sfx.oops();SOL.no={id,t:performance.now()};const e=$('solw').querySelector(`.card[data-id="${id}"]`);if(e){e.classList.remove('no');void e.offsetWidth;e.classList.add('no')}return}
  SOL.undo.push(JSON.stringify(G));solApply(G,where,idx,ci,mv);mv.to==='f'?sfx.coin():sfx.pop();solRender();solCheck()}
function solAuto(){const G=SOL.G;let moved=true,guard=0;while(moved&&guard++<200){moved=false;if(G.waste.length){const mv=solFind(G,'w');if(mv&&mv.to==='f'){solApply(G,'w',0,0,mv);moved=true;continue}}for(let i=0;i<7;i++){const col=G.t[i];if(!col.length)continue;const ci=col.length-1;const c=col[ci];for(let fi=0;fi<4;fi++)if(canF(G,c,fi)){solApply(G,'t',i,ci,{to:'f',ti:fi});moved=true;break}if(moved)break}if(!moved&&(G.stock.length||G.waste.length)){if(G.stock.length+G.waste.length>0&&guard<150){solDraw(G);moved=true}}}}
function solCheck(){const G=SOL.G;const canFinish=!G.stock.length&&!G.waste.length&&G.t.every(col=>col.every(c=>c.up));const fb=$('solFin');if(fb)fb.style.display=canFinish&&!solWon(G)?'':'none';
  if(solWon(G)){SOL.over=true;arcEnd('sol',SOL.deal,Math.max(0,1000-G.moves*4),true);S.arcade.sol=S.arcade.sol||{};S.arcade.sol[SOL.deal]=Math.min(S.arcade.sol[SOL.deal]||9999,G.moves);save();sfx.win();confetti(80);
    setTimeout(()=>{if(mode!=='sol')return;modal(`<div class="kick">Will & Kat Solitaire</div><h2>Every card is home!</h2><p>Deal ${SOL.deal} in ${G.moves} moves.</p><p>Will: "Still?"<br>Kat: "Still."<br>Both: "Always."</p>${SOL.deal<SOLN?`<button class="btn g" id="soN">Next deal (${SOL.deal+1})</button>`:''}<button class="btn n" style="background:#f0e8f9;color:#2b1a3d" id="soP">Pick a game</button>`);if($('soN'))$('soN').onclick=()=>{closeModal();solPlay(SOL.deal+1)};$('soP').onclick=()=>{closeModal();pickGame()}},TEST?10:900)}}
function solPlay(deal,draw){leave();mode='sol';const dr=draw||S.solDraw||1;setTitle('Will & Kat Solitaire',`Deal ${deal} of ${SOLN}`);playMusic('couch');m3Canvas(false);STAGE.style.visibility='hidden';
  SOL={deal,G:solDeal(SOLSEEDS[deal-1]||deal,dr),undo:[],over:false,hint:null};
  const w=document.createElement('div');w.id='solw';w.innerHTML='';$('stageWrap').appendChild(w);
  const st=document.createElement('style');st.id='solcss';st.textContent=`#solw{position:absolute;inset:0;z-index:3;overflow:hidden;background:radial-gradient(circle at 50% 30%,#4b2a7a,#1e0b3a 75%)}
   #solw:before{content:'';position:absolute;inset:0;background:repeating-linear-gradient(45deg,rgba(255,194,60,.05) 0 2px,transparent 2px 22px)}
   #solw .slot{position:absolute;border:2px dashed rgba(255,255,255,.28);border-radius:9px;display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,.3);font-size:20px}
   #solw .card{position:absolute;border-radius:9px;transition:left .18s ease,top .18s ease;box-shadow:0 2px 6px rgba(0,0,0,.35);cursor:pointer}
   #solw .card.down{background:radial-gradient(circle at 50% 50%,#ff7cb6 0 18%,transparent 19%) 0 0/50% 33%,linear-gradient(135deg,#7a3fc0,#3a1a63);border:2px solid #ffc23c}
   #solw .card.down.rcb{background:var(--rc-union)!important;border:1px solid #cfc7b5}#solw .card.up.rcpaper{position:absolute}
   #solw .card.up{background:linear-gradient(#fff,#fbf3ff);border:1.5px solid #d9c8ea}
   #solw .card b{position:absolute;left:5%;top:2%;font-size:1em;line-height:1;font-weight:700;display:flex;flex-direction:column;align-items:center}#solw .card b i{font-style:normal;font-size:.85em}
   #solw .card em{position:absolute;inset:30% 0 0;display:flex;flex-direction:column;align-items:center;justify-content:center;font-style:normal;font-size:1.5em;line-height:1}
   #solw .card .fc{font-size:.42em;font-weight:700;background:#ffe08a;color:#2b1a3d;border-radius:6px;padding:1px 4px;margin-bottom:2px}
   #solw .card.hint{box-shadow:0 0 0 3px #ffc23c,0 0 18px #ffc23c}#solw .card.no{animation:solno .3s}@keyframes solno{25%{translate:-5px 0}75%{translate:5px 0}}`;
  if(!$('solcss'))document.head.appendChild(st);
  w.addEventListener('click',e=>{const cd=e.target.closest('.card'),sl=e.target.closest('.slot');if(cd)solTap(+cd.dataset.id);else if(sl&&sl.dataset.slot==='s')solTap(null,'s')});
  panel(`<div class="hintline" id="solst"></div><div class="row"><button class="btn w" id="solU">Undo</button><button class="btn w" id="solH">Hint</button><button class="btn y" id="solFin" style="display:none">Finish it</button><button class="btn n" id="solM">More</button></div>`);
  $('solU').onclick=()=>{if(!SOL.undo.length){sfx.oops();return}SOL.G=JSON.parse(SOL.undo.pop());SOL.over=false;sfx.tap();solRender();solCheck()};
  $('solH').onclick=()=>{const h=solHint(SOL.G);if(!h){toast('Hint','No moves left. Try Undo or a new deal.');return}if(h.where==='s'){toast('Hint','Tap the deck to draw.');return}const G=SOL.G;SOL.hint=h.where==='w'?G.waste[G.waste.length-1].id:G.t[h.idx][h.ci].id;solRender()};
  $('solFin').onclick=()=>{SOL.undo.push(JSON.stringify(SOL.G));solAuto();solRender();solCheck()};
  $('solM').onclick=()=>{modal(`<div class="kick">Deal ${deal}</div><h2>Solitaire</h2><p>Tap a card and it jumps to the best spot. Tap the deck to draw. Every deal here can be won on Draw 1.</p><button class="btn g" id="soR">Restart this deal</button><button class="btn w" id="soD">${dr===1?'Switch to Draw 3 (harder)':'Switch to Draw 1 (easier)'}</button><button class="btn w" id="soNew">Pick another deal</button><button class="btn n" style="background:#f0e8f9;color:#2b1a3d" id="soX">Back to the cards</button>`);
    $('soR').onclick=()=>{closeModal();solPlay(deal,dr)};$('soD').onclick=()=>{closeModal();S.solDraw=dr===1?3:1;save();solPlay(deal,S.solDraw)};$('soNew').onclick=()=>{closeModal();PICKS.find(p=>p.id==='sol').go()};$('soX').onclick=()=>closeModal()};
  loop={stop:false,cleanup:()=>{if(SOL&&SOL.g3){SOL.g3.dispose();SOL.g3=null}const x=$('solw');if(x)x.remove();STAGE.style.visibility='visible'},api:{SOL:()=>SOL,tap:(id,slot)=>solTap(id,slot),auto:()=>{solAuto();solRender();solCheck()}}};
  solRender();solG3Start();if(!S.tut.sol){S.tut.sol=1;save();toast('Solitaire','Tap a card and it jumps to the best spot.')}}
