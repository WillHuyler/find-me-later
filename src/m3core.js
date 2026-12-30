/* ===== Match core (pure logic, no DOM) ===== */
const M3=(function(){
let NEXTID=1;
function rnd(st){st.seed=(st.seed*16807)%2147483647;return (st.seed-1)/2147483646}
function newPiece(st,t){return {t:t===undefined?Math.floor(rnd(st)*st.colors):t,s:0,id:NEXTID++}}
function inb(st,x,y){return x>=0&&y>=0&&x<st.w&&y<st.h&&st.mask[y][x]}
function slot(st,x,y){return inb(st,x,y)&&!st.crate[y][x]&&!(st.syrup&&st.syrup[y][x])}
function isSp(p){return !!(p&&p.s&&p.s!=='i')}
function movable(st,x,y){return slot(st,x,y)&&!(st.wrap&&st.wrap[y][x])}
function create(def,seed){const st={w:def.w||8,h:def.h||8,colors:def.colors||5,seed:(seed||def.seed||1)%2147483646+1,moves:def.moves,score:0,goals:JSON.parse(JSON.stringify(def.goals)),collected:{},chain:0};
  st.mask=[];st.butter=[];st.crate=[];st.g=[];st.wrap=[];st.syrup=[];st.dropPending=0;st.syrupHit=false;
  for(let y=0;y<st.h;y++){st.mask.push([]);st.butter.push([]);st.crate.push([]);st.g.push([]);st.wrap.push([]);st.syrup.push([]);for(let x=0;x<st.w;x++){const m=def.mask?def.mask[y][x]!=='.':true;st.mask[y].push(m);
    const ch=def.mask?def.mask[y][x]:'o';st.butter[y].push(ch==='b'?1:ch==='B'?2:0);st.crate[y].push(ch==='c'?1:ch==='C'?2:0);st.wrap[y].push(ch==='w'?1:ch==='W'?2:0);st.syrup[y].push(ch==='s'?1:0);st.g[y].push(null)}}
  // fill without initial matches
  for(let y=0;y<st.h;y++)for(let x=0;x<st.w;x++){if(!slot(st,x,y))continue;let p,tries=0;do{p=newPiece(st);tries++}while(tries<30&&((x>=2&&st.g[y][x-1]&&st.g[y][x-2]&&st.g[y][x-1].t===p.t&&st.g[y][x-2].t===p.t)||(y>=2&&st.g[y-1][x]&&st.g[y-2][x]&&st.g[y-1][x].t===p.t&&st.g[y-2][x].t===p.t)));st.g[y][x]=p}
  const dn=st.goals.filter(g=>g.k==='drop').reduce((a,g)=>a+g.n,0);st.dropPending=dn;
  if(dn){const cols=[];for(let x=0;x<st.w;x++){for(let y=0;y<st.h;y++){if(movable(st,x,y)){cols.push([x,y]);break}}}let k=0;while(st.dropPending>0&&k<2&&cols.length){const i=Math.floor(rnd(st)*cols.length);const [x,y]=cols.splice(i,1)[0];st.g[y][x]={t:9,s:'i',id:NEXTID++};st.dropPending--;k++}}
  if(!findMove(st))shuffle(st);
  return st}
function at(st,x,y){return inb(st,x,y)?st.g[y][x]:null}
// runs of 3+ same color (non-disco)
function runs(st){const out=[];const col=p=>p&&p.s!=='d'&&p.s!=='i'?p.t:-1;
  for(let y=0;y<st.h;y++){let x=0;while(x<st.w){const c=col(at(st,x,y));let e=x+1;while(c>=0&&e<st.w&&col(at(st,e,y))===c)e++;if(c>=0&&e-x>=3)out.push({dir:'h',c,cells:[...Array(e-x)].map((_,i)=>[x+i,y])});x=e}}
  for(let x=0;x<st.w;x++){let y=0;while(y<st.h){const c=col(at(st,x,y));let e=y+1;while(c>=0&&e<st.h&&col(at(st,x,e))===c)e++;if(c>=0&&e-y>=3)out.push({dir:'v',c,cells:[...Array(e-y)].map((_,i)=>[x,y+i])});y=e}}
  return out}
// group runs that share cells into clusters, decide specials
function clusters(st,prefer){const R=runs(st);const groups=[];const key=(x,y)=>x+','+y;
  R.forEach(r=>{const g=groups.find(G=>r.c===G.c&&r.cells.some(([x,y])=>G.set.has(key(x,y))));if(g){g.runs.push(r);r.cells.forEach(([x,y])=>g.set.add(key(x,y)))}else groups.push({c:r.c,runs:[r],set:new Set(r.cells.map(([x,y])=>key(x,y)))})});
  const col=p=>p&&p.s!=='d'&&p.s!=='i'?p.t:-1;
  for(let y=0;y<st.h-1;y++)for(let x=0;x<st.w-1;x++){const c=col(at(st,x,y));if(c<0)continue;if(col(at(st,x+1,y))!==c||col(at(st,x,y+1))!==c||col(at(st,x+1,y+1))!==c)continue;const sq=[[x,y],[x+1,y],[x,y+1],[x+1,y+1]];
    const g=groups.find(G=>G.c===c&&sq.some(([a,b])=>G.set.has(key(a,b))));if(g){g.sq=true;sq.forEach(([a,b])=>g.set.add(key(a,b)))}else groups.push({c,runs:[],sq:true,set:new Set(sq.map(([a,b])=>key(a,b)))})}
  return groups.map(G=>{const cells=[...G.set].map(k=>k.split(',').map(Number));let special=0,maxLen=G.runs.length?Math.max(...G.runs.map(r=>r.cells.length)):0;const hasH=G.runs.some(r=>r.dir==='h'),hasV=G.runs.some(r=>r.dir==='v');
    if(maxLen>=5)special='d';else if(hasH&&hasV)special='b';else if(maxLen===4)special=G.runs.find(r=>r.cells.length===4).dir==='h'?'v':'h';else if(G.sq)special='f';
    let pos=null;if(special){pos=cells.find(([x,y])=>prefer&&prefer.some(p=>p[0]===x&&p[1]===y))||(special==='b'?cells.find(([x,y])=>G.runs.filter(r=>r.cells.some(c=>c[0]===x&&c[1]===y)).length>1):null)||cells[Math.floor(cells.length/2)]}
    if(pos&&st.wrap[pos[1]][pos[0]]){pos=cells.find(([x,y])=>!st.wrap[y][x])||null;if(!pos)special=0}
    return {c:G.c,cells,special,pos}})}
// area of a special's blast
function blastCells(st,x,y,s){const out=[];if(s==='h'){for(let i=0;i<st.w;i++)out.push([i,y])}else if(s==='v'){for(let i=0;i<st.h;i++)out.push([x,i])}else if(s==='b'){for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)out.push([x+dx,y+dy])}
  else if(s==='B'){for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)out.push([x+dx,y+dy])}else if(s==='X'){for(let i=0;i<st.w;i++)out.push([i,y]);for(let i=0;i<st.h;i++)out.push([x,i])}
  else if(s==='XX'){for(let k=-1;k<=1;k++){for(let i=0;i<st.w;i++)out.push([i,y+k]);for(let i=0;i<st.h;i++)out.push([x+k,i])}}
  return out.filter(([a,b])=>inb(st,a,b))}
