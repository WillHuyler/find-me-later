const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');const errors=[];const vc=new VirtualConsole();vc.on('jsdomError',e=>{if(!/Could not load|fonts|Not implemented|stylesheet/i.test(e.message))errors.push(e.message)});
const old={v:2,ch1:{beat:0,done:false},m3:{max:8,stars:{1:3,2:3,3:2,4:3,5:1,6:3,7:2},best:{7:900},boost:{hammer:3,shuffle:1}},arcade:{fix:3,roll:3,pour:3,tickets:5,rollBest:300,pourBest:7}};
const dom=new JSDOM(html,{url:'https://example.org/',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){w.FML_TEST=true;w.localStorage.setItem('fml.adventures.v2',JSON.stringify(old))}});
setTimeout(()=>{const S=dom.window.FML.S;console.log('m3',JSON.stringify(S.m3));dom.window.FML.m3Map();const D=dom.window.document;
 console.log('open nodes',[...D.querySelectorAll('.mnode:not([disabled])')].map(b=>b.dataset.n).join(','),'story0',D.querySelector('[data-s="0"]').disabled?'locked':'open','cur',D.querySelector('.mnode.cur').dataset.n);
 console.log('ERRORS',errors.join('|')||'none');process.exit(0)},800);
