/* ================= ORANGE BEACH GAMES SOUND KIT: one mixer, layered music, varied effects and ambience =================
   kitBus(name)            -> the gain node for 'music' | 'sfx' | 'amb' | 'voice', all feeding a gentle compressor
   kitSfx(name,o)          -> plays one of several recorded-style variations, never the same one twice in a row
   kitAmbience(place|null) -> a looping room sound ('cafe'), with small random events on top
   kitMusic(theme|null)    -> a theme with intro, calm and tension layers; kitMusicLayer('tension',on); kitStinger('win'|'lose')
   Every sound is made here by the game itself (synthesized), so there is nothing to license. */
let KITA=null;
function kitAudio(){const a=ac();if(!a)return null;if(KITA&&KITA.ctx===a)return KITA;
 const comp=a.createDynamicsCompressor();comp.threshold.value=-16;comp.knee.value=12;comp.ratio.value=3;comp.attack.value=.006;comp.release.value=.25;comp.connect(master);
 const bus={};['music','sfx','amb','voice'].forEach(k=>{const g=a.createGain();g.connect(comp);bus[k]=g});KITA={ctx:a,comp,bus,buf:{},last:{},pending:{}};kitLevels();return KITA}
function kitLevels(){if(!KITA)return;const v=S.vol||{};const set=(k,x)=>{try{KITA.bus[k].gain.setTargetAtTime(x,KITA.ctx.currentTime,.05)}catch(e){}};
 const mv=v.master!=null?v.master:1;set('music',S.music?(v.music!=null?v.music:1)*.8*mv:0);set('sfx',S.sfx?(v.sfx!=null?v.sfx:1)*mv:0);set('amb',S.sfx?(v.amb!=null?v.amb:.8)*.9*mv:0);set('voice',S.sfx?mv:0)}
