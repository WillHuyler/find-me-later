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
/* ===== level design ===== */
const M3SHAPES={full:null,
 diamond:['..oooo..','.oooooo.','oooooooo','oooooooo','oooooooo','oooooooo','.oooooo.','..oooo..'],
 hourglass:['oooooooo','oooooooo','.oooooo.','..oooo..','..oooo..','.oooooo.','oooooooo','oooooooo'],
 heart:['.oo..oo.','oooooooo','oooooooo','oooooooo','.oooooo.','..oooo..','...oo...','...oo...'],
 window:['oooooooo','oooooooo','oo.oo.oo','oooooooo','oooooooo','oo.oo.oo','oooooooo','oooooooo'],
 pillars:['oooooooo','o.oooo.o','o.oooo.o','oooooooo','oooooooo','o.oooo.o','o.oooo.o','oooooooo'],
 cross:['..oooo..','..oooo..','oooooooo','oooooooo','oooooooo','oooooooo','..oooo..','..oooo..'],
 zig:['oooooooo','o.oooooo','oooooo.o','oooooooo','oooooooo','o.oooooo','oooooo.o','oooooooo']};
const REGIONS=[{id:'flamingo',n:'The Black Flamingo',c1:'#2b1a3d',c2:'#5b2a8c',acc:'#ff4f9a',story:'ch1'},{id:'culinary',n:'The Culinary Kingdom',c1:'#c77a32',c2:'#ffd9a8',acc:'#ffc23c',story:'culinary'},
 {id:'road',n:'The Great American Road Trip',c1:'#2f7a9a',c2:'#9fd8ff',acc:'#1fc8b8',story:'road'},{id:'ridic',n:'The Kingdom of Ridiculousness',c1:'#7b4fd6',c2:'#c9b3ff',acc:'#ff9cc8',story:'ridic'},
 {id:'build',n:"The Builders' Universe",c1:'#1b2445',c2:'#5f8cff',acc:'#7fe8dc',story:'build'},{id:'cinema',n:'The Cinema Multiverse',c1:'#3a0f1e',c2:'#a01c45',acc:'#ffc23c',story:'cinema'},
 {id:'voyager',n:'The Voyager',c1:'#0b0d26',c2:'#3a2a7a',acc:'#b388ff',story:'voyager'},{id:'family',n:'The Family Adventure',c1:'#5b2a6e',c2:'#ffb07a',acc:'#ff7c8f',story:'family'}];
const PER_REGION=12,M3COUNT=REGIONS.length*PER_REGION;
function overlay(shape,f){const base=(M3SHAPES[shape]||M3SHAPES.window).map(r=>r.split(''));return base.map((row,y)=>row.map((c,x)=>c==='.'?'.':f(x,y)||'o').join(''))}
function m3Level(n){ // n from 1
  const r=Math.floor((n-1)/PER_REGION),k=(n-1)%PER_REGION;const ne=r*6+Math.floor(k/2)+1;const colors=n<=3?4:5;
  const shapes=['full','diamond','window','hourglass','heart','pillars','cross','zig'];let shape=n<=2?'full':shapes[(n+r)%shapes.length];
  const goals=[];let mask=null;let moves=Math.max(15,27-Math.floor(ne/4))+(k===PER_REGION-1?3:0);
  const t1=n%colors,t2=(n+2)%colors;
  if(n===1){goals.push({k:'c',t:0,n:12})}
  else if(n===2){goals.push({k:'c',t:1,n:15},{k:'c',t:2,n:15})}
  else{const type=(n<5)?(n===3?'butter':'collect'):[ 'collect','butter',r>=1?'wrap':'crate','mix',r>=2?'syrup':'butter','mix','drop','crate',r>=1?'wrapdrop':'butter','mix',r>=2?'syrup':'crate','mix'][k];
    if(type==='drop'||type==='wrap'||type==='syrup'||type==='wrapdrop'){return special(n,r,k,ne,shape,colors,moves,t1)}
    const amt=Math.min(30,12+Math.floor(ne*0.5));if(type!=='collect')moves+=6;if(ne>=40)moves+=5;if(ne<=12)moves+=3;if(type==='mix'&&ne>20)moves+=3;if(type==='mix'&&r>=3)moves+=3;if(type==='butter'&&r>=5)moves+=2;
    if(type==='collect'){goals.push({k:'c',t:t1,n:amt},{k:'c',t:t2,n:amt-4});mask=shape==='full'?null:overlay(shape,()=>null)}
    if(type==='butter'||type==='mix'){mask=overlay(shape==='full'?'window':shape,(x,y)=>{const cy=Math.abs(y-3.5),cx=Math.abs(x-3.5);if(ne>12&&cy<1.6&&cx<1.6)return 'B';const rr3=Math.min(r,3);return (cy<1.6+rr3*.3||cx<1+rr3*.3)?'b':null});goals.push({k:'butter'})}
    if(type==='crate'||type==='mix'){const base=mask||overlay(shape==='full'?'window':shape,()=>null);mask=base.map((row,y)=>row.split('').map((c,x)=>c==='.'?'.':((y===0||y===7)&&x>=2&&x<=5)||((x===0||x===7)&&y>=3&&y<=4)?(ne>20?'C':'c'):c).join(''));goals.push({k:'crate'})}
    if(type==='mix')goals.push({k:'c',t:t1,n:Math.floor(amt*.7)})}
  return {n,region:r,colors,moves:tune(moves,n,r),goals,mask,seed:n*7919+13}}
function tune(m,n,r){return n<=6?m:Math.max(14,Math.round(m*(.84-.025*r)))}
// pecan pies to bring down, gift-wrapped pieces, spreading syrup
function special(n,r,k,ne,shape,colors,moves,t1){const goals=[];let mask=null;const sh=shape==='full'?'window':shape;moves+=7+(ne>=40?3:0);
  const pies=Math.min(4,2+Math.floor(r/3)+(k>=8?1:0));if(k===6||k===8||r===0)moves+=pies*2+(r>=5?3:0);
  const amt=Math.min(24,10+Math.floor(ne*.35));
  if(r===0||k===6){mask=overlay(sh,()=>null);goals.push({k:'drop',n:pies},{k:'c',t:t1,n:amt})}
  else if(k===2){mask=overlay(sh,(x,y)=>{const cy=Math.abs(y-3.5),cx=Math.abs(x-3.5);return (Math.max(cx,cy)>1&&Math.max(cx,cy)<2.6)&&(x+y)%2===0?(ne>30&&cx<2&&cy<2?'W':'w'):null});goals.push({k:'wrap'},{k:'c',t:t1,n:Math.floor(amt*.9)})}
  else if(k===8){mask=overlay(sh,(x,y)=>(y===4||y===5)&&(x===1||x===2||x===5||x===6)?'w':null);goals.push({k:'drop',n:pies},{k:'wrap'});moves+=5}
  else{const seeds=k===4?[[0,7],[7,7],[0,6],[7,6],[1,7],[6,7]]:[[0,7],[1,7],[2,7],[5,7],[6,7],[7,7],[0,6],[7,6],[3,7],[4,7]];
    mask=overlay(sh,(x,y)=>seeds.some(([a,b])=>a===x&&b===y)?'s':null);goals.push({k:'syrup'},{k:'c',t:t1,n:Math.floor(amt*.9)});moves+=2}
  return {n,region:r,colors,moves:tune(moves,n,r),goals,mask,seed:n*7919+13}}
