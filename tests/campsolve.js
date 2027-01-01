// solvers for the adventure: peak layouts (TriPeaks rule), Golf and Pyramid. Deals come from the game's own shuffle.
const {scRng,scDeck}=require('./campdeck.js');
const SHAPES={
 peaks:(()=>{const pos=[];for(let p=0;p<3;p++)pos.push({row:0,x:1.5+p*3});for(let p=0;p<3;p++)for(let j=0;j<2;j++)pos.push({row:1,x:1+p*3+j});for(let p=0;p<3;p++)for(let j=0;j<3;j++)pos.push({row:2,x:.5+p*3+j});for(let j=0;j<10;j++)pos.push({row:3,x:j});return pos})(),
 heart:[[0,[1.5,2.5,6.5,7.5]],[1,[1,2,3,6,7,8]],[2,[.5,1.5,2.5,3.5,5.5,6.5,7.5,8.5]],[3,[1,2,3,4,5,6,7,8]],[4,[2.5,3.5,4.5,5.5,6.5]]].flatMap(([r,xs])=>xs.map(x=>({row:r,x}))),
 wave:[[0,[.5,4.5,8.5]],[1,[0,1,4,5,8,9]],[2,[.5,1.5,2.5,3.5,4.5,5.5,6.5,7.5,8.5]],[3,[0,1,2,3,4,5,6,7,8,9]]].flatMap(([r,xs])=>xs.map(x=>({row:r,x}))),
 lighthouse:[[0,[4.5]],[1,[4,5]],[2,[4.5]],[3,[4,5]],[4,[3.5,4.5,5.5]],[5,[3,4,5,6]],[6,[.5,1.5,2.5,3.5,4.5,5.5,6.5,7.5,8.5]],[7,[0,1,2,3,7,8,9]]].flatMap(([r,xs])=>xs.map(x=>({row:r,x}))),
 castle:[[0,[.5,2.5,4.5,6.5,8.5]],[1,[0,1,2,3,4,5,6,7,8,9]],[2,[.5,1.5,2.5,3.5,5.5,6.5,7.5,8.5]],[3,[1,2,3,6,7,8]]].flatMap(([r,xs])=>xs.map(x=>({row:r,x}))),
 star:[[0,[4.5]],[1,[4,5]],[2,[.5,1.5,2.5,3.5,4.5,5.5,6.5,7.5,8.5]],[3,[2,3,4,5,6,7]],[4,[1.5,2.5,6.5,7.5]],[5,[1,2,7,8]]].flatMap(([r,xs])=>xs.map(x=>({row:r,x}))),
 e831:[[0,[.5,1.5,4,6.5,7.5,8.5]],[1,[0,2,3.5,4.5,8]],[2,[.5,1.5,4,6.5,7.5,8.5]],[3,[0,2,4,6,9]],[4,[.5,1.5,3.5,4.5,6.5,7.5,8.5]]].flatMap(([r,xs])=>xs.map(x=>({row:r,x})))};
function dealLay(seed,shape){const d=scDeck(scRng(seed),1);const pos=SHAPES[shape];const lay=pos.map(q=>{const c=d.pop();return {r:c.r,row:q.row,x:q.x}});const w=d.pop();return {lay,wr:w.r,stock:d.map(c=>c.r)}}
function solveLay(seed,shape,limit){const D=dealLay(seed,shape);const n=D.lay.length;const cov=D.lay.map(c=>D.lay.map((o,j)=>o.row===c.row+1&&Math.abs(o.x-c.x)<=.51?j:-1).filter(j=>j>=0));const full=2**n-1;const memo=new Set();let nodes=0,best=-1;
 const rec=(mask,si,wr)=>{if(++nodes>limit)return;if(mask===full){if(si>best)best=si;return}if(si<=best)return;const key=mask*1024+si*16+wr;if(memo.has(key))return;memo.add(key);
  for(let i=0;i<n;i++){if(mask&2**i)continue;let c=false;for(const j of cov[i])if(!(mask&2**j)){c=true;break}if(c)continue;const dd=Math.abs(D.lay[i].r-wr);if(dd===1||dd===12)rec(mask+2**i,si,D.lay[i].r)}if(si>0)rec(mask,si-1,D.stock[si-1])};
 rec(0,D.stock.length,D.wr);return {win:best>=0,left:best,complete:nodes<=limit,n}}
