// Enemy vehicles: patrol, roam, raid
/* ================= ENEMY VEHICLES ================= */
const evs=[];let evT=0;const PSTART=1;
let raidT=40,blueState='base',blueDrop=null;
// the enemy's fleet: one of each vehicle, like the player's (DIFF[].fl). A destroyed one is gone, except on hard,
// where it comes back after 2 minutes (the jeep after 1), or with endless respawn (GAME.regenOn), with the shorter times of RT
const EVS={tank:{hp:160,rng:22},apc:{hp:110,rng:19},jeep:{hp:60,rng:18},heli:{hp:90,rng:24}},RT={jeep:20,apc:35,heli:45,tank:60};
let efleet=[];
function initFleet(){efleet=(D.fl||[]).map((type,i)=>({type,st:'ready',t:i===0?0:12+i*28,e:null}))}
const fixTime=t=>GAME.regenOn?RT[t]:t==='jeep'?60:120,enemyFix=()=>GAME.regenOn||DIFF.indexOf(D)===2;
const isCTF=()=>GAME.mode==='ctf'||(GAME.mission&&GAME.mission.ctf);
function raidPaths(){const bi=MD.bc[0]-2,bj=MD.bc[1]-2,A={x:wx(bi+3),z:wx(bj+2)},B={x:wx(bi)+1,z:wx(bj+6)+1},F=MD.blueFlag,R_=ROADW.slice().reverse();
 return{inP:R_.concat([A,B,F]),outP:[B,A].concat(ROADW)}}
function spawnRaider(slot){spawnEV('jeep',slot);const e=evs[evs.length-1],p=raidPaths();e.raid={path:p.inP,out:p.outP,i:1,phase:'in'};e.hp=70;toast(TT("ג'יפ אויב יצא לגנוב את הדגל שלך!"));sfx.alarm()}
function spawnEV(type,slot){const m=buildVeh(type,'red'),p=ROADW[ROADW.length-1],S=VEH[type],air=!!S.air;if(air)setFold(m.P,0);
 const e={type,g:m.g,P:m.P,x:p.x+(rnd()-.5)*2,z:p.z+(rnd()-.5)*2,y:G,air,hd:Math.PI,v:0,tYaw:Math.PI,hp:EVS[type].hp,alive:true,wi:ROADW.length-2,dir:-1,cool:2,rcool:4,stuck:0,r:S.r,h:2,shots:0,slot,pos:new V3(),life:1};
 evs.push(e);if(slot){slot.st='out';slot.e=e}return e}
const evName=t=>({tank:TT('טנק'),apc:TT('נגמ"ש'),jeep:TT("ג'יפ"),heli:TT('מסוק')})[t];
function blockedE(x,z,e){const r=e.r,k=r*.7;for(const[a,b]of[[r,0],[-r,0],[0,r],[0,-r],[k,k],[-k,k],[k,-k],[-k,-k]])if(!walkable(x+a,z+b))return true;
 for(const s of structs)if(s.alive&&(s.x-x)**2+(s.z-z)**2<(s.r+r*.8)**2)return true;
 for(const o of evs){if(o===e||!o.alive||o.air)continue;const nd=(o.x-x)**2+(o.z-z)**2;if(nd<(o.r+r)**2&&nd<=(o.x-e.x)**2+(o.z-e.z)**2)return true}
 if(active()&&!VEH[player.type].air&&(player.x-x)**2+(player.z-z)**2<(VEH[player.type].r+r)**2)return true;return false}
function roamPt(e){const[bi,bj]=MD.bc,L=MD.landT;for(let t=0;t<40;t++){const k=L[(rnd()*L.length)|0],i=k%W,j=(k/W)|0,x=wx(i),z=wx(j);
  if(Math.hypot(x-e.x,z-e.z)>34||(i-bi)**2+(j-bj)**2<18*18||MD.padT[k])continue;if(!blockedE(x,z,e))return{x,z}}const w=ROADW[(rnd()*ROADW.length)|0];return{x:w.x,z:w.z}}
