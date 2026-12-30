const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0];
eval(src+`(async()=>{await until(()=>W.FML&&W.FML.GREG);S().tut.fix=1;const G=W.FML.GREG;const vis=()=>[...D.querySelectorAll('#stageWrap canvas')].filter(c=>c.style.display!=='none').map(c=>c.id).concat(['pickw','mapw','solw','brainw','opw','paw','cafew','bcw'].filter(id=>D.getElementById(id)));
 const bad=[];for(const id of Object.keys(G)){if(!G[id].start)continue;try{G[id].start(1)}catch(e){bad.push(id+' start error '+e.message);continue}await sleep(40);const on=vis();
   W.FML.title();await sleep(10);const t=vis();if(t.length)bad.push(id+' -> title shows '+t.join(','));W.FML.arcadeHome();await sleep(10);const a=vis().filter(x=>x!=='pickw');if(a.length)bad.push(id+' -> arcade shows '+a.join(','));
   const sv=D.querySelector('#stage').innerHTML.length;if(sv>50)bad.push(id+' -> arcade still draws the title art');}
 // a menu blocks keys
 W.FML.m3Play(3);await sleep(20);const m=D.querySelector('#modal');m.classList.add('on');let got=false;const h=()=>got=true;D.addEventListener('keydown',h);D.dispatchEvent(new W.KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true}));m.classList.remove('on');log('key blocked by open menu',!got);
 log('scene leaks',bad.length?bad.join(' | '):'none');log('errors',errors.join('|')||'none');process.exit(0)})().catch(e=>{log('FAIL',e.stack);process.exit(1)})`);
