// Regression checks for the Holy Cow fixes: tray groups, the dust and clean steps, progress, readable pickers.
const T=require('./gl/tscene.js');T.renderer.toneMapping=T.THREE.ACESFilmicToneMapping;T.renderer.outputColorSpace=T.THREE.SRGBColorSpace;T.renderer.shadowMap.enabled=true;
const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0].replace("w.Element.prototype.scrollIntoView=function(){};","w.Element.prototype.scrollIntoView=function(){};for(const k of ['Uint8Array','Uint16Array','Uint32Array','Int8Array','Int16Array','Int32Array','Float32Array','Float64Array','Uint8ClampedArray','ArrayBuffer','DataView'])w[k]=global[k];w.FML_CCLIBS=()=>Promise.resolve([T.THREE,null]);w.FML_CCRENDER=()=>T.renderer;const gb=w.Element.prototype.getBoundingClientRect;w.Element.prototype.getBoundingClientRect=function(){if(this.id==='stageWrap')return {left:0,top:0,width:VW,height:VH};return gb.call(this)};");
const IDX=+(process.argv[4]||0),SH=process.argv[5]||'',MODE=process.argv[6]||'';
eval(src+`(async()=>{await until(()=>W.FML&&W.FML.GREG);const F=W.FML;F.S.tut.hoof2=0;
 if(MODE==='quiet')F.GREG.hoof.pick&&0;
 if(MODE==='team'){F.coopStart('hoof',IDX+1);await sleep(50);D.getElementById('coGo').click()}
 else if(MODE==='follow'){F.S.arc=F.S.arc||{};const AA=F.S.arc.hoof=F.S.arc.hoof||{};AA.coins=AA.coins||0;AA.done=AA.done||{};AA.up=AA.up||{};AA.follow={'barn-18':{after:0,wrap:true,block:true,blockK:1,dd:false}};AA.visits=3;F.GREG.hoof.pick();await sleep(30);D.querySelector('#modal [data-fu]').click()}
 else if(MODE==='quiet'){F.GREG.hoof.pick();await sleep(30);D.getElementById('hmQ').click();await sleep(30);D.querySelector('#modal [data-q="abscess"]').click()}
 else F.GREG.hoof.start(IDX+1);
 await until(()=>F.loop&&F.loop.api&&F.loop.api.game,{max:5000});await sleep(60);const A=F.loop.api,g=A.game(),G=g.G,Q=g._g;
 const st=n=>{for(let i=0;i<n;i++)A.step(1/30)};st(3);if(SH)T.save('hc_'+SH+'_intro.png');
 D.getElementById('hcGo').click();st(80);
 const Tt=D.getElementById('hcT');const ev=(t,x,y,id)=>{const e=new W.Event(t,{bubbles:true});e.pointerId=id||5;e.clientX=x;e.clientY=y;e.preventDefault=()=>{};Tt.dispatchEvent(e)};
 const P=(x,y,z)=>g.project(x,y,z||0,g.H);
 const tool=k=>{const b=D.querySelector('.hct[data-t="'+k+'"]');b.click()};
 const stroke=(pts,dtEach)=>{const a=P(...pts[0]);ev('pointerdown',a[0],a[1]);for(const p of pts.slice(1)){const s=P(...p);ev('pointermove',s[0],s[1]);A.step(dtEach||1/30)}const z=P(...pts[pts.length-1]);ev('pointerup',z[0],z[1]);st(2)};
 const tap=(x,y,z)=>{const a=P(x,y,z);ev('pointerdown',a[0],a[1]);ev('pointerup',a[0],a[1]);st(2)};
 const cells=f=>{const out=[];for(let i=0;i<Q.NC;i++)if(Q.inC[i]&&f(i))out.push([Q.nx(i),Q.ny(i),i]);return out};
 const visit=(list,stepN)=>{for(let k=0;k<list.length;k+=stepN){const c=list[k];stroke([[c[0]-.04,c[1],0],[c[0]+.04,c[1],0],[c[0]-.04,c[1]+.02,0]],1/30)}};
 const done=id=>G.done[id];const has=id=>G.tasks.some(t=>t.id===id);

 const fails=[];const ok=(c,m)=>{log((c?'PASS ':'FAIL ')+m);if(!c)fails.push(m)};
 // 1. groups: every tool sits in exactly one group, and every task names a tool that exists
 const ids=F.HC_TOOLS.map(t=>t[0]);const groups=F.HC_GROUPS;const tt=F.HC_TASKTOOL;
 ok(ids.every(k=>groups.filter(g=>g[1].includes(k)).length===1),'each tool is in exactly one tray group');
 ok(Object.values(tt).every(k=>ids.includes(k)),'each task points at a real tool');
 ok(groups.every(g=>g[1].length<=5),'no group holds more than five tools, so a group fits a phone');
 // 2. tapping a group shows only its tools; picking a tool from another group switches to it
 D.querySelector('[data-g="1"]').click();st(1);const vis=[...D.querySelectorAll('.hct')].filter(b=>!b.classList.contains('off')).map(b=>b.dataset.t);ok(JSON.stringify(vis)===JSON.stringify(groups[1][1]),'the Trim group shows just its tools ('+vis.join(',')+')');
 tool('air');st(1);ok(D.querySelector('[data-g="0"]').classList.contains('on'),'choosing the air tool switches the tray to its group');
 // 3. the dust step stays open until the air tool is really used
 tool('hand');for(let i=0;i<Q.NC;i++){Q.dust[i]=0;Q.dirt[i]=0}st(8);ok(!done('air'),'clearing dust without the air tool leaves Blow off the dust open');
 ok(!done('clean'),'clearing dirt without the brush or rinse leaves Clean the sole open');
 // 4. brushing raises the shown progress, and it reaches done
 G.base=null;for(let i=0;i<Q.NC;i++)if(Q.inC[i])Q.dirt[i]=.9;st(4);tool('brush');const pr0=G.prog.clean;const d=cells(i=>Q.dirt[i]>.12);visit(d.slice(0,Math.floor(d.length/3)),2);st(6);const pr1=G.prog.clean;
 ok(pr1>pr0+.1,'brushing a third of the sole raises Clean the sole progress ('+Math.round(pr0*100)+'% to '+Math.round(pr1*100)+'%)');
 const gtxt=D.getElementById('hcGoal').textContent;ok(/%/.test(gtxt),'the goal line shows a percentage while brushing ('+gtxt.replace(/[^A-Za-z0-9%. ]+/g,' ').trim()+')');
 for(let r=0;r<8&&!done('clean');r++){const d2=cells(i=>Q.dirt[i]>.12);visit(d2,Math.max(1,Math.floor(d2.length/60)));st(6)}ok(done('clean'),'brushing the whole sole completes Clean the sole');
 tool('air');for(let r=0;r<20&&!done('air');r++){const d3=cells(i=>Q.inC[i]);visit(d3,Math.max(1,Math.floor(d3.length/40)));st(6)}ok(done('air'),'using the air tool completes Blow off the dust');
 // 5. no rules card pops up over the hoof on a first visit
 ok(!D.getElementById('modal').classList.contains('on'),'no pop-up covers the hoof on the first visit');
 // 6. Quiet Barn and case list: readable buttons
 F.loop.cleanup&&F.loop.cleanup();F.GREG.hoof.pick();await sleep(30);const cards=[...D.querySelectorAll('#modal [data-c]')];ok(cards.length>0&&cards.every(b=>/color:#2b1a3d/.test(b.getAttribute('style')||'')),'case cards use dark text ('+cards.length+' cards)');
 D.getElementById('hmQ').click();await sleep(30);const qs=[...D.querySelectorAll('#modal [data-q]')];ok(qs.length===14,'Quiet Barn lists 13 hoofs plus Surprise me ('+qs.length+' buttons)');ok(/grid-template-columns:1fr 1fr/.test(qs[0].parentElement.getAttribute('style')||''),'Quiet Barn hoofs sit in a two-column list');
 log('RESULT',fails.length?'FAIL '+fails.length:'ALL PASS');log('errors',errors.length?errors.join(' | '):'none');process.exit(fails.length?1:0)})()`)
