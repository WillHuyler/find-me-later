/* ================= PROTECT THE BUBBLE: an original space shooter ================= */
const SHW=10;
const FOES={mail:{n:'Unread Email',c:'#ffffff',hp:1,pts:10},clock:{n:'Alarm Clock',c:'#ffc23c',hp:1,pts:15},laptop:{n:'One Tiny Fix',c:'#7fe8dc',hp:2,pts:25},list:{n:'To-Do List',c:'#ffb07a',hp:2,pts:30}};
function drawFoe(c,t,x,y,s,tt){c.save();c.translate(x,y);c.scale(s,s);c.rotate(Math.sin(tt*3+x)*.08);
  if(t==='mail'){rr(c,-16,-11,32,22,4);c.fillStyle='#fff';c.fill();c.strokeStyle='#5b2a8c';c.lineWidth=2.5;c.stroke();c.beginPath();c.moveTo(-16,-11);c.lineTo(0,3);c.lineTo(16,-11);c.stroke();c.beginPath();c.arc(13,-10,6,0,7);c.fillStyle='#e0335c';c.fill();c.fillStyle='#fff';c.font='700 9px Fredoka,sans-serif';c.textAlign='center';c.fillText('!',13,-7)}
  else if(t==='clock'){c.beginPath();c.arc(0,2,14,0,7);c.fillStyle='#ffc23c';c.fill();c.lineWidth=2.5;c.strokeStyle='#8a5a00';c.stroke();c.beginPath();c.arc(0,2,10,0,7);c.fillStyle='#fff8e0';c.fill();[-1,1].forEach(d=>{c.beginPath();c.arc(d*11,-11,5,0,7);c.fillStyle='#e0335c';c.fill()});c.strokeStyle='#2b1a3d';c.lineWidth=2;c.beginPath();c.moveTo(0,2);c.lineTo(0,-5);c.moveTo(0,2);c.lineTo(5,4);c.stroke()}
  else if(t==='laptop'){rr(c,-15,-14,30,20,3);c.fillStyle='#2b1a3d';c.fill();rr(c,-12,-11,24,14,2);c.fillStyle='#7fe8dc';c.fill();c.fillStyle='#2b1a3d';c.font='700 6px Fredoka,sans-serif';c.textAlign='center';c.fillText('1 TINY',0,-5);c.fillText('FIX',0,1);c.beginPath();c.moveTo(-19,6);c.lineTo(19,6);c.lineTo(15,11);c.lineTo(-15,11);c.closePath();c.fillStyle='#9aa4c8';c.fill()}
  else{rr(c,-12,-16,24,30,3);c.fillStyle='#fff3e0';c.fill();c.strokeStyle='#c4702a';c.lineWidth=2;c.stroke();rr(c,-6,-19,12,6,2);c.fillStyle='#c4702a';c.fill();c.strokeStyle='#c4702a';c.lineWidth=1.5;for(let i=0;i<4;i++){c.beginPath();c.moveTo(-7,-9+i*6);c.lineTo(8,-9+i*6);c.stroke()}}
  c.restore()}
function drawBoss(c,b,tt){c.save();c.translate(b.x,b.y);c.rotate(Math.sin(tt*2)*.05);rr(c,-56,-62,112,124,10);c.fillStyle='#8a5a2a';c.fill();rr(c,-48,-52,96,108,6);c.fillStyle='#fff';c.fill();rr(c,-24,-72,48,20,6);c.fillStyle='#c0c4d0';c.fill();c.strokeStyle='#5b5f70';c.lineWidth=3;c.stroke();
  c.fillStyle='#2b1a3d';c.font='700 13px Fredoka,sans-serif';c.textAlign='center';c.fillText("THE CURATOR'S",0,-30);c.fillText('CLIPBOARD',0,-14);c.strokeStyle='#a8a0b8';c.lineWidth=2;for(let i=0;i<4;i++){c.beginPath();c.moveTo(-36,4+i*12);c.lineTo(36,4+i*12);c.stroke()}
  c.beginPath();c.arc(-18,-44,4,0,7);c.arc(18,-44,4,0,7);c.restore()}
