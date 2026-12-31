const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const NC=require('@napi-rs/canvas');
const errors=[];const vc=new VirtualConsole();vc.on('jsdomError',e=>{if(!/Could not load|fonts.googleapis|Not implemented|stylesheet/i.test(e.message))errors.push('jsdomError '+e.message+' '+(e.detail&&e.detail.stack||''))});vc.on('error',e=>errors.push('err '+e));
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
const VW=+(process.argv[2]||390),VH=+(process.argv[3]||560);const TAG=VW+'x'+VH;
fs.mkdirSync('snaps',{recursive:true});
const dom=new JSDOM(html,{url:'https://example.org/',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){w.FML_TEST=process.argv[4]==='slow'?false:true;w.M3_NODE=true;
  const map=new WeakMap();
  w.HTMLCanvasElement.prototype.getContext=function(){let nc=map.get(this);const W=this.width||300,H=this.height||150;if(!nc){nc=NC.createCanvas(W,H);map.set(this,nc);const ctx=nc.getContext('2d');const di=ctx.drawImage.bind(ctx);ctx.drawImage=(im,...a)=>{const s=map.get(im);if(s)return di(s,...a);if(im&&im.tagName)return;return di(im,...a)};nc._ctx=ctx}
    if(nc.width!==W||nc.height!==H){nc.width=W;nc.height=H}return nc._ctx};
  w.HTMLCanvasElement.prototype.toPNG=function(){return map.get(this).toBuffer('image/png')};
  Object.defineProperty(w.HTMLCanvasElement.prototype,'clientWidth',{get(){return VW}});Object.defineProperty(w.HTMLCanvasElement.prototype,'clientHeight',{get(){return VH}});
  w.HTMLCanvasElement.prototype.getBoundingClientRect=function(){return {left:0,top:0,width:VW,height:VH}};
  w.Element.prototype.scrollIntoView=function(){}; }});
const W=dom.window,D=W.document,$=s=>D.querySelector(s),sleep=ms=>new Promise(r=>setTimeout(r,ms)),log=(...a)=>console.log(...a);
function click(el){if(!el)throw new Error('no element');el.dispatchEvent(new W.MouseEvent('click',{bubbles:true}))}
async function until(c,{max=4000,label=''}={}){for(let i=0;i<max;i++){const r=c();if(r)return r;await sleep(5)}throw new Error('timeout '+label)}
function shot(name){const cv=$('#m3c');cv.getContext('2d');fs.writeFileSync('snaps/m3_'+TAG+'_'+name+'.png',cv.toPNG())}
const api=()=>W.FML.loop&&W.FML.loop.api,S=()=>W.FML.S;
function bestMove(st){const M3=W.FML.M3;let best=null,bs=-1;for(let y=0;y<st.h;y++)for(let x=0;x<st.w;x++)for(const [dx,dy] of [[1,0],[0,1]]){const a=[x,y],b=[x+dx,y+dy];if(!M3.slot(st,...a)||!M3.slot(st,...b))continue;const c=JSON.parse(JSON.stringify(st));const g0=c.goals.map(g=>M3.goalLeft(c,g)).reduce((p,q)=>p+q,0);const r=M3.trySwap(c,a,b);if(!r)continue;const g1=c.goals.map(g=>M3.goalLeft(c,g)).reduce((p,q)=>p+q,0);const sc=(g0-g1)*100+Math.random();if(sc>bs){bs=sc;best=[a,b]}}return best}
async function playLevel(n,{snapAt=-1}={}){await m3Start();if(n===1){await sleep(80);shot('intro')}await sleep(30);let i=0;
  while(true){const G=api()&&api().G3&&api().G3();if(!G)throw new Error('no G3');if(G.over)break;if(G.busy){await sleep(5);continue}const m=bestMove(G.st);if(!m){await sleep(10);continue}await api().swap(m[0],m[1]);i++;if(i===snapAt){G.busy=true;await sleep(60);shot('L'+n+'mid');G.busy=false}if(i>80)throw new Error('too many')}
  const win=await until(()=>$('#wMap')||$('#lMap'),{label:'end '+n});return !!$('#wMap')}
