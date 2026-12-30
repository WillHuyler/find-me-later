const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0];
eval(src+`(async()=>{await until(()=>$('#tPick'));const F=W.FML;
 // terrapin: solve each level with BFS
 const solveT=L=>{const h=L.length,w=L[0].length;let s;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(L[y][x]==='S')s=[x,y];const bl=(x,y,g)=>{if(x<0||y<0||x>=w||y>=h)return true;const c=L[y][x];return c==='#'||(c==='D'&&!g)||(c==='O'&&g)};const q=[[s[0],s[1],0,[]]];const seen=new Set();while(q.length){const [x,y,g,p]=q.shift();for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){let cx=x,cy=y,g2=g,won=false;while(!bl(cx+dx,cy+dy,g2)){cx+=dx;cy+=dy;if(L[cy][cx]==='G'){won=true;break}}if(won)return [...p,[dx,dy]];if(cx===x&&cy===y)continue;if(L[cy][cx]==='k')g2=1-g2;const k=cx+','+cy+','+g2;if(!seen.has(k)){seen.add(k);q.push([cx,cy,g2,[...p,[dx,dy]]])}}}return null};
 let tw=0;for(const lv of [1,12,36]){F.terraPlay(lv);await sleep(20);if($('#tlSkip'))click($('#tlSkip'));const sol=solveT(F.TERRA[lv-1]);for(const [dx,dy] of sol){await api().move(dx,dy);await sleep(5)}await until(()=>$('#tP'),{label:'terra win '+lv});tw++;click($('#tP'));await sleep(10)}log('terrapin solved',tw,'saved',F.S.arcade.terra);
 // operation 1662: solve puzzles 1..10 and 50
 let ow=0;for(const n of [1,2,3,4,5,6,7,8,9,10,23,24,50]){F.opPlay(n);await sleep(20);const P=api().OP().P;
   if(P.t==='caesar'){for(let i=0;i<P.sh;i++)api().dial(1)}
   else if(P.t==='lock'){if(n!==50){/* wrong guess first */const wrong=[...'0123456789'].filter(d=>!P.code.includes(d)).slice(0,P.len).join('');for(const d of wrong)api().key(d);api().key('ok')}for(const d of P.code)api().key(d);api().key('ok')}
   else if(P.t==='sym'||P.t==='num'){for(const d of P.ans)api().key(d);api().key('ok')}
   else if(P.t==='acro'){api().pick(P.opts.find(o=>o!==P.ans));api().pick(P.ans)}
   await until(()=>$('#oP'),{label:'op win '+n+' '+P.t});ow++;click($('#oP'));await sleep(10)}log('operation solved',ow,'eggs op1662',!!F.S.eggs.op1662);
 // check every op puzzle validity
 let bad=0;for(let n=1;n<=50;n++){const P=F.opPuzzle(n);if(P.t==='lock'&&new Set(P.code).size!==P.code.length&&P.code!=='1662')bad++;if(P.t==='acro'&&!P.opts.includes(P.ans))bad++;if(P.t==='acro'&&P.lines.map(l=>l[0]).join('').toUpperCase()!==P.ans)bad++}log('op puzzles bad',bad,'types',[...Array(50)].map((_,i)=>F.opPuzzle(i+1).t[0]).join(''));
 // peachy: anagram level 1 & word search level 2
 F.paPlay(1);await sleep(20);for(let k=0;k<5;k++){const PA=api().PA();const wd=PA.words[PA.i];for(const ch of wd){const i=PA.pool.findIndex(t=>!t.used&&t.c===ch);await api().tapPool(i)}await sleep(10)}await until(()=>$('#aP'),{label:'peachy anagram'});log('anagrams done');click($('#aP'));
 F.paPlay(2);await sleep(20);{const PA=api().PA();for(const w of PA.words){api().tapCell(w.x,w.y);api().tapCell(w.x+w.dx*(w.w.length-1),w.y+w.dy*(w.w.length-1))}}await until(()=>$('#aP'),{label:'peachy ws'});log('word search done, words',api().PA().words.length);click($('#aP'));
 for(let n=2;n<=40;n+=2){F.paPlay(n);await sleep(5);const PA=api().PA();if(PA.words.length<5)log('ws few words',n,PA.words.length);for(const w of PA.words){let s='';for(let i=0;i<w.w.length;i++)s+=PA.g[w.y+w.dy*i][w.x+w.dx*i];if(s!==w.w)log('ws mismatch',n,w.w)}}
 // submarine: physics sim with a simple autopilot
 F.subPlay(1);await sleep(60);const sb=api().SB();sb.lvl=null;await sleep(40);let L=api().SB().lvl;log('sub level',Math.round(L.padX),Math.round(L.padW));
 for(let i=0;i<4000&&!sb.won&&!sb.over;i++){const tx=L.padX+L.padW/2;const k={l:sb.x>tx+4&&sb.vx>-25,r:sb.x<tx-4&&sb.vx<25};const near=Math.abs(sb.x-tx)<10&&Math.abs(sb.vx)<12;const targetVy=near?18:(sb.y>L.padY-120?-10:20);k.u=sb.vy>targetVy;api().step(1/60,k)}
 await sleep(30);log('sub result',sb.won?'landed':sb.over?'crash':'timeout');await until(()=>$('#sP')||$('#sA'));if($('#sP'))click($('#sP'));else click($('#sA'));
 F.subPlay(1);await sleep(40);{const s=api().SB();for(let i=0;i<600&&!s.over&&!s.won;i++)api().step(1/60,{u:false});log('free fall result',s.over?'crash ok':'?')}
 // map + arcade registry
 F.m3Map();await sleep(30);log('map games',[...D.querySelectorAll('#mapw [data-g]')].map(b=>b.dataset.g).join(','));
 F.openDest('puzzle');await until(()=>$('#dX'));log('puzzle palace',[...D.querySelectorAll('#mcard [data-g]')].map(b=>b.dataset.g).join(','));click($('#dX'));
 F.openDest('arcade');await until(()=>$('#dX'));log('arcade',[...D.querySelectorAll('#mcard [data-g]')].map(b=>b.dataset.g).join(','));click($('#dX'));
 log('ERRORS',errors.join('\\n')||'none');process.exit(0)})().catch(e=>{log('FAIL',e.stack);log(errors.join('|'));process.exit(1)})`);