// clear a set of cells (with chained specials). returns events for the renderer
function clearCells(st,list,ev,origin){const queue=[...list];const done=new Set();const key=(x,y)=>x+','+y;
  while(queue.length){const [x,y,src]=queue.shift();const k=key(x,y);if(done.has(k)||!inb(st,x,y))continue;done.add(k);
    if(st.crate[y][x]){st.crate[y][x]--;ev.push({type:'crate',x,y,left:st.crate[y][x]});st.score+=40;bump(st,'crate');continue}
    if(st.syrup[y][x]){st.syrup[y][x]=0;st.syrupHit=true;ev.push({type:'syrup',x,y});st.score+=50;bump(st,'syrup');continue}
    const p=st.g[y][x];if(!p)continue;if(p.s==='i')continue;
    if(st.wrap[y][x]){st.wrap[y][x]--;ev.push({type:'wrap',x,y,left:st.wrap[y][x]});st.score+=40;bump(st,'wrap');continue}
    if(st.butter[y][x]){st.butter[y][x]--;ev.push({type:'butter',x,y,left:st.butter[y][x]});st.score+=30;bump(st,'butter')}
    st.g[y][x]=null;st.score+=60*(1+st.chain);bump(st,'c'+p.t);ev.push({type:'pop',x,y,p});
    if(p.s==='d'){const tc=src!==undefined&&src>=0?src:mostColor(st);ev.push({type:'disco',x,y,c:tc});for(let yy=0;yy<st.h;yy++)for(let xx=0;xx<st.w;xx++){const q=at(st,xx,yy);if(q&&q.t===tc&&q.s!=='d')queue.push([xx,yy])}}
    else if(p.s==='f'){ev.push({type:'blast',x,y,s:'f'});const near=[[x+1,y],[x-1,y],[x,y+1],[x,y-1]].filter(([a,b])=>inb(st,a,b));near.forEach(c=>queue.push(c));
      const ex=new Set(near.map(([a,b])=>key(a,b)));ex.add(k);const tg=pickTarget(st,done,ex);if(tg){ev.push({type:'fly',x,y,tx:tg[0],ty:tg[1]});queue.push([tg[0],tg[1]])}}
    else if(p.s){ev.push({type:'blast',x,y,s:p.s});blastCells(st,x,y,p.s).forEach(([a,b])=>queue.push([a,b]))}}
  return done}
