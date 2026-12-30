/* ================= FML ENGINE: reusable systems extracted from The Black Flamingo =================
   ENG.ease / ENG.spring · ENG.Rig (animated Will & Kat) · ENG.Light (lighting layer) · ENG.FX (particles)
   ENG.Audio (synth SFX, ambience, layered adaptive music) · ENG.Dialog (cinematic dialogue) · ENG.Cam · ENG.Grid */
const ENG={};
ENG.ease={out:t=>1-Math.pow(1-t,3),inOut:t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,back:t=>{const c=1.7;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)},elastic:t=>t===0||t===1?t:Math.pow(2,-10*t)*Math.sin((t*10-.75)*2.094)+1};
ENG.lerp=(a,b,t)=>a+(b-a)*t;ENG.clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
ENG.spring=(s,target,dt,k=120,d=14)=>{s.v=(s.v||0)+((target-s.x)*k-s.v*d)*dt;s.x+=s.v*dt;return s.x};
ENG.reduced=()=>!!(S.access&&S.access.motion);
/* ---------- character rig: procedural, fully animated Will & Kat in the house style ---------- */
ENG.Rig=(function(){const SK={kat:'#f5cbb0',will:'#f2c3a0'};
 function limb(c,x1,y1,a1,l1,a2,l2,w,col,endCol,endR){c.save();c.translate(x1,y1);c.rotate(a1);c.fillStyle=col;rr(c,-w/2,0,w,l1+w*.3,w/2);c.fill();c.translate(0,l1);c.rotate(a2);rr(c,-w/2,0,w,l2+w*.2,w/2);c.fill();if(endCol){c.fillStyle=endCol;c.beginPath();c.ellipse(0,l2+endR*.6,endR*1.1,endR*.75,0,0,7);c.fill()}c.restore()}
 function pose(p){const t=p.t||0,d=p.dance||'',w=p.walk||0,ph=p.phase||0;const o={hip:-16,bodyY:0,lean:0,la1:.12,la2:-.2,ra1:-.12,ra2:-.2,ll1:0,ll2:0,rl1:0,rl2:0,head:0,sx:1,squash:1,skirt:0};
  if(w>0){const s=Math.sin(ph),k=Math.cos(ph);o.ll1=s*.55*w;o.rl1=-s*.55*w;o.ll2=Math.max(0,-k)*.6*w;o.rl2=Math.max(0,k)*.6*w;o.la1=-s*.5*w+.1;o.ra1=s*.5*w-.1;o.bodyY=-Math.abs(Math.cos(ph))*3*w;o.lean=.06*w;o.skirt=s*.12*w}
  if(p.push){o.la1=-1.3;o.ra1=-1.25;o.la2=-.1;o.ra2=-.1;o.lean=.25}
  if(p.carry==='tray'){o.ra1=-1.6;o.ra2=-1.4}
  if(p.crouch){o.bodyY+=6;o.ll2=.9;o.rl2=.9;o.ll1=-.4;o.rl1=-.4;o.lean=.15}
  if(d==='swing'){const b=Math.sin(t*9);o.bodyY=-Math.abs(b)*6;o.la1=-2.4+Math.sin(t*9)*.5;o.ra1=.4+Math.sin(t*9+3)*.6;o.la2=-.6;o.ra2=-1;o.ll1=Math.max(0,b)*.9;o.ll2=Math.max(0,b)*.8;o.rl1=-Math.max(0,-b)*.5;o.head=Math.sin(t*4.5)*.12;o.lean=Math.sin(t*4.5)*.1}
  if(d==='charleston'){const b=Math.sin(t*10);o.ll1=b*.6;o.rl1=-b*.6;o.ll2=.4+b*.3;o.rl2=.4-b*.3;o.la1=-b*1.2;o.ra1=b*1.2;o.la2=-.8;o.ra2=-.8;o.bodyY=-Math.abs(b)*4;o.head=b*.1}
  if(d==='spin'){o.sx=Math.cos(t*8);o.la1=-1.5;o.ra1=1.5;o.bodyY=-4;o.skirt=Math.sin(t*16)*.25}
  if(d==='pose'){o.la1=-2.6;o.ra1=.9;o.la2=-.2;o.rl1=.35;o.lean=-.12;o.head=-.15}
  if(d==='lead'){const b=Math.sin(t*6);o.ra1=-2.7;o.ra2=-.2;o.la1=-1.1;o.la2=-.9;o.bodyY=-Math.abs(b)*3;o.ll1=b*.35;o.rl1=-b*.35;o.lean=-.05}
  if(d==='twirl'){o.sx=Math.cos(t*7);o.ra1=-2.9;o.ra2=0;o.la1=.6;o.skirt=Math.sin(t*14)*.3;o.bodyY=-3}
  if(d==='dip-lead'){o.lean=.35;o.ra1=-1.2;o.la1=-1;o.ll1=.5;o.ll2=.6;o.bodyY=5}
  if(d==='dip-follow'){o.lean=-.9;o.la1=-2.6;o.ra1=-1.2;o.rl1=.9;o.rl2=.5;o.ll1=-.2;o.head=-.3;o.bodyY=8}
  if(d==='hold'){o.la1=-1.5;o.ra1=-1.45;o.la2=-.4;o.ra2=-.4;o.lean=.32;o.bodyY=2+Math.sin(t*20)*.6;o.crouchy=1}
  if(d==='pick'){o.ra1=-1.2;o.ra2=-.9+Math.sin(t*16)*.15;o.la1=-1;o.la2=-1;o.crouch=1;o.bodyY+=5;o.ll2=.8;o.rl2=.8;o.ll1=-.3;o.rl1=-.3;o.lean=.2}
  if(d==='wave'){o.ra1=-2.6+Math.sin(t*12)*.3;o.ra2=-.4}
  if(d==='shrug'){o.la1=-.9;o.ra1=.9;o.la2=-1.6;o.ra2=1.6;o.head=.15}
  if(d==='clap'){const b=Math.sin(t*16);o.la1=-1.1-b*.2;o.ra1=-1.1+b*.2;o.la2=-1.2;o.ra2=-1.2}
  if(!ENG.reduced()&&p.idle&&!w&&!d){o.bodyY=Math.sin(t*2)*1.2}
  o.squash=p.squash||1;return o}
 function draw(c,who,x,y,scale,p){const W=who==='will';const o=pose(p);const out=W?(OUT.will[p.outfit]||OUT.will.tux):null;const dress=!W?(OUT.kat[p.outfit]||'#1fc8b8'):null;const skin=SK[who];
  c.save();c.translate(x,y);c.scale(scale*(p.face<0?-1:1)*o.sx,scale*o.squash);if(!p.noShadow){c.save();c.scale(1/Math.max(.2,Math.abs(o.sx)),1);c.fillStyle='rgba(0,0,0,.28)';c.beginPath();c.ellipse(0,1,22,5,0,0,7);c.fill();c.restore()}
  c.translate(0,o.bodyY);c.rotate(o.lean);
  const legCol=W?out.pants:skin,shoe=W?'#151515':(p.outfit==='gold'?'#c98a00':'#2b1a3d');
  if(!W){c.fillStyle='#3b2019';c.beginPath();c.moveTo(-29,-66);c.quadraticCurveTo(-36,-36,-25,-18);c.quadraticCurveTo(-14,-14,-11,-32);c.lineTo(11,-32);c.quadraticCurveTo(14,-14,25,-18);c.quadraticCurveTo(36,-36,29,-66);c.closePath();c.fill()}
  limb(c,4,o.hip,o.rl1,9,o.rl2,8,W?8:6,legCol,shoe,4.5);
  limb(c,(W?17:13),-42,o.ra1+.1,13,o.ra2,12,W?7.5:6.5,W?out.coat:skin,skin,3.6);
  if(W){c.fillStyle=out.coat;c.beginPath();c.moveTo(-19,-14);c.quadraticCurveTo(-21,-40,-12,-45);c.lineTo(12,-45);c.quadraticCurveTo(21,-40,19,-14);c.closePath();c.fill();c.fillStyle=out.shirt;c.beginPath();c.moveTo(-6,-45);c.lineTo(0,-31);c.lineTo(6,-45);c.fill();c.fillStyle=out.lapel;c.beginPath();c.moveTo(-6,-45);c.lineTo(-10,-34);c.lineTo(-3,-38);c.fill();c.beginPath();c.moveTo(6,-45);c.lineTo(10,-34);c.lineTo(3,-38);c.fill();if(out.tie){c.fillStyle=out.tie;c.beginPath();c.moveTo(-5,-43);c.lineTo(0,-40);c.lineTo(5,-43);c.lineTo(5,-38);c.lineTo(0,-41);c.lineTo(-5,-38);c.fill()}if(out.sparkle){c.fillStyle='#fff8d0';[[-12,-30],[10,-24],[-6,-20]].forEach(([a,b])=>{c.beginPath();c.arc(a,b,1.5,0,7);c.fill()})}c.fillStyle='rgba(0,0,0,.18)';c.fillRect(-19,-16,38,3)}
  else{const sk=o.skirt*20;c.fillStyle=dress;c.beginPath();c.moveTo(-12,-45);c.quadraticCurveTo(-16-sk*.3,-26,-26-sk,-2);c.quadraticCurveTo(0,5,26-sk,-2);c.quadraticCurveTo(16-sk*.3,-26,12,-45);c.closePath();c.fill();c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=2;c.beginPath();c.moveTo(-12,-45);c.quadraticCurveTo(0,-38,12,-45);c.stroke();c.strokeStyle='rgba(0,0,0,.12)';c.beginPath();c.moveTo(-5,-30);c.lineTo(-10-sk*.5,-4);c.moveTo(5,-30);c.lineTo(8-sk*.5,-4);c.stroke();c.strokeStyle='#fff6c8';c.lineWidth=1.6;c.beginPath();c.moveTo(-7,-44);c.quadraticCurveTo(0,-38,7,-44);c.stroke()}
  limb(c,-4,o.hip,o.ll1,9,o.ll2,8,W?8:6,legCol,shoe,4.5);
  if(p.carry==='tray'){c.save();c.translate(18,-70);c.fillStyle='#c9ccd4';c.beginPath();c.ellipse(0,0,15,4,0,0,7);c.fill();c.fillStyle='rgba(255,230,150,.9)';c.fillRect(-8,-12,4,11);c.fillRect(2,-12,4,11);c.restore()}
  const raisedL=o.la1<-1.9;if(!raisedL)limb(c,-(W?17:13),-42,o.la1-.1,13,o.la2,12,W?7.5:6.5,W?out.coat:skin,skin,3.6);
  c.save();c.translate(0,-65);c.rotate(o.head);
  if(W){c.fillStyle='#e9b593';c.beginPath();c.arc(-26,2,6,0,7);c.arc(26,2,6,0,7);c.fill()}
  c.fillStyle=skin;c.beginPath();c.arc(0,0,W?27:26,0,7);c.fill();
  if(W){c.fillStyle='#7d6e62';c.beginPath();c.moveTo(-27,-5);c.quadraticCurveTo(-28,-32,0,-32);c.quadraticCurveTo(28,-32,27,-5);c.quadraticCurveTo(22,-20,2,-21);c.quadraticCurveTo(-17,-20,-27,-5);c.fill();c.strokeStyle='#c4b8ac';c.lineWidth=1.4;c.beginPath();c.moveTo(-18,-21);c.quadraticCurveTo(-10,-25,0,-24);c.stroke()}
  else{c.fillStyle='#3b2019';c.beginPath();c.moveTo(-27,1);c.quadraticCurveTo(-29,-32,0,-32);c.quadraticCurveTo(28,-32,27,1);c.quadraticCurveTo(24,-19,6,-22);c.quadraticCurveTo(-8,-15,-27,1);c.fill();c.strokeStyle='#b97a45';c.lineWidth=2.2;c.beginPath();c.moveTo(6,-22);c.quadraticCurveTo(16,-18,22,-6);c.stroke()}
  const gl=W?['#1d4fd1','#111']:['#2fd6c8','#0f8c84'];c.strokeStyle=gl[1];c.lineWidth=2.6;c.beginPath();c.moveTo(-25,-20);c.quadraticCurveTo(0,-35,25,-20);c.stroke();c.fillStyle=gl[0];c.lineWidth=2;[-11,11].forEach(ex=>{c.beginPath();c.ellipse(ex,W?-25:-27,10,5.5,0,0,7);c.fill();c.stroke()});
  const blink=p.blink||((p.t||0)%3.7<.13);const ex=p.expr||'smile';
  c.fillStyle='#2b1a12';if(blink||ex==='happy'){c.strokeStyle='#2b1a12';c.lineWidth=2.2;[-9,9].forEach(e=>{c.beginPath();c.arc(e,0,3.2,Math.PI*1.1,Math.PI*1.9);c.stroke()})}else{const ey=ex==='surprised'?5:4;[-9,9].forEach(e=>{c.beginPath();c.ellipse(e,0,3.4,ey,0,0,7);c.fill()});c.fillStyle='#fff';[-8,10].forEach(e=>{c.beginPath();c.arc(e,-1.5,1.1,0,7);c.fill()})}
  c.strokeStyle=W?'#5b4a40':'#3b2019';c.lineWidth=2.2;c.lineCap='round';const br=ex==='focused'?2:ex==='surprised'?-3:0;c.beginPath();c.moveTo(-14,-9+br);c.lineTo(-6,-10-(ex==='focused'?-1:0));c.moveTo(6,-10-(ex==='focused'?-1:0));c.lineTo(14,-9+br);c.stroke();
  c.fillStyle='rgba(255,120,140,.35)';c.beginPath();c.arc(-16,9,4,0,7);c.arc(16,9,4,0,7);c.fill();
  if(ex==='happy'||ex==='laugh'){c.fillStyle=W?'#8a2b2e':'#c42a5e';c.beginPath();c.moveTo(-10,10);c.quadraticCurveTo(0,24,10,10);c.closePath();c.fill()}else if(ex==='surprised'){c.fillStyle='#5a1d1d';c.beginPath();c.ellipse(0,14,4,5,0,0,7);c.fill()}else if(ex==='focused'){c.strokeStyle='#8a3b2e';c.lineWidth=2.2;c.beginPath();c.moveTo(-5,13);c.lineTo(5,13);c.stroke()}else{c.strokeStyle=W?'#8a3b2e':'#ff3f8f';c.lineWidth=2.6;c.beginPath();c.moveTo(-8,11);c.quadraticCurveTo(0,18,8,11);c.stroke()}
  if(!W){c.fillStyle='#fff';c.beginPath();c.arc(-25,9,2,0,7);c.arc(25,9,2,0,7);c.fill()}
  c.restore();if(raisedL)limb(c,-(W?17:13),-42,o.la1-.1,13,o.la2,12,W?7.5:6.5,W?out.coat:skin,skin,3.6);c.restore()}
 return {draw,pose}})();
