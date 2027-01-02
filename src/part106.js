// Bonntown (created by Chloe) inside the arcade. The game lives in bonntown/dist and draws in its own full-screen layer.
let BT_LOADING=null;
function btLoad(){if(window.BT&&window.BT.start)return Promise.resolve(window.BT);if(BT_LOADING)return BT_LOADING;
  BT_LOADING=new Promise((res,rej)=>{const s=document.createElement('script');s.src='bonntown/dist/bonntown.js';s.onload=()=>window.BT?res(window.BT):rej(new Error('Bonntown did not load'));s.onerror=()=>{BT_LOADING=null;rej(new Error('Bonntown could not load'))};document.head.appendChild(s)});return BT_LOADING}
function btSave(){try{return JSON.parse(localStorage.getItem('bonntown.save.v1')||'null')}catch(e){return null}}
function bonntownPlay(opt){leave();mode='bonntown';setTitle('Bonntown','Created by Chloe');stage('');if(typeof stopMusic==='function')stopMusic();
  const tok=sceneToken;panel(`<div class="hintline">Opening Bonntown…</div>`);
  window.BT_ASSET_BASE='bonntown/dist/';
  let live=false;loop={stop:false,cleanup:()=>{if(live&&window.BT){try{window.BT.stop()}catch(e){}}live=false}};
  btLoad().then(BT=>{if(tok!==sceneToken)return;live=true;panel('');return BT.start(document.body,Object.assign({assetBase:'bonntown/dist/',onExit:()=>{try{BT.stop()}catch(e){}live=false;arcadeHome()}},opt||{}))})
   .catch(e=>{if(tok!==sceneToken)return;panel(`<div class="hintline">Bonntown couldn't open just now. Check the connection and try again.</div><div class="row"><button class="btn g" id="btTry">Try again</button><button class="btn w" id="btBack">Back to the arcade</button></div>`);$('btTry').onclick=()=>bonntownPlay(opt);$('btBack').onclick=()=>arcadeHome()})}
regGame({id:'bonntown',n:'Bonntown',dest:'adv',c:'#f2a23a',levels:1,s:()=>{const A=btSave();const h=A&&A.honeycombs?Object.keys(A.honeycombs).length:0;return `Created by Chloe · an open-world town where 1776 meets 2026 · Downtown is open · ${h} of 30 honeycombs`},start:()=>bonntownPlay(btSave()?{skipTitle:true}:{}),pick:()=>bonntownPlay()});