// where a flamingo flies: the most useful cell for the goals
function pickTarget(st,done,ex){const key=(x,y)=>x+','+y;const ok=(x,y)=>inb(st,x,y)&&!done.has(key(x,y))&&!(ex&&ex.has(key(x,y)));const pick=list=>list.length?list[Math.floor(rnd(st)*list.length)]:null;
  const need=k=>st.goals.some(g=>g.k===k&&goalLeft(st,g)>0);const L={crate:[],syrup:[],wrap:[],butter:[],under:[],color:[],any:[]};
  const want=new Set(st.goals.filter(g=>g.k==='c'&&goalLeft(st,g)>0).map(g=>g.t));
  for(let y=0;y<st.h;y++)for(let x=0;x<st.w;x++){if(!ok(x,y))continue;const p=st.g[y][x];
    if(st.crate[y][x])L.crate.push([x,y]);else if(st.syrup[y][x])L.syrup.push([x,y]);else if(st.wrap[y][x])L.wrap.push([x,y]);else if(st.butter[y][x]&&p)L.butter.push([x,y]);
    else if(p&&p.s!=='i'){if(want.has(p.t))L.color.push([x,y]);L.any.push([x,y]);const up=y>0?at(st,x,y-1):null;if(up&&up.s==='i')L.under.push([x,y])}}
  return (need('crate')&&pick(L.crate))||(need('syrup')&&pick(L.syrup))||(need('wrap')&&pick(L.wrap))||(need('butter')&&pick(L.butter))||(need('drop')&&pick(L.under))||pick(L.color)||pick(L.any)}