function drawShip(c,x,y,tt,shield){c.save();c.translate(x,y);
  const fl=6+Math.sin(tt*30)*3;c.beginPath();c.moveTo(-10,22);c.lineTo(0,34+fl);c.lineTo(10,22);c.fillStyle='#ffb020';c.fill();
  c.beginPath();c.moveTo(0,-30);c.bezierCurveTo(22,-12,20,14,14,24);c.lineTo(-14,24);c.bezierCurveTo(-20,14,-22,-12,0,-30);const g=c.createLinearGradient(-20,0,20,0);g.addColorStop(0,'#ff7cb6');g.addColorStop(.5,'#ffd6e8');g.addColorStop(1,'#e0337a');c.fillStyle=g;c.fill();c.strokeStyle='#9e0f4c';c.lineWidth=2.5;c.stroke();
  [[-1,'#1fc8b8'],[1,'#1fc8b8']].forEach(([d,col])=>{c.beginPath();c.moveTo(d*14,8);c.lineTo(d*26,26);c.lineTo(d*12,22);c.closePath();c.fillStyle=col;c.fill();c.stroke()});
  c.beginPath();c.arc(0,-4,10,0,7);c.fillStyle='#2b1a3d';c.fill();const im=img3('us');c.save();c.beginPath();c.arc(0,-4,8.5,0,7);c.clip();if(im&&im.complete&&im.naturalWidth)c.drawImage(im,-11,-12.5,22,17);else{c.fillStyle='#9fd8ff';c.fill()}c.restore();c.lineWidth=2;c.strokeStyle='#ffc23c';c.beginPath();c.arc(0,-4,10,0,7);c.stroke();
  if(shield>0){c.globalAlpha=.35+.15*Math.sin(tt*8);c.beginPath();c.arc(0,0,40,0,7);const sg=c.createRadialGradient(0,0,10,0,0,40);sg.addColorStop(0,'rgba(255,240,160,0)');sg.addColorStop(1,'rgba(255,226,122,.9)');c.fillStyle=sg;c.fill()}
  c.restore()}
const PWR={butter:{n:'Butter Bubble',c:'#ffe27a',t:7},pie:{n:'Pecan Pie Spread',c:'#c4702a',t:9},coffee:{n:'Coffee Rush',c:'#8a5a3a',t:9},heart:{n:'+1 Heart',c:'#ff4f9a',t:0}};
let SH=null;
function shCanvas(on){let cv=$('shc');if(!cv&&on){cv=document.createElement('canvas');cv.id='shc';cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:1;touch-action:none;display:block';$('stageWrap').appendChild(cv);
   const mv=e=>{if(!SH)return;const r=cv.getBoundingClientRect();SH.tx=Math.max(24,Math.min(SH.W-24,e.clientX-r.left));};cv.addEventListener('pointerdown',e=>{mv(e);if(SH)SH.touch=true});cv.addEventListener('pointermove',e=>{if(SH&&(SH.touch||e.pointerType==='mouse'))mv(e)});cv.addEventListener('pointerup',()=>{if(SH)SH.touch=false})}
  if(cv)cv.style.display=on?'block':'none';STAGE.style.visibility=on?'hidden':'visible';return cv}
function shWave(n){const boss=n%5===0;const s={n,boss,foes:[],fdx:0,fdir:1,fy:0,eb:[],pb:[],pw:[],parts:[],fire:0,efire:1.2,lives:SH?SH.livesStart:3,over:false,won:false,shield:0,triple:0,rapid:0,hurt:0,score:SH?SH.score:0,banner:{t:0,text:boss?'Boss: The Curator\'s Clipboard':`Wave ${n}`}};
  if(boss){s.bossHP=s.bossMax=40+n*6;s.bx=0}else{const rows=Math.min(5,2+Math.ceil(n/2)),cols=6,types=['list','laptop','clock','mail','mail'];for(let r=0;r<rows;r++)for(let k=0;k<cols;k++){const t=types[r+(5-rows)]||'mail';s.foes.push({t,r,k,hp:FOES[t].hp,alive:true})}}
  return s}
