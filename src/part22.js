/* ================= PILLOW FORT: original falling-block game ================= */
const PFN=15,PFW=10,PFH=18;
const PFP=[{n:'Button',c:'#ff4f9a',w:4,cells:[[0,0]]},{n:'Bolster',c:'#1fc8b8',w:5,cells:[[0,0],[1,0]]},{n:'Bench',c:'#ffc23c',w:5,cells:[[0,0],[1,0],[2,0]]},{n:'Armrest',c:'#7b4fd6',w:5,cells:[[0,0],[0,1],[1,1]]},
 {n:'Big Plus',c:'#e0335c',w:2,cells:[[1,0],[0,1],[1,1],[2,1],[1,2]]},{n:'Loveseat',c:'#36c75a',w:2,cells:[[0,0],[2,0],[0,1],[1,1],[2,1]]},{n:'Corner Sofa',c:'#ff7a3c',w:2,cells:[[0,0],[0,1],[0,2],[1,2],[2,2]]},{n:'Long Couch',c:'#3a8bff',w:1,cells:[[0,0],[1,0],[2,0],[3,0],[4,0]]}];
function pfNorm(cells){const mx=Math.min(...cells.map(c=>c[0])),my=Math.min(...cells.map(c=>c[1]));return cells.map(([x,y])=>[x-mx,y-my])}
function pfRot(cells){return pfNorm(cells.map(([x,y])=>[-y,x]))}
let PF=null;
function pfPick(){const tot=PFP.reduce((a,p)=>a+p.w,0);let r=Math.random()*tot;for(let i=0;i<PFP.length;i++){r-=PFP[i].w;if(r<0)return i}return 0}
function pfFits(cells,x,y){return cells.every(([cx,cy])=>{const gx=x+cx,gy=y+cy;return gx>=0&&gx<PFW&&gy<PFH&&(gy<0||!PF.g[gy][gx])})}
function pfSpawn(){const t=PF.next;PF.next=pfPick();const cells=pfNorm(PFP[t].cells);const w=Math.max(...cells.map(c=>c[0]))+1;PF.cur={t,cells,x:Math.floor((PFW-w)/2),y:-1};if(COOP&&COOP.id==='stack')PF.flash={t:0,text:coopTurn()};if(!pfFits(cells,PF.cur.x,PF.cur.y+1)&&!pfFits(cells,PF.cur.x,PF.cur.y)){if(S.playMode==='t90'){for(let k=0;k<5;k++){PF.g.pop();PF.g.unshift(Array(PFW).fill(null))}PF.flash={t:0,text:'Take a 90. Fluffed!'};return}PF.over=true;pfEnd(false)}}
function pfMove(dx){if(!PF||PF.over||PF.won)return;const c=PF.cur;if(pfFits(c.cells,c.x+dx,c.y)){c.x+=dx;sfx.tap()}}
function pfTurn(){if(!PF||PF.over||PF.won)return;const c=PF.cur,r=pfRot(c.cells);for(const k of [0,-1,1,-2,2]){if(pfFits(r,c.x+k,c.y)){c.cells=r;c.x+=k;sfx.tap();return}}}
function pfLock(){const c=PF.cur;c.cells.forEach(([cx,cy])=>{const gy=c.y+cy;if(gy>=0)PF.g[gy][c.x+cx]=PFP[c.t].c});if(c.cells.some(([,cy])=>c.y+cy<0)){if(S.playMode==='t90'){for(let k=0;k<5;k++){PF.g.pop();PF.g.unshift(Array(PFW).fill(null))}}else{PF.over=true;pfEnd(false);return}}
  let n=0;PF.cleared=PF.cleared||[];for(let y=PFH-1;y>=0;y--){if(PF.g[y].every(v=>v)){PF.cleared.push(y-n);PF.g.splice(y,1);PF.g.unshift(Array(PFW).fill(null));n++;y++}}
  if(n){PF.rows+=n;PF.score+=[0,100,250,450,700,1000][n]*PF.level;PF.flash={t:0,text:['','Cozy!','Comfy!','So snug!','Fort complete!'][Math.min(n,4)]};sfx.coin();if(n>=2)confetti(20)}else sfx.pop();
  if(PF.rows>=PF.goal){PF.won=true;pfEnd(true);return}pfSpawn()}
function pfDrop(){if(!PF||PF.over||PF.won)return;const c=PF.cur;while(pfFits(c.cells,c.x,c.y+1))c.y++;PF.score+=5;pfLock()}
function pfStep(){const c=PF.cur;if(pfFits(c.cells,c.x,c.y+1))c.y++;else pfLock()}
function pfCanvas(on){let cv=$('pfc');if(!cv&&on){cv=document.createElement('canvas');cv.id='pfc';cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:1;touch-action:none;display:block';$('stageWrap').appendChild(cv);
   let s=null;cv.addEventListener('pointerdown',e=>{s={x:e.clientX,y:e.clientY,t:performance.now(),moved:0}});
   cv.addEventListener('pointermove',e=>{if(!s||!PF)return;const cs=PF.cs||28;const dx=e.clientX-s.x;if(Math.abs(dx)>cs*.8){pfMove(Math.sign(dx));s.x=e.clientX;s.moved=1}if(e.clientY-s.y>cs*2.2&&!s.moved){pfDrop();s=null}});
   cv.addEventListener('pointerup',()=>{if(s&&!s.moved&&performance.now()-s.t<300)pfTurn();s=null})}
  if(cv)cv.style.display=on?'block':'none';STAGE.style.visibility=on?'hidden':'visible';return cv}
