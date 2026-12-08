// Drawing projectiles and flares: one mesh for each, kept in step with the game's data every frame (drawProjs),
// their trails, the mortar's landing ring, and the effects when they land. Listens to the game's events (core/events.js).
const PG={shell:(()=>{const a=new THREE.CylinderGeometry(.075,.085,.5,8),b=new THREE.ConeGeometry(.075,.24,8);b.translate(0,.37,0);const pts=[];for(const gg of[a,b]){const p=gg.toNonIndexed().attributes.position.array;for(const x of p)pts.push(x)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));g.computeVertexNormals();g.rotateX(Math.PI/2);return g})(),gren:new THREE.SphereGeometry(.2,6,4),can:new THREE.CylinderGeometry(.14,.14,.4,6),tracer:new THREE.BoxGeometry(.09,.09,.8),rocket:new THREE.BoxGeometry(.16,.16,.8),missile:new THREE.BoxGeometry(.22,.22,1.2),flare:new THREE.BoxGeometry(.3,.3,.3)};
// looks (a projectile's mat names one of these)
const PJM={mortar:M('#3a3a32'),shell:M('#c9a24a'),gren:M('#3d4a26'),can:M('#9a9a90'),ptr:new THREE.MeshBasicMaterial({color:'#fff3a0'}),etr:new THREE.MeshBasicMaterial({color:'#ff7a3a'}),rocket:M('#e9e4d0'),missile:M('#f2f2f2'),flare:PM.spark,hot:PM.hot};
const MARK_G=new THREE.RingGeometry(.75,1,24),MARK_M=new THREE.MeshBasicMaterial({color:'#ff3a2a',transparent:true,opacity:.5,depthWrite:false,side:THREE.DoubleSide,fog:false});
const projView=new Map(),flareView=new Map();
EV.on('shot',p=>{const m=p.drone?droneMesh():new THREE.Mesh(PG[p.geo]||PG.rocket,PJM[p.mat]||PJM.rocket);m.position.copy(p.pos);scene.add(m);const v={m,trail:0,mark:null};
 if(p.mortar&&p.land){const k=new THREE.Mesh(MARK_G,MARK_M);k.rotation.x=-Math.PI/2;k.position.set(p.land.x,G+.06,p.land.z);k.scale.setScalar(p.splash);k.renderOrder=2;scene.add(k);v.mark=k}
 projView.set(p,v)});
EV.on('projEnd',({p,water,quiet})=>{const v=projView.get(p);if(v){scene.remove(v.m);if(v.mark)scene.remove(v.mark);projView.delete(p)}if(quiet)return;
 if(p.kind==='can'){if(water)emit(PM.water,p.pos,new V3(0,3,0),.6,.3,8)}
 else if(p.size){explode(p.pos,p.size);if(p.mortar&&p.from==='e')scorch(p.pos.x,p.pos.z,1.6)}
 else emit(PM.spark,p.pos,new V3(0,1,0),.15,.3)});
EV.on('mortar',({pos})=>{for(let i=0;i<5;i++)emit(PM.lsmoke,pos,rv(1.2).add(new V3(0,1.5,0)),.7,.5,0,1);sfx.pop()});
EV.on('flare',f=>{const m=new THREE.Mesh(PG.flare,PJM.flare);m.position.copy(f.pos);scene.add(m);flareView.set(f,m)});
EV.on('flareEnd',f=>{const m=flareView.get(f);if(m){scene.remove(m);flareView.delete(f)}});
// every frame; dt is 0 while the game is paused (no trails then)
function drawProjs(dt){MARK_M.opacity=.35+.3*Math.sin(time*12);
 for(const[p,v]of projView){v.m.position.copy(p.pos);v.m.lookAt(p.pos.x+p.vel.x,p.pos.y+p.vel.y,p.pos.z+p.vel.z);if(!dt)continue;
  if(p.drone)v.m.userData.r.forEach((r,i)=>r.rotation.y+=dt*(i%2?40:-40));
  else if(p.homing){v.trail-=dt;if(v.trail<=0){v.trail=.035;emit(PM.lsmoke,p.pos,new V3(0,.4,0),1.1,.35,0,.9)}}
  else if(p.geo==='shell'){v.trail-=dt;if(v.trail<=0){v.trail=.03;emit(PM.fire,p.pos,new V3(0,.2,0),.14,.16,0,.5)}}
  else if(p.geo==='rocket'){v.trail-=dt;if(v.trail<=0){v.trail=.04;emit(PM.lsmoke,p.pos,new V3(0,.3,0),.6,.25,0,.8)}}}
 for(const[f,m]of flareView){m.position.copy(f.pos);if(dt&&frnd()<.6)emit(PM.lsmoke,f.pos,new V3(0,.2,0),.7,.25,0,.6)}}