function kitBus(k){const K=kitAudio();return K?K.bus[k]:null}
/* ---- recorded-style one-shots, rendered once offline in a few variations ---- */
const KIT_SOUNDS={
 clink:{n:4,len:.7,make(x,t0,r){[2380,3570,5180,6900].forEach((f,i)=>kitPartial(x,f*(1+r()*.04),.12/(i+1),.25+r()*.25,t0))}},
 cup:{n:4,len:.35,make(x,t0,r){kitNoiseHit(x,t0,{f:900+r()*500,q:3,dur:.06,v:.5});[1180,1890].forEach((f,i)=>kitPartial(x,f*(1+r()*.06),.08/(i+1),.12,t0))}},
 espresso:{n:3,len:1.6,make(x,t0,r){kitNoiseHit(x,t0,{f:3200,q:.7,dur:1.3,v:.22,attack:.12,type:'highpass'});for(let i=0;i<8;i++)kitNoiseHit(x,t0+.25+i*.13+r()*.05,{f:380+r()*240,q:6,dur:.07,v:.25})}},
 sizzle:{n:3,len:1.4,make(x,t0,r){kitNoiseHit(x,t0,{f:5200,q:.6,dur:1.2,v:.12,attack:.05,type:'highpass'});for(let i=0;i<26;i++)kitNoiseHit(x,t0+r()*1.2,{f:2500+r()*4000,q:2,dur:.012+r()*.02,v:.3+r()*.3})}},
 flip:{n:3,len:.5,make(x,t0,r){kitNoiseHit(x,t0,{f:700+r()*300,q:.8,dur:.18,v:.35,attack:.05});kitThump(x,t0+.2,110+r()*30,.5)}},
 ding:{n:3,len:1.4,make(x,t0,r){const f=1568*(1+r()*.01);[1,2.76,5.4].forEach((m,i)=>kitPartial(x,f*m,.16/(i*1.6+1),1.1-i*.3,t0))}},
 coin:{n:4,len:.7,make(x,t0,r){const f=1975*(1+r()*.03);kitPartial(x,f,.1,.3,t0);kitPartial(x,f*1.5,.09,.45,t0+.07);kitPartial(x,f*3,.03,.2,t0+.07)}},
 doorbell:{n:2,len:1.3,make(x,t0,r){[[1318,0],[1046,.16]].forEach(([f,d])=>{[1,2.4,3.9].forEach((m,i)=>kitPartial(x,f*m*(1+r()*.005),.09/(i+1),.8,t0+d))})}},
 happy:{n:3,len:.9,make(x,t0,r){const base=[523,659,784][Math.floor(r()*3)];[0,4,7,12].forEach((s,i)=>kitPartial(x,base*Math.pow(2,s/12),.07,.35,t0+i*.06))}},
 sad:{n:2,len:.8,make(x,t0,r){[392,349,311].forEach((f,i)=>kitPartial(x,f*(1+r()*.01),.07,.3,t0+i*.13,'triangle'))}},
 tap:{n:5,len:.15,make(x,t0,r){kitNoiseHit(x,t0,{f:1800+r()*900,q:4,dur:.03,v:.45});kitPartial(x,700+r()*200,.05,.05,t0)}},
 oops:{n:3,len:.5,make(x,t0,r){kitThump(x,t0,190+r()*30,.35);kitPartial(x,300,.06,.25,t0+.05,'triangle')}},
 smoke:{n:2,len:1,make(x,t0,r){kitNoiseHit(x,t0,{f:500,q:.5,dur:.8,v:.3,attack:.1,type:'lowpass'})}},
 bubbles:{n:4,len:.6,make(x,t0,r){for(let i=0;i<5;i++){const t=t0+r()*.4,f=500+r()*900;const o=x.createOscillator(),g=x.createGain();o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*2.2,t+.05);g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.0001,t+.06);o.connect(g).connect(x.destination);o.start(t);o.stop(t+.07)}}},
 sonar:{n:2,len:2,make(x,t0,r){kitPartial(x,1180*(1+r()*.01),.12,1.6,t0);kitPartial(x,2360,.03,.8,t0)}},
 crash:{n:3,len:1.2,make(x,t0,r){kitThump(x,t0,70+r()*20,.8);kitNoiseHit(x,t0,{f:900+r()*400,q:.8,dur:.6,v:.5,type:'lowpass'});[310,470,620].forEach((f,i)=>kitPartial(x,f*(1+r()*.05),.05,.7,t0+.02,'square'))}},
 chime:{n:3,len:1.4,make(x,t0,r){[0,4,7,11,12].forEach((st,i)=>kitPartial(x,880*Math.pow(2,st/12)*(1+r()*.003),.06,.9,t0+i*.07))}},
 thud:{n:3,len:.4,make(x,t0,r){kitThump(x,t0,95+r()*25,.6);kitNoiseHit(x,t0,{f:300,q:.7,dur:.12,v:.25,type:'lowpass'})}},
 slide:{n:4,len:.7,make(x,t0,r){kitNoiseHit(x,t0,{f:1400+r()*600,q:1.2,dur:.55,v:.18,attack:.04})}},
 whoosh:{n:4,len:.6,make(x,t0,r){const n=x.createBufferSource();n.buffer=kitNoiseBuf(x);const f=x.createBiquadFilter();f.type='bandpass';f.Q.value=1.5;f.frequency.setValueAtTime(400,t0);f.frequency.exponentialRampToValueAtTime(2600+r()*800,t0+.25);const g=x.createGain();g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(.3,t0+.12);g.gain.exponentialRampToValueAtTime(.0001,t0+.45);n.connect(f).connect(g).connect(x.destination);n.start(t0);n.stop(t0+.5)}},
 thwack:{n:4,len:.5,make(x,t0,r){kitNoiseHit(x,t0,{f:1800+r()*600,q:2,dur:.05,v:.6});kitThump(x,t0,160+r()*40,.4)}},
 cheer:{n:2,len:2.2,make(x,t0,r){for(let k=0;k<10;k++)kitNoiseHit(x,t0+r()*.4,{f:700+r()*1500,q:2.5,dur:1.2+r()*.6,v:.06,attack:.2})}},
 honk:{n:4,len:.6,make(x,t0,r){const f=330+r()*80;[1,1.5].forEach((m,i)=>{const o=x.createOscillator(),fl=x.createBiquadFilter(),g=x.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f*m,t0);o.frequency.exponentialRampToValueAtTime(f*m*.85,t0+.3);fl.type='bandpass';fl.frequency.value=900;fl.Q.value=3;g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(.18/(i+1),t0+.02);g.gain.exponentialRampToValueAtTime(.0001,t0+.35);o.connect(fl).connect(g).connect(x.destination);o.start(t0);o.stop(t0+.4)})}},
 splash:{n:3,len:.9,make(x,t0,r){kitNoiseHit(x,t0,{f:1200+r()*600,q:.7,dur:.5,v:.4,attack:.01});for(let i=0;i<8;i++)kitNoiseHit(x,t0+.05+r()*.4,{f:2500+r()*2500,q:3,dur:.03,v:.15})}},
 shutter:{n:2,len:.3,make(x,t0,r){kitNoiseHit(x,t0,{f:3000,q:2,dur:.02,v:.5});kitNoiseHit(x,t0+.06,{f:2200,q:2,dur:.03,v:.4})}},
 pour:{n:3,len:1.4,make(x,t0,r){for(let i=0;i<30;i++){const t=t0+i*.04,f=500+i*18+r()*120;kitPartial(x,f,.03,.05,t)}kitNoiseHit(x,t0,{f:900,q:.6,dur:1.1,v:.08,attack:.1})}},
 creamy:{n:3,len:1,make(x,t0,r){kitNoiseHit(x,t0,{f:250,q:.6,dur:.8,v:.25,attack:.08,type:'lowpass'});kitPartial(x,140+r()*20,.05,.7,t0,'sawtooth')}},
};
function kitRng(seed){let s=seed>>>0||1;return ()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
function kitPartial(x,f,v,dur,t0,type){const o=x.createOscillator(),g=x.createGain();o.type=type||'sine';o.frequency.value=f;g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(v,t0+.004);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);o.connect(g).connect(x.destination);o.start(t0);o.stop(t0+dur+.02)}
function kitNoiseBuf(x){if(x.__nb)return x.__nb;const b=x.createBuffer(1,x.sampleRate*2,x.sampleRate);const d=b.getChannelData(0);let s=12345;for(let i=0;i<d.length;i++){s=(s*1103515245+12345)>>>0;d[i]=(s/4294967296)*2-1}x.__nb=b;return b}
function kitNoiseHit(x,t0,o){const n=x.createBufferSource();n.buffer=kitNoiseBuf(x);const f=x.createBiquadFilter();f.type=o.type||'bandpass';f.frequency.value=o.f;f.Q.value=o.q||1;const g=x.createGain();const at=o.attack||.003;g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(o.v,t0+at);g.gain.exponentialRampToValueAtTime(.0001,t0+at+o.dur);n.connect(f).connect(g).connect(x.destination);n.start(t0,Math.random()*1.5);n.stop(t0+at+o.dur+.02)}
function kitThump(x,t0,f,v){const o=x.createOscillator(),g=x.createGain();o.frequency.setValueAtTime(f*1.8,t0);o.frequency.exponentialRampToValueAtTime(f*.6,t0+.12);g.gain.setValueAtTime(v,t0);g.gain.exponentialRampToValueAtTime(.0001,t0+.18);o.connect(g).connect(x.destination);o.start(t0);o.stop(t0+.2)}
function kitRender(name){const K=kitAudio();if(!K||K.buf[name]||K.pending[name])return;const D=KIT_SOUNDS[name];if(!D)return;const sr=K.ctx.sampleRate;const OC=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!OC)return;
 K.pending[name]=Promise.all(Array.from({length:D.n},(_,i)=>{const x=new OC(1,Math.ceil(sr*D.len),sr);D.make(x,0,kitRng(i*7919+name.length*131));return x.startRendering()})).then(bs=>{K.buf[name]=bs}).catch(()=>{})}
