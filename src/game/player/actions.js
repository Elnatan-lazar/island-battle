// Player weapons, aiming, special abilities, damage
/* ================= PLAYER ACTIONS ================= */
function findTarget(range,cone,fromYaw){let best=null,bd=1e9;const list=structs.filter(s=>s.alive&&s.team==='red'&&s.type!=='bunker').concat(evs.filter(e=>e.alive),boats.filter(b=>b.alive),NET.on&&NET.tg.alive?[NET.tg]:[]);
 for(const s of list){const dx=s.x-player.x,dz=s.z-player.z,d=Math.hypot(dx,dz);if(d>range)continue;
 if(Math.abs(wrap(Math.atan2(dx,dz)-fromYaw))>cone)continue;const sc=d+(s.type==='wall'?7:0)-(s.hd!==undefined?4:0);if(sc<bd){bd=sc;best=s}}return best}
function nearSoldier(range,cone,yaw){let best=null,bd=range;for(const s of soldiers){if(!s.alive)continue;const dx=s.x-player.x,dz=s.z-player.z,d=Math.hypot(dx,dz);if(d<bd&&Math.abs(wrap(Math.atan2(dx,dz)-yaw))<cone){bd=d;best=s}}return best}
// the enemy helicopter nearest the aim line, so guns aim up at it
function nearAir(range,cone,yaw){let best=null,bd=range;for(const e of evs){if(!e.alive||!e.air)continue;const dx=e.x-player.x,dz=e.z-player.z,d=Math.hypot(dx,dz);if(d<bd&&Math.abs(wrap(Math.atan2(dx,dz)-yaw))<cone){bd=d;best=e}}return best}
const aimUp=(d,o,yaw,range)=>{const e=nearAir(range,.2,yaw);if(e)d.y=(e.y+1-o.y)/Math.max(1,Math.hypot(e.x-o.x,e.z-o.z))};
function playerFire(mg){const t=player.type,S=VEH[t],fp=camMode===2;revealT=1.2;player.flashT=.06;player.flashK='main';
 if(t==='tank'){if(mg||player.wpn==='mg'){player.cool=.1;tankMG();return}player.cool=S.fire;tankShell()}
 else if(t==='heli'){player.cool=S.fire;const y=player.tYaw,o=new V3(player.x+Math.sin(player.h)*1.8,player.y+.3,player.z+Math.cos(player.h)*1.8);let d;
  if(fp){const pc=camCfg[2].pitch-.27;d=new V3(Math.sin(y)*Math.cos(pc),Math.sin(pc),Math.cos(y)*Math.cos(pc))}else{const ae=nearAir(28,.25,y);d=(ae?new V3(ae.x,ae.y+1,ae.z):new V3(player.x+Math.sin(y)*player.aimDist,G+.7,player.z+Math.cos(y)*player.aimDist)).sub(o).normalize()}
  d.add(rv(.025)).normalize();shoot({geo:'tracer',mat:PJM.ptr,pos:o.clone().addScaledVector(d,.5),vel:d.multiplyScalar(55),life:1.1,dmg:4,from:'p'});emit(PM.spark,o,rv(1),.05,.25);sfx.mg();player.flashK='mg'}
 else{player.cool=S.fire;const yaw=player.tYaw+(rnd()-.5)*.07,d=new V3(Math.sin(yaw),0,Math.cos(yaw));
  const base=t==='apc'?new V3(0,1.8,-.3):new V3(0,1.5,-.9);base.applyAxisAngle(new V3(0,1,0),player.h);const o=new V3(player.x,player.y,player.z).add(base).addScaledVector(d,t==='apc'?1.5:1.1);
  const sd=nearSoldier(16,.12,yaw);if(sd)d.y=(G+.9-o.y)/Math.max(1,Math.hypot(sd.x-o.x,sd.z-o.z));else aimUp(d,o,yaw,24);
  shoot({geo:'tracer',mat:PJM.ptr,pos:o,vel:d.normalize().multiplyScalar(48),life:.45,dmg:t==='apc'?7:5,from:'p'});emit(PM.spark,o,rv(1),.06,.3);sfx.mg()}}
// the tank's shell: the trigger when the cannon is chosen, or the right mouse button
function tankShell(){const S=VEH.tank;player.shc=S.fire;revealT=1.2;player.flashT=.06;player.flashK='main';
  // arcing shell: lands at the aimed range (max 18, inside enemy machine-gun range)
  const y=player.tYaw+(rnd()-.5)*.02,dx=Math.sin(y),dz=Math.cos(y),o=new V3(player.x+dx*3.5,player.y+1.36,player.z+dz*3.5),vh=20,gr=14,tt=Math.max(.06,(player.aimDist-3.5)/vh),vy=(gr*tt*tt/2-(o.y-G-.3))/tt;
  shoot({geo:'shell',mat:PJM.shell,pos:o,vel:new V3(dx*vh,vy,dz*vh),grav:gr,arc:true,life:4,dmg:45,splash:2,size:1,from:'p'});for(let i=0;i<5;i++)emit(PM.fire,o,rv(2),.18,.4);emit(PM.lsmoke,o,new V3(0,1,0),.8,.6,0,1);sfx.cannon()}
