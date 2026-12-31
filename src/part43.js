/* ================= CITY CHAOS: 3D engine (Three.js + cannon-es) =================
   Pure engine: no DOM except the renderer it is given. createCityChaos(THREE,CANNON,{renderer,mode,seed,quality}) */
function createCityChaos(THREE,CANNON,opt){
const R0=opt.seed||1;let seed=R0;const rnd=()=>{seed=seed*16807%2147483647;return (seed-1)/2147483646};
const Q=Object.assign({shadows:true,shadowSize:2048,debris:150,dust:260},opt.quality||{});
const renderer=opt.renderer;const scene=new THREE.Scene();const CW=2.4,FH=2.0,DEPTH=6,FRONT=DEPTH/2,WALKZ=4.3;
const cam=new THREE.PerspectiveCamera(42,1,.5,700);
const G={t:0,time:opt.time||150,score:0,combo:0,comboT:0,best:0,ticket:false,over:false,won:false,shake:0,hitstop:0,events:[],popups:[],collapsed:0,chunksBroken:0,cars:0,drones:0};
// ---------- sky, light, ground ----------
const skyG=new THREE.SphereGeometry(500,24,12);const skyM=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{top:{value:new THREE.Color('#2f7fe0')},mid:{value:new THREE.Color('#a9d6ff')},bot:{value:new THREE.Color('#ffd9b0')}},
  vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 top,mid,bot;varying float h;void main(){vec3 c=h>0.?mix(mid,top,smoothstep(0.,.5,h)):mix(mid,bot,smoothstep(0.,-.2,h));gl_FragColor=vec4(c,1.);}'});
const skyMesh=new THREE.Mesh(skyG,skyM);scene.add(skyMesh);
// image-based light: render the sky (plus a warm sun and a cool ground bounce) into an environment map
try{const pm=new THREE.PMREMGenerator(renderer);const es=new THREE.Scene();es.add(new THREE.Mesh(skyG,skyM));const sunB=new THREE.Mesh(new THREE.SphereGeometry(40,12,8),new THREE.MeshBasicMaterial({color:new THREE.Color(9,8,6.5)}));sunB.position.set(-180,260,160);es.add(sunB);const gb=new THREE.Mesh(new THREE.PlaneGeometry(1200,1200),new THREE.MeshBasicMaterial({color:'#6d6a62',side:THREE.DoubleSide}));gb.rotation.x=-Math.PI/2;gb.position.y=-20;es.add(gb);scene.environment=pm.fromScene(es,.04).texture;pm.dispose()}catch(e){}scene.fog=new THREE.Fog('#c8dcf0',55,230);
const hemi=new THREE.HemisphereLight('#fff4e0','#6a6a7a',scene.environment?.45:1.05);scene.add(hemi);const sun=new THREE.DirectionalLight('#fff0d4',2.4);sun.position.set(-30,60,40);scene.add(sun);scene.add(sun.target);
if(Q.shadows){sun.castShadow=true;sun.shadow.mapSize.set(Q.shadowSize,Q.shadowSize);Object.assign(sun.shadow.camera,{left:-40,right:40,top:40,bottom:-40,near:1,far:220});sun.shadow.bias=-.0004;sun.shadow.normalBias=.03}
const mat=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85,metalness:0},o||{}));
// small tiling textures for asphalt, paving and grass
function tileTex(kind){const W=128,d=new Uint8Array(W*W*4);let sd=kind.length*977+13;const r=()=>{sd=sd*16807%2147483647;return sd/2147483647};
  for(let y=0;y<W;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;let c;const n=r();
    if(kind==='asphalt'){const v=58+n*22+(r()<.02?40:0);c=[v,v+2,v+6]}
    else if(kind==='pave'){const seam=(x%32)<1||(y%32)<1;const v=seam?150:196+n*14+((Math.floor(x/32)+Math.floor(y/32))%2?6:0);c=[v,v-4,v-12]}
    else{const v=n*26;c=[92+v,128+v*1.3,70+v*.6]}
    d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=255}
  const t=new THREE.DataTexture(d,W,W,THREE.RGBAFormat);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}
const TX={asphalt:tileTex('asphalt'),pave:tileTex('pave'),grass:tileTex('grass')};TX.asphalt.repeat.set(180,2);TX.pave.repeat.set(260,1);TX.grass.repeat.set(160,70);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(900,400),mat('#ffffff',{map:TX.grass}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
const street=new THREE.Mesh(new THREE.PlaneGeometry(900,9),mat('#ffffff',{map:TX.asphalt,roughness:.92}));street.rotation.x=-Math.PI/2;street.position.set(0,.02,9.5);street.receiveShadow=true;scene.add(street);
const walk=new THREE.Mesh(new THREE.PlaneGeometry(900,3.4),mat('#ffffff',{map:TX.pave}));walk.rotation.x=-Math.PI/2;walk.position.set(0,.03,4.7);walk.receiveShadow=true;scene.add(walk);
const curb=new THREE.Mesh(new THREE.BoxGeometry(900,.25,.3),mat('#9d978a'));curb.position.set(0,.12,6.4);curb.receiveShadow=true;scene.add(curb);
{const dash=new THREE.InstancedMesh(new THREE.BoxGeometry(2.4,.02,.25),mat('#ffe27a',{emissive:'#55400a'}),160);const m=new THREE.Matrix4();for(let i=0;i<160;i++){m.makeTranslation(-120+i*4.5,.04,9.5);dash.setMatrixAt(i,m)}scene.add(dash)}
// window texture: 2x2 windows per chunk face, with frames and some lit panes
// ---------- facades: four building styles, each with colour, roughness/metal and a normal map ----------
function facade(style){const W=256,H=256;const col=new Uint8Array(W*H*4),orm=new Uint8Array(W*H*4),hgt=new Float32Array(W*H);let sd=31+style*97;const r=()=>{sd=sd*16807%2147483647;return sd/2147483647};
  const put=(x,y,c,rough,metal,h)=>{const i=(y*W+x)*4;col[i]=c[0];col[i+1]=c[1];col[i+2]=c[2];col[i+3]=255;orm[i]=255;orm[i+1]=rough;orm[i+2]=metal;orm[i+3]=255;hgt[y*W+x]=h};
  const winBoxes=style===2?[[10,18,246,170]]:[[34,40,114,172],[142,40,222,172]];
  const brickCol=[[164,72,52],[150,62,46],[178,86,60],[140,58,44]];
  for(let yy=0;yy<H;yy++)for(let x=0;x<W;x++){const y=Math.floor(yy*214/256);let c,ro=230,me=0,h=1;
    // wall
    if(style===0){const row=Math.floor(y/13),off=row%2?16:0,bx=Math.floor((x+off)/32),mort=(y%13)<2||((x+off)%32)<2;const bc=brickCol[(bx*7+row*3)%4];const n=(r()-.5)*14;c=mort?[196,184,168]:[bc[0]+n,bc[1]+n*.6,bc[2]+n*.5];h=mort?.6:1;ro=mort?250:215}
    else if(style===1){const row=Math.floor(y/27),off=row%2?32:0,mort=(y%27)<2||((x+off)%64)<2;const n=(r()-.5)*10;c=mort?[200,190,172]:[226+n,214+n,190+n];h=mort?.7:1;ro=200}
    else if(style===2){const n=(r()-.5)*6;c=[150+n,160+n,172+n];ro=110;me=120;h=1}
    else{const pier=(x%128)<12||(x%128)>116;const n=(r()-.5)*8;c=pier?[236+n,232+n,224+n]:[244+n,240+n,232+n];h=pier?1.1:1;ro=180}
    // sill band and lintel
    const inWin=winBoxes.find(([x0,y0,x1,y1])=>x>=x0&&x<x1&&y>=y0&&y<y1);
    if(!inWin&&style!==2){for(const [x0,y0,x1,y1] of winBoxes){if(x>=x0-6&&x<x1+6&&y>=y1&&y<y1+10){c=[232,226,212];h=1.25;ro=170}if(x>=x0-4&&x<x1+4&&y>=y0-10&&y<y0){c=style===0?[226,214,196]:[214,206,190];h=1.15;ro=170}}}
    if(inWin){const [x0,y0,x1,y1]=inWin;const fx=Math.min(x-x0,x1-1-x),fy=Math.min(y-y0,y1-1-y);const fw=style===2?3:6;
      const mull=style===2?((x-x0)%59<3||(y-y0)%76<3):(Math.abs(x-(x0+x1)/2)<2||Math.abs(y-(y0+(y1-y0)*.42))<2);
      if(fx<fw||fy<fw||mull){c=style===2?[46,52,60]:style===0?[244,240,232]:style===1?[46,74,58]:[64,96,128];ro=120;me=style===2?220:0;h=.92}
      else{// glass: dark with a sky gradient so reflections read even without an environment
        const t=(y-y0)/(y1-y0);const lit=((Math.floor(x/64)+style)%5===0)&&style!==2;c=lit?[255,214,140]:style===2?[96+t*50,138+t*50,170+t*40]:[70+t*40,98+t*44,128+t*46];ro=lit?120:30;me=lit?0:110;h=.75;
        if(!lit&&(x+y)%46<5)c=[c[0]+46,c[1]+50,c[2]+54]}}
    if(style===2&&y>=170){const n=(r()-.5)*6;c=[70+n,78+n,92+n];ro=140;me=150;h=1}
    put(x,yy,c.map(v=>Math.max(0,Math.min(255,v|0))),ro,me,h)}
  const nrm=new Uint8Array(W*H*4);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;const gx=hgt[y*W+Math.min(W-1,x+1)]-hgt[y*W+Math.max(0,x-1)],gy=hgt[Math.min(H-1,y+1)*W+x]-hgt[Math.max(0,y-1)*W+x];nrm[i]=128-gx*160;nrm[i+1]=128+gy*160;nrm[i+2]=255;nrm[i+3]=255}
  const mk=(d,srgb)=>{const t=new THREE.DataTexture(d,W,H,THREE.RGBAFormat);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.flipY=false;t.needsUpdate=true;return t};
  return {map:mk(col,true),orm:mk(orm),normal:mk(nrm)}}
function farTex(){const W=128,d=new Uint8Array(W*W*4);for(let y=0;y<W;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;const cx=x%64,cy=y%64;const win=cx>=12&&cx<52&&cy>=14&&cy<52;const frame=win&&(Math.abs(cx-32)<2||Math.abs(cy-33)<2);const lit=((Math.floor(x/64)*3+Math.floor(y/64)*5+((x*7)>>6))%4)===0;
    let c=[255,255,255];if(win){c=frame?[230,230,235]:lit?[255,226,150]:[70,100,140];if(!frame&&!lit){const g=(cx+cy)%40<6?40:0;c=[c[0]+g,c[1]+g,c[2]+g]}}if(!win&&(cy<4||cy>60))c=[215,210,205];d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=255}
  const t=new THREE.DataTexture(d,W,W,THREE.RGBAFormat);t.colorSpace=THREE.SRGBColorSpace;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
const FAR=(()=>{const W=128,H=256,d=new Uint8Array(W*H*4);let sd=5;const r=()=>{sd=sd*16807%2147483647;return sd/2147483647};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;const cx=x%32,cy=y%16;const win=cx>=7&&cx<25&&cy>=4&&cy<13;let c=[236,236,236];
    if(win){const lit=((Math.floor(x/32)*7+Math.floor(y/16)*13)%9)===0;c=lit?[255,226,160]:[120,140,166]}else if(cy<2)c=[214,214,214];d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=255}
  const t=new THREE.DataTexture(d,W,H,THREE.RGBAFormat);t.colorSpace=THREE.SRGBColorSpace;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;return t})();