function mostColor(st){const n={};let best=0,bc=0;for(let y=0;y<st.h;y++)for(let x=0;x<st.w;x++){const p=at(st,x,y);if(p&&p.s!=='d'&&p.s!=='i'){n[p.t]=(n[p.t]||0)+1;if(n[p.t]>best){best=n[p.t];bc=p.t}}}return bc}
function bump(st,k){st.collected[k]=(st.collected[k]||0)+1}
// damage crates next to matched cells
function crateHits(st,cells){const hits=[];const seen=new Set();cells.forEach(([x,y])=>[[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{const a=x+dx,b=y+dy,k=a+','+b;if(inb(st,a,b)&&(st.crate[b][a]||st.syrup[b][a])&&!seen.has(k)){seen.add(k);hits.push([a,b])}}));return hits}
// one resolution pass: returns events; spawns specials from clusters
function matchPass(st,prefer,ev){const C=clusters(st,prefer);if(!C.length)return false;const toClear=[];const spawns=[];
  C.forEach(c=>{c.cells.forEach(([x,y])=>{if(!(c.special&&c.pos[0]===x&&c.pos[1]===y))toClear.push([x,y])});if(c.special){const p=st.g[c.pos[1]][c.pos[0]];
      if(p&&p.s){toClear.push([c.pos[0],c.pos[1]])}spawns.push({x:c.pos[0],y:c.pos[1],t:c.c,s:c.special,from:c.cells})}});
  const hits=crateHits(st,C.flatMap(c=>c.cells));
  clearCells(st,[...toClear,...hits],ev);
  spawns.forEach(sp=>{const old=st.g[sp.y][sp.x];if(old&&!old.s&&!st.wrap[sp.y][sp.x]){st.g[sp.y][sp.x]=null;bump(st,'c'+old.t);if(st.butter[sp.y][sp.x]){st.butter[sp.y][sp.x]--;ev.push({type:'butter',x:sp.x,y:sp.y,left:st.butter[sp.y][sp.x]});bump(st,'butter')}}
    if(!st.g[sp.y][sp.x]){const p={t:sp.t,s:sp.s,id:NEXTID++};st.g[sp.y][sp.x]=p;ev.push({type:'spawn',x:sp.x,y:sp.y,p,from:sp.from});st.score+=sp.s==='d'?400:200}});
  return true}
function gravity(st){const moves=[];for(let x=0;x<st.w;x++){const slots=[];for(let y=st.h-1;y>=0;y--)if(slot(st,x,y)&&!st.wrap[y][x])slots.push(y);const pieces=[];slots.forEach(y=>{if(st.g[y][x])pieces.push({p:st.g[y][x],from:y})});
    slots.forEach(y=>st.g[y][x]=null);let i=0;for(;i<pieces.length;i++){const y=slots[i];st.g[y][x]=pieces[i].p;if(pieces[i].from!==y)moves.push({id:pieces[i].p.id,x,from:pieces[i].from,to:y})}
    let k=0;for(;i<slots.length;i++){const y=slots[i];const p=maybeDrop(st)||newPiece(st);st.g[y][x]=p;k++;moves.push({id:p.id,x,from:-k,to:y,fresh:true})}}return moves}
function maybeDrop(st){if(st.dropPending<=0)return null;let n=0;for(let y=0;y<st.h;y++)for(let x=0;x<st.w;x++){const p=st.g[y][x];if(p&&p.s==='i')n++}if(n>=2||rnd(st)>.3)return null;st.dropPending--;return {t:9,s:'i',id:NEXTID++}}
// pecan pies that reach the bottom are collected
function collectDrops(st,ev){let any=false;for(let x=0;x<st.w;x++){let y=-1;for(let yy=st.h-1;yy>=0;yy--)if(slot(st,x,yy)&&!st.wrap[yy][x]){y=yy;break}if(y<0)continue;const p=st.g[y][x];if(p&&p.s==='i'){st.g[y][x]=null;bump(st,'drop');st.score+=500;ev.push({type:'drop',x,y,p});any=true}}return any}
function settle(st,steps){let guard=0;while(guard++<60){const dev=[];if(collectDrops(st,dev)){steps.push({events:dev,falls:gravity(st)});continue}st.chain++;const e2=[];if(!matchPass(st,null,e2))break;steps.push({events:e2,falls:gravity(st),chain:st.chain})}st.chain=0}
function spread(st,steps){let cells=[];for(let y=0;y<st.h;y++)for(let x=0;x<st.w;x++)if(st.syrup[y][x])cells.push([x,y]);if(!cells.length||st.syrupHit)return;
  const opts=[];cells.forEach(([x,y])=>[[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{const a=x+dx,b=y+dy;if(movable(st,a,b)){const p=st.g[b][a];if(p&&!p.s)opts.push([a,b])}}));if(!opts.length)return;
  const [a,b]=opts[Math.floor(rnd(st)*opts.length)];st.g[b][a]=null;st.syrup[b][a]=1;steps.push({events:[{type:'spread',x:a,y:b}],falls:[]})}
function finish(st,steps){if(!findMove(st)){shuffle(st);steps.push({events:[{type:'shuffle'}],falls:[]})}return steps}
function swapCells(st,a,b){const t=st.g[a[1]][a[0]];st.g[a[1]][a[0]]=st.g[b[1]][b[0]];st.g[b[1]][b[0]]=t}
function adj(a,b){return Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])===1}
// try a swap. returns null if invalid, else list of steps [{events, falls}]
function trySwap(st,a,b){if(!adj(a,b)||!movable(st,...a)||!movable(st,...b))return null;const pa=at(st,...a),pb=at(st,...b);if(!pa||!pb)return null;
  swapCells(st,a,b);const steps=[];st.chain=0;st.syrupHit=false;let ev=[];
  if(isSp(pa)&&isSp(pb)){ // special combo
    const ss=[pa.s,pb.s].sort().join('');st.g[a[1]][a[0]]=null;st.g[b[1]][b[0]]=null;ev.push({type:'combo',x:b[0],y:b[1],a:pa.s,b:pb.s});
    if(pa.s==='d'&&pb.s==='d'){for(let y=0;y<st.h;y++)for(let x=0;x<st.w;x++)if(at(st,x,y)||(inb(st,x,y)&&st.crate[y][x]))ev.push(null);clearCells(st,allCells(st),ev)}
    else if(pa.s==='d'||pb.s==='d'){const o=pa.s==='d'?pb:pa;const targets=[];for(let y=0;y<st.h;y++)for(let x=0;x<st.w;x++){const q=at(st,x,y);if(q&&q.t===o.t&&!q.s){q.s=(o.s==='b'||o.s==='f')?o.s:(Math.random()<.5?'h':'v');targets.push([x,y])}}ev.push({type:'disco',x:b[0],y:b[1],c:o.t,convert:true});clearCells(st,targets,ev)}
    else if(ss==='ff'){const done=new Set();const tg=[];for(let i=0;i<3;i++){const t=pickTarget(st,done,new Set(tg.map(c=>c.join(','))));if(t){tg.push(t);ev.push({type:'fly',x:b[0],y:b[1],tx:t[0],ty:t[1]})}}clearCells(st,tg,ev)}
    else if(ss.includes('f')){const o=pa.s==='f'?pb:pa;const t=pickTarget(st,new Set(),null)||b;ev.push({type:'fly',x:b[0],y:b[1],tx:t[0],ty:t[1]});const kind=o.s;clearCells(st,blastCells(st,t[0],t[1],kind==='b'?'b':kind),ev);ev.push({type:'blast',x:t[0],y:t[1],s:kind})}
    else{const kind=ss==='bb'?'B':(ss.includes('b')?'XX':'X');clearCells(st,blastCells(st,b[0],b[1],kind),ev);ev.push({type:'blast',x:b[0],y:b[1],s:kind})}
    ev=ev.filter(Boolean);steps.push({events:ev,falls:gravity(st)});}
  else if((pa.s==='d'&&pb.s!=='i')||(pb.s==='d'&&pa.s!=='i')){const d=pa.s==='d'?pa:pb,o=pa.s==='d'?pb:pa;const dpos=pa.s==='d'?b:a;st.g[dpos[1]][dpos[0]]=null;ev.push({type:'pop',x:dpos[0],y:dpos[1],p:d});ev.push({type:'disco',x:dpos[0],y:dpos[1],c:o.t});
    const tg=[];for(let y=0;y<st.h;y++)for(let x=0;x<st.w;x++){const q=at(st,x,y);if(q&&q.t===o.t)tg.push([x,y])}clearCells(st,tg,ev);steps.push({events:ev,falls:gravity(st)})}
  else{if(!matchPass(st,[a,b],ev)){swapCells(st,a,b);return null}steps.push({events:ev,falls:gravity(st)})}
  st.moves--;
  settle(st,steps);spread(st,steps);
  return finish(st,steps)}
