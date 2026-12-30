const fs=require('fs');process.argv[4]='x';
const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0];
eval(src+`(async()=>{await until(()=>$('#tPlay'));for(let r=0;r<8;r++){W.FML.m3Play(r*6+3);await until(()=>$('#mGo'));click($('#mGo'));await sleep(120);shot('reg'+r)}
 W.FML.m3Map();await sleep(50);fs.writeFileSync('snaps/map.html',D.querySelector('#mapw').outerHTML);log('ERRORS',errors.join('\\n')||'none');process.exit(0)})().catch(e=>{log('FAIL',e.stack);process.exit(1)})`);