function heliRockets(){if(!active()||player.type!=='heli'||player.rcool>0||player.rs<.9)return;revealT=1.5;player.rcool=1.5;const h=player.h,f=new V3(Math.sin(h),0,Math.cos(h)),side=new V3(Math.cos(h),0,-Math.sin(h));
 for(const s of[-1,1]){const o=new V3(player.x,player.y+.5,player.z).addScaledVector(side,1.25*s).addScaledVector(f,.6);shoot({geo:'rocket',mat:PJM.rocket,pos:o,vel:f.clone().multiplyScalar(20).add(new V3(0,-5,0)),grav:8,arc:true,life:5,dmg:34,splash:2.4,size:1,from:'p'})}
 sfx.rocket();tutEv('rockets');player.flashT=.06;player.flashK='main'}
// right mouse button: the second weapon of each vehicle (keys and touch buttons work as before)
function mouseAlt(){if(!active())return;const t=player.type;
 if(t==='tank'){if((player.shc||0)<=0)tankShell()}
 else if(t==='heli')heliRockets();
 else special()} // APC: drone, jeep: grenade
// manual aiming: aim stick (touch), mouse on the ground (desktop), camera (first person) or auto lock (setting)
const aim={id:null,x:0,y:0,m:0},mouse={x:0,y:0,has:false},aimRay=new THREE.Raycaster(),gPlane=new THREE.Plane(new V3(0,1,0),-G);
const aimRing=new THREE.Mesh(new THREE.RingGeometry(.5,.72,20),new THREE.MeshBasicMaterial({color:'#fff3a0',transparent:true,opacity:.75,depthWrite:false,side:THREE.DoubleSide,fog:false}));aimRing.rotation.x=-Math.PI/2;aimRing.visible=false;aimRing.renderOrder=3;scene.add(aimRing);
function computeAim(dt){const S=VEH[player.type],t=player.type,maxR=t==='tank'?18:t==='heli'?24:20;let yaw=null,dist=null;player.aimIdle+=dt;
 if(SET.aim==='auto'){const tg=nearSoldier(14,1.3,player.h)||findTarget(S.air?26:22,1.3,player.h);if(tg){yaw=Math.atan2(tg.x-player.x,tg.z-player.z);dist=Math.hypot(tg.x-player.x,tg.z-player.z)}else{yaw=player.h;dist=12}}
 else if(camMode===2){if(aim.id!==null&&aim.m>.25)camTurn(-aim.x*1.8*dt,-aim.y*.9*dt);yaw=player.h+camCfg[2].yaw;dist=clamp(12+camCfg[2].pitch*20,5,maxR)}
 else if(aim.id!==null&&aim.m>.25){if(camMode===0){const y=camCfg[0].yaw,ax=aim.x*Math.cos(y)+aim.y*Math.sin(y),az=-aim.x*Math.sin(y)+aim.y*Math.cos(y);yaw=Math.atan2(ax,az)}else yaw=player.h+Math.atan2(-aim.x,-aim.y);dist=4+aim.m*(maxR-4);player.aimIdle=0}
 else if(!isTouch&&mouse.has){aimRay.setFromCamera(new THREE.Vector2(mouse.x,mouse.y),camera);const pt=new V3();if(aimRay.ray.intersectPlane(gPlane,pt)){yaw=Math.atan2(pt.x-player.x,pt.z-player.z);dist=Math.hypot(pt.x-player.x,pt.z-player.z)}}
 if(yaw===null)yaw=player.aimIdle>1.5?player.h:player.aimYaw;
 player.aimYaw=yaw;if(dist!==null)player.aimDist=clamp(dist,4,maxR)}
