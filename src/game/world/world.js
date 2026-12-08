// Building the 3D world from a generated map; structures, searchlights, power lines
/* ================= WORLD ================= */
let world=null,MD=null,TH=null,mapIdx=-1,land,road,bridge,dist,padT,LIFT,HPAD,REDDOOR,ROADW,liftG,liftH,blueFlag,redFlag,shMat,totalTargets=0;
let structs=[],huts=[],patrolPts=[],blueT=[],blueS=[],powers=[];
// buried power lines: a dark seam in the ground with pulses of current running from the station to each launcher
const PULSE=(()=>{const c=document.createElement('canvas');c.width=16;c.height=64;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,64);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.42,'rgba(80,200,255,.15)');g.addColorStop(.5,'rgba(220,250,255,1)');g.addColorStop(.58,'rgba(80,200,255,.15)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,16,64);x.fillStyle='rgba(60,170,255,.22)';x.fillRect(5,0,6,64);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t})();
const SEAM_M=new THREE.MeshLambertMaterial({color:'#2c2a25',polygonOffset:true,polygonOffsetFactor:-2});
function conduit(b,s){const dx=s.x-b.x,dz=s.z-b.z,L=Math.hypot(dx,dz);if(L<1)return;if(!b.cm)b.cm=new THREE.MeshBasicMaterial({map:PULSE,color:'#9fe6ff',transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-4});
 const mk=(w,mat,y)=>{const gm=new THREE.PlaneGeometry(w,L),uv=gm.attributes.uv;for(let k=0;k<uv.count;k++)uv.setY(k,uv.getY(k)*L/3);const m=new THREE.Mesh(gm,mat);m.rotation.order='YXZ';m.rotation.y=Math.atan2(dx,dz);m.rotation.x=-Math.PI/2;m.position.set(b.x+dx/2,y,b.z+dz/2);m.receiveShadow=true;world.add(m);return m};
 mk(.55,SEAM_M,G+.025);mk(.42,b.cm,G+.05);const jb=new THREE.Group();jb.position.set(s.x-dx/L*1.7,G,s.z-dz/L*1.7);bx(jb,.5,.45,.4,'#4a4a42',0,.22,0);const l=new THREE.Mesh(BG(.14,.1,.14),LAMP_ON);l.position.y=.5;jb.add(l);world.add(jb)}
const isLand=(x,z)=>{const i=ti(x),j=ti(z);return inG(i,j)&&land[idx(i,j)]===1};
const solidAt=(x,z)=>{if(!MD||!MD.solid)return false;const i=ti(x),j=ti(z);return inG(i,j)&&MD.solid[idx(i,j)]===1};
const walkable=(x,z)=>isLand(x,z)&&!solidAt(x,z);
// where the submarine leaves you alone: up to SAFE_D tiles out from any shore (the shallow ring is 5), and deep water
// that is closed in by the island (a lake or channel in the middle). Open sea is the deep water joined to the edge of the map.
const SAFE_D=9;let _sea=null,_seaMD=null;
function seaMask(){if(_seaMD===MD)return _sea;_seaMD=MD;const N=W*H,sea=new Uint8Array(N),q=[],deep=k=>!land[k]&&dist[k]>SAFE_D;
 for(let k=0;k<N;k++){const i=k%W,j=(k/W)|0;if((i===0||j===0||i===W-1||j===H-1)&&deep(k)){sea[k]=1;q.push(k)}}
 for(let h=0;h<q.length;h++){const k=q[h],i=k%W,j=(k/W)|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const ii=i+a,jj=j+b;if(!inG(ii,jj))continue;const n=idx(ii,jj);if(!sea[n]&&deep(n)){sea[n]=1;q.push(n)}}}
 return _sea=sea}
const isSafe=(x,z)=>{const i=ti(x),j=ti(z);return inG(i,j)&&!seaMask()[idx(i,j)]};
const dum=new THREE.Object3D(),col=new THREE.Color();
function instAll(list,cast){const by={};for(const p of list)(by[p.k]||(by[p.k]={geo:p.geo,a:[]})).a.push(p);
 for(const k in by){const{geo,a}=by[k],m=new THREE.InstancedMesh(geo,new THREE.MeshLambertMaterial({color:'#fff'}),a.length);a.forEach((p,n)=>{m.setMatrixAt(n,p.m);m.setColorAt(n,col.set(p.c))});m.castShadow=cast;m.receiveShadow=true;world.add(m)}}
