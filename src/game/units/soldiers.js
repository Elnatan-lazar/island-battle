// Enemy soldiers and power-station workers
/* ================= SOLDIERS ================= */
const soldiers=[];
const markM=new THREE.MeshBasicMaterial({color:'#6fd0ff'}),markG=new THREE.ConeGeometry(.22,.4,4);markG.rotateX(Math.PI);
function trooper(team,role){const g=new THREE.Group(),L=[],al=team==='blue',wk=role==='worker';
 for(const a of[-.13,.13]){const lp=new THREE.Group();lp.position.set(a,.62,0);g.add(lp);const l=new THREE.Mesh(BG(.18,.62,.2),M(al?'#38482a':'#4a3a2a'));l.position.y=-.31;l.castShadow=true;lp.add(l);L.push(lp)}
 const parts=[[.52,.62,.32,wk?'#d8701e':al?'#56713c':'#8b3b2f',.93,0,0],[.28,.28,.28,'#e0b48a',1.38,0,0],[.36,.14,.36,wk?'#f2c418':al?'#2f6be0':'#5a2a22',1.56,0,0]];
 if(wk)parts.push([.07,.07,.42,'#8a8a8a',.95,.3,.22],[.4,.1,.34,'#e8e070',1.05,0,0]);
 else if(role==='mg')parts.push([.15,.15,.95,'#1a1a1a',1.0,.34,.22],[.22,.2,.22,'#55603a',.85,.08,.24]);
 else if(role==='rocket')parts.push([.07,.07,.5,'#222',.95,.2,.22]);
 else if(role==='eng')parts.push([.42,.46,.22,'#6b5a3a',1.0,-.27,0],[.07,.07,.5,'#222',1.0,.22,.22]);
 else parts.push([.08,.08,.75,'#222',1.0,.3,.22]);
 for(const[w,h,d,c,y,zz,xx]of parts){const m=new THREE.Mesh(BG(w,h,d),M(c));m.position.set(xx,y,zz);m.castShadow=true;g.add(m)}
 if(role==='rocket'){const t=cy(g,.13,.13,1.4,'#55663a',.24,1.42,.1,8);t.rotation.x=Math.PI/2}
 if(al){const mk=new THREE.Mesh(markG,markM);mk.position.y=2.15;g.add(mk);g.scale.setScalar(1.08)}
 return{g,L}}
function makeSoldier(x,z,home,st){const{g,L}=trooper('red',st?'worker':null);
 g.position.set(x,G,z);world.add(g);soldiers.push({g,L,x,z,h:rnd()*6,tx:x,tz:z,cool:1+rnd()*2,alive:true,home,walk:0,dieT:0,wt:0,worker:st||null,hp:st?30:1})}
function hitSoldier(s,d){if(s.worker&&s.hp>d){s.hp-=d;for(let i=0;i<3;i++)emit(PM.spark,new V3(s.x,G+1.1,s.z),rv(2),.2,.12);return}killSoldier(s)}
function spawnWorkers(p){for(let k=0;k<3;k++){const a=k*2.1+rnd(),x=p.x+Math.cos(a)*2.8,z=p.z+Math.sin(a)*2.8;if(walkable(x,z))makeSoldier(x,z,{x:p.x,z:p.z},p)}}
function spawnInitialSoldiers(){for(const s of soldiers)world.remove(s.g);soldiers.length=0;const per=D.sold>=30?2:1;powers.forEach(p=>{p.wT=45;spawnWorkers(p)});
 patrolPts.forEach(p=>{for(let k=0;k<per;k++){const x=p.x+(rnd()-.5)*8,z=p.z+(rnd()-.5)*8;if(walkable(x,z))makeSoldier(x,z,p)}})}
let spawnT=0;
function killSoldier(s,crushed){if(!s.alive)return;s.alive=false;skills++;s.g.rotation.x=-Math.PI/2;s.g.position.y=G+.18;
 for(let i=0;i<6;i++)emit(PM.dust,new V3(s.x,G+.4,s.z),rv(1.5).add(new V3(0,1,0)),.8,.35,0,1);sfx.thud(crushed)}
