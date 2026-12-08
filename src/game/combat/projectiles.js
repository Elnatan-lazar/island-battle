// Projectiles and hits
/* ================= PROJECTILES ================= */
const projs=[];
const PG={shell:(()=>{const a=new THREE.CylinderGeometry(.075,.085,.5,8),b=new THREE.ConeGeometry(.075,.24,8);b.translate(0,.37,0);const pts=[];for(const gg of[a,b]){const p=gg.toNonIndexed().attributes.position.array;for(const x of p)pts.push(x)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));g.computeVertexNormals();g.rotateX(Math.PI/2);return g})(),gren:new THREE.SphereGeometry(.2,6,4),can:new THREE.CylinderGeometry(.14,.14,.4,6),tracer:new THREE.BoxGeometry(.09,.09,.8),rocket:new THREE.BoxGeometry(.16,.16,.8),missile:new THREE.BoxGeometry(.22,.22,1.2),flare:new THREE.BoxGeometry(.3,.3,.3)};
const PJM={mortar:M('#3a3a32'),shell:M('#c9a24a'),gren:M('#3d4a26'),can:M('#9a9a90'),ptr:new THREE.MeshBasicMaterial({color:'#fff3a0'}),etr:new THREE.MeshBasicMaterial({color:'#ff7a3a'}),rocket:M('#e9e4d0'),missile:M('#f2f2f2'),flare:PM.spark};
function shoot(o){const m=o.mesh||new THREE.Mesh(PG[o.geo],o.mat);m.position.copy(o.pos);scene.add(m);o.m=m;o.trail=0;projs.push(o);netShot(o);return o}
const flares=[];
// mortar: a slow, high shell aimed where the target stood when it was fired, with a red ring where it will land
const MARK_G=new THREE.RingGeometry(.75,1,24),MARK_M=new THREE.MeshBasicMaterial({color:'#ff3a2a',transparent:true,opacity:.5,depthWrite:false,side:THREE.DoubleSide,fog:false});
function mortarShot(s,tx,tz,from){const o=new V3(s.x,G+1.6,s.z),d=Math.hypot(tx-o.x,tz-o.z),T=1.7+d/20,g=14;
 const p=shoot({geo:'shell',mat:PJM.mortar,pos:o,vel:new V3((tx-o.x)/T,(G-o.y)/T+g*T/2,(tz-o.z)/T),grav:g,life:T+1.5,dmg:(from==='e'?32*D.dmg:40),splash:4.2,size:1.8,mortar:true,from});
 const m=new THREE.Mesh(MARK_G,MARK_M);m.rotation.x=-Math.PI/2;m.position.set(tx,G+.06,tz);m.scale.setScalar(p.splash);m.renderOrder=2;scene.add(m);p.mark=m;
 for(let i=0;i<5;i++)emit(PM.lsmoke,o,rv(1.2).add(new V3(0,1.5,0)),.7,.5,0,1);sfx.pop()}
// a landing enemy mortar shell hurts everything around it: the player (on the ground), commandos and our structures
function mortarHit(p){const sp=p.splash;
 if(active()&&player.y<G+2.5){const d=Math.hypot(player.x-p.pos.x,player.z-p.pos.z);if(d<sp+VEH[player.type].r*.5)hurt(p.dmg*(1-Math.min(1,d/sp)*.6))}
 for(const a of allies)if(a.alive&&Math.hypot(a.x-p.pos.x,a.z-p.pos.z)<sp)hurtAlly(a,p.dmg*.7);
 for(const s of blueS)if(s.alive&&Math.hypot(s.x-p.pos.x,s.z-p.pos.z)<s.r+sp*.6)hitStruct(s,p.dmg*.5);scorch(p.pos.x,p.pos.z,1.6)}
