// Projectiles: movement, homing, hits and damage. Rules only: drawn by view/projectiles.js (sim file, see tools/check-sim.mjs).
/* ================= PROJECTILES ================= */
const projs=[];
// kinds of projectile (geo): what the view draws, and all the online opponent may send
const PROJ_KINDS=['shell','gren','can','tracer','rocket','missile'];
// A new projectile. o: pos, vel, life, dmg, from ('p' me, 'a' my squads, 'e' the enemy, 'r' the online opponent,
// 'v' my towers' shots at the opponent, shown only), geo (kind) and mat (look, a name from view/projectiles.js), and optionally:
// grav, arc (an arcing shot that still hits on the way), splash, size (blast), homing/tgt/turn/speed, seek/climb (the drone),
// drone, kind:'can' (smoke canister), mortar/land (a mortar shell and where it will land), sub (the submarine's missile)
function shoot(o){o.trail=0;projs.push(o);EV.fire('shot',o);return o}
function clearProjs(){for(const p of projs)EV.fire('projEnd',{p,quiet:true});projs.length=0;for(const f of flares)EV.fire('flareEnd',f);flares.length=0}
const flares=[],FLARE_R=24;
function addFlare(pos,v){const f={pos,v,life:3.2};flares.push(f);EV.fire('flare',f);return f}
// mortar: a slow, high shell aimed where the target stood when it was fired (the view marks where it will land)
function mortarShot(s,tx,tz,from){const o=new V3(s.x,G+1.6,s.z),d=Math.hypot(tx-o.x,tz-o.z),T=1.7+d/20,g=14;
 shoot({geo:'shell',mat:'mortar',pos:o,vel:new V3((tx-o.x)/T,(G-o.y)/T+g*T/2,(tz-o.z)/T),grav:g,life:T+1.5,dmg:(from==='e'?32*D.dmg:40),splash:4.2,size:1.8,mortar:true,land:{x:tx,z:tz},from});
 EV.fire('mortar',{pos:o})}
// a landing enemy mortar shell hurts everything around it: the player (on the ground), commandos and our structures
function mortarHit(p){const sp=p.splash;
 if(active()&&player.y<G+2.5){const d=Math.hypot(player.x-p.pos.x,player.z-p.pos.z);if(d<sp+VEH[player.type].r*.5)hurt(p.dmg*(1-Math.min(1,d/sp)*.6))}
 for(const a of allies)if(a.alive&&Math.hypot(a.x-p.pos.x,a.z-p.pos.z)<sp)hurtAlly(a,p.dmg*.7);
 for(const s of blueS)if(s.alive&&Math.hypot(s.x-p.pos.x,s.z-p.pos.z)<s.r+sp*.6)hitStruct(s,p.dmg*.5)}