function updateSoldiers(dt){const air=VEH[player.type].air,S=VEH[player.type];
 for(const p of powers){const crew=soldiers.filter(s=>s.alive&&s.worker===p);if(!crew.length){p.wT-=dt;if(p.wT<=0){p.wT=45;spawnWorkers(p)}}
  if(!p.alive){const n=crew.filter(s=>Math.hypot(s.x-p.x,s.z-p.z)<3.6).length;p.rep+=dt*n/60;p.body.scale.y=.08+.92*Math.min(1,p.rep);
   if(p.rep>=1){p.alive=true;p.hp=p.max;p.body.scale.y=1;p.lamp.material=LAMP_ON;if(p.rub){world.remove(p.rub);p.rub=null}for(const m of structs)if(m.pw===p&&m.lamp&&m.alive)m.lamp.material=LAMP_ON;toast('האויב תיקן תחנת כוח – המשגרים שלה חזרו לפעול')}}}
 spawnT-=dt;if(spawnT<=0){spawnT=8;if(soldiers.filter(s=>s.alive&&!s.worker).length<D.sold){const p=patrolPts[(rnd()*patrolPts.length)|0];makeSoldier(REDDOOR.x+(rnd()-.5)*2,REDDOOR.z+rnd(),p)}}
 for(let n=soldiers.length-1;n>=0;n--){const s=soldiers[n];
  if(!s.alive){s.dieT+=dt;if(s.dieT>2.5)s.g.position.y-=dt*.4;if(s.dieT>4){world.remove(s.g);soldiers.splice(n,1)}continue}
  const d=Math.hypot(player.x-s.x,player.z-s.z);let mx=0,mz=0;const tg=s.worker?null:foeTarget(s.x,s.z,16*VIS(),true);
  if(s.worker){const p=s.worker,down=!p.alive;if(down){const a=Math.atan2(s.x-p.x,s.z-p.z),gx=p.x+Math.sin(a)*2.6,gz=p.z+Math.cos(a)*2.6,el=Math.hypot(gx-s.x,gz-s.z);
    if(el>.4){mx=(gx-s.x)/el*1.5;mz=(gz-s.z)/el*1.5;s.h=Math.atan2(mx,mz)}else{s.h=Math.atan2(p.x-s.x,p.z-s.z);s.g.rotation.z=0;s.L[0].rotation.x=Math.sin(time*14+n)*.25;if(rnd()<dt*3)for(let i=0;i<3;i++)emit(PM.spark,new V3(s.x+Math.sin(s.h)*.7,G+1,s.z+Math.cos(s.h)*.7),rv(2).add(new V3(0,2,0)),.3,.08,9)}}
   else{s.wt-=dt;const ex=s.tx-s.x,ez=s.tz-s.z,el=Math.hypot(ex,ez);if(el<.6||s.wt<=0){const a=rnd()*6.28;s.tx=p.x+Math.cos(a)*(2.8+rnd()*2.5);s.tz=p.z+Math.sin(a)*(2.8+rnd()*2.5);s.wt=5+rnd()*4}else{mx=ex/el*.6;mz=ez/el*.6;s.h=Math.atan2(mx,mz)}}}
  if(tg){const dx=tg.x-s.x,dz=tg.z-s.z,dd=Math.hypot(dx,dz);s.h=Math.atan2(dx,dz);if(dd>9){mx=dx/dd;mz=dz/dd}s.cool-=dt*D.rate;
   if(s.cool<=0){s.cool=1.3+rnd()*.8;const o=new V3(s.x,G+1.1,s.z),dir=new V3(tg.x,tg.y,tg.z).sub(o).normalize().add(rv(.1*D.acc)).normalize();o.addScaledVector(dir,.6);
    shoot({geo:'tracer',mat:PJM.etr,pos:o,vel:dir.multiplyScalar(26),life:.8,dmg:1.5*D.dmg,from:'e'});sfx.rifle(d)}}
  else if(!s.worker){s.wt-=dt;const ex=s.tx-s.x,ez=s.tz-s.z,el=Math.hypot(ex,ez);if(el<.6||s.wt<=0){s.tx=s.home.x+(rnd()-.5)*12;s.tz=s.home.z+(rnd()-.5)*12;s.wt=6+rnd()*4}else{mx=ex/el;mz=ez/el;s.h=Math.atan2(mx,mz)}}
  if(mx||mz){const nx=s.x+mx*2.2*dt,nz=s.z+mz*2.2*dt;if(walkable(nx,nz)&&!structs.some(t=>t.alive&&(t.x-nx)**2+(t.z-nz)**2<(t.r+.3)**2)){s.x=nx;s.z=nz}else s.wt=0;
   s.walk+=dt*10;s.L[0].rotation.x=Math.sin(s.walk)*.6;s.L[1].rotation.x=-Math.sin(s.walk)*.6}else{s.L[0].rotation.x=s.L[1].rotation.x=0}
  s.g.position.set(s.x,G,s.z);s.g.rotation.y=s.h;
  if(active()&&!air&&Math.abs(player.v)>1.2&&d<S.r+.4)killSoldier(s,true)}}