if(typeof module!=='undefined')module.exports={m3Level,REGIONS,PER_REGION,M3COUNT};
/* ================= ADVENTURE PUZZLE: renderer + controller ================= */
const M3COL=['#ff4f9a','#1fc8b8','#ffc23c','#e0335c','#ffb020','#9b6bff'];
const M3NAME=['hearts','gems','eggs','cherries','stars','flowers'];
const SPR={};
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function mkCanvas(w,h){if(typeof OffscreenCanvas!=='undefined'&&!window.M3_NODE){try{return new OffscreenCanvas(w,h)}catch(e){}}const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function gloss(c,cx,cy,r){const g=c.createRadialGradient(cx-r*.35,cy-r*.45,r*.05,cx-r*.2,cy-r*.3,r*.9);g.addColorStop(0,'rgba(255,255,255,.85)');g.addColorStop(.35,'rgba(255,255,255,.15)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g}
function pieceShape(c,t,S){const h=S/2;c.save();c.translate(h,h);const r=S*.38;
  c.shadowColor='rgba(0,0,0,.35)';c.shadowBlur=S*.08;c.shadowOffsetY=S*.05;
  const grad=(a,b)=>{const g=c.createLinearGradient(0,-r,0,r);g.addColorStop(0,a);g.addColorStop(1,b);return g};
  if(t===0){c.beginPath();c.moveTo(0,r*.95);c.bezierCurveTo(-r*1.3,r*.05,-r*.95,-r*1.05,0,-r*.42);c.bezierCurveTo(r*.95,-r*1.05,r*1.3,r*.05,0,r*.95);c.fillStyle=grad('#ff8cc0','#e01f72');c.fill();c.shadowColor='transparent';c.lineWidth=S*.035;c.strokeStyle='#9e0f4c';c.stroke();c.beginPath();c.ellipse(-r*.42,-r*.38,r*.24,r*.14,-.6,0,7);c.fillStyle='rgba(255,255,255,.75)';c.fill()}
  else if(t===1){c.beginPath();for(let i=0;i<6;i++){const a=Math.PI/6+i*Math.PI/3;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.fillStyle=grad('#8ff5ea','#0c9e91');c.fill();c.shadowColor='transparent';c.lineWidth=S*.035;c.strokeStyle='#066b62';c.stroke();
    c.beginPath();for(let i=0;i<6;i++){const a=Math.PI/6+i*Math.PI/3;c.lineTo(Math.cos(a)*r*.55,Math.sin(a)*r*.55)}c.closePath();c.fillStyle='rgba(255,255,255,.28)';c.fill();c.beginPath();c.moveTo(-r*.5,-r*.6);c.lineTo(-r*.1,-r*.75);c.lineTo(-r*.25,-r*.3);c.closePath();c.fillStyle='rgba(255,255,255,.8)';c.fill()}
  else if(t===2){c.beginPath();c.moveTo(-r*.95,r*.1);c.bezierCurveTo(-r*1.05,-r*.7,-r*.2,-r*1.02,r*.35,-r*.85);c.bezierCurveTo(r*1.05,-r*.6,r*1.05,r*.45,r*.5,r*.82);c.bezierCurveTo(0,r*1.1,-r*.95,r*.85,-r*.95,r*.1);c.fillStyle=grad('#ffffff','#e8dcc8');c.fill();c.shadowColor='transparent';c.lineWidth=S*.03;c.strokeStyle='#c9b48c';c.stroke();
    const yg=c.createRadialGradient(-r*.1,-r*.12,r*.05,0,0,r*.48);yg.addColorStop(0,'#ffe27a');yg.addColorStop(1,'#ff9d00');c.beginPath();c.arc(0,0,r*.46,0,7);c.fillStyle=yg;c.fill();c.beginPath();c.ellipse(-r*.15,-r*.18,r*.14,r*.09,-.5,0,7);c.fillStyle='rgba(255,255,255,.85)';c.fill()}
  else if(t===3){c.lineWidth=S*.05;c.strokeStyle='#3f8f2a';c.beginPath();c.moveTo(-r*.38,r*.05);c.quadraticCurveTo(-r*.1,-r*.9,r*.25,-r*.95);c.moveTo(r*.42,r*.05);c.quadraticCurveTo(r*.3,-r*.6,r*.25,-r*.95);c.stroke();
    [[-r*.42,r*.35],[r*.42,r*.35]].forEach(([x,y])=>{c.beginPath();c.arc(x,y,r*.52,0,7);const g=c.createRadialGradient(x-r*.2,y-r*.2,r*.05,x,y,r*.55);g.addColorStop(0,'#ff6b7f');g.addColorStop(1,'#b0102e');c.fillStyle=g;c.fill();c.beginPath();c.ellipse(x-r*.18,y-r*.2,r*.13,r*.08,-.6,0,7);c.fillStyle='rgba(255,255,255,.8)';c.fill()});
    c.shadowColor='transparent';c.beginPath();c.ellipse(r*.38,-r*.88,r*.3,r*.13,-.5,0,7);c.fillStyle='#5cb83a';c.fill()}
  else if(t===4){c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr2=i%2?r*.46:r*1.02;c.lineTo(Math.cos(a)*rr2,Math.sin(a)*rr2)}c.closePath();c.fillStyle=grad('#fff07a','#ff9a00');c.fill();c.shadowColor='transparent';c.lineWidth=S*.035;c.lineJoin='round';c.strokeStyle='#b06a00';c.stroke();c.beginPath();c.ellipse(-r*.2,-r*.32,r*.16,r*.1,-.5,0,7);c.fillStyle='rgba(255,255,255,.8)';c.fill()}
  else{for(let i=0;i<5;i++){c.save();c.rotate(i*Math.PI*2/5);c.beginPath();c.ellipse(0,-r*.55,r*.34,r*.5,0,0,7);c.fillStyle=grad('#d4b8ff','#7a3fe0');c.fill();c.restore()}c.shadowColor='transparent';c.beginPath();c.arc(0,0,r*.3,0,7);c.fillStyle='#ffe27a';c.fill();c.lineWidth=S*.025;c.strokeStyle='#b06a00';c.stroke()}
  c.restore()}
function sprite(t,s,S){const k=t+'_'+s+'_'+S;if(SPR[k])return SPR[k];const cv=mkCanvas(S,S),c=cv.getContext('2d');if(!c)return null;
  if(s==='i'){const h=S/2,r=S*.4;c.save();c.translate(h,h);c.shadowColor='rgba(0,0,0,.4)';c.shadowBlur=S*.08;c.shadowOffsetY=S*.05;
    c.beginPath();c.ellipse(0,r*.18,r*1.02,r*.82,0,0,7);c.fillStyle='#b9c1cc';c.fill();c.shadowColor='transparent';c.strokeStyle='#7d8693';c.lineWidth=S*.025;c.stroke();
    for(let i=0;i<14;i++){const a=i/14*Math.PI*2;c.beginPath();c.arc(Math.cos(a)*r*.86,r*.1+Math.sin(a)*r*.68,r*.17,0,7);c.fillStyle=i%2?'#f2b45a':'#e59b3c';c.fill()}
    const g=c.createRadialGradient(-r*.2,-r*.1,r*.1,0,r*.05,r*.8);g.addColorStop(0,'#a8521c');g.addColorStop(1,'#5e2a0c');c.beginPath();c.ellipse(0,r*.08,r*.74,r*.56,0,0,7);c.fillStyle=g;c.fill();
    for(let i=0;i<7;i++){const a=i/7*Math.PI*2,rr2=i?r*.42:0;c.save();c.translate(Math.cos(a)*rr2,r*.08+Math.sin(a)*rr2*.75);c.rotate(a+.6);c.beginPath();c.ellipse(0,0,r*.2,r*.12,0,0,7);c.fillStyle='#7a3410';c.fill();c.strokeStyle='#3d1806';c.lineWidth=S*.012;c.stroke();c.beginPath();c.moveTo(-r*.16,0);c.lineTo(r*.16,0);c.stroke();c.restore()}
    c.beginPath();c.ellipse(-r*.3,-r*.18,r*.26,r*.1,-.4,0,7);c.fillStyle='rgba(255,240,200,.55)';c.fill();c.restore();SPR[k]=cv;return cv}
  if(s==='f'){const h=S/2,r=S*.42;c.save();c.translate(h,h);c.shadowColor='rgba(0,0,0,.35)';c.shadowBlur=S*.08;c.shadowOffsetY=S*.04;
    const g=c.createRadialGradient(-r*.3,-r*.35,r*.1,0,0,r);g.addColorStop(0,'#fff');g.addColorStop(.25,M3COL[t]);g.addColorStop(1,'#2b1a3d');c.beginPath();c.arc(0,0,r,0,7);c.fillStyle=g;c.fill();c.shadowColor='transparent';
    c.lineWidth=S*.045;c.strokeStyle='#fff';c.stroke();
    c.fillStyle='#ff8cc0';c.strokeStyle='#7a0f3e';c.lineWidth=S*.02;c.beginPath();c.ellipse(r*.12,r*.18,r*.38,r*.24,-.25,0,7);c.fill();c.stroke();
    c.beginPath();c.moveTo(-r*.12,r*.12);c.bezierCurveTo(-r*.45,-r*.05,-r*.05,-r*.35,-r*.32,-r*.6);c.lineWidth=S*.06;c.strokeStyle='#ff8cc0';c.stroke();
    c.beginPath();c.arc(-r*.3,-r*.62,r*.12,0,7);c.fillStyle='#ff8cc0';c.fill();c.beginPath();c.moveTo(-r*.42,-r*.62);c.lineTo(-r*.6,-r*.5);c.lineTo(-r*.4,-r*.55);c.fillStyle='#2b1a3d';c.fill();
    c.strokeStyle='#7a0f3e';c.lineWidth=S*.025;c.beginPath();c.moveTo(r*.15,r*.4);c.lineTo(r*.15,r*.78);c.moveTo(r*.15,r*.58);c.lineTo(r*.32,r*.52);c.stroke();
    c.beginPath();c.ellipse(-r*.35,-r*.42,r*.28,r*.12,-.6,0,7);c.fillStyle='rgba(255,255,255,.35)';c.fill();c.restore();SPR[k]=cv;return cv}
  if(s==='d'){const h=S/2,r=S*.4;c.save();c.translate(h,h);c.shadowColor='rgba(255,255,255,.8)';c.shadowBlur=S*.15;const g=c.createRadialGradient(-r*.3,-r*.3,r*.1,0,0,r);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#8a8fa8');c.beginPath();c.arc(0,0,r,0,7);c.fillStyle=g;c.fill();c.shadowColor='transparent';
    c.save();c.beginPath();c.arc(0,0,r,0,7);c.clip();const n=6;for(let i=0;i<n;i++)for(let j=0;j<n;j++){c.fillStyle=M3COL[(i+j*2)%6];c.globalAlpha=.55;c.fillRect(-r+i*2*r/n+1,-r+j*2*r/n+1,2*r/n-2,2*r/n-2)}c.restore();c.globalAlpha=1;
    c.beginPath();c.ellipse(-r*.35,-r*.4,r*.25,r*.14,-.6,0,7);c.fillStyle='rgba(255,255,255,.9)';c.fill();c.restore();SPR[k]=cv;return cv}
  if(s==='b'){const h=S/2;const g=c.createRadialGradient(h,h,S*.2,h,h,S*.5);g.addColorStop(0,M3COL[t]+'cc');g.addColorStop(1,M3COL[t]+'00');c.fillStyle=g;c.fillRect(0,0,S,S)}
  pieceShape(c,t,S);
  if(s==='h'||s==='v'){c.save();c.translate(S/2,S/2);if(s==='v')c.rotate(Math.PI/2);c.globalCompositeOperation='source-atop';c.fillStyle='rgba(255,255,255,.75)';for(let i=-1;i<=1;i++)c.fillRect(-S*.5,i*S*.16-S*.04,S,S*.08);c.restore();
    c.save();c.translate(S/2,S/2);if(s==='v')c.rotate(Math.PI/2);c.fillStyle='#fff';c.strokeStyle='#2b1a3d';c.lineWidth=S*.025;[-1,1].forEach(d=>{c.beginPath();c.moveTo(d*S*.47,0);c.lineTo(d*S*.36,-S*.08);c.lineTo(d*S*.36,S*.08);c.closePath();c.fill();c.stroke()});c.restore()}
  if(s==='b'){c.save();c.translate(S/2,S/2);c.strokeStyle='#fff';c.lineWidth=S*.05;c.setLineDash([S*.06,S*.05]);c.beginPath();c.arc(0,0,S*.44,0,7);c.stroke();c.restore()}
  SPR[k]=cv;return cv}
/* ---------- controller ---------- */
let G3=null;
function m3Canvas(on){let cv=$('m3c');if(!cv&&on){cv=document.createElement('canvas');cv.id='m3c';cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:1;touch-action:none;display:block';$('stageWrap').appendChild(cv);bindM3Input(cv)}
  if(cv)cv.style.display=on?'block':'none';STAGE.style.visibility=on?'hidden':'visible';return cv}
function m3Layout(){const cv=$('m3c');const W=cv.clientWidth||360,H=cv.clientHeight||520,dpr=Math.min(2.5,window.devicePixelRatio||1);if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}
  const hud=100,CS=Math.floor(Math.min((W-28)/G3.st.w,(H-hud-26)/G3.st.h));const BX=Math.floor((W-CS*G3.st.w)/2),BY=hud+Math.floor((H-hud-CS*G3.st.h)/2);Object.assign(G3,{W,H,dpr,CS,BX,BY,hud})}
function vOf(p){if(!G3.vis[p.id])G3.vis[p.id]={x:0,y:0,sc:1,a:1,rot:0};return G3.vis[p.id]}
function syncVis(snap){const st=G3.st;const live=new Set();for(let y=0;y<st.h;y++)for(let x=0;x<st.w;x++){const p=st.g[y][x];if(!p)continue;live.add(p.id);const v=vOf(p);if(snap){v.x=x;v.y=y;v.sc=1;v.a=1}}for(const id in G3.vis)if(!live.has(+id))delete G3.vis[id]}
function tween(o,k,to,dur,ease='out',delay=0){return new Promise(r=>{G3.tw.push({o,k,from:o[k],to,t0:performance.now()+delay*(TEST?.01:1),dur:Math.max(1,dur*(TEST?.01:1)),ease,r})})}
function easeF(e,t){return e==='out'?1-Math.pow(1-t,3):e==='in'?t*t:e==='back'?1+2.7*Math.pow(t-1,3)+1.7*Math.pow(t-1,2):e==='bounce'?(t<.8?Math.pow(t/.8,2):1-Math.sin((t-.8)/.2*Math.PI)*.06):t}
function m3wait(ms){return new Promise(r=>setTimeout(r,ms*(TEST?.01:1)))}
function cellXY(x,y){return [G3.BX+(x+.5)*G3.CS,G3.BY+(y+.5)*G3.CS]}
function burst(x,y,col,n=14,spd=1){if(TEST)return;const [px,py]=cellXY(x,y);for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=(60+Math.random()*220)*spd;G3.parts.push({x:px,y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,life:.6+Math.random()*.5,t:0,col,sz:3+Math.random()*5,kind:Math.random()<.3?'star':'dot'})}}
function say3(text,big){G3.ann={text,t:0,big}}
function fxBeam(x,y,dir,col){G3.fx.push({k:'beam',x,y,dir,col,t:0,life:.45})}
function fxRing(x,y,r,col){G3.fx.push({k:'ring',x,y,r,col,t:0,life:.5})}
const CHAINW=['','','Nice!','Lovely!','Still!','Always!!','Always!!!'];
function RM3(){return !!(S.access&&S.access.motion)}
function aud3(n){try{if(window.ENG&&ENG.Audio)ENG.Audio.sfx(n)}catch(e){}}
function goalIdx(k){return G3.st.goals.findIndex(g=>g.k===k||(g.k==='c'&&k==='c'+g.t))}
function goalPos(i){const gs=G3.st.goals,gw=Math.min(78,(G3.W-170)/Math.max(1,gs.length));return [96+gw*i+gw/2,38]}
function gfly(x,y,kind,i){if(TEST||RM3())return;if(G3.gfly.length>14)return;const [sx,sy]=cellXY(x,y);const [tx,ty]=goalPos(i);G3.gfly.push({sx,sy,tx,ty,t:-Math.random()*.12,kind,i})}
function pop3(x,y,text,col){if(TEST)return;const [px,py]=cellXY(x,y);G3.pops.push({x:px,y:py,text,col:col||'#fff',t:0})}
async function playSteps(steps){if(!steps)return;const st=G3.st;for(const step of steps){const ch=step.chain||0;let npop=0,cx=0,cy=0;
    for(const e of step.events){if(!e)continue;
      if(e.type==='pop'){npop++;cx+=e.x;cy+=e.y;const v=G3.vis[e.p.id];if(v){G3.dying.push({p:e.p,v:{...v}});delete G3.vis[e.p.id]}burst(e.x,e.y,M3COL[e.p.t],RM3()?4:10);const gi=goalIdx('c'+e.p.t);if(gi>=0&&M3.goalLeft(st,st.goals[gi])>=0)gfly(e.x,e.y,'c'+e.p.t,gi)}
      else if(e.type==='fly'){G3.fx.push({k:'fly',x:e.x,y:e.y,tx:e.tx,ty:e.ty,t:0,life:.55});aud3('whoosh')}
      else if(e.type==='drop'){const v=G3.vis[e.p.id];if(v){G3.dying.push({p:e.p,v:{...v}});delete G3.vis[e.p.id]}burst(e.x,e.y,'#ffc23c',22,1.1);fxRing(e.x,e.y,1.6,'#ffc23c');pop3(e.x,e.y,'Pecan pie!','#ffe27a');const gi=goalIdx('drop');if(gi>=0)gfly(e.x,e.y,'drop',gi);sfx.coin();aud3('cheer')}
      else if(e.type==='wrap'){burst(e.x,e.y,'#1fc8b8',12,.8);burst(e.x,e.y,'#fff',6,.6);const gi=goalIdx('wrap');if(gi>=0)gfly(e.x,e.y,'wrap',gi);aud3('clink')}
      else if(e.type==='syrup'){burst(e.x,e.y,'#d98a1e',14,.9);const gi=goalIdx('syrup');if(gi>=0)gfly(e.x,e.y,'syrup',gi);aud3('roll')}
      else if(e.type==='spread'){burst(e.x,e.y,'#d98a1e',10,.5);if(!G3.spreadSaid){G3.spreadSaid=1;say3('The syrup spreads!')}aud3('hmm')}
      else if(e.type==='spawn'){const v=vOf(e.p);v.x=e.x;v.y=e.y;v.sc=0;tween(v,'sc',1,380,'back');burst(e.x,e.y,'#fff',18,.7);fxRing(e.x,e.y,.9,'#fff');if(e.p.s==='d')say3('Disco!',true)}
      else if(e.type==='blast'){if(e.s==='h'||e.s==='X'||e.s==='XX')fxBeam(e.x,e.y,'h','#fff');if(e.s==='v'||e.s==='X'||e.s==='XX')fxBeam(e.x,e.y,'v','#fff');if(e.s==='b'||e.s==='B')fxRing(e.x,e.y,e.s==='B'?2.5:1.5,'#ffe27a');if(e.s==='f')fxRing(e.x,e.y,1,'#ff8cc0');G3.shake=Math.max(G3.shake,RM3()?0:(e.s==='B'||e.s==='XX'?14:e.s==='f'?4:8));sfx.bonk();if(e.s==='b'||e.s==='B')aud3('crash')}
      else if(e.type==='disco'){fxRing(e.x,e.y,8,M3COL[e.c]);G3.shake=RM3()?0:12;G3.flash=.5;sfx.win()}
      else if(e.type==='butter'){burst(e.x,e.y,'#ffe27a',8,.6);const gi=goalIdx('butter');if(gi>=0&&!e.left)gfly(e.x,e.y,'butter',gi)}else if(e.type==='crate'){burst(e.x,e.y,'#b8865a',12,.8);G3.shake=Math.max(G3.shake,RM3()?0:3);if(!e.left){const gi=goalIdx('crate');if(gi>=0)gfly(e.x,e.y,'crate',gi)}aud3('clunk')}
      else if(e.type==='combo'){say3('Combo!',true);G3.shake=RM3()?0:14;G3.flash=.6;G3.slow=.35}
      else if(e.type==='shuffle'){say3('Shuffle!');syncVis(false);for(let y=0;y<st.h;y++)for(let x=0;x<st.w;x++){const p=st.g[y][x];if(p){const v=vOf(p);tween(v,'x',x,500,'out');tween(v,'y',y,500,'out')}}}}
    if(step.events.some(e=>e&&e.type==='pop')){if(S.sfx)tone(520*Math.pow(1.12,ch),.14,'triangle',.07,0,900*Math.pow(1.12,ch))}
    if(npop){const pts=npop*60*(1+ch);pop3(cx/npop,cy/npop,'+'+pts,ch>=2?'#ffe27a':'#fff');const was=G3.meter;G3.meter=Math.min(1,G3.meter+npop/42);if(was<1&&G3.meter>=1){say3('We Got Us is ready!');m3Panel()}}
    if(ch>=2){say3(CHAINW[Math.min(ch,6)]);G3.chainShow={n:ch+1,t:0}}if(ch>=4)G3.flash=Math.max(G3.flash||0,.35);if(ch===3||step.events.some(e=>e&&(e.type==='combo'||e.type==='disco')))react3(true);
    G3.dyT=0;await m3wait(200);
    const tws=[];for(const f of step.falls){const p=st.g[f.to][f.x];if(!p)continue;const v=vOf(p);v.x=f.x;if(f.fresh){v.y=f.from;v.sc=1;v.a=1}else v.y=f.from;tws.push(tween(v,'y',f.to,180+Math.sqrt(Math.max(1,f.to-f.from))*90,'in').then(()=>{v.sq=Math.min(1,.35+(f.to-f.from)*.08)}))}
    syncVis(false);await Promise.all(tws);await m3wait(40)}
  syncVis(true)}
async function m3Swap(a,b){if(G3.busy||G3.over)return;G3.busy=true;G3.idle=0;G3.hint=null;const st=G3.st;const pa=M3.at(st,...a),pb=M3.at(st,...b);if(!pa||!pb){G3.busy=false;return}
  if(!M3.movable(st,...a)||!M3.movable(st,...b)){G3.bad={a,b,t:0};sfx.oops();say3(st.wrap[a[1]][a[0]]||st.wrap[b[1]][b[0]]?'Unwrap it first':'Can\'t move that');G3.busy=false;return}
  const va=vOf(pa),vb=vOf(pb);sfx.tap();G3.moved=true;va.z=1;vb.z=0;await Promise.all([tween(va,'x',b[0],140),tween(va,'y',b[1],140),tween(vb,'x',a[0],140),tween(vb,'y',a[1],140)]);va.z=0;
  const steps=M3.trySwap(st,a,b);
  if(!steps){sfx.oops();G3.bad={a,b,t:0};if(S.access&&S.access.haptics&&navigator.vibrate)try{navigator.vibrate(30)}catch(e){}await Promise.all([tween(va,'x',a[0],170,'back'),tween(va,'y',a[1],170,'back'),tween(vb,'x',b[0],170,'back'),tween(vb,'y',b[1],170,'back')]);G3.busy=false;return}
  va.sq=.5;vb.sq=.5;await playSteps(steps);G3.busy=false;if(COOP&&COOP.id==='match'&&!M3.won(G3.st))say3(coopTurn(),true);await m3Check()}
async function m3Hammer(x,y){if(G3.busy||G3.over)return;if(!M3.inb(G3.st,x,y))return;G3.busy=true;G3.mode=null;S.m3.boost.hammer--;save();m3Panel();sfx.bonk();G3.shake=10;fxRing(x,y,1,'#fff');const steps=M3.hammer(G3.st,x,y);await playSteps(steps);G3.busy=false;await m3Check()}
async function m3Rocket(y){if(G3.busy||G3.over)return;G3.busy=true;G3.mode=null;S.m3.boost.rocket--;save();m3Panel();aud3('whoosh');const steps=M3.rocket(G3.st,y);await playSteps(steps);G3.busy=false;await m3Check()}
async function m3Force(a,b){if(G3.busy||G3.over)return;const st=G3.st;const pa=M3.at(st,...a),pb=M3.at(st,...b);if(!pa||!pb)return;G3.busy=true;const steps=M3.forceSwap(st,a,b);if(!steps){G3.bad={a,b,t:0};sfx.oops();G3.busy=false;return}
  G3.mode=null;S.m3.boost.swap--;save();m3Panel();const va=vOf(pa),vb=vOf(pb);await Promise.all([tween(va,'x',b[0],160),tween(va,'y',b[1],160),tween(vb,'x',a[0],160),tween(vb,'y',a[1],160)]);say3('Trust me.');await playSteps(steps);G3.busy=false;await m3Check()}
const CHEER=[["Kat","Fine. Here's a plan."],["Will","WE GOT US!"],["Kat","Protect the bubble."],["Will","Tactical sparkle deployed."]];
async function m3Cheer(){if(!G3||G3.busy||G3.over||G3.meter<1)return;G3.busy=true;G3.meter=0;m3Panel();const st=G3.st;const out=M3.weGotUs(st);const ln=CHEER[(G3.cheers=(G3.cheers||0)+1)%CHEER.length];G3.bub={who:ln[0]==='Kat'?'kat':'will',text:ln[1],t:0,life:2};
  say3('We Got Us!',true);G3.flash=.4;aud3('heart');for(const o of out){const p=st.g[o.y][o.x];const v=vOf(p);v.sc=.4;tween(v,'sc',1,420,'back');fxRing(o.x,o.y,1.2,'#ff8cc0');burst(o.x,o.y,'#ff8cc0',14,.8);await m3wait(160)}
  G3.busy=false}
async function m3Shuffle(){if(G3.busy||G3.over||S.m3.boost.shuffle<=0)return;G3.busy=true;S.m3.boost.shuffle--;save();m3Panel();M3.shuffle(G3.st);await playSteps([{events:[{type:'shuffle'}],falls:[]}]);G3.busy=false}
async function m3Check(){const st=G3.st;if(M3.won(st)){G3.over=true;await m3Win();return}if(st.moves<=0){G3.over=true;await m3Lose()}}
function m3Stars(){const st=G3.st,frac=st.moves/G3.def.moves;return frac>=.3?3:frac>=.12?2:1}
async function m3Win(){const st=G3.st;say3('Level complete!',true);sfx.win();confetti(60);await m3wait(700);
  // victory lap: leftover moves become rockets
  const stars=m3Stars();let left=Math.min(st.moves,12);if(left>0){say3("Will's victory lap!",true);await m3wait(500)}
  while(left-->0){const cells=[];for(let y=0;y<st.h;y++)for(let x=0;x<st.w;x++){const p=st.g[y][x];if(p&&!p.s)cells.push([x,y])}if(!cells.length)break;const [x,y]=cells[Math.floor(Math.random()*cells.length)];const p=st.g[y][x];p.s=Math.random()<.5?'h':'v';burst(x,y,'#fff',8);st.score+=300;st.moves--;sfx.coin();await m3wait(90)}
  await m3wait(300);for(let k=0;k<3;k++){const cells=[];for(let y=0;y<st.h;y++)for(let x=0;x<st.w;x++){const p=st.g[y][x];if(p&&p.s&&p.s!=='i')cells.push([x,y])}if(!cells.length)break;const steps=M3.hammer(st,...cells[0]);if(!steps)break;await playSteps(steps)}
  const n=G3.def.n;const prev=S.m3.stars[n]||0;S.m3.stars[n]=Math.max(prev,stars);if(S.m3.max<n+1)S.m3.max=Math.min(M3COUNT+1,n+1);S.m3.best[n]=Math.max(S.m3.best[n]||0,st.score);
  arcEnd('match',n,st.score,true);let reward='';if(!prev){const kinds=[['hammer','+1 Hammer'],['shuffle','+1 Shuffle'],['rocket',"+1 Kat's Rocket"],['swap',"+1 Will's Trust Me"]];const [kk,lab]=kinds[n%4];S.m3.boost[kk]=(S.m3.boost[kk]||0)+1;reward=lab}save();
  const storyNow=n%PER_REGION===0?REGIONS[n/PER_REGION-1]:null;
  modal(`<div class="kick">Level ${n} complete</div><h2>${['','Lovely!','Wonderful!','Perfect!'][stars]}</h2><div style="font-size:54px;letter-spacing:6px;color:#ffc23c;text-shadow:0 3px 0 #c47f00">${'★'.repeat(stars)}<span style="color:#e2d7ee;text-shadow:none">${'★'.repeat(3-stars)}</span></div><p>Score ${st.score.toLocaleString()}${reward?` · <b>${reward}</b>`:''}</p>${storyNow?`<p><b>New story unlocked:</b> ${esc(storyNow.n)}</p>`:''}
   ${storyNow?`<button class="btn p" id="wStory">Watch the story</button>`:''}${n<M3COUNT?`<button class="btn g" id="wNext">Next level</button>`:''}<button class="btn n" style="background:#f0e8f9;color:#2b1a3d" id="wMap">Map</button>`);
  if($('wNext'))$('wNext').onclick=()=>{closeModal();m3Play(n+1)};$('wMap').onclick=()=>{closeModal();m3Map()};if($('wStory'))$('wStory').onclick=()=>{closeModal();playStory(storyNow)}}
async function m3Lose(){if(S.playMode==='t90'){G3.st.moves+=5;G3.over=false;say3('Take a 90. +5 moves',true);m3Panel();return}if(VS&&VS.id==='match'){arcEnd('match',G3.def.n,G3.st.score,false)}sfx.oops();say3('Out of moves');await m3wait(500);const can=!G3.extraUsed;
  modal(`<div class="kick">Level ${G3.def.n}</div><h2>So close!</h2><p>${esc(goalText())}</p>${can?`<button class="btn y" id="lMore">Will's pep talk: +5 moves</button>`:''}<button class="btn g" id="lRetry">Try again</button><button class="btn n" style="background:#f0e8f9;color:#2b1a3d" id="lMap">Map</button>`);
  if($('lMore'))$('lMore').onclick=()=>{closeModal();G3.extraUsed=true;G3.st.moves+=5;G3.over=false;say3('+5 moves!',true);m3Panel()};$('lRetry').onclick=()=>{closeModal();m3Play(G3.def.n)};$('lMap').onclick=()=>{closeModal();m3Map()}}
function goalText(){const st=G3.st;return st.goals.map(g=>{const l=M3.goalLeft(st,g);return g.k==='butter'?`${l} butter tiles left`:g.k==='crate'?`${l} crates left`:g.k==='drop'?`${l} pecan pies to bring down`:g.k==='wrap'?`${l} gift wraps left`:g.k==='syrup'?`${l} syrup spills left`:`${l} ${M3NAME[g.t]} left`}).join(', ')}
/* ---------- drawing ---------- */
const M3IMG={};function img3(n){if(!M3IMG[n]&&typeof Image!=='undefined'){const i=new Image();i.src='img/'+n+'.jpg';M3IMG[n]=i}return M3IMG[n]}
function drawGoalIcon(c,g,x,y,s){if(g.k==='drop'){const sp=sprite(9,'i',Math.round(s*G3.dpr));if(sp)c.drawImage(sp,x-s/2,y-s/2,s,s)}else if(g.k==='wrap'){rr(c,x-s*.38,y-s*.38,s*.76,s*.76,s*.12);c.fillStyle='#ff8cc0';c.fill();drawWrap(c,x,y,s*.9,1)}else if(g.k==='syrup'){drawSyrup(c,x-s*.42,y-s*.42,s*.84,0)}else if(g.k==='c'){const sp=sprite(g.t,0,Math.round(s*G3.dpr));if(sp)c.drawImage(sp,x-s/2,y-s/2,s,s)}else if(g.k==='butter'){rr(c,x-s*.4,y-s*.4,s*.8,s*.8,s*.15);c.fillStyle='#ffe27a';c.fill();c.strokeStyle='#d9a400';c.lineWidth=2;c.stroke()}else{rr(c,x-s*.4,y-s*.4,s*.8,s*.8,s*.08);c.fillStyle='#b8865a';c.fill();c.strokeStyle='#6b4a2a';c.lineWidth=2;c.stroke();c.beginPath();c.moveTo(x-s*.4,y);c.lineTo(x+s*.4,y);c.stroke()}}
function drawWrap(c,cx,cy,S,n){c.save();c.translate(cx,cy);c.fillStyle=n>1?'#e0b020':'#1fc8b8';c.strokeStyle=n>1?'#7a5a00':'#066b62';c.lineWidth=S*.03;
  c.globalAlpha=.9;c.fillRect(-S*.09,-S*.46,S*.18,S*.92);c.fillRect(-S*.46,-S*.09,S*.92,S*.18);c.globalAlpha=1;c.strokeRect(-S*.09,-S*.46,S*.18,S*.92);c.strokeRect(-S*.46,-S*.09,S*.92,S*.18);
  [-1,1].forEach(d=>{c.beginPath();c.ellipse(d*S*.14,-S*.12,S*.14,S*.09,d*.6,0,7);c.fill();c.stroke()});c.beginPath();c.arc(0,-S*.1,S*.07,0,7);c.fill();c.stroke();
  if(n>1){c.fillStyle='#fff';c.font=`700 ${S*.22}px Fredoka, sans-serif`;c.textAlign='center';c.fillText('x2',S*.3,S*.42)}c.restore()}
function drawSyrup(c,px,py,CS,t){c.save();const g=c.createRadialGradient(px+CS*.4,py+CS*.38,CS*.05,px+CS/2,py+CS/2,CS*.62);g.addColorStop(0,'#ffcf6b');g.addColorStop(.6,'#d98a1e');g.addColorStop(1,'#8a4a08');c.fillStyle=g;
  c.beginPath();const n=24;for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,r=CS*(.43+.035*Math.sin(a*4+t*1.5)+.025*Math.sin(a*7-t));const X=px+CS/2+Math.cos(a)*r,Y=py+CS/2+Math.sin(a)*r;i?c.lineTo(X,Y):c.moveTo(X,Y)}c.closePath();c.fill();
  c.strokeStyle='rgba(120,60,0,.55)';c.lineWidth=1.5;c.stroke();
  [[.72,.7,.07],[.28,.74,.05],[.66,.28,.045]].forEach(([u,v,r])=>{c.beginPath();c.arc(px+CS*u,py+CS*v,CS*r,0,7);c.fillStyle='rgba(255,214,140,.75)';c.fill()});
  c.fillStyle='rgba(255,255,255,.6)';c.beginPath();c.ellipse(px+CS*.38,py+CS*.33,CS*.15,CS*.06,-.5,0,7);c.fill();c.restore()}
function m3Draw(now){const c=$('m3c').getContext('2d');if(!c)return;m3Layout();const {W,H,dpr,CS,BX,BY,st}=G3;c.setTransform(dpr,0,0,dpr,0,0);
  const R=REGIONS[G3.def.region]||REGIONS[0];const tt=now/1000;const G3D=!!G3.g3;if(G3D)c.clearRect(0,0,W,H);else drawBackdrop(c,R,W,H,dpr,tt);
  let sx=0,sy=0;if(G3.shake>0){sx=(Math.random()-.5)*G3.shake;sy=(Math.random()-.5)*G3.shake;G3.shake*=.86;if(G3.shake<.4)G3.shake=0}c.save();c.translate(sx,sy);
  // board
  const TH=G3D?null:drawFrame(c,BX,BY,CS*st.w,CS*st.h,R);
  if(!G3D)for(let y=0;y<st.h;y++)for(let x=0;x<st.w;x++){if(!st.mask[y][x])continue;const px=BX+x*CS,py=BY+y*CS;rr(c,px+1.5,py+1.5,CS-3,CS-3,CS*.18);c.fillStyle=(x+y)%2?TH.a:TH.b;c.fill();
    if(st.syrup[y][x]){drawSyrup(c,px,py,CS,tt+x+y);continue}
    const b=st.butter[y][x];if(b){rr(c,px+3,py+3,CS-6,CS-6,CS*.2);const g=c.createLinearGradient(px,py,px,py+CS);g.addColorStop(0,b>1?'#ffd23c':'#fff0a0');g.addColorStop(1,b>1?'#f0a800':'#ffd860');c.fillStyle=g;c.fill();c.fillStyle='rgba(255,255,255,.5)';rr(c,px+CS*.18,py+CS*.14,CS*.35,CS*.12,CS*.06);c.fill()}
    const k=st.crate[y][x];if(k){rr(c,px+3,py+3,CS-6,CS-6,CS*.1);c.fillStyle=k>1?'#9a6a3a':'#c0905a';c.fill();c.strokeStyle='#5a3a1a';c.lineWidth=2.5;c.stroke();c.beginPath();c.moveTo(px+6,py+6);c.lineTo(px+CS-6,py+CS-6);c.moveTo(px+CS-6,py+6);c.lineTo(px+6,py+CS-6);c.stroke();if(k===1){c.strokeStyle='#2b1a12';c.lineWidth=1.5;c.beginPath();c.moveTo(px+CS*.3,py+CS*.2);c.lineTo(px+CS*.45,py+CS*.45);c.lineTo(px+CS*.38,py+CS*.7);c.stroke()}}}
  // pieces
  const sel=G3.sel,hint=G3.hint;const spS=Math.round(CS*dpr);
  for(let y=0;y<st.h;y++)for(let x=0;x<st.w;x++){const p=st.g[y][x];if(!p)continue;const v=vOf(p);let px=BX+(v.x+.5)*CS,py=BY+(v.y+.5)*CS,sc=v.sc;if(G3D){if(v.sq)v.sq=Math.max(0,v.sq-G3.dt*5);if(st.wrap[y][x])drawWrap(c,px,py,CS*.98,st.wrap[y][x]);continue}
    if(hint&&((hint[0][0]===x&&hint[0][1]===y)||(hint[1][0]===x&&hint[1][1]===y))){sc*=1+Math.sin(now/120)*.08}
    if(sel&&sel[0]===x&&sel[1]===y){sc*=1.12;c.beginPath();c.arc(px,py,CS*.48,0,7);c.fillStyle='rgba(255,255,255,.35)';c.fill()}
    if(p.s==='d'||p.s==='b'){c.save();c.globalAlpha=.35+.25*Math.sin(now/200);c.beginPath();c.arc(px,py,CS*.52,0,7);c.fillStyle=p.s==='d'?'#fff':M3COL[p.t];c.fill();c.restore()}
    if(G3.bad&&((G3.bad.a[0]===x&&G3.bad.a[1]===y)||(G3.bad.b[0]===x&&G3.bad.b[1]===y))){const k=G3.bad.t/.4;if(k<1){px+=Math.sin(k*30)*CS*.07*(1-k);c.beginPath();c.arc(px,py,CS*.5,0,7);c.fillStyle=`rgba(255,60,90,${.35*(1-k)})`;c.fill()}}
    if(v.sq){v.sq=Math.max(0,v.sq-G3.dt*5)}const sq=v.sq?Math.sin((1-v.sq)*Math.PI)*.18*v.sq/Math.max(.01,v.sq)*v.sq:0;
    const idle=RM3()||p.s?0:Math.sin(now/700+p.id*1.7)*.012;
    const sp=sprite(p.t,p.s,spS);if(!sp)continue;const d=CS*sc;c.save();c.globalAlpha=v.a;c.translate(px,py+d*sq*.25);c.scale(1+sq+idle,1-sq+idle);if(p.s==='d')c.rotate(now/900);if(p.s==='f')c.rotate(Math.sin(now/300)*.08);c.drawImage(sp,-d/2,-d/2,d,d);c.restore();
    if(st.wrap[y][x])drawWrap(c,px,py,CS*.98,st.wrap[y][x])}
  if(G3.bad){G3.bad.t+=G3.dt;if(G3.bad.t>.4)G3.bad=null}
  // dying pieces
  G3.dying=G3D?[]:G3.dying.filter(dd=>{dd.t=(dd.t||0)+G3.dt;const k=dd.t/.22;if(k>=1)return false;const px=BX+(dd.v.x+.5)*CS,py=BY+(dd.v.y+.5)*CS;const sp=sprite(dd.p.t,dd.p.s,spS);if(sp){const d=CS*(1+k*.5);c.save();c.globalAlpha=1-k;c.drawImage(sp,px-d/2,py-d/2,d,d);c.restore()}return true});
  // fx
  G3.fx=G3.fx.filter(f=>{f.t+=G3.dt;const k=f.t/f.life;if(k>=1)return false;const [px,py]=cellXY(f.x,f.y);c.save();c.globalCompositeOperation='lighter';
    if(f.k==='fly'){c.globalCompositeOperation='source-over';const [tx,ty]=cellXY(f.tx,f.ty);const e=easeF('out',k);const qx=px+(tx-px)*e,qy=py+(ty-py)*e-Math.sin(k*Math.PI)*CS*2;const sp=sprite(0,'f',spS);
      for(let j=1;j<6;j++){const kk=Math.max(0,k-j*.04),ee=easeF('out',kk);c.globalAlpha=.18*(6-j)/5;c.beginPath();c.arc(px+(tx-px)*ee,py+(ty-py)*ee-Math.sin(kk*Math.PI)*CS*2,CS*.18,0,7);c.fillStyle='#ff8cc0';c.fill()}
      c.globalAlpha=1;if(sp){c.save();c.translate(qx,qy);c.rotate(Math.atan2(ty-py,tx-px)*.3);c.drawImage(sp,-CS*.45,-CS*.45,CS*.9,CS*.9);c.restore()}}
    else if(f.k==='beam'){c.globalAlpha=1-k;const w=CS*(.9-k*.6);const g=f.dir==='h'?c.createLinearGradient(0,py-w/2,0,py+w/2):c.createLinearGradient(px-w/2,0,px+w/2,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,255,230,1)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;if(f.dir==='h')c.fillRect(BX-10,py-w/2,CS*st.w+20,w);else c.fillRect(px-w/2,BY-10,w,CS*st.h+20)}
    else{c.globalAlpha=(1-k)*.9;c.beginPath();c.arc(px,py,CS*(.3+f.r*k),0,7);c.lineWidth=CS*.25*(1-k);c.strokeStyle=f.col;c.stroke()}c.restore();return true});
  G3.parts=G3.parts.filter(p=>{p.t+=G3.dt;if(p.t>=p.life)return false;p.vy+=600*G3.dt;p.x+=p.vx*G3.dt;p.y+=p.vy*G3.dt;if(G3D)return true;c.globalAlpha=1-p.t/p.life;c.fillStyle=p.col;if(p.kind==='star'){c.save();c.translate(p.x,p.y);c.rotate(p.t*6);c.beginPath();for(let i=0;i<8;i++){const r=i%2?p.sz*.4:p.sz*1.2,a=i*Math.PI/4;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.fill();c.restore()}else{c.beginPath();c.arc(p.x,p.y,p.sz,0,7);c.fill()}c.globalAlpha=1;return true});
  G3.pops=G3.pops.filter(q=>{q.t+=G3.dt;if(q.t>.9)return false;c.save();c.globalAlpha=q.t>.6?(.9-q.t)/.3:1;c.font='700 18px Fredoka, sans-serif';c.textAlign='center';c.lineWidth=4;c.strokeStyle='rgba(43,26,61,.85)';c.strokeText(q.text,q.x,q.y-q.t*40);c.fillStyle=q.col;c.fillText(q.text,q.x,q.y-q.t*40);c.restore();return true});
  c.restore();
  if(G3.flash>0){c.fillStyle=`rgba(255,250,235,${Math.min(.5,G3.flash)})`;c.fillRect(0,0,W,H);G3.flash-=G3.dt*1.6}
  // HUD
  rr(c,8,8,W-16,78,18);c.fillStyle='rgba(20,8,40,.7)';c.fill();c.strokeStyle='rgba(255,194,60,.6)';c.lineWidth=2;c.stroke();
  c.beginPath();c.arc(50,47,30,0,7);const mg=c.createLinearGradient(0,17,0,77);mg.addColorStop(0,'#ff7cb6');mg.addColorStop(1,'#c4246a');c.fillStyle=mg;c.fill();c.strokeStyle='#fff';c.lineWidth=3;c.stroke();
  c.fillStyle='#fff';c.textAlign='center';c.font='700 24px Fredoka, Arial Rounded MT Bold, sans-serif';c.fillText(String(Math.max(0,st.moves)),50,55);c.font='600 10px Fredoka, sans-serif';c.fillText('MOVES',50,70);
  const gs=st.goals,gw=Math.min(78,(W-170)/Math.max(1,gs.length));gs.forEach((g,i)=>{const gx=96+gw*i+gw/2;const pu=(G3.gpulse[i]||0);if(pu>0)G3.gpulse[i]=Math.max(0,pu-G3.dt*3);drawGoalIcon(c,g,gx,38,32*(1+pu*.3));const l=M3.goalLeft(st,g);c.font='700 17px Fredoka, sans-serif';c.fillStyle=l?'#fff':'#5de07a';c.fillText(l?String(l):'✓',gx,74)});
  const ki=img3('kat'),wi=img3('will');[[W-70,ki],[W-36,wi]].forEach(([x,im])=>{c.save();c.beginPath();c.arc(x,47,17,0,7);c.clip();if(im&&im.complete&&im.naturalWidth)c.drawImage(im,x-17,30,34,34);else{c.fillStyle='#ff7cb6';c.fill()}c.restore();c.beginPath();c.arc(x,47,17,0,7);c.strokeStyle='#fff';c.lineWidth=2;c.stroke()});
  c.font='600 11px Fredoka, sans-serif';c.fillStyle='#ffe08a';c.fillText(`Level ${G3.def.n}`,W-53,79);
  // We Got Us meter
  {const mw=W-16,mx=8,my=88,full=G3.meter>=1;rr(c,mx,my,mw,7,3.5);c.fillStyle='rgba(20,8,40,.55)';c.fill();if(G3.meter>0){rr(c,mx,my,Math.max(7,mw*G3.meter),7,3.5);const mg2=c.createLinearGradient(mx,0,mx+mw,0);mg2.addColorStop(0,'#ff4f9a');mg2.addColorStop(1,'#1fc8b8');c.fillStyle=mg2;c.fill();if(full){c.save();c.globalAlpha=.4+.4*Math.sin(now/180);c.shadowColor='#ff8cc0';c.shadowBlur=12;c.fill();c.restore()}}}
  // goal flies
  G3.gfly=G3.gfly.filter(q=>{q.t+=G3.dt;if(q.t<0)return true;const k=Math.min(1,q.t/.55);if(k>=1){G3.gpulse[q.i]=1;return false}const e=easeF('in',k);const x=q.sx+(q.tx-q.sx)*e,y=q.sy+(q.ty-q.sy)*e-Math.sin(k*Math.PI)*60;const g=st.goals[q.i];if(g){c.save();c.globalAlpha=.95;drawGoalIcon(c,g,x,y,26*(1-k*.3));c.restore()}return true});
  if(G3.chainShow){const q=G3.chainShow;q.t+=G3.dt;if(q.t>1.2)G3.chainShow=null;else{c.save();c.globalAlpha=q.t>.9?(1.2-q.t)/.3:1;c.font='700 16px Fredoka, sans-serif';c.textAlign='left';c.fillStyle='#ffe27a';c.fillText('Chain x'+q.n,14,BY-6);c.restore()}}
  drawBubble(c,W);
  // first-level coach: a finger shows the swipe
  if(G3.def.n<=2&&!G3.moved&&!G3.busy&&G3.hint&&!TEST){const [a,b]=G3.hint;const k=(now/1100)%1;const [ax,ay]=cellXY(a[0],a[1]),[bx,by]=cellXY(b[0],b[1]);const e=easeF('out',Math.min(1,k*1.6));const fx=ax+(bx-ax)*e,fy=ay+(by-ay)*e;c.save();c.globalAlpha=k>.85?(1-k)/.15:1;c.font=`${CS*.8}px serif`;c.textAlign='center';c.fillText('👆',fx+CS*.15,fy+CS*.55);c.restore()}
  // level intro banner (does not block play)
  if(G3.intro){const q=G3.intro;q.t+=G3.dt;if(q.t>2.2)G3.intro=null;else{const k=q.t<.25?q.t/.25:q.t>1.8?(2.2-q.t)/.4:1;c.save();c.globalAlpha=k;const bw=Math.min(W-40,300),bh=86,bx=(W-bw)/2,by=BY+CS*st.h/2-bh/2;rr(c,bx,by,bw,bh,20);c.fillStyle='rgba(28,12,50,.92)';c.fill();c.strokeStyle='#ffc23c';c.lineWidth=3;c.stroke();
    c.fillStyle='#ffe08a';c.font='700 15px Fredoka, sans-serif';c.textAlign='center';c.fillText(`Level ${G3.def.n} · ${st.moves} moves`,W/2,by+24);const n=st.goals.length;st.goals.forEach((g,i)=>{const gx=W/2+(i-(n-1)/2)*70;drawGoalIcon(c,g,gx,by+52,30);c.fillStyle='#fff';c.font='700 14px Fredoka, sans-serif';const l=M3.goalLeft(st,g);c.fillText(g.k==='c'||g.k==='drop'?'x'+l:'all '+l,gx,by+80)});c.restore()}}
  // announcer
  if(G3.ann){const a=G3.ann;a.t+=G3.dt;const k=a.t/1.1;if(k>=1)G3.ann=null;else{const s=(a.big?44:34)*(k<.15?k/.15*1.2:k<.25?1.2-(k-.15)*2:1);c.save();c.globalAlpha=k>.75?(1-k)/.25:1;c.translate(W/2,BY+CS*st.h/2);c.rotate(-.05);c.font=`700 ${s}px Fredoka, Arial Rounded MT Bold, sans-serif`;c.textAlign='center';c.lineWidth=8;c.strokeStyle='#2b1a3d';c.strokeText(a.text,0,0);const tg=c.createLinearGradient(0,-s,0,0);tg.addColorStop(0,'#fff6c8');tg.addColorStop(1,'#ffc23c');c.fillStyle=tg;c.fillText(a.text,0,0);c.restore()}}}
function m3Loop(now){if(!G3||G3.stop)return;const dt=Math.min(.05,(now-(G3.last||now))/1000);G3.last=now;G3.dt=TEST?.05:dt;
  G3.tw=G3.tw.filter(t=>{const k=Math.min(1,Math.max(0,(now-t.t0)/t.dur));if(now<t.t0)return true;t.o[t.k]=t.from+(t.to-t.from)*easeF(t.ease,k);if(k>=1){t.r();return false}return true});
  if(!G3.busy&&!G3.over){G3.idle+=G3.dt;if(G3.idle>6&&!G3.hint)G3.hint=M3.findMove(G3.st)}
  try{m3Draw(now);if(G3.g3)G3.g3.render(now)}catch(e){if(TEST)throw e;if(G3.g3){G3.g3=null;const g=$('m3g');if(g)g.style.display='none'}}requestAnimationFrame(m3Loop)}
function m3Tap(x,y){if(G3.mode==='hammer'){m3Hammer(x,y);return true}if(G3.mode==='rocket'){m3Rocket(y);return true}return false}
function bindM3Input(cv){let down=null;const cell=e=>{const r=cv.getBoundingClientRect();const x=Math.floor((e.clientX-r.left-G3.BX)/G3.CS),y=Math.floor((e.clientY-r.top-G3.BY)/G3.CS);return [x,y,e.clientX,e.clientY]};
  cv.addEventListener('pointerdown',e=>{if(!G3||G3.busy||G3.over)return;const [x,y,px,py]=cell(e);if(!M3.inb(G3.st,x,y))return;G3.idle=0;G3.hint=null;if(m3Tap(x,y))return;down={x,y,px,py};
    if(G3.sel&&Math.abs(G3.sel[0]-x)+Math.abs(G3.sel[1]-y)===1){const a=G3.sel;G3.sel=null;down=null;(G3.mode==='swap'?m3Force:m3Swap)(a,[x,y]);return}G3.sel=[x,y]});
  cv.addEventListener('pointermove',e=>{if(!down||!G3||G3.busy)return;const dx=e.clientX-down.px,dy=e.clientY-down.py;if(Math.max(Math.abs(dx),Math.abs(dy))<G3.CS*.35)return;const b=Math.abs(dx)>Math.abs(dy)?[down.x+Math.sign(dx),down.y]:[down.x,down.y+Math.sign(dy)];const a=[down.x,down.y];down=null;G3.sel=null;(G3.mode==='swap'?m3Force:m3Swap)(a,b)});
  cv.addEventListener('pointerup',()=>{down=null})}
function m3Panel(){if(mode!=='m3'||!G3)return;const B=S.m3.boost;['rocket','swap'].forEach(k=>{if(B[k]==null)B[k]=1});const md=G3.mode;
  const bt=(id,k,ic,lab)=>`<button class="btn ${md===k?'y':'w'} m3b" id="${id}" ${B[k]?'':'disabled'} style="flex:1;min-width:0;padding:6px 2px;font-size:13px;line-height:1.15;${B[k]?'':'opacity:.45'}"><span style="white-space:nowrap">${ic} ${md===k?'Tap':lab}</span><small style="display:block;font-size:11px">${B[k]} left</small></button>`;
  const hint=md==='hammer'?'Tap any piece to smash it.':md==='rocket'?"Tap a row for Kat's rocket.":md==='swap'?'Swap any two neighbors. No match needed.':'';
  panel(`${G3.meter>=1?`<button class="btn p" id="bCheer" style="width:100%;margin-bottom:6px">💞 We Got Us! <small>Kat and Will add 3 special pieces</small></button>`:''}${hint?`<div class="hintline">${hint}</div>`:''}<div class="row" style="gap:5px">${bt('bHam','hammer','🔨','Hammer')}${bt('bRoc','rocket','🚀','Rocket')}${bt('bSwp','swap','🤝','Trust Me')}${bt('bShu','shuffle','🔀','Shuffle')}<button class="btn n" id="bMap3" style="flex:.8;min-width:0;padding:8px 4px;font-size:13px">Map</button></div>`);
  const tog=k=>()=>{if(!S.m3.boost[k]||!G3||G3.busy)return;G3.mode=G3.mode===k?null:k;G3.sel=null;sfx.tap();m3Panel()};
  $('bHam').onclick=tog('hammer');$('bRoc').onclick=tog('rocket');$('bSwp').onclick=tog('swap');$('bShu').onclick=()=>m3Shuffle();$('bMap3').onclick=()=>m3Map();if($('bCheer'))$('bCheer').onclick=()=>m3Cheer()}
const TIPS={2:['Match 4 in a row to make a Rocket. It clears a whole row or column.','Match 5 in a row to make a Disco Ball. Swap it with any piece to clear every piece of that color.'],
 3:['Match in an L or T shape to make a Bomb.'],4:['Match 4 in a square to make a Flamingo. It clears around itself, then flies to the piece you need most.'],5:["Every match fills the We Got Us bar. When it glows, tap We Got Us and Kat and Will add three special pieces."],8:['Swap two special pieces together for a huge combo. Try a Flamingo with a Rocket.']};
const GTIPS={butter:'Butter tiles! Make matches on top of the butter to clear it. Gold butter takes two matches.',crate:'Crates block the board. Make matches right next to them to break them.',drop:'Bring the pecan pies down to the bottom row. Clear the pieces under them.',wrap:'Gift-wrapped pieces cannot move. Match them, or blast them, to unwrap them.',syrup:'Spilled syrup spreads after every move where you do not clear any. Match next to it to mop it up.'};
async function m3Play(n){leave();mode='m3';curTab='m3';const def=m3Level(n);setTitle(REGIONS[def.region].n,`Level ${n}`);playMusic(['spy','home','sub','home','museum','spy','couch','home'][def.region]);
  const st=M3.create(def);G3={st,def,vis:{},tw:[],parts:[],fx:[],dying:[],pops:[],gfly:[],gpulse:{},meter:0,busy:false,over:false,idle:0,shake:0,sel:null,hint:null,mode:null,ann:null,extraUsed:false,flash:0};
  ['rocket','swap'].forEach(k=>{if(S.m3.boost[k]==null)S.m3.boost[k]=1});
  m3Canvas(true);m3Layout();syncVis(true);
  for(let y=0;y<st.h;y++)for(let x=0;x<st.w;x++){const p=st.g[y][x];if(p){const v=vOf(p);v.y=y-st.h-1;tween(v,'y',y,420+y*35+x*12,'in',x*16).then(()=>{v.sq=.6})}}
  G3.stop=false;requestAnimationFrame(m3Loop);m3gStart();m3Panel();loop={stop:false,cleanup:()=>{if(G3){G3.stop=true;if(G3.g3){try{G3.g3.dispose()}catch(e){}G3.g3=null}}const g3c=$('m3g');if(g3c)g3c.style.display='none';m3Canvas(false)},api:{G3:()=>G3,swap:(a,b)=>m3Swap(a,b),cheer:()=>m3Cheer(),rocket:y=>m3Rocket(y),force:(a,b)=>m3Force(a,b)}};
  // a coach card only the first time something new appears; otherwise straight into play
  const tips=(TIPS[n]&&!S.tut['m3tip'+n]?TIPS[n].slice():[]);def.goals.forEach(g=>{if(GTIPS[g.k]&&!S.tut['m3g'+g.k]){tips.push(GTIPS[g.k]);S.tut['m3g'+g.k]=1}});
  if(tips.length){G3.busy=true;modal(`<div class="kick">Something new</div><h2>Level ${n}</h2>${tips.map(t=>`<div class="mcard"><div class="ic">${ICONS.star}</div><div><span style="font-size:16px;color:#2b1a3d">${esc(t)}</span></div></div>`).join('')}<button class="btn g" id="mGo">Got it</button>`);
    await new Promise(r=>$('mGo').onclick=()=>{closeModal();r()});G3.busy=false}
  S.tut['m3tip'+n]=1;save();G3.intro={t:0};
  if(n<=2){setTimeout(()=>{if(G3&&!G3.busy){G3.hint=M3.findMove(st)}},TEST?0:900)}}
/* ---------- the map ---------- */
let curTab=null;
function storyDone(R){return R.story==='ch1'?S.ch1.done:!!(S.worlds&&S.worlds[R.story]&&S.worlds[R.story].done)}
function playStory(R){returnTo='map';if(R.story==='ch1'){runCh1(S.ch1.done?0:(S.ch1.beat||0))}else{const st=wst(R.story);if(st.done)st.beat=0;runWorld(R.story,st.beat||0)}}
let returnTo=null;
function m3Map(){leave();mode='map';setTitle('Find Me Later','The Adventure Map');playMusic('home');m3Canvas(false);
  const max=S.m3.max;let html='';const NH=92;const total=M3COUNT+REGIONS.length;let rows=[];
  const MAPG=[['pour','op','route','flamingo','park','resort'],['roll','peachy','butter','uprising','hoof'],['sol','sub','concert','town','solc','pearls'],['brain','terra','otter','arrow','twist','otterquest'],['fix','icecream','city','goose'],['pick','pinball','farm','eggs','garden','fishing'],['shoot','faire','f2f','gulf','hole','pirates'],['stack','cafe','otterdoku','aquarium','molly']];const RBS=REGIONS.map((R,ri)=>PER_REGION+1+MAPG[ri].length);REGIONS.forEach((R,ri)=>{for(let k=0;k<PER_REGION;k++){const n=ri*PER_REGION+k+1;rows.push({kind:'lvl',n,R});[3,8,10,6,1,5].forEach((kk,gi)=>{if(k===kk&&MAPG[ri][gi])rows.push({kind:'game',R,ri,g:MAPG[ri][gi]})})}rows.push({kind:'story',R,ri})});
  rows=rows.reverse();const H=rows.length*NH+120;
  const pos=i=>{const t=i*0.9;return 50+Math.sin(t)*30};
  let svg=`<svg viewBox="0 0 100 ${H}" preserveAspectRatio="none" style="position:absolute;left:0;top:0;width:100%;height:${H}px"><path d="${rows.map((r,i)=>`${i?'L':'M'}${pos(i)} ${60+i*NH+NH/2}`).join(' ')}" stroke="rgba(255,255,255,.55)" stroke-width="1.6" fill="none" stroke-dasharray="2 2" vector-effect="non-scaling-stroke" style="stroke-width:8px"/></svg>`;
  // region bands
  let bands='';let i0=0;let acc=0;REGIONS.slice().reverse().forEach((R,j)=>{const RB=RBS[REGIONS.length-1-j];const top=60+acc*NH-30;acc+=RB;const bi=bandCached(R,Math.min(560,$('stageWrap').clientWidth||390),RB*NH);bands+=`<div style="position:absolute;left:0;right:0;top:${top}px;height:${RB*NH}px;background:${bi?`url(${bi}) center/100% 100%`:`linear-gradient(${R.c2},${R.c1})`}"></div><div style="position:absolute;left:12px;top:${top+RB*NH-44}px;color:#fff;font-weight:700;font-size:15px;background:rgba(0,0,0,.3);padding:4px 12px;border-radius:12px">${esc(R.n)}</div>`});
  let nodes='';rows.forEach((r,i)=>{const x=pos(i),y=60+i*NH+NH/2;
    if(r.kind==='lvl'){const st=S.m3.stars[r.n]||0,open=true,cur=r.n===max;nodes+=`<button class="mnode${cur?' cur':''}" data-n="${r.n}" ${open?'':'disabled'} style="left:calc(${x}% - 34px);top:${y-34}px;background:${open?`radial-gradient(circle at 35% 30%,#fff,${r.R.acc})`:'#6b5a7e'}">${cur?`<img src="img/us.jpg" alt="">`:''}<b>${r.n}</b><i>${open?'★'.repeat(st)+'<s>'+'★'.repeat(3-st)+'</s>':'🔒'}</i></button>`}
    else if(r.kind==='game'){const P=r.g==='pick'?{n:'All the games',s:()=>'Every game in one place'}:(GREG[r.g]||PICKS.find(p=>p.id===r.g));nodes+=`<button class="mgame" data-g="${r.g}" style="left:calc(${x}% - 70px);top:${y-30}px"><span class="tag">Game</span>${esc(P.n)}</button>`}
    else{const done=storyDone(r.R),open=true;nodes+=`<button class="mstory" data-s="${r.ri}" ${open?'':'disabled'} style="left:calc(${x}% - 70px);top:${y-30}px"><span class="tag">Story</span>${done?'Replay story':'Watch the story'}<small>${esc(r.R.n)}</small></button>`}});
  const wrap=document.createElement('div');wrap.id='mapw';wrap.innerHTML=`<style>#mapw{position:absolute;inset:0;overflow-y:auto;z-index:3;-webkit-overflow-scrolling:touch}
   .mnode{position:absolute;width:68px;height:68px;border-radius:50%;border:4px solid #fff;box-shadow:0 6px 14px rgba(0,0,0,.4),inset 0 -5px 0 rgba(0,0,0,.2);color:#2b1a3d;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0;overflow:visible}
   .mnode b{font-size:22px;line-height:1}.mnode i{font-style:normal;font-size:12px;color:#ffc23c;text-shadow:0 1px 0 #7a4a00;position:absolute;bottom:-18px;white-space:nowrap}.mnode i s{text-decoration:none;color:rgba(255,255,255,.5);text-shadow:none}
   .mnode.cur{animation:pulse 1.2s ease-in-out infinite}.mnode img{position:absolute;top:-46px;width:44px;height:44px;border-radius:50%;border:3px solid #ffc23c;object-fit:cover;box-shadow:0 4px 10px rgba(0,0,0,.4)}
   @keyframes pulse{50%{transform:scale(1.1);box-shadow:0 0 0 10px rgba(255,255,255,.25),0 6px 14px rgba(0,0,0,.4)}}
   .mstory{position:absolute;width:140px;min-height:60px;border-radius:18px;background:linear-gradient(#fff6d0,#ffc23c);border:3px solid #fff;box-shadow:0 6px 14px rgba(0,0,0,.4);font-weight:700;font-size:15px;color:#2b1a3d;line-height:1.1;padding:6px}.mstory small{display:block;font-size:11px;font-weight:600;color:#6b4a00}.mstory:disabled{background:#6b5a7e;color:#e7d8ff}.mstory:disabled small{color:#cfc0e0}
   .mnode:disabled{opacity:.85}.mgame{position:absolute;width:140px;min-height:60px;border-radius:18px;background:linear-gradient(#a8fff4,#1fc8b8);border:3px solid #fff;box-shadow:0 6px 14px rgba(0,0,0,.4);font-weight:700;font-size:15px;color:#0b3a40;line-height:1.1;padding:6px}#mapw .tag{display:block;font-size:10px;font-weight:700;letter-spacing:0;opacity:.75;margin-bottom:2px}</style><div style="position:relative;height:${H}px">${bands}${svg}${nodes}</div>`;
  $('stageWrap').appendChild(wrap);
  const cur=wrap.querySelector('.mnode.cur')||wrap.querySelector('.mstory:not([disabled])');if(cur)setTimeout(()=>{wrap.scrollTop=Math.max(0,cur.offsetTop-wrap.clientHeight/2)},0);
  wrap.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>m3Play(+b.dataset.n));wrap.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>playStory(REGIONS[+b.dataset.s]));wrap.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{const g=b.dataset.g;if(g==='pick')pickGame();else launchPick(g)});
  const totalStars=Object.values(S.m3.stars).reduce((a,b)=>a+b,0);
  panel(`<div class="hintline">★ ${totalStars} stars · Level ${Math.min(max,M3COUNT)} of ${M3COUNT}</div><div class="row"><button class="btn g" id="mPlay" style="flex:2">Play level ${Math.min(max,M3COUNT)}</button><button class="btn n" id="mHome">Porch Light</button></div>`);
  $('mPlay').onclick=()=>m3Play(Math.min(max,M3COUNT));$('mHome').onclick=()=>hub();
  loop={stop:false,cleanup:()=>{const w=$('mapw');if(w)w.remove()}};
}
/* ===== themed backdrops, board frame, Kat & Will reactions ===== */
const BDC={};
function hills(c,W,H,y0,amp,col,seed){c.beginPath();c.moveTo(0,H);for(let x=0;x<=W;x+=6){c.lineTo(x,y0+Math.sin(x/90+seed)*amp+Math.sin(x/37+seed*2)*amp*.35)}c.lineTo(W,H);c.closePath();c.fillStyle=col;c.fill()}
function backdrop(R,W,H,dpr){const k=R.id+W+'x'+H+'@'+dpr;if(BDC[k])return BDC[k];const cv=mkCanvas(Math.round(W*dpr),Math.round(H*dpr)),c=cv.getContext('2d');if(!c)return null;c.scale(dpr,dpr);
  const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,R.c1);g.addColorStop(1,R.c2);c.fillStyle=g;c.fillRect(0,0,W,H);const id=R.id;
  if(id==='flamingo'){c.save();c.translate(W/2,-20);for(let i=0;i<19;i++){c.rotate(Math.PI/19);c.beginPath();c.moveTo(0,0);c.lineTo(-14,H*1.2);c.lineTo(14,H*1.2);c.closePath();c.fillStyle=i%2?'rgba(255,194,60,.07)':'rgba(255,79,154,.05)';c.fill()}c.restore();
    c.fillStyle='rgba(0,0,0,.35)';c.fillRect(0,H-70,W,70);for(let x=0;x<W;x+=40){c.fillStyle=(x/40)%2?'rgba(255,194,60,.25)':'rgba(255,255,255,.06)';c.fillRect(x,H-70,40,70)}
    c.strokeStyle='rgba(255,194,60,.5)';c.lineWidth=3;c.beginPath();c.moveTo(0,H-70);c.lineTo(W,H-70);c.stroke()}
  else if(id==='culinary'){c.fillStyle='rgba(120,60,20,.25)';for(let i=0;i<5;i++){const x=30+i*(W-60)/4;c.beginPath();c.moveTo(x,0);c.lineTo(x,100+i%2*12);c.strokeStyle='rgba(90,50,20,.6)';c.lineWidth=2;c.stroke();c.beginPath();c.arc(x,120+i%2*12,18,0,7);c.fillStyle='#b8693a';c.fill();c.beginPath();c.arc(x-5,115+i%2*12,6,0,7);c.fillStyle='rgba(255,255,255,.35)';c.fill()}
    const ty=H-90;for(let y=ty;y<H;y+=22)for(let x=0;x<W;x+=22){if(((x+y)/22)%2<1){c.fillStyle='rgba(224,51,92,.75)';c.fillRect(x,y,22,22)}else{c.fillStyle='rgba(255,255,255,.85)';c.fillRect(x,y,22,22)}}c.fillStyle='rgba(0,0,0,.15)';c.fillRect(0,ty,W,6)}
  else if(id==='road'){c.beginPath();c.arc(W*.78,H*.2,46,0,7);c.fillStyle='#fff3b0';c.shadowColor='#ffe27a';c.shadowBlur=40;c.fill();c.shadowBlur=0;hills(c,W,H,H*.62,24,'#7fb2c9',1);hills(c,W,H,H*.72,18,'#5c9e6e',3);hills(c,W,H,H*.82,12,'#3f7d4f',5);c.fillStyle='#3a3a44';c.fillRect(0,H-46,W,46)}
  else if(id==='ridic'){[[.15,.12],[.7,.08],[.45,.2]].forEach(([x,y],i)=>{c.fillStyle='rgba(255,255,255,.7)';[0,1,2].forEach(j=>{c.beginPath();c.arc(W*x+j*22,H*y+(j===1?-8:0),18+(j===1?6:0),0,7);c.fill()})});
    c.fillStyle='rgba(60,30,110,.55)';const by=H-110;c.fillRect(W*.2,by,W*.6,110);for(let i=0;i<4;i++){const tx=W*.18+i*W*.2;c.fillRect(tx,by-50,W*.09,160);c.beginPath();c.moveTo(tx-6,by-50);c.lineTo(tx+W*.045,by-92);c.lineTo(tx+W*.09+6,by-50);c.fill();c.fillStyle='#ff9cc8';c.fillRect(tx+W*.045,by-112,16,10);c.fillStyle='rgba(60,30,110,.55)'}hills(c,W,H,H-40,8,'#8fd46a',2)}
  else if(id==='build'){c.strokeStyle='rgba(127,232,220,.13)';c.lineWidth=1;for(let x=0;x<W;x+=20){c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke()}for(let y=0;y<H;y+=20){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}c.strokeStyle='rgba(127,232,220,.3)';c.lineWidth=2;[[W*.1,H*.12,30],[W*.88,H*.88,44]].forEach(([x,y,r])=>{c.beginPath();for(let i=0;i<24;i++){const a=i*Math.PI/12,rr2=i%2?r:r*1.2;c.lineTo(x+Math.cos(a)*rr2,y+Math.sin(a)*rr2)}c.closePath();c.stroke();c.beginPath();c.arc(x,y,r*.35,0,7);c.stroke()})}
  else if(id==='cinema'){[0,1].forEach(s=>{const x0=s?W-46:0;for(let i=0;i<5;i++){const g2=c.createLinearGradient(x0+i*9,0,x0+i*9+9,0);g2.addColorStop(0,'#7a0f2a');g2.addColorStop(.5,'#d0234f');g2.addColorStop(1,'#7a0f2a');c.fillStyle=g2;c.fillRect(x0+i*9,0,10,H)}});c.fillStyle='#5a0a1c';c.fillRect(0,0,W,30);c.fillStyle='#ffc23c';c.fillRect(0,30,W,4)}
  else if(id==='voyager'){for(let i=0;i<120;i++){const x=(i*137.5)%W,y=(i*71.3)%H,s=(i%5)/3+.4;c.fillStyle=`rgba(255,255,255,${.3+(i%4)*.15})`;c.fillRect(x,y,s,s)}const ng=c.createRadialGradient(W*.25,H*.75,10,W*.25,H*.75,W*.5);ng.addColorStop(0,'rgba(179,136,255,.35)');ng.addColorStop(1,'rgba(179,136,255,0)');c.fillStyle=ng;c.fillRect(0,0,W,H);
    const px=W*.82,py=H*.86;const pg=c.createRadialGradient(px-20,py-20,6,px,py,60);pg.addColorStop(0,'#ffb07a');pg.addColorStop(1,'#a0408a');c.beginPath();c.arc(px,py,56,0,7);c.fillStyle=pg;c.fill();c.beginPath();c.ellipse(px,py,92,18,-.3,0,7);c.strokeStyle='rgba(255,226,122,.7)';c.lineWidth=4;c.stroke()}
  else{c.fillStyle='rgba(60,25,60,.35)';const sy=H-130;c.fillRect(0,sy,W,130);for(let s=0;s<3;s++)for(let i=0;i<W/14;i++){c.fillStyle=['#ff7c8f','#ffc23c','#1fc8b8','#9b6bff'][(i+s)%4];c.globalAlpha=.55;c.fillRect(i*14+2,sy+8+s*40,10,30-(i*7%9));c.globalAlpha=1}
    c.strokeStyle='rgba(255,255,255,.4)';c.lineWidth=1.5;c.beginPath();c.moveTo(0,40);c.quadraticCurveTo(W/2,80,W,40);c.stroke()}
  BDC[k]=cv;return cv}
function drawBackdrop(c,R,W,H,dpr,tt){const b=backdrop(R,W,H,dpr);if(b)c.drawImage(b,0,0,W,H);const id=R.id;
  if(id==='road'){c.fillStyle='#ffe27a';for(let x=-60+(tt*120)%60;x<W;x+=60)c.fillRect(x,H-25,30,4)}
  else if(id==='voyager'||id==='flamingo'){for(let i=0;i<10;i++){const x=(i*83)%W,y=(i*47)%(H*.6),a=.5+.5*Math.sin(tt*2+i);c.fillStyle=`rgba(255,255,255,${a*.8})`;c.beginPath();c.arc(x,y,1.6,0,7);c.fill()}}
  else if(id==='cinema'){for(let x=8;x<W;x+=18){c.beginPath();c.arc(x,16,4,0,7);c.fillStyle=(Math.floor(tt*4)+x/18)%2<1?'#fff6c8':'#b8862a';c.fill()}}
  else if(id==='family'){for(let x=12;x<W;x+=28){const y=40+Math.sin(x/W*Math.PI)*36;c.beginPath();c.arc(x,y+4,4,0,7);c.fillStyle=`rgba(255,226,122,${.6+.4*Math.sin(tt*3+x)})`;c.fill()}}
  else if(id==='culinary'){for(let i=0;i<3;i++){const x=W*(.25+i*.25),k=(tt*.4+i/3)%1;c.beginPath();c.arc(x+Math.sin(k*8)*6,H-100-k*120,8+k*14,0,7);c.fillStyle=`rgba(255,255,255,${.25*(1-k)})`;c.fill()}}
  // soft drifting bokeh (parallax)
  for(let i=0;i<9;i++){const x=(i*97+tt*(5+i%3*4))%(W+80)-40,y=(i*61)%H,r=14+(i%4)*12;c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=`rgba(255,255,255,${.035+(i%3)*.015})`;c.fill()}}
const FRAMES={flamingo:['#ffe9a8','#d99a1e','#ffe08a','rgba(20,8,32,.9)','rgba(255,79,154,.16)','rgba(255,255,255,.07)'],culinary:['#e8b783','#9a5a2a','#d9a066','rgba(70,36,14,.88)','rgba(255,226,170,.2)','rgba(255,226,170,.1)'],
 road:['#f2f6fa','#8a9aa8','#dfe7ee','rgba(16,40,60,.88)','rgba(159,216,255,.18)','rgba(255,255,255,.08)'],ridic:['#ffd6ec','#c07ae0','#ffe1f2','rgba(60,30,100,.85)','rgba(255,156,200,.2)','rgba(255,255,255,.1)'],
 build:['#bfe9ff','#3a6fd0','#9fd0ff','rgba(10,22,52,.9)','rgba(127,232,220,.14)','rgba(127,232,220,.06)'],cinema:['#ffe08a','#a01c45','#ffd060','rgba(40,6,18,.9)','rgba(255,194,60,.15)','rgba(255,255,255,.06)'],
 voyager:['#e6e8f2','#7c84a8','#c8cde0','rgba(8,10,34,.9)','rgba(179,136,255,.16)','rgba(255,255,255,.07)'],family:['#ffe0b8','#c47a3a','#ffd09a','rgba(70,30,50,.86)','rgba(255,176,122,.2)','rgba(255,255,255,.1)']};
function drawFrame(c,BX,BY,BW,BH,R){const P=FRAMES[R&&R.id]||FRAMES.flamingo;const g=c.createLinearGradient(0,BY-12,0,BY+BH+12);g.addColorStop(0,P[0]);g.addColorStop(.5,P[1]);g.addColorStop(1,P[2]);
  c.save();c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=18;c.shadowOffsetY=8;rr(c,BX-11,BY-11,BW+22,BH+22,20);c.fillStyle=g;c.fill();c.restore();
  c.save();c.globalAlpha=.35;c.strokeStyle='#fff';c.lineWidth=1.5;rr(c,BX-9,BY-9,BW+18,BH+18,18);c.stroke();c.restore();
  rr(c,BX-6,BY-6,BW+12,BH+12,15);c.fillStyle=P[3];c.fill();c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=2;c.stroke();return {a:P[4],b:P[5]}}
const REACT={will:['TACTICAL CASCADE!','Put that on a poster!','Butter Council, take notes!','I meant to do that.','Still got it!','Movie trailer voice: "This summer..."'],kat:['Adequate.','Show-off.','Fine. That was good.','Write that down, Will.','Protect the bubble.','We got us.']};
function react3(big){if(TEST&&!G3)return;const who=Math.random()<.55?'will':'kat';const arr=REACT[who];G3.bub={who,text:arr[Math.floor(Math.random()*arr.length)],t:0,life:big?2:1.6}}
function drawBubble(c,W){const b=G3.bub;if(!b)return;b.t+=G3.dt;if(b.t>b.life){G3.bub=null;return}const k=Math.min(1,b.t/.15),out=b.t>b.life-.25?(b.life-b.t)/.25:1;c.save();c.globalAlpha=out;
  c.font='700 15px Fredoka, Arial Rounded MT Bold, sans-serif';const tw=c.measureText(b.text).width+24,x=Math.max(10,W-tw-12),y=92;c.translate(x+tw,y);c.scale(k,k);c.translate(-tw,0);
  rr(c,0,0,tw,32,16);c.fillStyle=b.who==='will'?'#1fc8b8':'#ff4f9a';c.fill();c.strokeStyle='#fff';c.lineWidth=2.5;c.stroke();c.beginPath();c.moveTo(tw-(b.who==='will'?22:56),0);c.lineTo(tw-(b.who==='will'?14:48),-9);c.lineTo(tw-(b.who==='will'?8:42),0);c.fillStyle=b.who==='will'?'#1fc8b8':'#ff4f9a';c.fill();
  c.fillStyle='#fff';c.textAlign='left';c.fillText(b.text,12,21);c.restore()}
function bandImage(R,W,H){try{const b=backdrop(R,W,H,1);const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');if(!c||!b)return '';c.drawImage(b,0,0,W,H);c.fillStyle='rgba(0,0,0,.12)';c.fillRect(0,0,W,H);return cv.toDataURL('image/jpeg',.82)}catch(e){return ''}}
const BANDC={};function bandCached(R,W,H){const k=R.id+W+'x'+H;if(!(k in BANDC))BANDC[k]=bandImage(R,W,H);return BANDC[k]}
/* ===== Pick a game: every game, level and chapter open ===== */
function numPicker(title,sub,count,done,go){const cells=[...Array(count)].map((_,i)=>{const n=i+1,d=done(n);return `<button class="btn ${d?'g':'w'}" data-pk="${n}" style="min-height:52px;padding:4px;font-size:20px">${n}${d?'<small style="font-size:11px">'+(typeof d==='string'?d:'done')+'</small>':''}</button>`}).join('');
  modal(`<div class="kick">${esc(sub)}</div><h2>${esc(title)}</h2><div style="display:grid;grid-template-columns:repeat(${count>12?6:4},1fr);gap:6px;max-height:52vh;overflow:auto;padding:2px">${cells}</div><button class="btn n" id="pkX" style="background:#f0e8f9;color:#2b1a3d;margin-top:10px">Back</button>`);
  $('mcard').querySelectorAll('[data-pk]').forEach(b=>b.onclick=()=>{closeModal();if(typeof PICKID!=='undefined'&&PICKID&&!/^Will vs|^We Got/.test(sub))trackStart(PICKID,+b.dataset.pk);go(+b.dataset.pk)});$('pkX').onclick=()=>closeModal()}
const PICKS=[
 {id:'match',sec:'g',n:'Match adventure',s:()=>`96 levels across 8 worlds · ★ ${Object.values(S.m3.stars).reduce((a,b)=>a+b,0)}`,c:'g',go:()=>numPicker('Pick a level','Match adventure',M3COUNT,n=>S.m3.stars[n]?'★'.repeat(S.m3.stars[n]):false,n=>m3Play(n))},
 {id:'map',sec:'h',n:'The adventure map',s:()=>'Scroll the worlds and pick from the map',c:'p',go:()=>m3Map()},
 {id:'fix',sec:'g',n:'One Tiny Fix',s:()=>`Unscrew planks · ${FIXLV.length} levels`,c:'w',go:()=>numPicker('Pick a level','One Tiny Fix',FIXLV.length,n=>S.arcade.fix>=n,n=>tinyFix(n-1))},
 {id:'roll',sec:'g',n:'Flamingo Roll',s:()=>`Roll for the rings · ${ROLLN} rounds`,c:'w',go:()=>numPicker('Pick a round','Flamingo Roll',ROLLN,n=>S.arcade.roll>=n,n=>flamingoRoll(n-1))},
 {id:'pour',sec:'g',n:'Last Call at the Flamingo',s:()=>`Slide and merge drinks · ${POURT.length} levels`,c:'w',go:()=>numPicker('Pick a level','Last Call',POURT.length,n=>S.arcade.pour>=n,n=>lastCall(n-1))},
 {id:'shoot',sec:'g',n:'Protect the Bubble',s:()=>`Space shooter · ${SHW} waves${S.arcade.shootBest?' · best '+S.arcade.shootBest:''}`,c:'w',go:()=>numPicker('Pick a wave','Protect the Bubble',SHW,n=>(S.arcade.shoot|0)>=n,n=>shPlay(n))},
 {id:'sol',sec:'g',n:'Will & Kat Solitaire',s:()=>`${SOLN} deals · ${Object.keys(S.arcade.sol||{}).length} won`,c:'w',go:()=>numPicker('Pick a deal','Will & Kat Solitaire',SOLN,n=>!!(S.arcade.sol&&S.arcade.sol[n]),n=>solPlay(n))},
 {id:'brain',sec:'g',n:"Doc's Standards",s:()=>`Brain teasers · ${BRN} levels${S.arcade.brain?' · '+Object.keys(S.arcade.brain).length+' solved':''}`,c:'w',go:()=>numPicker('Pick a level',"Doc's Standards",BRN,n=>S.arcade.brain&&S.arcade.brain[n]?'★'.repeat(S.arcade.brain[n]):false,n=>brainPlay(n))},
 {id:'stack',sec:'g',n:'Pillow Fort',s:()=>`Stack the cushions · ${PFN} levels`,c:'w',go:()=>numPicker('Pick a level','Pillow Fort',PFN,n=>(S.arcade.stack|0)>=n,n=>pfPlay(n))},
 {id:'story',sec:'s',n:'Story chapters',s:()=>'Watch or replay any of the 8 chapters',c:'w',go:()=>{modal(`<div class="kick">Story chapters</div><h2>Pick a chapter</h2><div style="display:flex;flex-direction:column;gap:6px;max-height:52vh;overflow:auto">${REGIONS.map((R,i)=>`<button class="btn ${storyDone(R)?'g':'w'}" data-st="${i}" style="min-height:52px">${i+1}. ${esc(R.n)}${storyDone(R)?'<small>watched</small>':''}</button>`).join('')}</div><button class="btn n" id="pkX" style="background:#f0e8f9;color:#2b1a3d;margin-top:10px">Back</button>`);
   $('mcard').querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{closeModal();playStory(REGIONS[+b.dataset.st])});$('pkX').onclick=()=>closeModal()}},
 {id:'home',sec:'h',n:'The Porch Light',s:()=>'Home: the couch, the museum, the records',c:'w',go:()=>hub()}];
function pickGridOld(){leave();mode='pick';setTitle('Pick a game','Everything is open');playMusic('home');m3Canvas(false);
  const cols=['#ff4f9a','#7b4fd6','#7cc24a','#e0337a','#1fc8b8','#3a5bd6','#ffb020','#c4702a','#5b2a8c','#e0335c'];
  const w=document.createElement('div');w.id='pickw';w.innerHTML=`<style>#pickw{position:absolute;inset:0;z-index:3;overflow-y:auto;padding:10px;background:radial-gradient(circle at 50% 20%,#5b2a8c,#1e0b3a 80%)}
   #pickw .pg{display:grid;grid-template-columns:1fr 1fr;gap:9px}#pickw button{border:3px solid #fff;border-radius:18px;color:#fff;text-align:left;padding:12px 12px 10px;min-height:92px;font:700 17px/1.15 Fredoka,sans-serif;box-shadow:0 5px 0 rgba(0,0,0,.25);display:flex;flex-direction:column;justify-content:space-between}
   #pickw button small{display:block;font-weight:600;font-size:12px;opacity:.92;margin-top:6px}#pickw h3{color:#ffe08a;margin:14px 4px 8px;font-size:21px}#pickw h3:first-of-type{margin-top:2px}#pickw h3 small{display:block;color:#e7d8ff;font-size:13px;font-weight:600}#pickw .tag{align-self:flex-start;background:rgba(255,255,255,.92);color:#2b1a3d;font-size:11px;border-radius:8px;padding:1px 7px;margin-bottom:6px}</style>${[['g','Games','Puzzles and arcade games to play and win'],['s','Stories','Kat and Will\'s story chapters, one for each world'],['h','Home and map','Your home base and the adventure map']].map(([sec,h,sub])=>`<h3>${h}<small>${sub}</small></h3><div class="pg">${sec==='s'?REGIONS.map((R,i)=>`<button data-st="${i}" style="background:linear-gradient(160deg,${R.c2},${R.c1});min-height:76px"><span class="tag">Story ${i+1}</span>${esc(R.n.replace(/^The /,''))}<small>${storyDone(R)?'Watched · tap to replay':'Tap to watch'}</small></button>`).join(''):PICKS.filter(p=>p.sec===sec).map((p,i)=>`<button data-pg="${p.id}" style="background:linear-gradient(160deg,${cols[i%cols.length]},rgba(0,0,0,.25)),${cols[i%cols.length]}">${sec==='g'?'<span class="tag">Game</span>':''}${esc(p.n)}<small>${esc(p.s())}</small></button>`).join('')}</div>`).join('')}`;
  $('stageWrap').appendChild(w);
  w.querySelectorAll('[data-pg]').forEach(b=>b.onclick=()=>{ac();sfx.tap();PICKS.find(p=>p.id===b.dataset.pg).go()});w.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{ac();sfx.tap();playStory(REGIONS[+b.dataset.st])});
  panel(`<div class="hintline">8 games and 8 stories, all open. Tap one to start.</div><div class="row"><button class="btn n" id="pkT">Title screen</button><button class="btn w" id="pkH">The Porch Light</button></div>`);$('pkT').onclick=()=>title();$('pkH').onclick=()=>hub();
  loop={stop:false,cleanup:()=>{const x=$('pickw');if(x)x.remove()}}}