function cushion(c,x,y,s,col){const r=s*.22;rr(c,x+1,y+1,s-2,s-2,r);const g=c.createLinearGradient(x,y,x,y+s);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,.25)');c.fillStyle=col;c.fill();c.fillStyle=g;c.globalAlpha=.35;c.fill();c.globalAlpha=1;
  c.setLineDash([3,3]);c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=1.2;rr(c,x+s*.18,y+s*.18,s*.64,s*.64,r*.6);c.stroke();c.setLineDash([]);c.beginPath();c.arc(x+s/2,y+s/2,s*.07,0,7);c.fillStyle='rgba(255,255,255,.7)';c.fill()}
function pfPlay(level){leave();mode='stack';setTitle('Pillow Fort',`Level ${level} of ${PFN}`);playMusic('couch');m3Canvas(false);pfCanvas(true);
  PF={level,g:[...Array(PFH)].map(()=>Array(PFW).fill(null)),next:pfPick(),cur:null,rows:0,goal:5+level,score:0,over:false,won:false,acc:0,last:0,stop:false,flash:{t:0,text:`Clear ${5+level} rows`}};
  const junk=Math.max(0,level-4);for(let r=0;r<Math.min(8,junk);r++){const y=PFH-1-r;const hole=Math.floor(Math.random()*PFW);for(let x=0;x<PFW;x++)if(x!==hole&&Math.random()<.8)PF.g[y][x]='#8a7aa0'}
  pfSpawn();
  panel(`<div class="row" style="gap:6px"><button class="btn w" id="pfL" style="font-size:24px">◀</button><button class="btn y" id="pfT">Turn</button><button class="btn w" id="pfR" style="font-size:24px">▶</button><button class="btn p" id="pfD">Drop</button></div><div class="row" style="margin-top:6px"><button class="btn n" id="pfX">Pick a game</button></div>`);
  const hold=(id,fn)=>{const b=$(id);let iv=null;const stop=()=>{clearInterval(iv);iv=null};b.addEventListener('pointerdown',e=>{e.preventDefault();fn();stop();iv=setInterval(fn,130)});['pointerup','pointerleave','pointercancel'].forEach(t=>b.addEventListener(t,stop));b.onclick=e=>{if(e.detail===0)fn()}};
  hold('pfL',()=>pfMove(-1));hold('pfR',()=>pfMove(1));$('pfT').onclick=()=>pfTurn();$('pfD').onclick=()=>pfDrop();$('pfX').onclick=()=>pickGame();
  loop={stop:false,cleanup:()=>{if(PF){PF.stop=true;if(PF.g3){try{PF.g3.dispose()}catch(e){}PF.g3=null}}const g=$('pfg');if(g)g.style.display='none';pfCanvas(false)},api:{PF:()=>PF,move:pfMove,turn:pfTurn,drop:pfDrop,step:pfStep}};
  if(!S.tut.pf){S.tut.pf=1;save();toast('Pillow Fort','Swipe or use the arrows to move. Tap to turn. Fill a row to clear it.')}
  requestAnimationFrame(pfLoop);pfgStart()}