function hurtEV(e,d){if(!e.alive)return;e.hp-=d;if(e.hp<=0){e.alive=false;if(e.flag){e.flag=false;blueState='dropped';blueDrop={x:e.x,z:e.z,t:25};toast(TT('הגנב הושמד! גע בדגל הכחול כדי להחזיר אותו'))}world.remove(e.g);e.life=0;vkills++;explode(new V3(e.x,e.y+1,e.z),2.2);rubble(e.x,e.z,7);
  const sl=e.slot;let left='';if(sl){if(enemyFix()){sl.st='fix';sl.t=fixTime(e.type)}else{sl.st='dead';left=TT(' · לאויב נשארו {0} כלים',efleet.filter(f=>f.st!=='dead').length)}}
  toast(TT('{0} אויב הושמד',evName(e.type))+left)}}
function updateEVs(dt){const air=VEH[player.type].air,ctf=isCTF();
 for(const f of efleet){if(f.st==='fix'){f.t-=dt;if(f.t<=0){f.st='ready';f.t=3;toast(TT('האויב תיקן {0} – הוא חוזר לקרב',evName(f.type)))}}
  else if(f.st==='ready'&&!(ctf&&f.type==='jeep')){f.t-=dt;if(f.t<=0)spawnEV(f.type,f)}}
 // in two-flag games the enemy's jeeps wait in its bunker for raids on the blue flag
 if(ctf){raidT-=dt;if(raidT<=0){raidT=[60,48,36][DIFF.indexOf(D)]||48;const j=efleet.find(f=>f.st==='ready'&&f.type==='jeep');if(blueState==='base'&&j&&!evs.some(e=>e.alive&&e.raid))spawnRaider(j)}}
 for(const e of evs){if(!e.alive)continue;const S=VEH[e.type],dx=player.x-e.x,dz=player.z-e.z,d=Math.hypot(dx,dz);
  const tg=foeTarget(e.x,e.z,EVS[e.type].rng*VIS(),e.type!=='tank'),engage=!!tg;let tx,tz,spd;
  if(e.raid){const R_=e.raid,w=R_.path[R_.i];tx=w.x;tz=w.z;spd=S.speed*(e.flag?[.5,.6,.65][flagDi()]:.7);
   if(Math.hypot(tx-e.x,tz-e.z)<(R_.i===R_.path.length-1&&R_.phase==='in'?2.2:2.8)){R_.i++;
    if(R_.i>=R_.path.length){if(R_.phase==='in'){if(blueState==='base'){blueState='taken';e.flag=true;toast(TT('האויב גנב את הדגל שלך! עצור אותו!'));sfx.alarm()}R_.phase='out';R_.path=R_.out;R_.i=0}
     else{if(e.flag){endGame(false,'flag');return}R_.phase='in';R_.path=raidPaths().inP;R_.i=1}}}}
  else if(engage&&e.air){const a=Math.atan2(e.x-tg.x,e.z-tg.z)+.5;tx=tg.x+Math.sin(a)*12;tz=tg.z+Math.cos(a)*12;spd=S.speed*.5}
  else if(engage){tx=tg.x;tz=tg.z;const td=Math.hypot(tx-e.x,tz-e.z);spd=!tg.pl?S.speed*.75:td>(e.type==='tank'?14:9)?S.speed*.6:0}
  else if(e.hunt>0&&active()&&!playerHidden()){e.hunt-=dt;tx=player.x;tz=player.z;spd=S.speed*(e.air?.8:.7)}// sent after the player (modes/flagops.js)
  else{e.modeT=(e.modeT??8+rnd()*12)-dt;if(e.modeT<=0){e.roam=!e.roam;e.modeT=e.roam?30+rnd()*30:15+rnd()*20;e.rt=null;if(!e.roam){let bi=0,bd=1e9;ROADW.forEach((w,i)=>{const d=Math.hypot(w.x-e.x,w.z-e.z);if(d<bd&&i>=PSTART){bd=d;bi=i}});e.wi=bi}}
   if(e.roam){e.rtT=(e.rtT||0)-dt;if(!e.rt||e.rtT<=0||Math.hypot(e.rt.x-e.x,e.rt.z-e.z)<3){e.rt=roamPt(e);e.rtT=22}tx=e.rt.x;tz=e.rt.z;spd=S.speed*.5}
   else{const w=ROADW[e.wi];tx=w.x;tz=w.z;spd=S.speed*.6;if(Math.hypot(tx-e.x,tz-e.z)<2.5){e.wi+=e.dir;if(e.wi>=ROADW.length){e.wi=ROADW.length-2;e.dir=-1}if(e.wi<PSTART){e.wi=PSTART+1;e.dir=1}}}}
  const df=wrap(Math.atan2(tx-e.x,tz-e.z)-e.hd);e.hd=wrap(e.hd+clamp(df,-S.turn*dt,S.turn*dt));
  e.v+=clamp(spd*Math.max(0,Math.cos(df))-e.v,-S.acc*dt,S.acc*dt);
  const nx=e.x+Math.sin(e.hd)*e.v*dt,nz=e.z+Math.cos(e.hd)*e.v*dt;
  if(e.air){const lim=W*T/2-6;e.x=clamp(nx,-lim,lim);e.z=clamp(nz,-lim,lim);e.y+=(G+5.5-e.y)*Math.min(1,dt*.8);e.P.rotor.rotation.y+=dt*25;if(e.P.trot)e.P.trot.rotation.x+=dt*30}
  else if(!blockedE(nx,nz,e)){e.x=nx;e.z=nz;e.stuck=0}else{e.v=0;e.stuck+=dt;if(e.stuck>1.2){e.hd+=1.3;e.stuck=0;if(e.rt)e.rtT-=6}}
  for(const a of allies)if(!e.air&&a.alive&&a.state==='ground'&&Math.abs(e.v)>1&&(a.x-e.x)**2+(a.z-e.z)**2<(e.r+.45)**2)killAlly(a,true);
  if(e.P.turret){const wt=engage?Math.atan2(tg.x-e.x,tg.z-e.z):e.hd;e.tYaw=wrap(e.tYaw+clamp(wrap(wt-e.tYaw),-2*dt,2*dt));e.P.turret.rotation.y=wrap(e.tYaw-e.hd)}
  e.cool-=dt*D.rate;
  if(engage&&e.cool<=0){const tdx=tg.x-e.x,tdz=tg.z-e.z;if(e.type==='tank'){if(Math.abs(wrap(Math.atan2(tdx,tdz)-e.tYaw))<.15){e.cool=2.8;const y=e.tYaw+(rnd()-.5)*.05*D.acc,dv=new V3(Math.sin(y),0,Math.cos(y)),o=new V3(e.x,G+1.25,e.z).addScaledVector(dv,2.9);
     if(tg.pl&&air)dv.y=(player.y+1-o.y)/Math.max(1,d);shoot({geo:'shell',mat:PJM.shell,pos:o,vel:dv.normalize().multiplyScalar(30),life:1,dmg:22*D.dmg,size:1,from:'e'});for(let i=0;i<4;i++)emit(PM.fire,o,rv(2),.18,.4);sfx.ecannon(d)}}
   else{if(e.air){e.rcool-=dt;if(e.rcool<=0){e.rcool=6+rnd()*2;for(const sd of[-1,1]){const o=new V3(e.x+Math.cos(e.hd)*sd,e.y+.6,e.z-Math.sin(e.hd)*sd),dir=new V3(tg.x,tg.y,tg.z).sub(o).normalize().add(rv(.05*D.acc)).normalize();
     shoot({geo:'rocket',mat:PJM.rocket,pos:o,vel:dir.multiplyScalar(26),life:1.6,dmg:12*D.dmg,size:1,from:'e'})}sfx.launch(d)}}
    e.shots++;e.cool=e.shots%6===0?1.6:e.type==='apc'?.16:.22;const o=new V3(e.x,(e.air?e.y-.2:G+1.5),e.z),dir=new V3(tg.x,tg.y,tg.z).sub(o).normalize().add(rv(.06*D.acc)).normalize();o.addScaledVector(dir,1.2);
    shoot({geo:'tracer',mat:PJM.etr,pos:o,vel:dir.multiplyScalar(40),life:e.air?.9:.6,dmg:(e.type==='apc'?2.6:2)*D.dmg,from:'e'});sfx.emg(d)}}
  e.g.position.set(e.x,e.y,e.z);e.g.rotation.y=e.hd;e.pos.set(e.x,e.y+1,e.z);if(e.air){e.g.rotation.x=clamp(e.v/S.speed,0,1)*.2}if(e.P.hl)e.P.hl.visible=NIGHT>.3;if(!e.air&&Math.abs(e.v)>3&&rnd()<dt*8)emit(PM.dust,new V3(e.x,G+.3,e.z),new V3(0,.6,0),.7,.4,0,1)}}