const FAC=[0,1,2,3].map(facade);
const WT=FAC[0].map;
// the building block: a wall slab with a stone ledge along the bottom of its front face
function blockGeo(){const a=new THREE.BoxGeometry(CW,FH,DEPTH),b=new THREE.BoxGeometry(CW+.04,.16,.34);b.translate(0,-FH/2+.08,DEPTH/2+.17);
  const uvb=b.attributes.uv;for(let i=0;i<uvb.count;i++)uvb.setXY(i,.5,.12);
  // front face uv: flip v so the texture's top row sits at the top of the wall
  const ga=a.toNonIndexed(),gb=b.toNonIndexed();const n=ga.attributes.position.count+gb.attributes.position.count;const g=new THREE.BufferGeometry();
  for(const k of ['position','normal','uv']){const A=ga.attributes[k],Bb=gb.attributes[k];const arr=new Float32Array((A.count+Bb.count)*A.itemSize);arr.set(A.array,0);arr.set(Bb.array,A.array.length);g.setAttribute(k,new THREE.BufferAttribute(arr,A.itemSize))}
  const uv=g.attributes.uv;for(let i=0;i<ga.attributes.position.count;i++)uv.setY(i,1-uv.getY(i));g.computeBoundingSphere();return g}
// ---------- buildings ----------
const PAL=['#f2c18d','#e48a7a','#9fc4e8','#f5e3b5','#c9a7e8','#a8d8b0','#f0a6c0','#ffd27a'];
const B=[];let x=-6;const NB=opt.buildings||8;
for(let i=0;i<NB;i++){const C=3+Math.floor(rnd()*2),F=5+Math.floor(rnd()*6)+(i%3===2?2:0);const w=C*CW;const sty=(i*3+Math.floor(rnd()*4))%4;B.push({i,s:sty,x0:x,x1:x+w,C,F,col:[['#ffffff','#f4ece6','#fff4ee'],['#fff8ee','#f2ead8','#ffffff'],['#e8f2ff','#dff0f4','#ffffff'],['#ffd9c4','#cfe6ff','#ffe8a8','#d8f0d0','#f4d4ec']][sty][Math.floor(rnd()*(sty===3?5:3))],state:'up',t:0,chunks:[],roofY:F*FH,ticket:i===Math.min(NB-1,4)});x+=w+3.2+rnd()*2.5}
const CITY_END=x;
const chunkGeo=blockGeo();
const CHS=[0,1,2,3].map(st=>{const n=Math.max(1,B.filter(b=>b.s===st).reduce((a,b)=>a+b.C*b.F,0));const m=new THREE.InstancedMesh(chunkGeo,new THREE.MeshStandardMaterial({map:FAC[st].map,roughnessMap:FAC[st].orm,metalnessMap:FAC[st].orm,normalMap:FAC[st].normal,normalScale:new THREE.Vector2(1.2,1.2),roughness:1,metalness:1,envMapIntensity:1.1}),n);m.castShadow=Q.shadows;m.receiveShadow=Q.shadows;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.count=n;return m});const CNT=[0,0,0,0];
const tmpM=new THREE.Matrix4(),tmpQ=new THREE.Quaternion(),tmpE=new THREE.Euler(),tmpP=new THREE.Vector3(),tmpS=new THREE.Vector3(),tmpC=new THREE.Color();let k=0;
B.forEach(b=>{const base=new THREE.Color(b.col);for(let f=0;f<b.F;f++)for(let c=0;c<b.C;c++){const ch={b,c,f,m:CHS[b.s],idx:CNT[b.s]++,hp:2,alive:true,off:new THREE.Vector3(),rot:new THREE.Euler(),col:base.clone().offsetHSL(0,0,(f%2?-.015:0)+(c%2?.008:0)),sh:0};b.chunks.push(ch);setChunk(ch)}});
function chunkPos(ch){return [ch.b.x0+ch.c*CW+CW/2,ch.f*FH+FH/2,0]}
function setChunk(ch){const [px,py,pz]=chunkPos(ch);if(!ch.alive){tmpM.makeScale(0,0,0);ch.m.setMatrixAt(ch.idx,tmpM);return}const j=ch.sh>0?(Math.sin(G.t*90+ch.idx)*.06*ch.sh):0;tmpP.set(px+ch.off.x+j,py+ch.off.y,pz+ch.off.z);tmpQ.setFromEuler(ch.rot);tmpS.set(1,1,1);tmpM.compose(tmpP,tmpQ,tmpS);ch.m.setMatrixAt(ch.idx,tmpM);
  tmpC.copy(ch.col);if(ch.hp<2)tmpC.multiplyScalar(.6);ch.m.setColorAt(ch.idx,tmpC)}
CHS.forEach(m=>{m.instanceColor&&m.instanceColor.setUsage(THREE.DynamicDrawUsage);scene.add(m)});
// roofs, water towers, antennas, the golden ticket
B.forEach(b=>{const g=new THREE.Group();const roof=new THREE.Mesh(new THREE.BoxGeometry(b.C*CW+.4,.45,DEPTH+.4),mat('#585d68'));roof.position.y=.22;roof.castShadow=roof.receiveShadow=Q.shadows;g.add(roof);
  const ledge=new THREE.Mesh(new THREE.BoxGeometry(b.C*CW+.6,.25,.3),mat('#e8e2d6'));ledge.position.set(0,.55,FRONT+.15);g.add(ledge);
  if(rnd()<.6){const tw=new THREE.Group();const tank=new THREE.Mesh(new THREE.CylinderGeometry(.9,.9,1.6,12),mat('#8a5a3a'));tank.position.y=2.2;const cap=new THREE.Mesh(new THREE.ConeGeometry(1.0,.8,12),mat('#6a4028'));cap.position.y=3.4;tw.add(tank,cap);for(const [a,c2] of [[-.6,-.6],[.6,-.6],[-.6,.6],[.6,.6]]){const leg=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,1.4),mat('#444'));leg.position.set(a,.8,c2);tw.add(leg)}tw.position.set((rnd()-.5)*b.C*CW*.5,.3,-1);tw.traverse(o=>{if(o.isMesh){o.castShadow=Q.shadows}});g.add(tw)}
  else{const ant=new THREE.Mesh(new THREE.CylinderGeometry(.06,.1,3.5),mat('#cfd3da',{metalness:.6,roughness:.3}));ant.position.set(b.C*CW*.25,2,-1.5);g.add(ant);const bl=new THREE.Mesh(new THREE.SphereGeometry(.16,8,6),mat('#ff3b3b',{emissive:'#ff1010',emissiveIntensity:1.5}));bl.position.set(b.C*CW*.25,3.8,-1.5);g.add(bl)}
  if(b.ticket){const tk=new THREE.Mesh(new THREE.BoxGeometry(1.1,.7,.06),mat('#ffd34a',{emissive:'#ffb000',emissiveIntensity:.9,metalness:.6,roughness:.25}));tk.position.set(0,1.6,1);g.add(tk);b.tk=tk}
  g.position.set((b.x0+b.x1)/2,b.roofY,0);scene.add(g);b.roof=g;
  // awning and door at street level
  const aw=new THREE.Mesh(new THREE.BoxGeometry(b.C*CW*.8,.18,1.4),mat(['#ff4f9a','#1fc8b8','#ffc23c','#9b6bff'][b.i%4]));aw.position.set((b.x0+b.x1)/2,1.75,FRONT+.7);aw.castShadow=Q.shadows;scene.add(aw);b.awning=aw});
// background skyline (not destructible)
{// two hazy rows of distant towers behind the play street
  const rows=[[40,-40,22,58,.45],[34,-78,30,90,.7]];rows.forEach(([n,z0,h0,h1,haze],ri)=>{const bg=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({map:FAR,roughness:.9,envMapIntensity:.4}),n);
   for(let i=0;i<n;i++){const w=7+rnd()*9,h=h0+rnd()*(h1-h0),d=7+rnd()*6;tmpM.compose(tmpP.set(-60+i*(CITY_END+120)/n+rnd()*4,h/2,z0-rnd()*14),tmpQ.identity(),tmpS.set(w,h,d));bg.setMatrixAt(i,tmpM);bg.setColorAt(i,tmpC.set(PAL[(i+ri*3)%PAL.length]).lerp(new THREE.Color('#9fb8d6'),haze))}scene.add(bg)})}
// street lamps and trees on the far side of the street
{const n=Math.ceil((CITY_END+60)/12);const pole=new THREE.InstancedMesh(new THREE.CylinderGeometry(.09,.12,5),mat('#3d4450',{metalness:.5,roughness:.4}),n);const bulb=new THREE.InstancedMesh(new THREE.SphereGeometry(.28,10,8),mat('#fff3c4',{emissive:'#ffd98a',emissiveIntensity:1.2}),n);
  const trunk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.18,.25,1.6),mat('#7a5232'),n);const crown=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.4,1),mat('#ffffff',{flatShading:true,roughness:.9}),n*3);
  for(let i=0;i<n;i++){const px=-20+i*12;pole.setMatrixAt(i,tmpM.makeTranslation(px,2.5,14.6));bulb.setMatrixAt(i,tmpM.makeTranslation(px,5.1,14.6));trunk.setMatrixAt(i,tmpM.makeTranslation(px+6,.8,15.2));for(let k=0;k<3;k++){const sc=.75+rnd()*.45;tmpE.set(rnd()*3,rnd()*3,rnd()*3);tmpQ.setFromEuler(tmpE);tmpM.compose(tmpP.set(px+6+(k-1)*.75,2.4+(k===1?.7:0)+rnd()*.3,15.2+(rnd()-.5)*.6),tmpQ,tmpS.set(sc,sc*1.05,sc));crown.setMatrixAt(i*3+k,tmpM);crown.setColorAt(i*3+k,tmpC.set(['#4f9e4c','#63b25a','#3f8a44','#78bf62'][Math.floor(rnd()*4)]))}tmpQ.identity()}
  [pole,trunk,crown].forEach(m=>{m.castShadow=Q.shadows});scene.add(pole,bulb,trunk,crown);
  // benches, hydrants and flower planters along the near sidewalk
  const bench=new THREE.Group();const wood=mat('#9b6a3f',{roughness:.7}),iron=mat('#2f3440',{metalness:.6,roughness:.4});const seat=new THREE.Mesh(new THREE.BoxGeometry(1.6,.1,.45),wood);seat.position.y=.45;const back=new THREE.Mesh(new THREE.BoxGeometry(1.6,.4,.08),wood);back.position.set(0,.75,-.2);bench.add(seat,back);for(const a of [-.7,.7]){const l=new THREE.Mesh(new THREE.BoxGeometry(.08,.45,.4),iron);l.position.set(a,.22,0);bench.add(l)}
  const hyd=new THREE.Group();const hm=mat('#d8382c',{roughness:.45,metalness:.2});const hb=new THREE.Mesh(new THREE.CylinderGeometry(.16,.2,.7,12),hm);hb.position.y=.35;const ht=new THREE.Mesh(new THREE.SphereGeometry(.17,12,8),hm);ht.position.y=.72;const hs=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.5,8),hm);hs.rotation.z=Math.PI/2;hs.position.y=.45;hyd.add(hb,ht,hs);
  const pl=new THREE.Group();const box=new THREE.Mesh(new THREE.BoxGeometry(1.2,.5,.6),mat('#c9b89a'));box.position.y=.25;pl.add(box);for(let k=0;k<7;k++){const f=new THREE.Mesh(new THREE.SphereGeometry(.13,8,6),mat(['#ff6f91','#ffd23f','#ff9f1c','#c77dff'][k%4],{roughness:.6}));f.position.set(-.45+k*.15,.6+rnd()*.12,(rnd()-.5)*.3);pl.add(f)}const leaf=new THREE.Mesh(new THREE.BoxGeometry(1.1,.18,.5),mat('#4f9e4c'));leaf.position.y=.55;pl.add(leaf);
  const props=[bench,hyd,pl];for(let i=0;i<Math.ceil((CITY_END+40)/7);i++){const o=props[i%3].clone();o.position.set(-14+i*7+rnd()*2,0,6.0+(i%3===0?-.3:0));o.traverse(m=>{if(m.isMesh){m.castShadow=Q.shadows}});scene.add(o)}}
