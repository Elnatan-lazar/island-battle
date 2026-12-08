// Friendly commandos and base guards
/* ================= FRIENDLY COMMANDOS ================= */
const allies=[],ROLES=['rifle','mg','rocket','eng'];
const ROLE={rifle:{range:15},mg:{range:13},rocket:{range:19},eng:{range:12}};
const VIS=()=>(1-.3*NIGHT)*(WX?.75:1);
// true when a live smoke cloud lies on the line between two points
function smokeBlocks(ax,az,bx,bz){const dx=bx-ax,dz=bz-az,L2=dx*dx+dz*dz||1;for(const c of clouds){if(c.life<=1)continue;const t=clamp(((c.x-ax)*dx+(c.z-az)*dz)/L2,0,1),px=ax+dx*t-c.x,pz=az+dz*t-c.z;if(px*px+pz*pz<c.r*c.r*.85)return true}return false}
function foeTarget(x,z,range,airOK){let best=null,bd=range;
 const pa=VEH[player.type].air;if(active()&&!playerHidden()&&nightSees(x,z)&&(airOK||!pa)&&(pa||!smokeBlocks(x,z,player.x,player.z))){const d=Math.hypot(player.x-x,player.z-z);if(d<bd){bd=d*(carrying&&!NET.on?FLAGOPS.prio[flagDi()]:1);best={x:player.x,y:player.y+1,z:player.z,a:null,pl:true}}}// the flag carrier comes first
 for(const a of allies){if(!a.alive||a.state!=='ground'||hiddenAt(a.x,a.z))continue;const d=Math.hypot(a.x-x,a.z-z);if(d<bd*.9&&!smokeBlocks(x,z,a.x,a.z)){bd=d;best={x:a.x,y:G+1,z:a.z,a}}}
 for(const s of blueS){if(!s.alive)continue;const d=Math.hypot(s.x-x,s.z-z)-1;if(d<bd*.95){bd=d;best={x:s.x,y:s.type==='tower'?G+4.5:G+1,z:s.z,a:null,st:s}}}return best}
function spawnAlly(role,x,z,y,state){const{g,L}=trooper('blue',role);g.position.set(x,y,z);world.add(g);const an=rnd()*6.28,r=1.5+rnd()*2.5;
 allies.push({g,L,role,x,z,y,h:player.h,hp:20,cool:.5+rnd(),alive:true,state,dieT:0,walk:0,burst:0,off:{x:Math.sin(an)*r,z:Math.cos(an)*r},hx:x,hz:z,tx:x,tz:z,wt:0})}
function hurtAlly(a,d){if(!a.alive)return;a.hp-=d;if(a.hp<=0)killAlly(a)}
function killAlly(a,crushed){if(!a.alive)return;a.alive=false;a.g.rotation.x=-Math.PI/2;a.g.position.y=G+.18;for(let i=0;i<6;i++)emit(PM.dust,new V3(a.x,G+.4,a.z),rv(1.5).add(new V3(0,1,0)),.8,.35,0,1);
 sfx.thud(crushed);if(crushed)toast(TT('קומנדו נדרס!'))}
function allyFire(a,tg,d){const o=new V3(a.x,G+1.15,a.z),dir=new V3(tg.x,tg.y,tg.z).sub(o).normalize().add(rv(.1)).normalize(),pd=Math.hypot(player.x-a.x,player.z-a.z);o.addScaledVector(dir,.5);
 if(a.role==='rifle'){a.cool=1.5+rnd()*.5;shoot({geo:'tracer',mat:PJM.ptr,pos:o,vel:dir.multiplyScalar(40),life:.55,dmg:1.6,from:'a'});sfx.rifle(pd)}
 else if(a.role==='mg'){if(a.burst>0){a.burst--;a.cool=.11;shoot({geo:'tracer',mat:PJM.ptr,pos:o,vel:dir.add(rv(.04)).normalize().multiplyScalar(40),life:.5,dmg:.7,from:'a'});sfx.emg(pd)}else{a.burst=5;a.cool=3}}
 else if(a.role==='rocket'){a.cool=8+rnd()*2;o.y+=.3;shoot({geo:'rocket',mat:PJM.rocket,pos:o,vel:dir.multiplyScalar(24),life:1.3,dmg:14,splash:1.5,size:1,from:'a'});sfx.launch(pd+8)}
 else{a.cool=7+rnd()*2;const t=.9,vh=Math.min(d,14)/t;shoot({geo:'gren',mat:PJM.gren,pos:new V3(a.x,G+1.5,a.z),vel:new V3((tg.x-a.x)/d*vh,8,(tg.z-a.z)/d*vh),grav:16,life:4,dmg:10,splash:2,size:1,from:'a'});sfx.pop()}}
let guardT=0;
function spawnGuards(n){const[bi,bj]=MD.bc;for(let k=0;k<n;k++){for(let t=0;t<30;t++){const x=wx(bi+(rnd()-.3)*16),z=wx(bj+(rnd()-.3)*16);if(!isLand(x,z)||blocked(x,z,.6))continue;
  spawnAlly(ROLES[k%4],x,z,G,'ground');const a=allies[allies.length-1];a.guard={x,z};break}}}
