const L=require('./lib.js');(async()=>{const AREAS=(process.argv[2]||'otter,lagoon,flamingo,village,unicorn,axolotl,beach').split(',');const q=await L.start();const {p,res,tap,shot,ev,A,waitLoad,layout}=q;const t0=Date.now();
 const g=(src)=>ev(src);
 const home=async()=>{await ev(()=>window.FML.GREG.molly.start());await waitLoad();if(await ev(()=>!!document.querySelector('.mwcred')))await q.tapXY(200,400,900)};
 // the joystick: a real finger held on the left side of the screen
 let held=false,origin=null;const stick=async(jx,jy)=>{if(!origin){origin=await ev(()=>{const z=document.querySelector('#ccw .mwzone:not(.r)');const r=z.getBoundingClientRect();return [r.left+r.width*.45,r.top+r.height*.62]})}if(!held){await q.touch('touchStart',[[origin[0],origin[1],7]]);held=true}await q.touch('touchMove',[[origin[0]+jx*56,origin[1]+jy*56,7]])};
 const release=async()=>{if(held){await q.touch('touchEnd',[]);held=false}};
 const walkTo=async(tx,tz,r,ms)=>{const end=Date.now()+(ms||60000);let lastD=1e9,stuck=0;while(Date.now()<end){const s=await ev(()=>{const a=window.FML.loop.api.game();return [a.P.x,a.P.z,a.G.camYaw]});const dx=tx-s[0],dz=tz-s[1],d=Math.hypot(dx,dz);if(d<r){await release();return true}let mx=dx/d,mz=dz/d;if(stuck>6){const an=(Math.random()-.5)*2.4;const c=Math.cos(an),sn=Math.sin(an);[mx,mz]=[mx*c-mz*sn,mx*sn+mz*c]}const cy=s[2];let jx=mx*Math.cos(cy)-mz*Math.sin(cy),jy=mx*Math.sin(cy)+mz*Math.cos(cy);await stick(jx,jy);await L.sleep(220);if(d>lastD-.05)stuck++;else stuck=Math.max(0,stuck-1);lastD=d}await release();return false};
 const R=[];
 try{await L.sleep(2500);await tap('text=Skip');await L.sleep(800);
 for(const area of AREAS){await home();origin=null;await tap('.mwtile[data-g="explore"]',{wait:500});await tap('#mcard [data-a="'+area+'"]');await waitLoad(45000);await L.sleep(800);
  const lo=await layout();res(area+': land opens and fills the screen',lo.bottomOk&&!lo.scroll&&lo.h>600,JSON.stringify(lo));await shot('e_'+area+'_0');
  // a little walk with the joystick to prove movement
  const p0=await ev(()=>{const a=window.FML.loop.api.game();return [a.P.x,a.P.z]});await stick(0,-1);await L.sleep(1500);await release();const p1=await ev(()=>{const a=window.FML.loop.api.game();return [a.P.x,a.P.z]});res(area+': joystick moves the character',Math.hypot(p1[0]-p0[0],p1[1]-p0[1])>.8,'moved '+Math.hypot(p1[0]-p0[0],p1[1]-p0[1]).toFixed(1));
  const friends=await ev(()=>window.FML.loop.api.game().NP.map(n=>({id:n.f.id,adv:n.f.adv})));
  for(const f of friends){if(!f.adv)continue;const done0=(await A()).adv||{};if(done0[f.adv])continue;
   const fp=await ev(id=>{const n=window.FML.loop.api.game().NP.find(q=>q.f.id===id);return [n.x,n.z]},f.id);const reached=await walkTo(fp[0],fp[1],2.4,70000);
   // friends wander: keep trying until the Talk button is for this friend
   let talkOk=false;for(let k=0;k<6&&!talkOk;k++){const st=await ev(id=>{const a=window.FML.loop.api.game();return {near:a.G.near&&a.G.near.f.id,x:a.NP.find(q=>q.f.id===id).x,z:a.NP.find(q=>q.f.id===id).z}},f.id);if(st.near===f.id){talkOk=true;break}await walkTo(st.x,st.z,1.6,15000)}
   if(!talkOk){R.push(f.adv+':could not reach friend');continue}
   await tap('#mwAct',{wait:500});const yes=await ev(()=>!!document.querySelector('.mwbub [data-b="yes"]'));if(!yes){R.push(f.adv+':no offer ('+(await ev(()=>{const b=document.querySelector('.mwbub');return b?b.innerText.slice(0,60):'no bubble'}))+')');const by=await ev(()=>!!document.querySelector('.mwbub [data-b]'));if(by)await tap('.mwbub [data-b]');continue}
   await tap('.mwbub [data-b="yes"]',{wait:600});
   const type=await ev(()=>{const g0=window.FML.loop.api.game();const a=g0.ADV&&g0.ADV.active;return a?a.type:(document.querySelector('#mwWalk')?'runway':'none')});
   if(type==='runway'){await waitLoad();await tap('#mwWalk');await p.waitForFunction(()=>!!document.querySelector('#mwB [data-p]'),null,{timeout:40000});for(const k of [0,1,2])await tap('#mwB [data-p="'+k+'"]',{wait:900});await p.waitForFunction(()=>!!document.querySelector('.mwcele'),null,{timeout:15000});await tap('.mwcele [data-b="home"]',{wait:800});await waitLoad(45000);origin=null;R.push(f.adv+':'+(((await A()).adv||{})[f.adv]?'done':'FAIL'));continue}
   const tEnd=Date.now()+240000;let guard=0;
   while(Date.now()<tEnd&&guard++<80){const t=await ev(()=>{const a=window.FML.loop.api.game();const ad=a.ADV,ac=ad.active;if(!ac)return null;const P=a.P;let best=null,bd=1e9;const c=[];
     if(ac.type==='collect'||ac.type==='find')ad.targets.forEach(t=>{if(a.items.includes(t))c.push([t.x,t.z,t.m.position.y,'item'])});
     if(ac.type==='gather'){const fr=ad.targets.filter(t=>!t.follow);if(fr.length)fr.forEach(t=>c.push([t.x,t.z,0,'baby']));else{const gv=a.NP.find(n=>n.f.id===ac.giver);c.push([gv.x,gv.z,0,'giver'])}}
     if(ac.type==='visit')ad.targets.forEach(t=>{if(!t.done)c.push([t.x,t.z,0,ac.dance?'dance':ac.act?'act':ac.wait?'wait':'spot'])});
     if(ac.type==='talk')ad.targets.forEach(t=>{if(!t.done)c.push([t.n.x,t.n.z,0,'talk:'+t.n.f.id])});if(ac.type==='dancewith')ad.targets.forEach(t=>{if(!t.done)c.push([t.n.x,t.n.z,0,'dancew'])});
     if(ac.type==='dress'){const gv=a.NP.find(n=>n.f.id===ac.giver);c.push([gv.x,gv.z,0,'dress:'+ac.col])}
     for(const q2 of c){const d=Math.hypot(q2[0]-P.x,q2[1]-P.z);if(d<bd){bd=d;best=q2}}return best?{x:best[0],z:best[1],y:best[2],k:best[3],py:P.y,under:!!a.G.area.under}:null});
    if(!t)break;
    const rad=t.k==='item'?.7:t.k==='baby'?1.2:t.k==='giver'?2.6:t.k.startsWith('talk')||t.k==='dancew'||t.k.startsWith('dress')?2.2:1.1;await walkTo(t.x,t.z,rad,40000);
    if(t.k==='item'&&t.under){const want=t.y-.5;for(let k=0;k<12;k++){const py=await ev(()=>window.FML.loop.api.game().P.y);if(Math.abs(py-want)<.6)break;const b=py<want?'#mwUp':'#mwDn';const bb=await q.box(b);await q.touch('touchStart',[[bb.x+bb.width/2,bb.y+bb.height/2,9]]);await L.sleep(350);await q.touch('touchEnd',[])}await walkTo(t.x,t.z,.6,8000)}
    if(t.k==='dance'||t.k==='dancew'){await tap('#mwDance',{wait:600})}
    if(t.k==='act'){for(let k=0;k<3;k++){if(await ev(()=>{const a=window.FML.loop.api.game();return !document.getElementById('mwAct').hidden&&a.G.actPrompt&&a.G.actPrompt.kind==='act'}))await tap('#mwAct',{wait:400})}}
    if(t.k==='wait'){await L.sleep(4500)}
    if(t.k.startsWith('talk')){if(await ev(()=>!document.getElementById('mwAct').hidden)){await tap('#mwAct',{wait:500});if(await ev(()=>!!document.querySelector('.mwbub [data-b="bye"]')&&!document.querySelector('.mwcele')))await tap('.mwbub [data-b="bye"]',{wait:300})}}
    if(t.k.startsWith('dress')){// go change at the boutique like a player would, using the shop door in the village
     await tap('#mwAct',{wait:500});const shopB=await ev(()=>!!document.querySelector('.mwbub [data-b="shop"]'));if(shopB){await tap('.mwbub [data-b="shop"]');await waitLoad();await tap('.mwtab[data-t="outfit"]');await tap('#mwBody [data-out="dress"]');await tap('.mwtab[data-t="colors"]');await tap('#mwBody [data-f="oc"][data-c="'+t.k.split(':')[1]+'"]');await tap('#mwBack');await waitLoad(45000);origin=null;
      const ac2=await ev(()=>!!window.FML.loop.api.game().ADV.active);if(!ac2){const gv=await ev(()=>{const a=window.FML.loop.api.game();const ad=a.G.area.adv.find(x=>x.type==='dress');return ad.giver});// restart the ask after coming back
       const fp2=await ev(id=>{const n=window.FML.loop.api.game().NP.find(q=>q.f.id===id);return [n.x,n.z]},gv);await walkTo(fp2[0],fp2[1],2,40000);await tap('#mwAct',{wait:500});if(await ev(()=>!!document.querySelector('.mwbub [data-b="yes"]')))await tap('.mwbub [data-b="yes"]',{wait:500});}}
     else if(await ev(()=>!!document.querySelector('.mwbub [data-b="bye"]')))await tap('.mwbub [data-b="bye"]',{wait:300})}
    if(await ev(()=>!!document.querySelector('.mwcele')))break}
   const cel=await p.waitForFunction(()=>!!document.querySelector('.mwcele'),null,{timeout:8000}).then(()=>true).catch(()=>false);if(cel){await shot('e_'+area+'_'+f.adv);await tap('.mwcele [data-b="ok"]',{wait:500})}
   const okA=((await A()).adv||{})[f.adv];if(!okA){console.log('DEBUG',f.adv,JSON.stringify(await ev(()=>{const a=window.FML.loop.api.game();const ad=a.ADV;return {P:[a.P.x.toFixed(1),a.P.z.toFixed(1)],act:ad.active&&ad.active.id,acts:ad.acts,t:ad.targets.map(t=>[t.x,t.z,t.done]),prompt:a.G.actPrompt&&a.G.actPrompt.kind,btn:document.getElementById('mwAct').hidden}})));await shot('e_fail_'+f.adv)}
   R.push(f.adv+':'+(okA?'done':'FAIL'))}
  console.log(area,R.slice(-3).join(' '))}
 }catch(e){console.log('ERR',e.message);await shot('e_err');res('explore script ran',false,e.message)}
 const n=R.filter(r=>r.endsWith(':done')).length;res('adventures finished by joystick and touch',n===AREAS.length*3,n+' of '+AREAS.length*3+': '+R.join(' '));
 const errs=q.logs.filter(l=>!/AudioContext|GL Driver Message|GPU stall/.test(l));res('no console errors while exploring',errs.length===0,errs.slice(0,4).join(' | '));q.save('/home/user/qa/qa_explore_'+AREAS.join('_')+'.json');console.log('secs',Math.round((Date.now()-t0)/1000));await q.b.close()})()