function kitWarm(names){(names||Object.keys(KIT_SOUNDS)).forEach(kitRender)}
function kitSfx(name,o){o=o||{};if(!S.sfx||TEST)return;const K=kitAudio();if(!K)return;const bs=K.buf[name];if(!bs){kitRender(name);if(o.fallback&&sfx[o.fallback])sfx[o.fallback]();return}
 let i=Math.floor(Math.random()*bs.length);if(bs.length>1&&i===K.last[name])i=(i+1)%bs.length;K.last[name]=i;
 const src=K.ctx.createBufferSource();src.buffer=bs[i];src.playbackRate.value=(o.rate||1)*(1+(Math.random()-.5)*.08);const g=K.ctx.createGain();g.gain.value=(o.v!=null?o.v:1)*(.85+Math.random()*.3);let node=src.connect(g);
 if(o.pan!=null&&K.ctx.createStereoPanner){const p=K.ctx.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,o.pan));node=node.connect(p)}node.connect(K.bus[o.bus||'sfx']);src.start(K.ctx.currentTime+(o.at||0))}
/* ---- ambience: a murmuring room, rendered once and looped cleanly, with small events on top ---- */
const KIT_AMB={cafe:{len:8,make(x,r){const L=x.length/x.sampleRate;for(let k=0;k<5;k++){const f=[320,520,780,1150,1700][k];const n=x.createBufferSource();n.buffer=kitNoiseBuf(x);n.loop=true;const bp=x.createBiquadFilter();bp.type='bandpass';bp.frequency.value=f;bp.Q.value=1.4;const g=x.createGain();g.gain.value=0;
  for(let t=0;t<L;t+=.18){g.gain.setValueAtTime(.05+.07*Math.abs(Math.sin(t*1.7+k)+Math.sin(t*3.1+k*2))*(.5+r()*.6),t)}g.gain.setValueAtTime(g.gain.value,L);n.connect(bp).connect(g).connect(x.destination);n.start(0)}
  const lp=x.createBufferSource();lp.buffer=kitNoiseBuf(x);lp.loop=true;const f=x.createBiquadFilter();f.type='lowpass';f.frequency.value=200;const g2=x.createGain();g2.gain.value=.12;lp.connect(f).connect(g2).connect(x.destination);lp.start(0)},
 events:[['clink',.18],['cup',.22]],every:[2.5,6]},
 underwater:{len:8,make(x,r){const lp=x.createBufferSource();lp.buffer=kitNoiseBuf(x);lp.loop=true;const f=x.createBiquadFilter();f.type='lowpass';f.frequency.value=260;const g=x.createGain();g.gain.value=.35;lp.connect(f).connect(g).connect(x.destination);lp.start(0);
  const o=x.createOscillator(),g2=x.createGain();o.frequency.value=55;g2.gain.value=.03;o.connect(g2).connect(x.destination);o.start(0)},events:[['bubbles',.35],['bubbles',.25],['sonar',.12]],every:[1.5,4]},
 lounge:{len:8,make(x,r){for(let k=0;k<4;k++){const n=x.createBufferSource();n.buffer=kitNoiseBuf(x);n.loop=true;const bp=x.createBiquadFilter();bp.type='bandpass';bp.frequency.value=[300,480,700,1050][k];bp.Q.value=1.6;const g=x.createGain();const L=x.length/x.sampleRate;for(let t=0;t<L;t+=.2)g.gain.setValueAtTime(.04+.05*Math.abs(Math.sin(t*1.3+k*1.7))*(.5+r()*.6),t);n.connect(bp).connect(g).connect(x.destination);n.start(0)}},events:[['clink',.16],['clink',.12]],every:[2,5]},
 faire:{len:8,make(x,r){for(let k=0;k<4;k++){const n=x.createBufferSource();n.buffer=kitNoiseBuf(x);n.loop=true;const bp=x.createBiquadFilter();bp.type='bandpass';bp.frequency.value=[400,650,950,1400][k];bp.Q.value=1.2;const g=x.createGain();const L=x.length/x.sampleRate;for(let t=0;t<L;t+=.25)g.gain.setValueAtTime(.03+.05*Math.abs(Math.sin(t*.9+k))*(.4+r()*.7),t);n.connect(bp).connect(g).connect(x.destination);n.start(0)}
  for(let i=0;i<10;i++){const t=r()*7.5,f=2600+r()*1600;const o=x.createOscillator(),g=x.createGain();o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*1.3,t+.08);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.02,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+.12);o.connect(g).connect(x.destination);o.start(t);o.stop(t+.14)}},events:[['cheer',.25],['thwack',.08]],every:[4,9]},
 parlour:{len:6,make(x,r){const o=x.createOscillator(),g=x.createGain();o.frequency.value=120;g.gain.value=.012;o.connect(g).connect(x.destination);o.start(0);const n=x.createBufferSource();n.buffer=kitNoiseBuf(x);n.loop=true;const f=x.createBiquadFilter();f.type='bandpass';f.frequency.value=600;f.Q.value=.8;const g2=x.createGain();g2.gain.value=.05;n.connect(f).connect(g2).connect(x.destination);n.start(0)},events:[['cup',.2],['doorbell',.12]],every:[4,9]},
 lake:{len:8,make(x,r){const n=x.createBufferSource();n.buffer=kitNoiseBuf(x);n.loop=true;const f=x.createBiquadFilter();f.type='lowpass';f.frequency.value=700;const g=x.createGain();const L=x.length/x.sampleRate;for(let t=0;t<L;t+=.3)g.gain.setValueAtTime(.08+.06*Math.abs(Math.sin(t*.6))*(.6+r()*.5),t);n.connect(f).connect(g).connect(x.destination);n.start(0);
  for(let i=0;i<12;i++){const t=r()*7.5,f2=3000+r()*2000;for(let k=0;k<3;k++){const o=x.createOscillator(),gg=x.createGain();const tt=t+k*.09;o.frequency.setValueAtTime(f2,tt);o.frequency.exponentialRampToValueAtTime(f2*.8,tt+.06);gg.gain.setValueAtTime(0,tt);gg.gain.linearRampToValueAtTime(.025,tt+.01);gg.gain.exponentialRampToValueAtTime(.0001,tt+.07);o.connect(gg).connect(x.destination);o.start(tt);o.stop(tt+.08)}}},events:[['honk',.18],['splash',.1]],every:[3,8]}};