function hitStruct(s,dmg){if(!s.alive||s.hp===Infinity)return;s.hp-=dmg;if(s.hp>0)return;s.alive=false;s.g.visible=false;if(s.type==='target'){explode(new V3(s.x,G+1.6,s.z),.9);scorch(s.x,s.z,1);return}if(s.type==='power'){s.g.visible=true;s.body.scale.y=.08;s.lamp.material=LAMP_OFF;s.rep=0;s.rub=rubble(s.x,s.z,9);explode(new V3(s.x,G+1.4,s.z),2.4);for(const m of structs)if(m.pw===s&&m.lamp)m.lamp.material=LAMP_OFF;
  if(s.team==='blue'){toast(TT('תחנת הכוח שלנו הושמדה! המשגרים שלנו כבויים'));return}netStruct(s,'sd');toast(TT('תחנת כוח הושמדה! המשגרים שמחוברים אליה כבויים – עד שהעובדים יתקנו'));return}
 if(s.team==='blue'){s.rub=rubble(s.x,s.z);explode(new V3(s.x,G+s.h*.4,s.z),2);toast(s.type==='sam'?TT('משגר טילים שלנו הושמד!'):s.type==='mortar'?TT('המרגמה שלנו הושמדה!'):TT('מגדל שמירה שלנו הושמד!'));return}netStruct(s,'sd');
 if(s.type==='tower'||s.type==='sam')kills++;if(s.type==='tower')tKills++;if(s.type==='sam')sKills++;
 s.rub=rubble(s.x,s.z);explode(new V3(s.x,G+s.h*.4,s.z),s.type==='wall'?1.3:s.type==='ruin'?1.6:2);
 if(s.type==='hut'){if(s===flagHut){revealed=true;flagPos={x:s.x,z:s.z};redFlag.visible=true;toast(TT("הדגל נחשף! שלח את הג'יפ לאסוף אותו"));sfx.pick();flagFound(s.x,s.z)}else toast(TT('המחסן ריק – הדגל במחסן אחר'))}
 else if(s.type==='tower'||s.type==='sam')toast((s.type==='sam'?TT('משגר טילים הושמד'):TT('מגדל שמירה הושמד')));else if(s.type==='mortar')toast(TT('מרגמה הושמדה'))}
function projBoom(p){explode(p.pos,p.size||.5);
 if(p.from==='r'){if(!p.splash)return;if(p.hit!=='player'&&active()&&Math.hypot(player.x-p.pos.x,player.z-p.pos.z)<VEH[player.type].r+p.splash&&Math.abs(player.y-p.pos.y)<3)hurt(p.dmg*.5);
  for(const a of allies)if(a.alive&&Math.hypot(a.x-p.pos.x,a.z-p.pos.z)<p.splash+.5)hurtAlly(a,p.dmg*.6);return}
 if(p.mortar&&p.from==='e'){mortarHit(p);return}
 if(p.from==='v')return;
 if(p.from==='e'){for(const a of allies)if(a.alive&&Math.hypot(a.x-p.pos.x,a.z-p.pos.z)<2.2)hurtAlly(a,p.dmg*.6);return}if(!p.splash)return;
 for(const s of structs)if(s.alive&&s.team==='red'&&s!==p.hit&&Math.hypot(s.x-p.pos.x,s.z-p.pos.z)<s.r+p.splash)hitStruct(s,p.dmg*.5);
 for(const e of evs)if(e.alive&&e!==p.hit&&Math.hypot(e.x-p.pos.x,e.z-p.pos.z)<e.r+p.splash&&Math.abs(e.y+1-p.pos.y)<p.splash+1.5)hurtEV(e,p.dmg*.5);
 for(const b of boats)if(b.alive&&b!==p.hit&&Math.hypot(b.x-p.pos.x,b.z-p.pos.z)<1.4+p.splash)hurtBoat(b,p.dmg*.5);
 for(const s of soldiers)if(s.alive&&Math.hypot(s.x-p.pos.x,s.z-p.pos.z)<p.splash+.5)hitSoldier(s,p.dmg*.6)}