function allCells(st){const o=[];for(let y=0;y<st.h;y++)for(let x=0;x<st.w;x++)if(inb(st,x,y))o.push([x,y]);return o}
// hammer booster
function hammer(st,x,y){if(!inb(st,x,y))return null;const p=at(st,x,y);if(p&&p.s==='i')return null;const ev=[];clearCells(st,[[x,y]],ev);const steps=[{events:ev,falls:gravity(st)}];settle(st,steps);return finish(st,steps)}
// Kat's rocket booster: clears a whole row
function rocket(st,y){const ev=[{type:'blast',x:Math.floor(st.w/2),y,s:'h'}];clearCells(st,blastCells(st,0,y,'h'),ev);const steps=[{events:ev,falls:gravity(st)}];settle(st,steps);return finish(st,steps)}
// Will's 'trust me' booster: swap any two neighbors, no match needed, no move used
function forceSwap(st,a,b){if(!adj(a,b)||!movable(st,...a)||!movable(st,...b))return null;if(!at(st,...a)||!at(st,...b))return null;swapCells(st,a,b);const steps=[];const ev=[];if(matchPass(st,[a,b],ev))steps.push({events:ev,falls:gravity(st)});settle(st,steps);return finish(st,steps)}
// a cheer from the two of them: turns some pieces into specials
function weGotUs(st){const cells=[];for(let y=0;y<st.h;y++)for(let x=0;x<st.w;x++){const p=st.g[y][x];if(p&&!p.s&&!st.wrap[y][x])cells.push([x,y])}const out=[];['h','v','b'].forEach(s=>{if(!cells.length)return;const i=Math.floor(rnd(st)*cells.length);const [x,y]=cells.splice(i,1)[0];st.g[y][x].s=s;out.push({x,y,s})});return out}
function findMove(st){for(let y=0;y<st.h;y++)for(let x=0;x<st.w;x++){for(const [dx,dy] of [[1,0],[0,1]]){const a=[x,y],b=[x+dx,y+dy];if(!movable(st,...a)||!movable(st,...b))continue;const pa=at(st,...a),pb=at(st,...b);if(!pa||!pb)continue;
    if(isSp(pa)&&isSp(pb))return [a,b];if((pa.s==='d'&&pb.s!=='i')||(pb.s==='d'&&pa.s!=='i'))return [a,b];swapCells(st,a,b);const ok=runs(st).length>0||squares(st);swapCells(st,a,b);if(ok)return [a,b]}}return null}