// clouds
const clouds=[];for(let i=0;i<9;i++){const c=new THREE.Group();const cm=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:1,emissive:'#ffffff',emissiveIntensity:.15});for(let j=0;j<5;j++){const s=new THREE.Mesh(new THREE.IcosahedronGeometry(2+rnd()*2,1),cm);s.position.set(j*2.4-5,rnd()*1.5,rnd()*2);c.add(s)}c.position.set(-60+i*(CITY_END+120)/9,42+rnd()*16,-70-rnd()*30);scene.add(c);clouds.push(c)}
// ---------- debris (physics) ----------
const world=new CANNON.World({gravity:new CANNON.Vec3(0,-32,0)});world.broadphase=new CANNON.SAPBroadphase(world);world.allowSleep=true;world.defaultContactMaterial.friction=.4;world.defaultContactMaterial.restitution=.25;
{const gb=new CANNON.Body({mass:0,shape:new CANNON.Plane()});gb.quaternion.setFromEuler(-Math.PI/2,0,0);world.addBody(gb)}
const DN=Q.debris;const DEB=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({roughness:.8,map:WT}),DN);DEB.castShadow=Q.shadows;DEB.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(DEB);
const deb=[];let debNext=0;for(let i=0;i<DN;i++){DEB.setMatrixAt(i,tmpM.makeScale(0,0,0));DEB.setColorAt(i,tmpC.set('#ffffff'))}
function spawnDebris(px,py,pz,col,dir,n,size){for(let j=0;j<n;j++){const i=debNext;debNext=(debNext+1)%DN;let d=deb[i];if(d&&d.body)world.removeBody(d.body);const s=(size||.9)*(.5+rnd()*.7);const sx=s*(.8+rnd()*.6),sy=s*(.5+rnd()*.5),sz=s*(.8+rnd()*.6);
  const body=new CANNON.Body({mass:sx*sy*sz,shape:new CANNON.Box(new CANNON.Vec3(sx/2,sy/2,sz/2))});body.position.set(px+(rnd()-.5)*1.5,py+(rnd()-.5)*1.2,pz+(rnd()-.5)*1.2);body.velocity.set(dir.x*(6+rnd()*8)+(rnd()-.5)*6,dir.y*(4+rnd()*6)+rnd()*7,dir.z*(4+rnd()*8)+(rnd()-.5)*5);body.angularVelocity.set((rnd()-.5)*12,(rnd()-.5)*12,(rnd()-.5)*12);body.allowSleep=true;body.sleepSpeedLimit=.4;world.addBody(body);
  deb[i]={body,sx,sy,sz,life:9};DEB.setColorAt(i,tmpC.copy(col));}if(DEB.instanceColor)DEB.instanceColor.needsUpdate=true}
// ---------- dust and sparks (billboards) ----------
function soft(){const W=64,d=new Uint8Array(W*W*4);for(let y=0;y<W;y++)for(let x=0;x<W;x++){const r=Math.hypot(x-31.5,y-31.5)/32;const a=Math.max(0,1-r);const i=(y*W+x)*4;d[i]=d[i+1]=d[i+2]=255;d[i+3]=Math.round(205*a*a)}const t=new THREE.DataTexture(d,W,W,THREE.RGBAFormat);t.needsUpdate=true;return t}
const PN=Q.dust;const PM=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:soft(),transparent:true,depthWrite:false,fog:true}),PN);PM.instanceMatrix.setUsage(THREE.DynamicDrawUsage);PM.frustumCulled=false;scene.add(PM);
const parts=[];let pNext=0;for(let i=0;i<PN;i++){parts.push({life:0});PM.setMatrixAt(i,tmpM.makeScale(0,0,0));PM.setColorAt(i,tmpC.set('#fff'))}
function puff(px,py,pz,n,col,spd,size,up){for(let j=0;j<n;j++){const p=parts[pNext];pNext=(pNext+1)%PN;Object.assign(p,{x:px+(rnd()-.5)*1.2,y:py+(rnd()-.5)*1.2,z:pz+(rnd()-.5)*1.2,vx:(rnd()-.5)*spd,vy:(up==null?rnd()*.6:up)*spd+rnd()*spd*.4,vz:(rnd()-.5)*spd*.6+spd*.2,s:size*(.6+rnd()*.8),grow:1.6+rnd(),life:1.2+rnd()*1.2,t:0,col:new THREE.Color(col).offsetHSL(0,0,(rnd()-.5)*.08)})}}
// ---------- cars and drones ----------
const CARC=['#ff4f9a','#1fc8b8','#ffc23c','#9b6bff','#ffffff','#ff7a3c'];const cars=[];
function makeCar(c){const g=new THREE.Group();const body=new THREE.Mesh(new THREE.BoxGeometry(2.6,.8,1.3),mat(c,{metalness:.3,roughness:.35}));body.position.y=.65;const top=new THREE.Mesh(new THREE.BoxGeometry(1.4,.6,1.15),mat('#bfe3ff',{metalness:.4,roughness:.15}));top.position.set(-.1,1.3,0);g.add(body,top);
  const wg=new THREE.CylinderGeometry(.32,.32,.25,12);wg.rotateX(Math.PI/2);for(const [a,b2] of [[-.85,.6],[.85,.6],[-.85,-.6],[.85,-.6]]){const w=new THREE.Mesh(wg,mat('#222'));w.position.set(a,.32,b2);g.add(w)}g.traverse(o=>{if(o.isMesh)o.castShadow=Q.shadows});return g}
for(let i=0;i<7;i++){const g=makeCar(CARC[i%CARC.length]);const lane=i%2;const car={g,x:-10+rnd()*(CITY_END+20),z:lane?11.2:8,dir:lane?-1:1,sp:3+rnd()*3,state:'drive',t:0,body:null};g.position.set(car.x,0,car.z);if(car.dir<0)g.rotation.y=Math.PI;scene.add(g);cars.push(car)}
const drones=[];function makeDrone(){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(1.1,.35,.8),mat('#e8eef5',{metalness:.5,roughness:.3}));const cam2=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),mat('#222',{metalness:.8,roughness:.2}));cam2.position.set(0,-.25,.35);g.add(b,cam2);const rot=[];for(const [a,c2] of [[-.7,-.5],[.7,-.5],[-.7,.5],[.7,.5]]){const r=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.04,14),mat('#9aa4b0',{transparent:true,opacity:.55}));r.position.set(a,.25,c2);g.add(r);rot.push(r)}
  const sign=new THREE.Mesh(new THREE.BoxGeometry(.9,.3,.04),mat('#ff4f9a',{emissive:'#ff4f9a',emissiveIntensity:.6}));sign.position.set(0,-.05,.42);g.add(sign);g.traverse(o=>{if(o.isMesh)o.castShadow=Q.shadows});return g}
