<script>
(function(){
'use strict';
const TEST=!!window.FML_TEST;
function m3Migrate(m){if(m.v>=2)return m;const map=n=>{const r=Math.floor((n-1)/6),k=(n-1)%6;return r*12+k+1};const st={},be={};for(const n in m.stars)st[map(+n)]=m.stars[n];for(const n in m.best)be[map(+n)]=m.best[n];
  const reach=map(Math.max(1,m.max));let mx=1;while(mx<reach&&st[mx])mx++;return Object.assign(m,{v:2,stars:st,best:be,max:mx})}
const TS=TEST?0.01:1;
const $=id=>document.getElementById(id);
const wait=ms=>new Promise(r=>setTimeout(r,ms*TS));
const R=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const STAGE=$('stage'),PANEL=$('panel');

/* ================= state ================= */
const KEY='fml.adventures.v2';
const BLANK=()=>({v:2,relaxed:false,music:true,sfx:true,big:false,ch1:{beat:0,done:false},moments:{},eggs:{},outfit:{kat:null,will:null},
  fails:{caught:0,bumps:0,codes:0,drinks:0,eggs:0},m3:{v:2,max:1,stars:{},best:{},boost:{hammer:2,shuffle:2}},worlds:{},arcade:{fix:0,roll:0,rollBest:0,pour:0,pourBest:0,tickets:0,shoot:0,shootBest:0,sol:{}},posters:[],landing:null,kreply:null,couch:0,songs:[],tut:{},frags:0,started:null});
let S=BLANK();
try{const raw=localStorage.getItem(KEY);if(raw){const o=JSON.parse(raw);if(o&&o.v===2)S=Object.assign(BLANK(),o,{ch1:Object.assign(BLANK().ch1,o.ch1||{}),fails:Object.assign(BLANK().fails,o.fails||{}),arcade:Object.assign(BLANK().arcade,o.arcade||{}),worlds:Object.assign({},o.worlds||{}),m3:m3Migrate(Object.assign(BLANK().m3,o.m3||{},o.m3&&!o.m3.v?{v:1}:{})),outfit:Object.assign(BLANK().outfit,o.outfit||{})})}}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
document.body.classList.toggle('big',!!S.big);

/* ================= sound ================= */
let AC=null,musicTimer=null,musicTheme=null,master=null;
function ac(){try{if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C();master=AC.createGain();master.gain.value=.9;master.connect(AC.destination)}if(AC.state==='suspended')AC.resume();return AC}catch(e){return null}}
let MUSICBUS=null,SFXB=null;function sfxBus(){if(!AC||!master)return null;if(!SFXB){SFXB=AC.createGain();SFXB.connect(kitBus('sfx')||master)}SFXB.gain.value=(S.vol&&S.vol.sfx!=null)?S.vol.sfx:1;return SFXB}
function tone(f,d=.12,type='sine',v=.08,at=0,f2,bus){const a=ac();if(!a)return;const t=a.currentTime+at,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(bus||sfxBus()||master);o.start(t);o.stop(t+d+.05)}
const sfx={};
[['tap',()=>tone(660,.08,'sine',.07,0,880)],['pop',()=>tone(520,.12,'sine',.1,0,900)],['coin',()=>[1320,1760].forEach((f,i)=>tone(f,.15,'triangle',.05,i*.06))],
 ['win',()=>[523,659,784,1047,1319].forEach((f,i)=>tone(f,.35,'triangle',.08,i*.1))],['oops',()=>[400,330].forEach((f,i)=>tone(f,.25,'triangle',.06,i*.14))],
 ['moment',()=>[784,988,1175,1568].forEach((f,i)=>tone(f,.45,'sine',.07,i*.09))],['egg',()=>[1046,1318,1568,2093].forEach((f,i)=>tone(f,.2,'square',.03,i*.07))],
 ['bonk',()=>tone(160,.25,'square',.07,0,70)],['beep',()=>tone(980,.07,'square',.04)],['fizz',()=>tone(2400,.4,'sawtooth',.02,0,500)],['shake',()=>tone(R(300,500),.06,'triangle',.05)],
 ['door',()=>{tone(220,.5,'sine',.06,0,440);tone(330,.6,'sine',.05,.1,660)}],['moo',()=>tone(150,.7,'sawtooth',.05,0,110)],['woof',()=>{tone(420,.08,'square',.05,0,300);tone(380,.1,'square',.05,.12,260)}]
].forEach(([k,f])=>sfx[k]=()=>{if(S.sfx)f()});
const THEMES={
 home:{bpm:84,prog:[[60,64,67,71],[57,60,64,67],[62,65,69,72],[55,59,62,65]],mel:[76,74,72,71,72,74,76,79],w:'triangle'},
 spy:{bpm:110,prog:[[57,60,64],[57,60,63],[53,57,60],[52,56,59]],mel:[69,72,71,69,68,69,64,0],w:'sine',bass:true},
 sub:{bpm:132,prog:[[50,57,62],[53,57,60],[48,55,60],[55,59,62]],mel:[74,0,74,76,77,76,74,72],w:'square',bass:true},
 couch:{bpm:66,prog:[[65,69,72,76],[64,67,71,74],[62,65,69,72],[60,64,67,72]],mel:[0,0,77,0,76,0,74,0],w:'sine'},
 museum:{bpm:76,prog:[[60,64,67],[65,69,72],[64,67,71],[62,65,69]],mel:[72,0,76,0,79,0,77,76],w:'triangle'},
 will:{bpm:120,prog:[[55,59,62,67],[52,55,59,64],[48,52,55,60],[50,54,57,62]],mel:[74,76,79,0,76,74,71,74],w:'square',bass:true}
};
const mf=n=>440*Math.pow(2,(n-69)/12);
function playMusic(th){if(th&&typeof ambience==='function')ambience(th);musicTheme=th;if(musicTimer){clearInterval(musicTimer);musicTimer=null}if(!S.music||!th||TEST)return;const a=ac();if(!a)return;const T=THEMES[th]||THEMES.home;const beat=60/T.bpm;let step=0;
  const bus=a.createGain();bus.gain.value=.5*((S.vol&&S.vol.music!=null)?S.vol.music:1);bus.connect(kitBus('music')||master);MUSICBUS=bus;
  const tick=()=>{if(musicTheme!==th)return;const bar=Math.floor(step/8)%T.prog.length,ch=T.prog[bar],i=step%8;
    if(i===0)ch.forEach((n,j)=>tone(mf(n),beat*7.5,'sine',.022,j*.02,null,bus));
    if(T.bass&&i%2===0)tone(mf(ch[0]-12),beat*.9,'triangle',.05,0,null,bus);
    if(!T.bass&&i%4===2)tone(mf(ch[(i/2)%ch.length]),beat*1.5,'triangle',.02,0,null,bus);
    const m=T.mel[(i+bar*3)%8];if(m&&(step%16<8||i%2===0))tone(mf(m),beat*.9,T.w,.03,0,null,bus);step++};
  tick();musicTimer=setInterval(tick,beat*500)}

/* ================= art ================= */
const OUT={
 will:{casual:{coat:'#26386a',lapel:'#1b2950',shirt:'#fff',tie:null,pants:'#1e2a4a'},tux:{coat:'#1c1a24',lapel:'#0d0c12',shirt:'#fff',tie:'#111',pants:'#1c1a24'},
  white:{coat:'#f4efe4',lapel:'#ddd3c0',shirt:'#fff',tie:'#111',pants:'#1c1a24'},midnight:{coat:'#1f2f6b',lapel:'#152150',shirt:'#fff',tie:'#ff4f9a',pants:'#152150'},
  sequins:{coat:'#f2b81f',lapel:'#c98c00',shirt:'#fff',tie:'#ff4f9a',pants:'#1c1a24',sparkle:true}},
 kat:{casual:null,turquoise:'#1fc8b8',midnight:'#26306e',flamingo:'#ff5fa2',gold:'#f2b81f'}
};
function chibi(who,o={}){
  const W=who==='will',s=o.s||1,cls=o.cls||'';
  const mouth=W?`<path class="m-smile" d="M-8-53Q0-46 8-53" stroke="#8a3b2e" stroke-width="2.6" fill="none" stroke-linecap="round"/><path class="m-happy" d="M-10-55Q0-41 10-55Z" fill="#8a2b2e"/><ellipse class="m-scared" cy="-51" rx="5" ry="6" fill="#5a1d1d"/>`
    :`<path class="m-smile" d="M-7-53Q0-46 7-53Q0-50-7-53Z" fill="#ff3f8f" stroke="#ff3f8f" stroke-width="2" stroke-linejoin="round"/><path class="m-happy" d="M-10-55Q0-41 10-55Z" fill="#c42a5e"/><ellipse class="m-scared" cy="-51" rx="5" ry="6" fill="#7a1d3a"/>`;
  const eyes=`<g class="eyes"><ellipse cx="-9" cy="-65" rx="3.4" ry="4" fill="#2b1a12"/><ellipse cx="9" cy="-65" rx="3.4" ry="4" fill="#2b1a12"/><circle cx="-8" cy="-66.5" r="1.1" fill="#fff"/><circle cx="10" cy="-66.5" r="1.1" fill="#fff"/></g><circle cx="-15" cy="-56" r="4" fill="#ff7a9a" opacity=".35"/><circle cx="15" cy="-56" r="4" fill="#ff7a9a" opacity=".35"/>`;
  let body;
  if(W){const c=OUT.will[o.outfit||'casual']||OUT.will.casual;
    body=`<rect x="-10" y="-16" width="8" height="16" rx="3" fill="${c.pants}"/><rect x="2" y="-16" width="8" height="16" rx="3" fill="${c.pants}"/><ellipse cx="-6" cy="-1" rx="7" ry="3.5" fill="#222"/><ellipse cx="6" cy="-1" rx="7" ry="3.5" fill="#222"/>
      <path d="M-19-14Q-21-40-12-45H12Q21-40 19-14Z" fill="${c.coat}"/><path d="M-6-45L0-31 6-45Z" fill="${c.shirt}"/><path d="M-6-45L-10-34-3-38ZM6-45L10-34 3-38Z" fill="${c.lapel}"/>
      ${c.tie?`<path d="M-5-43l5 3 5-3v5l-5-3-5 3Z" fill="${c.tie}"/>`:''}${c.sparkle?`<g fill="#fff8d0"><circle cx="-12" cy="-30" r="1.6"/><circle cx="10" cy="-24" r="1.4"/><circle cx="-6" cy="-20" r="1.2"/><circle cx="14" cy="-36" r="1.3"/></g>`:''}
      <rect x="-25" y="-42" width="8" height="24" rx="4" fill="${c.coat}"/><rect x="17" y="-42" width="8" height="24" rx="4" fill="${c.coat}"/><circle cx="-21" cy="-17" r="4.5" fill="#f2c3a0"/><circle cx="21" cy="-17" r="4.5" fill="#f2c3a0"/>`}
  else{const g=OUT.kat[o.outfit||'casual'];
    const hair=`<path d="M-31-70Q-36-38-27-16Q-16-10-12-30H12Q16-10 27-16Q36-38 31-70Q29-101 0-101Q-29-101-31-70Z" fill="#3b2019"/><path d="M-27-60q-4 16 0 34M27-60q4 16 0 34M-22-40q-2 10 2 18" stroke="#b97a45" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    body=hair+(g?`<ellipse cx="-5" cy="-1" rx="6" ry="3" fill="#2b1a3d"/><ellipse cx="5" cy="-1" rx="6" ry="3" fill="#2b1a3d"/><path d="M-12-45Q-16-26-26-2Q0 4 26-2Q16-26 12-45Z" fill="${g}"/><path d="M-12-45Q0-38 12-45" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/><path d="M-8-30Q-12-14-16-3M6-28Q10-14 13-3" stroke="#fff" stroke-width="1.6" opacity=".35" fill="none"/>
      <rect x="-22" y="-42" width="7" height="22" rx="3.5" fill="#f5cbb0"/><rect x="15" y="-42" width="7" height="22" rx="3.5" fill="#f5cbb0"/><path d="M-7-44q7 6 14 0" stroke="#fff6c8" stroke-width="2" fill="none"/>`
     :`<rect x="-8" y="-12" width="6" height="12" rx="3" fill="#f5cbb0"/><rect x="2" y="-12" width="6" height="12" rx="3" fill="#f5cbb0"/><ellipse cx="-5" cy="-1" rx="6" ry="3" fill="#e9e1f2"/><ellipse cx="5" cy="-1" rx="6" ry="3" fill="#e9e1f2"/>
      <path d="M-13-45Q-23-20-24-8H24Q23-20 13-45Z" fill="#fff" stroke="#e2d7ee" stroke-width="2"/><path d="M-13-45Q0-40 13-45" stroke="#ffc23c" stroke-width="2.5" fill="none"/>
      <rect x="-22" y="-42" width="7" height="22" rx="3.5" fill="#f5cbb0"/><rect x="15" y="-42" width="7" height="22" rx="3.5" fill="#f5cbb0"/>`)}
  const head=W?`<circle cx="-26" cy="-63" r="6" fill="#e9b593"/><circle cx="26" cy="-63" r="6" fill="#e9b593"/><circle cy="-65" r="27" fill="#f2c3a0"/>
      <path d="M-27-70Q-28-97 0-97Q28-97 27-70Q22-85 2-86Q-17-85-27-70Z" fill="#7d6e62"/><path d="M-18-86q8-4 18-3m-10 5q9-2 20 1" stroke="#c4b8ac" stroke-width="1.6" fill="none"/>
      <path d="M-25-85Q0-99 25-85" stroke="#151515" stroke-width="3" fill="none"/><ellipse cx="-11" cy="-90" rx="10" ry="5.5" fill="#1d4fd1" stroke="#111" stroke-width="2.2"/><ellipse cx="11" cy="-90" rx="10" ry="5.5" fill="#1d4fd1" stroke="#111" stroke-width="2.2"/><path d="M-16-91h5M6-91h5" stroke="#a8c8ff" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M-14-73l8-1M6-74l8 1" stroke="#5b4a40" stroke-width="2.4" stroke-linecap="round"/>`
    :`<circle cy="-65" r="26" fill="#f5cbb0"/><path d="M-27-64Q-29-97 0-97Q28-97 27-64Q24-84 6-87Q-8-80-27-64Z" fill="#3b2019"/><path d="M6-87q10 4 16 16" stroke="#b97a45" stroke-width="2.4" fill="none"/>
      <path d="M-25-86Q0-100 25-86" stroke="#0f8c84" stroke-width="3" fill="none"/><ellipse cx="-11" cy="-92" rx="10" ry="5.5" fill="#2fd6c8" stroke="#0f8c84" stroke-width="2.2"/><ellipse cx="11" cy="-92" rx="10" ry="5.5" fill="#2fd6c8" stroke="#0f8c84" stroke-width="2.2"/>
      <path d="M-14-74q4-2 8-1M6-75q4-1 8 1" stroke="#3b2019" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M-13-68l-3-2M13-68l3-2" stroke="#2b1a12" stroke-width="1.6" stroke-linecap="round"/><circle cx="-25" cy="-56" r="2.2" fill="#fff"/><circle cx="25" cy="-56" r="2.2" fill="#fff"/>`;
  return `<g class="chibi ${cls}" data-who="${who}" transform="translate(${o.x||0} ${o.y||0}) scale(${s})"><ellipse cx="0" cy="1" rx="24" ry="5" fill="#000" opacity=".22"/><g class="cb">${body}${head}${eyes}${mouth}</g></g>`;
}
const AV={
 concierge:`<svg viewBox="-40 -40 80 80"><rect x="-40" y="-40" width="80" height="80" fill="#ffe39a"/><ellipse cx="0" cy="14" rx="26" ry="22" fill="#a0522d"/><ellipse cx="-20" cy="2" rx="9" ry="18" fill="#6b3218" transform="rotate(20 -20 2)"/><ellipse cx="20" cy="2" rx="9" ry="18" fill="#6b3218" transform="rotate(-20 20 2)"/><circle cx="-8" cy="8" r="3.5" fill="#1a0f08"/><circle cx="8" cy="8" r="3.5" fill="#1a0f08"/><ellipse cx="0" cy="22" rx="7" ry="5" fill="#1a0f08"/><rect x="-14" y="-18" width="28" height="14" rx="3" fill="#c4246a"/><rect x="-18" y="-6" width="36" height="4" rx="2" fill="#7a103d"/><circle cx="0" cy="-12" r="2.5" fill="#ffc23c"/></svg>`,
 curator:`<svg viewBox="-40 -40 80 80"><rect x="-40" y="-40" width="80" height="80" fill="#cfd6e6"/><rect x="-18" y="22" width="36" height="20" fill="#5b6178"/><path d="M-6 22l6 10 6-10Z" fill="#fff"/><ellipse cx="0" cy="0" rx="18" ry="22" fill="#e8d7c8"/><path d="M-19-6Q-20-26 0-27Q20-26 19-6Q14-18 0-19Q-14-18-19-6Z" fill="#c9ccd6"/><circle cx="-7" cy="0" r="2.6" fill="#222"/><circle cx="8" cy="0" r="6" fill="none" stroke="#c9a227" stroke-width="2"/><circle cx="8" cy="0" r="2.4" fill="#222"/><path d="M14 2q6 6 4 14" stroke="#c9a227" stroke-width="1.4" fill="none"/><path d="M-6 12h12" stroke="#7a5a4a" stroke-width="2" stroke-linecap="round"/></svg>`,
 crab:`<svg viewBox="-40 -40 80 80"><rect x="-40" y="-40" width="80" height="80" fill="#bfe9f5"/><path d="M-8-10v-14M8-10v-14" stroke="#e9dcc2" stroke-width="3"/><circle cx="-8" cy="-26" r="5" fill="#111"/><circle cx="8" cy="-26" r="5" fill="#111"/><circle cx="-7" cy="-27.5" r="1.5" fill="#fff"/><circle cx="9" cy="-27.5" r="1.5" fill="#fff"/><ellipse cx="0" cy="6" rx="26" ry="17" fill="#f2e6cc"/><path d="M-26 2q-12-8-8-20l8 6Z M26 2q12-8 8-20l-8 6Z" fill="#f2e6cc"/><path d="M-7 18l7-4 7 4-7 4Z" fill="#111"/><circle cx="0" cy="18" r="2" fill="#ff4f9a"/></svg>`,
 otter:`<svg viewBox="-40 -40 80 80"><rect x="-40" y="-40" width="80" height="80" fill="#cdebc0"/><ellipse cx="0" cy="10" rx="24" ry="24" fill="#8a5a36"/><ellipse cx="0" cy="18" rx="14" ry="11" fill="#e0bf96"/><circle cx="-8" cy="6" r="3" fill="#111"/><circle cx="8" cy="6" r="3" fill="#111"/><ellipse cx="0" cy="14" rx="4" ry="3" fill="#111"/><path d="M-26-4Q0-34 26-4Z" fill="#4f6b2f"/><rect x="-27" y="-6" width="54" height="5" rx="2" fill="#3a5223"/></svg>`,
 sign:`<svg viewBox="-40 -40 80 80"><rect x="-40" y="-40" width="80" height="80" fill="#2b1a3d"/><path d="M-10 18Q-26 18-24 0Q-20-14 0-8Q18-2 14 12Q10 20-10 18Z" fill="none" stroke="#ff4f9a" stroke-width="4"/><path d="M12-4Q24-20 12-30" stroke="#ff4f9a" stroke-width="4" fill="none"/></svg>`,
 collector:`<svg viewBox="-40 -40 80 80"><rect x="-40" y="-40" width="80" height="80" fill="#d9d4e2"/><rect x="-16" y="22" width="32" height="20" fill="#6d6880"/><circle cy="2" r="20" fill="#e6b08a"/><path d="M-24-12h48l-4 5h-40Z" fill="#3d3850"/><path d="M-15-12Q-15-30 0-30Q15-30 15-12Z" fill="#3d3850"/><rect x="-16" y="-3" width="13" height="7" rx="2" fill="#111"/><rect x="3" y="-3" width="13" height="7" rx="2" fill="#111"/><path d="M-6 12h12" stroke="#6a2a20" stroke-width="2.4" stroke-linecap="round"/></svg>`
};
const WHO={kat:{n:'Kat',img:'img/kat.jpg'},will:{n:'Will',img:'img/will.jpg'},concierge:{n:'Sir Biscuit, Concierge',svg:AV.concierge},curator:{n:'The Curator',svg:AV.curator},crab:{n:'Monsieur Pinch',svg:AV.crab},
 otter:{n:'OtterWatch Command',svg:AV.otter},sign:{n:'The Black Flamingo',svg:AV.sign},collector:{n:'A Collector',svg:AV.collector},both:{n:'Kat & Will',img:'img/us.jpg'}};

const ICONS={
 heart:`<svg viewBox="0 0 24 24"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11Z" fill="#ff7cb6"/></svg>`,
 letter:`<svg viewBox="0 0 48 48"><rect x="6" y="12" width="36" height="25" rx="3" fill="#fff6e0"/><path d="M6 14l18 13 18-13" stroke="#c9a227" stroke-width="2" fill="none"/><circle cx="24" cy="27" r="6" fill="#1a1020"/><path d="M22 29q-3 0-2-3 1-2 4-1 2 1 1 3" stroke="#ff4f9a" stroke-width="1.3" fill="none"/></svg>`,
 dress:`<svg viewBox="0 0 48 48"><path d="M19 8h10l-2 9 9 23H12l9-23Z" fill="#1fc8b8"/><path d="M19 8q5 4 10 0" stroke="#fff" stroke-width="2" fill="none"/></svg>`,
 key:`<svg viewBox="0 0 48 48"><rect x="10" y="8" width="28" height="32" rx="5" fill="#c9a227"/><g fill="#2b1a3d"><circle cx="18" cy="17" r="3"/><circle cx="24" cy="17" r="3"/><circle cx="30" cy="17" r="3"/><circle cx="18" cy="25" r="3"/><circle cx="24" cy="25" r="3"/><circle cx="30" cy="25" r="3"/></g><text x="24" y="37" text-anchor="middle" font-size="9" fill="#fff" font-weight="700">831</text></svg>`,
 glass:`<svg viewBox="0 0 48 48"><path d="M12 10h24L24 26Z" fill="#1fc8b8" stroke="#fff" stroke-width="2"/><path d="M24 26v12M17 38h14" stroke="#fff" stroke-width="2.5"/><circle cx="31" cy="12" r="3.5" fill="#e0335c"/></svg>`,
 dance:`<svg viewBox="0 0 48 48"><path d="M8 40h32" stroke="#ffc23c" stroke-width="3"/><circle cx="18" cy="12" r="5" fill="#f2c3a0"/><circle cx="30" cy="12" r="5" fill="#f5cbb0"/><path d="M18 17v14M30 17l4 14H24Z" stroke="#fff" stroke-width="4" fill="#1fc8b8" stroke-linecap="round"/><path d="M18 22h12" stroke="#fff" stroke-width="3"/></svg>`,
 monocle:`<svg viewBox="0 0 48 48"><circle cx="22" cy="22" r="11" fill="none" stroke="#c9a227" stroke-width="3"/><path d="M30 30q6 6 4 12" stroke="#c9a227" stroke-width="2" fill="none"/><path d="M22 15v7l5 3" stroke="#fff" stroke-width="2" fill="none"/></svg>`,
 sub:`<svg viewBox="0 0 48 48"><ellipse cx="24" cy="28" rx="17" ry="9" fill="#ffc23c"/><rect x="20" y="13" width="9" height="9" rx="2" fill="#ffc23c"/><circle cx="18" cy="28" r="3.5" fill="#bfe9f5"/><circle cx="28" cy="28" r="3.5" fill="#bfe9f5"/><path d="M41 28l5-5v10Z" fill="#ff4f9a"/></svg>`,
 anchor:`<svg viewBox="0 0 48 48"><path d="M8 38h32" stroke="#1fc8b8" stroke-width="3"/><ellipse cx="24" cy="30" rx="14" ry="6" fill="#ffc23c"/><path d="M10 38l4-4M38 38l-4-4" stroke="#fff" stroke-width="3"/></svg>`,
 egg:`<svg viewBox="0 0 48 48"><circle cx="24" cy="26" r="16" fill="#3a3a44"/><path d="M14 26q0-10 11-10t10 9q0 9-10 10t-11-9Z" fill="#fff"/><circle cx="25" cy="25" r="5.5" fill="#ffb21c"/></svg>`,
 home:`<svg viewBox="0 0 48 48"><path d="M8 24 24 10l16 14v16H8Z" fill="#ffc23c"/><rect x="20" y="28" width="8" height="12" fill="#2b1a3d"/><circle cx="24" cy="20" r="3" fill="#fff6c8"/></svg>`,
 couch:`<svg viewBox="0 0 48 48"><rect x="6" y="20" width="36" height="14" rx="5" fill="#ff7cb6"/><rect x="10" y="14" width="28" height="10" rx="4" fill="#ff9cc8"/><path d="M10 34v4M38 34v4" stroke="#fff" stroke-width="3"/></svg>`,
 note:`<svg viewBox="0 0 48 48"><path d="M18 34V12l18-4v22" stroke="#ffc23c" stroke-width="3" fill="none"/><circle cx="14" cy="34" r="5" fill="#ffc23c"/><circle cx="32" cy="30" r="5" fill="#ffc23c"/></svg>`,
 crown:`<svg viewBox="0 0 48 48"><path d="M8 34l3-18 8 9 5-12 5 12 8-9 3 18Z" fill="#ffc23c"/><rect x="8" y="34" width="32" height="5" fill="#f5a915"/></svg>`,
 paw:`<svg viewBox="0 0 48 48"><g fill="#ffc23c"><ellipse cx="24" cy="30" rx="9" ry="7"/><circle cx="14" cy="20" r="4"/><circle cx="21" cy="14" r="4"/><circle cx="28" cy="14" r="4"/><circle cx="35" cy="20" r="4"/></g></svg>`,
 star:`<svg viewBox="0 0 48 48"><path d="M24 6l5 12 13 1-10 8 3 13-11-7-11 7 3-13-10-8 13-1Z" fill="#ffc23c"/></svg>`,
 mask:`<svg viewBox="0 0 48 48"><path d="M6 20q18-8 36 0-2 12-12 12-6 0-6-6 0 6-6 6-10 0-12-12Z" fill="#ff4f9a"/><ellipse cx="16" cy="23" rx="4" ry="3" fill="#2b1a3d"/><ellipse cx="32" cy="23" rx="4" ry="3" fill="#2b1a3d"/></svg>`,
 lock:`<svg viewBox="0 0 48 48"><rect x="12" y="22" width="24" height="18" rx="4" fill="#8d7fa0"/><path d="M17 22v-6a7 7 0 0 1 14 0v6" stroke="#8d7fa0" stroke-width="4" fill="none"/></svg>`,
 film:`<svg viewBox="0 0 48 48"><rect x="10" y="6" width="28" height="36" rx="3" fill="#ff4f9a"/><rect x="14" y="10" width="20" height="16" fill="#2b1a3d"/><path d="M14 31h20M14 36h12" stroke="#fff" stroke-width="2.5"/></svg>`
};
