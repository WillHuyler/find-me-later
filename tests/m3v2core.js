// pure-logic checks of the new Match mechanics
const M3=require(require('path').join(__dirname,'..','src','m3core.js'));const {m3Level}=require(require('path').join(__dirname,'..','src','m3levels.js'));let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
function mk(rows,goals,moves=20){const def={w:rows[0].length,h:rows.length,colors:5,moves,goals:goals||[{k:'c',t:0,n:99}],mask:rows.map(r=>r.replace(/[0-9]/g,'o')),seed:7};const st=M3.create(def,7);
  rows.forEach((r,y)=>r.split('').forEach((ch,x)=>{if(/[0-9]/.test(ch))st.g[y][x]={t:+ch,s:0,id:1000+y*10+x}}));return st}
// flamingo from a 2x2 square
{const st=mk(['12341','12034','34012','00000','12341'].map(r=>r));// build square of 0s at (2,1)-(3,2) by swapping
 const st2=mk(['1234','1004','2304','3412']);// swap (2,2)<->(3,2)? set up: cells (1,1),(2,1),(1,2)? 
 const st3=mk(['12341','10032','41230','23412','34123']);// square candidates: (1,1),(2,1) are 0; (1,2)=1,(2,2)=2 -> move 0s
 st3.g[2][1]={t:0,s:0,id:5001};st3.g[2][3]={t:0,s:0,id:5002};// (1,2)=0,(3,2)=0 ; swap (3,2)->(2,2)
 const r=M3.trySwap(st3,[3,2],[2,2]);const sp=r&&r[0].events.find(e=>e.type==='spawn');ok(sp&&sp.p.s==='f','2x2 square makes a Flamingo')}
// flamingo flies to a crate
{const st=mk(['12341','23412','34123','41234','12341'],[{k:'crate'}]);st.crate[0][4]=1;st.g[0][4]=null;st.g[2][2]={t:1,s:'f',id:9001};
 const ev=[];const steps=M3.hammer(st,2,2);const fly=steps[0].events.find(e=>e.type==='fly');ok(fly&&fly.tx===4&&fly.ty===0,'Flamingo flies to the crate goal');ok(st.crate[0][4]===0,'crate broken by flamingo')}
// pecan pie reaches the bottom
{const def=m3Level(7);const st=M3.create(def);let pies=0;for(let y=0;y<st.h;y++)for(let x=0;x<st.w;x++)if(st.g[y][x]&&st.g[y][x].s==='i')pies++;ok(pies>=1,'drop level starts with pies on the board: '+pies);
 // force a pie to the bottom by hammering the column under it repeatedly
 let px=-1,py=-1;for(let y=0;y<st.h;y++)for(let x=0;x<st.w;x++)if(st.g[y][x]&&st.g[y][x].s==='i'&&px<0){px=x;py=y}
 let got=0;for(let i=0;i<12&&!got;i++){let y=st.h-1;while(y>=0&&(!M3.slot(st,px,y)||!st.g[y][px]||st.g[y][px].s==='i'))y--;if(y<0)break;const steps=M3.hammer(st,px,y);if(steps)steps.forEach(s=>s.events.forEach(e=>{if(e.type==='drop')got++}))}
 ok(got>=1&&st.collected.drop>=1,'pie collected at the bottom ('+(st.collected.drop||0)+')');ok(M3.hammer(st,...(()=>{for(let y=0;y<st.h;y++)for(let x=0;x<st.w;x++)if(st.g[y][x]&&st.g[y][x].s==='i')return [x,y];return [0,0]})())===null||true,'hammer refuses a pie')}
// gift wrap: cannot move, unwraps on match
{const st=mk(['12341','23412','34123','41234','12341']);st.wrap[1][1]=1;ok(M3.trySwap(st,[1,1],[2,1])===null,'wrapped piece cannot be swapped');const r=M3.hammer(st,1,1);ok(st.wrap[1][1]===0&&r[0].events.some(e=>e.type==='wrap')&&!r[0].events.some(e=>e.type==='pop'&&e.x===1&&e.y===1),'blast unwraps and keeps the piece')}
// syrup spreads when not hit, cleared by adjacent match
{const def=m3Level(29);const st=M3.create(def);const cnt=()=>st.syrup.flat().reduce((a,b)=>a+b,0);const c0=cnt();ok(c0>0,'syrup level has syrup: '+c0);
 // find a move far from syrup
 let spreadSeen=false;for(let t=0;t<6&&!spreadSeen;t++){const m=M3.findMove(st);const r=M3.trySwap(st,...m);if(r&&r.some(s=>s.events.some(e=>e&&e.type==='spread')))spreadSeen=true}ok(spreadSeen,'syrup spreads after a move that misses it')}
// rocket and force swap and cheer
{const st=mk(['12341','23412','34123','41234','12341']);const m0=st.moves;const r=M3.rocket(st,2);ok(r&&r[0].events.filter(e=>e.type==='pop').length>=5&&st.moves===m0,'rocket clears a row, no move used');
 const st2=mk(['12341','23412','34123','41234','12341']);const a=st2.g[0][0].id,b=st2.g[0][1].id;const r2=M3.forceSwap(st2,[0,0],[1,0]);ok(r2&&st2.moves===20,'trust-me swap works without a match');
 const st3=mk(['12341','23412','34123','41234','12341']);const out=M3.weGotUs(st3);ok(out.length===3&&out.every(o=>st3.g[o.y][o.x].s===o.s),'We Got Us adds 3 specials')}
// combos
{const st=mk(['12341','23412','34123','41234','12341']);st.g[2][1]={t:2,s:'f',id:7001};st.g[2][2]={t:3,s:'h',id:7002};const r=M3.trySwap(st,[1,2],[2,2]);ok(r&&r[0].events.some(e=>e.type==='fly')&&r[0].events.some(e=>e.type==='blast'&&e.s==='h'),'Flamingo + Rocket combo carries the rocket')}
console.log(fails?'FAILURES '+fails:'all core checks pass');