for(let i=0;i<3;i++){const g=makeDrone();const d={g,x:i*30,y:9+i*4,base:9+i*4,ph:rnd()*6,sp:2+rnd()*1.5,dir:i%2?1:-1,state:'fly',t:0};g.position.set(d.x,d.y,5.5);scene.add(g);drones.push(d)}
// ---------- the giants ----------
function capsule(r,l,c){const m=new THREE.Mesh(new THREE.CapsuleGeometry(r,l,6,12),mat(c));m.castShadow=Q.shadows;return m}
function sph(r,c,o){const m=new THREE.Mesh(new THREE.SphereGeometry(r,18,14),mat(c,o));m.castShadow=Q.shadows;return m}
function furTex(){const W=128,d=new Uint8Array(W*W*4);let sd=7;const r=()=>{sd=sd*16807%2147483647;return sd/2147483647};const h=new Float32Array(W*W);for(let k=0;k<1400;k++){const x=r()*W,y=r()*W,l=4+r()*8;for(let t=0;t<l;t++){const px=Math.floor(x+t*.35)%W,py=Math.floor(y+t)%W;h[py*W+px]+=.5}}
  for(let y=0;y<W;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;const gx=h[y*W+(x+1)%W]-h[y*W+(x+W-1)%W],gy=h[((y+1)%W)*W+x]-h[((y+W-1)%W)*W+x];d[i]=128-gx*40;d[i+1]=128-gy*40;d[i+2]=255;d[i+3]=255}
  const t=new THREE.DataTexture(d,W,W,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(5,5);t.needsUpdate=true;return t}
const FURN=furTex();
function furMat(o){const m=new THREE.MeshPhysicalMaterial(Object.assign({vertexColors:true,roughness:.82,metalness:0,sheen:1,sheenRoughness:.55,sheenColor:new THREE.Color('#ffe2bf'),normalMap:FURN,normalScale:new THREE.Vector2(.14,.14)},o||{}));return m}
// paint a geometry with vertex colours from a function of position and normal
function paint(geo,fn){const p=geo.attributes.position,n=geo.attributes.normal,c=new Float32Array(p.count*3),col=new THREE.Color();for(let i=0;i<p.count;i++){fn(col,p.getX(i),p.getY(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i));c[i*3]=col.r;c[i*3+1]=col.g;c[i*3+2]=col.b}geo.setAttribute('color',new THREE.BufferAttribute(c,3));return geo}
function lathe(pts,seg){return new THREE.LatheGeometry(pts.map(([r,y])=>new THREE.Vector2(r,y)),seg||28)}
function fm(geo,m){const o=new THREE.Mesh(geo,m);o.castShadow=Q.shadows;o.receiveShadow=false;return o}
function makeGiant(kind){const otter=kind==='otter';
  const FUR=new THREE.Color(otter?'#6b3f22':'#b65a24'),FUR2=new THREE.Color(otter?'#8a5530':'#d27a3a'),CREAM=new THREE.Color(otter?'#e9d2ae':'#e8a66a'),DARK=new THREE.Color(otter?'#2e1a10':'#3b1c0c');
  const FM=furMat(),DM=new THREE.MeshStandardMaterial({color:DARK,roughness:.6}),GL=new THREE.MeshStandardMaterial({color:'#0d0806',roughness:.08,metalness:.2});
  const root=new THREE.Group(),hips=new THREE.Group(),torso=new THREE.Group(),head=new THREE.Group();root.add(hips);hips.position.y=1.6;hips.add(torso);
  // body: one smooth pear shape, cream chest and belly blended into the fur
  const bodyG=paint(lathe(otter?[[0,-.25],[.78,-.1],[1.02,.35],[1.06,.9],[.98,1.45],[.82,1.95],[.62,2.3],[.5,2.55],[0,2.62]]:[[0,-.3],[.95,-.1],[1.25,.4],[1.3,1.0],[1.22,1.6],[1.0,2.05],[.7,2.4],[0,2.5]],32),(c,x,y,z,nx,ny,nz)=>{const front=Math.max(0,Math.min(1,(z/Math.max(.001,Math.hypot(x,z))-.25)/.5));const band=y>-.1&&y<2.5?1:0;const t=Math.pow(front,1.4)*band*(otter?1:.55);c.copy(FUR).lerp(FUR2,Math.max(0,ny)*.3).lerp(CREAM,t)});
  const body=fm(bodyG,FM);body.scale.set(1,1,otter?.86:.92);torso.add(body);
  head.position.y=otter?2.75:2.6;torso.add(head);
  const hG=paint(new THREE.SphereGeometry(otter?.8:.92,32,24),(c,x,y,z)=>{const face=Math.max(0,Math.min(1,(z-.15)/.45))*Math.max(0,Math.min(1,(.35-y)/.6));c.copy(FUR).lerp(FUR2,.35).lerp(CREAM,otter?face*1.2>1?1:face*1.2:face*.4)});
  const hd=fm(hG,FM);hd.scale.set(otter?1.08:1.1,otter?.9:.92,1);head.add(hd);
  const eyes=[];
  if(otter){// round cheeks, broad nose, whisker pads, little ears
    const cg=paint(new THREE.SphereGeometry(.36,22,16),c=>c.copy(CREAM));[-1,1].forEach(sd=>{const ch=fm(cg,FM);ch.scale.set(1.05,.85,.95);ch.position.set(sd*.25,-.26,.6);head.add(ch)});
    const ng=new THREE.SphereGeometry(.2,20,14);const nose=fm(ng,GL);nose.scale.set(1.35,.8,.9);nose.position.set(0,-.08,.93);head.add(nose);
    const mouth=new THREE.Mesh(new THREE.TorusGeometry(.12,.022,6,16,Math.PI),DM);mouth.rotation.z=Math.PI;mouth.position.set(0,-.4,.88);head.add(mouth);
    const wm=new THREE.MeshStandardMaterial({color:'#fbf6ee',roughness:.4});[-1,1].forEach(sd=>[0,1,2,3].forEach(j=>{const w=new THREE.Mesh(new THREE.CylinderGeometry(.008,.016,.85,5),wm);w.rotation.z=Math.PI/2+sd*(-.18+j*.11);w.rotation.y=sd*.35;w.position.set(sd*.62,-.24-j*.04,.72);head.add(w)}));
    const eg=paint(new THREE.SphereGeometry(.3,16,12),c=>c.copy(DARK));[-1,1].forEach(sd=>{const ear=fm(eg,FM);ear.scale.set(.7,.6,.4);ear.position.set(sd*.68,.42,-.05);head.add(ear)})}
  else{const mz=new THREE.Mesh(new THREE.SphereGeometry(.5,22,16),new THREE.MeshStandardMaterial({color:'#e9a58a',roughness:.55}));mz.scale.set(1.15,.8,.85);mz.position.set(0,-.32,.72);mz.castShadow=Q.shadows;head.add(mz);
    [-1,1].forEach(sd=>{const n2=new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),DM);n2.position.set(sd*.18,-.3,1.13);head.add(n2)});
    const hm=new THREE.MeshStandardMaterial({color:'#f4ecd8',roughness:.35});[-1,1].forEach(sd=>{const cur=new THREE.CatmullRomCurve3([new THREE.Vector3(sd*.7,.35,0),new THREE.Vector3(sd*1.35,.55,.05),new THREE.Vector3(sd*1.7,1.0,.15),new THREE.Vector3(sd*1.65,1.4,.1)]);const tg=new THREE.TubeGeometry(cur,20,.13,10);const p=tg.attributes.position;// taper the horn toward its tip
      const h=fm(tg,hm);head.add(h)});
    // shaggy fringe falling over the eyes
    const lockG=new THREE.SphereGeometry(1,10,8);lockG.scale(.09,.36,.07);lockG.translate(0,-.36,0);const lockM=new THREE.MeshPhysicalMaterial({color:'#c8692c',roughness:.85,sheen:1,sheenColor:new THREE.Color('#ffc58a')}),lockM2=new THREE.MeshPhysicalMaterial({color:'#a9521f',roughness:.9,sheen:1,sheenColor:new THREE.Color('#ffb070')});for(let j=0;j<16;j++){const l=new THREE.Mesh(lockG,lockM);const a=-.75+j*.1;l.position.set(a,.62-Math.abs(a)*.15,.55+Math.cos(a)*.18);l.rotation.set(-.35-rnd()*.25,0,a*.4+(rnd()-.5)*.3);l.scale.setScalar(.85+rnd()*.5);l.castShadow=Q.shadows;head.add(l)}
    for(let j=0;j<130;j++){const l=new THREE.Mesh(lockG,j%3?lockM:lockM2);const a=rnd()*Math.PI*2,yy=.3+rnd()*2.0;const rr=1.18-Math.max(0,yy-1.7)*.35;l.position.set(Math.cos(a)*rr,yy,Math.sin(a)*rr*.95);l.rotation.set((rnd()-.5)*.3,-a,(rnd()-.5)*.25);l.scale.setScalar(1.1+rnd()*.5);torso.add(l)}
    [-1,1].forEach(sd=>{const ear=fm(paint(new THREE.SphereGeometry(.22,12,10),c=>c.copy(FUR)),FM);ear.scale.set(1.7,.6,.7);ear.position.set(sd*.98,.2,.05);head.add(ear)})}
  [-1,1].forEach(sd=>{const e=new THREE.Group();e.position.set(sd*(otter?.3:.33),otter?.08:.1,otter?.68:.78);const ball=new THREE.Mesh(new THREE.SphereGeometry(otter?.14:.12,18,14),GL);ball.scale.set(1,1.1,.7);e.add(ball);const gl=new THREE.Mesh(new THREE.SphereGeometry(.04,8,6),new THREE.MeshBasicMaterial({color:'#ffffff'}));gl.position.set(sd*-.03+.02,.05,.09);e.add(gl);head.add(e);eyes.push(e)});
  // arms and legs: tapered, with dark webbed paws
  const limbG=(r1,r2,l)=>{const g=new THREE.CylinderGeometry(r1,r2,l,16,1);g.translate(0,-l/2,0);return paint(g,c=>c.copy(FUR))};
  const pawG=paint(new THREE.SphereGeometry(1,16,12),c=>c.copy(DARK));
  const mkArm=sd=>{const sh=new THREE.Group();sh.position.set(sd*(otter?.92:1.12),otter?1.9:1.7,0);torso.add(sh);const sj=fm(paint(new THREE.SphereGeometry(otter?.34:.4,16,12),c=>c.copy(FUR)),FM);sh.add(sj);const up=fm(limbG(otter?.3:.36,otter?.24:.3,1.0),FM);sh.add(up);const paw=fm(pawG,FM);paw.scale.set(otter?.3:.36,otter?.26:.32,otter?.33:.38);paw.position.y=-1.08;sh.add(paw);
    if(otter)for(let k=-1;k<=1;k++){const f=fm(pawG,FM);f.scale.setScalar(.09);f.position.set(k*.12,-1.28,.12);sh.add(f)}return sh};
  const mkLeg=sd=>{const hp=new THREE.Group();hp.position.set(sd*(otter?.5:.62),.05,0);hips.add(hp);const th=fm(limbG(otter?.42:.48,otter?.32:.38,.8),FM);hp.add(th);const ft=fm(pawG,FM);ft.scale.set(otter?.42:.4,otter?.18:.24,otter?.62:.5);ft.position.set(sd*.05,-.95,.26);hp.add(ft);return hp};
  const armL=mkArm(-1),armR=mkArm(1),legL=mkLeg(-1),legR=mkLeg(1);
  // tail: thick at the base and tapering, flattened like an otter's rudder
  const tail=new THREE.Group();tail.position.set(0,.15,-.7);hips.add(tail);const tsegs=[];let parent=tail;const TN=otter?9:6;
  for(let j=0;j<TN;j++){const s=new THREE.Group();s.position.set(0,j?-.02:0,j?-.27:0);parent.add(s);const r=otter?.44*(1-j/(TN+1.5)):.13;const m=fm(paint(new THREE.SphereGeometry(1,16,12),c=>c.copy(FUR).lerp(DARK,j/TN*.4)),FM);m.scale.set(r,r*(otter?.55:1),otter?.34:.22);m.position.z=-.14;s.add(m);if(!otter&&j===TN-1){const tuft=fm(paint(new THREE.SphereGeometry(.26,10,8),c=>c.copy(DARK)),FM);tuft.position.z=-.3;s.add(tuft)}tsegs.push(s);parent=s}
  return {root,hips,torso,head,armL,armR,legL,legR,tsegs,eyes,kind}}
const giants=[];
function addGiant(kind,px,pidx){const m=makeGiant(kind);scene.add(m.root);const g={m,kind,pidx,x:px,y:0,z:WALKZ,vx:0,vy:0,face:1,onGround:true,mode:'ground',b:null,punchT:-1,punchArm:0,punchCd:0,poundT:-1,land:0,anim:{walk:0,yaw:Math.PI/2},stars:0,hits:0,jumpBuf:0,coyote:0,tz:WALKZ};giants.push(g);return g}
addGiant('otter',-12,0);if(opt.mode==='team')addGiant('cow',-16,1);
// ---------- helpers ----------
function bAt(px,margin){return B.find(b=>b.state==='up'&&px>b.x0-(margin||0)&&px<b.x1+(margin||0))}
function emit(type,o){G.events.push(Object.assign({type},o||{}))}
function addScore(pts,px,py,pz,label){G.combo++;G.comboT=1.7;const mult=Math.min(4,1+Math.floor(G.combo/5)*.5);const got=Math.round(pts*mult);G.score+=got;G.best=Math.max(G.best,G.combo);G.popups.push({text:(label?label+' ':'')+'+'+got,x:px,y:py,z:pz,t:0,big:pts>=1000});emit('score',{pts:got,mult})}
function hitChunk(ch,dir,g){if(!ch||!ch.alive)return false;ch.hp--;ch.sh=1;const [px,py,pz]=chunkPos(ch);puff(px,py,FRONT+.3,6,'#d8d0c4',4,1.4);
  if(ch.hp<=0){ch.alive=false;G.chunksBroken++;spawnDebris(px,py,FRONT-.5,ch.col,dir,3,1.0);puff(px,py,FRONT,14,'#cfc6b8',6,2.2);addScore(150,px,py,FRONT+1);emit('break',{x:px,y:py});
    ch.b.chunks.forEach(o=>{if(o.alive&&Math.abs(o.f-ch.f)<=1&&Math.abs(o.c-ch.c)<=1)o.sh=Math.max(o.sh,.6)});checkCollapse(ch.b)}else{addScore(40,px,py,FRONT+1);emit('crack',{x:px,y:py})}
  G.hitstop=.05;G.shake=Math.max(G.shake,.35);setChunk(ch);if(ch.m.instanceColor)ch.m.instanceColor.needsUpdate=true;return true}