function special(){if(!active()||player.scool>0)return;const t=player.type,S=VEH[t];if(player.ammo<=0){toast(TT('נגמר: ')+S.spec+TT(' · חזור לבונקר או אסוף ארגז תחמושת'));return}
 const fx=Math.sin(player.h),fz=Math.cos(player.h);
 if(t==='tank'){for(const a of[-.5,-.17,.17,.5]){const y=player.tYaw+a,sp=4.6+rnd()*.8,d=new V3(Math.sin(y)*sp,6,Math.cos(y)*sp);shoot({geo:'can',mat:PJM.can,kind:'can',pos:new V3(player.x+Math.sin(player.tYaw)*.6,player.y+1.8,player.z+Math.cos(player.tYaw)*.6),vel:d,grav:16,life:9,from:'p'})}
  player.scool=1.5;sfx.pop();tutEv('spec_tank');toast(TT('מסך עשן! האויב לא רואה אותך בתוך העשן'))}
 else if(t==='apc'){const o=new V3(player.x,G+2.4,player.z);
  // the drone climbs straight up first, then picks its own target (droneTarget), whichever way the APC faces
  shoot({mesh:droneMesh(),pos:o,vel:new V3(0,9,0),life:9,dmg:65,splash:2.4,size:1.2,homing:false,tgt:null,seek:true,climb:.6,retry:0,turn:2.4,speed:16,drone:true,from:'p'});
  player.scool=1.2;sfx.drone();tutEv('spec_apc');toast(droneTarget('p',o)?TT('רחפן מתאבד ננעל על מטרה'):TT('רחפן מתאבד ממריא ומלווה את הנגמ"ש עד שימצא מטרה'))}
 else if(t==='jeep'){const sp=11+Math.max(0,player.v)*.5;shoot({geo:'gren',mat:PJM.gren,pos:new V3(player.x,G+1.6,player.z),vel:new V3(fx*sp,6.5,fz*sp),grav:16,life:9,dmg:55,splash:3,size:1.2,from:'p'});player.scool=.7;sfx.pop()}
 else{const tg=findTarget(42,.8,player.h);if(!tg){toast(TT('אין מטרה בטווח לטיל המונחה'));return}const o=new V3(player.x,player.y+.3,player.z);
  shoot({geo:'missile',mat:PJM.rocket,pos:o,vel:new V3(fx*12,-2,fz*12),life:5,dmg:170,splash:2.5,size:1.6,homing:true,tgt:tg,turn:4,speed:24,from:'p'});player.scool=1;sfx.launch(0);tutEv('spec_heli');toast(TT('טיל מונחה ננעל על המטרה'))}
 player.ammo--}
function droneMesh(){const g=new THREE.Group(),r=[];const b=new THREE.Mesh(BG(.5,.16,.5),M('#3d4228'));g.add(b);
 for(const[a,c]of[[1,1],[1,-1],[-1,1],[-1,-1]]){const arm=new THREE.Mesh(BG(.06,.05,.7),M('#222'));arm.position.set(a*.2,.04,c*.2);arm.rotation.y=a*c>0?Math.PI/4:-Math.PI/4;g.add(arm);
  const ro=new THREE.Mesh(BG(.5,.02,.06),M('#111'));ro.position.set(a*.36,.12,c*.36);g.add(ro);r.push(ro)}
 const l=new THREE.Mesh(BG(.1,.1,.1),PM.hot);l.position.set(0,.1,.25);g.add(l);g.userData.r=r;return g}
function secondary(){if(!active())return;const t=player.type,S=VEH[t];
 if(t==='tank'){player.wpn=player.wpn==='mg'?'shell':'mg';if(player.wpn==='mg')tutEv('mg');toast(player.wpn==='mg'?TT('נשק: מקלע'):TT('נשק: תותח'));return}
 if(t==='jeep'){if(player.tcool>0){toast(TT('הטורבו נטען · עוד ')+Math.ceil(player.tcool)+TT(' שניות'));return}player.turbo=2.5;player.tcool=10;tutEv('turbo');sfx.turbo();toast(TT('טורבו!'));return}
 if(!S.sq||player.deploy)return;
 if(player.squads<=0){toast(TT('אין חוליות · חזור לבונקר או אסוף ארגז תחמושת'));return}
 if(allies.filter(a=>a.alive&&!a.guard).length>8){toast(TT('יותר מדי לוחמים בשטח'));return}
 if(t==='heli'){if(player.rs<.9)return;if(Math.abs(player.v)>6){toast(TT('האט כדי להנחית חוליה'));return}if(!isLand(player.x,player.z)||blocked(player.x,player.z,1.7)){toast(TT('צריך שטח פתוח ביבשה כדי להנחית'));return}}
 else{if(Math.abs(player.v)>3){toast(TT('עצור כדי לפרוק חוליה'));return}if(!isLand(player.x-Math.sin(player.h)*2.8,player.z-Math.cos(player.h)*2.8)){toast(TT('אין מקום מאחורי הנגמ"ש'));return}}
 player.squads--;player.deploy={t:0,n:0};tutEv('squad');toast(t==='heli'?TT('מנחית חוליית קומנדו'):TT('פורק חוליית קומנדו'))}
