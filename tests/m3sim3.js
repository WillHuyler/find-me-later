const M3=require(require('path').join(__dirname,'..','src','m3core.js'));const {m3Level,M3COUNT}=require(require('path').join(__dirname,'..','src','m3levels.js'));
function allMoves(st){const out=[];for(let y=0;y<st.h;y++)for(let x=0;x<st.w;x++)for(const [dx,dy] of [[1,0],[0,1]]){const a=[x,y],b=[x+dx,y+dy];if(M3.slot(st,...a)&&M3.slot(st,...b))out.push([a,b])}return out}
function clone(st){return JSON.parse(JSON.stringify(st))}
function greedy(def,seed){let st=M3.create(def,seed);let moves=0;while(st.moves>0&&!M3.won(st)){const ms=allMoves(st);let best=null,bs=-1;for(const [a,b] of ms){const c=clone(st);const s0=c.score;const g0=c.goals.map(g=>M3.goalLeft(c,g)).reduce((p,q)=>p+q,0);const r=M3.trySwap(c,a,b);if(!r)continue;const g1=c.goals.map(g=>M3.goalLeft(c,g)).reduce((p,q)=>p+q,0);const sc=(g0-g1)*100+(c.score-s0)/100+Math.random();if(sc>bs){bs=sc;best=[a,b]}}
  if(!best)throw new Error('no move found but findMove said ok');M3.trySwap(st,...best);moves++}return {won:M3.won(st),left:st.moves,score:st.score}}
let worst=1;const res=[];
for(let n=+(process.argv[2]||1);n<=+(process.argv[3]||M3COUNT);n++){const def=m3Level(n);let w=0,left=0;const T=6;for(let t=0;t<T;t++){const r=greedy(def,def.seed+t*101);if(r.won){w++;left+=r.left}}res.push(`${n}:${w}/${T}(${w?Math.round(left/w):'-'})`);}
console.log(res.join(' '));