async function m3Start(){await until(()=>W.FML.loop&&W.FML.loop.api&&W.FML.loop.api.G3&&W.FML.loop.api.G3(),{label:'m3 start'});await sleep(10);const b=$('#mGo');if(b){click(b);await sleep(10)}await until(()=>!W.FML.loop.api.G3().busy,{label:'m3 ready'})}
(async()=>{
 await until(()=>$('#tPlay'),{label:'title'});click($('#tPlay'));
 let won=0,lost=0;
 for(let n=1;n<=13;n++){let ok=await playLevel(n,{snapAt:n===1?2:n===3||n===5?4:-1});
   if(!ok){lost++;log('lost',n,'trying +5');if($('#lMore')){click($('#lMore'));await sleep(20);let G=api().G3();while(!G.over){if(G.busy){await sleep(5);continue}const m=bestMove(G.st);if(!m)break;await api().swap(m[0],m[1])}await until(()=>$('#wMap')||$('#lMap'));ok=!!$('#wMap')}}
   if(!ok){click($('#lRetry'));n--;if(lost>6)throw new Error('stuck');continue}
   won++;if(n===1)shot('win1');log('won',n,'stars',S().m3.stars[n],'boost',JSON.stringify(S().m3.boost));
   if(n===12){if(!$('#wStory'))throw new Error('no story button');click($('#wMap'));await until(()=>D.querySelector('#mapw .mstory:not([disabled])'),{label:'map story'});log('map has story node');
     click(D.querySelector('[data-n="13"]'));continue}
   click($('#wNext'))}
 // boosters
 await m3Start();await sleep(20);
 const G=api().G3();const s0=G.st.moves;click($('#bHam'));if(G.mode!=='hammer')throw new Error('hammer mode');
 const cv=$('#m3c');const [px,py]=[G.BX+G.CS*3.5,G.BY+G.CS*3.5];cv.dispatchEvent(new W.MouseEvent('pointerdown',{clientX:px,clientY:py,bubbles:true}));
 await until(()=>!G.busy,{label:'ham'});log('hammer ok, moves unchanged',G.st.moves===s0,'hammers left',S().m3.boost.hammer);
 click($('#bShu'));await until(()=>!G.busy);log('shuffle ok, left',S().m3.boost.shuffle);
 // swipe input
 const m=W.FML.M3.findMove(G.st);if(m){const [a,b]=m;const ax=G.BX+G.CS*(a[0]+.5),ay=G.BY+G.CS*(a[1]+.5);const ev=(t,x,y)=>cv.dispatchEvent(new W.MouseEvent(t,{clientX:x,clientY:y,bubbles:true}));ev('pointerdown',ax,ay);ev('pointermove',ax+(b[0]-a[0])*G.CS*.6,ay+(b[1]-a[1])*G.CS*.6);await sleep(10);await until(()=>!G.busy);log('swipe ok, moves',s0,'->',G.st.moves)}
 // lose path
 G.st.moves=1;const mm=W.FML.M3.findMove(G.st);await api().swap(mm[0],mm[1]);await until(()=>$('#lMap')||$('#wMap'),{label:'lose'});log('end modal',$('#lMore')?'pep talk offered':'(won)');shot('end');
 click($('#lMap')||$('#wMap'));await until(()=>$('#mapw'),{label:'map'});
 // map: open story from region 1
 click(D.querySelector('[data-s="0"]'));await sleep(50);log('story mode',W.FML.mode);
 // reload persistence
 log('saved max',S().m3.max,'stars',JSON.stringify(S().m3.stars));
 log('ERRORS',errors.length?errors.slice(0,5).join('\n'):'none');process.exit(0)
})().catch(e=>{log('FAIL',e.message,e.stack&&e.stack.split('\n').slice(0,3).join(' | '));log('ERRORS',errors.slice(0,5).join('\n'));process.exit(1)});
