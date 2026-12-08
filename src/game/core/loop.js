// Player physics and the main game loop
/* ================= LOOP ================= */
let started=false,time=0,camSnap=true;const camPos=new V3(),camLook=new V3();
function update(dt){
 let thr=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),turn=(keys.KeyA||keys.ArrowLeft?1:0)-(keys.KeyD||keys.ArrowRight?1:0);
 const fireHeld=keys.Space||mdown||tfire,secHeld=keys.KeyT||tsec;
 if(keys.KeyQ)camTurn(1.6*dt,0);if(keys.KeyR)camTurn(-1.6*dt,0);if(keys.KeyZ)camTurn(0,-dt);if(keys.KeyX)camTurn(0,dt);
 const jm=Math.hypot(joy.x,joy.y);
 if(jm>.15){if(camMode===0){const y=camCfg[0].yaw,wxd=joy.x*Math.cos(y)+joy.y*Math.sin(y),wzd=-joy.x*Math.sin(y)+joy.y*Math.cos(y),th=Math.atan2(wxd,wzd),df=wrap(th-player.h);turn=clamp(df*2.5,-1,1);thr=jm*Math.max(0,Math.cos(df))}else{turn=-joy.x;thr=-joy.y}}
 if(active()){const S=VEH[player.type];const ts=player.type==='jeep'?Math.min(1,Math.abs(player.v)/5+.3):1;
  if(player.deploy||(S.air&&player.rs<.7)){thr=0;turn=0}player.turnIn+=(turn-player.turnIn)*Math.min(1,dt*6);
  const tb=(player.turbo>0?1.6:1)*(player.crip?.45:1);
  if(player.crip){player.rhp-=1.4*dt;if(rnd()<dt*12)emit(rnd()<.3?PM.fire:PM.smoke,new V3(player.x,player.y+1.4,player.z),new V3((rnd()-.5)*.5,1.6,(rnd()-.5)*.5),1.2,.45,0,1);if(player.rhp<=0){killPlayer();return}}player.turbo=Math.max(0,player.turbo-dt);player.tcool=Math.max(0,player.tcool-dt);
  player.h=wrap(player.h+turn*S.turn*ts*dt*(player.v<-.5&&!S.air?-1:1));
  const wsl=S.air?1:[1,.82,.66,.5,.3][player.wet||0],tgt=(thr>=0?thr*S.speed*tb:thr*S.speed*.5)*wsl;player.v+=clamp(tgt-player.v,-S.acc*tb*dt,S.acc*tb*dt);
  const fx=Math.sin(player.h),fz=Math.cos(player.h),nx=player.x+fx*player.v*dt,nz=player.z+fz*player.v*dt;
  if(S.air){player.x=nx;player.z=nz;const ty=player.rs<.7?G+HOFF:player.deploy?G+5.6:G+7+Math.sin(time*2)*.15;player.y+=(ty-player.y)*Math.min(1,dt*(player.deploy?2:1.2))}
  else{if(!blockedP(nx,nz,S.r)){player.x=nx;player.z=nz}else if(!blockedP(nx,player.z,S.r))player.x=nx;else if(!blockedP(player.x,nz,S.r))player.z=nz;else player.v*=-.3;
   const wd=Math.min(4,tileDist(player.x,player.z));player.wet=wd;let dep=DEP[wd];
   if(wd>=4){player.sinkT+=dt;dep+=player.sinkT*.9;warn.style.display='block';warn.textContent=TT('טובע! צא מהמים העמוקים');if(player.sinkT>1.8){toast(S.name+TT(' טבע במים העמוקים'));killPlayer();return}}else player.sinkT=Math.max(0,player.sinkT-dt*2);
   player.y+=(G-dep-player.y)*Math.min(1,dt*3);
   if(wd>0&&Math.abs(player.v)>1&&rnd()<dt*16)emit(PM.water,new V3(player.x+(rnd()-.5)*2.4,-.15,player.z+(rnd()-.5)*2.4),new V3((rnd()-.5)*1.5,1.6+rnd()*1.5,(rnd()-.5)*1.5),.5,.28,7)}
  computeAim(dt);{const rate={tank:1.8,apc:5,jeep:6,heli:6}[player.type];let want=player.aimYaw;if(S.air)want=player.h+clamp(wrap(want-player.h),-1.9,1.9);
   player.tYaw=wrap(player.tYaw+clamp(wrap(want-player.tYaw),-rate*dt,rate*dt));if(player.P.turret)player.P.turret.rotation.y=wrap(player.tYaw-player.h)}
  placePlayer(turn,dt);
  player.cool-=dt;player.scool-=dt;player.fcool-=dt;player.mcool-=dt;player.rcool-=dt;player.shield=Math.max(0,player.shield-dt);if(fireHeld&&player.cool<=0)playerFire(mdown&&!keys.Space&&!tfire);player.shc=(player.shc||0)-dt;
  if(player.turbo>0&&rnd()<dt*30)emit(rnd()<.5?PM.fire:PM.hot,new V3(player.x,G+.7,player.z).addScaledVector(new V3(fx,0,fz),-1.5),new V3(-fx*3,1,-fz*3),.25,.3);
  ropes.forEach(r=>r.visible=false);
  if(player.deploy){const dp=player.deploy,heli=!!S.air,t0=heli?.9:.25;dp.t+=dt;const side=new V3(Math.cos(player.h),0,-Math.sin(player.h));
   if(heli&&dp.t>t0-.3)ropes.forEach((r,k)=>{const sx=k?.75:-.75,h=player.y+.4-G;r.visible=true;r.scale.y=h;r.position.set(player.x+side.x*sx,G+h/2,player.z+side.z*sx)});
   if(dp.n<4&&dp.t>t0+dp.n*.32){const k=dp.n;
    if(heli){const sx=k%2?.75:-.75;spawnAlly(ROLES[k],player.x+side.x*sx,player.z+side.z*sx,player.y+.2,'rope')}
    else spawnAlly(ROLES[k],player.x-fx*3.1+side.x*(k-1.5)*.55,player.z-fz*3.1+side.z*(k-1.5)*.55,G,'ground');dp.n++;sfx.thud(false)}
   if(dp.n>=4&&dp.t>t0+4*.32+(heli?1.8:.1)&&allies.every(a=>a.state!=='rope')){player.deploy=null;toast(TT('החוליה בשטח ופועלת לבד'))}}
  if(S.air&&rnd()<dt*8)emit(PM.lsmoke,new V3(player.x,player.y+.6,player.z).addScaledVector(new V3(fx,0,fz),-4.2),new V3(0,.3,0),.5,.15,0,.6);
  if(!S.air&&Math.abs(player.v)>3&&rnd()<dt*10)emit(PM.dust,new V3(player.x,G+.3,player.z).addScaledVector(new V3(fx,0,fz),-1.8),new V3(0,.6,0),.7,.4,0,1)}
 else if(player.state==='docking'||player.state==='sinking'||player.state==='rising')updateLift(dt);
 else if(player.state==='dead'){player.t+=dt;if(player.t>2.2){if(player.type==='jeep'&&revives<=0&&!GAME.regenOn&&!TUT.on)endGame(false);else openGarage()}}
 updateRegen(dt);
 revealT-=dt;updateSearch(dt);updateEnemies(dt);updateEVs(dt);updateSoldiers(dt);updateProjs(dt);updateClouds(dt);updateAllies(dt);updateBoats(dt);if(NET.on)netUpdate(dt);else if(!TUT.on)updateDrops(dt);updateCrates(dt);updateFlag(dt);checkObjective(dt);updateTutorial(dt)}
