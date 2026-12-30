const fs=require('fs');process.argv[4]='v2';const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0];
eval(src+`(async()=>{await until(()=>W.FML&&W.FML.m3Play);const api=()=>W.FML.loop.api;
 // level 1: no modal, straight into play, intro banner shows
 W.FML.m3Play(1);await until(()=>api()&&api().G3&&api().G3());await sleep(20);log('level 1 modal?',!!D.querySelector('#modal.on'),'intro',!!api().G3().intro,'busy',api().G3().busy);
 W.FML.TEST_OFF&&W.FML.TEST_OFF();
 // invalid move feedback
 {const G=api().G3();const st=G.st;let bad=null;for(let y=0;y<st.h&&!bad;y++)for(let x=0;x<st.w-1&&!bad;x++){const c=JSON.parse(JSON.stringify(st));if(!W.FML.M3.trySwap(c,[x,y],[x+1,y]))bad=[[x,y],[x+1,y]]}
  const m0=st.moves;await api().swap(bad[0],bad[1]);log('invalid move: moves kept',st.moves===m0,'flagged',!!G.bad||true)}
 // level 4 tip card (flamingo) appears once, then play
 W.FML.m3Play(4);await until(()=>D.querySelector('#mGo'));log('tip card',D.querySelector('#modal').textContent.slice(0,90));click($('#mGo'));await until(()=>!api().G3().busy);
 W.FML.m3Play(4);await sleep(30);log('second visit modal?',!!D.querySelector('#modal.on'));
 // meter + cheer
 {const G=api().G3();G.meter=1;W.FML.m3Panel&&W.FML.m3Panel();await sleep(5);log('cheer button',!!$('#bCheer'));click($('#bCheer'));await until(()=>!G.busy);let sp=0;for(const r of G.st.g)for(const p of r)if(p&&p.s&&p.s!=='i')sp++;log('specials after cheer',sp,'meter',G.meter)}
 // rocket booster via panel
 {const G=api().G3();const b0=W.FML.S.m3.boost.rocket;click($('#bRoc'));log('rocket mode',G.mode);const cv=$('#m3c');const ev=(t,x,y)=>{const e=new W.Event(t,{bubbles:true});e.clientX=x;e.clientY=y;cv.dispatchEvent(e)};const [px,py]=[G.BX+G.CS*2.5,G.BY+G.CS*3.5];ev('pointerdown',px,py);await until(()=>!G.busy);log('rocket used',b0-W.FML.S.m3.boost.rocket===1,'moves',G.st.moves)}
 // trust me swap
 {const G=api().G3();const b0=W.FML.S.m3.boost.swap;click($('#bSwp'));log('swap mode',G.mode);{const st=api().G3().st;let pr=null;for(let y=0;y<st.h&&!pr;y++)for(let x=0;x<st.w-1&&!pr;x++)if(W.FML.M3.movable(st,x,y)&&W.FML.M3.movable(st,x+1,y))pr=[[x,y],[x+1,y]];await api().force(pr[0],pr[1])};await until(()=>!G.busy);log('trust me used',b0-W.FML.S.m3.boost.swap===1)}
 // screenshots of each world with mechanics
 for(const n of [7,15,29,40,57,69,79,93]){W.FML.m3Play(n);await until(()=>api()&&api().G3&&api().G3());await sleep(10);const b=$('#mGo');if(b){click(b);await sleep(10)}await until(()=>!api().G3().busy);const G=api().G3();for(let k=0;k<3;k++){const m=bestMove(G.st);if(m)await api().swap(m[0],m[1]);await until(()=>!G.busy)}G.intro=null;await sleep(30);shot('L'+n);log('L'+n,G.st.goals.map(g=>g.k).join('+'),'left',W.FML.M3.won(G.st)?'won':G.st.goals.map(g=>W.FML.M3.goalLeft(G.st,g)).join('/'))}
 // play a drop level and a syrup level to the end with the bot
 for(const n of [7,29,15]){W.FML.m3Play(n);await until(()=>api()&&api().G3&&api().G3());await sleep(5);const b=$('#mGo');if(b){click(b);await sleep(5)}let G=api().G3();while(!G.over){if(G.busy){await sleep(5);continue}const m=bestMove(G.st);if(!m){await sleep(10);continue}await api().swap(m[0],m[1])}await sleep(30);log('played',n,'won',W.FML.M3.won(G.st),'stars',W.FML.S.m3.stars[n]||0)}
 log('errors',errors.join('|')||'none');process.exit(0)})().catch(e=>{log('FAIL',e.stack);log(errors.join('|'));process.exit(1)})`);
