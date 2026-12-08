// Towers, missile launchers, blue base defenses
/* ================= ENEMY DEFENSES + SUB ================= */
let dangerT=0,beepT=0;
function updateEnemies(dt){const pc=new V3(player.x,player.y+1,player.z),air=VEH[player.type].air,vis=active()&&!playerHidden();
 for(const s of blueT){if(!s.alive)continue;let tg=null,bd=19*VIS();
  for(const e of evs)if(e.alive){const d=Math.hypot(e.x-s.x,e.z-s.z)-(e.raid?6:0);if(d<bd){bd=d;tg={x:e.x,y:e.y+1,z:e.z}}}
  for(const o of soldiers)if(o.alive){const d=Math.hypot(o.x-s.x,o.z-s.z);if(d<bd){bd=d;tg={x:o.x,y:G+.9,z:o.z}}}
  if(!tg){s.piv.rotation.y+=dt*.3;continue}s.piv.rotation.y=wrap(Math.atan2(tg.x-s.x,tg.z-s.z)-s.g.rotation.y);s.cool-=dt;if(s.cool>0)continue;
  if(s.burst>0){s.burst--;s.cool=.15;const o=new V3(s.x,G+5.95,s.z),dir=new V3(tg.x,tg.y,tg.z).sub(o).normalize().add(rv(.04)).normalize();o.addScaledVector(dir,1.8);shoot({geo:'tracer',mat:'ptr',pos:o,vel:dir.multiplyScalar(36),life:.9,dmg:3,from:'a'});sfx.emg(Math.hypot(player.x-s.x,player.z-s.z))}else{s.burst=5;s.cool=1.6+rnd()*.6}}
 for(const s of structs){if(!s.alive||s.team!=='red'||!s.piv||s.dorm)continue;const dx=player.x-s.x,dz=player.z-s.z,d=Math.hypot(dx,dz);
  if(s.type==='tower'){const tg=foeTarget(s.x,s.z,19*VIS(),true);if(!tg){s.piv.rotation.y+=dt*.3;continue}s.piv.rotation.y=wrap(Math.atan2(tg.x-s.x,tg.z-s.z)-s.g.rotation.y);s.cool-=dt*D.rate;if(s.cool>0)continue;
   if(s.burst>0){s.burst--;s.cool=.14;const o=new V3(s.x,G+5.95,s.z),aim=new V3(tg.x,tg.y,tg.z);if(tg.pl)aim.addScaledVector(new V3(Math.sin(player.h),0,Math.cos(player.h)),player.v*.25);const dir=aim.sub(o).normalize().add(rv(.05*D.acc)).normalize();
     o.addScaledVector(dir,1.8);shoot({geo:'tracer',mat:'etr',pos:o,vel:dir.multiplyScalar(34),life:.9,dmg:3*D.dmg,from:'e'});sfx.emg(d)}else{s.burst=5;s.cool=1.5+rnd()*.7}}
  else if(s.type==='mortar'){const tg=foeTarget(s.x,s.z,34*VIS(),false);const td=tg?Math.hypot(tg.x-s.x,tg.z-s.z):0;if(!tg||td<6){s.piv.rotation.y+=dt*.2;continue}
   s.piv.rotation.y=wrap(Math.atan2(tg.x-s.x,tg.z-s.z)-s.g.rotation.y);s.cool-=dt*D.rate;if(s.cool>0)continue;s.cool=6.5+rnd()*2.5;const sp=2.2*D.acc;mortarShot(s,tg.x+(rnd()-.5)*sp,tg.z+(rnd()-.5)*sp,'e')}
  else{if(s.pw&&!s.pw.alive){s.piv.rotation.x=Math.min(.5,s.piv.rotation.x+dt*.3);continue}s.piv.rotation.x=0;if(!vis||!air||d>27*VIS()){s.piv.rotation.y+=dt*.4;continue}s.piv.rotation.y=wrap(Math.atan2(dx,dz)-s.g.rotation.y);s.cool-=dt*D.rate;if(s.cool>0)continue;s.cool=4.2+rnd();
   const o=new V3(s.x,G+1.8,s.z),dir=new V3(dx/d*.55,.85,dz/d*.55);for(let i=0;i<6;i++)emit(PM.lsmoke,o,rv(1.5),.8,.6,0,1);
   shoot({geo:'missile',mat:'missile',pos:o,vel:dir.multiplyScalar(12),life:7,dmg:40*D.dmg,size:1.2,homing:true,tgt:'player',turn:1.9,speed:14,from:'e'});sfx.launch(d);toast(TT('טיל עוקב שוגר! פנה חד או הפל נורים'))}}
 // the blue base (two flags): launchers fire at enemy helicopters, the mortar at enemy vehicles and soldiers, a destroyed power station is rebuilt in 90 s
 for(const s of blueS){if(!s.alive){if(s.type==='power'){s.rep=(s.rep||0)+dt/90;s.body.scale.y=.08+.92*Math.min(1,s.rep);if(s.rep>=1){s.rep=0;restorePower(s,false)}}continue}
  if(s.type==='sam'){if(s.pw&&!s.pw.alive){s.piv.rotation.x=Math.min(.5,s.piv.rotation.x+dt*.3);continue}s.piv.rotation.x=0;let tg=null,bd=27*VIS();for(const e of evs)if(e.alive&&e.air){const d=Math.hypot(e.x-s.x,e.z-s.z);if(d<bd){bd=d;tg=e}}
   if(!tg){s.piv.rotation.y+=dt*.4;continue}s.piv.rotation.y=wrap(Math.atan2(tg.x-s.x,tg.z-s.z)-s.g.rotation.y);s.cool-=dt;if(s.cool>0)continue;s.cool=4.5+rnd();
   shoot({geo:'missile',mat:'missile',pos:new V3(s.x,G+1.8,s.z),vel:new V3(0,12,0),life:6,dmg:45,size:1.2,homing:true,tgt:tg,turn:2,speed:15,from:'a'});sfx.launch(Math.hypot(player.x-s.x,player.z-s.z))}
  else if(s.type==='mortar'){let tg=null,bd=34;for(const e of evs)if(e.alive&&!e.air){const d=Math.hypot(e.x-s.x,e.z-s.z);if(d>6&&d<bd){bd=d;tg=e}}for(const o of soldiers)if(o.alive){const d=Math.hypot(o.x-s.x,o.z-s.z);if(d>6&&d<bd){bd=d;tg=o}}
   if(!tg){s.piv.rotation.y+=dt*.2;continue}s.piv.rotation.y=wrap(Math.atan2(tg.x-s.x,tg.z-s.z)-s.g.rotation.y);s.cool-=dt;if(s.cool>0)continue;s.cool=7+rnd()*2;mortarShot(s,tg.x+(rnd()-.5)*2,tg.z+(rnd()-.5)*2,'a')}}
 const danger=active()&&!isSafe(player.x,player.z);
 if(danger){dangerT+=dt;beepT-=dt;if(beepT<=0){beepT=.45;sfx.alarm()}
  warn.style.display='block';warn.textContent=dangerT<3?TT('אזהרה! חזור לאי – ')+Math.ceil(3-dangerT):TH.space?TT('מכת לייזר ממסלול!'):TT('צוללת!');
  if(dangerT>=3&&sub.state==='idle'&&TH.space){sub.state='orb';sub.t=0;shoot({geo:'missile',mat:'hot',pos:new V3(player.x+10,G+70,player.z+10),vel:new V3(0,-30,0),life:6,dmg:9999,size:2,homing:true,tgt:'player',turn:6,speed:42,sub:true,from:'e'});sfx.sonar()}
  else if(dangerT>=3&&sub.state==='idle'){const l=Math.hypot(player.x,player.z)||1;sub.g.position.set(player.x+player.x/l*16,-6,player.z+player.z/l*16);sub.g.rotation.y=Math.atan2(-player.x,-player.z)+.6;sub.g.visible=true;sub.state='rise';sub.t=0;sub.fired=false;sfx.sonar()}}
 else{dangerT=0;if(!(player.sinkT>0&&active()))warn.style.display='none'}
 if(sub.state==='rise'){sub.t+=dt;sub.g.position.y=Math.min(-.9,-6+sub.t*4.5);if(rnd()<.5)emit(PM.water,sub.g.position.clone().add(new V3((rnd()-.5)*6,1,(rnd()-.5)*6)),new V3(0,2,0),.6,.3,6);
  if(sub.t>1.3&&!sub.fired){sub.fired=true;if(active()){const o=sub.g.position.clone().add(new V3(0,2.6,0));for(let i=0;i<8;i++)emit(PM.lsmoke,o,rv(2),.9,.7,0,1);
    shoot({geo:'missile',mat:'missile',pos:o,vel:new V3(0,16,0),life:5,dmg:9999,size:1.5,homing:true,tgt:'player',turn:6,speed:30,sub:true,from:'e'});sfx.launch(5)}}
  if(sub.t>3.2)sub.state='dive'}
 else if(sub.state==='orb'){sub.t+=dt;if(sub.t>4)sub.state='idle'}
 else if(sub.state==='dive'){sub.g.position.y-=dt*3;if(sub.g.position.y<-6){sub.state='idle';sub.g.visible=false}}}