function pfLoop(now){if(!PF||PF.stop)return;const dt=TEST?0:Math.min(.05,(now-(PF.last||now))/1000);PF.last=now;const cv=$('pfc'),c=cv.getContext('2d');if(!c){requestAnimationFrame(pfLoop);return}
  if(!PF.over&&!PF.won){PF.acc+=dt;const iv=Math.max(.12,(S.relaxed?1:.8)-PF.level*.045);while(PF.acc>iv&&!PF.over&&!PF.won){PF.acc-=iv;pfStep()}}
  const W=cv.clientWidth||360,H=cv.clientHeight||520,dpr=Math.min(2.5,window.devicePixelRatio||1);if(cv.width!==Math.round(W*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}c.setTransform(dpr,0,0,dpr,0,0);
  const G3D=!!PF.g3;PF.dt=dt||.016;if(G3D)c.clearRect(0,0,W,H);else{const bg=backdrop(REGIONS[7],W,H,dpr);if(bg)c.drawImage(bg,0,0,W,H)}
  const cs=Math.floor(Math.min((W-110)/PFW,(H-24)/PFH));PF.cs=cs;const bx=12+(G3D?Math.round(cs*.3):0),by=Math.floor((H-cs*PFH)/2);Object.assign(PF,{W,H,bx,by});
  if(!G3D){drawFrame(c,bx,by,cs*PFW,cs*PFH);for(let y=0;y<PFH;y++)for(let x=0;x<PFW;x++){const v=PF.g[y][x];if(v)cushion(c,bx+x*cs,by+y*cs,cs,v);else{c.fillStyle=(x+y)%2?'rgba(255,255,255,.05)':'rgba(255,255,255,.02)';c.fillRect(bx+x*cs,by+y*cs,cs,cs)}}
  if(PF.cur&&!PF.over){const cu=PF.cur;let gy=cu.y;while(pfFits(cu.cells,cu.x,gy+1))gy++;c.globalAlpha=.25;cu.cells.forEach(([x,y])=>{if(gy+y>=0)cushion(c,bx+(cu.x+x)*cs,by+(gy+y)*cs,cs,PFP[cu.t].c)});c.globalAlpha=1;cu.cells.forEach(([x,y])=>{if(cu.y+y>=0)cushion(c,bx+(cu.x+x)*cs,by+(cu.y+y)*cs,cs,PFP[cu.t].c)})}}
  // side panel
  const sx=bx+cs*PFW+16,sw=W-sx-8;c.fillStyle='#fff';c.textAlign='left';c.font='700 13px Fredoka,sans-serif';c.fillText('NEXT',sx,by+14);rr(c,sx,by+20,sw,70,12);c.fillStyle='rgba(20,8,40,.6)';c.fill();
  const np=pfNorm(PFP[PF.next].cells),nw=Math.max(...np.map(q=>q[0]))+1,nh=Math.max(...np.map(q=>q[1]))+1,ns=Math.min(20,(sw-12)/nw,(60)/nh);np.forEach(([x,y])=>cushion(c,sx+(sw-nw*ns)/2+x*ns,by+20+(70-nh*ns)/2+y*ns,ns,PFP[PF.next].c));
  c.fillStyle='#fff';c.font='700 13px Fredoka,sans-serif';c.fillText(PFP[PF.next].n,sx,by+106);
  const info=[['ROWS',`${PF.rows}/${PF.goal}`],['SCORE',String(PF.score)],['LEVEL',String(PF.level)]];info.forEach(([k,v],i)=>{const y=by+140+i*56;c.fillStyle='#ffe08a';c.font='700 12px Fredoka,sans-serif';c.fillText(k,sx,y);c.fillStyle='#fff';c.font='700 20px Fredoka,sans-serif';c.fillText(v,sx,y+24)});
  rr(c,sx,by+310,sw,10,5);c.fillStyle='rgba(255,255,255,.2)';c.fill();rr(c,sx,by+310,sw*Math.min(1,PF.rows/PF.goal),10,5);c.fillStyle='#36c75a';c.fill();
  if(PF.flash){PF.flash.t+=TEST?.1:dt;const k=PF.flash.t/1.4;if(k>=1)PF.flash=null;else{c.save();c.globalAlpha=k>.7?(1-k)/.3:1;c.font='700 26px Fredoka,sans-serif';c.textAlign='center';c.lineWidth=6;c.strokeStyle='#2b1a3d';const tx=bx+cs*PFW/2;c.strokeText(PF.flash.text,tx,by+cs*5);c.fillStyle='#ffe08a';c.fillText(PF.flash.text,tx,by+cs*5);c.restore()}}
  if(PF.g3){try{PF.g3.render(now)}catch(e){if(TEST)throw e;PF.g3=null;const g=$('pfg');if(g)g.style.display='none'}}
  requestAnimationFrame(pfLoop)}
async function pfEnd(won){const n=PF.level,score=PF.score;arcEnd('stack',n,score,won);if(won){S.arcade.stack=Math.max(S.arcade.stack|0,n);sfx.win();confetti(60)}else sfx.oops();S.arcade.stackBest=Math.max(S.arcade.stackBest|0,score);save();await m3wait(600);if(mode!=='stack')return;
  modal(`<div class="kick">Pillow Fort</div><h2>${won?'The fort is built!':'The fort fell over'}</h2><p>${won?`Level ${n} done with ${score} points.`:`You cleared ${PF.rows} of ${PF.goal} rows.`}</p>${won?'<p>Will: "Best fort we have ever made."<br>Kat: "It\'s the couch with extra steps."</p>':''}${won&&n<PFN?`<button class="btn g" id="pN">Next level (${n+1})</button>`:''}<button class="btn ${won?'w':'g'}" id="pA">${won?'Play this level again':'Try again'}</button><button class="btn n" style="background:#f0e8f9;color:#2b1a3d" id="pP">Pick a game</button>`);
  if($('pN'))$('pN').onclick=()=>{closeModal();pfPlay(n+1)};$('pA').onclick=()=>{closeModal();pfPlay(n)};$('pP').onclick=()=>{closeModal();pickGame()}}
