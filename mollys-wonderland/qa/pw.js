// shared Playwright helpers for real-browser QA of Find Me Later
const chromium=(m=>m.default||m)(require(require.resolve('@sparticuz/chromium',{paths:['/home/user/chr']})));const {chromium:pw,devices}=require('/opt/node-tools/node_modules/playwright');
exports.open=async(o={})=>{const exe=await chromium.executablePath();const px=process.env.HTTPS_PROXY||process.env.https_proxy;
 const b=await pw.launch({executablePath:exe,headless:true,args:[...chromium.args.filter(a=>!a.startsWith('--single-process')),'--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--ignore-certificate-errors','--js-flags=--expose-gc','--enable-precise-memory-info'],proxy:px?{server:px}:undefined});
 const ctx=await b.newContext({viewport:{width:o.w||402,height:o.h||742},deviceScaleFactor:o.dpr||1,hasTouch:true,isMobile:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Claude/1.261223.19',ignoreHTTPSErrors:true});
 await ctx.route('https://cdn.jsdelivr.net/**',r=>{const u=r.request().url();const f=u.includes('three')?'/home/user/gltest/node_modules/three/build/three.module.min.js':'/home/user/gltest/node_modules/cannon-es/dist/cannon-es.js';r.fulfill({status:200,contentType:'application/javascript',headers:{'access-control-allow-origin':'*'},body:require('fs').readFileSync(f)})});
 const p=await ctx.newPage();const logs=[];p.on('console',m=>{const t=m.text();if(m.type()==='error'||m.type()==='warning'||/Shader|VALIDATE|WebGL/.test(t))logs.push(m.type()+': '+t.slice(0,300))});p.on('pageerror',e=>logs.push('pageerror: '+e.message.slice(0,300)));
 if(o.storage)await ctx.addInitScript(s=>{for(const k in s)localStorage.setItem(k,s[k])},o.storage);
 await p.goto('file://'+(o.file||'/home/user/fml/index.html'));return {b,ctx,p,logs}};
exports.sleep=ms=>new Promise(r=>setTimeout(r,ms));