/* ---------- lighting layer: darkness with light pools, colored glows, flicker ---------- */
ENG.Light=(function(){let cv=null,lc=null;function layer(w,h){if(!cv){cv=document.createElement('canvas')}if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;lc=cv.getContext('2d')}return lc}
 function render(c,w,h,ambient,lights,t,dpr){const L=layer(Math.max(1,Math.round(w*dpr)),Math.max(1,Math.round(h*dpr)));if(!L)return;L.setTransform(dpr,0,0,dpr,0,0);L.globalCompositeOperation='source-over';L.clearRect(0,0,w,h);L.fillStyle=ambient;L.fillRect(0,0,w,h);L.globalCompositeOperation='destination-out';
  for(const l of lights){const f=l.flicker?(.9+.1*Math.sin(t*l.flicker*7+l.x)+(Math.random()<.01?-.3:0)):1;const r=l.r*f;const g=L.createRadialGradient(l.x,l.y,0,l.x,l.y,r);g.addColorStop(0,`rgba(0,0,0,${l.a||1})`);g.addColorStop(.55,`rgba(0,0,0,${(l.a||1)*.55})`);g.addColorStop(1,'rgba(0,0,0,0)');L.fillStyle=g;L.beginPath();L.arc(l.x,l.y,r,0,7);L.fill()}
  L.globalCompositeOperation='source-over';c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(cv,0,0);c.restore();
  c.save();c.globalCompositeOperation='lighter';for(const l of lights){if(!l.col)continue;const g=c.createRadialGradient(l.x,l.y,0,l.x,l.y,l.r*.8);g.addColorStop(0,l.col);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.beginPath();c.arc(l.x,l.y,l.r*.8,0,7);c.fill()}c.restore()}
 return {render}})();
