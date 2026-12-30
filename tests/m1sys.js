const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0];const H=require('./m1h.js');
eval(src+`(async()=>{await until(()=>$('#tPick'));await sleep(60);const F=W.FML;`+H+`
 F.m1Play({skipIntro:1});await sleep(30);await clear();
 // cover story: submarine with no password, then retry
 api().walk('biscuit');await settle();await ans(2);await ans(0);await clear();log('after wrong password invite',!!B().inv.invite);api().walk('biscuit');await settle();await ans(1);await clear();log('butter cover',B().choices.cover,!!B().disc.butter,'invite',!!B().inv.invite);
 // ballroom systems
 api().enter(1);await sleep(3);be('kat');api().walk('piano');await settle();await clear();log('crab',!!B().disc.crab);be('will');api().walk('piano');await settle();await clear();log('concert',!!B().disc.concert,'noise',B().noise.length);
 api().walk('t2');await settle();await clear();log('ticket',!!B().inv.ticket);
 // lockpick overset: hold too long
 api().enter(1);await sleep(3);be('kat');const st=B();B().guards.forEach(g=>{g.watch=999});api().walk('staff');await settle();await clear();const L=B().lift;api().lift(true);for(let i=0;i<300;i++)api().step(.01);api().lift(false);api().step(.01);log('overset pin0 h',L.pins[0].h.toFixed(2),'set',L.pins[0].set);
 // caught: walk Kat straight into the door guard's view
 api().enter(1);await sleep(3);be('kat');api().go(8,2);let caught=false;for(let i=0;i<600&&!dlg();i++)api().step(.02);log('caught dialog',!!dlg(),B().caught);await clear();log('after reset room',B().R.n,'kat',B().ch.kat.x,B().ch.kat.y);
 // corridor: disguise question and serving
 api().enter(2);await sleep(3);be('will');api().walk('hook');await settle();await clear();api().walk('pass');await settle();await clear();log('tray',!!B().inv.tray);
 api().walk('trolley');await settle();await clear();log('katamisu',!!B().disc.katamisu);
 const g=B().guards.find(g=>g.id==='pat2');g.path=[[g.x,g.y],[g.x+.01,g.y]];g.state='post';const wx=Math.round(g.x),wy=Math.round(g.y)+1;api().go(wx,wy);await settle();log('will',B().ch.will.x,B().ch.will.y,'g',g.x,g.y,'state',g.state);let qd=false;for(let i=0;i<400;i++){api().step(.02);if(dlg()&&D.querySelectorAll('#engDlg .dc button').length){qd=true;break}}log('station question',qd);if(qd)await ans(0);await clear();log('station disc',!!B().disc.station);
 api().ctx();await clear();log('served',g.state,g.drinkT&&g.drinkT.toFixed(1),'tray left',!!B().inv.tray);
 // vault: safe without wheel, wrong direction
 api().enter(3);await sleep(3);B().guards.forEach(g=>g.watch=999);be('kat');api().walk('dial');api().step(.1);log('after step',B().ch.kat.x,B().ch.kat.y,B().ch.kat.path.length,'over',B().over,'cine',!!B().cine,'caughtOpen',B().caughtOpen,'dlgopen',W.FML.ENG.Dialog.open());log('dial path',JSON.stringify(B().ch.kat.path),'modal',!!D.querySelector('#modal.on'),'hidden',B().ch.kat.hidden,'busy',B().ch.kat.busy);await settle();await clear();log('kat',B().ch.kat.x,B().ch.kat.y,'safe',!!B().safe,'active',B().active,'dlg',!!dlg());api().safeTurn(1);for(let i=0;i<400;i++){api().step(.005);if(((Math.round(B().safe.a)%100)+100)%100===16)break}api().safeTurn(0);api().safeSet();log('set without wheel step',B().safe&&B().safe.step);
 log('errors',errors.join('|')||'none');process.exit(0)})().catch(e=>{log('FAIL',e.stack);log(errors.join('|'));process.exit(1)})`);
