// Finds deals that can be won, for the "Only deals that can be won" setting, and proves every one by playing it out with the game's own rules.
// node winpools.js find klondike 60 45      -> looks for 60 deals, for at most 45 seconds
// node winpools.js check                    -> replays every deal in SC_WIN_MORE and fails if one is not won
const fs=require('fs'),path=require('path');const src=f=>fs.readFileSync(path.join(__dirname,'..','src',f),'utf8');
const body=src('part74.js');const rules=body.slice(0,body.indexOf('// ---------- 3D table behind the cards'));const more=src('part101.js');
const p109=fs.existsSync(path.join(__dirname,'..','src','part109.js'))?src('part109.js'):'const SC_WIN_MORE={};';
const F=new Function('window',rules+'\n'+more.slice(0,more.indexOf('if(GREG.solc)'))+'\n'+src('part108.js')+'\n'+p109+'\nreturn {scRulesFor,scFindWin,scApply,scRng,scStuck,SC_WIN_MORE};')({});
const [,,cmd,vid,n,secs,from]=process.argv;
const play=(vid,seed,o)=>{const {R}=F.scRulesFor(vid);R.setup(F.scRng(seed));const line=F.scFindWin(R,o);if(!line)return null;for(const m of line)if(!F.scApply(R,m))return null;return R.won()?line:null};
if(cmd==='find'){const t0=Date.now();const out=[];let k=0;for(let seed=+from||100003;out.length<+n&&Date.now()-t0<+secs*1000;seed+=7919){k++;const l=play(vid,seed,{tries:12,cap:400,seed:11});if(l)out.push([seed,l.length])}
 fs.writeFileSync(`/tmp/pool_${vid}.json`,JSON.stringify(out));console.log(vid,out.length,'of',k,'in',((Date.now()-t0)/1000).toFixed(0)+'s')}
else{let bad=0,all=0;for(const [v,list] of Object.entries(F.SC_WIN_MORE)){if(vid&&v!==vid)continue;let w=0;for(const s of list){all++;if(play(v,s,{tries:12,cap:400,seed:11}))w++;else{bad++;console.log('NOT WON',v,s)}}console.log(v,w+'/'+list.length)}console.log(bad?'FAIL':'ALL PASS',all,'deals');process.exit(bad?1:0)}
