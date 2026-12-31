const M3=require(require('path').join(__dirname,'..','src','m3core.js'));const {m3Level,M3COUNT}=require(require('path').join(__dirname,'..','src','m3levels.js'));
function allMoves(st){const out=[];for(let y=0;y<st.h;y++)for(let x=0;x<st.w;x++)for(const [dx,dy] of [[1,0],[0,1]]){const a=[x,y],b=[x+dx,y+dy];if(M3.movable(st,...a)&&M3.movable(st,...b))out.push([a,b])}return out}
function clone(st){return JSON.parse(JSON.stringify(st))}
function gl(c){return c.goals.map(g=>M3.goalLeft(c,g)*(g.k==='drop'?6:1)).reduce((p,q)=>p+q,0)}
function greedy(def,seed){let st=M3.create(def,seed);while(st.moves>0&&!M3.won(st)){const ms=allMoves(st);let best=null,bs=-1e9;for(const [a,b] of ms){const c=clone(st);const s0=c.score;const g0=gl(c);const r=M3.trySwap(c,a,b);if(!r)continue;const g1=gl(c);const sc=(g0-g1)*100+(c.score-s0)/100+Math.random();if(sc>bs){bs=sc;best=[a,b]}}
  if(!best)throw new Error('no move L'+def.n);M3.trySwap(st,...best)}return {won:M3.won(st),left:st.moves}}
const from=+(process.argv[2]||1),to=+(process.argv[3]||M3COUNT),T=+(process.argv[4]||4);const res=[];const types={};
for(let n=from;n<=to;n++){const def=m3Level(n);let w=0,left=0;for(let t=0;t<T;t++){const r=greedy(def,def.seed+t*101);if(r.won){w++;left+=r.left}}const ty=def.goals.map(g=>g.k).join('+');res.push(`${n}[${ty}]:${w}/${T}(${w?Math.round(left/w):'-'})`)}
console.log(res.join(' '));
