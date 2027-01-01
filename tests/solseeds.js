const fs=require('fs');const s=fs.readFileSync(require('path').join(__dirname,'..','src','part20.js'),'utf8');const pure=s.slice(0,s.indexOf('let SOL=null;'));eval(pure+';global.F={solDeal,solFind,solApply,solDraw,solWon,solHint,canF}');
function bot(seed){const G=F.solDeal(seed,1);let guard=0,stuck=0;while(guard++<800){if(F.solWon(G))return true;const h=F.solHint(G);if(!h)return false;
  if(h.where==='s'){F.solDraw(G);stuck++;if(stuck>2*(G.stock.length+G.waste.length+2))return false;continue}stuck=0;
  if(h.where==='w'){F.solApply(G,'w',0,0,F.solFind(G,'w'))}else{const mv=F.solFind(G,'t',h.idx,h.ci);if(!mv)return false;F.solApply(G,'t',h.idx,h.ci,mv)}}return F.solWon(G)}
const out=[];for(let sd=1;sd<5000&&out.length<30;sd++)if(bot(sd))out.push(sd);console.log(JSON.stringify(out));
