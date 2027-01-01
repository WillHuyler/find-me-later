/* ================= KAT'S SOLITAIRE COLLECTION: card sounds, table music and room sounds (all made in code) ================= */
Object.assign(KIT_SOUNDS,{
 cardLift:{n:4,len:.2,make(x,t0,r){kitNoiseHit(x,t0,{f:3800+r()*900,q:.7,dur:.05,v:.16,attack:.012,type:'highpass'});kitNoiseHit(x,t0+.01,{f:1500+r()*400,q:1.2,dur:.04,v:.08,attack:.01})}},
 cardSlide:{n:5,len:.35,make(x,t0,r){kitNoiseHit(x,t0,{f:1300+r()*500,q:.6,dur:.16+r()*.06,v:.22,attack:.04});kitNoiseHit(x,t0+.02,{f:4200+r()*800,q:.9,dur:.1,v:.06,attack:.03,type:'highpass'})}},
 cardPlace:{n:6,len:.3,make(x,t0,r){kitNoiseHit(x,t0,{f:2300+r()*700,q:2.2,dur:.018,v:.42});kitNoiseHit(x,t0,{f:900+r()*300,q:1.4,dur:.05,v:.16,attack:.004});kitThump(x,t0,150+r()*40,.16)}},
 cardFlip:{n:4,len:.3,make(x,t0,r){kitNoiseHit(x,t0,{f:3000+r()*600,q:2.5,dur:.014,v:.3});kitNoiseHit(x,t0+.035+r()*.01,{f:2600+r()*500,q:2.5,dur:.016,v:.26});kitNoiseHit(x,t0+.01,{f:5200,q:.8,dur:.06,v:.07,attack:.02,type:'highpass'})}},
 cardUp:{n:3,len:1.1,make(x,t0,r){kitNoiseHit(x,t0,{f:2300+r()*500,q:2,dur:.02,v:.34});kitThump(x,t0,170,.12);const f=[784,880,988][Math.floor(r()*3)];kitPartial(x,f,.05,.6,t0+.03);kitPartial(x,f*2.01,.018,.4,t0+.03)}},
 cardNo:{n:2,len:.3,make(x,t0,r){kitThump(x,t0,120+r()*20,.22);kitNoiseHit(x,t0,{f:700,q:1,dur:.05,v:.08})}},
 shuffle:{n:2,len:1.6,make(x,t0,r){let t=t0;for(let i=0;i<34;i++){t+=.045-i*.0007+r()*.008;kitNoiseHit(x,t,{f:2600+r()*2200,q:2.4,dur:.012+r()*.008,v:.18+r()*.12})}kitNoiseHit(x,t+.06,{f:1800,q:.6,dur:.35,v:.2,attack:.08});kitNoiseHit(x,t+.42,{f:2400,q:2,dur:.02,v:.35});kitThump(x,t+.42,140,.2)}},
 dealOne:{n:6,len:.25,make(x,t0,r){kitNoiseHit(x,t0,{f:3400+r()*700,q:1.6,dur:.03,v:.24,attack:.006});kitNoiseHit(x,t0+.04,{f:1700+r()*400,q:1,dur:.07,v:.12,attack:.02})}}
});
Object.assign(KIT_THEMES,{
 /* Dad's Favorite Table: a slow, warm piano in D flat, lots of space between the notes */
 dadtable:{bpm:64,bars:8,key:61,chords:[[0,4,7,11],[5,9,12,16],[-3,0,4,7],[2,5,9,12],[0,4,7,11],[5,9,12,16],[7,11,14,17],[0,4,7,11]],
  bass:[[0,0,7,0],[5,0,12,0],[-3,0,4,0],[2,0,9,0],[0,0,7,0],[5,0,12,0],[7,0,14,0],[0,0,7,0]],
  mel:[[16,0,0,14],[12,0,0,0],[11,0,12,0],[14,0,0,0],[19,0,16,0],[17,0,0,16],[14,0,11,0],[12,0,0,0]],drums:false,soft:true},
 /* the collection: a light brushed jazz waltz feel in B flat */
 solc:{bpm:88,bars:8,key:58,chords:[[0,4,7,11],[9,12,16,19],[2,5,9,12],[7,11,14,17],[0,4,7,11],[5,9,12,16],[2,5,9,12],[7,11,14,17]],
  bass:[[0,7,12,7],[9,4,9,16],[2,9,14,9],[7,14,19,14],[0,7,12,7],[5,12,17,12],[2,9,14,9],[7,2,7,11]],
  mel:[[12,0,11,12],[16,0,14,0],[14,12,9,0],[11,0,14,0],[12,0,16,19],[17,0,16,14],[14,0,12,9],[11,0,7,0]]}
});
Object.assign(KIT_AMB,{
 fireside:{len:8,make(x,r){const lp=x.createBufferSource();lp.buffer=kitNoiseBuf(x);lp.loop=true;const f=x.createBiquadFilter();f.type='lowpass';f.frequency.value=320;const g=x.createGain();g.gain.value=.16;lp.connect(f).connect(g).connect(x.destination);lp.start(0);
  const L=x.length/x.sampleRate;for(let t=.05;t<L-.1;t+=.03+r()*.22){const n=x.createBufferSource();n.buffer=kitNoiseBuf(x);const bp=x.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1800+r()*3200;bp.Q.value=3;const gg=x.createGain();const v=.05+r()*r()*.35;gg.gain.setValueAtTime(0,t);gg.gain.linearRampToValueAtTime(v,t+.002);gg.gain.exponentialRampToValueAtTime(.0001,t+.01+r()*.04);n.connect(bp).connect(gg).connect(x.destination);n.start(t,r()*1.5);n.stop(t+.08)}},events:[],every:[4,8]},
 rainroom:{len:8,make(x,r){const n=x.createBufferSource();n.buffer=kitNoiseBuf(x);n.loop=true;const hp=x.createBiquadFilter();hp.type='bandpass';hp.frequency.value=2400;hp.Q.value=.5;const g=x.createGain();g.gain.value=.12;n.connect(hp).connect(g).connect(x.destination);n.start(0);
  const lp=x.createBufferSource();lp.buffer=kitNoiseBuf(x);lp.loop=true;const f=x.createBiquadFilter();f.type='lowpass';f.frequency.value=260;const g2=x.createGain();g2.gain.value=.1;lp.connect(f).connect(g2).connect(x.destination);lp.start(0);
  const L=x.length/x.sampleRate;for(let t=.02;t<L-.1;t+=.01+r()*.05){const d=x.createBufferSource();d.buffer=kitNoiseBuf(x);const bp=x.createBiquadFilter();bp.type='bandpass';bp.frequency.value=3000+r()*4000;bp.Q.value=4;const gg=x.createGain();gg.gain.setValueAtTime(0,t);gg.gain.linearRampToValueAtTime(.02+r()*.05,t+.001);gg.gain.exponentialRampToValueAtTime(.0001,t+.02);d.connect(bp).connect(gg).connect(x.destination);d.start(t,r()*1.5);d.stop(t+.04)}},events:[],every:[4,8]}
});
/* one card sound, a little lower and softer on Dad's table so the room sounds different */
function scSnd(name,o){o=o||{};try{kitSfx(name,Object.assign({rate:SOLC_ROOM==='dad'?.9:1,v:SOLC_ROOM==='dad'?.85:1},o))}catch(e){}}
let SOLC_ROOM='';