/* ---------- particles ---------- */
ENG.FX=function(){const P=[];return {list:P,emit(o){if(ENG.reduced()&&!o.keep&&P.length>40)return;P.push(Object.assign({x:0,y:0,vx:0,vy:0,g:0,life:1,t:0,r:2,col:'#fff',fade:true,spin:0,a:0,shape:'dot',drag:0},o))},
 burst(n,f){for(let i=0;i<n;i++)this.emit(f(i))},
 update(dt){for(let i=P.length-1;i>=0;i--){const p=P[i];p.t+=dt;if(p.t>=p.life){P.splice(i,1);continue}p.vy+=p.g*dt;p.vx*=1-p.drag*dt;p.vy*=1-p.drag*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.spin*dt;if(p.floor!=null&&p.y>p.floor){p.y=p.floor;p.vy*=-.35;p.vx*=.6}}},
 draw(c){for(const p of P){const k=1-p.t/p.life;c.globalAlpha=p.fade?Math.max(0,k):1;c.fillStyle=p.col;if(p.shape==='rect'){c.save();c.translate(p.x,p.y);c.rotate(p.a);c.fillRect(-p.r,-p.r*.5,p.r*2,p.r);c.restore()}else if(p.shape==='star'){c.save();c.translate(p.x,p.y);c.rotate(p.a);c.beginPath();for(let i=0;i<8;i++){const rr2=i%2?p.r*.4:p.r;c.lineTo(Math.cos(i*Math.PI/4)*rr2,Math.sin(i*Math.PI/4)*rr2)}c.fill();c.restore()}else if(p.shape==='line'){c.strokeStyle=p.col;c.lineWidth=p.w||1;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.vx*.03,p.y-p.vy*.03);c.stroke()}else if(p.shape==='note'){c.font=`700 ${p.r*3}px Fredoka,sans-serif`;c.fillText('♪',p.x,p.y)}else{c.beginPath();c.arc(p.x,p.y,p.r*(p.grow?(1+p.t*p.grow):1),0,7);c.fill()}}c.globalAlpha=1}}};
