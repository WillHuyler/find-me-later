const L=require('./lib.js');const fs=require('fs');const OUT=process.env.OUT||'/home/user/qa3/apex';const W=+(process.argv[2]||390),H=+(process.argv[3]||844);
(async()=>{const q=await L.start({url:process.env.FML_URL||'http://127.0.0.1:8765/index.html',w:W,h:H});const {p,tap,ev,waitLoad,res}=q;const shot=n=>p.screenshot({path:OUT+'/'+n+'_'+W+'x'+H+'.png'});
try{await L.sleep(2500);try{await tap('text=Skip')}catch(e){}await L.sleep(800);await ev(()=>window.FML.GREG.molly.start());await waitLoad();await q.tapXY(W/2,H/2,900);
 const tiles=await ev(()=>[...document.querySelectorAll('.mwtile')].map(t=>t.dataset.g));let bad=[];for(const g of tiles){const c=await q.covered('.mwtile[data-g="'+g+'"]');if(c)bad.push(g+':'+c)}res('hub shows all tiles including Otter Daycare, all tappable',tiles.includes('daycare')&&!bad.length,tiles.length+' tiles '+bad.join(','));await shot('d00_hub');
 await tap('.mwtile[data-g="daycare"]');await waitLoad();await L.sleep(800);await shot('d01_daycare');
 const n=await ev(()=>document.querySelectorAll('.dcb').length);res('four baby otters to look after',n===4,n+'');
 // tap a baby in the 3D scene to select it
 const sel=await ev(()=>{const g=window.FML.loop.api.game();const B=g.babies[2];const v=B.m.position.clone();v.y+=.4;return null});
 for(let i=0;i<4;i++){await tap('.dcb[data-b="'+i+'"]',{wait:200});for(const a of ['feed','bath','play','nap']){const need=await ev(([i,a])=>{const k={feed:'food',bath:'clean',play:'fun',nap:'sleep'}[a];return window.FML.S.arc.molly.daycare.babies[i].need[k]},[i,a]);if(need>=1)continue;await tap('.dcbar [data-a="'+a+'"]',{wait:200});const t0=Date.now();while(Date.now()-t0<20000){const busy=await ev(i=>window.FML.loop.api.game().busy(i),i);if(!busy)break;await L.sleep(250)}if(i===0&&a==='bath')await shot('d02_bath');}
  if(i===0){await tap('.dcbar [data-a="dress"]',{wait:600});await p.waitForFunction(()=>!document.querySelector('.mwcele .mwph:not(.off)'),null,{timeout:8000}).catch(()=>{});await shot('d03_dress');await tap('.mwcele [data-h="crown"]',{wait:400})}}
 await L.sleep(500);const cele=await ev(()=>{const c=document.querySelector('.mwcele');return c?c.innerText:''});res('looking after all four babies ends in a celebration and a sticker',/happy/i.test(cele),cele.replace(/\n/g,' / ').slice(0,90));await shot('d04_done');
 const st=await ev(()=>{const A=window.FML.S.arc.molly;return {sticker:!!A.stickers.daycare,head:A.daycare.babies[0].head}});res('sticker saved and the dressed-up crown kept',st.sticker&&st.head==='crown',JSON.stringify(st));
 await ev(()=>{const b=document.querySelector('.mwcele [data-b]');if(b)b.click()});
 // tap directly on a baby in the scene
 const sp=await ev(()=>{const g=window.FML.loop.api.game();const B=g.babies[3];const THREEv=B.m.position.clone();const cam=null;return [B.x,B.z]});
 await tap('#mwBack');await L.sleep(800);const hub=await ev(()=>!!document.querySelector('.mwhub'));res('Home goes back to the hub',hub);
}catch(e){console.log('ERR',e.message);await shot('d_err')}
const errs=q.logs.filter(l=>!/AudioContext|GPU stall|GL Driver/.test(l));res('no console or WebGL errors',errs.length===0,errs.slice(0,3).join(' | '));await q.b.close()})()
