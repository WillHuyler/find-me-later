/* ================= ORANGE BEACH GAMES: studio opening ================= */
const OBG_FONT='data:font/woff2;base64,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';
const OBG_FF='OBGMont, Montserrat, "Avenir Next", "Helvetica Neue", Arial, sans-serif';
let OBG_RUN=null,OBG_FONTP=null;
function obgFont(){if(OBG_FONTP)return OBG_FONTP;OBG_FONTP=new Promise(r=>{try{const f=new FontFace('OBGMont',`url(${OBG_FONT})`,{weight:'600'});f.load().then(x=>{document.fonts.add(x);r(true)}).catch(()=>r(false))}catch(e){r(false)}setTimeout(()=>r(false),700)});return OBG_FONTP}
function obgEase(p){p=Math.max(0,Math.min(1,p));return 1-Math.pow(1-p,3)}
function obgSmooth(p){p=Math.max(0,Math.min(1,p));return p*p*(3-2*p)}
// catmull-rom ribbon for the turquoise waves
function obgRibbon(c,pts,maxW){const P=[];const n=pts.length;for(let i=0;i<n-1;i++){const p0=pts[Math.max(0,i-1)],p1=pts[i],p2=pts[i+1],p3=pts[Math.min(n-1,i+2)];for(let k=0;k<12;k++){const t=k/12,t2=t*t,t3=t2*t;P.push([.5*((2*p1[0])+(-p0[0]+p2[0])*t+(2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*t2+(-p0[0]+3*p1[0]-3*p2[0]+p3[0])*t3),.5*((2*p1[1])+(-p0[1]+p2[1])*t+(2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*t2+(-p0[1]+3*p1[1]-3*p2[1]+p3[1])*t3)])}}P.push(pts[n-1]);
 const L=[],R=[];for(let i=0;i<P.length;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1];const d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;const u=i/(P.length-1);const w=maxW*Math.pow(Math.sin(Math.PI*Math.min(1,u*1.04)),.7)*(1-.25*u);L.push([P[i][0]-dy*w,P[i][1]+dx*w]);R.push([P[i][0]+dy*w,P[i][1]-dx*w])}
 c.beginPath();c.moveTo(L[0][0],L[0][1]);for(const p of L)c.lineTo(p[0],p[1]);for(let i=R.length-1;i>=0;i--)c.lineTo(R[i][0],R[i][1]);c.closePath()}
const OBG_W1=[[230,503],[300,472],[380,438],[452,428],[522,446],[592,466],[652,463],[707,445]],OBG_W2=[[328,512],[400,496],[470,489],[540,495],[600,504],[650,501]];
function obgCrab(c,x,y,s,legT,moving,look,cheer){c.save();c.translate(x,y);c.scale(s,s);
 c.fillStyle='rgba(40,25,20,.28)';c.beginPath();c.ellipse(0,9,30,6,0,0,7);c.fill();
 c.strokeStyle='#d8c19c';c.lineCap='round';c.lineWidth=3.2;
 for(const sd of[-1,1])for(let i=0;i<4;i++){const ph=moving?Math.sin(legT*26+i*1.7+(sd>0?1:0))*5:0;const bx=sd*(9+i*3),by=2+i*1.5;c.beginPath();c.moveTo(bx,by);c.lineTo(sd*(20+i*3),by-6+ph*.4);c.lineTo(sd*(27+i*3.2),by+7+ph);c.stroke()}
 c.lineWidth=4;const cl=cheer?-14:0;
 c.beginPath();c.moveTo(-9,-2);c.lineTo(-15,-8+cl);c.stroke();c.beginPath();c.moveTo(9,-2);c.lineTo(16,-9+cl);c.stroke();
 c.fillStyle='#f1e2c5';c.beginPath();c.ellipse(-17,-11+cl,5,4,-.4,0,7);c.fill();c.beginPath();c.ellipse(18,-12+cl,6.5,5,.4,0,7);c.fill();
 const g=c.createLinearGradient(0,-12,0,10);g.addColorStop(0,'#f6ead2');g.addColorStop(1,'#cbb08a');c.fillStyle=g;c.beginPath();c.ellipse(0,0,17,11,0,0,7);c.fill();
 c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.ellipse(-4,-5,8,3,-.2,0,7);c.fill();
 c.strokeStyle='#cdb58f';c.lineWidth=2.4;const lk=look||0;c.beginPath();c.moveTo(-5,-9);c.lineTo(-7+lk,-20);c.stroke();c.beginPath();c.moveTo(5,-9);c.lineTo(7+lk,-20);c.stroke();
 c.fillStyle='#1d1410';c.beginPath();c.ellipse(-7+lk,-22,3,3.6,0,0,7);c.fill();c.beginPath();c.ellipse(7+lk,-22,3,3.6,0,0,7);c.fill();
 c.restore()}
function obgFlamingo(c,x,y,s,t){c.save();c.translate(x,y);c.scale(-s,s);c.fillStyle='rgba(255,120,170,.82)';c.strokeStyle='rgba(255,120,170,.82)';c.lineCap='round';
 c.beginPath();c.ellipse(0,0,12,4.5,0,0,7);c.fill();c.lineWidth=2.2;c.beginPath();c.moveTo(10,-1);c.quadraticCurveTo(20,-2,28,-1);c.stroke();c.beginPath();c.ellipse(29,-1,3,2.2,0,0,7);c.fill();
 c.lineWidth=1.6;c.beginPath();c.moveTo(-10,1);c.lineTo(-30,3);c.stroke();
 const f=Math.sin(t*9)*9;c.beginPath();c.moveTo(-4,-1);c.quadraticCurveTo(0,-10-f,8,-14-f*1.2);c.quadraticCurveTo(4,-4,4,-1);c.fill();c.restore()}
function obgWaves(on){const A=on&&typeof ac==='function'?ac():null;if(!A||A.state!=='running'||!S.sfx)return null;
 try{const bus=sfxBus()||master;const len=A.sampleRate*4,buf=A.createBuffer(1,len,A.sampleRate),d=buf.getChannelData(0);let last=0;for(let i=0;i<len;i++){const w=Math.random()*2-1;last=(last+.02*w)/1.02;d[i]=last*3.2}
  const src=A.createBufferSource();src.buffer=buf;src.loop=true;const lp=A.createBiquadFilter();lp.type='lowpass';lp.frequency.value=620;const g=A.createGain();g.gain.value=0;
  const lfo=A.createOscillator();lfo.frequency.value=.19;const lg=A.createGain();lg.gain.value=.07;lfo.connect(lg);lg.connect(g.gain);
  src.connect(lp);lp.connect(g);g.connect(bus);const t=A.currentTime;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+1.4);src.start();lfo.start();
  return{chime(){try{[[659.3,0],[987.8,.12],[1318.5,.26]].forEach(([f,dl])=>{const o=A.createOscillator(),og=A.createGain();o.type='sine';o.frequency.value=f;const tt=A.currentTime+dl;og.gain.setValueAtTime(0,tt);og.gain.linearRampToValueAtTime(.06,tt+.02);og.gain.exponentialRampToValueAtTime(.0005,tt+1.6);o.connect(og);og.connect(bus);o.start(tt);o.stop(tt+1.7)})}catch(e){}},
   stop(){try{const tt=A.currentTime;g.gain.cancelScheduledValues(tt);g.gain.setValueAtTime(g.gain.value,tt);g.gain.linearRampToValueAtTime(0,tt+.5);src.stop(tt+.6);lfo.stop(tt+.6)}catch(e){}}}}catch(e){return null}}
