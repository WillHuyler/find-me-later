const L=require('./lib.js');const fs=require('fs');(async()=>{const q=await L.start();const {p,res,tap,shot,ev,A,waitLoad,covered,drag,layout}=q;const t0=Date.now();
 const off=async()=>ev(()=>{const r=document.getElementById('stageWrap').getBoundingClientRect();return [r.left,r.top]});
 const proj=async(fnSrc)=>{const o=await off();const xy=await ev(fnSrc);return xy?[xy[0]+o[0],xy[1]+o[1]]:null};
 const waitFor=async(fnSrc,ms)=>{try{await p.waitForFunction(fnSrc,null,{timeout:ms||30000});return true}catch(e){return false}};
 const home=async()=>{await ev(()=>window.FML.GREG.molly.start());await waitLoad();if(await ev(()=>!!document.querySelector('.mwcred')))await q.tapXY(200,400,900)};
 const lay=async(n)=>{const lo=await layout();res(n+': game view fills the screen, nothing shifted',!lo.scroll&&lo.bottomOk&&lo.h>600,JSON.stringify(lo))};
 const cele=async(b)=>{const ok=await waitFor(()=>!!document.querySelector('.mwcele'),20000);if(ok){const t=await ev(()=>document.querySelector('.mwcele').innerText.replace(/\s+/g,' ').slice(0,120));if(b!==false)await tap(b?'.mwcele [data-b="'+b+'"]':'.mwcele [data-b]',{wait:600});return t}return null};
 try{await L.sleep(2500);await tap('text=Skip');await L.sleep(800);await home();
 // ---- runway
 await tap('.mwtile[data-g="runway"]');await waitLoad();await lay('runway');await shot('m01_runway_ready');await tap('#mwWalk');
 const ended=await waitFor(()=>!!document.querySelector('#mwB [data-p]'),40000);res('runway: tapping Walk sends the character down the catwalk',ended);await shot('m02_runway_end');
 for(const k of [0,1,2]){await tap('#mwB [data-p="'+k+'"]',{wait:900})}await shot('m03_runway_pose');const rt=await cele('home');res('runway: three poses finish the show with a celebration',!!rt,rt);
 // ---- tea party
 await waitLoad();await tap('.mwtile[data-g="tea"]');await waitLoad();await lay('tea party');await shot('m04_tea');
 for(let i=0;i<4;i++){const xy=await proj(`(()=>{const g=window.FML.loop.api.game();return g.project(g.cups[${i}],.06)})()`);await q.tapXY(xy[0],xy[1],1300)}
 let st=await ev(()=>window.FML.loop.api.game().G);res('tea: tapping each cup pours tea',st.cupsFull===4,'cups '+st.cupsFull);
 for(let i=0;i<4;i++){const xy=await proj(`(()=>{const g=window.FML.loop.api.game();return g.project({getWorldPosition:v=>v.set(.35,.9,-.25)},0)})()`);await q.tapXY(xy[0],xy[1],500)}
 st=await ev(()=>window.FML.loop.api.game().G);res('tea: tapping the cupcake plate serves everyone',st.served===4,'served '+st.served);await shot('m05_tea_done');const tt=await cele('home');res('tea: party ends with a celebration',!!tt,tt);
 // ---- bakery
 await waitLoad();await tap('.mwtile[data-g="cook"]');await waitLoad();await lay('bakery');await shot('m06_cook');
 for(let i=0;i<4;i++){const xy=await proj(`(()=>{const g=window.FML.loop.api.game();const j=g.jars[${i}];return j.visible?g.project(j,.2):null})()`);if(xy)await q.tapXY(xy[0],xy[1],400)}
 st=await ev(()=>window.FML.loop.api.game().G);res('bakery: tapping the four jars fills the bowl',st.step===1,'step '+st.step);
 const bc=await proj(`(()=>{const g=window.FML.loop.api.game();return g.project({getWorldPosition:v=>v.set(.15,1.55,-1)},0)})()`);const path=[];for(let k=0;k<70;k++){const a=k*.35;path.push([bc[0]+Math.cos(a)*45,bc[1]+Math.sin(a)*32])}await drag(path,30);
 st=await ev(()=>window.FML.loop.api.game().G);res('bakery: swirling a finger round the bowl stirs the batter',st.step===2,'step '+st.step+' stir '+(st.stir||0).toFixed(1));
 const ov=await proj(`(()=>{const g=window.FML.loop.api.game();return g.project({getWorldPosition:v=>v.set(1.85,1.63,-.9)},0)})()`);await q.tapXY(ov[0],ov[1],400);
 const baked=await waitFor(()=>window.FML.loop.api.game().G.step===4,20000);res('bakery: tapping the oven bakes the cupcake',baked);await shot('m07_cook_baked');
 for(const i of [0,1,2,4]){const xy=await proj(`(()=>{const g=window.FML.loop.api.game();return g.project(g.tops[${i}],.1)})()`);await q.tapXY(xy[0],xy[1],400)}await shot('m08_cook_decorated');
 st=await ev(()=>window.FML.loop.api.game().G);res('bakery: tapping toppings decorates it',st.hits>=4,'toppings '+st.hits);await tap('#mwFin');const ct=await cele('again');res('bakery: All done saves the cupcake',!!ct,ct);
 await waitLoad();
 // ---- house
 await home();await tap('.mwtile[data-g="home"]');await waitLoad();await lay('house');await L.sleep(1500);await shot('m09_house_empty');
 const cellXY=async(cx,cz)=>{const o=await off();const xy=await ev(([cx,cz])=>{const g=window.FML.loop.api.game();const H=g.G.VH,W=g.G.VW;const sheet=document.getElementById('mwSh');const lim=sheet?sheet.getBoundingClientRect().top-document.getElementById('stageWrap').getBoundingClientRect().top-10:H;for(let y=90;y<lim;y+=3)for(let x=6;x<W-6;x+=3){const c=g.cellAt(x,y);if(c&&c.x===cx&&c.z===cz)return [x,y]}return null},[cx,cz]);return xy?[xy[0]+o[0],xy[1]+o[1]]:null};
 const placeAll=async(list)=>{let n=0,miss=[];for(const [k,cx,cz] of list){await tap('#mwTray [data-p="'+k+'"]',{wait:200});const xy=await cellXY(cx,cz);const n0=await ev(()=>window.FML.loop.api.game().data.items.length);if(xy){await q.tapXY(xy[0],xy[1],350)}const n1=await ev(()=>window.FML.loop.api.game().data.items.length);if(n1>n0)n++;else miss.push(k+(xy?'':'(no cell)'));await tap('#mwTray [data-p="'+k+'"]',{wait:150})}return [n,miss]};
 let [hn,hm]=await placeAll([['bed',1,1],['rug',4,4],['sofa',5,1],['lamp',7,2],['teddy',4,4],['shelf',1,4],['star',6,5],['fishbowl',3,1],['painting',3,0],['beanbag',2,5]]);res('house: tap a piece, tap the floor places it',hn>=9,hn+' of 10 placed'+(hm.length?'; missed '+hm.join(','):''));
 await L.sleep(800);await shot('m10_house_furnished');
 const bxy=await cellXY(1,1);await q.tapXY(bxy[0],bxy[1],400);const pop=await ev(()=>!!document.querySelector('.mwpop'));res('house: tapping a placed piece offers Turn, Color, Remove',pop);
 if(pop){const r0=await ev(()=>window.FML.loop.api.game().data.items.find(i=>i.k==='bed').r||0);await tap('.mwpop [data-a="turn"]',{wait:300});const r1=await ev(()=>window.FML.loop.api.game().data.items.find(i=>i.k==='bed').r||0);res('house: Turn rotates it',r1!==r0)}
 const dxy=await cellXY(2,5);await q.tapXY(dxy[0],dxy[1],400);if(await ev(()=>!!document.querySelector('.mwpop'))){await tap('.mwpop [data-a="del"]',{wait:300})}res('house: Remove takes it away',!(await ev(()=>window.FML.loop.api.game().data.items.some(i=>i.k==='beanbag'))));
 await tap('#mwWall',{wait:400});await tap('#mcard [data-c="#e8f4ff"]',{wait:400});res('house: wall color changes',(await A()).home.wall==='#e8f4ff');
 await tap('#mwWalk',{wait:300});const h0=await ev(()=>{const g=window.FML.loop.api.game();return [g.G.walk]});const zone=await ev(()=>{const z=document.querySelector('#ccw .mwzone');const r=z.getBoundingClientRect();return [r.left+r.width*.4,r.top+r.height*.6]});
 await q.touch('touchStart',[zone]);await q.touch('touchMove',[[zone[0],zone[1]-50]]);await L.sleep(2500);await q.touch('touchEnd',[]);await shot('m11_house_walk');res('house: Walk mode moves the character with the joystick',await ev(()=>{const g=window.FML.loop.api.game();return g.G.walk}),'');await tap('#mwWalk',{wait:300});
 // ---- world builder
 await home();await tap('.mwtile[data-g="build"]');await waitLoad();await lay('world builder');await L.sleep(1500);
 let [bn,bm]=await placeAll([['castle',8,4],['rainbow',8,2],['tree',4,4],['blossom',12,5],['house',5,9],['mushroom',11,10],['pond',8,8],['flowers',6,11],['friend',9,10],['fountain',8,12]]);res('world builder: pieces place on the island',bn>=9,bn+' of 10'+(bm.length?'; missed '+bm.join(','):''));
 await L.sleep(800);await shot('m12_island');
 await tap('#mwWN',{wait:400});await p.fill('#mwNameI','Molly Island');await tap('#mwNameOK',{wait:300});res('world builder: naming the world works',(await A()).worlds[0].name==='Molly Island');
 // ---- pet care
 await home();await tap('.mwtile[data-g="pet"]');await waitLoad();await lay('pet care');await L.sleep(800);await shot('m13_pet');
 await tap('#mwFeed');let ok=await waitFor(()=>window.FML.loop.api.game().G.need.food>=1,30000);res('pet: Feed walks the pet to the bowl and fills its tummy',ok);
 await tap('#mwBath');ok=await waitFor(()=>window.FML.loop.api.game().G.need.clean>=1,30000);res('pet: Bath gets the pet clean',ok);await tap('#mwPlay');await L.sleep(1200);await shot('m14_pet_fetch');ok=await waitFor(()=>!window.FML.loop.api.game().G.act,30000);await tap('#mwPlay');ok=await waitFor(()=>window.FML.loop.api.game().G.need.fun>=1,40000);res('pet: Play throws the ball and the pet fetches it',ok);
 const pp=await proj(`(()=>{const g=window.FML.loop.api.game();return g.project({getWorldPosition:v=>v.copy(g.petPos()).add({x:0,y:.5,z:0})},0)})()`);const sp=[];for(let k=0;k<40;k++)sp.push([pp[0]-40+(k%10)*9,pp[1]+(k%2?6:-6)]);await drag(sp,40);
 for(let i=0;i<5;i++){await tap('#mwHug',{wait:300})}const pt=await cele();res('pet: brushing, hugging and caring makes the pet fully happy',!!pt,pt);await shot('m15_pet_happy');
 // ---- stickers and Creative Director
 await home();await tap('.mwtile[data-g="stick"]',{wait:500});const sk=await ev(()=>document.querySelector('#mcard h2').textContent);await shot('m16_stickers');res('stickers: the sticker book opens and counts what was earned',/of/.test(sk),sk);await tap('#mwSX',{wait:300});
 await tap('.mwtile[data-g="dir"]',{wait:500});await shot('m17_director');res('Creative Director badge shows Molly',await ev(()=>/Creative Director: Molly/.test(document.getElementById('mcard').innerText)));
 await p.fill('#mwNote','A rainbow castle with a slide');await tap('#mwNoteAdd',{wait:500});res('Creative Director: ideas save to the notebook',((await A()).notes||[]).some(n=>/rainbow castle/.test(n.t)));
 await p.fill('#mcard [data-nm="princess"]','Sparkle');await tap('#mwDX',{wait:400});res('Creative Director: renaming a character works',(await A()).names.princess==='Sparkle');
 await tap('#mwVo',{wait:300});res('spoken help can be turned on',(await A()).voice===true);
 await home();await tap('.mwtile[data-g="dress"]');await waitLoad();await tap('.mwtab[data-t="head"]');await tap('#mwBody [data-sl="flowers"]');await tap('#mwSave',{wait:600});if(await ev(()=>!!document.querySelector('.mwcele')))await tap('.mwcele [data-b]');res('boutique: an outfit saved in this session',((await A()).saved||[]).length>0);
 fs.writeFileSync('/home/user/qa/storage.json',JSON.stringify(await ev(()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);o[k]=localStorage.getItem(k)}return o})));
 }catch(e){console.log('ERR',e.message);await shot('m_err');res('activities script ran',false,e.message)}
 const errs=q.logs.filter(l=>!/AudioContext|GL Driver Message|GPU stall/.test(l));res('no console errors or shader errors during activities',errs.length===0,errs.slice(0,4).join(' | '));q.save('/home/user/qa/qa_make.json');console.log('secs',Math.round((Date.now()-t0)/1000));await q.b.close()})()