let KIT_AMB_NOW=null;
function kitAmbience(place){const K=kitAudio();if(KIT_AMB_NOW){const A=KIT_AMB_NOW;KIT_AMB_NOW=null;clearTimeout(A.timer);if(A.src&&K){try{A.g.gain.setTargetAtTime(0,K.ctx.currentTime,.4);setTimeout(()=>{try{A.src.stop()}catch(e){}},1500)}catch(e){}}}
 if(!place||!K||TEST)return;const D=KIT_AMB[place];if(!D)return;const A={place};KIT_AMB_NOW=A;const OC=window.OfflineAudioContext||window.webkitOfflineAudioContext;const sr=K.ctx.sampleRate;
 const start=b=>{if(KIT_AMB_NOW!==A)return;const src=K.ctx.createBufferSource();src.buffer=b;src.loop=true;src.loopStart=.25;src.loopEnd=b.duration-.25;const g=K.ctx.createGain();g.gain.value=0;g.gain.setTargetAtTime(1,K.ctx.currentTime,.8);src.connect(g).connect(K.bus.amb);src.start();A.src=src;A.g=g;
  const ev=()=>{if(KIT_AMB_NOW!==A||!D.events||!D.events.length)return;const [nm,v]=D.events[Math.floor(Math.random()*D.events.length)];kitSfx(nm,{v:v*(.6+Math.random()*.6),pan:Math.random()*1.6-.8,bus:'amb',rate:.9+Math.random()*.2});A.timer=setTimeout(ev,(D.every[0]+Math.random()*(D.every[1]-D.every[0]))*1000)};A.timer=setTimeout(ev,1500)};
 if(K.buf['amb_'+place])return start(K.buf['amb_'+place]);if(!OC)return;const x=new OC(1,Math.ceil(sr*D.len),sr);D.make(x,kitRng(99));x.startRendering().then(b=>{K.buf['amb_'+place]=b;start(b)}).catch(()=>{})}