function shPlay(n){leave();mode='shoot';setTitle('Protect the Bubble',`Wave ${n} of ${SHW}`);playMusic('sub');m3Canvas(false);const cv=shCanvas(true);
  SH={wave:n,score:0,livesStart:S.relaxed?5:3,tx:null,touch:false,stop:false,last:0,W:360,H:520};Object.assign(SH,shWave(n));SH.tx=null;
  panel(`<div class="hintline">Slide your finger to steer. Your ship fires on its own. Catch butter for a shield, pie for a triple shot, coffee for speed.</div><div class="row"><button class="btn w" id="shR">Restart wave</button><button class="btn n" id="shB">Pick a game</button></div>`);
  $('shR').onclick=()=>shPlay(SH.wave);$('shB').onclick=()=>pickGame();
  loop={stop:false,cleanup:()=>{if(SH)SH.stop=true;shCanvas(false)},api:{SH:()=>SH,clear:()=>{SH.foes.forEach(f=>f.alive=false);if(SH.boss)SH.bossHP=0},hit:()=>shHurt()}};
  requestAnimationFrame(shLoop)}
function shBurst(x,y,col,n=12){if(TEST)return;for(let i=0;i<n;i++){const a=Math.random()*7,v=60+Math.random()*180;SH.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,life:.5+Math.random()*.4,col,sz:2+Math.random()*3})}}
function shHurt(){if(SH.shield>0||SH.hurt>0)return;if(S.playMode!=='t90')SH.lives--;SH.hurt=1.6;sfx.bonk();shBurst(SH.px,SH.py,'#ff4f9a',20);if(SH.lives<=0){SH.over=true;shEnd(false)}}
function foePos(f){const W=SH.W;const gw=Math.min(W-40,6*48),x0=(W-gw)/2+24;return [x0+f.k*(gw/6)+SH.fdx,120+f.r*42+SH.fy]}
function shLoop(now){if(!SH||SH.stop)return;const dt=TEST?.03:Math.min(.04,(now-(SH.last||now))/1000);SH.last=now;const cv=$('shc'),c=cv.getContext('2d');if(!c){requestAnimationFrame(shLoop);return}
  const W=cv.clientWidth||360,H=cv.clientHeight||520,dpr=Math.min(2.5,window.devicePixelRatio||1);if(cv.width!==Math.round(W*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}SH.W=W;SH.H=H;const tt=now/1000;
  if(SH.px==null){SH.px=W/2}SH.py=H-70;if(SH.tx==null)SH.tx=SH.px;
  if(!SH.over&&!SH.won){
   SH.px+=(SH.tx-SH.px)*Math.min(1,dt*14);SH.shield=Math.max(0,SH.shield-dt);SH.triple=Math.max(0,SH.triple-dt);SH.rapid=Math.max(0,SH.rapid-dt);SH.hurt=Math.max(0,SH.hurt-dt);
   SH.fire-=dt;if(SH.fire<=0){SH.fire=SH.rapid>0?.13:.26;const sp=SH.triple>0?[-.25,0,.25]:[0];sp.forEach(a=>SH.pb.push({x:SH.px,y:SH.py-30,vx:a*420,vy:-560}));if(!TEST&&S.sfx)tone(1200,.04,'sine',.02,0,1600)}
   // formation
   const lvl=SH.wave;const live=SH.foes.filter(f=>f.alive);
   if(!SH.boss){const sp=(28+lvl*6)*(1+(1-live.length/Math.max(1,SH.foes.length))*1.6);SH.fdx+=SH.fdir*sp*dt;const xs=live.map(f=>foePos(f)[0]);if(xs.length&&(Math.max(...xs)>W-22||Math.min(...xs)<22)){SH.fdir*=-1;SH.fdx+=SH.fdir*sp*dt*2;SH.fy+=12}
     if(live.some(f=>foePos(f)[1]>SH.py-40)){SH.fy=0;SH.lives--;sfx.bonk();SH.banner={t:0,text:'They reached the porch!'};if(SH.lives<=0){SH.over=true;shEnd(false)}}}
   else{SH.bx=Math.sin(tt*(.6+lvl*.04))*(W/2-70)}
   SH.efire-=dt;const rate=(S.relaxed?1.6:1.1)/(1+lvl*.12);if(SH.efire<=0){SH.efire=rate*(.6+Math.random()*.8);
     if(SH.boss){const bx=W/2+SH.bx,by=130;[-.35,0,.35].forEach(a=>SH.eb.push({x:bx,y:by+60,vx:Math.sin(a)*160,vy:150+lvl*6}))}
     else if(live.length){const f=live[Math.floor(Math.random()*live.length)];const [x,y]=foePos(f);SH.eb.push({x,y:y+14,vx:0,vy:150+lvl*8})}}
   SH.pb.forEach(b=>{b.x+=b.vx*dt;b.y+=b.vy*dt});SH.pb=SH.pb.filter(b=>b.y>-20&&b.x>-20&&b.x<W+20);
   SH.eb.forEach(b=>{b.x+=b.vx*dt;b.y+=b.vy*dt});SH.eb=SH.eb.filter(b=>b.y<H+20);
   SH.pw.forEach(p=>p.y+=110*dt);SH.pw=SH.pw.filter(p=>p.y<H+20);
   // hits
   for(const b of SH.pb){if(b.dead)continue;if(SH.boss){const bx=W/2+SH.bx,by=130;if(Math.abs(b.x-bx)<56&&Math.abs(b.y-by)<62){b.dead=true;SH.bossHP--;SH.score+=5;shBurst(b.x,b.y,'#fff',4);if(SH.bossHP<=0){shBurst(bx,by,'#ffc23c',60);shBurst(bx,by,'#ff4f9a',40)}}}
     else for(const f of SH.foes){if(!f.alive)continue;const [x,y]=foePos(f);if(Math.abs(b.x-x)<18&&Math.abs(b.y-y)<16){b.dead=true;f.hp--;if(f.hp<=0){f.alive=false;SH.score+=FOES[f.t].pts;shBurst(x,y,FOES[f.t].c,14);if(!TEST&&S.sfx)tone(300+f.r*80,.1,'triangle',.05,0,120);
       if(Math.random()<.13){const ks=['butter','pie','coffee','butter','pie','coffee','heart'];SH.pw.push({k:ks[Math.floor(Math.random()*ks.length)],x,y})}}else shBurst(x,y,'#fff',4);break}}}
   SH.pb=SH.pb.filter(b=>!b.dead);
   for(const b of SH.eb){if(Math.abs(b.x-SH.px)<16&&Math.abs(b.y-SH.py)<24){b.dead=true;shHurt()}}SH.eb=SH.eb.filter(b=>!b.dead);
   for(const p of SH.pw){if(Math.abs(p.x-SH.px)<26&&Math.abs(p.y-SH.py)<30){p.dead=true;sfx.coin();SH.banner={t:0,text:PWR[p.k].n};if(p.k==='butter')SH.shield=PWR.butter.t;else if(p.k==='pie')SH.triple=PWR.pie.t;else if(p.k==='coffee')SH.rapid=PWR.coffee.t;else SH.lives++}}SH.pw=SH.pw.filter(p=>!p.dead);
   if(!SH.over&&((SH.boss&&SH.bossHP<=0)||(!SH.boss&&!SH.foes.some(f=>f.alive)))){SH.won=true;shEnd(true)}}
  // draw
  c.setTransform(dpr,0,0,dpr,0,0);const bg=backdrop(REGIONS[6],W,H,dpr);if(bg)c.drawImage(bg,0,0,W,H);
  for(let i=0;i<40;i++){const x=(i*73)%W,y=((i*131)+tt*(30+i%3*40))%H,s=i%3+1;c.fillStyle=`rgba(255,255,255,${.25+.2*(i%3)})`;c.fillRect(x,y,s*.8,s*2)}
  // porch light house
  const hx=W/2,hy=H-6;c.fillStyle='rgba(30,14,50,.9)';c.fillRect(hx-60,hy-34,120,34);c.beginPath();c.moveTo(hx-70,hy-34);c.lineTo(hx,hy-70);c.lineTo(hx+70,hy-34);c.fill();c.beginPath();c.arc(hx+40,hy-26,5,0,7);c.fillStyle='#ffe27a';c.shadowColor='#ffe27a';c.shadowBlur=20;c.fill();c.shadowBlur=0;c.fillStyle='rgba(255,226,122,.75)';c.fillRect(hx-30,hy-26,14,12);c.fillRect(hx-8,hy-26,14,12);
  for(const f of SH.foes)if(f.alive){const [x,y]=foePos(f);drawFoe(c,f.t,x,y,f.hp<FOES[f.t].hp?.85:1,tt)}
  if(SH.boss&&SH.bossHP>0){drawBoss(c,{x:W/2+SH.bx,y:130},tt);rr(c,W/2-90,64,180,10,5);c.fillStyle='rgba(0,0,0,.5)';c.fill();rr(c,W/2-90,64,180*SH.bossHP/SH.bossMax,10,5);c.fillStyle='#ff4f9a';c.fill()}
  c.fillStyle='#ff7cb6';for(const b of SH.pb){c.save();c.translate(b.x,b.y);c.beginPath();const r=5;c.moveTo(0,r);c.bezierCurveTo(-r*1.3,0,-r,-r,0,-r*.4);c.bezierCurveTo(r,-r,r*1.3,0,0,r);c.shadowColor='#ff4f9a';c.shadowBlur=8;c.fill();c.restore()}
  for(const b of SH.eb){c.beginPath();c.arc(b.x,b.y,5,0,7);c.fillStyle='#b8ff6a';c.shadowColor='#b8ff6a';c.shadowBlur=8;c.fill();c.shadowBlur=0}
  for(const p of SH.pw){c.beginPath();c.arc(p.x,p.y,14,0,7);c.fillStyle=PWR[p.k].c;c.fill();c.lineWidth=3;c.strokeStyle='#fff';c.stroke();c.fillStyle='#fff';c.font='700 13px Fredoka,sans-serif';c.textAlign='center';c.fillText({butter:'B',pie:'P',coffee:'C',heart:'♥'}[p.k],p.x,p.y+5)}
  if(!(SH.hurt>0&&Math.floor(tt*12)%2))drawShip(c,SH.px,SH.py,tt,SH.shield);
  SH.parts=SH.parts.filter(p=>{p.t+=dt;if(p.t>p.life)return false;p.x+=p.vx*dt;p.y+=p.vy*dt;c.globalAlpha=1-p.t/p.life;c.fillStyle=p.col;c.fillRect(p.x,p.y,p.sz,p.sz);c.globalAlpha=1;return true});
  // HUD
  rr(c,8,8,W-16,44,14);c.fillStyle='rgba(20,8,40,.7)';c.fill();c.fillStyle='#fff';c.font='700 17px Fredoka,sans-serif';c.textAlign='left';c.fillText(`Wave ${SH.wave}`,20,36);c.textAlign='center';c.fillText(`${SH.score}`,W/2,36);c.textAlign='right';c.fillStyle='#ff7cb6';c.fillText('♥'.repeat(Math.max(0,Math.min(SH.lives,8))),W-20,36);
  const tags=[];if(SH.shield>0)tags.push('Butter');if(SH.triple>0)tags.push('Pie');if(SH.rapid>0)tags.push('Coffee');if(tags.length){c.font='600 12px Fredoka,sans-serif';c.fillStyle='#ffe08a';c.textAlign='center';c.fillText(tags.join(' · '),W/2,66)}
  if(SH.banner){SH.banner.t+=dt;const b=SH.banner,k=b.t/1.6;if(k>=1)SH.banner=null;else{c.save();c.globalAlpha=k>.7?(1-k)/.3:1;c.font='700 26px Fredoka,sans-serif';c.textAlign='center';c.lineWidth=6;c.strokeStyle='#2b1a3d';c.strokeText(b.text,W/2,H/2-40);c.fillStyle='#ffe08a';c.fillText(b.text,W/2,H/2-40);c.restore()}}
  requestAnimationFrame(shLoop)}
async function shEnd(won){const n=SH.wave,score=SH.score;arcEnd('shoot',n,score,won);if(won){S.arcade.shoot=Math.max(S.arcade.shoot|0,n);sfx.win();confetti(50)}else sfx.oops();S.arcade.shootBest=Math.max(S.arcade.shootBest|0,score);save();
  await m3wait(700);if(mode!=='shoot')return;
  const last=n>=SHW;modal(`<div class="kick">Protect the Bubble</div><h2>${won?(last?'The porch light is safe!':`Wave ${n} cleared!`):'The chores got through'}</h2><p>Score ${score}${S.arcade.shootBest===score&&score?' · new best':''}</p>${won&&last?'<p>Kat: "No emails. No alarms. Just us."<br>Will: "Protect the bubble."</p>':''}
   ${won&&!last?`<button class="btn g" id="sN">Next wave (${n+1} of ${SHW})</button>`:''}${!won?`<button class="btn g" id="sA">Try wave ${n} again</button>`:''}<button class="btn n" style="background:#f0e8f9;color:#2b1a3d" id="sP">Pick a game</button>`);
  if($('sN'))$('sN').onclick=()=>{closeModal();shPlay(n+1)};if($('sA'))$('sA').onclick=()=>{closeModal();shPlay(n)};$('sP').onclick=()=>{closeModal();pickGame()}}
