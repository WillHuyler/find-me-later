const T=require('/home/user/gltest/tscene.js');T.renderer.toneMapping=T.THREE.ACESFilmicToneMapping;T.renderer.outputColorSpace=T.THREE.SRGBColorSpace;T.renderer.shadowMap.enabled=true;
const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0].replace("w.Element.prototype.scrollIntoView=function(){};","w.Element.prototype.scrollIntoView=function(){};for(const k of ['Uint8Array','Uint16Array','Uint32Array','Int8Array','Int16Array','Int32Array','Float32Array','Float64Array','Uint8ClampedArray','ArrayBuffer','DataView'])w[k]=global[k];w.FML_CCLIBS=()=>Promise.resolve([T.THREE,null]);w.FML_CCRENDER=()=>T.renderer;const gb=w.Element.prototype.getBoundingClientRect;w.Element.prototype.getBoundingClientRect=function(){if(this.id==='stageWrap')return {left:0,top:0,width:VW,height:VH};return gb.call(this)};");
const MODE=process.argv[4]||'all',SH=process.argv[5]||'';
eval(src+`(async()=>{await until(()=>W.FML&&W.FML.GREG);const F=W.FML;const errs=[];W.addEventListener('error',e=>errs.push(e.message));
 const st=n=>{for(let i=0;i<n;i++)F.loop.api.step(1/30)};const g=()=>F.loop.api.game();const w=()=>D.getElementById('ccw');
 const wait=async(f,m)=>{await until(f,{max:m||8000})};const click=sel=>{const b=(w()&&w().querySelector(sel))||D.querySelector(sel);if(!b)throw new Error('missing '+sel);b.click();return b};
 const cele=async(b)=>{await sleep(20);const c=w().querySelector('.mwcele [data-b="'+(b||'ok')+'"]')||w().querySelector('.mwcele [data-b]');if(c){c.click();await sleep(20);return true}return false};
 const loaded=async()=>{await wait(()=>F.loop&&F.loop.api&&F.loop.api.game&&w()&&!w().querySelector('.load'));await sleep(40);st(2)};
 F.GREG.molly.start();await loaded();st(20);log('hub tiles',w().querySelectorAll('.mwtile').length,'credits',!!w().querySelector('.mwcred'));if(SH)T.save('mw_'+SH+'_credits.png');await sleep(40);st(5);if(SH)T.save('mw_'+SH+'_hub.png');
 const A=F.S.arc.molly;
 if(MODE==='all'||MODE==='adv'){
  const results=[];
  for(const area of ['otter','lagoon','flamingo','village','unicorn','axolotl','beach']){
   F.GREG.molly.start();await loaded();click('[data-g="explore"]');await sleep(20);click('#mcard [data-a="'+area+'"]');await loaded();st(10);const G=g();
   if(SH)T.save('mw_'+SH+'_'+area+'.png');
   for(const n0 of G.NP.slice()){const a=G.G.area.adv.find(x=>x.id===n0.f.adv);if(!a||A.adv[a.id])continue;
    const gg=g();const n=gg.NP.find(q=>q.f.id===n0.f.id);for(let tr=0;tr<12;tr++){const an=tr*.52;gg.P.x=n.x+Math.cos(an)*.9;gg.P.z=n.z+Math.sin(an)*.9;st(2);if(gg.G.near===n)break}if(gg.G.near!==n){results.push(a.id+':nonear');continue}
    const act=w().querySelector('#mwAct');if(!act||act.hidden){results.push(a.id+':noact');continue}act.click();await sleep(10);const yes=w().querySelector('.mwbub [data-b="yes"]');if(!yes){results.push(a.id+':nooffer');continue}yes.click();await sleep(30);
    if(a.type==='runway'){await loaded();click('#mwWalk');st(150);for(const p of [0,1,2]){click('[data-p="'+p+'"]');st(10)}await sleep(30);st(2);if(SH)T.save('mw_'+SH+'_runway.png');await cele('home');await loaded();results.push(a.id+':'+(A.adv[a.id]?'done':'FAIL'));continue}
    st(3);const g2=g(),AD=g2.ADV;let guard=0;
    const go=(x,z,y)=>{g2.P.x=x;g2.P.z=z;if(y!=null)g2.P.y=y;st(4)};
    if(a.type==='collect'||a.type==='find'){for(const t of AD.targets.slice()){if(!t.m){log('bad target',a.id,Object.keys(t).join(','),AD.active&&AD.active.id);continue}go(t.x,t.z,t.m.position.y-.5)}}
    if(a.type==='gather'){for(const t of AD.targets)go(t.x,t.z);const gv=g2.NP.find(q=>q.f.id===a.giver);for(let k=0;k<30&&AD.active;k++)go(gv.x+.5,gv.z+.5);if(AD.active)log('gather',a.id,AD.targets.map(t=>(t.follow?'F':'-')+Math.hypot(t.x-gv.x,t.z-gv.z).toFixed(1)).join(' '))}
    if(a.type==='visit'){for(const t of AD.targets.slice()){go(t.x,t.z);if(a.dance){g2.dance();st(2)}if(a.act){for(let k=0;k<(a.acts||1);k++){click('#mwAct');st(2)}}if(a.wait)st(100)}}
    if(a.type==='talk'){for(const t of AD.targets.slice()){go(t.n.x+1,t.n.z+1);click('#mwAct');await sleep(5);const b=w().querySelector('.mwbub [data-b="bye"]');if(b)b.click();st(2)}}
    if(a.type==='dancewith'){for(const t of AD.targets.slice()){go(t.n.x+1,t.n.z+1);g2.dance();st(3)}}
    if(a.type==='dress'){const L=F.S.arc.molly.looks[F.S.arc.molly.char];L.outfit.type='dress';L.outfit.col=a.col;const gv=g2.NP.find(q=>q.f.id===a.giver);go(gv.x+1,gv.z+1);click('#mwAct');await sleep(5);const b=w().querySelector('.mwbub [data-b="bye"]');if(b)b.click();st(3)}
    st(5);await sleep(20);if(SH&&!A['shot_'+area]){T.save('mw_'+SH+'_'+area+'_done.png');A['shot_'+area]=1}const ok=await cele('ok');results.push(a.id+':'+(A.adv[a.id]?'done':'FAIL')+(ok?'':'(nocele)'))}
  }
  log('adventures',results.filter(r=>r.includes(':done')).length,'of 21',results.join(' '));log('unlocks',Object.keys(A.unlock).join(','))}
 if(MODE==='all'||MODE==='make'){
  F.GREG.molly.start();await loaded();click('[data-g="dress"]');await loaded();
  for(const t of ['who','outfit','colors','hair','head','face','neck','back','hand','feet','saved']){const b=w().querySelector('.mwtab[data-t="'+t+'"]');if(b)b.click();await sleep(5)}
  w().querySelector('.mwtab[data-t="who"]').click();await sleep(5);const ims=[...w().querySelectorAll('#mwBody img')];const thumbs=ims.filter(i=>i.src&&i.src.startsWith('data:image')).length;log('wardrobe thumbs',thumbs,'of',ims.length,'err',W.__mwThumbErr,'src',ims[0]&&ims[0].src.slice(0,30));
  click('[data-who="mermaid"]');w().querySelector('.mwtab[data-t="head"]').click();await sleep(5);click('[data-sl="crown"]');w().querySelector('.mwtab[data-t="colors"]').click();await sleep(5);click('[data-pat="stars"]');click('[data-f="oc"][data-c="#9a6aff"]');st(30);if(SH)T.save('mw_'+SH+'_wardrobe.png');click('#mwSave');await cele('ok');log('saved outfits',A.saved.length,'char',A.char);
  click('#mwRun2');await loaded();click('#mwWalk');st(150);for(const p of [0,1,2]){click('[data-p="'+p+'"]');st(8)}await sleep(30);st(2);log('runway sticker',!!A.stickers.runway);if(SH)T.save('mw_'+SH+'_runway2.png');await cele('home');await loaded();
  click('[data-g="tea"]');await loaded();st(10);const tg=g();const ev=(t,x,y)=>{const e=new W.Event(t,{bubbles:true});e.pointerId=3;e.clientX=x;e.clientY=y;w().dispatchEvent(e)};
  for(let i=0;i<4;i++){const p=tg.project(tg.cups[i],.06);ev('pointerdown',p[0],p[1]);ev('pointerup',p[0],p[1]);st(20)}const tray=tg.pick&&null;for(let i=0;i<4;i++){const c=tg.G;const p=tg.project({getWorldPosition:v=>v.set(.35,.9,-.25)},0);ev('pointerdown',p[0],p[1]);ev('pointerup',p[0],p[1]);st(10)}
  log('tea cups',tg.G.cupsFull,'served',tg.G.served);st(10);if(SH)T.save('mw_'+SH+'_tea.png');await cele('home');await loaded();
  click('[data-g="cook"]');await loaded();st(5);const ck=g();for(const j of ck.jars){const p=ck.project(j,.2);ev('pointerdown',p[0],p[1]);ev('pointerup',p[0],p[1]);st(3)}log('cook step after jars',ck.G.step);
  const bc=ck.project({getWorldPosition:v=>v.set(0,1.55,-1)},0);ev('pointerdown',bc[0]+40,bc[1]);for(let k=0;k<80;k++){const a=k*.4;ev('pointermove',bc[0]+Math.cos(a)*40,bc[1]+Math.sin(a)*30);st(1)}ev('pointerup',bc[0],bc[1]);log('cook step after stir',ck.G.step);
  const ov=ck.project({getWorldPosition:v=>v.set(2.3,1.7,-1.1)},0);ev('pointerdown',ov[0],ov[1]);st(90);log('cook step after bake',ck.G.step);for(const t of ck.tops){const p=ck.project(t,.1);ev('pointerdown',p[0],p[1]);st(4)}st(10);if(SH)T.save('mw_'+SH+'_cook.png');click('#mwFin');await cele('ok');log('cupcakes',A.cupcakes);
  F.GREG.molly.start();await loaded();click('[data-g="home"]');await loaded();st(5);const hm=g();const tap=(x,y)=>{ev('pointerdown',x,y);ev('pointerup',x,y);st(3)};
  const cellXY=(cx,cz)=>{for(let y=60;y<hm.G.VH;y+=4)for(let x=4;x<hm.G.VW;x+=4){const c=hm.cellAt(x,y);if(c&&c.x===cx&&c.z===cz)return [x,y]}return null};
  const plan=[['bed',1,1],['rug',4,4],['sofa',5,1],['lamp',7,1],['plant',0,7],['teddy',4,4],['shelf',1,4],['star',7,6],['fishbowl',3,1],['painting',6,0]];let placed=0;
  for(const [k,cx,cz] of plan){click('#mwTray [data-p="'+k+'"]');const xy=cellXY(cx,cz);if(xy){const n0=hm.data.items.length;tap(xy[0],xy[1]);if(hm.data.items.length>n0)placed++;else log('home fail',k,cx,cz,'xy',xy.join(','))}else log('home nocell',k,cx,cz);click('#mwTray [data-p="'+k+'"]')}st(20);log('home placed',placed,'of',plan.length,'saved items',A.home.items.length);if(SH)T.save('mw_'+SH+'_home.png');
  const xy=cellXY(1,1);tap(xy[0],xy[1]);await sleep(5);log('object popup',!!w().querySelector('.mwpop'));const tb=w().querySelector('.mwpop [data-a="turn"]');if(tb)tb.click();
  F.GREG.molly.start();await loaded();click('[data-g="build"]');await loaded();st(5);const isl=g();const cellXY2=(cx,cz)=>{for(let y=60;y<isl.G.VH;y+=4)for(let x=4;x<isl.G.VW;x+=4){const c=isl.cellAt(x,y);if(c&&c.x===cx&&c.z===cz)return [x,y]}return null};
  const plan2=[['castle',8,4],['rainbow',8,2],['tree',3,3],['blossom',12,4],['house',4,9],['mushroom',11,10],['pond',7,8],['flowers',6,11],['friend',9,9],['friend',10,8],['fountain',8,12],['candy',2,10],['statue',13,7]];let p2=0;
  for(const [k,cx,cz] of plan2){click('#mwTray [data-p="'+k+'"]');const xy=cellXY2(cx,cz);if(xy){const n0=isl.data.items.length;ev('pointerdown',xy[0],xy[1]);ev('pointerup',xy[0],xy[1]);st(3);if(isl.data.items.length>n0)p2++}click('#mwTray [data-p="'+k+'"]')}st(20);log('island placed',p2,'of',plan2.length);if(SH)T.save('mw_'+SH+'_island.png');
  click('#mwWalk');st(5);if(SH)T.save('mw_'+SH+'_islandwalk.png');
  log('stickers',Object.keys(A.stickers).join(','))}
 log('errors',errs.join(' | ')||'none');process.exit(0)})()`)