/* ---- music: matching layers that fade in and out in time ---- */
const KIT_THEMES={
 cafe:{bpm:96,bars:8,key:65,/* F major, a cosy brushed swing */
  chords:[[0,4,7,11],[9,12,16,19],[2,5,9,12],[7,11,14,17],[0,4,7,11],[5,9,12,16],[2,5,9,12],[7,11,14,17]],
  bass:[[0,7,12,7],[9,4,9,16],[2,9,14,9],[7,14,19,14],[0,7,12,7],[5,12,17,12],[2,9,14,9],[7,2,7,11]],
  mel:[[12,0,14,16],[16,0,14,12],[9,0,12,14],[14,12,11,0],[12,0,14,16],[17,16,14,12],[14,0,12,9],[11,0,7,0]],
  tense:[[24,24,26,24],[28,26,24,21]]},
 sub:{bpm:84,bars:4,key:62,/* D minor, slow and deep */chords:[[0,3,7,10],[-2,2,5,9],[-4,0,3,7],[-5,-1,2,7]],bass:[[0,7,0,10],[-2,5,-2,9],[-4,3,-4,7],[-5,2,-5,7]],mel:[[15,0,14,12],[14,0,10,0],[12,0,10,7],[11,0,14,0]],tense:[[24,22,24,27],[26,24,22,19]]},
 lounge:{bpm:92,bars:4,key:63,/* E-flat, a late-night lounge */chords:[[0,4,7,11],[-3,0,4,7],[2,5,9,12],[-5,-1,2,5]],bass:[[0,7,4,7],[-3,4,0,4],[2,9,5,9],[-5,2,-1,2]],mel:[[16,14,11,0],[12,0,9,7],[14,12,9,0],[11,0,7,0]],tense:[[24,23,24,26],[24,21,19,17]]},
 faire:{bpm:118,bars:4,key:67,/* G major, a jaunty dance */chords:[[0,4,7],[5,9,12],[2,7,11],[0,4,7]],bass:[[0,7,0,7],[5,12,5,12],[7,2,7,2],[0,7,12,7]],mel:[[12,14,16,14],[17,16,14,12],[14,12,11,9],[7,11,12,0]],tense:[[24,26,28,26],[29,28,26,24]]},
 parlour:{bpm:104,bars:4,key:65,/* F major, bouncy */chords:[[0,4,7,9],[5,9,12,14],[2,5,9,12],[7,11,14,17]],bass:[[0,7,9,7],[5,12,14,12],[2,9,12,9],[7,2,5,7]],mel:[[16,0,19,16],[17,0,21,0],[14,12,14,16],[19,0,16,0]],tense:[[24,26,24,28],[29,28,26,24]]},
 lake:{bpm:100,bars:4,key:64,/* E major, an outdoor folk tune */chords:[[0,4,7],[-3,0,4],[5,9,12],[7,11,14]],bass:[[0,7,0,7],[-3,4,-3,4],[5,12,5,12],[7,2,7,2]],mel:[[12,11,9,7],[9,0,7,4],[9,11,12,14],[11,0,7,0]],tense:[[24,24,26,28],[26,24,23,21]]}};
