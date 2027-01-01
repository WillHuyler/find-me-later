// Fails when two top-level functions in the built game share a name (the later one silently replaces the earlier).
const fs=require('fs');const path=require('path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const js=html.match(/<script>([\s\S]*)<\/script>/)[1];
const acorn=(()=>{try{return require('acorn')}catch(e){return null}})();
let names=[];
if(acorn){
  const ast=acorn.parse(js,{ecmaVersion:'latest',sourceType:'script',allowReturnOutsideFunction:true});
  // the game is one big function: look at its body and at the top level
  const scan=(body)=>{for(const n of body){if(n.type==='FunctionDeclaration')names.push(n.id.name)}};
  scan(ast.body);
  const walk=(n)=>{if(!n||typeof n!=='object')return;if((n.type==='FunctionExpression'||n.type==='ArrowFunctionExpression')&&n.body&&n.body.type==='BlockStatement'&&n.body.body.length>500){scan(n.body.body)}for(const k in n){const v=n[k];if(Array.isArray(v))v.forEach(walk);else if(v&&typeof v==='object'&&v.type)walk(v)}};
  walk(ast);
}else{
  // without acorn: top-level functions in the parts start a line with "function name("
  for(const m of js.matchAll(/^function ([A-Za-z_$][\w$]*)\(/gm))names.push(m[1]);
}
const seen={},dup=[];for(const n of names){if(seen[n])dup.push(n);seen[n]=1}
if(dup.length){console.log('DUPLICATE FUNCTION NAMES: '+[...new Set(dup)].join(', '));process.exit(1)}
console.log('no duplicate function names ('+names.length+' checked)');
