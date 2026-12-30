const L=require('./lib.js');const fs=require('fs');(async()=>{const storage=JSON.parse(fs.readFileSync('/home/user/qa/storage.json','utf8'));const before=(()=>{for(const k in storage){try{const o=JSON.parse(storage[k]);if(o&&o.arc&&o.arc.molly)return o.arc.molly}catch(e){}}return null})();
 const q=await L.start({storage});const {p,res,tap,shot,ev,A,waitLoad,layout}=q;
 try{res('a save from the earlier session exists',!!before,before?Object.keys(before).length+' fields':'none');await L.sleep(2500);await tap('text=Skip');await L.sleep(800);
 await ev(()=>window.FML.GREG.molly.start());await waitLoad();if(await ev(()=>!!document.querySelector('.mwcred')))await q.tapXY(200,400,900);await shot('s01_hub_after_reload');
 const a=await A();
 res('after closing and reopening: stickers kept',JSON.stringify(Object.keys(a.stickers||{}).sort())===JSON.stringify(Object.keys(before.stickers||{}).sort()),Object.keys(a.stickers||{}).join(','));
 res('after reopening: saved outfits kept',(a.saved||[]).length===(before.saved||[]).length&&(a.saved||[]).length>0&&a.saved[0].look.head===before.saved[0].look.head,(a.saved||[]).length+' outfits');
 res('after reopening: house furniture kept',(a.home.items||[]).length===(before.home.items||[]).length&&a.home.items.length>0,a.home.items.length+' pieces, wall '+a.home.wall);
 res('after reopening: island and its name kept',a.worlds[0].name===before.worlds[0].name&&a.worlds[0].items.length===before.worlds[0].items.length,a.worlds[0].name+', '+a.worlds[0].items.length+' pieces');
 res('after reopening: pet and its care kept',!!a.pet&&a.pet.food===before.pet.food,a.pet?a.pet.k+' food '+a.pet.food:'none');
 res('after reopening: Creative Director notes and names kept',(a.notes||[]).length===(before.notes||[]).length&&a.names.princess===before.names.princess,(a.notes||[]).length+' notes, princess called '+a.names.princess);
 res('after reopening: cupcakes and spoken help setting kept',a.cupcakes===before.cupcakes&&a.voice===before.voice,'cupcakes '+a.cupcakes+', voice '+a.voice);
 await tap('.mwtile[data-g="home"]');await waitLoad();await L.sleep(1500);await shot('s02_house_after_reload');res('after reopening: the house shows the furniture',await ev(()=>window.FML.loop.api.game().G.objs.length)>0,await ev(()=>window.FML.loop.api.game().G.objs.length)+' pieces drawn');
 // the saved look is what you explore in
 await ev(()=>window.FML.GREG.molly.start());await waitLoad();await tap('.mwtile[data-g="explore"]',{wait:500});await tap('#mcard [data-a="otter"]');await waitLoad(45000);await L.sleep(800);await shot('s03_explore_in_saved_look');
 const lk=await ev(()=>{const g=window.FML.loop.api.game();return g.P.look.k+' '+g.P.look.head});res('exploring uses the chosen character and outfit',lk===a.char+' '+a.looks[a.char].head,lk);
 // switching between screens many times should not leak or break
 const t0=Date.now();for(let i=0;i<6;i++){await ev(()=>window.FML.GREG.molly.start());await waitLoad();await tap('.mwtile[data-g="'+['dress','tea','home','cook','build','pet'][i]+'"]');await waitLoad()}const lo=await layout();const mem=await ev(()=>performance.memory?Math.round(performance.memory.usedJSHeapSize/1e6):0);res('12 quick screen changes in a row: still working, nothing shifted',lo.bottomOk&&!lo.scroll,JSON.stringify(lo)+' heap '+mem+'MB, '+Math.round((Date.now()-t0)/1000)+'s');
 // turning the phone sideways and back
 await p.setViewportSize({width:742,height:402});await L.sleep(1200);await shot('s04_landscape');const l2=await layout();await p.setViewportSize({width:402,height:742});await L.sleep(1200);const l3=await layout();res('turning the phone sideways and back keeps the game filling the screen',l2.bottomOk&&l3.bottomOk&&l3.h>600,'sideways '+l2.h+'px, upright '+l3.h+'px');
 // going to the background and back
 await ev(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))});await L.sleep(800);await ev(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'))});await L.sleep(800);const f0=await ev(()=>window.FML.loop.api.game().G.t);await L.sleep(1000);const f1=await ev(()=>window.FML.loop.api.game().G.t);res('leaving the app and coming back: the game keeps running',f1>f0,(f1-f0).toFixed(2)+'s of game time in 1s');
 }catch(e){console.log('ERR',e.message);await shot('s_err');res('save script ran',false,e.message)}
 const errs=q.logs.filter(l=>!/AudioContext|GL Driver Message|GPU stall/.test(l));res('no console errors after reopening',errs.length===0,errs.slice(0,4).join(' | '));q.save('/home/user/qa/qa_save.json');await q.b.close()})()