// Damage to a structure, and what happens when it is destroyed
function hitStruct(s,dmg){if(!s.alive||s.hp===Infinity)return;s.hp-=dmg;if(s.hp>0)return;s.alive=false;s.g.visible=false;if(s.type==='target'){explode(new V3(s.x,G+1.6,s.z),.9);scorch(s.x,s.z,1);return}if(s.type==='power'){s.g.visible=true;s.body.scale.y=.08;s.lamp.material=LAMP_OFF;s.rep=0;s.rub=rubble(s.x,s.z,9);explode(new V3(s.x,G+1.4,s.z),2.4);for(const m of structs)if(m.pw===s&&m.lamp)m.lamp.material=LAMP_OFF;
  if(s.team==='blue'){toast(TT('תחנת הכוח שלנו הושמדה! המשגרים שלנו כבויים'));return}netStruct(s,'sd');toast(TT('תחנת כוח הושמדה! המשגרים שמחוברים אליה כבויים – עד שהעובדים יתקנו'));return}
 if(s.team==='blue'){s.rub=rubble(s.x,s.z);explode(new V3(s.x,G+s.h*.4,s.z),2);toast(s.type==='sam'?TT('משגר טילים שלנו הושמד!'):s.type==='mortar'?TT('המרגמה שלנו הושמדה!'):TT('מגדל שמירה שלנו הושמד!'));return}netStruct(s,'sd');
 if(s.type==='tower'||s.type==='sam')kills++;if(s.type==='tower')tKills++;if(s.type==='sam')sKills++;
 s.rub=rubble(s.x,s.z);explode(new V3(s.x,G+s.h*.4,s.z),s.type==='wall'?1.3:s.type==='ruin'?1.6:2);
 if(s.type==='hut'){if(s===flagHut){revealed=true;flagPos={x:s.x,z:s.z};redFlag.visible=true;toast(TT("הדגל נחשף! שלח את הג'יפ לאסוף אותו"));sfx.pick();flagFound(s.x,s.z)}else toast(TT('המחסן ריק – הדגל במחסן אחר'))}
 else if(s.type==='tower'||s.type==='sam')toast((s.type==='sam'?TT('משגר טילים הושמד'):TT('מגדל שמירה הושמד')));else if(s.type==='mortar')toast(TT('מרגמה הושמדה'))}