function checkCollapse(b){if(b.state!=='up')return;const alive=b.chunks.filter(c=>c.alive);const ground=b.chunks.filter(c=>c.f===0&&!c.alive).length;let row=false;for(let f=0;f<b.F;f++){if(b.chunks.filter(c=>c.f===f).every(c=>!c.alive))row=true}
  if(ground>=Math.ceil(b.C*.6)||row||alive.length<=b.chunks.length*.5){b.state='collapsing';b.t=0;G.collapsed++;const rest=alive.length;addScore(2000+rest*60,(b.x0+b.x1)/2,b.roofY*.6,FRONT+2,'COLLAPSE!');G.shake=Math.max(G.shake,1.4);emit('collapse',{i:b.i,n:G.collapsed,left:B.filter(q=>q.state==='up').length});
    b.chunks.forEach(c=>{c.delay=c.f*.05+rnd()*.25;c.vy=0;c.spin=(rnd()-.5)*1.2;c.tilt=(rnd()-.5)*.6});giants.forEach(g=>{if(g.b===b){g.mode='air';g.b=null;g.onGround=false;g.vy=2}})}}
function punchTargets(g){// what this punch can hit
  const reach=g.face;const hand=g.x+reach*1.6;
  if(g.mode==='climb'){const b=g.b;if(!b||b.state!=='up')return;const c=Math.max(0,Math.min(b.C-1,Math.floor((g.x-b.x0)/CW)));const f=Math.max(0,Math.min(b.F-1,Math.floor((g.y+3.2)/FH)));const cand=[b.chunks.find(q=>q.c===c&&q.f===f),b.chunks.find(q=>q.c===c&&q.f===f-1)];const ch=cand.find(q=>q&&q.alive);if(ch){hitChunk(ch,{x:(rnd()-.5)*.6,y:.4,z:1},g);return true}return false}
  if(g.mode==='roof'){const b=g.b;if(!b||b.state!=='up')return false;const c=Math.max(0,Math.min(b.C-1,Math.floor((g.x-b.x0)/CW)));const col=b.chunks.filter(q=>q.c===c&&q.alive).sort((a,b2)=>b2.f-a.f);if(col[0]){hitChunk(col[0],{x:(rnd()-.5),y:1,z:.6},g);return true}return false}
  let hit=false;const hx=g.x+reach*1.1;const b=bAt(hx,.6)||bAt(g.x,.2);if(b&&g.y<4){const cx=Math.max(0,Math.min(b.C-1,Math.floor((hx-b.x0)/CW)));const order=[cx,cx-reach,cx+reach].filter(c=>c>=0&&c<b.C);
    for(const c of order){for(const f of [1,0,2]){const ch=b.chunks.find(q=>q.c===c&&q.f===f);if(ch&&ch.alive&&!hit){hitChunk(ch,{x:reach*.3,y:.3,z:1},g);hit=true}}if(hit)break}}
  if(!hit&&g.mode!=='climb'&&g.mode!=='roof'){const nb=bAt(g.x,2.6);if(nb){let best=null,bd=9;for(const q of nb.chunks){if(!q.alive||q.f>2)continue;const d=Math.abs(nb.x0+q.c*CW+CW/2-g.x)+q.f*.8;if(d<bd&&d<4.2){bd=d;best=q}}if(best){g.face=Math.sign(nb.x0+best.c*CW+CW/2-g.x)||g.face;hitChunk(best,{x:g.face*.3,y:.3,z:1},g);hit=true}}}
  cars.forEach(car=>{if(car.state==='drive'&&Math.abs(car.x-hand)<2.2&&g.y<3){car.state='flip';car.t=0;const body=new CANNON.Body({mass:3,shape:new CANNON.Box(new CANNON.Vec3(1.3,.6,.65))});body.position.set(car.x,.8,car.z);body.velocity.set(reach*10,14,4);body.angularVelocity.set(6,2,reach*8);world.addBody(body);car.body=body;G.cars++;addScore(300,car.x,2,car.z,'Car!');emit('car',{});hit=true}});
  drones.forEach(d=>{if(d.state==='fly'&&Math.abs(d.x-hand)<2.4&&Math.abs(d.y-(g.y+3.5))<2.6){d.state='down';d.t=0;d.vy=6;d.vx=reach*8;G.drones++;puff(d.x,d.y,5.5,10,'#ffffff',6,1);addScore(400,d.x,d.y,5.5,'Drone!');emit('drone',{});hit=true}});
  return hit}
// ---------- input & giant update ----------
function updGiant(g,inp,dt){const m=g.m;{const nb=bAt(g.x,1.4);g.ctx=g.mode==='climb'?'off':(g.mode==='ground'&&nb&&g.y<nb.roofY-1)?'climb':'jump'}const sp=9.5;g.punchCd-=dt;g.jumpBuf-=dt;g.coyote-=dt;if(inp.jump)g.jumpBuf=.15;
  if(G.over){inp={x:0,y:0}}
  if(inp.smash&&g.punchCd<=0){g.punchCd=.3;g.punchT=0;g.punchArm=1-g.punchArm;g.didHit=false;emit('swing',{})}
  if(g.punchT>=0){g.punchT+=dt;if(g.punchT>=.1&&!g.didHit){g.didHit=true;if(g.mode==='roof'&&g.poundReady){}const h=punchTargets(g);if(!h)emit('whiff',{})}if(g.punchT>.3)g.punchT=-1}
  if(g.mode==='ground'||g.mode==='air'||g.mode==='roof'){
    const ax=inp.x;g.vx+=(ax*sp-g.vx)*Math.min(1,dt*(g.onGround?12:5));if(Math.abs(ax)>.15)g.face=Math.sign(ax);
    // climb onto a building face
    let b=bAt(g.x,-.4);if(!b&&inp.climb){b=bAt(g.x,1.4);if(b)g.x=Math.max(b.x0+.5,Math.min(b.x1-.5,g.x))}if(b&&(inp.y>.45||inp.climb)&&g.mode!=='roof'&&g.y<b.roofY-1){g.mode='climb';g.b=b;g.vx=0;g.vy=0;g.tz=FRONT+1.1;emit('grab',{})}
    else{if(g.jumpBuf>0&&(g.onGround||g.coyote>0)){g.vy=15.5;g.onGround=false;g.coyote=0;g.jumpBuf=0;if(g.mode==='roof'){g.mode='air'}else g.mode='air';emit('jump',{})}
      g.vy-=38*dt;g.x+=g.vx*dt;g.y+=g.vy*dt;
      // land on roofs when coming down over a building
      if(g.mode==='roof'&&inp.y<-.5){g.mode='air';g.onGround=false;g.b=null;g.tz=WALKZ;g.vy=4;emit('drop',{})}
      let floor=0;const ob=bAt(g.x,-.4);if(ob&&g.vy<=0&&g.y>=ob.roofY-.6&&(g.mode==='air'||g.mode==='roof')&&g.tz<WALKZ-.5){floor=ob.roofY}
      if(g.mode==='roof'&&(!g.b||g.b.state!=='up'||g.x<g.b.x0-.3||g.x>g.b.x1+.3)){g.mode='air';g.onGround=false;g.b=null;g.tz=WALKZ}
      if(g.y<=floor){if(!g.onGround&&g.vy<-6){g.land=.18;G.shake=Math.max(G.shake,Math.min(1,-g.vy/40));puff(g.x,floor+.2,g.z,8,'#d9d2c6',4,1.6,.2);emit('land',{v:-g.vy});
          // stomp cars
          cars.forEach(car=>{if(car.state==='drive'&&Math.abs(car.x-g.x)<2.2&&floor===0){car.state='crushed';car.t=0;G.cars++;addScore(250,car.x,1,car.z,'Stomp!');emit('car',{})}});
          if(floor>0&&-g.vy>15&&ob){// ground pound into the roof
            const c=Math.max(0,Math.min(ob.C-1,Math.floor((g.x-ob.x0)/CW)));const top=ob.chunks.filter(q=>q.c===c&&q.alive).sort((a,b2)=>b2.f-a.f)[0];if(top)hitChunk(top,{x:0,y:1,z:.5},g)}}
        g.y=floor;g.vy=0;g.onGround=true;g.coyote=.1;if(floor>0){g.mode='roof';g.b=ob;g.tz=0}else{g.mode='ground';g.b=null;g.tz=WALKZ}}else{if(g.onGround)g.coyote=.1;g.onGround=false;if(g.mode==='ground')g.mode='air'}}}
  else if(g.mode==='climb'){const b=g.b;if(!b||b.state!=='up'){g.mode='air';g.b=null;g.onGround=false;g.tz=WALKZ}else{
      g.x+=inp.x*5*dt;g.y+=inp.y*6.5*dt;if(Math.abs(inp.x)>.2)g.face=Math.sign(inp.x);g.y=Math.max(0,g.y);
      if(g.x<b.x0+.3||g.x>b.x1-.3){g.mode='air';g.b=null;g.vy=2;g.vx=inp.x*6;g.tz=WALKZ}
      else if(g.y>=b.roofY-1.2&&inp.y>.3){g.mode='roof';g.y=b.roofY;g.onGround=true;g.tz=0;emit('roof',{})}
      else if(g.jumpBuf>0||inp.climb){g.mode='air';g.b=null;g.vy=13;g.vx=g.face*8;g.jumpBuf=0;g.tz=WALKZ;emit('jump',{})}
      else if(g.y<=0&&inp.y<-.3){g.mode='ground';g.b=null;g.tz=WALKZ}}}
  g.x=Math.max(-24,Math.min(CITY_END+10,g.x));g.z+=(g.tz-g.z)*Math.min(1,dt*8);
  // golden ticket
  B.forEach(b=>{if(b.tk&&!G.ticket&&b.state==='up'&&g.mode==='roof'&&g.b===b&&Math.abs(g.x-(b.x0+b.x1)/2)<1.6){G.ticket=true;b.roof.remove(b.tk);b.tk=null;addScore(2500,g.x,g.y+3,1,'Golden ticket!');emit('ticket',{})}});
  animGiant(g,inp,dt)}
