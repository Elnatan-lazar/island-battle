// Enemy vehicles: patrol, roam, raid
/* ================= ENEMY VEHICLES ================= */
const evs=[];let evT=0;const PSTART=1;
let raidT=40,blueState='base',blueDrop=null;
const isCTF=()=>GAME.mode==='ctf'||(GAME.mission&&GAME.mission.ctf);
function raidPaths(){const bi=MD.bc[0]-2,bj=MD.bc[1]-2,A={x:wx(bi+3),z:wx(bj+2)},B={x:wx(bi)+1,z:wx(bj+6)+1},F=MD.blueFlag,R_=ROADW.slice().reverse();
 return{inP:R_.concat([A,B,F]),outP:[B,A].concat(ROADW)}}
function spawnRaider(){spawnEV('jeep');const e=evs[evs.length-1],p=raidPaths();e.raid={path:p.inP,out:p.outP,i:1,phase:'in'};e.hp=70;toast("ג'יפ אויב יצא לגנוב את הדגל שלך!");sfx.alarm()}
function spawnEV(type){const m=buildVeh(type,'red'),p=ROADW[ROADW.length-1],S=VEH[type];
 evs.push({type,g:m.g,P:m.P,x:p.x+(rnd()-.5)*2,z:p.z+(rnd()-.5)*2,hd:Math.PI,v:0,tYaw:Math.PI,hp:type==='tank'?160:60,alive:true,wi:ROADW.length-2,dir:-1,cool:2,stuck:0,r:S.r,h:2,shots:0})}
function blockedE(x,z,e){const r=e.r,k=r*.7;for(const[a,b]of[[r,0],[-r,0],[0,r],[0,-r],[k,k],[-k,k],[k,-k],[-k,-k]])if(!walkable(x+a,z+b))return true;
 for(const s of structs)if(s.alive&&(s.x-x)**2+(s.z-z)**2<(s.r+r*.8)**2)return true;
 for(const o of evs){if(o===e||!o.alive)continue;const nd=(o.x-x)**2+(o.z-z)**2;if(nd<(o.r+r)**2&&nd<=(o.x-e.x)**2+(o.z-e.z)**2)return true}
 if(active()&&!VEH[player.type].air&&(player.x-x)**2+(player.z-z)**2<(VEH[player.type].r+r)**2)return true;return false}
function roamPt(e){const[bi,bj]=MD.bc,L=MD.landT;for(let t=0;t<40;t++){const k=L[(rnd()*L.length)|0],i=k%W,j=(k/W)|0,x=wx(i),z=wx(j);
  if(Math.hypot(x-e.x,z-e.z)>34||(i-bi)**2+(j-bj)**2<18*18||MD.padT[k])continue;if(!blockedE(x,z,e))return{x,z}}const w=ROADW[(rnd()*ROADW.length)|0];return{x:w.x,z:w.z}}
