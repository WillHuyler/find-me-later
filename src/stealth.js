// pure model of the ballroom puzzle
const LV={w:5,h:7,exit:[2,0],start:{will:[1,6],kat:[3,6]},
 dance:(x,y)=>x>=1&&x<=3&&y>=2&&y<=4,
 block:(x,y)=>(y===0&&x!==2)||(x===0&&y===2)||(x===4&&y===5),
 guards:[
  {kind:'walk',path:[[0,1,'r'],[1,1,'r'],[2,1,'r'],[3,1,'r'],[4,1,'l'],[3,1,'l'],[2,1,'l'],[1,1,'l']],range:1},
  {kind:'turn',pos:[4,3],dirs:['l','d','l','u'],range:3},
  {kind:'turn',pos:[0,4],dirs:['u','r','d','r'],range:3}
 ]};
const D={l:[-1,0],r:[1,0],u:[0,-1],d:[0,1]};
function guardAt(g,t){if(g.kind==='walk'){const p=g.path[t%g.path.length];return {x:p[0],y:p[1],f:p[2]}}return {x:g.pos[0],y:g.pos[1],f:g.dirs[t%g.dirs.length]}}
function sight(g,t){const s=guardAt(g,t),[dx,dy]=D[s.f],out=[];let x=s.x,y=s.y;for(let i=0;i<g.range;i++){x+=dx;y+=dy;if(x<0||y<0||x>=LV.w||y>=LV.h||LV.block(x,y))break;out.push([x,y])}return out}
function dancing(st){const w=st.will,k=st.kat;if(!w||!k)return false;return LV.dance(...w)&&LV.dance(...k)&&Math.abs(w[0]-k[0])+Math.abs(w[1]-k[1])===1}
function seen(st,t){const dz=dancing(st);for(const g of LV.guards){const sl=sight(g,t);for(const who of ['will','kat']){const p=st[who];if(!p)continue;if(dz)continue;if(sl.some(q=>q[0]===p[0]&&q[1]===p[1]))return who}}return null}
function occupied(st,t,x,y,self){if(x<0||y<0||x>=LV.w||y>=LV.h||LV.block(x,y))return true;for(const g of LV.guards){const s=guardAt(g,t);if(s.x===x&&s.y===y)return true}for(const who of ['will','kat']){if(who===self)continue;const p=st[who];if(p&&p[0]===x&&p[1]===y)return true}return false}
// one turn: who in 'will'|'kat'|'both'|'wait', dir. returns {st,t,result:'ok'|'blocked'|'seen'|'win',by}
function step(st,t,who,dir){st={will:st.will&&[...st.will],kat:st.kat&&[...st.kat]};let moved=false;
 if(who!=='wait'){const movers=who==='both'?['will','kat']:[who];const [dx,dy]=D[dir];
  // move the leader first
  movers.sort((a,b)=>{const pa=st[a],pb=st[b];if(!pa||!pb)return 0;return (pb[0]*dx+pb[1]*dy)-(pa[0]*dx+pa[1]*dy)});
  for(const m of movers){const p=st[m];if(!p)continue;const nx=p[0]+dx,ny=p[1]+dy;if(!occupied(st,t,nx,ny,m)){st[m]=[nx,ny];moved=true}}
  if(!moved)return {st,t,result:'blocked'};
  for(const m of ['will','kat']){const p=st[m];if(p&&p[0]===LV.exit[0]&&p[1]===LV.exit[1])st[m]=null}
 }
 let s=seen(st,t);if(s)return {st,t,result:'seen',by:s};
 t=t+1;
 // guard stepping onto a character = seen
 for(const g of LV.guards){const q=guardAt(g,t);for(const m of ['will','kat']){const p=st[m];if(p&&p[0]===q.x&&p[1]===q.y)return {st,t,result:'seen',by:m}}}
 s=seen(st,t);if(s)return {st,t,result:'seen',by:s};
 if(!st.will&&!st.kat)return {st,t,result:'win'};
 return {st,t,result:'ok'};
}
module.exports={LV,D,guardAt,sight,dancing,seen,step};
if(require.main===module){
 const L=8;const key=(st,t)=>JSON.stringify([st.will,st.kat,t%L]);
 const start={will:LV.start.will,kat:LV.start.kat};
 // start must be safe
 console.log('start seen?',seen(start,0));
 const q=[[start,0,[]]],vis=new Set([key(start,0)]);let sol=null,count=0;
 while(q.length){const [st,t,path]=q.shift();count++;
  for(const who of ['both','will','kat','wait'])for(const dir of (who==='wait'?['-']:['l','r','u','d'])){const r=step(st,t,who,dir);if(r.result==='blocked'||r.result==='seen')continue;const np=[...path,who+':'+dir];if(r.result==='win'){sol=np;q.length=0;break}const k=key(r.st,r.t);if(!vis.has(k)){vis.add(k);q.push([r.st,r.t,np])}} if(sol)break}
 console.log('states',count,'solution',sol&&sol.length,sol&&sol.join(' '));
 // also check how many simple naive paths are caught: try "both up" repeated
 let st=start,t=0,res=[];for(let i=0;i<12;i++){const r=step(st,t,'both','u');res.push(r.result);if(r.result==='seen'||r.result==='win')break;st=r.st;t=r.t}console.log('naive both-up:',res.join(','));
}
