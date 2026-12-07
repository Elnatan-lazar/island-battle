// Gunboats, paradrops, landing craft
/* ================= GUNBOATS + REINFORCEMENTS ================= */
const boats=[],drops=[];let reinT=70,reinK=0;
function buildBoat(craft){const g=new THREE.Group();bx(g,1.8,.6,craft?4.4:4.2,craft?'#5f6650':'#6a6a62',0,.1,0);const n=bx(g,1.8,.6,1,craft?'#5f6650':'#6a6a62',0,.1,2.4);n.rotation.y=Math.PI/4;n.scale.set(.7,1,.7);
 if(craft){bx(g,1.8,.9,.15,'#4f5640',0,.6,2.1);bx(g,.15,.8,4.2,'#4f5640',.85,.55,0);bx(g,.15,.8,4.2,'#4f5640',-.85,.55,0)}
 else{bx(g,1.2,.8,1.4,'#7a7a70',0,.75,-.4);bx(g,1.84,.14,4.24,TEAM.red,0,.36,0);const t=new THREE.Group();t.position.set(0,1.25,.9);g.add(t);bx(t,.12,.12,1.2,'#222',0,0,.5);bx(t,.35,.3,.4,'#444',0,0,0);g.userData.t=t}
 world.add(g);return g}
function spawnBoats(n){const cand=[];for(let k=0;k<W*H;k++)if(dist[k]===5)cand.push(k);const[bi,bj]=MD.bc;
 for(let m=0,tries=0;m<n&&tries<400;tries++){const k=cand[(rnd()*cand.length)|0],i=k%W,j=(k/W)|0;if((i-bi)**2+(j-bj)**2<40*40)continue;
  let B=null;for(let t=0;t<60&&!B;t++){const k2=cand[(rnd()*cand.length)|0],i2=k2%W,j2=(k2/W)|0,d=Math.hypot(i2-i,j2-j);if(d<7||d>16)continue;let ok=true;
   for(let s=0;s<=1;s+=.05){const a=Math.round(i+(i2-i)*s),b=Math.round(j+(j2-j)*s);if(dist[idx(a,b)]<4){ok=false;break}}if(ok)B={x:wx(i2),z:wx(j2)}}
  if(!B)continue;const g=buildBoat(false);boats.push({g,x:wx(i),z:wx(j),a:{x:wx(i),z:wx(j)},b:B,to:1,hd:0,hp:70,alive:true,cool:2,shots:0,r:1.4,h:1.6,sink:0});m++}}
function hurtBoat(b,d){if(!b.alive)return;b.hp-=d;if(b.hp<=0){b.alive=false;vkills++;explode(new V3(b.x,.6,b.z),2);for(let i=0;i<14;i++)emit(PM.water,new V3(b.x,0,b.z),new V3((rnd()-.5)*4,4+rnd()*6,(rnd()-.5)*4),.9,.4,12);toast(TT('סירת אויב הוטבעה'))}}
function updateBoats(dt){
 for(const b of boats){if(!b.alive){if(b.sink<3){b.sink+=dt;b.g.position.y-=dt*.6;b.g.rotation.z+=dt*.3}else b.g.visible=false;continue}
  const T_=b.to?b.b:b.a,dx=T_.x-b.x,dz=T_.z-b.z,d=Math.hypot(dx,dz);if(d<1.5)b.to^=1;else{b.hd=Math.atan2(dx,dz);b.x+=dx/d*4*dt;b.z+=dz/d*4*dt}
  b.g.position.set(b.x,-.12+Math.sin(time*2+b.x)*.06,b.z);b.g.rotation.y=b.hd;b.g.rotation.z=Math.sin(time*1.6+b.z)*.05;if(rnd()<dt*6)emit(PM.water,new V3(b.x-Math.sin(b.hd)*2,0,b.z-Math.cos(b.hd)*2),new V3(0,1,0),.5,.25,4);
  const tg=foeTarget(b.x,b.z,17*VIS(),true),t=b.g.userData.t;if(!tg){t.rotation.y+=dt*.5;continue}
  t.rotation.y=wrap(Math.atan2(tg.x-b.x,tg.z-b.z)-b.hd);b.cool-=dt*D.rate;if(b.cool>0)continue;b.shots++;b.cool=b.shots%5===0?1.8:.2;
  const o=new V3(b.x,1.3,b.z),dir=new V3(tg.x,tg.y,tg.z).sub(o).normalize().add(rv(.06*D.acc)).normalize();o.addScaledVector(dir,1.2);
  shoot({geo:'tracer',mat:PJM.etr,pos:o,vel:dir.multiplyScalar(38),life:.6,dmg:2*D.dmg,from:'e'});sfx.emg(Math.hypot(player.x-b.x,player.z-b.z))}}
// reinforcements: one small wave at a time, by parachute or landing craft
function redSideTile(){const[ri,rj]=MD.rc,[bi,bj]=MD.bc;for(let t=0;t<200;t++){const p=patrolPts[(rnd()*patrolPts.length)|0],x=p.x+(rnd()-.5)*10,z=p.z+(rnd()-.5)*10,i=ti(x),j=ti(z);
  if(isLand(x,z)&&(i-bi)**2+(j-bj)**2>30*30&&!blocked(x,z,.8))return{x,z,p}}return null}
