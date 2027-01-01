const NC=require('@napi-rs/canvas');const fs=require('fs');
try{NC.GlobalFonts.register(fs.readFileSync(require('path').join(__dirname,'..','vendor','fonts','fredoka-latin-700-normal.woff2')),'OBGMont')}catch(e){}try{NC.GlobalFonts.registerFromPath(require('path').join(__dirname,'..','vendor','fonts','fredoka-latin-700-normal.woff2'),'Fredoka')}catch(e){}
const W=+process.argv[2]||402,H=+process.argv[3]||742,times=(process.argv[4]||'0.5,1.6,2.4,3.1,3.6,4.1,5.2').split(',').map(Number),opt=JSON.parse(process.argv[5]||'{}');
let rafCb=null;const els=[];
function el(tag){if(tag==='canvas'){const c=NC.createCanvas(10,10);c.style={};c.addEventListener=()=>{};return c}const e={tag,style:{},children:[],setAttribute(){},addEventListener(t,f){this['on_'+t]=f},appendChild(x){this.children.push(x)},remove(){this.removed=true}};return e}
global.window={innerWidth:W,innerHeight:H,devicePixelRatio:1,addEventListener(){},removeEventListener(){},setTimeout:(f)=>0};
global.document={createElement:el,body:{appendChild(x){els.push(x)}},fonts:{add(){}}};
global.FontFace=function(){this.load=()=>Promise.resolve(this)};
global.Image=function(){const im=new NC.Image();setTimeout(()=>{im.src=fs.readFileSync(require('path').join(__dirname,'..','img','obg-scene.jpg'));im.onload&&im.onload()},0);Object.defineProperty(im,'_x',{value:1});return im};
global.requestAnimationFrame=f=>{rafCb=f;return 1};global.cancelAnimationFrame=()=>{};
let NOW=0;global.performance={now:()=>NOW};
const S={access:{motion:!!opt.rm},sfx:true,eggs:{},obgSeen:opt.seen||0};const TEST=false;function save(){}function ac(){return null}const EGGS={};function addEggs(o){Object.assign(EGGS,o)}function egg(){}function title(){}function $(){return null}
const src=fs.readFileSync(require('path').join(__dirname,'..','src','part42.js'),'utf8').replace(/\{const _t=title;[\s\S]*$/,'');
eval(src+';global.obgIntro=obgIntro');
(async()=>{obgIntro({egg:opt.egg||'flamingo',full:true});await new Promise(r=>setTimeout(r,50));await new Promise(r=>setTimeout(r,50));
 const wrap=els[0];const cv=wrap.children[0];
 NOW=1000;rafCb(NOW);NOW=1016;rafCb(NOW); // t0 set
 const t0=NOW;for(const t of times){NOW=t0+t*1000;rafCb(NOW);fs.writeFileSync(`${__dirname}/snaps/obg_${opt.tag||''}${W}_${t}.png`,cv.toBuffer('image/png'))}
 console.log('ok',cv.width,cv.height)})().catch(e=>{console.log('FAIL',e.stack)});
