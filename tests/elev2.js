const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0];
eval(src+`(async()=>{await until(()=>W.FML&&W.FML.S);const F=W.FML;
 const dump=lbl=>{const sw=D.getElementById('stageWrap');log(lbl,[...sw.children].map(e=>e.tagName+'#'+e.id+'['+(e.style.display||'')+'/'+(e.style.visibility||'')+'/z'+(e.style.zIndex||W.getComputedStyle(e).zIndex)+']').join(' '));log(' body kids',[...D.body.children].map(e=>e.tagName+'#'+e.id+(e.className?'.'+e.className:'')).join(' '))};
 dump('start');F.m3Play(1);await sleep(400);dump('in match');F.m3Map&&F.m3Map();await sleep(300);dump('map');
 (F.GREG.flamingo&&F.GREG.flamingo.start)?F.GREG.flamingo.start(1):F.m1Play({skipIntro:true});await sleep(600);dump('in flamingo mission');log('mode',F.mode);
 process.exit(0)})().catch(e=>{log('FAIL',e.stack);process.exit(1)})`);