function squares(st){const col=p=>p&&p.s!=='d'&&p.s!=='i'?p.t:-1;for(let y=0;y<st.h-1;y++)for(let x=0;x<st.w-1;x++){const c=col(at(st,x,y));if(c>=0&&col(at(st,x+1,y))===c&&col(at(st,x,y+1))===c&&col(at(st,x+1,y+1))===c)return true}return false}
function shuffle(st){const free=(x,y)=>st.g[y][x]&&st.g[y][x].s!=='i'&&!st.wrap[y][x];let tries=0;do{const ps=[];allCells(st).forEach(([x,y])=>{if(free(x,y))ps.push(st.g[y][x])});for(let i=ps.length-1;i>0;i--){const j=Math.floor(rnd(st)*(i+1));[ps[i],ps[j]]=[ps[j],ps[i]]}let k=0;allCells(st).forEach(([x,y])=>{if(free(x,y))st.g[y][x]=ps[k++]});tries++}while(tries<50&&(runs(st).length||squares(st)||!findMove(st)));
  if(runs(st).length||squares(st)||!findMove(st)){allCells(st).forEach(([x,y])=>{if(st.g[y][x]&&!st.g[y][x].s&&!st.wrap[y][x])st.g[y][x]=newPiece(st)});st.shuf=(st.shuf||0)+1;if(st.shuf<30&&(runs(st).length||squares(st)||!findMove(st)))return shuffle(st)}st.shuf=0}
function goalLeft(st,g){if(g.k==='drop')return Math.max(0,g.n-(st.collected.drop||0));if(g.k==='wrap'){let n=0;for(let y=0;y<st.h;y++)for(let x=0;x<st.w;x++)n+=st.wrap[y][x];return n}if(g.k==='syrup'){let n=0;for(let y=0;y<st.h;y++)for(let x=0;x<st.w;x++)n+=st.syrup[y][x];return n}if(g.k==='butter'){let n=0;for(let y=0;y<st.h;y++)for(let x=0;x<st.w;x++)n+=st.butter[y][x];return n}if(g.k==='crate'){let n=0;for(let y=0;y<st.h;y++)for(let x=0;x<st.w;x++)n+=st.crate[y][x];return n}return Math.max(0,g.n-(st.collected['c'+g.t]||0))}
function won(st){return st.goals.every(g=>goalLeft(st,g)===0)}
return {create,trySwap,hammer,rocket,forceSwap,weGotUs,findMove,shuffle,won,goalLeft,at,inb,slot,movable,runs,gravity,blastCells,isSp};
})();
if(typeof module!=='undefined')module.exports=M3;
