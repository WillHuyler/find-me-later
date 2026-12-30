const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0];
eval(src+`(async()=>{await until(()=>$('#tPick'));W.FML.coopStart('match',30);click(await until(()=>$('#coGo')));await until(()=>$('#mGo'));click($('#mGo'));await sleep(30);
 for(let i=0;i<3;i++){const G=api().G3();log('before',G.def.n,JSON.stringify(G.st.goals.map(g=>W.FML.M3.goalLeft(G.st,g))),G.st.moves,G.over);const m=bestMove(G.st);await api().swap(m[0],m[1]);log('after swap',i,G.ann&&G.ann.text);await sleep(30)}process.exit(0)})()`);