function tankMG(){player.mcool=.1;let y=player.tYaw;const sd=nearSoldier(18,.12,y);y+=(rnd()-.5)*.06;
 const d=new V3(Math.sin(y),0,Math.cos(y)),o=new V3(player.x,player.y+1.35,player.z).addScaledVector(d,1.4).add(new V3(Math.cos(player.tYaw)*.35,0,-Math.sin(player.tYaw)*.35));if(sd)d.y=(G+.9-o.y)/Math.max(1,Math.hypot(sd.x-o.x,sd.z-o.z));else aimUp(d,o,y,22);
 shoot({geo:'tracer',mat:PJM.ptr,pos:o,vel:d.normalize().multiplyScalar(48),life:.45,dmg:5,from:'p'});emit(PM.spark,o,rv(1),.05,.25);sfx.mg();player.flashT=.05;player.flashK='mg'}
const ropes=[0,1].map(()=>{const m=new THREE.Mesh(BG(.06,1,.06),M('#3a3020'));m.visible=false;scene.add(m);return m});
function dropFlares(){if(player.type!=='heli'||!active()||player.flares<=0||player.fcool>0)return;player.flares--;player.fcool=.8;tutEv('flare');
 for(let i=0;i<3;i++){const m=new THREE.Mesh(PG.flare,PJM.flare);scene.add(m);flares.push({m,pos:new V3(player.x,player.y+.5,player.z),v:new V3((rnd()-.5)*8,1+rnd()*2,(rnd()-.5)*8).addScaledVector(new V3(Math.sin(player.h),0,Math.cos(player.h)),-4),life:2.6})}
 for(const p of projs)if(p.homing&&p.tgt==='player'&&!p.sub&&rnd()<.8)p.tgt=flares[flares.length-1-((rnd()*3)|0)];sfx.flare()}
let hpFlash=0;
function hurt(d){if(!active())return;if(player.shield>0&&d<9000)return;hpFlash=.25;if(TUT.on)d=Math.min(d*.5,60);
 if(player.crip){player.rhp-=d*1.6;if(player.rhp<=0||d>=9000)killPlayer();return}
 player.hp-=d;if(player.hp<=0){if(player.type==='tank'&&d<9000){player.hp=0;throwTrack()}else killPlayer()}}
function throwTrack(){player.crip=true;player.rhp=60;const tr=player.P.trk&&player.P.trk[0];
 if(tr){tr.visible=false;const deb=new THREE.Group();deb.position.set(player.x,G,player.z);deb.rotation.y=player.h;world.add(deb);
  for(let k=0;k<7;k++){const s=bx(deb,.5,.12,.62,'#2e2f2a',1.6+Math.sin(k*.9)*.25,.06,-.6-k*.62);s.rotation.y=Math.sin(k)*.25}scorch(player.x,player.z,1.4)}
 for(let i=0;i<14;i++)emit(rnd()<.5?PM.spark:PM.debris,new V3(player.x,G+.6,player.z),rv(4).add(new V3(0,4,0)),.8,.22,14);explode(new V3(player.x,G+.8,player.z),1);
 toast(TT('הזחל נקרע! הטנק פגוע קשה – חזור לבונקר לתיקון'));sfx.alarm()}
function killPlayer(){const S=VEH[player.type];player.state='dead';player.deploy=null;ropes.forEach(r=>r.visible=false);player.t=0;fleet[player.type].alive=false;if(player.g)player.g.visible=false;player.shield=0;buildCockpit();
 explode(new V3(player.x,player.y+1,player.z),2.2);if(TUT.on){fleet[player.type].alive=true;toast(S.name+TT(' הושמד! באימון מקבלים אותו בחזרה בבונקר'))}else toast(S.name+TT(' הושמד!')+(player.type==='jeep'?'':TT(' הכלי אבד לתמיד')));flagDrop()}
// The APC drone's choice of target: the most dangerous thing in reach (DRONE_R from the drone), nearest first
// within each class. 1 enemy vehicles and gunboats · 2 gun towers, mortars, practice targets · 3 missile
// launchers · 4 soldiers · 5 power stations. A drone fired by the online opponent ('r') goes for this player.
const DRONE_R=45;
function droneTarget(from,pos){
 if(from==='r')return active()&&!playerHidden()&&Math.hypot(player.x-pos.x,player.z-pos.z)<DRONE_R?'player':null;
 let best=null,bc=9,bd=1e9;
 const take=(t,c)=>{const d=Math.hypot(t.x-pos.x,t.z-pos.z);if(d<=DRONE_R&&(c<bc||(c===bc&&d<bd))){best=t;bc=c;bd=d}};
 for(const e of evs)if(e.alive)take(e,1);for(const b of boats)if(b.alive)take(b,1);if(NET.on&&NET.tg.alive)take(NET.tg,1);
 for(const s of structs){if(!s.alive||s.team!=='red')continue;const c=s.type==='tower'||s.type==='mortar'||s.type==='target'?2:s.type==='sam'?3:s.type==='power'?5:0;if(c)take(s,c)}
 for(const s of soldiers)if(s.alive)take(s,4);
 return best}