let KIT_MUS=null;
/* a soft plucked string: a bright attack that darkens as it rings */
function kitPluck(x,f,t,d,v,bus){const o=x.createOscillator(),o2=x.createOscillator(),lp=x.createBiquadFilter(),g=x.createGain();o.type='triangle';o2.type='sawtooth';o.frequency.value=f;o2.frequency.value=f*1.002;const g2=x.createGain();g2.gain.value=.25;lp.type='lowpass';lp.frequency.setValueAtTime(Math.min(6000,f*8),t);lp.frequency.exponentialRampToValueAtTime(Math.max(200,f*1.5),t+d*.6);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(v*.3,t+.18);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(lp);o2.connect(g2).connect(lp);lp.connect(g).connect(bus);o.start(t);o2.start(t);o.stop(t+d+.05);o2.stop(t+d+.05)}
function kitMusic(theme,opt){const K=kitAudio();if(KIT_MUS){const M=KIT_MUS;KIT_MUS=null;clearInterval(M.iv);if(K)Object.values(M.layer).forEach(g=>{try{g.gain.setTargetAtTime(0,K.ctx.currentTime,.3)}catch(e){}})}
 if(!theme||!K||TEST)return;const T=KIT_THEMES[theme];if(!T)return;const x=K.ctx;const M={theme,step:0,next:x.currentTime+.1,layer:{},tense:false};KIT_MUS=M;
 ['keys','bass','drums','lead','tense'].forEach(k=>{const g=x.createGain();g.gain.value=k==='tense'?0:k==='lead'?0:1;g.connect(opt&&opt.bus||K.bus.music);M.layer[k]=g});
 const beat=60/T.bpm,eighth=beat/2,mf=n=>440*Math.pow(2,(n-69)/12);
 const ep=(n,t,d,v,bus)=>{const f=mf(n);const o=x.createOscillator(),m=x.createOscillator(),mg=x.createGain(),g=x.createGain();o.frequency.value=f;m.frequency.value=f*2.001;mg.gain.value=f*.9;m.connect(mg).connect(o.frequency);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(v*.35,t+.25);g.gain.exponentialRampToValueAtTime(.0001,t+d);mg.gain.setTargetAtTime(f*.15,t,.12);o.connect(g).connect(bus);o.start(t);m.start(t);o.stop(t+d+.05);m.stop(t+d+.05)};
 const bs=(n,t,d,v)=>{const o=x.createOscillator(),f=x.createBiquadFilter(),g=x.createGain();o.type='triangle';o.frequency.value=mf(n);f.type='lowpass';f.frequency.value=600;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(f).connect(g).connect(M.layer.bass);o.start(t);o.stop(t+d+.02)};
 const brush=(t,v,open)=>{const n=x.createBufferSource();n.buffer=kitNoiseBuf(x);const f=x.createBiquadFilter();f.type='highpass';f.frequency.value=open?5000:7000;const g=x.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+(open?.22:.06));n.connect(f).connect(g).connect(M.layer.drums);n.start(t,Math.random());n.stop(t+.3)};
 const kick=(t,v)=>{const o=x.createOscillator(),g=x.createGain();o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(45,t+.12);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.2);o.connect(g).connect(M.layer.drums);o.start(t);o.stop(t+.22)};
 const pl=(n,t,v)=>{const o=x.createOscillator(),f=x.createBiquadFilter(),g=x.createGain();o.type='sawtooth';o.frequency.value=mf(n);f.type='lowpass';f.frequency.setValueAtTime(3000,t);f.frequency.exponentialRampToValueAtTime(400,t+.15);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.2);o.connect(f).connect(g).connect(M.layer.tense);o.start(t);o.stop(t+.22)};
 const sched=()=>{if(KIT_MUS!==M)return;while(M.next<x.currentTime+.35){const s=M.step,bar=Math.floor(s/8)%T.bars,i=s%8,t=M.next+(i%2?eighth*.16:0)/* a little swing */;const intro=s<16;
   if(T.arp){const ch=T.chords[bar];const pat=[0,1,2,1,3,2,1,2];const n=ch[pat[i]%ch.length];kitPluck(x,mf(T.key+n-12),t,beat*1.6,.05,M.layer.keys)}
   else if(i===0||i===4){const ch=T.chords[bar];ch.forEach((c,j)=>ep(T.key+c-12+(j>1?12:0),t+j*.012,beat*1.9,.035,M.layer.keys))}
   if(!intro&&i%2===0)bs(T.key-24+T.bass[bar][i/2],t,eighth*1.8,.16);
   if(!intro&&T.drums!==false){brush(t,i%2?.025:.04,i===2||i===6);if(i===0)kick(t,.12)}
   if(s>=(T.soft?16:32)&&i%2===0){const m=T.mel[bar][i/2];if(m){M.layer.lead.gain.value=1;ep(T.key+m,t,beat*.9,.045,M.layer.lead)}}
   if(i%2===0&&T.tense){const tn=T.tense[bar%2][i/2];pl(T.key+tn,t,.04)}
   M.step++;M.next+=eighth}};
 sched();M.iv=setInterval(sched,90)}