/* ---------- audio: synthesized SFX, ambience beds, adaptive layered music ---------- */
ENG.Audio=(function(){let noiseBuf=null;const amb={};let song=null;
 function A(){if(TEST||!S.sfx)return null;return ac()}
 function noise(a){if(!noiseBuf){noiseBuf=a.createBuffer(1,a.sampleRate*2,a.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}return noiseBuf}
 function nz(dur,freq,q,vol,type='bandpass',at=0,bus){const a=A();if(!a)return;const t=a.currentTime+at;const s=a.createBufferSource();s.buffer=noise(a);const f=a.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=q;const g=a.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f).connect(g).connect(bus||sfxBus()||master);s.start(t,Math.random());s.stop(t+dur+.05)}
 const S2={step:(soft)=>nz(.06,soft?1800:1200,1.2,soft?.05:.09),click:()=>{nz(.03,3800,4,.25);tone&&tone(2400,.03,'square',.03)},tumbler:()=>{nz(.05,2600,6,.22);tone(1800,.05,'triangle',.05)},clunk:()=>{tone(90,.25,'sine',.25,0,50);nz(.15,400,1,.2)},
  roll:(v)=>nz(.18,300+v*200,.7,.05+v*.05,'lowpass'),clink:()=>{tone(2093,.25,'sine',.05);tone(2637,.3,'sine',.04,.03)},crash:()=>{nz(.5,1800,.6,.35);[0,.06,.13].forEach((d,i)=>tone(1800+i*400,.25,'triangle',.06,d))},
  whoosh:()=>nz(.35,700,.8,.12,'bandpass'),sting:()=>{[0,3,6].forEach((n,i)=>tone(196*Math.pow(2,n/12),.5,'sawtooth',.05,i*.02))},alert:()=>{tone(880,.12,'square',.07);tone(660,.2,'square',.07,.13)},
  hmm:()=>{tone(300,.25,'triangle',.05,0,260)},spark:()=>{nz(.08,5000,2,.18)},door:()=>{nz(.4,500,.8,.15,'lowpass');tone(120,.3,'sine',.12,0,90)},kiss:()=>tone(1500,.08,'sine',.05,0,2200),
  cheer:()=>{for(let i=0;i<8;i++)nz(.25,900+Math.random()*900,2,.05,'bandpass',i*.03)},heart:()=>{tone(523,.15,'sine',.06);tone(659,.2,'sine',.06,.12);tone(784,.3,'sine',.06,.24)}};
 function ambience(kind,on){const a=(TEST||!S.sfx)?null:ac();if(!a){return}if(amb[kind]&&!on){try{amb[kind].g.gain.setTargetAtTime(0,a.currentTime,.4);const s=amb[kind].s;setTimeout(()=>{try{s.stop()}catch(e){}},1500)}catch(e){}delete amb[kind];return}if(!on||amb[kind])return;
  const s=a.createBufferSource();s.buffer=noise(a);s.loop=true;const f=a.createBiquadFilter();const g=a.createGain();g.gain.value=0;
  if(kind==='rain'){f.type='highpass';f.frequency.value=1200;g.gain.setTargetAtTime(.05,a.currentTime,1)}else if(kind==='crowd'){f.type='bandpass';f.frequency.value=700;f.Q.value=.6;g.gain.setTargetAtTime(.035,a.currentTime,1);const lfo=a.createOscillator();const lg=a.createGain();lfo.frequency.value=.3;lg.gain.value=.015;lfo.connect(lg).connect(g.gain);lfo.start()}else{f.type='lowpass';f.frequency.value=180;g.gain.setTargetAtTime(.06,a.currentTime,1)}
  s.connect(f).connect(g).connect(sfxBus()||master);s.start();amb[kind]={s,g}}
 function stopAll(){Object.keys(amb).forEach(k=>ambience(k,false));stopSong()}
 /* original music: a noir swing in D minor, generated from chord tones with a fixed seeded motif; layers fade in with intensity */
 const NOTE=n=>440*Math.pow(2,(n-69)/12);
 const SONGS={noir:{bpm:108,prog:[[50,53,57,60],[43,47,50,53],[48,52,55,59],[45,49,52,55]],motif:[0,2,3,2,-1,0,3,5,4,2,0,-2]},ballroom:{bpm:132,prog:[[50,53,57,60],[55,59,62,65],[48,52,55,59],[45,49,52,57]],motif:[0,4,5,4,2,0,2,4,7,5,4,2]},vault:{bpm:84,prog:[[50,53,57],[46,50,53],[48,51,55],[45,49,52]],motif:[0,1,3,1,0,-2,0,3]}};
 function stopSong(){if(song){clearInterval(song.timer);song=null}}
 function playSong(name){if(song&&song.name===name)return;stopSong();if(TEST||!S.music)return;const a=ac();if(!a)return;const Sg=SONGS[name];const beat=60/Sg.bpm;const bus=a.createGain();bus.gain.value=.5*((S.vol&&S.vol.music!=null)?S.vol.music:1);bus.connect(master);MUSICBUS=bus;
  song={name,step:0,intensity:0,bus,timer:null};let next=a.currentTime+.1;
  const sched=()=>{if(!song)return;while(next<a.currentTime+.25){const st=song.step,bar=Math.floor(st/8)%Sg.prog.length,i=st%8;const ch=Sg.prog[bar];const sw=i%2?beat*.17:0;const at=next+sw-a.currentTime;const I=song.intensity;
    if(i%2===0)tone(NOTE(ch[(i/2)%ch.length]-12),beat*.9,'triangle',.07,at,null,bus);
    if(i===0||i===5){ch.slice(1).forEach((n,j)=>tone(NOTE(n),beat*1.4,'sine',.018,at+j*.01,null,bus))}
    if(i%2===1){const ctx=a;const s=ctx.createBufferSource();s.buffer=noise(ctx);const f=ctx.createBiquadFilter();f.type='highpass';f.frequency.value=7000;const g=ctx.createGain();const t0=ctx.currentTime+at;g.gain.setValueAtTime(.03,t0);g.gain.exponentialRampToValueAtTime(.0001,t0+.06);s.connect(f).connect(g).connect(bus);s.start(t0);s.stop(t0+.08)}
    if(I>=1||name==='ballroom'){const m=Sg.motif[(st+bar*3)%Sg.motif.length];if(i%2===0||I>=2){const deg=[0,2,3,5,7,8,10][(m%7+7)%7]+12*Math.floor(m/7);tone(NOTE(62+deg),beat*.45,'sawtooth',I>=2?.02:.014,at,null,bus)}}
    if(I>=2&&i%4===0)tone(NOTE(ch[0]+24),beat*2,'square',.008,at,null,bus);
    song.step++;next+=beat/2}};song.timer=setInterval(sched,60);sched()}
 function intensity(v){if(song)song.intensity=v}
 return {sfx:S2,ambience,stopAll,playSong,stopSong,intensity}})();
