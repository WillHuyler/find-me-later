/* ===== level design ===== */
const M3SHAPES={full:null,
 diamond:['..oooo..','.oooooo.','oooooooo','oooooooo','oooooooo','oooooooo','.oooooo.','..oooo..'],
 hourglass:['oooooooo','oooooooo','.oooooo.','..oooo..','..oooo..','.oooooo.','oooooooo','oooooooo'],
 heart:['.oo..oo.','oooooooo','oooooooo','oooooooo','.oooooo.','..oooo..','...oo...','...oo...'],
 window:['oooooooo','oooooooo','oo.oo.oo','oooooooo','oooooooo','oo.oo.oo','oooooooo','oooooooo'],
 pillars:['oooooooo','o.oooo.o','o.oooo.o','oooooooo','oooooooo','o.oooo.o','o.oooo.o','oooooooo'],
 cross:['..oooo..','..oooo..','oooooooo','oooooooo','oooooooo','oooooooo','..oooo..','..oooo..'],
 zig:['oooooooo','o.oooooo','oooooo.o','oooooooo','oooooooo','o.oooooo','oooooo.o','oooooooo']};
const REGIONS=[{id:'flamingo',n:'The Black Flamingo',c1:'#2b1a3d',c2:'#5b2a8c',acc:'#ff4f9a',story:'ch1'},{id:'culinary',n:'The Culinary Kingdom',c1:'#c77a32',c2:'#ffd9a8',acc:'#ffc23c',story:'culinary'},
 {id:'road',n:'The Great American Road Trip',c1:'#2f7a9a',c2:'#9fd8ff',acc:'#1fc8b8',story:'road'},{id:'ridic',n:'The Kingdom of Ridiculousness',c1:'#7b4fd6',c2:'#c9b3ff',acc:'#ff9cc8',story:'ridic'},
 {id:'build',n:"The Builders' Universe",c1:'#1b2445',c2:'#5f8cff',acc:'#7fe8dc',story:'build'},{id:'cinema',n:'The Cinema Multiverse',c1:'#3a0f1e',c2:'#a01c45',acc:'#ffc23c',story:'cinema'},
 {id:'voyager',n:'The Voyager',c1:'#0b0d26',c2:'#3a2a7a',acc:'#b388ff',story:'voyager'},{id:'family',n:'The Family Adventure',c1:'#5b2a6e',c2:'#ffb07a',acc:'#ff7c8f',story:'family'}];
const PER_REGION=12,M3COUNT=REGIONS.length*PER_REGION;
function overlay(shape,f){const base=(M3SHAPES[shape]||M3SHAPES.window).map(r=>r.split(''));return base.map((row,y)=>row.map((c,x)=>c==='.'?'.':f(x,y)||'o').join(''))}
function m3Level(n){ // n from 1
  const r=Math.floor((n-1)/PER_REGION),k=(n-1)%PER_REGION;const ne=r*6+Math.floor(k/2)+1;const colors=n<=3?4:5;
  const shapes=['full','diamond','window','hourglass','heart','pillars','cross','zig'];let shape=n<=2?'full':shapes[(n+r)%shapes.length];
  const goals=[];let mask=null;let moves=Math.max(15,27-Math.floor(ne/4))+(k===PER_REGION-1?3:0);
  const t1=n%colors,t2=(n+2)%colors;
  if(n===1){goals.push({k:'c',t:0,n:12})}
  else if(n===2){goals.push({k:'c',t:1,n:15},{k:'c',t:2,n:15})}
  else{const type=(n<5)?(n===3?'butter':'collect'):[ 'collect','butter',r>=1?'wrap':'crate','mix',r>=2?'syrup':'butter','mix','drop','crate',r>=1?'wrapdrop':'butter','mix',r>=2?'syrup':'crate','mix'][k];
    if(type==='drop'||type==='wrap'||type==='syrup'||type==='wrapdrop'){return special(n,r,k,ne,shape,colors,moves,t1)}
    const amt=Math.min(30,12+Math.floor(ne*0.5));if(type!=='collect')moves+=6;if(ne>=40)moves+=5;if(ne<=12)moves+=3;if(type==='mix'&&ne>20)moves+=3;if(type==='mix'&&r>=3)moves+=3;if(type==='butter'&&r>=5)moves+=2;
    if(type==='collect'){goals.push({k:'c',t:t1,n:amt},{k:'c',t:t2,n:amt-4});mask=shape==='full'?null:overlay(shape,()=>null)}
    if(type==='butter'||type==='mix'){mask=overlay(shape==='full'?'window':shape,(x,y)=>{const cy=Math.abs(y-3.5),cx=Math.abs(x-3.5);if(ne>12&&cy<1.6&&cx<1.6)return 'B';const rr3=Math.min(r,3);return (cy<1.6+rr3*.3||cx<1+rr3*.3)?'b':null});goals.push({k:'butter'})}
    if(type==='crate'||type==='mix'){const base=mask||overlay(shape==='full'?'window':shape,()=>null);mask=base.map((row,y)=>row.split('').map((c,x)=>c==='.'?'.':((y===0||y===7)&&x>=2&&x<=5)||((x===0||x===7)&&y>=3&&y<=4)?(ne>20?'C':'c'):c).join(''));goals.push({k:'crate'})}
    if(type==='mix')goals.push({k:'c',t:t1,n:Math.floor(amt*.7)})}
  return {n,region:r,colors,moves:tune(moves,n,r),goals,mask,seed:n*7919+13}}
function tune(m,n,r){return n<=6?m:Math.max(14,Math.round(m*(.84-.025*r)))}
// pecan pies to bring down, gift-wrapped pieces, spreading syrup
function special(n,r,k,ne,shape,colors,moves,t1){const goals=[];let mask=null;const sh=shape==='full'?'window':shape;moves+=7+(ne>=40?3:0);
  const pies=Math.min(4,2+Math.floor(r/3)+(k>=8?1:0));if(k===6||k===8||r===0)moves+=pies*2+(r>=5?3:0);
  const amt=Math.min(24,10+Math.floor(ne*.35));
  if(r===0||k===6){mask=overlay(sh,()=>null);goals.push({k:'drop',n:pies},{k:'c',t:t1,n:amt})}
  else if(k===2){mask=overlay(sh,(x,y)=>{const cy=Math.abs(y-3.5),cx=Math.abs(x-3.5);return (Math.max(cx,cy)>1&&Math.max(cx,cy)<2.6)&&(x+y)%2===0?(ne>30&&cx<2&&cy<2?'W':'w'):null});goals.push({k:'wrap'},{k:'c',t:t1,n:Math.floor(amt*.9)})}
  else if(k===8){mask=overlay(sh,(x,y)=>(y===4||y===5)&&(x===1||x===2||x===5||x===6)?'w':null);goals.push({k:'drop',n:pies},{k:'wrap'});moves+=5}
  else{const seeds=k===4?[[0,7],[7,7],[0,6],[7,6],[1,7],[6,7]]:[[0,7],[1,7],[2,7],[5,7],[6,7],[7,7],[0,6],[7,6],[3,7],[4,7]];
    mask=overlay(sh,(x,y)=>seeds.some(([a,b])=>a===x&&b===y)?'s':null);goals.push({k:'syrup'},{k:'c',t:t1,n:Math.floor(amt*.9)});moves+=2}
  return {n,region:r,colors,moves:tune(moves,n,r),goals,mask,seed:n*7919+13}}
if(typeof module!=='undefined')module.exports={m3Level,REGIONS,PER_REGION,M3COUNT};