function obgIntro(opt){opt=opt||{};if(OBG_RUN)return OBG_RUN;if(TEST&&!opt.force)return Promise.resolve();
 OBG_RUN=new Promise(res=>{
  const RM=!!(S.access&&S.access.motion);const short=!opt.full&&(S.obgSeen||0)>0;const K=short?.62:1;const END=RM?2.6:6.0;
  const rnd=Math.random();const EK=opt.egg||(rnd<.34?'flamingo':rnd<.56?'831':rnd<.74?'1662':rnd<.88?'wk':'none');
  const wrap=document.createElement('div');wrap.id='obgIntro';wrap.setAttribute('role','img');wrap.setAttribute('aria-label','Orange Beach Games');
  wrap.style.cssText='position:fixed;inset:0;z-index:9999;background:#000;touch-action:none;cursor:pointer;opacity:1;transition:opacity .55s ease';
  const cv=document.createElement('canvas');cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';wrap.appendChild(cv);
  const sk=document.createElement('button');sk.textContent='Skip';sk.setAttribute('aria-label','Skip the studio intro');
  sk.style.cssText='position:absolute;right:14px;bottom:calc(16px + env(safe-area-inset-bottom));background:#0007;color:#fff6e2;border:1px solid #fff5;border-radius:16px;padding:7px 16px;font:600 14px Fredoka,sans-serif;opacity:0;transition:opacity .5s;z-index:2';
  wrap.appendChild(sk);document.body.appendChild(wrap);
  const c=cv.getContext('2d');const img=new Image();let ready=false,failed=false;img.onload=()=>{ready=true};img.onerror=()=>{failed=true};img.src='img/obg-scene.jpg';
  let small=null;const t00=performance.now();let t0=0,raf=0,done=false,snd=null,chimed=false,crabHit=0,crabFound=false,lastFrame=0;
  const prints=[];let crab={x:990,y:1302,look:0,moving:false};
  // crab route: [x, y, seconds] runs and pauses (full-length seconds)
  const ROUTE=[[990,1302,0],[835,1298,.42],[835,1298,.3],[700,1305,.38],[700,1305,.55],[575,1300,.34],[575,1300,.4],[-70,1345,.95]];
  const finish=fast=>{if(done)return;done=true;window.removeEventListener('keydown',onKey,true);cancelAnimationFrame(raf);if(snd)snd.stop();wrap.style.transition=`opacity ${fast?.28:.55}s ease`;wrap.style.opacity='0';wrap.style.pointerEvents='none';
   S.obgSeen=(S.obgSeen||0)+1;try{save()}catch(e){}
   setTimeout(()=>{wrap.remove();OBG_RUN=null;if(crabFound&&typeof egg==='function'&&EGGS.ghostcrab)window.setTimeout(()=>egg('ghostcrab'),300);res()},fast?300:580)};
  let L={s:1,ox:0,oy:0,z:1,W:0,H:0};
  const toArt=(px,py)=>{const P=[L.ox+470*L.s,L.oy+600*L.s];const x=(px-P[0])/L.z+P[0],y=(py-P[1])/L.z+P[1];return[(x-L.ox)/L.s,(y-L.oy)/L.s]};
  wrap.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(e.target===sk){finish(true);return}
   if(t0&&!RM){const a=toArt(e.clientX,e.clientY);if(Math.hypot(a[0]-crab.x,a[1]-(crab.y-6))<58&&crab.x>-40&&crab.x<960){crabHit=performance.now();crabFound=true;return}}finish(true)});
  const onKey=e=>{if(['Escape','Enter',' '].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();finish(true)}};window.addEventListener('keydown',onKey,true);
  
  function layout(){const dpr=Math.min(2,window.devicePixelRatio||1),W=window.innerWidth,H=window.innerHeight;if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}
   const s=Math.min(H/1672,W/880);L.s=s;L.W=W;L.H=H;L.ox=(W-941*s)/2;L.oy=(H-1672*s)/2;return dpr}
  function draw(now){if(done)return;raf=requestAnimationFrame(draw);
   if(!t0){if(ready||failed){if(failed){finish(true);return}t0=now;small=document.createElement('canvas');small.width=24;small.height=42;small.getContext('2d').drawImage(img,0,0,24,42);if(!snd)snd=obgWaves(true)}else{if(now-t00>900){finish(true);return}return}}
   const t=(now-t0)/1000;const tf=RM?99:t/K;const tt=RM?0:t;const dpr=layout();const{W,H,s}=L;
   if(t>(RM?END:END*K)){finish(false);return}
   if(t>.5&&!RM)sk.style.opacity='1';
   c.setTransform(dpr,0,0,dpr,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=1;
   c.imageSmoothingEnabled=true;c.drawImage(small,0,0,W,H);
   const z=RM?1:1.1-.1*obgEase(t/(END*K));L.z=z;const P=[L.ox+470*s,L.oy+600*s];
   c.translate(P[0],P[1]);c.scale(z,z);c.translate(-P[0],-P[1]);c.translate(L.ox,L.oy);c.scale(s,s);
   // fade the edges into the backdrop on wide screens
   c.drawImage(img,0,0);
   if(!RM){// sea shimmer: the water rows ripple, more toward the shore
    for(let y=944;y<1165;y+=3){const a=.5+(y-944)/221*3.4;const dx=Math.sin(tt*1.7+y*.13)*a+Math.sin(tt*.9+y*.05)*a*.5;c.drawImage(img,0,y,941,3,dx,y,941,3)}
    // sea oats sway above the horizon
    for(let y=190;y<930;y+=4){const f=1-(y-190)/1100;const dx=Math.sin(tt*1.25+y*.004)*7*f*f+Math.sin(tt*2.6+y*.02)*1.1*f;c.drawImage(img,0,y,300,4,dx,y,300,4)}
    // glitter on the sun's path
    c.globalCompositeOperation='lighter';for(let i=0;i<46;i++){const gx=470+Math.sin(i*12.9898)*(30+((i*37)%70)),gy=948+((i*53)%200);const a=Math.pow(Math.max(0,Math.sin(tt*5.5+i*1.73)),6);if(a<.02)continue;c.fillStyle=`rgba(255,225,160,${(a*.75).toFixed(3)})`;c.beginPath();c.ellipse(gx,gy,4+(i%5)*2,1.3,0,0,7);c.fill()}
    const hg=c.createRadialGradient(476,935,10,476,935,150);hg.addColorStop(0,`rgba(255,200,110,${(.16+.05*Math.sin(tt*1.3)).toFixed(3)})`);hg.addColorStop(1,'rgba(255,140,60,0)');c.fillStyle=hg;c.fillRect(320,800,320,280);c.globalCompositeOperation='source-over'}
   // two sets of footprints walking together toward the water
   c.fillStyle='rgba(70,45,35,.16)';for(let i=0;i<9;i++){const u=i/8;const bx=250+u*230,by=1470-u*190;for(const [ox,oy] of [[-12,0],[12,6]]){const side=i%2?3:-3;c.beginPath();c.ellipse(bx+ox+side,by+oy,3.4,5.4,-.55,0,7);c.fill()}}
   // sand writing easter eggs
   if(EK==='831'||EK==='1662'||EK==='wk'){const a=RM?1:obgSmooth((tf-2.9)/.9);if(a>0){c.save();c.translate(600,1392);c.rotate(-.07);c.font=`600 ${EK==='wk'?30:34}px Fredoka, sans-serif`;c.textAlign='center';const txt=EK==='wk'?'W + K':EK;c.fillStyle=`rgba(255,226,190,${(.14*a).toFixed(3)})`;c.fillText(txt,1,2);c.fillStyle=`rgba(60,36,26,${(.36*a).toFixed(3)})`;c.fillText(txt,0,0);c.restore()}}
   // flamingo crossing the evening sky
   if(EK==='flamingo'&&!RM){const p=(tf-1.5)/3.6;if(p>0&&p<1){obgFlamingo(c,980-p*1060,860-Math.sin(p*3.1)*30,1.05,tt)}}
   // the crab
   if(!RM){let acc=2.6,x=ROUTE[0][0],y=ROUTE[0][1],moving=false,look=0;for(let i=1;i<ROUTE.length;i++){const d=ROUTE[i][2];if(tf<acc+d){const p=(tf-acc)/d;const a=ROUTE[i-1];moving=ROUTE[i][0]!==a[0];const e=moving?obgSmooth(p):0;x=a[0]+(ROUTE[i][0]-a[0])*e;y=a[1]+(ROUTE[i][1]-a[1])*e+(moving?Math.abs(Math.sin(p*18))*-1.5:0);if(!moving)look=Math.sin((tf-acc)*7)*3;break}acc+=d;x=ROUTE[i][0];y=ROUTE[i][1]}
    const held=crabHit&&now-crabHit<1300;if(held){x=crab.x;y=crab.y;moving=false}else if(crabHit&&now-crabHit>=1300){crabHit=0}
    if(moving&&(!prints.length||Math.abs(prints[prints.length-1].x-x)>14))prints.push({x,y:y+6,t:tf});
    for(const pr of prints){const a=1-(tf-pr.t)/2.2;if(a<=0)continue;c.fillStyle=`rgba(70,45,35,${(.22*a).toFixed(3)})`;for(const [dx,dy] of [[-8,-2],[-3,3],[4,-1],[9,3]]){c.beginPath();c.arc(pr.x+dx,pr.y+dy,1.6,0,7);c.fill()}}
    crab.x=x;crab.y=y;crab.moving=moving;if(tf>2.6&&x>-60&&x<980)obgCrab(c,x,y,1.15,tt,moving,look,held);
    if(held){const a=Math.min(1,(now-crabHit)/150);c.save();c.globalAlpha=a;c.fillStyle='#fff8ea';c.beginPath();c.roundRect?c.roundRect(x-34,y-78,68,34,14):c.rect(x-34,y-78,68,34);c.fill();c.beginPath();c.moveTo(x-6,y-45);c.lineTo(x+2,y-34);c.lineTo(x+8,y-45);c.fill();c.fillStyle='#e8562b';c.font='700 22px Fredoka, sans-serif';c.textAlign='center';c.fillText('831!',x,y-54);c.restore()}}
   // the emblem: sun rises, waves sweep in, the name settles
   if(!RM){const ga=obgSmooth(tf/1.4)*.22;const gg=c.createRadialGradient(462,420,20,462,420,330);gg.addColorStop(0,`rgba(255,150,70,${ga.toFixed(3)})`);gg.addColorStop(1,'rgba(255,120,60,0)');c.fillStyle=gg;c.fillRect(120,90,700,660)}
   const sp=RM?obgSmooth(t/.8):obgEase((tf-1.05)/1.05);
   if(sp>0){c.save();const cy=365+(1-sp)*80;const halo=c.createRadialGradient(462,cy,140,462,cy,320);halo.addColorStop(0,`rgba(255,150,50,${(.42*sp).toFixed(3)})`);halo.addColorStop(1,'rgba(255,110,40,0)');c.fillStyle=halo;c.fillRect(462-330,cy-330,660,660);
    const wpp=RM?obgSmooth(t/.8):obgEase((tf-1.3)/.85);const front=220+510*wpp;const yc=x=>{const P=OBG_W1;if(x<=P[0][0])return P[0][1];for(let i=1;i<P.length;i++)if(x<=P[i][0]){const u=(x-P[i-1][0])/(P[i][0]-P[i-1][0]);return P[i-1][1]+(P[i][1]-P[i-1][1])*u}return P[P.length-1][1]};c.beginPath();c.moveTo(200,40);c.lineTo(820,40);c.lineTo(820,600);c.lineTo(front,600);for(let x=front;x>=200;x-=8)c.lineTo(x,yc(x)+6);c.closePath();c.clip();const sg=c.createLinearGradient(0,cy-152,0,cy+152);sg.addColorStop(0,'#ffc441');sg.addColorStop(.5,'#ff8a24');sg.addColorStop(1,'#f0431a');c.globalAlpha=sp;c.fillStyle=sg;c.beginPath();c.arc(462,cy,152,0,7);c.fill();
    c.globalCompositeOperation='lighter';const sh=c.createRadialGradient(420,cy-70,10,430,cy-60,150);sh.addColorStop(0,'rgba(255,240,180,.35)');sh.addColorStop(1,'rgba(255,240,180,0)');c.fillStyle=sh;c.beginPath();c.arc(462,cy,152,0,7);c.fill();c.restore()}
   const wp=RM?obgSmooth(t/.8):obgEase((tf-1.3)/.85);
   if(wp>0){c.save();c.beginPath();c.rect(220,380,10+(500)*wp,170);c.clip();const wg=c.createLinearGradient(230,0,710,0);wg.addColorStop(0,'#19c2ca');wg.addColorStop(.45,'#3bf0e6');wg.addColorStop(1,'#14adc0');c.fillStyle=wg;c.shadowColor='rgba(50,235,225,.55)';c.shadowBlur=14*dpr*s*2;obgRibbon(c,OBG_W1,16);c.fill();obgRibbon(c,OBG_W2,9.5);c.fill();c.restore()}
   if(!chimed&&(RM?t>.5:tf>2.35)){chimed=true;if(snd)snd.chime()}
   // ORANGE BEACH
   const T1='ORANGE BEACH';c.save();c.font=`600 100px ${OBG_FF}`;const ws=[...T1].map(ch=>c.measureText(ch).width);const gap=3;const tw=ws.reduce((a,b)=>a+b,0)+gap*(T1.length-1);const fs=100*766/tw;c.font=`600 ${fs.toFixed(1)}px ${OBG_FF}`;
   const shine=RM?-1:(tf-3.55)/.8;const grad=c.createLinearGradient(80,520,880,640);const sx=Math.max(0,Math.min(1,shine));grad.addColorStop(0,'#fbf0d6');if(shine>0&&shine<1){grad.addColorStop(Math.max(0,sx-.08),'#fbf0d6');grad.addColorStop(sx,'#ffffff');grad.addColorStop(Math.min(1,sx+.08),'#fbf0d6')}grad.addColorStop(1,'#f6e8c8');
   c.fillStyle=grad;c.textBaseline='alphabetic';c.shadowColor='rgba(20,8,30,.45)';c.shadowBlur=10*dpr*s;c.shadowOffsetY=3*dpr*s;
   let x=471-(tw*fs/100)/2;for(let i=0;i<T1.length;i++){const w=ws[i]*fs/100;const p=RM?obgSmooth((t-.3)/.7):obgEase((tf-2.25-i*.045)/.55);if(p>0&&T1[i]!==' '){c.globalAlpha=p;const spread=(1-p)*(i-5.5)*6;c.fillText(T1[i],x+spread,612+(1-p)*16)}x+=w+gap*fs/100}
   // G A M E S
   c.font=`600 ${(fs*.6).toFixed(1)}px ${OBG_FF}`;c.textAlign='center';[...'GAMES'].forEach((ch,i)=>{const p=RM?obgSmooth((t-.5)/.7):obgEase((tf-2.95-i*.07)/.5);if(p<=0)return;c.globalAlpha=p;c.fillText(ch,252+i*111.5,682+(1-p)*10)});c.restore();
   c.setTransform(dpr,0,0,dpr,0,0);
   // vignette and the fade up from black
   const vg=c.createRadialGradient(W/2,H*.45,Math.min(W,H)*.35,W/2,H*.5,Math.max(W,H)*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.45)');c.fillStyle=vg;c.fillRect(0,0,W,H);
   const fb=RM?1-obgSmooth(t/.5):1-obgSmooth(tf/.9);if(fb>0){c.fillStyle=`rgba(0,0,0,${fb.toFixed(3)})`;c.fillRect(0,0,W,H)}
   const out=RM?0:obgSmooth((tf-(END-.35))/.35);if(out>0){c.fillStyle=`rgba(255,236,205,${(out*.35).toFixed(3)})`;c.fillRect(0,0,W,H)}
   lastFrame=now}
  obgFont().then(()=>{raf=requestAnimationFrame(draw)});
  OBG_RUN_END=()=>finish(true);
 });
 return OBG_RUN}
let OBG_RUN_END=null;
addEggs({ghostcrab:{t:'The Ghost Crab',c:'He scurried across the Orange Beach sand and stopped just long enough to say 831.'}});
/* Orange Beach Games branding on the title screen */
{const _t=title;title=function(){_t.apply(this,arguments);try{const sv=$('stage');if(sv&&!sv.querySelector('#obgTag'))sv.insertAdjacentHTML('beforeend',`<g id="obgTag" opacity=".85"><circle cx="138" cy="469" r="5" fill="#ff8a24"/><path d="M130 471q8-4 16-1" stroke="#3bf0e6" stroke-width="2" fill="none" stroke-linecap="round"/><text x="150" y="472" font-size="8.5" letter-spacing="1.6" fill="#fbf0d6" font-family="Fredoka, sans-serif" font-weight="600">ORANGE BEACH GAMES</text></g>`)}catch(e){}}}
