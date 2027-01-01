const L=require('./lib.js');const OUT=__dirname+'/out';const W=+process.argv[2]||390,H=+process.argv[3]||844;
(async()=>{const q=await L.start({url:process.env.FML_URL||'http://127.0.0.1:8765/index.html',w:W,h:H});const {p,tap,ev,waitLoad,res}=q;const shot=n=>p.screenshot({path:OUT+'/'+n+'.png'});
try{await L.sleep(2500);try{await tap('text=Skip')}catch(e){}await L.sleep(800);await ev(()=>window.FML.GREG.molly.start());await waitLoad();await q.tapXY(W/2,H/2,900);
 const tile=await ev(()=>!!document.querySelector('.mwtile[data-g="palace"]'));res('the Mermaid Palace has its own door on the Wonderland home',tile);
 await tap('.mwtile[data-g="palace"]');await waitLoad();await L.sleep(1200);await shot('p00_start');
 const proj=async(kind,i)=>ev(({kind,i})=>{const g=window.FML.loop.api.game();const sr=document.getElementById('stageWrap').getBoundingClientRect();let o;if(kind==='pearl')o=g.G.pearls[i].p;else if(kind==='dol')o=g.G.dol[i].m;else o=g.G.spots[i].mk;const r=g.project(o);return [r[0]+sr.left,r[1]+sr.top,r[0]>-1e4]},{kind,i});
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const t0=Date.now();for(let i=0;i<12;i++){let tries=0;while(tries<16){const r=await ev(i=>{const g=window.FML.loop.api.game();const sr=document.getElementById('stageWrap').getBoundingClientRect();const P=g.G.pearls[i];const h=g.hero();const hp=g.project({getWorldPosition:v=>v.set(h.x,h.y,h.z)});return {got:P.got,dx:P.x-h.x,dz:P.z-h.z,hx:hp[0]+sr.left,hy:hp[1]+sr.top}},i);if(r.got)break;const d=Math.hypot(r.dx,r.dz);const k=Math.min(260,d*28)/d;await q.tapXY(clamp(r.hx+r.dx*k,20,W-20),clamp(r.hy+r.dz*k,190,H-80),1500);tries++}}
 const got=await ev(()=>window.FML.loop.api.game().G.got);res('tapping where to swim collects all twelve pearls',got===12,got+' pearls in '+Math.round((Date.now()-t0)/1000)+'s');await shot('p01_pearls');
 let met=0;for(let k=0;k<30&&met<2;k++){for(let i=0;i<2;i++){const m=await ev(i=>window.FML.loop.api.game().G.dol[i].met,i);if(m)continue;const [x,y]=await proj('dol',i);if(x>10&&x<W-10&&y>150&&y<H-70)await q.tapXY(x,y,150)}met=await ev(()=>window.FML.loop.api.game().G.met);if(met<2){const h=await ev(()=>window.FML.loop.api.game().hero());await q.tapXY(W/2,H*.35,900)}}
 res('tapping a dolphin says hello and it flips',met===2,met+' dolphins');await shot('p02_dolphin');
 await tap('#mwRoom',{wait:900});const mode=await ev(()=>window.FML.loop.api.game().G.mode);res('Throne room opens the room to decorate',mode==='room');
 for(const k of ['throne','lamp']){const [x,y]=await proj('spot',k);await q.tapXY(x,y,600)}
 const [tx,ty]=await proj('spot','throne');await q.tapXY(tx,ty-40,600);
 const deco=await ev(()=>JSON.stringify(window.FML.loop.api.game().G.deco));res('tapping glowing rings places and changes decorations',/"throne":1/.test(deco)&&/"lamp":0/.test(deco),deco);
 {const [x,y]=await proj('spot','rug');await q.tapXY(x,y,900)}await shot('p03_room');
 await L.sleep(800);const cele=await ev(()=>{const c=document.querySelector('.mwcele');return c?c.innerText:''});res('finishing all three goals celebrates with a sticker',/sparkles/i.test(cele)&&/sticker/i.test(cele),cele.replace(/\n/g,' / ').slice(0,90));
 if(cele){await tap('.mwcele [data-b="stay"]',{wait:400})}
 await tap('#mwBack',{wait:1500});await tap('.mwtile[data-g="palace"]');await waitLoad();await L.sleep(800);await tap('#mwRoom',{wait:800});
 const kept=await ev(()=>JSON.stringify(window.FML.loop.api.game().G.deco));res('decorations are still there after leaving and coming back',/"throne":1/.test(kept),kept);await shot('p04_return');
 const pearlsSaved=await ev(()=>{const s=JSON.parse(localStorage.getItem('fml.adventures.v2')||'{}');return ((s.arc||{}).molly||{}).tre.pearl});res('pearls are added to the treasure count',pearlsSaved>=12,String(pearlsSaved));
}catch(e){console.log('ERR',e.message);await shot('p_err')}
const errs=q.logs.filter(l=>!/AudioContext|GPU stall|GL Driver/.test(l));res('no console or WebGL errors',errs.length===0,errs.slice(0,3).join(' | '));await q.b.close()})()