function startReinforce(){const alive=soldiers.filter(s=>s.alive).length;if(alive>D.sold-4||drops.length)return;reinK^=1;
 if(reinK&&!TH.space||TH.space){const t=redSideTile();if(!t)return;const ang=rnd()*6.28,R=W*T*.6,g=new THREE.Group();
  bx(g,1.6,1.4,9,'#6b6f5a',0,0,0);bx(g,12,.2,1.8,'#5f6350',0,.2,.6);bx(g,.2,2,1.4,'#5f6350',0,1,-4);bx(g,4.6,.2,1,'#5f6350',0,1.9,-4);bx(g,1.66,.2,9.04,TEAM.red,0,.75,0);
  g.position.set(t.x-Math.sin(ang)*R,G+24,t.z-Math.cos(ang)*R);g.rotation.y=ang;world.add(g);
  drops.push({k:'plane',g,t,ang,v:30,n:0,dropped:false});toast(TT('תגבורת אויב צונחת!'));sfx.launch(30)}
 else{let best=null;for(let tr=0;tr<300&&!best;tr++){const t=redSideTile();if(!t)break;const i=ti(t.x),j=ti(t.z);
   for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){let k=1;while(k<20&&inG(i+a*k,j+b*k)&&land[idx(i+a*k,j+b*k)])k++;if(k<20&&k>2&&inG(i+a*(k+10),j+b*(k+10))&&dist[idx(i+a*(k+10),j+b*(k+10))]>=6){best={shore:{x:wx(i+a*(k-1)),z:wx(j+b*(k-1))},beach:{x:wx(i+a*k),z:wx(j+b*k)},sea:{x:wx(i+a*(k+12)),z:wx(j+b*(k+12))},p:t.p};break}}}
  if(!best)return;const g=buildBoat(true);g.position.set(best.sea.x,-.1,best.sea.z);drops.push({k:'craft',g,b:best,x:best.sea.x,z:best.sea.z,ph:'in',t:0,n:0});toast(TT('תגבורת אויב נוחתת מהים!'))}}
function updateDrops(dt){reinT-=dt;if(reinT<=0){reinT=80+rnd()*30;startReinforce()}
 for(let n=drops.length-1;n>=0;n--){const d=drops[n];
  if(d.k==='plane'){const fx=Math.sin(d.ang),fz=Math.cos(d.ang);d.g.position.x+=fx*d.v*dt;d.g.position.z+=fz*d.v*dt;
   const rx=d.g.position.x-d.t.x,rz=d.g.position.z-d.t.z,along=rx*fx+rz*fz;
   if(d.n<4&&along>-6+d.n*3){const s=trooper('red');s.g.position.copy(d.g.position);s.g.position.y-=1;const cp=new THREE.Mesh(new THREE.SphereGeometry(1.3,10,6,0,6.283,0,1.4),M(d.n%2?'#d8cfa8':'#b8ad84'));cp.position.y=3.2;s.g.add(cp);world.add(s.g);d.para=(d.para||[]).concat([{s,cp,vx:(rnd()-.5)*1.5,vz:(rnd()-.5)*1.5}]);d.n++}
   if(d.para)for(let k=d.para.length-1;k>=0;k--){const q=d.para[k],g=q.s.g;g.position.y-=3.2*dt;g.position.x+=q.vx*dt;g.position.z+=q.vz*dt;g.rotation.z=Math.sin(time*2+k)*.15;
    if(g.position.y<=G){world.remove(g);if(walkable(g.position.x,g.position.z))makeSoldier(g.position.x,g.position.z,d.t.p);d.para.splice(k,1)}}
   if(along>W*T*.7&&d.n>=4&&(!d.para||!d.para.length)){world.remove(d.g);drops.splice(n,1)}}
  else{const b=d.b;d.t+=dt;
   if(d.ph==='in'){const dx=b.beach.x-d.x,dz=b.beach.z-d.z,l=Math.hypot(dx,dz);if(l<1){d.ph='unload';d.t=0}else{d.x+=dx/l*6*dt;d.z+=dz/l*6*dt;d.g.rotation.y=Math.atan2(dx,dz)}}
   else if(d.ph==='unload'){if(d.n<4&&d.t>.4+d.n*.4){makeSoldier(b.shore.x+(rnd()-.5)*1.5,b.shore.z+(rnd()-.5)*1.5,b.p);d.n++}if(d.t>2.4){d.ph='out';d.t=0}}
   else{const dx=b.sea.x-d.x,dz=b.sea.z-d.z,l=Math.hypot(dx,dz);d.x+=dx/l*6*dt;d.z+=dz/l*6*dt;d.g.rotation.y=Math.atan2(dx,dz);if(l<2){world.remove(d.g);drops.splice(n,1)}}
   d.g.position.set(d.x,-.12+Math.sin(time*2)*.05,d.z)}}}

