// Procedural map generation and minimap drawing
function genMap(def){W=H=def.size||96;
 let sd=def.seed;const r=()=>(sd=sd*16807%2147483647)/2147483647;
 const land=new Uint8Array(W*H),road=new Uint8Array(W*H),occ=new Uint8Array(W*H),padT=new Uint8Array(W*H),bridge=new Uint8Array(W*H);
 const fill=(a,b,c,d)=>{for(let j=b;j<=d;j++)for(let i=a;i<=c;i++)if(inG(i,j)&&!bridge[idx(i,j)])land[idx(i,j)]=1};
 def.rects.forEach(rc=>fill(...rc));
 for(let p=0;p<3;p++){const c=land.slice();for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++){const n=c[idx(i+1,j)]+c[idx(i-1,j)]+c[idx(i,j+1)]+c[idx(i,j-1)],k=idx(i,j);if(c[k]&&n<4&&r()<.14)land[k]=0;else if(!c[k]&&n>0&&r()<.2)land[k]=1}}
 const[bi,bj]=def.blue,[ri,rj]=def.red,tr=def.mode==='train';
 fill(bi-6,bj-9,bi+16,bj+14);if(!tr)fill(ri-12,rj-12,ri+12,rj+12);
 for(const[a,b,c,d]of def.bridges||[]){if(c-a>d-b){fill(a-2,b-1,a-1,d+1);fill(c+1,b-1,c+2,d+1)}else{fill(a-1,b-2,c+1,b-1);fill(a-1,d+1,c+1,d+2)}
  for(let j=b;j<=d;j++)for(let i=a;i<=c;i++){land[idx(i,j)]=1;bridge[idx(i,j)]=1}}
 const RP=[];for(let j=bj;j<=bj+2;j++){RP.push([bi+2,j]);RP.push([bi+3,j])}
 for(let k=0;k<def.road.length-1;k++){const[x0,y0]=def.road[k],[x1,y1]=def.road[k+1],n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0));for(let t=0;t<=n;t++)RP.push([Math.round(x0+(x1-x0)*t/n),Math.round(y0+(y1-y0)*t/n)])}
 RP.forEach(([i,j])=>{if(!bridge[idx(i,j)])fill(i-1,j-1,i+1,j+1);road[idx(i,j)]=1;occ[idx(i,j)]=1});
 const nearRoad=(i,j)=>{for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)if(inG(i+a,j+b)&&road[idx(i+a,j+b)])return true;return false};
 const specs=[];
 const S_=(type,i,j,team='red',rot=0)=>{specs.push({type,i,j,team,rot});fill(i-1,j-1,i+1,j+1);for(let b=j-1;b<=j+1;b++)for(let a=i-1;a<=i+1;a++)if(inG(a,b))occ[idx(a,b)]=1};
 const wall=(i,j,rot)=>{if(!nearRoad(i,j))S_('wall',i,j,'red',rot)};
 if(!tr){for(let i=ri-9;i<=ri+9;i++){wall(i,rj-9,0);wall(i,rj+9,0)}
 for(let j=rj-8;j<=rj+8;j++){wall(ri-10,j,1);wall(ri+10,j,1)}
 for(const[a,b]of[[-8,-7],[8,-7],[-8,7],[8,7]])S_('tower',ri+a,rj+b);
 for(const[a,b]of[[-5,-4],[6,4],[4,-6]])S_('sam',ri+a,rj+b);
 S_('bunker',ri+2,rj-3)}
 // training island: practice targets, one depot and a few single enemy posts, all placed by hand
 for(const[i,j,g]of def.targets||[]){S_('target',i,j);specs[specs.length-1].grp=g}
 for(const[i,j]of def.huts||[])S_('hut',i,j);for(const[i,j]of def.mortars||[])S_('mortar',i,j);
 let nh=tr?9:0;for(const[a,b]of[[-4,4],[3,5],[-5,-1],[6,-1],[0,6],[-2,-6],[5,2]]){if(nh>=4)break;const i=ri+a,j=rj+b;if(occ[idx(i,j)]||nearRoad(i,j))continue;S_('hut',i,j);nh++}
 for(const[x0,y0,x1,y1]of def.walls||[]){const v=x0===x1;for(let i=x0;i<=x1;i++)for(let j=y0;j<=y1;j++)wall(i,j,v?1:0)}
 def.towers.forEach(([i,j])=>S_('tower',i,j));
 if(def.mode==='ctf')for(const[a,b]of[[-4,-7],[13,-7],[-4,12],[13,12]]){const i=bi+a,j=bj+b;if(inG(i,j)&&!occ[idx(i,j)]&&!nearRoad(i,j))S_('tower',i,j,'blue')}def.sams.forEach(([i,j])=>S_('sam',i,j));
 // power: one station per launcher cluster, set beside it (never inside the main camp)
 {const sams=specs.filter(s=>s.type==='sam'&&s.team==='red'),cl=[],used=new Set();
  for(const a of sams){if(used.has(a))continue;const c=[a];used.add(a);for(const o of sams)if(!used.has(o)&&(o.i-a.i)**2+(o.j-a.j)**2<169){c.push(o);used.add(o)}cl.push(c)}
  cl.sort((a,b)=>b.length-a.length);
  for(const c of cl.slice(0,8)){const ci=c.reduce((a,o)=>a+o.i,0)/c.length,cj=c.reduce((a,o)=>a+o.j,0)/c.length;let done=false;
   for(let t=0;t<400&&!done;t++){const ang=r()*6.283,rr=3+t*.03+r()*3,i=Math.round(ci+Math.cos(ang)*rr),j=Math.round(cj+Math.sin(ang)*rr);if(i<6||j<6||i>W-7||j>H-7)continue;
    let ok=!nearRoad(i,j)&&(i-bi)**2+(j-bj)**2>400&&Math.max(Math.abs(i-ri),Math.abs(j-rj))>11;for(let b=-1;b<=1&&ok;b++)for(let a=-1;a<=1;a++)if(!land[idx(i+a,j+b)]||occ[idx(i+a,j+b)]){ok=false;break}
    if(ok){S_('power',i,j);done=true}}}}
 // mortars: two in the camp and one beside some of the field towers; in two-flag games the blue base gets launchers, a power station and a mortar
 const tryS=(type,i,j,team='red')=>{if(i<4||j<4||i>W-5||j>H-5)return false;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)if(occ[idx(i+a,j+b)]||nearRoad(i+a,j+b))return false;S_(type,i,j,team);return true};
 if(!tr){let n=0;for(const[a,b]of[[-6,2],[3,-6],[6,6],[-2,4],[1,7],[-6,-4]]){if(n>=2)break;if(tryS('mortar',ri+a,rj+b))n++}
  n=0;def.towers.forEach(([i,j],k)=>{if(k%2||n>=3)return;for(const[a,b]of[[3,0],[-3,0],[0,3],[0,-3]])if(tryS('mortar',i+a,j+b)){n++;break}})}
 if(def.mode==='ctf'){const one=(type,L)=>{for(const[a,b]of L)if(tryS(type,bi+a,bj+b,'blue'))return};
  one('sam',[[4,-6],[13,3]]);one('sam',[[4,11],[-7,8],[13,8]]);one('power',[[-7,0],[10,-6],[-7,-4],[10,12]]);one('mortar',[[13,-2],[1,-6],[-1,11]])}
 const LIFT={x:wx(bi)+1,z:wx(bj+3)+1},HPAD={x:wx(bi+6)+1,z:wx(bj+5)+1},BLUEB={x:wx(bi)+1,z:wx(bj)};
 specs.push({type:'bunker',team:'blue',wx:BLUEB.x,wz:BLUEB.z});
 for(let j=bj-2;j<=bj+7;j++)for(let i=bi-3;i<=bi+9;i++)if(inG(i,j))occ[idx(i,j)]=1;
 for(const[i,j]of[[bi,bj+3],[bi+1,bj+3],[bi,bj+4],[bi+1,bj+4],[bi+6,bj+5],[bi+7,bj+5],[bi+6,bj+6],[bi+7,bj+6]]){padT[idx(i,j)]=1;land[idx(i,j)]=1}
 for(let p=0;p<2;p++)for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++){const n=land[idx(i+1,j)]+land[idx(i-1,j)]+land[idx(i,j+1)]+land[idx(i,j-1)],k=idx(i,j);if(!land[k]&&n>=3)land[k]=1}
 // ruined city: a grid of wrecked buildings with 3-tile streets; a random spanning tree keeps the street maze connected, other street segments are choked with rubble
 const solid=new Uint8Array(W*H),solidH=new Float32Array(W*H),blocks=[];
 if(def.theme==='ruins'){const P=6,B=3,off=2,keep=new Uint8Array(W*H),nc=Math.floor((W-off-3)/P);
  const mark=(i,j,rr)=>{for(let b=-rr;b<=rr;b++)for(let a=-rr;a<=rr;a++)if(inG(i+a,j+b))keep[idx(i+a,j+b)]=1};
  for(let k=0;k<W*H;k++){const i=k%W,j=(k/W)|0;if(road[k])mark(i,j,2);else if(occ[k])mark(i,j,1);if(padT[k])mark(i,j,3);if((i-bi-2)**2+(j-bj-2)**2<15*15||(i-ri)**2+(j-rj)**2<13*13)keep[k]=1}
  const can=(i0,j0)=>{for(let j=j0;j<j0+B;j++)for(let i=i0;i<i0+B;i++)if(!inG(i,j)||!land[idx(i,j)]||keep[idx(i,j)]||solid[idx(i,j)])return false;return true};
  const put=(i0,j0,kind)=>{const ht=kind==='rub'?0:(r()*4)|0,hh=kind==='rub'?1.5:2.2+ht*1.1;for(let j=j0;j<j0+B;j++)for(let i=i0;i<i0+B;i++){solid[idx(i,j)]=1;solidH[idx(i,j)]=hh;occ[idx(i,j)]=1}blocks.push({i:i0,j:j0,w:B,h:B,ht,kind})};
  for(let cj=0;cj<nc;cj++)for(let ci=0;ci<nc;ci++){const i0=ci*P+off,j0=cj*P+off;if(can(i0,j0))put(i0,j0,'bld')}
  const seen=new Uint8Array(nc*nc),tree=new Set(),st=[[(r()*nc)|0,(r()*nc)|0]];seen[st[0][1]*nc+st[0][0]]=1;
  while(st.length){const[ci,cj]=st[st.length-1],nb=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[ci+a,cj+b]).filter(([a,b])=>a>=0&&b>=0&&a<nc&&b<nc&&!seen[b*nc+a]);
   if(!nb.length){st.pop();continue}const[a,b]=nb[(r()*nb.length)|0];seen[b*nc+a]=1;tree.add(Math.min(ci,a)+','+Math.min(cj,b)+','+(a!==ci?'h':'v'));st.push([a,b])}
  for(let cj=0;cj<nc;cj++)for(let ci=0;ci<nc;ci++)for(const dir of['h','v']){if(dir==='h'&&ci>=nc-1||dir==='v'&&cj>=nc-1)continue;if(tree.has(ci+','+cj+','+dir)||r()>.55)continue;
   const i0=dir==='h'?(ci+1)*P+off:ci*P+off+B,j0=dir==='h'?cj*P+off+B:(cj+1)*P+off;if(can(i0,j0))put(i0,j0,'rub')}}
 const dist=new Int16Array(W*H).fill(99);{const q=[];for(let k=0;k<W*H;k++)if(land[k]){dist[k]=0;q.push(k)}for(let h=0;h<q.length;h++){const k=q[h],i=k%W,j=(k/W)|0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const ii=i+a,jj=j+b;if(inG(ii,jj)&&dist[idx(ii,jj)]>dist[k]+1){dist[idx(ii,jj)]=dist[k]+1;q.push(idx(ii,jj))}}}}
 return{land,road,occ,padT,bridge,dist,specs,solid,solidH,blocks,LIFT,HPAD,BLUEB,blueFlag:{x:wx(bi-3),z:wx(bj+4)},REDDOOR:{x:wx(ri+2),z:wx(rj-3)+3},ROADW:def.road.map(([i,j])=>({x:wx(i),z:wx(j)})),bc:[bi+2,bj+2],rc:[ri,rj]}}
