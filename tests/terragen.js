// Terrapin slide puzzles: '.' floor, '#' rock, 'S' start, 'G' goal (pond), 'k' switch, 'D' gate (closed when gates=0), 'O' gate open when gates=0 (inverse)
let seed=1;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
function gen(w,h,rocks,gates){const g=[...Array(h)].map(()=>Array(w).fill('.'));for(let i=0;i<rocks;i++)g[Math.floor(rnd()*h)][Math.floor(rnd()*w)]='#';
 const free=()=>{for(let t=0;t<200;t++){const x=Math.floor(rnd()*w),y=Math.floor(rnd()*h);if(g[y][x]==='.')return [x,y]}return null};
 const s=free();g[s[1]][s[0]]='S';const G=free();g[G[1]][G[0]]='G';if(gates){const k=free();g[k[1]][k[0]]='k';for(let i=0;i<gates;i++){const d=free();if(d)g[d[1]][d[0]]=i%2?'O':'D'}}return g.map(r=>r.join(''))}
function solve(L){const h=L.length,w=L[0].length;let s;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(L[y][x]==='S')s=[x,y];
 const blocked=(x,y,gs)=>{if(x<0||y<0||x>=w||y>=h)return true;const c=L[y][x];return c==='#'||(c==='D'&&!gs)||(c==='O'&&gs)};
 const key=(x,y,gs)=>x+','+y+','+gs;const q=[[s[0],s[1],0,0]];const seen=new Set([key(s[0],s[1],0)]);
 while(q.length){const [x,y,gs,d]=q.shift();for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){let cx=x,cy=y,g2=gs,won=false;while(!blocked(cx+dx,cy+dy,g2)){cx+=dx;cy+=dy;if(L[cy][cx]==='G'){won=true;break}}
   if(won)return d+1;if(cx===x&&cy===y)continue;if(L[cy][cx]==='k')g2=1-g2;const k=key(cx,cy,g2);if(!seen.has(k)){seen.add(k);q.push([cx,cy,g2,d+1])}}}return -1}
const out=[];for(let lv=0;lv<36;lv++){const w=lv<8?6:lv<20?7:8,h=lv<8?7:lv<20?8:9,gates=lv<10?0:lv<22?2:3,rocks=Math.floor(w*h*(.18+lv*.002));const target=Math.min(4+Math.floor(lv/2.5),18);
 let best=null;for(let t=0;t<60000;t++){seed=lv*100003+t*7919+1;const L=gen(w,h,rocks,gates);const d=solve(L);if(d>=target&&d<=target+3){best={L,d};break}if(d>0&&(!best||d>best.d))best={L,d}}out.push(best.L);console.error('lv',lv+1,'moves',best.d)}
require('fs').writeFileSync('terra.json',JSON.stringify(out));