const lerp=(a,b,k)=>a+(b-a)*k;
function animGiant(g,inp,dt){const m=g.m,a=g.anim,t=G.t;const moving=Math.abs(g.vx)>.6&&g.onGround;const k=Math.min(1,dt*12);
  const yawT=g.mode==='climb'?Math.PI:g.face>0?Math.PI/2:-Math.PI/2;let dy=yawT-a.yaw;while(dy>Math.PI)dy-=Math.PI*2;while(dy<-Math.PI)dy+=Math.PI*2;a.yaw+=dy*Math.min(1,dt*14);m.root.rotation.y=a.yaw;
  m.root.position.set(g.x,g.y,g.z);if(moving)a.walk+=dt*Math.abs(g.vx)*1.15;
  const sw=moving?Math.sin(a.walk):0,bob=moving?Math.abs(Math.cos(a.walk))*.18:Math.sin(t*2)*.04;
  let lL=sw*.7,lR=-sw*.7,aLx=-sw*.6,aRx=sw*.6,aLz=-.12,aRz=.12,lean=moving?.12:0,hx=0,tor=0;
  if(g.mode==='air'){lL=-.5;lR=.4;aLx=-2.2+Math.sin(t*12)*.2;aRx=-2.0;aLz=-.4;aRz=.4;lean=g.vy>0?-.1:.15}
  if(g.mode==='climb'){const c=t*6*(Math.abs(inp.y)+Math.abs(inp.x)>.1?1:0);aLx=-2.6+Math.sin(c)*.5;aRx=-2.6-Math.sin(c)*.5;lL=-.6+Math.sin(c)*.4;lR=-.6-Math.sin(c)*.4;lean=-.1}
  if(g.punchT>=0){const p=g.punchT;const w=p<.08?p/.08:p<.14?1-(p-.08)/.06*2:Math.max(-1,-1+(p-.14)/.16);// wind-up then strike
    const strike=p<.08?.9*w:p<.16?-1.7:-1.7+(p-.16)/.14*1.7;if(g.punchArm){aRx=g.mode==='roof'?-2.8+(p>.1?2.4:0):strike-.2;aRz=.1}else{aLx=g.mode==='roof'?-2.8+(p>.1?2.4:0):strike-.2;aLz=-.1}tor=(g.punchArm?-1:1)*(p<.08?-.25:.35)}
  if(G.won&&g.onGround){aLx=-2.9+Math.sin(t*10)*.3;aRx=-2.9-Math.sin(t*10)*.3;aLz=-.5;aRz=.5}
  m.legL.rotation.x=lerp(m.legL.rotation.x,lL,k);m.legR.rotation.x=lerp(m.legR.rotation.x,lR,k);m.armL.rotation.x=lerp(m.armL.rotation.x,aLx,k*1.4);m.armR.rotation.x=lerp(m.armR.rotation.x,aRx,k*1.4);m.armL.rotation.z=lerp(m.armL.rotation.z,aLz,k);m.armR.rotation.z=lerp(m.armR.rotation.z,aRz,k);
  m.torso.rotation.x=lerp(m.torso.rotation.x,lean,k);m.torso.rotation.y=lerp(m.torso.rotation.y,tor,k*1.5);m.hips.position.y=1.7+bob;
  if(g.land>0){g.land-=dt;const s=g.land/.18;m.root.scale.set(1+.18*s,1-.22*s,1+.18*s)}else{const st=g.mode==='air'?Math.min(.12,Math.abs(g.vy)*.006):0;m.root.scale.set(1-st*.5,1+st,1-st*.5)}
  m.head.rotation.x=Math.sin(t*1.7)*.05+(g.mode==='climb'?-.3:0);m.head.rotation.z=Math.sin(t*1.1)*.04;
  const blink=(t%3.7)<.12?.1:1;m.eyes.forEach(e=>e.scale.y=blink);const tk=4/m.tsegs.length;m.tsegs.forEach((s,j)=>{const jj=j*tk;s.rotation.y=Math.sin(t*3-jj*.7)*(.25+jj*.05)*(moving?1.6:1)*tk;s.rotation.x=(-.15+jj*.06)*tk})}
// ---------- per-frame world update ----------
function update(dt,inputs){if(G.hitstop>0){G.hitstop-=dt;dt*=.15}G.t+=dt;
  if(!G.over){G.time-=dt;if(G.time<=0){G.time=0;G.over=true;G.won=false;emit('end',{won:false})}}
  if(G.comboT>0){G.comboT-=dt;if(G.comboT<=0)G.combo=0}
  giants.forEach((g,i)=>updGiant(g,inputs[i]||{x:0,y:0},dt));
  // chunks: shake decay and collapse animation
  let dirty=false;B.forEach(b=>{if(b.state==='collapsing'){b.t+=dt;b.chunks.forEach(c=>{if(!c.alive)return;if(b.t>c.delay){c.vy-=22*dt;c.off.y+=c.vy*dt;c.rot.z+=c.spin*dt*.3;c.rot.x+=c.tilt*dt*.25;c.off.x+=Math.sin(b.t*40+c.idx)*.03;
        if(rnd()<dt*1.2&&c.off.y>-c.f*FH){const [px,py]=chunkPos(c);spawnDebris(px,py+c.off.y,FRONT-.5,c.col,{x:(rnd()-.5),y:.2,z:.8},1,.8)}
        if(c.off.y<-(c.f*FH+FH)){c.alive=false}}dirty=true;setChunk(c)});
      if(b.roof){b.roof.position.y=b.roofY+Math.min(0,b.chunks.filter(c=>c.f===b.F-1).reduce((m2,c)=>Math.min(m2,c.off.y),0));b.roof.rotation.z=Math.sin(b.t*25)*.02*Math.min(1,b.t)}
      if(rnd()<dt*30)if(b.t<2.4&&rnd()<.55)puff(b.x0+rnd()*(b.x1-b.x0),.5+rnd()*2,FRONT+rnd()*2,1,'#d3cabd',5,2.6,.5);
      if(b.t>3.2){b.state='down';if(b.roof){scene.remove(b.roof);b.roof=null}if(b.awning){scene.remove(b.awning);b.awning=null}
        // leave a rubble heap
        const heap=new THREE.Mesh(new THREE.DodecahedronGeometry(1,0),mat(b.col,{roughness:1}));heap.scale.set((b.x1-b.x0)*.55,1.1,3);heap.position.set((b.x0+b.x1)/2,.3,0);heap.receiveShadow=true;heap.castShadow=Q.shadows;scene.add(heap);
        if(B.every(q=>q.state==='down')&&!G.over){G.over=true;G.won=true;emit('end',{won:true})}}}
    else b.chunks.forEach(c=>{if(c.sh>0){c.sh=Math.max(0,c.sh-dt*3);setChunk(c);dirty=true}})});
  if(dirty){CHS.forEach(m=>{m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true})}
  // physics debris
  world.step(1/60,dt,3);for(let i=0;i<deb.length;i++){const d=deb[i];if(!d)continue;d.life-=dt;if(d.life<0&&d.body){world.removeBody(d.body);d.body=null;DEB.setMatrixAt(i,tmpM.makeScale(0,0,0));continue}if(!d.body)continue;const p=d.body.position,q=d.body.quaternion;const s=d.life<1?Math.max(0,d.life):1;tmpM.compose(tmpP.set(p.x,p.y,p.z),tmpQ.set(q.x,q.y,q.z,q.w),tmpS.set(d.sx*s,d.sy*s,d.sz*s));DEB.setMatrixAt(i,tmpM)}DEB.instanceMatrix.needsUpdate=true;
  // cars and drones
  cars.forEach(car=>{if(car.state==='drive'){car.x+=car.dir*car.sp*dt;if(car.x>CITY_END+30)car.x=-30;if(car.x<-30)car.x=CITY_END+30;car.g.position.set(car.x,0,car.z)}
    else if(car.state==='crushed'){car.t+=dt;car.g.scale.y=Math.max(.3,1-car.t*8);car.g.position.y=0}
    else if(car.state==='flip'&&car.body){const p=car.body.position,q=car.body.quaternion;car.g.position.set(p.x,p.y-.6,p.z);car.g.quaternion.set(q.x,q.y,q.z,q.w)}});
  drones.forEach(d=>{d.t+=dt;if(d.state==='fly'){d.x+=d.dir*d.sp*dt;d.y=d.base+Math.sin(d.t*1.3+d.ph)*1.2;if(d.x>CITY_END+15)d.dir=-1;if(d.x<-20)d.dir=1;d.g.rotation.z=-d.dir*.15}else if(d.state==='down'){d.vy-=25*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.g.rotation.x+=dt*8;if(d.y<.3){d.y=.3;d.state='wreck';puff(d.x,.5,5.5,10,'#555',4,1.4)}}
    d.g.position.set(d.x,d.y,5.5);d.g.children.forEach((c,j)=>{if(j>=2&&j<6&&d.state==='fly')c.rotation.y+=dt*40})});
  // billboards
  const cq=cam.quaternion;for(let i=0;i<PN;i++){const p=parts[i];if(p.life<=0)continue;p.t+=dt;if(p.t>=p.life){p.life=0;PM.setMatrixAt(i,tmpM.makeScale(0,0,0));continue}const k2=p.t/p.life;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vx*=.97;p.vy=p.vy*.97+.4*dt;const s=p.s*(1+k2*p.grow);tmpM.compose(tmpP.set(p.x,p.y,p.z),cq,tmpS.set(s,s,s));PM.setMatrixAt(i,tmpM);PM.setColorAt(i,tmpC.copy(p.col).multiplyScalar(1-k2*.15))}
  PM.instanceMatrix.needsUpdate=true;if(PM.instanceColor)PM.instanceColor.needsUpdate=true;
  // material fade for dust: approximate by color; opacity per instance is not available, so shrink at the end
  B.forEach(b=>{if(b.tk){b.tk.rotation.y+=dt*2;b.tk.position.y=1.6+Math.sin(G.t*3)*.2}});clouds.forEach((c,i)=>{c.position.x+=dt*(.6+i*.05)});
  // camera
  const tg=giants.length>1?{x:(giants[0].x+giants[1].x)/2,y:Math.max(giants[0].y,giants[1].y),spread:Math.abs(giants[0].x-giants[1].x)}:{x:giants[0].x,y:giants[0].y,spread:0};
  const look=giants.length>1?0:giants[0].face*3;const dist=30+Math.min(26,tg.spread*.6)+Math.max(0,tg.y-6)*.6;G.camx=lerp(G.camx??tg.x,tg.x+look,Math.min(1,dt*3));G.camy=lerp(G.camy??8,Math.max(7,tg.y+4.5),Math.min(1,dt*3));
  let sx=0,sy=0;if(G.shake>0){G.shake=Math.max(0,G.shake-dt*2.2);if(!opt.reduceMotion){sx=(rnd()-.5)*G.shake;sy=(rnd()-.5)*G.shake}}
  cam.position.set(G.camx+sx,G.camy+4+sy,dist);cam.lookAt(G.camx,G.camy-1,0);sun.position.set(G.camx-30,60,40);sun.target.position.set(G.camx,0,0);
  G.popups=G.popups.filter(p=>{p.t+=dt;return p.t<1.1})}
function resize(w,h){cam.aspect=w/h;cam.updateProjectionMatrix();renderer.setSize(w,h,false);G.W=w;G.H=h}
function project(px,py,pz){tmpP.set(px,py,pz).project(cam);return [(tmpP.x*.5+.5)*(G.W||1),(-tmpP.y*.5+.5)*(G.H||1)]}
function render(){renderer.render(scene,cam)}
function dispose(){scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m.map)m.map.dispose();m.dispose()})}})}
update(0.001,[]);
return {G,B,giants,cars,drones,update,render,resize,project,dispose,scene,cam,stats:()=>({left:B.filter(b=>b.state==='up').length,total:B.length,debris:deb.filter(d=>d&&d.body).length})}}


