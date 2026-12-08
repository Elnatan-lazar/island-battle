// Flag operations in games against the computer (online matches keep the plain rules of net/online.js):
// - the enemy reacts when its flag is found and when the jeep picks it up: the nearest vehicles hunt the player,
//   and while the jeep carries the flag the enemy prefers it as a target (both by difficulty)
// - a destroyed jeep drops the red flag where it was hit; another jeep can pick it up before a timer runs out,
//   or an enemy soldier or vehicle touching it takes it back to its hut
// - a beam marks a flag that is lying on the ground, and an arrow shows where to go next
// - in two-flag games a warning comes when an enemy thief gets close to the blue flag
const FLAGOPS={ret:[60,45,30],hunters:[1,2,3],huntT:[25,35,45],prio:[1,.75,.6],warnR:32};
let flagHome=null,redDrop=null,thiefWarned=false,flagMsg=null;
const flagDi=()=>Math.max(0,DIFF.indexOf(D));
const flagBeam=c=>{const g=new THREE.Group(),m=o=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,fog:false,side:THREE.DoubleSide});
 const r=new THREE.Mesh(new THREE.RingGeometry(1.6,2.1,32),m(.8));r.rotation.x=-Math.PI/2;r.position.y=.12;r.renderOrder=3;g.add(r);
 const b=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,22,8,1,true),m(.35));b.position.y=11;g.add(b);g.visible=false;scene.add(g);return g};
const redBeam=flagBeam('#ff6a3a'),blueBeam=flagBeam('#6fb8ff');
// the next message waits until the one on screen has been read
const flagSay=(m,alarm)=>{flagMsg={m,t:2.4,alarm}};
function flagAlarm(msg){if(NET.on||TUT.on)return;const k=flagDi();
 const near=evs.filter(e=>e.alive&&!e.raid).sort((a,b)=>Math.hypot(a.x-player.x,a.z-player.z)-Math.hypot(b.x-player.x,b.z-player.z)).slice(0,FLAGOPS.hunters[k]);
 for(const e of near)e.hunt=FLAGOPS.huntT[k];if(near.length&&msg)flagSay(msg,true)}
function flagFound(x,z){flagHome={x,z};redDrop=null;flagAlarm(TT('האויב יודע שהדגל נחשף – כלי אויב בדרך אליך!'))}
function flagPicked(){redDrop=null;flagAlarm(TT("האויב רודף אחרי הג'יפ עם הדגל!"))}
// the jeep carrying the red flag was destroyed
function flagDrop(){if(!carrying)return;carrying=false;if(NET.on||TUT.on||!flagHome)return;
 if(isLand(player.x,player.z)){flagPos={x:player.x,z:player.z};redDrop={t:FLAGOPS.ret[flagDi()]};flagSay(TT("הדגל נפל! אסוף אותו עם ג'יפ תוך {0} שניות, לפני שהאויב יחזיר אותו",redDrop.t),true)}
 else{flagPos={...flagHome};flagSay(TT('הדגל נפל למים וחזר למחסן של האויב'))}}
function redReturn(msg){flagPos={...flagHome};redDrop=null;toast(msg);sfx.pick()}
function flagOps(dt){
 if(flagMsg){flagMsg.t-=dt;if(flagMsg.t<=0){toast(flagMsg.m);if(flagMsg.alarm)sfx.alarm();flagMsg=null}}
 if(redDrop&&!carrying){redDrop.t-=dt;
  if(redDrop.t<=0)redReturn(TT('הזמן נגמר – הדגל חזר למחסן של האויב'));
  else if(soldiers.some(s=>s.alive&&Math.hypot(s.x-flagPos.x,s.z-flagPos.z)<1.6)||evs.some(e=>e.alive&&!e.air&&Math.hypot(e.x-flagPos.x,e.z-flagPos.z)<e.r+1.2))redReturn(TT('האויב החזיר את הדגל למחסן'))}
 // vehicles already hunting keep after the jeep while it has the flag
 if(carrying&&!NET.on)for(const e of evs)if(e.alive&&e.hunt>0)e.hunt=Math.max(e.hunt,3);
 if(!NET.on){const th=evs.find(e=>e.alive&&e.raid&&e.raid.phase==='in');
  if(th&&blueState==='base'&&Math.hypot(th.x-MD.blueFlag.x,th.z-MD.blueFlag.z)<FLAGOPS.warnR){if(!thiefWarned){thiefWarned=true;toast(TT('גנב מתקרב לדגל שלך! עצור אותו'));sfx.alarm()}}
  else if(!th)thiefWarned=false}
 const s=1+.1*Math.sin(time*5);
 redBeam.visible=!TUT.on&&revealed&&!carrying&&redFlag.visible;if(redBeam.visible){redBeam.position.set(flagPos.x,G,flagPos.z);redBeam.children[0].scale.setScalar(redDrop?s*1.15:s)}
 blueBeam.visible=blueState!=='base';if(blueBeam.visible){blueBeam.position.set(blueFlag.position.x,G,blueFlag.position.z);blueBeam.children[0].scale.setScalar(s)}
 if(!TUT.on)tutArrow(flagGoal())}
// where the player should go now, or null
function flagGoal(){if(!started||!active())return null;
 if(carrying)return objFlag()?LIFT:null;
 if(!NET.on&&blueState==='taken'){const c=evs.find(e=>e.alive&&e.flag);return c?{x:c.x,z:c.z}:null}
 if(!NET.on&&blueState==='dropped'&&blueDrop)return blueDrop;
 if(revealed&&player.type==='jeep'&&objFlag())return flagPos;
 return null}
// the time left on a dropped red flag, for the score line
const flagDropTxt=()=>redDrop&&!carrying?TT('נפל · {0}',Math.ceil(redDrop.t)):'';