function tgtPos(t){if(t==='player')return active()&&!playerHidden()?new V3(player.x,player.y+1,player.z):null;if(!t)return null;if(t.pos)return t.life>0?t.pos:null;if(!t.alive)return null;
 // soldiers keep their heading in h, so they get a fixed body height
 return new V3(t.x,G+(t.walk!==undefined?.9:t.h*.5),t.z)}
function updateProjs(dt){MARK_M.opacity=.35+.3*Math.sin(time*12);
 for(let n=projs.length-1;n>=0;n--){const p=projs[n];p.life-=dt;
  // a seeking drone: climbs first, then looks for a target (again whenever its target is gone)
  if(p.seek){if(p.climb>0){p.climb-=dt;p.vel.set(0,9,0)}else if(!tgtPos(p.tgt)){p.homing=false;p.retry-=dt;if(p.retry<=0){p.retry=.25;p.tgt=droneTarget(p.from,p.pos);p.homing=!!p.tgt}}}
  if(p.homing){const tp=tgtPos(p.tgt);if(tp){const cur=p.vel.clone().normalize(),dv=tp.clone().sub(p.pos),dd=dv.length(),des=dv.normalize();cur.lerp(des,Math.min(1,p.turn*(p.seek&&dd<14?4:1)*dt)).normalize();p.vel.copy(cur.multiplyScalar(p.speed))}else if(p.tgt==='player')p.tgt=null;
   if(!p.drone){p.trail-=dt;if(p.trail<=0){p.trail=.035;emit(PM.lsmoke,p.pos,new V3(0,.4,0),1.1,.35,0,.9)}}}
  if(p.drone){if(!p.homing){p.vel.y+=(((p.seek?G+7:G+4)-p.pos.y)*1.5-p.vel.y)*Math.min(1,dt*2);if(p.seek&&p.climb<=0){
    // no target yet: the player's drone circles above its APC and keeps looking, for as long as the APC is out
    if(p.from==='p'&&active()&&player.type==='apc'){if(p.orb===undefined)p.orb=rnd()*6.28;const a=p.orb+time*.7,k=Math.min(1,dt*2.5);
     p.vel.x+=(clamp((player.x+Math.cos(a)*3-p.pos.x)*2,-18,18)-p.vel.x)*k;p.vel.z+=(clamp((player.z+Math.sin(a)*3-p.pos.z)*2,-18,18)-p.vel.z)*k;p.life=Math.max(p.life,3)}
    else{const k=1-Math.min(1,dt*2);p.vel.x*=k;p.vel.z*=k}}}p.m.userData.r.forEach((r,i)=>r.rotation.y+=dt*(i%2?40:-40))}
  else if(p.geo==='shell'){p.trail-=dt;if(p.trail<=0){p.trail=.03;emit(PM.fire,p.pos,new V3(0,.2,0),.14,.16,0,.5)}}
  else if(p.geo==='rocket'){p.trail-=dt;if(p.trail<=0){p.trail=.04;emit(PM.lsmoke,p.pos,new V3(0,.3,0),.6,.25,0,.8)}}
  if(p.grav)p.vel.y-=p.grav*dt;
  p.pos.addScaledVector(p.vel,dt);p.m.position.copy(p.pos);p.m.lookAt(p.pos.x+p.vel.x,p.pos.y+p.vel.y,p.pos.z+p.vel.z);
  let dead=p.life<=0;
  if((p.from==='p'||p.from==='a')&&(!p.grav||p.arc)){for(const s of structs)if(s.alive&&s.team!=='blue'&&(p.pos.x-s.x)**2+(p.pos.z-s.z)**2<(s.r+.25)**2&&p.pos.y<G+s.h){p.hit=s;hitStruct(s,p.dmg);dead=true;break}
   if(!dead)for(const e of evs)if(e.alive&&(p.pos.x-e.x)**2+(p.pos.z-e.z)**2<(e.r+.3)**2&&Math.abs(p.pos.y-(e.y+1))<1.4){p.hit=e;hurtEV(e,p.dmg);dead=true;break}
   if(!dead)for(const s of soldiers)if(s.alive&&(p.pos.x-s.x)**2+(p.pos.z-s.z)**2<.45&&p.pos.y<G+1.8){hitSoldier(s,p.dmg);dead=true;break}
   if(!dead)for(const b of boats)if(b.alive&&(p.pos.x-b.x)**2+(p.pos.z-b.z)**2<2.4&&p.pos.y<1.8){p.hit=b;hurtBoat(b,p.dmg);dead=true;break}
   if(!dead&&NET.on&&ghostHit(p)){p.hit=NET.tg;dead=true}}
  else if(p.from==='v'){if(ghostHit(p))dead=true}
  else if(p.from==='r'){if(!p.grav||p.arc){
   // the opponent's shot: it hurts me and my squads here; structures only stop it (the opponent's own game damages them)
   for(const s of structs)if(s.alive&&(p.pos.x-s.x)**2+(p.pos.z-s.z)**2<(s.r+.25)**2&&p.pos.y<G+s.h){dead=true;break}
   if(!dead&&active()){const S=VEH[player.type];if(p.pos.distanceTo(new V3(player.x,player.y+1,player.z))<S.r+.5){hurt(p.dmg);dead=true;p.hit='player'}}
   if(!dead)for(const a of allies)if(a.alive&&(p.pos.x-a.x)**2+(p.pos.z-a.z)**2<.3&&p.pos.y<a.y+1.9&&p.pos.y>a.y){hurtAlly(a,p.dmg);dead=true;break}}}
  else if(p.from==='e'&&!p.mortar){for(const s of blueS)if(s.alive&&(p.pos.x-s.x)**2+(p.pos.z-s.z)**2<(s.r+.3)**2&&p.pos.y<G+s.h){hitStruct(s,p.dmg);dead=true;break}
   if(!dead&&active()){const S=VEH[player.type];if(p.pos.distanceTo(new V3(player.x,player.y+1,player.z))<S.r+.5){hurt(p.dmg);dead=true}}
   if(!dead&&!p.homing)for(const a of allies)if(a.alive&&(p.pos.x-a.x)**2+(p.pos.z-a.z)**2<.3&&p.pos.y<a.y+1.9&&p.pos.y>a.y){hurtAlly(a,p.dmg);dead=true;break}}
  if(p.homing&&(p.from==='e'||p.from==='r'))for(const f of flares)if(f.life>0&&f.pos.distanceTo(p.pos)<1.4){f.life=0;dead=true}
  const gy=isLand(p.pos.x,p.pos.z)?G:-.3;if(p.pos.y<gy){p.pos.y=gy;dead=true}
  else if(MD.solid){const i=ti(p.pos.x),j=ti(p.pos.z);if(inG(i,j)&&MD.solid[idx(i,j)]&&p.pos.y<G+MD.solidH[idx(i,j)]&&!p.drone)dead=true}
  if(dead&&p.mark){scene.remove(p.mark);p.mark=null}
  if(dead){if(p.kind==='can'){if(gy===G)makeCloud(p.pos.x,p.pos.z);else emit(PM.water,p.pos,new V3(0,3,0),.6,.3,8)}else if(p.size)projBoom(p);else emit(PM.spark,p.pos,new V3(0,1,0),.15,.3);scene.remove(p.m);projs.splice(n,1)}}
 for(let n=flares.length-1;n>=0;n--){const f=flares[n];f.life-=dt;f.v.y-=3*dt;f.pos.addScaledVector(f.v,dt);f.m.position.copy(f.pos);if(rnd()<.6)emit(PM.lsmoke,f.pos,new V3(0,.2,0),.7,.25,0,.6);
  if(f.life<=0||f.pos.y<0){scene.remove(f.m);flares.splice(n,1)}}}