function wanderPt(a,r=7){for(let t=0;t<25;t++){const x=a.x+(rnd()-.5)*2*r,z=a.z+(rnd()-.5)*2*r;if(walkable(x,z)&&!structs.some(s=>s.alive&&(s.x-x)**2+(s.z-z)**2<(s.r+.6)**2))return{x,z}}return{x:a.hx,z:a.hz}}
function updateAllies(dt){
 if(isCTF()&&started){guardT-=dt;if(guardT<=0){guardT=50;const g=allies.filter(a=>a.alive&&a.guard).length;if(g<4)spawnGuards(Math.min(2,6-g))}}
 for(let n=allies.length-1;n>=0;n--){const a=allies[n];
  if(!a.alive){a.dieT+=dt;if(a.dieT>3)a.g.position.y-=dt*.4;if(a.dieT>5){world.remove(a.g);allies.splice(n,1)}continue}
  if(a.state==='rope'){a.y=Math.max(G,a.y-dt*3.2);a.g.position.set(a.x,a.y,a.z);a.L[0].rotation.x=-.5;a.L[1].rotation.x=.3;if(a.y<=G)a.state='ground';continue}
  const R=ROLE[a.role];a.cool-=dt;let tg=null,td=R.range+6;
  for(const s of soldiers){if(!s.alive)continue;const d=Math.hypot(s.x-a.x,s.z-a.z);if(d<td){td=d;tg={x:s.x,y:G+.9,z:s.z}}}
  for(const e of evs){if(!e.alive)continue;const d=Math.hypot(e.x-a.x,e.z-a.z)-(a.role==='rocket'?6:0);if(d<td){td=d;tg={x:e.x,y:e.y+1,z:e.z}}}
  for(const s of structs){if(!s.alive||s.team!=='red'||s.type==='bunker'||s.type==='wall')continue;const d=Math.hypot(s.x-a.x,s.z-a.z)-s.r-(a.role==='rocket'?3:0);if(d<td){td=d;tg={x:s.x,y:G+Math.min(2.5,s.h*.5),z:s.z}}}
  let mx=0,mz=0,goal=null,inR=false;a.noCh=(a.noCh||0)-dt;if(a.guard&&tg&&Math.hypot(tg.x-a.guard.x,tg.z-a.guard.z)>24)tg=null;
  if(a.detT>0){a.detT-=dt;goal=a.det}
  if(tg){const dx=tg.x-a.x,dz=tg.z-a.z,d=Math.hypot(dx,dz);a.h=Math.atan2(dx,dz);if(td>R.range){if(!goal&&a.noCh<=0)goal={x:tg.x,z:tg.z}}else{inR=true;if(a.cool<=0)allyFire(a,tg,d)}}
  if(!goal&&!inR){a.wt-=dt;if(a.wt<=0){a.wt=3;a.skip=a.skip||[];let ob=null,od=80;
    if(!a.guard)for(const s of structs){if(!s.alive||s.team!=='red'||!(s.type==='tower'||s.type==='sam'||s.type==='hut'||s.type==='power')||a.skip.includes(s))continue;const d=Math.hypot(s.x-a.x,s.z-a.z);if(d<od){od=d;ob=s}}
    a.ob=ob;if(ob){a.tx=ob.x+a.off.x;a.tz=ob.z+a.off.z}else if(a.guard){a.tx=a.guard.x;a.tz=a.guard.z}else{a.tx=a.hx+a.off.x;a.tz=a.hz+a.off.z}}
   if(Math.hypot(a.tx-a.x,a.tz-a.z)>1)goal={x:a.tx,z:a.tz}}
  if(goal){const ex=goal.x-a.x,ez=goal.z-a.z,el=Math.hypot(ex,ez);if(el>.3){mx=ex/el;mz=ez/el}}
  // progress check: a commando that makes no headway takes a detour, then gives up on that objective
  a.pt=(a.pt||0)+dt;if(a.pt>2){a.pt=0;const mv=Math.hypot(a.x-(a.lx??a.x+9),a.z-(a.lz??a.z));
   if(goal&&mv<.8){a.stk=(a.stk||0)+1;a.noCh=6;a.det=wanderPt(a);a.detT=2.5;if(a.stk>=2){if(a.ob){(a.skip=a.skip||[]).push(a.ob);a.ob=null}a.wt=0;a.off={x:(rnd()-.5)*5,z:(rnd()-.5)*5};a.stk=0}}else if(mv>=.8)a.stk=0;a.lx=a.x;a.lz=a.z}
  if(mx||mz){let moved=false;for(const r of[0,.8,-.8,1.6,-1.6]){const c=Math.cos(r),sn=Math.sin(r),vx=mx*c+mz*sn,vz=-mx*sn+mz*c,nx=a.x+vx*2.6*dt,nz=a.z+vz*2.6*dt;
    if(walkable(nx,nz)&&!structs.some(t=>t.alive&&(t.x-nx)**2+(t.z-nz)**2<(t.r+.3)**2)){a.x=nx;a.z=nz;if(!tg)a.h=Math.atan2(vx,vz);moved=true;break}}
   if(moved){a.walk+=dt*10;a.L[0].rotation.x=Math.sin(a.walk)*.6;a.L[1].rotation.x=-Math.sin(a.walk)*.6}else a.wt=0}
  else a.L[0].rotation.x=a.L[1].rotation.x=0;
  a.g.position.set(a.x,G,a.z);a.g.rotation.y=a.h}}

