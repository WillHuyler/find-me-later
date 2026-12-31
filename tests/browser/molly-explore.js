// Molly territories: detail, signposts, names, map, friends list and Go, the arrow to the nearest friend
const L=require('./lib.js');const fs=require('fs');const OUT=process.env.OUT||require('path').join(__dirname,'out');fs.mkdirSync(OUT,{recursive:true});
const W=+(process.argv[2]||390),H=+(process.argv[3]||844);const AREAS=(process.env.AREAS||'otter,lagoon,flamingo,village,unicorn,axolotl,beach').split(',');
(async()=>{const q=await L.start({url:(process.env.FML_URL||'http://127.0.0.1:8765/index.html'),w:W,h:H});const {p,tap,ev,waitLoad,res}=q;const shot=n=>p.screenshot({path:OUT+'/'+n+'_'+W+'x'+H+'.png'});
try{await L.sleep(2500);try{await tap('text=Skip')}catch(e){}await L.sleep(800);
 await ev(()=>window.FML.GREG.molly.start());await waitLoad();await q.tapXY(W/2,H/2,900);await L.sleep(300);
 for(const ar of AREAS){await tap('.mwtile[data-g="explore"]');await L.sleep(400);await tap('#mcard [data-a="'+ar+'"]');await waitLoad();await L.sleep(1600);
  const info=await ev(()=>{const g=window.FML.loop.api.game();return {places:g.places.map(p=>p.n),friends:g.NP.length,tags:g.NP.filter(n=>n.tag).length,mark:getComputedStyle(document.getElementById('mwMark')).display,goal:document.getElementById('mwGoal').innerText}});
  res(ar+': named places and a name tag on every friend',info.tags===info.friends&&info.friends>0,JSON.stringify(info.places)+' friends '+info.friends);
  res(ar+': with no adventure the yellow arrow points to a friend',info.mark==='block'&&/friend/i.test(info.goal),info.goal.replace(/\n/g,' / '));
  await shot('x_'+ar+'_start');
  // open the map, check it lists every friend, tap the first one and let the walk happen
  await tap('#mwMap',{wait:500});const mp=await ev(()=>({fr:document.querySelectorAll('.mwmapw [data-fi]').length,pl:document.querySelectorAll('.mwmapw [data-pi]').length}));res(ar+': the map lists every friend',mp.fr===info.friends,JSON.stringify(mp));
  await p.waitForFunction(()=>!document.querySelector('.mwmapw .mwph:not(.off)'),null,{timeout:8000}).catch(()=>{});await shot('x_'+ar+'_map');
  await tap('.mwmapw [data-fi="0"]',{wait:200});let arrived=false,t0=Date.now();while(Date.now()-t0<25000){arrived=await ev(()=>!!document.querySelector('.mwbub'));if(arrived)break;await L.sleep(300)}
  const who=await ev(()=>{const b=document.querySelector('.mwbub b');return b?b.innerText:''});res(ar+': tapping a friend on the map walks there and opens their chat',arrived,who+' in '+Math.round((Date.now()-t0)/1000)+'s');await shot('x_'+ar+'_arrived');
  await ev(()=>{const b=document.querySelector('.mwbub [data-b="bye"]');if(b)b.click()});await L.sleep(300);await tap('#mwBack');await waitLoad()}
}catch(e){console.log('ERR',e.message);await shot('err')}
const errs=q.logs.filter(l=>!/AudioContext|GPU stall|GL Driver/.test(l));res('no console or WebGL errors',errs.length===0,errs.slice(0,3).join(' | '));await q.b.close()})()
