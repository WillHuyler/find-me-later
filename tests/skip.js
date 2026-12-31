const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
const errors=[];const vc=new VirtualConsole();vc.on('jsdomError',e=>{if(!/Could not load|fonts|Not implemented|stylesheet/i.test(e.message))errors.push(e.message)});
const dom=new JSDOM(html,{url:'https://example.org/',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){w.FML_TEST=true;w.Element.prototype.animate=function(){return {onfinish:null}}}});
const W=dom.window,D=W.document,$=s=>D.querySelector(s),sleep=ms=>new Promise(r=>setTimeout(r,ms));
const click=el=>el.dispatchEvent(new W.MouseEvent('click',{bubbles:true}));
(async()=>{for(let i=0;i<200&&!$('#tGo');i++)await sleep(5);click($('#tGo'));
 for(let i=0;i<400&&!$('#skipB');i++)await sleep(5);console.log('skip button shown:',!!$('#skipB'),'speaker talking:',!!D.querySelector('.chibi.talking'));click($('#skipB'));
 for(let i=0;i<400&&!D.querySelector('[data-hot="env"]');i++)await sleep(5);console.log('reached letter after skip:',!!D.querySelector('[data-hot="env"]'),'goal el',!!$('#goal'),'errors',errors);process.exit(0)})();
