const L=require('./lib.js');const OUT=__dirname+'/out';const W=+process.argv[2]||390,H=+process.argv[3]||844;
(async()=>{const q=await L.start({url:process.env.FML_URL||'http://127.0.0.1:8765/index.html',w:W,h:H});const {p,tap,ev,waitLoad,res,drag}=q;const shot=n=>p.screenshot({path:OUT+'/'+n+'.png'});
const cellXY=async(cx,cz)=>ev(({cx,cz})=>{const g=window.FML.loop.api.game();const sr=document.getElementById('stageWrap').getBoundingClientRect();const N=g.N;const CS=g.G.CS||1;let best=null,bd=1e9;for(let y=sr.top+120;y<sr.bottom-10;y+=6)for(let x=10;x<sr.width-10;x+=6){const c=g.cellAt(x,y-sr.top);if(c&&c.x===cx&&c.z===cz){const d=0;best=[x,y];return best}}return best},{cx,cz});
const items=()=>ev(()=>window.FML.loop.api.game().data.items.map(i=>[i.k,i.x,i.z,i.r||0]));
const path=(a,b,n=24)=>{const r=[];for(let i=0;i<=n;i++)r.push([a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n]);return r};
try{await L.sleep(2500);try{await tap('text=Skip')}catch(e){}await L.sleep(800);await ev(()=>window.FML.GREG.molly.start());await waitLoad();await q.tapXY(W/2,H/2,900);
 const lab=await ev(()=>document.querySelector('.mwtile[data-g="home"]').innerText);res('the house door is called Dream House',/Dream House/.test(lab),lab);
 await tap('.mwtile[data-g="home"]');await waitLoad();await L.sleep(1200);await shot('d00_start');
 const top=await ev(()=>{const r=[...document.querySelectorAll('.mwtop .mwb')].map(b=>b.getBoundingClientRect());return r.every(x=>x.right<=window.innerWidth+1&&x.left>=-1)});res('all top buttons fit on the screen',top);
 const n0=(await items()).length;const b0=await ev(()=>{const b=document.querySelector('#mwTray [data-p]');const r=b.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,b.dataset.p]});
 const N=await ev(()=>window.FML.loop.api.game().N);const mid=Math.floor(N/2);const target=await cellXY(mid,mid);
 await drag(path([b0[0],b0[1]],target,30),16);await L.sleep(600);const it1=await items();const placed=it1.length===n0+1&&it1[it1.length-1][0]===b0[2];res('dragging a piece from the tray onto the floor places it there',placed,JSON.stringify(it1[it1.length-1]));await shot('d01_dropped');
 const sel=await ev(()=>document.querySelector('#mwTray .mwit.on'));res('a drag does not also select the piece in the tray',!sel);
 const last=it1[it1.length-1];const from=await cellXY(last[1],last[2]);const to=await cellXY(Math.max(0,last[1]-2),Math.min(N-1,last[2]+1));await drag(path(from,to,24),20);await L.sleep(500);const it2=await items();const mv=it2[it2.length-1];res('dragging a placed piece moves it to a new spot',mv[1]!==last[1]||mv[2]!==last[2],JSON.stringify(last)+' to '+JSON.stringify(mv));await shot('d02_moved');
 await tap('#mwUndo',{wait:400});const it3=await items();const back=it3[it3.length-1];res('Undo puts a moved piece back',back[1]===last[1]&&back[2]===last[2],JSON.stringify(back));
 await tap('#mwUndo',{wait:400});const it4=await items();res('Undo again takes the new piece away',it4.length===n0,it4.length+' pieces');
 await drag(path([b0[0],b0[1]],target,30),16);await L.sleep(700);const it5=await items();const pc=it5[it5.length-1];const pp=await cellXY(pc[1],pc[2]);await q.tapXY(pp[0],pp[1],500);const pop=await ev(()=>!!document.querySelector('.mwpop'));if(pop){await tap('.mwpop [data-a="turn"]',{wait:300})}const it6=await items();res('tapping a piece still offers Turn, Color and Remove',pop&&it6[it6.length-1][3]===1,JSON.stringify(it6[it6.length-1]));
 await tap('#mwBack',{wait:1500});await tap('.mwtile[data-g="home"]');await waitLoad();await L.sleep(800);const it7=await items();res('the house is saved for next time',it7.length===it6.length,it7.length+' pieces');
}catch(e){console.log('ERR',e.message);await shot('d_err')}
const errs=q.logs.filter(l=>!/AudioContext|GPU stall|GL Driver/.test(l));res('no console or WebGL errors',errs.length===0,errs.slice(0,3).join(' | '));await q.b.close()})()