function hurtEV(e,d){if(!e.alive)return;e.hp-=d;if(e.hp<=0){e.alive=false;if(e.flag){e.flag=false;blueState='dropped';blueDrop={x:e.x,z:e.z,t:25};toast('הגנב הושמד! גע בדגל הכחול כדי להחזיר אותו')}world.remove(e.g);vkills++;explode(new V3(e.x,G+1,e.z),2.2);rubble(e.x,e.z,7);toast((e.type==='tank'?'טנק':"ג'יפ")+' אויב הושמד')}}
function updateEVs(dt){const air=VEH[player.type].air;
 evT-=dt;if(evT<=0){evT=45;const al=evs.filter(e=>e.alive&&!e.raid).length;if(al<D.ev.length)spawnEV(D.ev[al])}
 if(isCTF()){raidT-=dt;if(raidT<=0){raidT=[60,48,36][DIFF.indexOf(D)]||48;if(blueState==='base'&&!evs.some(e=>e.alive&&e.raid))spawnRaider()}}
 for(const e of evs){if(!e.alive)continue;const S=VEH[e.type],dx=player.x-e.x,dz=player.z-e.z,d=Math.hypot(dx,dz);
  const tg=foeTarget(e.x,e.z,(e.type==='tank'?22:18)*VIS(),e.type==='jeep'),engage=!!tg;let tx,tz,spd;
  if(e.raid){const R_=e.raid,w=R_.path[R_.i];tx=w.x;tz=w.z;spd=S.speed*(e.flag?.6:.7);
   if(Math.hypot(tx-e.x,tz-e.z)<(R_.i===R_.path.length-1&&R_.phase==='in'?2.2:2.8)){R_.i++;
    if(R_.i>=R_.path.length){if(R_.phase==='in'){if(blueState==='base'){blueState='taken';e.flag=true;toast('האויב גנב את הדגל שלך! עצור אותו!');sfx.alarm()}R_.phase='out';R_.path=R_.out;R_.i=0}
     else{if(e.flag){endGame(false,'flag');return}R_.phase='in';R_.path=raidPaths().inP;R_.i=1}}}}
  else if(engage){tx=tg.x;tz=tg.z;const td=Math.hypot(tx-e.x,tz-e.z);spd=!tg.pl?S.speed*.75:td>(e.type==='tank'?14:9)?S.speed*.6:0}
  else{e.modeT=(e.modeT??8+rnd()*12)-dt;if(e.modeT<=0){e.roam=!e.roam;e.modeT=e.roam?30+rnd()*30:15+rnd()*20;e.rt=null;if(!e.roam){let bi=0,bd=1e9;ROADW.forEach((w,i)=>{const d=Math.hypot(w.x-e.x,w.z-e.z);if(d<bd&&i>=PSTART){bd=d;bi=i}});e.wi=bi}}
   if(e.roam){e.rtT=(e.rtT||0)-dt;if(!e.rt||e.rtT<=0||Math.hypot(e.rt.x-e.x,e.rt.z-e.z)<3){e.rt=roamPt(e);e.rtT=22}tx=e.rt.x;tz=e.rt.z;spd=S.speed*.5}
   else{const w=ROADW[e.wi];tx=w.x;tz=w.z;spd=S.speed*.6;if(Math.hypot(tx-e.x,tz-e.z)<2.5){e.wi+=e.dir;if(e.wi>=ROADW.length){e.wi=ROADW.length-2;e.dir=-1}if(e.wi<PSTART){e.wi=PSTART+1;e.dir=1}}}}
  const df=wrap(Math.atan2(tx-e.x,tz-e.z)-e.hd);e.hd=wrap(e.hd+clamp(df,-S.turn*dt,S.turn*dt));
  e.v+=clamp(spd*Math.max(0,Math.cos(df))-e.v,-S.acc*dt,S.acc*dt);
  const nx=e.x+Math.sin(e.hd)*e.v*dt,nz=e.z+Math.cos(e.hd)*e.v*dt;
  if(!blockedE(nx,nz,e)){e.x=nx;e.z=nz;e.stuck=0}else{e.v=0;e.stuck+=dt;if(e.stuck>1.2){e.hd+=1.3;e.stuck=0;if(e.rt)e.rtT-=6}}
  for(const a of allies)if(a.alive&&a.state==='ground'&&Math.abs(e.v)>1&&(a.x-e.x)**2+(a.z-e.z)**2<(e.r+.45)**2)killAlly(a,true);
  if(e.P.turret){const wt=engage?Math.atan2(tg.x-e.x,tg.z-e.z):e.hd;e.tYaw=wrap(e.tYaw+clamp(wrap(wt-e.tYaw),-2*dt,2*dt));e.P.turret.rotation.y=wrap(e.tYaw-e.hd)}
  e.cool-=dt*D.rate;
  if(engage&&e.cool<=0){const tdx=tg.x-e.x,tdz=tg.z-e.z;if(e.type==='tank'){if(Math.abs(wrap(Math.atan2(tdx,tdz)-e.tYaw))<.15){e.cool=2.8;const y=e.tYaw+(rnd()-.5)*.05*D.acc,dv=new V3(Math.sin(y),0,Math.cos(y)),o=new V3(e.x,G+1.25,e.z).addScaledVector(dv,2.9);
     if(tg.pl&&air)dv.y=(player.y+1-o.y)/Math.max(1,d);shoot({geo:'shell',mat:PJM.shell,pos:o,vel:dv.normalize().multiplyScalar(30),life:1,dmg:22*D.dmg,size:1,from:'e'});for(let i=0;i<4;i++)emit(PM.fire,o,rv(2),.18,.4);sfx.ecannon(d)}}
   else{e.shots++;e.cool=e.shots%6===0?1.6:.22;const o=new V3(e.x,G+1.5,e.z),dir=new V3(tg.x,tg.y,tg.z).sub(o).normalize().add(rv(.06*D.acc)).normalize();o.addScaledVector(dir,1.2);
    shoot({geo:'tracer',mat:PJM.etr,pos:o,vel:dir.multiplyScalar(40),life:.6,dmg:2*D.dmg,from:'e'});sfx.emg(d)}}
  e.g.position.set(e.x,G,e.z);e.g.rotation.y=e.hd;if(e.P.hl)e.P.hl.visible=NIGHT>.3;if(Math.abs(e.v)>3&&rnd()<dt*8)emit(PM.dust,new V3(e.x,G+.3,e.z),new V3(0,.6,0),.7,.4,0,1)}}