const TG={palmT:new THREE.CylinderGeometry(.17,.23,.95,6),palmL:(()=>{const g=new THREE.BoxGeometry(.55,.07,2.3);g.translate(0,0,1.15);return g})(),cyl:new THREE.CylinderGeometry(.32,.36,1,7),arm:new THREE.CylinderGeometry(.2,.2,1,6),cone:new THREE.ConeGeometry(1,1,7),trunk:new THREE.CylinderGeometry(.15,.2,1,5),rock:new THREE.IcosahedronGeometry(.8,0),post:new THREE.BoxGeometry(.16,.7,.16),rail:new THREE.BoxGeometry(1,.1,.1),pier:new THREE.CylinderGeometry(.22,.22,1.4,6),plank:new THREE.BoxGeometry(T,.32,T),blob:new THREE.IcosahedronGeometry(1,0),box:new THREE.BoxGeometry(1,1,1),dish:new THREE.CylinderGeometry(1,.18,.38,12)};
function plantTree(kind,x,z,out){const root=new THREE.Object3D(),ch=new THREE.Object3D();root.add(ch);root.position.set(x,G,z);root.rotation.y=rnd()*6.28;
 const put=(k,geo,c)=>{root.updateMatrixWorld(true);out.push({k,geo,m:ch.matrixWorld.clone(),c})};
 if(kind==='palm'){const lean=.1+rnd()*.12;let px=0,py=0;for(let s=0;s<4;s++){ch.position.set(px,py+.45,0);ch.rotation.set(0,0,-lean*(s+1)*.6);ch.scale.set(1,1,1);put('pt',TG.palmT,'#8a5a2b');px+=Math.sin(lean*(s+1)*.6)*.9;py+=.88}
  for(let l=0;l<7;l++){ch.position.set(px,py+.1,0);ch.rotation.set(.3+rnd()*.35,l*.9+rnd()*.3,0,'YXZ');const s=.85+rnd()*.3;ch.scale.set(s,1,s);put('pl',TG.palmL,l%2?'#2f8f2c':'#1f6e2a')}}
 else if(kind==='cactus'){const h=2+rnd()*1.6;ch.position.set(0,h/2,0);ch.rotation.set(0,0,0);ch.scale.set(1,h,1);put('cc',TG.cyl,'#4f8a3a');
  for(const sd of rnd()<.5?[1]:[1,-1]){const ah=h*(.4+rnd()*.25);ch.position.set(sd*.5,ah,0);ch.rotation.set(0,0,Math.PI/2);ch.scale.set(1,.6,1);put('ca',TG.arm,'#5a9a40');ch.position.set(sd*.8,ah+.45,0);ch.rotation.set(0,0,0);ch.scale.set(1,.9,1);put('ca',TG.arm,'#5a9a40')}}
 else if(kind==='jungle'||kind==='dead'||kind==='lamp'||kind==='mrock'||kind==='dish'){
  const P=(k,geo,c,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0)=>{ch.position.set(x,y,z);ch.rotation.set(rx,ry,rz);ch.scale.set(sx,sy,sz);put(k,geo,c)};
  if(kind==='jungle'){const h=2.6+rnd()*1.8;P('jt',TG.trunk,'#5a3d24',0,h/2,0,1.2,h,1.2);const cs=['#2d6a22','#3b7f2a','#25591e','#46892f'];
   for(let n=0;n<4;n++){const s=1.1+rnd()*.7;P('jb',TG.blob,cs[(rnd()*4)|0],(rnd()-.5)*1.4,h+rnd()*.8,(rnd()-.5)*1.4,s,s*.8,s,rnd(),rnd(),0)}}
  else if(kind==='dead'){const h=2+rnd()*1.4;P('dt',TG.trunk,'#5b4a3c',0,h/2,0,.9,h,.9,0,0,(rnd()-.5)*.2);for(const sd of[1,-1])P('db',TG.arm,'#4e4034',sd*.35,h*(.6+rnd()*.25),0,.3,1.1,.3,0,0,-sd*.9)}
  else if(kind==='lamp'){const lean=(rnd()-.5)*.5;P('lp',TG.box,'#3a3a38',0,1.6,0,.16,3.2,.16,0,0,lean);P('lp',TG.box,'#3a3a38',.4-lean*3,3.15,0,.9,.1,.1);P('lh',TG.box,'#d8d0a0',.8-lean*3,3.05,0,.32,.14,.22)}
  else if(kind==='mrock'){for(let n=0;n<2+((rnd()*2)|0);n++){const s=.5+rnd()*.8;P('mr',TG.blob,n%2?'#8a8a85':'#9d9d98',(rnd()-.5)*1.6,s*.3,(rnd()-.5)*1.6,s,s*.6,s,rnd(),rnd(),0)}
   if(rnd()<.35)for(let n=0;n<3;n++)P('mc',TG.cone,'#7fe0ff',(rnd()-.5)*.6,.5,(rnd()-.5)*.6,.18,1+rnd(),.18,(rnd()-.5)*.6,0,(rnd()-.5)*.6)}
  else{P('ds',TG.box,'#cfcfcf',0,.9,0,.22,1.8,.22);P('dd',TG.dish,'#eeeeee',0,2.1,.2,1.1,1,1.1,-.7,0,0);P('ds',TG.box,'#cfcfcf',0,2.1,.55,.06,.06,.9,-.6,0,0)}}
 else{const s=.8+rnd()*.5;ch.position.set(0,.5*s,0);ch.rotation.set(0,0,0);ch.scale.set(s,s,s);put('tr',TG.trunk,'#6a4a30');
  [[1.4,1.3],[1.1,2.1],[.8,2.8]].forEach(([r,y],n)=>{ch.position.set(0,y*s,0);ch.scale.set(r*s,1.4*s,r*s);put('pc',TG.cone,n%2?'#2f5d3a':'#2a5233')});ch.position.set(0,3.35*s,0);ch.scale.set(.45*s,.6*s,.45*s);put('ps',TG.cone,'#f4f8fb')}}