/* ---------- cinematic dialogue: portraits, typewriter text, choices ---------- */
ENG.Dialog=(function(){let el=null;function ensure(){if(el)return el;el=document.createElement('div');el.id='engDlg';el.innerHTML='<div class="dbox"><canvas class="dp" width="96" height="96"></canvas><div class="dt"><b class="dn"></b><div class="dx"></div><div class="dc"></div><div class="dmore">Tap to continue</div></div></div>';$('stageWrap').appendChild(el);
  const st=document.createElement('style');st.textContent=`#engDlg{position:absolute;left:0;right:0;bottom:0;z-index:25;display:none;padding:8px}#engDlg.on{display:block}#engDlg .dbox{display:flex;gap:10px;background:linear-gradient(180deg,rgba(28,14,38,.96),rgba(18,8,24,.98));border:2px solid #c9a24a;border-radius:16px;padding:10px;box-shadow:0 8px 30px rgba(0,0,0,.5);color:#fff;font:600 16px/1.3 Fredoka,sans-serif}#engDlg .dp{width:72px;height:72px;border-radius:12px;background:radial-gradient(#3d1d44,#1a0b20);flex:none;border:2px solid #c9a24a}#engDlg .dn{color:#ffc23c;font-size:13px;letter-spacing:.04em;text-transform:uppercase}#engDlg .dx{min-height:42px;margin-top:2px}#engDlg .dc{display:flex;flex-direction:column;gap:6px;margin-top:6px}#engDlg .dc button{text-align:left;border:2px solid #c9a24a;background:#2b1430;color:#fff;border-radius:12px;padding:9px 10px;font:600 15px Fredoka,sans-serif}#engDlg .dc button:active{background:#4a2450}#engDlg .dmore{font-size:11px;opacity:.6;text-align:right}`;document.head.appendChild(st);return el}
 function portrait(cv,who){const c=cv.getContext('2d');if(!c)return;c.clearRect(0,0,96,96);if(who==='kat'||who==='will'){ENG.Rig.draw(c,who,48,150,1.25,{t:performance.now()/1000,outfit:who==='will'?(S.outfit.will||'tux'):(S.outfit.kat||'turquoise'),expr:'smile',noShadow:1})}else if(typeof who==='function')who(c)}
 function say(name,text,opts={}){return new Promise(res=>{const e=ensure();e.classList.add('on');e.querySelector('.dn').textContent=name;portrait(e.querySelector('.dp'),opts.who);const dx=e.querySelector('.dx'),dc=e.querySelector('.dc'),more=e.querySelector('.dmore');dc.innerHTML='';let i=0,done=false;const choices=opts.choices;
  const full=()=>{done=true;dx.textContent=text;if(choices){more.style.display='none';dc.innerHTML=choices.map((c,k)=>`<button data-k="${k}">${esc(c)}</button>`).join('');dc.querySelectorAll('button').forEach(b=>b.onclick=ev=>{ev.stopPropagation();close();res(+b.dataset.k)})}else more.style.display='block'};
  const close=()=>{e.classList.remove('on');e.onclick=null};
  if(TEST||ENG.reduced()){full()}else{more.style.display='none';const tick=()=>{if(done)return;i+=2;dx.textContent=text.slice(0,i);if(i%6===0&&S.sfx)tone(880+Math.random()*120,.02,'square',.012);if(i>=text.length)full();else setTimeout(tick,16)};tick()}
  e.onclick=()=>{if(!done){full();return}if(!choices){close();res(-1)}}})}
 function open(){return el&&el.classList.contains('on')}function hide(){if(el)el.classList.remove('on')}
 return {say,open,hide}})();
