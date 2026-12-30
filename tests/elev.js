const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0];
eval(src+`(async()=>{await until(()=>W.FML&&W.FML.S);const S=W.FML.S;S.ch1.beat=2;S.started=Date.now();W.FML.title&&W.FML.title();await sleep(100);
 click($('#tGo'));const adv=async(n)=>{for(let i=0;i<n;i++){const b=D.querySelector('#talk .next, #tNext, [data-next], #nx');if(b)click(b);else{const t=D.getElementById('talk');if(t)click(t)}await sleep(30);if($('#goEl'))break}};
 await adv(80);log('mode',W.FML.mode,'goEl',!!$('#goEl'));const h=D.querySelector('[data-hot="elevator"]');log('hot elevator present',!!h);
 // tap the elevator art the way a finger would
 const r=h&&h.querySelector('rect');click(r||h);await sleep(400);log('after tapping elevator art: mode',W.FML.mode,'beat',S.ch1.beat,'title',(D.querySelector('#title, h1, .ttl')||{}).textContent);
 await sleep(500);log('mode later',W.FML.mode,'m3 canvas',!!D.querySelector('#m3c')&&D.querySelector('#m3c').style.display);
 log('errors',errors.join('|')||'none');process.exit(0)})().catch(e=>{log('FAIL',e.stack);process.exit(1)})`);