function loadMap(mi){if(world)scene.remove(world);world=new THREE.Group();scene.add(world);mapIdx=mi;const def=MAPS[mi];
 MD=GAME.mode==='online'?symmetrize(genMap(def),def):genMap(def);TH=THEMES[def.theme];({land,road,bridge,dist,padT,LIFT,HPAD,REDDOOR,ROADW}=MD);seed=def.seed*7+3;
 scene.background.set(TH.bg);scene.fog.color.set(TH.bg);scene.fog.near=TH.fog[0];scene.fog.far=TH.fog[1];hemi.color.set(TH.hemi[0]);hemi.groundColor.set(TH.hemi[1]);sun.color.set(TH.sun);
 hemi.intensity=TH.hi??.62;sun.intensity=TH.si??.62;LB={hi:TH.hi??.62,si:TH.si??.62,fogC:new THREE.Color(TH.bg),fogN:TH.fog[0],fogF:TH.fog[1]};NIGHT=nightTarget();
 const shp=new THREE.Shape();shp.moveTo(-450,-450);shp.lineTo(450,-450);shp.lineTo(450,450);shp.lineTo(-450,450);shp.lineTo(-450,-450);
 for(const L of[LIFT,HPAD,MD.LIFT2,MD.HPAD2]){if(!L)continue;const h=new THREE.Path(),x=L.x,y=-L.z;h.moveTo(x-2,y-2);h.lineTo(x-2,y+2);h.lineTo(x+2,y+2);h.lineTo(x+2,y-2);h.lineTo(x-2,y-2);shp.holes.push(h)}
 const sea=new THREE.Mesh(new THREE.ShapeGeometry(shp),new THREE.MeshLambertMaterial({color:TH.sea}));sea.rotation.x=-Math.PI/2;sea.position.y=-0.3;sea.receiveShadow=true;world.add(sea);
 const shallowT=[],landT=[],brT=[];for(let k=0;k<W*H;k++){if(land[k]){if(bridge[k])brT.push(k);else if(!padT[k])landT.push(k)}else if(dist[k]<=5)shallowT.push(k)}
 shMat=new THREE.MeshPhongMaterial({color:'#fff',shininess:0,specular:'#000'});const sh=new THREE.InstancedMesh(new THREE.BoxGeometry(T,0.1,T),shMat,shallowT.length);sh.receiveShadow=true;
 shallowT.forEach((k,n)=>{dum.position.set(wx(k%W),-0.25,wx((k/W)|0));dum.rotation.set(0,0,0);dum.scale.set(1,1,1);dum.updateMatrix();sh.setMatrixAt(n,dum.matrix);sh.setColorAt(n,col.set(shCol(TH,dist[k])).multiplyScalar(.97+rnd()*.05))});world.add(sh);
 const pc=[];for(let n=0;n<8;n++){const k=landT[(rnd()*landT.length)|0];pc.push([k%W,(k/W)|0])}
 const lm=new THREE.InstancedMesh(new THREE.BoxGeometry(T,G+0.4,T),new THREE.MeshPhongMaterial({color:'#fff',shininess:0,specular:'#000'}),landT.length);lm.receiveShadow=true;
 landT.forEach((k,n)=>{const i=k%W,j=(k/W)|0;dum.position.set(wx(i),(G-0.4)/2,wx(j));dum.updateMatrix();lm.setMatrixAt(n,dum.matrix);
  const edge=!(land[idx(i+1,j)]&&land[idx(i-1,j)]&&land[idx(i,j+1)]&&land[idx(i,j-1)]);
  let c=TH.sand;if(road[k])c=TH.road;else if(edge)c=TH.edge;else if(pc.some(([a,b])=>(a-i)**2+(b-j)**2<7+((i*7+j*3)%5)))c=TH.patch;
  lm.setColorAt(n,col.set(c).multiplyScalar(road[k]?.96+rnd()*.06:.94+rnd()*.09))});world.add(lm);
 const deco=[];
 brT.forEach(k=>{const i=k%W,j=(k/W)|0,x=wx(i),z=wx(j);dum.rotation.set(0,0,0);dum.scale.set(1,1,1);dum.position.set(x,G-.16,z);dum.updateMatrix();deco.push({k:'pk',geo:TG.plank,m:dum.matrix.clone(),c:(i+j)%2?'#8a6a44':'#7a5c3a'});
  for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){if(land[idx(i+a,j+b)])continue;const ex=x+a*.92,ez=z+b*.92;dum.position.set(ex,G+.35,ez);dum.updateMatrix();deco.push({k:'po',geo:TG.post,m:dum.matrix.clone(),c:'#5a4028'});
   dum.position.set(ex,G+.62,ez);dum.rotation.set(0,a?Math.PI/2:0,0);dum.scale.set(T,1,1);dum.updateMatrix();deco.push({k:'ra',geo:TG.rail,m:dum.matrix.clone(),c:'#6a4a30'});dum.rotation.set(0,0,0);dum.scale.set(1,1,1);
   if((i+j)%2===0){dum.position.set(ex,-.5,ez);dum.updateMatrix();deco.push({k:'pi',geo:TG.pier,m:dum.matrix.clone(),c:'#4a3524'})}}});
 const occ=MD.occ,[bci,bcj]=MD.bc,[rci,rcj]=MD.rc;
 const freeTile=minB=>{for(let t=0;t<300;t++){const k=landT[(rnd()*landT.length)|0],i=k%W,j=(k/W)|0;if(occ[k])continue;if((i-bci)**2+(j-bcj)**2<minB||(i-rci)**2+(j-rcj)**2<minB)continue;occ[k]=1;return[i,j]}return null};
 const trees=[],tk=[].concat(TH.tree);for(let p=0;p<(TH.nt||150)*W*H/9216;p++){const t=freeTile(40);if(!t)break;plantTree(tk[(rnd()*tk.length)|0],wx(t[0])+(rnd()-.5)*1.2,wx(t[1])+(rnd()-.5)*1.2,trees)}
 for(let b=0;b<100;b++){const t=freeTile(30);if(!t)break;dum.position.set(wx(t[0])+(rnd()-.5),G+.3,wx(t[1])+(rnd()-.5));dum.rotation.set(rnd(),rnd()*6,0);const s=.6+rnd()*.7;dum.scale.set(s,s*.7,s);dum.updateMatrix();trees.push({k:'bu',geo:TG.rock,m:dum.matrix.clone(),c:TH.bush})}
 instAll(trees,true);instAll(deco,true);
 MD.freeTile=freeTile;MD.landT=landT;
 liftG=makeLift(LIFT.x,LIFT.z,false);liftH=makeLift(HPAD.x,HPAD.z,true);if(MD.pvp){makeLift(MD.LIFT2.x,MD.LIFT2.z,false);makeLift(MD.HPAD2.x,MD.HPAD2.z,true)}
 structs=[];MD.specs.forEach(buildStruct);
 if(MD.blocks.length){const parts=[],PAL=['#8d877b','#7a7468','#9a948a','#6f6a60'];
  const P_=(k,c,x,y,z,sx,sy,sz,ry=0,rx=0)=>{dum.position.set(x,y,z);dum.rotation.set(rx,ry,0);dum.scale.set(sx,sy,sz);dum.updateMatrix();parts.push({k,geo:TG.box,m:dum.matrix.clone(),c})};
  for(const b of MD.blocks){const cx=wx(b.i)+(b.w-1)*T/2,cz=wx(b.j)+(b.h-1)*T/2,W_=b.w*T-.4,D_=b.h*T-.4;
   if(b.kind==='rub'){for(let n=0;n<12;n++){const s=.6+rnd()*1.2;P_('cb',rnd()<.5?'#6e6a60':'#5d5950',cx+(rnd()-.5)*W_*.8,G+s*.3,cz+(rnd()-.5)*D_*.8,s*1.3,s*.75,s,rnd()*3,(rnd()-.5)*.5)}
    for(let n=0;n<3;n++)P_('rb','#3a2e26',cx+(rnd()-.5)*W_*.6,G+1,cz+(rnd()-.5)*D_*.6,.07,1.6,.07,rnd()*3,(rnd()-.5)*1.2);continue}
   const c=PAL[(rnd()*4)|0],h=2.2+b.ht*1.1;P_('cb',c,cx,G+h/2,cz,W_,h,D_);
   for(let n=0;n<3;n++){const sw=W_*(.25+rnd()*.35),sd=D_*(.25+rnd()*.35),sh=.4+rnd()*1.0;P_('cb',c,cx+(rnd()-.5)*(W_-sw),G+h+sh/2,cz+(rnd()-.5)*(D_-sd),sw,sh,sd)}
   if(rnd()<.6)P_('cb','#a9a397',cx+(rnd()-.5)*W_*.3,G+h*(.4+rnd()*.4),cz+(rnd()<.5?1:-1)*(D_/2+.25),W_*.6,.15,.6);
   for(let y=1.2;y<h-.5;y+=1.3)for(const s of[-1,1])for(const o of[-.3,0,.3]){if(rnd()<.15)continue;P_('cw','#1d1c1a',cx+o*W_,G+y,cz+s*(D_/2+.02),.55,.62,.06);P_('cw','#1d1c1a',cx+s*(W_/2+.02),G+y,cz+o*D_,.06,.62,.55)}
   for(let n=0;n<3;n++)P_('rb','#3a2e26',cx+(rnd()-.5)*W_*.8,G+h+.6,cz+(rnd()-.5)*D_*.8,.06,1.2,.06,0,(rnd()-.5)*.6)}
  instAll(parts,true)}
 else if(TH.ruins){let n=0;const nr=34*W*H/9216;for(let t=0;t<900&&n<nr;t++){const k=landT[(rnd()*landT.length)|0],i=k%W,j=(k/W)|0;let ok=(i-bci)**2+(j-bcj)**2>70&&(i-rci)**2+(j-rcj)**2>160;
  for(let b=-1;b<=1&&ok;b++)for(let a=-1;a<=1;a++)if(!inG(i+a,j+b)||occ[idx(i+a,j+b)]||!land[idx(i+a,j+b)]){ok=false;break}
  if(!ok)continue;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)occ[idx(i+a,j+b)]=1;buildStruct({type:'ruin',team:'none',i,j,rot:rnd()<.5});n++}}
 if(TH.space){const n=1400,pos=new Float32Array(n*3);for(let i=0;i<n;i++){const u=rnd(),a=rnd()*6.283,r=Math.sqrt(1-u*u);pos.set([r*Math.cos(a)*380,u*330+15,r*Math.sin(a)*380],i*3)}
  const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.BufferAttribute(pos,3));world.add(new THREE.Points(gg,new THREE.PointsMaterial({color:'#ffffff',size:1.6,sizeAttenuation:false,fog:false})));
  const e=new THREE.Mesh(new THREE.SphereGeometry(24,28,18),new THREE.MeshLambertMaterial({color:'#3b78d8',emissive:'#10306a',fog:false}));e.position.set(-170,150,-270);world.add(e);
  const cl=new THREE.Mesh(new THREE.SphereGeometry(24.6,20,14),new THREE.MeshLambertMaterial({color:'#ffffff',transparent:true,opacity:.35,fog:false}));cl.position.copy(e.position);cl.scale.set(1,.96,1);world.add(cl)}powers=structs.filter(s=>s.type==='power');for(const s of structs)if(s.type==='sam'){let b=null,bd=1e9;for(const p of powers){if(p.team!==s.team)continue;const d=Math.hypot(p.x-s.x,p.z-s.z);if(d<bd){bd=d;b=p}}s.pw=b;
  if(b)conduit(b,s)}
 huts=structs.filter(s=>s.type==='hut');blueT=structs.filter(s=>s.team==='blue'&&s.type==='tower'&&!MD.pvp);blueS=structs.filter(s=>s.team==='blue'&&s.type!=='bunker'&&!MD.pvp);totalTargets=structs.filter(s=>s.team==='red'&&(s.type==='tower'||s.type==='sam')).length;
 patrolPts=MD.specs.filter(s=>s.team==='red'&&(s.type==='tower'||s.type==='sam')).map(s=>({x:wx(s.i),z:wx(s.j)}));
 blueFlag=makeFlag('blue',MD.blueFlag.x,MD.blueFlag.z);redFlag=makeFlag('red',0,0);redFlag.visible=false;
 scorches.length=0;soldiers.length=0;evs.length=0;crates.length=0;allies.length=0;boats.length=0;drops.length=0;clouds.length=0;player.g=null;
 if(TH.space)for(let n=0;n<34;n++){const t=freeTile(30);if(!t)break;const c=new THREE.Group(),r=1.4+rnd()*2.6;c.position.set(wx(t[0]),G+.03,wx(t[1]));
  const d=new THREE.Mesh(new THREE.CircleGeometry(1,16),M('#7d7d78'));d.rotation.x=-Math.PI/2;c.add(d);const rg=new THREE.Mesh(new THREE.RingGeometry(1,1.25,16),M('#c2c2bc'));rg.rotation.x=-Math.PI/2;rg.position.y=.01;c.add(rg);c.scale.set(r,1,r);d.receiveShadow=rg.receiveShadow=true;world.add(c)}
 drawMapTo(mbase,MD,TH,192/W)}