/* ---------- camera ---------- */
ENG.Cam=function(){return {x:0,y:0,z:1,tx:0,ty:0,tz:1,shake:0,letter:0,tletter:0,update(dt){const k=Math.min(1,dt*4);this.x+=(this.tx-this.x)*k;this.y+=(this.ty-this.y)*k;this.z+=(this.tz-this.z)*k;this.letter+=(this.tletter-this.letter)*Math.min(1,dt*5);this.shake=Math.max(0,this.shake-dt)},apply(c,W,H){const s=this.shake>0&&!ENG.reduced()?(Math.random()-.5)*10*this.shake:0;c.translate(W/2+s,H/2+s*.6);c.scale(this.z,this.z);c.translate(-this.x,-this.y)},bars(c,W,H){if(this.letter<.01)return;const h=H*.11*this.letter;c.fillStyle='#000';c.fillRect(0,0,W,h);c.fillRect(0,H-h,W,h)}}};
/* ---------- grid helpers ---------- */
ENG.Grid={path(w,h,sx,sy,tx,ty,solid,adj){const key=(x,y)=>y*w+x;const prev=new Map([[key(sx,sy),null]]);const q=[[sx,sy]];while(q.length){const [x,y]=q.shift();if(adj?Math.abs(x-tx)+Math.abs(y-ty)===1:(x===tx&&y===ty)){const out=[];let k=key(x,y);while(k!=null&&k!==key(sx,sy)){out.unshift([k%w,Math.floor(k/w)]);k=prev.get(k)}return out}for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=w||ny>=h||prev.has(key(nx,ny))||solid(nx,ny))continue;prev.set(key(nx,ny),key(x,y));q.push([nx,ny])}}return null},
 los(x0,y0,x1,y1,blocks){const dx=x1-x0,dy=y1-y0,d=Math.hypot(dx,dy),n=Math.ceil(d*4);for(let i=1;i<n;i++){const x=Math.round(x0+dx*i/n),y=Math.round(y0+dy*i/n);if((x!==Math.round(x0)||y!==Math.round(y0))&&(x!==Math.round(x1)||y!==Math.round(y1))&&blocks(x,y))return false}return true},
 angDiff(a,b){let d=a-b;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d}};
setTimeout(()=>{if(window.FML)Object.assign(window.FML,{ENG})},0);
