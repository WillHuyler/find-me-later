const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0];
eval(src+`(async()=>{await until(()=>W.FML&&W.FML.arcadeHome);W.FML.arcadeHome();await until(()=>$('#aList'));click($('#aList'));await until(()=>D.querySelector('[data-gl]'));
 const rows=[...D.querySelectorAll('[data-gl]')];log('rows',rows.length);log(rows.map(r=>r.textContent).join(' | ').slice(0,600));
 const miss=Object.keys(W.FML.GREG).filter(id=>!D.querySelector('[data-gl="'+id+'"]'));log('missing',miss.join(',')||'none');
 click(D.querySelector('[data-gl="sol"]'));await sleep(80);const md=D.querySelector('#modal');log('opened mode',W.FML.mode,'modal on',md&&md.classList.contains('on'),md&&md.textContent.slice(0,70));W.FML.arcadeHome();await until(()=>$('#aList'));click($('#aList'));await until(()=>$('#glBack'));click($('#glBack'));await until(()=>$('#aCont'));log('back ok');
 log('errors',errors.join('|')||'none');process.exit(0)})().catch(e=>{log('FAIL',e.stack);process.exit(1)})`);
