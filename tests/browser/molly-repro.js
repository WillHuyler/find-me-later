const L=require('./lib.js');const fs=require('fs');const OUT=process.env.OUT||require('path').join(__dirname,'out-before');fs.mkdirSync(OUT,{recursive:true});
(async()=>{const q=await L.start({url:(process.env.FML_URL||'http://127.0.0.1:8765/index.html'),w:390,h:844});const {p,tap,ev,waitLoad}=q;const shot=n=>p.screenshot({path:OUT+'/'+n+'.png'});
try{await L.sleep(2500);try{await tap('text=Skip')}catch(e){}await L.sleep(800);
 await ev(()=>window.FML.GREG.molly.start());await waitLoad();await q.tapXY(200,400,900);await L.sleep(300);
 await tap('.mwtile[data-g="dress"]');await L.sleep(200);await shot('w00_open_immediate');await waitLoad();await shot('w01_boutique');
 await tap('#mwBody [data-who="otter"]',{wait:100});
 const rx=[];for(let i=0;i<20;i++){rx.push(await ev(()=>{const h=window.FML.loop.api.game().hero();const b=h.userData.body;return [+b.rotation.x.toFixed(2),+b.rotation.z.toFixed(2)]}));await L.sleep(150)}
 console.log('otter body rot x/z over 3s',JSON.stringify(rx));await shot('w02_otter_after_select');await L.sleep(3000);
 const rx2=await ev(()=>{const h=window.FML.loop.api.game().hero();return [h.userData.body.rotation.x,window.FML.loop.api.game().G.danceT]});console.log('after 6s rot.x, danceT',rx2);await shot('w03_otter_6s');
 // overlap of the name/hint pill and character head
 const ov=await ev(()=>{const g=document.getElementById('mwNm').getBoundingClientRect();const api=window.FML.loop.api.game();const h=api.hero();const THREE=window.FML.THREE;return {pill:[g.top,g.bottom,g.left,g.right]}});console.log('pill',JSON.stringify(ov));
 await tap('.mwtab[data-t="outfit"]');await L.sleep(500);await shot('w04_outfits');
 await tap('.mwtab[data-t="who"]');await tap('#mwBody [data-who="princess"]',{wait:300});await tap('.mwtab[data-t="outfit"]');await L.sleep(500);await shot('w05_princess_outfits');
 await tap('#mwBack');await waitLoad();await tap('.mwtile[data-g="explore"]');await L.sleep(500);await shot('x00_pick');await tap('#mcard [data-a="village"]');await waitLoad();await L.sleep(1500);await shot('x01_village');
 await tap('#mwMap');await L.sleep(600);await shot('x02_map');
}catch(e){console.log('ERR',e.message);await shot('err')}
console.log('logs',q.logs.filter(l=>!/AudioContext|GPU stall|GL Driver/.test(l)).slice(0,5).join(' | '));await q.b.close()})()