function makeLift(x,z,heli){const shaft=new THREE.Group();shaft.position.set(x,G,z);const D=5.5,wc='#2a2926';
 for(const[w,d,a,b]of[[4,.15,0,2],[4,.15,0,-2],[.15,4,2,0],[.15,4,-2,0]])bx(shaft,w,D,d,wc,a,-D/2,b).castShadow=false;bx(shaft,4,.1,4,'#111',0,-D,0).castShadow=false;
 for(const[a,b,w,d]of[[0,2.05,4.3,.25],[0,-2.05,4.3,.25],[2.05,0,.25,4.3],[-2.05,0,.25,4.3]])bx(shaft,w,.06,d,'#e8c020',a,.01,b).castShadow=false;
 world.add(shaft);const pad=new THREE.Group();pad.position.set(x,G,z);bx(pad,3.9,.2,3.9,'#6d6b66',0,-.1,0).castShadow=false;
 if(heli){for(const[a,b,w,d]of[[-.6,0,.3,2],[.6,0,.3,2],[0,0,1.2,.3]])bx(pad,w,.03,d,'#f2f2f2',a,.01,b).castShadow=false}
 else{for(let i=-1;i<=1;i++)bx(pad,.25,.03,.8,'#e8c020',i*1.2,.01,0).castShadow=false}
 world.add(pad);return{x,z,pad}}
