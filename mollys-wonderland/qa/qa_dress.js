const L=require('./lib.js');(async()=>{const q=await L.start();const {p,res,tap,shot,ev,A,waitLoad,covered}=q;const t0=Date.now();
 try{await L.sleep(2500);await tap('text=Skip');await L.sleep(800);
 await ev(()=>window.FML.GREG.molly.start());await waitLoad();await shot('d00_credits');
 const cred=await ev(()=>!!document.querySelector('.mwcred'));res('opening credits show Molly as creator',cred&&await ev(()=>/Created and imagined by Molly/.test(document.querySelector('.mwcred').innerText)));
 await q.tapXY(200,400,900);res('credits close on a tap',!(await ev(()=>!!document.querySelector('.mwcred'))));
 const sw=await ev(()=>{const r=document.getElementById('stageWrap').getBoundingClientRect();return {h:r.height,panel:getComputedStyle(document.getElementById('panel')).display}});res('play area fills the screen (no bottom bar)',sw.h>600&&sw.panel==='none','stage '+Math.round(sw.h)+'px, bar '+sw.panel);
 await shot('d01_hub');
 const tiles=await ev(()=>[...document.querySelectorAll('.mwtile')].map(t=>t.dataset.g));let bad=[];for(const g of tiles){const c=await covered('.mwtile[data-g="'+g+'"]');if(c)bad.push(g+':'+c)}res('all 10 hub tiles fully visible and tappable',tiles.length===10&&!bad.length,bad.join(', '));
 for(const s2 of ['#mwOut','#mwVo']){const c=await covered(s2);res('hub top button '+s2+' tappable',!c,c)}
 // boutique
 await tap('.mwtile[data-g="dress"]');await waitLoad();await shot('d02_boutique');
 const chars=await ev(()=>[...document.querySelectorAll('#mwBody [data-who]')].map(b=>b.dataset.who));res('boutique shows 13 characters',chars.length===13,chars.join(','));
 let fails=[],taps=0;const heroSig=()=>ev(()=>{const h=window.FML.loop.api.game().hero();let n=0;h.traverse(o=>{if(o.isMesh)n++});return h.uuid+':'+n});
 for(const ch of chars){await tap('.mwtab[data-t="who"]',{wait:150});await tap('#mwBody [data-who="'+ch+'"]',{wait:300});taps++;const cur=(await A()).char;if(cur!==ch)fails.push(ch+' not selected');
  const tabs=await ev(()=>[...document.querySelectorAll('.mwtab')].map(b=>b.dataset.t).filter(t=>t!=='who'&&t!=='saved'));
  for(const tb of tabs){await tap('.mwtab[data-t="'+tb+'"]',{wait:150});
   const items=await ev(()=>{const B=document.getElementById('mwBody');return [...B.querySelectorAll('[data-sl],[data-out],[data-pat],[data-hair],[data-f]')].map(b=>{for(const k of ['sl','out','pat','hair'])if(b.dataset[k]!==undefined)return '[data-'+k+'="'+b.dataset[k]+'"]';return '[data-f="'+b.dataset.f+'"][data-c="'+b.dataset.c+'"]'})});
   const pick=items.length>9?items.filter((_,i)=>i%Math.ceil(items.length/9)===0||i===items.length-1):items;
   for(const it of pick){const before=await heroSig();const lk=await ev(s=>{const b=document.querySelector('#mwBody '+s);return b&&b.dataset.lk!==undefined},it);const c=await covered('#mwBody '+it);if(c==='missing'){fails.push(ch+'/'+tb+'/'+it+' missing after re-render');continue}if(c){await ev(s=>document.querySelector('#mwBody '+s).scrollIntoView({block:'center'}),it);await L.sleep(120)}
    const c2=await covered('#mwBody '+it);if(c2){fails.push(ch+'/'+tb+'/'+it+' '+c2);continue}
    await tap('#mwBody '+it,{wait:220});taps++;const after=await heroSig();const sel=await ev(s=>{const b=document.querySelector('#mwBody '+s);return b?(b.classList.contains('on')||b.classList.contains('lk')||!!b.closest('.mwrow')):false},it);
    if(!lk&&before===after&&!/data-f/.test(it))fails.push(ch+'/'+tb+'/'+it+' no visible change');}
  }
  const lo=await q.layout();if(lo.scroll||!lo.bottomOk)fails.push(ch+' layout shifted '+JSON.stringify(lo));if(['princess','mermaid','otter','flamingo','unicorn','kitten'].includes(ch))await shot('d03_'+ch)}
 res('every tab and item tapped on all 13 characters changes the 3D model',fails.length===0,taps+' taps; '+fails.slice(0,12).join(' | ')+(fails.length>12?' …+'+(fails.length-12):''));
 // a full look, saved and restored
 await tap('.mwtab[data-t="who"]');await tap('#mwBody [data-who="mermaid"]',{wait:300});await tap('.mwtab[data-t="head"]');await tap('#mwBody [data-sl="crown"]');await tap('.mwtab[data-t="colors"]');await tap('#mwBody [data-pat="stars"]');await tap('#mwBody [data-f="oc"][data-c="#9a6aff"]');await L.sleep(400);await shot('d04_mermaid_look');
 await tap('#mwSave',{wait:600});const cele=await ev(()=>!!document.querySelector('.mwcele'));await shot('d05_saved');if(cele)await tap('.mwcele [data-b]');const saved=(await A()).saved||[];res('Save outfit stores the look',saved.length>=1&&saved[0].k==='mermaid'&&saved[0].look.head==='crown');
 await tap('.mwtab[data-t="who"]');await tap('#mwBody [data-who="princess"]',{wait:300});await tap('.mwtab[data-t="saved"]',{wait:300});await L.sleep(1500);await shot('d06_myoutfits');await tap('#mwBody [data-sv="0"]',{wait:400});const st=await A();res('My outfits restores the saved look',st.char==='mermaid'&&st.looks.mermaid.head==='crown'&&st.looks.mermaid.outfit.pat==='stars');
 await q.save('/home/user/qa/qa_dress.json')}catch(e){console.log('ERR',e.message);await shot('d_err');q.res('dress script ran',false,e.message)}
 const errs=q.logs.filter(l=>!/AudioContext|GL Driver Message|GPU stall/.test(l));q.res('no console errors or shader errors',errs.length===0,errs.slice(0,4).join(' | '));q.save('/home/user/qa/qa_dress.json');console.log('secs',Math.round((Date.now()-t0)/1000));await q.b.close()})()