function dealGolf(seed){const d=scDeck(scRng(seed),1);const cols=[];for(let col=0;col<7;col++){cols.push([]);for(let r=0;r<5;r++)cols[col].push(d.pop().r)}const w=d.pop();return {cols,wr:w.r,stock:d.map(c=>c.r)}}
function solveGolf(seed,limit){const D=dealGolf(seed);const memo=new Set();let nodes=0,best=-1;
 const rec=(h,si,wr,left)=>{if(++nodes>limit)return;if(left===0){if(si>best)best=si;return}if(si<=best)return;const key=h.join('')+'|'+si+'|'+wr;if(memo.has(key))return;memo.add(key);
  for(let c=0;c<7;c++){if(!h[c])continue;const r=D.cols[c][h[c]-1];if(wr!==13&&Math.abs(r-wr)===1){h[c]--;rec(h,si,r,left-1);h[c]++}}if(si>0)rec(h,si-1,D.stock[si-1],left)};
 rec([5,5,5,5,5,5,5],D.stock.length,D.wr,35);return {win:best>=0,left:best,complete:nodes<=limit}}
function dealPyr(seed){const d=scDeck(scRng(seed),1);const pyr=[];for(let r=0;r<7;r++)for(let k=0;k<=r;k++){const c=d.pop();pyr.push({r:c.r,row:r,col:k})}/* the game's stock pops from the end */return {pyr,stock:d.map(c=>c.r).reverse()}}
function solvePyr(seed,limit){const D=dealPyr(seed);const n=28;const idx=(r,c)=>r*(r+1)/2+c;const kids=D.pyr.map(c=>c.row<6?[idx(c.row+1,c.col),idx(c.row+1,c.col+1)]:[]);const S=D.stock;const memo=new Set();let nodes=0,bestPass=9;
 const free=(m,i)=>!(m&2**i)&&kids[i].every(j=>m&2**j);
 const rec=(m,rm,p,pass)=>{if(++nodes>limit)return;if(m===2**n-1){if(pass<bestPass)bestPass=pass;return}if(pass>=bestPass)return;const key=m+'|'+rm+'|'+p+'|'+pass;if(memo.has(key))return;memo.add(key);
  let top=-1;for(let i=p-1;i>=0;i--)if(!(rm&(1<<i))){top=i;break}const fr=[];for(let i=0;i<n;i++)if(free(m,i))fr.push(i);
  for(const i of fr)if(D.pyr[i].r===13)rec(m+2**i,rm,p,pass);if(top>=0&&S[top]===13)rec(m,rm|(1<<top),p,pass);
  for(let a=0;a<fr.length;a++)for(let b=a+1;b<fr.length;b++)if(D.pyr[fr[a]].r+D.pyr[fr[b]].r===13)rec(m+2**fr[a]+2**fr[b],rm,p,pass);
  if(top>=0)for(const i of fr)if(D.pyr[i].r+S[top]===13)rec(m+2**i,rm|(1<<top),p,pass);
  let nx=-1;for(let i=p;i<24;i++)if(!(rm&(1<<i))){nx=i;break}if(nx>=0)rec(m,rm,nx+1,pass);else if(pass<2&&top>=0)rec(m,rm,0,pass+1)};
 rec(0,0,0,0);return {win:bestPass<9,passes:bestPass,complete:nodes<=limit}}
module.exports={SHAPES,solveLay,solveGolf,solvePyr};
if(require.main===module){const [kind,shape,count,start]=[process.argv[2],process.argv[3],+process.argv[4]||5,+process.argv[5]||1];const out=[];const t0=Date.now();let tried=0;
 for(let s=start;out.length<count&&s<start+6000;s++){const seed=s*104729+31;tried++;let r;if(kind==='lay')r=solveLay(seed,shape,4e5);else if(kind==='golf')r=solveGolf(seed,4e5);else r=solvePyr(seed,6e5);if(r.win&&r.complete)out.push(kind==='pyr'?[seed,r.passes]:[seed,r.left])}
 console.log(JSON.stringify({kind,shape,tried,secs:Math.round((Date.now()-t0)/1000),out}))}