function makeFlag(team,x,z){const g=new THREE.Group();g.position.set(x,G,z);cy(g,.07,.09,4.6,'#d9d9d9',0,2.3,0,6);const f=bx(g,.05,.9,1.4,TEAM[team],0,4.1,.72);g.userData.f=f;world.add(g);return g}
const beamG=new THREE.ConeGeometry(1,1,18,1,true);beamG.translate(0,-.5,0);const decG=new THREE.CircleGeometry(1,22);
const decM=new THREE.MeshBasicMaterial({color:'#fff0b8',transparent:true,opacity:.75,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,map:(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.6,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})()});
const LAMP_Y=new THREE.MeshBasicMaterial({color:'#fff6c8'}),DOWN=new V3(0,-1,0);
function makeSearch(s){s.sl=[];for(const k of[0,1]){const sx=k?.95:-.95,lp=new THREE.Mesh(BG(.42,.42,.5),LAMP_Y);lp.position.set(sx,6.98,sx);s.g.add(lp);
  bx(s.g,.3,.5,.24,'#4a3a2a',sx*.45,6.98,sx);bx(s.g,.2,.2,.2,'#e0b48a',sx*.45,7.36,sx);
  const cone=new THREE.Mesh(beamG,beamM),dec=new THREE.Mesh(decG,decM);dec.rotation.x=-Math.PI/2;cone.visible=dec.visible=false;world.add(cone,dec);
  s.sl.push({lx:s.x+sx,lz:s.z+sx,yaw:rnd()*6.28,dist:8+rnd()*6,t:0,ty:0,td:10,lock:false,cone,dec,lp})}}
