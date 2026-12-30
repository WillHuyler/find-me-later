// One Tiny Fix engine (shared with game)
function fixInit(L,tray){return {gone:new Array(L.screws.length).fill(false),tray:[],act:[{c:L.queue[0],n:0},{c:L.queue[1],n:0}],next:2,traySize:tray||5}}
function plateAlive(L,s,pi){return L.screws.some((sc,i)=>sc.p===pi&&!s.gone[i])}
function covered(L,s,i){const sc=L.screws[i];for(let pi=sc.p+1;pi<L.plates.length;pi++){const p=L.plates[pi];if(!plateAlive(L,s,pi))continue;if(sc.x>p.x-9&&sc.x<p.x+p.w+9&&sc.y>p.y-9&&sc.y<p.y+p.h+9)return true}return false}
function fixCan(L,s,i){if(s.gone[i]||covered(L,s,i))return false;const c=L.screws[i].c;return s.act.some(b=>b&&b.c===c&&b.n<3)||s.tray.length<s.traySize}
function fixMove(L,s,i){const c=L.screws[i].c;const n={gone:[...s.gone],tray:[...s.tray],act:s.act.map(b=>b&&{...b}),next:s.next,traySize:s.traySize};n.gone[i]=true;
 const b=n.act.find(b=>b&&b.c===c&&b.n<3);if(b){b.n++}else n.tray.push(c);
 let changed=true;while(changed){changed=false;for(let k=0;k<2;k++){const bx=n.act[k];if(bx&&bx.n===3){n.act[k]=n.next<L.queue.length?{c:L.queue[n.next++],n:0}:null;changed=true}
   const nb=n.act[k];if(nb&&nb.n<3){let j;while(nb.n<3&&(j=n.tray.indexOf(nb.c))>=0){n.tray.splice(j,1);nb.n++;changed=true}}}}
 return n}
function fixWon(s){return s.gone.every(Boolean)}
module.exports={fixInit,fixCan,fixMove,fixWon,covered,plateAlive};
if(require.main===module){
 // seeded rng
 let seed=1;const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646};
 const COLS=['pink','teal','gold','violet'];
 function gen(np,nsc,ncol){const plates=[];for(let i=0;i<np;i++){const w=110+rnd()*120|0,h=70+rnd()*90|0;plates.push({x:30+rnd()*(300-w)|0,y:70+rnd()*(300-h)|0,w,h,t:i%5})}
  const screws=[];const per=nsc/np;let cols=[];for(let k=0;k<nsc/3;k++)cols.push(COLS[k%ncol],COLS[k%ncol],COLS[k%ncol]);for(let i=cols.length-1;i>0;i--){const j=rnd()*(i+1)|0;[cols[i],cols[j]]=[cols[j],cols[i]]}
  let ci=0;plates.forEach((p,pi)=>{const k=pi<nsc%np?Math.ceil(per):Math.floor(per);const spots=[[14,14],[p.w-14,14],[14,p.h-14],[p.w-14,p.h-14],[p.w/2,p.h/2]].sort(()=>rnd()-.5);for(let j=0;j<k&&j<spots.length;j++)screws.push({p:pi,x:p.x+spots[j][0]|0,y:p.y+spots[j][1]|0,c:cols[ci++]})});
  while(ci<cols.length){const pi=rnd()*np|0,p=plates[pi];screws.push({p:pi,x:p.x+20+rnd()*(p.w-40)|0,y:p.y+20+rnd()*(p.h-40)|0,c:cols[ci++]})}
  const q=[];for(let k=0;k<nsc/3;k++)q.push(COLS[k%ncol]);for(let i=q.length-1;i>0;i--){const j=rnd()*(i+1)|0;[q[i],q[j]]=[q[j],q[i]]}
  return {plates,screws,queue:q}}
 function solve(L,tray){const memo=new Set();let nodes=0;const key=s=>s.gone.map(b=>b?1:0).join('')+'|'+[...s.tray].sort()+'|'+s.next+'|'+s.act.map(b=>b?b.c+b.n:'-');
  const dfs=s=>{nodes++;if(fixWon(s))return [];const k=key(s);if(memo.has(k))return null;memo.add(k);for(let i=0;i<L.screws.length;i++)if(fixCan(L,s,i)){const r=dfs(fixMove(L,s,i));if(r)return [i,...r]}return null};
  const sol=dfs(fixInit(L,tray));return {sol,nodes}}
 function randomPlay(L,tray,n=300){let wins=0;for(let t=0;t<n;t++){let s=fixInit(L,tray);while(!fixWon(s)){const m=[];for(let i=0;i<L.screws.length;i++)if(fixCan(L,s,i))m.push(i);if(!m.length)break;s=fixMove(L,s,m[Math.random()*m.length|0])}if(fixWon(s))wins++}return wins/n}
 const specs=[[2,6,2],[4,12,3],[6,18,4]];const out=[];
 specs.forEach(([np,ns,nc],li)=>{for(let sd=1;sd<4000;sd++){seed=sd*7919+li;const L=gen(np,ns,nc);
   // every plate should have a screw; every screw initially either free or covered; at least 2 free screws at start
   if(L.plates.some((p,pi)=>!L.screws.some(s=>s.p===pi)))continue;const s0=fixInit(L,5);const free=L.screws.filter((_,i)=>fixCan(L,s0,i)).length;if(free<2)continue;
   const cov=L.screws.filter((_,i)=>covered(L,s0,i)).length;if(li>0&&cov<ns/4)continue;
   const r=solve(L,5);if(!r.sol)continue;const rp=randomPlay(L,5);const target=[0.95,0.5,0.25][li];if(li===0?rp<target:rp>target||rp<0.03)continue;
   console.log('level',li+1,'seed',sd,'covered',cov,'free',free,'randomWin',rp.toFixed(2),'solLen',r.sol.length);out.push(L);break}});
 require('fs').writeFileSync('fixlevels.json',JSON.stringify(out));
}