const DEP=[0,.6,.95,1.3,1.85],tileDist=(x,z)=>{const i=ti(x),j=ti(z);return inG(i,j)?dist[idx(i,j)]:99};
const wetOK=(x,z)=>isLand(x,z)||tileDist(x,z)<=4;
function blockedP(x,z,r){const k=r*.7;for(const[a,b]of[[r,0],[-r,0],[0,r],[0,-r],[k,k],[-k,k],[k,-k],[-k,-k]])if(!wetOK(x+a,z+b)||solidAt(x+a,z+b))return true;
 for(const s of structs)if(s.alive&&(s.x-x)**2+(s.z-z)**2<(s.r+r*.8)**2)return true;
 for(const e of evs)if(e.alive&&!e.air&&(e.x-x)**2+(e.z-z)**2<(e.r+r)**2)return true;return false}
function blocked(x,z,r){const k=r*.7;for(const[a,b]of[[r,0],[-r,0],[0,r],[0,-r],[k,k],[-k,k],[k,-k],[-k,-k]])if(!walkable(x+a,z+b))return true;
 for(const s of structs)if(s.alive&&(s.x-x)**2+(s.z-z)**2<(s.r+r*.8)**2)return true;
 for(const e of evs)if(e.alive&&!e.air&&(e.x-x)**2+(e.z-z)**2<(e.r+r)**2)return true;return false}
function updateParts(dt){for(const L of PARTS)for(const p of L){if(!p.m.visible)continue;p.life-=dt;if(p.life<=0){p.m.visible=false;continue}p.v.y-=p.gr*dt;p.m.position.addScaledVector(p.v,dt);
 const k=p.life/p.max;p.m.scale.setScalar(Math.max(.001,p.grow?p.s*(1+(1-k)*p.grow*2)*Math.min(1,k*3):p.s*k));if(p.gr&&p.m.position.y<G&&isLand(p.m.position.x,p.m.position.z)){p.m.position.y=G;p.v.set(0,0,0)}}}
