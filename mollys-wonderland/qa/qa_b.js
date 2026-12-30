const L=require('./lib.js');(async()=>{const q=await L.start();const {p,res,tap,shot,ev,A,waitLoad,covered}=q;
 try{await L.sleep(2500);await tap('text=Skip');await L.sleep(800);await tap('#tPick',{wait:1000});
 const toast=await ev(()=>{const t=document.getElementById('toast');return t?getComputedStyle(t).opacity+'/'+t.className:'none'});console.log('toast',toast);
 await tap('#aList',{wait:1200});await shot('b01_list');
 const row=await ev(()=>{const r=[...document.querySelectorAll('#pickw .gr, .gr')].find(e=>/Molly/.test(e.textContent));if(!r)return null;r.scrollIntoView({block:'center'});return r.dataset.g||r.id||'row'});res('List of games has Molly row',!!row,String(row));await L.sleep(400);
 const sel=await ev(()=>{const r=[...document.querySelectorAll('.gr')].find(e=>/Molly/.test(e.textContent));r.setAttribute('data-qa','molly');const b=r.querySelector('.go,button')||r;b.setAttribute('data-qa2','go');return b===r?'[data-qa=molly]':'[data-qa2=go]'});await shot('b02_row');
 await tap(sel,{wait:600});await shot('b03_after_tap');
 const m=await ev(()=>document.getElementById('modal').classList.contains('on')?document.getElementById('mcard').innerText.slice(0,200):'no modal');console.log('modal',m);
 await q.save('/home/user/qa/qa_b.json')}catch(e){console.log('ERR',e.message);await shot('b_err')}
 console.log(q.logs.filter(l=>!/AudioContext/.test(l)).slice(0,10).join('\n'));await q.b.close()})()