const beamM=new THREE.MeshBasicMaterial({color:'#fff3c0',transparent:true,opacity:.12,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false});
const LAMP_ON=new THREE.MeshBasicMaterial({color:'#8dff6a'}),LAMP_OFF=new THREE.MeshLambertMaterial({color:'#2a2a2a'});
const headL=new THREE.SpotLight('#fff2cc',0,62,.72,.55,1);scene.add(headL,headL.target);const glowL=new THREE.PointLight('#ffe6bf',0,15,1.2);scene.add(glowL);
const SLS=[0,1,2].map(()=>{const l=new THREE.SpotLight('#fff1c4',0,34,.3,.45,1);scene.add(l,l.target);return l});
function buildStruct(sp){const g=new THREE.Group(),x=sp.wx??wx(sp.i),z=sp.wz??wx(sp.j);g.position.set(x,G,z);g.rotation.y=sp.rot?Math.PI/2:0;
  const s={type:sp.type,team:sp.team,x,z,g,alive:true,cool:rnd()*2,burst:0};
  if(sp.type==='wall'){bx(g,T,1.6,.9,'#b8b2a3',0,.8,0);bx(g,T,.2,1.05,'#d2ccbd',0,1.7,0);Object.assign(s,{r:1.05,h:1.9,hp:60})}
  else if(sp.type==='tower'){for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1]])bx(g,.28,5,.28,'#3f5a32',a*.95,2.5,b*.95);
    bx(g,2.2,.14,.14,'#3f5a32',0,2.4,.95);bx(g,2.2,.14,.14,'#3f5a32',0,2.4,-.95);bx(g,.14,.14,2.2,'#3f5a32',.95,2.4,0);bx(g,.14,.14,2.2,'#3f5a32',-.95,2.4,0);
    bx(g,2.7,.3,2.7,'#4a6838',0,5.05,0);bx(g,2.2,1.3,2.2,'#5f803f',0,5.85,0);bx(g,2.26,.22,2.26,TEAM[sp.team],0,5.6,0);bx(g,2.7,.25,2.7,'#44602f',0,6.6,0);
    const piv=new THREE.Group();piv.position.set(0,5.95,0);g.add(piv);bx(piv,.16,.16,1.6,'#2a2a2a',0,0,1.4);s.piv=piv;
    if(sp.team==='red')makeSearch(s);Object.assign(s,{r:1.4,h:7,hp:90})}
  else if(sp.type==='sam'){bx(g,2.4,.6,2.4,'#6c6b5c',0,.3,0);const piv=new THREE.Group();piv.position.y=.9;g.add(piv);bx(piv,1.9,.35,1.1,'#5a6744',0,0,0);
    for(const a of[-.5,.5]){const t=cy(piv,.26,.26,2.4,'#7d8a5a',a,.55,.2,8);t.rotation.x=Math.PI/2-.55;const tip=new THREE.Mesh(new THREE.ConeGeometry(.24,.5,8),M('#d83a2e'));tip.position.set(0,1.45,0);t.add(tip)}
    s.piv=piv;const lp=new THREE.Mesh(BG(.22,.22,.22),LAMP_ON);lp.position.set(1.05,.72,1.05);g.add(lp);s.lamp=lp;Object.assign(s,{r:1.45,h:2.6,hp:80})}
  else if(sp.type==='power'){const b=new THREE.Group();g.add(b);bx(b,2.8,1.8,2.2,'#8a8578',0,.9,-.4);bx(b,2.9,.18,2.3,'#6e6a60',0,1.88,-.4);bx(b,2.82,.22,2.22,TEAM[sp.team],0,1.45,-.4);bx(b,.7,1.1,.08,'#2f2c26',-.6,.55,.72);
    cy(b,.36,.46,2.3,'#a39d8f',.85,2.6,-.75,10);cy(b,.38,.38,.12,'#7a2a22',.85,3.7,-.75,10);for(const x of[-1,.25])for(const z of[1.1]){bx(b,.62,.7,.5,'#56604e',x,.35,z);for(const k of[-.18,.18])cy(b,.05,.07,.35,'#cfc8b8',x+k,.85,z,6)}
    bx(b,.1,3.3,.1,'#3d3d38',1.25,1.65,1.05);bx(b,.9,.08,.08,'#3d3d38',1.25,3.1,1.05);const lp=new THREE.Mesh(BG(.26,.26,.26),LAMP_ON);lp.position.set(.85,3.95,-.75);b.add(lp);s.lamp=lp;s.body=b;Object.assign(s,{r:1.9,h:2.6,hp:130})}
  else if(sp.type==='mortar'){for(let k=0;k<8;k++){const a=k*Math.PI/4;bx(g,.9,.42,.5,'#a3936a',Math.sin(a)*1.05,.21,Math.cos(a)*1.05).rotation.y=a}bx(g,1.5,.1,1.5,'#6b6650',0,.05,0);
    const piv=new THREE.Group();piv.position.y=.25;g.add(piv);bx(piv,.5,.12,.5,'#3d3d36',0,.06,0);const tb=cy(piv,.17,.2,1.5,'#3f4630',0,.75,.28,8);tb.rotation.x=.55;bx(piv,.08,.6,.08,'#2a2a26',0,.3,-.1).rotation.x=-.5;
    bx(g,.6,.08,.08,TEAM[sp.team],0,.45,1.1);s.piv=piv;s.cool=3+rnd()*4;Object.assign(s,{r:1.3,h:1.6,hp:70})}
  else if(sp.type==='hut'){bx(g,2.6,1.6,2.6,'#9a8a6a',0,.8,0);const r1=bx(g,2.9,.15,1.75,'#7a4a32',0,1.92,.64);r1.rotation.x=.55;const r2=bx(g,2.9,.15,1.75,'#7a4a32',0,1.92,-.64);r2.rotation.x=-.55;
    bx(g,.8,1.1,.08,'#3a2a1e',0,.55,1.32);bx(g,2.62,.18,2.62,TEAM.red,0,1.3,0);Object.assign(s,{r:1.5,h:2.5,hp:70})}
  else if(sp.type==='target'){cy(g,.09,.09,1.6,'#6b4a2a',0,.8,-.7,6);cy(g,.09,.09,1.6,'#6b4a2a',0,.8,.7,6);bx(g,.12,.12,1.7,'#6b4a2a',0,1.2,0);
    for(const[r,c,y]of[[.95,'#f2f2f2',.01],[.72,'#d83a2e',.03],[.48,'#f2f2f2',.05],[.24,'#d83a2e',.07]]){const d=cy(g,r,r,.06,c,-.12-y,1.75,0,20);d.rotation.z=Math.PI/2}
    Object.assign(s,{r:1.1,h:2.8,hp:40,grp:sp.grp})}
  else if(sp.type==='ruin'){const h=1.8+rnd()*3.2,c=rnd()<.5?'#8d877b':'#7a7468',wn='#2a2824';bx(g,2.6,h,2.6,c,0,h/2,0);bx(g,1.2,.8,1,c,-.6,h+.4,-.7);if(rnd()<.6)bx(g,.8,1.3,.6,c,.8,h+.65,.9);
    for(let y=1;y<h-.4;y+=1.3)for(const x of[-.6,.6]){bx(g,.45,.55,.06,wn,x,y,1.31);bx(g,.06,.55,.45,wn,1.31,y,x)}
    bx(g,.7,.35,.6,'#6a655c',1.7,.17,.5).rotation.y=.4;bx(g,.5,.25,.5,'#77716a',-1.6,.12,-1).rotation.y=.9;Object.assign(s,{r:1.6,h:h+.8,hp:140})}
  else{bx(g,5,2.2,4,'#7d7a68',0,1.1,0);bx(g,5.4,.3,4.4,'#5f5c4a',0,2.35,0);bx(g,2,1.6,.1,'#2b2a24',0,.8,2.02);bx(g,5.02,.3,4.02,TEAM[sp.team],0,1.8,0);Object.assign(s,{r:2.8,h:2.6,hp:Infinity})}
  s.max=s.hp;world.add(g);structs.push(s)}