/* ================= CITY CHAOS: host (loads Three.js, phone controls, HUD, modes) ================= */
let CCLIB=null,CCR=null,CC=null;
/* every WebGL renderer a game makes is remembered, so one that a game left behind (its canvas taken off the page) can be released when the game ends; phones allow only a few at a time */
const CC_RENDERERS=new Set();
function ccTrackRenderers(T){const R=T.WebGLRenderer;function Tracked(...a){const r=new R(...a);CC_RENDERERS.add(r);return r}Tracked.prototype=R.prototype;return Object.assign({},T,{WebGLRenderer:Tracked})}
function ccReleaseRenderers(){CC_RENDERERS.forEach(r=>{const c=r.domElement;if(r===CCR||(c&&c.isConnected))return;try{r.dispose();r.forceContextLoss()}catch(e){}CC_RENDERERS.delete(r)})}
function ccLibs(){if(window.FML_CCLIBS)return window.FML_CCLIBS();if(!CCLIB)CCLIB=Promise.all([import(new URL('vendor/three.module.min.js',document.baseURI).href),import(new URL('vendor/cannon-es.min.js',document.baseURI).href)]).then(([T,C])=>[ccTrackRenderers(T),C]).catch(e=>{CCLIB=null;throw e});return CCLIB}
const CC_LV=[{n:'Downtown',b:6,t:150,seed:11},{n:'Harbor Row',b:8,t:150,seed:42},{n:'Midtown',b:9,t:140,seed:77},{n:'Uptown',b:10,t:135,seed:5},{n:'The Skyline',b:12,t:140,seed:903}];
const CC_CSS=`#ccw{position:absolute;inset:0;z-index:6;pointer-events:none;color:#fff;font-family:Fredoka,sans-serif;user-select:none;-webkit-user-select:none}
#ccw .hud{position:absolute;left:8px;right:8px;top:8px;display:flex;gap:6px;justify-content:space-between;align-items:flex-start}
#ccw .pill{background:rgba(20,12,40,.55);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);border:1.5px solid rgba(255,255,255,.35);border-radius:14px;padding:5px 10px;font-weight:700;font-size:15px;line-height:1.1;text-align:center;min-width:64px}
#ccw .pill small{display:block;font-size:10px;font-weight:600;opacity:.8;letter-spacing:.04em}
#ccw .combo{position:absolute;left:50%;top:58px;transform:translateX(-50%);font-weight:800;font-size:22px;color:#ffd84a;text-shadow:0 3px 0 #b5380f,0 0 14px #ff8a24;opacity:0;transition:opacity .2s}
#ccw .goal{position:absolute;left:50%;top:92px;transform:translateX(-50%);background:rgba(20,12,40,.62);border-radius:12px;padding:6px 12px;font-weight:600;font-size:14px;white-space:nowrap;transition:opacity .5s}
#ccw .pop{position:absolute;transform:translate(-50%,-50%);font-weight:800;font-size:17px;color:#fff;text-shadow:0 2px 0 #3b1d6b,0 0 8px #000a;white-space:nowrap;pointer-events:none}
#ccw .pop.big{font-size:26px;color:#ffd84a;text-shadow:0 3px 0 #b5380f,0 0 16px #ff8a24}
#ccw .pad{position:absolute;bottom:calc(14px + env(safe-area-inset-bottom));width:128px;height:128px;border-radius:50%;background:rgba(255,255,255,.12);border:2px solid rgba(255,255,255,.35);pointer-events:auto;touch-action:none}
#ccw .pad i{position:absolute;left:50%;top:50%;width:54px;height:54px;margin:-27px 0 0 -27px;border-radius:50%;background:rgba(255,255,255,.85);box-shadow:0 4px 10px #0006}
#ccw .btns{position:absolute;bottom:calc(14px + env(safe-area-inset-bottom));display:flex;gap:10px;align-items:flex-end;pointer-events:auto}
#ccw .cb{width:74px;height:74px;border-radius:50%;border:3px solid #fff;font:800 13px Fredoka,sans-serif;color:#fff;touch-action:none;box-shadow:0 5px 0 rgba(0,0,0,.35);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px}
#ccw .cb b{font-size:24px;line-height:1}
#ccw .cb.s{background:radial-gradient(circle at 35% 30%,#ff9c5b,#e8432a)}#ccw .cb.j{background:radial-gradient(circle at 35% 30%,#7fe9ff,#1d8fd8);width:60px;height:60px}
#ccw .cb.on{transform:translateY(3px);box-shadow:0 2px 0 rgba(0,0,0,.35)}
#ccw.two .pad{width:104px;height:104px}#ccw.two .cb{width:58px;height:58px}#ccw.two .cb.j{width:50px;height:50px}#ccw.two .cb b{font-size:19px}
#ccw .tag{position:absolute;bottom:calc(150px + env(safe-area-inset-bottom));font-weight:700;font-size:12px;background:rgba(20,12,40,.6);border-radius:10px;padding:3px 8px}
#ccw .load{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:radial-gradient(circle at 50% 40%,#5d3c9a,#1e1236);pointer-events:auto;font-weight:700;font-size:18px;text-align:center;padding:20px}
#ccw .load .bar{width:180px;height:8px;border-radius:8px;background:rgba(255,255,255,.2);overflow:hidden}#ccw .load .bar i{display:block;height:100%;width:30%;background:#ffc23c;border-radius:8px;animation:ccl 1.1s ease-in-out infinite}
@keyframes ccl{0%{transform:translateX(-100%)}100%{transform:translateX(330%)}}
#ccw .zone{position:absolute;left:0;bottom:0;width:58%;height:62%;pointer-events:auto;touch-action:none}#ccw.two .zone{width:50%}#ccw .zone.r{left:auto;right:0}#ccw .pad{pointer-events:none}#ccw .pad.on{background:rgba(255,255,255,.2)}#ccw .cb.c{background:radial-gradient(circle at 35% 30%,#9cf59c,#26a046)}#ccw .hint{position:absolute;left:50%;bottom:calc(150px + env(safe-area-inset-bottom));transform:translateX(-50%);background:rgba(20,12,40,.7);border-radius:12px;padding:6px 12px;font-weight:700;font-size:14px;white-space:nowrap;transition:opacity .3s;opacity:0}
#ccv{position:absolute;inset:0;width:100%;height:100%;z-index:1;display:block;touch-action:none}`;
function ccPad(el,inp,zone){let id=null,cx=0,cy=0;const knob=el.querySelector('i');const R=el.offsetWidth/2||60;const home={l:el.style.left,r:el.style.right,b:el.style.bottom,t:el.style.top};
 const set=(x,y)=>{let dx=x-cx,dy=y-cy;const d=Math.hypot(dx,dy),m=R*.62;if(d>m){dx*=m/d;dy*=m/d}knob.style.transform=`translate(${dx}px,${dy}px)`;inp.x=Math.abs(dx)>m*.22?dx/m:0;inp.y=Math.abs(dy)>m*.3?-dy/m:0};
 const tgt=zone||el;
 tgt.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('button'))return;e.preventDefault();if(id!==null)return;id=e.pointerId;try{tgt.setPointerCapture(id)}catch(_){}
  // the pad jumps to wherever the thumb lands inside its zone
  if(zone){const zr=zone.getBoundingClientRect(),w=el.offsetWidth||128;el.style.left=Math.max(0,e.clientX-zr.left-w/2)+'px';el.style.right='auto';el.style.top=Math.max(0,e.clientY-zr.top-w/2)+'px';el.style.bottom='auto';cx=e.clientX;cy=e.clientY}else{const r=el.getBoundingClientRect();cx=r.left+r.width/2;cy=r.top+r.height/2}
  el.classList.add('on');set(e.clientX,e.clientY)});
 tgt.addEventListener('pointermove',e=>{if(e.pointerId===id){e.preventDefault();set(e.clientX,e.clientY)}});
 const up=e=>{if(e.pointerId!==id)return;id=null;knob.style.transform='';inp.x=0;inp.y=0;el.classList.remove('on');if(zone){el.style.left=home.l;el.style.right=home.r;el.style.bottom=home.b;el.style.top=home.t}};tgt.addEventListener('pointerup',up);tgt.addEventListener('pointercancel',up);tgt.addEventListener('lostpointercapture',up)}
function ccBtn(el,inp,k){const dn=e=>{e.preventDefault();inp[k]=true;inp[k+'Held']=true;el.classList.add('on');if(typeof haptic==='function')haptic(10)};const up=e=>{inp[k+'Held']=false;el.classList.remove('on')};el.addEventListener('pointerdown',dn);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('pointerleave',up)}
function ccSnd(ev){const S_=sfx;const f={swing:'whoosh',crack:'clunk',break:'bonk',collapse:'crash',car:'crash',drone:'pop',ticket:'coin',jump:'step',land:'step',roof:'tap',grab:'tap',whiff:'whoosh'}[ev.type];if(f&&S_[f])try{S_[f]()}catch(e){}
 if(ev.type==='collapse'&&typeof haptic==='function')haptic(45);if(ev.type==='break'&&typeof haptic==='function')haptic(12)}
