const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0];
eval(src+`(async()=>{await until(()=>$('#tPick'));await sleep(60);const F=W.FML;
 // cafe level 1 bot
 F.cafPlay(1);await sleep(30);let C=api().CF();for(let t=0;t<2000&&!C.over;t++){api().tick(.1);C=api().CF();const s=C.stations;s.forEach((st,i)=>{if(st.prog<0&&C.tray.length<4)api().station(i);else if(st.ready)api().station(i)});C.cust.forEach((c,i)=>{if(c.order.some(o=>C.tray.includes(o)))api().serve(i)})}
 await until(()=>$('#cA'),{label:'cafe end'});log('cafe L1 coins',api().CF().coins,'goal',api().CF().goal,'won',!!$('#cN'));click($('#cA'));await sleep(20);
 F.cafPlay(8);await sleep(30);C=api().CF();log('bed order',C.cust[0].order.join(','));for(let t=0;t<900&&!C.over;t++){api().tick(.1);C=api().CF();if(t%4)continue;C.stations.forEach((st,i)=>{const need=C.cust[0]&&C.cust[0].order.filter((o,k)=>!C.cust[0].got.includes(k));if(!need)return;if(st.ready)api().station(i);else if(st.prog<0&&need.includes(st.item)&&!C.tray.includes(st.item))api().station(i)});if(C.cust[0]&&C.cust[0].order.some(o=>C.tray.includes(o)))api().serve(0)}
 await until(()=>$('#cA'),{label:'bed end'});log('bed result',D.querySelector('#mcard h2').textContent,'noise',Math.round(api().CF().noise));click($('#cA'));
 // ice cream: perfect pour
 F.icPlay(5);await sleep(30);let I=api().IC();log('order',JSON.stringify(I.order));for(const o of I.order){I.cur=o.f;I.pour=true;while(true){I.temp=50;const top=I.layers[I.layers.length-1];if(top&&top.f===o.f&&top.amt>=o.amt)break;api().step(.02)}I.pour=false}api().serve();await until(()=>$('#iA'),{label:'ic end'});log('ice cream',D.querySelector('#mcard h2').textContent,D.querySelector('#mcard p').textContent);click($('#iA'));
 F.icPlay(26);await sleep(20);I=api().IC();I.pour=true;for(let i=0;i<100;i++)api().step(.05);I.pour=false;api().serve();await until(()=>$('#iA'));log('old reliable',D.querySelector('#mcard h2').textContent);click($('#iP'));
 // faire events
 for(let lv=1;lv<=8;lv++){F.rfPlay(lv);await sleep(40);const R=api().RF();const st=R.st;const W2=R.W,H2=R.H;let guard=0;
   while(!st.done&&guard++<3000){if(st.id==='archery'){st.tx=W2/2;st.sway=0;api().tap(1,1)}else if(st.id==='joust'){st.pos=.5;api().tap(1,1)}else if(st.id==='rings'){st.pow=st.pegs[2];api().tap(1,1)}else if(st.id==='axe'){st.ang=0;api().tap(1,1)}
     else if(st.id==='dig'){const cs=Math.min(W2-40,H2-140)/st.g,ox=(W2-cs*st.g)/2;api().tap(ox+st.cx*cs+cs/2,90+st.cy*cs+cs/2)}else if(st.id==='castle'){api().step(.1);st.foes.forEach(f=>{if(!f.dead)api().tap(f.x,f.y)})}
     else if(st.id==='cook'){st.show=0;const i=st.ing.indexOf(st.seq[st.pos]);const bw=(W2-40)/2;api().tap(20+(i%2)*bw+5,150+Math.floor(i/2)*60+5)}else if(st.id==='costume'){st.show=0;for(const wnt of st.want){const i=st.all.indexOf(wnt);const bw=(W2-40)/3;api().tap(20+(i%3)*bw+5,150+Math.floor(i/3)*72+5)}}}
   await until(()=>$('#fA'),{label:'faire '+lv});log('faire',st.id,'score',R.total,D.querySelector('#mcard h2').textContent);click($('#fP'));await sleep(10)}
 // pinball registry + map
 F.m3Map();await sleep(30);log('map games',D.querySelectorAll('#mapw [data-g]').length);F.openDest('arcade');await until(()=>$('#dX'));log('arcade',[...D.querySelectorAll('#mcard [data-g]')].map(b=>b.dataset.g).join(','));click($('#dX'));F.openDest('fort');await until(()=>$('#dX'));log('fort',[...D.querySelectorAll('#mcard [data-g]')].map(b=>b.dataset.g).join(','));
 log('ERRORS',errors.join('\\n')||'none');process.exit(0)})().catch(e=>{log('FAIL',e.stack);log(errors.join('|'));process.exit(1)})`);
