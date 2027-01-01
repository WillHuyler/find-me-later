const L=require('./lib.js');const OUT=__dirname+'/out';const W=+process.argv[2]||390,H=+process.argv[3]||844;
(async()=>{const q=await L.start({url:process.env.FML_URL||'http://127.0.0.1:8765/index.html',w:W,h:H});const {p,tap,ev,waitLoad,res}=q;const shot=n=>p.screenshot({path:OUT+'/'+n+'.png'});
try{await L.sleep(2500);try{await tap('text=Skip')}catch(e){}await L.sleep(800);await ev(()=>window.FML.GREG.molly.start());await waitLoad();await q.tapXY(W/2,H/2,900);
 await tap('.mwtile[data-g="runway"]');await waitLoad();await L.sleep(800);
 const nTh=await ev(()=>document.querySelectorAll('#mwTh [data-t]').length);res('five themed runways to pick from',nTh===5,nTh+' runways');
 const names=['Royal Ball','Beach Party','Mermaid Lagoon','Pirate Cove','Starry Night'];let okT=true;
 for(let i=0;i<5;i++){await tap(`#mwTh [data-t="${i}"]`,{wait:500});const r=await ev(()=>({t:window.FML.loop.api.game().G.theme,on:document.querySelector('#mwTh .on').dataset.t,g:document.getElementById('mwG').innerText}));if(r.t!==i||+r.on!==i||!r.g.includes(names[i]))okT=false;await shot('r0'+i+'_theme')}
 res('tapping a runway changes the stage and shows a single tick',okT);
 await tap('#mwTh [data-t="3"]',{wait:300});await tap('#mwWalk',{wait:300});
 let ph='';const t0=Date.now();while(Date.now()-t0<12000){ph=await ev(()=>window.FML.loop.api.game().G.phase);if(ph==='end')break;await L.sleep(250)}res('Walk! sends the character down the runway',ph==='end',ph);
 await L.sleep(500);const np=await ev(()=>document.querySelectorAll('.mwrwp [data-p]').length);res('six poses to choose from',np===6,np+' poses');
 await tap('.mwrwp [data-p="0"]',{wait:700});await shot('r10_twirl');await tap('.mwrwp [data-p="3"]',{wait:700});await shot('r11_jump');
 const mid=await ev(()=>document.getElementById('mwG').innerText);res('the goal counts down the poses left',/1 more pose/.test(mid),mid.replace(/\n/g,' / '));
 await tap('.mwrwp [data-p="3"]',{wait:400});const mid2=await ev(()=>document.getElementById('mwG').innerText);res('the same pose twice does not count twice',/1 more pose/.test(mid2),mid2.replace(/\n/g,' / '));
 await tap('.mwrwp [data-p="4"]',{wait:900});await shot('r12_finale');const fin=await ev(()=>window.FML.loop.api.game().G.fin>0);res('the third pose starts the confetti finale',fin);
 await L.sleep(3200);const cele=await ev(()=>{const c=document.querySelector('.mwcele');return c?c.innerText:''});res('the show ends with the judges and a celebration',/judges say/i.test(cele),cele.replace(/\n/g,' / ').slice(0,90));await shot('r13_cele');
 const kept=await ev(()=>{const s=JSON.parse(localStorage.getItem('fml.adventures.v2')||'{}');const m=(s.arc||{}).molly||{};return JSON.stringify(m).includes('"rwTheme":3')});res('the chosen runway is remembered',kept);
}catch(e){console.log('ERR',e.message);await shot('r_err')}
const errs=q.logs.filter(l=>!/AudioContext|GPU stall|GL Driver/.test(l));res('no console or WebGL errors',errs.length===0,errs.slice(0,3).join(' | '));await q.b.close()})()