function kitMusicLayer(name,on){const K=kitAudio();if(!K||!KIT_MUS||!KIT_MUS.layer[name])return;KIT_MUS.layer[name].gain.setTargetAtTime(on?1:0,K.ctx.currentTime,.6)}
function kitStinger(kind){if(TEST||!S.music)return;const K=kitAudio();if(!K)return;const x=K.ctx,t=x.currentTime+.05;const notes=kind==='win'?[65,69,72,77,81]:[69,68,65,64];notes.forEach((n,i)=>{const o=x.createOscillator(),g=x.createGain();o.type=kind==='win'?'triangle':'sine';o.frequency.value=440*Math.pow(2,(n-69)/12);const tt=t+i*(kind==='win'?.09:.16);g.gain.setValueAtTime(0,tt);g.gain.linearRampToValueAtTime(.09,tt+.01);g.gain.exponentialRampToValueAtTime(.0001,tt+(kind==='win'&&i===notes.length-1?1.2:.4));o.connect(g).connect(K.bus.music);o.start(tt);o.stop(tt+1.3)})}
/* iPhone: sound follows the ringer switch unless the player turns on "Play sound in silent mode" */
function kitAudioSession(){try{if(navigator.audioSession)navigator.audioSession.type=(S.access&&S.access.silentPlay)?'playback':'ambient'}catch(e){}}
document.addEventListener('visibilitychange',()=>{const K=KITA;if(!K)return;if(document.hidden){try{K.ctx.suspend()}catch(e){}}else{try{K.ctx.resume()}catch(e){}}});
window.FML_SOUND={kitSfx,kitAmbience,kitMusic,kitMusicLayer,kitStinger,kitWarm,kitLevels,get KITA(){return KITA}};
