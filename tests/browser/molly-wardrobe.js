// Molly wardrobe checks: upright turntable for all 13, no flips on select, thumbnails ready, nothing over the face
const L=require('./lib.js');const fs=require('fs');const OUT=process.env.OUT||require('path').join(__dirname,'out');fs.mkdirSync(OUT,{recursive:true});
const W=+(process.argv[2]||390),H=+(process.argv[3]||844);
(async()=>{const q=await L.start({url:(process.env.FML_URL||'http://127.0.0.1:8765/index.html'),w:W,h:H});const {p,tap,ev,waitLoad,res,drag}=q;const shot=n=>p.screenshot({path:OUT+'/'+n+'_'+W+'x'+H+'.png'});
try{await L.sleep(2500);try{await tap('text=Skip')}catch(e){}await L.sleep(800);
 await ev(()=>window.FML.GREG.molly.start());await waitLoad();await q.tapXY(W/2,H/2,900);await L.sleep(300);
 await tap('.mwtile[data-g="dress"]');await waitLoad();await L.sleep(100);
 const ph=await ev(()=>document.querySelectorAll('#mwBody .mwph:not(.off)').length);res('character pictures are ready when the boutique opens (no placeholders)',ph===0,ph+' placeholders');await shot('w01_open');
 const up=()=>ev(()=>{const g=window.FML.loop.api.game();const b=g.hero().userData.body;b.updateMatrixWorld(true);const e=b.matrixWorld.elements;return +e[5].toFixed(3)});// y of the body's up axis
 const chars=await ev(()=>[...document.querySelectorAll('#mwBody [data-who]')].map(b=>b.dataset.who));let worst=1,bad=[];
 const faceBox=()=>ev(()=>{const g=window.FML.loop.api.game();const h=g.hero();const THREE=window.FML_THREE||null;return null});
 for(const ch of chars){await tap('.mwtab[data-t="who"]',{wait:120});await tap('#mwBody [data-who="'+ch+'"]',{wait:60});let mn=1;
  for(let i=0;i<14;i++){mn=Math.min(mn,await up());await L.sleep(70)}
  // drag across, then up and down, which must never tip it
  const cx=W/2,cy=Math.round(H*.25);const path=[];for(let i=0;i<=12;i++)path.push([cx-120+i*20,cy+(i%2?30:-30)]);await drag(path,20);for(let i=0;i<6;i++){mn=Math.min(mn,await up());await L.sleep(60)}
  const vpath=[];for(let i=0;i<=10;i++)vpath.push([cx,cy-80+i*16]);await drag(vpath,20);for(let i=0;i<6;i++){mn=Math.min(mn,await up());await L.sleep(60)}
  worst=Math.min(worst,mn);if(mn<.97)bad.push(ch+':'+mn)}
 res('all 13 characters stay upright through selection, sideways drags and up-down drags',bad.length===0,'lowest up-axis '+worst+(bad.length?' bad '+bad.join(','):''));
 // full 360 with the arrow button: 8 quarter-turn steps
 await tap('.mwtab[data-t="who"]');await tap('#mwBody [data-who="otter"]',{wait:200});const angs=[];let mn=1;for(let i=0;i<8;i++){await tap('#mwTR',{wait:500});angs.push(await ev(()=>+window.FML.loop.api.game().facing().toFixed(2)));mn=Math.min(mn,await up());if(i===3)await shot('w02_otter_back')}
 res('the turn button goes all the way around in 8 steps and stays upright',Math.abs(angs[7]%6.283)<.1||Math.abs(angs[7]-6.283)<.1,angs.join(' ')+' up '+mn);
 // drag turns it
 const a0=await ev(()=>window.FML.loop.api.game().facing());await drag([[W/2-80,H*.25],[W/2-40,H*.25],[W/2,H*.25],[W/2+40,H*.25]],30);await L.sleep(400);const a1=await ev(()=>window.FML.loop.api.game().facing());res('a sideways finger drag turns the character',Math.abs(a1-a0)>.4,(a1-a0).toFixed(2));
 await tap('#mwTF',{wait:900});const a2=await ev(()=>window.FML.loop.api.game().facing());res('Face me turns it back to the front',a2<.05||a2>6.23,a2.toFixed(3));
 // pinch zoom with two touch points
 const st=await ev(()=>{const r=document.getElementById('stageWrap').getBoundingClientRect();const land=document.getElementById('ccw').classList.contains('mwland');return {x:r.left+r.width*(land?.21:.5),y:r.top+r.height*(land?.55:.25)}});const PX=st.x,PY=st.y;await q.touch('touchStart',[[PX-30,PY,0],[PX+30,PY,1]]);for(let i=1;i<=8;i++){await q.touch('touchMove',[[PX-30-i*6,PY,0],[PX+30+i*6,PY,1]]);await L.sleep(20)}await q.touch('touchEnd',[]);await L.sleep(200);const z=await ev(()=>window.FML.loop.api.game().G.zoom||1);res('two-finger pinch zooms in',z>1.3,'zoom '+z.toFixed(2));await shot('w03_zoom');await tap('#mwTF',{wait:600});
 // nothing on top of the face: project the head into the screen and check what sits there
 const face=await ev(()=>{const g=window.FML.loop.api.game();const h=g.hero();const hp=h.userData.parts.head;if(!hp)return null;const r=g.project(hp);const a=Array.isArray(r)?r:[r.x,r.y];const sr=document.getElementById('stageWrap').getBoundingClientRect();return [a[0]+sr.left,a[1]+sr.top]});
 let fc='';if(face){const el=await ev(([x,y])=>{const t=document.elementFromPoint(x,y);return t?(t.id||t.className||t.tagName):''},[face[0],face[1]]);fc=el}res('nothing covers the character\'s face',face&&(fc==='ccw'||fc==='ccv'),face?('face at '+face.map(n=>Math.round(n)).join(',')+' -> '+fc):'no project()');
 // outfits tab: real pictures, and the worn one is marked
 await tap('.mwtab[data-t="outfit"]');await p.waitForFunction(()=>!document.querySelector('#mwBody .mwph:not(.off)'),null,{timeout:8000}).catch(()=>{});const o=await ev(()=>({imgs:document.querySelectorAll('#mwBody [data-out] img').length,n:document.querySelectorAll('#mwBody [data-out]').length,on:document.querySelectorAll('#mwBody [data-out].on').length,sq:[...document.querySelectorAll('#mwBody [data-out] span')].filter(s=>!s.classList.contains('nw')).length}));res('every outfit button shows a 3D picture of the outfit on this character, and exactly one is marked',o.imgs===o.n&&o.on===1,JSON.stringify(o));await shot('w04_outfits');
 await tap('#mwBody [data-out="pirate"]',{wait:600});await L.sleep(900);await shot('w05_otter_pirate');const nm=await ev(()=>document.getElementById('mwNm').innerText);res('the name row says what is being worn',/Pirate/i.test(nm),nm.replace(/\n/g,' / '));
 await tap('.mwtab[data-t="head"]');await p.waitForFunction(()=>!document.querySelector('#mwBody .mwph:not(.off)'),null,{timeout:8000}).catch(()=>{});const hd=await ev(()=>({imgs:document.querySelectorAll('#mwBody [data-sl] img').length,lk:document.querySelectorAll('#mwBody [data-sl].lk').length,n:document.querySelectorAll('#mwBody [data-sl]').length}));res('hat buttons show pictures (surprises stay hidden)',hd.imgs+hd.lk===hd.n,JSON.stringify(hd));await shot('w06_hats');
 await tap('.mwtab[data-t="who"]');await tap('#mwBody [data-who="princess"]',{wait:300});await tap('.mwtab[data-t="hair"]');await L.sleep(1200);await shot('w07_princess_hair');
}catch(e){console.log('ERR',e.message);await shot('err')}
const errs=q.logs.filter(l=>!/AudioContext|GPU stall|GL Driver/.test(l));res('no console or WebGL errors',errs.length===0,errs.slice(0,3).join(' | '));await q.b.close()})()
