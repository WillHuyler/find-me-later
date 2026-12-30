const L=require('./lib.js');(async()=>{const q=await L.start();const {p,res,tap,shot,ev,A,waitLoad,covered}=q;
 try{await L.sleep(2500);await tap('text=Skip');await L.sleep(800);
 // the real route: Forever Arcade, find the game, tap it
 await tap('#tPick',{wait:1200});await shot('a01_arcade');
 const found=await ev(()=>{const b=[...document.querySelectorAll('button,[data-g],.gr,div')].filter(e=>/Molly's Magical Wonderland/.test(e.textContent)&&e.offsetParent);return b.length});res('arcade lists the game',found>0,found+' elements');
 const listBtn=await ev(()=>{const b=[...document.querySelectorAll('button')].find(e=>/List of games|All games|games list/i.test(e.textContent)&&e.offsetParent);return b?b.id||b.textContent.trim().slice(0,30):null});console.log('list button',listBtn);
 await q.save('/home/user/qa/qa_a.json')}catch(e){console.log('ERR',e.message);await shot('a_err')}
 console.log(q.logs.filter(l=>!/AudioContext/.test(l)).slice(0,10).join('\n'));await q.b.close()})()