// the blast of a projectile with a splash
function projBoom(p){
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
function updateProjs(dt){
 for(let n=projs.length-1;n>=0;n--){const p=projs[n];p.life-=dt;
  // a seeking drone: climbs first, then looks for a target (again whenever its target is gone)
  if(p.seek){if(p.climb>0){p.climb-=dt;p.vel.set(0,9,0)}else if(!tgtPos(p.tgt)){p.homing=false;p.retry-=dt;if(p.retry<=0){p.retry=.25;p.tgt=droneTarget(p.from,p.pos);p.homing=!!p.tgt}}}
  // flares: a homing missile chases the nearest live flare within FLARE_R of it, whatever its heading; when that flare burns
  // out it looks for another one, and otherwise flies straight on. A missile chasing a flare no longer hits the helicopter.
  if(p.homing&&!p.sub&&(p.from==='e'||p.from==='r')&&(p.tgt==='player'||p.decoy)&&flares.length){let best=null,bd=FLARE_R*FLARE_R;
   for(const f of flares)if(f.life>0){const d=f.pos.distanceToSquared(p.pos);if(d<bd){bd=d;best=f}}if(best){p.tgt=best;p.decoy=true}}
  if(p.homing){const tp=tgtPos(p.tgt);if(tp){const cur=p.vel.clone().normalize(),dv=tp.clone().sub(p.pos),dd=dv.length(),des=dv.normalize();cur.lerp(des,Math.min(1,p.turn*(p.seek&&dd<14?4:1)*dt)).normalize();p.vel.copy(cur.multiplyScalar(p.speed))}else if(p.tgt==='player')p.tgt=null}
  if(p.drone&&!p.homing){p.vel.y+=(((p.seek?G+7:G+4)-p.pos.y)*1.5-p.vel.y)*Math.min(1,dt*2);if(p.seek&&p.climb<=0){
    // no target yet: the player's drone circles above its APC and keeps looking, for as long as the APC is out
    if(p.from==='p'&&active()&&player.type==='apc'){if(p.orb===undefined)p.orb=rnd()*6.28;const a=p.orb+time*.7,k=Math.min(1,dt*2.5);
     p.vel.x+=(clamp((player.x+Math.cos(a)*3-p.pos.x)*2,-18,18)-p.vel.x)*k;p.vel.z+=(clamp((player.z+Math.sin(a)*3-p.pos.z)*2,-18,18)-p.vel.z)*k;p.life=Math.max(p.life,3)}
    else{const k=1-Math.min(1,dt*2);p.vel.x*=k;p.vel.z*=k}}}
  if(p.grav)p.vel.y-=p.grav*dt;
  p.pos.addScaledVector(p.vel,dt);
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
   if(!dead&&active()&&!p.decoy){const S=VEH[player.type];if(p.pos.distanceTo(new V3(player.x,player.y+1,player.z))<S.r+.5){hurt(p.dmg);dead=true;p.hit='player'}}
   if(!dead)for(const a of allies)if(a.alive&&(p.pos.x-a.x)**2+(p.pos.z-a.z)**2<.3&&p.pos.y<a.y+1.9&&p.pos.y>a.y){hurtAlly(a,p.dmg);dead=true;break}}}
  else if(p.from==='e'&&!p.mortar){for(const s of blueS)if(s.alive&&(p.pos.x-s.x)**2+(p.pos.z-s.z)**2<(s.r+.3)**2&&p.pos.y<G+s.h){hitStruct(s,p.dmg);dead=true;break}
   if(!dead&&active()&&!p.decoy){const S=VEH[player.type];if(p.pos.distanceTo(new V3(player.x,player.y+1,player.z))<S.r+.5){hurt(p.dmg);dead=true}}
   if(!dead&&!p.homing)for(const a of allies)if(a.alive&&(p.pos.x-a.x)**2+(p.pos.z-a.z)**2<.3&&p.pos.y<a.y+1.9&&p.pos.y>a.y){hurtAlly(a,p.dmg);dead=true;break}}
  if(p.homing&&(p.from==='e'||p.from==='r'))for(const f of flares)if(f.life>0&&f.pos.distanceTo(p.pos)<2.2){f.life=0;dead=true}
  const gy=isLand(p.pos.x,p.pos.z)?G:-.3;if(p.pos.y<gy){p.pos.y=gy;dead=true}
  else if(MD.solid){const i=ti(p.pos.x),j=ti(p.pos.z);if(inG(i,j)&&MD.solid[idx(i,j)]&&p.pos.y<G+MD.solidH[idx(i,j)]&&!p.drone)dead=true}
  if(dead){if(p.kind==='can'){if(gy===G)makeCloud(p.pos.x,p.pos.z)}else if(p.size)projBoom(p);projs.splice(n,1);EV.fire('projEnd',{p,water:gy!==G})}}
 for(let n=flares.length-1;n>=0;n--){const f=flares[n];f.life-=dt;f.v.y-=3*dt;f.pos.addScaledVector(f.v,dt);
  if(f.life<=0||f.pos.y<0){flares.splice(n,1);EV.fire('flareEnd',f)}}}