function updateCam(dt){const asp=innerWidth/innerHeight,fx=Math.sin(player.h),fz=Math.cos(player.h),p=new V3(player.x,player.y,player.z),S=VEH[player.type];
 const c=camCfg[camMode],dragging=drags.size>0||keys.KeyQ||keys.KeyR||keys.KeyZ||keys.KeyX;let pos,look,rate=5;
 if(!camLocked&&!dragging&&camMode>0){const d=camDef[camMode],a=1-Math.exp(-dt*1.5);c.yaw+=wrap(d.yaw-c.yaw)*a;c.pitch+=(d.pitch-c.pitch)*a}
 if(!started&&player.state==='off'){const a=time*.05,R=70;pos=new V3(Math.sin(a)*R,55,Math.cos(a)*R);look=new V3(0,0,0);rate=2}
 else if(camMode===0||!player.g||player.state==='garage'){const cc=camCfg[0],k=asp<1?1.5:1,d=cc.dist*k,tg=new V3(p.x,G+Math.max(0,p.y-G)*.5,p.z);
  pos=tg.clone().add(new V3(Math.sin(cc.yaw)*Math.cos(cc.pitch)*d,Math.sin(cc.pitch)*d,Math.cos(cc.yaw)*Math.cos(cc.pitch)*d));look=tg}
 else if(camMode===1){const a=player.h+Math.PI+c.yaw,d=c.dist;pos=p.clone().add(new V3(Math.sin(a)*Math.cos(c.pitch)*d,Math.sin(c.pitch)*d+1.2,Math.cos(a)*Math.cos(c.pitch)*d));look=p.clone().add(new V3(0,S.air?.6:1.4,0));rate=7}
 else{const base=player.type==='tank'||player.type==='apc'?player.tYaw:player.h+c.yaw,pt=c.pitch+(S.air?-.22:0),e=S.eye,bf=player.type==='jeep'?-.2:player.type==='tank'?-.3:.6;
  pos=p.clone().add(new V3(fx*bf,e+(S.air?.6:0),fz*bf));look=pos.clone().add(new V3(Math.sin(base)*Math.cos(pt)*20,Math.sin(pt)*20,Math.cos(base)*Math.cos(pt)*20));rate=60}
 if(camSnap){camPos.copy(pos);camLook.copy(look);camSnap=false}else{const a=1-Math.exp(-dt*rate);camPos.lerp(pos,a);camLook.lerp(look,a)}
 camera.position.copy(camPos);if(shake>0){camera.position.add(rv(shake));shake=Math.max(0,shake-dt*1.5)}camera.lookAt(camLook);
 if(camMode===2&&player.g&&active()){camera.rotateZ(player.turnIn*(S.air?.16:.03));if(!S.air)camera.position.y+=Math.sin(time*17)*.014*Math.min(1,Math.abs(player.v)/6);else{camera.position.y+=Math.sin(time*43)*.006;camera.position.x+=Math.sin(time*37)*.004}}
 if(cockpit){player.flashT-=dt;cockpit.userData.fl.forEach((m,i)=>{m.visible=player.flashT>0&&(i===0?player.flashK!=='mg':player.flashK==='mg'||cockpit.userData.fl.length===1);m.rotation.z+=1.3});if(cockpit.userData.wheel)cockpit.userData.wheel.rotation.z=player.turnIn*1.6;cockpitTick(dt)}
 const sp=player.state==='off'?camLook:p;sun.position.set(sp.x+22,60,sp.z+28);sun.target.position.set(sp.x,0,sp.z);
 if(player.g&&player.state!=='dead'&&!S.air&&NIGHT>.02&&!nvOn){const y=player.y+1.3;headL.position.set(player.x+fx*1.7,y,player.z+fz*1.7);headL.target.position.set(player.x+fx*16,G,player.z+fz*16);headL.intensity=5*NIGHT}else headL.intensity=0;
 if(player.g&&player.state!=='dead'&&NIGHT>.02&&!nvOn&&camMode<2){glowL.position.set(player.x,player.y+4.5,player.z);glowL.intensity=1.3*NIGHT}else glowL.intensity=0;if(player.P&&player.P.hl)player.P.hl.visible=NIGHT>.3&&camMode<2&&!nvOn&&player.state!=='dead';
 aimRing.visible=active()&&camMode<2;if(aimRing.visible){const t=player.type,R_=t==='tank'&&player.wpn==='shell'||t==='heli'?player.aimDist:9;aimRing.position.set(player.x+Math.sin(player.tYaw)*R_,G+.06,player.z+Math.cos(player.tYaw)*R_);aimRing.material.color.set(t==='tank'&&player.wpn==='shell'?'#ffcf4a':'#fff3a0');aimRing.scale.setScalar(t==='tank'&&player.wpn==='shell'?1.6:1)}
 shieldM.visible=player.shield>0&&!!player.g&&active();if(shieldM.visible){shieldM.position.set(player.x,player.y+(S.air?1:1),player.z);shieldM.material.opacity=.18+.08*Math.sin(time*8)}}
