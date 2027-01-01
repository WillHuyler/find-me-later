const L=require('./lib.js');const W=390,H=844;
(async()=>{const q=await L.start({url:process.env.FML_URL||'http://127.0.0.1:8765/index.html',w:W,h:H});const {p,tap,ev,res}=q;
try{await L.sleep(2500);try{await tap('text=Skip')}catch(e){}await L.sleep(800);
 const ids=await ev(()=>Object.keys(window.FML.GREG));console.log('games',ids.length);let bad=[];
 for(const id of ids){const before=q.logs.length;let ok=true,why='';try{await ev(id=>{const g=window.FML.GREG[id];if(g.pick)g.pick();else if(g.start)g.start(1)},id);await L.sleep(1500);await ev(id=>{const g=window.FML.GREG[id];if(g.start&&g.pick){try{window.FML.arcadeHome()}catch(e){}g.start(1)}},id)}catch(e){ok=false;why=e.message.slice(0,80)}await L.sleep(3500);
  const st=await ev(()=>{const cv=[...document.querySelectorAll('canvas')].some(c=>c.offsetParent&&c.width>50);const txt=(document.getElementById('app')||document.body).innerText.length;return {cv,txt}});
  const errs=q.logs.slice(before).filter(l=>!/AudioContext|GPU stall|GL Driver|ImageUtils|^warning/.test(l));if(errs.length){ok=false;why=errs[0].slice(0,100)}if(!st.cv&&st.txt<40){ok=false;why=why||'blank screen'}
  if(!ok)bad.push(id+': '+why);await ev(()=>{try{window.FML.arcadeHome()}catch(e){}});await L.sleep(700)}
 res('every game in the arcade opens with no errors and no blank screen',bad.length===0,bad.length?bad.join(' | '):ids.length+' games');
}catch(e){console.log('ERR',e.message)}
await q.b.close()})()