const shCache={};function shCol(th,d){const k=th.sea+d;if(shCache[k])return shCache[k];const c=d<=3?th.sh[d-1]:new THREE.Color(th.sh[2]).lerp(new THREE.Color(th.sea),d===4?.42:.72).getStyle();return shCache[k]=c}
function drawMapTo(c,md,th,s){const x=c.getContext('2d');x.fillStyle=th.sea;x.fillRect(0,0,W*s,H*s);for(let k=0;k<W*H;k++){const i=k%W,j=(k/W)|0;let f=null;
 if(md.solid&&md.solid[k])f=md.solidH[k]<2?'#6a655c':'#3f3d39';else if(md.land[k])f=md.padT[k]?'#555':md.bridge[k]?'#8a6a44':md.road[k]?th.road:th.sand;else if(md.dist[k]<=5)f=shCol(th,md.dist[k]);if(f){x.fillStyle=f;x.fillRect(i*s,j*s,s,s)}}}

// online battle: one half of the map (the blue side) is kept and copied, turned half a circle, onto the other half,
// so both players get the same base, defenses and roads; world (x,z) on one side is (-x,-z) on the other
function symmetrize(md,def){const N=W*H,cx=(W-1)/2,cy=(H-1)/2,[bi,bj]=md.bc,ux=bi-cx,uy=bj-cy;
 let sd=def.seed*31+5;const r=()=>(sd=sd*16807%2147483647)/2147483647;
 const mst=k=>{const d=((k%W)-cx)*ux+(((k/W)|0)-cy)*uy;return d>0||(d===0&&k<N-1-k)};
 const{land,road,occ,padT,bridge,solid,solidH}=md,clear=new Uint8Array(N);
 // a road from the blue base to the middle, so the two halves always meet
 const ci=Math.round(cx),cj=Math.round(cy),n=Math.max(Math.abs(ci-bi),Math.abs(cj-bj));
 for(let t=0;t<=n;t++){const i=Math.round(bi+(ci-bi)*t/n),j=Math.round(bj+(cj-bj)*t/n);
  for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++)if(inG(i+a,j+b)){const k=idx(i+a,j+b);clear[k]=1;if(Math.abs(a)<2&&Math.abs(b)<2&&!bridge[k])land[k]=1}road[idx(i,j)]=1;occ[idx(i,j)]=1}
 const blocks=md.blocks.filter(b=>{for(let j=b.j;j<b.j+b.h;j++)for(let i=b.i;i<b.i+b.w;i++){const k=idx(i,j);if(!mst(k)||clear[k])return false}return true});
 solid.fill(0);solidH.fill(0);
 for(let k=0;k<N;k++)if(!mst(k)){const m=N-1-k;land[k]=land[m];road[k]=road[m];occ[k]=occ[m];padT[k]=padT[m];bridge[k]=bridge[m]}
 const all=[];for(const b of blocks){const hh=b.kind==='rub'?1.5:2.2+b.ht*1.1,mb={...b,i:W-b.i-b.w,j:H-b.j-b.h};all.push(b,mb);
  for(const q of[b,mb])for(let j=q.j;j<q.j+q.h;j++)for(let i=q.i;i<q.i+q.w;i++){solid[idx(i,j)]=1;solidH[idx(i,j)]=hh;occ[idx(i,j)]=1}}
 md.blocks=all;
 // the blue base keeps its towers and bunker, and gets launchers and a power station; the enemy's half is a copy
 const cell=s=>s.wx!==undefined?[ti(s.wx),ti(s.wz)]:[s.i,s.j];
 const specs=md.specs.filter(s=>s.team==='blue'&&mst(idx(...cell(s))));
 const nearRoad=(i,j)=>{for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)if(inG(i+a,j+b)&&road[idx(i+a,j+b)])return true;return false};
 const free=(i,j)=>{if(i<4||j<4||i>W-5||j>H-5||nearRoad(i,j))return false;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const k=idx(i+a,j+b);if(!land[k]||occ[k]||solid[k]||!mst(k))return false}return true};
 const put=(type,r0,r1)=>{for(let t=0;t<600;t++){const ang=Math.atan2(uy,ux)+Math.PI+(r()-.5)*2.6,rr=r0+r()*(r1-r0),i=Math.round(bi+Math.cos(ang)*rr),j=Math.round(bj+Math.sin(ang)*rr);
  if(!free(i,j))continue;specs.push({type,i,j,team:'blue',rot:0});for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)occ[idx(i+a,j+b)]=1;return}};
 const have=t=>specs.filter(s=>s.type===t).length;for(const[t,n,r0,r1]of[['sam',3,9,17],['power',1,14,20],['mortar',1,8,13]])for(let k=have(t);k<n;k++)put(t,r0,r1);
 for(const s of specs.slice())specs.push(s.wx!==undefined?{...s,team:'red',wx:-s.wx,wz:-s.wz}:{...s,team:'red',i:W-1-s.i,j:H-1-s.j});
 for(const s of specs)if(s.wx===undefined)for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)if(inG(s.i+a,s.j+b))occ[idx(s.i+a,s.j+b)]=1;
 md.specs=specs;
 const dist=md.dist;dist.fill(99);{const q=[];for(let k=0;k<N;k++)if(land[k]){dist[k]=0;q.push(k)}for(let h=0;h<q.length;h++){const k=q[h],i=k%W,j=(k/W)|0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const ii=i+a,jj=j+b;if(inG(ii,jj)&&dist[idx(ii,jj)]>dist[k]+1){dist[idx(ii,jj)]=dist[k]+1;q.push(idx(ii,jj))}}}}
 md.rc=[W-1-md.bc[0],H-1-md.bc[1]];md.redFlag={x:-md.blueFlag.x,z:-md.blueFlag.z};md.LIFT2={x:-md.LIFT.x,z:-md.LIFT.z};md.HPAD2={x:-md.HPAD.x,z:-md.HPAD.z};
 md.REDDOOR={x:-md.BLUEB.x,z:-md.BLUEB.z};md.ROADW=[md.ROADW[0],{x:0,z:0},{x:-md.ROADW[0].x,z:-md.ROADW[0].z}];md.pvp=true;return md}