function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();buildCockpit()}
addEventListener('resize',resize);
loadMap(0);applyQuality();
if(location.search.includes('debug'))window.IB={flag:()=>({revealed,carrying,flagPos,flagHome,redDrop,blueState,blueDrop,hut:flagHut&&{x:flagHut.x,z:flagHut.z,alive:flagHut.alive},hunters:evs.filter(e=>e.alive&&e.hunt>0).map(e=>[e.type,Math.round(Math.hypot(e.x-player.x,e.z-player.z))]),beam:[redBeam.visible,blueBeam.visible],arrow:document.getElementById('tutArr').style.display,score:document.getElementById('score').textContent,msg:document.getElementById('msg')&&document.getElementById('msg').textContent}),flagGoal,genMap,TUT,tutGo,STEPS,TRAIN_MAP,W,H,player,allies,evs,structs,soldiers,fleet,projs,MAPS,secondary,special,camCfg,gRefresh,GAME,MISSIONS,boats:()=>boats,drops:()=>drops,startReinforce,spawnRaider,smokeBlocks,clouds,GR_anim:()=>GR.anim,S:()=>structs,hurt,hitStruct,MD:()=>MD,tileDist,powers:()=>powers,setNight:n=>{GAME.tod=n},N1:()=>{GAME.tod='night';NIGHT=1},tp:(x,z)=>{player.x=x;player.z=z},rev:n=>{revives=n},revs:()=>revives,lifts:()=>({liftG,liftH}),dock:()=>[dockT,dockArm],symmetrize,NET,playerFire,st:()=>({started,carrying,blueState,revealed,flagPos,LIFT,paused,map:mapIdx}),step:(dt,n)=>{for(let i=0;i<n;i++){time+=dt;update(dt)}},efleet:()=>efleet,hurtEV,endGame,STATS:()=>STATS,D:()=>D,blueS:()=>blueS,fleetP:fleet};
if(window.IB)Object.assign(window.IB,{shoot,V3,isSafe,seaMask,genMap,MAPS,md:()=>({W,H,dist,land}),dangerT:()=>dangerT});if(window.IB)window.IB.pv=()=>[projs.length,projView.size,flares.length,flareView.size,flares.map(f=>+f.life.toFixed(2)).join('|')];
let last=performance.now();
let fpsT=0,fpsN=0,fpsSlow=0;
function watchFps(raw){if(!SET.qAuto||SET.q===0||!started||paused||document.hidden)return;fpsT+=raw;fpsN++;if(fpsT<4)return;
 const fps=fpsN/fpsT;fpsT=fpsN=0;fpsSlow=fps<26?fpsSlow+1:0;if(fpsSlow>=2){fpsSlow=0;SET.q--;saveSet();applyQuality();toast(TT('האיכות הורדה אוטומטית כדי שהמשחק ירוץ חלק'))}}
function frame(now){const dt=Math.min(.05,(now-last)/1000);watchFps(Math.min(.5,(now-last)/1000));last=now;if(!paused)time+=dt;
 if(started&&!paused)update(dt);
 if(player.P&&player.P.rotor&&player.g&&!paused){const st=player.state;
  if(st==='rising'){player.fold=1;player.rs=0}
  else if(st==='active'){if(player.fold>0)player.fold=Math.max(0,player.fold-dt*.9);else player.rs=Math.min(1,player.rs+dt*1.1)}
  else if(st==='docking')player.rs=Math.max(.3,player.rs-dt*.5);
  else if(st==='sinking'){player.rs=Math.max(0,player.rs-dt*1.5);if(player.rs<.05)player.fold=Math.min(1,player.fold+dt*1.4)}
  setFold(player.P,player.fold);player.P.rotor.rotation.y+=dt*25*player.rs;player.P.trot.rotation.x+=dt*30*player.rs}
 if(shMat)shMat.color.setScalar(.96+Math.sin(time*1.3)*.04);updateLighting(paused?0:dt);
 drawProjs(paused?0:dt);if(!paused){updateParts(dt);if(started)updateWeather(dt);if(!started)for(const c of crates)c.g.rotation.y+=dt}
 const inGar=player.state==='garage'||player.state==='gout'||player.state==='gin';
 if(inGar){updateGarage(paused?0:dt);renderer.render(GR.scene,GR.cam)}else{updateCam(paused?0:dt);renderer.render(scene,camera)}updateHUD(dt);requestAnimationFrame(frame)}
requestAnimationFrame(frame);
