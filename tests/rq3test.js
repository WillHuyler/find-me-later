const T=require('/home/user/gltest/tscene.js');T.renderer.toneMapping=T.THREE.ACESFilmicToneMapping;T.renderer.outputColorSpace=T.THREE.SRGBColorSpace;T.renderer.shadowMap.enabled=true;
const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0].replace("w.Element.prototype.scrollIntoView=function(){};","w.Element.prototype.scrollIntoView=function(){};for(const k of ['Uint8Array','Uint16Array','Uint32Array','Int8Array','Int16Array','Int32Array','Float32Array','Float64Array','Uint8ClampedArray','ArrayBuffer','DataView'])w[k]=global[k];w.FML_CCLIBS=()=>Promise.resolve([T.THREE,null]);w.FML_CCRENDER=()=>T.renderer;const gb=w.Element.prototype.getBoundingClientRect;w.Element.prototype.getBoundingClientRect=function(){if(this.id==='stageWrap')return {left:0,top:0,width:VW,height:VH};return gb.call(this)};");
const REC=process.env.REC;if(REC){fs.rmSync('/tmp/rqrec',{recursive:true,force:true});fs.mkdirSync('/tmp/rqrec')}let fn=0;const LVS=(process.argv[4]||'1,4,6').split(',').map(Number);
eval(src+`(async()=>{await until(()=>W.FML&&W.FML.GREG);const F=W.FML;F.S.tut.otterquest=1;const api=()=>F.loop.api;const $=q=>D.querySelector(q);
 const norm=x=>{while(x>Math.PI)x-=2*Math.PI;while(x<-Math.PI)x+=2*Math.PI;return x};
 async function climb(lv,shots){F.GREG.otterquest.start(lv);await until(()=>F.loop&&F.loop.api&&F.loop.api.game,{max:5000});await sleep(100);const g=api().game();const Ls=g.ledges;const h=g.heroes[0];let held=0,step=0,stuck=0,lastBest=0;
  const ledgeA=l=>l.a0+(l.amp?Math.sin(g.G.t*l.spd+l.ph)*l.amp:0);
  while(!g.G.over&&step<40000){step++;let i=Ls.indexOf(h.on);let tgt=null;if(h.on){for(let k=i+1;k<Ls.length;k++){if(Ls[k].kind==='secret'||Ls[k].gone>0)continue;if(Ls[k].y>h.on.y+.05){tgt=Ls[k];break}}}else{tgt=g._tgt;if(tgt&&tgt.kind==='spring'&&h.vy>0&&h.y>tgt.y+.3){let k=Ls.indexOf(tgt)+1;while(k<Ls.length&&(Ls[k].kind==='secret'||Ls[k].y<=tgt.y+.05))k++;if(k<Ls.length)tgt=Ls[k]}}g._tgt=tgt||g._tgt;tgt=g._tgt;
   const inp={x:0,jump:false,jumpHeld:false};if(tgt&&tgt.kind!=='top'){const da=norm(ledgeA(tgt)-h.a);if(h.on&&h.on.amp>0&&Math.abs(da)-tgt.span/2>.15){inp.x=0;const ca=ledgeA(h.on);const dc=norm(ca-h.a);if(Math.abs(dc)>.15)inp.x=Math.sign(dc)}else if(h.on){const cur=h.on;let take;const tA=tgt.amp>0?tgt.a0:ledgeA(tgt);if(cur.span>6)take=tA;else{const ca=ledgeA(cur);const off=norm(tA-ca);const lim=cur.span/2-.07;take=ca+Math.max(-lim,Math.min(lim,off))}const dt2=norm(take-h.a);if(Math.abs(dt2)>.04&&!(Math.abs(da)<tgt.span/2-.05)){inp.x=Math.sign(dt2)}else{if(tgt.amp>0&&Math.abs(da)>tgt.span/2+.08){inp.x=0}else{inp.jump=true;inp.x=Math.abs(da)>tgt.span*.25?Math.sign(da):0}}}else{inp.x=Math.abs(da)>tgt.span*.25?Math.sign(da):0;if(h.vy<0)inp.jumpHeld=true}}else if(tgt&&tgt.kind==='top'&&h.on){inp.jump=true}
   if(h.on&&h.on.kind==='top'||(!h.on&&h.y>g.ledges[g.ledges.length-1].y-.5)){const B=g._boss||(g._boss=g.scene&&null);const bm=g.bossInfo&&g.bossInfo();if(bm){const da=norm(bm.a-h.a);inp.x=Math.abs(da)>.08?Math.sign(da):0;inp.jump=h.on&&Math.abs(da)<.35&&bm.y<g.ledges[g.ledges.length-1].y+1.2;inp.jumpHeld=false}else{inp.x=0;inp.jump=(step%40===0)}}
   api().step(1/60,inp);if(REC&&step%6===0)T.save('/tmp/rqrec/f'+String(fn++).padStart(4,'0')+'.png');
   if(shots&&step===30)T.save('rq_'+lv+'_a.png');if(shots&&Math.abs(g.G.best-g.ledges[g.ledges.length-1].y*.5)<.6&&!g._s2){g._s2=1;T.save('rq_'+lv+'_b.png')}
   if(g.G.best>lastBest+.5){lastBest=g.G.best;stuck=0}else if(++stuck>3000){log('stuck at',h.y.toFixed(1),'vy',h.vy.toFixed(2),'a',h.a.toFixed(2),'on',h.on&&h.on.kind,'tgt',g._tgt&&g._tgt.kind,g._tgt&&g._tgt.y.toFixed(1),g._tgt&&norm(ledgeA(g._tgt)-h.a).toFixed(2),'span',g._tgt&&g._tgt.span.toFixed(2));break}
   if(h.on&&h.on.kind==='top'&&!g._s3){g._s3=1;T.save('rq_'+lv+'_top.png');log('reached top at step',step,'t',g.G.t.toFixed(1),'shells',g.G.shells,'/',g.G.total,'hits',g.G.hits)}
   if(h.on&&h.on.kind==='top'&&step%200===0){// simulate a stomp by placing the hero above the baron
     }
   if(step%400===0)await sleep(1)}
  return g}
 for(const lv of LVS){const g=await climb(lv,1);log('tower',lv,'best',g.G.best.toFixed(1),'over',g.G.over,'won',g.G.won,'boss hp?',g.G.boss);
  if(!g.G.over){// finish the boss fight directly through the stomp rule
    const h=g.heroes[0];for(let k=0;k<3000&&!g.G.over;k++){const bm=api().game();const B=g;const inp={x:0,jump:false};// hover above the baron: teleport for the test
      if(k%90===0){const bs=g;}
      api().step(1/60,inp)}}
  if(!g.G.over){const h=g.heroes[0];for(let n=0;n<3&&!g.G.over;n++){/* put the hero right above the baron and drop */const B=g.G;let bo=null;W.FML.loop.api.game().scene;}}
  await sleep(50)}
 log('errors',errors.join('|')||'none');process.exit(0)})().catch(e=>{log('FAIL',e.stack);process.exit(1)})`);
