const fs=require('fs');const src=fs.readFileSync('m3test.js','utf8').split('(async()=>{')[0];
eval(src+`(async()=>{await until(()=>$('#tPick'));await sleep(60);for(const [w,o] of [['kat','turquoise'],['will','tux'],['will','white']]){let svg=W.FML.bfSvg(w,o).replace('<svg ','<svg width="168" height="240" ');fs.writeFileSync('snaps/spr_'+w+o+'.svg',svg)}process.exit(0)})()`);
