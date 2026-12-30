const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0];
eval(src+`(async()=>{await until(()=>$('#tPick'));await sleep(60);const F=W.FML;const ids=Object.keys(F.GREG);log('registry',ids.length,ids.join(','));
 const seen={};for(const d of ['puzzle','arcade','adv','fort','together']){F.openDest(d);await until(()=>$('#dX'));const g=[...D.querySelectorAll('#mcard [data-g]')].map(b=>b.dataset.g);const vs=[...D.querySelectorAll('#mcard [data-vs],#mcard [data-coop]')].map(b=>(b.dataset.vs?'vs:':'coop:')+(b.dataset.vs||b.dataset.coop));if(vs.length)log('modes',vs.join(','));g.forEach(x=>seen[x]=1);log('dest',d,g.join(','));click($('#dX'));D.querySelector('#mcard').innerHTML='';await sleep(20)}
 log('missing from picker',ids.filter(i=>!seen[i]).join(',')||'none');
 F.m3Map();await sleep(40);const m=[...D.querySelectorAll('#mapw [data-g]')].map(b=>b.dataset.g);log('map stops',m.length,'levels',D.querySelectorAll('#mapw [data-n]').length);log('missing from map',ids.filter(i=>i!=='match'&&!m.includes(i)).join(',')||'none');
 for(const g of m.filter(x=>x!=='pick')){F.m3Map();await sleep(20);const b=D.querySelector('#mapw [data-g="'+g+'"]');click(b);await sleep(30);if(!(D.querySelector('#modal.on')))log('map tap failed',g);D.querySelector('#modal').classList.remove('on')}
 log('errors',errors.join('|')||'none');process.exit(0)})()`);
