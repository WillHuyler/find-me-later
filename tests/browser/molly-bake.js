const L=require('./lib.js');const OUT=__dirname+'/out';const W=390,H=844;
(async()=>{const q=await L.start({url:process.env.FML_URL||'http://127.0.0.1:8765/index.html',w:W,h:H});const {p,tap,ev,waitLoad,res,drag}=q;const shot=n=>p.screenshot({path:OUT+'/'+n+'.png'});
const scr=async fn=>ev(fn);
try{await L.sleep(2500);try{await tap('text=Skip')}catch(e){}await L.sleep(800);await ev(()=>window.FML.GREG.molly.start());await waitLoad();await q.tapXY(W/2,H/2,900);
 await tap('.mwtile[data-g="cook"]');await waitLoad();await L.sleep(500);
 const pos=async(sel)=>ev(sel=>{const g=window.FML.loop.api.game();const sr=document.getElementById('stageWrap').getBoundingClientRect();const list=sel==='jars'?g.jars:sel==='tops'?g.tops:null;const o=list?list:null;const pr=x=>{const r=g.project(x);const a=Array.isArray(r)?r:[r.x,r.y];return [a[0]+sr.left,a[1]+sr.top]};if(list)return list.map(pr);return null},sel);
 const jars=await pos('jars');for(const j of jars){await q.tapXY(j[0],j[1]-8,250)}
 let st=await ev(()=>window.FML.loop.api.game().G.step);res('tapping the four jars fills the bowl',st===1,'step '+st);
 const bc=await ev(()=>{const g=window.FML.loop.api.game();const sr=document.getElementById('stageWrap').getBoundingClientRect();const r=g.project({getWorldPosition:v=>v.set(.15,1.55,-1)});const a=Array.isArray(r)?r:[r.x,r.y];return [a[0]+sr.left,a[1]+sr.top]});
 const path=[];for(let i=0;i<60;i++){const a=i/8;path.push([bc[0]+Math.cos(a)*45,bc[1]+Math.sin(a)*25])}await drag(path,16);await drag(path,16);
 st=await ev(()=>window.FML.loop.api.game().G.step);res('swirling a finger stirs the batter',st===2,'step '+st);
 const ov=await ev(()=>{const g=window.FML.loop.api.game();const sr=document.getElementById('stageWrap').getBoundingClientRect();const r=g.project({getWorldPosition:v=>v.set(1.85,1.63,-1.35)});const a=Array.isArray(r)?r:[r.x,r.y];return [a[0]+sr.left,a[1]+sr.top]});await q.tapXY(ov[0],ov[1],300);
 let t0=Date.now();while(Date.now()-t0<10000){st=await ev(()=>window.FML.loop.api.game().G.step);if(st===4)break;await L.sleep(250)}res('tapping the oven bakes the cupcake',st===4,'step '+st);
 await L.sleep(1800);const cu=await ev(()=>{const g=window.FML.loop.api.game();const sr=document.getElementById('stageWrap').getBoundingClientRect();const r=g.project({getWorldPosition:v=>v.set(0,1.78,0)});const a=Array.isArray(r)?r:[r.x,r.y];return [a[0]+sr.left,a[1]+sr.top]});
 const sw=[];for(let i=0;i<70;i++){const a=i/70*Math.PI*4;const rr=28-i*.35;sw.push([cu[0]+Math.cos(a)*rr,cu[1]+Math.sin(a)*rr*.5])}await drag(sw,16);await tap('#mwFrost [data-fc="#a8e0ff"]',{wait:150});const sw2=sw.map(([x,y])=>[x+4,y-6]).slice(20,60);await drag(sw2,16);
 const nb=await ev(()=>window.FML.loop.api.game().G.beadN||0);res('dragging a finger over the cupcake pipes frosting',nb>40,nb+' frosting dots');
 const tops=await pos('tops');await q.tapXY(tops[0][0],tops[0][1]-6,300);await q.tapXY(tops[1][0],tops[1][1]-6,300);await L.sleep(300);await shot('b01_piped');
 await tap('#mwFin',{wait:600});const cele=await ev(()=>{const c=document.querySelector('.mwcele');return c?c.innerText:''});res('All done finishes with a celebration',/cupcake/i.test(cele),cele.replace(/\n/g,' / ').slice(0,60));
}catch(e){console.log('ERR',e.message);await shot('b_err')}
const errs=q.logs.filter(l=>!/AudioContext|GPU stall|GL Driver/.test(l));res('no console or WebGL errors',errs.length===0,errs.slice(0,3).join(' | '));await q.b.close()})()
