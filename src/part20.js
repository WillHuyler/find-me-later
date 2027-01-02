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
/* one of the thirty deals, on the shared card table (part74): drag or tap, undo, hints, resume, rooms and card art all come from there */
function solPlay(deal,draw){deal=Math.max(1,Math.min(SOLN,deal||1));if(draw&&draw!==S.solDraw){S.solDraw=draw;save()}solcPlay('klondike',{wk:{deal,draw:draw||S.solDraw||1}})}
