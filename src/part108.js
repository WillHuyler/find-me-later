/* ================= THE CARD TABLE'S BRAIN: finds a winning line for the games where cards move between piles =================
   Plays a hand forward many times from a given position, trying good moves first and mixing them up, and reports
   the first line that wins. The Hint button uses it to show a move that leads somewhere, and tests/winpools.js
   uses it to prove the deals in SC_WIN_MORE can be won. */
function scRulesFor(vid,o){o=o||{};const AL=SC_ALIAS[vid];const rv=vid==='dad'?'klondike':AL?AL[0]:vid;const a=AL?AL[1]:{};return {rv,R:scRules(rv,{draw:o.draw||a.draw||(rv==='canfield'?3:1),suits:o.suits||a.suits||1})}}
function scSnapR(R){return {c:Object.entries(R.P).map(([k,p])=>[k,p.cards.map(c=>({...c}))]),ex:{base:R.base,redeals:R.redeals,passes:R.passes,beak:R.beak}}}
function scLoadR(R,s){for(const [k,cs] of s.c)R.P[k].cards=cs.map(c=>({...c}));for(const k in s.ex)if(s.ex[k]!==undefined)R[k]=s.ex[k];R.sel=null}
function scKeyR(P){let k='';for(const id in P){k+='|';for(const c of P[id].cards)k+=String.fromCharCode(48+c.id*2+(c.up?1:0))}return k}
function scApply(R,m){if(m.stock){const r=R.stock();if(!r||r==='empty'||r==='hand')return false}else{const p=R.P[m.from],q=R.P[m.to];const cs=R.pick(p,m.i);if(!cs||!R.drop(q,cs))return false;p.cards=p.cards.slice(0,m.i);q.cards=q.cards.concat(cs)}R.flipTops();if(R.after)R.after();return true}
/* how promising a move looks: cards home, face-down cards turned, suits kept together */
function scWorth(R,m){const P=R.P,p=P[m.from],q=P[m.to];const c=p.cards[m.i],under=m.i?p.cards[m.i-1]:null,on=q.cards[q.cards.length-1];let s=0;
 if(q.type==='found')s+=42-c.r;if(p.type==='found')s-=40;if(q.type==='cell')s-=14;if(p.type==='cell')s+=q.type==='found'?6:12;
 if(p.type==='tab'&&q.type!=='found'){if(under&&!under.up){let dn=0;for(const x of p.cards)if(!x.up)dn++;s+=34-dn*2}else if(!under)s+=q.type==='tab'&&q.cards.length?16:-30;else if(under.s===c.s&&under.r===c.r+1)s-=22;else s+=2}
 if(p.type==='waste')s+=14;if(p.type==='reserve')s+=24;if(q.type==='tab'&&on&&on.s===c.s)s+=12;if(q.type==='tab'&&!on)s-=c.r===13?0:8;return s}
/* one line of play; returns the moves if it wins */
function scTry(R,rnd,heat,cap){const seen=new Set([scKeyR(R.P)]);const line=[];
 for(let n=0;n<cap;n++){if(R.won())return line;const ms=R.moves();const opts=[];for(const m of ms){const w=scWorth(R,m)+rnd()*heat;opts.push([w,m])}/* a redeal is a fresh shuffle, so no line may count on one */if(R.stock&&R.P.stock&&!R.stockLabel)opts.push([5+rnd()*heat*.6,{stock:1}]);opts.sort((a,b)=>b[0]-a[0]);
  let ok=false;for(const [,m] of opts){const s=scSnapR(R);if(!scApply(R,m)){scLoadR(R,s);continue}const k=scKeyR(R.P);if(seen.has(k)){scLoadR(R,s);continue}seen.add(k);line.push(m);ok=true;break}
  if(!ok)return null}
 return null}
/* tries for up to ms milliseconds, or tries times, from the position in R; R is left as it was */
function scFindWin(R,o){o=o||{};const start=scSnapR(R);let s=(o.seed||7)%2147483646+1;const rnd=()=>{s=s*16807%2147483647;return s/2147483647};const t0=Date.now();let best=null;const N=o.tries||1e9;
 for(let k=0;k<N;k++){if(o.ms&&Date.now()-t0>o.ms)break;const line=scTry(R,rnd,k===0?0:6+(k%5)*7,o.cap||420);scLoadR(R,start);if(line&&line.length){best=line;break}}
 return best}
/* true when nothing useful is left, even after going right round the deck */
function scStuck(R){if(!R.pick)return false;const useful=()=>R.moves().some(m=>R.P[m.from].type!=='found');if(useful())return false;if(!R.stock||!R.P.stock)return true;if(R.stockLabel)return !R.redeals;const s=scSnapR(R);const seen=new Set();let dead=true;
 for(let k=0;k<260;k++){const r=R.stock();if(!r||r==='empty')break;const key=scKeyR(R.P);if(seen.has(key))break;seen.add(key);if(useful()){dead=false;break}}scLoadR(R,s);return dead}
window.FML_SOL=Object.assign(window.FML_SOL||{},{scFindWin,scStuck,scRulesFor,scApply,scRules,scRng});