async function cityPlay(lv){lv=Math.max(1,Math.min(CC_LV.length,lv||1));const L=CC_LV[lv-1];leave();mode='city';const tok=sceneToken;
 const team=!!(COOP&&COOP.id==='city');const vsTurn=VS&&VS.id==='city'?VS.turn:null;
 setTitle('City Chaos',team?'Team smash':vsTurn?(vsTurn==='will'?"Will's turn":"Kat's turn"):'Level '+lv+': '+L.n);STAGE.style.visibility='hidden';
 if(!document.getElementById('ccss')){const st=document.createElement('style');st.id='ccss';st.textContent=CC_CSS;document.head.appendChild(st)}
 let cv=$('ccv');if(!cv){cv=document.createElement('canvas');cv.id='ccv';$('stageWrap').appendChild(cv)}cv.style.display='block';
 const w=document.createElement('div');w.id='ccw';if(team)w.classList.add('two');$('stageWrap').appendChild(w);
 w.innerHTML=`<div class="load"><div>Building the city…</div><div class="bar"><i></i></div><small style="font-weight:600;opacity:.75">First time takes a few seconds</small></div>`;
 panel(`<div class="row"><button class="btn n" id="ccQuit">Leave</button><button class="btn w" id="ccHow">How to play</button></div>`);
 $('ccQuit').onclick=()=>{ac();arcadeHome()};$('ccHow').onclick=()=>ccHowTo(team);
 let THREE,CANNON;try{[THREE,CANNON]=await ccLibs();}catch(e){if(tok!==sceneToken)return;w.innerHTML=`<div class="load"><div>The 3D city couldn't load.</div><small style="font-weight:600;opacity:.8">It needs an internet connection the first time.</small><button class="btn g" id="ccRetry" style="pointer-events:auto">Try again</button></div>`;$('ccRetry').onclick=()=>cityPlay(lv);return}
 if(tok!==sceneToken)return;
 if(!CCR&&window.FML_CCRENDER)CCR=window.FML_CCRENDER(THREE);if(!CCR){CCR=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});CCR.toneMapping=THREE.ACESFilmicToneMapping;CCR.outputColorSpace=THREE.SRGBColorSpace}
 CCR.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
 const RM=!!(S.access&&S.access.motion);const game=createCityChaos(THREE,CANNON,{renderer:CCR,mode:team?'team':'solo',seed:L.seed,time:S.playMode==='t90'?999:L.t,buildings:L.b,reduceMotion:RM,quality:{shadowSize:2048,debris:150}});CC=game;
 trackStart('city',lv);
 const sz=()=>{const r=$('stageWrap').getBoundingClientRect();game.resize(Math.max(50,r.width),Math.max(50,r.height))};sz();
 const p1={x:0,y:0,jump:false,smash:false},p2={x:0,y:0,jump:false,smash:false};
 w.innerHTML=`<div class="hud"><div class="pill" id="ccS">0<small>SCORE</small></div><div class="pill" id="ccB">${L.b}<small>BUILDINGS</small></div><div class="pill" id="ccT">${S.playMode==='t90'?'∞':L.t}<small>TIME</small></div></div><div class="combo" id="ccC"></div><div class="goal" id="ccG">Topple every building</div>
  ${team?`<div class="tag" style="left:12px">Player 1: otter</div><div class="tag" style="right:12px">Player 2: Highland cow</div>`:''}
  <div class="zone" id="ccZ1"><div class="pad" id="ccP1" style="left:12px;bottom:14px"><i></i></div></div><div class="hint" id="ccH"></div>
  <div class="btns" id="ccB1" style="${team?'left:124px;bottom:calc(14px + env(safe-area-inset-bottom))':'right:14px'}"><button class="cb j" id="ccJ1" aria-label="Jump"><b>⤒</b>Jump</button><button class="cb s" id="ccX1" aria-label="Smash"><b>✊</b>Smash</button></div>
  ${team?`<div class="zone r" id="ccZ2"><div class="pad" id="ccP2" style="right:12px;bottom:14px"><i></i></div></div><div class="btns" style="right:124px"><button class="cb s" id="ccX2" aria-label="Player 2 smash"><b>✊</b></button><button class="cb j" id="ccJ2" aria-label="Player 2 jump"><b>⤒</b></button></div>`:''}`;
 if(team){$('ccB1').style.cssText+=';left:124px;right:auto';$('ccJ1').innerHTML='<b>⤒</b>';$('ccX1').innerHTML='<b>✊</b>'}
 ccPad($('ccP1'),p1,$('ccZ1'));ccBtn($('ccJ1'),p1,'jump');ccBtn($('ccX1'),p1,'smash');if(team){ccPad($('ccP2'),p2,$('ccZ2'));ccBtn($('ccJ2'),p2,'jump');ccBtn($('ccX2'),p2,'smash')}
 // keyboard: arrows/WASD, space jump, F or J smash; in team play player 2 uses the arrows with . and /
 const K={};const kd=e=>{if(document.getElementById('modal')?.classList.contains('on'))return;K[e.code]=e.type==='keydown';if(e.type==='keydown'){if(team){if(e.code==='KeyQ')p1.jump=true;if(e.code==='KeyE')p1.smash=true;if(e.code==='Period')p2.jump=true;if(e.code==='Slash')p2.smash=true}else{if(e.code==='Space'||e.code==='KeyK')p1.jump=true;if(e.code==='KeyF'||e.code==='KeyJ')p1.smash=true}}if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault()};
 window.addEventListener('keydown',kd);window.addEventListener('keyup',kd);window.addEventListener('resize',sz);
 const keyAxis=(l,r,u,d)=>[(K[r]?1:0)-(K[l]?1:0),(K[u]?1:0)-(K[d]?1:0)];
 const pops=[];let lastCtx1='',lastCtx2='',climbSeen=0;let last=performance.now(),acc=0,raf=0,ended=false,goalT=0,fps=[],q=2;const lp={stop:false};
 loop={stop:false,cleanup:()=>{cancelAnimationFrame(raf);window.removeEventListener('keydown',kd);window.removeEventListener('keyup',kd);window.removeEventListener('resize',sz);try{game.dispose()}catch(e){}CC=null;const x=$('ccw');if(x)x.remove();const c=$('ccv');if(c)c.style.display='none'}};const myLoop=loop;
 if(!S.tut.city){S.tut.city=1;save();setTimeout(()=>{if(loop===myLoop)ccHowTo(team,true)},350)}
 const step=now=>{if(myLoop.stop)return;raf=requestAnimationFrame(step);let dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now;
  if(document.getElementById('modal')?.classList.contains('on')||document.hidden){return}
  fps.push(dt);if(fps.length>90){const avg=fps.reduce((a,b)=>a+b,0)/fps.length;fps=[];if(avg>1/40&&q>1){q--;CCR.setPixelRatio(Math.max(1,Math.min(2,window.devicePixelRatio||1)*(q===1?.75:1)));sz()}}
  const a1=team?keyAxis('KeyA','KeyD','KeyW','KeyS'):keyAxis('ArrowLeft','ArrowRight','ArrowUp','ArrowDown').map((v,i)=>v||keyAxis('KeyA','KeyD','KeyW','KeyS')[i]);
  const a2=keyAxis('ArrowLeft','ArrowRight','ArrowUp','ArrowDown');
  const g1=game.giants[0],g2=game.giants[1];const ctx1=g1?g1.ctx:'jump',ctx2=g2?g2.ctx:'jump';
  const i1={x:p1.x||a1[0],y:p1.y||a1[1],jump:p1.jump&&ctx1==='jump',climb:p1.jump&&ctx1!=='jump',smash:p1.smash},i2={x:p2.x||a2[0],y:p2.y||a2[1],jump:p2.jump&&ctx2==='jump',climb:p2.jump&&ctx2!=='jump',smash:p2.smash};
  if(ctx1!==lastCtx1){lastCtx1=ctx1;const jb=$('ccJ1');jb.classList.toggle('c',ctx1!=='jump');jb.innerHTML=ctx1==='climb'?'<b>⬆</b>'+(team?'':'Climb'):ctx1==='off'?'<b>↘</b>'+(team?'':'Jump off'):'<b>⤒</b>'+(team?'':'Jump');const h=$('ccH');if(!team&&h){h.textContent=ctx1==='climb'?'Tap Climb to grab the building':ctx1==='off'?'Slide up to the roof, or tap Jump off':'';h.style.opacity=ctx1==='jump'||climbSeen>2?'0':'1';if(ctx1==='off')climbSeen++}}
  if(team&&ctx2!==lastCtx2){lastCtx2=ctx2;const jb=$('ccJ2');jb.classList.toggle('c',ctx2!=='jump');jb.innerHTML=ctx2==='climb'?'<b>⬆</b>':ctx2==='off'?'<b>↘</b>':'<b>⤒</b>'}p1.jump=p1.smash=p2.jump=p2.smash=false;
  // fixed 60 Hz simulation steps, so play is the same on every phone
  acc+=dt;let n=0;while(acc>=1/60&&n<4){game.update(1/60,team?[i1,i2]:[i1]);i1.jump=i1.smash=i1.climb=i2.jump=i2.smash=i2.climb=false;acc-=1/60;n++}
  game.render();const G=game.G;
  for(const ev of G.events.splice(0)){ccSnd(ev);if(ev.type==='collapse')$('ccG').style.opacity='0';if(ev.type==='end'&&!ended){ended=true;setTimeout(()=>ccEnd(lv,game,team),ev.won?1600:600)}}
  for(const p of G.popups.splice(0)){const e=document.createElement('div');e.className='pop'+(p.big?' big':'');e.textContent=p.text;w.appendChild(e);pops.push({e,x:p.x,y:p.y,z:p.z,t:0})}
  for(let i=pops.length-1;i>=0;i--){const p=pops[i];p.t+=dt;p.y+=dt*1.6;const s=game.project(p.x,p.y,p.z);p.e.style.left=s[0]+'px';p.e.style.top=s[1]+'px';p.e.style.opacity=String(Math.max(0,1-Math.max(0,p.t-.5)/.5));if(p.t>1){p.e.remove();pops.splice(i,1)}}
  const st=game.stats();$('ccS').firstChild.nodeValue=G.score.toLocaleString();$('ccB').firstChild.nodeValue=String(st.left);if(S.playMode!=='t90')$('ccT').firstChild.nodeValue=String(Math.ceil(G.time));
  const cc=$('ccC');if(G.combo>2){cc.textContent=`${G.combo} hit combo ×${Math.min(4,1+Math.floor(G.combo/8))}`;cc.style.opacity='1'}else cc.style.opacity='0';
  if(!goalT&&G.t>9){goalT=1;$('ccG').style.opacity='0'}};
 raf=requestAnimationFrame(step)}
function ccHowTo(team,first){modal(`<div class="kick">City Chaos</div><h2>Topple the city</h2>
 <div style="display:grid;grid-template-columns:44px 1fr;gap:8px 10px;align-items:center;text-align:left;font-size:15px;margin:6px 0 10px">
 <b style="font-size:26px;text-align:center">🕹️</b><span>Put your thumb anywhere on the left side and slide to walk.</span>
 <b style="font-size:26px;text-align:center">✊</b><span>Smash punches whatever is in front of you. Two hits break a block.</span>
 <b style="font-size:26px;text-align:center">⬆</b><span>Next to a building the green button says Climb. Slide up to reach the roof, then Smash to stomp down.</span>
 <b style="font-size:26px;text-align:center">🏙️</b><span>Break the bottom floor or half a building and it falls. Topple them all before time runs out.</span></div>
 ${team?'<p style="font-size:14px">Player 1 is the otter on the left controls. Player 2 is the Highland cow on the right. Smash together for bigger combos.</p>':''}
 <button class="btn g" id="ccOk">${first?"Let's smash":'Back to the city'}</button>`);$('ccOk').onclick=closeModal}
function ccEnd(lv,game,team){if(!game||CC!==game)return;const G=game.G;const won=G.won;const L=CC_LV[lv-1];const stars=won?(G.time>L.t*.45?3:G.time>L.t*.2?2:1):0;
 S.arc.city=S.arc.city||{stars:{},best:0};if(stars>(S.arc.city.stars[lv]||0))S.arc.city.stars[lv]=stars;if(G.score>S.arc.city.best)S.arc.city.best=G.score;save();
 if(won)try{sfx.win()}catch(e){}arcEnd('city',lv,G.score,won);if(VS&&VS.id==='city')return;
 const next=lv<CC_LV.length;modal(`<div class="kick">${won?'City toppled':'Time is up'}</div><h2>${won?['','Nice smashing','Great smashing','Legendary smashing'][stars]:'So close'}</h2>
  <p style="font-size:28px;margin:4px 0">${'★'.repeat(stars)}${'☆'.repeat(3-stars)}</p>
  <p><b>${G.score.toLocaleString()}</b> points · best combo ${G.best} · ${G.cars} cars flipped${G.ticket?' · golden ticket found':''}</p>
  ${won&&next?`<button class="btn g" id="ccN">Next city: ${esc(CC_LV[lv].n)}</button>`:''}<button class="btn ${won&&next?'w':'g'}" id="ccA">Play again</button><button class="btn n" id="ccL">Back to the arcade</button>`);
 if($('ccN'))$('ccN').onclick=()=>{closeModal();cityPlay(lv+1)};$('ccA').onclick=()=>{closeModal();cityPlay(lv)};$('ccL').onclick=()=>{closeModal();arcadeHome()}}
regGame({id:'city',n:'City Chaos',dest:'arcade',c:'#e8562b',levels:CC_LV.length,s:()=>'Giant otter vs. the skyline, in 3D',start:lv=>cityPlay(lv),pick:()=>numPicker('Pick a city','City Chaos',CC_LV.length,n=>!!(S.arc&&S.arc.city&&S.arc.city.stars[n]),lv=>cityPlay(lv))});
VSOK.push('city');COOPOK.push('city');
